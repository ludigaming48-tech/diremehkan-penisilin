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
  fxCoin, fxCrown, fxPotato, fxSack, fxPig, fxPetri, fxFlask, fxPen, fxPipet, fxPuff, fxFlowThick, fxBottle, fxLabelWrite,
  fxThrowArc, fxThrowArrow,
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
  const F = t * FPS; // frame number (pass-3 motion windows are written in frames)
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
  // ---- pass-3 action helpers (REWORK-ACTION-V3-CHECKPOINT §2) ----
  /** rumus #11 hand anchor — the raised right hand in world space (char + cam.right*0.37, y D0+1.43) */
  const handAt = (x: number, z: number): [number, number, number] => [x + cam.right.x * 0.37, D0 + 1.43, z + cam.right.z * 0.37];
  /** hand anchor dgn jarak bebas — pass-3.2 S7 (solver32 iterasi 1): labu tuang di
   *  0.52 (bukan 0.37) agar TIDAK menutupi wajah penebar/penerima (CHN 13.9-17.3%
   *  -> 2.4-3.9%); tepi labu (setengah-lebar 0.18 m) tetap menyentuh tangan. */
  const handAtD = (x: number, z: number, d: number): [number, number, number] => [x + cam.right.x * d, D0 + 1.43, z + cam.right.z * d];
  /** 0..1 ramp over a frame window, quantised to q(u,30) like every other animated key */
  const win = (f0: number, f1: number) => q(smooth((F - f0) / (f1 - f0)), 30);
  /** fxPen (120x400, anchor top-centre): pin the anchor to the hand, pen hangs down from it.
   *  Pass-3.1 (M3): `drop` stretches the card (h = 0.5+drop, centre down drop/2, top stays
   *  at the hand) so the nib reaches the label card on screen in the S6b writing CU —
   *  drop 0.35 puts the tip at the card centre (solver: tip (66.1%, 83.4%) vs card
   *  (65.6%, 83.0%)); the part below the desk is occluded by the bench top, so the pen
   *  visibly ends ON the card. S6c pen-down keeps drop 0 (the f808 cut hides the change). */
  const penAt = (hx: number, hy: number, hz: number, u: number, key = "pen", rot = 0, drop = 0) =>
    out.fx.push({ key: `${key}${q(u, 30)}`, cw: 120, ch: 400, draw: (p) => fxPen(p, q(u, 30)), x: hx, y: hy - 0.48 * 0.5 - drop / 2, z: hz, w: 0.15, h: 0.5 + drop, rot });
  /** fxPipet (120x400, anchor top-centre): hand grips the tube, tip just above the dish below */
  const pipetAt = (hx: number, hy: number, hz: number, u: number) =>
    out.fx.push({ key: `pipet${q(u, 30)}`, cw: 120, ch: 400, draw: (p) => fxPipet(p, q(u, 30)), x: hx, y: hy - 0.48 * 0.45 + 0.1, z: hz, w: 0.135, h: 0.45 });
  /** pass-3.2 (A1d): flask mouth = the top of the ROTATED neck. The drawn flask card
   *  rotates by `rot` in the screen plane, so its neck sits at centre + 0.204 m along
   *  the card's local up = right*(-sin rot) + up*(cos rot) (right = cam.right, up =
   *  world up — the card's screen axes; fwd/up2 from cam.right reduce to this since
   *  right is horizontal). The OLD mouthAt leaned toward the target in world space and
   *  ignored the card rotation, so the stream hung in the air beside the drawn neck.
   *  Rot signs are FLIPPED vs pass-3.1 (pourer -0.45/-0.6, receiver +0.3): the old
   *  signs made both necks lean AWAY from each other (pourer +0.45 -> neck +0.065x
   *  east/south, away from the receiver; receiver -0.3 -> neck -0.044x west/north,
   *  away from the pourer) — geometry, see W-CODE-32-EXEC-LOG. Flipped = necks lean
   *  toward each other ("berhadapan"). Callers pass the SAME rot as the flask fx. */
  const mouthAt = (cx: number, cy: number, cz: number, rot: number): V3 => {
    const s = Math.sin(rot) * 0.204, c = Math.cos(rot) * 0.204;
    return [cx - cam.right.x * s, cy + c, cz - cam.right.z * s];
  };
  /** pass-3.1 (M1): fxFlowThick (120x400) pinned mouth-to-mouth — the card's top is the
   *  pourer mouth P, its bottom the receiver mouth R; rot = the screen-plane angle of
   *  P-R (θ = atan2(−dx, dy), dx = (P−R)·cam.right, dy ≈ (P−R).y; pour cameras are
   *  near-level, pitch <10°, so the world-up approx errs by only a few degrees).
   *  Card h = the screen-projected mouth distance; w 0.30 keeps the drawing near its
   *  canvas ratio (the drawn stream is ~0.13 m wide on screen, vs ~0.014 m for the
   *  old fxFlow — the pass-3 "2px line"). Replaces flowAt (deleted with fxFlow). */
  const flowThickAt = (P: V3, R: V3, u: number, key = "flowThick") => {
    const dx = (P[0] - R[0]) * cam.right.x + (P[2] - R[2]) * cam.right.z;
    const dy = P[1] - R[1];
    const len = Math.hypot(dx, dy);
    const rot = Math.atan2(-dx, dy);
    out.fx.push({ key: `${key}${q(u, 30)}`, cw: 120, ch: 400, draw: (p) => fxFlowThick(p, q(u, 30)), x: (P[0] + R[0]) / 2, y: (P[1] + R[1]) / 2, z: (P[2] + R[2]) / 2, w: 0.30, h: Math.max(0.2, len), rot });
  };
  /** fxBottle (300x400, t = fill level 0..1); y = centre with the base on the bench top */
  const bottleAt = (x: number, y: number, z: number, u: number, key = "bottle") =>
    out.fx.push({ key: `${key}${q(u, 30)}`, cw: 300, ch: 400, draw: (p) => fxBottle(p, q(u, 30)), x, y, z, w: 0.375, h: 0.5 });
  /** fxLabelWrite (300x400, flat on the desk; n = floor(t*10) letters of "PENICILLIN").
   *  Pass-3.2 (A1c): card 0.60 x 0.80 at (180.7, D0+1.11, 70.3) — w/h now params
   *  (was fixed 0.75 x 1.0 at (181.2, 69.8)). */
  const labelAt = (x: number, y: number, z: number, u: number, w = 0.75, h = 1.0) =>
    out.fx.push({ key: `labelWrite${q(u, 30)}`, cw: 300, ch: 400, draw: (p) => fxLabelWrite(p, q(u, 30)), x, y, z, w, h, flat: true });
  /** a falling amber droplet (inline draw, 120x120) */
  const dropAt = (x: number, y: number, z: number, u: number) =>
    out.fx.push({ key: `drop${q(u, 30)}`, cw: 120, ch: 120, draw: (p) => { p.ell(60, 60, 26, 34, "#d8b45a", 0); }, x, y, z, w: 0.07, h: 0.07 });
  /** pass-3.2 (A1a, Race throw model): dotted throw arc + arrow along the dish
   *  parabola P0 -> bin. Samples dishArc() at u = 0.1..0.9 (dots, w 0.09) + an
   *  arrowhead at the bin end, rotated to the trajectory direction (same screen-plane
   *  angle formula as flowThickAt). The arc is the throw's readable trajectory in a
   *  still (the dish alone reads as a floating plate); the ghost trails show only
   *  where it has been. Full arc visible throughout S3c (f414-435). */
  const arcAt = () => {
    for (let i = 1; i <= 9; i++) {
      const u = i / 10;
      const px = 176.44 + (174.5 - 176.44) * u;
      const py = D0 + 1.73 + (1.0 - 1.73) * u + 0.9 * 4 * u * (1 - u);
      const pz = 71.62 + (64.5 - 71.62) * u;
      out.fx.push({ key: `throwArc${i}`, cw: 120, ch: 120, draw: (p) => fxThrowArc(p, 0), x: px, y: py, z: pz, w: 0.09, h: 0.09 });
    }
    const e0 = dishArc(414 + 21 * 0.9), e1 = dishArc(435);
    const dx = (e1[0] - e0[0]) * cam.right.x + (e1[2] - e0[2]) * cam.right.z;
    const dy = e1[1] - e0[1];
    const rot = Math.atan2(-dx, dy);
    out.fx.push({ key: "throwArrow", cw: 120, ch: 120, draw: (p) => fxThrowArrow(p, 0), x: e1[0], y: e1[1], z: e1[2], w: 0.22, h: 0.22, rot });
  };
  if (id === 1) { // HOOK (pass-3 §2 #1-2): MENGANGKAT cawan ke cahaya, lalu MENURUNKAN + menatap
    if (t < 55 / 30) { // S1a f0-55: rise difilmkan f0-30 — arm + dish climb from the bench to the window light
      const u = win(0, 30); // 0 on the bench -> 1 at the raised hand
      const [hx, , hz] = handAt(179, 71.5);
      place(FLEM, 179, 71.5, { mode: "stand", expr: "stern", wave: u, headTilt: -8 * u });
      place(PRYCE, 181.6, 72, { mode: "stand", expr: "laugh" });
      // Pass-3.1 (M2, TEMUAN #1): dish w 0.45 (0,56×) rim-hung — centre = hand + w/2 − 0.22
      // = D0+1.435 at the hand (bulk BELOW eye level), bench centre D0+1.265 (base on the
      // bench top D0+1.04). Solver S1a: raised dish (75%, 57%) span 41% wide, face clear
      // except a ~6% sliver at its edge (was ~23% overlap at w 0.8). Bench dish at f0 sits
      // low-left (0%, 85%) span 63% — big foreground, clear of the face.
      petri(hx + (179 - hx) * (1 - u), D0 + 1.265 + (1.435 - 1.265) * u, hz + (70.2 - hz) * (1 - u), 0.45);
    } else { // S1b f55-114: MENURUNKAN f55-90 — hand + dish sink back, headTilt follows the dish down
      const u = win(55, 90); // 0 raised -> 1 lowered
      const [hx, , hz] = handAt(180, 71.5);
      place(FLEM, 180, 71.5, { mode: "stand", expr: "nervous", wave: 1 - u, headTilt: -4 + 12 * u });
      place(PRYCE, 181.6, 72, { mode: "stand", expr: "laugh" });
      // Pass-3.1 (M2, TEMUAN #1 + temuan W-B OVERLAP-BASELINE): the dish lowers STRAIGHT
      // DOWN from the hand (x stays hx — the old east slide to (180, 70.2) put the bench
      // dish directly in front of Fleming's face: cover 94.8% at f90, eyes/mouth 100%).
      // Overlap-runner (patched staging): f90 cover 3.2% PASS (eyes/mouth 0%, rim 7.9%);
      // f60 residual 8.1% (was 15.5%, eyes/mouth 0% — transitional frame, dish passing
      // the face's edge as it lowers; accepted, stills to confirm).
      petri(hx, D0 + 1.435 + (1.265 - 1.435) * u, hz + (70.2 - hz) * u, 0.45);
    }
  } else if (id === 2) { // 1928: Fleming walks in (f200-284, east -> west across the frame), then bows + lifts the dish
    // (pass-3: the old binary lift flag is replaced by the S2c bow + S2d rise below)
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
    } else if (t < 320 / 30) { // S2c f284-320: MENUNDUK (pass-3 §2 #5) — CUT CU, body + head bow to the dirty dish
      const u = win(284, 310); // bow f284-310
      place(FLEM, 179.7, 71.5, { mode: "stand", expr: t >= 289 / 30 - L ? "shock" : "neutral", tilt: 10 * u, headTilt: 12 * u });
      // Pass-3.2 (A1, kamera A): the bow needs a VISIBLE target — the bench dish at
      // (179.7, 70.7) (moved 0.5 m north from 70.2 so it clears the left edge under
      // the new camera). Same w 0.30 / bench centre D0+1.19 as S2d (continuity).
      petri(179.7, D0 + 1.19, 70.7, 0.30);
    } else { // S2d BARU f320-358: MENGANGKAT cawan kotor (pass-3 §2 #6) — rise difilmkan f320-350
      const u = win(320, 350); // 0 bowed over the bench -> 1 upright, dish in hand
      const [hx, , hz] = handAt(179.7, 71.5);
      place(FLEM, 179.7, 71.5, { mode: "stand", expr: "grin", tilt: 10 * (1 - u), headTilt: 12 - 16 * u, wave: u });
      // Pass-3.1 (M2): dish w 0.30 (0,6×) rim-hung — bench centre D0+1.19, hand centre
      // D0+1.36 (= handY + w/2 − 0.22). Solver S2d cam: bench dish (20%, 60%) span
      // 0.5-40% WHOLE, hand dish (67%, 38%) span 52-82% WHOLE — the rise reads diagonally.
      // Pass-3.2: bench z 70.2 -> 70.7 (continuity with the S2c dish).
      petri(hx + (179.7 - hx) * (1 - u), D0 + 1.19 + (1.36 - 1.19) * u, hz + (70.7 - hz) * (1 - u), 0.30);
    }
    // PASS-2 [8]: PRYCE di (179, 72) HANYA selama S2a (idle di bawah jendela);
    // utk S2b/S2c kembali ke (182, 72) seperti semula.
    place(PRYCE, t < 200 / 30 ? 179 : 182, 72, { mode: "stand", expr: "neutral" });
    // (pass-3: the dish is staged inside the S2d branch now — it rises with the hand, f320-350.)
  } else if (id === 3) { // EJEKAN: colleagues laugh, Fleming stands his ground; COL1 throws the dish in the bin
    if (t < 394 / 30) { // S3a: side 3/4, Fleming in profile facing screen-right, colleagues laughing
      // Pass-3 §2 #7 TERTAWA: headTilt 0->8->0 f358-380 (a real head motion, not a binary expr pop).
      // Sign: negative = head thrown BACK while laughing (the old static -8 read).
      place(FLEM, 179, 71.5, { mode: "stand", expr: "stern" }, { mode: "stand", expr: "stern" }, { side: true, mirror: false });
      place(COL1, 176.8, 72, { mode: "stand", expr: "laugh", headTilt: q(-8 * Math.sin(Math.PI * clamp01((F - 358) / 22)), 30) });
      place(COL2, 181.2, 72, { mode: "stand", expr: "laugh", headTilt: q(-6 * Math.sin(Math.PI * clamp01((F - 360) / 22)), 30) });
    } else if (t < 414 / 30) { // S3b: COL1 winds up and throws (push 0->1, hands to [60,340])
      // Pass-3.2 (A1a, Race hand-off/throw): pose HOLDS 0.75 (the OFFER — dish held out
      // to Fleming) f394-402, then 0.75 -> 1 f402-414 (the throw). The old smooth 0->1
      // over f394-414 never showed the offer beat.
      // Pass-3.2c (#3): hold 0.5 -> 0.75 — pada pose 0.5 tangan [170,200] duduk di tepi
      // topi (solver 42,5%, 45,6%) sehingga cawan tampak melayang; pada 0.75 tangan
      // bergerak ke kanan-bawah mendekati cawan (probe_32c_final).
      const pose = F < 402 ? 0.75 : 0.75 + 0.25 * smooth((F - 402) / 12);
      place(FLEM, 179, 71.5, { mode: "stand", expr: "stern" });
      // v3 fix batch 3 (15): hand target [170, 500] -> [170, 200] — the old target put the
      // hand at waist height (D0+1.03), 0.92 m below the dish, so the wind-up never touched
      // it (S3b f404: VERIFIKASI GAGAL). [170, 200] raises the hand up-forward (~D0+1.57,
      // 0.52 m forward) — a throw wind-up, not a waist push.
      // Pass-3.2c (#3): hand target [170, 200] -> [60, 340] — tangan kini di tepi cawan
      // (probe_32c_final, pose 0.75: tangan (55,9%, 53,7%) DI ATAS cawan x[54,4, 68,6]
      // y[49,2, 57,2], 1,5% dari tepi kiri = menggenggam rim), bukan di tepi topi.
      place(COL1, 176.8, 72, { mode: "stand", expr: "laugh" },
        { mode: "push", pose, hand: [60, 340] }, { side: true, mirror: true });
      place(COL2, 181.2, 72, { mode: "stand", expr: "laugh" });
      // v3 fix batch 3 (15): the dish TRACKS the push hand (it is IN the hand throughout
      // the wind-up). Hand world pos from the kit's push geometry (toon.ts, side view):
      //   pose 0: hand canvas (430.5, 507) -> world (177.0, D0+1.01, 72.2)
      //   pose 1: hand canvas (57.7, 245.9) -> world (176.44, D0+1.58, 71.62)
      //   (canvas -> world: SU=0.00216; mirrored card, +canvas-x maps to -cam.right.)
      // Pass-3.1 (M2): dish w 0.30 (0,6×) + DIP — the old hand+0.25 offset put the dish
      // over COL1's eyes at mid-swing in BOTH centre and rim-hung variants (solver:
      // pose 0.5 dish over the face). Offset = +0.15 − 0.30·sin(π·pose): the dish hangs
      // by its rim at mid-swing (pose 0.5: dish (40.8%, 67.2%), only a chin-corner
      // sliver overlaps the face) and sits on top of the hand at the endpoints
      // (pose 1: hand+0.15 = D0+1.73 = dishArc P0, S3b->S3c continuity kept).
      // Pass-3.2 (A1a): dip amplitude 0.30 -> 0.45 — the deeper dip keeps the dish
      // clear of the face through the held offer (pose 0.5, f394-402).
      // Pass-3.2b (#3): dip 0.45 -> 0.28 — 0.45 MENGUBUR cawan di meja (dish y D0+0,995
      // < bench top D0+1,04; render f398 v3.2 hanya serpihan). 0.28: dish y D0+1,165
      // (clearance +0,125 m di atas meja), solver32 C3 cover wajah 0%, dish (44,9%, 59,1%)
      // tepat di bawah dagu. Dip HANYA memengaruhi mid-swing (sin=0 di pose 0/1) —
      // kontinuitas S3b->S3c (pose 1 = dishArc P0) TIDAK berubah.
      // Pass-3.2c (#3): offset HORIZONTAL -0,15 m (x + z) x sin(pi*pose) — +x/+z dunia =
      // ke KIRI layar untuk kamera ini, jadi -0,15 menggeser cawan ke KANAN menjauh dari
      // pipi: disc pose-0,75 (44,9% -> 54,4% x) gap vs wajah +3,2% (probe_32c_final),
      // tangan [60,340] mendarat di rim-nya. Windowed sin: 0 di pose 0/1, jadi
      // dish(1) = P0 TETAP (S3c f425 tidak tersentuh).
      const dk = pose;
      const handY = D0 + 1.01 + 0.57 * dk;
      const w32c = Math.sin(Math.PI * dk);
      petri(177.0 + (176.44 - 177.0) * dk - 0.15 * w32c, handY + 0.15 - 0.28 * w32c, 72.2 + (71.62 - 72.2) * dk - 0.15 * w32c, 0.30);
    } else if (t < 435 / 30) { // S3c: the dish flies on its parabola (camera tracks it)
      place(FLEM, 179, 71.5, { mode: "stand", expr: "stern" });
      place(COL1, 176.8, 72, { mode: "stand", expr: "laugh" });
      place(COL2, 181.2, 72, { mode: "stand", expr: "laugh" });
      const d = dishArc(t * FPS);
      petri(d[0], d[1], d[2], 0.65); // pass-3.1 (M5): flight dish 0.65 (was 0.5) — reads as a dish, not a plate
      // Pass-3.2 (A1a, Race model): dotted throw arc + arrow along the parabola
      // (arcAt) — the trajectory reads in a still, not just the dish.
      arcAt();
      // rework staging v3: motion trail — a single big dish mid-frame reads as a
      // product photo (no thrower / target / motion cue in the still). Two soft ghost
      // cards trail behind it on the same parabola (3.6 f and 7.2 f back) so the flight
      // reads in a still. (The thrower COL1 + the bin target are in frame via the S3c
      // tracking camera; the trail is the motion cue.)
      const d1 = dishArc(t * FPS - 3.6), d2 = dishArc(t * FPS - 7.2);
      petri(d1[0], d1[1], d1[2], 0.45, true, "petriTrail1"); // pass-3.1 (M5): trails 0.45/0.35 (was 0.35/0.25)
      petri(d2[0], d2[1], d2[2], 0.35, true, "petriTrail2");
    } else { // S3d: clang in the bin, colleagues roar — Fleming turns his head to the bin (pass-3 §2 #10)
      const turn = win(435, 450); // head-turn f435-450: pupils + head follow the dish to the bin
      place(FLEM, 179, 71.5, { mode: "stand", expr: "stern", look: -turn, headTilt: 4 * turn });
      place(COL1, 176.8, 72, { mode: "stand", expr: "laugh" });
      place(COL2, 180, 72, { mode: "stand", expr: "laugh" });
      // PASS-2 (6b): the "clang" burst was w 0.9 — a big black asterisk floating
      // above the bin mouth (S3d f445: centre 55% y, rim 62%). Now a small glint
      // (w 0.35) centred on the mouth rim (78.6%, 60.2%), its base touching the
      // rim (64.3%) — the clang flash sits IN the bin, not above it.
      if (t < 450 / 30) burst("clang", 174.5, D0 + 0.95, 64.5, 0.35, (t - 435 / 30) / (15 / 30));
    }
  } else if (id === 4) { // DISELAMATKAN (pass-3 §2 #11-13): MERAIH -> MENGANGKAT (rise) -> ECU menatap
    const [hx, , hz] = handAt(179, 71.5);
    if (t < 493 / 30) { // S4a f456-493: MERAIH ke nampan LYSOL (175.2, 69.4) — side lean west + arm out
      const u = win(456, 480); // reach f456-480
      // Pass-3.2 (A3): Fleming melangkah 179 -> 176.5 (2.5 m, dulu 1.0 m) + tangan
      // [540, 350] (dulu [540, 580] — tangan rendah D0+0.85, di bawah meja). Tangan
      // baru di D0+1.35, di tepi tray pada kamera diagonal barat-daya.
      // MIRROR: true (BUKAN false) — solver32 (sesi 316b606d) membuktikan mirror:false
      // meletakkan tangan DI LUAR frame kanan (103.3% di f480): arah hadap +cam.right
      // kamera diagonal ini = barat-laut, menjauhi tray (barat-daya). mirror:true
      // = tangan ke tenggara, mendarat DI TENGAH tray (70.8%, 53.7%) + Fleming
      // menghadap ke tray yang diraihnya. probe_s4a.py memakai tangan hardcode
      // (176.02, 71.3) dari kamera LAMA (180.5, 66) — nilainya basi dan
      // menyembunyikan cacat ini. Cut f493 menyembunyikan langkah kembali ke 179.
      place(FLEM, 179 - 2.5 * u, 71.5, { mode: "stand", expr: "stern" },
        { mode: "push", pose: u, hand: [540, 350] }, { side: true, mirror: true });
      place(COL1, 176.8, 72, { mode: "stand", expr: "stern" });
      place(COL2, 181.8, 72, { mode: "stand", expr: "stern" });
      // Pass-3.2 (A3): cawan yang diselamatkan ADA di meja selama reach (179.2, 70.2)
      // — target reach yang terlihat + kontinuitas ke S4b (sebelumnya cawan baru muncul
      // di cut f493). w 0.27 sama dgn S4b (tanpa pop ukuran).
      petri(179.2, D0 + 1.175, 70.2, 0.27);
      // Reach reads as a westward step + extended arm toward the LYSOL tray (cut f493 hides
      // the step back to 179 for the lift). Front view cannot reach forward (kit limit) —
      // the side push is the kit's only forward arm; mirror:true faces the tray (southeast
      // on screen) — mirror:false faced screen-right/northwest, AWAY from the tray.
    } else if (t < 530 / 30) { // S4b f493-530: MENGANGKAT — rise difilmkan f493-523, hold-up to f530
      const u = win(493, 523); // 0 dish on bench -> 1 dish at the raised hand
      place(FLEM, 179, 71.5, { mode: "stand", expr: t >= 523 / 30 - L ? "grin" : "stern", tilt: 6, wave: u, headTilt: -8 * u });
      place(COL1, 176.8, 72, { mode: "stand", expr: "stern" });
      place(COL2, 181.8, 72, { mode: "stand", expr: "stern" });
      // Pass-3.1 (M2): dish w 0.27 (0,6×) rim-hung — bench centre D0+1.175, hand centre
      // D0+1.345 (= handY + w/2 − 0.22). Solver S4b cam: bench dish (44%, 72%) WHOLE,
      // hand dish (76%, 42%) WHOLE, face overlap ~0.01 m sliver at its west edge
      // (was: the w 0.45 dish covered HALF the face).
      petri(hx + (179.2 - hx) * (1 - u), D0 + 1.175 + (1.345 - 1.175) * u, hz + (70.2 - hz) * (1 - u), 0.27);
    } else { // S4c BARU f530-574: MENATAP zona bening — dish set down f530-560, lean-in + ring bloom
      const down = win(530, 560); // dish lowers to the bench
      const lean = win(545, 574); // Fleming leans in over the dish
      place(FLEM, 179, 71.5, { mode: "stand", expr: "grin", tilt: 6 + 8 * lean, headTilt: 10 * lean });
      place(COL1, 176.8, 72, { mode: "stand", expr: "stern" });
      place(COL2, 181.8, 72, { mode: "stand", expr: "stern" });
      // Pass-3.1 (M2): dish w 0.27 (same as S4b — no size pop across the f530 CUT).
      // The ECU scale comes from the 0.9 m clear-zone ring, not the dish rim (the S4c
      // tracking camera in story.ts keeps the dish centred; the ring fills the frame).
      petri(hx + (179.2 - hx) * down, D0 + 1.345 + (1.175 - 1.345) * down, hz + (70.2 - hz) * down, 0.27);
      // Clear zone blooms as the payoff of the stare (ring grows f555-574 at the bench dish).
      // CAMERA NOTE (worker D): a true ECU needs a CUT key at f530 with a closer camera;
      // under the shared S4b camera this reads as a lean-in + bloom (staging ready for the cut).
      // (story.ts DOF f493 still tracks the old f540 lower — D should move it to f530.)
      if (t >= 555 / 30) {
        const ru = q((t - 555 / 30) / (19 / 30), 30);
        out.fx.push({ key: `ring${ru}`, cw: 600, ch: 600, draw: (p) => fxRing(p, ru), x: 179.2, y: D0 + 1.15, z: 70.2, w: 0.9, h: 0.9, flat: true });
      }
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
      // Pass-3 §2 #14: condong DIFILMKAN f574-600 (pose 0 -> 0.55), bukan pose statis.
      // Pass-3.2 (A1b, FuelTruck dipstick): Fleming (187.0, 72.2) + lean push 0.55 -> 0.75
      // (mikroskop turun 0.15 m di world.ts) — mata makin menempel ke eyepiece.
      place(FLEM, 187.0, 72.2, { mode: "stand", expr: t >= 578 / 30 - L ? "grin" : "neutral" },
        { mode: "push", pose: q(0.75 * smooth((F - 574) / 26), 30), hand: [520, 620] }, { side: true, mirror: true });
      // PASS-2 FIX: spark S5a DIHAPUS. Alasan jujur: fxBurst tak bisa diedit
      // (toon.ts) — di w 0,35 pun sinar hitamnya tetap terbaca asterisk/laba-laba
      // di atas tabung berlatar dinding pucat (bukti: crop 3x f590). Pola glint
      // S10b hanya bekerja DI DALAM objek berwarna (labu/cawan); di eyepiece tak
      // ada wadahnya. Lean + mikroskop membawa beat "penasaran" tanpa spark.
    } else { // S5b: ECU of the dish ("yang dilihat") — Fleming STAYS at the microscope
      // (186.6, 72.0), leaning over it as in S5a — he is OFF-frame in the ECU (solver:
      // head x 192%). Pass-3 staged him at (180, 71.5) in front of the dish, and the old
      // face camera made his head fill ~85% of the frame — the §2 "kamera lama
      // dipertahankan" error. The ring still blooms on the dish (180.6, D0+1.1, 70).
      place(FLEM, 186.6, 72.0, { mode: "stand", expr: "grin" },
        { mode: "push", pose: 0.55, hand: [520, 620] }, { side: true, mirror: true });
      if (t >= 642 / 30 && t < 655 / 30) {
        const u = q((t - 642 / 30) / 0.43, 30);
        out.fx.push({ key: `ring${u}`, cw: 600, ch: 600, draw: (p) => fxRing(p, u), x: 180.6, y: D0 + 1.1, z: 70, w: 1.0, h: 1.0, flat: true });
      }
    }
  } else if (id === 6) { // PENAMAAN (pass-3): top-down dish + hand enters, then Fleming writes the name, then lays the pen down
    if (t < 747 / 30) { // S6a f692-747 (pass-3 §2 #16): tangan MASUK frame dari bawah f692-715, pena di tangan
      // §8 S6A_HAND is ON: Fleming leans over the bench from the south so his hand enters
      // from the bottom edge (180.7, 68.8 — hand solver-checked in frame; the slab hides
      // everything below D0+1.04, which is exactly the lean-over read). Pass-3: the hand
      // ENTERS (wave 0->1 f692-715) instead of popping in, carrying fxPen (anchor = hand).
      if (S6A_HAND) {
        const u = win(692, 715);
        place(FLEM, 180.7, 68.8, { mode: "stand", expr: "neutral", wave: u });
        if (u > 0) { const [hx, hy, hz] = handAt(180.7, 68.8); penAt(hx, hy, hz, u); }
      }
    } else if (t < 808 / 30) { // S6b f747-808: MENULIS (pass-3 §2 #17) — writing CU, tangan+pena+kartu SATU frame (batas 808 = CAMS S6c, dulu 838 — bug: pen-down S6c tak pernah main)
      const wu = win(747, 800); // writing progress: letters appear per huruf, n = floor(t*10)
      // Pass-3.2 (A1c, Spiral model): slide DIBALIK — Fleming 179.4 -> 179.0 (ke BARAT,
      // dulu 179 -> 179.4 timur). Nilai eksplisit parent (bukan kandidat solver
      // W-CODE-LOG §2(c)). Kartu pindah + dikecilkan: (180.7, D0+1.11, 70.3) 0.60x0.80
      // (dulu (181.2, 69.8) 0.75x1.0). Look drift kamera -0.2x mengikuti tangan (story.ts).
      const fx = 179.4 - 0.4 * wu; // Fleming geser barat ~0,4 m selama menulis
      const fail = t >= 792 / 30;
      place(FLEM, fx, 71.5, { mode: "stand", expr: fail ? "neutral" : "grin", headTilt: fail ? 12 : 0, wave: 1 });
      // Pen in the raised hand (rumus #11) + label card flat on the desk (180.7, 70.3).
      // fxLabelWrite di-rotate pi DALAM kanvas (toon.ts) — kata terbaca tegak dari
      // kamera timur (baseline: huruf -171 deg, "ILLICINEP"). Pen drop 0.35 (tip di
      // tengah kartu) — verifikasi di stills bahwa kata terbaca penuh + pena menyentuh kartu.
      const [hx, hy, hz] = handAt(fx, 71.5);
      penAt(hx, hy, hz, wu, "penWrite", 0, 0.35); // pass-3.1 (M3): drop 0.35 — tip touches the card
      labelAt(180.85, D0 + 1.11, 70.1, wu, 0.45, 0.60); // pass-3.2 (A1c) iter-1: grid-search solver (180.85,70.1) 0.45x0.60 — clip 0.6%, pen DI kartu f775+f800; parent (180.7,70.3) 0.60x0.80 clip 16.4% + pen lepas 32.8% — solver FAIL
      // PASS-2 (6b): the "name" glint was small (w 0.3, milestone 4) but FLOATING
      // on the chalkboard (180.6, D0+2.0, 70) — (69.7%, 34.2%), ~30% of the frame
      // above the dish (S6b f755). It now sits ON the dish (180.6, D0+1.2, 70) —
      // solver (69.4%, ~61%), at the dome's top edge — the naming sparkle belongs
      // to the dish being named, not to the board behind it.
      if (t >= 747 / 30 && t < 765 / 30) burst("name", 180.6, D0 + 1.2, 70, 0.3, (t - 747 / 30) / 0.6);
    } else { // S6c BARU f808-867 (pass-3 §2 #18, slot lama diganti): MELETAKKAN pena + MENUNDUK
      // Old S6c (ruangan kosong + debu — shot terburuk #2 studi) DIHAPUS: no more dust, no empty room.
      // Fleming stays in the writing CU: pen comes DOWN to the desk f808-840, then a slow
      // bow headTilt 0->10 across the whole slot (VO "TERBENGKALAI 10 TAHUN" f853-867).
      // CAMERA NOTE (worker D): the old low-angle S6c camera must become the writing CU
      // (same setup as S6b) — otherwise the pen + bow play to an empty bench.
      const put = win(808, 840); // pen down f808-840
      const bow = win(808, 867); // slow bow 0->10 f808-867
      // Pass-3.2 (A1c): Fleming di ujung slide yang dibalik (179.0, dulu 179.4).
      // Pass-3.2 (P3/E1): bow DIPERDALAM 10 -> 14; tangan mundur PENUH (wave -> 0,
      // dulu 1 - 0.65*put); pena mengetuk cawan hero (180.6, 70) 2x SEBELUM rebah
      // (f810-818 + f822-830: tiap ketukan pena turun 0,05 m + geser 0,12 m ke
      // arah cawan, lalu kembali — geser lateral 0,12 m ~6% lebar frame CU, jadi
      // ketukan TERBACA, bukan sekadar bob vertikal yang tertutup meja); pena
      // rebah (rot 0 -> 1.2) BARU f828-840, sesudah ketukan; debu fxPuff (import
      // dari toon.ts, toon.ts TAK diubah) melayang di atas meja; expr dazed dari
      // f853 (sudah ada, dipertahankan).
      place(FLEM, 179.0, 71.5, { mode: "stand", expr: t >= 853 / 30 - L ? "dazed" : "neutral", headTilt: 14 * bow, wave: 1 - put });
      const [hx, hy, hz] = handAt(179.0, 71.5);
      const tapEnv = (f0: number, f1: number) => (F < f0 || F > f1 ? 0 : Math.sin((Math.PI * (F - f0)) / (f1 - f0)));
      const tap = Math.max(tapEnv(810, 818), tapEnv(822, 830));
      const lie = win(828, 840); // pen lies flat only after the taps
      const tdx = 180.6 - hx, tdz = 70 - hz, tdn = Math.hypot(tdx, tdz) || 1;
      // Pen descends with the hand and tips over to lie on the desk (rot 0 -> 1.2) while the
      // hand withdraws; the finished label stays visible (t = 1).
      penAt(hx + (tdx / tdn) * 0.12 * tap, hy - 0.09 * put - 0.05 * tap, hz + (tdz / tdn) * 0.12 * tap, 1, "penDown", 1.2 * lie);
      labelAt(180.85, D0 + 1.11, 70.1, 1, 0.45, 0.60); // pass-3.2 (A1c): kartu sama dgn S6b iter-1 (kontinuitas)
      // Debu melayang di atas meja: 3 puff fxPuff (300x300, t 0..1 = naik + memudar),
      // masing-masing naik 0,1 m sepanjang slot (offset f808/f814/f820).
      // Pass-3.2b (#1): w 0,5/0,4/0,45 -> 0,18/0,15/0,20 + y D0+1,35-1,5 -> D0+1,12-1,18
      // (debu halus DI ATAS MEJA, bukan di depan wajah — f826 v3.2 awan menutupi dagu/mulut+pena).
      for (const [px, py, pz, f0, w] of [
        [180.2, D0 + 1.15, 70.3, 808, 0.18],
        [181.2, D0 + 1.18, 69.8, 814, 0.15],
        [179.8, D0 + 1.12, 70.6, 820, 0.20],
      ] as const) {
        const u = win(f0, 867);
        if (u > 0) out.fx.push({ key: `puff${f0}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, q(u, 30)), x: px, y: py + 0.1 * u, z: pz, w, h: w });
      }
    }
  } else if (id === 7) { // PERANG + OXFORD (pass-3 §2 #19-20): MENUANG labu->labu, FLOR + CHAIN BERDUA
    // Pass-3.2 (A1d): flasks w 0.36 h 0.48 (0,6×). Rot signs FLIPPED vs pass-3.1
    // (pourer -0.45/-0.6, receiver +0.3): the old signs made both necks lean AWAY
    // from each other (geometry, W-CODE-32-EXEC-LOG) — flipped = necks lean toward
    // each other ("berhadapan"). Heights: pourer centre D0+1.57 (tetap — di 1.47
    // tepat setinggi mata, eye cover CHN 7.9% -> 13-32%); receiver S7a/S7b D0+1.18
    // (duduk di meja — realistis utk penerima; drop 0.29-0.38 m -> sudut aliran
    // -19/-21 deg, target >=15 deg). Labu di handAtD 0.52 (solver32 iterasi 1).
    const [chx, , chz] = handAtD(164, 71.5, 0.52);
    const pour = win(950, 975); // aliran naik f950-975, penuh sampai akhir S7b
    if (t < 1025 / 30) { // S7a f867-1025: two-shot tuang — FLOR WAJIB ada (pelajaran S7a v2)
      const step = win(950, 1000); // FLOR merapat ke CHN selama tuang (162 -> 163)
      const [fhx, , fhz] = handAtD(162 + step, 71.5, 0.52);
      place(FLOR, 162 + step, 71.5, { mode: "stand", expr: "grin", tilt: 8 * pour, wave: pour, headTilt: 6 * pour });
      place(CHN, 164, 71.5, { mode: "stand", expr: "grin", tilt: 8, wave: 1, headTilt: 4 * pour });
      // Penuang miring (rot -0.45) + penerima miring (rot +0.3); aliran mulut->mulut.
      out.fx.push({ key: "flask", cw: 300, ch: 400, draw: fxFlask, x: chx, y: D0 + 1.57, z: chz, w: 0.36, h: 0.48, rot: -0.45 * pour });
      if (pour > 0) out.fx.push({ key: "flaskRecv", cw: 300, ch: 400, draw: fxFlask, x: fhx, y: D0 + 1.18, z: fhz, w: 0.36, h: 0.48, rot: 0.3 * pour });
      if (pour > 0) flowThickAt(mouthAt(chx, D0 + 1.57, chz, -0.45 * pour), mouthAt(fhx, D0 + 1.18, fhz, 0.3 * pour), pour);
    } else { // S7b f1025-1059: pour CU — aliran + cairan penerima naik
      // Pass-3.2 (solver32 iterasi 1): FLOR 163 -> 163.3 (labu penerima keluar dari
      // tepi kanan, rim 19.9% -> 0%; sudut aliran -9 -> -21 deg).
      const [fhx, , fhz] = handAtD(163.3, 71.5, 0.52);
      place(FLOR, 163.3, 71.5, { mode: "stand", expr: "grin", tilt: 8 });
      place(CHN, 164, 71.5, { mode: "stand", expr: "grin", tilt: 10, wave: 1, headTilt: 4 });
      out.fx.push({ key: "flask", cw: 300, ch: 400, draw: fxFlask, x: chx, y: D0 + 1.57, z: chz, w: 0.36, h: 0.48, rot: -0.6 });
      out.fx.push({ key: "flaskRecv", cw: 300, ch: 400, draw: fxFlask, x: fhx, y: D0 + 1.18, z: fhz, w: 0.36, h: 0.48, rot: 0.3 });
      flowThickAt(mouthAt(chx, D0 + 1.57, chz, -0.6), mouthAt(fhx, D0 + 1.18, fhz, 0.3), 1);
      // PASS-2 (6b): the "takeover" burst was a big black asterisk (w 0.9) floating
      // above the flask (S7b f1040) — now a small glint (w 0.35) INSIDE the held
      // flask, same §8 rule as the S10b twist glint.
      if (t >= 1030 / 30 && t < 1054 / 30) burst("takeover", chx, D0 + 1.68, chz, 0.35, (t - 1030 / 30) / 0.8);
    }
  } else if (id === 8) { // MEMURNIKAN (pass-3 §2 #21-22): MENETESKAN pipet->cawan, lalu MENGANGKAT hasil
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
    // Pass-3: the v3 held flask is REPLACED by pipet + bench dish (the verb is MENETESKAN now,
    // not "hold the flask up"). FLOR stays at 162.25 (FIX #2 anchor lesson: props anchor to FLOR.x).
    const [fhx, fhy, fhz] = handAt(162.25, 71.5);
    if (t < 1178 / 30) { // S8a f1059-1178: dropper CU — pipet di tangan FLOR, tetes jatuh, ring tumbuh
      place(FLOR, 162.25, 71.5, { mode: "stand", expr: "grin", wave: 1, headTilt: 8 });
      place(CHN, 164, 72, { mode: "stand", expr: "grin" });
      // Dish on the bench directly below the hand (solver S8a cam: hand + dish both 68.6% x,
      // head 62.4% — pipet, dish and face share one CU). Pipet tip just above the dish.
      petri(fhx, D0 + 1.13, 71.5, 0.5, false, "petriDrop", true);
      const drop = win(1085, 1100); // tetes jatuh f1085-1100
      pipetAt(fhx, fhy, fhz, drop);
      if (drop > 0 && drop < 1) dropAt(fhx, D0 + 1.14 - 0.1 * drop, 71.5, drop);
      // Zona bening TUMBUH sebagai akibat tetes (ring f1100-1120) — the old "ok" burst is gone:
      // a burst appearing on its own was a prop effect, not a consequence of the drop.
      if (t >= 1100 / 30) {
        const ru = q((t - 1100 / 30) / (20 / 30), 30);
        out.fx.push({ key: `ring${ru}`, cw: 600, ch: 600, draw: (p) => fxRing(p, ru), x: fhx, y: D0 + 1.15, z: 71.5, w: 0.9, h: 0.9, flat: true });
      }
    } else { // S8b f1178-1207: MENGANGKAT hasil — medium diperketat, FLOR angkat cawan + menatap
      const u = win(1178, 1207); // lift f1178-1207
      place(FLOR, 162.25, 71.5, { mode: "stand", expr: "grin", wave: u, headTilt: -6 * u });
      place(CHN, 164, 72, { mode: "stand", expr: "grin" });
      // Pass-3.1 (M2): dish w 0.30 (0,6×) rim-hung — bench centre D0+1.19, hand centre
      // D0+1.36. (Cut f1178 hides the flat-bench-dish -> held-dish swap.)
      petri(fhx, D0 + 1.19 + (1.36 - 1.19) * u, 71.5, 0.30);
    }
  } else if (id === 9) { // PRODUKSI (pass-3 §2 #23-25): MENGISI botol berderet, lalu MENGANGKAT botol penuh
    // Deret isi = 5 labu Meja B x159-167, z73.2 (Pekerja B). The S9a/S9b cameras were
    // re-aimed south of Meja B in pass-3 (the v3 cameras aimed at Fleming (179, 71.5) +
    // the window, 16-20 m away); S9b became a TRACKING CU in pass-3.1 (M6, story.ts
    // fillX). Positions below use cam.right-relative hands like every other shot, so
    // they follow the camera. (The old S9a dish-to-window reveal + S9b hold-dish CU are
    // REPLACED by the filling per checkpoint §2 #23-24; the clear-zone payoff survives
    // in S9c below.)
    if (t < 1249 / 30) { // S9a f1207-1249: MENGISI botol #1 (160, 73.2) — level 0->1 f1215-1249
      const u = win(1215, 1249);
      const [hx, , hz] = handAt(160.8, 72.4);
      place(FLEM, 160.8, 72.4, { mode: "stand", expr: "grin", tilt: 6, wave: 1, headTilt: 8 });
      // Pass-3.1 (M1+M2): pour flask w 0.36 h 0.48, centre D0+1.52 (hand + h/2 − 0.15,
      // hand grips its middle — the old D0+1.60 put the hand at the flask's base edge);
      // mouth (D0+1.70) sits above bottle #1's mouth (D0+1.49) — steep diagonal stream
      // via flowThickAt, ~30% of frame long (solver S9a).
      // Pass-3.2 (A1d): rot -0.45 (dulu +0.45) — botol #1 di BARAT labu, jadi leher
      // miring ke barat (ke arah botol); +0.45 memiringkan leher ke timur, menjauh.
      out.fx.push({ key: "flask", cw: 300, ch: 400, draw: fxFlask, x: hx, y: D0 + 1.52, z: hz, w: 0.36, h: 0.48, rot: -0.45 });
      flowThickAt(mouthAt(hx, D0 + 1.52, hz, -0.45), [160, D0 + 1.49, 73.2], u);
      bottleAt(160, D0 + 1.24, 73.2, u, "bottle1");
      bottleAt(162.5, D0 + 1.24, 73.2, 0, "bottle2"); // deret menunggu: kosong
      bottleAt(165, D0 + 1.24, 73.2, 0, "bottle3");
    } else if (t < 1383 / 30) { // S9b f1249-1383: MENGISI #2-3 + MENGANGKAT botol penuh f1340-1370
      const fill2 = win(1249, 1285); // botol #2 (162.5, 73.2)
      const fill3 = win(1285, 1320); // botol #3 (165, 73.2)
      const set = win(1320, 1340); // labu tuang diturunkan ke meja
      const lift = win(1340, 1370); // angkat botol #3 penuh
      const fx = 160.8 + 2.5 * smooth((F - 1249) / 36) + 2.5 * smooth((F - 1285) / 35); // geser timur di deret
      const [hx, , hz] = handAt(fx, 72.4);
      place(FLEM, fx, 72.4, { mode: "stand", expr: "grin", tilt: 6, wave: 1, headTilt: 8 * (1 - lift) - 6 * lift });
      // Botol #1 penuh (dari S9a); #2 terisi f1249-1285; #3 terisi f1285-1320.
      bottleAt(160, D0 + 1.24, 73.2, 1, "bottle1");
      bottleAt(162.5, D0 + 1.24, 73.2, fill2, "bottle2");
      if (lift === 0) bottleAt(165, D0 + 1.24, 73.2, fill3, "bottle3");
      // Labu tuang di tangan selama mengisi, diturunkan ke meja f1320-1340, lalu tinggal di sana.
      const filling = F < 1320 ? (F < 1285 ? fill2 : fill3) : 0;
      const bx = F < 1285 ? 162.5 : 165;
      // Pass-3.1 (M1+M2): pour flask w 0.36 h 0.48, centre D0+1.52; set-down lowers it
      // 0.24 m so its base rests exactly on the bench top (D0+1.04) at set=1.
      // Pass-3.2: rot +0.45 DIPERTAHANKAN (botol #2/#3 di TIMUR labu — Fleming
      // berdiri di barat botol yang diisinya; +0.45 memiringkan leher ke timur).
      out.fx.push({ key: "flask", cw: 300, ch: 400, draw: fxFlask, x: hx, y: D0 + 1.52 - 0.24 * set, z: hz, w: 0.36, h: 0.48, rot: 0.45 * (1 - set) });
      if (filling > 0) flowThickAt(mouthAt(hx, D0 + 1.52, hz, 0.45), [bx, D0 + 1.49, 73.2], filling);
      // Angkat botol #3 penuh: naik dari meja ke tangan terangkat (t = 1, penuh).
      if (lift > 0) bottleAt(165 + (hx - 165) * lift, D0 + 1.24 + (1.55 - 1.24) * lift, 73.2 + (hz - 73.2) * lift, 1, "bottle3lift");
    } else { // S9c: wider, Oxford team joins, ring blooms on "bening."
      place(FLEM, 180, 71.5, { mode: "stand", expr: "grin" });
      // Pass-3.2 (B2): trio DIPERKET ke rentang 2.4 m (FLOR 178.8 / CHN 181.2) —
      // rentang lama 2.8 m tidak muat kepala >=8% di 9:16 (probe_wides.py).
      place(FLOR, 178.8, 72, { mode: "stand", expr: "grin" });
      place(CHN, 181.2, 72, { mode: "stand", expr: "grin" });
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
  } else if (id === 10) { // TWIST (pass-3): golden wide + group lift, handover to the rival, slow bow, toast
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
      // Pass-3 §2 #26: kelompok MENGANGKAT serentak f1400-1430 (wave 0->1 + prop naik).
      // Pass-3.2 (B2): klaster DIPERKET 0.42 -> 0.35 m (pusat 179.975): COL1 179.10,
      // FLOR 179.45, FLEM 179.80, CHN 180.15, PRYCE 180.50, COL2 180.85.
      // Z staggered dipertahankan (FLEM 71.4 depan, sayap 72.0). Kamera (180, 65.0)
      // fov 34 (story.ts): kepala 11.0-11.9% (probe_wides.py).
      const u = win(1400, 1430);
      place(FLEM, 179.80, 71.4, { mode: "stand", expr: "laugh", wave: u });
      place(FLOR, 179.45, 71.7, { mode: "stand", expr: "smile", wave: u });
      place(CHN, 180.15, 71.7, { mode: "stand", expr: "smile", wave: u });
      place(PRYCE, 180.50, 72.0, { mode: "stand", expr: "nervous", wave: u });
      place(COL1, 179.10, 72.0, { mode: "stand", expr: "laugh", wave: u });
      place(COL2, 180.85, 72.0, { mode: "stand", expr: "laugh", wave: u });
      // Pass-3.1 (M2): props 0,6× — flasks w 0.48 h 0.64, centre D0+1.60 at wave 1
      // (= hand + h/2 − 0.15); Flor's dish w 0.30 rim-hung (bench D0+1.19 -> hand D0+1.36).
      const [fhx, , fhz] = handAt(179.80, 71.4);
      const [chx10, , chz10] = handAt(180.15, 71.7);
      const [flx10, , flz10] = handAt(179.45, 71.7);
      out.fx.push({ key: "flask", cw: 300, ch: 400, draw: fxFlask, x: fhx, y: D0 + 1.2 + (1.60 - 1.2) * u, z: fhz, w: 0.48, h: 0.64 });
      out.fx.push({ key: "flaskChn", cw: 300, ch: 400, draw: fxFlask, x: chx10, y: D0 + 1.2 + (1.60 - 1.2) * u, z: chz10, w: 0.48, h: 0.64 });
      petri(flx10, D0 + 1.19 + (1.36 - 1.19) * u, flz10, 0.30);
    } else if (t < 1600 / 30) { // S10b f1542-1600: MENYERAHKAN (pass-3.2 §2 #27 + A1f) — split-CU, labu pindah tangan f1542-1575
      const u = win(1542, 1575); // handover 0 Fleming -> 1 rival
      const px = 183.8 - 2.6 * u; // PRYCE steps in (183.8 -> 181.2) to receive
      // Pass-3.2 (A1f): BOTH face each other in SIDE push — FLEM mirror:true (facing
      // east, toward PRYCE) + PRYCE mirror:false (facing west, toward FLEM), hands
      // side-push [540, 350] (world (180.52 / 180.68, D0+1.35) at u=1). The old
      // front-view handover put both hands + the flask on one line the two-shot
      // camera could not frame (heads ~6%, flask at the edge). bodySide has no
      // headTilt/wave — the handover reads through the flask + the step-in.
      place(FLEM, 180.0, 71.5, { mode: "stand", expr: "laugh" },
        { mode: "push", pose: 1, hand: [540, 250 - 106 * u] }, { side: true, mirror: true });
      place(FLOR, 176.8, 72, { mode: "stand", expr: "smile" });
      place(CHN, 182.8, 73, { mode: "stand", expr: "smile" }); // off-frame witness (was 180.6, overlapping PRYCE's lane at 181.8)
      place(PRYCE, px, 72.5, { mode: "stand", expr: "nervous" },
        { mode: "push", pose: 1, hand: [700, 250 - 106 * u] }, { side: true, mirror: false });
      // Flask travels FLEM's hand -> PRYCE's hand (final position). Side-push hand
      // world pos = char + cam.right * (±0.5184) ([540,250]: (540-300)*0.00216;
      // - for FLEM mirror:true, + for PRYCE mirror:false), y D0+1.566.
      // Flask w 0.48 h 0.64, centre D0+1.57 (= raised hand D0+1.566 — tangan MENGGENGGAM
      // TENGAH labu, bukan tepi bawahnya).
      // Pass-3.2b (#5): tangan [540,350] (D0+1,35) -> [540,250] (D0+1,566) + labu 1,60 -> 1,57
      // — f1567 v3.2: labu BERDIRI di meja (tangan di tepi bawah labu = terbaca duduk di meja).
      // Solver32 (probe_32b, V1): tangan FLEM (46,5%, 49,4%) + PRYCE (29,8%, 48,4%) di tengah
      // labu (32,1%, 48,4%), gap dasar labu-ke-meja +3,5pt, cover wajah 0%/0%.
      const fhx10 = 180.0 - cam.right.x * 0.5184, fhz10 = 71.5 - cam.right.z * 0.5184;
      const phx10 = 181.2 + cam.right.x * 0.5184, phz10 = 72.5 + cam.right.z * 0.5184;
      const lx = fhx10 + (phx10 - fhx10) * u, lz = fhz10 + (phz10 - fhz10) * u;
      // Labu y TETAP D0+1,57 sepanjang S10b (bukan naik dari meja): S10a sudah mengangkatnya
      // ke 1,60 di f1542; tangan side-push di 1,566 sejak awal shot — labu harus di tangan
      // sejak f1542, bukan naik dari meja (naik = teleport 0,4 m di cut S10a->S10b).
      // Pass-3.2c (#5): labu NAIK +0,23*u (pusat 1,57 -> 1,80) + tangan naik mengikuti
      // (canvas-y 250 -> 250-106u, tangan tetap di TENGAH labu) — gap dasar labu ke
      // garis tepi jauh meja: +0,5% -> +4,2% (probe_32c_final V5f), labu terbaca
      // MELAYANG/DIPEGANG, bukan berdiri. Naik GRADUAL dengan u (0 di f1542) = tanpa
      // teleport di cut S10a->S10b. PRYCE hand target-x 540 -> 700: tangannya di
      // f1567 masih 6,4% di kiri labu (tangan belum sampai — serah-terima baru 85%);
      // 700 menempatkannya DI labu (37,7%, 44,0%). FLEM [540, ...] sudah di labu.
      out.fx.push({ key: "flask", cw: 300, ch: 400, draw: fxFlask, x: lx, y: D0 + 1.57 + 0.23 * u, z: lz, w: 0.48, h: 0.64 });
      if (t >= 1542 / 30 && t < 1567 / 30) {
        if (TWIST_BURST === "glint") {
          // rework staging v3 (§8 flipped): SMALL glint AT the held flask (w 0.35),
          // not the old ring on the bench dish and not the big starburst — the
          // Cannonballs #16 reference supports a small glint on the object.
          // Pass-3.2c (#5): glint mengikuti kenaikan labu (+0.23u).
          burst("glint", lx, D0 + 1.57 + 0.23 * u, lz, 0.35, (t - 1542 / 30) / 0.83);
        } else {
          burst("twist", lx, D0 + 1.57 + 0.23 * u, lz, 1.1, (t - 1542 / 30) / 0.83);
        }
      }
    } else if (t < 1780 / 30) { // S10c: rival CU — shock, then nervous, slow bow across the shot (pass-3 §2 #28)
      place(FLEM, 179, 71.5, { mode: "stand", expr: "laugh" });
      place(FLOR, 176.8, 72, { mode: "stand", expr: "smile" });
      // v3 fix batch 3 (33): CHN is NOT staged in S10c — at (182, 72), 0.2 m from Pryce,
      // his head peeked in at the left edge (21.7%) of the tight CU (S10c f1700). The CU
      // is Pryce alone. (FLOR at 176.8 is off-frame and harmless; FLEM likewise.)
      // Pass-3: slow bow headTilt 0->10 SEPANJANG shot f1600-1700 (BUKAN pop di f1700).
      // The expr swap shock->nervous at f1700 stays (it answers the VO), but the MOTION is the bow.
      const bow = win(1600, 1700);
      place(PRYCE, 181.8, 72, { mode: "stand", expr: t >= 1700 / 30 ? "nervous" : "shock", headTilt: 10 * bow });
    } else { // S10d f1780-1811: TOAST (pass-3 §2 #29) — semua wave:1 + prop, angkat serentak
      // Pass-3.2 (B2): klaster DIRAPATKAN ke rentang 2.0 m — FLOR 179.5, FLEM 180.0,
      // CHN 181.0, PRYCE 181.5 (dulu FLOR 178.2 / FLEM 179 / CHN 181.8 / PRYCE 182.8,
      // rentang 4.6 m). Z dipertahankan (FLEM 71.5, FLOR/CHN 72, PRYCE 72.5).
      // Kamera lurus dari selatan (180.4, 63.3) fov 34 (story.ts, probe_wides.py):
      // kepala 8.5-9.5%, cawan FLOR UTUH 87.7-96.8%.
      const u = win(1780, 1811); // toast lift across the whole shot
      place(FLEM, 180.0, 71.5, { mode: "stand", expr: "laugh", wave: u });
      place(FLOR, 179.5, 72, { mode: "stand", expr: "smile", wave: u });
      place(CHN, 181.0, 72, { mode: "stand", expr: "smile", wave: u });
      place(PRYCE, 181.5, 72.5, { mode: "stand", expr: "nervous", headTilt: 6 * (1 - u), wave: u });
      // Pass-3.1 (M2): props 0,6× — flasks w 0.48 h 0.64 (centre D0+1.60 at wave 1),
      // dishes w 0.30 rim-hung (bench D0+1.19 -> hand D0+1.36).
      const [fhx, , fhz] = handAt(180.0, 71.5);
      const [chx10, , chz10] = handAt(181.0, 72);
      const [flx10, , flz10] = handAt(179.5, 72);
      const [prx10, , prz10] = handAt(181.5, 72.5);
      out.fx.push({ key: "flask", cw: 300, ch: 400, draw: fxFlask, x: fhx, y: D0 + 1.2 + (1.60 - 1.2) * u, z: fhz, w: 0.48, h: 0.64 });
      out.fx.push({ key: "flaskChn", cw: 300, ch: 400, draw: fxFlask, x: chx10, y: D0 + 1.2 + (1.60 - 1.2) * u, z: chz10, w: 0.48, h: 0.64 });
      petri(flx10, D0 + 1.19 + (1.36 - 1.19) * u, flz10, 0.30);
      petri(prx10, D0 + 1.19 + (1.36 - 1.19) * u, prz10, 0.30, false, "petriPryce");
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

