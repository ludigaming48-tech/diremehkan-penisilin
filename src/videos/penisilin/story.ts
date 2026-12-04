// Timeline of the penisilin short (serial "Yang Diremehkan, Ternyata…" #1): shots timed to audio/words.json
// (164 kinetic words after number collapsing "dua ratus"->"200", 60.37 s), camera grammar from the Kentang v3 template
// as REWRITTEN by pass-3 (REWORK-ACTION-V3-CHECKPOINT §2, 29 framing): NO push-in on a static
// tableau (pushK rate 0 everywhere static); reframes are CUTS onto the action beat, or TRACKING
// that follows the subject (S2b walk); the only glide left is the S5b 20 f ECU transition.
// Impacts are 7-frame kicks that flip sign every frame; no hand-held float.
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

// ---- framings pass-3 (REWORK-ACTION-V3-CHECKPOINT §2, 29 framing; every CU verified against
// ../work-solver.py — head% + crown/chin in frame per framing, see checkpoint §5 notes).
// 9:16 portrait cannot fit §2's 20-25% head target on MULTI-person framings at the staged
// separations (S3a/S4a/S7a/S8b/S10b/S10d): those run at their geometry-bound maxima (~9-16%,
// four-shot ~6%) with all subjects + action props in frame — flagged in the checkpoint, NOT
// silently shrunk. Single-face CUs hit 20-35% whole. Wide MAX 2x (S2a, S10a).
// E-round (cast.ts 6eb1d1c): E's staging is camera-agnostic (hands = char + cam.right*0.37),
// so the cameras below were re-verified against E's EXACT points — my solver reproduces E's
// numbers to 0.1% (S1b v2: hand 111.8% / dish 114.5% / bench -70%,116%). Six E items resolved:
// S1b pulled back (G3), S2d own CUT camera f320, S4c CUT f530 + DOF lower moved f493->f530,
// S6c = writing CU, S9 re-aimed to Meja B (S9b wide: 5 m slide), S10b two-shot reframe.
// Two hard limits found in the E-round: the 0.8 m S1 dish caps S1b at ~19% head, and the
// pen-over-card alignment only survives on the v2 S6b axis (fov narrowed 36->20 instead).
// Bench top is D0+1.04, dishes at z ~70, characters behind the bench at z ~71.5.
// shot 1 (hook, golden bench): CU lift — Fleming raises the dish to the light, then lowers it;
// two CUs, one per half (E-round: the 0.8 m dish cannot share one CU whole with a ≥20% head —
// S1a head 24.6% with the raised dish rim cut ~12%, S1b head 19.2% with the bench dish whole). Rate 0.
// Keputusan desain kamera (probe solver, sesi 316b606d — catat di W-CODE-32-EXEC-LOG):
// - S4a BARU (171,D0+2.1,66)->(178.5,D0+1.45,71.5) fov 42 (probe_s4a.py):
//   tray UTUH 33-92%, FLEM head 8.1%, tangan (91.9%,54.5%) DI tray, cawan
//   (179.2,70.2) UTUH 9-16%, COL1 IN. G/H solver31 GAGAL (tray 106-109%).
//   Batas geometri: rentang lateral tray->cawan 4.0 m > 3.375 m maks utk kepala
//   8% dari selatan — kamera HARUS diagonal barat-daya.
// - S9c (180,D0+2.2,64.0)->(180,D0+1.3,71.5) fov 40 (probe_wides.py): trio
//   DIPERKET ke 178.8/181.2 (rentang 2.4 m) — 2.8 m TIDAK MUAT kepala >=8%
//   (butuh 3.31 m > frame 3.0 m di kepala 9%); kepala 8.2-8.7% semua IN.
// - S10a (180,D0+2.5,65.0) fov 34, klaster 0.35 m: kepala 11.0-11.9%,
//   jendela UTUH 5.5-94.5%, jam (50%,3.9%).
// - S10d (180.4,D0+2.2,63.3)->(180.4,D0+1.44,71.5) fov 34, klaster 2.0 m:
//   kepala 8.5-9.5%, cawan FLOR UTUH 87.7-96.8%. Kamera SW lama membuat
//   FLOR 95.5% + cawan 104.6% OUT (perspektif asimetris).
// - S6b look drift: -0.2x (BUKAN +0.2x di W-CODE-LOG): slide Fleming DIBALIK
//   179.4->179.0 (barat), jadi look mengikuti tangan ke barat. +0.2x ditulis
//   utk slide lama (timur) dan akan menjauhkan look dari tangan.
// - S7 rot labu DIBALIK (pourer -0.45/-0.6, receiver +0.3): rot lama membuat
//   kedua leher condong MENJAUH (pourer +0.065x, receiver -0.044x); balik =
//   leher saling menghadap ("berhadapan"). W-CODE-LOG §1 "NOT flipped" salah
//   baca stills — geometri (rumus leher §4 + _billboard_pts) membuktikan.
// - S2c kamera A solver31: (178.0,D0+2.0,67.2)->(179.7,D0+1.30,71.3) fov 36;
//   cawan digeser ke (179.7, 70.7) (dari 70.2) agar keluar dari tepi kiri.
const S1a = (f: number) => dolly([178.2, D0 + 1.9, 68.0], [178.9, D0 + 1.6, 71.5], pushK(f, 0, 0.0015), { fov: 30 }); // pass-3 (§2 #1, solver): was a low-angle wide (head ~5%); now a CU — FLEM head 24.6% (41%, 46-70%), raised-hand dish (75%, 38%) in frame, rate 0. Raised dish span 38-112% (rim cut ~12% right): the look-west variant that fits it whole cuts the face instead — judge in stills. Bench-start dish centre (0.1%, 71%) just inside.
const S1b = (f: number) => dolly([179.6, D0 + 1.9, 67.2], [180.1, D0 + 1.5, 71.5], pushK(f, 55, 0), { fov: 32 }); // pass-3 (§2 #2 + E-round, solver): pulled back AGAIN (E: v2 cam put hand 111.8% + dish 114.5% + bench -70% OFF-frame) — now head 19.2% (57%, 43-62%), hand (83.5%, 53%), dish-raised (83.8%, 37%) span 55-113% (rim cut ~13%), dish-on-bench (44.8%, 60%) span 4-85% WHOLE — face+hand+dish one frame (G3). The 0.8 m dish cannot fit whole with a ≥20% head in 9:16 (dish span/head% ratio is fixed by geometry); 19.2% is the G3-compliant max. Rate 0. Pass-3.2: pushK 0.0015 DIREVERT (solver32 f90 rim 16.5% FAIL vs baseline PASS 3.2% — JANGAN SENTUH S1b f90).
// shot 2 (1928 lab): establishing from the SW corner -> TRACKING walk-in (camera follows the
// walker west, walker locked ~50% x) -> CU bow-down to the dirty dish -> CU lift of the dish
const S2a = (f: number) => dolly([179.75, D0 + 2.3, 65.5], [179.75, D0 + 1.3, 72.5], pushK(f, 114, 0), { fov: 36 }); // PASS-2 [8] (B8c, perintah L 3 Des 15:25 — kamera terlalu jauh): straight-on dari selatan, 8 m dr tokoh (dulu 19 m, fov 52 — kepala cuma 2.4% di still f150). Solver: FLEM 10.3% (21%), PRYCE 9.7% (77%), jendela UTUH di frame (7-88% x, 27% y) + jam 13% — kamera lurus membuat jendela (tepat di sumbu pandang) kembali masuk, yg hilang di semua kandidat diagonal. Idle ikut pindah ke bawah jendela (cast.ts) — tanpa itu jendela & tokoh berjarak 20 deg & tak muat di fov 36. Plafon keluar frame (bagus). Growth chart (x 162) tetap di luar frame — diterima, bukan elemen S2a. Pass-3: rate 0 (was 0.0015). Wide #1. Pass-3.2 B2: z 64 -> 65.5 (kepala ~12%); jendela+jam tetap di frame (probe_wides). SATU-SATUNYA framing statis (B1).
/** Fleming's march x (f200-284) — mirrors cast.ts (x = 186 - 6.3*smooth((t-200/30)/(84/30)));
 *  the S2b camera tracks it 1:1 so the walker stays framed instead of crossing a static frame. */
const marchX = (f: number) => 186 - 6.3 * smooth((f - 200) / 84);
const S2b = (f: number): Shot => { // pass-3 (§2 #4, solver f200/242/284): TRACKING — pos follows the walker (offset -3 x, z 60), look on the walker; head 12.1% locked at 50% x, feet 76.6% throughout. v2 was a static frame the walker crossed (focus pull only, not tracking).
  const x = marchX(f);
  return { pos: [x - 3, D0 + 2.0, 60.0], look: [x, D0 + 1.2, 64.5], fov: 40 };
};
const S2c = (f: number) => dolly([178.0, D0 + 2.0, 67.2], [179.7, D0 + 1.30, 71.3], pushK(f, 284, 0.0015), { fov: 36 }); // pass-3.2 A1 (solver31 kamera A): CUT to CU bow-down ke cawan (179.7, 70.7) — cawan digeser 0.5 m ke utara (cast.ts) agar keluar dari tepi kiri; fx cawan ditambah di cabang S2c.
const S2d = (f: number) => dolly([178.6, D0 + 2.0, 67.0], [179.5, D0 + 1.4, 71.0], pushK(f, 320, 0.0015), { fov: 36 }); // pass-3 (§2 #6 + E-round, solver): NEW framing, OWN camera (CUT f320) — the S2c CU cannot host the rise: E's bench point (179.7, D0+1.29, 70.2) sits at (-21%, 72%) there. Here head 15.7% (45%, 38-54%), dish-on-bench (20.4%, 60%) span 0.5-40% WHOLE, dish-at-hand (66.8%, 38%) span 52-82% WHOLE — the rise reads diagonally. Head <20% is the price of fitting the 1.35 m rise; PRYCE out by design. Rate 0.
// shot 3 (ejecting colleagues): two-shot laugh setup -> SIDE wind-up CU -> TRACKING the thrown dish
// (look = dish position on its parabola) -> CU head-turn to the bin
const S3a = (f: number) => dolly([181.8, D0 + 1.9, 66.3], [177.9, D0 + 1.44, 71.7], pushK(f, 358, 0.0015), { fov: 36 }); // pass-3 (§2 #7, solver): COL1 + FLEM two-shot — COL1 head 9.8% (76%), FLEM 12.5% (14%), both whole. §2 wants 20-25% but the 2.2 m pair cannot fit bigger in 9:16 (frame width at 20% heads = 1.35 m); this is the geometry-bound max — COL2 out by design (§2 G4 target is COL1 + Fleming).
const S3b = (f: number) => dolly([180.23, D0 + 2.5, 68.53], [176.57, D0 + 1.5, 71.9], pushK(f, 394, 0.0015), { fov: 42 }); // pass-3 (§2 #8, solver): SIDE wind-up CU — COL1 head 22.8% (30%, 42-65%), dish pose-1 (75%, 35%) + hand (75%, 47%) in frame, dish pose-0 (7%, 62%) in frame. Look sits west of the head so the head (left) and the extended dish (right) share the frame instead of the dish running off the edge (r1: 95%; r2: 107% OUT). Mid-wind-up the dish still passes the face in world space (hand path) — cast.ts staging, not camera-fixable; stills must check f404.
// Pass-3.2b (#3): kamera DIMUNDURKAN 1,0 m sepanjang sumbu pandang + fov 30 -> 42 —
// f398 v3.2: wajah COL1 raksasa setengah-terpotong di tepi kiri (solver 22,9%).
// Solver32 (probe_32b, C3): head 12,7%, face_x [26,9, 51,2] UTUH di frame, dish pose-0,5
// (44,9%, 59,1%) di bawah dagu + di atas meja, cover wajah 0%. JANGAN sentuh S3c f425.
// Pass-3.2c (#3): kamera DINAIKKAN 0,5 m (D0+2,0 -> D0+2,5), look + fov TETAP — cawan
// foreground dunia 178,4 (probe_32c_final: tengah (65,3%, 88,1%), w 35,8%) terdorong
// keluar bawah frame -> (64,4%, 98,6%); cawan tawaran + wajah TIDAK bergeser
// (disc y 49,4-57,2%, kepala 12,3%). JANGAN sentuh S3c f425.
export const dishArc = (f: number): V3 => {
  const u = clamp01((f - 414) / 21);
  // Pass-3.1 (M2): P0 y D0+1.73 (was 1.83) — the dish leaves COL1's hand at hand+0.15
  // with the new w 0.30 (S3b dip formula ends at hand+0.15, not hand+0.25).
  return [176.44 + (174.5 - 176.44) * u, D0 + 1.73 + (1.0 - 1.73) * u + 0.9 * 4 * u * (1 - u), 71.62 + (64.5 - 71.62) * u];
};
const S3c = (f: number): Shot => {
  // pass-3.1 (§2 #9 REDESAIN TOTAL): camera WEST, aligned with the throw arc's N-S run,
  // look = dishArc(f) tracking (no bin blend). The old SE tracking-wide failed every
  // candidate (COL1 off-frame left, bin off-frame right — the two sit ~50 deg apart
  // from the SE). Solver, candidate E (174.0, D0+1.7, 60.5), fov 38, f414-435: COL1 eye
  // in frame (44.1% -> 20.0% x, head ~6% — small but whole, he is 11 m away); bin top
  // in frame (73.7% -> 50.0% x, bin span ~52% wide x ~31% tall — big, marked target);
  // dish span grows 14.7% -> 41.0% wide as it approaches the bin; ceiling point at
  // y 7.3% (f414) to -22% (f435) — mostly at/above the top edge (was 35% waste);
  // floor point at y 80-91% (bottom edge, not 30% waste). The dish reads as a dish
  // in flight (bigger + trail + thrower + target in one frame), not wall plates.
  const d = dishArc(f);
  return { pos: [174.0, D0 + 1.7, 60.5], look: d, fov: 38 };
};
const S3d = (f: number) => dolly([178.0, D0 + 1.9, 68.3], [179, D0 + 1.44, 71.5], pushK(f, 435, 0.0015), { fov: 30 }); // pass-3 (§2 #10, solver): CUT to CU head-turn — was a wide (head ~5%); now head 26.2% (50%, 37-63%), rate 0. Bin is behind the camera — only the gaze direction implies it (§2 G4: "bin arah pandang").
// shot 4 (saved from Lysol): reach MS -> cut to the held-out dish CU (dish lowers to the bench f540-574)
// -> ECU on the clear zone (NEW)
const S4a = (f: number) => dolly([171, D0 + 2.1, 66.0], [178.5, D0 + 1.45, 71.5], pushK(f, 456, 0.0015), { fov: 42 }); // pass-3.2 A3 (probe_s4a.py): kamera BARU diagonal barat-daya — tray LYSOL UTUH 33-92%, FLEM head 8.1%, cawan (179.2,70.2) UTUH 9-16%, COL1 IN. Kamera lama (180.5,66) GAGAL G/H solver31 (tray 106-109% OFF-frame kanan). Batas: rentang lateral tray->cawan 4.0 m > 3.375 m maks utk kepala 8% dari selatan. KOREKSI solver32 (sesi 316b606d): tangan [540,350] mirror:true (bukan false) — mirror:false meletakkan tangan 103.3% OFF-frame kanan (arah +cam.right = barat-laut, menjauhi tray); mirror:true = tangan (70.8%, 53.7%) DI TENGAH tray. Angka tangan probe (91.9%) basi (hardcode dari kamera lama).
// pass-3 (§2 #12 + E-round, solver): the rise bench (179.2, D0+1.27, 70.2) -> hand
// (D0+1.66) must BOTH read — my first CU put the bench point at (-20%, 83%) OUT, and the
// v2 camera (65.5) fit it only at head 13.8%. This camera (67.5, fov 32) is the balance:
// head 20.5%, bench dish (43.9%, 71.7%) span 19-69% WHOLE, hand dish (76.4%, 42.2%)
// span 59-94% WHOLE. COL1 out by design (Fleming's hold-up CU).
const S4b = (f: number) => dolly([179.5, D0 + 1.9, 67.5], [179.0, D0 + 1.5, 71.3], pushK(f, 493, 0.0015), { fov: 32 }); // pass-3 (§2 #12 + E-round, solver): hold-up CU — head 20.5% (48%, 41-62%), rise bench (43.9%, 71.7%) -> hand (76.4%, 42.2%), both dishes WHOLE, rate 0.
const S4c = (f: number): Shot => {
  // pass-3.2 B1 (W-CODE-LOG §1): tracking look tangan -> tengah (berhenti di 0.7)
  // + kamera mundur z 68.6 -> 67.2 agar cawan di meja terbaca ~36% y, bukan 70%.
  // Look@bench lama kehilangan wajah (90%, 14%); look@hand -> @mid bagus.
  // Cawan di tangan (178.63, D0+1.66, 71.5) -> di meja (179.2, D0+1.27, 70.2).
  const k = smooth((f - 530) / 30); // dish lowers f530-560
  const lk = 0.7 * k;
  const look: V3 = [178.63 + (179.2 - 178.63) * lk, D0 + 1.66 + (1.27 - 1.66) * lk, 71.5 + (70.2 - 71.5) * lk];
  const z = 68.6 - 1.4 * k;
  return dolly([178.9, D0 + 1.8, z], look, pushK(f, 530, 0.0015), { fov: 38 });
}; // pass-3 (§2 #13 + E-round, solver): ECU clear zone — held dish (85%, 36%) span 65-105% (rim cut ~5%), FLEM eye (52%, 47%), head 23.7%; the dish lowered to the bench (14%, 75%) span -21-49% (rim cut ~21% left) ALSO stays centred in frame, so the ECU survives whether cast.ts lowers the dish during S4c (f530-560) or after f574. Ring (0.9 m flat disc) blooms past both frame edges at close range — reads as spill light, not a ring shape; check in stills. ECU is tight by design.
// shot 5 (curiosity): lean-over side at the microscope (Fleming staged at the east end) -> 3/4 CU
const S5a = (f: number) => dolly([185.6, D0 + 1.95, 67.2], [186.8, D0 + 1.52, 72.05], pushK(f, 574, 0.0015), { fov: 27 }); // pass-3 (§2 #14, solver): SIDE peering CU — was 7.1 m (head ~9%, eye-eyepiece gap 7-11%); now head 20.2% (64%, 44-64%), eyepiece (40%, 38%), micro base (41%, 60%), rate 0 (punch removed). Pass-3.1 (M4): Fleming staged at (186.9, 72.15) (suggestion D) — eye-eyepiece gap dx +23.3% -> +4.3% (solver; dy +14.4% stays: the eyepiece sits 0.35 m above the eye, and closing that needs a camera below bench height — impossible). BOTOL HIJAU PINDAH (world.ts, Pekerja F) — no longer covers the head. (PASS-2 FIX F1 solver numbers superseded by this closer camera; the F1 lean itself — Fleming 186.6 — is kept for S5b.)
const S5b = (f: number) => dolly([178.8, D0 + 1.7, 68.0], [180.6, D0 + 1.1, 70.0], pushK(f, 625, 0), { fov: 27 }); // pass-3.1 (§2 #15 REDESAIN): ECU "yang dilihat" — camera RE-AIMED at the dish/clear zone (SW diagonal), NOT the face. Pass-3 kept the old face camera (the coordinator's own §2 error) and the face filled ~85% of the frame, cut on all edges. Solver: dish span 72.5% wide x 39.8% tall; PENICILLIUM label (180.0, 68.0) OUT; Fleming-at-microscope OUT. The 20 f glide INTO it (CAMS dur: 20) is KEPT — the one allowed glide. DOF f625 focus dishAt(180.6, 70) already correct.
// shot 6 (naming): top-down dish ECU (~65 deg, NOT 90) -> writing CU (hand + pen + card, head
// at the edge) -> SAME writing CU (lay down the pen + bow). The v2 S6c low-angle empty-room
// shot is DELETED — its slot f808-867 is the failed-writing framing (§2 #18).
const S6a = (f: number) => dolly([180.6, D0 + 3.1, 69.0], [180.6, D0 + 1.05, 70], pushK(f, 692, 0.0015), { fov: 30 }); // pass-3: rate 0 (was 0.002). Unused while S6A_HAND is on (CAMS picks S6aAlt). Pass-3.2 B1: rate 0.0015 (hand-enter).
// §8 (S6A_HAND, flipped true in rework staging v3): a lower, landai-er top-down so
// Fleming's hand can enter from the bottom edge while the dish stays centred (50%, 56%).
// Pass-3.1 (M3): the PENICILLIUM label moved to the bench's south edge (180.0, 68.0),
// so it no longer reads in this top-down (it stood at (50%, 44%) before) — the dish +
// hand + pen carry the ECU without it. CORRECTION to the old comment: at z=68.0 the
// hand is at (91%, 140%) — OUT of frame, not "(78%, 97%)". Fleming must stand at
// (180.6, 68.8) (cast.ts S6a): hand (83.2%, 92.4%) in frame, head top (50%, 86.6%)
// peeking in at the bottom edge, chest at the edge (50%, 100.1%).
const S6aAlt = (f: number) => dolly([180.6, D0 + 4.2, 67.5], [180.6, D0 + 1.1, 70.2], pushK(f, 692, 0.0015), { fov: 40 }); // rework v3: look REVERTED to 180.6 — the +0.3E pan (milestone 3) moved the dish RIGHT to 60% (the north-looking camera's right is -x, so a look-east pan shifts the scene right, not left) and barely moved the hand (billboard-sticky). The hand fix is Fleming +0.1E in cast.ts instead — the hand moves with the character 1:1. Pass-3: rate 0 (was 0.002). Pass-3.2 B1: rate 0.0015 (hand-enter).
const S6b = (f: number): Shot => {
  // pass-3.2 B1: look drift mengikuti tangan saat Fleming slide.
  // Slide DIBALIK (cast.ts): 179.4 -> 179.0 (ke BARAT), jadi drift = -0.2x.
  // W-CODE-LOG menulis "+0.2x" utk slide LAMA (ke timur, 179 -> 179.4); tanda
  // +0.2x akan MENJAUHKAN look dari tangan pada slide yang dibalik. Lihat
  // W-CODE-32-EXEC-LOG §keputusan S6b.
  const drift = -0.2 * smooth((f - 747) / 61);
  return dolly([184.5, D0 + 1.9, 67.5], [179.8 + drift, D0 + 1.44, 71], pushK(f, 747, 0.0015), { fov: 20 });
}; // pass-3 (§2 #17 + E-round, solver): SAME v2 east position + look, fov 36 -> 20. Moving closer broke E's pen-over-card alignment (my fov-20-from-east camera put hand 55% vs card 82%); narrowing the fov instead PRESERVES it — the alignment is a screen-x ratio, fov-independent. Now head 20.9% (37%, 37-58%) at 179.4 / 19.9% at 179.0, hand (66.1%, 48.3%) vs card (65.6%, 86.4%) ALIGNED (0.5 pt), dish (85.1%, 70.5%), pen tip (66%, 69%) ~17 pt above the card (E's stills-check). fov 20 is outside v2's 28-60 usage but the kit does not clamp fov (dolly passes it through) — verify in stills; if clamped to 28 the head falls to ~14.6% with the alignment intact. Rate 0.
const S6c = S6b; // pass-3 (§2 #18 + E-round): the old low-angle empty-room camera is DELETED — S6c reuses the writing CU (same setup as S6b), otherwise the pen-down + bow play to an empty bench. FLEM (179.4, 71.5): head 20.9%, hand (66.1%, 48.3%), label (65.6%, 86.4%) — pen descends to the desk, label stays visible.
// shot 7 (war + Oxford): bench B two-shot pour (FLOR steps in 162->163) -> cut to pour CU (both flasks + stream in frame).
const S7a = (f: number) => dolly([157.9, D0 + 2.0, 66.0], [163, D0 + 1.44, 71.5], pushK(f, 867, 0.0015), { fov: 36 }); // pass-3 (§2 #19 + E-round, solver): two-shot pour — FLOR 10.8% (79%) at 162 / 9.8% (50%) at 163, CHN 9.0% (26%), CHN flask (37.9%, 45%), FLOR flask (94.2%, 46%) at 162 (was 106.5% OUT in my first CU — widened + pulled back 1 m), flow (50.1%, 47%). Heads <20% = the two-shot bound (2 m pair + 1 m flask span); FLOR's flask rim is cut ~5% at the right edge in the pour's opening frames, then slides to 63.5% as she steps in. Rate 0.
const S7b = (f: number) => dolly([163.5, D0 + 2.0, 66.0], [163.5, D0 + 1.4, 71.5], pushK(f, 1025, 0.0015), { fov: 36 }); // pass-3 (§2 #20 + E-round, solver): pour CU REDESIGNED — my first camera (aimed at CHN, 3.7 m) lost FLOR entirely (113% x), her flask (143%) and the flow (103%) OUT. Now FLOR 13.3% (75%), CHN 13.3% (25%), CHN flask (43.5%, 42%), FLOR flask (93.3%, 42%), flow (68.3%, 46%) — all in frame. FLOR's flask rim cut ~8% right. Heads <20% = the 1 m pour span bound. Rate 0.
// shot 8 (purifying): dropper CU (pipet -> bench dish, ring grows) -> cut to FLOR-solo lift of the result (CHN out by design).
const S8a = (f: number) => dolly([162.5, D0 + 2.0, 68.2], [162.25, D0 + 1.3, 71.2], pushK(f, 1059, 0.0015), { fov: 32 }); // pass-3 (§2 #21 + E-round, solver): dropper CU — FLOR 24.7% (48%, 27-52%), hand/pipet (81.9%, 40%), dish (80.8%, 55%) span 58-103% (~3% cut), pipet tip (80.5%, 61%) just above the dish, ring centre (80.8%, 54%) span 40-121% (rim cut right — glow, not a ring shape). CHN out by design (FLOR's CU). Rate 0.
const S8b = (f: number) => dolly([161.8, D0 + 2.0, 68.0], [162.3, D0 + 1.44, 71.5], pushK(f, 1178, 0.0015), { fov: 32 }); // pass-3 (§2 #22 + E-round, solver): FLOR-solo lift CU — FLOR 23.1% (54%, 38-62%), dish-on-bench (86.0%, 58%) -> dish-at-hand (86.7%, 39%), both in frame. CHN out by design (§2 G4: "cawan + wajah" singular). Rate 0.
// shot 9 (production, pass-3 §2 #23-25 + E-round): Fleming fills the Meja B bottle row
// (x159-167, z73.2) — S9a fills #1 (160), S9b fills #2-3 + lifts #3 full, S9c wider on
// "bening". The v3 S9 cameras aimed at Fleming (179, 71.5) + the window — Meja B is
// ~16-20 m west and OFF-FRAME there; both S9a/S9b are re-aimed south of Meja B. The old
// S9a dish-to-window reveal + S9b hold-dish CU are REPLACED by the filling (checkpoint §2).
const S9a = (f: number) => dolly([159.8, D0 + 2.0, 68.2], [160.5, D0 + 1.45, 72.8], pushK(f, 1207, 0.0015), { fov: 32 }); // pass-3 (§2 #23 + E-round, solver): fill #1 CU — FLEM 19.1% (24%, 42-62%), pour flask (50.9%, 46%) span 33-69%, flow (68.9%, 45%), bottle #1 (84.2%, 56%) whole. Bottles #2/#3 out by design (S9a fills #1 only). Head 0.9 pt under the 20% floor — the cost of keeping the face + bottle in frame. Rate 0.
/** Fleming's x in S9b (f1249-1383) — mirrors cast.ts (he slides 5 m east filling #2-3
 *  + lifting #3); the S9b camera + DOF track it 1:1. */
const fillX = (f: number) => 160.8 + 2.5 * smooth((f - 1249) / 36) + 2.5 * smooth((f - 1285) / 35);
const S9b = (f: number): Shot => {
  // pass-3.1 (§2 #24, tracking CU — replaces the pass-3 static wide fov 55, Fleming ~5%):
  // the camera slides with Fleming (offset -1.0 x, z 67.0) and looks at the midpoint
  // between Fleming and the active bottle (bx = 162.5 for #2, 165 for #3), fov 36.
  // Solver (f1249/1267/1320/1355): active bottle in frame (22.2% -> 69.3% x), FLEM head
  // ~13.4% (below the 20% floor — the bottle is the subject, CU per bottle, à la S9a);
  // the pour flask sits at 103% (just off-frame right) at the exact fill-start frames
  // f1249/f1285 and slides in from ~f1255 as the pour begins — check in stills.
  // The full-bottle lift f1340-1370 (bottle #3 to the hand) plays at (46-70%, 48-54%).
  // Pass-3.2 A1(e): fov bump 36 -> 42 di awal isi (f1249-1260 + f1285-1296, ramp
  // smooth 4 f) agar flask tuang tidak OFF-frame kanan di frame awal isi.
  const fx = fillX(f), bx = f < 1285 ? 162.5 : 165;
  const bump = (a: number, b: number) => smooth((f - (a - 4)) / 4) * (1 - smooth((f - b) / 4));
  const b = Math.max(bump(1249, 1260), bump(1285, 1296));
  const fov = 36 + 6 * b;
  // Pass-3.2 (solver32 iterasi 1): fov 42 SAJA tidak cukup — labu tuang masih rim
  // 22.6% di f1249/f1285 (labu 1.2 m di barat look, setengah-lebar frame 1.15 m).
  // Look digeser ke BARAT 0.3*b selama jendela bump: labu masuk frame, mulut botol
  // (26% -> ~13%) tetap IN, kepala tetap 8.1%.
  return { pos: [fx - 1.0, D0 + 2.0, 67.0], look: [(fx + bx) / 2 - 0.3 * b, D0 + 1.45, 72.8], fov };
};
const S9c = (f: number) => dolly([180, D0 + 2.2, 64.0], [180, D0 + 1.3, 71.5], pushK(f, 1383, 0), { fov: 40 }); // pass-3.2 B2 (probe_wides.py): trio DIPERKET 178.8/181.2 (rentang 2.4 m) — kepala 8.2-8.7% semua IN, clear dish (180.6,70) 14.8-37.0% di frame. Rentang lama 2.8 m TIDAK MUAT kepala >=8% (butuh 3.31 m > frame 3.0 m di kepala 9%). Rate 0 (wide "bening", aksi = ring bloom).
// shot 10 (twist): golden wide + group lift -> cut to handover TWO-SHOT on "200" (f 1542, SNAP kick)
// -> cut to rival CU (slow bow, swallow the taunt) -> cut to final group toast MS
const S10a = (f: number) => dolly([180, D0 + 2.5, 65.0], [180, D0 + 1.35, 72], pushK(f, 1400, 0.0015), { fov: 34 }); // PASS-2 [8] (A16-CLUS3, perintah L 3 Des 15:25 — "terlalu jauh dari kameranya"): straight-on dari selatan, 7.4 m dr grup (dulu 19 m — kepala cuma 3.3-3.8% di still f1450; klaim doc "~8%" utk A2 SALAH, ukur firsthand dr crop 4x). Solver: 6 kepala 9.8-10.7% (x 12-90%), jendela KEMBALI di frame (tengah 50%, atas 15.7% + jam 9.7%), cawan di meja 20% / 66%, plafon KELUAR frame. Grup DIKLASTER ke jarak 0.42 m (cast.ts) — tanpa itu rentang 7.6 m tak muat di fov 36 (kepala terluar keluar frame di semua kandidat tanpa klaster). Batas geometri jujur: kepala 0.51 m lebar = ~19% lebar frame di 10% tinggi — 6 kepala berdampingan tanpa overlap butuh 113% lebar frame; klaster 0.42 m = overlap ~18% antar kepala, terbaca kerumunan (masih ada di still v3: kepala gelap di belakang Fleming). Lampu gantung KELUAR frame (di atas) — diterima. Pass-3: rate 0 (was 0.0016); group lift f1400-1430 rides on cast.ts wave, not the camera. Pass-3.2 B2: z 64 -> 65.0, fov 36 -> 34, klaster 0.42 -> 0.35 m (probe_wides: kepala 11.0-11.9%, jendela UTUH 5.5-94.5%, jam (50%,3.9%)).
// pass-3 (§2 #27 + E-round, solver): handover TWO-SHOT reframe — the v2 camera framed
// Fleming alone (head 65%, rival 24% at the edge, both hands in frame but lopsided).
// This camera centres the PAIR (look 180.4, the midpoint): FLEM 6.2% (82%), PRYCE 5.6%
// (21%), FLEM hand (90.9%, 51%) + flask (91.0%, 46%) span 82-100%, rival hand (28.5%, 50%)
// + flask (28.4%, 46%) span 20-37% — BOTH hands + the travelling flask in frame. Heads
// ~6% are the bound for a 2.8 m handover span in 9:16 (a 20% head needs a 1.35 m frame).
// PRYCE starts at 183.8 OFF-frame left (-21%) and steps in to 181.8 — the step-in is
// load-bearing, not decoration. CHN (180.6) witnesses at 46%; FLOR out by design.
const S10b = (f: number) => dolly([180.6, D0 + 2.0, 66.0], [180.4, D0 + 1.5, 72.0], pushK(f, 1542, 0), { fov: 42 }); // pass-3.2 A1f (OVERLAP-32 probe split-CU): kamera CU (180.6,D0+2.0,65.0) fov 44 — split-CU WAJIB: heads ~6% di two-shot lama (batas geometri: kepala 20% butuh frame 1.35 m < rentang 2.8 m). Probe f1567 (u=0.85): tangan FLEM (86.6%,51.6%), PRYCE (11.6%,50.4%), flask (21.3%,48.4%) rim 0%, flask DI ANTARA tangan — PASS. JANGAN di-push-in (B1).
// Pass-3.2c (#5): kamera 1,0 m LEBIH DEKAT (z 65 -> 66) + fov 44 -> 42 — probe_32c_final
// V5f: kepala FLEM 9,1% -> 11,2%, PRYCE 7,9% -> 9,6%; labu 14,4% -> 17,6% lebar;
// kartu PENICILLIUM x[31,2, 87,4] y[85,0, 94,6] TETAP UTUH (margin bawah 5,4%).
// Kepala 15-20% TIDAK TERCAPAI secara geometri dengan kartu utuh (butuh z ~68,5 =
// kamera DI kartu) — tuas utama = kenaikan labu (cast.ts), bukan kamera.
const S10c = (f: number) => dolly([181.0, D0 + 1.75, 68.6], [181.8, D0 + 1.44, 72], pushK(f, 1600, 0.0008), { fov: 34 }); // pass-3 (§2 #28 + E-round, solver): rival CU, push-in REMOVED, pulled back — solver head 22.3% whole (50%, crown 38.8% / chin 61.1%), eye 50%, far clear of the "SEJARAH" caption band (79-84%). UNRESOLVED: the solver-vs-render gap (code comment claimed ~34%, AL measured ~85% cut in the v2 final, a still showed ~7-10% heads) was never explained — VERIFY S10c IN STILLS before trusting any number. Rate 0.
const S10d = (f: number) => dolly([180.4, D0 + 2.2, 63.3], [180.4, D0 + 1.44, 71.5], pushK(f, 1780, 0.0015), { fov: 34 }); // rework staging v3 (§9 solver, CAND-D3): closer group MS — FLOR 92.3% (head spans 86-98%, just inside), PRYCE 11.0%, CHN 21.8%, FLEM 71.0%, heads ~1.35x bigger; dish (20.6%, 56.5%) + label in frame. Group clustered in cast.ts. D1 rejected (FLOR 100.1% — half the head out). Pass-3: rate 0 (was 0.001); toast lift f1780-1811 rides on cast.ts wave, not the camera. Pass-3.2 B2 (probe_wides): kamera LURUS dari selatan (bukan barat-daya) — klaster rentang 2.0 m (FLOR 179.5, FLEM 180.0, CHN 181.0, PRYCE 181.5); kepala 8.5-9.5%, cawan FLOR UTUH 87.7-96.8%. Kamera SW lama: FLOR 95.5% + cawan 104.6% OUT (perspektif asimetris).


const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 55, cut: true, s: S1b }, // cut to face CU
  ],
  2: [
    { f: 114, s: S2a },
    { f: 200, cut: true, s: S2b }, // walk-in CUT (rework staging v3): hides the jump idle (180.5,71.5) -> march start (186,64.5)
    { f: 284, cut: true, s: S2c }, // CUT (rework staging v3): hides the step back (179.7,64.5) -> (179.7,71.5)
    { f: 320, cut: true, s: S2d }, // CUT (pass-3 §2 #6 + E-round): S2d has its OWN camera — the S2c CU cannot host the bench->hand rise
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
    { f: 530, cut: true, s: S4c }, // CUT (pass-3 §2 #13 + E-round): ECU on the clear zone — DOF f530 follows the dish down (E item 3)
  ],
  5: [
    { f: 574, s: S5a },
    { f: 625, dur: 20, s: S5b },
  ],
  6: [
    { f: 692, s: S6A_HAND ? S6aAlt : S6a }, // §8 PREP: alt camera only when the flag flips
    { f: 747, cut: true, s: S6b }, // cut on "penisilin"
    { f: 808, cut: true, s: S6c }, // CUT (pass-3 §2 #18 + E-round): SAME writing CU as S6b — the low-angle empty-room shot is deleted, its slot is the pen-down + bow framing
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
    { f: 1249, cut: true, s: S9b }, // CUT (pass-3 §2 #24 + E-round): wide production shot — the v2 20 f glide is REMOVED, only the S5b glide survives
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
  { f: 284, dur: 20, cInf: 12, focus: eyesAt(179.7, 71.5) }, // S2c bow-down CU (pass-3: Fleming is at 179.7, not 179)
  { f: 320, cInf: 12, focus: eyesAt(179.7, 71.5) }, // S2d lift CU (pass-3 + E-round: NEW key — focus on Fleming's eyes as the dish rises bench -> hand)
  { f: 358, cInf: 10, focus: eyesAt(177.9, 71.7) }, // S3a two-shot (pass-3: focus the COL1-FLEM midpoint so both laughing heads stay sharp)
  { f: 394, cInf: 12, focus: eyesAt(176.8, 72) }, // wind-up on COL1
  { f: 414, cInf: 12, focus: dishArc }, // focus tracks the thrown dish
  { f: 435, cInf: 10, focus: eyesAt(179, 71.5) }, // S3d head-turn CU (pass-3: Fleming's face, not the bin — the bin is behind the camera; only the gaze implies it)
  { f: 456, cInf: 10, focus: (f: number): V3 => [179 - 2.5 * smooth((f - 456) / 24), D0 + 1.6, 71.5] }, // reach MS (pass-3.2: fokus mengikuti Fleming saat melangkah 179 -> 176.5 ke tray, f456-480)
  { f: 493, cInf: 12, focus: (f: number): V3 => [178.63, D0 + 1.66, 71.5] }, // S4b held dish (pass-3 + E-round: the dish sits AT the raised hand, rumus #11 — the old f540 lower-lerp MOVED to f530 per E item 3)
  { f: 530, cInf: 12, focus: (f: number): V3 => { // S4c dish lowers to the bench f530-560 (E staging: win(530,560), hand (178.63, D0+1.66, 71.5) -> bench (179.2, D0+1.27, 70.2))
    const k = smooth((f - 530) / 30);
    return [178.63 + (179.2 - 178.63) * k, D0 + 1.66 + (1.27 - 1.66) * k, 71.5 + (70.2 - 71.5) * k];
  } },
  { f: 574, cInf: 12, focus: eyesAt(187.0, 72.2) }, // lean-over at the microscope (pass-3.2 A1b: Fleming (187.0, 72.2), mikroskop turun 0.15 m)
  { f: 625, dur: 20, cInf: 14, focus: dishAt(180.6, 70) }, // S5b ECU "yang dilihat" (pass-3: focus the dish/label, not the face — the 20 f glide INTO it is kept)
  { f: 692, cInf: 14, focus: dishAt(180.6, 70) }, // top-down dish ECU
  { f: 747, cInf: 12, focus: (f: number): V3 => [179.9, D0 + 1.27, 70.7] }, // S6b writing CU (pass-3.2: kartu pindah ke (180.7, 70.3); fokus titik tengah tangan-kartu — pena di ~(179.2, D0+1.43, 71.2), kartu di (180.7, D0+1.11, 70.3))
  { f: 808, cInf: 12, focus: (f: number): V3 => [179.9, D0 + 1.27, 70.7] }, // S6c pen-down (pass-3.2: sama zona tulis S6b, kartu (180.7, 70.3))
  { f: 867, cInf: 10, focus: eyesAt(163, 71.5) }, // Oxford bench B
  { f: 1025, cInf: 12, focus: (f: number): V3 => [163.13, D0 + 1.6, 71.5] }, // S7b pour CU (pass-3 + E-round: focus the stream between the two flasks — CHN (163.63) + FLOR (162.63) hands, both at D0+1.68)
  { f: 1059, cInf: 10, focus: (f: number): V3 => [162.25, D0 + 1.35, 71.2] }, // S8a dropper CU (pass-3 + E-round: focus between FLOR's face (162.25, D0+1.44) and the pipet/dish (161.89, D0+1.13-1.43) — the old (161, 71.5) was 1.25 m west of her)
  { f: 1178, cInf: 10, focus: eyesAt(162.25, 71.5) }, // S8b FLOR-solo lift (pass-3: focus her face as the dish rises to her hand — was cInf 0, unfocused)
  { f: 1207, cInf: 12, focus: (f: number): V3 => [160.2, D0 + 1.42, 72.8] }, // S9a fill #1 (pass-3 + E-round: focus the flask-flow-bottle zone — pour flask (160.44, D0+1.60, 72.46) -> bottle #1 (160, D0+1.24, 73.2); the v3 Meja A dish focus is gone with the old S9a)
  { f: 1249, dur: 20, cInf: 14, focus: (f: number): V3 => { // S9b tracking CU (pass-3.1 M6: focus follows fillX — the Fleming↔active-bottle midpoint, same as the camera look)
    const fx = fillX(f), bx = f < 1285 ? 162.5 : 165;
    return [(fx + bx) / 2, D0 + 1.4, 72.8];
  } },
  { f: 1383, cInf: 12, focus: dishAt(180.6, 70) }, // "bening" wider
  { f: 1400, cInf: 0 }, // twist wide
  { f: 1542, cInf: 10, focus: (f: number): V3 => { const u = smooth((f - 1542) / 33); return [180.52 + 0.16 * u, D0 + 1.60 + 0.23 * u, 71.5 + 1.0 * u]; } }, // S10b handover (pass-3.2 A1f: fokus mengikuti flask tangan-FLEM (180.52, 71.5) -> tangan-PRYCE (180.68, 72.5) selama serah-terima f1542-1575; pass-3.2c: fokus-y naik +0.23u mengikuti kenaikan labu)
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

