/* Moderato Studio — portafolio privado (acceso por enlace).
   Lee los datos del bloque <script id="portafolio"> y construye la página.
   Todo el texto se inserta como texto (nunca como HTML). */

(function () {
  const CORREO = 'moderatostudio.es@gmail.com';
  const INSTAGRAM = 'https://www.instagram.com/moderato.studio/';

  const T = {
    es: {
      privada: 'Portafolio · acceso por enlace',
      etiqueta: 'Portafolio · muestras de trabajo',
      titulo: 'Muestras',
      subtitulo: 'Grabación de audio y vídeo para intérpretes',
      intro: 'Una selección de grabaciones de Moderato Studio para músicos, conservatorios y festivales. En unas nos encargamos solo del sonido, en otras solo de la imagen y en otras de ambos. Se muestran fragmentos breves.',
      privacidad: 'Por respeto a quienes aparecen en ellas, las muestras se presentan sin nombres ni repertorio.',
      sonido: 'Sonido', sonidoTxt: 'Microfonía dedicada, nunca la de la cámara',
      imagen: 'Imagen', imagenTxt: 'Sensor completo, ópticas luminosas, luz cuidada',
      entrega: 'Entrega', entregaTxt: 'Enlace privado con descarga',
      secciones: {
        audiovideo: ['Audio y vídeo', 'Sonido e imagen a cargo de Moderato: grabación, mezcla, montaje y etalonaje en una sola pieza.'],
        video: ['Vídeo', 'Solo la imagen: rodaje, montaje y etalonaje. El sonido lo aporta el intérprete o la sala.'],
        audio: ['Audio', 'Solo el sonido: grabación, edición y mezcla, listo para pruebas, concursos o publicación.']
      },
      fragmento: 'Fragmento', pendiente: 'Muestra en preparación',
      reproducir: 'Reproducir', pausar: 'Pausar',
      contacto: 'Contacto',
      contactoTxt: 'Para una grabación, escríbenos con la fecha, el lugar y lo que necesitas: solo sonido, solo imagen o ambos. Respondemos con una propuesta.',
      escribir: 'Escribir un correo', lema: 'Compuesto en tempo moderato',
      boton: 'EN', botonAria: 'View in English', arriba: 'Volver arriba'
    },
    en: {
      privada: 'Portfolio · link access',
      etiqueta: 'Portfolio · work samples',
      titulo: 'Samples',
      subtitulo: 'Audio and video recording for performers',
      intro: 'A selection of recordings by Moderato Studio for musicians, conservatories and festivals. In some we handled only the sound, in others only the image, and in others both. Short excerpts are shown.',
      privacidad: 'Out of respect for those who appear in them, the samples are shown without names or repertoire.',
      sonido: 'Sound', sonidoTxt: 'Dedicated microphones, never the camera’s',
      imagen: 'Image', imagenTxt: 'Full-frame sensor, fast lenses, careful light',
      entrega: 'Delivery', entregaTxt: 'Private link with download',
      secciones: {
        audiovideo: ['Audio and video', 'Sound and image by Moderato: recording, mixing, editing and grading in a single piece.'],
        video: ['Video', 'Image only: filming, editing and grading. The sound comes from the performer or the venue.'],
        audio: ['Audio', 'Sound only: recording, editing and mixing, ready for auditions, competitions or release.']
      },
      fragmento: 'Excerpt', pendiente: 'Sample in preparation',
      reproducir: 'Play', pausar: 'Pause',
      contacto: 'Contact',
      contactoTxt: 'For a recording, write to us with the date, the venue and what you need: sound only, image only or both. We will reply with a proposal.',
      escribir: 'Send an email', lema: 'Composed in tempo moderato',
      boton: 'ES', botonAria: 'Ver en español', arriba: 'Back to top'
    }
  };

  const datos = JSON.parse(document.getElementById('portafolio').textContent);
  const piezas = Array.isArray(datos.piezas) ? datos.piezas : [];
  const main = document.getElementById('contenido-portafolio');
  const ORDEN = ['audiovideo', 'video', 'audio'];
  const romano = n => ['I', 'II', 'III', 'IV', 'V'][n];
  const txt = (v, lang) => (v && typeof v === 'object') ? (v[lang] || v.es || '') : (v || '');

  function el(tag, attrs, ...hijos) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === 'class') e.className = v; else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
    }
    for (const h of hijos) if (h != null) e.append(h);
    return e;
  }

  /* Si se indican inicio y fin (en segundos), solo se reproduce ese tramo */
  function tramo(src, p) {
    if (p.inicio == null && p.fin == null) return src;
    return `${src}#t=${p.inicio || 0}${p.fin != null ? ',' + p.fin : ''}`;
  }
  function limitar(media, p) {
    if (p.fin == null) return;
    const ini = p.inicio || 0;
    media.addEventListener('timeupdate', () => {
      if (media.currentTime >= p.fin) { media.pause(); media.currentTime = ini; }
      else if (media.currentTime < ini - 0.5) media.currentTime = ini;
    });
  }
  /* Solo suena una muestra a la vez */
  document.addEventListener('play', e => {
    document.querySelectorAll('video, audio').forEach(m => { if (m !== e.target) m.pause(); });
  }, true);

  function pendiente(t, cine) {
    return el('div', { class: 'porta-pendiente' + (cine ? ' porta-pendiente--cine' : '') },
      el('img', { class: 'm', src: '../assets/marca/m-crema.svg', alt: '', width: '1223', height: '466' }),
      el('span', { class: 'etiqueta' }, t.pendiente));
  }

  function video(p, t) {
    let medio;
    if (p.src) {
      medio = el('video', {
        src: tramo(p.src, p), poster: p.poster || null, controls: true, playsinline: true,
        preload: 'metadata', controlslist: 'nodownload noplaybackrate', disablepictureinpicture: true
      });
      medio.addEventListener('contextmenu', e => e.preventDefault());
      limitar(medio, p);
    } else if (p.drive) {
      medio = el('iframe', { src: `https://drive.google.com/file/d/${encodeURIComponent(p.drive)}/preview`, title: txt(p.titulo, 'es'), allow: 'autoplay; fullscreen', loading: 'lazy' });
    }
    return el('div', { class: 'porta-video' }, medio || pendiente(t));
  }

  function fmt(s) {
    if (!isFinite(s)) return '0:00';
    s = Math.max(0, Math.round(s));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  function audio(p, t) {
    if (!p.src) return el('div', { class: 'porta-audio porta-audio--vacio' }, el('span', { class: 'etiqueta' }, t.pendiente));
    const ini = p.inicio || 0;
    const a = el('audio', { src: tramo(p.src, p), preload: 'metadata' });
    limitar(a, p);
    const boton = el('button', { type: 'button', class: 'porta-audio__boton', 'aria-label': t.reproducir });
    const barra = el('div', { class: 'porta-audio__barra', role: 'slider', tabindex: '0', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0' },
      el('span', { class: 'porta-audio__progreso' }));
    const tiempo = el('span', { class: 'etiqueta porta-audio__tiempo' }, '0:00');
    const total = () => (p.fin != null ? p.fin : a.duration) - ini;
    const pos = () => a.currentTime - ini;
    function refrescar() {
      const pct = total() > 0 ? Math.min(100, Math.max(0, pos() / total() * 100)) : 0;
      barra.firstChild.style.width = pct + '%';
      barra.setAttribute('aria-valuenow', Math.round(pct));
      tiempo.textContent = `${fmt(pos())} / ${fmt(total())}`;
      const sonando = !a.paused;
      boton.classList.toggle('sonando', sonando);
      boton.setAttribute('aria-label', sonando ? t.pausar : t.reproducir);
    }
    ['timeupdate', 'loadedmetadata', 'play', 'pause', 'ended'].forEach(ev => a.addEventListener(ev, refrescar));
    boton.addEventListener('click', () => { if (a.paused) { if (a.currentTime < ini) a.currentTime = ini; a.play(); } else a.pause(); });
    function saltar(frac) { if (total() > 0) a.currentTime = ini + Math.min(.999, Math.max(0, frac)) * total(); }
    barra.addEventListener('click', e => { const r = barra.getBoundingClientRect(); saltar((e.clientX - r.left) / r.width); });
    barra.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') saltar((pos() + 5) / total());
      else if (e.key === 'ArrowLeft') saltar((pos() - 5) / total());
    });
    return el('div', { class: 'porta-audio' }, a, boton, barra, tiempo);
  }

  function pieza(p, t, lang, grande) {
    const ficha = el('figcaption', { class: 'porta-pieza__pie' },
      el('em', {}, txt(p.titulo, lang)),
      p.detalle ? el('span', { class: 'etiqueta' }, txt(p.detalle, lang)) : null);
    const cuerpo = p.tipo === 'audio' ? audio(p, t) : video(p, t);
    return el('figure', { class: 'porta-pieza' + (grande ? ' porta-pieza--grande' : '') }, cuerpo, ficha);
  }

  function pintar(lang) {
    const t = T[lang];
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t]').forEach(n => { n.textContent = t[n.dataset.t]; });
    const b = document.querySelector('[data-idioma-porta]');
    b.textContent = t.boton; b.setAttribute('aria-label', t.botonAria);
    arriba.setAttribute('aria-label', t.arriba); arriba.title = t.arriba;
    document.querySelectorAll('video, audio').forEach(m => m.pause());
    main.replaceChildren();

    main.append(el('section', { class: 'entrega-portada contenedor' },
      el('span', { class: 'etiqueta' }, t.etiqueta),
      el('div', { class: 'entrega-portada__titulos' },
        el('h1', {}, t.titulo),
        el('p', {}, t.subtitulo)),
      el('span', { class: 'linea-laton', 'aria-hidden': 'true' }),
      el('p', { class: 'porta-intro' }, t.intro),
      el('div', { class: 'entrega-portada__fila' },
        el('dl', { class: 'entrega-datos' },
          el('div', {}, el('dt', {}, t.sonido), el('dd', {}, t.sonidoTxt)),
          el('div', {}, el('dt', {}, t.imagen), el('dd', {}, t.imagenTxt)),
          el('div', {}, el('dt', {}, t.entrega), el('dd', {}, t.entregaTxt))),
        el('a', { class: 'boton', href: '#contacto-porta' }, t.contacto)),
      el('p', { class: 'etiqueta' }, t.privacidad)));

    let n = 0;
    ORDEN.forEach(tipo => {
      const grupo = piezas.filter(p => p.tipo === tipo);
      if (!grupo.length) return;
      const [titulo, texto] = t.secciones[tipo];
      const sec = el('section', { class: 'entrega-seccion contenedor porta-seccion' },
        el('div', { class: 'entrega-titulo' },
          el('span', { class: 'entrega-titulo__num' }, romano(n++)),
          el('h2', { class: 'titulo-seccion' }, titulo)),
        el('p', { class: 'porta-seccion__texto' }, texto));
      if (tipo === 'audio') {
        sec.append(el('div', { class: 'porta-audios' }, ...grupo.map(p => pieza(p, t, lang))));
      } else {
        sec.append(pieza(grupo[0], t, lang, true));
        if (grupo.length > 1) sec.append(el('div', { class: 'porta-rejilla' }, ...grupo.slice(1).map(p => pieza(p, t, lang))));
      }
      main.append(sec);
    });

    main.append(el('section', { id: 'contacto-porta', class: 'entrega-seccion contenedor porta-contacto' },
      el('div', { class: 'entrega-titulo' },
        el('span', { class: 'entrega-titulo__num' }, romano(n)),
        el('h2', { class: 'titulo-seccion' }, t.contacto)),
      el('p', { class: 'porta-seccion__texto' }, t.contactoTxt),
      el('div', { class: 'porta-contacto__fila' },
        el('a', { class: 'boton', href: `mailto:${CORREO}` }, t.escribir),
        el('div', { class: 'porta-contacto__datos' },
          el('a', { href: `mailto:${CORREO}` }, CORREO),
          el('a', { href: INSTAGRAM, target: '_blank', rel: 'noopener' }, 'Instagram · @moderato.studio')))));
  }

  const arriba = el('button', { type: 'button', class: 'entrega-arriba', hidden: '' }, '↑');
  document.body.append(arriba);
  arriba.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  window.addEventListener('scroll', () => { arriba.hidden = window.scrollY < window.innerHeight * 1.5; }, { passive: true });

  function guardado() { try { return localStorage.getItem('idioma'); } catch (e) { return null; } }
  const nav = (navigator.language || 'es').slice(0, 2).toLowerCase();
  let lang = guardado() || (['es', 'ca', 'gl', 'eu'].includes(nav) ? 'es' : 'en');
  document.querySelector('[data-idioma-porta]').addEventListener('click', () => {
    lang = lang === 'es' ? 'en' : 'es';
    try { localStorage.setItem('idioma', lang); } catch (e) {}
    pintar(lang);
  });
  pintar(lang);
})();
