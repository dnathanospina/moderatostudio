/* Moderato Studio — portafolio: reproductor de las pistas de audio y una sola muestra sonando a la vez.
   Los textos y el idioma los lleva js/main.js (claves porta.*). */

(function () {
  const fmt = s => {
    if (!isFinite(s)) return '0:00';
    s = Math.max(0, Math.round(s));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };
  const es = () => document.documentElement.lang !== 'en';

  /* Solo suena una muestra a la vez */
  document.addEventListener('play', e => {
    document.querySelectorAll('video, audio').forEach(m => { if (m !== e.target) m.pause(); });
  }, true);

  /* Los vídeos no ofrecen el menú de guardar */
  document.querySelectorAll('video').forEach(v => v.addEventListener('contextmenu', e => e.preventDefault()));

  document.querySelectorAll('[data-pista]').forEach(fila => {
    const a = fila.querySelector('audio');
    const boton = fila.querySelector('[data-boton]');
    const barra = fila.querySelector('[data-barra]');
    const tiempo = fila.querySelector('[data-tiempo]');
    const total = () => a.duration || 0;

    function pintar() {
      const pct = total() ? Math.min(100, a.currentTime / total() * 100) : 0;
      barra.firstElementChild.style.width = pct + '%';
      barra.setAttribute('aria-valuenow', Math.round(pct));
      const sonando = !a.paused;
      tiempo.textContent = (sonando || a.currentTime > 0) ? `${fmt(a.currentTime)} / ${fmt(total())}` : fmt(total());
      boton.classList.toggle('sonando', sonando);
      boton.setAttribute('aria-label', sonando ? (es() ? 'Pausar' : 'Pause') : (es() ? 'Reproducir' : 'Play'));
    }
    ['timeupdate', 'loadedmetadata', 'play', 'pause', 'ended'].forEach(ev => a.addEventListener(ev, pintar));
    boton.addEventListener('click', () => { if (a.paused) a.play(); else a.pause(); });

    const saltar = frac => { if (total()) a.currentTime = Math.min(.999, Math.max(0, frac)) * total(); };
    barra.addEventListener('click', e => { const r = barra.getBoundingClientRect(); saltar((e.clientX - r.left) / r.width); });
    barra.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); saltar((a.currentTime + 5) / total()); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); saltar((a.currentTime - 5) / total()); }
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); boton.click(); }
    });
  });
})();
