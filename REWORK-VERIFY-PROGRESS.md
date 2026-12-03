# VERIFIKASI — Penisilin v3 rework (Worker VERIFIKASI, 3 Des 2026 ~13:40 WIB)

Project: `~/workspace/youtube-learn/KruScTmPReg/diremehkan/penisilin/project/`,
repo ludigaming48-tech/diremehkan-penisilin, HEAD **791cdea** (main).
Baseline yang harus dikalahkan (§7b set L): lap mean 251,7 / edge 2,57% / warna 35.547 —
0/27 lolos edge ≥6%, 1/27 lolos lap ≥350, 0/27 lolos warna ≥100rb; verdict 15 JAUH / 12 MENDEKATI / 0 SAMAKAN.
STILLS DULU — FULL TIDAK PERNAH di-trigger (hold L 07:28 utuh).

## 1. KONFIRMASI HEAD + tsc + FULL
- [x] `git log --oneline -3`: 791cdea (staging checkpoint milestone 4) / 36c9107 / 775c331.
- [x] `tsc --noEmit` (~/workspace/tsc-install, TS 5.6.3): **0 error**.
- [x] `git diff 36c9107..791cdea --stat`: HANYA REWORK-STAGING-PROGRESS.md (+19) — kode bundle render = kode HEAD final.
- [x] `gh run list`: 1 workflow saja ("Render PenisilinShort chunks"). 4 test run v3
  (46988454542, 47000058449, 47021690273, 47037106108, ~2 mnt) — sama seperti verifikasi
  koordinator. 3 run lama 2 Des 14:02–14:58 (SHA 0235267/4bd3700, 10–21 mnt) = pra-rework v3,
  sebelum hold 3 Des 07:28. **FULL v3 TIDAK PERNAH di-trigger.**
- [x] Bundle fresh dari HEAD 791cdea: `/var/tmp/penisilin-bundle-verify`, 47,9 MB
  (BUNDLE_OK, 20 dtk). Render pakai REUSE_BUNDLE, skala 1.0, satu frame per invocasi.

## 2. RENDER 27 STILL @1.0 → out/demo/frames-penisilin-v3/ (nama final s01a…s10d)
Pemetaan frame → nama: f0 s01a-hook · f80 s01b-face · f150 s02a-establishing ·
f240 s02b-walkin · f300 s02c-lift · f370 s03a-eject · f410 s03b-windup · f414 s03c-flight ·
f445 s03d-clang · f470 s04a-standoff · f530 s04b-holdup · f590 s05a-microscope ·
f660 s05b-grin · f735 s06a-ecu · f755 s06b-naming · f850 s06c-dazed · f950 s07a-takeover ·
f1040 s07b-takeover-cu · f1075 s08a-holdup · f1190 s08b-production · f1220 s09a-dish-light ·
f1300 s09b-present · f1395 s09c-clear · f1450 s10a-1942 · f1560 s10b-twist ·
f1700 s10c-rival · f1795 s10d-tableau.

- [x] f0 s01a-hook — 177 dtk, 1080×1920, 372.793 B (bundle reuse; render @1.0 pertama)
- [x] f80 s01b-face — 183 dtk, 1080×1920, 194.580 B
- [x] f150 s02a-establishing — 140 dtk, 1080×1920, 345.387 B
- [x] f240 s02b-walkin — 144 dtk, 1080×1920, 329.231 B
- [x] f300 s02c-lift — 129 dtk, 1080×1920, 312.413 B
- [x] f370 s03a-eject — 65 dtk, 1080×1920, 408.814 B
- [x] f410 s03b-windup — 75 dtk, 1080×1920, 332.330 B
- [x] f414 s03c-flight — 59 dtk, 1080×1920, 401.066 B
- [x] f445 s03d-clang — 105 dtk, 1080×1920, 322.672 B
- [x] f470 s04a-standoff — 204 dtk, 1080×1920, 298.143 B
- [x] f530 s04b-holdup — 139 dtk, 1080×1920, 232.988 B
- [x] f590 s05a-microscope — 151 dtk, 1080×1920, 255.684 B
- [x] f660 s05b-grin — 133 dtk, 1080×1920, 205.616 B
- [x] f735 s06a-ecu — 177 dtk, 1080×1920, 216.412 B
- [x] f755 s06b-naming — 250 dtk, 1080×1920, 339.848 B
- [x] f850 s06c-dazed — 191 dtk, 1080×1920, 350.180 B
- [x] f950 s07a-takeover — 179 dtk, 1080×1920, 311.855 B
- [x] f1040 s07b-takeover-cu — 80 dtk, 1080×1920, 280.046 B
- [x] f1075 s08a-holdup — 177 dtk, 1080×1920, 291.895 B
- [x] f1190 s08b-production — 135 dtk, 1080×1920, 375.231 B
- [x] f1220 s09a-dish-light — 147 dtk, 1080×1920, 257.910 B
- [x] f1300 s09b-present — 107 dtk, 1080×1920, 270.242 B
- [x] f1395 s09c-clear — 158 dtk, 1080×1920, 311.636 B
- [x] f1450 s10a-1942 — 134 dtk, 1080×1920, 420.498 B
- [x] f1560 s10b-twist — 98 dtk, 1080×1920, 335.815 B
- [x] f1700 s10c-rival — 217 dtk (bundle rebuild pasca-restart layanan), 1080×1920, 220.970 B
- [x] f1795 s10d-tableau — 197 dtk, 1080×1920, 339.110 B
- [x] **RENDER 27/27 SELESAI @1.0** (total ~1 jam 50 mnt render; 1 restart layanan di tengah f1700 — bundle /var/tmp hilang, rebuild 20 dtk, lanjut dari frame hilang, tanpa render ulang dari nol)

## 3. UKUR 27 STILL @1.0 (metode BEKU — density.py Sobel T=120 full-res + measure-color.py)
27/27 file 1080×1920 terverifikasi (ffprobe per frame).
| Still | lap | edge% | warna | q5 | H1 (3 angka) | colorful | sat | lum_mean | lum_std | P5–P95 | warna (x/5) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| s01a f0 | 438,3 | 5,43 | 70.499 | 1553 | fail | 57,0 | 0,67 | 116,3 | 24,0 | 66 | 1/5 |
| s01b f80 | 287,3 | 3,75 | 38.662 | 930 | WARN | 84,0 | 0,49 | 149,7 | 56,7 | 200 | **5/5** |
| s02a f150 | 343,6 | 5,50 | 48.481 | 1084 | WARN | 50,6 | 0,52 | 113,9 | 24,3 | 76 | 1/5 |
| s02b f240 | 359,1 | 4,86 | 74.560 | 1557 | fail | 38,8 | 0,51 | 111,3 | 34,2 | 111 | 1/5 |
| s02c f300 | 410,7 | 5,29 | 79.652 | 1932 | fail | 54,7 | 0,52 | 118,6 | 31,6 | 102 | 1/5 |
| s03a f370 | 414,6 | 5,74 | 72.458 | 1685 | fail | 38,2 | 0,52 | 116,1 | 28,6 | 102 | 1/5 |
| s03b f410 | 411,1 | 6,27 | 87.338 | 1798 | fail | 46,1 | 0,46 | 126,7 | 44,0 | 164 | 2/5 |
| s03c f414 | 347,9 | 6,11 | 68.079 | 1549 | fail | 35,4 | 0,52 | 117,4 | 27,2 | 104 | 1/5 |
| s03d f445 | 441,8 | 6,23 | 80.248 | 1849 | fail | 58,2 | 0,51 | 121,8 | 34,6 | 108 | 2/5 |
| s04a f470 | 343,6 | 5,76 | 48.151 | 1229 | WARN | 58,3 | 0,52 | 117,6 | 26,2 | 100 | 1/5 |
| s04b f530 | 443,9 | 5,29 | 62.640 | 1443 | fail | 79,2 | 0,51 | 128,4 | 42,3 | 103 | 3/5 |
| s05a f590 | 400,6 | 4,42 | 66.831 | 1536 | fail | 46,9 | 0,53 | 112,3 | 30,3 | 85 | 1/5 |
| s05b f660 | 296,5 | 5,29 | 63.194 | 1080 | fail | 69,5 | 0,45 | 126,4 | 58,9 | 204 | 4/5 |
| s06a f735 | 251,9 | 2,94 | 42.605 | 1033 | WARN | 41,3 | 0,51 | 109,1 | 34,0 | 121 | 1/5 |
| s06b f755 | 413,9 | 5,60 | 87.848 | 1818 | fail | 45,8 | 0,51 | 116,5 | 36,2 | 117 | 1/5 |
| s06c f850 | 474,2 | 6,03 | 70.102 | 1638 | fail | 43,6 | 0,49 | 121,6 | 39,1 | 128 | 2/5 |
| s07a f950 | 396,0 | 4,89 | 54.266 | 1419 | WARN | 37,0 | 0,52 | 115,6 | 24,4 | 63 | 1/5 |
| s07b f1040 | 392,6 | 4,52 | 50.258 | 1316 | WARN | 35,6 | 0,51 | 113,5 | 25,4 | 64 | 1/5 |
| s08a f1075 | 452,3 | 5,72 | 46.394 | 1229 | WARN | 36,4 | 0,51 | 115,8 | 22,6 | 58 | 1/5 |
| s08b f1190 | 362,3 | 5,83 | 46.741 | 1075 | WARN | 46,9 | 0,52 | 116,0 | 21,3 | 57 | 1/5 |
| s09a f1220 | 400,3 | 5,78 | 60.283 | 1490 | fail | 72,3 | 0,52 | 123,2 | 35,3 | 101 | 3/5 |
| s09b f1300 | 419,8 | 5,68 | 68.697 | 1476 | fail | 72,0 | 0,49 | 128,7 | 39,7 | 111 | 3/5 |
| s09c f1395 | 380,1 | 5,58 | 54.160 | 1304 | WARN | 60,3 | 0,52 | 118,0 | 27,6 | 101 | 1/5 |
| s10a f1450 | 368,3 | 5,18 | 54.963 | 1356 | WARN | 46,5 | 0,67 | 117,3 | 20,1 | 59 | 1/5 |
| s10b f1560 | 365,2 | 4,35 | 53.759 | 1299 | WARN | 50,8 | 0,66 | 119,4 | 24,2 | 64 | 1/5 |
| s10c f1700 | 278,5 | 3,06 | 50.122 | 1006 | WARN | 55,7 | 0,59 | 125,3 | 46,3 | 174 | 2/5 |
| s10d f1795 | 404,8 | 4,65 | 59.673 | 1417 | WARN | 60,6 | 0,66 | 119,9 | 26,4 | 74 | 1/5 |
| **MEAN v3** | **381,5** | **5,18%** | **61.506** | **1411** | | **52,7** | **0,53** | **119,9** | **32,8** | **104** | |
| Set L (§7b) | 251,7 | 2,57% | 35.547 | — | | — | — | — | — | — | |
| **Perubahan** | **+52%** | **+102%** | **+73%** | | | | | | | | |
| H1 target | ≥350 | ≥6% | ≥100rb | | | ≥70 | ≥0,30 | ≥120 | ≥55 | ≥180 | |
- H1 per-frame: lap ≥350 = **21/27**; edge ≥6% = **4/27** (s03b 6,27 / s03c 6,11 / s03d 6,23 / s06c 6,03); warna ≥100rb = **0/27** (maks 87.848 s06b); lolos KETIGA angka = **0/27**. Mean H1 = **GAGAL** (lap ✓, edge ✗ 5,18%, warna ✗ 61.506).
- Target warna: colorful ≥70 = **4/27** (s01b 84,0 / s04b 79,2 / s09a 72,3 / s09b 72,0; s05b 69,5 selisih 0,5); sat ≥0,30 = **27/27** (mean 0,53); lum_mean ≥120 = **9/27** (mean 119,9 — selisih 0,1); lum_std ≥55 = **2/27** (s01b 56,7 / s05b 58,9; mean 32,8); P5–P95 ≥180 = **2/27** (s01b 200 / s05b 204; mean 104). PASS 5/5 = **1/27** (s01b saja); 4/5 = 1 (s05b); 3/5 = 3 (s04b/s09a/s09b); 2/5 = 4; 1/5 = 18.
- Catatan ukur: s06a edge 2,94% = terendah ke-2 (ECU meja kosong 75% frame); s10c lap 278,5/edge 3,06% (CU wajah = bidang kulit datar besar — densitas rendah itu sifat CU, bukan regresi; bandingkan s01b lap 287,3/edge 3,75%).

## 4. BANDING SIDE-BY-SIDE vs REFERENSI (16 frame ref, angka direproduksi persis §7b)
Ref (mean 16 frame): lap 473,2 / edge 8,8% / warna 152.102 / q5 4.739; colorful 72,0 / sat 0,33 / lum_mean 132,2 / lum_std 55,1 / P5–P95 186,8. **Temuan kunci: sat ref (0,33) LEBIH RENDAH dari kami (0,53) tapi colorful ref (72,0) JAUH di atas kami (52,7)** — persis diagnosis Karet-ban R7: yang kalah = RAGAM HUE (ref 5–7 keluarga hue; kami 3: kayu amber + bata krem + biru jendela), bukan saturasi. Ref lum_std 55,1 vs kami 32,8; P5–P95 186,8 vs 104,3 — ref punya zona GELAP nyata (aspal, bayangan, senja ungu, toolbox merah gelap) + zona TERANG nyata (langit, salju, atap mobil putih, lampu).
Lembar banding: `out/demo/frames-penisilin-v3/banding/sbs-01.jpg` … `sbs-09.jpg` (3 pasang/lembar, baris atas = kami, bawah = ref). 16 frame ref di `banding/ref-*.png` (sumber: 8 video shorts-study-20261202; gascap12-t26 = 360×640, low-res — caveat untuk S10d).
| Still | Ref | Kami edge/warna/sat/cf | Ref edge/warna/sat/cf | 4 dimensi (tekstur/palet/kedalaman/aksi) | Verdict |
|---|---|---|---|---|---|
| s01a f0 | race-s1 t4.5 | 5,43/70.499/0,67/57,0 | 7,48/191.194/0,43/90,9 | Ref: toolbox merah + dinding biru + lampu hijau + kabel kuning + mobil — 6 hue, lantai bergaris kuning. Kami: 1 keluarga hue (kayu), 2 kepala kecil, crate abu datar 15%. Hook terbaca (angkat cawan + tawa) tapi frame kosong. | JAUH |
| s01b f80 | gascap2 t2.0 | 3,75/38.662/0,49/84,0 | 7,54/101.392/0,20/65,2 | CU wajah raksasa kami SEBANDING dengan CU kakek ref (ekspresi + kacamata terbaca); bg kami bata+jendela tipis vs ref mobil merah + pompa biru + papan STAR GAS. Caption HAMPIR menimpa kacamata/mata. | MENDEKATI |
| s02a f150 | gascap13 t30 | 5,50/48.481/0,52/50,6 | 7,94/176.891/0,27/85,4 | Ref: forecourt penuh (mobil, kerumunan, toko warna-warni). Kami: wide lab kosong, 2 kepala kecil, lantai/meja datar 60%. | JAUH |
| s02b f240 | cannon6 t12 | 4,86/74.560/0,51/38,8 | 11,10/182.664/0,46/88,6 | Ref: 3 bajak laut + barel + meriam + laut + langit + gerbang batu — 3 lapis penuh. Kami: jalan Fleming terbaca ✓ tapi ~70% frame kayu kosong + mat cokelat datar 30%. | JAUH |
| s02c f300 | gascap2 t2.0 | 5,29/79.652/0,52/54,7 | 7,54/101.392/0,20/65,2 | Cawan DI TANGAN ✓ + label PENICILLIUM ✓ + rak vial warna-warni — aksi + bukti terbaca; meja depan ~40% kayu kosong + matahari kotak. | MENDEKATI (lemah) |
| s03a f370 | race-s6 t25.7 | 5,74/72.458/0,52/38,2 | 13,81/180.826/0,26/60,1 | Ref: driver + tumpukan ban + sandwich + kerumunan tribun. Kami: 3 kepala kecil di balik meja, bawah 40% kayu kosong. | JAUH |
| s03b f410 | gascap16 t33.5 | 6,27/87.338/0,46/46,1 | 8,67/230.740/0,27/61,3 | Tangan DI TEPI CAWAN ✓ (perbaikan reach terverifikasi) + cawan besar + botol warna-warni; meja depan ~50% kayu kosong + kepala melayang (torso di balik meja). | MENDEKATI |
| s03c f414 | race-s6 t25.7 | 6,11/68.079/0,52/35,4 | 13,81/180.826/0,26/60,1 | Cawan terbang KECIL (~5%), tanpa caption, trail = elips datar di meja (bukan jejak gerak); bawah ~55% lantai kosong. Terbang nyaris tak terbaca. | JAUH |
| s03d f445 | gascap16 t33.5 | 6,23/80.248/0,51/58,2 | 8,67/230.740/0,27/61,3 | Burst di mulut tempat sampah ✓ + 3 kepala + kertas berserakan — clang terbaca; burst = asterisk hitam, tempat sampah silinder abu datar, kepala kecil. | MENDEKATI (lemah) |
| s04a f470 | spiral13 t35 | 5,76/48.151/0,52/58,3 | 7,80/167.880/0,39/57,3 | Ref: kabin lokomotif kuningan + salju + langit biru. Kami: 3 kepala stern + jendela besar; bawah ~45% kayu kosong; belum ada aksi (by design). | JAUH |
| s04b f530 | spiral13 t35 | 5,29/62.640/0,51/79,2 | 7,80/167.880/0,39/57,3 | Grin Fleming BESAR + cawan DI TANGAN ✓ (aksi terbaik) + jendela biru besar; meja depan ~45% kayu kosong; tepi cawan menyentuh kepala. | MENDEKATI |
| s05a f590 | spiral13 t35 | 4,42/66.831/0,53/46,9 | 7,80/167.880/0,39/57,3 | Fleming TIDAK menunduk ke mikroskop — kepala ~1 m di kanan mikroskop, menatap ke bawah-kiri, bukan ke eyepiece (inversi staging batch 3b di f590 TIDAK terbaca — cek f600). Spark = asterisk hitam melayang; botol hijau gelap datar besar; labu kanan tekstur mottled abu-biru; meja ~50% kosong. | JAUH |
| s05b f660 | gascap2 t2.0 | 5,29/63.194/0,45/69,5 | 7,54/101.392/0,20/65,2 | Grin CU TERBAIK di set ✓✓; bg = pita meja kayu + panel krem datar kanan-atas (tak dikenal). Wajah sebanding CU ref; bg tipis. | MENDEKATI |
| s06a f735 | race-s9 t37.5 | 2,94/42.605/0,51/41,3 | 6,91/103.267/0,24/76,0 | Ref ECU: ban + mur emas + suspensi + aspal berbutir — padat. Kami: label PENICILLIUM JELAS ✓ + cawan top-down + koloni hijau ✓ + caption MENAMAI UTUH ✓ — bukti terbaca, TAPI ~75% frame papan kayu kosong; cawan kecil kanan-atas abu-biru (bukan kuning); tangan = lengan biru + blob gelap di tepi bawah (marjinal). | JAUH |
| s06b f755 | race-s11 t43.1 | 5,60/87.848/0,51/45,8 | 12,14/202.133/0,24/67,9 | Grin + label + cawan bertumpuk vertikal ✓; glint KECIL ✓ tapi melayang di papan tulis jauh dari cawan; dropper = bola merah + tabung biru; meja ~55% kosong. | MENDEKATI |
| s06c f850 | gascap27 t58 | 6,03/70.102/0,49/43,6 | 6,98/159.166/0,22/56,4 | Ref ECU: semprotan bahan bakar + tetesan + keluarga. Kami: dazed terbaca (mata spiral + mulut bergelombang) ✓ + label besar ✓; debu = gumpalan putih kecil MENEMPEL di langit-langit (bukan debu melayang), tanpa sumber cahaya di frame (diakui staging); langit-langit ~50%; cawan = kubah putih, koloni tak terlihat; pita merah bawah ~15% datar. | JAUH |
| s07a f950 | fueltruck-s5 t23 | 4,89/54.266/0,52/37,0 | 16,28/81.268/0,46/88,6 | Ref: tanker kuning BESAR + papan biru + bunting warna-warni. Kami: 2 kepala kecil di tepi + labu MELAYANG di tengah (tanpa tangan/lengan) + meja depan ~55% kayu kosong. Takeover TIDAK terbaca. | JAUH |
| s07b f1040 | fueltruck-s5 t23 | 4,52/50.258/0,51/35,6 | 16,28/81.268/0,46/88,6 | 2 kepala tertawa lebih besar (~12%) + labu + burst besar — beat lebih terbaca dari S7a, TAPI labu tetap melayang (tanpa tangan), burst = asterisk hitam besar di atas labu (bukan kilau kaca). | MENDEKATI (paling lemah) |
| s08a f1075 | cannon23 t58 | 5,72/46.394/0,51/36,4 | 5,75/101.878/0,48/93,6 | Ref: derek + bola 1000 lbs + kapten + laut (rantai sebab-akibat penuh). Kami: Chain pegang labu DI TANGAN, penuh di frame ✓ (cacat set-L floating/cut TERPERBAIKI) + chart GROWTH + rak + jendela pohon/ladang ✓; bawah ~55% kayu kosong; glint menyentuh puncak kepala Chain sedikit. | MENDEKATI |
| s08b f1190 | race-s1 t4.5 | 5,83/46.741/0,52/46,9 | 7,48/191.194/0,43/90,9 | Baris labu ada tapi kecil, kerucut abu-biru, cairan warna TIDAK terbaca di skala ini; kepala ~4% (by design); lantai ~45% kosong; labu hero miring, di tangan Chain ✓. | JAUH |
| s09a f1220 | spiral16 t45 | 5,78/60.283/0,52/72,3 | 3,87/84.585/0,28/45,0 | Ref ECU: roda baja + salju + rel (suasana senja ungu). Kami: Fleming menengadah ke cawan ✓ (headTilt −12 terbaca) + cawan di jendela + tangan di tepi cawan (borderline dipegang); jendela paling terang di set; matahari kotak; meja ~25% kosong. (Satu-satunya pasangan di mana angka kami MENGALAHKAN ref: edge 5,78 vs 3,87; cf 72,3 vs 45,0.) | MENDEKATI |
| s09b f1300 | race-s9 t37.5 | 5,68/68.697/0,49/72,0 | 6,91/103.267/0,24/76,0 | Grin besar tengah + cawan BESAR di tepi kiri (terpotong ~15% — by design) + caption PEMBUNUH jelas ✓ + jam terpotong kanan-atas; meja ~45% kosong. | MENDEKATI |
| s09c f1395 | gascap28 t60 | 5,58/54.160/0,52/60,3 | 10,63/247.768/0,29/72,6 | Ref: lot sibuk (mobil merah + clerk + keluarga + cone + rumah + pohon). Kami: 3 kepala grin + jendela besar; cincin "bening" TIDAK TERLIHAT di cawan (elips putih datar) meski staging bilang ring di tengah jendela f1395; bawah ~45% kayu kosong. | JAUH |
| s10a f1450 | gascap28 t60 | 5,18/54.963/0,67/46,5 | 10,63/247.768/0,29/72,6 | 6 kepala ✓ (~7–8%, lebih besar dari set-L 4–5%) + runner merah + wall chart + cakram emas + papan tulis + botol; caption 1942 ✓; "golden" TIDAK terasa golden (tanpa glow); bawah ~45% kayu kosong; lampu tampak tak menyala. | JAUH |
| s10b f1560 | cannon16 t40 | 4,35/53.759/0,66/50,8 | 5,27/90.320/0,54/65,3 | Fleming TERTAWA + labu diangkat DI TANGAN ✓ + glint KECIL DI DALAM labu ✓ (§8); label PENICILLIUM Florey tertutup kerucut; cakram gelap datar tengah terbaca seperti noda; bawah ~40% kayu kosong. | MENDEKATI |
| s10c f1700 | race-s11 t43.1 | 3,06/50.122/0,59/55,7 | 12,14/202.133/0,24/67,9 | Pryce CU: wajah ~85% lebar, alis miring, mulut bergelombang, TETES KERINGAT di pelipis ✓✓ — "menelan ejekan" terbaca sempurna; caption SEJARAH BERSIH (tak menimpa wajah — perbaikan staging ✓); kepala kedua hilang ✓. Catatan pasangan: race-s11 adalah WIDE balap, bukan CU — pasangan §0.6 kurang cocok untuk CU ini (CU ref yang lebih setara: gascap2/cannon16). Bg bata+rak tipis vs tribun+perbukitan ref. | MENDEKATI |
| s10d f1795 | gascap12 t26 (360×640) | 4,65/59.673/0,66/60,6 | 8,50/131.662/0,24/77,4 | Tableau terbaca: 3 senyum + 1 Pryce khawatir ✓ + label + cawan + labu + runner + jendela + lampu + rak + poster — wide terpadat di set; TAPI kepala cuma ~7–8%, tengah kosong (2 klaster kepala di tepi, tengah = meja kosong), jendela terpotong di tepi kanan, bawah ~50% kayu kosong; cawan putih kanan-tengah = cakram gelap datar (seperti noda). Caveat: ref gascap12 low-res 360×640 — angkanya tertekan resolusi, tetap menang jauh. | MENDEKATI (lemah) |
| **TOTAL** | | | | **MENDEKATI 14 / JAUH 13 / SAMAKAN 0** (set-L: 12/15/0 — naik +2, mayoritas tipis 51,9%) | |

## 5. AUDIT DETAIL TERKECIL (semua 27 still @1.0 dilihat langsung)
Cacat lintas-set (berulang di hampir semua frame):
1. **Kayu kosong 40–55% frame** — meja/lantai/langit-langit kayu satu hue, garis papan kontras rendah (Sobel T=120 tak menangkap) → akar edge 5,18% vs ref 8,8% dan warna 61,5rb vs 152rb.
2. **Matahari jendela = KOTAK kuning; awan = PERSEGI PANJANG putih** — geometri datar kasar di hampir semua shot jendela (S1b, S2a, S4a, S4b, S9a, S9b, S9c, S10d).
3. **Tekstur mottled abu-biru** pada kerucut/labu — terbaca seperti peta/glitch (S5a labu kanan, S6a cawan kecil + labu, S8a/S8b kerucut, S7a/S7b labu).
4. **Starburst "spark/glint" = sinar hitam tipis** — terbaca laba-laba/asterisk, bukan kilau (S3d burst, S5a spark, S6b glint di papan tulis jauh dari cawan, S7b burst besar, S8a glint di kepala Chain).
5. **Cawan petri = elips putih/abu datar** tanpa detail (S3b bawah-tengah, S3c trail, S6c kubah putih, S9c tanpa cincin bening, S10d cakram gelap).
6. **Ungu HILANG total** ✓ (LOOK fix terkonfirmasi) — tapi palet kini 1 keluarga hue (amber) di mana-mana.
Cacat per-frame (minor termasuk):
- S1a: crate abu datar kanan-bawah ~15%; Pryce tertawa tapi kepala kecil.
- S1b: caption HAMPIR menimpa kacamata/mata; kotak krem kecil? (tidak ada — bersih).
- S2a: silinder abu kanan tepi datar; mat merah = baji cokelat datar ~20%.
- S2b: mat merah = baji cokelat datar ~30%; Fleming ~23% x, kaki terbaca tapi kecil.
- S2c: meja ~35% kayu kosong; Pryce "unimpressed" terbaca datar (bukan cela — ekspresi).
- S3a: bola merah kecil; bawah ~40% kayu kosong; papan tulis merah + chart merah — 2 merah bersaing.
- S3b: cawan putih datar bawah-tengah (bukan trail); kepala melayang (torso di balik meja).
- S3c: TANPA caption (by design? — beat terbang tanpa teks, aneh vs pola caption tiap beat); trail datar.
- S3d: tempat sampah silinder abu datar; burst asterisk.
- S4a: belum ada aksi (by design f493+); jendela besar tapi kosong (langit biru + kotak kuning saja).
- S4b: tepi cawan menyentuh kepala Fleming.
- S5a: **Fleming tidak di eyepiece** (defek aksi terbesar di set — lihat §5 no. 5); botol hijau gelap datar besar di foreground; spark asterisk.
- S5b: panel krem datar kanan-atas tak dikenal; bg pita meja saja.
- S6a: tangan = blob gelap di tepi bawah; cawan kecil kanan-atas abu-biru (bukan kuning seperti staging); runner merah tak terlihat; kepala terpotong di bawah (by design ECU).
- S6b: glint melayang di papan tulis (69%,32%) jauh dari cawan; kaca biru bermotif awan; dropper bola merah + tabung biru (terbaca mainan).
- S6c: debu = gumpalan putih di langit-langit; tanpa sumber cahaya; cawan kubah putih tanpa koloni; pita merah bawah ~15% datar.
- S7a: **labu MELAYANG** (tanpa tangan) — defek aksi #2; kepala ~9%; meja depan ~55% kosong.
- S7b: **labu MELAYANG + burst asterisk besar** — defek aksi #3; kepala ~12%; langit-langit ~30% kayu kosong.
- S8a: glint menyentuh puncak kepala Chain; bawah ~55% kayu kosong.
- S8b: kepala ~4% (by design); cairan warna tak terbaca; kerucut abu-biru tersebar (bukan baris produksi padat).
- S9a: tangan di tepi cawan (borderline dipegang — kit limit? cek staging); matahari kotak.
- S9b: cawan terpotong tepi kiri (by design, center 13,9%); jam terpotong kanan-atas; meja ~45% kosong.
- S9c: cincin "bening" TAK TERLIHAT (staging klaim ada di f1395 — TIDAK ADA di still); kepala tengah grin, 2 kepala tepi kecil.
- S10a: lampu tampak tak menyala; "golden" tak terasa; bawah ~45% kosong; cakram emas kecil.
- S10b: label Florey tertutup kerucut; cakram gelap tengah = noda; bawah ~40% kosong.
- S10c: pita rambut terang di atas kepala Pryce (terbaca headband — minor); torso marun datar; dagu terpotong (by design CU).
- S10d: 2 klaster kepala berjarak (tengah kosong); jendela terpotong tepi kanan; cawan = cakram gelap; bawah ~50% kayu kosong.
Cek silang daftar "tidak bisa diperbaiki" staging:
- S9b dish-in-hand = batas kit, front-view → TERKONFIRMASI sebagian: tangan di tepi cawan S9a borderline; S9b cawan di tepi frame memang tak dipegang — tapi S2c/S3b/S4b/S8a/S10b MEMBUKTIKAN dish/flask-in-hand BISA di frame lain (tangan ke tepi objek). Jadi bukan batas kit mutlak — batas sudut/framing S9b saja.
- S6c sumber cahaya → TERKONFIRMASI: tak ada sumber cahaya di frame; debu menempel di langit-langit karena tak ada berkas cahaya yang menampungnya.
- S8b kepala ~4% by design → TERKONFIRMASI (wide produksi memang butuh kepala kecil; masalahnya bukan ukuran kepala tapi baris labu yang tak terbaca + lantai kosong).

## 6. UJI KLAIM BATAS STRUKTURAL STAGING
Klaim: colorful/lum_std/P5–P95 tak bisa capai target di ruangan tertutup backlit (0/16 lum_std ≥55, 0/16 P5–P95 ≥180 @0.5-scale; hanya f1300 lolos colorful).
**Hasil uji independen @1.0: klaim SETENGAH BENAR — langit-langitnya nyata di level PROP, tapi BUKAN struktural mutlak; ada jalan konkret di level LIGHTS/GRADE/WORLD.**
Bukti:
- (a) Mengapa f1300 (s09b) lolos colorful (72,0) sementara wide lain 35–60? f1300 = wajah BESAR (kulit + biru) + cawan putih/koloni hijau + jendela biru + runner merah = 4–5 keluarga hue DI MID-FIELD dengan saturasi tinggi. Wide lain gagal karena blok hue-nya KECIL dan JAUH (vial rak ~1–2% tiap buah) sementara 60%+ frame = 1 hue kayu. s05b (69,5, selisih 0,5) membuktikan hal yang sama: CU wajah = colorful tinggi; begitu wajah mengecil, colorful jatuh.
- (b) Mengapa lum_std/P5–P95 gagal di SEMUA wide? Lab tak punya zona GELAP nyata maupun zona TERANG nyata: seluruh frame hidup di lum 90–160 (kayu/bata mid-tone). P5–P95 ≥180 butuh P5 ≤~30 (hitam pekat) DAN P95 ≥~210 (putih terang) — tak ada objek sebesar itu di lab. Yang lolos lum_std/P5–P95 HANYA 2 CU (s01b, s05b): wajah raksasa = rambut hitam pekat + kulit terang + putih/biru dalam satu frame. Ref membuktikan gaya flat-cartoon yang SAMA bisa capai lum_std 55,1/P5–P95 186,8 (mean 16 frame) — karena tiap ref punya zona gelap (aspal, senja ungu, toolbox gelap, interior mobil) + zona terang (langit, salju, atap putih, lampu).
- (c) Jadi langit-langitnya = WORLD + GRADE saat ini, bukan "ruangan tertutup" sebagai hukum alam. Prop kecil sudah terbukti tak cukup (16 frame @0.5 + 27 frame @1.0, pola IDENTIK — vial/botol menaikkan colorful wide hanya ke ~50an).
**Jalan konkret untuk pass berikutnya (DINAMAI, bukan "tambah props"):**
1. GRADE (tuas Karet-ban R9 — lights.ts/grade.ts): angkat jendela ke near-white + glow matahari (P95↑); gradient bayangan pekat di dasar meja/lantai + sudut ruangan (P5↓). Target: P5–P95 104→≥180, lum_std 32,8→≥55. Ini SATU-SATUNYA tuas yang menyentuh lum_std/P5–P95 — objek warna-warni tidak bisa (terbukti R8 ending cf 58,3 setelah tambah objek).
2. WORLD — satu blok hue BESAR per wide (bukan vial kecil): kabinet merah 15–20% frame (sudah ada di s10d, kecil) ATAU papan tulis hijau gelap 20% frame (juga zona GELAP — dobel fungsi: colorful↑ + P5↓). Target: colorful wide 35–60→≥70.
3. WORLD — satu zona gelap BESAR: pintu gelap / bayangan bawah meja / karpet merah gelap (runner sudah ada tapi mid-tone — gelapkan).
4. TEKSTUR kayu: naikkan kontras garis papan (Sobel T=120 tak menangkap garis sekarang) ATAU pecah bidang kayu dengan karpet/runner bermotif — target edge 5,18%→≥6% (butuh +0,82pp; garis papan yang tertangkap Sobel di 40% frame saja cukup).
5. STAGING — perbaiki 3 defek aksi: S5a Fleming ke eyepiece (pilih frame f600+ atau geser kepala), S7a/S7b labu di tangan (bukan melayang), S9c cincin bening benar-benar dirender (atau hapus dari klaim staging).
6. BENTUK — matahari kotak + awan persegi panjang → matahari bulat + awan blob (perbaikan geometri kecil, dampak visual besar di semua shot jendela).

## 7. VERDIKT GATE — **GAGAL** (jujur, dengan perbaikan nyata yang diakui)
- Mean H1: lap 381,5 ✓ (≥350) / edge 5,18% ✗ (≥6%) / warna 61.506 ✗ (≥100rb) → **GAGAL**. Per-frame: lap 21/27, edge 4/27, warna 0/27, lolos ketiga 0/27.
- Mayoritas MENDEKATI/SAMAKAN: **14/27 (51,9%) — TERPENUHI TIPIS** (SAMAKAN 0). 3 dari 14 MENDEKATI adalah "paling lemah" (S2c, S3d, S7b, S10d) — mayoritas ini rapuh; satu pengetatan standar saja membalikkannya ke 10/27.
- Tanpa regresi aksi: **TERPENUHI** — tidak ada regresi; malah perbaikan aksi terverifikasi: dish-in-hand S2c/S3b/S4b, flask-in-hand S8a/S10b, caption S10c bersih, label S6a jelas, glint kecil S6b/S10b. TAPI 3 defek aksi baru/bertahan: S5a tak di eyepiece, S7a/S7b labu melayang, S9c cincin bening tak terlihat.
- Target warna: colorful 4/27, sat 27/27, lum_mean 9/27 (mean 119,9 — selisih 0,1), lum_std 2/27, P5–P95 2/27, PASS 5/5 = 1/27 (s01b) → **GAGAL**.
- **Keputusan: GAGAL.** Alasan: H1 mean gagal di 2 dari 3 angka + target warna gagal di 4 dari 5 (kecuali sat) + 0 SAMAKAN + mayoritas MENDEKATI hanya 51,9% dengan 4 verdict lemah. Still yang lolos angka (s03b/s03c/s03d/s06c edge ≥6%) tetap terlihat lebih tipis/pucat/datar dari referensinya — per aturan gate, itu GAGAL.
- **Yang BERHASIL di v3 (diakui, bukan dihapus):** vs set-L lap +52% / edge +102% / warna +73%; ungu hilang total; 12→14 MENDEKATI; 5 aksi in-hand terverifikasi; 2 CU lolos warna 5/5 dan 4/5 (s01b, s05b); f1300 lolos colorful. Arahnya BENAR — yang kurang adalah tuas yang belum disentuh: LIGHTS/GRADE + blok hue/zona gelap BESAR (§6), bukan prop kecil lagi.
- FULL: **TIDAK PERNAH di-trigger** (cek gh run list — hanya 4 run render chunks v3 test + 3 run lama 2 Des pre-rework). Hold L 07:28 utuh.
- tsc --noEmit: **0 error** (HEAD 791cdea). Git: diff 36c9107..791cdea hanya progress doc staging.
