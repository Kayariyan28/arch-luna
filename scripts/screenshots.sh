#!/bin/sh
# Captures README screenshots with headless Chrome. Needs: a static server on :8765 serving dist/ (python3 -m http.server 8765 --directory dist).
# Usage: sh scripts/screenshots.sh
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; OUT="$ROOT/docs/images"; mkdir -p "$OUT"
CH="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
PROF="$(mktemp -d)"; BASE="${BASE:-http://localhost:8765/arch-luna.html}"
shot() { # name width height query
  "$CH" --headless=new --user-data-dir="$PROF" --enable-unsafe-swiftshader --use-angle=swiftshader --enable-webgl --ignore-gpu-blocklist \
    --hide-scrollbars --force-device-scale-factor=1 --window-size="$2,$3" --virtual-time-budget=9000 \
    --screenshot="$OUT/$1.png" "$BASE?$4" >/dev/null 2>&1 && echo "captured $1"
}
D="theme=dark"
[ "$1" = "--styles-only" ] || {
shot 01-axo-carbon        1600 1000 "$D"
shot 02-exploded          1600 1000 "$D&explode=4.6&cut=1"
shot 03-blush-section     1600 1000 "$D&style=blush-section&section=x:2.6&cut=0"
shot 04-plan-sheet        1600 1000 "$D&tab=plan&style=monograph&level=L0"
shot 05-plan-sheet-dark   1600 1000 "$D&tab=plan&level=L1"
shot 06-section           1600 1000 "$D&tab=section&style=structural-line"
shot 07-options           1600 1000 "$D&tab=options"
shot 08-site              1600 1000 "$D&tab=site"
shot 09-schedules         1600 1000 "$D&tab=schedules"
shot 10-factory           1600 1000 "$D&tab=factory"
shot 11-assistant         1600 1000 "$D&assist=1"
shot 12-inspector         1600 1000 "$D&select=furn:L2:f46&style=blue-accent&level=L2&upTo=L2&cut=1"
shot 13-light-theme       1600 1000 "theme=light&style=monograph&explode=3.5"
}
for key in supernova-wire carbon-console blush-section exploded-mono gallery-zones material-render noir-solid blueprint-night monograph structural-line trace-overlay mass-noir blue-accent signal-iso; do
  shot "style-$key" 1280 820 "$D&style=$key&recipe=1"
  # keep only the 3D stage (688x533 at x264,y151) so specimens show the drawing, not the app chrome
  sips -c 533 688 --cropOffset 151 264 "$OUT/style-$key.png" >/dev/null
done
rm -rf "$PROF"
