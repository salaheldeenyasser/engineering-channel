#!/bin/bash
# Render minute 8 in 100-frame chunks, resumably.
#   tools/render_minute8.sh <Composition> <prefix> [budget seconds]
#     e.g. tools/render_minute8.sh Ep8 p8 95
# Minute 8 registers its own compositions in src/ep8/root8.tsx, so this entry point is used
# instead of src/index.ts: other minutes are being added to Root.tsx in parallel.
# The cut is 1936 frames, so the last chunk is 36 frames. A chunk that does not hold its
# own frame count is dropped and re-rendered. Run it repeatedly until it prints ALL DONE.
set -u
cd "$(dirname "$0")/.."
comp=${1:?composition}; pre=${2:?prefix}; budget=${3:-95}
dir=out/chunks8; mkdir -p "$dir"
start=$(date +%s)
while :; do
  for f in "$dir/${pre}_"*.mp4; do
    [ -e "$f" ] || continue
    k=$(basename "$f" .mp4); k=${k##*_}; k=$((10#$k))
    exp=100; [ $((k * 100 + 100)) -gt 1936 ] && exp=$((1936 - k * 100))
    n=$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$f" | tr -d ,)
    [ "$n" = "$exp" ] || { echo "dropping $f ($n frames, wanted $exp)"; rm -f "$f"; }
  done
  i=0; while [ -s "$dir/${pre}_$(printf %02d $i).mp4" ]; do i=$((i+1)); done
  st=$((i*100)); [ $st -ge 1936 ] && { echo "ALL DONE $pre"; break; }
  en=$((st+99)); [ $en -gt 1935 ] && en=1935
  [ $(( $(date +%s) - start )) -ge $budget ] && { echo "budget reached, next chunk $i"; break; }
  f="$dir/${pre}_$(printf %02d $i).mp4"
  npx remotion render src/ep8/root8.tsx "$comp" "$f" --frames=$st-$en \
    --image-format=jpeg --jpeg-quality=95 --browser-executable=/usr/bin/google-chrome >> "$dir/${pre}.log" 2>&1
  [ -s "$f" ] && echo "chunk $i $st-$en $(du -h "$f" | cut -f1)" || { echo "FAILED chunk $i $st-$en"; break; }
done
