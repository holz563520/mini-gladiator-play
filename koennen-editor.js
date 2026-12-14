'use strict';
// =====================================================================================================
// WAS DIE DATEI TUT: KÖNNENSSTUFEN-EDITOR (koennen-editor.html, Schritte KS1 Hieb, KS2 Stich, KS3 Überkopfschlag, KS4 Wirbel, KS5 Blocken mit der Waffe, KS6 Blocken mit dem Schild, KS7 Ausweichen): echte Figuren (sim.js + arena.js über
// den Benchmark, isolierte Kopie, kein Speichern) mit eingeschaltetem koennen-stufen.js (M.skillMoves.active).
// Vergleich: 10 gesteuerte Figuren (a.puppet.hold) hauen im Gleichtakt, je eine Stufe; oder zwei Stufen groß.
// Echter Kampf: 1 gegen 1 mit der Spiel-KI, Stufe je Seite, Nahaufnahmen wie im Spiel, Gleichlauf-Prüfung.
// =====================================================================================================
(()=>{
const M=window.MG,S=M.s,KS=M.skillMoves,BC=M.blockContact,IS=M.injuryShots,$=id=>document.getElementById(id),cl=(x,a,b)=>Math.max(a,Math.min(b,x));
KS.active=true;M.benchmarkTimeLimit=1e9;
const MELEE_ALL=M.weaponDefs.filter(w=>!w.ammo&&w.id!=='net'),WD=Object.fromEntries(M.weaponDefs.map(w=>[w.id,w]));
// gewählte Bewegung (Hieb/Stich); beim Stich auch Speer und Dreizack
const mv=()=>$('move').value,MOV=()=>KS.MOVES[mv()],meleeFor=k=>MELEE_ALL.filter(w=>(KS.MOVES[k].spear||![1,5].includes(w.sprite))&&!(k==='shield'&&w.twoHand));
// Blocken mit Waffe (KS5) oder Schild (KS6): gleicher Ablauf im Editor, nur mit Schild
const isBlk=()=>mv()==='block'||mv()==='shield',isSh=()=>mv()==='shield';
let MELEE=meleeFor('slash');
// Bewegungs-Dateien (dist/koennen/*.js, KS.plug): tragen sich selbst in die Auswahl ein; PE() = Eintrag der gewählten Bewegung
const PE=()=>{const p=KS.plugins?.[mv()];return p?.editor?{...p.editor,id:p.id,name:p.name}:null;};
for(const p of Object.values(KS.plugins||{})){if(![...$('move').options].some(o=>o.value===p.id)){const o=document.createElement('option');o.value=p.id;o.textContent=p.editor?.label||p.name;$('move').appendChild(o);}}
// Testhilfe für den Bildbogen (tools/ks-bildbogen.cjs): feste Zeit im Takt (Sekunden ab Beginn des Ausholens)
window.KSE={at:null};
const T0={...M.T};
function strikePhase(t){t=cl(t,0,1);if(t<=0)return 0;if(t>=1)return 1;const u=t**1.7,v=(.93735*(1-t))**1.7;return u/(u+v);}
function unlock(){try{M.audioEngine?.start?.();}catch{}}addEventListener('pointerdown',unlock,{once:true});

// ---------------------------------------------------------------- Bedienung
const fill=(sel,list)=>{sel.innerHTML=list.map(x=>`<option value="${x.id}">${x.name}</option>`).join('');};
function fillMove(){const k=mv(),keep=$('w').value,keep1=$('w1').value;MELEE=meleeFor(k);fill($('w'),MELEE);fill($('w1'),MELEE);
 $('w').value=MELEE.some(w=>w.id===keep)?keep:MELEE.some(w=>w.id==='gladius')?'gladius':MELEE[0].id;$('w1').value=MELEE.some(w=>w.id===keep1)?keep1:$('w').value;
 const d=$('dir').value,u=$('sub').value,M0=KS.MOVES[k];
 $('dir').innerHTML='<option value="cycle">wechselnd</option>'+M0.DIR.map((n,i)=>`<option value="${i}">${n}</option>`).join('');
 $('sub').innerHTML=`<option value="auto">gewürfelt je ${M0.name}</option>`+M0.SUB.map((n,i)=>`<option value="${i}">${n}</option>`).join('');
 $('dir').value=[...$('dir').options].some(o=>o.value===d)?d:'cycle';$('sub').value=[...$('sub').options].some(o=>o.value===u)?u:'auto';}
fillMove();$('move').addEventListener('change',()=>{fillMove();$('shL').style.display=isSh()?'':'none';restart();});$('sh').addEventListener('change',()=>restart());
const lvOpts='<option value="0">bisher (ohne Stufen)</option>'+[1,2,3,4,5,6,7,8,9,10].map(i=>`<option value="${i}">Stufe ${i} · ${KS.NAMES[i]}</option>`).join('');
$('lvA').innerHTML=lvOpts;$('lvB').innerHTML=lvOpts;$('lvA').value='1';$('lvB').value='10';
let mode='all',paused=false,freeze=false,clock=0,last=performance.now();
for(const [id,m] of [['mAll','all'],['mTwo','two'],['mFight','fight']])$(id).onclick=()=>{mode=m;restart();};
$('pause').onclick=()=>{paused=!paused;if(S.battle)S.battle.paused=paused&&mode==='fight';$('pause').textContent=paused?'▶ Weiter':'⏸ Pause';};
$('freeze').onchange=()=>{freeze=$('freeze').value!=='off';};
$('speed').onchange=()=>{S.options.speed=+$('speed').value;};
for(const id of ['w','lvA','lvB','foe'])$(id).addEventListener('change',()=>restart());
for(const id of ['w1','cuStage','onlySlash'])$(id).addEventListener('change',()=>{if(mode==='fight')restart();});
$('dev').onchange=()=>{KS.P.deviate=$('dev').checked?1:0;};
for(const id of ['fL','fR'])$(id).addEventListener('input',()=>{$(id+'v').textContent=$(id).value;const b=S.battle;if(mode==='fight'&&b){if(!$('fromStats').checked)for(const a of b.actors)a._ksLevel=+$(a.team?'fR':'fL').value;}});
$('again').onclick=()=>restart();
// ---------------------------------------------------------------- Probekampf: Soldaten mit eigenen Werten (Wunsch Thomas 14.12.2026)
// Je Seite eine Vorlage oder eigene Zahlen (0–100); gelten für alle Soldaten der Seite, nur in dieser isolierten Kopie.
// „Technik“ = alle Angriffe/Bewegungen (g.moves), „Waffe“ = alle Waffenbeherrschungen (g.mastery). Kampfregeln wie im Spiel.
const STATS=[['strength','Stärke'],['stamina','Ausdauer'],['agility','Gewandtheit'],['reflex','Reflexe'],['precision','Präzision'],['block','Blocken'],['balance','Gleichgewicht'],['toughness','Zähigkeit'],['experience','Erfahrung'],['moves','Technik'],['mastery','Waffe']];
const PRESETS=[['avg','Durchschnitt',50],['t1','Tölpel',8],['rek','Rekrut',25],['kae','Kämpfer',50],['vet','Veteran',75],['mei','Meister',95],['rnd','zufällig',null],['own','eigene',null]];
const VAL={L:{},R:{}},PRE={L:'avg',R:'avg'},WINS={L:0,R:0,draw:0};
function fillPreset(sd){const P=PRESETS.find(x=>x[0]===PRE[sd]);if(!P||P[0]==='own')return;for(const [k] of STATS)VAL[sd][k]=P[0]==='rnd'?Math.round(10+Math.random()*85):P[2];}
fillPreset('L');fillPreset('R');
function drawWerte(){const t=$('werte');const opt=sd=>`<select data-pre="${sd}">${PRESETS.map(([id,n])=>`<option value="${id}"${PRE[sd]===id?' selected':''}>${n}</option>`).join('')}</select>`;
 t.innerHTML=`<tr><th></th><th>links</th><th>rechts</th></tr><tr><td>Vorlage</td><td>${opt('L')}</td><td>${opt('R')}</td></tr>`+STATS.map(([k,n])=>`<tr><td>${n}</td>${['L','R'].map(sd=>`<td><input type="number" class="num" min="0" max="100" data-sd="${sd}" data-k="${k}" value="${VAL[sd][k]}"></td>`).join('')}</tr>`).join('');
 t.querySelectorAll('select').forEach(s=>s.onchange=()=>{PRE[s.dataset.pre]=s.value;fillPreset(s.dataset.pre);drawWerte();WINS.L=WINS.R=WINS.draw=0;if(mode==='fight')restart();});
 t.querySelectorAll('input').forEach(i=>i.onchange=()=>{VAL[i.dataset.sd][i.dataset.k]=cl(Math.round(+i.value||0),0,100);i.value=VAL[i.dataset.sd][i.dataset.k];PRE[i.dataset.sd]='own';drawWerte();WINS.L=WINS.R=WINS.draw=0;if(mode==='fight')restart();});}
drawWerte();
for(const id of ['nL','nR'])$(id).addEventListener('change',()=>{$(id).value=cl(Math.round(+$(id).value||1),1,5);WINS.L=WINS.R=WINS.draw=0;if(mode==='fight')restart();});
$('fromStats').addEventListener('change',()=>{const on=$('fromStats').checked;$('fL').disabled=$('fR').disabled=on;const b=S.battle;if(mode==='fight'&&b)for(const a of b.actors){if(on)delete a._ksLevel;else a._ksLevel=+$(a.team?'fR':'fL').value;}});
// Werte auf einen Soldaten legen und ihn neu aufstellen (Ausdauer, Tempo usw. werden beim Aufstellen aus den Werten berechnet)
function withStats(a,sd){const g=a.g,V=VAL[sd];for(const [k] of STATS){if(k==='moves'){for(const m of Object.keys(g.moves||{}))g.moves[m]=V.moves;}else if(k==='mastery'){for(const m of Object.keys(g.mastery||{}))g.mastery[m]=V.mastery;}else g.stats[k]=V[k];}
 const n=M.createCombatActor(g,a.team,a.team?foes.indexOf(a):figs.indexOf(a));n.id=a.id;n.cool=a.cool;return n;}

// ---------------------------------------------------------------- Nahaufnahmen wie im Spiel, auf eigener Fläche
const cuv=$('cuCv');let shotOn=false,shotT0=0,shotBT=0,lastImpact=null,lastOther=null,syncRows=0;
IS.config.host=()=>mode==='fight'?cuv:null;
IS.config.onShot=(on,o)=>{shotOn=on;$('cuWrap').style.display=on?'':'none';if(!on||!S.battle)return;
 shotT0=performance.now();shotBT=S.battle.time;const L=lastImpact;
 // spätere Aufnahme (Sturz, Tod, Blutverlust zeigt die verursachende Wunde noch einmal, injury-shots.js fresh:false): kein Trefferbild
 if(o&&o.fresh===false||o?.fall||['collapse','death'].includes(o?.kind)){log(`<span class="leise">Folgebild (Sturz/Tod zeigt die Ursache)</span> (${o?.injury||o?.kind||''}) · Kampfzeit ${shotBT.toFixed(2)} s`);return;}
 // jüngster Treffer auf dieses Opfer kam von einer anderen Bewegung (z. B. Abstechen am Boden): nicht diesem Schlag zuordnen
 const LO=lastOther;if(LO&&LO.v===o?.g&&(!L||L.v!==o?.g||LO.t>=L.t)){log(`<span class="leise">Nahaufnahme nach anderer Bewegung</span> (${LO.kind}, ${o?.injury||o?.kind||''}) · Kampfzeit ${shotBT.toFixed(2)} s`);return;}
 if(!L||L.v!==o?.g){log(`<span class="warn">Nahaufnahme ohne eigenen Hieb davor</span> (${o?.injury||o?.kind||'?'}) · Kampfzeit ${shotBT.toFixed(2)} s`);return;}
 if(L.used){log(`<span class="leise">Folgebild zum selben Treffer</span> (${o?.injury||o?.kind||''}) · Kampfzeit ${shotBT.toFixed(2)} s`);return;}L.used=true;
 const dt=shotBT-L.t,ph=L.phase,off=L.weight;
 setTimeout(()=>{const b=S.battle;const stood=b&&Math.abs(b.time-shotBT)<.02;
  log(`<b>${L.side}</b> ${L.lvTxt} · Treffer ${L.t.toFixed(2)} s · Nahaufnahme ${shotBT.toFixed(2)} s <span class="${Math.abs(dt)<.05?'ok':'bad'}">(Δ ${dt.toFixed(2)} s)</span> · Phase im Treffer ${Math.round(ph*100)} % · Abweichung von bisher <span class="${off<.02?'ok':'bad'}">${Math.round(off*100)} %</span> · Kampf steht im Treffer <span class="${stood?'ok':'bad'}">${stood?'ja':'nein'}</span> · ${o.kind==='through'?'Durchstich (danach Durchstoß wie bisher gezeichnet) · ':''}${o.injury||o.kind||''}`);},140);};
// Treffer in der Kampfrechnung: wer, wann, in welcher Phase der Hieb gezeichnet wird
const R=M.combatResponses,origImpact=R.impact;
R.impact=(a,b,d,p,w,part)=>{origImpact(a,b,d,p,w,part);const bt=S.battle;if(!bt||mode!=='fight'||!a)return;
 {const pe=PE();if(pe?.onImpact){try{pe.onImpact(a,b,{t:bt.time,log,part,p});}catch(e){console.error(e);}return;}}
 if(isBlk()||mv()==='dodge'?!KS.MOVES[a.swingKind]:a.swingKind!==mv()){lastOther={v:b?.g,t:bt.time,kind:a.swingKind||a.technique||'?'};return;}
 if(mv()==='dodge'&&b&&b.dodgeTimer>0){const bt0=bt.time,v=b;requestAnimationFrame(()=>requestAnimationFrame(()=>{const K=v._ksE;log(`<b>Treffer im Ausweichen ${v.team?'rechts':'links'}</b> ${K?.cur?KS.describe(K.cur)+' · '+KS.MOVES.dodge.DIR[K.cur.dir|0]:''} · Kampfzeit ${bt0.toFixed(2)} s · Bild ab dem Treffer wie bisher <span class="${K&&K.hit&&!K.st?'ok':'bad'}">${K&&K.hit&&!K.st?'ja':'nein'}</span>`);}));}
  const raw=a.swing>0?cl(1-a.swing/(a.swingMax||.3),0,1):.55,ph=strikePhase(raw),f=cl((Math.abs(ph-KS.P.contact)-KS.P.exact)/KS.P.fade,0,1),C=KS.current(a);
 lastImpact={v:b.g,t:bt.time,phase:ph,weight:f*f*(3-2*f),side:a.team?'rechts':'links',lvTxt:C?KS.describe(C):'bisher'};};
// Blocken (KS5) im echten Kampf: Bild im Kontakt muss das bisherige sein (Angriffswaffe endet genau an der Deckung)
if(BC){const prevEv=BC.onEvent;BC.onEvent=ev=>{try{prevEv?.(ev);}catch{}if(mode!=='fight'||!isBlk()||ev.kind!=='block')return;const d=ev.def,bt=S.battle?.time;
 setTimeout(()=>{const K=d._ksB,c=(K?.hist||[]).filter(h=>h.tc!=null&&Math.abs(h.tc-bt)<.02).pop(),C=K?.cur;
  if(!c||!C){log(`<span class="leise">Block ohne Kontaktbild mit Stufe (${ev.outcome==='bind'?'Kraftprobe':ev.outcome}, wie bisher gezeichnet)</span> · Kampfzeit ${bt.toFixed(2)} s`);return;}
  if(c.first>c.tc-.005){log(`<span class="leise">Block ohne Kontaktbild mit Stufe (Verteidiger war mitten im eigenen Schlag, Kontakt wie bisher gezeichnet)</span> · Kampfzeit ${bt.toFixed(2)} s`);return;}
  log(`<b>Block ${d.team?'rechts':'links'}</b> ${KS.describe(C)} · ${MOV().DIR[C.dir|0]} · ${ev.outcome}${ev.shield?' · '+ev.shield:''} · Kampfzeit ${bt.toFixed(2)} s · Kontaktbild ${(c.dT*1000).toFixed(0)} ms · Abweichung von bisher im Kontakt <span class="${c.dev<.05&&c.da<.01?'ok':'bad'}">${c.dev.toFixed(2)} px / ${c.da.toFixed(3)} rad</span>`);},160);};}
const logBox=$('log');function log(h){const d=document.createElement('div');d.className='row';d.innerHTML=h;logBox.prepend(d);syncRows++;while(logBox.children.length>16)logBox.lastChild.remove();}

// ---------------------------------------------------------------- Aufbau
let figs=[],foes=[];
function params(){Object.assign(M.T,T0);{const pe=PE();if(pe?.params){pe.params(M.T,{mode,only:$('onlySlash').checked});return;}}if(mode==='fight'&&$('onlySlash').checked){for(const k of ['wSlash','wThrust','wOverhead','wSpin'])M.T[k]=0;M.T[{thrust:'wThrust',overhead:'wOverhead',spin:'wSpin'}[mv()]||'wSlash']=3;if(mv()==='spin')M.T.lowEnergyTech=0;if(isBlk()){/* Blocken: alle Schläge, aber öfter geblockt (nur im Editor) */M.T.wSlash=2;M.T.wOverhead=1;M.T.wThrust=1;M.T.blockStat=T0.blockStat*4;M.T.blockParry=T0.blockParry*1.6;}if(mv()==='dodge'){/* Ausweichen: alle Schläge, aber öfter ausgewichen (nur im Editor) */M.T.wSlash=2;M.T.wOverhead=1;M.T.wThrust=1;M.T.dodgeRate=T0.dodgeRate*5;M.T.dodgeCD=T0.dodgeCD*.4;M.T.dodgeEnergyReq=5;M.T.blockRate=0;}/* Wirbel: auch erschöpft weiter wirbeln (sonst nur Hieb/Stich), nur im Editor */M.T.shieldChooseRange=0;M.T.wKickNear=0;M.T.kickChooseRange=0;M.T.sandRate=0;M.T.sandMelee=0;}}
function restart(){if(S.battle){try{M.endBenchmark(-1,'Test');}catch{}}KS.reset();params();clock=0;lastImpact=null;lastOther=null;$('cuWrap').style.display='none';
 for(const [id,m] of [['mAll','all'],['mTwo','two'],['mFight','fight']])$(id).classList.toggle('on',mode===m);
 $('pTwo').style.display=mode==='two'?'':'none';$('pFight').style.display=mode==='fight'?'':'none';
 $('modeNote').textContent=mode==='all'?`Oben Stufe 1–5, unten 6–10, alle gleiche Person, gleiche Waffe, gleicher Takt (${MOV().name}). Abweichungen zeigt die gelbe Zahl über dem Kopf.`:mode==='two'?`Zwei Stufen untereinander, gleiche Person, gleicher Takt. „bisher“ ist der ${MOV().name} ohne Könnensstufen.`:'Soldaten mit der Spiel-KI gegeneinander (Anzahl und Werte je Seite rechts einstellbar). Nahaufnahmen erscheinen wie im Spiel; unten steht für jede, ob sie im Gleichlauf mit dem Treffer liegt.';
 const n=mode==='all'?10:mode==='two'?2:1,wid=$('w').value,nF=[+$('nL').value||1,+$('nR').value||1];
 IS.setStage?.(mode==='fight'?$('cuStage').value:'standard');S.options.closeups='all';
 const cfg={count:1,count0:mode==='fight'?nF[0]:n,count1:mode==='fight'?nF[1]:n,role0:'Soldat',role1:'Soldat',weapon0:wid,weapon1:mode==='fight'?$('w1').value:'gladius',shield0:isSh()?$('sh').value:'none',shield1:isSh()&&mode==='fight'?$('sh').value:'none',armor0:'leather',armor1:'leather',quality0:2,quality1:2,seed:mode==='fight'?Math.floor(Math.random()*1e6):4242};
 const err=M.startBenchmark(cfg);if(err){$('live').textContent='Fehler: '+err;return;}
 const b=S.battle;M.benchmarkFinale=false;b.paused=false;paused=false;$('pause').textContent='⏸ Pause';S.options.speed=+$('speed').value;
 const F=M.roundField?.()?M.fieldGeom():{cx:M.arenaSize().width/2,cy:M.arenaSize().height/2,rx:M.arenaSize().width*.42,ry:M.arenaSize().height*.36};
 figs=b.actors.filter(a=>a.team===0);foes=b.actors.filter(a=>a.team===1);
 if(mode==='fight'){
  // Werte je Seite, dann in zwei Reihen gegenüber aufstellen
  for(const [list,sd] of [[figs,'L'],[foes,'R']])list.forEach((a,i)=>{const n2=withStats(a,sd);b.actors[b.actors.indexOf(a)]=n2;list[i]=n2;});
  const fs=$('fromStats').checked;
  for(const [list,dir] of [[figs,-1],[foes,1]])list.forEach((a,i)=>{a.x=F.cx+dir*60+dir*(i%2)*26;a.y=F.cy+(i-(list.length-1)/2)*34;a.a=dir<0?0:Math.PI;if(fs)delete a._ksLevel;else a._ksLevel=+$(dir<0?'fL':'fR').value;});
  const [p,q]=[figs[0],foes[0]];{const pe=PE();if(pe?.setup)try{pe.setup({figs,foes,mode,F});}catch(e){console.error(e);}}
  M.battleCamera=(bb,width,height,W,H)=>{const L=b.actors.filter(a=>!a.g.dead),A=L.length?L:b.actors,xs=A.map(a=>a.x),ys=A.map(a=>a.y),x=(Math.min(...xs)+Math.max(...xs))/2,y=(Math.min(...ys)+Math.max(...ys))/2-12,z=cl(Math.min(W/(Math.max(...xs)-Math.min(...xs)+150),H/(Math.max(...ys)-Math.min(...ys)+150)),1.5,4.6);return {zoom:z,x:cl(x,W/(z*2),W-W/(z*2)),y:cl(y,H/(z*2),H-H/(z*2))};};M.focus?.(figs.length+foes.length>2?null:p.id);return;}
 // Vergleich: gleiche Person für alle (nur die Stufe unterscheidet sich)
 const g0=JSON.parse(JSON.stringify(figs[0].g)),blk=isBlk(),reach=cl((WD[wid].range||50)*.9,52,72)+(blk?10:0);/* Blocken: Gegner etwas weiter weg, damit sich die Figuren nicht verdecken */
 const PL=PE()?.layout||{},cols=mode==='all'?5:1,dx=mode==='all'?reach+(PL.dx??(blk||mv()==='dodge'?70:48)):0,dy=mode==='all'?135:96,x0=F.cx-(cols-1)*dx/2-reach/2,y0=F.cy-dy/2+20;
 figs.forEach((a,i)=>{if(i)a.g=Object.assign(JSON.parse(JSON.stringify(g0)),{id:(g0.id||'g')+'-'+i});const c=i%cols,r=Math.floor(i/cols);
  a.x=x0+c*dx;a.y=y0+r*dy;a.a=0;a.puppet={hold:true};a.gaitOff=true;a.state='idle';a.cool=9;a.moveSpeed=0;
  const lv=mode==='all'?i+1:+$(i?'lvB':'lvA').value;a._ksOff=lv===0;a._ksLevel=lv||1;
  const f=foes[i];f.x=a.x+reach+(PL.foe??(mv()==='dodge'?26:0));f.y=a.y;f.a=Math.PI;f.puppet={hold:true};f.gaitOff=true;f.state='idle';f.cool=9;f.moveSpeed=0;f._ksOff=true;
  if(!$('foe').checked&&!isBlk()&&mv()!=='dodge'&&!PL.keepFoe){f.x=-400-i*40;f.y=-400;}});
 {const pe=PE();if(pe?.setup)try{pe.setup({figs,foes,mode,F});}catch(e){console.error(e);}}
 const xs=figs.flatMap(a=>[a.x,a.x+reach]),ys=figs.map(a=>a.y),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2-30;
 M.battleCamera=(bb,width,height,W,H)=>{const spanX=Math.max(...xs)-Math.min(...xs)+110,spanY=Math.max(...ys)-Math.min(...ys)+(mode==='two'?140:170),z=cl(Math.min(W/spanX,H/spanY)*.95,1,8);return {zoom:z,x:cl(cx,W/(z*2),W-W/(z*2)),y:cl(cy,H/(z*2),H-H/(z*2))};};
 M.focus?.(null);}

// ---------------------------------------------------------------- Takt der Vorführung (alle gleichzeitig)
const REST=.5,REC=.45;
const BTECH=[['overhead',0],['slash',0],['slash',1]],BPART=['head','chest','lt'];
function drive(dt){const b=S.battle;{const pe=PE();if(pe?.drive){if(!paused&&(!freeze||mode==='fight'))clock+=dt*(+$('speed').value||.5);try{pe.drive({dt,clock,mode,figs,foes,battle:b,freeze:freeze?$('freeze').value:null,dir:$('dir').value,sub:$('sub').value,at:window.KSE.at,foe:$('foe').checked,REST,REC});}catch(e){console.error(e);}return;}}if(b&&mode!=='fight'&&isBlk())return driveBlock(dt);if(b&&mode!=='fight'&&mv()==='dodge')return driveDodge(dt);
 // Wirbel im echten Kampf (nur diese Bewegung): das Spiel streicht ihn unter 20 Kraft; hier bleibt die Kraft bei mindestens 25, sonst gäbe es kaum Wirbel-Treffer zu prüfen (nur im Editor)
 if(b&&mode==='fight'&&mv()==='spin'&&$('onlySlash').checked){for(const a of b.actors)if(!a.g.dead)a.energy=Math.max(a.energy??100,25);}
 if(!b||mode==='fight')return;const a0=figs[0];if(!a0)return;
 const k=mv(),w=M.weapon(a0),T=M.meleeTiming?M.meleeTiming(a0.g,w,k):{wind:.3,swing:.3},per=REST+T.wind+T.swing+REC;
 if(!paused&&!freeze)clock+=dt*(+$('speed').value||.5);
 let tc=clock%per;const loop=Math.floor(clock/per);if(freeze)tc={wind:REST+T.wind*.97,early:REST+T.wind+T.swing*.3,hit:REST+T.wind+T.swing*.55,follow:REST+T.wind+T.swing*.85}[$('freeze').value]??tc;if(window.KSE.at!=null)tc=REST+window.KSE.at;
 const dsel=$('dir').value,dir=dsel==='cycle'?loop%3:+dsel,ssel=$('sub').value;
 figs.forEach((a,i)=>{const f=foes[i];a._ksSub=ssel==='auto'?null:+ssel;
  if(tc<REST||tc>=REST+T.wind+T.swing){a.wind=0;a.swing=0;a.state='idle';a.guardTime=0;}
  else if(tc<REST+T.wind){a.technique=k;a.windMax=T.wind;a.wind=Math.max(1e-4,T.wind-(tc-REST));a.swing=0;a.state='attack';a.attackVariant=dir;}
  else{a.wind=0;a.swingMax=T.swing;a.swing=Math.max(1e-4,T.swing-(tc-REST-T.wind));a.swingKind=k;a.technique=k;a.attackVariant=dir;a.state='attack';}
  a.contactPoint=$('foe').checked&&a.swing>0&&f?M.contactAnchor(f,'chest'):null;a.pendingStrike=null;a.hit=0;});}

// Blocken (KS5): die Gegner (bisherige Bewegung) schlagen im Takt, die Figuren mit Stufen blocken mit der Waffe.
// Richtung = wohin der Schlag geht (hoch: Überkopfschlag auf den Kopf, mittig: Hieb auf die Brust, tief: Rückhand auf
// den Oberschenkel). Der Block läuft wie im Spiel über block-contact.js, nur ohne Spielwürfel (BC.demo).
function driveBlock(dt){const b=S.battle,a0=figs[0],f0=foes[0];if(!a0||!f0)return;
 const dsel=$('dir').value;let dir0=dsel==='cycle'?0:+dsel;const [tk0]=BTECH[dir0];
 const T=M.meleeTiming?M.meleeTiming(f0.g,M.weapon(f0),tk0):{wind:.3,swing:.3},per=REST+T.wind+T.swing+REC+.25;
 if(!paused&&!freeze)clock+=dt*(+$('speed').value||.5);
 let tc=clock%per;let loop=Math.floor(clock/per);if(freeze)tc={wind:REST+T.wind*.6,early:REST+T.wind+T.swing*.3,hit:REST+T.wind+T.swing*.55,follow:REST+T.wind+T.swing*.55+.2}[$('freeze').value]??tc;if(window.KSE.at!=null){tc=REST+window.KSE.at;loop=0;}/* Bildbogen: immer derselbe Block */
 const dir=dsel==='cycle'?loop%3:+dsel,[tk,tv]=BTECH[dir],ssel=$('sub').value,bt=b.time,el=tc-REST-T.wind;
 figs.forEach((a,i)=>{const f=foes[i];a._ksSub=ssel==='auto'?null:+ssel;a.wind=0;a.swing=0;a.state='idle';a.technique='slash';a.pendingStrike=null;a.hit=0;a.contactPoint=null;
  if(!f)return;f.attackVariant=tv;f.pendingStrike=null;f.hit=0;
  if(tc<REST||tc>=REST+T.wind+T.swing){f.wind=0;f.swing=0;f.state='idle';}
  else if(tc<REST+T.wind){f.technique=tk;f.windMax=T.wind;f.wind=Math.max(1e-4,T.wind-(tc-REST));f.swing=0;f.state='attack';}
  else{f.wind=0;f.swingMax=T.swing;f.swing=Math.max(1e-4,T.swing-el);f.swingKind=tk;f.technique=tk;f.state='attack';}
  f.contactPoint=M.contactAnchor(a,BPART[dir]);
  if(el>=0)BC.demo(f,a,{n:loop*16+dir+(ssel==='auto'?0:4*(+ssel+1)),t0:bt-el,tc:bt-el+T.swing*.55,done:el>=T.swing*.55,tech:tk,shield:isSh(),spot:isSh()?'wood':null});else BC.demo(f,a,null);});}
// Ausweichen (KS7): die Gegner (bisherige Bewegung) schlagen im Takt, die Figuren mit Stufen weichen aus, die Mitte des
// Ausweichens liegt im Treffaugenblick des Schlags (die Klinge geht dort vorbei). Richtung = welcher Schlag kommt:
// abducken (Hieb auf den Kopf), wegdrehen (Stich auf die Brust), Satz zur Seite (Überkopfschlag auf den Kopf).
// Seitlicher Weg des Satzes (im Spiel quer zum Gegner, also in die Tiefe) bleibt hier weg, damit die Reihen stehen bleiben.
const DTECH=[['slash',0,'head'],['thrust',0,'chest'],['overhead',0,'head']],DPOST=.45;
function dodgeT(dir){const f0=foes[0],[tk]=DTECH[dir];const T=M.meleeTiming?M.meleeTiming(f0.g,M.weapon(f0),tk):{wind:.3,swing:.3},DT=M.T.dodgeTime||.22;return {T,DT,ds:T.wind+T.swing*.55-.5*DT};}
function driveDodge(dt){const b=S.battle,a0=figs[0],f0=foes[0];if(!a0||!f0)return;
 const dsel=$('dir').value,{T,DT,ds}=dodgeT(dsel==='cycle'?0:+dsel),per=REST+Math.max(T.wind+T.swing,ds+DT+DPOST)+REC;
 if(!paused&&!freeze)clock+=dt*(+$('speed').value||.5);
 let tc=clock%per;let loop=Math.floor(clock/per);if(freeze)tc=REST+{wind:ds+DT*.15,early:ds+DT*.35,hit:ds+DT*.5,follow:ds+DT+.1}[$('freeze').value]??tc;if(window.KSE.at!=null){tc=REST+window.KSE.at;loop=0;}
 const dir=dsel==='cycle'?loop%3:+dsel,[tk,tv,part]=DTECH[dir],ssel=$('sub').value,el=tc-REST-T.wind,dsT=REST+ds;
 figs.forEach((a,i)=>{const f=foes[i];a._ksSub=ssel==='auto'?null:+ssel;a._ksDir=dir;a._ksDodgeTime=DT;a._ksClock=tc;a.wind=0;a.swing=0;a.technique='slash';a.pendingStrike=null;a.hit=0;a.contactPoint=null;a.guardTime=0;a.block=false;
  a.dodges=loop+1;a.side=loop%2?-1:1;if(tc>=dsT&&tc<dsT+DT){a.dodgeTimer=Math.max(1e-4,DT-(tc-dsT));a.state='dodge';}else{a.dodgeTimer=0;a.state='idle';}
  if(!f)return;f.attackVariant=tv;f.pendingStrike=null;f.hit=0;
  if(tc<REST||tc>=REST+T.wind+T.swing){f.wind=0;f.swing=0;f.state='idle';}
  else if(tc<REST+T.wind){f.technique=tk;f.windMax=T.wind;f.wind=Math.max(1e-4,T.wind-(tc-REST));f.swing=0;f.state='attack';}
  else{f.wind=0;f.swingMax=T.swing;f.swing=Math.max(1e-4,T.swing-el);f.swingKind=tk;f.technique=tk;f.state='attack';}
  f.contactPoint=f.swing>0?M.contactAnchor(a,part):null;});}
window.KSE.dodgeTiming=()=>{const {T,DT,ds}=dodgeT(+($('dir').value==='cycle'?0:$('dir').value));return [ds,DT,T.wind,T.swing];};
window.KSE.blockTiming=()=>{const f0=foes[0],[tk]=BTECH[+($('dir').value==='cycle'?0:$('dir').value)];const T=M.meleeTiming(f0.g,M.weapon(f0),tk);return [T.wind,T.swing];};

// ---------------------------------------------------------------- Beschriftung über den Köpfen
const lab=$('labels'),lx=lab.getContext('2d');
function labels(){const c=$('arenaCanvas'),V=M.arenaView;if(lab.width!==c.width||lab.height!==c.height){lab.width=c.width;lab.height=c.height;}lx.clearRect(0,0,lab.width,lab.height);
 const b=S.battle;if(!b||!V)return;const fs=Math.max(11,Math.round(lab.width/64));lx.font=`700 ${fs}px "Courier Prime",monospace`;lx.textAlign='center';
 const list=mode==='fight'?b.actors:figs;
 for(const a of list){if(!a||a.g.dead)continue;const sx=(a.x-V.cx)*V.scale+V.width/2,sy=(a.y-V.cy)*V.scale+V.height/2-(a.g.height||180)/180*1.14*84*V.scale-6;
  const pe=PE(),blk=isBlk(),dod=mv()==='dodge',C=pe?.current?pe.current(a):blk?a._ksB?.live&&a._ksB.cur:dod?KS.currentEvade(a):KS.current(a),busy=pe?.current||blk||dod?!!C:a.wind>0||a.swing>0,own=a._ksOff?'bisher':'Stufe '+KS.levelOf(a,mv());
  lx.fillStyle='#000a';lx.fillText(own,sx+1,sy+1);lx.fillStyle=a._ksOff?'#97aaa8':'#dfb66d';lx.fillText(own,sx,sy);
  if(busy&&C&&!a._ksOff){const t=(C.dev?(C.dev>0?'▲ ':'▼ ')+C.lv+' · ':'')+(KS.MOVES[C.kind]||KS.MOVES.slash).SUB[C.sub]+(pe?(MOV().DIR.length>1?' · '+MOV().DIR[C.dir|0]:''):blk?' · '+MOV().DIR[C.dir|0]:dod?' · '+KS.MOVES.dodge.DIR[C.dir|0]:'');lx.font=`400 ${Math.round(fs*.85)}px "Courier Prime",monospace`;lx.fillStyle=C.dev?'#f0d060':'#97aaa8';lx.fillText(t,sx,sy-fs);lx.font=`700 ${fs}px "Courier Prime",monospace`;}}}

// ---------------------------------------------------------------- Anzeige
function live(){const st=KS.stats,n=Math.max(1,st.swings),b=S.battle;
 let h=`<div class="row"><span>${PE()?.count||{thrust:'Stiche',overhead:'Überkopfschläge',spin:'Wirbel',block:'Bewegungen',shield:'Bewegungen',dodge:'Bewegungen'}[mv()]||'Hiebe'} (alle Bewegungen)</span><b>${st.swings}</b></div><div class="row"><span>eigene Stufe</span><b>${st.own} (${Math.round(st.own/n*100)} %)</b></div><div class="row"><span>darüber</span><b>${st.up} (${Math.round(st.up/n*100)} %)</b></div><div class="row"><span>darunter</span><b>${st.down} (${Math.round(st.down/n*100)} %)</b></div>`;
 if(mode==='fight'&&b){const p=figs[0]||b.actors[0],q=foes[0]||b.actors[1];h+=`<div class="row"><span>Kampfzeit</span><b>${b.time.toFixed(1)} s</b></div><div class="row"><span>Nahaufnahmen geprüft</span><b>${syncRows}</b></div>`;
  const nm=sd=>PRESETS.find(x=>x[0]===PRE[sd])?.[1]||'';h+=`<div class="row"><span>Siege links (${nm('L')}) · rechts (${nm('R')})</span><b>${WINS.L} : ${WINS.R}${WINS.draw?' · '+WINS.draw+' offen':''}</b></div>`;const cnt=t=>b.actors.filter(a=>a.team===t).length,liv=t=>b.actors.filter(a=>a.team===t&&!a.g.dead).length;
  $('hudL').innerHTML=`<b>links</b> ${cnt(0)>1?liv(0)+'/'+cnt(0)+' · ':''}Stufe ${KS.levelOf(p,mv())} · ${WD[M.weapon(p).id]?.name||''} · ${nm('L')}`;$('hudR').innerHTML=`${nm('R')} · ${WD[M.weapon(q).id]?.name||''} · Stufe ${KS.levelOf(q,mv())}${cnt(1)>1?' · '+liv(1)+'/'+cnt(1):''} <b>rechts</b>`;}
 else{$('hudL').textContent='';$('hudR').textContent='';}
 $('live').innerHTML=h;}

function tick(){const t=performance.now(),dt=Math.min(.1,(t-last)/1000);last=t;const b=S.battle;
 if(mode!=='fight'&&b){S.options.speed=+$('speed').value;}
 drive(dt);
 const up=t=>b?b.actors.filter(a=>a.team===t&&!a.g.dead&&!a.surrendered).length:0;if(mode==='fight'&&b&&!b.ended&&(b.result||b.finale||!up(0)||!up(1))){b.ended=true;{const l=up(0),r=up(1);if(l&&!r)WINS.L++;else if(r&&!l)WINS.R++;else WINS.draw++;}setTimeout(()=>{if(mode==='fight'&&S.battle===b)restart();},shotOn?4500:2200);}
 labels();live();requestAnimationFrame(tick);}
restart();requestAnimationFrame(tick);
})();
