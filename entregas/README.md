# Entregas a clientes (opción A · Google Drive)

Cada entrega es una carpeta dentro de `entregas/` con un nombre difícil de adivinar, por ejemplo
`entregas/3650ebc5a1/`, sin el nombre del cliente. La dirección que se manda al cliente es
`https://moderatostudio.com/entregas/3650ebc5a1/`.

**Norma para todas las entregas:** los archivos se suben al Drive de la cuenta de entregas, la carpeta se comparte con la
cuenta principal de Moderato y se crea aquí una página privada **con contraseña** que presenta ese mismo contenido con la
estética de la web. Al cliente se le manda la página, no el enlace de Drive.

## Crear una entrega

1. En Google Drive (cuenta de entregas, entregas.moderato@gmail.com), crear en Mi unidad una carpeta `Cliente - Proyecto Año` y subir solo el material final.
   Brutos y tomas van en la cuenta general. Normas completas en el proyecto *Moderato Studio* de Claude, documento `identidad/03-cuenta-de-entregas.md`.
2. Compartir la carpeta con la cuenta principal (moderatostudio.es@gmail.com) y como «Cualquier persona con el enlace · Lector»
   (sin esto último, la página no puede mostrar los vídeos ni las fotos).
3. Crear la página y cifrarla como se explica en «Entrega con contraseña». Los datos son los del bloque `entrega` de la plantilla:
   título, cliente, fechas, enlace de la carpeta y los ID de vídeos, fotos y archivos.
   El ID de un archivo es la parte del enlace entre `/d/` y `/view`.
4. La página no aparece en buscadores (`noindex` y `robots.txt`) ni en el menú.

## Cerrar una entrega

Borrar su carpeta de `entregas/` y, si se quiere, la carpeta de Drive. Guardar siempre los originales en disco propio.

## Notas

- La carpeta `plantilla/` es solo el modelo: no se envía a nadie.
- Los textos de la página (ES/EN) están en `entregas/entrega.js`; el diseño, en `css/entregas.css`.
- Si más adelante se pasa a la opción B (Cloudflare R2 con contraseña), el diseño se reutiliza tal cual.

## Entrega con contraseña

1. Copia `plantilla/` a `entregas/<codigo-aleatorio>/`.
2. Prepara los datos en un `datos.json` **fuera del repositorio** (mismo formato que el bloque de la plantilla; `fotos` puede ser la lista completa `[["ID", "nombre"], …]`).
3. `python3 entregas/cifrar.py datos.json entregas/<codigo>/index.html "contraseña"`
4. Publica. La página pide la contraseña y solo entonces descifra y muestra la entrega (AES-256-GCM, PBKDF2 600.000 iteraciones).
   La lista de fotos y los enlaces de Drive nunca quedan en claro en el repositorio.
5. Manda el enlace y la contraseña al cliente por canales distintos.

### Entrega por obras (conciertos, pruebas, recitales)

En `datos.json`, en lugar de `videos`, usar `obras`: una sección por obra, con su reproductor,
y cada vídeo con «Ver» y «Descargar». La cabecera va sin botón, líneas ni fila de datos: nombre, día y lugar, y los plazos en un párrafo.
El `<body>` de la página lleva `class="entrega-obras"`.

```json
"obras": [
  { "compositor": "Compositor", "titulo": { "es": "Obra", "en": "Work" }, "duracion": "14:00", "tamano": "4,7 GB", "id": "ID",
    "movimientos": [ { "titulo": "I. Allegro", "duracion": "4:41", "tamano": "1,6 GB", "id": "ID" } ] }
]
```

- `titulo`, `contenido` y las fechas admiten `{ "es": …, "en": … }`. `numero` y `lugar` son opcionales. `movimientos` también.
- `linea` sustituye la línea bajo el título («Cliente · fecha · lugar»). `reenvioHasta` (con `guardarAntes`) añade el plazo en que podemos
  volver a enviar el material por enlace cuando ya no está en la nube.
- `foto` (en cada obra): fotograma propio como `data:image/jpeg;base64,…` (1600 × 900, unos 90 KB); va cifrado con lo demás. Hace falta si el vídeo
  empieza con fundido desde negro, porque la miniatura de Drive es su primer fotograma y sale negra.
- Contraseña: cifrar con ella en minúsculas y sin espacios; así la página la acepta escrita de cualquier forma.
- `web` (en cada obra) e `inicio` (en cada movimiento, en segundos): reproductor propio en 1080p, troceado y cifrado. Se prepara con
  `entregas/preparar_video.py` (instrucciones dentro) y va en `entregas/<codigo>/v/`. No usar el de Drive: en marcos pequeños descoloca los
  controles y tarda horas en procesar. Unos 12 MB por minuto; GitHub Pages admite 1 GB en total, así que hay que retirar las entregas vencidas.
  El reproductor usa `assets/vendor/hls.light` (hls.js, licencia Apache 2.0).
- `extra` (opcional, junto a `obras`): un vídeo vertical suelto para redes sociales, al final de la página. Lleva `etiqueta`, `titulo`, `texto`, `nombre`,
  `duracion`, `formato`, `tamano`, `foto` (900 × 1600), `web` (como en las obras, a 1080 × 1920) e `id` de Drive; sin `id` no aparece «Descargar».
- «Descargar» baja el archivo directamente, sin salir de la página. El fotograma y el reproductor son los de Drive, que tarda un rato
  en procesar los vídeos recién subidos; la descarga funciona desde el principio.

## Revisión de tomas (audio, con contraseña)

**Norma:** cada vez que un cliente tenga que escuchar los brutos de una grabación y elegir tomas, se hace aquí,
en `entregas/`, con esta herramienta. No se crean páginas ni repositorios nuevos: se reutiliza este.
Primera revisión hecha así: diciembre de 2026 (prueba de máster de piano).

La página pide una contraseña, deja escuchar cada toma entera en calidad original (FLAC, sin pérdida),
elegir una toma por pieza, comentar cada pieza y añadir un comentario general. La selección se guarda en el
navegador del cliente y nos la envía por correo a contacto@moderatostudio.com (o copia el texto y nos lo pega).
Los datos y el audio van cifrados: en este repositorio, que es público, no queda en claro ni el sonido,
ni los nombres, ni el repertorio.

### Antes de la página: organizar los brutos

1. Copia de seguridad de los brutos en un segundo disco antes de tocar nada. La carpeta de brutos no se modifica.
2. Junto a los brutos, una carpeta `TOMAS <MICRO>/` (por ejemplo `TOMAS RODE/`) con **copias** renombradas de las tomas,
   una subcarpeta por obra (`01 Compositor - Obra/`) y, si hace falta, una por movimiento.
   - Nombre: `<prioridad> - <toma> - <obra y movimiento> - <archivo original>.wav`.
     Prioridad según el registro de la sesión: `1 MEJOR`, `2 GUSTA`, `3 CONSIDERACION`, `4 NO CONVENCE`, `5 SIN VALORAR`.
   - Las descartadas van aparte, en `_DESCARTADAS/`, y no se le enseñan al cliente.
3. `indice-tomas.csv` (separado por `;`): obra, compositor, movimiento, toma, valoración, archivo original de audio,
   clip de vídeo, ruta del archivo organizado y notas.
4. Zoom H4n en modo 4CH: cada toma son dos estéreo. `…I.wav` (INPUT 1/2) son los micros externos;
   `…M.wav` (MIC) es el XY interno. Comprobar siempre con el sonido antes de elegir.
5. Subir `TOMAS <MICRO>/` e `indice-tomas.csv` al Drive de Moderato (moderatostudio.es@gmail.com),
   en `CLIENTES/<Cliente>/<AAAA-MM-DD grabación>/`. Los brutos sin renombrar no se suben.

### Crear la página

1. Preparar **fuera del repositorio**:
   - `datos.json`: `titulo`, `cliente`, `detalle` (qué grabación y fecha), `correo` y `obras` → `piezas` → `tomas`.
     Cada pieza lleva un `id` corto y único (`b1`, `c2`…). Cada toma lleva `toma` (texto visible, «Toma 8»)
     y `audio` (nombre del FLAC sin extensión); opcionales: `destacada: true` («Destacada en la sesión»)
     y `nota` (texto breve). Las tomas van en el orden de prioridad. Una pieza = una elección del cliente.
   - Una carpeta con los FLAC de las tomas no descartadas:
     `ffmpeg -i toma.wav -map_metadata -1 -c:a flac -compression_level 8 toma.flac`.
     Si un archivo contiene dos piezas, partirlo (`-t` / `-ss`) para que se elijan por separado.
     No normalizar ni procesar: el cliente compara las tomas tal como se grabaron.
2. `python3 entregas/cifrar_revision.py datos.json carpeta-flac entregas/tomas-<codigo-aleatorio>/ "contraseña"`
   Crea `index.html` (datos cifrados) y `a/01.bin…` (audios cifrados, nombres neutros).
   Código aleatorio: `python3 -c "import secrets; print(secrets.token_hex(5))"`.
3. Probar en local (`python3 -m http.server`) y publicar. Comprobar en la web que la contraseña abre la página y que suenan.
4. Mandar al cliente el enlace, la contraseña y cómo elegir y enviar la selección (modelo de mensaje en el proyecto
   *Moderato Studio* de Claude, documento `web/revision-de-tomas.md`).

### Cambiar la contraseña

`python3 entregas/cifrar_revision.py --cambiar-clave entregas/tomas-<codigo>/index.html "actual" "nueva"`

El audio lleva su propia clave dentro de los datos, así que solo cambia `index.html`: no hay que volver a subir el audio.

### Cuando llega la selección

Con el correo del cliente se prepara `SELECCION PARA EDICION/` junto a los brutos: solo las tomas elegidas, en WAV original,
numeradas en el orden del programa, y una hoja para el editor de audio (pieza, toma, archivo original, dónde empieza la pieza
dentro del archivo si comparte archivo con otra, y comentarios del cliente). Se sube al Drive del cliente, junto a `TOMAS …`.

### Cerrar una revisión

Cuando el cliente ya ha enviado su selección, poner en la página `<body data-page="revision" data-estado="…">` con `edicion`, `editada` o
`entregada`: quien la abra verá solo en qué punto está el trabajo. Cambiar a la vez la contraseña (`--cambiar-clave`). El estudio sigue
entrando con la nueva en `…/tomas-<codigo>/#estudio`.

Borrar `entregas/tomas-<codigo>/` cuando el cliente ya haya elegido y la edición esté entregada. Los originales siguen en disco y en Drive.

### Archivos y límites

- Comunes: `entregas/revision/plantilla.html`, `entregas/revision/revision.js` (contraseña, reproductor, selección y envío,
  ES/EN), `css/revision.css` (además de `entregas.css` y `portafolio.css`), `entregas/cifrar_revision.py`.
- GitHub no admite archivos de más de 100 MB: una toma de más de ~100 MB en FLAC hay que partirla.
- Cada revisión pesa lo mismo que sus FLAC (la primera, unos 250 MB). Borrar las revisiones cerradas para no llenar el repositorio.
- Las tomas se descifran en el navegador al pulsar reproducir (unos segundos la primera vez). Funciona en Chrome, Safari
  (también iPhone) y Firefox.
