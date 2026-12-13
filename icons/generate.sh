#!/bin/sh
# Regenerates the PNG icons in public/ from the SVG sources (macOS only:
# uses Quick Look to render SVG and sips to resize).
#   icons/icon.svg      full-bleed app icon (iOS and Android round it themselves)
#   public/favicon.svg  rounded favicon, served as is
set -e
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
qlmanage -t -s 512 -o "$tmp" icons/icon.svg public/favicon.svg >/dev/null
cp "$tmp/icon.svg.png" public/icon-512.png
sips -z 192 192 "$tmp/icon.svg.png" --out public/icon-192.png >/dev/null
sips -z 180 180 "$tmp/icon.svg.png" --out public/apple-touch-icon.png >/dev/null
sips -z 32 32 "$tmp/favicon.svg.png" --out public/favicon-32.png >/dev/null
rm -rf "$tmp"
echo "Icons written to public/"
