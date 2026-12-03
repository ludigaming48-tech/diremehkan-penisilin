# REWORK STAGING — Penisilin v3 (worker staging, 3 Des 2026)

Satu pass dalam: staging + aksi + WARNA (brief L 11:55: "Warnanya juga kurang bagus" /
"Kurang cerah dan gak jreng gitu" — S10a + S4b DITOLAK L). Pagar §0: boleh ubah
`world.ts`, `story.ts` (CAMS+DOF), `cast.ts` (stage()). TETAP TERTUTUP: paint.ts /
lights.ts / grade.ts (worker paralel), toon.ts, Bridge.tsx, Root.tsx, workflow,
timing, TOTAL=1811, naskah/VO/audio. STILLS DULU — jangan trigger FULL.
Jangan edit `REBUILD-V3-CHECKPOINT.md` (milik koordinator).

## 0. Temuan kunci: geometri kepala SEBENARNYA (koreksi solver)

`toon.ts bodyFront`: sole=975, legs 1.4*HH, torso 1.1*HH, HH=222, H.b=111.
Canvas -> dunia: y = D0+2.106 - canvas_y*0.00216.
- crown (198) -> **D0+1.68**; headCtr hc (309) -> **D0+1.44**; mulut (~359) -> **D0+1.33**;
  chin (420) -> **D0+1.20**; dada (~542) -> **D0+1.03**.
- Solver lama pakai D0+1.75 (kepala) / D0+2.16 (mahkota) — SALAH. Dengan geometri benar,
  solver MEREPRODUKSI foto nyata S10c: mulut CURR 85.9% (foto ~85%) ✓.
- Akibat: semua `look` y D0+1.75/1.8 di CU menempatkan kepala DI BAWAH tengah frame.
  Perbaikan S10c: look y -> D0+1.44 (pusat kepala sebenarnya).
- Rumus #11 TETAP BENAR: tangan terangkat D0+1.43 (canvas 313) — sudah di cast.ts.

## 1. Target warna rework (brief L 11:55, diukur tiap still baru — metode Hasler-Suesstrunk)

colorful ≥70 · sat ≥0,30 · lum_std ≥55 · P5–P95 ≥180 · lum_mean ≥120.
Set L (diukur ulang sesi ini, cocok dgn angka parent):
S10a colorful 18,9 sat 0,31 lum_mean 89,9 lum_std 12,3 P5–P95 23 ·
S4b 31,4 / 0,18 / 126,3 / 49,6 / 123 · S1a 50,8 / 0,35 / 90,8 / 21,4 / 32 ·
S6a 20,6 / 0,15 / 124,9 / 45,5 / 142. Referensi Timeless: colorful 67,7–90,9,
lum_std ~58, P5–P95 ~195. Caption di 81,2–83,5% y (diukur dari still).

## 2. Keputusan solver (file: work-staging-v3.py di folder penisilin — SALINAN solver;
## /tmp/staging-v3.py asli, /tmp bisa hilang saat restart)

- S10c NEW-A (dipilih): pos (181, D0+1.7, 69.3), look (181.8, D0+1.44, 72), fov 32,
  pushK 0.0015. Mulut 57.8% (f1700) / 58.8% (f1780) — JAUH dari band caption 79%;
  mahkota 32.7%, dagu 67% (kepala utuh ~34% tinggi frame). HeadTilt +10 (bowed)
  geser mulut +~2-3 pt — tetap aman.
- S10a CAND-A2 (dipilih) + kerumunan 6 orang: pos (195, D0+3.0, 60),
  look (180, D0+1.3, 72), fov 48. Kepala 15,3–70,4% x (semua di frame),
  titik langit-langit 21,8% (dari 30,1%), kepala ~1,75x lebih besar (4–5% -> ~8%).
  Grup dirapatkan: FLOR 176.8->177.8, CHN 182->181, PRYCE 183.8->182.6,
  COL1 176.2, COL2 183.8 (BARU staged di S10a — sebelumnya S10a cuma 4 orang).
- S2a CAND-B2 (dipilih): pos (173, D0+2.6, 55), look (181, D0+1.2, 75), fov 52.
  FLEM 17,9%, PRYCE 29,3%, langit-langit 19,8%, jendela 86,9% (di frame).
  Idle TETAP (183, 71.5) — di (186, 64.5) kepala -73,9% (di luar frame).
- S2b CAND-A (dipilih) + CUT f200 + CUT f284: pos (176, D0+2.2, 57),
  look (182.5, D0+1.1, 65), fov 48; march DIKEMBALIKAN 186->179.7 di z=64.5
  (batch 3 ubah ke 183 untuk kamera lama; kamera baru butuh 186 untuk masuk
  dari tepi 0%). Lintasan: kepala 0,1% (f200) -> 23,1% (f240) -> 85,8% (f280);
  lutut + kaki terlihat semua frame (57,8–67,5% y). PRYCE di luar frame
  (112–116%) — diterima, ini momen jalan Fleming. Bebas tabrakan: bin (174.5,64.5)
  5,2 m di barat ujung jalan; crate B (175.1,62.9), stool (183,60), hose (171,59)
  semua jauh dari garis z=64.5. Idle S2a (183,71.5) + cut menyembunyikan lompatan.
- S6aAlt z=68.8 (dipilih; S6A_HAND=true): komentar §8 lama SALAH — di z=68.0 tangan
  di (91%, 140%) DI LUAR frame (bukan "(78%, 97%)"). Di z=68.8: tangan (83,2%, 92,4%)
  DI FRAME, mahkota (50%, 86,6%), kepala (50%, 92,2%) — kepala mengintip di tepi
  bawah, cawan (50%, 56,4%), label (50%, 43,7%) tetap terbaca. Fleming di dalam
  footprint meja (z 66–74) — badannya di bawah slab tertutup meja, tangan/kepala
  di atas slab terlihat (lean-over).
- S6b E1 (dipilih — kamera dari TIMUR, baru): pos (184.5, D0+1.9, 67.5),
  look (179.8, D0+1.44, 71), fov 36. Kepala (53,1%, 48,3%, ~11% tinggi frame),
  label (52,5%, 60,3%), cawan (69,4%, 66,0%), burst (69,7%, 34,2%) — SEMUA di
  frame, vertikal (kepala di atas label di atas cawan). B4/B5 (geser Fleming
  ke timur) GAGAL: cawan/label keluar frame (-8,7% / -30,9%). Fokus DOF f747
  dipindah ke titik tengah (179.8, D0+1.35, 70.8) — kepala 6,7 m vs cawan 4,5 m.
- S10d CAND-D3 (dipilih) + grup dirapatkan: pos (175.5, D0+2.3, 62),
  look (180, D0+1.44, 71.5), fov 42. FLOR 92,3% (rentang kepala 86–98%, pas di
  frame), PRYCE 11,0%, CHN 21,8%, FLEM 71,0%; kepala ~1,35x lebih besar.
  FLOR 177.5->178.2, CHN 182->181.8, PRYCE 183.2->182.8. D1 ditolak (FLOR 100,1%).
- S9b NEW w0.26 (dipilih): cawan (179.91, D0+1.42, 69.07) w 0.26 — tepi kanan
  28,8% (< 30% target, caption mulai ~34-35%), pusat 13,9%, tepi atas 71,3%.
  Arah KOREKSI: kamera S9b right=(-0.98,0,0.19) — +x dunia = ke KIRI layar;
  kandidat L1/L2 lama (geser ke barat) SALAH arah (cawan ke 71%/88%).
  Cawan DI TANGAN: MUSTAHIL di kit front-view (tidak ada lengan forward-hold;
  lengan wave hanya ke atas-samping) — dicatat sebagai batas kit, beat
  "presents to camera" dipertahankan.
- S3d: burst "clang" y D0+1.2 -> D0+0.95 (dasar D0+0.5, tumpang tindih bibir
  tong D0+0.7 — berjangkar, tidak melayang).
- S3c: jejak gerak — 2 kartu petri lunak (soft) di dishArc(f-3.6) w 0.35 dan
  dishArc(f-7.2) w 0.25, kunci petriTrail1/2. Perluasan helper petri() (param soft).
- S8b: deretan 5 labu di z 73.2 (x 159/161/163/165/167, h 0.4/0.5 selang-seling)
  + cairan BERWARNA (merah/kuning/hijau/biru/pink) + cairan di 2 beaker + 2 labu
  flanking. Stack cawan TETAP (160/166, 69.5) — pindah ke 162/164 akan menutup
  torso Florey/Chain dari kamera SW.
- S10b glint: TWIST_BURST="glint"; cabang glint DIUBAH — burst KECIL w 0.35 DI labu
  yang dipegang (fx, D0+1.82, fz), bukan ring di cawan meja (implementasi lama).
- DOF: f200 fokus mengikuti pejalan (x=186-6.3*smooth((f-200)/84), D0+1.6, 64.5);
  f1249 fokus -> (179.91, D0+1.42, 69.07); f747 fokus -> (179.8, D0+1.35, 70.8);
  f1207 fokus y D0+2.45 -> D0+1.73 (STALE: cawan S9a sebenarnya di D0+1.73, rumus #11).
  f692, f1400 (cInf 0), f1600, f1780 tidak berubah.

## 3. Unsur warna jenuh per shot (world.ts — brief L 11:55)

- JENDELA BERISI (semua shot dgn jendela: S1a/S2a/S4a/S4b/S5a/S5b/S9a/S9b/S9c):
  bidang #bcd8e8 -> biru langit CERAH #79c7f2 + matahari kuning #ffd94a
  (182.3, D0+4.3) + 3 awan putih (MeshBasicMaterial, terang) + bukit hijau #3f8f3f
  (y D0+1.2–1.7) — semua di z 91.88, dalam bukaan jendela, di belakang mullion.
- Botol CERAH di meja utama (S1a/S2c/S4a/S4b/S5b/S9b/S10b/S10d): 4 botol baru
  merah #d92b1f (172.2, 68.9), kuning #f5b81e (175.2, 69.2), hijau #1f9d4d
  (186.2, 69.2), biru #2266ee (188.2, 69.2) — di luar posisi tokoh + prop hero.
- S6a ECU: cawan agar kuning #f2c230 di cawan kecil (180.3, 70.5) + cairan MERAH
  di labu 24a (180.0, 69.7) + dropper (bulb merah #d92b1f) di (181.3–181.8, 69.55)
  + vial biru (181.8, 69.9) — hijau jamur + cincin krem + kuning + merah.
- S8b: cairan labu warna-warni (lihat §2).
- S10a: kerumunan 6 orang (jaket warna-warni townsfolk 2/4 + biru/merah/hijau/
  cokelat tokoh) + papan tulis GELAP di dinding barat (x 154.2–154.45, z 82–88,
  y D0+2.2–3.6, #232833 + garis kapur putih + garis merah) — zona GELAP tegas
  vs langit-langit/jendela TERANG.
- S2a/S2b: keset lantai merah-gelap #6e2a22 (x 176–184, z 58–62) — zona gelap +
  jenuh di foreground; stool (183,60) duduk di atasnya.
- S4b: latar = jendela berisi + botol cerah + kabinet merah timur + rak tabung
  (cairan amber/hijau/biru sudah ada).

## 4. Status per item (1–12)

1. Rumus #11 — SUDAH di kode (batch 3); verifikasi ulang di still baru. S9a DOF
   fokus diperbaiki (D0+2.45 -> D0+1.73). S9b cawan-di-tangan: BATAS KIT (catat §2).
2. Wide ketat — S10a (A2 + 6 orang + papan tulis), S2a (B2 + keset + dressing),
   S6a (S6A_HAND, §3).
3. S6A_HAND + glint — flag true, Fleming z 68.8; TWIST_BURST glint, burst kecil
   di labu. (S6aAlt di-render f720 untuk verifikasi.)
4. S10c caption-over-mouth — NEW-A (mulut ~58%). Kepala kedua SUDAH diperbaiki
   batch 3 (CHN tidak di-stage di S10c).
5. S5a staging terbalik — SUDAH (batch 3b, f600). Konfirmasi saja.
6. S3b reach — SUDAH (pose 1.0, f410). Konfirmasi saja.
7. S2b kaki — CAND-A + cut f200/f284 + march 186->179.7 z 64.5. Verifikasi
   strip f200/f240/f280.
8. S8b skala produksi — deretan 5 labu + cairan warna + beaker/flask. Verifikasi f1190.
9. S9b — cawan w 0.26 di (179.91, ...), tepi kanan 28,8%. Verifikasi f1300.
10. S3c terbang — jejak 2 kartu lunak. Verifikasi f425.
11. Framing cuts — S4a/S5b/S9c SUDAH (batch 3); S3d burst D0+0.95; S6c debu SUDAH
    (batch 3b, 8 puff w0.18) + verifikasi sumber cahaya (lampu gantung 181,70 di
    atas cluster debu) di f850; S6b E1; S10d D3.
12. a1 ≥16 — dipertahankan (tidak ada shot digabung; cut ≠ setup baru).

## 5. Log eksekusi

- 3 Des ~12:05 WIB: EDQUOT — tulis ke /home DITOLAK ("Disk quota exceeded"),
  /tmp 100% penuh. Scan du/find ikut antrean agen lain (lambat, dimatikan).
  ~12:13 WIB: tulis PULIH (probe 10 MB OK; df 117G/150G). /tmp 43M bebas,
  /var/tmp 1,9G bebas — render pakai TMPDIR=/var/tmp/staging-render.
  Render lookwork paralel (f0+f1450, sejak 05:04 UTC) masih jalan saat edit
  dimulai — bundle-nya sudah dibangun sebelum edit; tidak menyentuh
  /tmp/penisilin-bundle-reuse.
- 3 Des ~12:20 WIB: MILESTONE 1 — kode selesai + tsc 0 error + commit + push
  `a19518b` (story.ts +49/-? , cast.ts 89, world.ts 91 baris; 4 file dgn progress).
  `npx tsc` SALAH (npx menarik paket `tsc` lain — "not the tsc you are looking
  for"); tsc benar = `/tmp/tsc-install/node_modules/.bin/tsc --noEmit`
  (typescript 5.6 standalone; proyek tidak punya tsc di node_modules/.bin).
  Solver disalin ke `../work-staging-v3.py` (di luar repo, seperti work-solver.py).
- 3 Des ~12:25 WIB: bundle baru dibangun dari a19518b ->
  /var/tmp/staging-bundle (47,8 MB). /tmp 100% PENUH lagi — bundle + render
  pakai /var/tmp/staging-bundle + /var/tmp/staging-render (TMPDIR + REMOTION_TMP).
  Render verifikasi 15 frame 0.5-scale dimulai ->
  out/demo/frames-penisilin-v3/rw-*.jpg (f1700,720,1450,240,755,1300,200,280,
  425,1190,1560,1795,150,445,850). Render lookwork paralel masih jalan
  (f0 selesai 05:08 UTC, f1450 dalam antrean) — CPU berbagi, render lambat.
- 3 Des ~12:35 WIB: RENDER #1 — frame pertama f1700 330 dtk (warmup + CPU berbagi
  dgn render lookwork), lalu frame f720 GAGAL TULIS: EDQUOT lagi (errno -122)
  saat menulis rw-720.jpg — proses crash, 13 frame sisa tidak ter-render.
  Kuota berfluktuasi: probe 10 MB gagal 12:35, tapi tulis 5 B / 100 KB / 1 MB
  OK semenit kemudian (headroom >=1 MB). Render lookwork paralel SELESAI
  (0 proses penisilin-stills) — CPU kini bebas. RESUME 14 frame ke
  out/demo/frames-penisilin-v3/rw- (720,1450,240,755,1300,200,280,425,1190,
  1560,1795,150,445,850) dgn bundle sama.
- VERIFIKASI f1700 (S10c) — SELESAI, DILIHAT LANGSUNG (rw-1700.jpg, 0.5-scale):
  mulut (garis bergelombang) di ~63% y — BERSIH dari caption "SEJARAH" (~82-84%),
  margin ~19 pt; kepala utuh (mahkota+topi ~28%, dagu ~78%); keringat di pelipis
  kanan terlihat; ekspresi nervous terbaca; kepala kedua TIDAK ada. Solver
  prediksi mulut 57,8% — aktual ~63% (headTilt +10 bowed geser +5 pt, masih
  aman). Angka (0.5-scale): lap 455,5 ✓ / edge 3,38% / warna 25.040 /
  colorful 54,8 (target ≥70 — BELUM; sat 0,35 ✓, lum_mean 104,7, lum_std 46,0,
  P5–P95 174 — CU wajah ketat: dinding bata ungu masih mendominasi; angkat warna
  lanjutan milik worker paint/lights/grade). Catatan: kepala aktual LEBIH BESAR
  dari prediksi solver (mahkota+topi), ~50% tinggi frame — tetap komposisi CU
  yang bagus.
- HANDOFF LOOK 91384b9 (3 Des 12:28 WIB): ungu HILANG TOTAL di smoke LOOK
  (f0/f1450 @0.5: sat 0,68, edge 5,83/5,39%, lap 686/548) — tapi colorful
  52,7/40,4 (target ≥70), P5–P95 66/55 (target ≥180), lum_std 24/18 (target
  ≥55), lum_mean 113/115 (target ≥120) BELUM tercapai. HEAD lokal SUDAH
  91384b9 (LOOK kerja di clone yang sama — pull tidak diperlukan).
- MILESTONE 2 — HANDOFF LOOK, 3 item world.ts (SELESAI di kode, tsc 0):
  1. ceilM: planksHD()+tint #e6c9a3 → planksWarmHD() tanpa tint.
  2. glassM labGlass: color #cfe0e8 → map windowGlass(), opacity 0.85
     (sesuai doc paint.ts:406). Tetap lam() two-tone (sisi teduh diredupkan
     shade). CATATAN: kaca jendela BUKAN glassM — langit jendela adalah plane
     MeshBasicMaterial z 91.88 (tetap); glassM hanya alat gelas lab.
  3. botCols PEKAT di kedua definisi (baris 441 + 477): hijau #4da32a, biru
     #2a6ad0, amber #d08a10, teal #0a9a7a, cokelat #a86a10; UNGU LAMA #5a4a6a
     DIGANTI pink jenuh #d9367e (bukan dijenuhkan — perintah "jangan
     kembalikan tint ungu/biru"). redM #8a3a2a → #a83a22, brassM #c8a03a →
     #e8b020 (nilai eksak handoff).
  GAP WARNA (sisi staging): smoke LOOK sudah MEMUAT staging a19518b saya
  (jendela langit + botol terang + papan tulis + kerumunan 6 orang) — colorful
  naik 18,9 → 40,4 di S10a tapi masih <70; P5–P95/lum_std jauh dari target
  karena ruangan backlit tertutup. Yang BELUM ditutup di milestone ini:
  blok hue BESAR tambahan di S10a (meja 50% frame) + langit terang masuk
  frame S10a (jendela di luar frame A2 — tidak bisa tanpa putar kamera) +
  bayangan pekat nyata. Keputusan: lihat dulu f1450 resume-render (staging
  lama + look lama) untuk komposisi meja aktual, baru tambah dressing
  (poster merah dinding barat / item tepi meja / ketel hitam) di milestone 3
  bila perlu — jangan tambah buta. Set rw-* (bundle pra-91384b9) TIDAK
  dipresentasikan sebagai final; worker VERIFIKASI re-render dari HEAD final.
- VERIFIKASI f720 (S6a, S6A_HAND) — SEBAGIAN GAGAL, DILIHAT LANGSUNG (rw-720.jpg,
  0.5-scale, look LAMA): cawan top-down + koloni hijau + label PENICILLIUM TERBACA
  ✓; kepala Fleming mengintip di tepi bawah ✓ (lean-over terbaca). TAPI TANGAN
  TIDAK DI FRAME: lengan biru keluar di tepi kanan (~100% x, ~88% y), tidak ada
  tangan — solver prediksi (83,2%, 92,4%) SALAH (offset wave hand aktual >0,37 m
  ke timur). Angka (look lama): lap 261,8 / edge 2,53% / warna 17.788 /
  colorful 19,1 (0/5 gate — look lama, bukan final). CATATAN: caption f720
  mid-transisi ("IA" saja — kata BAKTERIA belum utuh); still S6a sebaiknya
  ~f735. Area atas frame (40%) masih meja kosong — agar kuning terbaca abu-biru
  di look lama (teduh biru; look baru membunuh ini).
- VERIFIKASI f1450 (S10a) — DILIHAT LANGSUNG (rw-1450.jpg, 0.5-scale, look
  LAMA): 6 kepala ✓ (band ~50-55% y, ~6-8% — L-set 4-5%); papan tulis GELAP
  terbaca di dinding jauh kanan ✓; westNotice hijau terlihat ✓; caption "1942"
  ✓. TAPI meja ~25-30% frame MASIH KOSONG (botol terang kecil + jarang);
  langit-langit ~30%, lantai ~30% — tiga bidang datar mendominasi. Angka (look
  lama): lap 243,0 / edge 1,73% / warna 15.311 / colorful 21,3 (1/5 gate).
  Smoke LOOK (look BARU, staging sama): colorful 40,4 / P5–P95 55 / lum_std 18
  — look baru ~gandakan angka, tapi komposisi meja kosong membatasi.
- RESTART LAYANAN ~12:45 WIB: resume render TERBUNUH (SIGTERM, 551 dtk, 3/15
  frame selesai — 1700/720/1450); /tmp + /var/tmp TERHAPUS TOTAL (bundle
  staging, tsc-install, solver /tmp hilang — salinan solver di
  work-staging-v3.py (home) AMAN). tsc DIINSTALL ULANG persisten di
  ~/workspace/tsc-install (TypeScript 5.6.3) — jangan lagi di /tmp.
- MILESTONE 3 — PERBAIKAN DARI VERIFIKASI f720/f1450 (SELESAI di kode, tsc 0):
  a. S6aAlt look +0,3 timur (story.ts:200, look x 180,6 → 180,9): tangan
     ~105% → ~87% (1 m ≈ 60 pt @4 m); cawan/label/kepala (x 180,6) tetap
     sejajar di ~32% x; dropper ujung dekat tetap di frame (~74% x).
  b. RED BENCH RUNNER (world.ts §12c): pita merah #a83a22 x 173-187, z 67,8-
     68,9 + garis emas #e8b020 — SATU blok hue BESAR di meja S10a + band merah
     di depan meja untuk shot selatan + isi bawah cawan di ECU S6a. (12) cawan
     (186,68,5) + botol (175,68,5) DIPINDAH ke z 69,6 (akan terkubur runner);
     (7) edge items (z 67,5), botol terang (z 68,9-69,2), cawan hero (z 70),
     label (z 70,35), props S6a (z ≥69,55) semua clear. CATATAN: Fleming S6aAlt
     berdiri di (180,6, 68,8) — di dalam footprint runner; dari kamera top-down
     S6a, torsonya menutupi tengah pita → terbaca runner lewat DI BELAKANGNYA
     (satu-satunya shot dgn tokoh di z 67,8-68,9).
  c. RED WALL CHART dinding barat (world.ts §24, setelah deklarasi redM/
     brassM — TS2448: const block-scoped, poster TIDAK boleh di atas deklarasi):
     backing merah x 154,22-154,28, z 83-85, y D0+3,9-5,0 + cakram emas r0,32
     + 2 garis putih — tepat di atas papan tulis, utara rak (z 60-80).
- RENCANA VERIFIKASI ULANG: bundle LAMA hilang — rebuild dari HEAD final,
  render 15 frame (14 + f0) @0.5 ke frames-penisilin-v3/rw-* (timpa 3 lama),
  ukur + lihat semua. Set rw-* lama (bundle pra-91384b9) SUDAH tidak final.
- VERIFIKASI LOOK BARU (bundle 775c331, 47,9 MB) — f0 + f1700, DILIHAT LANGSUNG:
  UNGU HILANG TOTAL. f0 (S1a hook): langit-langit KAYU HANGAT (bukan ungu),
  dinding bata krem, lantai kayu hangat, jendela biru cerah + bukit hijau di tepi
  kanan ✓; Fleming + tokoh berkacamata angkat cawan (koloni hijau terbaca) ✓;
  runner merah terbaca sebagai band di depan meja ✓; caption "BAYANGKAN" ✓.
  ANGKA f0 (0.5-scale): lap 694,6 ✓ / edge 6,28% ✓ (LOLOS H1 — frame pertama
  yang lolos edge!) / warna 41.194 / colorful 56,0 (target ≥70 — BELUM) /
  sat 0,67 ✓ / lum_mean 116,3 (target ≥120 — dekat) / lum_std 23,1 /
  P5–P95 62 (target ≥180 — JAUH; frame didominasi kayu hangat satu nada;
  jendela biru hanya selarik di tepi kanan S1a). f1700 (S10c, look baru): dinding
  bata hangat + rak botol WARNA (hijau/merah/oranye terbaca) ✓; mulut ~62% y
  TETAP BERSIH dari "SEJARAH" (~82%) ✓ (fix caption terverifikasi di look baru
  juga). ANGKA f1700: lap 550,2 ✓ / edge 5,03% / warna 35.728 / colorful 55,1 /
  sat 0,59 ✓ / lum_mean 125,3 ✓ / lum_std 45,9 (target ≥55 — dekat) /
  P5–P95 174 (target ≥180 — 6 poin lagi). SISA GAP WARNA (jujur): colorful
  ~55-56 di dua frame (butuh blok hue besar LEBIH BESAR dari yang staging bisa
  beri di ruangan backlit — jendela biru tidak bisa masuk frame S1a/S10a tanpa
  putar kamera; kurva S keras sudah dicoba LOOK dan gagal) + lum_std/P5–P95
  (tidak ada bayangan pekat nyata — AO/blob adalah domain lights, bukan staging).
  Domain staging sudah maksimal; putusan akhir di tangan worker VERIFIKASI +
  parent.
- RENDER 16 FRAME CRASH: Chrome "Target closed" (Page.captureScreenshot) di
  frame ke-3 (f720) setelah 995 dtk — kemungkinan OOM (Mem 7,9 GB, free 1,0 GB,
  lane lain padat). Hanya f0 + f1700 (baru) terselamatkan; rw-240 (05:35) +
  rw-1450 (05:32) yang ada di disk adalah versi LOOK LAMA dari resume render
  yang terbunuh restart (staging OK, look lama — JANGAN pakai sebagai final).
  RETRY 14 frame (720,1450,240,755,1300,200,280,425,1190,1560,1795,150,445,850)
  diluncurkan dari bundle 775c331; bila crash lagi, resume sisanya.
- VERIFIKASI 16 FRAME (bundle 775c331, 0.5-scale) — ANGKA KESELURUHAN: lap mean
  581,4 (L-set 251,7) — 16/16 ≥350 ✓; edge mean 6,0% (L-set 2,57%) — 8/16 ≥6%
  (f0 6,28 / f1300 6,94 / f1450 6,09 / f150 6,26 / f425 6,76 / f445 7,59 /
  f755 7,31 / f850 7,78); di bawah 6%: f1190 5,83 / f1560 4,60 / f1700 5,03 /
  f1795 5,54 / f200 4,99 / f240 5,00 / f280 4,94 / f720 5,43. Warna 0.5-scale
  mean 38.691 (gate warna 100k adalah gate FULL-res — angka 0.5-scale TIDAK
  bisa memutuskannya; worker VERIFIKASI ukur di 1.0). SAT: 16/16 LOLOS
  (0,49-0,67) ✓✓. Colorful ≥70: HANYA f1300 (71,3). lum_mean ≥120: f1300 /
  f1700 / f445 / f850. lum_std ≥55: 0/16 (maks 45,9 f1700). P5–P95 ≥180: 0/16
  (maks 174 f1700). f1300 3/5 gate (terbaik), f1700/f445/f850 2/5, sisanya 1/5.
- VERIFIKASI PER FRAME (dilihat langsung, 16/16):
  f0 S1a SELESAI (kayu hangat, jendela biru, cawan+tokoh, runner; edge 6,28% ✓).
  f150 S2a SELESAI (jendela besar, runner, mat, crates; kepala kecil = wide).
  f200/f240/f280 S2b SELESAI ✓✓ (masuk tepi kiri 0%, lintas tengah badan penuh
  + kaki, keluar tepi kanan — walk-in terbaca penuh).
  f425 S3c SELESAI (3 cawan berjejer = jejak terbang + tong terlihat; pelempar
  di S3b sesuai desain cut).
  f445 S3d SELESAI ✓ (burst "clang" KECIL tepat di mulut tong).
  f720 S6a SEBAGIAN — tangan di tepi kanan (~98% x, ~50% terpotong), BUKAN
  (83,2%) seperti prediksi solver (tanda cam.right solver terbalik untuk
  kamera menghadap utara). Cawan+label terbaca, kepala mengintip ✓. Caption
  f720 mid-transisi ("IA") — still S6a sebaiknya ~f735.
  f755 S6b SEBAGIAN — reframe E1 BERHASIL (kepala+label+cawan bertumpuk
  vertikal) TAPI starburst "name" w0,7 RAKSASA (~25% frame, hitam, menutupi
  poster merah) — cacat visual.
  f850 S6c SEBAGIAN — debu = bintik putih kecil tersebar (bukan gumpal besar
  lagi ✓) TAPI sumber cahaya (lampu/jendela) TIDAK di frame (kamera low-angle;
  lampu 53° off-axis, jendela di luar frame) — caption "TERBENGKALAI" membawa
  beat. Diterima sebagai parsial (perbaiki butuh ubah framing shot / shaft
  cahaya — risiko ke shot lain, beat minor).
  f1190 S8b SELESAI (deretan labu + lab penuh + labu hero menapak di meja —
  tidak melayang; kepala tetap ~4% di wide establishing, row terbaca sebagai
  meja sibuk, bukan garis rapi).
  f1300 S9b SELESAI ✓✓ (cawan tepi kanan ~22% x, caption "PEMBUNUH" mulai
  ~30% x — BERSIH; jendela langit besar; colorful 71,3 LOLOS — satu-satunya).
  f1450 S10a SELESAI (staging): 6 kepala + runner merah + poster merah +
  papan tulis + rak botol warna + langit-langit kayu hangat; edge 6,09% ✓.
  f1560 S10b SELESAI ✓ (glint KECIL di dalam labu, starburst besar HILANG).
  f1700 S10c SELESAI ✓✓ (mulut ~62% y bersih dari caption; P5–P95 174).
  f1795 S10d SELESAI ✓ (4 kepala di frame, FLOR ~90% x di dalam tepi).
- MILESTONE 4 — 2 PERBAIKAN DARI VERIFIKASI (SELESAI di kode, tsc 0):
  a. S6a tangan: look S6aAlt DIKEMBALIKAN 180,9 → 180,6 (pan timur ternyata
     geser scene ke KANAN + tangan billboard-sticky) + Fleming S6aAlt
     (180,6, 68,8) → (180,7, 68,8) — tangan ikut tokoh 1:1. Perkiraan: tangan
     ~82% x, kepala ~38-43% x, cawan/label ~50% x. Komentar solver di cast.ts
     dikoreksi (tanda cam.right untuk kamera utara).
  b. S6b burst "name" w 0,7 → 0,3 (glint kecil, posisi sama) — aturan §8 yang
     sama dengan twist burst S10b.
  Verifikasi ulang: rebuild bundle + render f720 + f755 saja.
- VERIFIKASI MILESTONE 4 (bundle 36c9107, 0.5-scale) — KEDUA FIX LOLOS:
  f720 BARU: tangan JELAS DI FRAME (~78% x, ~88% y — gumpal gelap di ujung
  lengan biru terangkat, tidak terpotong tepi) ✓✓; cawan ~50% x, label ~50% x,
  kepala ~45% x (bawah) — komposisi ECU lengkap (cawan+tangan+alat+label).
  Angka: lap 361,2 / edge 5,26% / colorful 41,7. S6a SELESAI.
  f755 BARU: starburst "name" kini glint KECIL (~8% frame, titik putih +
  duri tipis di ~65% x, ~33% y) ✓✓; poster merah + cakram emas UTUH terlihat
  ✓; kepala+label+cawan tetap bertumpuk vertikal. Angka: lap 659,5 /
  edge 6,96% ✓ / colorful 45,0. S6b SELESAI.
  Bundle TERKONFIRMASI baru: bundle.js mengandung "180.7" (marker milestone 4).
- CAPTION S6a (frame still): f705 = TANPA caption (jeda kata); f720 = "IA"
  (ekor kata BAKTERIA, mid-transisi); f735 = "MENAMAI" (UTUH). Rekomendasi
  untuk koordinator: still S6a pakai f735 (caption utuh + staging terverifikasi)
  — bukan f720. Staging stabil di f705/f720/f735 (tangan ~78% x di ketiganya).
- STATUS AKHIR: HEAD 36c9107 (push OK). 17 frame terverifikasi di
  out/demo/frames-penisilin-v3/rw-* (0, 150, 200, 240, 280, 425, 445, 705, 720,
  735, 755, 850, 1190, 1300, 1450, 1560, 1700, 1795 — 18 file). FULL TIDAK PERNAH
  di-trigger (hold L utuh). tsc 0 errors (tsc persisten ~/workspace/tsc-install,
  TS 5.6.3 — /tmp/tsc-install hilang saat restart layanan).
- [hasil verifikasi frame lain di bawah]
