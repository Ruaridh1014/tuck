#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

STORE_BUILD=false
if [[ "${1:-}" == "--chrome-web-store" ]]; then
  STORE_BUILD=true
  shift
fi

VERSION="$(node -p "JSON.parse(require('fs').readFileSync('manifest.json','utf8')).version")"
OUT_DIR="${1:-$ROOT_DIR/dist}"
mkdir -p "$OUT_DIR"
OUT_DIR="$(cd "$OUT_DIR" && pwd)"
PACKAGE_NAME="tuck-v${VERSION}"

FILES=(
  LICENSE manifest.json background.js content.js
  sidebar.html sidebar.js sidepanel.html sidepanel.js
  newtab.html newtab.js newtab.css options.html options.js options.css
  shared _locales
  icons/icon-16.png icons/icon-32.png icons/icon-48.png icons/icon-128.png
)

if [[ "$STORE_BUILD" == true ]]; then
  PACKAGE_NAME+="-chrome-web-store"
  STAGING_DIR="$(mktemp -d)"
  trap 'rm -rf "$STAGING_DIR"' EXIT
  COPYFILE_DISABLE=1 tar -cf - "${FILES[@]}" | tar -xf - -C "$STAGING_DIR"
  cd "$STAGING_DIR"
  # The Chrome Web Store package has no automatic new-tab routing code.
  printf '%s\n' 'export const newTabRouting = null;' > shared/newtab-routing.js
fi

ZIP_PATH="$OUT_DIR/$PACKAGE_NAME.zip"
rm -f "$ZIP_PATH"
zip -r -X "$ZIP_PATH" "${FILES[@]}" -x "*.DS_Store" "*~"

echo "Packaged: $ZIP_PATH"
unzip -l "$ZIP_PATH"
