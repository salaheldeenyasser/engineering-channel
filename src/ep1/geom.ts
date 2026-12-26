// One geometry source for every component.
//
// The window is a real object with real dimensions, so it is drawn from a ratio
// table rather than from whatever the frame happens to be. Source: ARC R&M 3248,
// section 2.2 -- "Window: 16.6 in. wide x 14 in. high, corner radii 3 in.
// Escape hatch: 19.0 in. x 21.5 in. high, corner radii 4 in."
//
// Two rules follow from it and they cover every component in the film:
//   unit(W, H)      one size unit, so an object with an absolute size keeps it
//   f(W, H, ...)    every position is a fraction of the canvas
// Nothing is sized as a fraction of W in one axis and of H in the other.

export const WIN = { w: 16.6, h: 14, r: 3 };            // inches
export const HATCH = { w: 19.0, h: 21.5, r: 4 };        // inches

export const RATIO = {
  hOverW: WIN.h / WIN.w,          // 0.8434
  rOverW: WIN.r / WIN.w,          // 0.1807
  holeOverW: 2 / (WIN.w * 25.4),  // 4 mm hole radius on a 421.6 mm width = 0.00474
  hatchHOverW: HATCH.h / HATCH.w, // 1.1316
  hatchROverW: HATCH.r / HATCH.w, // 0.2105
};

// one unit: the short side against the portrait reference frame. Both formats have
// a 1080 short side, so U is 1 in each and objects keep their absolute size.
export const unit = (W: number, H: number) => Math.min(W, H) / 1080;

// every horizontal anchor: the design's offset from centre, kept as an absolute
// distance. A composition built for the 1080 portrait frame then sits centred in a
// 1920 landscape frame instead of hugging the portrait centre line.
export const ax = (W: number, H: number, f: number) => W / 2 + (f - 0.5) * 1080 * unit(W, H);

// the window, driven by its on-screen width. fw/fh are the share of the canvas it
// may take: the width cap and the height cap, whichever binds first.
export const windowGeom = (W: number, H: number, fw: number, fh: number) => {
  const ww = Math.min(W * fw, (H * fh) / RATIO.hOverW);
  return { ww, wh: ww * RATIO.hOverW, r: ww * RATIO.rOverW, holeR: Math.max(4, ww * RATIO.holeOverW) };
};

// the corner beat: the whole window inside the frame, driven by the radius cap so
// the corner reads at 18 per cent of the width, the way the real one does.
export const cornerGeom = (W: number, H: number, fw = 0.68, fh = 0.55) => {
  const ww = Math.min(W * fw, (H * fh) / RATIO.hOverW);
  return { ww, wh: ww * RATIO.hOverW, r: ww * RATIO.rOverW, holeR: Math.max(4, ww * RATIO.holeOverW) };
};

// a rounded rectangle path with the same radius on all four corners
export const roundRect = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y} L${x + w - r} ${y} A${r} ${r} 0 0 1 ${x + w} ${y + r} ` +
  `L${x + w} ${y + h - r} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} ` +
  `L${x + r} ${y + h} A${r} ${r} 0 0 1 ${x} ${y + h - r} ` +
  `L${x} ${y + r} A${r} ${r} 0 0 1 ${x + r} ${y} Z`;

// the gauge and its cycle counter are one instrument, so they are placed as a group:
// in landscape the pair is centred as a unit, in portrait the gauge keeps its anchor
// and the counter sits beside it.
export const gaugeGeom = (W: number, H: number) => {
  const U = unit(W, H);
  const r = H * 0.24;
  const counterW = 300 * U, gap = 70 * U;
  if (W > H) {
    const total = 2 * r + gap + counterW;
    const left = W / 2 - total / 2;
    return { cx: left + r, cy: H * 0.34, r, counterLeft: left + 2 * r + gap, counterTop: H * 0.34 - 74 };
  }
  // portrait: the gauge is sized from the width so it cannot run off the left edge,
  // and it is centred on the frame with the counter in the corner above it.
  const rp = W * 0.36;
  // no room beside the gauge in portrait, so the counter goes below it, centred
  return { cx: W / 2, cy: H * 0.34, r: rp, counterLeft: W / 2 - 150 * U, counterTop: H * 0.34 + rp + 40 };
};
