'use strict';
/* KATZEN-KAMPF-EDITOR (katze-kampf.html, Schritt KA3a): baut mit KATZE.K.build (katze-kampf.js) einen Kampf Katzen gegen Menschen,
   zeigt Zustand, Wunden, Kampfbericht, löst einzelne Angriffe aus und rechnet viele Kämpfe ohne Bild. Bedienung Deutsch, Katzeninhalte Englisch.
   Aufbau vom Bären-Kampf-Editor übernommen. Ändert keinen Spielstand: Der Speicher des Spiels wird hier gar nicht geladen, M.persist ist abgeschaltet. */
(()=>{
const M=window.MG,C=window.KATZE,K=C?.K,$=id=>document.getElementById(id);
if(!M||!K||!window.AN){window.onerror?.('Spielmodule unvollständig geladen','katze-kampf-editor',0);return;}
const S=M.s;M.persist=()=>true;S.options=S.options||{};S.options.sound=false;S.options.music=false;S.options.speed=1;
const nf=(v,d=1)=>Number(v).toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d}),esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;');
const STUFEN=['0 · Gewöhnlich','1 · Erfahren','2 · Talentiert','3 · Elite','4 · Champion','5 · Ausnahmetalent','6 · Legende'];
const WAFFEN=[['gladius','Gladius'],['short','Kurzschwert'],['long','Langschwert'],['dagger','Dolch'],['spear','Speer'],['trident','Dreizack'],['axe','Axt'],['doubleaxe','Doppelaxt'],['club','Keule'],['mace','Streitkolben'],['hammer','Hammer'],['halberd','Hellebarde'],['greatsword','Zweihandschwert'],['fist','Fäuste']];
const RUEST=[['none','keine'],['leather','Leder'],['medium','Schienen'],['metal','Metall']];
const val=id=>$(id).value,REGLER=['schaden','haerte','maehne','tear','skalp'];

// ---------- Auswahlfelder ----------
for(let i=1;i<=4;i++)$('zahlA').insertAdjacentHTML('beforeend',`<option value="${i}"${i===1?' selected':''}>${i}</option>`);
for(let i=1;i<=6;i++)$('zahlB').insertAdjacentHTML('beforeend',`<option value="${i}"${i===2?' selected':''}>${i}</option>`);
for(const sel of ['sorteA','sorteB']){let grp='';for(const b of C.BREEDS){if(b.group!==grp){grp=b.group;$(sel).insertAdjacentHTML('beforeend',`<optgroup label="${esc(grp)}"></optgroup>`);}
  $(sel).lastElementChild.insertAdjacentHTML('beforeend',`<option value="${b.id}"${b.id===C.FIRST?' selected':''}>${'☠'.repeat(b.skulls)} ${esc(b.name)} · ${b.kg0} kg${b.built?'':' *'}</option>`);}}
for(const b of (window.BAER?.BREEDS||[]))$('sorteBaer').insertAdjacentHTML('beforeend',`<option value="${b.id}"${b.id==='brown'?' selected':''}>${esc(b.name||b.id)}${b.kg0?' · '+b.kg0+' kg':''}${b.built===false?' (Gestalt Braunbär)':''}</option>`);// KA4c
for(const b of (window.DOG?.BREEDS||[]))$('rasseB').insertAdjacentHTML('beforeend',`<option value="${b.id}"${b.id==='mastiff'?' selected':''}>${esc(b.name||b.id)}${b.kg0?' · '+b.kg0+' kg':''}</option>`);// KA4b
STUFEN.forEach((t,i)=>$('stufeB').insertAdjacentHTML('beforeend',`<option value="${i}"${i===2?' selected':''}>${t}</option>`));
for(const [id,n] of WAFFEN)$('waffeB').insertAdjacentHTML('beforeend',`<option value="${id}">${n}</option>`);
for(const [id,n] of RUEST)$('ruestB').insertAdjacentHTML('beforeend',`<option value="${id}"${id==='leather'?' selected':''}>${n}</option>`);
function sync(){for(const k of REGLER){K.OPT[k]=+val(k);$(k+'Text').textContent=nf(K.OPT[k],2)+'×';}K.OPT.sprung=$('sprung').checked?1:0;K.OPT.reakt=$('reakt').checked?1:0;K.OPT.ringen=$('ringen').checked?1:0;K.OPT.schaedel=$('schaedel').checked?1:0;K.OPT.rudel=$('rudel').checked?1:0;K.OPT.hunde=$('hunde').checked?1:0;K.OPT.baer=$('baer').checked?1:0;if(!!K.OPT.sprint!==$('sprint').checked)K.setSprint($('sprint').checked);
 const g=tab==='kampf'?val('gegnerB'):'mensch';/* in Attacken und Wunden steht immer die Übungsfigur (ein Mensch) */$('titelB').textContent={katze:'Katzen',hund:'Hunde',baer:'Bären',mensch:'Menschen'}[g];for(const e of document.querySelectorAll('[data-b]'))e.hidden=e.dataset.b!==g||(e.dataset.tabs&&!e.dataset.tabs.split(' ').includes(tab));}

// ---------- Aufstellung ----------
function mensch(i){const q=+val('stufeB'),rng=S.rng,g=M.makeGladiator(q,true);S.rng=rng;g.role='Soldat';
 const w=val('waffeB'),mat=val('ruestB'),armor={};if(mat!=='none')for(const d of M.armorDefs)armor[d.id]=M.makeItem('armor',d.id,Math.min(q,4),mat);
 g.enemyGear={weapon:w==='fist'?null:M.makeItem('weapon',w,Math.min(q,4),'metal'),secondary:null,shield:null,armor};g.equipment={weapon:null,secondary:null,shield:null,armor:{}};return {kind:'human',g,key:'B'+i};}
function katze(i,seite='A'){const id=val('sorte'+seite),D=C.create(id);if(val('werte')==='typisch')D.stats={...C.breed(id).werte};return {kind:'cat',D,key:seite+i};}
const katzeB=i=>katze(i,'B'),gegnerKatzen=()=>val('gegnerB')==='katze';// KA4a: Seite B aus Katzen
function hund(i){const D=DOG.create(val('rasseB'));D.name=D.name||'Dog';return {kind:'dog',D,key:'B'+i};}const gegnerHunde=()=>val('gegnerB')==='hund';// KA4b: Seite B aus Hunden
// KA4c: Seite B aus Bären (baer-kampf.js, unverändert); „typisch“ wie im Bären-Kampf-Editor
function baer(i){const id=val('sorteBaer'),BA=window.BAER;let D;if(val('werte')==='typisch'&&BA.typical){D=BA.typical(id);D.stats={...BA.breed(id).werte};D.id='tB'+i+Date.now().toString(36);D.name=BA.create(id).name;}else D=BA.create(id);return {kind:'bear',D,key:'B'+i};}const gegnerBaeren=()=>val('gegnerB')==='baer';
// „alt neben neu“ (KA3d): der Löwe aus 1.0 (arena-beasts.js, unverändert) mit typischen Werten, gesund und satt
function alterLoewe(i){return {kind:'lion',key:'A'+i,L:{id:'alt'+i+Date.now().toString(36),name:i?'Rex '+(i+1):'Rex',epithet:'',age:8,stats:{kraft:60,tempo:60,zaeh:50,wild:60},condition:{health:100,blood:100,rear:100,hunger:0},wounds:[],scars:0,wins:0,kills:0,fights:0}};}
const reihe=(n,f)=>Array.from({length:n},(_,i)=>f(i));
let tab='kampf';
// Reiter Attacken und Wunden (KA3d, wie Bär B3b2): erste Katze der Seite A gegen eine Übungsfigur mit der Ausrüstung der Seite B
const spec=(alt=tab==='kampf'&&val('altneu')==='alt')=>tab==='kampf'?{blue:reihe(+val('zahlA'),alt&&!gegnerKatzen()&&!gegnerHunde()&&!gegnerBaeren()?alterLoewe:i=>katze(i)),red:reihe(+val('zahlB'),gegnerKatzen()?katzeB:gegnerHunde()?hund:gegnerBaeren()?baer:mensch),title:'Cat pit'}:{blue:[katze(0)],red:[mensch(0)],title:'Cat pit'};
let run=null,logLen=-1;
function build(){S.battle=null;M.shots?.forEach?.(p=>p.active=false);M.stains.length=0;if(M.limbs)M.limbs.length=0;
 K.force=null;const b=K.build(spec());b.time=b.startTime=0;S.battle=b;run={b,end:0};S.options.speed=+val('spd');
 if(tab!=='kampf'){const pu=b.actors.find(a=>!a.katze&&!a.dog);if(pu)pu.puppe=!(tab==='attacken'&&$('wehrt').checked);for(const a of b.actors)if(a.katze)a.threatDone=true;}
 $('pause').textContent='⏸ Pause';logLen=-1;try{for(const a of b.actors)if(a.katze)window.TIER_SHOTS?.prewarmCat?.(a);}catch{}
 intro(b);}// KA6c: Vorstellung jeder Katze zu Kampfbeginn (Kampfzeit steht, solange sie läuft)
// KA6c: im Reiter Kampf mit „Vorstellung beim Einzug“ (oder all: Knopf Vorstellung im Kampf) stellt sich jede Katze nacheinander vor
function intro(b,all=false){const TS=window.TIER_SHOTS;if(!TS?.CAT_INTRO_LEN)return;TS.q=TS.q.filter(x=>x.kind!=='catIntro');if(TS.cur?.kind==='catIntro')TS.cur=null;TS.active=!!(TS.cur||TS.q.length);/* alte Vorstellungen eines neu aufgebauten Kampfs fallen weg */
 if(TS.catIntroOff||!K.OPT.nah||(!all&&(tab!=='kampf'||!$('vorstellung')?.checked)))return;for(const a of b.actors)if(a.katze)TS.play({kind:'catIntro',cat:a});}
$('go').onclick=build;
function setTab(t){tab=t;for(const k of $('tabs').children)k.classList.toggle('primary',k.dataset.tab===t);for(const e of document.querySelectorAll('[data-tabs]'))e.hidden=!e.dataset.tabs.split(' ').includes(t);sync();
 K.OPT.ueben=t==='kampf'?0:1;K.OPT.zeigen=t==='attacken'&&$('zeigen').checked?1:0;build();}
$('tabs').onclick=e=>{const t=e.target.closest('[data-tab]')?.dataset.tab;if(t)setTab(t);};
$('zeigen').onchange=()=>{K.OPT.zeigen=tab==='attacken'&&$('zeigen').checked?1:0;};$('wehrt').onchange=build;$('puppeNeu').onclick=build;
// ---------- Wunden von Hand ----------
for(const p of K.PARTS)$('wStelle').insertAdjacentHTML('beforeend',`<option value="${p}"${p==='bauch'?' selected':''}>${K.PART_DE[p]}</option>`);
const ersteKatze=()=>S.battle?.actors.find(a=>a.katze&&a.team===0);
const wSync=()=>{$('wStarkText').textContent=nf(+val('wStark'),1);};$('wStark').addEventListener('input',wSync);wSync();
$('wSetzen').onclick=()=>{const b=ersteKatze();if(!b||b.g.dead)return;K.wound(b,val('wStelle'),val('wArt'),+val('wStark'));};
$('wHeilen').onclick=()=>{const b=ersteKatze();if(!b)return;if(b.g.dead)build();else K.heal(b);};
$('pause').onclick=()=>{const b=S.battle;if(!b)return;b.paused=!b.paused;$('pause').textContent=b.paused?'▶ Weiter':'⏸ Pause';};
$('einzel').onclick=()=>{const b=S.battle;if(!b)return;b.paused=false;K.fixed(1/60);b.paused=true;$('pause').textContent='▶ Weiter';};
$('spd').onchange=()=>{S.options.speed=+val('spd');};
for(const id of ['zahlA','zahlB','sorteA','sorteB','rasseB','sorteBaer','gegnerB','altneu','stufeB','waffeB','ruestB','werte'])$(id).addEventListener('input',()=>{sync();build();});
for(const id of REGLER)$(id).addEventListener('input',sync);
$('sprung').checked=!!K.OPT.sprung;$('sprung').addEventListener('change',sync);$('reakt').checked=!!K.OPT.reakt;$('reakt').addEventListener('change',sync);
for(const id of ['ringen','rudel','hunde','baer','sprint','schaedel']){$(id).checked=!!K.OPT[id];$(id).addEventListener('change',sync);}
for(const [id,en,de,text] of K.ATTACKS)$('angriffe').insertAdjacentHTML('beforeend',`<button class="btn" type="button" data-angriff="${id}" title="${esc(text)}">${esc(de)}<br><small>${esc(en)}</small></button>`);
$('angriffe').onclick=e=>{const k=e.target.closest('[data-angriff]')?.dataset.angriff;if(!k)return;K.force=k;const b=S.battle?.actors.find(a=>a.katze&&a.team===0&&!a.g.dead);if(b)b.cool=0;};

// ---------- Zustand ----------
const MODE_DE={approach:'geht auf den Gegner zu',legdrag:'Beinbiss und Rückwärtszerren (Leg bite and drag)',trip:'schlägt im Lauf die Beine weg (Leg sweep)',faceleap:'springt ins Gesicht (Leap at the face)',dead:'tot',gone:'geflohen',downed:'liegt auf der Seite (umgeworfen)',wrestle:'ringt aufgerichtet (Rear-up wrestle)',cpin:'hält eine liegende Katze (Pin a cat)',join:'packt die Beute an den Beinen (Pride: joins in)',whirl:'wirbelt herum gegen den Hund hinten (Whirl round)',kring:'ringt aufgerichtet mit einer Katze (Upright wrestle)',floored:'liegt am Boden (umgeworfen)',clinch:'ringt aufgerichtet (Bär gegen Bär)',...Object.fromEntries(K.ATTACKS.map(a=>[a[0],a[2]+' ('+a[1]+')']))};
const bar=(v,rot)=>`<span class="bar${rot?' rot':''}"><i style="width:${Math.round(Math.max(0,Math.min(100,v)))}%"></i></span>`;
const BZ=window.Beasts;
function karte(a){
 if(a.bear){const BKk=window.BAER.K,D=a.bear,Br=window.BAER.breed(D.breed);return `<div class="karte"><b>${esc(a.g.name)}</b> · ${esc(Br?.name||'Bär')} · ${D.weight} kg · Seite ${a.team?'B':'A'}<br>`+// KA4c
  (a.g.dead?`<span class="tot">tot: ${esc(a.g.cause||'')}</span>`:a.fled?'<span class="tot">geflohen</span>':esc(MODE_DE[a.mode]||a.mode))+
  `<br>Gesundheit ${bar(BKk.health(a))} Blut ${bar(a.blood,1)} Mut ${bar(a.morale)} Kraft ${bar(a.energy)}<div class="teile">`+BKk.PARTS.map(p=>`<span>${BKk.PART_DE[p]} ${Math.round(a.tissue[p]/a.max[p]*100)} %</span>`).join('')+
  `</div><small>Treffer ${a.hits||0} · getötet ${a.kills||0} · umgeworfen ${a.floors||0} · Bisse im Ringen ${a.ringHits||0}</small></div>`;}
 if(a.dog){return `<div class="karte"><b>${esc(a.g.name)}</b> · ${esc(a.dog.breedName||'Hund')} · ${a.dog.weight} kg · Seite ${a.team?'B':'A'}<br>`+(a.g.dead?'<span class="tot">tot</span>':a.fled?'<span class="tot">geflohen</span>':a.submit?'<span class="tot">unterwirft sich</span>':`${a.mode==='grip'?'<span class="tot">hängt an '+esc(S.battle?.actors.find(x=>x.id===a.victim)?.g.name||'')+'</span> · ':''}Gesundheit ${bar(DOG.health(a))} Blut ${bar(a.blood,1)}`)+'</div>';}
 if(a.lion&&!a.katze){return `<div class="karte"><b>${esc(a.g.name)}</b> · Löwe aus 1.0 (alt) · Seite A<br>`+(a.g.dead?`<span class="tot">tot: ${esc(a.g.cause||'')}</span>`:`${esc(a.mode||'')} · Gesundheit ${bar(BZ?.health?.(a)??0)} Blut ${bar(a.blood??100,1)}`)+`<br><small>getötet ${a.kills||0}</small></div>`;}
 if(a.katze){const D=a.katze,Br=C.breed(D.breed);return `<div class="karte"><b>${esc(a.g.name)}</b> · ${esc(Br.name)} · ${D.weight} kg · Seite ${a.team?'B':'A'}${K.pride(a)?' · Rudel':''}<br>`+
  (a.g.dead?`<span class="tot">tot: ${esc(a.g.cause)}</span>`:a.fled?'<span class="tot">geflohen</span>':`${esc(MODE_DE[a.mode]||a.mode)}`+(K.fury(a)?' · <span class="tot">verwundet und wütend</span>':''))+
  `<br>Gesundheit ${bar(K.health(a))} Blut ${bar(a.blood,1)} Mut ${bar(a.morale)} Kraft ${bar(a.energy)}<div class="teile">`+K.PARTS.map(p=>`<span>${K.PART_DE[p]} ${Math.round(a.tissue[p]/a.max[p]*100)} %</span>`).join('')+
  `</div><small>Treffer ${a.hits} · getötet ${a.kills} · Ansprünge ${a.pounces} (gelandet ${a.landed}) · Würgebisse ${a.pins} (Nacken ${a.napes}) · Boxen ${a.boxes} · Festkrallen ${a.grabs} · Aufschlitzen ${a.rakes} ·${a.skullBites?' Schädelstiche '+a.skullBites+' ·':''} Wegzerren ${a.dragged} · Lauern ${a.lurks} · Scheinangriffe ${a.feints} · ausgewichen ${a.dodges} · zurückgeworfen ${a.recoils} · Gegenangriffe ${a.retorts} · Glieder abgerissen ${a.tears} · Gesichter abgezogen ${a.scalps} (Bisse ins Gesicht ${a.faces})`+(a.wrestles||a.downs||a.cpins||a.kicks||a.escapes?` · gerungen ${a.wrestles} · umgeworfen ${a.downs} · Katzen niedergehalten ${a.cpins} · Tritte von unten ${a.kicks} · losgerissen ${a.escapes}`:'')+(a.swats||a.whirls||a.dogDowns||K.hangers(a).length?` · Hunde: hängen jetzt ${K.hangers(a).length}, weggeschlagen ${a.swats}, herumgewirbelt ${a.whirls} (abgeschleudert ${a.shaken}), von der Meute umgerissen ${a.dogDowns}`:'')+(a.brings||a.bleaps||a.bdodges||a.bthrown?` · Bär: gerungen ${a.brings}, angesprungen ${a.bleaps} (umgeworfen ${a.bfloors}), ausgewichen ${a.bdodges}, vom Bären geworfen ${a.bthrown}`:'')+(a.flanks||a.guards||a.joins?` · Rudel: außen herum ${a.flanks}, Helfer abgewehrt ${a.guards}, an den Beinen mitgepackt ${a.joins}`:'')+(K.lame(a)>0?` · lahmt ${Math.round(K.lame(a)*100)} %`:'')+`</small></div>`;}
 const g=a.g,weg=Object.entries(g.body).filter(([,p])=>p.missing).map(([id])=>M.partName?M.partName(id):id);
 return `<div class="karte"><b>${esc(g.name)}</b> · Mensch · Seite B<br>`+(g.dead?`<span class="tot">tot: ${esc(g.cause||'')}</span>`:a.pinnedBy?'<span class="tot">liegt unter der Katze</span>':a.down?'<span class="tot">am Boden</span>':`Gesundheit ${bar(M.health(g))} Blut ${bar(g.blood??100,1)}`)+
  (weg.length?`<br><small>fehlt: ${esc(weg.join(', '))}</small>`:'')+(g.flayed?'<br><small class="tot">Gesicht abgezogen</small>':'')+'</div>';}
function tick(){const r=run;if(!r||S.battle!==r.b)return;const b=r.b;
 let h=`<div class="karte">Zeit <b>${nf(b.time-b.startTime)} s</b> · Zeichenzeit je Katze <b>${nf(K.drawMs||0,2)} ms</b><br>`+(b.ende?`<b>${b.ende.winner<0?(b.ende.timeout?'Zeit abgelaufen':'Niemand steht mehr'):'Seite '+(b.ende.winner?'B':'A')+' gewinnt'}</b>`:'Kampf läuft')+'</div>';
 for(const a of b.actors)h+=karte(a);$('hud').innerHTML=h;
 if(b.log.length!==logLen||b.log[0]!==r.top){logLen=b.log.length;r.top=b.log[0];$('log').innerHTML=b.log.slice(0,40).map(l=>`<div><span>${l.time} s</span> ${esc(l.text)}</div>`).join('');}
 if(tab==='attacken'){const a=ersteKatze(),pu=b.actors.find(x=>!x.katze&&!x.dog);if(a){const m=a.mark,s=a.P.sz*K.SCALE,cm=px=>nf(px/s*2.2,0),h=pu?K.helm(pu):null,HELM={open:'offen (Leder oder Schienen): halbiert die Chance',closed:'geschlossen (Metall): verhindert es'},LL=K.lastLanding;
   const tr=pu?K.limbsFor(a,pu,'pin'):[],tp=pu&&tr.length?K.tearChance(a,pu,tr[0])*100:0,sk=pu?K.skalpChance(a,pu)*100:0;
   $('messung').innerHTML=`Reichweite nach vorn <b>${nf(K.reach(a),0)}</b> Bildpunkte (${cm(K.reach(a))} cm), seitlich ±22. Ansprung von <b>${nf(K.leapMin(a),0)}</b> bis <b>${nf(K.leapMax(a),0)}</b> Bildpunkte (${cm(K.leapMin(a))} bis ${cm(K.leapMax(a))} cm).`+
    (m?` Letzter Treffer (${esc(MODE_DE[m.kind]||m.kind)}): Abstand von ${['swipe','box','grab'].includes(m.kind)?'Krallen':'Maul'} zur Trefferstelle <b>${nf(m.d,1)}</b> Einheiten (${nf(m.d*2.2,0)} cm).`:' Noch kein Treffer gemessen.')+
    (LL&&b.time-LL.t<30?` Letzte Landung: <b>${nf(LL.gap,0)}</b> Bildpunkte neben dem Ziel (trifft unter 34).`:'')+
    `<br>Helm der Übungsfigur: ${h?HELM[h.art]:'keiner'}. Gesicht abziehen von selbst: ${a.P.skulls<4?'nie (erst Löwen und Großkatzen ab ☠4)':sk>0?nf(sk,1)+' % je Biss ins Gesicht':'nie'}. Abreißen von selbst: ${tp>0?nf(tp,2)+' % je Schnapper (alle 0,5 s am Gehaltenen)':'nie (diese Klasse oder nichts mehr abzureißen)'}. Die Knöpfe erzwingen beides immer.`;}}
 if(tab==='wunden'){const a=ersteKatze();if(a)$('wText').innerHTML=a.g.dead?`<b>Tot:</b> ${esc(a.g.cause)}. „Alle Wunden heilen“ stellt eine neue Katze auf.`:`Wunden an der Katze: <b>${a.wounds.length}</b> (höchstens 20) · Gesundheit ${nf(K.health(a),0)} % · Blut ${nf(a.blood,0)} % · Mut ${nf(a.morale,0)} % · lahmt ${nf(K.lame(a)*100,0)} %. Kopf, Hals oder Brust auf 0 % töten die Katze.`;}
 if(b.ende&&!r.end)r.end=performance.now();
 if(r.end&&performance.now()-r.end>3500&&$('loop').checked)build();}
setInterval(tick,150);

// Kamera: auf die Mitte aller Lebenden (folgt weich)
const cam={x:520,y:390};M.battleCamera=b=>{if(!b?.katze||!run)return null;const z=tab==='wunden'?Math.max(2.6,+val('zoom')):+val('zoom');if(z<=1.01)return null;const L=tab==='wunden'?b.actors.filter(a=>a.katze):b.actors.filter(a=>!a.g.dead&&!a.fled);const P=L.length?L:b.actors;
 const tx=P.reduce((n,a)=>n+a.x,0)/P.length,ty=P.reduce((n,a)=>n+a.y,0)/P.length-30;cam.x+=(tx-cam.x)*.06;cam.y+=(ty-cam.y)*.06;return {zoom:z,x:cam.x,y:cam.y};};

// ---------- Viele Kämpfe ----------
$('serieGo').onclick=()=>{$('serie').textContent='Rechnet …';setTimeout(()=>{const alt=S.battle,p=alt?.paused;if(alt)alt.paused=true;let R;try{R=K.series(()=>spec(),30);}catch(e){$('serie').textContent='Fehler: '+e.message;return;}finally{S.battle=alt;if(alt)alt.paused=p;}
 $('serie').innerHTML=`Seite A (Katzen) gewinnt <b>${R.wins[0]}</b> · Seite B (${gegnerKatzen()?'Katzen':gegnerHunde()?'Hunde':gegnerBaeren()?'Bären':'Menschen'}) gewinnt <b>${R.wins[1]}</b> · ohne Sieger <b>${R.draw}</b> (von ${R.n})<br>mittlere Kampfdauer ${nf(R.time)} s · tote Katzen ${R.deadCats} · geflohene Katzen ${R.fled} · Ansprünge ${R.pounces} (gelandet ${R.landed}) · Haltebisse ${R.pins} (Nacken ${R.napes}) · Anschleichen ${R.stalks} · Scheinangriffe ${R.feints} · Boxen ${R.boxes} · Festkrallen ${R.grabs} · Aufschlitzen ${R.rakes} · Wegzerren ${R.dragged} · ausgewichen ${R.dodges} · zurückgeworfen ${R.recoils} · Gegenangriffe ${R.retorts}<br>Kämpfe mit Abriss <b>${R.fightsTear||0}</b> · Kämpfe mit abgezogenem Gesicht <b>${R.fightsScalp||0}</b> · tote Menschen ${R.deadHumans||0}<br>Katze gegen Katze: gerungen ${R.wrestles} · umgeworfen ${R.downs} · Katzen niedergehalten ${R.cpins} · losgerissen ${R.escapes} · Kämpfe, die mit Flucht enden ${R.fightsFled||0} · Rudel: außen herum ${R.flanks}, Helfer abgewehrt ${R.guards}, mitgepackt ${R.joins}<br>Katze gegen Hund: tote Hunde ${R.deadDogs||0} · weggeschlagen ${R.swats} · herumgewirbelt ${R.whirls} (abgeschleudert ${R.shaken}) · von der Meute umgerissen ${R.dogDowns}<br>Katze gegen Bär: tote Bären ${R.deadBears||0} · geflohene Bären ${R.fledBears||0} · aufgerichtet gerungen ${R.brings} · angesprungen ${R.bleaps} (Bär umgeworfen ${R.bfloors}) · ausgewichen ${R.bdodges} · vom Bären geworfen ${R.bthrown}<br>Rechenzeit ${nf(R.ms/R.n,0)} ms je Kampf`;},30);};
// „alt neben neu“ in Zahlen: dieselbe Aufstellung mit der gewählten Katze und mit dem Löwen aus 1.0
$('vergleichGo').onclick=()=>{if(gegnerKatzen()||gegnerHunde()||gegnerBaeren()){$('serie').textContent='Der Vergleich mit dem Löwen aus 1.0 geht nur gegen Menschen (Gegner: Menschen wählen).';return;}$('serie').textContent='Rechnet …';setTimeout(()=>{const alt=S.battle,p=alt?.paused;if(alt)alt.paused=true;let N,A;try{N=K.series(()=>spec(false),30);A=K.series(()=>spec(true),30);}catch(e){$('serie').textContent='Fehler: '+e.message;return;}finally{S.battle=alt;if(alt)alt.paused=p;}
 const z=(R,cat)=>`<td>${R.wins[0]}</td><td>${R.wins[1]}</td><td>${R.draw}</td><td>${nf(R.time)} s</td><td>${R.deadHumans||0}</td><td>${cat?R.deadCats:R.deadLions||0}</td><td>${R.fightsTear||0}</td><td>${nf(R.ms/R.n,0)} ms</td>`;
 $('serie').innerHTML=`<table style="border-collapse:collapse"><tr><th></th><th>Katze siegt</th><th>Menschen siegen</th><th>ohne Sieger</th><th>Dauer</th><th>tote Menschen</th><th>tote Katzen</th><th>Kämpfe mit Abriss</th><th>Rechenzeit</th></tr><tr><td>neu: ${esc(C.breed(val('sorteA')).name)}</td>${z(N,1)}</tr><tr><td>alt: Löwe aus 1.0</td>${z(A,0)}</tr></table><small>je ${N.n} Kämpfe gegen dieselbe Seite B, jedes Mal frisch gewürfelt</small>`;},30);};
// ---------- Nahaufnahmen (KA5a): Katze verletzt Mensch, aus dist/tier-shots.js mit Katze (dist/katze-shots.js, Kopf und Pranke dist/katze-nahkopf.js) ----------
const TS=window.TIER_SHOTS,shotCv=$('shotCanvas'),NAH_MIN={claw:35,bite:25,pin:20,legclaw:30,combo:30,rake:20,grip:15,napehold:15,choke:15,sabre:15};S.options.closeups='off';// die 1.0-Nahaufnahmen bleiben hier aus (wie vor KA5a)
const LIMB_DE={lh:'linke Hand',rh:'rechte Hand',lfa:'linker Unterarm',rfa:'rechter Unterarm',lua:'linker Arm',rua:'rechter Arm',lf:'linker Fuß',rf:'rechter Fuß',lsh:'linker Unterschenkel',rsh:'rechter Unterschenkel',lt:'linkes Bein',rt:'rechtes Bein'},
 BSTELLE_DE={head:'Kopf',neck:'Kehle',ls:'linke Schulter',rs:'rechte Schulter',chest:'Brust',belly:'Bauch',lua:'linker Oberarm',rua:'rechter Oberarm',lfa:'linker Unterarm',rfa:'rechter Unterarm',lh:'linke Hand',rh:'rechte Hand',lt:'linker Oberschenkel',rt:'rechter Oberschenkel',lsh:'linke Wade',rsh:'rechte Wade',lf:'linker Fuß',rf:'rechter Fuß'},
 ART_DE={claw:'Prankenhieb',bite:'Biss',pin:'Biss am Liegenden',nape:'Nackenbiss',tear:'Abriss',flay:'Gesicht abziehen',grip:'Festkrallen',rake:'Aufschlitzen mit den Hinterläufen',sabre:'Säbelzahnstich',legclaw:'Prankenhieb ans Bein',combo:'Prankenfolge links-rechts',napehold:'Nackenbiss (ohne Tod)',choke:'Würgebiss bis zum Ersticken'};
let nahInfo='',nahForce=false,seenB=null;const seen=new Set();
const isHuman=a=>a&&!a.katze&&!a.dog&&!a.bear;
if(TS&&TS.cat){
 for(const id of TS.LIMBS)$('nahGlied').insertAdjacentHTML('beforeend',`<option value="${id}"${id==='rfa'?' selected':''}>${LIMB_DE[id]}</option>`);
 for(const [id,de] of Object.entries(BSTELLE_DE))$('nahBiss').insertAdjacentHTML('beforeend',`<option value="${id}"${id==='rs'?' selected':''}>${de}</option>`);
 const feld=()=>{const k=val('nahArt');for(const e of document.querySelectorAll('[data-nahfeld]'))e.hidden=!(e.dataset.nahfeld===(k==='claw'?'claw':k==='tear'?'tear':['bite','bitegrab','pin'].includes(k)?'bite':k==='legclaw'?'bein':''));};$('nahArt').addEventListener('input',feld);feld();
 // Der Kampfkern ruft K.shot im Bild des Geschehens (nur im sichtbaren Kampf, nie in gerechneten Serien). Schwere Treffer, je Art und Stelle einmal je Opfer,
 // tödliche, Abriss, Gesicht abziehen und Nackenbiss immer; läuft schon eine Nahaufnahme, entfällt die neue (Abriss und Gesicht abziehen warten in der Reihe).
 K.shot=(kind,b,V,limb,o={})=>{if(!TS.ready()||TS.catOff||!run||S.battle!==run.b||!isHuman(V)||!V.g)return false;if(seenB!==run.b){seenB=run.b;seen.clear();}
  const zone=TS.CAT_OWN?.includes(kind)?(kind==='legclaw'?limb:''):kind==='claw'?TS.zoneOf(limb,o.back):kind==='bite'||kind==='pin'?TS.biteZone(limb):limb,key=(V.id??V.g.name)+'|'+kind+(o.drag?'drag':'')+'|'+zone,always=kind==='tear'||kind==='flay'||kind==='nape';
  if(!nahForce&&!o.kill&&!always&&(TS.active||(o.drag?false:(o.dmg||0)<(NAH_MIN[kind]||20))||seen.has(key)))return false;nahForce=false;seen.add(key);
  TS.play({kind,limb:kind==='flay'?'bite':limb,victim:V,beast:TS.cat(b),toss:false,...o});
  nahInfo=(o.drag?'Wegzerren':kind==='pin'&&limb==='neck'?'Würgebiss in die Kehle':ART_DE[kind])+(kind==='tear'?': '+LIMB_DE[limb]:kind==='claw'?': '+(o.back?'Rücken':BSTELLE_DE[limb]||limb):kind==='bite'||kind==='pin'&&limb!=='neck'?': '+(BSTELLE_DE[limb]||limb):'')+(o.dmg?', '+nf(o.dmg,0)+' Schaden':'')+(o.kill?', tödlich':'')+' · im Bild des Treffers';return true;};
 // KA6: Katze wird verletzt (Mensch verletzt Katze 'catHurt'); b ist die Katze, V der Gladiator. Nur schwere Treffer (ab NAH_MIN_WUNDE Gewebepunkten),
 // je Waffenart und Stelle einmal je Katze, tödliche immer; läuft schon eine Nahaufnahme, entfällt die neue.
 const NAH_MIN_WUNDE=2.2,WAFFE_DE={sword:'Schwert',dagger:'Dolch',spear:'Speer',trident:'Dreizack',axe:'Axt',halberd:'Hellebarde',blunt:'Keule/Hammer',fist:'Faust',arrow:'Pfeil',bolt:'Armbrustbolzen',javelin:'Wurfspeer',throwaxe:'Wurfaxt'},
  WAFFE_ID={sword:'gladius',dagger:'dagger',spear:'spear',trident:'trident',axe:'axe',halberd:'halberd',blunt:'mace',fist:'fist',arrow:'bow',bolt:'crossbow',javelin:'javelin',throwaxe:'throwaxe'},
  KTEIL_DE={kopf:'Kopf',hals:'Hals',brust:'Brust',bauch:'Flanke',vl:'Vorderpranke',hl:'Hinterlauf',schwanz:'Schwanz (nur Nahaufnahme)'};
 $('nahMinWunde').textContent=NAH_MIN_WUNDE;
 for(const [id,de] of Object.entries(WAFFE_DE))$('nahWaffe').insertAdjacentHTML('beforeend',`<option value="${id}">${de}</option>`);
 for(const [id,de] of Object.entries(KTEIL_DE))$('nahTeil').insertAdjacentHTML('beforeend',`<option value="${id}"${id==='bauch'?' selected':''}>${de}</option>`);
 const shot5=K.shot;
 // KA6b: Tier gegen Katze (b = die Katze, V = Hund, andere Katze oder Bär): Hund weggeschlagen das erste Mal je Paar, sonst ab FANG_MIN Gewebepunkten (gemessen:
 // Hundebiss meist 1,0–1,5, Katze 0,6–2, Bärenbiss 0,5–1,5) je Art und
 // Stelle einmal je Paar, tödlich immer
 const FANG_MIN={hang:1.3,clinch:1.6,rake:1.6,bear:1.2},FANG_DE={hang:'Hund hängt an der Katze',swat:'Hund weggeschlagen',clinch:'Katze beißt Katze',rake:'Prankenfolge (Katze gegen Katze)',bear:'Bär beißt Katze'};
 const fang6=(b,V,limb,o)=>{if(!TS.ready()||!run||S.battle!==run.b||!b?.katze||!V||isHuman(V))return false;const key=(b.id??b.g.name)+'|fang|'+(V.id??V.g?.name)+'|'+o.how+(o.how==='swat'?'':'|'+limb);if(seenB!==run.b){seenB=run.b;seen.clear();}
  if(!nahForce&&!o.kill&&(TS.active||(o.how!=='swat'&&(o.dmg||0)<(FANG_MIN[o.how]||1.5))||seen.has(key)))return false;nahForce=false;seen.add(key);
  TS.play({kind:'catFang',victim:b,attacker:V,part:limb,...o});nahInfo='Tier gegen Katze: '+FANG_DE[o.how]+', '+(KTEIL_DE[limb]||limb)+(o.dmg?', '+nf(o.dmg,1)+' Gewebepunkte':'')+(o.kill?', tödlich':'')+' · im Bild des Treffers';return true;};
 // KA3g2: Nahaufnahme „Drag“ beim Rückwärtszerren (katze-beinzug.js ruft sie zu Beginn des Zugs), läuft gleichzeitig mit der Arena; nicht, wenn schon eine Nahaufnahme läuft
 const drag2=(b,V,limb)=>{if(!TS.ready()||TS.catDragOff||!run||S.battle!==run.b||!b?.katze||!isHuman(V)||TS.active)return false;TS.play({kind:'catDrag',cat:b,victim:V,part:limb});
  nahInfo='Rückwärtszerren (Drag): '+(BSTELLE_DE[limb]||limb)+' · gleichzeitig mit der Arena (der Kampf läuft weiter)';return true;};
 // KA6d: Tod der Katze (katze-tod.js ruft K.shot('catDeath') im Bild des Todes, nur im sichtbaren Kampf); wartet hinter einer laufenden Nahaufnahme
 const tod6=(b,V,o)=>{if(!TS.ready()||TS.catDeathOff||!run||S.battle!==run.b||!b?.katze)return false;TS.play({kind:'catDeath',cat:b,attacker:V,who:o.who,cause:o.cause});nahInfo='Tod der Katze: '+(o.cause||'')+(V?.g?' (durch '+V.g.name+')':'')+' · im Bild des Todes';return true;};
 K.shot=(kind,b,V,limb,o={})=>{if(kind==='catDeath')return tod6(b,V,o);if(kind==='catDrag')return drag2(b,V,limb);if(kind==='catFang')return fang6(b,V,limb,o);if(kind!=='catHurt')return shot5(kind,b,V,limb,o);if(!TS.ready()||!run||S.battle!==run.b||!b?.katze||!isHuman(V))return false;
  const key=(b.id??b.g.name)+'|hurt|'+o.cls+'|'+limb;if(seenB!==run.b){seenB=run.b;seen.clear();}
  if(!nahForce&&!o.kill&&(TS.active||(o.dmg||0)<NAH_MIN_WUNDE||seen.has(key)))return false;nahForce=false;seen.add(key);
  TS.play({kind:'catHurt',victim:b,attacker:V,part:limb,...o});nahInfo='Mensch verletzt Katze: '+(WAFFE_DE[o.cls]||o.cls)+', '+(KTEIL_DE[limb]||limb)+', '+nf(o.dmg||0,1)+' Gewebepunkte'+(o.kill?', tödlich':'')+' · im Bild des Treffers';return true;};
 // Vorschau (nur Nahaufnahme) bzw. echter Treffer im Kampf
 function vorschau6(k,o={}){const b=S.battle,a=b?.actors.find(x=>x.katze&&x.team===0),pu=b?.actors.find(isHuman);if(!a||!pu)return null;const tod=o.tod??$('nahTod').checked;
  if(k==='catHurt'){const part=o.st||val('nahTeil'),cls=o.cls||val('nahWaffe'),item=cls==='fist'?null:M.makeItem('weapon',WAFFE_ID[cls],3,'metal');
   TS.play({kind:'catHurt',victim:a,attacker:pu,part,cls,wItem:item,dmg:tod?4:2.6,kill:tod,preview:true,proj:['arrow','bolt','javelin','throwaxe'].includes(cls)});return 'Mensch verletzt Katze: '+WAFFE_DE[cls]+', '+KTEIL_DE[part]+(tod?', tödlich':'');}
  if(k==='catFang'){const how=o.how||val('nahWie'),who=how==='hang'||how==='swat'?'dog':how==='bear'?'bear':'cat';let att=b.actors.find(x=>x!==a&&(who==='dog'?x.dog:who==='bear'?x.bear:x.katze));
   if(!att&&who==='bear'&&window.BAER)att={bear:BAER.create('brown',7),g:{name:'Bruno'}};if(!att&&who==='cat')att={katze:C.create(a.katze.breed,11),g:{name:'Rival'}};
   TS.play({kind:'catFang',victim:a,attacker:att||null,who,how,part:o.st||undefined,dmg:tod?4:2.6,kill:tod,preview:true});return 'Tier gegen Katze: '+FANG_DE[how]+(tod?', tödlich':'');}
  return null;}
 document.addEventListener('click',ev=>{const k=ev.target.closest('[data-nah6]')?.dataset.nah6;if(!k)return;alle=null;build();const b=S.battle,a=b.actors.find(x=>x.katze&&x.team===0),pu=b.actors.find(isHuman);if(!a||!pu)return;TS.prewarmCat(a);
  if(k==='catHurt'&&$('nahKampf').checked&&val('nahTeil')!=='schwanz'){K.OPT.nah=1;$('nah').checked=true;const ef=M.effective(pu),w=ef.w||{},proj=!!w.ranged||['bow','crossbow'].includes(w.id);
   if(!TS.catHurtClass(w.id||'fist',proj)){nahInfo='Das Netz zeigt keine Nahaufnahme (die Katze zerreißt es).';return;}
   nahForce=true;K.forceHurt={part:val('nahTeil')};M.rexReceive(pu,a,proj,{...ef,range:9999});nahInfo=nahForce?'Kein Treffer (die Katze ist schon tot).':nahInfo;nahForce=false;return;}
  nahInfo=(vorschau6(k)||'')+' (nur Nahaufnahme)';});
 window.KATZE_NAH6={vorschau6,NAH_MIN_WUNDE,FANG_MIN};
 shotCv.onclick=()=>TS.skip();$('nahStop').onclick=()=>{TS.skip();alle=null;};
 $('nah').checked=!!K.OPT.nah;$('nah').addEventListener('change',()=>{K.OPT.nah=$('nah').checked?1:0;});
 const ANGRIFF={claw:'swipe',bite:'bite',bitegrab:'grab',pin:'pin',throat:'pin',nape:'nape',drag:'drag',tear:'tear',flay:'scalp',grip:'grab',rake:'rake',sabre:'pin',legclaw:'swipe',combo:'flurry',napehold:'nape',choke:'pin'};
 // Eine Nahaufnahme ohne Kampf (preview) mit der ersten Katze der Seite A und der Übungsfigur
 function vorschau(k,o={}){const b=S.battle,a=b?.actors.find(x=>x.katze&&x.team===0),pu=b?.actors.find(isHuman);if(!a||!pu)return null;const tod=o.tod??$('nahTod').checked,beast=TS.cat(a);
  const P={preview:true,victim:pu,beast,kill:tod,armored:false,toss:false};
  if(k==='claw'){const st=o.st||val('nahStelle'),back=st==='back';TS.play({...P,kind:'claw',limb:back?'chest':st,back});return 'Prankenhieb: '+(back?'Rücken':BSTELLE_DE[st]);}
  if(k==='bite'||k==='bitegrab'){const st=o.st||val('nahBiss');TS.play({...P,kind:'bite',limb:st,held:k==='bitegrab'});return (k==='bitegrab'?'Biss, gepackt: ':'Biss: ')+BSTELLE_DE[st];}
  if(k==='pin'){const st=o.st||val('nahBiss');TS.play({...P,kind:'pin',limb:st});return 'Biss am Liegenden: '+BSTELLE_DE[st];}
  if(k==='throat'){TS.play({...P,kind:'pin',limb:'neck'});return 'Würgebiss in die Kehle';}
  if(k==='nape'){TS.play({...P,kind:'nape',limb:'neck',kill:true});return 'Nackenbiss (tödlich)';}
  if(k==='drag'){TS.play({...P,kind:'pin',limb:'neck',drag:true,kill:false});return 'Wegzerren';}
  if(k==='tear'){const l=o.st||val('nahGlied');TS.play({...P,kind:'tear',limb:l,kill:false});return 'Abriss: '+LIMB_DE[l];}
  if(k==='flay'){TS.play({...P,kind:'flay',limb:'bite',kill:false});return 'Gesicht abziehen';}
  if(TS.CAT_OWN?.includes(k)){const st=k==='legclaw'?(o.st||val('nahBein')):k==='combo'?'chest':'';TS.play({...P,kind:k,limb:st||undefined,kill:k==='napehold'?false:tod});return ART_DE[k]+(k==='legclaw'?': '+BSTELLE_DE[st]:'')+(tod&&k!=='napehold'?', tödlich':'');}// KA5b: eigene Katzenbilder
  return null;}
 $('nahGo').onclick=()=>{const k=val('nahArt');alle=null;build();const b=S.battle,a=b.actors.find(x=>x.katze&&x.team===0),pu=b.actors.find(isHuman);if(!a||!pu)return;TS.prewarmCat(a);
  if($('nahKampf').checked){K.OPT.nah=1;$("nah").checked=true;{let n=0;while(n++<240&&!(b.time>.5&&(a.fig.v||0)<1&&a.mode==="approach"))K.fixed(1/60);}/* erst an ihren Platz vor der Übungsfigur (sonst geht der Auftrag im Laufen verloren) */K.force=ANGRIFF[k];nahForce=true;a.cool=0;nahInfo='Die Katze geht zum Gegner und greift an …'+(k==='bitegrab'?' (Festkrallen: der Biss kommt nach dem Heranziehen)':k==='legclaw'?' (die Katze wählt die Stelle selbst; das Bild kommt, wenn sie ein Bein trifft)':k==='sabre'?' (Säbelzahnstich nur bei Säbelzahnkatzen, Bauart I; sonst Würgebiss)':k==='choke'?' (Würgebiss bis zum Ersticken: das Bild kommt beim tödlichen Biss)':'');return;}
  nahInfo=(vorschau(k)||'')+' (nur Nahaufnahme)';};
 // Galerie: alle Bilder nacheinander (nur Nahaufnahme), Stellen wechselnd
 let alle=null;const LISTE=[['claw',{st:'head'}],['claw',{st:'chest'}],['claw',{st:'back'}],['claw',{st:'rua'}],['bite',{st:'rs'}],['bite',{st:'lfa'}],['bite',{st:'rt'}],['bitegrab',{st:'head'}],['pin',{st:'belly'}],['throat',{}],['nape',{}],['drag',{}],['tear',{st:'rfa'}],['tear',{st:'lsh'}],['flay',{}],['grip',{}],['rake',{}],['sabre',{}],['legclaw',{st:'lt'}],['legclaw',{st:'rsh'}],['combo',{}],['napehold',{}],['choke',{tod:true}],
  ['catHurt',{cls:'sword',st:'bauch'}],['catHurt',{cls:'sword',st:'hals'}],['catHurt',{cls:'dagger',st:'brust'}],['catHurt',{cls:'spear',st:'bauch'}],['catHurt',{cls:'trident',st:'hl'}],['catHurt',{cls:'axe',st:'brust'}],['catHurt',{cls:'halberd',st:'bauch'}],
  ['catHurt',{cls:'blunt',st:'kopf'}],['catHurt',{cls:'fist',st:'kopf'}],['catHurt',{cls:'arrow',st:'bauch'}],['catHurt',{cls:'bolt',st:'brust'}],['catHurt',{cls:'javelin',st:'bauch'}],['catHurt',{cls:'throwaxe',st:'vl'}],['catHurt',{cls:'sword',st:'schwanz'}],
  ['catFang',{how:'hang'}],['catFang',{how:'swat'}],['catFang',{how:'clinch'}],['catFang',{how:'rake'}],['catFang',{how:'bear'}],['catIntro',{}],['catDeath',{wer:'man'}]];
 $('nahAlle').onclick=()=>{build();alle=0;};
 // ein Bild der Galerie zeigen (auch für den Test der Galerie, KA6d: window.KATZE_NAH6.galerie)
 const galerieBild=(k,o)=>k==='catIntro'?vorIntro():k==='catDeath'?vorTod(o.wer):k==='catHurt'||k==='catFang'?window.KATZE_NAH6?.vorschau6(k,{tod:false,...o}):vorschau(k,{tod:false,...o});
 window.KATZE_NAH6.galerie={LISTE,zeige:galerieBild};
 // KA6c: Vorstellung. Knopf im Reiter Nahaufnahmen: mit „im Kampf“ beginnt der Kampf neu und jede Katze stellt sich vor, sonst nur die Nahaufnahme der ersten Katze
 function vorIntro(){const a=ersteKatze();if(!a||!TS.CAT_INTRO_LEN)return null;TS.play({kind:'catIntro',cat:a,preview:true});return 'Vorstellung: '+(a.katze.breedName||a.katze.breed);}
 if($('nahIntro'))$('nahIntro').onclick=()=>{alle=null;TS.skip();if($('nahKampf').checked){K.OPT.nah=1;$('nah').checked=true;build();intro(S.battle,true);nahInfo='Vorstellung zu Kampfbeginn (danach läuft der Kampf)';}else{build();nahInfo=(vorIntro()||'')+' (nur Nahaufnahme)';}};
 // KA6d: Knopf „Tod der Katze“: mit „im Kampf“ verblutet die erste Katze in der Arena (Töter ist ihr letzter Angreifer), sonst nur die Nahaufnahme mit dem gewählten Töter
 function vorTod(w=val('todWer')){const a=ersteKatze();if(!a)return null;const pu=S.battle.actors.find(isHuman),att=w==='none'?null:w==='dog'?{dog:true,g:{name:'Brutus'}}:w==='cat'?{katze:C.create(a.katze.breed,11),g:{name:'The rival'}}:w==='bear'?{bear:true,g:{name:'Bruno'}}:{g:{name:pu?.g?.name||'Marcus'}};
  TS.play({kind:'catDeath',cat:a,attacker:att,who:w,cause:w==='none'?'Bled out':{man:'Heart found',dog:'Throat torn open',cat:'Throat opened',bear:'Neck crushed'}[w],preview:true});return 'Tod der Katze ('+({man:'Mensch',dog:'Hund',cat:'andere Katze',bear:'Bär',none:'verblutet'}[w])+')';}
 if($('nahTodKatze'))$('nahTodKatze').onclick=()=>{alle=null;TS.skip();if($('nahKampf').checked){K.OPT.nah=1;$('nah').checked=true;build();const a=ersteKatze(),V=S.battle.actors.find(x=>x.team!==a?.team);if(a){if(V)a.lastAttacker=V.id;a.blood=1;S.battle.paused=false;}nahInfo='Im Kampf: die Katze verblutet …';return;}
  build();nahInfo=(vorTod()||'')+' (nur Nahaufnahme)';};
 // KA3g2: Knopf „Drag“: Kampf neu, die Katze geht an ihren Platz und beißt ins Bein; die Nahaufnahme beginnt mit dem Zug von selbst
 if($('nahDrag'))$('nahDrag').onclick=()=>{alle=null;TS.skip();K.OPT.nah=1;$('nah').checked=true;build();const b=S.battle,a=b.actors.find(x=>x.katze&&x.team===0);if(!a)return;{let n=0;while(n++<240&&!(b.time>.5&&(a.fig.v||0)<1&&a.mode==='approach'))K.fixed(1/60);}K.force='legdrag';a.cool=0;
  nahInfo='Die Katze beißt ins Bein …'+(TS.catDragOff?' (Nahaufnahme „Drag“ ist über ?katzeDrag=0 aus)':'');};
 // KA3g3: Abwehr am Boden (Arme vor dem Gesicht, Tritt nach dem Tier) läuft wie Drag gleichzeitig mit der Arena, einmal je Liegen (das zählt katze-boden.js)
 {const ks=K.shot;K.shot=(kind,b,V,limb,o={})=>{if(kind!=='catBoden'){// jede andere Nahaufnahme geht vor: läuft nur „Am Boden“, zählt das nicht als laufende Nahaufnahme (sie macht dann Platz, katze-shots.js)
   const nurB=TS.active&&(!TS.cur||TS.cur.kind==='catBoden')&&TS.q.every(e=>e.kind==='catBoden');if(!nurB)return ks(kind,b,V,limb,o);TS.active=false;let r=false;try{r=ks(kind,b,V,limb,o);}finally{TS.active=true;}return r;}if(!TS.ready()||TS.catBodenOff||!run||S.battle!==run.b||!b?.katze||!isHuman(V))return false;if(TS.active){if(!nahForce)return false;TS.skip();}nahForce=false;
  TS.play({kind:'catBoden',cat:b,victim:V,how:o.how});nahInfo='Am Boden: '+(o.how==='kick'?'Tritt nach dem Tier':'Arme vor dem Gesicht')+' · gleichzeitig mit der Arena (der Kampf läuft weiter)';return true;};}
 // Knöpfe „Am Boden“: Kampf neu, die Katze geht an ihren Platz, reißt die Übungsfigur um und hält sie nieder; die Übungsfigur schützt sich bzw. tritt
 document.addEventListener('click',ev=>{const k=ev.target.closest('[data-boden]')?.dataset.boden;if(!k)return;alle=null;TS.skip();K.OPT.nah=1;$('nah').checked=true;K.OPT.boden=1;if($('boden'))$('boden').checked=true;
  K.OPT.bodenOut=k==='kick'?'groundKick':'groundCover';if($('bodenOut'))$('bodenOut').value=K.OPT.bodenOut;build();const b=S.battle,a=b.actors.find(x=>x.katze&&x.team===0);if(!a)return;
  {let n=0;while(n++<240&&!(b.time>.5&&(a.fig.v||0)<1&&a.mode==='approach'))K.fixed(1/60);}
  if(k==='kick'){const pu=b.actors.find(isHuman);if(pu){pu.fallSide=-1;pu.a=a.x>pu.x?0:Math.PI;M.knockdown(pu,'Test',4);pu.fallSide=-1;pu.a=a.x>pu.x?0:Math.PI;}}// Tritt: er liegt schon auf dem Rücken, die Füße zur Katze; sie kommt über seine Beine an den Hals
  K.force='pin';nahForce=true;a.cool=0;b.paused=false;nahInfo=(k==='kick'?'Die Katze kommt über seine Beine …':'Die Katze reißt den Gegner um …')+(TS.catBodenOff?' (Nahaufnahme über ?katzeBodenNah=0 aus)':'');});
 if($('boden')){$('boden').checked=!!K.OPT.boden;$('boden').addEventListener('change',()=>{K.OPT.boden=$('boden').checked?1:0;});}
 if($('bodenOut'))$('bodenOut').addEventListener('change',()=>{K.OPT.bodenOut=$('bodenOut').value||null;});
 let last=0;const frame=now=>{requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||0);last=now;
  if(alle!=null&&!TS.cur&&!TS.q.length){if(alle>=LISTE.length)alle=null;else{const [k,o]=LISTE[alle++];build();nahInfo='Galerie '+alle+'/'+LISTE.length+': '+(galerieBild(k,o)||'');}}
  if(!TS.cur&&TS.q.length)TS.step(0);
  if(TS.cur){if(!S.battle?.paused)TS.step(dt*(+val('spd')||1));if(TS.cur){if(shotCv.hidden)shotCv.hidden=false;TS.paint(shotCv);}}
  if(!TS.cur&&!TS.q.length&&!shotCv.hidden)shotCv.hidden=true;};requestAnimationFrame(frame);
 setInterval(()=>{if(tab==='nah'||nahInfo)$('nahText').textContent=nahInfo;},250);
 // Augen alt neben neu (KA5c): Kopf der Sorte von Katze A groß, links altes starres Auge, rechts neues; Ablauf 6 s in Schleife
 if($('augenAlt'))$('augenAlt').onchange=()=>{if(window.KATZE_NAH)window.KATZE_NAH.eyesOld=$('augenAlt').checked;};
 const AUGEN={run:false},ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
 const augenPhase=t=>{const u=t%6;return u<2.6?{name:'lauern (fixiert, Blicksprünge)',strike:0,mouth:.05}:u<3.6?{name:'ansetzen (Pupillen eng, Lider schmal, Stirn zieht sich zusammen)',strike:ease((u-2.6)/.8),mouth:.1+.25*ease((u-2.6)/1)}
  :u<4.4?{name:'zuschlagen (Maul auf)',strike:1,mouth:.85}:{name:'nachlassen',strike:1-ease((u-4.4)/1.2),mouth:.85-.75*ease((u-4.4)/.8)}};
 const augenBild=(cv,t)=>{const N=window.KATZE_NAH;if(!N)return null;const D=C.create(val('sorteA'),7),L=N.look(D),g=cv.getContext('2d'),P=augenPhase(t),pc=7;g.imageSmoothingEnabled=false;g.fillStyle='#120c09';g.fillRect(0,0,cv.width,cv.height);
  const one=(x,old)=>{const o0=N.eyesOld;N.eyesOld=old;try{const H=N.head(L,pc,{mouth:P.mouth,lip:1,t,strike:P.strike},0);g.drawImage(H.cv,Math.round(x-H.ox),Math.round(170-H.oy));}finally{N.eyesOld=o0;}};
  one(cv.width*.27,true);one(cv.width*.75,false);g.fillStyle='#efe0b3';g.font="13px 'Courier Prime',monospace";g.fillText('alt',10,18);g.fillText('neu',cv.width/2+10,18);return P;};
 window.KATZE_AUGEN={bild:augenBild,phase:augenPhase};
 if($('augenGo'))$('augenGo').onclick=()=>{const cv=$('augenCv');cv.hidden=false;if(AUGEN.run)return;AUGEN.run=true;const t0=performance.now();
  const loop=()=>{if(!AUGEN.run)return;const P=augenBild(cv,(performance.now()-t0)/1000);if(P)$('augenText').textContent=P.name;requestAnimationFrame(loop);};loop();};
 if($('augenStop'))$('augenStop').onclick=()=>{AUGEN.run=false;};
 // Übersicht Kopf und Pranke aller Sorten (im gleichen Maßstab, Kopf auf Kopfgröße der Sorte bezogen)
 $('sheetGo').onclick=()=>{const N=window.KATZE_NAH;if(!N)return;const cv=$('sheet'),cols=6,cw=210,chh=170,B=C.BREEDS;cv.width=cols*cw;cv.height=Math.ceil(B.length/cols)*chh;cv.hidden=false;const g=cv.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#120c09';g.fillRect(0,0,cv.width,cv.height);
  B.forEach((br,i)=>{const D=C.create(br.id,7+i),L=N.look(D),x=(i%cols)*cw,y=Math.floor(i/cols)*chh,H=N.head(L,4.2,{mouth:.5,lip:1},0),pw=N.paw(L,D.weight,1.5,false,i);
   g.drawImage(H.cv,Math.round(x+70-H.ox),Math.round(y+62-H.oy));g.drawImage(pw.cv,Math.round(x+cw-pw.cv.width-4),Math.round(y+chh-pw.cv.height-22));
   g.fillStyle='#efe0b3';g.font="12px 'Courier Prime',monospace";g.fillText(br.name,x+6,y+chh-8);g.fillStyle='#8a7a5a';g.fillText(br.bauart,x+cw-14,y+14);});};
}
if(K.OPT.maehne===0)$('maehne').value='0';if(K.OPT.tear===0)$('tear').value='0';if(K.OPT.skalp===0)$('skalp').value='0';// Notausschalter aus der Adresse
sync();build();
window.KATZE_KAMPF_ED={build,spec,setTab,get tab(){return tab;}};
})();
