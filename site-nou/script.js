(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var toate = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Meniul de pe telefon */
  var buton = $('.meniu-buton'), meniu = $('#meniu');
  function inchide() { meniu.classList.remove('deschis'); document.body.classList.remove('cu-meniu'); buton.setAttribute('aria-expanded', 'false'); }
  buton.addEventListener('click', function () {
    var da = meniu.classList.toggle('deschis');
    document.body.classList.toggle('cu-meniu', da);
    buton.setAttribute('aria-expanded', String(da));
  });
  meniu.addEventListener('click', function (e) { if (e.target.closest('a')) inchide(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && meniu.classList.contains('deschis')) { inchide(); buton.focus(); }
  });
  window.addEventListener('pageshow', inchide);

  /* Servicii în meniu: pe laptop se deschide lista celor 7 (la trecerea mouse-ului sau cu butonul de lângă), pe telefon lista stă sub „Servicii” */
  var grup = $('.meniu-grup'), sb = $('.sub-buton');
  if (grup && sb) {
    var sub = function (da) { grup.classList.toggle('sub-deschis', da); sb.setAttribute('aria-expanded', String(da)); };
    sb.addEventListener('click', function () { sub(sb.getAttribute('aria-expanded') !== 'true'); });
    grup.addEventListener('keydown', function (e) { if (e.key === 'Escape' && grup.classList.contains('sub-deschis')) { e.stopPropagation(); sub(false); sb.focus(); } });
    grup.addEventListener('focusout', function (e) { if (!grup.contains(e.relatedTarget)) sub(false); });
    document.addEventListener('click', function (e) { if (!grup.contains(e.target)) sub(false); });
  }

  /* Legăturile vechi către secțiunile din pagina Servicii duc acum la pagina fiecărui serviciu */
  if ($('.p-servicii')) {
    var vechi = { '#tablouri': 'tablouri-electrice.html', '#tablou': 'tablouri-electrice.html#tablou', '#casa-inteligenta': 'casa-inteligenta.html', '#curenti-slabi': 'curenti-slabi.html', '#internet-tv-camere': 'curenti-slabi.html', '#instalatie-completa': 'instalatie-completa.html', '#cablare': 'instalatie-completa.html', '#iluminat': 'instalatie-completa.html#iluminat', '#masina-electrica': 'incarcare-masina-electrica.html', '#defecte': 'defecte-reparatii.html' };
    if (vechi[location.hash]) location.replace(vechi[location.hash]);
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
    function dinAdresa() { if (location.hash === '#iluminat') history.replaceState(null, '', '#instalatie-completa'); /* legătura veche */ return file.findIndex(function (f) { return '#' + f.id === location.hash; }); }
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
  if (!f) return;
  /* Venit de pe pagina unui serviciu: serviciul apare deja în mesaj */
  var SERV = ['Instalația completă', 'Tablouri electrice', 'Casă inteligentă', 'Curenți slabi', 'Mentenanță blocuri', 'Încărcare mașină electrică', 'Defecte și reparații'];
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
