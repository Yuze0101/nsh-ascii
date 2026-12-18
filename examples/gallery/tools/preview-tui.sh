#!/bin/sh
# Preview every nsh-glyph component in its terminal (Cell) dialect.
#
# Opens the gallery on NSH's terminal host. The Components page renders the
# live TUI specimen for every component, and every detail page has its full
# live demo in the same terminal surface.
set -eu
cd "$(dirname "$0")/.."

if ! nsh component list 2>&1 | grep -Eq '^tui[[:space:]]+installed'; then
  nsh component add tui
fi

exec nsh run --target tui "$@"
