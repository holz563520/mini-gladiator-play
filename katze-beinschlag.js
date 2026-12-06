// WAS DIE DATEI TUT: Katzen KA14b, Beine wegschlagen (Gepard) in der Arena (Katzen-Kampf-Editor): die Katze holt Anlauf, rennt im vollen Galopp
// dicht an der Seite des Gladiators vorbei, schlägt ihm mit der Daumenkralle der nahen Vorderpranke das Schienbein weg, er stürzt nach vorn; sie bremst,
// wendet und packt ihn am Boden mit dem Würgebiss (vorhandenes Niederhalten 'pin'). Bauart G (Gepard, Königsgepard) wählt es von selbst, jede Katze per Knopf.
// Nur im Katzen-Kampf-Editor geladen (nach katze-kampf.js). Schalter KATZE.K.OPT.beinschlag, Adresse ?katzeBeinschlag=0. Werte sind Vorschläge (Regel 11, KA25).
// Echte Merkmale (Regel 7): Der Gepard jagt im Sprint, holt die Beute ein, schlägt im Lauf mit der Vorderpranke seitlich gegen Hinterlauf oder Kruppe
// und hakt mit der großen, nicht einziehbaren Daumenkralle (Afterkralle) ein; die Beute verliert das Gleichgewicht und überschlägt sich. Der Gepard
// bremst mit allen vier Pfoten und dem Schwanz, kehrt um und würgt sie mit einem Kehlbiss. Schwache Kiefer: ohne den Sturz gelingt ihm wenig.
(()=>{
const C=window.KATZE,K=C?.K,M=window.MG;if(!K||!K.I||!M)return;const I=K.I,S=M.s,cl=M.clamp;
const rnd=(a,b)=>a+Math.random()*(b-a),sm=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u);};
K.OPT.beinschlag=1;try{if(new URLSearchParams(location.search).get('katzeBeinschlag')==='0')K.OPT.beinschlag=0;}catch{}
// Startwerte (Vorschläge, gemessen am Gepard gegen Champion-Gladiatoren in Leder):
const TR={
 P:{G:.6},       // Wahl, wenn sie mit Anlauf auf ihn zukommt (Bauart G; statt Ansprung); andere Bauarten nur per Knopf
 ASK:1.2,        // so lange gilt eine Wahl (Sekunden), dann neu würfeln
 RUN:140,        // so viel Anlauf braucht sie (Bildpunkte), sonst holt sie erst Abstand
 MAXD:520,       // weiter weg wählt sie es nicht
  SIDE:16,       // seitlicher Versatz beim Vorbeirennen (Tiefe, Bildpunkte)
 OVER:110,       // so weit rennt sie über ihn hinaus, bevor sie bremst
 HX:13,          // Treffpunkt: so weit vor der ruhenden Vorderpfote (Katzenmaß)
 LEAD:.16,       // so lange vor dem Treffer holt die Pranke aus (Sekunden)
 FOLLOW:.16,     // so lange zieht die Kralle nach dem Treffer durch (Sekunden)
 VMIN:.55,       // mindestens so viel vom vollen Galopp beim Hieb, sonst bricht sie ab und versucht es erneut
 FALL:.78,       // Grundchance, dass er stürzt (Treffer vorausgesetzt)
 ARMOR:.1,       // Beinschutz am Schienbein: so viel weniger (der Haken wirkt über den Schwung, nicht über die Kralle)
 DMG:.3,         // Schaden: Anteil des Prankenhiebs (die Daumenkralle reißt nur)
 COOL:[3,5],     // Pause bis zum nächsten Versuch (Sekunden)
};K.TR_WERTE=TR;
const SHIN={lsh:'left shin',rsh:'right shin'};
const top=b=>C.GAITS.gallop.v*I.scaleOf(b)*b.P.pace;// voller Galopp in Bildpunkten je Sekunde (ohne Lahmen, ohne Klug-Zuschlag)
const armored=(T,p)=>(M.armorProtection?.(T.g,p)||0)>0;
function legOf(T,b){const L=['lsh','rsh'].filter(p=>!T.g.body[p]?.missing);if(!L.length)return null;// nahe Seite (zur Katze) bevorzugt, unbewehrtes Bein bevorzugt
 const w=L.map(p=>(armored(T,p)?.5:1));let x=Math.random()*(w[0]+(w[1]||0));return x<w[0]?L[0]:L[1]||L[0];}
const X={
 // Wahl im Anlauf (stepCat, Zustand approach): nur Bauart G von selbst
 want(b,T,d,dt){if(!K.OPT.beinschlag||!I.human(T)||I.fallen(T)||T.g.dead||b.energy<30||(b.trCool||0)>S.battle.time||K.lame(b)>.45)return false;
  const r=TR.P[b.P.bauart]||0;if(!r||d<TR.RUN*.8||d>TR.MAXD)return false;const t=S.battle.time;if(t-(b.trAsk??-9)<TR.ASK)return false;b.trAsk=t;// je Gelegenheit einmal würfeln
  if(Math.random()>=r*(b.charge?1.3:1))return false;return X.start(b,T);},
 start(b,T){if(!I.human(T)||I.fallen(T)||T.g.dead)return false;const part=legOf(T,b);if(!part)return false;
  I.state(b,'trip',0);b.part=part;b.targetId=T.id;b.victim=null;b.phase=I.dist(b,T)<TR.RUN?0:1;b.trT=0;b.trSide=null;b.trDir=null;b.trGap=null;b.trHit=null;b.trips=(b.trips||0)+1;b.energy-=10;b.charge=false;
  if(b.phase===0)I.log(b.g.name+' wheels away from '+T.g.name+' to get a run at him.');return true;},
 step,over,post,
};
K.TR=X;
K.ATTACKS.splice(K.ATTACKS.findIndex(a=>a[0]==='pounce')+1,0,['trip','Leg sweep','Beine wegschlagen','Holt Anlauf, rennt im vollen Galopp dicht an ihm vorbei und schlägt ihm mit der Daumenkralle das Schienbein weg. Er stürzt; sie bremst, wendet und packt ihn mit dem Würgebiss. Gepard von selbst, andere Katzen per Knopf.']);
function end(b,why,cool){I.releaseVictim(b);I.state(b,'approach');b.cool=rnd(.3,.6);b.trCool=(S.battle?.time||0)+(cool??rnd(...TR.COOL));if(why)I.log(why);}
function step(b,dt,t){const T=I.act(b.targetId),fig=b.fig;b.trT+=dt;
 if(!T||T.g.dead&&b.phase<3){end(b);return;}
 if(b.phase===0){// Anlauf holen: im Galopp weg (klug, weg von Gegnern und Wand), dann umdrehen
  if(!b.trGap)b.trGap=I.wegZiel(b,T,TR.RUN+60-I.dist(b,T)+40);const dd=Math.hypot(b.trGap.x-b.x,b.trGap.y-b.y);
  if(dd>16&&b.clock<2.5)I.head(b,b.trGap.x,b.trGap.y,'gallop',true);
  else{I.halt(b);if(I.faceTo(b,T)&&!fig.turn&&!fig.turnWant){if(I.dist(b,T)<TR.RUN*.7){end(b,null,1);return;}b.phase=1;b.clock=0;}}return;}
 if(b.phase===1||b.phase===2){// Sprint: Ziel liegt neben ihm und hinter ihm; sie rennt an seiner Seite vorbei
  if(I.fallen(T)){b.phase=3;b.clock=0;return;}
  if(b.trDir==null){b.trDir=T.x>=b.x?1:-1;b.trSide=(b.y<=T.y?-1:1);}
  const f=b.trDir,ty=cl(T.y+b.trSide*TR.SIDE,I.BY[0],I.BY[1]),tx=cl(T.x+f*TR.OVER,I.BX[0],I.BX[1]);I.head(b,tx,ty,'gallop',true);
  if(C.facing(fig)!==f&&!fig.turn&&!fig.turnWant&&b.clock>.3){end(b);return;}
  // Schienbein in Katzenmaß vor der Schulter; Treffpunkt HX vor der ruhenden Vorderpfote. Der Hieb beginnt LEAD Sekunden vorher, damit die Pranke im Trefferbild genau am Bein ist.
  const s=I.scaleOf(b),wp=I.worldPoint(T,b.part),ah=(wp.x-b.x)*f/s,Cc=I.curOf(fig),hx=Cc.wx+TR.HX,v=(fig.v||0)/s;b.trAh=ah;b.trHx=hx;
  if(b.phase===1){
   if(ah<hx-8||b.clock>4.5){I.log(b.g.name+' overshoots '+T.g.name+' and has to come round again.');b.phase=3;b.clock=0;b.trMiss=true;return;}
   if(ah<=hx+v*TR.LEAD&&Math.abs(T.y-b.y)<34&&!fig.turn){if((fig.v||0)<top(b)*TR.VMIN){b.trSlow=(b.trSlow||0)+1;I.log(b.g.name+' has not the speed yet and veers off.');b.phase=3;b.clock=0;b.trMiss=true;return;}
    b.phase=2;b.clock=0;b.struck=false;b.trV=fig.v||0;b.trLead=Math.max(.04,(ah-hx)/Math.max(1,v));}
   return;}
  // Hieb im Lauf: die nahe Vorderpranke schlägt vor das Schienbein und hakt mit der Daumenkralle ein, dann zieht sie durch nach hinten
  b.aimPt={x:ah,y:cl((wp.y-b.y)/s,-96,-2)};
  if(!b.struck&&(ah-v*dt<=hx||b.clock>=b.trLead+.05)){/* v·dt: so weit rückt die Katze in diesem Bild noch vor (animate), dann liegt das Bein genau am Treffpunkt */b.struck=true;b.trAt=b.clock;b.trQ=null;b.trWp={x:wp.x,y:wp.y};const ok=I.strike(b,T,'swipe',b.P.swipe*TR.DMG*rnd(.85,1.15),b.part);b.trHit=ok;
   if(ok&&!T.g.dead){const q=cl(b.trV/top(b),0,1.3),st=T.g.stats||{},p=cl(TR.FALL*(.6+.5*q)-(armored(T,b.part)?TR.ARMOR:0)-((st.agility||48)-48)*.004+.15*cl(b.P.mass/Math.max(40,T.g.weight||80)-.6,-.5,1),.1,.92);
    if(Math.random()<p){M.knockdown(T,'Legs swept from under him by '+b.g.name,3.4);I.bestSide(b,T);T.kx=(T.kx||0)+f*cl(30+b.trV*.12,30,90);T.ky=(T.ky||0)-b.trSide*6;b.trFell=(b.trFell||0)+1;b.victim=T.id;
     I.staub(b,T.x,T.y+2,12,f*80);I.log(b.g.name+' flashes past and hooks '+T.g.name+"'s "+SHIN[b.part]+' with its dewclaw. He goes down face first.');}
    else I.log(b.g.name+' rakes '+T.g.name+"'s "+SHIN[b.part]+' in passing. He staggers and stays up, out of sheer spite.');}
   else if(!T.g.dead)I.log(b.g.name+' swipes at '+T.g.name+"'s legs in passing and catches nothing but air.");}
  if(b.struck&&b.clock>=b.trAt+TR.FOLLOW){b.phase=3;b.clock=0;}
  return;}
 // Phase 3: weiterlaufen, bremsen, wenden; liegt er, an die Kehle (Würgebiss), sonst neu ansetzen
 if(b.clock<.18&&(fig.v||0)>top(b)*.3){const f=b.trDir||C.facing(fig);I.head(b,cl(b.x+f*60,I.BX[0],I.BX[1]),b.y,'gallop',true);return;}
 I.halt(b);if((fig.v||0)>6&&b.clock<3)return;
 if(T&&!T.g.dead&&I.fallen(T)&&(!T.pinnedBy||T.pinnedBy===b.id)){I.state(b,'pin');b.victim=T.id;T.pinnedBy=b.id;b.wantHold='pin';I.log(b.g.name+' skids round and is at '+T.g.name+"'s throat before he can rise.");return;}
 end(b,null,b.trMiss?rnd(.8,1.4):null);}
// Nachführen nach dem Laufschritt (aus animate, nach C.step und dem Weiterrücken): im Galopp wandert die Pfote in jedem Bild ein großes Stück im Schrittzyklus,
// und die Katze rückt um ein ganzes Stück vor. Darum hier mit dem neuen Zyklus und der neuen Lage Pranke ans Schienbein nachführen und das Skelett neu rechnen
// (nur im Hiebfenster, rund 15 Bilder je Hieb, je bis zu vier Skelettrechnungen).
function post(b,t){if(b.phase!==2||!(b.trE>.005))return;const fig=b.fig,O=fig.over,T=I.act(b.targetId);if(!O||!T)return;
 const s=I.scaleOf(b),f=C.facing(fig),hx=b.trHx;let Tq;
 if(b.struck&&b.trQ&&(I.fallen(T)||b.trAt!==b.clock)){// nach dem Treffer: die Kralle bleibt am Bein und gleitet mit ihm nach hinten (stürzt er, nicht in die neue Liegelage springen)
  Tq={x:Math.max(b.trQ.x+((T.x-b.x)*f-b.trRel)/s,hx-14),y:b.trQ.y+3*sm((b.clock-b.trAt)/TR.FOLLOW)};}
 else{const wp=b.trAt===b.clock&&b.trWp?b.trWp:I.worldPoint(T,b.part),A={x:(wp.x-b.x)*f/s,y:cl((wp.y-b.y)/s,-96,-2)};b.aimPt=A;Tq={x:cl(A.x,hx-14,b.struck?A.x:hx+6),y:A.y};
  if(b.struck){b.trQ=Tq;b.trRel=(T.x-b.x)*f;}}
 b.trTq=Tq;fig.over=O;const w=b.trE,MC=I.MC,n0=O.nx||0,m0=O.ny||0;// wie refine, aber ohne Grenze je Schritt: im Galopp liegt die Pfote im Zyklus weit vorn oder hinten
 O.nx=n0;O.ny=m0;let nx=n0,ny=m0;for(let i=0;i<5;i++){O.nx=nx;O.ny=ny;const R=C.rig(fig,t),l=R.legs[3],px=l.fx+MC*Math.cos(l.ang),py=l.fy-MC*Math.sin(l.ang),ex=Tq.x-px,ey=Tq.y-py;if(Math.abs(ex)+Math.abs(ey)<.3)break;nx+=ex;ny+=ey;}
 // weich ein- und ausblenden: Lauf (gs.nx, ohne Pranke am Ziel) bis Ziel, Gewicht w
 const g0=b.trG||{nx:0,ny:0};O.nx=g0.nx+(nx-g0.nx)*w;O.ny=g0.ny+(ny-g0.ny)*w;fig._R=C.rig(fig,t);}
// ---- Haltung (fig.over): Kopf flach voraus, Ohren an; beim Hieb holt die nahe Vorderpranke seitlich aus und schlägt tief ans Schienbein (Krallen draußen)
function over(b,O,t){const fig=b.fig,SH=b.P.SH,ph=b.phase;
 if(ph===1){const e=sm(b.clock/.3);O.ne=-.14*e;O.he=.05*e;O.ear=-.7*e;O.lash=.4*e;O.mus=.6*e;return;}
 if(ph===2){const L=b.trLead||.1;
  // ausholen bis zum Treffer, im Trefferbild genau am Schienbein, danach zieht die Kralle mit dem Bein nach hinten durch und lässt los (Lage der Pranke: post)
  const pre=b.struck?1:sm(b.clock/L),pst=b.struck?sm((b.clock-b.trAt)/TR.FOLLOW):0,e=pre*(1-pst);b.trE=e;b.trG={nx:0,ny:0};
  O.na=.9*e;O.claws=Math.max(e,pre*(1-sm((b.clock-(b.trAt||9))/.3)));O.ne=-.1;O.he=.08*e;O.ear=-1;O.lip=.6*e;O.mouth=.25*e;O.lash=1;O.mus=e;O.p=-.04*e;return;}
 if(ph===3){const e=1-sm(b.clock/.6);O.ear=-.6*e;O.lash=.8*e;O.hy=2*e;O.tdx=3*e;}// bremst tief, Schwanz steuert
 else if(ph===0){O.ear=-.5;O.lash=.6;}}
})();
