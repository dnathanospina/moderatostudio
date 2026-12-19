#!/usr/bin/env python3
"""Prepara una página de revisión de tomas (audio) con contraseña.

Uso:
  python3 entregas/cifrar_revision.py datos.json carpeta-de-flac entregas/<codigo>/ "contraseña"
  python3 entregas/cifrar_revision.py --cambiar-clave entregas/<codigo>/index.html "contraseña-actual" "contraseña-nueva"

- datos.json: obras, piezas y tomas (ver entregas/README.md, «Revisión de tomas»).
  Cada toma lleva "audio": el nombre del FLAC sin extensión. Este archivo NO se sube al repositorio.
- carpeta-de-flac: los FLAC de las tomas (sin pérdida). Tampoco se sube.
- entregas/<codigo>/: se crea a partir de entregas/revision/plantilla.html. Dentro quedan
  index.html (datos cifrados) y a/01.bin, a/02.bin… (cada audio cifrado, con nombre neutro).

Cifrado: AES-256-GCM. El audio se cifra con una clave aleatoria, que viaja dentro de los datos («claveAudio»);
los datos se cifran con la clave derivada de la contraseña (PBKDF2-SHA256, 600.000 iteraciones), como en las entregas.
Así, cambiar la contraseña solo reescribe index.html: los audios no se vuelven a subir.
Cada audio lleva su propio vector inicial en los 12 primeros bytes.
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


def derivar(clave, sal, it=ITERACIONES):
    return PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=sal, iterations=it).derive(clave.encode())


b64 = lambda b: base64.b64encode(b).decode()
PATRON = r'<script type="application/json" id="revision-cifrada">(.*?)</script>'


def bloque_cifrado(datos, clave):
    sal, iv = os.urandom(16), os.urandom(12)
    texto = json.dumps(datos, ensure_ascii=False, separators=(',', ':')).encode()
    return json.dumps({"v": 1, "iter": ITERACIONES, "sal": b64(sal), "iv": b64(iv),
                       "datos": b64(AESGCM(derivar(clave, sal)).encrypt(iv, texto, None))}, separators=(',', ':'))


def cambiar_clave(html, vieja, nueva):
    s = open(html, encoding='utf-8').read()
    c = json.loads(re.search(PATRON, s, flags=re.S).group(1))
    k = derivar(vieja, base64.b64decode(c['sal']), c['iter'])
    datos = json.loads(AESGCM(k).decrypt(base64.b64decode(c['iv']), base64.b64decode(c['datos']), None))
    datos.setdefault('claveAudio', b64(k))   # páginas antiguas: el audio usaba la clave de la contraseña
    s = re.sub(PATRON, lambda _: f'<script type="application/json" id="revision-cifrada">{bloque_cifrado(datos, nueva)}</script>', s, count=1, flags=re.S)
    open(html, 'w', encoding='utf-8').write(s)
    print('Contraseña cambiada en', html)


def main():
    if sys.argv[1] == '--cambiar-clave':
        return cambiar_clave(*sys.argv[2:5])
    origen, flacs, destino, clave = sys.argv[1:5]
    datos = json.load(open(origen, encoding='utf-8'))
    k = os.urandom(32)
    datos['claveAudio'] = b64(k)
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

    bloque = bloque_cifrado(datos, clave)
    s = open(os.path.join(AQUI, 'revision', 'plantilla.html'), encoding='utf-8').read()
    s, c = re.subn(r'<script type="application/json" id="revision-cifrada">.*?</script>',
                   lambda _: f'<script type="application/json" id="revision-cifrada">{bloque}</script>', s, count=1, flags=re.S)
    if c != 1:
        sys.exit('No encuentro el bloque de datos en la plantilla')
    open(os.path.join(destino, 'index.html'), 'w', encoding='utf-8').write(s)
    print(f'Listo: {destino} ({n} tomas)')


if __name__ == '__main__':
    main()
