/* Așezarea pe telefon: antet care se strânge, liste care se deschid la apăsare, poze din lateral */
(function(){'use strict';
var tel=matchMedia('(max-width:700px)'),antet=document.querySelector('.antet'),meniu=document.getElementById('meniu');
function el(t,c){var e=document.createElement(t);if(c)e.className=c;return e}
if(antet&&meniu){var vechi=scrollY,cere=0;
  var mas=function(){antet.style.setProperty('--sus-antet',Math.max(0,meniu.offsetTop-antet.clientTop)+'px')};mas();addEventListener('resize',mas);addEventListener('load',mas);
  addEventListener('scroll',function(){if(cere)return;cere=requestAnimationFrame(function(){cere=0;var y=scrollY;if(y<90)antet.classList.remove('strans');else if(y>vechi+6)antet.classList.add('strans');else if(y<vechi-14)antet.classList.remove('strans');else return;vechi=y})},{passive:true})}
var gata=false,nr=0;
function strange(ul){ul.classList.add('strang');[].forEach.call(ul.children,function(li){
  var h=li.querySelector('h3');if(!h)return;var b=el('button','str-b'),c=el('div','str-c'),d=el('div'),s=el('span'),id='str-'+(++nr),poza=li.querySelector('.cat-poza'),a=h.querySelector('a');
  b.type='button';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',id);c.id=id;
  if(a){var leg=el('p'),na=a.cloneNode(false);na.textContent='Vedeți casa inteligentă';leg.appendChild(na);s.textContent=a.textContent}else while(h.firstChild)s.appendChild(h.firstChild);
  h.textContent='';if(poza)b.appendChild(poza);b.appendChild(s);b.appendChild(el('i'));h.appendChild(b);
  [].slice.call(li.children).forEach(function(x){if(x!==h&&x.tagName!=='B')d.appendChild(x)});if(leg)d.appendChild(leg);
  var nrb=li.querySelector(':scope>b');if(nrb)nrb.remove();c.appendChild(d);li.appendChild(c);
  b.addEventListener('click',function(){var da=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',da);li.classList.toggle('str-da',da)})})}
function puncte(ul){var p=el('div','puncte'),n=ul.children.length;p.setAttribute('aria-hidden','true');for(var i=0;i<n;i++)p.appendChild(el('i'));ul.after(p);
  function pune(){var l=ul.scrollLeft,k=0,m=1e9;[].forEach.call(ul.children,function(x,i){var d=Math.abs(x.offsetLeft-ul.children[0].offsetLeft-l);if(d<m){m=d;k=i}});if(l+ul.clientWidth>=ul.scrollWidth-4)k=n-1;[].forEach.call(p.children,function(x,i){x.classList.toggle('da',i===k)})}
  ul.addEventListener('scroll',pune,{passive:true});pune()}
function porneste(){if(gata||!tel.matches)return;gata=true;[].forEach.call(document.querySelectorAll('.cat-lista,.il-reglaj .il-casete'),strange);[].forEach.call(document.querySelectorAll('.il-lumini .il-trei'),puncte)}
porneste();if(tel.addEventListener)tel.addEventListener('change',function(){if(tel.matches)porneste();else if(gata)location.reload()});
})();
