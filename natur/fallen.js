// WAS DIE DATEI TUT: FS12 (NATUERLICH_FAHRPLAN.md): Alle Arten zu fallen (M.natur.fallen). Nur Bild, nur im Kampffenster von AT3, seit FS19 eingeschaltet, aus mit ?fs12=0. Baut auf schwerkraft.js (FS11) auf, das den gewöhnlichen Sturz nach hinten behält.
// Arten nach vorn: brett (steif aufs Gesicht), haende (Knie, Hände, Brust), schild (fängt sich mit dem Schild), schulter (rollt über Brust und Schulter ab), knie (auf ein Knie, dann um), beine (Beine weggezogen), seite (auf die Hüfte), schlaff
// Arten nach hinten: knie, beine, gehoben (von den Füßen geschlagen), seite, schlaff · dazu beide Richtungen aus dem Knien (kniend)
// So geht es: Je Sturz entsteht beim ersten Bild eine Bahn (rechne): wenige Haltungen mit Zeiten aus der Schwerkraft (freier Fall der Hüfte, Kippen als umgekehrtes Pendel). Vor jedem Aufprall wird es schneller (Steigung), danach federt es kurz.
//    Kopf und Hände hängen mit eigenem Gewicht daran, werden nachgezogen, schlagen auf und bleiben liegen. Beginn ist die zuletzt gemalte Haltung, das Ende das Liegen von arena.js.
// Waffe und Schild (flug): lösen sich einzeln aus der Hand, fallen mit eigenem Gewicht, schlagen auf, springen einmal kurz und rutschen dorthin, wo das Spiel sie liegen lässt. Gilt auch für die Stürze aus FS11.
// Vom Kampf vorgegeben und unverändert: wann, wie lange, wohin (a.fallSide). Auswahl aus eigenem Darstellungszufall, kein Kampfzufall, kein Spielstand. Wirft etwas einen Fehler, malt wieder, was vorher malte.
// Kleine Stellen FS12 in arena.js: FX.frei malt die freien Stücke, FX.losW und FX.losS nehmen sie einzeln aus der Hand.
(()=>{
const M=window.MG,F0=M&&M.fallFx,N=M&&M.natur,Q=N&&N.schwerkraft;if(!Q||N.fallen||!Q.bild)return;
const{lage,raus,rein,liegeHuefte,T,LIEGT}=Q,kl=(x,a,b)=>x<a?a:x>b?b:x,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)},zw=(a,b,u)=>a+(b-a)*u,dreh=w=>Math.atan2(Math.sin(w),Math.cos(w));
const RUECKEN=20,HALS=16,BEIN=16,ARM=26.8,G=560,NB=109,DT=T/(NB-1),WEICH=.16,KAN=20;
// Kanäle: 0/1 Hüfte 2 Neigung 3 Vorlage 4/5 Kopf 6/7 Fuß vorn 8/9 Fuß hinten 10/11 vordere Hand 12/13 hintere Hand 14/15 Fußwinkel vorn, hinten 16 Waffenwinkel 17 Kraft der Arme 18 Kraft des Nackens
const fall=h=>Math.sqrt(2*Math.max(1,h)/(G*.88));                                             // so lange fällt etwas aus der Höhe h
const kippt=(t0,om,t1,L)=>{let w=Math.max(.03,t0),t=0;om=Math.max(.2,om);while(w<t1&&t<1){om+=G/L*Math.sin(Math.min(w,1.57))*.004;w+=om*.004;t+=.004}return t};   // so lange kippt ein Stab der Länge L

// ══════ Haltungen je Art. k(Zeit, Hüfte, Neigung, {…}): c Aufprall der Hüfte, d Aufprall des Rumpfs ══════
function folge(art,S,o){const{rolle:R,z,ende:E}=o,vor=E>0,B=1-R,H=liegeHuefte(E),X=lage(H[0],H[1],E),K=[],st=o.stoss,l=v=>raus(X,...v),
  LIEGE={r:l([12,-2]),f:l([-10,0]),m:l([2,-35]),o:l([-17,-26]),wr:E,wf:E,w:vor?.4:-Math.PI,kr:vor?90:70,na:60};
 let P={r:S.r,f:S.f,m:S.m,o:S.o,wr:0,wf:0,w:S.w,l:S.l,kr:150,na:zw(60,230,R),kopf:0};
 if(S.r[1]<-3)P.wr=S.t;if(S.f[1]<-3)P.wf=S.t;
 const k=(t,h,th,q={})=>{P=Object.assign({},P,{c:0,d:0},q);K.push(Object.assign({t,h,th},P))},n=(t,h,th,q)=>k(K[K.length-1].t+t,h,th,q);
 k(0,S.h,S.t);const sx=(S.r[0]+S.f[0])/2,vr=Math.max(S.r[0],2),schl=art==='schlaff'||o.schlaff,arm=schl?{kr:14,na:14}:{},hx=S.h[0],hy=S.h[1];
 // Ende: der Rumpf liegt, die Beine fallen nach, erst das eine, dann das andere
 const ausliegen=(hoch,dt=.16)=>{const e=K[K.length-1];n(dt*.45,[H[0],H[1]-.8*B],E-Math.sign(E)*.05*zw(1,.3,R),{r:[zw(e.r[0],LIEGE.r[0],.6),Math.min(e.r[1],-3)-hoch*.6],f:[zw(e.f[0],LIEGE.f[0],.6),LIEGE.f[1]*.4-hoch*.25],wr:E,wf:E,l:0,m:LIEGE.m,o:LIEGE.o,w:LIEGE.w,kopf:vor?1.5:-1.5,...arm});n(dt*.8,H,E,{...LIEGE,r:[LIEGE.r[0],LIEGE.r[1]+(hoch>6?0:0)],c:1,d:1,kopf:0});n(.5,H,E)};
 if(vor){
  if(art==='kniend'){const t=kippt(Math.max(.15,S.t),1.4+st*1.6,1,30);n(t*.55,[hx+7,-11],.62,{m:schl?[hx+24,-14]:[hx+37,-8],o:schl?[hx+8,-14]:[hx+26,-12],l:2,wr:.7,wf:.8,...arm});
   n(t*.45,[hx+22,-8],1.05,{m:schl?[hx+36,-3]:[hx+48,-1],o:schl?[hx+22,-6]:[hx+38,-2],d:!schl,r:[S.r[0]+8,-1],f:[S.f[0]+14,-1],l:1,kopf:schl?3:-2});n(.12,H,E,{c:1,d:1,r:[10,-6],f:[6,-2],wr:E,wf:E,l:0,kopf:1});ausliegen(2+6*B)}
  else if(art==='brett'){// steif über die Zehen, die Arme kommen zu spät
   const fx=vr-2,r=Math.hypot(hx-fx,hy),p0=Math.atan2(hx-fx,-hy),p1=1.3,t0=.05,te=t0+kippt(.16,1.5+st*1.8,E,44);
   for(const u of[.14,.32,.56,.8]){const th=zw(Math.max(S.t,.02),E,u),p=zw(p0,p1,Math.pow(u,.9)),A=[fx+zw(r,31,u)*Math.sin(p),-zw(r,31,u)*Math.cos(p)],Y=lage(A[0],A[1],th),t=t0+kippt(.16,1.5+st*1.8,.16+(E-.16)*u,44);
    k(t,A,th,{l:0,f:[zw(S.f[0],5,u),-Math.sin(u*2.6)*5],wf:th*.9+.25*Math.sin(u*3),r:[vr,0],wr:th*.45,m:raus(Y,...(u<.5?[24,-56]:[20,-46])),o:raus(Y,...(u<.5?[-16,-58]:[14,-52])),w:th+zw(-.9,-.2,u),kr:120,kopf:u>.6?-1:1})}
   k(te,H,E+.03,{c:1,d:1,r:[15,-1],f:[7,-4],wr:E,wf:E,m:[H[0]+31,-1],o:[H[0]+23,-3],kopf:2.5,w:.5});ausliegen(13,.24)}
  else if(art==='beine'){const tb=fall(-hy-2)+.03;// ein Tritt zieht ihm die Beine nach hinten weg, er fällt flach
   k(tb*.42,[hx+11,hy+3],.42,{r:[vr-14,-11],f:[S.f[0]-13,-8],wr:.7,wf:.9,m:[hx+34,-42],o:[hx+22,-46],w:-.5,l:2,kopf:-1});
   k(tb*.75,[hx+28,hy*.6],.92,{r:[2,-19],f:[-8,-13],wr:1.2,wf:1.3,m:[hx+52,-10],o:[hx+44,-13],w:0,kopf:-2,l:1});
   k(tb,[H[0],H[1]],E-.08,{c:1,d:1,r:[11,-15],f:[4,-10],wr:E,wf:E,m:[H[0]+28,-1],o:[H[0]+20,-3],l:0,kopf:zw(2,-2,R)});ausliegen(zw(9,5,R),.24)}
  else if(art==='schulter'){// Hände und Schulter zuerst, die Hüfte rollt hoch nach, die Beine schwingen aus
   k(.11,[hx+6,hy+4],.42,{l:4,m:[hx+30,-34],o:[hx+20,-34],w:.1,kopf:2});k(.3,[hx+24,-21],1.12,{l:3,r:[vr+2,-1],wr:.8,f:[S.f[0]+9,-8],wf:1.1,m:[hx+49,-1],o:[hx+42,-3],d:1,kopf:3,w:.3});
   n(.13,[hx+36,-11],1.72,{l:1,r:[13,-13],f:[7,-24],wr:1.7,wf:1.8,m:[hx+52,-1],o:[hx+38,-2],d:1,kopf:2});n(.15,H,E,{c:1,r:[13,-7],f:[8,-9],wr:E,wf:E,l:0,kopf:0});ausliegen(3,.17)}
  else if(art==='knie'||art==='schlaff'){const x1=schl?hx+11:hx+15,t1=(schl?.02:.09)+fall(-hy-13),st2=schl?0:1;// die Beine geben nach, ein Knie schlägt auf, kurz hält er sich, dann kippt er um
   if(st2)k(t1*.5,[hx+7,hy+4],.24,{r:[vr+7,-5],wr:-.1,f:[S.f[0]+1,-1],wf:.3,m:[hx+20,-34],o:[hx+3,-32],w:.3,l:4,kopf:1});
   k(t1,[x1,-13],schl?.34:.2,{c:1,r:[st2?vr+12:vr,0],wr:0,f:[S.f[0]+(st2?8:4),-1],wf:.85,m:schl?[x1+15,-20]:[x1+19,-24],o:schl?[x1-3,-18]:[x1+4,-23],w:.8,l:schl?6:4,kopf:schl?4:2,...arm});
   if(st2)n(zw(.05,.11,z(4)),[x1+2,-12.5],.33,{l:5,kopf:3});const t2=schl?.27:.25;
   n(t2*.6,[x1+11,-10],.85,{r:[vr+5,-1],wr:.5,f:[2,-2],wf:1,m:schl?[x1+28,-6]:[x1+39,-9],o:schl?[x1+9,-10]:[x1+26,-12],l:2,kopf:schl?3:-1});
   n(t2*.4,H,E,{c:1,d:1,r:[14,-4],f:[7,-5],wr:E,wf:E,l:0,m:schl?[H[0]+20,-2]:[H[0]+27,-1],o:schl?[H[0]+4,-4]:[H[0]+17,-3],kopf:2.5});ausliegen(schl?3:5,.18)}
  else if(art==='seite'){const t1=.08+fall(-hy-5);// das vordere Bein knickt weg, die Hüfte schlägt zuerst auf, der Unterarm stützt, dann geht der Rumpf um
   k(t1*.5,[hx+11,hy+6],.1,{r:[vr+6,-4],wr:-.1,m:[hx+26,-52],o:[hx-6,-46],l:-1,w:-1});
   k(t1,[hx+25,-6],.32,{c:1,r:[vr+22,-2],wr:-.3,f:[S.f[0]+17,-1],wf:.7,m:[hx+45,-26],o:[hx+44,-4],l:0,w:-.3,kopf:-1});
   n(zw(.17,.21,R),[hx+36,-4],1,{r:[vr+13,-7],wr:.5,f:[4,-4],wf:1.1,m:[hx+57,-2],o:[hx+50,-2],d:R>.5?0:1,kopf:-2});n(.09,H,E,{c:1,d:1,r:[15,-8],f:[8,-4],wr:E,wf:E,kopf:2});ausliegen(5,.18)}
  else{// haende und schild: Stolperschritt, Knie, Hände (oder Schild), dann lässt er die Brust herunter
   const sc=art==='schild',t1=.1+fall(-hy-14);k(.1,[hx+3,hy+1.5],.2,{l:4,m:[hx+24,-46],o:sc?[hx+26,-40]:[hx+18,-42],w:-.2,kopf:1.5});
   k(zw(.1,t1,.55),[hx+10,hy*.76],.44,{l:4,r:[vr+3,0],f:[S.f[0]+5,-4],wf:.4,m:[hx+40,-20],o:sc?[hx+42,-18]:[hx+28,-26],w:.1,kopf:0});
   k(t1,[hx+18,-13],.72,{c:1,l:3,f:[S.f[0]+11,-1],wf:.9,wr:.2,m:[hx+(sc?40:53),-2],o:sc?[hx+50,-8]:[hx+41,-9],w:.2,kopf:-1,kr:240});
   n(.08,[hx+27,-9.5],1,{l:2,r:[vr-2,-3],wr:.8,f:[1,-2],wf:1.1,m:[hx+(sc?47:57),-1],o:sc?[hx+52,-6]:[hx+47,-1],d:1,w:.3,kopf:-2.5});
   n(zw(.09,.2,R),H,E+(sc?-.06:.02),{c:1,d:R<.6?1:0,l:0,r:[13,-7],f:[7,-3],wr:E,wf:E,m:[H[0]+27,-1],o:[H[0]+(sc?22:19),-2],kopf:zw(1.5,-1.5,R)});ausliegen(zw(6,2,R),.17)}
 }else{
  const sitz=(t,x)=>k(t,[x,-6],-.5,{c:1,l:-1,kopf:3});
  if(art==='kniend'){const t=.24;k(t*.55,[hx-5,-9.5],-.36,{l:-2,m:schl?[hx+10,-30]:[hx+18,-52],o:schl?[hx-14,-26]:[hx-18,-50],w:-1.1,kopf:2,...arm});k(t,[hx-13,-6],-.78,{c:1,f:[S.f[0]+4,-2],r:[S.r[0]+7,-6],wr:-.2,m:schl?[hx-10,-14]:[hx-28,-8],o:schl?[hx-34,-8]:[hx-42,0],w:-1.2,l:0,kopf:3})}
  else if(art==='beine'){const tb=fall(-hy-6);// die Füße schießen nach vorn weg, er schlägt mit dem Gesäß auf
   k(tb*.4,[hx-3,hy+2],-.26,{l:-3,r:[vr+13,-9],f:[S.f[0]+17,-5],wr:-.4,wf:-.3,m:[hx+18,-58],o:[hx-12,-60],w:-1.3,kopf:1});
   k(tb*.75,[hx-9,hy*.52],-.58,{r:[vr+13,-23],f:[14,-14],wr:-.8,wf:-.6,m:schl?[hx+4,-30]:[hx-15,-40],o:[hx-34,-34],w:-1.7,kopf:2,l:-1});
   k(tb,[hx-14,-4.4],-.84,{c:1,r:[vr+3,-27],f:[12,-19],wr:-1,wf:-.9,m:[hx-28,-9],o:[hx-46,-4],l:0,w:-1.9,kopf:3})}
  else if(art==='gehoben'){const te=.12+fall(-hy+2);// ein schwerer Schlag hebt ihn aus dem Stand, er fliegt und kracht auf Gesäß und Rücken
   k(.12,[hx-5,hy-4],-.24,{l:2,r:[vr-2,-7],f:[S.f[0]+3,-5],wr:.3,wf:.3,m:[hx+20,-46],o:[hx+13,-44],w:-.6,kopf:3});
   k(zw(.12,te,.6),[hx-13,hy*.62],-.68,{l:0,r:[vr+3,-19],f:[4,-13],wr:-.3,wf:-.1,m:[hx+9,-45],o:[hx-16,-52],w:-1.5,kopf:2});
   k(te,[H[0]+1,-3],-1.14,{c:1,r:[vr+3,-23],f:[13,-15],wr:-.9,wf:-.8,m:[H[0]-14,-24],o:[H[0]-35,-15],w:-2.2,kopf:3})}
  else if(art==='seite'){const t1=.07+fall(-hy-5);// die Hüfte weicht nach hinten aus, er stützt sich auf den Unterarm, dann geht er um
   k(t1*.5,[hx-7,hy+7],-.06,{r:[vr-1,-2],m:[hx+20,-50],o:[hx-20,-40],l:2,w:-.9,kopf:1});
   k(t1,[hx-13,-5.5],-.36,{c:1,r:[vr+6,-7],wr:-.4,f:[S.f[0]+10,-1],m:[hx+5,-28],o:[hx-33,-2],l:1,w:-.9,kopf:3});n(zw(.07,.13,R),[hx-15,-4.5],-.62,{r:[vr+5,-12],f:[2,-3],m:[hx-9,-24],o:[hx-42,1],kopf:4,l:2})}
  else{const t1=(schl?.02:.07)+fall(-hy-13),x1=hx-3;// knie und schlaff: erst in die Knie, dann nach hinten um
   if(!schl)k(t1*.5,[hx+1,hy+5],.1,{l:3,f:[S.f[0]-2,-1],wf:.3,m:[hx+19,-36],o:[hx-3,-34],w:.2,kopf:2});
   k(t1,[x1,schl?-10:-13],schl?.2:.06,{c:1,f:[S.f[0]-3,-1],wf:.8,wr:0,m:schl?[x1+15,-19]:[x1+17,-24],o:schl?[x1-7,-16]:[x1-5,-23],w:.7,l:schl?6:4,kopf:schl?4:2,...arm});
   if(!schl)n(zw(.04,.1,z(4)),[x1-1,-12.5],-.02,{l:3,kopf:1});n(.17,[x1-9,-6.5],-.5,{c:1,l:0,m:schl?[x1+2,-14]:[x1-24,-12],o:schl?[x1-22,-10]:[x1-36,-3],f:[S.f[0]+8,-3],wf:0,r:[vr+3,-3],wr:-.2,w:-.8,kopf:2})}
  // Rücken und Kopf fallen um die Hüfte, immer schneller, die Beine schlagen hoch und fallen zurück
  const e=K[K.length-1],tr=kippt(-e.th,art==='beine'||art==='gehoben'?4.2:1.6+st*1.5,-E,24)*zw(1,1.25,R)+.02,hoch=schl?4:art==='beine'||art==='gehoben'?11:zw(11,8,R);
  n(tr,[H[0],H[1]],E,{c:e.h[1]<-5?1:0,d:1,l:schl?0:zw(-1,2.5,R),r:[Math.max(e.r[0]*.7+4,12),Math.min(e.r[1],-hoch-4)],f:[zw(e.f[0],10,.6),Math.min(e.f[1]*.8,-hoch*.6)],wr:-.8,wf:-.7,m:schl?[H[0]-17,-13]:[H[0]-22,-8],o:schl?[H[0]-28,-4]:[H[0]-33,0],w:-2.4,kopf:zw(-1.5,3.5,schl?0:R)});
  const v=K[K.length-1];n(.15,[H[0],H[1]],E+.03*B,{f:LIEGE.f,wf:-1,r:[zw(v.r[0],LIEGE.r[0],.5),v.r[1]*.75],wr:-1,m:LIEGE.m,o:LIEGE.o,w:LIEGE.w,kr:LIEGE.kr,kopf:0,l:0,...arm});n(.09,H,E,{...LIEGE,c:1,d:1});n(.5,H,E)}
 return K}

// ══════ Bahn: Hüfte und Rumpf aus den Haltungen, Kopf und Hände mit eigenem Gewicht ══════
const FEST=['hx','hy','th','l','rx','ry','fx','fy','wr','wf','w','mx','my','ox','oy','kopf','kr','na'];
function rechne(art,S,o){const K=folge(art,S,o),B=1-o.rolle,n=K.length;
 // Dauert es länger als die Bahn, läuft alles gleichmäßig schneller
 const letzte=K[n-2].t,f=letzte>T*.9?T*.9/letzte:1;for(const k of K){k.t*=f;k.v=[k.h[0],k.h[1],k.th,k.l,k.r[0],k.r[1],k.f[0],k.f[1],k.wr,k.wf,k.w,k.m[0],k.m[1],k.o[0],k.o[1],k.kopf,k.kr,k.na]}
 for(let i=1;i<n;i++)k2(K[i].v,K[i-1].v);function k2(b,a){b[10]=a[10]+dreh(b[10]-a[10])}
 const NC=FEST.length;for(let i=0;i<n;i++){const k=K[i],a=K[i-1],b=K[i+1];k.ein=new Float64Array(NC);k.aus=new Float64Array(NC);for(let c=0;c<NC;c++){const d0=a?(k.v[c]-a.v[c])/(k.t-a.t):0,d1=b?(b.v[c]-k.v[c])/(b.t-k.t):0;
   if(!a){k.aus[c]=c<3?d1*.55:d1*.8;continue}if(!b)continue;
   const schlag=c<2?k.c:c===2?k.d||k.c&&d0*d1<=0:c===5||c===7?k.v[c]>-1&&a.v[c]<k.v[c]-2:0;
   if(schlag){k.ein[c]=kl(2*d0-a.aus[c],-Math.abs(d0)*2.6,Math.abs(d0)*2.6);if(k.ein[c]*d0<0)k.ein[c]=0;const el=c===0?.12:c===1?-.2*B-.05:c===2?-.14*B-.03:-.2;const w=k.ein[c]*el;k.aus[c]=Math.abs(d1)>1&&w*d1<0?0:c===2?w:w}
   else if(d0*d1>0){const m=(b.v[c]-a.v[c])/(b.t-a.t),g=3*Math.min(Math.abs(d0),Math.abs(d1));k.ein[c]=k.aus[c]=Math.sign(m)*Math.min(Math.abs(m),g)}}}
 const aus=new Float64Array(NC),an=t=>{let i=0;while(i<n-2&&t>K[i+1].t)i++;const a=K[i],b=K[i+1],h=b.t-a.t,u=kl((t-a.t)/h,0,1),u2=u*u,u3=u2*u;for(let c=0;c<NC;c++)aus[c]=(2*u3-3*u2+1)*a.v[c]+(u3-2*u2+u)*h*a.aus[c]+(3*u2-2*u3)*b.v[c]+(u3-u2)*h*b.ein[c];return aus};
 const bahn=new Float32Array(NB*KAN),q=[S.k[0],S.k[1],0,0],h=[[...S.m,0,0],[...S.o,0,0]],JE=4,dt=DT/JE;let cx=S.h[0],cy=S.h[1],ax=0,ay=0;
 for(let i=0;i<NB;i++){const v=an(i*DT);let x=v[0],y=v[1];const th=v[2];
  // Kein Fuß wird überdehnt: steht er, zieht er die Hüfte heran, ist er frei, kommt er mit
  const F=[[v[4],v[5],6],[v[6],v[7],-6]];for(let it=0;it<3;it++)for(const p of F){const a=x+Math.cos(th)*p[2],b=y+Math.sin(th)*p[2],dx=p[0]-a,dy=p[1]-b,d=Math.hypot(dx,dy);if(d>31.4){const e=(d-31.4)/d;if(p[1]>-.6&&Math.abs(th)<.8){x+=dx*e;y+=dy*e}else{p[0]-=dx*e;p[1]-=dy*e}}}
  y=Math.min(y,-.4-5.6*Math.max(0,Math.cos(th)));const bx=x+Math.sin(th)*RUECKEN,by=y-Math.cos(th)*RUECKEN,bvx=i?(bx-ax)/DT:0,bvy=i?(by-ay)/DT:0;ax=bx;ay=by;
  for(let j=0;j<(i?JE:0);j++){const u=(j+1)/JE,X=zw(cx,x,u),Y=zw(cy,y,u),c=Math.cos(th),s=Math.sin(th),BX=X+s*RUECKEN,BY=Y-c*RUECKEN;
   {const w=th+v[15]*.075,zx=BX+Math.sin(w)*HALS+c,zy=BY-Math.cos(w)*HALS+s,k=v[17]*2.4,D=2*Math.sqrt(k)*.62;q[2]+=((zx-q[0])*k-(q[2]-(x-cx)/DT)*D)*dt;q[3]+=((zy-q[1])*k-(q[3]-(y-cy)/DT)*D+G*.35)*dt;q[0]+=q[2]*dt;q[1]+=q[3]*dt;
    const dx=q[0]-BX,dy=q[1]-BY,d=Math.hypot(dx,dy)||1,m=kl(d,HALS-2,HALS+1.5);if(m!==d){q[0]=BX+dx/d*m;q[1]=BY+dy/d*m}
    let a=dreh(Math.atan2(q[0]-BX,BY-q[1])-th);if(Math.abs(a)>.5){a=kl(a,-.5,.5);q[0]=BX+Math.sin(th+a)*m;q[1]=BY-Math.cos(th+a)*m}const bo=-8.6;if(q[1]>bo){q[1]=bo;if(q[3]>0)q[3]*=-.22;q[2]*=.9}}
   h.forEach((p,n)=>{const zx=v[11+2*n],zy=v[12+2*n],k=v[16]*2.2,D=2*Math.sqrt(k)*.7,sx=BX+c*(n?-9:9),sy=BY+s*(n?-9:9);p[2]+=((zx-p[0])*k-(p[2]-bvx*.8)*D)*dt;p[3]+=((zy-p[1])*k-(p[3]-bvy*.8)*D+G*.8)*dt;p[0]+=p[2]*dt;p[1]+=p[3]*dt;
    const dx=p[0]-sx,dy=p[1]-sy,d=Math.hypot(dx,dy);if(d>ARM){p[0]=sx+dx/d*ARM;p[1]=sy+dy/d*ARM;const w=(p[2]*dx+p[3]*dy)/d;if(w>0){p[2]-=w*dx/d;p[3]-=w*dy/d}}const bo=n?2:0;if(p[1]>bo){p[1]=bo;if(p[3]>0)p[3]*=-.2;p[2]*=.88}})}
  cx=x;cy=y;bahn.set([x,y,th,v[3],q[0],q[1],F[0][0],F[0][1],F[1][0],F[1][1],h[0][0],h[0][1],h[1][0],h[1][1],v[8],v[9],v[10],0,0,0],i*KAN)}
 const auf=[];for(let i=1;i<n-1;i++)if(K[i].c||K[i].d)auf.push({t:K[i].t,x:K[i].c?K[i].h[0]:K[i].h[0]+Math.sin(K[i].th)*26,wucht:kl(Math.abs(K[i].ein[1])/170+Math.abs(K[i].ein[2])/9,.15,1)});
 const brust=K.find(k=>k.d)||K[n-2],huefte=K.find((k,i)=>i&&k.c)||brust;return{art,bahn,auf,brust:brust.t,huefte:huefte.t,fertig:letzte*f}}
const WERT=new Float64Array(KAN);
function bei(B,p){const f=kl(p,0,1)*(NB-1),i=Math.min(NB-2,f|0),u=f-i,a=i*KAN;for(let k=0;k<KAN;k++)WERT[k]=B.bahn[a+k]+(B.bahn[a+KAN+k]-B.bahn[a+k])*u;return WERT}

// ══════ Waffe und Schild: frei fallende Stücke. Alles im Maß der Figur, x nach vorn, y nach unten, Zeit wie die Bahn ══════
// von {x,y,vx,vy,w}, nach {x,y,w}, L Länge von der Hand bis zur Spitze (Schild: halbe Höhe), schwer 0 bis 1
function flug(ab,von,nach,L,schild,schwer,z){const z0=Math.max(0,-von.y),platz=Math.max(.12,T*.97-ab);let vz=kl(-von.vy*.5,-160,22);// vz nach oben
 const faellt=v=>(v+Math.sqrt(v*v+2*G*z0))/G;let t1=faellt(vz);if(t1>platz*.72){vz=-160;t1=Math.min(faellt(vz),platz*.72)}t1=Math.max(.04,t1);const g=2*Math.max(0,z0+vz*t1)/(t1*t1);const v1=Math.max(0,g*t1-vz),e=(schild?.2:.27)*(1-.45*schwer),t2=Math.min(2*v1*e/G,(platz-t1)*.6),ruhe=Math.min(platz,t1+t2+.2);
 let dw=dreh(nach.w-von.w);if(!schild&&Math.abs(dw)<.5&&z(1)>.6&&z0>26)dw-=Math.sign(dw||1)*0;const kipp=.72+.12*z(2);
 return{ab,t1,ruhe,bei(t){const s=kl(t-ab,0,ruhe);let hoch;if(s<t1)hoch=z0+vz*s-g*s*s/2;else if(s<t1+t2){const q=s-t1;hoch=G/2*q*(t2-q)}else hoch=0;
   const weg=s<t1?.8*s/t1:.8+.2*(1-Math.pow(1-kl((s-t1)/(ruhe-t1),0,1),2)),gd=s<t1?kipp*s/t1:kipp+(1-kipp)*sanft((s-t1)/(ruhe-t1)),flach=sanft((s-t1*.55)/(ruhe-t1*.55));
   const w=von.w+dw*gd,tief=schild?0:Math.max(0,Math.sin(w))*L*(1-flach)-hoch-2,y=zw(0,nach.y,weg)-Math.max(0,hoch)-Math.max(0,tief)*(s<t1*1.2?sanft(s/.08):1);
   return{x:zw(von.x,nach.x,weg),y:s?zw(von.y,y,sanft(s/.03)):von.y,w,flach,dreh:s<t1?s/t1:1,fertig:s>=ruhe}}}}
// Wo arena.js das Stück liegen lässt (gleiche Rechnung wie dort), im Maß der Figur
function ruht(a,sc,wide){const sd=a.seed||0,f=Math.cos(a.a||0)>=0?1:-1,s=(a.fallSide||-1)*f,w=Math.sin(sd*2.7)*.45+(s>0?0:Math.PI),h=Math.sin(sd*1.9)*.5;return{f,W:{x:(12*f+s*(26+Math.cos(sd*5.1)*8))/wide/f,y:12+Math.sin(sd*3.7)*3,w:f>0?w:Math.PI-w},S:{x:s*(46+Math.cos(sd*2.3)*6)/wide/f,y:9+Math.sin(sd*4.1)*3,w:f>0?h:-h},rueck:Math.sin(sd*7.7)>.2}}
const masse=a=>{const g=a.g;return[(g.height||180)/180*1.14,kl(.85+(g.weight||80)/420,.98,1.18)*(g.statureWide||1)]};
const abstand=(px,py,ax,ay,bx,by)=>{const x=bx-ax,y=by-ay,u=kl(((px-ax)*x+(py-ay)*y)/(x*x+y*y||1),0,1);return Math.hypot(px-ax-u*x,py-ay-u*y)};
// hand(p) → {m,o Hände, w, h Hüfte, k Kopf, r, f Füße} im Maß der Figur
function stuecke(a,q,hand,tW,tS){const w=M.weapon(a),schild=!w.twoHand&&M.usableShield(a),b=a.g.body,[,wide]=masse(a),R=ruht(a,1,wide),links=w.hand==='l',aus={R};
 const start=(t,s)=>{const p=hand(t/T)[s],e=hand(Math.max(0,t/T-.03))[s];return{x:p[0],y:p[1],vx:0,vy:(p[1]-e[1])/(.03*T)}};
 if(w.id!=='fist'&&(!b.rh.missing||!b.lh.missing)){const v=start(tW,links?'o':'m'),L=(w.sprite===1||w.twoHand?52:34);v.w=hand(tW/T).w;aus.W=flug(tW,v,R.W,L,false,kl((w.item?M.definition?.(w.item)?.weight||2:2)/6,0,1),i=>q.z(40+i));aus.L=L;
  // Die Waffe liegt am Ende unter ihm. Gewechselt wird, sobald sie ihn nicht mehr berührt, sonst in dem Augenblick, in dem sie ihn am wenigsten verdeckt
  let best=-99;for(let t=tW;t<tW+aus.W.ruhe;t+=.012){const o=aus.W.bei(t),h=hand(t/T);let d=99;for(let u=-.25;u<=1;u+=.125){const x=o.x+Math.cos(o.w)*L*u,y=o.y+Math.sin(o.w)*L*u;d=Math.min(d,abstand(x,y,h.h[0],h.h[1],h.k[0],h.k[1])-13,abstand(x,y,h.h[0],h.h[1],h.r[0],h.r[1])-7,abstand(x,y,h.h[0],h.h[1],h.f[0],h.f[1])-7,abstand(x,y,h.k[0],h.k[1],h.m[0],h.m[1])-5)}if(d>best){best=d;aus.wechsel=t}if(d>0)break}}
 if(schild&&!b.lh.missing){const v=start(tS,'o');v.w=0;const z=M.shieldArt?.size?.(schild.def);aus.S=flug(tS,v,R.S,z?z.hh:13,true,.5,i=>q.z(50+i))}
 return aus}
// Aus arena.js gerufen, bevor die Figur gemalt wird: C = {ctx, waffe(x,y,w,s), schild(x,y,w,rueckseite), ellipse, back}
function male(a,q,s,C){const U=q.stuecke,c=C.ctx,[sc,wide]=masse(a),f=U.R.f,t=s*T,war=c.T&&c.T.n;if(!U)return;const ebene=n=>{if(war)c.teil(n)};
 if(U.S&&t>=U.S.ab){const o=U.S.bei(t),rueck=!!C.back,um=rueck!==U.R.rueck,sy=um?(o.dreh<.62?Math.cos(o.dreh/.62*Math.PI/2):.6*Math.sin((o.dreh-.62)/.38*Math.PI/2)):zw(1,.6,sanft(o.dreh*1.1)),r=o.dreh>=.62||!um?U.R.rueck:rueck;
  ebene(o.fertig||C.back?'boden':'hinten');c.save();c.translate(a.x+o.x*sc*wide*f,a.y+o.y*sc);c.scale(sc*zw(wide,1,o.dreh)*(o.dreh<1?f:1),sc*Math.max(.07,sy));C.schild(0,0,o.dreh<1?o.w:f>0?o.w:-o.w,um?r:rueck);c.restore()}
 if(U.W&&t>=U.W.ab){const o=U.W.bei(t),x=a.x+o.x*sc*wide*f,y=a.y+o.y*sc,g=Math.max(0,U.R.W.y-o.y);
  ebene('boden');C.ellipse(x+4,a.y+U.R.W.y*sc+2,13-Math.min(6,g*.12),3,'#413c3044');ebene(t>=U.wechsel?'boden':C.back?'hinten':'vorn');
  c.save();c.translate(x,y);c.rotate(f>0?o.w:Math.PI-o.w);const tw=f>0?1:-Math.cos(Math.PI*sanft(o.dreh));c.scale(o.lang||1/* FS50: zum Betrachter hin verkürzt */,Math.abs(tw)<.14?(tw<0?-.14:.14):tw);C.waffe(0,0,0,sc);c.restore()}
 ebene(war)}

// ══════ Welche Art? ══════
const VON=new WeakMap(),AMBEIN=/^[lr](t|sh|f)$/;
function waehle(a,st,d){const vor=(a.fallSide||-1)>0,{rolle:R,z,teil,schaden,grund,schild,leicht}=d,u=z(9);
 if(st.knee)return'kniend';if(st.limp)return'schlaff';
 if(/Tritt/.test(grund)||AMBEIN.test(teil)&&/Beinverlust|Beinverletzung|zertr|Tr.mmer/.test(grund))return'beine';
 if(/Bein gibt nach|Taumelt/.test(grund))return u<.6?'knie':'seite';
 if(!vor){if(/Umgerannt|umgesto/.test(grund)||schaden>30)return u<.5?'gehoben':null;return u<.55?null:u<.78?'seite':'knie'}
 if(AMBEIN.test(teil))return u<.6?'beine':'knie';
 if(R<.32)return u<.7?'brett':u<.85?'knie':'seite';if(schild&&u<.45)return'schild';if(R>.6&&leicht&&u<.75)return'schulter';return u<.72?'haende':u<.86?'seite':'knie'}
function sturz(a,st,time,wunsch){let q=VON.get(a);if(q&&st.p>=q.p-.05&&time-q.zeit<.5&&time>=q.zeit){q.p=st.p;q.zeit=time;return q}
 if(st.p>.35)return null;
 const b=Q.bild(a),blick=Math.cos(a.a||0)>=0?1:-1,S=Object.assign({},Q.STAND);if(st.knee)Object.assign(S,{h:[0,-11],t:.1,l:7,k:[4,-47],r:[-6,0],f:[-18,0],m:[16,-10],o:[-4,-9],w:.6});
 if(b&&Math.abs(time-b.zeit)<.12&&b.blick===blick&&Math.abs(b.t)<.8)for(const k in S)if(b[k]!=null)S[k]=b[k];
 const h=Q.hieb(a),nah=h&&Math.abs((M.s.battle?.time||0)-h.t)<.35?h:null,n=(q?q.n:0)+1,z=i=>Q.streu(a,n*31+i+700);let rolle=.45;if(N.koennen)try{rolle=N.koennen.regler(N.koennen.eigen(a)).abrollen}catch(e){}
 const last=M.weightGear?M.weightGear(a.g):10,schwer=kl((last-8)/26,0,1);rolle=kl(rolle+(z(1)-.5)*.16-schwer*.15,0,1);
 const d={rolle,z,teil:nah?nah.teil:'',schaden:nah?nah.schaden:0,grund:(a.fallReasons||[]).slice(-1)[0]||'',schild:!M.weapon(a).twoHand&&M.usableShield(a)&&!a.g.body.lh.missing&&!a.g.body.lfa.fracture&&!a.g.body.lua.fracture,leicht:schwer<.45};
 let art=N.fallen.wunsch?N.fallen.wunsch(a,st):undefined;if(art===undefined)art=waehle(a,st,d);
 q={n,p:st.p,zeit:time,p0:st.p,z,art,schwer,dauer:st.limp?F0.P.down:Math.min(F0.P.fall,Math.max(.3,((a.fallDuration||2.1)-(a.riseDuration||1.25))*.9)),takt:a.fallTimer>0?M.combatStepRate||1.12:1};
 if(art){q.B=rechne(art,S,{rolle,schlaff:!!st.limp,stoss:kl((nah?.35+nah.schaden/55:.4)+(z(2)-.5)*.2,0,1),z,ende:((a.fallSide||-1)>0?1:-1)*(a.agony?.lie||LIEGT)});
  const hand=p=>{const v=bei(q.B,p);return{m:[v[10]+v[3],v[11]],o:[v[12]+v[3],v[13]],w:v[16],h:[v[0],v[1]],k:[v[4],v[5]],r:[v[6],v[7]],f:[v[8],v[9]]}};
  const tW=st.limp?.1+.08*z(5):Math.min(q.B.brust,q.B.huefte+.06)*zw(.55,1,rolle)+.02,tS=st.limp?.16+.08*z(6):art==='schild'?q.B.fertig-.3:Math.min(q.B.brust,.42);q.stuecke=stuecke(a,q,hand,kl(tW,.05,.5),kl(tS,.08,.52))}
 VON.set(a,q);return q}
// Sturz aus FS11: nur Waffe und Schild lösen sich hier
function zuFS11(a,st,q){const g=Q.von(a);if(!g)return;const hand=p=>{const v=Q.bei(g.B,p);return{m:[v[14]+v[19],v[15]],o:[v[16]+v[19],v[17]],w:v[20],h:[v[0],v[1]],k:[v[4],v[5]],r:[v[8],v[9]],f:[v[12],v[13]]}},auf=g.B.auf;q.stuecke=stuecke(a,q,hand,kl(st.limp?.12:auf*(.72+.25*q.z(7)),.06,.5),kl(st.limp?.2:auf+.02,.08,.52))}
const phase=(q,p)=>q.p0>=.05?p:(p-q.p0)/(1-q.p0);
function haltung(a,p,q){const v=Array.from(bei(q.B,p)),th=v[2],X=lage(v[0],v[1],th),l=v[3],b=a.g.body,aus=sanft((p-(1-WEICH))/WEICH),kopf=rein(X,v[4],v[5]);
 return{fs12:q.art,T:X,S:false,C:false,w:aus,hx:kl(kopf[0]-1,-7,7)*(1-aus),hy:kl(kopf[1]+66,-5,7)*(1-aus),sh:kl(Math.abs(th)/1.1,0,1),hold:true,
  lift:x=>zw(X.ty,x,aus),tilt:x=>zw(th,x,aus),tx:x=>zw(X.tx,x,aus),lean:x=>zw(l,x,aus),
  leg(side,hip,foot,knee,ft){const r=side==='r',f=rein(X,v[r?6:8],v[r?7:9]);let dx=f[0]-hip.x,dy=f[1]-hip.y,d=Math.hypot(dx,dy)||1;if(d>31.6){dx*=31.6/d;dy*=31.6/d;d=31.6}const g=Math.atan2(dy,dx)-Math.acos(kl(d/32,-1,1));
   foot.x=zw(hip.x+dx,foot.x,aus);foot.y=zw(hip.y+dy,foot.y,aus);knee.x=zw(hip.x+Math.cos(g)*BEIN,knee.x,aus);knee.y=zw(hip.y+Math.sin(g)*BEIN,knee.y,aus);return zw(v[r?14:15]-th,ft,aus)},
  hands(m,o,wa,sh){const R={m,o,a:wa};for(const[s,k,i,alt]of[['r','m',10,m],['l','o',12,o]]){if(b[s+'ua']?.fracture||b[s+'fa']?.fracture)continue;const h=rein(X,v[i],v[i+1]);let x=h[0]+l,y=h[1];const r=sh[s],dx=x-r.x,dy=y-r.y,d=Math.hypot(dx,dy);if(d>ARM){x=r.x+dx/d*ARM;y=r.y+dy/d*ARM}R[k]={x:zw(x,alt.x,aus),y:zw(y,alt.y,aus)}}const will=v[16]-th;R.a=will+dreh(wa-will)*aus;return R}}}

// ══════ Staub je Aufprall: schwere Rüstung wirbelt mehr auf ══════
const FARBE=['#efdcae','#8f7347','#dcc592'];
function staub(a,P){const q=VON.get(a);if(!q||!q.B)return;const c=P.ctx,B=c.istEbenen&&c.basis;if(!B)return;const s=(phase(q,q.p)+(P.time-q.zeit)*q.takt/q.dauer)*T;if(s<q.B.auf[0]?.t||s>q.B.fertig+.8)return;const sc=masse(a)[0],f=P.facing,war=c.T&&c.T.n;
 c.save();c.setTransform(B[0],B[1],B[2],B[3],B[4],B[5]);c.globalAlpha=1;if(war)c.teil('boden');
 q.B.auf.forEach((A,j)=>{const t=s-A.t,n=Math.round(A.wucht*(9+13*q.schwer));if(t<0||t>.75)return;for(let i=0;i<n;i++){const z=k=>q.z(100+j*97+i*5+k),leben=.32+z(0)*.38;if(t>leben)continue;const seite=i%2?1:-1,x=A.x+seite*(4+z(1)*(20+12*q.schwer)*(1-Math.exp(-t*7))+z(2)*4),y=4+z(3)*9-Math.max(0,(22+z(4)*(34+26*q.schwer))*t-120*t*t),g=2+(z(2)*3|0)+(t>.12?1:0),d=Math.round((1-t/leben)*(i%3===1?120:215));
  c.fillStyle=FARBE[i%3]+(d<16?'0':'')+d.toString(16);c.fillRect(Math.round(a.x+x*sc*f),Math.round(a.y+y*sc),g,g)}});if(war)c.teil(war);c.restore()}

// ══════ Anschluss ══════
const aus={fehler:null},rufe=F0.pose,ab=e=>{aus.fehler=e;console.error('FS12 abgeschaltet:',e)};
F0.pose=function(a,time){if(aus.fehler)return rufe.call(this,a,time);let st,q=null,H=null;
 try{st=F0.state(a);if(!F0.active||!st||st.kind!=='fall'||!(q=sturz(a,st,time)))return rufe.call(this,a,time);if(q.art)H=haltung(a,phase(q,st.p),q)}catch(e){ab(e);return rufe.call(this,a,time)}
 if(!H){H=rufe.call(this,a,time);if(!H||!H.fs11)return H}
 try{if(!q.art&&!q.stuecke)zuFS11(a,st,q);if(q.stuecke){const s=phase(q,st.p),t=s*T,U=q.stuecke;H.losW=!!U.W&&t>=U.W.ab;H.losS=!!U.S&&t>=U.S.ab;H.hold=!(H.losW||!U.W)||!(H.losS||!U.S);H.frei=C=>{try{male(a,q,s,C)}catch(e){ab(e)}}}}catch(e){ab(e)}return H};
{const d0=M.figureDecor;M.figureDecor=function(a,P){const r=d0&&d0.apply(this,arguments);if(P&&P.layer==='front'&&!P.portrait&&a&&a.g&&!aus.fehler&&M.s.battle&&(a.fallTimer>0||a.down||a.g.dead))try{staub(a,P)}catch(e){ab(e)}return r}}
N.fallen={rechne,bei,flug,waehle,T,NB,KAN,aus,wunsch:null,VOR:['brett','haende','schild','schulter','knie','beine','seite','schlaff','kniend'],ZURUECK:['knie','beine','gehoben','seite','schlaff','kniend'],von:a=>VON.get(a),/* FS14 */male,ruht,masse};
for(let i=0;i<14;i++)rechne((i%2?N.fallen.VOR:N.fallen.ZURUECK)[i%6],Q.STAND,{rolle:i/13,schlaff:false,stoss:.5,z:()=>.5,ende:i%2?LIEGT:-LIEGT});
})();
