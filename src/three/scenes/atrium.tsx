// A worked scene for the Three.js layer: the hotel atrium, read in depth.
//
// The subject is the one the series already tells in two dimensions: a tall lobby with a
// low band of light along its far wall, and two suspended walkways crossing the air, the
// lower one hung from the upper one. Flat vector cannot show the gap between them; that
// gap is the whole point of the shot, so this is the case the layer exists for.
//
// Everything below is a pure function of the frame. The camera push, the breathing light
// and the dust are all driven from `frame.t`, and the dust's starting positions come from
// a seeded hash rather than Math.random, so frame 41 is the same pixels every time.

import type * as THREE from "three";
import {defineScene} from "../layer";
import type {SceneContext, ThreeFrame, ThreeSceneHandle} from "../layer";
import {lookColor, lookMix} from "../palette";
import {easeInOut, hash01, hashRange, lerp, track, wave, wrap} from "../math";

/* ---------- the room, in metres ---------- */

const SPAN = 30; // how far each walkway crosses the atrium
const SLAB_Z = -3; // the walkways sit back from the atrium's centre line
const Y4 = 13.2; // fourth floor: the one that was packed
const Y2 = 8.6; // second floor: hung from the fourth
const CEIL = 30;
const ROOM = {w: 44, d: 40, h: 32};

type AtriumHandle = ThreeSceneHandle & {
  camera: THREE.PerspectiveCamera;
  dust: THREE.Points;
  dustBase: Float32Array;
  band: THREE.Mesh;
  warm: THREE.PointLight;
};

const box = (T: typeof THREE, w: number, h: number, d: number, mat: THREE.Material) => new T.Mesh(new T.BoxGeometry(w, h, d), mat);

/** A slab on two rails, with posts set along both edges. */
const walkway = (T: typeof THREE, mat: THREE.Material, railMat: THREE.Material, y: number, depth: number) => {
  const g = new T.Group();
  const slab = box(T, SPAN, 0.55, depth, mat);
  slab.position.set(0, y, SLAB_Z);
  g.add(slab);

  // the fascia: the edge you read from below, and the reason the slab has weight
  for (const z of [SLAB_Z - depth / 2, SLAB_Z + depth / 2]) {
    const fascia = box(T, SPAN, 0.8, 0.16, mat);
    fascia.position.set(0, y - 0.18, z);
    g.add(fascia);
  }

  // two long bars per side: a top rail and a mid rail
  for (const z of [SLAB_Z - depth / 2 + 0.1, SLAB_Z + depth / 2 - 0.1]) {
    for (const [dy, h] of [[0.66, 0.08], [0.32, 0.05]] as const) {
      const r = box(T, SPAN, h, h, railMat);
      r.position.set(0, y + dy, z);
      g.add(r);
    }
  }

  // posts, one instanced mesh for the whole walkway
  const posts = 13;
  const inst = new T.InstancedMesh(new T.BoxGeometry(0.06, 0.7, 0.06), railMat, posts * 2);
  const m = new T.Matrix4();
  let i = 0;
  for (let p = 0; p < posts; p++) {
    const x = -SPAN / 2 + (SPAN * p) / (posts - 1);
    for (const z of [SLAB_Z - depth / 2 + 0.1, SLAB_Z + depth / 2 - 0.1]) {
      m.makeTranslation(x, y + 0.35, z);
      inst.setMatrixAt(i++, m);
    }
  }
  inst.instanceMatrix.needsUpdate = true;
  g.add(inst);
  return g;
};

/** The hanger rods: ceiling to the fourth floor, and fourth floor down to the second. */
const hangers = (T: typeof THREE, mat: THREE.Material, from: number, to: number, depth: number) => {
  const xs = [-12.6, -7.6, -2.5, 2.5, 7.6, 12.6];
  const zs = [SLAB_Z - depth / 2 + 0.22, SLAB_Z + depth / 2 - 0.22];
  const inst = new T.InstancedMesh(new T.CylinderGeometry(0.055, 0.055, from - to, 8, 1), mat, xs.length * zs.length);
  const m = new T.Matrix4();
  let i = 0;
  for (const x of xs) {
    for (const z of zs) {
      m.makeTranslation(x, (from + to) / 2, z);
      inst.setMatrixAt(i++, m);
    }
  }
  inst.instanceMatrix.needsUpdate = true;
  return inst;
};

const DUST = 700;

export const atrium = defineScene<AtriumHandle>({
  id: "atrium",
  durationInFrames: 60,
  fps: 30,

  setup: (ctx: SceneContext): AtriumHandle => {
    const T = ctx.THREE;
    const {look, width, height, wide} = ctx;
    const scene = new T.Scene();
    const deep = lookColor(look, "deep", "#080305");
    scene.background = deep.clone();
    scene.fog = new T.Fog(deep.clone(), 34, 120);

    const camera = new T.PerspectiveCamera(wide ? 34 : 46, width / height, 0.1, 220);

    /* ---------- the room ---------- */
    const concrete = new T.MeshStandardMaterial({
      color: lookMix(look, "night2", "cool", 0.45).multiplyScalar(0.8),
      roughness: 0.94,
      metalness: 0.04,
      // a wall this far back catches almost no directional light; a trace of emissive
      // keeps it present as a surface instead of a void
      emissive: lookColor(look, "cool", "#12395D").multiplyScalar(0.16),
    });
    const floorMat = new T.MeshStandardMaterial({
      color: lookMix(look, "deep", "brown1", 0.5).multiplyScalar(0.5),
      roughness: 0.6,
      metalness: 0.12,
    });
    const metal = new T.MeshStandardMaterial({
      color: lookMix(look, "metalLo", "metalHi", 0.22),
      roughness: 0.44,
      metalness: 0.35,
    });

    const floor = new T.Mesh(new T.PlaneGeometry(ROOM.w + 20, ROOM.d + 24), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -ROOM.d / 2 + 6);
    scene.add(floor);

    const back = new T.Mesh(new T.PlaneGeometry(ROOM.w, ROOM.h), concrete);
    back.position.set(0, ROOM.h / 2, -ROOM.d / 2 - 2);
    scene.add(back);

    for (const s of [-1, 1]) {
      const side = new T.Mesh(new T.PlaneGeometry(ROOM.d + 8, ROOM.h), concrete);
      side.position.set((s * ROOM.w) / 2, ROOM.h / 2, -ROOM.d / 2 + 4);
      side.rotation.y = -s * Math.PI / 2;
      scene.add(side);
    }

    const ceiling = new T.Mesh(new T.PlaneGeometry(ROOM.w, ROOM.d + 8), concrete);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, CEIL, -ROOM.d / 2 + 4);
    scene.add(ceiling);

    /* ---------- the low band of light ---------- */
    const hero = lookColor(look, "hero", "#E3A93B");
    const band = new T.Mesh(
      new T.PlaneGeometry(ROOM.w - 6, 0.55),
      new T.MeshBasicMaterial({color: hero.clone(), toneMapped: false}),
    );
    // the band sits between the two walkways, on the far wall: it lights the gap the shot
    // is about, and it stays clear of the caption band at the bottom of the frame
    band.position.set(0, 18.5, -ROOM.d / 2 - 1.9);
    scene.add(band);

    // the halo: three additive sheets behind the band, so the wall reads as lit rather
    // than as a strip of flat colour
    for (const [h, o] of [[2.6, 0.07]] as const) {
      const glow = new T.Mesh(
        new T.PlaneGeometry(ROOM.w, h),
        new T.MeshBasicMaterial({
          color: hero.clone(),
          transparent: true,
          opacity: o,
          blending: T.AdditiveBlending,
          depthWrite: false,
          toneMapped: false,
        }),
      );
      glow.position.set(0, 18.5, -ROOM.d / 2 - 1.85);
      scene.add(glow);
    }

    // the skylight: two thin cold strips in the ceiling, the only cool source in the room
    const cold = lookColor(look, "moon3", "#637E99");
    for (const x of [-6, 6]) {
      const strip = new T.Mesh(
        new T.PlaneGeometry(0.7, ROOM.d - 10),
        new T.MeshBasicMaterial({color: cold.clone(), transparent: true, opacity: 0.22, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false}),
      );
      strip.rotation.x = Math.PI / 2;
      strip.position.set(x, CEIL - 0.05, -ROOM.d / 2 + 2);
      scene.add(strip);
    }

    /* ---------- the columns ----------
       Two rows down the sides of the atrium. They are the cheapest depth cue in the room:
       a receding row on each side fixes the vanishing point, which flat bands cannot. */
    const columnMat = new T.MeshStandardMaterial({
      color: lookMix(look, "night2", "brown1", 0.35).multiplyScalar(0.9),
      roughness: 0.86,
      metalness: 0.06,
    });
    for (const x of [-16, 16]) {
      for (const z of [-15, -8.5, -2, 4.5, 11]) {
        const col = new T.Mesh(new T.CylinderGeometry(0.62, 0.72, CEIL, 14, 1), columnMat);
        col.position.set(x, CEIL / 2, z);
        scene.add(col);
      }
    }

    // the lobby floor is polished: the band lies on it as a long soft pool
    for (const [sx, sz, o] of [[9, 2.4, 0.14], [6.5, 1.7, 0.12], [4, 1.1, 0.1]] as const) {
      const pool = new T.Mesh(
        new T.CircleGeometry(1, 48),
        new T.MeshBasicMaterial({color: hero.clone(), transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false}),
      );
      pool.rotation.x = -Math.PI / 2;
      pool.scale.set(sx, sz, 1);
      pool.position.set(0, 0.04, -13);
      scene.add(pool);
    }

    /* ---------- the foreground rail ----------
       Seven metres in front of the lens, so the shot has a near plane and the bottom of the
       frame is a dark band the caption can sit above. */
    const nearRail = new T.Mesh(new T.BoxGeometry(80, 0.16, 0.22), metal);
    nearRail.position.set(-4, 3.95, 9);
    scene.add(nearRail);
    const nearPosts = new T.InstancedMesh(new T.BoxGeometry(0.1, 3.9, 0.1), metal, 17);
    const nm = new T.Matrix4();
    for (let i = 0; i < 17; i++) {
      nm.makeTranslation(-4 - 36 + i * 4.5, 1.95, 9);
      nearPosts.setMatrixAt(i, nm);
    }
    nearPosts.instanceMatrix.needsUpdate = true;
    scene.add(nearPosts);
    const nearGlass = new T.Mesh(
      new T.PlaneGeometry(80, 3.7),
      new T.MeshStandardMaterial({color: lookMix(look, "deep", "cool", 0.5), roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.55}),
    );
    nearGlass.position.set(-4, 1.9, 9.05);
    scene.add(nearGlass);

    /* ---------- the two walkways ---------- */
    scene.add(walkway(T, concrete, metal, Y4, 3.2));
    scene.add(walkway(T, concrete, metal, Y2, 3.2));
    scene.add(hangers(T, metal, CEIL, Y4 + 0.2, 3.2));
    scene.add(hangers(T, metal, Y4 - 0.3, Y2 + 0.2, 3.2));

    /* ---------- the dust ---------- */
    const dustBase = new Float32Array(DUST * 3);
    for (let i = 0; i < DUST; i++) {
      dustBase[i * 3] = hashRange(11, i * 3, -21, 21);
      dustBase[i * 3 + 1] = hashRange(11, i * 3 + 1, 0.4, 27);
      dustBase[i * 3 + 2] = hashRange(11, i * 3 + 2, -20, 12);
    }
    const dustGeo = new T.BufferGeometry();
    dustGeo.setAttribute("position", new T.BufferAttribute(dustBase.slice(), 3));
    const dust = new T.Points(
      dustGeo,
      new T.PointsMaterial({
        color: lookColor(look, "cream", "#F4EFE6").multiplyScalar(0.9),
        size: 0.085,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        blending: T.AdditiveBlending,
        toneMapped: false,
      }),
    );
    scene.add(dust);

    /* ---------- light ---------- */
    scene.add(new T.HemisphereLight(lookColor(look, "moon2", "#2F4969"), lookColor(look, "deep", "#080305"), 0.7));

    const cool = new T.DirectionalLight(lookColor(look, "moon3", "#637E99"), 1.5);
    cool.position.set(-14, 26, 10);
    cool.target.position.set(0, 9, -4);
    scene.add(cool, cool.target);

    // the far wall faces the camera, so it needs a light from the camera's side: without
    // this the wall is a void and the decks float
    const wash = new T.DirectionalLight(lookMix(look, "moon2", "cool", 0.5), 1.1);
    wash.position.set(2, 14, 30);
    wash.target.position.set(0, 15, -22);
    scene.add(wash, wash.target);

    // the warm source behind the band, which is what lifts the walkway undersides
    const warm = new T.PointLight(hero.clone(), 520, 90, 2);
    warm.position.set(0, 18.5, -ROOM.d / 2 + 2);
    scene.add(warm);

    // under the second walkway: what makes its underside a surface rather than a silhouette
    const under = new T.PointLight(hero.clone(), 260, 40, 2);
    under.position.set(-2, 4.2, SLAB_Z + 2);
    scene.add(under);

    // a low bounce off the lobby floor, behind the caption band
    const bounce = new T.PointLight(hero.clone(), 45, 34, 2);
    bounce.position.set(0, 0.8, -8);
    scene.add(bounce);

    return {
      scene,
      camera,
      dust,
      dustBase,
      band,
      warm,
      dispose: () => {
        scene.traverse((o) => {
          const any = o as unknown as {geometry?: {dispose(): void}; material?: THREE.Material | THREE.Material[]};
          any.geometry?.dispose();
          const m = any.material;
          if (Array.isArray(m)) m.forEach((x) => x.dispose());
          else m?.dispose();
        });
        scene.clear();
      },
    };
  },

  update: (h: AtriumHandle, f: ThreeFrame, ctx: SceneContext) => {
    const {camera, dust, dustBase, warm, band} = h;
    const {wide} = ctx;

    // one slow push for the whole shot: a few per cent, never a move that announces itself
    const push = easeInOut(track(f.progress, 0, 1));
    const breath = wave(f.t, 0.11) * 0.5 + 0.5; // the light, breathing
    const drift = wave(f.t, 0.06) * 0.1;

    // The camera stands on the lobby floor and looks up, off the centre line, so the
    // walkways converge instead of reading as flat stripes. The floor fills the bottom of
    // the frame and gives the room a ground.
    if (wide) {
      // 16:9: further back, so both ends of the span stay inside the frame
      camera.fov = 38;
      camera.position.set(lerp(-12.5, -10.6, push), lerp(4.2, 4.8, push) + drift, lerp(24, 19.5, push));
      camera.lookAt(lerp(3.5, 4.5, push), lerp(9.6, 9.2, push), -8);
    } else {
      // 9:16: closer and lower; the walkways run out of both edges, the caption band sits
      // over the dark floor below them
      camera.fov = 44;
      camera.position.set(lerp(-7.2, -6.2, push) + drift * 0.6, lerp(4.6, 5.2, push) + drift, lerp(21, 16.5, push));
      camera.lookAt(lerp(2.4, 3.2, push), lerp(10.4, 9.9, push), -8);
    }
    camera.updateProjectionMatrix();

    warm.intensity = 500 + breath * 110;
    (band.material as THREE.MeshBasicMaterial).opacity = 0.88 + breath * 0.12;

    const pos = dust.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < DUST; i++) {
      const rise = 0.22 + hash01(7, i) * 0.3;
      const y = wrap(dustBase[i * 3 + 1] + f.t * rise, 0.4, 27);
      const x = dustBase[i * 3] + wave(f.t * 0.5, 0.07, hash01(9, i)) * 0.9;
      const z = dustBase[i * 3 + 2] + wave(f.t * 0.5, 0.05, hash01(13, i)) * 0.7;
      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
  },
});
