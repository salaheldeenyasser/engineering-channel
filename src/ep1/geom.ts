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

/* one portrait type scale. A size chosen for the 1920 wide frame is unreadable on a
   phone once the frame is 1080 wide, so every small label comes off this floor rather
   than being nudged one at a time. 0.034W is about 37px at 1080. */
export const capP = (W: number, H: number, px: number) => (W > H ? px : Math.max(px, W * 0.034));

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
  /* portrait stacks the instrument: dial above, counter below, both on the frame's
     centre line, so the beat fills the height instead of sitting in a left-hand strip */
  if (W <= H) {
    const r = W * 0.34, counterW = 300 * U, cy = H * 0.30;
    return { cx: W / 2, cy, r, counterLeft: W / 2 - counterW * 0.62, counterTop: cy + r + 70 * U };
  }
  // the gauge shrinks until the counter fits beside it inside the margins, so the
  // two always read as one instrument: this gauge has counted one cycle.
  const counterW = 300 * U, gap = 70 * U, margin = 56 * U;
  const r = Math.min(H * 0.24, (W - 2 * margin - gap - counterW) / 2);
  const total = 2 * r + gap + counterW;
  const left = W / 2 - total / 2;
  return { cx: left + r, cy: H * 0.34, r, counterLeft: left + 2 * r + gap, counterTop: H * 0.34 - 74 };
};

/* ---------------- the shared portrait layout box ----------------
   One vertical box every portrait beat's content sits in, so the column stops being a
   horizontal strip with dead space under it and no beat crowds the caption.

     floor   0.075H   the highest any subject or its label may reach
     ceiling 0.605H   the lowest, set by the two approved lockups (00:35 ends 1152,
                      00:55 ends 1158) and by the caption band, which starts at 0.6438H

   The box is a floor and a ceiling, not a stretch: a beat inside it is untouched, a
   beat outside it is fitted by a translate, and only content taller than the box is
   scaled down. Fitting preserves composition, so no beat is re-laid-out to meet it.

   The bands below are measured, not guessed: content bbox per beat, taken from the
   portrait still at the beat's settle frame with a 110 luminance threshold, which
   keeps the subject and its labels and drops the ground glow and the air ticks. */
export const BOX = { top: 0.075, bottom: 0.605 };

export const boxFit = (H: number, top: number, bottom: number) => {
  const T = H * BOX.top, B = H * BOX.bottom, boxH = B - T;
  if (top >= T && bottom <= B) return { k: 1, dy: 0 };        // already inside: leave it alone
  const span = Math.max(1, bottom - top);
  const k = Math.min(1, boxH / span);
  const c = (top + bottom) / 2;
  return { k: +k.toFixed(4), dy: Math.round((T + B) / 2 - H / 2 - k * (c - H / 2)) };
};

// measured content bands, portrait, per beat id: [top, bottom] in px of 1920
export const MEASURED: Record<number, [number, number]> = {
  0: [300, 684], 1: [539, 1111], 2: [230, 786], 3: [231, 332],
  4: [304, 1120], 5: [192, 913], 6: [614, 1048], 7: [371, 1046],
  8: [152, 1092], 9: [168, 1149], 10: [197, 1191], 11: [197, 1191],
  12: [249, 1253], 13: [246, 1152], 14: [158, 1158], 15: [110, 1261],
};

export const portraitFit = (W: number, H: number, beatId: number) => {
  if (W > H) return { k: 1, dy: 0 };
  const m = MEASURED[beatId] ?? [0, H];
  return boxFit(H, m[0], m[1]);
};
