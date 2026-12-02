// Timeline of the penisilin short (serial "Yang Diremehkan, Ternyata…" #1): shots timed to audio/words.json
// (164 kinetic words after number collapsing "dua ratus"->"200", 60.37 s), camera grammar from the Kentang v3 template:
// continuous slow push-ins; symmetric ease-in-out glides ~23 f; big reframes are cuts; impacts are 7-frame
// kicks that flip sign every frame; no hand-held float.
// Year shown on screen: 1928 (STUDY.md — never a day date: sources disagree 3 vs 28 Sep).
// Places (bridge world coords, ground y = D0 = 6): the St Mary's lab bench re-uses the FIELD zone around
// [180, D0, 70] (bench top D0+1.04, dishes on top, wall + window behind at z 92); characters stand behind
// the bench at z ~71.5 like behind a counter. The bridge/town/river geometry stays in the world but no
// camera ever looks at it.
export const FPS = 30;
export const TOTAL = 1811; // ceil(60.37 * 30) — VO v2 (Edge ArdiNeural, mix 60.366479 s)
export const D0 = 6.0; // ground height (m)
export const HALF = 27;
export const FILES = [-1.65, -0.55, 0.55, 1.65];
export const ROW_GAP = 1.3;
export const COUNT = 74;
export const PARK: V3 = [70, D0, -75];
export const FIELD: V3 = [180, D0, 70]; // lab bench centre (re-uses the Kentang field zone)
export const GATE: V3 = [150, D0, 48]; // field gate + ST MARY'S sign
export const SQUARE: V3 = [0, D0, 44]; // town square (unused by the penisilin staging)
export const BENCH: V3 = [180, D0, 70]; // lab bench centre
export const DISH_X = [174, 176.2, 178.4, 180.6, 182.8, 185]; // petri dishes on the bench, z ~70
export const MOLD_DISH = 180.6; // the contaminated dish (green mould + clear zone)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};

// ---------------- story physics (kept from the bridge template; penisilin uses no deck physics) ----------------
export const front = (tau: number) => 26 - 1.6 * (tau - 4.4);
export const marchPhase = (tau: number) => ((tau % 1) + 1) % 1;
export const SNAP = 51.40; // "200" — the 200-juta twist beat; also the impact kick time
export const DROP0 = 36.35, DROP1 = 36.95;
export const amp = (tau: number) =>
  lin([[14.85, 0], [17.8, 0.07], [21.4, 0.13], [27.4, 0.26], [33.0, 0.46], [SNAP, 0.55], [SNAP + 0.35, 0.0]], tau);
export const stomp = (tau: number) => lin([[21.4, 1.0], [27.4, 1.35], [33, 1.5]], tau);
export const shapeZ = (z: number) => (Math.abs(z) < HALF ? Math.cos((Math.PI * z) / (2 * HALF)) : 0);
export const dropW = (z: number) => smooth((20 - z) / 26);
export const dropU = (tau: number) => (tau < DROP0 ? 0 : Math.min(1, ((tau - DROP0) / (DROP1 - DROP0)) ** 2));
export const DROP_H = 6.6;

export type BridgeState = { bounce: number; drop: number; snap: number; collapsed: boolean };
export const deckY = (z: number, b: BridgeState) => D0 + b.bounce * shapeZ(z) - b.drop * DROP_H * dropW(z);

// ---------------- shots (frames from words.json v2; sentence ends: 103/358/456/574/692/867/1059/1207/1400/1566/1806) ----------------
// v2 has 11 sentences for 10 shots: shot 10 holds S10+S11 (twist + callback, both golden).
// Reveal "Penicillium" (41.62 s, f 1249) lands 42 f into shot 9 — the diagram-dunia / clear-zone shot.
// The v1 night "forgotten" shot is gone: the 10-year clause now ends S6 (dust fx in cast.ts shot 6).
export type Light = "day" | "golden" | "night";
export type Crowd = "field" | "square" | "garden" | "nightfield" | "none";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number; towns?: boolean };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 114, light: "golden", crowd: "field", tau: (t) => t }, // HOOK: golden bench, Fleming + Pryce, dishes — "hampir masuk tempat sampah"
  { id: 2, a: 114, b: 358, light: "day", crowd: "square", tau: (t) => t, towns: true }, // 1928: flash -> lab, Fleming returns from holiday, messy dishes
  { id: 3, a: 358, b: 456, light: "day", crowd: "field", tau: (t) => t }, // EJEKAN: colleagues laugh, "buang saja, cawan kotor itu cuma sampah"
  { id: 4, a: 456, b: 574, light: "day", crowd: "field", tau: (t) => t }, // DISELAMATKAN: Fleming holds the dish out, saves it from the Lysol tray
  { id: 5, a: 574, b: 692, light: "day", crowd: "field", tau: (t) => t }, // PENASARAN: Fleming CU, spark on "penasaran", ring blooms on "mati"
  { id: 6, a: 692, b: 867, light: "day", crowd: "field", tau: (t) => t }, // PENAMAAN: dish CU, name beat on "penisilin", fails to purify, 10 years lost (dust)
  { id: 7, a: 867, b: 1059, light: "day", crowd: "field", tau: (t) => t }, // PERANG + OXFORD: Florey & Chain take over
  { id: 8, a: 1059, b: 1207, light: "day", crowd: "field", tau: (t) => t }, // MEMURNIKAN: flask, real medicine, D-Day beat
  { id: 9, a: 1207, b: 1400, light: "day", crowd: "field", tau: (t) => t }, // REVEAL: dish CU, "Penicillium" (f 1249), clear zone on "bening"
  { id: 10, a: 1400, b: TOTAL, light: "golden", crowd: "field", tau: (t) => t }, // TWIST: golden wide, "200 JUTA" (f 1542) + callback — the dirty dish changed medicine forever
];
/** crossfades (frames) at place/time changes; a white 4-frame flash at the start of shot 2 (the 1928 card) */
export const XFADE: Record<number, number> = { 2: 8, 4: 8, 6: 8, 8: 8, 9: 8, 10: 8 };
export const FLASH_AT = 114;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** layers to draw at frame f: base shot, plus the next shot fading in during a crossfade */
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

/** penisilin world is static: no deck bounce, no collapse, no snap */
export const bridgeState = (id: number, t: number): BridgeState => ({ bounce: 0, drop: 0, snap: 0, collapsed: false });

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
/** reference camera ease: symmetric smootherstep (attack = release, ~10 f each on a 23 f move) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
const Fz = (id: number, f: number) => front(SHOTS[id - 1].tau(T(f)));
/** push-in factor since f0: the subject grows ~rate per frame; `punch` raises it (with 8 f soft edges) for the first n frames */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
/** dolly push: camera slides toward the look point by factor k */
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
/** zoom push (camera stays put, for lenses next to walls/houses): tan(fov/2) shrinks by k */
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });
/** a roll-only move on top of an existing framing */
const rolled = (s: (f: number) => Shot, roll: number) => (f: number): Shot => ({ ...s(f), roll });

// near-left anchorage where the bolt lives (kept for world.ts; inert in the penisilin world)
export const ANCHOR: V3 = [-2.7, D0 + 0.62, -37];
export const snapEnd = (snap: number): V3 => {
  const u = easeOut(snap);
  return [ANCHOR[0] - 0.6 * u, ANCHOR[1] + 5.5 * u - 2.0 * u * u, ANCHOR[2] + 4.5 * u];
};

// ---- framings (f -> camera); each pushes in from the frame its key starts ----
// Bench top is D0+1.04, dishes at z ~70, characters behind the bench at z ~71.5.
// shot 1 (hook, golden bench): wide of Fleming + Pryce at the bench -> MS of the two
const S1a = (f: number) => dolly([173, D0 + 2.6, 58], [180, D0 + 1.4, 70], pushK(f, 0, 0.0025), { fov: 44 });
const S1b = (f: number) => dolly([177, D0 + 1.9, 63], [180, D0 + 1.5, 70], pushK(f, 40, 0.002), { fov: 40, roll: -0.03 });
// shot 2 (1928 lab): high crane down to the bench -> MS, Fleming lifts the dish on "mendapati" (f 290)
const S2a = (f: number) => zoom([180, D0 + 8, 56], [180, D0 + 1, 70], 50, pushK(f, 114, 0.002));
const S2b = (f: number) => zoom([176, D0 + 3.5, 62], [179, D0 + 1.3, 70], 42, pushK(f, 235, 0.002));
const S2c = (f: number) => dolly([177.5, D0 + 2.2, 64], [180, D0 + 1.2, 70], pushK(f, 284, 0.002, 0.006, 30), { fov: 40 });
// shot 3 (ejecting colleagues): MS Fleming + laughing colleagues -> closer on "buang saja" (f 395)
const S3a = (f: number) => dolly([176, D0 + 2.0, 63], [179.5, D0 + 1.5, 70], pushK(f, 358, 0.0025), { fov: 40 });
const S3b = (f: number) => dolly([178, D0 + 1.9, 65], [180, D0 + 1.5, 70], pushK(f, 390, 0.002), { fov: 36 });
// shot 4 (saved from Lysol): MS Fleming + colleagues -> cut to the held-out dish on "membuangnya" (f 493)
const S4a = (f: number) => dolly([176, D0 + 2.0, 63], [179.5, D0 + 1.5, 70], pushK(f, 456, 0.0025), { fov: 40 });
const S4b = (f: number) => dolly([178.5, D0 + 1.8, 66], [180, D0 + 1.1, 70], pushK(f, 493, 0.0025), { fov: 36 });
// shot 5 (curiosity): Fleming CU, punch push on "penasaran" (f 579)
const S5a = (f: number) => dolly([178.8, D0 + 2.0, 66.5], [180, D0 + 1.7, 70], pushK(f, 574, 0.002, 0.006, 35), { fov: 34 });
// shot 6 (naming): dish CU -> closer on "penisilin" (f 747)
const S6a = (f: number) => dolly([179.1, D0 + 1.9, 67.5], [180.6, D0 + 1.05, 70], pushK(f, 692, 0.0025), { fov: 34 });
const S6b = (f: number) => dolly([179.9, D0 + 1.6, 68.3], [180.6, D0 + 1.05, 70], pushK(f, 740, 0.002), { fov: 30 });
// shot 7 (war + Oxford): MS Florey & Chain -> cut on "mengambil alih" (f 1031)
const S7a = (f: number) => dolly([174, D0 + 2.4, 60], [180, D0 + 1.5, 70], pushK(f, 867, 0.002), { fov: 42 });
const S7b = (f: number) => dolly([177, D0 + 2.0, 64], [180, D0 + 1.3, 70], pushK(f, 1025, 0.0025), { fov: 38 });
// shot 8 (purifying): MS Florey & Chain + flask -> wider on the D-Day beat (f 1184)
const S8a = (f: number) => dolly([176.5, D0 + 2.1, 63.5], [180, D0 + 1.4, 70], pushK(f, 1059, 0.002), { fov: 40 });
const S8b = (f: number) => dolly([172, D0 + 3, 58], [180, D0 + 1.2, 70], pushK(f, 1178, 0.002), { fov: 44 });
// shot 9 (reveal): dish CU -> closer on "Penicillium" (f 1249) -> cut wider on "bening" (f 1389)
const S9a = (f: number) => dolly([179.1, D0 + 1.9, 67.5], [180.6, D0 + 1.05, 70], pushK(f, 1207, 0.0025), { fov: 34 });
const S9b = (f: number) => dolly([179.9, D0 + 1.6, 68.3], [180.6, D0 + 1.05, 70], pushK(f, 1243, 0.002), { fov: 30 });
const S9c = (f: number) => dolly([177.6, D0 + 2.2, 64], [180.6, D0 + 1.2, 70], pushK(f, 1383, 0.002), { fov: 38 });
// shot 10 (twist): high golden wide over the bench -> cut to MS on "200" (f 1542)
const S10a = (f: number) => dolly([168, D0 + 9, 52], [181, D0 + 1, 71], pushK(f, 1400, 0.0016), { fov: 46 });
const S10b = (f: number) => dolly([174, D0 + 4, 60], [180, D0 + 1.3, 70], pushK(f, 1542, 0.002), { fov: 42 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 40, dur: 30, s: S1b },
  ],
  2: [
    { f: 114, s: S2a },
    { f: 235, dur: 18, s: S2b },
    { f: 284, dur: 20, s: S2c },
  ],
  3: [
    { f: 358, s: S3a },
    { f: 390, dur: 20, s: S3b },
  ],
  4: [
    { f: 456, s: S4a },
    { f: 493, cut: true, s: S4b }, // cut on "membuangnya"
  ],
  5: [{ f: 574, s: S5a }],
  6: [
    { f: 692, s: S6a },
    { f: 740, dur: 20, s: S6b },
  ],
  7: [
    { f: 867, s: S7a },
    { f: 1025, cut: true, s: S7b }, // cut on "mengambil alih"
  ],
  8: [
    { f: 1059, s: S8a },
    { f: 1178, cut: true, s: S8b }, // cut on the D-Day beat
  ],
  9: [
    { f: 1207, s: S9a },
    { f: 1243, dur: 20, s: S9b }, // glide onto "Penicillium"
    { f: 1383, cut: true, s: S9c }, // cut on "bening"
  ],
  10: [
    { f: 1400, s: S10a },
    { f: 1542, cut: true, s: S10b }, // cut on "200"
  ],
};

// impact kicks: the image offset flips sign every frame, decays to 0 in 7 f; they start on the first frame
// at/after the event. One kick: "200" (51.40 s, f 1542) — the camera shakes as the 200-juta number lands.
const KICKS: [number, number][] = [[SNAP, 1.0]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
/** frame at which the current key's move has finished (for picking billboard views per key, not per frame) */
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

// ---------------- lens: depth of field + foreground framing ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
const eyesAt = (x: number, z: number) => (f: number): V3 => [x, D0 + 1.6, z];
const dishAt = (x: number, z: number) => (f: number): V3 => [x, D0 + 1.05, z];
export const DOF: Dof[] = [
  { f: 0, cInf: 12, focus: eyesAt(180, 70) }, // hook MS: Fleming + Pryce sharp, bench soft
  { f: 40, dur: 30, cInf: 14, focus: eyesAt(180, 70) },
  { f: 114, cInf: 0 }, // lab establishing (crane down)
  { f: 284, dur: 20, cInf: 10, focus: eyesAt(180, 70) }, // Fleming lifts the dish
  { f: 358, cInf: 10, focus: eyesAt(179.5, 70) }, // ejekan MS
  { f: 390, dur: 20, cInf: 12, focus: eyesAt(180, 70) }, // closer on "buang saja"
  { f: 456, cInf: 10, focus: eyesAt(179.5, 70) }, // saved-from-Lysol MS
  { f: 493, cInf: 12, focus: dishAt(180, 70) }, // held-out dish
  { f: 574, cInf: 14, focus: eyesAt(180, 70) }, // curiosity CU
  { f: 692, cInf: 14, focus: dishAt(180.6, 70) }, // naming dish CU
  { f: 740, dur: 20, cInf: 14, focus: dishAt(180.6, 70) },
  { f: 867, cInf: 10, focus: eyesAt(180, 70) }, // Oxford MS
  { f: 1025, cInf: 12, focus: eyesAt(180, 70) }, // "mengambil alih" CU
  { f: 1059, cInf: 10, focus: eyesAt(180, 70) }, // purifying MS
  { f: 1178, cInf: 0 }, // D-Day beat wide
  { f: 1207, cInf: 14, focus: dishAt(180.6, 70) }, // reveal dish CU
  { f: 1243, dur: 20, cInf: 14, focus: dishAt(180.6, 70) }, // "Penicillium" closer
  { f: 1383, cInf: 12, focus: dishAt(180.6, 70) }, // "bening" wider
  { f: 1400, cInf: 0 }, // twist wide
  { f: 1542, cInf: 10, focus: eyesAt(180, 70) }, // "200" MS
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
/** what the lens focuses on (DOF): the DOF table's focus point, else the camera look point */
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};

/** near framing objects: none in v1 (bench framings are kept clear of the lens) */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
