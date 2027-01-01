'use strict';
/* LEGĂTURA CU DATELE, varianta de probă: totul stă doar în telefonul celui care încearcă.
   În aplicația firmei, același obiect LEG se leagă de listele reale (rapoarte, cereriSantier, problemeSantier, concedii, mediaSantier). */
const LEG=(()=>{
 const K='probaElectrician1',AZI='2027-01-11',uid=()=>Math.random().toString(36).slice(2,10);
 const ap=(e,n)=>({id:e+n,nume:'Ap. '+n});
 const start=()=>({sosiri:{},ciorna:null,cereriSantier:[{id:'c1',santierId:'livada',denumire:'Doze de aparat',cantitate:40,um:'buc',data:'2027-01-08',status:'Aprobată',cerutDe:'Andrei',cerutId:'u1'}],problemeSantier:[{id:'q1',santierId:'livada',intrebare:'Unde montăm tabloul de la etajul 2?',raspunsuri:[{id:'r1',text:'Pe hol, lângă ușa de la intrare.',autorNume:'Sebastian',corect:true}],status:'rezolvat',creatDe:'Andrei',creatId:'u1',data:'2027-01-07'}],concedii:[],mediaSantier:[],
  rapoarte:[{id:'r8',santierId:'livada',data:'2027-01-08',oraInceput:'08:00',oraSfarsit:'17:00',persoane:['Andrei','Mihai','Radu'].map(n=>({id:n,nume:n,oraInceput:'08:00',oraSfarsit:'17:00'})),explicatii:'',materialeFolosite:[],pozitiiExecutate:[],tipuriLucrari:[],timpNeproductiv:[],lucrariApartamente:[{id:'g1',persoaneNume:['Andrei','Mihai','Radu'],persoanaNume:'Andrei, Mihai, Radu',etajId:'e1',apartamenteIds:['e11'],ore:'',lucrari:[{id:'w1',denumire:'Montaj tub copex 20 mm',cantitate:85,um:'m'},{id:'w2',denumire:'Montaj doze de aparat',cantitate:22,um:'buc'}]}],trimisDe:'Andrei',verificat:{de:'Sebastian'}}]});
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
  ia:k=>D[k],pune(k,v){D[k]=v;tine()},anunta(){},async urcaPoza(f){return URL.createObjectURL(f)},reset(){try{localStorage.removeItem(K)}catch(e){}D=start()}};
})();
