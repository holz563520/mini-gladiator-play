'use strict';
// WAS DIE DATEI TUT: NAHAUFNAHMEN AM STIER (ST3d2, Wunsch Thomas 30.11.2026): Kopf zerstampfen. Hängt sich an TIER_SHOTS (tier-shots.js) als eigene Art kind:'stamp'.
// =====================================================================================================
// · Aufbau wie „Kopf zerdrücken“ beim Bären (B5a, tier-shots.js und baer-shots.js nur als Vorlage gelesen, beide bleiben unverändert): Bild 160 × 104 auf
//   Schwarz, ganzzahlig vergrößert, Einblendung im Stil des Spiels, Texte Englisch. make, stepEntry, step und paint werden nur für kind:'stamp' umgeleitet.
// · Grundbild ist das Gesicht des Manns aus dem Spiel (M.faceShot: echter Helm, echte Rüstung an den Schultern), Mimik Angst → Schmerz → Schock → weg.
// · Von oben kommen die beiden Vorderhufe des echten Stiers ins Bild (STIER.draw: dasselbe Tier, Fell und Farbe der Rasse, dieselbe Haltung wie in der Arena
//   über a.rear, rearReach, rearDx, rearDy, rearLunge), im selben Maßstab wie der Mann (Bildpunkte je Zentimeter gleich: k = 2,05 × STIER.CM).
//   Der Stier steht fest (Hinterhand außerhalb des Bilds); nur das Steigen und Herunterkommen bewegt die Hufe, wie in der Arena.
// · Ablauf: Schatten fällt über das Gesicht, die Hufe hängen oben, kommen herunter, Aufprall (Bild bebt, Staub), dann drücken und mahlen die Hufe.
//   Zwei Enden: Kopf zerquetscht (Hufe treffen, Helm beult, Helm reißt bzw. Schädel bricht, Kopf zerquetscht: das echte Kopfbild zerspringt seitlich unter den
//   Hufen mit Splittern, Hirnmasse und Blut, die Hufe sinken bis auf den Halsstumpf) oder Helm hält (beult, der Mann bleibt benommen liegen und blutet).
// · Gleichzeitig mit der Arena: stier-kampf.js ruft K.shot('stamp',stier,mann,{kill,helm,n}) im Bild des Aufpralls; der Kampf steht, solange
//   TIER_SHOTS.active gilt. Beim zweiten Stampfen (n > 1) ist die Beule schon da.
// · TIER_SHOTS.play({kind:'stamp', victim:mann, bull:stier-Kämpfer, kill, helm:'none'|'leather'|'medium'|'metal', n, preview, onEnd}).
// Nur Darstellung, ändert keinen Kampfwert. Notausschalter: ?stierNahaufnahme=0 (TIER_SHOTS.stampOff).
// =====================================================================================================
(()=>{
const M=window.MG,T=window.TIER_SHOTS,C=window.STIER;if(!M||!T||!C)return;
try{if(new URLSearchParams(location.search).get('stierNahaufnahme')==='0')T.stampOff=true;}catch{}
const FW=160,FH=104,IMP=1,FALL=.55,PXCM=2.05;// FALL: in der Nahaufnahme langsamer als in der Arena (0,2 s), damit die Hufe sichtbar herunterkommen
// Zeiten nach dem Aufprall (Sekunden): Helm beult (0), Helm reißt bzw. Schädel bricht (s1), Kopf zerquetscht (s2), Ende
const ST={s1:.45,s2:.95,lift:.95,liftT:.8,lenKill:3.5,lenLive:2.9,imp:IMP};T.STAMP=ST;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ease=v=>{v=cl(v);return v*v*(3-2*v);},rnd=(a,b)=>a+Math.random()*(b-a),hsh=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const hex=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:null;
const helmOf=g=>{try{for(const i of M.armorItems(g)||[])if(i.def==='helm'){const lk=M.itemLook(i)||{},mat=['leather','medium'].includes(i.material)?i.material:'metal';return {mat,col:mat==='metal'?(lk.metal||'#9aa3a8'):(lk.leather||'#7b5a38')};}}catch{}return null;};
const BRAIN=['#e3b3ab','#cf8f88','#b86c68','#f0cbc0','#9e5552'],BONE=['#efe6d0','#dccfae','#c4b48e'],DUST=['#b38c54','#c9a268','#96733f','#d9c79d'];
// Treffpunkt der Hufe im Bild (Mitte zwischen beiden Hufen auf dem Scheitel), gemessen am Gesicht des Spiels: ohne Helm liegt der Scheitel höher
const TOP={helm:{x:80,y:28},none:{x:80,y:26}};// Hufe drücken auf die Kuppe des Helms bzw. auf den Scheitel (überdecken sie von oben)

// ---------------------------------------------------------------- Aufbau
const baseMake=T.make;
T.make=function(o){if(o.kind!=='stamp')return baseMake.apply(this,arguments);
 const V=o.victim,g=V?.g||o.g,b=o.bull,D=b?.stier||o.D||C.create(C.FIRST,1),hm=helmOf(g),helm=o.helm||(hm?hm.mat:'none');
 const fig=C.actor(D,'stand');fig.SH=b?.fig?.SH||b?.P?.SH||C.shapeOf?.(D);C.step(fig,0,0);fig.rearDx=b?.rearDx||6;fig.rearDy=b?.rearDy||4;{const th=T.STAMP_TH??0;/* von der Seite wie in der Arena (halb von vorn käme der gesenkte Kopf vor das Gesicht des Manns) */fig.th=fig.thH=fig.thT=th;}
 const e={kind:'stamp',g,team:V?.team??1,victim:V,bull:b,D,fig,helmLook:hm,helm,hasHelm:helm!=='none',kill:!!o.kill,n:o.n||1,preview:!!o.preview,onEnd:o.onEnd||null,
  t:0,parts:[],stains:[],shake:0,flash:0,ev:{},seed:(Math.random()*1e5)|0,beast:{name:b?.g?.name||D.name||'The bull'}};
 // Porträt sofort (im Bild des Aufpralls, bevor der Kampfkern den Kopf entfernt)
 {const c=document.createElement('canvas');try{M.renderPortrait(c,g,{unarmored:true});e.portrait=c;}catch{}}
 e.len=IMP+(e.kill?ST.lenKill:ST.lenLive);e.pre=e.n>1;
 const P=e.hasHelm?TOP.helm:TOP.none;e.P={x:P.x,y:P.y};
 // Bruchlinien (Helm oder Schädel), je Stufe ein Teil, laufen von den Abdrücken der Hufe aus
 e.cracks=[];for(let i=0;i<20;i++)e.cracks.push({o:i%2,an:.2+hsh(e.seed+i)*2.7,len:4+hsh(e.seed+i*3)*11,st:i<6?0:i<13?1:2,jit:e.seed+i*7});
 const name=g?.name||'Someone',bull=e.beast.name,metal=helm==='metal',cap=helm==='leather';
 e.line1=bull+(e.pre?' comes down on '+name+"'s head again:":' rears over '+name+' and comes down on his head:');
 if(e.kill){e.title='Head stamped flat';e.line3=helm==='none'?'two hooves, half a ton, one head. Arithmetic.':metal?'the helmet folds like a tin cup. So does the rest.':cap?'the leather cap was a gesture. Nothing more.':'the helmet caves, splits, and gives up the contents.';}
 else{e.title=e.hasHelm?'Helmet holds':'Skull cracked';e.line3=e.hasHelm?(metal?'the helmet caves in and holds. He rings like a bell nobody wants to hear.':'it bends, it bleeds, it holds. Mostly.'):'against all odds, still in there. Somewhat.';}
 return e;};

// ---------------------------------------------------------------- Ablauf
// Lage des Stiers je Augenblick (dieselben Größen wie in der Arena, stier-kampf.js stampRun): oben, Fall (FALL s vor dem Aufprall), Druck, Ablassen
function pose(e){const a=e.t-IMP,f=e.fig,top=e.pre?.72:.9,r0=e.pre?0:.32,q0=e.pre?1:.45;
 if(e.t<LIFT){const k=ease(e.t/LIFT);f.rear=lerp(r0,top,k);f.rearReach=lerp(q0,.35,k);f.rearLunge=e.pre?3*(1-k):0;f.rearLook=e.pre?1-k:0;}// die Hufe heben sich (beim zweiten Mal vom Kopf weg)
 else if(a<-FALL){f.rear=top;f.rearReach=.35;f.rearLunge=0;f.rearLook=0;}
 else if(a<0){const k=cl((a+FALL)/FALL);f.rear=top*(1-Math.pow(k,1.5));f.rearReach=lerp(.35,1,Math.min(1,k*1.4));f.rearLunge=3*k;f.rearLook=k;}
 else if(!e.kill&&a>ST.lift){const k=ease((a-ST.lift)/ST.liftT);f.rear=.55*k;f.rearReach=1-.6*k;f.rearLunge=3*(1-k);f.rearLook=1-k;}
 else{f.rear=0;f.rearReach=1;f.rearLunge=3;f.rearLook=1;}
 return a;}
const LIFT=.42;
const lerp=(a,b,t)=>a+(b-a)*t;
function state(e){const a=e.t-IMP,k=e.kill,st=a<0?-1:!k?0:a<ST.s1?0:a<ST.s2?1:2,lift=!k&&a>ST.lift?ease((a-ST.lift)/ST.liftT):0;
 const press=a<0?0:ease(a/.25)*(1-lift),grind=a>0&&a<(k?ST.s2+.9:ST.lift)?Math.sin(a*15)*Math.min(1,a*3):0;
 const sink=a<0?0:(k?2+st*3+(st>=2?ease((a-ST.s2)/.5)*8:0):3*press+1.5*(1-lift)),tilt=a<0?0:.03*press+(st>=1?.04:0);
 return {a,st,press,grind,lift,sink,tilt,burst:k&&a>=ST.s2};}
function blood(e,x,y,n,v,dir,spread=1,c=null,life=1.4){for(let i=0;i<n;i++){const an=dir+rnd(-.8,.8)*spread,sp=rnd(.3,1)*v;e.parts.push({x,y,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,life:rnd(.5,life),s:Math.random()<.35?2:1,c});}}
function dust(e,x,y,n,side){for(let i=0;i<n;i++){const an=(side>0?0:Math.PI)+rnd(-.5,.25)*(side>0?1:-1),sp=rnd(30,95);e.parts.push({x:x+rnd(-4,4),y:y+rnd(-2,3),vx:Math.cos(an)*sp,vy:Math.sin(an)*sp-rnd(10,40),life:rnd(.35,.9),s:Math.random()<.4?2:1,c:DUST[i%4],dust:1});}}
const once=(e,k,at)=>e.ev[k]||e.t<at?false:(e.ev[k]=1);
function stampStep(e,dt){e.t+=dt;const S=state(e),P=e.P,x=P.x,y=P.y+S.sink;
 if(once(e,'imp',IMP)){e.shake=e.pre?4:5;e.flash=.3;dust(e,x-10,y+2,10,-1);dust(e,x+10,y+2,10,1);
  if(!e.hasHelm)blood(e,x,y+6,e.kill?14:8,70,-1.6,1.4);else if(e.kill)blood(e,x,y+10,4,50,-1.4,1.2);}
 if(e.kill&&once(e,'s1',IMP+ST.s1)){e.shake=4;e.flash=.35;blood(e,x,y+8,22,95,-1.6,1.5);for(let i=0;i<4;i++)blood(e,x,y+8,1,90,-1.8,1.2,BONE[i%3]);if(e.hasHelm&&e.helmLook)for(let i=0;i<3;i++)blood(e,x,y+6,1,80,-1.5,1.4,e.helmLook.col);}
 if(e.kill&&once(e,'s2',IMP+ST.s2)){e.shake=7;e.flash=.45;dust(e,x-14,y+10,12,-1);dust(e,x+14,y+10,12,1);
  // der Kopf wird unter den Hufen platt: Blut, Knochen, Hirnmasse spritzen zu beiden Seiten flach weg (nicht hoch wie beim Biss)
  for(const sd of [-1,1]){blood(e,x+sd*10,y+14,40,150,sd>0?-.25:Math.PI+.25,.6);for(let i=0;i<10;i++)blood(e,x+sd*8,y+14,1,130,sd>0?-.35:Math.PI+.35,.7,BONE[i%3]);for(let i=0;i<12;i++)blood(e,x+sd*8,y+16,1,110,sd>0?-.3:Math.PI+.3,.8,BRAIN[i%BRAIN.length]);}
  if(e.hasHelm&&e.helmLook)for(let i=0;i<6;i++)blood(e,x,y+10,1,120,i%2?-.3:Math.PI+.3,.6,e.helmLook.col);}
 if(e.shards)for(const p of e.shards){p.vy+=60*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;p.vx*=1-1.6*dt;p.vy*=1-1.6*dt;}
 // mahlen: Staub und, solange es blutet, Rinnsale
 if(S.a>0&&S.grind&&Math.random()<dt*10)dust(e,x+rnd(-12,12),y+4,1,Math.random()<.5?-1:1);
 if(S.a>0){e.acc=(e.acc||0)+dt;if(e.acc>(S.burst?.04:.12)){e.acc=0;if(S.burst)blood(e,x+rnd(-12,12),y+rnd(8,18),1,40,rnd(-2.8,-.3));else if(!e.hasHelm||e.kill)blood(e,x+rnd(-6,6),y+rnd(4,10),1,25,rnd(-2.4,-.7));}}
 for(let i=e.parts.length-1;i>=0;i--){const p=e.parts[i];p.vy+=(p.dust?60:170)*dt;if(p.dust){p.vx*=1-2*dt;}p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;
  if(p.life<=0||p.y>FH+4||p.x<-4||p.x>FW+4){if(!p.dust&&p.y<FH&&p.x>0&&p.x<FW&&(!p.c||p.c==='#7d150e')&&e.stains.length<200)e.stains.push({x:p.x|0,y:p.y|0,w:p.s+1});e.parts.splice(i,1);}}
 e.shake=Math.max(0,e.shake-dt*12);e.flash=Math.max(0,e.flash-dt*4);
 return e.t<e.len;}

// ---------------------------------------------------------------- Zeichnen
let gOver=null,gBull=null;
function layers(){// Ebenen nur einmal anlegen (Größe neu setzen legt die Leinwand jedes Bild neu an)
 if(!gOver){gOver=document.createElement('canvas');gOver.width=FW;gOver.height=FH;}
 if(!gBull){gBull=document.createElement('canvas');gBull.width=FW;gBull.height=FH;}const o=gOver.getContext('2d');o.setTransform(1,0,0,1,0,0);o.imageSmoothingEnabled=false;return o;}
const Bx=c=>(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
// Der echte Stier: Lage so, dass die Mitte beider Vorderhufe im Augenblick des Aufpralls auf dem Treffpunkt steht; danach steht er fest (Hinterhand ruht)
function bull(o,e,S,P){const f=e.fig,k=PXCM*C.CM;
 if(!e.anchor){// Haltung im Augenblick des Aufpralls einmal zeichnen und die Unterkante beider Vorderhufe messen; die Hufe setzen 2 Bildpunkte tief auf dem Scheitel auf
  const keep=[f.rear,f.rearReach,f.rearLunge,f.rearLook];f.rear=0;f.rearReach=1;f.rearLunge=3;f.rearLook=1;const c=document.createElement('canvas');c.width=c.height=480;const q=c.getContext('2d',{willReadFrequently:true});
  try{C.draw(q,f,240,120,k,1,{time:0,noShadow:true,px:1/k});}catch{}const h=hoofBox(q,480,480,250);e.anchor=h?{x:P.x-(h.x-240),y:P.y+2-(h.y-120)}:{x:P.x,y:P.y};
  [f.rear,f.rearReach,f.rearLunge,f.rearLook]=keep;}
 const q=gBull.getContext('2d',{willReadFrequently:true});q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,FW,FH);q.imageSmoothingEnabled=false;
 const g=S.grind*.8;try{C.draw(q,f,Math.round(e.anchor.x+g),Math.round(e.anchor.y+hoofDrop(e,S)),k,1,{time:e.t,noShadow:true,px:1/k});}catch{}
 rim(q);o.drawImage(gBull,0,0);}
// Unterkante der Vorderhufe in einem Bild (nur vor der Mitte des Rinds, ab x0: die Hinterhufe stehen tiefer am Boden; unterste deckende Zeile, Mitte der deckenden Punkte in den untersten 6 Zeilen)
function hoofBox(q,W,H,x0=0,x1=W){const d=q.getImageData(0,0,W,H).data;let yb=-1;for(let y=H-1;y>=0&&yb<0;y--)for(let x=x0;x<x1;x++)if(d[(y*W+x)*4+3]>100){yb=y;break;}if(yb<0)return null;
 let n=0,sx=0;for(let y=Math.max(0,yb-5);y<=yb;y++)for(let x=x0;x<x1;x++)if(d[(y*W+x)*4+3]>100){n++;sx+=x;}return {x:sx/n,y:yb+1};}
// Hufe folgen dem Kopf nach unten; zerquetscht sinken sie durch bis auf den Brei über dem Halsstumpf
function hoofDrop(e,S){return S.burst?lerp(S.sink*.6,STUMP-e.P.y,ease((S.a-ST.s2)/.35)):S.sink*.6;}
const STUMP=76;
// Lichtkante: ein schwarzes Rind auf Schwarz bliebe unsichtbar; die Kante oben und links bekommt eine helle Fellfarbe (wie Licht von oben in der Arena)
function rim(q){const im=q.getImageData(0,0,FW,FH),d=im.data,A=i=>d[i*4+3]>100,out=new Uint8Array(FW*FH);
 for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){const i=y*FW+x;if(!A(i))continue;const l=x>0&&A(i-1),r=x<FW-1&&A(i+1),u=y>0&&A(i-FW);if(!l||!u)out[i]=1;else if(!r)out[i]=2;}
 for(let i=0;i<out.length;i++){if(!out[i])continue;const j=i*4,k=out[i]===1?.45:.22;d[j]=d[j]+(196-d[j])*k|0;d[j+1]=d[j+1]+(170-d[j+1])*k|0;d[j+2]=d[j+2]+(130-d[j+2])*k|0;}
 q.putImageData(im,0,0);}
// Schatten des Stiers fällt über das Gesicht (vor dem Aufprall dunkler, danach bleibt er)
function shadow(o,e,S){const a=S.a,v=a<0?.2+.5*ease((e.t)/IMP):.6*(1-S.lift);if(v<=0)return;const g=o.createLinearGradient(0,0,0,FH);g.addColorStop(0,`rgba(0,0,0,${v})`);g.addColorStop(.55,`rgba(0,0,0,${v*.55})`);g.addColorStop(1,'rgba(0,0,0,0)');o.fillStyle=g;o.fillRect(0,0,FW,FH);}
// Abdrücke der Hufe, Beule, Risse: Helm (Metall glänzt an den Bruchkanten, Leder reißt dunkel) oder Haut und Knochen
function damage(o,e,S,B){const P=e.P,y=P.y+S.sink,a=S.a,hc=e.helmLook,h=e.hasHelm,dark=h?'#14100e':'#3d0a0c',lite=h?(e.helm==='metal'?'#c9d2d6':'#8d7250'):'#8d2219';
 if(a<0&&!e.pre||S.burst)return;
 const C2=[{x:P.x-7,y:y+2},{x:P.x+7,y:y+2}],dent=e.pre?1:ease(a/.15);
 for(const c of C2){if(h){B(c.x-4,c.y,9*dent,2,dark);B(c.x-3,c.y+2,7*dent,1,lite);}else{B(c.x-3,c.y,7,2,'#5a0e0a');B(c.x-2,c.y+2,5,1,'#8d2219');}}
 const st=e.kill?S.st:Math.min(0,S.st);
 for(const k of e.cracks){if(k.st>Math.max(0,st))continue;if(!e.kill&&k.st>0)continue;const c0=C2[k.o],grow=e.pre&&k.st===0?1:cl((a-[0,ST.s1,ST.s2][k.st])/.2);let x=c0.x,yy=c0.y+2,an=k.o?k.an*.5:Math.PI-k.an*.5;
  for(let i=0;i<k.len*grow;i++){an+=(hsh(k.jit+i)-.5)*.7;x+=Math.cos(an);yy+=Math.abs(Math.sin(an))*.9+.15;B(x,yy,1,1,dark);if(h&&i%4===1)B(x,yy-1,1,1,lite);else if(!h&&S.st>=1&&i%5===2)B(x+1,yy,1,1,BONE[0]);}}
 // Blut läuft unter dem Helmrand bzw. aus der Platzwunde über die Stirn
 const runs=e.kill?[[-10,.9],[-4,1],[3,.7],[9,.9]]:h?[[-9,.6],[8,.5]]:[[-6,.9],[1,1],[7,.7]];
 if(a>.1||e.pre)for(const [dx,f] of runs){const L=Math.min(26,Math.max(0,(e.pre?a+.6:a)-.1)*(5+(S.st+1)*4)*f);B(P.x+dx,y+8,1,L,'#8d2219');B(P.x+dx,y+8+L,1,1,'#6b2420');}}
// Kopf zerquetscht: das echte Kopfbild einmal in Stücke zerlegt (Vorlage tier-shots.js), die Stücke werden unter den Hufen platt nach beiden Seiten gedrückt
function shatter(e,tt,S){const fw=M.faceShot.FW||FW,fh=M.faceShot.FH||FH,cv=document.createElement('canvas');cv.width=fw;cv.height=fh;const g=cv.getContext('2d',{willReadFrequently:true});
 const o={g:e.g,team:e.team,mood:'out',yaw:-.16,pale:.85,blood:1,hurt:1,noseCrack:1,sink:S.sink,tilt:S.tilt,zoom:1/1.12,shake:0,clear:true};
 M.faceShot.paint(g,fw,fh,o,tt);const A=g.getImageData(0,0,fw,fh).data;g.clearRect(0,0,fw,fh);M.faceShot.paint(g,fw,fh,{...o,noHead:true},tt);const N=g.getImageData(0,0,fw,fh).data;
 const own=new Int16Array(fw*fh).fill(-1);let x0=fw,y0=fh,x1=0,y1=0;
 for(let i=0,j=0;j<fw*fh;j++,i+=4){if(A[i+3]<128)continue;if(N[i+3]>=128&&Math.abs(A[i]-N[i])+Math.abs(A[i+1]-N[i+1])+Math.abs(A[i+2]-N[i+2])<6)continue;own[j]=0;const x=j%fw,y=(j/fw)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
 if(x1<=x0)return [];const cx=(x0+x1)/2,cy=(y0+y1)/2,seeds=[];
 for(let i=0;i<10;i++){const an=i/10*Math.PI*2+hsh(e.seed+i*1.7)*.6;seeds.push({x:cx+Math.cos(an)*(x1-x0)*.35*(.5+.6*hsh(e.seed+i*4.1)),y:cy+Math.sin(an)*(y1-y0)*.35*(.5+.6*hsh(e.seed+i*2.9))});}
 for(let j=0;j<own.length;j++){if(own[j]<0)continue;const x=j%fw,y=(j/fw)|0,sd=e.seed%97,nx=x+2*Math.sin(y*.55+sd),ny=y+2*Math.sin(x*.6+sd*3);let k=0,d=1e9;for(let i=0;i<seeds.length;i++){const dx=nx-seeds[i].x,dy=ny-seeds[i].y,q=dx*dx+dy*dy;if(q<d){d=q;k=i;}}own[j]=k;}
 const hc=e.helmLook,parts=[];
 for(let k=0;k<seeds.length;k++){let a0=fw,b0=fh,a1=-1,b1=-1;for(let j=0;j<own.length;j++)if(own[j]===k){const x=j%fw,y=(j/fw)|0;if(x<a0)a0=x;if(x>a1)a1=x;if(y<b0)b0=y;if(y>b1)b1=y;}if(a1<0)continue;
  const w=a1-a0+1,h=b1-b0+1,pc=document.createElement('canvas');pc.width=w;pc.height=h;const q=pc.getContext('2d'),im=q.createImageData(w,h),d=im.data;let n=0;
  for(let y=b0;y<=b1;y++)for(let x=a0;x<=a1;x++){const j=y*fw+x;if(own[j]!==k)continue;n++;const o4=((y-b0)*w+x-a0)*4,s4=j*4;let r=A[s4],gg=A[s4+1],bb=A[s4+2];
   let brk=0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=fw||yy>=fh)continue;const o2=own[yy*fw+xx];if(o2>=0&&o2!==k){brk=dy<0||dx<0?1:2;break;}}
   if(brk){const c=hc&&hc.mat==='metal'&&brk===2?'#3c3a38':brk===1&&hsh(x*3.1+y*7.7)<.22?BONE[2]:brk===1?'#8d2219':'#5a0e0a';r=parseInt(c.slice(1,3),16);gg=parseInt(c.slice(3,5),16);bb=parseInt(c.slice(5,7),16);}
   d[o4]=r;d[o4+1]=gg;d[o4+2]=bb;d[o4+3]=255;}
  if(n<4)continue;q.putImageData(im,0,0);
  // platt gedrückt: die Stücke rutschen zur Seite und nach unten weg, flach, kaum nach oben (die Hufe kommen von oben)
  const mx=a0+w/2,my=b0+h/2,dx=mx-cx,side=dx<0?-1:1,sp=40+hsh(e.seed+k*9.1)*60;
  parts.push({cv:pc,w,h,x:mx,y:my,vx:side*sp,vy:10+hsh(e.seed+k*5.5)*35,r:0,vr:(hsh(e.seed+k*6.6)-.5)*1.6,sq:1});}
 return parts;}
// Brei unter den Hufen (Hirn, Fleisch, Schädelbasis, Helmstücke), einmal festgelegt
function pulpOf(e){const A=e.g?.appearance||{},hair=hex(A.hair)||'#443025',skin=hex(A.skin)||'#c19169',sd=e.seed,m=[],hc=e.helmLook;
 for(let i=0;i<120;i++){const u=hsh(sd+i*1.31)*2-1,v=Math.sqrt(hsh(sd+i*2.77)),x=80+u*(22-v*5),y=86-v*(12-Math.abs(u)*5),k=hsh(sd+i*4.9);
  m.push({x,y,w:k<.5?2:3,h:2,c:i<20?'#4a0a08':k<.42?BRAIN[i%BRAIN.length]:k<.7?'#8d2219':k<.8?'#6e110b':k<.88?BONE[i%3]:k<.94&&hc?hc.col:k<.97?hair:skin});}
 return m;}
function paintPulp(o,e,B,S){const m=e.pulp??=pulpOf(e),k=S.a-ST.s2,sp=ease(k/.4);for(const q of m)B(80+(q.x-80)*(.7+.4*sp),q.y+(86-q.y)*.3*sp,q.w,q.h,q.c);
 for(let i=0;i<m.length;i+=7){const q=m[i],L=Math.min(8,k*(3+i%5));B(80+(q.x-80)*(.7+.4*sp),q.y+2,1,L,'#8d2219');}}
const VIG=new Map();
function vign(ctx,W,H,v){if(v<=0)return;const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.32,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'rgba(120,0,0,0)');g.addColorStop(1,`rgba(130,6,4,${v})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
// Einblendung wie in den Nahaufnahmen des Spiels (Vorlage tier-shots.js): Porträt und Name oben links, Balken unten
function finish(g,w,h,e,k){if(e.flash>0){g.fillStyle=`rgba(255,246,220,${e.flash*.55})`;g.fillRect(0,0,w,h);}
 const fi=1-ease(e.t/.3),fo=ease((e.t-(e.len-.35))/.35),fd=Math.max(fi,fo);if(fd>0){g.fillStyle=`rgba(0,0,0,${fd})`;g.fillRect(0,0,w,h);}
 const u=Math.min(w/660,h/420);g.save();const f=e.portrait;
 const pw=Math.round(72*u),ph=Math.round(90*u),px=Math.round(10*u),py=px;g.fillStyle='#17201c';g.fillRect(px-3,py-3,pw+6,ph+6);g.fillStyle='#e0b565';g.fillRect(px-2,py-2,pw+4,ph+4);if(f?.width)g.drawImage(f,px,py,pw,ph);
 g.textAlign='left';g.textBaseline='top';g.font=`bold ${Math.round(25*u)}px 'Courier Prime',monospace`;const name=String(e.g?.name||'').toUpperCase();g.fillStyle='#17201c';g.fillText(name,px+pw+12*u+2,py+2);g.fillStyle='#efe0b3';g.fillText(name,px+pw+12*u,py);
 {let zz=Math.round(15*u);do{g.font=`${zz}px 'Courier Prime',monospace`;}while(g.measureText(e.line1).width>w-pw-34*u&&--zz>8);g.fillStyle='#17201c';g.fillText(e.line1,px+pw+12*u+1,py+31*u+1);g.fillStyle='#e0b565';g.fillText(e.line1,px+pw+12*u,py+31*u);}
 if(k>=0){const al=cl(k/.18),bh=Math.round(66*u),by=h-bh;g.globalAlpha=al*.86;g.fillStyle='#0d0a08';g.fillRect(0,by,w,bh);g.globalAlpha=al;g.fillStyle='#a3231d';g.fillRect(0,by,w,Math.max(2,Math.round(3*u)));g.textAlign='center';
  const fit=(txt,p2,bold)=>{let zz=Math.round(p2*u);do{g.font=`${bold?'bold ':''}${zz}px 'Courier Prime',monospace`;}while(g.measureText(txt).width>w-40*u&&--zz>8);};
  const big=e.title.toUpperCase();fit(big,32,true);g.fillStyle='#17201c';g.fillText(big,w/2+2,by+8*u+2);g.fillStyle='#f29b83';g.fillText(big,w/2,by+8*u);
  fit(e.line3,16);g.fillStyle='#efe0b3';g.fillText(e.line3+(e.preview?'':'   ·   tap to skip'),w/2,by+43*u);}
 g.restore();}
function paintStamp(cv,e){const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,tt=e.t,S=state(e),a=pose(e),o=layers();
 const TZ=Math.max(.6,(W/160)/(Math.max(W/160,H/104)*1.12)),burst=S.burst;
 const mood=a<0?'terror':e.kill?(S.st<1?'pain':S.st<2?'shock':'out'):a<.35?'pain':a<.8?'shock':'out';
 if(burst&&!e.shards){try{e.shards=shatter(e,tt,S);}catch{e.shards=[];}}
 // Leistung (Nachtrag ST3d2): das Gesicht malt direkt ins Bild (spart die eigene Ebene in voller Größe und ihre Kopie). Die Leinwand wird danach aus
 // den Aufzeichnungen des Gesichts genommen, damit das Sprechsystem den Kopf nicht über die Hufe nachmalt.
 const FO={g:e.g,team:e.team,mood,yaw:-.16,pale:cl((a-.3)/1.6)*.85,blood:cl((a+(e.pre?.8:0))/1.2),hurt:cl((a+(e.pre?1:0))/1.2),noseCrack:e.kill&&S.st>=1?1:0,sink:S.sink,tilt:S.tilt,zoom:TZ,shake:0,black:true,
  noHead:burst,fx:burst?{stump:Math.max(.01,a-ST.s2)}:undefined,dark:e.kill?cl((a-2.4)/1)*.55:0};
 const z=TZ*1.12,s=Math.max(W/160,H/104)*z,x0=Math.round(W/2-160*s/2),y0=Math.round(Math.min(0,(H-104*s)*.42));
 const B=Bx(o);o.clearRect(0,0,FW,FH);
 damage(o,e,S,B);
 for(const st of e.stains)B(st.x,st.y,st.w,1,'#8a2a22');
 if(burst)paintPulp(o,e,B,S);
 if(e.shards)for(const p of e.shards){if(p.y>FH+30)continue;const sq=Math.max(.6,1-ease((a-ST.s2)/.6)*.4);o.save();o.translate(Math.round(p.x),Math.round(p.y));o.rotate(Math.round(p.r*4)/4);o.scale(1+(1-sq)*.4,sq);o.drawImage(p.cv,-p.w/2|0,-p.h/2|0);o.restore();}
 shadow(o,e,S);
 bull(o,e,S,e.P);
 for(const p of e.parts)B(p.x,p.y,p.s,p.s,p.c||(p.s>1?'#7d150e':'#b8352a'));
 const shx=Math.round(rnd(-1,1)*e.shake*s*.3),shy=Math.round(rnd(-1,1)*e.shake*s*.35);
 // Beben: das Gesicht verschiebt seine kleine Ebene beim Hochskalieren selbst (o.shake, ein Zufallswert je Achse); für diesen einen Aufruf bekommt es genau
 // die Verschiebung der Hufe (shx, shy), Maßstab wie in face-shots.js (Zug ins Bild 7 % über 5 s). So bebt alles gemeinsam ohne Kopie in voller Größe.
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;
 if(shx||shy){const sF=Math.max(W/160,H/104)*TZ*1.12*(1+.07*ease(tt/5)),R=Math.random,u=[.5+shx/sF,.5+shy/(sF*.7)];Math.random=()=>u.length?u.shift():R();try{M.faceShot.paint(ctx,W,H,{...FO,shake:1},tt);}finally{Math.random=R;}}
 else M.faceShot.paint(ctx,W,H,FO,tt);
 try{M.faceShot.records?.().delete(cv);}catch{}ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.drawImage(gOver,0,0,FW,FH,x0+shx,y0+shy,Math.round(FW*s),Math.round(FH*s));
 if(a>0)vign(ctx,W,H,Math.min(.6,(e.kill?.15+.15*S.st:.18)));
 finish(ctx,W,H,e,a);}

// ---------------------------------------------------------------- Umleitungen (nur für kind:'stamp')
const baseStepEntry=T.stepEntry;T.stepEntry=function(e,dt){return e?.kind==='stamp'?stampStep(e,dt):baseStepEntry.apply(this,arguments);};
const baseStep=T.step;T.step=function(dt){if(!T.cur&&T.q.length)T.cur=T.q.shift();const e=T.cur;if(e?.kind!=='stamp')return baseStep.apply(this,arguments);
 if(stampStep(e,dt))return true;T.cur=null;T.active=T.q.length>0;try{e.onEnd?.(e);}catch{}return T.active;};
const basePaint=T.paint;T.paint=function(cv,e=T.cur){if(e?.kind!=='stamp')return basePaint.apply(this,arguments);if(!cv||!M.faceShot)return false;const t0=performance.now();paintStamp(cv,e);T.ms=T.ms*.9+(performance.now()-t0)*.1;return true;};
// Für Tests und den Editor: Lage der Hufe und des Treffpunkts im Bild (160 × 104) zum Zeitpunkt e.t
// Für Tests: Unterkante der Hufe im letzten gemalten Bild und Treffpunkt auf dem Kopf (Bild 160 × 104)
T.stampProbe=function(e){const S=state(e),h=gBull?hoofBox(gBull.getContext('2d',{willReadFrequently:true}),FW,FH):null;return {hoof:h,head:{x:e.P.x,y:e.P.y+S.sink},a:S.a,st:S.st,anchor:e.anchor};};
})();
