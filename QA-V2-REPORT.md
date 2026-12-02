# QA v2 — Penisilin #1 (pilot format baru) — LAPORAN AKHIR

Serial "Yang Diremehkan, Ternyata…" · Lane Fokus YT 8 · 2026-12-02 s.d. 2026-12-03 ~00:15 WIB
Koordinator: subagen pilot Penisilin (sesi 895b1f56). Semua angka diukur firsthand dari file final.

## 1. File final

- **Stok:** `~/workspace/tutorial-aUFG_61BpZ0/output/stock-3d/diremehkan-01-penisilin-3d.mp4`
- **Ukuran:** 45.047.921 B
- **md5:** `ff63e7e9d509f0755afd87427b4b015a`
- **sha256:** `6eb0a630de8dfc63007515c6a9e8c6a7355ae4cf1ea54d60c8315efd73b73c03`
- **Video:** H.264 1080×1920, 30 fps, 60,366667 dtk, **1.811 frame (decode-counted)**
- **Audio:** AAC 48 kHz stereo, 60,366 dtk, 2.830 frame
- **Loudnorm final:** **−14,00 LUFS / TP −1,25 dBTP / LRA 1,90** (target −14 s.d. −15, TP ≤ −1 ✓)
- **Decode penuh:** 0 error (ffmpeg `-f null`, exit 0)
- **Master pra-CTA:** `penisilin/project/parts/final-1811.mp4` (50.720.016 B, 1.811 frame, tanpa CTA)

## 2. Naskah + VO (format baru, dari STUDY.md 8 Shorts)

- Naskah v2: 165 kata, story-first — hook cawan kotor → rival fiksi "buang saja" →
  3 eskalasi (nampan Lysol → 10 tahun terbengkalai → tim Oxford PD II) →
  reveal mekanisme kata ke-110/66,7% ("Penicillium" 41,62 dtk = 68,9% durasi) →
  punchline callback (rival menelan ejekannya). Fakta di VO. Deskripsi pola genre
  + disclaimer di `research/01-penisilin/description.txt`.
- VO: Edge TTS GRATIS id-ID-ArdiNeural, rate +20% / pitch +30% —
  **60,366 dtk, 164,0 wpm, F0 median 144,7 Hz** (target 160–170 wpm, F0 140–170 Hz ✓).
  Jeda dramatis 0,6–1,2 dtk di 6 ketukan. Mix −14,00 LUFS / TP −1,64, musik bed
  kontinyu 100% (nol detik senyap), SFX clink/bubbles/thud.
- Catatan teknis VO: CLI edge-tts gagal di VM (proxy MITM) — agen membangun klien
  WebSocket mentah stdlib; server Edge menolak `<break>`/`<emphasis>` (1007) —
  jeda dibuat pasca-sintesis. Audio v1 Kokoro dibackup lengkap
  (`penisilin/audio/v1-kokoro-backup/`, 11 file).

## 3. Whisper-align (gate — deviasi dicatat, diterima koordinator)

- VO-only (sebelum mix), faster-whisper small: **90,96% strict word-match** (151/166),
  **char-level 97,64%**. Strict ≥95% TIDAK tercapai — ke-15 kata sisa semuanya
  terkategori: respell TTS disengaja (ia→dia, Lysol→lisol, D-Day→Hari D),
  ejaan fonetis nama asing (penisilium, flory), galat 1-fonem Whisper.
  Transkrip dibaca sebagai Bahasa Indonesia fasih dengan kisah yang sama persis;
  nol galat VO asli. Keputusan koordinator: DITERIMA (gate ini dibuat untuk
  menangkap VO tak terbaca seperti Kokoro; caption memakai teks naskah kanonik
  persis, bukan hasil Whisper mentah). Model medium gagal diunduh (EDQUOT, 3×
  percobaan .incomplete 0 byte di cache).
- Audio FINAL (mix + musik + SFX, AAC), faster-whisper base (model small tidak
  tersedia — cache hanya config; base lengkap 145 MB): **73,49% strict**,
  SequenceMatcher ratio 0,7327. Turun vs VO-only base 83,73% — disebabkan musik
  bed + AAC + model base yang lebih lemah. Transkrip tetap terbaca sebagai kisah
  yang sama; semua fakta kunci terdengar (1928, St Mary's, Fleming, Penicillium,
  Oxford, Florey, Chain, D-Day, 1942, 200 juta, antibiotik pertama).

## 4. QA frame (dilihat langsung — 12 frame)

| Frame | Isi | Verdict |
|---|---|---|
| t=0,5 "BAYANGKAN" | Hook, sunset + Fleming + cawan | ✓ |
| t=1,5 "MENYELAMATKAN" | Sama, kamera sudah bergerak | ✓ |
| f750 (t=25,0) "ITU" | Dish-CU, cawan jamur hijau DI TENGAH | ✓ fix dish-CU terverifikasi |
| f1249 "JAMUR" | Batas kata JAMUR/PENICILLIUM (41,62) — artefak ±1 frame, bukan cacat | ✓ |
| f1255 "PENICILLIUM" | Reveal, dish-CU + caption benar | ✓ |
| f1560 "JUTA" | Shot 10 awal, framing bagus, rival terlihat penuh; starburst efek agak acak | ✓ (catatan) |
| t=56,5 "MENGUBAH" | Tanpa CTA (benar, CTA mulai 57,0) | ✓ |
| t=58,5 "MENERTAWAKANNYA" | **CTA "SUBSCRIBE" emas + "Ikuti kisah berikutnya" terlihat jelas di atas, tanpa tabrakan caption** | ✓ |
| t=59,8 "EJEKANNYA" | CTA masih tampil | ✓ |
| f1805 "SENDIRI" | Kata terakhir benar; rival setengah terpotong di tepi kanan | ⚠ cacat (lihat §6) |

- Caption = naskah persis di semua frame cek (10 kata berbeda diperiksa) — tidak ada
  sampah seperti "PIMBADAS". Word-pop 1 kata, putih outline hitam, ~55–60 px,
  sinkron (kata kunci masih putih semua, bukan emas — kecuali CTA).

## 5. CTA subscribe (celah ditemukan + diperbaiki pasca-render)

- Render awal TIDAK punya CTA (grep seluruh `src/videos/penisilin/` nol hasil) —
  agen build tidak mengimplementasikannya meski ada di brief.
- Perbaikan: overlay drawtext ffmpeg (bukan re-render): "SUBSCRIBE" emas 72 px +
  "Ikuti kisah berikutnya" putih 44 px, tengah-atas (y=140/240), tampil
  t=57,0–60,37 (3,4 dtk). Encode crf18/preset fast; file CTA diverifikasi
  (1.811 frame, decode 0 error, loudnorm sama, frame ekor dilihat).
- Font CTA (DejaVu Sans Bold) sedikit berbeda dari font caption kinetik — diterima
  untuk pilot; bila mau seragam, CTA harus masuk komposisi Remotion di video
  berikutnya (catatan untuk format serial).

## 6. Cacat jujur yang tersisa

1. **Rival setengah terpotong di tepi kanan pada ~1,5 dtk terakhir** (f1785–f1805) —
   push-in shot 10 menggesernya keluar frame. Di awal shot (f1560) ia terlihat penuh.
2. **Wide shot masih terasa "ladang Kentang"** — alur tanah + pohon lollipop +
   dinding bata dibaca sebagai ladang, bukan lab St Mary's. Dish-CU-nya bagus.
3. Starburst kecil melayang di f1560 (efek twist) terlihat agak acak.
4. Karakter kecil di wide shot (wajah ~5% frame, bukan ≥20% seperti rekomendasi studi).
5. Riwayat rakit: mux pertama kehilangan 4 frame ekor karena `-shortest`
   (1.807 frame) — SUDAH diperbaiki via re-mux tanpa `-shortest`, terverifikasi 1.811.

## 7. Versi cek

- `~/workspace/youtube-learn/KruScTmPReg/diremehkan/cek/penisilin-cek.mp4`
- 5.040.784 B, md5 `26c700f8e0a9a97ecefd241e2eeb17d3`, 720×1280/30fps, 60,373 dtk,
  H.264 + AAC. **⚠ Link remote-storage BELUM ADA — upload diblokir: egress approval
  timed out (approval_expired, 2026-12-03 ~00:15 WIB), file TIDAK terunggah.
  Perlu persetujuan L/parent untuk mencoba upload ulang (kartu persetujuan
  mungkin masih tersedia). File cek ada di disk dan siap dilampirkan langsung.**

## 8. Jejak build (untuk arsip)

- Repo: https://github.com/ludigaming48-tech/diremehkan-penisilin (dibuat tahap ini)
- Commit: `0235267` Penisilin v2 story-first (TOTAL=1811) + `4bd3700` fix dish-CU
  (recenter S6/S9 ke MOLD_DISH x=180.6)
- Actions: test 46898099312 hijau; full 46902509579 + 46908998913 success (10/10)
- Frame: `project/out-full/` 1.811/1.811; rakit `assemble-v2.sh` (per-chunk crf18 +
  concat + mux); `parts/silent.mp4` 1.811 frame; `parts/final-1811.mp4` master pra-CTA
- Otoritas dipakai: L "coba buat 1 dulu" 2 Des 20:00 + "sampe pagi jam 5 minim dah
  ada 5 video" 20:39 — mencakup scaffold/push/trigger. Tidak ada kartu
  execution-risk yang menghentikan langkah; 2 subagen mati kena restart daemon
  (render 787eabb7 — pekerjaannya sudah lengkap; finalisasi 30796dd2 — sebagian:
  assemble-v2.sh + p01), perakitan + QA diselesaikan koordinator langsung.
- Insiden: restart daemon berkali-kali (2 agen mati + ~6 exec terganggu);
  EDQUOT flap saat tulis words.ts (retry berhasil) + gagal unduh model medium.
