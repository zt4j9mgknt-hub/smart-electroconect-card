/* Așezarea pe telefon: antet care se strânge, liste care se deschid la apăsare, poze din lateral */
(function(){'use strict';
var tel=matchMedia('(max-width:700px)'),antet=document.querySelector('.antet'),meniu=document.getElementById('meniu');
function el(t,c){var e=document.createElement(t);if(c)e.className=c;return e}
if(antet&&meniu){var vechi=scrollY,cere=0;
  var mas=function(){antet.style.setProperty('--sus-antet',Math.max(0,meniu.offsetTop-antet.clientTop)+'px')};mas();addEventListener('resize',mas);addEventListener('load',mas);
  addEventListener('scroll',function(){if(cere)return;cere=requestAnimationFrame(function(){cere=0;var y=scrollY;if(Date.now()<tineStrans){vechi=y;return}if(y<90)antet.classList.remove('strans');else if(y>vechi+6||prins())antet.classList.add('strans');else if(y<vechi-14&&!prins())antet.classList.remove('strans');else return;vechi=y})},{passive:true})}
function prins(){return [].some.call(document.querySelectorAll('.lat,.cl-tine,.cd-tine'),function(l){var b=l.getBoundingClientRect();return b.top<=60&&b.bottom>innerHeight*.6})}
var tineStrans=0;
var cl=document.getElementById('cl');if(cl){var ex=cl.querySelector('.cl-ex'),ex0=ex.textContent;
  cl.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.l){ex.textContent='';if(b.getAttribute('aria-pressed')==='true'){var t=el('span'),n=el('b');n.textContent=b.textContent+': ';t.appendChild(n);t.appendChild(document.createTextNode(b.dataset.ex.charAt(0).toLowerCase()+b.dataset.ex.slice(1)));ex.appendChild(t)}else ex.textContent=ex0}
    var r=cl.getBoundingClientRect(),jos=innerHeight-(tel.matches?52:0),sus=tel.matches?46:80;if(r.height<=jos-sus+6&&(r.bottom>jos+2||r.top<sus-2))cl.scrollIntoView({behavior:'smooth',block:'start'})})}
var gata=false,nr=0;
function strange(ul){ul.classList.add('strang');[].forEach.call(ul.children,function(li){
  var h=li.querySelector('h3');if(!h)return;var b=el('button','str-b'),c=el('div','str-c'),d=el('div'),s=el('span'),id='str-'+(++nr),poza=li.querySelector('.cat-poza'),a=h.querySelector('a');
  b.type='button';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',id);c.id=id;
  if(a){var leg=el('p'),na=a.cloneNode(false);na.textContent='Vedeți casa inteligentă';leg.appendChild(na);s.textContent=a.textContent}else while(h.firstChild)s.appendChild(h.firstChild);
  h.textContent='';if(poza)b.appendChild(poza);b.appendChild(s);b.appendChild(el('i'));h.appendChild(b);
  [].slice.call(li.children).forEach(function(x){if(x!==h&&x.tagName!=='B')d.appendChild(x)});if(leg)d.appendChild(leg);
  var nrb=li.querySelector(':scope>b');if(nrb)nrb.remove();c.appendChild(d);li.appendChild(c);
  b.addEventListener('click',function(){var da=b.getAttribute('aria-expanded')!=='true';if(da){var y0=b.getBoundingClientRect().top;[].forEach.call(ul.children,function(z){if(z===li||!z.classList.contains('str-da'))return;var zc=z.querySelector('.str-c');zc.style.transition='none';z.classList.remove('str-da');z.querySelector('.str-b').setAttribute('aria-expanded','false');zc.offsetHeight;zc.style.transition=''});var dy=b.getBoundingClientRect().top-y0;if(Math.abs(dy)>1)scrollBy({top:dy,behavior:'instant'})}b.setAttribute('aria-expanded',da);li.classList.toggle('str-da',da);if(da){var sus=46,jos=innerHeight-52,inalt=b.offsetHeight+d.scrollHeight,loc=jos-sus,tinta=sus+Math.max(8,(loc-inalt)/2),dif=b.getBoundingClientRect().top-tinta;tineStrans=Date.now()+900;antet.classList.add('strans');if(Math.abs(dif)>4)scrollBy({top:dif,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})}})})}
function puncte(ul){var p=el('div','puncte'),n=ul.children.length;p.setAttribute('aria-hidden','true');for(var i=0;i<n;i++)p.appendChild(el('i'));ul.after(p);
  function pune(){var l=ul.scrollLeft,k=0,m=1e9;[].forEach.call(ul.children,function(x,i){var d=Math.abs(x.offsetLeft-ul.children[0].offsetLeft-l);if(d<m){m=d;k=i}});if(l+ul.clientWidth>=ul.scrollWidth-4)k=n-1;if(ul.closest('.lat'))return;[].forEach.call(p.children,function(x,i){x.classList.toggle('da',i===k)})}
  ul.addEventListener('scroll',pune,{passive:true});pune()}
function lateral(ul){var L=el('div','lat'),F=el('div','lat-fix'),n=ul.children.length,k=-1,cer=0,acum=null;L.style.setProperty('--pasi',n-1);ul.before(L);F.appendChild(ul);L.appendChild(F);
  if(F.scrollHeight>F.clientHeight+2){L.before(ul);L.remove();return}
  function cursa(){return L.offsetHeight-F.offsetHeight}
  function pune(){cer=0;var b=L.getBoundingClientRect(),x=Math.max(0,Math.min(1,(46-b.top)/cursa()))*(n-1),i=Math.min(n-2,Math.floor(x)),f=x-i;f=f*f*(3-2*f);var v=i+f;if(acum===null||Math.abs(v-acum)>1.6||Math.abs(v-acum)<.002)acum=v;else{acum+=(v-acum)*.16;cer=requestAnimationFrame(pune)}v=acum;var pas=ul.children[1].offsetLeft-ul.children[0].offsetLeft,m=v*pas;ul.style.transform='translate3d('+(-m)+'px,0,0)';var q=Math.round(v);if(q!==k){k=q;[].forEach.call(ul.children,function(e,o){e.classList.toggle('da',o===q)})}if(b.top<=60&&b.bottom>innerHeight*.6)antet.classList.add('strans')}
  addEventListener('scroll',function(){if(!cer)cer=requestAnimationFrame(pune)},{passive:true});addEventListener('resize',pune);
  var x0,y0;F.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});F.addEventListener('touchend',function(e){var d=e.changedTouches[0].clientX-x0,g=e.changedTouches[0].clientY-y0;if(Math.abs(d)<40||Math.abs(d)<Math.abs(g)*1.3)return;var t=k+(d<0?1:-1);if(t<0||t>=n)return;scrollTo({top:L.getBoundingClientRect().top+scrollY-46+cursa()*t/(n-1),behavior:'smooth'})},{passive:true});pune()}
function tine(){if(!cl||cl.offsetHeight>innerHeight-92)return;var w=el('div','cl-tine');cl.before(w);w.appendChild(cl)}
function tineC(){var d=document.getElementById('cd');if(!d||d.offsetHeight>innerHeight-92)return;var w=el('div','cd-tine');d.before(w);w.appendChild(d)}
function porneste(){if(gata||!tel.matches)return;gata=true;tine();tineC();[].forEach.call(document.querySelectorAll('.cat-lista,.casa-rub,.p-casa .casa-mari'),strange);[].forEach.call(document.querySelectorAll('.il-lumini .il-trei'),function(u){if(!matchMedia('(prefers-reduced-motion:reduce)').matches)lateral(u)})}
porneste();if(tel.addEventListener)tel.addEventListener('change',function(){if(tel.matches)porneste();else if(gata)location.reload()});
})();
