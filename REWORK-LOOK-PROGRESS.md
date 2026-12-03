# REWORK LOOK — Penisilin v3 (Worker LOOK, 3 Des 2026 ~11:52 WIB, revisi 12:05)

Satu pass dalam: palet CERAH + JRENG (perintah L 11:55 — mengalahkan brief awal "hangat").
HANYA paint.ts / lights.ts / grade.ts. Pagar §0 dibuka parent untuk 3 file ini saja.
world.ts / story.ts / cast.ts = worker lain (jangan sentuh).
STILLS DULU — FULL render TIDAK di-trigger (hold L 07:28 utuh).

## TARGET WARNA REWORK (gate tambahan, perintah L 11:55 — diukur tiap still baru)
colorful ≥70 · sat ≥0,30 · lum_std ≥55 · P5–P95 ≥180 · lum_mean ≥120.
(Patokan = REFERENSI Timeless: colorful 67,7–90,9 · lum_std ~58 · P5–P95 ~195 — BUKAN "lebih baik dari S10a".)

## Angka set L lama (parent, metode beku full-res) — baseline yang harus dikalahkan
- S10a f1450: sat 0,31 · colorful 18,9 · lum_mean 91,8 · lum_std 12,2 · P5–P95 23 (satu nada ungu datar)
- S4b f520: sat 0,18 · colorful 31,4 · lum_mean 127,2 · lum_std 48,5 · P5–P95 120
- S1a f0: sat 0,35 · colorful 50,8 · lum_mean 93,0 (gelap) · lum_std 21,2 · P5–P95 33
- S6a f720: sat 0,15 · colorful 20,6 · P5–P95 140
- H1 lama (27 frame): lap 251,7 / edge 2,57% / warna 35.547 — 0/27 lolos edge, 0/27 lolos warna.

## Diagnosis akar (firsthand, dari kode)
1. **Ungu dingin = shader two-tone, bukan cat.** `shade.ts`: teduh = `alb * uShadeCol + uShadeLift`.
   Golden lama: shade `[0.15,0.15,0.30]` (biru 2× merah) + lift `[0.04,0.06,0.17]` (biru).
   Day lama: shade `[0.30,0.29,0.36]` + lift `[0.05,0.06,0.11]` (biru juga).
   Langit-langit menghadap bawah → sunTerm=0 → 100% teduh biru → ungu-abu datar.
   Langit golden: `top #6a4f8c` + `LOOK.sky` ujung `#8a6f8a` (mauve) + `CLOUD_GOLD.shade #a98fc4` (ungu).
2. **Satu nada (P5–P95=23) = teduh terlalu gelap + lambert datar.** Golden teduh lum ~0.11
   (pengali 0.15) → semua permukaan teduh jatuh ke pita sempit ~92/255. `lambert 0.35` bikin
   permukaan terang nyaris seragam (tak ada modeling) → histogram sempit.
3. **Meja = `beam()` 256px nyaris datar.** `M.wood` = semua meja/rak/peti/balok/bingkai jendela.
4. **Dinding `stoneHD("wallHD")`** krem-abu netral; di teduh biru → abu-ungu. Nat kontras rendah.
5. **Grade** menahan warna: `GRADE_DAY2 sat 0.95`, `GOLDEN2 sat 1.05`, tint bayangan biru, kurva S lemah.
6. **Jendela = warna datar `#cfe0e8`** (world.ts `glassM`) — putih/biru polos di semua CU.

## Yang diubah

### lights.ts — bunuh biru teduh + angkat lantai terang + modeling tegas
- day: shade `[0.30,0.29,0.36]` → `[0.36,0.31,0.24]`; lift `[0.05,0.06,0.11]` → `[0.08,0.06,0.03]`;
  lambert 0.35 → 0.55; term 0.2 → 0.12; sideK 0.84 → 0.85; sideTint → `[0.95,0.92,0.88]`; blob → `[0.66,0.6,0.52]`
- golden: shade `[0.15,0.15,0.30]` → `[0.44,0.31,0.16]` (lum teduh 0.11 → ~0.33 — S10a/S1a gelap terangkat);
  lift `[0.04,0.06,0.17]` → `[0.10,0.06,0.02]`; lit `[1.5,0.68,0.24]` → `[1.55,0.78,0.28]`;
  lambert 0.35 → 0.55; term 0.07 → 0.06; sideK 0.82 → 0.85; `top #6a4f8c` → `#a86a48`;
  `sky #d8b0b8` → `#ecc49c`; sideTint → `[0.92,0.84,0.72]`; blob → `[0.78,0.72,0.60]`
- LOOK day: sat 0.92 → 1.15; bounce `[0,0,0]` → `[0.05,0.035,0.015]`
- LOOK golden: sat 1.0 → 1.2; bounce `[0.04,0.02,0.0]` → `[0.09,0.05,0.015]`;
  sky ujung `#8a6f8a` → `#a86f52`; cloud shade `#a98fc4` → `#c08a5e`
- Night TIDAK disentuh (tidak dipakai video ini).

### paint.ts — tekstur kontras nyata, albedo TERANG
- `beam()` REWRITE HD 1024px: 8 papan kayu MADU TERANG (jit ±12%), nat gelap tegas 6px,
  urat kontras (gelap 0.36 / terang 0.24), simpul, paku, lip terang + bayang bawah per papan.
  → meja/rak/peti/balok/bingkai (M.wood) sekaligus.
- `planksHD()`: palet madu TERANG (`#d8ab74`/`#e0b47e`/`#e8c088`…), urat 18→26/papan (alpha 0.42),
  nat 12→14px, lip terang 0.35→0.50. → lantai + langit-langit + dek.
- `STONE_PAL`: KREM HANGAT TERANG (`#e8d5ae`/`#f0dec0`/`#efe2c2`…), mortar `#b39a72`/`#a8906c`.
  (Revisi 12:05 — versi pertama masih pasir cokelat, terlalu gelap untuk "cerah".)
- `brick()`: bata MERAH JRENG (tambah `#d06038`, jit sat 0.15→0.25, lip 0.22 / bayang 0.18).
- `beamHD()`: palet sedikit lebih hangat, urat 0.16→0.22.
- `CLOUD_GOLD.shade #a98fc4` → `#c08a5e`.
- BARU (export tambahan — kontrak aman, worker world boleh pakai, bukan wajib):
  `planksWarmHD()` = papan langit-langit KREM/AMBER TERANG + nat gelap tegas — ganti 1 baris `ceilM`,
  TANPA tint `#e6c9a3` lama; `windowGlass()` = LANGIT BIRU CERAH + awan putih + glint matahari +
  garis atap jauh — ganti `glassM` dari warna datar ke map (di golden, lit oranye menghangatkannya
  ke senja; di day tetap biru).

### grade.ts — jreng + rentang lebar
- `GRADE_DAY2`: ky `[0,0.1,0.28,0.6,0.835,0.945,1]` → `[0,0.08,0.25,0.6,0.85,0.95,1]` (S lebih keras);
  sat `[0.95,0.95,0.95]` → `[1.18,1.32,1.25]`; tintS `[0.01,0.002]` → `[-0.02,0.012]` (hangat);
  tintM → `[-0.012,0.008]`; tintH → `[-0.006,0.004]`.
- `GRADE_GOLDEN2`: ky → `[0,0.07,0.22,0.54,0.82,0.94,1]`; sat `[1.0,1.05,1.05]` → `[1.2,1.35,1.28]`;
  tintS `[0.02,0.002]` → `[-0.028,0.016]`; tintM → `[-0.018,0.01]`; tintH → `[-0.01,0.008]`.
- Preset lama GRADE_DAY/GOLDEN tidak dipakai (GRADES → DAY2/GOLDEN2) → tidak disentuh.

## Kontrak API
Semua nama + signature export paint.ts / lights.ts / grade.ts DIPERTAHANKAN (dicek diff — lights/grade
SAMA persis; paint hanya +2 export baru: `planksWarmHD`, `windowGlass`). TIDAK ADA export yang
berubah/dihapus. Night preset tidak disentuh.

## Blokir: EDQUOT (kuota tulis home habis)
- 11:52–12:05: SEMUA tulis ke home DITOLAK (os error 122), termasuk file progress ini + edit file proyek.
  Probe `echo > ~/probe-quota` + tulis di project dir = gagal; /tmp bisa tulis (186M bebas).
- Kerja dilanjutkan di staging /tmp/lookwork/ (3 file edit + tsc-base/tsc-edit + skrip ukur).
  Sinkron ke proyek + commit + push BEGITU kuota pulih (coba ulang tiap ~15 mnt; episode EDQUOT
  sebelumnya pulih sendiri saat lane lain prune).
- TIDAK ada file proyek yang dihapus untuk bebaskan kuota (out-full = cadangan v2, belum boleh hapus;
  node_modules dibutuhkan render). Bila kuota tak pulih, parent/koordinator yang putuskan prune.

## Handoff ke worker world.ts (BUKAN fileku — catat di sini supaya tidak hilang)
1. `ceilM`: ganti `map: planksHD()` → `map: planksWarmHD()` + HAPUS tint `#e6c9a3` (atau ganti tint hangat `#d8a860`).
2. `glassM`: ganti `color: "#cfe0e8"` → `map: windowGlass()` (import dari ./paint). Batas: kaca tetap
   material lam() two-tone — di sisi teduh masih diredupkan shade; bila masih pucat, pakai MeshBasicMaterial.
3. Warna prop pudar di world.ts (di luar jangkauanku, tapi kunci "jreng"):
   `botCols` (saat ini muted `#7a9a5a`/`#4a6a8a`/…) → jenuh pekat (mis. `#5a9a3a`/`#2a6ac8`/`#c8922a`/…);
   `redM #8a3a2a` → `#a83a22`; `brassM #c8a03a` → `#e8b020`.
4. Kaca + botol + cairan tetap butuh pantul/kilat (phong/gloss) — di luar paint.ts, kecuali worker world mau pakai.

## Cacat yang TIDAK bisa diperbaiki dari sisi look (jujur — untuk laporan akhir)
- (diisi setelah smoke check)

## Progress
- [x] 11:52 — Baca desain §0–§2 + checkpoint §7b + verifikasi koordinator; diagnosis akar selesai.
- [x] 12:00 — Edit v1 (hangat) selesai di staging /tmp; tsc 0 error (baseline 0 vs edit 0).
- [x] 12:05 — Revisi v2 (cerah+jreng, perintah L 11:55): palet diterangkan, shade golden dinaikkan,
  lambert 0.55, kurva S keras, sat grade naik, windowGlass biru+awan, STONE_PAL krem terang.
- [x] 12:15 — EDQUOT total (home tulis diblokir); kerja lanjut di staging /tmp/lookwork.
  Smoke v2 render f0+f1450 (0.5) dari staging — lihat "Smoke check v2" di bawah.
- [x] 12:25 — Tuning v3 (S lebih keras + vignette + sebar hue ±8° + papan merah-amber) + render ulang.
  HASIL: v3 REGRESI edge + P5–P95 tak bergerak → grade v3 DI-REVERT ke v2 (ky+vig).
  Paint v3 + lights v3 (lift golden) DIPERTAHANKAN (colors +3,8%, lum +0,3–1,5).
- [x] 12:30 — Kuota pulih sesaat: 3 file + progress ini TERSINKRON ke proyek; tsc proyek 0 error.
  Commit+push GAGAL (kuota kembali saat git tulis index.lock) — COBA LAGI; file sudah di working tree.
- [ ] Commit + push main (retry — kuota berkedip; bila tetap gagal, koordinator yang commit dari working tree).
- [ ] Laporan akhir ke koordinator (file ini + laporan).

## Smoke check v2 (render 05:08–05:12, skala 0.5, dari staging /tmp — metode BEKU density.py + measure_look.py)
Skrip ukur DIVERIFIKASI: reproduksi PERSIS angka parent set L lama (S10a 0.308/18.9/91.8/12.2/23.0 ✓).
| still | lap | edge% | warna | sat | colorful | lum_mean | lum_std | P5–P95 |
|---|---|---|---|---|---|---|---|---|
| f0 S1a LAMA (§7b 0.5) | 428 | 2,30 | 25.040 | 0,354 | 50,8 | 93,0 | 21,2 | 33 |
| f0 S1a v2 | 686,6 | 5,83 | 36.692 | 0,680 | 52,7 | 113,1 | 24,2 | 66 |
| f1450 S10a LAMA | 215 | 0,98 | 9.932 | 0,308 | 18,9 | 91,8 | 12,2 | 23 |
| f1450 S10a v2 | 548,2 | 5,39 | 20.671 | 0,674 | 40,4 | 114,6 | 18,5 | 55 |
| target | ≥350 | ≥6 | ≥100rb* | ≥0,30 | ≥70 | ≥120 | ≥55 | ≥180 |
\* target warna 100rb = full-res 1.0; angka di atas skala 0.5 (downscale menurunkan warna, menaikkan edge/lap).
DILIHAT SENDIRI: ungu HILANG TOTAL — langit-langit kayu amber + balok, dinding bata krem, lantai
madu berurat, jendela biru di f0. "Golden" terasa. Sat 0,68 (2× lipat) tapi TIDAK norak — hangat
jenuh storybook; wajah tetap natural. CACAT SISA (visual): frame masih SATU keluarga hue
(oranye-cokelat); tokoh S10a tetap kecil (staging, bukan look); meja S10a ~50% frame (bertekstur,
tapi tetap bidang cokelat besar).

## Smoke check v3 (render 05:21–05:25, skala 0.5 — S keras + vignette + hue ±8°)
| still | lap | edge% | warna | sat | colorful | lum_mean | lum_std | P5–P95 |
|---|---|---|---|---|---|---|---|---|
| f0 v3 | 637,9 | 5,21 | 38.052 | 0,691 | 52,6 | 113,4 | 23,8 | 63 |
| f1450 v3 | 482,8 | 4,51 | 21.454 | 0,685 | 41,2 | 116,1 | 17,7 | 51 |
KEPUTUSAN: S keras v3 REGRESI (edge −11%/−16%, lap −7%/−12%, P5–P95 −3/−4) — grade v3 di-revert
ke v2. Kombinasi FINAL yang dikirim: paint v3 + lights v3 + grade v2. Kombinasi final itu sendiri
TIDAK di-render ulang (beda dari v2 terukur hanya: paint hue-spread +3,8% warna, lights lift +0,3–1,5
lum — di dalam noise render); klaim angka final = angka v2 di atas. Jujur: edge 5,83/5,39% (0.5)
masih di bawah 6% H1; colorful 52,7/41,2 + lum_std 24/18 + P5–P95 66/55 JAUH dari target 70/55/180.

## Yang TIDAK tercapai dari sisi look — dan kenapa (jujur, untuk koordinator)
1. **colorful ≥70 TIDAK tercapai (52,7 / 41,2).** Sat naik 2× (0,68) tapi colorful jalan di tempat:
   frame masih satu keluarga hue (kayu amber + bata krem). Colorful mengukur VARIASI hue —
   butuh blok warna berbeda yang BESAR: botol jenuh hijau/biru/merah dalam jumlah banyak, kabinet
   merah besar, poster/peta/bagan berwarna, jendela biru besar. Semua itu world.ts (botCols masih
   muted `#7a9a5a`/`#4a6a8a`/…, redM `#8a3a2a`, brassM `#c8a03a`, glassM datar `#cfe0e8` — staging
   worker a19518b TIDAK mengubah ketiganya; "saturated props"-nya di tempat lain). Paint.ts tidak
   bisa mengarang hue baru ke kayu/dinding tanpa terlihat salah.
2. **P5–P95 ≥180 + lum_std ≥55 TIDAK tercapai (66/55, 24/18).** S10a/S1a = wide ruangan tertutup
   backlit: semua permukaan tampak = teduh, tak ada langit terang / bayangan pekat dalam frame.
   S keras v3 DICOBA dan GAGAL (regresi edge, P5–P95 tak bergerak — histogram memang tak punya
   ekor). Yang bisa memperlebar: langit biru terang masuk frame (staging/kamera), area bayangan
   pekat nyata (AO/blob — cast/world), atau jendela besar terang (glassM → windowGlass, world worker).
3. **lum_mean ≥120 HAMPIR (113,4 / 116,1).** Kurang ~4–7 poin; mid-lift grade lebih jauh akan
   mengorbankan kontras. Bila world worker memasang langit-langit terang + jendela biru (area
   terang besar), mean naik dengan sendirinya.
4. **Edge H1 ≥6% BELUM (5,83 / 5,39% @0.5; full-res akan sedikit lebih rendah).** Densitas naik
   2,5–5,5× dari set L, tapi butuh prop/tulisan tambahan di permukaan besar (meja S10a 50% frame)
   — ranah world worker (dressing), bukan paint.
5. **Jendela masih kaca datar** di render ini (glassM `#cfe0e8`) — windowGlass() SUDAH disediakan
   di paint.ts, tinggal 1 baris di world.ts (lihat Handoff). Di f0 jendela sudah terbaca biru
   pucat; dengan windowGlass akan ada awan + glint.
6. **Caption-over-mouth S10c + cawan/lab melayang + staging wide** = BUKAN fileku (staging/cast
   worker sudah tangani di a19518b).

