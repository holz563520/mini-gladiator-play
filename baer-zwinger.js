'use strict';
// =====================================================================================================
// BÄREN · ZWINGER (B7, BAER_FAHRPLAN.md): Gewölbe mit zwei großen Käfigen, ein Bär je Käfig, gezeichnet mit dem Bärenzeichner (dist/baer.js).
// Vorlage: dist/hund-zwinger.js (Gewölbe, Gitter vorn, Reste früherer Gegner, Verhalten nach Wildheit, Mut, Ausdauer).
// Anders als beim Hund: der Bär wendet sichtbar über die Vorderansicht (Regel 11), darum kein Umweg durchs Hinterzimmer.
// Verhalten: auf und ab laufen, Kopf pendeln, sitzen, auf dem Rücken liegen, eingerollt schlafen, aufgerichtet am Gitter,
// am Gitter rütteln, Rücken am Pfosten schubbern, Pfoten lecken, fressen (Fisch, Knochen, Honigtopf), trinken, wittern,
// brummen, brüllen, gähnen, sich schütteln. Jedes Verhalten ist eine kurze Folge (hingehen, wenden, Haltung, Hauptteil, aufräumen);
// Zusätze auf die Haltung (a.over) blenden weich ein und aus, Haltungen und Wenden laufen über BAER.pose/BAER.turn (weich, Füße fest).
// Reine Darstellung, kein Spielzustand. Texte im Bild Englisch, Bedienung im Editor Deutsch. Laute: BAER.playSound (kommt mit B8).
// Notausschalter: ?baerKaefig=0 (Käfig zeigt nur stehende Bären, kein Verhalten). Hintergrund einmal vorgezeichnet (kostet je Bild nichts).
// =====================================================================================================
(()=>{
const B=window.BAER;if(!B)return;
const TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,sm=u=>{u=cl(u,0,1);return u*u*(3-2*u);};
const AUS=typeof location!=='undefined'&&/[?&]baerKaefig=0/.test(location.search);
const Z={cages:[],t:0,last:0,visible:true,auto:!AUS,aus:AUS};B.zwinger=Z;
// Verhalten: de (Editor), en (Schild im Käfig), Dauer des Hauptteils [von, bis] in Sekunden
const ACTS={
 pace:{de:'Auf und ab laufen',en:'paces up and down'},sway:{de:'Kopf pendeln',en:'sways its head',dur:[5,8]},
 sit:{de:'Sitzen',en:'sits',dur:[5,9]},back:{de:'Auf dem Rücken liegen',en:'lies on its back',dur:[5,8]},
 sleep:{de:'Eingerollt schlafen',en:'sleeps curled up',dur:[9,15]},barsup:{de:'Aufgerichtet am Gitter',en:'stands at the bars',dur:[3.5,5.5]},
 rattle:{de:'Am Gitter rütteln',en:'rattles the bars',dur:[2.6,4]},rub:{de:'Rücken am Pfosten schubbern',en:'scratches its back on the post',dur:[5,8]},
 lick:{de:'Pfoten lecken',en:'licks its paws',dur:[4,7]},fish:{de:'Fressen: Fisch',en:'eats a fish',dur:[6,9]},
 bone:{de:'Fressen: Knochen',en:'gnaws a bone',dur:[6,10]},honey:{de:'Fressen: Honigtopf',en:'raids the honey pot',dur:[6,9]},
 bamboo:{de:'Fressen im Sitzen: Bambus',en:'eats bamboo sitting down',dur:[8,12]},fruit:{de:'Fressen im Sitzen: Früchte',en:'eats fruit sitting down',dur:[6,9]},// B11
 drink:{de:'Trinken',en:'drinks',dur:[3.5,5.5]},scent:{de:'Wittern',en:'scents the air',dur:[4,6]},
 hum:{de:'Brummen',en:'grumbles',dur:[3,5]},roar:{de:'Brüllen',en:'roars',dur:[3,4]},
 yawn:{de:'Gähnen',en:'yawns',dur:[3.4,3.4]},shake:{de:'Sich schütteln',en:'shakes itself off',dur:[1.5,1.9]}};
Z.ACTS=ACTS;
// Schwarzer Humor am Messingschild (je Käfig fest)
const PLATES=['Do not feed. Especially not with fingers.','Previous keeper: see floor.','Hugs available. Once.','Vegetarian on Tuesdays. Today is not Tuesday.',
 'Rubs its back on posts. And on keepers.','Honey only. The gladiator was a misunderstanding.','Please do not tap the bars. It taps back.'];
function weights(D,last){const s=D.stats,w=s.wild/100,m=s.mut/100,au=s.ausdauer/100;
 const W={pace:.6+w*1.8,sway:.3+w*.8,sit:1.3,back:.4+(1-w)*.7,sleep:.7+(1-au)*1.4,barsup:.5+m*.8,rattle:.2+w*1.4+m*.4,rub:.8,lick:.8,
  fish:.6,bone:.6,honey:.5,drink:.8,scent:.9,hum:.5+(1-m)*.4,roar:.2+w*1.1+m*.6,yawn:.5,shake:.4};
 if(last)W[last]*=.12;if(last==='sleep'||last==='back'){W.yawn+=2.5;W.shake+=1.5;W.sit+=1;}if(last==='drink')W.shake+=1;
 if(last==='rattle'||last==='roar')W.pace+=1;
 // B11: Panda frisst fast nur Bambus und sitzt dabei, der Brillenbär sitzt und frisst Früchte; andere Sorten wählen das nie von selbst
 const ba=B.breed(D.breed)?.bauart;if(ba==='D'){W.bamboo=2.6;W.fish*=.2;W.bone*=.2;W.sit+=.6;W.pace*=.6;}else if(ba==='C'){W.fruit=1.5;W.fish*=.6;}
 return W;}
Z.weights=weights;// für Tests
function pickW(W){let tot=0;for(const k in W)tot+=W[k];let r=Math.random()*tot;for(const k in W){r-=W[k];if(r<=0)return k;}return 'sit';}

// ---------------------------------------------------------------- Käfig und Bär
function actor(D,i){const a=B.actor(D,'stand');a.facing=i%2?-1:1;a.dist=0;a.pace=.8;a.v=0;a.over=null;return a;}
Z.setBears=function(list){Z.cages=[0,1].map(i=>{const D=list[i],old=Z.cages[i];if(!D)return null;if(old&&old.D===D)return old;
 const c={D,a:actor(D,i),seed:(D.seed%9973)+i*7919,i,steps:[],act:null,flip:1,shakeT:0,dust:[],food:null};c.plate=PLATES[c.seed%PLATES.length];return c;});};
// Maße eines Bären in Käfig-Einheiten (Bär-Einheit × Größe): vorn (Kopf), hinten (Kruppe), aufgerichtet die Pranke
function ext(c){const a=c.a,sz=a.P.sz,SH=a.SH||B.shapeOf(a.bear),st=B.poseSet('stand',SH),re=B.poseSet('rear',SH);
 return {front:(st.hx+SH.L+SH.neck+16*SH.headS)*sz,back:(-st.hx+15*SH.bulk)*sz,paw:(re.wx+5)*sz,sz};}
const X=a=>(a.dist||0)*a.P.sz;
// ---------------------------------------------------------------- Folgen: Schritte nacheinander
// {walk:x} hingehen (wendet über vorn, wenn nötig) · {face:f} wenden · {back:x} rückwärts · {up:x} aufrecht gehen · {pose:m} Haltung
// {main:[lo,hi],fn} Hauptteil mit weichem Ein- und Ausblenden · {roll:s} auf den Rücken rollen (s=-1) oder zurück (1, gilt als Aufräumen)
function plan(c,k){const a=c.a,H=c.H,E=ext(c),f=a.facing||1,s=Math.random()<.5?-1:1,A=ACTS[k],D=A.dur||[4,6],S=[];
 const side=X(a)>0?1:-1,near=Math.abs(X(a))>H*.3?side:s;// nahe Seite bevorzugen
 c.food=null;
 switch(k){
 case 'pace':{const n=2+Math.floor(Math.random()*3);let d=X(a)>0?-1:1;for(let i=0;i<n;i++){S.push({walk:d*(H-6-E.front)});d=-d;}break;}
 case 'sway':S.push({pose:'stand'},{main:D,fn:'sway'});break;
 case 'sit':S.push({pose:'sit'},{main:D,fn:'sit'});break;
 case 'back':S.push({walk:cl(X(a),-H*.4,H*.4)},{pose:'lie'},{roll:-1},{main:D,fn:'back'},{roll:1,clean:true});break;
 case 'sleep':S.push({walk:near*(H*.35)},{pose:'lie'},{main:D,fn:'sleep'});break;
 case 'barsup':case 'rattle':S.push({walk:near*(H-3-E.front)},{face:near},{pose:'rear'},{up:near*(H-2-E.paw)},{main:D,fn:k});break;
 case 'rub':S.push({walk:near*(H-3-E.front)},{face:-near},{back:near*(H-2-E.back)},{pose:'rear'},{main:D,fn:'rub'},{pose:'stand',clean:true});break;
 case 'lick':S.push({pose:'sit'},{main:D,fn:'lick'});break;
 case 'drink':{const tx=-H+16*E.sz;S.push({walk:tx+(E.front-6*E.sz)},{face:-1},{main:D,fn:'drink'});break;}
 case 'fish':case 'bone':{const fx=H*.3;S.push({walk:fx-f*0},{pose:'lie'},{main:D,fn:k,food:k});break;}
 case 'honey':{S.push({walk:H*.05},{pose:'sit'},{main:D,fn:'honey',food:'honey'});break;}
 case 'bamboo':case 'fruit':S.push({pose:'sit'},{main:D,fn:k,food:k});break;
 case 'scent':S.push({pose:'rear'},{main:D,fn:'scent'});break;
 case 'hum':S.push({main:D,fn:'hum'});break;
 case 'roar':S.push({pose:Math.random()<.45?'rear':'stand'},{main:D,fn:'roar'});break;
 case 'yawn':S.push({main:D,fn:'yawn'});break;
 case 'shake':S.push({pose:'stand'},{main:D,fn:'shake'});break;}
 return S;}
function start(c,k){c.act=k;c.steps=plan(c,k);c.cur=null;c.pending=null;}
// Von Hand auslösen: das laufende Verhalten blendet aus und räumt auf (z. B. vom Rücken zurückrollen), dann kommt das neue
Z.trigger=function(i,k){const c=Z.cages[i];if(!c||!ACTS[k]||Z.aus)return;c.pending=k;const s=c.cur;
 if(s&&s.main&&s.t1>Z.t+.45)s.t1=Z.t+.45;if(s&&(s.walk!=null||s.up!=null||s.back!=null))s.abort=true;};
// Bremsweg des Bären (gleiche Formel wie BAER.step), in Käfig-Einheiten
function brake(a){const v=a.v||0,hs=Math.sqrt(cl(a.bear.weight/400,.3,2)),acc=(30+.6*v)/hs*1.3;return v*v/(2*acc)*a.P.sz;}
function walkTo(c,x,mode){const a=c.a,dx=x-X(a),dir=Math.sign(dx)||1,fw=mode!=='back';
 if(mode==='up'){if(Math.abs(dx)<2||dir!==(a.facing||1)){B.go(a,null);return a.v<1;}if(Math.abs(dx)<=brake(a)+.5)B.go(a,null);else B.go(a,'up');return false;}
 if(Math.abs(dx)<4){B.go(a,null);if(a.v<1){a.back=false;return true;}return false;}
 const want=fw?dir:-dir;// rückwärts schaut er vom Ziel weg
 if(want!==(a.facing||1)){B.go(a,null);if(a.v<1&&!a.turn&&!a.turnWant)B.turn(a);return false;}
 if(a.turn||a.turnWant)return false;
 if(!fw&&!a.back){if(a.v<1)a.back=true;else{B.go(a,null);return false;}}
 if(fw&&a.back){B.go(a,null);if(a.v<1)a.back=false;return false;}
 if(Math.abs(dx)<=brake(a)+1)B.go(a,null);else B.go(a,'walk');return false;}
function stepCage(c,dt){const a=c.a,t=Z.t;
 if(Z.aus){a.over=null;B.step(a,dt,t);B.rig(a,t);return;}
 if(!c.cur){if(c.steps.length)c.cur=c.steps.shift(),c.cur.t0=t;
  else if(c.pending)start(c,c.pending);else if(Z.auto)start(c,pickW(weights(a.bear,c.act)));}
 const s=c.cur;let done=false;
 if(s){if(c.pending&&!s.clean&&s.main==null&&s.roll==null)s.abort=true;
  if(s.abort){B.go(a,null);if(a.v<1&&!a.turn){a.back=false;done=true;}}
  else if(s.walk!=null)done=walkTo(c,cl(s.walk,-c.H,c.H));
  else if(s.back!=null)done=walkTo(c,cl(s.back,-c.H,c.H),'back');
  else if(s.up!=null){if(a.mode!=='rear'){B.pose(a,'rear');done=false;}else done=walkTo(c,cl(s.up,-c.H,c.H),'up')&&!B.moving(a);if(t-s.t0>6)done=true,B.go(a,null);}
  else if(s.face!=null){if((a.facing||1)===s.face&&!a.turn&&!a.turnWant)done=true;else if(!a.turn&&!a.turnWant&&a.v<1)B.turn(a);}
  else if(s.pose){B.pose(a,s.pose);done=a.mode===s.pose&&!B.moving(a)&&a.v<1;if(t-s.t0>8)done=true;}
  else if(s.roll!=null){const u=cl((t-s.t0)/1.1,0,1),fr=s.from??(s.from=c.flip);c.flip=fr+(s.roll-fr)*sm(u);
   a.over=rollOver(c,s.roll<0?sm(u):1-sm(u));done=u>=1;if(done){c.flip=s.roll;if(s.roll>0)a.over=null;}}
  else if(s.main){if(!s.t1){s.t1=t+s.main[0]+Math.random()*(s.main[1]-s.main[0]);s.start=t;if(s.food)c.food={kind:s.food,t0:t,t1:s.t1};onStart(c,s.fn);}
   const T=s.t1-s.start,u=(t-s.start)/T,e=sm((t-s.start)/.45)*sm((s.t1-t)/.45);a.over=mainOver(c,s.fn,t-s.start,u,e,dt);
   if(t>=s.t1){done=true;if(s.fn!=='back')a.over=null;if(c.food&&c.food.kind!=='bone')c.food=null;else if(c.food)c.food.left=true;}}}
 if(done){c.cur=null;if(c.pending)c.steps=c.steps.filter(x=>x.clean);}
 B.step(a,dt,t);B.rig(a,t);// Haltungswechsel schließt der Kern beim Skelett ab (curPose), auch ohne Zeichnen
 // Schütteln: Fell und Speck folgen einer schnellen Schwingung statt der Feder
 if(c.shakeE>0){const w=c.shakeE,f=TAU*3.4;a.q=cl((a.q||0)*(1-w)+w*4.5*Math.sin(t*f),-7,7);a.qx=cl((a.qx||0)*(1-w)+w*3.6*Math.sin(t*f+1.3),-4,4);}
 // Staub, Wassertropfen, Funken vom Gitter
 for(const p of c.dust){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=160*dt;p.life-=dt;}c.dust=c.dust.filter(p=>p.life>0&&p.y<0);
 const H=c.H;a.dist=cl(X(a),-H,H)/a.P.sz;}
// Beim Start des Hauptteils: Mimik und Laute
function onStart(c,fn){const a=c.a,t=Z.t;c.shakeE=0;
 if(fn==='yawn')B.express(a,'yawn',t),B.playSound?.('yawn',a.bear);
 if(fn==='scent')B.express(a,'sniff',t+.4);
 if(fn==='hum')B.playSound?.('grumble',a.bear);
 c.mainSeed=Math.random()*10;}
// Rollen auf den Rücken: Pranken ziehen an, der Kopf legt sich zurück
// Der Rumpf wird dafür angehoben (hy), damit die Läufe nach dem Spiegeln über dem Bauch in die Luft stehen statt im Fell zu verschwinden
const BACK={hy:-13,hx:2,ny:-1,fy:-1,ne:-.2,he:.1,bend:-1.2,sag:-2};
function rollOver(c,v){const O=c.ov||(c.ov={});for(const k in O)O[k]=0;for(const k in BACK)O[k]=BACK[k]*v;return O;}
// Hauptteil: Zusätze je Verhalten (vor dem Ausblenden e)
function mainOver(c,fn,tl,u,e,dt){const a=c.a,O=c.ov||(c.ov={}),t=Z.t,ph=c.mainSeed||0;for(const k in O)O[k]=0;c.shakeE=0;c.rattle=0;
 const R0=()=>{const o=a.over;a.over=null;const R=B.rig(a,t);a.over=o;return R;};
 switch(fn){
 case 'sway':{// Stereotypie: Kopf schwingt tief hin und her, das Gewicht wandert mit
  const w=Math.sin(tl*TAU*.55+ph);O.ne=(.22*w-.08)*e;O.he=-.18*w*e;O.hy=.8*Math.abs(w)*e;O.p=.03*w*e;O.wx=1.2*w*e;break;}
 case 'sit':{O.ne=(.06*Math.sin(tl*.7+ph))*e;O.ear=.5*Math.sin(tl*1.9)*e*(Math.sin(tl*.4+ph)>.7?1:0);break;}
 case 'back':{// auf dem Rücken: Pranken spielen in der Luft, Kopf rollt
  for(const k in BACK)O[k]=BACK[k];O.nx=2.2*Math.sin(tl*2.1+ph)*e;O.fx=2.2*Math.sin(tl*1.7+ph+1)*e;O.ny+=-1.5*Math.max(0,Math.sin(tl*2.1+ph))*e;O.he=.12*Math.sin(tl*.9)*e;
  if(Math.sin(tl*.6+ph)>.92)O.mouth=.25*e;break;}
 case 'sleep':{// eingerollt: Rücken rund, Kopf auf den Pranken, Augen zu, tiefer langsamer Atem
  const br=Math.sin(tl*TAU*.22);O.bend=2.4*e;O.ne=-.42*e;O.he=-.28*e;O.wx=-4*e;O.hx=3*e;O.sag=(.8+.6*br)*e;O.hy=.5*br*e;O.blink=e>.5?1:0;O.ear=-.4*e;break;}
 case 'barsup':{// Pranken liegen am Pfosten, Kopf hoch, wittert durchs Gitter
  O.ny=-2*e;O.fy=-1.5*e;O.ne=(.12+.06*Math.sin(tl*1.3+ph))*e;O.he=.15*e;O.ear=.6*e;if(((tl+ph)%2.6)<.9)O.mouth=.15*e;break;}
 case 'rattle':{// rüttelt mit beiden Pranken: kurze kräftige Stöße, das Gitter klirrt
  const r=Math.sin(tl*TAU*3.1),q=Math.sin(tl*TAU*3.1+1.1);O.nx=2.6*r*e;O.fx=2.6*q*e;O.ny=(-2-1.2*r)*e;O.fy=(-1.5-1.2*q)*e;O.p=.04*r*e;O.hy=.6*r*e;
  O.ne=.05*e;O.lip=.6*e;O.mouth=.3*e;O.ear=-.8*e;c.rattle=e;if(Math.random()<dt*7*e)dust(c,'rust');if(Math.random()<dt*1.2)B.playSound?.('huff',a.bear);break;}
 case 'rub':{// Rücken am Pfosten auf und ab, Augen halb zu vor Behagen
  const w=Math.sin(tl*TAU*.9+ph);O.hy=2.6*w*e;O.p=-.06*e+.03*w*e;O.ne=(.12-.06*w)*e;O.he=.15*e;O.nx=-2*e;O.fx=-1*e;O.ny=1.5*w*e;O.blink=e>.6&&Math.sin(tl*.8)>-.3?1:0;O.mouth=.12*e;
  if(Math.random()<dt*4*e)dust(c,'hair');break;}
 case 'lick':{// sitzt, hebt die nahe Vorderpranke ans Maul und leckt; zwischendurch die andere
  const R=R0(),l=R.legs[3],hs=(a.SH||B.shapeOf(a.bear)).headS,mx=R.hcx+7*hs,my=R.hcy+7*hs,near=Math.sin(tl*.5+ph)>-.6,lk=.5+.5*Math.sin(tl*TAU*1.6);
  const ey=e*(near?1:0);O.nx=(mx-l.fx)*.85*ey;O.ny=(my-l.fy)*.85*ey;O.na=-.9*ey;O.ne=-.12*e;O.he=-.35*e;O.mouth=(.15+.2*lk)*e;
  if(!near){const f=R.legs[1];O.fx=(mx-f.fx)*.7*e;O.fy=(my-f.fy)*.7*e;}break;}
 case 'fish':case 'bone':{// liegt, hält das Futter mit den Pranken, Kopf unten, kaut; beim Knochen reißt er mit Kopfrucken
  const ch=Math.sin(tl*TAU*(fn==='fish'?1.8:1.3));O.ne=(-.38+.05*ch)*e;O.he=(-.25+(fn==='bone'?.1*Math.max(0,Math.sin(tl*TAU*.35)):0))*e;O.mouth=(.25+.25*ch)*e;
  O.nx=-2*e;O.fx=-2*e;if(fn==='bone'&&Math.sin(tl*TAU*.35)>.8)O.ne+=.08*e;break;}
 case 'honey':{// sitzt, Pranke in den Topf, an die Schnauze, ablecken
  const R=R0(),l=R.legs[3],hs=(a.SH||B.shapeOf(a.bear)).headS,mx=R.hcx+7*hs,my=R.hcy+7*hs,f=a.facing||1,px=(c.potX-X(a))*f,py=-6;
  const cyc=(tl*.42+ph)%1,dip=sm(cl((cyc-.0)/.25,0,1))*(1-sm(cl((cyc-.35)/.2,0,1))),lift=sm(cl((cyc-.35)/.2,0,1))*(1-sm(cl((cyc-.85)/.15,0,1)));
  const tx=l.fx+(px/a.P.sz-l.fx)*dip+(mx-l.fx)*.85*lift,ty=l.fy+(py-l.fy)*dip+(my-l.fy)*.85*lift;O.nx=(tx-l.fx)*e;O.ny=(ty-l.fy)*e;O.na=-.8*lift*e;
  O.ne=(-.25+.12*lift-.15*dip)*e;O.he=(-.2-.15*dip)*e;O.mouth=(.12+.3*lift*(.5+.5*Math.sin(tl*TAU*2)))*e;c.honeyPaw=lift>.2||dip>.5;break;}
 case 'bamboo':case 'fruit':{// B11: sitzt aufrecht, hält das Futter mit der nahen Vorderpranke vor das Maul (Panda: Stange schräg, mit dem Daumenballen gehalten),
  // beißt ab (Kopf vor, Maul auf), zieht den Kopf zurück und kaut mit kleinen schnellen Kieferbewegungen; die andere Pranke ruht auf dem Bauch
  const R=R0(),l=R.legs[3],o=R.legs[1],hs=(a.SH||B.shapeOf(a.bear)).headS,mx=R.hcx+4*hs,my=R.hcy+10*hs,cyc=(tl*(fn==='bamboo'?.38:.3)+ph)%1;
  const bite=sm(cl(cyc/.18,0,1))*(1-sm(cl((cyc-.24)/.14,0,1))),chew=cyc>.3?.5+.5*Math.sin(tl*TAU*3.2):0;
  O.nx=(mx-l.fx)*.9*e;O.ny=(my-l.fy)*.9*e;O.na=-1.15*e;O.fx=(R.cx+6-o.fx)*.35*e;O.fy=(R.hcy+16*hs-o.fy)*.3*e;
  O.ne=(-.14+.05*bite)*e;O.he=(-.32-.12*bite)*e;O.mouth=(bite*.5+chew*.18)*e;O.ear=.2*e;c.eatPaw=e>.5;break;}
 case 'drink':{// Kopf tief ins Wasser, schöpft mit der Zunge (kurzes Nicken)
  const lp=Math.sin(tl*TAU*2.2);O.ne=(-.95+.04*lp)*e;O.he=(-.45+.04*lp)*e;O.wx=-3*e;O.wy=0;O.hy=1.5*e;O.p=-.1*e;O.mouth=(.18+.12*lp)*e;O.ear=-.2*e;
  if(Math.random()<dt*3*e)dust(c,'drop');break;}
 case 'scent':{// aufgerichtet, Schnauze hoch, dreht die Nase in den Luftzug
  O.ne=(.25+.06*Math.sin(tl*1.3+ph))*e;O.he=(.3+.12*Math.sin(tl*.9+ph))*e;O.ear=.8*e;if(!a.expr&&tl>.5)B.express(a,'sniff',t);break;}
 case 'hum':{// tiefes Brummen: Maul halb zu, Brust bebt
  const v=Math.sin(tl*TAU*13);O.mouth=(.12+.05*Math.sin(tl*TAU*1.1))*e;O.hy=.18*v*e;O.ne=(-.06+.02*v)*e;O.ear=.2*e;O.lip=.2*e;break;}
 case 'roar':{// zwei Gebrüll-Stöße: Kopf vor und hoch, Maul ganz auf, Lefzen hoch, Ohren angelegt
  const cy=(tl%1.6)/1.6,r=sm(cy/.25)*(1-sm((cy-.62)/.3));O.mouth=r*e;O.lip=r*e;O.ne=(.22*r)*e;O.he=(.18*r)*e;O.ear=-1*r*e;O.p=-.03*r*e;O.hy=-.6*r*e;
  if(r>.9&&!c.roared){c.roared=true;B.playSound?.('roar',a.bear);dust(c,'breath');}if(r<.2)c.roared=false;break;}
 case 'yawn':{O.ne=.08*e;break;}
 case 'shake':{// vom Kopf zum Hintern: Fell fliegt, Tropfen und Staub
  const f=Math.sin(tl*TAU*3.4);c.shakeE=e;O.ne=.18*f*e;O.he=-.15*f*e;O.hy=.7*Math.abs(f)*e;O.p=.03*f*e;O.ear=f*e;if(Math.random()<dt*25*e)dust(c,a.wet?'drop':'dust');break;}}
 return O;}
function dust(c,kind){const a=c.a,E=ext(c),f=a.facing||1,x=X(a),sz=a.P.sz;let p;
 if(kind==='rust'){const px=(f>0?c.H:-c.H);p={x:px,y:-(60+Math.random()*50)*sz,vx:-f*20*Math.random(),vy:-20,life:.7,col:'#7a4a2a'};}
 else if(kind==='hair')p={x:x-f*(E.back-4*sz),y:-(30+Math.random()*40)*sz,vx:f*(10+Math.random()*20),vy:-25,life:1,col:'#6b4a2e'};
 else if(kind==='drop')p={x:x+f*(E.front-6*sz)*(Math.random()<.5?1:.2),y:-(8+Math.random()*30)*sz,vx:(Math.random()-.5)*80,vy:-60-Math.random()*40,life:.6,col:'#8fb3c0'};
 else if(kind==='breath')p={x:x+f*E.front,y:-48*sz,vx:f*70,vy:-30,life:.5,col:'#d8c8a8'};
 else p={x:x+(Math.random()-.5)*E.front*1.6,y:-(20+Math.random()*30)*sz,vx:(Math.random()-.5)*120,vy:-70-Math.random()*50,life:.7,col:'#a08a5a'};
 if(c.dust.length<60)c.dust.push(p);}

// ---------------------------------------------------------------- Zeichnen (Pixelraster, alles in ganzen Kästchen)
const R=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
let BG=null,BGkey='';
function background(W,H){const key=W+'x'+H;if(BG&&BGkey===key)return BG;BGkey=key;BG=document.createElement('canvas');BG.width=W;BG.height=H;const c=BG.getContext('2d');
 c.fillStyle='#120d0a';c.fillRect(0,0,W,H);
 // Gewölbe aus großen Quadern (Bärenkeller: gröber als beim Hund)
 for(let y=0;y<H*.8;y+=26)for(let x=-((y/26)%2)*30;x<W;x+=60){const v=((x*7+y*13)%17+17)%17/17;R(c,x+1,y+1,58,24,`rgb(${36+v*14|0},${29+v*10|0},${23+v*8|0})`);if(v>.7)R(c,x+8,y+22,12,2,'#1a130e');}
 c.fillStyle='#0b0806';for(let x=0;x<W;x+=W/2){for(let i=0;i<40;i++){const u=i/40,yy=Math.round(22-Math.sin(Math.PI*u)*30);R(c,x+u*W/2,0,W/80+1,Math.max(4,yy+18),'#0b0806');}}
 const fy=Math.round(H*.86);R(c,0,fy,W,H-fy,'#2a2018');
 for(let i=0;i<300;i++){const x=(i*73.3)%W,y=fy+((i*37)%100)/100*(H-fy);R(c,x,y,4+(i%5),1,i%3?'#a08a4a':'#7a6838');}
 R(c,0,fy,W,5,'#00000055');
 const g=c.createRadialGradient(W/2,H*.4,40,W/2,H*.5,W*.7);g.addColorStop(0,'rgba(255,170,80,.05)');g.addColorStop(1,'rgba(0,0,0,.42)');c.fillStyle=g;c.fillRect(0,0,W,H);
 const gg=c.createRadialGradient(W/2,H*.28,5,W/2,H*.35,200);gg.addColorStop(0,'rgba(255,160,60,.13)');gg.addColorStop(1,'rgba(255,160,60,0)');c.fillStyle=gg;c.fillRect(W/2-200,0,400,H);return BG;}
// Gitter je Käfig einmal vorgezeichnet; nur beim Rütteln wird es live gezeichnet
const BARS={};
function barsImg(x0,x1,y0,y1){const key=[x0,x1,y0,y1].join();if(BARS[key])return BARS[key];const cv=document.createElement('canvas');cv.width=x1-x0+16;cv.height=y1-y0+14;const c=cv.getContext('2d');
 c.translate(8-x0,7-y0);bars(c,x0,x1,y0,y1,0);return BARS[key]=cv;}
function trough(c,x,y,k){R(c,x-16*k,y-7*k,32*k,7*k,'#4a3e33');R(c,x-15*k,y-7*k,30*k,2*k,'#5b7f8c');R(c,x-14*k,y-7*k,8*k,1*k,'#9cc3cf');R(c,x-17*k,y-8*k,34*k,1.5*k,'#3a3028');}
function skull(c,x,y,k,blood){R(c,x-4*k,y-8*k,8*k,6*k,'#e3d8bf');R(c,x-3*k,y-2*k,6*k,2*k,'#d6cbb0');R(c,x-2.6*k,y-6*k,2*k,2*k,'#1a120d');R(c,x+.8*k,y-6*k,2*k,2*k,'#1a120d');R(c,x-.4*k,y-3.6*k,1*k,1*k,'#1a120d');
 for(let i=0;i<4;i++)R(c,x-2.4*k+i*1.4*k,y-1.2*k,.8*k,1*k,'#bfb293');if(blood)R(c,x+2*k,y-8*k,2*k,1.2*k,'#6d1a12');}
function femur(c,x,y,k){R(c,x-7*k,y-1.4*k,14*k,1.4*k,'#ddd1b6');R(c,x-8*k,y-2.4*k,2.4*k,2.4*k,'#ddd1b6');R(c,x+5.6*k,y-2.4*k,2.4*k,2.4*k,'#ddd1b6');}
function ribs(c,x,y,k){for(let i=0;i<5;i++){R(c,x+i*2.4*k,y-4*k,.9*k,4*k,'#d9ccb0');R(c,x+i*2.4*k,y-4.4*k,1.8*k,.9*k,'#d9ccb0');}R(c,x-1*k,y-4.8*k,12*k,1*k,'#cbbd9e');}
function helmet(c,x,y,k){R(c,x-4.4*k,y-5*k,8.8*k,4*k,'#6d6a62');R(c,x-5*k,y-1.4*k,10*k,1.4*k,'#5a5750');R(c,x-2*k,y-4.4*k,3*k,.8*k,'#8f8b80');R(c,x+1*k,y-3.6*k,1.6*k,1.6*k,'#3a3732');R(c,x-3*k,y-1.2*k,1.4*k,1.2*k,'#6d1a12');}
function fish(c,x,y,k,left,f){const L=Math.max(.15,left);R(c,x-6*k*L*f,y-2.6*k,12*k*L,2.6*k,'#8aa0a8');R(c,x-6*k*L*f,y-2.6*k,12*k*L,.9*k,'#c8d6da');
 if(left>.4)R(c,x+(f>0?5*k:-7*k),y-3.2*k,2*k,3.8*k,'#6c8088');if(left<.8)R(c,x-1*k,y-1.6*k,3*k,1*k,'#a0322a');R(c,x-(f>0?7:-5)*k*L,y-3.6*k,2*k,4.6*k,'#5e7078');}
function bone(c,x,y,k){R(c,x-6*k,y-1.6*k,12*k,1.6*k,'#e7dcc2');R(c,x-7*k,y-2.6*k,2.2*k,2.6*k,'#e7dcc2');R(c,x+4.8*k,y-2.6*k,2.2*k,2.6*k,'#e7dcc2');R(c,x-2*k,y-1.6*k,3*k,.8*k,'#8a2a20');}
// B11 Bambusstange: vom Pfotenballen schräg zum Maul, oben angebissen; wird beim Fressen kürzer, unten hängen ein paar Blätter
function stalk(c,x0,y0,x1,y1,k,left,f){const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,L=l*(.55+.65*Math.max(0,left)),bx=x0-ux*9*k,by=y0-uy*9*k,n=Math.max(4,Math.round((L+9*k)/2));
 for(let i=0;i<=n;i++){const v=i/n,x=bx+ux*(L+9*k)*v,y=by+uy*(L+9*k)*v;R(c,Math.round(x-1.2*k),Math.round(y-1.2*k),Math.max(2,2.4*k),Math.max(2,2.4*k),i%5===2?'#8fa04a':'#6f8a34');}
 for(let j=0;j<3;j++){const x=bx+ux*(2+j*3)*k,y=by+uy*(2+j*3)*k;for(let i=1;i<6;i++)R(c,Math.round(x-f*i*1.4*k),Math.round(y+i*(.6+.3*j)*k),Math.max(2,1.6*k),Math.max(1,1*k),j%2?'#5e7a2c':'#7d9a3e');}
 R(c,Math.round(bx+ux*(L+9*k)-1.2*k),Math.round(by+uy*(L+9*k)-1.2*k),Math.max(2,2.4*k),Math.max(2,2.4*k),'#c7c78a');}
// B11 Frucht (Brillenbär): rund, rot bis orange, wird beim Fressen kleiner
function fruitIn(c,x,y,k,left){const r=Math.max(1.5,(2.2+1.6*Math.max(0,left))*k);R(c,Math.round(x-r),Math.round(y-r),Math.round(2*r),Math.round(2*r),'#c4522a');R(c,Math.round(x-r*.5),Math.round(y-r*.7),Math.max(1,Math.round(r*.6)),Math.max(1,Math.round(r*.5)),'#e8873f');
 if(left<.6)R(c,Math.round(x+r*.2),Math.round(y-r*.2),Math.max(1,Math.round(r*.7)),Math.max(1,Math.round(r*.8)),'#f0d090');R(c,Math.round(x-.5*k),Math.round(y-r-1.5*k),Math.max(1,Math.round(k)),Math.max(1,Math.round(1.6*k)),'#4a5a22');}
function pot(c,x,y,k,level){R(c,x-5*k,y-9*k,10*k,9*k,'#9a5a2a');R(c,x-6*k,y-10*k,12*k,2*k,'#7a4420');R(c,x-4*k,y-7*k,2*k,5*k,'#b87438');R(c,x-4.6*k,y-10.6*k,9.2*k,1*k,'#e0a530');
 if(level>.3)R(c,x+3*k,y-9*k,1.4*k,3*k*level,'#e0a530');}
function bars(c,x0,x1,y0,y1,shake,i){const j=shake?Math.round(Math.sin(Z.t*TAU*6.2)*1.5*shake):0;
 R(c,x0,y0,x1-x0,9,'#1d1a18');R(c,x0,y1-9,x1-x0,9,'#1d1a18');R(c,x0,(y0+y1)/2-3,x1-x0,6,'#1d1a18');
 for(let x=x0+12;x<x1-6;x+=26){const xx=x+(x<x0+60||x>x1-60?j:0);R(c,xx,y0,7,y1-y0,'#2b2724');R(c,xx+1,y0,2,y1-y0,'#4a4440');R(c,xx+6,y0,1,y1-y0,'#14110f');R(c,xx+2,y0+3,3,3,'#5a524c');R(c,xx+2,y1-7,3,3,'#5a524c');}
 // Eckpfosten (an ihnen richtet er sich auf, rüttelt und schubbert)
 for(const x of [x0,x1]){R(c,x-7,y0-6,14,y1-y0+12,'#0d0b0a');R(c,x-5,y0-6,3,y1-y0+12,'#2c2621');R(c,x+3,y0,2,y1-y0,'#1e1a17');}}
function torch(c,x,y,t){const f=Math.round(Math.sin(t*17+x)*1.5+Math.sin(t*7.3+x*2));R(c,x-3,y,6,26,'#3a2a1a');R(c,x-6,y-2,12,5,'#6a4a2a');R(c,x-5,y-18-f,10,16+f,'#f0a032');R(c,x-3,y-14-f,6,11+f,'#ffd060');R(c,x-1,y-10,2,6,'#fff2b0');}
function zzz(c,x,y,t,k){c.fillStyle='#d8caa0';c.font='bold '+Math.round(8+3*k)+'px monospace';c.textAlign='left';for(let i=0;i<3;i++){const u=((t*.45+i/3)%1);c.globalAlpha=Math.sin(Math.PI*u);c.fillText('z',Math.round(x+u*14*k+i*2),Math.round(y-u*22*k));}c.globalAlpha=1;}
Z.draw=function(cv){const c=cv.getContext('2d'),W=cv.width,H=cv.height,t=Z.t;c.imageSmoothingEnabled=false;c.drawImage(background(W,H),0,0);
 const cw=W/2,fy=Math.round(H*.86),y0=Math.round(H*.13);
 for(let i=0;i<2;i++){const x0=Math.round(i*cw+12),x1=Math.round((i+1)*cw-12),cage=Z.cages[i],cx=(x0+x1)/2;
  R(c,x0,y0,x1-x0,fy-y0,'#00000066');
  if(cage){const a=cage.a,sz=a.P.sz,k=Math.min(2.6,(cw-40)/(165*Math.max(.8,sz))),half=(cw/2-26)/k;cage.H=half;cage.k=k;cage.cx=cx;cage.fy=fy;
   const P=n=>((Math.sin(cage.seed*12.9898+n*78.233)*43758.5453)%1+1)%1,u=k;
   // Reste früherer Gegner und Einrichtung (hinter dem Bären)
   R(c,cx+(P(1)-.5)*half*k,fy-2,40+P(2)*30,3,'rgba(80,14,10,.55)');
   femur(c,cx+(P(3)-.2)*half*k*.9,fy,u*.8);ribs(c,cx-(.2+P(5)*.5)*half*k,fy,u*.75);if(P(8)<.7)helmet(c,cx+(.45+P(9)*.3)*half*k,fy,u*.8);
   trough(c,cx+(-half+16*sz)*k,fy,u*sz*.9);
   const F=cage.food;cage.potX=half*.05+(B.poseSet('sit',a.SH||B.shapeOf(a.bear)).wx+9)*sz*(a.facing||1);
   if(F&&F.kind==='honey'||cage.act==='honey'&&cage.cur&&!cage.cur.main)pot(c,cx+cage.potX*k,fy,u*sz*1.4,F?1-(t-F.t0)/(F.t1-F.t0):1);
   if(!(F&&F.kind==='bone'&&!F.left))skull(c,cx+(P(6)*.5-.1)*half*k,fy,u*.8,1);
   if(cage.act==='fish'&&cage.cur&&!cage.cur.main&&!F)fish(c,cx+half*.3*k+40*sz*k,fy,u*sz*2.1,1,1);
   if(F&&F.left&&F.kind==='bone')bone(c,cx+F.x*k,fy,u*sz*1.6);
   // Bär; auf dem Rücken gespiegelt (Rücken unten), beim Rollen gestaucht
   const px=Math.round(cx+X(a)*k),s=cage.flip;
   if(s<.999){const Rg=B.rig(a,t),SH=a.SH||B.shapeOf(a.bear),T=(-(Math.min(Rg.hy,Rg.sy))+13*SH.bulk)*sz,py=fy-Math.max(0,-s)*T*k;
    c.fillStyle='#1c140c50';R(c,px-40*sz*k,fy-2,80*sz*k,4,'#1c140c50');c.save();c.translate(0,py);c.scale(1,Math.abs(s)<.35?(s<0?-.35:.35):s);B.draw(c,a,px,0,k,1,{time:t,noShadow:true,key:'kaefig-'+i});c.restore();}
   else{const Rg=B.draw(c,a,px,fy,k,1,{time:t,key:'kaefig-'+i});
    // Futter in den Pranken
    if(F&&cage.cur&&cage.cur.main){const f=a.facing||1,l=Rg.legs[3],ux=px+f*l.fx*sz*k,uy=fy;const left=1-(t-F.t0)/(F.t1-F.t0);
     if(F.kind==='fish')fish(c,ux+f*4*sz*k,uy,u*sz*2.1,left,f);
     else if(F.kind==='bone'){bone(c,ux+f*4*sz*k,uy,u*sz*1.6);F.x=(ux+f*4*sz*k-cx)/k;}
     if((F.kind==='bamboo'||F.kind==='fruit')&&cage.eatPaw){const hs=(a.SH||B.shapeOf(a.bear)).headS,qx=ux,qy=fy+(l.fy-1)*sz*k,mxp=px+f*(Rg.hcx+8*hs)*sz*k,myp=fy+(Rg.hcy+4*hs)*sz*k;
      if(F.kind==='bamboo')stalk(c,qx,qy,mxp,myp,u*sz,left,f);else fruitIn(c,qx+f*1*sz*k,qy-2*sz*k,u*sz,left);}
     if(F.kind==='honey'&&cage.honeyPaw)R(c,ux+f*2*sz*k,fy+(l.fy+1)*sz*k,4*sz*k,2*sz*k,'#e0a530');}
    if(cage.act==='sleep'&&cage.cur&&cage.cur.main){zzz(c,px+(a.facing||1)*(ext(cage).front-10*sz)*k,fy-30*sz*k,t,k);}}
   for(const p of cage.dust)R(c,cx+p.x*k,fy+p.y*k,2,2,p.col);
   const cs=cage.cur,lab=!cage.act||Z.aus?'stands':cs&&(cs.walk!=null||cs.back!=null)&&cage.act!=='pace'?'ambles over':ACTS[cage.act].en;
   cage.label=[cage.D.name+' · '+(B.breed(cage.D.breed)?.name||''),lab];}
  else{c.fillStyle='#6b5d45';c.font='13px Georgia,serif';c.textAlign='center';c.fillText('empty (for now)',cx,(y0+fy)/2);}
  if(cage&&cage.rattle>.01)bars(c,x0,x1,y0,fy+6,cage.rattle,i);else c.drawImage(barsImg(x0,x1,y0,fy+6),x0-8,y0-7);
  const mx=cx;R(c,mx-92,y0+10,184,38,'#4a3a26');c.strokeStyle='#8a6a3a';c.lineWidth=1;c.strokeRect(mx-92+.5,y0+10.5,183,37);
  if(cage?.label){c.fillStyle='#ead8a2';c.font='bold 13px Georgia,serif';c.textAlign='center';c.fillText(cage.label[0],mx,y0+26);c.fillStyle='#c5b385';c.font='11px Georgia,serif';c.fillText(cage.label[1],mx,y0+41);
   R(c,mx-110,fy+12,220,15,'#8a6a2a');c.fillStyle='#2a1c0c';c.font='italic 10px Georgia,serif';c.fillText(cage.plate,mx,fy+23);}}
 torch(c,Math.round(cw),Math.round(H*.3),t);
 for(let i=0;i<26;i++){const x=(i*97+t*7*(1+i%3))%W,y=(i*53+Math.sin(t*.5+i)*20)%(H*.8);R(c,x,y,1,1,'rgba(255,230,180,.25)');}};
// Zeitschritt für alle Käfige (Käfigmaße kommen aus dem letzten Zeichnen; vor dem ersten Bild ein Ersatzmaß)
Z.step=function(dt){Z.t+=dt;for(const c of Z.cages)if(c){if(!c.H)c.H=120;stepCage(c,dt);}};
Z.frame=function(cv,now){const dt=Math.min(.05,(now-(Z.last||now))/1000);Z.last=now;Z.step(dt);Z.draw(cv);};
})();
