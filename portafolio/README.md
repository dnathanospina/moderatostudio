# Portafolio privado («Escucha · Moderato»)

Dirección: `https://moderatostudio.com/portafolio/`. Solo se llega por enlace: no aparece en el menú ni en la portada, lleva `noindex, nofollow` y está excluido en `robots.txt`.

Muestra trabajos de grabación para clientes **sin nombres de intérpretes, sin repertorio y sin precios**. Las muestras son fragmentos breves (50–70 s).

## Estructura de la página

Usa las mismas piezas que la portada (`css/style.css`), más `css/portafolio.css`:

1. **Cabecera** transparente: «Inicio» (enlace a la portada) a la izquierda; menú *Audio y vídeo · Audio · Contacto · EN* en una sola línea. En móvil (≤ 640 px) «Audio y vídeo» se acorta a «Vídeo».
2. **Portada** a pantalla completa: el vídeo de fondo común a toda la web (`../assets/video/portada-fondo.mp4`, ver `BRIEF.md`) con el logotipo y el mismo efecto de paralaje.
3. **«Escucha · M · Moderato»**: texto centrado, como «Conoce · M · Moderato», con la nota de privacidad.
4. **Audio y vídeo**: una muestra grande y tres debajo (una columna en móvil). Pies en Cormorant cursiva.
5. **Audio**: lista como la de *Obras* (números romanos), con línea de progreso latón y el aro como botón de reproducir.
6. **Escríbenos**: banda centrada que abre un correo a contacto@moderatostudio.com.
7. **Pie** crema, igual que el de la portada.

## Archivos

- `index.html` — la página (HTML estático).
- `portafolio.js` — reproductor de las pistas de audio y «solo suena una muestra a la vez».
- `../css/portafolio.css` — estilos propios.
- `../js/main.js` — idioma, aparición al desplazarse y paralaje. El inglés de esta página está en las claves `porta.*` y en `META_EN.portafolio`.
- `media/` — `muestra-01…04.mp4` (+ `.jpg` de póster), `muestra-05.m4a` (el piano, `muestra-06`, se retiró el 30/11/2026; se puede recuperar del historial de git); `portada.jpg` (antigua portada, ya no se usa).

## Añadir o cambiar una muestra

1. Elegir un tramo de música continuada (sin aplausos ni pausas), sin rótulos ni nada que identifique a nadie.
2. Vídeo: 1080p, H.264 CRF 23, AAC 192 kbps, fundido de 1 s al entrar y 1,2 s al salir, `-map_metadata -1`, `+faststart`.
   Audio: AAC 192 kbps en `.m4a`, fundidos, `-map_metadata -1`, volumen en torno a −18 LUFS.
3. Guardarlo en `media/` con nombre neutro (`muestra-07.mp4`) y añadir su `<figure>` o su fila `<li data-pista>` en `index.html`, con su clave de texto en `js/main.js`.
4. Subir el número `?v=` de CSS y JS en las páginas si se han tocado esos archivos.

El origen de cada muestra (qué grabación y qué tramo) no se apunta aquí porque el repositorio es público: está en el proyecto *Moderato Studio* de Claude, documento `web/portafolio.md`.
