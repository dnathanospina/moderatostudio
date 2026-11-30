# Genera assets/video/portada-fondo.mp4 (mashup de fondo de la portada). Ejecutar desde la raíz del repositorio: bash herramientas/portada-fondo.sh
# Tratamiento: sin desenfoque + opacidad baja sobre el color sombra (#1E1B18), sin sonido, en bucle.
set -e
M=portafolio/media
F=1.5        # fundido entre fragmentos (s)
A=0.45       # opacidad del vídeo sobre sombra
B=0          # desenfoque (sigma); 0 = sin desenfoque
# archivo:inicio:duración — el primero empieza 1,5 s después del último para que el bucle no se note
SEGS="01:21.5:4.5 02:40:6 04:15:6 02:8:6 04:33:6 02:46:6 01:20:1.5"
if [ "$B" = "0" ]; then BLUR=null; else BLUR="gblur=sigma=$B"; fi
in=""; fc=""; i=0; durs=()
for s in $SEGS; do IFS=: read f st d <<< "$s"; durs+=($d)
 in="$in -ss $st -t $d -i $M/muestra-$f.mp4"
 fc="$fc[$i:v]fps=24,scale=1920:1080:flags=lanczos,setsar=1,eq=saturation=0.7,${BLUR},format=rgb24,lutrgb=r='val*$A+30*(1-$A)':g='val*$A+27*(1-$A)':b='val*$A+24*(1-$A)',format=yuv420p,settb=AVTB[s$i];"; i=$((i+1)); done
prev="s0"; acc=${durs[0]}
for j in $(seq 1 $((i-1))); do off=$(python3 -c "print($acc-$F)"); fc="$fc[$prev][s$j]xfade=transition=fade:duration=$F:offset=$off[x$j];"; prev="x$j"; acc=$(python3 -c "print($acc-$F+${durs[$j]})"); done
ffmpeg -v error -y $in -filter_complex "${fc%;}" -map "[$prev]" -an -c:v libx264 -preset veryfast -crf 26 -profile:v high -pix_fmt yuv420p -movflags +faststart assets/video/portada-fondo.mp4
# Respaldo animado (cuando el navegador no deja arrancar el vídeo). Todos los fotogramas completos (kmax=1): con fotogramas parciales Safari lo mostraba pixelado.
rm -rf /tmp/pf-webp && mkdir -p /tmp/pf-webp && ffmpeg -v error -i assets/video/portada-fondo.mp4 -vf "fps=12,scale=960:540" /tmp/pf-webp/%04d.png
python3 -c "
import glob; from PIL import Image
f=sorted(glob.glob('/tmp/pf-webp/*.png')); i=[Image.open(x).convert('RGB') for x in f]
i[0].save('assets/video/portada-fondo.webp',save_all=True,append_images=i[1:],duration=83,loop=0,quality=50,method=4,kmin=0,kmax=1,minimize_size=False,allow_mixed=False)"
