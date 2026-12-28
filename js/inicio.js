/* Portada: el logotipo empieza pequeño encima del menú y crece al deslizar; al volver arriba recupera su tamaño. */
(function () {
  const portada = document.querySelector('.portada');
  const logo = document.querySelector('[data-crece]');
  const menu = document.querySelector('[data-menu-inicio]');
  if (!portada || !logo) return;
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)');
  let pendiente = false, k = 1;
  const pintar = () => {
    pendiente = false;
    const t = quieto.matches ? 0 : Math.min(1, Math.max(0, window.scrollY / (portada.offsetHeight * 0.42)));
    const e = t * t * (3 - 2 * t);
    const max = Math.max(1.4, Math.min(3.6, portada.offsetWidth * 0.86 / (logo.offsetWidth / k)));
    k = 1 + (max - 1) * e;
    logo.style.setProperty('--k', k.toFixed(4));
    if (menu) {
      const o = 1 - Math.min(1, t * 2.2);
      menu.style.opacity = String(o);
      menu.style.pointerEvents = o < 0.2 ? 'none' : '';
    }
  };
  const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } };
  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir);
  quieto.addEventListener?.('change', pedir);
  /* Con el teclado se puede llegar al menú aunque esté desvanecido: se vuelve arriba para que se vea */
  menu && menu.addEventListener('focusin', () => { if (menu.style.pointerEvents === 'none') window.scrollTo({ top: 0 }); });
  pintar();
})();
