// WAS DIE DATEI TUT: Katzen KA15, Sprung ins Gesicht (Luchs und Kleinkatzen) in der Arena (Katzen-Kampf-Editor): die kleine Katze duckt sich kurz,
// springt steil hoch an den Kopf des Gladiators, krallt sich mit beiden Vorderpranken in Gesicht und Kopf, beißt ins Gesicht und tritt mit den
// Hinterläufen gegen die Brust; er reißt sie herunter oder schlägt sie weg, sonst lässt sie nach ein, zwei Sekunden los, springt ab und kommt wieder.
// Bauart H (Luchs, Karakal, Serval, Rotluchs, Ozelot) wählt es von selbst, jede Katze bis 60 kg per Knopf (schwerere springen stattdessen normal an).
// Nur im Katzen-Kampf-Editor geladen (nach katze-kampf.js). Schalter KATZE.K.OPT.gesicht, Adresse ?katzeGesicht=0. Werte sind Vorschläge (Regel 11, KA25).
// Echte Merkmale (Regel 7): Luchs, Karakal und Serval sind Springer (der Karakal holt Vögel aus der Luft, der Serval springt drei Meter hoch). Gegen
// ein großes Tier, das sie nicht umwerfen können, springen sie an Kopf und Hals, halten sich mit den Vorderkrallen fest, beißen zu und schlagen mit den
// Hinterpfoten; ein Mensch reißt sie mit den Händen herunter. Wenig Gewicht, wenig Kraft: es geht um Augen, Gesicht und Angst, nicht um den Sturz.
(()=>{
const C=window.KATZE,K=C?.K,M=window.MG;if(!K||!K.I||!M)return;const I=K.I,S=M.s,cl=M.clamp;
const rnd=(a,b)=>a+Math.random()*(b-a),sm=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u);},lerp=(a,b,t)=>a+(b-a)*t;
K.OPT.gesicht=1;try{if(new URLSearchParams(location.search).get('katzeGesicht')==='0')K.OPT.gesicht=0;}catch{}
// Startwerte (Vorschläge, gemessen an Luchs, Karakal und Serval gegen Gladiatoren der Stufe 2 in Leder):
const FJ={
 P:{H:.55},      // Wahl, wenn er in Sprungweite steht (Bauart H); andere Bauarten nur per Knopf
 ASK:1,          // so lange gilt eine Wahl (Sekunden), dann neu würfeln
 MIN:40,MAX:150, // Abstand (Bildpunkte), aus dem sie springt; näher holt sie erst Abstand, weiter weg kommt sie heran
 KG:60,          // schwerer als das: per Knopf ein gewöhnlicher Ansprung
 CROUCH:.34,     // ducken, Hinterteil wackelt
 FLY:.3,         // Flug bis ans Gesicht
 HOLD:[1.3,2.4], // so lange hält sie sich höchstens fest
 TICK:.34,       // Takt der Treffer am Gesicht (Krallen, Biss, Hinterläufe abwechselnd)
 CLAW:.42,BITE:.5,RAKE:.3, // Schaden: Anteil von Prankenhieb bzw. Biss
 TEAR:.07,       // Grundchance je halbe Sekunde, dass er sie herunterreißt (dazu Kraft und Gewicht)
 OFF:.9,         // so viel vom Unterbrechungswert reißt sie herunter (Treffer, die sie am Kopf einsteckt)
 COOL:[3,5],     // Pause bis zum nächsten Sprung ins Gesicht (Sekunden)
};K.FJ_WERTE=FJ;
const MC=I.MC;
const X={
 want(b,T,d,dt){if(!K.OPT.gesicht||!I.human(T)||I.fallen(T)||T.g.dead||b.energy<25||(b.fjCool||0)>S.battle.time||K.lame(b)>.45)return false;
  const r=FJ.P[b.P.bauart]||0;if(!r||d<FJ.MIN||d>FJ.MAX||b.katze.weight>FJ.KG)return false;const t=S.battle.time;if(t-(b.fjAsk??-9)<FJ.ASK)return false;b.fjAsk=t;
  if(Math.random()>=r)return false;return X.start(b,T);},
 start(b,T){if(!I.human(T)||I.fallen(T)||T.g.dead)return false;
  if(b.katze.weight>FJ.KG){I.state(b,'pounce',7);b.targetId=T.id;b.wantLeap=true;b.forcedLeap=true;I.log(b.g.name+' is far too heavy to hang off anybody\'s face, and simply springs at '+T.g.name+'.');return true;}
  I.state(b,'faceleap',0);b.targetId=T.id;b.victim=null;b.phase=0;b.fjThrown=false;b.fjHit=0;b.fjNext=0;b.fjK=null;b.fjSeq=0;b.faceLeaps=(b.faceLeaps||0)+1;b.energy-=12;
  b.fjHold=rnd(...FJ.HOLD);b.fjWait=0;b.fjDir=null;b.fjAX=null;return true;},
 step,over,
};
K.FJ=X;
K.ATTACKS.splice(K.ATTACKS.findIndex(a=>a[0]==='pounce')+1,0,['faceleap','Leap at the face','Sprung ins Gesicht','Duckt sich kurz, springt steil an den Kopf, krallt sich mit beiden Vorderpranken in Gesicht und Kopf, beißt ins Gesicht und tritt mit den Hinterläufen gegen die Brust. Er reißt sie herunter, sonst springt sie nach ein, zwei Sekunden ab. Luchs und Kleinkatzen von selbst, andere Katzen bis 60 kg per Knopf.']);
function end(b,cool){I.releaseVictim(b);I.state(b,'approach');b.cool=rnd(.3,.6);b.fjCool=(S.battle?.time||0)+(cool??rnd(...FJ.COOL));}
// Haltepunkt: wo die Katze steht (x, y), damit ihr Kopf am Gesicht liegt; aus der Haltung des letzten Bildes (b.fjAX, b.fjZ aus over)
function attach(b,T){const f=b.fjDir||C.facing(b.fig);return {x:b.fjAX??(T.x-f*30),y:T.y+1.5};}
function step(b,dt,t){const T=I.act(b.targetId),fig=b.fig;
 if(!T||!K.OPT.gesicht&&b.phase<2){end(b,1);return;}
 if(b.phase===0){// ducken: steht ihm zugewandt, Hinterteil wackelt
  const d=I.dist(b,T);I.halt(b);if(T.g.dead||I.fallen(T)){end(b,1);return;}
  if(!I.faceTo(b,T)||fig.turn||fig.turnWant){b.clock=0;b.fjWait=(b.fjWait||0)+dt;if(b.fjWait>2)end(b,1);return;}
  if(d<FJ.MIN*.7){I.backTo(b,b.x-(T.x-b.x)/(d||1)*30,b.y);b.clock=0;return;}
  if(d>FJ.MAX+40){I.head(b,T.x,T.y,'trot');b.clock=0;return;}
  if(b.clock>=FJ.CROUCH){b.phase=1;b.clock=0;b.fjDir=C.facing(fig);b.fjX0=b.x;b.fjY0=b.y;C.sound?.('hiss',b);I.log(b.g.name+' goes straight up at '+T.g.name+"'s face.");}
  return;}
 if(b.phase===1){// Flug: der Körper wandert in der Luft zum Haltepunkt (folgt dem Gladiator), die Pfoten rutschen nicht
  I.halt(b);const A=attach(b,T),u=sm(b.clock/FJ.FLY);b.x=lerp(b.fjX0,A.x,u);b.y=lerp(b.fjY0,A.y,u);
  if(b.clock>=FJ.FLY){b.x=A.x;b.y=A.y;
   if(T.g.dead||I.fallen(T)){b.phase=3;b.clock=0;return;}
   const ok=I.strike(b,T,'swipe',b.P.swipe*FJ.CLAW*rnd(.85,1.15),'head');
   if(ok&&!T.g.dead){b.phase=2;b.clock=0;b.faceClings=(b.faceClings||0)+1;b.fjNext=FJ.TICK*.6;b.fjOff=0;b.victim=T.id;T.fjOn=b.id;
    I.log(b.g.name+' lands on '+T.g.name+"'s face with all four sets of claws. He finds out what it weighs, which is not the problem.");}
   else{b.phase=3;b.clock=0;b.fjMiss=true;if(!T.g.dead)I.log(T.g.name+' gets an arm up. '+b.g.name+' bounces off it and drops to the sand.');}}
  return;}
 if(b.phase===2){// festgekrallt: folgt seinem Kopf, Treffer im Takt, er reißt sie herunter
  I.halt(b);const A=attach(b,T);b.x=A.x;b.y=A.y;
  if(T.g.dead||I.fallen(T)){b.phase=3;b.clock=0;if(T.fjOn===b.id)delete T.fjOn;return;}
  if(b.clock>=b.fjNext){b.fjNext+=FJ.TICK*rnd(.85,1.15);const k=['claw','bite','claw','rake'][b.fjSeq++%4];b.fjBeat=b.clock;b.fjBeatK=k;
   if(k==='claw')I.strike(b,T,'swipe',b.P.swipe*FJ.CLAW*rnd(.85,1.15),'head');
   else if(k==='bite')I.strike(b,T,'bite',b.P.bite*FJ.BITE*rnd(.85,1.15),'head');
   else I.strike(b,T,'swipe',b.P.swipe*FJ.RAKE*rnd(.85,1.15),'chest');}
  // er reißt sie herunter: je halbe Sekunde, nach Kraft des Gladiators und Gewicht der Katze
  b.fjTear=(b.fjTear||0)+dt;let off=false;
  if(b.fjTear>=.5){b.fjTear=0;const st=T.g.stats||{},p=cl(FJ.TEAR+((st.strength||48)-48)*.005+.08*cl(1-b.katze.weight/40,-.5,1),.03,.45);if(Math.random()<p)off=true;}
  if(off||b.fjOff>=b.P.interrupt*FJ.OFF){b.phase=3;b.clock=0;b.fjThrown=true;b.faceThrown=(b.faceThrown||0)+1;if(T.fjOn===b.id)delete T.fjOn;
   I.log(off?T.g.name+' gets both hands into '+b.g.name+"'s fur and tears it off his face. Some of the face comes with it.":T.g.name+' beats '+b.g.name+' off his head.');return;}
  if(b.clock>=b.fjHold){b.phase=3;b.clock=0;if(T.fjOn===b.id)delete T.fjOn;I.log(b.g.name+' kicks off '+T.g.name+"'s chest and is gone before he can see again.");}
  return;}
 // Phase 3: herunter (abgesprungen, abgeworfen oder vorbei): rückwärts vom Gladiator weg, landet auf allen vieren
 I.halt(b);const D3=b.fjThrown?.42:.32,f=b.fjDir||C.facing(fig);
 if(b.clock<D3){b.x=cl(b.x-f*(b.fjThrown?120:85)*dt,I.BX[0],I.BX[1]);return;}
 if(T&&T.fjOn===b.id)delete T.fjOn;
 if(T&&!T.g.dead&&!b.fjThrown&&!b.fjMiss){I.state(b,'dodge',.5);b.from=T.id;b.retort=T.id;b.retortUntil=t+1.6;b.fjCool=t+rnd(...FJ.COOL);return;}
 b.fjMiss=false;end(b,b.fjThrown?rnd(2,3.5):null);}
// Treffer an der Katze, während sie am Gesicht hängt (aus afterHit-Nähe: katze-kampf.js ruft K.FJ.hit)
X.hit=(b,wd)=>{if(b.mode==='faceleap'&&b.phase===2)b.fjOff=(b.fjOff||0)+wd;};
// ---- Haltung (fig.over): aufgerichtet am Gesicht, Pranken in Gesicht und Kopf, Maul am Gesicht, Hinterläufe treten gegen die Brust
function clingPose(b,O,t,T,w){const fig=b.fig,SH=b.P.SH,Cc=I.curOf(fig),s=I.scaleOf(b),f=b.fjDir||C.facing(fig);
 O.p=1.12*w;O.bend=-1*w;O.ta=.5*w;O.ne=.1*w;O.he=-.05*w;
 // Lage ohne Hub: daraus Hub und Haltepunkt, damit der Kopf am Gesicht liegt
 fig.over=O;const R0=C.rig(fig,t),wp=I.worldPoint(T,'head');
 const z=Math.max(0,R0.hcy-(wp.y-b.y)/s-1.2);b.fjAX=wp.x-f*(R0.hcx+.6)*s;b.fjZ=z;return {Cc,s,f,wp,z};}
function over(b,O,t){const fig=b.fig,ph=b.phase,T=I.act(b.targetId);if(!T)return;
 if(ph===0){const e=sm(b.clock/.15),wg=sm((b.clock-.12)/.08)*Math.sin(t*34);O.hy=3.2*e;O.ne=-.12*e;O.he=.06*e;O.hx=-1.4*e+.7*wg;O.ear=-.6*e;O.lash=.7*e;O.lip=.5*e;O.mus=.8*e;clingPose(b,{},t,T,1);return;}// Haltepunkt schon im Ducken bereit
 const u=ph===1?sm(b.clock/FJ.FLY):ph===2?1:1-sm(b.clock/(b.fjThrown?.42:.32)),G=clingPose(b,O,t,T,u),arc=ph===1?7*Math.sin(Math.PI*cl(b.clock/FJ.FLY,0,1)):ph===3?4*Math.sin(Math.PI*cl(b.clock/.36,0,1)):0;
 O.z=G.z*u+arc;
 // Pranken: die nahe ins Gesicht, die ferne oben an den Kopf; Ziel in Einheiten des Skeletts (mit Hub, wie das Skelett rechnet)
 const Tp={x:(G.wp.x-b.x)*G.f/G.s+.4,y:(G.wp.y-b.y)/G.s+1.6},Tf={x:Tp.x-1.2,y:Tp.y-3.2},Tm={x:Tp.x-.6,y:Tp.y+.4};
 const beat=b.fjBeat!=null&&ph===2?sm((b.clock-b.fjBeat)/.06)*(1-sm((b.clock-b.fjBeat-.06)/.18)):0,bk=b.fjBeatK;
 const Cc=G.Cc;O.nx=(Tp.x-1-Cc.wx)*u;O.ny=(Tp.y-MC-Cc.wy+O.z)*u;O.na=.3*u;O.fx=(Tf.x-1-Cc.wx)*u;O.fy=(Tf.y-MC-Cc.wy+O.z)*u;O.fa=.2*u;
 O.claws=u;O.ear=-1*u;O.lip=u;O.mouth=(.35+(bk==='bite'?.45*beat:.1*Math.sin(t*13)))*u;O.lash=u;O.mus=u;
 if(ph===2){if(bk==='claw'){O.ny-=1.4*beat;O.nx+=.6*beat;}O.he+=.08*Math.sin(t*26)*.5;
  const kick=bk==='rake'?beat:.25*(Math.sin(t*11)*.5+.5);O.tdx=(5+9*kick);O.tdy=-(3+5*kick);O.ax=(5+7*kick);O.ay=2;}
 else{O.tdx=4*u;O.tdy=-2*u;}
 if(ph===1||ph===2){I.refine(b,O,t,u,Tm,Tp);I.refine(b,O,t,u,Tm,Tp);}
 // Prüfwert: Abstand der nahen Pfote zur Stelle im Gesicht (Einheiten), nur festgekrallt
 if(ph===2){fig.over=O;const R=C.rig(fig,t),l=R.legs[3];b.fjK=Math.hypot(l.fx+MC*Math.cos(l.ang)-Tp.x,l.fy-MC*Math.sin(l.ang)-Tp.y);}}
})();
