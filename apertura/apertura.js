/* Módulo aperturas · reproductor.
   Cada apertura (movimiento-material, p. ej. puertas-lino) son tres archivos: <nombre>-cartel.webp (cuadro cerrado), <nombre>.mp4 (el movimiento)
   y <nombre>-final.webp (último cuadro, sobre el que sigue la invitación).
   window.APERTURAS puede traer los archivos incrustados (versión de un solo archivo). */
(function () {
  var escena = document.querySelector('.escena'), video = escena.querySelector('video');
  var cartel = escena.querySelector('.cartel'), final = escena.querySelector('.final');
  var abrir = escena.querySelector('.abrir'), botones = escena.querySelectorAll('.variantes button');
  var fondo = document.querySelector('.fondo');
  var q = new URLSearchParams(location.search);
  var mov = ['puertas', 'telon'].indexOf(q.get('a')) >= 0 ? q.get('a') : 'puertas';
  var papel = ['algodon', 'lino', 'foto'].indexOf(q.get('p')) >= 0 ? q.get('p') : 'foto';   // foto = cartón con portada fotográfica
  var quieto = false;   // la apertura corre siempre, también con animaciones reducidas en el móvil: es un movimiento corto que el invitado pide al tocar (Joaquín, 27-12-2026)

  function ruta(n, parte) {
    var inc = window.APERTURAS && window.APERTURAS[n];
    if (inc) {
      // Safari no reproduce un vídeo incrustado como data:, así que se convierte a un archivo en memoria
      if (parte === 'video' && inc.video.slice(0, 5) === 'data:') {
        var b = atob(inc.video.split(',')[1]), u = new Uint8Array(b.length);
        for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
        inc.video = URL.createObjectURL(new Blob([u], { type: 'video/mp4' }));
      }
      return inc[parte];
    }
    return 'aperturas/' + n + (parte === 'video' ? '.mp4' : '-' + parte + '.webp');
  }
  function poner() {
    var n = mov + '-' + papel;
    clearTimeout(reloj); escena.dataset.estado = 'cerrada';
    cartel.src = ruta(n, 'cartel'); final.src = ruta(n, 'final');
    fondo.style.setProperty('--fondo', 'url("' + ruta(n, 'final') + '")');
    video.pause(); video.src = ruta(n, 'video'); video.load();
    botones.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === mov || b.dataset.p === papel); });
  }
  var reloj;
  function terminar() { clearTimeout(reloj); if (escena.dataset.estado === 'abriendo' || quieto) escena.dataset.estado = 'abierta'; }
  function empezar() {
    if (escena.dataset.estado !== 'cerrada') return;
    if (quieto) return terminar();
    video.currentTime = 0;
    var p = video.play();
    escena.dataset.estado = 'abriendo';
    // red de seguridad: si el vídeo no avanza o no avisa de que terminó, la invitación se muestra igual
    reloj = setTimeout(function vigia() {
      if (video.currentTime < .05) return terminar();
      reloj = setTimeout(terminar, Math.max(400, ((video.duration || 3) - video.currentTime) * 1000 + 600));
    }, 1200);
    if (p && p.catch) p.catch(terminar);   // si el navegador no deja reproducir, se pasa directo a la invitación
  }
  abrir.addEventListener('click', empezar);
  video.addEventListener('ended', terminar);
  video.addEventListener('error', terminar);
  botones.forEach(function (b) { b.addEventListener('click', function () { if (b.dataset.v) mov = b.dataset.v; else papel = b.dataset.p; poner(); }); });
  poner();
})();
