/* Materiales compartidos por las antesalas: tul (WebGL) y sombras de hojas.
   Todo se dibuja en función del tiempo t (segundos), sin estado acumulado:
   el mismo t da siempre la misma imagen, se llegue desde donde se llegue. */
(function () {
  'use strict';
  var I = window.Invitacion; if (!I) return;

  /* ---------------- TUL ----------------
     Cada velo se calcula por píxel con un mapeo inverso: a qué punto de la tela corresponde
     este punto de la pantalla. Al recogerse hacia un lado la tela se comprime, y esa compresión
     es la que aumenta la densidad: la transparencia se acumula en los pliegues y entre velos.
     La parte alta se mueve antes que la baja (retraso), y el borde libre es irregular. */
  var VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FRAG = [
    '#ifdef GL_FRAGMENT_PRECISION_HIGH', 'precision highp float;', '#else', 'precision mediump float;', '#endif',
    'uniform vec2 uRes;uniform float uT;uniform float uN;uniform vec4 uA[4];uniform vec4 uB[4];uniform vec4 uLuz;',
    'float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}',
    'float ruido(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    ' return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}',
    'void main(){',
    ' vec2 uv=gl_FragCoord.xy/uRes;float y=1.-uv.y;float asp=uRes.x/uRes.y;',
    ' vec3 col=vec3(0.);float alfa=0.;',
    ' for(int i=0;i<4;i++){ if(float(i)>=uN)break;',
    '  vec4 A=uA[i];vec4 B=uB[i];',
    '  float x=A.w<0.?uv.x:1.-uv.x;',
    '  float q=clamp((uT-A.x-A.z*y)/A.y,0.,1.);q=q*q*q*(q*(q*6.-15.)+10.);',
    '  float vivo=1.-q;',
    '  float vaiven=.013*sin(y*3.1+uT*.9+B.x*6.)+.006*sin(y*7.3-uT*1.3+B.x*11.);',
    '  float tiron=.09*sin(3.1416*q)*(y-.15)*(y-.15);',                      /* la tela se arquea mientras la recogen */
    '  float c=1./(1.-.935*q);',
    '  float u=(x+.16+vaiven*vivo+tiron)*c;',
    '  float borde=B.w+.10*(ruido(vec2(y*4.5,B.x*9.))-.5)+.045*sin(y*5.+B.x*4.)+.02*sin(y*13.+B.x*9.);',
    '  float dentro=smoothstep(borde,borde-.035,u);',
    '  float dobladillo=exp(-pow((borde-u)/.014,2.));',
    '  float w=ruido(vec2(u*2.1+B.x*17.,y*1.2+B.x*3.));',
    '  float abanico=.60+.52*y;',
    '  float w2=ruido(vec2(u*.9+B.x*5.,y*2.2+B.x*7.));',
    '  float fase=u*B.z/abanico+2.6*w+4.2*w2+1.1*sin(y*2.3+B.x*5.+uT*.35*vivo);',
    '  float f=.5+.5*sin(fase);float f2=.5+.5*sin(fase*2.37+1.3+3.*w);',
    '  float pliegue=.62*f*f+.38*f2*f2;',
    '  float malla=ruido(vec2(u*asp,y)*uRes.y*.42);',
    '  float caida=1.-.22*smoothstep(.55,1.,y);',                    /* abajo la tela cae más suelta y fina */
    '  float rho=c*(.34+1.3*pliegue)*(.80+.40*malla)*caida+dobladillo*1.1;',
    '  float a=(1.-exp(-B.y*rho))*dentro;',
    '  float luz=.90+.10*cos(fase+.8);',
    '  vec3 tela=vec3(1.,.988,.962)*luz;',
    '  tela=mix(tela,vec3(.80,.79,.735),.30*smoothstep(.55,1.,a)*pliegue);',
    '  col=tela*a+col*(1.-a);alfa=a+alfa*(1.-a);',
    ' }',
    ' vec2 d=(uv-uLuz.xy)*vec2(asp,1.);float g=uLuz.z*exp(-dot(d,d)*uLuz.w);',
    ' col+=vec3(1.,.93,.80)*g*alfa*(1.15-alfa);',                    /* luz cálida que atraviesa la tela */
    ' gl_FragColor=vec4(col,alfa);',
    '}'].join('\n');

  /* Secuencia de cuadros con transparencia gobernada por el tiempo (para velos filmados o renderizados).
     o = { patron: 'img/velos/velo-{n}.webp', cuadros: 60, fps: 15, cifras: 3, desde: 0 }
     El cuadro mostrado depende solo de t, así que avanza y retrocede igual. Cubre toda la ventana. */
  function secuencia(api, o) {
    var c = api.crear('canvas', '', api.capa), esc = Math.min(api.dpr, 1.25), g = c.getContext('2d');
    c.width = Math.round(api.ancho * esc); c.height = Math.round(api.alto * esc);
    c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%';
    var n = o.cuadros | 0, ims = [], vivo = true, ultimo = -1, tActual = 0;
    /* entre dos cuadros se mezclan ambos en proporción: el movimiento lento queda continuo */
    var poner = function (im, peso) {
      var k = Math.max(c.width / im.naturalWidth, c.height / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
      g.globalAlpha = peso; g.drawImage(im, (c.width - w) / 2, (c.height - h) / 2, w, h);
    };
    var pintar = function (t) {
      tActual = t;
      var q = Math.max(0, Math.min(n - 1, (t - (o.desde || 0)) * (o.fps || 15))), i = Math.floor(q), p = q - i;
      if (q === ultimo) return;
      while (i > 0 && !ims[i]) { i--; p = 0; }            // si un cuadro aún no llegó, el anterior disponible
      if (!ims[i]) return;
      ultimo = q;
      if (!ims[i + 1]) p = 0;
      g.globalCompositeOperation = 'copy'; poner(ims[i], 1 - p);
      if (p > .004) { g.globalCompositeOperation = 'lighter'; poner(ims[i + 1], p); }
    };
    for (var j = 0; j < n; j++) (function (j) {
      var im = new Image(), num = String(j + 1); while (num.length < (o.cifras || 3)) num = '0' + num;
      im.onload = function () { if (!vivo) return; ims[j] = im; ultimo = -1; pintar(tActual); };
      im.src = o.patron.replace('{n}', num);
    })(j);
    return { dibujar: pintar, desmontar: function () { vivo = false; ims.length = 0; c.width = c.height = 1; } };
  }

  function tul(api, o) {
    var foto = I.config && I.config.MATERIALES && I.config.MATERIALES.velos;
    if (foto && foto.patron && foto.cuadros) return secuencia(api, foto);
    var W = api.ancho, H = api.alto, esc = Math.min(api.dpr, 1.5);
    var c = api.crear('canvas', '', api.capa);
    c.width = Math.round(W * esc); c.height = Math.round(H * esc);
    c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%';
    var gl = null, prog, U = {}, perdido = false;
    try { gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }); } catch (e) {}
    if (gl) {
      var sh = function (tipo, src) { var s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
      var v = sh(gl.VERTEX_SHADER, VERT), f = sh(gl.FRAGMENT_SHADER, FRAG);
      prog = gl.createProgram();
      if (v && f) { gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog); }
      if (!v || !f || !gl.getProgramParameter(prog, gl.LINK_STATUS)) gl = null;
    }
    var velos = o.velos, luz = o.luz || { x: .5, y: .6, fuerza: .5, foco: 3 };
    if (gl) {
      gl.useProgram(prog);
      var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      ['uRes', 'uT', 'uN', 'uA', 'uB', 'uLuz'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
      var A = [], B = [];
      velos.forEach(function (k) { A.push(k.t0, k.dur, k.retraso, k.lado); B.push(k.semilla, k.tau, k.pliegues, k.ancho || 1.32); });
      while (A.length < 16) { A.push(0); B.push(0); }
      gl.viewport(0, 0, c.width, c.height);
      gl.uniform2f(U.uRes, c.width, c.height); gl.uniform1f(U.uN, velos.length);
      gl.uniform4fv(U.uA, new Float32Array(A)); gl.uniform4fv(U.uB, new Float32Array(B));
      gl.uniform4f(U.uLuz, luz.x, 1 - luz.y, luz.fuerza, luz.foco);
      gl.clearColor(0, 0, 0, 0);
      c.addEventListener('webglcontextlost', function (e) { e.preventDefault(); perdido = true; c.style.display = 'none'; });
    }
    /* alternativa sin WebGL: velos planos con pliegues en degradado que se corren hacia su lado */
    var planos = [];
    if (!gl) {
      c.remove();
      velos.forEach(function (k) {
        var d = api.crear('div', '', api.capa);
        d.style.cssText = 'position:absolute;top:-4%;height:108%;left:-20%;width:140%;will-change:transform,opacity;background:repeating-linear-gradient(90deg,rgba(255,252,244,.42) 0 3%,rgba(255,252,244,.74) 5.5%,rgba(255,252,244,.30) 8%,rgba(255,252,244,.62) 11%)';
        planos.push(d);
      });
    }
    return {
      webgl: !!gl,
      dibujar: function (t) {
        if (gl && !perdido) { gl.uniform1f(U.uT, t); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); return; }
        planos.forEach(function (d, i) {
          var k = velos[i], q = I.util.eio(I.util.seg(t, k.t0, k.t0 + k.dur + k.retraso), 2.2);
          d.style.transform = 'translateX(' + (k.lado * q * 118) + '%) skewX(' + (k.lado * 9 * Math.sin(Math.PI * q)) + 'deg)';
        });
      },
      desmontar: function () {
        if (gl) { var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
        c.width = c.height = 1;
      }
    };
  }

  /* ---------------- SOMBRAS DE HOJAS ----------------
     Ramas dibujadas una vez en alta resolución, con el desenfoque ya incluido (nítidas en cualquier pantalla).
     Se mecen girando apenas desde su arranque fuera de cuadro; el vaivén se aquieta solo. */
  function azar(semilla) { return function () { semilla |= 0; semilla = semilla + 0x6D2B79F5 | 0; var t = Math.imul(semilla ^ semilla >>> 15, 1 | semilla); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function hojas(api, cont, o) {
    o = o || {};
    var W = api.ancho, H = api.alto, L = Math.max(W, H) * 1.5, caja = api.crear('div', '', cont);
    caja.style.cssText = 'position:absolute;inset:0;overflow:hidden';
    var sol = api.crear('div', '', caja);
    var sx = o.solX == null ? .5 : o.solX, sy = o.solY == null ? .5 : o.solY;
    sol.style.cssText = 'position:absolute;inset:-10%;will-change:opacity;background:radial-gradient(' + Math.round(Math.max(W, H) * .62) + 'px ' + Math.round(Math.max(W, H) * .5) + 'px at ' + (sx * 100) + '% ' + (sy * 100) + '%,rgba(255,238,196,.5),rgba(255,238,196,.2) 55%,rgba(255,238,196,0));mix-blend-mode:soft-light';
    var capas = [
      { esc: Math.min(1.5, 2000 / L), alfa: .30, amp: 1.25, fase: .3, ramas: 4, hoja: 1, semilla: 11, borroso: 2.2 },
      { esc: Math.min(.75, 1000 / L), alfa: .20, amp: .8, fase: 2.1, ramas: 3, hoja: 1.7, semilla: 23, borroso: 4.6 }
    ].map(function (k) {
      var c = api.crear('canvas', '', caja), px = Math.round(L * k.esc), g, r = azar(k.semilla + (o.semilla || 0)), i, j;
      c.width = c.height = px;
      /* arranque de las ramas: esquina superior derecha, fuera de cuadro */
      c.style.cssText = 'position:absolute;right:' + (-L * .12) + 'px;top:' + (-L * .12) + 'px;width:' + L + 'px;height:' + L + 'px;transform-origin:100% 0;will-change:transform;opacity:' + k.alfa;
      var nitida = document.createElement('canvas'); nitida.width = nitida.height = px;
      g = nitida.getContext('2d'); g.lineJoin = 'round'; g.scale(k.esc, k.esc); g.fillStyle = g.strokeStyle = 'rgb(46,60,42)'; g.lineCap = 'round';
      for (i = 0; i < k.ramas; i++) {
        var ang = Math.PI * (.56 + .36 * (i + r() * .6) / k.ramas), largo = L * (.5 + .38 * r()), curva = (r() - .5) * .9;
        var x0 = L * (.97 - .1 * r()), y0 = L * (.02 + .08 * r()), pasos = 16, x = x0, y = y0, a = ang;
        g.lineWidth = 5 * k.hoja; g.beginPath(); g.moveTo(x, y);
        var puntos = [];
        for (j = 0; j < pasos; j++) { a += curva / pasos + (r() - .5) * .12; x += Math.cos(a) * largo / pasos; y += Math.sin(a) * largo / pasos; g.lineTo(x, y); puntos.push([x, y, a]); }
        g.stroke();
        puntos.forEach(function (p, n) {
          if (n < 2) return;
          for (var lado = -1; lado <= 1; lado += 2) {
            if (r() < .22) continue;
            var la = p[2] + lado * (.7 + .5 * r()), ll = (46 + 44 * r()) * k.hoja * (1 - n / pasos * .35), an = ll * (.28 + .1 * r());
            g.save(); g.translate(p[0], p[1]); g.rotate(la);
            g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(ll * .45, -an, ll, 0); g.quadraticCurveTo(ll * .45, an, 0, 0); g.fill();
            g.restore();
          }
        });
      }
      /* el desenfoque se hornea con la sombra del lienzo: funciona en todos los navegadores (Safari incluido) */
      g = c.getContext('2d'); g.shadowColor = 'rgb(46,60,42)'; g.shadowBlur = 2 * k.borroso * k.esc; g.shadowOffsetX = 2 * px;
      g.drawImage(nitida, -2 * px, 0); nitida.width = nitida.height = 1;
      return { c: c, k: k };
    });
    var t0 = performance.now();                    // el viento lleva su propio reloj: sigue mientras se espera el toque
    return {
      dibujar: function (t, intensidad) {
        var calma = 1 - I.util.eio(I.util.seg(t, (o.calmaDesde || 9), (o.calmaDesde || 9) + 6), 1.5);
        if (api.reducido) calma = 0;
        t = (performance.now() - t0) / 1000;
        capas.forEach(function (x) {
          var k = x.k, a = k.amp * calma * (Math.sin(.82 * t + k.fase) + .45 * Math.sin(1.9 * t + 2 * k.fase));
          x.c.style.transform = 'rotate(' + a.toFixed(3) + 'deg) translate(' + (2.2 * calma * Math.sin(.6 * t + k.fase)).toFixed(2) + 'px,0)';
        });
        var op = String(Math.round((intensidad == null ? 1 : intensidad) * 1000) / 1000);
        if (caja._op !== op) { caja._op = op; caja.style.opacity = op; }
      },
      desmontar: function () { capas.forEach(function (x) { x.c.width = x.c.height = 1; }); }
    };
  }

  I.materiales = { tul: tul, hojas: hojas, secuencia: secuencia, azar: azar };
})();
