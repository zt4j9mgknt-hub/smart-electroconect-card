(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var toate = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Apartamentul 3D: pornește o dată când ajunge la vedere. Traseele: o încăpere aleasă își arată doar circuitele ei. Instalația gata: fiecare încăpere se aprinde și se stinge */
  toate('.ap3').forEach(function (ap) {
    var c = ap.querySelector('.ap3-cam'), b = toate('.ap3-pasi button', ap), inc = toate('.ap3-inc', ap), info = ap.querySelector('.ap3-info'), liste = toate('.ap3-circ', ap), eti = ap.querySelector('.ap3-eti'), masca = ap.querySelector('mask[id="ap3-m"] path'), totM = masca.getAttribute('d'), t, tc, ales = -1, stinse = {}, lin = matchMedia('(prefers-reduced-motion:reduce)').matches;
    /* un singur circuit odată: doar tubul lui, din tablou până la capăt, cu numele lângă */
    function circuit(k, singur) {
      clearTimeout(tc);
      var l = toate('button', liste[ales]), x = l[k];
      c.classList.remove('porn'); void c.offsetWidth; c.classList.add('porn');
      toate('.puls path,.capat circle', c).forEach(function (p) { p.classList.toggle('da', p.getAttribute('data-c') === x.getAttribute('data-c')); });
      masca.setAttribute('d', toate('.puls path.da', c).map(function (p) { return p.getAttribute('data-m'); }).join(''));
      l.forEach(function (y) { y.setAttribute('aria-pressed', String(y === x)); });
      eti.textContent = x.textContent; eti.hidden = false;
      eti.style.left = Math.min(84, Math.max(16, +x.getAttribute('data-x'))) + '%'; eti.style.top = x.getAttribute('data-y') + '%';
      eti.classList.toggle('jos', +x.getAttribute('data-y') < 20 || +x.getAttribute('data-y') > 70);
      if (singur && l.length > 1) tc = setTimeout(function () { circuit((k + 1) % l.length, true); }, 3200);
    }
    function arata() {
      clearTimeout(tc); eti.hidden = true; masca.setAttribute('d', totM);
      var tr = c.getAttribute('data-pas') === '0', nr = Object.keys(stinse).length;
      c.classList.toggle('alese', tr && ales > -1);
      c.classList.toggle('cu-stinse', !tr && nr > 0);
      liste.forEach(function (x, i) { x.hidden = !(tr && i === ales); });
      if (tr && ales === 2) toate('.puls path,.capat circle', c).forEach(function (p) { p.classList.add('da'); }); /* holul: din tablou pleacă toate */
      else if (tr && ales > -1) circuit(0, true);
      if (tr && ales === 2) toate('button', liste[2]).forEach(function (y) { y.setAttribute('aria-pressed', 'false'); });
      toate('.aprins image', c).forEach(function (x) { x.classList.toggle('nu', !!stinse[x.getAttribute('data-i')]); });
      inc.forEach(function (x, i) { x.setAttribute('aria-pressed', String(tr ? i === ales : !stinse[i])); });
      info.textContent = tr ? 'Apăsați pe un tub sau pe o încăpere și vedeți ce alimentează.' : 'Apăsați pe o încăpere ca să stingeți sau să aprindeți lumina.';
    }
    function pas(n, singur) {
      clearTimeout(t);
      c.classList.remove('porn', 'gata'); void c.offsetWidth; if (n === 0) c.classList.add('porn');
      c.setAttribute('data-pas', n); ales = -1; stinse = {};
      b.forEach(function (x, i) { x.setAttribute('aria-pressed', String(i === n)); });
      if (n === 1) t = setTimeout(function () { c.classList.add('gata'); }, lin ? 0 : 5400);
      if (singur && n === 0) t = setTimeout(function () { pas(1, true); }, 6200);
      arata();
    }
    function alege(i) {
      if (vaz) vaz.disconnect();
      clearTimeout(t);
      if (c.getAttribute('data-pas') === '0') ales = ales === i ? -1 : i;
      else { c.classList.add('gata'); if (stinse[i]) delete stinse[i]; else stinse[i] = 1; }
      arata();
    }
    b.forEach(function (x, i) { x.addEventListener('click', function () { if (vaz) vaz.disconnect(); pas(i); }); });
    inc.forEach(function (x, i) { x.addEventListener('click', function () { alege(i); }); });
    liste.forEach(function (l) { toate('button', l).forEach(function (x, k) { x.addEventListener('click', function () { circuit(k); }); }); });
    /* tubul de sub deget: cel mai apropiat traseu care se vede, la cel mult 11 px */
    var trasee = toate('.puls path', c).map(function (p) {
      return { c: p.getAttribute('data-c'), s: p.getAttribute('data-m').split('M').filter(Boolean).map(function (d) { return d.split('L').map(function (q) { return q.trim().split(' ').map(Number); }); }) };
    });
    function tub(e) {
      var r = c.getBoundingClientRect(), u = 1620 / r.width, x = (e.clientX - r.left) * u, y = (e.clientY - r.top) * u, bun = null, dm = 11 * u;
      trasee.forEach(function (t) { t.s.forEach(function (l) { for (var i = 1; i < l.length; i++) {
        var a = l[i - 1], v = [l[i][0] - a[0], l[i][1] - a[1]], n = v[0] * v[0] + v[1] * v[1], k = n ? Math.max(0, Math.min(1, ((x - a[0]) * v[0] + (y - a[1]) * v[1]) / n)) : 0, d = Math.hypot(x - a[0] - k * v[0], y - a[1] - k * v[1]);
        if (d < dm) { dm = d; bun = t.c; }
      } }); });
      return bun;
    }
    c.addEventListener('click', function (e) {
      if (e.target.closest('button')) return;
      var k = c.getAttribute('data-pas') === '0' && tub(e), z = e.target.closest('.zone polygon');
      if (!k) { if (z) alege(+z.getAttribute('data-i')); return; }
      if (vaz) vaz.disconnect();
      clearTimeout(t);
      liste.forEach(function (l, i) { toate('button', l).forEach(function (x, j) { if (x.getAttribute('data-c') === k) { ales = i; arata(); circuit(j); } }); });
    });
    var vaz = !lin && 'IntersectionObserver' in window && new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { vaz.disconnect(); pas(0, true); }
    }, { threshold: .4 });
    arata();
    if (vaz) vaz.observe(c);
  });

  /* Taburile (Acasă, Servicii, Lucrări, Despre noi, Contact) stau mereu la vedere; pe ecran îngust, tabul paginii curente se aduce în rând */
  var meniu = $('#meniu'), curent = meniu && meniu.querySelector(':scope > a[aria-current], :scope > .meniu-grup > a[aria-current], :scope > .meniu-grup > a.in');
  if (curent && meniu.scrollWidth > meniu.clientWidth) meniu.scrollLeft = curent.offsetLeft - (meniu.clientWidth - curent.offsetWidth) / 2;

  /* Servicii în antet: pe laptop se deschide lista celor 7 (la trecerea mouse-ului sau cu butonul de lângă) */
  var grup = $('.meniu-grup'), sb = $('.sub-buton');
  if (grup && sb) {
    var sub = function (da) { grup.classList.toggle('sub-deschis', da); sb.setAttribute('aria-expanded', String(da)); };
    sb.addEventListener('click', function () { sub(sb.getAttribute('aria-expanded') !== 'true'); });
    grup.addEventListener('keydown', function (e) { if (e.key === 'Escape' && grup.classList.contains('sub-deschis')) { e.stopPropagation(); sub(false); sb.focus(); } });
    grup.addEventListener('focusout', function (e) { if (!grup.contains(e.relatedTarget)) sub(false); });
    document.addEventListener('click', function (e) { if (!grup.contains(e.target)) sub(false); });
  }


  /* Bara de pe telefon se retrage când butoanele ei sunt deja pe ecran */
  if ('IntersectionObserver' in window) {
    var bara = $('.bara'), vizibile = [];
    var ochi = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        vizibile = vizibile.filter(function (x) { return x !== e.target; });
        if (e.isIntersecting) vizibile.push(e.target);
      });
      bara.classList.toggle('ascunsa', vizibile.length > 0);
    });
    toate('[data-fara-bara]').forEach(function (e) { ochi.observe(e); });
  }

  /* Servicii: taburi pe ecran lat, listă care se deschide pe telefon. Fără script, totul rămâne vizibil. */
  var zona = $('.file');
  if (zona) (function () {
    var lista = $('[data-file]'), taburi = toate('a', lista), file = toate('.fila', zona), lat = window.matchMedia('(min-width:901px)');
    var titluri = file.map(function (f) { return f.querySelector('h2').textContent; });
    function dinAdresa() { return file.findIndex(function (f) { return '#' + f.id === location.hash; }); }
    function alege(i, scrie) {
      taburi.forEach(function (t, k) {
        t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1;
        file[k].classList.toggle('activa', k === i);
      });
      if (scrie) { zona.classList.add('schimbat'); history.replaceState(null, '', '#' + file[i].id); }
    }
    function deschide(k, da) {
      file[k].querySelector('button').setAttribute('aria-expanded', String(da));
      file[k].querySelector('.fila-corp').hidden = !da;
    }
    function mod() {
      var i = Math.max(0, dinAdresa());
      zona.classList.toggle('taburi', lat.matches); zona.classList.toggle('lista-deschisa', !lat.matches);
      if (lat.matches) {
        lista.setAttribute('role', 'tablist'); lista.setAttribute('aria-orientation', 'vertical'); lista.setAttribute('aria-label', 'Servicii');
        file.forEach(function (f, k) {
          f.querySelector('h2').textContent = titluri[k]; f.querySelector('.fila-corp').hidden = false;
          f.setAttribute('role', 'tabpanel'); f.setAttribute('aria-labelledby', taburi[k].id); f.tabIndex = 0;
          taburi[k].setAttribute('role', 'tab'); taburi[k].setAttribute('aria-controls', f.id);
        });
        alege(i, false);
      } else {
        file.forEach(function (f, k) {
          f.removeAttribute('role'); f.removeAttribute('aria-labelledby'); f.removeAttribute('tabindex'); f.classList.remove('activa');
          var h = f.querySelector('h2'), b = document.createElement('button');
          b.type = 'button'; b.textContent = titluri[k];
          f.querySelector('.fila-corp').id = f.id + '-corp'; b.setAttribute('aria-controls', f.id + '-corp');
          h.textContent = ''; h.appendChild(b);
          b.addEventListener('click', function () { deschide(k, b.getAttribute('aria-expanded') !== 'true'); });
          deschide(k, k === i);
        });
      }
    }
    taburi.forEach(function (t, k) {
      t.addEventListener('click', function (e) { e.preventDefault(); alege(k, true); });
      t.addEventListener('keydown', function (e) {
        var n = { ArrowDown: k + 1, ArrowRight: k + 1, ArrowUp: k - 1, ArrowLeft: k - 1, Home: 0, End: taburi.length - 1 }[e.key];
        if (e.key === ' ') { e.preventDefault(); alege(k, true); return; }
        if (n === undefined) return;
        e.preventDefault(); n = (n + taburi.length) % taburi.length; alege(n, true); taburi[n].focus();
      });
    });
    function arata() {
      var i = dinAdresa();
      if (i >= 0) requestAnimationFrame(function () { (lat.matches ? zona : file[i]).scrollIntoView({ behavior: 'instant', block: 'start' }); });
    }
    mod(); arata();
    lat.addEventListener('change', mod);
    window.addEventListener('hashchange', function () { mod(); arata(); });
  })();

  /* Formularul: pregătește textul, nu trimite nimic nicăieri */
  var f = $('#formular');
  if (!f || f.tagName !== 'FORM') return;
  /* Venit de pe pagina unui serviciu: serviciul apare deja în mesaj */
  var SERV = ['Instalație electrică completă', 'Tablouri electrice', 'Casă inteligentă', 'Curenți slabi', 'Mentenanță blocuri', 'Încărcare mașină electrică', 'Sisteme de degivrare', 'Soluții de iluminat', 'Defecte și reparații'];
  var ales = null; try { ales = new URLSearchParams(location.search).get('serviciu'); } catch (e) {}
  if (SERV.indexOf(ales) < 0) ales = null;
  if (ales) { var pa = document.createElement('p'); pa.className = 'ales'; pa.innerHTML = 'Serviciul: <b></b>'; pa.lastChild.textContent = ales; f.insertBefore(pa, f.querySelector('fieldset')); }
  var gata = $('#gata'), eroare = $('#e-detalii'), stare = $('#stare'), detalii = $('#detalii');
  /* Mentenanța pentru blocuri are două câmpuri în plus */
  function bloc() { var x = $('input[name=lucrare]:checked'); return !!x && x.value.indexOf('Mentenanță') === 0; }
  var indiciu = detalii.placeholder;
  function arataBloc() {
    $('#campuri-bloc').hidden = !bloc();
    $('#l-detalii').textContent = bloc() ? 'Ce probleme aveți acum?' : 'Ce doriți să facem?';
    detalii.placeholder = bloc() ? 'De exemplu: nu merge lumina pe scara B.' : indiciu;
  }
  toate('input[name=lucrare]').forEach(function (i) { i.addEventListener('change', arataBloc); });
  /* Din pagina de mentenanță se ajunge cu „Mentenanță bloc” deja ales */
  function dinMentenanta() {
    if (location.hash === '#bloc') $('input[name=lucrare][value^="Mentenanță"]').checked = true;
    arataBloc();
  }
  dinMentenanta(); window.addEventListener('hashchange', dinMentenanta);
  /* „Cere ofertă” apăsat după ce mesajul e deja pregătit: arată mesajul, nu un formular ascuns */
  toate('a[href$="#formular"]').forEach(function (l) {
    l.addEventListener('click', function (e) { if (f.hidden) { e.preventDefault(); gata.scrollIntoView({ block: 'start' }); } });
  });

  function mesaj() {
    var d = new FormData(f), v = function (n) { return (d.get(n) || '').trim(); };
    var r = ['Bună ziua! Doresc o ofertă pentru o lucrare electrică.', ''];
    if (ales) r.push('Serviciul: ' + ales);
    if (v('lucrare')) r.push('Lucrarea: ' + v('lucrare'));
    if (bloc()) {
      if (v('marime')) r.push('Scări și apartamente: ' + v('marime'));
      if (v('mod')) r.push('Mod de lucru: ' + v('mod'));
    }
    if (v('localitate')) r.push('Localitatea: ' + v('localitate'));
    if (v('detalii')) r.push('Detalii: ' + v('detalii'));
    if (v('nume')) r.push('', v('nume'));
    return r.join('\n');
  }
  function arataEroare(da) { eroare.hidden = !da; detalii.setAttribute('aria-invalid', String(da)); }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!ales && !detalii.value.trim() && !$('input[name=lucrare]:checked')) { arataEroare(true); detalii.focus(); return; }
    var t = mesaj();
    $('#mesaj').textContent = t;
    $('#prin-email').href = 'mailto:office@smartelectroconect.ro?subject=' + encodeURIComponent('Cerere de ofertă') + '&body=' + encodeURIComponent(t.replace(/\n/g, '\r\n'));
    f.hidden = true; gata.hidden = false;
    gata.focus({ preventScroll: true });
    gata.scrollIntoView({ block: 'nearest' });
  });
  f.addEventListener('input', function () { if (!eroare.hidden) arataEroare(false); });
  f.addEventListener('change', function () { if (!eroare.hidden) arataEroare(false); });
  $('#inapoi').addEventListener('click', function () { gata.hidden = true; f.hidden = false; detalii.focus(); });
  $('#copiaza-wa').addEventListener('click', function () {
    var copiat = navigator.clipboard ? navigator.clipboard.writeText($('#mesaj').textContent) : Promise.reject();
    copiat.then(
      function () { stare.textContent = 'Mesajul e copiat. Lipiți-l în conversația de WhatsApp și apăsați trimite.'; },
      function () { stare.textContent = 'Nu am putut copia automat. Selectați textul de mai sus și copiați-l.'; });
    window.open('https://wa.me/40757921612', '_blank', 'noopener');
  });
})();
