import type { JSX } from "nsh";
import { Text, View } from "nsh";

export type CodeLanguage = "tsx" | "rust" | "shell";

type TokenKind =
  | "plain"
  | "keyword"
  | "tag"
  | "string"
  | "attribute"
  | "comment"
  | "punctuation"
  | "number";

interface Token {
  text: string;
  kind: TokenKind;
}

const KIND_CLASS: Record<TokenKind, string> = {
  plain: "text-foreground",
  keyword: "font-semibold text-code-keyword",
  tag: "text-code-tag",
  string: "text-code-string",
  attribute: "text-code-constant",
  comment: "text-code-comment",
  punctuation: "text-muted-foreground",
  number: "text-code-constant",
};

const TSX_KEYWORDS = new Set([
  "as",
  "async",
  "await",
  "break",
  "case",
  "catch",
  "class",
  "const",
  "continue",
  "default",
  "delete",
  "do",
  "else",
  "export",
  "extends",
  "false",
  "finally",
  "for",
  "from",
  "function",
  "if",
  "import",
  "in",
  "instanceof",
  "let",
  "new",
  "null",
  "of",
  "return",
  "switch",
  "this",
  "throw",
  "true",
  "try",
  "type",
  "typeof",
  "undefined",
  "var",
  "void",
  "while",
  "yield",
]);

const RUST_KEYWORDS = new Set([
  "as",
  "async",
  "await",
  "const",
  "crate",
  "else",
  "enum",
  "false",
  "fn",
  "for",
  "if",
  "impl",
  "in",
  "let",
  "match",
  "mod",
  "mut",
  "pub",
  "return",
  "self",
  "static",
  "struct",
  "super",
  "trait",
  "true",
  "type",
  "use",
  "where",
]);

function isIdentifierStart(char: string): boolean {
  return /[A-Za-z_$]/.test(char);
}

function isIdentifierPart(char: string): boolean {
  return /[A-Za-z0-9_$-]/.test(char);
}

function pushToken(tokens: Token[], text: string, kind: TokenKind): void {
  if (!text) {
    return;
  }
  const previous = tokens[tokens.length - 1];
  if (previous && previous.kind === kind) {
    previous.text += text;
  } else {
    tokens.push({ text, kind });
  }
}

function displayText(text: string): string {
  return text.replace(/\t/g, "\u00a0\u00a0").replace(/ /g, "\u00a0");
}

function isCommandLine(line: string): boolean {
  const trimmed = line.trimStart();
  return trimmed.startsWith("cargo ") || trimmed.startsWith("nsh ");
}

function tokenizeShell(line: string): Token[] {
  const tokens: Token[] = [];
  let index = 0;
  let firstWord = true;
  while (index < line.length) {
    const char = line[index];
    if (/\s/.test(char)) {
      let end = index + 1;
      while (end < line.length && /\s/.test(line[end])) {
        end += 1;
      }
      pushToken(tokens, line.slice(index, end), "plain");
      index = end;
      continue;
    }
    let end = index + 1;
    while (end < line.length && !/\s/.test(line[end])) {
      end += 1;
    }
    const word = line.slice(index, end);
    const kind: TokenKind = word.startsWith("-")
      ? "keyword"
      : firstWord
        ? "tag"
        : "plain";
    pushToken(tokens, word, kind);
    firstWord = false;
    index = end;
  }
  return tokens;
}

function tokenizeCode(line: string, language: CodeLanguage): Token[] {
  if (language === "shell" || isCommandLine(line)) {
    return tokenizeShell(line);
  }

  const tokens: Token[] = [];
  let index = 0;
  let inTag = false;
  let tagNameSeen = false;

  while (index < line.length) {
    const char = line[index];

    if (char === "/" && line[index + 1] === "/") {
      pushToken(tokens, line.slice(index), "comment");
      break;
    }

    if (char === '"' || char === "'" || char === "`") {
      let end = index + 1;
      while (end < line.length) {
        if (line[end] === "\\") {
          end += 2;
          continue;
        }
        if (line[end] === char) {
          end += 1;
          break;
        }
        end += 1;
      }
      pushToken(tokens, line.slice(index, end), "string");
      index = end;
      continue;
    }

    if (/\s/.test(char)) {
      let end = index + 1;
      while (end < line.length && /\s/.test(line[end])) {
        end += 1;
      }
      pushToken(tokens, line.slice(index, end), "plain");
      index = end;
      continue;
    }

    if (language === "tsx" && char === "<") {
      const next = line[index + 1] ?? "";
      if (next === "/" || isIdentifierStart(next)) {
        inTag = true;
        tagNameSeen = false;
        pushToken(tokens, char, "punctuation");
        index += 1;
        continue;
      }
    }

    if (language === "tsx" && char === ">" && inTag) {
      pushToken(tokens, char, "punctuation");
      inTag = false;
      tagNameSeen = false;
      index += 1;
      continue;
    }

    if (isIdentifierStart(char)) {
      let end = index + 1;
      while (end < line.length && isIdentifierPart(line[end])) {
        end += 1;
      }
      const word = line.slice(index, end);
      let kind: TokenKind = "plain";
      if (language === "tsx") {
        if (inTag) {
          if (!tagNameSeen || line[index - 1] === ".") {
            kind = "tag";
            tagNameSeen = true;
          } else {
            kind = "attribute";
          }
        } else if (TSX_KEYWORDS.has(word)) {
          kind = "keyword";
        } else if (/^[A-Z]/.test(word)) {
          kind = "tag";
        }
      } else if (RUST_KEYWORDS.has(word)) {
        kind = "keyword";
      } else if (/^[A-Z]/.test(word)) {
        kind = "tag";
      } else {
        let lookahead = end;
        while (lookahead < line.length && line[lookahead] === " ") {
          lookahead += 1;
        }
        if (line[lookahead] === "(") {
          kind = "tag";
        }
      }
      pushToken(tokens, word, kind);
      index = end;
      continue;
    }

    if (/[0-9]/.test(char)) {
      let end = index + 1;
      while (end < line.length && /[0-9._]/.test(line[end])) {
        end += 1;
      }
      pushToken(tokens, line.slice(index, end), "number");
      index = end;
      continue;
    }

    if ("{}()[]<>/.,;:=+-*&|!?".includes(char)) {
      pushToken(tokens, char, "punctuation");
      index += 1;
      continue;
    }

    pushToken(tokens, char, "plain");
    index += 1;
  }

  return tokens;
}

export function CodeLines(props: {
  code: string;
  language?: CodeLanguage;
}): JSX.Element {
  const language = props.language ?? "tsx";
  const lines = props.code.replace(/\n$/, "").split("\n");
  return (
    <View class="flex-col">
      {lines.map((line) => {
        const tokens = tokenizeCode(line, language);
        if (tokens.length === 0) {
          return (
            <View class="flex-row">
              <Text class="shrink-0 font-mono text-xs leading-relaxed text-foreground">
                {"\u00a0"}
              </Text>
            </View>
          );
        }
        return (
          <View class="flex-row">
            {tokens.map((token) => (
              <Text
                class={`shrink-0 font-mono text-xs leading-relaxed ${KIND_CLASS[token.kind]}`}
              >
                {displayText(token.text)}
              </Text>
            ))}
          </View>
        );
      })}
    </View>
  );
}
