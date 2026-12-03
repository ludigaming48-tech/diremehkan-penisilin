// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, swingKid, soldier, townsfolk, OFFICER, KID, PARENT, PARMENTIER, FARMER, GUARD, NOBLE,
  FLEMING, FLOREY, CHAIN,
  fxNote, fxBurst, fxSplash, fxStars, fxCreak, fxRing, fxBlob, fxShadow, fxContact, fxPlank, fxDrum,
  fxCoin, fxCrown, fxPotato, fxSack, fxPig, fxPetri, fxFlask, fxPuff,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, FILES, ROW_GAP, COUNT, PARK, FIELD, GATE, SQUARE, SHOTS, SNAP, DROP0, DROP1, DROP_H, V3, front, marchPhase, stomp, deckY, dropW, dropU, shapeZ,
  smooth, clamp01, dishArc, BridgeState, S6A_HAND, TWIST_BURST,
} from "./story";
import { LIGHTS } from "./lights";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
export const SU_SWING = 2.3 / 1830; // swing canvas: rope of 1830 units = 2.3 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
/** world roots that hold actors (to find the scene's sun when world.ts does not pass it) */
const ROOTS = new Set<THREE.Object3D>();

/** lit flat character: cardShade() material, receives shadows (dims to the bright floor only), casts its silhouette
 *  when world.ts says so (golden). Drawn after the contact blobs (renderOrder 1). */
export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    // rim width is in output pixels: tell the card shader the render height (1920 = 1080 x 1920 frame)
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
/** unlit effect card: hard cut-out (ink drawings), soft see-through (dust, mist) or a multiply ground blob */
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      // no mipmaps: at grazing views the mip chain averages the blob with its white surround and it fades out
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    }
    else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "swing"; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
/** sun = world direction TOWARD the sun (optional: when absent the scene's shadow-casting light is used) */
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const SOLDIER = [0, 1, 2, 3].map((v) => soldier(v));
const BARE = [0, 1, 2, 3].map((v) => soldier(v, { hat: null }));
const FOLK = [0, 1, 2, 3, 4, 5].map((v) => townsfolk(v));
const vOf = (i: number) => (i * 7 + (i >> 2)) % 4;
/** head-shape seed: 7 shapes, so marching soldiers in step still share canvases */
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
/** drawing resolution by distance: [canvas w, h, scale from the 600 x 1000 design]; sized for the 1440 x 2560 final */
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.66, 0.53, -0.53).normalize(); // el ~32 deg, matches LIGHTS day el (long shadows, photo-like)
const tmp = new THREE.Vector3();
let LNAME: "day" | "golden" | "night" = "day";
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
/** the sun of the world that is calling: the attached root whose sun target sits on this camera's view axis */
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r);
    if (!s) continue;
    const d = tmp.copy(s.target.position).sub(cam.pos), e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
/** canvas angle the sun comes FROM on an upright card facing the camera, in 45-degree steps (small texture cache) */
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

/** front / side view and mirroring for someone at (x, z) walking along (dx, dz); fs = foreshortening of the walk */
const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { side: c < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

// ---------------- life: blinks and reaction timing ----------------
/** reference expression and action changes land 0-3 f before the word onset */
const LEAD = 2 / FPS;
/** eyelid 0 open .. 1 shut. Reference: gaps 0.5-2.3 s, 4-frame blink half / shut / shut / half, plus a blink across
 *  every expression swap (the shut frames hide the swap) */
const LID = [0.5, 1, 1, 0.5];
const SWAPS: Record<number, number[]> = {}; // Penisilin: no scripted expression swaps (blinks are random only)
const lidAt = (t: number, i: number, swaps: number[] = []) => {
  const f = Math.round(t * FPS);
  for (const ts of swaps) { const k = f - Math.round((ts - LEAD) * FPS) + 1; if (k >= 0 && k < 4) return LID[k]; }
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13)); // next blink 0.5-2.3 s later
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
/** one character drawing in the 600 x 1000 design space, sized by distance, lit from the scene's sun */
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`,
    draw: (p) => (view.side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)),
    size: [w, h, k],
  };
};

/** ground shadow under a standing / sitting card (review rounds 2-4), multiply, blue-violet: a TIGHT contact pool right under
 *  the feet (~.5 on screen at the core) so nobody floats, plus by day (cards cast no real shadow) a lighter soft tail
 *  stretched AWAY from the sun, length ~1.6 m / tan(sun elevation), capped. Golden: world.ts casts real card shadows. */
const CONTACT: Record<"day" | "golden" | "night", [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33], night: [0.12, 0.13, 0.25] };
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h; // feet at v = .2 of the card
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c,
      w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc,
    w: 0.62 * sc, h: 0.48 * sc, flat: true, rot }); // was 0.52 x 0.40: contact pool too small to ground the feet (bridge element-100)
};

// ---------------- crowd by shot ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };

const exprMarch = (id: number, t: number, i: number, tau: number): { expr: Expr; look: number } => {
  const lau = i % 3 === 0, whi = i % 5 === 1, L = LEAD;
  switch (id) {
    case 1: return { expr: lau ? "laugh" : whi ? "whistle" : "grin", look: 0 };
    case 2: case 3: return { expr: i % 4 === 3 ? "smile_closed" : i % 2 ? "neutral" : "stern", look: 0 };
    case 4: return t < 16.17 - L ? { expr: i % 2 ? "neutral" : "stern", look: 0 } : t < 17.3 - L ? { expr: lau ? "shock" : "nervous", look: 0 } : { expr: "neutral", look: 0 };
    case 5: return { expr: t < 19.48 - L ? "neutral" : t < 20.6 - L ? "grin" : i % 2 ? "laugh" : "grin", look: 0 };
    case 6: return { expr: (i === 2 && t > 21.9 - L) || (t > 23.7 - L && i % 4 === 1) ? "whistle" : t > 23.7 - L && lau ? "laugh" : "grin", look: 0 };
    case 7: return t < 29.4 - L ? { expr: lau ? "laugh" : "grin", look: 0 } : t < 30.6 - L ? { expr: i % 2 ? "nervous" : "grin", look: -1 } : { expr: "nervous", look: 0 };
    case 8: return { expr: tau < SNAP - L ? "nervous" : "shock", look: tau < SNAP + 0.6 ? -1 : 0 };
    default: return { expr: whi ? "whistle" : "grin", look: 0 };
  }
};

/** the marching column (shots 1-8, 13) */
const column = (id: number, t: number, b: BridgeState, cam: CamInfo, out: Stage) => {
  const s = SHOTS[id - 1], tau = s.tau(t);
  const stopT = SNAP + 0.3, walkT = id === 8 ? Math.min(tau, stopT) : tau;
  const F = front(walkT), ph = marchPhase(walkT), st = stomp(tau);
  const falling = id === 8 && tau >= DROP0;
  for (let i = 0; i < COUNT; i++) {
    const row = i >> 2, x0 = FILES[i & 3] + (hh(i) - 0.5) * 0.08, z = F + row * ROW_GAP + (hh(i, 2) - 0.5) * 0.1;
    let x = x0, y = Math.abs(z) <= 30 ? deckY(z, b) : D0;
    const who: Who = { i, o: SOLDIER[vOf(i)], okey: `s${vOf(i)}` };
    let { expr, look } = exprMarch(id, t, i, tau);
    let mode: "march" | "stand" | "fall" | "sit" = id === 8 && tau >= SNAP + 0.25 ? "stand" : "march";
    let tilt = 0;
    if (falling) {
      // the soldiers lag the falling deck a little (cartoon hang time), then sit in the water
      const lagY = D0 + b.bounce * shapeZ(z) - dropU(tau - 0.13) * DROP_H * dropW(z);
      const air = Math.max(0, lagY - y);
      y += air;
      const u = clamp01((tau - DROP0) / (DROP1 - DROP0));
      x = x0 + (hh(i, 3) - 0.5) * 0.7 * u;
      mode = tau < DROP1 + 0.13 ? "fall" : "sit";
      tilt = mode === "fall" ? (hh(i, 4) - 0.5) * 50 * u : 0;
      if (mode === "sit") expr = i % 3 ? "dazed" : "shock";
    }
    const view = viewOf(cam, x, z, 0, -1);
    const blink = expr !== "whistle" ? lidAt(t, i, SWAPS[id]) : 0;
    const fo: FrontOpts = { phase: mode === "march" ? ph : 0, expr, mode, look, blink, lift: 60 * st, tilt };
    // side views: the stance foot keeps pace with the column (0.8 m steps at 2 steps/s), foreshortened by the view
    const so: SideOpts = { phase: mode === "march" ? ph : 0, expr, mode: mode === "march" ? "march" : "stand", blink, stomp: st, stride: view.fs };
    out.places.push(person(cam, who, x, y, z, mode === "fall" || mode === "sit" ? { side: false, mirror: false } : view, fo, so));
    if (mode === "march" || mode === "stand") blob(out, x, y, z);
    // whistled notes drift up from whistlers near the lens
    if (expr === "whistle" && (id === 6 || id === 1 || id === 13) && cam.pos.distanceTo(tmp.set(x, y, z)) < 16) {
      for (let n = 0; n < 4; n++) {
        const age = ((t - 21.9 + n * 0.42 + hh(i, 5)) % 1.68) / 1.68;
        const pop = Math.min(1, age * 7) * (age > 0.82 ? (1 - age) / 0.18 : 1);
        if (pop <= 0.02) continue;
        const kind = (n + i) % 2, side = 0.16 + 0.32 * age + 0.05 * Math.sin(age * 9 + n);
        out.fx.push({ key: `note${kind}`, cw: 220, ch: 260, draw: (p) => fxNote(p, kind), x: x + cam.right.x * side, y: y + 1.5 + 0.85 * age, z: z + cam.right.z * side - 0.1,
          w: 0.17 * pop, h: 0.2 * pop, rot: 0.3 * Math.sin(age * 6 + n) });
      }
    }
  }
};

const sitters = (cam: CamInfo, t: number, out: Stage, spots: [number, number, number][], exprs: (i: number) => Expr, stars: (i: number) => boolean, water: boolean) => {
  spots.forEach(([x, y, z], i) => {
    const bare = i % 3 === 1;
    const v = vOf(i + 3), who: Who = { i, o: bare ? BARE[v] : SOLDIER[v], okey: `${bare ? "b" : "s"}${v}` };
    const expr = exprs(i), bob = water ? 0.03 * Math.sin(t * 2.2 + i) : 0;
    out.places.push(person(cam, who, x, y + bob, z, { side: false, mirror: false }, { mode: "sit", expr, blink: lidAt(t, i), look: 0 }, {}));
    if (stars(i)) {
      const u = (t * 0.9 + hh(i)) % 1;
      out.fx.push({ key: `stars${q(u, 30)}`, cw: 420, ch: 210, draw: (p) => fxStars(p, q(u, 30)), x, y: y + bob + 1.3, z, w: 0.75, h: 0.375 });
    }
    if (water) {
      const u = ((t + hh(i, 7) * 2) % 2.2) / 2.2;
      out.fx.push({ key: `ring${q(u, 30)}`, cw: 600, ch: 600, draw: (p) => fxRing(p, q(u, 30)), x, y: 0.03, z, w: 2.0, h: 2.0, flat: true });
      // darker water right where the body meets the surface (only the front arc shows below the card)
      out.fx.push({ key: `blob|contact|${WATERLINE}`, cw: 128, ch: 128, draw: (p) => fxContact(p, WATERLINE), x, y: 0.034 + bob * 0.3, z, w: 0.7, h: 0.5, flat: true });
      if (bare) out.fx.push({ key: "shako", cw: 200, ch: 200, draw: shakoAlone, x: x + 0.55 + 0.3 * hh(i, 8), y: 0.12 + 0.03 * Math.sin(t * 2 + i), z: z - 0.3, w: 0.42, h: 0.42, rot: -0.5 + hh(i, 6) });
    } else {
      out.fx.push({ key: "puddle", cw: 300, ch: 150, draw: puddle, x, y: D0 + 0.02, z: z - 0.05, w: 1.5, h: 0.75, flat: true });
      blob(out, x, y, z, 1.05, 0.8);
    }
  });
};
const WATERLINE = hexOf([0.3, 0.36, 0.52], 1);
/** flotsam in the near water of the river shots (9-10), so the bottom of the frame is not empty: hats, planks, a drum.
 *  World positions 2.5-5 m in front of both river cameras (z -27 / -25.4 looking +z); half under the surface, bobbing. */
const FLOAT: { kind: "shako" | "plank" | "drum"; x: number; z: number; s: number; r: number }[] = [
  // round-4 river cameras sit at z -24.6 / -24.2: the two nearest pieces were 0.7-1.5 m from the lens (cut-off blobs)
  { kind: "shako", x: -0.25, z: -22.5, s: 0.46, r: 0.6 }, // (drum removed: cut by the frame edge it read as a blob)
  { kind: "shako", x: 0.95, z: -24.6, s: 0.42, r: 0.25 }, // (near plank removed: cut by the frame edge)
];
const flotsam = (t: number, out: Stage) =>
  FLOAT.forEach((f, i) => {
    const bob = 0.03 * Math.sin(t * 1.9 + i * 1.7), r = f.r + 0.08 * Math.sin(t * 1.3 + i);
    const [cw, ch, draw, ar] = f.kind === "shako" ? [200, 200, shakoAlone, 1] as const : f.kind === "plank" ? [320, 110, fxPlank, 110 / 320] as const : [260, 240, fxDrum, 240 / 260] as const;
    const w = f.s, h = f.s * ar;
    out.fx.push({ key: f.kind, cw, ch, draw, x: f.x, y: 0.28 * h + bob, z: f.z, w, h, rot: r });
    out.fx.push({ key: `ring${q(((t * 0.45 + i * 0.3) % 1), 30)}`, cw: 600, ch: 600, draw: (p) => fxRing(p, q(((t * 0.45 + i * 0.3) % 1), 30)), x: f.x, y: 0.03, z: f.z, w: 1.1 * f.s + 0.5, h: 1.1 * f.s + 0.5, flat: true });
  });
const shakoAlone = (p: Pen) => {
  p.poly([[42, 160], [158, 160], [166, 50], [34, 50]], "#3a3d47", 8);
  p.ell(100, 158, 60, 10, "#16171b", 7, 0, 180);
  p.ell(100, 96, 14, 12, "#c9ccd2", 6);
  p.ell(100, 36, 14, 14, "#2b7a4b", 6);
};
const puddle = (p: Pen) => { p.ell(150, 75, 140, 58, "#6f97c6", 0); p.ell(120, 62, 60, 16, "#a9c9ea", 0); };

/** the extras hold still and only cheer on cue: "pride of the whole town", "like a crowd of tourists" */
const CHEER: [number, number][] = [[8.01 - LEAD, 9.45], [65.96 - LEAD, 67.5]];
const townsfolkAt = (cam: CamInfo, t: number, out: Stage) => {
  const spots: [number, number][] = [];
  for (let i = 0; i < 26; i++) {
    const bank = i < 13 ? -1 : 1, k = i % 13, sx = k % 2 ? 1 : -1;
    spots.push([sx * (5.2 + (k >> 1) * 1.7 + hh(i) * 0.6), bank * (31.6 + hh(i, 2) * 3.2)]);
  }
  const on = CHEER.some(([a, b]) => t >= a && t < b);
  spots.forEach(([x, z], i) => {
    const kid = i % 5 === 2, o = kid ? KID : FOLK[i % 6], hop = kid && on ? Math.max(0, Math.sin(t * 7 + i)) * 0.18 : 0;
    const who: Who = { i: i + 200, o, okey: kid ? "kid" : `f${i % 6}` };
    const expr: Expr = (["smile", "grin", "laugh", "smile_closed"] as Expr[])[i % 4];
    const fo: FrontOpts = { mode: "stand", expr, wave: i % 3 === 2 || !on ? undefined : q(Math.sin(t * 9 + i * 1.3), 30), blink: lidAt(t, i + 40) };
    out.places.push(person(cam, who, x, D0 + hop, z, { side: false, mirror: false }, fo, {}, kid ? 0.72 : 1));
    blob(out, x, D0, z, kid ? 0.72 : 1, hop > 0 ? 0.6 : 1);
  });
};

/** soldiers strolling out of step across the rebuilt bridge (shot 15): own pace kept (sound), poses on ones */
const tourists = (cam: CamInfo, t: number, out: Stage) => {
  const t0 = 62.08;
  for (let i = 0; i < 24; i++) {
    const sp = 0.55 + hh(i) * 0.5, z = -4 + (i / 24) * 28 + hh(i, 2) * 1.5 - sp * (t - t0), x = (hh(i, 3) - 0.5) * 4.0;
    const bare = i % 5 === 2, v = vOf(i), who: Who = { i, o: bare ? BARE[v] : SOLDIER[v], okey: `${bare ? "b" : "s"}${v}` };
    const prop = i % 7 === 3 ? "icecream" : bare ? "shako" : null;
    const lick = prop === "icecream" && (t * 0.7 + hh(i, 4)) % 1 < 0.45;
    const expr: Expr = lick ? "lick" : (["smile", "smile_closed", "grin", "smile"] as Expr[])[i % 4];
    const phase = q(((t - t0) * sp / 1.4 + hh(i, 5)) % 1, 120); // cadence sp/1.4 Hz unchanged = 0.7 m per step
    const look = Math.round(Math.sin(t * 0.8 + i * 1.7) * 1.2);
    const fo: FrontOpts = { mode: "stroll", phase, expr, look: Math.max(-1, Math.min(1, look)), prop, blink: lidAt(t, i) };
    const view = viewOf(cam, x, z, 0, -1);
    const so: SideOpts = { mode: "march", phase, expr, stomp: 0.55, stride: 0.875 * view.fs };
    out.places.push(person(cam, who, x, D0, z, view, fo, so));
    blob(out, x, D0, z);
  }
};

// officer hammering the new rule onto a sign at the bridge end (shot 14)
export const HITS = [59.79, 60.33, 61.69];
export const SIGN_AT: V3 = [2.25, D0, -30.9];
/** 0 = hammer up, 1 = struck. Reference action timing: 4 f wind-up, held ~7 f at the top, a 1-frame strike on the word */
const hammerK = (t: number) => {
  let k = 1;
  for (const th of HITS) {
    const n = (t - th) * FPS; // frames to contact
    if (n >= -11 && n < -7) k = Math.min(k, 1 - smooth((n + 11) / 4));
    else if (n >= -7 && n < 0) k = 0;
  }
  return k;
};
const officer = (cam: CamInfo, t: number, out: Stage) => {
  const fo: FrontOpts = { mode: "stand", expr: "stern", prop: ["hammer", q(hammerK(t), 30)], blink: lidAt(t, 99), facing: 1 };
  out.places.push(person(cam, { i: 99, o: OFFICER, okey: "off" }, 3.35, D0, -31.55, { side: false, mirror: false }, fo, {}));
  blob(out, 3.35, D0, -31.55, 1.1);
  for (const th of HITS) if (t >= th && t < th + 5 / FPS) {
    const u = (t - th) / (5 / FPS);
    out.fx.push({ key: `burst${q(u, 30)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 30)), x: 2.95, y: D0 + 1.55, z: -31.0, w: 0.9, h: 0.9 });
  }
};

// swing in the park (shot 12): pushes land at the back end of every swing, the arc grows
export const SWING_T = 1.55, PUSH0 = 48.79;
const pushes = [0, 1, 2, 3].map((k) => PUSH0 + k * SWING_T);
export const swingAmp = (t: number) => 6 + pushes.reduce((a, tp) => a + 11 * smooth((t - tp) / 0.3), 0);
export const swingAngle = (t: number) => -((swingAmp(t) * Math.PI) / 180) * Math.cos((2 * Math.PI * (t - PUSH0)) / SWING_T);
/** the swing kid's back (seat + ~.12 m, ~8 cm behind the rope) in world space when the swing is at angle th */
const kidBack = (th: number): [number, number] => {
  const lx = -0.083, ly = -2.174; // local to the swing card (pivot at the origin), card yawed by PI
  return [PARK[0] - (lx * Math.cos(th) - ly * Math.sin(th)), PARK[1] + 2.88 + lx * Math.sin(th) + ly * Math.cos(th)];
};
/** where the parent stands for push k: hands reach the kid's back at the back of the arc with the arms ~ straight */
const pushSpot = (k: number) => {
  const A = (swingAmp(pushes[k]) * Math.PI) / 180, [bx, by] = kidBack(-A);
  const cy = 975 - (by - D0) / SU, dy = cy - 515, dx = Math.sqrt(Math.max(120 * 120, 222 * 222 - dy * dy));
  return { px: bx + (53 + dx) * SU, hand: [300 + 53 + dx, cy] as [number, number] };
};
const park = (cam: CamInfo, t: number, out: Stage) => {
  const th = swingAngle(t), vel = Math.sin((2 * Math.PI * (t - PUSH0)) / SWING_T);
  const A = (swingAmp(t) * Math.PI) / 180, kick = q(0.35 + 0.55 * vel, 40);
  const expr: Expr = A < 0.35 ? "smile" : A < 0.6 ? "grin" : "laugh";
  const light = light2D(cam, true), lid = lidAt(t, 78);
  out.places.push({ key: `swing|${kick}|${expr}|${q(light)}|${lid}`, geo: "swing", x: PARK[0], y: PARK[1] + 2.88, z: PARK[2], yaw: Math.PI, roll: th,
    draw: (p) => swingKid(p, KID, kick, expr, light, lid), size: [490, 1610, 0.7] });
  const push = Math.max(0, ...pushes.map((tp) => 1 - Math.abs(t - tp + 0.05) / 0.32));
  // stand at this push's spot; step back to the next spot between pushes (the arc grows after every push)
  let k = 0;
  while (k < pushes.length - 1 && t > pushes[k] + 0.35) k++;
  const cur = pushSpot(k), prev = pushSpot(Math.max(0, k - 1));
  const step = k > 0 ? smooth((t - (pushes[k - 1] + 0.35)) / (SWING_T - 0.7)) : 1;
  const px = prev.px + (cur.px - prev.px) * step, pz = PARK[2] + 0.1;
  const so: SideOpts = { mode: "push", pose: q(push, 40), expr: push > 0.3 ? "grin" : "smile", blink: lidAt(t, 77), hand: cur.hand };
  out.places.push({ ...person(cam, { i: 77, o: PARENT, okey: "parent" }, px, D0, pz, { side: true, mirror: true }, {}, so), mirror: false, yaw: Math.PI });
  blob(out, px, D0, pz);
};

/** a small pink potato flower (for the noblewoman's hair) on a 200 x 200 canvas */
const flowerDraw = (p: Pen) => {
  for (let i = 0; i < 5; i++) {
    const a = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    p.ell(100 + 34 * Math.cos(a), 100 + 34 * Math.sin(a), 26, 26, "#f2a0c8", 5);
  }
  p.dot(100, 100, 16, "#f2c230");
};
/** a cookie jar on a 300 x 300 canvas: glass jar + lid + cookies */
const jarDraw = (p: Pen) => {
  p.poly([[80, 260], [80, 120], [220, 120], [220, 260]], "#cfe8fa", 8);
  p.poly([[70, 100], [230, 100], [230, 128], [70, 128]], "#8a5a34", 8);
  p.ell(120, 200, 26, 26, "#c98d4a", 6); p.ell(175, 215, 24, 24, "#c98d4a", 6);
  p.dot(114, 194, 4, "#4a3020"); p.dot(128, 206, 4, "#4a3020"); p.dot(170, 210, 4, "#4a3020");
};

/** a standing character helper: front view, timed expression */
const stand = (cam: CamInfo, t: number, out: Stage, who: Who, x: number, z: number, expr: Expr, scale = 1, y = D0) => {
  out.places.push(person(cam, who, x, y, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, who.i) }, {}, scale));
  blob(out, x, y, z, scale);
};
/** a marching guard walking +z into the field */
const guardMarch = (cam: CamInfo, t: number, out: Stage, i: number, x: number, z: number, expr: Expr) => {
  const ph = q(((t * 2 + i * 0.13) % 1), 120);
  const view = viewOf(cam, x, z, 0, 1);
  const who: Who = { i: 300 + i, o: GUARD, okey: "guard" };
  const fo: FrontOpts = { mode: "march", phase: ph, expr, blink: lidAt(t, 300 + i), lift: 60 };
  const so: SideOpts = { mode: "march", phase: ph, expr, stomp: 1, stride: view.fs };
  out.places.push(person(cam, who, x, D0, z, view, fo, so));
  blob(out, x, D0, z);
};

/** everything with a face in shot `id` at time t — Kentang Parmentier (10 scenes, STUDY-KENTANG.md §4).
 *  Times below are VO seconds from audio/words.json. */
/** everything with a face in shot `id` at time t — Penisilin v3 (REBUILD-V3-DESIGN §5).
 *  Times below are VO seconds from audio/words.json v2 (Edge ArdiNeural, Whisper small);
 *  frame boundaries are f/30. Expressions land LEAD (2 f) before the word they answer.
 *  Characters stand behind the lab bench (z ~71.5) like behind a counter; the mouldy dish is the
 *  3D dish at x 180.6 on the bench (world.ts) — fxPetri is only used for a dish HELD UP in the air. */
export const stage = (id: number, t: number, b: BridgeState, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  const FLEM: Who = { i: 1, o: FLEMING, okey: "flem" };
  const FLOR: Who = { i: 2, o: FLOREY, okey: "florey" };
  const CHN: Who = { i: 3, o: CHAIN, okey: "chain" };
  const PRYCE: Who = { i: 4, o: townsfolk(1), okey: "f1" };
  const COL1: Who = { i: 5, o: townsfolk(2), okey: "f2" };
  const COL2: Who = { i: 6, o: townsfolk(4), okey: "f4" };
  const L = LEAD;
  /** place one character: front view by default, side view when view.side (mirror flips it) */
  const place = (who: Who, x: number, z: number, fo: FrontOpts, so: SideOpts = {}, view: { side: boolean; mirror: boolean } = { side: false, mirror: false }, scale = 1) => {
    const blink = lidAt(t, who.i);
    out.places.push(person(cam, who, x, D0, z, view, { ...fo, blink: fo.blink ?? blink }, { ...so, blink: so.blink ?? blink }, scale));
    blob(out, x, D0, z, scale);
  };
  const petri = (x: number, y: number, z: number, w: number, soft = false, key = "petri", flat = false) =>
    out.fx.push({ key, cw: 300, ch: 300, draw: fxPetri, x, y, z, w, h: w, soft, flat });
  const burst = (key: string, x: number, y: number, z: number, w: number, u: number) =>
    out.fx.push({ key: `${key}${q(u, 30)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 30)), x, y, z, w, h: w });
  if (id === 1) { // HOOK: Fleming lifts the dish (wave = raised arm), Pryce laughs; cut to face CU, nervous
    if (t < 55 / 30) {
      place(FLEM, 179, 71.5, { mode: "stand", expr: "stern", wave: 1 });
      place(PRYCE, 181.6, 72, { mode: "stand", expr: "laugh" });
      // v3 fix batch 3 (rumus #11, checkpoint §9): the dish sits ON the raised hand.
      // Hand (toon.ts:539, SU=0.00216): char + cam.right*0.37, y D0+1.43 (NOT D0+2.1
      // as fix batch 1 assumed — the old D0+2.45 floated the dish 1.02 m above the hand).
      // Dish centre = hand + radius (w/2): y = D0+1.43+0.40 = D0+1.83 for w0.8.
      petri(179 + cam.right.x * 0.37, D0 + 1.83, 71.5 + cam.right.z * 0.37, 0.8);
    } else {
      place(FLEM, 180, 71.5, { mode: "stand", expr: "nervous", headTilt: 6 });
      place(PRYCE, 181.6, 72, { mode: "stand", expr: "laugh" });
      // v3 fix: NO dish in S1b — pure face CU (a dish cannot fit a 2 m CU without covering the face).
    }
  } else if (id === 2) { // 1928: Fleming walks in (f200-284, east -> west across the frame), lifts the dish on "mendapati"
    const lift = t >= 289 / 30 - L;
    if (t < 200 / 30) {
      // PASS-2 [8] (B8c): idle PINDAH ke bawah jendela — FLEM (183->180.5, 71.5),
      // PRYCE (182->179, 72). Kamera S2a baru lurus dari selatan (179.75, 64);
      // di posisi lama tokoh berjarak ~20 deg dr sumbu jendela & tak muat berdua
      // di fov 36. Di posisi baru solver: FLEM 10.3% (21%), PRYCE 9.7% (77%),
      // jendela utuh 7-88%. Cut f200 menyembunyikan lompatan ke march start
      // (186, 64.5); PRYCE kembali ke (182, 72) utk S2b/S2c (di sana dia di luar
      // frame — posisinya tak berpengaruh).
      place(FLEM, 180.5, 71.5, { mode: "stand", expr: "neutral" });
    } else if (t < 284 / 30) {
      const u = smooth((t - 200 / 30) / (84 / 30));
      // rework staging v3 (§9 solver, CAND-A): march 186 -> 179.7 IN FRONT of the bench
      // (z 64.5, not 71.5) — a character standing at z 71.5 is INSIDE the bench footprint,
      // so the sightline to his feet passes through the top slab / lower shelf and the
      // legs can never be seen from any camera (the old solver's 2D-only check missed
      // this). At z 64.5 the crossing reads 0.1% (f200) -> 23.1% (f240) -> 85.8% (f280)
      // with knees + feet visible throughout. The S2a->S2b CUT (f200) and S2b->S2c CUT
      // (f284) hide the z jumps. Clear of the bin (174.5, 64.5), crate B, stool, hose.
      const x = 186 - 6.3 * u;
      const ph = q((((t - 200 / 30) * 2) % 1 + 1) % 1, 120);
      const view = viewOf(cam, x, 64.5, -1, 0);
      place(FLEM, x, 64.5, { mode: "march", phase: ph, expr: "neutral" },
        { mode: "march", phase: ph, stride: 0.78 * view.fs }, view);
    } else {
      place(FLEM, 179.7, 71.5, { mode: "stand", expr: lift ? (t < 320 / 30 ? "shock" : "grin") : "neutral", wave: lift ? 1 : undefined });
    }
    // PASS-2 [8]: PRYCE di (179, 72) HANYA selama S2a (idle di bawah jendela);
    // utk S2b/S2c kembali ke (182, 72) seperti semula.
    place(PRYCE, t < 200 / 30 ? 179 : 182, 72, { mode: "stand", expr: "neutral" });
    // v3 fix batch 3 (rumus #11): dish on the raised hand (hand = char + cam.right*0.37,
    // y D0+1.43; dish centre = hand + w/2 = D0+1.68 for w0.5). The old D0+2.45 floated it
    // 1.02 m above the hand (S2c f300: dish (73.5%, 35.5%) vs hand (74.6%, 52.6%)).
    if (lift) petri(179.7 + cam.right.x * 0.37, D0 + 1.68, 71.5 + cam.right.z * 0.37, 0.5);
  } else if (id === 3) { // EJEKAN: colleagues laugh, Fleming stands his ground; COL1 throws the dish in the bin
    if (t < 394 / 30) { // S3a: side 3/4, Fleming in profile facing screen-right, colleagues laughing
      place(FLEM, 179, 71.5, { mode: "stand", expr: "stern" }, { mode: "stand", expr: "stern" }, { side: true, mirror: false });
      place(COL1, 176.8, 72, { mode: "stand", expr: "laugh", headTilt: -8 });
      place(COL2, 181.2, 72, { mode: "stand", expr: "laugh" });
    } else if (t < 414 / 30) { // S3b: COL1 winds up and throws (push 0->1, hands to [170,200])
      const pose = smooth((t - 394 / 30) / (20 / 30));
      place(FLEM, 179, 71.5, { mode: "stand", expr: "stern" });
      // v3 fix batch 3 (15): hand target [170, 500] -> [170, 200] — the old target put the
      // hand at waist height (D0+1.03), 0.92 m below the dish, so the wind-up never touched
      // it (S3b f404: VERIFIKASI GAGAL). [170, 200] raises the hand up-forward (~D0+1.57,
      // 0.52 m forward) — a throw wind-up, not a waist push.
      place(COL1, 176.8, 72, { mode: "stand", expr: "laugh" },
        { mode: "push", pose, hand: [170, 200] }, { side: true, mirror: true });
      place(COL2, 181.2, 72, { mode: "stand", expr: "laugh" });
      // v3 fix batch 3 (15): the dish TRACKS the push hand (it is IN the hand throughout
      // the wind-up). Hand world pos from the kit's push geometry (toon.ts, side view):
      //   pose 0: hand canvas (430.5, 507) -> world (177.0, D0+1.01, 72.2)
      //   pose 1: hand canvas (57.7, 245.9) -> world (176.44, D0+1.58, 71.62)
      //   (canvas -> world: SU=0.00216; mirrored card, +canvas-x maps to -cam.right.)
      // Dish centre = hand + 0.25 up (dish radius). Straight lerp (max ~10 cm off the true
      // curved hand path mid-pose — invisible at 0.5 scale). Verify at f414: hand touches dish.
      // The old fixed point (176.7, D0+1.95, 71.6) floated above the hand for the whole wind-up.
      const dk = pose;
      petri(177.0 + (176.44 - 177.0) * dk, D0 + 1.26 + (1.83 - 1.26) * dk, 72.2 + (71.62 - 72.2) * dk, 0.5);
    } else if (t < 435 / 30) { // S3c: the dish flies on its parabola (camera tracks it)
      place(FLEM, 179, 71.5, { mode: "stand", expr: "stern" });
      place(COL1, 176.8, 72, { mode: "stand", expr: "laugh" });
      place(COL2, 181.2, 72, { mode: "stand", expr: "laugh" });
      const d = dishArc(t * FPS);
      petri(d[0], d[1], d[2], 0.5);
      // rework staging v3: motion trail — a single big dish mid-frame reads as a
      // product photo (no thrower / target / motion cue in the still). Two soft ghost
      // cards trail behind it on the same parabola (3.6 f and 7.2 f back) so the flight
      // reads in a still. (The thrower COL1 + the bin target are in frame via the S3c
      // tracking camera; the trail is the motion cue.)
      const d1 = dishArc(t * FPS - 3.6), d2 = dishArc(t * FPS - 7.2);
      petri(d1[0], d1[1], d1[2], 0.35, true, "petriTrail1");
      petri(d2[0], d2[1], d2[2], 0.25, true, "petriTrail2");
    } else { // S3d: clang in the bin, colleagues roar
      place(FLEM, 179, 71.5, { mode: "stand", expr: "stern" });
      place(COL1, 176.8, 72, { mode: "stand", expr: "laugh" });
      place(COL2, 180, 72, { mode: "stand", expr: "laugh" });
      // PASS-2 (6b): the "clang" burst was w 0.9 — a big black asterisk floating
      // above the bin mouth (S3d f445: centre 55% y, rim 62%). Now a small glint
      // (w 0.35) centred on the mouth rim (78.6%, 60.2%), its base touching the
      // rim (64.3%) — the clang flash sits IN the bin, not above it.
      if (t < 450 / 30) burst("clang", 174.5, D0 + 0.95, 64.5, 0.35, (t - 435 / 30) / (15 / 30));
    }
  } else if (id === 4) { // DISELAMATKAN: Fleming reaches for the dish, holds it out, saves it
    place(FLEM, 179, 71.5, { mode: "stand", expr: t >= 523 / 30 - L ? "grin" : "stern", tilt: 6, wave: t >= 493 / 30 ? 1 : undefined });
    place(COL1, 176.8, 72, { mode: "stand", expr: "stern" });
    place(COL2, 181.8, 72, { mode: "stand", expr: "stern" });
    if (t >= 493 / 30) {
      // v3 fix batch 3 (20b, rumus #11): the held dish sits AT the raised hand, not at a
      // fixed point 3 m in front of Fleming — the old (179.44, D0+1.94, 68.48) floated with
      // no hand near it (S4b f520: dish (22%, 38%), hand off-frame top-right). Dish centre =
      // hand (char + cam.right*0.37, D0+1.43) + w/2 = D0+1.66 for w0.45; it then lowers to
      // the bench f540-574, ending at (179.2, D0+1.15, 70.2) — solver: (25%, 71%) in the
      // re-aimed S4b frame (look 178.8). The beat becomes "holds it UP" (not "holds it OUT")
      // — a noted story nuance, accepted for readability (the kit's front view has no
      // forward-hold arm).
      const k = smooth((t - 540 / 30) / (34 / 30)); // dish lowers to the bench f540-574
      const hx = 179 + cam.right.x * 0.37, hz = 71.5 + cam.right.z * 0.37;
      petri(hx + (179.2 - hx) * k, D0 + 1.66 + (1.15 - 1.66) * k, hz + (70.2 - hz) * k, 0.45);
    }
  } else if (id === 5) { // PENASARAN: Fleming leans over the microscope, spark on "penasaran"; ring blooms on "mati"
    if (t < 625 / 30) { // S5a: side view, leaning (push 0.55) toward the microscope at the east end
      // PASS-2 FIX (f590 GAGAL — re-solve F1, 3 Des): Fleming (186.8, 72.0) berdiri
      // hampir tepat di SELATAN mikroskop (dx 0,2 m, dz 0,29 m) — dari kamera
      // selatan dia tepat DI DEPAN mikroskop (kepala menyembunyikan badannya)
      // DAN stage (x 186,85-187,15, y D0+1,25) melintasi mulutnya (batang abu-abu
      // di wajah). F1: geser 0,2 m ke BARAT, (186.6, 72.0) — solver: mata (55,9%,
      // 49,1%) vs eyepiece (49,3%, 43,0%) = 6,6% x / 6,1% y (kepala menempel
      // tabung, mata tepat di bawah-kanan eyepiece — batas kit: eyepiece D0+1,79
      // selalu 0,30 m di atas mata D0+1,49, tak ada pose berdiri yg menyamakan);
      // stage (41,4-51,7%) JELAS 5,9% di kiri mulut (57,6%); tabung (48,0%) +
      // base (48,7%) terlihat UTUH di kiri kepala; tangan push (0,48 m ke timur)
      // mendarat DI mikroskop (187,08) = lean-over terbaca. Kamera TAK BERUBAH.
      place(FLEM, 186.6, 72.0, { mode: "stand", expr: t >= 578 / 30 - L ? "grin" : "neutral" },
        { mode: "push", pose: 0.55, hand: [520, 620] }, { side: true, mirror: true });
      // PASS-2 FIX: spark S5a DIHAPUS. Alasan jujur: fxBurst tak bisa diedit
      // (toon.ts) — di w 0,35 pun sinar hitamnya tetap terbaca asterisk/laba-laba
      // di atas tabung berlatar dinding pucat (bukti: crop 3x f590). Pola glint
      // S10b hanya bekerja DI DALAM objek berwarna (labu/cawan); di eyepiece tak
      // ada wadahnya. Lean + mikroskop membawa beat "penasaran" tanpa spark.
    } else { // S5b: 3/4 CU, grin
      place(FLEM, 180, 71.5, { mode: "stand", expr: "grin" });
      if (t >= 642 / 30 && t < 655 / 30) {
        const u = q((t - 642 / 30) / 0.43, 30);
        out.fx.push({ key: `ring${u}`, cw: 600, ch: 600, draw: (p) => fxRing(p, u), x: 180.6, y: D0 + 1.1, z: 70, w: 1.0, h: 1.0, flat: true });
      }
    }
  } else if (id === 6) { // PENAMAAN: top-down dish, then Fleming names it, then the failure (low angle, dust)
    if (t < 747 / 30) { // S6a: dish ECU — §8 S6A_HAND is ON (rework staging v3):
      // Fleming leans over the bench from the south so his hand enters from the bottom
      // edge. CORRECTION: at z=68.0 the hand projects to (91%, 140%) — OUT of frame
      // (the old "(78%, 97%)" was never solver-checked). SOLVER BUG (found in rw-720):
      // the solver used cam.right=+x, but for the NORTH-looking S6aAlt camera the
      // screen-right is -x (west) — so the wave hand (char + cam.right*0.37) sits WEST
      // of Fleming, i.e. screen-RIGHT. At (180.6, 68.8) the hand was at ~98% x, half
      // cut by the right edge (arm exits at the edge), NOT (83.2%, 92.4%) as predicted.
      // FIX (milestone 4): Fleming +0.1 E to (180.7, 68.8) — the hand moves with the
      // character 1:1 (a look pan does NOT move it: the billboarded hand is camera-
      // sticky). Expected: hand ~82% x, head ~38-43% x, dish/label back at ~50% x
      // (look reverted to 180.6 in story.ts). His card stands inside the bench
      // footprint — the slab hides everything below D0+1.04, which is exactly the
      // lean-over read.
      if (S6A_HAND) place(FLEM, 180.7, 68.8, { mode: "stand", expr: "neutral", wave: 1 });
    } else if (t < 838 / 30) { // S6b: grin on "penisilin", burst, then neutral + head down from f792
      const fail = t >= 792 / 30;
      place(FLEM, 179, 71.5, { mode: "stand", expr: fail ? "neutral" : "grin", headTilt: fail ? 12 : 0 });
      // PASS-2 (6b): the "name" glint was small (w 0.3, milestone 4) but FLOATING
      // on the chalkboard (180.6, D0+2.0, 70) — (69.7%, 34.2%), ~30% of the frame
      // above the dish (S6b f755). It now sits ON the dish (180.6, D0+1.2, 70) —
      // solver (69.4%, ~61%), at the dome's top edge — the naming sparkle belongs
      // to the dish being named, not to the board behind it.
      if (t >= 747 / 30 && t < 765 / 30) burst("name", 180.6, D0 + 1.2, 70, 0.3, (t - 747 / 30) / 0.6);
    } else { // S6c: dazed, head bowed +14 deg, dust drifting in the window light
      place(FLEM, 179, 71.5, { mode: "stand", expr: "dazed", headTilt: 14 });
      // v3 fix batch 3 (26): the old single big puff (w 1.2) read as bokeh/clouds, not dust
      // (S6c f850: 3 big white blobs, no light source). Dust reads when SMALL, SEVERAL, and
      // IN the light: 3 small puffs (w 0.45) clustered in the window light shaft.
      // v3 fix batch 3b (26b, verifikasi f850): 3 puffs w0.45 STILL read as bokeh (2 big white
      // blobs). Dust needs MANY + TINY: 8 puffs w0.18 scattered in a column of air above the
      // bench (y D0+1.2-2.5, x 179-182, z 70-71) — like the ref's many small droplets.
      const u = q(((t * 0.5) % 1), 30);
      for (const [i, dx, dy, dz] of [[0, -0.9, 0.1, -0.4], [1, -0.4, 0.6, 0.2], [2, 0.1, 0.3, -0.2], [3, 0.5, 0.9, 0.4], [4, 0.9, 0.2, -0.3], [5, -0.2, 1.2, 0.1], [6, 0.7, 0.6, -0.5], [7, 1.2, 1.0, 0.3]] as const)
        out.fx.push({ key: `dust${u}|${i}`, cw: 500, ch: 500, draw: (p) => fxPuff(p, u), x: 180.5 + dx, y: D0 + 1.6 + dy, z: 70.5 + dz, w: 0.18, h: 0.18, soft: true });
    }
  } else if (id === 7) { // PERANG + OXFORD: Florey & Chain take over bench B
    // v3 fix batch 3 (27a): Florey/Chain close in (161->162, 165->164) — at 4 m apart their
    // heads sat at the frame edges (S7a f950: 8%/95%); at 2 m they read at ~30%/70% (S7a)
    // and ~23%/77% (S7b, fov 48). (27b): the flask SITS on the bench now — the old
    // (164, D0+1.9, 70.5) floated 0.56 m above it (base D0+1.6 vs bench D0+1.04); centred
    // at x=163 between the two heads, y = D0+1.04+0.30 = D0+1.34 (base on the bench).
    // PASS-2 (5b): the flask is HELD — CHN raises his arm (wave:1) and the flask
    // sits at his raised hand (rumus #11: char + cam.right*0.37, y D0+1.43+h/2-0.15
    // = D0+1.68 for h 0.8). The v3 flask sat ON the bench (163, D0+1.34, 70.5),
    // tilted (rot 0.3), isolated mid-frame with no arm near it — it read as
    // FLOATING in both stills (S7a f950, S7b f1040). CHN holds it (his hand lands
    // nearest the centre: S7a (38.4%, 49.1%), S7b (32.7%, 54.2%) — between the
    // two heads); FLOR's hand would put it at the frame edge (~82%/85%).
    // Flask enlarged w 0.45->0.6, h 0.6->0.8 so the held object reads at 7-12 m
    // (reference: S8a's held flask w 0.85). Upright now (rot 0 — the tilt was
    // part of the floating read).
    const chx = 164 + cam.right.x * 0.37, chz = 71.5 + cam.right.z * 0.37;
    if (t < 1025 / 30) { // S7a: medium, Chain tilts in, holding the flask up
      place(FLOR, 162, 71.5, { mode: "stand", expr: "grin" });
      place(CHN, 164, 71.5, { mode: "stand", expr: "grin", tilt: 8, wave: 1 });
      out.fx.push({ key: "flask", cw: 300, ch: 400, draw: fxFlask, x: chx, y: D0 + 1.68, z: chz, w: 0.6, h: 0.8 });
    } else { // S7b: takeover CU, glint on "mengambil" inside the held flask
      place(FLOR, 162, 71.5, { mode: "stand", expr: "grin", tilt: 5 });
      place(CHN, 164, 71.5, { mode: "stand", expr: "grin", tilt: 5, wave: 1 });
      out.fx.push({ key: "flask", cw: 300, ch: 400, draw: fxFlask, x: chx, y: D0 + 1.68, z: chz, w: 0.6, h: 0.8 });
      // PASS-2 (6b): the "takeover" burst was a big black asterisk (w 0.9) floating
      // above the flask (S7b f1040) — now a small glint (w 0.35) INSIDE the held
      // flask, same §8 rule as the S10b twist glint.
      if (t >= 1030 / 30 && t < 1054 / 30) burst("takeover", chx, D0 + 1.68, chz, 0.35, (t - 1030 / 30) / 0.8);
    }
  } else if (id === 8) { // MEMURNIKAN: Florey holds the flask up, burst on "memurnikan"
    // v3 fix batch 3 (28b): Florey/Chain close in (161->162, 165->164) like S7 — the old
    // 4 m span put their heads at the frame edges (S8a f1100: 8%/92%).
    // PASS-2 FIX (f1190: labu FLOR terpotong tepi kanan S8b — ukur pusat ~94%, solver
    // bilang 90,0%; koreksi empiris pusat ukur = solver + 5%; labu setengah-lebar ~10%):
    // FLOR 162 -> 162.25 (0,25 m timur). Solver: labu (81,4%, 40,5%) -> ukur ~86,4%,
    // rentang ~76-96% = UTUH (margin ~4%); kepala FLOR (68,7%, 48,3%), CHN tetap
    // (11,6%). 0,5 m (162,5) terlalu jauh — kepala FLOR jatuh ke 60,2% menumpuk
    // di bawah growth chart + komposisi terkompresi. Berlaku S8a juga (labu S8a
    // 72,7% -> ~68,5% solver, aman). Kamera S8b C13 TAK BERUBAH.
    // KOREKSI 3 Des ~17:20 (worker pengganti, f1190 r2): perbaikan di atas GAGAL —
    // labu MASIH terpotong tepi kanan (dasar kanan ~102-104%, kuning + outline keluar
    // frame, banding crop lama-vs-baru). AKAR: jangkar labu di bawah HARDCODE 162
    // (bukan FLOR.x) — FLOR pindah ke 162,25 tapi labu TETAP di tempat; klaim "labu
    // mengikuti tangan FLOR — otomatis ikut" SALAH. Ukur r2: leher labu ~89-90% (nyaris
    // tak bergerak vs lama ~90%), kepala FLOR ~58% (bukan 68,7% klaim solver — solver
    // meleset lagi, ke-3 kalinya di geometri ini). FIX #2 (satu-satunya retry): jangkar
    // labu 162 -> 162,25 (= FLOR.x, labu kembali TEPAT di tangan) — labu geser kiri
    // ~0,25 m (~8% lebar frame di fov 36): leher ~90% -> ~81-82%, dasar kanan ~103% ->
    // ~95% = UTUH. S8a ikut: labu 66% (ukur r2, UTUH) -> ~57-58% (tetap utuh, tetap
    // di tangan; glint "ok" ikut fhx). Re-verify: f1190 + f1075.
    place(FLOR, 162.25, 71.5, { mode: "stand", expr: "grin", wave: 1 });
    place(CHN, 164, 72, { mode: "stand", expr: "grin" });
    // v3 fix batch 3 (11, 28a): the flask goes to Florey's raised hand — the old
    // (161.2, D0+2.5, 70.5) floated 1.07 m above the hand AND was cut off at the top
    // edge (S8a f1100). Hand = char + cam.right*0.37, y D0+1.43; flask centre = hand +
    // h/2 - 0.15 = D0+1.85 for h1.13 (hand grips near the base). The "ok" burst moves
    // with the flask. (The old comment claimed "(90%, 42%)" — the flask was at (92%, 42%)
    // cut off, not held.)
    const fhx = 162.25 + cam.right.x * 0.37, fhz = 71.5 + cam.right.z * 0.37; // FIX #2: jangkar = FLOR.x (dulu hardcode 162 — labu tidak ikut FLOR pindah)
    out.fx.push({ key: "flask", cw: 300, ch: 400, draw: fxFlask, x: fhx, y: D0 + 1.85, z: fhz, w: 0.85, h: 1.13 });
    // PASS-2 (6b): the "ok" burst was w 0.9 — its rays spanned 65.7-81.1% x and
    // touched the top of Florey's head (67.1%, 52.1%) in S8a f1075. Now a small
    // glint (w 0.35) inside the held flask (70.4-76.4%), clear of the head.
    if (t >= 1065 / 30 && t < 1089 / 30) burst("ok", fhx, D0 + 1.85, fhz, 0.35, (t - 1065 / 30) / 0.8);
  } else if (id === 9) { // REVEAL: Fleming lifts the dish to the window light, then holds it out; ring on "bening"
    if (t < 1249 / 30) { // S9a: dish up to the light, face tilted up under it
      // v3 fix batch 3 (29a, rumus #11): dish AT the raised hand (hand = char +
      // cam.right*0.37, y D0+1.43; dish centre = hand + w/2 = D0+1.73 for w0.6) — the
      // old D0+2.45 floated it ~1 m above the hand (S9a f1220). It stays INSIDE the
      // window (backlit) — the head below at (61%, 62%), dish inside the window.
      // look=+1: pupils screen-right, toward the dish (the dish is screen-right of
      // the head now, not left as in the old framing). headTilt -12 KEEPS: f1220 proves
      // it reads as looking UP — do NOT flip to +12.
      place(FLEM, 179, 71.5, { mode: "stand", expr: "grin", wave: 1, headTilt: -12, look: 1 });
      petri(179 + cam.right.x * 0.37, D0 + 1.73, 71.5 + cam.right.z * 0.37, 0.6);
    } else if (t < 1383 / 30) { // S9b: hold-dish CU, burst on "Penicillium"
      place(FLEM, 180, 71.5, { mode: "stand", expr: "grin" });
      // v3 fix (cacat 2): dish BELOW the face at (22%, 75%) 29%W — the old (180, 2.0, 69.8)
      // was 0.6 m from the lens (298%W) and covered the face.
      // rework staging v3: the dish's right edge (34.5%) touched the "PEMBUNUH" caption
      // (starts ~34%). Shrunk w 0.30 -> 0.26 + nudged east 0.03 m: right edge 28.8%,
      // centre 13.9% — clear of the caption with the dish still ~30% wide and fully in
      // frame. (Direction: this camera's right vector is (-0.98, 0, 0.19), so +x world =
      // screen-LEFT; moving the dish west was the wrong direction.) Dish-in-hand is
      // NOT possible in this kit's front view (no forward-hold arm — recorded kit limit).
      petri(179.91, D0 + 1.42, 69.07, 0.26);
      if (t >= 1249 / 30 && t < 1266 / 30) burst("reveal", 179.91, D0 + 1.42, 69.07, 0.35, (t - 1249 / 30) / 0.57); // PASS-2 (6b): w 0.7 -> 0.35 — same small-glint rule (not in the f1300 still, but the same black-asterisk defect in the video).
    } else { // S9c: wider, Oxford team joins, ring blooms on "bening."
      place(FLEM, 180, 71.5, { mode: "stand", expr: "grin" });
      place(FLOR, 177.5, 72, { mode: "stand", expr: "grin" });
      place(CHN, 182, 72, { mode: "stand", expr: "grin" });
      // PASS-2 (5c): the "bening" ring is now a FILLED dish top view, not a thin
      // line ring. The old fxRing (w 1.0, flat, f1389-1400) was INVISIBLE in the
      // v3 still f1395: its lines are ~2 px pale-on-white at 11 m, and the dish
      // is seen at a 7-degree grazing angle — a flat ring can never read there.
      // This flat fxPetri card lies on the 3D dish (centre 180.6, 70) with its
      // pale clear zone + green mould drawn as FILLED areas, which survive the
      // shallow angle as a thin pale ellipse with a green centre — readable as
      // the clear zone in context (PENICILLIUM label + "BENING" caption). It
      // grows 0.45 -> 0.7 over the window (the bloom); at f1395 (u 0.54) w 0.59.
      // y D0+1.13 sits 1 cm above the 3D clear torus top (D0+1.12) — no z-fight —
      // and covers the 3D mould (its drawn mould replaces it at the same place).
      if (t >= 1389 / 30 && t < 1400 / 30) {
        const u = (t - 1389 / 30) / 0.37;
        petri(180.6, D0 + 1.13, 70, 0.45 + 0.25 * u, false, "petriClear", true);
      }
    }
  } else if (id === 10) { // TWIST: golden wide, then the 200-juta number, then the rival swallows the taunt
    if (t < 1542 / 30) { // S10a: Fleming laughs, Oxford smiles, Pryce nervous
      // PASS-2 [8] (A16-CLUS3): grup DIKLASTER ke jarak 0.42 m, rentang 2.1 m
      // (dulu 7.6 m: COL1 176.2 -> COL2 183.8). Kamera baru 7.4 m dr grup, fov 36 —
      // tanpa klaster, kepala terluar keluar frame di semua kandidat (ronde 1-2).
      // Kepala 0.51 m lebar = ~19% lebar frame di tinggi 10%: 6 kepala tanpa
      // overlap butuh 113% lebar frame — klaster 0.42 m = overlap ~18% antar
      // kepala, terbaca kerumunan (pola yg sama sudah ada di still v3: kepala
      // gelap di belakang Fleming). Z staggered (FLEM 71.4 depan, sayap 72.0)
      // memberi kedalaman. HANYA cabang S10a yg berubah — S10b/c/d pakai posisi
      // sendiri; cut f1542 menyembunyikan lompatan. Solver: 6 kepala 9.8-10.7%,
      // x 12-90%, jendela + jam di frame, plafon keluar.
      place(FLEM, 179.765, 71.4, { mode: "stand", expr: "laugh" });
      place(FLOR, 179.345, 71.7, { mode: "stand", expr: "smile" });
      place(CHN, 180.185, 71.7, { mode: "stand", expr: "smile" });
      place(PRYCE, 180.605, 72.0, { mode: "stand", expr: "nervous" });
      place(COL1, 178.925, 72.0, { mode: "stand", expr: "laugh" });
      place(COL2, 181.025, 72.0, { mode: "stand", expr: "laugh" });
    } else if (t < 1600 / 30) { // S10b: Fleming holds the flask high, burst on "200"
      place(FLEM, 179, 71.5, { mode: "stand", expr: "laugh", wave: 1 });
      place(FLOR, 176.8, 72, { mode: "stand", expr: "smile" });
      place(CHN, 182, 72, { mode: "stand", expr: "smile" });
      place(PRYCE, 183.8, 72.5, { mode: "stand", expr: "nervous" });
      // v3 fix batch 3 (11): flask AT the raised hand (hand = char + cam.right*0.37,
      // y D0+1.43; flask centre = hand + h/2 - 0.15 = D0+1.82 for h1.07) — the old
      // D0+2.45 floated it ~1 m above the hand (S10b f1560). The twist burst moves
      // with the flask.
      const fx = 179 + cam.right.x * 0.37, fz = 71.5 + cam.right.z * 0.37;
      out.fx.push({ key: "flask", cw: 300, ch: 400, draw: fxFlask, x: fx, y: D0 + 1.82, z: fz, w: 0.8, h: 1.07 });
      if (t >= 1542 / 30 && t < 1567 / 30) {
        if (TWIST_BURST === "glint") {
          // rework staging v3 (§8 flipped): SMALL glint AT the held flask (w 0.35),
          // not the old ring on the bench dish and not the big starburst — the
          // Cannonballs #16 reference supports a small glint on the object.
          burst("glint", fx, D0 + 1.82, fz, 0.35, (t - 1542 / 30) / 0.83);
        } else {
          burst("twist", fx, D0 + 1.82, fz, 1.1, (t - 1542 / 30) / 0.83);
        }
      }
    } else if (t < 1780 / 30) { // S10c: rival CU — shock, then nervous, head bowed from f1700
      place(FLEM, 179, 71.5, { mode: "stand", expr: "laugh" });
      place(FLOR, 176.8, 72, { mode: "stand", expr: "smile" });
      // v3 fix batch 3 (33): CHN is NOT staged in S10c — at (182, 72), 0.2 m from Pryce,
      // his head peeked in at the left edge (21.7%) of the tight CU (S10c f1700). The CU
      // is Pryce alone. (FLOR at 176.8 is off-frame and harmless; FLEM likewise.)
      const bowed = t >= 1700 / 30;
      place(PRYCE, 181.8, 72, { mode: "stand", expr: bowed ? "nervous" : "shock", headTilt: bowed ? 10 : 0 });
    } else { // S10d: final group MS, Pryce still nervous, head bowed
      // rework staging v3 (§9 solver, CAND-D3): the group is clustered so the closer
      // camera fits all 4 heads — FLOR 92.3% (spans 86-98%), PRYCE 11.0%, CHN 21.8%,
      // FLEM 71.0%; heads ~1.35x bigger than the L-set's ~6%.
      place(FLEM, 179, 71.5, { mode: "stand", expr: "laugh" });
      place(FLOR, 178.2, 72, { mode: "stand", expr: "smile" });
      place(CHN, 181.8, 72, { mode: "stand", expr: "smile" });
      place(PRYCE, 182.8, 72.5, { mode: "stand", expr: "nervous", headTilt: 6 });
    }
  }
  return out;
};

// ---------------- one-off effects ----------------
export const snapFx = (tau: number, at: V3, out: Stage) => {
  if (tau >= SNAP && tau < SNAP + 0.45) {
    const u = (tau - SNAP) / 0.45;
    out.fx.push({ key: `bigburst${q(u, 30)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 30)), x: at[0], y: at[1] + 0.12, z: at[2] - 0.15, w: 1.5, h: 1.5 });
  }
};
export const splashFx = (tau: number, out: Stage) => {
  const u = (tau - DROP1) / 1.1;
  if (u < 0 || u >= 1) return;
  for (const [x, z, s] of [[-2.9, -24, 1], [2.9, -21, 0.9], [-2.9, -15, 0.85], [2.9, -9, 0.8], [0, -27.5, 1.2], [-2.9, -5, 0.6]] as const)
    out.fx.push({ key: `splash${q(u, 30)}`, cw: 800, ch: 800, draw: (p) => fxSplash(p, q(u, 30)), x, y: 2.6 * s, z, w: 7 * s, h: 7 * s }); // base of the drawing on the water line
};
export const creakFx = (t: number, pts: V3[], out: Stage, size = 0.8) =>
  pts.forEach(([x, y, z], i) => {
    const u = q((t * 1.3 + i * 0.37) % 1, 30);
    out.fx.push({ key: `creak${u}`, cw: 300, ch: 300, draw: (p) => fxCreak(p, u), x, y, z, w: size, h: size, rot: i * 0.6 - 0.6 });
  });
export { FPS };

