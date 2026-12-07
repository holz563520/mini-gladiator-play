'use strict';
/* STIER-KAMPF-EDITOR (stier-kampf.html, Schritte ST3a1, ST3a2, ST3b1, ST3b2, ST3c1, ST3c2, ST3c3a, ST3c3b, ST3d1, ST3d2, ST4a Hunde, ST4b Bären): baut mit STIER.K.build (stier-kampf.js) einen Kampf Rinder gegen Menschen,
   zeigt Zustand, Wunden, Kampfbericht, löst einzelne Angriffe aus, erzwingt den Ausgang des nächsten Ansturms, misst den Abstand zwischen Stirn
   und Trefferstelle und rechnet viele Kämpfe ohne Bild. Bedienung Deutsch, Rinderinhalte Englisch. Aufbau vom Katzen-Kampf-Editor übernommen.
   Ändert keinen Spielstand: Der Speicher des Spiels wird hier gar nicht geladen, M.persist ist abgeschaltet. */
(()=>{
const M=window.MG,C=window.STIER,K=C?.K,$=id=>document.getElementById(id);
if(!M||!K||!window.AN){window.onerror?.('Spielmodule unvollständig geladen','stier-kampf-editor',0);return;}
const S=M.s;M.persist=()=>true;S.options=S.options||{};S.options.sound=false;S.options.music=false;S.options.speed=1;
const nf=(v,d=1)=>Number(v).toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d}),esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;');
const STUFEN=['0 · Gewöhnlich','1 · Erfahren','2 · Talentiert','3 · Elite','4 · Champion','5 · Ausnahmetalent','6 · Legende'];
const WAFFEN=[['gladius','Gladius'],['short','Kurzschwert'],['long','Langschwert'],['dagger','Dolch'],['spear','Speer'],['trident','Dreizack'],['axe','Axt'],['doubleaxe','Doppelaxt'],['club','Keule'],['mace','Streitkolben'],['hammer','Hammer'],['halberd','Hellebarde'],['greatsword','Zweihandschwert'],['fist','Fäuste']];
const SCHILD=[['none','keiner'],['buckler','Buckler'],['smallshield','kleiner Rundschild'],['roundshield','mittlerer Rundschild'],['scutum','Scutum'],['tower','Turmschild']];
const RUEST=[['none','keine'],['leather','Leder'],['medium','Schienen'],['metal','Metall']];
const val=id=>$(id).value,REGLER=['schaden','haerte','wucht','ausweichen','spiess','schlitz','hornbruch','flucht','stampf'];
const BAUART_DE={A:'Kampfrind',B:'Zugrind',C:'Langhorn',D:'Zebu',E:'Bergrind',F:'Büffel',G:'Wildrind',H:'Urzeit'};

// ---------- Auswahlfelder ----------
for(let i=1;i<=3;i++)$('zahlA').insertAdjacentHTML('beforeend',`<option value="${i}"${i===1?' selected':''}>${i}</option>`);
for(let i=1;i<=6;i++)$('zahlB').insertAdjacentHTML('beforeend',`<option value="${i}"${i===2?' selected':''}>${i}</option>`);
{let grp='';for(const b of C.BREEDS){if(b.bauart!==grp){grp=b.bauart;$('sorteA').insertAdjacentHTML('beforeend',`<optgroup label="${esc(BAUART_DE[grp]||grp)}"></optgroup>`);}
  $('sorteA').lastElementChild.insertAdjacentHTML('beforeend',`<option value="${b.id}"${b.id===C.FIRST?' selected':''}>${'☠'.repeat(C.skullsOf(b.soll))} ${esc(b.name)} · ${b.kg0} kg${b.built?'':' *'}</option>`);}}
$('sorteB').innerHTML=$('sorteA').innerHTML;// ST4d: Seite B aus Rindern, gleiche Liste
for(const d of (window.DOG?.BREEDS||[]))$('rasseB').insertAdjacentHTML('beforeend',`<option value="${d.id}"${d.id==='mastiff'?' selected':''}>${esc(d.name||d.id)}${d.kg0?' · '+d.kg0+' kg':''}</option>`);// ST4a
for(const d of (window.KATZE?.BREEDS||[]))$('rasseKatze').insertAdjacentHTML('beforeend',`<option value="${d.id}"${d.id==='masai'?' selected':''}>${esc(d.name||d.id)}${d.kg0?' · '+d.kg0+' kg':''}</option>`);// ST4c
for(const d of (window.BAER?.BREEDS||[]))$('rasseBaer').insertAdjacentHTML('beforeend',`<option value="${d.id}"${d.id==='brown'?' selected':''}>${esc(d.name||d.id)}${d.kg0?' · '+d.kg0+' kg':''}</option>`);// ST4b
STUFEN.forEach((t,i)=>$('stufeB').insertAdjacentHTML('beforeend',`<option value="${i}"${i===2?' selected':''}>${t}</option>`));
for(const [id,n] of WAFFEN)$('waffeB').insertAdjacentHTML('beforeend',`<option value="${id}">${n}</option>`);
for(const [id,n] of SCHILD)$('schildB').insertAdjacentHTML('beforeend',`<option value="${id}">${n}</option>`);
for(const [id,n] of RUEST)$('ruestB').insertAdjacentHTML('beforeend',`<option value="${id}"${id==='leather'?' selected':''}>${n}</option>`);
function sync(){for(const k of REGLER){K.OPT[k]=+val(k);$(k+'Text').textContent=nf(K.OPT[k],2)+'×';}K.OPT.wand=$('wand').checked?1:0;K.OPT.wehr=$('wehr').checked?1:0;K.OPT.angst=$('angst').checked?1:0;K.OPT.stemm=$('stemm').checked?1:0;K.OPT.hieb=$('hieb').checked?1:0;K.OPT.nah=$('nah').checked?1:0;K.OPT.quetsch=$('quetsch').checked?1:0;K.OPT.boden=$('boden').checked?1:0;K.OPT.zurueck=$('zurueck').checked?1:0;K.OPT.reakt=val('reakt');K.OPT.nach=$('nach').checked?1:0;K.OPT.zeigen=$('zeigen').checked?1:0;K.OPT.versorgung=+val('versorg');K.OPT.gutOut=$('gutOut')?val('gutOut'):'auto';if($('hunde'))K.OPT.hunde=$('hunde').checked?1:0;K.OPT.baeren=$('baeren').checked?1:0;K.OPT.katzen=$('katzen').checked?1:0;if($('stiere'))K.OPT.stiere=$('stiere').checked?1:0;K.cSpot=val('cSpot');
 const g=tab==='kampf'?val('gegnerB'):'mensch';$('titelB').textContent=g==='hund'?'Hunde':g==='baer'?'Bären':g==='katze'?'Großkatzen':g==='stier'?'Stiere':'Menschen';for(const e of document.querySelectorAll('[data-b]'))e.hidden=e.dataset.b!==g||(e.dataset.tabs&&!e.dataset.tabs.split(' ').includes(tab));}

// ---------- Aufstellung ----------
function mensch(i){const q=+val('stufeB'),rng=S.rng,g=M.makeGladiator(q,true);S.rng=rng;g.role='Soldat';
 const w=val('waffeB'),mat=val('ruestB'),armor={};if(mat!=='none')for(const d of M.armorDefs)armor[d.id]=M.makeItem('armor',d.id,Math.min(q,4),mat);
 const sh=val('schildB'),tw=w==='fist'?null:M.makeItem('weapon',w,Math.min(q,4),'metal');
 g.enemyGear={weapon:tw,secondary:null,shield:sh==='none'||tw&&M.weaponDefs?.find(d=>d.id===w)?.twoHand?null:M.makeItem('shield',sh,Math.min(q,4)),armor};g.equipment={weapon:null,secondary:null,shield:null,armor:{}};return {kind:'human',g,key:'B'+i};}
function hund(i){const D=DOG.create(val('rasseB'));D.name=D.name||'Dog';return {kind:'dog',D,key:'B'+i};}// ST4a: Seite B aus Hunden
function baer(i){const B=window.BAER,id=val('rasseBaer');let D;if(val('werte')==='typisch'){D=B.typical(id);D.stats={...B.breed(id).werte};D.id='tB'+i+Date.now().toString(36);D.name=B.create(id).name;}else D=B.create(id);return {kind:'bear',D,key:'B'+i};}// ST4b: Seite B aus Bären (wie baer-kampf-editor.js)
function katze(i){const Kt=window.KATZE,id=val('rasseKatze'),D=Kt.create(id);if(val('werte')==='typisch')D.stats={...Kt.breed(id).werte};return {kind:'cat',D,key:'B'+i};}// ST4c: Seite B aus Großkatzen (wie katze-kampf-editor.js)
function rind(i){const id=val('sorteA'),form=val('formA'),D=C.create(id,undefined,form);if(val('werte')==='typisch')D.stats={...C.sollOf(C.breed(id),form)};return {kind:'bull',D,key:'A'+i};}
function rindB(i){const id=val('sorteB'),form=val('formB'),D=C.create(id,undefined,form);if(val('werte')==='typisch')D.stats={...C.sollOf(C.breed(id),form)};return {kind:'bull',D,key:'B'+i};}// ST4d: Seite B aus Rindern
const reihe=(n,f)=>Array.from({length:n},(_,i)=>f(i));
let tab='kampf';
// Reiter Attacken (ST3a2, wie Bär und Katze): erstes Rind der Seite A gegen eine Übungsfigur mit der Ausrüstung der Seite B
const spec=()=>tab==='kampf'?{blue:reihe(+val('zahlA'),rind),red:reihe(+val('zahlB'),val('gegnerB')==='hund'?hund:val('gegnerB')==='baer'&&window.BAER?.K?baer:val('gegnerB')==='katze'&&window.KATZE?.K?katze:val('gegnerB')==='stier'?rindB:mensch),title:'Bull ring'}:{blue:[rind(0)],red:[mensch(0)],title:'Bull ring'};
let run=null,logLen=-1;
function build(){window.TIER_SHOTS?.skip?.();S.battle=null;M.shots?.forEach?.(p=>p.active=false);M.stains.length=0;if(M.limbs)M.limbs.length=0;K.contacts.length=0;K.force=null;K.forceOut=null;
 const b=K.build(spec());b.time=b.startTime=0;S.battle=b;run={b,end:0};if(tab!=='kampf'){const pu=b.actors.find(a=>!a.stier);if(pu)pu.puppe=!$('wehrt').checked;}S.options.speed=+val('spd');$('pause').textContent='⏸ Pause';logLen=-1;}
$('go').onclick=build;
function setTab(t){tab=t;for(const k of $('tabs').children)k.classList.toggle('primary',k.dataset.tab===t);for(const e of document.querySelectorAll('[data-tabs]'))e.hidden=!e.dataset.tabs.split(' ').includes(t);
 K.OPT.ueben=t==='kampf'?0:1;sync();build();}
const opfer=()=>S.battle?.actors.find(a=>!a.stier&&a.gut);
$('gutRoll').onclick=()=>{const V=opfer();if(V){V.gut.fate=null;K.gutFate(V,K.OPT.versorgung);}};$('gutLive').onclick=()=>{const V=opfer();if(V)K.gutFate(V,K.OPT.versorgung,'lives');};$('gutDie').onclick=()=>{const V=opfer();if(V&&V.gut.fate!=='lives')K.gutFate(V,K.OPT.versorgung,'dies');};
$('gutScar').onclick=()=>{const V=opfer();if(!V)return;if(V.gut.fate!=='lives')K.gutFate(V,K.OPT.versorgung,'lives');K.gutHealed(V);const B=erster();if(B){B.mode='approach';B.clock=0;}};
$('tabs').onclick=e=>{const t=e.target.closest('[data-tab]')?.dataset.tab;if(t)setTab(t);};$('wehrt').onchange=build;$('reakt').onchange=()=>{sync();build();};$('puppeNeu').onclick=build;
$('pause').onclick=()=>{const b=S.battle;if(!b)return;b.paused=!b.paused;$('pause').textContent=b.paused?'▶ Weiter':'⏸ Pause';};
$('einzel').onclick=()=>{const b=S.battle;if(!b)return;const TS=window.TIER_SHOTS;if(TS?.active){TS.step(1/30);if(TS.cur)TS.paint($('shotCanvas'));}else{b.paused=false;K.fixed(1/60);}b.paused=true;$('pause').textContent='▶ Weiter';};
$('spd').onchange=()=>{S.options.speed=+val('spd');};
if($('stiere'))$('stiere').checked=!!K.OPT.stiere;// ST4d: Notausschalter ?stierStier=0 bleibt aus
for(const id of ['zahlA','zahlB','sorteA','formA','stufeB','waffeB','schildB','ruestB','werte','gegnerB','rasseB','hunde','rasseBaer','baeren','rasseKatze','katzen','sorteB','formB','stiere'])$(id).addEventListener('input',()=>{sync();build();});
$('cSpot').addEventListener('input',sync);// ST4c
for(const id of REGLER)$(id).addEventListener('input',sync);$('versorg').addEventListener('change',sync);$('gutOut').addEventListener('change',sync);if(!K.OPT.schlitz)$('schlitz').value=0;if(!K.OPT.stampf)$('stampf').value=0;
if(!K.OPT.hornbruch)$('hornbruch').value=0;if(!K.OPT.flucht)$('flucht').value=0;
for(const id of ['wand','nach','zeigen','wehr','angst','stemm','hieb','nah','quetsch','boden','zurueck']){$(id).checked=id==='zeigen'?!!K.OPT.zeigen:!!K.OPT[id];$(id).addEventListener('change',sync);}
for(const [id,en,de,text] of K.ATTACKS)$('angriffe').insertAdjacentHTML('beforeend',`<button class="btn" type="button" data-angriff="${id}" title="${esc(text)}">${esc(de)}<br><small>${esc(en)}</small></button>`);
$('ausgang').insertAdjacentHTML('beforeend','<span class="sub" style="margin:0">Ausgang erzwingen:</span>');
for(const [id,de] of K.OUTCOMES)$('ausgang').insertAdjacentHTML('beforeend',`<button class="btn" type="button" data-aus="${id}">${esc(de)}</button>`);
const erster=()=>S.battle?.actors.find(a=>a.stier&&a.team===0&&!a.g.dead);
$('angriffe').onclick=e=>{const k=e.target.closest('[data-angriff]')?.dataset.angriff;if(!k)return;K.force=k;if(k==='hook'||k==='swing'||k==='kick')K.nahLast=k;const b=erster();if(b){b.cool=0;if(!['charge','gore'].includes(b.mode)&&!/^x/.test(b.mode)){b.mode='approach';b.clock=0;}}};// ST4d: Stier gegen Stier behält seinen Ablauf
$('ausgang').onclick=e=>{const k=e.target.closest('[data-aus]')?.dataset.aus;if(!k)return;if(/^pin/.test(k)&&tab!=='kampf'){const V=S.battle?.actors.find(a=>!a.stier&&!a.g.dead);if(V&&!V.bw&&!(V.fallTimer>0)&&!V.down){V.x=K.BX[1]-3;V.a=Math.PI;}}// ST3c3a: die Übungsfigur stellt sich mit dem Rücken an die Mauer
K.forceOut=k;K.force=K.FORCE_OF?.[k]||(k in (K.NAH_OUT||{})?(K.NAH_OUT[k]||K.nahLast||'hook'):'charge');const b=erster();if(b){b.cool=0;if(!['charge','gore'].includes(b.mode)){b.mode='approach';b.clock=0;}}};

// Horn abbrechen und heilen (Reiter Wunden, ST3c3a)
const hornBtn=(side)=>{const b=erster();if(!b)return;K.hornBreak(b,'editor',side,+val('hornRest')/100);};
$('hornL').onclick=()=>hornBtn('l');$('hornR').onclick=()=>hornBtn('r');$('hornHeil').onclick=()=>{const b=erster();if(b)K.hornMend(b);};
// ---------- Zustand ----------
const MODE_DE={approach:'sucht sich ein Ziel',dead:'tot',wall:'benommen an der Wand',pin:'drückt den Mann an die Wand',...Object.fromEntries(K.ATTACKS.map(a=>[a[0],a[2]+' ('+a[1]+')']))};
const PHASE_DE={impale:['Kopf hoch','trägt','schüttelt','wirft'],charge:['Anlauf','am Gegner vorbei','wirft sich herum'],gore:['tritt heran','stößt zu','hebt den Kopf']};
const bar=(v,rot)=>`<span class="bar${rot?' rot':''}"><i style="width:${Math.round(Math.max(0,Math.min(100,v)))}%"></i></span>`;
function karte(a){
 if(a.stier){const D=a.stier,st=C.state(a.fig);return `<div class="karte"><b>${esc(a.g.name)}</b> · ${esc(D.breedName)} · ${D.form==='ox'?'Ochse':'Stier'} · ${D.weight} kg · Seite ${a.team?'B':'A'}<br>`+
  (a.g.dead?`<span class="tot">tot: ${esc(a.g.cause)}</span>`:`${esc(MODE_DE[a.mode]||a.mode)}${PHASE_DE[a.mode]?' · '+PHASE_DE[a.mode][Math.min(PHASE_DE[a.mode].length-1,a.phase)]:''} · ${nf(st.kmh)} km/h`)+
  `<br>Gesundheit ${bar(K.health(a))} Blut ${bar(a.blood,1)} Kraft ${bar(a.energy)}<div class="teile">`+K.PARTS.map(p=>`<span>${K.PART_DE[p]} ${Math.round(a.tissue[p]/a.max[p]*100)} %</span>`).join('')+
  `</div><small>Anläufe ${a.charges} · Seitschritte ${a.sidesteps||0} · Hechtsprünge ${a.dives||0} · Angst ${a.frights||0} · Schild gestemmt ${a.shields||0} · Speer eingestemmt ${a.spears||0} (gebrochen ${a.breaks||0}) · Hiebe im Vorbeilaufen ${a.cutHits||0}/${a.cuts||0} · umgerammt ${a.rams} · aufgespießt ${a.impales||0} (hochgeworfen ${a.tosses||0}, abgeschleudert ${a.flings||0}) · gestreift ${a.grazes} · verfehlt ${a.misses} · herumgeworfen ${a.throws} · in die Wand ${a.walls} · nachgesetzt ${a.gores} · Stirnstoß ${a.butts||0} · Brustkorb eingedrückt ${a.caved||0} · getrampelt ${a.tramples} · Abstand geschaffen ${a.spaces} · verschnauft ${a.blows} · getötet ${a.kills}${S.battle?.hasRivals?` · Stier gegen Stier: gedroht ${a.xFaces||0}, Stirn an Stirn ${a.xLocks||0}, Rucke ${a.xShoves||0}, Hörner gedreht ${a.xTwistHits||0}/${a.xTwists||0}, Kopf gedrückt ${a.xPresses||0}, an die Mauer geschoben ${a.xWallPins||0}, abgelassen ${a.xParts||0}, aufgegeben ${a.xYields||0}, gesiegt ${a.xWins||0}, Flankenstoß ${a.xFlankHits||0}/${a.xFlanks||0} (Hinterteil ${a.xRumpHits||0}), nachgesetzt ${a.xChases||0}`:''}${S.battle?.hasDogs?` · Hunde: gepackt ${a.dGripped||0}-mal, abgeschüttelt ${a.dShakeOffs||0}/${a.dShakes||0}, hochgeworfen ${a.dTossHits||0}/${a.dTosses||0}, ausgeschlagen ${a.dKickHits||0}/${a.dKicks||0}, im Ansturm erwischt ${a.dLaneHits||0} (ausgewichen ${a.dLaneDodges||0}), Liegende gespießt ${a.dGores||0}, getrampelt ${a.dTramples||0}, tote Hunde ${a.dKills||0}`:''}${S.battle?.hasBears?` · Bären: Kopf gepackt ${a.bGrips||0}-mal (Ansturm gefangen ${a.bCatches||0}), Horn hoch in den Bauch ${a.bUpHits||0}/${a.bUps||0}, Kopf herumgerissen ${a.bTwists||0} (abgeworfen ${a.bThrows||0}), geschoben ${a.bPushes||0} (umgekippt ${a.bTopples||0}), Horn in den Bären ${a.bTossHits||0}/${a.bTosses||0}, ausgeschlagen ${a.bKickHits||0}/${a.bKicks||0}, im Ansturm ${a.bLaneHits||0}, Liegende gespießt ${a.bGores||0}, umgeworfen ${a.bFloors||0}, tote Bären ${a.bKills||0}`:''} · an die Wand gedrückt ${a.pins||0} · Hörner gebrochen ${a.hornBreaks||0}${a.fig.hornBr?' ('+Object.entries(a.fig.hornBr).filter(([,v])=>v<1).map(([k,v])=>(k==='l'?'links':'rechts')+' Rest '+Math.round(v*100)+' %').join(', ')+')':''}</small></div>`;}
 if(a.bear){const D=a.bear,BKK=window.BAER.K,MB={sgrip:'packt den Kopf des Stiers',floored:'liegt am Boden',recoil:'zurückgeworfen',approach:'nähert sich',swipe:'Prankenhieb',bite:'Biss',slam:'Hieb von oben',charge:'rennt an',threat:'droht',dodge:'weicht aus',back:'weicht zurück',flee:'flieht'};// ST4b
  return `<div class="karte"><b>${esc(a.g.name)}</b> · ${esc(window.BAER.breed(D.breed)?.name||D.breed||'Bär')} · ${Math.round(D.weight)} kg · Seite B<br>`+(a.g.dead?`<span class="tot">tot: ${esc(a.g.cause||'')}</span>`:a.fled?'<span class="tot">geflohen</span>':`${esc(MB[a.mode]||a.mode)} · Gesundheit ${bar(BKK.health(a))} Blut ${bar(a.blood,1)} Kraft ${bar(a.energy)}`)+'<div class="teile">'+BKK.PARTS.map(p=>`<span>${BKK.PART_DE?.[p]||p} ${Math.round(a.tissue[p]/a.max[p]*100)} %</span>`).join('')+'</div></div>';}
 if(a.katze){const D=a.katze,KK=window.KATZE.K,MK={kride:'sitzt auf dem Rind',cfly:'fliegt',downed:'liegt am Boden',approach:'nähert sich',stalk:'schleicht',feint:'Scheinangriff',threat:'droht',pounce:'springt',swipe:'Prankenhieb',flurry:'Prankenfolge',bite:'Biss',box:'boxt aufgerichtet',dodge:'springt zurück',recoil:'zurückgeworfen',regroup:'holt Abstand',flee:'flieht',gone:'geflohen'};// ST4c
  return `<div class="karte"><b>${esc(a.g.name)}</b> · ${esc(window.KATZE.breed(D.breed)?.name||D.breed||'Katze')} · ${Math.round(D.weight)} kg · Seite B<br>`+(a.g.dead?`<span class="tot">tot: ${esc(a.g.cause||'')}</span>`:a.fled?'<span class="tot">geflohen</span>':`${esc(MK[a.mode]||a.mode)}${a.kride?' · '+K.CSPOT_DE[a.kride.spot]:''} · Gesundheit ${bar(KK.health(a))} Blut ${bar(a.blood,1)} Kraft ${bar(a.energy)}`)+'<div class="teile">'+KK.PARTS.map(p=>`<span>${KK.PART_DE?.[p]||p} ${Math.round(a.tissue[p]/a.max[p]*100)} %</span>`).join('')+'</div></div>';}
 if(a.dog){const D=a.dog,TM={tshake:1};return `<div class="karte"><b>${esc(a.g.name)}</b> · ${esc(D.breedName||D.breed||'Hund')} · ${Math.round(D.weight)} kg · Seite B<br>`+(a.g.dead?`<span class="tot">tot</span>`:a.tfly?'<span class="tot">fliegt</span>':a.down?'<span class="tot">am Boden</span>':a.mode==='grip'?`hängt am Rind${S.battle?.actors.find(s=>s.id===a.victim)?.stier&&K.spotOf?' · '+K.SP_DE[K.spotOf(S.battle.actors.find(s=>s.id===a.victim),a.gripPart,a)]:''} · `:esc(a.mode)+' · ')+(a.g.dead?'':`Gesundheit ${bar(DOG.health(a))} Blut ${bar(a.blood,1)}`)+'</div>';}// ST4a
 const g=a.g,weg=Object.entries(g.body).filter(([,p])=>p.missing).map(([id])=>M.partName?M.partName(id):id);
 return `<div class="karte"><b>${esc(g.name)}</b> · Mensch · Seite B<br>`+(g.dead?`<span class="tot">tot: ${esc(g.cause||'')}</span>`:a.horn?'<span class="tot">am Horn</span>':a.fly?'<span class="tot">fliegt</span>':a.down||(a.fallTimer||0)>0?'<span class="tot">am Boden</span>':(a.bw?`<i>${WEHR_DE[a.bw.kind]||''}</i> · `:'')+`Gesundheit ${bar(M.health(g))} Blut ${bar(g.blood??100,1)}`)+
  (weg.length?`<br><small>fehlt: ${esc(weg.join(', '))}</small>`:'')+(a.gut?`<br><small class="tot">Bauch aufgeschlitzt${a.gut.fate?' · '+FATE_DE[a.gut.fate]:''}</small>`:'')+'</div>';}
const FATE_DE={arena:'in der Arena gestorben',lives:'überlebt (Narbe, bleibender Schaden)',died:'nach dem Kampf an der Wunde gestorben'};
function wunden(b){const L=b.actors.filter(a=>!a.stier&&a.gut);if(!L.length)return 'Noch niemand aufgeschlitzt.';
 return L.map(a=>{const G=a.gut,g=a.g,p=K.gutChance(a),B=g.body.belly;return `<div class="karte"><b>${esc(g.name)}</b> · Bauch aufgeschlitzt (${G.via==='hook'?'Hornstoß von unten':'beim Hochreißen am Horn'}) nach ${nf(G.t-b.startTime)} s<br>Zähigkeit ${g.stats.toughness??50} · Blut ${Math.round(g.blood??100)} % · Blutung Bauch ${nf(B.bleed||0)} · innere Verletzung ${B.internal?B.internal.days+' Tage':'–'}<br>Überleben bei „${K.TIER_DE[K.OPT.versorgung]}“: <b>${Math.round(p*100)} %</b> (${K.TIER_DE.map((t,i)=>t+' '+Math.round(K.gutChance(a,i)*100)+' %').join(' · ')})<br>`+(G.fate?`Ausgang: <b>${FATE_DE[G.fate]}</b>${G.fate==='lives'?` · Narbe am Bauch, bleibender Schaden ${G.chronic} (Bauch höchstens ${100-G.chronic} %)`:''}`:g.dead?'tot':'noch offen')+'</div>';}).join('');}
const WEHR_DE={pinned:'an die Wand gedrückt',gut:'hält den Bauch',hold:'hält die Stelle',spun:'herumgewirbelt',nahBack:'springt zurück',shield:'stemmt den Schild',spear:'stemmt den Speer ein',shove:'wird zurückgeschoben',brace:'erwartet den Stier',step:'Seitschritt',dive:'Hechtsprung',back:'Angst: weicht zurück',run:'Angst: läuft weg',wall:'Angst: an der Wand'};
const ART_DE={ram:'Umrammen',graze:'Streifen',gore:'Nachsetzen',impale:'Aufspießen'};
function tick(){const r=run;if(!r||S.battle!==r.b)return;const b=r.b;
 let h=`<div class="karte">Zeit <b>${nf(b.time-b.startTime)} s</b> · Zeichenzeit je Rind <b>${nf(K.drawMs||0,2)} ms</b><br>`+(b.ende?`<b>${b.ende.winner<0?(b.ende.timeout?'Zeit abgelaufen':'Niemand steht mehr'):'Seite '+(b.ende.winner?'B':'A')+' gewinnt'}</b>`:'Kampf läuft')+'</div>';
 for(const a of b.actors)h+=karte(a);$('hud').innerHTML=h;if(tab==='wunden')$('wunden').innerHTML=wunden(b);
 if(K.contacts.length){const L=K.contacts.slice(-6).reverse();$('treffer').innerHTML=L.map(q=>`${ART_DE[q.kind]||q.kind} · ${esc(q.part)} · Abstand Stirn–Stelle ${nf(q.cm,0)} cm (${nf(q.d,1)} Bildpunkte)`).join('<br>');}
 if(b.log.length!==logLen||b.log[0]!==r.top){logLen=b.log.length;r.top=b.log[0];$('log').innerHTML=b.log.slice(0,40).map(l=>`<div><span>${l.time} s</span> ${esc(l.text)}</div>`).join('');}
 if(b.ende&&!r.end)r.end=performance.now();
 if(r.end&&performance.now()-r.end>3500&&$('loop').checked)build();}
setInterval(tick,150);

// Kamera: auf die Mitte aller Lebenden (folgt weich)
// Kamera: folgt vor allem den Rindern (doppelt gewichtet), weich, und bleibt innerhalb der Arena
const cam={x:520,y:390,b:null};M.battleCamera=b=>{if(!b?.stier||!run)return null;const z=+val('zoom');if(z<=1.01)return null;const L=b.actors.filter(a=>!a.g.dead);const P=L.length?L:b.actors;
 let n=0,tx=0,ty=0;for(const a of P){const w=a.stier?2:1;n+=w;tx+=a.x*w;ty+=a.y*w;}tx/=n;ty=ty/n-30;const k=cam.b===b?.08:1;cam.b=b;cam.x+=(tx-cam.x)*k;cam.y+=(ty-cam.y)*k;
 const hw=520/z,hh=360/z;cam.x=Math.max(hw,Math.min(1040-hw,cam.x));cam.y=Math.max(hh,Math.min(720-hh,cam.y));return {zoom:z,x:cam.x,y:cam.y};};

// ---------- Viele Kämpfe ----------
$('serieGo').onclick=()=>{$('serie').textContent='Rechnet …';setTimeout(()=>{const alt=S.battle,p=alt?.paused;if(alt)alt.paused=true;let R;try{R=K.series(spec,30);}catch(e){$('serie').textContent='Fehler: '+e.message;return;}finally{S.battle=alt;if(alt)alt.paused=p;}
 $('serie').innerHTML=`Seite A (Rinder) gewinnt <b>${R.wins[0]}</b> · Seite B (${val('gegnerB')==='hund'?'Hunde':val('gegnerB')==='baer'?'Bären':val('gegnerB')==='katze'?'Großkatzen':val('gegnerB')==='stier'?'Rinder':'Menschen'}) gewinnt <b>${R.wins[1]}</b> · ohne Sieger <b>${R.draw}</b> (von ${R.n})<br>mittlere Kampfdauer ${nf(R.time)} s · tote Rinder ${R.deadBulls}${R.bGrips||R.bTosses||R.bLaneHits?` · Bären: Kopf gepackt ${R.bGrips} (Ansturm gefangen ${R.bCatches}), Horn hoch in den Bauch ${R.bUpHits}/${R.bUps}, Kopf herumgerissen ${R.bTwists} (abgeworfen ${R.bThrows}), geschoben ${R.bPushes} (umgekippt ${R.bTopples}), Horn in den Bären ${R.bTossHits}/${R.bTosses}, ausgeschlagen ${R.bKickHits}/${R.bKicks}, im Ansturm ${R.bLaneHits}, Liegende gespießt ${R.bGores}, Bären umgeworfen ${R.bFloors}, tote Bären ${R.bKills}`:''}${R.cRides||R.cTosses||R.cLaneHits||R.cLaneDodges?` · Katzen: aufgesprungen ${R.cRides} (im Sprung ${R.cLeaps}, aus dem Stand ${R.cHops}), Bisse auf dem Rücken ${R.cBites}, gebockt ${R.cBucks} (abgeworfen ${R.cThrows}, Horn nach hinten ${R.cHookHits}/${R.cHooks}), gegen die Mauer ${R.cWallHits}/${R.cWalls}, hochgeworfen ${R.cTossHits}/${R.cTosses}, ausgeschlagen ${R.cKickHits}/${R.cKicks}, im Ansturm ${R.cLaneHits} (beiseite gesprungen ${R.cLaneDodges}), Liegende gespießt ${R.cGores}, tote Katzen ${R.cKills}`:''}${R.dShakes||R.dTosses||R.dGripped?` · Hunde: gepackt ${R.dGripped}, abgeschüttelt ${R.dShakeOffs}/${R.dShakes}, hochgeworfen ${R.dTossHits}/${R.dTosses}, ausgeschlagen ${R.dKickHits}/${R.dKicks}, im Ansturm ${R.dLaneHits} (ausgewichen ${R.dLaneDodges}), getrampelt ${R.dTramples}, tote Hunde ${R.dKills}`:''} · Anläufe ${R.charges} · Seitschritte ${R.sidesteps} · Hechtsprünge ${R.dives} · Schild gestemmt ${R.shields} · Speer eingestemmt ${R.spears} (gebrochen ${R.breaks}) · Hiebe im Vorbeilaufen ${R.cutHits}/${R.cuts} · Angst ${R.frights} · umgerammt ${R.rams} · aufgespießt ${R.impales} · gestreift ${R.grazes} · verfehlt ${R.misses} · herumgeworfen ${R.throws} · in die Wand ${R.walls} · nachgesetzt ${R.gores} · getrampelt ${R.tramples} · verschnauft ${R.blows} · Bauch aufgeschlitzt ${R.guts} (überlebt ${R.gut.lives||0}, danach gestorben ${R.gut.died||0}, in der Arena gestorben ${R.gut.arena||0}) · Kopf zerstampft ${R.stamps} (getroffen ${R.stampHits}, zerquetscht ${R.crushed})<br>Rechenzeit ${nf(R.ms/R.n,0)} ms je Kampf${R.xLocks?` · Stier gegen Stier: Stirn an Stirn ${R.xLocks/2}, Rucke ${R.xShoves}, Hörner gedreht ${R.xTwistHits}/${R.xTwists}, an die Mauer ${R.xWallPins}, abgelassen ${R.xParts/2}, aufgegeben ${R.xYields}, Flankenstoß ${R.xFlankHits}/${R.xFlanks} (Hinterteil ${R.xRumpHits})`:''}`;},30);};

// ---------- Nahaufnahmen (ST3d2): Kopf zerstampfen, aus dist/stier-shots.js über TIER_SHOTS (echtes Gesicht und echter Helm des Spiels, echter Stier) ----------
// Der Kampfkern ruft K.shot('stamp',stier,mann,{kill,helm,n}) im Bild des Aufpralls. Nur im sichtbaren Kampf, nie in gerechneten Serien. Gezeigt wird das erste
// Stampfen je Mann und jedes tödliche; vom Knopf ausgelöst immer. Solange sie läuft, steht der Kampf (stier-kampf.js fragt TIER_SHOTS.active ab).
{const TS=window.TIER_SHOTS,shotCv=$('shotCanvas');let nahForce=false;const seen=new Set();let seenB=null;
 K.OPT.shot=TS&&!TS.stampOff?1:0;$('nahauf').checked=!!K.OPT.shot;$('nahauf').addEventListener('change',()=>{K.OPT.shot=$('nahauf').checked?1:0;});
 const HELM_DE={none:'ohne Helm',leather:'Lederkappe',medium:'Helm (Schienen)',metal:'Metallhelm'};
 const info=t=>{$('nahInfo').textContent=t;};
 const RAMS=[['ramChest',{part:'chest'},'Umrammen: Brust'],['ramCave',{part:'chest',cave:true},'Umrammen: Rippen brechen'],['ramKill',{part:'chest',kill:true,cave:true},'Umrammen: tödlich'],['ramShoulder',{part:'ls'},'Umrammen: Schulter'],['ramBelly',{part:'belly'},'Umrammen: Bauch'],['ramShieldOver',{shield:'over'},'Umrammen: Schild, umgeworfen'],['ramShieldKnee',{shield:'knee'},'Umrammen: Schild, in die Knie']];
 // ST7b: Aufspießen je Stelle, Horn und Wurf (Galerie), im Kampf an
 const SPOT_DE={belly:'Bauch',chest:'Brust',groin:'Leiste',thigh:'Oberschenkel',back:'Rücken'};
 const IMPS=[['impBelly',{spot:'belly',lead:'r',toss:'toss'},'Aufspießen: Bauch, hochgeworfen'],['impChest',{spot:'chest',lead:'r',toss:'fling'},'Aufspießen: Brust, abgeschleudert'],['impGroin',{spot:'groin',lead:'l',toss:'toss'},'Aufspießen: Leiste (linkes Horn)'],['impThigh',{spot:'thigh',lead:'r',toss:'fling'},'Aufspießen: Oberschenkel'],['impBack',{spot:'back',lead:'r',toss:'toss'},'Aufspießen: Rücken'],['impKill',{spot:'belly',lead:'l',toss:'fling',kill:true},'Aufspießen: tödlich'],['impArmor',{spot:'chest',lead:'r',toss:'toss',ok:false},'Aufspießen: Rüstung hält']];
 K.OPT.shotImpale=1;$('nahImp').checked=true;$('nahImp').addEventListener('change',()=>{K.OPT.shotImpale=$('nahImp').checked?1:0;});
 K.OPT.shotRam=1;$('nahRam').checked=true;// ST7a2b: Umrammen im Kampf an (vorher Rohfassung, aus)
 $('nahRam').addEventListener('change',()=>{K.OPT.shotRam=$('nahRam').checked?1:0;});
 // ST7c: Nahbereich (Hornstoß von unten, Bauch aufschlitzen, Hornschwenk, Ausschlagen) aus dist/stier-shots-nah.js; letzter Wert der Liste: Ausgang zum Erzwingen in der Arena
 const NAHS=[['hookBelly',{kind:'hook',part:'belly',lead:'r'},'Hornstoß von unten: Bauch','hookStab'],['hookThigh',{kind:'hook',part:'lt',lead:'r'},'Hornstoß von unten: Oberschenkel','hookStab'],
  ['hookArmor',{kind:'hook',part:'belly',lead:'r',ok:false},'Hornstoß von unten: Rüstung hält','hookStab'],['hookLift',{kind:'impale',spot:'belly',lead:'r',toss:'fling',below:true},'Hornstoß von unten: angehoben','hookLift'],
  ['gutDrag',{kind:'gut',lead:'r',out:'drag'},'Bauch aufgeschlitzt: kniet, hält zu','gutHook'],['gutFight',{kind:'gut',lead:'l',out:'fight'},'Bauch aufgeschlitzt: hält zu, steht','gutHook'],['gutLie',{kind:'gut',lead:'r',out:'lie'},'Bauch aufgeschlitzt: sackt weg','gutHook'],
  ['swingCatch',{kind:'swing',part:'ls',lead:'r'},'Hornschwenk: fängt sich','swingCatch'],['swingFall',{kind:'swing',part:'lt',lead:'r',fall:true},'Hornschwenk: fällt','swingFall'],['swingBelly',{kind:'swing',part:'belly',lead:'l'},'Hornschwenk: Bauch (linkes Horn)','swingCatch'],
  ['kickHold',{kind:'kick',part:'belly'},'Ausschlagen: hält die Stelle','kickHold'],['kickFall',{kind:'kick',part:'lt',fall:true},'Ausschlagen: umgeworfen','kickFall']];
 const NAH_DE={hook:'Hornstoß von unten',gut:'Bauch aufgeschlitzt',swing:'Hornschwenk',kick:'Ausschlagen'},PART_DE={belly:'Bauch',chest:'Brust',lt:'linker Oberschenkel',rt:'rechter Oberschenkel',ls:'linke Schulter',rs:'rechte Schulter',lua:'linker Arm',rua:'rechter Arm'};
 K.OPT.shotNah=1;$('nahNah').checked=true;$('nahNah').addEventListener('change',()=>{K.OPT.shotNah=$('nahNah').checked?1:0;});
 {const gal=$('nahGalerie'),stop=gal.querySelector('[data-nah="alle"]');for(const [id,,de] of NAHS)(stop||gal.lastElementChild).insertAdjacentHTML('beforebegin',`<button class="btn" type="button" data-nah="${id}">${de}</button>`);}
 K.shot=(kind,b,V,o={})=>{const nahK=['hook','gut','swing','kick'].includes(kind);
  if(nahK){if(!K.OPT.shotNah&&!nahForce||!TS||TS.stampOff||!K.OPT.shot||!M.faceShot||!run||S.battle!==run.b||!V?.g||V.stier)return false;nahForce=false;TS.play({kind,victim:V,bull:b,...o});
   info('Im Kampf: '+NAH_DE[kind]+(kind==='gut'?', '+({drag:'kniet',fight:'hält zu',lie:'sackt weg'}[o.out]||o.out):', '+(PART_DE[o.part]||o.part))+(o.fall?', fällt':'')+(o.kill?', tödlich':'')+(o.ok===false?', Rüstung hält':'')+' (Kampfzeit '+nf(S.battle.time-S.battle.startTime)+' s)');return true;}
  if(!['stamp','ram','impale'].includes(kind)||kind==='ram'&&!K.OPT.shotRam&&!nahForce||kind==='impale'&&!K.OPT.shotImpale&&!nahForce||!TS||TS.stampOff||!K.OPT.shot||!M.faceShot||!run||S.battle!==run.b||!V?.g||V.stier)return false;
  if(kind==='impale'){nahForce=false;TS.play({kind:'impale',victim:V,bull:b,...o});info('Im Kampf: Aufspießen, '+(SPOT_DE[o.spot]||o.spot)+', '+(o.lead==='l'?'linkes':'rechtes')+' Horn, '+(o.toss==='fling'?'abgeschleudert':'hochgeworfen')+(o.kill?', tödlich':'')+(o.ok===false?', Rüstung hält':'')+' (Kampfzeit '+nf(S.battle.time-S.battle.startTime)+' s)');return true;}
  if(kind==='ram'){nahForce=false;TS.play({kind:'ram',victim:V,bull:b,...o});info('Im Kampf: Umrammen, '+(o.shield?'Schild ('+o.shield+')':o.part)+(o.kill?', tödlich':o.cave?', Brustkorb eingedrückt':'')+' (Kampfzeit '+nf(S.battle.time-S.battle.startTime)+' s)');return true;}
  if(seenB!==run.b){seenB=run.b;seen.clear();}const key=(V.id??V.g.name);if(!nahForce&&!o.kill&&(TS.active||seen.has(key)))return false;nahForce=false;seen.add(key);
  TS.play({kind:'stamp',victim:V,bull:b,...o});info('Im Kampf: Kopf zerstampfen, '+(o.n>1?o.n+'. Stampfen, ':'')+(HELM_DE[o.helm]||o.helm)+', '+(o.kill?'zerquetscht':'überlebt')+' (Kampfzeit '+nf(S.battle.time-S.battle.startTime)+' s)');return true;};
 $('nahGalerie').onclick=e=>{const k=e.target.closest('[data-nah]')?.dataset.nah;if(!k||!TS)return;
  const NH=NAHS.find(([id])=>id===k);
  if(NH){const o=NH[1];if($('nahKampf').checked){if(o.out){$('gutOut').value=o.out;$('gutOut').dispatchEvent(new Event('change'));}
    if(o.ok===false&&$('ruestB').value==='none'){$('ruestB').value='metal';$('ruestB').dispatchEvent(new Event('input'));}
    build();K.OPT.shot=1;$('nahauf').checked=true;nahForce=true;document.querySelector(`[data-aus="${NH[3]}"]`)?.click();S.battle.paused=false;info('Der Stier steht dicht beim Mann …');return;}
   build();const b=erster(),V=S.battle.actors.find(a=>!a.stier);if(!b||!V)return;TS.play({victim:V,bull:b,preview:true,...o});info('Nur Nahaufnahme: '+NH[2]);return;}
  if(k==='alle'){build();const b=erster(),V=S.battle.actors.find(a=>!a.stier);if(!b||!V)return;const helm=K.helmMat(V);// ST7a1: alle Nahaufnahmen nacheinander (wie katze-kampf-editor.js)
   for(const o of [{kind:'stamp',kill:true,helm,n:1},{kind:'stamp',kill:false,helm,n:1},...RAMS.map(([,o])=>({kind:'ram',...o})),...IMPS.map(([,o])=>({kind:'impale',...o})),...NAHS.map(([,o])=>o)])TS.play({victim:V,bull:b,preview:true,...o});info('Alle Nahaufnahmen nacheinander ('+TS.q.length+')');return;}
  const I=IMPS.find(([id])=>id===k);
  if(I){if($('nahKampf').checked){build();K.OPT.shot=1;$('nahauf').checked=true;nahForce=true;document.querySelector(`[data-aus="${I[1].toss==='fling'?'fling':'impale'}"]`)?.click();S.battle.paused=false;info('Der Stier nimmt Anlauf und senkt das Horn …');return;}
   build();const b=erster(),V=S.battle.actors.find(a=>!a.stier);if(!b||!V)return;TS.play({kind:'impale',victim:V,bull:b,preview:true,...I[1]});info('Nur Nahaufnahme: '+I[2]);return;}
  const R=RAMS.find(([id])=>id===k);
  if(R){if($('nahKampf').checked){build();K.OPT.shot=1;$('nahauf').checked=true;nahForce=true;const sh=R[1].shield;if(sh){$('schildB').value=$('schildB').value==='none'?'roundshield':$('schildB').value;$('schildB').dispatchEvent(new Event('change'));build();K.OPT.shot=1;nahForce=true;}
    document.querySelector(`[data-aus="${sh?'shield'+sh[0].toUpperCase()+sh.slice(1):'ram'}"]`)?.click();S.battle.paused=false;info('Der Stier nimmt Anlauf …');return;}
   build();const b=erster(),V=S.battle.actors.find(a=>!a.stier);if(!b||!V)return;TS.play({kind:'ram',victim:V,bull:b,preview:true,...R[1]});info('Nur Nahaufnahme: '+R[2]);return;}
  if($('nahKampf').checked&&k!=='stamp2'){build();K.OPT.shot=1;$('nahauf').checked=true;nahForce=true;document.querySelector(`[data-aus="${k}"]`)?.click();S.battle.paused=false;info('Der Stier wirft den Mann um, stellt sich über ihn und steigt …');return;}
  build();const b=erster(),V=S.battle.actors.find(a=>!a.stier);if(!b||!V)return;const helm=K.helmMat(V),kill=k==='stampCrush';
  TS.play({kind:'stamp',victim:V,bull:b,kill,helm,n:k==='stamp2'?2:1,preview:true});info('Nur Nahaufnahme: Kopf zerstampfen, '+(k==='stamp2'?'zweites Stampfen, ':'')+(HELM_DE[helm]||helm)+', '+(kill?'zerquetscht':'überlebt'));};
 $('nahStop').onclick=()=>TS?.skip();shotCv.onclick=()=>TS?.skip();
 let last=0;const frame=now=>{requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||0);last=now;if(!TS)return;
  if(!TS.cur&&TS.q.length)TS.step(0);
  if(TS.cur){if(!S.battle?.paused)TS.step(dt*(+val('spd')||1));if(TS.cur){if(shotCv.hidden)shotCv.hidden=false;TS.paint(shotCv);}}
  if(!TS.cur&&!TS.q.length&&!shotCv.hidden)shotCv.hidden=true;};requestAnimationFrame(frame);}
sync();build();
window.STIER_KAMPF_ED={build,spec,setTab,shots:window.TIER_SHOTS};
})();
