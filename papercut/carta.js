/* Opción 05 · Papel calado. Sin dependencias. Portada (apertura, hoja con arco, luz) y movimiento de la carta. */
(() => {
  const raiz = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)'), espera = ms => new Promise(r => setTimeout(r, ms)), suave = u => { u = Math.min(Math.max(u, 0), 1); return u * u * (3 - 2 * u); };

  /* —— Letra calada: el hueco deja ver la hoja salvia de debajo, con la sombra del canto dentro y el corte claro al otro lado —— */
  function cala(el) {
    const cs = getComputedStyle(el), f = parseFloat(cs.fontSize), n = [...el.childNodes].find(x => x.nodeType === 3), txt = n?.textContent.trim(); if (!txt || !el.offsetWidth) return; const clave = txt + el.offsetWidth + '/' + f; if (el.dataset.w === clave) return; el.dataset.w = clave; $('canvas', el)?.remove();
    const p = Math.min(3, Math.max(2, devicePixelRatio || 1)), m = Math.ceil(f * .25), W = el.offsetWidth + 2 * m, H = el.offsetHeight + 2 * m, k = p * Math.max(.75, f / 52), lz = () => { const c = document.createElement('canvas'); c.width = Math.ceil(W * p); c.height = Math.ceil(H * p); return c; };
    const letra = (x, dx = 0, dy = 0) => { x.font = `${cs.fontWeight} ${f * p}px ${cs.fontFamily}`; x.letterSpacing = parseFloat(cs.letterSpacing) * p + 'px'; x.textBaseline = 'alphabetic'; const t = x.measureText(txt); const y0 = m * p + (el.offsetHeight * p - (t.fontBoundingBoxAscent + t.fontBoundingBoxDescent)) / 2 + t.fontBoundingBoxAscent + dy; x.save(); x.translate(m * p + dx, y0); x.scale(el.offsetWidth * p / t.width, 1); x.fillText(txt, 0, 0); x.restore(); };   // el lienzo usa otro tamaño óptico: se ajusta al ancho del texto
    const a = lz(), x = a.getContext('2d'); x.fillStyle = '#8d9970'; letra(x);
    const inv = lz(), y = inv.getContext('2d'); y.fillStyle = '#000'; y.fillRect(0, 0, inv.width, inv.height); y.globalCompositeOperation = 'destination-out'; letra(y);
    x.globalCompositeOperation = 'source-atop'; for (const [c, b, o] of [['rgb(34 40 18 / .85)', 1.6, 1.5], ['rgb(40 46 22 / .5)', 5, 3]]) { x.shadowColor = c; x.shadowBlur = b * k; x.shadowOffsetX = o * k; x.shadowOffsetY = o * 1.25 * k; x.drawImage(inv, 0, 0); }
    x.shadowColor = 'transparent'; x.globalCompositeOperation = 'destination-over'; x.fillStyle = 'rgb(255 255 255 / .95)'; letra(x, .9 * k, 1.1 * k); x.fillStyle = 'rgb(74 60 40 / .28)'; letra(x, -.5 * k, -.6 * k);
    a.setAttribute('aria-hidden', 'true'); a.style.cssText = `inline-size:${W}px;block-size:${H}px;inset-block-start:${-m}px;inset-inline-start:${-m}px`; el.append(a); el.classList.add('hecha');
  }
  const viste = () => $$('.cala').forEach(cala);

  /* —— Aparición: una vez, al entrar en pantalla —— */
  const enseña = e => { e.classList.add('visto'); e.dispatchEvent(new Event('visto')); };
  const ojo = new IntersectionObserver(vs => { for (const v of vs) if (v.isIntersecting) { ojo.unobserve(v.target); enseña(v.target); } }, { threshold: .15, rootMargin: '0px 0px -9% 0px' }); $$('.sube').forEach(e => ojo.observe(e));
  document.addEventListener('focusin', e => { const s = e.target.closest?.('.sube'); if (s && !s.classList.contains('visto')) enseña(s); });

  /* —— Portada —— */
  const esc = $('.escena'), lz = $('.lienzo'), cx = lz.getContext('2d'), video = $('video', esc), abrir = $('.abrir'), hoja = $('.hoja'), otra = $('.otra'), farol = $('.farolito'), aviso = $('[role=status]', esc);
  const im = { carta: $('#i-carta'), dia: $('#i-dia'), noche: $('#i-noche') }, NOMBRES = ['The village and the ceremony', 'The long table', 'The dancing'];
  const mascara = document.createElement('canvas'), mx = mascara.getContext('2d'), capa = document.createElement('canvas'), cc = capa.getContext('2d');
  let T, datos, seg = 0, cuadro = 0, vuelta = 0, abierta = false, zona = 0;
  const puerta = si => { raiz.classList.toggle('puerta', si); $$('main, .cierre').forEach(e => { e.inert = si; }); }, abrePuerta = () => { if (!abierta) { abierta = true; puerta(false); } };
  function estado(e) { esc.dataset.estado = e; abrir.inert = e !== 'cerrada'; otra.inert = e !== 'encendido'; hoja.inert = e !== 'leyendo'; farol.inert = e !== 'esperando'; }
  if (scrollY > 2 || location.hash.length > 1) abierta = true; else puerta(true); estado('cerrada');
  function caja() { const W = lz.width, H = lz.height, w = Math.max(W, H * 9 / 19.5), h = w * 19.5 / 9; return [(W - w) / 2, (H - h) / 2, w, h]; }
  function mapa() {                                                             // T: momento de cada punto, de 0 a 3; la parte entera es la zona
    const i = $('#i-mapa'), w = mascara.width = i.naturalWidth, h = mascara.height = i.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); const q = x.getImageData(0, 0, w, h).data;
    T = new Float32Array(w * h); for (let k = 0; k < T.length; k++) T[k] = ((q[k * 4] << 4) | (q[k * 4 + 1] >> 4)) / 4000 * 3; datos = mx.createImageData(w, h);
  }
  function derrama() {                                                          // la luz de la zona encendida cae un poco sobre la siguiente
    const [x, y, w, h] = caja(); for (const [k, c] of [[1, .595], [2, .757]]) { const a = seg < k ? Math.max(0, (seg - k + .5) * 2) : Math.max(0, 1 - (seg - k) * 1.6); if (!a) continue;
      const y0 = y + h * c, g = cx.createLinearGradient(0, y0, 0, y0 + h * .11); for (const [p, q] of [[0, .62], [.3, .34], [.65, .1], [1, 0]]) g.addColorStop(p, `rgb(236 150 62 / ${q * a})`); cx.globalCompositeOperation = 'multiply'; cx.fillStyle = g; cx.fillRect(x, y0, w, h * .11); cx.globalCompositeOperation = 'source-over'; }
  }
  function luz() {
    cx.globalAlpha = 1; cx.drawImage(im.dia, ...caja()); if (!seg || !T) return; if (seg >= 3) return cx.drawImage(im.noche, ...caja());
    const z = Math.floor(seg), f = (seg - z) * 1.3, d = datos.data; for (let k = 0; k < T.length; k++) { const t = T[k] - z; d[k * 4 + 3] = t < 0 ? 255 : t >= 1 ? 0 : 255 * suave((f - t) / .3); }
    const w = mascara.width, h = mascara.height, y0 = Math.floor(h * .5949), y1 = Math.round(h * .634), fu = suave((seg - .5) * 2);      // bajo el arco la luz no acaba en una raya: se va perdiendo hasta las cabezas de la mesa
    const g0 = Math.floor(h * .757), fg = suave((seg - 1.5) * 2); if (seg > 1) for (let y = g0; y < g0 + 3; y++) { const a = 255 * fg * Math.min(1, (g0 + 3 - y) / 1.5); for (let k = y * w; k < (y + 1) * w; k++) if (d[k * 4 + 3] < a) d[k * 4 + 3] = a; }      // el canto del suelo se enciende con la mesa
    if (seg < 2) for (let y = y0; y < y1; y++) { const a = 255 * fu * (1 - suave((y - y0) / (y1 - y0))); for (let k = y * w; k < (y + 1) * w; k++) if (d[k * 4 + 3] < a) d[k * 4 + 3] = a; }
    derrama(); mx.putImageData(datos, 0, 0); cc.globalCompositeOperation = 'source-over'; cc.clearRect(0, 0, capa.width, capa.height); cc.drawImage(mascara, ...caja()); cc.globalCompositeOperation = 'source-in'; cc.drawImage(im.noche, ...caja()); cx.drawImage(capa, 0, 0);
  }
  function pinta() { const e = esc.dataset.estado; if (e === 'cerrada') cx.drawImage(im.carta, ...caja()); else if (e === 'abriendo') { if (video.readyState > 1) cx.drawImage(video, ...caja()); } else luz(); }
  function medir() { const r = esc.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 3, Math.max(1, 1296 / (r.width || 1))), W = Math.round(r.width * k), H = Math.round(r.height * k); if (!W || (W === lz.width && H === lz.height)) return; lz.width = capa.width = W; lz.height = capa.height = H; cx.imageSmoothingQuality = 'high'; pinta(); }
  const asoma = e => { const r = e.getBoundingClientRect(); if (esc.offsetHeight > innerHeight + 2 && (r.top < 8 || r.bottom > innerHeight - 8)) e.scrollIntoView({ block: 'center', behavior: quieto.matches ? 'auto' : 'smooth' }); };
  function espera_toque(z) { zona = z; farol.dataset.z = z; farol.setAttribute('aria-label', 'Light the lantern: ' + NOMBRES[z]); estado('esperando'); setTimeout(asoma, 0, farol); }
  function enciende() {
    if (esc.dataset.estado !== 'esperando') return; const foco = document.activeElement === farol, t0 = performance.now(), D = 2600; cancelAnimationFrame(cuadro); estado('encendiendo'); aviso.textContent = NOMBRES[zona];
    const paso = t => { const u = quieto.matches ? 1 : Math.min(Math.max(t - t0, 0) / D, 1); seg = zona + (u < 1 ? .5 * (u + suave(u)) : 1); luz();
      if (u < 1) cuadro = requestAnimationFrame(paso); else if (zona < 2) { espera_toque(zona + 1); if (foco) farol.focus({ preventScroll: true }); } else { estado('encendido'); aviso.textContent = 'The village is lit.'; if (foco) otra.focus({ preventScroll: true }); asoma(otra); } }; cuadro = requestAnimationFrame(paso);
  }
  farol.addEventListener('click', enciende);
  async function lee() { const v = ++vuelta; seg = 0; estado('leyendo'); viste(); luz(); hoja.focus({ preventScroll: true }); aviso.textContent = $('.panel').innerText.replace(/\s+/g, ' '); await espera(100); asoma($('.nombres')); await espera(quieto.matches ? 1200 : 3000); if (v === vuelta && esc.dataset.estado === 'leyendo') asoma($('.sigue')); }
  async function levanta() { if (esc.dataset.estado !== 'leyendo') return; const v = ++vuelta; await listas; if (v !== vuelta) return; cc.drawImage(im.noche, ...caja()); luz(); estado('levantando'); abrePuerta(); await espera(quieto.matches ? 0 : 2700); if (v === vuelta) { espera_toque(0); farol.focus({ preventScroll: true }); } }
  function abre() {
    if (esc.dataset.estado !== 'cerrada' || !im.carta.naturalWidth) return; cancelAnimationFrame(cuadro); if (quieto.matches) return void lee();
    estado('abriendo'); video.currentTime = 0; const paso = () => { if (esc.dataset.estado !== 'abriendo') return; pinta(); cuadro = requestAnimationFrame(paso); }; video.play().then(() => { cuadro = requestAnimationFrame(paso); }, lee);
  }
  const acaba = () => { if (esc.dataset.estado === 'abriendo') lee(); };
  abrir.addEventListener('click', abre); video.addEventListener('ended', acaba); video.addEventListener('error', acaba); hoja.addEventListener('click', levanta);
  otra.addEventListener('click', () => { ++vuelta; cancelAnimationFrame(cuadro); estado('cerrada'); aviso.textContent = ''; abrir.focus({ preventScroll: true }); asoma($('.pista')); if (quieto.matches) return pinta();
    const t0 = performance.now(), paso = t => { if (esc.dataset.estado !== 'cerrada') return; const u = suave((t - t0) / 450); luz(); cx.globalAlpha = u; cx.drawImage(im.carta, ...caja()); cx.globalAlpha = 1; if (u < 1) cuadro = requestAnimationFrame(paso); else seg = 0; }; cuadro = requestAnimationFrame(paso); });
  const lista = i => i.complete && i.naturalWidth ? Promise.resolve() : i.decode();
  const plano = () => { if (abierta && esc.dataset.estado !== 'cerrada') return; esc.style.background = '#e6dfd2 url(img/noche.webp) center / cover no-repeat'; lz.hidden = true; estado('encendido'); otra.hidden = true; abrePuerta(); };   // si algo no carga, no se encierra a nadie
  new ResizeObserver(() => { medir(); viste(); }).observe(esc);
  Promise.race([lista(im.carta), espera(6000).then(() => { if (!im.carta.naturalWidth) throw 0; })]).then(() => { medir(); pinta(); esc.dataset.lista = 'carta'; }, plano);
  $('#i-mapa').src = window.MAPA?.src || ''; const listas = Promise.all([lista(im.dia), lista(im.noche), lista($('.arco')), $('#i-mapa').decode()]).then(() => { mapa(); esc.dataset.lista = 'todo'; }, plano);
  window.carta = { ir(s) { ++vuelta; cancelAnimationFrame(cuadro); video.pause(); seg = Math.min(s, 3); estado(s >= 3 ? 'encendido' : 'encendiendo'); abrePuerta(); luz(); }, abre };   // para las pruebas
  Promise.all(['500 40px Fraunces', '400 16px Karla'].map(f => document.fonts.load(f))).catch(() => {}).then(() => { $$('.cala').forEach(b => { delete b.dataset.w; }); viste(); });
  let an = innerWidth; addEventListener('resize', () => { if (innerWidth !== an) { an = innerWidth; viste(); } });

  /* —— Cuenta atrás, con segundos —— */
  const dia = Date.parse($('.cuenta').dataset.dia), dos = n => String(n).padStart(2, '0'), dd = $('[data-u=d]'), pon = s => { if (dd.firstChild.textContent !== s) { dd.firstChild.textContent = s; cala(dd); } };
  const tic = () => { const s = Math.floor((dia - Date.now()) / 1000); if (s <= 0) { pon('Today'); dd.classList.remove('num'); $('.dias-r').hidden = $('.reloj').hidden = true; return clearInterval(cada); } dd.classList.add('num'); pon(String(Math.floor(s / 86400))); $('[data-u=h]').textContent = dos(Math.floor(s / 3600) % 24); $('[data-u=m]').textContent = dos(Math.floor(s / 60) % 60); $('[data-u=s]').textContent = dos(s % 60); };
  const cada = setInterval(tic, 1000); tic();

  /* —— Pajarita —— */
  $$('.vuela').forEach(v => new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); v.classList.add('volando'); } }, { rootMargin: '0px 0px -25% 0px' }).observe(v));

  /* —— Rasca: una hoja de papel tapa la foto —— */
  { const ca = $('.rasca'), c = $('canvas', ca), x = c.getContext('2d'), foto = $('img', ca), boton = $('.enlace'), hojaP = $('#i-papel'), alt = foto.alt, toc = new Set(); let antes = null, ancho = 0; foto.alt = ''; foto.draggable = false; boton.hidden = false;
    const cubre = () => { const p = Math.min(2, devicePixelRatio || 1), W = c.width = Math.round(c.clientWidth * p), H = c.height = Math.round(c.clientHeight * p); x.fillStyle = '#fdfaf3'; x.fillRect(0, 0, W, H); if (hojaP.naturalWidth) { x.globalCompositeOperation = 'multiply'; x.drawImage(hojaP, 0, 0, 760, 760 * H / W, 0, 0, W, H); x.globalCompositeOperation = 'source-over'; }
      x.textAlign = 'center'; x.font = `italic 400 ${27 * p}px Fraunces, serif`; x.fillStyle = '#fff'; x.fillText('Scratch here', W / 2 + p, H / 2 + 10 * p); x.fillStyle = '#5f6b46'; x.fillText('Scratch here', W / 2, H / 2 + 9 * p); };
    const fin = () => { if (ca.classList.contains('descubierto')) return; ca.classList.add('descubierto'); foto.alt = alt; const tenia = document.activeElement === boton; boton.hidden = true; if (tenia) { foto.tabIndex = -1; foto.focus({ preventScroll: true }); } };
    boton.addEventListener('click', fin); lista(hojaP).then(cubre, cubre); document.fonts?.load('italic 27px Fraunces').then(() => { if (!toc.size) cubre(); }); new ResizeObserver(() => { if (c.clientWidth !== ancho && !toc.size) { ancho = c.clientWidth; cubre(); } }).observe(c);
    const rasca = e => { const r = c.getBoundingClientRect(), k = c.width / r.width, a = (e.clientX - r.left) * k, b = (e.clientY - r.top) * k; x.globalCompositeOperation = 'destination-out'; x.lineCap = 'round'; x.lineWidth = 42 * k; x.beginPath(); x.moveTo(...(antes || [a, b])); x.lineTo(a + .01, b); x.stroke(); x.globalCompositeOperation = 'source-over'; antes = [a, b]; toc.add((a / c.width * 9 | 0) + ',' + (b / c.height * 9 | 0)); if (toc.size > 26) fin(); };
    c.addEventListener('pointerdown', e => { e.preventDefault(); c.setPointerCapture(e.pointerId); antes = null; rasca(e); }); c.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') rasca(e); }); c.addEventListener('pointerup', () => { antes = null; }); }

  /* —— Copas, contraventanas, farol de la respuesta —— */
  const copas = $('.copas'), brinda = () => { copas.classList.remove('brinda'); void copas.offsetWidth; copas.classList.add('brinda'); }; copas.addEventListener('click', brinda); copas.closest('.sube').addEventListener('visto', () => setTimeout(brinda, 900));
  /* se abren, quedan abiertas segundo y medio y vuelven a empezar mientras están en pantalla; un toque las para o las sigue */
  const co = $('.contra'); let n0 = 0, pausa = quieto.matches, ve = false; const pose = f => { co.dataset.f = f; };
  const mueve = async () => { const n = ++n0, sigue = async (f, ms) => { if (n !== n0) return false; pose(f); await espera(ms); return n === n0; }; while (ve && !pausa) if (!(await sigue(1, 1000) && await sigue(2, 260) && await sigue(3, 1700) && await sigue(2, 260))) return; };
  const coEstado = () => { co.setAttribute('aria-label', pausa ? 'Move the shutters' : 'Stop the shutters'); if (ve && !pausa) mueve(); else { ++n0; if (pausa) pose(3); } }; coEstado();
  co.addEventListener('click', () => { pausa = !pausa; coEstado(); }); new IntersectionObserver(v => { ve = v[v.length - 1].isIntersecting; coEstado(); }, { threshold: .6 }).observe(co);
  const fl = $('.si-farol'), si = $('#si'), no = $('#no'); let fv = 0; const prende = async v => { const n = ++fv; if ((fl.getAttribute('aria-pressed') === 'true') === v) return; fl.setAttribute('aria-pressed', v); if (!quieto.matches) { fl.dataset.f = 2; await espera(320); } if (n === fv) fl.dataset.f = v ? 3 : 1; };
  fl.addEventListener('click', () => { const v = fl.getAttribute('aria-pressed') !== 'true'; prende(v); si.checked = v; }); [si, no].forEach(i => i.addEventListener('change', () => prende(si.checked)));

  /* —— Respuesta: en la muestra no se envía a ninguna parte —— */
  const fo = $('form'), er = $('.error'); fo.noValidate = true;
  fo.addEventListener('submit', e => { e.preventDefault(); const n = fo.elements.name, va = fo.elements.coming.value; n.setAttribute('aria-invalid', !n.value.trim()); er.textContent = !n.value.trim() ? 'Please tell us your name.' : !va ? 'Please choose yes or no.' : ''; if (er.textContent) return (n.value.trim() ? si : n).focus();
    const g = document.createElement('p'); g.className = 'gracias'; g.tabIndex = -1; g.textContent = va === 'yes' ? `Thank you, ${n.value.trim()}. We are keeping a lantern lit for you.` : `Thank you for telling us, ${n.value.trim()}. We will miss you.`; fo.previousElementSibling.remove(); fo.replaceWith(g); g.focus({ preventScroll: true }); });
  window.__listo = true;
})();
