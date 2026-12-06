#!/usr/bin/env bash
set -euo pipefail
umask 077
if [ "$(id -u)" -eq 0 ]; then echo 'Run as an ordinary user, not root.' >&2; exit 1; fi
node_bin=$(command -v node) || { echo 'Node.js 22 or later required.' >&2; exit 1; }
"$node_bin" -e 'if (+process.versions.node.split(".")[0] < 22 || process.platform !== "linux") process.exit(1)' || { echo 'Linux and Node.js 22+ required.' >&2; exit 1; }
src=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
dest="$HOME/.local/share/mcpilot-diagnostics/0.2.0-preview"
for f in diagnostics.mjs cli.mjs diagnostics.test.mjs README.md; do test -f "$src/$f"; done
"$node_bin" --test "$src/diagnostics.test.mjs"
mkdir -p -- "$(dirname -- "$dest")"
if [ -e "$dest" ] || [ -L "$dest" ]; then echo "Already exists: $dest (not overwritten)." >&2; exit 1; fi
mkdir -m 0700 -- "$dest"
for f in diagnostics.mjs cli.mjs diagnostics.test.mjs README.md; do install -m 0600 -- "$src/$f" "$dest/$f"; done
"$node_bin" "$dest/cli.mjs" --list
printf 'Installed locally: %s\n' "$dest"
