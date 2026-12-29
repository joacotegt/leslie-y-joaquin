/* Porcelana · movimiento pequeño, sexta versión. Sin dependencias. */
(() => {
  const raiz = document.documentElement;
  /* Pasado el plazo de la cabecera la carta ya se enseñó fija, con todo a la vista: no se vuelve a tapar nada */
  if (window.__sinMov) return;
  window.__mov = true; raiz.classList.add('mov', 'mov-on');   // ya las puso la cabecera; aquí por si la página no la lleva

  /* Aparición y cruce: una sola vez, al entrar en pantalla. La abeja espera a que su ilustración esté
     bien dentro (por encima del 60 % de la pantalla), para no gastar el vuelo mientras se mira otra cosa. */
  if ('IntersectionObserver' in window) {
    const ojo = new IntersectionObserver((vistas) => {
      for (const v of vistas) { if (!v.isIntersecting) continue; v.target.classList.add('visto'); ojo.unobserve(v.target); }
    }, { threshold: .2, rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('.sube').forEach((e) => ojo.observe(e));
    const ojoAbeja = new IntersectionObserver((vistas) => {
      for (const v of vistas) { if (!v.isIntersecting) continue; v.target.querySelector('.abeja')?.classList.add('vuela'); ojoAbeja.unobserve(v.target); }
    }, { rootMargin: '0px 0px -40% 0px' });
    document.querySelectorAll('.cruce').forEach((e) => ojoAbeja.observe(e));
  } else {
    document.querySelectorAll('.sube').forEach((e) => e.classList.add('visto'));
    document.querySelectorAll('.abeja').forEach((e) => e.classList.add('posada'));
  }

  /* Con teclado el foco puede llegar a una pieza antes de que cuente como vista: se enseña en ese momento */
  document.addEventListener('focusin', (e) => e.target.closest?.('.sube')?.classList.add('visto'));

  /* Piezas que se mueven en bucle (.toca: las copas, la llave, el azucarero): un toque las hace moverse en el momento */
  document.querySelectorAll('.toca').forEach((p) => p.addEventListener('click', () => {
    p.getAnimations?.({ subtree: true }).forEach((a) => {                // con subtree entran también las de ::before
      if (!a.animationName) return;                                      // solo las de CSS, no las transiciones
      a.currentTime = a.effect?.getTiming().delay || 0; a.play();        // desde el principio del gesto, sin la espera
    });
  }));

  /* La abeja: cuando ya está posada, un toque y se va volando */
  document.querySelectorAll('.abeja').forEach((b) => {
    b.addEventListener('animationend', (e) => { if (e.target === b && /^abeja-(paso|camino)$/.test(e.animationName)) b.classList.add('posada-ya'); });
    b.addEventListener('click', () => { if (b.classList.contains('posada-ya')) { b.classList.remove('posada-ya'); b.classList.add('se-va'); } });
  });

  /* Azahar: se tiñe al tocarlo */
  document.querySelectorAll('.azahar').forEach((b) => b.addEventListener('click', () => {
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
  }));

  /* Rasca y descubre: una capa de bizcocho sobre la foto. El botón de debajo hace lo mismo sin rascar.
     Sin JavaScript no hay capa: la foto se ve. */
  document.querySelectorAll('.rasca').forEach((caja) => {
    const boton = caja.parentElement.querySelector('.enlace');
    const lienzo = document.createElement('canvas'); lienzo.setAttribute('aria-hidden', 'true'); caja.append(lienzo);
    const foto = caja.querySelector('img'); const texto = foto ? foto.alt : '';
    if (foto) { foto.dataset.alt = texto; foto.alt = ''; }              // tapada, no se anuncia
    if (boton) boton.hidden = false;
    if (foto) foto.draggable = false;
    const descubre = () => {
      if (caja.classList.contains('descubierto')) return;
      caja.classList.add('descubierto'); getSelection()?.removeAllRanges();
      if (foto) foto.alt = foto.dataset.alt;
      if (boton) { const tenia = document.activeElement === boton; boton.hidden = true; if (tenia) { caja.tabIndex = -1; caja.setAttribute('role', 'img'); caja.setAttribute('aria-label', texto); caja.focus(); } }
    };
    boton?.addEventListener('click', descubre);
    const c = lienzo.getContext('2d');
    const COLS = 10, FILAS = 10; let tocadas = new Set(), largo = 0;
    const cubre = () => {
      const r = lienzo.getBoundingClientRect(), p = Math.min(3, devicePixelRatio || 1);
      lienzo.width = Math.round(r.width * p); lienzo.height = Math.round(r.height * p);
      c.fillStyle = '#f1eee8'; c.fillRect(0, 0, lienzo.width, lienzo.height);
      let s = 7; const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < lienzo.width * lienzo.height / 26; i++) {
        c.fillStyle = azar() > .5 ? 'rgba(255,255,255,.5)' : 'rgba(122,112,98,.10)';
        c.fillRect(azar() * lienzo.width, azar() * lienzo.height, p, p);
      }
      c.fillStyle = '#586080'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `400 ${11.5 * p}px Jost, "Century Gothic", sans-serif`;
      try { c.letterSpacing = `${2.6 * p}px`; } catch (e) {}
      c.fillText((caja.dataset.rotulo || 'Scratch').toUpperCase(), lienzo.width / 2, lienzo.height / 2);
      tocadas = new Set(); largo = 0;
    };
    cubre(); caja.classList.add('listo');                                   // tapada desde el primer momento
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { if (!tocadas.size) cubre(); });
    let ancho = 0;
    new ResizeObserver(() => { const w = lienzo.clientWidth; if (w !== ancho && !tocadas.size) { ancho = w; cubre(); } }).observe(lienzo);
    let antes = null;
    const rasca = (e) => {
      const r = lienzo.getBoundingClientRect(), k = lienzo.width / r.width;
      const x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;
      c.globalCompositeOperation = 'destination-out'; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 34 * k;
      c.beginPath(); c.moveTo(antes ? antes[0] : x, antes ? antes[1] : y); c.lineTo(x + .01, y + .01); c.stroke();
      c.globalCompositeOperation = 'source-over';
      if (antes) largo += Math.hypot(x - antes[0], y - antes[1]);
      antes = [x, y];
      tocadas.add(Math.floor(x / lienzo.width * COLS) + ',' + Math.floor(y / lienzo.height * FILAS));
      /* se descubre al rascar cerca de un tercio, o al insistir mucho en un mismo sitio */
      if (tocadas.size > COLS * FILAS * .34 || largo > lienzo.width * 5) descubre();
    };
    lienzo.addEventListener('pointerdown', (e) => { e.preventDefault(); caja.classList.add('rascando'); lienzo.setPointerCapture(e.pointerId); antes = null; rasca(e); });
    lienzo.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'touch') rasca(e); });
    const suelta = () => { antes = null; caja.classList.remove('rascando'); getSelection()?.removeAllRanges(); };
    lienzo.addEventListener('pointerup', suelta); lienzo.addEventListener('pointercancel', suelta);
  });
})();
