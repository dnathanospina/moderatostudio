/* Moderato Studio — página de entrega (opción A: Google Drive).
   Lee los datos del bloque <script id="entrega"> de cada página y construye la entrega.
   Todo el texto se inserta como texto (nunca como HTML). */

(function () {
  const T = {
    es: {
      inicio: 'Inicio',
      privada: 'Entrega privada · acceso por enlace', privadaClave: 'Entrega privada · acceso con contraseña',
      entrega: n => `Entrega n.º ${n}`,
      para: 'Para',
      contenido: 'Contenido', tamano: 'Tamaño', hasta: 'Disponible hasta',
      carpeta: 'Abrir la carpeta en Google Drive',
      video: 'Vídeo', fotos: 'Fotografías', archivos: 'Archivos',
      verTodas: 'Ver todas en Google Drive',
      abrir: 'Abrir', archivo: 'Archivo',
      nota: f => `Los archivos estarán disponibles hasta el ${f}. Conviene descargarlos y guardar una copia antes de esa fecha.`,
      notaReenvio: (f, g, corta) => `Los archivos estarán disponibles para descargar hasta el ${f}. Después, y hasta el ${g}, podemos volver a enviarlos por medio de un enlace si fuera necesario. Conviene descargarlos y guardar una copia antes del ${corta}.`,
      notaDrive: 'Las descargas se abren en Google Drive. Con archivos grandes, Drive avisa de que no puede analizarlos en busca de virus: es normal y se pueden descargar igualmente.',
      ayuda: '¿Algún problema con la descarga?', lema: 'Compuesto en tempo moderato',
      foto: n => `Fotografía ${n}`, boton: 'EN', botonAria: 'View in English',
      fotosN: n => `${n.toLocaleString('es-ES')} fotografías. Pulsa una para verla en grande y descargarla en calidad completa.`,
      descargar: 'Descargar en calidad completa', cerrar: 'Cerrar', anterior: 'Anterior', siguiente: 'Siguiente',
      cargando: 'Cargando fotografías…', arriba: 'Volver arriba',
      notaSin: 'Conviene descargar los archivos y guardar una copia.',
      claveTitulo: 'Entrega privada', claveTexto: 'Escribe la contraseña que te hemos enviado para ver la entrega.',
      claveCampo: 'Contraseña', claveEntrar: 'Entrar', claveRecordar: 'Recordar en este dispositivo',
      claveMal: 'La contraseña no es correcta.', claveAbriendo: 'Abriendo…',
      ver: 'Ver', viendo: 'Viendo', completa: 'Obra completa', bajar: 'Descargar',
      verVideo: x => `Ver ${x}`, bajarVideo: x => `Descargar ${x}`,
      notaVer: 'En esta página se ven en 1080p, para que carguen bien en cualquier dispositivo.',
      notaObras: 'Cada vídeo se descarga con su botón, en 4K y calidad original. Son archivos grandes: mejor desde un ordenador y con una buena conexión.',
      enDrive: 'También están todos juntos en', enDriveEnlace: 'la carpeta de Google Drive'
    },
    en: {
      inicio: 'Home',
      privada: 'Private delivery · link access', privadaClave: 'Private delivery · password access',
      entrega: n => `Delivery no. ${n}`,
      para: 'For',
      contenido: 'Contents', tamano: 'Size', hasta: 'Available until',
      carpeta: 'Open the folder in Google Drive',
      video: 'Video', fotos: 'Photographs', archivos: 'Files',
      verTodas: 'See all in Google Drive',
      abrir: 'Open', archivo: 'File',
      nota: f => `Files will be available until ${f}. Please download them and keep a copy before that date.`,
      notaReenvio: (f, g, corta) => `Files will be available to download until ${f}. After that, and until ${g}, we can send them again by link if needed. Please download them and keep a copy before ${corta}.`,
      notaDrive: 'Downloads open in Google Drive. For large files Drive warns that it cannot scan them for viruses: this is normal and they can still be downloaded.',
      ayuda: 'Any trouble downloading?', lema: 'Composed in tempo moderato',
      foto: n => `Photograph ${n}`, boton: 'ES', botonAria: 'Ver en español',
      fotosN: n => `${n.toLocaleString('en-GB')} photographs. Tap one to view it large and download it in full quality.`,
      descargar: 'Download full quality', cerrar: 'Close', anterior: 'Previous', siguiente: 'Next',
      cargando: 'Loading photographs…', arriba: 'Back to top',
      notaSin: 'Please download the files and keep a copy.',
      claveTitulo: 'Private delivery', claveTexto: 'Enter the password we sent you to view the delivery.',
      claveCampo: 'Password', claveEntrar: 'Enter', claveRecordar: 'Remember on this device',
      claveMal: 'That password is not correct.', claveAbriendo: 'Opening…',
      ver: 'Watch', viendo: 'Playing', completa: 'Complete work', bajar: 'Download',
      verVideo: x => `Watch ${x}`, bajarVideo: x => `Download ${x}`,
      notaVer: 'On this page they play in 1080p, so they load well on any device.',
      notaObras: 'Each video has its own download button, in original 4K quality. The files are large: a computer and a good connection are best.',
      enDrive: 'They are also all together in', enDriveEnlace: 'the Google Drive folder'
    }
  };

  const bloquePlano = document.getElementById('entrega');
  const bloqueCifrado = document.getElementById('entrega-cifrada');
  let datos = bloquePlano ? JSON.parse(bloquePlano.textContent) : null;
  const main = document.getElementById('contenido-entrega');
  const enlace = id => `https://drive.google.com/file/d/${encodeURIComponent(id)}/view`;
  const miniatura = (id, w) => `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w${w}`;
  const descarga = id => `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`;
  /* Descarga directa: el archivo baja sin salir de la página ni pasar por el aviso de Drive para archivos grandes */
  const descargaDirecta = id => `https://drive.usercontent.google.com/download?id=${encodeURIComponent(id)}&export=download&confirm=t`;
  const vistaPrevia = id => `https://drive.google.com/file/d/${encodeURIComponent(id)}/preview`;
  const normalizar = lista => lista.map(x => Array.isArray(x) ? { id: x[0], nombre: x[1] } : x);
  let fotos = datos && Array.isArray(datos.fotos) ? normalizar(datos.fotos) : [];

  function el(tag, attrs, ...hijos) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === 'class') e.className = v; else e.setAttribute(k, v);
    }
    for (const h of hijos) if (h != null) e.append(h);
    return e;
  }
  const romano = n => ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n];

  function cabeceraSeccion(i, titulo) {
    return el('div', { class: 'entrega-titulo' },
      el('span', { class: 'entrega-titulo__num' }, romano(i)),
      el('h2', { class: 'titulo-seccion' }, titulo));
  }

  function pintar(lang) {
    const t = T[lang];
    document.documentElement.lang = lang;
    arriba.setAttribute('aria-label', t.arriba); arriba.title = t.arriba;
    document.querySelectorAll('[data-t]').forEach(n => { n.textContent = t[n.dataset.t]; });
    if (bloqueCifrado) document.querySelector('[data-t="privada"]').textContent = t.privadaClave;
    const b = document.querySelector('[data-idioma-entrega]');
    b.textContent = t.boton; b.setAttribute('aria-label', t.botonAria);
    main.replaceChildren();
    let n = 0;
    /* Un dato puede ser un texto o { es, en } */
    const texto = x => (x && typeof x === 'object') ? (x[lang] || x.es) : x;

    if (datos.obras) {
      /* Cabecera sobria: el nombre, el día y el lugar, y los plazos en un párrafo. Sin botón, líneas ni fila de datos */
      main.append(el('section', { class: 'obras-portada contenedor' },
        el('h1', {}, texto(datos.titulo)),
        el('p', { class: 'obras-portada__linea' }, texto(datos.linea)),
        el('p', { class: 'obras-portada__texto' }, t.notaReenvio(texto(datos.disponibleHasta), texto(datos.reenvioHasta), texto(datos.guardarAntes))),
        el('p', { class: 'obras-portada__texto tenue' }, `${t.notaObras} ${t.notaVer} ${t.enDrive} `,
          el('a', { href: datos.carpeta, target: '_blank', rel: 'noopener' }, t.enDriveEnlace), '.')));
      /* El reproductor se carga antes de pulsar «Ver»: así el vídeo arranca en el propio toque, como exigen los móviles */
      if (datos.obras.some(o => o.web) && !document.getElementById('hls')) document.head.append(el('script', { id: 'hls', src: '../../assets/vendor/hls.light-1.7.5.min.js' }));
      pintarObras(t, texto);
      return;
    }

    main.append(el('section', { class: 'entrega-portada contenedor' },
      el('span', { class: 'etiqueta' }, [datos.numero ? t.entrega(datos.numero) : null, texto(datos.fechaEntrega)].filter(Boolean).join(' · ')),
      el('div', { class: 'entrega-portada__titulos' },
        el('h1', {}, texto(datos.titulo)),
        el('p', {}, datos.linea ? texto(datos.linea) : `${t.para} ${datos.cliente} · ${[datos.lugar, texto(datos.fechaRodaje)].filter(Boolean).join(', ')}`)),
      el('span', { class: 'linea-laton', 'aria-hidden': 'true' }),
      el('div', { class: 'entrega-portada__fila' },
        el('dl', { class: 'entrega-datos' },
          el('div', {}, el('dt', {}, t.contenido), el('dd', {}, texto(datos.contenido))),
          datos.tamano ? el('div', {}, el('dt', {}, t.tamano), el('dd', {}, datos.tamano)) : null,
          datos.disponibleHasta ? el('div', {}, el('dt', {}, t.hasta), el('dd', {}, texto(datos.disponibleHasta))) : null),
        el('a', { class: 'boton', href: datos.carpeta, target: '_blank', rel: 'noopener' }, t.carpeta))));

    main.append(el('section', { class: 'entrega-nota contenedor' },
      el('p', {}, datos.reenvioHasta ? t.notaReenvio(texto(datos.disponibleHasta), texto(datos.reenvioHasta), texto(datos.guardarAntes)) : datos.disponibleHasta ? t.nota(texto(datos.disponibleHasta)) : t.notaSin),
      el('p', { class: 'etiqueta' }, t.notaDrive),
      el('p', { class: 'etiqueta' }, `${t.ayuda} `, el('a', { class: 'subrayado-fino', href: 'mailto:contacto@moderatostudio.com' }, 'contacto@moderatostudio.com'))));

    if (datos.videos && datos.videos.length) {
      const sec = el('section', { class: 'entrega-seccion contenedor' }, cabeceraSeccion(n++, t.video));
      datos.videos.forEach((v, i) => {
        if (i === 0) {
          sec.append(el('div', { class: 'entrega-video' },
            el('iframe', { src: `https://drive.google.com/file/d/${encodeURIComponent(v.id)}/preview`, title: v.titulo, allow: 'autoplay; fullscreen', loading: 'lazy' })));
        }
      });
      const lista = el('ul', { class: 'entrega-lista' });
      datos.videos.forEach(v => lista.append(el('li', {},
        el('em', {}, v.titulo), el('span', { class: 'etiqueta' }, v.detalle),
        el('a', { href: enlace(v.id), target: '_blank', rel: 'noopener' }, t.abrir))));
      sec.append(lista);
      main.append(sec);
    }

    if (fotos.length) {
      const sec = el('section', { class: 'entrega-seccion contenedor' },
        el('div', { class: 'entrega-titulo-fila' }, cabeceraSeccion(n++, t.fotos),
          el('a', { class: 'subrayado etiqueta-clara', href: datos.carpeta, target: '_blank', rel: 'noopener' }, t.verTodas)),
        el('p', { class: 'etiqueta' }, t.fotosN(fotos.length)));
      const rejilla = el('div', { class: 'entrega-fotos' });
      fotos.forEach((f, i) => {
        const num = String(i + 1).padStart(fotos.length > 999 ? 4 : 3, '0');
        const img = el('img', { src: miniatura(f.id, 320), alt: '', loading: 'lazy', decoding: 'async', width: '320', height: '213' });
        img.addEventListener('error', () => { if (!img.dataset.reintento) { img.dataset.reintento = '1'; setTimeout(() => { img.src = miniatura(f.id, 320) + '&r=1'; }, 1500); } });
        const boton = el('button', { type: 'button', 'aria-label': t.foto(num) }, img);
        boton.addEventListener('click', () => abrirVisor(i));
        rejilla.append(el('figure', {}, boton, el('figcaption', { class: 'etiqueta' }, num)));
      });
      sec.append(rejilla);
      main.append(sec);
    } else if (typeof datos.fotos === 'string') {
      main.append(el('section', { class: 'entrega-seccion contenedor' }, el('p', { class: 'etiqueta' }, t.cargando)));
    }

    if (datos.archivos && datos.archivos.length) {
      const sec = el('section', { class: 'entrega-seccion contenedor' }, cabeceraSeccion(n++, t.archivos));
      const tbody = el('tbody');
      datos.archivos.forEach(a => tbody.append(el('tr', {},
        el('td', {}, a.nombre), el('td', { class: 'tenue' }, a.contenido), el('td', { class: 'tenue derecha' }, a.tamano),
        el('td', { class: 'derecha' }, el('a', { class: 'subrayado', href: enlace(a.id), target: '_blank', rel: 'noopener' }, t.abrir)))));
      sec.append(el('div', { class: 'entrega-tabla' }, el('table', {},
        el('thead', {}, el('tr', {},
          el('th', { scope: 'col' }, t.archivo), el('th', { scope: 'col' }, t.contenido),
          el('th', { scope: 'col', class: 'derecha' }, t.tamano), el('th', { scope: 'col' }, el('span', { class: 'sr-only' }, t.abrir)))),
        tbody)));
      main.append(sec);
    }

  }

  /* Reproductor propio: vídeo ligero troceado y cifrado (entregas/preparar_video.py). La clave viene en los datos,
     que ya se han abierto con la contraseña. Si el navegador no puede, se usa el reproductor de Drive */
  function reproductor(web, foto, nombre, inicio, siFalla) {
    const carpeta = new URL(web.carpeta + '/', location.href).href;
    const lista = ['#EXTM3U', '#EXT-X-VERSION:3', '#EXT-X-PLAYLIST-TYPE:VOD', '#EXT-X-MEDIA-SEQUENCE:0',
      `#EXT-X-TARGETDURATION:${Math.ceil(Math.max(...web.trozos))}`,
      `#EXT-X-KEY:METHOD=AES-128,URI="data:application/octet-stream;base64,${web.clave}"`,
      ...web.trozos.map((d, i) => `#EXTINF:${d},\n${carpeta}${String(i).padStart(3, '0')}.ts`), '#EXT-X-ENDLIST'].join('\n');
    const video = el('video', { controls: '', playsinline: '', preload: 'auto', 'aria-label': nombre });
    if (foto) video.poster = foto;
    video.addEventListener('play', () => document.querySelectorAll('.entrega-video video').forEach(v => { if (v !== video) v.pause(); }));
    if (window.Hls && window.Hls.isSupported()) {
      const hls = new window.Hls({ startPosition: inicio, maxBufferLength: 40, backBufferLength: 60 });
      let intentos = 0;
      hls.on(window.Hls.Events.ERROR, (_, e) => {
        if (!e.fatal) return;
        if (e.type === 'mediaError' && intentos++ < 2) { hls.recoverMediaError(); return; }
        hls.destroy(); siFalla();
      });
      hls.loadSource(URL.createObjectURL(new Blob([lista], { type: 'application/vnd.apple.mpegurl' })));
      hls.attachMedia(video);
    } else {
      video.addEventListener('loadedmetadata', () => { if (inicio) video.currentTime = inicio; }, { once: true });
      video.addEventListener('error', siFalla, { once: true });
      video.src = 'data:application/vnd.apple.mpegurl;base64,' + btoa(lista);
    }
    return video;
  }

  function pintarObras(t, texto) {
    const detalle = v => `${v.duracion} · 4K · ${v.tamano}`;
    /* Obras: un reproductor por obra, con sus movimientos debajo. Cada vídeo se ve aquí y se descarga con su botón */
    datos.obras.forEach((o, n) => {
      const nombreObra = `${o.compositor}, ${texto(o.titulo)}`;
      const pantalla = el('div', { class: 'entrega-video' });
      const botones = [];
      const movs = o.movimientos || [];
      const marcar = id => botones.forEach(b => {
        const activo = b.dataset.id === id;
        if ((b.getAttribute('aria-pressed') === 'true') === activo) return;
        b.textContent = activo ? t.viendo : t.ver;
        b.setAttribute('aria-pressed', String(activo));
      });
      let propio = null, porMovimientos = false;
      const enDrive = (id, nombre) => {
        propio = null;
        pantalla.replaceChildren(el('iframe', { src: vistaPrevia(id), title: nombre, allow: 'autoplay; fullscreen', allowfullscreen: '' }));
      };
      const ver = (id, nombre) => {
        const mov = movs.find(m => m.id === id), inicio = mov ? mov.inicio || 0 : 0;
        porMovimientos = Boolean(mov);
        if (!o.web) {
          enDrive(id, nombre);
        } else if (propio) {
          propio.currentTime = inicio;
          propio.play().catch(() => {});
        } else {
          propio = reproductor(o.web, o.foto, nombreObra, inicio, () => enDrive(id, nombre));
          propio.addEventListener('timeupdate', () => {
            if (!porMovimientos) return;
            const actual = movs.filter(m => m.inicio <= propio.currentTime + 0.3).pop();
            if (actual) marcar(actual.id);
          });
          pantalla.replaceChildren(propio);
          propio.play().catch(() => {});
        }
        marcar(id);
        const r = pantalla.getBoundingClientRect();
        if (r.top < 0 || r.bottom > window.innerHeight) pantalla.scrollIntoView({ behavior: 'smooth', block: 'center' });
      };
      const portada = el('img', { alt: '', loading: o.foto ? 'eager' : 'lazy', src: o.foto || miniatura(o.id, 1600) });
      portada.addEventListener('error', () => portada.remove());
      const empezar = el('button', { type: 'button', class: 'entrega-video__ver', 'aria-label': t.verVideo(nombreObra) }, portada, el('span', { class: 'entrega-video__aro' }, t.ver));
      empezar.addEventListener('click', () => ver(o.id, nombreObra));
      pantalla.append(empezar);
      const fila = (id, titulo, detalle, nombre, principal) => {
        const b = el('button', { type: 'button', 'data-id': id, 'aria-pressed': 'false', 'aria-label': t.verVideo(nombre) }, t.ver);
        b.addEventListener('click', () => ver(id, nombre));
        botones.push(b);
        return el('li', principal ? { class: 'principal' } : {},
          el('em', {}, titulo), el('span', { class: 'etiqueta' }, detalle),
          el('span', { class: 'entrega-lista__acciones' }, b,
            el('a', { href: descargaDirecta(id), rel: 'noopener', 'aria-label': t.bajarVideo(nombre) }, t.bajar)));
      };
      const lista = el('ul', { class: 'entrega-lista' }, fila(o.id, t.completa, detalle(o), nombreObra, true));
      movs.forEach(m => lista.append(fila(m.id, texto(m.titulo), detalle(m), `${o.compositor}, ${texto(m.titulo)}`)));
      main.append(el('section', { class: 'entrega-seccion entrega-obra contenedor' },
        el('div', { class: 'entrega-titulo' },
          el('span', { class: 'entrega-titulo__num' }, romano(n)),
          el('div', {}, el('span', { class: 'etiqueta' }, o.compositor), el('h2', { class: 'titulo-seccion' }, texto(o.titulo)))),
        pantalla, lista));
    });
    if (datos.extra) pintarExtra(datos.extra, t, texto);
  }

  /* Añadido: un vídeo vertical suelto (redes sociales), al final de las obras. Sin «id» de Drive no muestra «Descargar» */
  function pintarExtra(x, t, texto) {
    const nombre = texto(x.nombre);
    const pantalla = el('div', { class: 'entrega-video entrega-video--vertical' });
    let propio = null;
    const b = el('button', { type: 'button', 'aria-pressed': 'false', 'aria-label': t.verVideo(nombre) }, t.ver);
    const ver = () => {
      if (!propio) {
        propio = reproductor(x.web, x.foto, nombre, 0, () => {
          if (x.id) pantalla.replaceChildren(el('iframe', { src: vistaPrevia(x.id), title: nombre, allow: 'autoplay; fullscreen', allowfullscreen: '' }));
        });
        pantalla.replaceChildren(propio);
      }
      propio.play().catch(() => {});
      b.textContent = t.viendo; b.setAttribute('aria-pressed', 'true');
      const r = pantalla.getBoundingClientRect();
      if (r.top < 0 || r.bottom > window.innerHeight) pantalla.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    b.addEventListener('click', ver);
    const empezar = el('button', { type: 'button', class: 'entrega-video__ver', 'aria-label': t.verVideo(nombre) },
      el('img', { alt: '', src: x.foto }), el('span', { class: 'entrega-video__aro' }, t.ver));
    empezar.addEventListener('click', ver);
    pantalla.append(empezar);
    main.append(el('section', { class: 'entrega-seccion entrega-obra entrega-extra contenedor' },
      el('div', { class: 'entrega-titulo' },
        el('span', { class: 'entrega-titulo__num' }, romano(datos.obras.length)),
        el('div', {}, el('span', { class: 'etiqueta' }, texto(x.etiqueta)), el('h2', { class: 'titulo-seccion' }, texto(x.titulo)))),
      el('p', { class: 'entrega-extra__texto' }, texto(x.texto)),
      pantalla,
      el('ul', { class: 'entrega-lista' }, el('li', { class: 'principal' },
        el('em', {}, nombre), el('span', { class: 'etiqueta' }, `${x.duracion} · ${x.formato} · ${x.tamano}`),
        el('span', { class: 'entrega-lista__acciones' }, b,
          x.id ? el('a', { href: descargaDirecta(x.id), rel: 'noopener', 'aria-label': t.bajarVideo(nombre) }, t.bajar) : null)))));
  }

  /* Visor: vista previa grande, flechas, teclado, gesto lateral y descarga del original */
  let visor = null, actual = 0, langActual = 'es';
  function crearVisor() {
    const img = el('img', { class: 'visor__img', alt: '' });
    const num = el('span', { class: 'etiqueta visor__num' });
    const nombre = el('span', { class: 'etiqueta visor__nombre' });
    const bajar = el('a', { class: 'boton visor__bajar', rel: 'noopener' });
    const cerrar = el('button', { type: 'button', class: 'visor__cerrar' }, '×');
    const ant = el('button', { type: 'button', class: 'visor__flecha visor__flecha--ant' }, '‹');
    const sig = el('button', { type: 'button', class: 'visor__flecha visor__flecha--sig' }, '›');
    const caja = el('div', { class: 'visor', role: 'dialog', 'aria-modal': 'true', hidden: '' },
      el('div', { class: 'visor__barra' }, el('div', {}, num, nombre), cerrar),
      el('div', { class: 'visor__escena' }, ant, img, sig),
      el('div', { class: 'visor__pie' }, bajar));
    document.body.append(caja);
    cerrar.addEventListener('click', cerrarVisor);
    ant.addEventListener('click', () => mostrar(actual - 1));
    sig.addEventListener('click', () => mostrar(actual + 1));
    caja.addEventListener('click', e => { if (e.target === caja || e.target.classList.contains('visor__escena')) cerrarVisor(); });
    let x0 = null;
    caja.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    caja.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) mostrar(actual + (dx < 0 ? 1 : -1)); x0 = null; });
    document.addEventListener('keydown', e => {
      if (caja.hidden) return;
      if (e.key === 'Escape') cerrarVisor();
      else if (e.key === 'ArrowRight') mostrar(actual + 1);
      else if (e.key === 'ArrowLeft') mostrar(actual - 1);
    });
    return { caja, img, num, nombre, bajar, cerrar, ant, sig };
  }
  function mostrar(i) {
    actual = (i + fotos.length) % fotos.length;
    const f = fotos[actual], t = T[langActual];
    visor.img.src = miniatura(f.id, 320);
    const grande = new Image();
    grande.onload = () => { if (fotos[actual] === f) visor.img.src = grande.src; };
    grande.src = miniatura(f.id, 2000);
    visor.num.textContent = `${actual + 1} / ${fotos.length}`;
    visor.nombre.textContent = f.nombre || '';
    visor.bajar.textContent = t.descargar; visor.bajar.href = descarga(f.id);
    visor.cerrar.setAttribute('aria-label', t.cerrar);
    visor.ant.setAttribute('aria-label', t.anterior); visor.sig.setAttribute('aria-label', t.siguiente);
    [actual + 1, actual - 1].forEach(j => { const o = fotos[(j + fotos.length) % fotos.length]; if (o) new Image().src = miniatura(o.id, 2000); });
  }
  let foco = null;
  function abrirVisor(i) {
    if (!visor) visor = crearVisor();
    foco = document.activeElement;
    visor.caja.hidden = false; document.documentElement.classList.add('sin-scroll');
    mostrar(i); visor.cerrar.focus();
  }
  function cerrarVisor() {
    visor.caja.hidden = true; document.documentElement.classList.remove('sin-scroll');
    visor.img.removeAttribute('src'); if (foco) foco.focus();
  }

  function guardado() { try { return localStorage.getItem('idioma'); } catch (e) { return null; } }
  const nav = (navigator.language || 'es').slice(0, 2).toLowerCase();
  let lang = guardado() || (['es', 'ca', 'gl', 'eu'].includes(nav) ? 'es' : 'en');
  let pintarTodo = l => { langActual = l; pintar(l); };

  /* Botón flotante para volver arriba, donde están la carpeta y los datos de la entrega */
  const arriba = el('button', { type: 'button', class: 'entrega-arriba', hidden: '' }, '↑');
  document.body.append(arriba);
  arriba.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  window.addEventListener('scroll', () => { arriba.hidden = window.scrollY < window.innerHeight * 1.5; }, { passive: true });

  function arrancar() {
    pintarTodo(lang);
    if (typeof datos.fotos === 'string') {
      fetch(datos.fotos, { cache: 'no-cache' }).then(r => r.json()).then(lista => {
        fotos = normalizar(lista);
        pintarTodo(lang);
      }).catch(() => {});
    }
  }

  /* Entrega con contraseña: los datos van cifrados (AES-GCM, clave PBKDF2) y solo se descifran aquí */
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const llaveGuardada = 'entrega-clave:' + location.pathname;
  async function descifrar(clave) {
    const c = JSON.parse(bloqueCifrado.textContent);
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(clave), 'PBKDF2', false, ['deriveKey']);
    const llave = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(c.sal), iterations: c.iter, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const plano = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(c.iv) }, llave, b64(c.datos));
    return JSON.parse(new TextDecoder().decode(plano));
  }
  function abrirCon(d) {
    datos = d;
    fotos = Array.isArray(d.fotos) ? normalizar(d.fotos) : [];
    pintarTodo = l => { langActual = l; pintar(l); };
    arrancar();
  }
  function pedirClave(l) {
    const t = T[l];
    document.documentElement.lang = l;
    document.querySelectorAll('[data-t]').forEach(n => { n.textContent = t[n.dataset.t]; });
    document.querySelector('[data-t="privada"]').textContent = t.privadaClave;
    const b = document.querySelector('[data-idioma-entrega]');
    b.textContent = t.boton; b.setAttribute('aria-label', t.botonAria);
    const campo = el('input', { type: 'password', id: 'clave', name: 'clave', autocomplete: 'current-password', required: '' });
    const recordar = el('input', { type: 'checkbox', id: 'recordar', checked: '' });
    const aviso = el('p', { class: 'entrega-clave__aviso', role: 'alert' });
    const entrar = el('button', { type: 'submit', class: 'boton' }, t.claveEntrar);
    const form = el('form', { class: 'entrega-clave__form' },
      el('label', { for: 'clave', class: 'etiqueta' }, t.claveCampo),
      el('div', { class: 'entrega-clave__fila' }, campo, entrar),
      el('label', { class: 'entrega-clave__recordar etiqueta', for: 'recordar' }, recordar, t.claveRecordar),
      aviso);
    form.addEventListener('submit', async e => {
      e.preventDefault();
      aviso.textContent = ''; entrar.disabled = true; entrar.textContent = t.claveAbriendo;
      try {
        /* Primero tal cual; si no abre, sin espacios y en minúsculas, por si el móvil pone mayúsculas o se escribe separada */
        let usada = campo.value;
        const d = await descifrar(usada).catch(() => { usada = campo.value.replace(/\s+/g, '').toLowerCase(); return descifrar(usada); });
        if (recordar.checked) { try { localStorage.setItem(llaveGuardada, usada); } catch (x) {} }
        abrirCon(d);
      } catch (x) {
        aviso.textContent = t.claveMal; entrar.disabled = false; entrar.textContent = t.claveEntrar;
        campo.select();
      }
    });
    main.replaceChildren(el('section', { class: 'entrega-clave contenedor' },
      el('h1', {}, t.claveTitulo),
      el('span', { class: 'linea-laton', 'aria-hidden': 'true' }),
      el('p', { class: 'entrega-clave__texto' }, t.claveTexto),
      form));
    campo.focus();
  }

  document.querySelector('[data-idioma-entrega]').addEventListener('click', () => {
    lang = lang === 'es' ? 'en' : 'es';
    try { localStorage.setItem('idioma', lang); } catch (e) {}
    pintarTodo(lang);
  });

  if (datos) {
    arrancar();
  } else if (bloqueCifrado) {
    pintarTodo = pedirClave;
    let guardada = null;
    try { guardada = localStorage.getItem(llaveGuardada); } catch (e) {}
    if (guardada) {
      descifrar(guardada).then(abrirCon).catch(() => {
        try { localStorage.removeItem(llaveGuardada); } catch (e) {}
        pedirClave(lang);
      });
    } else {
      pedirClave(lang);
    }
  }

  /* Portada: el vídeo de fondo (mashup en bucle), sin ningún control.
     Debajo queda su fotograma fijo como fondo; el vídeo solo aparece cuando ya está en marcha.
     Se reproduce siempre, también con «reducir movimiento». Si el navegador no lo deja arrancar, se muestra la misma pieza como imagen animada (portada-fondo.webp). */
  document.querySelectorAll('[data-fondo-video]').forEach(v => {
    const caja = v.parentElement;
    if (v.poster) caja.style.backgroundImage = `url("${v.poster}")`;
    v.muted = true; v.defaultMuted = true; v.controls = false;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    let respaldo = null;
    const ponerRespaldo = () => {
      if (respaldo || v.classList.contains('en-marcha')) return;
      const fuente = v.querySelector('source');
      if (!fuente) return;
      respaldo = document.createElement('img');
      respaldo.className = 'portada__imagen portada__video en-marcha';
      respaldo.setAttribute('data-paralaje', ''); respaldo.alt = ''; respaldo.setAttribute('aria-hidden', 'true');
      respaldo.src = fuente.src.replace(/\.mp4(\?.*)?$/, '.webp$1');
      respaldo.style.transform = v.style.transform;
      v.after(respaldo); v.pause(); v.style.display = 'none';
    };
    /* Si el navegador no deja arrancar el vídeo (Safari con ahorro de batería o sin reproducción automática), se cambia por la misma pieza como imagen animada, que no tiene controles */
    let espera = null;
    const vigilar = () => {
      clearTimeout(espera);
      espera = setTimeout(() => {
        if (respaldo || v.classList.contains('en-marcha') || !visible) return;
        if (!v.paused && v.currentTime > 0) { enMarcha(); return; }
        if (v.readyState >= 3) ponerRespaldo(); else vigilar();   // cargado pero quieto: bloqueado
      }, 1500);
    };
    /* El vídeo puede haber arrancado antes de que cargue este script: se comprueba también su estado, no solo el evento */
    const enMarcha = () => { if (respaldo) return; clearTimeout(espera); v.classList.add('en-marcha'); };
    v.addEventListener('playing', enMarcha);
    v.addEventListener('timeupdate', () => { if (v.currentTime > 0) enMarcha(); });
    if (!v.paused && v.currentTime > 0) enMarcha();
    let visible = true;
    const reproducir = () => {
      vigilar();
      const p = v.play();
      if (p && p.catch) p.catch(e => { if (e && e.name === 'NotAllowedError') ponerRespaldo(); });
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (respaldo) return; visible ? reproducir() : v.pause(); }).observe(v);
    } else { reproducir(); }
    document.addEventListener('visibilitychange', () => { if (!document.hidden && visible && !respaldo) reproducir(); });
  });
})();
