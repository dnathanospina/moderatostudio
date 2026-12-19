#!/usr/bin/env python3
"""Prepara una página de revisión de tomas (audio) con contraseña.

Uso:
  python3 entregas/cifrar_revision.py datos.json carpeta-de-flac entregas/<codigo>/ "contraseña"

- datos.json: obras, piezas y tomas (ver entregas/README.md, «Revisión de tomas»).
  Cada toma lleva "audio": el nombre del FLAC sin extensión. Este archivo NO se sube al repositorio.
- carpeta-de-flac: los FLAC de las tomas (sin pérdida). Tampoco se sube.
- entregas/<codigo>/: se crea a partir de entregas/revision/plantilla.html. Dentro quedan
  index.html (datos cifrados) y a/01.bin, a/02.bin… (cada audio cifrado, con nombre neutro).

Cifrado: AES-256-GCM con la clave derivada de la contraseña (PBKDF2-SHA256, 600.000 iteraciones),
la misma que usan las entregas. Cada audio lleva su propio vector inicial en los 12 primeros bytes.
En el repositorio público no queda en claro ni el audio, ni los nombres, ni el repertorio.
"""
import base64, json, os, re, subprocess, sys
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

ITERACIONES = 600_000
AQUI = os.path.dirname(os.path.abspath(__file__))


def duracion(ruta):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', ruta],
                       capture_output=True, text=True, check=True)
    return round(float(r.stdout.strip()), 1)


def main():
    origen, flacs, destino, clave = sys.argv[1:5]
    datos = json.load(open(origen, encoding='utf-8'))
    sal = os.urandom(16)
    k = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=sal, iterations=ITERACIONES).derive(clave.encode())
    aes = AESGCM(k)
    os.makedirs(os.path.join(destino, 'a'), exist_ok=True)

    n = 0
    for obra in datos['obras']:
        for pieza in obra['piezas']:
            for toma in pieza['tomas']:
                n += 1
                ruta = os.path.join(flacs, toma.pop('audio') + '.flac')
                plano = open(ruta, 'rb').read()
                iv = os.urandom(12)
                nombre = f'a/{n:02d}.bin'
                with open(os.path.join(destino, nombre), 'wb') as f:
                    f.write(iv + aes.encrypt(iv, plano, None))
                toma.update(src=nombre, dur=duracion(ruta), bytes=len(plano))
                print(f'{nombre}  {len(plano) / 1e6:6.1f} MB  {toma["toma"]} · {pieza["titulo"]}')

    b64 = lambda b: base64.b64encode(b).decode()
    iv = os.urandom(12)
    texto = json.dumps(datos, ensure_ascii=False, separators=(',', ':')).encode()
    bloque = json.dumps({"v": 1, "iter": ITERACIONES, "sal": b64(sal), "iv": b64(iv),
                         "datos": b64(aes.encrypt(iv, texto, None))}, separators=(',', ':'))
    s = open(os.path.join(AQUI, 'revision', 'plantilla.html'), encoding='utf-8').read()
    s, c = re.subn(r'<script type="application/json" id="revision-cifrada">.*?</script>',
                   lambda _: f'<script type="application/json" id="revision-cifrada">{bloque}</script>', s, count=1, flags=re.S)
    if c != 1:
        sys.exit('No encuentro el bloque de datos en la plantilla')
    open(os.path.join(destino, 'index.html'), 'w', encoding='utf-8').write(s)
    print(f'Listo: {destino} ({n} tomas)')


if __name__ == '__main__':
    main()
