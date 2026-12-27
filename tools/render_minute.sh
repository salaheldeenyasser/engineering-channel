#!/bin/bash
# Render one minute in 100-frame chunks, resumably.
#   tools/render_minute.sh <Composition> <prefix> [budget seconds]
#     e.g. tools/render_minute.sh Ep2 p 55
# Chunks land in out/chunks2/<prefix>_NN.mp4. A chunk that is not exactly 100 frames (a run
# that ended mid-render) is dropped and re-rendered. Run it repeatedly until it prints ALL DONE.
set -u
cd "$(dirname "$0")/.."
comp=${1:?composition}; pre=${2:?prefix}; budget=${3:-55}
dir=out/chunks2; mkdir -p "$dir"
start=$(date +%s)
while :; do
  for f in "$dir/${pre}_"*.mp4; do
    [ -e "$f" ] || continue
    n=$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$f" | tr -d ,)
    [ "$n" = "100" ] || { echo "dropping $f ($n frames)"; rm -f "$f"; }
  done
  i=0; while [ -s "$dir/${pre}_$(printf %02d $i).mp4" ]; do i=$((i+1)); done
  st=$((i*100)); [ $st -ge 1800 ] && { echo "ALL DONE $pre"; break; }
  en=$((st+99)); [ $en -gt 1799 ] && en=1799
  [ $(( $(date +%s) - start )) -ge $budget ] && { echo "budget reached, next chunk $i"; break; }
  f="$dir/${pre}_$(printf %02d $i).mp4"
  npx remotion render src/index.ts "$comp" "$f" --frames=$st-$en \
    --image-format=jpeg --jpeg-quality=95 --browser-executable=/usr/bin/google-chrome >> "$dir/${pre}.log" 2>&1
  [ -s "$f" ] && echo "chunk $i $st-$en $(du -h "$f" | cut -f1)" || { echo "FAILED chunk $i $st-$en"; break; }
done
