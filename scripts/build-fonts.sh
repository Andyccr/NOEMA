#!/usr/bin/env bash
# Rebuild the self-hosted fonts after editing copy.
# Needs: npm, python with fonttools and brotli (PYFTSUBSET can point at the binary).
set -euo pipefail
cd "$(dirname "$0")/.."
PYFTSUBSET="${PYFTSUBSET:-pyftsubset}"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
for pkg in @fontsource/noto-serif-sc @fontsource-variable/bodoni-moda @fontsource-variable/hanken-grotesk; do
  file="$(cd "$tmp" && npm pack --silent "$pkg")"
  mkdir -p "$tmp/$pkg"
  tar xzf "$tmp/$file" -C "$tmp/$pkg" --strip-components=1
done
mkdir -p public/fonts
cat src/data/*.ts src/data/types.json src/components/* src/layouts/* src/views/* src/pages/*.astro src/lib/*.ts > "$tmp/text.txt"
"$PYFTSUBSET" "$tmp/@fontsource/noto-serif-sc/files/noto-serif-sc-chinese-simplified-600-normal.woff2" \
  --text-file="$tmp/text.txt" --flavor=woff2 --layout-features='*' --output-file=public/fonts/noto-serif-sc-600.woff2
cp "$tmp/@fontsource-variable/bodoni-moda/files/bodoni-moda-latin-wght-normal.woff2" public/fonts/bodoni-moda.woff2
cp "$tmp/@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2" public/fonts/hanken-grotesk.woff2
cat "$tmp/@fontsource/noto-serif-sc/LICENSE" > public/fonts/OFL-noto-serif-sc.txt
cat "$tmp/@fontsource-variable/bodoni-moda/LICENSE" > public/fonts/OFL-bodoni-moda.txt
cat "$tmp/@fontsource-variable/hanken-grotesk/LICENSE" > public/fonts/OFL-hanken-grotesk.txt
ls -la public/fonts
