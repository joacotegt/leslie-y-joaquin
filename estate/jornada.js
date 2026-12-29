/* V2 · La jornada en la hacienda: el sol cruza el cielo y la escena pasa por cuatro fases
   (mañana, ceremonia, atardecer, noche). Al terminar, el sol o la luna se pueden arrastrar. */
(function () {
  var escena = document.querySelector('.escena'), jornada = escena && escena.querySelector('.jornada');
  if (!jornada) return;
  var astro = jornada.querySelector('.astro'), pista = jornada.querySelector('.pista-astro');
  var FASES = ['Mañana', 'Mediodía: la ceremonia', 'Atardecer: la cena', 'Noche: el baile'];
  var t = 0, cuadro = 0, libre = false;
  function suave(x) { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }
  // cada fase se queda quieta cerca de su punto (0, 1/3, 2/3, 1) y se funde con la siguiente entre medias
  function fase(k) { return suave((t - (k - 1) / 3 - .03) / (1 / 3 - .06)); }
  function pintar() {
    var f4 = fase(3), s = jornada.style;
    s.setProperty('--x', (16 + 68 * t).toFixed(2) + 'cqw');
    // alturas sobre la línea de los cerros (la hoja de estilos sabe dónde cae en cada pantalla). Cada astro traza un arco
    // redondo: sale por detrás de los cerros, sube y vuelve a esconderse. La máscara del cielo tapa lo que queda detrás.
    var us = (t - .4) / .4, ul = (1 - t) / .24;
    // a la derecha el horizonte del mar queda más bajo que los cerros: el sol baja algo más para ponerse y la luna sale desde más abajo
    var altS = -1.5 - 5 * suave((t - .55) / .25) + 11.5 * Math.sqrt(Math.max(0, 1 - us * us)), altL = -8 + 14.5 * Math.sqrt(Math.max(0, 1 - ul * ul));
    s.setProperty('--alt-s', altS.toFixed(2) + 'cqh'); s.setProperty('--alt-l', altL.toFixed(2) + 'cqh');
    s.setProperty('--alt', Math.max(1.5, t > .79 ? altL : altS).toFixed(2) + 'cqh');      // el asa para agarrar no baja de los cerros
    s.setProperty('--f2', fase(1).toFixed(3)); s.setProperty('--f3', fase(2).toFixed(3)); s.setProperty('--f4', f4.toFixed(3));
    s.setProperty('--ocaso', suave((t - .4) / .26).toFixed(3));
    s.setProperty('--sol', (1 - suave((t - .78) / .03)).toFixed(3));
    s.setProperty('--luna', suave((t - .755) / .02).toFixed(3));
    escena.style.setProperty('--noche', f4.toFixed(3));
    astro.setAttribute('aria-valuenow', Math.round(t * 100));
    astro.setAttribute('aria-valuetext', FASES[Math.min(3, Math.round(t * 3))]);
    pista.textContent = t > .8 ? 'Mueve la luna' : 'Mueve el sol';
  }
  function poner(v) { t = Math.min(1, Math.max(0, v)); pintar(); }
  function soltar() { libre = true; jornada.setAttribute('data-libre', ''); }

  /* recorrido automático: un solo avance continuo y lento, de la mañana a la noche */
  var PASOS = [[0, 200], [1, 13000]];   // [destino, duración en ms]
  function recorrer() {
    var i = 0, desde = t, inicio = performance.now();
    (function paso(ahora) {
      var p = PASOS[i], u = Math.min(1, (ahora - inicio) / p[1]);
      poner(desde + (p[0] - desde) * suave(u));
      if (u >= 1) { i++; desde = t; inicio = ahora; }
      if (i >= PASOS.length) { cuadro = 0; return soltar(); }
      cuadro = requestAnimationFrame(paso);
    })(inicio);
  }
  function parar() { if (cuadro) { cancelAnimationFrame(cuadro); cuadro = 0; } if (!libre) soltar(); }
  function empezar() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return soltar();   // sin recorrido: queda la mañana y se puede mover
    setTimeout(function () { if (!libre) recorrer(); }, 300);
  }
  if (escena.dataset.estado === 'abierta') empezar();
  else new MutationObserver(function (m, o) { if (escena.dataset.estado === 'abierta') { o.disconnect(); empezar(); } }).observe(escena, { attributes: true, attributeFilter: ['data-estado'] });

  /* arrastre: la posición horizontal del dedo marca la hora */
  var agarre = null;
  function hora(e) { var r = jornada.getBoundingClientRect(); return ((e.clientX - agarre) - r.left - r.width * .16) / (r.width * .68); }
  astro.addEventListener('pointerdown', function (e) {
    if (e.button) return;
    parar(); jornada.setAttribute('data-tocado', '');
    var a = astro.getBoundingClientRect(); agarre = e.clientX - (a.left + a.width / 2);
    astro.setPointerCapture(e.pointerId); e.preventDefault();
  });
  astro.addEventListener('pointermove', function (e) { if (agarre !== null) poner(hora(e)); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { astro.addEventListener(n, function () { agarre = null; }); });
  astro.addEventListener('keydown', function (e) {
    var d = { ArrowRight: .04, ArrowUp: .04, ArrowLeft: -.04, ArrowDown: -.04, PageUp: 1 / 3, PageDown: -1 / 3 }[e.key];
    if (e.key === 'Home') d = -1; else if (e.key === 'End') d = 1;
    if (d === undefined) return;
    e.preventDefault(); parar(); jornada.setAttribute('data-tocado', ''); poner(t + d);
  });
  pintar();
})();
