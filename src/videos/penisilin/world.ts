// The whole place as one three.js scene: sky, river, banks, town, the chain bridge (deck, rails, hangers, chains,
// backstays, anchors, bunting, flags) deformed every frame from the story physics, the park swing, smoke, clouds
// and the cast. update(id, f, camera) poses everything for shot `id` at frame f (pure function of id + f).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { Batch, Strand, boxGeo, V, lam, buildTown, house, flagTex, Kit, Ray, kitClone } from "./build";
import { beam, bed, rep, ctex, planksHD, plasterHD, tileHD, rugHD, glassClean, windowSky, beamHD, stoneHD, cobbleHD, grassHD, furrowHD, chainHD, waterNear, waterFar, cloudHD } from "./paint";
import { Pen, fxSign, fxApothecary } from "./toon";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, LFB, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage, snapFx, splashFx, creakFx, SIGN_AT, SU_SWING } from "./cast";
import { FPS, D0, SHOTS, PARK, FIELD, GATE, ANCHOR, SNAP, camAt, bridgeState, deckY, dropW, shapeZ, snapEnd, front, BridgeState, V3, smooth, FOREGROUND, ShotDef } from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_oak", "tree_default", "tree_detailed", "tree_fat", "tree_cone", "tree-high-round", "tree", "plant_bushLarge", "plant_bushDetailed",
  "plant_bush", "hedge", "flower_redA", "flower_yellowA", "flower_purpleA", "grass_large", "grass", "lily_large", "lantern", "cart", "stall-red",
  "stall-green", "stall-bench", "banner-red", "banner-green", "windmill", "canoe"];
let kitP: Promise<Kit> | null = null;
export const loadKit = () => {
  if (!kitP) {
    const loader = new GLTFLoader();
    kitP = Promise.all(KENNEY.map((n) => loader.loadAsync(staticFile(`bridge/kenney/${n}.glb`)).then((g) => [n, g.scene] as const).catch(() => [n, null] as const)))
      .then((list) => Object.fromEntries(list.filter((e) => e[1]).map(([n, s]) => [n, s!])) as Kit);
  }
  return kitP;
};

// ---------------- bridge geometry constants ----------------
const NZ = 121; // deck samples every 0.5 m from z = -30 to 30
const ZS = Array.from({ length: NZ }, (_, j) => -30 + j * 0.5);
const POSTS = Array.from({ length: 41 }, (_, k) => -30 + k * 1.5);
const HANG = Array.from({ length: 35 }, (_, k) => -25.5 + k * 1.5);
const CZ = Array.from({ length: 73 }, (_, k) => -27 + k * 0.75);
const FLAGS = Array.from({ length: 47 }, (_, k) => -25.3 + k * 1.1);
const catY = (z: number) => 8.5 + 8.1 * (z / 27) ** 2; // lowest link 2.5 m over the planks, clear of the faces
export const chainY = (z: number, b: BridgeState) => {
  const intact = catY(z) + b.bounce * shapeZ(z) * 0.85, k = b.drop * dropW(z);
  return intact + (deckY(z, b) + 0.3 - intact) * k;
};
export const BOLT: V3 = [ANCHOR[0], ANCHOR[1] + 0.24, ANCHOR[2]];
const TOP = 16.6;

const beamBetween = (a: THREE.Vector3, b: THREE.Vector3, th: number) => {
  const g = new THREE.BoxGeometry(th, a.distanceTo(b), th);
  const m = new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5),
    new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()), V(1, 1, 1));
  return g.applyMatrix4(m);
};
/** sun disc (solid, soft rim) and the flat golden halo (lighting.md 6 / depth.md 6.4: r50 13-26 % of the frame width) */
const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("sunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});
/** per-shot sun override (lighting.md 9.1 notes: front-light the town wide); story.ts ShotDef sunAz/sunEl win if present */
// shot 12: the park is ringed by trees and houses, so a low sun ahead-right puts the whole lawn in their shadow
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 2: { az: 120 }, 11: { az: -70, el: 8 }, 12: { az: -30, el: 18 } };
const smokeTex = () => ctex("smoke", 256, 256, (g) => {
  const p = new Pen(g);
  for (const [x, y, r, c] of [[90, 150, 60, "#8f8d96"], [150, 120, 70, "#a3a1aa"], [170, 165, 55, "#8f8d96"], [120, 100, 50, "#b4b2ba"]] as const) p.ell(x, y, r, r * 0.85, c, 0);
});

/** every lens position of the film looking at its subject: centre, sides and top of frame (houses there are left out) */
const sightLines = (): Ray[] => {
  const out: Ray[] = [];
  for (const s of SHOTS) for (let f = s.a - 8; f < s.b + 8; f += 2) {
    const c = camAt(s.id, Math.max(0, f)), o = V(...c.pos), look = V(...c.look);
    const fw = look.clone().sub(o), len = fw.length();
    fw.normalize();
    const rt = fw.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(fw);
    const ty = Math.tan((c.fov * Math.PI) / 360), tx = ty * (9 / 16);
    for (const [sx, sy] of [[0, 0], [-0.6, 0], [0.6, 0], [0, 0.6], [0, -0.4]])
      out.push({ o, d: fw.clone().addScaledVector(rt, sx * tx).addScaledVector(up, sy * ty), len, core: sx === 0 && sy === 0 });
  }
  return out;
};

type Mats = Record<string, THREE.Material>;

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private swing: Actor;
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private WU: Record<string, THREE.IUniform>;
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden" | "night", THREE.Texture[]>;
  private fgs: { o: THREE.Object3D; a: number; b: number }[] = [];
  private deckTop: THREE.BufferGeometry; private deckSide: THREE.BufferGeometry;
  private posts: THREE.InstancedMesh; private hangers: THREE.InstancedMesh; private ribs: THREE.InstancedMesh; private bunting: THREE.InstancedMesh;
  private rails: Strand[] = []; private chains: Strand[] = []; private stays: Strand[] = [];
  private boltA: THREE.Mesh; private boltB: THREE.Mesh; private eye: THREE.Mesh;
  private flags: THREE.Mesh[] = [];
  private smoke: { m: THREE.Mesh; mat: THREE.MeshLambertMaterial; top: V3; k: number }[] = [];
  private clouds: THREE.Mesh[] = [];
  private sign = new THREE.Group();
  private fieldBushes: THREE.Object3D[] = [];
  private labTrees: THREE.Object3D[] = []; // v3: trees/bushes inside (or peeking into) the lab zone — hidden in update()
  private sprouts: THREE.Object3D[] = [];
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(kit: Kit) {
    const R = this.root, M: Mats = {};
    // ---- sky + light ----
    // sky: 5 colour stops by elevation (textures.md 5.2 #5 + depth.md 2/6.5), written as tone-map-inverted linear values
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)), night: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.night.cloud)) };
    // 9 far ring clouds (bridge) + 5 nearer, lower, larger ones so the field/garden/square skies actually show
    // cumulus instead of empty blue — the near ones sit east/south, in the field cameras' view (Lichères photo:
    // big volumetric clouds fill the upper frame). [azimuth rad, distance m, height m, width m]
    const CLOUDS: [number, number, number, number][] = [
      ...Array.from({ length: 9 }, (_, i) => [(i / 9) * Math.PI * 2 + 0.3, 620 + (i % 3) * 60, 120 + (i % 4) * 38, 130 + (i % 4) * 30] as [number, number, number, number]),
      [0.15, 560, 180, 220], [0.5, 520, 200, 240], [0.85, 520, 160, 190], [1.57, 600, 190, 240], [2.6, 560, 180, 220],
    ];
    for (let i = 0; i < CLOUDS.length; i++) {
      const [a, d, y, w] = CLOUDS[i];
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      m.position.set(Math.cos(a) * d, y, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // ---- ground, river, quays (static batch) ----
    const b = new Batch();
    // HD painted textures (textures.md 5.1/5.2); every material is two-tone via lam() (shade.ts)
    M.grass = lam("grassHD", () => ({ map: grassHD() }));
    M.cobble = lam("cobbleHD", () => ({ map: cobbleHD() }));
    M.wall = lam("wallHD", () => ({ map: stoneHD("wallHD", ["#c9bcaa", "#bfb19f", "#d1c5b4", "#b8aa97"], "#958776") }));
    M.cope = lam("copeHD", () => ({ map: stoneHD("copeHD", ["#e6dccd", "#ddd3c3", "#ece4d6", "#d6cbba"], "#aea293") }));
    M.tower = lam("towerHD", () => ({ map: stoneHD("towerHD") }));
    // iron: a coloured dark (navy, L* 16-22 in shade, never black) with one soft metal highlight (lighting.md 9.3)
    M.iron = twoTone(new THREE.MeshPhongMaterial({ color: "#3d414c", specular: "#8a8a8a", shininess: 60 }), 0.15);
    M.steel = twoTone(new THREE.MeshPhongMaterial({ color: "#7d8088", specular: "#b0b0b0", shininess: 45 }), 0.15); // bolts + eyes
    M.wood = lam("wood", () => ({ map: beam() }));
    M.bed = lam("bed", () => ({ map: bed() }));
    M.sand = lam("sand", () => ({ color: "#e2c992" }));
    for (const s of [-1, 1]) {
      const zn = s * 30, zf = s * 900;
      b.add(s < 0 ? quadUp(-900, 900, zf, zn, 450, 217.5) : quadUp(-900, 900, zn, zf, 450, 217.5), M.grass);
      b.add(s < 0 ? quadUp(-160, 160, -36.5, -30, 80, 1.625, 0.012) : quadUp(-160, 160, 30, 36.5, 80, 1.625, 0.012), M.cobble);
      b.add(s < 0 ? quadUp(-6, 6, -170, -36.5, 3, 33.375, 0.012) : quadUp(-6, 6, 36.5, 170, 3, 33.375, 0.012), M.cobble);
      // embankment wall facing the river, parapet with a gap for the bridge
      b.add(s < 0 ? wallQuad(-900, 900, -30, 1) : wallQuad(900, -900, 30, -1), M.wall);
      for (const [x0, x1] of [[-600, -4.6], [4.6, 600]]) b.add(boxGeo(V(x0, D0, s < 0 ? -30.5 : 30), V(x1, D0 + 0.75, s < 0 ? -30 : 30.5), 2), M.cope);
      b.add(boxGeo(V(-600, D0 - 0.05, s < 0 ? -30.6 : 29.4), V(600, D0 + 0.02, s < 0 ? -29.4 : 30.6), 2), M.cope);
    }
    b.add(quadUp(-900, 900, -30, 30, 225, 7.5, -0.6 - D0), M.bed);
    // towers: twin stone columns on plinths, lintel, cornice, pyramid caps, iron saddles; flag poles
    for (const zc of [-27, 27]) {
      for (const xc of [-3.35, 3.35]) {
        b.add(boxGeo(V(xc - 0.7, -0.6, zc - 0.8), V(xc + 0.7, 15.6, zc + 0.8), 2), M.tower);
        b.add(boxGeo(V(xc - 0.95, -0.6, zc - 1.05), V(xc + 0.95, 1.1, zc + 1.05), 2), M.tower);
        // string course nearly flush (1 cm): an 8 cm ledge top aliased into a lit dashed line in the low golden sun (f1350)
        b.add(boxGeo(V(xc - 0.71, D0 + 3.0, zc - 0.81), V(xc + 0.71, D0 + 3.45, zc + 0.81), 2), M.cope);
        const cap = new THREE.ConeGeometry(0.98, 1.5, 4); cap.rotateY(Math.PI / 4);
        b.add(cap, M.tower, new THREE.Matrix4().makeTranslation(xc, 17.9 + 0.75, zc));
      }
      b.add(boxGeo(V(-4.05, 15.6, zc - 0.8), V(4.05, 17.4, zc + 0.8), 2, true), M.tower);
      b.add(boxGeo(V(-4.3, 17.4, zc - 1.0), V(4.3, 17.9, zc + 1.0), 2, true), M.cope);
      for (const x of [-2.7, 2.7]) b.add(boxGeo(V(x - 0.22, 16.25, zc - 0.92), V(x + 0.22, 16.95, zc + 0.92), 0, true), M.iron);
      b.add(boxGeo(V(-0.07, 17.9, zc - 0.07), V(0.07, 21.4, zc + 0.07)), M.wood);
      // anchorages on the bank behind each tower
      for (const x of [-2.7, 2.7]) {
        const za = Math.sign(zc) * 37;
        b.add(boxGeo(V(x - 1.0, D0 - 0.4, za - 1.3), V(x + 1.0, D0 + 0.5, za + 1.3), 2), M.cope);
        b.add(boxGeo(V(x - 0.45, D0 + 0.5, za - 0.6), V(x + 0.45, D0 + 0.58, za + 0.6)), M.iron);
        for (const s of [-1, 1]) b.add(boxGeo(V(x + s * 0.15 - 0.045, D0 + 0.58, za - 0.22), V(x + s * 0.15 + 0.045, D0 + 1.02, za + 0.22)), M.iron);
        if (!(x < 0 && za < 0)) {
          const bolt = new THREE.CylinderGeometry(0.075, 0.075, 0.62, 10); bolt.rotateZ(Math.PI / 2);
          b.add(bolt, M.steel, new THREE.Matrix4().makeTranslation(x, D0 + 0.86, za));
          const eye = new THREE.TorusGeometry(0.17, 0.05, 8, 18); eye.rotateY(Math.PI / 2);
          b.add(eye, M.steel, new THREE.Matrix4().makeTranslation(x, D0 + 0.86, za));
        }
      }
    }
    // park swing set (frame only; the swing itself is a sprite hanging from the bar at PARK, travelling in x):
    // top bar along z, one A-frame at each end (legs spread in x, wide enough that the arc stays inside both A's
    // on screen), the seat midway between them
    // (A's at z +-2.2 with legs +-3.0: the near A is close enough to the lens that the parent and the arc stay inside it)
    for (const zz of [-2.2, 2.2]) for (const s of [-1, 1])
      b.add(beamBetween(V(PARK[0], D0 + 3.0, PARK[2] + zz), V(PARK[0] + s * 3.0, D0, PARK[2] + zz), 0.15), M.wood);
    b.add(beamBetween(V(PARK[0], D0 + 3.0, PARK[2] - 2.35), V(PARK[0], D0 + 3.0, PARK[2] + 2.35), 0.17), M.wood);
    const sandG = new THREE.CircleGeometry(3.4, 32); sandG.rotateX(-Math.PI / 2);
    b.add(sandG, M.sand, new THREE.Matrix4().makeTranslation(PARK[0], D0 + 0.012, PARK[2]));
    b.build(R);
    buildTown(R, kit, sightLines());

    // ---- potato field east of town (Kentang Parmentier): furrow strips + potato bushes in rows,
    // cypress row behind, PARIS sign at the gate; garden patch for the nobles' feast; sprouts near the
    // square houses (visible only in shot 10, the twist). Bushes hide in shot 9 (the field is looted empty).
    const fb = new Batch();
    // plowed soil with real clod/ridge texture (furrowHD: #bb935f crowns, #3b2d27 grooves) — was flat #6b4a2f
    const Mfur = lam("furrowHD", () => ({ map: furrowHD() }));
    for (let i = 0; i < 12; i++) {
      const x = FIELD[0] - 24 + i * 4.5;
      // flat quads, NOT boxes: a box's vertical side faces away from the low golden sun and renders as a
      // blue-violet stripe along every furrow (v1 frame 120; still visible with 0.04-high boxes). The ridge
      // profile lives in the texture now. +0.012 m sits above the ground but below the blob shadows (0.018).
      fb.add(quadUp(x - 1.25, x + 1.25, 48, 92, 1.25, 22, 0.012), Mfur);
    }
    fb.build(R);
    const jit = (i: number, j: number) => ((((i * 37 + j * 17) % 10) / 10) - 0.5) * 0.6;
    for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) {
      const o = kitClone(kit, "plant_bush", 0.55);
      if (!o) continue;
      o.position.set(FIELD[0] - 24 + i * 4.5 + jit(i, j), D0 + 0.1, 52 + j * 5);
      o.rotation.y = (i * 7 + j * 3) % 6;
      this.fieldBushes.push(o); R.add(o);
    }
    for (const [x, z] of [[152, 94], [164, 94], [176, 94], [188, 94], [200, 94], [144, 46], [208, 46]] as const) {
      const o = kitClone(kit, "tree_cone", 6);
      if (!o) continue;
      o.position.set(x, D0, z); R.add(o); this.labTrees.push(o); // v3: hidden — a lab has no lollipop trees (world §3.20)
    }
    // ---- field dressing (realism pass, Dec 2026): the 27 s frame was empty flat green + lollipops. Deterministic
    // jitter so every render matches. Hedgerow trees/bushes stay in shot 9 (only the potato bushes are looted).
    const dj = (n: number) => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
    // cypress row along the field's east edge (frames the S6 wide)
    for (let k = 0; k < 6; k++) {
      const o = kitClone(kit, "tree_cone", 5 + dj(k + 40) * 2.5);
      if (!o) continue;
      o.position.set(214 + dj(k + 9) * 2, D0, 50 + k * 8); o.rotation.y = dj(k + 21) * 6; R.add(o);
      this.labTrees.push(o); // v3: hidden — their tops peek over the east wall into the S2a establishing shot
    }
    // oak variety cluster north of the field (breaks the identical-lollipop row)
    for (const [nm, x, z, h] of [["tree_oak", 140, 104, 8], ["tree_detailed", 156, 108, 9], ["tree_fat", 172, 104, 7.5],
      ["tree_oak", 196, 108, 8.5], ["tree_detailed", 210, 102, 7], ["tree_oak", 228, 106, 9]] as const) {
      const o = kitClone(kit, nm as string, h as number);
      if (!o) continue;
      o.position.set(x as number, D0, z as number); o.rotation.y = dj(x as number) * 6; R.add(o);
    }
    // dense dark treeline closing the east + north horizons (Aisne photo: a solid dark tree wall at the horizon,
    // not empty pale hills) — cypress + oak alternating, tall
    for (let k = 0; k < 11; k++) {
      const o = kitClone(kit, k % 2 ? "tree_oak" : "tree_cone", (k % 2 ? 8 : 9) + dj(k + 100) * 3);
      if (!o) continue;
      o.position.set(250 + dj(k + 100) * 8, D0, 58 + k * 7); o.rotation.y = dj(k + 55) * 6; R.add(o);
    }
    for (let k = 0; k < 5; k++) {
      const o = kitClone(kit, "tree_cone", 8 + dj(k + 200) * 2);
      if (!o) continue;
      o.position.set(155 + k * 11, D0, 122 + dj(k + 77) * 3); o.rotation.y = dj(k + 31) * 6; R.add(o);
    }
    // hedgerow bushes along the fence + field corners
    for (const [nm, x, z, h] of [["plant_bushDetailed", 147, 52, 1.3], ["plant_bushLarge", 147, 70, 1.5], ["plant_bush", 147, 88, 1.2],
      ["plant_bushDetailed", 212, 50, 1.4], ["plant_bushLarge", 212, 92, 1.6], ["plant_bush", 148, 98, 1.3], ["plant_bushDetailed", 206, 100, 1.2]] as const) {
      const o = kitClone(kit, nm as string, h as number);
      if (!o) continue;
      o.position.set(x as number, D0, z as number); o.rotation.y = dj(x as number + z as number) * 6; R.add(o);
    }
    // wooden fence along the field's west + south edges (ref-kentang-490): posts every ~3.25 m, two rails
    {
      const fence = new Batch();
      const post = (x: number, z: number) => fence.add(boxGeo(V(x - 0.06, D0, z - 0.06), V(x + 0.06, D0 + 1.1, z + 0.06), 1), M.wood);
      for (let z = 48; z <= 94; z += 3.25) {
        post(149.5, z);
        if (z + 3.25 <= 94.01) for (const [y0, y1] of [[0.55, 0.67], [0.9, 1.02]] as const)
          fence.add(boxGeo(V(149.45, D0 + y0, z), V(149.55, D0 + y1, z + 3.25), 1), M.wood);
      }
      for (let x = 150; x <= 208; x += 3.25) {
        post(x, 47.5);
        if (x + 3.25 <= 208.01) for (const [y0, y1] of [[0.55, 0.67], [0.9, 1.02]] as const)
          fence.add(boxGeo(V(x, D0 + y0, 47.45), V(x + 3.25, D0 + y1, 47.55), 1), M.wood);
      }
      fence.build(R);
    }
    // farmhouse with a red roof far south-east (~11 deg off the S10 wide axis: visible at the frame edge,
    // clear of the sampled sight lines so house() keeps it)
    {
      const fhb = new Batch();
      house(fhb, 254, 143, -Math.PI / 2, 9, 8, 7, 0);
      fhb.build(R);
    }
    // nobles' garden patch at the field's west edge (shot 4): hedges + flowers
    for (const [x, z] of [[156, 54], [164, 54]] as const) {
      const o = kitClone(kit, "hedge", 0.9);
      if (!o) continue;
      o.position.set(x, D0, z); R.add(o);
    }
    for (const [nm, x, z] of [["flower_redA", 158, 58], ["flower_yellowA", 161, 59], ["flower_purpleA", 163, 57.5], ["flower_redA", 159.5, 60]] as const) {
      const o = kitClone(kit, nm as string, 0.5);
      if (!o) continue;
      o.position.set(x as number, D0, z as number); R.add(o);
    }
    // sprouted gardens near the square houses (shot 10 only)
    for (const [x, z] of [[-8, 46], [8, 47], [-12, 52], [12, 50], [6, 54], [-6, 55]] as const) {
      const o = kitClone(kit, "plant_bush", 0.45);
      if (!o) continue;
      o.position.set(x, D0, z); o.visible = false; this.sprouts.push(o); R.add(o);
    }
    // ST MARY'S sign at the field gate (faces west, toward town) — re-labelled from the Kentang PARIS sign
    const parisTex = ctex("parisSign", 700, 300, (g) => {
      g.fillStyle = "#8a5a3a"; g.fillRect(0, 0, 700, 300);
      g.fillStyle = "#f6ecd2"; g.fillRect(14, 14, 672, 272);
      g.fillStyle = "#2e2a36"; g.font = "bold 104px serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText("ST MARY'S", 350, 158);
    });
    const parisBoard = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.73),
      new THREE.MeshBasicMaterial({ map: parisTex, color: 0xe6e6e6 }));
    parisBoard.layers.set(NOINK);
    parisBoard.position.set(GATE[0], D0 + 1.9, GATE[2]); parisBoard.rotation.y = -Math.PI / 2;
    const parisBack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.79, 1.76), M.wood);
    parisBack.position.set(GATE[0] + 0.04, D0 + 1.9, GATE[2]);
    const parisPost = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.3, 0.12), M.wood);
    parisPost.position.set(GATE[0], D0 + 1.15, GATE[2]);
    R.add(parisBoard, parisBack, parisPost);
    // apothecary (mortar) sign in the square, on posts at the street side (faces -z, toward street cameras)
    const apothBoard = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.04),
      new THREE.MeshBasicMaterial({ map: ctex("apothecary", 700, 520, (g) => fxApothecary(new Pen(g))), alphaTest: 0.5, color: 0xe6e6e6 }));
    apothBoard.layers.set(NOINK);
    apothBoard.position.set(-4.5, D0 + 2.1, 52);
    apothBoard.rotation.y = Math.PI;
    const apothBack = new THREE.Mesh(new THREE.BoxGeometry(1.46, 1.1, 0.06), M.wood);
    apothBack.position.set(-4.5, D0 + 2.1, 52.04);
    for (const s of [-1, 1]) {
      const pp = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 0.12), M.wood);
      pp.position.set(-4.5 + s * 0.52, D0 + 1.1, 52); R.add(pp);
    }
    R.add(apothBoard, apothBack);
    // wooden cupboard in the square (the child's cookie jar sits on top, shot 8) — west edge of the street, under the apothecary sign
    const cup = new THREE.Mesh(boxGeo(V(-5.2, D0, 52.6), V(-4.0, D0 + 1.8, 53.1), 2), M.wood);
    cup.castShadow = true; cup.receiveShadow = true; R.add(cup);

    // ---- St Mary's lab bench 1928 (Penisilin): bench, petri dishes, bottles, back wall + window ----
    // The bench re-uses the FIELD zone; the furrow strips underneath read as worn wooden floorboards.
    // Pass-3.2 (P3/C1): meja GELAP — planksHD x warna cokelat sangat gelap
    // (#6e4a28). Map terang (L* ~68) x tint gelap -> L* ~19-21.
    // Pass-3.2b (#6): #6e4a28 -> #4a2f18 (pesanan L: meja LEBIH GELAP, gate G1 ΔE
    // meja-vs-lantai >= 20; v3.2 render = 16,1 — estimasi albedo ~45 SALAH, ΔE
    // HANYA diukur dari render). HANYA meja utama + Meja B (top/kaki/rak/
    // laci); M.wood rumah (peti, rak dinding, balok, meja lain) TAK disentuh.
    const benchM = lam("labBenchDark", () => ({ map: planksHD(), color: "#4a2f18" }));
    {
      const lb = new Batch();
      // bench top + legs + lower shelf (dark wood)
      lb.add(boxGeo(V(170, D0 + 0.92, 66), V(190, D0 + 1.04, 74), 2), benchM);
      for (const [x, z] of [[170.6, 66.6], [189.4, 66.6], [170.6, 73.4], [189.4, 73.4]] as const)
        lb.add(boxGeo(V(x - 0.09, D0, z - 0.09), V(x + 0.09, D0 + 0.92, z + 0.09), 1), benchM);
      lb.add(boxGeo(V(171, D0 + 0.3, 67), V(189, D0 + 0.42, 73), 2), benchM);
      // back wall with a window opening (bright panes = the window light), behind the bench at z 92
      lb.add(boxGeo(V(168, D0, 91.8), V(176, D0 + 6, 92.2), 2), M.wall);
      lb.add(boxGeo(V(184, D0, 91.8), V(192, D0 + 6, 92.2), 2), M.wall);
      lb.add(boxGeo(V(176, D0 + 5, 91.8), V(184, D0 + 6, 92.2), 2), M.wall);
      lb.add(boxGeo(V(176, D0, 91.8), V(184, D0 + 1.2, 92.2), 2), M.wall);
      // window frame + mullions around the opening
      lb.add(boxGeo(V(175.9, D0 + 1.1, 91.7), V(184.1, D0 + 1.25, 92.3), 1), M.wood);
      lb.add(boxGeo(V(175.9, D0 + 4.95, 91.7), V(184.1, D0 + 5.1, 92.3), 1), M.wood);
      lb.add(boxGeo(V(175.9, D0 + 1.2, 91.7), V(176.1, D0 + 5, 92.3), 1), M.wood);
      lb.add(boxGeo(V(183.9, D0 + 1.2, 91.7), V(184.1, D0 + 5, 92.3), 1), M.wood);
      lb.add(boxGeo(V(179.9, D0 + 1.2, 91.75), V(180.1, D0 + 5, 92.25), 1), M.wood);
      lb.add(boxGeo(V(176, D0 + 3.05, 91.75), V(184, D0 + 3.2, 92.25), 1), M.wood);
      lb.build(R);
      // bright window panes (unlit: the window light itself)
      // PASS-2 WORLD [6a]: the old window was a flat blue plane + 5 SQUARE skyPiece
      // cards (square yellow sun, rectangular white clouds) — replaced by ONE plane
      // with the windowSky() texture: ROUND sun + BLOB clouds + green hills, painted
      // in one canvas so nothing can read as a rectangle. z 91.88, inside the
      // opening (x 176-184, y D0+1.2-5.0), behind the mullions (z 91.75-92.25).
      // The S9a backlit dish (pale cream) now has a bright blue sky + dark green
      // hill behind it = contrast.
      const win = new THREE.Mesh(new THREE.PlaneGeometry(8, 3.8),
        new THREE.MeshBasicMaterial({ map: windowSky() }));
      win.position.set(180, D0 + 3.1, 91.88); win.rotation.y = Math.PI; win.layers.set(NOINK);
      R.add(win);
      // petri dishes on the bench: glass rim + agar + bacteria lawn; the mouldy dish has a clear zone ring
      const glassM = new THREE.MeshLambertMaterial({ color: "#dceef2", transparent: true, opacity: 0.55 });
      const agarM = new THREE.MeshLambertMaterial({ color: "#e8d9a0" });
      const lawnM = new THREE.MeshLambertMaterial({ color: "#cbb87e" });
      const moldM = new THREE.MeshLambertMaterial({ color: "#5a8a3a" });
      const mold2M = new THREE.MeshLambertMaterial({ color: "#7fae4e" });
      const clearM = new THREE.MeshBasicMaterial({ color: "#f2ecd8" });
      // PASS-2 WORLD [6d]: bright opaque glass rim ring (a dish must read as a DISH,
      // not a flat white ellipse — the rim catches the light from every angle).
      const rimM = new THREE.MeshLambertMaterial({ color: "#f4fbfd" });
      for (const x of [174, 176.2, 178.4, 180.6, 182.8, 185]) {
        const z = 70;
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.035, 24), glassM);
        rim.position.set(x, D0 + 1.06, z); R.add(rim);
        const agar = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.02, 24), agarM);
        agar.position.set(x, D0 + 1.055, z); R.add(agar);
        const lawn = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.012, 24), lawnM);
        lawn.position.set(x, D0 + 1.068, z); R.add(lawn);
        const rimRing = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.016, 8, 28), rimM);
        rimRing.rotation.x = -Math.PI / 2; rimRing.position.set(x, D0 + 1.078, z); R.add(rimRing);
        // satellite colonies on EVERY dish (not just the hero): 4 tiny green dots
        // around the lawn — a petri dish with life on it, from the S6a ECU as well.
        for (let k = 0; k < 4; k++) {
          const a = (k * 1.7 + x) % (Math.PI * 2), rr2 = 0.11 + (k % 2) * 0.05;
          const s = new THREE.Mesh(new THREE.CylinderGeometry(0.014 + (k % 3) * 0.004, 0.014 + (k % 3) * 0.004, 0.012, 10), k % 2 ? mold2M : moldM);
          s.position.set(x + Math.cos(a) * rr2, D0 + 1.072, z + Math.sin(a) * rr2); R.add(s);
        }
        if (x === 180.6) {
          const clear = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.045, 8, 24), clearM);
          clear.rotation.x = -Math.PI / 2; clear.position.set(x, D0 + 1.075, z); R.add(clear);
          const clearInner = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.006, 8, 24), clearM);
          clearInner.rotation.x = -Math.PI / 2; clearInner.position.set(x, D0 + 1.076, z); R.add(clearInner);
          for (const [dx, dz, r, mm] of [[0, 0, 0.075, moldM], [0.06, 0.04, 0.05, mold2M], [-0.05, 0.05, 0.045, mold2M]] as const) {
            const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.03, 16), mm);
            m.position.set(x + dx, D0 + 1.08, z + dz); R.add(m);
          }
          // v3 fix batch 3 (24b): speckle detail on the mould colony — the S6a ECU (f720)
          // read as flat rings + one smooth green blob (colors 9,569, worst in the video).
          // Five tiny satellite colonies speckle the agar around the main colony (like the
          // ref wheel's tread + lug nuts: small dense detail on the hero object itself).
          for (const [dx, dz, r, mm] of [[0.12, -0.08, 0.02, mold2M], [-0.11, -0.06, 0.016, moldM], [0.09, 0.1, 0.018, moldM], [-0.13, 0.09, 0.014, mold2M], [0.02, -0.13, 0.015, mold2M],
            [0.15, 0.06, 0.012, moldM], [-0.15, -0.1, 0.012, mold2M], [0.05, 0.15, 0.011, moldM]] as const) {
            const s = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.012, 10), mm);
            s.position.set(x + dx, D0 + 1.072, z + dz); R.add(s);
          }
        }
      }
      // reagent bottles + flasks on the bench back edge
      // LOOK handoff (91384b9): botCols PEKAT (saturated hue blocks). The old cold purple
      // #5a4a6a is REPLACED by saturated pink #d9367e — no purple tint returns.
      const botCols = ["#4da32a", "#2a6ad0", "#d08a10", "#d9367e", "#0a9a7a"];
      botCols.forEach((c, i) => {
        const bm = new THREE.MeshLambertMaterial({ color: c });
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.5, 12), bm);
        b.position.set(172.5 + i * 0.55, D0 + 1.3, 73.2); b.castShadow = true; R.add(b);
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.16, 10), bm);
        neck.position.set(172.5 + i * 0.55, D0 + 1.62, 73.2); R.add(neck);
      });
      for (const [x, h] of [[186.5, 0.42], [187.6, 0.55]] as const) {
        const fm = new THREE.MeshLambertMaterial({ color: "#cfe0e8", transparent: true, opacity: 0.7 });
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.16, h, 14), fm);
        cone.position.set(x, D0 + 1.04 + h / 2, 73.2); R.add(cone);
        const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.1, 12),
          new THREE.MeshLambertMaterial({ color: "#d8b45a" }));
        liq.position.set(x, D0 + 1.1, 73.2); R.add(liq);
      }
    }

    // ---- St Mary's lab interior v3 (REBUILD-V3-DESIGN §3): wooden floor, side + extended back
    // walls, shelves with ~68 bottles, Oxford bench B, microscope, desk lamp, Lysol tray,
    // test-tube rack, papers, stacked-dish tower (gag), bin, stool, sink, labels, calendar,
    // map poster, charts, clock, west/east wall notices. Density checklist §3.21.
    {
      const lab = new Batch();
      const m4 = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) =>
        new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1));
      const floorM = lam("planksHD", () => ({ map: planksHD() }));
      // Pass-3.2 (P3/C1): langit-langit PLASTER KREM, bukan papan kayu terang —
      // plasterHD #f6eeda (L* ~92, chroma rendah) vs lantai papan terang (L* ~68,
      // kuning jenuh): ΔE ~30 (ΔL* ~24 + Δb*). Balok langit-langit TETAP M.wood.
      // (benchM didefinisikan sebelum blok bench 1928 di atas — dipakai di sana
      // dan di Meja B + laci di bawah.)
      const ceilM = lam("labPlaster", () => ({ map: plasterHD() }));
      const creamM = lam("labPaper", () => ({ color: "#f2ecd8" }));
      // PASS-2 WORLD [6c]: lab glass = glassClean(), NOT windowGlass(). windowGlass
      // paints sky + clouds + rooflines + specks — on a 0.3 m flask that reads as a
      // blue-grey mottled map (S5a/S6a/S7a/S7b/S8a/S8b). Clean glass: pale gradient
      // + one soft highlight only. Still lam() two-tone: the shaded side is dimmed
      // by shade. (windowGlass stays available in paint.ts for real window glass.)
      const glassM = lam("labGlass", () => ({ map: glassClean(), transparent: true, opacity: 0.85 }));
      const binM = lam("labBin", () => ({ color: "#4a4d55" }));
      const binRimM = lam("labBinRim", () => ({ color: "#f4fbfd" })); // pass-3.1 (M5): bright bin-mouth rim
      const basinM = lam("labBasin", () => ({ color: "#3a3d47" }));
      // LOOK handoff (91384b9): botCols PEKAT (see note above; purple -> pink, brown -> amber).
      const botCols = ["#4da32a", "#2a6ad0", "#d08a10", "#d9367e", "#0a9a7a", "#a86a10"];
      const botMats = botCols.map((c, i) => lam("labBot" + i, () => ({ color: c })));
      // 1. wooden floor over the furrows: y +0.02 sits ABOVE the furrow strips (+0.012) — no z-fight
      lab.add(quadUp(154, 206, 46, 94, 26, 24, 0.02), floorM);
      // 22. CEILING (v3 fix, cacat 1): the low-angle hook (S1a, camera tilts up 7.6 deg) saw
      // 45% sky + hills over the 6 m walls — the lab is a room now. Planks, y D0+5.99
      // (1 cm below the wall tops so no coplanar z-fight). castShadow=false by default,
      // so the sun still lights the room through it.
      lab.add(quadDown(153.8, 206.2, 46, 94, 26, 24, 5.99), ceilM);
      // 22b. CEILING BEAMS (v3 fix batch 2): the bare plank ceiling read as ~48% flat
      // purple in the hook (S1a test run: edge 1.1%, lap 184). Five dark-wood beams
      // (0.35 x 0.30, hanging 0.30 below the ceiling, z 46-91 so they clear the clock
      // at z 91.7) break the expanse in S1a/S2a/S10a wides. M.wood, no shadow.
      for (const bx of [160, 170, 180, 190, 200] as const)
        lab.add(boxGeo(V(bx - 0.175, D0 + 5.69, 46), V(bx + 0.175, D0 + 5.99, 91), 2), M.wood);
      // 22c. CROSS-BEAMS (v3 fix batch 3, item 4): the z-beams alone leave long flat
      // strips between them. Three x-beams (z 55/68/80) hang 0.14 lower (y 5.55-5.85) so
      // they read as a second grid layer under the z-beams. M.wood, no shadow.
      for (const bz of [55, 68, 80] as const)
        lab.add(boxGeo(V(154, D0 + 5.55, bz - 0.175), V(206, D0 + 5.85, bz + 0.175), 2), M.wood);
      // 23. FOREGROUND DRESSING for the hook (S1a): crates + books on the floor along the
      // S1a view axis (camera (172,59) -> (182,71.5)) — the bottom 45% of the hook frame
      // was bare planks. Kept low (<=0.8 m) so no head is ever covered; crate B moved
      // east of the bin (174.5,64.5) so the two never intersect. Verified clear of the
      // S2a/S2c/S3d/S10b cameras (checkpoint).
      lab.add(boxGeo(V(174.6, D0, 62.4), V(175.6, D0 + 0.8, 63.4), 2), M.wood); // crate A, on-axis 5 m out
      lab.add(boxGeo(V(175.7, D0, 65.3), V(176.7, D0 + 0.55, 66.3), 2), M.wood); // crate B, screen-right
      lab.add(new THREE.BoxGeometry(0.5, 0.06, 0.35), creamM, m4(174.8, D0 + 0.03, 61.85, 0, 0.2, 0));
      lab.add(new THREE.BoxGeometry(0.45, 0.06, 0.32), botMats[1], m4(174.8, D0 + 0.09, 61.85, 0, -0.15, 0));
      lab.add(new THREE.BoxGeometry(0.5, 0.06, 0.35), creamM, m4(174.8, D0 + 0.15, 61.85, 0, 0.35, 0));
      lab.add(new THREE.BoxGeometry(0.45, 0.04, 0.32), creamM, m4(175.35, D0 + 0.15, 61.9, 0, 0, 0.5)); // leaning book
      // 23b. FLOOR DRESSING, south zone (v3 fix batch 3, items 3+7): the S2a establishing
      // showed ~45% bare floor planks (z 50-66) with only a crate + bin + books. Two more
      // low crates + a stool + a coiled hose (3 stacked tori — the ref's rope spool, many
      // fine lines) fill the zone. All <=0.7 m so no head is ever covered; clear of the
      // S1a/S2a/S2b/S2c/S3d sightlines (checkpoint §9: floor props sit below the bench
      // sightline from every south camera).
      lab.add(boxGeo(V(167.65, D0, 55.65), V(168.35, D0 + 0.7, 56.35), 2), M.wood); // crate C, west
      lab.add(boxGeo(V(187.7, D0, 57.7), V(188.3, D0 + 0.6, 58.3), 2), M.wood); // crate D, east
      lab.add(boxGeo(V(182.78, D0, 59.78), V(183.22, D0 + 0.45, 60.22), 2), M.wood); // stool seat
      for (const [sx, sz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]] as const)
        lab.add(boxGeo(V(183 + sx - 0.03, D0, 60 + sz - 0.03), V(183 + sx + 0.03, D0 + 0.45, 60 + sz + 0.03), 2), M.wood); // stool legs
      for (const [i, y] of [[0, 0.05], [1, 0.15], [2, 0.25]] as const) // coiled hose, 3 stacked tori
        lab.add(new THREE.TorusGeometry(0.28, 0.05, 8, 24), M.wood, m4(171, D0 + y, 59, -Math.PI / 2, 0, 0));
      // rework staging v3 (colour order): a dark red floor mat (x 176-184, z 58-62) —
      // a DARK + saturated foreground band that breaks the bare planks in S2a/S2b and
      // grounds the stool (183, 60), which sits on it. 0.025 thick, clear of the bin
      // (174.5, 64.5), the books (174.8, 61.85), crate B (175.7, 65.3) and the S2b
      // walk line (z 64.5).
      // PASS-2 WORLD [3]: darkened #6e2a22 -> #471512 — the old mat read mid-tone,
      // not a dark zone; it must pull P5 down in the S2a/S2b foreground.
      // (Verified in f150: the mat IS the dark brown band at the frame bottom-left.)
      // Pass-3.2 (P3/C3): mat merah ikut rugHD berpola (border emas + berlian,
      // 8x4 sel ~1 m), boxGeo tile 0 — satu border per mat.
      lab.add(boxGeo(V(176, D0 + 0.005, 58), V(184, D0 + 0.03, 62), 0), lam("labMatRug", () => ({ map: rugHD("#471512", "#c8a03a", "#7a2a20", 8, 4) })));
      // PASS-2 WORLD [4] runner REMOVED (f150-verify): the 16-stripe runner at z 52-58
      // is BELOW the frame bottom of every north-looking wide — S2a/S1a bottom ray
      // hits the floor at z ~59.6, S10a/S10d cameras sit at z 60/62 (runner behind
      // them) — f150 shows NO stripes at the bottom edge, geometry confirms why.
      // The visible south-floor band is z 59-66 and is filled by the mat + the two
      // big rugs (31c) + side tables (31b) instead. (Revert = restore this loop.)
      // 2. side walls + extended back wall (the lab is a room now, not a field)
      lab.add(boxGeo(V(153.8, D0, 46), V(154.2, D0 + 6, 94), 2), M.wall);
      lab.add(boxGeo(V(205.8, D0, 46), V(206.2, D0 + 6, 94), 2), M.wall);
      lab.add(boxGeo(V(156, D0, 91.8), V(168, D0 + 6, 92.2), 2), M.wall);
      lab.add(boxGeo(V(192, D0, 91.8), V(204, D0 + 6, 92.2), 2), M.wall);
      // 3. back-wall shelves (3 rows x 2 sections) with ~10 bottles + 2 flasks each
      // PASS-2 WORLD [7]: third row y 5.0 — "rak PENUH" (L 15:25); 5.0 clears the
      // growth chart (top 4.85), calendar (4.6) and map poster (4.35) below it.
      for (const [x0, x1] of [[158, 172], [188, 202]] as const) {
        for (const ry of [2.3, 3.4, 5.0]) {
          lab.add(boxGeo(V(x0, D0 + ry - 0.03, 91.15), V(x1, D0 + ry + 0.03, 91.65), 1), M.wood);
          for (let k = 0; k < 10; k++) {
            const bx = x0 + 1.2 + k * 1.29, bh = 0.35 + dj(k * 7 + ry * 13 + x0) * 0.15, br = 0.07 + dj(k * 3 + x0) * 0.02;
            lab.add(new THREE.CylinderGeometry(br, br * 1.12, bh, 10), botMats[(k + Math.round(ry)) % botMats.length],
              m4(bx, D0 + ry + 0.03 + bh / 2, 91.4));
          }
          for (const fx of [x0 + 0.4, x1 - 0.4]) {
            lab.add(new THREE.ConeGeometry(0.16, 0.4, 12), glassM, m4(fx, D0 + ry + 0.03 + 0.2, 91.4));
          }
        }
      }
      // 4. west + east wall shelves (3 rows each, bottles along z)
      // PASS-2 WORLD [7]: third row y 5.0 — clears westNotice (top 4.55) and
      // eastChart (top 4.6) below it.
      for (const wx of [154.5, 205.5] as const) {
        for (const ry of [2.3, 3.5, 5.0]) {
          lab.add(boxGeo(V(wx - 0.3, D0 + ry - 0.03, 60), V(wx + 0.3, D0 + ry + 0.03, 80), 1), M.wood);
          for (let k = 0; k < 10; k++) {
            const bz = 61 + k * 1.9, bh = 0.35 + dj(k * 5 + ry * 11 + wx) * 0.15, br = 0.07 + dj(k * 2 + wx) * 0.02;
            lab.add(new THREE.CylinderGeometry(br, br * 1.12, bh, 10), botMats[(k + Math.round(ry) + 2) % botMats.length],
              m4(wx, D0 + ry + 0.03 + bh / 2, bz));
          }
        }
      }
      // (4b) CHALKBOARD on the west wall (rework staging v3 — S10a dark zone + colour
      // order): a dark board (x 154.2-154.45, z 82-88, y D0+2.2-3.6) with white chalk
      // lines + one red line — a DARK, high-contrast mass on the far wall so the S10a
      // wide has a bright zone (window/sky) AND a dark zone. Clear of the west shelves
      // (z 60-80) and the westNotice (154.35, D0+4.2, 70).
      const chalkM = lam("labChalk", () => ({ color: "#232833" }));
      const chalkLineM = lam("labChalkLine", () => ({ color: "#f2f2f2" }));
      const chalkRedM = lam("labChalkRed", () => ({ color: "#a02318" }));
      lab.add(boxGeo(V(154.2, D0 + 2.2, 82), V(154.45, D0 + 3.6, 88), 2), chalkM);
      for (const [y, z0, z1] of [[2.6, 83, 86.5], [2.9, 83.5, 87], [3.2, 83, 85.5]] as const)
        lab.add(boxGeo(V(154.45, D0 + y, z0), V(154.48, D0 + y + 0.05, z1), 2), chalkLineM);
      lab.add(boxGeo(V(154.45, D0 + 2.45, 83), V(154.48, D0 + 2.5, 85), 2), chalkRedM);
      // (4c) RED WALL CHART above the chalkboard — placed after the redM/brassM
      // declarations in §24 below (TS2448: consts are block-scoped).
      // 5. MEJA B (Oxford bench) + flasks + beakers
      // Pass-3.2 (P3/C1): Meja B ikut benchM GELAP (sama dgn meja utama).
      lab.add(boxGeo(V(158, D0 + 0.92, 66), V(168, D0 + 1.04, 74), 2), benchM);
      for (const [x, z] of [[158.6, 66.6], [167.4, 66.6], [158.6, 73.4], [167.4, 73.4]] as const)
        lab.add(boxGeo(V(x - 0.09, D0, z - 0.09), V(x + 0.09, D0 + 0.92, z + 0.09), 1), benchM);
      lab.add(boxGeo(V(159, D0 + 0.3, 67), V(167, D0 + 0.42, 73), 2), benchM);
      // SATURATED liquids (rework staging v3 — colour order CERAH+JRENG, L 3 Des 11:55):
      // shared by the bench-B row, the bright bench bottles (12b) and the S6a props (24b).
      const brightLiq = ["#d92b1f", "#f5b81e", "#1f9d4d", "#2266ee", "#e05aa0"].map(
        (c) => new THREE.MeshLambertMaterial({ color: c }));
      // rework staging v3 (S8b "enough for D-Day"): a NEAT production row — 5 flasks
      // across the back edge (x 159/161/163/165/167, h 0.4/0.5 alternating), each with
      // a saturated liquid fill, so the quantity reads AND the colour pops. The 2
      // beakers get coloured fills too (green / blue).
      for (const [x, li] of [[159, 0], [161, 1], [163, 2], [165, 3], [167, 4]] as const) {
        const h = li % 2 ? 0.5 : 0.4;
        lab.add(new THREE.ConeGeometry(0.16, h, 14), glassM, m4(x, D0 + 1.04 + h / 2, 73.2));
        lab.add(new THREE.CylinderGeometry(0.11, 0.13, 0.1, 12), brightLiq[li], m4(x, D0 + 1.1, 73.2));
      }
      for (const [x, li] of [[161, 2], [166, 3]] as const) {
        lab.add(new THREE.CylinderGeometry(0.12, 0.12, 0.35, 12), glassM, m4(x, D0 + 1.04 + 0.175, 70.5));
        lab.add(new THREE.CylinderGeometry(0.09, 0.09, 0.12, 12), brightLiq[li], m4(x, D0 + 1.1, 70.5));
      }
      // Pass-3.2 (P3/C4): CAWAN KOTOR HERO sebagai callback di Meja B (S10) —
      // cawan yang sama dari 1928 kembali di era Oxford: kaca + agar kuning +
      // lawn + koloni mould hijau (meniru cawan hero (180.6, 70) di meja utama).
      // Di (163.3, 71.8): clear kertas (165, 71), deret labu (z 73.2), beaker
      // (161/166, 70.5) dan tumpukan cawan (160/166, 69.5).
      const heroAgarM = lam("labHeroAgar", () => ({ color: "#e8d9a0" }));
      const heroLawnM = lam("labHeroLawn", () => ({ color: "#cbb87e" }));
      const heroMoldM = lam("labHeroMold", () => ({ color: "#5a8a3a" }));
      lab.add(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 16), glassM, m4(163.3, D0 + 1.06, 71.8));
      lab.add(new THREE.CylinderGeometry(0.12, 0.12, 0.015, 16), heroAgarM, m4(163.3, D0 + 1.055, 71.8));
      lab.add(new THREE.CylinderGeometry(0.10, 0.10, 0.012, 16), heroLawnM, m4(163.3, D0 + 1.068, 71.8));
      for (const [dx, dz] of [[0.05, 0.03], [-0.04, -0.05], [0.01, 0.05]] as const)
        lab.add(new THREE.CylinderGeometry(0.016, 0.016, 0.014, 8), heroMoldM, m4(163.3 + dx, D0 + 1.072, 71.8 + dz));
      // 24. DRESSING PASS (v3 fix batch 4 — density): the fix3 verification stills prove the
      // composition fixes work, but the density is still JAUH (edge 1-5% vs 6% target, lap
      // 185-694 vs 350, colors 10-31k vs 100k full-res) — the big flat surfaces (bench top,
      // back wall, ceiling) need texture PER SURFACE (rule L Piramida: "TIDAK ADA PERMUKAAN
      // DATAR"). Every item below is low (<=0.6 m on the bench, <=2.5 m on the wall) and
      // placed away from character x-positions (179-182 Fleming, 162/164 Florey/Chain) and
      // hero props (main dish 180.6/70, hero flask 163/70.5, microscope 187/72).
      // LOOK handoff (91384b9): red/brass saturated (exact values from the handoff).
      const redM = lam("labRed", () => ({ color: "#a83a22" }));
      const brassM = lam("labBrass", () => ({ color: "#e8b020" }));
      const agar24M = lam("labAgar24", () => ({ color: "#e8d9a0" }));
      // PASS-2 WORLD [6d]: lawn + mould greens for the dressing dishes / stacks /
      // small ECU dish (defined here so (12)/(24a)/(30a) below can use them).
      const lawn24M = lam("labLawn24", () => ({ color: "#cbb87e" }));
      const mold24M = lam("labMold24", () => ({ color: "#5a8a3a" }));
      // (4c) RED WALL CHART above the chalkboard (rework staging v3 — colour gap:
      // S10a needs a BIG saturated hue block on the far wall; the chalkboard alone is
      // dark, not colourful). Red backing + gold disc + white bars, flat on the west
      // wall (x 154.22-154.32), z 83-85, y D0+3.9-5.0 — directly above the chalkboard,
      // north of the shelves (z 60-80), clear of the westNotice (z 70).
      // PASS-2 WORLD [2]: widened z 83-85 -> 82.5-85.5, y 3.9-5.0 -> 3.85-5.05,
      // disc r 0.32 -> 0.40 — the old chart was a postage stamp at wide distance.
      lab.add(boxGeo(V(154.22, D0 + 3.85, 82.5), V(154.28, D0 + 5.05, 85.5), 2), redM);
      lab.add(new THREE.CylinderGeometry(0.4, 0.4, 0.03, 24), brassM, m4(154.30, D0 + 4.55, 84, 0, 0, Math.PI / 2));
      lab.add(boxGeo(V(154.28, D0 + 4.0, 83.1), V(154.32, D0 + 4.06, 84.9), 2), chalkLineM);
      lab.add(boxGeo(V(154.28, D0 + 4.15, 83.3), V(154.32, D0 + 4.21, 84.7), 2), chalkLineM);
      // PASS-2 WORLD [3]: DARK SKIRTING at the wall bases — a dark band (P5 down) in
      // every wide looking north/west/east. 0.08 m proud of the wall face, y 0-0.28.
      // Clear of the sink counter (z <= 91.1), red cabinet (y >= 1.04), shelves (y >= 2.3).
      const skirtM = lam("labSkirt", () => ({ color: "#20140e" }));
      lab.add(boxGeo(V(156, D0, 91.7), V(204, D0 + 0.28, 91.78), 2), skirtM);
      lab.add(boxGeo(V(154.15, D0, 50), V(154.3, D0 + 0.28, 90), 2), skirtM);
      lab.add(boxGeo(V(205.7, D0, 50), V(205.85, D0 + 0.28, 90), 2), skirtM);
      // (1) two-tone back wall: a TEAL TILE band above the bench (y D0+1.2-2.0, two
      // segments either side of the window x 176-184) + a red-brown chair rail just
      // above the bench top (y D0+1.04-1.18). Pass-3.2 (P3/C2): pita krem diganti
      // tileHD teal (labTile) — ubin hijau-teal 0,25 m, nat pucat. Keduanya 0.05
      // proud of the wall face (z 91.8) — no z-fight.
      const tileM = lam("labTile", () => ({ map: tileHD() }));
      for (const [x0, x1] of [[168, 176], [184, 192]] as const) {
        lab.add(boxGeo(V(x0, D0 + 1.2, 91.7), V(x1, D0 + 2.0, 91.75), 2), tileM);
        lab.add(boxGeo(V(x0, D0 + 1.04, 91.7), V(x1, D0 + 1.18, 91.75), 2), redM);
      }
      // (2) red drawer cabinet on the back wall (x 192-202, y D0+1.04-2.2) — below
      // the east shelves (y 2.3/3.4), east of the window, above the sink counter
      // (top D0+0.9, z 89.9-91.1). 5 columns x 3 drawers + brass handles.
      // PASS-2 WORLD [2]: widened x 193-197 -> 192-202 (10 m) — the old 4 m cabinet
      // was a red postage stamp at wide distance; this is now the BIG red hue block
      // on the far wall in every north-looking wide (S2a/S2b/S10a/S10d), and its
      // dark-red mass doubles as a dark zone next to the bright window.
      lab.add(boxGeo(V(192, D0 + 1.04, 91.5), V(202, D0 + 2.2, 91.75), 2), redM);
      for (let col = 0; col < 5; col++) {
        const x0 = 192.2 + col * 1.95;
        for (const dy of [0.15, 0.55, 0.95] as const) {
          lab.add(boxGeo(V(x0, D0 + 1.04 + dy, 91.45), V(x0 + 1.75, D0 + 1.04 + dy + 0.3, 91.5), 2), M.wood);
          lab.add(boxGeo(V(x0 + 0.72, D0 + 1.04 + dy + 0.12, 91.4), V(x0 + 1.02, D0 + 1.04 + dy + 0.18, 91.45), 2), brassM);
        }
      }
      // (8) S1b background: a small bottle shelf left of the window (x 172.5, y D0+2.8) —
      // visible behind Fleming's head in the S1b CU (fov 30) + in the wides.
      lab.add(boxGeo(V(171.5, D0 + 2.77, 91.15), V(173.5, D0 + 2.83, 91.65), 1), M.wood);
      for (const [bx, bi] of [[171.8, 0], [172.5, 2], [173.2, 4]] as const)
        lab.add(new THREE.CylinderGeometry(0.07, 0.08, 0.4, 10), botMats[bi], m4(bx, D0 + 2.83 + 0.2, 91.4));
      // (12) main-bench top dressing (south half, z 68-69.5 — the north half already has the
      // microscope/lamp/tray/rack/dishes): dishes + bottles + flasks, away from Fleming
      // (179-182) and the main dish (180.6, z 70).
      for (const [x, z] of [[172.5, 68.5], [174, 69.5], [186, 69.6], [188, 69.5]] as const) {
        lab.add(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 16), glassM, m4(x, D0 + 1.06, z));
        lab.add(new THREE.CylinderGeometry(0.12, 0.12, 0.015, 16), agar24M, m4(x, D0 + 1.055, z));
        // PASS-2 WORLD [6d]: lawn + 2 satellite colonies — dressing dishes must read
        // as dishes too, not bare glass discs (S3b/S10d wides).
        lab.add(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 16), lawn24M, m4(x, D0 + 1.068, z));
        for (const [dx, dz] of [[0.05, 0.03], [-0.04, -0.05]] as const)
          lab.add(new THREE.CylinderGeometry(0.016, 0.016, 0.014, 8), mold24M, m4(x + dx, D0 + 1.072, z + dz));
      }
      for (const [x, z, bi] of [[173, 69, 2], [187, 69, 4], [175, 69.6, 1]] as const)
        lab.add(new THREE.CylinderGeometry(0.08, 0.09, 0.4, 10), botMats[bi], m4(x, D0 + 1.04 + 0.2, z));
      // (12c) RED BENCH RUNNER (rework staging v3 — colour gap: rw-1450 showed the S10a
      // bench top ~25-30% of the frame EMPTY; the runner is one BIG saturated red block
      // across the bench front, x 173-187, z 67.8-68.9, + a gold stripe. It also fills
      // the S6a ECU below the dish and reads as a red band at the bench front in the
      // south shots. Clearances: (12) dish (186,68.5) + bottle (175,68.5) MOVED north
      // to z 69.6 (they would have been buried by the runner); (7) edge items (z 67.5),
      // bright bottles (z 68.9-69.2), hero dish (z 70), label (z 70.35), S6a props
      // (z >= 69.55) all clear. NOTE: S6aAlt Fleming stands at (180.6, 68.8) — inside
      // the runner's footprint; from the top-down S6a camera his torso occludes the
      // band's middle, so it reads as the runner passing BEHIND him (no other shot
      // stages a character at z 67.8-68.9).
      lab.add(boxGeo(V(173, D0 + 1.045, 67.8), V(187, D0 + 1.09, 68.9), 2), redM);
      lab.add(boxGeo(V(173, D0 + 1.09, 68.25), V(187, D0 + 1.115, 68.45), 2), brassM);
      // (12d) GREEN BENCH BLOTTER (PASS-2 WORLD [2] hue block + [3] dark zone):
      // dark-green leather blotter under the dish row, x 173.5-186.5, z 68.9-71.3
      // (Pass-3.2 (P3/C2): diperpanjang ke selatan z 69.4 -> 68.9, menutup strip
      // kayu di antara runner (berakhir z 68.9) dan blotter; bingkai kuningan +
      // palang ikut memanjang) — top y D0+1.05; dishes/flasks sit ~7 mm into it.
      lab.add(boxGeo(V(173.5, D0 + 1.04, 68.9), V(186.5, D0 + 1.05, 71.3), 2), lam("labBlotter", () => ({ color: "#1e4a2e" })));
      for (const [x0, x1, z0, z1] of [[173.5, 186.5, 68.9, 69.0], [173.5, 186.5, 71.2, 71.3], [173.5, 173.6, 68.9, 71.3], [186.4, 186.5, 68.9, 71.3]] as const)
        lab.add(boxGeo(V(x0, D0 + 1.05, z0), V(x1, D0 + 1.065, z1), 2), brassM);
      for (const bx of [177.8, 182.2] as const)
        lab.add(boxGeo(V(bx - 0.04, D0 + 1.05, 69.0), V(bx + 0.04, D0 + 1.065, 71.2), 2), brassM);
      // Pass-3.2 (P3/C2 + C3): prop foreground BERWARNA di atas blotter (semua di
      // atas blotter top D0+1.05; clear cawan hero (180.6, 70), kartu label
      // (180.85, 70.1), kertas (181.2, 69.8), labu 24a (180.0, 69.7), cawan kecil
      // (180.3, 70.5), dropper (181.55, 69.55), vial (181.8, 69.9), botol (12b)
      // dan palang kuningan (177.8/182.2)).
      // C2: buku merah (175.5, 70.6), mug merah (177.0, 70.9), cangkir biru
      // (184.5, 70.6), pensil kuning (176.2, 69.2).
      // C3 (z 69.5-70.5): notebook merah (183.5, 70.0), segel lilin (185.2, 70.3),
      // pensil kedua (174.8, 70.2).
      const cupBlueM = lam("labCupBlue", () => ({ color: "#2266ee" }));
      const pencilM = lam("labPencil", () => ({ color: "#f5b81e" }));
      const sealM = lam("labSeal", () => ({ color: "#8a1a12" }));
      lab.add(new THREE.BoxGeometry(0.45, 0.05, 0.32), redM, m4(175.5, D0 + 1.075, 70.6, 0, 0.3, 0)); // red book
      lab.add(new THREE.BoxGeometry(0.42, 0.02, 0.29), creamM, m4(175.5, D0 + 1.11, 70.6, 0, 0.3, 0)); // its pages
      lab.add(new THREE.CylinderGeometry(0.06, 0.055, 0.12, 12), redM, m4(177.0, D0 + 1.11, 70.9)); // red mug
      lab.add(new THREE.CylinderGeometry(0.07, 0.06, 0.10, 12), cupBlueM, m4(184.5, D0 + 1.10, 70.6)); // blue cup
      lab.add(new THREE.BoxGeometry(0.025, 0.02, 0.28), pencilM, m4(176.2, D0 + 1.06, 69.2, 0, 0.6, 0)); // pencil
      lab.add(new THREE.BoxGeometry(0.36, 0.015, 0.26), redM, m4(183.5, D0 + 1.0575, 70.0, 0, 0.5, 0)); // notebook cover
      lab.add(new THREE.BoxGeometry(0.34, 0.02, 0.24), creamM, m4(183.5, D0 + 1.075, 70.0, 0, 0.5, 0)); // notebook pages
      lab.add(new THREE.CylinderGeometry(0.05, 0.05, 0.015, 16), sealM, m4(185.2, D0 + 1.0575, 70.3)); // wax seal
      lab.add(new THREE.CylinderGeometry(0.03, 0.03, 0.008, 12), sealM, m4(185.2, D0 + 1.069, 70.3)); // seal stamp
      lab.add(new THREE.BoxGeometry(0.025, 0.02, 0.28), pencilM, m4(174.8, D0 + 1.06, 70.2, 0, -0.4, 0)); // pencil 2
      for (const [x, z] of [[185.5, 69], [171.5, 69.5]] as const)
        lab.add(new THREE.ConeGeometry(0.14, 0.35, 12), glassM, m4(x, D0 + 1.04 + 0.175, z));
      // (12b) BRIGHT bottles (rework staging v3 — colour order CERAH+JRENG, L 3 Des
      // 11:55): saturated red / yellow / green / blue on the main bench south half,
      // away from Fleming (179-182) and the hero props. The muted botMats row (12)
      // stays; these four are the saturated accents (visible in S1a/S2c/S4a/S4b/S5b/
      // S9b/S10b/S10d). Positions dodge the (12) dishes (172.5/174/186/188) and bottles
      // (173/175/187) — all clearances >= 0.36 m.
      for (const [x, z, bi] of [[172.2, 68.9, 0], [175.2, 69.2, 1], [189.5, 69.2, 2], [188.2, 69.2, 3]] as const) {
        lab.add(new THREE.CylinderGeometry(0.09, 0.11, 0.45, 12), brightLiq[bi], m4(x, D0 + 1.04 + 0.225, z));
        lab.add(new THREE.CylinderGeometry(0.035, 0.05, 0.14, 10), brightLiq[bi], m4(x, D0 + 1.04 + 0.45 + 0.07, z));
      }
      // (7) bench-edge items (south edge, z 67.5, height <=0.2 m): a dish, a bottle, a tool.
      lab.add(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 16), glassM, m4(176, D0 + 1.06, 67.5));
      lab.add(new THREE.CylinderGeometry(0.07, 0.08, 0.18, 10), botMats[3], m4(185, D0 + 1.04 + 0.09, 67.5));
      lab.add(boxGeo(V(171.9, D0 + 1.04, 67.4), V(172.3, D0 + 1.14, 67.6), 2), M.iron);
      // (24a) props close to the S6a main dish (180.6, 70) — within 0.6 m, filling the gaps
      // to its neighbours (178.4 / 182.8): a small flask + papers + a small dish.
      lab.add(new THREE.ConeGeometry(0.13, 0.35, 12), glassM, m4(180.0, D0 + 1.04 + 0.175, 69.7));
      // PASS-2 WORLD: papers raised +0.015 (1.05->1.065 / 1.07->1.085) — they sit
      // ON the green blotter (top D0+1.05), not half-buried in it.
      lab.add(new THREE.BoxGeometry(0.4, 0.02, 0.3), creamM, m4(181.2, D0 + 1.065, 69.8, 0, 0.2, 0));
      lab.add(new THREE.BoxGeometry(0.35, 0.02, 0.28), creamM, m4(181.2, D0 + 1.085, 69.8, 0, -0.1, 0));
      lab.add(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 16), glassM, m4(180.3, D0 + 1.06, 70.5));
      // (24b) S6a ECU colour (rework staging v3 — the L-set S6a was the flattest still,
      // colorful 20.6): yellow agar in the small dish + red liquid in the 24a flask
      // (both inside the ECU frame: small dish (67.8%, 43.3%), flask24a (92.1%, 62.3%))
      // + a dropper with a RED bulb + a blue vial on the bench beside the dish (tool
      // context for the S6A_HAND ECU; clear of the papers (181.2, 69.8) and of the
      // S6b E1 sightline by ~0.08 m).
      lab.add(new THREE.CylinderGeometry(0.12, 0.12, 0.015, 16),
        lam("labAgarY", () => ({ color: "#f2c230" })), m4(180.3, D0 + 1.055, 70.5));
      // PASS-2 WORLD [6d]: 3 tiny green colonies on the yellow agar — the small ECU
      // dish must read as a living culture, not a yellow coin (S6a).
      for (const [dx, dz] of [[0.05, 0.02], [-0.05, 0.04], [0.01, -0.06]] as const)
        lab.add(new THREE.CylinderGeometry(0.014, 0.014, 0.014, 8), mold24M, m4(180.3 + dx, D0 + 1.068, 70.5 + dz));
      lab.add(new THREE.CylinderGeometry(0.07, 0.09, 0.08, 12), brightLiq[0], m4(180.0, D0 + 1.1, 69.7));
      lab.add(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), glassM, m4(181.55, D0 + 1.07, 69.55, 0, 0, Math.PI / 2));
      lab.add(new THREE.SphereGeometry(0.06, 12, 8), brightLiq[0], m4(181.85, D0 + 1.07, 69.55));
      lab.add(new THREE.CylinderGeometry(0.06, 0.06, 0.22, 10), glassM, m4(181.8, D0 + 1.04 + 0.11, 69.9));
      lab.add(new THREE.CylinderGeometry(0.045, 0.045, 0.12, 10), brightLiq[3], m4(181.8, D0 + 1.1, 69.9));
      // (30a) Meja B production rows (S8b "enough for D-Day"): the bench now has 2 beakers
      // (161/166, z 70.5) + a neat 5-flask row (z 73.2, coloured liquids) — add 2
      // flanking flasks (also with coloured fills: amber / red) + 2 dish stacks (3 each)
      // on the south half, away from Florey/Chain (162/164) and the hero flask (163, 70.5).
      // The stacks stay at (160/166, 69.5): moving them to 162/164 would cover the
      // characters' torsos from the SW S8b camera.
      for (const [x, h, li] of [[159.5, 0.45, 1], [167.5, 0.5, 0]] as const) {
        lab.add(new THREE.ConeGeometry(0.15, h, 12), glassM, m4(x, D0 + 1.04 + h / 2, 70.5));
        lab.add(new THREE.CylinderGeometry(0.1, 0.12, 0.1, 12), brightLiq[li], m4(x, D0 + 1.1, 70.5));
      }
      for (const [sx, sz] of [[160, 69.5], [166, 69.5]] as const) {
        for (let k = 0; k < 3; k++)
          lab.add(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 16), glassM, m4(sx, D0 + 1.06 + k * 0.035, sz));
        // PASS-2 WORLD [6d]: agar + lawn in the TOP dish of each stack — a stack of
        // bare glass discs reads as a grey smudge (S8b/S10d); a filled top dish
        // reads as a culture stack. Top dish centre y 1.13, rim top ~1.145.
        lab.add(new THREE.CylinderGeometry(0.11, 0.11, 0.015, 16), agar24M, m4(sx, D0 + 1.138, sz));
        lab.add(new THREE.CylinderGeometry(0.09, 0.09, 0.012, 16), lawn24M, m4(sx, D0 + 1.146, sz));
      }
      // 25. DRESSING PASS 2 (v3 fix batch 5 — density, high-leverage): the batch-4 dressing is
      // visible but moved the wides' edge only +2-7% — the props are small/far, while the
      // bench FRONT (25-45% of every wide) and the CEILING (25-35%) are still flat. Two big
      // moves: (a) a drawer bank on the benches' south faces (the biggest flat area in the
      // wides) — a wood grid + brass handles = many high-contrast edges; (b) 3 pendant lamps
      // hanging in the ceiling zone (warm brass shades + cords) — objects + warm color where
      // the ceiling is empty. Both are high (lamps) / low (drawers, top D0+0.90) so no head
      // or hero prop is ever covered.
      // (a) drawer banks: main bench x 172-188 (8 drawers x 2 rows) + Meja B x 159-167
      // (4 x 2 rows), south faces z 65.95-66.05, y D0+0.45-0.88. Fronts benchM
      // GELAP (Pass-3.2 (P3/C1) — laci ikut meja), handles brass.
      for (const [bx0, n] of [[172, 8], [159, 4]] as const) {
        for (let i = 0; i < n; i++) {
          for (const ry of [0.45, 0.68] as const) {
            const x0 = bx0 + i * 2.0, x1 = x0 + 1.9;
            lab.add(boxGeo(V(x0, D0 + ry, 65.95), V(x1, D0 + ry + 0.2, 66.05), 2), benchM);
            lab.add(boxGeo(V((x0 + x1) / 2 - 0.15, D0 + ry + 0.08, 65.9), V((x0 + x1) / 2 + 0.15, D0 + ry + 0.12, 65.95), 2), brassM);
          }
        }
      }
      // (b) pendant lamps: cords from the ceiling (D0+5.99) + brass shades + cream bulbs.
      // Positions dodge the ceiling beams (z-beams x 160/170/180/190/200, x-beams z 55/68/80).
      // PASS-2 WORLD [7] (perintah L 15:25 — "lampu MENYALA, bukan mati"): shades
      // lowered D0+4.45 -> D0+3.90 so the lamps sit INSIDE the wide frames (before,
      // at 4.45 they floated above the frame top); bulbs are now MeshBasicMaterial
      // #ffe6a8 (self-lit warm) + an additive halo sphere each, added via R (NOT the
      // lab batch — a glow halo must never cast a shadow). Two more pendants over
      // Meja B (165, 62) and the east strip (195, 68) so the ceiling reads full.
      const bulbM = new THREE.MeshBasicMaterial({ color: "#ffe6a8" });
      const haloM = new THREE.MeshBasicMaterial({ color: "#ffdf9e", transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false });
      for (const [lx, lz] of [[175, 65], [181, 70], [185, 60], [165, 62], [195, 68]] as const) {
        lab.add(new THREE.CylinderGeometry(0.02, 0.02, 1.74, 6), M.iron, m4(lx, D0 + 5.12, lz));
        lab.add(new THREE.ConeGeometry(0.35, 0.35, 16), brassM, m4(lx, D0 + 3.9, lz));
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), bulbM);
        bulb.position.set(lx, D0 + 3.73, lz); bulb.layers.set(NOINK); R.add(bulb);
        const halo = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 8), haloM);
        halo.position.set(lx, D0 + 3.73, lz); halo.layers.set(NOINK); R.add(halo);
      }
      // 6. MICROSCOPE (east end of the main bench): base, column, 45-deg tube, stage, eyepiece
      // Pass-3.2 (A1b, FuelTruck dipstick): tube + eyepiece TURUN 0.15 m (D0+1.6 -> D0+1.45,
      // D0+1.79 -> D0+1.64) — mata Fleming makin menempel ke eyepiece. Base + stage + kolom tetap.
      lab.add(boxGeo(V(186.75, D0 + 1.04, 72.025), V(187.25, D0 + 1.12, 72.375), 1), M.iron);
      lab.add(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 10), M.iron, m4(187, D0 + 1.35, 72.35));
      lab.add(new THREE.CylinderGeometry(0.06, 0.06, 0.55, 10), M.iron, m4(187, D0 + 1.45, 72.1, 0.785, 0, 0));
      lab.add(boxGeo(V(186.85, D0 + 1.24, 71.775), V(187.15, D0 + 1.26, 72.025), 1), M.steel);
      lab.add(new THREE.CylinderGeometry(0.04, 0.04, 0.12, 8), M.iron, m4(187, D0 + 1.64, 72.29, 0.785, 0, 0));
      // 7. DESK LAMP (west end of the main bench): base + tilted arm; warm shade is its own mesh below
      lab.add(new THREE.CylinderGeometry(0.12, 0.14, 0.06, 12), M.iron, m4(171, D0 + 1.07, 73));
      lab.add(beamBetween(V(171, D0 + 1.1, 73), V(171.3, D0 + 1.68, 72.8), 0.035), M.iron);
      // 8. LYSOL TRAY + BOTTLE (tray top D0+1.08; bottle sits on it)
      // Pass-3.2 (A3): tray + botol PINDAH ke (175.2, 69.4) — lebih dekat ke Fleming
      // (dulu (171.2, 70.3), 7.8 m di barat) agar berbagi frame dgn kepala >=8% di
      // kamera S4a diagonal barat-daya (probe_s4a.py: tray UTUH 33-92%).
      lab.add(boxGeo(V(174.6, D0 + 1.04, 69.0), V(175.8, D0 + 1.08, 69.8), 1), M.steel);
      lab.add(new THREE.CylinderGeometry(0.09, 0.11, 0.45, 12), botMats[5], m4(175.2, D0 + 1.30, 69.4));
      // 9. TEST-TUBE RACK + 6 tubes with coloured liquid
      lab.add(boxGeo(V(182.65, D0 + 1.045, 72.675), V(183.35, D0 + 1.195, 72.925), 1), M.wood);
      const liqCols = ["#e8b23a", "#7fae4e", "#6f97c6"];
      for (let k = 0; k < 6; k++) {
        const tx = 182.775 + k * 0.09;
        lab.add(new THREE.CylinderGeometry(0.035, 0.035, 0.4, 8), glassM, m4(tx, D0 + 1.35, 72.8));
        lab.add(new THREE.CylinderGeometry(0.028, 0.028, 0.08, 8),
          lam("labLiq" + (k % 3), () => ({ color: liqCols[k % 3] })), m4(tx, D0 + 1.5, 72.8));
      }
      // 10. PAPERS (thin cream sheets, yawed)
      for (const [px, pz, yaw] of [[175.5, 72.5, 0.3], [176.2, 72.9, -0.5], [184.5, 71.8, 0.9], [165, 71, -0.2]] as const)
        lab.add(new THREE.BoxGeometry(0.5, 0.01, 0.7), creamM, m4(px, D0 + 1.045, pz, 0, yaw, 0));
      // 11. STACKED-DISH TOWER (gag): 6 glass dishes, top one tilted 8 deg
      for (let k = 0; k < 6; k++) {
        const jx = (dj(k * 3 + 11) - 0.5) * 0.06;
        lab.add(new THREE.CylinderGeometry(0.27, 0.27, 0.035, 24), glassM,
          m4(189 + jx, D0 + 1.06 + k * 0.04, 72.5, 0, 0, k === 5 ? 0.14 : 0));
      }
      // 12. BIN (throw target, S3) — dark metal cylinder on the floor south of the main bench.
      // Pass-3.1 (M5): enlarged r 0.35 -> 0.40, h 0.7 -> 0.85 + a bright rim ring (binRimM
      // #f4fbfd) at the mouth so the target reads as an OPEN BIN, not a grey bucket
      // (pass-3 §6: "bin ambigu"). S2b march ends x 179.7 — clear of the bin (174.5, 64.5).
      lab.add(new THREE.CylinderGeometry(0.40, 0.37, 0.85, 16), binM, m4(174.5, D0 + 0.425, 64.5));
      lab.add(new THREE.TorusGeometry(0.40, 0.03, 8, 24), binRimM, m4(174.5, D0 + 0.85, 64.5, -Math.PI / 2, 0, 0));
      // 13. STOOL: seat + 3 legs
      lab.add(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 16), M.wood, m4(164, D0 + 0.75, 76.5));
      for (let k = 0; k < 3; k++) {
        const a = (k * 2 * Math.PI) / 3;
        lab.add(new THREE.CylinderGeometry(0.03, 0.03, 0.75, 8), M.wood, m4(164 + 0.2 * Math.cos(a), D0 + 0.375, 76.5 + 0.2 * Math.sin(a)));
      }
      // 14. SINK: counter + dark basin + faucet (base sits on the counter's back edge, z 91.0)
      lab.add(boxGeo(V(194, D0, 89.9), V(200, D0 + 0.9, 91.1), 2), M.cope);
      lab.add(boxGeo(V(196.4, D0 + 0.725, 90.15), V(197.6, D0 + 0.975, 90.85), 1), basinM);
      lab.add(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 10), M.steel, m4(197, D0 + 1.15, 91.0));
      lab.add(new THREE.CylinderGeometry(0.035, 0.035, 0.4, 10), M.steel, m4(197, D0 + 1.38, 90.85, Math.PI / 2, 0, 0));
      // 31. PASS-2 WORLD [7] — ISI RUANGAN (perintah L 15:25: "ruangnya terlalu polos
      // gak ada apa-apa nya", "jadi gk sedep di pandang"). S10a/S2a/S1a bawah frame
      // (~45% lantai kayu kosong) + strip dinding samping harus TERISI perabot nyata
      // 1928, bukan bidang warna. Semua item di bawah dicek terhadap: kamera S1a
      // (172,59)->(182,71.5), S2a (173,55)->(181,75), S2b jalan z 64.5 x 179.7-186,
      // S10a (195,60)->(180,72), S10d (175.5,62)->(180,71.5), bin (174.5,64.5),
      // tokoh (x 179-183, z 68-72) + prop hero (cawan 180.6/70, mikroskop 187/72).
      // (31a) TALL CABINETS (lemari kayu gelap) di dasar dinding barat + timur, z 84-88
      // — di bawah papan tulis (y >= 2.2), clear rak dinding (z <= 80). Pintu +
      // gagang kuningan + botol/buku di atasnya (y 2.0, tanpa rak di atas — aman).
      const darkWoodM = lam("labDarkWood", () => ({ color: "#4a2e1a" }));
      for (const [cx0, cx1] of [[154.2, 154.75], [205.45, 206]] as const) {
        lab.add(boxGeo(V(cx0, D0, 84), V(cx1, D0 + 2.0, 88), 2), darkWoodM);
        // door panels: thin slabs proud of the ROOM face (west cabinet faces +x,
        // east cabinet faces -x), two doors per cabinet + brass knob spheres.
        const face = cx0 < 160 ? cx1 : cx0, th = cx0 < 160 ? 0.03 : -0.03;
        for (const [z0, z1] of [[84.2, 85.9], [86.1, 87.8]] as const)
          lab.add(boxGeo(V(Math.min(face, face + th), D0 + 0.15, z0), V(Math.max(face, face + th), D0 + 1.85, z1), 2), M.wood);
        for (const kz of [85, 87] as const)
          lab.add(new THREE.SphereGeometry(0.035, 8, 6), brassM, m4(face, D0 + 1.0, kz));
        for (let k = 0; k < 4; k++)
          lab.add(new THREE.CylinderGeometry(0.07, 0.08, 0.38, 10), botMats[(k + 1) % botMats.length],
            m4((cx0 + cx1) / 2, D0 + 2.0 + 0.19, 84.5 + k * 0.85));
        lab.add(new THREE.BoxGeometry(0.5, 0.06, 0.35), creamM, m4((cx0 + cx1) / 2, D0 + 2.03, 87.6, 0, 0.3, 0));
        lab.add(new THREE.BoxGeometry(0.45, 0.06, 0.32), botMats[1], m4((cx0 + cx1) / 2, D0 + 2.09, 87.6, 0, -0.2, 0));
      }
      // (31b) SIDE WORK TABLES (meja kerja kecil penuh gelas) — REPOSISI pasca-f150:
      // barat (172-176, z 59-62) masuk foreground-kiri S2a+S1a; timur (187-191,
      // z 62-65) masuk band bawah S10a (x ~186-193, z 62-68). Top y 0.95 + 3 labu
      // cairan warna + 2 botol + 1 cawan (agar+lawn) + kertas. Clear: jalan S2b
      // (z 64.5, x 179.7-186), bin (174.5, 64.5), sumbu S1a (x ~173-175 di
      // z 60-63 — meja barat di sumbu tapi jauh di bawah tinggi kepala).
      // Stool/ember/buku per meja EKSPLISIT (bukan offset loop): barat — stool
      // (177.5,60.5) lantai telanjang, ember (179.5,63.5) + buku (179.5,64.5)
      // di atas karpet barat (alas +0,065); timur — stool (192.5,63.5),
      // ember (185.5,65.5), buku (192.5,65.5) di atas karpet timur.
      for (const [tx0, tz0, sx, sz, ux, uz, kx, kz] of [
        [172, 59, 177.5, 60.5, 179.5, 63.5, 179.5, 64.5],
        [187, 62, 192.5, 63.5, 185.5, 65.5, 192.5, 65.5],
      ] as const) {
        lab.add(boxGeo(V(tx0, D0 + 0.85, tz0), V(tx0 + 4, D0 + 0.95, tz0 + 3), 2), M.wood);
        for (const [lx, lz] of [[tx0 + 0.2, tz0 + 0.2], [tx0 + 3.8, tz0 + 0.2], [tx0 + 0.2, tz0 + 2.8], [tx0 + 3.8, tz0 + 2.8]] as const)
          lab.add(boxGeo(V(lx - 0.07, D0, lz - 0.07), V(lx + 0.07, D0 + 0.85, lz + 0.07), 1), M.wood);
        for (const [fx, fz, li] of [[tx0 + 0.8, tz0 + 0.7, 0], [tx0 + 2.0, tz0 + 1.0, 2], [tx0 + 3.0, tz0 + 0.6, 3]] as const) {
          lab.add(new THREE.ConeGeometry(0.15, 0.42, 12), glassM, m4(fx, D0 + 0.95 + 0.21, fz));
          lab.add(new THREE.CylinderGeometry(0.1, 0.12, 0.1, 12), brightLiq[li], m4(fx, D0 + 1.0, fz));
        }
        for (const [bx, bz, bi] of [[tx0 + 1.2, tz0 + 2.2, 1], [tx0 + 2.6, tz0 + 2.3, 4]] as const)
          lab.add(new THREE.CylinderGeometry(0.08, 0.09, 0.4, 10), botMats[bi], m4(bx, D0 + 0.95 + 0.2, bz));
        lab.add(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 16), glassM, m4(tx0 + 2.0, D0 + 0.97, tz0 + 2.0));
        lab.add(new THREE.CylinderGeometry(0.12, 0.12, 0.015, 16), agar24M, m4(tx0 + 2.0, D0 + 0.965, tz0 + 2.0));
        lab.add(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 16), lawn24M, m4(tx0 + 2.0, D0 + 0.978, tz0 + 2.0));
        lab.add(new THREE.BoxGeometry(0.5, 0.01, 0.7), creamM, m4(tx0 + 1.0, D0 + 0.955, tz0 + 1.6, 0, 0.4, 0));
        // stool beside each side table + a bucket + a floor book stack — the bucket
        // and books sit ON the big rugs (top D0+0.065), so their bases are raised.
        lab.add(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 16), M.wood, m4(sx, D0 + 0.75, sz));
        for (let k = 0; k < 3; k++) {
          const a = (k * 2 * Math.PI) / 3;
          lab.add(new THREE.CylinderGeometry(0.03, 0.03, 0.75, 8), M.wood,
            m4(sx + 0.2 * Math.cos(a), D0 + 0.375, sz + 0.2 * Math.sin(a)));
        }
        lab.add(new THREE.CylinderGeometry(0.22, 0.19, 0.35, 14), binM, m4(ux, D0 + 0.24, uz));
        lab.add(new THREE.BoxGeometry(0.5, 0.06, 0.35), creamM, m4(kx, D0 + 0.095, kz, 0, 0.2, 0));
        lab.add(new THREE.BoxGeometry(0.45, 0.06, 0.32), botMats[1], m4(kx, D0 + 0.155, kz, 0, -0.15, 0));
        lab.add(new THREE.BoxGeometry(0.5, 0.06, 0.35), creamM, m4(kx, D0 + 0.215, kz, 0, 0.35, 0));
      }
      // (31c) BIG FLOOR RUGS (karpet besar bermotif) — REPOSISI pasca-f150: barat
      // x 172-184, z 62.5-66 (melayani S2a+S1a+S10d + sliver S10a; peti A/B + bin
      // duduk di atasnya, tenggelam 6,5 cm — wajar) + timur x 184-194, z 61.5-66
      // (melayani S10a; meja timur duduk di atasnya). Karpet GELAP + bingkai
      // terang = zona gelap + hue block + tepi Sobel di lantai bawah frame.
      // Medali tengah DIHAPUS (tersembunyi di bawah perabot). Clear: jalan S2b
      // (x 179.7-186, z 64.5 — jalan melintas DI ATAS karpet, wajar).
      // Pass-3.2 (P3/C3): tekstur rugHD berpola (border + kisi berlian DALAM
      // tekstur, boxGeo tile 0 — satu border per karpet); strip border lama
      // (4 box per karpet) DIHAPUS. Barat 12x3,5 m (12x3 sel), timur 10x4,5 m
      // (10x4 sel).
      lab.add(boxGeo(V(172, D0 + 0.02, 62.5), V(184, D0 + 0.05, 66), 0),
        lam("labRugW", () => ({ map: rugHD("#1e3a24", "#c8a03a", "#4a7a52", 12, 3) })));
      lab.add(boxGeo(V(184, D0 + 0.02, 61.5), V(194, D0 + 0.05, 66), 0),
        lam("labRugE", () => ({ map: rugHD("#5a1f1a", "#d8c49a", "#8a3a30", 10, 4) })));
      // (31d) BARRELS (tong kayu + cincin besi) — REPOSISI pasca-f150: barat
      // (178, 63) di atas karpet barat (alas +0,065; melayani S2a+S1a; clear
      // jalan S2b, peti B, bin, meja barat) + timur (191, 68) di timur ujung
      // bangku (lantai telanjang, alas 0; melayani S10a; clear bangku, meja
      // timur, mikroskop, Meja C). Tak menutupi tokoh (x jauh dari 179-183).
      for (const [bx, bz, ra] of [[178, 63, 0.065], [191, 68, 0]] as const) {
        lab.add(new THREE.CylinderGeometry(0.42, 0.42, 0.95, 16), M.wood, m4(bx, D0 + 0.475 + ra, bz));
        for (const hy of [0.25, 0.7] as const)
          lab.add(new THREE.CylinderGeometry(0.43, 0.43, 0.04, 16), M.iron, m4(bx, D0 + hy + ra, bz));
      }
      // (31e) MEJA C (timur, x 188-196, z 78-82) + BANGKU SEMPIT (barat, x 154.6-158,
      // z 78-84) — REPOSISI pasca-f150: Meja C geser 6 m ke barat (melayani tepi
      // kanan S2a + S1a + sliver S10d). Bangku barat TETAP (melayani sliver kiri
      // S10a). Meja C: top + kaki + 4 labu cairan warna + 2 botol + kertas.
      // Bangku barat: top + kaki + 3 botol + kertas. Clear: sink (z >= 89.9),
      // rak (y >= 2.3).
      lab.add(boxGeo(V(188, D0 + 0.85, 78), V(196, D0 + 0.95, 82), 2), M.wood);
      for (const [lx, lz] of [[188.2, 78.2], [195.8, 78.2], [188.2, 81.8], [195.8, 81.8]] as const)
        lab.add(boxGeo(V(lx - 0.07, D0, lz - 0.07), V(lx + 0.07, D0 + 0.85, lz + 0.07), 1), M.wood);
      for (const [fx, fz, li] of [[189, 78.8, 1], [191, 79.2, 4], [193, 78.7, 0], [195, 79.4, 2]] as const) {
        lab.add(new THREE.ConeGeometry(0.15, 0.42, 12), glassM, m4(fx, D0 + 0.95 + 0.21, fz));
        lab.add(new THREE.CylinderGeometry(0.1, 0.12, 0.1, 12), brightLiq[li], m4(fx, D0 + 1.0, fz));
      }
      for (const [bx, bz, bi] of [[190, 81.2, 3], [194, 81.3, 0]] as const)
        lab.add(new THREE.CylinderGeometry(0.08, 0.09, 0.4, 10), botMats[bi], m4(bx, D0 + 0.95 + 0.2, bz));
      lab.add(new THREE.BoxGeometry(0.5, 0.01, 0.7), creamM, m4(192, D0 + 0.955, 80.2, 0, -0.3, 0));
      lab.add(boxGeo(V(154.6, D0 + 0.85, 78), V(158, D0 + 0.95, 84), 2), M.wood);
      for (const [lx, lz] of [[154.8, 78.2], [157.8, 78.2], [154.8, 83.8], [157.8, 83.8]] as const)
        lab.add(boxGeo(V(lx - 0.07, D0, lz - 0.07), V(lx + 0.07, D0 + 0.85, lz + 0.07), 1), M.wood);
      for (const [bx, bz, bi] of [[155.4, 78.8, 2], [156.6, 79.0, 0], [157.4, 78.7, 5]] as const)
        lab.add(new THREE.CylinderGeometry(0.08, 0.09, 0.4, 10), botMats[bi], m4(bx, D0 + 0.95 + 0.2, bz));
      lab.add(new THREE.BoxGeometry(0.5, 0.01, 0.7), creamM, m4(156.5, D0 + 0.955, 81, 0, 0.5, 0));
      // (31f) POTTED PLANTS (tanaman dalam pot) di dasar dinding belakang — hijau
      // hidup di kaki dinding yang kosong: barat (170, 89.5) TETAP (terlihat S10a),
      // timur (198, 89.3) — REPOSISI pasca-f150 (masuk kerucut S2a dinding
      // belakang; 0,26 m dari depan sink z 89,9).
      // Clear: sink (x 194-200, z 89.9-91.1), rak bawah (y >= 2.3), bangku (z <= 74).
      for (const [px, pz] of [[170, 89.5], [198, 89.3]] as const) {
        lab.add(new THREE.CylinderGeometry(0.22, 0.17, 0.4, 12), lam("labPot", () => ({ color: "#a8542e" })), m4(px, D0 + 0.2, pz));
        const leafM = lam("labLeaf", () => ({ color: "#2f6a2f" }));
        const leaf2M = lam("labLeaf2", () => ({ color: "#3a7a35" }));
        lab.add(new THREE.SphereGeometry(0.34, 12, 8), leafM, m4(px, D0 + 0.75, pz));
        lab.add(new THREE.SphereGeometry(0.26, 12, 8), leaf2M, m4(px - 0.22, D0 + 1.0, pz + 0.1));
        lab.add(new THREE.SphereGeometry(0.24, 12, 8), leaf2M, m4(px + 0.2, D0 + 1.05, pz - 0.08));
        lab.add(new THREE.SphereGeometry(0.18, 10, 8), leafM, m4(px, D0 + 1.3, pz));
      }
      lab.build(R);
      // 7b. warm lamp shade (unlit, glows)
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.15, 16),
        new THREE.MeshBasicMaterial({ color: "#ffd9a0" }));
      shade.position.set(171.3, D0 + 1.7, 72.8); shade.layers.set(NOINK); R.add(shade);
      // 8b/15/16/17/18/19/21. readable text objects (ctex canvas planes, facing south into the room)
      const textPlane = (name: string, w: number, h: number, cw: number, ch: number,
        draw: (g: CanvasRenderingContext2D) => void, x: number, y: number, z: number, ry = Math.PI, rx = 0) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({ map: ctex(name, cw, ch, draw), color: 0xe6e6e6 }));
        m.layers.set(NOINK); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); R.add(m);
        return m;
      };
      // Pass-3.2 (A3): label ikut botol ke (175.2, 69.4) (dulu (171.2, 70.19)).
      textPlane("lysolLabel", 0.2, 0.12, 200, 120, (g) => {
        g.fillStyle = "#f6f2e8"; g.fillRect(0, 0, 200, 120);
        g.fillStyle = "#a02318"; g.font = "bold 52px serif"; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText("LYSOL", 100, 60);
      }, 175.2, D0 + 1.30, 69.29);
      // Pass-3.1 (M3): moved (180.6, D0+1.2, 70.35) -> (180.0, D0+1.2, 68.0) — the old spot
      // sat exactly on Fleming's face in S2a/S10a (solver: label (24.6%, 53.0%) vs his eye
      // (22.8%, 49.5%)) AND inside the S6b writing CU (55%), where the wrong word
      // "PENICILLIUM" competed with the "PENICILLIN" writing card. New spot: bench's
      // south edge, in front of the characters — IN S2a (33.3%, 73.5%) + S10a (50.0%,
      // 76.6%), OUT of S6b (341.8%), S4b, S5b, S2c, S1a/S1b; S9c (29.5%, 54.7%) IN.
      // Trade-off: it no longer reads in the S6a top-down dish ECU (it stood at (50%, 44%)
      // there) — the dish + hand + pen carry S6a without it.
      // Pass-3.2b (#5): x 180.0 -> 180.45 — f1567 v3.2 kartu terpotong tepi kanan (solver:
      // label_x [69,0, 104,7]%); +0,45 m -> [36,6, 72,6]% UTUH di frame. S2a (33,3%) ->
      // ~43%, S10a (50,0%) -> ~60%, S9c (29,5%) -> ~39% — semua tetap di frame.
      textPlane("penLabel", 0.5, 0.15, 500, 150, (g) => {
        g.fillStyle = "#f6ecd2"; g.fillRect(0, 0, 500, 150);
        g.fillStyle = "#2e5a1e"; g.font = "bold 54px serif"; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText("PENICILLIUM", 250, 62);
        g.fillStyle = "#5a8a3a"; g.beginPath(); g.arc(250, 122, 14, 0, 7); g.fill();
      }, 180.45, D0 + 1.2, 68.0, Math.PI, -0.2);
      textPlane("cal1928", 0.9, 1.2, 450, 600, (g) => {
        g.fillStyle = "#f6ecd2"; g.fillRect(0, 0, 450, 600);
        g.fillStyle = "#2e2a36"; g.font = "bold 120px serif"; g.textAlign = "center";
        g.fillText("1928", 225, 150);
        g.strokeStyle = "#8a7a5a"; g.lineWidth = 3;
        for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) g.strokeRect(30 + c * 56, 210 + r * 68, 56, 68);
        g.fillStyle = "#a02318";
        for (let k = 0; k < 12; k++) { g.beginPath(); g.arc(58 + (k % 7) * 56, 244 + Math.floor(k / 7) * 68, 9, 0, 7); g.fill(); }
      }, 172, D0 + 4.0, 91.7);
      textPlane("mapPoster", 1.6, 1.1, 800, 550, (g) => {
        g.fillStyle = "#f6ecd2"; g.fillRect(0, 0, 800, 550);
        g.strokeStyle = "#8a7a5a"; g.lineWidth = 6; g.strokeRect(10, 10, 780, 530);
        g.fillStyle = "#8a6a3a";
        for (const [x, y, r] of [[200, 220, 90], [420, 180, 110], [560, 320, 80], [300, 380, 70]] as const) {
          g.beginPath(); g.ellipse(x, y, r, r * 0.7, 0.3, 0, 7); g.fill();
        }
        g.fillStyle = "#a02318";
        for (const [x, y] of [[250, 200], [430, 260], [560, 300], [330, 400]] as const) {
          g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill();
          g.fillRect(x - 2, y - 34, 4, 24);
        }
        g.fillStyle = "#2e2a36"; g.font = "bold 44px serif"; g.textAlign = "center";
        g.fillText("THE WAR — 1942", 400, 505);
        // Pass-3.2 (P3/C4): baris D-Day di kanvas poster peta (era Oxford).
        g.fillStyle = "#a02318"; g.font = "bold 40px serif";
        g.fillText("D-DAY • 6 JUNE 1944", 400, 62);
      }, 194, D0 + 3.8, 91.7);
      // Pass-3.2 (P3/C4): koran 1939 + koran D-Day TERBARING di Meja B (flat
      // textPlane, rx -π/2, ry 0 — teks terbaca tegak dari selatan; TANPA rz π:
      // rotasi z π akan membalik teks (atas teks mengarah ke selatan = terbalik
      // bagi pembaca dari selatan). Kertas di y D0+1.05, 1 cm di atas top meja.
      // 1939 di (162.3, 68.2), D-Day di (164.8, 67.9): clear tumpukan cawan
      // (160/166, 69.5), beaker (161/166, 70.5), labu 24a/30a dan kertas (165, 71).
      textPlane("news1939", 0.7, 0.5, 700, 500, (g) => {
        g.fillStyle = "#f6f2e8"; g.fillRect(0, 0, 700, 500);
        g.fillStyle = "#2e2a36"; g.font = "bold 64px Georgia, serif"; g.textAlign = "center";
        g.fillText("THE TIMES", 350, 78);
        g.strokeStyle = "#2e2a36"; g.lineWidth = 4;
        g.beginPath(); g.moveTo(40, 100); g.lineTo(660, 100); g.stroke();
        g.fillStyle = "#a02318"; g.font = "bold 44px Georgia, serif";
        g.fillText("3 SEPT 1939", 350, 158);
        g.fillStyle = "#2e2a36"; g.font = "bold 76px Georgia, serif";
        g.fillText("WAR DECLARED", 350, 250);
        g.strokeStyle = "#8a7a5a"; g.lineWidth = 2;
        for (let y = 290; y < 480; y += 22) { g.beginPath(); g.moveTo(40, y); g.lineTo(660, y); g.stroke(); }
      }, 162.3, D0 + 1.05, 68.2, 0, -Math.PI / 2);
      textPlane("newsDDay", 0.7, 0.5, 700, 500, (g) => {
        g.fillStyle = "#f6f2e8"; g.fillRect(0, 0, 700, 500);
        g.fillStyle = "#2e2a36"; g.font = "bold 64px Georgia, serif"; g.textAlign = "center";
        g.fillText("THE TIMES", 350, 78);
        g.strokeStyle = "#2e2a36"; g.lineWidth = 4;
        g.beginPath(); g.moveTo(40, 100); g.lineTo(660, 100); g.stroke();
        g.fillStyle = "#a02318"; g.font = "bold 44px Georgia, serif";
        g.fillText("6 JUNE 1944", 350, 158);
        g.fillStyle = "#2e2a36"; g.font = "bold 120px Georgia, serif";
        g.fillText("D-DAY", 350, 290);
        g.fillStyle = "#2e2a36"; g.font = "bold 34px Georgia, serif";
        g.fillText("ALLIED FORCES LAND", 350, 360);
        g.fillText("IN NORMANDY", 350, 405);
      }, 164.8, D0 + 1.05, 67.9, 0, -Math.PI / 2);
      textPlane("growthChart", 1.2, 0.9, 600, 450, (g) => {
        g.fillStyle = "#f6ecd2"; g.fillRect(0, 0, 600, 450);
        g.fillStyle = "#2e2a36"; g.font = "bold 40px serif"; g.textAlign = "center";
        g.fillText("GROWTH", 300, 50);
        g.strokeStyle = "#2e2a36"; g.lineWidth = 4;
        g.beginPath(); g.moveTo(60, 380); g.lineTo(60, 90); g.moveTo(60, 380); g.lineTo(560, 380); g.stroke();
        g.fillStyle = "#5a8a3a";
        [60, 110, 180, 260, 340].forEach((h, i) => g.fillRect(100 + i * 90, 380 - h, 56, h));
      }, 162, D0 + 4.4, 91.7);
      textPlane("westNotice", 0.9, 0.7, 450, 350, (g) => {
        g.fillStyle = "#f6ecd2"; g.fillRect(0, 0, 450, 350);
        g.fillStyle = "#2e2a36"; g.font = "bold 56px serif"; g.textAlign = "center";
        g.fillText("ST MARY'S", 225, 90); g.fillText("LABORATORY", 225, 160);
        g.strokeStyle = "#8a7a5a"; g.lineWidth = 4;
        g.beginPath(); g.moveTo(60, 210); g.lineTo(390, 210); g.moveTo(60, 250); g.lineTo(390, 250); g.moveTo(60, 290); g.lineTo(330, 290); g.stroke();
      }, 154.35, D0 + 4.2, 70, Math.PI / 2);
      textPlane("eastChart", 1.0, 0.8, 500, 400, (g) => {
        g.fillStyle = "#f6ecd2"; g.fillRect(0, 0, 500, 400);
        g.fillStyle = "#2e2a36"; g.font = "bold 38px serif"; g.textAlign = "center";
        g.fillText("CULTURES", 250, 50);
        g.fillStyle = "#5a8a3a";
        for (let k = 0; k < 12; k++) { g.beginPath(); g.arc(80 + (k % 4) * 110, 130 + Math.floor(k / 4) * 80, 26, 0, 7); g.fill(); }
      }, 205.65, D0 + 4.2, 70, -Math.PI / 2);
      // PASS-2 WORLD [7] — three more wall charts so no back/side wall reads empty:
      // ELEMENTS grid poster (back wall, between growth chart and calendar),
      // ACIDS bars (east wall, z 84 — clear of the tall cabinet below it),
      // LAB RULES notice (west wall, z 56 — clear of the west shelves z 60-80).
      textPlane("elementsPoster", 1.2, 0.9, 600, 450, (g) => {
        g.fillStyle = "#f6ecd2"; g.fillRect(0, 0, 600, 450);
        g.strokeStyle = "#8a7a5a"; g.lineWidth = 6; g.strokeRect(10, 10, 580, 430);
        g.fillStyle = "#2e2a36"; g.font = "bold 44px serif"; g.textAlign = "center";
        g.fillText("ELEMENTS", 300, 60);
        const cols = ["#d92b1f", "#f5b81e", "#1f9d4d", "#2266ee", "#e05aa0"];
        const syms = ["Fe", "Zn", "Cu", "H", "Sn", "Au", "Ag", "Pb", "Na", "Cl", "Ca", "K", "O", "N", "S", "Br", "I", "Mn", "Co", "Ni"];
        for (let r2 = 0; r2 < 4; r2++) for (let c = 0; c < 5; c++) {
          g.fillStyle = cols[(r2 + c) % 5];
          g.fillRect(52 + c * 104, 100 + r2 * 78, 84, 58);
          g.fillStyle = "#f6ecd2"; g.font = "bold 30px serif";
          g.fillText(syms[r2 * 5 + c], 94 + c * 104, 138 + r2 * 78);
        }
      }, 166, D0 + 3.9, 91.7);
      textPlane("acidsChart", 1.0, 0.8, 500, 400, (g) => {
        g.fillStyle = "#f6ecd2"; g.fillRect(0, 0, 500, 400);
        g.fillStyle = "#2e2a36"; g.font = "bold 38px serif"; g.textAlign = "center";
        g.fillText("ACIDS", 250, 50);
        const cols = ["#d92b1f", "#f5b81e", "#1f9d4d", "#2266ee", "#e05aa0"];
        [150, 210, 120, 260, 180].forEach((h, i) => {
          g.fillStyle = cols[i]; g.fillRect(70 + i * 78, 340 - h, 52, h);
        });
        g.strokeStyle = "#2e2a36"; g.lineWidth = 4;
        g.beginPath(); g.moveTo(50, 340); g.lineTo(50, 90); g.moveTo(50, 340); g.lineTo(460, 340); g.stroke();
      }, 205.65, D0 + 4.2, 84, -Math.PI / 2);
      textPlane("labRules", 0.9, 0.7, 450, 350, (g) => {
        g.fillStyle = "#f6ecd2"; g.fillRect(0, 0, 450, 350);
        g.fillStyle = "#a02318"; g.font = "bold 52px serif"; g.textAlign = "center";
        g.fillText("LAB RULES", 225, 80);
        g.fillStyle = "#2e2a36"; g.font = "bold 40px serif";
        g.fillText("NO SMOKING", 225, 160); g.fillText("WASH HANDS", 225, 220);
        g.strokeStyle = "#8a7a5a"; g.lineWidth = 4;
        g.beginPath(); g.moveTo(60, 270); g.lineTo(390, 270); g.moveTo(60, 300); g.lineTo(330, 300); g.stroke();
      }, 154.35, D0 + 4.2, 56, Math.PI / 2);
      // 19. wall clock on the window lintel (face + 2 hands)
      const clock = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24),
        new THREE.MeshBasicMaterial({ map: ctex("clockFace", 256, 256, (g) => {
          g.fillStyle = "#f6f2e8"; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
          g.strokeStyle = "#2e2a36"; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.stroke();
          g.fillStyle = "#2e2a36";
          for (let k = 0; k < 12; k++) {
            const a = (k * Math.PI) / 6;
            g.beginPath(); g.arc(128 + 100 * Math.sin(a), 128 - 100 * Math.cos(a), 7, 0, 7); g.fill();
          }
        }), color: 0xe6e6e6 }));
      clock.layers.set(NOINK); clock.position.set(180, D0 + 5.5, 91.7); clock.rotation.y = Math.PI; R.add(clock);
      for (const [len, ang] of [[0.2, 0.5], [0.26, -1.2]] as const) {
        const hg = new THREE.BoxGeometry(0.025, len, 0.01); hg.translate(0, len / 2 - 0.03, 0);
        const hand = new THREE.Mesh(hg, new THREE.MeshBasicMaterial({ color: "#2e2a36" }));
        hand.layers.set(NOINK); hand.position.set(180, D0 + 5.5, 91.68); hand.rotation.z = ang; R.add(hand);
      }
    }

    // water: its own mesh so the ripples can drift
    // river: depression-angle gradient + sparse marks (textures.md 5.2 #4), sun visibility captured for the bridge shadow
    const wNear = waterNear(), wFar = waterFar();
    for (const t of [wNear, wFar]) { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 16; t.needsUpdate = true; }
    this.WU = {
      wNearC: { value: new THREE.Color() }, wMidC: { value: new THREE.Color() }, wFarC: { value: new THREE.Color() },
      wCrest: { value: new THREE.Color() }, wTrough: { value: new THREE.Color() }, wGlint: { value: new THREE.Color() },
      wShade: { value: new THREE.Vector3(0.5, 0.56, 0.72) }, wNearTex: { value: wNear }, wFarTex: { value: wFar }, wTime: { value: 0 },
    };
    const waterM = new THREE.MeshLambertMaterial({ color: 0xffffff });
    waterM.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.WU);
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWP;")
        .replace("#include <project_vertex>", "#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", WATER_DECL)
        .replace("#include <map_fragment>", WATER_COL)
        .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
        .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n  reflectedLight.directDiffuse = diffuseColor.rgb * mix(wShade, vec3(1.0), sunVis);\n  reflectedLight.indirectDiffuse = vec3(0.0);");
    };
    waterM.customProgramCacheKey = () => "river1";
    const wm = new THREE.Mesh(quadUp(-900, 900, -30, 30, 1, 1, -D0), waterM);
    wm.receiveShadow = true;
    R.add(wm);

    // ---- bridge (dynamic) ----
    this.deckTop = new THREE.BufferGeometry();
    this.deckTop.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NZ * 2 * 3), 3));
    this.deckTop.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(NZ * 2 * 3), 3));
    this.deckTop.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(ZS.flatMap((z) => [0, z / 2, 2.5, z / 2])), 2));
    const ti: number[] = [];
    for (let j = 0; j < NZ - 1; j++) { const a = j * 2, c = j * 2 + 1, d = (j + 1) * 2, e = (j + 1) * 2 + 1; ti.push(a, d, e, a, e, c); }
    this.deckTop.setIndex(ti);
    this.deckSide = new THREE.BufferGeometry();
    this.deckSide.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NZ * 6 * 3), 3));
    const sn: number[] = [], su: number[] = [], si: number[] = [];
    ZS.forEach((z) => { sn.push(-1, 0, 0, -1, 0, 0, 1, 0, 0, 1, 0, 0, 0, -1, 0, 0, -1, 0); su.push(z / 3, 0, z / 3, 0.3, z / 3, 0, z / 3, 0.3, z / 3, 0, z / 3, 1.2); });
    for (let j = 0; j < NZ - 1; j++) {
      const A = (k: number) => j * 6 + k, B = (k: number) => (j + 1) * 6 + k;
      si.push(A(0), A(1), B(1), A(0), B(1), B(0), A(2), B(2), B(3), A(2), B(3), A(3), A(4), A(5), B(5), A(4), B(5), B(4));
    }
    this.deckSide.setAttribute("normal", new THREE.Float32BufferAttribute(sn, 3));
    this.deckSide.setAttribute("uv", new THREE.Float32BufferAttribute(su, 2));
    this.deckSide.setIndex(si);
    const deckM = lam("planksHD", () => ({ map: planksHD() })), sideM = lam("deckSide", () => ({ map: beamHD() }));
    for (const mm of [deckM, sideM]) if (mm.map) { mm.map.anisotropy = 16; mm.map.needsUpdate = true; }
    for (const [g, m] of [[this.deckTop, deckM], [this.deckSide, sideM]] as const) {
      const mesh = new THREE.Mesh(g, m); mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false; R.add(mesh);
    }
    const inst = (g: THREE.BufferGeometry, m: THREE.Material, n: number) => {
      const im = new THREE.InstancedMesh(g, m, n); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; R.add(im); return im;
    };
    this.posts = inst(new THREE.BoxGeometry(0.11, 1.12, 0.11).translate(0, 0.56, 0), M.wood, POSTS.length * 2);
    this.ribs = inst(new THREE.BoxGeometry(5.7, 0.26, 0.24), M.wood, POSTS.length);
    const chainM = twoTone(lam("chainHD", () => ({ map: rep(chainHD(), 1, 1), side: THREE.DoubleSide })) as THREE.MeshLambertMaterial, 0.15);
    chainM.color.set("#8c847c"); // dark iron: darker, warm-greyed multiplier on the painted links
    this.hangers = inst(new THREE.CylinderGeometry(0.035, 0.035, 1, 5).translate(0, 0.5, 0), M.iron, HANG.length * 2);
    const pen = new THREE.BufferGeometry();
    pen.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -0.17, 0, 0, 0.17, 0, -0.42, 0], 3));
    pen.computeVertexNormals();
    this.bunting = inst(pen, lam("pennant", () => ({ side: THREE.DoubleSide })), FLAGS.length * 2);
    const cols = ["#d23b3b", "#f3d35a", "#3f6fb5", "#f7f1e1", "#2f8a4f"].map((c) => new THREE.Color(c));
    for (let i = 0; i < FLAGS.length * 2; i++) this.bunting.setColorAt(i, cols[i % 5]);
    for (const [w, h] of [[0.1, 0.1], [0.07, 0.07], [0.1, 0.1], [0.07, 0.07]]) { const s = new Strand(NZ, w, h, M.wood, 3); this.rails.push(s); R.add(s.mesh); }
    for (let i = 0; i < 2; i++) { const s = new Strand(CZ.length, 0.14, 0.3, chainM, 2); this.chains.push(s); R.add(s.mesh); }
    for (let i = 0; i < 4; i++) { const s = new Strand(18, 0.14, 0.3, chainM, 2); this.stays.push(s); R.add(s.mesh); }
    const half = new THREE.CylinderGeometry(0.075, 0.075, 0.31, 10); half.rotateZ(Math.PI / 2);
    this.boltA = new THREE.Mesh(half, M.steel); this.boltB = new THREE.Mesh(half, M.steel);
    const eyeG = new THREE.TorusGeometry(0.17, 0.05, 8, 18); eyeG.rotateY(Math.PI / 2);
    this.eye = new THREE.Mesh(eyeG, M.steel);
    for (const m of [this.boltA, this.boltB, this.eye]) { m.castShadow = true; R.add(m); }
    const flagM = lam("flagM", () => ({ map: flagTex(), side: THREE.DoubleSide }));
    for (const zc of [-27, 27]) {
      const f = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.0, 12, 1), flagM);
      f.position.set(0, 20.75, zc); f.castShadow = true; f.frustumCulled = false;
      this.flags.push(f); R.add(f);
    }
    // chimney smoke
    const smokeT = smokeTex();
    for (const [top, n] of [[[-22, D0 + 30.6, -77], 7], [[-80, D0 + 24.6, 93], 6]] as const)
      for (let k = 0; k < n; k++) {
        const mat = new THREE.MeshLambertMaterial({ map: smokeT, transparent: true, depthWrite: false });
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
        m.layers.set(NOINK);
        this.smoke.push({ m, mat, top: top as unknown as V3, k: k / n }); R.add(m);
      }
    // the new rule's sign (shots 14-15)
    // unlit painted face: lit by the side sun it went grey-blue and the pictogram could not be read
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.04), new THREE.MeshBasicMaterial({ map: ctex("sign", 700, 520, (g) => fxSign(new Pen(g))), alphaTest: 0.5, color: 0xe6e6e6 }));
    board.layers.set(NOINK);
    board.position.set(SIGN_AT[0], D0 + 1.62, SIGN_AT[2] - 0.04); board.rotation.y = Math.PI;
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.46, 1.1, 0.06), M.wood); back.position.set(SIGN_AT[0], D0 + 1.62, SIGN_AT[2] + 0.0);
    this.sign.add(board, back);
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.15, 0.12), M.wood); p.position.set(SIGN_AT[0] + s * 0.52, D0 + 1.07, SIGN_AT[2] + 0.07); this.sign.add(p); }
    this.sign.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
    R.add(this.sign);
    this.swing = new Actor(R, swingGeo);
    // the CAM agent's near framing objects: built once, never passed through the sight-line filter, toggled per frame
    for (const fg of FOREGROUND) {
      const o = kitClone(kit, fg.kit, fg.s ?? 1);
      if (!o) continue;
      o.position.set(...fg.pos); o.rotation.y = fg.yaw ?? 0; o.visible = false;
      this.fgs.push({ o, a: fg.a, b: fg.b }); R.add(o);
    }
  }

  /** camera-relative sun, frozen per shot: the shot's mean view direction turned by az toward screen right, lifted by el */
  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const ss = s as ShotDef & { sunAz?: number; sunEl?: number };
    const az = THREE.MathUtils.degToRad(ss.sunAz ?? SUN_SHOT[id]?.az ?? L.az), el = THREE.MathUtils.degToRad(ss.sunEl ?? SUN_SHOT[id]?.el ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az); // screen right = (-fz, fx)
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], tau = s.tau(t), b = bridgeState(id, t), L = LIGHTS[s.light];
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK); // sky, clouds, smoke and sun sprites live on the no-ink layer but are still rendered
    // ---- light rig (lighting.md 9.4): camera-relative sun frozen per shot, two-tone uniforms, shadow fit ----
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    if (s.light === "golden") Rr = Math.max(Rr, 30); // el 7: 2 m cards throw ~16 m shadows, houses much longer
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.fill.intensity = 0; // not used by the two-tone shading
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[s.light].bounce); TONE.uSat.value = LOOK[s.light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog (colour = horizon colour, linear fogNear -> fogFar), sun disc + halo, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light === "golden";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.visible = s.light !== "night";
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
    }
    // ---- river colours (on-screen targets, tone-map-inverted) ----
    const W = this.WU, wc = K.water;
    untone(wc.near, W.wNearC.value); untone(wc.mid, W.wMidC.value); untone(wc.far, W.wFarC.value);
    untone(wc.crest, W.wCrest.value); untone(wc.trough, W.wTrough.value); untone(wc.glint, W.wGlint.value);
    W.wShade.value.set(...wc.shade); W.wTime.value = t;
    // ---- foreground framing objects: inside their frames AND their own shot (so a crossfade layer never shows them) ----
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    // ---- bridge ----
    this.poseBridge(b, t, tau, id);
    this.sign.visible = id >= 14;
    // potato field: bushes vanish in shot 9 (looted empty), sprouts appear only in shot 10 (the twist)
    // (Penisilin: the potato bushes + sprouts are hidden for every shot — this is a lab, not a field; see update())
    // Penisilin: no potato rows / sprouted gardens in the lab — hidden in every shot
    for (const o of this.fieldBushes) o.visible = false;
    for (const o of this.sprouts) o.visible = false;
    // v3: no trees inside (or peeking into) the lab zone, in any shot (world §3.20)
    for (const o of this.labTrees) o.visible = false;
    for (const sm of this.smoke) {
      const u = (t * 0.11 + sm.k) % 1, sz = 3 + u * 9;
      sm.m.position.set(sm.top[0] - u * 18, sm.top[1] + u * 13 + u * u * 4, sm.top[2] + u * 3);
      sm.m.scale.set(sz, sz, 1); sm.m.quaternion.copy(cam.quaternion);
      sm.mat.opacity = 0.85 * (1 - u) ** 1.2;
    }
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, b, { pos: cam.position, right });
    if (id === 8) {
      snapFx(tau, BOLT, st); splashFx(tau, st);
      if (tau > 33.1 && tau < SNAP) creakFx(t, [[BOLT[0] + 0.3, BOLT[1] + 0.14, BOLT[2] - 0.12], [BOLT[0] - 0.32, BOLT[1] + 0.08, BOLT[2] - 0.12]], st, 0.3);
    }
    if (id === 7 && t > 28.9) {
      const F = front(tau);
      creakFx(t, [3, 5.5, 8].map((dz) => [-2.7, chainY(F + dz, b) + 0.35, F + dz] as V3), st);
    }
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = s.light === "golden" ? "#ffcf9e" : "#ffffff";
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (p.geo !== "swing" && !this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = p.geo === "swing" ? this.swing : this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      if (a.mat.emissiveMap) a.mat.emissive.set(tint); // legacy emissive card until the CHAR agent's cardShade lands
      a.mesh.castShadow = p.geo === "swing" ? true : L.actorShadow; // day: soft contact blobs instead (CHAR agent)
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    if (!used.includes(this.swing)) this.swing.mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e = this.fx(fi++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p.rot ?? 0); }
      e.mesh.scale.set(p.w, p.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    return focus;
  }

  private poseBridge(b: BridgeState, t: number, tau: number, id: number) {
    const dy = ZS.map((z) => deckY(z, b));
    const top = this.deckTop.attributes.position.array as Float32Array, tn = this.deckTop.attributes.normal.array as Float32Array;
    const side = this.deckSide.attributes.position.array as Float32Array;
    for (let j = 0; j < NZ; j++) {
      const z = ZS[j], y = dy[j], slope = (dy[Math.min(NZ - 1, j + 1)] - dy[Math.max(0, j - 1)]) / ((Math.min(NZ - 1, j + 1) - Math.max(0, j - 1)) * 0.5);
      const nl = Math.hypot(1, slope);
      top.set([-2.5, y, z, 2.5, y, z], j * 6);
      tn.set([0, 1 / nl, -slope / nl, 0, 1 / nl, -slope / nl], j * 6);
      side.set([-2.5, y, z, -2.5, y - 0.45, z, 2.5, y, z, 2.5, y - 0.45, z, -2.5, y - 0.45, z, 2.5, y - 0.45, z], j * 18);
    }
    this.deckTop.attributes.position.needsUpdate = true; this.deckTop.attributes.normal.needsUpdate = true;
    this.deckSide.attributes.position.needsUpdate = true;
    const q = new THREE.Quaternion(), one = V(1, 1, 1), pos = V(0, 0, 0), scl = V(1, 1, 1);
    POSTS.forEach((z, k) => {
      const y = deckY(z, b);
      for (const [i, x] of [[0, -2.42], [1, 2.42]] as const) this.posts.setMatrixAt(k * 2 + i, this.m4.compose(pos.set(x, y, z), q, one));
      this.ribs.setMatrixAt(k, this.m4.compose(pos.set(0, y - 0.58, z), q, one));
    });
    this.posts.instanceMatrix.needsUpdate = true; this.ribs.instanceMatrix.needsUpdate = true;
    [[-2.42, 1.08], [-2.42, 0.6], [2.42, 1.08], [2.42, 0.6]].forEach(([x, h], i) => this.rails[i].set(ZS.map((z, j) => V(x, dy[j] + h, z))));
    [-2.7, 2.7].forEach((x, i) => this.chains[i].set(CZ.map((z) => V(x, chainY(z, b), z))));
    HANG.forEach((z, k) => {
      const base = deckY(z, b), up = Math.max(0.01, chainY(z, b) - base);
      for (const [i, x] of [[0, -2.62], [1, 2.62]] as const) this.hangers.setMatrixAt(k * 2 + i, this.m4.compose(pos.set(x, base, z), q, scl.set(1, up, 1)));
    });
    this.hangers.instanceMatrix.needsUpdate = true;
    // no pennants where the intact chain hangs below 3.3 m over the planks (mid-span): from the side cameras they
    // cover the shakos. Decided on the intact catenary so none pop in or out while the chain falls.
    FLAGS.forEach((z, k) => {
      const s = catY(z) - D0 > 3.3 ? 1 : 0;
      for (const [i, x] of [[0, -2.78], [1, 2.78]] as const) this.bunting.setMatrixAt(k * 2 + i, this.m4.compose(pos.set(x, chainY(z, b) - 0.1, z), q, scl.set(s, s, s)));
    });
    this.bunting.instanceMatrix.needsUpdate = true;
    // backstays: far pair intact; near pair drapes over the wall when the end drops; near-left one snaps first
    const sag = (a: THREE.Vector3, e: THREE.Vector3, n: number, dip: number) =>
      Array.from({ length: n }, (_, i) => { const u = i / (n - 1); return a.clone().lerp(e, u).add(V(0, -dip * 4 * u * (1 - u), 0)); });
    const drape = (a: THREE.Vector3, x: number, e: THREE.Vector3, n: number) => {
      const w = V(x, D0 + 0.12, -30.1), h = Math.floor(n / 2);
      return Array.from({ length: n }, (_, i) => {
        if (i < h) { const u = i / h; return V(a.x + (w.x - a.x) * u, a.y + (w.y - a.y) * u * u, a.z + (w.z - a.z) * u); }
        const u = (i - h) / (n - 1 - h);
        return V(w.x + (e.x - w.x) * u, D0 + 0.12 + (e.y - D0 - 0.12) * u ** 3, w.z + (e.z - w.z) * u);
      });
    };
    const blend = (a: THREE.Vector3[], c: THREE.Vector3[], k: number) => a.map((p, i) => p.clone().lerp(c[i], k));
    const n = 18, kd = smooth(b.drop);
    this.stays[2].set(sag(V(-2.7, TOP, 27), V(-2.7, D0 + 0.86, 37), n, 0.5));
    this.stays[3].set(sag(V(2.7, TOP, 27), V(2.7, D0 + 0.86, 37), n, 0.5));
    const endR = V(2.7, D0 + 0.86, -37);
    this.stays[1].set(blend(sag(V(2.7, TOP, -27), endR, n, 0.5), drape(V(2.7, chainY(-27, b), -27), 2.7, endR, n), kd));
    const jerk = id === 8 && b.snap === 0 ? 0.06 * b.bounce : 0; // the bolt jerks with every footfall before it goes
    const e = V(...snapEnd(b.snap)).add(V(0, 0.24 + 0.4 * jerk, jerk));
    const whip = sag(V(-2.7, TOP, -27), e, n, b.snap > 0 ? 0.25 + 0.6 * Math.sin(Math.min(1, b.snap) * Math.PI) : 0.5);
    const fallenEnd = e.clone().lerp(V(-3.3, D0 + 0.12, -33.2), kd);
    this.stays[0].set(blend(whip, drape(V(-2.7, chainY(-27, b), -27), -2.9, fallenEnd, n), kd));
    this.eye.position.copy(b.drop > 0 ? fallenEnd : e);
    // the bolt: whole until it snaps, then two halves fly off and land on the bank
    const ts = id === 15 || b.snap === 0 ? -1 : Math.max(0, (id >= 9 ? 9 : tau - SNAP));
    if (ts < 0) {
      this.boltA.position.set(BOLT[0] - 0.155, BOLT[1] + 0.4 * jerk, BOLT[2] + jerk); this.boltB.position.set(BOLT[0] + 0.155, BOLT[1] + 0.4 * jerk, BOLT[2] + jerk);
      this.boltA.rotation.set(0, 0, 0); this.boltB.rotation.set(0, 0, 0);
      this.eye.position.copy(e);
    } else {
      for (const [m, vx, vy, vz, sp] of [[this.boltA, -2.4, 4.4, 1.1, 17], [this.boltB, 2.1, 3.7, -0.9, -14]] as const) {
        const tl = Math.min(ts, (vy + Math.sqrt(vy * vy + 2 * 9.8 * (BOLT[1] - D0 - 0.08))) / 9.8);
        m.position.set(BOLT[0] + vx * tl + (vx > 0 ? 0.155 : -0.155), BOLT[1] + vy * tl - 4.9 * tl * tl, BOLT[2] + vz * tl);
        m.rotation.set(sp * tl * 0.4, sp * tl, 0);
      }
    }
    // tower flags waving
    for (const fl of this.flags) {
      const p = fl.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) {
        const u = (i % 13) / 12, y = i < 13 ? 0.5 : -0.5;
        p.setXYZ(i, -u * 1.7, y + 0.05 * u * Math.sin(t * 4 - u * 3), 0.24 * u * Math.sin(t * 5.5 - u * 5 + fl.position.z));
      }
      p.needsUpdate = true;
    }
  }
}

const WATER_DECL = `#include <common>
varying vec3 vWP;
uniform vec3 wNearC, wMidC, wFarC, wCrest, wTrough, wGlint, wShade;
uniform sampler2D wNearTex, wFarTex;
uniform float wTime;`;
const WATER_COL = `
  vec3 wV = vWP - cameraPosition;
  float wd = length(wV);
  float wDep = asin(clamp(-wV.y / wd, 0.0, 1.0));       // depression angle of the view ray
  float wf = 1.0 - smoothstep(0.0, 0.42, wDep);         // 1 at the horizon .. 0 at 24 deg down
  vec3 wc = mix(mix(wNearC, wMidC, smoothstep(0.0, 0.55, wf)), wFarC, smoothstep(0.55, 1.0, wf));
  vec2 wp = vWP.xz + vec2(0.35 * wTime, 0.0);           // slow river along +x
  vec4 mk = mix(texture2D(wNearTex, wp / 8.0), texture2D(wFarTex, wp / 40.0 + 0.37), smoothstep(25.0, 90.0, wd));
  wc = mix(wc, wTrough, mk.g * 0.6);
  wc = mix(wc, wCrest, mk.r * 0.7);
  wc = mix(wc, wGlint, mk.b * (0.3 + 0.5 * wf));
  diffuseColor.rgb = wc;`;

const swingGeo = (() => { const g = new THREE.PlaneGeometry(700 * SU_SWING, 2300 * SU_SWING); g.translate(0, -(1150 - 20) * SU_SWING, 0); return g; })();
/** horizontal quad facing up at height D0 + dy covering x0..x1, z0..z1 (z0 < z1) */
function quadUp(x0: number, x1: number, z0: number, z1: number, u: number, v: number, dy = 0) {
  const y = D0 + dy, g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}
/** downward-facing quad (ceiling): same footprint/UV convention as quadUp, winding
 *  reversed so the geometric normal is (0,-1,0) — visible from below, invisible from above. */
function quadDown(x0: number, x1: number, z0: number, z1: number, u: number, v: number, dy = 0) {
  const y = D0 + dy, g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z0, x1, y, z1, x0, y, z1], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}
/** embankment wall from the river bed to the bank top at z, facing +z (dir 1) or -z (dir -1) */
function wallQuad(x0: number, x1: number, z: number, dir: number) {
  const g = new THREE.BufferGeometry(), y0 = -0.6, y1 = D0;
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y0, z, x1, y0, z, x1, y1, z, x0, y0, z, x1, y1, z, x0, y1, z], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(Array(6).fill([0, 0, dir]).flat(), 3));
  const u = Math.abs(x1 - x0) / 4, v = (y1 - y0) / 4;
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}
