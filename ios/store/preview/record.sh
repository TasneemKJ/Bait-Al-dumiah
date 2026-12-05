#!/bin/sh
# App Store preview draft (iPhone, Arabic): the house and its first wish. Run from the repo root after npm run build.
# The track is silent (web sound is not captured). Upload is the owner's (A1).
set -e
T=$(mktemp -d); STUDIO=../..
PORT=4434 node scripts/serve.mjs dist >/dev/null 2>&1 & P=$!; trap 'kill $P' EXIT; sleep 3
cat > $T/c.json <<'JSON'
{"url":"http://127.0.0.1:4434/","store":true,"seconds":20,"out":"ios/store/preview/iphone-ar",
 "start":"s:button.home-play,1500;s:button.intro-skip,2500",
 "loop":"w,2000;s:[data-action^=objective],4000;w,2000;s:[data-action^=light],5000;w,9000"}
JSON
node $STUDIO/tools/record-clip.mjs $T/c.json
rm -rf ios/store/preview/*-frames ios/store/preview/*.txt ios/store/preview/*-last.png
