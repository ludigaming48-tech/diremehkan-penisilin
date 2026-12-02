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
