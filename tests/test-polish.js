// Järkäle Tracking v2.18.102 – ulkopuolisen arvion korjaukset: aloitus, treenin tila, Mitä uutta, ilmoituksen paikka
const { chromium, devices } = require('playwright');
const fs = require('fs');
const URL='http://localhost:8765/index.html';
let pass=0, fail=0;
const ok=(c,msg)=>{ if(c)pass++; else fail++; console.log((c?'  ✓ ':'  ✗ ')+msg); };
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/opt/pw-browsers/chromium')?'/opt/pw-browsers/chromium':undefined)});
  const ctx=await b.newContext({...devices['Pixel 7'],viewport:{width:412,height:915},serviceWorkers:'block'});
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort());
  await ctx.addInitScript(()=>{ window.__jdlgAuto=true; });
  const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL);
  const fresh=async()=>{ await p.evaluate(()=>localStorage.clear()); await p.reload(); await p.waitForTimeout(500); };
  const shown=sel=>p.evaluate(s=>{ const e=document.querySelector(s); return !!e&&getComputedStyle(e).display!=='none'; },sel);

  console.log('\nAloitus');
  await fresh();
  ok(!(await shown('#nav'))&&!(await shown('#date-nav')),'aloituksessa ei alapalkkia eikä päivämäärää');
  await p.locator('.su-choice',{hasText:'Seurata kehoa'}).click(); await p.waitForTimeout(250);
  const on=await p.evaluate(()=>Object.entries(S.settings.tracking).filter(([k,v])=>v===true).map(([k])=>k).sort().join(','));
  ok(on==='body,injury,motivation,recovery,sleep,weight','perusvalinnat valmiina: '+on);
  ok(!(await p.locator('.su-all').count())&&!/Valitse kaikki ja aloita/.test(await p.locator('#setup-screen').innerText()),'"Valitse kaikki ja aloita" poistettu');
  const go=await p.evaluate(()=>{ const r=document.querySelector('.su-go').getBoundingClientRect(); return {bot:r.bottom,h:innerHeight,txt:document.querySelector('.su-go').textContent}; });
  ok(go.bot<=go.h&&/Aloita näillä · 6 valittu/.test(go.txt),'Aloita-nappi näkyy ilman vieritystä ('+Math.round(go.bot)+' ≤ '+go.h+'): '+go.txt);
  await p.locator('.su-go').click(); await p.waitForTimeout(400);
  ok(await shown('#nav')&&await shown('#date-nav'),'aloituksen jälkeen alapalkki ja päivämäärä palaavat');
  ok(!(await shown('#first-backup')),'v2.18.179: heti aloituksen jälkeen ei varmuuskopiokehotetta (ei vielä mitään tallennettavaa)');
  await p.evaluate(()=>{ const d=today(); S.entries[d]={date:d,weight:80,created_at:'x',updated_at:'x'}; saveAll(); renderAll(); }); await p.waitForTimeout(300);
  ok(await shown('#first-backup'),'ensimmäisen kirjauksen jälkeen tarjotaan varmuuskopiota');
  await p.locator('.su-choice').count().then(n=>ok(n===0,'aloitusnäkymä suljettu'));
  // Takaisin-polku: valinnat säilyvät, oletuksia ei lisätä uudelleen jos käyttäjä on jo valinnut
  await fresh();
  await p.locator('.su-choice',{hasText:'Molempia'}).click(); await p.waitForTimeout(200);
  await p.locator('.su-row',{hasText:'Paino'}).click(); await p.waitForTimeout(100);
  await p.locator('.su-back').click(); await p.waitForTimeout(100);
  await p.locator('.su-choice',{hasText:'Molempia'}).click(); await p.waitForTimeout(200);
  ok(await p.evaluate(()=>S.settings.tracking.weight!==true&&S.settings.tracking.sleep===true),'käyttäjän poistamaa valintaa ei palauteta takaisin-polulla');

  console.log('\nKäynnissä oleva treeni');
  await fresh();
  await p.locator('.su-choice',{hasText:'Kirjata treenejä'}).click(); await p.waitForTimeout(400);
  await p.evaluate(()=>{ const pr=newProgram('T'); pr.days[0].exercises.push(newEx({name:'Penkki',sets:3,repsMin:8})); touchProg(pr); gymSave(); startSession(pr.id,pr.days[0].id); GU.mode='session'; GU.sessionId=G.activeId; renderGym(); }); await p.waitForTimeout(300);
  ok(!(await shown('#nav')),'alapalkki piilossa treenin aikana');
  const gt=await p.evaluate(()=>{ const e=document.getElementById('gym-timer'); if(!e||getComputedStyle(e).display==='none') return null; const r=e.getBoundingClientRect(); return innerHeight-r.bottom; });
  ok(gt!==null&&gt<=40,'taukopalkki alareunassa ('+gt+' px)');
  await p.locator('.g-back').first().click(); await p.waitForTimeout(250);
  ok(await shown('#nav'),'"‹ Treeni" palauttaa alapalkin');
  await p.evaluate(()=>{ GU.mode='session'; GU.sessionId=G.activeId; renderGym(); setTab('log'); }); await p.waitForTimeout(200);
  ok(await shown('#nav'),'välilehden vaihto palauttaa alapalkin');
  await p.evaluate(()=>{ setTab('treeni'); }); await p.waitForTimeout(200);
  ok(!(await shown('#nav')),'paluu treeniin piilottaa taas');
  await p.evaluate(()=>{ const id=G.activeId; finishSession(true); GU.mode='session'; GU.sessionId=id; renderGym(); }); await p.waitForTimeout(200);
  ok(await shown('#nav'),'tallennetun treenin yhteenvedossa alapalkki näkyy');

  console.log('\nKaksi treeniä samana päivänä (v2.18.105)');
  await p.evaluate(async()=>{ S.settings.tracking={...(S.settings.tracking||{}),training:true}; saveAll(); const pr=G.programs[0]; await startSession(pr.id,pr.days[0].id); { const s0=gSession(G.activeId); s0.exercises[0].sets[0].kg=40; s0.exercises[0].sets[0].reps=10; s0.exercises[0].sets[0].done=true; finishSession(true); } await startSession(pr.id,pr.days[0].id); GU.mode='session'; GU.sessionId=G.activeId; const s=gSession(G.activeId); s.exercises[0].sets[0].kg=50; s.exercises[0].sets[0].reps=8; s.exercises[0].sets[0].done=true; GU.finishing=true; renderGym(); }); await p.waitForTimeout(200);
  const ft=await p.locator('.g-finish').innerText();
  ok(/Päivän rasitus, molemmat treenit/.test(ft)&&/Arvio korvaa päivän aiemman arvion/.test(ft),'toisen treenin lopetuskysely kertoo arvion koskevan päivää');
  await p.evaluate(()=>{ finishSession(true); GU.finishing=false; }); 
  await p.evaluate(()=>{ setTab('asetukset'); SETTINGS_TOGGLES.goals=true; renderAsetukset(); }); await p.waitForTimeout(150);
  ok(/Treenipäiviä viikossa/.test(await p.locator('#goals-section').innerText()),'tavoite "Treenipäiviä viikossa"');

  console.log('\nTreenin jako (v2.18.107)');
  const sh=await p.evaluate(()=>{ const pr=newProgram('Ohjelma X'); pr.days[0].name='Jalat'; pr.days[0].exercises.push(newEx({name:'RDL',sets:2,repsMin:8})); pr.days[0].exercises.push(newEx({name:'Hack',sets:1,repsMin:8})); touchProg(pr); gymSave();
    const mk=(d,kg,reps,note)=>{ const s={id:gid(),programId:pr.id,dayId:pr.days[0].id,date:new Date(Date.now()-d*864e5).toISOString().slice(0,10),startedAt:Date.now()-d*864e5,endedAt:Date.now()-d*864e5+3600e3,programName:'Ohjelma X',dayName:'Jalat',
      exercises:[{id:gid(),key:'rdl',name:'RDL',goal:{},note:'',skipped:false,added:false,feel:null,userNote:note,sets:[{kg,reps,done:true}]},{id:gid(),key:'hack',name:'Hack',goal:{},note:'',skipped:d===0,added:false,feel:null,userNote:d===0?'Polvikipu':'',sets:d===0?[]:[{kg:100,reps:8,done:true}]}]}; G.sessions.push(s); return s; };
    mk(9,150,12,''); const s=mk(0,160,4,'Kevyt päivä'); gymSave();
    return {off:sessionShareText(s), on:sessionShareText(s,{notes:true}), sid:s.id}; });
  ok(!/Polvikipu|Kevyt päivä/.test(sh.off),'huomiot eivät lähde jakoon oletuksena');
  ok(/Polvikipu/.test(sh.on)&&/Kevyt päivä/.test(sh.on),'valinnalla huomiot mukaan');
  ok(/^Jalat · .+\nOhjelma X\n/.test(sh.off)&&/Paras: RDL 160\u00a0kg\u00a0×\u00a04 · raskain tähän asti/.test(sh.off),'ohjelman nimi ja paras ennätys jakotekstissä');
  ok(/raskain paino tai paras laskettu suoritus/.test(sh.off)&&/Järkäle · treenipäiväkirja$/.test(sh.off),'selitys ja alatunniste');
  ok(/\+10\u00a0kg/.test(sh.off),'ennätyksen erotus jakotekstissä, sitova väli (+10 kg)');
  await p.evaluate(sid=>{ setTab('treeni'); openSession(sid); },sh.sid); await p.waitForTimeout(200);
  ok((await p.locator('.g-sum-hero').count())===0&&(await p.locator('.g-sum-list .pr-tag').count())>=1,'yhteenvedossa ei ennätyslaatikkoa, ennätys liikkeen rivillä (v2.18.130)');

  console.log('\nMitä uutta');
  await p.evaluate(()=>{ setTab('asetukset'); SETTINGS_TOGGLES.changelog=true; renderAsetukset(); }); await p.waitForTimeout(200);
  const n1=await p.evaluate(()=>[...document.querySelectorAll('#changelog-content > div')].length);
  ok(n1===5,'oletuksena 5 uusinta ('+n1+')');
  await p.locator('.cl-more').click(); await p.waitForTimeout(150);
  ok(await p.evaluate(()=>[...document.querySelectorAll('#changelog-content > div')].length===CHANGELOG.length),'Näytä kaikki avaa kaikki');

  console.log('\nTallennettu-ilmoitus');
  await p.evaluate(()=>{ setTab('log'); showSavedToast(); }); await p.waitForTimeout(100);
  const tt=await p.evaluate(()=>{ const t=document.getElementById('saved-toast').getBoundingClientRect(), h=document.getElementById('header').getBoundingClientRect(); return {tb:t.bottom,hb:h.bottom}; });
  ok(tt.tb<=tt.hb+1,'ilmoitus pysyy yläpalkin korkeudella ('+Math.round(tt.tb)+' ≤ '+Math.round(tt.hb)+')');

  // v2.18.243: kivut näkyvät Kirjaa-näkymässä suoraan, eivät lisäseurantojen takana
  console.log('\nKivut näkyvissä (v2.18.243)');
  await fresh(); await p.locator('.su-choice',{hasText:'Seurata kehoa'}).click(); await p.waitForTimeout(250);
  await p.locator('.su-go').click(); await p.waitForTimeout(400);
  await p.evaluate(()=>{ if(typeof setTab==='function') setTab('log'); });
  await p.waitForTimeout(300);
  const inj=await p.evaluate(()=>{ const w=document.getElementById('track-injury-wrap'), ef=document.getElementById('extra-fields'), et=document.getElementById('extra-toggle');
    const vis=e=>!!e&&e.offsetParent!==null&&getComputedStyle(e).display!=='none';
    return {vis:vis(w)&&!!document.querySelector('#injury-selector select, #injury-selector button'), inExtra:!!ef&&ef.contains(w), tog:vis(et)}; });
  ok(inj.vis&&!inj.inExtra&&!inj.tog,'kivut näkyvät suoraan, lisäseurantanappia ei ole: '+JSON.stringify(inj));
  // v2.18.244: ei lisäseurantanappia: valittu terveysseuranta ja huomio näkyvät heti, poikkeamat ovat yhden napautuksen päässä
  const ex=await p.evaluate(()=>{ Object.assign(S.settings.tracking,{bp:true,notes:true}); saveAll(); applyTrackingVisibility(); renderLog();
    const vis=id=>{ const e=document.getElementById(id); return !!e&&e.offsetParent!==null; };
    return {bp:vis('track-bp-wrap'), notes:vis('track-notes-wrap'), tog:!!document.getElementById('extra-toggle'), add:!!document.querySelector('#day-factors .df-add'), chips:document.querySelectorAll('#day-factors .stars button').length}; });
  ok(ex.bp&&ex.notes&&!ex.tog&&ex.add&&ex.chips===0,'verenpaine ja huomio näkyvät ilman avaamista; poikkeamat + Lisää poikkeama -napin takana (v2.18.246): '+JSON.stringify(ex));
  // v2.18.245: Kivut tiiviisti: kivuttomana päivänä vain lisäysnappi; jatkuva kipu osion sisällä eikä toistu pikavalintana
  const k0=await p.evaluate(()=>{ const sel=document.getElementById('injury-selector'), w=document.getElementById('track-injury-wrap');
    return {btn:!!sel.querySelector('.inj-addbtn:not(.open)'), select:!!sel.querySelector('.inj-select'), notes:/Lisätietoja/.test(sel.textContent), quick:!!sel.querySelector('.inj-quick')}; });
  ok(k0.btn&&!k0.select&&!k0.notes&&!k0.quick,'kivuttomana päivänä Kivut-kohdassa vain + Lisää kipupaikka: '+JSON.stringify(k0));
  const k1=await p.evaluate(()=>{ const d=new Date(); d.setDate(d.getDate()-1); const y=d.toISOString().slice(0,10); const d2=new Date(); d2.setDate(d2.getDate()-20); const o=d2.toISOString().slice(0,10);
    S.entries[o]={date:o,injury_items:[{bodyPart:'lono',painLevel:2,direction:'sama',resolved:true}]};
    S.entries[y]={date:y,injury_items:[{bodyPart:'alaselka',painLevel:3,direction:'sama',resolved:false}]}; renderLog();
    const w=document.getElementById('track-injury-wrap'), pc=document.getElementById('pain-carry');
    S.injuryAddOpen=true; renderInjurySelector(); const q=[...document.querySelectorAll('#injury-selector .inj-quick button')].map(b=>b.textContent.trim());
    S.injuryAddOpen=false; renderInjurySelector();
    return {inside:w.contains(pc)&&pc.offsetParent!==null, q}; });
  ok(k1.inside&&!k1.q.some(t=>/Alaselkä/.test(t))&&k1.q.some(t=>/Lonkka oikea/.test(t)),'jatkuva kipu Kivut-osion sisällä, ei pikavalintana; vanha kipu lisäyksen takana: '+JSON.stringify(k1));
  const k2=await p.evaluate(()=>{ carryPain('alaselka','ennallaan'); const sel=document.getElementById('injury-selector'); return {card:!!sel.querySelector('.inj-card'), notes:/Lisätietoja kivusta/.test(sel.textContent)}; });
  ok(k2.card&&k2.notes,'kirjattu kipu korttina ja lisätietolinkki näkyy vasta silloin: '+JSON.stringify(k2));
  ok(errs.length===0,'ei sivuvirheitä '+(errs.join(' | ')||''));
  await b.close();
  console.log(`\n${pass}/${pass+fail} läpi`);
  process.exit(fail?1:0);
})();
