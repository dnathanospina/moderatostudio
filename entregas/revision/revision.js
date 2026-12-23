/* Moderato Studio — revisión de tomas de audio.
   La página pide la contraseña, descifra los datos (AES-GCM, clave PBKDF2, como las entregas)
   y descifra cada toma solo cuando se va a escuchar. El audio es el original sin pérdida (FLAC).
   Quien escucha elige una toma por pieza, puede comentar y envía la selección por correo.
   Todo el texto se inserta como texto (nunca como HTML). */

(function () {
  const T = {
    es: {
      inicio: 'Inicio', privada: 'Revisión privada · acceso con contraseña',
      ayuda: '¿Algún problema al escuchar?', lema: 'Compuesto en tempo moderato',
      boton: 'EN', botonAria: 'View in English',
      para: 'Para',
      introTexto: 'Aquí están las tomas de la grabación, ordenadas por obra. Escucha las que quieras y elige, en cada pieza, la que más te guste. Con esa selección hacemos la edición.',
      introNota: 'Las tomas descartadas durante la sesión no aparecen.',
      auriTitulo: 'Escucha con auriculares',
      auriTexto: 'Son tomas en bruto, tal como se grabaron: sin edición, sin ecualización y sin reverberación. Para apreciar las diferencias entre una toma y otra hacen falta unos buenos auriculares, un sitio tranquilo y el mismo volumen durante toda la escucha. Los altavoces del portátil o del móvil no dejan oír el detalle.',
      auriFormato: 'Audio original sin compresión ni pérdida (FLAC, 44,1 kHz · 16 bits). No se ha igualado el volumen entre tomas, para que la comparación sea justa. Cada toma tarda unos segundos en cargar la primera vez.',
      destacada: 'Destacada en la sesión',
      elegir: 'Elegir', elegida: 'Elegida',
      elegirAria: t => `Elegir ${t}`,
      comentario: 'Comentario (opcional)', comentarioPh: 'Algo que quieras que tengamos en cuenta en esta pieza',
      reproducir: 'Reproducir', pausar: 'Pausar', posicion: 'Posición',
      cargando: p => `Cargando… ${p} %`, error: 'No se ha podido cargar. Vuelve a intentarlo.',
      seleccion: 'Tu selección',
      selTexto: 'La selección se guarda en este navegador mientras eliges. Cuando termines, envíanosla.',
      sinElegir: 'sin elegir',
      general: 'Comentario general (opcional)',
      enviar: 'Enviar la selección por correo', copiar: 'Copiar el texto', copiado: 'Texto copiado',
      enviarNota: 'Se abre tu programa de correo con el texto ya escrito. Si no se abre, copia el texto y envíalo a contacto@moderatostudio.com.',
      asunto: c => `Selección de tomas · ${c}`,
      cuerpoIntro: c => `Selección de tomas de ${c}:`,
      cuerpoComentario: 'Comentario',
      cuerpoGeneral: 'Comentario general',
      claveTitulo: 'Revisión de tomas', claveTexto: 'Escribe la contraseña que te hemos enviado para escuchar las tomas.',
      claveCampo: 'Contraseña', claveEntrar: 'Entrar', claveRecordar: 'Recordar en este dispositivo',
      claveMal: 'La contraseña no es correcta.', claveAbriendo: 'Abriendo…',
      cerradaTitulo: 'La revisión ha terminado',
      cerrada: {
        edicion: 'Las tomas ya están elegidas y la grabación está en proceso de edición. Te escribiremos cuando esté lista.',
        editada: 'Las tomas ya están elegidas y la grabación está editada. El trabajo terminado se entrega en una página aparte, con su propio enlace.',
        entregada: 'Las tomas ya están elegidas, la grabación está editada y el trabajo se ha entregado. Lo encontrarás en la página de entrega que te enviamos.'
      },
      arriba: 'Volver arriba'
    },
    en: {
      inicio: 'Home', privada: 'Private review · password access',
      ayuda: 'Any trouble listening?', lema: 'Composed in tempo moderato',
      boton: 'ES', botonAria: 'Ver en español',
      para: 'For',
      introTexto: 'These are the takes from the recording, ordered by work. Listen to as many as you like and choose, for each piece, the one you like best. We edit from your selection.',
      introNota: 'Takes discarded during the session are not included.',
      auriTitulo: 'Listen on headphones',
      auriTexto: 'These are raw takes, exactly as recorded: no editing, no EQ and no reverb. To hear the differences between one take and another you need good headphones, a quiet room and the same volume throughout. Laptop or phone speakers will not let you hear the detail.',
      auriFormato: 'Original uncompressed, lossless audio (FLAC, 44.1 kHz · 16 bit). Levels have not been matched between takes, so the comparison is fair. Each take needs a few seconds to load the first time.',
      destacada: 'Singled out during the session',
      elegir: 'Choose', elegida: 'Chosen',
      elegirAria: t => `Choose ${t}`,
      comentario: 'Comment (optional)', comentarioPh: 'Anything you would like us to keep in mind for this piece',
      reproducir: 'Play', pausar: 'Pause', posicion: 'Position',
      cargando: p => `Loading… ${p}%`, error: 'Could not load. Please try again.',
      seleccion: 'Your selection',
      selTexto: 'Your selection is kept in this browser while you choose. When you are done, send it to us.',
      sinElegir: 'not chosen',
      general: 'General comment (optional)',
      enviar: 'Send the selection by email', copiar: 'Copy the text', copiado: 'Text copied',
      enviarNota: 'Your email app opens with the text already written. If it does not, copy the text and send it to contacto@moderatostudio.com.',
      asunto: c => `Take selection · ${c}`,
      cuerpoIntro: c => `Take selection from ${c}:`,
      cuerpoComentario: 'Comment',
      cuerpoGeneral: 'General comment',
      claveTitulo: 'Take review', claveTexto: 'Enter the password we sent you to listen to the takes.',
      claveCampo: 'Password', claveEntrar: 'Enter', claveRecordar: 'Remember on this device',
      claveMal: 'That password is not correct.', claveAbriendo: 'Opening…',
      cerradaTitulo: 'The review is closed',
      cerrada: {
        edicion: 'The takes have been chosen and the recording is being edited. We will write to you when it is ready.',
        editada: 'The takes have been chosen and the recording has been edited. The finished work is delivered on a separate page, with its own link.',
        entregada: 'The takes have been chosen, the recording has been edited and the work has been delivered. You will find it on the delivery page we sent you.'
      },
      arriba: 'Back to top'
    }
  };

  const bloque = document.getElementById('revision-cifrada');
  const main = document.getElementById('contenido-revision');
  const audio = document.getElementById('reproductor');
  const romano = n => ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n];
  const fmt = s => {
    if (!isFinite(s)) return '0:00';
    s = Math.max(0, Math.round(s));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };

  function el(tag, attrs, ...hijos) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === 'class') e.className = v; else e.setAttribute(k, v);
    }
    for (const h of hijos) if (h != null) e.append(h);
    return e;
  }

  /* Almacenamiento local: puede fallar (modo privado, bloqueos); nunca es imprescindible */
  const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const leer = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const quitar = k => { try { localStorage.removeItem(k); } catch (e) {} };

  const nav = (navigator.language || 'es').slice(0, 2).toLowerCase();
  let lang = leer('idioma') || (['es', 'ca', 'gl', 'eu'].includes(nav) ? 'es' : 'en');

  /* ---------- Cifrado ---------- */
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const llaveGuardada = 'revision-clave:' + location.pathname;
  let llave = null, datos = null;

  async function descifrar(clave) {
    const c = JSON.parse(bloque.textContent);
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(clave), 'PBKDF2', false, ['deriveKey']);
    const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(c.sal), iterations: c.iter, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const plano = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(c.iv) }, k, b64(c.datos));
    const d = JSON.parse(new TextDecoder().decode(plano));
    // El audio va cifrado con su propia clave, guardada dentro de los datos: así se puede cambiar la contraseña sin volver a cifrar el audio
    llave = d.claveAudio ? await crypto.subtle.importKey('raw', b64(d.claveAudio), 'AES-GCM', false, ['decrypt']) : k;
    return d;
  }

  /* ---------- Selección guardada ---------- */
  const llaveSel = 'revision-seleccion:' + location.pathname;
  let sel = { piezas: {}, general: '' };
  try { const s = JSON.parse(leer(llaveSel) || 'null'); if (s && s.piezas) sel = s; } catch (e) {}
  const guardarSel = () => guardar(llaveSel, JSON.stringify(sel));
  const selPieza = id => (sel.piezas[id] = sel.piezas[id] || { toma: null, comentario: '' });

  /* ---------- Reproductor: un solo <audio>; cada toma se descarga y se descifra al pulsar ---------- */
  const SILENCIO = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';
  const cache = new Map();          // src -> blob URL (las últimas, para no llenar la memoria)
  const MAX_CACHE = 4;
  let filas = [];                   // { toma, boton, barra, tiempo, fila }
  let actual = null;                // fila que está cargada en el reproductor
  let desbloqueado = false;
  let carga = 0;                    // para descartar cargas antiguas

  async function obtener(toma, alProgreso) {
    if (cache.has(toma.src)) { const u = cache.get(toma.src); cache.delete(toma.src); cache.set(toma.src, u); return u; }
    const r = await fetch(toma.src, { cache: 'force-cache' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const total = Number(r.headers.get('content-length')) || (toma.bytes + 28);
    let buf;
    if (r.body && r.body.getReader) {
      const lector = r.body.getReader();
      const trozos = []; let recibido = 0;
      for (;;) {
        const { done, value } = await lector.read();
        if (done) break;
        trozos.push(value); recibido += value.length;
        alProgreso(Math.min(99, Math.round(recibido / total * 100)));
      }
      buf = new Uint8Array(recibido); let o = 0;
      for (const t of trozos) { buf.set(t, o); o += t.length; }
    } else {
      buf = new Uint8Array(await r.arrayBuffer());
    }
    const plano = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.subarray(0, 12) }, llave, buf.subarray(12));
    const url = URL.createObjectURL(new Blob([plano], { type: 'audio/flac' }));
    cache.set(toma.src, url);
    while (cache.size > MAX_CACHE) {
      const [viejo, u] = cache.entries().next().value;
      if (actual && actual.toma.src === viejo) { cache.delete(viejo); cache.set(viejo, u); continue; }
      cache.delete(viejo); URL.revokeObjectURL(u);
    }
    return url;
  }

  function pintarFila(f) {
    const t = T[lang];
    const esta = actual === f;
    const dur = (esta && audio.duration) || f.toma.dur;
    const sonando = esta && !audio.paused;
    if (f.cargando != null) {
      f.tiempo.textContent = t.cargando(f.cargando);
    } else if (f.error) {
      f.tiempo.textContent = t.error;
    } else {
      f.tiempo.textContent = (esta && (sonando || audio.currentTime > 0)) ? `${fmt(audio.currentTime)} / ${fmt(dur)}` : fmt(dur);
    }
    const pct = esta && dur ? Math.min(100, audio.currentTime / dur * 100) : 0;
    f.barra.firstElementChild.style.width = pct + '%';
    f.barra.setAttribute('aria-valuenow', Math.round(pct));
    f.boton.classList.toggle('sonando', sonando || f.cargando != null);
    f.boton.setAttribute('aria-label', (sonando || f.cargando != null) ? t.pausar : t.reproducir);
    f.fila.classList.toggle('activa', esta);
  }
  const pintarActual = () => { if (actual) pintarFila(actual); };
  ['timeupdate', 'loadedmetadata', 'play', 'pause', 'ended'].forEach(ev => audio.addEventListener(ev, pintarActual));

  async function tocar(f) {
    // Desbloqueo para Safari en iPhone: el primer play() tiene que ocurrir dentro del toque
    if (!desbloqueado) { desbloqueado = true; audio.src = SILENCIO; const p = audio.play(); if (p && p.catch) p.catch(() => {}); }
    if (actual === f && f.cargando == null && !f.error && audio.src.startsWith('blob:')) {
      if (audio.paused) audio.play(); else audio.pause();
      return;
    }
    if (actual === f && f.cargando != null) {          // cancelar una carga en curso
      carga++; f.cargando = null; pintarFila(f); return;
    }
    const anterior = actual;
    audio.pause();
    actual = f;
    if (anterior && anterior !== f) { anterior.cargando = null; pintarFila(anterior); }
    const mia = ++carga;
    f.error = false; f.cargando = 0; pintarFila(f);
    try {
      const url = await obtener(f.toma, p => { if (mia === carga) { f.cargando = p; pintarFila(f); } });
      if (mia !== carga) return;
      f.cargando = null;
      audio.src = url;
      audio.currentTime = 0;
      const p = audio.play();
      if (p && p.catch) p.catch(() => pintarFila(f));
      pintarFila(f);
    } catch (e) {
      if (mia !== carga) return;
      f.cargando = null; f.error = true; pintarFila(f);
    }
  }

  function saltar(f, frac) {
    if (actual !== f || !audio.duration) return;
    audio.currentTime = Math.min(.999, Math.max(0, frac)) * audio.duration;
  }

  /* ---------- Página ---------- */
  function textoSeleccion() {
    const t = T[lang];
    const lineas = [t.cuerpoIntro(datos.cliente), ''];
    datos.obras.forEach(o => {
      lineas.push(`${o.compositor.split(' ').slice(-1)[0]} · ${o.obra}`);
      o.piezas.forEach(p => {
        const s = sel.piezas[p.id] || {};
        const toma = s.toma != null && p.tomas[s.toma] ? p.tomas[s.toma].toma : t.sinElegir;
        lineas.push(`  ${p.titulo}: ${toma}`);
        if (s.comentario && s.comentario.trim()) lineas.push(`    ${t.cuerpoComentario}: ${s.comentario.trim()}`);
      });
      lineas.push('');
    });
    if (sel.general && sel.general.trim()) lineas.push(`${t.cuerpoGeneral}: ${sel.general.trim()}`, '');
    return lineas.join('\n');
  }

  let resumen = null;
  function pintarResumen() {
    if (!resumen) return;
    const t = T[lang];
    resumen.replaceChildren();
    datos.obras.forEach(o => o.piezas.forEach(p => {
      const s = sel.piezas[p.id] || {};
      const elegida = s.toma != null && p.tomas[s.toma];
      resumen.append(el('li', { class: elegida ? '' : 'sin-elegir' },
        el('span', { class: 'etiqueta' }, o.compositor.split(' ').slice(-1)[0]),
        el('em', {}, p.titulo),
        el('span', { class: 'revision-resumen__toma' }, elegida ? p.tomas[s.toma].toma : t.sinElegir)));
    }));
  }

  function pintar() {
    const t = T[lang];
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t]').forEach(n => { n.textContent = t[n.dataset.t]; });
    const b = document.querySelector('[data-idioma-revision]');
    b.textContent = t.boton; b.setAttribute('aria-label', t.botonAria);
    arriba.setAttribute('aria-label', t.arriba); arriba.title = t.arriba;
    if (!datos) return;

    audio.pause(); carga++;
    if (actual) actual.cargando = null;
    actual = null; filas = [];
    main.replaceChildren();

    main.append(el('section', { class: 'entrega-portada contenedor' },
      el('span', { class: 'etiqueta' }, datos.detalle),
      el('div', { class: 'entrega-portada__titulos' },
        el('h1', {}, datos.titulo),
        el('p', {}, `${t.para} ${datos.cliente}`)),
      el('span', { class: 'linea-laton', 'aria-hidden': 'true' }),
      el('div', { class: 'revision-intro' },
        el('p', {}, t.introTexto),
        el('p', { class: 'etiqueta' }, t.introNota))));

    main.append(el('section', { class: 'revision-aviso contenedor' },
      el('div', { class: 'revision-aviso__marco' },
        el('span', { class: 'linea-laton', 'aria-hidden': 'true' }),
        el('div', {},
          el('h2', {}, t.auriTitulo),
          el('p', {}, t.auriTexto),
          el('p', { class: 'etiqueta' }, t.auriFormato)))));

    datos.obras.forEach((o, i) => {
      const sec = el('section', { class: 'entrega-seccion revision-obra contenedor' },
        el('div', { class: 'entrega-titulo' },
          el('span', { class: 'entrega-titulo__num' }, romano(i)),
          el('div', { class: 'revision-obra__titulos' },
            el('h2', { class: 'titulo-seccion' }, o.compositor),
            el('p', {}, o.obra))));
      o.piezas.forEach(p => {
        const s = selPieza(p.id);
        const lista = el('ol', { class: 'obras__lista revision-lista' });
        const botonesElegir = [];
        p.tomas.forEach((toma, j) => {
          const boton = el('button', { type: 'button', class: 'aro porta-pista__boton', 'aria-label': t.reproducir });
          const barra = el('span', { class: 'porta-pista__linea', role: 'slider', tabindex: '0', 'aria-label': t.posicion, 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0' }, el('span'));
          const tiempo = el('span', {}, fmt(toma.dur));
          const elegir = el('button', { type: 'button', class: 'revision-elegir', 'aria-pressed': String(s.toma === j), 'aria-label': t.elegirAria(toma.toma) }, s.toma === j ? t.elegida : t.elegir);
          const fila = el('li', { class: 'obra-fila porta-pista revision-toma' + (s.toma === j ? ' elegida' : '') },
            boton,
            el('span', { class: 'obra-fila__titulo' },
              el('em', {}, toma.toma),
              el('span', { class: 'etiqueta' }, tiempo,
                toma.destacada ? ` · ${t.destacada}` : null,
                toma.nota ? ` · ${toma.nota}` : null)),
            barra, elegir);
          const f = { toma, boton, barra, tiempo, fila };
          filas.push(f);
          boton.addEventListener('click', () => tocar(f));
          barra.addEventListener('click', e => { const r = barra.getBoundingClientRect(); saltar(f, (e.clientX - r.left) / r.width); });
          barra.addEventListener('keydown', e => {
            if (e.key === 'ArrowRight') { e.preventDefault(); saltar(f, (audio.currentTime + 5) / audio.duration); }
            else if (e.key === 'ArrowLeft') { e.preventDefault(); saltar(f, (audio.currentTime - 5) / audio.duration); }
            else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); tocar(f); }
          });
          botonesElegir.push([elegir, fila]);
          elegir.addEventListener('click', () => {
            s.toma = s.toma === j ? null : j;
            botonesElegir.forEach(([bt, fl], k) => {
              const si = s.toma === k;
              bt.textContent = si ? T[lang].elegida : T[lang].elegir;
              bt.setAttribute('aria-pressed', String(si));
              fl.classList.toggle('elegida', si);
            });
            guardarSel(); pintarResumen();
          });
          lista.append(fila);
        });
        const comentario = el('textarea', { rows: '2', placeholder: t.comentarioPh, id: 'com-' + p.id });
        comentario.value = s.comentario || '';
        comentario.addEventListener('input', () => { s.comentario = comentario.value; guardarSel(); });
        sec.append(el('div', { class: 'revision-pieza' },
          el('h3', { class: 'revision-pieza__titulo' }, p.titulo),
          lista,
          el('label', { class: 'revision-comentario', for: 'com-' + p.id }, el('span', { class: 'etiqueta' }, t.comentario), comentario)));
      });
      main.append(sec);
    });

    resumen = el('ol', { class: 'revision-resumen' });
    const general = el('textarea', { rows: '4', id: 'com-general' });
    general.value = sel.general || '';
    general.addEventListener('input', () => { sel.general = general.value; guardarSel(); });
    const enviar = el('a', { class: 'boton', href: '#' }, t.enviar);
    enviar.addEventListener('click', e => {
      e.preventDefault();
      location.href = `mailto:${datos.correo}?subject=${encodeURIComponent(t.asunto(datos.cliente))}&body=${encodeURIComponent(textoSeleccion())}`;
    });
    const copiar = el('button', { type: 'button', class: 'revision-copiar' }, t.copiar);
    copiar.addEventListener('click', async () => {
      const texto = textoSeleccion();
      try { await navigator.clipboard.writeText(texto); }
      catch (e) {
        const ta = el('textarea', {}); ta.value = texto; document.body.append(ta); ta.select();
        try { document.execCommand('copy'); } catch (x) {} ta.remove();
      }
      copiar.textContent = T[lang].copiado;
      setTimeout(() => { copiar.textContent = T[lang].copiar; }, 2500);
    });
    main.append(el('section', { id: 'seleccion', class: 'entrega-seccion revision-seleccion contenedor' },
      el('div', { class: 'entrega-titulo' },
        el('span', { class: 'entrega-titulo__num' }, romano(datos.obras.length)),
        el('h2', { class: 'titulo-seccion' }, t.seleccion)),
      el('p', { class: 'revision-seleccion__texto' }, t.selTexto),
      resumen,
      el('label', { class: 'revision-comentario', for: 'com-general' }, el('span', { class: 'etiqueta' }, t.general), general),
      el('div', { class: 'revision-acciones' }, enviar, copiar),
      el('p', { class: 'etiqueta' }, t.enviarNota)));
    pintarResumen();
  }

  /* Botón flotante: volver arriba */
  const arriba = el('button', { type: 'button', class: 'entrega-arriba', hidden: '' }, '↑');
  document.body.append(arriba);
  arriba.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  window.addEventListener('scroll', () => { arriba.hidden = window.scrollY < window.innerHeight * 1.5; }, { passive: true });

  /* ---------- Contraseña ---------- */
  function pedirClave() {
    const t = T[lang];
    pintar();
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
        datos = await descifrar(campo.value);
        if (recordar.checked) guardar(llaveGuardada, campo.value);
        pintar();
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
    campo.focus({ preventScroll: true });
  }

  /* Revisión cerrada: <body data-estado="edicion | editada | entregada">. Quien abre la página ve solo en qué punto está
     el trabajo. El estudio sigue entrando, con su contraseña, añadiendo #estudio a la dirección */
  const estado = document.body.dataset.estado;
  const cerrada = () => Boolean(estado) && location.hash !== '#estudio';
  function pintarCerrada() {
    const t = T[lang];
    main.replaceChildren(el('section', { class: 'revision-cerrada contenedor' },
      el('h1', {}, t.cerradaTitulo), el('p', {}, t.cerrada[estado] || t.cerrada.edicion)));
  }
  if (estado) window.addEventListener('hashchange', () => location.reload());

  document.querySelector('[data-idioma-revision]').addEventListener('click', () => {
    lang = lang === 'es' ? 'en' : 'es';
    guardar('idioma', lang);
    if (cerrada()) { pintar(); pintarCerrada(); } else if (datos) pintar(); else pedirClave();
  });

  const guardada = leer(llaveGuardada);
  if (cerrada()) {
    pintar(); pintarCerrada();
  } else if (guardada) {
    descifrar(guardada).then(d => { datos = d; pintar(); }).catch(() => { quitar(llaveGuardada); pedirClave(); });
  } else {
    pedirClave();
  }

  /* Portada: el vídeo de fondo (mashup en bucle), sin ningún control; igual que en entregas/entrega.js */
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
    let espera = null, visible = true;
    const enMarcha = () => { if (respaldo) return; clearTimeout(espera); v.classList.add('en-marcha'); };
    const vigilar = () => {
      clearTimeout(espera);
      espera = setTimeout(() => {
        if (respaldo || v.classList.contains('en-marcha') || !visible) return;
        if (!v.paused && v.currentTime > 0) { enMarcha(); return; }
        if (v.readyState >= 3) ponerRespaldo(); else vigilar();
      }, 1500);
    };
    v.addEventListener('playing', enMarcha);
    v.addEventListener('timeupdate', () => { if (v.currentTime > 0) enMarcha(); });
    if (!v.paused && v.currentTime > 0) enMarcha();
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
