import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { useLook } from "../theme";
import { rgba, Label, Num, useCanvas } from "./kit";
import { unit, ax, windowGeom, cornerGeom, roundRect, capP } from "./geom";

// P4 CLOSE DETAIL — one element fills the frame in the dark. Macro, no vanishing point.

const useLocal = (start: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps - start;
};

/* ---------- beat 0: a cabin window from inside ---------- */
export const DetailWindow: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme, L } = useLook();
  const local = useLocal(start);
  const { fps } = useVideoConfig();
  // The film opens close on the window with the corner in frame, and the camera is
  // already moving: a steady pull back for the whole beat, with a slight drift, so
  // no frame of the first three seconds is locked off.
  const s0 = interpolate(local, [0, 3.42], [1.26, 0.88], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.33, 0, 0.35, 1) });
  const breath = 0.92 + 0.08 * Math.sin(local * 1.7);

  // the window is 16.6 by 14 inches, so its height and corner radius come from its width
  const g = windowGeom(W, H, 0.55, 0.62);
  const ww = g.ww, wh = g.wh, r = g.r;
  const wx = W / 2, wy = H * 0.44;
  const cornerX = wx - ww / 2, cornerY = wy - wh / 2;      // the window's top-left corner
  const tx = interpolate(local, [0, 3.42], [ax(W, H, 0.30), ax(W, H, 0.335)], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ty = interpolate(local, [0, 3.42], [H * 0.24, H * 0.145], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="panelG" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0%" stopColor="#2E3941" />
          <stop offset="52%" stopColor="#1D262D" />
          <stop offset="100%" stopColor="#0D1218" />
        </linearGradient>
        <linearGradient id="glassG2" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0%" stopColor="#40606F" />
          <stop offset="46%" stopColor="#223945" />
          <stop offset="100%" stopColor="#0E1B22" />
        </linearGradient>
        <radialGradient id="moonOnGlass" cx="30%" cy="24%" r="58%">
          <stop offset="0%" stopColor="rgba(200,214,226,0.55)" />
          <stop offset="55%" stopColor="rgba(140,170,190,0.16)" />
          <stop offset="100%" stopColor="rgba(120,150,170,0)" />
        </radialGradient>
        <radialGradient id="spillG" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(190,208,222,0.16)" />
          <stop offset="60%" stopColor="rgba(190,208,222,0.05)" />
          <stop offset="100%" stopColor="rgba(190,208,222,0)" />
        </radialGradient>
        <clipPath id="glassClip">
          <rect x={wx - ww / 2} y={wy - wh / 2} width={ww} height={wh} rx={r} />
        </clipPath>
        <filter id="winBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="26" />
        </filter>
        <filter id="apronBlur2" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="70" />
        </filter>
        <linearGradient id="lipG" x1="0" y1="0" x2="0.95" y2="0.85">
          <stop offset="0%" stopColor="rgba(255,236,200,1)" />
          <stop offset="22%" stopColor="rgba(255,220,168,0.62)" />
          <stop offset="62%" stopColor="rgba(255,214,158,0.20)" />
          <stop offset="100%" stopColor="rgba(255,214,158,0.05)" />
        </linearGradient>
      </defs>

      {/* the apron light the window is lit by, warm from below left */}
      <ellipse cx={W * 0.22} cy={H * 0.74} rx={W * 0.40} ry={H * 0.30} fill={rgba(theme.hero, 0.26)} filter="url(#apronBlur2)" />
      <ellipse cx={W * 0.34} cy={H * 0.52} rx={W * 0.30} ry={H * 0.26} fill={rgba("#FFE3BC", 0.10)} filter="url(#apronBlur2)" />
      <ellipse cx={W * 0.10} cy={H * 0.92} rx={W * 0.22} ry={H * 0.14} fill={rgba("#FFE7C2", 0.16)} filter="url(#apronBlur2)" />

      <g transform={`translate(${tx} ${ty}) scale(${s0}) translate(${-cornerX} ${-cornerY})`} opacity={Math.min(1, local * 9)}>
        {/* the cabin side: skin panel, dark, lit only by the window */}
        <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#panelG)" />
        <ellipse cx={wx} cy={wy} rx={520} ry={620} fill="url(#spillG)" opacity={breath} />

        {/* panel seams and rivet lines, so the surface has scale */}
        <line x1={0} y1={wy - H * 0.245} x2={W} y2={wy - 470} stroke={rgba(theme.base, 0.55)} strokeWidth={3} />
        <line x1={0} y1={wy + 470} x2={W} y2={wy + H * 0.245} stroke={rgba(theme.base, 0.55)} strokeWidth={3} />
        {Array.from({ length: 22 }, (_, i) => (
          <g key={`rv${i}`}>
            <circle cx={40 + i * 46} cy={wy - 442} r={4} fill={rgba("#5B6A74", 0.38)} />
            <circle cx={40 + i * 46} cy={wy + 498} r={4} fill={rgba("#5B6A74", 0.32)} />
          </g>
        ))}

        {/* the window: skin thickness, then an inset frame, then the glass */}
        <rect x={wx - ww / 2 - 26} y={wy - wh / 2 - 26} width={ww + 52} height={wh + 52} rx={r + 26}
          fill={rgba("#2C3841", 0.95)} stroke={rgba(theme.base, 0.9)} strokeWidth={4} />
        <rect x={wx - ww / 2 - 12} y={wy - wh / 2 - 12} width={ww + 24} height={wh + 24} rx={r + 12}
          fill="none" stroke={rgba("#7C8B95", 0.55)} strokeWidth={5} />
        <rect x={wx - ww / 2} y={wy - wh / 2} width={ww} height={wh} rx={r}
          fill="url(#glassG2)" stroke={rgba("#0A0F13", 0.9)} strokeWidth={4} />

        <g clipPath="url(#glassClip)">
          {/* the night outside: a cold glow and a horizon far below */}
          <rect x={wx - ww / 2} y={wy - wh / 2} width={ww} height={wh} fill="url(#moonOnGlass)" opacity={breath} />
          <rect x={wx - ww / 2} y={wy + 120} width={ww} height={wh} fill={rgba("#0A1218", 0.55)} />
          <line x1={wx - ww / 2} y1={wy + 120} x2={wx + ww / 2} y2={wy + 120}
            stroke={rgba("#8FA3B0", 0.18)} strokeWidth={2} />
          {/* rain on the glass, running down */}
          {Array.from({ length: 16 }, (_, i) => {
            const k = (i * 37) % 100;
            const x = wx - ww / 2 + 16 + (k / 100) * (ww - 32);
            const y0 = wy - wh / 2 + ((local * 40 + k * 7) % wh);
            return <line key={`r${i}`} x1={x} y1={y0} x2={x + 2} y2={y0 + 26 + (k % 5) * 12}
              stroke={rgba("#C8D6E0", 0.13 + (k % 4) * 0.03)} strokeWidth={2} strokeLinecap="round" />;
          })}
          {/* one specular sweep on the glass */}
          <path d={`M${wx - 200} ${wy + 260} L${wx + 60} ${wy - 280} L${wx + 120} ${wy - 280} L${wx - 140} ${wy + 260} Z`}
            fill={rgba("#DDEAF2", 0.09)} />
        </g>

        {/* the inner lip: the frame's edge catching the apron light, bright low left */}
        <rect x={wx - ww / 2 + 4} y={wy - wh / 2 + 4} width={ww - 8} height={wh - 8} rx={r - 4}
          fill="none" stroke="url(#lipG)" strokeWidth={15} />
        <rect x={wx - ww / 2 + 6} y={wy - wh / 2 + 6} width={ww - 12} height={wh - 12} rx={r - 6}
          fill="none" stroke={rgba("#C6D3DB", 0.34)} strokeWidth={3} />
      </g>
    </svg>
  );
};

/* ---------- beat 7: the corner, the hole, and the crack that starts it ----------
   Landscape composition: the skin owns the upper left, the window opening and its
   pane own the lower right, and the corner sits between them with both straight
   runs in frame, so it reads as the corner of a window before the caption says so.
   Corner radius 76 mm (3 in), the Comet I window figure in ARC R&M 3248 sec. 2.2;
   the rivet hole is 4 mm, drawn at the same scale, which is the whole argument. */
export const DetailRivet: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme, L } = useLook();
  const local = useLocal(start);
  const { fps } = useVideoConfig();
  const U = unit(W, H);

  // The whole window in frame, drawn from the ratio table: 16.6 wide by 14 high,
  // corner radius 3 in, which is 18 per cent of the width. The corner is the point
  // of the beat, so it is drawn at its real size rather than rounded up.
  const g = cornerGeom(W, H);
  const cx = W * 0.5 - g.ww / 2;            // the window's left edge
  const cy = H * 0.46 - g.wh / 2;           // the window's top edge
  const R = g.r, holeR = g.holeR;

  const inS = spring({ frame: local * fps, fps, config: L.spring.intro });
  const crack = interpolate(local, [1.4, 2.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const callout = interpolate(local, [0.5, 1.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });

  // the arc's centre is inside the window, one radius in from each edge
  const ccx = cx + R, ccy = cy + R;
  const amx = ccx - R * Math.SQRT1_2, amy = ccy - R * Math.SQRT1_2;   // midpoint of the corner arc
  // the countersunk rivet sits in the skin, just outside the corner, and the crack
  // leaves it for the arc: 4 mm hole at the same scale as the 76 mm radius
  const holeX = cx - 46 * U, holeY = cy - 46 * U;

  // The three labels belong beside the hole, not across the frame. When the skin to
  // the left of the hole can hold them they sit there with a short leader; when it
  // cannot (portrait) they stack above the window as before. Never off the margin.
  const labelW = 430 * U, labelGap = 56 * U, margin = 28 * U;
  const besideX = holeX - labelGap - labelW;
  const beside = besideX >= margin;
  const labelLeft = beside ? besideX : Math.max(16, cx - 660 * U);
  const labelTop = beside ? [holeY - 110 * U, holeY - 40 * U, holeY + 30 * U] : [cy - 216 * U, cy - 154 * U, cy - 92 * U];
  const labelAlign = "right" as const;   // labels always end at the leader, never over the window

  return (
    <>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="skinLit2" x1="0%" y1="0%" x2="72%" y2="100%">
            <stop offset="0%" stopColor="#6B7883" />
            <stop offset="38%" stopColor="#404C56" />
            <stop offset="100%" stopColor="#161D23" />
          </linearGradient>
          <radialGradient id="glassG3" cx="72%" cy="70%" r="80%">
            <stop offset="0%" stopColor="#101A22" />
            <stop offset="100%" stopColor="#04070A" />
          </radialGradient>
          <radialGradient id="holeG3" cx="38%" cy="32%" r="64%">
            <stop offset="0%" stopColor="#04060A" />
            <stop offset="70%" stopColor="#0A0F13" />
            <stop offset="100%" stopColor="#39434B" />
          </radialGradient>
        </defs>

        {/* the skin the window is cut into */}
        <rect x={-60} y={-60} width={W + 120} height={H + 120} fill="url(#skinLit2)" />
        {Array.from({ length: 26 }, (_, i) => (
          <line key={`g${i}`} x1={-60} y1={-60 + i * 46} x2={W + 60} y2={-60 + i * 46}
            stroke="rgba(255,255,255,0.022)" strokeWidth={2} />
        ))}

        {/* the opening: shadow, then glass, then the frame lip */}
        <path d={roundRect(cx, cy, g.ww, g.wh, R)} fill="rgba(0,0,0,0.55)" transform={`translate(${10 * U} ${14 * U})`} />
        <path d={roundRect(cx, cy, g.ww, g.wh, R)} fill="url(#glassG3)" />
        <path d={roundRect(cx, cy, g.ww, g.wh, R)} fill="none" stroke={rgba("#0A0F13", 0.95)} strokeWidth={26 * U} />
        <path d={roundRect(cx, cy, g.ww, g.wh, R)} fill="none" stroke={rgba("#C6D3DB", 0.75)} strokeWidth={5 * U} />

        {/* the radius, on the corner the film is about */}
        <g opacity={callout}>
          <path d={`M${cx} ${cy + R} A${R} ${R} 0 0 1 ${cx + R} ${cy}`}
            fill="none" stroke={rgba(theme.hero, 0.98)} strokeWidth={7 * U} strokeLinecap="round" />
          <line x1={ccx} y1={ccy} x2={amx} y2={amy}
            stroke={rgba(theme.hero, 0.55)} strokeWidth={3 * U} strokeDasharray={`${12 * U} ${10 * U}`} />
          <circle cx={ccx} cy={ccy} r={11 * U} fill={rgba(theme.hero, 1)} />
          <circle cx={ccx} cy={ccy} r={22 * U} fill="none" stroke={rgba(theme.hero, 0.55)} strokeWidth={3 * U} />
        </g>

        {/* the rivet hole, and the crack leaving it */}
        <g opacity={inS}>
          <circle cx={holeX} cy={holeY} r={holeR + 16 * U} fill={rgba("#C7D4DC", 0.10)} />
          <circle cx={holeX} cy={holeY} r={holeR} fill="url(#holeG3)" stroke={rgba("#DEE8EE", 0.75)} strokeWidth={3 * U} />
          <circle cx={holeX} cy={holeY} r={holeR * 0.55} fill="#03050A" />
          <path d={`M${holeX} ${holeY} L${holeX + (amx - holeX) * crack} ${holeY + (amy - holeY) * crack}`}
            stroke={rgba("#F4EFE6", 0.95)} strokeWidth={4 * U} strokeLinecap="round" fill="none" />
        </g>
        {beside ? (
          <line x1={labelLeft + labelW + 6 * U} y1={holeY} x2={holeX - holeR - 10 * U} y2={holeY}
            stroke={rgba("#F4EFE6", 0.55)} strokeWidth={2 * U} opacity={inS} />
        ) : null}
      </svg>

      {/* labels at one scale, clear of the window */}
      <div style={{ position: "absolute", left: labelLeft, top: Math.max(16, labelTop[1]), width: labelW, textAlign: labelAlign, fontFamily: "CapBold", fontSize: 54 * U, letterSpacing: "0.02em", color: rgba(theme.hero, 0.98), opacity: 0.95 * callout, textShadow: "0 6px 18px rgba(0,0,0,0.85)" }}>R 76 mm</div>
      <div style={{ position: "absolute", left: labelLeft, top: Math.max(16, labelTop[2]), width: labelW, textAlign: labelAlign, fontFamily: "CapBold", fontSize: capP(W, H, 34), letterSpacing: "0.10em", color: rgba("#F4EFE6", 0.98), opacity: 0.96 * callout, textShadow: "0 6px 18px rgba(0,0,0,0.85)" }}>CORNER RADIUS</div>
      <div style={{ position: "absolute", left: labelLeft, top: Math.max(16, labelTop[0]), width: labelW, textAlign: labelAlign, fontFamily: "CapBold", fontSize: capP(W, H, 34), letterSpacing: "0.12em", color: rgba("#F4EFE6", 0.98), opacity: 0.98 * inS, textShadow: "0 6px 18px rgba(0,0,0,0.85)" }}>RIVET HOLE 4 mm</div>
    </>
  );
};

/* ---------- beat 14: one square inch, read as a measurement ----------
   A square inch of skin with the swell drawn against a dashed unpressurised
   reference, and the load it carries stated as a comparison the eye can read:
   the same weight as a gallon of water. No radiating arrows. */
export const DetailSquare: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme, L } = useLook();
  const local = useLocal(start);
  const { fps } = useVideoConfig();

  const inS = spring({ frame: local * fps, fps, config: L.spring.intro });
  const swell = interpolate(local, [0.6, 2.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.33, 1, 0.68, 1) });
  const load = interpolate(local, [0.3, 1.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.33, 1, 0.68, 1) });
  const jug = interpolate(local, [1.1, 2.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.33, 1, 0.68, 1) });
  const eq = interpolate(local, [1.5, 2.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // per-format layout lives in the look file; these are the fallbacks
  const lay = (L as any).layout?.square ?? { S: 400, cx: 318, cy: 742, jw: 300, jh: 470, jx: 812, jy: 760, labelTop: 1032 };
  const S = lay.S, cx = lay.cx, cy = lay.cy;
  const g = 5 + 13 * swell;

  const jw = lay.jw, jh = lay.jh, jx = lay.jx, jy = lay.jy;
  // The equals lives in the gap between the square and the jug. Its length comes
  // from that gap, so portrait cannot collapse it onto the jug's edge.
  const gapPx = (jx - jw / 2) - (cx + S / 2 + g);
  /* portrait stacks the square over the jug, so the equals turns into a horizontal
     pair between them on the centre line and its length stops coming from a sideways
     gap that no longer exists */
  const stack = W <= H;
  const eqX = stack ? W / 2 : ((cx + S / 2 + g) + (jx - jw / 2)) / 2;
  const eqY = stack ? (lay.eqY ?? jy) : jy;
  const eqGap = stack ? 26 : 52;
  const eqW = stack ? (lay.eqW ?? 220) : Math.min(176, Math.max(56, gapPx - 40));

  return (
    <>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="skinMacro2" cx="42%" cy="40%" r="78%">
            <stop offset="0%" stopColor="#3B464E" />
            <stop offset="52%" stopColor="#212A30" />
            <stop offset="100%" stopColor="#080B0E" />
          </radialGradient>
          <radialGradient id="bulgeG" cx="50%" cy="44%" r="56%">
            <stop offset="0%" stopColor="rgba(236,242,246,0.34)" />
            <stop offset="55%" stopColor="rgba(236,242,246,0.08)" />
            <stop offset="100%" stopColor="rgba(236,242,246,0)" />
          </radialGradient>
          <linearGradient id="waterG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(120,190,224,0.92)" />
            <stop offset="100%" stopColor="rgba(34,92,130,0.95)" />
          </linearGradient>
          <linearGradient id="skinPlate" x1="0" y1="0" x2="0.35" y2="1">
            <stop offset="0%" stopColor="rgba(96,110,120,0.92)" />
            <stop offset="52%" stopColor="rgba(58,70,79,0.92)" />
            <stop offset="100%" stopColor="rgba(30,38,45,0.94)" />
          </linearGradient>
          <clipPath id="sqClip">
            <rect x={cx - S / 2 - g} y={cy - S / 2 - g} width={S + 2 * g} height={S + 2 * g} rx={6} />
          </clipPath>
          <linearGradient id="jugBody" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(20,28,34,0.92)" />
            <stop offset="50%" stopColor="rgba(30,40,48,0.92)" />
            <stop offset="100%" stopColor="rgba(16,22,28,0.92)" />
          </linearGradient>
        </defs>

        <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#skinMacro2)" />

        {/* ---- one square inch, carrying the atmosphere ---- */}
        <g opacity={inS}>
          {/* the air above, pressing down on the square */}
          <g opacity={load}>
            {[0, 1, 2, 3, 4, 5, 6].map((i) => {
              const x = cx - 150 + i * 50;
              return (
                <line key={i} x1={x} y1={cy - S / 2 - H * 0.078} x2={x} y2={cy - S / 2 - g - 44}
                  stroke={rgba(theme.cream, 0.20 + (i % 3) * 0.06)} strokeWidth={4} strokeLinecap="round" />
              );
            })}
          </g>
          {/* the reference square, unpressurised */}
          <rect x={cx - S / 2} y={cy - S / 2} width={S} height={S}
            fill="none" stroke={rgba(theme.cream, 0.40)} strokeWidth={3} strokeDasharray="12 12" />
          {/* the same square, filled with its load and swelled outward */}
          <rect x={cx - S / 2 - g} y={cy - S / 2 - g} width={S + 2 * g} height={S + 2 * g}
            fill="url(#skinPlate)" stroke={rgba("#F7F2E9", 1)} strokeWidth={7} />
          {/* the same skin as the fuselage: plate seams and a rivet line through the square */}
          <g clipPath="url(#sqClip)">
            <line x1={cx - S / 2 - g} y1={cy - S * 0.14} x2={cx + S / 2 + g} y2={cy - S * 0.14}
              stroke={rgba("#0A0E12", 0.55)} strokeWidth={3} />
            <line x1={cx - S / 2 - g} y1={cy + S * 0.26} x2={cx + S / 2 + g} y2={cy + S * 0.26}
              stroke={rgba("#0A0E12", 0.45)} strokeWidth={3} />
            {Array.from({ length: 9 }, (_, i) => (
              <circle key={`sqr${i}`} cx={cx - S / 2 + 34 + i * ((S - 68) / 8)} cy={cy - S * 0.20} r={5}
                fill={rgba("#C6D2DA", 0.55)} />
            ))}
            {Array.from({ length: 9 }, (_, i) => (
              <circle key={`sqr2${i}`} cx={cx - S / 2 + 34 + i * ((S - 68) / 8)} cy={cy + S * 0.34} r={5}
                fill={rgba("#C6D2DA", 0.45)} />
            ))}
          </g>
          <ellipse cx={cx} cy={cy} rx={S * 0.60} ry={S * 0.60} fill="url(#bulgeG)" opacity={0.18 + 0.22 * swell} />
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => (
            <path key={i} d={`M${cx + sx * (S / 2 + g)} ${cy + sy * (S / 2 + g) - sy * 34} L${cx + sx * (S / 2 + g)} ${cy + sy * (S / 2 + g)} L${cx + sx * (S / 2 + g) - sx * 34} ${cy + sy * (S / 2 + g)}`}
              stroke={rgba("#F7F2E9", 1)} strokeWidth={7} fill="none" />
          ))}
        </g>

        {/* ---- the same weight, as a gallon of water ---- */}
        <g opacity={jug}>
          {/* body */}
          <path d={`M${jx - jw / 2 + 26} ${jy - jh / 2 - 24} L${jx - jw / 2 + 26} ${jy - jh / 2 - 96} L${jx + jw / 2 - 26} ${jy - jh / 2 - 96} L${jx + jw / 2 - 26} ${jy - jh / 2 - 24}`}
            fill="none" stroke={rgba("#D3DFE7", 0.9)} strokeWidth={8} strokeLinejoin="round" />
          <rect x={jx - jw / 2 - 16} y={jy - jh / 2 - 128} width={jw + 32} height={34} rx={12} fill={rgba("#C6D3DC", 0.92)} />
          <rect x={jx - jw / 2} y={jy - jh / 2} width={jw} height={jh} rx={30}
            fill="url(#jugBody)" stroke={rgba("#DCE7EE", 0.92)} strokeWidth={7} />
          {/* water, high in the jug, with a bright surface */}
          <rect x={jx - jw / 2 + 9} y={jy - jh / 2 + 120} width={jw - 18} height={jh - 129} rx={24}
            fill="url(#waterG)" />
          <line x1={jx - jw / 2 + 12} y1={jy - jh / 2 + 120} x2={jx + jw / 2 - 12} y2={jy - jh / 2 + 120}
            stroke={rgba("#EAF6FF", 0.85)} strokeWidth={5} />
          {/* highlight and handle */}
          <rect x={jx - jw / 2 + 26} y={jy - jh / 2 + 22} width={16} height={jh - 120} rx={8} fill={rgba("#FFFFFF", 0.10)} />
          <path d={`M${jx + jw / 2 + 6} ${jy - jh / 2 + 70} q58 40 0 128`} fill="none"
            stroke={rgba("#DCE7EE", 0.85)} strokeWidth={12} strokeLinecap="round" />
        </g>

        {/* ---- the equals that carries the statement ---- */}
        <g opacity={eq}>
          <line x1={eqX - eqW / 2} y1={eqY - eqGap} x2={eqX + eqW / 2} y2={eqY - eqGap} stroke={rgba(theme.hero, 1)} strokeWidth={20} strokeLinecap="round" />
          <line x1={eqX - eqW / 2} y1={eqY + eqGap} x2={eqX + eqW / 2} y2={eqY + eqGap} stroke={rgba(theme.hero, 1)} strokeWidth={20} strokeLinecap="round" />
        </g>
      </svg>

      <div style={{
        position: "absolute", left: Math.min(cx - W * 0.23, W - W * 0.46 - 24), width: W * 0.46, top: lay.labelTop, textAlign: "center",
        fontFamily: "CapBold", fontSize: 44, letterSpacing: "0.12em", color: rgba("#F7F2E9", 1),
        opacity: 0.96 * inS, textShadow: "0 6px 18px rgba(0,0,0,0.85)",
      }}>ONE SQUARE INCH</div>
      <div style={{
        position: "absolute",
        left: stack ? W * 0.04 : Math.min(jx - W * 0.24, W - W * 0.48 - 24),
        width: stack ? W * 0.92 : W * 0.48,
        top: lay.labelTopJug ?? lay.labelTop, textAlign: "center",
        fontFamily: "CapBold", fontSize: 44, letterSpacing: "0.12em", color: rgba("#F7F2E9", 1),
        opacity: 0.96 * jug, textShadow: "0 6px 18px rgba(0,0,0,0.85)", lineHeight: 1.3,
      }}>{lay.labelLines === 1 ? "ONE GALLON OF WATER" : <>ONE GALLON<br />OF WATER</>}</div>
    </>
  );
};
