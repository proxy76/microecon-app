#!/usr/bin/env bash
# Open the MicroPrep app (app/index.html) in the default browser.
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PAGE="$DIR/app/index.html"

if [[ ! -f "$PAGE" ]]; then
  echo "Cannot find $PAGE" >&2
  exit 1
fi

if grep -qi microsoft /proc/version 2>/dev/null && command -v explorer.exe >/dev/null; then
  # WSL: hand the Windows path to the Windows default browser.
  # explorer.exe returns exit code 1 even on success, so ignore it.
  explorer.exe "$(wslpath -w "$PAGE")" || true
elif command -v xdg-open >/dev/null; then
  xdg-open "$PAGE" >/dev/null 2>&1 &
elif command -v open >/dev/null; then
  open "$PAGE"
else
  echo "Open this file in your browser: $PAGE"
fi
