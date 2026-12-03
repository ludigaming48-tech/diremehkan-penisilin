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

/** §8 (FLIPPED in rework staging v3, parent decision 3 Des — S10a/S4b rejected by L,
 *  colour order CERAH+JRENG; the §8 PREP defaults are superseded):
 *  S6A_HAND — S6a ECU gets Fleming's hand entering from the bottom (dish close-up
 *  with hand + tool context instead of an empty plate; alt camera S6aAlt below;
 *  Fleming stands at (180.6, 68.8) — see the S6aAlt comment for the z correction).
 *  TWIST_BURST — "glint": a SMALL glint (w 0.35) AT the held flask (f1542-1567),
 *  not the starburst; the Cannonballs #16 reference supports a small glint on the
 *  object, not a big starburst. */
export const S6A_HAND = true;
export const TWIST_BURST: "starburst" | "glint" = "glint";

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

// ---- framings v3 (REBUILD-V3-DESIGN §4; every framing verified against the 3D frame
// checker /tmp/frame-check.py — ALL OK: no character cut at the frame edge in any MS/wide,
// face >= 20% in every single-face CU). Deviations from the design's raw coordinates are
// documented in REBUILD-V3-CHECKPOINT.md (9:16 portrait cannot fit the design's spans).
// Bench top is D0+1.04, dishes at z ~70, characters behind the bench at z ~71.5.
// shot 1 (hook, golden bench): low-angle wide, Fleming lifts the dish; cut to face CU
const S1a = (f: number) => dolly([173, D0 + 1.5, 60], [180, D0 + 1.9, 71.5], pushK(f, 0, 0.002), { fov: 48 }); // v3 fix batch 2 (solver-verified, cand G): old cam (172, D0+0.7, 59) fov 50 put 48% flat ceiling + 25% flat bench-front in frame, heroes only heads (bench-clear +0.25 m); new cam is higher+closer: FLEM head (63%, 51%) + CHEST (63%, 56%, clear +0.30 m), dish (68%, 45%) on the raised hand, PRYCE (31%, 52%), ceiling ~29%. Menara cawan (189) falls out of frame (proven impossible to keep with a big hero in 9:16) — the gag survives in S2a/S10a wides.
const S1b = (f: number) => dolly([179.6, D0 + 1.85, 69.6], [180, D0 + 1.44, 71.5], pushK(f, 55, 0.002), { fov: 30 }); // PASS-2 (6e, solver): look y D0+1.8 -> D0+1.44 = TRUE head centre (pola S10c) — the old look sat 0.36 m ABOVE the head centre, pushing the eyes to 80.2% y, exactly under the "HAMPIR" caption (band 79-84%, s01b f80). Now: eye 44.2%, mouth 60.5%, chin 72.6% — the whole face clears the caption (it crosses the neck/chest only); window becomes a top band (sill 16%). Face stays a giant CU (crown 26%).
// shot 2 (1928 lab): establishing from the SW corner -> walk-in MS (Fleming crosses the whole
// frame right-to-left, background slides east->west) -> lift MS on "mendapati" (f 290)
const S2a = (f: number) => dolly([179.75, D0 + 2.3, 64], [179.75, D0 + 1.3, 72.5], pushK(f, 114, 0.0015), { fov: 36 }); // PASS-2 [8] (B8c, perintah L 3 Des 15:25 — kamera terlalu jauh): straight-on dari selatan, 8 m dr tokoh (dulu 19 m, fov 52 — kepala cuma 2.4% di still f150). Solver: FLEM 10.3% (21%), PRYCE 9.7% (77%), jendela UTUH di frame (7-88% x, 27% y) + jam 13% — kamera lurus membuat jendela (tepat di sumbu pandang) kembali masuk, yg hilang di semua kandidat diagonal. Idle ikut pindah ke bawah jendela (cast.ts) — tanpa itu jendela & tokoh berjarak 20 deg & tak muat di fov 36. Plafon keluar frame (bagus). Growth chart (x 162) tetap di luar frame — diterima, bukan elemen S2a.
const S2b = (f: number) => dolly([176, D0 + 2.2, 57], [182.5, D0 + 1.1, 65], pushK(f, 200, 0.001), { fov: 48 }); // rework staging v3 (§9 solver, CAND-A): front-walk — Fleming marches IN FRONT of the bench (z 64.5, cast.ts), so the legs can never hide behind the slab. Crossing 0.1% (f200) -> 23.1% (f240) -> 85.8% (f280), feet 57.8-67.5% y. PRYCE out of frame (112-116%) by design — this is Fleming's walk-in.
const S2c = (f: number) => dolly([177, D0 + 2.0, 63], [180, D0 + 1.6, 71], pushK(f, 284, 0.002, 0.006, 30), { fov: 40 });
// shot 3 (ejecting colleagues): side 3/4 from the SE -> wind-up cut -> TRACKING the thrown dish
// (look = dish position on its parabola) -> wide from the south on the bin + laughing colleagues
const S3a = (f: number) => dolly([188, D0 + 2.2, 62], [178.5, D0 + 1.6, 71.5], pushK(f, 358, 0.002), { fov: 48 });
const S3b = (f: number) => dolly([180.5, D0 + 1.9, 68], [176.8, D0 + 1.6, 71.8], pushK(f, 394, 0.002), { fov: 30 }); // v3 fix batch 3b (verifikasi f414): the old S3b camera (182.5, 66.5, fov 36) was too wide for a "solo cut-in" — 2 heads at the left edge + 70% empty bench/floor. New CU on COL1: solver (pose=1) COL1 head (41.5%, 55.2%) + chest (41.6%, 66.7%), dish (73.5%, 41.9%) up-right of the head, FLEM out of frame (solo cut-in as intended).
/** the thrown dish on its parabola: P0 (f414) -> bin mouth P1 (f435), apex +0.9 m mid-flight.
 *  v3 fix batch 3 (§9): P0 = the dish in COL1's hand at the end of the S3b wind-up
 *  (hand canvas (58, 246) at pose 1 -> world (176.44, D0+1.58, 71.62) + dish radius 0.25),
 *  NOT the old floating (176.8, D0+2.2, 71.5) — so no jump across the S3b->S3c cut. */
export const dishArc = (f: number): V3 => {
  const u = clamp01((f - 414) / 21);
  return [176.44 + (174.5 - 176.44) * u, D0 + 1.83 + (1.0 - 1.83) * u + 0.9 * 4 * u * (1 - u), 71.62 + (64.5 - 71.62) * u];
};
const S3c = (f: number): Shot => {
  // v3 fix batch 3 (§9 solver): tracking-wide — the old camera sat ON the dish (50%, 50%)
  // with the bin (479%) + all characters off-frame. Pull back + pan toward the bin so the
  // dish (~45%), the bin mouth (~94%) and COL1's head (~6%) are all in frame at f425.
  const d = dishArc(f);
  return { pos: [182, D0 + 2.5, 59], look: [d[0] + (174.5 - d[0]) * 0.3, d[1] + (D0 + 1.2 - d[1]) * 0.3, d[2] + (64.5 - d[2]) * 0.3], fov: 60 };
};
const S3d = (f: number) => dolly([174.5, D0 + 2.2, 58], [176, D0 + 1.2, 68], pushK(f, 435, 0.001), { fov: 50 });
// shot 4 (saved from Lysol): reach MS -> cut to the held-out dish CU (dish lowers to the bench f540-574)
const S4a = (f: number) => dolly([178, D0 + 2.0, 60], [179.0, D0 + 1.5, 71], pushK(f, 456, 0.002), { fov: 50 }); // v3 fix batch 3 (§9 solver): look west (179.5->179.0) — COL1 (176.8) was half cut off at the right edge (95%); now COL1 87%, FLEM 51%, COL2 8%.
// v3 fix (cacat 2, solver-verified): the old S4b camera put the dish 0.6 m from the lens
// (298%W, covering Fleming's face). New camera pulls back to 65.5 so the held dish
// (179.44, D0+1.94, 68.48) lands at (30%, 42%) 46%W and Fleming's head at (76%, 50%) — 10% gap.
// v3 fix batch 3 (§9 solver): the dish now sits AT the raised hand (cast.ts, rumus #11) —
// that lands at (97.5%, 48%) with this look, half cut off. Look moves west 179.5->178.8:
// dish (59%, 48%), head (39%, 55%); set-down ends at (179.2, D0+1.15, 70.2) -> (25%, 71%).
const S4b = (f: number) => dolly([179.0, D0 + 2.0, 65.5], [178.8, D0 + 1.6, 71.5], pushK(f, 493, 0.002), { fov: 32 });
// shot 5 (curiosity): lean-over side at the microscope (Fleming staged at the east end) -> 3/4 CU
const S5a = (f: number) => dolly([185.5, D0 + 2.0, 65], [186.9, D0 + 1.45, 71.9], pushK(f, 574, 0.002, 0.006, 35), { fov: 42 }); // PASS-2 FIX (F1): kamera TAK BERUBAH — yg berubah hanya posisi Fleming di cast.ts (186.8 -> 186.6, 0.2 m ke barat). Solver F1: mata (55.9%, 49.1%) vs eyepiece (49.3%, 43.0%), stage jelas 5.9% di kiri mulut, tabung+base mikroskop utuh di kiri kepala. (Komentar solver B lama dihapus — prediksinya "0.3% apart" benar di angka tapi SALAH dibaca: kepala menutupi mikroskop & stage melintasi mulut. Solver bukan bukti.)
const S5b = (f: number) => dolly([180.5, D0 + 2.0, 69.4], [180.2, D0 + 1.6, 71.0], pushK(f, 625, 0.002), { fov: 28 }); // v3 fix batch 3 (§9 solver): look up to head height (D0+1.3->1.6) + camera back 0.5 m — head fully in frame (31-81%), PENICILLIUM label out of frame.
// shot 6 (naming): top-down dish ECU (~65 deg, NOT 90) -> MS grin->fail -> CUT to low angle from
// the bench surface (NEW setup: Fleming from below + 1928 calendar + dust in the window light)
const S6a = (f: number) => dolly([180.6, D0 + 3.1, 69.0], [180.6, D0 + 1.05, 70], pushK(f, 692, 0.002), { fov: 30 });
// §8 (S6A_HAND, flipped true in rework staging v3): a lower, landai-er top-down so
// Fleming's hand can enter from the bottom edge while the dish stays centred (50%, 56%)
// and the label stays readable (50%, 44%). CORRECTION to the old comment: at z=68.0 the
// hand is at (91%, 140%) — OUT of frame, not "(78%, 97%)". Fleming must stand at
// (180.6, 68.8) (cast.ts S6a): hand (83.2%, 92.4%) in frame, head top (50%, 86.6%)
// peeking in at the bottom edge, chest at the edge (50%, 100.1%).
const S6aAlt = (f: number) => dolly([180.6, D0 + 4.2, 67.5], [180.6, D0 + 1.1, 70.2], pushK(f, 692, 0.002), { fov: 40 }); // rework v3: look REVERTED to 180.6 — the +0.3E pan (milestone 3) moved the dish RIGHT to 60% (the north-looking camera's right is -x, so a look-east pan shifts the scene right, not left) and barely moved the hand (billboard-sticky). The hand fix is Fleming +0.1E in cast.ts instead — the hand moves with the character 1:1.
const S6b = (f: number) => dolly([184.5, D0 + 1.9, 67.5], [179.8, D0 + 1.44, 71], pushK(f, 747, 0.002), { fov: 36 }); // rework staging v3 (§9 solver, E1 — camera from the EAST, new): the old SW camera could not enlarge the head without losing the dish+label (1.6 m apart, too wide for 9:16 — solver §9). From the east, head + label + dish stack VERTICALLY: head (53%, 48%, ~11% tall), label (52%, 60%), dish (69%, 66%), burst (70%, 34%). Look y D0+1.44 = true head centre (toon.ts bodyFront).
const S6c = (f: number) => dolly([182, D0 + 1.15, 68.5], [177, D0 + 2.5, 75], pushK(f, 838, 0.001), { fov: 52 });
// shot 7 (war + Oxford): bench B medium -> cut to takeover CU (Florey + Chain close in)
const S7a = (f: number) => dolly([161, D0 + 2.2, 59.5], [163, D0 + 1.4, 71], pushK(f, 867, 0.002), { fov: 42 });
const S7b = (f: number) => dolly([163, D0 + 1.9, 64], [163, D0 + 1.7, 71.5], pushK(f, 1025, 0.002), { fov: 48 }); // v3 fix batch 3 (§9 solver): fov 38->48 — heads were at the edges (15%/85%); now FLOR 77%, CHN 23%, flask + burst centred (50%).
// shot 8 (purifying): hold-up head-on -> cut to D-Day wide (bench B + growth chart + both)
const S8a = (f: number) => dolly([163, D0 + 1.7, 60.5], [163, D0 + 1.9, 71.5], pushK(f, 1059, 0.002), { fov: 52 }); // v3 fix batch 3 (§9 solver): fov 44->52 — heads were at the edges (8%/92%); now FLOR 67%, CHN 33%, flask at Florey's hand (67%, 51%).
const S8b = (f: number) => dolly([162.8, D0 + 2.4, 63.5], [162.8, D0 + 1.35, 71.5], pushK(f, 1178, 0.001), { fov: 36 }); // PASS-2 [8] (C13, perintah L 3 Des 15:25): straight-on dari selatan, 8 m dr tokoh (dulu 17 m, fov 52 — kepala cuma 2.5% di still f1190). Solver: FLOR 9.2% (77.5%), CHN 8.7% (11.2%), labu di tangan FLOR 89% (di frame), growth chart 58% / 18.5% (di frame). Look di tengah rentang CHN--labu (162.8) — kandidat diagonal/lurus-tengah membuat labu ATAU CHN keluar frame. Jendela KELUAR frame (diterima: elemen D-Day = bench B + chart + kedua tokoh + labu; jendela adalah beat S9a). Deret labu terpotong tepi (wajar — deret memanjang melampaui frame).
// shot 9 (reveal): dish lifted to the window light (backlit, NEW setup — not a second ECU) ->
// glide down to hold-dish CU on "Penicillium" -> cut wider on "bening"
// v3 fix (cacat 2, solver-verified): the old S9a camera (67.5, fov 32) put Fleming's raised
// hand at the frame edge (100%) while the dish floated 63% away from it. Pulled back to
// 64.5 + fov 40: the dish sits AT the hand (72%, 49%), Fleming's head below it (61%, 62%),
// and the dish is still inside the window (x 16-88%, y 43-62%) — backlit.
// v3 fix (cacat 2): the old S9b camera (69.2, fov 32) put the dish 0.6 m from the lens
// (298%W). Pulled back to 66.0: head (53%, 50%) 28%W, dish below the face at (22%, 75%) 29%W.
const S9a = (f: number) => dolly([179, D0 + 2.0, 64.5], [179.3, D0 + 2.4, 71.3], pushK(f, 1207, 0.002), { fov: 40 });
const S9b = (f: number) => dolly([179.0, D0 + 2.0, 66.0], [180, D0 + 1.8, 71.2], pushK(f, 1249, 0.002), { fov: 32 });
const S9c = (f: number) => dolly([178, D0 + 2.4, 60], [179.5, D0 + 1.3, 70.5], pushK(f, 1383, 0.002), { fov: 48 });
// shot 10 (twist): golden wide from the EAST -> cut to bottle-high MS on "200" (f 1542, SNAP kick)
// -> cut to rival CU (swallow the taunt) -> cut to final group MS
const S10a = (f: number) => dolly([180, D0 + 2.5, 64], [180, D0 + 1.35, 72], pushK(f, 1400, 0.0016), { fov: 36 }); // PASS-2 [8] (A16-CLUS3, perintah L 3 Des 15:25 — "terlalu jauh dari kameranya"): straight-on dari selatan, 7.4 m dr grup (dulu 19 m — kepala cuma 3.3-3.8% di still f1450; klaim doc "~8%" utk A2 SALAH, ukur firsthand dr crop 4x). Solver: 6 kepala 9.8-10.7% (x 12-90%), jendela KEMBALI di frame (tengah 50%, atas 15.7% + jam 9.7%), cawan di meja 20% / 66%, plafon KELUAR frame. Grup DIKLASTER ke jarak 0.42 m (cast.ts) — tanpa itu rentang 7.6 m tak muat di fov 36 (kepala terluar keluar frame di semua kandidat tanpa klaster). Batas geometri jujur: kepala 0.51 m lebar = ~19% lebar frame di 10% tinggi — 6 kepala berdampingan tanpa overlap butuh 113% lebar frame; klaster 0.42 m = overlap ~18% antar kepala, terbaca kerumunan (masih ada di still v3: kepala gelap di belakang Fleming). Lampu gantung KELUAR frame (di atas) — diterima.
// v3 fix (cacat 2, solver-verified): the old S10b camera (177, 64) put Fleming at 85% (frame
// edge), his raised hand at 96% (off-frame) and the flask floating at 47% — disconnected —
// while FLOR (162%) and PRYCE (-17%) were out of frame. Pulled west to 174.5: head (65%, 50%),
// flask AT the raised hand (73%, 41%), CHN witnessing at 14%; FLOR/PRYCE out of frame by
// design here (tight MS on the "200" moment; they return in S10c/d).
const S10b = (f: number) => dolly([174.5, D0 + 2.0, 63], [179.5, D0 + 1.8, 71.2], pushK(f, 1542, 0.002), { fov: 40 });
const S10c = (f: number) => dolly([181, D0 + 1.7, 69.3], [181.8, D0 + 1.44, 72], pushK(f, 1600, 0.0015), { fov: 32 }); // rework staging v3 (caption-over-mouth fix): the old look y D0+1.75 is 0.31 m ABOVE the true head centre (D0+1.44, toon.ts bodyFront) — that is why the mouth landed at 85.9% in the L-set, under "SEJARAH" (caption band 81-84%). New look at the true head centre + pulled back: mouth 57.8% (f1700) / 58.8% (f1780), crown 32.7%, chin 67% — head whole, ~34% tall, mouth far clear of the caption. Bowed headTilt +10 shifts the mouth +~2-3 pt — still clear.
const S10d = (f: number) => dolly([175.5, D0 + 2.3, 62], [180, D0 + 1.44, 71.5], pushK(f, 1780, 0.001), { fov: 42 }); // rework staging v3 (§9 solver, CAND-D3): closer group MS — FLOR 92.3% (head spans 86-98%, just inside), PRYCE 11.0%, CHN 21.8%, FLEM 71.0%, heads ~1.35x bigger; dish (20.6%, 56.5%) + label in frame. Group clustered in cast.ts. D1 rejected (FLOR 100.1% — half the head out).


const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 55, cut: true, s: S1b }, // cut to face CU
  ],
  2: [
    { f: 114, s: S2a },
    { f: 200, cut: true, s: S2b }, // walk-in CUT (rework staging v3): hides the jump idle (180.5,71.5) -> march start (186,64.5)
    { f: 284, cut: true, s: S2c }, // CUT (rework staging v3): hides the step back (179.7,64.5) -> (179.7,71.5)
  ],
  3: [
    { f: 358, s: S3a },
    { f: 394, cut: true, s: S3b }, // wind-up
    { f: 414, cut: true, s: S3c }, // dish in flight (tracking)
    { f: 435, cut: true, s: S3d }, // bin + clang
  ],
  4: [
    { f: 456, s: S4a },
    { f: 493, cut: true, s: S4b }, // cut on "membuangnya"
  ],
  5: [
    { f: 574, s: S5a },
    { f: 625, dur: 20, s: S5b },
  ],
  6: [
    { f: 692, s: S6A_HAND ? S6aAlt : S6a }, // §8 PREP: alt camera only when the flag flips
    { f: 747, cut: true, s: S6b }, // cut on "penisilin"
    { f: 838, cut: true, s: S6c }, // CUT to low angle from the bench (NEW setup)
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
    { f: 1249, dur: 20, s: S9b }, // glide down onto "Penicillium"
    { f: 1383, cut: true, s: S9c }, // cut on "bening"
  ],
  10: [
    { f: 1400, s: S10a },
    { f: 1542, cut: true, s: S10b }, // cut on "200"
    { f: 1600, cut: true, s: S10c }, // cut to rival CU
    { f: 1780, cut: true, s: S10d }, // cut to final group MS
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
  { f: 0, cInf: 12, focus: eyesAt(179, 71.5) }, // hook low-angle: Fleming sharp
  { f: 55, cInf: 14, focus: eyesAt(180, 71.5) }, // face CU
  { f: 114, cInf: 0 }, // lab establishing
  { f: 200, dur: 18, cInf: 10, focus: (f: number): V3 => [186 - 6.3 * smooth((f - 200) / 84), D0 + 1.6, 64.5] }, // walk-in MS: focus tracks the walker IN FRONT of the bench (z 64.5, rework staging v3); the old eyesAt(182, 71.5) focused behind the bench
  { f: 284, dur: 20, cInf: 12, focus: eyesAt(179, 71.5) }, // Fleming lifts the dish
  { f: 358, cInf: 10, focus: eyesAt(179, 71.5) }, // ejekan MS
  { f: 394, cInf: 12, focus: eyesAt(176.8, 72) }, // wind-up on COL1
  { f: 414, cInf: 12, focus: dishArc }, // focus tracks the thrown dish
  { f: 435, cInf: 10, focus: (f: number): V3 => [174.5, D0 + 1.0, 64.5] }, // bin mouth
  { f: 456, cInf: 10, focus: eyesAt(179, 71.5) }, // reach MS
  { f: 493, cInf: 12, focus: (f: number): V3 => { // held dish lowers to the bench f540-574 (v3 path: held (179.44,68.48) -> bench (179.8,70))
    const k = smooth((f - 540) / 34);
    return [179.44 + (179.8 - 179.44) * k, D0 + 1.94 + (1.15 - 1.94) * k, 68.48 + (70 - 68.48) * k];
  } },
  { f: 574, cInf: 12, focus: eyesAt(186.6, 72.0) }, // lean-over at the microscope (PASS-2 FIX F1: Fleming moved to (186.6, 72.0))
  { f: 625, dur: 20, cInf: 14, focus: eyesAt(180, 71.5) }, // curiosity CU
  { f: 692, cInf: 14, focus: dishAt(180.6, 70) }, // top-down dish ECU
  { f: 747, cInf: 12, focus: (f: number): V3 => [179.8, D0 + 1.35, 70.8] }, // naming MS (E1 camera from the east): head 6.7 m vs dish/label 4.5 m — focus the midpoint so the face AND the label stay readable
  { f: 838, cInf: 10, focus: eyesAt(179, 71.5) }, // low angle from the bench
  { f: 867, cInf: 10, focus: eyesAt(163, 71.5) }, // Oxford bench B
  { f: 1025, cInf: 12, focus: eyesAt(163, 71.5) }, // "mengambil alih" CU
  { f: 1059, cInf: 10, focus: eyesAt(161, 71.5) }, // purifying MS
  { f: 1178, cInf: 0 }, // D-Day beat wide
  { f: 1207, cInf: 12, focus: (f: number): V3 => [178.67, D0 + 1.73, 71.53] }, // dish at the raised hand (v3 S9a, rumus #11) — the old D0+2.45 was the pre-fix floating-dish height; the real dish centre is D0+1.73
  { f: 1249, dur: 20, cInf: 14, focus: (f: number): V3 => [179.91, D0 + 1.42, 69.07] }, // "Penicillium" (v3 S9b dish, w 0.26 — right edge 28.8%, clear of the caption)
  { f: 1383, cInf: 12, focus: dishAt(180.6, 70) }, // "bening" wider
  { f: 1400, cInf: 0 }, // twist wide
  { f: 1542, cInf: 10, focus: eyesAt(179, 71.5) }, // "200" MS
  { f: 1600, cInf: 14, focus: eyesAt(181.8, 72) }, // rival CU
  { f: 1780, cInf: 10, focus: eyesAt(179, 71.5) }, // final group MS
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

