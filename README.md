# penisilin — serial "Yang Diremehkan, Ternyata…"

Komposisi: `PenisilinShort` (Remotion 4 + Three.js, 1080×1920, 30 fps, 1811 frame = 60.366 dtk).
Dibuat dari template Kentang v3 (`../template/`, lihat `../SETUP.md`).

- Dunia 3D: `src/videos/penisilin/` (world/paint/build/cast/lights/grade/story/words/Bridge).
- Audio: `../audio/mix.wav` — TIDAK ikut di repo ini; mux di VM setelah render.

## Cara render

1. Tab **Actions** > **Render PenisilinShort chunks** > **Run workflow** > mode `test`
   (30 frame pertama — validasi pipeline: npm ci + Chrome + PenisilinShort jalan).
2. Kalau test lolos, Run workflow > mode `full` (10 job paralel).
3. Download 10 artifact `penisilin-p*.zip`, taruh di `out/penisilin/frames-*/`,
   rakit mp4 bisu, lalu mux `../audio/mix.wav` di VM:
   `ffmpeg -framerate 30 -i out/penisilin/frames-%04d.jpg -i ../audio/mix.wav -c:v libx264 -pix_fmt yuv420p -c:a aac -shortest penisilin-final.mp4`
   (lalu loudnorm -14 LUFS seperti Kentang v3 bila perlu).

## Rentang chunk (dihitung dari TOTAL=1811, bukan copy-paste Kentang)

| chunk | range |
|-------|-------|
| p01 | 0-181 |
| p02 | 182-363 |
| p03 | 364-545 |
| p04 | 546-727 |
| p05 | 728-909 |
| p06 | 910-1091 |
| p07 | 1092-1273 |
| p08 | 1274-1455 |
| p09 | 1456-1637 |
| p10 | 1638-1810 |


Tidak ada mining / crypto — ini render video biasa (Remotion + Three.js).
