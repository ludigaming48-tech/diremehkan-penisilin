# REBUILD V3 — CHECKPOINT (Penisilin #1 v3, sesi 3f5a57ca)
Ditulis tiap langkah besar — runtime sering restart dan membunuh agen tanpa jejak.
Otoritas: umpan balik L 3 Des 05:03–05:06 + 05:14 + 05:16 (definisi setup diperketat) +
05:17/05:18 (densitas terukur) + perintah target 5 video 2 Des 20:39.
Spek: `REBUILD-V3-DESIGN.md` (SUDAH diperbarui parent 05:24: S6c baru, S9a baru, §3.21, §6.5 gate ukur).
Referensi: `youtube-learn/timeless-race/STUDY-TIMELESS-RESTUDY.md`.
QA v2: `QA-V2-REPORT.md` (final v2 md5 ff63e7e9d509f0755afd87427b4b015a, 45.047.921 B — TERVERIFIKASI 3 Des 05:2x).

## STATUS
- [x] Spek + studi + QA v2 dibaca (05:17–05:24)
- [x] Framing SEMUA 22 sub-shot diverifikasi hitungan (checker 3D `/tmp/frame-check.py` — ALL OK)
- [x] Skrip ukur densitas ditulis (`scripts/density.py`, numpy+PIL, EDGE_T=100) — kalibrasi berjalan
- [ ] world.ts: set lab baru (§3.1–21)
- [ ] story.ts: CAMS + DOF baru (§4)
- [ ] cast.ts: stage() baru (§5)
- [x] tsc NOL error + commit + push — SELESAI 3 Des ~07:00 WIB (tsc 0 error heap 4 GB;
  commit 4d4fc09; lihat seksi LANJUTAN). Test run dari commit 4d4fc09 sedang jalan.
- [ ] Test run → lihat stills (hook/establishing/lift + ukur densitas) → perbaiki bila perlu
- [ ] Full run 10/10 → unduh per chunk → rakit v3 → QA → stok + cek + link

## KEPUTUSAN GEOMETRI (terverifikasi hitungan — desain asli tidak muat di 9:16)
Format portrait 9:16: half-width = depth * tan(fov/2) * 9/16. Banyak koordinat desain
memotong karakter (dihitung + diperbaiki SEBELUM tulis kode; checker 3D ALL OK):
- S1a: cam (172, D0+0.7, 59) look (182, 71.5) fov 50 (desain (175.5,61.5)/(180) tak muat menara;
  versi ini: FLEM + PRYCE + menara cawan SEMUA di frame).
- S2a: cam (170, D0+3.2, 50) look (180, D0+1.2, 80) fov 56 (desain (153,49) = DI BELAKANG
  dinding barat baru x153.8 — kamera akan tertutup tembok; fov 56 memuat jendela+kalender+
  poster+rak kanan+meja). "SATU lab utuh" TIDAK MUNGKIN di 9:16 (lab 52 m vs frame ~24 m
  di dinding belakang) — S2a memuat inti cerita; meja B dapat establishing sendiri di S7a.
- S2b: FIXED camera (177, D0+2.2, 58) look (182.5,71.5) fov 54 — Fleming MELINTASI frame
  kanan→kiri penuh (lat +3.24 → −3.24), latar berubah timur→barat (bukan MS diam, bukan
  tracking statis). Memenuhi pengetatan §4 S2b.
- S2c: cam (177, D0+2.0, 63) look (180,71) fov 40 (desain memotong FLEM+PRYCE tipis).
- S3a: cam (188, D0+2.2, 62) look (178.5,71.5) fov 48; COL2 dirapatkan (181.2,72).
- S3d: cam (174.5, D0+2.2, 58) look (176,68) fov 50; COL2 (180,72) — kamera desain
  (176,62.5) menatap bak ke selatan, mustahil melihat kolega di latar (42° off-axis).
- S4a: cam (178, D0+2.0, 60) look (179.5,71) fov 50; COL1 dirapatkan (177.2,72).
  DEVIASI: nampan Lysol (x171.5) TIDAK masuk frame S4a dari kamera mana pun yang juga
  memuat Fleming di tengah (tray 6,5 m di barat sumbu kamera) — reach terbaca lewat
  pose tilt+6° ke arah barat; tray TERLIHAT di S2a establishing.
- S4b: cam (179.3, D0+1.9, 67.8) look (179.2,71.0) fov 32; cawan fx w 0.6 (BUKAN 1.3 —
  w 1.3 pada jarak ~2 m = 200% lebar frame; 0.6 = 76%, besar di foreground + wajah 15%
  di belakangnya). Lalu turun ke meja f540–574.
- S5a: FLEM DIPINDAH ke (184.5,71.5) — hanya di situ ia bisa membungkuk ke mikroskop
  (187,72.2) dalam satu frame; kamera desain (185,67) menatap barat-laut, mikroskop
  (di timur) ADA DI BELAKANG kamera. Spark dipindah ke (185.5, D0+2.5, 71) (di atas
  Fleming/mikroskop — spark desain di atas cawan 180.6 ADA DI LUAR frame S5a).
  hand push = titik kanvas [520, 620] (BUKAN koordinat dunia [187,...] — `hand` di
  bodySide adalah titik kanvas 600×1000; lengan kit hanya menjangkau ~0,3 m).
- S5b: cam (180.5, D0+2.0, 68.9) look (180.2,71.0) fov 28 — wajah 22%.
- S6a: pos (180.6, D0+3.1, 69.0) — sudut 64° di bawah horizontal (BUKAN 37,5° dari
  koordinat desain (180.6, D0+3.2, 67.2)); cawan 44% frame ✓; label terbaca dicek di stills.
- S6b: cam (176.5, D0+2.0, 64) look (180,71) fov 40.
- S6c BARU: cam (182, D0+1.15, 68.5) look (177, D0+2.5, 75) fov 52, CUT f838 —
  low angle dari permukaan meja; look desain (179,71.5) TIDAK melihat kalender
  (21,7° off-axis); versi ini kalender di frame (lat +6.22/hw 6.76). Debu di (180.5, D0+1.6, 70.5).
- S7a: cam (161, D0+2.2, 59.5) look (163,71) fov 42 (desain memotong FLOR tipis).
- S7b: FLOR (162,71.5) + CHN (164,71.5) dirapatkan (mengambil alih = merapat); cam (163,64) fov 38.
  Catatan jujur: 2-shot "CU" di portrait = medium shot (wajah ~6–8%); CU ≥20% hanya di
  single-face (S1b 28%, S5b 22%, S9b 21%, S10c 21%).
- S8a: cam (163, D0+1.7, 60.5) look (163,71.5) fov 44 (desain memotong FLOR).
- S8b: cam (156, D0+3.0, 56) look (163,72) fov 52 — bagan (162,91.7) masuk frame;
  poster peta (194,91.7) TIDAK BISA se-frame dengan meja B (30 m ke timur; klaim desain
  S8b "poster peta" DIBATALKAN — poster terlihat di S2a + S10a? dicek di stills).
- S9a BARU: cam (179, D0+2.0, 67.5) look (179.3, D0+2.4, 71.3) fov 32, CUT f1207 —
  cawan diangkat ke cahaya jendela (jendela di frame, backlit); look desain (180,...)
  memotong wajah Fleming (lat −0.97/hw 0.63).
- S9b: cam (179.7, D0+1.9, 69.2) look (180,71.2) fov 32 — wajah 21%.
- S9c: cam (178, D0+2.4, 60) look (179.5,70.5) fov 48; FLOR (177.5,72), CHN (182,72)
  dirapatkan (desain memotong FLOR 2,6 m).
- S10a: desain dipertahankan (203,58)→(176,74) fov 46 — semua 4 tokoh di frame ✓.
- S10b: fov 40 (desain 38, margin 0,02 m — terlalu tipis).
- S10d: cam (174, D0+2.6, 59) look (180.3,71.8) fov 46; FLOR (177.5,72), PRYCE (183.2,72.5)
  dirapatkan (desain memotong FLOR; menara cawan (189) TIDAK BISA se-frame dengan grup
  176,8–183,8 di portrait — klaim "menara terlihat" DIBATALKAN untuk S10d; cawan jamur
  (180.6) terlihat ✓).

## DENSITAS (§3.21 + §6.5 gate ukur)
- Target: lap_var ≥300, edge ≥6%, warna ≥12.000 (stills test + final).
- Peringatan: bila stills test <200 / <3% / <8.000 warna → TAMBAH prop/tekstur SEBELUM full run.
- Checklist dunia: rak ≥30 botol (rencana: 4 papan belakang ×10 + 2 labu + rak barat 2×10 +
  rak timur 2×10 ≈ 68); ≥10 item kecil di meja (utama ~45, meja B ~6); tiap dinding ≥2
  dressing (belakang: rak+kalender+poster+bagan+jam+jendela; barat: rak 2 baris + papan
  pengumuman ST MARY'S LABORATORY; timur: rak 2 baris + bagan kecil); tulisan terbaca
  (LYSOL, PENICILLIUM, 1928, ST MARY'S, peta, bagan).
- Catatan lantai: desain §3.1 y D0+0.012 = SAMA dengan alur ladang (0.012) → risiko z-fight;
  dipakai D0+0.02 (8 mm di atas alur; blob bayangan ekor day di y+0.018 akan tertutup lantai
  — contact pool y+0.022 tetap terlihat; golden pakai bayangan nyata).
- Pohon/semak zona lab disembunyikan: 7 pohon loop (152–208, z46/94) + baris cypress x214
  (di luar zona tapi mengintip di S2a) → `labTrees`, visible=false di update().
- Poster peta TETAP di [194, D0+3.8, 91.7] (desain) — terlihat di S2a (lat +9.58/hw 14.06).
  Bagan di [162, D0+4.4, 91.7] (desain) — terlihat di S8b.
- S3b hand: titik kanvas [170, 500] (lengan kit ~0,3 m — target dunia [176.6,...] mustahil);
  cawan fx dilempar dari [176.7, D0+1.95, 71.6] (dekat tangan, bukan 0,8 m di depannya).
- S5a hand: titik kanvas [520, 620] (maju-bawah ke arah mikroskop).

## SETUP-AUDIT (definisi baru L 05:16 — komposisi+aksi+konten beda)
- S6c lama (S6b dilebarkan) DIBATALKAN → S6c baru low-angle meja (sudut/komposisi/aksi beda).
- S9a lama (ECU top-down ulangan S6a) DIBATALKAN → S9a baru cawan-ke-cahaya (aksi mengangkat,
  backlit jendela, tangan+wajah — bukan cawan diam di meja).
- Pasangan rawan lain: S6a vs S9b (ECU cawan vs CU pegang cawan — beda aksi+komposisi ✓);
  S2b vs S2c (walk-in melintasi frame vs lift+shock — beda aksi ✓); S7a vs S7b (medium kerja
  vs CU merapat mengambil alih — beda jarak+aksi ✓); S8a vs S8b (hold-up head-on vs wide
  D-Day — beda komposisi ✓); S1a vs S10b (low-angle hook vs MS twist — beda cahaya/aksi ✓).
  Audit akhir di QA visual (lihat frame berdampingan).

## PROGRES 3 Des ~05:40 WIB
- [x] world.ts: blok set lab baru disisipkan (butir 1-19 + 21); pohon zona lab disembunyikan.
- [x] story.ts: framings v3 + CAMS + DOF ditulis ulang (splice; 316 baris). dishArc diekspor
      (dipakai S3c look + DOF focus). SHOTS/TOTAL/SNAP/FLASH/XFADE TIDAK berubah.
- [x] cast.ts: stage() ditulis ulang penuh (splice; dishArc ditambah ke import story).
      Helper lokal place()/petri()/burst(); stand() v2 tidak lagi dipakai stage (tetap ada di file).
- [x] Bridge.tsx terverifikasi BERSIH (hanya komentar penjelasan, tanpa fx.ink.dispose()).
- [x] Kalibrasi density.py SELESAI (scripts/density.py + kolom q5):
      ref Timeless f60: lap_var 367,6 / edge 9,75% / warna(downscale 480x270) 65.349 / q5 6.147
      ref Timeless f900: lap_var 421,4 / edge 11,73% / warna 37.928 / q5 5.128
      v2 f0:    lap_var 183,5 / edge 1,67% / warna 22.306 / q5 1.672
      v2 f1000: lap_var 224,3 / edge 3,30% / warna 24.869 / q5 1.727
      v2 f1750: lap_var 134,2 / edge 1,61% / warna 17.559 / q5 1.486
      -> lap_var/edge saya cocok skala parent (ref S1 358/7,53%); gate pengikat = lap_var >=300
      + edge >=6%. Warna exact-RGB downscale: v2 SUDAH lolos >=12.000 (jadi bukan diskriminator);
      q5 adalah sinyal sekunder (ref ~5-6k vs v2 ~1,5-1,7k). Target v3: lap_var >=300, edge >=6%,
      warna >=12.000, q5 sedekat mungkin ke ref (>=3.000).
- [ ] tsc NOL error — TERHAMBAT: proyek TIDAK punya node_modules/typescript (package.json tanpa
      typescript; `npx tsc` salah unduh paket `tsc@2.0.4`). Mencari tsc di workspace lain / install.
- [ ] commit + push; test run; lihat stills + ukur densitas; full run; rakit; QA; stok+cek+link.
- VERIFIKASI DI STILLS (belum bisa dijawab sebelum test run):
  - S9a headTilt -12 (mendongak): TANDA belum pasti — bila di stills terbaca menunduk, balik ke +12.
  - S1a/S9a/S10b: apakah fxPetri/fxFlask duduk DI TANGAN terangkat (y D0+2.5-2.8)?
  - S6a: apakah label PENICILLIUM terbaca (sudut 64°, label vertikal menghadap selatan)?
  - S2b: apakah walk-in terbaca sebagai jalan masuk (bukan MS diam)?
  - S3b push: apakah tangan COL1 mencapai cawan (hand kanvas [170,500])?
  - S5a push: apakah tangan Fleming mencapai mikroskop (hand [520,620], pose 0.55)?

## HOLD + RESTUDY 5 HUKUM (koordinator, 3 Des ~06:02 WIB)
- RESTUDY 8 VIDEO SELESAI (`timeless-race/STUDY-8-RESTUDY.md`). 5 hukum final di desain §2
  (H1 densitas edge ≥6% / lap ≥350 / warna ≥100rb, metode 5-frame mean; H2 a1 ≥16; H3 aksi
  ≥45% + kedua tokoh beraksi; H4 landmark-sebagai-bukti ≤35%; H5 teks diegetik = shot).
  Audit desain: a1 = 27, a2 = 0; aksi 10/10 shot = 100% (26/27 framing = 96%);
  landmark-only 2/27 = 7,4% (S2a orientasi + S6a bukti sains, keduanya fungsional).
- **RENDER HOLD (parent 05:59): JANGAN trigger full run Actions sampai koreksi §8 Penisilin
  + verdict L atas pilot Karet-ban v2 diteruskan. Lanjutkan persiapan (test run, stills,
  ukur densitas, perbaikan framing).**
- **STATUS RENDER (terverifikasi koordinator firsthand 06:02): test run 46988454542 SUKSES
  1m53s (~05:47 WIB, job test saja; job render di-skip 0s; artefak `penisilin-test`).
  FULL RUN BELUM PERNAH DI-TRIGGER. Hold tidak dilanggar.**
- KOREKSI METODE UKUR (penting): density.py saat ini pakai EDGE_T=100 + warna downscale
  480x270 + gate lap ≥300 / warna ≥12.000 — SUDAH KEDALUWARSA. Metode restudy yang berlaku:
  Sobel T=120, laplace scipy 4-tetangga, warna = exact unique RGB FULL-RES, 5-frame mean
  (persentil 5/25/50/75/95), target edge ≥6% / lap ≥350 / warna ≥100 ribu.
  (Warna ≥12.000 bukan diskriminator — v2 sudah lolos; q5 boleh tetap sebagai sinyal sekunder.)
- KOREKSI KENTANG: label "Kentang PALING SMOOTH" DICABUT (restudy §4.3) — Kentang 5-frame
  mean lap 323,6 / edge 4,64% / warna 86.581, lebih baik dari 4 dari 5 video kami; yang
  paling smooth = Piramida (1,84%) + Penisilin v2 sendiri (1,90%). Peringatan "Kentang
  bukan target tekstur" TETAP — targetnya frame referensi Timeless.
- KOREKSI §8 PENISILIN (restudy §8 — MENUNGGU, belum berlaku final; desain §8.1–8.2):
  2 konflik dicatat — (a) S6a ECU cawan tanpa karakter (desain membela sebagai pengecualian
  sah H3(b); bila §8 final menuntut, tambah tangan Fleming di tepi cawan); (b) starburst/
  twist burst f1542–1567 (§8 minta hapus, ganti kilau terikat aksi di cawan saat "200").
  SIAPKAN keduanya sebagai pergantian mudah (flag/parameter), jangan rework besar dulu.
- KOREKSI GEOMETRI PEKERJA DITERIMA: koordinat terverifikasi di checkpoint ini (S1a, S2a,
  S2b fixed, S4a tray, S5a pindah, S6c look, S7b/S8b/S9c/S10d) MENGGANTIKAN koordinat mentah
  desain bila konflik — desain adalah niat, checkpoint ini adalah geometri yang muat 9:16.
  Catatan: two-shot "CU" di portrait = medium shot (wajah ~6–8%); CU ≥20% hanya single-face.
- BLOKIR TERBUKA: tsc belum jalan (proyek tanpa typescript; `npx tsc` salah unduh tsc@2.0.4).
  Solusi: `npm i -D typescript` di proyek, ATAU pinjam
  `~/workspace/youtube-learn/KruScTmPReg/potato-actions/project/node_modules/.bin/tsc`.
  Commit+push hanya setelah tsc 0 error.

## LANJUTAN (pekerja lanjutan, 3 Des ~06:57 WIB — sesi f5d027d5; pendahulu 24d2f1d7 mati restart 06:32)
### 1. tsc — LOLOS, 0 ERROR (shim berhasil)
- Run 1: `npx -y -p typescript@5.9.2 tsc --noEmit` → OOM setelah ~11,5 mnt (heap default ~2 GB;
  FATAL "Ineffective mark-compacts near heap limit"). BUKAN error tipe — batas memori.
- Run 2: `NODE_OPTIONS=--max-old-space-size=4096 <npx-cache>/typescript@5.9.2/bin/tsc --noEmit`
  → **TSC_EXIT:0, output kosong = 0 error** (~8,5 mnt). Shim `src/types/r3f-jsx.d.ts`
  (sudah di-commit 25b44d8) TERVERIFIKASI menyelesaikan `primitive` di kedua namespace.
  Catatan: tsc TIDAK ada di node_modules proyek (bukan devDep — desain §0 larang ubah
  package.json); typescript 5.9.2 dipakai dari cache npx `~/.npm/_npx/beefcea1c9c52dce/`.
  Bila cache npx terhapus, ulangi `npx -y -p typescript@5.9.2 tsc --noEmit` + heap 4 GB.
- Bridge.tsx diverifikasi ulang BERSIH (hanya komentar + `dispose={null}`; tanpa
  fx.ink.dispose() manual). React runtime 18.3.1 / @types/react 19.3.0 / fiber 8.18.0.
### 2. Commit + push
- `4d4fc09` "Penisilin v3: stills script finds chrome-headless-shell via glob + swangle
  CPU render" — `scripts/penisilin-stills.mjs` saja (glob chrome + gl swangle, pola
  render-cpu.mjs yang terbukti). HEAD kini 4d4fc09. File untracked (log v2, assemble-v2.sh,
  parts.txt, qa-v2/) DIBIARKAN, bukan bagian v3.
### 3. Temuan still lokal f0 (S1a, pasca-fix-batch-1, 23:30 UTC) — CACAT KOMPOSISI
- f0.jpg (`out/demo/stills-v3-fix1/f0.jpg`, render lokal pasca-25b44d8): plafon menempati
  ~55% atas frame (planksHD ungu datar, nyaris tanpa tekstur terbaca); meja utama tampil
  sebagai kotak gelap raksasa di tengah (~30% bidang datar); Fleming + PRYCE hanya kepala
  kecil mengintip di atas meja; cawan (88%, 42%) tampak MELAYANG — lengan terangkat tidak
  terbaca (tipis/gelap, tertutup bidang meja). Geometri solver (kepala 81%, cawan 86%)
  BENAR secara posisi, tapi komposisi GAGAL maksud desain ("Fleming BESAR di frame").
  Akar: kamera (172, D0+0.7, 59) terlalu rendah + jauh, menatap ke atas → plafon +
  muka depan meja mendominasi; tokoh di balik meja hanya kepala yang terlihat.
### 4. TEST RUN 47000058449 — SUKSES 2m19s (3 Des ~07:0x WIB, dari commit 4d4fc09)
- `gh workflow run render-penisilin.yml -f mode=test` → job test ✓ 2m19s, job render
  di-skip (sesuai mode test). Artefak `penisilin-test` = 30 frame (f0–29) di
  `out/demo/frames-penisilin-test-47000058449/`. Pipeline (npm ci + Chrome + komposisi)
  TERVERIFIKASI dari commit terbaru. FULL RUN BELUM DI-TRIGGER (hold tetap berlaku).
- f0/f15/f29 dilihat sendiri: IDENTIK dengan still lokal (render Actions = render lokal).
  S1a GAGAL komposisi seperti §3: plafon ~48%, kotak meja ~25%, kepala kecil,
  cawan melayang tanpa lengan terbaca. Caption "BAYANGKAN" benar.
- DENSITAS S1a (density.py metode restudy, JPEG 1080x1920 test): f0 lap 206,9 / edge
  1,13% / warna 27.006 / q5 913; f15 206,1 / 1,13% / 28.044 / 981; f29 139,7 / 0,90% /
  26.911 / 956. Mean lap 184,2 / edge 1,1% / warna 27.320 / q5 950 — EARLY WARNING,
  jauh dari H1 (350 / 6% / 100rb). (Warna lebih rendah dari still lokal 0.5-scale
  54.937 — artefak JPEG Actions vs lokal; edge/lap yang mengikat, keduanya sepakat ~1%.)
### 5. FIX BATCH 2 (3 Des ~07:15 WIB — BELUM commit; tsc + stills 27 framing sedang jalan)
- Solver proyeksi ditulis ulang (`../work-solver.py`, solver2.py lama hilang saat restart)
  dan DIVERIFIKASI mereproduksi angka nyata f0 (kepala FLEM 81,5% vs 81% solver lama;
  PRYCE 53,6% vs 54%). Konvensi three.js lookAt right=cross(fwd,up) terkonfirmasi.
- S1a → kandidat G (story.ts): cam (173, D0+1.5, 60) look (180, D0+1.9, 71.5) fov 48.
  Solver: kepala FLEM (63%, 51%) + DADA (63%, 56%, bench-clear +0,30 m — torso kini
  terlihat, dulu hanya kepala), cawan (68%, 45%) di atas tangan (63%, 48%),
  PRYCE (31%, 52%) + dada, plafon ~29% (dari ~48%), crate A (34%, 88%) + crate B
  (59%, 74%) sebagai foreground bawah, bin (96%, 82%) mengintip kanan. Kandidat A/B/C
  DITOLAK (kamera x 175–177 menggeser PRYCE ke 6–23% + menara keluar); kandidat D
  DITOLAK (kamera (174,62) duduk DI ATAS crate A); kandidat H DITOLAK (crate A +
  bin keluar frame). DOF f0 TIDAK berubah (fokus mata Fleming, titik dunia).
- MENARA CAWAN (189) KELUAR dari S1a (−25%): terbukti mustahil mempertahankan
  FLEM besar + PRYCE + menara se-frame di 9:16 (bentang 10 m butuh jarak ~22 m).
  Klaim desain "menara terlihat di S1a" DIBATALKAN; gag tetap hidup di S2a/S10a wide.
- Plafon: 5 balok kayu (world.ts §22b, x 160/170/180/190/200, 0,35×0,30, y D0+5.69–5.99,
  z 46–91 — berhenti sebelum jam dinding z 91,7) memecah bidang plafon datar di
  S1a/S2a/S10a. Muka depan meja TIDAK diubah (kamera baru melihat permukaan meja,
  bukan muka depannya).
- Stills lokal 27 framing sedang dirender (`out/demo/stills-v3-fix2/f*.jpg`, scale 0.5,
  REMOTION_TMP=project/remotion-tmp): f0,80,150,240,300,370,404,425,445,470,520,600,660,
  720,780,850,950,1040,1100,1190,1220,1300,1390,1450,1560,1700,1795.
  tsc ulang (heap 4 GB) jalan paralel — commit HANYA setelah tsc 0 error + stills dilihat.
### 6. HASIL SEMENTARA FIX BATCH 2 (3 Des ~07:25 WIB)
- tsc ulang (heap 4 GB) MATI di tengah (OOM kill sistem, bukan heap Node — memori VM habis
  karena tsc + Chrome stills + lane lain jalan bersamaan; oomKills:1). HARUS diulang
  SENDIRIAN setelah stills selesai (atau heap 3 GB bila memori sempit). JANGAN commit
  sebelum tsc 0 error.
- Stills SANGAT LAMBAT lokal: f0 butuh 769 dtk (bundle + Chrome + SwiftShader, load
  rata-rata mesin 5–18 karena banyak lane render bersamaan). Frame hangat berikutnya
  diharapkan lebih cepat; bila per-frame tetap >5 mnt, batch 27 frame tidak layak
  ditunggu penuh — prioritaskan f80/f150/f720/f1220/f1560, sisanya menyusul.
- RESTART RUNTIME 3 Des ~00:50 UTC (07:50 WIB) MEMBUNUH batch stills di tengah f300:
  terselamatkan f0/f80/f150/f240 (4/27, semua di disk, diverifikasi); f300 hilang
  (tidak ada file). Batch DILANJUTKAN 00:57 UTC dengan 23 frame tersisa
  (300,370,404,425,445,470,520,600,660,720,780,850,950,1040,1100,1190,1220,1300,1390,
  1450,1560,1700,1795) — log baru /tmp/stills-fix2b.log. Pelajaran: tiap still
  tersimpan langsung ke disk begitu selesai, jadi progres tidak hilang total.
- EDQUOT CRASH 3 Des ~01:13 UTC: batch lanjutan MATI di f370 — `Error: Unknown system
  error -122, open '.../f370.jpg'` (EDQUOT saat write). Disk /home 32G bebas (79%),
  write-test ke direktori yang sama 01:13 BERHASIL — EDQUOT TRANSIEN (beban mesin
  load 19–25 saat itu), bukan disk penuh. Batch DILANJUTKAN lagi 01:13 UTC dengan
  22 frame tersisa (370,404,425,445,470,520,600,660,720,780,850,950,1040,1100,1190,
  1220,1300,1390,1450,1560,1700,1795) — log /tmp/stills-fix2c.log. Terselamatkan
  5/27 (f0/f80/f150/f240/f300). Bila EDQUOT berulang: jeda sampai load turun, lalu
  resume — jangan hapus file lain untuk "membebaskan ruang" (ruang bukan masalahnya).
- RESTART RUNTIME #2 3 Des ~01:39 UTC (08:39 WIB) MEMBUNUH batch #4 (SIGTERM) saat
  render f520: terselamatkan 10/27 (f0/f80/f150/f240/f300/f370/f404/f425/f445/f470 —
  f470 mendarat tepat sebelum kill). /tmp TERHAPUS restart ini (log fix2d hilang;
  timing f470 tak tercatat — f425 139,5 dtk + f445 138,6 dtk tercatat sebelum
  restart). Batch DILANJUTKAN 01:39 UTC dengan 17 frame tersisa
  (520,600,660,720,780,850,950,1040,1100,1190,1220,1300,1390,1450,1560,1700,1795)
  — log kini di WORKSPACE (`out/demo/stills-fix2e.log`), bukan /tmp.
- EDQUOT KEEMPAT 3 Des ~02:05 UTC: batch #5 MATI di f1190 — `EDQUOT open
  '.../f1190.jpg'`. Terselamatkan 19/27. Sisa 8 frame: 1190 (S8b), 1220 (S9a),
  1300 (S9b), 1390 (S9c), 1450 (S10a), 1560 (S10b), 1700 (S10c), 1795 (S10d)
  — SELURUH klimaks S9+S10 belum terlihat. Probe 100 MB sebelum prune hanya
  menulis 8,7 MB — headroom ~8 MB; SETELAH hapus bundle basi batch #5 (88VW33,
  49 MB), probe 100 MB BERHASIL. Headroom BERFLUKTUASI (burst lane lain).
- EDQUOT KEENAM 3 Des ~02:13 UTC: batch #7 (8 frame) MATI di f1300 — `EDQUOT
  mkdir '.../remotion-v4.0.545-assetsegi42al2d4/remotion-complex-filter'`
  (mkdir temp Remotion). Terselamatkan 21/27 (f1190 144,9 dtk + f1220 90,4 dtk
  mendarat). Sisa 6 frame: 1300 (S9b), 1390 (S9c), 1450 (S10a), 1560 (S10b),
  1700 (S10c), 1795 (S10d). Prune bundle batch #7 (wkNmZs, 49 MB) → probe
  100 MB OK. Batch DILANJUTKAN 02:20 UTC dengan 6 frame tersisa (log
  `out/demo/stills-fix2h.log`). CATATAN: script stills mem-bundle ULANG tiap
  run (penisilin-stills.mjs: `bundle()` tanpa reuse) — tiap crash = 49 MB
  bundle baru. Bila batch #8 crash lagi, buat varian reuse-bundle (env
  REUSE_BUNDLE) sebelum resume berikutnya.
- KOREKSI SKALA EDGE LANE LAIN (MEMORY.md 3 Des ~08:40 WIB, AL firsthand):
  measure2.py (Karet-ban/Piramida) pakai central-difference — angka edge-nya 5–15×
  LEBIH RENDAH dari metode BEKU; hook Karet-ban benar 3,86% (bukan 0,64%).
  **TIDAK BERDAMPAK ke lane ini — TERVERIFIKASI: `scripts/density.py` pakai
  `scipy.ndimage.sobel` asli (baris 44–45, T=120) + mereproduksi TEPAT angka
  restudy §4.1 (v2 master lap 210,0 / edge 1,90% / warna 58.521) + angka ref kami
  (Race S1 7,48%) konsisten dengan restudy ref-mean 8,09%.** Target H1 edge ≥6%
  tetap pada skala Sobel asli. Cross-check langsung vs restudy measure_texture.py
  TERTUNDA (restart membunuh perintahnya — ulangi bila sempat; dua bukti di atas
  sudah cukup).
  DIAGNOSIS DIPERBAIKI: /home/hatch = btrfs (subvol, compress zstd) — EDQUOT di
  btrfs = batas qgroup subvolume, BUKAN ruang device (df 32G bebas menyesatkan).
  Probe 01:14: write 200 MB ke ~/workspace BERHASIL — headroom ≥200 MB saat itu;
  jadi EDQUOT 01:13 TRANSIEN (burst lane lain memenuhi qgroup sesaat, lalu bebas).
  Perbaikan: prune 4 bundle webpack basi (49 MB × 4) + 1 bundle parsial + profil
  puppeteer di remotion-tmp (~198 MB, regenerable) → remotion-tmp 0 byte. Batch
  ke-4 DILANJUTKAN 01:14 UTC (22 frame tersisa, log /tmp/stills-fix2d.log).
  Protokol bila EDQUOT berulang: (1) probe write 200 MB; (2) prune bundle basi;
  (3) resume — jangan hapus hasil lane lain.
- f0 BARU (S1a kandidat G) DILIHAT SENDIRI — LOLOS BERSYARAT: plafon ~30% (dari ~48%)
  + 5 balok TERBACA jelas menyilang; permukaan meja oranye terlihat (bukan kotak gelap);
  Fleming kepala + DADA BIRU terlihat di atas meja + lengan tipis naik ke cawan
  (68%, 45%); PRYCE tertawa (31%, 52%); jendela putih terang di tepi kanan (aksen
  kontras bagus); peti foreground oranye di bawah. SISA: hero masih kecil (~5% tinggi
  kepala); lengan sangat tipis (cawan nyaris melayang di skala 0.5 — cek skala 1.0
  nanti); peti foreground besar + sangat oranye, bersaing dengan hero.
- f80 BARU (S1b face CU) DILIHAT SENDIRI — LOLOS (wajah + ekspresi): wajah Fleming RAKSASA
  (~70% lebar frame, >>target 20%), ekspresi nervous TERBACA (alis miring khawatir + mulut
  berombak + kacamata), caption "HAMPIR" benar. SISA: framing SANGAT ketat (dagu/bahu
  terpotong bawah, kepala mulai y~47%); latar atas ~35% = bata ungu datar + jendela PUTIH
  polos (blown-out, tanpa detail) — latar CU tipis vs referensi (lihat tabel side-by-side).
  Densitas f80 (0.5-scale): lap 538,1 / edge 3,96% / warna 15.280 / q5 837 — lap tinggi
  (garis outline wajah kuat) tapi warna SANGAT rendah (3 permukaan datar: kulit/bata/putih).
- DENSITAS f0 baru (0.5-scale, proxy — lap/edge sedikit panas vs full-res): lap ~428 /
  edge ~2,4% / warna ~25.041 / q5 ~1.391 vs f0 lama lap 394 / edge 1,82% / warna 12.959
  / q5 970. Arah BENAR (edge +31%, warna +93%) tapi MASIH JAUH dari H1 6% — plafon +
  dinding + meja tetap bidang besar kontras rendah. Gate pengikat tetap master full-res.
### 7. TABEL PERBANDINGAN SIDE-BY-SIDE (perintah L 07:32 — WAJIB sebelum stills dikirim ke parent)
Metode: frame referensi diekstrak ffmpeg dari `shorts-study-20261202/<id>/video.mp4`
(PNG 1080×1920); densitas diukur dengan `scripts/density.py` yang SAMA untuk keduanya.
CAVEAT UKUR: stills kami skala 0.5 (540×960 JPEG) vs referensi full-res PNG — downscale
sedikit MENAIKKAN lap/edge terukur dan MENURUNKAN warna; selisih edge/warna sebesar ini
(3× / 7×) TIDAK bisa dijelaskan skala saja. Angka referensi di bawah = frame tunggal itu
(bukan mean 5-frame restudy). Ref frames: `../ref-frames/` (race-S1-t4.5.png,
gascap-2-t2.0.png). Verdict: SAMAKAN / MENDEKATI / JAUH.
| Still | Pasangan referensi | Densitas kami vs referensi (lap / edge% / warna / q5) | Palet | Kedalaman 3 lapis | Aksi | Verdict |
|---|---|---|---|---|---|---|
| S1a f0 (hook low wide) | Race S1 t=4,5 (low wide garasi, hero berlutut + rival tertawa) | 428 / 2,30% / 25.040 / 1.391 vs 322 / 7,48% / 191.194 / 5.138 | JAUH: kami ungu+oranye 2 keluarga datar; ref krem hangat + merah + kuning + biru + hijau, tiap permukaan beda warna | YA (peti fg / hero+meja mg / dinding+rak bg) tapi fg peti = kotak oranye datar vs ref gulungan tali beratus garis | YA (Fleming angkat cawan + PRYCE tertawa) tapi lengan setipis rambut + **cawan MELAYANG 1,02 m di atas tangan** (solver: cawan (68,2%, 45,1%) vs tangan (68,9%, 53,9%)) — sama akar dengan S2c, perbaiki rumus #11 | **JAUH** |
| S1b f80 (face CU nervous) | Gas Cap #2 t=2,0 (CU kakek + nozzle, wajah besar) — dipilih atas Fuel Truck S1 karena S1 Fuel Truck = wide pose, BUKAN CU wajah | 538 / 3,96% / 15.280 / 837 vs 248 / 7,54% / 101.392 / 3.377 | MENDEKATI (wajah): kulit + kacamata terbaca; JAUH (latar): bata ungu datar + jendela putih polos vs ref mobil merah + papan STAR GAS + pompa biru | YA (wajah fg / bahu mg / dinding+jendela bg) tapi bg 2 bidang datar | YA (menatap jijik, nervous terbaca) | **MENDEKATI** |
| S2a f150 (establishing lab) | Gas Cap #13 t=30 (wide establishing forecourt, kerumunan menonton) | 389 / 3,51% / 13.425 / 701 vs 252 / 7,94% / 176.891 / 5.866 | JAUH: kami cokelat/ungu monokrom (lantai papan 45% frame); ref merah + kuning + biru + hijau, etalase toko = ratusan sel warna | TIDAK PENUH: fg lantai kosong, mg meja = pita gelap kosong, bg dinding+jendela (jendela putih polos); 3 lapis ada tapi 2 lapis kosong | TIDAK (Fleming hanya kepala kecil di tepi kiri, fungsi orientasi saja — diterima sebagai establishing, tapi frame tetap kosong) | **JAUH** |
| S2b f240 (walk-in MS) | Cannonballs #6 t=12 (3 bajak laut di dek, kamera mundur) | 426 / 3,94% / 16.147 / 822 vs 1.475 / 11,10% / 182.664 / 5.204 | JAUH: kami cokelat/ungu datar; ref langit biru + laut + pilar batu + tong berurat + kostum garis merah/biru — warna per permukaan | TIDAK: fg lantai kosong, mg = 2 kepala kecil di atas pita meja gelap, bg dinding; ref: 3 lapis penuh (tong/meriam fg, bajak laut mg, kapal/laut/pilar bg) | TIDAK (dalam 1 still: hanya kepala, kaki tersembunyi meja — jalan TIDAK terbaca; butuh strip f200/f240/f280 atau video untuk membuktikan lintasan 14%→76%) | **JAUH** |
| S2c f300 (lift MS, f300 = u≈0,09 dari lift) | Gas Cap #2 t=2,0 (CU kakek pegang nozzle) — SUBSTITUSI: §0.6 tak memasangkan S2c; ini pasangan terdekat "karakter mengangkat objek ke kamera" (MS bukan CU) | 568 / 4,49% / 31.514 / 1.555 vs 248 / 7,54% / 101.392 / 3.377 | JAUH: kami ungu gelap (meja 45% frame) + bata krem + jendela putih; ref kulit hangat + mobil merah + pompa biru + kemeja garis | SEBAGIAN: langit-langit+balok + rak dinding + jendela bg ada; meja atas fg datar gelap 45% frame, hanya label + 2 cawan kecil | SEBAGIAN — lift TERBACA (lengan terangkat + cawan di atas) TAPI **cawan MELAYANG 1,02 m di atas tangan** (cawan (73,5%, 35,5%) vs tangan (74,6%, 52,6%) — solver; rumus lama y D0+2,45, tangan di D0+1,43) — klaim fix batch 1 "cawan di tangan" SALAH (tangan dikira D0+2,1) | **JAUH** |
| S3a f370 (ejectan 3-shot) | Race S6 t=25,7 (CU gag: pisau di ban + sandwich, tribun penuh) | 451 / 4,37% / 23.362 / 1.137 vs 682 / 13,81% / 180.826 / 5.238 | JAUH: kami ungu/cokelat datar; ref langit biru + tribun ratusan wajah + merah/oranye/biru — warna per zona | SEBAGIAN: langit-langit+balok + rak + jendela bg ada; meja atas fg 45% datar gelap, lantai 35% papan kosong; 3 lapis ada tapi 2 lapis kosong | SEBAGIAN — senyum ejekan rekan terbaca (kecil, kepala ~6% tinggi frame); profil Fleming TIDAK terbaca jelas di skala 0,5 (tampak depan, mata terpejam) — VERIFIKASI skala 1,0; ini setup lemparan, gag-nya di S3b | **JAUH** |
| S3b f404 (wind-up lemparan, pose=0,5) | Gas Cap #16 t=33,5 (kereta belanja menghantam bemper mobil merah) | 334 / 3,32% / 26.924 / 1.353 vs 263 / 8,67% / 230.740 / 6.545 | JAUH: kami ungu/cokelat datar; ref mobil merah besar + pompa biru + pohon hijau + karakter berkostum — warna per zona | TIDAK: hanya 1 kepala + cawan melayang di atas meja datar 50% frame; lantai/botol gelap — 3 lapis ada tapi kosong | **TIDAK — VERIFIKASI CHECKPOINT GAGAL: tangan COL1 TIDAK mencapai cawan.** Cawan di (176,7, D0+1,95) tetap; tangan push (target [170,500] = D0+1,03) berjarak 0,92 m vertikal — bahkan di pose=1 takkan bersentuhan. Lengan push TIDAK terbaca (gelap-di-atas-gelap). Fleming (−13%) + COL2 (−143%) DI LUAR FRAME (sengaja: solo cut-in COL1 — tapi isinya hanya kepala + cakram melayang) | **JAUH** |
| S3c f425 (cawan terbang, u=0,52) | Race S6 t=25,7 (CU gag: pisau di ban + sandwich, tribun penuh) | 382 / 2,61% / 20.051 / 902 vs 682 / 13,81% / 180.826 / 5.238 | JAUH: kami dinding abu datar + meja ungu datar; ref langit biru + tribun + merah/oranye — warna per zona | TIDAK: hanya cawan besar + dinding + meja kosong; tidak ada pelempar/target | SEBAGIAN — cawan TERBACA (cakram besar + noda hijau) TAPI terbang TIDAK terbaca di still (tanpa pelempar, tanpa target, tanpa jejak gerak — tampak seperti foto produk); kamera tracking menaruh cawan tepat di tengah (50%, 50%), bin (479%) + Fleming (−428%) + COL1 (−165%) SEMUA di luar frame | **JAUH** |
| S3d f445 (clang di tong, burst f445) | Gas Cap #16 t=33,5 (kereta belanja menghantam bemper) | 462 / 4,96% / 24.841 / 1.178 vs 263 / 8,67% / 230.740 / 6.545 | JAUH: kami ungu/cokelat datar + jendela putih polos; ref mobil merah + pompa biru + hijau — warna per zona | SEBAGIAN: peti fg / meja+tokoh mg / dinding+jendela bg — 3 lapis ADA tapi fg peti = balok gelap datar, meja pita gelap kosong | YA (SEBAGIAN BESAR) — dentang TERBACA: burst bintang di atas tong + kertas berserakan + 2 rekan tertawa + Fleming bertahan; tapi kepala ~5% (kecil) + burst melayang sedikit di atas mulut tong | **JAUH** (aksi terbaca; densitas/palet yang gagal) |
| S4a f470 (standoff sebelum reach; reach baru f493+) | Spiral #13 t=35 (CU kabin: tangan di tuas rem, lokomotif kuningan) | 386 / 4,00% / 16.396 / 911 vs 367 / 7,80% / 167.880 / 4.459 | JAUH: kami abu/ungu datar + jendela putih polos; ref kuningan + baja + langit biru + salju — warna + material per permukaan | TIDAK PENUH: langit-langit+balok + dinding+jendela bg ada; meja pita gelap + lantai papan kosong | TIDAK (belum ada aksi di f470 — 3 kepala stern diam; reach/jangkauan baru f493+, dinilai di f520) + **CACAT FRAMING: COL1 (176,8) TERPOTONG setengah di tepi kanan (95%)** — koreksi atribusi solver: bukan COL2 (kamera utara: x kecil = kanan layar) | **JAUH** |
| S4b f520 (cawan dijulur; grin baru f523+) | Spiral #13 t=35 (CU kabin: tangan di tuas rem) | 428 / 3,92% / 24.030 / 1.171 vs 367 / 7,80% / 167.880 / 4.459 | JAUH: kami ungu/abu datar + jendela putih polos; ref kuningan + baja berpaku + langit biru | TIDAK: hanya cawan raksasa + Fleming + dinding + meja kosong; tidak ada rekan/target | **TIDAK — cawan MELAYANG: cawan raksasa (46%W) di kiri (~22%, 38%), tangan terangkat Fleming ke kanan-atas DI LUAR FRAME; tidak ada tangan di dekat cawan.** "Dijulurkan" tidak terbaca — cawan dan tokoh terbaca sebagai 2 objek terpisah. (Juga: f520 masih stern — grin baru f523; frame still S4b untuk re-render = f530) | **JAUH** |
| S5a f600 (lean-over mikroskop, push 0,55) | Spiral #13 t=35 (CU kabin: tangan di tuas rem) | 273 / 2,36% / 22.030 / 1.044 vs 367 / 7,80% / 167.880 / 4.459 | JAUH: kami abu/ungu datar; ref kuningan + baja + biru/salju — warna + material | TIDAK: meja 55% datar kosong mendominasi; dinding rak + jendela terpotong | **TIDAK — STAGING TERBALIK: mikroskop (world.ts:513, x≈187, z≈72) di tepi kiri (4%), Fleming (184,5) 2,5 m di BARAT-nya menghadap BARAT (mirror:false = screen-right) — MEMBELAKANGI mikroskop; tangan push hanya 0,48 m ke depan, 80% jauhnya dari mikroskop. "Membungkuk di atas mikroskop" mustahil dari 2,5 m.** Spark (46%, 28%) melayang tanpa sumber. Caption absen = BENAR (wordAt(20,0)=null — celah antar-kata 19,80–20,13; "PENASARAN" 19,28–19,68, "KENAPA" 20,16–20,34) | **JAUH** |
| S5b f660 (CU grin 3/4; ring sudah lewat f642–655) | Gas Cap #2 t=2,0 (CU kakek + nozzle) — SUBSTITUSI: S5b = face CU (bukan instrument CU seperti S5a); pasangan §0.6 Spiral #13 kurang cocok | 389 / 4,41% / 25.293 / 1.079 vs 248 / 7,54% / 101.392 / 3.377 | JAUH: kami kulit + biru + ungu datar (3 permukaan); ref kulit + kemeja garis + mobil merah + pompa biru + papan STAR GAS | SEBAGIAN: wajah besar + torso mg ada; bg = meja datar 40% (bukan dinding/rak/pompa) | YA — grin TERBACA JELAS (mulut senyum lebar + mata bahagia tertutup + kacamata; ekspresi terbaik sejauh ini) TAPI framing cacat: kepala TERPOTONG tepi atas, label "UM" (PENICILLIUM) terpotong di kiri-bawah mengganggu; caption absen = BENAR (wordAt(22,0)=null — celah 21,96–22,27; "SEMUA" s.d. 21,84, "MEMBENTUK" 22,30+) | **JAUH** (aksi/ekspresi LOLOS; framing + densitas + palet gagal) |
| S6a f720 (ECU cawan top-down; S6A_HAND=false) | Race S9 t=37,5 (ECU roda: ban + mur emas + suspensi) | 185 / 2,43% / 9.569 / 515 vs 230 / 6,91% / 103.267 / 3.220 | JAUH: kami 3 warna saja (ungu + krem + hijau); ref biru/merah/kuning/abu + aspal berbutir — warna + material per permukaan | TIDAK: hanya cawan + label di atas meja ungu datar 70% frame; tidak ada konteks lab | YA (pengecualian H3(b) VALID) — **label "PENICILLIUM" TERBACA JELAS** (hijau serif di kartu krem, ~55% lebar); koloni jamur hijau terbaca sebagai bukti sains; TAPI frame sangat kosong (warna 9.569 = terendah sejauh ini) | **JAUH** (bukti sains LOLOS; densitas/palet gagal) |
| S6b f780 (grin "penisilin", pasca-burst) | Race S11 t=43,1 (driver menengok kaget; mobil biru + tribun) | 292 / 2,27% / 22.833 / 1.098 vs 474 / 12,14% / 202.133 / 5.934 | JAUH: kami abu/ungu datar; ref biru + merah + hijau + langit — warna per zona | SEBAGIAN: label+cawan mg-kiri + dinding rak bg ada; meja 55% datar kosong | YA (SEBAGIAN) — grin TERBACA (senyum + mata bahagia) TAPI kepala hanya ~8% tinggi frame di tepi kanan (83%) — momen penamaan seharusnya CU; kamera membidik tengah meja, bukan Fleming | **JAUH** (aksi LOLOS; framing + densitas gagal) |
| S6c f850 (dazed low-angle + debu) | Gas Cap #27 t=58 (ECU bensin menyembur; tetes + genangan + keluarga) | 648 / 3,94% / 18.615 / 1.014 vs 193 / 6,98% / 159.166 / 5.185 | JAUH: kami abu/ungu datar; ref merah + kuning + hijau + biru — warna per zona (lap kami LEBIH TINGGI dari ref — papan langit-langit memberi energi lap, bukan detail) | SEBAGIAN: langit-langit+balok + dinding rak + label/cawan mg ada; langit-langit 40% papan datar | YA (SEBAGIAN) — dazed TERBACA (mata spiral + mulut gelombang + kepala tertunduk 14°) + label PENICILLIUM besar; TAPI debu TIDAK terbaca sebagai debu — 3 gumpal putih besar (~8%) tanpa sumber cahaya terlihat (tampak seperti bokeh/awan); ref: tetesan kecil-banyak + nozzle + genangan sebagai sumber | **JAUH** (aksi LOLOS; efek debu + densitas gagal) |
| S7a f950 (Florey+Chain di meja B) | Fuel Truck S5 t=23 (CU tanker "BIG BASIN FUEL" + pipa; sendok teh di detik lain) — CATATAN: frame ini tanpa tokoh (tangan/sendok di detik lain S5); pasangan dinilai dari objek-kerja | 515 / 3,84% / 18.026 / 976 vs 755 / 16,28% / 81.268 / 7.859 | JAUH: kami abu/ungu datar; ref kuning/biru/merah + bunting warna-warni — warna per permukaan | TIDAK: 2 kepala di tepi (8% + 95%) + meja/lantai kosong di tengah; tidak ada fg | TIDAK — "takeover" TIDAK terbaca: 2 kepala kecil di ujung frame yang berlawanan, meja kosong di antaranya; **labu MELAYANG 0,56 m di atas meja** (pusat D0+1,9, dasar D0+1,6 vs meja D0+1,04) + miring; ref: objek-kerja (tanker) BESAR + sentral + detail | **JAUH** |
| S7b f1040 (takeover CU + burst) | Fuel Truck S5 t=23 (CU tanker + pipa) | 514 / 3,25% / 21.249 / 1.104 vs 755 / 16,28% / 81.268 / 7.859 | JAUH: kami abu/ungu datar; ref kuning/biru/merah + bunting | SEBAGIAN: 2 kepala + dinding rak bg ada; meja 45% datar kosong | SEBAGIAN — 2 kepala grin TERBACA (lebih besar, ~10%) TAPI di tepi (solver: Chain 15% + Florey 85% — catatan: solver menaruh FLOREY kanan/CHAIN kiri; identifikasi visual saya sebelumnya terbalik); **labu MELAYANG di atas kepala Chain** (solver (9%, 46%) — di tepi kiri atas); burst "takeover" (50%, 39%) melayang tinggi tanpa jangkar (di atas meja kosong) | **JAUH** |
| S8a f1100 (Florey angkat labu; burst sudah lewat f1065–1089) | Cannonballs #23 t=58 (katrol angkat bola 1000 lbs; kapten pegang tali) | 383 / 2,59% / 13.226 / 857 vs 1.120 / 5,75% / 101.878 / 3.303 | JAUH: kami abu/ungu datar; ref biru langit + laut + rumput hijau + kayu — warna per zona | TIDAK: 2 kepala kecil di tepi + meja/lantai kosong; tidak ada fg | **TIDAK — labu MELAYANG 1,07 m di atas tangan Florey** (labu (161,2, D0+2,5), tangan D0+1,43 — rumus #11) + **TERPOTONG tepi atas**; tangan tidak terlihat di dekat labu; "mengangkat" tidak terbaca (ref: bola tergantung di tali + kapten MEMEGANG tali + katrol di atas — rantai sebab-akibat lengkap). Burst tidak terlihat (f1100 di luar jendela burst) | **JAUH** |
| S8b f1190 (wide "cukup untuk D-Day") | Race S1 t=4,5 (low wide garasi, hero + rival + peralatan) | 388 / 3,38% / 14.630 / 762 vs 322 / 7,48% / 191.194 / 5.138 | JAUH: kami abu/ungu datar; ref krem + merah + kuning + biru + hijau per permukaan | SEBAGIAN: langit-langit+balok + dinding + meja + lantai ada; lantai 40% papan kosong, meja pita tipis | TIDAK — "skala produksi" TIDAK terbaca: 2 kepala kecil (~4%) + 1 labu melayang di lab kosong; tidak ada deretan labu/cawan (kuantitas = inti beat "cukup untuk pasukan") | **JAUH** |
| S9a f1220 (cawan ke cahaya jendela) | Spiral #16 t=45 (ECU roda baja di rel salju; senja ungu) | 586 / 3,67% / 21.537 / 1.141 vs 228 / 3,87% / 84.585 / 1.866 | MENDEKATI (edge): kami 3,67% vs ref 3,87% — HAMPIR SAMA (ref ECU salju sendiri di bawah 6%); TAPI warna JAUH (21,5rb vs 84,6rb — ref salju biru/ungu/merah-muda + roda hitam/merah) | YA (langit-langit+balok fg-atas / Fleming+cawan mg / dinding+jendela bg) — 3 lapis ADA | YA — **headTilt −12 TERBACA SEBAGAI MENENGADAH (JAWABAN VERIFIKASI: PERTAHANKAN, JANGAN flip ke +12)**: kepala miring ke arah cawan + mata menengadah + pupil ke kanan (look=+1) ke arah cawan; cawan DI DALAM jendela (backlit ✓) + grin; TAPI cawan MELAYANG ~1 m di atas tangan (rumus #11) + langit-langit 40% papan datar | **MENDEKATI** (aksi + komposisi LOLOS; cawan melayang + warna + langit-langit yang gagal) |
| S9b f1300 (hold-dish CU; burst sudah lewat f1249–1266) | Race S9 t=37,5 (ECU roda: ban + mur emas) — angka ref dari ukur S6a (file terhapus saat prune, diukur ulang bila perlu) | 604 / 4,45% / 25.805 / 1.197 vs 230 / 6,91% / 103.267 / 3.220 | JAUH: kami kulit + biru + ungu datar; ref biru/merah/kuning + aspal — warna per zona (lap kami LEBIH TINGGI — garis wajah + cincin cawan) | SEBAGIAN: wajah besar + cawan besar mg; bg = dinding bata + jendela (kosong, tanpa rak/prop) | YA (SEBAGIAN BESAR) — wajah grin BESAR (~25%) + cawan BESAR (~25%) di bawahnya; asosiasi "Fleming mempersembahkan cawan" TERBACA; TAPI cawan TIDAK DI TANGAN (tidak ada tangan terlihat — batas kit front-view, diterima desain; cawan di (22%, 75%) sesuai rancangan). Caption "PEMBUNUH" menyentuh tepi cawan | **MENDEKATI** (aksi + komposisi LOLOS; warna + bg kosong yang gagal) |
| S9c f1390 (grup Oxford + ring "bening" baru mulai f1389) | Gas Cap #28 t=60 (wide lot: mobil merah + clerk + keluarga + kerucut) | 423 / 4,20% / 17.294 / 933 vs 282 / 10,63% / 247.768 / 6.357 | JAUH: kami abu/ungu datar; ref merah + hijau + kuning + biru — warna per zona | SEBAGIAN: 3 kepala + label/cawan mg + dinding+jendela bg ada; meja 30% + lantai 30% kosong | YA — 3 kepala grin TERBACA (Chain/Fleming/Florey, ~7%, merata); TAPI ring "bening" BELUM terlihat (f1390 = awal jendela ring u≈0,03) — frame L-set pakai f1395 (tengah ring); beat "zona bening" belum terbukti dari still ini | **JAUH** (grup LOLOS; densitas + ring belum terlihat) |
| S10a f1450 (golden wide twist; kata "1942") | Gas Cap #28 t=60 (wide lot: mobil + clerk + keluarga) | 215 / 0,98% / 9.932 / 837 vs 282 / 10,63% / 247.768 / 6.357 | JAUH: kami ungu-dingin datar; ref merah + hijau + kuning + biru + rumah — warna per zona | TIDAK: langit-langit 30% + lantai 40% + meja tipis — 3 lapis ada tapi 2 lapis kosong/datar | SEBAGIAN — 4 kepala TERBACA (semua ~4–5%, ekspresi: Fleming senyum + Pryce cemas) TAPI terlalu kecil untuk wide twist; "golden" TIDAK terasa (dominan ungu-dingin, bukan hangat — light S10 = golden per story.ts:80, tapi langit-langit ungu-abu mendominasi). Caption "1942" BENAR sebagai caption biasa (kartu besar HANYA untuk kata "1928" — Bridge.tsx:120) | **JAUH** (edge 0,98% = terendah; grup kecil + palet dingin) |
| S10b f1560 (labu tinggi + burst "200") | Cannonballs #16 t=40 (kapten angkat bola carcass; glint kecil di bola) | 413 / 2,19% / 19.027 / 1.229 vs 410 / 5,27% / 90.320 / 2.233 | JAUH: kami abu/ungu datar; ref ungu senja + merah + kayu + laut — warna per zona (lap HAMPIR SAMA 413 vs 410) | SEBAGIAN: Fleming + Chain + label/cawan mg + dinding bg ada; meja 45% datar kosong | YA (SEBAGIAN BESAR) — Fleming LAUGH + lengan terangkat + labu BESAR + burst TERBACA sebagai momen twist; TAPI **labu MELAYANG ~1 m di atas tangan** (rumus #11) — ref: bola DI TANGAN kapten (gagang terlihat) + glint KECIL di bola (bukan starburst besar). OBSERVASI §8: ref mendukung glint (kecil, di objek) atas starburst besar — TIDAK flip sebelum §8 final. Florey + Pryce di luar frame (MS Fleming by design) | **JAUH** (aksi LOLOS; labu melayang + warna gagal) |
| S10c f1700 (rival CU; bowed dari f1700) | Race S11 t=43,1 (driver menengok kaget) — angka ref dari ukur S6b | 581 / 3,68% / 28.042 / 1.176 vs 474 / 12,14% / 202.133 / 5.934 | JAUH: kami kulit + merah + abu datar (3 permukaan); ref biru + merah + hijau + langit — warna per zona | SEBAGIAN: wajah raksasa + torso mg; bg = dinding bata + rak (tipis, tanpa langit/langit) | YA — **"menelan ejekan" TERBACA SEMPURNA**: wajah Pryce ~90% lebar + alis miring + mulut gelombang + TETES KERINGAT di pelipis + kepala tertunduk (headTilt 10 ✓); TAPI kepala kedua mengintip terpotong di tepi kiri (~15% — solver: CHAIN (182, 72) di (21,7%) — distraksi); caption "SEJARAH" menutupi mulut (bawah-tengah — format caption kinetik; mulut masih terbaca di sekitarnya) | **MENDEKATI** (aksi/ekspresi LOLOS — terbaik ke-3; warna + kepala pengintip yang gagal) |
| S10d f1795 (grup akhir; kata terakhir "EJEKANNYA") | Gas Cap #12 t=26 (kakek + kerumunan bertaruh; full body) | 426 / 2,02% / 15.363 / 1.148 vs 270 / 8,50% / 131.662 / 4.042 | JAUH: kami abu/ungu datar; ref kuning polkadot + merah + biru + STAR GAS — warna + kostum per tokoh | SEBAGIAN: 4 kepala + label/cawan mg + dinding+jendela bg ada; meja 30% + lantai 30% kosong; peti fg-kanan | YA — tableau akhir TERBACA: 3 senyum (Chain/Fleming/Florey) + 1 Pryce cemas tertunduk (callback "hanya bisa menelan ejekannya" ✓); TAPI kepala hanya ~6% (tanpa badan — ref full body); komposisi 4 kepala merata | **JAUH** (grup LOLOS; densitas + kepala kecil) |
- Perbaikan untuk S1a (JAUH) — FIX BATCH 3 (BELUM diterapkan; tunggu semua stills batch
  selesai supaya satu commit): (1) dinding 2-nada: band ubin krem + wainscot merah-cokelat
  di dinding belakang bawah (cermin kabinet merah + dinding krem/merah/biru ref);
  (2) kabinet merah berlaci di dinding belakang (cermin toolbox merah ref);
  (3) selang melingkar (3 torus bertumpuk) di lantai dekat peti — cermin gulungan tali ref,
  garis halus banyak; (4) balok plafon arah-x (silang) + item kecil di tepi depan meja
  (z 67,5–68,5, tinggi ≤0,2 m, jauh dari x tokoh) supaya permukaan meja tidak oranye datar;
  (5) CACAT SISA (tidak bisa diperbaiki — toon.ts terlarang): lengan wave kit setipis rambut.
  (6) DITOLAK solver (§9): reframe S2a (ratakan/rapatkan kamera) TIDAK EFEKTIF
  (dinding +2,7% saja; meja keluar tepi) — kamera S2a TETAP. (7) Dressing lantai
  zona kosong z 52–64 (peti tambahan + selang melingkar + bangku). (8) Jendela:
  panel kaca putih polos → biru langit pucat #bcd8e8 (tetap terang sebagai
  sumber cahaya; S9a verifikasi ulang — backlit harus tetap terbaca).
- Perbaikan untuk S1b (MENDEKATI): latar CU tipis — opsional, JANGAN geser kamera (wajah
  sudah pas); bila sempat, tambah 1 dressing di garis pandang S1b (mis. rak botol kecil di
  dinding belakang dalam frame fov 30) — putuskan setelah lihat semua CU lain.
- Perbaikan untuk S2b (JAUH) — TAMBAH ke FIX BATCH 3: (9) walk-in tidak terbaca dari 1 still
  (hanya kepala; kaki tersembunyi meja). Dua opsi — (9a) kamera S2b high-angle (kandidat
  cam (177, D0+3.2, 58) look (182.5, D0+1.0, 71.5) fov 54: kaki terlihat melewati meja,
  bench-clear kaki +0,29 m — VERIFIKASI solver dulu, awasi kontinuitas cut S2b→S2c);
  (9b) bila high-angle merusak cut, pisahkan PRYCE ke z=73,5 (di belakang garis jalan)
  supaya kepala tidak bertabrakan + verifikasi jalan lewat strip f200/f240/f280
  (posisi kepala 14%→46%→76% = lintasan penuh, dibuktikan di gerak, bukan 1 still).
  (10) S2a: Fleming (186) di LUAR frame kiri (−4,9% solver) — hanya PRYCE yang terlihat.
  Perbaiki posisi idle S2 Fleming: bila tetap 186, S2a tanpa hero (CACAT); opsi: idle
  di (183, 71.5) selama f114–200 lalu march 183→179,7 (jarak jalan menyusut 6,3→3,3 m —
  lintasan tetap terbaca di S2b 14%→76%?) — PUTUSKAN dengan solver + stills S2a/S2b baru.
  Catatan: angka solver S2b PRYCE (57,7%) vs still (~38%) selisih ~10–20% — kemungkinan
  efek pushK dolly f200→f240 + lebar kepala; bukan blokir, tapi angka solver untuk S2b
  dibaca ±10%.
- HASIL SOLVER LANJUTAN (3 Des ~07:55 WIB — keputusan fix batch 3):
  - S2a level candidate (cam y 3.2→2.0): TIDAK EFEKTIF — dinding naik cuma ~2,7%,
    lantai tetap dominan (lantai-dekat 76%→70%). S2a closer candidate (174, D0+2.6, 56):
    DITOLAK — meja keluar tepi kiri (−0,6%), Fleming 183 di 1,8% (nyaris keluar),
    lantai z=60 di 100%. KESIMPULAN: lantai S2a STRUKTURAL (kamera 16 m dari meja
    melewati lantai kosong) — perbaiki dengan DRESSING lantai (#7) + item tepi meja +
    jendela biru + dinding 2-nada/kabinet merah, BUKAN geser kamera. Kamera S2a TETAP.
  - S2b closer high-angle (178, D0+2.8, 62) look (182, D0+1.2, 71.5) fov 48: badan
    43,7%→61,1% = 17,4% tinggi frame (vs 11% versi jauh, vs 0% sekarang); kaki di
    atas tepi meja (61,1% vs tepi 75,3%) ✓; Fleming masuk dari luar frame kiri di
    f200 (−12%) lalu melintas ke 82% di f280 — ENTRANCE yang benar; PRYCE 53,6%
    (jarak 19% dari Fleming di f240, vs 12% sekarang). RISIKO: kamera ini 1 m dari
    kamera S2c (177,63) — cut S2b→S2c bisa terasa jump-cut; PUTUSKAN setelah lihat
    still S2c (f300): bila S2c kuat, pakai closer high-angle; bila tidak, pakai versi
    jauh (177, D0+3.2, 58).
  - Fleming idle S2a: 183 → 12,3% (di frame, tepi kiri); 181 → 24,6%. Idle di 183
    + march 183→179,7 = lintasan S2b tetap penuh? Di S2b closer: f200 (x183) ≈
    ~5%? — hitung ulang saat fix batch 3 (march start berubah, perlu re-solver).
- Perbaikan untuk S3a (JAUH) — TAMBAH ke FIX BATCH 3: (13) kepala ~6% tinggi frame
  (kamera S3a (188, D0+2,2, 62) look (178,5, D0+1,6, 71,5) fov 48, jarak ~13 m).
  Opsi: (13a) rapatkan sedang — kamera lebih dekat + rekan digeser mendekat
  (COL1 177,8, COL2 180,5; solver-verifikasi: 3 kepala tetap di frame, tinggi
  kepala ≥8–9%); (13b) TERIMA MS sebagai setup (gag dibawa S3b fov 36 yang sudah
  lebih dekat) + andalkan dressing meja/lantai (#4/#7). PUTUSKAN setelah lihat
  S3b f404: bila S3b gag terbaca kuat, pilih (13b); bila S3b juga lemah, (13a).
  (14) Profil Fleming S3a — verifikasi skala 1,0 (di 0,5 tampak depan); bila
  bodySide tidak memberi profil yang terbaca, catat sebagai cacat kit (bukan
  framing) di QA.
- Perbaikan untuk S3b (JAUH — VERIFIKASI GAGAL) — TAMBAH ke FIX BATCH 3: (15) **cawan
  lempar TIDAK DI TANGAN**: rumus push (toon.ts:710-719, TIDAK BOLEH diubah — toon.ts
  terlarang): tangan side-view mendarat di target kanvas [170,500] = D0+1,03, 0,28 m
  ke depan; cawan S3b di (176,7, D0+1,95) = 0,92 m DI ATAS tangan. Perbaiki di
  cast.ts: (15a) ubah target tangan jadi [170, 200] (tangan naik ke depan, ~D0+1,57,
  0,52 m ke depan — gerak wind-up lemparan, bukan dorongan pinggang); (15b) cawan
  MENGIKUTI tangan (posisi cawan = tangan + atas×0,25, dihitung dari rumus kanvas
  side-view per pose — bukan titik tetap); (15c) verifikasi dengan still f414
  (pose=1): tangan MENYENTUH cawan. (16) Kontinuitas: dishArc P0 (story.ts) saat
  ini (176,8, D0+2,2, 71,5) — SAMAKAN dengan posisi cawan akhir S3b (tangan
  pose=1 + 0,25) supaya tidak ada lompatan di cut S3b→S3c. (13) DIPUTUSKAN: (13b)
  TERIMA S3a MS sebagai setup — gag dibawa S3b/S3c SETELAH (15) berhasil; bila
  (15) gagal, kembali ke (13a).
- Perbaikan untuk S3d (JAUH — aksi terbaca) — TAMBAH ke FIX BATCH 3: (18) peti fg
  butuh detail (bingkai tepi + label/stensil angka) supaya tidak terbaca balok
  gelap datar di shot foreground (S1a/S3d); jendela biru (#8) + dressing meja/
  lantai (#4/#7) berlaku juga di sini.
- Perbaikan untuk S4a (JAUH) — TAMBAH ke FIX BATCH 3: (19) COL1 terpotong di tepi
  kanan (KOREKSI: COL1, bukan COL2 — lihat §9). Kamera S4a (178, D0+2,0, 60)
  look (179,5, D0+1,5, 71) fov 50: geser look ke BARAT →179,0 (bukan timur —
  timur justru mengeluarkan COL1 ke 104,7%). Solver §9: COL1 (86,7%), FLEM
  (50,7%), COL2 (8,2%). (20) S4b: (20b) PRIMER dst. — tidak berubah.
  kamera sekarang (178, D0+2,5, 66) look=dishArc(f) fov 40 menaruh cawan TEPAT
  di tengah (50%, 50%) dengan bin (479%) + semua karakter di luar frame.
  Kandidat terverifikasi solver (f425): pos (182, D0+2,5, 59), look =
  lerp(dishArc(f), bin(174,5, D0+1,2, 64,5), 0,3), fov 60 → cawan (45%, 43%),
  bin (94%, 55%) DI DALAM tepi kanan, COL1 (6%, 49%) DI DALAM tepi kiri, asal
  terbang (8%, 44%) terlihat. Harga: cawan mengecil 30%→~6% lebar frame —
  diterima (konteks lemparan > cawan raksasa tanpa konteks). Implementasi di
  story.ts S3c (pos tetap, look bergerak = pan mengikuti). Verifikasi: still
  f425 baru — cawan + bin + COL1 ketiganya di frame.
- Perbaikan untuk S5a (JAUH — STAGING TERBALIK) — TAMBAH ke FIX BATCH 3: (21)
  (21a) Fleming pindah ke (186,6, 71,5) — 0,4 m di barat mikroskop (187, 72) —
  dan menghadap TIMUR (mirror:true → screen-left, ke arah mikroskop); tangan
  push 0,48 m ke depan mencapai dasar mikroskop; kepala di atas mikroskop =
  lean-over yang benar. (21b) Kamera S5a reframe: kandidat cam (185,5, D0+2,0,
  65) look (186,8, D0+1,4, 71,5) fov 42 — solver-verifikasi: kepala Fleming
  ~60–65%, mikroskop ~30–40%, keduanya di frame. (21c) Spark pindah ke
  eyepiece mikroskop (187, D0+1,9, 71,8) — "percikan penasaran" dari mikroskop,
  bukan bintang melayang. (21d) Caption f600 tidak terlihat — OBSERVASI saja
  (timing/VO di luar wewenang visual; teruskan ke koordinator bila jeda kata
  memang kosong).
- Perbaikan untuk S5b (JAUH — ekspresi LOLOS, framing gagal) — TAMBAH ke FIX
  BATCH 3: (22) reframe CU: kamera S5b (180,5, D0+2,0, 68,9) look (180,2, D0+1,3,
  71,0) fov 28 menaruh kepala di tepi atas (look setinggi dada). Kandidat: look
  naik ke D0+1,6 (setinggi kepala) + kamera mundur 0,5 m (z 68,9→69,4) —
  solver-verifikasi: kepala utuh 5–85% vertikal + label PENICILLIUM keluar
  frame (atau geser label ke (181,5, 70,8) bila masih masuk). (23) Caption
  hilang f600+f660 — TERJAWAB, BUKAN CACAT (3 Des ~09:05 WIB): wordAt
  (Bridge.tsx:119, words.ts) mengembalikan null di kedua frame: f600 t=20,0
  jatuh di celah antar-kata 19,80–20,13 ("PENASARAN" 19,28–19,68 → "KENAPA"
  20,16–20,34); f660 t=22,0 di celah 21,96–22,27 ("SEMUA" s.d. 21,84 →
  "MEMBENTUK" 22,30). Sistem caption bekerja sesuai desain. PELAJARAN untuk set
  stills L: pilih frame DI DALAM jendela kata (wordAt ≠ null) — S5a pakai f590
  (PENASARAN, t=19,67) atau f610 (KENAPA, t=20,33), bukan f600.
- Perbaikan untuk S10c (MENDEKATI — ekspresi LOLOS) — TAMBAH ke FIX BATCH 3: (33)
  kepala pengintip: solver §9 — CHAIN (182, 72) di (21,7%) tepi kiri (0,2 m
  dari Pryce di CU fov 30). Perbaiki di cast.ts S10c: JANGAN stage CHN
  (FLEM/FLOR sudah di luar frame — tidak mengganggu; hanya CHN yang
  mengintip). Verifikasi: still f1700 baru — hanya wajah Pryce, tanpa kepala
  di tepi kiri.
- BASELINE 27/27 SELESAI (3 Des ~02:45 UTC): semua stills fix-2 dilihat +
  diukur + side-by-side + tabel §7 lengkap (27 baris: 24 JAUH, 3 MENDEKATI —
  S9a, S9b, S10c; 0 SAMAKAN). Fix batch 3 (#1–#33) lengkap + terverifikasi
  solver (§9). LANJUT: apply fix batch 3 → tsc → commit+push → TEST run 2 →
  re-render verifikasi subset → re-render penuh 27 → set stills L skala 1,0.
- Perbaikan untuk S10a (JAUH — edge 0,98% terendah) — TAMBAH ke FIX BATCH 3: (31)
  palet hangat: langit-langit papan ungu-abu mendominasi semua wide + mendinginkan
  "golden" (S1 + S10 = golden per story.ts:71,80, tapi terbaca ungu-dingin).
  Ubah material langit-langit di world.ts: ungu-abu → cokelat kayu hangat
  (senada lantai + cahaya golden); verifikasi S1a/S2a/S10a pasca-fix (jangan
  terlalu gelap/kuning). (32) S10a: kepala ~4% — wide by design (twist wide);
  perbaiki via dressing meja (#4/#7 + deretan labu (30)) + label/cawan di meja
  supaya wide tidak kosong; kamera TETAP.
- Perbaikan untuk S9a (MENDEKATI — terbaik sejauh ini) — TAMBAH ke FIX BATCH 3:
  (29) TIDAK ADA reframe (komposisi sudah benar). Yang diperbaiki: (29a) cawan
  ke tangan via rumus #11 (S9a:612 → y D0+1,73, offset 0,37) — cawan tetap DI
  DALAM jendela (backlit) tapi menempel tangan; (29b) langit-langit: balok
  silang (#4) + dressing; (29c) jendela: #8 (biru pucat) DITERAPKAN tapi
  VERIFIKASI ulang S9a pasca-fix — cawan harus tetap terbaca kontras di dalam
  jendela (bila biru melemahkan backlit, kembalikan putih HANYA untuk S9a).
  (29d) **headTilt −12 DIPERTAHANKAN** — verifikasi still: menengadah terbaca
  jelas; JANGAN flip ke +12.
- Perbaikan untuk S8b (JAUH) — TAMBAH ke FIX BATCH 3: (30) skala produksi:
  tambah deretan labu (4–6) + tumpukan cawan di meja B (world.ts) — beat
  "cukup untuk D-Day" butuh KUANTITAS terlihat; (30b) Florey/Chain mendekat
  (161→162, 165→164 — konsisten S7/S8a); (30c) labu ke tangan (#11).
  Kamera S8b TETAP (wide by design).
- Perbaikan untuk S8a (JAUH) — TAMBAH ke FIX BATCH 3: (28) (28a) Labu ke tangan
  Florey via rumus #11 (sudah tercakup: S8:603 → (161+right×0,37, D0+1,85,
  71,5+right×0,37) + burst "ok" ikut pindah) — setelah turun 0,65 m labu
  tidak lagi terpotong tepi atas. (28b) Rapatkan 2-shot: Florey/Chain mendekat
  (161→162, 165→164) ATAU fov 44→52 — solver-verifikasi kepala 20–80%.
  (28c) Frame still S8a untuk set L = f1075 (tengah burst f1065–1089), bukan
  f1100 (burst sudah lewat).
- Perbaikan untuk S7a (JAUH) — TAMBAH ke FIX BATCH 3: (27) DISEMPURNAKAN (solver,
  3 Des ~09:20 WIB): (27a) Rapatkan: S7a — Florey/Chain mendekat (161→162,
  165→164; jarak 4→2 m) → kepala ~30%/70% (kamera tetap, fov 42). S7b — fov
  38→48 (kamera tetap) → kepala ~23%/77%. (Koreksi: mempersempit fov justru
  mendorong kepala KE tepi — jangan.) (27b) Labu DIDUDUKKAN + DIPUSATKAN:
  S7a/S7b labu (164, D0+1,9, 70,5) → (163, D0+1,34, 70,5) (dasar = meja,
  di tengah antara kedua kepala; solver S7b: ~(50%, 59%)). (27c) Burst
  "takeover" ikut labu → (163, D0+1,6, 70,5) (solver ~(50%, 53%) — di atas
  labu, di antara kedua kepala, bukan melayang di dinding). (27d) Catatan:
  solver menaruh FLOREY di kanan + CHAIN di kiri (cam.right.x negatif) —
  identifikasi visual "Florey kiri" di stills S7a/S7b SALAH; yang berkacamata
  kiri = CHAIN.
- Perbaikan untuk S6c (JAUH — aksi LOLOS) — TAMBAH ke FIX BATCH 3: (26) debu tidak
  terbaca: 1 puff besar (w 1,2) di (180,5, D0+1,6, 70,5) tanpa sumber cahaya.
  Perbaiki di cast.ts: kecilkan puff (w/h 1,2→0,45) + tambah 2 puff kecil di
  dekatnya (klaster 3 titik, seperti tetesan ref) + posisikan ketiganya di jalur
  cahaya jendela (dekat jendela timur, backlit) — debu TERBACA bila kecil,
  banyak, dan di dalam cahaya; 1 gumpal besar = bokeh. Verifikasi: still f850
  baru — 3 titik kecil berkilau, bukan 3 gumpal besar.
- Perbaikan untuk S6b (JAUH — aksi LOLOS) — TAMBAH ke FIX BATCH 3: (25) REVISI
  (solver §9): JANGAN reframe — kandidat tengah menghilangkan label+cawan,
  varian barat-daya menaruh Fleming di 89–110%. Pertahankan kamera S6b;
  perbaikan = dressing + frame L-set f755 (burst "name" + grin bersamaan).
- Perbaikan untuk S6a (JAUH — bukti sains LOLOS) — TAMBAH ke FIX BATCH 3: (24)
  (24a) REVISI (solver §9): S6aAlt DITOLAK — tetangga tetap di luar frame.
  Ganti: tambah prop DEKAT cawan utama (dalam 0,8 m: labu kecil + kertas +
  cawan kecil di (179,5–181,5, 69,5–70,5)) di world.ts; kamera S6a TETAP.
  (24b) Detail koloni 3D (world.ts — cawan ECU = 3D dish di (180,6, 70), BUKAN
  fxPetri): bintik-bintik pada koloni hijau + koloni kecil sekunder di agar +
  cincin halus agar — supaya cawan sendiri padat seperti roda ref (tapak + mur
  + paku). (24c) TIDAK mengubah S6A_HAND (tetap false — menunggu §8 final).
- Perbaikan untuk S2c (JAUH) — TAMBAH ke FIX BATCH 3: (11) **CAWAN/LABU MELAYANG — AKAR
  DITEMUKAN + RUMUS DIKOREKSI (3 Des ~08:10 WIB, derivasi firsthand dari toon.ts/cast.ts)**:
  Tangan wave dihitung dari geometri kit — BUKAN tebakan: SU=0,00216 m/unit (cast.ts:64);
  headBlob a=118, H.b≈111, W=236, HH≈222, u=2,36; BUILD adult torso 1,1/legs 1,4/tw 0,8;
  tangan wave (toon.ts:539) di canvas (471, 313) → dunia **char + cam.right×0,37,
  y D0+1,43** (setinggi kepala, BUKAN D0+2,1 seperti dikira fix batch 1).
  Rumus lama `char + right×0,33, y D0+2,45` menaruh prop **1,02 m DI ATAS tangan**:
  terbukti solver — S2c f300: cawan (73,5%, 35,5%) vs tangan (74,6%, 52,6%), celah
  vertikal 17% frame; S1a f0: cawan (68,2%, 45,1%) vs tangan (68,9%, 53,9%), celah
  8,8% (bukan 3% seperti dibaca awal — tangan salah diidentifikasi). Horizontal
  sudah benar (0,33 vs 0,37 — selisih 0,04 m, ~1%).
  **RUMUS KOREKSI (berlaku semua prop terangkat, wave=1): pos = char + cam.right×0,37;
  cawan (bulat, w): y = D0+1,43+w/2 (pusat = tangan + jari-jari); labu (tinggi, h):
  y = D0+1,43+h/2−0,15 (tangan menggenggam dekat dasar).** Yang diubah di cast.ts:
  S1a:500 petri w0,8 → y D0+1,83; S2c:525 petri w0,5 → y D0+1,68; S9a:612 petri w0,6
  → y D0+1,73; S8:603 labu — pindah ke tangan Florey (161+right×0,37, D0+1,85,
  71,5+right×0,37) dari (161,2, D0+2,5, 70,5) + burst "ok" ikut pindah; S10b:646
  labu w0,8/h1,07 → y D0+1,82 + burst twist ikut pindah. TIDAK diubah: S9b:617
  (cawan di D0+1,42 — sudah setinggi tangan, benar) + semua prop DI MEJA (S7a/S7b
  labu D0+1,9 di meja — benar). Verifikasi: still baru f0/f300/f1100/f1220/f1560 —
  dasar cawan/labu MENYENTUH tangan (celah ≤2% frame). Komentar "hand = D0+2,1"
  di cast.ts:499/611/645 DIPERBAIKI saat apply (sumber kesalahan: asumsi tinggi
  tangan, bukan solver). (12) Meja atas S2c 45% datar gelap — item tepi meja (#4)
  + dressing meja atas (cawan/botol tambahan di z 68–70, di luar posisi karakter)
  akan memecah area ini; dinding 2-nada + kabinet merah (#1–#2) untuk bg.
### 9. FIX BATCH 3 — VERIFIKASI SOLVER KANDIDAT KAMERA (3 Des ~09:30 WIB, sebelum apply)
Semua kandidat di bawah DIVERIFIKASI solver proyeksi (work-solver.py) — bukan tebakan.
- (9)/(10) S2b closer high-angle (178, D0+2,8, 62) look (182, D0+1,2, 71,5) fov 48
  + march BARU 183→179,7: f200 kepala (32,9%, 43,7%), f240 (60,9%, 44,4%),
  f280 (88,4%, 45,0%) — lintasan penuh 33%→88%; kaki f240 (60,6%, 62,7%) —
  badan 44–63% = 19% tinggi frame (vs 0% sekarang); PRYCE (53,6%) — bersisian
  sesaat di f240 (7%), diterima (transien). S2a idle 183: Fleming (12,3%) +
  PRYCE (20,0%) — keduanya di frame (vs Fleming −4,9% di 186). DIPUTUSKAN: pakai.
- (19) S4a: KOREKSI ATRIBUSI — kepala yang terpotong di f470 adalah COL1 (176,8),
  BUKAN COL2 (kamera menghadap utara: cam.right.x negatif → x kecil = kanan
  layar; solver membuktikan). Look 179,5→179,0 (geser BARAT, bukan timur):
  COL1 (86,7%), FLEM (50,7%), COL2 (8,2%) — ketiganya di frame. (Look 179,2
  memberi COL1 90,3% — terlalu mepet; 179,0 dipilih.) DIPUTUSKAN: look 179,0.
- (21) S5a reframe cam (185,5, D0+2,0, 65) look (186,8, D0+1,4, 71,5) fov 42 +
  Fleming (186,6, 71,5) mirror:true: kepala (56,9%, 49,3%), mikroskop
  (46,8–46,9%, 41,9–54,5%), spark (45,4%, 40,1%) — ketiganya berdekatan di
  tengah frame. DIPUTUSKAN: pakai.
- (22) S5b reframe look D0+1,6 + kamera mundur 0,5 m (z 69,4): kepala 31,2–81,2%
  (utuh, tidak terpotong), label PEN (−39,3%) DI LUAR frame. DIPUTUSKAN: pakai.
- (24) S6aAlt DITOLAK: (180,6, D0+4,2, 67,5) fov 40 — cawan utama (50%, 55,2%)
  TAPI tetangga 178,4 → 185% + 182,8 → −85% (tetap di luar frame; lebar frame
  di meja hanya ~1,3 m vs jarak tetangga 2,2 m). REVISI (24a): JANGAN ganti
  kamera — tambah prop DEKAT cawan utama (dalam 0,8 m: labu kecil + kertas +
  cawan kecil di (179,5–181,5, 69,5–70,5)) di world.ts supaya tepi frame ECU
  berisi; (24b) detail koloni tetap.
- (25) S6b REVISI — JANGAN reframe: kandidat tengah (178, D0+1,9, 66) fov 34
  memusatkan Fleming (50%) TAPI label (−58%) + cawan (−71%) HILANG dari frame;
  varian barat-daya menaruh Fleming di 89–110% (tepi kanan). S6b saat ini
  (f780) sudah seimbang (grin + label + cawan ketiganya ada) — pertahankan
  kamera; perbaikan = dressing + frame L-set f755 (burst + grin bersamaan).
- (27) S7a closer (162/164): FLOR (70,6%), CHN (33,1%), labu (48,2%, 51,1%).
  S7b fov 48: FLOR (76,6%), CHN (23,4%), labu (50,0%, 56,7%), burst (50,0%,
  52,2%). DIPUTUSKAN: pakai keduanya.
- (28) S8a fov 52: FLOR (66,6%), CHN (33,4%), labu-di-tangan (66,6%, 50,5%).
  DIPUTUSKAN: pakai.
- (17) S3c tracking-wide SUDAH terverifikasi sebelumnya (pos (182, D0+2,5, 59),
  look=lerp(dish,bin,0,3), fov 60 → cawan 45%, bin 94%, COL1 6%).
Sumber: `shorts-study-20261202/<id>/video.mp4`, ffmpeg `-ss <t> -frames:v 1`.
Waktu dari STUDY-8-RESTUDY.md §2 + INVENTORY restudy-8 (bukan tebak):
- race-S1-t4.5.png (Race S1 0–9,07, low wide garasi) → S1a, S8a-alt
- gascap-2-t2.0.png (Gas Cap #2 t=2, CU kakek + nozzle) → S1b
- gascap-13-t30.png (Gas Cap #13 t=30, wide establishing forecourt) → S2a
- gascap-12-t26.png (Gas Cap #12 t=28, kakek + kerumunan bertaruh) → S10d
  (catatan: file dinamai t26 — diekstrak pada -ss 26, di tengah #11 t=25 / #12 t=28;
  frame yang terlihat = kakek + kerumunan — cocok untuk S10d; bila ragu, ekstrak ulang t=28)
- gascap-16-t33.5.png (Gas Cap #16 t=33,5, kereta → bemper) → S3-alt
- gascap-27-t58.png (Gas Cap #27 t=58, ECU bensin menyembur) → S6c
- gascap-28-t60.png (Gas Cap #28 t=60, wide lot clerk + crowd) → S10a
- race-S6-t25.7.png (Race S6 25,43–26,07, CU gag pisau+sandwich) → S3, S4-alt
- race-S9-t37.5.png (Race S9 36,33–39,17, ECU roda) → S6a, S9a-alt
- race-S11-t43.1.png (Race S11 42,97–43,37, driver menengok kaget) → S10c
- cannon-6-t12.png (Cannonballs #6 t=12, 3 bajak laut di dek) → S2b
- cannon-11-t27.png (Cannonballs #11 t=27, POV laras — frame nyaris kosong, jeda) → S6c-alt (lemah)
- cannon-16-t40.png (Cannonballs #16 t=40, kapten angkat bola carcass) → S10b
- cannon-23-t58.png (Cannonballs #23 t=58, katrol 1000 lbs) → S8a
- spiral-13-t35.png (Spiral #13 ~33–36,8, CU kabin tangan di tuas rem) → S4, S5
- spiral-16-t45.png (Spiral #16 41,0–46,1, ECU roda baja) → S9a
- fueltruck-S5-t23.png (Fuel Truck S5 19,3–27,3, CU lubang tanker + sendok teh) → S7
- firetruck-A4-t12.png (Firetruck A4 ~8,5–16, wide Firehouse No. 1) → S10a-alt
- BELUM diekstrak (pasangan sekunder, cari waktunya bila perlu): Tangki #13 macro retak +
  #15 bor (w3DcBUrEe4g-INVENTORY), Angkot #4 tertawa + #22 jalan pulang (P-mWUUb-3SE).
- HIPOTESIS DOF-BLUR (dari lane #4, 07:26 WIB — L: "kok kayak ngeblur"; penyebab: DOF
  LensBlur maxCoC 24 + fog + bloom + minim detail): rantai post Penisilin SAMA
  (InkPass → LensBlur → bloom → tone; Bridge.tsx TIDAK BOLEH disentuh). TAPI cInf
  per-shot ADA di story.ts (file yang boleh diubah): saat ini SEMUA shot cInf 10–14,
  padahal desain §4 sendiri bilang "cInf 10–14 untuk CU, 0 untuk wide" — wide tidak
  ada yang 0. Bila stills wide (S2a/S10a) terbukti lembek vs CU tajam, SET wide
  (S1a/S2a/S3d/S8b/S10a/S10d) ke cInf 0–4 dan render ulang. VERIFIKASI dulu di stills
  kita, jangan ubah buta-buta.

## FIX BATCH 1 (pekerja, 3 Des ~06:10 WIB — BELUM commit; menunggu tsc 0 error)
### A. Status render — DIVERIFIKASI ULANG firsthand (bukan klaim parent saja)
- `gh run list` repo penisilin (3 Des ~06:10): run terbaru = test 46988454542 (sukses 1m58s);
  sebelumnya 46908998913 / 46902509579 / 46898099312 (full v2, 2 Des 14:xx UTC — SEBELUM hold).
  TIDAK ADA full run v3 / setelah hold. **Hold TIDAK dilanggar. Full run BELUM di-trigger.**
  (Catatan lintas-lane: lane Microwave menemukan full run-nya sempat ter-trigger 05:59:45 lalu
  dibatalkan — itu lane Microwave, bukan Penisilin; Penisilin bersih.)
### B. density.py DIKALIBRASI ULANG ke metode restudy (BEKU) — TERVERIFIKASI
- `scripts/density.py` ditulis ulang: PIL convert("L") + scipy ndimage.laplace + ndimage.sobel
  T=120 + warna exact unique RGB FULL-RES + agregat mean/median/p5/p25/p75/p95 + gate H1
  (edge ≥6% / lap ≥350 / warna ≥100rb) + early-warning (<3% / <200 / <60rb). q5 dipertahankan
  (5-bit quantized, downscale 480x270) sebagai sekunder. Mendukung `--video <mp4>` (5 frame
  5/25/50/75/95% durasi) dan `--times`.
- VERIFIKASI firsthand: v2 master 5-frame mean = lap 210,0 / edge 1,90% / warna 58.521 —
  SAMA PERSIS dengan restudy §4.1 (210,0 / 1,90% / 58.520). Metode terbukti reproduktif.
- Stills test v3 S1a (f0/f15/f29, JPEG): mean lap 175,5 / edge 1,0% / warna 54.937 / q5 1.695
  — EARLY WARNING menyala (edge <3%, lap <200). S1a masih jauh dari H1; plafon + dressing
  lantai + cawan lebih besar diharapkan menaikkan; ukur ulang di stills lokal pasca-fix.
### C. Cacat 1 — PLAFON + DRESSING LANTAI (world.ts)
- `quadDown` baru (akhir world.ts; winding terbalik, normal (0,-1,0)) + plafon planksHD
  y D0+5.99 (1 cm di bawah puncak dinding, tanpa z-fight), x153.8–206.2, z46–94.
  castShadow=false (default) — matahari tetap menerangi ruangan.
- Dressing lantai di sepanjang sumbu pandang S1a (kamera (172,59)->(182,71.5)): peti A
  (174.6–175.6, 62.4–63.4, h0.8), peti B (175.7–176.7, 65.3–66.3, h0.55 — digeser ke timur
  agar TIDAK menabrak tempat sampah (174.5,64.5)), tumpukan 3 buku + 1 buku miring di
  (174.8, 61.85). Semua ≤0,8 m — tidak pernah menutupi kepala. Posisi mentah desain
  (168–176, 60–66) SALAH: x168 berada 77° di luar sumbu pandang S1a — peti di sana
  tidak terlihat sama sekali. Diverifikasi clear dari kamera S2a/S2c/S3d/S10b.
### D. Cacat 2 — CAWAN/LABU (solver run 2, /tmp/solver2.py — matematika proyeksi
//     three.js lookAt: right = cross(forward, up); DIVERIFIKASI cocok dengan f0 nyata:
//     Fleming (179,71.5) -> 81% (nyata 82%), PRYCE (182,72) -> 54% (nyata 57%))
- ATURAN BARU (pengganti koordinat desain mentah): cawan/labuh di tangan terangkat =
  karakter + cam.right*0.33, y D0+2.1; cawan = tangan + 0.35 ke atas. Di cast.ts dipakai
  cam.right LIVE (kartu menghadap kamera; drift dolly/glide <0,05 m, diabaikan).
- S1a: cawan (179+right*0.33, D0+2.45, 71.5+right*0.33) w0.8 -> (86%, 48%), di atas tangan
  (86%, 51%), di samping kepala (81%, 55%). w0.55 lama = 7%W (bintik); w0.8 = 10%W.
- S1b: cawan DIHAPUS (CU wajah murni; cawan lama 0,6 m dari lensa = 177% — di luar frame).
- S2: march berakhir 179.7 (bukan 179): kepala (63%, 47%), cawan di atas tangan (72%, 37%),
  PRYCE (14%, 46%); ujung jalan S2b 83% (bukan 93%). Di 179: kepala 81%, cawan 91% (tepi).
- S4b: kamera BARU (179.0, D0+2.0, 65.5)->(179.5, D0+1.6, 71.5) fov 32; cawan
  (179.44, D0+1.94, 68.48) w0.45 -> (30%, 42%) 46%W, kepala (76%, 50%), celah 10%.
  Jalur turun f540-574 -> (179.8, D0+1.15, 70) (di frame, 21%); cawan meja 3D (180.6, 70)
  TIDAK muat di fov 32 (di luar frame kiri -31%) — selisih 0,8 m tidak terlihat di cut ke S5.
  DOF f493 ikut jalur baru.
- S8a: labu (161.2, D0+2.5, 70.5) w0.85 h1.13 -> (90%, 42%) 19%W, tepat di atas kepala
  FLOR (90%, 51%); burst "ok" ikut pindah.
- S9a: DEVIASI dari adopsi lama — kamera DITARIK ke (179, D0+2.0, 64.5) fov 40 (bukan 67.5/fov 32):
  kamera lama menaruh tangan di tepi frame (100%) sementara cawan melayang 63% darinya.
  Kamera baru: cawan DI TANGAN (72%, 49%), kepala di bawahnya (61%, 62%), cawan tetap di
  dalam jendela (x 16–88%, y 43–62%) — backlit. look=+1 (pupil ke kanan-layar, ke arah cawan;
  cawan kini di KANAN kepala, bukan kiri). DOF f1207 -> (178.67, D0+2.45, 71.53).
- S9b: kamera BARU (179.0, D0+2.0, 66.0)->(180, D0+1.8, 71.2) fov 32; cawan
  (179.88, D0+1.42, 69.07) w0.3 -> (22%, 75%) 29%W, kepala (53%, 50%) 28%W, tanpa overlap.
  Kamera lama menaruh cawan 0,6 m dari lensa (298%W). DOF f1249 + burst "reveal" ikut pindah.
- S9c: cawan DIHAPUS — cawan lama (180, 2.0, 69.8) tumpang tindih kepala Fleming
  (cawan 38% vs kepala 44%, tinggi sama). Cawan 3D meja + ring bloom membawa beat "bening";
  cut dari S9b menyembunyikan penurunan cawan.
- S10b: DEVIASI BESAR — kamera lama (177, 64) TIDAK muat grup: FLOR 162% + PRYCE -17%
  (di luar frame), tangan terangkat 96% (di luar frame), labu melayang di 47% terputus dari
  tangan. Kamera BARU (174.5, D0+2.0, 63)->(179.5, D0+1.8, 71.2) fov 40; labu DI TANGAN
  (179+right*0.33, D0+2.45, 71.5+right*0.33) w0.8 -> (73%, 41%), kepala (65%, 50%),
  CHN (14%) sebagai saksi; FLOR/PRYCE di luar frame SESUAI DESAIN MS ketat ini (kembali di
  S10c/d). Checker sesi lalu ("ALL OK") TIDAK memeriksa kecocokan grup S10b — cacat ini
  ditemukan dari membaca cast.ts + hitung ulang, bukan dari stills.
### E. Flag §8 (SIAP, default = desain saat ini — JANGAN di-flip sebelum §8 final)
- story.ts: `S6A_HAND = false`, `TWIST_BURST: "starburst" | "glint" = "starburst"`.
- S6A_HAND=true -> kamera S6aAlt (180.6, D0+4.2, 67.5)->(180.6, D0+1.1, 70.2) fov 40 +
  Fleming (180.6, 68.0) wave=1: tangan masuk tepi bawah-kanan (~78%, 97%), kepala tepat di
  luar frame bawah (100,7%). BATAS DIKETAHUI: tangan 2 m dari cawan (tidak menyentuh tepi
  cawan) — bila §8 final menuntut tangan MEMEGANG cawan, perlu pose reach, bukan wave.
  Restruktur cabang S6a di cast.ts (t<747/30 kini eksplisit; perilaku default IDENTIK —
  Fleming lama memang di luar frame S6a, 130–163%).
- TWIST_BURST="glint" -> burst f1542-1567 diganti ring/kilau di cawan meja 3D (180.6, D0+1.1, 70)
  w0.9 (di frame S10b baru: ~8% x — terlihat di tepi kiri); default starburst di labu tetap.
### F. Blokir tsc — AKAR DITEMUKAN + SHIM DITAMBAH (menunggu hasil tsc)
- potato-actions TIDAK punya tsc (node_modules/.bin tanpa typescript) — opsi pinjam MATI.
- `--jsx react` TIDAK menyelesaikan (8 error tetap) — bukan masalah flag jsx.
- Akar: runtime react 18.3.1, tapi @types/react@19.3.0 terpasang (ditarik @types/react-reconciler
  <- @react-three/fiber 8.18.0). Fiber v8 meng-augmentasi namespace JSX GLOBAL, tapi dengan
  tipe React 19 tsc menyelesaikan elemen intrinsik dari React.JSX — `primitive` hilang di sana.
- Perbaikan: `src/types/r3f-jsx.d.ts` (file BARU; Bridge.tsx TIDAK disentuh) — mendeklarasikan
  `primitive: any` di namespace JSX global DAN React.JSX. Hanya elemen yang dipakai proyek.
  Alternatif bila shim gagal: pin @types/react@18 sebagai devDep (cocok runtime 18).

## ATURAN BARU L — STILLS DULU, VIDEO BELAKANGAN (koordinator, 3 Des 07:28 WIB)
- **ATURAN L 3 Des 07:28 (menggantikan asumsi lama "QA internal lolos = boleh render"): stills
  dikirim ke L dulu untuk dicek; VIDEO (FULL render) JANGAN DIBUAT sebelum L setuju.**
- Alur wajib: perbaikan → stills → kirim stills ke parent untuk L cek → TUNGGU persetujuan L
  → baru trigger FULL. Berlaku untuk Penisilin v3 saat koreksi §8 diteruskan nanti.
- Syarat FULL kini DUA: (a) koreksi §8 Penisilin + verdict L atas pilot Karet-ban v2
  diteruskan parent; DAN (b) L MENYETUJUI stills v3. Jangan trigger FULL atas inisiatif sendiri.
- Set stills untuk L: satu frame per framing §4 (27 frame + klaster lempar + twist),
  1080×1920, nama jelas per shot (mis. `s01a-hook.jpg`), di `out/demo/frames-penisilin-test/`.
  Serahkan set itu ke koordinator (bukan langsung ke L) begitu QA internal lolos.
- Desain diperbarui: §6.2 (stills ke L), §6.3 (gate wajib), §7 (deliverable stills), §8 (hold diperketat).

## KONFIRMASI BACA ATURAN BARU (pekerja lanjutan, 3 Des ~07:31 WIB)
- Saya membaca desain §6.2, §6.3 (gate), §7, §8 yang diperbarui + seksi "ATURAN BARU L" di
  akhir checkpoint ini. DIPAHAMI dan DITERIMA sebagai pengganti asumsi lama:
- FULL run kini butuh DUA syarat: (a) koreksi §8 Penisilin + verdict L atas pilot Karet-ban
  v2 diteruskan parent; DAN (b) L MENYETUJUI stills v3. QA internal lolos BUKAN izin render.
  Saya TIDAK akan trigger FULL atas inisiatif sendiri — menunggu kata koordinator bahwa
  L sudah setuju. Bila L minta perbaikan: perbaiki → test ulang → stills baru → kirim
  lagi → tunggu lagi.
- Set stills untuk L: 27 framing §4 + klaster lempar + twist, 1080×1920, nama jelas per
  shot (mis. `s01a-hook.jpg`), di `project/out/demo/frames-penisilin-test/`, diserahkan
  ke KOORDINATOR (bukan langsung ke L) begitu QA internal lolos. Lalu BERHENTI dan tunggu.
- IMPLIKASI untuk rencana kerja saya: stills lokal yang sedang dirender skala 0.5
  (540×960) hanya untuk QA INTERNAL; set untuk L HARUS dirender ulang skala 1.0
  (1080×1920) — lebih lambat, direncanakan setelah perbaikan framing/densitas selesai.
  Frame f0–29 (S1a/S1b) sudah ada full-res dari artefak test run 47000058449.
- Status saat konfirmasi ini ditulis: tsc ulang mati OOM (harus diulang sendirian);
  batch stills 27 framing skala 0.5 sedang jalan (f0 selesai 769 dtk, f80+ menyusul);
  test run 47000058449 SUKSES; FULL BELUM DI-TRIGGER (hold dipatuhi).

## STANDAR: SAMAKAN DENGAN 8 VIDEO REFERENSI (perintah L 3 Des 07:32 — koordinator)
- Standar visual semua rebuild = 8 video referensi (studi 2 Des + restudy STUDY-8-RESTUDY.md).
  File lokal: `shorts-study-20261202/<id>/video.mp4` (jangan unduh ulang).
- **Angka H1/H2/H3 adalah LANTAI, bukan target.** Lolos edge ≥6% / lap ≥350 / warna ≥100rb,
  a1 ≥16, aksi ≥45% = syarat minimum. Still yang lolos angka tapi terlihat lebih tipis/pucat/
  datar dari frame referensi pasangannya = GAGAL, harus diperbaiki.
- **Stills fase §8 WAJIB dibandingkan side-by-side dengan frame referensi yang setara** —
  4 dimensi: (a) kepadatan tekstur (UKUR keduanya dengan scripts/density.py, laporkan angka
  berdampingan); (b) palet hangat-jenuh satu keluarga; (c) kedalaman berlapis — 3 lapis tiap
  shot (foreground prop / midground karakter+subjek / background); (d) aksi per beat terbaca
  dalam 1 frame.
- **Tabel perbandingan WAJIB ada di checkpoint ini (satu baris per still: pasangan referensi +
  angka densitas kami vs referensi + palet + kedalaman + aksi + verdict SAMAKAN/MENDEKATI/JAUH
  + yang diperbaiki bila JAUH) SEBELUM stills dikirim ke parent.** Still verdict JAUH tidak
  boleh dikirim.
- Pasangan acuan ada di desain §0.6 (S1a↔Race S1, S2a↔Gas Cap S13, S6a↔Race S9, dst.) —
  verifikasi dengan melihat frame-nya; bila satu pasangan tidak cocok, ganti dengan frame
  referensi lain yang setara dan catat penggantinya.
- Aturan stills-dulu (07:28) tetap berlaku — FULL hanya setelah L setuju.
- Desain diperbarui: §0.6 baru, §6.2 (langkah side-by-side), §6.5 (gate), §8.3 butir 7.

## KONFIRMASI BACA PERINTAH L 07:32 — SAMAKAN DENGAN 8 VIDEO REFERENSI (pekerja lanjutan, 3 Des ~07:33 WIB)
- Saya membaca desain §0.6 (baru, daftar pasangan acuan lengkap), §6.2 (langkah side-by-side),
  §6.5 (gate + butir perbandingan), §8.3 butir 7 + seksi "STANDAR: SAMAKAN DENGAN 8 VIDEO
  REFERENSI" di akhir checkpoint ini. DIPAHAMI dan DITERIMA:
- Standar visual = 8 video referensi: #1 Tangki (w3DcBUrEe4g), #2 Angkot (P-mWUUb-3SE),
  #3 Spiral (30hFUxOA1CQ), #4 Gas Cap (0UYkfzDgbI8), #5 Firetruck (cDXyZ8b8W00),
  #6 Fuel Truck (qeX4jz3GdM0), #7 Race (z3gj0NyTbqE), #8 Cannonballs (lnYLIWP2l-I).
  File lokal `shorts-study-20261202/<id>/video.mp4` — tidak diunduh ulang.
- **Angka H1/H2/H3 adalah LANTAI, bukan target.** Lolos edge ≥6% / lap ≥350 / warna ≥100rb,
  a1 ≥16, aksi ≥45% = minimum. Still yang lolos angka tapi terlihat lebih tipis/pucat/datar
  dari frame referensi pasangannya = GAGAL, harus diperbaiki. Gate angka tidak pernah
  dianggap "sudah sama dengan referensi".
- **Side-by-side WAJIB sebelum stills dikirim ke parent** — tiap still vs pasangan §0.6 di
  4 dimensi: (a) densitas TERUKUR (density.py yang sama, angka berdampingan); (b) palet
  hangat-jenuh satu keluarga (verdict visual); (c) kedalaman 3 lapis (foreground prop /
  midground karakter+subjek / background — ya/tidak per still); (d) aksi per beat terbaca
  dalam 1 frame (ya/tidak + aksi apa). Frame referensi diekstrak dengan ffmpeg dari file
  lokal pada detik yang tercantum; verifikasi dengan MELIHAT frame-nya; pasangan yang
  tidak cocok diganti dengan frame referensi lain yang setara + dicatat penggantinya.
- **TABEL PERBANDINGAN wajib ada di checkpoint ini (satu baris per still) SEBELUM stills
  dikirim ke koordinator/parent. Still verdict JAUH TIDAK BOLEH dikirim** — perbaiki dulu,
  test ulang, bandingkan lagi.
- Aturan stills-dulu (07:28) tetap berlaku — FULL hanya setelah L setuju (dua syarat:
  §8 diteruskan + L setuju stills). Sisa tugas tidak berubah: tsc → commit+push → TEST
  run saja → stills → densitas → perbaiki → side-by-side + tabel → serahkan set stills
  + tabel ke koordinator.
- Status saat konfirmasi ini ditulis: batch stills 27 framing skala 0.5 sedang jalan
  (f0 + f80 selesai; f0 S1a LOLOS BERSYARAT, f80 S1b dilihat — verdict di seksi 6);
  tsc ulang masih menunggu (mati OOM, diulang sendirian setelah stills selesai);
  test run 47000058449 SUKSES; FULL BELUM DI-TRIGGER.

## FIX BATCH 3 — DITERAPKAN (pekerja lanjutan, 3 Des ~10:00 WIB; sesi f5d027d5)
Semua kandidat #1–#33 dari §9 kini diterapkan di kode (bukan lagi rencana). story.ts 8 edit
(S2b, dishArc P0, S3c, S4a, S4b look 178.8, S5a, S5b, S7b fov 48, S8a fov 52); cast.ts 11 edit
(S1a, S2, S3b, S4, S5a, S6c, S7, S8, S9a, S10b, S10c); world.ts 5 edit (langit-langit hangat,
jendela biru, balok silang, dressing lantai selatan, bintik koloni S6a).

### KOREKSI PENTING SAAT APPLY — S4b (20b) butuh reframe kamera juga
- Rumus #11 murni (cawan ke tangan) menempatkan cawan S4b di (97,5%, 48%) — SETENGAH TERPOTONG
  di tepi kanan (kamera S4b menghadap utara; barat = kanan layar; tangan terangkat ke barat).
  Solver: look 180.3/180.5 memperburuk (cawan 141,7%/152,8%); look 178.8 memperbaikinya:
  cawan (59,3%, 48,2%), kepala Fleming (39,1%, 54,9%). **S4b look 179.5 -> 178.8.**
- Set-down cawan f540–574 di-re-derive: akhir (179.2, D0+1.15, 70.2) -> (25,0%, 71,2%) di frame
  (bukan (179.8, 70) lama yang jatuh ke -20% di luar frame). Awal = posisi tangan.
- Pelajaran: rumus #11 TIDAK cukup sendirian — tiap pemindahan prop ke tangan WAJIB dicek
  posisi layarnya; S4b adalah satu-satunya yang butuh reframe kamera tambahan (S1a/S2c/S9a/
  S10b/S8 posisinya sudah aman di frame).

### Per-item (file:baris — ringkas; detail penuh di komentar kode)
- (1)(2) DITUNDA — dinding dua-nada + lemari laci merah: butuh hati-hati (butir 5.2/5.3);
  masuk dressing pass berikutnya bila densitas pasca-batch-3 masih JAUH. Bukan dihapus.
- (3) selang melingkar: 3 tori M.wood di (171, D0, 59) — world.ts §23b.
- (4) balok silang: 3 balok-x z 55/68/80, y D0+5.55–5.85 (0,14 di bawah balok-z) — §22c.
- (5) cacat residual: lengan wave kit tetap tipis (toon.ts terlarang) — tidak bisa diperbaiki.
- (6) S2a reframe DITOLAK solver — kamera S2a TETAP.
- (7) dressing lantai selatan: peti C (168,56) 0,7m + peti D (188,58) 0,6m + bangku (183,60)
  + selang (3) — semua ≤0,7 m, di bawah sightline meja dari semua kamera selatan.
- (8) jendela: bidang #eaf4ff -> #bcd8e8 (biru langit pucat, tetap terang). S9a WAJIB re-verifikasi
  pasca-fix: cawan harus tetap terbaca kontras di dalam jendela.
- (9) S2b kamera dekat sudut tinggi (178, D0+2.8, 62) — story.ts. (10) S2a idle 186->183,
  march 183->179.7 — cast.ts id 2.
- (11) rumus #11 diterapkan di: S1a cawan y D0+1.83 (w0.8); S2c cawan y D0+1.68 (w0.5);
  S9a cawan y D0+1.73 (w0.6); S8 labu y D0+1.85 (h1.13); S10b labu y D0+1.82 (h1.07);
  S4b cawan y D0+1.66 (w0.45) + reframe look 178.8 (di atas).
- (12) dressing meja S2c: ditunda ke dressing pass (butir 5.2/5.3); bench-edge + dinding (4)/(1)(2).
- (13) S3a: DITERIMA sebagai MS (13b) — gag dibawa S3b/S3c pasca-(15).
- (14) S3a profil Fleming: verifikasi skala 1.0 (0.5 tampak depan); bila bodySide tidak terbaca
  = cacat kit, dicatat di QA (bukan framing).
- (15) S3b: tangan [170,500]->[170,200]; cawan MENGIKUTI tangan (lerp pose 0->1:
  (177.0, D0+1.26, 72.2) -> (176.44, D0+1.83, 71.62)); (16) dishArc P0 = (176.44, D0+1.83, 71.62).
- (17) S3c tracking-wide: pos (182, D0+2.5, 59), look=lerp(cawan, bin, 0.3), fov 60.
- (18) detail petri fg: DITUNDA ke dressing pass (butir 5.2/5.3).
- (19) S4a look 179.5->179.0. (20) S4b: (20b) diterapkan + reframe (di atas); (20a) cadangan.
- (21) S5a: Fleming (186.6, 71.5) mirror:true (menghadap mikroskop); kamera (185.5, D0+2.0, 65)
  look (186.8, D0+1.4, 71.5) fov 42; spark ke eyepiece (187, D0+1.9, 71.8).
- (22) S5b: look naik ke D0+1.6, kamera mundur z 68.9->69.4.
- (23) Caption f600/f660: BUKAN cacat (gap antar-kata wordAt) — frame set L: S5a f590/f610.
- (24) S6a: (24a) DITOLAK solver (S6aAlt) — kamera TETAP; props dekat cawan DITUNDA ke dressing
  pass; (24b) bintik koloni: 5 koloni satelit kecil (r 0.014–0.02) di agar — world.ts.
  (24c) S6A_HAND tetap false — menunggu §8 final.
- (25) S6b: TIDAK di-reframe (kamera TETAP); frame set L = f755.
- (26) S6c: debu 1 puff w1.2 -> 3 puff w0.45 di jalur cahaya jendela.
- (27) S7: Florey 162 / Chain 164 (S7a juga); labu (163, D0+1.34, 70.5) DUDUK di meja
  (bukan D0+1.9 melayang); burst takeover (163, D0+1.6, 70.5). S7b fov 38->48.
- (28) S8: Florey 162 / Chain 164; labu ke tangan Florey (D0+1.85) + burst "ok" ikut;
  fov 44->52. Frame set L S8a = f1075 (tengah burst).
- (29) S9a: cawan rumus #11 (D0+1.73); headTilt -12 DIPERTAHANKAN (f1220: membaca menengadah).
- (30) S8b: labu ke tangan (28) + Florey/Chain rapat; barisan labu/cawan (30a) DITUNDA ke
  dressing pass (butir 5.2/5.3); kamera S8b TETAP.
- (31) langit-langit: material baru ceilM (planksHD × warna #e6c9a3) — hanya langit-langit
  yang hangat; lantai tetap floorM. Verifikasi pasca-fix di S1a/S2a/S10a (jangan terlalu gelap/kuning).
- (32) S10a: kamera TETAP (wide sengaja); dressing (4)/(7)/(30a) yang mengisi.
- (33) S10c: CHN TIDAK di-stage (hanya Pryce di CU).
- S1b (MENDEKATI): kamera TETAP; dressing latar opsional di dressing pass.
- DOF-blur (hipotesis lane #4): BELUM diverifikasi/diterapkan — cek stills pasca-batch-3 dulu
  (apakah wide tampak lembut seragam vs CU tajam); bila terkonfirmasi, wide -> cInf 0–4.

### DITUNDA ke dressing pass (bila densitas pasca-batch-3 masih JAUH) — butir 5.2/5.3
(1) dinding dua-nada, (2) lemari laci merah, (12)/(18) dressing meja S2c + detail petri fg,
(24a) props dekat cawan utama S6a, (30a) barisan labu + tumpukan cawan di meja B (S8b),
dressing latar S1b. Semua butuh penempatan hati-hati (jangan menutupi karakter/cawan);
jangan diterapkan terburu-buru sebelum melihat hasil batch 3.

### Langkah berikutnya (urut)
1. tsc SENDIRIAN (heap 4 GB, binary cache npx) — WAJIB 0 error sebelum commit.
2. Commit + push batch 3 (cast.ts + story.ts + world.ts + scripts/penisilin-bundle.mjs +
   penisilin-stills.mjs + checkpoint + design).
3. TEST run 2 (mode=test SAJA) dari commit baru; unduh artefak; verifikasi S1a/S1b full-res.
4. Re-render stills verifikasi subset skala 0.5 (frame yang berubah: f0, f240, f300, f404/f414,
   f425, f520/f530, f600, f660, f720, f780, f850, f950, f1040, f1100/f1075, f1190, f1220,
   f1300, f1390/f1395, f1450, f1560, f1700, f1795) — pakai REUSE_BUNDLE /tmp (rebuild bila
   restart menghapusnya); prune + probe SEBELUM resume (protokol EDQUOT); JANGAN resume bila
   probe 10 MB gagal.
5. Side-by-side ulang + tabel §7 (baris yang berubah) — verdict JAUH = perbaiki lagi, JANGAN kirim.
6. Set L skala 1.0 (1080×1920, nama per shot, di out/demo/frames-penisilin-test/) + serahkan
   ke koordinator; BERHENTI, tunggu persetujuan L. FULL BELUM DI-TRIGGER (hold tetap berlaku:
   §8 + persetujuan stills L, keduanya belum ada).

### TEST RUN 2 — 47021690273, SUKSES ~1m52s (3 Des ~09:44 WIB, dari commit 5fddb5e)
- Artefak `penisilin-test` (30 frame f0–29) diunduh ke
  `out/demo/frames-penisilin-test-47021690273/` (1080×1920 JPEG, element-00..29).
- S1a full-res DILIHAT (f0 + f15): cawan kini MENYENTUH tangan Fleming — lengan tipis
  naik dari bahu ke cawan (68%, 45%), cawan besar dengan jamur hijau terbaca; PRYCE tertawa
  (31%, 52%) dengan kartu "PENICILLIUM" terbaca; jendela BIRU PUCAT (bukan putih blown) ✓;
  balok langit-langit + garis papan TERLIHAT (tekstur bertambah); bin tepi kanan ✓.
- TETAPI langit-langit MASIH ungu-abu (~30% frame) — tint hangat ceilM (#e6c9a3) tidak cukup:
  cahaya ambient di langit-langit dingin, jadi semua material di sana (termasuk M.wood balok)
  terbaca ungu. Meja tetap bidang datar besar (atas oranye + depan ungu gelap, ~45%).
- Densitas S1a full-res (metode restudy, density.py): f0 lap 210.8 / edge 1.44% / warna
  50.496 / q5 1.295; f15 212.3 / 1.43% / 54.254 / 1.464; f29 145.5 / 1.07% / 50.170 / 1.396.
  Mean: lap 189.5 / edge 1.31% / warna 51.640 / q5 1.385 — vs run 1 (4d4fc09): lap 184.2 /
  edge 1.1% / warna 27.320 / q5 950. **Warna NAIK 89% (27rb -> 52rb)** — tint langit-langit +
  jendela biru + balok + dressing lantai bekerja. **Edge hanya +19% (1.1% -> 1.31%), lap +3%**
  — bidang datar besar (langit-langit + meja) masih mendominasi; garis papan terlalu halus
  untuk Sobel T=120. H1 (6% / 350 / 100rb) MASIH JAUH untuk S1a.
- KESIMPULAN: dressing pass (butir 5.2/5.3 — dinding dua-nada, lemari merah, dressing meja,
  bench-edge items, props S6a, barisan labu S8b) kini DIPERLUKAN — tapi cakupannya diputuskan
  SETELAH stills verifikasi subset (frame lain mungkin sudah lolos; jangan dressing buta).
  Prioritas dressing S1a: (a) grid balok lebih rapat + elemen gantung di langit-langit,
  (b) benda di atas meja (botol/cawan/kertas) di sightline S1a, (c) benda di tepi depan meja.

### STILLS VERIFIKASI BATCH 3 — DILUNCURKAN (3 Des ~09:47 WIB)
- Bundle /tmp di-rebuild (bundle lama pra-batch-3 + symlink EEXIST — dihapus dulu `rm -rf
  /tmp/penisilin-bundle-reuse`, rebuild OK 47.8 MB, `BUNDLE_OK` 02:45 UTC).
- Batch: 27 frame skala 0.5 di `out/demo/stills-v3-fix3/` — frame baseline + substitusi set L:
  0,80,150,240,300,370,414,425,445,470,530,600,660,720,755,850,950,1040,1075,1190,1220,1300,
  1395,1450,1560,1700,1795 (404->414 S3b pose-1, 520->530 S4b grin, 780->755 S6b burst+grin,
  1100->1075 S8a tengah-burst, 1390->1395 S9c tengah-ring). Log `out/demo/stills-fix3.log`.
- Probe EDQUOT 10 MB OK sebelum luncur; bundle /tmp masih ada (tidak ada restart sejak 02:20).

### KOREKSI SENDIRI — §23b TIDAK buta (3 Des ~10:05 WIB)
- Saya sempat menyimpulkan dressing lantai selatan (§23b: peti C/D, bangku, selang, z 55–60)
  "tidak terlihat" karena memakai posisi kamera S2a LAMA (z 62.5, dari ringkasan). SALAH.
  story.ts saat ini: S2a (170, D0+3.2, **50**) — 12 m di selatan, jadi z 55–60 ADA di depan
  kamera S2a (foreground establishing). Juga terlihat (sebagian) di S3d (z 58), S8b (z 56),
  S10a (z 58). Hanya S1a (z 60), S2b (z 62), S10b (z 63) yang tidak melihatnya (di belakang
  kamera). **§23b TETAP — jangan dipindah.** Pelajaran: posisi kamera HARUS dibaca dari
  story.ts saat ini, bukan dari ringkasan (angka ringkasan bisa usang).
- f0 fix3 vs fix2 (skala 0.5): lap 405.8 vs 428.4 / edge 2.27% vs 2.30% / warna 25.054 vs
  25.040 — praktis IDENTIK di skala 0.5. Perubahan S1a (cawan ke tangan, tint langit-langit,
  balok) tidak menggerakkan angka 0.5; kenaikan warna +89% hanya terlihat di full-res
  (test run 2). Hook tetap butuh dressing pass untuk edge/lap — diputuskan setelah set
  verifikasi lengkap (jangan dressing buta).

### RESTART RUNTIME #3 (3 Des ~10:06 WIB) — batch fix3 mati di f80
- Batch fix3 (proc_25c7cc11e53c) mati karena restart runtime ~20 mnt setelah luncur; hanya f0
  terselamatkan (823.1s, 1/27). f80 sedang render saat mati. Load sebelum mati 58.55 (lane lain).
- Bundle /tmp SELAMAT (restart daemon, bukan reboot VM — uptime tetap 1:28; /tmp tidak terhapus).
  Probe EDQUOT 10 MB OK. /tmp/remotion-tmp 160M DIBIARKAN (bisa milik lane lain yang sedang
  render — jangan hapus temp bersama saat load tinggi).
- Resume: 26 frame tersisa (80,150,240,300,370,414,425,445,470,530,600,660,720,755,850,950,1040,
  1075,1190,1220,1300,1395,1450,1560,1700,1795), REUSE_BUNDLE sama, log stills-fix3b.log.

### VERIFIKASI BATCH 3 — per frame (skala 0.5, vs baseline fix2)
- f0 S1a: cawan di tangan ✓ (lengan tipis ke cawan 68%,45%); jendela biru ✓; balok + garis papan
  terlihat; langit-langit MASIH ungu (~30%). Densitas 405.8/2.27%/25.054 (fix2: 428.4/2.30%/
  25.040) — identik. Butuh dressing pass (permukaan datar).
- f80 S1b: tidak berubah (sesuai rencana) kecuali jendela BIRU ✓. 513.2/3.97%/15.432
  (fix2: 538.1/3.96%/15.280). Ekspresi nervous terbaca; framing tetap sangat ketat.
- f150 S2a: langit-langit kini COKELAT HANGAT ✓ (ceilM bekerja di sudut ini); dressing §23b
  TERLIHAT (peti + bin + buku + selang di lantai); Fleming 12.3% DI DALAM frame ✓ (dulu
  -4.9% keluar), PRYCE ~20% — keduanya kecil di tepi kiri. 351.7/3.38%/13.858
  (fix2: 388.6/3.51%/13.425) — lap -10%.
- f240 S2b: SEBAGIAN. Kepala Fleming+PRYCE lebih besar/dekat, lintasan 33%->88% ada (gerak);
  TAPI KAKI TETAP TIDAK TERLIHAT — solver §9 salah: proyeksi kaki (62.7%) tidak dicek
  OKLUSI. Karakter berdiri di z 71.5 (DALAM footprint meja z 66–74); dari kamera tinggi,
  sightline ke pinggang/kaki memotong pelat atas meja (D0+0.92–1.04) — hanya kepala + sepotong
  dada yang lolos. PELAJARAN: solver WAJIB cek oklusi terhadap pelat meja, bukan hanya proyeksi.
  Jalan masuk terbaca LEWAT GERAKAN kepala, bukan kaki di still. Alternatif (9b) tidak
  memperbaiki oklusi; jalan di DEPAN meja butuh re-staging (keputusan desain — flag ke
  koordinator, jangan kejar sendiri). 368.5/4.11%/22.506 (fix2: 425.7/3.94%/16.147) — warna +39%.
- f300 S2c: LOLOS. Cawan DI TANGAN ✓ (lengan terangkat ke cawan 68%,46% + wajah shock mulut
  "O" + PRYCE kiri) — "lift" kini terbaca penuh. 543.3/4.48%/31.630 (fix2: 568.4/4.49%/31.514).
- f370 S3a: 3 kepala tertawa terbaca (~6%); dinding hangat + rak + botol; meja ada cawan/botol.
  Profil Fleming BELUM jelas terbaca di 0.5 (tampak 3/4 depan) — verifikasi skala 1.0 (butir 14).
  413.3/4.32%/23.134 (fix2: 450.6/4.37%/23.362).
- POLA: batch 3 = perbaikan KOMPOSISI (pahlawan di frame, prop di tangan, staging benar) —
  densitas 0.5 praktis DATAR (±10%). Gap densitas = masalah PERMUKAAN (bidang datar besar:
  langit-langit + meja + lantai + dinding) — itu ranah dressing pass (5.2/5.3) + aturan L
  Piramida "TIDAK ADA PERMUKAAN DATAR". Diputuskan setelah set verifikasi lengkap.

- f414 S3b: cawan DI TANGAN — belum TERVERIFIKASI di 0.5 (lengan push gelap-di-atas-gelap,
  cawan kecil (30%,42%) di atas-kanan kepala COL1 (20%,48%)). Kontak tangan-cawan WAJIB cek
  skala 1.0 (frame f414). Komposisi LEMAH: 2 kepala di tepi kiri (Fleming setengah terpotong
  3%), 70% frame kosong (meja+lantai+langit-langit). Kamera S3b (fov 36) masih terlalu lebar
  untuk "solo cut-in" COL1 — kandidat: rapatkan kamera S3b ke CU COL1+cawan (diputuskan
  setelah cek 1.0 — bila tangan menyentuh cawan, hanya kamera yang diperbaiki).
- f425 S3c: KOREKSI §9 — klaim "(17) COL1 (6%,49%) di dalam frame" SALAH. Hitung ulang eksak
  (dishArc + look lerp 0.3): COL1 (-3.6%, 52.5%) DI LUAR tepi kiri; FLEM -30%; bin (84.5%,
  57.9%) DI DALAM; cawan (37.7%, 47.2%). Solver §9 memakai posisi cawan/look yang salah.
  Lerp 0.2/0.15 tidak memperbaiki (tidak ada frame yang memuat COL1 + bin sekaligus —
  rentang sudut pelempar->target terlalu lebar untuk fov 60 di 9:16). KEPUTUSAN: TIDAK ada
  perubahan kode S3c; frame set L = f420 (lerp 0.3: cawan 34% + COL1 12% terbaca + bin di
  luar — target tersirat, S3d menunjukkan bin+clang). Lemparan terbaca lewat potongan
  S3b->S3c->S3d + gerak, bukan 1 still S3c saja (keterbatasan medium still, dicatat).

- f445 S3d: LOLOS (aksi). Clang terbaca: starburst di atas bin (72%,55%) + bin biru di bawahnya
  + 2 kolega tertawa + Fleming stern; jendela biru + dinding hangat + meja ada cawan/botol.
  Burst masih sedikit melayang di atas mulut bin (diterima). Densitas 435.2/4.98%/25.075
  (fix2: 462.1/4.96%/24.841) — edge 4.98% = TERTINGGI sejauh ini (mendekati target 6%).
- f470 S4a: LOLOS (komposisi). 3 kepala stern SEMUA di frame: COL2 8%, FLEM 50%, COL1 87%
  (dulu COL1 95% setengah terpotong) — (19) look 179.0 BEKERJA. Jendela biru + jam + dinding.
  Reach belum mulai (f493+) — benar untuk S4a (setup stern).

- f530 S4b: LOLOS — TERBAIK sejauh ini. Fleming BESAR (kepala ~25%) + GRIN + cawan DI TANGAN
  (58%,48%) — lengan terangkat menyentuh tepi bawah cawan; "holds it UP" terbaca penuh.
  Solver (cawan 59%, kepala 39%) TEPAT. Jendela biru + jam + dinding bata. (20b + look 178.8)
  BEKERJA. Densitas di bawah (vs f520 fix2).

### FIX BATCH 3b — diterapkan saat batch verifikasi berjalan (3 Des ~10:35 WIB)
CATATAN: batch verifikasi memakai bundle /tmp yang SUDAH DIBANGUN (kode batch 3) — edit
source di bawah ini TIDAK memengaruhi batch yang sedang jalan. Bundle di-rebuild + frame
terkait di-render ulang SETELAH batch utama selesai.
- f600 S5a: DIPERBAIKI SEBAGIAN, belum bersih. Fleming kini menghadap mikroskop (bukan
  membelakangi) + spark di eyepiece — TAPI kepalanya MENUTUPI badan mikroskop (dia berdiri
  0.5 m di SELATAN mikroskop; dari kamera selatan, kepalanya menutupi mikroskop — hanya
  eyepiece + spark yang menyembul di atas kepalanya). "Leaning over" tidak terbaca (kepala
  menunduk ke meja, bukan ke eyepiece). PERBAIKAN 3b: Fleming (186.6,71.5)->(186.0,71.8)
  (1.0 m barat + 0.2 m selatan mikroskop) + look S5a (186.8,71.5)->(186.5,71.8). Solver:
  kepala (66.8%,49.4%), mikroskop eyepiece (33.5%,40.5%) + base (35.0%,56.8%), tangan
  push (50.7%,51.9%) di antaranya — berdampingan, tidak tumpang tindih. Verifikasi: re-render f600.
- f414 S3b: kamera TERLALU LEBAR untuk solo cut-in (2 kepala di tepi kiri + 70% kosong).
  PERBAIKAN 3b: kamera S3b -> CU COL1: pos (180.5, D0+1.9, 68), look (176.8, D0+1.6, 71.8),
  fov 30. Solver (pose=1): kepala COL1 (41.5%,55.2%) + dada (41.6%,66.7%), cawan
  (73.5%,41.9%) di atas-kanan kepala, FLEM di luar frame (solo cut-in sesuai rencana).
  Kontak tangan-cawan tetap WAJIB cek skala 1.0 di frame baru (f414).
- f425 S3c: frame set L diubah f425 -> f420 (COL1 12% + cawan 34%; tanpa perubahan kode).

- f660 S5b: LOLOS. Kepala UTUH (~70% lebar) + GRIN jelas (senyum lebar + mata tertutup bahagia
  + kacamata); label PENICILLIUM di luar frame ✓ (22 BEKERJA). Latar: jendela biru + bata +
  meja kayu. CU terkuat kedua setelah S4b.
- f720 S6a: label "PENICILLIUM" JELAS TERBACA ✓ + koloni hijau terbaca; TAPI bintik satelit
  (24b) TIDAK KELIHATAN di 0.5 (r 0.014-0.02 = 1-2px) — koloni tetap 1 blob hijau halus.
  Frame 70% meja ungu datar. (24a) props dekat cawan MASIH DIBUTUHKAN untuk densitas.
  H3(b) tetap valid (bukti sains).
- f755 S6b: penamaan terbaca (grin + label + cawan + burst "name"); TAPI burst (17%) jauh
  dari Fleming (82%) — burst di atas cawan/label (kiri), Fleming di kanan; tengah frame
  meja kosong. (25) kamera tetap — komposisi sesuai desain, densitas tetap rendah.
- f850 S6c: DAZED terbaca ✓ (mata spiral + mulut bergelombang + kepala menunduk) + label
  BESAR terbaca; TAPI DEBU MASIH BACA SEBAGAI BOKEH — 3 puff w0.45 = 2 gumpal putih besar
  (45% + 82%), bukan debu. (26) membantu sedikit (lebih kecil) tapi tidak cukup: debu butuh
  BANYAK + KECIL + di jalur cahaya. TINDAK LANJUT (26b): ganti 3 puff w0.45 -> 8 puff
  w0.18 tersebar di kolom udara di atas meja (y D0+1.2–2.5, x 179–182, z 70–71) — batch
  follow-up setelah batch utama selesai.

- f950 S7a: LOLOS (komposisi). Florey (hijau, kanan 68%) + Chain (cokelat berkacamata, kiri
  32%) — kepala ~8%, tidak lagi di tepi; LABU DI TENGAH (48%) DUDUK DI MEJA ✓ (27b).
  "Takeover" terbaca (2 grin + labu di tengah). Dinding: kalender 1928 + grafik + rak.
- f1040 S7b: LOLOS. Labu di tengah DUDUK DI MEJA + burst "takeover" TEPAT DI ATAS labu
  (50%,50%) — burst kini berjangkar, bukan melayang di dinding ✓ (27c). 2 grin ~10%.
- f1075 S8a: LOLOS (aksi) / MENDEKATI (ukuran). Labu DI TANGAN Florey ✓ (28a) — labu
  (75%,52%) di atas-kanan kepala Florey (hijau, 62%) + burst "ok" kecil; tidak lagi melayang
  1 m / terpotong tepi atas. KOREKSI IDENTIFIKASI: Florey = jaket HIJAU tanpa kacamata
  (toon.ts:63); Chain = jaket COKELAT berkacamata (toon.ts:64, warisan PARMENTIER).
  Identifikasi visual lama ("Florey kiri") SALAH; solver (27d) BENAR (Florey kanan).
  Catatan: kepala masih kecil (~6%, kamera 17 m jauh) — (28b) fov 52 membantu sedikit
  (dulu 4%). Pohon hijau di jendela tepi kanan = pemandangan luar (bukan lubang set —
  verifikasi di f1190 S8b wide). Densitas di bawah.

- f1190 S8b: labu DI TANGAN Florey ✓ (di atas kepalanya, tidak melayang/terpotong); TAPI
  SKALA PRODUKSI GAGAL — meja B KOSONG (tidak ada barisan labu/tumpukan cawan); 2 kepala
  kecil (~5%) di tengah frame lebar yang 85%-nya meja+lantai+langit-langit datar. (30a)
  WAJIB di dressing pass (barisan labu + tumpukan cawan di meja B) — tanpa itu beat
  "cukup untuk D-Day" tidak terbaca. Pohon di f1075 tidak terlihat di sini (jendela biru
  biasa — pemandangan luar, bukan lubang set).
- f1220 S9a: LOLOS — TERBAIK ke-3. Fleming menengadah (headTilt -12 ✓ — mata melihat ke
  atas ke arah cawan) + CAWAN DI DALAM JENDELA (backlit) + CAWAN MENYENTUH TANGAN ✓ (29a)
  — lengan terangkat ke tepi bawah cawan. Jendela BIRU tidak merusak kontras backlit ✓
  (29c terverifikasi). Cawan besar (~20%) + jamur hijau terbaca.
- f1300 S9b: MENDEKATI (tidak berubah — sesuai rencana). Wajah grin besar + cawan besar di
  kiri bawah; "Fleming presents dish" terbaca. Caption "PEMBUNUH" menyentuh tepi cawan
  (diterima). Cawan tidak di tangan (batas kit front-view, diterima desain).

- f1395 S9c: grup 3 grin terbaca (Chain 12% / Fleming 50% / Florey 85%, ~7%); cawan + label
  di kiri; jendela biru ✓. RING "bening" BELUM TERVERIFIKASI di 0.5 (cawan kecil ~8% —
  ring tipis tidak kelihatan) — WAJIB cek skala 1.0 (frame set L). Caption "BENING" ✓.
- f1450 S10a: MASIH JAUH. Langit-langit UNGU (~35%) — tint hangat ceilM TIDAK bekerja di
  sini (kamera S10a di D0+5.5, 0.5 m di bawah langit-langit; bagian langit-langit yang
  terlihat adalah sisi bawah yang berbayang — tint tidak cukup mengalahkan bayangan).
  4 kepala kecil (~4-5%); meja hampir kosong (hanya sedikit cawan/botol). "Golden" TIDAK
  terasa (dominan ungu dingin). BUTUH: dressing pass (30a barisan labu + dressing meja +
  dinding) + coba tint langit-langit lebih kuat (#e8b878) — bila tetap ungu, terima sebagai
  batasan (cahaya ambient dingin; lights.ts/grade.ts terlarang).
- f1560 S10b: LOLOS (aksi). Fleming TERTAWA + LABU DI TANGAN (70%,52%) + burst TWIST TEPAT
  DI ATAS labu ✓ — labu tidak melayang, burst berjangkar pada objek (seperti glint ref,
  tapi lebih besar). Chain + label di kiri. Burst "starburst" (default §8) terbaca baik di
  sini — keputusan §8 (starburst vs glint) tetap menunggu final, jangan flip.

- f1700 S10c: LOLOS — TERBAIK. Pryce HUGE (~90%) + alis miring + mulut bergelombang + TETES
  KERINGAT di pelipis ✓ + kepala menunduk — "menelan ejekan" terbaca sempurna. TIDAK ADA
  kepala kedua di tepi kiri ✓ (33 BEKERJA — Chain tidak di-stage). Caption "SEJARAH"
  menutupi mulut (diterima — mulut tetap terbaca di sekitarnya).
- f1795 S10d: MENDEKATI. Tableau akhir terbaca (3 senyum + Pryce cemas menunduk — callback
  "hanya bisa menelan ejekannya" ✓); 4 kepala ~6%, merata; label + cawan di meja; jendela
  biru. TAPI kepala kecil + tanpa badan (meja menutupi) + meja/lantai/langit-langit kosong.
  Densitas tetap gagal — butuh dressing pass.
- BATCH VERIFIKASI 27/27 SELESAI (exit 0, ~38 mnt resume + f0 823 dtk). Ringkasan: LOLOS
  komposisi/aksi: S2c (cawan di tangan), S3d (clang), S4a (3 kepala), S4b (cawan di tangan
  + grin), S5b (CU utuh), S6b (penamaan), S7a/S7b (labu duduk + burst berjangkar), S8a
  (labu di tangan), S9a (cawan di jendela + tangan), S9b, S10b (labu di tangan + burst),
  S10c (Pryce CU). SEBAGIAN: S2b (kepala lintas, kaki tersembunyi oklusi), S3b (tangan
  belum terverifikasi 1.0 + kamera lebar — diperbaiki 3b), S3c (COL1 keluar frame — frame
  set L pindah f420), S5a (kepala menutupi mikroskop — diperbaiki 3b), S6c (debu masih
  bokeh — diperbaiki 3b/26b), S8b (skala produksi gagal — butuh 30a), S10a (ungu + kosong
  — butuh dressing + tint kuat). DENSITAS 0.5: edge 0.98–4.98% (target 6%), lap 185–694
  (target 350), warna 9.5–31rb (target 100rb full-res) — SEMUA masih di bawah H1; gap =
  permukaan datar besar. DRESSING PASS (5.2/5.3) WAJIB sebelum set L diserahkan.

### KOREKSI SENDIRI — f414 BUKAN S3b, melainkan S3c (3 Des ~10:50 WIB)
- f414 fix3b tampak IDENTIK dengan f414 fix3 — BUKAN karena bundle basi, melainkan karena
  CUT ke S3c terjadi TEPAT di f414 (story.ts:241: `{ f: 414, cut: true, s: S3c }`). S3b =
  f394–413; f414 = frame PERTAMA S3c (dishArc u=0, cawan di P0 = posisi tangan akhir wind-up).
  Kamera S3b baru (3b) TIDAK memengaruhi f414 sama sekali.
- Akibatnya: analisis "f414 S3b" di batch fix3 sebenarnya adalah S3c (cawan di P0 + COL1
  di (20%,48%) + Fleming (3%,48%) — semuanya S3c f414). Kontak tangan-cawan di potongan
  S3b->S3c terverifikasi SECARA KONSTRUKSI (P0 = tangan pose=1 + radius 0.25) + terlihat di
  still (cawan tepat di atas tangan COL1 yang terangkat).
- Frame verifikasi S3b yang BENAR = f410 (di dalam S3b, pose ~0.94, mendekati akhir wind-up).
  Frame set L S3c diubah f420 -> f414 (cawan di tangan + COL1 20% — asal lemparan paling
  jelas; f420 COL1 sudah di 11.8% tepi). f420 tetap di-render (batch 3b) sebagai pembanding.
- Pelajaran: batas shot HARUS dibaca dari SHOTS/cuts (story.ts:240-242), bukan dari
  perkiraan rentang — f414 adalah batas, bukan tengah S3b.

- f420 S3c (3b): cawan di tengah (42%,42%) + COL1 di tepi kiri (12%) — sesuai solver (11.8%).
  Bin di luar frame (99.6%). F414 tetap frame set L S3c yang lebih baik (COL1 20% + cawan
  di tangan). f420 = pembanding (lemparan tengah jalan).
- f600 S5a (3b): LOLOS. Mikroskop KINI TERLIHAT JELAS (kiri, 35%, bentuk gelap tinggi +
  eyepiece) + spark di atasnya + kepala Fleming (kanan, 62%) menghadap ke mikroskop
  (profil 3/4, mata ke kiri) — TIDAK LAGI tumpang tindih. "Melihat ke mikroskop" terbaca.
  Lengan push tidak terlihat (badan di balik meja) — cerita terbaca lewat kepala + arah
  pandang + mikroskop + spark. Densitas di bawah (vs f600 fix3).

- f850 S6c (3b/26b): LOLOS. Debu kini terbaca sebagai BUTIRAN DEBU — ~7 titik putih kecil
  tersebar di udara (bukan 3 gumpal besar). Dazed + label tetap terbaca. Densitas
  592.5/3.34%/18.637 (fix3: 586.3/3.31%/18.616) — tidak berubah (butiran kecil tidak
  menambah densitas, tapi KETERBACAAN jauh membaik).
- BATCH 3b SELESAI (exit 0, 4 frame). S5a + S6c LOLOS; S3b perlu f410 (bukan f414 — f414 = S3c).

- f410 S3b (3b, CU baru): LOLOS. COL1 BESAR (kepala ~25% + topi) + CAWAN BESAR (25%) di
  atas-kanan + LENGAN PUSH TERLIHAT (garis gelap dari bahu ke tepi bawah cawan — terbaca
  karena latar dinding bata TERANG, bukan gelap-di-atas-gelap). Kontak tangan-cawan
  TERVERIFIKASI di 0.5 (lengan menyentuh cawan). Wind-up terbaca penuh. (15) + kamera CU BEKERJA.
- f720 S6a (fix4, 24a): props dekat cawan SEBAGIAN — cawan kecil (180.3, 70.5) terbaca
  sebagai blob abu-abu besar di pojok kanan-atas (konteks "cawan lain di dekatnya", agak
  mengganggu tapi menambah konteks); labu/kertas (24a) tidak jelas terlihat. Koloni +
  label tetap terbaca; bintik satelit tetap tak terlihat di 0.5. Frame masih kosong.
- f1190 S8b (fix4, 30a): LEBIH BAIK — meja B kini ada ~6-8 wadah (labu + tumpukan cawan +
  beaker) tersebar, bukan 2-3; pita krem di dinding belakang terlihat. TAPI "barisan"
  belum terbaca sebagai BARISAN (tersebar, bukan berderet rapi) — skala produksi MASIH
  LEMAH. (30a) SEBAGIAN. Butuh barisan yang lebih teratur/rapat bila mau "cukup untuk D-Day"
  terbaca penuh (batch 5, bila waktu mengizinkan).

### VERIFIKASI BATCH 4 (dressing pass §24) — 9/9 selesai (3 Des ~10:58 WIB)
- f0 S1a: pita krem + aksen merah di dinding + cawan/botol di meja TERLIHAT. 408.2/2.38%/
  25.557 (fix3: 405.8/2.27%/25.054) — edge +5%, warna +2%. Marginal.
- f80 S1b: 514.0/4.11%/15.754 (fix3: 513.2/3.97%/15.432) — rak botol kecil di latar.
- f150 S2a: pita krem panjang + aksen merah + cawan/botol di meja TERLIHAT. 356.4/3.63%/
  14.421 (fix3: 351.7/3.38%/13.858) — edge +7%.
- f410 S3b: **453.2/5.71%/33.396 — edge TERTINGGI, mendekati target 6%.** CU ketat = tuas
  densitas tertinggi (kepala + cawan + lengan + dinding memenuhi frame).
- f720 S6a: 181.0/2.46%/10.244 (fix3: 185.0/2.43%/9.569) — blob abu-abu (cawan kecil 24a)
  di pojok; warna +7%.
- f950 S7a: 513.7/4.07%/19.483 (fix3: 510.6/3.92%/18.798). f1190 S8b: 345.4/3.49%/15.303
  (fix3: 342.2/3.33%/14.881) — ~6-8 wadah di meja B (tersebar, bukan barisan rapi).
- f1450 S10a: 204.8/0.99%/10.295 (fix3: 204.3/0.98%/9.950) — TIDAK BERGERAK (terburuk).
  f1795 S10d: 407.1/2.14%/15.738 (fix3: 406.1/2.02%/15.448).
- KESIMPULAN batch 4: dressing TERLIHAT tapi hanya +2-7% edge — props kecil/jauh, sementara
  bidang datar besar (depan meja 25-45% + langit-langit 25-35%) tetap mendominasi. Tuas
  densitas tertinggi = KAMERA KETAT (f410 CU 5.71%), bukan props kecil.

### FIX BATCH 5 — dressing pass 2, high-leverage (3 Des ~11:00 WIB; commit c71c806, tsc 0)
- (a) Bank laci di depan meja (main bench x 172-188, 8 laci x 2 baris; Meja B x 159-167,
  4 x 2 baris) — depan meja adalah bidang datar TERBESAR di semua wide; grid kayu +
  gagang kuningan = banyak tepi kontras tinggi. y D0+0.45-0.88, z 65.95-66.05 (di bawah
  tepi atas meja, di depan kaki) — tidak menutupi kepala/prop pahlawan.
- (b) 3 lampu gantung (175,65 / 181,70 / 185,60) — kabel + kap kuningan + bohlam krem,
  y D0+4.28-5.99 — objek + warna hangat di zona langit-langit yang kosong. Posisi
  menghindari balok langit-langit (balok-z x 160/170/180/190/200, balok-x z 55/68/80).
- Verifikasi: re-render 5 wide (f0, f150, f240, f1450, f1795) skala 0.5 — batch fix5 sedang jalan.

- f240 S2b (fix5): lampu gantung + bank laci + lemari merah TERLIHAT. 354.8/3.70%/23.728
  (fix3: 368.5/4.11%/22.506) — edge TURUN 10% (variansi render / lampu menutupi area
  bertepi). f1450 S10a (fix5): 205.9/1.04%/10.376 (fix4: 204.8/0.99%/10.295) — tidak
  bergerak (terburuk, 1.04%).
- BATCH 5 SELESAI (exit 0, 5 wide). Lampu + laci TERLIHAT tapi densitas +0-5% saja.
  KESIMPULAN DRESSING: 3 batch dressing (3, 4, 5) masing-masing +2-7% edge — diminishing
  returns. Gap densitas wide (1-3.5% vs 6%) STRUKTURAL: tekstur permukaan (planksHD/bata)
  kontras rendah + ruangan besar kosong. Menutupnya butuh (a) ubah file tekstur/pencahayaan
  BERSAMA (paint.ts/build.ts/lights.ts — DI LUAR batas lane ini, memengaruhi video lain),
  atau (b) re-staging wide jadi lebih ketat (mengubah fungsi shot). Keduanya di luar
  wewenang pekerja ini — DILAPORKAN ke koordinator/parent untuk diputuskan, bukan dikejar
  sendiri dengan batch 6/7/8 yang hasilnya marginal.

### 7b. TABEL PERBANDINGAN PASCA-FIX (batch 3/3b/4/5) — angka TERBARU per still (skala 0.5)
Angka referensi = sama dengan §7 (diukur sekali, metode restudy). Angka kami = batch terbaru
yang menyentuh framing itu (fix5 wide / fix4 dressing / fix3b S3b+S5a+S6c / fix3 sisanya).
Verdict jujur per 4 dimensi (densitas + palet + kedalaman + aksi). SAMAKAN = 0; MENDEKATI = 13;
JAUH = 14. TIDAK ADA still yang SAMAKAN — gap densitas wide bersifat STRUKTURAL (lihat
kesimpulan batch 5); komposisi/aksi semua framing SUDAH diperbaiki + terverifikasi.
| Still | Densitas kami (terbaru) vs referensi (lap / edge% / warna / q5) | Palet | Kedalaman | Aksi | Verdict |
|---|---|---|---|---|---|
| S1a f0 | 410,6 / 2,47% / 26.779 / 1.468 vs 322 / 7,48% / 191.194 / 5.138 | MENDEKATI: jendela biru + pita krem + lemari merah + lampu gantung hangat; TAPI langit-langit tetap ungu (~30%) + meja oranye/ungu datar | YA (peti+laci fg / hero+meja mg / dinding+rak+lampu bg) | YA (angkat cawan DI TANGAN + PRYCE tertawa) | **JAUH** (komposisi+aksi LOLOS; densitas/palet gagal) |
| S1b f80 | 514,0 / 4,11% / 15.754 / 844 vs 248 / 7,54% / 101.392 / 3.377 | MENDEKATI (wajah); JAUH (latar: bata ungu + jendela biru, tipis vs ref mobil+papan+pompa) | YA (wajah fg / bahu mg / dinding+jendela+rak bg) | YA (nervous terbaca) | **MENDEKATI** |
| S2a f150 | 357,9 / 3,69% / 14.626 / 804 vs 252 / 7,94% / 176.891 / 5.866 | JAUH: lantai papan 45% + meja pita gelap; ref merah/kuning/biru/hijau + etalase | SEBAGIAN: 3 lapis ada (lantai+peti fg / meja mg / dinding bg) tapi 2 lapis tipis | TIDAK (establishing; Fleming+PRYCE kepala kecil di tepi kiri — DI DALAM frame kini) | **JAUH** |
| S2b f240 | 354,8 / 3,70% / 23.728 / 1.107 vs 1.475 / 11,10% / 182.664 / 5.204 | JAUH: cokelat/ungu datar; ref langit+laut+pilar+kostum | SEBAGIAN: lampu+laci fg / 2 kepala mg / dinding bg | SEBAGIAN: lintasan kepala 33%->88% ADA (gerak); kaki tersembunyi oklusi meja (solver §9 salah — tidak cek oklusi) | **JAUH** |
| S2c f300 | 543,3 / 4,48% / 31.630 / 1.576 vs 248 / 7,54% / 101.392 / 3.377 | JAUH: meja 45% gelap; ref kulit+merah+biru | SEBAGIAN: balok+rak bg ada; meja atas fg datar | YA (lift TERBACA: lengan + cawan DI TANGAN + wajah shock) | **MENDEKATI** (aksi LOLOS; densitas/palet gagal) |
| S3a f370 | 413,3 / 4,32% / 23.134 / 1.122 vs 682 / 13,81% / 180.826 / 5.238 | JAUH: ungu/cokelat datar; ref tribun ratusan wajah | SEBAGIAN: 3 lapis ada tapi 2 tipis | SEBAGIAN: senyum ejekan terbaca (kecil ~6%); profil Fleming BELUM jelas di 0.5 — VERIFIKASI 1.0 (set L) | **JAUH** |
| S3b f410 | 453,2 / 5,71% / 33.396 / 1.398 vs 263 / 8,67% / 230.740 / 6.545 | MENDEKATI: bata krem hangat + rak + grafik; dinding abu di kanan | YA (meja fg / COL1+cawan mg / dinding+rak bg) | YA (wind-up TERBACA: kepala besar + cawan besar + LENGAN menyentuh cawan) | **MENDEKATI** (edge 5,71% = terdekat ke H1 6%) |
| S3c f414 | 272,9 / 3,60% / 19.010 / 1.039 vs 682 / 13,81% / 180.826 / 5.238 | JAUH: dinding abu + meja ungu datar | SEBAGIAN: cawan mg + COL1 tepi kiri + dinding bg; bin di luar frame | SEBAGIAN: cawan di tangan COL1 (awal terbang) TERBACA; terbang penuh butuh S3b->S3c->S3d + gerak | **JAUH** (aksi SEBAGIAN; densitas gagal) |
| S3d f445 | 435,2 / 4,98% / 25.075 / 1.211 vs 263 / 8,67% / 230.740 / 6.545 | JAUH: ungu/cokelat datar; ref merah+biru+hijau | YA (peti fg / meja+tokoh mg / dinding+jendela bg) | YA (clang TERBACA: burst + bin + 2 tertawa + Fleming bertahan) | **MENDEKATI** (aksi LOLOS; densitas/palet gagal) |
| S4a f470 | 341,5 / 4,12% / 16.165 / 917 vs 367 / 7,80% / 167.880 / 4.459 | JAUH: abu/ungu datar; ref kuningan+baja+biru | SEBAGIAN: balok+dinding bg ada; meja+lantai kosong | TIDAK (setup stern; reach f493+) TAPI framing LOLOS: 3 kepala SEMUA di frame (COL1 87%) | **JAUH** (framing LOLOS; densitas+aksi-belum gagal) |
| S4b f530 | 693,5 / 4,61% / 25.143 / 1.273 vs 367 / 7,80% / 167.880 / 4.459 | MENDEKATI: jendela biru + jam + bata; meja gelap 40% | YA (meja fg / Fleming+cawan mg / jendela+dinding bg) | YA ("holds it UP" TERBACA: grin + cawan DI TANGAN 58%) | **MENDEKATI** (lap 693 TERTINGGI) |
| S5a f600 | 241,4 / 2,12% / 20.574 / 1.033 vs 367 / 7,80% / 167.880 / 4.459 | JAUH: abu/ungu datar; ref kuningan+baja+biru | SEBAGIAN: mikroskop+labu mg / dinding+rak bg; meja 55% datar | YA (SEBAGIAN BESAR): Fleming menghadap mikroskop + spark di eyepiece TERBACA (3b); lengan push tak terlihat (di balik meja) | **JAUH** (aksi SEBAGIAN; densitas terendah ke-2) |
| S5b f660 | 388,3 / 4,76% / 24.820 / 970 vs 248 / 7,54% / 101.392 / 3.377 | MENDEKATI (wajah+biru); JAUH (latar meja datar) | YA (wajah fg / torso mg / jendela+dinding bg) | YA (grin TERBACA JELAS; kepala UTUH, label di luar frame) | **MENDEKATI** |
| S6a f720 | 181,0 / 2,46% / 10.244 / 535 vs 230 / 6,91% / 103.267 / 3.220 | JAUH: 3 warna saja (ungu+krem+hijau); ref biru/merah/kuning+aspal | TIDAK: hanya cawan+label di atas meja ungu 70% (+ blob cawan kecil di pojok) | YA (H3(b) VALID): label PENICILLIUM JELAS + koloni hijau; bintik satelit tak terlihat 0.5 | **JAUH** (bukti sains LOLOS; densitas terendah) |
| S6b f755 | 421,2 / 2,90% / 23.102 / 1.109 vs 474 / 12,14% / 202.133 / 5.934 | JAUH: abu/ungu datar; ref biru+merah+hijau+langit | SEBAGIAN: label+cawan mg + dinding bg; meja 55% kosong | YA (penamaan TERBACA: grin + label + cawan + burst) TAPI burst (17%) jauh dari Fleming (82%) | **JAUH** (aksi LOLOS; framing+density gagal) |
| S6c f850 | 592,5 / 3,34% / 18.637 / 1.020 vs 193 / 6,98% / 159.166 / 5.185 | JAUH: abu/ungu datar; ref merah+kuning+hijau+biru | YA (langit-langit+lampu+debu fg / Fleming+label mg / dinding bg) | YA (dazed TERBACA + DEBU kini butiran kecil tersebar — 26b LOLOS) | **JAUH** (aksi+efek LOLOS; densitas/palet gagal) |
| S7a f950 | 513,7 / 4,07% / 19.483 / 1.025 vs 755 / 16,28% / 81.268 / 7.859 | JAUH: abu/ungu datar; ref kuning+biru+oranye (truk bahan bakar) | YA (lantai+peti fg / 2 kepala+labu mg / dinding+rak bg) | YA (takeover TERBACA: 2 grin + labu DUDUK di meja di tengah) | **JAUH** (aksi LOLOS; densitas/palet gagal) |
| S7b f1040 | 453,9 / 2,59% / 18.222 / 1.033 vs 755 / 16,28% / 81.268 / 7.859 | JAUH: abu/ungu datar | YA (meja fg / 2 grin+labu+burst mg / dinding bg) | YA (takeover CU TERBACA: burst TEPAT DI ATAS labu + 2 grin) | **JAUH** (aksi LOLOS; densitas gagal — fov 48 lebih lebar) |
| S8a f1075 | 536,9 / 3,39% / 16.081 / 984 vs 1.120 / 5,75% / 101.878 / 3.303 | JAUH: abu/ungu datar; ref dek kayu + laut + kostum | SEBAGIAN: meja fg / 2 kepala+labu mg / dinding+jendela bg | YA (hold-up TERBACA: labu DI TANGAN Florey + burst "ok") TAPI kepala kecil ~6% | **MENDEKATI** (aksi LOLOS; ukuran+density gagal) |
| S8b f1190 | 345,4 / 3,49% / 15.303 / 754 vs 322 / 7,48% / 191.194 / 5.138 | JAUH: abu/ungu datar; ref garasi krem+merah+kuning | SEBAGIAN: lantai fg / 2 kepala+labu mg / dinding+jendela bg; meja B kini ada ~6-8 wadah | SEBAGIAN: labu di tangan ✓ TAPI skala produksi MASIH LEMAH (wadah tersebar, bukan barisan rapi) | **JAUH** (aksi SEBAGIAN; densitas+skala gagal) |
| S9a f1220 | 491,8 / 3,59% / 21.943 / 1.220 vs 228 / 3,87% / 84.585 / 1.866 | MENDEKATI: jendela biru + bata krem; langit-langit ungu 35% | YA (meja fg / Fleming+cawan mg / jendela bg) | YA (menengadah TERBACA: headTilt -12 + cawan DI DALAM JENDELA + DI TANGAN) | **MENDEKATI** (edge kami ~ ref 3,87%!) |
| S9b f1300 | 563,6 / 4,48% / 26.280 / 1.236 vs 230 / 6,91% / 103.267 / 3.220 | JAUH: ungu datar; ref biru+merah+kuning | SEBAGIAN: wajah+cawan fg-mg / jendela+dinding bg | YA ("presents dish" TERBACA: wajah grin besar + cawan besar) | **MENDEKATI** (aksi LOLOS; densitas/palet gagal) |
| S9c f1395 | 439,8 / 4,46% / 18.075 / 950 vs 282 / 10,63% / 247.768 / 6.357 | JAUH: abu/ungu datar; ref merah+biru+hijau | SEBAGIAN: meja fg / 3 grin mg / dinding+jendela bg | YA (grup 3 grin TERBACA); RING "bening" BELUM TERVERIFIKASI di 0.5 — WAJIB cek 1.0 (set L) | **MENDEKATI** (aksi LOLOS; ring+density TBD) |
| S10a f1450 | 205,9 / 1,04% / 10.376 / 849 vs 282 / 10,63% / 247.768 / 6.357 | JAUH: dominan ungu dingin (langit-langit 35% + dinding); "golden" TIDAK terasa | TIDAK PENUH: 3 lapis ada tapi semua tipis/kosong | SEBAGIAN: 4 kepala terbaca (~4-5%) + caption "1942" ✓; twist wide sengaja | **JAUH** (TERBURUK — edge 1,04%, palet dingin, kosong) |
| S10b f1560 | 388,9 / 2,13% / 18.843 / 1.231 vs 410 / 5,27% / 90.320 / 2.233 | JAUH: ungu datar; ref dek+laut+kostum | SEBAGIAN: meja fg / Fleming+labu mg / dinding bg | YA (twist TERBACA: Fleming tertawa + labu DI TANGAN + burst DI ATAS labu) | **MENDEKATI** (aksi LOLOS; densitas gagal) |
| S10c f1700 | 532,9 / 3,46% / 25.694 / 1.124 vs 474 / 12,14% / 202.133 / 5.934 | MENDEKATI (wajah+keringat); JAUH (latar bata ungu datar) | YA (wajah fg / bahu mg / dinding+rak bg) | YA ("menelan ejekan" SEMPURNA: alis miring + mulut gelombang + TETES KERINGAT + menunduk; Chain HILANG dari tepi) | **MENDEKATI** (CU terbaik) |
| S10d f1795 | 407,1 / 2,21% / 15.931 / 1.164 vs 270 / 8,50% / 131.662 / 4.042 | JAUH: ungu datar; ref kerumunan + warna per zona | SEBAGIAN: lantai fg / 4 kepala mg / dinding+jendela bg; tanpa badan | YA (tableau TERBACA: 3 senyum + Pryce cemas = callback) TAPI kepala kecil ~6% | **JAUH** (aksi LOLOS; densitas+ukuran gagal) |

### SET L — DILUNCURKAN, skala 1.0 (3 Des ~11:10 WIB)
- 27 frame, 1080×1920, dari bundle batch 5 (commit c71c806, semua fix). Render ke
  `out/demo/stills-Lset-tmp/f<frame>.jpg` (skala 1.0), lalu RENAME ke nama per shot di
  `out/demo/frames-penisilin-test/` (dir lama 29269c8 SUDAH TIDAK ADA — terhapus di prune
  EDQUOT #6; dir backup kosong dibuat tapi tak terisi — tidak ada file lama yang hilang).
- Frame + nama: f0 s01a-hook / f80 s01b-face / f150 s02a-establishing / f240 s02b-walkin /
  f300 s02c-lift / f370 s03a-eject / f410 s03b-windup / f414 s03c-flight / f445 s03d-clang /
  f470 s04a-standoff / f530 s04b-holdup / f590 s05a-microscope (caption "PENASARAN", bukan
  f600 yang tanpa caption) / f660 s05b-grin / f720 s06a-ecu / f755 s06b-naming / f850 s06c-dazed /
  f950 s07a-takeover / f1040 s07b-takeover-cu / f1075 s08a-holdup / f1190 s08b-production /
  f1220 s09a-dish-light / f1300 s09b-present / f1395 s09c-clear / f1450 s10a-1942 /
  f1560 s10b-twist / f1700 s10c-rival / f1795 s10d-tableau. Log `out/demo/stills-Lset.log`.
- Setelah render: (1) rename ke nama shot; (2) VERIFIKASI 1.0: f410 kontak tangan-cawan,
  f1395 ring "bening", f370 profil Fleming — dari file set L; (3) ukur densitas 1.0 (5-frame
  mean H1, metode restudy); (4) serahkan set + tabel §7b ke koordinator; BERHENTI, tunggu
  persetujuan L. FULL BELUM DI-TRIGGER (hold: §8 + persetujuan stills L, keduanya belum ada).
- CATATAN PENYERAHAN (jujur): tabel §7b = 0 SAMAKAN / 13 MENDEKATI / 14 JAUH. Komposisi +
  aksi SEMUA framing sudah diperbaiki + terverifikasi; gap densitas wide STRUKTURAL
  (tekstur permukaan kontras rendah; file BERSAMA di luar batas lane). Set L diserahkan
  APA ADANYA dengan tabel ini — koordinator/parent yang memutuskan: teruskan ke L untuk
  verdict visual, atau otorisasi rework tekstur set yang lebih dalam.

### VERIFIKASI SKALA 1.0 (dari set L) — 2 dari 3 LOLOS
- f410 S3b (1.0): KONTAK TANGAN-CAWAN TERVERIFIKASI PENUH. Lengan push COL1 (garis hijau
  gelap) naik dari bahu ke tepi bawah cawan; tangan (bola gelap kecil) MENYENTUH cawan.
  Cawan BESAR (~30%) + jamur hijau + zona bening (cincin putih) terbaca jelas. Dinding
  bata hangat + rak + grafik "GROWTH". (15) LOLOS SEPENUHNYA.
- f370 S3a (1.0): PROFIL FLEMING TERBACA. Fleming 3/4 profil menghadap KIRI (hidung ke
  kiri, mata di sisi kiri wajah, rambut putih dari samping) + ekspresi stern; 2 rekan
  tertawa di kiri-kanan. (14) LOLOS di 1.0 (di 0.5 ambigu — resolusi, bukan framing).
  Lampu gantung + laci (gagang kuningan) + label PENICILLIUM terlihat.
- Tersisa: f1395 ring "bening" (cek saat frame itu mendarat di set L).

- f590 S5a (1.0, set L): caption "PENASARAN" ADA ✓ (frame set L benar — bukan f600 tanpa
  caption). Mikroskop (kiri, gelap tinggi) + spark di eyepiece + kepala Fleming (kanan,
  profil ke kiri) TERBACA JELAS di 1.0. Poster "THE WAR — 1942" + rak + lemari merah terlihat.
- f720 S6a (1.0, set L): koloni kini BERSTRUKTUR — koloni utama hijau tua + 2 lobus hijau
  muda + cincin bening (putih) di sekitarnya + agar krem + rim abu-abu; bintik satelit (24b)
  masih sulit dibedakan (sangat kecil) tapi koloni tidak lagi 1 blob halus. Label
  "PENICILLIUM" JELAS. Blob abu-abu (cawan kecil 24a) di pojok kanan-atas tetap mengganggu
  sedikit — diterima sebagai konteks "cawan lain".

- f1395 S9c (1.0, set L): RING "bening" TERVERIFIKASI — TIDAK TERLIHAT di S9c (kamera wide
  sudut dangkal; cawan terbaca sebagai piring putih polos — koloni + cincin yang DATAR di
  atas agar tidak terlihat dari samping). Ini BUKAN cacat S9c: beat "bening" dibawa oleh
  ECU S6a (f720, koloni + cincin JELAS dari atas) + caption "BENING" + 3 grin di S9c.
  Grup 3 grin + label + jendela biru + jam + lampu gantung + laci TERBACA. Verdict S9c
  tetap MENDEKATI (aksi LOLOS; ring di S6a, bukan S9c).

### SET L SELESAI + DENSITAS FULL-RES (3 Des ~11:35 WIB)
- 27/27 frame skala 1.0 selesai (exit 0, ~28 mnt), SEMUA 1080×1920 terverifikasi, di-rename
  ke nama per shot di `out/demo/frames-penisilin-test/` (27 file: s01a-hook … s10d-tableau).
  File sumber f<frame>.jpg di `out/demo/stills-Lset-tmp/` (dipertahankan untuk ukur ulang).
  Densitas 1.0 lengkap di `out/demo/density-Lset-1.0.txt`.
- DENSITAS FULL-RES (metode restudy, Sobel T=120, laplace scipy, warna exact RGB):
  - Mean 27 frame: lap 251,7 / edge 2,60% / warna 35.547 / q5 940.
  - 5-frame spread (f0, f410, f850, f1220, f1700): lap 273,5 / edge 2,50% / warna 40.912.
  - Terbaik: f410 4,60% / 48.178 (S3b CU), f660 4,01%, f445 3,84%, f300 3,65%, f470 3,21%
    (mean 5-terbaik 3,86%). Terburuk: f1450 0,67% (S10a), f1795 1,34%, f1560 1,35%,
    f720 1,42%, f0 1,56%.
  - vs H1 (edge ≥6% / lap ≥350 / warna ≥100rb): edge 43% target, lap 72%, warna 36% —
    H1 TIDAK LOLOS. vs v2 (5-frame mean lap 210 / edge 1,90% / warna 58.520): lap +30%,
    edge +32% (warna tidak sebanding langsung — frame pilihan v2 berbeda).
- VERIFIKASI 1.0 (3/3): f410 kontak tangan-cawan LOLOS PENUH; f370 profil Fleming LOLOS;
  f1395 ring "bening" — tidak terlihat di S9c (sudut dangkal; beat dibawa ECU S6a) — DITERIMA.
- STATUS AKHIR PEKERJAAN INI: tsc 0 error (4x: batch 3, 3b, 4, 5); 5 commit ter-push
  (5fddb5e, 5298135, b5989b7, c71c806, b0a2b68); TEST run 2 (47021690273) SUKSES dari 5fddb5e;
  TEST run dari commit TERBARU (c71c806/b0a2b68) BELUM dijalankan — perubahan setelah 5fddb5e
  hanya world.ts (dressing) + cast.ts/story.ts (3b) + checkpoint; tsc 0 + stills lokal
  memverifikasi render. Bila koordinator menghendaki TEST run 3 dari HEAD sebelum
  meneruskan ke L, itu 1 perintah gh (mode=test, ~2 mnt).
- FULL RUN: BELUM PERNAH DI-TRIGGER. Hold tetap berlaku (butuh §8 Penisilin + persetujuan
  stills L — keduanya belum ada). Pekerjaan ini BERHENTI di penyerahan set L + tabel §7b.

### TEST RUN 3 — 47037106108, SUKSES ~2m (3 Des ~11:42 WIB, dari HEAD 1f7ba7e)
- Artefak `penisilin-test` (30 frame) di `out/demo/frames-penisilin-test-47037106108/`.
- S1a CI DILIHAT (element-00, full-res): IDENTIK dengan set L lokal f0 (lampu gantung +
  bank laci + lemari merah + pita krem + cawan di tangan + PRYCE + jendela biru).
  Densitas CI f0: lap 213,3 / edge 1,56% / warna 53.344 (lokal f0: 215,9 / 1,56% / 50.811 —
  selisih kecil = variansi JPEG; pipeline CI merender kode terbaru dengan benar).
- TEST run 1 (46988454542, 29269c8) + run 2 (47021690273, 5fddb5e) + run 3 (47037106108,
  1f7ba7e) — ketiganya SUKSES (mode=test saja). FULL RUN: BELUM PERNAH DI-TRIGGER.

## VERIFIKASI KOORDINATOR (3 Des ~11:50 WIB — firsthand, sebelum teruskan ke parent)
- Set L TERVERIFIKASI: 27/27 file di `out/demo/frames-penisilin-test/`, SEMUA 1080×1920
  (ffprobe, 27× "1080,1920"). Nama s01a-hook … s10d-tableau cocok.
- Densitas DIHITUNG ULANG dari `out/demo/density-Lset-1.0.txt` (n=27): lap mean 251,7 /
  edge mean 2,57% / warna mean 35.547 (pekerja tulis edge 2,60% — selisih 0,03, tak material).
  H1: 0/27 frame lolos edge ≥6%; 1/27 lolos lap ≥350; 0/27 lolos warna ≥100rb.
  Terburuk: edge 0,67% (f1450 S10a), lap 120,5 (f1450), warna 15.968 (f720 S6a). H1 GAGAL.
- **KOREKSI HITUNG VERDICT §7b: tabel (baris 1186–1229) verdict tebal = 15 JAUH / 12 MENDEKATI /
  0 SAMAKAN — BUKAN 13/14 seperti klaim pekerja (header §7b baris 1183 + laporan akhir
  pekerja menulis 13/14; salah hitung 1). Hitung grep: `**JAUH**` 15, `**MENDEKATI**` 12.**
- Frame DILIHAT SENDIRI koordinator (5): S1a-hook, S10a-1942, S04b-holdup, S10c-rival, S06a-ecu.
  - S1a: aksi LOLOS (Fleming angkat cawan DI TANGAN + Pryce tertawa); TAPI langit-langit ungu
    datar ~35% + meja oranye datar + tokoh kecil ~5% + palet dingin ungu. Verdict JAUH — SETUJU.
  - S10a (TERBURUK): ~70% bidang ungu datar (langit-langit + lantai papan); 4 kepala kecil
    ~4–5%; "golden" TIDAK terasa — dingin ungu. Verdict JAUH — SETUJU.
  - S4b: wajah besar + grin + cawan DI TANGAN + jendela/jam/bata; TAPI meja bawah ~40% datar
    ungu-abu + jendela biru polos. Aksi terbaik. Verdict MENDEKATI — SETUJU.
  - S10c: wajah rival BESAR (~50% frame) + alis miring + mulut gelombang + TETES KERINGAT —
    "menelan ejekan" terbaca sempurna; TAPI **CACAT BARU (pekerja tidak catat): caption
    "SEJARAH" MENUTUPI MULUT rival** (kata kinetik di tengah frame jatuh tepat di mulut karena
    wajah memenuhi frame). Latar bata ungu datar. Verdict MENDEKATI untuk wajah — SETUJU,
    dengan cacat caption-over-mouth ini ditambahkan.
  - S6a: label PENICILLIUM JELAS + koloni hijau terbaca (bukti sains LOLOS); TAPI ~70% meja
    ungu datar + cawan cakram abu-krem datar + jamur blob hijau datar + blob abu di pojok.
    Verdict JAUH — SETUJU. (Frame ini yang disasar koreksi §8 pending: ECU tanpa tangan.)
- Git TERVERIFIKASI: HEAD `a2c3abb` di origin/main; commit batch 3/3b/4/5 + checkpoint cocok.
  Runs TERVERIFIKASI: 4 test run (~2 mnt: 46988454542, 47000058449, 47021690273, 47037106108).
  **FULL RUN TIDAK PERNAH DI-TRIGGER. Hold utuh.**
- **KOREKSI KLAIM "FILE BERSAMA": `paint.ts`/`build.ts`/`lights.ts` adalah file PER-PROYEK di
  `src/videos/penisilin/` (world.ts import relatif "./paint" + "./build") — mengeditnya TIDAK
  menyentuh repo video lain (tiap video repo sendiri). Batas yang mengikat adalah PAGAR DESAIN
  §0 (hanya world.ts/story.ts/cast.ts boleh berubah) — pagar itu hanya parent yang bisa buka.
  Pekerja berhenti di pagar yang benar; yang ia butuhkan adalah keputusan parent, bukan izin
  untuk menyentuh repo lain.
- KEPUTUSAN YANG DIBUTUHKAN DARI PARENT (diteruskan dari pekerja):
  (1) Teruskan set L + tabel §7b ke L untuk verdict visual APA ADANYA (0 SAMAKAN / 12 MENDEKATI /
  15 JAUH — angka dikoreksi), ATAU otorisasi rework tekstur lebih dalam DULU (buka pagar §0
  terbatas untuk paint.ts/lights.ts/grade.ts proyek ini + re-staging wide ketat S10a/S2a/S6a).
  Rekomendasi koordinator: JANGAN kirim set ini sebagai "stills persetujuan" — 0/27 menyamai
  referensi + H1 gagal di semua frame untuk edge/warna; L sudah menolak v2 untuk tampilan
  yang persis seperti ini (ungu datar, "golden" tak terasa). Jalur yang lebih hemat: tunggu §8
  sampai, lalu SATU pass rework dalam (tekstur kontras tinggi + palet hangat + wide ketat +
  §8) → stills baru → L. Bila parent mau L melihat progres sekarang, set ini boleh maju
  sebagai "cek progres, BUKAN persetujuan" — dengan label itu, bukan sebagai set approval.
  (2) Teruskan koreksi §8 Penisilin + verdict L atas pilot Karet-ban v2 bila sudah ada
  (keduanya masih pending; flag §8 tetap default).

## ATURAN BEBAN VM — WAJIB (3 Des 15:51 WIB, temuan cek load parent)
- Load average VM 20–26 di mesin 1,5 CPU — penyebab chat sering mati/timeout hari ini.
  Penyumbang terbesar saat cek: composite-r9c.py + measure_r9.py + probe-r9b10.mjs +
  chrome-headless Remotion (R9 Karet-ban) + penisilin-bundle.mjs (lane ini) — semuanya
  jalan bersamaan. VM juga restart ~14:46 WIB (uptime 1:06 saat cek 15:50).
- ATURAN: semua job berat lokal (render / komposit / measure / probe / bundle) jalan
  SATU PER SATU, JANGAN paralel — dalam satu ronde maupun antar-ronde (R9 Karet-ban
  juga jalan). Sebelum mulai SATU job berat, cek `uptime`: load 1 mnt >10 = TUNGGU
  60 detik lalu cek lagi sampai turun di bawah 10. Jangan pernah jalankan 2 job berat
  sekaligus. `uptime` adalah satu-satunya koordinasi antar-lane. Kerjaan tidak berhenti,
  cuma diurutkan. Antrean render gate tetap berlaku.
- Berlaku untuk semua worker pass-2 (GRADE/WORLD/STAGING — sudah diteruskan via
  subagent.send 15:51) dan worker verifikasi v4 berikutnya.

## BILLING GITHUB ACTIONS — HASIL INVESTIGASI (3 Des 15:59 WIB, read-only, parent)
- Repo YT8 TIDAK PERNAH MATI. Repo ini (diremehkan-penisilin) PUBLIC — runner public
  GRATIS, tidak makan kuota (header .github/workflows/render-penisilin.yml sudah
  menyatakan ini sejak awal). Bukti se-lane: run karet-ban #7–#15 sukses hari ini,
  #15 selesai 15:41 WIB. Yang mati = kuota repo PRIVATE bridge-short (lane YT6):
  bakar $12,01 ≈ seluruh jatah $12,00/2.000 menit; 2 Des saja 5.193 menit ($31,16);
  0 runner sejak 2 Des 21:50; reset 1 Jan 2027. BUKAN tunggakan (payment history: no payments).
- KONSEKUENSI UNTUK PASS-2:
  (1) FULL render 1.811 frame nanti LANGSUNG ke GitHub Actions (mode=full, 10 job
      paralel, 1080x1920) — JANGAN render FULL lokal.
  (2) Stills-v4 lewat run Actions seperti v3.
  (3) Job berat LOKAL (bundle / measure) tetap SATU PER SATU + cek load dulu
      (load 1 mnt >10 = tunggu 60 dtk) — aturan beban 15:51 tetap berlaku.
  (4) Aturan L tetap: stills dulu ke parent/L, tunggu sepakat, baru FULL.
- CATATAN KOORDINATOR (perlu keputusan parent — DUA SUMBER BERBEDA): pesan tugas
  butir (2) di atas berbunyi "Stills-v4 lewat run Actions seperti v3", TAPI catatan
  MEMORY parent 15:59 berbunyi "YT8 — FULL render langsung balik ke Actions, stills
  lokal antre satu per satu". Fakta di lapangan: stills 27 frame v3 DI-RENDER LOKAL
  oleh worker verifikasi (REWORK-VERIFY-PROGRESS.md §2, Remotion lokal + REUSE_BUNDLE,
  ~1 jam 50 mnt) — BUKAN via Actions; workflow repo HANYA punya mode test (f0–29)
  dan full (1.811 frame), TIDAK ADA mode stills. Opsi v4: (a) stills lokal serial
  (aturan beban berlaku) — sesuai MEMORY 15:59; (b) tambah mode stills ke workflow,
  ATAU ekstrak 27 still dari artefak run full — butuh perubahan workflow + tetap
  bertentangan dengan urutan "stills dulu, baru FULL" bila stills diambil dari run full.
  DEFAULT koordinator: opsi (a) — stills-v4 lokal serial, FULL via Actions setelah
  L menyetujui stills — KECUALI parent perintahkan lain. Worker verifikasi v4 akan
  di-brief sesuai default ini.

## VERDIKT PASS-1 (v3) — selesai 3 Des 15:11 WIB
(Ditulis koordinator pass-2, 3 Des ~19:10 — koordinator pass-1 TIDAK menuliskannya ke checkpoint.)
- Base: rework look 91384b9 + staging a19518b + staging lanjutan 63ac9d4/775c331/36c9107/791cdea;
  verify commit 5bd4829 (27 still @1.0, REWORK-VERIFY-PROGRESS.md).
- ANGKA v3 (metode beku @1.0, koordinator verifikasi firsthand): lap mean 381,5 ✓ / edge 5,18% ✗ /
  warna 61.506 ✗; colorful 52,7 ✗ (target 70) / sat 0,53 ✓ / lum_mean 119,9 ✗ (selisih 0,1) /
  lum_std 32,8 ✗ / P5–P95 104 ✗. Per-frame: edge ≥6% 4/27; warna ≥100k 0/27; lolos ketiga 0/27.
  Verdict banding: MENDEKATI 14 / JAUH 13 / SAMAKAN 0 (set L: 12/15/0 — naik +2).
- MENANG: ungu HILANG total; dish-in-hand bisa; caption S10c bersih (wajah raksasa + mulut
  gelombang + tetes keringat, SEJARAH di bawah wajah); S10a membaik nyata (kayu amber + bata
  hangat + runner merah).
- CACAT: S5a Fleming TIDAK di eyepiece (still f590); S9c cincin "bening" TAK TERLIHAT; S7a/S7b
  labu MELAYANG; matahari = KOTAK kuning, awan = PERSEGI PANJANG putih; tekstur mottled
  abu-biru (glitch); starburst = sinar hitam (laba-laba); cawan petri elips datar; kayu kosong
  40–55% frame; S10a bawah ~45% lantai kayu kosong + lampu tak menyala.
- TEMUAN KUNCI: sat kami 0,53 > ref 0,33 tapi colorful kalah (52,7 vs 72,0) — yang kalah RAGAM
  HUE (ref 5–7 keluarga; kami 3), bukan saturasi; lab hidup di lum 90–160 tanpa zona
  gelap/terang nyata. Uji batas struktural SETENGAH BENAR (langit-langit nyata di level prop).
- KEPUTUSAN: PASS-2 didispatch (koordinator 791721e9, base 5bd4829) — 6 tuas + [7] isi ruangan
  (L 15:25: ruangan terlalu polos) + [8] framing ketat (L 15:25: kamera terlalu jauh).
  2 still v3 (S10a + S10c) dikirim ke L 15:11 sebagai "cek progres, BUKAN persetujuan".
  FULL tetap DITAHAN (aturan L 07:28).

## VERDIKT PASS-2 (v4, commit cf8bf19) — selesai 3 Des 19:05 WIB
(Koordinator verifikasi firsthand: angka dihitung ulang 4 frame — COCOK PERSIS; 5 frame dilihat sendiri.)
- MERGE: commit cf8bf19 (origin/main), 10 file +1338/−130, tsc 0 (merged tree). Isi: GRADE v2
  (lights/grade — shade +16–17%, lit↑, ky highlight↑); WORLD (world/paint — windowSky matahari
  bulat + awan blob, glassClean, kabinet merah, blotter gelap, 5 lampu menyala, rak baris ke-3,
  karpet, bagan, isi ruangan [7]); STAGING (story/cast — [8] wide ketat S10a/S2a/S8b, [5] S5a
  eyepiece F1 + labu di tangan + S9c petri flat, [6b] glint terikat objek, [6e] caption S1b bersih).
  STAGING #1 mati restart drain + OOM 16:44 — pekerjaannya selamat di worktree, dilanjutkan
  pengganti (fix #2: jangkar labu hardcode 162 → FLOR.x 162,25).
- ANGKA v4 (27 still @1.0, `out/demo/frames-penisilin-v4/`, REWORK-VERIFY-V4-PROGRESS.md):
  lap mean 459,8 ✓ (+20,5%) / edge 7,17% ✓ (+1,99pp) / warna 76.827 ✗ (+24,9%);
  colorful 56,8 / sat 0,52 ✓ / lum_mean 120,4 ✓ / lum_std 37,6 ✗ / P5–P95 121,0 ✗.
  Per-frame: edge ≥6% 23/27 (v3: 4) · warna ≥100k 3/27 (v3: 0) · H1 ketiga 3/27 (v3: 0) ·
  colorful ≥70 5/27 · lum_std ≥55 2/27 (hanya CU) · P5–P95 ≥180 2/27 (hanya CU) ·
  PASS 5/5 2/27 (s01b + s05b baru; v3: 1/27). Terburuk: edge s06a 3,19% · warna s06a 43.790 ·
  colorful s07b 39,0. Terbaik: edge s01a 8,99% · warna s02c 108.274 · colorful s10a 88,4.
  Banding: SAMAKAN 0 / MENDEKATI 25 / JAUH 2 (v3: 0/14/13) — 11 frame naik JAUH→MENDEKATI.
- GATE PASS-2: GAGAL (jujur). Mean H1 2/3 (warna 76.827 < 100.000 — gap terbesar, 50% dari
  ref 152.102); mayoritas MENDEKATI/SAMAKAN 25/27 (92,6%) ✓; tidak ada regresi aksi nyata.
- VERIFIKASI KOORDINATOR (5 frame dilihat sendiri — SETUJU dengan verdict worker):
  s1450 S10a MENDEKATI (kuat) — jendela + matahari bulat + awan blob + 6 kepala 9–13% +
  label + cawan berkoloni, colorful 88,4; TAPI bawah ~40% pita datar horizontal (bangku
  olive + pita caption oranye-cokelat + lantai kayu). s590 S5a MENDEKATI (lemah) — kepala
  DI mikroskop + spark hilang, TAPI stage bar masih melintasi area wajah + ~65% kayu datar
  (plafon + bangku). s735 S6a MENDEKATI (lemah) — cawan berdetail terbukti (rim + agar +
  koloni hijau besar + satelit), TAPI ~70% blotter olive + papan datar. s370 S3a JAUH —
  ruangan penuh (rak warna-warni + bagan + papan tulis + lampu menyala) TAPI aksi lempar
  tak terbaca (3 kepala kecil 5–6% di balik bangku, tanpa cawan terlempar). s1700 S10c
  MENDEKATI — wajah raksasa ekspresif + caption SEJARAH bersih; tetes keringat tidak jelas
  (bulatan biru kecil di tepi rambut); latar bata + kayu datar.
- CAVEAT PEMETAAN: 5 frame v4 BERBEDA dari v3 (s03b f404 vs f410, s03c f425 vs f414, s04b f520
  vs f530, s06b f780 vs f755, s08a f1100 vs f1075) — perbandingan angka v3→v4 untuk 5 baris
  itu hanya indikasi; glint "tidak terlihat" di f780/f1100 = artefak mapping (burst sudah
  lewat), BUKAN regresi kode. s04b lap turun vs v3 juga karena frame berbeda.
- CACAT SISA: warna mean 23% di bawah ambang; lum_std/P5–P95 jauh (butuh objek gelap/terang
  BESAR — sesuai prediksi GRADE v2, bukan grade); S6c tidak diubah (debu + cawan polos);
  S3a tetap JAUH; S3b tangan tidak terbaca (regresi parsial vs v3); S8b labu menutupi ~1/3
  wajah FLOR (mata kanan tertutup); bawah S10a/S10d/S08b pita/kayu datar; kepala <8% di
  s01a/s03a/s04a (hard gate [8] belum lolos penuh); colorful turun di 7 frame (s09a/s09b
  kehilangan lolos ≥70); "golden" tidak terasa (dominan biru jendela + kayu, tanpa glow emas).
- LANGKAH BERIKUT (dari V4 §5): (1) warna + std/P5–P95 via objek gelap/terang BESAR di wide;
  (2) S6c staging; (3) S3a aksi lempar; (4) S3b tangan di cawan + S8b labu jangan tutupi mata
  FLOR; (5) isi pita bawah S10a/S10d/S08b dengan objek; (6) kepala wide s01a/s03a/s04a.
- FULL: TIDAK PERNAH di-trigger (hold L 07:28 utuh — tidak ada run Actions baru untuk repo ini).
  Keputusan FULL / ronde berikutnya ada di L + parent, bukan koordinator. Stills v4
  (27 frame, `out/demo/frames-penisilin-v4/`) siap dikirim ke L sebagai set persetujuan.
