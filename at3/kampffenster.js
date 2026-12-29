'use strict';
// WAS DIE DATEI TUT: Kampffenster von Arena Theory 3.0 (Schritt G9d1, läuft nur im Rahmen kampffenster.html). Lädt das UNVERÄNDERTE Spiel 1.0 wie die
// Testversionen Aufstellung/Lanista (aufstellung-boot.js): Speicher abgeschottet, 1.0 schreibt nur in den Arbeitsspeicher dieses Rahmens, keine 1.0-Spielstände.
// Ablauf: Rahmen meldet „bereit“ → AT3 schickt einen Kampfauftrag (kampfanschluss.js KA.auftrag) → Kampf genau wie in 1.0 (arena-ui.js fight():
// AN.build, S.battle, Kampfansicht, Synchronisation, Minibilder, Nahaufnahmen, Urteil, Kampfbericht mit Lernfortschritt) → „Back to the world“ →
// Ergebnis im Format von kampfkern.js KK.rechne genau einmal an AT3 zurück. Der Rahmen wird danach entladen (Speicher am Handy).
// Kerne: 1.0 zeichnet und rechnet hier wie im Hauptspiel. AT3 hält seine Weltuhr während des Kampfs an (Entscheidung Thomas 17.11.2026).
// G9d2 Arena: Modus „wahl“ zeigt die Aufstellung 1:1 aus 1.0 (aufstellung-ui.js im Spielmodus: 3×3-Raster, ★-Held, fünf Gegner mit 1–5 Totenköpfen, Gelübde)
// mit den AT3-Gladiatoren als Kader; „KAMPF!“ setzt nur den Termin (Nachricht „termin“). Modus „kampf“ stellt am Termin dieselbe Gruppe und dasselbe Angebot
// wieder her und startet den Kampf über denselben Knopf (fight() aus 1.0: Prämie, Gelübde, Gunst, Anführer, Kampfbericht). Gegner bekommen ihre Herkunft aus
// benannten Orten der Welt (leichte aus der Nähe, 4–5 Totenköpfe aus fernen Städten). Ergebnis mit Prämie und Aufstellung genau einmal an AT3.
// GS4: In der Auswahl (Kader, Raster, Gegner, eigene Gruppe) stehen Standbilder der Nahaufnahme statt der Minibilder (gesicht.js, gezeichnet im Kampfkern der Hauptseite). ?gs4=0 wie vorher.
// Sprache (G9d4): Texte und Stimme werden beim Laden englisch (kampf-en.js, Wörterbücher in sprache/kampf-en/), 1.0 bleibt unverändert. Was noch nicht übersetzt ist, bleibt deutsch.
var BUILD='e2f12d4b';
(()=>{
 const V=(location.search.match(/[?&]v=([^&]*)/)||[])[1]||BUILD;
 const eltern=window.parent!==window?window.parent:null;
 const melde=m=>{try{eltern&&eltern.postMessage(Object.assign({kf:1},m),location.origin);}catch(e){}};
 // ---------- Abschotten wie aufstellung-boot.js ----------
 const mem=new Map(),fake={getItem:k=>mem.has(k)?mem.get(k):null,setItem:(k,v)=>{mem.set(String(k),String(v));},removeItem:k=>{mem.delete(k);},clear:()=>mem.clear(),key:i=>[...mem.keys()][i]??null,get length(){return mem.size;}};
 try{Object.defineProperty(window,'localStorage',{configurable:true,get:()=>fake});}catch{}
 let dicht=false;try{dicht=window.localStorage===fake;}catch{}
 const fehler=t=>{if(typeof AT3KLAR==='function')t=AT3KLAR(t);const b=document.getElementById('kfBoot');if(b)b.innerHTML='<b>ARENA THEORY</b><em>The arena would not open: '+String(t).replace(/</g,'&lt;')+'</em><button id="kfAbbruch">Back to the world</button>';
  const k=document.getElementById('kfAbbruch');if(k)k.onclick=()=>melde({art:'abbruch',text:String(t)});melde({art:'fehler',text:String(t)});};
 if(!dicht){fehler('Speicher ließ sich nicht abschotten');throw Error('Kampffenster: Speicher nicht abgeschottet');}
 // IndexedDB von 1.0 (boot.js „mini-gladiator-saves“) wird nie geöffnet: MGSave liegt nur im Arbeitsspeicher
 const cache=new Map();
 window.MGSave={get:k=>cache.has(k)?cache.get(k):null,set(k,v){cache.set(k,v);},setMany(e){for(const [k,v] of e)cache.set(k,v);},removeProfile(key){for(const k of [...cache.keys()])if(k===key||String(k).startsWith(key+':'))cache.delete(k);},async flush(){},get error(){return '';}};
 if(!crypto.randomUUID)crypto.randomUUID=()=>([1e7]+-1e3+-4e3+-8e3+-1e11).replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
 window.ARENA_NEU_TEST=true;   // Anschlüsse an echte 1.0-Spielstände (arena-game, aufstellung-game, box-game, hunderennen) bleiben aus
 window.ArenaCareer={test:true,startHidden:true,gold:0,fights:0,wins:0,roosters:[],lions:[],dogs:[],fallen:[],log:[],settle(){},record(){},addFallen(){},nextDay(){},close(){}};
 window.ArenaTheoryIntro={active:()=>false,finish(){}};
 // Kampfeditor (kampfeditor.js): Kino-Einstellung und Tempo vor dem Laden von 1.0 in den Speicher dieses Rahmens legen. Im Spiel gibt niemand etwas mit, dann ändert sich nichts.
 Promise.resolve().then(()=>{const o=eltern&&eltern.AT3Kampf&&eltern.AT3Kampf.offen,s=o&&o.speicher;if(s)for(const k in s)if(k.startsWith('mg-kino')||k==='mg-tempo2')mem.set(k,String(s[k]));}).catch(()=>{});
 // ---------- Spieldateien: dieselbe Liste wie boot.js (ohne Pixel-Varianten), ohne die Teile, die 1.0-Spielstände oder Seiten von 1.0 ansteuern ----------
 // Test at3-g9d1 prüft, dass diese Liste mit boot.js übereinstimmt (bis auf AUSSER). skalp: in 1.0 noch ausgeschaltet (SK3a), hier nicht geladen.
 // KS15b: Könnensstufen (koennen-spiel.js) wie in 1.0 an, Regeln und Grenzen dort; Notausschalter ?koennen=0 an der Adresse von AT3.
 const DATEIEN=['profiles','data','household','management','scout','sim','begleithund','benchmark','school','world','forge','spy','kampfsound','zuschauer','audio','sprechsound','stimme','schreie','sprech-game','weapon-art','schild-art','arena','block-contact','hit-contact','reach-ai','techniques','manager','school-ui','world-ui','mobile','medicus-art','ludus','intro','forge-ui','forge-party','forge-intro','scene-nav','barracks','besondere','trader','wanderer-talk','wanderers','village-life','practice-yard','smith-wrath','archer-plot','hall','lion','hahn-engine','hahn-shots','hahn-arena','arena-beasts','arena-core','injury-shots','schaedelbruch','kader-filter','medic','battle-hud','face-shots','todes-fx','sturz-fx','gangarten','koennen-stufen','koennen/aufstehen','koennen/tritt','koennen/schildstoss','koennen/abstechen','koennen/kampfschritt','koennen-spiel','sortierung','at3/doktor-nah','doktor','annaehen','moderator','kino-kamera','arena-calibration','arena-challenges','arena-art','arena-game','arena-ui','box-engine','box-sfx','box-game','lesson','quality-odds','buy-odds-data','buy-odds','hahn-closeup','hs-career','hs-art','hs-sfx','huehnerschule','day-gold','equip-plus','wanderer-scene','beast-crypt','equip-quick','arena-report','outside-core','outside-art','outside-leader','outside-leader-ui','arena-leader-ui','relics','relic-masks','outside-notorious','bosses-1','bosses-2','bosses-3','bosses-4','bosses-5','outside-show','outside-wagon','outside','smith-quotes','scene-loader','bogner','hund','hund-sound','hund-shots','hund-zwinger','hundefang-texte','hundefang','hunderennen','netz-art','aufstellung-core','aufstellung-ui','talent-tags'];
 const AUSSER=['skalp','lanista-gier','aufstellung-game','ludus-render-test'];
 window.AT3_KAMPFFENSTER={DATEIEN,AUSSER};
 let fertig=0;const balken=()=>{const i=document.querySelector('#kfBoot i');if(i)i.style.width=Math.round(fertig/DATEIEN.length*100)+'%';};
 window.addEventListener('error',e=>{if(!window.AT3_KF_BEREIT)fehler(e.message);});
 // ---------- G9d4: Englisch beim Laden (kampf-en.js). Dateien aus sprache/kampf-en/index.json werden geholt, übersetzt und als Blob geladen. ----------
 // 1.0 bleibt unverändert. Fehlt etwas oder geht etwas schief, lädt die Datei einfach deutsch. ?de=1 schaltet die Übersetzung ab (zum Vergleichen).
 // L3 (LOEWE_FAHRPLAN.md): Löwen reißen in AT3 Glieder ab (L1) und ziehen Gesichter ab (L4a), Regeln unverändert aus arena-beasts.js; Nahaufnahmen englisch mit dem
 // Berberlöwen der neuen Katze (loewe-shots.js), aus dist/ nachgeladen, erst wenn ein Löwe kämpft. Notausschalter ?l3=0 (Löwe wie bisher). Hauptspiel 1.0 unberührt.
 if(!/[?&]l3=0/.test(location.search)){window.LOEWE_ABRISS=window.LOEWE_SKALP=window.LOEWE_AT3=true;window.LOEWE_NAH_BASIS='../';}
 const EN=window.AT3_KF_EN={an:!/[?&]de=1/.test(location.search),dateien:0,ersetzt:0,code:0,ms:0,fehler:[]},blob={};
 // G9d4d Begriffe: Schlüsseltexte aus 1.0-Daten erst bei der Anzeige englisch (Seitentext, title, Canvas-Schrift, Stimme). Der Code rechnet weiter deutsch.
 // Kosten: nur geänderte Textstücke, jedes Wort einmal (Zwischenspeicher); gemessen in AT3_KF_EN.begriffeMs.
 let BG=null;
 function begriffeAn(tr){if(!tr||!tr.zahl)return;BG=tr;EN.begriffe=tr.zahl;EN.begriffeMs=0;
  const tx=n=>{const v=n.nodeValue,r=tr(v);if(r!==v)n.nodeValue=r;};
  const ti=e=>{if(e.getAttribute)for(const k of ['title','aria-label']){const v=e.getAttribute(k);if(v){const r=tr(v);if(r!==v)e.setAttribute(k,r);}}};
  const lauf=root=>{if(root.nodeType===3){tx(root);return;}if(root.nodeType!==1||root.tagName==='SCRIPT'||root.tagName==='STYLE')return;ti(root);
   const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let n;while((n=w.nextNode())){if(n.nodeType===3){const p=n.parentNode;if(p&&p.tagName!=='SCRIPT'&&p.tagName!=='STYLE')tx(n);}else ti(n);}};
  new MutationObserver(ms=>{const t0=performance.now();for(const m of ms){if(m.type==='characterData')tx(m.target);else if(m.type==='attributes')ti(m.target);else for(const n of m.addedNodes)lauf(n);}EN.begriffeMs+=performance.now()-t0;})
   .observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['title','aria-label']});
  lauf(document.body);
  const P=window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype;
  if(P)for(const k of ['fillText','strokeText','measureText']){const o=P[k];P[k]=function(t){if(typeof t==='string'){const r=tr(t);if(r!==t){const a=[...arguments];a[0]=r;return o.apply(this,a);}}return o.apply(this,arguments);};}}
 async function englisch(){const KE=window.AT3KampfEN,t0=performance.now();if(!EN.an||!KE)return;
  const bgP=fetch('sprache/kampf-en/begriffe.json?v='+V).then(r=>r.json()).then(b=>{if(KE.begriffe)begriffeAn(KE.begriffe(b));}).catch(e=>EN.fehler.push('begriffe: '+e.message));
  try{const idx=await (await fetch('sprache/kampf-en/index.json?v='+V)).json();
   await Promise.all((idx.dateien||[]).filter(d=>DATEIEN.includes(d)).map(async d=>{try{
    const [src,w]=await Promise.all([fetch('../'+d+'.js?v='+V).then(r=>{if(!r.ok)throw Error(r.status);return r.text();}),fetch('sprache/kampf-en/'+d+'.json?v='+V).then(r=>{if(!r.ok)throw Error(r.status);return r.json();})]);
    const r=KE.uebersetze(src,w);blob[d]=URL.createObjectURL(new Blob([r.src+'\n//# sourceURL=en/'+d+'.js'],{type:'text/javascript'}));EN.dateien++;EN.ersetzt+=r.ersetzt;EN.code+=r.code;
   }catch(e){EN.fehler.push(d+': '+e.message);}}));
  }catch(e){EN.fehler.push('index: '+e.message);}
  await bgP;EN.ms=Math.round(performance.now()-t0);}
 // KP6 (KAMPFPLATZ_FAHRPLAN.md): Trägt der Auftrag platz {klasse, stufe, stil, spiele, seed}, bekommt arena.js beim Laden die drei Anschlüsse aus kampfplatz.js, und die Kulisse wird schon gemalt, während 1.0 lädt.
 // Nur Bild: Feld, Zufall und Ausgang bleiben gleich. Ohne platz (Überfall, Hahn, alte Aufzeichnung), mit ?kp=0 oder bei jedem Fehler steht die Arena aus 1.0.
 let KP=null,ARENA=null;
 async function kampfplatz(){await 0;const P=eltern&&eltern.AT3Kampf&&eltern.AT3Kampf.offen&&eltern.AT3Kampf.offen.platz;if(!P||P.biom!=null/* KF1: Fundort eines Fangkampfs (fangplatz.js), keine Arena */||/[?&]kp=0(?![0-9])/.test(location.search))return;
  await hole('kampfplatz');const K=window.AT3KAMPFPLATZ,w=K.wahl(P),nurRing=!!P.box;/* FS42: Boxkampf, nur die Anschlüsse; den Ring malt natur/ring.js selbst */if(!nurRing&&K.aus(w,location.search))return;const vor=nurRing?null:K.male(w,{v:'?v='+V});
  const r=await fetch('../arena.js?v='+V),t=r.ok&&K.einsetzen(await r.text());if(!t)throw Error('Anschluss in arena.js fehlt');ARENA=t;
  blob.arena=URL.createObjectURL(new Blob([t+'\n//# sourceURL=kp/arena.js'],{type:'text/javascript'}));if(!nurRing)KP={w,vor};}
 // FS (NATUERLICH_FAHRPLAN.md): natürliche Kampfbewegungen, nur Bild. ?fs=0 alles aus, ?fs2=0 usw. je Schritt; auch von der Elternseite gelesen.
 // Eingeschaltet sind nur die Schritte in FS_AN: seit FS10 das Prügeln mit den Fäusten, seit FS19 Fallen, Liegen, Aufstehen, Knien, Gehen und Stehen (FS11 bis FS18) für alle Waffen, seit FS33 alle Waffen und Schilde (FS20 bis FS32), seit FS40 der Ausdruck (FS34 bis FS39, Welle 5).
 // ?fs19=0 nimmt nur Fallen und Gehen zurück, ?fs33=0 nur die Waffen, ?fs40=0 nur den Ausdruck. Mit ?fs19=0&fs33=0 wirken Ebenen und Kern wieder nur bei Faustkämpfern (FSNUR, gelesen in natur/ebenen.js und kern.js).
 const fsQ=(()=>{let q=location.search;try{q+='&'+(eltern?eltern.location.search.slice(1):'');}catch(e){}return s=>new RegExp('[?&]'+s+'(?![0-9])').test(q);})(),FS_AN=[2,3,4,5,6,7,8,9,10].concat(fsQ('fs19=0')?[]:[11,12,13,14,15,16,17,18,45,49,50,55,57],fsQ('fs33=0')?[]:[20,21,22,23,24,25,26,27,28,29,30,31,32,33],fsQ('fs40=0')?[]:[34,35,38,39,40]),FS=n=>!fsQ('fs=0')&&!fsQ('fs'+n+'=0')&&(FS_AN.includes(n)||fsQ('fs=1'));window.FS51AUS=fsQ('fs51=0');/* FS51: Nacharbeit Knien und Taumeln */window.FS57=FS(57);/* FS57: Nacharbeit Handgemenge (natur/kern.js) */window.FS58AUS=fsQ('fs58=0');/* FS58: Nacharbeit Getroffene, Pfeile, Netz */window.FSNUR=fsQ('fs=1')||!fsQ('fs19=0')||!fsQ('fs33=0')?null:'fist';
 const JB=n=>FS(2)&&FS(3)&&!['jb','jb1','jb'+n].some(k=>fsQ(k+'=0'));/* JB7: Jubeln eingeschaltet */
 // RN3 (RENNEN_FAHRPLAN.md): natürliches Rennen, nur Bild. Aus bis zur Freigabe (RN_FREI in kampflauf.js), ?rn=1 an, ?rn=0 aus, ?rn3=0 bis ?rn11=0 je Schritt; gelesen auch von der Elternseite, weil L3AUS nur bekannte Schalter durchlässt.
 // Hier werden die Teile geladen und ihre Stellen in arena.js eingesetzt, angeschlossen wird in bereit(), also nach koennen-spiel, kampfansturm und kampfankunft.
 let RN=false;
 async function kampflauf(kp){await 0;let q=location.search;try{q+='&'+(eltern?eltern.location.search.slice(1):'');}catch(e){}const aus=n=>new RegExp('[?&]rn'+n+'=0(?![0-9])').test(q);if(aus('')||aus(3))return;
  await hole('kampflauf');const K=window.AT3LAUF;if(!K.RN_FREI&&!/[?&]rn=1(?![0-9])/.test(q))return;await Promise.all(K.TEILE.map((n,i)=>aus(i+4)?0:hole('kampflauf/'+n).catch(e=>console.warn('RN3',e))));if(FS(16))await hole('kampflauf/gehen').catch(e=>console.warn('FS16',e));/* FS16: Gehen */if(FS(3)&&FS(17))await hole('kampflauf/schritt').catch(e=>console.warn('FS17',e));/* FS17: Kampfschritt */if(FS(3)&&FS(16)&&FS(18)&&K.koerper&&K.gehen)await hole('kampflauf/gang').then(()=>{if(K.manier)K.manier.f52=!fsQ('fs52=0')/* FS52: Nacharbeit Gangarten */}).catch(e=>console.warn('FS18',e));/* FS18: Gangarten */RN=true;
  await kp;if(!K.stellen())return;const r=ARENA?null:await fetch('../arena.js?v='+V);if(r&&!r.ok)throw Error('arena.js fehlt');const t=K.einsetzen(ARENA||await r.text());if(blob.arena)URL.revokeObjectURL(blob.arena);blob.arena=URL.createObjectURL(new Blob([t+'\n//# sourceURL=rn/arena.js'],{type:'text/javascript'}));}
 // WS7: Waffe des Tages (waffe-des-tages.js) samt Texten daneben laden; fehlt sie, bleibt die Karte von 1.0
 const kpLos=kampfplatz().catch(e=>console.warn('KP6',e));
 Promise.all([englisch(),kpLos,kampflauf(kpLos).catch(e=>console.warn('RN3',e)),new Promise(ok=>{const s=document.createElement('script');s.src='waffe-des-tages.js?v='+V;s.onload=()=>ok(window.AT3WDT&&window.AT3WDT.bereit);s.onerror=ok;document.head.appendChild(s);})]).then(()=>DATEIEN.forEach((n,i)=>{if(n==='sim'){const r=document.createElement('script');r.async=false;r.src='ruestregel.js?v='+V;r.onerror=()=>fehler('ruestregel konnte nicht geladen werden');document.body.appendChild(r);}/* Rüstung schützt, vor sim.js wie im Kampfkern */const s=document.createElement('script');s.async=false;s.src=blob[n]||'../'+n+'.js?v='+V;
  s.onload=()=>{fertig++;balken();if(blob[n])URL.revokeObjectURL(blob[n]);if(i===DATEIEN.length-1)setTimeout(bereit,0);};s.onerror=()=>fehler(n+' konnte nicht geladen werden');document.body.appendChild(s);
  if(n==='hund'){const h=document.createElement('script');h.async=false;h.src='hundenamen.js?v='+V;document.body.appendChild(h);}/* HD1: englische Rassennamen */
  if(n==='arena'&&/[?&]pk=1(?![0-9])/.test(location.search))for(const t of['ruestung','teile','zierrat'/* PK3c */,'arsenal'/* PK3b */,'besondere','wunden'/* PK4 */,'maler']){const h=document.createElement('script');h.async=false;h.src='../figur/'+t+'.js?v='+V;h.onerror=()=>console.warn('PK2b');document.body.appendChild(h);}/* PK2b (KOERPER_FAHRPLAN.md): neuer Körper */
  if(n==='schild-art'){const h=document.createElement('script');h.async=false;h.src='../guertel-art.js?v='+V;document.body.appendChild(h);}/* GU2: Gürtel; fehlt die Datei, bleibt das braune Band */
  if(n==='injury-shots'){const h=document.createElement('script');h.async=false;h.src='../guertel-nah.js?v='+V;h.onerror=()=>console.warn('guertel-nah');document.body.appendChild(h);}/* GU5: Gürtel in den Nahaufnahmen */
  if(n==='koennen-spiel'&&FS(2)){const h=document.createElement('script');h.async=false;h.src='../natur/ebenen.js?v='+V;h.onerror=()=>console.warn('FS2');document.body.appendChild(h);}/* FS2: Drunter und drüber */
  if(n==='koennen-spiel'&&FS(3)){const h=document.createElement('script');h.async=false;h.src='../natur/kern.js?v='+V;h.onerror=()=>console.warn('FS3');document.body.appendChild(h);}/* FS3: Bewegungskern */
  if(n==='koennen-spiel'&&FS(3)&&FS(4))for(const t of['koennen','mut']){const h=document.createElement('script');h.async=false;h.src='../natur/'+t+'.js?v='+V;h.onerror=()=>console.warn('FS4');document.body.appendChild(h);}/* FS4: Könnerstufen und Selbstsicherheit */
  if(n==='koennen-spiel'&&FS(11)){const h=document.createElement('script');h.async=false;h.src='../natur/schwerkraft.js?v='+V;h.onerror=()=>console.warn('FS11');document.body.appendChild(h);}/* FS11: Schwerkraft beim Hinfallen */
  if(n==='koennen-spiel'&&FS(11)&&FS(12)){const h=document.createElement('script');h.async=false;h.src='../natur/fallen.js?v='+V;h.onerror=()=>console.warn('FS12');document.body.appendChild(h);}/* FS12: alle Arten zu fallen */
  if(n==='koennen-spiel')window.FS49AUS=!FS(49);/* FS49: Nacharbeit Liegen, gelesen in natur/liegen.js */
  if(n==='koennen-spiel'&&FS(2)&&FS(11)&&FS(13)){const h=document.createElement('script');h.async=false;h.src='../natur/liegen.js?v='+V;h.onerror=()=>console.warn('FS13');document.body.appendChild(h);}/* FS13: richtig liegen */
  if(n==='koennen-spiel'&&FS(2)&&FS(11)&&FS(13)&&FS(14)){const h=document.createElement('script');h.async=false;h.dataset.fs50=FS(50)?1:0/* FS50 */;h.src='../natur/aufstehen.js?v='+V;h.onerror=()=>console.warn('FS14');document.body.appendChild(h);}/* FS14: aufstehen */
  if(n==='koennen-spiel'&&FS(2)&&FS(11)&&FS(12)&&FS(13)&&FS(55)){const h=document.createElement('script');h.async=false;h.src='../natur/geschleift.js?v='+V;h.onerror=()=>console.warn('FS55');document.body.appendChild(h);}/* FS55: weggeschleift, gepackt, zweigeteilt */
  if(n==='koennen-spiel'&&FS(3)&&FS(20)){const h=document.createElement('script');h.async=false;h.src='../natur/schwert.js?v='+V;h.onerror=()=>console.warn('FS20');document.body.appendChild(h);}/* FS20: Gladius und Langschwert */
  if(n==='koennen-spiel'&&FS(3)&&FS(21)){const h=document.createElement('script');h.async=false;h.src='../natur/kurz.js?v='+V;h.onerror=()=>console.warn('FS21');document.body.appendChild(h);}/* FS21: Dolch und Kurzschwert */
  if(n==='koennen-spiel'&&FS(3)&&FS(22)){const h=document.createElement('script');h.async=false;h.src='../natur/zweihand.js?v='+V;h.onerror=()=>console.warn('FS22');document.body.appendChild(h);}/* FS22: Zweihandschwert */
  if(n==='koennen-spiel'&&FS(3)&&FS(23)){const h=document.createElement('script');h.async=false;h.src='../natur/axt.js?v='+V;h.onerror=()=>console.warn('FS23');document.body.appendChild(h);}/* FS23: Axt, Doppelaxt, Wurfaxt in der Hand */
  if(n==='koennen-spiel'&&FS(3)&&FS(25)){const h=document.createElement('script');h.async=false;h.src='../natur/speer.js?v='+V;h.onerror=()=>console.warn('FS25');document.body.appendChild(h);}/* FS25: Speer, Dreizack, Wurfspeer in der Hand */
  if(n==='koennen-spiel'&&FS(3)&&FS(26)){const h=document.createElement('script');h.async=false;h.src='../natur/hellebarde.js?v='+V;h.onerror=()=>console.warn('FS26');document.body.appendChild(h);}/* FS26: Hellebarde */
  if(n==='koennen-spiel'&&FS(3)&&FS(28)){const h=document.createElement('script');h.async=false;h.src='../natur/bogen.js?v='+V;h.onerror=()=>console.warn('FS28');document.body.appendChild(h);}/* FS28: Bogen und Armbrust */
  if(n==='koennen-spiel'&&FS(3)&&FS(29)){const h=document.createElement('script');h.async=false;h.src='../natur/wurf.js?v='+V;h.onerror=()=>console.warn('FS29');document.body.appendChild(h);}/* FS29: Wurfspeer, Wurfaxt, Netz */
  if(n==='koennen-spiel'&&FS(3)&&FS(24)){const h=document.createElement('script');h.async=false;h.src='../natur/wucht.js?v='+V;h.onerror=()=>console.warn('FS24');document.body.appendChild(h);}/* FS24: Keule, Streitkolben, Hammer */
  if(n==='koennen-spiel'&&FS(3)&&FS(27)){const h=document.createElement('script');h.async=false;h.src='../natur/schild.js?v='+V;h.onerror=()=>console.warn('FS27');document.body.appendChild(h);}/* FS27: Schilde */
  if(n==='koennen-spiel'&&FS(3)&&FS(30)){const h=document.createElement('script');h.async=false;h.dataset.fs56=fsQ('fs56=0')?0:1/* FS56 */;h.src='../natur/parade.js?v='+V;h.onerror=()=>console.warn('FS30');document.body.appendChild(h);}/* FS30: Waffenblock, Ausweichen, Kontern */
  if(n==='koennen-spiel'&&FS(3)&&FS(5)){const h=document.createElement('script');h.async=false;h.src='../natur/faust-gerade.js?v='+V;h.onerror=()=>console.warn('FS5');document.body.appendChild(h);}/* FS5: Deckung und Kopfschlag */
  if(n==='koennen-spiel'&&FS(3)&&FS(5)&&FS(9)){const h=document.createElement('script');h.async=false;h.src='../natur/faust-abwehr.js?v='+V;h.onerror=()=>console.warn('FS9');document.body.appendChild(h);}/* FS9: Blocken, Ducken, Kontern */
  if(n==='koennen-spiel'&&FS(3)&&FS(5)&&FS(8)){const h=document.createElement('script');h.async=false;h.src='../natur/faust-treffer.js?v='+V;h.onerror=()=>console.warn('FS8');document.body.appendChild(h);}/* FS8: der Getroffene */
  if(n==='koennen-spiel'&&FS(3)&&FS(5)&&FS(7)){const h=document.createElement('script');h.async=false;h.src='../natur/faust-tief.js?v='+V;h.onerror=()=>console.warn('FS7');document.body.appendChild(h);}/* FS7: Brustschlag, Aufwärtshaken, Tritt */
  if(n==='koennen-spiel'&&FS(3)&&FS(5)&&FS(6)){const h=document.createElement('script');h.async=false;h.src='../natur/faust-haken.js?v='+V;h.onerror=()=>console.warn('FS6');document.body.appendChild(h);}/* FS6: Haken und Schwinger */
  if(n==='koennen-spiel'&&FS(3)&&FS(5)&&FS(10)){const h=document.createElement('script');h.async=false;h.src='../natur/faust.js?v='+V;h.onerror=()=>console.warn('FS10');document.body.appendChild(h);}/* FS10: Abstand im Bild, fehlende Arme, mehrere gegen einen */
  if(n==='koennen-spiel'&&FS(3)&&FS(4)&&FS(34)){const h=document.createElement('script');h.async=false;h.src='../natur/haltung.js?v='+V;h.onerror=()=>console.warn('FS34');document.body.appendChild(h);}/* FS34: selbstsicher und ängstlich */
  if(n==='koennen-spiel'&&FS(3)&&FS(31)){const h=document.createElement('script');h.async=false;h.src='../natur/treffer.js?v='+V;h.onerror=()=>console.warn('FS31');document.body.appendChild(h);}/* FS31: getroffen von Waffen; nach faust-treffer.js, es hängt sich an dessen Zucken */
  if(n==='koennen-spiel'&&FS(3)&&FS(15)){const h=document.createElement('script');h.async=false;h.src='../natur/gleichgewicht.js?v='+V;h.onerror=()=>console.warn('FS15');document.body.appendChild(h);}/* FS15: taumeln, knien, zurücklehnen, stolpern */
  if(n==='koennen-spiel'&&FS(3)&&FS(4)&&FS(35)){const h=document.createElement('script');h.async=false;h.src='../natur/drohen.js?v='+V;h.onerror=()=>console.warn('FS35');document.body.appendChild(h);}/* FS35: sich bedrohen */
  if(n==='koennen-spiel'&&FS(2)&&FS(3)&&FS(32)){const h=document.createElement('script');h.async=false;h.src='../natur/ende.js?v='+V;h.onerror=()=>console.warn('FS32');document.body.appendChild(h);}/* FS32: Abstechen, Urteil und Hinrichtung */
  if(n==='koennen-spiel'&&FS(2)&&FS(3)&&FS(33)){const h=document.createElement('script');h.async=false;h.src='../natur/waffen.js?v='+V;h.onerror=()=>console.warn('FS33');document.body.appendChild(h);}/* FS33: alle Waffen zusammen */
  if(n==='koennen-spiel'&&FS(2)&&FS(3)&&FS(45)){const h=document.createElement('script');h.async=false;h.src='../natur/menge.js?v='+V;h.onerror=()=>console.warn('FS45');document.body.appendChild(h);}/* FS45: große Kämpfe und Handy */
  if(n==='koennen-spiel'&&JB(1))for(const t of['kern','muster']){const h=document.createElement('script');h.async=false;h.src='../natur/jubel/'+t+'.js?v='+V;h.onerror=()=>console.warn('JB1');document.body.appendChild(h);}/* JB1 (JUBEL_FAHRPLAN.md): Jubeln, seit JB7 eingeschaltet, aus mit ?jb=0, je Schritt ?jb1=0 bis ?jb7=0 */
  if(n==='koennen-spiel'&&JB(4)){const h=document.createElement('script');h.async=false;h.src='../natur/jubel/spotten.js?v='+V;h.onerror=()=>console.warn('JB4');document.body.appendChild(h);}/* JB4: Beleidigen und Drohen */
  if(n==='koennen-spiel'&&JB(2)){const h=document.createElement('script');h.async=false;h.src='../natur/jubel/springen.js?v='+V;h.onerror=()=>console.warn('JB2');document.body.appendChild(h);}/* JB2: Springen und Akrobatik */
  if(n==='koennen-spiel'&&JB(3)){const h=document.createElement('script');h.async=false;h.src='../natur/jubel/tanzen.js?v='+V;h.onerror=()=>console.warn('JB3');document.body.appendChild(h);}/* JB3: Tanzen */
  if(n==='koennen-spiel'&&JB(5)){const h=document.createElement('script');h.async=false;h.src='../natur/jubel/angeben.js?v='+V;h.onerror=()=>console.warn('JB5');document.body.appendChild(h);}/* JB5: Angeben und Publikum */
  if(n==='koennen-spiel'&&JB(6)){const h=document.createElement('script');h.async=false;h.src='../natur/jubel/kurz.js?v='+V;h.onerror=()=>console.warn('JB6');document.body.appendChild(h);}/* JB6: kurzer Jubel mitten im Kampf */
  if(n==='koennen-spiel'&&JB(7)){const h=document.createElement('script');h.async=false;h.src='../natur/jubel/wahl.js?v='+V;h.onerror=()=>console.warn('JB7');document.body.appendChild(h);}/* JB7: wer jubelt wie, Kamera am Kampfende */
  if(n==='koennen-spiel'&&FS(2)&&FS(3)&&FS(4)&&FS(38)){const h=document.createElement('script');h.async=false;h.src='../natur/angst.js?v='+V;h.onerror=()=>console.warn('FS38');document.body.appendChild(h);}/* FS38: Angst, Aufgeben, Flucht */
  if(n==='koennen-spiel'&&FS(2)&&FS(3)&&FS(39)){const h=document.createElement('script');h.async=false;h.src='../natur/gruppe.js?v='+V;h.onerror=()=>console.warn('FS39');document.body.appendChild(h);}/* FS39: Kameraden und Verlierer */
  if(n==='koennen-spiel'&&FS(2)&&FS(3)&&FS(4)&&FS(40)){const h=document.createElement('script');h.async=false;h.src='../natur/ausdruck.js?v='+V;h.onerror=()=>console.warn('FS40');document.body.appendChild(h);}/* FS40: Regie, wie oft was vorkommt */
  if(n==='koennen-spiel'){const h=document.createElement('script');h.async=false;h.src='kampfansturm.js?v='+V;document.body.appendChild(h);}/* Ansturm: Waffe schwingt nach hinten, Gebrüll; ?ansturm=0 */
  if(n==='koennen-spiel'&&!/[?&]ankunft=0(?![0-9])/.test(location.search)){const h=document.createElement('script');h.async=false;h.src='kampfankunft.js?v='+V;document.body.appendChild(h);}/* Schlag bei der Ankunft; ?ankunft=0 */}));

 // ---------- Nach dem Laden: Ludus wie die Testversionen (aufstellung-ui.js, Testteil), dann „bereit“ ----------
 let auftrag=null,bid=null,spec=null,kampf=null,aus=null,gesendet=false,t0=0;
 function bereit(){
  const M=window.MG,S=M&&M.s;if(!M||!window.AN){fehler('1.0 nicht vollständig geladen');return;}
  S.started=true;S.schoolName='Your ludus';try{const P=eltern&&eltern.AT3SPIEL&&eltern.AT3SPIEL.spielstand();if(P&&P.name)S.schoolName=P.name;}catch(e){}/* VB9: 1.0 hieße hier immer „Ludus Holz“ */S.lanista=S.lanista||{name:'Lanista',height:180,weight:85,veteran:true,appearance:{skin:'#d9ac82',shade:'#9c7353',hair:'#443025',style:1,beard:2,cloth:'#435e6a'}};
  try{const W=M.workshop;if(!W.state.master)W.hireMaster(W.sketch());W.state.intro='done';}catch(e){}
  try{M.trader.state.intro='done';}catch(e){}
  if(S.hall)S.hall.tut='done';else S.hall={tut:'done',recruit:null,tag:{}};
  S.lion={stage:'done',recruits:[],base:[]};S.medic=Object.assign(S.medic||{},{stage:'skip'});S.archerPlot={seen:0,asked:true,state:'declined'};S.wanderers={version:1,next:(S.day||1)+99999,group:null,known:[]};
  // G9d4c (Thomas 17.11.2026): Anführer wie in 1.0 aktiv (ab 5 eigenen Kämpfern), Texte englisch über arena-leader-ui/outside-leader.json
  // Kampfbericht von 1.0 abwarten: manager.js zeigt nach jedem Kampf die gewohnte Berichtsseite (M.onFinish → page 'report')
  const fin=M.onFinish;M.onFinish=function(report){
   // VB9: Prämie und Ruhm aus AT3 statt der Zahlen aus 1.0; Beute und Rezepte aus 1.0 gibt es dort nicht (nur Anzeige, gebucht wird im Weltkern)
   const L=auftrag&&auftrag.lohn;if(L&&report&&bid&&report.id===bid){S.gold+=(report.won?L.gold|0:0)-(report.gold|0);report.gold=report.won?L.gold|0:0;report.fame=report.won?L.ruhm|0:0;report.crowdDouble=false;report.loot=[];report.recipes=[];}
   const r=fin?fin.apply(this,arguments):undefined;if(report&&bid&&report.id===bid)setTimeout(zurueckKnopf,0);return r;};
  // G9d4d: Gesprochenes ebenfalls mit englischen Begriffen (Moderator-Sätze mit Verletzungen, Körperteilen aus 1.0-Daten)
  if(BG&&typeof M.speakLine==='function'){const sp=M.speakLine;M.speakLine=function(t){if(typeof t==='string'){const a=[...arguments];a[0]=BG(t);return sp.apply(this,a);}return sp.apply(this,arguments);};}
  {const F=M.faceShot,m=F&&F.paint;if(m)F.paint=function(g,w,h,o,t){return m.call(this,g,w,h,o&&o.g&&o.g.dokCross&&!o.crossEyes?{...o,crossEyes:true}:o,t);};}      // KH5: Hirngeschädigte vom Behandlungsstuhl schielen auch in den Großaufnahmen
  if(KP)KP.steht=window.AT3KAMPFPLATZ.starte(M,KP.w,{vor:KP.vor}).catch(e=>console.warn('KP6',e));      // KP6: neue Kulisse, sobald sie gemalt ist
  if(RN&&!window.AT3LAUF.anschluss(M))console.warn('RN3: Könnensstufen fehlen, Lauf bleibt aus');
  window.AT3_KF_BEREIT=true;melde({art:'bereit'});}
 window.addEventListener('message',e=>{if(e.source!==eltern||e.origin!==location.origin)return;const d=e.data||{};if(d.kf&&d.art==='auftrag'&&!auftrag&&!angenommen){angenommen=true;if(window.AT3ANKUNFT)window.AT3ANKUNFT.soll=!!(d.auftrag&&d.auftrag.ankunft);if(d.auftrag&&d.auftrag.modus==='hahn'){hahnkampf(d.auftrag);return;}if(d.auftrag&&d.auftrag.modus==='fang'){fangkampf(d.auftrag);return;}if(d.auftrag&&d.auftrag.modus==='nacht'){fangkampf(d.auftrag,'nachtkampf','AT3NACHTKAMPF');return;}if(d.auftrag&&d.auftrag.modus==='raub'){fangkampf(d.auftrag,'raubkampf','AT3RAUBKAMPF');return;}if(d.auftrag&&d.auftrag.modus==='bosstier'){fangkampf(d.auftrag,'bosstier','AT3BOSSTIER');return;}if(d.auftrag&&d.auftrag.modus==='tieruebung'){fangkampf(d.auftrag,'uebungsschau','AT3UEBUNGSSCHAU');return;}/* BT6: Übungskampf der Tiere ansehen */if(d.auftrag&&d.auftrag.modus==='tierring'){fangkampf(d.auftrag,'tierring/ansicht','L4TIERRING');return;}/* TK12: Kampf im Tierturnier ansehen */if(d.auftrag&&d.auftrag.modus==='box'){fangkampf(d.auftrag,'../natur/boxkampf','AT3BOXKAMPF');return;}/* FS42: Boxkampf im Ring */if(d.auftrag&&d.auftrag.modus==='wegelager'){fangkampf(d.auftrag,'weglauf','AT3WEGLAUF');return;}if(d.auftrag&&d.auftrag.modus==='raubzug'){fangkampf(d.auftrag,'raublauf','AT3RAUBLAUF');return;}Promise.all([arsenal(d.auftrag),loewe(d.auftrag),hahn(d.auftrag),wegelager(d.auftrag),quote(d.auftrag),d.auftrag&&d.auftrag.arenaboss?hole('bosskampf'):0/* BO13 */,d.auftrag&&d.auftrag.modus&&GS4?hole('gesicht').catch(()=>0):0,d.auftrag&&d.auftrag.modus==='wahl'?0:hole('kampftoeter').then(()=>hole('kampfchronik')).then(()=>/[?&]th5=0(?![0-9])/.test(location.search)?0:hole('kampfmitschrift')).catch(e=>console.warn('WS4/TH2',e))]).then(()=>{unbekannt(d.auftrag);if(d.auftrag&&d.auftrag.modus)arena(d.auftrag);else starte(d.auftrag);}).catch(e=>fehler(e&&e.message||e));}});
 // WL7 (WEGELAGERER_FAHRPLAN.md): Auftrag mit Feld wl = Kampf auf der Kampfkarte mit Weg (KF19b): Karte, Karren und Ochsen vor dem Kampf malen (wegkampf.js); sonst wird nichts davon geladen
 let WL=null;async function wegelager(a){if(!a||!a.wl)return;await hole('fangplatz');await hole('wegkampf');WL=await window.AT3WEGKAMPF.bilder(a.wl,a.spec);}
 // L3b1 (LOEWE_FAHRPLAN.md): kämpft ein Löwe mit, vor dem Kampf die neue Katze laden (loewe-katze.js). Ohne Löwen, bei der Auswahl und mit ?l3b=0 nichts; fehlt eine Datei, kämpft der Löwe wie in L3a.
 // NG2 (ARSENAL_FAHRPLAN.md): Arsenal-Stücke im Auftrag (Feld modell) vor dem Kampf laden; tauchen später welche auf, lädt das erste arsenalbild.js nach. Ohne Modell wird nichts geladen; ?ng=0, ?ng2=0 aus.
 async function arsenal(a){const M=window.MG;if(!M||/[?&]ng2?=0(?![0-9])/.test(location.search))return;let los=0;if(!window.AT3ARSENALBILD)M.modellBild=it=>{if(it&&it.modell&&!los){los=1;hole('arsenalbild').then(()=>window.AT3ARSENALBILD.frisch()).catch(e=>console.warn('NG2',e));}return null;};
  // NG3: Schilde (ns…) und Rüstungen (nr…) ebenso, sie malt arsenalruestung.js; ?ng3=0 aus
  const drei=!/[?&]ng3=0(?![0-9])/.test(location.search);let los3=0;if(drei&&!window.AT3ARSENALRUESTUNG)M.modellSchild=M.modellRuestung=it=>{if(!los3&&it&&/^n[sr]\d{3}$/.test(it.modell)){los3=1;los=1;hole('arsenalbild').then(()=>hole('arsenalruestung')).catch(e=>console.warn('NG3',e));}return null;};
  const L=[...new Set((JSON.stringify(a||0).match(drei?/"modell":"n[wsrb]\d{3}"/g:/"modell":"nw\d{3}"/g)||[]).map(s=>s.slice(10,15)))];if(!L.length)return;try{los=1;await hole('arsenalbild');if(L.some(n=>n[1]!=='w')){los3=1;await hole('arsenalruestung');}await window.AT3ARSENALBILD.lade(L);if(window.AT3WDT&&!/[?&]ng8=0(?![0-9])/.test(location.search)){await hole('ludus/arsenalbuch');await window.AT3WDT.arsenal(L);}/* NG8: der Ansager nennt sie beim Namen */}catch(e){console.warn('NG2',e);}}
 let angenommen=false;
 // Der Ansager nennt die Siegchance von „Kampf wählen“ (kampfquote.js), wenn der Auftrag sie trägt; sonst wird nichts geladen und er rechnet wie in 1.0
 async function quote(a){if(!a||!a.chance)return;try{await hole('kampfchance');await hole('kampfquote');const r=await fetch('sprache/kampfquote-en.json?v='+V);window.AT3QUOTE.setze(a.chance,window.AT3CHANCE.reihe,(await r.json()).texte);}catch(e){delete window.AT3QUOTE;console.warn('Quote',e);}}
 const GS4=!/[?&]gs4=0(?![0-9])/.test(location.search);
 const geholt={},hole=src=>geholt[src]||(geholt[src]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=src+'.js?v='+V;s.onload=ok;s.onerror=()=>no(Error(src+' fehlt'));document.head.appendChild(s);}));
 // L3b2: Löwen als Gegner in der Arena (loewe-arena.js): Angebote bei der Auswahl, Kopfbild (neue Katze) bei Auswahl und Termin; ?l3b2=0 keine Löwenangebote
 async function loeweArena(a){const q=location.search,mitL=((a.termin&&a.termin.offer&&a.termin.offer.enemy)||[]).some(u=>u&&u.kind==='lion'),an=a.modus==='wahl'&&!/[?&]l3b2=0/.test(q);
  try{await hole('loewe-arena');if(an||mitL){await hole('loewe-katze');for(const n of ['katze','katze-koepfe','katze-mini'])await hole('../'+n);}window.AT3LA.start({angebote:an});}catch(e){console.warn('L3b2',e);}}
 async function loewe(a){const q=location.search;if(a&&a.modus)await loeweArena(a);if(!a||a.modus==='wahl'||/[?&]l3b?=0/.test(q))return;const L=a.modus==='kampf'?(a.termin&&a.termin.offer&&a.termin.offer.enemy)||[]:[...((a.spec||{}).blue||[]),...((a.spec||{}).red||[])];
  if(!L.some(u=>u&&u.kind==='lion'))return;
  try{await hole('loewe-katze');const K=window.AT3LK,da={'tier-shots':'TIER_SHOTS','loewe-shots':'LOEWE_SHOTS'};for(const n of [...K.KERN,...K.BILD])if(!window[da[n]])await hole('../'+n);if(!K.start())throw Error('loewe-katze');window.Beasts.nahLoad=Promise.resolve();}catch(e){console.warn('L3b1',e);}}

 // HU3 (HUEHNER_FAHRPLAN.md): kämpft ein Hahn mit, vor dem Kampf hahn/anschluss.js laden: Rassen zeichnen (Haken an CF), nach dem Kampf buchen wie der Kampfkern. Ohne Hahn nichts; ?hu3=0, ?hu=0 aus.
 let hahnTag=null;
 async function hahn(a){if(!a||/[?&]hu3?=0(?![0-9])/.test(location.search))return;const L=a.modus?(a.termin&&a.termin.offer&&a.termin.offer.enemy)||[]:[...((a.spec||{}).blue||[]),...((a.spec||{}).red||[])],R=L.filter(u=>u&&u.kind==='rooster'&&u.R).map(u=>u.R);
  if(!R.length)return;try{await hole('hahn/anschluss');hahnTag=window.AT3HAHNAN.tag(a.tag);await window.AT3HAHNAN.bereit(window,R);}catch(e){console.warn('HU3',e);}}

 // HU8: Modus „hahn“ (hahn/arena.js, hahn/dorfplatz.js): Auswahl, Angebote, Dorfplatz und Ergebnis dort; nur der Arenakampf läuft hier wie jeder andere (starte) und geht über A.nach zurück.
 // „Nur Ergebnis“ rechnet der Kampfkern der Hauptseite.
 async function hahnkampf(a){try{await hole('hahn/anschluss');await hole('hahn/dorfplatz');await hole('hahn/arena');hahnTag=window.AT3HAHNAN.tag(a.tag);
   await window.AT3HAHNARENA.start(a,{v:V,melde,rechne:x=>eltern.AT3Kampf.rechne(x,new URL('.',location.href).href,V),
    starte:async x=>{await Promise.all([arsenal(x),loewe(x),hahn(x),hole('kampftoeter').then(()=>hole('kampfchronik')).then(()=>/[?&]th5=0(?![0-9])/.test(location.search)?0:hole('kampfmitschrift')).catch(e=>console.warn('WS4/TH2',e))]);starte(x);}});}
  catch(e){console.error(e);fehler(e&&e.message||e);}}

 // TF4b (TIERFANG_FAHRPLAN.md): Modus „fang“, wilde Tiere: Fernrohr, Kampf auf dem Platz des Funds und Tafel in fangkampf.js; hier nur der Aufruf.
 // NA11 (NACHTARBEIT_FAHRPLAN.md): Modus „nacht“, Kampf im Zimmer und in der Gasse, derselbe Aufruf mit nachtkampf.js.
 // RZ5 (RAUBZUG_FAHRPLAN.md): Modus „raub“, Kampf auf dem Kampfbild eines Betriebs oder die Szene ohne Wachen, derselbe Aufruf mit raubkampf.js.
 // BO4b (BOSSE_FAHRPLAN.md): Modus „bosstier“, Bosskampf mit Hunden oder Hähnen, derselbe Aufruf mit bosstier.js.
 // WL10 (WEGELAGERER_FAHRPLAN.md): Modus „wegelager“, Fernrohr und Kampf in einem Fenster (weglauf.js). K.kampf(Auftrag) = gewöhnlicher Kampf in diesem Fenster, sein Ergebnis geht über nach an weglauf.js.
 let nach=null;
 async function fangkampf(a,datei='fangkampf',name='AT3FANGKAMPF'){auftrag=a;await arsenal(a);try{await hole(datei);const K={v:V,melde,hole,vor:async()=>{try{await hole('kampftoeter');await hole('kampfchronik');await hole('kampfmitschrift');}catch(e){console.warn(datei,e);}unbekannt(a);},
   kampf:async x=>{await arsenal(x);await wegelager(x);await K.vor();return new Promise(ok=>{nach=ok;starte(x);});}};await window[name].start(a,K);}
  catch(e){console.error(e);const b=document.getElementById('kfBoot');if(b)b.style.display='';fehler(e&&e.message||e);}}

 // ---------- TH5 (TOTENHALLE_FAHRPLAN.md): fester Zufall und Wiederholung ----------
 // a.wieder = {kern: war „nur Ergebnis“, auf: aufgegeben bei dieser Kampfzeit, fuehrer, soll: {sieger, zeit, tot:[Kennungen]}, tag}: derselbe Kampf noch einmal zum Ansehen. Er meldet nur
 // Sieger, Zeit und Tote zurück, nie Daten, Prämie oder Lernen; Aufgeben und Anführerwechsel sind gesperrt. Statt der Abrechnung von 1.0 steht am Ende eine eigene Tafel.
 // TH5b: auch eine Wiederholung von „nur Ergebnis“ lässt den Fußstoß im Rechenschritt laufen, wie der Kampfkern jetzt (Notausschalter ?th5b=0)
 const TH5B=!/[?&]th5b=0(?![0-9])/.test(location.search),mitschrift=a=>({seed:a.seed,kern:!!(a.wieder&&a.wieder.kern),stoss:TH5B||!(a.wieder&&a.wieder.kern),auf:a.wieder&&a.wieder.auf,spur:window.TH5SPUR}),
  mitgeschrieben=()=>{const A=window.AT3MITSCHRIFT&&window.AT3MITSCHRIFT.akt();return A?{auf:A.auf,fuehrer:A.fuehrer}:null;};
 function wiederAn(a){if(!a.wieder)return;document.body.classList.add('at3-wieder');const b=document.createElement('div');b.id='kfWieder';b.textContent='Replay · Day '+(a.wieder.tag|0);document.body.appendChild(b);
  window.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-action="profilemenu"],[data-action="surrender"],[data-al="swap"]');if(t){e.preventDefault();e.stopImmediatePropagation();}},true);
  window.AN.listeners.push(o=>setTimeout(()=>wiederEnde(a,o),1200));}
 function wiederEnde(a,o){if(document.getElementById('kfWiederEnde'))return;const s=a.wieder.soll||{},tot=o.units.filter(u=>u.dead).map(u=>String(u.key)).sort(),gleich=o.winner===s.sieger&&tot.join('|')===(s.tot||[]).slice().sort().join('|');
  const d=document.createElement('div');d.id='kfWiederEnde';d.innerHTML='<div><b>'+(gleich?'That is how it went.':'That is not how it went.')+'</b><p>'+(gleich?'It went exactly like that the first time. Nobody learned anything.':'They rebuilt the arena since. You’ll have to take his word for it.')+
   '</p><small>Nothing was paid, nobody was hurt. Again.</small><button type="button" id="kfGrab">Back to the grave ▸</button></div>';document.body.appendChild(d);
  document.getElementById('kfGrab').onclick=()=>{if(gesendet)return;gesendet=true;melde({art:'ergebnis',ergebnis:{auftrag:a.id,wieder:1,gleich,sieger:o.winner,zeit:o.time,tot}});};}

 // ---------- KH2 (MEDICUS_FAHRPLAN.md): a.unb = [[Kennung, Name] …] der eigenen Leute mit Fragezeichen. Ihr Talent-Abzeichen, Kampfwert und Gelerntes zeigen „?“, die Summe der Gruppe
 // ebenso, ihr Profil bleibt zu. Nur Anzeige (Stilregeln, ein Beobachter nur für den Kampfverlauf der Abrechnung); 1.0 rechnet mit den echten Werten. Ohne Ungeprüfte passiert nichts.
 function unbekannt(a){const L=a&&Array.isArray(a.unb)?a.unb:[];if(!L.length)return;const q=s=>JSON.stringify(String(s)),fr='{font-size:0!important}',nach='::after{content:"?";font-size:12px}',css=[];
  for(const [id] of L){css.push('.tal-b[data-tal='+q(id)+']{display:none!important}');
   for(const s of ['[data-drag='+q(id)+'] .a-kw','.a-chip[data-drag='+q(id)+']>b','.a-learn:has([data-tal='+q(id)+']) li b'])css.push(s+fr,s+nach);css.push('.a-learn:has([data-tal='+q(id)+']) li small{display:none}');}
  css.push('.a-sum>span:nth-child(2) b'+fr,'.a-sum>span:nth-child(2) b'+nach,'.a-mine>span:not(.a-f){display:none}','.a-offer .a-meta:first-of-type>span:nth-child(2)'+fr,'.a-offer .a-meta:first-of-type>span:nth-child(2) b{font-size:12px}');
  const st=document.createElement('style');st.id='kfUnbekannt';st.textContent=css.join('\n');document.head.appendChild(st);
  document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-action]'),x=t&&t.dataset.action||'';if(L.some(([id])=>x.endsWith(':'+id)&&/^(detail|attributes|loadout|inspect):/.test(x))||/^nav:(gladiators|attributes|scout|team|benchmark)$/.test(x)){e.preventDefault();e.stopImmediatePropagation();hinweis('Not assessed yet. The doctor keeps that file in a jar.');}},true);
  const auf=()=>document.getElementById('auf'),putze=()=>{const r=auf();if(!r)return;for(const el of r.querySelectorAll('.a-ticker .a-o'))for(const [,n] of L)if(el.textContent.includes(n+' ('))for(const k of el.childNodes)if(k.nodeType===3)k.nodeValue=k.nodeValue.replace(/\(\d+\)/,'(?)');};
  if(a.modus==='kampf')new MutationObserver(M=>{if(M.some(m=>[...m.addedNodes].some(n=>n.querySelector&&n.querySelector('.a-ticker'))))putze();}).observe(document.body,{childList:true,subtree:true});}

 // ---------- Kampf genau wie arena-ui.js fight() (Kampfansicht des Spiels) ----------
 function starte(a){
  const M=window.MG,S=M.s,AN=window.AN;auftrag=a;wiederAn(a);
  try{
   spec=JSON.parse(JSON.stringify(a.spec));
   // Die eigenen Gladiatoren sind der Kader dieses abgeschotteten Ludus (Kampfbericht und Lernen wie im Spiel)
   S.roster=spec.blue.filter(u=>u.kind==='human'&&u.g).map(u=>{u.g.enemy=false;return u.g;});
   for(const u of spec.red)if(u.g)u.g.enemy=true;
   S.rng=(a.seed>>>0)||1;S.gold=a.lohn&&a.lohn.kasse!=null?a.lohn.kasse|0:S.gold|0;
   S.battle=null;try{M.ui.click('nav:home');}catch(e){console.warn(e);}
   try{window.HahnArena?.resetScene?.();}catch(e){}
   M.stains=[];M.limbs=[];M.swings=[];M.floaters=[];M.shake=0;for(const p of [...(M.fx||[]),...(M.shots||[])])p.active=false;
   window.AT3TOETER?.an(M);window.AT3CHRONIK?.an(M);      // WS4: Töter und Waffe je Totem · TH2: Taten je Kämpfer
   if(WL)window.AT3WEGKAMPF.fenster(M,a.wl,spec,WL);
   spec.league=0;const MS=window.AT3MITSCHRIFT,b=MS?MS.bau(M,a.seed,()=>AN.build(spec)):AN.build(spec);b.league=0;if(a.rot)b.opponent=a.rot;S.battle=b;bid=b.id;kampf=b;window.AT3MITSCHRIFT?.start(M,b,mitschrift(a));if(a.arenaboss)window.AT3BOSSKAMPF.arena(M,b,a.arenaboss);/* BO13 */
   AN.listeners.push(o=>{if(S.battle===b||b.id===bid)aus=o;});
   document.getElementById('kfBoot')?.remove();t0=performance.now();
   M.ui.render();melde({art:'laeuft'});
  }catch(e){console.error(e);fehler(e&&e.message||e);}}


 // ---------- GS4: Standbilder in der Auswahl ----------
 // 1.0 malt seine kleinen Porträts wie immer, bekommt je Person aber eine winzige leere Leinwand (kein Zeichnen von 100 Figuren auf einmal; Schattenriss als Hintergrund), in die später
 // das Standbild kommt. Jede neue Porträt-Leinwand wird durch das scharfe Standbild ersetzt: nur Sichtbares, gemerkt, im Kampfkern der Hauptseite gemalt. Löwen und Hunde bleiben. Mit Kampfbeginn ist Schluss, Kampf und Bericht sind unverändert.
 let gesichterAus=()=>{};
 function gesichter(a){const G=window.AT3GESICHT;let KA=null;try{KA=eltern&&eltern.AT3Kampf;}catch(e){}if(!GS4||!G||!KA||!KA.gesichter)return;
  const ART=window.ArenaArt,p0=ART.portrait,stuecke=g=>{try{return window.MG.armorItems(g).filter(Boolean);}catch(e){return [];}},art=new WeakMap(),klein=new Map(),tier=g=>!!(window.AT3LA&&window.AT3LA.istLoewe(g)),stempel=g=>{let s=art.get(g);if(!s)art.set(g,s=G.stempel(g,stuecke(g)));return s;},
   S=G.sammler({ka:()=>Promise.resolve(KA),basis:new URL('.',location.href).href,v:V,ruestung:stuecke,still:()=>!gestartet});
  const st=document.createElement('style');st.id='kfGesichter';st.textContent='#auf canvas.a-px{image-rendering:auto;background:radial-gradient(ellipse 34% 37% at 50% 46%,#3a3027 97%,transparent),radial-gradient(ellipse 60% 20% at 50% 106%,#3a3027 97%,transparent),#1c1712!important}#auf .a-card canvas,#auf .a-foes canvas,#auf .a-mine canvas{width:44px;height:55px}#auf .a-chip canvas{width:28px;height:35px}@media(max-width:619px){#auf .a-card{flex-direction:column;align-items:flex-start}#auf .a-card canvas{width:60px;height:75px}#auf .a-card .a-nm{width:100%}}';document.head.appendChild(st);
  if(modus==='wahl')ART.portrait=function(g){if(!g||!g.appearance||g.dead||tier(g))return p0.apply(this,arguments);const id=String(g.id);let c=klein.get(id);if(!c){c=document.createElement('canvas');c.width=c.height=1;klein.set(id,c);}return c;};
  const wer=(id,R)=>{const r=R.get(id);if(r)return r;for(const o of [...offersZuletzt,...(festOffer?[festOffer]:[])])for(const u of o.enemy||[])if(u.g&&String(u.g.id)===id)return u.g;return null;};
  const neu=n=>{if(n.nodeType!==1)return;const L=n.matches('canvas[data-por]')?[n]:[...n.querySelectorAll('canvas[data-por]')];if(!L.length)return;const D=[],R=new Map(window.MG.s.roster.map(g=>[String(g.id),g]));for(const cv of L){const id=cv.dataset.por,g=wer(id,R);if(!g||!g.appearance||g.dead||tier(g))continue;
    D.push({cv,spaet:true,key:()=>'kf:'+stempel(g),g,bild:b=>{const c=klein.get(id);if(c&&c.width===1){c.width=80;c.height=90;c.getContext('2d').drawImage(b,0,0,80,90);}}});}if(D.length)S.dazu(D);};
  const mo=new MutationObserver(M=>{if(gestartet)return;for(const m of M)for(const n of m.addedNodes)neu(n);});mo.observe(document.body,{childList:true,subtree:true});
  gesichterAus=()=>{mo.disconnect();S.zu();st.remove();};}

 // ---------- G9d2: Arena mit der Aufstellung aus 1.0 ----------
 let modus='',praemie=0,gewonnen=0,bewertung=null,offersZuletzt=[],festOffer=null,arenaBid=null,gestartet=false,vorKampf=null;
 // Herkunft der Gegner (Thomas 17.11.2026): ☠–☠☠ aus den drei nächsten Orten, ☠☠☠ aus den übrigen nahen Orten, ☠☠☠☠ aus der näheren, ☠☠☠☠☠ aus der ferneren Hälfte der fernen Städte
 function herkunft(o,orte){const N=(orte&&orte.nah)||[],F=(orte&&orte.fern)||[],sk=o.skulls|0;
  let L=sk<=2?N.slice(0,3):sk===3?N.slice(3):sk===4?F.slice(0,Math.ceil(F.length/2)):F.slice(Math.floor(F.length/2));if(!L.length)L=sk>=4&&F.length?F:N;if(!L.length)return;
  let h=2166136261;for(const c of String(o.id))h=Math.imul(h^c.charCodeAt(0),16777619);const ort=L[(h>>>0)%L.length];
  o.at3Ort={name:ort.name,art:ort.art,ortId:ort.ortId};o.label=o.label+' · from '+ort.name;  // G9d4c: Herkunft englisch
  for(const u of o.enemy||[])if(u.g)u.g.at3Herkunft={art:ort.art,ortId:ort.ortId,name:ort.name};}
 function hinweis(t){let h=document.getElementById('kfHinweis');if(!h){h=document.createElement('div');h.id='kfHinweis';document.body.appendChild(h);}h.textContent=t;clearTimeout(hinweis.z);hinweis.z=setTimeout(()=>h.remove(),9000);}
 function arena(a){
  const M=window.MG,S=M.s,A=window.Aufstellung,UI=window.AufstellungUI,AN=window.AN;auftrag=a;modus=a.modus==='kampf'?'kampf':'wahl';wiederAn(a);
  try{
   if(!A||!UI)throw Error('Aufstellung aus 1.0 fehlt');
   const l=document.createElement('link');l.rel='stylesheet';l.href='../aufstellung.css?v='+V;document.head.appendChild(l);document.body.classList.add('at3-arena');
   if(modus==='kampf'){window.AT3TOETER?.an(M);window.AT3CHRONIK?.an(M);}      // TH2: auch in der eigenen Arena
   S.roster=(a.kader||[]).map(k=>{k.g.enemy=false;return k.g;});
   vorKampf=new Map(S.roster.map(g=>[String(g.id),g]));      // K0: 1.0 nimmt Tote nach dem Kampf aus dem Kader; ihre Daten (dead) kommen von hier
   S.aufstellung=JSON.parse(JSON.stringify((modus==='kampf'?a.termin&&a.termin.auf:a.auf)||{}));
   if(a.lern)for(const k of ['training','strength','endurance','weapons','archery'])if(a.lern[k])S.buildings[k]=Math.max(S.buildings[k]|0,1);      // B4: Training Yard, Armoury (1.0: +3 % Lerntempo)
   if(a.wieder&&a.wieder.fuehrer)S.arenaLeaderId=a.wieder.fuehrer;S.gold=a.gold|0;S.day=(a.heute|0)+1;S.rng=(a.seed>>>0)||1;S.battle=null;
   festOffer=modus==='kampf'?JSON.parse(JSON.stringify(a.termin.offer)):null;
   const orig=A.offers;A.offers=function(){if(festOffer)return [festOffer];const o=orig.apply(this,arguments);o.forEach(x=>herkunft(x,a.orte));offersZuletzt=o;return o;};
   const C=window.ArenaCareer;C.settle=g=>{praemie=Math.max(0,Math.round(+g||0));};C.record=w=>{gewonnen=w?1:0;};
   // G9d3: Bewertung des Kampfs (A.judge: Spektakel, Ruhmfaktor) für die Tickets abgreifen; 1.0 bleibt unverändert, nur umhüllt
   const tr0=A.tracker;A.tracker=function(){const T=tr0.apply(this,arguments),d0=T.done;T.done=function(){const r=d0.apply(this,arguments);if(modus==='kampf')bewertung=r;return r;};return T;};
   const b0=AN.build;AN.build=function(){const erst=modus==='kampf'&&!arenaBid;const w=arguments,MS=erst&&window.AT3MITSCHRIFT,b=MS?MS.bau(M,a.seed,()=>b0.apply(AN,w)):b0.apply(this,w);if(erst){window.AT3MITSCHRIFT?.start(M,b,mitschrift(a));arenaBid=b.id;kampf=b;gestartet=true;gesichterAus();t0=performance.now();
     AN.listeners.push(o=>{aus=o;setTimeout(zurueckKnopf,1800);});document.getElementById('kfHinweis')?.remove();melde({art:'laeuft'});}return b;};
   document.getElementById('kfBoot')?.remove();
   gesichter(a);UI.open();
   if(modus==='wahl'){hinweis('Pick your men and an opponent. FIGHT! books the fight for tomorrow at noon; your men stop working in time and walk to the arena.');return;}
   const klick=q=>{const el=document.querySelector('#auf '+q);if(el)el.click();return !!el;};
   klick('[data-act="ready"]');klick('[data-offer="0"]');klick('[data-act="fight"]');
   if(!gestartet)hinweis('Someone in the group is not fit to fight. Change the group, choose the opponent again and press FIGHT!.');
  }catch(e){console.error(e);fehler(e&&e.message||e);}}
 // Knöpfe der 1.0-Aufstellung: Probe ×10, Menü, Reparieren, Ausrüsten, Nächster Tag, Bericht gibt es hier nicht (gehören zum 1.0-Ludus); ◀ schließt das Fenster;
 // „KAMPF!“ setzt im Modus „wahl“ den Termin; nach dem Kampf führt „Nochmal“ zurück in die Welt
 document.addEventListener('click',e=>{if(!modus)return;const el=e.target.closest&&e.target.closest('#auf [data-act]');if(!el)return;const act=el.dataset.act;
  const halt=()=>{e.preventDefault();e.stopPropagation();};
  if(['probe','menu','classic','report','repair','equip','nextday'].includes(act)){halt();return;}
  if(act==='exit'){halt();if(!gestartet)melde({art:'abbruch',text:'closed'});else sende();return;}
  if(act==='again'&&modus==='kampf'){halt();sende();return;}
  if(act==='fight'&&modus==='wahl'){halt();const s=document.querySelector('#auf .a-offer.a-sel'),o=s?offersZuletzt[+s.dataset.offer]:null;if(!o)return;
   const st=JSON.parse(JSON.stringify(window.AufstellungUI.state||{}));
   melde({art:'termin',termin:{gids:(st.lineup||[]).map(x=>String(x.id)),offer:JSON.parse(JSON.stringify(o)),auf:st,label:o.label,skulls:o.skulls|0,ort:o.at3Ort||null}});}},true);
 function sendeArena(){if(gesendet||!aus||auftrag.wieder)return;gesendet=true;const k=document.getElementById('kfZurueck');if(k){k.disabled=true;k.textContent='…';}
  const S=window.MG.s,ersetze=x=>{if(!x)return null;const t=JSON.stringify(x);return JSON.parse(arenaBid?t.split(JSON.stringify(arenaBid)).join(JSON.stringify('at3:'+auftrag.id)):t);};
  const G=id=>S.roster.find(g=>String(g.id)===String(id))||(vorKampf&&vorKampf.get(String(id)))||null;      // K0: Tote aus dem gemerkten Kader
  const erg={auftrag:auftrag.id,arena:1,praemie,gewonnen,spekt:bewertung?+bewertung.spect||1:1,ruhmMul:bewertung?+bewertung.fameMul||1:1,auf:JSON.parse(JSON.stringify(S.aufstellung||{})),angesehen:true,dauerMs:Math.round(performance.now()-t0),
   sieger:aus.winner,zeit:aus.time,einheiten:aus.units.map(u=>({key:String(u.key),art:u.kind,name:u.name,team:u.team,tot:!!u.dead,unten:!!u.down,leben:u.health,verletzt:!!u.injured,schwer:!!u.severe,
    verletzungen:u.injuries||[],kills:u.kills||0,ursache:u.cause||'',toeter:u.killer||'',g:u.team===0?ersetze(G(u.key)):null}))};
  if(window.AT3CHRONIK&&kampf)window.AT3CHRONIK.eintragen(window.MG,kampf,erg.einheiten);      // TH2
  melde({art:'ergebnis',ergebnis:Object.assign(erg,{mit:mitgeschrieben()})});}
 function zurueckKnopf(){if(auftrag&&auftrag.wieder||document.getElementById('kfZurueck'))return;const k=document.createElement('button');k.id='kfZurueck';k.type='button';
  k.innerHTML='Back to the world ▸<small>Survivors carry their lessons home. The rest carry nothing.</small>';k.onclick=sende;document.body.appendChild(k);}

 // ---------- Ergebnis wie kampfkern.js KK.rechne, genau einmal ----------
 function sende(){if(auftrag&&auftrag.wieder)return;if(modus){sendeArena();return;}if(gesendet||!auftrag)return;const o=aus||window.AN.last;if(!o){return;}gesendet=true;
  const k=document.getElementById('kfZurueck');if(k){k.disabled=true;k.textContent='…';}
  // 1.0 schreibt seine Kampfkennung (Uhrzeit + Zufall) in Wunden und Narben: durch die Auftragskennung ersetzen (wie der Kampfkern)
  const ersetze=x=>{if(!x)return null;const t=JSON.stringify(x);return JSON.parse(bid?t.split(JSON.stringify(bid)).join(JSON.stringify('at3:'+auftrag.id)):t);};
  const nachher={};if(hahnTag)window.AT3HAHNAN.buchen(window.MG,kampf,o);for(const u of [...spec.blue,...spec.red])nachher[u.key]=ersetze(u.g||u.D||u.L||(hahnTag?u.R:null));
  const erg={auftrag:auftrag.id,seed:auftrag.seed>>>0,sieger:o.winner,zeit:o.time,zeitAus:!!o.timeout,haengt:!!o.stuck,angesehen:true,
   dauerMs:Math.round(performance.now()-t0),
   einheiten:o.units.map(u=>({key:u.key,art:u.kind,name:u.name,team:u.team,tot:!!u.dead,unten:!!u.down,leben:u.health,verletzt:!!u.injured,schwer:!!u.severe,
    verletzungen:u.injuries||[],kills:u.kills||0,ursache:u.cause||'',toeter:u.killer||'',verlust:u.loss,g:nachher[u.key]||null}))};
  if(window.AT3TOETER&&kampf)window.AT3TOETER.eintragen(window.MG,kampf,erg.einheiten);
  if(window.AT3CHRONIK&&kampf)window.AT3CHRONIK.eintragen(window.MG,kampf,erg.einheiten);      // TH2
  if(auftrag.hahn){k?.remove();window.AT3HAHNARENA.nach(erg);return;}      // HU8
  if(nach){const f=nach;nach=null;f(Object.assign(erg,{mit:mitgeschrieben()}));return;}      // WL10
  melde({art:'ergebnis',ergebnis:Object.assign(erg,{mit:mitgeschrieben()})});}
})();
