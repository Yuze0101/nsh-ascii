#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

if [[ "$(uname -s)" == "Darwin" ]]; then
  sysroot="$(rustc --print sysroot)"
  export DYLD_LIBRARY_PATH="$sysroot/lib${DYLD_LIBRARY_PATH:+:$DYLD_LIBRARY_PATH}"
  if [[ -x "/opt/homebrew/opt/llvm/bin/llvm-ar" ]]; then
    export PATH="/opt/homebrew/opt/llvm/bin:$PATH"
  fi
fi

nsh package --target web

port="${PORT:-4173}"
echo "Serving http://127.0.0.1:$port/"
exec python3 -m http.server "$port" --bind 127.0.0.1 --directory ".nsh/out/NSH ASCII"

