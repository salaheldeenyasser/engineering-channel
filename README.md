# The Comet episode, episode 1

A one-minute explainer about the de Havilland Comet's square windows, built as a
Remotion project. One set of components renders two formats; every per-format
number lives in a look file, so the portrait build is never a crop of the
landscape one.

## What is here

- `src/ep1/` — the minute: components (`kit.tsx`, `Detail.tsx`, `Diagram.tsx`,
  `Side.tsx`, `Section.tsx`), the composition (`Ep1.tsx`) and the look files
  (`src/looks/b4w.json` landscape, `b4v.json` portrait).
- `src/looks/` — palette, type scale, layout and per-format rules. Landscape has
  `captions: false`: no burned-in captions in the 16:9 cut, the subtitle track is
  a sidecar `.srt`. Portrait keeps its word-by-word captions.
- `public/` — the narration master (`ep1_min.wav`, 60.5 s), the music bed
  (`beat.wav`) and the three fonts. These are source, not output, and are tracked.
- `docs/` — the shot list for the full episode, and the script and style card.
- `subtitles/ep1_landscape.srt` — the subtitle track for the landscape cut (133 cues).

## Compositions

| id | format | what it is |
| --- | --- | --- |
| `Ep1Wide` | 1920x1080 | the landscape minute, no burned-in captions |
| `Ep1` | 1080x1920 | the portrait minute, captions on (the shorts build) |

Both are 1816 frames at 30 fps.

## Clone to rendered minute

    npm install
    npx remotion render src/index.ts Ep1Wide out/ep1_landscape.mp4

For the portrait cut:

    npx remotion render src/index.ts Ep1 out/ep1_portrait.mp4

A Chrome or Chromium binary is required. Remotion downloads one on first run; if
the machine blocks that, pass the path explicitly:

    npx remotion render src/index.ts Ep1Wide out/ep1_landscape.mp4 \
      --browser-executable=/usr/bin/google-chrome

Rendering is CPU-bound and single-core safe at `--concurrency=1`. On a one-core
box the full minute takes about eleven minutes; render in frame ranges
(`--frames=0-249`, `--frames=250-499`, ...) and concatenate if a run may be
interrupted.

## Audio and subtitles

The picture and the narration are muxed at the end:

    ffmpeg -f concat -safe 0 -i list.txt -i public/ep1_min.wav \
      -c:v copy -c:a aac -b:a 192k -shortest out/ep1_landscape.mp4

`subtitles/ep1_landscape.srt` is generated from the same timeline as the picture
(`/workspace/ep1/timeline.json`), so cue text and timing match the narration.
