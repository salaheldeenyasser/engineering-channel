> **Before building motion in any minute, read [Motion rules for a 60-second scene](motion-rules-60-second.md).** Use its scene-scale staging, motion layers and material cues; do not transplant interface-animation timings or curves into a minute-long illustrated scene.

# Building one minute of the episode

A minute is 1800 frames at 30 fps: 60 s of episode time, cut from the mix at that minute's
offset. Minutes 1, 2 and 3 are built this way; the pattern below is what they share.

## What a minute is made of

| Piece | Path | Notes |
|---|---|---|
| Caption times and text | `src/epN/beatsN.ts` | Beat times are the narration card times from `timeline.json` shifted by the minute's offset, so beat N opens at the same second it does in the episode. |
| Scene components | `src/epN/FramesN.tsx` | One pure component per beat: a function of local time and canvas. |
| Shell | `src/epN/EpN.tsx` | Night, the two lights, the ground, the band, the grade and the caption engine, shared with every other minute. |
| Audio | `public/epN_min.flac` | `ffmpeg -ss <offset> -t 60 -i <mix.wav> -c:a pcm_s16le public/epN_min.flac` |
| Compositions | `src/Root.tsx` | `EpN` at 1080x1920 and `EpNWide` at 1920x1080, both 1800 frames, 30 fps. |

## The rules the components follow

- Sizes come from `unit(W, H)` and `capP(W, H, px)`; horizontal anchors from `ax()`. Never a
  fraction of W for one axis and H for the other in the same shape.
- The portrait cut is the shorts deliverable and is authored first. The wide cut is
  **composed** for 16:9, not scaled up from the portrait drawing: each scene carries a `wide`
  branch with its own sizes and balance.
- Captions: `*word*` is a hero word, `|` ends a line, `||` ends a page. The parser strips every
  asterisk and lets the word kind carry the emphasis, so a hero word keeps its punctuation.
- One component per beat, no shared mutable state, so a beat can be re-rendered alone.

## Rendering, resumably

Chunks of 100 frames, so a run that ends mid-render costs one chunk rather than the minute.
`tools/render_minute.sh` does this: it drops any chunk that is not exactly 100 frames, renders
the next missing one, and stops when its time budget is spent. Run it repeatedly.

```
tools/render_minute.sh Ep2  p 55     # portrait, chunks in out/chunks2/
tools/render_minute.sh Ep2Wide w 55  # wide
```

When it prints `ALL DONE`, concatenate and mux the minute's own wav over the silent result:

```
ls out/chunks2/p_*.mp4 | sed "s|^|file '|;s|$|'|" > /tmp/list.txt
ffmpeg -y -f concat -safe 0 -i /tmp/list.txt -c copy out/m2_portrait_silent.mp4
ffmpeg -y -i out/m2_portrait_silent.mp4 -i public/ep2_min.flac \
  -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest out/m2_portrait.mp4
```

Use the minute's wav rather than the chunks' own audio: it removes any drift at the joins.

## The check before a minute is called finished

1. Measure, never eyeball. Scan the encoded file every half second and read the outer ink
   margin on all four sides:

```
python3 tools/measure_margins.py out/m2_portrait.mp4
```

   Report the smallest margin and where it is. Know what it is: a rain streak from the ground
   texture counts as ink, so name the object rather than the number alone.
2. Look at a contact sheet of one still per beat, both cuts, and fix composition before
   rendering the whole minute.
3. Re-encode a lighter delivery copy only after the master is measured, and say which file is
   the master.

## Loudness and subtitles

The series is delivered at **-14 LUFS integrated with true peak under -1 dBTP**. Measure the
master, then normalise in two passes (the first pass only measures; the second applies):

```
ffmpeg -i out/mN_wide.mp4 -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null -
```

Take `input_i`, `input_tp`, `input_lra`, `input_thresh` and `target_offset` from the JSON and
run the second pass with them:

```
ffmpeg -y -i out/mN_wide.mp4 \
  -af "loudnorm=I=-14:TP=-1:LRA=11:measured_I=<i>:measured_TP=<tp>:measured_LRA=<lra>:measured_thresh=<th>:offset=<off>:linear=false" \
  -c:v copy -c:a aac -b:a 192k -movflags +faststart out/mN_wide_n.mp4
```

Re-measure the result and iterate once if the true peak is above -1 dBTP; AAC encoding can
lift peaks by a few tenths, so aim the filter's TP about half a dB lower than the ceiling.
Minute 2 needed three passes to settle at -13.93 LUFS / -1.66 dBTP, minute 3 two passes at
-14.19 LUFS / -1.26 dBTP.

The wide cut carries a subtitle sidecar, `subtitles/epN_landscape.srt`, generated from the same
narration cards the captions use: one entry per card, times shifted by the minute's offset,
card text on one line. The portrait cut does not get one; its captions are burned in.
