import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { useLook } from "../theme";
import { rgba, useCanvas } from "./kit";

// P1 FRONTAL SECTION — we look straight into the fuselage barrel, one vanishing point.
// Every acceptance item lives here: seats contained by the skin, an aisle floor with
// seat bases and contact shadows, inset window frames with skin thickness, a far door
// that reads as a door, no tunnel rings, headless measurement ticks, and a gap that
// reads as a gap in a still.

export const Section: React.FC<{
  p: number;            // inflation, 0..1
  gap?: number;         // 0..1 how much of the measurement annotation is shown
  arrows?: number;      // 0..1 tiled outward force arrows
  valve?: number;       // 0..1 crown inlet open, air entering
  cx?: number;
  cy?: number;
  scale?: number;
  tilt?: number;
  airTint?: number;     // 0..1 gold wash inside the cabin
  counterPop?: number;
}> = ({ p, gap = 0, arrows = 0, valve = 0, cx, cy, scale = 1, tilt = 0, airTint = 0 }) => {
  const { W, H } = useCanvas();
  const { theme, L } = useLook();
  const cX = cx ?? W / 2, cY = cy ?? H * 0.44;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const R0 = 300;
  const RS = R0;
  const R = R0 * (1 + 0.075 * p);

  const SEATS = [0, 1, 2, 3].flatMap((r) => {
    const s = 1 - r * 0.185;
    const y = R * 0.60 - r * R * 0.255;
    return [-0.62, -0.44, -0.26, 0.26, 0.44, 0.62].map((x) => ({
      x: x * R * s, y, w: 82 * s, h: 118 * s, o: 1 - r * 0.13,
    }));
  });
  const ROWS = [0, 1, 2].map((r) => ({ s: 1 - r * 0.20, y: R * 0.60 - r * R * 0.255, h: 118 * (1 - r * 0.20) }));
  const MEAS = Array.from({ length: 8 }, (_, i) => {
    const t = (i / 8) * Math.PI * 2 + Math.PI / 8;
    return { ux: Math.cos(t), uy: Math.sin(t) };
  });
  const STRINGERS = Array.from({ length: 48 }, (_, i) => {
    const t = (i / 48) * Math.PI * 2;
    return { x: Math.cos(t) * (R - 22), y: Math.sin(t) * (R - 22) };
  });
  const TILE = Array.from({ length: 26 }, (_, i) => {
    const t = (i / 26) * Math.PI * 2 + 0.1;
    return { ux: Math.cos(t), uy: Math.sin(t) };
  });

  const metalLo = (theme as any).metalLo ?? theme.skin.lo;
  const metalHi = (theme as any).metalHi ?? theme.cream;
  const moon3 = (theme as any).moon3 ?? theme.cream;

  const intro = 1;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="innerG1" cX="50%" cY="34%" r="78%">
          <stop offset="0%" stopColor="#2A3138" />
          <stop offset="55%" stopColor="#191F25" />
          <stop offset="100%" stopColor="#0B0E12" />
        </radialGradient>
        <clipPath id="cabinClip1">
          <circle cX={0} cY={0} r={R - 22} />
        </clipPath>
        <filter id="softShadow1" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="26" />
        </filter>
        <filter id="innerShade1" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <filter id="airBlur1" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
      </defs>

      <g transform={`translate(${cX} ${cY}) rotate(${tilt}) scale(${scale})`} opacity={intro}>
        <ellipse cX={0} cY={R0 + 190} rx={R0 * 1.18} ry={54} fill="rgba(4,6,9,0.78)" filter="url(#softShadow1)" />

        {/* the cut face */}
        <circle cX={0} cY={0} r={R} fill="url(#innerG1)" />

        <g clipPath="url(#cabinClip1)">
          {/* side walls: a box inside a circle, not a tunnel */}
          {[-1, 1].map((sd, i) => (
            <path key={`wall${i}`}
              d={`M${sd * R * 0.99} ${-R * 0.60} L${sd * R * 0.46} ${-R * 0.34} L${sd * R * 0.46} ${R * 0.30} L${sd * R * 0.86} ${R * 0.78} Z`}
              fill={rgba(metalLo, 0.20)} stroke={rgba(theme.base, 0.45)} strokeWidth={2} />
          ))}

          {/* back wall with panel seams and the door set into it */}
          <circle cX={0} cY={-R * 0.02} r={R * 0.47} fill={rgba(theme.base, 0.55)}
            stroke={rgba(metalLo, 0.35)} strokeWidth={3} />
          <line x1={-R * 0.47} y1={-R * 0.02} x2={R * 0.47} y2={-R * 0.02}
            stroke={rgba(metalLo, 0.22)} strokeWidth={2} />
          <line x1={-R * 0.30} y1={-R * 0.47} x2={-R * 0.30} y2={R * 0.43}
            stroke={rgba(metalLo, 0.18)} strokeWidth={2} />

          <g>
            <rect x={-R * 0.145} y={-R * 0.44} width={R * 0.29} height={R * 0.52} rx={R * 0.02}
              fill={rgba(metalLo, 0.55)} stroke={rgba(theme.base, 0.75)} strokeWidth={3} />
            <rect x={-R * 0.115} y={-R * 0.415} width={R * 0.23} height={R * 0.47} rx={R * 0.015}
              fill="none" stroke={rgba(theme.base, 0.45)} strokeWidth={2} />
            <ellipse cX={0} cY={-R * 0.33} rx={R * 0.045} ry={R * 0.055}
              fill={rgba(moon3, 0.55)} stroke={rgba(theme.base, 0.7)} strokeWidth={2.5} />
            <rect x={R * 0.055} y={-R * 0.12} width={R * 0.028} height={R * 0.14} rx={R * 0.014}
              fill={rgba(metalHi, 0.55)} />
          </g>

          {/* overhead bins */}
          {[-1, 1].map((sd, i) => (
            <path key={`bin${i}`}
              d={`M${sd * R * 0.78} ${-R * 0.52} Q${sd * R * 0.40} ${-R * 0.90} 0 ${-R * 0.70} L0 ${-R * 0.46} Q${sd * R * 0.34} ${-R * 0.60} ${sd * R * 0.70} ${-R * 0.28} Z`}
              fill={rgba(metalLo, 0.55)} stroke={rgba(theme.base, 0.55)} strokeWidth={2.5} />
          ))}

          {/* cabin windows, inset, skin thickness around each */}
          {[0.92, 0.74, 0.58].flatMap((k, i) =>
            [-1, 1].map((sd, s) => {
              const wx = sd * R * k * 0.66, wy = -R * k * 0.06;
              const w = R * k * 0.13, h = R * k * 0.17;
              return (
                <g key={`iw${i}${s}`}>
                  <rect x={wx - w / 2 - 5} y={wy - h / 2 - 5} width={w + 10} height={h + 10} rx={w * 0.34}
                    fill={rgba(metalHi, 0.30)} stroke={rgba(theme.base, 0.5)} strokeWidth={2} />
                  <ellipse cX={wx} cY={wy} rx={w / 2} ry={h / 2}
                    fill={rgba(moon3, 0.8 - i * 0.16)} stroke={rgba(theme.base, 0.6)} strokeWidth={2} />
                </g>
              );
            })
          )}

          {/* floor plane and aisle runner */}
          <path d={`M${-R * 0.46} ${R * 0.30} L${R * 0.46} ${R * 0.30} L${R * 0.80} ${R * 0.98} L${-R * 0.80} ${R * 0.98} Z`}
            fill={rgba(metalLo, 0.26)} />
          <path d={`M${-R * 0.13} ${R * 0.30} L${R * 0.13} ${R * 0.30} L${R * 0.20} ${R * 0.98} L${-R * 0.20} ${R * 0.98} Z`}
            fill={rgba(theme.hero, 0.10)} />
          <line x1={-R * 0.46} y1={R * 0.30} x2={R * 0.46} y2={R * 0.30}
            stroke={rgba(theme.base, 0.5)} strokeWidth={3} />

          {/* contact shadows, then seats on bases */}
          {ROWS.map((row, i) => (
            <ellipse key={`sh${i}`} cX={0} cY={row.y + row.h * 0.86} rx={R * 0.66 * row.s} ry={row.h * 0.16}
              fill="rgba(3,4,6,0.55)" filter="url(#innerShade1)" />
          ))}
          {SEATS.map((s, i) => (
            <g key={`s${i}`} opacity={s.o}>
              <rect x={s.x - s.w * 0.30} y={s.y + s.h * 0.66} width={s.w * 0.60} height={s.h * 0.20} rx={2}
                fill={rgba(theme.base, 0.85)} />
              <rect x={s.x - s.w / 2} y={s.y - s.h * 0.10} width={s.w} height={s.h * 0.70} rx={s.w * 0.20}
                fill={theme.red} stroke={rgba(theme.base, 0.6)} strokeWidth={2} />
              <rect x={s.x - s.w * 0.34} y={s.y - s.h * 0.26} width={s.w * 0.68} height={s.h * 0.26} rx={s.w * 0.16}
                fill={rgba(theme.cream, 0.88)} />
              <rect x={s.x - s.w / 2} y={s.y + s.h * 0.56} width={s.w} height={s.h * 0.22} rx={s.w * 0.16}
                fill={rgba(theme.red, 0.95)} stroke={rgba(theme.base, 0.5)} strokeWidth={2} />
            </g>
          ))}

          {/* air entering the cabin: a warm wash from the crown */}
          {valve > 0.01 ? (
            <>
              <ellipse cX={0} cY={-R * 0.30} rx={R * 0.42} ry={R * 0.34}
                fill={rgba(theme.hero, 0.16 * valve)} filter="url(#airBlur1)" />
              {Array.from({ length: 26 }, (_, i) => {
                const k = (i * 37) % 100;
                const dx = (k / 100 - 0.5) * R * 1.1;
                const dy = -R * 0.42 + ((sec * 120 + k * 9) % (R * 0.8));
                return <circle key={`a${i}`} cX={dx} cY={dy} r={2 + (k % 3)}
                  fill={rgba(theme.hero, 0.30 * valve * (1 - dy / (R * 0.4)))} />;
              })}
            </>
          ) : null}

          {airTint > 0.01 ? (
            <rect x={-R} y={-R} width={R * 2} height={R * 2} fill={rgba(theme.hero, 0.10 * airTint)} />
          ) : null}
        </g>

        {/* the cut edge */}
        <circle cX={0} cY={0} r={R - 7} fill="none" stroke={theme.skin.edge} strokeWidth={14} opacity={0.97} />
        <circle cX={0} cY={0} r={R - 1} fill="none" stroke={rgba(metalLo, 0.75)} strokeWidth={3} />
        {STRINGERS.map((s, i) => (
          <circle key={`st${i}`} cX={s.x} cY={s.y} r={2.4} fill={rgba(metalHi, 0.22)} />
        ))}

        {/* measurement annotation: reference circle, live skin edge, headless ticks */}
        {gap > 0.02 ? (
          <g opacity={gap}>
            <path d={`M${-RS} 0 a${RS} ${RS} 0 1 0 ${RS * 2} 0 a${RS} ${RS} 0 1 0 ${-RS * 2} 0 M${-R} 0 a${R} ${R} 0 1 1 ${R * 2} 0 a${R} ${R} 0 1 1 ${-R * 2} 0`}
              fill={rgba(theme.hero, 0.20 * p)} fillRule="evenodd" />
            <circle cX={0} cY={0} r={RS} fill="none" stroke={rgba(theme.cream, 0.92)} strokeWidth={3}
              strokeDasharray="9 11" strokeDashoffset={-sec * 7} />
            <circle cX={0} cY={0} r={R - 4} fill="none" stroke={rgba(theme.cream, 0.88)} strokeWidth={3}
              strokeDasharray="9 11" strokeDashoffset={-sec * 7} />
            {p > 0.02 ? MEAS.map((m, i) => (
              <line key={`m${i}`} x1={m.ux * RS} y1={m.uy * RS} x2={m.ux * R} y2={m.uy * R}
                stroke={rgba(theme.cream, 0.85)} strokeWidth={3} strokeLinecap="round" />
            )) : null}
          </g>
        ) : null}

        {/* force vectors: pressure pushing outward, on every square inch */}
        {arrows > 0.01 ? TILE.map((m, i) => {
          const bx = m.ux * (R + 10), by = m.uy * (R + 10);
          const len = 34 + 46 * arrows;
          const tx = bx + m.ux * len, ty = by + m.uy * len;
          const px = -m.uy, py = m.ux;
          return (
            <g key={`ar${i}`} opacity={0.9 * Math.min(1, arrows * 1.6)}>
              <line x1={bx} y1={by} x2={tx} y2={ty} stroke={rgba(theme.hero, 0.95)} strokeWidth={5} strokeLinecap="round" />
              <polygon
                points={`${tx + m.ux * 16},${ty + m.uy * 16} ${tx + px * 9},${ty + py * 9} ${tx - px * 9},${ty - py * 9}`}
                fill={rgba(theme.hero, 0.95)} />
            </g>
          );
        }) : null}

        {/* the crown inlet valve */}
        {valve > 0.01 ? (
          <g opacity={Math.min(1, valve * 1.4)}>
            <rect x={-34} y={-R - 26} width={68} height={30} rx={6}
              fill={rgba(metalLo, 0.9)} stroke={rgba(theme.base, 0.8)} strokeWidth={3} />
            <rect x={-26} y={-R - 20} width={52} height={18} rx={4}
              fill={rgba(theme.hero, 0.30 + 0.45 * valve)} />
            {[0, 1, 2].map((i) => (
              <line key={`v${i}`} x1={-18 + i * 18} y1={-R - 18} x2={-18 + i * 18} y2={-R - 4}
                stroke={rgba(theme.cream, 0.35 * valve)} strokeWidth={2} />
            ))}
          </g>
        ) : null}
      </g>
    </svg>
  );
};
