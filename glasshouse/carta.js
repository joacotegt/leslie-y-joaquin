/* Opción 06 · Glasshouse. Sin dependencias. Portada (las puertas) y movimiento de la carta. */
(() => {
  const raiz = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)'), espera = ms => new Promise(r => setTimeout(r, ms)), lista = i => i.complete && i.naturalWidth ? Promise.resolve() : i.decode();

  /* —— Aparición: una vez, al entrar en pantalla —— */
  const enseña = e => { e.classList.add('visto'); e.dispatchEvent(new Event('visto')); };
  const ojo = new IntersectionObserver(vs => { for (const v of vs) if (v.isIntersecting) { ojo.unobserve(v.target); enseña(v.target); } }, { threshold: .15, rootMargin: '0px 0px -9% 0px' }); $$('.sube, .tallo').forEach(e => ojo.observe(e));
  document.addEventListener('focusin', e => { const s = e.target.closest?.('.sube'); if (s && !s.classList.contains('visto')) enseña(s); });

  /* —— Portada —— */
  const esc = $('.escena'), lz = $('.lienzo'), cx = lz.getContext('2d'), video = $('video', esc), abrir = $('.abrir'), otra = $('.otra'), aviso = $('[role=status]', esc), carta = $('#i-carta'), vitral = $('#i-vitral'); let cuadro = 0, abierta = false;
  const puerta = si => { raiz.classList.toggle('puerta', si); $$('main, .cierre').forEach(e => { e.inert = si; }); };
  function estado(e) { esc.dataset.estado = e; abrir.inert = e !== 'cerrada'; otra.inert = e !== 'abierta'; }
  if (scrollY > 2 || location.hash.length > 1) abierta = true; else puerta(true); estado('cerrada');
  const caja = () => { const W = lz.width, H = lz.height, w = Math.max(W, H * 9 / 19.5), h = w * 19.5 / 9; return [(W - w) / 2, (H - h) / 2, w, h]; };
  function pinta() { const e = esc.dataset.estado; if (e === 'abriendo') { if (video.readyState > 1) cx.drawImage(video, ...caja()); } else cx.drawImage(e === 'cerrada' ? carta : vitral, ...caja()); }
  function medir() { const r = esc.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 3, Math.max(1, 1296 / (r.width || 1))), W = Math.round(r.width * k), H = Math.round(r.height * k); if (!W || (W === lz.width && H === lz.height)) return; lz.width = W; lz.height = H; cx.imageSmoothingQuality = 'high'; pinta(); }
  async function llega(foco = true) { cancelAnimationFrame(cuadro); await lista(vitral).catch(() => {}); estado('abierta'); if (vitral.naturalWidth) pinta(); abierta = true; puerta(false); aviso.textContent = $('.nombres').innerText.replace(/\s+/g, ' '); if (foco) { otra.focus({ preventScroll: true }); } }
  function abre() {
    if (esc.dataset.estado !== 'cerrada' || !carta.naturalWidth) return; cancelAnimationFrame(cuadro); if (quieto.matches) return void llega();
    estado('abriendo'); video.currentTime = 0; const paso = () => { if (esc.dataset.estado !== 'abriendo') return; pinta(); cuadro = requestAnimationFrame(paso); }; video.play().then(() => { cuadro = requestAnimationFrame(paso); }, () => llega());
  }
  const acaba = () => { if (esc.dataset.estado === 'abriendo') llega(); };
  abrir.addEventListener('click', abre); video.addEventListener('ended', acaba); video.addEventListener('error', acaba);
  otra.addEventListener('click', () => { estado('cerrada'); aviso.textContent = ''; abrir.focus({ preventScroll: true }); if (quieto.matches) return pinta(); const t0 = performance.now(), paso = t => { if (esc.dataset.estado !== 'cerrada') return; const u = Math.min(Math.max((t - t0) / 600, 0), 1); cx.drawImage(vitral, ...caja()); cx.globalAlpha = u * u * (3 - 2 * u); cx.drawImage(carta, ...caja()); cx.globalAlpha = 1; if (u < 1) cuadro = requestAnimationFrame(paso); }; cuadro = requestAnimationFrame(paso); });
  const plano = () => { esc.style.background = '#d9dcc6 url(img/vitral.webp) center / cover no-repeat'; lz.hidden = true; estado('abierta'); otra.hidden = true; abierta = true; puerta(false); };   // si algo no carga, no se encierra a nadie
  new ResizeObserver(medir).observe(esc); Promise.race([lista(carta), espera(6000).then(() => { if (!carta.naturalWidth) throw 0; })]).then(() => { medir(); pinta(); esc.dataset.lista = 'carta'; }, plano);
  window.carta = { abre, ir() { video.pause(); llega(false); } };                 // para las pruebas

  /* —— Cuenta atrás, con segundos —— */
  const dia = Date.parse($('.cuenta').dataset.dia), dos = n => String(n).padStart(2, '0'), dd = $('[data-u=d]');
  const tic = () => { const s = Math.floor((dia - Date.now()) / 1000); if (s <= 0) { dd.textContent = 'Today'; dd.parentNode.classList.add('corto'); $('.dias-r').hidden = true; $('.reloj').style.display = 'none'; return clearInterval(cada); } dd.textContent = Math.floor(s / 86400); $('[data-u=h]').textContent = dos(Math.floor(s / 3600) % 24); $('[data-u=m]').textContent = dos(Math.floor(s / 60) % 60); $('[data-u=s]').textContent = dos(s % 60); };
  const cada = setInterval(tic, 1000); tic();

  $$('.vuela').forEach(v => new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); v.classList.add('volando'); } }, { rootMargin: '0px 0px -22% 0px' }).observe(v));

  /* —— El cristal empañado: se limpia con el dedo —— */
  { const ca = $('.vaho'), c = $('canvas', ca), x = c.getContext('2d'), foto = $('img', ca), boton = $('.enlace'), alt = foto.alt, toc = new Set(), niebla = new Image(); let antes = null, ancho = 0; niebla.src = 'img/empanado.webp'; foto.alt = ''; foto.draggable = false; boton.hidden = false;
    const cubre = () => { const p = Math.min(3, devicePixelRatio || 1), W = c.width = Math.round(c.clientWidth * p), H = c.height = Math.round(c.clientHeight * p); x.fillStyle = '#dcdcd2'; x.fillRect(0, 0, W, H); if (niebla.naturalWidth) x.drawImage(niebla, 0, 0, W, H); x.textAlign = 'center'; x.font = `italic 400 ${31 * p}px Alegreya, serif`; x.fillStyle = '#33284f'; x.fillText('Wipe here', W / 2, H / 2 + 9 * p); };
    const fin = () => { if (ca.classList.contains('descubierto')) return; ca.classList.add('descubierto'); foto.alt = alt; const tenia = document.activeElement === boton; boton.style.visibility = 'hidden'; if (tenia) { foto.tabIndex = -1; foto.focus({ preventScroll: true }); } };
    boton.addEventListener('click', fin); lista(niebla).then(cubre, cubre); document.fonts?.load('italic 31px Alegreya').then(() => { if (!toc.size) cubre(); }); new ResizeObserver(() => { if (c.clientWidth !== ancho && !toc.size) { ancho = c.clientWidth; cubre(); } }).observe(c);
    const limpia = e => { const r = c.getBoundingClientRect(), k = c.width / r.width, a = (e.clientX - r.left) * k, b = (e.clientY - r.top) * k; x.globalCompositeOperation = 'destination-out'; x.lineCap = 'round'; x.lineJoin = 'round'; for (const [g, o] of [[58, .28], [46, .5], [34, 1]]) { x.globalAlpha = o; x.lineWidth = g * k; x.beginPath(); x.moveTo(...(antes || [a, b])); x.lineTo(a + .01, b); x.stroke(); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; antes = [a, b]; toc.add((a / c.width * 9 | 0) + ',' + (b / c.height * 9 | 0)); if (toc.size > 27) fin(); };
    c.addEventListener('pointerdown', e => { e.preventDefault(); c.setPointerCapture(e.pointerId); antes = null; limpia(e); }); c.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') limpia(e); }); c.addEventListener('pointerup', () => { antes = null; }); }

  /* —— Copas —— */
  const copas = $('.copas'), brinda = () => { copas.classList.remove('brinda'); void copas.offsetWidth; copas.classList.add('brinda'); }; copas.addEventListener('click', brinda); copas.closest('.sube').addEventListener('visto', () => setTimeout(brinda, 900));

  /* —— Regadera: tres posturas, se queda segundo y medio en la última y vuelve a empezar; un toque la para o la sigue —— */
  const re = $('.regadera'); let n0 = 0, pausa = quieto.matches, ve = false;
  const mueve = async () => { const n = ++n0, paso = async (f, ms) => { if (n !== n0) return false; re.dataset.f = f; await espera(ms); return n === n0; }; while (ve && !pausa) if (!(await paso(1, 1100) && await paso(2, 1000) && await paso(3, 1900))) return; };
  const reEstado = () => { re.setAttribute('aria-label', pausa ? 'Move the watering can' : 'Stop the watering can'); if (ve && !pausa) mueve(); else { ++n0; if (pausa) re.dataset.f = 3; } }; reEstado();
  re.addEventListener('click', () => { pausa = !pausa; reEstado(); }); new IntersectionObserver(v => { ve = v[v.length - 1].isIntersecting; reEstado(); }, { threshold: .5 }).observe(re);

  /* —— El lirio de la respuesta —— */
  const li = $('.si-lirio'), si = $('#si'), no = $('#no'); let lv = 0; const florece = async v => { const n = ++lv; if ((li.getAttribute('aria-pressed') === 'true') === v) return; li.setAttribute('aria-pressed', v); if (!quieto.matches) { li.dataset.f = 2; await espera(480); } if (n === lv) li.dataset.f = v ? 3 : 1; };
  li.addEventListener('click', () => { const v = li.getAttribute('aria-pressed') !== 'true'; florece(v); si.checked = v; }); [si, no].forEach(i => i.addEventListener('change', () => florece(si.checked)));

  /* —— Respuesta: en la muestra no se envía a ninguna parte —— */
  const fo = $('form'), er = $('.error'); fo.noValidate = true; const marca = (n, mal) => { n.setAttribute('aria-invalid', mal); mal ? n.setAttribute('aria-describedby', 'error') : n.removeAttribute('aria-describedby'); }; fo.elements.name.addEventListener('input', e => { if (e.target.value.trim() && e.target.getAttribute('aria-invalid') === 'true') { marca(e.target, false); er.textContent = ''; } });
  fo.addEventListener('submit', e => { e.preventDefault(); const n = fo.elements.name, va = fo.elements.coming.value; marca(n, !n.value.trim()); er.textContent = !n.value.trim() ? 'Please tell us your name.' : !va ? 'Please choose yes or no.' : ''; if (er.textContent) return (n.value.trim() ? si : n).focus();
    const g = document.createElement('p'); g.className = 'gracias'; g.tabIndex = -1; g.textContent = va === 'yes' ? `Thank you, ${n.value.trim()}. We are keeping you a seat in the light.` : `Thank you for telling us, ${n.value.trim()}. We will miss you.`; $('.pide').hidden = true; fo.replaceWith(g); g.focus({ preventScroll: true }); });
  window.__listo = true;
})();
