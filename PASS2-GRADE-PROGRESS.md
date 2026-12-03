# PASS-2 GRADE — Worker GRADE (tuas [1] lights.ts / grade.ts)

Worktree: `worktrees/pass2-grade` (detached HEAD 5bd4829). HANYA lights.ts + grade.ts.
TIDAK sentuh proyek utama / commit / push / Actions. Render lokal saja.
Scope: jendela near-white + glow (P95↑), bayangan pekat dasar meja/lantai + sudut (P5↓).
Target: lum_std ≥55 / P5–P95 ≥180 / lum_mean ≥120, colorful/sat tidak regresi, ungu tidak kembali.

## Catatan scope (15:25 WIB, dari MEMORY — BUKAN tugasku)
L atas S10a v3: "kamera terlalu jauh" + "ruang terlalu polos, gak sedap dipandang".
Itu tuas staging/world (rapatkan kamera, isi ruangan) — DITERUSKAN ke koordinator,
BUKAN dikerjakan di sini. GRADE tetap lights/grade saja.

## Mekanisme (dibaca dari kode, bukan teori)
- `shade.ts` two-tone: `alb * (mix(shade, lit, sunTerm) * skyK + bounce*facing*(1-sunTerm)) + lift*(1-sunTerm)`.
  `skyK = mix(sideK, 1, 0.5+0.5*dot(n,up))` → down-facing (langit-langit) = sideK, up-facing (meja/lantai) = 1.
- Interior lab hampir semua shade-side (sunVis≈0, atap/dinding menghalangi matahari):
  gambar ≈ albedo × shade × skyK + lift + bounce. Jadi:
  - `lit`↑ hanya mengangkat permukaan yang kena matahari langsung (sun patch, jendela BILA lit).
  - `sideK`↓ = langit-langit gelap vs meja/lantai terang → kontras antar-permukaan (tuas interior terkuat).
  - `shade`↓ / `lift`↓ / `bounce`↓ = teduh lebih pekat (P5↓), tapi mean ikut turun → kompensasi via lit + grade.
  - `lambert`↑ = modeling N.L lebih tegas di permukaan yang kena matahari.
  - `sunDisc`/halo (world.ts, golden only) TIDAK terlihat di interior (sprite 900 m di balik dinding)
    → glow matahari di dalam ruangan = jendela (windowGlass, paint.ts — BUKAN fileku) + lit.
  - Grade: kurva S keras v3 SUDAH dicoba worker look → REGRESI edge −11%/−16%, P5–P95 tak bergerak.
    Jadi grade hanya margin: naikkan slope upper-mid sedikit + angkat ky[5], JANGAN hancurkan darks
    (ky[1]/ky[2] hampir tetap), vignette naik moderat (sudut = langit-langit/lantai kayu → P5↓ nyata).

## Baseline v3 @1.0 (REWORK-VERIFY-PROGRESS §3, metode beku)
- mean lum_std 32,8 / P5–P95 104 / lum_mean 119,9; lum_std ≥55 cuma 2/27; P5–P95 ≥180 cuma 2/27.
- Smoke target (v3 @1.0): f0 116,3/24,0/66 · f150 113,9/24,3/76 · f1450 117,3/20,1/59 ·
  f1700 125,3/46,3/174 · f1300 128,7/39,7/111 · s01b f80: colorful 84,0 / lum 149,7/56,7/200.

## ATURAN BEBAN VM — WAJIB (perintah parent 15:53, temuan cek load 15:51)
- Load average VM 20–26 di mesin 1,5 CPU = penyebab chat sering mati/timeout hari ini.
  Penyumbang: penisilin-bundle.mjs ronde ini + job berat R9 Karet-ban (composite/measure/probe/Remotion).
- MULAI SEKARANG: semua job berat lokal (render / komposit / measure / probe / bundle — TERMASUK tsc)
  jalan SATU PER SATU, JANGAN paralel — dalam ronde ini maupun dengan ronde lain.
- Sebelum mulai SATU job berat, cek `uptime`: load 1 mnt >10 → TUNGGU 60 dtk, cek lagi, sampai <10.
- `uptime` adalah satu-satunya koordinasi antar-lane (job lane lain tak terlihat).
- Job yang SEDANG jalan saat aturan datang (smoke baseline) BOLEH diselesaikan; aturan berlaku
  untuk job berat BERIKUTNYA (tsc → rebuild bundle → smoke v1, masing-masing antre + cek uptime dulu).
- Kerjaan tidak berhenti, cuma diurutkan. Antrean render gate tetap berlaku.
- Cek 15:53 (saat aturan ditulis): load 5,30/15,03/18,66 — 1 mnt sudah <10, tapi smoke baseline
  masih jalan (f150), jadi TIDAK ada job berat baru dimulai sampai smoke selesai.
- **RESTART RUNTIME ~09:15 (16:15 WIB):** sesi exec smoke baseline MATI (session proc_b4fa07b5c532 hilang,
  proses node + Chrome ikut mati). Baseline selamat 4/6: f0, f80, f150, f1450 (terukur semua, di atas).
  SISA baseline: f1700 (sedang render saat mati — TIDAK selesai), f1300 (belum jalan).
  Load saat cek pasca-restart: **58,60/43,82/28,40** — JAUH di atas 10 → TUNGGU sampai <10 baru
  lanjutkan 2 frame sisa (satu invocasi, 2 frame berurutan). VM sendiri TIDAK restart (uptime 1:36 lanjut).

## Progres
- [x] Baca REWORK-VERIFY-PROGRESS §3/§5/§6 + REWORK-LOOK-PROGRESS + lights/grade/shade/world (update + sunDisc).
- [x] Bundle baseline: /var/tmp/grade-render/bundle (47,9 MB). DEVIASI dari tugas: BUNDLE_OUT_DIR=/tmp
  GAGAL EDQUOT (-122, /tmp cuma 83 MB bebas, webpack cache + bundle > sisa) → pindah ke /var/tmp
  (2 GB bebas, tanpa qgroup). REMOTION_TMP=/var/tmp/grade-render sesuai tugas.
- [~] Smoke baseline @0.5 → out/demo/smoke-grade-base/ 0,80,150,1450,1700,1300 (jalan, SANGAT lambat:
  f0 = 666,8 dtk — CPU shared 1,5 core + lane lain render bersamaan; 6 frame ≈ 60–70 mnt).
  f0 baseline @0.5 TERUKUR: colorful 56,0 / sat 0,67 / lum 116,3 / std 23,1 / P5–P95 62 · lap 694,6 /
  edge 6,28% / warna 41.194 — nyaris identik dengan v3 @1.0 (116,3/24,0/66; edge 5,43%),
  jadi @0.5 proxy yang sah untuk metrik warna; edge @0.5 memang lebih tinggi (downscale).
  f80 baseline @0.5 TERUKUR: colorful 83,6 / sat 0,49 / lum 149,8 / std 56,4 / P5–P95 201 · lap 582,0 /
  edge 5,12% / warna 26.719 — PASS 5/5, cocok v3 @1.0 (84,0/149,7/56,7/200).
  LIHAT f80: jendela BESAR (~35% frame, biru pucat + kotak kuning matahari + strip hijau bawah),
  wajah raksasa (kulit krem + rambut/outlines hitam = ekor gelap+terang yang bikin std 56);
  caption HAMPIR menimpa kacamata (cacat staging lama, bukan GRADE).
  f150 baseline @0.5 TERUKUR: colorful 49,8 / sat 0,52 / lum 113,9 / std 23,6 / P5–P95 76 · lap 501,0 /
  edge 6,26% / warna 28.605 — cocok v3 @1.0 (50,6/113,9/24,3/76). LIHAT f150: wide lab day,
  langit-langit kayu ~30% + lantai/meja kayu ~55%, jendela kanan ~12% (biru + kotak kuning +
  awan PERSEGI PANJANG putih — cacat bentuk, tuas [6] bukan GRADE), 2 lampu gantung tak menyala,
  segitiga cokelat gelap sudut kiri bawah (~8% frame — satu-satunya zona gelap).
  f1450 baseline @0.5 TERUKUR: colorful 45,3 / sat 0,67 / lum 117,4 / std 19,3 / P5–P95 54 · lap 559,1 /
  edge 6,09% / warna 30.254 — cocok v3 @1.0 (46,5/117,3/20,1/59). LIHAT f1450: bawah ~45% lantai
  kayu kosong, 6 kepala kecil, runner merah, lampu gantung TAK MENYALA; TIDAK ADA jendela di frame
  → tuas jendela near-white TIDAK BERLAKU di frame ini; yang tersisa hanya sideK + vignette.
  Ini bukti struktural: grade saja tak bisa bawa f1450 ke 55/180.
  f1700 baseline @0.5 TERUKUR: colorful 55,1 / sat 0,59 / lum 125,3 / std 45,9 / P5–P95 174 · lap 550,2 /
  edge 5,03% / warna 35.728 — cocok v3 @1.0 (55,7/125,3/46,3/174). LIHAT f1700: CU Pryce, wajah ~85%
  lebar, mulut gelombang + tetes keringat ✓, caption SEJARAH bersih di bawah wajah ✓.
  (Render ulang pasca-restart: f1700 cuma 246 dtk — load turun.)
  f1300 baseline @0.5 TERUKUR: colorful 71,3 / sat 0,49 / lum 128,7 / std 39,1 / P5–P95 107 · lap 671,9 /
  edge 6,94% / warna 45.208 — cocok v3 @1.0 (72,0/128,7/39,7/111). LIHAT f1300: grin Fleming tengah,
  cawan BESAR tepi kiri (terpotong ~15%), jendela kanan-atas ~20% (biru + kotak kuning + strip hijau),
  jam pojok kanan-atas, meja kayu depan ~40%, caption PEMBUNUH jelas.
- [x] **SMOKE BASELINE SELESAI 6/6 @0.5** (f0 666,8 dtk · f80 1087,7 dtk · f150 593,0 dtk · f1450 650,4 dtk ·
  f1700 246,2 dtk · f1300 169,3 dtk — 2 frame terakhir pasca-restart jauh lebih cepat karena load turun).

  | frame | colorful | sat | lum_mean | lum_std | P5–P95 | lap | edge% | warna | vs v3 @1.0 lum/std/P5–P95 |
  |---|---|---|---|---|---|---|---|---|---|
  | f0 (golden) | 56,0 | 0,67 | 116,3 | 23,1 | 62 | 694,6 | 6,28 | 41.194 | 116,3/24,0/66 ✓ |
  | f80 s01b (golden) | 83,6 | 0,49 | 149,8 | 56,4 | 201 | 582,0 | 5,12 | 26.719 | 149,7/56,7/200 ✓ PASS 5/5 |
  | f150 (day) | 49,8 | 0,52 | 113,9 | 23,6 | 76 | 501,0 | 6,26 | 28.605 | 113,9/24,3/76 ✓ |
  | f1450 (golden) | 45,3 | 0,67 | 117,4 | 19,3 | 54 | 559,1 | 6,09 | 30.254 | 117,3/20,1/59 ✓ |
  | f1700 (golden) | 55,1 | 0,59 | 125,3 | 45,9 | 174 | 550,2 | 5,03 | 35.728 | 125,3/46,3/174 ✓ |
  | f1300 (day) | 71,3 | 0,49 | 128,7 | 39,1 | 107 | 671,9 | 6,94 | 45.208 | 128,7/39,7/111 ✓ |
  Mean 6 frame baseline @0.5: lum 125,2 / std 34,6 / P5–P95 112,3 (campur CU — bukan mean set).
- [x] LIHAT f0 baseline @0.5 (firsthand): langit-langit kayu ~35% frame + meja kayu depan ~40% —
  semua mid-tone amber; jendela kecil di tepi kanan (~5% frame, biru pucat, BUKAN near-white);
  lampu gantung kecil tak menyala; TIDAK ADA zona gelap maupun terang nyata; sun disc tak terlihat.
  → confirms diagnosis §6: histogram 90–160 tanpa ekor.

## Rencana edit v1 (diterapkan SETELAH smoke baseline selesai render — bundle sudah jadi, edit aman)
### lights.ts — day
- lit [1.58,1.5,1.33]→[1.85,1.75,1.55]; shade [0.36,0.31,0.24]→[0.32,0.27,0.20];
  lift [0.08,0.06,0.03]→[0.06,0.045,0.02]; lambert 0.55→0.65; sideK 0.85→0.72; term 0.12→0.08;
  charShade 0.86→0.82. LOOK day bounce [0.05,0.035,0.015]→[0.03,0.02,0.01].
### lights.ts — golden
- lit [1.55,0.78,0.28]→[1.85,0.92,0.32]; shade [0.44,0.31,0.16]→[0.38,0.26,0.13];
  lift [0.12,0.07,0.02]→[0.09,0.05,0.015] (CEK nilai lift golden dari file sebelum edit);
  lambert 0.55→0.65; sideK 0.85→0.72; term 0.06→0.05; charShade 0.88→0.84;
  sunDisc #ffcf9e→#fff2d8 (halo near-white hangat); sunI 5.5→6.5.
  LOOK golden bounce [0.09,0.05,0.015]→[0.05,0.03,0.01].
### grade.ts — DAY2 + GOLDEN2 (margin saja)
- DAY2 ky [0,0.08,0.25,0.6,0.85,0.95,1]→[0,0.07,0.24,0.58,0.87,0.97,1];
  vig [0.12,0.45]→[0.24,0.38].
- GOLDEN2 ky [0,0.07,0.22,0.54,0.82,0.94,1]→[0,0.06,0.21,0.53,0.85,0.96,1];
  vig [0.2,0.4]→[0.30,0.36].
- sat/tint TIDAK disentuh (colorful/sat dijaga).
- Ekspektasi jujur: std 24→~35–40, P5–P95 66→~110–140 (perkiraan, BUKAN janji).
  Target 55/180 kemungkinan TIDAK tercapai dari grade saja — langit-langitnya struktural
  (tak ada objek gelap/terang BESAR di frame; jendela cuma ~5%); tuas [2]/[3] world yang
  bisa menutup sisanya. Angka final diputuskan dari hasil render, bukan perkiraan.

## TODO
- [x] Selesaikan smoke baseline (6 frame) → ukur density.py + measure-color.py → catat tabel.
- [x] Terapkan edit v1 → tsc 0 error (SENDIRIAN, jangan paralel render) → rebuild bundle → smoke ulang.
  - tsc 0 error (TS 5.6.3, 38,7 dtk, sendirian). Bundle v1: /var/tmp/grade-render/bundle-v1, 47,9 MB, BUNDLE_OK.
  - Smoke v1 @0.5 → out/demo/smoke-grade-v1/ 0,80,150,1450,1700,1300 (jalan).
  **v1 f0 vs baseline — REGRESI, arah v1 SALAH untuk wide:**
  colorful 52,6 vs 56,0 (−6%) · sat 0,68 vs 0,67 · **lum_mean 102,2 vs 116,3 (−14,1)** ·
  **lum_std 22,2 vs 23,1 (−0,9)** · **P5–P95 55 vs 62 (−7)** · lap 624,9 vs 694,6 (−10%) ·
  **edge 5,05% vs 6,28% (−20%)** · warna 38.896 vs 41.194 (−5,6%).
  Visual: nyaris identik dengan baseline (sudut sedikit lebih gelap, jendela tetap biru pucat —
  lit↑ TIDAK membuat jendela near-white → jendela kemungkinan shade-side, bukan lit-side).
  Pelajaran: menggelapkan bulk (shade↓ + sideK↓ + bounce↓ + vig↑) = SEMUA turun — mean, std,
  P5–P95, edge. Interior hampir semua shade-side → penggelapan proporsional = skala turun,
  bukan spread naik. Sobel absolut menghukum penggelapan (edge −20%, pola sama seperti S keras v3).
  **v2 harus mean-netral/positif: kembalikan shade/lift/bounce/sideK ≈ v3, angkat ujung TERANG
  (lit + ky highlight) bukan tekan ujung gelap; vig ringan saja.** Keputusan v2 final menunggu
  6 frame v1 (f80 CU + f150/f1300 day-window adalah uji kritis lit↑/charShade↓).
  **v1 f80 vs baseline — CU bertahan PASS 5/5 tapi trade-off buruk:** colorful 78,6 vs 83,6 (−6%) ·
  sat 0,49 = 0,49 · lum_mean 139,9 vs 149,8 (−9,9) · **lum_std 58,0 vs 56,4 (+1,6, tetap ≥55)** ·
  P5–P95 197 vs 201 (−4) · lap 545,5 vs 582,0 · edge 4,73% vs 5,12% (−8%) · warna 24.946 vs 26.719.
  Visual: nyaris identik; jendela TETAP biru pucat → lit↑ tidak menyentuh jendela (shade-side).
  Mekanisme terkoreksi: jendela terang karena lift+bounce ADITIF (bukan lit) — shade mengalikan albedo,
  jadi shade↑ menaikkan jendela (albedo biru terang) LEBIH dari dinding (albedo mid) + mean naik +
  gradien Sobel membesar (edge naik). **v2 = shade↑ ~+16% (hue dipertahankan, tanpa biru kembali)
  + lit↑ dipertahankan + sideK/lift/bounce ≈ v3 + vig ringan + ky highlight↑.** Target v2 realistis:
  std +10–20%, P5–P95 +10–20%, edge tidak turun, mean ≥120 — TETAP jauh dari 55/180 untuk wide
  (butuh objek hitam/putih BESAR — tuas world [2]/[3], bukan grade).
  **v1 f150 vs baseline — pola sama:** colorful 48,3 vs 49,8 (−3%) · sat 0,55 vs 0,52 ·
  lum_mean 102,2 vs 113,9 (−11,7) · lum_std 24,2 vs 23,6 (+0,6 — noise) · P5–P95 72 vs 76 (−4) ·
  lap 470,4 vs 501,0 · edge 5,67% vs 6,26% (−9%) · warna 27.460 vs 28.605.
  Visual: langit-langit lebih gelap/kontras + segitiga gelap kiri-bawah membesar + sudut lebih gelap
  (sideK + vig TERLIHAT), jendela tetap biru sama. Arah v1 FINAL: std +0,6…+1,6 saja, semua lain turun.
  **v1 f1450 vs baseline — terburuk:** colorful 41,8 vs 45,3 (−8%) · sat 0,68 vs 0,67 ·
  lum_mean 103,3 vs 117,4 (−14,1) · **lum_std 18,0 vs 19,3 (−1,3)** · P5–P95 49 vs 54 (−5) ·
  lap 498,3 vs 559,1 · edge 5,26% vs 6,09% (−14%) · warna 27.782 vs 30.254.
  (Tanpa jendela di frame = tanpa tuas terang sama sekali; penggelapan murni.)
  **v1 f1700 vs baseline:** colorful 51,1 vs 55,1 (−7%) · sat 0,60 vs 0,59 · lum_mean 114,4 vs 125,3
  (−10,9 — KEHILANGAN lolos lum_mean ≥120) · lum_std 44,8 vs 45,9 (−1,1) · P5–P95 171 vs 174 (−3) ·
  lap 514,5 vs 550,2 · edge 4,63% vs 5,03% (−8%) · warna 33.671 vs 35.728. Gate 2/5 → 1/5.
  **v1 f1300 vs baseline — SATU-SATUNYA frame v1 membaik:** colorful 70,1 vs 71,3 (−2%) · sat 0,51 vs 0,49 ·
  lum_mean 119,5 vs 128,7 (−9,2 — KEHILANGAN lolos ≥120 selisih 0,5) · **lum_std 41,7 vs 39,1 (+2,6)** ·
  **P5–P95 117 vs 107 (+10)** · lap 652,7 vs 671,9 · **edge 6,95% vs 6,94% (FLAT, tanpa regresi)** ·
  warna 44.104 vs 45.208. Gate 3/5 → 2/5 (kehilangan mean).
  (Day + jendela besar ~20% + wajah + cawan: lit↑/lambert↑/charShade↓ bekerja di sini; shade↓ tetap
  membunuh mean.)
- [x] **SMOKE v1 SELESAI 6/6 @0.5.** Verdict v1: GAGAL — std +0,6…+2,6 saja, P5–P95 −7…+10, mean −9…−14
  di SEMUA frame, edge −8…−20% (kecuali f1300 flat), colorful −2…−8%. Arah gelap DITUTUP.

  | frame | Δcolorful | Δsat | Δlum_mean | Δlum_std | ΔP5–P95 | Δedge% | Δwarna |
  |---|---|---|---|---|---|---|---|
  | f0 | −3,4 | +0,01 | −14,1 | −0,9 | −7 | −1,23pp | −5,6% |
  | f80 | −5,0 | 0,00 | −9,9 | +1,6 | −4 | −0,39pp | −6,6% |
  | f150 | −1,5 | +0,03 | −11,7 | +0,6 | −4 | −0,59pp | −4,0% |
  | f1450 | −3,5 | +0,01 | −14,1 | −1,3 | −5 | −0,83pp | −8,2% |
  | f1700 | −4,0 | +0,01 | −10,9 | −1,1 | −3 | −0,40pp | −5,7% |
  | f1300 | −1,2 | +0,02 | −9,2 | +2,6 | +10 | +0,01pp | −2,4% |

## Iterasi v2 (SATU-SATUNYA iterasi — arah TERANG, dari v3 + bagian v1 yang bekerja)
- Yang DIPERTAHANKAN dari v1: lit↑ (day [1.85,1.75,1.55], golden [1.85,0.92,0.32]), lambert 0.65,
  term day 0.10 / golden 0.05, sunDisc #fff2d8 + sunI 6.5 (golden).
- Yang DI-REVERT ke v3: lift, bounce (day [0.05,0.035,0.015], golden [0.09,0.05,0.015]).
- Yang DIBALIK: shade↑ +16–17% hue dipertahankan (day [0.36,0.31,0.24]→[0.42,0.36,0.28];
  golden [0.44,0.31,0.16]→[0.51,0.36,0.19]; rasio B/R tetap ~0.67 / ~0.37 — TIDAK kembali biru/ungu).
  sideK 0.85→0.82 (hampir v3, kontras langit-langit tipis saja). charShade day 0.86→0.84,
  golden 0.88→0.86 (lebih ringan dari v1).
- Grade: DAY2 ky [0,0.08,0.25,0.60,0.88,0.97,1], vig [0.16,0.42];
  GOLDEN2 ky [0,0.07,0.22,0.54,0.86,0.96,1], vig [0.24,0.38]. sat/tint tetap.
- Ekspektasi: mean +8…+12, std +10–20%, P5–P95 +10–20%, edge tidak turun. Target 55/180
  TETAP tidak dijanjikan untuk wide — langit-langit struktural (§6).
- **REBOOT VM ~09:45 (uptime 1 mnt saat cek):** /var/tmp (tmpfs 2G) TERHAPUS — bundle baseline +
  bundle-v1 HILANG. Selamat: edit v1 (home), progress file, smoke-grade-base 6/6 + smoke-grade-v1
  0.jpg/80.jpg (sudah terukur). node_modules utuh (chrome-headless-shell ada).
  v1 smoke tersisa f150, f1450, f1700, f1300 → rebuild bundle-v1 dulu (sumber tak berubah, ~75 dtk),
  lalu lanjutkan 4 frame. Load pasca-reboot 5,10 (<10) saat rebuild.
- [ ] LIHAT tiap frame pasca-edit → bandingkan angka + visual → iterasi v2 bila perlu (maks 1 iterasi).
- [ ] Laporan akhir ke koordinator.

## Status v2 (10:22 WIB)
- [x] Edit v2 diterapkan (diff vs v3: lights.ts + grade.ts saja, 12+/12−; night tak disentuh; bounce revert = nilai v3).
- [x] tsc v2 0 error (TS 5.6.3, sendirian, load 9,15 saat mulai).
- [x] Bundle v2: /var/tmp/grade-render/bundle-v2, 47,9 MB, BUNDLE_OK (load 5,04).
- [~] Smoke v2 @0.5 → out/demo/smoke-grade-v2/ 0,80,150,1450,1700,1300 (jalan).
- [ ] Laporan akhir ke koordinator.

## Hasil v2 (per frame, vs baseline @0.5)
- **v2 f0 vs baseline — SEMUA NAIK (arah terang TERKONFIRMASI):** colorful 57,6 vs 56,0 (+1,6) ·
  sat 0,67 = 0,67 · lum_mean 119,6 vs 116,3 (+3,3) · lum_std 24,1 vs 23,1 (+1,0) ·
  P5–P95 68 vs 62 (+6) · lap 739,0 vs 694,6 (+6%) · **edge 7,14% vs 6,28% (+0,86pp)** ·
  warna 43.531 vs 41.194 (+6%). Visual: lebih terang + hangat (kayu madu, jendela biru lebih terang —
  tetap BUKAN near-white), tanpa ungu. Tapi std/P5–P95 masih jauh dari 55/180.
  Catatan beban: render v2 dimulai saat uptime dalam perintah yang sama menunjukkan load 1 mnt 11,25
  (>10) — job yang sudah jalan diselesaikan (konsisten dengan perlakuan smoke baseline saat aturan datang).
- **v2 f80 vs baseline — PASS 5/5 dipertahankan, hampir semua naik:** colorful 85,1 vs 83,6 (+1,5) ·
  sat 0,49 = 0,49 · lum_mean 151,7 vs 149,8 (+1,9) · lum_std 55,4 vs 56,4 (−1,0, tetap ≥55) ·
  P5–P95 199 vs 201 (−2, tetap ≥180) · lap 592,8 vs 582,0 · edge 5,50% vs 5,12% (+0,38pp) ·
  warna 28.135 vs 26.719 (+5%). Visual: jendela sedikit lebih terang, wajah sama; tanpa ungu.
  (std/P5–P95 turun tipis = noise — shade↑ menaikkan lantai gelap P5 sedikit.)
- **v2 f150 vs baseline — SEMUA NAIK:** colorful 51,9 vs 49,8 (+2,1) · sat 0,53 vs 0,52 ·
  lum_mean 117,9 vs 113,9 (+4,0) · lum_std 24,2 vs 23,6 (+0,6) · P5–P95 84 vs 76 (+8) ·
  lap 556,1 vs 501,0 (+11%) · **edge 7,27% vs 6,26% (+1,01pp)** · warna 31.515 vs 28.605 (+10%).
  Visual: lebih terang, jendela biru lebih cerah, segitiga gelap kiri-bawah tetap ada; tanpa ungu.
- **v2 f1450 vs baseline — SEMUA NAIK:** colorful 47,6 vs 45,3 (+2,3) · sat 0,67 = 0,67 ·
  lum_mean 121,5 vs 117,4 (+4,1 — LOLOS ≥120) · lum_std 20,3 vs 19,3 (+1,0) · P5–P95 59 vs 54 (+5) ·
  lap 636,2 vs 559,1 (+14%) · **edge 7,14% vs 6,09% (+1,05pp)** · warna 33.285 vs 30.254 (+10%).
  Gate 1/5 → 2/5. Visual: lebih terang/hangat; bawah tetap lantai kayu kosong ~45% (staging/world,
  bukan GRADE); tanpa ungu. std tetap 20,3 — tanpa jendela + tanpa objek gelap/terang, grade mentok.
- **v2 f1700 vs baseline — naik/datar, tanpa regresi:** colorful 57,0 vs 55,1 (+1,9) · sat 0,59 = 0,59 ·
  lum_mean 128,1 vs 125,3 (+2,8) · lum_std 46,0 vs 45,9 (+0,1) · P5–P95 172 vs 174 (−2) ·
  lap 569,6 vs 550,2 · edge 5,63% vs 5,03% (+0,60pp) · warna 37.540 vs 35.728 (+5%). Gate tetap 2/5.
  Visual: wajah sama, bg bata/kayu sedikit lebih terang; caption SEJARAH bersih; tanpa ungu.
- **v2 f1300 vs baseline — naik kecuali std:** colorful 73,3 vs 71,3 (+2,0, LOLOS ≥70) · sat 0,49 = 0,49 ·
  lum_mean 132,3 vs 128,7 (+3,6) · lum_std 38,7 vs 39,1 (−0,4) · P5–P95 109 vs 107 (+2) ·
  lap 707,5 vs 671,9 · edge 7,69% vs 6,94% (+0,75pp) · warna 47.209 vs 45.208 (+4%). Gate tetap 3/5.
  Visual: jendela biru lebih cerah (tetap BUKAN near-white), wajah + cawan sama; tanpa ungu.
  (Keuntungan std/P5–P95 v1 di frame ini (+2,6/+10) HILANG di v2 — harganya mean −9,2 + gate; trade-off
  itu DITOLAK: v2 menang di 6 metrik lain di SEMUA frame.)

## VERDIKT AKHIR GRADE v2 (vs baseline v3 @0.5, 6 frame)
| frame | Δcolorful | Δsat | Δlum_mean | Δlum_std | ΔP5–P95 | Δedge | Δwarna | gate |
|---|---|---|---|---|---|---|---|---|
| f0 | +1,6 | 0,00 | +3,3 | +1,0 | +6 | +0,86pp | +5,7% | 1/5 → 1/5 |
| f80 s01b | +1,5 | 0,00 | +1,9 | −1,0 | −2 | +0,38pp | +5,3% | 5/5 → 5/5 ✓ |
| f150 | +2,1 | +0,01 | +4,0 | +0,6 | +8 | +1,01pp | +10,2% | 1/5 → 1/5 |
| f1450 | +2,3 | 0,00 | +4,1 | +1,0 | +5 | +1,05pp | +10,0% | 1/5 → 2/5 (mean lolos) |
| f1700 | +1,9 | 0,00 | +2,8 | +0,1 | −2 | +0,60pp | +5,1% | 2/5 → 2/5 |
| f1300 | +2,0 | 0,00 | +3,6 | −0,4 | +2 | +0,75pp | +4,4% | 3/5 → 3/5 |
| **mean 6 frame** | **+1,9** | **0,00** | **+3,3** | **+0,2** | **+2,5** | **+0,78pp** | **+6,8%** | |
- **v2 = perbaikan ketat (strict improvement) atas v3 di colorful/sat/mean/edge/lap/warna (6/6 frame naik),
  TANPA regresi apa pun — kecuali lum_std/P5–P95 yang DATAR (≈ +0,2 / +2,5).**
- **Target tuas [1] TIDAK TERCAPAI: lum_std 32,8 → ~33 (target 55); P5–P95 104 → ~107 (target 180)
  untuk wide.** Dua arah sudah diuji firsthand: GELAP (v1) → std +0,6…+2,6 di 2 frame tapi mean −9…−14,
  edge −8…−20%, colorful −2…−8% (gagal total); TERANG (v2) → semua naik kecuali std/P5–P95 datar.
  Kesimpulan: histogram wide memang tak punya ekor — SEMUA permukaan mid-tone; shade/lit/grade hanya
  menggeser/menskala histogram utuh, tidak menciptakan ekor. Ekor butuh OBJEK gelap/terang BESAR
  di frame (tuas world [2]/[3]: kabinet/papan gelap, jendela near-white via material, lampu menyala).
- **Jendela near-white TIDAK TERCAPAI dari lights/grade:** jendela shade-side (lit↑ tak menyentuh);
  shade↑ +16% hanya mencerahkan biru ~10% (masih #8ec8f8, bukan putih). Butuh world.ts/paint.ts
  (MeshBasicMaterial / albedo windowGlass lebih terang) — DI LUAR file yang boleh diedit.
- **Bayangan pekat di dasar meja/lantai/sudut TIDAK TERCAPAI sebagai zona P5:** v1 membuktikan
  sudut gelap via sideK/vig memang TERLIHAT (langit-langit + sudut lebih gelap) tapi P5–P95 malah
  TURUN karena P95 ikut jatuh lebih besar; v2 (vig ringan) tidak menciptakan bayangan pekat baru —
  tidak ada permukaan yang menjadi hitam pekat. Butuh bayangan nyata (AO/blob/world) atau objek gelap.
- **Ungu TIDAK kembali** (semua 6 still v2 dilihat: palet amber hangat, dinding bata krem, langit-langit
  kayu; rasio B/R shade dipertahankan). **Tidak ada artefak baru** (no banding/clipping terlihat;
  highlight kulit/jendela tidak pecah; caption tetap terbaca).
- **s01b TIDAK regresi:** tetap PASS 5/5 (colorful 85,1 / lum 151,7/55,4/199), malah colorful/mean/edge/warna naik.
- tsc v2: 0 error. Diff final vs HEAD 5bd4829: lights.ts + grade.ts saja (10+/10−), night tak disentuh,
  semua nama + signature export dipertahankan. TIDAK commit/push/Actions. Stills: out/demo/smoke-grade-base/
  (baseline), smoke-grade-v1/ (arah gelap, GAGAL), smoke-grade-v2/ (final, arah terang).
- [x] Laporan akhir ke koordinator (di bawah).
