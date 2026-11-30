// v2.18.224: Ruokavalio-seuranta (valinnainen). Kyllä / Osittain / Ei yhdellä napautuksella, toinen napautus poistaa.
// "Ei" merkitsee myös poikkeaman "Poikkeava ruokailu" (viikkoraportti, tekoäly, CSV toimivat ennallaan); seurannan ollessa päällä
// poikkeamaa ei näytetä erikseen. Vanhat "Poikkeava ruokailu" -merkinnät lasketaan Trendeissä "Ei"-päiviksi.
// Trendit-kortti ilman värejä, viikkoraportti, CSV v4 (diet, diet_note lopussa), varmuuskopion tarkistus.
const { chromium, devices } = require('playwright');
const fs = require('fs');
let pass=0, fail=0;
const ok=(c,msg)=>{ if(c)pass++; else fail++; console.log((c?'  ✓ ':'  ✗ ')+msg); };
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/opt/pw-browsers/chromium')?'/opt/pw-browsers/chromium':undefined)});
  const ctx=await b.newContext({...devices['Pixel 7'],serviceWorkers:'block'});
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort());
  await ctx.addInitScript(()=>{ window.__jdlgAuto=true; });
  const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8765/index.html');
  const setup=async(diet)=>{ await p.evaluate(diet=>{ localStorage.clear(); localStorage.setItem('seuranta-setup-done','1'); localStorage.setItem('jarkale-news-seen','["x"]'); localStorage.setItem('jarkale-fb-later',String(Date.now()));
    localStorage.setItem('seuranta-settings',JSON.stringify({theme:'dark',tracking:{weight:true,recovery:true,diet,dietCheck:diet}})); },diet); await p.reload(); await p.waitForFunction(()=>typeof setDiet==='function'); await p.waitForTimeout(300); };
  const flush=()=>p.evaluate(()=>flushPendingAutoSave());
  const stored=()=>p.evaluate(()=>(JSON.parse(localStorage.getItem('seuranta-entries')||'{}'))[today()]||null);
  const chips=()=>p.evaluate(()=>{ S.showDayFactors=true; renderDayFactors(); return [...document.querySelectorAll('#day-factors .chip')].map(c=>c.textContent.trim()); });

  console.log('\nSeuranta pois (oletus)');
  await setup(false);
  ok(await p.locator('#track-diet-wrap').isHidden(),'Ruokavalio-kortti ei näy, kun seuranta on pois');
  ok((await chips()).includes('Poikkeava ruokailu'),'poikkeamissa on Poikkeava ruokailu kuten ennen');
  ok(await p.evaluate(()=>getTrackingGroups().some(g=>g.items.some(i=>i.key==='diet'))),'Mitä seuraat -listassa on Ruokavalio');
  ok(await p.evaluate(()=>initTracking().diet===false&&initTracking().dietCheck===false),'uudelle käyttäjälle oletuksena pois (ruokavalio ja toteutuminen)');
  ok(await p.evaluate(()=>getTrackingGroups().some(g=>g.items.some(i=>i.key==='dietCheck'))),'Mitä seuraat -listassa erikseen Ruokavalion toteutuminen');

  console.log('\nSeuranta päällä');
  await setup(true);
  ok(await p.locator('#track-diet-wrap').isVisible(),'Ruokavalio-kortti näkyy');
  ok(!(await chips()).includes('Poikkeava ruokailu'),'Poikkeava ruokailu ei näy erikseen poikkeamissa');
  await p.evaluate(()=>{ S.showDayFactors=false; renderDayFactors(); });
  ok(await p.locator('#inp-diet-note').isHidden(),'huomiokenttä piilossa ennen valintaa');
  await p.getByRole('button',{name:'Ei',exact:true}).click();   // 1 napautus
  ok(await p.evaluate(()=>S.diet==='no'&&S.day_factors.includes('unusual_eating')),'Ei: tallentuu ja merkitsee poikkeaman (yksi napautus)');
  ok(await p.locator('#inp-diet-note').isVisible(),'Ei: huomiokenttä näkyy');
  await p.fill('#inp-diet-note','synttärit'); await p.waitForTimeout(1300); await flush();
  let e=await stored();
  ok(e&&e.diet==='no'&&e.diet_note==='synttärit'&&e.day_factors.includes('unusual_eating'),'kirjaukseen tallentuu vastaus, huomio ja poikkeama');
  ok((await p.locator('#day-factors').textContent()).includes('Päivässä jotain poikkeavaa?'),'poikkeamarivi ei näytä Poikkeavaa ruokailua valittuna');
  await p.getByRole('button',{name:'Kyllä',exact:true}).click(); await p.waitForTimeout(1300); await flush();
  e=await stored();
  ok(e.diet==='yes'&&!e.day_factors.includes('unusual_eating')&&e.diet_note==='','Kyllä: poikkeama ja huomio poistuvat');
  ok(await p.locator('#inp-diet-note').isHidden(),'Kyllä: huomiokenttä piiloon');
  await p.getByRole('button',{name:'Kyllä',exact:true}).click(); await p.waitForTimeout(1300); await flush();
  ok(await p.evaluate(()=>S.diet===null),'toinen napautus samaan poistaa valinnan');
  await p.getByRole('button',{name:'Osittain',exact:true}).click(); await p.waitForTimeout(1300); await flush();
  ok((await stored()).diet==='partial'&&!(await stored()).day_factors.includes('unusual_eating'),'Osittain: ei poikkeamamerkintää');
  ok(await p.evaluate(()=>hasMeaningfulEntry({date:'x',diet:'yes'})),'pelkkä ruokavaliovastaus riittää kirjaukseksi');

  console.log('\nTrendit ja viikkoraportti');
  const r=await p.evaluate(()=>{ const d0=new Date(today()+'T00:00:00');
    for(let i=1;i<=6;i++){ const d=new Date(d0); d.setDate(d0.getDate()-i); const k=iso(d); S.entries[k]={date:k,weight:84,diet:i<=3?'yes':undefined,day_factors:i===5?['unusual_eating']:[]}; if(i===4){ S.entries[k].diet='partial'; S.entries[k].diet_note='lounas ulkona'; } }
    saveAll(); const end=today(), st=new Date(d0); st.setDate(d0.getDate()-6);
    const html=dietTrendCard(iso(st),end,7); const tmp=document.createElement('div'); tmp.innerHTML=html; return {txt:tmp.textContent.replace(/\s+/g,' '),html}; });
  ok(/Ruokavalio/.test(r.txt)&&/3 \/ 6 pv/.test(r.txt.replace(/(\d)\s*\/\s*(\d)/,'$1 / $2')),'Trendit: 3 / 6 pv suunnitelman mukaan ('+r.txt.slice(0,80)+')');
  ok(/osittain 2/.test(r.txt)&&/poikkesi 1/.test(r.txt),'vanha Poikkeava ruokailu lasketaan poikenneeksi päiväksi (tänään osittain + 1 vanha)');
  ok(/lounas ulkona/.test(r.txt),'huomiot näkyvät kortissa');
  ok(!/var\(--(green|red|orange)\)|#[0-9a-f]{3,6}/i.test(r.html.replace(/<svg[\s\S]*?<\/svg>/g,'')),'kortissa ei arvottavia värejä');
  const wr=await p.evaluate(()=>{ const m=new Date(today()+'T00:00:00'); m.setDate(m.getDate()-(m.getDay()+6)%7); const R=buildWeekRecap(iso(m)); return R?{diet:R.diet,f:(R.factors||[]).map(f=>f.id)}:null; });
  ok(wr&&wr.diet&&!wr.f.includes('unusual_eating'),'viikkoraportti: Ruokavalio-rivi, Poikkeava ruokailu ei toistu poikkeamissa');

  console.log('\nCSV ja varmuuskopio');
  const csv=await p.evaluate(async()=>{let c=null; window.shareOrDownloadFile=async(b)=>{c=await b.text();return true;}; await exportCSV(); return c;});
  const H=csv.replace(/^﻿/,'').split(/\r\n/)[0].split(',');
  ok(H.at(-2)==='diet'&&H.at(-1)==='diet_note','CSV: diet ja diet_note viimeisinä sarakkeina');
  const td=await p.evaluate(()=>today()); const row=csv.split(/\r\n/).find(l=>l.startsWith(td));
  ok(row&&/,partial,$/.test(row),'CSV: tämän päivän vastaus viedään');
  ok(/,4,/.test(row),'CSV: schema-versio 4');
  const san=await p.evaluate(()=>{ const d={entries:{'2026-01-02':{date:'2026-01-02',weight:80,diet:'joo',diet_note:5},'2026-01-03':{date:'2026-01-03',diet:'no',diet_note:'x'}}};
    normalizeImportedData(d); return d; });
  ok(san.entries['2026-01-02'].diet===null&&san.entries['2026-01-02'].diet_note===''&&san.entries['2026-01-03'].diet==='no','varmuuskopion tuonti: tuntematon arvo pudotetaan, kelvollinen säilyy');
  console.log('\nPelkkä ruokavalio (v2.18.234)');
  const only=async(entries)=>{ await p.evaluate(en=>{ localStorage.setItem('seuranta-entries',JSON.stringify(en)); localStorage.setItem('seuranta-settings',JSON.stringify({theme:'dark',tracking:{weight:true,recovery:true,diet:true}})); },entries); await p.reload(); await p.waitForFunction(()=>typeof setDiet==='function'); await p.waitForTimeout(300); };
  await only({});
  ok(await p.evaluate(()=>S.settings.tracking.dietCheck===false),'siirtymä: kuittaus pois, jos sitä ei ole käytetty');
  ok(await p.locator('#track-diet-wrap').isVisible()&&await p.locator('#dp-link').isVisible()&&await p.locator('#diet-check').isHidden(),'Kirjaa-sivulla vain ruokavalion rivi, ei Kyllä/Osittain/Ei');
  ok((await p.textContent('#dp-link')).includes('Ruokavalio'),'rivillä lukee Ruokavalio');
  ok((await chips()).includes('Poikkeava ruokailu'),'Poikkeava ruokailu näkyy poikkeamissa');
  ok(!(await p.evaluate(()=>trendCardsHTML?0:0))&&!(await p.evaluate(()=>dietTrendCard(today(),today(),1))),'Trendeissä ei kuittauskorttia');
  const box=await p.locator('#track-diet-wrap').boundingBox(); ok(box&&box.height<=80,'rivi on matala ('+Math.round(box&&box.height)+' px)');
  await only({'2026-01-05':{date:'2026-01-05',diet:'yes'}});
  ok(await p.evaluate(()=>S.settings.tracking.dietCheck===true)&&await p.locator('#diet-check').isVisible(),'siirtymä: kuittaus jää päälle, jos sitä on käytetty');
  ok(!errs.length,'ei JS-virheitä'+(errs.length?': '+errs.join(' | '):''));
  console.log(`\n${pass}/${pass+fail} läpi`); await b.close(); process.exit(fail?1:0);
})();
