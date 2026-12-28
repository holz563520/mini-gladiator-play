// WAS DIE DATEI TUT: FS55 (NATUERLICH_FAHRPLAN.md): Weggeschleift, gepackt, zweigeteilt (M.natur.geschleift). Nur Bild, nur im Kampffenster von AT3, eingeschaltet, aus mit ?fs55=0. Baut auf schwerkraft.js (FS11), fallen.js (FS12) und liegen.js (FS13) auf.
// 1. Ein Tier hat den Liegenden im Maul (Hund, Wolf: a.draggedBy; Großkatze, Löwe, Bär: a.pinnedBy). Hände und Füße liegen im Sand und bleiben dort, bis Arm oder Bein straff ist, dann schleifen sie nach (reibe). Das gepackte
//    Glied geht genau durch die Bissstelle des Tiers (halte), der Kopf hängt am Nacken, fällt nach hinten und federt. Lebende wehren sich: Das freie Bein tritt nach dem Maul, die Hände krallen sich in den Sand oder drücken
//    gegen die Schnauze. Je mehr Blut fehlt, desto schwächer; wer kampfunfähig ist, rührt sich kaum, Tote gar nicht.
//    Liegt er unter dem Tier und schützt sich (gladiator-boden.js, a._bgOn), malt weiter jene Datei. Zerrt ihn der Bär, biegt arena.js den fertigen Körper (lieWarp), hier kommen nur Arme, Beine und Kopf dazu.
// 2. Zweigeteilt: Der Oberkörper kippt vom Hieb weg, rutscht vom Becken, fällt und schlägt auf. Die Beine stehen einen Augenblick, knicken ein und fallen um (bahn, einmal vorausgerechnet). Traf es ihn im Liegen, rucken die Hälften auseinander.
// Vom Kampf vorgegeben und unverändert: wo er liegt, wohin er gezogen wird, wo das Tier zubeißt. Kein Kampfzufall, kein Spielstand, nichts am Kämpfer. Wirft etwas einen Fehler, malt wieder, was vorher malte.
// Kleine Stellen FS55 in arena.js (Original der Kopie: _ich; weiches Gleiten; zwei Hälften), ebenen.js (Gezogene nehmen an der Reihenfolge teil), at3/kampffenster.js.
(()=>{
const M=window.MG,F0=M&&M.fallFx,N=M&&M.natur,Q=N&&N.schwerkraft,L=N&&N.liegen,W12=N&&N.fallen;if(!Q||!L||!W12||N.geschleift)return;
const{lage,raus,rein,LIEGT,liegeHuefte,streu}=Q,kl=(x,a,b)=>x<a?a:x>b?b:x,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)},zw=(a,b,u)=>a+(b-a)*u,zp=(a,b,u)=>[zw(a[0],b[0],u),zw(a[1],b[1],u)];
const BEIN=16,ARM=26,G=560,HUEFT={r:6,f:-6},SCHULTER={m:9,o:-9},GLIED=['r','f','m','o'],aus={fehler:null},ab=e=>{aus.fehler=e;console.error('FS55 abgeschaltet:',e)};
const ich=a=>a._ich||a,seite=a=>(a.fallSide||-1)>0?1:-1,blick=a=>Math.cos(a.a||0)>=0?1:-1,mass=a=>{const g=a.g,y=(g.height||180)/180*1.14;return[y*kl(.85+(g.weight||80)/420,.98,1.18)*(g.statureWide||1),y]};

// ══════ Zuletzt gemalte Haltung ══════ im Maß der Figur, Füße des Mannes bei 0, Blick nach rechts. Damit beginnt jede Bewegung hier ohne Sprung
const BILD=new WeakMap();
function merke(a,P){const c=P.ctx,B=c.istEbenen&&c.basis;if(!B||a.splitPiece||!P.mainHand||!P.offHand)return;const[m0,m1,m2,m3,m4,m5]=c.st,[wx,sy]=mass(a),sx=wx*P.facing,A=P.anchors||{},e=1/(B[0]*sx),f=1/(B[3]*sy),q=(x,y)=>[(m0*x+m2*y+m4-B[4])*e-a.x/sx,(m1*x+m3*y+m5-B[5])*f-a.y/sy];
 let R=BILD.get(a);if(!R)BILD.set(a,R={});const o=q(0,-30),u=q(0,-50),l=P.chest.x;R.zeit=P.time;R.blick=P.facing;R.t=Math.atan2(u[0]-o[0],o[1]-u[1]);R.h=o;R.l=kl(l,-9,9);R.k=[kl(P.head.x-l-1,-8,8),kl(P.head.y+66,-8,8)];R.r=A.rf?q(A.rf.x,A.rf.y):null;R.f=A.lf?q(A.lf.x,A.lf.y):null;R.m=q(P.mainHand.x,P.mainHand.y);R.o=q(P.offHand.x,P.offHand.y);
 const H=a._handLocal,T=a._tipLocal;R.w=H&&T?Math.atan2(T.y-H.y,T.x-H.x)+R.t:-.6}
const vorher=(a,time)=>{const b=BILD.get(a);return b&&b.r&&b.f&&Math.abs(time-b.zeit)<.2&&b.blick===blick(a)?b:null};

// ══════ Knochen ══════
// Bein von der Hüfte zum Fuß, Knie beugt nach vorn, der Oberschenkel geht nie weiter, als eine Hüfte kann
function bein(n,F){const h=[HUEFT[n],-30];let x=F[0]-h[0],y=F[1]-h[1],d=Math.hypot(x,y)||1,w=Math.atan2(y,x);const e=kl(d,9,31.4),b=Math.acos(e/32);let s=Math.atan2(Math.cos(w-b),Math.sin(w-b));/* 0 = zu den Füßen, π/2 = nach vorn */const S=kl(s,-.35,2.2);w-=S-s;x=Math.cos(w)*e;y=Math.sin(w)*e;const g=w-b;return{f:[h[0]+x,h[1]+y],k:[h[0]+Math.cos(g)*BEIN,h[1]+Math.sin(g)*BEIN]}}
const zehe=(q,streck)=>-Math.atan2(q.f[0]-q.k[0],q.f[1]-q.k[1])+streck;
const leine=(p,h,l)=>{const x=p[0]-h[0],y=p[1]-h[1],d=Math.hypot(x,y);return d>l?[h[0]+x/d*l,h[1]+y/d*l]:p};

// ══════ 1. Im Maul ══════
const HALT=['pin','nape','rake','drag','tear','scalp','join','legdrag','bein','crush','flay'];
function griff(a,b,time){const id=a.draggedBy||a.pinnedBy;if(!id||a._bgOn||a.lift||!(a.down||a.g.dead||a.fallTimer>0))return null;const h=b.actors.find(x=>x.id===id);if(!h||h===a||h.g.dead)return null;let teil,p=null;
 if(a.draggedBy){teil=h.gripPart||(h.gripType==='head'?'head':'chest');try{p=h.dog&&window.DOG?window.DOG.anchorOf(a,teil,time):M.contactAnchor({...a,down:true},teil)}catch(e){}}
 else{if(!HALT.includes(h.mode)||h.victim!==undefined&&h.victim!==a.id&&h.mode!=='join')return null;teil=h.mode==='tear'?h.limb||'neck':h.mode==='scalp'?'head':h.bear?h.dragPart&&h.mode==='drag'?h.dragPart:h.pinPart||'chest':h.mode==='legdrag'?h.part||'rsh':'neck';const K=h.bear?window.BAER?.K:window.KATZE?.K;try{p=K&&K.groundPoint?K.groundPoint(a,teil):null}catch(e){}}
 const t=/^([lr])(t|sh|f)$/.exec(teil),r=/^([lr])(ua|fa|h)$/.exec(teil);return{h,teil,p,art:t?'bein':r?'arm':/head|neck/.test(teil)?'hals':'rumpf',n:t?(t[1]==='r'?'r':'f'):r?(r[1]==='r'?'m':'o'):null,k:t?t[2]:r?r[2]:null,gebogen:!!a.lieWarp}}
// Wohin ein schlaffes Glied fällt: auf dem Rücken zeigt x nach oben, der Boden liegt bei kleinem x; auf dem Bauch umgekehrt
const RUHE={'-1':{r:3,f:-10,m:-9,o:-17},'1':{r:10,f:-3,m:16,o:-8}},LIEGE={'-1':{r:[4,0],f:[-11,0],m:[-13,-41],o:[-17,-30]},'1':{r:[10,0],f:[-4,1],m:[17,-60],o:[-12,-30]}};
const ZUG=new WeakMap();
function anfang(a,time){const s=seite(a),t1=s*LIEGT,h1=liegeHuefte(t1),X=lage(...h1,t1);let b=vorher(a,time);/* Der Kampf hat ihn umgedreht (Bär beim Wenden): Er liegt sofort anders herum, statt über den Stand zu kippen */if(b&&b.t*s<-.7)b=null;const R={s,blick:blick(a),time,x:a.x,y:a.y,seit:time,v:0,kr:a.g.dead||a.down?0:.4,kv:[0,0],z:i=>streu(a,i+5500),t0:b?b.t:t1,h0:b?b.h.slice():h1,u:b?0:1,k:b?b.k.slice():[0,0],l:b?b.l:0,greif:{m:-1,o:-1,r:-1,f:-1}};for(const n of GLIED)R[n]=b?b[n].slice():raus(X,...LIEGE[s][n]);
 R.dauer=.3*Math.sqrt(kl(Math.abs(t1-R.t0)/LIEGT,.05,1));return R}
// Ein Bild weiter. Glieder stehen im Feld (relativ zum Mann), darum bleiben sie liegen, wenn er weggezogen wird
function zieh(a,H,time){let R=ZUG.get(a);if(R&&R.g&&time===R.time)return R;if(!R||time<R.time||time-R.time>.35||R.s!==seite(a)&&R.u>=1&&!H.gebogen||R.los!=null&&time-R.los>.1)ZUG.set(a,R=anfang(a,time));
 const dt=kl(time-R.time,0,.05),[wx,sy]=mass(a),bl=blick(a),s=R.s=seite(a),g=a.g;let dx=(a.x-R.x)/(wx*bl),dy=(a.y-R.y)/sy;if(bl!==R.blick||Math.hypot(dx,dy)>14)dx=dy=0;R.x=a.x;R.y=a.y;R.blick=bl;R.time=time;R.los=null;R.H=H;
 // Körper: fällt er noch, wird er immer schneller, dann liegt er
 const t1=s*LIEGT,h1=liegeHuefte(t1);if(R.u<1)R.u=Math.min(1,R.u+dt/R.dauer);const e=R.u*R.u,ph=time*(1.1+.25*R.z(1))+R.z(2)*9,lebt=!g.dead;
 const ziel=!lebt?0:a.down?.16:kl(((g.blood??100)-18)/45,.25,1)*(1-.35*kl((g.fatigue||0)/100,0,1));R.kr+=(ziel-R.kr)*(1-Math.exp(-dt*(ziel<R.kr?5:3)));const kr=R.kr,wind=Math.sin(ph*5.1)*kr;
 const t=zw(R.t0,t1,e)+(R.u>=1?wind*.035:0),h=zp(R.h0,h1,e),X=lage(h[0],h[1],t),Z=H.p?rein(X,(H.p.x-a.x)/(wx*bl),(H.p.y-a.y)/sy):null;R.X=X;
 // Geschwindigkeit längs des Körpers, + = zum Kopf hin gezogen
 const C=Math.cos(t),S=Math.sin(t),laengs=dt?(S*dx-C*dy)/dt:R.v,dv=laengs-R.v;R.v+=dv*(1-Math.exp(-dt*9));const zieht=kl(Math.abs(R.v)/14,0,1);
 R.l+=((H.art==='hals'?2.4:.6)+wind*1.7+(s>0?.8:0)-R.l)*(1-Math.exp(-dt*7));const l=R.l;
 // Glieder: im Sand liegen bleiben, dann fallen lassen oder bewegen, dann straff ziehen
 const P={};for(const n of GLIED){R[n][0]-=dx;R[n][1]-=dy;P[n]=rein(X,...R[n])}
 const kopfhin=y=>y<-50,ruhe=RUHE[s],an=(n,z,k)=>{const u=1-Math.exp(-dt*k);P[n]=zp(P[n],z,u)};
 for(const n of GLIED){const arm=n==='m'||n==='o',x=ruhe[n]+(arm?l:0)+(arm&&kopfhin(P[n][1])?(s<0?(n==='m'?21:0):1):0)/* über den Kopf gestreckt liegt der Arm neben dem Gesicht, nicht darüber */;P[n][0]+=(x-P[n][0])*(1-Math.exp(-dt*zw(11,3.5,kr)))}
 if(kr>.02&&!H.gebogen)wehre(R,H,P,Z,l,ph,kr,s,an,zieht);
 for(const n of['m','o'])P[n]=leine(P[n],[l+SCHULTER[n],-49],ARM);for(const n of['r','f'])P[n]=leine(P[n],[HUEFT[n],-30],31);
 // Beine
 const B={};for(const n of['r','f']){const q=B[n]=bein(n,P[n]);q.w=q.w0=zehe(q,s<0?.55:1.1);q.f0=q.f}
 if(Z&&H.n){/* fasst das Tier neu, kommt das Glied in 0,14 s ins Maul statt zu springen */if(R.fest!==H.teil){R.fest=H.teil;R.fasst=time}const u=sanft((time-R.fasst)/.14),n=H.n,b=B[n],p=P[n];halte(H,B,P,Z,l,s);if(u<1){if(b){const q=bein(n,zp(b.f0,B[n].f,u));q.w=zw(b.w0,B[n].w,u);B[n]=q}else P[n]=zp(p,P[n],u)}}else R.fest=null;R.b=B;
 for(const n of['r','f'])R[n]=raus(X,...B[n].f);for(const n of['m','o'])R[n]=raus(X,...P[n]);R.P=P;
 // Kopf: hängt am Nacken, das Gewicht zieht ihn zum Boden, beim Ruck bleibt er zurück. Lebende heben ihn und sehen zum Tier
 {const hals=H.art==='hals',u=H.art==='bein'?1:.4,z=[zw(s<0?(hals?-3.4:-2.4):2.6,s<0?3.4*u:-1.5,kr*(.75+.25*Math.sin(ph*2.3))),zw(hals?2.2:0,1,kr)+kl(R.v*.05,-2.4,2.4)],k=zw(95,230,kr),d=zw(7,17,kr);
  for(const i of[0,1]){R.kv[i]+=((z[i]-R.k[i])*k-R.kv[i]*d)*dt-(i?-1:s*.5)*kl(dv,-60,60)*.35;R.k[i]+=R.kv[i]*dt;const g0=i?[-3,4.5]:[-4.5,4.5];if(R.k[i]<g0[0]||R.k[i]>g0[1]){R.k[i]=kl(R.k[i],...g0);R.kv[i]*=-.3}}}
 R.g=1;R.t=t;R.h=h;return R}
// Gegenwehr der Lebenden. Jede Hand, jeder Fuß greift in eigenem Takt neu: heben und vor, dann liegt sie im Sand und schleift
function wehre(R,H,P,Z,l,ph,kr,s,an,zieht){const takt=(n,f,o)=>{const u=(ph*f+o)%1;return u},auf=s<0,z=Z||[2,-52];
 const kralle=(n,o)=>{const u=takt(n,1.25,o);if(u<.32)an(n,auf?[l+(n==='m'?14:-10)+4*Math.sin(u/.32*3.14),-72]:[l+(n==='m'?17:-7)-4*Math.sin(u/.32*3.14),-74],16*kr);/* sonst: liegt fest und schleift */};
 const druecke=(n,o)=>{const u=takt(n,1.6,o),hieb=u<.3?-9*sanft(u/.3):u<.42?zw(-9,2,(u-.3)/.12):2*(1-sanft((u-.42)/.4)),r=[z[0]-l-SCHULTER[n],z[1]+49],d=Math.hypot(...r)||1;an(n,[l+SCHULTER[n]+r[0]*(1+hieb/d)+(auf?3:1)+(n==='m'?1.5:-2.5),-49+r[1]*(1+hieb/d)+(n==='m'?3:-1)],20*kr)};
 const stemme=(n,o)=>{const u=takt(n,1.05,o);if(u<.38)an(n,auf?[HUEFT[n]+(n==='r'?4:5)+3*Math.sin(u/.38*3.14),-13]:[HUEFT[n]+(n==='r'?8:9),-14],15*kr);else if(u<.72)an(n,[HUEFT[n]+(auf?1:4)-(n==='f'?2:0),1.5],13*kr*(1-zieht*.5))};
 const tritt=n=>{const u=takt(n,1.35,.2),h=[HUEFT[n],-30],r=[z[0]-h[0],z[1]+30],d=Math.hypot(...r)||1,w=kl(d+4,20,30.5);if(u<.42)an(n,[h[0]+(auf?5:9),-15],16*kr);else if(u<.74)an(n,[h[0]+r[0]/d*w,h[1]+Math.max(r[1]/d,.45)*w],21*kr);else an(n,[h[0]+(auf?1:5),-3],7*kr)};
 if(H.art==='bein'){tritt(H.n==='r'?'f':'r');kralle('m',0);kralle('o',.5)}
 else{if(H.n!=='m')druecke('m',0);if(H.n!=='o')druecke('o',.45);stemme('r',0);stemme('f',.5)}}
// Das gepackte Glied geht durch die Bissstelle Z
function halte(H,B,P,Z,l,s){if(H.art==='bein'){const n=H.n,q=B[n],h=[HUEFT[n],-30],x=Z[0]-h[0],y=Z[1]-h[1],d=Math.hypot(x,y)||1,w=Math.atan2(y,x);if(d>44)return;
  if(H.k==='f'){const b=bein(n,Z);q.f=b.f;q.k=b.k}
  else if(H.k==='sh'){const e=kl(d,8.4,23.6),c=w-Math.acos(kl((e*e+BEIN*BEIN-64)/(2*e*BEIN),-1,1));q.k=[h[0]+Math.cos(c)*BEIN,h[1]+Math.sin(c)*BEIN];const u=[Z[0]-q.k[0],Z[1]-q.k[1]],v=Math.hypot(...u)||1;q.f=[q.k[0]+u[0]/v*BEIN,q.k[1]+u[1]/v*BEIN]}
  else{q.k=[h[0]+Math.cos(w)*BEIN,h[1]+Math.sin(w)*BEIN];let u=[q.f[0]-q.k[0],q.f[1]-q.k[1]],v=Math.hypot(...u)||1;if(v<4){u=[Math.cos(w),Math.sin(w)];v=1}/* das Knie beugt nur nach vorn */let dw=Math.atan2(u[1],u[0])-w;dw=Math.atan2(Math.sin(dw),Math.cos(dw));dw=kl(dw,0,2.3);q.f=[q.k[0]+Math.cos(w+dw)*BEIN,q.k[1]+Math.sin(w+dw)*BEIN]}
  q.w=zehe(q,s<0?.7:1)}
 else if(H.art==='arm'){const n=H.n,h=[l+SCHULTER[n],-49],f=H.k==='h'?1:H.k==='fa'?1.3:2,p=[h[0]+(Z[0]-h[0])*f,h[1]+(Z[1]-h[1])*f];P[n]=leine(H.k==='ua'||Math.hypot(p[0]-h[0],p[1]-h[1])<8?[Z[0]+(n==='m'?3:-3),Z[1]+4]:p,h,ARM)}}

// ══════ Anschluss an arena.js ══════ ein Paket wie in liegen.js; w = Anteil, Y = was sonst gemalt würde (nur beim Loslassen wichtig)
function paket(V,w,Y,extra){const m=(n,z)=>x=>zw(Y?Y[n](x):x,z,w),X=V.X;let T=X.t;const R={T:X,S:false,C:false,w:1,hold:false,fs55:w,fs13:w,sh:zw(Y?Y.sh:0,-1.5,w),hx:zw(Y?Y.hx:0,V.k[0],w),hy:zw(Y?Y.hy:0,V.k[1],w),lift:m('lift',X.ty),tx:m('tx',X.tx),lean:m('lean',V.l),tilt:x=>T=zw(Y?Y.tilt(x):x,X.t,w),
  leg(side,hip,foot,k,ft){const q=side==='r'?V.r:V.f;let g=w;if(Y)ft=Y.leg(side,hip,foot,k,ft);if(side==='r'&&V.kipp)g*=1-V.kipp;
   if(g>=1){foot.x=q.f[0];foot.y=q.f[1];k.x=q.k[0];k.y=q.k[1];return q.w}foot.x=zw(foot.x,q.f[0],g);foot.y=zw(foot.y,q.f[1],g);const b=bein(side==='r'?'r':'f',[foot.x,foot.y]);foot.x=b.f[0];foot.y=b.f[1];k.x=b.k[0];k.y=b.k[1];return zw(ft,q.w,g)},
  hands(mh,oh,wa,sh){const A=Y&&Y.hands(mh,oh,wa,sh)||{m:mh,o:oh,a:wa},O={m:null,o:null,a:V.w!=null?V.w-T:A.a};for(const[n,s,z,h]of[['m','r',V.m,A.m],['o','l',V.o,A.o]]){const p=leine([zw(h.x,z[0],w),zw(h.y,z[1],w)],[sh[s].x,sh[s].y],26.6);O[n]={x:p[0],y:p[1]}}return O}};
 return extra?Object.assign(R,extra):R}
const LOS=.32,rufe=F0.pose;
F0.pose=function(a,time){if(aus.fehler||!a||!a.g||!a.g.body||!F0.active)return rufe.call(this,a,time);const o=ich(a),b=M.s.battle;
 if(a.splitPiece){try{const V=b&&haelfte(o,a.splitPiece,time);if(V)return V}catch(e){ab(e)}return rufe.call(this,a,time)}
 let H=null,R=null;try{if(b&&!a.rex&&!a.hahn&&!a.g.bisected){H=griff(o,b,time);if(H){R=zieh(o,H,time);R.gemalt=time;const k=o.groundKickAt!=null&&!o.g.dead?(b.time-o.groundKickAt)/.62:-1;return paket({X:R.X,l:R.l,k:R.k,r:R.b.r,f:R.b.f,m:R.P.m,o:R.P.o,kipp:k>=0&&k<1?sanft(k/.15)*(1-sanft((k-.85)/.15)):0},1,null)}}}catch(e){ab(e)}
 const Y=rufe.call(this,a,time);
 // Losgelassen: weich zurück in das, was jetzt gilt
 try{R=ZUG.get(o);if(R&&R.b&&!aus.fehler){if(R.los==null)R.los=time;const u=(time-R.los)/LOS;if(u>=0&&u<1&&time-R.gemalt<LOS+.1&&(!Y||Y.T)&&R.blick===blick(o)&&!o._bgOn&&(o.down||o.g.dead||o.fallTimer>0||o.state==='rising')){const k=o.groundKickAt!=null&&!o.g.dead?(b.time-o.groundKickAt)/.62:-1;R.rest=1-sanft(u);return paket({X:R.X,l:R.l,k:R.k,r:R.b.r,f:R.b.f,m:R.P.m,o:R.P.o,kipp:k>=0&&k<1?1:0},R.rest,Y)}ZUG.delete(o)}}catch(e){ab(e)}
 return Y};
// Liegen die Hälften still, darf arena.js sie wieder aus dem Zwischenbild malen
const ruht=a=>{const D=TEIL.get(a);return!!D&&D.zeit-D.t0>3.2};
{const b0=F0.busy;F0.busy=function(a){return!!(a&&a.g&&!aus.fehler&&(ZUG.has(a)||a.g.bisected&&!ruht(a)))||!!(b0&&b0.call(this,a))}}

// ══════ 2. Zweigeteilt ══════
const TEIL=new WeakMap(),DT=1/240,DAUER=1.7,NS=Math.round(DAUER/DT);
const H13=n=>L.HALTUNG[n];
// Die Beine: stehen, knicken ein, kippen um. Schlüsselbilder im Feld, dazwischen wird jeder Weg nach unten immer schneller
function unten(S,s,z){const ts=.13+.1*z(1),tk=ts+.23,tl=tk+.3,x0=(S.r[0]+S.f[0])/2,K={h:[kl(S.h[0],x0-6,x0+6)+(s<0?-2:4),-13.5],t:s*.12},n=s<0?['knie','beideKnie','gestreckt','armOben'][z(2)*4|0]:['bauch','angezogen','bauchArmUnter'][z(2)*3|0],E={h:[x0+(s<0?-13:15),-1.6],t:s*(LIEGT-.1*z(3))},XE=lage(...E.h,E.t),Er=raus(XE,...H13(n).r),Ef=raus(XE,...H13(n).f);
 return{tl,ende:E,bei(t){let h,w,r=S.r,f=S.f;if(t<ts){const u=t/ts;h=[S.h[0]+s*u*u,S.h[1]];w=S.t+s*.05*u}else if(t<tk){const u=(t-ts)/(tk-ts),e=u*u;h=zp([S.h[0]+s,S.h[1]],K.h,e);w=zw(S.t+s*.05,K.t,e)}else{const u=kl((t-tk)/(tl-tk),0,1),e=u*u,q=t-tl,feder=q>0?Math.abs(Math.sin(q*17))*Math.exp(-q*11)*2.2:0;h=zp(K.h,E.h,e);h[1]-=feder;w=zw(K.t,E.t,e)-s*feder*.02;r=zp(S.r,Er,sanft((t-tk-.02)/(tl-tk+.1)));f=zp(S.f,Ef,sanft((t-tk+.03)/(tl-tk+.04)));r=[r[0],r[1]-6*Math.sin(3.14*kl((t-tk)/(tl-tk+.12),0,1))]}
  const X=lage(h[0],h[1],w);const steht=1-sanft((t-ts)/.2);return{X,h,r:rein(X,...r),f:rein(X,...f),steht,t:w}}}}
// Der Oberkörper: ein Stab aus Schnitt (C) und Brust (N) mit Gewicht. Solange er auf dem Becken steht, trägt es ihn
function oben(S,s,z,U,anl){const B=[],c=S.h.slice(),n=[c[0]+Math.sin(S.t)*20,c[1]-Math.cos(S.t)*20],st=s*(44+18*z(5)),vc=[st*.45+anl,0],vn=[st*1.35+anl*.6,-14],k=S.k.slice(),kv=[0,0],X0=lage(...c,S.t);let auf=-1,steht=true;const hd={};for(const m of['m','o'])hd[m]={p:S[m].slice(),v:[st*.5,-20]};
 for(let i=0;i<=NS;i++){const t=i*DT,th=Math.atan2(n[0]-c[0],c[1]-n[1]),X=lage(c[0],c[1],th);if(i%4===0)B.push([c[0],c[1],th,k[0],k[1],...hd.m.p,...hd.o.p]);
  vc[1]+=G*DT;vn[1]+=G*DT;const ca=c.slice(),na=n.slice();c[0]+=vc[0]*DT;c[1]+=vc[1]*DT;n[0]+=vn[0]*DT;n[1]+=vn[1]*DT;const u=U.bei(t);
  for(let j=0;j<4;j++){const dx=n[0]-c[0],dy=n[1]-c[1],d=Math.hypot(dx,dy)||1,e=(d-20)/d;c[0]+=dx*e*.6;c[1]+=dy*e*.6;n[0]-=dx*e*.4;n[1]-=dy*e*.4;
   if(steht){if(Math.abs(c[0]-u.h[0])>9||u.h[1]>-9)steht=false;else if(c[1]>u.h[1])c[1]=u.h[1]}
   if(c[1]>-1.6)c[1]=-1.6;if(n[1]>-5.95)n[1]=-5.95}
  const wc=vc[1],wn=vn[1];vc[0]=(c[0]-ca[0])/DT;vc[1]=(c[1]-ca[1])/DT;vn[0]=(n[0]-na[0])/DT;vn[1]=(n[1]-na[1])/DT;
  if(c[1]>=-1.61){if(wc>50)vc[1]=-wc*.16;vc[0]*=Math.exp(-DT*9)}if(n[1]>=-5.96){if(auf<0)auf=t;if(wn>50)vn[1]=-wn*.2;vn[0]*=Math.exp(-DT*9)}
  // Kopf: schlaffer Nacken, das Gewicht zieht ihn zum Boden, beim Aufschlag schlägt er nach
  const gx=Math.sin(th)*G*.42,stoss=auf>=0&&t-auf<.02?s*900:0;kv[0]+=(gx+stoss-k[0]*70-kv[0]*8)*DT;kv[1]+=(-k[1]*90-kv[1]*9)*DT;k[0]+=kv[0]*DT;k[1]+=kv[1]*DT;if(Math.abs(k[0])>4.5){k[0]=kl(k[0],-4.5,4.5);kv[0]*=-.3}
  // Arme: Gewichte an den Schultern
  for(const m of['m','o']){const q=hd[m],vor=q.p.slice();q.v[1]+=G*DT;q.p[0]+=q.v[0]*DT;q.p[1]+=q.v[1]*DT;const bo=m==='m'?1.5:-3.5;q.p=leine(q.p,raus(X,SCHULTER[m],-49),ARM);if(q.p[1]>bo){q.p[1]=bo;q.p[0]=vor[0]+(q.p[0]-vor[0])*.93}q.v=[kl((q.p[0]-vor[0])/DT,-260,260),kl((q.p[1]-vor[1])/DT,-200,400)]}}
 return{B,auf:auf<0?.6:auf,x:c[0]}}
function schnitt(a,time){const s=seite(a),b=vorher(a,time),z=i=>streu(a,i+5700);const S={t:0,h:[0,-29],l:1,k:[0,0],r:[14,0],f:[-13,0],m:[16,-42],o:[-9,-42],w:-.6};if(b)for(const k in S)if(b[k]!=null)S[k]=Array.isArray(b[k])?b[k].slice():b[k];
 const D={t0:b?time:time-9,s,S,z,time,liegt:!b||Math.abs(S.t)>.75||S.h[1]>-12};if(!b){const t=s*LIEGT;S.t=t;S.h=liegeHuefte(t);const X=lage(...S.h,t);for(const k of GLIED)S[k]=raus(X,...LIEGE[s][k])}
 if(!D.liegt){D.U=unten(S,s,z);const ziel=D.U.ende.h[0]+s*(13+5*z(6));let v=0,A=oben(S,s,z,D.U,0);for(let i=0;i<5&&Math.abs(ziel-A.x)>1.5;i++){const w=kl(v+(ziel-A.x)*2.2,-90,90);if(w===v)break;v=w;A=oben(S,s,z,D.U,v)}D.A=A;D.rest=ziel-A.x;
  // Waffe und Schild fallen einzeln wie in fallen.js
  try{const wf=M.weapon(a),schild=!wf.twoHand&&M.usableShield(a),R=W12.ruht(a,1,W12.masse(a)[1]),q={stuecke:{R}},v=(p,w)=>({x:p[0],y:p[1],vx:0,vy:10,w}),li=wf.hand==='l';if(wf.id!=='fist'&&!a.g.body[li?'lh':'rh'].missing){const l=wf.sprite===1||wf.twoHand?52:34;q.stuecke.W=W12.flug(0,v(li?S.o:S.m,S.w),R.W,l,false,.4,i=>z(40+i));q.stuecke.L=l;q.stuecke.wechsel=q.stuecke.W.t1}if(schild&&!a.g.body.lh.missing)q.stuecke.S=W12.flug(0,v(S.o,0),R.S,13,true,.5,i=>z(50+i));D.q=q}catch(e){D.q=null}}
 TEIL.set(a,D);return D}
// Zucken nach dem Tod: kurze Stöße, die schwächer werden
const zuck=(t,i,z)=>t<0||t>2.2?0:(1-t/2.2)*Math.exp(-t*.7)*Math.max(0,Math.sin(t*(3.1+z(60+i))+z(70+i)*6))*Math.sin(t*31+i*2);
function haelfte(a,teil,time){let D=TEIL.get(a);if(!D||time<D.t0-.01||a.g.dead!==true&&!a.g.bisected)D=schnitt(a,time);const t=time-D.t0,{S,s,z}=D,ob=teil==='upper';let V;
 if(D.liegt){const u=1-Math.exp(-t*8),w=S.t+(ob?s*.05:-s*.1)*u,ax=[Math.sin(S.t),-Math.cos(S.t)],d=ob?9*u:-6*u,h=[S.h[0]+ax[0]*d,S.h[1]+ax[1]*d*.4-(ob?0:2.5*Math.sin(3.14*kl(t/.22,0,1)))],X=lage(h[0],h[1],w),X0=lage(...S.h,S.t),fall=sanft(t/.45),q=n=>{const p=rein(X0,...S[n]),arm=n==='m'||n==='o';return[zw(p[0],RUHE[s][n]+(arm&&p[1]<-50?4:0),fall)+(arm?3:4)*zuck(t-.2,GLIED.indexOf(n),z),p[1]+2*zuck(t-.2,GLIED.indexOf(n)+4,z)]},tritt=Math.sin(3.14*kl(t/.26,0,1));
  const r=q('r'),f=q('f');r[0]+=7*tritt;r[1]-=8*tritt;f[0]+=3*tritt;f[1]-=4*tritt;V={X,l:zw(S.l,0,fall),k:[zw(S.k[0],s*2.6,fall)-s*3*tritt,zw(S.k[1],0,fall)],r:bein('r',r),f:bein('f',f),m:q('m'),o:q('o')};V.r.w=zehe(V.r,s<0?.55:1.1);V.f.w=zehe(V.f,s<0?.5:1.1)}
 else{const u=D.U.bei(t),i=kl(t/DT/4,0,D.A.B.length-1.001),j=i|0,A=D.A.B[j].map((v,k)=>zw(v,D.A.B[j+1][k],i-j)),schub=D.rest*Math.pow(kl(t/D.A.auf,0,1),2),t1=t-D.A.auf-.1;
  if(ob){const X=lage(A[0]+schub,A[1],A[2]),hd=(n,x,y,k)=>{const p=rein(X,x+schub,y);return[p[0]+3*zuck(t1,k,z),p[1]+2*zuck(t1,k+4,z)]};V={X,l:zw(S.l,0,sanft(t/.3)),k:[A[3],A[4]],r:bein('r',[6,0]),f:bein('f',[-6,0]),m:hd('m',A[5],A[6],0),o:hd('o',A[7],A[8],1)};V.r.w=V.f.w=0}
  else{const T2=t-D.U.tl-.05,r=[u.r[0]+4*zuck(T2,2,z),u.r[1]+2*zuck(T2,6,z)],f=[u.f[0]+3*zuck(T2,3,z),u.f[1]];V={X:u.X,l:0,k:[0,0],r:bein('r',r),f:bein('f',f),m:[9,-40],o:[-9,-40]};for(const n of['r','f'])V[n].w=zw(zehe(V[n],s<0?.5:1.1),-u.t,u.steht)}}
 D[teil]=V;D.zeit=time;const q=D.q;return paket(V,1,null,{losW:true,losS:true,frei:q&&ob?C=>{try{W12.male(a,q,Math.min(1,t/W12.T),C)}catch(e){ab(e)}}:!ob?()=>{}:undefined})}
// Aus drawBisected in arena.js: Malt diese Datei die Hälften? Dann ohne den alten Versatz
const teilt=(a,portrait)=>!aus.fehler&&!portrait&&!!M.s.battle&&!!F0.active&&!a.bodyView&&!!(a.g&&a.g.body);

// ══════ Schatten auf dem Sand ══════ Was in der Luft ist, wirft ihn auf den Boden darunter
function schatten(a,P){const o=ich(a),b=M.s.battle,c=P.ctx,B=c.istEbenen&&c.basis;if(!B)return;let V,dichte=1,ob=true,un=true;if(a.splitPiece){const D=TEIL.get(o);V=D&&D[a.splitPiece];if(!V)return;ob=a.splitPiece==='upper';un=!ob}
 else{const R=ZUG.get(o);if(!R||!R.b||P.time-R.gemalt>LOS+.1)return;if(R.los!=null)dichte=R.rest||0;V={X:R.X,l:R.l,r:R.b.r,f:R.b.f}}if(!(dichte>.03)||!b)return;
 const[wx,sy]=mass(a),sx=wx*P.facing,f=o.g.body,p=(x,y)=>{const q=raus(V.X,x,y),hoch=Math.max(0,-q[1]-10);return[a.x+q[0]*sx,a.y+(Math.max(q[1],-7)+2.6+hoch*.12)*sy]},strich=(W,breit)=>{c.beginPath();for(const w of W){c.moveTo(...w[0]);for(let i=1;i<w.length;i++)c.lineTo(...w[i])}c.lineWidth=breit*sy;c.strokeStyle='#1c150c3a';c.stroke()},war=c.T&&c.T.n,s=V.X.t<0?-1:1,x=q=>s<0?Math.min(q[0],-2):q[0];
 c.save();c.setTransform(B[0],B[1],B[2],B[3],B[4],B[5]);c.globalAlpha=dichte;c.lineCap='round';c.lineJoin='round';if(war)c.teil('boden');
 if(ob)strich([[p(0,-30),p(V.l,-48),p(V.l+1,-62)]],15);if(un){const Z=[];if(!f.rt.missing)Z.push([p(6,-30),p(x(V.r.k),V.r.k[1]),...(f.rsh.missing?[]:[p(x(V.r.f),V.r.f[1])])]);if(!f.lt.missing)Z.push([p(-6,-30),p(x(V.f.k),V.f.k[1]),...(f.lsh.missing?[]:[p(x(V.f.f),V.f.f[1])])]);if(Z.length)strich(Z,a.splitPiece?9:6.5)}
 if(war)c.teil(war);c.restore()}
{const d0=M.figureDecor;M.figureDecor=function(a,P){const r=d0&&d0.apply(this,arguments);if(P&&P.layer==='front'&&!P.portrait&&a&&a.g&&!aus.fehler&&M.s.battle)try{if(a.splitPiece||ZUG.has(ich(a)))schatten(a,P);if(!a.splitPiece)merke(ich(a),P)}catch(e){ab(e)}return r}}
N.geschleift={aus,teilt,von:a=>ZUG.get(a),teil:a=>TEIL.get(a),griff,bein,unten,oben,schnitt,an:a=>!aus.fehler&&!!a.draggedBy};
})();
