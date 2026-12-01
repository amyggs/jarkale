// v2.18.235: Tehdyt treenit -suodatus. Sirut treenin nimistä (viimeksi tehty ensin, vain jos nimiä ≥ 2), kuukausiotsikot
// määrineen, yhdistetty haku (nimi + kuukausi), Näytä lisää suodatetusta listasta, valinnan poisto, erikoismerkit nimessä,
// ei vaakavieritystä eikä leikkautumista 18 teemassa 360 px:n leveydellä.
const { chromium, devices } = require('playwright');
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'  ✓ ':'  ✗ ')+m);};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(require('fs').existsSync('/opt/pw-browsers/chromium')?'/opt/pw-browsers/chromium':undefined)});
  const ctx=await b.newContext({...devices['Pixel 7'],viewport:{width:360,height:780},serviceWorkers:'block'}); await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await ctx.addInitScript(()=>{ window.__jdlgAuto=true; });
  const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8765/index.html');
  await p.evaluate(()=>{ localStorage.clear(); localStorage.setItem('seuranta-setup-done','1'); localStorage.setItem('lastExport',String(Date.now())); localStorage.setItem('jarkale-news-seen','["x","2026-11-teksti"]'); localStorage.setItem('jarkale-fb-later',String(Date.now()));
    localStorage.setItem('seuranta-settings',JSON.stringify({tracking:{training:true},gym:{enabled:true}})); });
  await p.reload(); await p.waitForFunction(()=>typeof gHistListHTML==='function'); await p.waitForTimeout(300);
  // 30 treeniä: Ylä/Jalat vuorotellen 3 pv välein (~3 kk), lisäksi yksi "Selkä & hauis" ja yksi päivältään siirretty (startedAt myöhempi kuin päivä)
  await p.evaluate(()=>{ const base=Date.UTC(2026,10,28); let id=0;
    const mk=(name,t,startedAt)=>{ const d=new Date(t).toISOString().slice(0,10); G.sessions.push({id:'h'+(id++),programId:null,dayName:name,date:d,startedAt:startedAt??t,endedAt:(startedAt??t)+3600e3,
      exercises:[{id:'e'+id,key:exKey('Kyykky'),name:'Kyykky',sets:[{kg:100,reps:5,done:true},{kg:100,reps:5,done:true}]}]}); };
    for(let i=0;i<30;i++) mk(i%2?'Jalat':'Yläkroppa A',base-i*3*864e5);
    mk('Selkä & hauis',Date.UTC(2026,9,2));
    mk('Jalat',Date.UTC(2026,7,20),Date.UTC(2026,10,29)); // siirretty elokuulle, aloitusaika marraskuussa
    gymSave(); localStorage.setItem(HIST_KEY,'1'); setTab('treeni'); GU.mode='home'; renderGym(); });
  const st=await p.evaluate(()=>({chips:[...document.querySelectorAll('.hist-f .chip')].map(c=>c.textContent),on:[...document.querySelectorAll('.hist-f .chip.on')].map(c=>c.textContent),
    months:[...document.querySelectorAll('.hist-m')].map(m=>m.textContent),rows:[...document.querySelectorAll('#view-treeni .hist-m+.tr-list .tr-row .n')].filter(n=>!/Näytä lisää/.test(n.textContent)).length}));
  ok(st.chips.join('|')==='Kaikki|Yläkroppa A|Jalat|Selkä & hauis','sirut: Kaikki + nimet viimeksi tehty ensin ('+st.chips.join('|')+')');
  ok(st.on.join()==='Kaikki','oletuksena Kaikki valittuna');
  ok(st.months[0]==='Marraskuu 2026 · 10'&&st.rows===8,'kuukausiotsikko ja kuukauden kokonaismäärä, 8 näkyy ('+st.months.join(' / ')+')');
  // treenisuodatin
  await p.locator('.hist-f .chip',{hasText:'Jalat'}).click(); await p.waitForTimeout(150);
  const j=await p.evaluate(()=>({names:[...document.querySelectorAll('#view-treeni .hist-m+.tr-list .tr-row .n')].map(n=>n.textContent).filter(n=>!/Näytä lisää/.test(n)),
    months:[...document.querySelectorAll('.hist-m')].map(m=>m.textContent),more:[...document.querySelectorAll('#view-treeni .tr-row .n')].map(n=>n.textContent).find(n=>/Näytä lisää/.test(n))||'',on:document.querySelector('.hist-f .chip.on')?.textContent}));
  ok(j.on==='Jalat'&&j.names.length===8&&j.names.every(n=>n==='Jalat'),'Jalat-suodatin: vain Jalat-treenit');
  ok(j.months[0]==='Marraskuu 2026 · 5','kuukauden määrä suodatetusta listasta ('+j.months[0]+')');
  ok(j.more==='Näytä lisää (8)','Näytä lisää laskee suodatetusta listasta ('+j.more+')');
  // yhdistetty haku: Jalat + elokuu (Näytä lisää kunnes näkyy)
  await p.locator('#view-treeni .tr-row',{hasText:'Näytä lisää'}).click(); await p.waitForTimeout(150);
  const aug=await p.evaluate(()=>{ const m=[...document.querySelectorAll('.hist-m')]; const a=m.find(x=>/^Elokuu 2026/.test(x.textContent)); return {txt:m.map(x=>x.textContent),aug:a&&a.textContent,dupes:new Set(m.map(x=>x.textContent)).size!==m.length,last:m[m.length-1].textContent}; });
  ok(aug.aug==='Elokuu 2026 · 1'&&!aug.dupes,'Jalat elokuussa löytyy, siirretty treeni oikean kuukauden alla, kuukausi ei toistu ('+aug.txt.join(' / ')+')');
  // erikoismerkit nimessä
  await p.locator('.hist-f .chip',{hasText:'Selkä & hauis'}).click(); await p.waitForTimeout(150);
  const sh=await p.evaluate(()=>({n:[...document.querySelectorAll('#view-treeni .hist-m+.tr-list .tr-row .n')].map(n=>n.textContent).filter(n=>!/Näytä lisää/.test(n)),m:[...document.querySelectorAll('.hist-m')].map(m=>m.textContent),histN:GU.histN}));
  ok(sh.n.join()==='Selkä & hauis'&&sh.m.join()==='Lokakuu 2026 · 1','&-merkki nimessä toimii');
  ok(sh.histN===8,'suodattimen vaihto palauttaa näkyvän määrän 8:aan');
  // valinnan poisto: sama siru uudelleen → Kaikki
  await p.locator('.hist-f .chip',{hasText:'Selkä & hauis'}).click(); await p.waitForTimeout(150);
  ok(await p.evaluate(()=>GU.histF===null&&document.querySelector('.hist-f .chip.on')?.textContent==='Kaikki'),'valitun sirun napautus palauttaa Kaikki');
  // treenin avaus suodatetusta listasta
  await p.locator('.hist-f .chip',{hasText:'Yläkroppa A'}).click(); await p.waitForTimeout(100);
  await p.locator('#view-treeni .hist-m+.tr-list .tr-row').first().click(); await p.waitForTimeout(150);
  ok(await p.evaluate(()=>GU.mode==='session'&&gSession(GU.sessionId).dayName==='Yläkroppa A'),'suodatetun listan rivi avaa treenin');
  // yksi nimi → ei siruja
  const one=await p.evaluate(()=>{ const h=G.sessions.filter(s=>s.dayName==='Jalat'&&s.endedAt).sort((a,b)=>b.date.localeCompare(a.date)); const d=document.createElement('div'); d.innerHTML=gHistListHTML(h); return d.querySelectorAll('.hist-f').length; });
  ok(one===0,'vain yksi treenin nimi: ei siruja');
  // teemat 360 px: ei vaakavieritystä, sirut eivät leikkaudu pystysuunnassa, otsikko näkyy
  await p.evaluate(()=>{ GU.mode='home'; GU.histF=null; renderGym(); });
  const pals=['ampiainen','kaurapuuro','magnesium','lasi','soitin','fosfori','kuusnelonen','tekstitv','manageri']; const bad=[];
  for(const pal of pals) for(const th of ['dark','light']){
    const r=await p.evaluate(([pal,th])=>{ document.documentElement.setAttribute('data-palette',pal); document.documentElement.setAttribute('data-theme',th); renderGym();
      const f=document.querySelector('.hist-f'), c=[...f.querySelectorAll('.chip')], m=document.querySelector('.hist-m');
      const clip=c.some(x=>x.scrollHeight>x.clientHeight+1||x.getBoundingClientRect().height<36);
      return {hs:document.documentElement.scrollWidth>window.innerWidth+1, fw:f.getBoundingClientRect().right>window.innerWidth+1, clip, mh:m&&m.getBoundingClientRect().height>8&&getComputedStyle(m).color!==getComputedStyle(m).backgroundColor}; },[pal,th]);
    if(r.hs||r.fw||r.clip||!r.mh) bad.push(pal+'/'+th+':'+JSON.stringify(r));
  }
  ok(!bad.length,'18 teemaa 360 px: ei vaakavieritystä, sirut ja kuukausiotsikko kunnossa'+(bad.length?' '+bad.join(' '):''));
  ok(!errs.length,'ei JS-virheitä'+(errs.length?' '+errs.join(' | '):''));
  await b.close(); console.log(`${pass}/${pass+fail} läpi`); process.exit(fail?1:0);
})();
