/* Smart Electroconect v4. Fără biblioteci. Dacă ceva lipsește (WebGL, mișcare), pagina rămâne întreagă. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var toate = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var radacina = document.documentElement;
  var linistit = window.matchMedia('(prefers-reduced-motion: reduce)');
  function simte(ms) { var u = navigator.userActivation; try { if (navigator.vibrate && u && u.hasBeenActive && matchMedia('(pointer:coarse)').matches && !linistit.matches) navigator.vibrate(ms); } catch (e) {} }
  function culoare(n) { var c = getComputedStyle(radacina).getPropertyValue(n).trim(); return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
  /* Siguranță pe telefon (20.12): pe iPhone, IntersectionObserver nu anunță mereu elementele lipite (sticky) sau pe cele din interiorul lor,
     iar la revenirea cu „înapoi” pagina vine din memorie. Pe lângă observator, verificăm și poziția reală la derulare, la redimensionare și la pageshow. */
  var paza = [], pazaCadru = 0;
  function verificaPaza() { pazaCadru = 0; paza.slice().forEach(function (p) { var r = p.el.getBoundingClientRect(); p.f(r, innerHeight || document.documentElement.clientHeight); }); }
  function cerePaza() { if (!pazaCadru) pazaCadru = requestAnimationFrame(verificaPaza); }
  ['scroll', 'resize', 'orientationchange', 'pageshow', 'load'].forEach(function (n) { window.addEventListener(n, cerePaza, { passive: true }); });
  document.addEventListener('visibilitychange', cerePaza);
  function pazeste(el, f) { var p = { el: el, f: f }; paza.push(p); cerePaza(); return function () { var i = paza.indexOf(p); if (i >= 0) paza.splice(i, 1); }; }
  /* cât din element se vede, în pixeli */
  function vazut(r, h) { return Math.max(0, Math.min(r.bottom, h) - Math.max(r.top, 0)); }
  /* imaginile unui element (img și fundalurile .baza) încărcate și decodate; cel mult ms milisecunde, apoi merge oricum */
  function oImagine(i) { return new Promise(function (r) { function d() { if (i.decode) i.decode().then(r, r); else r(); } if (i.complete && (i.currentSrc || i.src)) d(); else { i.addEventListener('load', d, { once: true }); i.addEventListener('error', r, { once: true }); } }); }
  function pregatite(el, ms) {
    var p = toate('img', el).map(function (i) { if (i.loading === 'lazy') i.loading = 'eager'; return oImagine(i); });
    toate('.baza', el).forEach(function (b) { var m = /url\(["']?([^"')]+)/.exec(getComputedStyle(b).backgroundImage); if (m) { var i = new Image(); i.src = m[1]; p.push(oImagine(i)); } });
    return Promise.race([Promise.all(p), new Promise(function (r) { setTimeout(r, ms || 4000); })]);
  }
  function laVedere(el, f) {
    var ult = null; function e(da) { if (da !== ult) { ult = da; f(da); } }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { e(es[es.length - 1].isIntersecting); }, { rootMargin: '60px' }).observe(el);
    else e(true);
    pazeste(el, function (r, h) { e(r.width > 0 && r.bottom > -60 && r.top < h + 60); });
  }

  /* ---------- Trasee: linii paralele cu coturi rotunde, la aceeași distanță între ele ---------- */
  function traseu(p, r, o) {
    var q = [], i, d = [];
    for (i = 0; i < p.length - 1; i++) {
      var dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], l = Math.hypot(dx, dy) || 1;
      d.push([dx / l, dy / l]);
    }
    for (i = 0; i < p.length; i++) {
      var a = d[Math.max(0, i - 1)], b = d[Math.min(d.length - 1, i)];
      var nx = -a[1], ny = a[0];
      if (i > 0 && i < p.length - 1) { nx += -b[1]; ny += b[0]; }
      q.push([p[i][0] + nx * o, p[i][1] + ny * o]);
    }
    var iesire = [q[0]];
    for (i = 1; i < q.length - 1; i++) {
      var u = d[i - 1], v = d[i], sens = u[0] * v[1] - u[1] * v[0], raza = Math.max(5, r - sens * o);
      var A = [q[i][0] - u[0] * raza, q[i][1] - u[1] * raza], C = [A[0] - u[1] * sens * raza, A[1] + u[0] * sens * raza];
      var t0 = Math.atan2(A[1] - C[1], A[0] - C[0]);
      for (var k = 0; k <= 14; k++) { var t = t0 + sens * Math.PI / 2 * k / 14; iesire.push([C[0] + Math.cos(t) * raza, C[1] + Math.sin(t) * raza]); }
    }
    iesire.push(q[q.length - 1]);
    /* segmentele lungi se taie, ca lumina și adâncimea să curgă lin */
    var fin = [iesire[0]];
    for (i = 1; i < iesire.length; i++) {
      var s = iesire[i - 1], e = iesire[i], n = Math.ceil(Math.hypot(e[0] - s[0], e[1] - s[1]) / 48);
      for (var j = 1; j <= n; j++) fin.push([s[0] + (e[0] - s[0]) * j / n, s[1] + (e[1] - s[1]) * j / n]);
    }
    return fin;
  }

  /* viteză: pozele din previzualizarea serviciilor (Acasă) se cer doar când secțiunea ajunge la ~900px de ecran */
  toate('.previz').forEach(function (p) { if (!('IntersectionObserver' in window)) { p.classList.add('aproape'); return; } new IntersectionObserver(function (es, o) { if (es[es.length - 1].isIntersecting) { o.disconnect(); p.classList.add('aproape'); } }, { rootMargin: '900px 0px' }).observe(p); });

  /* ---------- 1. Pornește curentul ---------- */
  var start = $('#start');
  /* Prima imagine (18.12): casa noaptea; pornește stinsă și luminile se aprind pe rând, difuz, o singură dată. Cu mișcare redusă: direct aprinsă. */
  if (start && start.classList.contains('lux')) (function () {
    if (linistit.matches) { start.classList.add('lux-gata'); return; }
    var tot = $('.lux-tot', start), u = /url\(["']?([^"')]+)/.exec(getComputedStyle(tot).backgroundImage), p = new Image(), dat = false;
    function porneste() { if (dat) return; dat = true; requestAnimationFrame(function () { requestAnimationFrame(function () { start.classList.add('pornit'); }); }); }
    tot.addEventListener('transitionend', function (e) { if (e.propertyName === 'opacity') start.classList.add('lux-gata'); });
    if (!u) { start.classList.add('lux-gata'); return; }
    /* viteză: toate imaginile scenei (amurgul, cele 6 lumini, casa aprinsă) se decodează ÎNAINTE de aprindere, ca să nu sacadeze în timpul ei */
    var imagini = [].map.call(start.querySelectorAll('.lux-poza i'), function (e) { var m = /url\(["']?([^"')]+)/.exec(getComputedStyle(e).backgroundImage); return m && m[1]; }).filter(function (x, i, a) { return x && a.indexOf(x) === i; }), ramase = imagini.length;
    function gata1() { if (--ramase <= 0) porneste(); }
    p.onload = function () { if (p.decode) p.decode().then(gata1, gata1); else gata1(); }; p.onerror = function () { start.classList.add('lux-gata'); }; p.src = u[1];
    imagini.forEach(function (x) { if (x === u[1]) return; var q = new Image(); q.onload = function () { if (q.decode) q.decode().then(gata1, gata1); else gata1(); }; q.onerror = gata1; q.src = x; });
    setTimeout(porneste, 5000);
  })();
  else if (start) (function () {
    var scena = null;
    try { scena = fire($('.fire', start), start, null, 1); } catch (e) { scena = null; }
    /* DURATELE primei imagini, în secunde. Doar de aici se reglează.
       copexuri: cât stă 01; camera: retragerea de la copexuri la casă (01 -> 02); casa: cât stă 02; casaAprinsa: când sunt aprinse toate ledurile ei;
       altele: cât stă fiecare dintre celelalte; aprinse: când sunt aprinse toate luminile lor; trecere: schimbarea dintre celelalte imagini */
    var DURATE = { copexuri: 1, camera: .65, casa: 2.6, casaAprinsa: 1.5, altele: 2.5, aprinse: 1.35, trecere: .3 };
    if (!scena) start.classList.add('fara-fire');
    if (scena) scena.durate(DURATE);
    var pornit = false, acum = -1, ceas = $('.ceas', start), gata = [], cadre = toate('.cadre-start .foto', start), ture = toate('i', ceas);
    start.style.setProperty('--trecere', DURATE.trecere + 's');
    cadre.forEach(function (f, k) {
      f.style.setProperty('--lumini', (k === 1 ? DURATE.casaAprinsa : DURATE.aprinse) + 's'); f.style.setProperty('--n', Math.max.apply(0, [1].concat(toate('.lum', f).map(function (l) { return +l.style.getPropertyValue('--i'); }))));
      ture[k].style.setProperty('--sta', [DURATE.copexuri, DURATE.casa, DURATE.altele, DURATE.altele][k] + 's');
      /* pozele se încarcă dinainte: o imagine intră numai când e gata */
      var u = /url\(["']?([^"')]+)/.exec(getComputedStyle($('.baza', f)).backgroundImage), p = new Image(); if (!u) { gata[k] = 1; return; }
      p.onload = function () { var bun = function () { gata[k] = 1; document.dispatchEvent(new Event('poza-gata')); }; if (p.decode) p.decode().then(bun, bun); else bun(); }; p.onerror = function () { gata[k] = 2; document.dispatchEvent(new Event('poza-gata')); }; p.src = u[1];
    });
    function candEGata(k, f) { if (gata[k]) { f(); return; } document.addEventListener('poza-gata', function o() { if (gata[k]) { document.removeEventListener('poza-gata', o); f(); } }); }
    function cadrul(i) {
      i = (i + cadre.length) % cadre.length;
      cadre.forEach(function (f, k) { f.classList.toggle('activ', k === i); f.classList.remove('aprinse'); });
      start.classList.toggle('altul', i !== 1); start.classList.toggle('fara-trasee', i > 1);
      /* scena e continuă: firele trec de la o imagine la alta; la casă se retrage și camera */
      if (acum >= 0 && i !== acum) start.classList.add('reluat');
      if (scena) scena.scena(i, acum >= 0 && i !== acum && !linistit.matches); acum = i;
      ture.forEach(function (b, k) { b.classList.toggle('acum', k === i); });
      void start.offsetWidth; if (pornit) cadre[i].classList.add('aprinse');
    }
    ture.forEach(function (b, k) { b.addEventListener('animationend', function () { if (linistit.matches) return; var u = (k + 1) % cadre.length; candEGata(u, function () { cadrul(u); }); }); });
    laVedere(start, function (da) { start.classList.toggle('departe', !da); });
    /* o atingere pe imagine oprește scena, încă una o pornește; de la tastatură, butonul */
    var bo = $('.opreste', start), stins = 0;
    function comuta() {
      if (linistit.matches) return; var o = start.classList.toggle('oprit-tot'); bo.setAttribute('aria-pressed', String(o)); bo.setAttribute('aria-label', o ? 'Pornește imaginile' : 'Oprește imaginile'); if (scena) scena.opreste(o);
      bo.classList.add('arata'); clearTimeout(stins); stins = setTimeout(function () { bo.classList.remove('arata'); }, 900);
    }
    bo.addEventListener('click', comuta);
    start.addEventListener('click', function (e) { if (!e.target.closest('a, button') && !String(getSelection())) comuta(); });
    /* curentul pornește singur la deschiderea paginii; cu mișcarea redusă rămâne casa aprinsă, cu copexurile lângă ea */
    if (linistit.matches) { radacina.classList.add('aprins', 'imediat'); pornit = true; cadrul(1); }
    else { cadrul(0); radacina.classList.add('aprins'); candEGata(0, function () { pornit = true; if (scena) scena.gata(); cadre[acum].classList.add('aprinse'); /* lumina curge deja, nu o ia de la capăt */ ceas.classList.add('merge'); }); }
  })();

  /* plan: traseele secțiunii; erou: scena din prima imagine (copexurile din poză, duse până în casă), cu cameră */
  function fire(panza, zona, plan, erou) {
    var gl = panza.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) return null;
    var VS = 'attribute vec3 p;attribute vec2 t;attribute vec4 d;' + /* d: latură, lungime, sămânță, tărie */
      'uniform vec2 R,O,M;uniform vec3 U;uniform float k,Q;uniform vec3 V;varying vec4 v;varying float a,w;' +
      'vec3 rot(vec3 q){float c=cos(U.x),s=sin(U.x);q=vec3(q.x,q.y*c-q.z*s,q.y*s+q.z*c);c=cos(U.y);s=sin(U.y);return vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c);}' +
      'vec3 pr(vec3 q){q=rot(q);float f=1150./max(1150.-q.z,180.);return vec3((q.xy*f+O)*V.x+V.yz,f);}' +
      'void main(){vec3 a0=pr(p);float m=exp(-dot(a0.xy-M,a0.xy-M)/(2.*U.z*U.z));vec3 q=p+vec3(0.,0.,m*Q);' +
      'vec3 A=pr(q),B=pr(q+vec3(t*4.,0.));vec2 n=normalize(B.xy-A.xy+vec2(1e-4));n=vec2(-n.y,n.x);' +
      'w=clamp(A.z,.45,1.9);vec2 s=A.xy+n*d.x*9.*k;v=vec4(d.x*9.,d.yzw);a=m;' +
      'gl_Position=vec4(s.x/R.x*2.-1.,1.-s.y/R.y*2.,0.,1.);}';
    var FS = 'precision highp float;varying vec4 v;varying float a,w;uniform float F,P,T,L,E;uniform vec2 N;uniform vec3 C;' +
      'void main(){float x=abs(v.x),s=v.y;float g=.62*w;float miez=smoothstep(g+.75,g-.25,x),aura=exp(-x*x*.085);' +
      'float lit=smoothstep(F+20.,F-260.,s)*P,cap=exp(-pow((s-F)/70.,2.))*P;' +
      'float z=mod(s-T*(250.+190.*v.z)+v.z*2.*L,L*(1.+.73*v.z));float puls=exp(-pow((z-240.)/(z>240.?14.:105.),2.))*lit;' +
      'float dep=exp(-s*.00042)*v.w*(.55+.45*w);if(E>0.)dep*=1.-smoothstep(E*.62,E*.9,s);' +
      'vec3 stins=vec3(.5,.38,.28)*.4*miez;' +
      'vec3 cablu=C*(miez*1.05+aura*.07);' +
      'vec3 alb=vec3(1.,.64,.3)*(miez*1.3+aura*.55)+vec3(0.,.12,.1)*miez;vec3 el=vec3(1.,.62,.28)*(miez*1.5+aura*.8);' +
      'vec3 c=(stins*(1.-lit*.8)+cablu*lit+alb*puls)*dep+el*cap*v.w;c*=1.+a*1.7;c+=C*aura*a*.16*(.25+lit)*v.w;' +
      'c/=max(1.,max(c.r,max(c.g,c.b)));float sus=N.y>0.?mix(.28,1.,smoothstep(56.,112.,(N.x-gl_FragCoord.y)/N.y)):1.;gl_FragColor=vec4(c,clamp(miez*lit*1.15*dep,0.,.96))*sus;}';
    function umbra(tip, src) { var s = gl.createShader(tip); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; }
    var pr = gl.createProgram();
    gl.attachShader(pr, umbra(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, umbra(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error('link');
    gl.useProgram(pr);
    var u = {}; ['R', 'O', 'M', 'U', 'k', 'F', 'P', 'T', 'C', 'Q', 'L', 'V', 'E', 'N'].forEach(function (n) { u[n] = gl.getUniformLocation(pr, n); });
    var VB = gl.createBuffer(), IB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, VB); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, IB);
    [['p', 3, 0], ['t', 2, 12], ['d', 4, 20]].forEach(function (x) { var l = gl.getAttribLocation(pr, x[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, x[1], gl.FLOAT, false, 36, x[2]); });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    var cul = culoare('--cablu-viu');
    document.addEventListener('culori', function () { cul = culoare('--cablu-viu'); porneste(); });
    var gros = 1, PCT = 80, amestec = -1, perechi = [], EROU = {y:[0,0.1352,0.2566,0.4183,0.5808,0.7425,0.8658,1],x:[[0.1724,0.1575,0.1441,0.133,0.1304,0.1261,0.1257,0.122],[0.1668,0.164,0.1615,0.1571,0.1599,0.1619,0.1642,0.1671],[0.1741,0.1739,0.1738,0.1722,0.1783,0.182,0.1877,0.1924],[0.1805,0.187,0.1929,0.2012,0.2129,0.2247,0.2333,0.2431],[0.1953,0.2042,0.2122,0.2259,0.241,0.2567,0.2674,0.2798],[0.2062,0.2168,0.2264,0.2425,0.2619,0.2794,0.2927,0.3082],[0.2144,0.2266,0.2376,0.257,0.2772,0.3002,0.3135,0.3309],[0.2402,0.2573,0.2727,0.2963,0.323,0.3506,0.3689,0.3907],[0.2725,0.2865,0.299,0.3211,0.3546,0.3839,0.4066,0.4324],[0.2979,0.3144,0.3292,0.3531,0.3946,0.4301,0.4556,0.4825],[0.322,0.3357,0.348,0.3765,0.4188,0.4627,0.4872,0.5153]]};
    /* curbă netedă prin puncte, apoi puncte la distanțe egale */
    function neted(P) { var c = []; for (var j = 0; j < P.length - 1; j++) { var A = P[Math.max(0, j - 1)], B = P[j], C = P[j + 1], D = P[Math.min(P.length - 1, j + 2)]; for (var k = 0; k < 8; k++) { var e = k / 8; c.push([0, 1].map(function (q) { return .5 * (2 * B[q] + (C[q] - A[q]) * e + (2 * A[q] - 5 * B[q] + 4 * C[q] - D[q]) * e * e + (3 * B[q] - A[q] - 3 * C[q] + D[q]) * e * e * e); })); } } c.push(P[P.length - 1]); return c; }
    function egale(c) { var d = [0], i, r = [], k = 0; for (i = 1; i < c.length; i++) d[i] = d[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]); for (i = 0; i < PCT; i++) { var s = d[d.length - 1] * i / (PCT - 1); while (k < c.length - 2 && d[k + 1] < s) k++; var t = (s - d[k]) / (d[k + 1] - d[k] || 1); r.push([c[k][0] + (c[k + 1][0] - c[k][0]) * t, c[k][1] + (c[k + 1][1] - c[k][1]) * t]); } return r; }
    var W = 0, H = 0, ox = 0, oy = 0, numar = 0, dens = 1, telefon = false, lung = 1;
    function deseneaza() {
      var z = zona.getBoundingClientRect();
      W = z.width; H = z.height; telefon = W <= 960;
      ox = W * (telefon ? .05 : .14); oy = H * (telefon ? .17 : .3);
      var V = [], I = [], sam = 7, Z = 1;
      function r01() { sam = (sam * 16807) % 2147483647; return sam / 2147483647; }
      function manunchi(p, n, pas, raza, z, s0, tarie) {
        for (var i = 0; i < n; i++) {
          linie(traseu(p, raza, (i - (n - 1) / 2) * pas), z, s0 + r01() * 70, tarie);
        }
      }
      function linie(c, z, s, tarie) {
          var sem = r01(), f = tarie * (.6 + .4 * r01()), b0 = V.length / 9;
          for (var j = 0; j < c.length; j++) {
            var e = c[Math.min(j + 1, c.length - 1)], a = c[Math.max(j - 1, 0)], tx = e[0] - a[0], ty = e[1] - a[1], l = Math.hypot(tx, ty) || 1;
            if (j) s += Math.hypot(c[j][0] - a[0], c[j][1] - a[1]) * Z;
            for (var q = -1; q < 2; q += 2) V.push(c[j][0], c[j][1], z, tx / l, ty / l, q, s, sem, f);
            if (j) { var m = b0 + j * 2; I.push(m - 2, m - 1, m, m - 1, m + 1, m); }
          }
      }
      if (plan) { ox = oy = 0; lung = plan(manunchi, z, W, H, linie); }
      else {
        /* coordonatele sunt ale imaginii 02; la 01 camera e apropiată de copexuri */
        ox = oy = 0; var cs = $('.c-casa .cadraj', zona), cx = cs.offsetLeft, cy = cs.offsetTop, cw = cs.offsetWidth, ch = cs.offsetHeight, text = $('.start-et', zona).getBoundingClientRect().top - z.top;
        var n = 9, pas = telefon ? 2.7 : 6, jum = (n - 1) / 2 * pas, yE = Math.min(cy + ch * .73, text - 12 - jum), q = (yE - cy) / ch; if (q < .66) { q = Math.min(q, .47); yE = cy + q * ch; }
        /* unde intră în casă: stâlpul de la parter; dacă titlul e mai sus, conturul de la etaj */
        var xE = cx + cw * (q > .5 ? .085 - (q - .666) * .064 : .13 - (q - .15) * .084);
        var x1 = cx + cw * (telefon ? .06 : .02), x0 = telefon ? -W * .2 : 0, l = x1 - x0, y0 = Math.min(yE - .42 * l, text - 10 - .73 * l);
        var mare = telefon ? Math.max(W * 1.2, Math.min(W * 1.5, (text - 30) / .62)) : W * .72, S = mare / l, X0 = telefon ? -W * .12 : 0, Y0 = telefon ? text - 14 - .7 * mare : Math.max(text + 120 - .786 * mare, -mare * .24);
        aproape = [S, X0 - x0 * S, Y0 - y0 * S]; lung = 0;
        /* unsprezece fire vin din stânga și intră în clădire. sus(v): înălțimea unui fir la capătul din stânga */
        function spre11(xE, yE, l, x0, sus) { var fire11 = [];
        var M = [0,0.12,0.28,0.44,0.6,0.78], TUB = [[0.1575,0.1441,0.133,0.1304,0.1261,0.1244],[0.164,0.1615,0.1571,0.1599,0.1619,0.1653],[0.1739,0.1738,0.1722,0.1783,0.182,0.1901],[0.187,0.1929,0.2012,0.2129,0.2247,0.2374],[0.2042,0.2122,0.2259,0.241,0.2567,0.2727],[0.2266,0.2376,0.257,0.2771,0.3002,0.321],[0.2573,0.2727,0.2963,0.3229,0.3506,0.378],[0.2865,0.299,0.3211,0.3545,0.3839,0.4178],[0.3357,0.348,0.3766,0.4187,0.4626,0.4983]];
        for (var i = 0; i < 11; i++) {
          var o = i * .8, o1 = Math.min(7, o | 0), P = M.map(function (m, j) { return [x0 + m * l, sus(TUB[o1][j] + (TUB[o1 + 1][j] - TUB[o1][j]) * (o - o1))]; }), c = [];
          for (var j = 0; j < P.length - 1; j++) { var A = P[Math.max(0, j - 1)], B = P[j], C = P[j + 1], D = P[Math.min(P.length - 1, j + 2)]; for (var k = 0; k < 10; k++) { var e = k / 10; c.push([0, 1].map(function (h) { return .5 * (2 * B[h] + (C[h] - A[h]) * e + (2 * A[h] - 5 * B[h] + 4 * C[h] - D[h]) * e * e + (3 * B[h] - A[h] - 3 * C[h] + D[h]) * e * e * e); })); } }
          /* la ieșirea din poză, copexul se continuă cu traseul de cupru până în casă */
          var E = P[P.length - 1], F = [xE, yE + (o - (n - 1) / 2) * pas], dir = (E[1] - P[P.length - 2][1]) / (E[0] - P[P.length - 2][0]), dx = F[0] - E[0];
          for (k = 0; k <= 24; k++) { e = k / 24; var h1 = [E[0] + dx * .45, E[1] + dx * .45 * dir], h2 = [F[0] - dx * .5, F[1]]; c.push([0, 1].map(function (h) { var r = 1 - e; return r * r * r * E[h] + 3 * r * r * e * h1[h] + 3 * r * e * e * h2[h] + e * e * e * F[h]; })); }
          fire11.push(egale(c));
        }
        return fire11; }
        function loc(s, x, y) { var f = $(s + ' .cadraj', zona); return [f.offsetLeft + f.offsetWidth * x, f.offsetTop + f.offsetHeight * y]; }
        /* la bloc și garaj evantaiul rămâne deasupra titlului */
        function evantai(p) { var yy = Math.min(p[1], text - 14 - jum), l = p[0] - Math.max(telefon ? 16 : 40, (p[0] - x0) * .1) - x0, v = Math.min(1.31 * l, (text - 18 - yy) / .18); return spre11(p[0], yy, l, x0, function (t) { return yy + (t - .3206) * v; }); }
        /* casa: stâlpul de la parter. Blocul: colțul din stânga al parterului. Garajul: primul corp vertical din linie (pe telefon, al doilea: primul nu încape) */
        var tinte = [null, spre11(xE, yE, l, x0, function (t) { return y0 + t * 1.3096 * l; }), evantai(loc('.c-bloc', .095, .8)), evantai(telefon ? loc('.c-garaj', .207, .45) : loc('.c-garaj', .1, .38))];
        /* 01: aceleași 11 copexuri ca la „Instalația completă”, pe traseele lor din poză */
        var ct = $('.foto-tuburi .cadraj', zona), pw = ct.offsetWidth, ph = ct.offsetHeight; gros = Math.max(1, pw / (W <= 700 ? 355 : 867));
        perechi = EROU.x.map(function (x, i) { var a = egale(neted(EROU.y.map(function (y, j) { return [ct.offsetLeft + x[j] * pw, ct.offsetTop + y * ph]; }))), sem = r01(), f = 1.25 * (.6 + .4 * r01()); return { t: [a, tinte[1][10 - i], tinte[2][10 - i], tinte[3][10 - i]], s: sem, f: f }; });
        lung = ph; var m = []; perechi.forEach(function (p, i) { for (var j = 1; j < PCT; j++) { var b = (i * PCT + j) * 2; m.push(b - 2, b - 1, b, b - 1, b + 1, b); } }); I = m; amestec = -1; deLa = null;
        aseaza();
      }
      if (!erou) gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW);
      numar = I.length; marime();
    }
    /* camera: 0 = copexurile (01), 1 = se vede casa (02) */
    var casa = erou && $('.c-casa', zona), aproape = [1, 0, 0], cam = 0, reluat = 0, pozaGata = false, retrage = false, camT = 9, sc = 0, scT = 0, DU = { copexuri: 2, camera: .65 };
    function vedere() { var e = cam * cam * (3 - 2 * cam), s = Math.exp(Math.log(aproape[0]) * (1 - e)), f = aproape[0] === 1 ? 1 : (aproape[0] - s) / (aproape[0] - 1); return [s, aproape[1] * (1 - f), aproape[2] * (1 - f)]; }
    function aseaza() {
      if (!erou) return; var v = vedere();
      casa.style.transform = v[0] === 1 ? '' : 'translate(' + v[1] + 'px,' + v[2] + 'px) scale(' + v[0] + ')';
    }
    /* aceleași unsprezece fire în toate imaginile: de unde sunt acum, spre locul lor din imaginea aleasă. cop: cât de mult stau pe copexurile din poză */
    var deLa = null, acumP = null, cop = 1, copDe = 1;
    function firele() {
      var e = Math.min(1, camT / (DU.camera * .9)), m = deLa ? 1 - Math.pow(1 - e, 3) : 1, v = sc === 1 ? vedere() : [1, 0, 0];
      if (m === 1 && amestec === 1 && v[0] === 1) return; amestec = m; cop = copDe + ((sc ? 0 : 1) - copDe) * m; acumP = [];
      var D = new Float32Array(perechi.length * PCT * 18), q = 0;
      perechi.forEach(function (p, i) {
        var c = p.t[sc].map(function (b, j) { var x = b[0] * v[0] + v[1], y = b[1] * v[0] + v[2], a = m < 1 && deLa[i][j]; return a ? [a[0] + (x - a[0]) * m, a[1] + (y - a[1]) * m] : [x, y]; }), s = 0; acumP.push(c);
        for (var j = 0; j < PCT; j++) {
          var n = c[Math.min(j + 1, PCT - 1)], a = c[Math.max(j - 1, 0)], tx = n[0] - a[0], ty = n[1] - a[1], l = Math.hypot(tx, ty) || 1; if (j) s += Math.hypot(c[j][0] - a[0], c[j][1] - a[1]);
          for (var w = -1; w < 2; w += 2) { D.set([c[j][0], c[j][1], 0, tx / l, ty / l, w, s, p.s, p.f], q); q += 9; }
        }
      });
      gl.bufferData(gl.ARRAY_BUFFER, D, gl.DYNAMIC_DRAW);
    }
    function marime() {
      dens = Math.min(dens0, Math.sqrt(3.2e6 / (W * H)));
      panza.width = Math.round(W * dens); panza.height = Math.round(H * dens); gl.viewport(0, 0, panza.width, panza.height);
    }
    var dens0 = Math.min(window.devicePixelRatio || 1, 2);
    var mx = -9999, my = -9999, tx = -9999, ty = -9999, inc = 0, inc2 = 0, frontal = -300, putere = 0, tinta = 0, t0 = 0, T = 0, vede = true, cadru = 0, lente = 0, gol = 0, oprit = 0;
    function cadrul(acum) {
      cadru = 0; if (!vede || document.hidden || gol || oprit) return;
      var real = Math.min(.4, (acum - t0) / 1000 || .016), dt = Math.min(.05, real); t0 = acum; T += dt;
      /* telefon sau laptop mai slab: scade claritatea, nu fluiditatea */
      lente = dt > .024 ? lente + 1 : Math.max(0, lente - .5);
      if (lente > 24 && dens0 > 1) { dens0 = Math.max(1, dens0 * .75); lente = 0; marime(); }
      if (erou) {
        /* lumina e pe copexuri din primul cadru; de când se vede poza, le parcurge cât ține cadrul lor (DURATE.copexuri) */
        if (pozaGata || sc) scT += real; putere = 1; frontal = sc === 0 && !reluat ? Math.min(lung + 300, lung * (.35 + .83 * scT / DU.copexuri)) : 6000;
        if (camT < DU.camera) { camT += real; if (retrage) { cam = Math.min(1, camT / DU.camera); aseaza(); } }
      } else if (tinta) { frontal += dt * lung * .62; putere = 1; if (frontal > 6000) frontal = 6000; } else putere += (0 - putere) * Math.min(1, dt * 7);
      mx += (tx - mx) * Math.min(1, dt * 9); my += (ty - my) * Math.min(1, dt * 9);
      var cx = tx < -999 ? 0 : tx / W - .5, cy = tx < -999 ? 0 : ty / H - .5;
      inc += (cx - inc) * Math.min(1, dt * 3); inc2 += (cy - inc2) * Math.min(1, dt * 3);
      picteaza(); cere();
    }
    function picteaza() {
      if (erou) firele();
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.R, W, H); gl.uniform2f(u.O, ox, oy); gl.uniform2f(u.M, mx, my);
      gl.uniform3f(u.U, 0, 0, telefon ? 60 : 110); gl.uniform3f(u.V, 1, 0, 0);
      gl.uniform2f(u.N, panza.height, erou ? dens : 0); /* sub logo și meniu, firele sunt mai stinse */ gl.uniform1f(u.Q, 0); gl.uniform1f(u.L, 900); gl.uniform1f(u.E, erou && cop > 0 ? lung * (W <= 700 ? 1.04 : .74) * (1 + 12 * (1 - cop)) : 0); /* capătul firelor se stinge odată cu marginea pozei */
      gl.uniform1f(u.k, erou ? 1 + (gros - 1) * cop : 1); /* grosimea luminii, în aceeași proporție cu poza ca la „Instalația completă” */ gl.uniform3f(u.C, cul[0] / 255, cul[1] / 255, cul[2] / 255); gl.uniform1f(u.F, frontal); gl.uniform1f(u.P, putere); gl.uniform1f(u.T, T);
      gl.drawElements(gl.TRIANGLES, numar, gl.UNSIGNED_SHORT, 0);
    }
    function cere() { if (!cadru && !linistit.matches) cadru = requestAnimationFrame(cadrul); }
    function porneste() { t0 = performance.now(); if (linistit.matches) picteaza(); else cere(); }
    zona.addEventListener('pointermove', function (e) {
      var z = zona.getBoundingClientRect(); tx = e.clientX - z.left; ty = e.clientY - z.top; if (mx < -999) { mx = tx; my = ty; }
    }, { passive: true });
    function pleaca() { tx = ty = mx = my = -9999; }
    zona.addEventListener('pointerleave', pleaca); zona.addEventListener('pointercancel', pleaca);
    laVedere(zona, function (da) { vede = da; if (da) porneste(); });
    document.addEventListener('visibilitychange', porneste);
    panza.addEventListener('webglcontextlost', function (e) { e.preventDefault(); gol = 1; zona.classList.add('fara-fire'); });
    var asteapta = 0, ultim = 0;
    new ResizeObserver(function () { clearTimeout(asteapta); asteapta = setTimeout(function () { var z = zona.getBoundingClientRect(), c = z.width + 'x' + z.height; if (c !== ultim) { ultim = c; deseneaza(); porneste(); } }, 60); }).observe(zona);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { deseneaza(); porneste(); });
    deseneaza(); porneste();
    return { durate: function (d) { DU = d; }, gata: function () { pozaGata = true; }, scena: function (i, miscat) { if (miscat && acumP) { deLa = acumP; copDe = cop; camT = 0; reluat = 1; } else { deLa = null; camT = 9; copDe = i ? 0 : 1; } retrage = miscat && sc === 0 && i === 1; sc = i; scT = 0; amestec = -1; cam = i && !retrage ? 1 : 0; aseaza(); if (linistit.matches) { frontal = 6000; putere = 1; } porneste(); }, opreste: function (da) { oprit = da; if (!da) porneste(); }, curent: function (da, instant) { tinta = da ? 1 : 0; if (da) { frontal = instant ? 6000 : -80; putere = 1; } porneste(); } };
  }

  /* ---------- 2. Tabloul interactiv: faza pleacă, nulul se întoarce (28.12) ---------- */
  var panou = $('.panou');
  if (panou) (function () {
    var plan = $('.plan', panou), svg = $('.fire', panou), stare = $('.stare', panou), NS = 'http://www.w3.org/2000/svg';
    var B = {}, pe = {}, fire = {}, atins = false, ales = null;
    toate('.circuit', panou).forEach(function (b) { B[b.dataset.id] = b; pe[b.dataset.id] = false; }); pe.releu = true;
    var volti = $('[data-volti]', panou), tRel = 0, defect = 0, inCurs = false;
    var OPT = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'], CONSUM = ['baie', 'dorm'].concat(OPT);
    function curge(id) { return pe.general && pe.releu && pe[id] && (OPT.indexOf(id) < 0 || pe.rccb); }
    function arata() {
      for (var id in B) { if (id === 'spd') continue; if (id === 'releu') { B.releu.classList.toggle('da', pe.general && pe.releu); B.releu.classList.toggle('cazut', !pe.releu); if (!inCurs) volti.textContent = pe.general ? '230' : '– –'; continue; } var b = B[id], v = id === 'general' ? pe.general : id === 'rccb' ? pe.general && pe.releu && pe.rccb : curge(id);
        b.classList.toggle('da', v); $('.modul', b).classList.toggle('sus', pe[id]); b.classList.toggle('ales', id === ales && pe[id]); b.setAttribute('aria-pressed', pe[id] ? 'true' : 'false');
        if (fire[id]) fire[id].setAttribute('class', v ? 'curge' : ''); b.parentNode.classList.toggle('viu', v); }
    }
    function spune(id) {
      var n = $('.nume', B[id]).textContent;
      if (id === 'general') return pe.general ? 'Generalul e pornit: tabloul are curent.' : 'Generalul e oprit: toată casa rămâne fără curent.';
      if (pe.general && !pe.releu) return n + (pe[id] ? ': pornit, dar releul ține curentul oprit până când tensiunea revine la normal.' : ': oprit. Releul ține toată casa fără curent până când tensiunea revine la normal.');
      if (id === 'rccb') return pe.rccb ? (pe.general ? 'Diferențialul e pornit: cele 8 circuite ale lui pot fi folosite.' : 'Diferențialul e pornit, dar generalul e oprit.') : (pe.general ? 'Diferențialul e oprit: cad doar cele 8 circuite ale lui. Baia și dormitoarele au protecția lor.' : 'Diferențialul e oprit. Generalul e și el oprit, deci toată casa e fără curent.');
      if (!pe[id]) return n + (pe.general ? ': circuit oprit. Restul casei nu e afectat.' : ': circuit oprit. Generalul e și el oprit, deci toată casa e fără curent.');
      if (!pe.general) return n + ': siguranța e ridicată, dar generalul e oprit.';
      if (!curge(id)) return n + ': siguranța e ridicată, dar diferențialul e oprit.';
      return '';
    }
    var tSoc = 0;
    /* releul de tensiune: tensiunea urcă sau scade, releul oprește casa, apoi o repornește singur */
    function gataReleu() { clearTimeout(tRel); inCurs = false; pe.releu = true; arata(); }
    function releul() {
      if (!pe.general) { stare.textContent = 'Generalul e oprit: releul nu are ce să supravegheze.'; return; } if (inCurs) return;
      var mare = defect++ % 2 === 0, u = 230, la = mare ? 290 : 160; inCurs = true; stare.textContent = mare ? 'Tensiunea din rețea crește…' : 'Tensiunea din rețea scade…';
      (function pas() { if (u !== la) { u += mare ? 10 : -10; volti.textContent = u; tRel = setTimeout(pas, 90); return; }
        pe.releu = false; arata(); stare.textContent = (mare ? 'Tensiune prea mare: ' : 'Tensiune prea mică: ') + 'releul a oprit curentul în toată casa, ca să protejeze aparatele.';
        tRel = setTimeout(function () { gataReleu(); stare.textContent = 'Tensiunea a revenit la normal: releul a repornit singur casa.'; }, 4500); })();
    }
    toate('.circuit', panou).forEach(function (b) { b.addEventListener('click', function (e) {
      var id = b.dataset.id; simte(8); atins = true;
      if (id === 'spd') { clearTimeout(tSoc); panou.classList.remove('soc'); void panou.offsetWidth; panou.classList.add('soc'); tSoc = setTimeout(function () { panou.classList.remove('soc'); }, 1500); stare.textContent = pe.general ? 'Descărcătorul trimite vârful de tensiune în pământ, ca să apere aparatele din casă.' : 'Generalul e oprit: descărcătorul nu e legat la rețea.'; if (!pe.general) panou.classList.remove('soc'); return; }
      if (id === 'releu') { releul(); return; }
      if (id === 'general' && inCurs) gataReleu();
      /* butonul de test (T), la RCCB, RCBO și AFDD: doar declanșează, și numai când protecția are curent */
      if (e.target.closest && e.target.closest('.proba')) { var cine = { rccb: 'diferențialul', baie: 'protecția de la baie', dorm: 'protecția de la dormitoare' }[id]; if (pe.general && pe.releu && pe[id]) { pe[id] = false; ales = id; arata(); stare.textContent = 'Ați apăsat butonul de test: ' + cine + ' a oprit curentul, exact cum trebuie.'; } else stare.textContent = 'Butonul de test funcționează doar când ' + cine + ' e pornit' + (id === 'rccb' ? '' : 'ă') + ' și are curent.'; return; }
      pe[id] = !pe[id]; ales = id; arata(); stare.textContent = spune(id);
    }); });
    /* traseele: calculate din poziția reală a siguranțelor, separat pentru ecran lat și telefon */
    function cale(q) { var d = 'M' + q[0][0] + ' ' + q[0][1]; for (var k = 1; k < q.length; k++) { var a = q[k - 1], b = q[k], c = q[k + 1]; if (!c) { d += 'L' + b[0] + ' ' + b[1]; break; }
      var l1 = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]), l2 = Math.abs(c[0] - b[0]) + Math.abs(c[1] - b[1]), r = Math.min(7, l1 / 2, l2 / 2); if (!r) continue;
      d += 'L' + (b[0] - Math.sign(b[0] - a[0]) * r) + ' ' + (b[1] - Math.sign(b[1] - a[1]) * r) + 'Q' + b[0] + ' ' + b[1] + ' ' + (b[0] + Math.sign(c[0] - b[0]) * r) + ' ' + (b[1] + Math.sign(c[1] - b[1]) * r); } return d; }
    function loc(e) { var x = 0, y = 0, o = e; while (o && o !== plan) { x += o.offsetLeft; y += o.offsetTop; o = o.offsetParent; } return { x: x, y: y, w: e.offsetWidth, h: e.offsetHeight }; }
    function trage() {
      var W = plan.offsetWidth, H = plan.offsetHeight, m = {}, id; if (!W) return;
      for (id in B) { var l = loc(B[id]); m[id] = { L: Math.round(l.x + l.w * .27) + .5, N: Math.round(l.x + l.w * .73) + .5, s: l.y, j: l.y + l.h, c: l.x + l.w / 2 }; if ($('.consum', B[id].parentNode)) { var li = loc(B[id].parentNode); m[id].i = li.y + li.h - 16; } }
      var g = m.general, ingust = m.rccb.s > g.s + 40, trep = ingust ? 9 : 12, y1L = g.j + trep, y1N = g.j + trep * 2, S = {};
      function P(id, sus) { var d = m[id]; /* intrarea: prin bara generalului */ return { L: [[g.L, 0], [g.L, y1L], [d.L, y1L], [d.L, sus ? d.j : d.s]], N: [[g.N, 0], [g.N, y1N], [d.N, y1N], [d.N, sus ? d.j : d.s]] }; }
      /* după releu: iese pe sus, spre baie, dormitoare și diferențial (pe telefon, prin dreapta, la rândul de jos) */
      var r = m.releu, tr = ingust ? 9 : 12;
      function D(id) { var d = m[id], q = { L: [[g.L, 0], [g.L, y1L], [r.L, y1L], [r.L, r.s - 14]], N: [[g.N, 0], [g.N, y1N], [r.N, y1N], [r.N, r.s - 14 - tr]] };
        if (ingust) { q.L.push([W - 10, r.s - 14], [W - 10, d.s - 9]); q.N.push([W - 3, r.s - 14 - tr], [W - 3, d.s - 18]); }
        q.L.push([d.L, ingust ? d.s - 9 : r.s - 14], [d.L, d.s]); q.N.push([d.N, ingust ? d.s - 18 : r.s - 14 - tr], [d.N, d.s]); return q; }
      function capat(q, d) { var r = 21; q.L.pop(); q.N.pop(); q.L.push([d.L, d.i], [Math.max(d.L + 2, d.c - r), d.i]); q.N.push([d.N, d.i], [Math.min(d.N - 2, d.c + r), d.i]); return q; }
      S.baie = capat(D('baie'), m.baie); S.dorm = capat(D('dorm'), m.dorm);
      var R = D('rccb'), d = m.rccb; R.L.pop(); R.N.pop();
      OPT.forEach(function (id, k) {
        var o = m[id], q = { L: R.L.slice(), N: R.N.slice() };
        if (!ingust) { q.L.push([d.L, o.s - 12], [o.L, o.s - 12]); q.N.push([d.N, o.s - 24], [o.N, o.s - 24]); }
        else if (k < 4) { q.L.push([d.L, o.s - 9], [o.L, o.s - 9]); q.N.push([d.N, o.s - 18], [o.N, o.s - 18]); }
        else { var z = m.c1; q.L.push([d.L, z.s - 9], [W - 10, z.s - 9], [W - 10, o.s - 18], [o.L, o.s - 18]); q.N.push([d.N, z.s - 18], [W - 3, z.s - 18], [W - 3, o.s - 9], [o.N, o.s - 9]); }
        q.L.push([0, 0]); q.N.push([0, 0]); S[id] = capat(q, o);
      });
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); while (svg.firstChild) svg.removeChild(svg.firstChild); fire = {};
      function el(par, c, q) { var e = document.createElementNS(NS, 'path'); e.setAttribute('class', c); e.setAttribute('d', typeof q === 'string' ? q : cale(q)); par.appendChild(e); return e; }
      var sp = P('spd', true), jos = document.createElementNS(NS, 'g'); svg.appendChild(jos);
      /* întâi toate firele (nulul, apoi faza), apoi curentul deasupra */
      el(jos, 'pam', [[m.spd.c, m.spd.s + 6], [m.spd.c, m.spd.s - 26]]); el(jos, 'pam semn', 'M' + (m.spd.c - 12) + ' ' + (m.spd.s - 27) + 'h24M' + (m.spd.c - 8) + ' ' + (m.spd.s - 32) + 'h16M' + (m.spd.c - 4) + ' ' + (m.spd.s - 37) + 'h8');
      el(jos, 'contur', sp.N); el(jos, 'nul', sp.N); var rl = P('releu', true); el(jos, 'contur', rl.N); el(jos, 'nul', rl.N); CONSUM.forEach(function (id) { el(jos, 'contur', S[id].N); el(jos, 'nul', S[id].N); });
      el(jos, 'contur', sp.L); el(jos, 'faza', sp.L); CONSUM.forEach(function (id) { el(jos, 'contur', S[id].L); }); CONSUM.forEach(function (id) { el(jos, 'faza', S[id].L); });
      CONSUM.forEach(function (id) { var G = document.createElementNS(NS, 'g'); svg.appendChild(G); el(G, 'aura al', S[id].L); el(G, 'aura an', S[id].N); el(G, 'merge ml', S[id].L); el(G, 'merge mn', S[id].N); fire[id] = G; });
      sp.L.pop(); sp.L.push([m.spd.L, m.spd.s + 40], [m.spd.c, m.spd.s + 40], [m.spd.c, m.spd.s - 27]); el(svg, 'fulger', sp.L).setAttribute('pathLength', '1');
      arata();
    }
    trage(); new ResizeObserver(trage).observe(plan); if (document.fonts && document.fonts.ready) document.fonts.ready.then(trage);
    /* la sosire: generalul, diferențialul, apoi câteva circuite, unul după altul */
    function porneste() { var L = ['general', 'rccb', 'baie', 'c5', 'c6', 'c8']; if (linistit.matches) { L.forEach(function (k) { pe[k] = true; }); arata(); return; }
      L.forEach(function (k, n) { setTimeout(function () { if (atins) return; pe[k] = true; arata(); }, 250 + n * 260); }); }
    if (linistit.matches || !('IntersectionObserver' in window)) porneste();
    else new IntersectionObserver(function (es, o) { if (es[es.length - 1].isIntersecting) { o.disconnect(); if (!atins) porneste(); } }, { rootMargin: '-35% 0px -35% 0px' }).observe(panou);
    laVedere(panou, function (da) { panou.classList.toggle('vede', da); });
  })();

  /* ---------- 3. Cererea de ofertă ---------- */
  var cfg = $('#cfg');
  if (cfg) (function () {
    var fisa = $('#fisa'), mp = $('#mp'), ales = false, vechi = {}, urgent = false, pas = 1, mesaj = '', s = null;
    var bUrgent = $('[data-urgent]', cfg), progres = toate('.cfg-progres li', cfg), pasi = toate('.pas', cfg);
    function unul(n) { var x = $('input[name="' + n + '"]:checked', cfg); return x ? x.value : ''; }
    function multe(n) { return toate('input[name="' + n + '"]:checked', cfg).map(function (x) { return x.value; }); }
    function nr(id) { return parseInt($('#' + id).value.replace(/\D/g, ''), 10) || 0; }
    function cate(n, unu, mai) { var r = n % 100; return n === 1 ? unu : n + (n && (r === 0 || r > 19) ? ' de ' : ' ') + mai; }
    /* „Altceva” bifat: apare câmpul „Ce anume?”, iar textul intră în mesaj */
    function cuAlt(l) { var a = $('#cfg-alt').value.trim(); return l.map(function (v) { return v === 'Altceva' && a ? 'Altceva (' + a + ')' : v; }); }
    function reface() {
      var loc = unul('loc'), bloc = loc.indexOf('Bloc') === 0, r = [];
      toate('[data-pentru]', cfg).forEach(function (x) { x.hidden = (x.dataset.pentru === 'bloc') !== bloc; }); var nou = loc === 'Bloc nou', oras = $('#cfg-loc').value.trim();
      toate('[data-bloc]', cfg).forEach(function (x) { x.hidden = (x.dataset.bloc === 'nou') !== nou; });
      var lista = bloc ? (nou ? 'vreau-bloc-nou' : 'vreau-bloc') : 'vreau';
      $('[data-altceva]', cfg).hidden = multe(lista).indexOf('Altceva') < 0;
      if (urgent) r.push(['Urgent', 'Am un defect și am nevoie de intervenție urgentă']);
      if (loc) r.push(['Spațiul', loc]);
      if (bloc) {
        var m = []; if (nr('scari')) m.push(cate(nr('scari'), 'o scară', 'scări')); if (nr('ap')) m.push(cate(nr('ap'), 'un apartament', 'apartamente'));
        if (nou && multe('vreau-bloc-nou').length) r.push(['Doriți', cuAlt(multe('vreau-bloc-nou')).join(', ')]);
        if (!nou && multe('vreau-bloc').length) r.push(['Vă interesează', cuAlt(multe('vreau-bloc')).join(', ')]);
        if (m.length) r.push(['Mărime', m.join(', ')]);
        if (!nou && unul('mod')) r.push(['Mod de lucru', unul('mod')]);
      } else {
        if (multe('vreau').length) r.push(['Doriți', cuAlt(multe('vreau')).join(', ')]);
        if (ales) r.push(['Suprafață', 'aproximativ ' + mp.value + ' mp']);
        if (unul('stadiu')) r.push(['Stadiu', unul('stadiu')]);
      }
      /* serviciul de pe pagina căruia a venit omul rămâne în mesaj și la bloc, chiar dacă lista blocului nu îl are (22.12) */
      if (bloc && s && SERV.indexOf(s) >= 0 && !toate('input[name="' + lista + '"]', cfg).some(function (x) { return x.value === numeIn(s, lista); })) r.push(['Serviciul', s]);
      if (oras) r.push(['Localitatea', oras]);
      var tel = $('#cfg-tel').value.trim(), suna = $('#cfg-suna').checked;
      $('#cfg-tel-fel').textContent = suna ? '(necesar, ca să vă sunăm)' : '(opțional)'; if (!suna || telBun()) eroareTel('');
      $('[data-suna-acum]', cfg).hidden = !urgent; cfg.classList.toggle('e-urgent', urgent);
      if (suna) r.push(['Contact', 'Vă rog să mă sunați' + (tel ? ' la ' + tel : '')]); else if (tel) r.push(['Telefon', tel]);
      $('#mp-val').textContent = ales ? 'aproximativ ' + mp.value + ' mp' : 'Nu am ales încă';
      mp.style.setProperty('--p', (mp.value - mp.min) / (mp.max - mp.min) * 100 + '%');
      fisa.textContent = '';
      if (!r.length) { var g = document.createElement('li'); g.className = 'gol'; g.textContent = 'Începeți cu felul spațiului.'; fisa.appendChild(g); }
      var acum = {};
      r.forEach(function (x) {
        var li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b');
        a.textContent = x[0]; b.textContent = x[1]; li.appendChild(a); li.appendChild(b); if (vechi[x[0]] !== x[1]) li.className = 'nou'; acum[x[0]] = x[1]; fisa.appendChild(li);
      });
      vechi = acum;
      var nume = { 'Vă interesează': 'Ne interesează', 'Doriți': 'Doresc' };
      /* defect (urgent sau bifat „Repararea unui defect”): îndemnul cu poza tabloului, și în mesaj (20.12) */
      var defect = urgent || multe(lista).indexOf('Repararea unui defect') >= 0 || (nou && s === 'Defecte și reparații'), ind = $('[data-defect]', cfg); if (ind) ind.hidden = !defect; var plan = $('[data-fara-defect]', cfg); if (plan) plan.hidden = defect;
      var t = [urgent ? 'Bună ziua! Am un defect la instalația electrică și am nevoie de ajutor urgent.' : 'Bună ziua! Doresc o ofertă pentru o lucrare electrică.'].concat(r.length ? [''] : [], r.filter(function (x) { return x[0] !== 'Urgent'; }).map(function (x) { return (nume[x[0]] || x[0]) + ': ' + x[1]; }), defect ? ['', 'Vă trimit și o fotografie cu tabloul general și cu siguranțele sărite.'] : []).join('\n');
      mesaj = t;
      $('#cfg-wa').href = 'https://wa.me/40757921612?text=' + encodeURIComponent(t);
      $('#cfg-mail').href = 'mailto:office@smartelectroconect.ro?subject=' + encodeURIComponent(urgent ? 'Defect – urgent' : 'Cerere de ofertă') + '&body=' + encodeURIComponent(t.replace(/\n/g, '\r\n'));
    }
    function telBun() { var t = $('#cfg-tel').value.replace(/\D/g, '').replace(/^00/, ''), n = t.length; return /^40/.test(t) ? n === 11 : /^0/.test(t) ? n === 10 : n >= 9; }
    function eroareTel(t) { $('#cfg-tel-er').textContent = t; if (t) $('#cfg-tel').setAttribute('aria-invalid', 'true'); else $('#cfg-tel').removeAttribute('aria-invalid'); }
    ['#cfg-wa', '#cfg-mail'].forEach(function (id) {
      $(id).addEventListener('click', function (e) {
        if ($('#cfg-suna').checked && !telBun()) { e.preventDefault(); eroareTel($('#cfg-tel').value.trim() ? 'Numărul pare incomplet. Verificați-l.' : 'Scrieți numărul la care vă sunăm.'); $('#cfg-tel').focus(); return; }
        if (id === '#cfg-mail') { $('[data-mail-ajutor]', cfg).hidden = false; $('[data-stare]', cfg).textContent = 'Puteți copia mesajul.'; }
      });
    });
    /* e-mailul se deschide doar dacă există un program de e-mail; altfel, mesajul se poate copia */
    $('[data-copiaza]', cfg).addEventListener('click', function () {
      var b = this; function gata(da) { b.textContent = $('[data-stare]', cfg).textContent = da ? 'Mesaj copiat' : 'Nu s-a putut copia. Scrieți-ne pe WhatsApp.'; setTimeout(function () { b.textContent = 'Copiați mesajul'; }, 3000); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(mesaj).then(function () { gata(true); }, function () { gata(false); }); else gata(false);
    });
    /* cei trei pași: unul singur se vede; progresul arată unde sunteți */
    function mergi(n, focus) {
      pas = Math.max(1, Math.min(3, n)); cfg.dataset.pas = pas;
      pasi.forEach(function (p) { p.hidden = +p.dataset.p !== pas; });
      progres.forEach(function (li, i) { li.classList.toggle('acum', i + 1 === pas); li.classList.toggle('gata', i + 1 < pas); if (i + 1 === pas) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
      if (focus) { var h = $('.pas[data-p="' + pas + '"] .pas-titlu', cfg); var top = cfg.getBoundingClientRect().top; if (top < 70 || top > innerHeight * .6) cfg.scrollIntoView({ behavior: linistit.matches ? 'auto' : 'smooth', block: 'start' }); h.focus({ preventScroll: true }); }
    }
    cfg.addEventListener('click', function (e) {
      var b = e.target.closest('[data-merg]'); if (b) { simte(6); mergi(pas + Number(b.dataset.merg), true); return; }
      if (e.target.closest('[data-urgent]')) {
        urgent = !urgent; bUrgent.setAttribute('aria-pressed', urgent);
        toate('input[value="Repararea unui defect"]', cfg).forEach(function (x) { x.checked = urgent || s === 'Defecte și reparații'; });
        simte(8); reface(); if (urgent) mergi(3, true);
      }
    });
    mp.addEventListener('input', function () { ales = true; reface(); });
    /* o atingere fără mișcare înseamnă tot o alegere */
    mp.addEventListener('pointerup', function () { if (!ales) { ales = true; reface(); } });
    cfg.addEventListener('change', function (e) { if (e.target !== mp) { simte(6); reface(); } });
    cfg.addEventListener('input', function (e) { if (/^cfg-(loc|tel|alt)$/.test(e.target.id)) reface(); if (e.target.inputMode === 'numeric') { e.target.value = e.target.value.replace(/\D/g, ''); reface(); } });
    cfg.addEventListener('submit', function (e) { e.preventDefault(); });
    toate('[data-pas]', cfg).forEach(function (b) {
      b.addEventListener('click', function () { var i = b.parentNode.querySelector('input'), n = Math.max(0, (parseInt(i.value, 10) || 0) + Number(b.dataset.pas)); i.value = n || ''; simte(6); reface(); });
    });
    /* venit de pe pagina unui serviciu sau de la mentenanță: serviciul e deja bifat */
    var HARTA = { 'Instalația completă': 'Instalație completă', 'Tablouri electrice': 'Tablou electric', 'Defecte și reparații': 'Repararea unui defect' };
    var LA_BLOC = { 'Încărcare mașină electrică': 'Stații de încărcare', 'Curenți slabi': 'Interfonie și camere video', 'Tablouri electrice': 'Tabloul general și coloanele' };
    var SERV = ['Instalația completă', 'Tablouri electrice', 'Defecte și reparații', 'Încărcare mașină electrică', 'Curenți slabi', 'Casă inteligentă', 'Sisteme de degivrare', 'Soluții de iluminat'];
    function numeIn(x, lista) { return lista === 'vreau' ? (HARTA[x] || x) : (LA_BLOC[x] || HARTA[x] || x); }
    try { s = new URLSearchParams(location.search).get('serviciu'); } catch (e) {}
    function dinLink() {
      if (location.hash === '#bloc') { var x = $('input[name="loc"][value="Bloc existent sau asociație"]', cfg); if (x) x.checked = true; }
      if (s) ['vreau', 'vreau-bloc', 'vreau-bloc-nou'].forEach(function (l) { toate('input[name="' + l + '"]', cfg).forEach(function (x) { if (x.value === numeIn(s, l)) x.checked = true; }); });
      reface();
    }
    dinLink(); window.addEventListener('hashchange', dinLink);
    window.addEventListener('pageshow', reface); mergi(1); reface();
  })();

  /* ---------- Poze: se apropie și luminile se aprind singure, pe rând, când poza e pe jumătate pe ecran ---------- */
  /* 20.12: lumina pornește abia când TOATE straturile pozei sunt încărcate și decodate (pe telefon, cu rețea lentă, straturile „lazy” nu erau gata
     și tranziția trecea degeaba). Straturile se cer din timp, de la ~1500px. Dacă pagina revine cu „înapoi” și poza nu e pe ecran, se stinge
     la loc și se aprinde iar când ajungeți la ea. */
  toate('[data-foto]').forEach(function (f) {
    if (f.closest('.cadre-start') || f.closest('.previz')) return;
    if (linistit.matches || !('IntersectionObserver' in window) || !window.Promise) { f.classList.add('aprinse'); return; }
    if (f.dataset.led) bandaLed(f);
    f.classList.add('asteapta');
    var gata = null, aprinsa = false, cere = false;
    function pregateste() { if (!gata) gata = pregatite(f, 4500); return gata; }
    function aprinde() { if (aprinsa || cere) return; cere = true; pregateste().then(function () { cere = false; if (aprinsa) return; aprinsa = true; requestAnimationFrame(function () { f.classList.remove('asteapta'); f.classList.add('aprinse'); if (f.porneste) f.porneste(); }); }); }
    function test(r, h) {
      var v = vazut(r, h);
      if (r.width > 0 && r.top < h + 1500 && r.bottom > -1500) pregateste();
      if (v > 0) f.classList.remove('asteapta');
      if (r.width > 0 && (v > r.height * .45 || v > h * .5)) aprinde();
    }
    new IntersectionObserver(function (es) { var e = es[es.length - 1]; test(e.boundingClientRect, innerHeight); }, { threshold: [0, .15, .3, .46, .6, .8], rootMargin: '1500px 0px 1500px 0px' }).observe(f);
    new IntersectionObserver(function (es) { var e = es[es.length - 1]; test(e.boundingClientRect, innerHeight); }, { threshold: [0, .15, .3, .46, .6, .8] }).observe(f);
    pazeste(f, test);
    /* revenire cu „înapoi” (bfcache): ce nu e pe ecran se stinge, ca să se aprindă din nou la vedere */
    window.addEventListener('pageshow', function (e) {
      if (!e.persisted || f.dataset.led) return; var r = f.getBoundingClientRect();
      if (vazut(r, innerHeight) === 0) { aprinsa = false; f.classList.remove('aprinse'); f.classList.add('asteapta'); }
      cerePaza();
    });
  });

  /* Banda LED: lumina merge pe bandă de la un capăt la altul, apoi se aprind spoturile. Se vede poza adevărată, descoperită de-a lungul benzii; la final rămâne poza întreagă. */
  function bandaLed(f) {
    var D = JSON.parse(f.dataset.led), cadraj = $('.cadraj', f), poza = new Image(), gata = null;
    f.classList.add('led');
    f.porneste = function () { if (gata) return; gata = 1; poza.onload = merge; poza.onerror = function () { f.classList.add('intreaga'); }; poza.src = getComputedStyle($('.baza', f)).backgroundImage.replace(/^url\(["']?|["']?\)$/g, ''); };
    function merge() {
      var W = Math.min(poza.naturalWidth, Math.round(cadraj.clientWidth * Math.min(2, devicePixelRatio || 1))), H = Math.round(W * poza.naturalHeight / poza.naturalWidth), k = 420 / D.l;
      var c = document.createElement('canvas'), m = document.createElement('canvas'), x = c.getContext('2d'), y = m.getContext('2d'), L = [0], t0 = 0, i;
      if (!x || !y) { f.classList.add('intreaga'); return; }
      c.width = W; c.height = H; m.width = 420; m.height = Math.round(420 * H / W); cadraj.appendChild(c);
      for (i = 1; i < D.t.length; i++) L.push(L[i - 1] + Math.hypot(D.t[i][0] - D.t[i - 1][0], D.t[i][1] - D.t[i - 1][1]));
      function pas(t) {
        if (!t0) t0 = t; var s = (t - t0) / 1000, p = Math.min(1, s / 2.8), d = (p * p * (3 - 2 * p) * .45 + p * .55) * L[L.length - 1], rest = Math.max(0, Math.min(1, (s - 3) / 1.1)), j;
        y.globalCompositeOperation = 'source-over'; y.clearRect(0, 0, m.width, m.height); y.lineJoin = y.lineCap = 'round';
        y.beginPath(); y.moveTo(D.t[0][0] * k, D.t[0][1] * k);
        for (j = 1; j < L.length && L[j - 1] < d; j++) { var q = Math.min(1, (d - L[j - 1]) / (L[j] - L[j - 1])); y.lineTo((D.t[j - 1][0] + (D.t[j][0] - D.t[j - 1][0]) * q) * k, (D.t[j - 1][1] + (D.t[j][1] - D.t[j - 1][1]) * q) * k); }
        for (j = 0; j < 14; j++) { y.lineWidth = 3 + 48 * Math.pow(1 - j / 13, 1.5); y.strokeStyle = 'rgba(0,0,0,' + (.06 + .012 * j) + ')'; y.stroke(); }
        y.lineWidth = 4; y.strokeStyle = '#000'; y.stroke();
        if (rest) { y.fillStyle = 'rgba(0,0,0,' + rest * rest * (3 - 2 * rest) + ')'; y.fillRect(0, 0, m.width, m.height); }
        D.s.forEach(function (o, n) {
          var a = 1 - Math.max(0, Math.min(1, (s - 2.9 - n * .14) / .22)); if (!a) return;
          var g = y.createRadialGradient(o[0] * k, o[1] * k, o[2] * k * .6, o[0] * k, o[1] * k, o[2] * k * 1.25);
          g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); y.globalCompositeOperation = 'destination-out'; y.fillStyle = g; y.fillRect(0, 0, m.width, m.height);
        });
        x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.imageSmoothingQuality = 'high'; x.drawImage(m, 0, 0, W, H); x.globalCompositeOperation = 'source-in'; x.drawImage(poza, 0, 0, W, H);
        if (s < 4.15) requestAnimationFrame(pas); else { f.classList.add('intreaga'); setTimeout(function () { c.remove(); }, 500); }
      }
      requestAnimationFrame(pas);
    }
  }


  /* ---------- Lumina caldă: urmărește lin mouse-ul sau degetul peste poze ---------- */
  if (!linistit.matches) (function () {
    var atinge = !window.matchMedia('(hover:hover)').matches;
    function bec(zona, gazda, d, singur) {
      var b = document.createElement('i'), x = 0, y = 0, X = 0, Y = 0, da = false, cadru = 0, t0 = 0, W = 1, H = 1, ceas = 0, vede = !singur, liber = !!singur, T = 0;
      b.className = 'bec'; b.style.setProperty('--d', d + 'px'); gazda.appendChild(b);
      function pas(t) {
        cadru = 0; if (!vede || document.hidden) return; var dt = Math.min(.05, (t - t0) / 1000 || .016); t0 = t; T += dt;
        /* pe telefon, până la prima atingere, lumina se plimbă încet singură */
        if (liber) { X = W * (.5 + .36 * Math.sin(T * .5)); Y = H * (.3 + .14 * Math.sin(T * .8 + 1)); }
        var k = 1 - Math.exp(-dt * 7); x += (X - x) * k; y += (Y - y) * k;
        b.style.transform = 'translate3d(' + (x - d / 2).toFixed(1) + 'px,' + (y - d / 2).toFixed(1) + 'px,0)';
        if (liber || (da && Math.abs(X - x) + Math.abs(Y - y) > .4)) cere();
      }
      function cere() { if (!cadru) cadru = requestAnimationFrame(pas); }
      function pune(e) {
        var r = gazda.getBoundingClientRect(); W = r.width; H = r.height; X = e.clientX - r.left; Y = e.clientY - r.top;
        if (!da && !liber) { x = X; y = Y; } da = true; liber = false; vede = true; b.classList.add('da'); t0 = performance.now(); cere();
        if (e.pointerType !== 'mouse') { clearTimeout(ceas); ceas = setTimeout(stinge, 1600); }
      }
      function stinge() { da = false; if (singur) { liber = true; cere(); } else b.classList.remove('da'); }
      zona.addEventListener('pointerdown', pune, { passive: true }); zona.addEventListener('pointermove', pune, { passive: true });
      zona.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') stinge(); });
      if (singur) { b.classList.add('da'); laVedere(zona, function (v) { vede = v; if (v) { var r = gazda.getBoundingClientRect(); W = r.width; H = r.height; t0 = performance.now(); cere(); } }); document.addEventListener('visibilitychange', cere); }
    }
    if (start && !start.classList.contains('lux')) bec(start, $('.cadre-start', start), innerWidth < 700 ? 420 : 720, atinge);
    toate('[data-foto]').forEach(function (f) { if (!f.closest('.cadre-start') && !f.closest('.previz')) bec(f.closest('.prag') || f, f, f.closest('.galerie') ? 360 : innerWidth < 700 ? 340 : 560); });
    if ($('.previz')) bec($('.previz'), $('.previz'), 340);
  })();

  /* ---------- Banda ---------- */
  var banda = $('.banda');
  if (banda) (function () {
    var b = $('.pauza', banda), ceas = 0;
    b.addEventListener('click', function () { var o = banda.classList.toggle('oprita'); b.setAttribute('aria-pressed', String(o)); b.setAttribute('aria-label', o ? 'Pornește banda' : 'Oprește banda'); if (!o) b.blur(); });
    banda.addEventListener('touchstart', function () { banda.classList.add('tinuta'); clearTimeout(ceas); ceas = setTimeout(function () { banda.classList.remove('tinuta'); }, 4000); }, { passive: true });
  })();

  /* ---------- Ancore vechi de pe Acasă (secțiuni mutate pe 18.12) ---------- */
  if (document.body.classList.contains('acasa')) (function () {
    var D = { '#despre': 'despre.html', '#casa-inteligenta': 'casa-inteligenta.html', '#casa': 'casa-inteligenta.html', '#intrebari': 'contact.html#intrebari', '#unde': 'contact.html', '#standarde': '#cum-lucram', '#tablou': 'tablouri-electrice.html#tablou' };
    function du() { var d = D[location.hash]; if (d) { if (d.charAt(0) === '#') { history.replaceState(null, '', d); var e = $(d); if (e) e.scrollIntoView(); } else location.replace(d); } }
    du(); addEventListener('hashchange', du);
  })();

  /* ---------- Panoul „Cere ofertă” ---------- */
  var cere = $('#cere');
  if (cere && cere.showModal) (function () {
    var din = null, spre = null;
    function aseaza() {
      if (!din || innerWidth <= 700) { cere.style.left = cere.style.top = ''; return; }
      var r = din.getBoundingClientRect(), w = cere.offsetWidth, h = cere.offsetHeight, jos = r.bottom + 12;
      var y = jos + h <= innerHeight - 12 ? jos : r.top - 12 - h;
      cere.style.left = Math.max(16, Math.min(r.left + r.width / 2 > innerWidth / 2 ? r.right - w : r.left, document.documentElement.clientWidth - w - 16)) + 'px';
      cere.style.top = Math.max(12, Math.min(y, innerHeight - h - 12)) + 'px';
    }
    toate('[data-cere]').forEach(function (b) { b.setAttribute('aria-haspopup', 'dialog'); });
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-cere]'); if (!b || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault(); e.stopPropagation(); din = b; $('.cere-formular', cere).setAttribute('href', b.getAttribute('href')); simte(8);
      /* de pe pagina unui serviciu, mesajul pe WhatsApp și subiectul e-mailului spun deja serviciul */
      var s = b.getAttribute('data-serviciu'), wa = $('a[href^="https://wa.me"]', cere), em = $('a[href^="mailto:"]', cere);
      wa.href = 'https://wa.me/40757921612' + (s ? '?text=' + encodeURIComponent('Bună ziua! Doresc o ofertă pentru: ' + s + '.') : '');
      em.href = 'mailto:office@smartelectroconect.ro?subject=' + encodeURIComponent('Cerere de ofertă' + (s ? ': ' + s : ''));
      cere.showModal(); aseaza(); $('a', cere).focus({ preventScroll: true });
    }, true);
    cere.addEventListener('click', function (e) { var l = e.target.closest('.cere-formular');
      if (l && l.pathname === location.pathname) { spre = $(l.hash); if (spre && spre.hidden) spre = $('#gata'); }
      if (e.target === cere || l || e.target.closest('button')) cere.close();
    });
    /* la închidere, focusul revine pe butonul apăsat. Dacă ați ales formularul, merge la formular; dacă butonul nu se mai vede (bara de jos se ascunde lângă formular), la butonul de meniu */
    cere.addEventListener('close', function () {
      var b = din, f = spre; din = spre = null;
      if (f) { if (!f.hasAttribute('tabindex')) f.tabIndex = -1; f.focus({ preventScroll: true }); return; }
      if (!b) return; b.focus({ preventScroll: true });
      setTimeout(function () { if (cere.open || document.activeElement !== document.body) return; b.focus({ preventScroll: true }); if (document.activeElement === document.body) { var m = $('.meniu-buton'); if (m) m.focus({ preventScroll: true }); } }, 350);
    });
    addEventListener('resize', aseaza); addEventListener('scroll', aseaza, { passive: true });
  })();

  /* ---------- Lista de servicii, cu previzualizare vie ---------- */
  var previz = $('.previz');
  if (previz) (function () {
    var trasee, rand = toate('.lista a'), c = $('canvas', previz), x = c.getContext('2d'), W = 0, H = 0, T = 0, t0 = 0, de = 0, acum = -1, vede = false, cadru = 0, desen = null, cv, vi, pornita = !!linistit.matches;
    function culori() { cv = culoare('--cablu-viu').join(','); vi = culoare('--curent').join(','); }
    culori(); document.addEventListener('culori', function () { culori(); cere(); });
    function drum(p, r) { x.beginPath(); x.moveTo(p[0][0], p[0][1]); for (var i = 1; i < p.length - 1; i++) x.arcTo(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r); x.lineTo(p[p.length - 1][0], p[p.length - 1][1]); }
    /* un cablu: traseul stins, partea alimentată (0..1) și impulsul care trece */
    function cablu(p, r, plin, faza, gros) {
      var L = 0; for (var i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      x.lineWidth = gros || 1.5; x.setLineDash([]); drum(p, r); x.strokeStyle = 'rgba(150,196,236,.2)'; x.stroke();
      if (plin > 0) { x.setLineDash([L * Math.min(1, plin), L * 2]); x.lineDashOffset = 0; x.strokeStyle = 'rgba(' + cv + ',.95)'; x.stroke(); x.lineWidth = 8; x.strokeStyle = 'rgba(' + cv + ',.13)'; x.stroke(); }
      if (plin >= 1) { x.lineWidth = 2.6; x.setLineDash([26, L * 1.15]); x.lineDashOffset = -((T * 190 + faza * L) % (L * 1.15 + 26)); x.strokeStyle = 'rgb(' + vi + ')'; x.stroke(); }
      x.setLineDash([]);
    }
    function nod(X, Y, da, m) { x.save(); x.translate(X, Y); x.rotate(Math.PI / 4); m = m || 4.5; if (da) { x.shadowColor = '#FFB566'; x.shadowBlur = 16; x.fillStyle = 'rgb(' + vi + ')'; } else x.fillStyle = '#23405e'; x.fillRect(-m, -m, m * 2, m * 2); x.restore(); }
    function lin(a, b, t) { return Math.max(0, Math.min(1, (t - a) / (b - a))); }
    var SCENE = {}; /* toate serviciile au acum imagine */
    function cadrul(t) {
      cadru = 0; if (!vede || document.hidden || !desen) return;
      var dt = Math.min(.05, (t - t0) / 1000 || .016); t0 = t; T += dt; x.clearRect(0, 0, W, H); x.lineCap = 'butt'; desen(T - de, dt); if (!linistit.matches) cere();
    }
    function cere() { if (!cadru) { if (linistit.matches) { T = de + 3.4; } cadru = requestAnimationFrame(cadrul); } }
    function alege(i) {
      if (i === acum) return; acum = i; rand.forEach(function (a, k) { a.classList.toggle('activ', k === i); });
      var v = rand[i].dataset.previz.split(':'), f = v[0] === 'foto' ? v[1] : '';
      previz.classList.toggle('cu-foto', !!f);
      toate('.foto', previz).forEach(function (e) { var da = e.classList.contains('p-' + f); e.classList.toggle('vazuta', da); e.classList.remove('aprinse'); });
      if (trasee) trasee.opreste(1);
      /* 20.12: lumina și curentul pornesc abia după ce poza e încărcată și decodată și numai cu previzualizarea pe ecran */
      if (f && pornita) { var e = $('.p-' + f, previz); previz.classList.add('aproape'); pregatite(e, 4000).then(function () { if (acum !== i || !e.classList.contains('vazuta')) return; requestAnimationFrame(function () { if (acum !== i) return; e.classList.add('aprinse'); if (f === 'trasee') curentPrinTrasee(); }); }); }
      $('.et span', previz).textContent = $('strong', rand[i]).textContent;
      desen = f ? null : SCENE[v[0]]; de = T; cere();
    }
    /* copexurile din „Instalația completă”: dacă telefonul a pierdut desenul (WebGL), se face din nou, pe o pânză nouă */
    function curentPrinTrasee() {
      var pt = $('.p-trasee', previz);
      if (trasee && pt.classList.contains('fara-fire')) { toate('canvas.fire-poza', pt).forEach(function (c) { c.remove(); }); pt.classList.remove('fara-fire'); trasee = undefined; }
      if (trasee === undefined) trasee = copexuri(pt);
      if (trasee) { trasee.opreste(0); trasee.curent(true, linistit.matches); }
    }
    rand.forEach(function (a, i) { a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') alege(i); }); a.addEventListener('focus', function () { alege(i); }); });
    /* pe atingere, rândul activ e cel din mijlocul ecranului */
    var lent = 0;
    if (!window.matchMedia('(hover:hover)').matches) window.addEventListener('scroll', function () {
      if (lent) return; lent = requestAnimationFrame(function () { lent = 0; if (!vede) return; var p = previz.getBoundingClientRect(), mij = Math.max(innerHeight * .5, p.bottom + 70), bun = 0, d = 1e9; rand.forEach(function (a, i) { var r = a.getBoundingClientRect(), q = Math.abs((r.top + r.bottom) / 2 - mij); if (q < d) { d = q; bun = i; } }); alege(bun); });
    }, { passive: true });
    new ResizeObserver(function () { var r = previz.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2); W = r.width; H = r.height; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); cere(); }).observe(previz);
    laVedere(previz, function (da) { vede = da; if (da) { t0 = performance.now(); cere(); } });
    alege(0);
    /* siguranțele se aprind pe rând abia când ajungeți la ele */
    /* 20.12: previzualizarea e lipită (sticky) pe telefon, iar pe iPhone observatorul nu o anunța mereu: pornirea se verifică și după poziția reală.
       „pornita”: a fost pe ecran; la revenirea cu „înapoi”, dacă nu e pe ecran, se stinge și pornește din nou când ajungeți la ea. */
    if (!linistit.matches) {
      toate('.aprinse', previz).forEach(function (e) { e.classList.remove('aprinse'); });
      function porneste() { if (pornita) return; pornita = true; vede = true; t0 = performance.now(); var i = acum < 0 ? 0 : acum; acum = -1; alege(i); }
      function test(r, h) { var v = vazut(r, h); if (r.width > 0 && r.height > 0 && (v > r.height * .5 || v > h * .3)) porneste(); }
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { test(es[es.length - 1].boundingClientRect, innerHeight); }, { threshold: [0, .3, .55, .8, 1] }).observe(previz);
      pazeste(previz, test);
      window.addEventListener('pageshow', function (e) {
        if (!e.persisted) return;
        if (vazut(previz.getBoundingClientRect(), innerHeight) === 0) { pornita = false; toate('.aprinse', previz).forEach(function (x) { x.classList.remove('aprinse'); }); if (trasee) trasee.opreste(1); }
        else { var i = acum; acum = -1; alege(i < 0 ? 0 : i); }
        cerePaza();
      });
    }
  })();

  /* ---------- Lucruri discrete ---------- */
  var progres = $('.progres'), sus = $('.varf'), antet = $('.antet'), astept = 0;
  /* banda: cât e prima imagine pe ecran stă la locul ei; după aceea, lipită sub antet */
  var fir = $('.banda'), loc = $('.banda-loc');
  /* banda nu se mai lipește sub antet (18.12): cu taburile sus ar fi două rânduri lipite pe telefon */
  function lipeste() { return;
    if (!fir) return; var da = scrollY > 40 && loc.getBoundingClientRect().top <= (innerWidth > 960 ? 76 : 64);
    if (da === fir.classList.contains('lipita')) return; loc.style.height = da ? fir.offsetHeight + 'px' : ''; fir.classList.toggle('lipita', da);
  }
  function derulat() { astept = 0; lipeste(); var m = document.documentElement.scrollHeight - innerHeight; if (progres) progres.style.setProperty('--p', m > 0 ? Math.min(1, scrollY / m) : 0); if (sus) sus.classList.toggle('vazut', scrollY > innerHeight); }
  /* antetul devine opac pe loc, la primii pixeli, ca titlul să nu se vadă niciodată sub logo */
  function opac() { antet.classList.toggle('plin', scrollY > 8); lipeste(); }
  addEventListener('scroll', opac, { passive: true }); opac();
  window.addEventListener('scroll', function () { if (!astept) astept = requestAnimationFrame(derulat); }, { passive: true }); derulat();
  if (sus) sus.addEventListener('click', function () { window.scrollTo({ top: 0 }); $('.logo').focus({ preventScroll: true }); });

  /* Pașii: pe ecran lat stau pe un rând, iar lumina trece de la unul la altul pe măsură ce derulați */
  var ps = $('.pasi');
  if (ps) (function () {
    var ol = $('ol', ps), li = toate('li', ol), lat = window.matchMedia('(min-width:961px)'), da = false, cere = 0, ult = [];
    function masoara() { da = lat.matches; ps.classList.toggle('orizontal', da); if (da) muta(); }
    function muta() {
      cere = 0; var p = linistit.matches ? 1 : Math.max(0, Math.min(1, (innerHeight * .86 - ol.getBoundingClientRect().top) / (innerHeight * .46)));
      li.forEach(function (l, i) { var u = Math.max(0, Math.min(1, .2 + p * (li.length - .2) - i)); if (u !== ult[i]) { ult[i] = u; l.style.setProperty('--u', u); l.classList.toggle('atins', u > 0); } });
    }
    window.addEventListener('scroll', function () { if (da && !cere) cere = requestAnimationFrame(muta); }, { passive: true });
    window.addEventListener('resize', masoara); if (document.fonts && document.fonts.ready) document.fonts.ready.then(masoara); masoara();
  })();

  /* Galeria: filtre și poza mare */
  var gal = $('.galerie');
  if (gal) (function () {
    var tot = toate('li', gal), d = $('.marire'), im = $('img', d), nr = $('p', d), acum = 0;
    function vazute() { return tot.filter(function (l) { return !l.hidden; }); }
    function arata(i) { var v = vazute(); acum = (i + v.length) % v.length; im.src = $('a', v[acum]).href; im.alt = $('a', v[acum]).getAttribute('aria-label').replace('. Deschide poza', ''); nr.textContent = (acum + 1) + ' / ' + v.length; }
    if (!d.showModal) return;
    gal.addEventListener('click', function (e) { var a = e.target.closest('a'); if (!a) return; e.preventDefault(); arata(vazute().indexOf(a.parentNode)); d.showModal(); });
    d.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && b.dataset.fa !== '0') arata(acum + Number(b.dataset.fa)); else if (b || e.target === d) d.close(); });
    d.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') arata(acum + 1); if (e.key === 'ArrowLeft') arata(acum - 1); });
  })();

  /* „Unde lucrăm”: copexurile leagă rândurile; curentul pleacă singur când ajungeți la ele */
  var cui = $('.cui');
  if (cui) (function () {
    var sc = null, li = toate('li', cui), ul = $('ul', cui); cui.classList.add('cu-fire');
    try {
      sc = fire($('.fire-cui', cui), cui, function (m, z, W) {
        var u = ul.getBoundingClientRect(), loc = parseFloat(getComputedStyle(ul).paddingLeft), n = li.length, tel = W <= 960, pas = tel ? 4.5 : 7, x0 = u.left - z.left + loc * (tel ? .18 : .3), sus = u.top - z.top, lung = 0;
        li.forEach(function (l, i) {
          var y = Math.round(l.getBoundingClientRect().bottom - z.top), x = x0 + (n - 1 - i) * pas, r = (tel ? 14 : 24) + (n - 1 - i) * 0;
          var p = tel ? [[-30, sus - 6 + i * pas], [x, sus - 6 + i * pas], [x, y], [W + 30, y]] : [[x, -30], [x, y], [W + 30, y]];
          m(p, 1, 0, r, 0, 0, 1.5); lung = Math.max(lung, y + W * .6);
        });
        return lung;
      });
    } catch (e) { sc = null; }
    if (!sc) { cui.classList.remove('cu-fire'); return; }
    if (linistit.matches || !('IntersectionObserver' in window)) { sc.curent(true, true); return; }
    new IntersectionObserver(function (es, o) { if (es[es.length - 1].isIntersecting) { o.disconnect(); sc.curent(true); } }, { rootMargin: '0px 0px -38% 0px' }).observe(ul);
  })();

  /* „Instalația completă”: curentul curge prin copexurile din poză, pe traseele lor reale */
  function copexuri(foto) {
    var Y = [0,0.1406,0.3277,0.5159,0.703,0.8457,1], X = [[0.1575,0.1441,0.133,0.1304,0.1261,0.1257,0.122],[0.164,0.1615,0.1571,0.1599,0.1619,0.1642,0.167],[0.1739,0.1738,0.1722,0.1783,0.182,0.1877,0.1924],[0.187,0.1929,0.2012,0.2129,0.2247,0.2333,0.243],[0.2042,0.2122,0.2259,0.241,0.2567,0.2674,0.2798],[0.2168,0.2264,0.2425,0.2619,0.2794,0.2927,0.3081],[0.2266,0.2376,0.257,0.2772,0.3002,0.3135,0.3308],[0.2573,0.2727,0.2963,0.323,0.3506,0.3689,0.3905],[0.2865,0.299,0.3211,0.3546,0.3839,0.4066,0.4322],[0.3144,0.3292,0.3531,0.3946,0.4301,0.4556,0.4823],[0.3357,0.348,0.3765,0.4188,0.4627,0.4872,0.515]], panza = document.createElement('canvas'), sc = null, cadraj = $('.cadraj', foto);
    panza.className = 'fire-poza'; foto.appendChild(panza);
    try {
      sc = fire(panza, foto, function (m, z, W, H, linie) {
        var r = cadraj.getBoundingClientRect(), w = cadraj.offsetWidth, h = cadraj.offsetHeight, s = r.width / w, a = r.left - z.left, b = r.top - z.top;
        /* poza încă se apropie (scale): traseele se pun pe locul ei final */
        if (Math.abs(s - 1) > .002) { var cx = cadraj.offsetLeft + w / 2, cy = cadraj.offsetTop + h / 2; a = cx + (a + r.width / 2 - cx) / s - w / 2; b = cy + (b + r.height / 2 - cy) / s - h / 2; } else { w = r.width; h = r.height; }
        X.forEach(function (x) {
          var P = Y.map(function (y, j) { return [a + x[j] * w, b + y * h]; }), c = [];
          for (var j = 0; j < P.length - 1; j++) { var A = P[Math.max(0, j - 1)], B = P[j], C = P[j + 1], D = P[Math.min(P.length - 1, j + 2)]; for (var k = 0; k < 8; k++) { var e = k / 8; c.push([0, 1].map(function (q) { return .5 * (2 * B[q] + (C[q] - A[q]) * e + (2 * A[q] - 5 * B[q] + 4 * C[q] - D[q]) * e * e + (3 * B[q] - A[q] - 3 * C[q] + D[q]) * e * e * e); })); } }
          c.push(P[P.length - 1]); linie(c, 0, 0, 1.25);
        });
        return Math.max(260, h);
      });
    } catch (e) { sc = null; }
    if (!sc) panza.remove();
    return sc;
  }
  toate('.fila .f-trasee,.capitol .f-trasee').forEach(function (f) {
    if (!('IntersectionObserver' in window)) return; var sc = null;
    new IntersectionObserver(function (es) { var e = es[es.length - 1]; if (e.intersectionRatio < .4) return; if (!sc) { sc = copexuri(f); if (sc) sc.curent(true, linistit.matches); } }, { threshold: [0, .42, .7] }).observe(f);
  });

  /* Standarde: rândurile se aprind cald, pe rând, la derulare */
  if (!linistit.matches && 'IntersectionObserver' in window) toate('.standarde h2 span').forEach(function (s, i) {
    s.classList.add('stinsa'); new IntersectionObserver(function (es) { var e = es[es.length - 1]; if (e.isIntersecting) setTimeout(function () { s.classList.remove('stinsa'); }, i * 260); else if (e.boundingClientRect.top > 0) s.classList.add('stinsa'); }, { rootMargin: '0px 0px -22% 0px' }).observe(s);
  });
  /* lumina urmărește mouse-ul pe rândurile „Cum gândim” */
  toate('.valori li').forEach(function (l) { l.addEventListener('pointermove', function (e) { var r = l.getBoundingClientRect(); l.style.setProperty('--x', e.clientX - r.left + 'px'); l.style.setProperty('--y', e.clientY - r.top + 'px'); }); });
  /* pe atingere, se luminează cald rândul din mijlocul ecranului */
  if ('IntersectionObserver' in window) {
    var mij = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('activ', e.isIntersecting); }); }, { rootMargin: '-42% 0px -42% 0px' });
    if (!window.matchMedia('(hover:hover)').matches) toate('.cui a').forEach(function (a) { mij.observe(a); });
    var ur = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('la'); ur.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    toate('main .cap>*,.repere li,.galerie li,.final .cadru>*').forEach(function (e, i) { if (e.getBoundingClientRect().top > innerHeight) { e.classList.add('urca'); ur.observe(e); } });
  }

  /* ---------- Cifrele de pe Acasă (29.12): numără o singură dată, de la 0, când ajung pe ecran. Fără mișcare sau fără JS rămân cifrele finale. ---------- */
  if (!linistit.matches) toate('.pentru-nr').forEach(function (g) {
    var b = toate('b', g).map(function (e) { return { e: e, n: parseInt(e.textContent, 10) }; }), stare = 0, gata;
    function scrie(k) { b.forEach(function (x) { x.e.textContent = Math.round(x.n * k); }); }
    function porneste() {
      var t0 = 0, D = 1800;
      requestAnimationFrame(function pas(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / D); scrie(1 - Math.pow(1 - k, 3)); if (k < 1) requestAnimationFrame(pas); });
    }
    function vezi(r, h) {
      if (stare === 2 || !r.width) return;
      if (r.bottom < 0) { if (stare) { scrie(1); stare = 2; gata(); } return; }
      if (!stare && r.top < h + 80) { stare = 1; b.forEach(function (x) { x.e.style.minWidth = x.e.getBoundingClientRect().width + 'px'; }); scrie(0); }
      if (stare === 1 && r.bottom < h) { stare = 2; gata(); porneste(); }
    }
    gata = pazeste(g, vezi);
  });
})();

/* 29.12: Casă inteligentă, pe telefon funcțiile sunt o listă de titluri; textul se deschide la apăsare. Fără JavaScript rămâne tot textul. */
(()=>{const u=document.querySelector('.casa-functii');if(!u||!window.matchMedia)return;const mq=matchMedia('(max-width:760px)');
const pune=()=>{const da=mq.matches;if(da===u.classList.contains('strange'))return;u.classList.toggle('strange',da);
[...u.children].forEach(li=>{const h=li.querySelector('h3');if(da){const b=document.createElement('button');b.type='button';b.setAttribute('aria-expanded','false');b.textContent=h.textContent;h.textContent='';h.append(b);b.addEventListener('click',()=>b.setAttribute('aria-expanded',String(li.classList.toggle('f-deschisa'))))}else{h.textContent=h.textContent;li.classList.remove('f-deschisa')}})};
pune();mq.addEventListener?mq.addEventListener('change',pune):mq.addListener(pune)})();

/* Curenți slabi: cablurile din casă; trec singure de la un sistem la altul până apasă vizitatorul */
(()=>{const C=document.querySelector('.cabluri');if(!C)return;const li=[...C.querySelectorAll('li')],g=[...C.querySelectorAll('svg>g')];let i=0,t=0,ales=false,vad=false;
const pune=n=>{i=n;li.forEach((e,k)=>{e.classList.toggle('on',k===n);e.firstElementChild.setAttribute('aria-pressed',k===n)});g.forEach((e,k)=>e.classList.toggle('on',k===n))};
const mers=()=>{clearInterval(t);if(vad&&!ales&&!matchMedia('(prefers-reduced-motion:reduce)').matches)t=setInterval(()=>pune((i+1)%li.length),4800)};
li.forEach((e,k)=>e.firstElementChild.addEventListener('click',()=>{ales=true;clearInterval(t);pune(k)}));g[0].classList.remove('on');
const a=document.querySelector('header');const sus=()=>a&&C.style.setProperty('--cb-sus',Math.max(0,a.getBoundingClientRect().height)+'px');sus();addEventListener('resize',sus);
new IntersectionObserver(([e])=>{vad=e.isIntersecting;if(vad)pune(i);mers()},{threshold:.35}).observe(C.querySelector('.cb-scena'))})();
