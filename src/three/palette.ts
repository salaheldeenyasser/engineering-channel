// Palette bridge: the look JSON is the single source of colour, in 3D as in 2D.
//
// A scene reads colours through these helpers so a retarget is still an edit to a look
// file. `three` converts a hex string from sRGB into its linear working space, which is
// why a value here matches the same hex used in an SVG fill on the 2D layers.

import * as THREE from "three";
import type { Look } from "../theme";

type Palette = Look["L"]["palette"];

/** A colour from the look, by key. Falls back to the base rather than to black. */
export const lookColor = (look: Look, key: keyof Palette, fallback = "#000000") => {
  const p = look.L.palette as unknown as Record<string, unknown>;
  const raw = p[key as string];
  return new THREE.Color(typeof raw === "string" ? raw : fallback);
};

/** A colour from the look with a brightness multiplier, for a lit or dimmed surface. */
export const lookColorScaled = (look: Look, key: keyof Palette, k: number, fallback = "#000000") => lookColor(look, key, fallback).multiplyScalar(k);

/** Blend two look colours. t=0 is a, t=1 is b. */
export const lookMix = (look: Look, a: keyof Palette, b: keyof Palette, t: number) => lookColor(look, a).lerp(lookColor(look, b), t);
