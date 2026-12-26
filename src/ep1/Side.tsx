import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { useLook } from "../theme";
import { rgba, Label, useCanvas } from "./kit";
import { ax } from "./geom";

// P6 SECTION SIDE — a true side elevation, orthographic, no perspective.
// The Comet is drawn once in aircraft units (length 1000, centreline y = 0) and placed
// by a single scale, so a change of scale is a pull-back, never a second projection.

export const Comet: React.FC<{
  len: number;               // length in px
  fill: string;
  rim?: string;
  windows?: boolean;
  windowGlow?: number;
  cockpit?: boolean;
  hi?: string;               // the light along the top of the skin
}> = ({ len, fill, rim, windows = true, windowGlow = 0, cockpit = true, hi = "#C9D5DD" }) => {
  const s = len / 1000;
  const WINS = Array.from({ length: 11 }, (_, i) => 700 - i * 30);
  return (
    <g transform={`scale(${s})`}>
      {/* fin */}
      <path d="M40 -46 L6 -168 Q4 -176 16 -176 L92 -176 Q104 -176 108 -166 L150 -52 Z"
        fill={fill} stroke={rim ?? "none"} strokeWidth={3} />
      {/* wing, side elevation: a swept blade that hangs below the belly */}
      <path d="M600 26 L470 36 L330 92 L296 92 L424 32 L506 22 Z" fill={fill} stroke={rim ?? "none"} strokeWidth={2} />
      {/* fuselage */}
      <path d="M20 -8 Q30 -62 120 -66 L800 -66 Q920 -66 978 -30 Q1004 -10 996 6 Q966 30 900 34 L210 34 Q110 34 60 16 Q26 4 20 -8 Z"
        fill={fill} stroke={rim ?? "none"} strokeWidth={3} />
      {/* the light lying along the top of the skin */}
      <path d="M140 -60 L790 -60 Q900 -60 966 -26" fill="none" stroke={rgba(hi, 0.5)} strokeWidth={4} strokeLinecap="round" />
      {/* the belly, darker */}
      <path d="M210 30 L890 30" fill="none" stroke={rgba("#05070A", 0.45)} strokeWidth={6} />
      {/* engine intakes in the wing root, at the wing's leading edge */}
      <ellipse cx={588} cy={40} rx={17} ry={13} fill={rgba("#05070A", 0.9)} />
      <ellipse cx={588} cy={40} rx={17} ry={13} fill="none" stroke={rgba(hi, 0.35)} strokeWidth={2} />
      <ellipse cx={548} cy={48} rx={14} ry={11} fill={rgba("#05070A", 0.85)} />
      {/* cockpit */}
      {cockpit ? (
        <path d="M912 -58 Q952 -54 970 -34 L928 -32 Q906 -40 912 -58 Z" fill={rgba("#C9D6DF", 0.55)} />
      ) : null}
      {/* the window row */}
      {windows ? WINS.map((x, i) => (
        <rect key={i} x={x} y={-40} width={17} height={14.34} rx={3.07}
          fill={rgba("#DDE9F1", 0.5 + 0.5 * windowGlow)}
          stroke={rgba("#0A0F13", 0.5)} strokeWidth={1.5} />
      )) : null}
    </g>
  );
};

/* ---------- beat 2: the corner holds while the aircraft grows around it ---------- */
export const SideScale: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame / fps - start;

  // The zoom out finishes early. Starting on a window and holding there for three
  // seconds left the frame a dark slab with holes in it; the whole aeroplane, lit,
  // is on screen from about 1.6 s into the beat, and then it holds with a slow push.
  const k = interpolate(local, [0.05, 1.6], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const hold = interpolate(local, [1.6, 4.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const S = interpolate(k, [0, 1], [7, 0.80]) * (1 - 0.035 * hold);
  const winA = { x: 700, y: -30 };                        // the window's top-left corner, aircraft units
  /* the local anchor must not shadow the imported ax(), or its own initialiser reads
     the binding before it exists and the whole beat throws at render time */
  const axC = interpolate(k, [0, 1], [ax(W, H, 0.30), ax(W, H, 0.525)]);
  const ay = interpolate(k, [0, 1], [H * 0.30, H * 0.360]);

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <filter id="apronBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="46" />
        </filter>
      </defs>

      {/* the apron the aircraft stands on: warm light from below, so the skin is lit */}
      <ellipse cx={axC - 90} cy={H * 0.56} rx={W * 0.46} ry={H * 0.14}
        fill={rgba(theme.hero, 0.14)} filter="url(#apronBlur)" />
      <ellipse cx={axC - 30} cy={H * 0.53} rx={W * 0.20} ry={H * 0.06}
        fill={rgba("#F2E4CA", 0.12)} filter="url(#apronBlur)" />

      <g transform={`translate(${axC} ${ay}) scale(${S}) translate(${-winA.x} ${-winA.y})`}>
        <Comet len={1000} fill={rgba("#414C56", 0.99)} rim={rgba("#E4EFF6", 0.98)} windowGlow={0.62} />
      </g>

      {/* the window that started the shot, marked while we are still close to it */}
      <g opacity={interpolate(k, [0, 0.45], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
        <rect x={ax - 6} y={ay - 6} width={17 * S + 12} height={14.34 * S + 12} rx={3.07 * S}
          fill="none" stroke={rgba(theme.hero, 0.95)} strokeWidth={3} />
      </g>

      <Label x={W * 0.059} y={H * 0.86} size={26} opacity={0.55}>FUSELAGE  28 m</Label>
    </svg>
  );
};

/* ---------- beat 5: two Comets out of Rome, each breaking ---------- */
const Piece: React.FC<{
  id: string; x0: number; x1: number; len: number; t: { dx: number; dy: number; rot: number; k?: number };
  fill: string; rim: string; glow: number; flash: number;
}> = ({ id, x0, x1, len, t, fill, rim, glow, flash }) => (
  <g transform={`translate(${t.dx} ${t.dy}) rotate(${t.rot} ${(x0 + x1) / 2 * (len / 1000)} 0) scale(${t.k ?? 1})`}>
    <clipPath id={id}>
      <rect x={x0 * (len / 1000) - 2} y={-260 * (len / 1000)} width={(x1 - x0) * (len / 1000) + 4} height={420 * (len / 1000)} />
    </clipPath>
    <g clipPath={`url(#${id})`}>
      <Comet len={len} fill={fill} rim={rim} windowGlow={glow} />
    </g>
    {/* the torn edge, not a block of colour: two thin lines where the metal parted */}
    <line x1={x0 * (len / 1000)} y1={-70 * (len / 1000)} x2={x0 * (len / 1000)} y2={70 * (len / 1000)}
      stroke={rgba("#E3A93B", 0.8 * flash)} strokeWidth={3} />
    <line x1={x1 * (len / 1000)} y1={-70 * (len / 1000)} x2={x1 * (len / 1000)} y2={70 * (len / 1000)}
      stroke={rgba("#E3A93B", 0.8 * flash)} strokeWidth={3} />
  </g>
);

export const SideTwo: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame / fps - start;

  const wide = W > H;
  const band = H * 0.86;
  /* portrait is not a shrunk landscape: the two aeroplanes are sized off the frame
     width and stacked up the climb, so they read at phone size instead of huddling
     in the top corner as two specks */
  const LEN = wide ? Math.min(W * 0.34, H * 0.62) : W * 0.62;

  // each aircraft climbs from the airport band, then breaks
  const plane = (t0: number, x0: number, y0: number, brk: number, idp: string, kx = 1, ky = 1) => {
    const t = Math.max(0, local - t0);
    const climb = interpolate(t, [0, 5], [0, 1], { easing: Easing.bezier(0.35, 0.05, 0.5, 1) });
    const x = x0 + climb * W * 0.30 * kx;
    const y = y0 - climb * H * 0.16 * ky;
    const rot = -26 + climb * 8;
    const b = interpolate(local, [brk, brk + 0.45], [0, 1], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.2, 0, 0.4, 1),
    });
    const b2 = interpolate(local, [brk + 0.2, brk + 2.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const flash = interpolate(local, [brk, brk + 0.18, brk + 0.5], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    /* the break-up is not one rigid event. Each section lets go 60 ms after the one
       ahead of it, so the aeroplane comes apart along its length instead of every piece
       leaving at the same instant. Subtle on purpose: a third of a second end to end. */
    const lag = 0.06;
    const bAt = (i: number) => interpolate(local, [brk + i * lag, brk + i * lag + 0.45], [0, 1], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.2, 0, 0.4, 1),
    });
    const b2At = (i: number) => interpolate(local, [brk + i * lag + 0.2, brk + i * lag + 2.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const pieces = [
      { x0: 600, x1: 1000, f: (b: number, b2: number) => ({ dx: 20 * b + 40 * b2, dy: -20 * b + 80 * b2, rot: -10 * b - 16 * b2, k: 1 + 0.42 * b2 }) },
      { x0: 250, x1: 600, f: (b: number, b2: number) => ({ dx: -8 * b - 14 * b2, dy: 8 * b + 150 * b2, rot: 10 * b + 26 * b2, k: 1 - 0.12 * b2 }) },
      { x0: 0, x1: 250, f: (b: number, b2: number) => ({ dx: -30 * b - 40 * b2, dy: 20 * b + 190 * b2, rot: 26 * b + 58 * b2, k: 1 - 0.28 * b2 }) },
    ].map((pc, i) => ({ x0: pc.x0, x1: pc.x1, t: pc.f(bAt(i), b2At(i)) }));
    return (
      <g transform={`translate(${x} ${y}) rotate(${rot})`}>
        {pieces.map((pc, i) => (
          <Piece key={i} id={`${idp}${i}`} x0={pc.x0} x1={pc.x1} len={LEN} t={pc.t}
            fill={rgba("#2A333B", 0.99)} rim={rgba("#D6E4EC", 0.95)} glow={0.55} flash={flash} />
        ))}
        {/* debris */}
        {b > 0.05 ? Array.from({ length: 10 }, (_, i) => {
          const k = (i * 37) % 100;
          const ang = -Math.PI / 2 + (k / 100 - 0.5) * 2.4;
          const sp = 40 + k;
          return <circle key={`d${i}`} cx={Math.cos(ang) * sp * b2 * 2.2} cy={Math.sin(ang) * sp * b2 * 2.2}
            r={2 + (k % 3)} fill={rgba("#9AA7B0", 0.75 * (1 - b2 * 0.5))} />;
        }) : null}
        {flash > 0.02 ? (
          <circle cx={0} cy={0} r={150 + 120 * flash} fill="url(#flashG)" opacity={0.75 * flash} />
        ) : null}
      </g>
    );
  };

  const lights = Array.from({ length: 26 }, (_, i) => ({ x: 10 + i * (W / 26), on: 0.5 + 0.5 * Math.sin(local * 3 + i) }));

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="flashG">
          <stop offset="0%" stopColor="rgba(244,239,230,0.85)" />
          <stop offset="38%" stopColor="rgba(227,169,59,0.35)" />
          <stop offset="100%" stopColor="rgba(227,169,59,0)" />
        </radialGradient>
      </defs>
      {/* the airport: a lit band on the ground */}
      <g>
        <rect x={-40} y={band} width={W + 80} height={4} fill={rgba(theme.cream, 0.16)} />
        {lights.map((l, i) => (
          <g key={i}>
            <circle cx={l.x} cy={band + 2} r={3} fill={rgba("#FFE9B8", 0.55 + 0.4 * l.on)} />
            <rect x={l.x - 1} y={band - 12} width={2} height={12} fill={rgba("#FFE9B8", 0.12)} />
          </g>
        ))}
        {/* terminal blocks and the apron glow */}
        {[0.11, 0.28, 0.44, 0.61, 0.78].map((fx, i) => (
          <rect key={i} x={fx * W} y={band - 26 - (i % 3) * 8} width={64} height={26 + (i % 3) * 8} rx={3}
            fill={rgba("#141B22", 0.9)} stroke={rgba(theme.cream, 0.10)} strokeWidth={2} />
        ))}
        <ellipse cx={W / 2} cy={band + 40} rx={W * 0.48} ry={H * 0.065} fill={rgba("#E3A93B", 0.10)} filter="url(#sheetShadow)" />
      </g>

      {/* a light behind the airport, so the two are silhouettes with a rim. In portrait the
          same fractions make a near-circular spotlight that swallows the caption, so the
          ground glow gets its own shape there: low, wide against its height, and sitting
          under the caption block instead of behind it. */}
      {wide ? (
        <>
          <ellipse cx={W / 2} cy={band - H * 0.34} rx={W * 0.78} ry={H * 0.52} fill={rgba("#C9DCEA", 0.065)} filter="url(#sheetShadow)" />
          <ellipse cx={W / 2} cy={band - H * 0.18} rx={W * 0.36} ry={H * 0.19} fill={rgba("#E3A93B", 0.10)} filter="url(#sheetShadow)" />
        </>
      ) : (
        <>
          <ellipse cx={W / 2} cy={band - H * 0.44} rx={W * 0.85} ry={H * 0.18} fill={rgba("#C9DCEA", 0.065)} filter="url(#sheetShadow)" />
          <ellipse cx={W / 2} cy={band - H * 0.01} rx={W * 0.95} ry={H * 0.075} fill={rgba("#E3A93B", 0.12)} filter="url(#sheetShadow)" />
        </>
      )}

      {wide ? (
        <>
          {plane(0.0, W * 0.14, band - H * 0.36, 3.62, "a", 0.8, 0.9)}
          {plane(0.55, W * 0.42, band - H * 0.24, 4.18, "b", 0.5, 0.6)}
        </>
      ) : (
        <>
          {/* the formation used to open a third of the frame away from the right edge and
              finish almost on it. The whole path is shifted instead of squeezed: it opens
              with a 130 px margin on the left and closes with a 130 px margin on the right,
              and the climb, the break-up and the separation still carry the movement. */}
          <g transform={`translate(${interpolate(local, [0, 5], [374, -94], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} 0)`}>
            {plane(0.0, -W * 0.18, band - H * 0.46, 3.62, "a", 1.35, 1.05)}
            {plane(0.55, -W * 0.04, band - H * 0.28, 4.18, "b", 1.0, 0.95)}
          </g>
        </>
      )}
      {/* both noses stay inside the frame at the top of the climb in either cut */}

      <Label x={W * 0.059} y={H * 0.88} size={26} opacity={0.5}>ROME  1954</Label>
    </svg>
  );
};
