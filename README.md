# The Comet episode, episode 1

The eight-minute explainer about the de Havilland Comet's square windows, built as
a Remotion project. Eight one-minute builds, each with its own component set, all
sharing one kit and one set of look files. One set of components renders two
formats; every per-format number lives in a look file, so the portrait build is
never a crop of the landscape one.

## What is here

- `src/ep1/` … `src/ep8/` — the eight minutes. `ep1` also holds the shared kit
  (`kit.tsx`, `Detail.tsx`, `Diagram.tsx`, `Side.tsx`, `Section.tsx`), the beats
  timeline and `geom.ts`; later minutes import their frames and helpers from it.
  Each minute has its own `EpN.tsx` composition and `beatsN.ts` timeline.
- `src/looks/` — palette, type scale, layout and per-format rules. Landscape has
  `captions: false`: no burned-in captions in the 16:9 cut, the subtitle track is
  a sidecar `.srt`. Portrait keeps its word-by-word captions.
- `public/` — the narration masters (`ep1_min.flac`, `ep2_min.flac` …
  `ep8b_min.flac`), the music bed (`beat.wav`) and the three fonts. These are
  source, not output, and are tracked.
- `tools/` — the resumable chunk renderers (`render_minute.sh`, and
  `render_minute8.sh` for minute 8's 1936 frames), `render7.mjs` for minute 7, and
  the margin measurement scripts.
- `src/three/` — the Three.js layer: a scene rendered inside a Remotion composition and
  driven by the frame number, for shots that need real depth. `docs/three-layer.md` has the
  pattern, the determinism rules and the WebGL flags the CLI render needs.
- `docs/` — the shot list for the full episode, the script, the style card, the
  minute build guide and the Three.js layer.
- `subtitles/` — the landscape subtitle tracks, one `.srt` per minute.

## Compositions

Every minute is registered twice, once per format, plus the whole episode:

| id | format | what it is |
| --- | --- | --- |
| `Ep1` … `Ep8` | 1080x1920 | each minute, captions on (the shorts build) |
| `Ep1Wide` … `Ep8Wide` | 1920x1080 | each minute, no burned-in captions |
| `ThreeDemo` / `ThreeDemoWide` | 1080x1920 / 1920x1080 | the Three.js layer's worked example, 60 frames |
| `Episode` | 1080x1920 | the eight minutes in order, 14,536 frames |
| `EpisodeWide` | 1920x1080 | the eight minutes in order, 14,536 frames |

Frame counts are the delivered cuts: 1800 frames (60.00 s) for minutes 1 to 7, and
1936 (64.52 s) for minute 8. `Episode` and `EpisodeWide` are a Remotion `Series`
of the eight, so they play in order with each minute's own audio in place.

## Clone to rendered minute

    npm install
    npx remotion render src/index.ts Ep1Wide out/ep1_landscape.mp4

For the portrait cut:

    npx remotion render src/index.ts Ep1 out/ep1_portrait.mp4

The whole episode, either format:

    npx remotion render src/index.ts EpisodeWide out/episode_landscape.mp4
    npx remotion render src/index.ts Episode out/episode_portrait.mp4

14,536 frames is hours on one core. Render minute by minute and concatenate, which
is how the delivered cuts were made.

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

    ffmpeg -f concat -safe 0 -i list.txt -i public/ep1_min.flac \
      -c:v copy -c:a aac -b:a 192k -shortest out/ep1_landscape.mp4

`subtitles/ep1_landscape.srt` is generated from the same timeline as the picture
(`/workspace/ep1/timeline.json`), so cue text and timing match the narration. Each
minute has its own `epN_landscape.srt` in the same folder.
