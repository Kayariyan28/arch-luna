#!/bin/sh
# Links Arch Luna skills into a Claude Code skills folder (default: ~/.claude/skills).
# Usage: sh scripts/install-skills.sh [target-dir]
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TARGET="${1:-$HOME/.claude/skills}"
mkdir -p "$TARGET"
for d in "$ROOT"/skills/*/; do
  name="$(basename "$d")"
  if [ -e "$TARGET/$name" ] && [ ! -L "$TARGET/$name" ]; then echo "skip $name (a real folder already exists)"; continue; fi
  ln -sfn "$d" "$TARGET/$name"
  echo "linked $name -> $TARGET/$name"
done
echo "Skills read files relative to the package root: $ROOT"
