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
- [ ] tsc NOL error + commit + push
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
