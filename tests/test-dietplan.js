// v2.18.225: Ruokavalionäkymä. Oma tai valmentajan ruokavalio tekstinä: ## = päivätyypin välilehti, "1." tai "Aamupala:" = ateria,
// (P · HH · R · kcal) = makrot, Yhteensä: = päivän summa, muu teksti sellaisenaan. Aterian ja päivän summa riveistä, jos omaa ei ole.
// Avautuu Ruokavalio-kortista, välilehti muistetaan, ateria avaa ruokakohtaiset makrot, näyttö pidetään päällä, muokkaus säilyttää edellisen version.
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
let pass=0, fail=0;
const ok=(c,msg)=>{ if(c)pass++; else fail++; console.log((c?'  ✓ ':'  ✗ ')+msg); };
const PLAN=fs.readFileSync(path.join(__dirname,'fixtures','ruokavalio-esimerkki.txt'),'utf8'); // keksitty esimerkki
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/opt/pw-browsers/chromium')?'/opt/pw-browsers/chromium':undefined)});
  const ctx=await b.newContext({...devices['Pixel 7'],serviceWorkers:'block'});
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort());
  await ctx.addInitScript(()=>{ window.__jdlgAuto=true; window.__wl=0;
    try{ Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:async()=>{ window.__wl++; return {release:async()=>{ window.__wl--; }}; }}}); }catch(_){}
    try{ Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{ window.__clip=t; }}}); }catch(_){} });
  const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8765/index.html');
  await p.evaluate(()=>{ localStorage.clear(); localStorage.setItem('seuranta-setup-done','1'); localStorage.setItem('jarkale-news-seen','["x"]'); localStorage.setItem('jarkale-fb-later',String(Date.now()));
    localStorage.setItem('seuranta-settings',JSON.stringify({theme:'dark',tracking:{weight:true,diet:true}})); });
  await p.reload(); await p.waitForFunction(()=>typeof dpOpen==='function'); await p.waitForTimeout(300);

  console.log('\nTulkinta');
  const r=await p.evaluate(t=>{ const d=parseDietPlan(t); return {n:d.map(x=>x.name), tot:dpFmt(d[0].total), m1:dpFmt(d[0].meals[0].total), m1i:d[0].meals[0].items.map(i=>i.text), m3:[d[0].meals[2].sub,dpFmt(d[0].meals[2].total)],
    rest:d[1].meals.map(m=>[m.title,m.items.map(i=>i.text).join('|')]), notes:d[2].paras.length, free:parseDietPlan('Syön kolme kertaa päivässä.\nEi herkkuja arkena.') }; },PLAN);
  ok(r.n.join(',')==='Treenipäivä,Lepopäivä,Huomiot','## tekee päivätyypit');
  ok(r.tot.replace(/\s/g,' ')==='P 112 · HH 172 · R 20 · 1 350 kcal','Yhteensä-rivi näytetään sellaisenaan');
  ok(r.m1==='','aterian summaa ei lasketa, kun yhdeltä riviltä puuttuu makrot (Mustikka)');
  ok(r.m1i.join('|')==='Kaurahiutale 80 g|Proteiinijauhe 30 g|Mustikka 100 g (muutkin marjat käy)','rivit erotellaan ·-merkistä, makrosulkeet eivät pilkkoudu, muu sulkuteksti säilyy');
  ok(r.m3[0]==='2 h ennen treeniä'&&r.m3[1]==='P 40 · HH 80 · R 10 · 570 kcal','ajoitus ja aterian oma summa tunnistetaan');
  ok(JSON.stringify(r.rest)===JSON.stringify([['Aamupala','kaurapuuro ja marjoja'],['Lounas','kanaa tai kalaa, riisiä ja salaattia'],['Iltapala','raejuusto ja hedelmä']]),'vapaa teksti: Aamupala: … on ateria ja sen ruoat');
  ok(r.notes===2,'Huomiot näytetään tekstinä');
  const pz=await p.evaluate(()=>{ const m=parseDietPlan('## Korkea\n4. Kotipitsa, 1 pitsa tai mäkkäriä (P 79 · HH 84 · R 76 · 1310 kcal)\nJäätelö, 1 prk (P 30 · HH 117 · R 34 · 916 kcal)')[0].meals[0]; return [m.items.length,dpFmt(m.total)]; });
  ok(pz[0]===2&&pz[1]==='P 109 · HH 201 · R 110 · 2\u00a0226 kcal'.replace(/\u00a0/,(1000).toLocaleString('fi')[1]),'ateriarivin ruoka ilman grammoja on rivi, ei aterian summa');
  const md=await p.evaluate(()=>{ const t=['# Ruokavalio – treenipäivä ja lepopäivä','','## Treenipäivä','### 3 555 kcal','','### Ateria 1 – Aamupala','| Ruoka-aine | Määrä | Proteiini (g) | Hiilihydraatit (g) | Rasva (g) | kcal |','|---|---|---|---|---|---|','| Kaurahiutale | 100 g | 14 | 55 | 8 | 370 |','| **Heraisolaatti** | 50 g | 44 | 1,5 | 0,8 | 190 |','','### Ateria 3 – Ennen treeniä (2 h)','| Ruoka-aine | Määrä |','|---|---|','| Jasmiiniriisi | 130 g |','| Banaani | 125 g |','Proteiini 69,8 g · HH 124,7 g · Rasva 13,9 g','922 kcal','','## Lepopäivä','### Ateria 1 – Aamupala','- Kaurahiutale 90 g (P 12,6 · HH 49,5 · R 7,2 · 333 kcal)','','## Yleiset ruokailuohjeet','- Kaikki määrät raakapainoina'].join('\n');
    const d=parseDietPlan(t); return {n:d.map(x=>x.name), tot:dpFmt(d[0].total), m:d[0].meals.map(m=>[m.title,m.sub,m.items.map(i=>i.text).join('|'),dpFmt(m.total)]), l:d[1].meals[0].items[0].text, notes:d[2].paras }; });
  ok(md.n.join(',')==='Treenipäivä,Lepopäivä,Yleiset ruokailuohjeet','markdown: # ohitetaan, ## = päivätyyppi, ### ei tee välilehteä');
  ok(md.tot.replace(/\s/g,' ')==='3 555 kcal','pelkkä kcal-otsikko on päivän summa');
  ok(JSON.stringify(md.m[0])===JSON.stringify(['1','Aamupala','Kaurahiutale 100 g|Heraisolaatti 50 g','P 58 · HH 56,5 · R 8,8 · 560 kcal']),'### Ateria 1 – Aamupala + taulukko → ateria, ruokarivit ja makrot sarakkeista');
  ok(JSON.stringify(md.m[1])===JSON.stringify(['3','Ennen treeniä (2 h)','Jasmiiniriisi 130 g|Banaani 125 g','P 69,8 · HH 124,7 · R 13,9 · 922 kcal']),'taulukko ilman makroja + Proteiini … g -rivi ja kcal-rivi → aterian summa');
  ok(md.l==='Kaurahiutale 90 g'&&JSON.stringify(md.notes)===JSON.stringify(['Kaikki määrät raakapainoina']),'luettelomerkit ja ohjeosio');
  const inc=await p.evaluate(()=>{ const d=parseDietPlan('## A\n1. Kana 150 g (P 33 · HH 0 · R 3 · 160 kcal)\nRiisi 60 g\n2. Rahka 200 g (P 20 · 120 kcal)\nTai: kreikkalainen jogurtti 150 g (P 15 · 150 kcal)\nKaura 40 g (P 5 · HH 24 · R 3 · 150 kcal)')[0];
    return [dpFmt(d.meals[0].total),dpFmt(d.meals[1].total),dpFmt(d.total)]; });
  ok(inc[0]===''&&inc[1].replace(/\s/g,' ')==='P 25 · 270 kcal'&&inc[2]==='','puuttuva luku ei ole nolla (ei summaa), vaihtoehtorivi ei kuulu summaan');
  const wa=await p.evaluate(()=>{ const d=parseDietPlan('Treenipäivä\nAamupala: 80g kaurapuuroa, marjoja\n2h ennen treeniä: rahka ja banaani\nIltapala: raejuusto 250g\n\nLepopäivä:\nAamupala: 70g kaurapuuroa\nKlo 12: kalaa ja perunaa'); return d.map(x=>x.name+':'+x.meals.map(m=>m.title).join('|')); });
  ok(JSON.stringify(wa)===JSON.stringify(['Treenipäivä:Aamupala|2h ennen treeniä|Iltapala','Lepopäivä:Aamupala|Klo 12']),'WhatsApp-teksti sellaisenaan: päivien nimet välilehdiksi, ateriat myös numerolla alkaen');
  ok(r.free.length===1&&r.free[0].paras.length===2&&!r.free[0].meals.length,'pelkkä vapaa teksti ilman rakennetta näkyy sellaisenaan');

  console.log('\nKäyttö');
  ok((await p.textContent('#dp-link')).includes('Lisää oma ruokavalio'),'ilman suunnitelmaa: + Lisää oma ruokavalio');
  await p.click('#dp-link'); await p.waitForTimeout(150);
  ok(await p.locator('#dp-ta').isVisible(),'ensimmäisellä kerralla avautuu kirjoitusnäkymä');
  await p.locator('.dp-more-ed summary').click(); await p.waitForTimeout(100);
  await p.getByRole('button',{name:'Kopioi tekoälypyyntö'}).click(); await p.waitForTimeout(100);
  ok(await p.evaluate(()=>/Älä muuta ruokia, määriä tai lukuja/.test(window.__clip||'')),'tekoälypyyntö kopioituu (ei muuta lukuja)');
  await p.fill('#dp-ta',PLAN); await p.getByRole('button',{name:'Tallenna',exact:true}).click(); await p.waitForTimeout(200);
  ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('seuranta-settings')).dietPlan.text.startsWith('## Treenipäivä')),'suunnitelma tallentuu asetuksiin (kulkee varmuuskopiossa ja Drivessa)');
  ok(await p.locator('.dp-tabs .chip').count()===3,'välilehdet päivätyypeittäin');
  ok(await p.evaluate(()=>window.__wl===1),'näyttö pidetään päällä, kun suunnitelma on auki');
  ok(!(await p.locator('.dp-it small').count()),'ruokakohtaiset makrot piilossa oletuksena');
  await p.locator('.dp-meal .dp-it').first().click(); await p.waitForTimeout(100);
  ok(await p.locator('.dp-meal').first().locator('small').count()===2,'ruokarivin napautus avaa koko aterian ruokakohtaiset makrot');
  await p.getByRole('button',{name:'Lepopäivä'}).click(); await p.waitForTimeout(100);
  ok((await p.textContent('#dp-view')).includes('kanaa tai kalaa'),'välilehden vaihto');
  await p.getByRole('button',{name:'Sulje'}).click(); await p.waitForTimeout(100);
  ok(await p.evaluate(()=>window.__wl===0&&!document.getElementById('dp-view')),'sulkeminen vapauttaa näytön');
  ok((await p.textContent('#dp-link')).includes('Näytä ruokavalio'),'Kirjaa-kortissa: Näytä ruokavalio');
  await p.click('#dp-link'); await p.waitForTimeout(150);
  ok(await p.evaluate(()=>document.querySelector('.dp-tabs .chip.on').textContent==='Lepopäivä'),'viimeksi katsottu välilehti muistetaan');

  await p.getByRole('button',{name:'Muokkaa'}).click(); await p.waitForTimeout(100);
  await p.fill('#dp-ta','## Lepopäivä\nAamupala: Kaurahiutale 80 g'); await p.locator('.dp-more-ed summary').click(); await p.getByRole('button',{name:'Kopioi makropyyntö'}).click(); await p.waitForTimeout(100);
  ok(await p.evaluate(()=>/Finelin/.test(window.__clip)&&/Kaurahiutale 80 g$/.test(window.__clip.trim())),'makropyyntö kopioi pyynnön ja kirjoitetun ruokavalion');
  ok(await p.locator('a[href="https://fineli.fi"]').count()===1,'ohjeessa linkki Fineliin');
  await p.getByRole('button',{name:'Tallenna',exact:true}).click(); await p.waitForTimeout(150);
  ok(!(await p.textContent('#dp-view')).includes('Ei makroja?'),'ilman makroja ei muistutusta (ei painostusta)');
  await p.getByRole('button',{name:'Muokkaa'}).click(); await p.waitForTimeout(100); await p.fill('#dp-ta',PLAN); await p.getByRole('button',{name:'Tallenna',exact:true}).click(); await p.waitForTimeout(150);
  ok(!(await p.textContent('#dp-view')).includes('Ei makroja?'),'makrojen kanssa vihjettä ei näytetä');
  console.log('\nMuokkaus ja versiot');
  await p.getByRole('button',{name:'Muokkaa'}).click(); await p.waitForTimeout(100);
  await p.fill('#dp-ta',PLAN.replace('Riisi 60 g','Riisi 80 g')); await p.getByRole('button',{name:'Tallenna',exact:true}).click(); await p.waitForTimeout(150);
  const st=await p.evaluate(()=>S.settings.dietPlan);
  ok(st.text.includes('Riisi 80 g')&&st.prev&&st.prev.text.includes('Riisi 60 g'),'tallennus säilyttää edellisen version');
  await p.getByRole('button',{name:'Muokkaa'}).click(); await p.waitForTimeout(100);
  await p.getByRole('button',{name:'Palauta edellinen versio'}).click(); await p.waitForTimeout(200);
  const st2=await p.evaluate(()=>S.settings.dietPlan);
  ok(st2.text.includes('Riisi 60 g')&&st2.prev.text.includes('Riisi 80 g'),'edellisen version palautus (nykyinen jää edelliseksi)');
  const imp=await p.evaluate(()=>{ const keep=S.settings.dietPlan; applyBackupData({entries:{},settings:{dietPlan:123}}); const bad=S.settings.dietPlan; return bad===keep; });
  ok(imp,'virheellinen suunnitelma varmuuskopiossa ohitetaan (nykyinen säilyy)');
  ok(!errs.length,'ei JS-virheitä'+(errs.length?': '+errs.join(' | '):''));
  console.log(`\n${pass}/${pass+fail} läpi`); await b.close(); process.exit(fail?1:0);
})();
