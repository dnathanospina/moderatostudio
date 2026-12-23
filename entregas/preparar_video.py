#!/usr/bin/env python3
"""Prepara un vídeo para el reproductor de una entrega: lo trocea (HLS) y cifra cada trozo (AES-128).

Uso:
  python3 entregas/preparar_video.py ligero.mp4 entregas/<codigo>/v/<n> > web-<n>.json

- ligero.mp4: versión de 1080p del vídeo de entrega, con el audio original sin recodificar:
    ffmpeg -i entrega.mp4 -vf scale=1920:1080:flags=lanczos -c:v libx264 -preset faster -crf 22 \\
      -maxrate 2800k -bufsize 5600k -pix_fmt yuv420p -g 100 -keyint_min 100 -sc_threshold 0 \\
      -x264-params aq-mode=3 -c:a copy ligero.mp4
- Lo que imprime (clave, carpeta y duración de cada trozo) va en la obra, como "web", dentro de datos.json,
  que se cifra con la contraseña. En el repositorio, que es público, solo quedan trozos ilegibles.
- "inicio" en cada movimiento: segundo de la obra en que empieza.
"""
import base64, glob, json, os, re, subprocess, sys, tempfile
from cryptography.hazmat.primitives import padding
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes


def main():
    origen, destino = sys.argv[1:3]
    os.makedirs(destino, exist_ok=True)
    clave = os.urandom(16)
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', origen, '-map', '0:v:0', '-map', '0:a:0', '-c', 'copy', '-f', 'hls',
                        '-hls_time', '8', '-hls_playlist_type', 'vod', '-hls_segment_filename', tmp + '/%03d.ts', tmp + '/l.m3u8'], check=True)
        duraciones = [round(float(x), 4) for x in re.findall(r'#EXTINF:([\d.]+)', open(tmp + '/l.m3u8').read())]
        trozos = sorted(glob.glob(tmp + '/*.ts'))
        assert len(trozos) == len(duraciones)
        for n, ruta in enumerate(trozos):
            relleno = padding.PKCS7(128).padder()
            plano = relleno.update(open(ruta, 'rb').read()) + relleno.finalize()
            # IV = número de orden del trozo, el que usa HLS si no se indica otro; la clave es distinta en cada vídeo
            c = Cipher(algorithms.AES(clave), modes.CBC(n.to_bytes(16, 'big'))).encryptor()
            open(os.path.join(destino, f'{n:03d}.ts'), 'wb').write(c.update(plano) + c.finalize())
    json.dump({'clave': base64.b64encode(clave).decode(), 'carpeta': 'v/' + os.path.basename(destino.rstrip('/')), 'trozos': duraciones}, sys.stdout)


if __name__ == '__main__':
    main()
