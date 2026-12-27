import React from "react";
import {
  AbsoluteFill, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig, Easing,
} from "remotion";
import { useLook } from "../theme";
import { unit, ax, gaugeGeom } from "./geom";
import type { Beat } from "./beats";

// The canvas is the composition's own frame, not a constant. Every scene lays itself
// out from these two numbers, so one set of components renders both the 1920x1080
// episode and the 1080x1920 shorts without a second build.
export const useCanvas = () => {
  const { width, height } = useVideoConfig();
  return { W: width, H: height };
};

export const rgba = (hex: string, a: number) => {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

export const Fonts: React.FC = () => (
  <style>{`
    @font-face { font-family: CapXBold; src: url(${staticFile("fonts/Poppins-ExtraBold.ttf")}); font-weight: 800; }
    @font-face { font-family: CapBold;  src: url(${staticFile("fonts/Poppins-Bold.ttf")}); font-weight: 700; }
    @font-face { font-family: NumAnton; src: url(${staticFile("fonts/Anton-Regular.ttf")}); font-weight: 400; }
  `}</style>
);

/* ---------------- the night world: sky, ground, reeds ---------------- */

export const Sky: React.FC<{ moon?: boolean; dry?: boolean }> = ({ moon = true, dry = false }) => {
  const { W, H } = useCanvas();
  const { theme, L } = useLook();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const st = L.staging as any;
  const showMoon = !!st.moon && moon;
  if (!showMoon && !st.rain) return null;
  const mx = (st.moonX / 100) * W, my = (st.moonY / 100) * H;
  const drops = Array.from({ length: 90 }, (_, i) => {
    const a = (i * 37) % 100, b = (i * 61) % 100, c = (i * 17) % 100;
    const x = (a / 100) * W * 1.3 - 120;
    const y = ((b / 100) * H + sec * (900 + c * 6)) % (H + 260) - 130;
    return { x: x - y * 0.22, y, len: 40 + c * 1.1, w: c > 55 ? 3 : 2, o: 0.10 + (c / 100) * 0.22 };
  });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{
        background: `linear-gradient(180deg, ${theme.base} 0%, ${theme.night2 ?? theme.cool} 46%, ${theme.deep} 100%)`,
        opacity: 0.92,
      }} />
      {showMoon && st.halo ? (
        <div style={{
          position: "absolute", left: mx - st.moonR * 4.6, top: my - st.moonR * 4.6,
          width: st.moonR * 9.2, height: st.moonR * 9.2, borderRadius: "50%",
          background: `radial-gradient(circle, ${rgba(theme.moonCore ?? theme.cream, 0.34)} 0%, ${rgba(theme.moon3 ?? theme.cool, 0.18)} 26%, ${rgba(theme.moon3 ?? theme.cool, 0)} 66%)`,
        }} />
      ) : null}
      {showMoon ? (
        <div style={{
          position: "absolute", left: mx - st.moonR, top: my - st.moonR, width: st.moonR * 2, height: st.moonR * 2,
          borderRadius: "50%",
          background: `radial-gradient(circle at 36% 32%, #FFF6E6 0%, ${theme.moonCore ?? theme.cream} 26%, ${theme.moon3 ?? theme.cream} 62%, ${theme.moon1 ?? theme.cool} 100%)`,
          boxShadow: `inset -0.30em -0.22em 1.1em rgba(3,6,12,0.62), inset 0 0 0 2px rgba(255,248,236,0.16), 0 0 ${st.moonR * 1.6}px ${rgba(theme.moonCore ?? theme.cream, 0.42)}`,
        }} />
      ) : null}
      {showMoon && st.cloudBand ? (
        <div style={{ position: "absolute", left: mx - st.moonR * 2.4, top: my - st.moonR * 0.4, width: st.moonR * 4.8, height: st.moonR * 1.2 }}>
          {[
            { dx: 0.05, dy: 0.46, w: 3.0, h: 0.34, o: 0.30, b: 18 },
            { dx: 0.55, dy: 0.40, w: 2.2, h: 0.26, o: 0.24, b: 22 },
            { dx: -0.5, dy: 0.52, w: 2.0, h: 0.24, o: 0.22, b: 20 },
          ].map((c, i) => {
            const drift = st.cloudDrift ? Math.sin(sec * 0.06 + i * 1.7) * st.moonR * 0.10 : 0;
            return (
              <div key={i} style={{
                position: "absolute",
                left: (0.6 + c.dx) * st.moonR + drift,
                top: c.dy * st.moonR,
                width: c.w * st.moonR, height: c.h * st.moonR,
                borderRadius: "50%",
                background: rgba(theme.base, c.o),
                filter: `blur(${c.b}px)`,
              }} />
            );
          })}
        </div>
      ) : null}
      {st.rain && !dry ? (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {drops.map((d, i) => (
            <line key={i} x1={d.x} y1={d.y} x2={d.x + d.len * 0.22} y2={d.y + d.len}
              stroke={rgba(theme.moon3 ?? theme.cream, d.o)} strokeWidth={d.w} strokeLinecap="round" />
          ))}
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

export const Ground: React.FC = () => {
  const { W, H } = useCanvas();
  const { theme, L } = useLook();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const st = L.staging as any;
  if (!st.ground) return null;
  const hz = st.groundHorizon;
  const depth = H - hz;
  const streaks = Array.from({ length: 26 }, (_, i) => {
    const k = (i * 47) % 100;
    const y = hz + Math.pow(k / 100, 1.7) * depth;
    const w = 40 + (k / 100) * 320;
    return { y, w, o: 0.05 + (k / 100) * 0.10, x: ((i * 61) % 100) / 100 * W };
  });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{
        top: hz - 60, height: H - hz + 60,
        background: `linear-gradient(180deg, ${rgba(st.groundFrom ?? theme.cool, 0)} 0%, ${rgba(st.groundFrom ?? theme.cool, 0.55)} 12%, ${rgba(st.groundFrom ?? theme.cool, 0.85)} 34%, ${rgba(st.groundTo ?? theme.red, 0.7)} 78%, ${rgba(st.groundTo ?? theme.red, 0.45)} 100%)`,
        filter: "blur(18px)",
      }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="gBlur" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="34" />
          </filter>
        </defs>
        <ellipse cx={W / 2 - 300 * unit(W, H)} cy={hz + 210 * unit(W, H)} rx={W * 0.5} ry={90 * unit(W, H)}
          fill={rgba(st.groundFrom ?? theme.cool, 0.5)} filter="url(#gBlur)" />
        {streaks.map((k, i) => (
          <rect key={i} x={k.x - k.w / 2} y={k.y} width={k.w} height={2} rx={1}
            fill={rgba(theme.moon3 ?? theme.cream, k.o)} />
        ))}
        <rect x={0} y={hz - 1} width={W} height={2} fill={rgba(theme.moon3 ?? theme.cream, 0.16)} />
      </svg>
      <AbsoluteFill style={{
        top: hz - 120, height: 240,
        background: `linear-gradient(180deg, ${rgba(theme.base, 0)} 0%, ${rgba(st.groundFrom ?? theme.cool, st.hazeMid)} 55%, ${rgba(theme.base, 0)} 100%)`,
        filter: "blur(28px)",
      }} />
    </AbsoluteFill>
  );
};

export const Band: React.FC<{ blades?: boolean }> = ({ blades: showBlades = true }) => {
  const { W, H } = useCanvas();
  const { theme, L } = useLook();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const st = L.staging as any;
  if (!st.band) return null;
  const h = st.bandHeight;
  const blades = Array.from({ length: 34 }, (_, i) => {
    const seed = (i * 53) % 97;
    const x = ((i + 0.5) / 34) * W + ((seed % 13) - 6) * 9;
    const tall = h * (0.22 + (seed / 97) * 0.62);
    const sway = Math.sin(sec * 0.9 + i * 0.7) * (5 + (seed % 9));
    return { x, tall, sway, w: 5 + (seed % 5) };
  });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{
        background: `linear-gradient(180deg, ${rgba(theme.base, 0)} 0%, ${rgba(theme.brown1 ?? theme.red, 0.34)} 34%, ${rgba(theme.brown2 ?? theme.red, 0.58)} 68%, ${rgba(theme.brown1 ?? theme.red, 0.8)} 100%)`,
        top: H - h * 1.15, height: h * 1.15,
      }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: showBlades ? 1 : 0 }}>
        {blades.map((b, i) => (
          <path key={i} d={`M${b.x} ${H} Q${b.x + b.sway * 0.4} ${H - b.tall * 0.6} ${b.x + b.sway} ${H - b.tall}`}
            stroke={rgba(theme.base, 0.92)} strokeWidth={b.w} fill="none" strokeLinecap="round" opacity={0.85} />
        ))}
        <rect x={0} y={H - 40 * unit(W, H)} width={W} height={40 * unit(W, H)} fill={theme.base} />
      </svg>
    </AbsoluteFill>
  );
};

/* ---------------- grade, vignette, grain ---------------- */

export const Grade: React.FC = () => {
  const { W, H } = useCanvas();
  const { L } = useLook();
  const frame = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{
        background: `linear-gradient(160deg, ${rgba(L.palette.hero, L.light.gradeWarm)} 0%, ${rgba(L.palette.hero, 0)} 38%, ${rgba(L.palette.cool, L.light.gradeCool)} 100%)`,
        mixBlendMode: "soft-light",
      }} />
      <AbsoluteFill style={{
        background: `radial-gradient(72% 56% at 46% 42%, rgba(0,0,0,0) ${L.vignette.inner}%, rgba(6,4,3,${L.vignette.mid}) 78%, rgba(6,4,3,${L.vignette.edge}) 100%)`,
      }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "overlay", opacity: L.grain.opacity }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency={L.grain.freq} numOctaves={L.grain.octaves} seed={frame % L.grain.seedMod} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={W} height={H} filter="url(#grain)" />
      </svg>
    </>
  );
};


/* ---------------- the value ladder ----------------
   One value per staging pattern, so the minute is not a single darkness.
   P4 close detail: darkest, one hard light.  P1 section: mid.
   P3 diagram ground: lightest, so linework reads.  P5 title cards: near black.
   P2 night-wide and P6 wide elevations sit between P1 and P4. */
export const VALUES: Record<string, { base: string; mid: string; deep: string; dim: number; lift: number }> = {
  P4: { base: "#0C080A", mid: "#070406", deep: "#030102", dim: 0.20, lift: 0 },
  P1: { base: "#1A1218", mid: "#120B10", deep: "#080305", dim: 0.06, lift: 0 },
  P2: { base: "#161016", mid: "#0E090E", deep: "#060204", dim: 0.16, lift: 0 },
  P6: { base: "#161016", mid: "#0E090E", deep: "#060204", dim: 0.14, lift: 0 },
  P3: { base: "#2B2531", mid: "#221C26", deep: "#150F16", dim: 0, lift: 0.14 },
  P5: { base: "#0A0709", mid: "#060405", deep: "#020101", dim: 0.12, lift: 0 },
};

/* P3 diagrams sit on a lit surface, not in the night: a pool of light with a
   faint edge where the surface turns away. P4 has no ground, P5 is near black. */
export const DiagramGround: React.FC = () => {
  const { theme } = useLook();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{
        background: `radial-gradient(64% 40% at 50% 74%, ${rgba(theme.hero, 0.10)} 0%, ${rgba(theme.hero, 0.045)} 46%, ${rgba(theme.hero, 0)} 78%)`,
      }} />
      <AbsoluteFill style={{
        top: 1240, height: 680,
        background: `linear-gradient(180deg, ${rgba("#2B2531", 0)} 0%, ${rgba("#0E0A0F", 0.55)} 46%, ${rgba("#0A0709", 0.85)} 100%)`,
      }} />
    </AbsoluteFill>
  );
};

export const ValueLayer: React.FC<{ pattern: string }> = ({ pattern }) => {
  const v = VALUES[pattern] ?? VALUES.P1;
  return (
    <>
      {v.lift > 0 ? (
        <AbsoluteFill style={{ background: "#9FB6C9", opacity: v.lift, mixBlendMode: "screen" }} />
      ) : null}
      {v.dim > 0 ? <AbsoluteFill style={{ background: "#000", opacity: v.dim }} /> : null}
    </>
  );
};

/* ---------------- captions: unchanged engine, card-driven ---------------- */

export const Captions: React.FC<{ beat: Beat }> = ({ beat }) => {
  const { W, H } = useCanvas();
  const { theme, L } = useLook();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const d = beat.e - beat.s;
  if (sec < beat.s - 0.02 || sec > beat.e) return null;

  /* ---- pagination, not shrinking: a page that cannot hold maxLines at full size
     is split into two pages at a phrase boundary, and the narration time is
     divided between them by word count. Type size never drops to make a page fit. ---- */
  type Tok = { w: string; k: string };
  const groupsOf = (pg: any[]): Tok[][] => {
    const flat: Tok[] = [];
    pg.forEach((line: any[]) => line.forEach(([w, k]: any[]) => flat.push({ w, k })));
    const out: Tok[][] = [];
    let run: Tok[] = [];
    flat.forEach((t) => {
      if (t.k === "h") { run.push(t); return; }
      if (run.length) { out.push(run); run = []; }
      out.push([t]);
    });
    if (run.length) out.push(run);
    return out;
  };
  const avail = W - 2 * L.type.captionPad;
  const tokW = (t: Tok, scale: number) => {
    const size = (t.k === "h" ? L.type.heroSize : L.type.captionSize) * scale;
    return size * (0.545 * t.w.length + 0.2);
  };
  const packG = (groups: Tok[][], scale: number) => {
    const lines: Tok[][] = [];
    let cur: Tok[] = [], w = 0;
    groups.forEach((g) => {
      const gw = g.reduce((n, t) => n + tokW(t, scale), 0);
      if (cur.length && w + gw > avail) { lines.push(cur); cur = []; w = 0; }
      cur.push(...g);
      w += gw;
    });
    if (cur.length) lines.push(cur);
    return lines;
  };

  const maxLines = L.type.maxLines as number | undefined;
  type Pg = { gs: Tok[][]; lines: Tok[][] };
  const pages: Pg[] = [];
  const asLines = (pg: any[]): Tok[][] => pg.map((line: any[]) => line.map(([w, k]: any[]) => ({ w, k })));
  beat.pages.forEach((pg) => {
    const gs = groupsOf(pg as any);
    const authored = asLines(pg as any);
    if (maxLines === undefined || authored.length <= maxLines) { pages.push({ gs, lines: authored }); return; }
    let best = 1, bestScore = Infinity;
    for (let i = 1; i < gs.length; i++) {
      const a = packG(gs.slice(0, i), 1).length, b = packG(gs.slice(i), 1).length;
      if (a <= maxLines && b <= maxLines) {
        const last = gs[i - 1][gs[i - 1].length - 1].w;
        const score = Math.abs(a - b) + (/[,;:]$/.test(last) ? 0 : 0.6);
        if (score < bestScore) { bestScore = score; best = i; }
      }
    }
    pages.push({ gs: gs.slice(0, best), lines: packG(gs.slice(0, best), 1) });
    if (best < gs.length) pages.push({ gs: gs.slice(best), lines: packG(gs.slice(best), 1) });
  });

  const weights = pages.map((pg) => pg.gs.reduce((n, g) => n + g.length, 0));
  const total = weights.reduce((n, w) => n + w, 0) || 1;
  let acc = 0, pageIdx = 0, pageStart = beat.s, pageEnd = beat.e;
  for (let i = 0; i < pages.length; i++) {
    const st = beat.s + d * (acc / total);
    const en = beat.s + d * ((acc + weights[i]) / total);
    if (sec >= st) { pageIdx = i; pageStart = st; pageEnd = en; }
    acc += weights[i];
  }
  const page = pages[pageIdx];
  const local = sec - pageStart;
  const span = pageEnd - pageStart;
  const isLast = pageIdx === pages.length - 1;
  const fadeOut = isLast ? interpolate(local, [span - 0.10, span], [1, 0], { extrapolateRight: "clamp" }) : 1;

  // type size is a legibility floor, so it never shrinks to make a page fit
  const scale = 1;
  const lines: Tok[][] = page.lines;

  let wi = 0;
  return (
    <div style={{
      position: "absolute", left: 0, right: 0, top: L.type.captionTop, opacity: fadeOut,
      display: "flex", flexDirection: "column", alignItems: "center", padding: `0 ${L.type.captionPad}px`,
    }}>
      <div style={{
        position: "absolute", top: "50%", left: "50%", width: 980 * unit(W, H), height: 420 * unit(W, H),
        transform: "translate(-50%,-50%)", filter: `blur(${L.dof.glowBlur}px)`,
        background: "radial-gradient(ellipse at 50% 50%, rgba(8,5,3,0.88) 0%, rgba(8,5,3,0.66) 46%, rgba(8,5,3,0) 74%)",
      }} />
      {lines.map((line, li) => (
        <div key={li} style={{ position: "relative", textAlign: "center", lineHeight: 1.16 }}>
          {line.map((t, k) => {
            const i = wi++;
            const delay = i * L.type.wordStagger;
            const a = Math.max(0, local - delay);
            const sp = spring({ frame: a * fps, fps, config: L.spring.word });
            const color = t.k === "h" ? theme.hero : theme.cream;
            const size = (t.k === "h" ? L.type.heroSize : L.type.captionSize) * scale;
            return (
              <span key={k} style={{
                display: "inline-block", whiteSpace: "pre", fontFamily: "CapXBold",
                fontSize: size, fontWeight: 800, letterSpacing: "-0.012em", color,
                opacity: local - delay <= 0 ? 0 : 1,
                transform: `translateY(${interpolate(sp, [0, 1], [22, 0])}px) scale(${interpolate(sp, [0, 1], [0.94, 1])})`,
                textShadow: "0 10px 30px rgba(0,0,0,0.65), 0 2px 0 rgba(20,12,6,0.9)",
              }}>
                {t.w}{k < line.length - 1 ? " " : ""}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/* ---------------- the label rule: a number and its unit are one run ---------------- */

export const NumUnit: React.FC<{
  num: string; unit?: string; numSize: number; unitSize: number;
  color?: string; unitColor?: string; gap?: number; glow?: number;
}> = ({ num, unit, numSize, unitSize, color = "#FFF6E4", unitColor, gap = 14, glow = 0 }) => (
  <span style={{ whiteSpace: "nowrap", display: "inline-flex", alignItems: "baseline", gap }}>
    <span style={{
      fontFamily: "NumAnton", fontSize: numSize, lineHeight: 1, color,
      textShadow: glow > 0 ? `0 0 30px rgba(227,169,59,${glow}), 0 8px 24px rgba(0,0,0,0.7)` : undefined,
    }}>{num}</span>
    {unit ? (
      <span style={{ fontFamily: "CapBold", fontSize: unitSize, letterSpacing: "0.24em", color: unitColor ?? rgba("#F4EFE6", 0.9) }}>{unit}</span>
    ) : null}
  </span>
);

/* ---------------- the docked counter ---------------- */

export const Counter: React.FC<{ value: number; label?: string; pop?: number; show?: number; withGauge?: boolean; pos?: { top?: number; right?: number } }> = ({ value, label = "CYCLES", pop = 0, show, withGauge = false, pos }) => {
  const { W, H } = useCanvas();
  const { L } = useLook();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const tickFrame = Math.round(pop * fps);
  const p = Math.max(spring({ frame: frame - tickFrame, fps, config: L.spring.counter }), 0.6);
  const on = show === undefined ? interpolate(sec, [0.4, 0.9], [0, 1], { extrapolateRight: "clamp" })
    : interpolate(sec, [show, show + 0.08], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const beside = withGauge || !!(L as any).layout?.counterBeside;
  return (
    <div style={{
      position: "absolute",
      ...(beside && !pos
        ? { left: gaugeGeom(W, H).counterLeft, top: gaugeGeom(W, H).counterTop, textAlign: "left" as const }
        : { right: pos?.right ?? L.type.counterRight, top: pos?.top ?? L.type.counterTop, textAlign: "right" as const }),
      opacity: on,
      transform: `scale(${1 + 0.16 * (1 - p)})`, transformOrigin: beside && !pos ? "0% 60%" : "100% 60%",
    }}>
      <NumUnit num={value.toLocaleString("en-US")} unit={label} numSize={L.type.counterSize} unitSize={L.type.counterLabelSize} glow={0.28 + 0.5 * p} />
    </div>
  );
};


/* ---------------- type helpers ---------------- */

export const Num: React.FC<{
  children: React.ReactNode; size?: number; color?: string; x?: number; y?: number;
  opacity?: number; glow?: number; weight?: "num" | "cap";
}> = ({ children, size = 120, color, x = 0, y = 0, opacity = 1, glow = 0, weight = "num" }) => {
  const { L, theme } = useLook();
  return (
    <div style={{
      position: "absolute", left: x, top: y, opacity,
      fontFamily: weight === "num" ? L.type.num : L.type.capX,
      fontSize: size, lineHeight: 1, color: color ?? theme.cream, letterSpacing: weight === "num" ? "0.01em" : "0.02em",
      textShadow: glow ? `0 0 ${glow}px rgba(227,169,59,0.55), 0 12px 30px rgba(0,0,0,0.8)` : "0 12px 30px rgba(0,0,0,0.8)",
    }}>{children}</div>
  );
};

export const Label: React.FC<{
  children: React.ReactNode; x?: number; y?: number; size?: number; color?: string;
  opacity?: number; spacing?: number; align?: "left" | "center" | "right";
}> = ({ children, x = 0, y = 0, size = 30, color, opacity = 1, spacing = 0.34, align = "left" }) => {
  const { L, theme } = useLook();
  const { W, H } = useCanvas();
  /* one portrait type scale: a label set for the 1920 wide frame is unreadable on a phone
     once the frame is 1080 wide, so portrait gets a floor in frame widths rather than a
     per-label nudge. 0.034W is about 37px at 1080 and about 12px on a 360 wide phone. */
  const sizeP = W > H ? size : Math.max(size, W * 0.034);
  return (
    <div style={{
      position: "absolute", left: align === "center" ? 0 : x, right: align === "center" ? 0 : undefined, top: y, opacity, width: align === "left" ? undefined : undefined,
      fontFamily: L.type.cap, fontSize: sizeP, letterSpacing: `${spacing}em`,
      /* secondary type used to sit at 0.75 alpha and near the ground's own contrast floor,
         so it disappeared on a phone. It now reads at the same strength as the primary
         labels, with a deeper shadow to hold it off the dark ground. */
      color: color ?? rgba("#F4EFE6", 0.94), textShadow: "0 6px 22px rgba(0,0,0,0.95), 0 0 30px rgba(0,0,0,0.6)",
      whiteSpace: "nowrap", textAlign: align,
    }}>{children}</div>
  );
};

/* ---------------- a sheet laid on the night ground (P3) ---------------- */

export const Sheet: React.FC<{
  x: number; y: number; w: number; h: number; rot?: number; opacity?: number; children?: React.ReactNode;
}> = ({ x, y, w, h, rot = 0, opacity = 1, children }) => {
  const { theme } = useLook();
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={opacity}>
      <rect x={-w / 2 + 10} y={-h / 2 + 22} width={w} height={h} rx={6}
        fill="rgba(2,3,5,0.55)" filter="url(#sheetShadow)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6}
        fill={rgba("#0E141A", 0.92)} stroke={rgba(theme.metalLo ?? theme.skin.lo, 0.35)} strokeWidth={2} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6}
        fill={`url(#sheetSheen)`} />
      {children}
    </g>
  );
};

export const SheetDefs: React.FC = () => {
  const { theme } = useLook();
  return (
    <defs>
      <filter id="sheetShadow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="18" />
      </filter>
      <linearGradient id="sheetSheen" x1="0" y1="0" x2="0.6" y2="1">
        <stop offset="0%" stopColor={rgba(theme.metalHi ?? theme.cream, 0.10)} />
        <stop offset="42%" stopColor={rgba(theme.metalHi ?? theme.cream, 0.02)} />
        <stop offset="100%" stopColor={rgba("#000000", 0.28)} />
      </linearGradient>
    </defs>
  );
};

/* stroke draw-on: progress 0..1 over a known length */
export const drawn = (len: number, p: number) => ({
  strokeDasharray: `${len}`,
  strokeDashoffset: `${len * (1 - Math.max(0, Math.min(1, p)))}`,
});
