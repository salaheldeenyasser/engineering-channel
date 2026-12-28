# The Three.js layer

A scene that needs depth can be written in Three.js and dropped into a Remotion
composition like any other shot. It renders in the same pipeline, in the same two formats,
and it re-renders deterministically: the frame number is the only clock.

This is a layer inside the existing build, not a second tool. The 2D minutes are unchanged
and still render the way they did.

## What is here

| Path | What it is |
|---|---|
| `src/three/layer.tsx` | `ThreeLayer`, the wrapper, and `defineScene`, the factory that turns a scene definition into composition-ready components. |
| `src/three/register.tsx` | `threeCompositions(scene, opts)`: registers the portrait and wide compositions in `Root.tsx`. |
| `src/three/math.ts` | Deterministic helpers: seeded hash, `track`, `smoothstep`, `wrap`, `wave`. Replaces `Math.random` and every clock. |
| `src/three/palette.ts` | Reads colours from the look JSON, so 3D follows the same palette as the 2D layers. |
| `src/three/scenes/atrium.tsx` | The worked example: the hotel atrium, two suspended walkways, in depth. |
| `src/three/ThreeDemo.tsx` | The example's composition shell: the scene under the series grade, fonts and caption placement. |

Registered as `ThreeDemo` (1080x1920) and `ThreeDemoWide` (1920x1080), 60 frames at 30 fps.

## The pattern

A shot hands over a scene definition and gets back components for both formats.

```tsx
// src/three/scenes/my-shot.tsx
import { defineScene } from "../layer";
import { lookColor } from "../palette";
import { track, easeOut } from "../math";

export const myShot = defineScene({
  id: "myShot",
  durationInFrames: 120,
  fps: 30,

  // once per mounted canvas. Build geometry and materials here.
  setup: (ctx) => {
    const T = ctx.THREE;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(ctx.wide ? 34 : 46, ctx.width / ctx.height, 0.1, 200);
    const slab = new T.Mesh(new T.BoxGeometry(30, 0.5, 3), new T.MeshStandardMaterial({ color: lookColor(ctx.look, "cool") }));
    scene.add(slab, new T.HemisphereLight(0xffffff, 0x000000, 1));
    return { scene, camera, slab };
  },

  // every frame. Pure: same frame in, same scene out.
  update: (h, f, ctx) => {
    h.slab.position.y = 8 + easeOut(track(f.progress, 0, 1)) * 2;
    h.camera.position.set(0, 4, f.wide ? 28 : 22);
    h.camera.lookAt(0, 9, -4);
    h.camera.updateProjectionMatrix();
  },
});
```

```tsx
// src/Root.tsx
import { threeCompositions } from "./three";
import { myShot } from "./three/scenes/my-shot";

{threeCompositions(myShot, { id: "MyShot" })}
```

That registers `MyShot` at 1080x1920 and `MyShotWide` at 1920x1080, both wrapped in the
episode's own `LookProvider` (portrait look `lookB4`, landscape `lookB4W`).

A shot that needs its own shell — a caption, the grade, a second layer — can pass any
`{id, durationInFrames, fps, Portrait, Wide}` object instead of a `defineScene` result;
`src/three/ThreeDemo.tsx` does exactly that.

### What the frame gives you

`update(handle, frame, ctx)`:

| field | meaning |
|---|---|
| `frame` | frame inside this layer's timeline, from `useCurrentFrame()` |
| `t` | `frame / fps`, in seconds |
| `progress` | 0 at the first frame, 1 at the last |
| `format` | `"portrait"` or `"wide"`, taken from the composition's own size |
| `width`, `height` | the composition's pixel size |

`ctx` carries `THREE`, `look`, `wide` and the same size numbers, so a scene never imports
the look file or guesses the aspect.

## Determinism rules

The layer exists to make a 3D shot behave like every other shot in the build: a chunk can be
re-rendered alone and land on the same pixels. That only holds if these rules do.

**The frame number is the only clock.** No `requestAnimationFrame`, no `THREE.Clock`, no
`Date.now()`, no `performance.now()`, no CSS transition, no `<Video>`-style external time.
The wrapper calls `renderer.setAnimationLoop(null)` so nothing can start a loop behind your
back. Anything that moves is a function of `frame.t` or `frame.progress`.

**Randomness is seeded, not sampled.** `Math.random()` is banned. `hash01(seed, i)` and
`hashRange(seed, i, a, b)` give the same number on every run, every machine, every format.
The dust in the example is 700 particles placed from `hashRange(11, …)`.

**The drawing buffer is pinned.** `setPixelRatio(1)` and `setSize(width, height, false)` mean
the canvas is exactly the composition's pixels. Device pixel ratio is machine state and must
not reach the output.

**The draw is synchronous and before the capture.** The draw runs in a layout effect on every
commit, i.e. on every frame change, before the browser paints; Remotion screenshots after the
paint. `preserveDrawingBuffer: true` keeps the buffer readable for the capture and
`gl.finish()` closes the pipeline before it.

**One renderer per mount, disposed on unmount.** A renderer that seeks through a long shot
mounts the component repeatedly; leaked WebGL contexts are what kill a headless render
halfway. The wrapper calls `dispose()` and `forceContextLoss()` on the way out, and the
scene's own `dispose` is where geometries and materials go.

**The backend is pinned, not inherited.** WebGL output depends on the GL backend the browser
runs. Two backends give the same frame to within 2/255 per channel — invisible, but not
byte-identical. Pass `--gl=swangle` and it is byte-identical run to run. See below.

### The check, run and recorded

Same frame rendered twice in two separate processes, `--gl=swangle`:

```
npx remotion still src/index.ts ThreeDemo     out/det_p15_a.png --frame=15 --gl=swangle
npx remotion still src/index.ts ThreeDemo     out/det_p15_b.png --frame=15 --gl=swangle
npx remotion still src/index.ts ThreeDemoWide out/det_w44_a.png --frame=44 --gl=swangle
npx remotion still src/index.ts ThreeDemoWide out/det_w44_b.png --frame=44 --gl=swangle
md5sum out/det_p15_*.png out/det_w44_*.png
```

The pairs hash the same. Identical output, two frames, both formats.

## WebGL in the CLI renderer

Measured on this machine (Linux, no GPU, 2 cores), Remotion 4.0.551, Chrome Headless Shell
158.0.8127.2 as downloaded by `npx remotion browser ensure`:

- **Headless Shell does WebGL.** With no flags at all, the render produced a real WebGL 2
  scene. Remotion's own headless build carries the ANGLE/SwiftShader stack; a full
  `/usr/bin/google-chrome` is not required.
- **`--gl=swangle` is the setting to use.** It passes `--use-gl=angle
  --use-angle=swiftshader` to Chrome: software rendering, no GPU, no driver. Set it on every
  render of a composition that contains a three scene, or pin it once in a config file:

  ```ts
  // remotion.config.ts
  import { Config } from "@remotion/cli/config";
  Config.setChromiumOpenGlRenderer("swangle");
  ```

- **`--gl=angle`** also works: it passes `--use-gl=angle --enable-unsafe-swiftshader`, which
  is Chromium's opt-in to its software WebGL fallback.
- **Do not pass `--disable-gpu`.** With it, `getContext("webgl2")` returns null and the
  canvas renders black. This was checked directly against Chrome.
- **A black canvas is a WebGL failure, not a scene bug.** If a still comes back empty, check
  the backend before touching the scene.
- **Cost.** Software rasterisation is the whole cost. On 2 cores: a 1080x1920 frame of the
  example takes about 0.8 s, so the 60-frame portrait shot renders in about 50 s wall clock
  including bundle and browser start; 1920x1080 is cheaper per frame (fewer pixels, same
  geometry). Render in frame ranges like the 2D minutes, and keep `--concurrency=1` on a
  small box.
- **`antialias` is the biggest lever.** It is on by default in the wrapper. Turning it off
  (`renderer: {antialias: false}`) roughly halves the cost on a software rasteriser and
  trades it for stair-stepped edges; the grade and grain hide some of that.

## When not to reach for 3D

3D costs about two orders of magnitude more render time per frame than the vector
components, and it buys exactly one thing: real depth. Reach for it when the shot's meaning
is spatial — a gap between two decks, a camera move through a volume, a light that has to
fall across a surface at an angle.

Do not reach for it for:

- **Anything the 2D kit already draws well.** Diagrams, sections, elevations, gauge faces,
  counters and the whole caption system stay 2D. A three-dimensional bar chart is a 2D bar
  chart with slower rendering.
- **Type.** Captions, titles and labels stay in the DOM above the canvas, where the series
  type scale and the look file already control them.
- **A move a 2D camera push can fake.** If the shot is a slow push over a flat plane, the
  existing components do it for free.
- **Lighting for its own sake.** If the frame would read the same with painted light on flat
  shapes, it should be flat shapes. That is the house style.
- **A shot that must match a 2D beat exactly.** Mixing a 3D beat into a run of vector beats
  is a visible change of material; use it where the change is wanted, or keep the run 2D.

## Adding a scene, in order

1. Write `src/three/scenes/<name>.tsx` with `defineScene`. Take every colour from `ctx.look`,
   every random number from `hash*`, every movement from `frame`.
2. Render one still in both formats and look at it:
   `npx remotion still src/index.ts <Id> out/a.png --frame=45 --gl=swangle`
   `npx remotion still src/index.ts <Id>Wide out/b.png --frame=45 --gl=swangle`
3. Register with `threeCompositions` in `src/Root.tsx`.
4. Render the shot with `--gl=swangle`, then check two frames twice as above if the shot will
   be re-rendered in chunks.
