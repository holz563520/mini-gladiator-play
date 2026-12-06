'use strict';
// WAS DIE DATEI TUT: LÖWEN-EDITOR (loewe-editor.html, LOEWE_FAHRPLAN.md L2): echter Kampf Löwe gegen Gladiator mit erzwungenem Abriss am gewählten Glied,
// Nahaufnahme im Gleichlauf (dist/loewe-shots.js) auf eigener Fläche, Prüfung des Gleichlaufs, Galerie aller Glieder Bild für Bild. Ändert keinen Spielstand.
(()=>{
const M=window.MG,S=M.s,$=id=>document.getElementById(id),AN=window.AN,BZ=window.Beasts,T=window.TIER_SHOTS,LS=window.LOEWE_SHOTS;
if(!M||!AN||!BZ||!T||!LS){window.onerror?.('Spielmodule unvollständig geladen','loewe-editor',0);return;}
M.persist=()=>true;S.options=S.options||{};S.options.sound=false;S.options.music=false;S.options.speed=1;S.options.closeups='all';
BZ.abriss=true;BZ.skalp=true;const shotCv=$('shotCanvas');LS.host=shotCv;
const GLIEDER=[['lh','Linke Hand'],['rh','Rechte Hand'],['lfa','Linker Unterarm'],['rfa','Rechter Unterarm'],['lua','Linker Arm (nur am still Liegenden)'],['rua','Rechter Arm (nur am still Liegenden)'],['lf','Linker Fuß'],['rf','Rechter Fuß'],['lsh','Linker Unterschenkel'],['rsh','Rechter Unterschenkel'],['face','Gesicht abziehen (L4a, Kopfgriff)']];
for(const [id,n] of GLIEDER)$('glied').insertAdjacentHTML('beforeend',`<option value="${id}"${id==='rfa'?' selected':''}>${n}</option>`);
const val=id=>$(id).value,nf=(v,d=1)=>Number(v).toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d});
LS.speed=1;$('spd').onchange=()=>{LS.speed=+val('spd');S.options.speed=+val('spd');};

// ---------- Gladiator und Löwe ----------
function gladiator(arm){const rng=S.rng,g=M.makeGladiator(2,false);S.rng=rng;g.role='Soldat';g.name='Marcus Opfer';const A={};
 if(arm==='1')for(const d of ['leftarm','rightarm','leftleg','rightleg'])A[d]=M.makeItem('armor',d,2,'metal');if(arm==='2'||arm==='3')A.helm=M.makeItem('armor','helm',2,arm==='2'?'leather':'metal');g.enemyGear={weapon:M.makeItem('weapon','gladius',1,'metal'),secondary:null,shield:null,armor:A};g.equipment=g.enemyGear;return g;}
const lionL=()=>({id:'le'+Date.now(),name:'Leo Saevus',epithet:'',age:6,stats:{kraft:60,tempo:55,zaeh:55,wild:50},condition:{health:100,blood:100,rear:100,hunger:20},scars:[],wins:0,kills:0,fights:0});
// Abriss erzwingen (nur hier): gewähltes Glied am schwersten verletzt, jede Schnappe reißt; ganzer Arm erst beim Zerfleischen (wie im Spiel)
let run=null;const keep={...BZ.ABRISS},keepS={...BZ.SKALP};
function build(){T.skip();S.battle=null;M.limbs=[];M.stains.length=0;const limb=val('glied'),g=gladiator(val('ruest'));
 const b=AN.build({blue:[{kind:'human',g,key:'v'}],red:[{kind:'lion',L:lionL(),key:'l'}],title:'Löwen-Editor'});
 const v=b.actors.find(a=>a.team===0),l=b.actors.find(a=>a.team===1);v.x=470;v.y=400;l.x=v.x+58;l.y=400;l.a=Math.PI;v.a=0;
 const fc=limb==='face';if(!fc)v.g.body[limb].hp=8;v.fallTimer=6;v.state='fallen';v.reason='Vom Löwen umgerissen';l.cool=0;l.target=v.id;
 b.time=b.startTime=0;b.editor=true;S.battle=b;run={b,v,l,limb,t0:b.time,shot:null,cut:null,piece:null,end:0};
 const ua=/ua$/.test(limb);Object.defineProperty(BZ.ABRISS,'chance',{configurable:true,enumerable:true,get:()=>!fc&&run&&run.b===S.battle&&(!ua||run.l.mode==='maul')?1:0});
 /* Gesicht (L4a): Kopfgriff erzwingen, jeder Schnapper ins Gesicht zieht es ab (außer der Helm verhindert es, wie im Spiel) */Object.defineProperty(BZ.SKALP,'chance',{configurable:true,enumerable:true,get:()=>fc&&run&&run.b===S.battle?1:0});
 if(fc)l.forceHead=true;}
$('kampf').onclick=()=>{$('pause').textContent='⏸ Pause';build();};
// nur die Nahaufnahme, ohne Kampf
let dummy=null;function nur(limb=val('glied')){T.skip();dummy={g:gladiator(val('ruest')),team:0,id:'nur'};
 const l={g:{name:'Leo Saevus'},tissue:{head:160,chest:290,belly:140,front:120,rear:100},blood:100,trauma:0,wounds:[]};
 if(limb==='face'?LS.flay(l,dummy,null,true):LS.start(l,dummy,limb,null,true))T.q[T.q.length-1].battle=null;if(S.battle)S.battle.paused=false;$('pause').textContent='⏸ Pause';}
$('nur').onclick=()=>nur();
$('pause').onclick=()=>{const b=S.battle;if(!b)return;b.paused=!b.paused;$('pause').textContent=b.paused?'▶ Weiter':'⏸ Pause';};
$('einzel').onclick=()=>{const b=S.battle;if(!b)return;b.paused=false;if(T.cur?.lion){T.step(1/30);T.paint(shotCv);}else M.fixedStep(1/60);b.paused=true;$('pause').textContent='▶ Weiter';};
shotCv.addEventListener('click',()=>T.skip());

// ---------- Gleichlauf prüfen ----------
// Beim Start der Nahaufnahme: Kampfzeit, Glied, Opfer, Löwe; nach dem Abriss: Glied fehlt an der Figur, Stück liegt unter dem Maul des Löwen
const flay0=LS.flay;LS.flay=function(l,t){const r=flay0.apply(this,arguments);if(r&&run&&S.battle===run.b&&t===run.v){const e=T.q[T.q.length-1];
  run.shot={time:run.b.time,limb:'face',g:e.g===t.g,lion:e.beast?.name===l.g.name,still:!t.flayed,lx:l.x,ly:l.y,mode:l.mode};}return r;};
const start0=LS.start;LS.start=function(l,t,limb){const r=start0.apply(this,arguments);if(r&&run&&S.battle===run.b&&t===run.v){const e=T.q[T.q.length-1];
  run.shot={time:run.b.time,limb:e.limb,g:e.g===t.g,lion:e.beast?.name===l.g.name,still:!t.g.body[limb].missing,lx:l.x,ly:l.y,mode:l.mode};}return r;};
function tick(){const r=run;if(!r||S.battle!==r.b){return;}const b=r.b,v=r.v,l=r.l;
 if(r.shot&&!r.cut&&r.shot.limb==='face'&&v.flayed){r.cut={time:b.time};}
 if(r.shot&&!r.cut&&v.g.body[r.shot.limb]?.missing){r.cut={time:b.time};const P=[...(M.limbs||[])].reverse().find(p=>p.owner===v.id);if(P)r.piece={x0:P.x,y0:P.y};}
 if(r.cut&&r.piece&&!T.active){const P=[...(M.limbs||[])].reverse().find(p=>p.owner===v.id);if(P){r.piece.x=P.x;r.piece.y=P.y;}}
 const done=v.g.dead||r.cut&&!T.active&&b.time-r.cut.time>2.5||b.time>25;if(done&&!r.end)r.end=performance.now();if(r.end&&performance.now()-r.end>1500&&$('loop').checked)build();
 const s=r.shot,ok=x=>x?'<b class="ok">✓</b>':'<b class="no">✗</b>';
 $('hud').innerHTML=`<span>Zeit <b>${nf(b.time-b.startTime)} s</b></span><span>Löwe: <b>${({drag:'zerrt',maul:'zerfleischt',stalk:'schleicht'})[l.mode]||l.mode}</b>${l.tear?' · <b>reißt</b>':''}${l.flay?' · <b>Gesicht</b>':''}</span>`
  +`<span>Nahaufnahme: <b>${T.cur?.lion?'läuft ('+nf(T.cur.t)+' s)':s?'fertig':'–'}</b></span>`
  +(s?`<span>Gleichlauf: Glied ${ok(s.limb===r.limb)} · Opfer ${ok(s.g)} · Löwe ${ok(s.lion)} · Start mit Glied ${ok(s.still)} · Kampfzeit steht ${ok(!T.active||b.time===s.time)}</span>`:'')
  +(r.cut&&r.limb==='face'?`<span>Gesicht an der Figur abgezogen ${ok(!!v.flayed)} · Hautlappen im Sand ${ok(!!b.loeweFlaps?.length)}</span>`:'')+(r.cut&&r.limb!=='face'?`<span>Glied fehlt an der Figur ${ok(v.g.body[r.limb]?.missing)} · liegt unter dem Maul ${ok(r.piece&&Math.abs(r.piece.x0-l.x)<80)}</span>`:'');}
setInterval(tick,100);
const cam={x:520,y:380};M.battleCamera=(b,w,h,W)=>{if(!b?.editor||!run)return null;const tx=(run.v.x+run.l.x)/2,ty=(run.v.y+run.l.y)/2-30;cam.x+=(tx-cam.x)*.08;cam.y+=(ty-cam.y)*.08;return {zoom:Math.max(2.4,(W||1040)/420),x:cam.x,y:cam.y};};// Ausschnitt rund 420 Felder breit, auch in der großen Arena

// ---------- Galerie: alle Glieder, sechs Augenblicke ----------
// Gesicht (L4a): Zähne greifen, Haut spannt, Haut reißt, Gesicht kommt ab, Augäpfel frei, Blut (Zeiten der Nahaufnahme „flay“ in tier-shots.js)
const FSTUFEN=[.75,1.4,1.85,2.45,3.0,3.8];
const STUFEN=[['Zähne schlagen ein',.75],['Haut spannt',1.3],['Muskel und Sehnen reißen',1.95],['Knochen bricht',2.35],['Glied löst sich',2.6],['Blut',3.4]];
function galerie(){const box=$('gal');let h='<div></div>'+STUFEN.map(s=>`<div class="head">${s[0]}</div>`).join('');
 for(const [id,n] of GLIEDER){h+=`<div class="row">${n.replace(/ \(.*\)/,'')}</div>`+STUFEN.map((s,i)=>`<figure data-g="${id}"><canvas width="264" height="168" data-gal="${id}|${i}"></canvas></figure>`).join('');}
 box.innerHTML=h;for(const f of box.querySelectorAll('figure'))f.onclick=()=>{$('glied').value=f.dataset.g;nur(f.dataset.g);};malen();}
function malen(){const g=gladiator(val('ruest')),l={g:{name:'Leo Saevus'},tissue:{head:160,chest:290,belly:140,front:120,rear:100},blood:100,trauma:0,wounds:[]};
 for(const cv of document.querySelectorAll('[data-gal]')){const [id,i]=cv.dataset.gal.split('|');const fc=id==='face',e=T.make(fc?{kind:'flay',victim:{g,team:0},beast:T.lion(l),how:'bite'}:{kind:'tear',limb:id,victim:{g,team:0},beast:T.lion(l),toss:false});e.seed=7;if(fc)e.cutKey='off';
  {const nm=({lua:'Linker Arm',rua:'Rechter Arm'})[id]||M.partName?.(id)||id;e.lion=true;e.titleCut=fc?'Gesicht abgezogen':nm+' abgerissen';e.titleHold=fc?'Gesicht im Maul':nm+' im Maul';e.title=e.titleHold;}e.line1='Leo Saevus verbeißt sich:';e.line3='';let n=0;while(e.t<(fc?FSTUFEN[i]:STUFEN[i][1])&&n++<600)T.stepEntry(e,1/60);try{T.paint(cv,e);}catch(err){console.warn(err);}}}
$('ruest').onchange=()=>{malen();};

// Bedienung für Tests
window.LOEWE_EDITOR={build,nur,galerie,malen,get run(){return run;},GLIEDER,STUFEN,keep};
galerie();build();$('hud').textContent='Bereit.';
})();
