#!/bin/sh
# Emails can't show SVG, so the mailer attaches PNG copies of the mascots.
# Re-run this after editing any file in public/img/mascots/*.svg.
set -e
cd "$(dirname "$0")/../public/img/mascots"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
TMP="$(mktemp -d)"
NAMES="penguin duck otter cat clownfish santa"

shot() { # html-file width height out
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files \
    --default-background-color=00000000 --window-size="$2,$3" --screenshot="$4" "file://$1" 2>/dev/null
}

for m in $NAMES; do
  printf '<html><body style="margin:0"><img src="file://%s/%s.svg" width="240" height="240"></body></html>' "$PWD" "$m" > "$TMP/$m.html"
  shot "$TMP/$m.html" 240 240 "$PWD/$m.png"
done

ROW=""
for m in $NAMES; do ROW="$ROW<img src=\"file://$PWD/$m.svg\" width=\"120\" height=\"120\">"; done
printf '<html><body style="margin:0;display:flex;gap:8px">%s</body></html>' "$ROW" > "$TMP/row.html"
shot "$TMP/row.html" 760 120 "$PWD/row.png"

rm -rf "$TMP"
ls -1 "$PWD"/*.png
