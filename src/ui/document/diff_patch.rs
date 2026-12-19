//! Structural checks for unified diffs shown by [`super::diff_view::DiffView`].
//!
//! `nsh/base` logs a malformed patch and renders no files, so `nsh-glyph`
//! checks the unified-diff structure first and can show a plain-language
//! parse-failure fallback instead of an empty viewport. The checks mirror
//! the upstream patch reader's hunk accounting so valid patches stay
//! untouched.

/// Whether `text` is empty or a unified diff whose hunk lines match their
/// headers. Returns a line-numbered message for the first structural error.
pub(crate) fn validate_patch(text: &str) -> Result<(), String> {
    if text.trim().is_empty() {
        return Ok(());
    }
    let mut lines: Vec<&str> = text.split('\n').collect();
    if text.ends_with('\n') {
        lines.pop();
    }
    let mut found = false;
    let mut i = 0;
    while i < lines.len() {
        let line = lines[i].strip_suffix('\r').unwrap_or(lines[i]);
        if line.starts_with("@@ ") {
            found = true;
            let header_line = i + 1;
            let (mut old_left, mut new_left) =
                hunk_counts(line).map_err(|message| format!("line {header_line}: {message}"))?;
            while let Some(&next) = lines.get(i + 1) {
                if old_left == 0 && new_left == 0 && !next.starts_with('\\') {
                    break;
                }
                let (old, new) = match next.as_bytes().first() {
                    Some(b'\\') => (0, 0),
                    Some(b'+') => (0, 1),
                    Some(b'-') => (1, 0),
                    Some(b' ') => (1, 1),
                    None => (1, 1),
                    Some(b'\r') if next == "\r" => (1, 1),
                    _ => return Err(format!("line {}: unexpected {next:?} in a hunk", i + 2)),
                };
                if old > old_left || new > new_left {
                    return Err(format!(
                        "line {}: the hunk at line {header_line} has more lines than its header counts",
                        i + 2
                    ));
                }
                old_left -= old;
                new_left -= new;
                i += 1;
            }
            if old_left > 0 || new_left > 0 {
                return Err(format!("line {}: the hunk {line:?} ends early", i + 1));
            }
        } else if line.starts_with("diff --git ")
            || line.starts_with("--- ")
                && lines
                    .get(i + 1)
                    .is_some_and(|next| next.starts_with("+++ "))
        {
            found = true;
            if line.starts_with("--- ") {
                i += 1;
            }
        } else if line.starts_with("Binary files ") || line == "GIT binary patch" {
            found = true;
        }
        i += 1;
    }
    if !found {
        return Err("no unified diff hunks or file headers found".to_string());
    }
    Ok(())
}

/// The old and new line counts of a `@@ -a,b +c,d @@` header.
fn hunk_counts(line: &str) -> Result<(usize, usize), String> {
    let malformed = || format!("malformed hunk header {line:?}");
    let body = line.strip_prefix("@@ ").ok_or_else(malformed)?;
    let end = body.find(" @@").ok_or_else(malformed)?;
    let mut ranges = body[..end].split_whitespace();
    let (Some(old), Some(new), None) = (ranges.next(), ranges.next(), ranges.next()) else {
        return Err(malformed());
    };
    let count = |text: Option<&str>, prefix: char| -> Result<usize, String> {
        let text = text
            .and_then(|text| text.strip_prefix(prefix))
            .ok_or_else(malformed)?;
        let (_, count) = text.split_once(',').unwrap_or((text, "1"));
        count.parse().map_err(|_| malformed())
    };
    Ok((count(Some(old), '-')?, count(Some(new), '+')?))
}

#[cfg(test)]
mod tests {
    use super::validate_patch;

    const PATCH: &str = "\
diff --git a/src/lib.rs b/src/lib.rs
--- a/src/lib.rs
+++ b/src/lib.rs
@@ -1,3 +1,3 @@ fn main() {
 fn main() {
-    let x = 1;
+    let x = 2;
 }
";

    #[test]
    fn valid_patches_are_accepted() {
        assert_eq!(validate_patch(PATCH), Ok(()));
        assert_eq!(validate_patch(""), Ok(()));
        assert_eq!(validate_patch("  \n"), Ok(()));
        assert_eq!(
            validate_patch("--- a/file.txt\n+++ b/file.txt\n@@ -1 +1 @@\n-old\n+new\n"),
            Ok(())
        );
    }

    #[test]
    fn crlf_and_no_newline_markers_are_accepted() {
        let crlf = "\
--- a/file.txt\r
+++ b/file.txt\r
@@ -1,2 +1,2 @@\r
 keep\r
-old\r
+new\r
";
        assert_eq!(validate_patch(crlf), Ok(()));
        let no_newline = "\
--- a/file.txt
+++ b/file.txt
@@ -1 +1 @@
-old
\\ No newline at end of file
+new
\\ No newline at end of file
";
        assert_eq!(validate_patch(no_newline), Ok(()));
    }

    #[test]
    fn binary_and_header_only_patches_are_accepted() {
        let binary =
            "diff --git a/logo.png b/logo.png\nBinary files a/logo.png and b/logo.png differ\n";
        assert_eq!(validate_patch(binary), Ok(()));
        let rename = "diff --git a/old.txt b/new.txt\nsimilarity index 100%\nrename from old.txt\nrename to new.txt\n";
        assert_eq!(validate_patch(rename), Ok(()));
    }

    #[test]
    fn truncated_hunks_report_the_line() {
        let patch = "--- a/file.txt\n+++ b/file.txt\n@@ -1,3 +1,3 @@\n keep\n-old\n";
        let error = validate_patch(patch).expect_err("the hunk ends early");
        assert!(error.contains("ends early"), "{error}");
        assert!(error.starts_with("line "), "{error}");
    }

    #[test]
    fn malformed_headers_are_rejected() {
        let error = validate_patch("@@ nope @@\n-a\n+b\n").expect_err("a bad header");
        assert!(error.contains("malformed hunk header"), "{error}");
        let error = validate_patch("@@ -1,2 +1,2\n-a\n+b\n").expect_err("an open header");
        assert!(error.contains("malformed hunk header"), "{error}");
    }

    #[test]
    fn unexpected_hunk_lines_are_rejected() {
        let error = validate_patch("@@ -1,2 +1,2 @@\n keep\n?broken\n").expect_err("a bad prefix");
        assert!(error.contains("unexpected"), "{error}");
        assert!(error.contains("line 3"), "{error}");
    }

    #[test]
    fn hunk_counts_cannot_be_exceeded() {
        let error = validate_patch("@@ -1,1 +1,0 @@\n context\n").expect_err("too many lines");
        assert!(
            error.contains("more lines than its header counts"),
            "{error}"
        );
    }

    #[test]
    fn text_without_diff_structure_is_rejected() {
        let error = validate_patch("not a diff at all\n").expect_err("no diff content");
        assert!(error.contains("no unified diff"), "{error}");
    }
}
