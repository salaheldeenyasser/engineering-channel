# engineering-channel

Source for an illustrated engineering channel: short vertical films that explain how
engineered things fail, drawn entirely in code. There are no stills, no stock plates and
no raster art anywhere in the pipeline. Every frame is React components rendered by
Remotion at 1080x1920, 30 fps, with the narration as a separate audio bed.

The style is a night ground: a dark, lit-from-within field with one object or one
diagram as the subject, cream linework, a single gold accent, and a caption engine that
carries the script at the bottom of the frame. One style per video.

## The six staging patterns

Every beat in a shot list is assigned one pattern. A pattern fixes the projection, the
ground and the motion vocabulary, so a change of projection is a cut to a different
pattern, never a mix inside one frame.

| Pattern | Name | What it is | Where it is used |
| --- | --- | --- | --- |
| P1 | Frontal section | Straight into a fuselage cross-section, interior receding to one vanishing point inside the circle. | Pressure, the cycle, tank tests: anything where the section is the subject |
| P2 | Night wide | Empty environment: sky, moon, reeds and ground, the object small in the middle third. | Transitions, held breaths, opening and closing images |
| P3 | Diagram ground | Flat linework laid on the night ground plane, read from slightly above: sheets, strips, bars, traces, routes. | Mechanism, measurement, route, chronology |
| P4 | Close detail | One element fills the frame in the dark: a rivet, a corner radius, a pane. | The smallest objects, and beats where scale is the argument |
| P5 | Title card | Type on the night ground with a place to stand: horizon, ground plane, route. | Dates, registrations, counts that deserve their own beat |
| P6 | Section side | True side elevation of an aircraft in silhouette, orthographic. | Flight paths, break-ups, the fleet, the test rig |

## The look config

`src/looks/b4.json` is the active look, and it is the single place a style change
happens. Palette, caption metrics, type, easing and spring constants all live there.
Nothing in the components hardcodes a colour or a timing curve: they read the look
through `useLook()` (`src/theme.ts`). Retargeting the style is an edit to that file plus
a re-render, never a code change.

`src/look.json` and `src/looks/b.json`, `src/looks/b2.json` are earlier variants, kept
so the look system stays honest: the same geometry renders under different configs.

## Rendering one segment

Install and start the studio:

    npm install
    npx remotion studio src/index.ts

Render a segment (frame numbers come from the beat sheet in `src/ep1/beats.ts`):

    npx remotion render src/index.ts Ep1 out/seg.mp4 --frames=460-689 --concurrency=1

Render a single frame to check a scene before committing to a render:

    npx remotion still src/index.ts Ep1 out/check.png --frame=520

A finished segment is muxed with its audio bed:

    ffmpeg -i out/seg.mp4 -i <bed>.wav -c:v copy -c:a aac -b:a 192k -shortest out/final.mp4

Long renders are cut into chunks of about 200 frames and concatenated, because a single
process on one CPU times out past roughly 230 frames.

## Layout

    src/index.ts        Remotion entry
    src/Root.tsx        compositions: Ep1 (the episode) plus the proof variants
    src/theme.ts        look context; every component reads its constants here
    src/looks/          look configs; b4.json is the active one
    src/ep1/beats.ts    the beat sheet: times, pattern, scene, caption pages
    src/ep1/Ep1.tsx     the composition: scene switch, sky, ground, grade, captions
    src/ep1/kit.tsx     shared kit: ground, bands, grade, captions, counters, labels
    src/ep1/Section.tsx P1 frontal section
    src/ep1/Detail.tsx  P4 close detail: window, rivet, square inch
    src/ep1/Diagram.tsx P3 diagram ground: outline, calendar, corner, gauge, strips
    src/ep1/Side.tsx    P6 section side: scale, two aircraft
    src/scenes/         the earlier cabin proof scene
    docs/               shot list, script, style card, design rules, rebuild notes

## What is not in this repo

Renders, contact sheets, audio beds, audio masters and node_modules. `.gitignore` keeps
all of them out. A clone of this repo cannot produce a film without the narration bed,
which is supplied separately.
