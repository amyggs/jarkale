// v2.18.236: pelkkää salia kirjaavalla ei Kirjaa- eikä Mitat-välilehteä (Treeni ensimmäisenä). Seurannan käyttöönotto palauttaa
// Kirjaan, mittaukset palauttavat Mitat. Avoinna oleva Kirjaa vaihtuu Treeniin. Kirjaukset eivät katoa.
const { chromium, devices } = require('playwright'); const fs=require('fs');
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'  ✓ ':'  ✗ ')+m);};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/opt/pw-browsers/chromium')?'/opt/pw-browsers/chromium':undefined)});
  const ctx=await b.newContext({...devices['Pixel 7'],viewport:{width:360,height:780},serviceWorkers:'block'}); await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await ctx.addInitScript(()=>{ window.__jdlgAuto=true; });
  const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8765/index.html');
  await p.evaluate(()=>{ localStorage.clear(); localStorage.setItem('seuranta-setup-done','1'); localStorage.setItem('lastExport',String(Date.now())); localStorage.setItem('jarkale-news-seen','["x","2026-11-teksti"]'); localStorage.setItem('jarkale-fb-later',String(Date.now()));
    localStorage.setItem('seuranta-settings',JSON.stringify({tracking:{},gym:{enabled:true}})); });
  await p.reload(); await p.waitForTimeout(500);
  const vis=()=>p.evaluate(()=>{ const v=id=>{ const e=document.getElementById(id); return !!e&&getComputedStyle(e).display!=='none'; }; return {log:v('nav-log'),treeni:v('nav-treeni'),mitat:v('nav-historia'),tab:S.tab,
    first:[...document.querySelectorAll('nav button, .nav button, #bottom-nav button')].filter(x=>getComputedStyle(x).display!=='none').map(x=>x.id)[0]}; });
  let v=await vis();
  ok(!v.log&&!v.mitat&&v.treeni,'pelkkä sali: Kirjaa ja Mitat piilossa, Treeni näkyy ('+JSON.stringify(v)+')');
  ok(v.tab==='treeni','avautuu Treeniin');
  ok(v.first==='nav-treeni','Treeni ensimmäisenä alapalkissa ('+v.first+')');
  // Kirjaa avoinna → vaihtuu Treeniin
  await p.evaluate(()=>{ S.tab='log'; applyNavVisibility(); }); ok((await vis()).tab==='treeni','avoinna ollut Kirjaa vaihtuu Treeniin');
  // seuranta käyttöön → Kirjaa takaisin
  await p.evaluate(()=>{ S.settings.tracking={weight:true}; saveAll(); applyTrackingVisibility(); }); v=await vis();
  ok(v.log&&v.treeni,'paino seurantaan → Kirjaa palaa');
  await p.evaluate(()=>{ S.settings.tracking={}; saveAll(); applyTrackingVisibility(); }); ok(!(await vis()).log,'seuranta pois → Kirjaa piiloon');
  // mittaukset → Mitat näkyy, Kirjaa yhä piilossa
  await p.evaluate(()=>{ S.measurements=[{date:today(),waist:85}]; applyNavVisibility(); }); v=await vis();
  ok(v.mitat&&!v.log,'mittauksia on → Mitat näkyy, Kirjaa piilossa');
  // sali pois → Kirjaa näkyy (ei jää tyhjää alapalkkia)
  await p.evaluate(()=>{ setGymEnabled(false); }); v=await vis();
  ok(v.log&&!v.treeni,'sali pois → Kirjaa näkyy, Treeni piilossa');
  // kirjaus säilyy piilotuksen yli
  await p.evaluate(()=>{ S.entries[today()]={date:today(),weight:80}; saveAll(); setGymEnabled(true); S.settings.tracking={}; saveAll(); applyTrackingVisibility(); });
  ok(await p.evaluate(()=>S.entries[today()]&&S.entries[today()].weight===80&&getComputedStyle(document.getElementById('nav-log')).display==='none'),'kirjaukset säilyvät, vaikka Kirjaa on piilossa');
  ok(!errs.length,'ei JS-virheitä'+(errs.length?' '+errs.join(' | '):''));
  await b.close(); console.log(`${pass}/${pass+fail} läpi`); process.exit(fail?1:0);
})();
