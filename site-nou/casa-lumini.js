/* Iluminat: casa 3D cu luminile pe comenzi separate (straturi de lumină randate, adunate în browser) */
(()=>{const R=document.getElementById('cl');if(!R)return;const cv=R.querySelector('canvas'),gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'low-power',preserveDrawingBuffer:/proba/.test(location.hash)});
const fara=()=>R.classList.add('cl-fara');if(!gl){fara();return}
const N=["luna","strada","led","princ","lucru","accent","seara","alee","ter","pisc"],ZI={princ:1.15,lucru:1.25,accent:4.2,seara:1.35,alee:1,ter:1.3,pisc:.8},FU={luna:.24,strada:.7};
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};const p=gl.createProgram();
gl.attachShader(p,sh(gl.VERTEX_SHADER,`#version 300 es
in vec2 a;out vec2 s;void main(){s=vec2(440.,96.)+a*vec2(1110.,740.);gl_Position=vec4(a.x*2.-1.,1.-a.y*2.,0,1);}`));
gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;in vec2 s;out vec4 o;uniform sampler2D u0;uniform sampler2D u1;uniform sampler2D u2;uniform sampler2D u3;uniform sampler2D u4;uniform sampler2D u5;uniform sampler2D u6;uniform sampler2D u7;uniform sampler2D u8;uniform sampler2D u9;uniform vec3 k[10];
vec3 lumina(){vec3 c=vec3(0.);vec2 q;
q=(s-vec2(0.,0.))/vec2(1600.,1200.);if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.)c+=pow(texture(u0,q).rgb,vec3(2.2))*0.600*k[0];
q=(s-vec2(0.,184.))/vec2(1536.,1016.);if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.)c+=pow(texture(u1,q).rgb,vec3(2.2))*0.600*k[1];
q=(s-vec2(880.,184.))/vec2(80.,88.);if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.)c+=pow(texture(u2,q).rgb,vec3(2.2))*1.444*k[2];
q=(s-vec2(480.,136.))/vec2(1120.,752.);if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.)c+=pow(texture(u3,q).rgb,vec3(2.2))*1.068*k[3];
q=(s-vec2(496.,136.))/vec2(1000.,552.);if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.)c+=pow(texture(u4,q).rgb,vec3(2.2))*2.586*k[4];
q=(s-vec2(744.,240.))/vec2(664.,400.);if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.)c+=pow(texture(u5,q).rgb,vec3(2.2))*0.600*k[5];
q=(s-vec2(528.,136.))/vec2(968.,392.);if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.)c+=pow(texture(u6,q).rgb,vec3(2.2))*2.417*k[6];
q=(s-vec2(0.,168.))/vec2(1328.,832.);if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.)c+=pow(texture(u7,q).rgb,vec3(2.2))*6.000*k[7];
q=(s-vec2(480.,288.))/vec2(1120.,528.);if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.)c+=pow(texture(u8,q).rgb,vec3(2.2))*0.782*k[8];
q=(s-vec2(472.,640.))/vec2(744.,232.);if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.)c+=pow(texture(u9,q).rgb,vec3(2.2))*6.000*k[9];
return c;}
const float X[18]=float[18](0.0000,0.0275,0.0902,0.1647,0.2353,0.2941,0.3412,0.3882,0.4353,0.4824,0.5294,0.5843,0.6392,0.7020,0.7686,0.8353,0.9137,1.0000);const float Y[18]=float[18](0.0000,0.0353,0.0902,0.1529,0.2196,0.2824,0.3412,0.4039,0.4706,0.5294,0.5922,0.6588,0.7176,0.7804,0.8392,0.9020,0.9765,1.0000);float lu(float v){for(int i=1;i<18;i++)if(v<=X[i])return mix(Y[i-1],Y[i],(v-X[i-1])/(X[i]-X[i-1]));return 1.;}
void main(){vec3 c=lumina()*exp2(.85);
c=mat3(.6274,.0691,.0164,.3293,.9195,.0880,.0433,.0113,.8956)*c;
c=mat3(.856627153315983,.137318972929847,.11189821299995,.0951212405381588,.761241990602591,.0767994186031903,.0482516061458583,.101439036467562,.811302368396859)*c;
c=clamp((log2(max(c,vec3(1e-10)))+12.47393)/16.5,0.,1.);vec3 x2=c*c,x4=x2*x2;
c=15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232;
c=pow(max(c,0.),vec3(1.2));
c=mat3(1.1271005818144368,-.1413297634984383,-.14132976349843826,-.11060664309660323,1.157823702216272,-.11060664309660294,-.016493938717834573,-.016493938717834257,1.2519364065950405)*c;
c=pow(max(c,0.),vec3(2.2));c=mat3(1.6605,-.1246,-.0182,-.5876,1.1329,-.1006,-.0728,-.0083,1.1187)*c;c=clamp(c,0.,1.);
c=mix(1.055*pow(c,vec3(1./2.4))-.055,c*12.92,vec3(lessThanEqual(c,vec3(.0031308))));
c=vec3(lu(c.r),lu(c.g),lu(c.b));float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;o=vec4(c+g/255.,1);}`));
gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.error(gl.getProgramInfoLog(p));fara();return}gl.useProgram(p);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
N.forEach((n,i)=>gl.uniform1i(gl.getUniformLocation(p,'u'+i),i));const uk=gl.getUniformLocation(p,'k[0]');
const lin=matchMedia('(prefers-reduced-motion:reduce)').matches,but=[...R.querySelectorAll('[data-l]')],reg=R.querySelector('input'),temp=[...R.querySelectorAll('[data-t]')];
const on={princ:0,lucru:0,accent:0,seara:0,ext:0},v={princ:0,lucru:0,accent:0,seara:0,ext:0,t:0},niv={princ:1,lucru:1,accent:.4,seara:.25,ext:.5}/* propunerea lui Sebastian, 30.12 */,nume=R.querySelector('.cl-rn'),proc=R.querySelector('output'),tot=R.querySelector('.cl-tot');let sel=null,imp=false,t=0,gata=false,ultim=0,merge=false;
const desen=()=>{const w=Math.min(1110,Math.round(cv.clientWidth*Math.min(2,devicePixelRatio||1)))||2,h=Math.round(w*2/3);if(cv.width!==w){cv.width=w;cv.height=h}gl.viewport(0,0,w,h);
 const T=[1.08-.26*v.t,.97+.12*v.t,.66+1.29*v.t],U=[1,1,1],A=[2.7-1.7*v.t,1.02-.02*v.t,.5+.5*v.t],K=new Float32Array(N.length*3);N.forEach((n,i)=>{const e=n==='alee'||n==='ter'||n==='pisc'?v.ext:v[n],m=e===undefined?(FU[n]||1):e*ZI[n],Q=e===undefined?U:n==='pisc'?A:T;for(let j=0;j<3;j++)K[i*3+j]=m*Q[j]});gl.uniform3fv(uk,K);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
const pas=a=>{const d=Math.min(60,a-ultim);ultim=a;let m=false;const F=1-Math.exp(-d/210);const L={t};for(const k in on)L[k]=on[k]?Math.pow(niv[k],.8):0;for(const k in L){const x=L[k]-v[k];if(Math.abs(x)>.0004){v[k]=lin?L[k]:v[k]+x*F;m=true}else v[k]=L[k]}if(gata)desen();if(m)requestAnimationFrame(pas);else merge=false};
const misca=()=>{if(!merge){merge=true;ultim=performance.now();requestAnimationFrame(pas)}};
const pune=(k,x)=>{on[k]=x?1:0;const b=but.find(e=>e.dataset.l===k);b.setAttribute('aria-pressed',!!x);arata();misca()};
const arata=()=>{const toate=but.every(b=>on[b.dataset.l]);if(!toate)imp=false;if(sel&&!on[sel])sel=null;tot.hidden=!toate;tot.setAttribute('aria-pressed',imp);but.forEach(b=>{const k=b.dataset.l;b.classList.toggle('sel',imp||k===sel);b.style.setProperty('--n',on[k]?Math.round(niv[k]*100)+'%':'0%')});const k=sel||(imp?'princ':null),p=k?Math.round(niv[k]*100):100;nume.textContent=imp?'Toate':k?but.find(b=>b.dataset.l===k).textContent:'Intensitate';proc.textContent=k?p+'%':'';reg.disabled=!k;reg.value=Math.round(1000*Math.pow((p-1)/99,1/2.2));reg.setAttribute('aria-valuetext',p+'%');reg.setAttribute('aria-label','Intensitate: '+nume.textContent)};
let ceas=[];const stop=()=>{ceas.forEach(clearTimeout);ceas=[]};
but.forEach(b=>b.addEventListener('click',()=>{stop();const k=b.dataset.l;if(imp){imp=false;sel=k;arata();return}if(on[k]&&sel!==k){sel=k;arata();return}const x=!on[k];sel=x?k:Object.keys(on).filter(z=>z!==k&&on[z]).pop()||null;pune(k,x)}));
tot.addEventListener('click',()=>{stop();imp=!imp;if(!sel)sel='princ';arata()});
reg.addEventListener('input',()=>{stop();const pr=Math.max(1,Math.round(1+99*Math.pow(reg.value/1000,2.2)));for(const k in niv)if(imp||k===sel)niv[k]=pr/100;const poz=reg.value;arata();reg.value=poz;misca()});
temp.forEach(b=>b.addEventListener('click',()=>{stop();t=+b.dataset.t;temp.forEach(e=>e.setAttribute('aria-pressed',e===b));misca()}));
const img=u=>new Promise((k,n)=>{const i=new Image();i.onload=()=>k(i);i.onerror=n;i.src='casa3d/lumini/'+u+'.webp'});
const porneste=async()=>{const L=await Promise.all(N.map(img));gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);L.forEach((im,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b)});gata=true;R.classList.add('gata');desen()};
const intro=()=>{['ext','princ','lucru','accent','seara'].forEach((k,i)=>ceas.push(setTimeout(()=>pune(k,1),500+i*750)));ceas.push(setTimeout(()=>{pune('princ',0);pune('lucru',0);sel='seara';arata()},5600))};
new ResizeObserver(()=>gata&&desen()).observe(cv);cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gata=false;fara()});arata();window.__cl={pune,stop,niv};
const o=new IntersectionObserver(e=>{if(e.some(z=>z.isIntersecting)){o.disconnect();porneste().then(()=>{const u=new IntersectionObserver(x=>{if(x.some(z=>z.isIntersecting)){u.disconnect();intro()}},{threshold:.4});u.observe(cv)}).catch(fara)}},{rootMargin:'600px'});o.observe(R)})();
