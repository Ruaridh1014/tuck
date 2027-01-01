#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

VERSION="$(node -p "JSON.parse(require('fs').readFileSync('manifest.json','utf8')).version")"
OUT_DIR="${1:-$ROOT_DIR/dist}"
mkdir -p "$OUT_DIR"
ZIP_PATH="$OUT_DIR/tuck-v${VERSION}.zip"

rm -f "$ZIP_PATH"

zip -r -X "$ZIP_PATH" \
  LICENSE \
  manifest.json \
  background.js \
  content.js \
  sidebar.html \
  sidebar.js \
  sidepanel.html \
  sidepanel.js \
  newtab.html \
  newtab.js \
  newtab.css \
  options.html \
  options.js \
  options.css \
  shared \
  _locales \
  icons/icon-16.png \
  icons/icon-32.png \
  icons/icon-48.png \
  icons/icon-128.png \
  -x "*.DS_Store" "*~"

echo "Packaged: $ZIP_PATH"
unzip -l "$ZIP_PATH"
