/* Antesala "jardín": sol de mañana y sombras de hojas que se mecen sobre la superficie; aparece
   "Tienes una invitación de Leslie & Joaquín" y el sobre se desliza hasta quedar bajo esa luz.
   Las sombras siguen, suaves, sobre el sobre cerrado y se aquietan solas. */
(function () {
  'use strict';
  var I = window.Invitacion; if (!I || !I.materiales) return;
  var DUR = 4.0;
  I.registrarAntesala('jardin', {
    titulo: 'Jardín',
    duracion: DUR,
    marcas: [1.15, 2.3],
    tiempos: [1.2, 2.2, 2.2],
    ambienteVivo: true,
    montar: function (api) {
      var u = api.util, s = api.sobre;
      var hojas = I.materiales.hojas(api, api.ambiente, { solX: (s.x + s.w / 2) / api.ancho, solY: (s.y + s.h * .4) / api.alto });
      var lejos = api.alto - s.y + 60;
      return {
        dibujar: function (t, real) {
          hojas.dibujar(real == null ? t : real, 1);
          if (t >= DUR) return;
          var p = u.seg(t, 1.15, 3.35), llega = u.eo(p, 3.4);                 // se desliza y frena con peso
          var asiento = .012 * Math.sin(Math.PI * u.seg(t, 3.2, 3.7));
          api.posarSobre({
            y: lejos * (1 - llega), x: -18 * (1 - llega), giro: -6 * (1 - u.eo(p, 2.4)), escala: 1 + asiento,
            sombra: .55 + .45 * llega,
            textos: u.eio(u.seg(t, .3, 1.3), 1.5), pie: u.eio(u.seg(t, 3.3, 3.95), 1.5)
          });
        },
        desmontar: function () { hojas.desmontar(); }
      };
    }
  });
})();
