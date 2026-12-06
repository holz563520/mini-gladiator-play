'use strict';
// WAS DIE DATEI TUT: LÖWEN-NAHAUFNAHMEN „GLIEDMASSE ABREISSEN“ (LOEWE_FAHRPLAN.md L2): eigene Nahaufnahme je Glied, synchron mit dem Abriss in der Arena.
// =====================================================================================================
// · Vorhandenes zuerst: das Bild ist die Abriss-Nahaufnahme aus dist/tier-shots.js (kind 'tear', wie bei Bären und Katzen): Zähne schlagen ein, Haut
//   spannt, Muskel und Sehnen reißen, Knochen bricht, das Glied löst sich, Blut. Grundbild ist das Bild des Spiels (M.injuryShots: Arm oder Bein des echten
//   Gladiators mit seiner echten Schiene, danach das Stumpfbild `sever`, in dem das Glied herunterfällt). Das Tier ist der echte Löwe der Arena (M.drawRex
//   aus lion.js, eine flache Kopie des Arena-Löwen mit seinen Wunden, also dieselbe Mähne und dasselbe Fell), im selben Maßstab wie der Mensch (LCM).
// · Gleichzeitigkeit: dist/arena-beasts.js ruft LOEWE_SHOTS.start(löwe, opfer, glied) im Bild des Abrisses, unmittelbar vor M.sever (Glied noch dran).
//   Solange die Nahaufnahme läuft, steht die Kampfzeit (M.fixedStep wartet). M.sever kommt erst, wenn die Nahaufnahme das Glied abreißt (cut, gleiche
//   Kampfzeit): bis dahin hängt es auch an der Arena-Figur, danach fehlt es dort und fällt unter dem Maul des Löwen zu Boden (L1). Der Löwe lässt das Glied fallen (kein Schleudern wie beim Bären, toss:false).
// · Anzeige wie die Nahaufnahmen von 1.0: im Kinobild des Kampf-HUD (dist/tier-kino.js, unverändert) oder in der Fläche über dem Feld; Antippen überspringt.
//   Die gleichzeitige Abtrennungs-Nahaufnahme von 1.0 desselben Opfers unterdrückt tier-kino.js (keine doppelte Aufnahme).
// · Einstellung „Nahaufnahmen bei Verletzungen“ des Spiels gilt: Aus = keine, „Nur eigene“ = nur eigene Gladiatoren als Opfer. Nicht in Testschlachten.
// · Texte deutsch wie die Nahaufnahmen von 1.0 (Empfehlung ohne Rückfrage, L2).
// · Nur Darstellung, ändert keinen Kampfwert und keinen Zufall. Notausschalter ?loeweNah=0. Geladen nur, wenn das Abreißen an ist (arena-beasts.js) oder im
//   Löwen-Editor (dist/loewe-editor.html).
// =====================================================================================================
(()=>{
const M=window.MG,T=window.TIER_SHOTS;if(!M||!T)return;const S=M.s;
const LCM=1.75;// Zentimeter je Einheit des Löwen aus 1.0 (gemessen: 69 Einheiten hoch), wie dist/baer-shots.js
const L={off:false,speed:1,stats:{shots:0},overlay:null,canvas:null};window.LOEWE_SHOTS=L;
try{if(new URLSearchParams(location.search).get('loeweNah')==='0')L.off=true;}catch{}
const K=()=>window.TIER_KINO||null;

// ---------------------------------------------------------------- Das Tier: der echte Löwe der Arena
// Kopie mit Fell, Wunden und Größe des Arena-Löwen; Haltung, Ort und Uhr setzt die Nahaufnahme. Maul im Packen bei (70, −25) Einheiten über den Pfoten.
T.lion=function(a){const C={...(a||{}),g:{...(a?.g||{}),dead:false,name:a?.g?.name||'Der Löwe'},x:0,y:0,z:0,a:Math.PI,split:null,half:0,victim:null,noShadow:true,
  hit:0,moveSpeed:0,velocity:0,clock:0,phase:0,tissue:a?.tissue||{head:160,chest:290,belly:140,front:120,rear:100},blood:a?.blood??100,trauma:a?.trauma||0,wounds:a?.wounds||[]};
 return {name:C.g.name,lion:true,kg:190,cm:LCM,keys:[[0x2e,0x21,0x1c]],
  draw(c,P,o){/* o.mouth > .6: Maul weit auf (Anlauf), sonst Biss mit Kieferschlagen und Kopfschütteln */C.mode=o.mouth>.6?'roar':'maul';C.clock=o.t;C.phase=o.t*6;
   const s=o.k,u=s*(C.cute||1),gx=P.x+70*u,gy=P.y+25*u,bt=S.battle,rc=M.rexClock;S.battle=null;M.rexClock=o.t;// die Uhr der Nahaufnahme, nicht die stehende Kampfzeit
   c.save();try{c.translate(Math.round(gx),Math.round(gy));c.scale(s,s);M.drawRex(c,C);}catch{}finally{c.restore();S.battle=bt;M.rexClock=rc;}}};};

// Nahkopf (Empfehlung ohne Rückfrage, L2): der 1.0-Löwe ist mit 69 Einheiten so grob gezeichnet, dass sein Kopf im Maßstab der Nahaufnahme nur aus groben
// Blöcken besteht (keine Mähne im Bild). Wie die Bären (BAER_NAH) bekommt der Löwe darum den Punkt für Punkt gemalten Nahkopf und Körper der Katzen
// (dist/katze-nahkopf.js, dist/katze-shots.js TIER_SHOTS.cat; Gestalt des von Thomas abgenommenen Berberlöwen), aber in den Fellfarben des 1.0-Löwen aus
// lion.js (Fell, Mähne, Mähnenschatten, Schnauze) und mit dessen Gewicht. Ohne Katzendateien oder mit ?loeweNahKopf=0 der Löwe aus M.drawRex wie oben.
L.nahKopf=true;try{if(new URLSearchParams(location.search).get('loeweNahKopf')==='0')L.nahKopf=false;}catch{}
const REX_COL={base:'#b18a50',light:'#d0ac6c',shade:'#7c582f',dark:'#49341f',muzzle:'#d5b478',nose:'#30261f',mane:'#78502c',maneDark:'#48301f',eye:'#c9962e',tuft:'#48301f'};
let rexCat=null;
function catLion(a){const C=window.KATZE,N=window.KATZE_NAH;if(!L.nahKopf||!C?.create||!N||N.off||typeof T.cat!=='function'||T.catOff)return null;
 if(!rexCat){rexCat=C.create('barbary',1010);if(!L.at3){rexCat.weight=190;rexCat.appearance={...rexCat.appearance,coat:'rex10',colors:{...rexCat.appearance.colors,...REX_COL}};}}
 const nm=a?.g?.name||TX().lion,B=T.cat({katze:rexCat,g:{name:nm},wounds:[]});B.lion=true;B.name=nm;return B;}
L.katze=()=>rexCat;// zum Prüfen (tests/loewe-l3.cjs)
const lion0=T.lion;T.lion=function(a){let B=null;try{B=catLion(a);}catch(err){console.warn('Löwen-Nahkopf',err);B=null;}return B||lion0(a);};

// ---------------------------------------------------------------- Start (aus arena-beasts.js, im Bild des Abrisses)
const TITLE={lua:'Linker Arm',rua:'Rechter Arm'};
const LINE3=['Haut, Muskel, Sehne, Knochen. Genau in dieser Reihenfolge.','Ein Ruck mit dem Nacken. Der Medicus kann einpacken.','Fundsachen bitte beim Löwen abholen.','Der Löwe nimmt, was er kriegt. Rückgabe ausgeschlossen.'];
// L3 AT3 (LOEWE_FAHRPLAN.md): im Kampffenster von Arena Theory 3.0 (window.LOEWE_AT3, gesetzt von dist/at3/kampffenster.js) sind die Texte englisch (AT3 spielt
// nur Englisch) und der Nahkopf ist der Berberlöwe der neuen Katze in seinem eigenen Fell (KATZEN_FAHRPLAN.md: die neue Katze ist die Grundlage für AT3).
// Ohne LOEWE_AT3 (Hauptspiel 1.0, Löwen-Editor) bleibt alles wie in L2/L4a.
const DE={lion:'Der Löwe',someone:'jemandem',hold:' im Maul',cut:' abgerissen',bites:' verbeißt sich in ',of:' von ',skip:'Antippen überspringt',line3:LINE3,
 faceHold:'Gesicht im Maul',faceCut:'Gesicht abgezogen',face1:' schließt das Maul über dem Gesicht von '};
const EN={lion:'The lion',someone:'somebody',hold:' in the jaws',cut:' torn off',bites:' sinks its teeth into ',of:' of ',skip:'tap to skip',
 line3:['Skin, muscle, sinew, bone. In that order.','One jerk of the neck. The medicus can pack up.','Lost property: ask the lion.','The lion takes what it gets. No returns.'],
 faceHold:'Face in the jaws',faceCut:'Face torn off',face1:' closes its jaws over the face of ',
 line3f:['Brow to chin, in one piece. He is still in there, looking out.','The lion takes the soft parts first. The face was soft.','Lids, nose, lips: collected. The rest stays on display.'],
 limb:{lh:'Left hand',rh:'Right hand',lf:'Left foot',rf:'Right foot',lfa:'Left forearm',rfa:'Right forearm',lsh:'Left shin',rsh:'Right shin',lua:'Left arm',rua:'Right arm'},
 acc:{lh:'the left hand',rh:'the right hand',lf:'the left foot',rf:'the right foot',lfa:'the left forearm',rfa:'the right forearm',lsh:'the left shin',rsh:'the right shin',lua:'the left arm',rua:'the right arm'}};
L.at3=!!window.LOEWE_AT3;const TX=()=>L.at3?EN:DE;
function wanted(t){const b=S.battle;if(!b||b.benchmark||M.benchmarkActive||typeof document==='undefined')return false;const m=M.injuryShots?.mode?.()||'all';if(m==='off')return false;if(m!=='all'&&t.team!==0)return false;return true;}
L.ready=()=>!L.off&&!!T.ready?.();
L.start=function(l,t,limb,acc,force,cut){if(!L.ready()||!t?.g||!l)return false;if(!force&&!wanted(t))return false;
 const e=T.play({kind:'tear',limb,victim:t,beast:T.lion(l),toss:false}),X=TX();const g=t.g,lion=l.g?.name||X.lion;
 e.lion=true;e.battle=S.battle?.id??null;e.lionId=l.id;e.victimId=t.id;
 {const nm=(L.at3?EN.limb[limb]:TITLE[limb])||M.partName?.(limb)||limb;e.titleCut=nm+X.cut;e.titleHold=nm+X.hold;e.title=e.titleHold;}
 e.line1=lion+X.bites+((L.at3?EN.acc[limb]:acc)||acc||M.partName?.(limb)||limb)+X.of+(g.name||X.someone)+':';e.line3=X.line3[e.seed%X.line3.length];
 /* Abriss in der Arena (M.sever) genau im Augenblick des Abrisses der Nahaufnahme; spätestens am Ende oder beim Überspringen, nie in einem anderen Kampf */
 if(cut){const bt=S.battle;e.cut=()=>{if(e.cutDone)return;e.cutDone=true;if(S.battle===bt)try{cut();}catch(err){console.warn('Löwen-Abriss',err);}};const end0=e.onEnd;e.onEnd=x=>{e.cut();end0?.(x);};}
 L.stats.shots++;L.last=e;return true;};
// Einblendung (L2-Prüfung, Empfehlung ohne Rückfrage): das Band unten sagt bis zum Abriss „… im Maul“ und erst ab dem Augenblick des Abrisses „… abgerissen“
// (gleichzeitig mit der Arena); die Zeile unten passt samt Hinweis „Antippen überspringt“ hinein; die Zeile oben bekommt einen dunklen Grund, damit Auge und Schnurrhaare des Löwen sie nicht verdecken. tier-shots.js bleibt unverändert.
const paint0=T.paint;T.paint=function(cv,e=T.cur){if(!e?.lion||!e.titleCut)return paint0.apply(this,arguments);
 const l1=e.line1,l3=e.line3,pv=e.preview;e.title=e.ev?.[e.cutKey||'tear']?e.titleCut:e.titleHold;e.line1='';/* Hinweis vor dem Einpassen anhängen, sonst ragt die Zeile links hinaus */e.line3=(l3||'')+(pv?'':'   ·   '+TX().skip);e.preview=true;
 let r;try{r=paint0.call(this,cv,e);}finally{e.line1=l1;e.line3=l3;e.preview=pv;}
 if(r&&l1){const g=cv.getContext('2d'),w=cv.width,h=cv.height,u=Math.min(w/660,h/420),pw=Math.round(72*u),px=Math.round(10*u),x=px+pw+12*u,y=px+31*u;
  const fi=1-Math.min(1,Math.max(0,e.t/.3)),fo=Math.min(1,Math.max(0,(e.t-(e.len-.35))/.35)),al=1-Math.max(fi,fo);
  g.save();g.globalAlpha=Math.max(0,al);g.textAlign='left';g.textBaseline='top';let zz=Math.round(15*u);do{g.font=`${zz}px 'Courier Prime',monospace`;}while(g.measureText(l1).width>w-pw-34*u&&--zz>8);
  const tw=g.measureText(l1).width;g.fillStyle='rgba(13,10,8,.78)';g.fillRect(Math.round(x-5*u),Math.round(y-3*u),Math.round(tw+10*u),Math.round(zz+6*u));
  g.fillStyle='#17201c';g.fillText(l1,x+1,y+1);g.fillStyle='#e0b565';g.fillText(l1,x,y);g.restore();}
 return r;};
// L4a Gesicht abziehen (LOEWE_FAHRPLAN.md): Nahaufnahme „flay“ aus tier-shots.js mit demselben Löwen, im Bild, in dem der Löwe in der Arena ansetzt;
// die Kampfzeit steht, das Gesicht kommt in der Arena (cut) genau im Augenblick „off“ der Nahaufnahme ab. Helm wie an der Figur (tier-shots.js liest ihn selbst).
const LINE3F=['Von der Stirn bis zum Kinn, in einem Stück. Er ist noch drin und schaut heraus.','Der Löwe nimmt das Weiche zuerst. Das Gesicht war weich.','Lider, Nase, Lippen: abgeholt. Der Rest bleibt zur Ansicht.'];
L.flay=function(l,t,cut,force){if(!L.ready()||!t?.g||!l)return false;if(!force&&!wanted(t))return false;
 const e=T.play({kind:'flay',victim:t,beast:T.lion(l),how:'bite'}),g=t.g,X=TX(),lion=l.g?.name||X.lion,L3F=X.line3f||LINE3F;
 e.lion=true;e.battle=S.battle?.id??null;e.lionId=l.id;e.victimId=t.id;e.cutKey='off';e.titleHold=X.faceHold;e.titleCut=X.faceCut;e.title=e.titleHold;
 e.line1=lion+X.face1+(g.name||X.someone)+':';e.line3=L3F[e.seed%L3F.length];
 if(cut){const bt=S.battle;e.cut=()=>{if(e.cutDone)return;e.cutDone=true;if(S.battle===bt)try{cut();}catch(err){console.warn('Löwen-Gesicht',err);}};const end0=e.onEnd;e.onEnd=x=>{e.cut();end0?.(x);};}
 L.stats.flays=(L.stats.flays||0)+1;L.last=e;return true;};
const mine=()=>!!(T.cur?.lion||(!T.cur&&T.q[0]?.lion));

// ---------------------------------------------------------------- Anzeige im Spiel
function overlay(){if(L.canvas)return L.canvas;const v=document.createElement('div');v.className='injury-shot injury-shot-arena';v.innerHTML='<canvas width="660" height="420"></canvas>';document.body.appendChild(v);
 v.addEventListener('click',()=>T.skip());L.overlay=v;L.canvas=v.firstChild;return L.canvas;}
function end(){L.overlay?.remove();L.overlay=null;L.canvas=null;try{K()?.end?.();}catch{}}
L.host=null;// Löwen-Editor: eigene Fläche statt Kinobild oder Fläche über dem Feld
// ein Bild der Nahaufnahme: weiterführen (außer in der Pause) und zeichnen; Rückgabe true, solange eine Löwen-Nahaufnahme läuft
L.frame=function(dt){if(!T.cur&&T.q.length&&T.q[0].lion)T.step(0);const e=T.cur;if(!e?.lion){if(L.canvas||K()?.on&&!T.active)end();return false;}
 if(e.battle!=null&&S.battle?.id!==e.battle){T.skip();end();return false;}
 const kc=!L.host&&K()?.ready?.()?K().begin(e):null;if(!L.host&&!kc&&K()?.wait&&K().wait<20)return true;/* eine laufende 1.0-Nahaufnahme wird erst weggenommen */
 if(!S.battle?.paused)T.step(dt*L.speed);if(e.cut&&e.ev[e.cutKey||'tear'])e.cut();K()?.tick?.();if(T.cur===e){try{T.paint(L.host||kc||overlay());}catch(err){console.warn('Löwen-Nahaufnahme',err);T.skip();}}
 if(!T.cur?.lion&&!(T.q[0]?.lion)){end();return false;}return true;};
// Kampfzeit steht während der Löwen-Nahaufnahme; die Darstellung führt sie weiter
if(typeof M.fixedStep==='function'){const fixed=M.fixedStep;M.fixedStep=function(){if(T.active&&mine())return;return fixed.apply(this,arguments);};}
if(typeof M.presentationStep==='function'){const pres=M.presentationStep;M.presentationStep=function(dt){let on=false;try{on=L.frame(dt);}catch(err){console.warn('Löwen-Nahaufnahme',err);}
  const r=pres.apply(this,arguments);/* tier-kino.js hält 1.0-Nahaufnahmen an, solange TIER_SHOTS.active, und unterdrückt die doppelte Abtrennung */return on?undefined:r;};}
document.addEventListener('click',ev=>{if(L.canvas&&ev.target===L.canvas)return;const kc=K()?.on&&K().host?.();if(kc&&ev.target===kc&&T.cur?.lion)T.skip();},true);
})();
