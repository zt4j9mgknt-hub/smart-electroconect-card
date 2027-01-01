'use strict';
/* ECRANUL ELECTRICIANULUI. Nu știe de server: citește și scrie doar prin LEG.
   Înregistrările au aceeași formă ca în aplicația firmei, ca să intre neschimbate în devize și pontaj. */
(() => {
const $ = (s) => document.querySelector(s), L = LEG, uid = L.uid;
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const I = (n, c = '') => `<svg class="${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const nr = (v) => { const n = parseFloat(String(v ?? '').replace(/\s/g, '').replace(',', '.')); return Number.isFinite(n) && n > 0 ? n : 0; };
const ro = (n) => String(Math.round(n * 100) / 100).replace('.', ',');
const ziua = (iso, o = { weekday: 'long', day: 'numeric', month: 'long' }) => { const t = new Date(iso + 'T12:00').toLocaleDateString('ro-RO', o); return t[0].toUpperCase() + t.slice(1); };
const minute = (h) => { const [a, b] = String(h || '').split(':').map(Number); return Number.isFinite(a) && Number.isFinite(b) ? a * 60 + b : null; };
/* ca în aplicație: pauza de la 12 la 13 se scade doar cât se suprapune cu programul */
const lucrat = (p) => { const a = minute(p.oraInceput), b0 = minute(p.oraSfarsit); if (a == null || b0 == null || a === b0) return 0; const b = b0 < a ? b0 + 1440 : b0; let m = b - a; for (const z of [0, 1440]) m -= Math.max(0, Math.min(b, 780 + z) - Math.max(a, 720 + z)); return m; };
const oreT = (m) => { const h = Math.floor(m / 60), r = m % 60; return (h === 1 ? '1 oră' : h + ' ore') + (r ? ` și ${r} min` : ''); };
const cant = (w) => nr(w.cantitate) ? `${ro(nr(w.cantitate))} ${w.um}` : 'fără cantitate';
const sant = (id) => L.santiere.find((s) => s.id === id) || L.santiere[0];
const areS = (s) => !!(s.structura && s.structura.length);
const areMat = (s) => !areS(s) && ['pozitie_propriu', 'real_executat'].includes(s.modFacturare);
const apart = (s, id) => { for (const e of s.structura || []) { const a = e.apartamente.find((x) => x.id === id); if (a) return { e, a }; } return null; };
/* un singur raport pe șantier și zi; fiecare coleg își are partea lui în `parti`, iar raportul e suma lor */
const raportZi = (sid, zi) => L.ia('rapoarte').find((r) => r.santierId === sid && r.data === zi);
const suntIn = (r) => !!r && r.persoane.some((p) => p.nume === L.eu.nume);
const raportul = (sid) => { const r = raportZi(sid, L.azi()); return suntIn(r) ? r : undefined; };
const partile = (r) => r ? r.parti || [{ ...r, autor: r.trimisDe, autorId: r.trimisId }] : [];
const parteaMea = (r) => partile(r).find((p) => p.autorId === L.eu.id);
const nume = (l) => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' și ' + l.at(-1);
const autori = (r) => nume(partile(r).map((p) => p.autorId === L.eu.id ? 'tine' : p.autor));
function unite(p) {
    const r = p.slice(1).reduce((a, b) => L.contopeste(a, b), p[0]), t = [];
    /* aceeași lucrare trecută de doi colegi se adună; regula veche o păstra pe prima */
    p.forEach((x) => x.tipuriLucrari.forEach((w) => { const n = w.lucrare || w.denumire, e = t.find((y) => y.lucrare === n && y.um === w.um); if (e) { e.cantitate = (nr(e.cantitate) + nr(w.cantitate)) || ''; e.denumire = e.cantitate ? `${n}, ${cant(e)}` : n; } else t.push({ ...w, lucrare: n }); }));
    return { ...r, tipuriLucrari: t };
}
/* ce au trecut deja alți colegi azi, la aceeași lucrare și în același loc */
function dejaTrecut(c, ap, den) {
    return partile(raportZi(c.santierId, c.data)).filter((p) => p.autorId !== L.eu.id).map((p) => { const l = ap ? p.lucrariApartamente.filter((g) => g.apartamenteIds.includes(ap)).flatMap((g) => g.lucrari) : [...p.pozitiiExecutate, ...p.tipuriLucrari]; const x = l.filter((w) => (w.lucrare || w.denumire) === den && nr(w.cantitate)); return x.length ? `${p.autor} a trecut ${cant({ cantitate: x.reduce((s, w) => s + nr(w.cantitate), 0), um: x[0].um })}` : ''; }).filter(Boolean).join(', ');
}

let d = L.ia('ciorna'), deschis = '', cer = [], cerS = L.santiere[0].id, intrS = L.santiere[0].id, ocupat = false;
const tine = () => L.pune('ciorna', d);
/* ce ore are deja omul în raportul de azi, ca a doua trecere să nu i le schimbe */
const omNou = (sid, n) => { const p = raportZi(sid, L.azi())?.persoane.find((x) => x.nume === n); return { id: uid(), nume: n, ...(p ? { oraInceput: p.oraInceput, oraSfarsit: p.oraSfarsit } : {}) }; };
function ciornaNoua(sid, mod) {
    let m = mod; try { m = m || localStorage.raportPentru; } catch (e) { }
    const azi = raportZi(sid, L.azi()), s = sant(sid), ult = L.ia('rapoarte').filter((r) => r.santierId === sid).sort((a, b) => a.data < b.data ? 1 : -1)[0];
    const n = m === 'mine' || azi ? [L.eu.nume] : ult ? ult.persoane.map((p) => p.nume) : [L.eu.nume];
    return { id: uid(), mod: m === 'mine' ? 'mine' : 'echipa', santierId: sid, data: L.azi(), oraInceput: '08:00', oraSfarsit: '17:00', persoane: s.echipa.filter((x) => n.includes(x)).map((x) => omNou(sid, x)), aparts: [], lucrari: [], q: {}, mat: [], note: '', timp: [] };
}
/* ciorna → raportul, exact cum îl salvează formularul de acum */
function raportDin(c) {
    const s = sant(c.santierId), pers = c.persoane.map((p) => ({ id: p.id, nume: p.nume, oraInceput: p.oraInceput || c.oraInceput, oraSfarsit: p.oraSfarsit || c.oraSfarsit })), nume = pers.map((p) => p.nume);
    const w = (l, k) => ({ id: uid(), denumire: l.denumire, cantitate: nr(c.q[k + '|' + l.denumire]) || '', um: l.um });
    const r = { id: c.id, santierId: c.santierId, data: c.data, oraInceput: c.oraInceput, oraSfarsit: c.oraSfarsit, etapaId: '', persoane: pers, explicatii: c.note.trim(), materialeFolosite: [], pozitiiExecutate: [], tipuriLucrari: [], lucrariApartamente: [], timpNeproductiv: c.timp.map((t) => ({ ...t, persoane: t.persoane.filter((n) => nume.includes(n)) })).filter((t) => t.persoane.length) };
    if (areS(s)) r.lucrariApartamente = c.aparts.map((id) => ({ id: uid(), persoaneNume: nume, persoanaNume: nume.join(', '), etajId: apart(s, id).e.id, apartamenteIds: [id], ore: '', lucrari: ((l) => { const p = l.filter((x) => x.cantitate || !c.aparts.some((y) => nr(c.q[y + '|' + x.denumire]))); return p.length ? p : l; })(c.lucrari.map((l) => w(l, id))) }));
    else c.lucrari.forEach((l) => { const x = w(l, ''), p = (s.pozitii || []).find((y) => y.denumire === l.denumire); if (p) r.pozitiiExecutate.push({ ...x, pozitieId: p.id }); else r.tipuriLucrari.push({ ...x, lucrare: x.denumire, denumire: x.cantitate ? `${x.denumire}, ${cant(x)}` : x.denumire }); });  /* rubrica veche arată doar denumirea, deci cantitatea se scrie și acolo */
    if (areMat(s)) r.materialeFolosite = c.mat.map((m) => ({ id: uid(), denumire: m.denumire, cantitate: nr(c.q['mat|' + m.denumire]) || '', um: m.um }));
    return r;
}
function ciornaDin(r, rid) {
    const c = { ...ciornaNoua(r.santierId), id: r.id, rid, mod: r.persoane.length === 1 && r.persoane[0].nume === L.eu.nume ? 'mine' : 'echipa', data: r.data, editez: true, oraInceput: r.oraInceput, oraSfarsit: r.oraSfarsit, note: r.explicatii, timp: r.timpNeproductiv, persoane: r.persoane.map((p) => ({ ...p })) };
    const ia = (x0, k) => { const x = { ...x0, denumire: x0.lucrare || x0.denumire }; if (!c.lucrari.some((l) => l.denumire === x.denumire)) c.lucrari.push({ denumire: x.denumire, um: x.um }); c.q[k + '|' + x.denumire] = ro(nr(x.cantitate)).replace(/^0$/, ''); };
    r.lucrariApartamente.forEach((g) => { c.aparts.push(g.apartamenteIds[0]); g.lucrari.forEach((x) => ia(x, g.apartamenteIds[0])); });
    [...r.pozitiiExecutate, ...r.tipuriLucrari].forEach((x) => ia(x, ''));
    r.materialeFolosite.forEach((m) => { c.mat.push({ denumire: m.denumire, um: m.um }); c.q['mat|' + m.denumire] = nr(m.cantitate) ? ro(nr(m.cantitate)) : ''; });
    return c;
}

const rand = (h, i, b, s = '') => `<button class="r" data-h="${h}">${I(i)}<span><b>${esc(b)}</b>${s ? `<small>${esc(s)}</small>` : ''}</span>${I('dr', 's')}</button>`;
const fix = (i, b, s = '', v = '') => `<div class="r">${I(i)}<span><b>${esc(b)}</b>${s ? `<small>${esc(s)}</small>` : ''}</span>${v ? `<span class="v">${v}</span>` : ''}</div>`;
const sus = (t, s = '') => `<div class="cap"><button class="ic" data-a="inapoi" aria-label="Înapoi">${I('st')}</button></div><h1>${esc(t)}</h1>${s ? `<p class="sub">${esc(s)}</p>` : ''}`;
const logo = `<div class="cap"><img class="li" src="logo-inchis.svg" alt="Smart Electroconect"><img class="lo" src="logo-alb.svg" alt="Smart Electroconect"></div>`;
const past = (l, on, a) => `<div class="al">${l.map(([v, t]) => `<button class="${on(v) ? 'a' : ''}" aria-pressed="${!!on(v)}" data-a="${a}" data-v="${esc(v)}">${esc(t)}</button>`).join('')}</div>`;
const nou = (id, a, t) => `<label for="${id}">${t}</label><div class="nou"><input type="text" id="${id}" maxlength="80"><button class="bt g" data-a="${a}">Adaug</button></div>`;
const camera = (t) => `<label class="bt g" style="cursor:pointer">${ocupat ? 'Se încarcă…' : t}<input class="an" type="file" accept="image/*" multiple data-poza></label>`;
const poze = (rid) => { const p = L.ia('mediaSantier').filter((m) => m.raportId === rid); return p.length ? `<div class="pz">${p.map((m) => `<img src="${esc(m.url)}" alt="${esc(m.nume)}">`).join('')}</div>` : ''; };
const alegeS = (cur, a) => L.santiere.length > 1 ? past(L.santiere.map((s) => [s.id, s.nume]), (v) => v === cur, a) : '';
const rc = (k, t, um, deja) => `<div class="ct"><span>${esc(t)}${deja ? `<small style="display:block;color:var(--cu2);font-size:14px">${esc(deja)}</small>` : ''}</span><input type="text" inputmode="decimal" autocomplete="off" aria-label="Cantitate, ${esc(t)}" data-q="${esc(k)}" value="${esc(d.q[k] ?? '')}"><i>${esc(um)}</i></div>`;

/* colegul e deja trecut azi de altcineva */
const altPus = (n) => { const p = partile(raportZi(d.santierId, d.data)).find((x) => x.autorId !== L.eu.id && x.persoane.some((y) => y.nume === n)); return p ? `trecut de ${p.autor}` : ''; };
const PASI = {
    oameni: { t: 'Cine a lucrat azi?', ok: () => d.persoane.length ? (d.persoane.every((p) => lucrat({ oraInceput: p.oraInceput || d.oraInceput, oraSfarsit: p.oraSfarsit || d.oraSfarsit })) ? '' : 'Verifică orele, nu sunt completate corect.') : 'Alege cine a lucrat.',
        h: () => `${d.editez ? '' : alegeS(d.santierId, 'rSant')}<h2 style="margin-top:22px">Pentru cine faci raportul?</h2><div style="margin-top:-8px">${past([['mine', 'Doar pentru mine'], ['echipa', 'Pentru echipă']], (v) => v === d.mod, 'mod')}</div><div style="height:10px"></div><div class="ore"><label>De la<input type="time" data-o="oraInceput" value="${d.oraInceput}"></label><label>Până la<input type="time" data-o="oraSfarsit" value="${d.oraSfarsit}"></label></div><p class="sub" style="font-size:14px">Pauza de la 12 la 13 se scade singură.</p><div style="margin-top:14px">${d.mod === 'mine' ? '' : [...new Set([...sant(d.santierId).echipa, ...d.persoane.map((p) => p.nume)])].map((n) => { const p = d.persoane.find((x) => x.nume === n), al = p ? '' : altPus(n), o = p && { oraInceput: p.oraInceput || d.oraInceput, oraSfarsit: p.oraSfarsit || d.oraSfarsit }; return `<div class="om"><button class="${p ? 'da' : ''}" role="checkbox" aria-checked="${!!p}" data-a="om" data-v="${esc(n)}"><span class="bf">${I('bifa')}</span>${esc(n)}<small>${p ? oreT(lucrat(o)) : esc(al)}</small></button>${p ? (deschis === n ? `<div class="ore"><label>De la<input type="time" data-o="oraInceput" data-n="${esc(n)}" value="${o.oraInceput}"></label><label>Până la<input type="time" data-o="oraSfarsit" data-n="${esc(n)}" value="${o.oraSfarsit}"></label></div>` : `<button class="leg" style="margin-left:40px;padding:0" data-a="alteOre" data-v="${esc(n)}">Alte ore</button>`) : ''}</div>`; }).join('')}</div>` },
    unde: { t: 'Unde ați lucrat?', ok: () => d.aparts.length ? '' : 'Alege cel puțin un apartament.',
        h: () => sant(d.santierId).structura.map((e) => `<h2>${esc(e.nume)}</h2>${past(e.apartamente.map((a) => [a.id, a.nume]), (v) => d.aparts.includes(v), 'apart')}`).join('') },
    ce: { t: 'Ce ați lucrat?', ok: () => d.lucrari.length ? '' : 'Alege cel puțin o lucrare.',
        h: () => { const s = sant(d.santierId), l = (s.pozitii || []).length ? s.pozitii : L.lucrariUzuale; return past([...l, ...d.lucrari.filter((x) => !l.some((y) => y.denumire === x.denumire))].map((x) => [x.denumire, x.denumire]), (v) => d.lucrari.some((x) => x.denumire === v), 'lucrare') + nou('altaL', 'altaLucrare', 'Altă lucrare'); } },
    cat: { t: 'Cât ați făcut?', ok: () => '',
        h: () => { const s = sant(d.santierId), g = areS(s) ? d.aparts : ['']; return g.map((id, i) => `${id ? `<h2>${esc(apart(s, id).a.nume)}, ${esc(apart(s, id).e.nume.toLowerCase())}</h2>` : '<div style="height:18px"></div>'}${d.lucrari.map((l) => rc(id + '|' + l.denumire, l.denumire, l.um, dejaTrecut(d, id, l.denumire))).join('')}${i ? `<button class="leg" data-a="laFel" data-v="${id}">La fel ca la ${esc(apart(s, g[0]).a.nume)}</button>` : ''}`).join('') + (g.some((id) => d.lucrari.some((l) => dejaTrecut(d, id, l.denumire))) ? '<p class="at">Scrie doar ce nu este trecut deja. Cantitățile se adună.</p>' : '') + (g.length > 1 ? '<p class="sub" style="font-size:14px">Ce nu s-a făcut într-un apartament rămâne necompletat.</p>' : ''); } },
    mat: { t: 'Ce materiale ați folosit?', ok: () => '',
        h: () => `<p class="sub">Dacă nu ați folosit, mergi mai departe.</p>${past([...L.materiale, ...d.mat.filter((x) => !L.materiale.some((y) => y.denumire === x.denumire))].map((x) => [x.denumire, x.denumire]), (v) => d.mat.some((x) => x.denumire === v), 'material')}${d.mat.length ? '<div style="height:14px"></div>' + d.mat.map((m) => rc('mat|' + m.denumire, m.denumire, m.um)).join('') : ''}${nou('altM', 'altMaterial', 'Alt material')}` },
    rest: { t: 'Mai e ceva de adăugat?', ok: () => '',
        h: () => `<p class="sub">Toate sunt opționale.</p>${camera('Adaug fotografii')}${poze(d.rid || d.id)}<label>Observații<textarea data-note maxlength="1000">${esc(d.note)}</textarea></label><h2>Timp pierdut</h2>${d.timp.map((t) => `<div class="ct"><span>${esc(t.persoane[0])}, ${oreT(t.minute)}<br><small style="color:var(--mut)">${esc((L.categoriiTimp.find((c) => c[0] === t.categorie) || [])[1])}</small></span><button data-a="timpSterg" data-v="${t.id}" aria-label="Scot">×</button></div>`).join('')}${deschis === 'timp' ? `<label>Cine<select id="tC">${d.persoane.map((p) => `<option>${esc(p.nume)}</option>`).join('')}</select></label><label>Din ce cauză<select id="tK">${L.categoriiTimp.map((c) => `<option value="${c[0]}">${esc(c[1])}</option>`).join('')}</select></label><label>Cât<select id="tM">${[15, 30, 45, 60, 90, 120, 180, 240, 300, 360, 420, 480].map((m) => `<option value="${m}">${m < 60 ? m + ' min' : oreT(m)}</option>`).join('')}</select></label><button class="bt g" data-a="timpAdaug">Adaug</button>` : `<button class="leg" data-a="timp">Adaug timp pierdut</button>`}` },
    gata: { t: 'Verifică și trimite', ok: () => '', h: () => { const r = { ...raportDin(d), rid: d.rid }, l = lipsa(); return rezumat(r) + (l.length ? `<p class="at">Nu ai trecut cantitatea la: ${esc(l.join(', '))}. Poți trimite și așa, dar lucrarea aceasta nu va apărea în deviz.</p>` : ''); } }
};
/* lucrările alese care nu au nicio cantitate, nicăieri */
const lipsa = () => { const g = areS(sant(d.santierId)) ? d.aparts : ['']; return d.lucrari.filter((l) => !g.some((id) => nr(d.q[id + '|' + l.denumire]))).map((l) => l.denumire); };
const ordine = () => { const s = sant(d.santierId); return ['oameni', ...(areS(s) ? ['unde'] : []), 'ce', 'cat', ...(areMat(s) ? ['mat'] : []), 'rest', 'gata']; };
function rezumat(r) {
    const s = sant(r.santierId), lu = [...r.pozitiiExecutate, ...r.tipuriLucrari], ph = L.ia('mediaSantier').filter((m) => m.raportId === (r.rid || r.id)).length;
    return `<h2>Echipa</h2>${r.persoane.map((p) => fix('oam', p.nume, `${p.oraInceput} – ${p.oraSfarsit}`, oreT(lucrat(p)))).join('')}${r.lucrariApartamente.map((g) => { const x = apart(s, g.apartamenteIds[0]); return `<h2>${esc(x.a.nume)}, ${esc(x.e.nume.toLowerCase())}</h2>${partile(r).length > 1 ? `<p class="sub" style="margin:0;font-size:14px">${esc(nume(g.persoaneNume))}</p>` : ''}${g.lucrari.map((w) => fix('plan', w.denumire, '', cant(w))).join('')}`; }).join('')}${lu.length ? `<h2>Lucrări</h2>${lu.map((w) => fix('plan', w.lucrare || w.denumire, '', cant(w))).join('')}` : ''}${r.materialeFolosite.length ? `<h2>Materiale</h2>${r.materialeFolosite.map((w) => fix('mat', w.denumire, '', cant(w))).join('')}` : ''}${r.timpNeproductiv.length ? `<h2>Timp pierdut</h2>${r.timpNeproductiv.map((t) => fix('con', t.persoane[0], (L.categoriiTimp.find((c) => c[0] === t.categorie) || [])[1], oreT(t.minute))).join('')}` : ''}${ph || r.explicatii ? `<h2>Altele</h2>${ph ? fix('foto', ph === 1 ? '1 fotografie' : ph + ' fotografii') : ''}${r.explicatii ? fix('intr', 'Observații', r.explicatii) : ''}` : ''}`;
}

const E = {
    acasa() {
        const s = L.santiere[0], o = L.ia('sosiri')[L.azi()] || {}, r = raportul(s.id), h = new Date().getHours(), col = s.echipa.filter((n) => n !== L.eu.nume), rasp = L.ia('problemeSantier').filter((q) => q.creatId === L.eu.id && q.raspunsuri.length);
        return `${logo}<h1>${h < 11 ? 'Bună dimineața' : h < 18 ? 'Bună ziua' : 'Bună seara'},<br>${esc(L.eu.nume)}</h1><p class="sub">${ziua(L.azi())}</p><div class="erou"><p class="cu">Azi lucrezi la</p><strong>${esc(s.nume)}</strong><p>Cu ${esc(col.slice(0, -1).join(', '))} și ${esc(col.at(-1))}</p>${o.sosire ? `<p class="ok" style="margin-top:12px">Ai ajuns la ${o.sosire}${o.plecare ? `, ai terminat la ${o.plecare}` : ''}</p>` : ''}${o.plecare ? '' : `<button class="bt" data-a="${o.sosire ? 'plec' : 'ajung'}">${o.sosire ? 'Am terminat lucrul' : 'Am ajuns pe șantier'}</button>`}</div><div class="gr">${[['raport', 'rap', r ? 'Raport trimis' : d ? 'Continuă raportul' : 'Raportul de azi'], ['foto', 'foto', 'Fotografie'], ['cer', 'mat', 'Cer materiale'], ['intreb', 'intr', 'Întreb șeful']].map((x) => `<button data-h="${x[0]}">${I(x[1])}${x[2]}</button>`).join('')}</div><div style="margin-top:10px">${rand('concediu', 'con', 'Concediu', 'Zile rămase: ' + L.eu.zileConcediu)}${rasp.length ? rand('intreb', 'intr', 'Ai primit răspuns', rasp.at(-1).raspunsuri.at(-1).text) : ''}</div>`;
    },
    raport(p) {
        if (!d) { const r = raportul(L.santiere[0].id); if (r) return E.r(r.id); d = ciornaNoua(L.santiere[0].id); tine(); }
        const o = ordine(), i = Math.min(o.length, Math.max(1, +p || 1)), x = PASI[o[i - 1]], ult = i === o.length;
        return `<div class="cap"><button class="ic" data-a="inapoi" aria-label="Înapoi">${I('st')}</button><p class="pas">${esc(sant(d.santierId).nume)}, pasul ${i} din ${o.length}</p></div><div class="bar" style="margin:0 0 24px"><i style="width:${i / o.length * 100}%"></i></div><h1>${x.t}</h1>${x.h()}<button class="bt" data-a="${ult ? 'trimit' : 'pas'}" data-v="${i}">${ult ? (d.editez ? 'Salvez modificările' : 'Trimit raportul') : 'Mai departe'}</button>${i === 1 ? '<button class="bt g" data-a="arunc">Renunț la raport</button>' : ''}`;
    },
    rapoarte() { const l = L.ia('rapoarte').slice().sort((a, b) => a.data < b.data ? 1 : -1), liber = L.santiere.filter((s) => !raportul(s.id)); return `${logo}<h1>Rapoarte</h1>${d ? rand('raport', 'rap', 'Raport început', sant(d.santierId).nume) : liber.map((s) => `<button class="r" data-a="incep" data-v="${s.id}">${I('rap')}<span><b>${esc(s.nume)}</b><small>${raportZi(s.id, L.azi()) ? `Trimis de ${esc(autori(raportZi(s.id, L.azi())))}, tu nu ești trecut` : 'De completat azi'}</small></span>${I('dr', 's')}</button>`).join('')}<h2>Trimise</h2>${l.map((r) => rand('r/' + r.id, 'rap', ziua(r.data), `${sant(r.santierId).nume}, ${r.verificat ? 'verificat' : 'trimis'}`)).join('')}`; },
    r(id) { const r = L.ia('rapoarte').find((x) => x.id === id); if (!r) return E.rapoarte(); return `${sus(sant(r.santierId).nume, ziua(r.data))}<p class="ok" style="margin-top:12px">${r.verificat ? 'Verificat de ' + esc(r.verificat.de) : 'Raport trimis de ' + esc(autori(r))}</p>${rezumat(r)}${poze(r.id)}${r.verificat ? '' : parteaMea(r) ? `<button class="bt g" data-a="modific" data-v="${r.id}">${partile(r).length > 1 ? 'Modific ce am trecut eu' : 'Modific raportul'}</button>` : r.data === L.azi() ? `<button class="bt g" data-a="incep" data-v="${r.santierId}">Adaug la raport</button>` : ''}`; },
    foto() { const r = raportul(L.santiere[0].id), id = r ? r.id : d ? d.rid || d.id : ''; return `${sus('Fotografie', sant(r ? r.santierId : d?.santierId).nume)}<p class="sub" style="margin-top:18px">Fotografiile se adaugă la raportul de azi.</p>${camera('Fac o fotografie')}${id ? poze(id) : ''}`; },
    cer() { const t = L.ia('cereriSantier').slice().reverse(); return `${sus('Cer materiale')}${alegeS(cerS, 'cSant')}${past([...L.materiale, ...cer.filter((x) => !L.materiale.some((y) => y.denumire === x.denumire))].map((x) => [x.denumire, x.denumire]), (v) => cer.some((x) => x.denumire === v), 'cMat')}${cer.length ? '<h2>Cât îți trebuie</h2>' + cer.map((m, i) => `<div class="ct"><span>${esc(m.denumire)}</span><input type="text" inputmode="decimal" autocomplete="off" aria-label="Cantitate, ${esc(m.denumire)}" data-c="${i}" value="${esc(m.q)}"><i>${esc(m.um)}</i></div>`).join('') : ''}${nou('altC', 'cAlt', 'Alt material')}<button class="bt" data-a="cTrimit">Trimit cererea</button><h2>Cereri trimise</h2>${t.map((c) => fix('mat', c.denumire, `${sant(c.santierId).nume}, ${c.status.toLowerCase()}`, cant(c))).join('')}`; },
    intreb() { const t = L.ia('problemeSantier').filter((q) => q.creatId === L.eu.id).reverse(); return `${sus('Întreb șeful')}${alegeS(intrS, 'iSant')}<label>Scrie întrebarea<textarea id="intr" maxlength="500"></textarea></label><button class="bt" data-a="intreb">Trimit întrebarea</button><h2>Întrebările mele</h2>${t.map((q) => fix('intr', q.intrebare, q.raspunsuri.length ? `${q.raspunsuri.at(-1).autorNume}: ${q.raspunsuri.at(-1).text}` : 'Așteaptă răspuns')).join('')}`; },
    concediu() { const t = L.ia('concedii'); return `${sus('Concediu', 'Zile rămase: ' + L.eu.zileConcediu)}<label>Tipul<select id="ct">${L.tipuriConcediu.map((x) => `<option>${esc(x)}</option>`).join('')}</select></label><label>Prima zi<input type="date" id="d1" min="${L.azi()}"></label><label>Ultima zi<input type="date" id="d2" min="${L.azi()}"></label><label>Motiv, dacă vrei<input type="text" id="cm" maxlength="200"></label><button class="bt" data-a="conc">Trimit cererea</button>${t.length ? '<h2>Cererile mele</h2>' + t.map((c) => fix('con', `${ziua(c.dataInceput, { day: 'numeric', month: 'long' })} – ${ziua(c.dataSfarsit, { day: 'numeric', month: 'long' })}`, `${c.tip}, ${c.status === 'Cerut' ? 'așteaptă aprobare' : c.status.toLowerCase()}`)).join('') : ''}`; },
    meniu() { return `<div class="cap"><h1>Meniu</h1></div><h2 style="margin-top:0">Culori</h2><div style="margin-top:-8px">${past([['deschis', 'Deschis'], ['inchis', 'Închis']], (v) => v === document.documentElement.dataset.tema, 'tema')}</div><h2>Lucru</h2>${rand('rapoarte', 'rap', 'Rapoarte')}${rand('cer', 'mat', 'Cer materiale')}${rand('intreb', 'intr', 'Întreb șeful')}${rand('foto', 'foto', 'Fotografie')}<h2>Ale mele</h2>${rand('concediu', 'con', 'Concediu')}${L.proba ? '<h2>Probă</h2><button class="bt g" style="margin-top:12px" data-a="sef">Ecranul șefului</button><button class="bt g" data-a="reset">Iau proba de la început</button>' : ''}`; }
};

let ceas, adanc = 0;
const spune = (t) => { const m = $('#m'); m.textContent = t; m.classList.add('da'); clearTimeout(ceas); ceas = setTimeout(() => m.classList.remove('da'), 3200); };
const tema = (t) => { document.documentElement.dataset.tema = t; $('meta[name=theme-color]').content = t === 'inchis' ? '#071426' : '#F7F5F1'; try { localStorage.probaTemaE = t; } catch (e) { } };
function arata(susu) {
    const [h, x] = (location.hash.slice(1) || 'acasa').split('/');
    $('#app').innerHTML = (Object.hasOwn(E, h) ? E[h] : E.acasa)(x) + (L.proba ? '<p class="ex">Versiune de probă, cu date inventate</p>' : '');
    const a = { raport: 'rapoarte', r: 'rapoarte', foto: 'acasa', intreb: 'acasa', concediu: 'acasa' }[h] || h;
    $('#nav').innerHTML = [['acasa', 'acasa', 'Acasă'], ['rapoarte', 'rap', 'Rapoarte'], ['cer', 'mat', 'Materiale'], ['meniu', 'men', 'Meniu']].map((n) => `<button data-h="${n[0]}" class="${a === n[0] ? 'a' : ''}" ${a === n[0] ? 'aria-current="page"' : ''}>${I(n[1])}${n[2]}</button>`).join('');
    if (susu) scrollTo(0, 0);
}
const du = (h) => { if (location.hash.slice(1) === h) arata(1); else { adanc++; location.hash = h; } };
const comuta = (l, x, k = 'denumire') => { const i = l.findIndex((y) => y[k] === x[k]); if (i < 0) l.push(x); else l.splice(i, 1); };
const gata = () => { tine(); arata(); };
const pune = (k, v) => L.pune(k, v);
/* unitatea de măsură pentru ce scrie omul de mână: „Canal cablu 20 m” → 20 m */
const dinText = (t) => { const m = t.match(/^(.*?)[\s,]+(\d+(?:[.,]\d+)?)\s*(m|ml|buc|kg|set)\.?$/i); return m ? { denumire: m[1].trim(), um: m[3].toLowerCase(), q: m[2] } : { denumire: t, um: 'buc', q: '' }; };
const A = {
    inapoi() { if (adanc > 0) { adanc -= 2; history.back(); } else du('acasa'); },
    tema(v) { tema(v); arata(); },
    reset() { L.reset(); d = null; cer = []; du('acasa'); spune('Proba a fost luată de la început'); },
    sef() { location.href = 'index.html'; },
    ajung() { pune('sosiri', { ...L.ia('sosiri'), [L.azi()]: { santierId: L.santiere[0].id, sosire: L.ora() } }); arata(); spune('Spor la lucru!'); },
    plec() { const s = L.ia('sosiri'); pune('sosiri', { ...s, [L.azi()]: { ...s[L.azi()], plecare: L.ora() } }); arata(); spune(raportul(L.santiere[0].id) ? 'O seară bună!' : 'Mai ai de trimis raportul de azi.'); },
    incep(v) { d = ciornaNoua(v); tine(); du('raport/1'); },
    modific(v) { const r = L.ia('rapoarte').find((x) => x.id === v); d = ciornaDin(parteaMea(r), v); tine(); du('raport/1'); },
    arunc() { d = null; deschis = ''; tine(); du('acasa'); spune('Ai renunțat la raport'); },
    rSant(v) { if (v === d.santierId) return; if (parteaMea(raportZi(v, L.azi()))) return spune('Ai trimis deja raportul de azi acolo.'); const id = d.id; d = { ...ciornaNoua(v), id }; gata(); },
    mod(v) { if (v === d.mod) return; try { localStorage.raportPentru = v; } catch (e) { } d.mod = v; d.persoane = v === 'mine' ? [d.persoane.find((p) => p.nume === L.eu.nume) || omNou(d.santierId, L.eu.nume)] : ciornaNoua(d.santierId, 'echipa').persoane; d.timp = d.timp.filter((t) => d.persoane.some((p) => p.nume === t.persoane[0])); deschis = ''; gata(); },
    om(v) { const p = d.persoane; comuta(p, omNou(d.santierId, v), 'nume'); deschis = ''; gata(); },
    alteOre(v) { deschis = v; arata(); },
    apart(v) { const i = d.aparts.indexOf(v); if (i < 0) d.aparts.push(v); else d.aparts.splice(i, 1); const t = sant(d.santierId).structura.flatMap((e) => e.apartamente.map((a) => a.id)); d.aparts.sort((a, b) => t.indexOf(a) - t.indexOf(b)); gata(); },
    lucrare(v) { const s = sant(d.santierId), x = [...(s.pozitii || []), ...L.lucrariUzuale, ...d.lucrari].find((y) => y.denumire === v); comuta(d.lucrari, { denumire: v, um: x.um }); gata(); },
    altaLucrare() { const t = $('#altaL').value.trim(); if (!t) return spune('Scrie întâi lucrarea.'); const x = dinText(t); if (!d.lucrari.some((y) => y.denumire === x.denumire)) d.lucrari.push({ denumire: x.denumire, um: x.um }); if (x.q) d.q[(areS(sant(d.santierId)) ? d.aparts[0] : '') + '|' + x.denumire] = x.q; gata(); },
    laFel(v) { const s = d.aparts[0]; d.lucrari.forEach((l) => { d.q[v + '|' + l.denumire] = d.q[s + '|' + l.denumire] ?? ''; }); gata(); },
    material(v) { const x = [...L.materiale, ...d.mat].find((y) => y.denumire === v); comuta(d.mat, { denumire: v, um: x.um }); gata(); },
    altMaterial() { const t = $('#altM').value.trim(); if (!t) return spune('Scrie întâi materialul.'); const x = dinText(t); if (!d.mat.some((y) => y.denumire === x.denumire)) d.mat.push({ denumire: x.denumire, um: x.um }); if (x.q) d.q['mat|' + x.denumire] = x.q; gata(); },
    timp() { deschis = 'timp'; arata(); },
    timpAdaug() { const n = $('#tC').value, m = +$('#tM').value; if (!n) return; d.timp = [...d.timp, { id: uid(), categorie: $('#tK').value, persoane: [n], minutePers: { [n]: m }, minute: m, explicatie: '' }]; deschis = ''; gata(); },
    timpSterg(v) { d.timp = d.timp.filter((t) => t.id !== v); gata(); },
    pas(v) { const e = PASI[ordine()[v - 1]].ok(); if (e) return spune(e); deschis = ''; du('raport/' + (+v + 1)); },
    trimit() {
        const editat = d.editez;
        for (const k of ordine()) { const e = PASI[k].ok(); if (e) { du('raport/' + (ordine().indexOf(k) + 1)); return spune(e); } }
        const r = { ...raportDin(d), autor: L.eu.nume, autorId: L.eu.id }, l = L.ia('rapoarte'), v = raportZi(d.santierId, d.data), acum = new Date().toISOString(), rid = v ? v.id : r.id;
        if (v && v.verificat) { d = null; tine(); du('r/' + v.id); return spune('Raportul a fost verificat între timp și nu mai poate fi modificat.'); }
        const a = partile(v).map(({ parti, ...p }) => p), parti = parteaMea(v) ? a.map((p) => p.autorId === L.eu.id ? r : p) : [...a, r], tot = unite(parti);
        const nouR = { ...(v || { trimisLa: acum, trimisTs: Date.now(), trimisDe: L.eu.nume, trimisId: L.eu.id }), ...tot, id: rid, parti, verificat: null, trimisDe: v ? v.trimisDe : L.eu.nume, trimisId: v ? v.trimisId : L.eu.id, ...(v ? { modificatLa: acum, modificatDe: L.eu.nume } : {}) };
        delete nouR.autor; delete nouR.autorId;
        pune('mediaSantier', L.ia('mediaSantier').map((m) => m.raportId === r.id ? { ...m, raportId: rid } : m));
        pune('rapoarte', v ? l.map((x) => x.id === rid ? nouR : x) : [...l, nouR]); L.anunta('raport', nouR);
        d = null; tine(); du('r/' + rid); spune(editat ? 'Modificările au fost salvate' : 'Raport trimis');
    },
    cSant(v) { cerS = v; arata(); }, iSant(v) { const t = $('#intr').value; intrS = v; arata(); $('#intr').value = t; },
    cMat(v) { comuta(cer, { denumire: v, um: ([...L.materiale, ...cer].find((y) => y.denumire === v)).um, q: '' }); arata(); },
    cAlt() { const t = $('#altC').value.trim(); if (!t) return spune('Scrie întâi materialul.'); const x = dinText(t); if (!cer.some((y) => y.denumire === x.denumire)) cer.push(x); arata(); },
    cTrimit() { if ($('#altC').value.trim()) A.cAlt(); if (!cer.length) return spune('Alege ce îți trebuie.'); const f = cer.find((m) => !nr(m.q)); if (f) return spune('Scrie cantitatea la: ' + f.denumire); const g = uid(); pune('cereriSantier', [...L.ia('cereriSantier'), ...cer.map((m) => ({ id: uid(), grupId: g, santierId: cerS, denumire: m.denumire, cantitate: nr(m.q), um: m.um, data: L.azi(), status: 'Cerută', stocLaLivrare: true, cerutDe: L.eu.nume, cerutId: L.eu.id }))]); L.anunta('cerere', g); cer = []; arata(1); spune('Cerere trimisă'); },
    intreb() { const t = $('#intr').value.trim(); if (!t) return spune('Scrie întâi întrebarea.'); const q = { id: uid(), santierId: intrS, intrebare: t, raspunsuri: [], status: 'deschis', creatDe: L.eu.nume, creatId: L.eu.id, data: L.azi() }; pune('problemeSantier', [...L.ia('problemeSantier'), q]); L.anunta('intrebare', q); arata(1); spune('Întrebare trimisă'); },
    conc() { const a = $('#d1').value, b = $('#d2').value; if (!a || !b) return spune('Alege prima și ultima zi.'); if (b < a) return spune('Ultima zi este înaintea primei zile.'); const c = { id: uid(), userId: L.eu.id, nume: L.eu.nume, dataInceput: a, dataSfarsit: b, tip: $('#ct').value, motiv: $('#cm').value.trim(), oraInceput: '', oraSfarsit: '', status: 'Cerut', creatLa: new Date().toISOString() }; pune('concedii', [c, ...L.ia('concedii')]); L.anunta('concediu', c); arata(1); spune('Cerere trimisă'); }
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-h],[data-a]'); if (!b) return; if (b.dataset.h) du(b.dataset.h); else A[b.dataset.a](b.dataset.v); });
document.addEventListener('input', (e) => { const t = e.target, x = t.dataset; if (x.q !== undefined) { d.q[x.q] = t.value; tine(); } else if (x.c !== undefined) cer[x.c].q = t.value; else if (x.note !== undefined) { d.note = t.value; tine(); } });
document.addEventListener('change', async (e) => {
    const t = e.target, x = t.dataset;
    if (x.o) { if (x.n) d.persoane.find((p) => p.nume === x.n)[x.o] = t.value; else d[x.o] = t.value; gata(); }
    if (x.poza !== undefined && t.files.length) {
        const f = [...t.files], s0 = L.santiere[0].id; let id = d ? d.rid || d.id : raportul(s0)?.id, sid = d ? d.santierId : s0;
        if (!id) { d = ciornaNoua(s0); tine(); id = d.id; }
        ocupat = true; arata();
        try { for (const y of f) pune('mediaSantier', [...L.ia('mediaSantier'), { id: uid(), santierId: sid, nume: y.name, url: await L.urcaPoza(y), tip: 'foto', data: L.azi(), incarcatDe: L.eu.nume, creatDe: L.eu.nume, raportId: id }]); spune(f.length === 1 ? 'Fotografie adăugată' : f.length + ' fotografii adăugate'); }
        catch (_) { spune('Fotografia nu s-a încărcat. Mai încearcă o dată.'); }
        ocupat = false; arata();
    }
});
addEventListener('hashchange', () => { arata(1); $('#app').focus({ preventScroll: true }); });
try { if (localStorage.probaTemaE === 'inchis') tema('inchis'); } catch (e) { }
window.PROBA = { raportDin, lucrat, dinText };
arata();
})();
