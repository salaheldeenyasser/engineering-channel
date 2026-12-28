import React from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { useLook } from "../theme";
import { BEATS, beatAt } from "./beats";
import { portraitFit } from "./geom";
import { Band, Captions, Counter, DiagramGround, Fonts, Grade, Ground, Label, Num, NumUnit, SheetDefs, Sky, VALUES, ValueLayer, useCanvas, rgba } from "./kit";
import { Section } from "./Section";
import { DetailWindow, DetailRivet, DetailSquare } from "./Detail";
import { SideScale, SideTwo } from "./Side";
import { DiagCalendar, DiagCorner, DiagGauge, DiagMountain, DiagOutline, DiagStrip } from "./Diagram";

const useSec = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

/* ---------- P5 title card ---------- */
const Title1954: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme, L } = useLook();
  const sec = useSec();
  const { fps } = useVideoConfig();
  const local = sec - start;
  const settle = spring({ frame: local * fps, fps, config: L.spring.intro });
  const rule = interpolate(local, [0.5, 1.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const place = interpolate(local, [0.15, 1.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const route = interpolate(local, [0.6, 2.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.33, 1, 0.68, 1) });
  /* the ground line sits low, so the climb rises through the frame instead of
     hugging it and leaving the bottom dead. Portrait keeps its own horizon and
     its own scale: its caption band starts at 0.64H, so 0.60H is as low as the
     ground can go before the band crowds it. */
  const wide = W > H;
  /* the wide cut renders the scene through translateY(7%) scale(1.1) about the frame
     centre (captions off), so a scene point lands at 1.1*y + 0.027H and 1.1*x - 0.05W.
     The ground target below is the fraction we want to SEE, inverted back to scene space. */
  const horizon = wide ? (0.70 * H - 0.027 * H) / 1.1 : H * 0.60;
  const rx0 = W * (wide ? 0.22 : 0.30), ry0 = horizon - (wide ? 30 : 36);
  const rx1 = W * (wide ? 0.84 : 0.92), ry1 = H * (wide ? 0.26 : 0.24);
  const rl = Math.hypot(rx1 - rx0, ry1 - ry0);
  const rc = (rx1 - rx0) / rl, rs = (ry1 - ry0) / rl;   // unit vector along the trend
  const lw = wide ? 4 : 6;                              // route weight
  const dot = wide ? 9 : 14;                            // origin dot radius
  const nameSize = wide ? 50 : 62;                      // ROME, large enough to read in portrait
  return (
    <>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="t1954ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(96,112,124,0.16)" />
            <stop offset="40%" stopColor="rgba(30,40,48,0.42)" />
            <stop offset="100%" stopColor="rgba(6,9,12,0.85)" />
          </linearGradient>
          <radialGradient id="t1954cloud">
            <stop offset="0%" stopColor="rgba(143,162,176,0.10)" />
            <stop offset="70%" stopColor="rgba(143,162,176,0.05)" />
            <stop offset="100%" stopColor="rgba(143,162,176,0)" />
          </radialGradient>
          <radialGradient id="t1954halo">
            <stop offset="0%" stopColor="rgba(226,236,244,0.22)" />
            <stop offset="45%" stopColor="rgba(226,236,244,0.07)" />
            <stop offset="100%" stopColor="rgba(226,236,244,0)" />
          </radialGradient>
          <linearGradient id="t1954glow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(180,196,208,0)" />
            <stop offset="100%" stopColor="rgba(180,196,208,0.13)" />
          </linearGradient>
        </defs>
        {/* the ground plane: a low horizon with the air above it */}
        <g opacity={place}>
          <rect x={0} y={horizon - 300} width={W} height={300} fill="url(#t1954glow)" />
          <rect x={0} y={horizon} width={W} height={H - horizon} fill="url(#t1954ground)" />
          <line x1={0} y1={horizon} x2={W} y2={horizon} stroke={rgba(theme.cream, 0.26)} strokeWidth={2} />
          <line x1={0} y1={horizon + 2} x2={W} y2={horizon + 2} stroke={rgba("#000000", 0.35)} strokeWidth={6} />
          {/* faint parallel ground lines, so it reads as a plane and not a band */}
          {[0.036, 0.082, 0.136, 0.202, 0.281].map((d, i) => (
            <line key={i} x1={0} y1={horizon + d * H} x2={W} y2={horizon + d * H}
              stroke={rgba(theme.cream, 0.055 - i * 0.008)} strokeWidth={2} />
          ))}
          {/* the moon sits in the sky, so eighteen title beats are not eighteen empty skies */}
          <g opacity={place}>
            <circle cx={W * 0.80} cy={H * 0.19} r={H * 0.075} fill="url(#t1954halo)" />
            <circle cx={W * 0.80} cy={H * 0.19} r={H * 0.032} fill={rgba("#E8EFF4", 0.92)} />
            <circle cx={W * 0.80 + H * 0.008} cy={H * 0.19 - H * 0.006} r={H * 0.024} fill={rgba("#C6D2DA", 0.35)} />
          </g>
          {/* a low cloud band, so the sky has depth above the horizon */}
          <ellipse cx={W * 0.34} cy={H * 0.26} rx={W * 0.34} ry={H * 0.05} fill="url(#t1954cloud)" />
          <ellipse cx={W * 0.66} cy={H * 0.33} rx={W * 0.26} ry={H * 0.04} fill="url(#t1954cloud)" opacity={0.7} />
          {/* reeds on the far edge, sparse, to give the ground scale */}
          {[54, 96, 141, 402, 448, 497, 690, 736, 905, 951, 1002].map((x, i) => (
            <line key={x} x1={x} y1={horizon + 1} x2={x + (i % 3 - 1) * 3} y2={horizon - 22 - (i % 4) * 9}
              stroke={rgba(theme.cream, 0.13)} strokeWidth={2} />
          ))}
        </g>
        {/* the route: the faint full line, and the gold stretch flown so far laid on
            the same trend, so the gold is a segment of the line and not a bar beside it */}
        <g opacity={place}>
          <line x1={rx0} y1={ry0} x2={rx1} y2={ry1}
            stroke={rgba(theme.hero, 0.30)} strokeWidth={lw} strokeDasharray={wide ? "10 12" : "14 16"} strokeLinecap="round" />
          <line x1={rx0} y1={ry0} x2={rx0 + rc * rl * route} y2={ry0 + rs * rl * route}
            stroke={rgba(theme.hero, 0.92)} strokeWidth={lw + 1} strokeLinecap="round" />
          <circle cx={rx0} cy={ry0} r={dot} fill="none" stroke={rgba(theme.hero, 0.7)} strokeWidth={wide ? 3 : 4} />
          <circle cx={rx0} cy={ry0} r={dot * 0.39} fill={rgba(theme.cream, 0.8)} />
        </g>
      </svg>
      {/* the name sits in the dark sky left of the origin dot: the rising line never
          reaches it, and it stays off the lit ground band so it keeps its contrast.
          Label boxes are shrink-to-fit, so its width is estimated to end at the dot. */}
      {/* portrait pulls the name in to a 70 px margin: a bare word that close to the edge
          reads as one about to fall off, where a box at the same margin reads as placed */}
      <Label x={rx0 - (wide ? 22 : 26) - nameSize * 4.3 + (wide ? 0 : 30)} y={ry0 - nameSize * 1.34} size={nameSize} color={rgba(theme.cream, 1)} opacity={rule} align="left">ROME</Label>
    </>
  );
};

/* ---------- P2: the held breath ---------- */
const HoldWide: React.FC<{ start: number }> = () => {
  const { W, H } = useCanvas();
  const sec = useSec();
  return (
    <>
      <div style={{
        position: "absolute", left: 0, right: 0, top: H * 0.47, height: H * 0.16,
        background: "radial-gradient(ellipse at 50% 50%, rgba(12,18,24,0.55) 0%, rgba(12,18,24,0) 70%)",
      }} />
    </>
  );
};

export const Ep1: React.FC = () => {
  const { W, H } = useCanvas();
  const { theme, L } = useLook();
  const sec = useSec();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const idx = Math.max(0, BEATS.findIndex((b, i) => sec >= b.s && sec <= b.e) >= 0
    ? BEATS.findIndex((b) => sec >= b.s && sec <= b.e)
    : BEATS.reduce((acc, b, i) => (sec >= b.s ? i : acc), 0));
  const beat = BEATS[idx];
  const local = sec - beat.s;
  const dur = beat.e - beat.s;

  // camera drift for the whole minute, so no frame is dead still
  const drift = Math.sin(sec * 0.24) * 5;

  const p12 = interpolate(local, [0.5, 3.4], [0.04, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.33, 1, 0.68, 1) });
  const p15 = 0.92;
  const valve12 = interpolate(local, [0.2, 1.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0.1, 0.2, 1) });
  const gap12 = interpolate(local, [1.9, 2.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const arrows15 = interpolate(local, [0.15, 1.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0.1, 0.2, 1) });
  const pull15 = interpolate(local, [0, 3.1], [1.06, 0.94], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.33, 1, 0.68, 1) });

  // landscape rule: the hero owns 0 to ~600 and the caption owns 660 down. The hero
  // centre and its scale come from the look file so no pattern can drift into the band.
  const heroCy = (L as any).layout?.heroCy ?? 0.40;
  const heroK = (L as any).layout?.heroK ?? 1.0;

  const v = VALUES[beat.pattern] ?? VALUES.P1;
  const wide = beat.pattern === "P2" || beat.pattern === "P6";
  const capOff = L.captions === false;   // landscape carries no burned-in captions; the lower third is free
  /* portrait: one shared box for the whole column (see geom.ts). Landscape is untouched. */
  const fit = portraitFit(W, H, beat.id);

  const scene = (() => {
    switch (beat.scene) {
      case "window":
        return <DetailWindow start={beat.s} />;
      case "outline":
        return <DiagOutline start={beat.s} />;
      case "scale":
        return <SideScale start={beat.s} />;
      case "hold":
        return <HoldWide start={beat.s} />;
      case "year":
        return <Title1954 start={beat.s} />;
      case "two":
        return <SideTwo start={beat.s} />;
      case "calendar":
        return <DiagCalendar start={beat.s} />;
      case "rivet":
        return <DetailRivet start={beat.s} />;
      case "corner":
        return <DiagCorner start={beat.s} />;
      case "gauge":
        return <DiagGauge start={beat.s} />;
      case "strip":
        return <DiagStrip start={beat.s} stageNum={false} />;
      case "thin":
        return <DiagStrip start={beat.s} thin stageNum={false} />;
      case "inflate":
        return (
          <>
            <Section p={p12} valve={valve12} gap={gap12} airTint={0.22 * valve12} cx={W / 2} cy={H * (W > H ? Math.max(heroCy, 0.44) : heroCy)} scale={1.52 * heroK * (W > H ? 1.26 : 1)} />
          </>
        );
      case "mountain": {
        /* the cabin becomes the icon instead of being replaced by it: over half a second the
           section that ended the previous beat shrinks into the icon's own slot while the
           chart fades up, so the cut is a move rather than a snap. The shrinking section
           lands on exactly the icon's geometry, so the handover cannot be seen. */
        /* linear on purpose: an eased curve puts most of the scale change in a few
           frames in the middle, which reads as the same snap over a longer window */
        const mt = interpolate(sec - beat.s, [0, 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.linear });
        const c0x = W / 2, c0y = H * (wide ? Math.max(heroCy, 0.44) : heroCy);
        const s0 = 1.52 * heroK * (wide ? 1.26 : 1);
        return (
          <>
            <AbsoluteFill style={{ opacity: mt }}>
              <DiagMountain start={beat.s} />
            </AbsoluteFill>
            {mt < 1 ? (
              <AbsoluteFill style={{ opacity: 1 - mt }}>
                <Section p={1 - 0.65 * mt} valve={1 - mt} gap={1 - 0.1 * mt} airTint={0.22 * (1 - mt)}
                  cx={c0x + (W * 0.58 - c0x) * mt} cy={c0y + (H * 0.185 - c0y) * mt}
                  scale={s0 + (0.36 * heroK - s0) * mt} />
              </AbsoluteFill>
            ) : null}
            <AbsoluteFill style={{ opacity: interpolate(mt, [0.6, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
              <Section p={0.35} cx={W * 0.58} cy={H * 0.185} scale={0.36 * heroK} gap={0.9} />
            </AbsoluteFill>
          </>
        );
      }
      case "square":
        return <DetailSquare start={beat.s} />;
      case "spread":
        return (
          <>
            <Section p={p15} arrows={0} gap={0.9} airTint={0.20} cx={W / 2} cy={H * heroCy} scale={1.52 * heroK * (pull15 / 0.92)} />
            <div style={{ position: "absolute", left: W > H ? W * 0.10 : 40, top: W > H ? H * 0.10 : H * 0.055, opacity: Math.min(1, arrows15 * 1.3) }}>
              {/* the box fit scales this beat, so the suffix is sized against the fit: the
                  label keeps its 38 px on screen instead of shrinking to 33.6 under the floor */}
              <NumUnit num="8.25" unit="PSI" numSize={108} unitSize={Math.round(38 / fit.k)} glow={0.45} />
            </div>
          </>
        );
      default:
        return null;
    }
  })();

  return (
    <AbsoluteFill style={{ backgroundColor: v.base, overflow: "hidden" }}>
      <Fonts />
      <Audio src={staticFile("ep1_min.flac")} />

      {/* layer 1: the night, two lights, warm over cool */}
      <AbsoluteFill style={{
        background: `
          radial-gradient(60% 42% at ${L.light.keyX}% ${L.light.keyY}%, ${rgba(theme.hero, L.light.keyWarm)} 0%, ${rgba(theme.hero, 0)} 62%),
          radial-gradient(70% 50% at ${L.light.fillX}% ${L.light.fillY}%, ${rgba(theme.cool, L.light.fillCool)} 0%, ${rgba(theme.cool, 0)} 68%),
          radial-gradient(120% 90% at 50% 46%, ${v.base} 0%, ${v.mid} 46%, ${v.deep} 100%)`,
      }} />

      <AbsoluteFill style={{ transform: `translateX(${drift}px)` }}>
        {wide ? <Sky moon={(beat.pattern === "P2" && beat.scene !== "mountain") || sec < 14} dry={beat.scene === "mountain"} /> : null}
        {wide ? <Ground /> : null}
      </AbsoluteFill>

      <AbsoluteFill style={{
        transform: capOff
          ? `translateX(${-drift}px) translateY(${H * 0.07}px) scale(1.1)`
          : `translateX(${-drift}px) translateY(${fit.dy}px) scale(${fit.k})`,
        transformOrigin: "50% 50%",
      }}>
        {beat.pattern === "P3" ? <DiagramGround /> : null}
        {scene}
      </AbsoluteFill>

      <ValueLayer pattern={beat.pattern} />
      <Band blades={wide && beat.scene !== "scale"} />
      <Grade />

      {beat.counter !== undefined ? (
        <Counter value={beat.counter} label={beat.counter === 1 ? "CYCLE" : "CYCLES"} pop={beat.s + 2.62} show={beat.s + 2.45} withGauge={beat.scene === "gauge"} />
      ) : null}

      {L.captions !== false && beat && sec >= beat.s - 0.02 && sec <= beat.e ? <Captions beat={beat} /> : null}
    </AbsoluteFill>
  );
};
