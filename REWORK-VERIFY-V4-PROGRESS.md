# VERIFIKASI — Penisilin v4 pass-2 (Worker VERIFIKASI v4, 3 Des 2026 ~17:48 WIB)

Project: `~/workspace/youtube-learn/KruScTmPReg/diremehkan/penisilin/project/`,
repo ludigaming48-tech/diremehkan-penisilin, HEAD **cf8bf19** (origin/main — merge pass-2,
GRADE v2 + WORLD fill + STAGING [5][6b][6e][8], tsc 0).
Baseline v3 (§3 REWORK-VERIFY-PROGRESS.md): lap mean 381,5 / edge 5,18% / warna 61.506;
MENDEKATI 14 / JAUH 13 / SAMAKAN 0 (set L v3: 0/12/15); GATE v3 GAGAL.
STILLS DULU — FULL TIDAK PERNAH di-trigger (hold L 07:28 utuh). Worker ini TIDAK edit kode,
TIDAK commit/push, TIDAK trigger Actions.

## 0. KONFIRMASI HEAD + BUNDLE
- [x] `git log --oneline -1`: cf8bf19 Pass-2 merge: GRADE v2 + WORLD fill + STAGING [5][6b][6e][8] (tsc 0).
- [x] Bundle fresh dari HEAD cf8bf19: `/tmp/penisilin-bundle-verify-v4`, 47,9 MB (BUNDLE_OK, 28 dtk),
  index.html ADA. REMOTION_TMP=/var/tmp/verify-v4-render. Load saat build 7,07 (<10).
- [ ] tsc — TIDAK dijalankan ulang oleh worker verifikasi (HEAD merge sudah tsc 0 per commit;
  verifikasi ini hanya render+ukur; bila perlu, catat di sini).

## 1. RENDER 27 STILL @1.0 → out/demo/frames-penisilin-v4/ (file `s<frame>.jpg`)
Pemetaan frame → nama (per tugas v4; CATATAN: berbeda dari §2 v3 di 5 frame —
s03b f404 (v3: f410), s03c f425 (v3: f414), s04b f520 (v3: f530), s06b f780 (v3: f755),
s08a f1100 (v3: f1075); s05a TETAP f590 per tugas):
f0 s01a-hook · f80 s01b-face · f150 s02a-establishing · f240 s02b-walkin · f300 s02c-lift ·
f370 s03a-eject · f404 s03b-windup · f425 s03c-flight · f445 s03d-clang · f470 s04a-standoff ·
f520 s04b-holdup · f590 s05a-microscope · f660 s05b-grin · f735 s06a-ecu · f780 s06b-naming ·
f850 s06c-dazed · f950 s07a-takeover · f1040 s07b-takeover-cu · f1100 s08a-holdup ·
f1190 s08b-production · f1220 s09a-dish-light · f1300 s09b-present · f1395 s09c-clear ·
f1450 s10a-1942 · f1560 s10b-twist · f1700 s10c-rival · f1795 s10d-tableau.
Render: `REUSE_BUNDLE=/tmp/penisilin-bundle-verify-v4 node scripts/penisilin-stills.mjs
out/demo/frames-penisilin-v4/s <frame> 1.0` — SATU frame per invocasi, cek `uptime` (<10) sebelum tiap job.

- [x] f0 s01a-hook — 110,7 dtk, 1080×1920, 416.679 B
- [x] f80 s01b-face — 139,7 dtk, 1080×1920, 180.341 B
- [x] f150 s02a-establishing — 122,7 dtk, 1080×1920, 243.637 B
- [x] f240 s02b-walkin — 117,3 dtk, 1080×1920, 326.164 B
- [x] f300 s02c-lift — 128,0 dtk, 1080×1920, 345.887 B — H1 PASS (pertama di set)
- [x] f370 s03a-eject — 134,9 dtk, 1080×1920, 411.037 B
- [x] f404 s03b-windup — 197,8 dtk, 1080×1920, 302.311 B — H1 PASS (kedua di set)
- [x] f425 s03c-flight — 167,1 dtk, 1080×1920, 391.063 B
- [x] f445 s03d-clang — 118,1 dtk, 1080×1920, 336.387 B
- [x] f470 s04a-standoff — 62,1 dtk, 1080×1920, 313.736 B
- [x] f520 s04b-holdup — 63,7 dtk, 1080×1920, 218.725 B
- [x] f590 s05a-microscope — 53,6 dtk, 1080×1920, 270.162 B
- [x] f660 s05b-grin — 68,5 dtk, 1080×1920, 211.006 B — PASS 5/5 (kedua di set)
- [x] f735 s06a-ecu — 99,5 dtk, 1080×1920, 168.041 B
- [x] f780 s06b-naming — 111,4 dtk, 1080×1920, 324.329 B — H1 PASS (ketiga di set)
- [x] f850 s06c-dazed — 64,1 dtk, 1080×1920, 369.624 B
- [x] f950 s07a-takeover — 53,7 dtk, 1080×1920, 344.263 B
- [x] f1040 s07b-takeover-cu — 58,0 dtk, 1080×1920, 299.834 B
- [x] f1100 s08a-holdup — 57,6 dtk, 1080×1920, 310.380 B
- [x] f1190 s08b-production — 227,2 dtk, 1080×1920, 279.966 B
- [x] f1220 s09a-dish-light — percobaan #1 GAGAL 11:36 (SIGTERM + Target closed, VM restart, bundle hilang); retry #2 BERHASIL 181,4 dtk, 1080×1920, 274.244 B (bundle rebuild 11:40)
- [x] f1300 s09b-present — 235,6 dtk, 1080×1920, 262.825 B
- [x] f1395 s09c-clear — 149,8 dtk, 1080×1920, 314.414 B (load-wait 16,91→12,53→8,58)
- [x] f1450 s10a-1942 — 62,7 dtk, 1080×1920, 231.469 B
- [x] f1560 s10b-twist — 57,8 dtk, 1080×1920, 365.841 B
- [x] f1700 s10c-rival — 147,7 dtk, 1080×1920, 226.228 B
- [x] f1795 s10d-tableau — 289,0 dtk, 1080×1920, 370.811 B
- [x] SEMUA 27/27 still selesai (12:05 WIB); dimensi terverifikasi ffprobe: 27/27 = 1080×1920.
  INSIDEN: VM restart ~11:35 (uptime 1 mnt) mematikan render f1220 percobaan #1 (SIGTERM +
  Target closed) + menghapus bundle /tmp; 20 still di disk selamat; bundle REBUILD 11:40
  (47,9 MB, index.html ADA); retry f1220 #2 sukses 181,4 dtk.

## 2. UKUR 27 STILL @1.0 (metode BEKU — density.py Sobel T=120 full-res + measure-color.py)
(diisi per frame selesai; v3 = REWORK-VERIFY-PROGRESS.md §3)

| Still | lap v4 | lap v3 | edge% v4 | edge% v3 | warna v4 | warna v3 | colorful v4 | colorful v3 | sat | lum_mean | lum_std | P5–P95 | lolos 5/5 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| s01a f0 | 546,5 | 438,3 | 8,99 | 5,43 | 90.093 | 70.499 | 64,1 | 57,0 | 0,70 | 115,6 | 32,5 | 92 | 1/5 |
| s01b f80 | 262,5 | 287,3 | 3,71 | 3,75 | 53.552 | 38.662 | 82,2 | 84,0 | 0,51 | 135,3 | 64,8 | 199 | 5/5 |
| s02a f150 | 513,6 | 343,6 | 7,39 | 5,50 | 87.144 | 48.481 | 73,4 | 50,6 | 0,50 | 127,4 | 46,1 | 137 | 3/5 |
| s02b f240 | 454,5 | 359,1 | 7,21 | 4,86 | 99.751 | 74.560 | 44,1 | 38,8 | 0,49 | 107,2 | 36,7 | 105 | 1/5 |
| s02c f300 | 575,2 | 410,7 | 8,55 | 5,29 | 108.274 | 79.652 | 55,6 | 54,7 | 0,51 | 123,9 | 39,9 | 131 | 2/5 |
| s03a f370 | 524,8 | 414,6 | 8,70 | 5,74 | 89.417 | 72.458 | 43,3 | 38,2 | 0,51 | 116,1 | 31,2 | 107 | 1/5 |
| s03b f404 | 507,4 | 411,1* | 7,46 | 6,27* | 101.626 | 87.338* | 50,7 | 46,1* | 0,43 | 124,7 | 46,0 | 154 | 2/5 |
| s03c f425 | 476,8 | 347,9* | 7,73 | 6,11* | 82.726 | 68.079* | 42,1 | 35,4* | 0,50 | 111,2 | 29,6 | 93 | 1/5 |
| s03d f445 | 504,0 | 441,8 | 8,18 | 6,23 | 93.389 | 80.248 | 56,5 | 58,2 | 0,51 | 119,6 | 36,4 | 126 | 1/5 |
| s04a f470 | 428,9 | 343,6 | 8,12 | 5,76 | 66.910 | 48.151 | 56,2 | 58,3 | 0,51 | 116,7 | 30,7 | 101 | 1/5 |
| s04b f520 | 397,0 | 443,9* | 6,70 | 5,29* | 75.925 | 62.640* | 75,4 | 79,2* | 0,48 | 128,2 | 43,2 | 131 | 3/5 |
| s05a f590 | 415,4 | 400,6 | 6,27 | 4,42 | 71.524 | 66.831 | 51,0 | 46,9 | 0,53 | 113,5 | 30,9 | 92 | 1/5 |
| s05b f660 | 483,4 | 296,5 | 6,92 | 5,29 | 73.953 | 63.194 | 71,1 | 69,5 | 0,46 | 125,6 | 58,7 | 202 | 5/5 |
| s06a f735 | 290,7 | 251,9 | 3,19 | 2,94 | 43.790 | 42.605 | 48,6 | 41,3 | 0,45 | 106,2 | 38,7 | 130 | 1/5 |
| s06b f780 | 481,0 | 413,9* | 7,48 | 5,60* | 101.436 | 87.848* | 51,5 | 45,8* | 0,49 | 116,8 | 38,6 | 121 | 1/5 |
| s06c f850 | 557,3 | 474,2 | 8,00 | 6,03 | 82.657 | 70.102 | 47,6 | 43,6 | 0,49 | 124,1 | 39,0 | 134 | 2/5 |
| s07a f950 | 513,9 | 396,0 | 8,25 | 4,89 | 65.566 | 54.266 | 40,8 | 37,0 | 0,52 | 118,2 | 26,8 | 83 | 1/5 |
| s07b f1040 | 481,4 | 392,6 | 7,46 | 4,52 | 56.206 | 50.258 | 39,0 | 35,6 | 0,51 | 116,2 | 27,0 | 82 | 1/5 |
| s08a f1100 | 458,8 | 452,3* | 8,34 | 5,72* | 55.615 | 46.394* | 40,0 | 36,4* | 0,52 | 118,4 | 23,9 | 78 | 1/5 |
| s08b f1190 | 371,3 | 362,3 | 6,42 | 5,83 | 60.305 | 46.741 | 42,7 | 46,9 | 0,50 | 117,7 | 30,8 | 88 | 1/5 |
| s09a f1220 | 494,5 | 400,3 | 8,50 | 5,78 | 74.796 | 60.283 | 68,5 | 72,3 | 0,50 | 124,7 | 37,6 | 122 | 2/5 |
| s09b f1300 | 545,4 | 419,8 | 8,38 | 5,68 | 86.601 | 68.697 | 66,0 | 72,0 | 0,45 | 129,2 | 43,9 | 141 | 2/5 |
| s09c f1395 | 468,0 | 380,1 | 7,89 | 5,58 | 74.122 | 54.160 | 57,9 | 60,3 | 0,50 | 117,6 | 32,1 | 102 | 1/5 |
| s10a f1450 | 415,6 | 368,3 | 5,50 | 5,18 | 85.129 | 54.963 | 88,4 | 46,5 | 0,58 | 124,9 | 47,8 | 173 | 3/5 |
| s10b f1560 | 451,6 | 365,2 | 6,97 | 4,35 | 65.545 | 53.759 | 55,2 | 50,8 | 0,65 | 120,9 | 26,6 | 82 | 2/5 |
| s10c f1700 | 297,7 | 278,5 | 3,87 | 3,06 | 52.910 | 50.122 | 60,3 | 55,7 | 0,59 | 128,9 | 46,7 | 171 | 2/5 |
| s10d f1795 | 496,3 | 404,8 | 7,29 | 4,65 | 75.355 | 59.673 | 61,5 | 60,6 | 0,65 | 121,8 | 29,1 | 91 | 2/5 |
| **MEAN v4** | **459,8** | **381,5** | **7,17%** | **5,18%** | **76.827** | **61.506** | **56,8** | **52,7** | **0,52** | **120,4** | **37,6** | **121,0** | |
| **MEAN ref (16 frame)** | **473,2** | | **8,8%** | | **152.102** | | **72,0** | | **0,33** | **132,2** | **55,1** | **186,8** | |

### Hitungan lolos v4 (27 frame) vs v3
| Ambang | v4 | v3 |
|---|---|---|
| lap ≥350 | 24/27 (gagal: s01b 262,5 · s06a 290,7 · s10c 297,7 — semua CU/ECU) | 21/27 |
| edge ≥6% | 23/27 (gagal: s01b 3,71 · s06a 3,19 · s10a 5,50 · s10c 3,87) | 4/27 |
| warna ≥100rb | 3/27 (s02c 108.274 · s03b 101.626 · s06b 101.436) | 0/27 |
| H1 ketiga lolos | 3/27 (s02c · s03b · s06b) | 0/27 |
| colorful ≥70 | 5/27 (s01b 82,2 · s02a 73,4 · s04b 75,4 · s05b 71,1 · s10a 88,4) | 4/27 |
| sat ≥0,30 | 27/27 | 27/27 |
| lum_mean ≥120 | 13/27 | 9/27 |
| lum_std ≥55 | 2/27 (s01b 64,8 · s05b 58,7 — hanya CU) | 2/27 |
| P5–P95 ≥180 | 2/27 (s01b 199 · s05b 202 — hanya CU) | 2/27 |
| PASS 5/5 | 2/27 (s01b · s05b) — sama seperti v3 (s01b) + s05b baru | 1/27 |

### Terburuk / terbaik v4
- lap: terendah s01b 262,5 · tertinggi s02c 575,2 (ref mean 473,2 — v4 mean 97% ref).
- edge: terendah s06a 3,19% · tertinggi s01a 8,99% (v4 mean 7,17% = 81% ref).
- warna: terendah s06a 43.790 · tertinggi s02c 108.274 (v4 mean 76.827 = 50% ref — GAP TERBESAR).
- colorful: terendah s07b 39,0 · tertinggi s10a 88,4 (v4 mean 56,8 = 79% ref).
- lum_std: terendah s08a 23,9 · tertinggi s01b 64,8 (v4 mean 37,6 = 68% ref).
- P5–P95: terendah s08a 78 · tertinggi s05b 202 (v4 mean 121,0 = 65% ref).
- Naik vs v3: lap +20,5% · edge +1,99pp · warna +24,9% · colorful +4,1 · lum_mean +0,5.
  Lap naik di 26/27 frame (hanya s04b turun vs f530 — frame berbeda); edge naik di 26/27
  (hanya s01b −0,04pp, datar); warna naik di 27/27. Colorful TURUN di 7 frame: s01b −1,8 ·
  s03d −1,7 · s04a −2,1 · s08b −4,2 · s09a −3,8 · s09b −6,0 · s09c −2,4
  (terbesar s09b — jendela biru membesar, ragam hue turun; s09a/s09b kehilangan lolos ≥70
  yang dimiliki v3).

\* v3 di frame BERBEDA (f410/f414/f530/f755/f1075) — banding angka untuk 5 baris ini tidak apple-to-apple,
hanya indikasi.
Target H1: lap ≥350 / edge ≥6% / warna ≥100rb; warna: colorful ≥70 / sat ≥0,30 / lum_mean ≥120 /
lum_std ≥55 / P5–P95 ≥180.

## 3. BANDING SIDE-BY-SIDE vs REFERENSI (27/27 — dilihat langsung per still)
Ref sama seperti v3 (§4). Verdict: SAMAKAN / MENDEKATI / JAUH.

| Still | Ref | Verdict v4 | Verdict v3 | Catatan banding (firsthand) |
|---|---|---|---|---|
| s01a f0 | race-s1 t4.5 | MENDEKATI (lemah) | JAUH | Kepala ~6–7% + jendela + jam; bawah kayu ber-nat; masih lebih kosong dari ref |
| s01b f80 | gascap2 t2.0 | MENDEKATI | MENDEKATI | Caption bersih dari mata/kacamata (jarak 35%); wajah utuh; PASS 5/5 |
| s02a f150 | gascap13 t30 | MENDEKATI (kuat) | JAUH | Jendela utuh + matahari bulat + awan blob + jam + label + cawan berkoloni; kepala target [8] LOLOS |
| s02b f240 | cannon6 t12 | MENDEKATI (lemah) | JAUH | Walk-in terbaca (kaki terangkat); karpet + rak botol; bawah ~30% mat cokelat datar |
| s02c f300 | gascap2 t2.0 | MENDEKATI (kuat) | MENDEKATI (lemah) | Cawan diangkat + jendela; H1 PASS |
| s03a f370 | race-s6 t25.7 | JAUH | JAUH | Ruangan penuh tapi aksi lempar tak terbaca; kepala ~5–6% |
| s03b f404 | gascap16 t33.5 | MENDEKATI (paling lemah) | MENDEKATI | Cawan besar berkoloni menempel kepala; TANGAN TIDAK TERBACA (lengan di balik cawan) |
| s03c f425 | race-s6 t25.7 | MENDEKATI (lemah) | JAUH | Trail 3 cawan mengecil ke dinding terbaca; barel kayu bertekstur; tanpa pelempar/target (by design) |
| s03d f445 | gascap16 t33.5 | MENDEKATI | MENDEKATI (lemah) | Glint asterisk kecil terikat di atas mulut tong (bukan glow putih) |
| s04a f470 | spiral13 t35 | MENDEKATI (lemah) | JAUH | Kepala ~6–7%; ruangan penuh; aksi standoff terbaca |
| s04b f520 | spiral13 t35 | MENDEKATI | MENDEKATI | Hold-up terbaca; MASIH STERN (grin baru f523+, mapping f520) |
| s05a f590 | spiral13 t35 | MENDEKATI (lemah) | JAUH | Fleming DI eyepiece ✓, spark HILANG ✓, stage menyentuh dagu (bukan membelah mulut) — LOLOS DENGAN CATATAN |
| s05b f660 | gascap2 t2.0 | MENDEKATI | MENDEKATI | Grin + cawan; PASS 5/5 |
| s06a f735 | race-s9 t37.5 | MENDEKATI (lemah) | JAUH | ECU cawan berdetail (rim + agar + koloni hijau besar + satelit); terendah di set (sifat ECU) |
| s06b f780 | race-s11 t43.1 | MENDEKATI | MENDEKATI | Cawan berkoloni + rim; glint TIDAK terlihat (jendela burst "name" lewat — v3 f755; mapping f780) |
| s06c f850 | gascap27 t58 | JAUH | JAUH | Debu + cawan BERTAHAN (staging tidak diubah): 6 gumpal putih kecil tanpa sumber; cawan kubah polos tanpa koloni; langit-langit ~45% |
| s07a f950 | fueltruck-s5 t23 | MENDEKATI (lemah) | JAUH | Labu DI TANGAN ✓ (tegak, lengan menyambung); kepala ~8–9% |
| s07b f1040 | fueltruck-s5 t23 | MENDEKATI (kuat) | MENDEKATI (paling lemah) | Labu tegak + cairan kuning + burst "takeover" asterisk putih kecil DI DALAM labu ✓ |
| s08a f1100 | cannon23 t58 | MENDEKATI | MENDEKATI | Glint "ok" TIDAK terlihat (burst f1065–1089; f1100 di luar jendela — mapping) |
| s08b f1190 | race-s1 t4.5 | MENDEKATI (lemah) | JAUH | Labu UTUH pasca-fix #2 ✓ (margin kanan ~7%); kepala 11% [8] LOLOS ✓; TAPI labu menutupi ~1/3 wajah FLOR (mata kanan tertutup); bawah ~50% kayu |
| s09a f1220 | spiral16 t45 | MENDEKATI | MENDEKATI | Jendela UTUH: matahari BULAT + awan BLOB + bukit + jam ✓; cawan di tangan, menengadah; colorful −3,8 (kehilangan lolos ≥70) |
| s09b f1300 | race-s9 t37.5 | MENDEKATI | MENDEKATI | Grin besar + cawan besar + caption PEMBUNUH; colorful −6,0 (kehilangan lolos ≥70) |
| s09c f1395 | gascap28 t60 | MENDEKATI (lemah) | JAUH | 3 kepala grin + jendela utuh + cawan berisi; zona bening TERBACA sebagai area putih di sekeliling mould (bukan garis tegas) |
| s10a f1450 | gascap28 t60 | MENDEKATI (kuat) | JAUH | 6 kepala 9–13% [8] LOLOS ✓ + jendela utuh + cawan + caption 1942; colorful 88,4 TERTINGGI di set; bawah pita merah/emas datar ~18% |
| s10b f1560 | cannon16 t40 | MENDEKATI | MENDEKATI | Twist terbaca (tawa + labu di tangan + glint asterisk kecil DI DALAM labu ✓); cawan gelap datar tengah bertahan |
| s10c f1700 | race-s11 t43.1 | MENDEKATI | MENDEKATI | "Menelan ejekan" terbaca (alis + mulut bergelombang); caption SEJARAH bersih; tetes keringat TIDAK JELAS (hanya bulatan biru kecil di tepi kepala) |
| s10d f1795 | gascap12 t26 | MENDEKATI (lemah) | MENDEKATI (lemah) | Tableau: 3 senyum + 1 Pryce khawatir (tetes keringat biru terlihat); bawah ~45% kayu |

**TOTAL: SAMAKAN 0 / MENDEKATI 25 / JAUH 2** (v3: 0/14/13; set L v3: 0/12/15).
Naik JAUH→MENDEKATI: 11 frame (s01a · s02a · s02b · s03c · s04a · s05a · s06a · s07a · s08b ·
s09c · s10a). JAUH tersisa: s03a (aksi lempar tak terbaca) + s06c (tidak diubah staging).

## 4. AUDIT (dilihat langsung, 27/27 still)
### (a) Isi ruangan per kuadran (wide)
- Terisi penuh: s02a (jendela+jam+rak+label+cawan+blotter) · s03c (trail cawan+barel+rak) ·
  s09c (3 kepala+jendela+lampu+cawan+barel) · s10a (6 kepala+jendela+label+cawan).
- Bawah didominasi bidang kayu/pita datar: s01a · s02b (~30% mat) · s08b (~50% kayu) ·
  s10a (pita merah/emas datar ~18% frame = 72% kuadran bawah — GAGAL TIPIS harfiah, membaik
  dari v3 ~45%) · s10d (~45% kayu) · s06c (langit-langit ~45% + pita merah bawah ~12%).
- Plafon: strip tipis 0–6% di s02a/s08b/s10a (keluar per desain); ~35% di s09a/s10b
  (papan + balok, tanpa lampu di frame s09a).
- "Golden" TIDAK terasa golden: palet masih dominan biru jendela + kayu; tanpa glow emas
  di frame mana pun (lampu menyala ada di s09c/s10b/s10d, tapi tidak menghasilkan rona emas).
### (b) Ukuran kepala per tokoh wide (target ≥10%; tidak boleh ada wide yang semua kepala <8%)
| Still | Kepala |
|---|---|
| s01a f0 | ~6–7% (semua) — di bawah 8% |
| s02a f150 | FLEM ~10% · Pryce ~10% — [8] LOLOS |
| s02b f240 | full body, kepala ~7–8% |
| s03a f370 | ~5–6% (semua) — di bawah 8% |
| s03b f404 | ~9% (COL1, sebagian tertutup cawan) |
| s04a f470 | ~6–7% (semua) — di bawah 8% |
| s06a f735 | ECU (bukan kepala) |
| s07a f950 | ~8–9% |
| s07b f1040 | ~8–9% |
| s08b f1190 | CHN ~11% · FLOR ~11% — [8] LOLOS |
| s09c f1395 | ~8–9% (3 kepala) |
| s10a f1450 | 9–13% (6 kepala) — [8] LOLOS |
| s10b f1560 | FLEM ~9% · CHN ~8% |
| s10d f1795 | ~7–8% (4 kepala, 2 klaster di tepi, tengah kosong) |
- Wide yang SEMUA kepalanya <8%: s01a · s03a · s04a (3 frame) — hard gate [8] BELUM lolos penuh.
  Membaik vs v3: s02a/s08b/s10a kini ≥10%.
### (c) Cek tiap cacat pass-1 (v4)
- S5a f590: Fleming DI eyepiece ✓ · spark HILANG ✓ · stage menyentuh dagu, bukan membelah
  mulut ✓ — LOLOS DENGAN CATATAN (botol hijau gelap besar foreground menutupi bawah-tengah).
- S9c f1395: cincin bening TERLIHAT sebagai zona putih di sekeliling mould ✓ (lunak, bukan
  garis tegas; sudut pandang 7° membatasi).
- S7a f950 / S7b f1040: labu DI TANGAN ✓✓ (lengan menyambung ke dasar labu; burst di dalam labu).
- Matahari BULAT + awan BLOB ✓ di f150 · f300 · f445 · f470 · f520 · f1220 · f1300 · f1395 ·
  f1450 · f1795 (jendela kanan) — awan persegi / matahari kotak HILANG.
- Starburst→glow terikat: s03d asterisk kecil di atas mulut tong ✓ · s10b asterisk kecil DI
  DALAM labu ✓ · s07b asterisk putih kecil DI DALAM labu ✓. TIDAK TERLIHAT: s06b f780 +
  s08a f1100 (burst sudah lewat — artefak mapping frame v4, bukan regresi kode).
- Mottled abu-biru HILANG ✓: kerucut/lab kaca bersih translusen + cairan pink di f150 ·
  f590 · f735 · f950 · f1040 · f1100.
- Cawan berdetail ✓: f735 (rim+agar+koloni hijau besar+satelit) · f520/f780 (berkoloni+rim) ·
  f150/f300 (berkoloni hijau) · f1220/f1300 (koloni hijau).
- Caption S1b f80 BERSIH ✓ (mata/kacamata ~44–48% y, caption ~83% — jarak 35%).
- Caption S10c f1700 BERSIH ✓ (SEJARAH di bawah wajah, tidak menimpa mulut).
- UNGU TIDAK kembali di frame mana pun (27/27) — palet amber hangat konsisten.

## 5. VERDIKT GATE — **GATE GAGAL** (jujur; perbaikan besar tapi ambang belum tercapai)
- Mean H1: lap 459,8 ≥350 ✓ · edge 7,17% ≥6% ✓ · **warna 76.827 <100.000 ✗** — 2/3.
  Warna mean masih 23% di bawah ambang (50% dari ref 152.102 — GAP TERBESAR).
- Mayoritas MENDEKATI/SAMAKAN: **25/27 (92,6%)** ✓ — naik dari 14/27 v3.
- Regresi aksi: TIDAK ADA regresi aksi nyata. Yang tampak regresi = artefak pemetaan frame
  (glint f780/f1100 di luar jendela burst; grin f520 belum masuk karena mapping) atau
  regresi parsial: s03b tangan tidak terbaca (v3 tangan di tepi cawan terverifikasi) ·
  s08b labu menutupi mata FLOR · colorful turun di 7 frame (s09a/s09b kehilangan lolos ≥70).
- lum_std mean 37,6 (target 55) + P5–P95 mean 121,0 (target 180) — MASIH JAUH, sesuai prediksi
  GRADE v2: histogram tanpa ekor; butuh objek gelap/terang BESAR (tuas world), bukan grade.
- Yang SUDAH terbukti pass-2: edge +1,99pp (4/27→23/27) · lap +20,5% · H1 per-frame 0→3 ·
  PASS 5/5 1→2 · 11 frame JAUH→MENDEKATI · semua cacat aksi utama terperbaiki (S5a/S7a/S7b/
  S9c/S8b labu utuh/S2a kepala [8]/S10a 6 kepala [8]) · ungu tidak kembali · matahari bulat +
  awan blob · mottled hilang · cawan berdetail.
- Jalan konkret berikutnya (dari §6 v3, belum selesai): (1) warna + std/P5–P95 via objek
  gelap/terang BESAR di wide (bukan grade); (2) S6c staging (debu + cawan polos — tidak
  diubah pass-2); (3) S3a aksi lempar (tetap JAUH); (4) S3b tangan di cawan + S8b labu
  jangan tutupi mata FLOR; (5) bawah frame S10a/S10d/S08b — isi pita merah/emas datar
  dengan objek (bukan sekadar nat kayu); (6) kepala wide s01a/s03a/s04a (<8% semua).
- FULL render TIDAK direkomendasikan dari gate ini (hold L 07:28 tetap berlaku; keputusan
  FULL ada di L, bukan worker ini).
