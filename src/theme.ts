import React, { createContext, useContext } from "react";
import lookA from "./look.json";

// The look is configuration, not code. Every visual constant lives in a look JSON
// (src/look.json is variant A; src/looks/*.json are alternates). The scene reads the
// look through context, so two variants share every line of geometry and differ only
// by their config. Retargeting to a reference is an edit to a look file plus a re-render.
export type LookJson = typeof lookA;

export const buildLook = (j: LookJson) => ({
  L: j,
  theme: {
    ...j.palette,
    ease: {
      out: j.ease.out as unknown as readonly [number, number, number, number],
      inOut: j.ease.inOut as unknown as readonly [number, number, number, number],
      soft: j.ease.soft as unknown as readonly [number, number, number, number],
    },
    spring: { soft: j.spring.soft, pop: j.spring.pop },
    font: { cap: j.type.cap, capX: j.type.capX, num: j.type.num },
  },
});

export type Look = ReturnType<typeof buildLook>;

const LookContext = createContext<Look>(buildLook(lookA));
export const LookProvider: React.FC<{ look?: LookJson; children: React.ReactNode }> = ({ look, children }) =>
  React.createElement(LookContext.Provider, { value: buildLook(look ?? lookA) }, children);

export const useLook = () => useContext(LookContext);
export const DEFAULT_LOOK = lookA;
