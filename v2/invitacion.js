/* Invitación de Leslie & Joaquín
   ------------------------------------------------------------------
   1. CONFIGURACIÓN (lo único que hay que tocar)
   2. Página: cuenta regresiva, confirmación por WhatsApp, música
   3. Línea de tiempo: una sola, determinista; el tiempo es la única entrada
   4. Sobre: geometría, dibujo en lienzos y coreografía de apertura
   5. Antesalas: registro e interfaz común (cada una vive en antesalas/*.js)
   6. Arranque, fases y entrada del usuario
   ------------------------------------------------------------------ */
(function () {
  'use strict';

  /* ================= 1. CONFIGURACIÓN ================= */
  var CONFIG = {
    /* PENDIENTE — Número de WhatsApp que recibe las confirmaciones, en formato internacional,
       solo dígitos, sin "+" ni espacios. Ejemplo España: '34600111222'.
       Mientras esté vacío, el botón avisa de que falta activarlo y no abre WhatsApp. */
    WHATSAPP: '',

    /* Música opcional: ruta relativa a un archivo de audio, por ejemplo 'audio/cancion.mp3'.
       Vacío = sin música y sin botón. Empieza al tocar el sobre (el navegador no permite antes). */
    MUSICA: '',

    /* Antesala que se muestra antes del sobre: 'velos-jardin', 'velos', 'acuarela', 'jardin'
       o '' para empezar directamente con el sobre cerrado. */
    ANTESALA: 'jardin',

    /* Duración en segundos de los tres tiempos de la antesala: ambiente, revelación y llegada del sobre.
       null = los que trae cada antesala. Se prueban desde el panel (?revision) y se fijan aquí,
       p. ej. TIEMPOS: [2, 3.2, 2] */
    TIEMPOS: null,

    /* Superficie sobre la que descansa el sobre: 'salvia', 'lino' o 'yeso' (render 3D, img/mesa-*.webp). */
    AMBIENTE: 'salvia',

    /* Sobre renderizado en 3D (carpeta img/sobre3d/). false = sobre dibujado por código. */
    SOBRE_3D: true,

    /* Materiales reemplazables. Vacío = se dibujan por procedimiento. Para usar fotografía o render,
       pon aquí la ruta de una imagen con transparencia (webp o png) por pieza; la lógica no cambia.
       Cada imagen se estira a la caja de su pieza (medidas y proporciones en LEEME.md).
       El sello es img/sello.webp y el papel img/papel.webp: se reemplazan sustituyendo el archivo. */
    MATERIALES: {
      fondo: '',            // interior del sobre (forro), caja completa del sobre
      solapaInterior: '',   // cara interior de la solapa, pliegue arriba y punta abajo
      frente: '',           // bolsillo: laterales y solapa inferior, con la boca en V transparente
      solapaExterior: '',   // cara exterior de la solapa, pliegue arriba y punta abajo
      mesa: '',             // superficie de fondo (se muestra cubriendo la ventana)
      velos: { patron: 'img/velos/velo-{n}.webp', cuadros: 70, fps: 20 }           // secuencia de cuadros de los velos, p. ej. { patron: 'img/velos/velo-{n}.webp', cuadros: 60, fps: 15 }
    }
  };

  var FECHA_BODA = Date.UTC(2027, 2, 6, 9, 0, 0); // 6 de marzo de 2027, 10:00 en Málaga (UTC+1)

  var doc = document, raiz = doc.documentElement;
  var $ = function (id) { return doc.getElementById(id); };
  var REVISION = /[?&]revision\b/.test(location.search);
  var TOQUE = REVISION && /[?&]toque\b/.test(location.search), SOLA = REVISION && !TOQUE;   // SOLA: el panel corre la secuencia sin esperar
  var REDUCIDO = !REVISION && window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ================= 2. PÁGINA ================= */
  function iniciarCuenta() {
    var reloj = $('reloj'), texto = $('cuenta-texto'), titulo = $('t-cuenta');
    if (!reloj) return;
    var d = $('c-dias'), h = $('c-horas'), m = $('c-min'), s = $('c-seg'), id;
    var dos = function (n) { return (n < 10 ? '0' : '') + n; };
    function pintar() {
      var falta = FECHA_BODA - Date.now();
      if (falta <= 0) {
        reloj.hidden = true;
        titulo.textContent = falta > -864e5 ? 'Hoy' : 'Ya nos casamos';
        texto.textContent = falta > -864e5 ? 'Ha llegado el día. Nos vemos en el Ayuntamiento de Málaga.' : 'Gracias por acompañarnos el 6 de marzo de 2027.';
        texto.style.display = 'block';
        clearInterval(id);
        return;
      }
      var seg = Math.floor(falta / 1000);
      d.textContent = Math.floor(seg / 86400);
      h.textContent = dos(Math.floor(seg % 86400 / 3600));
      m.textContent = dos(Math.floor(seg % 3600 / 60));
      s.textContent = dos(seg % 60);
      reloj.hidden = false;
    }
    pintar();
    id = setInterval(pintar, 1000);
  }

  function iniciarFormulario() {
    var form = $('formulario');
    if (!form) return;
    var nombre = $('f-nombre'), err = $('f-nombre-error'), si = $('f-si'), personas = $('f-personas');
    var campoPersonas = $('f-personas-campo'), enviar = $('enviar'), nota = $('enviar-nota');
    var numero = String(CONFIG.WHATSAPP).replace(/\D/g, '');

    if (!numero) {
      enviar.setAttribute('aria-disabled', 'true');
      enviar.textContent = 'Falta activar el número de WhatsApp';
      nota.textContent = 'La confirmación por WhatsApp todavía no está activa: falta configurar el número que recibirá los mensajes.';
    }
    function mensaje() {
      var n = Number(personas.value), quien = nombre.value.trim();
      return '¡Hola, Leslie & Joaquín! Soy ' + quien + '. ' + (si.checked
        ? 'Confirmo que asistiré a vuestra boda civil el sábado 6 de marzo de 2027 en el Ayuntamiento de Málaga. Seremos ' + n + (n === 1 ? ' persona.' : ' personas.')
        : 'Lo siento mucho, no podré asistir a vuestra boda civil del 6 de marzo. ¡Os deseo un día precioso!');
    }
    function marcarError(hay) {
      err.hidden = !hay;
      if (hay) nombre.setAttribute('aria-invalid', 'true'); else nombre.removeAttribute('aria-invalid');
    }
    form.addEventListener('change', function () { campoPersonas.hidden = !si.checked; });
    nombre.addEventListener('input', function () { if (nombre.value.trim()) marcarError(false); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!numero) { nota.focus && nota.scrollIntoView({ block: 'nearest' }); return; }
      if (!nombre.value.trim()) { marcarError(true); nombre.focus(); return; }
      var url = 'https://wa.me/' + numero + '?text=' + encodeURIComponent(mensaje());
      var v = window.open(url, '_blank', 'noopener');
      if (!v) location.href = url;
    });
  }

  var audio = null;
  function iniciarMusica() {
    if (!CONFIG.MUSICA) return;
    audio = new Audio(CONFIG.MUSICA);
    audio.loop = true; audio.preload = 'none';
    var b = doc.createElement('button');
    b.type = 'button'; b.className = 'musica';
    var rotular = function () { b.textContent = audio.paused ? 'Reproducir música' : 'Pausar música'; };
    b.addEventListener('click', function () { if (audio.paused) audio.play().then(rotular, rotular); else { audio.pause(); rotular(); } });
    audio.addEventListener('play', rotular); audio.addEventListener('pause', rotular);
    rotular();
    doc.body.appendChild(b);
  }
  function sonar() { if (audio && audio.paused) audio.play().catch(function () {}); }

  /* ================= utilidades de movimiento ================= */
  var U = {
    seg: function (t, a, b) { return t <= a ? 0 : t >= b ? 1 : (t - a) / (b - a); },
    lerp: function (a, b, p) { return a + (b - a) * p; },
    ei: function (p, k) { return Math.pow(p, k || 2); },
    eo: function (p, k) { return 1 - Math.pow(1 - p, k || 2); },
    eio: function (p, k) { k = k || 2; var a = Math.pow(p, k); return a / (a + Math.pow(1 - p, k)); },
    n: function (v) { return Math.round(v * 1000) / 1000; }
  };
  var seg = U.seg, lerp = U.lerp, ei = U.ei, eo = U.eo, eio = U.eio, n = U.n;

  /* ================= 3. LÍNEA DE TIEMPO =================
     Todas las animaciones (WAAPI, en el compositor) comparten la misma coordenada de tiempo y
     la misma duración total; las funciones (lienzos de las antesalas, estados discretos) se
     evalúan con ese mismo tiempo. Ir a un instante da siempre el mismo estado, se llegue desde
     donde se llegue. */
  var PASO = 1 / 40;
  function Linea(total) {
    this.total = total; this.anims = []; this.fns = []; this.t = 0; this.vel = 1;
    this.sonando = false; this.meta = null; this.alLlegar = null; this.raf = 0; this.suspendido = {};
    this.nodo = doc.createElement('i'); this.nodo.hidden = true; doc.body.appendChild(this.nodo);
    this.reloj = this.nodo.animate([{ opacity: 1 }, { opacity: 1 }], { duration: total * 1000, fill: 'both' });
    this.reloj.pause();
  }
  Linea.prototype = {
    /* pista muestreada: fn(t) -> {transform, opacity, ...} entre t0 y t1 (segundos absolutos) */
    pista: function (el, t0, t1, fn, grupo) {
      if (!el) return;
      var pasos = Math.max(1, Math.ceil((t1 - t0) / PASO)), todos = [], kf = [], i, o;
      for (i = 0; i <= pasos; i++) { o = fn(t0 + (t1 - t0) * i / pasos); todos.push({ o: o, s: JSON.stringify(o) }); }
      for (i = 0; i <= pasos; i++) {                 // se omiten los tramos quietos
        if (i > 0 && i < pasos && todos[i].s === todos[i - 1].s && todos[i].s === todos[i + 1].s) continue;
        o = todos[i].o; o.offset = i / pasos; kf.push(o);
      }
      var a = el.animate(kf, { duration: (t1 - t0) * 1000, delay: t0 * 1000, endDelay: Math.max(0, this.total - t1) * 1000, fill: 'both', easing: 'linear' });
      a.pause();
      this.anims.push({ a: a, g: grupo || '' });
    },
    funcion: function (fn) { this.fns.push(fn); },
    _poner: function (t) {
      var ms = t * 1000, i, x;
      for (i = 0; i < this.anims.length; i++) { x = this.anims[i]; if (!this.suspendido[x.g]) x.a.currentTime = ms; }
      this.reloj.currentTime = ms;
    },
    _fns: function (t) { for (var i = 0; i < this.fns.length; i++) this.fns[i](t); },
    irA: function (t) {
      t = Math.max(0, Math.min(this.total, t));
      var seguia = this.sonando;
      if (seguia) this._parar();
      this.t = t; this._fns(t); this._poner(t);
      if (seguia) this.reproducir(this.meta, this.alLlegar);
    },
    _parar: function () {
      var i; this.sonando = false; cancelAnimationFrame(this.raf);
      for (i = 0; i < this.anims.length; i++) if (!this.suspendido[this.anims[i].g]) this.anims[i].a.pause();
      this.reloj.pause();
    },
    pausar: function () { if (!this.sonando) return; var t = this.ahora(); this._parar(); this.t = t; this._fns(t); this._poner(t); },
    ahora: function () { return this.sonando ? Math.min(this.total, (this.reloj.currentTime || 0) / 1000) : this.t; },
    reproducir: function (hasta, alLlegar) {
      var yo = this, i, x, t = this.ahora();
      if (this.sonando) this._parar();
      this.meta = hasta == null ? this.total : hasta; this.alLlegar = alLlegar || null;
      if (t >= this.meta - 1e-4) { this.irA(this.meta); var f0 = this.alLlegar; this.alLlegar = null; if (f0) f0(); return; }
      this._poner(t);
      var inicio = doc.timeline.currentTime - t * 1000 / this.vel;
      for (i = 0; i < this.anims.length; i++) {
        x = this.anims[i]; if (this.suspendido[x.g]) continue;
        x.a.playbackRate = this.vel; x.a.play(); x.a.startTime = inicio;
      }
      this.reloj.playbackRate = this.vel; this.reloj.play(); this.reloj.startTime = inicio;
      this.sonando = true;
      (function tic() {
        if (!yo.sonando) return;
        var ahora = yo.ahora();
        if (ahora >= yo.meta - 1e-4) {
          yo._parar(); yo.t = yo.meta; yo._fns(yo.meta); yo._poner(yo.meta);
          var f = yo.alLlegar; yo.alLlegar = null; if (f) f();
          return;
        }
        yo.t = ahora; yo._fns(ahora);
        yo.raf = requestAnimationFrame(tic);
      })();
    },
    velocidad: function (v) {
      if (v === this.vel) return;
      var seguia = this.sonando, t = this.ahora();
      if (seguia) this._parar();
      this.vel = v; this.t = t;
      if (seguia) this.reproducir(this.meta, this.alLlegar);
    },
    /* un grupo suspendido suelta sus elementos (sin transform ni capa) hasta que se reanuda */
    suspender: function (g, si) {
      if (!!this.suspendido[g] === si) return;
      this.suspendido[g] = si;
      var i, x, ms = this.ahora() * 1000;
      for (i = 0; i < this.anims.length; i++) {
        x = this.anims[i]; if (x.g !== g) continue;
        if (si) x.a.cancel();
        else if (this.sonando) { x.a.playbackRate = this.vel; x.a.play(); x.a.startTime = this.reloj.startTime; }
        else { x.a.currentTime = ms; x.a.pause(); }
      }
    },
    destruir: function () {
      this._parar();
      this.anims.forEach(function (x) { x.a.cancel(); });
      this.reloj.cancel(); this.nodo.remove(); this.anims = []; this.fns = [];
    }
  };

  /* ================= 4. SOBRE ================= */
  var imgs = {};            // imágenes ya cargadas por ruta
  var E = null;             // elementos de la escena
  var G = null;             // geometría vigente
  var T = null;             // tiempos de la secuencia
  var linea = null;
  var antesalas = {}, antesalaActiva = null, antesalaNombre = '', vivo = null;
  var fase = 'carga';       // 'antesala' | 'reposo' | 'apertura' | 'pagina'
  var hoja = $('hoja'), recorte = $('hoja-recorte'), papel = $('hoja-papel'), tarjeta = $('tarjeta');

  function crear(etiqueta, clase, padre) {
    var e = doc.createElement(etiqueta); if (clase) e.className = clase; if (padre) padre.appendChild(e); return e;
  }

  /* ----- sobre 3D: dos capas de cuadros con transparencia; la carta real pasa entre ambas ----- */
  var S3 = null;                                  // manifiesto (img/sobre3d/cuadros.js) y cuadros cargados
  var AMBIENTES = { salvia: 'Lino salvia', lino: 'Lino natural', yeso: 'Yeso claro' };
  function ponerAmbiente(id) {
    CONFIG.AMBIENTE = AMBIENTES[id] ? id : 'salvia';
    raiz.style.setProperty('--mesa-imagen', 'url("' + (CONFIG.MATERIALES.mesa || new URL('img/mesa-' + CONFIG.AMBIENTE + '.webp', doc.baseURI).href) + '")');
    raiz.style.setProperty('--mesa', { salvia: '#8b8e71', lino: '#c1b6a7', yeso: '#d1cbc4' }[CONFIG.AMBIENTE]);
    raiz.setAttribute('data-ambiente', CONFIG.AMBIENTE);
  }
  function cargarSobre3D() {
    if (!CONFIG.SOBRE_3D) return Promise.resolve();
    return cargarGuion('img/sobre3d/cuadros.js?' + VERSION).then(function () {
      var m = window.Invitacion.sobre3d; if (!m) return;
      var uno = function (q) {
        var ruta = 'img/sobre3d/' + q.a;
        if (EN_RED) return fetch(ruta).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { q.fuente = b; return true; }).catch(function () { return false; });
        return new Promise(function (ok) {
          var i = new Image(); i.onload = function () { q.fuente = i; ok(true); }; i.onerror = function () { ok(false); };
          i.src = ruta;
        });
      };
      return Promise.all(m.detras.archivos.concat(m.delante.archivos).map(uno)).then(function (r) {
        if (r.every(Boolean)) S3 = m;             // si falta algún cuadro, queda el sobre dibujado
      });
    });
  }
  /* Los cuadros se descomprimen antes de hacer falta. Publicada (http), en otro hilo y solo los próximos,
     para gastar poca memoria; abierta como archivo local, de a uno mientras corre la antesala. */
  var EN_RED = /^http/.test(location.protocol) && !!window.createImageBitmap && !!window.fetch, colaLocal = 0;
  function preparar(q) {
    if (q.mapa || q.pide || !window.createImageBitmap) return;
    q.pide = true;
    createImageBitmap(q.fuente).then(function (b) {
      if (q.pide) { q.mapa = b; if (q.alListo) { var f = q.alListo; q.alListo = null; f(); } } else b.close();
      q.pide = false;
    }, function () { q.pide = false; });
  }
  function soltar(q) { q.pide = false; q.alListo = null; if (q.mapa) { q.mapa.close(); q.mapa = null; } }
  function prepararLocal() {
    if (EN_RED || !S3 || colaLocal) return;
    var todos = [], k, a = S3.detras.archivos, b = S3.delante.archivos;
    for (k = 0; k < Math.max(a.length, b.length); k++) { if (a[k]) todos.push(a[k]); if (b[k]) todos.push(b[k]); }
    (function sigue() { var q = todos.shift(); if (!q) return; preparar(q); colaLocal = setTimeout(sigue, 45); })();
  }
  function soltarSobre3D() { clearTimeout(colaLocal); if (S3) S3.detras.archivos.concat(S3.delante.archivos).forEach(soltar); }
  function pintar3D(cual, f) {
    var m = S3[cual], c = cual === 'detras' ? E.c3Detras : E.c3Delante, i = m.indice[f], a = m.archivos, j;
    if (EN_RED) for (j = 0; j < a.length; j++) { if (j >= i && j <= i + 9) preparar(a[j]); else soltar(a[j]); }
    else preparar(a[i]);
    if (c._i === i) return;
    var q = a[i], x = c.getContext('2d'), k = c.width / S3.ancho, im = q.mapa || (q.fuente instanceof Image ? q.fuente : null);
    if (!im) { q.alListo = function () { if (E && S3) { c._i = -1; sobre3DEn(ultimoU); } }; return; }   // se queda el cuadro anterior un instante
    c._i = i;
    x.clearRect(0, 0, c.width, c.height);
    x.drawImage(im, q.x * k, q.y * k, q.w * k, q.h * k);
  }
  var ultimoU = 0;
  function sobre3DEn(u) {
    if (!S3) return;
    ultimoU = u;
    var f = Math.max(0, Math.min(S3.cuadros - 1, Math.floor(u * S3.fps + 1e-6)));
    pintar3D('detras', f); pintar3D('delante', f);
  }

  function crearEscena() {
    var e = {};
    e.fondo = crear('div', 'escena escena-fondo'); e.fondo.setAttribute('aria-hidden', 'true');
    e.frente = crear('div', 'escena escena-frente');
    e.frente.setAttribute('role', 'dialog'); e.frente.setAttribute('aria-label', 'Sobre de la invitación');
    doc.body.insertBefore(e.fondo, hoja);
    doc.body.insertBefore(e.frente, hoja.nextSibling);

    e.capaFondo = crear('div', 'capa-antesala', e.fondo);
    e.entradaF = crear('div', 'sobre-entrada', e.fondo);
    e.grupoF = crear('div', 'sobre-grupo', e.entradaF);
    e.sombra = crear('div', 'sobre-sombra', e.grupoF);
    e.cFondo = crear('canvas', '', e.grupoF);
    e.cSombraMesa = crear('canvas', 'capa', e.grupoF);
    e.solapaInt = crear('div', 'solapa', e.grupoF);
    e.cSolapaInt = crear('canvas', '', e.solapaInt);
    e.veloInt = crear('canvas', 'capa', e.solapaInt);

    e.entradaA = crear('div', 'sobre-entrada', e.frente);
    e.grupoA = crear('div', 'sobre-grupo', e.entradaA);
    e.cFrente = crear('canvas', '', e.grupoA);
    e.cSombraSolapa = crear('canvas', 'capa', e.grupoA);
    e.solapaExt = crear('div', 'solapa', e.grupoA);
    e.cSolapaExt = crear('canvas', '', e.solapaExt);
    e.veloExt = crear('canvas', 'capa', e.solapaExt);
    e.selloSup = crear('div', 'sello-mitad', e.solapaExt);
    e.selloSombra = crear('div', 'sello-sombra', e.grupoA);
    e.selloInf = crear('div', 'sello-mitad', e.grupoA);
    e.sello = crear('div', 'sello-entero', e.grupoA);
    e.brillo = crear('i', '', crear('div', 'brillo', e.sello));

    if (S3) {                                      // las piezas dibujadas quedan fuera de la vista
      e.c3Detras = crear('canvas', 'sobre-3d', e.grupoF); e.c3Delante = crear('canvas', 'sobre-3d', e.grupoA);
      e.fondo.classList.add('con-3d'); e.frente.classList.add('con-3d');
    }
    e.textos = crear('div', 'capa', e.frente);
    e.textos.style.cssText = 'position:absolute;inset:0';
    e.arriba = crear('p', 'escena-texto arriba', e.textos);
    e.arriba.innerHTML = 'Tienes una invitación de <b>Leslie &amp; Joaquín</b>';
    e.abajo = crear('p', 'escena-texto abajo', e.textos);
    e.abajo.textContent = 'Toca el sello para abrir';
    e.abajo.setAttribute('aria-hidden', 'true');
    e.saltar = crear('p', 'escena-texto saltar', e.textos);
    e.saltar.textContent = 'Toca para saltar';
    e.saltar.setAttribute('aria-hidden', 'true');

    e.ambiente = crear('div', 'capa-ambiente', e.frente);
    e.capa = crear('div', 'capa-antesala', e.frente);
    e.umbral = crear('p', 'escena-texto umbral', e.frente);
    e.umbral.textContent = 'Toca para descubrir';
    e.umbral.setAttribute('aria-hidden', 'true');
    e.abrir = crear('button', 'abrir', e.frente);
    e.abrir.type = 'button'; e.abrir.id = 'abrir';
    e.abrir.innerHTML = '<span class="oculto">Abrir la invitación</span>';

    e.hojaSombra = crear('div', 'hoja-sombra'); hoja.insertBefore(e.hojaSombra, recorte);
    e.filetePie = crear('div', 'filete-pie', recorte);
    e.pliegue = crear('div', 'pliegue', recorte);

    var quiebre = [[0, 50], [13, 46.500], [24, 53.500], [36, 48.500], [48, 55.500], [59, 49.500], [71, 54.500], [84, 47.500], [100, 52]];
    var linea = quiebre.map(function (p) { return p[0] + '% ' + p[1] + '%'; });
    e.selloSup.style.clipPath = 'polygon(0 0,100% 0,' + linea.slice().reverse().join(',') + ')';
    e.selloInf.style.clipPath = 'polygon(' + linea.join(',') + ',100% 100%,0 100%)';
    return e;
  }

  /* ----- geometría: todo sale del tamaño de la ventana y de la tarjeta real de la página ----- */
  function medir() {
    var W = raiz.clientWidth, H = window.innerHeight;
    var g = { W: W, H: H, dpr: Math.min(window.devicePixelRatio || 1, 3) };
    g.hojaX = hoja.offsetLeft; g.hojaW = hoja.offsetWidth;
    g.hc = tarjeta.offsetHeight;                       // alto de la carta = cabecera de la página
    g.B = Math.max(H + 56, g.hc);                      // alto del recorte al terminar de desplegar
    var rc = g.hc / g.hojaW;
    var altoTexto = E.arriba.offsetHeight, altoPie = E.abajo.offsetHeight, hueco = Math.max(14, Math.min(26, H * .03));
    var libre = H - altoTexto - altoPie - hueco * 2 - Math.max(28, H * .07);
    var apaisado = S3 && S3.sobre.w > S3.sobre.h;   // sobre horizontal
    var w = apaisado ? Math.min(W * .88, 560, g.hojaW * .9, libre / (S3.sobre.h / S3.sobre.w))
      : Math.min(W * .8, 352, libre / (S3 ? Math.max(rc * .955 + .06, S3.sobre.h / S3.sobre.w) : rc * .955 + .06));
    w = Math.max(132, Math.round(w));
    g.mx = Math.max(4, Math.round(w * .022)); g.my = Math.round(w * .03);
    g.s0 = (w - 2 * g.mx) / g.hojaW;
    if (apaisado) {                                    // la carátula va entera dentro del sobre: más pequeña y centrada
      g.s0 = Math.min(g.s0, (w * S3.sobre.h / S3.sobre.w - g.my - w * .03) / g.hc);
      g.mx = (w - g.s0 * g.hojaW) / 2;
    }
    g.cartaH = g.s0 * g.hc;
    var h = Math.round(g.cartaH + g.my + w * .03);
    if (S3) h = Math.max(h, Math.round(w * S3.sobre.h / S3.sobre.w));
    g.w = w; g.h = h; g.apaisado = !!apaisado;
    var bloque = altoTexto + hueco + h + hueco + altoPie;
    var y0 = Math.round((H - bloque) / 2 + Math.min(18, H * .02));
    g.textoY = y0; g.y = y0 + altoTexto + hueco; g.x = Math.round((W - w) / 2); g.pieY = g.y + h + hueco;
    g.fd = Math.round(Math.min(w * .6, h * .47));      // largo de la solapa
    g.vy = g.fd - w * .075;                            // vértice de la boca del bolsillo
    g.r = w * .04;                                     // radio de la punta
    g.ds = Math.round(w * .33);                        // diámetro del sello
    g.sx = w / 2; g.sy = g.fd - w * .035;              // centro del sello
    if (S3) { g.fd = Math.round(h * .58); g.ds = Math.round(w * .3); g.sy = h * .458; }
    g.P = w * 3.2;                                     // perspectiva de la solapa
    /* coreografía: distancias */
    g.Usal = g.cartaH * .7;                            // cuánto sale la carta dentro del bolsillo
    g.D1 = Math.max(0, Math.min(H * .22, g.Usal + Math.max(14, H * .025) - g.y - g.my)); // reencuadre
    g.Dcae = H - (g.y + g.D1 - g.fd) + 60;             // caída hasta salir de cuadro
    return g;
  }

  function lienzo(c, w, h, m, dpr) {
    c.width = Math.ceil((w + 2 * m) * dpr); c.height = Math.ceil((h + 2 * m) * dpr);
    c.style.width = (w + 2 * m) + 'px'; c.style.height = (h + 2 * m) + 'px';
    c.style.left = -m + 'px'; c.style.top = -m + 'px';
    var g = c.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, m * dpr, m * dpr);
    return g;
  }
  function trazoTriangulo(w, fd, r, f) {      // solapa: pliegue arriba, punta redondeada abajo
    var p = new Path2D(), a = w / 2 * (f || 1), y = fd * (f || 1);
    p.moveTo(w / 2 - a, 0); p.lineTo(w / 2 + a, 0); p.arcTo(w / 2, y, w / 2 - a, 0, r); p.closePath();
    return p;
  }
  function poligono(pts) { var p = new Path2D(); pts.forEach(function (q, i) { if (i) p.lineTo(q[0], q[1]); else p.moveTo(q[0], q[1]); }); p.closePath(); return p; }

  function dibujarSobre() {
    if (S3) {
      var kx = G.w / S3.sobre.w, ky = G.h / S3.sobre.h;
      [E.c3Detras, E.c3Delante].forEach(function (cv) {
        cv.width = Math.min(S3.ancho, Math.round(S3.ancho * kx * G.dpr)); cv.height = Math.round(cv.width * S3.alto / S3.ancho); cv._i = -1;
        cv.style.cssText = 'left:' + n(-S3.sobre.x * kx) + 'px;top:' + n(-S3.sobre.y * ky) + 'px;width:' + n(S3.ancho * kx) + 'px;height:' + n(S3.alto * ky) + 'px';
      });
      sobre3DEn(0);
      return;
    }
    var g = G, w = g.w, h = g.h, dpr = g.dpr, fd = g.fd, vy = g.vy, c, patron = null;
    if (imgs['img/papel.webp']) {
      patron = E.cFondo.getContext('2d').createPattern(imgs['img/papel.webp'], 'repeat');
      try { patron.setTransform(new DOMMatrix().scale(.5)); } catch (e) {}
    }
    /* papel del sobre: grano + tinte cálido + luz desde arriba a la izquierda + canto biselado */
    function papelSobre(c, trazo, o) {
      o = o || {};
      c.save(); c.clip(trazo);
      c.fillStyle = patron || '#f1eee6'; c.fillRect(-40, -fd - 40, w + 80, h + fd + 80);
      c.globalCompositeOperation = 'multiply';
      c.fillStyle = o.tinte || 'rgb(246,242,233)'; c.fillRect(-40, -fd - 40, w + 80, h + fd + 80);
      c.globalCompositeOperation = 'source-over';
      var l = c.createLinearGradient(0, 0, w, h);
      l.addColorStop(0, 'rgba(255,253,246,' + (o.luz == null ? .22 : o.luz) + ')'); l.addColorStop(.55, 'rgba(255,253,246,0)'); l.addColorStop(1, 'rgba(60,62,44,' + (o.sombra == null ? .10 : o.sombra) + ')');
      c.fillStyle = l; c.fillRect(-40, -fd - 40, w + 80, h + fd + 80);
      if (o.degradado) { c.fillStyle = o.degradado; c.fillRect(-40, -fd - 40, w + 80, h + fd + 80); }
      var b = c.createLinearGradient(0, 0, w * .7, h * .7);
      b.addColorStop(0, 'rgba(255,255,255,.95)'); b.addColorStop(.5, 'rgba(255,255,255,.25)'); b.addColorStop(.62, 'rgba(70,70,50,.10)'); b.addColorStop(1, 'rgba(70,70,50,.34)');
      c.strokeStyle = b; c.lineWidth = 2; c.stroke(trazo);
      c.restore();
    }
    function sombraDe(c, trazo, color, blur, dx, dy) {   // solo la sombra de una forma, sin la forma
      c.save(); c.translate(-9000, 0);
      c.shadowColor = color; c.shadowBlur = blur * dpr; c.shadowOffsetX = (9000 + dx) * dpr; c.shadowOffsetY = dy * dpr;
      c.fillStyle = '#000'; c.fill(trazo); c.restore();
    }
    function forro(c, trazo) {                          // forro salvia con celosía fina y motas doradas
      c.save(); c.clip(trazo);
      c.fillStyle = patron || '#5a6852'; c.fillRect(-40, -40, w + 80, h + 80);
      c.globalCompositeOperation = 'multiply'; c.fillStyle = '#5d6c56'; c.fillRect(-40, -40, w + 80, h + 80);
      c.globalCompositeOperation = 'source-over';
      var paso = Math.max(11, w * .05), i, j;
      c.strokeStyle = 'rgba(226,232,214,.10)'; c.lineWidth = .8; c.beginPath();
      for (i = -h; i < w + h; i += paso) { c.moveTo(i, 0); c.lineTo(i + h, h); c.moveTo(i, 0); c.lineTo(i - h, h); }
      c.stroke();
      c.fillStyle = 'rgba(214,194,138,.55)';
      for (j = 0; j * paso / 2 < h; j++) for (i = -1; i * paso < w + paso; i++) {
        c.beginPath(); c.arc(i * paso + (j % 2 ? paso / 2 : 0) + w / 2 % paso, j * paso / 2, .9, 0, 7); c.fill();
      }
      var l = c.createLinearGradient(0, 0, w, fd);
      l.addColorStop(0, 'rgba(255,255,240,.13)'); l.addColorStop(1, 'rgba(10,20,10,.16)');
      c.fillStyle = l; c.fillRect(-40, -40, w + 80, h + 80);
      c.restore();
    }
    var foto = function (c, clave, alto) {              // pieza fotografiada o renderizada, si se configuró
      var im = imgs[CONFIG.MATERIALES[clave]]; if (!im) return false;
      c.drawImage(im, 0, 0, w, alto); return true;
    };
    var caja = new Path2D(); if (caja.roundRect) caja.roundRect(0, 0, w, h, 2.5); else caja.rect(0, 0, w, h);
    var solapa = trazoTriangulo(w, fd, g.r);
    var solapaForro = trazoTriangulo(w, fd, g.r * .7, (fd - w * .075) / fd);

    /* 1 · fondo: interior del sobre (forro) */
    c = lienzo(E.cFondo, w, h, 0, dpr);
    if (!foto(c, 'fondo', h)) {
    papelSobre(c, caja, { tinte: 'rgb(238,234,223)' });
    var mf = w * .5 * (1 - (fd - w * .075) / fd);
    forro(c, poligono([[mf, 0], [w - mf, 0], [w - mf, fd + 14], [mf, fd + 14]]));
    var prof = c.createLinearGradient(0, 0, 0, vy);
    prof.addColorStop(0, 'rgba(12,22,12,.30)'); prof.addColorStop(.18, 'rgba(12,22,12,.08)'); prof.addColorStop(1, 'rgba(12,22,12,.30)');
    c.fillStyle = prof; c.fillRect(mf, 0, w - 2 * mf, fd + 14);
    var plF = c.createLinearGradient(0, 0, 0, 9); plF.addColorStop(0, 'rgba(40,44,28,.22)'); plF.addColorStop(1, 'rgba(40,44,28,0)');
    c.fillStyle = plF; c.fillRect(0, 0, w, 9);
    }

    /* 2 · sombra de la solapa abierta sobre la mesa */
    var m = 28;
    c = lienzo(E.cSombraMesa, w, fd, m, dpr);
    E.cSombraMesa.style.top = (-fd - m) + 'px';
    c.translate(0, fd); c.scale(1, -1);
    sombraDe(c, solapa, 'rgba(18,26,18,.50)', 9, 4, -6);
    sombraDe(c, solapa, 'rgba(18,26,18,.45)', 2.5, 1, -1.5);

    /* 3 · cara interior de la solapa (se ve reflejada al abrir) */
    c = lienzo(E.cSolapaInt, w, fd, 2, dpr);
    if (!foto(c, 'solapaInterior', fd)) {
    papelSobre(c, solapa, { tinte: 'rgb(240,236,226)', luz: .1 });
    forro(c, solapaForro);
    c.save(); c.clip(solapaForro); c.strokeStyle = 'rgba(206,188,134,.7)'; c.lineWidth = 1.6; c.stroke(solapaForro);
    var pl = c.createLinearGradient(0, 0, 0, 16); pl.addColorStop(0, 'rgba(10,18,10,.34)'); pl.addColorStop(1, 'rgba(10,18,10,0)');
    c.fillStyle = pl; c.fillRect(0, 0, w, 16); c.restore();
    }
    c = lienzo(E.veloInt, w, fd, 2, dpr); c.fillStyle = 'rgb(14,22,14)'; c.fill(solapa);

    /* 4 · frente: bolsillo (laterales y solapa inferior) */
    c = lienzo(E.cFrente, w, h, 0, dpr);
    var izq = poligono([[0, 0], [w / 2 + 1, vy], [w / 2 + 1, h * .9], [0, h]]);
    var der = poligono([[w, 0], [w / 2 - 1, vy], [w / 2 - 1, h * .9], [w, h]]);
    var inf = new Path2D(), by = vy + w * .012;
    inf.moveTo(0, h); inf.lineTo(w, h); inf.arcTo(w / 2, by, 0, h, g.r * .8); inf.closePath();
    var bolsillo = poligono([[0, 0], [w / 2, vy], [w, 0], [w, h], [0, h]]);
    if (!foto(c, 'frente', h)) {
    c.save(); c.clip(caja);
    c.save(); c.shadowColor = 'rgba(14,24,14,.55)'; c.shadowBlur = 7 * dpr; c.shadowOffsetY = 1.5 * dpr; c.fillStyle = '#e9e5da'; c.fill(bolsillo); c.restore();
    papelSobre(c, izq, { tinte: 'rgb(243,239,229)', luz: .26, sombra: .08 });
    sombraDe(c, der, 'rgba(40,44,28,.30)', 3, -1, 1.5);
    papelSobre(c, der, { tinte: 'rgb(238,234,223)', luz: .10, sombra: .14 });
    sombraDe(c, inf, 'rgba(40,44,28,.20)', 12, 0, -3);
    sombraDe(c, inf, 'rgba(40,44,28,.34)', 2.5, .5, -1.5);
    var gi = c.createLinearGradient(0, by, 0, h); gi.addColorStop(0, 'rgba(255,253,246,.20)'); gi.addColorStop(1, 'rgba(60,62,44,.07)');
    papelSobre(c, inf, { tinte: 'rgb(245,241,232)', luz: .14, sombra: .10, degradado: gi });
    var canto = c.createLinearGradient(0, 0, w, h); canto.addColorStop(0, 'rgba(255,255,255,.9)'); canto.addColorStop(.5, 'rgba(255,255,255,.1)'); canto.addColorStop(1, 'rgba(60,60,40,.42)');
    c.clip(bolsillo); c.strokeStyle = canto; c.lineWidth = 2.4; c.stroke(caja);
    c.restore();
    }

    /* 5 · sombra de la solapa cerrada sobre el bolsillo */
    m = 26;
    c = lienzo(E.cSombraSolapa, w, fd, m, dpr);
    c.save(); var rc = new Path2D(); rc.rect(0, 0, w, h); c.clip(rc);
    sombraDe(c, solapa, 'rgba(30,36,22,.26)', 13, 3, 7);
    sombraDe(c, solapa, 'rgba(30,36,22,.40)', 3, 1, 2);
    c.restore();

    /* 6 · cara exterior de la solapa */
    c = lienzo(E.cSolapaExt, w, fd, 2, dpr);
    var gs = c.createLinearGradient(0, 0, 0, fd); gs.addColorStop(0, 'rgba(60,62,44,.10)'); gs.addColorStop(.07, 'rgba(255,253,246,.22)'); gs.addColorStop(.5, 'rgba(255,253,246,.06)'); gs.addColorStop(1, 'rgba(60,62,44,.05)');
    if (!foto(c, 'solapaExterior', fd)) papelSobre(c, solapa, { tinte: 'rgb(249,246,238)', luz: .24, sombra: .06, degradado: gs });
    c = lienzo(E.veloExt, w, fd, 2, dpr);
    var gv = c.createLinearGradient(0, 0, 0, fd); gv.addColorStop(0, 'rgba(52,54,36,1)'); gv.addColorStop(1, 'rgba(52,54,36,.35)');
    c.fillStyle = gv; c.fill(solapa);
  }

  function colocar() {
    var g = G, px = function (v) { return n(v) + 'px'; };
    raiz.style.setProperty('--recorte', px(g.B));
    E.hojaSombra.style.height = px(g.hc);
    [E.grupoF, E.grupoA].forEach(function (el) { el.style.left = px(g.x); el.style.top = px(g.y); el.style.width = px(g.w); el.style.height = px(g.h); });
    [E.entradaF, E.entradaA].forEach(function (el) { el.style.transformOrigin = px(g.x + g.w / 2) + ' ' + px(g.y + g.h / 2); });
    [E.solapaInt, E.solapaExt].forEach(function (el) { el.style.height = px(g.fd); });
    var d = g.ds, sx = g.sx - d / 2, sy = g.sy - d / 2;
    [E.sello, E.selloInf, E.selloSup].forEach(function (el) { el.style.left = px(sx); el.style.top = px(sy); el.style.width = el.style.height = px(d); });
    E.selloSombra.style.cssText = 'left:' + px(sx - d * .02) + ';top:' + px(sy + d * .05) + ';width:' + px(d * 1.1) + ';height:' + px(d * 1.1);
    E.arriba.style.top = px(g.textoY); E.abajo.style.top = px(g.pieY);
    E.abrir.style.cssText = 'left:' + px(g.x) + ';top:' + px(g.y) + ';width:' + px(g.w) + ';height:' + px(g.h);
  }

  /* ----- coreografía de la apertura; tau = segundos desde el toque ----- */
  var D_APERTURA = 4.4, D_TOTAL = 5.8, D_REPOSO = 1;
  function coreografia() {
    var g = G, k = {};
    k.angulo = function (u) {                       // la solapa: despega lenta, cae con peso y rebota apenas
      var a = 180 * eio(seg(u, .30, 1.42), 2.5), q = seg(u, 1.42, 1.86);
      return a - 6 * Math.sin(Math.PI * q) * (1 - q);
    };
    k.reencuadre = function (u) { return g.D1 * eio(seg(u, .45, 1.95), 2); };
    k.caida = function (u) { return g.Dcae * ei(seg(u, 2.40, 3.62), 2.4); };
    k.golpe = function (u) { return 2.2 * Math.sin(Math.PI * seg(u, .02, .17)) - 1.4 * Math.sin(Math.PI * seg(u, .17, .40)); };
    k.sale = function (u) { return g.Usal * eio(seg(u, 1.18, 2.72), 2.3); };
    k.z = function (u) { return eio(seg(u, 2.62, D_APERTURA), 2.4); };
    k.escala = function (u) { return g.s0 * Math.pow(1 / g.s0, k.z(u)); };
    k.alto = function (u) { return g.hc + (g.B - g.hc) * eio(seg(u, 3.0, D_APERTURA), 2.2); };
    k.carta = function (u) {                        // posición en pantalla y escala de la carta
      var s = k.escala(u), q = (s - g.s0) / (1 - g.s0 || 1);
      var x0 = g.x + g.mx - g.hojaX, y0 = g.y + k.reencuadre(u) + g.my - k.sale(u);
      return { x: x0 * (1 - q), y: y0 * (1 - q), s: s };
    };
    /* instante en que la carta deja el bolsillo: desde ahí el sobre pasa por detrás de la hoja */
    var u, c;
    k.libre = 3.6;
    for (u = 2.4; u < 3.62; u += .005) {
      c = k.carta(u);
      if (g.y + k.reencuadre(u) + k.caida(u) >= c.y + c.s * k.alto(u) + 2) { k.libre = u; break; }
    }
    k.giro = function (u) { return g.apaisado ? 0 : -5 * eio(seg(u, k.libre, 3.62), 1.6); };
    /* apaisado: el sobre se queda en la mesa y la vista sigue a la carta, que se acerca */
    k.cerca = function (u) { return g.apaisado ? 1 + .32 * eio(seg(u, 2.3, 3.62), 2) : 1; };
    return k;
  }

  var tramos = null, ajustes = {};
  function coreo(t) {                       // tiempo real de la antesala -> tiempo de su coreografía
    if (!tramos) return t;
    var d = tramos.d, m = tramos.m, a = 0;
    for (var i = 0; i < 3; i++) { if (t < a + d[i]) return m[i] + (t - a) / d[i] * (m[i + 1] - m[i]); a += d[i]; }
    return m[3] + (t - a);
  }
  function construir(conservarT) {
    var t = linea ? linea.ahora() : 0, seguia = linea && linea.sonando, meta = linea && linea.meta, alLlegar = linea && linea.alLlegar;
    if (linea) linea.destruir();
    raiz.classList.add('intro'); raiz.classList.remove('en-sobre');
    G = medir(); colocar(); dibujarSobre();
    raiz.classList.add('en-sobre');
    if (antesalaActiva) { antesalaActiva.inst.desmontar(); antesalaActiva = null; }
    E.capa.textContent = ''; E.capaFondo.textContent = ''; E.ambiente.textContent = '';

    posarSobre(null);                           // sin restos de la antesala anterior
    var def = antesalas[antesalaNombre], Da = 0;
    tramos = null;
    if (def) {
      /* la coreografía de cada antesala está escrita en su propio tiempo (0..duracion) con dos marcas que
         separan ambiente, revelación y llegada; aquí cada tramo se estira a la duración pedida */
      var d3 = ajustes[antesalaNombre] || CONFIG.TIEMPOS || def.tiempos, m = def.marcas;
      if (d3 && m) { tramos = { d: d3.map(Number), m: [0, m[0], m[1], def.duracion] }; Da = tramos.d[0] + tramos.d[1] + tramos.d[2]; }
      else Da = def.duracion;
    }
    T = { antesala: Da, reposo: Da + D_REPOSO, pagina: Da + D_REPOSO + D_APERTURA, fin: Da + D_REPOSO + D_TOTAL };
    T.fases = [];
    T.tramos = tramos ? tramos.d.slice() : null;
    if (tramos) T.fases.push({ id: 'ambiente', nombre: 'Ambiente', t0: 0, t1: tramos.d[0] },
      { id: 'revelacion', nombre: 'Revelación', t0: tramos.d[0], t1: tramos.d[0] + tramos.d[1] },
      { id: 'llegada', nombre: 'Llegada del sobre', t0: tramos.d[0] + tramos.d[1], t1: Da });
    else if (Da) T.fases.push({ id: 'antesala', nombre: 'Antesala', t0: 0, t1: Da });
    T.fases.push({ id: 'reposo', nombre: 'Sobre cerrado', t0: Da, t1: T.reposo, espera: true },
      { id: 'apertura', nombre: 'Apertura', t0: T.reposo, t1: T.reposo + 2.78 },
      { id: 'transicion', nombre: 'Carta a página', t0: T.reposo + 2.78, t1: T.pagina },
      { id: 'pagina', nombre: 'Página', t0: T.pagina, t1: T.fin });

    linea = new Linea(T.fin);
    if (def) antesalaActiva = { def: def, inst: def.montar(apiAntesala()) };
    pistas();
    linea.funcion(estadoEn);
    estadoActual = null;
    linea.irA(conservarT ? Math.min(t, T.fin) : 0);
    if (seguia && conservarT) linea.reproducir(meta, alLlegar);
  }

  function pistas() {
    var g = G, k = coreografia(), t0 = T.reposo, L = linea;
    var px = function (v) { return n(v) + 'px'; };
    var O = function (el, a, b, fn, grupo) { L.pista(el, t0 + a, t0 + b, function (t) { return fn(t - t0); }, grupo); };

    /* reposo: un destello cruza el lacre */
    if (T.antesala > 3) L.pista(E.saltar, 1.1, T.antesala - .5, function (t) {      // se puede saltar: se dice sin estorbar
      return { opacity: n(.82 * eio(seg(t, 1.1, 1.9), 1.5) * (1 - eio(seg(t, T.antesala - 1.3, T.antesala - .5), 1.5))) };
    }); else E.saltar.style.opacity = '0';
    L.pista(E.brillo, T.antesala + .18, T.antesala + .95, function (t) {
      return { transform: 'translateX(' + n(lerp(-140, 330, eio(seg(t, T.antesala + .18, T.antesala + .95), 1.6))) + '%) skewX(-12deg)' };
    });

    /* textos y sombra del sello */
    O(E.textos, 0, .4, function (u) { return { opacity: n(1 - eo(seg(u, 0, .36), 2)) }; });
    O(E.selloSombra, 0, .8, function (u) {
      var p = eo(seg(u, 0, .12), 2);
      return { opacity: n((1 + .25 * p) * (1 - seg(u, .22, .7))), transform: 'scale(' + n(1 - .07 * p) + ')' };
    });
    /* presión sobre el lacre y quiebre */
    O(E.sello, 0, .2, function (u) { return { transform: 'scale(' + n(1 - .05 * eo(seg(u, 0, .13), 2.4)) + ')', opacity: u < .16 ? 1 : 0 }; });
    O(E.selloInf, 0, .5, function (u) {
      var p = eo(seg(u, .16, .30), 4);
      return { opacity: u < .16 ? 0 : 1, transform: 'translate(' + px(g.ds * .012 * p) + ',' + px(g.ds * .03 * p) + ') rotate(' + n(1.8 * p) + 'deg) scale(' + n(.95 + .05 * eo(seg(u, .16, .36), 2)) + ')' };
    });
    O(E.selloSup, 0, .5, function (u) {
      var p = eo(seg(u, .16, .30), 4);
      return { opacity: u < .16 ? 0 : 1, transform: 'translate(' + px(-g.ds * .012 * p) + ',' + px(-g.ds * .022 * p) + ') rotate(' + n(-2.2 * p) + 'deg) scale(' + n(.95 + .05 * eo(seg(u, .16, .36), 2)) + ')' };
    });

    /* solapa: dos caras con el mismo giro; se releva una por otra cuando queda de canto */
    var giroSolapa = function (u) { return 'perspective(' + px(g.P) + ') rotateX(' + n(k.angulo(u)) + 'deg)'; };
    O(E.solapaExt, .28, 1.9, function (u) { return { transform: giroSolapa(u), opacity: k.angulo(u) < 90 ? 1 : 0 }; });
    O(E.solapaInt, .28, 1.9, function (u) { return { transform: giroSolapa(u), opacity: k.angulo(u) < 90 ? 0 : 1 }; });
    O(E.veloExt, .28, 1.9, function (u) { return { opacity: n(.34 * Math.pow(Math.sin(Math.min(90, k.angulo(u)) * Math.PI / 180), 1.6)) }; });
    O(E.veloInt, .28, 1.9, function (u) { var a = Math.max(90, k.angulo(u)); return { opacity: n(.62 * Math.pow(Math.sin(a * Math.PI / 180), .9)) }; });
    O(E.cSombraSolapa, .28, 1.2, function (u) {
      var p = seg(k.angulo(u), 0, 84), q = eo(p, 1.6);
      return { opacity: n(1 - ei(p, 1.4)), transform: 'translate(' + px(g.w * .03 * q) + ',' + px(g.w * .08 * q) + ') scale(' + n(1 + .07 * q) + ')' };
    });
    O(E.cSombraMesa, .8, 1.9, function (u) {
      var p = seg(k.angulo(u), 128, 180), q = 1 - p;
      return { opacity: n(ei(p, 2.6)), transform: 'translate(' + px(g.w * .02 * q) + ',' + px(-g.w * .03 * q) + ') scale(' + n(1 + .03 * q) + ')' };
    });

    /* el sobre entero: golpe del quiebre, reencuadre, caída con giro */
    var grupo = function (u) { return { transform: 'translate(0,' + px(k.golpe(u) + k.reencuadre(u) + k.caida(u)) + ') rotate(' + n(k.giro(u)) + 'deg) scale(' + n(k.cerca(u)) + ')' }; };
    O(E.grupoF, 0, 3.66, grupo); O(E.grupoA, 0, 3.66, grupo);

    /* la carta ES la hoja: sale del bolsillo y crece hasta ser la página */
    O(hoja, 0, D_APERTURA, function (u) { var c = k.carta(u); return { transform: 'translate(' + px(c.x) + ',' + px(c.y) + ') scale(' + n(c.s * 1000) / 1000 + ')' }; }, 'hoja');
    O(recorte, 2.9, D_APERTURA, function (u) { return { transform: 'translateY(' + px(k.alto(u) - g.B) + ')' }; }, 'hoja');
    O(papel, 2.9, D_APERTURA, function (u) { return { transform: 'translateY(' + px(g.B - k.alto(u)) + ')' }; }, 'hoja');
    O(E.hojaSombra, 1.1, D_APERTURA, function (u) { return { opacity: n(eio(seg(u, 1.2, 1.9), 1.5)), transform: 'scaleY(' + n(k.alto(u) / g.hc) + ')' }; }, 'hoja');
    O(E.pliegue, 2.9, D_APERTURA, function (u) { return { opacity: n(Math.sin(Math.PI * eio(seg(u, 2.95, D_APERTURA), 1.4))) }; }, 'hoja');
    O(E.filetePie, 2.9, D_APERTURA, function (u) { return { opacity: n(1 - seg(u, D_APERTURA - .25, D_APERTURA)) }; }, 'hoja');

    /* revelado ordenado de lo que queda a la vista bajo la carta */
    revelado(O);
    T.libre = t0 + k.libre;
  }

  var manos = [];
  function revelado(O) {
    var g = G, fig = $('acuarela'), i = 0, tope = g.H;
    manos.forEach(function (m) { m.remove(); }); manos = [];
    var rp = papel.getBoundingClientRect(), esc = rp.width / papel.offsetWidth || 1;
    var visible = function (el) {                   // posición en coordenadas de la hoja
      var y = el.offsetTop; if (y == null) y = (el.getBoundingClientRect().top - rp.top) / esc;
      return y < tope - 24;
    };
    if (fig && visible(fig)) {
      fig.classList.add('por-pintar');
      var img = fig.querySelector('img'), tiempos = [[3.74, 4.2], [4.16, 4.7], [3.98, 4.5], [4.4, 4.98]];
      var pinceladas = antesalas[antesalaNombre] && antesalas[antesalaNombre].revelado === 'pinceladas';
      if (pinceladas) tiempos = [0, 1, 2, 3, 4, 5].map(function (j) { return [3.8 + j * .15, 4.25 + j * .15]; });
      tiempos.forEach(function (tt, j) {
        var m = crear('div', 'mano ' + (pinceladas ? 'pincelada' : 'm' + (j + 1))); fig.insertBefore(m, img); manos.push(m);
        if (pinceladas) {   /* franjas inclinadas, de izquierda a derecha, como pasadas de pincel */
          var a = -14 + j * 21, b = a + 30, mk = 'linear-gradient(104deg, transparent ' + a + '%, #000 ' + (a + 7) + '%, #000 ' + (b - 3) + '%, transparent ' + (b + 4) + '%)';
          m.style.webkitMaskImage = mk; m.style.maskImage = mk;
        }
        O(m, tt[0], D_TOTAL, function (u) { return { opacity: n(eio(seg(u, tt[0], tt[1]), 1.5) * (1 - eio(seg(u, 5.3, D_TOTAL), 1.5))) }; });
      });
      O(img, 4.75, 5.5, function (u) { return { opacity: n(eio(seg(u, 4.75, 5.5), 1.6)) }; });
    } else if (fig) pintarAlVer(fig);
    var items = [].slice.call(doc.querySelectorAll('.lugar > *, .lugar ~ .bloque'));
    items.forEach(function (el) {
      if (!visible(el)) return;
      var a = 4.5 + .09 * i++;
      O(el, a, a + .55, function (u) { return { opacity: n(eio(seg(u, a, a + .55), 1.5)) }; });
    });
  }
  /* si la acuarela queda bajo el pliegue de la pantalla, se pinta cuando el invitado llega a ella */
  var observador = null;
  function pintarAlVer(fig) {
    if (observador || !('IntersectionObserver' in window)) return;
    fig.classList.add('por-pintar');
    observador = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting || fase !== 'pagina') return;
      observador.disconnect();
      var img = fig.querySelector('img');
      var a = img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1400, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'both' });
      a.onfinish = function () { fig.classList.remove('por-pintar'); a.cancel(); };
    }, { threshold: .25 });
    observador.observe(fig);
  }

  /* ----- estados discretos en función del tiempo (idempotentes) ----- */
  var estadoActual = null;
  function estadoEn(t) {
    var enPagina = t >= T.pagina - 1e-4, detras = t >= T.libre, s = (enPagina ? 'p' : 's') + (detras ? 'd' : 'a');
    if (antesalaActiva) {
      var ta = vivo != null ? vivo : Math.min(t, T.reposo);
      if (ta !== antesalaActiva.ta) { antesalaActiva.ta = ta; antesalaActiva.inst.dibujar(coreo(ta), ta); }
      var op = t < T.antesala ? '' : 'none';
      if (E.capa.style.display !== op) { E.capa.style.display = op; E.capaFondo.style.display = op; }
      var amb = String(n(1 - eio(seg(t, T.reposo, T.reposo + .7), 1.5)));
      if (E.ambiente.style.opacity !== amb) E.ambiente.style.opacity = amb;
      if (t >= T.antesala) posarSobre(null);
    }
    if (!enPagina) sobre3DEn(t - T.reposo);
    /* durante la antesala el sobre puede estar fuera de su sitio: la carta espera oculta */
    var ver = t < T.antesala ? 'hidden' : '';
    if (hoja._ver !== ver) { hoja._ver = ver; hoja.style.visibility = ver; }
    var f = t < T.antesala ? 'antesala' : t <= T.reposo + 1e-4 ? 'reposo' : enPagina ? 'pagina' : 'apertura';
    if (f !== fase) { fase = f; raiz.setAttribute('data-fase', f); }
    if (s === estadoActual) return;
    estadoActual = s;
    E.frente.style.zIndex = detras ? 1 : 3;
    if (enPagina) {
      linea.suspender('hoja', true);
      raiz.classList.remove('intro', 'en-sobre');
      hoja.inert = false; hoja.removeAttribute('aria-hidden');
      E.fondo.hidden = E.frente.hidden = true; E.fondo.style.display = E.frente.style.display = 'none';
      E.hojaSombra.style.display = E.filetePie.style.display = E.pliegue.style.display = 'none';
    } else {
      raiz.classList.add('intro', 'en-sobre');
      hoja.inert = true;
      E.fondo.hidden = E.frente.hidden = false; E.fondo.style.display = E.frente.style.display = '';
      E.hojaSombra.style.display = E.filetePie.style.display = E.pliegue.style.display = '';
      if (window.scrollY) window.scrollTo(0, 0);
      linea.suspender('hoja', false);
    }
  }

  /* ================= 5. ANTESALAS =================
     Punto de empalme: toda antesala termina en el estado de reposo del sobre (posarSobre(null),
     textos visibles). Interfaz:
       Invitacion.registrarAntesala('id', { titulo, duracion, recursos: [rutas], montar(api) })
       montar devuelve { dibujar(t, real), desmontar() }; dibujar es función pura de sus argumentos:
       t = tiempo de la coreografía (0..duracion, estirado por tramos según marcas: [finAmbiente, finRevelacion])
       real = segundos reales desde el inicio (para movimiento continuo: vaivén de hojas). */
  function posarSobre(p) {
    var tr = '', op = '';
    if (p) {
      tr = 'translate(' + n(p.x || 0) + 'px,' + n(p.y || 0) + 'px) rotate(' + n(p.giro || 0) + 'deg) scale(' + n(p.escala == null ? 1 : p.escala) + ')';
      op = p.opacidad == null ? '' : String(n(p.opacidad));
    }
    if (E.entradaA._tr !== tr) { E.entradaA._tr = tr; E.entradaA.style.transform = E.entradaF.style.transform = tr; }
    if (E.entradaA._op !== op) { E.entradaA._op = op; E.entradaA.style.opacity = E.entradaF.style.opacity = op; }
    var s = p && p.sombra != null ? String(n(p.sombra)) : '';
    if (E.sombra._op !== s) { E.sombra._op = s; E.sombra.style.opacity = s; }
    var tx = p && p.textos != null ? String(n(p.textos)) : '';
    if (E.arriba._op !== tx) { E.arriba._op = tx; E.arriba.style.opacity = tx; }
    var pie = p && p.pie != null ? String(n(p.pie)) : '';
    if (E.abajo._op !== pie) { E.abajo._op = pie; E.abajo.style.opacity = pie; }
  }
  function apiAntesala() {
    return {
      capa: E.capa, fondo: E.capaFondo, ambiente: E.ambiente,
      ancho: G.W, alto: G.H, dpr: G.dpr, reducido: REDUCIDO,
      sobre: { x: G.x, y: G.y, w: G.w, h: G.h, solapa: G.fd, sello: { x: G.x + G.sx, y: G.y + G.sy, d: G.ds }, textoY: G.textoY },
      posarSobre: posarSobre, imagen: function (ruta) { return imgs[ruta] || null; }, util: U, crear: crear
    };
  }

  /* ================= 6. ARRANQUE Y FASES ================= */
  function cargarImagen(ruta) {
    return new Promise(function (ok) {
      if (imgs[ruta]) return ok();
      var i = new Image();
      i.onload = function () { var listo = function () { imgs[ruta] = i; ok(); }; if (i.decode) i.decode().then(listo, listo); else listo(); };
      i.onerror = function () { ok(); };
      i.src = ruta;
    });
  }
  function cargarGuion(ruta) {
    return new Promise(function (ok) {
      var s = doc.createElement('script'); s.src = ruta; s.onload = s.onerror = function () { ok(); }; doc.head.appendChild(s);
    });
  }
  function conLimite(promesa, ms) { return Promise.race([promesa, new Promise(function (ok) { setTimeout(ok, ms); })]); }
  function cuadrosVelos() {                    // se precargan: la antesala arranca con la tela completa
    var v = CONFIG.MATERIALES.velos, r = [], i;
    for (i = 1; v && i <= v.cuadros; i++) r.push(v.patron.replace('{n}', ('00' + i).slice(-3)));
    return r;
  }
  function cargarAntesala(id) {
    if (!id) return Promise.resolve();
    materiales = materiales || cargarGuion('antesalas/materiales.js?' + VERSION);
    var p = antesalas[id] ? Promise.resolve() : materiales.then(function () { return cargarGuion('antesalas/' + id + '.js?' + VERSION); });
    return p.then(function () { var d = antesalas[id]; return d ? Promise.all((d.recursos || []).concat(/velos/.test(id) ? cuadrosVelos() : []).map(cargarImagen)) : null; });
  }
  var VERSION = '5', materiales = null;

  function terminar() {                       // la página queda sola: se suelta todo lo de la escena
    fase = 'pagina'; raiz.setAttribute('data-fase', 'pagina');
    if (REVISION) return;
    if (antesalaActiva) { antesalaActiva.inst.desmontar(); antesalaActiva = null; }
    linea.destruir();
    var fig = $('acuarela'); if (fig && !observador) fig.classList.remove('por-pintar');
    manos.forEach(function (m) { m.remove(); }); manos = [];
    [E.fondo, E.frente, E.hojaSombra, E.filetePie, E.pliegue].forEach(function (el) { el.remove(); });
    soltarSobre3D();
    raiz.style.removeProperty('--recorte');
    window.removeEventListener('resize', alRedimensionar);
    doc.removeEventListener('keydown', alTeclear, true);
    doc.removeEventListener('pointerdown', alPulsar, true);
  }
  function enfocarTitulo() { var h = $('titulo'); if (h) try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); } }

  function alReposo() {
    if (!antesalaActiva || !antesalaActiva.def.ambienteVivo || SOLA) return;
    /* movimiento ambiente (sombras de hojas): sigue en el reposo y se aquieta solo */
    var t0 = performance.now(), base = T.reposo;
    (function tic() {
      if (fase !== 'reposo' && fase !== 'antesala') return;
      if (!linea.sonando) { vivo = base + (performance.now() - t0) / 1000; estadoEn(linea.t); }
      if (vivo == null || vivo - base < 14) requestAnimationFrame(tic);
    })();
  }
  /* ----- umbral: la antesala respira en su primer instante y no avanza hasta el primer toque ----- */
  var enUmbral = false;
  function umbral() {
    if (!antesalaActiva || !T.tramos) { reproducirIntro(); return; }
    var m = antesalaActiva.def.umbral || [0, .34], k = T.tramos[0] / antesalaActiva.def.marcas[0], t0 = performance.now();
    enUmbral = true; vivo = null; linea.velocidad(1);
    E.umbral.classList.add('visible');
    (function tic() {
      if (!enUmbral) return;
      linea.irA(k * (m[0] + (m[1] - m[0]) * (.5 - .5 * Math.cos((performance.now() - t0) / 1000 * 1.25))));
      requestAnimationFrame(tic);
    })();
  }
  function salirUmbral() { enUmbral = false; if (E.umbral) E.umbral.classList.remove('visible'); }
  function descubrir() { salirUmbral(); reproducirIntro(); }
  /* vuelve al comienzo y espera el toque (comparar.html) */
  function reiniciar() {
    salirUmbral(); linea.pausar(); vivo = null; pulsoEnReposo = false; abierto = false;
    linea.irA(0); umbral();
  }

  function reproducirIntro() {
    linea.velocidad(1);
    linea.reproducir(T.reposo, alReposo);
  }
  var abierto = false;
  function abrir() {
    salirUmbral();
    if ((abierto && !TOQUE) || fase === 'apertura' || fase === 'pagina') return;
    abierto = true;
    sonar();
    linea.velocidad(1);
    linea.irA(T.reposo);
    linea.reproducir(T.pagina, function () {
      enfocarTitulo();
      linea.reproducir(T.fin, terminar);
    });
  }
  function acelerar(hasta, alLlegar) {
    var resto = hasta - linea.ahora();
    if (resto <= 0) return;
    linea.velocidad(Math.max(1, Math.min(12, resto / .38)));
    linea.reproducir(hasta, function () { linea.velocidad(1); if (alLlegar) alLlegar(); });
  }
  var pulsoEnReposo = false;
  function alPulsar(e) {
    if (REVISION && e.target.closest && e.target.closest('.revision')) return;
    if (SOLA) return;
    pulsoEnReposo = fase === 'reposo';
    if (enUmbral) { descubrir(); return; }                                // primer toque: se abre la antesala
    if (TOQUE && !linea.sonando && fase === 'antesala') { reproducirIntro(); return; }
    if (TOQUE && !linea.sonando && fase === 'apertura') { linea.reproducir(T.fin, terminar); return; }
    if (fase === 'antesala') acelerar(T.reposo, alReposo);              // adelanta al sobre cerrado, sin abrirlo
    else if (fase === 'apertura' && linea.sonando && linea.vel === 1 && linea.ahora() > T.reposo + .3) {
      acelerar(T.pagina, function () { enfocarTitulo(); linea.irA(T.fin); terminar(); });
    }
  }
  function alClic(e) {
    if (SOLA) return;
    var teclado = e.detail === 0;
    if (fase === 'reposo' && (pulsoEnReposo || teclado)) abrir();
    else if (fase === 'antesala' && teclado) abrir();                  // teclado y lector: sin esperar
    pulsoEnReposo = false;
  }
  function alTeclear(e) {
    if (SOLA || e.key !== 'Escape') return;
    if (fase === 'antesala' || fase === 'reposo') { linea.irA(T.reposo); abrir(); acelerarTodo(); }
    else if (fase === 'apertura') acelerarTodo();
  }
  function acelerarTodo() { acelerar(T.pagina, function () { enfocarTitulo(); linea.irA(T.fin); terminar(); }); }
  var idRedim = 0;
  function alRedimensionar() {
    clearTimeout(idRedim);
    idRedim = setTimeout(function () {
      if (fase === 'pagina' && !REVISION) return;
      if (raiz.clientWidth === G.W && window.innerHeight === G.H) return;
      if (fase === 'apertura' && !REVISION) { linea.irA(T.fin); enfocarTitulo(); terminar(); return; }
      var esperaba = enUmbral; salirUmbral();
      construir(true);
      if (esperaba) umbral();
      avisar();
    }, 160);
  }

  /* apertura breve sin movimiento: mismo resultado */
  function introReducida() {
    E = crearEscena(); G = medir(); colocar(); dibujarSobre();
    [E.hojaSombra, E.filetePie, E.pliegue].forEach(function (el) { el.remove(); });
    hoja.inert = true;
    var colocarDeNuevo = function () { G = medir(); colocar(); dibujarSobre(); };
    window.addEventListener('resize', colocarDeNuevo);
    E.abrir.addEventListener('click', function () {
      sonar();
      window.removeEventListener('resize', colocarDeNuevo);
      raiz.classList.remove('intro'); hoja.inert = false;
      var o = { duration: 420, easing: 'ease', fill: 'both' };
      hoja.animate([{ opacity: 0 }, { opacity: 1 }], o).onfinish = function () { this.cancel(); };
      E.frente.style.pointerEvents = 'none';
      E.fondo.animate([{ opacity: 1 }, { opacity: 0 }], o);
      E.frente.animate([{ opacity: 1 }, { opacity: 0 }], o).onfinish = function () {
        E.fondo.remove(); E.frente.remove();
      };
      fase = 'pagina'; raiz.setAttribute('data-fase', 'pagina');
      enfocarTitulo();
    });
    fase = 'reposo'; raiz.setAttribute('data-fase', 'reposo');
  }

  /* la secuencia arranca cuando el primer cuadro ya está en pantalla y el hilo quedó libre */
  function alPintar(fn) { requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(fn, 60); }); }); }

  var oyentes = [];
  function avisar() { oyentes.forEach(function (f) { f(); }); }

  function arrancar() {
    iniciarCuenta(); iniciarFormulario(); iniciarMusica();
    /* escritorio: al quedar la página sola, las sombras de hojas siguen meciéndose sobre el lino, a los lados del papel */
    (function () {
      var montadas = false, ancha = window.matchMedia('(min-width: 64rem)');
      function montar() {
        if (montadas || raiz.classList.contains('intro') || !ancha.matches || !window.Invitacion.materiales) return;
        montadas = true;
        var capa = crear('div', 'sombras-mesa'); capa.setAttribute('aria-hidden', 'true'); doc.body.insertBefore(capa, hoja);
        var api = { ancho: window.innerWidth, alto: window.innerHeight, crear: crear, reducido: window.matchMedia('(prefers-reduced-motion: reduce)').matches };
        var h = window.Invitacion.materiales.hojas(api, capa, { calmaDesde: 1e9, semilla: 4, solX: .5, solY: .3 }), cuadro = 0;
        (function tic() { if (!doc.hidden) h.dibujar(0, .85); if (!api.reducido) cuadro = requestAnimationFrame(tic); })();
        requestAnimationFrame(function () { capa.classList.add('visibles'); });
      }
      new MutationObserver(montar).observe(raiz, { attributes: true, attributeFilter: ['class'] });
      if (ancha.addEventListener) ancha.addEventListener('change', montar);
      montar();
    })();
    if (!hoja || !hoja.animate || !window.Promise || !window.Path2D) { raiz.className = 'js'; return; }

    var M = CONFIG.MATERIALES;
    ponerAmbiente(CONFIG.AMBIENTE);
    var basicos = Promise.all([cargarSobre3D(), cargarImagen('img/papel.webp'), cargarImagen('img/sello.webp'),
      Promise.all(['fondo', 'solapaInterior', 'frente', 'solapaExterior'].map(function (k) { return M[k] ? cargarImagen(M[k]) : null; })),
      doc.fonts && doc.fonts.load ? Promise.all([doc.fonts.load('1em "Pinyon Script"'), doc.fonts.load('600 1em "Cormorant Garamond"'), doc.fonts.load('500 1em "Cormorant Garamond"'), doc.fonts.load('italic 400 1em "Cormorant Garamond"')]).catch(function () {}) : null]);

    if (REDUCIDO) { conLimite(basicos, 4000).then(introReducida); return; }

    var lista = REVISION ? ['velos', 'acuarela', 'jardin', 'velos-jardin'] : [CONFIG.ANTESALA];
    var extra = Promise.all(lista.map(cargarAntesala)).then(function () { return REVISION ? cargarGuion('revision.js?' + VERSION) : null; });
    /* la antesala arranca con sus recursos listos; si tardan demasiado, se pasa directo al sobre */
    conLimite(basicos, 9000).then(function () { return conLimite(extra, REVISION ? 15000 : 8000); }).then(function () {
      E = crearEscena();
      antesalaNombre = antesalas[CONFIG.ANTESALA] ? CONFIG.ANTESALA : '';
      construir(false);
      E.abrir.addEventListener('click', alClic);
      doc.addEventListener('pointerdown', alPulsar, true);
      doc.addEventListener('keydown', alTeclear, true);
      window.addEventListener('resize', alRedimensionar);
      if (REVISION) prepararLocal();
      if (REVISION && window.Invitacion.alIniciarRevision) window.Invitacion.alIniciarRevision();
      else { prepararLocal(); alPintar(umbral); }
    });
  }

  window.Invitacion = {
    config: CONFIG,
    registrarAntesala: function (id, def) { antesalas[id] = def; },
    util: U,
    /* para el panel de revisión (revision.js); sin ?revision nadie lo usa */
    revision: {
      antesalas: function () { return Object.keys(antesalas).map(function (id) { return { id: id, titulo: antesalas[id].titulo || id }; }); },
      antesala: function () { return antesalaNombre; },
      cambiarAntesala: function (id) { antesalaNombre = antesalas[id] ? id : ''; vivo = null; construir(false); avisar(); },
      ambientes: function () { return AMBIENTES; },
      ambiente: function () { return CONFIG.AMBIENTE; },
      cambiarAmbiente: ponerAmbiente,
      porToque: TOQUE,
      reiniciar: reiniciar,
      continuar: function () { if (fase === 'antesala') descubrir(); else if (fase === 'reposo') abrir(); else linea.reproducir(T.fin, terminar); },
      soltar: function () { salirUmbral(); vivo = null; linea.pausar(); },
      linea: function () { return linea; },
      tiempos: function () { return T; },
      ajustarTiempos: function (d3) { if (antesalaNombre) { ajustes[antesalaNombre] = d3; vivo = null; construir(false); avisar(); } },
      alCambiar: function (f) { oyentes.push(f); }
    }
  };

  arrancar();
})();
