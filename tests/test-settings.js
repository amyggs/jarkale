// Järkäle Tracking v2.18.98 – Asetusten järjestys ja nimet, pelkän treenin vihje Kirjaa-näkymässä
const { chromium, devices } = require('playwright');
const fs = require('fs');
const URL='http://localhost:8765/index.html';
let pass=0, fail=0;
const ok=(c,msg)=>{ if(c)pass++; else fail++; console.log((c?'  ✓ ':'  ✗ ')+msg); };
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/opt/pw-browsers/chromium')?'/opt/pw-browsers/chromium':undefined)});
  const ctx=await b.newContext({...devices['Pixel 7'],serviceWorkers:'block'});
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort());
  await ctx.addInitScript(()=>{ window.__jdlgAuto=true; });
  const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL);
  const fresh=async()=>{ await p.evaluate(()=>{ localStorage.clear(); }); await p.reload(); await p.waitForTimeout(500); };
  const vis=sel=>p.evaluate(s=>{ const e=document.querySelector(s); return !!e&&getComputedStyle(e).display!=='none'&&e.offsetParent!==null; },sel);
  const toggleOrder=()=>p.evaluate(()=>[...document.querySelectorAll('#view-asetukset [id^="stgl-"]:not([id^="stgl-content-"])')].map(e=>e.id.slice(5)));
  const label=key=>p.evaluate(k=>document.getElementById('stgl-'+k).innerText.trim(),key);

  console.log('\nAsetusten järjestys ja nimet');
  await fresh();
  await p.locator('.su-choice',{hasText:'Kirjata treenejä'}).click(); await p.waitForTimeout(300);
  await p.evaluate(()=>setTab('asetukset')); await p.waitForTimeout(200);
  const order=await toggleOrder();
  ok(JSON.stringify(order)===JSON.stringify(['tracking','data','appearance','goals','profile','meds','training','technical','changelog']),'järjestys: seuranta, Drive, ulkoasu, tavoitteet, lääkkeet, treenit, profiili, muut, uutta ('+order.join(',')+')');
  ok(/Omat tiedot · ei annettu/.test(await label('profile')),'Omat tiedot -osio, otsikossa yhteenveto (v2.18.246): '+await label('profile'));
  const first=await p.evaluate(()=>{ const v=document.getElementById('view-asetukset'); const c=[...v.children].find(e=>getComputedStyle(e).display!=='none'&&e.offsetHeight>0); return c&&c.id; });
  ok(first==='stgl-tracking','ensimmäinen näkyvä on Mitä seuraat ('+first+')');
  ok(/Varmuuskopio ja Drive · Drive ei käytössä/.test(await label('data')),'Drive-tila otsikossa: '+await label('data'));
  ok(/Ulkoasu · Järkäle/.test(await label('appearance')),'Ulkoasu näyttää teeman: '+await label('appearance'));
  ok(/Treenit, cardio ja kaudet/.test(await label('training')),'treeniosion nimi');
  ok(/Muut asetukset/.test(await label('technical')),'Tekniset → Muut asetukset');
  ok(/vain treenit/.test(await label('tracking'))&&!/ei valintoja/.test(await label('tracking')),'pelkkä treeni: "'+await label('tracking')+'"');

  console.log('\nOsioiden sisältö');
  await p.evaluate(()=>{ SETTINGS_TOGGLES.appearance=true; renderAsetukset(); }); await p.waitForTimeout(100);
  ok(await vis('#theme-section')&&(await p.locator('#theme-section button').count())>=9,'Ulkoasu-osio näyttää teemat');
  ok(await p.evaluate(()=>!document.getElementById('stgl-content-technical').contains(document.getElementById('theme-section'))),'teemat eivät ole Muut asetukset -osiossa');
  await p.evaluate(()=>applyPalette('magnesium')); await p.waitForTimeout(300);
  ok(/Ulkoasu · Magnesium/.test(await label('appearance')),'otsikko päivittyy teeman vaihdossa: '+await label('appearance'));
  await p.evaluate(()=>{ SETTINGS_TOGGLES.technical=true; renderAsetukset(); }); await p.waitForTimeout(100);
  ok(await vis('#haptics-section')&&await vis('#api-key-section'),'Muut asetukset: värinä ja Claude API');
  await p.evaluate(()=>{ SETTINGS_TOGGLES.training=true; renderAsetukset(); }); await p.waitForTimeout(100);
  ok(await vis('#hr-src')&&!(await p.locator('#cardio-zone-settings input[aria-label="Ikä"]').count()),'Cardio-vyöhykkeissä maksimisykkeen lähde ja linkki, ei omia ikäkenttiä (v2.18.246)');
  await p.evaluate(()=>{ SETTINGS_TOGGLES.training=false; SETTINGS_TOGGLES.profile=true; renderAsetukset(); }); await p.waitForTimeout(100);
  ok(await vis('#own-info')&&/Sykevyöhykkeet/.test(await p.locator('#own-info').innerText()),'Omat tiedot kertoo, mihin tietoja käytetään');
  await p.locator('#own-info input[aria-label="Ikä"]').fill('40'); await p.locator('#own-info input[aria-label="Ikä"]').dispatchEvent('change'); await p.waitForTimeout(150);
  await p.evaluate(()=>{ SETTINGS_TOGGLES.profile=false; SETTINGS_TOGGLES.training=true; renderAsetukset(); }); await p.waitForTimeout(100);
  ok(await p.evaluate(()=>S.settings.profile.age===40&&getMaxHR()===180&&/Maksimisyke 180 \(220 − 40\)/.test(document.getElementById('cardio-zone-settings').innerText)),'ikä tallentuu, maksimisyke lasketaan siitä ja näkyy vyöhykkeissä');
  ok(/40 v/.test(await label('profile')),'otsikon yhteenveto päivittyy: '+await label('profile'));
  await p.evaluate(()=>{ SETTINGS_TOGGLES.training=false; renderAsetukset(); });
  await p.evaluate(()=>{ const s=syncState(); s.enabled=true; localStorage.setItem('jarkale-sync',JSON.stringify(s)); try{ saveSyncState&&saveSyncState(s);}catch(_){}; renderSyncUI(); });
  const dl=await label('data');
  ok(/Drive käytössä/.test(dl)||!(await p.evaluate(()=>syncState().enabled)),'Drive päällä näkyy otsikossa: '+dl);
  await p.evaluate(()=>{ SETTINGS_TOGGLES.training=true; renderAsetukset(); }); await p.waitForTimeout(100);
  ok(/Treeni → Treeniasetukset/.test(await p.locator('#gym-settings').innerText()),'treeniosio ohjaa Treeni → Treeniasetukset');

  console.log('\nTreenin asetukset');
  await p.evaluate(()=>openGymSettings()); await p.waitForTimeout(200);
  ok(/Treenin asetukset/.test(await p.locator('#view-treeni .tr-h1').first().innerText()),'Treeni-välilehden asetusnäkymän otsikko');

  console.log('\nKirjaa: pelkkä treeni');
  await p.evaluate(()=>setTab('log')); await p.waitForTimeout(200);
  ok(await vis('#body-only-note'),'vihje näkyy');
  const note=await p.locator('#body-only-note').innerText();
  ok(/Treeni-välilehdellä/.test(note)&&/vapaaehtoista/.test(note),'vihjeen teksti');
  await p.locator('#body-only-note button',{hasText:'Valitse seurannat'}).click(); await p.waitForTimeout(300);
  ok(await p.evaluate(()=>S.tab==='asetukset'&&getComputedStyle(document.getElementById('stgl-content-tracking')).display!=='none'),'Valitse seurannat avaa Mitä seuraat -osion');
  await p.evaluate(()=>{ S.settings.tracking.weight=true; saveAll(); setTab('log'); renderLog(); }); await p.waitForTimeout(200);
  ok(!(await vis('#body-only-note')),'vihje poistuu, kun päiväseuranta valitaan');

  console.log('\nKirjaa: kehoa seuraava ei näe treenivihjettä');
  await fresh();
  await p.locator('.su-choice',{hasText:/kehoa|Kehoa/}).first().click().catch(()=>{}); await p.waitForTimeout(200);
  await p.evaluate(()=>{ if(localStorage.getItem('seuranta-setup-done')!=='1'){ S.settings.tracking={...initTracking(),weight:true}; localStorage.setItem('seuranta-setup-done','1'); saveAll(); } setTab('log'); renderLog(); }); await p.waitForTimeout(200);
  ok(!/Kirjaat treenejä/.test(await p.locator('#body-only-note').innerText().catch(()=>'')),'ei treenivihjettä');
  await p.evaluate(()=>setTab('asetukset')); await p.waitForTimeout(150);
  ok(/Mitä seuraat \(\d+\/\d+\)/.test(await label('tracking')),'valinnoilla määrä otsikossa: '+await label('tracking'));

  console.log('\nMitat: puuttuvat laskentatiedot');
  await fresh();
  await p.evaluate(()=>{ S.settings.tracking={...initTracking(),body:true,weight:true}; S.settings.profile={}; S.settings.gender=null;
    S.measurements=[{date:today(),wn:95,neck:40,updated_at:Date.now()}]; S.entries[today()]={date:today(),weight:100};
    localStorage.setItem('seuranta-setup-done','1'); saveAll(); applyNavVisibility&&applyNavVisibility(); setTab('historia'); renderMeasurements(); }); await p.waitForTimeout(200);
  let mt=await p.locator('#historia-content').innerText();
  ok(/Laskentaan puuttuu pituus ja sukupuoli/.test(mt),'kortti kertoo, mitä puuttuu');
  ok(/ei lasketa rasvaprosenttiarviota \(Navy-kaava\) ja lihasmassaindeksiä \(FFMI\)/.test(mt)&&!/ihopoimu/i.test(mt.split('Kokonaiskuva')[0]),'kertoo seurauksen, ei mainitse ihopoimua ilman ihopoimuja');
  ok(!/Rasvaprosentti · Navy/.test(mt),'Navy puuttuu ennen täyttöä');
  await p.locator('.mo-needs input').first().fill('190'); await p.locator('.mo-needs input').first().dispatchEvent('change'); await p.waitForTimeout(150);
  mt=await p.locator('#historia-content').innerText();
  ok(/Laskentaan puuttuu sukupuoli/.test(mt)&&await p.evaluate(()=>S.settings.profile.height===190),'pituus tallentui Profiiliin');
  await p.locator('.mo-needs button',{hasText:'Mies'}).click(); await p.waitForTimeout(150);
  mt=await p.locator('#historia-content').innerText();
  ok(!(await p.locator('.mo-needs').count())&&(await p.evaluate(()=>S.settings.gender))==='male','kortti poistuu, sukupuoli tallentui');
  ok(/Pituus 190 cm · Kaava mies/.test(await p.locator('.mo-prof').innerText())&&!(await p.locator('.mo-prof input').count()),'Mitat-sivun alareunassa yhteenveto ilman kenttiä (v2.18.246)');
  await p.locator('.mo-prof .mp-e').click(); await p.waitForTimeout(500);
  ok(await p.evaluate(()=>document.getElementById('view-asetukset').offsetParent!==null&&SETTINGS_TOGGLES.profile&&!!document.querySelector('#own-info input')),'Muuta avaa Asetukset → Omat tiedot');
  await p.locator('#own-info input[aria-label="Pituus"]').fill('185'); await p.locator('#own-info input[aria-label="Pituus"]').dispatchEvent('change'); await p.waitForTimeout(100);
  await p.locator('#own-info button',{hasText:'Nainen'}).click(); await p.waitForTimeout(150);
  ok(await p.evaluate(()=>S.settings.profile.height===185&&S.settings.gender==='female'&&/185 cm · nainen/.test(document.getElementById('stgl-profile').innerText)),'pituuden ja kaavan voi muuttaa Omissa tiedoissa');
  await p.evaluate(()=>{ setGender('male'); setTab('historia'); renderMeasurements(); });
  ok(/Rasvaprosentti · Navy/.test(mt)&&/FFMI/.test(mt),'Navy ja FFMI laskettu täytön jälkeen');
  await p.evaluate(()=>{ S.measurements[0].sf_chest=10; S.measurements[0].sf_abd=20; S.measurements[0].sf_thigh=15; saveAll(); renderMeasurements(); }); await p.waitForTimeout(150);
  mt=await p.locator('#historia-content').innerText();
  ok(/Laskentaan puuttuu ikä/.test(mt)&&/ihopoimuarviota/.test(mt),'ihopoimuilla kysytään ikää');
  await p.evaluate(()=>{ S.settings.profile.age=40; saveAll(); showMeasForm(); }); await p.waitForTimeout(150);
  ok(!(await p.locator('.mo-needs').count()),'kaikki tiedossa: lomakkeessa ei puutekorttia');
  await p.evaluate(()=>{ S.settings.profile.height=null; saveAll(); renderMeasurements(); }); await p.waitForTimeout(150);
  ok(await p.locator('#historia-content .mo-needs').count()===1&&/pituus/.test(await p.locator('.mo-needs').innerText()),'lomakkeessa sama kortti, kun pituus puuttuu');
  // v2.18.152: ensimmäinen mittaus uuden käyttäjän silmin
  await p.evaluate(()=>{ S.settings.profile={}; S.settings.gender=null; S.measurements=[]; saveAll(); cancelMeasForm&&cancelMeasForm(); showMeasForm(); }); await p.waitForTimeout(150);
  let ft=await p.locator('#historia-content').innerText();
  ok(/Täytä vain ne mitat, joita seuraat/.test(ft)&&/navan kohdalta sekä 5 cm/.test(ft),'lomakkeessa mittausohje');
  ok(/Vyötärö \+5 cm/.test(ft)&&/Vyötärö −5 cm/.test(ft),'yksiköt välilyönnillä');
  ok(/Laskentaan puuttuu pituus ja sukupuoli/.test(ft)&&!/ikä/.test(ft.split('Laskentaan puuttuu')[1].split('Ilman')[0]),'ikää ei kysytä ilman ihopoimuja');
  ok(ft.indexOf('Pohje vasen')<ft.indexOf('Laskentaan puuttuu'),'puutekortti vasta mittakenttien jälkeen');
  ok(/\+ Ihopoimumittaus \(rasvapihdeillä\)/.test(ft)&&!/Jackson & Pollock 1978/.test(ft),'ihopoimuosio linkin takana');
  await p.locator('#historia-content button',{hasText:'Ihopoimumittaus'}).click(); await p.waitForTimeout(150);
  ft=await p.locator('#historia-content').innerText();
  ok(/Laskentaan puuttuu pituus, sukupuoli ja ikä/.test(ft)&&/tulee näkyviin, kun laskentakaava on valittu/.test(ft),'osion avaus kysyy iän ja kertoo, mitä tarvitaan');
  await p.locator('#mfd-wn').fill('92'); await p.locator('#mfd-ar').fill('38,5'); await p.locator('#historia-content button',{hasText:'Tallenna'}).click(); await p.waitForTimeout(250);
  ft=await p.locator('#historia-content').innerText();
  ok(/Mitattu tänään/.test(ft)&&!/väli \d+ pv/.test(ft)&&!/0 pv/.test(ft),'ensimmäisen mittauksen jälkeen "Mitattu tänään"');
  await p.evaluate(()=>startEditMeas(today())); await p.waitForTimeout(150);
  ok(await p.locator('#mfd-ar').inputValue()==='38,5','muokkauksessa desimaalipilkku');
  await p.evaluate(()=>cancelMeasForm());
  // v2.18.153: Mitoissa ei arvottavia värejä
  const mc=await p.evaluate(()=>{ S.settings.profile={height:180,age:40}; S.settings.gender='male'; const d=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10);
    S.measurements=[{date:d(30),wn:95,neck:40,ar:38,updated_at:1},{date:today(),wn:92,neck:40,ar:39,updated_at:2}]; S.entries[d(30)]={date:d(30),weight:100}; S.entries[today()]={date:today(),weight:96}; saveAll(); renderMeasurements();
    const el=document.getElementById('historia-content'); const cols=[...el.querySelectorAll('.mo-kd span, .mo-ch span, .mo-tag')].map(e=>getComputedStyle(e).color);
    const g=getComputedStyle(document.documentElement); const mk=v=>{ const t=document.createElement('i'); t.style.color=`var(${v})`; el.appendChild(t); const c=getComputedStyle(t).color; t.remove(); return c; };
    return {n:cols.length, bad:cols.filter(c=>c===mk('--green')||c===mk('--red')).length, txt:el.innerText}; });
  ok(mc.n>=2&&mc.bad===0,'muutosluvuissa ja luokkamerkeissä ei vihreää tai punaista ('+mc.n+' kohtaa)');
  ok(/−3/.test(mc.txt)&&/\+1/.test(mc.txt),'etumerkki kertoo suunnan');
  ok(!/Keskitaso|Melko matala|Korkea/.test(mc.txt.split('Mistä luvut tulevat')[0]),'v2.18.218: ei luokkamerkkiä rasvaprosentin tai FFMI:n vieressä');
  ok(!/Vihreä\/punainen/.test(mc.txt)&&!/\bHyvä\b(?! kunto)/.test(mc.txt),'ei arvottavaa selitystä eikä FFMI-luokkaa "Hyvä"');

  // v2.18.186: viikko alkaa maanantaista myös lääkkeen päivävalinnassa ja päivälistassa
  const md=await p.evaluate(()=>{ showMedForm(); const bs=[...document.querySelectorAll('button[onclick^="toggleMedFormDay"]')].map(b=>b.textContent.trim());
    S.settings.medications=[{id:'m1',name:'Testi',dose:1,unit:'mg',days:[0,1,5]}]; cancelMedForm(); renderMedSettings(); const t=document.body.textContent; return {bs,list:/Ma, Pe, Su/.test(t)}; });
  ok(md.bs[0]==='Ma'&&md.bs[6]==='Su','lääkkeen päivävalinta Ma…Su ('+md.bs.join(' ')+')');
  ok(md.list,'lääkkeen päivälista maanantaista (Ma, Pe, Su)');
  // v2.18.201: FFMI myös ihopoimuista (kaverin havainto: pihdeillä 10,1 % → FFMI 25,4, Järkäle näytti vain Navy-arvon)
  const fj=await p.evaluate(()=>{ const h0=S.settings.profile?.height, a0=S.settings.profile?.age, g0=S.settings.gender;
    S.settings.profile={...(S.settings.profile||{}),height:185,age:35}; S.settings.gender='male';
    const m={date:today(),wn:88,neck:42,sf_chest:6,sf_abd:12,sf_thigh:9};
    const old=window.findWeightNear; window.findWeightNear=()=>98; const d=measDerived(m); const d2=measDerived({date:today(),wn:88,neck:42}); window.findWeightNear=old;
    S.settings.profile={...S.settings.profile,height:h0,age:a0}; S.settings.gender=g0;
    const exp=calcFFMI(98,d.jp,185).norm; return {jp:d.jp,fj:d.ffmiJP,exp,navy:d.ffmi,none:d2.ffmiJP,ref:calcFFMI(98,10.1,185).norm}; });
  ok(fj.fj===fj.exp&&fj.fj!==fj.navy&&fj.none===null,'FFMI lasketaan erikseen ihopoimurasvaprosentista (JP '+fj.jp+' % → '+fj.fj+', Navy '+fj.navy+'), ilman ihopoimuja ei riviä');
  ok(fj.ref===25.4,'kaava täsmää kaverin laskuriin: 185 cm, 98 kg, 10,1 % → 25,4');
  // v2.18.202: lääkekortin otsikko ja kausien päivämäärä suomalaisittain
  const mh=await p.evaluate(()=>{ S.settings.medications=[{id:'x',name:'T',dose:'40 mg',days:[2,3,5,0]}]; S.settings.seasons=[{id:1,type:'bulk',startDate:'2026-06-01'}]; S.settings.seasonsEnabled=true; renderMedSettings(); renderSeasons();
    return {h:document.getElementById('meds-management').innerText.split('\n')[0].trim(),d:document.getElementById('seasons-section').innerText}; });
  ok(mh.h==='Lääkkeet'&&/1\.6\.2026/.test(mh.d)&&!/2026-06-01/.test(mh.d),'lääkekortissa otsikko, kauden alku 1.6.2026 ('+mh.h+')');
  // v2.18.203: viikkoannos
  const wk=await p.evaluate(()=>{ S.settings.medications=[{id:1,name:'T',dose:40,unit:'mg',days:[2,3,5,0]},{id:2,name:'D',dose:2.5,unit:'ml',days:[0,1,2,3,4,5,6]},{id:3,name:'Tarvittaessa',dose:400,unit:'mg',days:[]},{id:4,name:'Ilman annosta',dose:null,unit:'mg',days:[1]}]; renderMedSettings();
    return document.getElementById('meds-management').innerText.replace(/\u00a0/g,' '); });
  ok(/40 mg · Ti, Ke, Pe, Su · 160 mg\/vko/.test(wk)&&/2,5 ml · .* · 17,5 ml\/vko/.test(wk)&&(wk.match(/\/vko/g)||[]).length===2,'viikkoannos kerta-annoksesta × päivistä, ei ilman päiviä tai annosta');
  // v2.18.204: muistiinpano ja lomakkeen arvot säilyvät päivän napautuksessa
  const mn=await p.evaluate(()=>{ S.settings.medications=[]; setTab('asetukset'); showMedForm();
    document.getElementById('mf-name').value='T'; document.getElementById('mf-dose').value='100'; document.getElementById('mf-note').value='40 yks. ruiskussa';
    toggleMedFormDay(2); toggleMedFormDay(0); const kept=document.getElementById('mf-name').value+'|'+document.getElementById('mf-dose').value+'|'+document.getElementById('mf-note').value;
    saveMedForm(); const m=S.settings.medications[0]; renderMedSettings(); return {kept,m:JSON.stringify({n:m.name,d:m.dose,note:m.note,days:m.days}),card:document.getElementById('meds-management').innerText.replace(/\u00a0/g,' ')}; });
  ok(mn.kept==='T|100|40 yks. ruiskussa','päivän napautus ei hukkaa kirjoitettua nimeä, annosta eikä muistiinpanoa');
  ok(/"note":"40 yks. ruiskussa"/.test(mn.m)&&/40 yks. ruiskussa/.test(mn.card)&&/200 mg\/vko/.test(mn.card),'muistiinpano tallessa ja kortissa ('+mn.m+')');
  // v2.18.205: Lääkkeet omana osionaan, Kirjaa-oikotie
  const mg=await p.evaluate(async()=>{ const r={}; const st=()=>{ const el=document.getElementById('stgl-meds'); return el.style.display!=='none'&&el.innerText.trim()?el.innerText.trim():'piilossa'; };
    const inTraining=!!document.getElementById('stgl-content-training').querySelector('#meds-management'); r.inTraining=inTraining;
    S.settings.medications=[]; S.settings.tracking={...S.settings.tracking,medications:false}; setTab('asetukset'); renderAsetukset(); r.off=st();
    S.settings.tracking.medications=true; renderAsetukset(); r.on0=st();
    setTab('log'); renderAll(); r.cta=document.getElementById('med-cards').innerText;
    document.querySelector('#med-cards button').click(); await new Promise(x=>setTimeout(x,350));
    r.formOpen=!!document.getElementById('mf-name')&&document.getElementById('view-asetukset').classList.contains('active')&&document.getElementById('stgl-content-meds').style.display!=='none';
    S.settings.medications=[{id:1,name:'A',dose:5,unit:'mg',days:[1]},{id:2,name:'B',dose:null,unit:'mg',days:[2]}]; MED_FORM.show=false; renderAsetukset(); r.on2=st();
    r.card=document.getElementById('meds-management').innerText; S.settings.tracking.medications=false; renderAsetukset(); r.off2=st(); return r; });
  ok(/Lääkkeet[\s\S]*\bA\b[\s\S]*\bB\b/.test(mg.card),'osio avattuna näyttää lääkelistan ilman lomaketta');
  ok(!mg.inTraining,'lääkkeet eivät ole enää Treenit-osiossa');
  ok(mg.off==='piilossa','osio piilossa, kun lääkkeitä ei seurata eikä ole lisätty ('+mg.off+')');
  ok(/Lääkkeet · ei lisätty/.test(mg.on0),'seuranta päällä, ei lääkkeitä ('+mg.on0+')');
  ok(/Lisää lääke/.test(mg.cta)&&mg.formOpen,'Kirjaa-oikotie avaa uuden lääkkeen lomakkeen');
  ok(/Lääkkeet · 2 lääkettä/.test(mg.on2)&&/Lääkkeet · 2 lääkettä/.test(mg.off2),'otsikossa määrä, lisätyt näkyvät myös seurannan ollessa pois ('+mg.off2+')');
  // v2.18.206: kerta-annos × päivät lomakkeessa
  const wkf=await p.evaluate(()=>{ setTab('asetukset'); showMedForm(); const w=()=>document.getElementById('mf-week').innerText.replace(/\u00a0/g,' ');
    const d=document.getElementById('mf-dose'); d.value='100'; d.dispatchEvent(new Event('input')); const a=w();
    toggleMedFormDay(2);toggleMedFormDay(3);toggleMedFormDay(5);toggleMedFormDay(0); const b=w();
    const d2=document.getElementById('mf-dose'); d2.value='400'; d2.dispatchEvent(new Event('input')); const c=w(); const lbl=document.querySelector('#mf-dose').previousElementSibling.innerText; cancelMedForm(); return {a,b,c,lbl}; });
  ok(/Kerta-annos/.test(wkf.lbl)&&/Valitse päivät/.test(wkf.a)&&wkf.b==='100 mg × 4 päivää = 400 mg/vko'&&/= 1600 mg\/vko/.test(wkf.c),'lomake näyttää kerta-annos × päivät ('+wkf.b+' | '+wkf.c+')');
  console.log('\nKirjaa: cardio kysyy iän');
  // v2.18.246: Kirjaa-sivun cardio kysyy puuttuvan iän suoraan (ennen ohje Asetuksiin)
  await p.evaluate(()=>{ S.settings.profile.age=null; S.settings.profile.maxHR=null; S.settings.tracking.cardio=true; S.settings.tracking.weight=true; saveAll(); applyTrackingVisibility(); applyNavVisibility&&applyNavVisibility(); setTab('log'); S.cardio_done=true; renderLog(); renderTrainingSection(); }); await p.waitForTimeout(150);
  ok(await vis('#training-section .hr-ask input'),'cardiossa ikäkenttä, kun vyöhykkeitä ei voi laskea');
  await p.locator('#training-section .hr-ask input').fill('50'); await p.locator('#training-section .hr-ask input').dispatchEvent('change'); await p.waitForTimeout(200);
  ok(await p.evaluate(()=>S.settings.profile.age===50&&!document.querySelector('#training-section .hr-ask')&&/Matala aerobinen/.test(document.getElementById('training-section').innerText)),'iän jälkeen vyöhykenapit näkyvät heti');
  await p.evaluate(()=>{ S.settings.profile.age=40; S.cardio_done=false; delete S.settings.tracking.cardio; saveAll(); applyTrackingVisibility(); setTab('asetukset'); });
  ok(errs.length===0,'ei sivuvirheitä '+(errs.join(' | ')||''));
  await b.close();
  console.log(`\n${pass}/${pass+fail} läpi`);
  process.exit(fail?1:0);
})();
