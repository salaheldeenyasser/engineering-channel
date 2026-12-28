// The Three.js layer, one import for a shot that needs depth.
//
//   import {defineScene, threeCompositions, lookColor, hash01, track} from "../three";
//
// `defineScene` for the scene, `threeCompositions` in Root.tsx for the two registrations.
// docs/three-layer.md has the pattern, the determinism rules and the render flags.

export {ThreeLayer, defineScene} from "./layer";
export type {Format, SceneContext, ThreeFrame, ThreeScene, ThreeSceneDef, ThreeSceneHandle} from "./layer";
export {threeCompositions} from "./register";
export type {RegisterOptions} from "./register";
export {lookColor, lookColorScaled, lookMix} from "./palette";
export * from "./math";
