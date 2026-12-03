# REBUILD VISUAL — Penisilin #1 v3 (REBUILD-V3-DESIGN.md)

Koordinator: subagen rebuild Penisilin v3 (sesi 3f5a57ca). Ditulis 3 Des 05:20 WIB.
Otoritas: umpan balik L 3 Des 05:03–05:06 ("grafik jelek, tekstur beda, shot itu-itu saja,
karakter cuma jalan tidak berakting") + perintah target 5 video 2 Des 20:39.
Referensi: `youtube-learn/timeless-race/STUDY-TIMELESS-RESTUDY.md` (13 scene / 13 setup / 0 ulang;
akting tiap scene; 2 klaster cepat 3 shot <1 dtk; frame padat prop; caption putih tebal outline hitam).
QA v2: `project/QA-V2-REPORT.md`. Naskah: `research/01-penisilin/script-v2.txt` (165 kata).

## 0. ATURAN KERAS (jangan dilanggar)

- VISUAL SAJA. Naskah / VO / timing / audio / TOTAL=1811 / SHOTS / SNAP=51.40 / FLASH_AT=114 /
  XFADE / words.ts / audio/mix.wav TIDAK BERUBAH. Shot boundaries tetap:
  S1 0–114, S2 114–358, S3 358–456, S4 456–574, S5 574–692, S6 692–867, S7 867–1059,
  S8 1059–1207, S9 1207–1400, S10 1400–1811.
- File yang BOLEH diubah: `world.ts` (set lab), `story.ts` (CAMS + DOF saja),
  `cast.ts` (stage() saja). JANGAN ubah: lights.ts, grade.ts, toon.ts, Bridge.tsx, Root.tsx,
  workflow, chunks.py, package.json, SHOTS timing. Bila satu aksi MUSTAHIL di kit, dekati
  dengan pose+prop+ekspresi dan CATAT di checkpoint (jangan diam-diam menghilangkan beat).
- Caption TETAP putih tebal outline hitam (Bridge.tsx sudah begitu — JANGAN emas).
- Bridge.tsx SUDAH BERSIH (tanpa manual fx.ink.dispose() — ada komentarnya). Verifikasi lagi
  sebelum push; jangan sentuh baris itu.
- Checkpoint ke `REBUILD-V3-CHECKPOINT.md` tiap langkah besar (runtime sering restart dan
  membunuh agen tanpa jejak). Git: kerja di main repo `ludigaming48-tech/diremehkan-penisilin`,
  commit tiap milestone dengan pesan jelas.

## 0.5. KOREKSI KERAS L 05:14 (tambahan, berlaku semua video)

L: "di contoh tiap shot beda-beda terus... shot lebih banyak ke KARAKTER YANG SEDANG
MENGERJAKAN SESUATU — bukan video kita yang terus ngeshot gunung/menara dst diulang-ulang."
Diagnosis: video kita LANDMARK-CENTRIC (gunung/menara/jembatan jadi "karakter", manusia cuma
figuran kecil) + wide yang sama diulang; referensi CHARACTER-ACTION-CENTRIC (manusia adalah
hero yang beraksi; landmark/set cuma latar/props).
ATURAN TAMBAHAN untuk v3: di tiap framing, HERO-nya adalah karakter yang sedang beraksi
(wajah/tangan/prop minimal 20% frame di CU, karakter utuh dan terbaca di wide). Set lab
hanya latar/props — JANGAN ada shot yang hero-nya benda/lanskap tanpa karakter beraksi,
KECUALI 1 ECU sains (S6a top-down cawan — seperti ECU roda di referensi: sains-nya
sendiri adalah aksi; dipasangkan dengan shot Fleming memegang cawan). S9a sudah diubah
menjadi aksi mengangkat cawan ke cahaya (bukan ECU kedua).
Bila satu framing di stills test ternyata hero-nya meja/dinding/lantai, UBAH framing itu
(dekatkan kamera ke karakter / ganti sudut) — jangan loloskan.

## 0.6. SAMAKAN DENGAN 8 VIDEO REFERENSI (perintah L 3 Des 07:32 — standar visual semua rebuild)
Standar visual = 8 video referensi yang L kirim (studi 2 Des + restudy
`timeless-race/STUDY-8-RESTUDY.md`): #1 Tangki (w3DcBUrEe4g), #2 Angkot (P-mWUUb-3SE),
#3 Spiral (30hFUxOA1CQ), #4 Gas Cap (0UYkfzDgbI8), #5 Firetruck (cDXyZ8b8W00),
#6 Fuel Truck (qeX4jz3GdM0), #7 Race (z3gj0NyTbqE), #8 Cannonballs (lnYLIWP2l-I).
File lokal: `~/workspace/youtube-learn/shorts-study-20261202/<id>/video.mp4` (8 file
terbaca saat texture run 05:45 — jangan unduh ulang).
**Angka H1/H2/H3 adalah LANTAI, bukan target.** Lolos edge ≥6% / lap ≥350 / warna ≥100rb,
a1 ≥16, aksi ≥45% = syarat minimum — BUKAN bukti sudah sama dengan referensi. Still yang
lolos angka tapi terlihat lebih tipis/pucat/datar dari frame referensi pasangannya = GAGAL,
harus diperbaiki.
**Stills fase §8 WAJIB dibandingkan side-by-side dengan frame referensi yang setara** —
4 dimensi: (a) kepadatan tekstur (UKUR keduanya dengan `scripts/density.py` yang sama,
laporkan angka berdampingan); (b) palet hangat-jenuh satu keluarga, konsisten; (c) kedalaman
berlapis — 3 lapis tiap shot (foreground prop / midground karakter+subjek / background
dinding-rak-tribun), seperti Race S1; (d) aksi per beat — aksi spesifik cerita yang terbaca
dalam 1 frame. **Perbandingan itu DILAPORKAN DI CHECKPOINT (tabel per still) SEBELUM stills
dikirim ke parent.** Still yang verdict-nya JAUH dari referensinya tidak boleh dikirim.
Pasangan acuan (verifikasi dengan melihat frame-nya; bila satu pasangan tidak cocok, ganti
dengan frame referensi lain yang setara dan catat): S1a↔Race S1 (low wide garasi, hero
berlutut mengencangkan baut); S1b↔Fuel Truck CU dipstick / Gas Cap CU kakek (wajah besar
ekspresif); S2a↔Gas Cap S13 / Tangki alun-alun / Firetruck A4 (establishing padat 3 lapis);
S2b↔Cannonballs #6 / Angkot #22 (tokoh melintasi frame); S3↔Race S6 (gag CU pisau+sandwich)
atau Gas Cap #16 (tabrak kereta); S4↔Race S6 (menyerahkan pisau) / Spiral #13 (tangan di
tuas); S5↔Spiral #13–14 (CU kabin, tangan + wajah tegang) / Tangki macro; S6a↔Race S9
(ECU roda + tali) / Tangki #13 (macro retak); S6c↔Gas Cap #27 (ECU bensin menyembur) /
Cannonballs #11 (POV laras); S7↔Fuel Truck S5 (isi tanker + sendok teh) / Tangki #15 (bor);
S8a↔Cannonballs #23 (tarik katrol 1000 lbs) / Race S1; S9a↔Race S9 / Spiral #16 (ECU roda,
sains lewat aksi); S10a↔Gas Cap #28 (wide lot, clerk + kerumunan) / Firetruck C10;
S10b↔Cannonballs #16 (kapten angkat bola carcass) / Fuel Truck 7g (serah-terima sendok teh);
S10c↔Race S11 (driver menengok kaget) / Angkot #4 (tertawa lebar CU); S10d↔Gas Cap #11–12
(kakek + kerumunan, taruhan).

## 1. DIAGNOSIS v2 (yang harus hilang di v3)

- ~3 setup berulang: semua shot di meja yang sama (x 170–190, z 66–74), kamera dari selatan
  (z 52–68) dengan sudut hampir sama. Wide terasa "ladang Kentang" (alur tanah + pohon
  lollipop + dinding bata terlihat di tepi frame).
- Tokoh berdiri/jalan saja: semua `stand()` + ekspresi; tidak ada aksi.
- t≈50 wide tokoh kecil + bidang ungu/oranye datar besar; rival terpotong tepi kanan di
  1,5 dtk akhir (f1785–1805); wajah tokoh ~5% frame di wide (target CU ≥20%).
- Set lab tipis: 1 meja + 6 cawan + 5 botol + 2 labu + 1 dinding + 1 jendela. Di luar itu
  ladang kosong.

## 2. LIMA HUKUM FINAL (restudy 8 video, `timeless-race/STUDY-8-RESTUDY.md` §5 — target lama ≥10 setup DICABUT)

**H1 DENSITAS — target ukur (master 1080p, 5-frame mean, metode restudy §1/§4: frame full-res
PNG persentil 5/25/50/75/95, lap_var = scipy laplace 4-tetangga, edge% = Sobel magnitude > 120,
warna = exact unique RGB; skrip ukur: `timeless-race/restudy-8/measure_texture.py`):
edge% ≥6%, lap_var ≥350, warna ≥100 ribu.** Referensi 1080p mean: edge 8,09%, lap 423,9,
warna 152.308. Penisilin v2 sendiri 5-frame mean: lap 210,0 / edge 1,90% / warna 58.520 —
PALING SMOOTH kedua setelah Piramida (1,84%). Perbaikan = isi dunia + **TEKSTUR PER OBJEK**:
tiap material punya tekstur sendiri — bata (nat), kayu (urat), logam (kilat/pantul), kain
(anyaman), tanah (butir/jejak), air (riak/kilau), tumbuhan, kerumunan. TIDAK ADA bidang datar
polos >~25% frame kecuali disengaja sebagai runway/jeda fungsional (~3 dtk). Palet SATU
keluarga hangat-jenuh, konsisten antar shot (preset day/golden yang sudah ada — JANGAN ubah
lights.ts). JANGAN kejar setting ketajaman render; kejar DENSITAS DUNIA. Cek 720p CRF 28
tetap dipakai (bukan masalah — master→cek lap −13,7% mean, edge malah NAIK +30,6% artefak blok).
**KOREKSI ATAS KLAIM LAMA (restudy §4.3): label "Kentang PALING SMOOTH" DICABUT — Kentang v3
5-frame mean lap 323,6 / edge 4,64% / warna 86.581, LEBIH BAIK dari 4 dari 5 video kami
(hanya London mengalahkan); frame tunggal parent kemarin kebetulan frame paling datar.
Peringatan "Kentang bukan target tekstur" TETAP (masih 1,7× di bawah mean edge referensi) —
tapi targetnya frame referensi Timeless, bukan Kentang, dan Kentang bukan yang paling smooth.**

**H2 VARIASI SHOT — target: a1 ≥16 setup benar-benar beda per video ~60 dtk (≈1 tiap ~3,7 dtk;
mean referensi 19,0; terendah 13).** Setup baru = komposisi + aksi + konten terlihatnya beda;
gerakan kamera saja BUKAN setup baru; perubahan state konten saja (retak→kapur) pada
komposisi+aksi sama = setup sama. a2 ("shot sama, kamera beda") dilaporkan terpisah, dibatasi.
Korolari: lokasi sama ≠ shot sama SELAMA staging berubah (dek Cannonballs 7× = 7 setup).
Keluarga sudut wajib ≥3 (wide/medium/close-up) + satu sudut ekstrem (top-down ATAU low angle
ATAU head-on tracking ATAU extreme close-up). Dua klaster cepat (3 shot <1 dtk) di dua puncak
ketegangan (S3 lempar, S10 "200").
**AUDIT a1 DESAIN INI (hitung sebelum render, §8 checklist butir 1): 27 framing §4, SEMUANYA
a1 — S1a/b, S2a/b/c, S3a/b/c/d, S4a/b, S5a/b, S6a/b/c, S7a/b, S8a/b, S9a/b/c, S10a/b/c/d
(masing-masing beda komposisi + aksi; dua pelanggar lama S6c/S9a sudah diperbaiki).
a2 = 0. Bahkan bila 2 pasangan borderline (S2b/S2c, S9a/S9b) digabung, a1 = 25 ≥ 16.**

**H3 AKTING PER BEAT — target: aksi spesifik cerita di ≥45% segmen (mean referensi ~56%;
terendah non-race 37,5%).** Aksi = tokoh MELAKUKAN sesuatu yang memajukan beat (tangan +
objek + gestur + ekspresi besar yang terbaca dalam 1 frame); berdiri/jalan/menunggu TANPA
tugas = bukan aksi. Pengecualian sah: (a) reaksi ekspresif besar (marah/tertawa/kaget/
ketakutan); (b) perangkat diagram/X-ray sebagai "aksi benda"; (c) payoff klimaks tanpa tokoh.
**KEDUA tokoh harus beraksi, bukan satu** (builder Spiral statis di 6/7 kemunculan = cacat).
Wajah ≥20% tinggi frame di close-up aksi. 1 gag visual tanpa kata + 1 penanda stakes
diegetik per video bila naskah memungkinkan.
**AUDIT DESAIN INI: aksi 10/10 shot = 100%; per framing 26/27 = 96% (hanya S6a ECU cawan
tanpa tokoh — pengecualian sah (b), bukti sains). Fleming + rival + Florey + Chain SEMUA
beraksi (angkat, lempar, meneteskan, menuang, mengangkat botol, menelan ejekan). Gag:
menara cawan kotor S1a; stakes diegetik: kalender 1928 + label PENICILLIUM + papan peta.**

**H4 LANDMARK SEBAGAI BUKTI (BARU) — landmark-only ≤~35% segmen DAN tiap shot landmark-only
harus punya SATU pekerjaan:** bukti berubah-isi / diagram-reveal / payoff / aksi benda /
kerumunan-menonton-aksi. Larangan: wide pemandangan diam tanpa fungsi, bidang kosong >3 dtk
tanpa fungsi, shot "menunggu" yang isinya tidak berubah.
**AUDIT DESAIN INI: landmark-only 2/27 framing = 7,4% (S2a establishing lab — pekerjaan:
orientasi; S6a ECU cawan — pekerjaan: bukti sains jamur+zona bening); per shot 0/10.
Keduanya fungsional. "Ladang Kentang" sebagai lokasi utama DIHAPUS (§3, §8).**

**H5 TEKS DIEGETIK = SHOT (BARU) — papan/pelat/label DI DALAM DUNIA membawa fakta cerita +
teks kinetik 1 kata/scene (putih tebal outline hitam, tengah-bawah, sinkron kata-per-kata
dengan VO). Diagram = DI DALAM DUNIA (X-ray spiral, ramp 2.2% vs 4.5% di lereng, jalur biru
top-down) — bukan papan datar di tepi frame. Caption TETAP putih tebal outline hitam —
JANGAN emas.**
**AUDIT DESAIN INI: label LYSOL (S4a/b, nampan + botol), PENICILLIUM (S6a ECU + S9a/b),
kalender 1928 (S2a, S6c), peta perang (terlihat di S2a establishing), bagan pertumbuhan
(S8b, dinding belakang) — semua di dunia, terbaca di frame. Diagram-as-world: bagan
pertumbuhan + peta (di dinding lab, bukan papan datar di tepi). (Koreksi geometri pekerja:
peta di x194 TIDAK BISA se-frame dengan meja B di S7a/S8b — klaim lama "peta di S7a/S8b"
dibatalkan; peta tetap terlihat di S2a.)**
3. AKTING — tiap shot ada tokoh MELAKUKAN aksi beat itu (pose + ekspresi + prop). Primitif kit
   yang tersedia (toon.ts): FrontOpts mode stand/march/stroll/sit/fall, expr
   (neutral/stern/grin/laugh/whistle/nervous/shock/relief/dazed/smile/smile_closed/lick),
   prop null/"icecream"/"shako"/["hammer",k], wave (lengan kanan terangkat — PAKAI INI untuk
   "mengangkat"), tilt, headTilt, look, blink, lift; SideOpts mode march/stand/swing/push
   (push = condong ke depan, tangan ke titik `hand` — PAKAI INI untuk "membungkuk ke
   mikroskop"), pose, stride. FX card: fxPetri, fxFlask, fxBurst, fxRing, fxPuff, fxStars.
   Posisi FX dihitung PER FRAME di stage() — JADI aksi bisa dianimasikan lewat waktu
   (contoh: cawan fxPetri bergerak sepanjang busur parabola saat dilempar).

## 3. SET LAB BARU (world.ts) — koordinat dunia (D0 = 6.0, lantai y = D0)

Zona lab: x 154–206, z 46–94. Yang sudah ada dan DIPERTAHANKAN: meja utama x 170–190 z 66–74
(top D0+1.04), 6 cawan z 70 (jamur di 180.6), botol belakang z 73.2, 2 labu, dinding belakang
z 91.8–92.2 + jendela x 176–184, papan ST MARY'S di gate [150, 48].
YANG DITAMBAHKAN (semua Batch statis, material yang sudah ada: M.wood / M.wall / lam()):

1. LANTAI kayu: quad x 154–206, z 46–94, y D0+0.012, planksHD (menutupi alur ladang di zona lab).
   Bila stills menunjukkan tepi lantai di frame wide selatan, perpanjang ke z 40.
2. DINDING samping: barat x 153.8–154.2, timur x 205.8–206.2, z 46–94, y D0–D0+6, M.wall.
   Dinding belakang DIPERPANJANG: isi x 156–168 dan x 192–204 (z 91.8–92.2, y D0–D0+6).
3. RAK dinding belakang (2 baris × 2 seksi): papan kayu (tebal 0.06, dalam 0.5) di
   x 158–172 dan x 188–202, y D0+2.3 dan D0+3.4, z 91.4; di tiap papan ~10 botol kecil
   (silinder r 0.07–0.09, h 0.35–0.5, 5 warna botol yang sudah ada + 2 bening) + 2 labu kerucut.
4. RAK dinding barat: papan di x 154.5, z 60–80, y D0+2.3 dan D0+3.5, botol menghadap timur.
5. MEJA B (Oxford bench): x 158–168, z 66–74, top D0+1.04, 4 kaki, rak bawah (pola meja utama).
   Di atasnya: 3 labu kerucut (x 160/162/164, z 73.2), 2 gelas kimia bening (r 0.12 h 0.35,
   x 161/166, z 70.5), kertas-kertas (kotak tipis krem, yaw acak) di [165, D0+1.05, 71].
6. MIKROSKOP (ujung timur meja utama): alas kotak 0.5×0.08×0.35 di [187, D0+1.08, 72.2];
   kolom silinder r 0.05 h 0.5 di [187, D0+1.35, 72.35]; tabung silinder r 0.06 panjang 0.55
   miring ~45° mengarah ke bawah-depan (stage) di [187, D0+1.6, 72.1]; stage plat
   0.3×0.02×0.25 di [187, D0+1.25, 71.9]; okuler silinder kecil di ujung atas tabung.
7. LAMPU MEJA (ujung barat meja utama): alas silinder di [171, D0+1.1, 73]; lengan miring;
   tudung kerucut r 0.18 h 0.15 di [171.3, D0+1.7, 72.8], MeshBasicMaterial #ffd9a0 (hangat).
8. NAMPAN LYSOL + BOTOL: nampan logam kotak datar 1.2×0.04×0.8 di [171.5, D0+1.06, 70.5];
   botol cokelat silinder r 0.09 h 0.45 di [171.2, D0+1.28, 70.3] + label plane 0.2×0.12
   bertuliskan "LYSOL" menghadap selatan (rotation.y = PI).
9. RAK TABUNG REAKSI: kotak 0.7×0.15×0.25 di [183, D0+1.12, 72.8]; 6 tabung tipis
   (r 0.035 h 0.4) jarak 0.09 + cairan warna di ujung atas (kuning/hijau/biru).
10. KERTAS: 4 kotak tipis krem (0.5×0.01×0.7, yaw acak) di [175.5, 72.5], [176.2, 72.9],
    [184.5, 71.8] (meja utama) dan [165, 71] (meja B).
11. MENARA CAWAN (gag visual): 6 cawan ditumpuk di [189, D0+1.04, 72.5] — silinder r 0.27
    h 0.035, y D0+1.06 + k*0.04, jitter x ±0.03, cawan teratas miring 8° (rotation.z 0.14).
    Material kaca seperti cawan yang sudah ada.
12. TEMPAT SAMPAH: silinder r 0.35 h 0.7 logam gelap #4a4d55 di [174.5, D0+0.35, 64.5]
    (di lantai, selatan meja utama — target lemparan S3).
13. BANGKU (stool): dudukan silinder r 0.3 h 0.06 di [164, D0+0.75, 76.5] + 3 kaki.
14. WASTAFEL: counter kotak 6×0.9×1.2 di [197, D0+0.45, 90.5]; bak gelap 1.2×0.25×0.7
    di [197, D0+0.85, 90.5]; keran: silinder vertikal r 0.04 h 0.5 di [197, D0+1.15, 91.3]
    + silinder horizontal r 0.035 panjang 0.4 mengarah selatan di [197, D0+1.38, 91.1].
15. LABEL "PENICILLIUM": plane 0.5×0.15 dengan teks canvas "PENICILLIUM", bersandar miring
    pada cawan jamur di [180.6, D0+1.2, 70.35], menghadap selatan. Selalu terlihat.
16. KALENDER "1928": plane 0.9×1.2 di [172, D0+4.0, 91.7] (dinding belakang kiri, di atas rak),
    teks "1928" besar + grid bulan sederhana.
17. POSTER PETA (stakes Perang): plane 1.6×1.1 di [194, D0+3.8, 91.7] — latar krem, gumpalan
    daratan cokelat, pin merah. (Dinding belakang kanan.)
18. BAGAN PERTUMBUHAN: plane 1.2×0.9 di [162, D0+4.4, 91.7] — batang-batang grafik sederhana.
19. JAM DINDING: lingkaran r 0.3 di [180, D0+5.5, 91.7] (pada lintel jendela) + 2 jarum kotak tipis.
20. SEMUA pohon/semak ladang di DALAM zona lab (x 154–206, z 46–94) harus TIDAK terlihat dari
    kamera mana pun: tutupi dengan dinding/lantai di atas, atau sembunyikan via visible=false
    di update() seperti fieldBushes (sudah ada polanya — potato bushes disembunyikan untuk
    semua shot). Periksa di stills test: tidak boleh ada pohon lollipop / alur tanah di frame.
21. CHECKLIST DENSITAS (terukur — restudy §4, metode 5-frame mean 1080p: edge ≥6% / lap ≥350 /
    warna ≥100rb; referensi mean 8,09% / 423,9 / 152.308; Penisilin v2 1,90% / 210,0 / 58.520):
    ≥30 botol di rak; ≥10 item kecil di atas meja (kertas, tabung, labu, botol); setiap
    dinding yang terlihat di frame punya ≥2 dressing (rak/poster/kalender/jam); tidak ada
    bidang datar kosong >2 m di frame mana pun; tulisan terbaca di objek (LYSOL, PENICILLIUM,
    1928, ST MARY'S, peta, bagan). TEKSTUR PER OBJEK (H1 + §8): urat kayu meja (planksHD),
    nat bata dinding (stoneHD/brickHD — JANGAN M.wood pakai stoneHD), pantul kaca tabung/lab
    (phong/gloss), kilau cairan di cawan, butir/jejak lantai, anyaman kain celemek.
    Gate ukur ada di §6.5.

## 4. PETA SHOT v3 (story.ts CAMS + DOF) — 10 shot, 14+ framing, 0 pengulangan setup

Konvensi: posisi [x, y, z] dunia; y absolut (D0+...). Semua kamera baru — TIDAK ADA SATU
PUN yang memakai ulang framing v2. `cut: true` = potongan keras; tanpa itu = glide.
Target framing: wajah ≥20% tinggi frame di CU (jarak kamera–wajah ≈ 2.5–3 m pada fov 30–34);
di wide SEMUA karakter utuh di dalam frame (tidak terpotong tepi — cacat v2 f1785–1805).
DOF: hitung ulang tiap kunci — focus = mata tokoh (eyesAt) untuk CU/MS, = cawan (dishAt
180.6, 70) untuk ECU cawan; cInf 10–14 untuk CU, 0 untuk wide. JANGAN pakai sudut pandang
tegak lurus 90° ke bawah (lookAt singular) — top-down pakai ~65° (lihat S6a).

Waktu kata kunci (words.json v2): "1928" f151 · "mendapati" f289 · "tertawa" f372 ·
"buang" f394 · "membuangnya" f492 · "Lysol" f561 · "penasaran" f578 · "mati" f642 ·
"bening?" f685 · "penisilin" f747 · "memurnikannya" f792 · "terbengkalai" f838 ·
"mengambil" f1030 · "memurnikan" f1065 · "D-Day" f1183 · "Penicillium" f1248 ·
"bening." f1389 · "1942" f1433 · "200" f1542 · "menelan" f1787.

### S1 HOOK (0–114, golden) — "obat yang menyelamatkan ratusan juta nyawa hampir masuk tempat sampah"
- S1a low-angle wide (f0–~55): pos [175.5, D0+0.7, 61.5], look [180, D0+2.4, 71.5], fov 46.
  Fleming BESAR di frame (wave=1, lengan terangkat, fxPetri di tangan terangkat),
  PRYCE di kiri tertawa, menara cawan terlihat di kanan. AKSI: mengangkat cawan kotor.
- S1b face CU (f~55–114, CUT): pos [179.3, D0+1.85, 69.0], look [180, D0+1.8, 71.5], fov 30.
  Wajah Fleming ≥25%, ekspresi jijik (nervous), cawan fx di tepi bawah frame.
  AKSI: menatap jijik cawan kotor.

### S2 1928 (114–358, day) — "Fleming pulang dari liburan dan mendapati cawan bakterinya kotor"
- S2a establishing dari sudut pintu (f114–~200): pos [153, D0+3.2, 49], look [184, D0+1.2, 80],
  fov 48. SATU lab utuh: lantai kayu, kedua meja, rak, jendela, kalender 1928. Flash putih
  f114–117 TETAP. (Lokasi baru — bukan crane-down v2.)
- S2b walk-in MS (f~200–284): pos [174, D0+2.2, 61], look [180, D0+1.5, 71.5], fov 42.
  Fleming MARCH dari x 186 → 179 di z 71.5 (mode march, phase dari t). AKSI: pulang, berjalan masuk.
  Harus TERBACA sebagai jalan masuk: Fleming melintasi frame dengan latar yang berubah
  (pintu → meja), bukan MS statis. Bila di stills terlihat seperti MS diam, geser kamera
  mengikuti langkahnya (tracking).
- S2c lift MS→CU (f284–358, push di f289 "mendapati"): pos [177.5, D0+2.0, 64.5],
  look [180, D0+1.6, 71], fov 38. Fleming wave=1 + fxPetri BESAR di tangan + expr
  shock (f289–~320) → grin. AKSI: mengangkat cawan + terkejut.

### S3 EJEKAN (358–456, day) — "Rekan labnya tertawa, buang saja, cawan kotor itu cuma sampah"
- S3a side 3/4 (f358–394): pos [184, D0+2.0, 67], look [177, D0+1.6, 71.5], fov 40.
  Fleming profil kiri foreground (side view, menghadap kanan), COL1+COL2 BESAR di tengah
  tertawa (laugh, headTilt ke belakang). AKSI: menertawakan.
- KLASTER CEPAT LEMPAR (3 cut, f394–456):
  - S3b wind-up (f394–~414, CUT): side medium COL1: pos [182.5, D0+1.9, 66.5],
    look [177, D0+1.7, 71.5], fov 36. COL1 side view, lengan terangkat (push pose 0→1,
    hand ke titik lepas), cawan fx di tangan. AKSI: bersiap melempar.
  - S3c cawan di udara (f~414–~435, CUT): kamera MENGIKUTI cawan — look = posisi cawan
    (busur parabola dari [176.8, D0+2.2, 71.5] f414 ke mulut bak [174.5, D0+1.0, 64.5] f435,
    puncak di tengah), pos [178, D0+2.5, 66], fov 40. AKSI: cawan terbang.
  - S3d bak + dentang (f~435–456, CUT): pos [176, D0+1.6, 62.5], look [174.5, D0+0.9, 64.5],
    fov 36. Bak sampah + burst dentang di mulut bak + COL1/COL2 tertawa di latar +
    Fleming stern masuk frame kanan. AKSI: cawan mendarat di bak (gagal dibuang — Fleming
    menyelamatkannya di S4).

### S4 DISELAMATKAN (456–574, day) — "Fleming tidak membuangnya, ia menyelamatkan cawan itu dari nampan Lysol"
- S4a reach MS (f456–492): pos [176.5, D0+2.0, 63.5], look [179.5, D0+1.5, 71], fov 40.
  Fleming condong ke depan (tilt +6°) meraih ke arah nampan Lysol, COL1/COL2 stern di latar.
  Nampan + botol Lysol di foreground bawah. AKSI: meraih/menjangkau.
- S4b hold-out CU (f493–574, CUT pada "membuangnya" f492): pos [179.5, D0+1.9, 67.5],
  look [180, D0+1.6, 70.5], fov 32. Cawan fx BESAR (w 1.3) di foreground di antara kamera
  dan wajah Fleming (grin di belakangnya). Cawan lalu TURUN ke meja (y D0+1.9 → D0+1.15,
  f~540–574). AKSI: mengulurkan + menyelamatkan cawan.

### S5 PENASARAN (574–692, day) — "kenapa bakteri di sekitar jamur itu mati semua, membentuk lingkaran bening?"
- S5a lean-over side (f574–~625): pos [185, D0+1.9, 67], look [180, D0+1.3, 70.5], fov 36.
  Fleming side view membungkuk di atas cawan+mikroskop (push pose ~0.55, hand ke mikroskop
  [187, D0+1.5, 72]); mikroskop di foreground. Spark burst f578–603 ("penasaran").
  AKSI: membungkuk mengamati mikroskop/cawan.
- S5b 3/4 medium-close (f~625–692): pos [177.5, D0+1.95, 68], look [180, D0+1.6, 70.8], fov 32.
  Wajah Fleming ~25% + cawan di foreground bawah + ring bloom f642–655 ("mati").
  AKSI: menatap takjub (grin setelah f578).

### S6 PENAMAAN (692–867, day) — "Ia menamai cairan itu penisilin, tapi ia tidak bisa memurnikannya, dan penemuannya terbengkalai sepuluh tahun"
- S6a TOP-DOWN cawan ECU (f692–747): pos [180.6, D0+3.2, 67.2], look [180.6, D0+1.05, 70],
  fov 30. Sudut curam ~65° (BUKAN 90°). Cawan memenuhi ~45% frame: jamur hijau + zona
  bening + label PENICILLIUM terbaca. Tanpa karakter (ECU sains — seperti ECU roda referensi).
- S6b MS grin → gagal (f747–838): pos [177, D0+2.0, 64.5], look [180, D0+1.5, 71], fov 38.
  Name burst f747–765 ("penisilin"); kepala menunduk (headTilt +12°) + expr neutral dari
  f792 ("memurnikannya"). AKSI: menamai (gembira) → gagal (menunduk).
- S6c debu (f838–867, CUT — SETUP BARU, bukan S6b yang dilebarkan): low angle dari permukaan
  meja: pos [182, D0+1.15, 68.5], look [179, D0+1.9, 71.5], fov 40. Fleming menunduk
  (headTilt +14°, expr dazed) terlihat dari bawah, kalender 1928 di dinding belakang +
  debu fx melayang dalam cahaya jendela. AKSI: pasrah, penemuan terbengkalai. (S6b→S6c
  BUKAN "shot sama kamera beda": sudut low vs MS, komposisi kalender+debu+wajah dari bawah,
  konten beda.)

### S7 PERANG + OXFORD (867–1059, day) — "tim Oxford, Howard Florey dan Ernst Chain, mengambil alih"
- S7a bench B medium (f867–~1025): pos [161, D0+2.2, 61.5], look [163, D0+1.4, 71], fov 42.
  Florey [161, 71.5] + Chain [165, 71.5] di MEJA B (lokasi baru): Chain menuang labu
  (tilt +8°, fxFlask miring rot 0.3), kertas + gelas kimia di sekeliling, poster peta di
  dinding belakang kanan. AKSI: bekerja/menuang.
- S7b takeover CU (f1025–1059, CUT pada "mengambil" f1030): pos [161.5, D0+1.9, 67.5],
  look [163, D0+1.7, 71.5], fov 32. Florey + Chain grin, takeover burst f1030–1054.
  AKSI: mengambil alih (dua-duanya mencondongkan badan ke depan).

### S8 MEMURNIKAN (1059–1207, day) — "memurnikan penisilin menjadi obat sungguhan, cukup untuk pasukan Sekutu yang mendarat di D-Day"
- S8a hold-up head-on (f1059–~1178): pos [163, D0+1.7, 62], look [163, D0+1.9, 71.5], fov 40
  (sedikit low angle). Florey wave=1 + fxFlask BESAR di tangan terangkat, burst f1065–1089
  ("memurnikan"); Chain grin di samping. AKSI: mengangkat labu tinggi-tinggi.
- S8b D-Day wide (f1178–1207, CUT pada "D-Day" f1183): pos [158, D0+3.0, 58],
  look [164, D0+1.2, 72], fov 46. Seluruh meja B + poster peta + kedua tokoh.
  AKSI: (wide stakes — peta + tim + labu).

### S9 REVEAL (1207–1400, day) — "jamur Penicillium itu mengeluarkan cairan pembunuh bakteri... meninggalkan zona bening"
- S9a cawan ke cahaya (f1207–1249, CUT — SETUP BARU, bukan ulangan S6a): cawan DIANGKAT ke
  cahaya jendela (backlit): pos [179, D0+2.0, 67.5], look [180, D0+2.4, 71.5], fov 32.
  Fleming mengangkat cawan tinggi-tinggi (wave=1, fxPetri di tangan terangkat
  [179.4, D0+2.8, 70.8]), cawan melawan cahaya jendela — jamur + zona bening terbaca
  sebagai siluet terang, wajah Fleming mendongak di bawahnya. AKSI: mengangkat cawan ke
  cahaya (membuktikan). (Beda dari S6a top-down cawan di meja: sudut frontal-atas vs
  top-down, komposisi tangan + cahaya jendela vs cawan di meja, aksi mengangkat vs diam.
  Beda dari S9b: cawan di atas kepala melawan cahaya vs cawan ke arah kamera setinggi wajah.)
- S9b hold-dish CU (f1249–1383): pos [179.5, D0+1.9, 67.8], look [180, D0+1.7, 70.8], fov 32.
  Fleming grin, fxPetri diangkat ke arah kamera [180, D0+2.0, 69.8], reveal burst f1249–1266
  ("Penicillium"). AKSI: menunjukkan cawan ke kamera.
- S9c wider MS (f1383–1400, CUT pada "bening." f1389): pos [176, D0+2.2, 63.5],
  look [180, D0+1.3, 70.5], fov 40. Fleming + Florey [176.5, 72] + Chain [183, 72] grin;
  ring bloom f1389–1400 di cawan meja. AKSI: tim menyaksikan zona bening.

### S10 TWIST (1400–1811, golden) — "menyelamatkan lebih dari dua ratus juta nyawa... rekan yang dulu menertawakannya hanya bisa menelan ejekannya sendiri"
- S10a golden wide dari TIMUR (f1400–1542): pos [203, D0+5.5, 58], look [176, D0+1.2, 74], fov 46.
  Melintasi lab ke arah barat: meja-meja, rak, jendela emas, ketiga tokoh di meja utama.
  (Sudut baru — bukan crane selatan v2.) Verifikasi di stills: TIDAK BOLEH ada ladang/pohon di frame.
- S10b bottle-high MS (f1542–~1600, CUT pada "200" f1542): pos [177, D0+2.0, 64],
  look [180, D0+1.8, 71], fov 38. Fleming wave=1 + fxFlask BESAR di tangan terangkat,
  twist burst f1542–1567 + kick kamera SNAP (sudah ada). AKSI: mengangkat botol penisilin tinggi.
- S10c rival CU (f~1600–1780): pos [181, D0+1.9, 69.5], look [181.8, D0+1.75, 72], fov 30.
  Wajah rival ≥30%: shock (f1600–~1700) → nervous + headTilt menunduk (f1700–1780,
  "menelan ejekannya"). AKSI: menelan ejekan (callback).
- S10d final group MS (f1780–1811): pos [174, D0+2.6, 60], look [180, D0+1.4, 71.5], fov 44.
  Fleming laugh (tengah), Florey smile (kiri), Chain smile, rival nervous (kanan, x 183.8 —
  DI DALAM frame, tidak terpotong). Menara cawan + cawan jamur terlihat di meja.
  CTA overlay t=57.0–60.37 (diterapkan pasca-render, lihat §6).

KLASTER CEPAT: S3 lempar (3 cut f394/414/435) + S10 "200" (3 cut f1542/~1600/1780).
Keluarga sudut: low angle (S1a), wide establishing (S2a/S10a), walk-in MS (S2b), face CU
(S1b/S10c), side 3/4 (S3a/S5a), tracking (S3c), top-down ECU (S6a), cawan-ke-cahaya (S9a), head-on (S8a),
3/4 medium-close (S5b/S9b), group MS (S10d). Total framing: 14+ (S1a/b, S2a/b/c, S3a/b/c/d,
S4a/b, S5a/b, S6a/b/c, S7a/b, S8a/b, S9a/b/c, S10a/b/c/d).

## 5. STAGING KARAKTER (cast.ts stage()) — pose + ekspresi + prop per shot

Tokoh: FLEMING (i=1, FLEMING), FLOREY (i=2), CHAIN (i=3), PRYCE (i=4, townsfolk(1)),
COL1 (i=5, townsfolk(2)), COL2 (i=6, townsfolk(4)). Semua berdiri di z 71.5–72 di belakang
meja (pinggang ke atas terlihat — "counter" staging, seperti v2). Posisi x di bawah ini
adalah posisi BERDIRI; kamera yang membuatnya terbaca sebagai aksi.

- S1a: FLEM [179, 71.5] wave=1, expr "stern"; PRYCE [181.6, 72] "laugh";
  fxPetri di tangan terangkat FLEM [179.4, D0+2.5, 70.8] w 0.55.
  S1b: FLEM [180, 71.5] expr "nervous", headTilt +6°; fxPetri bawah [179.5, D0+1.3, 70.2] w 0.5.
  (Verifikasi di stills: cawan harus duduk DI TANGAN terangkat, bukan melayang — sesuaikan
  x/y ±0.15 sampai pas.)
- S2: FLEM march x 186→179 (z 71.5) selama f200–284: x(t) = 186 − 7*smooth((t−6.67)/2.8),
  mode "march", phase dari t (pola guardMarch). PRYCE [182, 72] "neutral".
  Lift f289–358: FLEM wave=1, expr "shock" (f289–~320) → "grin"; fxPetri di tangan
  [179.4, D0+2.5, 70.8] w 0.6.
- S3a: FLEM [179, 71.5] "stern" (latar kiri, profil); COL1 [176.8, 72] "laugh",
  headTilt −8° (kepala mendongak tertawa); COL2 [181.8, 72] "laugh".
  S3b: COL1 side view (mirror, menghadap kiri), push pose 0→1 selama f394–414
  (pose = (f−394)/20), hand = titik lepas [176.6, D0+2.0, 71.2]; fxPetri di tangan
  [176.6, D0+2.0, 71.2] w 0.5 (mengikuti tangan sampai f414).
  S3c: cawan TERBANG — fxPetri sepanjang busur parabola: P0=[176.8, D0+2.2, 71.5] (f414),
  P1=[174.5, D0+1.0, 64.5] (f435), puncak +0.9 m di tengah (u=0.5). u=(f−414)/21.
  Posisi = lerp(P0,P1,u) + y += 0.9*4*u*(1−u). Rotasi cawan: rot = u*2.0 (berputar di udara).
  S3d: burst dentang (fxBurst) di mulut bak [174.5, D0+1.2, 64.5] f435–~450;
  COL1/COL2 "laugh" di latar; FLEM [179, 71.5] "stern" masuk frame kanan.
- S4a: FLEM [179, 71.5] tilt +6° (condong ke nampan), expr "stern"; COL1 [176.8, 72]
  "stern"; COL2 [181.8, 72] "stern".
  S4b: FLEM [179, 71.5] expr "grin" (dari f523 "diselamatkan" — 17.44 s); fxPetri BESAR
  w 1.3 di [180, D0+1.9, 69.8] f493–~540, lalu TURUN ke meja: y D0+1.9 → D0+1.15 dan
  x → 180.6 selama f540–574 (diletakkan kembali di samping cawan jamur).
- S5a: FLEM side view di [180, 71.5] menghadap mikroskop (mirror agar menghadap kanan/
  timur): mode "push", pose 0.55, hand [187, D0+1.5, 72]; expr "neutral" → "grin" f578.
  Spark burst f578–603 di atas cawan [180.6, D0+2.5, 70] (seperti v2).
  S5b: FLEM [180, 71.5] "grin"; ring bloom f642–655 di cawan meja [180.6, D0+1.1, 70]
  (flat ring, seperti v2).
- S6a: tanpa karakter (ECU cawan). S6b: FLEM [179, 71.5] "grin"; name burst f747–765 di
  [180.6, D0+2.0, 70]; headTilt +12° + expr "neutral" dari f792. S6c: FLEM headTilt +14°,
  expr "dazed"; debu fx (fxPuff, soft) melayang f838–867 di [180, D0+1.4, 70] (seperti v2).
- S7a: FLOR [161, 71.5] "grin", CHN [165, 71.5] "grin" di MEJA B; CHN tilt +8° (menuang);
  fxFlask miring (rot 0.3) di [164, D0+1.9, 70.5] w 0.45.
  S7b: FLOR + CHN "grin", condong ke depan (tilt +5°); takeover burst f1030–1054 di
  [163, D0+2.2, 70].
- S8a: FLOR [161, 71.5] wave=1, expr "grin"; fxFlask BESAR w 0.7 di tangan terangkat
  [161.4, D0+2.6, 70.8]; burst f1065–1089; CHN [165, 72] "grin".
  S8b: FLOR + CHN "grin" (posisi sama, kamera lebih lebar).
- S9a: FLEM [179, 71.5] wave=1, expr "grin", kepala mendongak ke cawan (headTilt — arah
  diverifikasi di stills); fxPetri [179.4, D0+2.8, 70.8] w 0.6 (cawan di atas kepala
  melawan cahaya jendela). S9b: FLEM [179, 71.5] "grin"; fxPetri [180, D0+2.0, 69.8]
  w 0.6 (diangkat ke kamera); reveal burst f1249–1266 di [180.6, D0+2.0, 70].
  S9c: FLEM [179, 71.5] "grin"; FLOR [176.5, 72] "grin"; CHN [183, 72] "grin";
  ring bloom f1389–1400 di cawan meja.
- S10a: FLEM [179, 71.5] "laugh"; FLOR [176.8, 72] "smile"; CHN [182, 72] "smile";
  PRYCE [183.8, 72.5] "nervous" (malu-malu, di tepi kanan TAPI di dalam frame).
  S10b: FLEM wave=1 + fxFlask BESAR w 0.8 di tangan terangkat [180, D0+2.7, 70.8];
  twist burst f1542–1567; kick kamera SNAP (sudah ada di story.ts).
  S10c: PRYCE [181.8, 72] CU — expr "shock" (f1600–~1700) → "nervous" + headTilt +10°
  menunduk (f1700–1780, menelan ejekan).
  S10d: FLEM [179, 71.5] "laugh"; FLOR [176.8, 72] "smile"; CHN [182, 72] "smile";
  PRYCE [183.8, 72.5] "nervous" + headTilt +6°.
- SWAPS ekspresi: semua perubahan ekspresi mendarat 0–3 frame SEBELUM onset kata (pola LEAD
  yang sudah ada di cast.ts). Kedipan (lidAt) tetap otomatis.

## 6. RENDER + RAKIT + QA

### 6.1 Kode → test
1. `git status` + `git log --oneline -3` di project/ (catat HEAD awal). `gh auth status` OK.
2. Edit world.ts (§3), story.ts CAMS+DOF (§4), cast.ts stage() (§5). JANGAN sentuh yang lain.
3. `npx tsc --noEmit` (atau `npx tsc -p tsconfig.json --noEmit`): NOL error di file yang
   disentuh. Error lama di file template tak tersentuh diabaikan — tapi PASTIKAN tidak ada
   error baru di world/story/cast/words.ts.
4. Commit: `Penisilin v3 visual rebuild (densitas + 14 framing + akting)` + push main.

### 6.2 Test run → periksa stills SEBELUM full run
5. `gh workflow run render-penisilin.yml -f mode=test` (repo ludigaming48-tech/diremehkan-penisilin),
   `gh run watch` sampai selesai. Unduh artifact penisilin-test → `out/demo/frames-penisilin-test`.
6. LIHAT frame test (f0 hook low-angle, f~150 establishing, f~290 lift): verifikasi —
   lab tertutup (tanpa ladang/pohon), cawan di tangan, wajah terbaca. Bila framing meleset,
   perbaiki koordinat, commit+push, ULANGI test. JANGAN full run sebelum test terlihat benar.
   **(BARU — aturan L 3 Des 07:28) STILLS KE L DULU: bila stills test lolos QA internal,
   susun SET STILLS untuk L (satu frame per framing §4 — 27 frame + frame klaster lempar +
   frame twist; PNG/JPG 1080×1920, beri nama jelas per shot, mis. `s01a-hook.jpg`) di
   `out/demo/frames-penisilin-test/` dan serahkan ke koordinator untuk dikirim ke L.
   TUNGGU persetujuan L. JANGAN lanjut ke §6.3 sebelum L setuju. Bila L minta perbaikan:
   perbaiki → test ulang → stills baru → kirim lagi → tunggu lagi. QA internal lolos
   BUKAN izin render.**
   **(BARU — perintah L 3 Des 07:32) PERBANDINGAN SIDE-BY-SIDE DENGAN REFERENSI (sebelum
   stills dikirim ke koordinator): ekstrak frame referensi pasangan (§0.6) dengan ffmpeg
   dari `shorts-study-20261202/<id>/video.mp4` pada detik yang tercantum, lalu bandingkan
   tiap still v3 dengan pasangannya di 4 dimensi: (a) densitas TERUKUR — ukur keduanya
   dengan `scripts/density.py` (edge%/lap/warna berdampingan); (b) palet hangat-jenuh satu
   keluarga (verdict visual); (c) kedalaman 3 lapis (foreground/midground/background —
   ya/tidak per still); (d) aksi per beat terbaca dalam 1 frame (ya/tidak + aksi apa).
   Tulis TABEL PERBANDINGAN di checkpoint (satu baris per still: pasangan referensi +
   angka densitas kami vs referensi + palet + kedalaman + aksi + verdict SAMAKAN /
   MENDEKATI / JAUH + apa yang diperbaiki bila JAUH). Still verdict JAUH TIDAK BOLEH
   dikirim ke parent — perbaiki dulu, test ulang, bandingkan lagi. Ingat: angka H1/H2/H3
   adalah LANTAI — still yang lolos angka tapi terlihat lebih tipis dari referensinya
   tetap GAGAL.**

### 6.3 Full run → unduh per chunk (protokol EDQUOT)
**GATE WAJIB SEBELUM LANGKAH 7 (aturan L 3 Des 07:28): FULL hanya boleh di-trigger SETELAH
(a) koreksi §8 Penisilin diteruskan OLEH PARENT + (b) L MENYETUJUI stills v3 (lihat §6.2).
QA internal lolos saja TIDAK cukup. JANGAN trigger FULL atas inisiatif sendiri — tunggu
kata koordinator bahwa L sudah setuju.**
7. `gh workflow run render-penisilin.yml -f mode=full`, watch sampai 10/10 sukses.
8. Unduh SATU chunk demi satu chunk (`gh run download <run-id> -n penisilin-pXX -D out-full/frames-pXX`
   — PERHATIAN: `gh run download` mengekstrak LANGSUNG ke DIR, bukan DIR/NAME/ (pelajaran
   Karet-ban). Verifikasi jumlah file tiap chunk: p01–p09 = 182 frame, p10 = 173 frame
   (TOTAL 1811). Pola nama: p01–p05 element-%03d (start 0/182/364/546/728),
   p06–p10 element-%04d (start 910/1092/1274/1456/1638).
9. Encode tiap chunk ke `parts/pXX.mp4` (crf18, seperti assemble-v2.sh) LALU HAPUS JPEG-nya
   langsung (EDQUOT = kuota user; df bisa tunjuk 32G bebas tapi tulis gagal 122). Jangan
   unduh 10 chunk sekaligus. Bila satu unduh gagal/0 file: bebaskan kuota dulu (hapus
   intermediate lama yang tak dipakai — JANGAN hapus final v2 di stok atau audio), lalu retry.
   out-full/frames-pXX v2 (182 frame/chunk) BOLEH dihapus untuk bebaskan kuota SETELAH v3
   terverifikasi — sebelum itu JANGAN (itu cadangan v2).

### 6.4 Rakit v3 (assemble-v3.sh — salin assemble-v2.sh, PERBAIKI 2 hal)
10. Mux TANPA `-shortest` (v2 kehilangan 4 frame ekor karena ini — QA §6.5): pakai
    `ffmpeg -i parts/silent.mp4 -i ../audio/mix.wav -c:v copy -c:a aac -b:a 192k -t 60.366667 OUT`
    lalu verifikasi 1811 frame / 60.367 dtk. OUT sementara: `parts/final-1811-v3.mp4`.
11. CTA overlay (persis QA v2 §5): ffmpeg drawtext "SUBSCRIBE" emas 72 px + "Ikuti kisah
    berikutnya" putih 44 px, tengah-atas (y=140/240), tampil t=57.0–60.37, font
    DejaVu Sans Bold, encode crf18/preset fast → `parts/final-cta-v3.mp4`.
    Verifikasi frame ekor (t=58.5 CTA terlihat, caption tidak bertabrakan).
12. Backup v2 di stok: `mv stock/diremehkan-01-penisilin-3d.mp4 stock/diremehkan-01-penisilin-3d-v1.mp4`
    (v2 = file md5 ff63e7e9…, 45.047.921 B — VERIFIKASI md5 SEBELUM rename).
    Lalu `cp parts/final-cta-v3.mp4 stock/diremehkan-01-penisilin-3d.mp4`.
13. Cek 720p CRF 28 → `diremehkan/cek/penisilin-cek-v2.mp4` (~4–7 MB, 720×1280, 60.37 dtk).
    JANGAN timpa `cek/penisilin-cek.mp4` (itu cek v2 — biarkan sebagai arsip).
14. Link remote-storage: coba SATU kali; bila kartu persetujuan kedaluwarsa
    (approval_expired), JANGAN retry membabi buta — laporkan "link gagal, file lokal".

### 6.5 QA firsthand (ukur sendiri, jangan percaya klaim)
- ffprobe final: 1080×1920/30fps, 1811 frame (decode-counted), 60.367 dtk; cek: 720×1280, 60.37 dtk.
- loudnorm final: target −14 s.d. −15 LUFS, TP ≤ −1 (audio SAMA dengan v2 → harus ≈ −14,00/−1,25).
- Decode penuh 0 error. Nol detik senyap/hitam/beku (silencedetect bila perlu).
- GATE VISUAL per-shot (WAJIB lolos sebelum lapor selesai): lihat ≥14 frame (satu per
  framing §4 + frame klaster lempar f~420 + f~445): tiap frame (a) PADAT prop bertekstur
  (tidak ada bidang datar kosong), (b) setup BERBEDA dari shot lain, (c) ada tokoh
  BERAKSI (atau ECU sains S6a), (d) wajah ≥20% di CU, (e) tidak ada karakter
  terpotong tepi, (f) tidak ada pohon lollipop/alur ladang di frame. Bandingkan dengan
  frame referensi Timeless (garasi padat) — bila satu framing hero-nya meja/dinding,
  perbaiki (jangan loloskan).
- METRIK DENSITAS (baru, restudy §4 — metode 5-frame mean 1080p, skrip
  `timeless-race/restudy-8/measure_texture.py`: frame full-res PNG persentil 5/25/50/75/95,
  lap_var = scipy laplace 4-tetangga, edge% = Sobel magnitude > 120, warna = exact unique
  RGB): ukur pada stills test DAN final. Target: **edge% ≥6%, lap_var ≥350, warna ≥100 ribu**
  (referensi 1080p mean 8,09% / 423,9 / 152.308; Penisilin v2 1,90% / 210,0 / 58.520).
  Bila stills test <3% / <200 / <60.000, dunia masih terlalu polos — TAMBAH prop/tekstur/
  tulisan SEBELUM full run. JANGAN menaikkan ketajaman via setting render (bukan itu
  penyebabnya). CATATAN: angka warna parent lama (frame tunggal ~25 rb) TIDAK bisa
  direproduksi dan JANGAN dipakai — metode restudy yang konsisten di atas yang berlaku.
- PERBANDINGAN SIDE-BY-SIDE DENGAN REFERENSI (perintah L 3 Des 07:32, §0.6 — WAJIB sebelum
  stills dikirim ke parent): tabel perbandingan di checkpoint (satu baris per still:
  pasangan referensi + angka densitas kami vs referensi + palet + kedalaman 3 lapis +
  aksi + verdict SAMAKAN/MENDEKATI/JAUH). Angka H1/H2/H3 adalah LANTAI — still yang lolos
  angka tapi terlihat lebih tipis/pucat/datar dari referensinya = GAGAL.
- Caption = naskah persis di frame cek (kata kunci: 1928, Penicillium, 200, Lysol).
- Tulis `REBUILD-V3-CHECKPOINT.md` + perbarui `QA-V2-REPORT.md`? TIDAK — tulis
  `QA-V3-REPORT.md` baru (format sama seperti QA-V2-REPORT.md).

## 7. FILE + LAPORAN AKHIR

- Stok: `~/workspace/tutorial-aUFG_61BpZ0/output/stock-3d/diremehkan-01-penisilin-3d.mp4` (v3),
  backup v2 `.../diremehkan-01-penisilin-3d-v1.mp4`.
- Stills untuk L: set stills v3 (27 framing §4 + klaster lempar + twist, 1080×1920, nama jelas
  per shot) di `project/out/demo/frames-penisilin-test/` — dikirim ke L SEBELUM full run;
  full run hanya setelah L setuju (aturan 3 Des 07:28, lihat §6.2/§6.3/§8).
- Cek: `~/workspace/youtube-learn/KruScTmPReg/diremehkan/cek/penisilin-cek-v2.mp4`.
- Laporan akhir ke parent begitu selesai: file + ukuran + md5 + durasi + LUFS/TP + hasil QA
  + GATE VISUAL per-shot (lolos/gagal per framing) + cacat sisa yang JUJUR (termasuk aksi
  yang TIDAK BISA dianimasikan kit + yang didekati) + link cek (atau "link gagal, file lokal").
- Bila test run gagal 2× berturut-turut atau full run gagal, laporkan SEGERA dengan status +
  log error — jangan diam.

## 8. RENDER HOLD + KOREKSI §8 (MENUNGGU CEK L ATAS PILOT KARET-BAN v2) — status 3 Des 07:28

**RENDER HOLD (perintah parent 05:59, DIPERKETAT aturan L 3 Des 07:28): lanjutkan kerja
persiapan (world/script/staging/QA prep, termasuk test run 30 frame sebagai validasi), TAPI
JANGAN trigger render final Actions (full run) sampai DUA syarat terpenuhi: (a) koreksi §8
Penisilin + verdict L atas pilot Karet-ban v2 diteruskan oleh parent; DAN (b) L MENYETUJUI
stills v3. Alur wajib: perbaikan → stills → kirim stills ke parent untuk L cek → TUNGGU
persetujuan L → baru trigger FULL. QA internal lolos BUKAN izin render. JANGAN trigger FULL
atas inisiatif sendiri. Alasan hold (a): bila formula berubah dari hasil cek pilot, render
final yang sudah jalan harus diulang. Bila full run sudah terlanjur ter-trigger SEBELUM pesan
hold sampai, laporkan apa adanya di `REBUILD-V3-CHECKPOINT.md` (run ID + status) — jangan
sembunyikan.**

### 8.1 Koreksi §8 Penisilin v3 (restudy §8 — MENUNGGU, belum berlaku final)
- TAMBAH setup baru, target a1 ≥16: LAB (meja lab + tabung + mikroskop + cawan + rak + jendela
  lab) — HAPUS "ladang Kentang" (field wide + furrow) sebagai lokasi utama.
- TAMBAH aksi tangan per beat: Fleming mengangkat cawan, meneteskan, mengusap jamur, menulis
  label. Cawan Petri = PROP AKTING, bukan objek diam.
- UBAH dish close-up: beri konteks tangan + alat di frame (jangan ECU piring kosong saja);
  "jamur membunuh bakteri" dibaca lewat aksi.
- FIX rival terpotong tepi kanan (1,5 dtk terakhir) → staging ulang two-shot.
- TAMBAH wajah ≥20% frame di close-up aksi; ekspresi berubah per beat.
- TAMBAH tekstur: urat kayu meja, pantul kaca tabung, kilau cairan, nat bata.
- HAPUS starburst acak f1560 → ganti efek yang terikat aksi (kilau saat jamur bekerja).

### 8.2 Status desain ini terhadap §8 (audit koordinator 05:59 — sudah tercakup vs konflik)
SUDAH TERCAKUP di desain: lab interior lengkap (§3, 20+ elemen); "ladang Kentang" dihapus
(§3 butir 20); aksi tangan per beat (§4/§5: angkat, lempar, meneteskan, menuang, mengangkat
botol); rival two-shot S10d tanpa potong tepi; wajah ≥20% di CU (§4 S1b/S5b/S9b/S10c);
tekstur urat kayu/pantul kaca/kilau cairan/nat bata (§3 butir 21).
**DUA KONFLIK yang menunggu putusan §8 final:**
(a) S6a ECU cawan top-down TANPA karakter — §8 minta dish close-up punya konteks tangan +
alat, bukan ECU piring kosong. Desain ini membelanya sebagai pengecualian sah H3(b)
(bukti sains, seperti ECU roda referensi) + dipasangkan S9a (cawan diangkat ke cahaya,
ada tangan). Bila §8 final tetap menuntut konteks tangan di S6a, ubah S6a: tangan Fleming
masuk frame dari bawah memegang tepi cawan (fxPetri + tangan, kamera tetap top-down ~65°).
(b) Starburst/twist burst f1542–1567 (§5 S10b, "sudah ada") — §8 minta HAPUS starburst acak
f1560, ganti kilau terikat aksi (kilau saat jamur bekerja). Bila §8 final menegaskan,
ganti burst itu dengan ring/kilau di cawan meja saat "200" (f1542) — JANGAN pertahankan
starburst acak.
**Persiapan yang boleh jalan sekarang:** buat burst S10b MUDAH diganti (satu flag/parameter
di story.ts), dan S6a MUDAH diberi tangan (posisi tangan sudah disiapkan di staging) —
supaya saat §8 final sampai, perubahannya tinggal 1 commit, bukan rework.

### 8.3 Checklist pra-render baru (restudy §8 — berlaku penuh setelah §8 sampai)
1. Hitung a1 SEBELUM render: target ≥16; laporkan a1/a2 di checkpoint. → **Audit desain:
   a1 = 27, a2 = 0 (§2 H2).**
2. Hitung aksi spesifik: target ≥45% segmen; tiap beat = 1 aksi tangan + 1 ekspresi. →
   **Audit desain: 10/10 shot = 100%; 26/27 framing = 96% (§2 H3).**
3. LARANGAN: bidang datar polos >25% frame; tokoh terpotong tepi; tokoh <5% frame tanpa
   fungsi; wide lokasi sama >2× tanpa staging baru. → **Audit desain: tidak ada bidang
   datar >25% (lab penuh prop); S10d two-shot penuh tanpa potong tepi; tokoh terkecil
   (S2a establishing) punya fungsi orientasi; lokasi lab dipakai 27× tapi staging baru
   tiap framing (korolari H2: lokasi sama ≠ shot sama).**
4. Tekstur per objek: tiap material (bata/kayu/logam/kain/tanah/air) punya tekstur sendiri
   — cek di still frame pra-render. → **§3 butir 21; gate ukur §6.5.**
5. Diagram = di dalam dunia (pola: magnetron Microwave, X-ray Spiral, GRANIT London). →
   **Bagan pertumbuhan + peta di dinding lab (§2 H5).**
6. Teks diegetik: papan/label di dunia membawa fakta; teks kinetik 1 kata/scene. →
   **LYSOL, PENICILLIUM, 1928, peta, bagan (§2 H5).**
7. (Perintah L 3 Des 07:32) Perbandingan side-by-side dengan frame referensi setara (§0.6):
   tiap still dibandingkan di 4 dimensi (densitas terukur + palet hangat-jenuh + kedalaman
   3 lapis + aksi per beat); tabel perbandingan di checkpoint SEBELUM stills dikirim ke
   parent; still verdict JAUH tidak boleh dikirim. Angka H1/H2/H3 adalah LANTAI, bukan target.
