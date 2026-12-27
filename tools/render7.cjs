// Render minute 7 without the remotion CLI (its package tree did not finish installing).
// Bundles once with @remotion/bundler, then renders stills or 100-frame chunks with
// @remotion/renderer. A chunk is written to a .tmp name and renamed, so a run that is
// killed mid-render leaves nothing that looks finished, and the next run resumes.
//
//   node tools/render7.mjs still <Comp> <frame> <out.png>
//   node tools/render7.mjs chunks <Comp> <prefix> <budgetSeconds>

const path = require("node:path");
const fs = require("node:fs");
const { bundle } = require("@remotion/bundler");
const { selectComposition, renderStill, renderMedia } = require("@remotion/renderer");

(async () => {
const [, , mode, comp, a, b] = process.argv;
const CHROME = "/usr/bin/google-chrome";
const BINS = "/opt/instinct/media/bin";   // the compositor package ships a partial ffmpeg
const entry = path.resolve("src/ep7/index7.ts");
fs.rmSync("node_modules/.cache", { recursive: true, force: true });

const inputProps = { muteAudio: true };
const serveUrl = await bundle({ entryPoint: entry, onProgress: () => {} });
const composition = await selectComposition({ serveUrl, id: comp, inputProps, browserExecutable: CHROME });
console.log("composition", comp, composition.width + "x" + composition.height, composition.durationInFrames);

if (mode === "stills") {
  fs.mkdirSync(b, { recursive: true });
  for (const f of a.split(",").map(Number)) {
    const out = path.join(b, "f" + f + ".png");
    await renderStill({ serveUrl, composition, inputProps, output: out, frame: f,
      browserExecutable: CHROME, imageFormat: "png", overwrite: true, scale: 0.5 });
    console.log("still", out);
  }
} else if (mode === "still") {
  await renderStill({
    serveUrl, composition, inputProps, output: b, frame: Number(a),
    browserExecutable: CHROME, imageFormat: "png", overwrite: true, scale: 0.5,
  });
  console.log("still", b);
} else {
  const prefix = a, budget = Number(b) * 1000;
  const dir = "out/chunks7";
  fs.mkdirSync(dir, { recursive: true });
  const t0 = Date.now();
  for (let i = 0; i < 18; i++) {
    const out = path.join(dir, `${prefix}_${String(i).padStart(2, "0")}.mp4`);
    if (fs.existsSync(out) && fs.statSync(out).size > 50000) { console.log("have", out); continue; }
    if (Date.now() - t0 > budget) { console.log("budget reached at chunk", i); break; }
    const tmp = out + ".tmp.mp4";
    const from = i * 100, to = Math.min(from + 99, composition.durationInFrames - 1);
    const st = Date.now();
    await renderMedia({
      serveUrl, composition, inputProps, outputLocation: tmp,
      frameRange: [from, to], codec: "h264", crf: 16,
      imageFormat: "jpeg", jpegQuality: 95, concurrency: 1,
      browserExecutable: CHROME, overwrite: true,
      onProgress: () => {},
    });
    fs.renameSync(tmp, out);
    console.log("chunk", i, from + "-" + to, Math.round((Date.now() - st) / 1000) + "s");
  }
  console.log("DONE pass");
}
})();
