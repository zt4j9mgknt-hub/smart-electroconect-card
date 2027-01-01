'use strict';
/* LEGĂTURA CU DATELE, varianta de probă: totul stă doar în telefonul celui care încearcă.
   În aplicația firmei, același obiect LEG se leagă de listele reale (rapoarte, cereriSantier, problemeSantier, concedii, mediaSantier). */
const LEG=(()=>{
 const K='probaElectrician2',AZI='2027-01-11',uid=()=>Math.random().toString(36).slice(2,10);
 /* copiată neschimbat din aplicația firmei, ca proba să unească rapoartele exact la fel */
 const numeCheieCO=s=>String(s||'').toLowerCase().trim(),personMinutes=()=>0;
function contopesteRapoarte(a, b) {
    const cheiaP = (p) => numeCheieCO(p && p.nume);
    const dupaNume = new Map();
    [...(a.persoane || []), ...(b.persoane || [])].forEach((p) => {
        const k = cheiaP(p);
        if (!k)
            return;
        if (!dupaNume.has(k))
            dupaNume.set(k, []);
        dupaNume.get(k).push(p);
    });
    const inMinute = (t) => { const [h, m] = String(t || '').split(':').map(Number); return (Number.isFinite(h) && Number.isFinite(m)) ? h * 60 + m : null; };
    const inCeas = (v) => String(Math.floor((v % 1440) / 60)).padStart(2, '0') + ':' + String(v % 60).padStart(2, '0');
    const pers = new Map();
    dupaNume.forEach((lista, k) => {
        const cuCeas = [], faraCeas = [];
        lista.forEach((p) => {
            const i = inMinute(p.oraInceput), f = inMinute(p.oraSfarsit);
            if (i === null || f === null) {
                faraCeas.push(p);
                return;
            }
            cuCeas.push({ p, a: i, b: f <= i ? f + 1440 : f });
        });
        cuCeas.sort((x, y) => x.a - y.a);
        const unite = [];
        cuCeas.forEach((x) => {
            const ultim = unite[unite.length - 1];
            if (ultim && x.a <= ultim.b)
                ultim.b = Math.max(ultim.b, x.b);
            else
                unite.push({ p: x.p, a: x.a, b: x.b });
        });
        const iesire = unite.map((u) => ({ ...u.p, oraInceput: inCeas(u.a), oraSfarsit: inCeas(u.b) }));
        if (!iesire.length && faraCeas.length) {
            const celMaiMare = faraCeas.slice().sort((x, y) => personMinutes(y) - personMinutes(x))[0];
            iesire.push({ ...celMaiMare });
        }
        pers.set(k, iesire);
    });
    const uneste = (arr1, arr2, cheie) => {
        const out = [], vaz = new Set();
        [...(arr1 || []), ...(arr2 || [])].forEach((x) => {
            const k = cheie(x);
            if (!k || vaz.has(k))
                return;
            vaz.add(k);
            out.push(x);
        });
        return out;
    };
    const mat = [];
    [...(a.materialeFolosite || []), ...(b.materialeFolosite || [])].forEach((m) => {
        const k = String(m.denumire || '').toLowerCase().trim() + '|' + String(m.um || '').toLowerCase().trim();
        const ex = mat.find((x) => String(x.denumire || '').toLowerCase().trim() + '|' + String(x.um || '').toLowerCase().trim() === k);
        if (ex) {
            ex.cantitate = (Number(ex.cantitate) || 0) + (Number(m.cantitate) || 0);
        }
        else
            mat.push({ ...m, id: m.id || uid() });
    });
    const expl = [a.explicatii, b.explicatii].map((x) => String(x || '').trim()).filter(Boolean);
    return {
        ...a,
        oraInceput: (String(a.oraInceput || '99:99') < String(b.oraInceput || '99:99')) ? a.oraInceput : b.oraInceput,
        oraSfarsit: (String(a.oraSfarsit || '00:00') > String(b.oraSfarsit || '00:00')) ? a.oraSfarsit : b.oraSfarsit,
        etapaId: a.etapaId || b.etapaId,
        persoane: Array.from(pers.values()).flat(),
        tipuriLucrari: uneste(a.tipuriLucrari, b.tipuriLucrari, (t) => String(t.denumire || '').toLowerCase().trim()),
        materialeFolosite: mat,
        pozitiiExecutate: [...(a.pozitiiExecutate || []), ...(b.pozitiiExecutate || [])],
        lucrariApartamente: [...(a.lucrariApartamente || []), ...(b.lucrariApartamente || [])],
        timpNeproductiv: uneste(a.timpNeproductiv, b.timpNeproductiv, (t) => String(t.categorie || '') + '|' + String(t.minute || '') + '|' + String(t.nota || '').toLowerCase().trim() + '|' + (Array.isArray(t.persoane) ? t.persoane.slice().sort().join(',') : '')),
        explicatii: [...new Set(expl)].join('\n'),
    };
}
 const ap=(e,n)=>({id:e+n,nume:'Ap. '+n});
 const start=()=>({sosiri:{},ciorna:null,cereriSantier:[{id:'c1',santierId:'livada',denumire:'Doze de aparat',cantitate:40,um:'buc',data:'2027-01-08',status:'Aprobată',cerutDe:'Andrei',cerutId:'u1'}],problemeSantier:[{id:'q1',santierId:'livada',intrebare:'Unde montăm tabloul de la etajul 2?',raspunsuri:[{id:'r1',text:'Pe hol, lângă ușa de la intrare.',autorNume:'Sebastian',corect:true}],status:'rezolvat',creatDe:'Andrei',creatId:'u1',data:'2027-01-07'}],concedii:[],mediaSantier:[],
  rapoarte:[{id:'r8',santierId:'livada',data:'2027-01-08',oraInceput:'08:00',oraSfarsit:'17:00',persoane:['Andrei','Mihai','Radu'].map(n=>({id:n,nume:n,oraInceput:'08:00',oraSfarsit:'17:00'})),explicatii:'',materialeFolosite:[],pozitiiExecutate:[],tipuriLucrari:[],timpNeproductiv:[],lucrariApartamente:[{id:'g1',persoaneNume:['Andrei','Mihai','Radu'],persoanaNume:'Andrei, Mihai, Radu',etajId:'e1',apartamenteIds:['e11'],ore:'',lucrari:[{id:'w1',denumire:'Montaj tub copex 20 mm',cantitate:85,um:'m'},{id:'w2',denumire:'Montaj doze de aparat',cantitate:22,um:'buc'}]}],trimisDe:'Andrei',trimisId:'u1',verificat:{de:'Sebastian'}},
   {id:'r9',santierId:'ionescu',data:AZI,oraInceput:'08:00',oraSfarsit:'16:00',persoane:[{id:'i1',nume:'Ioana',oraInceput:'08:00',oraSfarsit:'16:00'}],explicatii:'',materialeFolosite:[],pozitiiExecutate:[],tipuriLucrari:[{id:'t1',denumire:'Tras cablu, 60 m',lucrare:'Tras cablu',cantitate:60,um:'m'}],timpNeproductiv:[],lucrariApartamente:[],trimisDe:'Ioana',trimisId:'u5'}]});
 let D;try{D=JSON.parse(localStorage[K])}catch(e){}if(!D||!D.rapoarte)D=start();
 const tine=()=>{try{localStorage[K]=JSON.stringify({...D,mediaSantier:[]})}catch(e){}};
 return{proba:true,uid,azi:()=>AZI,ora:()=>new Date().toLocaleTimeString('ro-RO',{hour:'2-digit',minute:'2-digit'}),eu:{id:'u1',nume:'Andrei',rol:'Electrician',zileConcediu:14},
  santiere:[
   {id:'livada',nume:'Blocul Livada',modFacturare:'pozitie_propriu',echipa:['Andrei','Mihai','Radu','Dan'],structura:[{id:'e1',nume:'Etaj 1',apartamente:[ap('e1',1),ap('e1',2),ap('e1',3),ap('e1',4)]},{id:'e2',nume:'Etaj 2',apartamente:[ap('e2',5),ap('e2',6),ap('e2',7),ap('e2',8)]}],pozitii:[['p1','Montaj tub copex 20 mm','m'],['p2','Tras cablu 3×1,5','m'],['p3','Tras cablu 3×2,5','m'],['p4','Montaj doze de aparat','buc'],['p5','Montaj tablou electric','buc'],['p6','Montaj prize','buc'],['p7','Montaj întrerupătoare','buc']].map(p=>({id:p[0],denumire:p[1],um:p[2]}))},
   {id:'ionescu',nume:'Casa Ionescu',modFacturare:'real_executat',echipa:['Andrei','Ioana','Paul'],structura:[],pozitii:[]}],
  lucrariUzuale:[['Tras cablu','m'],['Montaj tub copex','m'],['Montaj doze','buc'],['Montaj prize','buc'],['Montaj întrerupătoare','buc'],['Montaj corpuri de iluminat','buc'],['Legături în tablou','buc']].map(x=>({denumire:x[0],um:x[1]})),
  materiale:[['Cablu 3×1,5','m'],['Cablu 3×2,5','m'],['Tub copex 20 mm','m'],['Doze de aparat','buc'],['Cleme','buc'],['Siguranțe 16 A','buc']].map(x=>({denumire:x[0],um:x[1]})),
  categoriiTimp:[['deplasare','Deplasare între șantiere'],['aprovizionare','Aprovizionare'],['asteptare','Așteptare front de lucru'],['discutii','Discuții pe șantier'],['remediere','Refacere'],['curatenie','Curățenie și organizare'],['utilaj','Defecțiune mașină sau utilaj'],['vreme','Vreme rea'],['curent','Fără curent sau apă'],['acces','Nu am putut intra'],['altele','Altceva']],
  tipuriConcediu:["Concediu de odihnă","Concediu medical","Boală profesională","Accident de muncă","Maternitate","Program redus maternitate","Program redus boală","Fără plată","Obligații cetățenești","Absențe nemotivate"],
  ia:k=>D[k],pune(k,v){D[k]=v;tine()},contopeste:contopesteRapoarte,anunta(){},async urcaPoza(f){return URL.createObjectURL(f)},reset(){try{localStorage.removeItem(K)}catch(e){}D=start()}};
})();
