#!/bin/sh
# encode.sh <L|P> <framesDir> <voiceDir> <out.mp4>
# Blends 4 subframes into each frame (motion blur), builds the soundtrack and writes a 60 fps H.264 MP4.
set -e
here=$(cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d)
node "$here/audio2.cjs" "$1" "$3" "$tmp/mix.wav" > /dev/null
ffmpeg -v error -y -framerate 240 -i "$2/s%06d.jpg" -i "$tmp/mix.wav" \
  -vf "tmix=frames=4:weights='1 1 1 1',select='eq(mod(n\,4)\,3)',setpts=N/(60*TB),scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -af "volume=-2dB,alimiter=limit=0.84:level=false" \
  -r 60 -c:v libx264 -preset slow -crf 18 -tune animation -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a aac -b:a 192k -movflags +faststart -shortest "$4"
rm -rf "$tmp"
