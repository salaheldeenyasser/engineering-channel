import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { useLook } from "../theme";
import { rgba, Label, W, H } from "./kit";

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
        <rect key={i} x={x} y={-40} width={17} height={23} rx={8}
          fill={rgba("#DDE9F1", 0.5 + 0.5 * windowGlow)}
          stroke={rgba("#0A0F13", 0.5)} strokeWidth={1.5} />
      )) : null}
    </g>
  );
};

/* ---------- beat 2: the corner holds while the aircraft grows around it ---------- */
export const SideScale: React.FC<{ start: number }> = ({ start }) => {
  const { theme } = useLook();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame / fps - start;

  // px per aircraft unit: a window 34 units tall starts at 476 px and ends at 37 px
  const k = interpolate(local, [0.2, 3.5], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.45, 0, 0.25, 1),
  });
  const S = interpolate(k, [0, 1], [14, 0.95]);
  const winA = { x: 700, y: -30 };          // the window's top-left corner, aircraft units
  const cx0 = 330, cy0 = 640;               // where that corner sits at the start
  const cx1 = 730, cy1 = 817;               // and at the end, with the aircraft centred
  const ax = interpolate(k, [0, 1], [cx0, cx1]);
  const ay = interpolate(k, [0, 1], [cy0, cy1]);

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(${ax} ${ay}) scale(${S}) translate(${-winA.x} ${-winA.y})`}>
        <Comet len={1000} fill={rgba("#2B333B", 0.98)} rim={rgba("#8A99A3", 0.55)} windowGlow={0.2} />
      </g>
      {/* the window outline itself, held at the corner so the eye keeps its size */}
      <g opacity={interpolate(k, [0.75, 1], [0, 1], { extrapolateLeft: "clamp" })}>
        <rect x={ax - 6} y={ay - 6} width={17 * S + 12} height={23 * S + 12} rx={8 * S}
          fill="none" stroke={rgba(theme.hero, 0.95)} strokeWidth={3} />
      </g>
      <Label x={64} y={1690} size={26} opacity={0.5}>FUSELAGE  28 m</Label>
    </svg>
  );
};

/* ---------- beat 5: two Comets out of Rome, each breaking ---------- */
const Piece: React.FC<{
  id: string; x0: number; x1: number; len: number; t: { dx: number; dy: number; rot: number };
  fill: string; rim: string; glow: number; flash: number;
}> = ({ id, x0, x1, len, t, fill, rim, glow, flash }) => (
  <g transform={`translate(${t.dx} ${t.dy}) rotate(${t.rot} ${(x0 + x1) / 2 * (len / 1000)} 0)`}>
    <clipPath id={id}>
      <rect x={x0 * (len / 1000) - 2} y={-260 * (len / 1000)} width={(x1 - x0) * (len / 1000) + 4} height={420 * (len / 1000)} />
    </clipPath>
    <g clipPath={`url(#${id})`}>
      <Comet len={len} fill={fill} rim={rim} windowGlow={glow} />
    </g>
    <rect x={x0 * (len / 1000)} y={-70 * (len / 1000)} width={(x1 - x0) * (len / 1000)} height={140 * (len / 1000)}
      fill={rgba("#E3A93B", 0.55 * flash)} />
  </g>
);

export const SideTwo: React.FC<{ start: number }> = ({ start }) => {
  const { theme } = useLook();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame / fps - start;

  const band = 1300;
  const LEN = 470;

  // each aircraft climbs from the airport band, then breaks
  const plane = (t0: number, x0: number, y0: number, brk: number, idp: string) => {
    const t = Math.max(0, local - t0);
    const climb = interpolate(t, [0, 5], [0, 1], { easing: Easing.bezier(0.35, 0.05, 0.5, 1) });
    const x = x0 + climb * 400;
    const y = y0 - climb * 470;
    const rot = -26 + climb * 8;
    const b = interpolate(local, [brk, brk + 0.45], [0, 1], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.2, 0, 0.4, 1),
    });
    const b2 = interpolate(local, [brk + 0.2, brk + 2.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const flash = interpolate(local, [brk, brk + 0.18, brk + 0.5], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const pieces = [
      { x0: 620, x1: 1000, t: { dx: 26 * b + 60 * b2, dy: -30 * b + 200 * b2, rot: -14 * b - 40 * b2 } },
      { x0: 250, x1: 620, t: { dx: -10 * b, dy: 10 * b + 320 * b2, rot: 12 * b + 30 * b2 } },
      { x0: 0, x1: 250, t: { dx: -60 * b, dy: 40 * b + 420 * b2, rot: 40 * b + 90 * b2 } },
    ];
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
          <circle cx={0} cy={0} r={70 + 90 * flash} fill={rgba("#F4EFE6", 0.5 * flash)} />
        ) : null}
      </g>
    );
  };

  const lights = Array.from({ length: 26 }, (_, i) => ({ x: 10 + i * 42, on: 0.5 + 0.5 * Math.sin(local * 3 + i) }));

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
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
        {[120, 300, 470, 660, 840].map((x, i) => (
          <rect key={i} x={x} y={band - 26 - (i % 3) * 8} width={64} height={26 + (i % 3) * 8} rx={3}
            fill={rgba("#141B22", 0.9)} stroke={rgba(theme.cream, 0.10)} strokeWidth={2} />
        ))}
        <ellipse cx={540} cy={band + 40} rx={520} ry={70} fill={rgba("#E3A93B", 0.10)} filter="url(#sheetShadow)" />
      </g>

      {/* a light behind the airport, so the two are silhouettes with a rim */}
      <ellipse cx={540} cy={band - 340} rx={660} ry={430} fill={rgba("#C9DCEA", 0.10)} filter="url(#sheetShadow)" />
      <ellipse cx={540} cy={band - 200} rx={420} ry={220} fill={rgba("#E3A93B", 0.10)} filter="url(#sheetShadow)" />

      {plane(0.0, 250, band - 300, 1.75, "a")}
      {plane(0.55, 170, band - 210, 3.55, "b")}

      <Label x={64} y={1690} size={26} opacity={0.5}>ROME  1954</Label>
    </svg>
  );
};
