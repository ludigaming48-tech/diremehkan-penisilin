# PASS-2 STAGING — Penisilin v3 (worker staging, 3 Des 2026 ~15:25 WIB)

Worktree SENDIRI: `worktrees/pass2-staging` (detached HEAD 5bd4829). JANGAN sentuh
proyek utama, JANGAN commit/push, JANGAN trigger Actions. Render LOKAL saja.
File boleh edit: HANYA `src/videos/penisilin/story.ts` (CAMS+DOF+burst/flag) dan
`src/videos/penisilin/cast.ts` (stage()). Solver: `work-pass2-staging.py` (salinan
work-staging-v3.py + seksi PASS2 di akhir). Aturan keras: TIDAK ADA klaim staging
tanpa still di frame yang sama — solver BUKAN bukti.

## 0b. TUAS [8] FRAMING KETAT — solver + edit SELESAI (3 Des ~15:35 WIB, brief tambahan 15:25)
Perintah L atas still S10a v3: "Dan Bukannya itu terlalu jauh dari kameranya ya al?" Target: kepala wide ≥10%; HARD GATE: tidak boleh ada wide yang semua kepalanya <8%.
- UKUR FIRSTHAND baseline (crop 4x still v3 1080×1920): S10a f1450 kepala 3,3–3,8% (topi 4,7%); S2a f150 ~2,4%; S8b f1190 ~2,5%. Klaim doc "~8%" utk CAND-A2 **SALAH** (pola sama spt prediksi tangan S6a). Solver CURR: S10a 2,6–3,6% / S2a 2,7% / S8b 2,8–3,0% — solver ~10–20% RENDAH vs ukur (kalibrasi ×1,15–1,2: solver ≥8,5% ≈ ukur ≥10%).
- S6a f735: tangan DI FRAME (~75%, ~90%), kepala mengintip (mahkota 88%, terpotong tepi bawah), cawan (50%, 56,6%), label (50%, 43,5%) — solver cocok still. **S6a TIDAK DIUBAH**.
- GEOMETRI: kepala toon H/W 0,94 (toon.ts) → lebar 0,51 m = ~19% lebar frame di tinggi 10%; 6 kepala tanpa overlap butuh 113% lebar frame — klaster rapat + overlap ~18% adalah keharusan. Kamera diagonal GAGAL saat dirapatkan (jendela/chart/labbu keluar frame); **kamera lurus dari selatan** kuncinya — jendela kembali masuk frame.
- DIPILIH: **S10a A16-CLUS3** — cam (180, D0+2,5, 64), look (180, D0+1,35, 72), fov 36 → 6 kepala solver 9,8–10,7% (x 12–90%), jendela tengah 50% (atas 15,7%) + jam 9,7%, cawan 20%/66%, plafon KELUAR, lampu KELUAR (diterima). Klaster 0,42 m / rentang 2,1 m, z-staggered (FLEM 71,4 depan). **S2a B8c** — cam (179,75, D0+2,3, 64), look (179,75, D0+1,3, 72,5), fov 36 → kepala 10,3%/9,7% (x 21%/77%), jendela UTUH 7–88% + jam 13%; idle PINDAH ke bawah jendela (FLEM 180,5; PRYCE 179 — hanya S2a, cut f200 sembunyikan lompatan). Growth chart tetap di luar — diterima. **S8b C13** — cam (162,8, D0+2,4, 63,5), look (162,8, D0+1,35, 71,5), fov 36 → FLOR 9,2% (77,5%), CHN 8,7% (11,2%), labu 89%, chart 58%/18,5%. Jendela KELUAR (diterima: elemen D-Day = bench B + chart + tokoh + labu). Risiko: labu (pusat 89%) — tepi kanannya dicek di still; fallback C14 (fov 38).
- DOF f114/f1178/f1400 semuanya `cInf: 0` — tidak ada focus point yg perlu diubah. S2b/S2c/S10b/c/d TIDAK DIUBAH.

## 0d. ATURAN BEBAN VM — WAJIB, berlaku mulai 3 Des ~15:53 WIB (perintah parent, temuan cek load 15:51)
- Load VM 20–26 di mesin 1,5 CPU = penyebab chat mati/timeout hari ini. Penyumbang: penisilin-bundle.mjs ronde ini + job berat R9 Karet-ban (composite-r9c.py, measure_r9.py, probe-r9b10.mjs, chrome-headless Remotion).
- **Semua job berat lokal (render / komposit / measure / probe / bundle — termasuk tsc) jalan SATU PER SATU, JANGAN paralel** — dalam ronde ini maupun dengan ronde lain. `uptime` adalah satu-satunya koordinasi antar-lane.
- **Sebelum mulai SATU job berat, cek `uptime`: load 1 mnt >10 → TUNGGU 60 dtk, cek lagi sampai <10, baru mulai.**
- Job yang sedang jalan saat aturan datang BOLEH diselesaikan; aturan berlaku untuk job berat BERIKUTNYA. Smoke render per frame = satu job berat — jangan tumpang tindih dengan bundle.
- Insiden 15:50: smoke render pertama OOM-kill — penyebab: bundle pertama tak lengkap (index.html belum tertulis saat timeout 180 dtk membunuh build) → stills script membangun bundle FRESH (berat) BERSAMAAN dengan render Chrome R9 + Karet-ban C3. Pelajaran: (1) bundle WAJIB selesai + index.html ADA sebelum render; (2) jangan render saat lane lain render.

## 0c. VERIFIKASI SMOKE — render jalan (3 Des ~15:50 WIB)
- tsc: 0 error (15:44 WIB, sendirian). Diff: hanya story.ts + cast.ts.
- Bundle: build pertama kena timeout tool 180 dtk di tengah jalan (49M tertulis, `bundle.js` ADA — 244 file). Coba pakai langsung via REUSE_BUNDLE; bila render error = bundle tak lengkap → rebuild di background.
- Smoke @0.5 → `out/demo/smoke-staging/`, 13 frame: 80 (S1b), 150 (S2a [8]), 445 (S3d), 590+600 (S5a), 735 (S6a [8]), 755 (S6b), 950 (S7a), 1040 (S7b), 1075 (S8a), 1190 (S8b [8]), 1395 (S9c), 1450 (S10a [8]). Session proc_251b69515d14.
- Yg dicek per frame (firsthand): S5a kepala di eyepiece? (f590; f600 cadangan) · S7a/S7b labu di tangan? · S9c cincin terlihat? · tiap burst glow terikat objek? · S1b caption bersih? · S2a/S8b/S10a kepala % per tokoh (ukur dr still, target ≥10%, gate: tidak semua <8%) · S6a tangan + kepala mengintip tetap? · S8b labu tidak terpotong tepi?
- Batch 1 (150,1450,590,1190) mulai 09:00 WIB saat load 1 mnt 4,85. Frame 150 selesai 09:10 (~10 mnt/frame — VM lambat).
- **S2a f150 — LOLOS (dilihat langsung, crop 4x).** Kepala FLEM ~10,3% (mahkota ~44,5% / dagu 54,8% — solver 10,3% ✓), PRYCE ~9,7–10,5% (dagu 54,5%) — keduanya ≥ gate 8% dan di target 10% (toleransi ukur ±1%). Jendela UTUH (6–88% x, 13–42% y) + matahari kuning + awan + lapangan hijau + jam di atas (50%, 8%). Plafon cuma strip tipis 0–6%. Caption "TAHUN" bersih (81%, jauh dr wajah). Cawan + label PENICILLIUM + labu kerucut terbaca di meja. Komposisi two-shot bagus (FLEM 18%, PRYCE 72%).
- **RESTART RUNTIME ~16:20 WIB (09:21 UTC): batch 1 terputus saat frame 1450.** Yang selamat: 150.jpg saja (09:10). 1450/590/1190 BELUM render — antre ulang dari 1450. Bundle di /tmp SELAMAT (index.html ADA, 47,9 MB — /tmp tidak terhapus restart kali ini). Load pasca-restart 58,6/43,8/28,4 (semua agen/cron restart bareng) — TUNGGU sampai load 1 mnt <10 baru mulai batch berikutnya (aturan §0d). Memori tersedia 5279 MB (lega pasca-restart).
- Batch 2 (1450,590,1190,950) mulai 09:25 saat load 4,56. 1450 selesai 09:28 (~3 mnt — jauh lebih cepat saat load rendah).
- **S10a f1450 — LOLOS (dilihat langsung, crop 4x).** 6 kepala UTUH di frame (x ~4–92%), kerumunan rapat terbaca natural (bahu bersentuhan, overlap ringan). Ukur: PRYCE 10,5% (mahkota 42,0% / dagu 52,5%), FLEM 9,2% (43,5% / 52,7%), CHN 8,6% (43,9% / 52,5%), 2 kepala topi ~12–13% (topi termasuk). Solver 9,8–10,7% — ukur ~1–1,5% di bawah solver (toleransi ukur ±1%). **Gate LOLOS: tidak ada kepala <8%.** Target 10% tercapai untuk PRYCE + 2 topi; FLEM/CHN 8,6–9,2% (sedikit di bawah — batas geometri: kepala terluar sudah di tepi frame, merapatkan lagi akan MEMOTONG COL1/COL2; framing ini sudah di tepi optimum). Jendela UTUH di belakang (7–92% x, 11–38% y) + matahari + awan + lapangan hijau + jam (50%, 8%). Plafon strip tipis 0–5%. Caption "1942" bersih (81%). Cawan + label PENICILLIUM + labu kerucut di meja depan. Fleming (rambut putih, tengah, tertawa) jadi jangkar visual.
- **S5a f590 — GAGAL (dilihat langsung, crop 3x).** Tiga cacat, SEMUA akibat posisi baru (186,8 / 72,0) — BUKAN warisan v3: (1) **Stage mikroskop MEMOTONG MULUT** — stage box (x 186,85–187,15, y D0+1,24–1,26) tepat di level mulut (D0+1,33) → batang abu-abu horizontal melintasi wajah bawah, terbaca seperti penyumpal mulut. (Risiko ini sudah dicatat di §0b — terjadi persis seperti diperkirakan.) (2) **Kepala MENYEMBUNYIKAN mikroskop** — Fleming hampir tepat di SELATAN mikroskop (selisih x cuma 0,2 m, z 0,29 m) → dari kamera selatan dia tepat di depan mikroskop; yang terlihat hanya tabung hitam mencuat di belakang kepalanya. Wajah menunduk ke kiri-bawah, BUKAN ke eyepiece. Eyepiece ~15% di atas mata. (3) **Spark MASIH asterisk hitam** — w 0,35 di atas tabung dengan latar dinding pucat: sinar hitam tipis terbaca laba-laba (fxBurst tak bisa diedit; pola glint S10b hanya bekerja DI DALAM objek berwarna — di sini tak ada wadahnya). Posisi 1 m v3 SUDAH teratasi (kepala kini DI mikroskop), tapi bacaannya salah. **Perbaikan F1 DITERAPKAN (cast.ts + story.ts DOF):** Fleming (186,6, 72,0) — 0,2 m ke barat; solver F1: mata (55,9%, 49,1%) vs eyepiece (49,3%, 43,0%), stage jelas 5,9% di kiri mulut, tabung+base mikroskop utuh di kiri kepala, tangan push mendarat DI mikroskop (187,08); kamera TAK BERUBAH; spark S5a DIHAPUS (tak ada wadah glint di eyepiece). **Re-verify: f590 + f600 setelah rebuild bundle.**
- **S7a f950 — LOLOS (dilihat langsung).** [5b] TERBUKTI: CHN mengangkat labu DI TANGANNYA — labu tegak (35%, 47%) di tangan terangkat, lengan terlihat menyambung ke dasar labu; tidak melayang, tidak miring. Solver (38,4%, 46,0%) vs ukur (35%, 47%) — selisih 3%. FLOR (73%, 49%) bersih tanpa labu (benar — ini shot CHN). Caption "BERKECAMUK" bersih (81%). Kalender 1928 + growth chart + rak botol terbaca. Catatan: plafon kayu 0–25% (kamera S7a tak diubah dari v3 — bukan scope perbaikan; shot tetap terbaca).
- **S8b f1190 — GAGAL SEBAGIAN: kepala + chart LOLOS, labu TERPOTONG (dilihat langsung, crop 3x).** FLOR ~11% (9%, 43–54%), CHN ~11% (76%, 43–54%) — KEDUANYA ≥10% target [8] ✓; growth chart terbaca (58%, 18,5%) ✓; caption "D-DAY" bersih ✓; plafon strip 0–6% ✓. **TAPI labu besar (labu DI TANGAN FLOR, fhx = FLOR.x − 0,37) TERPOTONG tepi kanan** — pusat ukur ~94%, setengah-lebar ~10% → rentang ~84–104% (kanan ~4% keluar frame); lengan hijau FLOR terlihat memegang dasar labu (labu MEMANG di tangan — yang gagal hanya framingnya, bukan staging tangannya). Solver C13 bilang pusat 90,0% — ukur +4–5% (koreksi empiris baru: pusat labu ukur = solver + 5%). **Perbaikan DITERAPKAN: FLOR 162 → 162,25 (cast.ts id===8)** — solver: labu (81,4%) → ukur ~86,4% (rentang ~76–96%, utuh, margin ~4%); kepala FLOR (68,7%); S8a ikut membaik (labu 72,7% → ~68,5%). Kamera C13 TAK BERUBAH (fov 38 tidak perlu — kepala 11% harus dipertahankan). **Re-verify: f1190 + f1075 (S8a) setelah rebuild bundle.**
- Batch 2 SELESAI 09:39 UTC (exit 0): 1450 206 dtk, 590 189 dtk, 1190 186 dtk, 950 299 dtk. Total smoke terverifikasi: 150 LOLOS, 1450 LOLOS, 950 LOLOS, 590 GAGAL (fix F1), 1190 GAGAL-SEBAGIAN (fix FLOR 162,25). Sisa belum render: 1040, 1395, 80, 445, 755, 1075, 735, 600 — 600 + 1190 + 1075 masuk batch re-verify pasca-rebuild (kode berubah), sisanya batch berikutnya.

## 0. VERIFIKASI V3 DILIHAT LANGSUNG (stills @1.0, project/out/demo/frames-penisilin-v3/)
- S5a f590: kepala Fleming (68%,52%) ~1 m di KANAN mikroskop (33%,42%); mata
  menatap bawah-kiri, BUKAN ke eyepiece. Spark = asterisk hitam besar di atas
  mikroskop. Botol hijau besar di foreground tengah. CACAT TERKONFIRMASI.
- S7a f950 / S7b f1040: labu miring MELAYANG di tengah (52%,55%) tanpa tangan;
  burst S7b = asterisk hitam besar di atas labu. CACAT TERKONFIRMASI.
- S9c f1395: cawan = elips putih datar (28%,50%); cincin TAK TERLIHAT (garis
  fxRing ~2 px, pucat-di-atas-putih, sudut pandang 7°). CACAT TERKONFIRMASI.
- S1b f80: caption "HAMPIR" TEPAT di atas kacamata/mata (mata ~80% y, band
  caption 79-84%). CACAT TERKONFIRMASI.
- S3d f445: burst asterisk hitam (78%,55%) di atas mulut tong (rim ~62%).
- S6b f755: glint kecil (72%,33%) di papan tulis, JAUH dari cawan (69%,66%).
- S8a f1075: labu DI TANGAN Florey ✓ (lengan terangkat terbaca); glint w0.9
  sinarnya menyentuh puncak kepala Florey (67%,52%).
- S6c f850: debu = blob putih di langit-langit; lampu gantung (181,70) 65°
  di atas kamera — 30° DI ATAS tepi atas frame (fov 52°). Butuh reframe total
  → DITINGGALKAN + dilaporkan (sesuai perintah tugas).

## 1. HASIL SOLVER (kandidat saja — bukti = still)
- S1b: CURR mata 80,2% (di band caption), mulut 97,1%. Kandidat A (look y
  D0+1,8 -> D0+1,44, pola S10c): mata 44,2%, mulut 60,5%, dagu 72,6% —
  wajah UTUH bersih dari band 79-84% (caption menyeberang leher/dada saja);
  jendela jadi pita atas (sill 16,1%). DIPILIH A.
- S5a: CURR mata(lean) (62,7%,48,2%) vs eyepiece (35,8%,41,7%) — 27% x
  terpisah. Kandidat B (FLEM 186,8/72,0; look 186,9/D0+1,45/71,9):
  mata(lean) (49,0%,49,1%) vs eyepiece (49,3%,43,0%) — selisih x 0,3%,
  mahkota (50,7%,45,5%) 2,5% di bawah eyepiece; kepala TEPAT di bawah
  eyepiece. DIPILIH B. Catatan: eyepiece D0+1,79 selalu 0,30 m di atas mata
  (D0+1,49) — yang bisa dicapai = kepala MERAPAT ke eyepiece, bukan mata
  sejajar; push pose 0,55 dipertahankan (lean 7,7° = menunduk).
  Spark pindah ke (187, D0+1,9, 72,29) = TEPAT di eyepiece (dulu z 71,8,
  3,6% meleset ke kiri).
- S7a/S7b: CHN hand = (163,64, 71,56) (S7a, right -0,99) / (163,63, 71,5)
  (S7b). Labu w0,6/h0,8 di tangan: S7a (38,4%, 46,0%, atas 41,0%);
  S7b (32,7%, 50,3%, atas 44,1%) — di antara kedua kepala, di tangan CHN.
  DIPILIH w0,6/h0,8 (lebih terbaca dari w0,45; acuan S8a w0,85).
  CHN pemegang (tangannya paling dekat ke tengah) + wave:1, tilt dipertahankan.
- S9c: cawan 21,9-32,3% x (27,1%, 52,9%); petriClear w0,7 = 20,3-33,8% x.
  Sudut pandang cawan 7,3° — kartu datar apa pun setipis ~1% tinggi frame.
  Solusi: fxPetri FLAT (zona bening + mould BERISI, bukan garis tipis) w
  tumbuh 0,45->0,7 di jendela f1389-1400, y D0+1,13 (1 cm di atas torus
  bening 3D D0+1,12 — tanpa z-fight). f1395 (u 0,54): w 0,59.
- S6b glint: BARU (180,6, D0+1,2, 70) -> (69,4%, ~61%) DI ATAS cawan
  (cawan 69,4%, 64,7-66,0%); lama (69,7%, 34,2%) di papan tulis.
- S8a glint: w0,9 menjangkau 65,7-81,1% (menyentuh mahkota 67,1%); w0,35
  = 70,4-76,4% — bersih dari kepala.
- S3d glint: w0,35 di (78,6%, 60,2%), dasar menyentuh bibir tong (64,3%).

## 2. RENCANA EDIT (story.ts + cast.ts saja)
- story.ts: S1b look y D0+1,8->D0+1,44; S5a look -> (186,9, D0+1,45, 71,9);
  DOF f574 focus eyesAt(184,5, 71,5) -> eyesAt(186,8, 72,0).
- cast.ts: S5a FLEM -> (186,8, 72,0); spark -> (187, D0+1,9, 72,29) w0,35.
  S7a/S7b CHN wave:1 + labu ke tangan CHN (w0,6/h0,8, y D0+1,68, tanpa rot).
  S7b burst "takeover" -> di labu, w0,35. S6b burst "name" -> (180,6, D0+1,2,
  70) w0,3. S8a "ok" w0,9->0,35. S3d "clang" w0,9->0,35. S9b "reveal"
  w0,7->0,35 (konsistensi, tidak di still). S9c: fxRing -> petri flat
  (helper petri() + param flat). S6c: TIDAK DIUBAH (lampu butuh reframe).
- Verifikasi: bundle /tmp/penisilin-bundle-staging + smoke @0.5 f600,950,
  1040,1395,80,445,755,1075 (+ f590 S5a — frame still s05a TETAP f590:
  pose statis f574-625, spark u 0,44, caption PENASARAN).

## 3. LOG
- (diisi per milestone)
- **3 Des ~16:47 WIB — WORKER STAGING PENGGANTI mulai (d1c3c9e2).** Pekerja lama mati 16:44 kena restart drain + OOM; pekerjaan selamat di worktree (detached HEAD 5bd4829). Verifikasi diff firsthand: F1 ADA — cast.ts:621 `place(FLEM, 186.6, 72.0)`, spark S5a DIHAPUS (0× `burst("spark"`), story.ts DOF f574 focus eyesAt(186.6, 72.0), S5a look (186.9, D0+1.45, 71.9). FLOR ADA — cast.ts:168 `place(FLOR, 162.25, 71.5)`. Hanya story.ts + cast.ts berubah (git diff --stat: 112+/64-). **tsc 0 error (16:48, sendirian, TS 5.6.3).** Bundle lama di /tmp HILANG (restart) — rebuild dari nol diperlukan. Load VM pasca-restart TINGGI (9,97→13,33→20,37→24,78→21,05): lane lain (R9 + GRADE/WORLD) sedang render — bundle DITUNDA sampai load 1 mnt <10 (§0d). Smoke lama selamat: out/demo/smoke-staging/ 150/1450/590/1190/950 (590+1190 = versi PRA-perbaikan, bukti).
- **3 Des ~16:57 WIB — BUNDLE REBUILD OK.** Load turun 4,18 (Chrome lane lain masih jalan tapi load <10 — gate §0d = uptime). `BUNDLE_OK serveUrl=/tmp/penisilin-bundle-staging sizeMB=47.9`, exit 0, `index.html` ADA (42 dtk — jauh lebih cepat dari build pertama pekerja lama yang timeout 180 dtk). Bundle baru = kode final pasca-F1+FLOR. Lanjut: render batch re-verify ke `out/demo/smoke-staging-r2/`.
- **3 Des ~17:03 WIB — f590 r2 (S5a F1) DILIHAT LANGSUNG (crop 5x, vs f590 lama).** **Verdict: LOLOS DENGAN CATATAN (mulut bersih, mikroskop terlihat, spark hilang).** (1) Spark HILANG ✓ — tidak ada asterisk di mana pun (burst dihapus dari kode, terkonfirmasi di still). (2) Mikroskop TERLIHAT ✓ — tabung hitam + base utuh di kiri kepala (dulu hanya ujung tabung + base kecil, kepala menyembunyikan). (3) Kepala DI mikroskop ✓ — kepala menempel tabung, mata tertutup menunduk ke arah mikroskop, pose "leaning over" terbaca (dulu kepala 1 m di kanan mikroskop). (4) Stage vs mulut — MEMBAIK NYATA tapi TIDAK SEBERSIH klaim solver: batang stage abu-abu kini lewat ~1% DI BAWAH tanda mulut ("<" di ~49%, 52,4%; batang y ~52,8–54%, ujung kanan ~53% x, setara dagu/rahang bawah) — mulut TIDAK lagi dibelah batang (dulu: batang melintasi penuh mulut 38→57% x, terbaca penyumpal mulut), TAPI batang masih menyentuh dagu + tepi bawah mulut, bukan "jelas 5,9% di kiri mulut" seperti klaim solver F1 (lagi-lagi solver ≠ still: ujung batang terukur ~4% di KANAN mulut, bukan 5,9% di kiri). Bacaan gag HILANG — batang kini terbaca sebagai stage mikroskop di depan dagu (masuk akal: stage 9 cm di bawah mulut, Fleming menunduk ke atasnya). **Keputusan: DITERIMA, tidak ada ronde perbaikan ke-2** — geser Fleming lebih ke barat akan menjauhkan kepala dari eyepiece (mengorbankan poin 3 demi ~1% celah dagu); trade-off tidak sepadan. Frame still s05a final = f590 (tetap). Render f590: 318,9 dtk.
- **f600 r2 — KONFIRMASI f590 (pose statis f574–625, 397,9 dtk).** Identik dengan f590: spark hilang, mikroskop terlihat, stage di bawah mulut. Tidak ada temuan baru.
- **3 Des ~17:18 WIB — f1190 r2 (S8b FLOR 162,25) DILIHAT LANGSUNG (crop 4x + banding crop lama-vs-baru, wilayah x 70–100%).** **Verdict: GAGAL — labu MASIH terpotong tepi kanan.** Kepala CHN ~11% + FLOR ~11% ✓ (gate [8] LOLOS, sama seperti batch 1); growth chart (58%, 18,5%) ✓; caption "D-DAY" bersih ✓; lengan hijau FLOR memegang dasar labu ✓. TAPI: leher labu ~89–90% (hampir TAK BERGERAK vs lama ~90%), outline kanan keluar frame di y ~46,5%, blok kuning + dasar kanan ~102–104% = terpotong ~2–4% (sama besarnya dengan pra-perbaikan). **AKAR (baca kode, bukan solver): `cast.ts:721` jangkar labu HARDCODE `162 + cam.right.x*0,37` — bukan FLOR.x — jadi FLOR pindah ke 162,25 tapi labu TETAP; klaim pekerja lama "labu mengikuti tangan FLOR — otomatis ikut" SALAH. Solver juga meleset ke-3 kalinya (klaim labu 81,4% → ukur ~86,4% UTUH; ukur nyata leher ~90%, dasar >100%). FIX #2 DITERAPKAN (satu-satunya retry): jangkar 162 → 162,25 (= FLOR.x) — labu kembali tepat di tangan, geser kiri ~0,25 m. Re-verify f1190 + f1075 pasca-rebuild. Render f1190: 471,2 dtk; f1075: 257,5 dtk. Batch r2 exit 0.**
- **f1075 r2 (S8a) — LOLOS (dilihat langsung).** Labu DI TANGAN FLOR, UTUH (pusat ~66%, rentang ~60–72%); glint "ok" w0,35 DI DALAM labu (asterisk putih kecil, tidak menyentuh kepala); kepala CHN ~28% / FLOR ~49% (shot fov 52, kepala kecil wajar — gate [8] untuk S8b); growth chart + jendela kanan + caption "MEMURNIKAN" bersih. Catatan: labu S8a ikut bergeser di fix #2 (jangkar sama) → re-verify f1075 pasca-fix #2.
- **3 Des ~17:28 WIB — FIX #2: tsc 0 error + BUNDLE r3 OK.** `cast.ts:721` jangkar `162 → 162,25`. tsc 0 error (17:27, sendirian). Rebuild pertama GAGAL EEXIST (symlink `public` sudah ada di dir bundle lama — Remotion menolak re-bundle ke dir tak kosong); solusi: `rm -rf /tmp/penisilin-bundle-staging` (bundle milik sendiri, diizinkan) lalu rebuild → `BUNDLE_OK sizeMB=47.9`, exit 0, `index.html` ADA (25 dtk). Pelajaran dicatat: rebuild bundle WAJIB hapus dir lama dulu. Render re-verify r3 (f1190 + f1075) ke `out/demo/smoke-staging-r3/` (dir BARU — r2 dipertahankan sebagai bukti fix #1 gagal).
- **3 Des ~17:33 WIB — f1190 r3 (S8b fix #2) DILIHAT LANGSUNG (crop 3x).** **Verdict: LOLOS.** Labu UTUH — rentang ~73,6–93,4% x, margin kanan ~6,6% (dulu dasar ~102–104% terpotong); leher ~79–85%; blok kuning utuh; lengan hijau FLOR menyambung ke dasar labu (labu TEPAT di tangan — geometri desain pulih). Kepala CHN ~11% / FLOR ~11% (gate [8] tetap LOLOS); growth chart + caption "D-DAY" bersih. Catatan jujur: tepi kiri labu menyentuh tipis tepi kanan kepala FLOR (~2–3% overlap rambut — labu di depan kepala, wajar karena diangkat di samping kepala; wajah/mata/mulut utuh terbaca). Render 142,8 dtk (load rendah).
- **f1075 r3 (S8a fix #2) — LOLOS.** Labu pindah 66% → ~59% (ikut jangkar), tetap UTUH + di tangan FLOR; glint "ok" di dalam labu; kepala CHN ~28% / FLOR ~49% tak berubah; chart + jendela + caption bersih. Render 151,2 dtk. Batch r3 exit 0.
- **3 Des ~17:40 WIB — BATCH SISA r3b jalan (f1040, f1395, f80, f445, f755, f735, @0.5, bundle r3 REUSE).** Render kini cepat (load rendah): f1040 74,6 dtk, f1395 55,5 dtk.
- **f1040 r3 (S7b) — LOLOS (dilihat langsung).** Labu TEGAK DI TANGAN CHN (~30%, 42–53%, lengan menyambung ke dasar labu) — tidak melayang, tidak miring. Burst "takeover" TERIKAT labu: asterisk putih kecil DI DALAM labu (~30%, 47%), bukan asterisk hitam besar di atas labu (v3). FLOR (~67%) tersenyum; growth chart + caption "MENGAMBIL" bersih. Kepala CHN ~8–9% / FLOR ~8% (fov 48 — gate [8] tidak berlaku untuk S7b).
- **f1395 r3 (S9c) — LOLOS DENGAN CATATAN (dilihat langsung, crop 4x + banding v3-fix3).** Cawan v3 = elips putih KOSONG (terkonfirmasi di still v3-fix3) → kini BERISI: oval hijau-kuning pucat (mould) + titik hijau gelap di tengah, DI DALAM cawan putih; zona bening terbaca sebagai area putih di sekeliling mould (di antara mould dan rim cawan) — itulah "cincin bening" versi flat petri: zona, bukan garis tegas (sesuai desain §1: "zona bening + mould BERISI, bukan garis tipis"). Catatan jujur: cincinnya zona lunak, bukan outline tajam — batas sudut pandang 7° (cawan hampir edge-on, ~1% tinggi frame); di luar itu tidak ada yang bisa kit ini lakukan tanpa reframe total. Caption "BENING" bersih; 3 kepala (CHN ~11% / FLEM ~13% / FLOR ~11%) + jendela + lampu gantung terbaca.
- **f80 r3 (S1b) — LOLOS TEGAS (dilihat langsung).** Mata + kacamata Fleming di ~48% y; caption "HAMPIR" di dada ~83% — jarak 35%, caption BERSIH dari kacamata/mata (v3: mata ~80% tepat di band caption 79–84%). Wajah UTUH (mahkota ~26%, dagu ~68%); jendela jadi pita atas sesuai prediksi. Render 74,7 dtk.
- **f445 r3 (S3d) — LOLOS (dilihat langsung, crop 3x — koreksi ukur awal).** Glint "clang" w0,35 di ~(79%, 59%) — ukur awal dari frame penuh (70%, 55%) SALAH, crop memastikan posisi cocok prediksi solver (78,6%, 60,2%): asterisk KECIL, ujung sinar bawah ~61,5% hanya ~1–2% di atas bibir tong (rim ~62,9%) — terbaca percikan di mulut tong, bukan asterisk hitam besar melayang (v3: asterisk di (78%, 55%), celah 7% dari rim). Render 124,5 dtk.
- **f755 r3 (S6b) — LOLOS (dilihat langsung).** Glint "name" DI ATAS cawan (~58%, 57%, pusat putih + sinar hitam tipis, menyentuh permukaan cawan ~61%) — BUKAN di papan tulis (papan tulis di ~(75%, 33–38%), jauh). Label PENICILLIUM terbaca; kepala FLEM (~50%, 46–52%) + caption "PENISILIN" bersih. Render 172,9 dtk.
- **f735 r3 (S6a) — LOLOS / SESUAI BASELINE (dilihat langsung; S6a TIDAK DIUBAH per §0b).** Tangan (lengan biru) DI FRAME (~75%, ~90%); kepala mengintip DI FRAME (mahkota 88%, wajah 88–98%, dagu terpotong tepi bawah — DESAIN "mengintip", sama persis dengan baseline v3); cawan (50%, 57%) + label PENICILLIUM (50%, 43,5%) terbaca; mould hijau di cawan terbaca jelas dari atas. Caption "MENAMAI" bersih. Render 172,2 dtk. Batch r3b exit 0.
- **3 Des ~17:47 WIB — SEMUA FRAME TERVERIFIKASI. RINGKASAN RONDE PENGGANTI:** tsc 0 error (×2: pra-F1/FLOR + pasca-fix #2); bundle r2 OK (47,9 MB) + bundle r3 OK (47,9 MB, pasca-fix #2, perlu rm dir lama dulu — EEXIST); 12 still di-render + dilihat firsthand (r2: 590/600/1190/1075; r3: 1190/1075/1040/1395/80/445/755/735). Hasil: F1 LOLOS DENGAN CATATAN (f590+f600); FLOR fix #1 GAGAL → fix #2 LOLOS (f1190 r3 + f1075 r3); S7b/S9c/S1b/S3d/S6b/S6a LOLOS (S9c dengan catatan zona lunak). Warisan batch 1+2 (f150/f1450/f950) tetap LOLOS. Tidak ada file lain yang diubah (git diff: hanya story.ts + cast.ts). S6c + S9b tidak disentuh (sesuai batas). Pekerjaan selesai — laporan akhir ke parent.
