// v2.18.236: tekoälyn kirjoittama ohjelmateksti (pilotin tapaus 2.12.2026). Liikkeen nimi omalla rivillään ("1. Jalkaprässi")
// ja tavoite seuraavalla ("2 sarjaa × 10–15 toistoa"), Palautus- ja Ohje-rivit liikkeen ohjeeksi, rajausmerkinnät
// (OHJELMATEKSTI ALKAA/LOPPUU) ja alun yleistiedot ohjetekstiksi, ohjelman nimi "Ohjelman nimi:" -riviltä, isot kirjaimet
// otsikoissa → "Treeni A". Lisäksi vanhat muodot ennallaan (nimi ja tavoite samalla rivillä, otsikko + goal-first-rivi ei liimaudu).
const { chromium, devices } = require('playwright'); const fs=require('fs'), path=require('path');
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'  ✓ ':'  ✗ ')+m);};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/opt/pw-browsers/chromium')?'/opt/pw-browsers/chromium':undefined)});
  const ctx=await b.newContext({...devices['Pixel 7'],serviceWorkers:'block'}); await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await ctx.addInitScript(()=>{ window.__jdlgAuto=true; });
  const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8765/index.html');
  await p.evaluate(()=>{ localStorage.clear(); localStorage.setItem('seuranta-setup-done','1'); localStorage.setItem('lastExport',String(Date.now())); localStorage.setItem('jarkale-news-seen','["x","2026-11-teksti"]'); localStorage.setItem('jarkale-fb-later',String(Date.now()));
    localStorage.setItem('seuranta-settings',JSON.stringify({tracking:{training:true},gym:{enabled:true}})); });
  await p.reload(); await p.waitForFunction(()=>typeof parseProgramText==='function');
  const txt=fs.readFileSync(path.join(__dirname,'fixtures','tekoalyohjelma-esimerkki.txt'),'utf8');
  const r=await p.evaluate(t=>{ const o=parseProgramText(t); return {name:o.name,skipped:o.skipped,days:o.map(d=>({n:d.name,inc:d.include,ex:d.exercises.map(e=>({n:e.name,s:e.sets,a:e.repsMin,b:e.repsMax,note:e.note,u:!!e.unparsed}))}))}; },txt);
  ok(r.days.length===2&&r.days.map(d=>d.n).join('|')==='Treeni A|Treeni B','kaksi treenipäivää, otsikot "Treeni A" ja "Treeni B" ('+r.days.map(d=>d.n+(d.inc?'':'(pois)')).join(' | ')+')');
  ok(r.days.every(d=>d.inc),'molemmat valittuina');
  const A=r.days[0]?.ex||[], B=r.days[1]?.ex||[];
  ok(A.map(e=>e.n).join('|')==='Jalkaprässi|Rintaprässi laitteessa|Alatalja'&&B.map(e=>e.n).join('|')==='Askelkyykky käsipainoilla|Ylätalja eteen|Pohjenousu laitteessa','liikkeet ilman numerointia, oikeissa päivissä');
  ok(A[0]&&A[0].s===2&&A[0].a===10&&A[0].b===15,'"2 sarjaa × 10–15 toistoa" seuraavalla rivillä → 2 × 10–15');
  ok(A[2]&&A[2].s===3&&A[2].a===10&&A[2].b==null,'"3 sarjaa 10 toistoa" ilman ×-merkkiä → 3 × 10');
  ok(B[2]&&B[2].s===3&&B[2].a===12&&B[2].b===15,'"3 sets x 12-15 reps" → 3 × 12–15');
  ok(A[0]&&A[0].note==='Palautus noin 2 minuuttia · Jalat hartioiden leveydellä. Polvet varpaiden suuntaan.','Palautus ja Ohje liikkeen ohjeeksi ('+(A[0]&&A[0].note)+')');
  ok(B[0]&&B[0].note==='Pitkä askel, ylävartalo pystyssä.','pelkkä Ohje-rivi ohjeeksi ilman otsikkoa');
  ok([...A,...B].every(e=>!e.u),'ei tunnistamattomia liikkeitä (OHJELMATEKSTI ALKAA/LOPPUU, Harjoituksia:, Kierto: eivät ole liikkeitä)');
  ok(r.name==='Testaaja – kokovartalo A/B','ohjelman nimi "Ohjelman nimi:" -riviltä');
  ok(['OHJELMATEKSTI ALKAA','OHJELMATEKSTI LOPPUU','Harjoituksia: 2 viikossa','Kierto: A, B, A, B'].every(x=>r.skipped.includes(x)),'yleistiedot näkyvät esikatselussa ohjetekstinä');
  // vanhat muodot
  const old=await p.evaluate(()=>{ const f=t=>parseProgramText(t).map(d=>d.name+': '+d.exercises.map(e=>`${e.name} ${e.sets}x${e.repsMin}${e.repsMax?'-'+e.repsMax:''}${e.weight?' '+e.weight:''}${e.unparsed?'?':''}`).join(', '));
    return { same:f('Yläkroppa\nPenkki 3x8 80\nSoutu 3x10-12\n\nJalat\nKyykky 3x5 100'),
      split:f('Jalat\nKyykky\n3x5\nPrässi\n3 x 10-12 120'),
      gfirst:f('Treeni A\n3 x 10 Kyykky\nPenkki 3x8'),
      word:f('Treeni\n\n1. Kyykky\n\n3 sarjaa × 8–10 toistoa\n\n2. Penkki\n\n3 sarjaa × 6–8 toistoa'),
      nameonly:f('Päivä 1\nKyykky 3x5\nVatsat') }; });
  ok(old.same.join(' / ')==='Yläkroppa: Penkki 3x8 80, Soutu 3x10-12 / Jalat: Kyykky 3x5 100','nimi ja tavoite samalla rivillä ennallaan ('+old.same.join(' / ')+')');
  ok(old.split.join()==='Jalat: Kyykky 3x5, Prässi 3x10-12 120','muistiinpanomuoto nimi + tavoite seuraavalla rivillä ('+old.split.join()+')');
  ok(!/Treeni A 3/.test(old.gfirst.join()),'otsikko ja "3 x 10 Kyykky" eivät liimaudu yhteen ('+old.gfirst.join(' / ')+')');
  ok(old.word.join()==='Treeni: Kyykky 3x8-10, Penkki 3x6-8','Wordin tyhjät rivit välissä ('+old.word.join()+')');
  ok(old.nameonly.join()==='Päivä 1: Kyykky 3x5, Vatsat1x?'||/Vatsat .*\?$/.test(old.nameonly.join()),'pelkkä nimi ilman tavoitetta kelpaa yhä ('+old.nameonly.join()+')');
  // esikatselu ja tallennus käyttävät nimeä
  await p.evaluate(t=>{ setTab('treeni'); GU.mode='import'; GU.importText=t; GU.importPreview=gMatchImport(parseProgramText(t)); renderGym(); },txt);
  await p.evaluate(()=>gImportSave(false)); await p.waitForTimeout(300);
  const saved=await p.evaluate(()=>{ const q=G.programs[G.programs.length-1]; return {n:q.name,d:q.days.map(d=>d.name+':'+d.exercises.length)}; });
  ok(saved.n==='Testaaja – kokovartalo A/B'&&saved.d.join()==='Treeni A:3,Treeni B:3','tallennettu ohjelma: nimi ja päivät ('+JSON.stringify(saved)+')');
  ok(!errs.length,'ei JS-virheitä'+(errs.length?' '+errs.join(' | '):''));
  await b.close(); console.log(`${pass}/${pass+fail} läpi`); process.exit(fail?1:0);
})();
