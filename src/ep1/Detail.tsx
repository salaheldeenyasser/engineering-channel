import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { useLook } from "../theme";
import { rgba, Label, Num, W, H } from "./kit";

// P4 CLOSE DETAIL — one element fills the frame in the dark. Macro, no vanishing point.

const useLocal = (start: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps - start;
};

/* ---------- beat 0: a cabin window from inside ---------- */
export const DetailWindow: React.FC<{ start: number }> = ({ start }) => {
  const { theme, L } = useLook();
  const local = useLocal(start);
  const { fps } = useVideoConfig();
  const push = interpolate(local, [0, 3.4], [1.0, 1.035], { extrapolateRight: "clamp" });
  const breath = 0.92 + 0.08 * Math.sin(local * 1.7);
  const settle = spring({ frame: local * fps, fps, config: L.spring.intro });

  const wx = 540, wy = 800, ww = 470, wh = 640, r = 170;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="panelG" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0%" stopColor="#232C33" />
          <stop offset="52%" stopColor="#161D23" />
          <stop offset="100%" stopColor="#0A0E12" />
        </linearGradient>
        <linearGradient id="glassG2" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0%" stopColor="#33505F" />
          <stop offset="46%" stopColor="#1A2F3B" />
          <stop offset="100%" stopColor="#0B161C" />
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
      </defs>

      <g transform={`translate(540 830) scale(${push * 2.05}) translate(-540 -800)`} opacity={settle}>
        {/* the cabin side: skin panel, dark, lit only by the window */}
        <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#panelG)" />
        <ellipse cx={wx} cy={wy} rx={520} ry={620} fill="url(#spillG)" opacity={breath} />

        {/* panel seams and rivet lines, so the surface has scale */}
        <line x1={0} y1={wy - 470} x2={W} y2={wy - 470} stroke={rgba(theme.base, 0.55)} strokeWidth={3} />
        <line x1={0} y1={wy + 470} x2={W} y2={wy + 470} stroke={rgba(theme.base, 0.55)} strokeWidth={3} />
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
            fill={rgba("#DDEAF2", 0.05)} />
        </g>

        {/* the inner lip: the frame's edge catching light */}
        <rect x={wx - ww / 2 + 6} y={wy - wh / 2 + 6} width={ww - 12} height={wh - 12} rx={r - 6}
          fill="none" stroke={rgba("#B9C6CE", 0.30)} strokeWidth={3} />
      </g>
    </svg>
  );
};

/* ---------- beat 7: the corner, the hole, and the crack that starts it ----------
   Full frame, one composition, nothing clipped: the window cut-out and its 25 mm
   corner occupy the upper left, the 4 mm rivet hole sits on the skin beside it,
   the crack leaves the hole and runs into the corner, and a fingertip at the same
   scale sits bottom right. Labels are readable size, not grey micro-type. */
export const DetailRivet: React.FC<{ start: number }> = ({ start }) => {
  const { theme, L } = useLook();
  const local = useLocal(start);
  const { fps } = useVideoConfig();

  const MM = 13;                 // 13 px per mm
  const R = 25 * MM;             // 325
  const holeR = 2 * MM;          // 26
  const inS = spring({ frame: local * fps, fps, config: L.spring.intro });
  const crack = interpolate(local, [1.5, 2.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const crack2 = interpolate(local, [2.7, 3.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const push = interpolate(local, [0, 4.8], [1.05, 1.0], { extrapolateRight: "clamp", easing: Easing.bezier(0.33, 1, 0.68, 1) });

  const holeX = 772, holeY = 892;

  return (
    <>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="skinMacro" cx="72%" cy="26%" r="92%">
            <stop offset="0%" stopColor="#4E5962" />
            <stop offset="46%" stopColor="#2C353C" />
            <stop offset="100%" stopColor="#0C1013" />
          </radialGradient>
          <radialGradient id="holeG" cx="38%" cy="32%" r="64%">
            <stop offset="0%" stopColor="#04060A" />
            <stop offset="70%" stopColor="#0A0F13" />
            <stop offset="100%" stopColor="#39434B" />
          </radialGradient>
        </defs>

        <g transform={`translate(540 900) scale(${push}) translate(-540 -900)`}>
          <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="url(#skinMacro)" />

          {/* the window opening: the cut-out, corner rounded to 25 mm */}
          <path d={`M-400 -400 L640 -400 L640 ${760 - R} A${R} ${R} 0 0 1 ${640 - R} 760 L-400 760 Z`} fill="#04070A" />
          <path d={`M640 ${760 - R} A${R} ${R} 0 0 1 ${640 - R} 760`} fill="none" stroke={rgba("#7E8C96", 0.40)} strokeWidth={22} />
          <path d={`M640 ${760 - R} A${R} ${R} 0 0 1 ${640 - R} 760`} fill="none" stroke={rgba("#DCE6EC", 0.75)} strokeWidth={5} />

          {/* the rivet line along the skin, so the surface has scale */}
          {Array.from({ length: 6 }, (_, i) => (
            <circle key={i} cx={690} cy={230 + i * 0} r={0} fill="none" />
          ))}
          {Array.from({ length: 5 }, (_, i) => (
            <circle key={`h${i}`} cx={760 + i * 92} cy={760} r={7} fill={rgba("#98A6B0", 0.28)} />
          ))}
          {Array.from({ length: 4 }, (_, i) => (
            <circle key={`v${i}`} cx={640} cy={880 + i * 96} r={7} fill={rgba("#98A6B0", 0.28)} />
          ))}

          {/* the countersunk rivet hole */}
          <g opacity={inS}>
            <circle cx={holeX} cy={holeY} r={holeR + 18} fill={rgba("#B9C6CE", 0.10)} />
            <circle cx={holeX} cy={holeY} r={holeR} fill="url(#holeG)" stroke={rgba("#DEE8EE", 0.7)} strokeWidth={4} />
            <circle cx={holeX} cy={holeY} r={holeR * 0.58} fill="#03050A" />
          </g>

          {/* the crack leaves the hole and runs into the corner */}
          <g stroke={rgba("#F4EFE6", 0.94)} strokeWidth={5} fill="none" strokeLinecap="round">
            <path d={`M${holeX - holeR * 0.8} ${holeY - holeR * 0.4} l${-64 * crack} ${-52 * crack} l${-58 * crack} ${-26 * crack} l${-46 * crack} ${-40 * crack}`} opacity={crack} />
            <path d={`M${holeX - holeR * 0.6} ${holeY + holeR * 0.7} l${-58 * crack2} ${36 * crack2} l${-44 * crack2} ${10 * crack2}`} opacity={crack2} />
          </g>

          {/* the fingertip, same scale, bottom right */}
          <g opacity={0.96}>
            <path d="M856 2100 L856 1210 Q856 1108 946 1100 Q1036 1092 1040 1200 L1040 2100 Z"
              fill={rgba("#1B2228", 0.94)} stroke={rgba("#E7D9C6", 0.42)} strokeWidth={5} />
            <ellipse cx={948} cy={1156} rx={74} ry={54} fill={rgba("#E7D9C6", 0.14)} stroke={rgba("#E7D9C6", 0.32)} strokeWidth={3} />
          </g>
        </g>
      </svg>

      <div style={{ position: "absolute", left: 64, top: 470, fontFamily: "CapBold", fontSize: 32, letterSpacing: "0.16em", color: rgba("#F4EFE6", 0.92), opacity: 0.9 * inS, textShadow: "0 6px 18px rgba(0,0,0,0.85)" }}>CORNER 25 mm</div>
      <div style={{ position: "absolute", left: 640, top: 1010, fontFamily: "CapBold", fontSize: 32, letterSpacing: "0.16em", color: rgba("#F4EFE6", 0.92), opacity: 0.9 * inS, textShadow: "0 6px 18px rgba(0,0,0,0.85)" }}>RIVET HOLE 4 mm</div>
    </>
  );
};

/* ---------- beat 14: one square inch, read as a measurement ----------
   A square inch of skin with the swell drawn against a dashed unpressurised
   reference, and the load it carries stated as a comparison the eye can read:
   the same weight as a gallon of water. No radiating arrows. */
export const DetailSquare: React.FC<{ start: number }> = ({ start }) => {
  const { theme, L } = useLook();
  const local = useLocal(start);
  const { fps } = useVideoConfig();

  const inS = spring({ frame: local * fps, fps, config: L.spring.intro });
  const swell = interpolate(local, [0.6, 2.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.33, 1, 0.68, 1) });
  const load = interpolate(local, [0.3, 1.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.33, 1, 0.68, 1) });
  const jug = interpolate(local, [1.1, 2.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.33, 1, 0.68, 1) });
  const eq = interpolate(local, [1.5, 2.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const S = 400;
  const cx = 318, cy = 742;
  const g = 5 + 13 * swell;

  const jx = 812, jy = 760, jw = 300, jh = 470;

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
                <line key={i} x1={x} y1={cy - S / 2 - 210 + 60} x2={x} y2={cy - S / 2 - g - 44}
                  stroke={rgba(theme.cream, 0.20 + (i % 3) * 0.06)} strokeWidth={4} strokeLinecap="round" />
              );
            })}
          </g>
          {/* the reference square, unpressurised */}
          <rect x={cx - S / 2} y={cy - S / 2} width={S} height={S}
            fill="none" stroke={rgba(theme.cream, 0.40)} strokeWidth={3} strokeDasharray="12 12" />
          {/* the same square, filled with its load and swelled outward */}
          <rect x={cx - S / 2 - g} y={cy - S / 2 - g} width={S + 2 * g} height={S + 2 * g}
            fill={rgba("#E9EFF3", 0.10)} stroke={rgba("#F7F2E9", 1)} strokeWidth={6} />
          <ellipse cx={cx} cy={cy} rx={S * 0.60} ry={S * 0.60} fill="url(#bulgeG)" opacity={0.45 + 0.55 * swell} />
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => (
            <path key={i} d={`M${cx + sx * (S / 2 + g)} ${cy + sy * (S / 2 + g) - sy * 34} L${cx + sx * (S / 2 + g)} ${cy + sy * (S / 2 + g)} L${cx + sx * (S / 2 + g) - sx * 34} ${cy + sy * (S / 2 + g)}`}
              stroke={rgba("#F7F2E9", 1)} strokeWidth={7} fill="none" />
          ))}
          {/* the gap, measured on the right edge */}
          <g opacity={Math.min(1, swell * 1.4)}>
            <line x1={cx + S / 2 + 40} y1={cy - S / 2} x2={cx + S / 2 + 40} y2={cy - S / 2 - g}
              stroke={rgba(theme.hero, 1)} strokeWidth={5} />
            <line x1={cx + S / 2 + 22} y1={cy - S / 2} x2={cx + S / 2 + 58} y2={cy - S / 2} stroke={rgba(theme.cream, 0.8)} strokeWidth={4} />
            <line x1={cx + S / 2 + 22} y1={cy - S / 2 - g} x2={cx + S / 2 + 58} y2={cy - S / 2 - g} stroke={rgba(theme.cream, 0.8)} strokeWidth={4} />
          </g>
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
          <line x1={566} y1={jy - 34} x2={648} y2={jy - 34} stroke={rgba(theme.hero, 1)} strokeWidth={12} strokeLinecap="round" />
          <line x1={566} y1={jy + 34} x2={648} y2={jy + 34} stroke={rgba(theme.hero, 1)} strokeWidth={12} strokeLinecap="round" />
        </g>
      </svg>

      <div style={{
        position: "absolute", left: cx - 250, width: 500, top: 1032, textAlign: "center",
        fontFamily: "CapBold", fontSize: 40, letterSpacing: "0.16em", color: rgba("#F7F2E9", 0.96),
        opacity: 0.96 * inS, textShadow: "0 6px 18px rgba(0,0,0,0.85)",
      }}>ONE SQUARE INCH</div>
      <div style={{
        position: "absolute", left: jx - 260, width: 520, top: 1032, textAlign: "center",
        fontFamily: "CapBold", fontSize: 40, letterSpacing: "0.16em", color: rgba("#F7F2E9", 0.96),
        opacity: 0.96 * jug, textShadow: "0 6px 18px rgba(0,0,0,0.85)", lineHeight: 1.3,
      }}>ONE GALLON<br />OF WATER</div>
    </>
  );
};
