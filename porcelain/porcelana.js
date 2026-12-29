// El filo de cobalto pintado a mano. Se pinta punto a punto en un lienzo a la medida exacta de cada pieza
// (no se estira ni se emborrona), como pigmento sobre bizcocho: la pincelada cambia de ancho, va más
// cargada en unos tramos (casi negra) y lavada en otros, el pigmento queda moteado y el borde, deshecho.
// El lienzo se mezcla multiplicando, así el azul se oscurece donde cae la sombra de la pared.
// Cada pieza tiene su semilla: siempre sale igual.
(() => {
  const CLARO = [70, 108, 196], MEDIO = [30, 64, 156], CARGADO = [12, 26, 84];
  const azar = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909), (s ^= s >>> 16) >>> 0) / 4294967296);
  const mota = (x, y, s) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ s; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function ruido(r, paso) {                      // ruido suave de una dimensión, entre -1 y 1
    const v = []; return t => {
      t = Math.max(0, t); const i = Math.floor(t / paso), f = t / paso - i;
      while (v.length < i + 2) v.push(r() * 2 - 1);
      const k = f * f * (3 - 2 * f); return v[i] * (1 - k) + v[i + 1] * k;
    };
  }
  function grano(x, y, s) {                      // moteado del pigmento, en dos tamaños (x, y en píxeles de CSS)
    const g = (e, o) => { const u = x / e, v = y / e, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, ka = a * a * (3 - 2 * a), kb = b * b * (3 - 2 * b);
      return (mota(i, j, s + o) * (1 - ka) + mota(i + 1, j, s + o) * ka) * (1 - kb) + (mota(i, j + 1, s + o) * (1 - ka) + mota(i + 1, j + 1, s + o) * ka) * kb; };
    return .62 * g(.62, 1) + .38 * g(1.7, 2);
  }
  // Una pincelada recta de (x0,y0) a (x1,y1), en píxeles de CSS. Escribe en `alfa` y `carga` (lo mayor gana:
  // donde dos pinceladas se montan, en las esquinas, no se hace pegote).
  function trazo(L, r, x0, y0, x1, y1, grosor, afinar) {
    const { p, W, H, alfa, carga, semilla } = L, largo = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / largo, uy = (y1 - y0) / largo;
    const ancho = ruido(r, 30), fino = ruido(r, 6), desvio = ruido(r, 70), peso = ruido(r, 38), peso2 = ruido(r, 11);
    const m = grosor * 1.4 + 2;
    const xa = Math.max(0, Math.floor((Math.min(x0, x1) - m) * p)), xb = Math.min(W - 1, Math.ceil((Math.max(x0, x1) + m) * p));
    const ya = Math.max(0, Math.floor((Math.min(y0, y1) - m) * p)), yb = Math.min(H - 1, Math.ceil((Math.max(y0, y1) + m) * p));
    for (let j = ya; j <= yb; j++) for (let i = xa; i <= xb; i++) {
      const x = (i + .5) / p - x0, y = (j + .5) / p - y0, t = x * ux + y * uy; if (t < -grosor || t > largo + grosor) continue;
      const tt = Math.min(Math.max(t, 0), largo), d = Math.abs(-x * uy + y * ux - .6 * desvio(tt)) + Math.max(0, -t, t - largo);
      let g = grosor * (1 + .30 * ancho(tt) + .22 * fino(tt)) / 2;
      if (afinar) g *= Math.min(1, .2 + 3.4 * Math.min(tt, largo - tt) / largo);          // el filete suelto se afina en las puntas
      const borde = (g - d) * p / 1.3 + (mota(i, j, semilla) - .5) * 1.5;                   // borde deshecho
      if (borde <= 0) continue;
      const c = Math.min(1, Math.max(0, .52 + .42 * peso(tt) + .18 * peso2(tt)));           // cuánto pigmento lleva el pincel aquí
      const a = Math.min(1, borde) * Math.min(1, (.62 + .38 * c) * (.60 + .72 * grano((i + .5) / p, (j + .5) / p, semilla)));
      const k = j * W + i; if (a > alfa[k]) { alfa[k] = a; carga[k] = c; }
    }
  }
  function lienzo(el, n) {
    let cv = el.querySelector('canvas'); if (!cv) { cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); el.append(cv); }
    const b = cv.getBoundingClientRect(), p = Math.min(3, Math.max(1.5, devicePixelRatio || 1));
    if (b.width < 4 || b.height < 2) return null;
    const W = cv.width = Math.round(b.width * p), H = cv.height = Math.round(b.height * p);
    return { cv, p, W, H, w: b.width, h: b.height, alfa: new Float32Array(W * H), carga: new Float32Array(W * H), semilla: 977 + n * 131 };
  }
  function vuelca(L) {
    const { cv, W, H, alfa, carga } = L, c = cv.getContext('2d'), im = c.createImageData(W, H), d = im.data;
    for (let k = 0; k < W * H; k++) {
      const a = alfa[k]; if (!a) continue;
      const q = Math.min(1, carga[k] * (.45 + .75 * a)), A = q < .5 ? CLARO : MEDIO, B = q < .5 ? MEDIO : CARGADO, u = q < .5 ? q * 2 : (q - .5) * 2;
      d[k * 4] = A[0] + (B[0] - A[0]) * u; d[k * 4 + 1] = A[1] + (B[1] - A[1]) * u; d[k * 4 + 2] = A[2] + (B[2] - A[2]) * u; d[k * 4 + 3] = 255 * Math.min(1, a * 1.08);
    }
    c.putImageData(im, 0, 0);
  }
  function pintar(el, n) {
    const L = lienzo(el, n); if (!L) return; const { w, h } = L, r = azar(L.semilla);
    if (el.classList.contains('linea')) trazo(L, r, 1, h / 2, w - 1, h / 2, 1.6);
    else if (el.classList.contains('filete')) trazo(L, r, 3, h / 2, w - 3, h / 2, 2.1, true);
    else {                                         // marco: cuatro pinceladas que se encuentran en las esquinas
      const m = 5, g = +el.dataset.grosor || Math.min(3.6, Math.max(2.8, w * .0095));
      trazo(L, r, m, m, w - m, m, g); trazo(L, r, w - m, m, w - m, h - m, g);
      trazo(L, r, w - m, h - m, m, h - m, g); trazo(L, r, m, h - m, m, m, g);
    }
    vuelca(L); el.classList.add('pintado');
  }
  const piezas = [...document.querySelectorAll('.filo, .filete, .linea')];
  const ro = new ResizeObserver(e => e.forEach(x => pintar(x.target, piezas.indexOf(x.target))));
  piezas.forEach(p => ro.observe(p));
  // el botón de sonido de la muestra solo cambia de estado; la música llega con la carta
  document.querySelectorAll('.sonido').forEach(b => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')));
})();
