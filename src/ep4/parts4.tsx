import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { useLook } from "../theme";
import { rgba, useCanvas } from "../ep1/kit";
import { unit } from "../ep1/geom";

/* ---------- minute 4, the pieces two frames share ----------
   Everything here is a pure function of the canvas and the local time, so a beat can be
   rendered alone and the two formats share one drawing at their own sizes. */

export const useLocal = (start: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps - start;
};

/* the floor a P5 card stands on: one rule and its edge lights, so a title beat is not
   type floating in the dark. Same grammar as the date card that closes minute 3. */
export const Floor: React.FC<{ y: number; opacity?: number }> = ({ y, opacity = 1 }) => {
  const { W } = useCanvas();
  const { theme } = useLook();
  return (
    <g opacity={opacity}>
      <rect x={W * 0.06} y={y} width={W * 0.88} height={4} fill={rgba(theme.cream, 0.18)} />
      {Array.from({ length: 14 }, (_, i) => (
        <circle key={i} cx={W * 0.06 + i * ((W * 0.88) / 14)} cy={y + 2} r={3} fill={rgba("#FFE9B8", 0.6)} />
      ))}
    </g>
  );
};

/* a storm mass: a row of overlapping domes, so the silhouette is defined and only its edge
   is soft. Three of these read as weather; one blurred ellipse reads as a smudge, which is
   what the first pass looked like. */
export const StormMass: React.FC<{
  x: number; y: number; w: number; h: number; o?: number; blur?: number; lift?: number;
}> = ({ x, y, w, h, o = 0.9, blur = 18, lift = 0 }) => {
  const { theme } = useLook();
  const domes: [number, number, number, number][] = [
    [-0.34, 0.16, 0.30, 0.46],
    [-0.10, -0.10, 0.34, 0.60],
    [0.18, 0.04, 0.32, 0.52],
    [0.02, 0.26, 0.46, 0.40],
  ];
  return (
    <g opacity={o} transform={`translate(0 ${-lift})`}>
      {domes.map(([dx, dy, rw, rh], i) => (
        <ellipse key={`s${i}`} cx={x + dx * w} cy={y + dy * h} rx={rw * w} ry={rh * h}
          fill={rgba("#06090D", 0.96)} filter={`url(#stormBlur${Math.round(blur)})`} />
      ))}
      {domes.slice(0, 3).map(([dx, dy, rw, rh], i) => (
        <ellipse key={`l${i}`} cx={x + dx * w} cy={y + dy * h - rh * h * 0.42} rx={rw * w * 0.74} ry={rh * h * 0.30}
          fill={rgba(theme.cool, 0.30)} filter={`url(#stormBlur${Math.round(blur)})`} />
      ))}
    </g>
  );
};

/* the filters the storm needs, defined once per frame that draws weather */
export const StormDefs: React.FC = () => (
  <defs>
    {[14, 20, 30].map((b) => (
      <filter key={b} id={`stormBlur${b}`} x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation={b} />
      </filter>
    ))}
    <linearGradient id="seaBand" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="rgba(18,57,93,0.16)" />
      <stop offset="46%" stopColor="rgba(18,57,93,0.34)" />
      <stop offset="100%" stopColor="rgba(4,8,12,0.72)" />
    </linearGradient>
    <radialGradient id="moonTrack">
      <stop offset="0%" stopColor="rgba(232,239,244,0.26)" />
      <stop offset="55%" stopColor="rgba(232,239,244,0.07)" />
      <stop offset="100%" stopColor="rgba(232,239,244,0)" />
    </radialGradient>
  </defs>
);

/* a coastline: one polyline of headlands, drawn from a ratio table so the shape is the
   same drawing in both cuts and only its scale changes. */
export const coastPath = (W: number, H: number, x0: number, x1: number, y: number, depth: number) => {
  const k = (f: number) => x0 + (x1 - x0) * f;
  const d = (f: number) => y + depth * f;
  return `M${k(0)} ${d(0.55)} L${k(0.08)} ${d(0.30)} L${k(0.14)} ${d(0.42)} L${k(0.21)} ${d(0.18)} ` +
    `L${k(0.27)} ${d(0.34)} L${k(0.35)} ${d(0.12)} L${k(0.43)} ${d(0.40)} L${k(0.52)} ${d(0.22)} ` +
    `L${k(0.60)} ${d(0.46)} L${k(0.68)} ${d(0.26)} L${k(0.75)} ${d(0.50)} L${k(0.84)} ${d(0.28)} ` +
    `L${k(0.92)} ${d(0.52)} L${k(1)} ${d(0.36)} L${k(1)} ${d(1.9)} L${k(0)} ${d(1.9)} Z`;
};

/* the one size unit for a label, so the two formats do not drift apart */
export const labelPx = (W: number, H: number, widePx: number, portraitPx: number) =>
  (W > H ? widePx : portraitPx) * unit(W, H);
