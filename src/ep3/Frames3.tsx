import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { useLook } from "../theme";
import { rgba, SheetDefs, useCanvas } from "../ep1/kit";
import { capP, unit } from "../ep1/geom";
import { Comet } from "../ep1/Side";

/* ---------- minute 3, the frames that are not the section ----------
   Each one is a pure component of local time and canvas. Sizes come off unit() or capP()
   so the portrait cut is the same drawing at phone size, and the wide cut is authored
   larger for a 1920 frame rather than scaled up. */

const useLocal = (start: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps - start;
};

/* ---------- the rig: a fuselage clamped in a frame ---------- */
export const Rig: React.FC<{ start: number; mode: "test" | "out" | "stamp" | "seat" | "production" | "pair" }> = ({ start, mode }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const cy = H * (wide ? 0.50 : 0.44);
  const len = (wide ? 1040 : 620) * U * (mode === "test" ? 0.66 : 1);
  const frameW = len * 1.18, frameH = (wide ? 340 : 300) * U;

  const slide = interpolate(local, [0.15, 1.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
  const stampIn = interpolate(local, [0.25, 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.2, 0.8, 0.3, 1) });
  const clampIn = interpolate(local, [0.1, 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const out = mode === "out";
  const seated = mode === "seat";
  const stamp = mode === "stamp";
  const pair = mode === "pair";
  const prod = mode === "production";

  const bodyX = (mode === "test" ? W * 0.34 : W / 2) - len / 2 + (out ? slide * len * 0.25 : 0);
  const bodyY = cy + (seated ? slide * 40 * U : 0);

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      {!pair ? (
        <g opacity={prod ? 1 : 1}>
          {/* the frame the article sits in */}
          <rect x={(mode === "test" ? W * 0.34 : W / 2) - frameW / 2} y={cy - frameH / 2} width={frameW} height={frameH} rx={14 * U}
            fill="none" stroke={rgba(theme.cream, 0.45)} strokeWidth={4} />
          <rect x={(mode === "test" ? W * 0.34 : W / 2) - frameW / 2} y={cy - frameH / 2} width={frameW} height={frameH} rx={14 * U}
            fill={rgba("#0E151B", 0.5)} />
          {/* clamps, drawn on as the article is seated */}
          {[-1, 1].map((s) =>
            [-0.3, 0.3].map((k) => (
              <rect key={`${s}${k}`} x={(mode === "test" ? W * 0.34 : W / 2) + k * frameW - 10 * U} y={cy + s * frameH / 2 - (s < 0 ? 0 : 26 * U)}
                width={20 * U} height={26 * U} rx={5 * U} fill={rgba(theme.cream, 0.55 * clampIn)} />
            ))
          )}
          {out ? (
            <line x1={W / 2 - frameW / 2} y1={cy + frameH / 2 - 6 * U} x2={W / 2 + frameW / 2} y2={cy + frameH / 2 - 6 * U}
              stroke={rgba(theme.hero, 0.55)} strokeWidth={4} strokeDasharray="10 12" />
          ) : null}
        </g>
      ) : null}

      <g transform={`translate(${pair ? W / 2 - len * 0.62 : bodyX} ${pair ? cy : bodyY})`}>
        <Comet len={pair ? len * 0.62 : len} fill={rgba("#B9C6CF", 0.92)} windows cockpit={false} />
        {stamp || pair ? (
          <g opacity={pair ? 1 : stampIn} transform={`translate(${(pair ? len * 0.2 : len * 0.34)} ${-14 * U})`}>
            <rect x={-34 * U} y={-16 * U} width={68 * U} height={32 * U} rx={5 * U} fill="none" stroke={rgba(theme.hero, 0.95)} strokeWidth={3} />
            <text x={0} y={6 * U} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 26 : 22)} letterSpacing="0.12em"
              fill={rgba(theme.hero, 0.95)}>2.0x</text>
          </g>
        ) : null}
      </g>

      {/* the second article, when the beat compares them */}
      {pair ? (
        <g transform={`translate(${W / 2 + len * 0.28} ${cy})`} opacity={interpolate(local, [0.6, 1.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
          <Comet len={len * 0.5} fill={rgba("#DCE6EC", 0.95)} windows cockpit={false} hi="#FFFFFF" />
        </g>
      ) : null}

      {/* hoses into the article once it is in the cycle rig */}
      {seated
        ? [0, 1].map((i) => (
            <path key={i} d={`M${W / 2 - len * 0.1 + i * len * 0.2} ${cy + 40 * U} C ${W / 2 - len * 0.05 + i * len * 0.2} ${cy + 120 * U}, ${W / 2 + len * 0.1 + i * len * 0.1} ${cy + 120 * U}, ${W / 2 + len * 0.18 + i * len * 0.1} ${cy + 70 * U}`}
              fill="none" stroke={rgba(theme.cream, 0.45 * slide)} strokeWidth={5} strokeLinecap="round" />
          ))
        : null}
    </svg>
  );
};

/* ---------- the gauge: the rule mark and the needle ---------- */
export const Gauge: React.FC<{ start: number; mode: "rule" | "over" | "test" }> = ({ start, mode }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const R = (wide ? 320 : 300) * U * (mode === "test" ? (wide ? 0.72 : 0.62) : 1);
  const cx = mode === "test" ? W * (wide ? 0.78 : 0.78) : W / 2;
  const cy = H * (wide ? 0.48 : 0.42);

  // the dial runs 0 to 2.4 bar, marks at 1.33 and 2.0
  const a0 = -140, a1 = 140;
  const ang = (v: number) => a0 + ((a1 - a0) * v) / 2.4;
  const pt = (v: number, r: number) => {
    const a = ((ang(v) - 90) * Math.PI) / 180;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  };
  const needle = mode === "rule" ? interpolate(local, [0.3, 1.8], [0, 1.33], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0.1, 0.25, 1) })
    : mode === "over" ? interpolate(local, [0.3, 2.4], [1.33, 2.0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) })
      : interpolate(local, [0.2, 2.2], [0, 2.0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });

  const showRule = mode !== "test" ? 1 : 1;
  const showSecond = mode === "over" ? interpolate(local, [0.8, 1.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <circle cx={cx} cy={cy} r={R} fill={rgba("#0D141A", 0.75)} stroke={rgba(theme.cream, 0.5)} strokeWidth={5} />
      {Array.from({ length: 25 }, (_, i) => {
        const v = (i / 24) * 2.4;
        const [x1, y1] = pt(v, R - 6 * U);
        const [x2, y2] = pt(v, R - (i % 4 === 0 ? 34 : 20) * U);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={rgba(theme.cream, i % 4 === 0 ? 0.7 : 0.35)} strokeWidth={i % 4 === 0 ? 3 : 2} />;
      })}
      {/* the rule mark at one and a third */}
      <g opacity={showRule}>
        {(() => {
          const [x1, y1] = pt(1.33, R + 4 * U);
          const [x2, y2] = pt(1.33, R - 52 * U);
          const [lx, ly] = pt(1.33, R + 52 * U);
          return (
            <>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={rgba(theme.cream, 0.95)} strokeWidth={5} />
              <text x={lx} y={ly} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 34 : 26)} fill={rgba(theme.cream, 0.85)}>1.33x</text>
            </>
          );
        })()}
      </g>
      {/* the second mark, at twice */}
      <g opacity={showSecond}>
        {(() => {
          const [x1, y1] = pt(2.0, R + 4 * U);
          const [x2, y2] = pt(2.0, R - 52 * U);
          const [lx, ly] = pt(2.0, R + 52 * U);
          return (
            <>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={rgba(theme.hero, 0.95)} strokeWidth={5} />
              <text x={lx} y={ly} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 34 : 26)} fill={rgba(theme.hero, 0.95)}>2.0x</text>
            </>
          );
        })()}
      </g>
      {/* the needle */}
      {(() => {
        const [x2, y2] = pt(needle, R - 40 * U);
        return (
          <>
            <line x1={cx} y1={cy} x2={x2} y2={y2} stroke={rgba(theme.hero, 0.95)} strokeWidth={6} strokeLinecap="round" />
            <circle cx={cx} cy={cy} r={12 * U} fill={rgba(theme.cream, 0.95)} />
          </>
        );
      })()}
      <text x={cx} y={cy + R * 0.52} textAnchor="middle" fontFamily="NumAnton" fontSize={capP(W, H, wide ? 74 : 62)} fill={rgba(theme.cream, 0.95)}>
        {needle.toFixed(2)}x
      </text>
    </svg>
  );
};

/* ---------- the fatigue section: a ring with one window, cycling, then cracked ---------- */
export const Cycling: React.FC<{ start: number; crack: boolean }> = ({ start, crack }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const R = (wide ? 470 : 300) * U;
  const cx = W / 2, cy = H * (wide ? 0.50 : 0.44);
  const p = 0.5 + 0.5 * Math.sin(local * 6.0);
  const open = crack ? interpolate(local, [1.6, 2.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) }) : 0;
  const winW = (wide ? 118 : 104) * U, winH = (wide ? 84 : 74) * U;
  const wx = cx + R * 0.42, wy = cy - R * 0.62;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <circle cx={cx} cy={cy} r={R} fill={rgba("#1B252D", 0.96)} stroke={rgba(theme.cream, 0.8)} strokeWidth={6} />
      <circle cx={cx} cy={cy} r={R - 26 * U} fill="none" stroke={rgba(theme.cream, 0.18)} strokeWidth={3} />
      {/* the pressure breathing inside the ring */}
      <circle cx={cx} cy={cy} r={R - 40 * U} fill={rgba(theme.hero, 0.06 + 0.10 * p)} />
      <circle cx={cx} cy={cy} r={R - (70 + 16 * p) * U} fill={rgba(theme.hero, 0.05 + 0.08 * p)} stroke={rgba(theme.cream, 0.22)} strokeWidth={3} />
      <circle cx={cx} cy={cy} r={R - (120 + 26 * p) * U} fill="none" stroke={rgba(theme.cream, 0.14)} strokeWidth={2} strokeDasharray="12 14" />
      {/* rivet rows, so the ring reads as skin and gives the window a size */}
      {Array.from({ length: 28 }, (_, i) => {
        const a = (i / 28) * Math.PI * 2;
        return <circle key={i} cx={cx + Math.cos(a) * (R - 58 * U)} cy={cy + Math.sin(a) * (R - 58 * U)} r={3.4 * U} fill={rgba(theme.cream, 0.45)} />;
      })}
      {/* one window in the skin */}
      <rect x={wx - winW / 2} y={wy - winH / 2} width={winW} height={winH} rx={22 * U}
        fill={rgba("#0A0F14", 0.95)} stroke={rgba(theme.cream, 1)} strokeWidth={5} />
      <rect x={wx - winW / 2 + 7 * U} y={wy - winH / 2 + 7 * U} width={winW - 14 * U} height={winH - 14 * U} rx={16 * U}
        fill={rgba("#8FB3CC", 0.16)} />
      {/* the crack opens at the window's corner */}
      {crack ? (
        <path d={`M${wx + winW / 2 - 6 * U} ${wy - winH / 2 + 4 * U} l${(14 + 26 * open) * U} ${-14 * U} l${(10 + 20 * open) * U} ${18 * U} l${(8 + 26 * open) * U} ${-12 * U}`}
          fill="none" stroke={rgba(theme.hero, 0.95 * open)} strokeWidth={4} strokeLinecap="round" />
      ) : null}
    </svg>
  );
};

/* ---------- the cycle strip: the target and the result ---------- */
export const CycleStrip: React.FC<{ start: number; drain: boolean }> = ({ start, drain }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const x0 = W * 0.12, x1 = W * 0.88;
  const y = H * (wide ? 0.50 : 0.44);
  const MAX = 18000;
  const px = (v: number) => x0 + ((x1 - x0) * v) / MAX;
  const arrive = interpolate(local, [0.2, 1.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0.1, 0.2, 1) });
  const fill = drain ? interpolate(local, [0.3, 2.2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) }) : 1;
  const target = 10000, result = 16000;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <line x1={x0} y1={y} x2={x1} y2={y} stroke={rgba(theme.cream, 0.55)} strokeWidth={4} />
      {Array.from({ length: 19 }, (_, i) => (
        <line key={i} x1={px(i * 1000)} y1={y} x2={px(i * 1000)} y2={y + (i % 2 === 0 ? (wide ? 40 : 26) : (wide ? 24 : 16)) * U}
          stroke={rgba(theme.cream, i % 2 === 0 ? 0.5 : 0.25)} strokeWidth={2} />
      ))}
      {/* the span between target and result */}
      <rect x={px(target)} y={y - (wide ? 38 : 26) * U} width={Math.max(0, px(result) - px(target))} height={(wide ? 38 : 26) * U}
        fill={rgba(theme.hero, 0.75 * fill)} />
      {/* the two marks */}
      <g opacity={arrive}>
        <line x1={px(target)} y1={y - (wide ? 78 : 60) * U} x2={px(target)} y2={y + (wide ? 54 : 40) * U} stroke={rgba(theme.cream, 0.95)} strokeWidth={4} />
        <text x={px(target)} y={y - (wide ? 96 : 78) * U} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 46 : 26)} fill={rgba(theme.cream, 0.9)}>10,000</text>
        <line x1={px(result)} y1={y - (wide ? 78 : 60) * U} x2={px(result)} y2={y + (wide ? 54 : 40) * U} stroke={rgba(theme.hero, 0.95)} strokeWidth={4} />
        <text x={px(result)} y={y - (wide ? 96 : 78) * U} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 46 : 26)} fill={rgba(theme.hero, 0.95)}>16,000</text>
      </g>
    </svg>
  );
};

/* ---------- the grain patch: it deforms and stays deformed ---------- */
export const Grain: React.FC<{ start: number; worked: boolean }> = ({ start, worked }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const S = (wide ? 920 : 700) * U;
  const cx = W / 2, cy = H * (wide ? 0.48 : 0.42);
  const load = interpolate(local, [0.2, 1.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const stay = worked ? 1 : 0;
  const stretch = 0.35 * Math.max(load * (1 - stay * 0.15), stay * 0.85);
  const grains = React.useMemo(
    () => Array.from({ length: 26 }, (_, i) => {
      const gx = ((i * 37) % 100) / 100, gy = ((i * 61) % 100) / 100;
      return { gx, gy, r: 18 + ((i * 13) % 16) };
    }),
    []
  );
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <rect x={cx - S / 2} y={cy - S / 2} width={S} height={S} rx={16 * U} fill={rgba("#1A232B", 0.9)} stroke={rgba(theme.cream, 0.4)} strokeWidth={4} />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={`h${i}`} x1={cx - S / 2 + 12 * U} y1={cy - S / 2 + (i + 1) * (S / 10)} x2={cx + S / 2 - 12 * U} y2={cy - S / 2 + (i + 1) * (S / 10)}
          stroke={rgba(theme.cream, 0.07)} strokeWidth={2} />
      ))}
      {grains.map((g, i) => {
        const px = cx - S / 2 + g.gx * S, py = cy - S / 2 + g.gy * S;
        const rx = g.r * U * (1 + stretch * 1.5), ry = g.r * U * (1 - stretch * 0.45);
        return <ellipse key={i} cx={px} cy={py} rx={rx} ry={ry} fill="none"
          stroke={rgba(theme.cream, (worked ? 0.5 : 0.32) + (worked ? 0 : 0.12 * load))} strokeWidth={2} />;
      })}
      {worked ? (
        <text x={cx} y={cy + S / 2 + 76 * U} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 44 : 34)} letterSpacing="0.24em"
          fill={rgba(theme.hero, 1)}>COLD-WORKED</text>
      ) : null}
    </svg>
  );
};

/* ---------- two corners: the worked one holds, the plain one gives ---------- */
export const Corners: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const S = (wide ? 560 : 330) * U;
  const y = H * (wide ? 0.50 : 0.42);
  const push = interpolate(local, [0.4, 2.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const leftX = W * (wide ? 0.32 : 0.28), rightX = W * (wide ? 0.68 : 0.72);

  const corner = (x: number, colour: string, r: number, sag: number) => (
    <g>
      <path d={`M${x - S / 2} ${y + S / 2} L${x - S / 2} ${y - S / 2 + r + sag} Q${x - S / 2} ${y - S / 2} ${x - S / 2 + r} ${y - S / 2} L${x + S / 2} ${y - S / 2}`}
        fill="none" stroke={colour} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      {corner(leftX, rgba(theme.cream, 0.95), 70 * U, 0)}
      {corner(rightX, rgba(theme.cream, 0.6), 70 * U, 26 * U * push)}
      {/* the stress field crowding the worked corner */}
      {Array.from({ length: 5 }, (_, i) => {
        const rad = (70 + 24 * i) * U;
        return <path key={i} d={`M${leftX - S / 2} ${y - S / 2 + rad} A${rad} ${rad} 0 0 0 ${leftX - S / 2 + rad} ${y - S / 2}`}
          fill="none" stroke={rgba(theme.hero, 0.55 - i * 0.08)} strokeWidth={3} />;
      })}
      <text x={leftX} y={y + S / 2 + (wide ? 46 : 38) * U} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 44 : 26)} letterSpacing="0.18em" fill={rgba(theme.cream, 0.85)}>WORKED</text>
      <text x={rightX} y={y + S / 2 + (wide ? 46 : 38) * U} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 44 : 26)} letterSpacing="0.18em" fill={rgba(theme.cream, 0.6)}>PLAIN</text>
    </svg>
  );
};

/* ---------- the date that closes the minute ---------- */
export const DateCard: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const { fps } = useVideoConfig();
  const settle = spring({ frame: local * fps, fps, config: { damping: 15, mass: 0.7, stiffness: 150 } });
  const bandY = H * (wide ? 0.66 : 0.60);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <rect x={W * 0.06} y={bandY} width={W * 0.88} height={4} fill={rgba(theme.cream, 0.18)} />
      {Array.from({ length: 14 }, (_, i) => (
        <circle key={i} cx={W * 0.06 + i * ((W * 0.88) / 14)} cy={bandY + 2} r={3} fill={rgba("#FFE9B8", 0.6)} />
      ))}
      <g opacity={Math.min(1, settle * 1.2)} transform={`translate(0 ${(1 - settle) * 24})`}>
        <text x={W / 2} y={H * (wide ? 0.155 : 0.24)} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 50 : 34)} letterSpacing="0.3em"
          fill={rgba(theme.cream, 0.7)}>SECOND OF MAY</text>
        <text x={W / 2} y={H * (wide ? 0.30 : 0.31)} textAnchor="middle" fontFamily="NumAnton" fontSize={capP(W, H, wide ? 160 : 84)}
          fill={rgba(theme.hero, 0.98)}>1953</text>
      </g>
    </svg>
  );
};
