#!/bin/bash
# Penisilin v3 — rakit 1811 frame (out-full-v3) + mux mix.wav -> final + CTA overlay.
# Salinan assemble-v2.sh dengan 2 perbaikan desain §6.4:
#   1. Mux TANPA -shortest (v2 kehilangan 4 frame ekor) — pakai -t 60.366667.
#   2. CTA overlay drawtext (persis QA v2 §5) -> parts-v3/final-cta-v3.mp4.
# Frame v3 diunduh ke out-full-v3/frames-pXX (JANGAN campur dengan out-full/ v2);
# JPEG dihapus per chunk setelah encode (EDQUOT). parts-v3/ terpisah dari parts/ v2.
# Skrip ini TIDAK menyentuh stok — backup v2 + copy v3 ke stok dilakukan manual
# setelah final terverifikasi (md5 v2 dicek dulu).
set -e
cd ~/workspace/youtube-learn/KruScTmPReg/diremehkan/penisilin/project
mkdir -p parts-v3
FRAMES=out-full-v3
declare -A START=( [p01]=0 [p02]=182 [p03]=364 [p04]=546 [p05]=728 [p06]=910 [p07]=1092 [p08]=1274 [p09]=1456 [p10]=1638 )
declare -A FMT=( [p01]=%03d [p02]=%03d [p03]=%03d [p04]=%03d [p05]=%03d [p06]=%04d [p07]=%04d [p08]=%04d [p09]=%04d [p10]=%04d )
declare -A COUNT=( [p01]=182 [p02]=182 [p03]=182 [p04]=182 [p05]=182 [p06]=182 [p07]=182 [p08]=182 [p09]=182 [p10]=173 )
for p in p01 p02 p03 p04 p05 p06 p07 p08 p09 p10; do
  n=$(ls "$FRAMES/frames-$p"/element-*.jpeg 2>/dev/null | wc -l)
  echo "== $p: $n jpeg (harus ${COUNT[$p]})"
  if [ "$n" != "${COUNT[$p]}" ]; then echo "!! $p jumlah frame SALAH — berhenti"; exit 1; fi
  if [ ! -f "parts-v3/$p.mp4" ]; then
    echo "== rakit $p (start ${START[$p]} fmt ${FMT[$p]}) $(date +%H:%M:%S)"
    ffmpeg -y -v error -framerate 30 -start_number ${START[$p]} -i "$FRAMES/frames-$p/element-${FMT[$p]}.jpeg" -c:v libx264 -pix_fmt yuv420p -crf 18 -preset medium "parts-v3/$p.mp4"
    echo "== $p selesai — hapus jpeg $(date +%H:%M:%S)"
    rm -f "$FRAMES/frames-$p"/element-*.jpeg
  else
    echo "== $p sudah ada, lewati"
  fi
done
printf "file 'parts-v3/p01.mp4'\nfile 'parts-v3/p02.mp4'\nfile 'parts-v3/p03.mp4'\nfile 'parts-v3/p04.mp4'\nfile 'parts-v3/p05.mp4'\nfile 'parts-v3/p06.mp4'\nfile 'parts-v3/p07.mp4'\nfile 'parts-v3/p08.mp4'\nfile 'parts-v3/p09.mp4'\nfile 'parts-v3/p10.mp4'\n" > parts-v3.txt
echo "== concat silent $(date +%H:%M:%S)"
ffmpeg -y -v error -f concat -safe 0 -i parts-v3.txt -c copy parts-v3/silent.mp4
echo "== mux audio TANPA -shortest, -t 60.366667 $(date +%H:%M:%S)"
ffmpeg -y -v error -i parts-v3/silent.mp4 -i ../audio/mix.wav -c:v copy -c:a aac -b:a 192k -t 60.366667 parts-v3/final-1811-v3.mp4
echo "== CTA overlay (SUBSCRIBE emas 72px + Ikuti kisah berikutnya putih 44px, t=57.0-60.37) $(date +%H:%M:%S)"
ffmpeg -y -v error -i parts-v3/final-1811-v3.mp4 -vf \
  "drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='SUBSCRIBE':fontsize=72:fontcolor=#FFD700:x=(w-text_w)/2:y=140:enable='between(t,57.0,60.37)',drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='Ikuti kisah berikutnya':fontsize=44:fontcolor=white:x=(w-text_w)/2:y=240:enable='between(t,57.0,60.37)'" \
  -c:v libx264 -pix_fmt yuv420p -crf 18 -preset fast -c:a copy parts-v3/final-cta-v3.mp4
echo "== SELESAI $(date +%H:%M:%S)"
ls -la parts-v3/final-1811-v3.mp4 parts-v3/final-cta-v3.mp4
ffprobe -v error -count_frames -show_entries stream=nb_read_frames,width,height,r_frame_rate,codec_name -show_entries format=duration,size -of default=noprint_wrappers=1 parts-v3/final-cta-v3.mp4
