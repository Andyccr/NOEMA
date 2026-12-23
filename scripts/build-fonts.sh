#!/usr/bin/env bash
# Rebuild the self-hosted fonts after editing copy.
# Needs curl and Python with fonttools and brotli (set PYTHON to use a virtualenv).
# FONT_CACHE may point at a folder that already holds the four source files.
set -euo pipefail
cd "$(dirname "$0")/.."
PYTHON="${PYTHON:-python3}"
cache="${FONT_CACHE:-$(mktemp -d)}"
base=https://raw.githubusercontent.com/google/fonts/main/ofl
get() { [ -s "$cache/$2" ] || curl -fsSL -o "$cache/$2" "$base/$1"; }
get "bodonimoda/BodoniModa%5Bopsz,wght%5D.ttf" bodoni.ttf &
get "hankengrotesk/HankenGrotesk%5Bwght%5D.ttf" hanken.ttf &
get "notoserifsc/NotoSerifSC%5Bwght%5D.ttf" serifsc.ttf &
get "notosanssc/NotoSansSC%5Bwght%5D.ttf" sanssc.ttf &
wait
"$PYTHON" scripts/build-fonts.py "$cache" public/fonts
