/* Carta completa · Leslie & Joaquín */
(function () {
  var CONFIG = {
    WHATSAPP: '',                              // número con código de país, solo dígitos (ej. '34600111222')
    FECHA: Date.UTC(2027, 2, 6, 9, 0, 0)       // 6 de marzo de 2027, 10:00 en Málaga (UTC+1)
  };
  var raiz = document.documentElement;

  /* ---------- Apertura (misma lógica del módulo aperturas) ---------- */
  var escena = document.querySelector('.escena'), video = escena.querySelector('video'), abrir = escena.querySelector('.abrir');
  var reloj;
  raiz.classList.add('cerrada');
  function terminar() {
    clearTimeout(reloj);
    if (escena.dataset.estado === 'abierta') return;
    escena.dataset.estado = 'abierta';
    raiz.classList.remove('cerrada'); raiz.classList.add('abierta');
  }
  function empezar() {
    if (escena.dataset.estado !== 'cerrada') return;
    video.currentTime = 0;
    var p = video.play();
    escena.dataset.estado = 'abriendo';
    // red de seguridad: si el vídeo no avanza o no avisa de que terminó, la invitación se muestra igual
    reloj = setTimeout(function () {
      if (video.currentTime < .05) return terminar();
      reloj = setTimeout(terminar, Math.max(400, ((video.duration || 3) - video.currentTime) * 1000 + 600));
    }, 1200);
    if (p && p.catch) p.catch(terminar);
  }
  abrir.addEventListener('click', empezar);
  video.addEventListener('ended', terminar);
  video.addEventListener('error', terminar);

  /* ---------- Cuenta atrás ---------- */
  var cuenta = document.querySelector('[data-cuenta]'), texto = document.querySelector('[data-cuenta-texto]');
  function tic() {
    var falta = CONFIG.FECHA - Date.now();
    if (falta <= 0) {
      cuenta.hidden = true;
      texto.textContent = falta > -864e5 ? 'Ha llegado el día. Nos vemos en el Ayuntamiento de Málaga.' : 'Gracias por acompañarnos el 6 de marzo de 2027.';
      return;
    }
    var s = Math.floor(falta / 1000);
    var v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
    for (var u in v) cuenta.querySelector('[data-u="' + u + '"]').textContent = u === 'd' ? v[u] : String(v[u]).padStart(2, '0');
    setTimeout(tic, 1000 - Date.now() % 1000);
  }
  tic();

  /* ---------- Golondrina: solo vuela mientras su sección está a la vista ---------- */
  var cielo = document.querySelector('.cielo');
  if (cielo && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { cielo.classList.toggle('a-la-vista', e[0].isIntersecting); }, { threshold: .15 }).observe(cielo);
  }

  /* ---------- Rasca y descubre ---------- */
  var rasca = document.querySelector('.rasca'), capa = rasca.querySelector('.capa'), ctx = capa.getContext('2d');
  var descubrir = document.querySelector('.descubrir'), ancho = 0, alto = 0, previo = null, trazos = 0;
  function pintarCapa() {
    var r = rasca.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (!r.width || Math.round(r.width) === ancho) return;
    ancho = Math.round(r.width); alto = Math.round(r.height);
    capa.width = ancho * dpr; capa.height = alto * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    var g = ctx.createLinearGradient(0, 0, ancho, alto);
    g.addColorStop(0, '#b7c4a8'); g.addColorStop(.5, '#a3b393'); g.addColorStop(1, '#b9c5ab');
    ctx.fillStyle = g; ctx.fillRect(0, 0, ancho, alto);
    // trama de lino: hilos finos en las dos direcciones
    ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 1; ctx.beginPath();
    for (var x = 0; x < ancho; x += 4) { ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, alto); }
    for (var y = 0; y < alto; y += 4) { ctx.moveTo(0, y + .5); ctx.lineTo(ancho, y + .5); }
    ctx.stroke();
    ctx.fillStyle = '#fbf6ea'; ctx.textAlign = 'center';
    ctx.font = '400 ' + Math.round(ancho * .13) + 'px "Pinyon Script", cursive';
    ctx.fillText('Rasca aquí', ancho / 2, alto * .52);
    ctx.font = '600 ' + Math.round(ancho * .036) + 'px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('C O N   E L   D E D O', ancho / 2, alto * .6);
    trazos = 0;
  }
  function borrar(x, y) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.strokeStyle = '#000'; ctx.lineWidth = ancho * .18; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(previo ? previo[0] : x, previo ? previo[1] : y); ctx.lineTo(x + .01, y); ctx.stroke();
    previo = [x, y];
    if (++trazos % 12 === 0) medir();
  }
  function medir() {
    // se mira una rejilla de puntos: con algo más de la mitad borrada, la capa se retira sola
    var d = ctx.getImageData(0, 0, capa.width, capa.height).data, paso = Math.max(4, Math.floor(capa.width / 40)) * 4, libres = 0, total = 0;
    for (var i = 3; i < d.length; i += paso * 7) { total++; if (d[i] < 40) libres++; }
    if (libres / total > .55) mostrar();
  }
  function mostrar() { rasca.dataset.descubierta = 'si'; descubrir.hidden = true; }
  function punto(e) { var r = capa.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  capa.addEventListener('pointerdown', function (e) { capa.setPointerCapture(e.pointerId); previo = null; var p = punto(e); borrar(p[0], p[1]); });
  capa.addEventListener('pointermove', function (e) { if (!previo) return; var p = punto(e); borrar(p[0], p[1]); });
  ['pointerup', 'pointercancel'].forEach(function (n) { capa.addEventListener(n, function () { previo = null; medir(); }); });
  descubrir.addEventListener('click', mostrar);
  pintarCapa();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ancho = 0; if (rasca.dataset.descubierta !== 'si' && !trazos) pintarCapa(); });
  new ResizeObserver(function () { if (!trazos && rasca.dataset.descubierta !== 'si') pintarCapa(); }).observe(rasca);

  /* ---------- Copiar (Invoker Commands, con respaldo por clic) ---------- */
  var relojes = new WeakMap(), ultimo = '';
  function avisar(boton, ok) {
    var aviso = boton.nextElementSibling;
    clearTimeout(relojes.get(boton));
    var mensaje = ok ? 'Copiado' : 'No se pudo copiar';
    if (mensaje === ultimo) mensaje += '\u00A0';   // para que el lector de pantalla lo repita
    ultimo = mensaje;
    aviso.textContent = '';
    requestAnimationFrame(function () { aviso.textContent = mensaje; });
    relojes.set(boton, setTimeout(function () { aviso.textContent = ''; }, 2000));
  }
  function copiar(boton, destino) {
    var t = destino.innerText.trim();
    if (!t) return;
    try { navigator.clipboard.writeText(t).then(function () { avisar(boton, true); }, function () { avisar(boton, false); }); }
    catch (e) { avisar(boton, false); }
  }
  if ('CommandEvent' in window) {
    document.addEventListener('command', function (e) { if (e.command === '--copiar') copiar(e.source, e.target); }, true);
  } else {
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented) return;
      var b = e.target.closest('button[command="--copiar"]');
      var d = b && document.getElementById(b.getAttribute('commandfor'));
      if (d) copiar(b, d);
    });
  }

  /* ---------- Confirmación por WhatsApp ---------- */
  var form = document.querySelector('.confirmar'), estado = form.querySelector('.estado'), nombre = form.elements.nombre;
  nombre.addEventListener('invalid', function () { nombre.setCustomValidity('Escribe tu nombre para que sepamos quién eres.'); });
  nombre.addEventListener('input', function () { nombre.setCustomValidity(''); });
  form.addEventListener('change', function () { form.elements.personas.disabled = form.elements.asiste.value === 'no'; });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    nombre.setCustomValidity('');
    if (!form.checkValidity()) { form.reportValidity(); nombre.focus(); return; }
    if (!CONFIG.WHATSAPP) { estado.textContent = 'Falta activar el número de WhatsApp.'; return; }
    var d = new FormData(form), n = Number(d.get('personas') || 1);
    var m = 'Soy ' + d.get('nombre').trim() + '. ' + (d.get('asiste') === 'si'
      ? 'Confirmo que asistiré a vuestra boda civil el sábado 6 de marzo de 2027 en el Ayuntamiento de Málaga. Seremos ' + n + (n === 1 ? ' persona.' : ' personas.')
      : 'Lo siento mucho, no podré asistir a vuestra boda civil del 6 de marzo. ¡Os deseo un día precioso!');
    if (d.get('nota').trim()) m += ' ' + d.get('nota').trim();
    estado.textContent = 'Abriendo WhatsApp…';
    window.open('https://wa.me/' + CONFIG.WHATSAPP + '?text=' + encodeURIComponent(m), '_blank', 'noopener');
  });
})();

/* ---------- Mesa: se ve la v2 (cuenco y mantel que salen de la mesa); la v1 sigue disponible con ?mesa=v1 ---------- */
if (new URLSearchParams(location.search).get('mesa') === 'v1') document.querySelector('.bloque.mesa')?.classList.remove('v2');
