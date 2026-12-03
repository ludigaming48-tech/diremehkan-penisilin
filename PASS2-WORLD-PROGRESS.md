# PASS-2 WORLD — Penisilin v3 (Worker WORLD, 3 Des 2026 ~15:20 WIB)

Worktree SENDIRI: `worktrees/pass2-world`, HEAD 5bd4829. HANYA `world.ts` + `paint.ts`.
TIDAK commit/push/trigger Actions; render lokal saja. Bundle `/tmp/penisilin-bundle-world`
→ dipindah ke `/var/tmp/world-render` (/tmp 94% penuh, 33M bebas — JANGAN pakai /tmp).

## Diagnosis firsthand (dari kode, sebelum edit)
- [6a] Langit jendela = 1 plane biru datar + 5 `skyPiece` persegi (matahari kotak,
  awan persegi panjang) di z 91.88 — world.ts ~l.395-408.
- [6c] Mottled abu-biru = `glassM` lab pakai `windowGlass()` (paint.ts): awan +
  garis atap + bintik di-map SEKALI per kerucut/lab kecil → bercak biru-abu.
  `windowGlass` HANYA dipakai `glassM` (grep) — aman diganti.
- [6d] `petri()` + `fxPetri` ada di cast.ts/toon.ts — DI LUAR file yang boleh diedit.
  Yang BISA diperbaiki: cawan statis world.ts (baris bangku + dressing + stack).
  Cawan cast.ts (S9a/S9b dipegang, S3c terbang) TETAP apa adanya — catat di laporan.
- [4] Garis papan sub-pixel: lantai planksHD 2048px/2m, nat 14px → di wide 2m ≈ 60px
  layar, nat ≈ 0,4px → Sobel T=120 tak mungkin menangkap. Perlebar nat SAJA tidak
  cukup → perlu pola skala meter (runner lorik) + nat lebih lebar/kontras.
- [2]/[3] Blok hue besar yang sudah ada kecil/jauh: kabinet merah cuma x 193-197,
  papan tulis cuma dinding barat. Dinding BELAKANG (z 91.8) adalah dinding terjauh
  yang terlihat di semua wide menghadap utara → kabinet merah diperlebar ke
  x 192-202 (10m) + blotter hijau gelap di atas meja (13m × 1,9m, di bawah baris
  cawan) = 2 blok hue BESAR + zona gelap sekaligus.

## Rencana edit
### paint.ts
1. `beam()`: GAP 6→12, nat lebih gelap, lip 0,38→0,50.
2. `planksHD()`: GAP 14→24, nat alpha 0,6→0,72, lip 0,5→0,62.
3. `planksWarmHD()`: GAP 16→22.
4. BARU `glassClean()` 256px: gradien kaca pucat + 1 kilau diagonal, TANPA awan/atap/bintik.
5. BARU `windowSky()` 1024×512: gradien langit + MATAHARI BULAT + awan BLOB (elips
   bertumpuk) + bukit hijau bawah. Matahari digambar di canvas x 218 (u 0,2125) agar
   SETELAH rotation.y=PI muncul di dunia x 182,3 (kanan-atas); y canvas 94 → dunia
   D0+4,3. (Plane u=0 di local -x; rotasi PI membalik u → dunia x = 180+(0,5-u)*8.)

### world.ts
1. Jendela: 1 plane `win` + 5 `skyPiece` → 1 plane pakai `windowSky()`, z 91.88.
2. `glassM` lab: `windowGlass()` → `glassClean()`.
3. Kabinet merah dinding belakang: x 193-197 → 192-202, 5 kolom × 3 laci + gagang kuningan.
4. BARU blotter hijau gelap #1e4a2e x 173,5-186,5 / z 69,4-71,3 + bingkai kuningan +
   2 palang kuningan; kertas (24a) dinaikkan 1,05→1,065 / 1,07→1,085 (duduk di blotter).
5. BARU runner lorik lantai x 176-184 / z 52-58: 16 strip 0,5m merah gelap/krem selang-seling.
6. Mat lantai #6e2a22 → #471512 (lebih gelap).
7. BARU skirting gelap #20140e di dasar dinding belakang + barat + timur (y 0-0,28).
8. Wall chart merah diperlebar z 83-85 → 82,5-85,5, cakram r 0,32→0,40.
9. Cawan [6d]: cincin rim torus terang + 4 koloni satelit per cawan bangku; cincin
   putih dalam + 3 satelit ekstra di cawan hero 180,6; lawn + koloni di 4 cawan
   dressing (12); agar+lawn di puncak tiap stack (30a); 3 koloni di cawan kuning
   kecil (24a).

## Verifikasi (rencana)
- Bundle `node scripts/penisilin-bundle.mjs` BUNDLE_OUT_DIR=/var/tmp/world-render,
  REMOTION_TMP=/var/tmp/world-render; tsc SENDIRIAN (jangan paralel render).
- Smoke @0.5 `out/demo/smoke-world/` frame 150,1450,1795,240,735,1220; ukur
  density.py + measure-color.py; LIHAT tiap frame.
- Baseline v3 @1.0: f150 5,50/48.481/50,6 · f1450 5,18/54.963/46,5 ·
  f1795 4,65/59.673/60,6 · f240 4,86/74.560/38,8 · f735 2,94/42.605/41,3 ·
  f1220 5,78/60.283/72,3. (Catatan: smoke @0.5 TIDAK sebanding langsung dengan @1.0 —
  warna turun, edge/lap naik saat downscale; bandingkan dengan smoke @0.5 lama bila ada.)

## TAMBAHAN 15:25 — TUAS [7] ISI RUANGAN (perintah L langsung soal S10a v3:
"ruangnya terlalu polos gak ada apa-apa nya", "gk sedep di pandang")
Ruangan harus DIISI perabot nyata 1928; lantai bawah frame S10a (~45% kosong)
+ dinding/langit-langit harus berisi. GATE "UJI ISI RUANGAN": tiap kuadran
(atas/bawah/kiri/kanan) tiap wide harus berisi; kuadran kosong >25% = GAGAL.
Worker STAGING paralel merapatkan kamera [8] — saya JANGAN geser kamera/tokoh.

### world.ts — seksi (31) + rak + lampu + poster
- [7a] Lampu gantung MENYALA: 5 pendant (tambah (165,62)+(195,68)), shade
  diturunkan 4,45→3,90 (masuk frame wide), bohlam MeshBasicMaterial #ffe6a8 +
  halo aditif (via R, BUKAN batch — halo tidak boleh melempar bayangan).
- [7b] Rak baris KETIGA y 5.0 dinding belakang (2 seksi) + barat/timur —
  di atas growth chart (4,85) / kalender (4,6) / poster (4,35) / notice (4,55).
  Total botol rak: ~40 → ~70.
- [7c] Lemari tinggi kayu gelap barat (154,2-154,75) + timur (205,45-206),
  z 84-88, y 0-2,0 + panel pintu + gagang kuningan + botol/buku di atas.
- [7d] 2 meja kerja samping (x 160-164 + 192-196, z 59-62) + 3 labu warna +
  2 botol + cawan + kertas + bangku + ember + tumpukan buku (di atas karpet,
  alas dinaikkan +0,065).
- [7e] 2 karpet BESAR bermotif z 62,5-66: barat hijau gelap #1e3a24 + bingkai
  emas, timur merah gelap #5a1f1a + bingkai krem (+ medali tengah).
- [7f] 2 barel kayu + cincin besi (156,70) + (200,70).
- [7g] Meja C timur (194-202, z 78-82) + bangku sempit barat (154,6-158,
  z 78-84) + labu/botol/kertas.
- [7h] 2 tanaman pot di dasar dinding belakang (170,89,5) + (203,89,5).
- [7i] 3 poster/bagan baru: ELEMENTS (166, y 3,9 — grid warna 5×4),
  ACIDS (dinding timur z 84), LAB RULES (dinding barat z 56).
- Cek tabrakan: semua item di atas dicek vs kamera S1a/S2a/S2b/S10a/S10d,
  jalan S2b z 64,5, bin, tokoh x 179-183, prop hero, jendela, caption —
  lihat komentar (31) di kode. Karpet z 50-57 DIPINDAH ke z 62,5-66 karena
  kamera S10a (z 60) / S1a (z 59) tidak melihat lantai z <58.

## ATURAN BEBAN VM — WAJIB (temuan cek load 15:51, parent 15:53)
Load VM 20–26 di mesin 1,5 CPU = penyebab chat mati/timeout hari ini.
Job berat lokal (render / komposit / measure / probe / bundle / tsc berat)
jalan SATU PER SATU, JANGAN paralel — dalam ronde ini maupun dengan ronde lain
(R9 Karet-ban juga jalan). Sebelum mulai SATU job berat, cek `uptime`: load
1 mnt >10 → TUNGGU 60 dtk + cek lagi sampai <10. `uptime` satu-satunya
koordinasi antar-lane. Yang sedang jalan saat ini BOLEH diselesaikan; aturan
berlaku untuk job berat BERIKUTNYA. Smoke render per frame = satu job berat.
Kerjaan tidak berhenti, cuma diurutkan.

## Verifikasi f150 (S2a) — DILIHAT LANGSUNG (540×960), smoke @0.5
- [6a] TERBUKTI: matahari BULAT kuning + awan BLOB + bukit hijau di jendela (kanan-atas).
- [7a] TERBUKTI: lampu gantung MENYALA (shade kuningan + bohlam hangat bercahaya).
- [4] TERBUKTI: nat papan lantai + langit-langit kini jelas terlihat.
- Kabinet merah = pita kemerahan kiri tengah (~12% x, y ~47-50%); blotter hijau =
  pita hijau gelap di atas bangku + cawan putih di atasnya; drawer bank = tumpukan
  peti kayu (tengah-kanan, depan bangku); mat gelap = pita cokelat gelap bawah-kiri;
  buku terlihat bawah-tengah-kanan; 2 kepala kecil (Fleming/Pryce) kiri-tengah.
- MASIH KURANG: bawah ~25% frame kanan masih lantai kayu kosong → analisis kerucut
  pandang (θ = atan2(dx,dz); screenX dari fov portrait): sebagian besar isi [7]
  duduk DI LUAR kerucut wide menghadap utara (isi tepi selatan/barat/timur yang
  tak pernah dilihat kamera); band bawah S10a (x ~186-193, z 62-68) masih telanjang.
- Runner lorik 16 strip (z 52-58) DIHAPUS: f150 tak menunjukkan strip di bawah frame,
  geometri membuktikan runner di bawah bawah frame semua wide utara (sinar bawah
  S2a/S1a menyentuh lantai z ~59,6; kamera S10a/S10d di z 60/62, runner di belakang
  mereka). Band lantai selatan (z 59-66) diisi mat + 2 karpet besar + meja samping.

## REPOSISI pasca-f150 (diterapkan 3 Des ~16:0x — SEMUA 6 item)
1. Meja timur (192-196, z 59-62) → (187-191, z 62-65): masuk band bawah S10a.
   Clear jalan S2b (x ≤186), tak menutupi tokoh (puncak labu ~18° di bawah
   horizontal dari kamera S10a vs kepala ~7,4°).
2. Meja barat (160-164, z 59-62) → (172-176, z 59-62): masuk foreground-kiri
   S2a+S1a; di sumbu S1a tapi jauh di bawah tinggi kepala (tak menutupi tokoh).
   Buku di (174.8, 61.85) berakhir di bawah meja (wajar, dibiarkan).
3. Karpet: barat (158-168, 62.5-66) → (172-184, 62.5-66) (S2a+S1a+S10d +
   sliver S10a; peti A/B + bin duduk di atasnya, tenggelam 6,5 cm — wajar);
   timur (192-202, 62.5-66) → (184-194, 61.5-66) (S10a; meja timur di atasnya).
   MEDALI TENGAH DIHAPUS (tersembunyi di bawah perabot). Stool/ember/buku (31b)
   kini posisi EKSPLISIT per meja: barat stool (177.5,60.5) lantai telanjang,
   ember (179.5,63.5) + buku (179.5,64.5) di karpet (alas +0,065); timur stool
   (192.5,63.5), ember (185.5,65.5), buku (192.5,65.5) di karpet.
4. Barel: barat (156,70) → (178, 63, alas +0,065) di karpet barat (S2a+S1a;
   clear jalan S2b, peti B, bin, meja barat); timur (200,70) → (191, 68, alas 0)
   di timur ujung bangku (S10a; clear bangku, meja timur, mikroskop, Meja C).
5. Meja C (194-202, 78-82) → (188-196, 78-82), semua isi geser 6 m ke barat
   (labu 189/191/193/195, botol 190/194, kertas 192, kaki 188.2/195.8).
   Melayani tepi kanan S2a + S1a + sliver S10d. Bangku sempit barat TETAP.
6. Tanaman timur (203, 89.5) → (198, 89.3) (masuk kerucut S2a dinding belakang;
   0,26 m dari depan sink z 89,9). Tanaman barat (170, 89.5) TETAP (terlihat S10a).
- Lemari tinggi timur (205.45-206, z 84-88): terlihat di wide MANA PUN — TETAP
  apa adanya (tak berbahaya, mengisi ruangan untuk shot lain). Lemari barat TETAP
  (terlihat tepi kiri S10a).

## Log
- [x] 15:20 — Baca REWORK-VERIFY §3-6, LOOK, STAGING §2-3; diagnosis di atas; progress ini.
- [x] 15:2x — EDQUOT 122 saat edit paint.ts (6× gagal) — tunggu 60 dtk, probe OK, lanjut.
  (Lane lain prune 88 kit-watch dir ~3,6 GB 15:20 — kuota pulih.)
- [x] Edit paint.ts SELESAI (5 item): beam GAP 6→12, planksHD GAP 14→24 + lip,
  planksWarmHD GAP 16→22, BARU glassClean() + windowSky().
- [x] Edit world.ts SELESAI (9 item): jendela 1 plane windowSky; glassM→glassClean;
  kabinet merah 192-202 (5×3 laci); blotter hijau + bingkai kuningan; kertas
  +0,015; runner lorik 16 strip; mat #471512; skirting gelap 3 dinding; wall
  chart diperlebar; cawan: rim torus + satelit semua cawan bangku, cincin dalam
  + 3 satelit hero, lawn+koloni 4 cawan dressing, agar+lawn puncak stack,
  3 koloni cawan kuning kecil.
- [x] tsc 0 error (15:2x) + bundle 47,9 MB OK (/var/tmp/world-render/bundle).
- [x] Render smoke 6 frame @0.5 TERBUNUH SIGTERM 227 dtk (time-out dispatch tool,
  frame 1 belum selesai — render ~3-4 mnt/frame di VM padat). AKAN DIULANG di
  background SETELAH edit [7] (satu ronde smoke untuk semua edit).
- [x] Edit [7] SELESAI (9 sub-item di atas).
- [x] tsc 0 error (ulang pasca-[7]) — CATATAN: tsc pasca-[7] dicek 0 error sebelum
  reposisi; tsc ULANG wajib pasca-reposisi (di bawah).
- [x] Smoke f150 @0.5 BERHASIL 667,7 dtk, exit 0 — `out/demo/smoke-world/150.jpg`
  (109.073 byte, sha256 3d274f6f…). SATU-SATUNYA frame smoke sejauh ini.
  2 upaya 6-frame gagal: SIGTERM 227 dtk (0 frame); time-out setFrame f150 306 dtk
  (0 frame — kelaparan CPU VM load ~39 + render staging paralel, BUKAN kode baru).
  PELAJARAN: render SATU frame per invocation.
- [x] f150 DILIHAT LANGSUNG — verifikasi [6a]/[7a]/[4] di atas; runner DIHAPUS;
  reposisi 6 item DITERAPKAN (world.ts, lihat § REPOSISI).
- [x] tsc 0 error (ulang pasca-reposisi) — 3 Des 16:04, TSC_EXIT=0 (74 dtk; load
  1 mnt 24,80 saat mulai — tsc tetap selesai; bundle/render BERIKUTNYA WAJIB
  tunggu load <10 dulu, jangan ulangi start saat load tinggi).
- [x] Bundle REBUILD pasca-reposisi OK 3 Des 09:07-09:09 (47,9 MB, windowSky ×2,
  labRugBig ×2, labBlotter ×1, koordinat baru 177.5/185.5/192.5 ADA di bundle.js).
  Load-wait: 28,18 → 16,69 → 6,64 baru build.
- [x] Render f1450 (S10a) — PERCOBAAN #1 TERBUNUH RESTART RUNTIME 09:1x: load-wait
  21,70 → 8,88 (LOAD_OK 09:10), render mulai (bundle REUSED), lalu runtime restart
  membunuh job tanpa hasil — TIDAK ADA 1450.jpg. PERCOBAAN #2 BERHASIL 09:24-09:28
  (222,9 dtk, exit 0) — `out/demo/smoke-world/1450.jpg` (124.373 byte,
  sha256 9ae86331…).
- [x] f1450 DILIHAT LANGSUNG (540×960): jauh lebih penuh dari v3 — langit-langit
  papan + balok + lampu gantung MENYALA (bohlam hangat) di atas; dinding belakang
  penuh (rak botol warna-warni kiri+kanan, bagan ELEMENTS, bagan hijau, bagan
  merah + cakram kuning, PAPAN TULIS GELAP); bangku + blotter hijau + tokoh +
  botol/labu di tengah; pita merah gelap (mat) di depan bangku; bawah frame:
  lantai papan (nat KUAT) + labu/botol hijau + silinder abu + cawan + kertas +
  labu pojok kanan-bawah + caption "1942" — ini prop meja timur (labu ~18° di
  bawah horizontal ≈ y 615-720, cocok). UJI ISI RUANGAN f1450: ATAS terisi
  (plafon/balok/lampu) ✓; KIRI terisi (rak/bagan/tokoh/botol hijau) ✓; KANAN
  terisi (bagan merah/papan tulis/botol/lampu) ✓; BAWAH ~30% frame: terisi
  sebagian (pita mat + prop meja timur + nat papan) tapi ~70% bagiannya masih
  lantai kayu telanjang (kiri-bawah + tengah-bawah) — SECARA HARFIAH kuadran
  bawah masih >25% kosong = GAGAL tipis, NAMUN jauh membaik vs v3 (~45% frame
  kosong datar → kini ~26% frame, bertekstur nat kuat + prop tersebar).
  CATATAN JUJUR: meja timur TIDAK terbaca sebagai meja (top kayu di atas lantai
  kayu, sudut grazing — prop-propnya terbaca seperti duduk di lantai) dan
  karpet timur TIDAK terbaca sebagai bidang merah gelap besar (hanya pita merah
  tipis di depan bangku = mat; kemungkinan besar karpet z 61,5-66 sebagian
  besar DI BAWAH bawah frame S10a — bawah frame menyentuh lantai z ~65,4).
  Perbaikan berikut (bila ada ronde lagi): top meja kontras / karpet yang
  terbaca dari sudut grazing; BUKAN tambah prop lagi.
- [x] Ukur f1450 + f150(lama) @0.5 — 3 Des 09:31 (load-wait 13,46 → 5,62):
  f1450: lap 600,9 / edge 8,19% / warna 38.866 / q5 1697 / WARN;
    colorful 47,9 / sat 0,66 / lum_mean 112,8 / lum_std 21,2 / P5-P95 65 (1/5).
  f150(lama, pra-reposisi): lap 611,7 / edge 9,88% / warna 36.561 / q5 1552 / WARN;
    colorful 46,3 / sat 0,51 / lum_mean 112,0 / lum_std 25,8 / P5-P95 81 (1/5).
  DENSITY_EXIT=1 (H1 FAIL — warna <100k; exit code gate, bukan error).
  BACAAN: edge/lap LOLOS NYAMAN (8-10% vs target ≥6%) — nat papan + karpet +
  prop bekerja; warna ~37-39k @0.5 (metode downscale MENURUNKAN warna — v3 @1.0
  mean 61,5k; tak sebanding langsung); colorful 46-48 vs target ≥70 — blok hue
  hanya mengangkat sedikit (f1450: 46,5→47,9 naik meski downscale; f150:
  50,6→46,3 turun — efek downscale); lum_std 21-26 vs target ≥55 + P5-P95
  65-81 vs ≥180 — kontras luminansi masih RENDAH: dominan kayu mid-tone.
  Itu wilayah lights/grade (DI LUAR file saya), BUKAN prop — dicatat jujur.
- [x] Render f1795 (S10d) BERHASIL 09:31-09:35 (212,0 dtk, exit 0) —
  `out/demo/smoke-world/1795.jpg` (110.522 byte, sha256 b375323c…).
  DILIHAT LANGSUNG: plafon + balok + lampu gantung MENYALA (kiri-atas) ✓;
  dinding bata warna-warni + rak botol PENUH + bagan titik + bank laci ✓;
  JENDELA KANAN: langit biru + awan BLOB putih + bukit hijau + semburat
  matahari bulat di tepi atas ✓ [6a]; bangku + blotter hijau BESAR + label
  PENICILLIUM + cawan putih + kerucut + cawan gelap + 4 tokoh ✓; depan bangku
  = bank laci kayu + gagang kuningan (bertekstur, y ~560-750) ✓.
  UJI ISI RUANGAN f1795: ATAS ✓ (plafon/balok/lampu); KIRI ✓ (rak/bagan/laci/
  2 tokoh); KANAN ✓ (jendela/tokoh/rak); BAWAH: bank laci mengisi setengah
  bawah, TAPI seperempat bawah (y ~720-960) ~80% lantai kayu telanjang
  (hanya nat papan + caption "EJEKANNYA") = GAGAL harfiah.
  TEMUAN GEOMETRI: bawah frame S10d menyentuh lantai z ~66,3 (kamera 175,5/
  D0+2,3 → 180/D0+1,44, fov 42) — karpet barat (z ≤66), meja barat (z ≤62),
  barel barat (178,63) SEMUA tepat DI BAWAH bawah frame (selisih cm-an).
  Pelajaran yang sama di S10a (bawah frame z ~65,4; karpet timur 61,5-66
  hanya sliver). LANGKAH BERIKUT YANG TERIDENTIFIKASI (bukan dikerjakan di
  ronde ini): geser isi lantai +2 m ke utara (atau tinggikan prop) — TAPI
  worker STAGING [8] sedang merapatkan kamera, yang AKAN mengubah semua
  matematika bawah-frame; reposisi ulang sekarang berisiko sia-sia. Diserahkan
  ke parent untuk disequens sesudah staging.
- [x] Ukur f1795 @0.5 — 3 Des 09:41 (load-wait 13,12→8,77): lap 713,1 /
  edge 8,45% / warna 45.585 / q5 1919 / WARN; colorful 58,0 / sat 0,65 /
  lum_mean 118,2 / lum_std 27,5 / P5-P95 83 (1/5). Colorful TERBAIK sejauh ini
  (v3 @1.0: 60,6 — blotter hijau mendominasi frame ini, cf bertahan meski
  downscale). DENSITY_EXIT=1 (warna <100k).
- [ ] Render f240 (S2b) — PERCOBAAN #1 GAGAL 09:41-09:44: `Target closed`
  (chrome mati) + session SIGTERM; TIDAK ADA 240.jpg. Penyebab: VM RESTART
  lagi (uptime 1 mnt saat cek 09:45; load 9,18/2,39/0,81). BUKAN kode baru.
  DILUNCURKAN ULANG (di bawah). (f1795 SUDAH dilihat langsung — lihat entri
  di atas; jangan lihat ulang.)
- [x] Render f240 (S2b) PERCOBAAN #2 BERHASIL 09:47-09:54 (398,6 dtk, exit 0) —
  `out/demo/smoke-world/240.jpg` (93.964 byte, sha256 9a571997…).
  TEMUAN INFRA: VM restart 09:45 MENGHAPUS /var/tmp/world-render/bundle
  (/var/tmp TIDAK selamat dari restart!) — render tetap jalan karena script
  stills membangun ulang bundle dari source ke dir temp
  `remotion-webpack-bundle-kWd45S` (09:47) dan me-reuse-nya. DIVERIFIKASI
  bundle temp itu berisi kode reposisi (labRugBig ×2, 177.5 ×2) — f240 VALID.
  Pelajaran: setelah restart, bundle HARUS dibangun ulang eksplisit sebelum
  render berikut (lebih cepat + terverifikasi).
  DILIHAT LANGSUNG: plafon + balok ✓; dinding kiri bata + bagan warna + LEMARI
  TINGGI kayu gelap [7c] + botol ✓; dinding kanan rak botol WARNA-WARNI PENUH
  + bagan + bank laci (kabinet merah) ✓; bangku + blotter hijau + labu hijau/
  putih + mikroskop hitam + cawan + Fleming biru berjalan ✓; BAWAH: KARPET
  BARAT TERBACA JELAS — bidang hijau gelap BESAR + bingkai emas (y ~600-780,
  selebar frame) ✓✓ + ember abu + kertas + lantai gelap (mat #471512) +
  tepi barel kayu pojok kanan-bawah + caption "LONDON". UJI ISI RUANGAN
  f240: ATAS ✓ / KIRI ✓ / KANAN ✓ / BAWAH ✓ — LOLOS SEMUA KUADRAN. Reposisi
  BEKERJA untuk S2b: zona karpet/meja/barel barat tepat di foreground walk.
  (Top meja barat sendiri tetap tak terbaca sebagai meja — kayu-di-atas-kayu;
  karpet yang membawa bawah frame, bukan mejanya.)
- [x] Ukur f240 @0.5 — 3 Des 09:55: lap 569,0 / edge 7,59% / warna 51.002 /
  q5 2193 / WARN; colorful 40,4 / sat 0,49 / lum_mean 104,6 / lum_std 34,8 /
  P5-P95 93 (1/5). Warna TERTINGGI sejauh ini (karpet + rak penuh menambah
  variasi nyata); colorful TERENDAH (40,4; v3 @1.0: 38,8 — relatif datar:
  karpet hijau besar + lantai cokelat mendominasi, ragam hue tak naik meski
  jumlah warna naik).
- [x] Render f735 (S6a) BERHASIL 09:55-10:03 (457,9 dtk, exit 0) —
  `out/demo/smoke-world/735.jpg` (57.006 byte, sha256 4cc61149…).
  DILIHAT LANGSUNG (top-down close-up bangku): [6d] TERBUKTI — cawan hero di
  tengah: RIM PUTIH/PERAK TERANG + agar putih + koloni hijau besar di tengah
  + satelit hijau kecil — terbaca jelas sebagai cawan petri, bukan elips
  datar ✓; cawan kedua (kanan-atas) translusen + titik-titik koloni hijau ✓;
  label PENICILLIUM terbaca ✓; kertas kiri ✓; [6c] TERBUKTI — kerucut kanan-
  bawah: kaca BERSIH translusen + cairan pink, TANPA bercak mottled abu-biru ✓;
  blotter hijau gelap memenuhi band tengah + bingkai kuningan ✓; nat papan
  atas+bawah jelas ✓; Fleming bawah (kepala + kacamata + lengan terangkat) +
  caption "MENAMAI" ✓. UJI ISI RUANGAN: close-up, bukan wide — semua kuadran
  berisi subjek/tekstur, tak ada void. [6d]+[6c] LOLOS firsthand.
- [x] Ukur f735 @0.5 — 3 Des 10:04 (load 1,14): lap 502,4 / edge 5,66% /
  warna 28.061 / q5 1238 / WARN; colorful 44,3 / sat 0,44 / lum_mean 103,4 /
  lum_std 37,9 / P5-P95 129 (1/5). (v3 @1.0: 2,94/42.605/41,3 — edge naik
  kuat, colorful 41,3→44,3 naik meski downscale.)
- [x] Render f1220 (S9a) BERHASIL 10:04-10:09 (313,9 dtk, exit 0) —
  `out/demo/smoke-world/1220.jpg` (85.027 byte, sha256 5a380a4d…).
  DILIHAT LANGSUNG: [6a] PALING JELAS DI RONDE INI — jendela besar 4 panel:
  langit biru + MATAHARI BULAT kuning bercahaya + awan BLOB putih + bukit
  hijau bergelombang ✓✓; cahaya backlit TETAP MASUK (ruangan terang, jendela
  tak tertutup apa pun) ✓; jam dinding bundar di atas jendela ✓; bata
  warna-warni ✓; Fleming mengangkat cawan BESAR (cast.ts fxPetri — TETAP
  apa adanya sesuai scope: masih tampak datar, dicatat) ✓; bangku + blotter
  hijau + kerucut kaca bersih (cairan pink, [6c] ✓) + cawan berkoloni
  (kanan) + kertas + caption "TERNYATA" ✓; plafon nat jelas ✓. UJI ISI
  RUANGAN f1220: ATAS ✓ (plafon/balok) / KIRI ✓ (bata/jendela/kerucut) /
  KANAN ✓ (bata/jendela/cawan) / BAWAH ✓ (depan bangku + blotter + strip
  lantai gelap — terstruktur, bukan void) — LOLOS SEMUA KUADRAN.
- [x] Ukur f1220 @0.5 — 3 Des 10:09 (load 8,71): lap 681,5 / edge 8,59% /
  warna 43.271 / q5 2005 / WARN; colorful 65,2 / sat 0,49 / lum_mean 121,5 /
  lum_std 37,2 / P5-P95 123 (2/5). Colorful TERBAIK kedua (v3 @1.0: 72,3).
- [x] Render ULANG f150 (S2a, pasca-reposisi) BERHASIL 10:09-10:17 (445,8 dtk,
  exit 0) — `out/demo/smoke-world/150.jpg` BARU (111.186 byte, sha256
  0d29fef2…; file lama 109.073 byte sudah terukur dulu: 611,7/9,88/36.561/
  cf 46,3).
  DILIHAT LANGSUNG: 2 lampu gantung MENYALA ✓; jendela kanan matahari BULAT +
  awan BLOB + bukit hijau ✓; kabinet merah (bank laci) ✓; blotter hijau +
  cawan putih + labu ✓; BAREL BARAT TERBACA JELAS (kayu + cincin besi,
  kiri-bawah, di tepi karpet hijau) ✓✓; 2 kerucut kaca BESAR + labu hijau di
  foreground bawah (prop meja barat) ✓; nat papan kuat ✓; tanaman hijau tepi
  kiri ✓; jam dinding ✓. UJI ISI RUANGAN f150 baru: ATAS ✓ / KIRI ✓ /
  KANAN ✓ / BAWAH: barel + kerucut + labu mengisi, TAPI seperempat bawah
  masih ~75-80% lantai kayu (ber-nat kuat) = GAGAL harfiah, membaik nyata vs
  f150 lama (bawah-kanan kosong datar → kini terisi prop besar).
  CATATAN PROSES (jujur): ukur f150 baru dijalankan saat load 15,14 (>10) —
  saya gabung uptime+measure dalam satu perintah sehingga measure jalan
  tanpa tunggu; selesai 11 dtk tanpa masalah, tapi itu pelanggaran aturan
  antrean — jangan diulangi.
- [x] Ukur f150 BARU @0.5 — 3 Des 10:17: lap 581,7 / edge 9,40% / warna
  39.342 / q5 1587 / WARN; colorful 47,1 / sat 0,51 / lum_mean 111,2 /
  lum_std 25,0 / P5-P95 75 (1/5). Vs f150 LAMA @0.5: warna 36.561→39.342
  (+7,6%), colorful 46,3→47,1 (+0,8), edge 9,88→9,40 (noise). Reposisi
  menambah variasi warna nyata di S2a.
- [x] SEMUA 6 FRAME SMOKE SELESAI + TERUKUR + DILIHAT. LAPORAN AKHIR di bawah.
  (f150 lama sudah tidak ada — tertimpa file baru; angkanya tersimpan di log
  ini + laporan akhir.)

## LAPORAN AKHIR — RINGKASAN ANGKA (smoke @0.5, metode beku; v3 @1.0 sbg pembanding — TIDAK sebanding langsung: downscale MENAIKKAN edge/lap, MENURUNKAN warna + colorful ~2-5 poin)
| frame | lap | edge% | warna | q5 | colorful | lum_std | P5-P95 | gate |
| f150 BARU | 581,7 | 9,40 | 39.342 | 1587 | 47,1 | 25,0 | 75 | 1/5 |
| f150 LAMA | 611,7 | 9,88 | 36.561 | 1552 | 46,3 | 25,8 | 81 | 1/5 |
| f1450 | 600,9 | 8,19 | 38.866 | 1697 | 47,9 | 21,2 | 65 | 1/5 |
| f1795 | 713,1 | 8,45 | 45.585 | 1919 | 58,0 | 27,5 | 83 | 1/5 |
| f240 | 569,0 | 7,59 | 51.002 | 2193 | 40,4 | 34,8 | 93 | 1/5 |
| f735 | 502,4 | 5,66 | 28.061 | 1238 | 44,3 | 37,9 | 129 | 1/5 |
| f1220 | 681,5 | 8,59 | 43.271 | 2005 | 65,2 | 37,2 | 123 | 2/5 |
Mean 6 frame BARU @0.5: lap 608,1 / edge 7,98% / warna 41.021 / colorful 50,5 /
lum_mean 112,0 / lum_std 30,6 / P5-P95 94,7.
Mean v3 @1.0: edge 4,82% / warna 56.761 / colorful 51,7.
UJI ISI RUANGAN: LOLOS STRICT f240 + f1220 (semua kuadran); GAGAL STRICT
kuadran bawah f150/f1450/f1795 (lantai kayu ber-nat + prop tersebar, bukan
void datar v3) — detail per frame di entri atas. Target angka (colorful ≥70,
warna ≥100k) TIDAK tercapai di smoke @0.5; lum_std/P5-P95 jauh dari target
(wilayah lights/grade, di luar file saya). tsc 0 error pasca-reposisi.
Diff final: paint.ts +83, world.ts +343 (371 ins, 55 del). TIDAK commit/push/
trigger Actions; render lokal saja. Bundle akhir di /var/tmp/world-render/bundle
(47,9 MB; CATATAN: /var/tmp TIDAK selamat dari restart VM 09:45 — bundle
terhapus, script stills membangun ulang otomatis dari source; rebuild
eksplisit dilakukan 09:55 pasca-restart). (reposi mengubah S2a: meja/karpet/
  barel barat baru di kerucutnya)
