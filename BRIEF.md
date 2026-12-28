# Moderato Studio — Brief de la web

Fuente de verdad: `identidad/01-identidad-visual-moderato.md` (v1.3) del proyecto Moderato Studio en Claude.
Diseño de referencia: lienzo *Moderato Studio — paquete completo para revisión* (Web · Portada, Página de obra, Favicon y Entregas).

## Qué es Moderato Studio
Un sello de **ensayos audiovisuales**: piezas sobre lo que ocurre alrededor de una obra musical (el estudio, los lugares, los libros), escritas antes de rodar y filmadas con calidad de cine. No es una agencia: la web es un catálogo de obras. **Sin servicios ni precios.** La marca no se liga a una persona.

## Estructura
- `index.html` — Portada (rediseño del 28/12/2026, estilos en `css/inicio.css` y `js/inicio.js`): vídeo de fondo a pantalla completa con el logotipo pequeño justo encima del menú, abajo en el centro; al deslizar, el logotipo crece y el menú se desvanece · Rodajes (*Mientras nadie aplaude*: Ep. III a todo el ancho; Ep. II y Ep. I debajo) · cierre oscuro con tres iconos (correo, Instagram, YouTube) y la M pequeña. Sin «Conoce Moderato», sin «Esto es Moderato Studio», sin carrusel, sin rayas en el menú y sin pie crema con la M gigante.
- `obras/hortus-conclusus.html` — Página de obra: portada con vídeo de fondo y, debajo, la ficha (Mod. I, título provisional, en investigación). Cuando haya vídeo, sustituir el bloque `.obra-video__cine` por el reproductor de YouTube (barras 2,39:1).
- `entregas/` — Entregas privadas a clientes (opción A, Google Drive) y **revisiones de tomas** (`entregas/tomas-<codigo>/`: el cliente escucha los brutos en FLAC sin pérdida, con contraseña, y elige una toma por pieza). Toda revisión de brutos con un cliente se hace aquí, con `entregas/cifrar_revision.py`. Ver `entregas/README.md`. No se indexan (`noindex` + `robots.txt`) ni aparecen en el menú.
- `portafolio/` — Portafolio privado «Escucha · Moderato» (solo por enlace, `noindex`, fuera del menú y excluido en `robots.txt`): muestras de *Audio y vídeo* y de *Audio*, con la estética de la portada. Sin nombres, repertorio ni precios. Ver `portafolio/README.md`. Estilos en `css/portafolio.css`; inglés en `js/main.js` (claves `porta.*`).
- `servicios.html`, `portfolio.html`, `contacto.html` — Solo redirigen a la portada, para no romper enlaces antiguos.
- `css/tokens.css` — Colores, fuentes y medidas. **Nunca escribir un color fuera de aquí.**
- `css/style.css` — Estilos de la web. `css/entregas.css` — estilos de las entregas. `css/revision.css` — estilos de la revisión de tomas. `css/portafolio.css` — estilos del portafolio.
- `js/main.js` — Idioma ES/EN, carruseles, aparición al desplazarse, paralaje, vídeo de fondo y año. `entregas/entrega.js` — genera cada página de entrega.
- `assets/marca/` — La M en vector (`m.svg` usa `currentColor`; `m-crema`, `m-sombra`, `m-laton`) e iconos de app.
- `assets/img/` — Portada, fotogramas e imagen para compartir (`og-image.jpg`, 1200 × 630). Los `intro-*.jpg` (ya no se usan; se conservan como archivo) y los `ep3-*.jpg` (carrusel grande, Ep. III: un fotograma por plano, el abierto y un retrato de cada uno) son de 1920 × 1080 y se sacaron de los másteres originales de *Mientras nadie aplaude* (la intro y el episodio III en 4K), no de capturas; los `rodaje-*.jpg` y `atocha.jpg` son capturas de 800 px.
- `assets/video/` — Vídeo de fondo de la portada (`portada-fondo.mp4`) y su respaldo animado (`portada-fondo.webp`).
- `herramientas/portada-fondo.sh` — Genera el vídeo de fondo y su respaldo a partir de las muestras del portafolio.
- `assets/logos/` — Logos de la etapa anterior (verde). Ya no se usan; se conservan como archivo.

## Portada: vídeo de fondo (norma para todas las páginas)
**Todas las páginas** (portada, obras, portafolio, entregas y cualquiera nueva) empiezan con el **vídeo de fondo** y la M encima: un mashup de las muestras de vídeo del portafolio (de momento, pianos y chelos; sin la orquesta), sin desenfoque y con la opacidad baja (≈ 45 %) sobre el color sombra; detrás del logotipo, una sombra radial suave (`.portada__marca` en `style.css`) para que se lea sobre los planos claros, **en bucle continuo** (fundidos de 1,5 s, sin cortes bruscos), sin sonido.
- Archivos: `assets/video/portada-fondo.mp4` (1920 × 1080, H.264, ~27 s, ~2,4 MB) y su póster `assets/img/portada-fondo.jpg` (primer fotograma).
- La opacidad va **dentro del vídeo** (no con `filter` de CSS), para que no pese en móviles.
- Marcado: `<video class="portada__imagen portada__video" data-paralaje data-fondo-video autoplay muted loop playsinline preload="auto" poster="…/portada-fondo.jpg" aria-hidden="true">`. `js/main.js` (y `entregas/entrega.js`) lo reproduce siempre, también con «reducir movimiento»; lo pausa fuera de pantalla. No muestra ningún control: el vídeo está invisible hasta que se pone en marcha y debajo queda el póster como fondo. Si el navegador no deja arrancar el vídeo (Safari con ahorro de batería o sin reproducción automática), se sustituye por la misma pieza como imagen animada, `assets/video/portada-fondo.webp` (960 × 540, 12 fps, ~2,7 MB, todos los fotogramas completos: sin fotogramas parciales, que en Safari se veían pixelados), que nunca muestra controles. Al regenerar el vídeo, regenerar también el WebP (último paso de `herramientas/portada-fondo.sh`).
- Para regenerarlo con más muestras: editar la lista `SEGS` (archivo:inicio:duración) de `herramientas/portada-fondo.sh` y ejecutarlo. Ajustes en el mismo script: `A` (opacidad), `B` (desenfoque), `F` (fundido). El último fragmento debe ser el inicio del primero para que el bucle no se note.
- Cada página conserva su contenido; solo comparte esta portada. La cabecera va superpuesta (`.cabecera`, sin `--fija`): en todas las páginas, «Inicio» a la izquierda como enlace a la portada (nunca la M).
- Usado en `index.html`, `portafolio/index.html`, `obras/hortus-conclusus.html` y las entregas (`entregas/plantilla/` y cada entrega; allí el vídeo lo arranca `entregas/entrega.js`, porque esas páginas no cargan `js/main.js`). Una página nueva copia el bloque `<section class="portada">` de cualquiera de ellas, con las rutas ajustadas.
- `assets/img/portada.jpg` y `portafolio/media/portada.jpg` quedan como archivo.

## Fotogramas (norma)
- Los fotogramas de la web se sacan **siempre del máster original** (el archivo de exportación a máxima calidad), nunca de capturas de pantalla ni de vídeos comprimidos. Se guardan a 1920 × 1080, JPEG calidad ~82, progresivo.
- Se elige **un fotograma por plano** (no varios del mismo plano) y momentos serenos: sin gestos a mitad de frase, boca cerrada o en calma, ojos abiertos, nítido (se prueban varios fotogramas seguidos y se queda el más definido).
- Carrusel grande: pie «*Mientras nadie aplaude* · Ep. N». Galería «Fotogramas»: pocas imágenes (ahora dos: «El momento musical» y «El estudio, en primer término»), con pie temático breve. Se quiere sencilla: no volver a llenarla.
- Cada imagen lleva su `alt` en español y su clave en inglés en `js/main.js` (`alt.*`, `fotogramas.*`).

## Caché
Los enlaces a CSS y JS llevan `?v=AAAAMMDDHHMM`. **Al cambiar un CSS o JS, actualizar ese número en todas las páginas**; si no, móviles y tablets siguen usando la versión guardada. El vídeo de fondo y su póster llevan `?v=N` en el HTML: subirlo al regenerarlos.

## Favicon
- `favicon.svg`: solo la M, sin fondo; sombra en navegador claro y crema en oscuro (`prefers-color-scheme`).
- `favicon.ico` (16/32/48): la M sombra sin fondo, para navegadores antiguos.
- `apple-touch-icon.png` y `assets/marca/icon-192/512.png` (con `site.webmanifest`): M crema sobre noche.
- Pendiente: una M de trazo algo más grueso dibujada para 16 px.

## Idiomas (ES / EN)
El español está en el HTML. Cada texto traducible lleva `data-i18n="clave"` (o `data-i18n-attr="atributo:clave"`) y su inglés va en el objeto `EN` de `js/main.js`; el título y la descripción en inglés, en `META_EN` según el `data-page` del `<body>`. Idioma inicial: el guardado; si no, el del dispositivo (es, ca, gl, eu → español; el resto → inglés).

## Tipografía y color
Cormorant Garamond (títulos y texto) y Hanken Grotesk (logotipo, etiquetas, datos), desde Google Fonts. Base oscura (sombra) con texto crema; el pie en crema; el latón solo en líneas finas y aros. Títulos de obra siempre en cursiva; numeración en romanos; etiquetas en minúsculas normales (nunca mayúsculas espaciadas).

## Contacto
El correo de contacto es **contacto@moderatostudio.com**: reenvío de Namecheap (Redirect Email) hacia moderatostudio.es@gmail.com, con MX y SPF de Namecheap ya activos. Aparece en `index.html`, `obras/*.html`, `entregas/plantilla/index.html`, `entregas/entrega.js` y `portafolio/`.

## Pendiente
- **Portada, sección «Grabación de piano»**: falta el vídeo y confirmar los datos de la ficha. Va en Rodajes, a todo el ancho, debajo de *Mientras nadie aplaude*. Diseño en el lienzo de Claude.
- **Portada, sección «Fotografía»**: faltan las fotos de sesiones (unas cinco, horizontales y verticales). Va después de Rodajes y se añade al menú.
- Llevar el nuevo estilo a `obras/`, `portafolio/` y `entregas/`, que conservan el anterior.
- *Hortus conclusus* está aplazado: su página sigue publicada, pero la portada ya no la enlaza.
- Enviar desde contacto@moderatostudio.com en Gmail («Enviar como»), si se quiere responder con esa dirección.
- Aviso legal y política de privacidad: requieren los datos del titular (nombre o razón social, NIF, domicilio). Añadir la página y su enlace en el pie.
- Fotogramas en mayor resolución para los episodios I y II del carrusel superior y los `rodaje-*.jpg` (capturas de 800 px; los dos de la galería se ven algo blandos a ese tamaño); sacarlos de los másteres originales, como los `intro-*.jpg`.
- Vídeo de *Hortus conclusus* cuando se estrene; sección «Última obra» en la portada a partir de entonces.
- Opción B de entregas (Cloudflare R2 con contraseña), si se elige.
