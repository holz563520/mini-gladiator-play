'use strict';
/* BÄREN-KAMPF-EDITOR (baer-kampf.html, Schritte B3a bis B5a; Reiter Kampf, Attacken mit Übungsfigur, Wunden von Hand, Nahaufnahmen): baut mit BAER.K.build (baer-kampf.js) einen Kampf Bär gegen Mensch, Hund oder Bär,
   zeigt Zustand, Wunden, Kampfbericht, löst einzelne Angriffe aus und rechnet viele Kämpfe ohne Bild. Bedienung Deutsch, Bäreninhalte Englisch.
   Ändert keinen Spielstand: Der Speicher des Spiels wird hier gar nicht geladen, M.persist ist abgeschaltet. */
(()=>{
const M=window.MG,B=window.BAER,K=B?.K,DOG=window.DOG,$=id=>document.getElementById(id);
if(!M||!K||!window.AN){window.onerror?.('Spielmodule unvollständig geladen','baer-kampf-editor',0);return;}
const S=M.s;M.persist=()=>true;S.options=S.options||{};S.options.sound=false;S.options.music=false;S.options.speed=1;
const nf=(v,d=1)=>Number(v).toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d}),esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;');
const STUFEN=['0 · Gewöhnlich','1 · Erfahren','2 · Talentiert','3 · Elite','4 · Champion','5 · Ausnahmetalent','6 · Legende'];
const WAFFEN=[['gladius','Gladius'],['short','Kurzschwert'],['long','Langschwert'],['dagger','Dolch'],['spear','Speer'],['trident','Dreizack'],['axe','Axt'],['doubleaxe','Doppelaxt'],['club','Keule'],['mace','Streitkolben'],['hammer','Hammer'],['halberd','Hellebarde'],['greatsword','Zweihandschwert'],['fist','Fäuste']];
const RUEST=[['none','keine'],['leather','Leder'],['medium','Schienen'],['metal','Metall']];
const val=id=>$(id).value;

// ---------- Auswahlfelder ----------
for(const s of ['A','B']){
 for(let i=1;i<=6;i++)$('zahl'+s).insertAdjacentHTML('beforeend',`<option value="${i}"${(s==='B'?i===2:i===1)?' selected':''}>${i}</option>`);
 let grp='';for(const b of B.BREEDS){if(b.group!==grp){grp=b.group;$('sorte'+s).insertAdjacentHTML('beforeend',`<optgroup label="${esc(grp)}"></optgroup>`);}
  $('sorte'+s).lastElementChild.insertAdjacentHTML('beforeend',`<option value="${b.id}"${b.id==='brown'?' selected':''}>${'☠'.repeat(b.skulls)} ${esc(b.name)} · ${b.kg0} kg${b.built?'':' *'}</option>`);}
 for(const b of (DOG?.BREEDS||[]))$('rasse'+s).insertAdjacentHTML('beforeend',`<option value="${b.id}"${b.id==='mastiff'?' selected':''}>${esc(b.name||b.id)}</option>`);
 STUFEN.forEach((t,i)=>$('stufe'+s).insertAdjacentHTML('beforeend',`<option value="${i}"${i===2?' selected':''}>${t}</option>`));
 for(const [id,n] of WAFFEN)$('waffe'+s).insertAdjacentHTML('beforeend',`<option value="${id}">${n}</option>`);
 for(const [id,n] of RUEST)$('ruest'+s).insertAdjacentHTML('beforeend',`<option value="${id}"${id==='leather'?' selected':''}>${n}</option>`);
}
function sync(){for(const s of ['A','B']){const art=val('art'+s);for(const l of $('art'+s).closest('.team').querySelectorAll('[data-fuer]'))l.hidden=l.dataset.fuer!==art;}
 for(const k of ['tear','head','skalp','schaden','haerte','tempo','umwerfen','bein','beinZug']){K.OPT[k]=+val(k);$(k+'Text').textContent=nf(K.OPT[k],2)+'×';}K.OPT.boden=$('boden').checked?1:0;K.OPT.bodenOut=val('bodenOut')||null;/* B3d3 */}

// ---------- Aufstellung ----------
function mensch(team,s,i){const q=+val('stufe'+s),rng=S.rng,g=M.makeGladiator(q,team===1);S.rng=rng;g.role='Soldat';
 const w=val('waffe'+s),mat=val('ruest'+s),armor={};if(mat!=='none')for(const d of M.armorDefs)armor[d.id]=M.makeItem('armor',d.id,Math.min(q,4),mat);
 g.enemyGear={weapon:w==='fist'?null:M.makeItem('weapon',w,Math.min(q,4),'metal'),secondary:null,shield:null,armor};g.equipment={weapon:null,secondary:null,shield:null,armor:{}};return {kind:'human',g,key:s+i};}
function baer(s,i){const id=val('sorte'+s);let D;if(val('werte')==='typisch'){D=B.typical(id);D.stats={...B.breed(id).werte};D.id='t'+s+i+Date.now().toString(36);D.name=B.create(id).name;}else D=B.create(id);return {kind:'bear',D,key:s+i};}
function hund(s,i){const D=DOG.create(val('rasse'+s));D.name=D.name||'Dog';return {kind:'dog',D,key:s+i};}
// B4a: der Löwe aus 1.0 (Rex Vetus, arena-beasts.js, unverändert) mit typischen Werten, gesund und satt (wie „alt neben neu“ im Katzen-Kampf-Editor)
function loewe(s,i){return {kind:'lion',key:s+i,L:{id:'loewe'+s+i+Date.now().toString(36),name:i?'Rex '+(i+1):'Rex',epithet:'',age:8,stats:{kraft:60,tempo:60,zaeh:50,wild:60},condition:{health:100,blood:100,rear:100,hunger:0},wounds:[],scars:0,wins:0,kills:0,fights:0}};}
function seite(s,team){const n=+val('zahl'+s),art=val('art'+s),L=[];for(let i=0;i<n;i++)L.push(art==='bear'?baer(s,i):art==='dog'?hund(s,i):art==='lion'?loewe(s,i):mensch(team,s,i));return L;}
let tab='kampf';
// Reiter Attacken und Wunden (B3b2): erster Bär der Seite A gegen eine Übungsfigur mit der Ausrüstung der Seite B
let fangSpec=null;// B6b: Kampf Bär gegen Hund, Löwe oder Bär auch im Reiter Nahaufnahmen
const spec=()=>fangSpec||(tab==='kampf'?{blue:seite('A',0),red:seite('B',1),title:'Bear pit'}:{blue:[baer('A',0)],red:[mensch(1,'B',0)],title:'Bear pit'});
let run=null;
function build(){TS?.skip();K.force=null;K.forceLimb=null;S.battle=null;M.shots?.forEach?.(p=>p.active=false);M.fx?.forEach?.(p=>p.active=false);/* kein Blut aus dem vorigen Kampf */M.stains.length=0;if(M.limbs)M.limbs.length=0;
 const b=K.build(spec());b.time=b.startTime=0;S.battle=b;run={b,end:0};S.options.speed=+val('spd');
 if(tab!=='kampf'){const pu=b.actors.find(a=>!a.bear&&!a.dog);if(pu)pu.puppe=!(tab==='attacken'&&$('wehrt').checked);for(const a of b.actors)if(a.bear)a.threatDone=true;}$('pause').textContent='⏸ Pause';logLen=-1;for(const a of b.actors)if(a.bear)TS?.prewarm?.(a);
 intro(b);}// B6c: Vorstellung jedes Bären zu Kampfbeginn (Kampfzeit steht, solange sie läuft)
function intro(b,all=false){if(!TS||TS.introOff||!K.OPT.nah||(!all&&(tab!=='kampf'||!$('vorstellung')?.checked)))return;for(const a of b.actors)if(a.bear)TS.play({kind:'intro',bear:a});}// Bärenkopf der Nahaufnahme vormalen
$('go').onclick=build;
function setTab(t){tab=t;for(const k of $('tabs').children)k.classList.toggle('primary',k.dataset.tab===t);for(const e of document.querySelectorAll('[data-tabs]'))e.hidden=!e.dataset.tabs.split(' ').includes(t);
 K.OPT.ueben=t==='kampf'?0:1;K.OPT.zeigen=t==='attacken'&&$('zeigen').checked?1:0;K.force=null;build();}
$('tabs').onclick=e=>{const t=e.target.closest('[data-tab]')?.dataset.tab;if(t)setTab(t);};
$('zeigen').onchange=()=>{K.OPT.zeigen=tab==='attacken'&&$('zeigen').checked?1:0;};$('wehrt').onchange=build;$('puppeNeu').onclick=build;
// ---------- Nahaufnahmen (B5a): Kopf zerdrücken und Glied abreißen, aus dist/tier-shots.js (echtes Gesicht und echte Ausrüstung des Spiels, echter Bär) ----------
const TS=window.TIER_SHOTS,shotCv=$('shotCanvas');S.options.closeups='all';// B3b3: Nahaufnahmen von 1.0 an (bei allen, Stufe Standard), wählbar in der Tafel wie im Spiel
const TK=window.TIER_KINO;// B3b3: Bären-Nahaufnahmen im geteilten Kinobild (tier-kino.js)
const LIMB_DE={lh:'linke Hand',rh:'rechte Hand',lfa:'linker Unterarm',rfa:'rechter Unterarm',lua:'linker Arm',rua:'rechter Arm',lf:'linker Fuß',rf:'rechter Fuß',lsh:'linker Unterschenkel',rsh:'rechter Unterschenkel',lt:'linkes Bein',rt:'rechtes Bein'};
let nahInfo='';
if(TS){for(const id of TS.LIMBS)$('nahGlied').insertAdjacentHTML('beforeend',`<option value="${id}"${id==='rfa'?' selected':''}>${LIMB_DE[id]}</option>`);
 // Der Kampfkern ruft K.shot im Bild des Geschehens. Nur im sichtbaren Kampf, nie in gerechneten Serien (dort ist S.battle ein anderer Kampf).
 // B5c1: Prankenhieb und Hieb von oben im Kampf wie bei den Hunden (DOG.shotNote): nur schwere Treffer (ab NAH_MIN Schaden), jede Art je Opfer einmal im Kampf,
 // ein tödlicher Treffer immer; läuft schon eine Nahaufnahme, entfällt die neue. Vom Knopf ausgelöste Angriffe (nahForce) zeigen sie immer.
 const NAH_MIN=35,seen=new Set();let seenB=null,nahForce=false;$('nahMin').textContent=NAH_MIN;
 // B5c2: Bisse wie die Prankenhiebe; Schwellen nach Messung (Braunbär gegen Stufe 3 in Leder: Biss am Stehenden im Mittel 13 Schaden, am Liegenden 21)
 const NAH_MIN_BISS=20,NAH_MIN_PIN=35;$('nahMinBiss').textContent=NAH_MIN_BISS;$('nahMinPin').textContent=NAH_MIN_PIN;
 const BISS_DE={head:'Kopf',neck:'Nacken/Schulter',arm:'Arm',leg:'Bein',body:'Rumpf'},BSTELLE_DE={head:'Kopf',neck:'Nacken',ls:'linke Schulter',rs:'rechte Schulter',chest:'Brust',belly:'Bauch',lua:'linker Oberarm',rua:'rechter Oberarm',lfa:'linker Unterarm',rfa:'rechter Unterarm',lh:'linke Hand',rh:'rechte Hand',lt:'linker Oberschenkel',rt:'rechter Oberschenkel',lsh:'linke Wade',rsh:'rechte Wade',lf:'linker Fuß',rf:'rechter Fuß'};
 for(const [id,de] of Object.entries(BSTELLE_DE))$('nahBiss').insertAdjacentHTML('beforeend',`<option value="${id}"${id==='neck'?' selected':''}>${de}</option>`);
 // B6a: Waffenarten und Stellen am Bären; Schwelle nach Messung (Gladiator Stufe 3 gegen Braunbär: Treffer im Mittel 1,4 Gewebepunkte, 9 von 10 unter 2, die stärksten gut 4)
 const NAH_MIN_WUNDE=2.2;$('nahMinWunde').textContent=NAH_MIN_WUNDE;
 const WAFFE_DE={sword:'Schwert',dagger:'Dolch',spear:'Speer',trident:'Dreizack',axe:'Axt',halberd:'Hellebarde',blunt:'Keule/Hammer',fist:'Faust',arrow:'Pfeil',bolt:'Armbrustbolzen',javelin:'Wurfspeer',throwaxe:'Wurfaxt'},
  WAFFE_ID={sword:'gladius',dagger:'dagger',spear:'spear',trident:'trident',axe:'axe',halberd:'halberd',blunt:'mace',fist:'fist',arrow:'bow',bolt:'crossbow',javelin:'javelin',throwaxe:'throwaxe'},
  BTEIL_DE={kopf:'Kopf',hals:'Hals',brust:'Brust',bauch:'Flanke',vl:'Vorderlauf',hl:'Hinterlauf'};
 for(const [id,de] of Object.entries(WAFFE_DE))$('nahWaffe').insertAdjacentHTML('beforeend',`<option value="${id}">${de}</option>`);
 for(const [id,de] of Object.entries(BTEIL_DE))$('nahTeil').insertAdjacentHTML('beforeend',`<option value="${id}"${id==='brust'?' selected':''}>${de}</option>`);
 const STELLE_DE={face:'Gesicht',chest:'Brust',belly:'Bauch',back:'Rücken',arm:'Arm'};
 // B6b: Tier gegen Bär (b = der Bär, V = Hund, Löwe oder anderer Bär). Weggeschlagener Hund, Umwerfen und Nackenbiss: das erste Mal je Paar immer;
 // Löwe ab NAH_MIN_LOEWE, Biss beim Ringen ab NAH_MIN_RING Gewebepunkten (gemessen: Löwe gegen Braunbär 1,8–3,8, Bisse beim Ringen 0,7–1,1; vorläufig), je Paar und Art einmal (Ringen je Stelle), tödlich immer.
 const NAH_MIN_LOEWE=2.2,NAH_MIN_RING=1;let fangForce=false;$('nahMinLoewe').textContent=NAH_MIN_LOEWE;$('nahMinRing').textContent=NAH_MIN_RING;
 const FANG_DE={swat:'Hund weggeschlagen',maul:'Löwe am Bären',floor:'Löwe wirft um',clinch:'Ringen: Biss',nape:'Nackenbiss (Bär)'};
 const fangShot=(b,V,limb,o)=>{if(!TS.ready()||!run||S.battle!==run.b||!b?.bear||!V?.g)return false;const how=o.how,key=(b.id??b.g.name)+'|fang|'+(V.id??V.g.name)+'|'+how+(how==='clinch'?'|'+limb:'');if(seenB!==run.b){seenB=run.b;seen.clear();}
  const heavy=how==='maul'?(o.dmg||0)>=NAH_MIN_LOEWE:how==='clinch'?(o.dmg||0)>=NAH_MIN_RING:true;if(!fangForce&&!o.kill&&(TS.active||!heavy||seen.has(key)))return false;if(TS.active&&!o.kill)return false;fangForce=false;seen.add(key);
  TS.play({kind:'fang',victim:b,attacker:V,part:limb,...o});nahInfo='Tier gegen Bär: '+FANG_DE[how]+', '+(BTEIL_DE[limb]||limb)+(o.dmg?', '+nf(o.dmg,1)+' Gewebepunkte':'')+(o.kill?', tödlich':'');return true;};
 // B6d: Tod des Bären. Läuft oder wartet schon eine tödliche Nahaufnahme dieses Bären (Mensch oder Tier), zeigt sie das Sterben schon: keine zweite.
 const deathShot=(b,V,o)=>{if(!TS.ready()||!run||S.battle!==run.b||!b?.bear)return false;if([TS.cur,...TS.q].some(e=>e?.kill&&e.bear===b))return false;
  TS.play({kind:'death',bear:b,attacker:V,cause:o.cause});nahInfo='Tod des Bären: '+(o.cause||'')+(V?' (durch '+V.g.name+')':'');return true;};
 // B3d2: Drag beim Beinbiss läuft gleichzeitig mit der Arena (die Kampfzeit steht nicht); eine laufende Nahaufnahme hat Vorrang, außer der Knopf hat es verlangt
 const dragShot=(b,V,limb,o)=>{if(!TS.ready()||!run||S.battle!==run.b||!V?.g||!b?.bear)return false;if(TS.active){if(!nahForce)return false;TS.skip();}nahForce=false;
  TS.play({kind:'drag',bear:b,victim:V,part:limb,shake:!!o.shake});nahInfo=(o.shake?'Beinbiss, Schütteln: ':'Beinbiss, Drag: ')+({lsh:'linke Wade',rsh:'rechte Wade',lt:'linker Oberschenkel',rt:'rechter Oberschenkel'}[limb]||limb)+' (läuft gleichzeitig mit der Arena)';return true;};
 // B3d3: Abwehr am Boden (Arme vor dem Gesicht, Tritt nach dem Tier) läuft wie Drag gleichzeitig mit der Arena, einmal je Liegen (das zählt baer-kampf.js)
 const bodenShot=(b,V,o)=>{if(!TS.ready()||!run||S.battle!==run.b||!V?.g||!b?.bear)return false;if(TS.active){if(!nahForce)return false;TS.skip();}nahForce=false;
  TS.play({kind:'boden',bear:b,victim:V,how:o.how});nahInfo='Am Boden: '+(o.how==='kick'?'Tritt nach dem Tier':'Arme vor dem Gesicht')+' (läuft gleichzeitig mit der Arena)';return true;};
 K.shot=(kind,b,V,limb,o={})=>{if(kind==='death')return deathShot(b,V,o);if(kind==='drag')return dragShot(b,V,limb,o);if(kind==='boden')return bodenShot(b,V,o);if(kind==='fang')return fangShot(b,V,limb,o);if(!TS.ready()||!run||S.battle!==run.b||!V?.g||V.bear||V.dog)return false;
  // B6a: Mensch verletzt Bär (b = der Bär, V = der Gladiator): nur schwere Treffer (ab NAH_MIN_WUNDE Gewebepunkten), je Waffenart und Stelle einmal je Bär, tödlich immer
  if(kind==='hurt'){const key=(b.id??b.g.name)+'|hurt|'+o.cls+'|'+limb;if(seenB!==run.b){seenB=run.b;seen.clear();}
   if(!nahForce&&!o.kill&&(TS.active||(o.dmg||0)<NAH_MIN_WUNDE||seen.has(key)))return false;nahForce=false;seen.add(key);
   TS.play({kind:'hurt',victim:b,attacker:V,part:limb,...o});nahInfo='Mensch verletzt Bär: '+(WAFFE_DE[o.cls]||o.cls)+', '+(BTEIL_DE[limb]||limb)+', '+nf(o.dmg||0,1)+' Gewebepunkte'+(o.kill?', tödlich':'');return true;}
  if(kind==='claw'||kind==='slam'){const zone=kind==='slam'?'slam':TS.zoneOf(limb,o.back),key=(V.id??V.g.name)+'|'+kind+'|'+zone;if(seenB!==run.b){seenB=run.b;seen.clear();}
   if(!nahForce&&!o.kill&&(TS.active||(o.dmg||0)<NAH_MIN||seen.has(key)))return false;nahForce=false;seen.add(key);
   TS.play({kind,limb,victim:V,beast:TS.bear(b),...o});nahInfo=(kind==='slam'?'Hieb von oben':'Prankenhieb: '+STELLE_DE[zone]+(zone==='face'&&o.sloth?' (Sichelkrallen)':''))+', '+nf(o.dmg||0,1)+' Schaden'+(o.kill?', tödlich':'');return true;}
  // B5c3: Wegzerren zeigt den ersten Biss beim Zerren je Opfer (wie Abriss und Kopfbiss ohne Schadensschwelle), der Genickbiss immer
  if(kind==='pin'&&o.drag){const key=(V.id??V.g.name)+'|drag';if(seenB!==run.b){seenB=run.b;seen.clear();}if(!nahForce&&(TS.active||seen.has(key)))return false;nahForce=false;seen.add(key);
   TS.play({kind,limb,victim:V,beast:TS.bear(b),...o});nahInfo='Wegzerren: '+(BSTELLE_DE[limb]||limb);return true;}
  if(kind==='nape'){TS.play({kind,limb:'neck',victim:V,beast:TS.bear(b),...o});nahInfo='Genickbiss';return true;}
  if(kind==='bite'||kind==='pin'){const zone=TS.biteZone(limb),key=(V.id??V.g.name)+'|'+kind+'|'+zone,min=kind==='pin'?NAH_MIN_PIN:NAH_MIN_BISS;if(seenB!==run.b){seenB=run.b;seen.clear();}
   if(!nahForce&&!o.kill&&(TS.active||(o.dmg||0)<min||seen.has(key)))return false;nahForce=false;seen.add(key);
   TS.play({kind,limb,victim:V,beast:TS.bear(b),...o});nahInfo=(kind==='pin'?'Niederdrücken: ':o.held?'Biss (gepackt): ':'Biss: ')+(BSTELLE_DE[limb]||limb)+', '+nf(o.dmg||0,1)+' Schaden'+(o.kill?', tödlich':'');return true;}
  TS.play({kind,limb,victim:V,beast:TS.bear(b),...o});nahInfo=kind==='crush'?'Kopfbiss':kind==='flay'?'Gesicht abziehen ('+(limb==='claw'?'Krallen':'Zähne')+')':'Abriss: '+(LIMB_DE[limb]||limb)+(o.toss?', Glied schleudern':'');return true;};
 // B6c: Knopf Vorstellung. Im Kampf: der Kampf beginnt neu und jeder Bär stellt sich vor; sonst nur die Nahaufnahme des ersten Bären
 $('nahIntro').onclick=()=>{if($('nahKampf').checked){K.OPT.nah=1;$('nah').checked=true;build();intro(S.battle,true);nahInfo='Vorstellung zu Kampfbeginn';}else{build();const a=ersterBaer();if(a)TS.play({kind:'intro',bear:a,preview:true});nahInfo='Vorstellung (nur Nahaufnahme)';}};
 // B6d: Knopf Tod. Im Kampf: der erste Bär verblutet im nächsten Schritt (echter Tod in der Arena, Töter ist sein letzter Angreifer); sonst nur die Nahaufnahme mit dem gewählten Töter
 $('nahTodBaer').onclick=()=>{if($('nahKampf').checked){K.OPT.nah=1;$('nah').checked=true;build();const a=ersterBaer(),V=S.battle.actors.find(x=>x.team!==a.team);if(a){if(V)a.lastAttacker=V.id;a.blood=1;S.battle.paused=false;}nahInfo='Im Kampf: der Bär verblutet …';return;}
  build();const a=ersterBaer();if(!a)return;const w=val('todWer'),att=w==='none'?null:w==='dog'?{dog:true,g:{name:'Brutus'}}:w==='lion'?{lion:true,g:{name:'Rex'}}:w==='bear'?{bear:a.bear,g:{name:'The rival'}}:{g:{name:S.battle.actors.find(x=>!x.bear&&!x.dog)?.g.name||'Marcus'}};
  TS.play({kind:'death',bear:a,attacker:att,cause:w==='none'?'Bled out':'Chest caved in',preview:true});nahInfo='Tod des Bären (nur Nahaufnahme)';};
 shotCv.onclick=()=>TS.skip();$('nahStop').onclick=()=>TS.skip();
 $('nahSchleudern').checked=!!K.OPT.schleudern;$('nahSchleudern').addEventListener('change',()=>{K.OPT.schleudern=$('nahSchleudern').checked?1:0;});$('nahGenick').checked=!!K.OPT.genick;$('nahGenick').addEventListener('change',()=>{K.OPT.genick=$('nahGenick').checked?1:0;});// B5c3
 $('nah').checked=!!K.OPT.nah;$('nah').addEventListener('change',()=>{K.OPT.nah=$('nah').checked?1:0;});
 for(const [id,de] of Object.entries(BTEIL_DE))$('fangTeil').insertAdjacentHTML('beforeend',`<option value="${id}"${id==='hl'?' selected':''}>${de}</option>`);
 // B6b: Knöpfe „Tier gegen Bär“. Im Kampf (Seite B passt): der Kampf läuft weiter, die nächste passende Nahaufnahme kommt sicher; sonst nur die Nahaufnahme mit einem Tier zum Zeigen
 document.addEventListener('click',ev=>{const how=ev.target.closest('[data-fang]')?.dataset.fang;if(!how)return;const want=how==='swat'?'dog':how==='maul'||how==='floor'?'lion':'bear';
  if($('nahKampf').checked){fangSpec={blue:[baer('A',0)],red:want==='dog'?[hund('B',0),hund('B',1)]:want==='lion'?[loewe('B',0)]:[baer('B',0)],title:'Bear pit'};}try{build();}finally{fangSpec=null;}const b=S.battle,a=b.actors.find(x=>x.bear&&x.team===0);if(!a)return;
  const fits=x=>x.team!==a.team&&!x.g.dead&&(want==='dog'?x.dog:want==='bear'?x.bear:x.lion&&!x.bear),V=b.actors.find(fits),teil=val('fangTeil');
  if($('nahKampf').checked&&V){K.OPT.nah=1;$('nah').checked=true;fangForce=true;b.paused=false;a.cool=0;if(want==='bear')K.force=how==='nape'?'bnape':'clinch';
   nahInfo='Im Kampf: '+FANG_DE[how]+' kommt, sobald es in der Arena geschieht'+(how==='floor'?' (nur leichte Bären, Regler „Löwe wirft um bis zum“)':'')+' …';return;}
  const att=V||(want==='dog'?(()=>{const D=DOG.create(val('rasseB')||undefined);return {dog:D,P:DOG.params(D),g:{name:D.name||'Dog'}};})():want==='lion'?{lion:true,g:{name:'Rex'}}:{bear:a.bear,fig:a.fig,g:{name:'The rival'}});
  const tod=$('nahTod').checked&&how!=='floor';TS.play({kind:'fang',victim:a,attacker:att,how,part:how==='swat'||how==='clinch'||how==='maul'?teil:undefined,dmg:tod?4:2.6,kill:tod,preview:true});
  nahInfo='Tier gegen Bär: '+FANG_DE[how]+(V?'':' (nur Nahaufnahme, Tier zum Zeigen)')+(tod?', tödlich':'');});
 document.addEventListener('click',ev=>{const k=ev.target.closest('[data-nah]')?.dataset.nah;if(!k)return;build();const b=S.battle,a=b.actors.find(x=>x.bear&&x.team===0),pu=b.actors.find(x=>!x.bear&&!x.dog);if(!a||!pu)return;const limb=val('nahGlied');
  const wie=val('nahWie'),st=val('nahStelle');
  if(k==='hurt'){// B6a: der Gladiator trifft den Bären. Im Kampf: echter Treffer über den Trefferweg des Spiels (M.rexReceive) an der gewählten Stelle, mit der Waffe der Seite B
   const part=val('nahTeil'),cls=val('nahWaffe');
   if($('nahKampf').checked){K.OPT.nah=1;$('nah').checked=true;const ef=M.effective(pu),w=ef.w||{},proj=!!w.ranged||['bow','crossbow'].includes(w.id),c2=TS.hurtClass(w.id||'fist',proj);if(!c2){nahInfo='Das Netz zeigt keine Nahaufnahme.';return;}
    nahForce=true;K.forceHurt={part};M.rexReceive(pu,a,proj,{...ef,range:9999});nahInfo=nahForce?'Kein Treffer (der Bär ist ausgewichen oder schon tot).':nahInfo;nahForce=false;}
   else{const item=cls==='fist'?null:M.makeItem('weapon',WAFFE_ID[cls],3,'metal');TS.play({kind:'hurt',victim:a,attacker:pu,part,cls,wItem:item,dmg:$('nahTod').checked?4:2.6,kill:$('nahTod').checked,preview:true,proj:['arrow','bolt','javelin','throwaxe'].includes(cls)});nahInfo='Mensch verletzt Bär: '+WAFFE_DE[cls]+', '+BTEIL_DE[part]+' (nur Nahaufnahme)';}
   return;}
  if(k==='bodenCover'||k==='bodenKick'){// B3d3: immer im Kampf (die Nahaufnahme liest die Arena): der Bär wirft die Übungsfigur um und drückt sie nieder
   K.OPT.nah=1;$('nah').checked=true;K.OPT.boden=1;$('boden').checked=true;K.OPT.bodenOut=k==='bodenKick'?'groundKick':'groundCover';$('bodenOut').value=K.OPT.bodenOut;pu.puppeBack=false;K.force='pin';nahForce=true;a.cool=0;S.battle.paused=false;
   nahInfo='Der Bär wirft den Gegner um …';
   if(!$('nahKampf').checked){const bt=S.battle;for(let i=0;i<60*20&&!TS.cur&&!TS.q.length&&!bt.ende;i++)K.fixed(1/60);if(!TS.cur&&!TS.q.length)nahInfo='Noch keine Nahaufnahme (der Bär ist nicht über ihm), bitte noch einmal drücken.';}
   return;}
  if(k==='legdrag'){// B3d2: immer im Kampf (die Nahaufnahme liest die Arena): der Bär beißt sicher ins Bein und zieht, die Nahaufnahme kommt, wenn der Gladiator umkippt
   K.OPT.nah=1;$('nah').checked=true;pu.puppeBack=false;K.force='bein';K.beinSure=true;nahForce=true;a.cool=0;S.battle.paused=false;nahInfo='Der Bär geht zum Gegner und beißt ins Bein …';
   if(!$('nahKampf').checked){/* ohne „im Kampf“: den Anlauf in der Arena vorrechnen (ohne Bild), bis der Gladiator umkippt; dann läuft die Nahaufnahme sofort, weiter mit der echten Arena */
    const bt=S.battle;let tries=0;for(let i=0;i<60*40&&!TS.cur&&!TS.q.length&&!bt.ende;i++){if(!K.force&&a.mode!=='bein'&&++tries<8){K.force='bein';K.beinSure=true;nahForce=true;a.cool=0;}K.fixed(1/60);}
    if(!TS.cur&&!TS.q.length)nahInfo='Der Beinbiss hat nicht gefasst (Abstand), bitte noch einmal drücken.';}
   return;}
  if(k==='nape'||k==='drag'){// B5c3
   if($('nahKampf').checked){K.OPT.nah=1;$('nah').checked=true;pu.puppeBack=false;K.force=k;nahForce=true;a.cool=0;nahInfo='Der Bär geht zum Gegner und greift an …';}
   else{TS.play({kind:k==='nape'?'nape':'pin',limb:k==='nape'?'neck':(Math.random()<.5?'ls':'rs'),drag:k==='drag',victim:pu,beast:TS.bear(a),kill:k==='nape',armored:false,preview:true});nahInfo=(k==='nape'?'Genickbiss':'Wegzerren')+' (nur Nahaufnahme)';}
   return;}
  if(k==='bite'||k==='pin'){const part=val('nahBiss');
   if($('nahKampf').checked){K.OPT.nah=1;$('nah').checked=true;pu.puppeBack=false;K.force=k;K.forceAt=part;nahForce=true;a.cool=0;nahInfo='Der Bär geht zum Gegner und greift an …';}
   else{TS.play({kind:k,limb:part,victim:pu,beast:TS.bear(a),kill:$('nahTod').checked,armored:false,preview:true});nahInfo=(k==='pin'?'Niederdrücken: ':'Biss: ')+BSTELLE_DE[part]+' (nur Nahaufnahme)';}
   return;}
  if(k==='claw'||k==='slam'){const back=k==='claw'&&st==='back',part=back?'chest':st;
   if($('nahKampf').checked){K.OPT.nah=1;$('nah').checked=true;pu.puppeBack=back;K.force=k==='claw'?'swipe':'slam';K.forceAt=k==='claw'?part:null;nahForce=true;a.cool=0;nahInfo='Der Bär geht zum Gegner und greift an …';}
   else{TS.play({kind:k,limb:part,back,victim:pu,beast:TS.bear(a),kill:$('nahTod').checked,armored:false,preview:true});nahInfo=(k==='slam'?'Hieb von oben':'Prankenhieb: '+$('nahStelle').selectedOptions[0].textContent)+' (nur Nahaufnahme)';}
   return;}
  if($('nahKampf').checked){K.OPT.nah=1;$('nah').checked=true;K.force=k==='flay'&&wie==='claw'?'flayclaw':k;K.forceLimb=k==='tear'?limb:null;a.cool=0;nahInfo='Der Bär geht zum Gegner und greift an …';}
  else{TS.play({kind:k,limb:k==='flay'?wie:limb,victim:pu,beast:TS.bear(a),preview:true,toss:!!K.OPT.schleudern});nahInfo=k==='crush'?'Kopfbiss (nur Nahaufnahme)':k==='flay'?'Gesicht abziehen mit '+(wie==='claw'?'Krallen':'Zähnen')+' (nur Nahaufnahme)':'Abriss: '+LIMB_DE[limb]+' (nur Nahaufnahme)';}});
 let last=0;const frame=now=>{requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||0);last=now;
  if(!TS.cur&&TS.q.length)TS.step(0);/* nächste Aufnahme bereitstellen */
  if(TS.cur){const kc=TK&&kinoAn()?TK.begin(TS.cur):null;/* B3b3: Kinobild (bzw. Tafel); wartet ein Bild, bis eine laufende 1.0-Nahaufnahme weg ist */
   if(!kc&&TK?.wait&&TK.wait<20){}else{if(!S.battle?.paused)TS.step(dt*(+val('spd')||1));const cv=kc||shotCv;TK?.tick();if(TS.cur){if(cv===shotCv&&shotCv.hidden)shotCv.hidden=false;if(cv!==shotCv&&!shotCv.hidden)shotCv.hidden=true;TS.paint(cv);}}}
  if(!TS.cur&&!TS.q.length){if(TK?.on)TK.end();if(!shotCv.hidden)shotCv.hidden=true;}};requestAnimationFrame(frame);}
// ---------- Wunden von Hand ----------
for(const p of K.PARTS)$('wStelle').insertAdjacentHTML('beforeend',`<option value="${p}"${p==='bauch'?' selected':''}>${K.PART_DE[p]}</option>`);
const ersterBaer=()=>S.battle?.actors.find(a=>a.bear&&a.team===0);
const wSync=()=>{$('wStarkText').textContent=nf(+val('wStark'),1);};$('wStark').addEventListener('input',wSync);
$('wSetzen').onclick=()=>{const b=ersterBaer();if(!b||b.g.dead)return;K.wound(b,val('wStelle'),val('wArt'),+val('wStark'));};
$('wHeilen').onclick=()=>{const b=ersterBaer();if(!b)return;if(b.g.dead)build();else K.heal(b);};
$('pause').onclick=()=>{const b=S.battle;if(!b)return;b.paused=!b.paused;$('pause').textContent=b.paused?'▶ Weiter':'⏸ Pause';};
$('einzel').onclick=()=>{const b=S.battle;if(!b)return;if(TS?.active&&TS.cur?.live){b.paused=false;K.fixed(1/30);TS.step(1/30);TK?.tick();TS.paint(TK?.on&&TK.host()||shotCv);}/* B3d2: Drag läuft mit der Arena */else if(TS?.active){TS.step(1/30);TK?.tick();TS.paint(TK?.on&&TK.host()||shotCv);}else{b.paused=false;K.fixed(1/60);}b.paused=true;$('pause').textContent='▶ Weiter';};
$('spd').onchange=()=>{S.options.speed=+val('spd');};
for(const id of ['artA','artB','zahlA','zahlB','sorteA','sorteB','rasseA','rasseB','stufeA','stufeB','waffeA','waffeB','ruestA','ruestB','werte'])$(id).addEventListener('input',()=>{sync();build();});
for(const id of ['tear','head','skalp','schaden','haerte','tempo','umwerfen','bein','beinZug'])$(id).addEventListener('input',sync);for(const id of ['boden','bodenOut'])$(id).addEventListener('change',sync);if(!K.OPT.boden)$('boden').checked=false;
$('tiere').checked=!!K.OPT.tiere;$('tiere').addEventListener('change',()=>{K.OPT.tiere=$('tiere').checked?1:0;});// B4a
$('baerBaer').checked=!!K.OPT.baerBaer;$('baerBaer').addEventListener('change',()=>{K.OPT.baerBaer=$('baerBaer').checked?1:0;});// B4b
$('reakt').checked=!!K.OPT.reakt;$('reakt').addEventListener('change',()=>{K.OPT.reakt=$('reakt').checked?1:0;});
for(const [id,en,de,text] of K.ATTACKS)if(!['leave','flee','toss'].includes(id))$('angriffe').insertAdjacentHTML('beforeend',`<button class="btn" type="button" data-angriff="${id}" title="${esc(text)}">${esc(de)}<br><small>${esc(en)}</small></button>`);
$('angriffe').onclick=e=>{const k=e.target.closest('[data-angriff]')?.dataset.angriff;if(!k)return;K.force=k;const b=S.battle?.actors.find(a=>a.bear&&a.team===0&&!a.g.dead);if(b){b.cool=0;if(k==='threat')b.threatDone=false;}};

// ---------- Zustand ----------
const MODE_DE={approach:'geht auf den Gegner zu',dead:'tot',...Object.fromEntries(K.ATTACKS.map(a=>[a[0],a[2]+' ('+a[1]+')']))};
const bar=(v,rot)=>`<span class="bar${rot?' rot':''}"><i style="width:${Math.round(Math.max(0,Math.min(100,v)))}%"></i></span>`;
function karte(a){
 if(a.bear){const D=a.bear,Br=B.breed(D.breed);return `<div class="karte"><b>${esc(a.g.name)}</b> · ${esc(Br.name)} · ${D.weight} kg · Seite ${a.team?'B':'A'}<br>`+
  (a.g.dead?`<span class="tot">tot: ${esc(a.g.cause)}</span>`:a.fled?'<span class="tot">geflohen</span>':`${esc(MODE_DE[a.mode]||a.mode)}`)+
  `<br>Gesundheit ${bar(K.health(a))} Blut ${bar(a.blood,1)} Mut ${bar(a.morale)}<div class="teile">`+K.PARTS.map(p=>`<span>${K.PART_DE[p]} ${Math.round(a.tissue[p]/a.max[p]*100)} %</span>`).join('')+
  `</div><small>Treffer ${a.hits} · getötet ${a.kills} · abgerissen ${a.torn||0} · geschleudert (Glied) ${a.tossed||0} · Kopfbisse ${a.crushed||0} · Genickbisse ${a.napes||0} · Gesichter abgezogen ${a.flayed||0} · gerungen (Bär) ${a.wrestles||0} · gepackt ${a.grapples||0} · Beinbisse ${a.legdrags||0} (gezerrt ${a.legPull||0}, losgetreten ${a.legFree||0}) · umgesprungen ${a.pounces||0} · umgeworfen ${a.floors||0} · geschleudert ${a.flung||0} · weggezerrt ${a.dragged||0}`+(K.lame(a)>0?` · lahmt ${Math.round(K.lame(a)*100)} %`:'')+`</small></div>`;}
 if(a.lion&&!a.bear){const BZ=window.Beasts;return `<div class="karte"><b>${esc(a.g.name)}</b> · Löwe aus 1.0 · ${a.g.weight} kg · Seite ${a.team?'B':'A'}<br>`+(a.g.dead?`<span class="tot">tot: ${esc(a.g.cause||'')}</span>`:`${esc(a.mode||'')} · Gesundheit ${bar(BZ?.health?.(a)??0)} Blut ${bar(a.blood??100,1)}`)+`<br><small>getötet ${a.kills||0}</small></div>`;}// B4a
 if(a.dog){return `<div class="karte"><b>${esc(a.g.name)}</b> · ${esc(a.dog.breedName||'Hund')} · ${a.dog.weight} kg · Seite ${a.team?'B':'A'}<br>`+(a.g.dead?'<span class="tot">tot</span>':a.fled?'<span class="tot">geflohen</span>':a.submit?'<span class="tot">unterwirft sich</span>':`Gesundheit ${bar(DOG.health(a))} Blut ${bar(a.blood,1)}`)+'</div>';}
 const g=a.g,weg=Object.entries(g.body).filter(([,p])=>p.missing).map(([id])=>M.partName?M.partName(id):id);
 return `<div class="karte"><b>${esc(g.name)}</b> · Mensch · Seite ${a.team?'B':'A'}<br>`+(g.dead?`<span class="tot">tot: ${esc(g.cause||'')}</span>`:a.pinnedBy?'<span class="tot">liegt unter dem Bären</span>':a.grabbedBy?'<span class="tot">vom Bären gepackt</span>':a.down?'<span class="tot">am Boden</span>':`Gesundheit ${bar(M.health(g))} Blut ${bar(g.blood??100,1)}`)+
  (weg.length?`<br><small>fehlt: ${esc(weg.join(', '))}</small>`:'')+'</div>';}
let logLen=-1;
function tick(){const r=run;if(!r||S.battle!==r.b)return;const b=r.b;
 let h=`<div class="karte">Zeit <b>${nf(b.time-b.startTime)} s</b> · Zeichenzeit je Bär <b>${nf(K.drawMs||0,2)} ms</b><br>`+(b.ende?`<b>${b.ende.winner<0?(b.ende.timeout?'Zeit abgelaufen':'Niemand steht mehr'):'Seite '+(b.ende.winner?'B':'A')+' gewinnt'}</b>`:'Kampf läuft')+'</div>';
 for(const a of b.actors)h+=karte(a);$('hud').innerHTML=h;
 if(b.log.length!==logLen||b.log[0]!==r.top){logLen=b.log.length;r.top=b.log[0];$('log').innerHTML=b.log.slice(0,40).map(l=>`<div><span>${l.time} s</span> ${esc(l.text)}</div>`).join('');}
 if(tab==='attacken'){const a=ersterBaer(),pu=b.actors.find(x=>!x.bear&&!x.dog);if(a){const m=a.mark,h=pu?K.helm(pu):null,HELM={open:'offen (Leder oder Schienen): halbiert den Kopfbiss',closed:'geschlossen (Metall): hält bei ☠3 stand, halbiert ab ☠4'};
   $('messung').innerHTML=`Reichweite nach vorn <b>${nf(K.reach(a),0)}</b> Bildpunkte (${nf(K.reach(a)/(a.P.sz*K.SCALE)*2.2,0)} cm), seitlich ±22.`+(m?` Letzter Treffer (${esc(MODE_DE[m.kind]||m.kind)}): Abstand von ${m.kind==='swipe'||m.kind==='slam'?'Krallen':'Maul'} zur Trefferstelle <b>${nf(m.d,1)}</b> Einheiten (${nf(m.d*2.2,0)} cm).`:' Noch kein Treffer gemessen.')+
    `<br>Helm der Übungsfigur: ${h?HELM[h.art]:'keiner'}. Kopfbiss von selbst bei diesem Bären: ${a.P.skulls<3||a.bear.stats.biss<70?'nie (erst ab ☠3 mit Bisskraft ab 70)':h&&h.art==='closed'&&a.P.skulls===3?'nie (der Helm hält)':nf((a.P.bauart==='H'?20:15)*(h?.5:1)*K.OPT.head,1)+' % je Biss in den Kopf des Wehrlosen'}. Der Knopf „Kopfbiss“ erzwingt ihn immer.`;}}
 if(tab==='nah'&&TS){const a=ersterBaer(),pu=b.actors.find(x=>!x.bear&&!x.dog),weg=pu?Object.entries(pu.g.body).filter(([,p])=>p.missing).map(([id])=>LIMB_DE[id]||id):[];$('nahText').innerHTML=(TS.ready()?'':'<b>Die Bilddateien des Spiels (face-shots.js, injury-shots.js) fehlen.</b> ')+(nahInfo?`Zuletzt: <b>${esc(nahInfo)}</b>. `:'')+`Zeichenzeit je Bild der Nahaufnahme <b>${nf(TS.ms||0,1)} ms</b>.`+(pu?` An der Arena-Figur fehlt: <b>${weg.length?esc(weg.join(', ')):'nichts'}</b>${pu.headCrushed?' · Kopf zerdrückt':''}.`:'')+(a&&a.P.skulls<4?' Dieser Bär ist für ganze Beine zu klein (erst ab ☠4), er reißt dann das größte Glied ab, das seine Klasse schafft.':'');}
 if(tab==='wunden'){const a=ersterBaer();if(a)$('wText').innerHTML=a.g.dead?`<b>Tot:</b> ${esc(a.g.cause)}. „Alle Wunden heilen“ stellt einen neuen Bären auf.`:`Wunden am Bären: <b>${a.wounds.length}</b> · Gesundheit ${nf(K.health(a),0)} % · Blut ${nf(a.blood,0)} % · Mut ${nf(a.morale,0)} % · lahmt ${nf(K.lame(a)*100,0)} %. Kopf, Hals oder Brust auf 0 % töten den Bären.`;}
 if(b.ende&&!r.end)r.end=performance.now();
 if(r.end&&performance.now()-r.end>3500&&$('loop').checked)build();}
setInterval(tick,150);

// Kamera: auf die Mitte aller Lebenden (folgt weich)
// B3b3: Kino-Kamera und Kampf-HUD des Spiels (battle-hud.js, kino-kamera.js); Schalter „Kino-Kamera“: aus = eigene Kamera wie vorher (Reiter Wunden immer eigene)
const hudCam=M.battleCamera;let kinoOn=!/[?&]baerKino=0/.test(location.search);const kinoAn=()=>kinoOn&&tab!=='wunden'&&!!hudCam;
function kinoSet(v){kinoOn=!!v;$('kino').checked=kinoOn;if(!M.kinoCam)return;/* Schalter der Kino-Kamera merkt sich das Spiel im Browser: hier nur für diese Seite, gespeicherte Einstellung bleibt */
 let alt=null;try{alt=localStorage.getItem('mg-kino');}catch{}M.kinoCam.off=!kinoOn;try{if(alt===null)localStorage.removeItem('mg-kino');else localStorage.setItem('mg-kino',alt);}catch{}if(!kinoOn){TK?.end();}}
$('kino').onchange=()=>kinoSet($('kino').checked);
document.addEventListener('click',e=>{if(TK?.on&&e.target.closest?.('#arenaCanvas,#bhShot,#kinoSplit,#kinoFilm')){TS.skip();e.stopPropagation();}},true);// Antippen überspringt wie im Spiel
const cam={x:520,y:390};M.battleCamera=function(b){if(kinoAn())return hudCam.apply(this,arguments);if(!b?.baer||!run)return null;const z=tab==='wunden'?Math.max(2.6,+val('zoom')):+val('zoom');/* Reiter Wunden: nah am Bären */if(z<=1.01)return null;const L=tab==='wunden'?b.actors.filter(a=>a.bear):b.actors.filter(a=>!a.g.dead&&!a.fled);const P=L.length?L:b.actors;
 const tx=P.reduce((n,a)=>n+a.x,0)/P.length,ty=P.reduce((n,a)=>n+a.y,0)/P.length-30;cam.x+=(tx-cam.x)*.06;cam.y+=(ty-cam.y)*.06;return {zoom:z,x:cam.x,y:cam.y};};

// ---------- Viele Kämpfe ----------
$('serieGo').onclick=()=>{$('serie').textContent='Rechnet …';setTimeout(()=>{const alt=S.battle,p=alt?.paused;if(alt)alt.paused=true;let R;try{R=K.series(spec,30);}catch(e){$('serie').textContent='Fehler: '+e.message;return;}finally{S.battle=alt;if(alt)alt.paused=p;}
 $('serie').innerHTML=`Seite A gewinnt <b>${R.wins[0]}</b> · Seite B gewinnt <b>${R.wins[1]}</b> · ohne Sieger <b>${R.draw}</b> (von ${R.n})<br>mittlere Kampfdauer ${nf(R.time)} s · tote Bären ${R.deadBears} · geflohene Bären ${R.fled} · abgerissene Gliedmaßen ${R.torn} · Beinbisse ${R.legdrags} (gezerrt ${R.legPull}, losgetreten ${R.legFree}) · Genickbisse ${R.napes} · Kopfbisse ${R.crushed} · Gesichter abgezogen ${R.flayed} · gepackt ${R.grapples} · geschleudert ${R.flung} · weggezerrt ${R.dragged} · Rechenzeit ${nf(R.ms/R.n,0)} ms je Kampf`;},30);};
for(const k of ['tear','head','skalp','bein'])if(K.OPT[k]===0)$(k).value='0';// Notausschalter aus der Adresse
sync();wSync();kinoSet(kinoOn);setTab('kampf');
window.BAER_KAMPF_ED={build,spec,setTab,shots:TS};
})();
