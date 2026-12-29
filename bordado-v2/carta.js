/* Opción 04 · Bordado. Sin dependencias. Portada (apertura, hoja bordada, puntada) y movimiento de la carta. */
(() => {
  const raiz = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)'), espera = ms => new Promise(r => setTimeout(r, ms));
  const suave = u => { u = Math.min(Math.max(u, 0), 1); return u * u * (3 - 2 * u); };
  const SVG = 'http://www.w3.org/2000/svg'; let serie = 0;

  /* —— Pespunte: hilo sobre la tela, con su sombra. Se cose recorriendo el marco —— */
  function hilo(svg, d, { color = '#fbf7ec', ancho = 2.6, punto = 9, hueco = 5, largo } = {}) {
    const id = 'h' + (++serie), nuevo = (n, a) => { const e = document.createElementNS(SVG, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
    const mk = nuevo('mask', { id, maskUnits: 'userSpaceOnUse', x: -50, y: -50, width: 9999, height: 9999 }), guia = nuevo('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': ancho * 5 });
    mk.append(guia); svg.append(mk); const L = largo || guia.getTotalLength(), g = nuevo('g', { mask: `url(#${id})`, fill: 'none', 'stroke-linecap': 'round', 'stroke-dasharray': `${punto} ${hueco}` });
    g.append(nuevo('path', { d, stroke: 'rgb(84 72 50 / .42)', 'stroke-width': ancho, transform: 'translate(.9 1.5)' }), nuevo('path', { d, stroke: color, 'stroke-width': ancho }), nuevo('path', { d, stroke: 'rgb(255 255 255 / .55)', 'stroke-width': ancho * .3, transform: 'translate(-.3 -.5)' }));
    svg.append(g); guia.style.strokeDasharray = L; return { guia, L };
  }
  /* —— Hilo de cerca (la hoja): cada puntada se dibuja sola, con sus cabos torcidos, su sombra y el agujero donde entra la aguja —— */
  const azar = n => () => (n = (n * 16807) % 2147483647) / 2147483647, tono = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); return `rgb(${f(n >> 16)} ${f(n >> 8 & 255)} ${f(n & 255)})`; };
  function hebra(x, ax, ay, bx, by, g, color, r) {                              // una puntada de a hasta b, de grueso g, en px de lienzo
    const L = Math.hypot(bx - ax, by - ay), k = g / 3; x.save(); x.translate(ax, ay); x.rotate(Math.atan2(by - ay, bx - ax));
    const luz = Math.atan2(by - ay, bx - ax), cy = Math.cos(luz) >= -.2 ? 1 : -1;                            // la luz viene de arriba a la izquierda
    for (const e of [0, L]) { const o = x.createRadialGradient(e, 0, 0, e, 0, g * .95); o.addColorStop(0, 'rgb(52 42 26 / .6)'); o.addColorStop(.5, 'rgb(62 52 34 / .2)'); o.addColorStop(1, 'rgb(62 52 34 / 0)'); x.fillStyle = o; x.fillRect(e - g * 1.2, -g * 1.2, g * 2.4, g * 2.4); }
    const cuerpo = () => { x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(L * .06, -g * .56, L * .2, -g * .54, L * .5, -g * .54); x.bezierCurveTo(L * .8, -g * .54, L * .94, -g * .56, L, 0); x.bezierCurveTo(L * .94, g * .56, L * .8, g * .54, L * .5, g * .54); x.bezierCurveTo(L * .2, g * .54, L * .06, g * .56, 0, 0); };
    x.save(); x.shadowColor = 'rgb(58 47 28 / .5)'; x.shadowBlur = 2.2 * k; x.shadowOffsetX = .9 * k; x.shadowOffsetY = 1.5 * k; x.fillStyle = tono(color, -.2); cuerpo(); x.fill(); x.restore();
    cuerpo(); x.clip(); const v = x.createLinearGradient(0, -g * .55 * cy, 0, g * .55 * cy); v.addColorStop(0, tono(color, -.06)); v.addColorStop(.3, tono(color, .5)); v.addColorStop(.6, color); v.addColorStop(1, tono(color, -.42)); x.fillStyle = v; x.fillRect(-g, -g, L + 2 * g, 2 * g);
    const paso = g * .62; x.lineCap = 'round'; for (let i = -g + r() * paso; i < L + g; i += paso) { x.beginPath(); x.moveTo(i, g * .6); x.quadraticCurveTo(i + g * .42, g * .1, i + g * .8, -g * .6); x.lineWidth = g * .13; x.strokeStyle = 'rgb(70 56 32 / .42)'; x.stroke(); x.beginPath(); x.moveTo(i + g * .2, g * .5); x.quadraticCurveTo(i + g * .62, g * .05, i + g, -g * .55); x.lineWidth = g * .1; x.strokeStyle = 'rgb(255 255 255 / .34)'; x.stroke(); }
    const u = x.createLinearGradient(0, 0, L, 0); u.addColorStop(0, 'rgb(50 40 24 / .55)'); u.addColorStop(.16, 'rgb(50 40 24 / 0)'); u.addColorStop(.84, 'rgb(50 40 24 / 0)'); u.addColorStop(1, 'rgb(50 40 24 / .55)'); x.fillStyle = u; x.fillRect(-g, -g, L + 2 * g, 2 * g); x.restore();
  }
  function marcoHilo(caja, w, h) {
    const p = Math.min(3, Math.max(2, devicePixelRatio || 1)), m = 12, c = document.createElement('canvas'), x = c.getContext('2d'), r = azar(1207), R = 20; c.width = (w + 2 * m) * p; c.height = (h + 2 * m) * p; c.style.cssText = `position:absolute;inset:${-m}px;inline-size:${w + 2 * m}px;block-size:${h + 2 * m}px;max-inline-size:none`; caja.append(c);
    const guia = document.createElementNS(SVG, 'path'); guia.setAttribute('d', `M${w / 2} 0H${w - R}A${R} ${R} 0 0 1 ${w} ${R}V${h - R}A${R} ${R} 0 0 1 ${w - R} ${h}H${R}A${R} ${R} 0 0 1 0 ${h - R}V${R}A${R} ${R} 0 0 1 ${R} 0Z`);
    const L = guia.getTotalLength(), n = Math.round(L / 16.4), pts = []; for (let i = 0; i < n; i++) { const s = (i + .08 * (r() - .5)) * L / n, l = 11.8 + 1.8 * (r() - .5), a = guia.getPointAtLength(s), b = guia.getPointAtLength(Math.min(L, s + l)), j = () => (r() - .5) * 1.15; pts.push([(a.x + m + j()) * p, (a.y + m + j()) * p, (b.x + m + j()) * p, (b.y + m + j()) * p, (3.3 + .4 * (r() - .5)) * p]); }
    let ya = 0; const hasta = k => { for (; ya < k; ya++) hebra(x, ...pts[ya], '#f3ead6', r); };
    if (quieto.matches || caja.dataset.ya) return hasta(n);
    caja._cose = () => { caja.dataset.ya = 1; const t0 = performance.now(), d = (caja.dataset.dur || 2.4) * 1000, sigue = t => { hasta(Math.round(n * suave((t - t0) / d))); if (ya < n && c.isConnected) requestAnimationFrame(sigue); }; requestAnimationFrame(sigue); };
  }
  function marcoCosido(caja) {
    const w = caja.clientWidth, h = caja.clientHeight; if (!w || caja.dataset.m === w + 'x' + h) return; caja.dataset.m = w + 'x' + h; caja.textContent = ''; if (caja.closest('.hoja')) return marcoHilo(caja, w, h);
    const svg = document.createElementNS(SVG, 'svg'); caja.append(svg); const c = 9;
    const { guia, L } = hilo(svg, `M${c} 0H${w - c}L${w} ${c}V${h - c}L${w - c} ${h}H${c}L0 ${h - c}V${c}Z`);
    const cosido = () => { guia.style.strokeDashoffset = 0; };
    if (quieto.matches || caja.dataset.ya) return cosido();
    guia.style.strokeDashoffset = L; caja._cose = () => { caja.dataset.ya = 1; guia.style.transition = `stroke-dashoffset ${caja.dataset.dur || 2.4}s ease-in-out`; cosido(); };
    if (caja.closest('.visto')) caja._cose();
  }

  /* Punto de satén de verdad: cada hebra cruza el trazo de lado a lado, brilla en el lomo y se hunde en los bordes */
  function saten(a, x, p, color) {
    const W = a.width, H = a.height, al = x.getImageData(0, 0, W, H).data, hay = (i, j) => i >= 0 && j >= 0 && i < W && j < H && al[((j | 0) * W + (i | 0)) * 4 + 3] > 110, r = azar(612), an = 28 * Math.PI / 180, ux = Math.cos(an), uy = Math.sin(an), g = 1.2 * p, D = Math.hypot(W, H), tope = 11 * p;
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = tono(color, -.34); x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; x.lineCap = 'round';
    const punto = (s, e, ox, oy) => { const q = () => (r() - .5) * .45 * p, s1 = Math.min(s + .3 * p + q(), (s + e) / 2 - .2 * p), e1 = Math.max(e - .3 * p + q(), (s + e) / 2 + .2 * p), P = t => [ox + ux * t, oy + uy * t], [ax, ay] = P(s1), [bx, by] = P(e1), k = (r() - .5) * .16, v = x.createLinearGradient(ax, ay, bx, by);
      v.addColorStop(0, tono(color, -.22 + k)); v.addColorStop(.3, tono(color, .5 + k)); v.addColorStop(.6, tono(color, .14 + k)); v.addColorStop(1, tono(color, -.36 + k * .5));
      const raya = (d, gr, c) => { x.beginPath(); x.moveTo(ax - uy * d, ay + ux * d); x.lineTo(bx - uy * d, by + ux * d); x.lineWidth = gr; x.strokeStyle = c; x.stroke(); }; raya(.3 * p, g, tono(color, -.55)); raya(0, g * .8, v); raya(-.2 * p, g * .2, 'rgb(255 255 255 / .3)'); };
    for (let n = -D, fila = 0; n < D; n += g * .94, fila++) { const ox = -uy * n, oy = ux * n; let s = null; for (let t = -D; t < D; t += .5) { const d = hay(ox + ux * t, oy + uy * t); if (d && s === null) s = t; if (s !== null && (!d || t - s > tope * (fila % 2 ? 1 : .7))) { if (t - s > .8 * p) punto(s, t, ox, oy); s = d ? t : null; } } }
  }
  /* —— Letra bordada: el texto sigue siendo texto; encima se dibuja en punto de satén —— */
  function borda(el) {
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el), f = parseFloat(cs.fontSize), txt = el.dataset.t || (el.dataset.t = el.textContent.trim());
    if (!r.width || el.dataset.w === r.width + '/' + f) return; el.dataset.w = r.width + '/' + f; $('canvas', el)?.remove();
    const p = Math.min(3, Math.max(2, devicePixelRatio || 1)), m = f * .35, W = el.offsetWidth + 2 * m, H = el.offsetHeight + 2 * m;
    const fina = !!el.closest('.hoja'), lienzo = () => { const c = document.createElement('canvas'); c.width = Math.ceil(W * p); c.height = Math.ceil(H * p); return c; };
    const letra = (x, dx = 0, dy = 0) => { x.font = `${cs.fontWeight} ${f * p}px ${cs.fontFamily}`; x.textBaseline = 'alphabetic'; x.lineJoin = x.lineCap = 'round'; x.lineWidth = f * p * (fina ? .021 : .030);
      const t = x.measureText(txt), y = m * p + (el.offsetHeight * p - (t.fontBoundingBoxAscent + t.fontBoundingBoxDescent)) / 2 + t.fontBoundingBoxAscent; x.strokeText(txt, m * p + dx, y + dy); x.fillText(txt, m * p + dx, y + dy); };
    const a = lienzo(), x = a.getContext('2d'); x.fillStyle = x.strokeStyle = el.dataset.hilo || '#5d7996'; letra(x);
    if (fina) saten(a, x, p, el.dataset.hilo); else {
    x.globalCompositeOperation = 'source-atop';                                  // hebras inclinadas dentro de la letra
    const paso = 1.55 * p, inc = a.height * .55; for (let i = -inc, k = 0; i < a.width + inc; i += paso, k++) { x.strokeStyle = k % 2 ? 'rgb(255 255 255 / .34)' : 'rgb(20 28 44 / .26)'; x.lineWidth = paso * .55; x.beginPath(); x.moveTo(i, a.height); x.lineTo(i + inc, 0); x.stroke(); }
    const canto = (dx, dy, color) => { const b = lienzo(), y = b.getContext('2d'); y.fillStyle = y.strokeStyle = color; letra(y); y.globalCompositeOperation = 'destination-out'; y.fillStyle = y.strokeStyle = '#000'; letra(y, dx, dy); x.drawImage(b, 0, 0); };
    canto(1.1 * p, 1.2 * p, 'rgb(255 255 255 / .55)'); canto(-1 * p, -1.1 * p, 'rgb(18 26 42 / .38)'); }
    const s = lienzo(), z = s.getContext('2d'); z.shadowColor = 'rgb(74 62 40 / .55)'; z.shadowBlur = 1.8 * p; z.shadowOffsetX = .9 * p; z.shadowOffsetY = 1.6 * p; z.drawImage(a, 0, 0);
    s.setAttribute('aria-hidden', 'true'); s.style.cssText = `inline-size:${W}px;block-size:${H}px;inset-block-start:${-m}px;inset-inline-start:${-m}px;max-inline-size:none`; el.append(s); el.classList.add('hecha');
  }
  const viste = () => { $$('.borda').forEach(borda); $$('.pespunte').forEach(marcoCosido); };

  /* —— Aparición: una vez, al entrar en pantalla —— */
  const enseña = e => { e.classList.add('visto'); $$('.borda', e).forEach(b => b.classList.add('cose')); if (e.matches('.borda')) e.classList.add('cose'); $$('.pespunte', e).forEach(p => p._cose?.()); e.dispatchEvent(new Event('visto')); };
  const ojo = new IntersectionObserver(vs => { for (const v of vs) if (v.isIntersecting) { ojo.unobserve(v.target); enseña(v.target); } }, { threshold: .15, rootMargin: '0px 0px -9% 0px' });
  $$('.sube, .hebra').forEach(e => ojo.observe(e));
  document.addEventListener('focusin', e => { const s = e.target.closest?.('.sube'); if (s && !s.classList.contains('visto')) enseña(s); });

  /* —— Portada —— */
  const esc = $('.escena'), lz = $('.lienzo'), cx = lz.getContext('2d'), video = $('video', esc), abrir = $('.abrir'), hoja = $('.hoja'), otra = $('.otra'), aviso = $('[role=status]', esc);
  const im = { carta: $('#i-carta'), blanca: $('#i-blanca'), color: $('#i-color') }, NOMBRES = ['The ceremony', 'The pavilion and the dinner', 'The garden and the dance'];
  const mascara = document.createElement('canvas'), mx = mascara.getContext('2d'), capa = document.createElement('canvas'), cc = capa.getContext('2d');
  let orden, T, datos, hecho = 0, seg = 0, cuadro = 0, vuelta = 0, abierta = false;
  const TOTAL = () => window.MAPA.total, resto = () => $$('main, .cierre');
  const puerta = si => { raiz.classList.toggle('puerta', si); resto().forEach(e => { e.inert = si; }); };
  const abrePuerta = () => { if (!abierta) { abierta = true; puerta(false); } };
  function estado(e) { esc.dataset.estado = e; abrir.inert = e !== 'cerrada'; otra.inert = e !== 'cosido'; hoja.inert = e !== 'leyendo'; $('.nudo').inert = e !== 'esperando'; }
  if (scrollY > 2 || location.hash.length > 1) abierta = true; else puerta(true);
  estado('cerrada');

  /* Si la pantalla es más ancha que la imagen: el sobre va a sangre (se recorta un poco por arriba y por abajo) y el jardín va entero, con lino liso a los lados */
  const LADOS = [$('#i-izq'), $('#i-der')];
  function caja(sangre) { const W = lz.width, H = lz.height, w = sangre ? Math.max(W, H * 9 / 19.5) : Math.min(W, H * 9 / 19.5), h = w * 19.5 / 9; return [(W - w) / 2, (H - h) / 2, w, h]; }
  function pon(c, i, sangre = true) {
    const [x, y, w, h] = caja(sangre); c.drawImage(i, x, y, w, h);
    if (y > .5) for (const s of [0, 1]) { c.save(); c.beginPath(); c.rect(0, s ? y + h - .5 : 0, c.canvas.width, y + 1); c.clip(); c.translate(0, s ? 2 * (y + h) - .5 : 2 * y + .5); c.scale(1, -1); c.drawImage(i, x, y, w, h); c.restore(); }
    if (x > .5) LADOS.forEach((l, s) => { if (!l.naturalWidth) return; const a = w * l.naturalWidth / 1080, f = w * .018; c.drawImage(l, s ? x + w - f : x + f - a, y, a, h); });
  }
  function mapa() {
    const w = mascara.width, h = mascara.height, m = document.createElement('canvas'); m.width = w; m.height = h; const c = m.getContext('2d', { willReadFrequently: true }); c.drawImage($('#i-mapa'), 0, 0);
    const px = c.getImageData(0, 0, w, h).data, n = w * h, v = new Uint16Array(n); let k = 0; for (let i = 0; i < n; i++) { v[i] = (px[i * 4] << 4) | (px[i * 4 + 1] >> 4); if (v[i]) k++; }
    const cuenta = new Uint32Array(4097); for (let i = 0; i < n; i++) if (v[i]) cuenta[v[i] + 1 > 4096 ? 4096 : v[i] + 1]++; for (let i = 1; i < 4097; i++) cuenta[i] += cuenta[i - 1];
    orden = new Uint32Array(k); T = new Uint16Array(k); for (let i = 0; i < n; i++) if (v[i]) { const q = cuenta[v[i]]++; orden[q] = i; T[q] = v[i]; }
    datos = new ImageData(w, h);
  }
  function cose() {                                                             // solo se tocan las puntadas nuevas de este cuadro
    const t = seg / window.MAPA.escala * 4095, d = datos.data;
    while (hecho < orden.length && T[hecho] <= t) d[orden[hecho++] * 4 + 3] = 255;
    while (hecho > 0 && T[hecho - 1] > t) d[orden[--hecho] * 4 + 3] = 0;
    mx.putImageData(datos, 0, 0); cx.globalAlpha = 1; pon(cx, im.blanca, false); if (!hecho) return;
    cc.globalCompositeOperation = 'source-over'; cc.clearRect(0, 0, capa.width, capa.height);
    const [x, y, w, h] = caja(false);
    cc.drawImage(mascara, x, y, w, h); cc.globalCompositeOperation = 'source-in'; cc.drawImage(im.color, x, y, w, h); cx.drawImage(capa, 0, 0);
  }
  function pinta() { const e = esc.dataset.estado; if (e === 'cerrada') pon(cx, im.carta); else if (e === 'abriendo') { if (video.readyState > 1) pon(cx, video); } else if (orden) cose(); }
  function medir() {
    const r = esc.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2), W = Math.round(r.width * k), H = Math.round(r.height * k);
    if (!W || (W === lz.width && H === lz.height)) return; lz.width = capa.width = W; lz.height = capa.height = H; cx.imageSmoothingQuality = 'high'; pinta();
  }
  /* El color entra a toques: una aguja con hebra da la puntada donde toca coser; el rótulo sale solo la primera vez */
  const nudo = $('.nudo'), TRAMOS = () => [[.5, 3.2], [3.2, 5.9], [5.9, TOTAL()]]; let zona = 0;
  /* en pantallas bajas la portada no cabe entera: se lleva a la vista lo que toca */
  const asoma = e => { const r = e.getBoundingClientRect(); if (esc.offsetHeight > innerHeight + 2 && (r.top < 8 || r.bottom > innerHeight - 8)) e.scrollIntoView({ block: 'center', behavior: quieto.matches ? 'auto' : 'smooth' }); };
  function espera_toque(z) { zona = z; setTimeout(asoma, 0, nudo); nudo.dataset.z = z; nudo.setAttribute('aria-label', 'Stitch in colour: ' + NOMBRES[z]); estado('esperando'); }
  function puntada() {
    if (esc.dataset.estado !== 'esperando') return; const foco = document.activeElement === nudo, [de, a] = TRAMOS()[zona], t0 = performance.now(); cancelAnimationFrame(cuadro); estado('cosiendo'); aviso.textContent = NOMBRES[zona];
    const paso = t => { seg = quieto.matches ? a : Math.min(de + Math.max(t - t0, 0) / 1000, a); cose();
      if (seg < a) cuadro = requestAnimationFrame(paso); else if (zona < 2) { espera_toque(zona + 1); if (foco) nudo.focus({ preventScroll: true }); } else { seg = 99; cose(); estado('cosido'); aviso.textContent = 'The garden is finished.'; if (foco) otra.focus({ preventScroll: true }); asoma(otra); } };
    cuadro = requestAnimationFrame(paso);
  }
  nudo.addEventListener('click', puntada);
  async function lee() {
    const v = ++vuelta; estado('leyendo'); seg = 0; viste(); await espera(60); if (v !== vuelta) return; if (orden) cose(); hoja.focus({ preventScroll: true });
    aviso.textContent = hoja.innerText.replace(/\s+/g, ' ');
    await espera(250); $('.pespunte', hoja)._cose?.(); $('.borda', hoja).classList.add('cose'); asoma($('.nombres', hoja));
    await espera(quieto.matches ? 1200 : 2800); if (v === vuelta && esc.dataset.estado === 'leyendo') asoma($('.sigue', hoja));
  }
  async function levanta() {
    if (esc.dataset.estado !== 'leyendo') return; const v = ++vuelta; await listas; if (v !== vuelta) return; cose(); estado('levantando'); abrePuerta(); await espera(quieto.matches ? 0 : 1300); if (v === vuelta) { espera_toque(0); nudo.focus({ preventScroll: true }); }
  }
  function abre() {
    if (esc.dataset.estado !== 'cerrada' || !im.carta.naturalWidth) return; cancelAnimationFrame(cuadro);
    if (quieto.matches) return void lee();
    estado('abriendo'); video.currentTime = 0; const paso = () => { if (esc.dataset.estado !== 'abriendo') return; pinta(); cuadro = requestAnimationFrame(paso); };
    video.play().then(() => { cuadro = requestAnimationFrame(paso); }, lee);
  }
  const acaba = () => { if (esc.dataset.estado === 'abriendo') lee(); };
  abrir.addEventListener('click', abre); video.addEventListener('ended', acaba); video.addEventListener('error', acaba); hoja.addEventListener('click', levanta);
  otra.addEventListener('click', () => {
    ++vuelta; cancelAnimationFrame(cuadro); $('.borda', hoja).classList.remove('cose'); const p = $('.pespunte', hoja); delete p.dataset.ya; delete p.dataset.m; estado('cerrada'); aviso.textContent = ''; abrir.focus({ preventScroll: true }); asoma($('.pista'));
    if (quieto.matches) return pinta(); const t0 = performance.now(), paso = t => { if (esc.dataset.estado !== 'cerrada') return; const u = suave((t - t0) / 450); cose(); cx.globalAlpha = u; pon(cx, im.carta); cx.globalAlpha = 1; if (u < 1) cuadro = requestAnimationFrame(paso); else seg = 0; }; cuadro = requestAnimationFrame(paso);
  });
  const lista = i => i.complete && i.naturalWidth ? Promise.resolve() : i.decode();
  /* si la portada no puede cargarse, no se encierra a nadie: queda la imagen terminada y la carta abierta */
  const plano = () => { if (abierta && esc.dataset.estado !== 'cerrada') return; esc.style.background = '#d6d0c3 url(img/bordado.webp) center / contain no-repeat'; lz.hidden = true; estado('cosido'); otra.hidden = true; abrePuerta(); };
  new ResizeObserver(() => { medir(); viste(); }).observe(esc);
  Promise.race([lista(im.carta), espera(6000).then(() => { if (!im.carta.naturalWidth) throw 0; })]).then(() => { medir(); pinta(); esc.dataset.lista = 'carta'; }, plano);
  $('#i-mapa').src = window.MAPA?.src || '';
  const listas = Promise.all([lista(im.blanca), lista(im.color), ...LADOS.map(l => lista(l).catch(() => {})), $('#i-mapa').decode()]).then(() => { const m = $('#i-mapa'); mascara.width = m.naturalWidth; mascara.height = m.naturalHeight; mapa(); esc.dataset.lista = 'todo'; }, plano);
  window.carta = { ir(s) { ++vuelta; cancelAnimationFrame(cuadro); video.pause(); estado(s >= TOTAL() ? 'cosido' : 'cosiendo'); seg = s; abrePuerta(); cose(); }, abre };   // para las pruebas
  (document.fonts?.ready || Promise.resolve()).then(() => Promise.all(['400 40px Italianno', 'italic 400 20px "EB Garamond"'].map(f => document.fonts.load(f)))).catch(() => {}).then(() => { $$('.borda').forEach(b => { delete b.dataset.w; }); viste(); });
  const mide = new ResizeObserver(v => v.forEach(e => marcoCosido(e.target))); $$('.pespunte').forEach(e => mide.observe(e));   // si la tarjeta cambia de alto, su pespunte se rehace
  let an = innerWidth; addEventListener('resize', () => { if (innerWidth !== an) { an = innerWidth; viste(); } });

  /* —— Cuenta atrás, con segundos —— */
  const dia = Date.parse($('.bastidor').dataset.dia), dos = n => String(n).padStart(2, '0'), reloj = $('.reloj');
  const tic = () => { const s = Math.floor((dia - Date.now()) / 1000); if (s <= 0) { $('.dias').textContent = 'Today'; $('.dias-r').hidden = reloj.hidden = true; return clearInterval(cada); }
    $('.dias').textContent = Math.floor(s / 86400); $('[data-u=h]').textContent = dos(Math.floor(s / 3600) % 24); $('[data-u=m]').textContent = dos(Math.floor(s / 60) % 60); $('[data-u=s]').textContent = dos(s % 60); };
  const cada = setInterval(tic, 1000); tic();

  /* —— Cruce: la aguja recorre la onda de lado a lado sin parar y va pasando por tres posturas (hebra suelta, aguja metida en la tela, hebra tirante) —— */
  $$('.cruce').forEach(caja => {
    const ag = $('.ag', caja), he = $('.hebra2', caja), D = 5200, P = 14.4; let puntos = [], via, L = 0, w = 0, hecho = false;
    const arma = todo => { w = caja.clientWidth; const h = caja.clientHeight, y = h * .62; via = document.createElementNS('http://www.w3.org/2000/svg', 'path'); via.setAttribute('d', `M-10 ${y + 14}C${w * .16} ${y - 40} ${w * .3} ${y + 46} ${w * .5} ${y}S${w * .84} ${y - 40} ${w + 10} ${y + 8}`); L = via.getTotalLength();
      he.textContent = ''; puntos = Array.from({ length: Math.ceil(L / P) }, (_, i) => { const a = via.getPointAtLength(i * P), b = via.getPointAtLength((i + 1) * P), e = document.createElement('i'); e.style.transform = `translate(${(a.x + b.x) / 2 - 7.5}px, ${(a.y + b.y) / 2 - 10}px) rotate(${Math.atan2(b.y - a.y, b.x - a.x)}rad)`; if (todo) e.className = 'ya'; he.append(e); return e; }); };
    /* postura: giro, estirón a lo ancho, alto y cuánto de la aguja queda bajo la tela */
    const POSES = [[2, 1, 1, 0], [-3, .94, .86, 1], [13, 1.12, .92, 0]], ciclos = Math.max(4, Math.round(Math.min(innerWidth, 700) / 90));
    const postura = c => { const k = Math.floor(c * 3) % 3, f = suave(c * 3 % 1), a = POSES[k], b = POSES[(k + 1) % 3]; return a.map((v, i) => v + (b[i] - v) * f); };
    const cruza = () => { hecho = true; arma(quieto.matches); if (quieto.matches) return; const al = ag.offsetHeight, cy = al * .635, fin = L + 12, t0 = performance.now(); ag.style.visibility = 'visible';
      const paso = t => { const u = Math.min(Math.max((t - t0) / D, 0), 1), s = u * fin, q = via.getPointAtLength(Math.min(s, L)), x = q.x + Math.max(s - L, 0), [g, ex, ey, m] = postura(u * ciclos % 1);
        puntos.forEach((e, i) => { if ((i + .15) * P <= s) e.classList.add('ya'); }); ag.style.transform = `translate(${x}px, ${q.y}px) rotate(${g}deg) scale(${ex}, ${ey}) translate(0, ${-cy}px)`; ag.style.clipPath = `inset(0 0 ${m * 27}% 0)`;
        if (u < 1) requestAnimationFrame(paso); else ag.style.visibility = 'hidden'; }; requestAnimationFrame(paso); };
    new IntersectionObserver((v, o) => { if (v[0].isIntersecting) { o.disconnect(); cruza(); } }, { rootMargin: '0px 0px -28% 0px' }).observe(caja);
    new ResizeObserver(() => { if (hecho && caja.clientWidth !== w) { ag.style.display = 'none'; arma(true); } }).observe(caja);
  });
  $$('.vuela').forEach(v => new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); v.classList.add('volando'); } }, { rootMargin: '0px 0px -25% 0px' }).observe(v));

  /* —— Rasca: el lino tapa la foto —— */
  $$('.rasca').forEach(caja => {
    const c = $('canvas', caja), x = c.getContext('2d'), foto = $('img', caja), boton = caja.parentElement.querySelector('.enlace'), tela = $('#i-lino'), alt = foto.alt; let toc = new Set(), antes = null, ancho = 0;
    foto.alt = ''; foto.draggable = false; boton.hidden = false;
    const cubre = () => { const p = Math.min(2, devicePixelRatio || 1), W = c.width = Math.round(c.clientWidth * p), H = c.height = Math.round(c.clientHeight * p); x.fillStyle = '#ddd6c6'; x.fillRect(0, 0, W, H); if (tela.naturalWidth) { x.globalAlpha = .9; x.drawImage(tela, 0, 0, 640 * W / H, 640, 0, 0, W, H); x.globalAlpha = 1; }
      x.textAlign = 'center'; x.font = `${46 * p}px Italianno, cursive`; x.fillStyle = 'rgb(70 60 40 / .35)'; x.fillText('Scratch here', W / 2 + p, H / 2 + 14 * p); x.fillStyle = '#5d7996'; x.fillText('Scratch here', W / 2, H / 2 + 12 * p); };
    const fin = () => { if (caja.classList.contains('descubierto')) return; caja.classList.add('descubierto'); foto.alt = alt; const tenia = document.activeElement === boton; boton.hidden = true; if (tenia) { foto.tabIndex = -1; foto.focus({ preventScroll: true }); } };
    boton.addEventListener('click', fin); lista(tela).then(cubre, cubre); document.fonts?.load('40px Italianno').then(() => { if (!toc.size) cubre(); });
    new ResizeObserver(() => { if (c.clientWidth !== ancho && !toc.size) { ancho = c.clientWidth; cubre(); } }).observe(c);
    const rasca = e => { const r = c.getBoundingClientRect(), k = c.width / r.width, a = (e.clientX - r.left) * k, b = (e.clientY - r.top) * k; x.globalCompositeOperation = 'destination-out'; x.lineCap = 'round'; x.lineWidth = 42 * k; x.beginPath(); x.moveTo(...(antes || [a, b])); x.lineTo(a + .01, b); x.stroke(); x.globalCompositeOperation = 'source-over'; antes = [a, b]; toc.add((a / c.width * 9 | 0) + ',' + (b / c.height * 9 | 0)); if (toc.size > 26) fin(); };
    c.addEventListener('pointerdown', e => { e.preventDefault(); c.setPointerCapture(e.pointerId); antes = null; rasca(e); }); c.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') rasca(e); }); c.addEventListener('pointerup', () => { antes = null; });
  });

  /* —— Copas, abanico, bolsillo, flor —— */
  const copas = $('.copas'), brinda = () => { copas.classList.remove('brinda'); void copas.offsetWidth; copas.classList.add('brinda'); }; copas.addEventListener('click', brinda); copas.closest('.sube').addEventListener('visto', () => setTimeout(brinda, 900));
  /* El abanico se abre, se queda abierto segundo y medio, se cierra y vuelve a empezar mientras está en pantalla. Un toque lo para o lo sigue */
  const ab = $('.abanico'); let abn = 0, abPausa = quieto.matches, abVe = false; const pose = f => { ab.dataset.f = f; };
  const abanica = async () => { const n = ++abn, sigue = async (f, ms) => { if (n !== abn) return false; pose(f); await espera(ms); return n === abn; };
    while (abVe && !abPausa) { if (!(await sigue(1, 900) && await sigue(2, 240) && await sigue(3, 1500) && await sigue(2, 240))) return; } };
  const abEstado = () => { ab.setAttribute('aria-label', abPausa ? 'Move the fan' : 'Stop the fan'); if (abVe && !abPausa) abanica(); else { ++abn; if (abPausa) pose(3); } };
  ab.addEventListener('click', () => { abPausa = !abPausa; abEstado(); }); new IntersectionObserver(v => { abVe = v[v.length - 1].isIntersecting; abEstado(); }, { threshold: .6 }).observe(ab);
  /* El sobre se abre solo al llegar; su sitio está reservado desde el principio, así que nada se mueve alrededor */
  const bo = $('.bolsillo'), ojoBo = new IntersectionObserver(v => { if (v.some(x => x.isIntersecting)) { ojoBo.disconnect(); setTimeout(() => bo.classList.add('abierto'), 900); } }, { threshold: .85 }); ojoBo.observe(bo);
  const fl = $('.flor'), si = $('#si'), no = $('#no'), florece = v => fl.setAttribute('aria-pressed', v); fl.addEventListener('click', () => { const v = fl.getAttribute('aria-pressed') !== 'true'; florece(v); si.checked = v; }); [si, no].forEach(i => i.addEventListener('change', () => florece(si.checked)));

  /* —— Respuesta: en la muestra no se envía a ninguna parte —— */
  const fo = $('form'), er = $('.error'); fo.noValidate = true;
  fo.addEventListener('submit', e => { e.preventDefault(); const n = fo.elements.name, va = fo.elements.coming.value; n.setAttribute('aria-invalid', !n.value.trim()); er.textContent = !n.value.trim() ? 'Please tell us your name.' : !va ? 'Please choose yes or no.' : ''; if (er.textContent) return (n.value.trim() ? si : n).focus();
    const g = document.createElement('p'); g.className = 'gracias'; g.tabIndex = -1; g.textContent = va === 'yes' ? `Thank you, ${n.value.trim()}. We are saving you a place at the long table.` : `Thank you for telling us, ${n.value.trim()}. We will miss you.`; fo.replaceWith(g); g.focus({ preventScroll: true }); });
  window.__listo = true;
})();
