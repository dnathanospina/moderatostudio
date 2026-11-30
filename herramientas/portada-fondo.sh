# Genera assets/video/portada-fondo.mp4 (mashup de fondo de la portada). Ejecutar desde la raíz del repositorio: bash herramientas/portada-fondo.sh
# Tratamiento: desenfoque mínimo + opacidad baja sobre el color sombra (#1E1B18), sin sonido, en bucle.
set -e
M=portafolio/media
F=1.5        # fundido entre fragmentos (s)
A=0.42       # opacidad del vídeo sobre sombra
B=2          # desenfoque (sigma)
# archivo:inicio:duración — el primero empieza 1,5 s después del último para que el bucle no se note
SEGS="01:21.5:4.5 02:40:6 04:15:6 02:8:6 04:33:6 02:46:6 01:20:1.5"
in=""; fc=""; i=0; durs=()
for s in $SEGS; do IFS=: read f st d <<< "$s"; durs+=($d)
 in="$in -ss $st -t $d -i $M/muestra-$f.mp4"
 fc="$fc[$i:v]fps=24,scale=1280:720:flags=bicubic,setsar=1,eq=saturation=0.7,gblur=sigma=$B,format=rgb24,lutrgb=r='val*$A+30*(1-$A)':g='val*$A+27*(1-$A)':b='val*$A+24*(1-$A)',format=yuv420p,settb=AVTB[s$i];"; i=$((i+1)); done
prev="s0"; acc=${durs[0]}
for j in $(seq 1 $((i-1))); do off=$(python3 -c "print($acc-$F)"); fc="$fc[$prev][s$j]xfade=transition=fade:duration=$F:offset=$off[x$j];"; prev="x$j"; acc=$(python3 -c "print($acc-$F+${durs[$j]})"); done
ffmpeg -v error -y $in -filter_complex "${fc%;}" -map "[$prev]" -an -c:v libx264 -preset veryfast -crf 28 -profile:v high -pix_fmt yuv420p -movflags +faststart assets/video/portada-fondo.mp4
# Respaldo animado (cuando el navegador no deja arrancar el vídeo)
ffmpeg -v error -y -i assets/video/portada-fondo.mp4 -vf "fps=15,scale=1280:720" -c:v libwebp_anim -quality 55 -compression_level 4 -loop 0 -an assets/video/portada-fondo.webp
