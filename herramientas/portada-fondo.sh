# Genera assets/video/portada-fondo.mp4 (mashup de fondo de la portada). Ejecutar desde la raíz del repositorio: bash herramientas/portada-fondo.sh
set -e
M=portafolio/media
F=1.5
# archivo:inicio:duración:gamma (gamma >1 aclara)
SEGS="03:11.5:4.5:1.45 01:20:6:1.0 02:40:6:1.05 04:15:6:0.8 03:49:6:1.35 02:8:6:1.0 03:10:1.5:1.45"
in=""; fc=""; i=0; durs=()
for s in $SEGS; do IFS=: read f st d g <<< "$s"; durs+=($d)
 in="$in -ss $st -t $d -i $M/muestra-$f.mp4"
 fc="$fc[$i:v]fps=24,scale=960:540:flags=bicubic,setsar=1,format=yuv420p,eq=gamma=$g:saturation=0.6,gblur=sigma=11:steps=3,curves=all='0/0 0.25/0.12 0.6/0.36 1/0.56',colorbalance=rm=0.04:bm=-0.05,settb=AVTB[s$i];"; i=$((i+1)); done
prev="s0"; acc=${durs[0]}
for j in 1 2 3 4 5 6; do off=$(python3 -c "print($acc-$F)"); fc="$fc[$prev][s$j]xfade=transition=fade:duration=$F:offset=$off[x$j];"; prev="x$j"; acc=$(python3 -c "print($acc-$F+${durs[$j]})"); done
ffmpeg -v error -y $in -filter_complex "${fc%;}" -map "[$prev]" -an -c:v libx264 -preset veryfast -crf 27 -profile:v high -pix_fmt yuv420p -movflags +faststart assets/video/portada-fondo.mp4
