# ADAPTASI VO v2 — CHECKPOINT (diperbarui tiap langkah)

- 2026-12-02 ~21:00 WIB: mulai. Durasi mix.wav terukur 60,366479 dtk -> TOTAL 1811.
  words.json v2: 165 kata kanonik, Whisper small, monotonik, terakhir 59,94-60,18.
  "Penicillium" 41,62-42,04 (frame 1249). "200" = dua+ratus 51,40-51,66 (frame 1542).
  Bridge.tsx terverifikasi BERSIH (tanpa dispose manual).
- words.ts v2 TERGENERASI (scripts/gen_words_v2.py, 164 entri, token==naskah, monotonik,
  last e 60,18; EDQUOT flap 1x saat tulis pertama, retry langsung berhasil).
- story.ts v2: TOTAL 1811, SNAP 51,40, FLASH_AT 114, 10 shot kontigu, CAMS/DOF hitung ulang,
  reveal Penicillium f1249 di shot 9. cast.ts v2: semua trigger baru (9,66/16,42/17,44/19,28/
  21,42/24,90/27,94-dust/34,34/35,52/41,62/45,0/51,40), shot 3/7/8/9 di-restage.
  Root 1811, workflow matrix chunks.py-identik (182/chunk), README + gpu-script 1811.
  Bridge.tsx: dispose BERSIH terverifikasi + komentar frame crossfade diperbarui.
- Verifikasi: chunks.py == workflow; grep bersih (1908/1875/63.60 — sisa 1875 hanya docstring
  peringatan chunks.py); shot kontigu; CAMS key di dalam shot; DOF terurut <1811; tsc: NOL error
  di story/cast/words.ts (error lain hanya di file template tak tersentuh + resolusi modul lokal;
  Actions npm ci akan membuktikan bundling).
- Test run 46898099312 HIJAU 21m14s (semua step OK). 30 frame terunduh, 1080x1920, mean ~117, visual OK: bench emas + Fleming/Pryce + cawan, caption BAYANGKAN (f0) / OBAT (f29) tepat.
- CACAT VISUAL f750/f1249/f1270: dish-CU shot 6+9 aim x=180, cawan jamur di x=180.6 -> di luar frame (16 deg off-axis, fov 30), ~350 frame meja kosong. FIX: S6a/S6b/S9a/S9b/S9c recenter ke MOLD_DISH x=180.6 (pos+0.6, look 180->180.6). Re-render chunk terdampak p04/p05/p07/p08 via full run baru.
