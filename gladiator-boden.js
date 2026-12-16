// WAS DIE DATEI TUT: Bewegungen des Gladiators am Boden für alle Tierkämpfe (window.GLADI_BODEN): schützen (Arme vor Gesicht und Kopf, Knie vor den Bauch), wegrollen, rückwärts kriechen, treten, Gegenwehr am Bein, Aufprall von oben; nur Bild.
/* GEMEINSAME GLADIATOR-DATEI „AM BODEN“ (B3d3, 01.12.2026; ausgelagert aus dem Stier ST3c3b „Am Boden“ und ST3d „Kopf zerstampfen“, dist/stier-kampf.js)
   · Benutzt von Stier (stier-kampf.js), Bär (baer-kampf.js) und später Katze (KA3g3) und Hund. Jedes Tier entscheidet selbst, WANN der Liegende was tut
     (Lage, Mut, Kraft, Abstand), diese Datei liefert, WIE es aussieht: Schlüsselhaltungen, weiche Übergänge, Rolle und Kriechen mit festen Stützgliedern.
   · Gezeichnet über den Anschluss des Spiels für Sturz und Liegen (M.fallFx.pose, Schlüsselbilder wie sturz-fx.js; ohne sturz-fx.js nur für diese Figuren).
   · Haltung P: t Neigung des Körpers (d·1,35 = flach liegend; d = −1 auf dem Rücken, +1 auf dem Bauch), py Hub, l Neigung, h Kopf, fL/fR Füße, hM/hO Hände;
     Körpermaß: quer p[0] (auf dem Rücken: nach oben), längs p[1] (Füße 0, Hüfte −26, Kopf −62).
   · Keine Spielregel: Ob und wo ein Tier trifft, entscheidet der jeweilige Kampfkern. Lädt nichts nach, kostet je Liegendem nur ein paar Rechenschritte. */
(()=>{
const M=window.MG;if(!M||window.GLADI_BODEN)return;
const S=M.s,cl=M.clamp,TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,ease=k=>(k=cl(k,0,1),k*k*(3-2*k));
const G=window.GLADI_BODEN={};
const figS=V=>(V.g.height||180)/180*1.14,wideOf=V=>cl(.85+(V.g.weight||80)/420,.98,1.18)*(V.g.statureWide||1),faceOf=V=>Math.cos(V.a||0)>=0?1:-1;
G.figS=figS;G.wideOf=wideOf;G.faceOf=faceOf;G.ease=ease;
// ---------------------------------------------------------------- Schlüsselhaltungen (aus ST3c3b, unverändert)
const BGL=1.35;
const bgX=(px,py,t)=>{const s=Math.sin(t),c=Math.cos(t);return {tx:px-30*s,ty:py+30*c,c,s,t};};
const bgW=(X,p)=>[X.tx+X.c*p[0]-X.s*p[1],X.ty+X.s*p[0]+X.c*p[1]];
function bgKnee(h,x,y){const dx=x-h.x,dy=y-h.y,d=cl(Math.hypot(dx,dy),.01,31.95),a=Math.atan2(dy,dx),th=Math.acos(cl(d/32,-1,1));return {x:h.x+Math.cos(a-th)*16,y:h.y+Math.sin(a-th)*16};}
const bgLie=d=>({t:d*BGL,py:0,l:0,h:[0,0],fL:[-10,0],fR:[12,-2],hM:[2,-35],hO:[-17,-26]});// wie das Liegen des Spiels (sturz-fx.js LIE_LIMBS)
function bgCover(d,tr){return d<0?{t:-1.2,py:2,l:4,h:[1.5,2.5+tr*.4],fL:[7,-15],fR:[12,-17+tr*.5],hM:[10,-57+tr*.6],hO:[5,-60],v:1}/* ARM1: v = Unterarme liegen vor Gesicht und Rumpf */// auf dem Rücken: Knie an die Brust, Unterarme vors Gesicht
 :{t:1.18,py:3,l:3,h:[1,3+tr*.4],fL:[-12,-11],fR:[-6,-13+tr*.5],hM:[3,-60+tr*.6],hO:[-1,-62],v:1};}// auf dem Bauch: zusammengerollt, Hände über dem Hinterkopf
function bgMix(A,B,k){if(k<=0)return A;if(k>=1)return B;const m=(a,b)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k)];return {t:lerp(A.t,B.t,k),py:lerp(A.py,B.py,k),l:lerp(A.l,B.l,k),h:m(A.h,B.h),fL:m(A.fL,B.fL),fR:m(A.fR,B.fR),hM:m(A.hM,B.hM),hO:m(A.hO,B.hO),v:k>.5?B.v:A.v};}
function bgRoll(d,u){const s=Math.sin(u*Math.PI),C0=bgCover(d,0);// eine Rolle: auf die Seite (Körper hebt sich, Knie und Arme eng), wieder flach
 return bgMix({...C0,hM:[8,-46],hO:[4,-48],l:2},{t:d*(BGL-.45),py:5,l:3,h:[1,2],fL:[6,-14],fR:[10,-16],hM:[9,-44],hO:[5,-47],v:1},s);}
// Wegschieben: Zyklus aus Nachsetzen (Körper ruht, Füße/Hände greifen neu) und Schub (Körper gleitet um D zum Kopf hin, die stützenden Glieder stehen fest)
const BG_CYC={scoot:.75,crawl:.85},BG_D={scoot:9,crawl:8};
function bgScoot(u,m){// auf dem Rücken, auf die Ellbogen gestützt, Fersen schieben; m: Schubweg in Körpereinheiten in diesem Zyklus
 const re=u<.45,k=re?ease(u/.45):1,bend=[8,lerp(-4,-12,k)],lift=re?Math.sin(k*Math.PI)*2:0;
 const fy=re?bend[1]:-12+m,hy=re?lerp(-31,-38,k):-38+m;
 return {t:-1.15,py:4,l:3,h:[1,1],fL:[6+lift,fy+1],fR:[10+lift,fy],hM:[-9,hy],hO:[-12,hy+3]};}
function bgCrawl(u,m,Dm){// auf dem Bauch, Ellbogen ziehen abwechselnd (der ziehende Unterarm liegt fest im Sand), das gegenüberliegende Knie schiebt nach
 // m: Schubweg dieses Zyklus bis jetzt, Dm: ganzer Schubweg je Zyklus (Körpereinheiten). Hand A greift in der ersten Hälfte vor, Hand B in der zweiten.
 const half=u<.5?0:1,v=(u-half*.5)/.5,re=v<.4,k=ease(re?v/.4:1),R=-66,lift=re?2*Math.sin(k*Math.PI):0;
 const A=half===0&&re?[3-lift,lerp(R+Dm,R,k)]:[3,R+m],Bh=half===1&&re?[3-lift,lerp(R+Dm,R,k)]:[3,half?R+m-Dm/2:R+Dm/2+m];
 const kA=[-11+3*Math.sin(u*TAU),lerp(-10,-4,.5+.5*Math.cos(u*TAU))],kB=[-11-3*Math.sin(u*TAU),lerp(-10,-4,.5-.5*Math.cos(u*TAU))];
 return {t:1.25,py:1+.6*Math.sin(u*TAU*2),l:2,h:[1.5,-1],hM:A,hO:Bh,fL:kB,fR:kA};}
const bgSide=V=>(V.fallSide||-1)>0?1:-1;
const bgHead=V=>faceOf(V)*bgSide(V);// wohin sein Kopf zeigt (Welt-x)
Object.assign(G,{BGL,X:bgX,W:bgW,knee:bgKnee,lie:bgLie,cover:bgCover,mix:bgMix,roll:bgRoll,CYC:BG_CYC,D:BG_D,scoot:bgScoot,crawl:bgCrawl,side:bgSide,head:bgHead});
// ---------------------------------------------------------------- Neu (B3d3): Treten nach dem Tier, Gegenwehr am gepackten Bein
// Treten (nur auf dem Rücken): Knie vor den Bauch (gespannt), dann stoßen beide Beine zugleich zum Tier an seinen Füßen hin, schnell zurück;
// die Arme bleiben verschränkt vor dem Gesicht, der Oberkörper hebt sich etwas, der Kopf schaut zum Tier. u: 0 … 1 im Zyklus (G.KICK_T Sekunden).
const KICK_T=.72;G.KICK_T=KICK_T;
function kickPose(u,tr=0){const ch={fL:[8,-14],fR:[12,-16]},ex={fL:[4,3],fR:[8,2.5]},a=u<.42?0:u<.56?ease((u-.42)/.14):1-ease((u-.56)/.44);
 const m=(p,q)=>[lerp(p[0],q[0],a),lerp(p[1],q[1],a)];
 return {t:-1.12+.06*a,py:3-1*a,l:4,h:[2.5-1.5*a,3+tr*.4],fL:m(ch.fL,ex.fL),fR:m(ch.fR,ex.fR),hM:[9,-55+tr*.6],hO:[5,-58],v:1};}
G.kick=kickPose;
// wie weit die Beine gerade gestreckt sind (0 gespannt … 1 ganz gestreckt), für Treffer am Tier und Nahaufnahme
G.kickOut=u=>u<.42?0:u<.56?ease((u-.42)/.14):1-ease((u-.56)/.44);
// Gegenwehr, während ein Tier das Bein im Maul hat (Bär B3d1, Katze KA3g1): das gepackte Bein bleibt, wie es liegt (der Kampfkern zieht daran),
// das freie Bein tritt, wenn er tritt; die Hände greifen über dem Kopf in den Sand und krallen sich ein; beim Stich krümmt er sich hoch und stößt
// mit der Waffenhand zum Tier. w = {k:'kick'|'stab'|'claw', s: Sekunden seit Beginn}, held: 'l'|'r' (gepacktes Bein), tm: Kampfzeit.
function wehrPose(d,held,w,tm){const P=bgLie(d),sg=d<0?1:-1,free=held==='l'?'fR':'fL',s=w?w.s:9;
 const ku=w&&w.k==='kick'&&s<.55?s/.55:1,pull=ku<.45?ease(ku/.45):1-ease((ku-.45)/.55),base=P[free];
 P[free]=ku>=1?base:ku<.45?[lerp(base[0],sg*9,pull),lerp(base[1],-13,pull)]:[lerp(base[0],sg*lerp(4,9,pull),Math.min(1,pull*1.6)),lerp(base[1],lerp(3,-13,pull),Math.min(1,pull*1.6))];
 const ss=w&&w.k==='stab'&&s<.5?Math.sin(Math.PI*s/.5):0,dig=w&&w.k==='claw'&&s<.9?ease(s/.15)*(1-ease((s-.7)/.2)):0;
 const cyc=ph=>{const u=((tm*1.9+ph)%1+1)%1,re=u<.35,k=ease(re?u/.35:(u-.35)/.65);return re?[sg*lerp(-2,3,Math.sin(k*Math.PI)),lerp(-66,-75,k)]:[sg*-2.5,lerp(-75,-66,k)];};
 let hM=cyc(0),hO=cyc(.5);hM=[lerp(hM[0],sg*-3.5,dig),lerp(hM[1],-73,dig)];hO=[lerp(hO[0],sg*-3.5,dig),lerp(hO[1],-71,dig)];
 P.hM=[lerp(hM[0],sg*13,ss),lerp(hM[1],-26,ss)];P.hO=hO;P.t=P.t-d*.3*ss;P.h=[.6*Math.sin(tm*7.3),.8*ss];return P;}
G.wehr=wehrPose;
// ---------------------------------------------------------------- Ort der Glieder in der Welt (aus ST3c3b)
const HY={head:-62,neck:-56,chest:-47,belly:-35,ls:-49,rs:-49,lua:-43,rua:-43,lfa:-35,rfa:-35,lh:-35,rh:-35,lt:-23,rt:-23,lsh:-11,rsh:-11,lf:-2,rf:-2};G.HY=HY;
// Stelle am Liegenden in seiner jetzigen Haltung: Beine und Arme folgen Füßen und Händen, damit Horn, Maul oder Pranke genau dort treffen
function bgPoint(V,part){const P=V.bgP,X=bgX(12+30*Math.sin(P.t),5-30*Math.cos(P.t)-P.py,P.t),s=figS(V),L=part[0]==='l',r=part.slice(1),LEGK={t:.35,sh:.7,f:1},ARMK={ua:.35,fa:.7,h:1};
 let q;if(LEGK[r]!=null&&(L||part[0]==='r')){const f=L?P.fL:P.fR,k=LEGK[r];q=[f[0]*k,lerp(-26,f[1],k)];}else if(ARMK[r]!=null&&(L||part[0]==='r')){const h=L?P.hO:P.hM,k=ARMK[r];q=[lerp(L?-3:3,h[0],k),lerp(-47,h[1],k)];}else q=[0,HY[part]??-45];
 const w=bgW(X,q);return {x:V.x+faceOf(V)*s*wideOf(V)*w[0],y:V.y+s*w[1]};}
G.point=bgPoint;
// Welt-Ort der Glieder (für Tests und Messung): Becken, Hände, Füße, Kopf
G.world=V=>{const P=V.bgP;if(!P)return null;const X=bgX(12+30*Math.sin(P.t),5-30*Math.cos(P.t)-P.py,P.t),s=figS(V)*wideOf(V),f=faceOf(V),w=p=>{const q=bgW(X,p);return {x:V.x+f*s*q[0],y:V.y+figS(V)*q[1]};};
 return {pelvis:w([0,-30]),hM:w(P.hM),hO:w(P.hO),fL:w(P.fL),fR:w(P.fR),head:w([0,-62])};};
// Wo liegt ein Punkt der Welt längs seines Körpers? (−62 Kopfende … 0 Füße, darüber hinaus: hinter den Füßen). Liegend flach genug für die Wahl der Abwehr.
G.along=(V,x)=>{const s=figS(V)*wideOf(V),d=bgSide(V),f=faceOf(V),X=bgX(12+30*Math.sin(d*BGL),5-30*Math.cos(d*BGL),d*BGL),u=(x-V.x)/(f*s)-X.tx;return -u/X.s;};
// ---------------------------------------------------------------- Ablauf je Bild: weicher Übergang, Rolle und Kriechen mit festen Stützgliedern (aus ST3c3b)
// g = V.bg (Zustand; der Kampfkern setzt g.kind beim Wechsel und g.from/g.fk/g.t/g.cyc/g.push zurück, wie ST3c3b), E = {left, th, BX, BY, rollD, tar}:
// left Sekunden bis zum Aufstehen, th ob ein Tier droht (Zittern der Arme), BX/BY Arena, tar(g,dt) eigene Zielhaltung für weitere Arten (Treten, Gegenwehr).
G.state=V=>({kind:'none',t:0,from:null,fk:1,cyc:0,rolls:0,ep:S.battle.time,crawlTry:null,rollTry:{},d:bgSide(V),moved:0,tr:0});
G.run=function(V,dt,E){const g=V.bg,d=g.d,left=E.left,BX=E.BX,BY=E.BY;
 g.t+=dt;const rate=g.kind==='cover'?1/.28:g.kind==='none'?(left<.75?1/Math.max(.1,left-.3):1/.45):g.kind==='kick'||g.kind==='wehr'?1/.22:1/.3;g.fk=Math.min(1,g.fk+dt*rate);
 g.tr=Math.sin((S.battle.time+(V.seed||0))*23)*.6+Math.sin((S.battle.time+(V.seed||0))*11)*.4;
 let tar,s=figS(V)*wideOf(V);
 if(g.kind==='cover')tar=bgCover(d,g.tr*(E.th?1:.3));
 else if(g.kind==='roll'){const T=.48,u=Math.min(1,g.t/T),dy=(E.rollD||15)*Math.sin(u*Math.PI)*dt/T*Math.PI/2;tar=bgRoll(d,u);
  if(g.fk>=1){V.y=cl(V.y+g.ry*dy,BY[0],BY[1]);V.x=cl(V.x+g.rx*dy*.3,BX[0],BX[1]);}else g.t=0;
  if(u>=1){g.cyc++;g.t=0;}}
 else if(g.kind==='crawl'){const sc=d<0?'scoot':'crawl',T=BG_CYC[sc],D=BG_D[sc]*(V.down?.55:1),u=(g.t%T)/T,c=Math.floor(g.t/T);
  if(c!==g.cyc){g.cyc=c;g.push=0;}
  const pv=v=>v<.4?0:ease((v-.4)/.6),wantC=sc==='scoot'?D*(u<.45?0:ease((u-.45)/.55)):D/2*(u<.5?pv(u/.5):1+pv((u-.5)/.5));
  if(g.fk>=1){const step=Math.max(0,wantC-(g.push||0));g.push=(g.push||0)+step;V.x=cl(V.x+bgHead(V)*step,BX[0],BX[1]);g.moved+=step;}else g.t=0;
  const m=(g.push||0)/s;tar=sc==='scoot'?bgScoot(u,m):bgCrawl(u,m,D/s);}
 else tar=(E.tar&&E.tar(g,dt))||bgLie(d);
 let P=g.from?bgMix(g.from,tar,ease(g.fk)):tar;g.base=P;
 if(V.bgJ){const J=V.bgJ;J.t+=dt;const k=J.t<.12?Math.sin(J.t/.12*Math.PI/2):Math.max(0,1-(J.t-.12)/.35);P={...P,py:P.py+J.a*k,h:[P.h[0],P.h[1]-J.a*.3*k]};if(J.t>.5)delete V.bgJ;}
 V.bgP=P;V._bgOn=g.kind!=='none'||g.fk<1||!!V.bgJ;if(!V._bgOn){g.from=null;}
 V.moveSpeed=0;};
// kurzer Ruck am Liegenden (Horn, Huf, Pranke): Körper wird angehoben bzw. gestoßen
G.jolt=(V,a)=>{if(V&&V.bgP)V.bgJ={t:0,a};};
// ---------------------------------------------------------------- Aufprall von oben (aus ST3d „Kopf zerstampfen“): sieht es kommen, Arme vor das Gesicht, Kopf weg;
// wegrollen; Kopf in den Sand gedrückt; zucken und erschlaffen (tot) oder benommen liegen (Arme sinken langsam vom Gesicht).
// V.stp = {k:'see'|'roll'|'hit'|'twitch'|'slack'|'daze'|'end', t, by, press, dead}; E = {BY, on(by): läuft der Angriff des Tiers noch?}
const STP_SPLAY=d=>d<0?{t:-1.32,py:-.5,l:0,h:[0,0],fL:[-13,1],fR:[14,-1],hM:[18,-40],hO:[-21,-30]}:{t:1.36,py:-.5,l:0,h:[0,0],fL:[-11,1],fR:[13,-1],hM:[16,-36],hO:[-19,-26]};
G.splay=STP_SPLAY;
G.blow=function(V,dt,E){const BY=E.BY,S0=V.stp,g=V.bg||(V.bg={kind:'stamp',t:0,from:null,fk:1,cyc:0,rolls:0,ep:S.battle.time,crawlTry:null,rollTry:{},d:bgSide(V),moved:0,tr:0}),d=g.d;
 if(g.kind!=='stamp'||S0.k!==S0.k0){g.from=g.base||bgLie(d);g.fk=0;g.kind='stamp';S0.k0=S0.k;}
 if(!V.g.dead&&!V.down&&!(V.fallTimer>(V.riseDuration||1.25))||(S0.k==='see'||S0.k==='end')&&!E.on(S0.by)&&S0.t>.3&&S0.k0===S0.k&&S0.k!=='end'){S0.k='end';S0.t=Math.max(S0.t,.4);}// vorbei oder er steht auf: weich zurück ins Liegen des Spiels
 if(S0.k==='end'&&!V.g.dead&&!V.down&&!(V.fallTimer>(V.riseDuration||1.25))){delete V.stp;g.kind='none';V.bgP=g.base||bgLie(d);return;}
 S0.t+=dt;const t=S0.t,tm=S.battle.time+(V.seed||0),tr=Math.sin(tm*23)*.6+Math.sin(tm*11)*.4;let tar,rate=1/.2;
 const C0=bgCover(d,tr*.6),turn=[C0.h[0]-2.2,C0.h[1]];// Kopf weg vom Tier gedreht
 if(S0.k==='see'||S0.k==='end'){tar={...C0,h:turn};rate=1/.18;if(S0.k==='end'&&t>.6){delete V.stp;g.kind='none';V.bgP=g.base;return;}}
 else if(S0.k==='roll'){const T=.42,u=Math.min(1,t/T);tar=bgRoll(d,u%1);rate=1/.08;S0.ry??=(V.y<(BY[0]+BY[1])/2?1:-1);if(g.fk>=1||t>.08){const dy=18*Math.sin(u*Math.PI)*dt/T*Math.PI/2;V.y=cl(V.y+S0.ry*dy,BY[0],BY[1]);}
  if(t>=T*2){S0.k='see';S0.t=0;}else if(t>=T&&!S0.r2){S0.r2=1;}if(S0.r2&&t>=T)tar=bgRoll(d,(t-T)/T);}
 else{const X=bgX(0,0,(g.base||C0).t),down=[X.s,X.c],pr=S0.press||0;
  if(S0.k==='hit'){// Aufprall: Kopf in den Sand gedrückt, Arme vom Gesicht weggeschlagen, Beine stoßen
   const k=ease(t/.16),Sp=STP_SPLAY(d),A=bgMix(C0,Sp,k*.7);tar={...A,py:A.py-1.2*k,h:[turn[0]+down[0]*4*pr,turn[1]+down[1]*4*pr],fL:[A.fL[0]-3*Math.sin(t*40)*(1-k*.5),A.fL[1]],fR:[A.fR[0]+3*Math.sin(t*37),A.fR[1]]};rate=1/.1;
   if(t>=.25){S0.k=S0.dead?'twitch':'daze';S0.t=0;}}
  else if(S0.k==='twitch'){// Arme und Beine zucken, immer schwächer, dann erschlaffen sie
   const Sp=STP_SPLAY(d),fade=Math.max(0,1-t/1.6),z=(i,f)=>Math.sin(tm*f+i*1.7)*Math.max(0,Math.sin(tm*f*.37+i))*fade;
   tar={...Sp,py:Sp.py-1*pr,h:[down[0]*4*pr,down[1]*4*pr],hM:[Sp.hM[0]+3*z(1,31),Sp.hM[1]+2*z(2,27)],hO:[Sp.hO[0]+3*z(3,29),Sp.hO[1]+2*z(4,33)],fL:[Sp.fL[0]+3*z(5,23),Sp.fL[1]-2*Math.abs(z(6,21))],fR:[Sp.fR[0]+3*z(7,26),Sp.fR[1]-2*Math.abs(z(8,24))]};rate=1/.25;
   if(t>=2.4){S0.k='slack';S0.t=0;}}
  else if(S0.k==='slack'){tar=bgLie(d);rate=1/.8;if(t>1){delete V.stp;g.kind='none';V.bgP=tar;V._bgOn=false;return;}}
  else{// benommen: die Arme sinken langsam vom Gesicht, der Kopf rollt etwas, sonst still
   const Sp=STP_SPLAY(d),k=ease(t/1.6),A=bgMix(C0,Sp,.35+.5*k),wob=Math.sin(tm*1.7)*.8;tar={...A,h:[A.h[0]+wob+down[0]*3*pr,A.h[1]+down[1]*3*pr]};rate=1/.4;
   if(t>=2.6&&!pr){delete V.stp;g.kind='none';V.bgP=g.base;return;}}}
 g.fk=Math.min(1,g.fk+dt*rate);const P=g.from?bgMix(g.from,tar,ease(g.fk)):tar;g.base=P;V.bgP=P;V._bgOn=true;V.moveSpeed=0;};
// ---------------------------------------------------------------- Anschluss an das Zeichnen des Spiels (aus ST3c3b)
function bgFx(V){const F=V._bgFx||(V._bgFx={S:false,C:false,hold:false,sh:1,T:null,P:null,hx:0,hy:0,
  lift(){return F.T.ty;},tilt(){return F.T.t;},tx(){return F.T.tx;},lean(){return F.P.l;},
  leg(side,hip,foot,knee){const p=side==='l'?F.P.fL:F.P.fR;let fx=p[0],fy=p[1];const dx=fx-hip.x,dy=fy-hip.y,dd=Math.hypot(dx,dy);if(dd>31.4){fx=hip.x+dx*31.4/dd;fy=hip.y+dy*31.4/dd;}
   const kn=bgKnee(hip,fx,fy);foot.x=fx;foot.y=fy;knee.x=kn.x;knee.y=kn.y;return 0;},
  hands(m,o,wa,sh){const out={m,o,a:.1-F.T.t,front:!!F.P.v},b=F.V.g.body;for(const [k,sd,p] of [['m','r',F.P.hM],['o','l',F.P.hO]]){if(b[sd+'ua']?.fracture||b[sd+'fa']?.fracture)continue;
    const r=sh[sd];let x=p[0],y=p[1];const dx=x-r.x,dy=y-r.y,dd=Math.hypot(dx,dy);if(dd>27){x=r.x+dx/dd*27;y=r.y+dy/dd*27;}out[k]={x,y};}return out;}});
 F.V=V;F.P=V.bgP;F.T=bgX(12+30*Math.sin(F.P.t),5-30*Math.cos(F.P.t)-F.P.py,F.P.t);F.hx=F.P.h[0];F.hy=F.P.h[1];F.sh=cl(Math.abs(F.P.t)/1.1,0,1);return F;}
G.fx=bgFx;
// Einmal je Bild aufrufen: legt den Anschluss über M.fallFx (bleibt, wenn er schon liegt; Figuren mit eigener Nahaufnahme-Haltung _ldFx gehen vor)
G.hook=function(){const F0=M.fallFx;if(F0?.gladiBg)return;
 M.fallFx={gladiBg:1,stierBg:1,base:F0,get on(){return true;},get active(){return F0?F0.active:true;},
  pose(a,t){if(a?._bgOn&&a.bgP&&!a._ldFx)return bgFx(a);return F0?.on?F0.pose(a,t):null;},busy(a){return !!(a?._bgOn&&a.bgP)||!!F0?.busy?.(a);},onDown(a){F0?.onDown?.(a);},
  state:F0?.state,clip:F0?.clip,evalClip:F0?.evalClip,N:F0?.N};};
})();
