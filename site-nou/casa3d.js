(()=>{const R=document.getElementById('cd'),q=s=>R.querySelector(s),cv=q('canvas'),BZ=R.dataset.dir;
const lin=matchMedia('(prefers-reduced-motion:reduce)').matches;
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'low-power',preserveDrawingBuffer:/proba/.test(location.hash)});
const fara=()=>{R.classList.add('cd-fara')};
if(!gl||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'))){fara();return}
// lume -> pixel în imaginea 1600x1200
const P=(x,y,z)=>{x-=6.4;y+=.35;return[918+42.6667*(.8*x+.6*y),524.8-42.6667*(-.3914*x+.5218*y+.7581*z)]};
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
const pr=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n.replace('[0]','')]=gl.getUniformLocation(p,n)}return{p,u}};
const NQ=8;
const G=pr(`#version 300 es
in vec2 a;uniform vec4 r,v;out vec2 t,s;void main(){t=a;s=r.xy+a*r.zw;vec2 c=(s-v.xy)/v.zw;gl_Position=vec4(c.x*2.-1.,1.-c.y*2.,0,1);}`,`#version 300 es
precision highp float;in vec2 t,s;uniform sampler2D i;uniform float w,sc,alt,pat;uniform vec2 dim;uniform sampler2D ms;uniform vec2 dep,hv[8];uniform int hn;uniform float mar;out vec4 o;
float ed(vec2 a,vec2 b,vec2 p){vec2 d=b-a;return (d.x*(p.y-a.y)-d.y*(p.x-a.x))/max(length(d),1e-4);}
void main(){vec2 tt=t;if(pat>=0.&&hn>2){float d=1e4;for(int k=0;k<hn;k++)d=min(d,ed(hv[k],hv[(k+1)%hn],s));tt=t-dep*smoothstep(-mar-9.,-mar,d)/dim;}
vec3 c=pow(texture(i,tt).rgb,vec3(2.2))*sc;
if(pat>=0.){vec2 e=min(t,1.-t)*dim;o=vec4(c,clamp(min(e.x,e.y)/12.,0.,1.)*pat);return;}
float m=texelFetch(ms,ivec2(gl_FragCoord.xy),0).r;o=vec4(c*w*(alt>.5?m:1.-m),0);}`);
const K=pr(`#version 300 es
in vec2 a;uniform vec4 v;out vec2 s;void main(){s=v.xy+a*v.zw;gl_Position=vec4(a.x*2.-1.,1.-a.y*2.,0,1);}`,`#version 300 es
precision highp float;in vec2 s;uniform vec4 qa[${NQ}],qb[${NQ}];uniform float qw[${NQ}];out vec4 o;
float ed(vec2 a,vec2 b,vec2 p){vec2 d=b-a;return (d.x*(p.y-a.y)-d.y*(p.x-a.x))/max(length(d),1e-4);}
void main(){float m=0.;for(int k=0;k<${NQ};k++){if(qw[k]<=0.)continue;float d=min(min(ed(qa[k].xy,qa[k].zw,s),ed(qa[k].zw,qb[k].xy,s)),min(ed(qb[k].xy,qb[k].zw,s),ed(qb[k].zw,qa[k].xy,s)));m=max(m,qw[k]*clamp(d+.5,0.,1.));}o=vec4(m);}`);
const C=pr(`#version 300 es
in vec2 a;out vec2 t;void main(){t=a;gl_Position=vec4(a*2.-1.,0,1);}`,`#version 300 es
precision highp float;in vec2 t;uniform sampler2D i;out vec4 o;void main(){o=vec4(texture(i,t).rgb,1);}`);
const F=pr(`#version 300 es
in vec2 a;out vec2 t;void main(){t=a;gl_Position=vec4(a*2.-1.,0,1);}`,`#version 300 es
precision highp float;in vec2 t;uniform sampler2D i;uniform float ev;out vec4 o;const float X[18]=float[18](0.0000,0.0275,0.0902,0.1647,0.2353,0.2941,0.3412,0.3882,0.4353,0.4824,0.5294,0.5843,0.6392,0.7020,0.7686,0.8353,0.9137,1.0000);const float Y[18]=float[18](0.0000,0.0353,0.0902,0.1529,0.2196,0.2824,0.3412,0.4039,0.4706,0.5294,0.5922,0.6588,0.7176,0.7804,0.8392,0.9020,0.9765,1.0000);float lu(float v){for(int i=1;i<18;i++)if(v<=X[i])return mix(Y[i-1],Y[i],(v-X[i-1])/(X[i]-X[i-1]));return 1.;}
void main(){vec3 c=texture(i,t).rgb*exp2(ev);
c=mat3(.6274,.0691,.0164,.3293,.9195,.0880,.0433,.0113,.8956)*c;
c=mat3(.856627153315983,.137318972929847,.11189821299995,.0951212405381588,.761241990602591,.0767994186031903,.0482516061458583,.101439036467562,.811302368396859)*c;
c=clamp((log2(max(c,vec3(1e-10)))+12.47393)/16.5,0.,1.);vec3 x2=c*c,x4=x2*x2;
c=15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232;
c=pow(max(c,0.),vec3(CONTR));
c=mat3(1.1271005818144368,-.1413297634984383,-.14132976349843826,-.11060664309660323,1.157823702216272,-.11060664309660294,-.016493938717834573,-.016493938717834257,1.2519364065950405)*c;
c=pow(max(c,0.),vec3(2.2));c=mat3(1.6605,-.1246,-.0182,-.5876,1.1329,-.1006,-.0728,-.0083,1.1187)*c;c=clamp(c,0.,1.);
c=mix(1.055*pow(c,vec3(1./2.4))-.055,c*12.92,vec3(lessThanEqual(c,vec3(.0031308))));
c=vec3(lu(c.r),lu(c.g),lu(c.b));float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;o=vec4(c+g/255.,1);}`.replace('CONTR','1.2'));
const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const tex=im=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);if(im)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t};
gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
let ft,fb,CW=0,CH=0,BF={},semn={};
const vedere={x:0,y:0,w:1600,h:1200};
function marime(){const b=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);const w=Math.max(2,Math.min(b.width<700?900:1600,Math.round(b.width*d))),h=Math.max(2,Math.round(w*b.height/Math.max(1,b.width)));const as=w/h;if(as>=4/3){vedere.w=1600;vedere.h=1600/as;vedere.x=0;vedere.y=Math.max(0,Math.min(1200-vedere.h,(1200-vedere.h)*.3))}else{vedere.h=1200;vedere.w=1200*as;vedere.y=0;vedere.x=(1600-vedere.w)*.5}
 q('svg').setAttribute('viewBox',`${vedere.x} ${vedere.y} ${vedere.w} ${vedere.h}`);
 if(w===CW&&h===CH)return;CW=cv.width=w;CH=cv.height=h;for(const k in BF){gl.deleteTexture(BF[k].t);gl.deleteFramebuffer(BF[k].f)}semn={};for(const k of['tot','fond','lum','masca']){const t=tex();if(k==='masca')gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);BF[k]={t,f}}ft=BF.tot.t;fb=BF.tot.f;murdar=true}
let D,ST={},CA={},murdar=true;
const GR0=['luna','alee','strada','led'];
// zone care se schimbă: 4 jaluzele, mașina + cablul, poarta, ușa garajului
const JF=[[.9,2.1,1.2,2.3],[8.35,10.15,.12,2.4],[11,12.2,.9,2.35],[15,16,1.35,2.3]];
const ord=k=>{let s=0;for(let i=0;i<4;i++){const a=k[i],b=k[(i+1)%4];s+=a[0]*b[1]-b[0]*a[1]}return s<0?[k[0],k[3],k[2],k[1]]:k};
const qa=new Float32Array(NQ*4),qb=new Float32Array(NQ*4),qw=new Float32Array(NQ);
function zone(c){const Z=JF.map(([a,b,l,h],i)=>{const e=h-.14-(h-l-.18)*c.jal-.03;return[[P(a+.01,8.3,e),P(b-.01,8.3,e),P(b-.01,8.3,h+.02),P(a+.01,8.3,h+.02)],c.jal>.004?1:0]});
 Z.push([[P(-5.2,-8.3,-.1),P(-.1,-8.3,-.1),P(-.2,-.33,-.1),P(-5.1,-.33,-.1)],c.parc]);Z.push([[P(-.7,-.42,-.12),P(-.2,-.42,-.12),P(-.2,-.42,1.5),P(-.7,-.42,1.5)],c.parc]);
 Z.push([[P(-7.4,-13.05,-.4),P(-.15,-13.05,-.4),P(-.15,-12.8,1.4),P(-7.4,-12.8,1.4)],c.poarta>=.999?1:0]);
 Z.push([[P(-4.76,-.29,-.02),P(-.72,-.29,-.02),P(-.72,-.29,2.36*c.garaj),P(-4.76,-.29,2.36*c.garaj)],c.garaj>.01?1:0]);
 Z.forEach(([k,w],i)=>{k=ord(k);qa.set([...k[0],...k[1]],i*4);qb.set([...k[2],...k[3]],i*4);qw[i]=w})}
const c={jal:0,parc:0,poarta:0,garaj:0,zi:0,mas:-1,masa:0,ruta:0};['hol','liv','amb','buc','dorm','baie','copil','birou','cor','tehnic','garajl','alee','pisc','ter','strada','tv','led'].forEach(k=>c[k]=0);c.led=1;
const quad=(t,r)=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform4f(G.u.r,...r);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
function strat(k,w){if(w<.002)return;const zi=k==='zi',a=ST[zi?'zA-luna':'sA-'+k],b=ST[zi?'zB-luna':'sB-'+k];gl.uniform1f(G.u.w,w);
 if(a){gl.uniform1f(G.u.alt,0);gl.uniform1f(G.u.sc,a.r[4]);quad(a.t,a.r.slice(0,4))}if(b){gl.uniform1f(G.u.alt,1);gl.uniform1f(G.u.sc,b.r[4]);quad(b.t,b.r.slice(0,4))}}
function cadru(k,al,dx=0,dy=0,H){const e=CA[k];if(!e||!e.t)return;gl.uniform1i(G.u.hn,H?H.length:0);if(H)gl.uniform2fv(G.u.hv,H.flat());gl.uniform2f(G.u.dep,dx,dy);gl.uniform1f(G.u.pat,al);gl.uniform1f(G.u.sc,e.r[4]);gl.uniform2f(G.u.dim,e.r[2],e.r[3]);quad(e.t,e.r.slice(0,4))}
// traseul mașinii (același ca la randare): poziție și direcție după metri
let NM=90,PD=2,X0=15.6,LT=25.4;
const RT=[()=>['m',NM,LT],()=>['r',40,10.5+2.4*Math.PI],()=>['d',70,35]];
const tras=d=>{const Q=4.8;if(c.ruta===2)return[-7.55+d,-19.3,-1.5*Math.PI];if(c.ruta===1){if(d<10.5)return[-2.75,-4-d,-Math.PI];const t=(d-10.5)/Q;return[-7.55+Q*Math.cos(t),-14.5-Q*Math.sin(t),-Math.PI-t]}const L1=X0-2.05,L2=Q*Math.PI/2;if(d<L1)return[X0-d,-16.3,-Math.PI/2];if(d<L1+L2){const t=(d-L1)/Q;return[2.05-Q*Math.sin(t),-11.5-Q*Math.cos(t),-Math.PI/2-t]}return[-2.75,Math.min(-4,-11.5+d-L1-L2),-Math.PI]};
const drum=y=>-.44+.34*Math.min(1,Math.max(0,(y+14.8)/1.6));
const cen=d=>{const[x,y]=tras(d);return P(x,y,drum(y)+.7)};
function contur(d){const[x,y,a]=tras(d),fx=Math.sin(a),fy=-Math.cos(a),z=drum(y),p=[];for(const l of[-2.5,2.5])for(const v of[-1.02,1.02])for(const h of[0,1.45])p.push(P(x+fx*l-fy*v*(h?.8:1),y+fy*l+fx*v*(h?.8:1),z+h));p.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),hl=q=>{const r=[];for(const e of q){while(r.length>1&&cr(r[r.length-2],r[r.length-1],e)<=0)r.pop();r.push(e)}r.pop();return r};return hl(p).concat(hl([...p].reverse())).slice(0,8)}
const NP=20;
const KF=['alee','strada','led','zi'],KL=['hol','liv','amb','buc','dorm','baie','copil','birou','cor','tehnic','garajl','pisc','ter','tv'];
const sters=f=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT)};
const lipit=t=>{gl.useProgram(C.p);gl.bindTexture(gl.TEXTURE_2D,t);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
const strG=()=>{gl.useProgram(G.p);gl.uniform4f(G.u.v,vedere.x,vedere.y,vedere.w,vedere.h);gl.uniform1i(G.u.ms,1);gl.uniform1f(G.u.pat,-1);gl.uniform1i(G.u.hn,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,BF.masca.t);gl.activeTexture(gl.TEXTURE0)};
function desen(){gl.viewport(0,0,CW,CH);gl.disable(gl.BLEND);const nr=Object.keys(ST).length;
 // se recalculează doar ce s-a schimbat: masca, fundalul sau luminile din casă
 const sm=[c.jal,c.parc,c.poarta>=.999,c.garaj].join();if(sm!==semn.m){semn.m=sm;semn.f=semn.l='';zone(c);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.bindFramebuffer(gl.FRAMEBUFFER,BF.masca.f);gl.useProgram(K.p);gl.uniform4f(K.u.v,vedere.x,vedere.y,vedere.w,vedere.h);gl.uniform4fv(K.u.qa,qa);gl.uniform4fv(K.u.qb,qb);gl.uniform1fv(K.u.qw,qw);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 const sf=nr+KF.map(k=>c[k]).join();if(sf!==semn.f){semn.f=sf;strG();sters(BF.fond.f);strat('luna',1-c.zi);KF.forEach(k=>strat(k,c[k]))}
 const sl=nr+KL.map(k=>c[k]).join();if(sl!==semn.l){semn.l=sl;strG();sters(BF.lum.f);KL.forEach(k=>strat(k==='garajl'?'garaj':k,c[k]))}
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.disable(gl.BLEND);lipit(BF.fond.t);gl.enable(gl.BLEND);
 strG();gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);
 if(c.poarta>.001&&c.poarta<.999){const f=c.poarta*NP,i=Math.floor(f),n=x=>'p'+String(x).padStart(2,'0');cadru(n(i),1);if(f-i>.02)cadru(n(i+1),f-i)}
 if(c.mas>=0&&c.masa>.002){const[lt,NM,LT]=RT[c.ruta](),f=Math.min(1,c.mas)*NM,i=Math.min(NM-1,Math.floor(f)),q=f-i,n=x=>lt==='d'?(x?(x%2?'h':'d')+String((x+x%2)/2).padStart(3,'0'):'r040'):lt+String(x).padStart(lt==='m'?PD:3,'0'),A=cen(LT*i/NM),B=cen(LT*(i+1)/NM),dx=B[0]-A[0],dy=B[1]-A[1],H=contur(LT*f/NM);gl.uniform1f(G.u.mar,Math.hypot(dx,dy)+3);cadru(n(i),c.masa,q*dx,q*dy,H);if(q>.004)cadru(n(i+1),q*c.masa,(q-1)*dx,(q-1)*dy,H)}
 gl.blendFunc(gl.ONE,gl.ONE);lipit(BF.lum.t);
 gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,CW,CH);gl.useProgram(F.p);gl.bindTexture(gl.TEXTURE_2D,ft);gl.uniform1f(F.u.ev,.85-.65*c.zi);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
// animare
let A={},tm=[],gen=0;let WP=.36;const her=(t,a,b,m,n)=>{const q=t*t,k=q*t;return(2*k-3*q+1)*a+(k-2*q+t)*m+(3*q-2*k)*b+(k-q)*n};
// sosirea: vine cu viteză, încetinește la poartă fără să se oprească, apoi se așază ușor
const ease=(t,l)=>l===3?(t<.42?her(t/.42,0,WP,1.5*WP,.15):her((t-.42)/.58,WP,1,.207,0)):l?t:l===4?t**1.8:t<.5?2*t*t:1-(2-2*t)**2/2;
function tinta(p,d=900,l){for(const k in p){if(!(k in c))continue;if(lin||d<=0){delete A[k];c[k]=p[k]}else A[k]={a:c[k],b:p[k],t:performance.now(),d,l}}murdar=true}
function bucla(n){for(const k in A){const e=A[k],f=Math.max(0,Math.min(1,(n-e.t)/e.d));c[k]=e.a+(e.b-e.a)*ease(f,e.l);if(f>=1)delete A[k];murdar=true}if(murdar&&D){murdar=false;desen()}requestAnimationFrame(bucla)}
// text sub casă
const nr={};function scrie(o){for(const k in o){const e=q(`[data-s=${k}]`);if(!e)continue;clearInterval(nr[k]);const v=o[k];if(Array.isArray(v)){const[a,b,ms,u]=v;if(lin){e.textContent=b+u;continue}let x=a;e.textContent=x+u;const pas=Math.max(60,ms/Math.max(1,Math.abs(b-a)));nr[k]=setInterval(()=>{x+=Math.sign(b-a);e.textContent=x+u;if(x===b)clearInterval(nr[k])},pas)}else e.textContent=v}}
// linii de energie
const pl=a=>a.map((p,i)=>(i?'L':'M')+P(...p).map(v=>v.toFixed(1)).join(' ')).join('');
const FL={sol:[[-2.9,1.2,2.85],[-.3,1.2,2.85],[-.3,1.2,1.4],[.1,7.05,1.4],[.1,7.05,1.9]],bat:[[.3,7.05,1.6],[.45,7.05,.75]],casa:[[.3,7.1,1.7],[2.2,7.9,1.6],[3.1,7.9,.1],[6.2,5.6,.1]],mas:[[-.3,1.2,1.4],[-.4,-.35,1.3],[-.62,-1,0],[-1.05,-4.2,0],[-1.9,-5.6,.9]],pisc:[[6.2,5.6,.1],[10.56,4.1,.1],[16.6,4.1,.1],[16.9,-.4,.1],[17.7,-.7,.5],[17.4,-3.7,0]]};
q('svg').innerHTML=Object.entries(FL).map(([k,a])=>`<g data-f="${k}"><path class="cd-l0" d="${pl(a)}"/><path class="cd-l1" d="${pl(a)}"/></g>`).join('');
const flux=(l='')=>R.querySelectorAll('[data-f]').forEach(e=>{const m=l.split(' ').find(x=>x.replace('-','')===e.dataset.f);e.classList.toggle('on',!!m);e.classList.toggle('inv',!!m&&m[0]==='-')});
const N={hol:0,liv:0,amb:0,buc:0,dorm:0,baie:0,copil:0,birou:0,cor:0,tehnic:0,garajl:0,pisc:0,ter:0,tv:0};
const B={...N,zi:0,jal:0,parc:0,poarta:0,garaj:0,mas:-1,masa:0,ruta:0,alee:1,strada:1,led:1};
// [ms, ținte, durată, texte, flux]
const S=[
['Bun venit acasă','Ajungeți pe drum, iar poarta se deschide. Intrați în curte și casa e deja pregătită.',B,{ora:'18:40',lum:'stinse',jal:'ridicate',temp:'19 °C',e4:'Mașina',v4:'pe drum'},[
 [0,{mas:0,masa:1},0],[250,{mas:1},7800],[400,{poarta:1},2500,{v4:'poarta se deschide'}],[3600,{ter:.6}],[4700,{hol:1},900,{lum:'intrare și hol'}],[6500,{poarta:0},2600,{v4:'poarta se închide'}],[5700,{liv:.9,amb:1},1300],[6300,{buc:1,cor:.6},1200,{lum:'hol, living, bucătărie',temp:[19,22,2600,' °C']}],[6700,{jal:.55},2200,{jal:'pe jumătate'}],[8100,{masa:0,parc:1},900],[9300,{},0,{v4:[41,46,5000,'%, se încarcă']}]]],
['Bună dimineața','Jaluzelele se ridică încet, iar baia e deja caldă când intrați.',{...B,parc:1,jal:1,alee:0,strada:1},{ora:'06:45',lum:'stinse',jal:'coborâte',temp:'19 °C',e4:'Baia',v4:'se încălzește'},[
 [600,{dorm:.35},2500,{lum:'dormitor, slab'}],[1600,{baie:1},1400,{lum:'dormitor și baie',temp:[19,22,3000,' °C']}],[2300,{zi:1,strada:0},5200,{ora:'07:15'}],[2800,{jal:0},4200,{jal:'se ridică'}],[4600,{buc:.7},1500,{v4:'24 °C'}],[7100,{dorm:0,baie:0,buc:0},1600,{jal:'ridicate',lum:'stinse, e lumină afară'}]]],
['Plec de acasă','O singură apăsare: casa se stinge, poarta se închide în urma dumneavoastră și pornește alarma.',{...B,parc:1,hol:1,liv:.9,amb:1,buc:1,dorm:.8,cor:.7,ter:.5},{ora:'06:50',lum:'aprinse',jal:'ridicate',temp:'22 °C',e4:'Alarma',v4:'oprită'},[
 [700,{dorm:0,cor:0},900,{lum:'se sting pe rând'}],[1300,{buc:0},900],[1900,{liv:0,amb:0},1000],[1900,{jal:1},2800,{jal:'coboară'}],[2700,{hol:0,ter:0},900,{temp:[22,18,3000,' °C']}],[2500,{poarta:1},2300],[3300,{ruta:1,mas:0,masa:1},0],[3400,{parc:0},400],[4300,{mas:1},4600,{lum:'stinse în casă',jal:'coborâte'}],[7700,{poarta:0},2500],[9000,{ruta:2,mas:0},0],[9020,{mas:1},4600],[13600,{masa:0},0],[11600,{alee:0},1200,{v4:'pornită'}]]],
['Cinema','Jaluzelele coboară, lumina scade, iar filmul poate începe.',{...B,parc:1,liv:.9,amb:1,buc:.9,hol:.6,cor:.5,ter:.5},{ora:'21:00',lum:'aprinse',jal:'ridicate',temp:'22 °C',e4:'Ecranul',v4:'oprit'},[
 [600,{jal:1},2800,{jal:'coboară'}],[1300,{buc:0,cor:0},1700,{lum:'scad treptat'}],[2100,{liv:0,hol:0,ter:0},2400],[3300,{tv:1},900,{v4:'pornit',jal:'coborâte'}],[4300,{amb:.45},1800,{lum:'doar banda din spatele ecranului'}]]],
['Seară la piscină','Apa, terasa și grădina se luminează dintr-o singură apăsare.',{...B,parc:1,liv:.7,amb:.7,buc:.7,alee:0},{ora:'21:30',lum:'în casă',jal:'ridicate',temp:'22 °C',e4:'Piscina',v4:'stinsă'},[
 [600,{pisc:1},2400,{v4:'luminată',lum:'piscina'}],[1700,{ter:1},1500,{lum:'piscina și terasa'}],[2600,{alee:1},1500,{lum:'piscina, terasa, grădina'}],[3300,{liv:.35,amb:.8,buc:.25},2200,{v4:'luminată, 28 °C'}]]],
['Noapte bună','Din pat, stingeți casa și coborâți jaluzelele. Pe hol rămâne o lumină slabă.',{...B,parc:1,liv:.8,amb:.8,buc:.9,hol:1,dorm:.8,copil:.5,cor:.8,ter:.8,pisc:.8,garaj:1,garajl:1},{ora:'23:10',lum:'aprinse',jal:'ridicate',temp:'22 °C',e4:'Garajul',v4:'a rămas deschis'},[
 [700,{jal:1},3000,{jal:'coboară'}],[900,{pisc:0,ter:0},1500,{lum:'se sting pe rând'}],[1700,{buc:0},1100],[2300,{liv:0,amb:0},1300],[2700,{garaj:0},2800,{v4:'se închide singur'}],[3300,{copil:0},900],[3900,{hol:.12,cor:.45},1500,{jal:'coborâte',temp:[22,19,3000,' °C']}],[5300,{garajl:0},700,{v4:'închis'}],[5700,{dorm:0,alee:.35},2000,{lum:'doar holul, slab'}]]],
['Energie de la soare','Ziua, panourile alimentează casa, încarcă mașina și bateriile și încălzesc piscina.',{...B,parc:1,zi:1,alee:0,strada:0},{ora:'12:30',lum:'stinse',jal:'ridicate',temp:'22 °C',e4:'Bateriile',v4:'52%'},[
 [500,{},0,{},'sol'],[1500,{},0,{},'sol casa'],[2500,{},0,{v4:[52,86,9000,'%, se încarcă']},'sol casa bat'],[3500,{jal:.5},2600,{jal:'umbresc livingul'},'sol casa bat mas'],[4600,{},0,{},'sol casa bat mas pisc']]],
['Pană de curent','Strada rămâne fără curent. Casa trece pe baterii, dacă sistemul are funcție de rezervă.',{...B,parc:1,liv:.9,amb:1,buc:1,hol:.9,dorm:.7,cor:.7,pisc:.9,ter:.9},{ora:'20:15',lum:'aprinse',jal:'ridicate',temp:'22 °C',e4:'Bateriile',v4:'86%'},[
 [1100,{strada:0,liv:0,amb:0,buc:0,hol:0,dorm:0,cor:0,pisc:0,ter:0,alee:0,led:.15},120,{lum:'pană de curent'}],[2100,{led:1,tehnic:.5},400,{},'-bat'],[2500,{hol:.7,buc:.9},700,{lum:'esențiale'},'-bat casa'],[3100,{liv:.55,amb:.6,cor:.4,alee:.5},1200,{lum:'esențiale, din baterii',v4:[86,84,7000,'%, alimentează casa']}]]]];
let astept=-1;function start(i){if(!R.classList.contains('tot')){astept=i;R.querySelectorAll('.cd-but button').forEach((e,k)=>e.setAttribute('aria-pressed',k===i));q('.cd-text').textContent='Se pregătește casa. Scenariul pornește imediat.';return}const g=++gen;tm.forEach(clearTimeout);tm=[];for(const k in A)delete A[k];const[,x,b,t0,p]=S[i];R.querySelectorAll('.cd-but button').forEach((e,k)=>e.setAttribute('aria-pressed',k===i));q('.cd-text').textContent=x;flux();
 const ap=c.mas>=0&&c.masa>0;if(ap){c.masa=0}const init={...b};delete init.poarta;c.poarta=b.poarta||0;c.mas=b.mas;c.ruta=0;delete init.mas;tinta(init,lin?0:700);scrie(t0);
 if(lin){for(const[,o,,t,f]of p){tinta({...o,mas:-1,masa:0},0);t&&scrie(t);f&&flux(f)}return}
 for(const[ms,o,d,t,f]of p)tm.push(setTimeout(()=>{if(g!==gen)return;tinta(o,d??900,o.mas===1&&d?(c.ruta===2?4:c.ruta===1?0:3):0);t&&scrie(t);f!==undefined&&flux(f)},ms+750))}
q('.cd-but').innerHTML=S.map(([n])=>`<button type="button" aria-pressed="false">${n}</button>`).join('');
q('.cd-but').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&D)start([...b.parentNode.children].indexOf(b))});
const img=u=>new Promise((k,n)=>{const i=new Image();i.decoding='async';i.onload=()=>k(i);i.onerror=n;i.src=BZ+u+'.webp?'+R.dataset.v});
async function porneste(){const J=await(await fetch(BZ+'date.json?'+(R.dataset.v||''))).json();const inc=async(l)=>Promise.all(l.map(async k=>{const i=await img(k);await i.decode?.().catch(()=>{});ST[k]={t:tex(i),r:J.str[k]}}));
 const nume=Object.keys(J.str);marime();await inc(nume.filter(k=>k.startsWith('sA')));D=J;Object.assign(c,{liv:.85,amb:.9,buc:.8,hol:.7,dorm:.5,cor:.5,ter:.9,pisc:1,alee:1,strada:1});murdar=true;R.classList.add('gata');q('.cd-but').children[2].hidden=!J.cad.r000;if(!J.str['zA-luna'])[1,6].forEach(i=>q('.cd-but').children[i].hidden=true);requestAnimationFrame(bucla);
 await inc(nume.filter(k=>!k.startsWith('sA')));tinta({parc:1},600);{const m=Object.keys(J.cad).filter(k=>k[0]==='m');NM=m.length-1;PD=m[0].length-1;X0=31;LT=X0-2.05+4.8*Math.PI/2+7.5;WP=1-19.5/LT;
 // toate cadrele stau gata pe placa video, ca mișcarea să nu aștepte după nimic
 const L=Object.keys(J.cad);let p=0;const unul=async()=>{while(p<L.length){const k=L[p++],i=await img(k);await i.decode?.().catch(()=>{});await new Promise(requestAnimationFrame);CA[k]={t:tex(i),r:J.cad[k]};murdar=true}};await Promise.all([1,2,3,4,5,6].map(unul))}
 R.classList.add('tot');if(astept>=0)start(astept)}
scrie({ora:'20:00',lum:'aprinse',jal:'ridicate',temp:'22 °C',e4:'Mașina',v4:'se încarcă'});q('.cd-text').textContent='Alegeți un scenariu și priviți casa.';
new ResizeObserver(()=>{marime()}).observe(cv);cv.addEventListener('webglcontextlost',e=>{e.preventDefault();fara()});
window.__cd={c,S,start,tinta,desen,CA,ST,get D(){return D},A};
if('IntersectionObserver'in window&&!location.hash){const o=new IntersectionObserver(e=>{if(e[0].isIntersecting){o.disconnect();porneste().catch(fara)}},{rootMargin:'600px'});o.observe(R)}else porneste().catch(e=>{console.error(e);fara()})})();
