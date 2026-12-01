// WAS DIE DATEI TUT: Katzen KA3g3, Abwehr des Gladiators am Boden gegen die Katze (Arme vor das Gesicht, Knie an, treten, wegrollen, rückwärts kriechen, Gegenwehr am gepackten Bein) über die gemeinsame Gladiator-Datei gladiator-boden.js; nur Bild, nur im Katzen-Kampf-Editor.
/* KA3g3 (01.12.2026): Anschluss der Katze an die gemeinsame Gladiator-Datei dist/gladiator-boden.js (window.GLADI_BODEN, aus Bär B3d3; übernommen, nicht kopiert).
   Diese Datei entscheidet nur, WANN der Liegende was tut (wie baer-kampf.js bodenStep); WIE es aussieht, liefert die gemeinsame Datei.
   · Katze über ihm (Würgebiss „pin“, Nackenbiss „nape“, Aufschlitzen „rake“, Rudel „join“): Arme vor Gesicht und Kopf, Knie an den Bauch;
     auf dem Rücken mit der Katze an den Füßen tritt er stattdessen mit beiden Beinen (Chance nach Kraft und Mut, einmal je Liegen).
   · Katze am Bein (KA3g1, Zug „legdrag“): das gepackte Bein bleibt, das freie tritt, die Hände krallen in den Sand, beim Stich krümmt er sich hoch
     (die Gegenwehr selbst würfelt katze-beinzug.js wie bisher, hier nur das Bild; Treffer mit Tritt und Stich, Bremsen beim Krallen).
   · Katze kommt auf ihn zu: auf dem Rücken, Katze an den Füßen, mutig genug: Knie gespannt, tritt, sobald sie heran ist; sonst rollt er sich mit
     Glück quer aus der Bahn (Gewandtheit, Mut; einmal je Liegen), sonst Arme vor das Gesicht. Katze nah: Arme vor das Gesicht.
   · Katze fern: schiebt sich rückwärts weg (in Richtung seines Kopfes, nur wenn der von der Katze weg zeigt).
   Echte Merkmale (Regel 7): Menschen unter einer Großkatze schützen reflexhaft Gesicht und Hals mit den Unterarmen und ziehen die Knie an; liegt die
   Katze an den Füßen, treten sie mit beiden Beinen; eine Katze schlägt nach den Beinen und kommt über sie hinweg an den Hals.
   Keine Spielregel: wann er liegt und ob die Katze trifft, entscheidet katze-kampf.js; Bisse folgen der Haltung (groundPoint in katze-kampf.js).
   Nahaufnahmen „Arms over the face“ und „Kicking at the cat“ (katze-shots.js, kind 'catBoden'), gleichzeitig mit der Arena, einmal je Liegen.
   Notausschalter ?katzeBoden=0 (K.OPT.boden), nur die Nahaufnahme: ?katzeBodenNah=0. K.OPT.bodenOut zwingt die Übungsfigur ('groundCover'|'groundKick'|'groundRoll'|'groundCrawl'). */
(()=>{
const C=window.KATZE,K=C?.K,M=window.MG;if(!K||!K.I||!M)return;const I=K.I,S=M.s,cl=M.clamp,GB=()=>window.GLADI_BODEN;
K.OPT.boden=1;K.OPT.bodenOut=null;try{if(new URLSearchParams(location.search).get('katzeBoden')==='0')K.OPT.boden=0;}catch{}
K.bgStats={};K.bgWorld=V=>GB()?.world(V);
const HOLD=['pin','nape','rake','join'],COME=['approach','pounce','stalk','feint','threat','swipe','flurry','bite','box','grab','legdrag','regroup'];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
// Wer hält ihn gerade (pinnedBy) und in welchem Griff?
const holder=V=>V.pinnedBy&&S.battle.actors.find(l=>l.id===V.pinnedBy&&l.katze&&!l.g.dead&&l.victim===V.id);
function lying(V){if(!I.human(V)||V.g.dead||V.grabbedBy||V.draggedBy||V.lieWarp||V.lieChain||V.gutLie)return false;
 const h=holder(V);if(h&&!(HOLD.includes(h.mode)||h.mode==='legdrag'&&h.phase===2))return false;// Wegzerren, Abreißen, Gesicht abziehen, Umkippen: eigene Haltung des Kampfkerns
 if(V.pinnedBy&&!h&&S.battle.actors.some(l=>l.id===V.pinnedBy&&!l.g.dead&&!l.katze))return false;
 if(V.down||V.state==='fallen'&&!(V.fallTimer>0))return true;const r=V.riseDuration||1.25;return (V.fallTimer||0)>r&&((V.fallDuration||2.1)-V.fallTimer)>.35;}
const left0=V=>V.down||!(V.fallTimer>0)?99:V.fallTimer-(V.riseDuration||1.25);
// Lage der nächsten Katze: 4 am Bein (Zug), 3 über ihm, 2 kommt auf ihn zu, 1 nah
function threat(V){let best=null;for(const B0 of S.battle.actors){if(!B0.katze||B0.g.dead||B0.fled)continue;const d=dist(B0,V);let lv=0,kind='';
  if(B0.victim===V.id&&B0.mode==='legdrag'&&B0.phase===2){lv=4;kind='bein';}
  else if(B0.victim===V.id&&(HOLD.includes(B0.mode)&&(B0.mode!=='pin'||B0.phase===1))){lv=3;kind='over';}
  else if(d<200&&(COME.includes(B0.mode)||B0.mode==='pin'&&B0.victim===V.id)&&(V.x-B0.x)*C.facing(B0.fig)>-10){lv=2;kind='come';}
  else if(d<110){lv=1;kind='near';}
  if(lv&&(!best||lv>best.lv))best={B:B0,lv,kind,d};}return best;}
const kickP=V=>{const st=V.g.stats||{};return cl(.1+((st.strength||50)-50)*.008+((st.will??50)-50)*.006,.03,.5);};
function shot(B0,V,how){if(!K.OPT.nah||!K.shot||window.TIER_SHOTS?.catBodenOff||V.bodenShot===V.bg?.ep)return;let ok=false;try{ok=K.shot('catBoden',B0,V,null,{how});}catch{}if(ok)V.bodenShot=V.bg?.ep;}// einmal je Liegen; läuft gerade eine andere Nahaufnahme, im nächsten Bild noch einmal
// Gegenwehr am Bein (KA3g1): Ereignisse aus den Zählern der Katze (Treffer mit Tritt oder Stich, Bremsen beim Krallen), für die Haltung der gemeinsamen Datei
function wehrOf(g,B0,tm){const k=B0.ldKicks||0,s=B0.ldStabs||0,br=(B0.ldBrake||0)>0;
 if(g.wk==null){g.wk=k;g.ws=s;g.wb=br;}
 if(k>g.wk)g.W={k:'kick',t:tm};else if(s>g.ws)g.W={k:'stab',t:tm};else if(br&&!g.wb)g.W={k:'claw',t:tm};g.wk=k;g.ws=s;g.wb=br;return g.W;}
function bodenStep(V,dt){const G0=GB();if(!G0)return;G0.hook();
 // Übungsfigur zum Treten: fällt auf den Rücken, die Füße zur Katze (einmal im ersten Bild des Sturzes, damit nichts umklappt)
 if(K.OPT.bodenOut==='groundKick'&&V.puppe){const down=V.down||V.fallTimer>0;if(down&&!V.kickSet){const B0=S.battle.actors.find(a=>a.katze&&!a.g.dead);if(B0){V.fallSide=-1;V.a=B0.x>V.x?0:Math.PI;V.kickSet=true;}}else if(!down)V.kickSet=false;}
 const on=K.OPT.boden&&lying(V),g0=V.bg;
 if(!on){if(g0){delete V.bg;delete V.bgP;V._bgOn=false;V.bgLeg=false;}return;}
 const g=V.bg||(V.bg=G0.state(V));
 if(g.d!==G0.side(V)){g.d=G0.side(V);g.kind='none';g.from=null;}
 const d=g.d,th=threat(V),left=left0(V),st=V.g.stats||{},awake=!V.down||(V.g.blood??100)>30,fo=K.OPT.bodenOut&&V.puppe?K.OPT.bodenOut:null,BX=I.BX,BY=I.BY;
 const feet=th&&d<0&&G0.along(V,I.mouthWorld(th.B).x)>-30;// Kopf der Katze an seinen Füßen, er liegt auf dem Rücken (ihr Rumpf reicht beim Halsbiss bis an seine Hüfte, darum zählt das Maul)
 let want='none';
 if(th?.kind==='bein')want='wehr';
 else if(!awake||left<.9&&th?.kind!=='over')want='none';
 else if(th?.kind==='over'){const key='o'+th.B.id+':'+g.ep;g.kickTry??={};
  if(g.kickTry[key]==null)g.kickTry=Object.fromEntries([[key,fo==='groundKick'||fo!=='groundCover'&&Math.random()<kickP(V)]]);
  want=g.kickTry[key]&&feet?'kick':'cover';}// steht sie an seinem Hals, nützt kein Tritt: dann Arme vor das Gesicht (auch bei erzwungenem Treten)
 else if(th?.kind==='come'){const key='c'+th.B.id+':'+g.ep;
  if(g.kind==='roll'&&g.cyc<g.rollN)want='roll';
  else{if(g.rollTry[key]==null){const kk=(feet||fo==='groundKick'&&d<0)&&(fo==='groundKick'||!fo&&Math.random()<kickP(V)*1.5);
    g.rollTry[key]=kk?'kick':fo==='groundRoll'||!fo&&g.rolls<1&&Math.random()<cl(.18+((st.agility||48)-40)*.008+((st.will??50)-50)*.004,.08,.6)?'roll':'cover';}
   want=g.rollTry[key]==='roll'&&th.d<60&&g.kind!=='roll'?'cover':g.rollTry[key];}}
 else if(th&&th.lv>=1)want='cover';
 else if(g.kind==='roll'&&g.cyc<g.rollN)want='roll';
 else{const B0=S.battle.actors.find(a=>a.katze&&!a.g.dead&&!a.fled),away=!B0||(V.x-B0.x)*G0.head(V)>-20,room=G0.head(V)>0?BX[1]-V.x:V.x-BX[0];
  if(g.crawlTry==null&&left>1.5&&(!B0||dist(B0,V)>120))g.crawlTry=fo==='groundCrawl'||!fo&&Math.random()<(V.down?.45:.55)+((st.will??50)-50)*.004;
  if(g.kind==='crawl'&&left>.9+G0.CYC[d<0?'scoot':'crawl']&&room>14&&(V.down?g.moved<60:g.moved<90))want='crawl';
  else if(g.crawlTry&&away&&room>30&&left>1.5&&g.moved<20)want='crawl';}
 // Am gehaltenen Mann rollt und kriecht er nicht weg (der Kampfkern hält ihn fest), er schützt sich
 {const h=holder(V);if((want==='roll'||want==='crawl')&&h&&!(h.mode==='pin'&&h.phase===0))want='cover';}// solange sie erst zum Hals geht, darf er noch wegrollen
 if(want!==g.kind){g.from=g.base||G0.lie(d);g.fk=0;g.kind=want;g.t=0;g.cyc=0;g.push=0;if(want!=='none')K.bgStats[want]=(K.bgStats[want]||0)+1;
  if(want==='roll'){g.rolls++;g.rollN=fo==='groundRoll'?3:2+(Math.random()<.4?1:0);g.ry=Math.sign(V.y-(th?.B.y??V.y))||(V.y<400?1:-1);if(V.y+g.ry*45>BY[1]||V.y+g.ry*45<BY[0])g.ry=-g.ry;g.rx=th?Math.sign(V.x-th.B.x)||1:0;}
}
 if(th&&(g.kind==='kick'||g.kind==='cover'&&th.kind==='over'))shot(th.B,V,g.kind);
 V.bgLeg=want==='wehr';// am gepackten Bein bleiben die Zielpunkte der Katze wie im Liegen des Spiels (katze-beinzug.js zieht daran)
 const tm=S.battle.time;
 G0.run(V,dt,{left,th:!!th,BX,BY,tar:G=>{
  if(G.kind==='kick'){// gespannt, bis die Katze heran ist; dann tritt er im Takt, die Beine stoßen zur Katze
   const near=th&&(th.kind==='over'||th.d<I.reachOf(th.B)+30),T=G0.KICK_T;if(!near){G.t=Math.min(G.t,.25*T);return G0.kick(.2,G.tr);}
   const u=(G.t%T)/T,n=Math.floor(G.t/T);if(u>.5&&G.kh!==n){G.kh=n;K.bgStats.kicks=(K.bgStats.kicks||0)+1;const w=G0.world(V);if(w&&th)I.staub(th.B,(w.fL.x+w.fR.x)/2,V.y+1,3,0);}
   G.kOut=G0.kickOut(u);return G0.kick(u,G.tr);}
  if(G.kind==='wehr'){const B0=th?.B,W=B0?wehrOf(G,B0,tm):null,s=W?tm-W.t:9;
   return G0.wehr(d,(B0?.part||'lsh')[0],W?{k:W.k,s}:null,tm+(V.seed||0));}
  return null;}});}
K.bodenStep=bodenStep;K.bgThreat=threat;K.bgLying=lying;
})();
