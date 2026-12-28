// WAS DIE DATEI TUT: Kampfrechnung der 3D-Probe. Läuft als Worker (eigener Kern), im Fenster als Ersatz und in Node für Messreihen.
// Jeder Kämpfer ist ein Skelett aus Massepunkten. Muskeln ziehen die Punkte zur Haltung, Schwerkraft und Treffer ziehen dagegen.
// Klingen treffen, was sie wirklich berühren: Schild, Waffe oder Körperteil. Schaden = Bewegungsenergie an der Trefferstelle minus Panzerung.
'use strict';
(function(G){
const N=20;// Punkte je Mann
const BECKEN=0,BRUST=1,KOPF=2,NASE=3,SL=4,EL=5,HL=6,SR=7,ER=8,HR=9,HIL=10,KL=11,FL=12,HIR=13,KR=14,FR=15,SPITZE=16,SNORM=17,GRIFF=18,SMITTE=19;
const EXTRA=8,STRIDE=N*3+EXTRA;
// ── Die Schrauben ──
const SCHRAUBEN={koennen:1,wucht:1,panzer:1,mut:1,meute:3,tempo:1,blut:1};
// len Länge (m), m wirksame Masse am Treffpunkt (kg), schnitt/stich/stumpf wie gut die Energie wirkt, traeg Trägheit beim Ausholen
const WAFFEN={
 gladius:{len:.66,m:1.25,schnitt:1,stich:1.25,stumpf:.25,traeg:1,arten:['hieb','rueck','stich','ueber']},
 axt:{len:.74,m:2.0,schnitt:1.15,stich:.3,stumpf:.5,traeg:1.25,arten:['hieb','ueber','rueck']},
 speer:{len:1.35,m:1.35,schnitt:.45,stich:1.6,stumpf:.3,traeg:1.1,arten:['stich','stich','stich','hieb']},
 keule:{len:.72,m:2.2,schnitt:0,stich:.1,stumpf:1.05,traeg:1.25,arten:['hieb','ueber','rueck']},
 hammer:{len:1.02,m:4.2,schnitt:0,stich:.1,stumpf:1.2,traeg:1.75,zwei:1,arten:['ueber','hieb','rueck']},
 grossschwert:{len:1.18,m:2.5,schnitt:1.2,stich:1.1,stumpf:.35,traeg:1.4,zwei:1,arten:['hieb','rueck','ueber','stich']}};
const SCHILDE={scutum:{b:.27,h:.42},rund:{b:.27,h:.27}};
// Panzerung in Joule, die sie schluckt: Schnitt/Stich voll, Stumpfes geht zum Teil durch
const RUESTUNG={nichts:0,leder:12,platte:34};
const L={bb:.50,bk:.27,kn:.15,so:.23,oa:.27,ua:.27,hi:.11,os:.40,us:.40};
const lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a,b)=>x<a?a:x>b?b:x;
const hyp=(a,b,c=0)=>Math.sqrt(a*a+b*b+c*c);
const wdiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d};
const sanft=t=>t<=0?0:t>=1?1:t*t*(3-2*t);

function Kampf(o){
 const R=Object.assign({},SCHRAUBEN,o.schrauben||{});let saat=(o.seed||1)>>>0;
 const rnd=()=>{saat=(saat+0x6D2B79F5)|0;let t=Math.imul(saat^saat>>>15,1|saat);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},rr=(a,b)=>a+(b-a)*rnd();
 const F=[],ev=[],radius=o.radius||6.6,gross=o.gross||null;let lebend=F,halb=0;const um=f=>gross?f.nb:F;let zeit=0,takt=0,ende=-1,endeZeit=0;
 const K={F,ev,R,radius,get zeit(){return zeit},get ende(){return ende}};
 o.leute.forEach((d,i)=>F.push(neu(d,d.id!=null?d.id:i)));
 function neu(d,i){
  const s=cl(((d.stufe||1)-1)/9,0,1),sk=cl((.3*s+.7*s*s*(3-2*s))*R.koennen,0,1.25),w=WAFFEN[d.waffe||'gladius'];
  const f={i,team:d.team,s,sk,w,waffe:d.waffe||'gladius',schild:w.zwei?null:SCHILDE[d.schild]||null,ruest:Object.assign({kopf:'leder',rumpf:'leder',arm:'nichts',bein:'nichts'},d.ruest||{}),
   gr:d.gr||1,x:d.x,z:d.z,vx:0,vz:0,yaw:d.yaw||0,p:new Float32Array(N*3),v:new Float32Array(N*3),T:new Float32Array(N*3),
   hp:lerp(75,165,s),hp0:lerp(75,165,s),blut:0,m:1,zust:'kampf',zt:0,at:null,block:null,droh:[],cd:rr(.2,1.1),wank:0,ziel:-1,mut:lerp(.55,1.3,s)*R.mut,kopfab:0,waffeda:1,schildda:!w.zwei&&!!SCHILDE[d.schild],
   fuss:[{x:0,z:0,y:0,t:1},{x:0,z:0,y:0,t:1}],duck:0,kreis:rnd()<.5?1:-1,kt:rr(1,3),bein:1,arm:1,geste:0,gt:rr(2,7),ruhe:rnd()*9,kills:0,combo:0,tot:0,treffer:0,
   parade:null,offen:0,konter:-1,aus:0,blick:null,letzter:-1,still:0,fertig:0,aufD:1,liegt:0,schaden:0,yawZiel:0,nb:null,fern:null,nahe:0,frei:0};// alles von Anfang an anlegen, das rechnet viel schneller
  const st=.17;f.fuss.forEach((q,k)=>{const p=fussziel(f,k);q.x=p[0];q.z=p[1];q.ax=q.bx=q.x;q.az=q.bz=q.z});
  haltung(f);f.p.set(f.T);return f}
 // Massenschlacht: Nachbarn nur alle 8 Schritte suchen, danach schaut jeder nur noch auf die Leute um sich
 function nachbarn(f){const a=[];let fe=null,bd=1e9,nahe=0;for(const q of lebend){if(q===f)continue;const x=q.x-f.x,z=q.z-f.z,d=x*x+z*z;if(d<13){a.push(q);if(q.team!==f.team)nahe=1}if(q.team!==f.team&&d<bd&&aktiv(q)){bd=d;fe=q}}f.nb=a;f.fern=fe;f.nahe=nahe}
 K.raus=function(){const w=F.filter(aktiv);for(const f of w)F.splice(F.indexOf(f),1);lebend=F.filter(aktiv);return w.map(f=>Object.assign({},f,{at:null,block:null,parade:null,droh:[],nb:null,fern:null,ziel:-1,konter:-1,frei:1}))};
 K.rein=function(L){for(const q of L){const f=Object.assign(neu({waffe:q.waffe,schild:'rund',team:q.team,x:q.x,z:q.z,yaw:q.yaw},q.i),q);F.push(f);nachbarn(f)}lebend=F.filter(q=>q.zust!=='tot');for(const f of lebend)nachbarn(f)};
 K.jubel=function(t){for(const f of F)if(f.team===t&&f.zust==='kampf'){f.zust='jubel';f.zt=-Math.random()*.8;f.at=null;f.block=null}};
 function fwd(y){return[Math.sin(y),Math.cos(y)]}
 function fussziel(f,k){const[a,b]=fwd(f.yaw),se=k?1:-1,q=.15,vor=k?-.17:.17;// linker Fuß vorn
  return[f.x-b*se*q+a*vor+f.vx*.15,f.z+a*se*q+b*vor+f.vz*.15]}
 function set(T,i,x,y,z){i*=3;T[i]=x;T[i+1]=y;T[i+2]=z}
 function ik(T,a,m,b,l1,l2,px,py,pz){a*=3;m*=3;b*=3;let dx=T[b]-T[a],dy=T[b+1]-T[a+1],dz=T[b+2]-T[a+2],d=hyp(dx,dy,dz)||1e-5;const mx=(l1+l2)*.985;
  if(d>mx){const k=mx/d;T[b]=T[a]+dx*k;T[b+1]=T[a+1]+dy*k;T[b+2]=T[a+2]+dz*k;dx*=k;dy*=k;dz*=k;d=mx}
  dx/=d;dy/=d;dz/=d;const u=cl((l1*l1-l2*l2+d*d)/(2*d),-l1,l1),h=Math.sqrt(Math.max(0,l1*l1-u*u)),pp=px*dx+py*dy+pz*dz;px-=pp*dx;py-=pp*dy;pz-=pp*dz;const pl=hyp(px,py,pz)||1;
  T[m]=T[a]+dx*u+px/pl*h;T[m+1]=T[a+1]+dy*u+py/pl*h;T[m+2]=T[a+2]+dz*u+pz/pl*h}
 // ── Haltung: wohin die Muskeln wollen ──
 function haltung(f){
  const T=f.T,g=f.gr,at=f.at,[sx,sz]=fwd(f.yaw),rx=-sz,rz=sx,tempo=hyp(f.vx,f.vz);let tw=.32,neig=.05+tempo*.02,duck=lerp(.05,.085,f.s)+f.duck;
  const at1=at?at.th:0;let kn=0;
  if(at){const q=at.art==='stich'?lerp(.75,-.55,at.q):at.kraft*at1*.36;tw=lerp(.32,q,at.b);neig+=at.b*(at.ph===1?.16:at.ph===0?-.06:.10);duck+=at.b*(at.ph===1?.07:.02)}
  if(f.block){duck+=.05;tw=lerp(tw,.1,.6)}
  if(f.wank>0){neig-=.18*Math.min(1,f.wank*3);duck+=.06}
  if(f.zust==='auf'){const u=f.zt/f.aufD;duck+=.42*(1-sanft(u));neig+=.55*(1-sanft(u))}
  if(f.zust==='gibauf'){const u=sanft(f.zt/.8);duck+=.43*u;neig+=.12*u;tw=0}
  if(f.zust==='jubel')tw=.1*Math.sin(f.zt*7);
  const cx=(f.fuss[0].x+f.fuss[1].x)/2,cz=(f.fuss[0].z+f.fuss[1].z)/2,wipp=.012*Math.sin(f.ruhe*3.1)-.03*Math.min(1,tempo*.5)*Math.abs(Math.sin(f.ruhe*8));
  const bx=lerp(f.x,cx,.35),bz=lerp(f.z,cz,.35),by=Math.max(.2,(.80-duck)*g+wipp);
  set(T,BECKEN,bx,by,bz);const hy=f.yaw+tw*.35,[hx,hz]=fwd(hy),hrx=-hz,hrz=hx;
  set(T,HIL,bx-hrx*L.hi*g,by-.03,bz-hrz*L.hi*g);set(T,HIR,bx+hrx*L.hi*g,by-.03,bz+hrz*L.hi*g);
  const cn=Math.cos(neig),sn=Math.sin(neig),brx=bx+sx*L.bb*g*sn,bry=by+L.bb*g*cn,brz=bz+sz*L.bb*g*sn;set(T,BRUST,brx,bry,brz);
  const ty=f.yaw+tw,[tx,tz]=fwd(ty),trx=-tz,trz=tx;set(T,SL,brx-trx*L.so*g,bry-.05,brz-trz*L.so*g);set(T,SR,brx+trx*L.so*g,bry-.05,brz+trz*L.so*g);
  // Kopf blickt zum Gegner, hängt bei Angst
  let by2=f.blick!=null?f.blick:f.yaw;by2=f.yaw+cl(wdiff(by2,f.yaw),-1.1,1.1);const[kx,kz]=fwd(by2),haengt=f.zust==='gibauf'?.10:f.mut<.3?.04:0;
  set(T,KOPF,brx+kx*(.03+haengt)+sx*.03,bry+L.bk*g-haengt*.5,brz+kz*(.03+haengt)+sz*.03);set(T,NASE,T[6]+kx*L.kn,T[7]-.02-haengt,T[8]+kz*L.kn);
  // Füße
  for(let k=0;k<2;k++){const q=f.fuss[k],b=k?FR:FL;set(T,b,q.x,q.y+.075,q.z);const se=k?1:-1;ik(T,k?HIR:HIL,k?KR:KL,b,L.os*g,L.us*g,sx+rx*se*.35,.1,sz+rz*se*.35)}
  if(f.zust==='gibauf'){const u=sanft(f.zt/.8);for(const k of[KL,KR])T[k*3+1]=lerp(T[k*3+1],.1,u)}
  // Waffe
  const zit=(1-f.mut)>.3?Math.sin(f.ruhe*31)*.012*(1-f.mut):0;let gx,gy,gz,dx,dy,dz;
  {// Deckung
   const st=f.waffe==='speer',a=st?.12:.27,re=f.w.zwei?.06:.24,h=f.w.zwei?1.0:st?1.08:.98;gx=bx+tx*a+trx*re;gy=by+(h-.80)*g+zit;gz=bz+tz*a+trz*re;
   const auf=st?.18:f.w.zwei?1.1:.75;dx=sx*Math.cos(auf)-rx*.22;dy=Math.sin(auf)+zit;dz=sz*Math.cos(auf)-rz*.22}
  if(f.geste>0&&!at){const u=Math.min(1,f.geste*3,(1.5-f.geste)*3);// Drohen: Waffe hoch schütteln
   gx=lerp(gx,brx+trx*.36+tx*.1,u);gy=lerp(gy,bry+.42+.05*Math.sin(f.geste*22),u);gz=lerp(gz,brz+trz*.36+tz*.1,u);dx=lerp(dx,sx*.5,u);dy=lerp(dy,.8,u);dz=lerp(dz,sz*.5,u)}
  if(f.zust==='jubel'){gx=brx+trx*.30;gy=bry+.45+.07*Math.sin(f.zt*9);gz=brz+trz*.30;dx=trx*.12;dy=1;dz=trz*.12}
  if(f.parade&&!at){const u=Math.min(1,f.parade.t*12);const a=f.parade.yaw,[px,pz]=fwd(a);gx=lerp(gx,brx+px*.40+rx*.10,u);gy=lerp(gy,f.parade.y-.12,u);gz=lerp(gz,brz+pz*.40+rz*.10,u);dx=lerp(dx,-(-pz)*.8+px*.15,u);dy=lerp(dy,.62,u);dz=lerp(dz,-px*.8+pz*.15,u)}
  if(at){const A=at.A,cxx=brx+trx*.10,cy=bry-.08,czz=brz+trz*.10,q=at.th;let ex,ey,ez,ux,uy,uz;
   if(at.art==='stich'){const v=lerp(-.12,.56,at.q);ex=cxx+A[0]*v+trx*.12*(1-at.q);ey=lerp(cy-.12,cy,at.q)+A[1]*v;ez=czz+A[2]*v+trz*.12*(1-at.q);ux=A[0];uy=A[1];uz=A[2]}
   else if(at.art==='stoss'){ex=gx;ey=gy;ez=gz;ux=dx;uy=dy;uz=dz}
   else{const c=Math.cos(q),s=Math.sin(q),lg=at.lag,c2=Math.cos(q+lg),s2=Math.sin(q+lg),r=f.w.zwei?.46:.50;ex=cxx+r*(c*A[0]+s*at.U[0]);ey=cy+r*(c*A[1]+s*at.U[1]);ez=czz+r*(c*A[2]+s*at.U[2]);ux=c2*A[0]+s2*at.U[0];uy=c2*A[1]+s2*at.U[1];uz=c2*A[2]+s2*at.U[2]}
   gx=lerp(gx,ex,at.b);gy=lerp(gy,ey,at.b);gz=lerp(gz,ez,at.b);dx=lerp(dx,ux,at.b);dy=lerp(dy,uy,at.b);dz=lerp(dz,uz,at.b)}
  if(f.zust==='gibauf'){const u=sanft(f.zt/.8);gx=lerp(gx,brx+trx*.34,u);gy=lerp(gy,bry+.36,u);gz=lerp(gz,brz+trz*.34,u)}
  if(f.arm<.5&&!at)gy-=.15;
  const dl=hyp(dx,dy,dz)||1;dx/=dl;dy/=dl;dz/=dl;set(T,HR,gx,gy,gz);ik(T,SR,ER,HR,L.oa*g,L.ua*g,trx*.8-tx*.4,-.8,trz*.8-tz*.4);
  gx=T[HR*3];gy=T[HR*3+1];gz=T[HR*3+2];set(T,SPITZE,gx+dx*f.w.len,Math.max(.03,gy+dy*f.w.len),gz+dz*f.w.len);set(T,GRIFF,gx,gy,gz);
  // linke Hand: Schild, zweite Hand am Schaft oder Balance
  let lx,ly,lz,nx=sx,ny=.05,nz=sz;
  if(f.w.zwei&&f.waffeda&&f.zust!=='gibauf'){const zu=f.waffe==='hammer'?.30:-.16;lx=gx+dx*zu;ly=gy+dy*zu;lz=gz+dz*zu}
  else{const bl=f.block;lx=bx+tx*.30-trx*.20;ly=by+.34*g;lz=bz+tz*.30-trz*.20;nx=lerp(sx,-trx,.25);nz=lerp(sz,-trz,.25);
   if(at&&at.art!=='stoss'){lx-=sx*.12*at.b;lz-=sz*.12*at.b}
   if(bl){const u=Math.min(1,bl.t/.07),[px,pz]=fwd(bl.yaw);lx=lerp(lx,brx+px*.40-rx*.06,u);ly=lerp(ly,cl(bl.y,.75,1.62),u);lz=lerp(lz,brz+pz*.40-rz*.06,u);nx=lerp(nx,px,u);ny=lerp(ny,bl.y>1.45?.45:.08,u);nz=lerp(nz,pz,u)}
   if(at&&at.art==='stoss'){const v=lerp(.1,.62,at.q);lx=lerp(lx,brx+at.A[0]*v,at.b);ly=lerp(ly,bry-.16,at.b);lz=lerp(lz,brz+at.A[2]*v,at.b);nx=at.A[0];nz=at.A[2]}
   if(f.zust==='jubel'){lx=brx-trx*.34;ly=bry+.38+.06*Math.sin(f.zt*9+1);lz=brz-trz*.34}
   if(f.zust==='gibauf'){const u=sanft(f.zt/.8);lx=lerp(lx,brx-trx*.34,u);ly=lerp(ly,bry+.36,u);lz=lerp(lz,brz-trz*.34,u)}
   if(f.geste>0&&!f.schildda){ly+=.15}}
  set(T,HL,lx,ly,lz);ik(T,SL,EL,HL,L.oa*g,L.ua*g,-trx*.8-tx*.3,-.8,-trz*.8-tz*.3);
  const nl=hyp(nx,ny,nz)||1;lx=T[HL*3];ly=T[HL*3+1];lz=T[HL*3+2];nx/=nl;ny/=nl;nz/=nl;set(T,SMITTE,lx+nx*.07,ly,lz+nz*.07);set(T,SNORM,lx+nx*.32,ly+ny*.25,lz+nz*.32)}

 // ── Körperphysik ──
 const STAEBE=[[BECKEN,BRUST,L.bb],[BRUST,KOPF,L.bk,'k'],[KOPF,NASE,L.kn],[BRUST,NASE,.30,'k'],[BRUST,SL,L.so+.01],[BRUST,SR,L.so+.01],[SL,SR,L.so*2],[BECKEN,SL,.50],[BECKEN,SR,.50],[SL,EL,L.oa],[EL,HL,L.ua],[SR,ER,L.oa],[ER,HR,L.ua],
  [BECKEN,HIL,L.hi+.01],[BECKEN,HIR,L.hi+.01],[HIL,HIR,L.hi*2],[BRUST,HIL,.54],[BRUST,HIR,.54],[HIL,KL,L.os],[KL,FL,L.us],[HIR,KR,L.os],[KR,FR,L.us]];
 const MINDEST=[[HIL,FL,.30],[HIR,FR,.30],[SL,HL,.16],[SR,HR,.16],[KL,KR,.13],[FL,FR,.15],[BRUST,KL,.40],[BRUST,KR,.40],[KOPF,BECKEN,.55],[KOPF,SL,.22],[KOPF,SR,.22]];
 const DICK=[.13,.15,.14,.06,.10,.06,.05,.10,.06,.05,.10,.08,.07,.10,.08,.07,.03,.05,.03,.05];
 function stab(p,a,b,l,wa,wb,min){a*=3;b*=3;const dx=p[b]-p[a],dy=p[b+1]-p[a+1],dz=p[b+2]-p[a+2],d=hyp(dx,dy,dz)||1e-6;if(min&&d>=l)return;const k=(d-l)/d/(wa+wb);p[a]+=dx*k*wa;p[a+1]+=dy*k*wa;p[a+2]+=dz*k*wa;p[b]-=dx*k*wb;p[b+1]-=dy*k*wb;p[b+2]-=dz*k*wb}
 const alt=new Float32Array(N*3);
 function koerper(f,dt){const p=f.p,v=f.v,T=f.T,g=f.gr,m=f.m;if(f.still>90)return;if(gross&&f.zust==='kampf'&&!f.nahe&&!f.at&&f.wank<=0&&!f.kopfab){if((takt&1)&&!halb){haltung(f);p.set(T);v.fill(0)}return}alt.set(p);const lahm=f.zust==='tot'||f.zust==='boden';
  if(!lahm)haltung(f);
  for(let i=0;i<N;i++){const j=i*3,frei=(i===SPITZE||i===GRIFF)&&!f.waffeda||(i===SNORM||i===SMITTE)&&!f.schildda||f.kopfab&&(i===KOPF||i===NASE);let mu=lahm||frei?0:m;
   v[j+1]-=9.81*dt*(1-mu*.97);const dm=mu>.05?1-.32*mu:.997;v[j]*=dm;v[j+1]*=dm;v[j+2]*=dm;
   p[j]+=v[j]*dt;p[j+1]+=v[j+1]*dt;p[j+2]+=v[j+2]*dt;
   if(mu>0){let a=.34*mu;if(i===SPITZE)a=.42*mu/Math.sqrt(f.w.traeg);else if(i===FL||i===FR)a=.6*mu;else if(i===HR||i===GRIFF)a=.46*mu;p[j]+=(T[j]-p[j])*a;p[j+1]+=(T[j+1]-p[j+1])*a;p[j+2]+=(T[j+2]-p[j+2])*a}}
  const it=lahm||m<.6?7:3;for(let n=0;n<it;n++){for(const s of STAEBE)if(!(f.kopfab&&s[3]))stab(p,s[0],s[1],s[2]*g,1,1);
   if(lahm||m<.6)for(const s of MINDEST)if(!(f.kopfab&&s[0]===KOPF))stab(p,s[0],s[1],s[2]*g,1,1,1);
   if(f.waffeda){for(let c=0;c<3;c++)p[GRIFF*3+c]=p[HR*3+c]}stab(p,GRIFF,SPITZE,f.w.len,f.waffeda?.05:1,1);
   if(f.w.zwei||1){if(f.schildda&&lahm){stab(p,HL,SMITTE,.07,.3,1)}stab(p,SMITTE,SNORM,.25,.4,1)}
   for(let i=0;i<N;i++){const j=i*3;if(p[j+1]<DICK[i]){p[j+1]=DICK[i]}}}
  let bew=0;for(let i=0;i<N;i++){const j=i*3;v[j]=(p[j]-alt[j])/dt;v[j+1]=(p[j+1]-alt[j+1])/dt;v[j+2]=(p[j+2]-alt[j+2])/dt;
   if(p[j+1]<=DICK[i]+.004&&(lahm||m<.6||!f.waffeda&&(i===SPITZE||i===GRIFF)||!f.schildda&&(i===SNORM||i===SMITTE)||f.kopfab&&(i===KOPF||i===NASE))){const r=f.kopfab&&(i===KOPF||i===NASE)?.985:.86;v[j]*=r;v[j+2]*=r;if(v[j+1]<0)v[j+1]*=-.15}
   bew=Math.max(bew,Math.abs(v[j])+Math.abs(v[j+1])+Math.abs(v[j+2]))}
  if(f.zust==='tot'){f.still=bew<(gross?.4:.12)?(f.still||0)+(gross?4:1):0;if(gross&&f.zt>2.6)f.still=99}}

 // ── Treffer ──
 const KAPSEL=[['kopf',KOPF,KOPF,.155],['hals',BRUST,KOPF,.075],['rumpf',BRUST,BECKEN,.185],['armL',SL,EL,.075],['armL',EL,HL,.062],['armR',SR,ER,.075],['armR',ER,HR,.062],['beinL',HIL,KL,.095],['beinL',KL,FL,.07],['beinR',HIR,KR,.095],['beinR',KR,FR,.07]];
 const FAKT={kopf:1.9,hals:3.2,rumpf:1.05,armL:.5,armR:.5,beinL:.55,beinR:.55};
 const SCHUTZ={kopf:'kopf',hals:'nackt',rumpf:'rumpf',armL:'arm',armR:'arm',beinL:'bein',beinR:'bein'};
 let sS=0,sT=0;
 function segseg(p,ax,ay,az,bx,by,bz,q,c,d){c*=3;d*=3;const ux=bx-ax,uy=by-ay,uz=bz-az,vx=q[d]-q[c],vy=q[d+1]-q[c+1],vz=q[d+2]-q[c+2],wx=ax-q[c],wy=ay-q[c+1],wz=az-q[c+2],a=ux*ux+uy*uy+uz*uz,b=ux*vx+uy*vy+uz*vz,e=vx*vx+vy*vy+vz*vz,dd=ux*wx+uy*wy+uz*wz,f=vx*wx+vy*wy+vz*wz,D=a*e-b*b;
  let s,t;if(e<1e-9){t=0;s=a<1e-9?0:cl(-dd/a,0,1)}else{s=D<1e-9?0:cl((b*f-e*dd)/D,0,1);t=(b*s+f)/e;if(t<0){t=0;s=a<1e-9?0:cl(-dd/a,0,1)}else if(t>1){t=1;s=a<1e-9?0:cl((b-dd)/a,0,1)}}
  sS=s;sT=t;return hyp(wx+ux*s-vx*t,wy+uy*s-vy*t,wz+uz*s-vz*t)}
 function schildTreffer(b,ax,ay,az,bx,by,bz){if(!b.schildda||b.m<.35||b.zust!=='kampf')return 0;const p=b.p,c=SMITTE*3,n=SNORM*3;let nx=p[n]-p[c],ny=p[n+1]-p[c+1],nz=p[n+2]-p[c+2],l=hyp(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  const da=(ax-p[c])*nx+(ay-p[c+1])*ny+(az-p[c+2])*nz,db=(bx-p[c])*nx+(by-p[c+1])*ny+(bz-p[c+2])*nz;if(da*db>0||da<0)return 0;const t=da/(da-db),x=ax+(bx-ax)*t-p[c],y=ay+(by-ay)*t-p[c+1],z=az+(bz-az)*t-p[c+2];
  const q=hyp(nx,nz)||1,sx=-nz/q,sz=nx/q,u=Math.abs(x*sx+z*sz),h=hyp(y,(x*nx+z*nz)*1);if(u>b.schild.b||Math.abs(y)>b.schild.h)return 0;return[p[c]+x,p[c+1]+y,p[c+2]+z]}
 function stossen(f,pt,dx,dy,dz,imp){for(let i=0;i<16;i++){const j=i*3,d=hyp(f.p[j]-pt[0],f.p[j+1]-pt[1],f.p[j+2]-pt[2]),k=imp*Math.exp(-d*d*9);f.v[j]+=dx*k;f.v[j+1]+=dy*k*.6;f.v[j+2]+=dz*k}}
 function klinge(f,dt,vor){const at=f.at,p=f.p,g=GRIFF*3,s=SPITZE*3;
  if(at.art==='stoss'){for(const b of um(f)){if(b.team===f.team||b.zust!=='kampf'||at.schon.includes(b.i))continue;const c=BRUST*3,h=SMITTE*3,d=hyp(p[h]-b.p[c],p[h+2]-b.p[c+2]);if(d<.42){at.schon.push(b.i);b.wank=Math.max(b.wank,lerp(.45,.8,f.sk));b.at=null;b.block=null;stossen(b,[b.p[c],b.p[c+1],b.p[c+2]],at.A[0],.1,at.A[2],5.5);b.vx+=at.A[0]*2.4;b.vz+=at.A[2]*2.4;ev.push({k:'schild',x:p[h],y:p[h+1],z:p[h+2],s:1});if(rnd()<.12+.4*f.sk*(1-b.sk))sturz(b,f)}}return}
  for(const b of um(f)){if(b.team===f.team||b.zust==='tot'||b.zust==='gibauf'||at.schon.includes(b.i))continue;const wx=b.x-f.x,wz=b.z-f.z;if(wx*wx+wz*wz>7)continue;
   // Schild: Klinge zwischen Griff und Spitze durch die Schildfläche?
   let sch=schildTreffer(b,p[g],p[g+1],p[g+2],p[s],p[s+1],p[s+2])||schildTreffer(b,vor[3],vor[4],vor[5],p[s],p[s+1],p[s+2]);
   if(sch){const V=hyp(p[s]-vor[3],p[s+1]-vor[4],p[s+2]-vor[5])/dt,E=.5*f.w.m*V*V*.6*at.wucht;ev.push({k:'schild',x:sch[0],y:sch[1],z:sch[2],s:cl(E/60,.2,1.6)});const dr=E*(1-.55*b.sk);stossen(b,sch,at.A[0],0,at.A[2],cl(dr/22,.3,4.5));b.vx+=at.A[0]*cl(dr/55,0,1.8);b.vz+=at.A[2]*cl(dr/55,0,1.8);if(dr>75)b.wank=Math.max(b.wank,.25);prall(f,b,.9);return}
   if(b.parade&&b.waffeda){const d=segseg(0,p[g],p[g+1],p[g+2],p[s],p[s+1],p[s+2],b.p,GRIFF,SPITZE);if(d<.13){const x=p[g]+(p[s]-p[g])*sS,y=p[g+1]+(p[s+1]-p[g+1])*sS,z=p[g+2]+(p[s+2]-p[g+2])*sS;ev.push({k:'funke',x,y,z,s:1});prall(f,b,1);return}}
   let best=null,bd=9;for(const c of KAPSEL){if(c[0]==='kopf'&&b.kopfab)continue;const d=segseg(0,p[g]+(p[s]-p[g])*.12,p[g+1]+(p[s+1]-p[g+1])*.12,p[g+2]+(p[s+2]-p[g+2])*.12,p[s],p[s+1],p[s+2],b.p,c[1],c[2])-c[3]*b.gr;if(d<.012&&d-(c[0]==='rumpf'?0:.03)<bd){bd=d-(c[0]==='rumpf'?0:.03);best=[c,sS,sT]}}
   if(best){const u=.12+.88*best[1],q=[0,1,2].map(k=>p[g+k]+(p[s+k]-p[g+k])*u),a=[0,1,2].map(k=>vor[k]+(vor[3+k]-vor[k])*u),V=[0,1,2].map(k=>(q[k]-a[k])/dt);treffer(f,b,best[0],q,V,u);at.schon.push(b.i);if(at.wucht<.34||f.zust!=='kampf')return}}}
 function prall(f,b,k){const at=f.at;if(!at)return;for(let i=0;i<3;i++){const j=SPITZE*3+i,h=HR*3+i;f.v[j]*=-.35;f.v[h]*=-.2}at.ph=2;at.t=0;at.D[2]*=1.25+.5*(1-f.sk);at.th0=at.th;at.q0=at.q;f.offen=.35+.3*(1-f.sk);f.combo=0;if(b.sk>.25){b.konter=f.i;b.cd=Math.min(b.cd,lerp(.35,.0,b.sk));b.block&&(b.block.t2=Math.min(b.block.t2,.05))}}
 function treffer(f,b,c,pt,V,u){const at=f.at,w=f.w,teil=c[0],v=hyp(V[0],V[1],V[2])||.1,dx=V[0]/v,dy=V[1]/v,dz=V[2]/v,stich=at.art==='stich';
  const E=.5*w.m*Math.min(v,19)**2*R.wucht*at.wucht,s=SCHUTZ[teil],stoff=s==='nackt'?'nichts':b.ruest[s],P=RUESTUNG[stoff]*R.panzer*(1-.55*f.sk*rnd());// Könner treffen die Lücke
  const scharf=stich?w.stich:w.schnitt,rein=Math.max(0,E*scharf-P*(stich?.8:1)),dumpf=E*w.stumpf*(P>0?.75:1);let dmg=(rein*.36+dumpf*.34)*FAKT[teil]*(1-.72*cl(b.sk,0,1.15));// Könner drehen sich aus dem Schlag
  const vonHinten=Math.cos(wdiff(Math.atan2(f.x-b.x,f.z-b.z),b.yaw))<-.2;if(vonHinten)dmg*=1.25;if(b.zust==='boden')dmg*=1.6;
  dmg=Math.min(dmg,130);b.hp-=dmg;b.treffer++;f.schaden=(f.schaden||0)+dmg;b.blut+=rein>0?dmg*.05*R.blut:0;b.letzter=f.i;at.wucht*=dmg>45?.6:.4;
  const imp=cl(Math.sqrt(E)*.42,.5,6);stossen(b,pt,dx,dy,dz,imp);b.vx+=dx*imp*.22;b.vz+=dz*imp*.22;
  ev.push({k:rein>3?'blut':'dumpf',f:b.i,a:f.i,teil,c1:c[1],x:pt[0],y:pt[1],z:pt[2],dx,dy,dz,s:cl(dmg/45,.15,2),E:Math.round(E),P:Math.round(P),d:Math.round(dmg)});
  const steck=lerp(16,34,b.s);if(dmg>steck*.45){b.at=null;b.block=null;b.parade=null;b.wank=Math.max(b.wank,cl(dmg/60,.18,.75)*(1.15-.85*b.s))}
  if(teil==='armR'&&dmg>20){b.arm-=dmg/60;if(b.arm<=0&&b.waffeda){b.waffeda=0;b.mut-=.35}}if(teil[0]==='b'){b.bein=Math.max(.35,b.bein-dmg/90)}
  if(b.hp<=0){if((teil==='hals'||teil==='kopf')&&w.schnitt>.9&&!stich&&E*w.schnitt>70&&rnd()<.55){b.kopfab=1;ev.push({k:'kopf',f:b.i,x:pt[0],y:pt[1],z:pt[2],dx,dy,dz,s:2})}tod(b,f)}
  else if(b.zust!=='boden'&&(dmg>steck*1.5||dumpf>34&&rnd()<.6*(1-b.s)+.1||teil[0]==='b'&&dmg>steck&&rnd()<.6))sturz(b,f)}
 function sturz(b){if(b.zust!=='kampf')return;b.zust='boden';b.zt=0;b.liegt=lerp(1.1,.45,b.sk)+rnd()*.4;b.at=null;b.block=null;b.parade=null;ev.push({k:'sturz',x:b.x,y:0,z:b.z,s:1})}
 function tod(b,f){b.zust='tot';b.tot=1;b.m=0;b.zt=0;b.at=null;b.waffeda=0;b.schildda=0;if(f)f.kills++;ev.push({k:'tod',f:b.i,x:b.x,y:.6,z:b.z,s:1});
  for(const q of um(b))if(q.team===b.team&&q.zust!=='tot'){const d=hyp(q.x-b.x,q.z-b.z);if(d<6)q.mut-=.105*(f?1.1-q.s+.4*f.s:.5)}else if(f&&q===f)q.mut+=.1}

 // ── Kopf: sehen, entscheiden, laufen ──
 const aktiv=f=>f.zust==='kampf'||f.zust==='boden'||f.zust==='auf';
 function angriff(f,b,d){const s=f.sk,w=f.w;let art=w.arten[Math.floor(rnd()*w.arten.length)];
  if(b.zust==='boden')art=w.stich>.5?'stich':'ueber';else if(f.schildda&&d<.95&&rnd()<.22+.1*s)art='stoss';else if(b.schildda&&b.block&&rnd()<.4*s)art='ueber';
  // Zielstelle: Könner suchen die Lücke, Anfänger hauen irgendwohin
  let teil=KOPF,y,r=rnd();if(b.zust==='boden')teil=rnd()<.5?KOPF:BRUST;else{const luecke=['kopf','rumpf','bein'].sort((x,z)=>RUESTUNG[b.ruest[x]]-RUESTUNG[b.ruest[z]])[0];if(r<.30+.25*s&&s>.45)teil=luecke==='kopf'?KOPF:luecke==='bein'?KL:BRUST;else if(r<.6)teil=BRUST;else if(r<.8)teil=KOPF;else if(r<.92)teil=BECKEN;else teil=KL;if(s>.7&&rnd()<.3)teil=-1}
  const J=(teil<0?KOPF:teil)*3,e=lerp(.26,.02,cl(s,0,1)),br=BRUST*3;let tx=b.p[J]+rr(-e,e)+b.vx*.12*s,ty=b.p[J+1]-(teil<0?.17:0)+rr(-e,e),tz=b.p[J+2]+rr(-e,e)+b.vz*.12*s;
  let ax=tx-f.x,ay=ty-(f.p[br+1]-.08),az=tz-f.z,l=hyp(ax,az)||1;ay=cl(ay/l,-1.15,.55);ax/=l;az/=l;const q=hyp(1,ay),A=[ax/q,ay/q,az/q],rx=-az,rz=ax,U0=[-ay*ax/q,1/q,-ay*az/q];
  const phi=art==='hieb'?rr(.15,.75):art==='rueck'?Math.PI-rr(.05,.6):art==='ueber'?rr(1.25,1.6):0,U=[rx*Math.cos(phi)+U0[0]*Math.sin(phi),U0[1]*Math.sin(phi),rz*Math.cos(phi)+U0[2]*Math.sin(phi)];
  const z=1/R.tempo,tr=w.traeg,eile=f.konter===b.i?.7:1,D=[lerp(.52,.15,cl(s,0,1))*tr*z*eile*(art==='ueber'?1.15:1),lerp(.26,.135,cl(s,0,1.2))*Math.sqrt(tr)*z*(art==='stich'?.8:1)/(.6+.4*f.bein),lerp(.52,.13,cl(s,0,1))*tr*z];
  f.at={art,A,U,ph:0,t:0,D,b:0,th:0,q:0,lag:0,ziel:b.i,wucht:lerp(.8,1.15,s),schon:[],kraft:art==='rueck'?-1:1,b0:0};f.konter=-1;f.block=null;f.geste=0;
  for(const c of um(f))if(c.team!==f.team&&c.zust==='kampf'&&(c===b||hyp(c.x-f.x,c.z-f.z)<1.7))c.droh.push({a:f,t:lerp(.40,.055,cl(c.sk,0,1))*rr(.8,1.25),y:ty})}
 function schlagen(f,dt,vor){const at=f.at;at.t+=dt;const u=at.t/at.D[at.ph];
  if(at.ph===0){at.b=sanft(u);at.th=lerp(.4,1.95,sanft(u));at.q=0;at.lag=.45*sanft(u);if(u>=1){at.ph=1;at.t=0;ev.push({k:'schwung',x:f.x,y:1.2,z:f.z,s:f.w.traeg})}}
  else if(at.ph===1){const e=u*u*(1.8-.8*u);at.b=1;at.th=lerp(1.95,-1.25,Math.min(1,e));at.q=Math.min(1,u*(2-u));at.lag=lerp(.55,-.35,Math.min(1,u));if(at.th<1.35||at.art==='stich'||at.art==='stoss')klinge(f,dt,vor);if(f.at&&f.at.ph===1&&u>=1.05){at.ph=2;at.t=0;at.th0=at.th;at.q0=1}}
  else{at.b=1-sanft(u);at.th=at.th0-.25*Math.min(1,u*2);at.q=lerp(at.q0,.2,sanft(u));if(u>=1){f.at=null;const k=rnd()<.25+.65*f.sk&&f.combo<1+5*f.sk;f.combo=k?f.combo+1:0;f.cd=k?rr(0,.08):lerp(1.15,.10,cl(f.sk,0,1))*rr(.6,1.4)/R.tempo}}}
 function denken(f,dt){
  f.zt+=dt;f.ruhe+=dt*(1+(f.wank>0?1:0));f.cd-=dt;f.kt-=dt;if(f.geste>0)f.geste-=dt;if(f.offen>0)f.offen-=dt;
  if(f.zust==='tot')return;
  if(f.blut>0){f.hp-=f.blut*dt;f.blut*=1-.05*dt;if(rnd()<f.blut*dt*1.6)ev.push({k:'tropf',x:f.p[0]+rr(-.1,.1),y:f.p[1],z:f.p[2]+rr(-.1,.1),s:1});if(f.hp<=0&&f.zust!=='gibauf'){tod(f,gross?F.find(q=>q.i===f.letzter):F[f.letzter]);return}}
  if(f.zust==='boden'){f.x=f.p[0];f.z=f.p[2];f.vx=f.vz=0;f.m=.0;if(f.zt>f.liegt){f.zust='auf';f.zt=0;f.aufD=lerp(1.0,.5,f.sk);f.fuss.forEach((q,k)=>{const j=(k?FR:FL)*3;q.x=q.bx=f.p[j];q.z=q.bz=f.p[j+2];q.y=0;q.t=1})}return}
  if(f.zust==='auf'){f.m=sanft(f.zt/f.aufD)*.96+.04;fuesse(f,dt);if(f.zt>=f.aufD){f.zust='kampf';f.m=1}return}
  if(f.zust==='gibauf'||f.zust==='jubel'){f.vx*=.8;f.vz*=.8;fuesse(f,dt);f.m=1;return}
  f.wank=Math.max(0,f.wank-dt);f.m=f.wank>0?lerp(1,.42,Math.min(1,f.wank*2.5)):Math.min(1,f.m+dt*5);
  const s=f.sk;// Ziel
  let b=null,best=1e9,nah=0,mx=0,mz=0;const NB=um(f);for(const q of NB){if(q.team===f.team||!aktiv(q))continue;const d=hyp(q.x-f.x,q.z-f.z),w=Math.abs(wdiff(Math.atan2(q.x-f.x,q.z-f.z),f.yaw));let n=d+w*lerp(.45,.18,s)-(q.wank>0||q.offen>0?.5*s:0)-(q.i===f.ziel?.35:0)+(q.zust==='boden'?.4-.6*s:0)-(f.konter===q.i?1:0)-(q.at&&q.at.ph===0&&q.at.ziel===f.i?.3*s:0);if(n<best){best=n;b=q}if(d<2.1){nah++;mx+=(f.x-q.x)/(d*d+.1);mz+=(f.z-q.z)/(d*d+.1)}}
  if(!b&&gross&&f.fern&&aktiv(f.fern))b=f.fern;
  if(!b){f.vx*=.8;f.vz*=.8;f.block=null;f.at=null;fuesse(f,dt);return}
  f.ziel=b.i;const dx=b.x-f.x,dz=b.z-f.z,d=hyp(dx,dz)||.01,wz=Math.atan2(dx,dz);f.blick=wz;
  // Angst: aufgeben, wenn der Mut weg ist
  if(f.mut<=.02&&!f.at&&nah>0&&rnd()<dt*1.6){f.zust='gibauf';f.zt=0;f.waffeda=0;f.schildda=0;f.block=null;ev.push({k:'gibauf',f:f.i,x:f.x,y:1,z:f.z,s:1});for(const q of NB)if(q.team===f.team&&aktiv(q))q.mut-=.03;return}
  // Drohende Schläge erkennen (Reaktionszeit nach Können)
  for(let i=f.droh.length;i--;){const o=f.droh[i];o.t-=dt*R.tempo;if(o.t>0)continue;f.droh.splice(i,1);const a=o.a;if(!a.at||a.at.ph===2||f.wank>0)continue;const aw=Math.atan2(a.x-f.x,a.z-f.z),hin=Math.abs(wdiff(aw,f.yaw)),sieht=hin<1.3?1:lerp(.05,.92,cl(s,0,1));
   if(f.at){if(f.at.ph===1||s<.35||f.at.t>f.at.D[0]*.7)continue}
   if(rnd()>lerp(.42,.985,cl(s,0,1))*sieht)continue;
   if(f.at)f.at=null;const daue=lerp(.5,.3,s);
   if(hin>1.9&&s>.3||!f.schildda&&rnd()<.35+.2*s){f.aus=.22;const se=rnd()<.5?1:-1,k=lerp(2.2,4.6,s);f.vx+=(-Math.sin(aw)*.7+Math.cos(aw)*se*.7)*k;f.vz+=(-Math.cos(aw)*.7-Math.sin(aw)*se*.7)*k;f.duck=.10;f.yawZiel=aw;continue}
   const fe=lerp(.16,.0,cl(s,0,1));if(f.schildda)f.block={yaw:aw+rr(-fe,fe)*1.5,y:o.y+rr(-fe,fe),t:0,t2:daue};else f.parade={yaw:aw+rr(-fe,fe),y:o.y+rr(-fe,fe),t:0,t2:daue}}
  if(f.block){f.block.t+=dt;f.block.t2-=dt;if(f.block.t2<=0)f.block=null}if(f.parade){f.parade.t+=dt;f.parade.t2-=dt;if(f.parade.t2<=0)f.parade=null}
  f.duck=Math.max(0,f.duck-dt*.35);if(f.aus>0)f.aus-=dt;
  // Drehen
  const zy=f.block?f.block.yaw:f.at?Math.atan2(f.at.A[0],f.at.A[2]):wz,dr=lerp(4.5,15,cl(s,0,1))*(f.at&&f.at.ph===1?.5:1)*(f.wank>0?.2:1);f.yaw+=cl(wdiff(zy,f.yaw),-dr*dt,dr*dt);
  // Wer darf ran? Die Meute greift nur zu wenigen zugleich an, der Rest umkreist
  const reich=f.w.len*.86+.62;let dran=true,rang=0;for(const q of NB)if(q!==f&&q.team===f.team&&q.zust==='kampf'&&q.ziel===b.i){const e=hyp(q.x-b.x,q.z-b.z);if(q.at||e+(q.i<f.i?-.05:.05)<d)rang++}
  const darf=Math.max(1,Math.round(R.meute*(f.s<.5?cl(.45+f.mut,.4,1.25):1.3)));dran=rang<darf||f.at;
  let wx=0,wzz=0,vmax=lerp(1.9,3.5,cl(s,0,1))*f.bein*R.tempo;const nx=dx/d,nz=dz/d;let soll=dran?reich*.95:2.35+rang*.13+(f.mut<.25?.7:0);
  if(dran&&f.cd>.25&&!f.at)soll=reich+lerp(.35,.15,s);
  if(f.at){soll=f.at.art==='stoss'?.55:f.at.art==='stich'?reich*.88:reich*.84;vmax*=f.at.ph===1?1.25:.8}
  const e=d-soll;wx+=nx*cl(e*3.2,-1,1);wzz+=nz*cl(e*3.2,-1,1);
  if(!f.at&&Math.abs(e)<.7){if(f.kt<0){f.kt=rr(1,3.4);f.kreis*=rnd()<.6?-1:1}const k=(dran?.28:.42)*f.kreis;wx+=-nz*k;wzz+=nx*k}
  if(nah>=2&&!f.at){const k=lerp(.05,.5,s);wx+=mx*k;wzz+=mz*k}// nicht einkreisen lassen
  for(const q of NB)if(q!==f&&aktiv(q)){const ax=f.x-q.x,az=f.z-q.z,a=hyp(ax,az)||.01,ab=q.team===f.team?(gross?1.45:1.0):1.02;if(a<ab){const k=(ab-a)/ab*(q.team===f.team?(gross?2.6:1.6):2.4);wx+=ax/a*k;wzz+=az/a*k}}
  const ra=hyp(f.x,f.z);if(!gross&&ra>radius-.7){const k=(ra-radius+.7)*2.2;wx-=f.x/ra*k;wzz-=f.z/ra*k}
  const wl=hyp(wx,wzz);if(wl>1){wx/=wl;wzz/=wl}const acc=f.wank>0?1.5:f.aus>0?2:11;f.vx+=(wx*vmax-f.vx)*Math.min(1,acc*dt);f.vz+=(wzz*vmax-f.vz)*Math.min(1,acc*dt);
  fuesse(f,dt);
  // Angreifen
  const ang=Math.abs(wdiff(wz,f.yaw));if(!f.at&&f.cd<=0&&dran&&f.wank<=0&&f.waffeda&&!(f.aus>0)&&(!f.block||s>.8&&f.block.t>.16)&&ang<.6&&d<reich+lerp(.14,.36,s)&&(f.konter===b.i||rnd()<dt*lerp(3.2,26,s)))angriff(f,b,d);
  // Drohgebärde
  f.gt-=dt;if(f.gt<0){f.gt=rr(4,11);if(!f.at&&d>2&&f.mut>.35)f.geste=1.5}}
 function fuesse(f,dt){f.x+=f.vx*dt;f.z+=f.vz*dt;if(gross){f.x=cl(f.x,-gross.hx,gross.hx);if(!f.frei)f.z=cl(f.z,gross.z0,gross.z1);else f.z=cl(f.z,-gross.hz,gross.hz)}const r=hyp(f.x,f.z);if(!gross&&r>radius){f.x*=radius/r;f.z*=radius/r}
  const v=hyp(f.vx,f.vz);for(let k=0;k<2;k++){const q=f.fuss[k],o=f.fuss[1-k],z=fussziel(f,k);
   if(q.t<1){q.t+=dt/cl(.27-.035*v,.13,.27);const u=sanft(q.t);q.bx=lerp(q.bx,z[0],.25);q.bz=lerp(q.bz,z[1],.25);q.x=lerp(q.ax,q.bx,u);q.z=lerp(q.az,q.bz,u);q.y=Math.sin(Math.PI*Math.min(1,q.t))*(.06+.035*v);if(q.t>=1){q.y=0;if(v>1.2&&rnd()<.35)ev.push({k:'staub',x:q.x,y:.03,z:q.z,s:v/3})}}
   else{const e=hyp(z[0]-q.x,z[1]-q.z),eo=hyp(o.bx-o.x,o.bz-o.z);if(e>.12+.03*v&&(o.t>=1||o.t>.78&&v>2.2||e>.55)){const zo=fussziel(f,1-k),eo2=hyp(zo[0]-o.x,zo[1]-o.z);if(o.t<1||e>=eo2){q.ax=q.x;q.az=q.z;q.bx=z[0];q.bz=z[1];q.t=0}}}}}
 // ── ein Rechenschritt = 1/60 s, Körper und Klingen doppelt so fein ──
 const vor=new Float32Array(6);
 K.schritt=function(){zeit+=1/60;takt++;if(gross){if(takt%30===1)lebend=F.filter(q=>q.zust!=='tot');for(let i=0;i<lebend.length;i++)if(!lebend[i].nb||(takt+i)%8===0)nachbarn(lebend[i])}const M=F.length,vw=takt&1;for(let i=0;i<M;i++)denken(F[vw?i:M-1-i],1/60);
  for(let n=0;n<2;n++)for(let i=0;i<M;i++){const f=F[(n^vw)?i:M-1-i];halb=n;const g=GRIFF*3,s=SPITZE*3;for(let k=0;k<3;k++){vor[k]=f.p[g+k];vor[3+k]=f.p[s+k]}koerper(f,1/120);if(f.at&&f.zust==='kampf')schlagen(f,1/120,vor)}
  if(gross)return;
  if(ende<0){const da=[0,0];for(const f of F)if(aktiv(f))da[f.team]++;if(!da[0]||!da[1]){ende=da[0]?0:da[1]?1:2;endeZeit=zeit}else if(zeit>120){ende=2;endeZeit=zeit}}
  else if(zeit>endeZeit+.7)for(const f of F)if(f.zust==='kampf'&&!f.at&&f.team===ende){f.zust='jubel';f.zt=0;f.block=null}};
 K.zaehl=function(){const d=[0,0];for(const f of F)if(aktiv(f))d[f.team]++;return d};
 // Schreibweise für den Grafikchip: 20 Punkte zu je 4 Zahlen, in der vierten stehen die Zustände
 K.schreib4=function(a,ids){let n=0;const z={kampf:0,boden:1,auf:2,gibauf:3,jubel:4,tot:5};for(const f of F){if(f.still>90&&f.fertig>2)continue;if(f.still>90)f.fertig=(f.fertig||0)+1;const o=n*N*4,p=f.p;ids[n++]=f.i;for(let i=0;i<N;i++){a[o+i*4]=p[i*3];a[o+i*4+1]=p[i*3+1];a[o+i*4+2]=p[i*3+2]}
  a[o+3]=z[f.zust];a[o+7]=Math.max(0,f.hp/f.hp0);a[o+11]=f.at?f.at.ph+1:0;a[o+15]=f.kopfab;a[o+19]=f.mut;a[o+23]=f.yaw;a[o+27]=f.waffeda;a[o+31]=f.schildda?1:0}return n};
 K.laenge=F.length*STRIDE;
 K.schreib=function(a){let o=0;const z={kampf:0,boden:1,auf:2,gibauf:3,jubel:4,tot:5};for(const f of F){a.set(f.p,o);o+=N*3;a[o++]=z[f.zust];a[o++]=Math.max(0,f.hp/f.hp0);a[o++]=f.at?f.at.ph+1:f.block||f.parade?-1:0;a[o++]=f.kopfab;a[o++]=f.mut;a[o++]=f.yaw;a[o++]=f.waffeda;a[o++]=f.schildda?1:0}return a};
 return K}

// ── Aufstellung für die Probe ──
const ANF=[['gladius','scutum'],['axt','rund'],['speer','rund'],['keule','rund'],['gladius','rund'],['axt',null],['speer','scutum'],['keule',null]];
const RU=s=>s>=8?{kopf:'platte',rumpf:'platte',arm:'leder',bein:'leder'}:s>=4?{kopf:'platte',rumpf:'leder',arm:'nichts',bein:'leder'}:{kopf:s>1?'leder':'nichts',rumpf:'leder',arm:'nichts',bein:'nichts'};
function aufstellen(o){const L=[],q=(n,team,stufe,waffe,schild,ruest)=>{for(let i=0;i<n;i++){const t=team?1:-1,r=o.radius||6.6,reihe=Math.ceil(n/2),k=n===1?0:(i%reihe-(reihe-1)/2)*1.15,re=n>3?Math.floor(i/reihe):0,a=ANF[(i*3+(o.seed||1)+team*5)%ANF.length],H=((i*7919+(o.seed||1)*31+team*13)%100)/100;
  L.push({team,stufe,waffe:waffe||a[0],schild:waffe?schild:a[1],ruest,gr:.95+.12*H,x:t*(1.9+re*1.1+(n===1?0:.6)),z:k+(re?.5:0),yaw:-t*Math.PI/2})}};
 q(o.blau.n,0,o.blau.stufe,o.blau.waffe,o.blau.schild,RU(o.blau.stufe));q(o.rot.n,1,o.rot.stufe,o.rot.waffe,o.rot.schild,RU(o.rot.stufe));return L}
// Massenschlacht: n Mann je Seite in Abschnitten von höchstens 125 je Seite. Jeder Abschnitt rechnet für sich, auf welchem Kern auch immer.
function schlacht(n,saat){const A=Math.max(1,Math.ceil(n/125)),je=n/A,br=Math.max(8,Math.min(18,Math.sqrt(je)*1.7)),hz=A*br/2,L=[],leute=[];let id=0;let s=(saat*7919+13)>>>0;const rnd=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
 for(let k=0;k<A;k++){const z0=-hz+k*br,l=[];for(let t=0;t<2;t++){const m=Math.floor((k+1)*n/A)-Math.floor(k*n/A),re=Math.max(1,Math.floor(br/1.45));for(let i=0;i<m;i++){const w=rnd(),st=w<.72?1+Math.floor(rnd()*4):w<.95?5+Math.floor(rnd()*3):9+Math.floor(rnd()*2),a=ANF[Math.floor(rnd()*8)],zw=rnd()<.08,wf=zw?(rnd()<.5?'hammer':'grossschwert'):a[0];
   const d={id:id++,team:t,stufe:st,waffe:wf,schild:zw?null:a[1],ruest:RU(st),gr:.94+rnd()*.13,x:(t?1:-1)*(2.4+Math.floor(i/re)*1.5+rnd()*.3),z:z0+(i%re+.5+rnd()*.3)*br/re,yaw:t?-Math.PI/2:Math.PI/2};l.push(d);leute.push(d)}}L.push({z0,z1:z0+br,leute:l})}
 let tief=0;for(const d of leute)tief=Math.max(tief,Math.abs(d.x));return{L,leute,hz:hz+1,hx:tief+4}}
function ergebnis(o){const K=Kampf(Object.assign({leute:aufstellen(o)},o));let n=0;while(K.ende<0&&n++<60*121){K.schritt();K.ev.length=0}return{sieger:K.ende,zeit:K.zeit,tot:K.F.reduce((a,f)=>(a[f.team]+=f.tot,a),[0,0]),rest:K.F.filter(f=>f.team===0).reduce((a,f)=>a+Math.max(0,f.hp/f.hp0),0)/o.blau.n}}
const API={Kampf,aufstellen,schlacht,ergebnis,SCHRAUBEN,WAFFEN,SCHILDE,N,EXTRA,STRIDE};G.SIM3D=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
if(typeof importScripts==='function'){let K=null,AB={};onmessage=function(e){const d=e.data;
 if(d.t==='neu'){K=Kampf(Object.assign({leute:aufstellen(d.o)},d.o));postMessage({t:'da',leute:aufstellen(d.o),id:d.id})}
 else if(d.t==='takt'&&K){const t0=performance.now();for(let i=0;i<d.n;i++)K.schritt();const a=d.a&&d.a.length===K.laenge?d.a:new Float32Array(K.laenge);K.schreib(a);const ev=K.ev.splice(0);postMessage({t:'bild',a,ev,zeit:K.zeit,ende:K.ende,ms:performance.now()-t0,n:d.n,id:d.id},[a.buffer])}
 else if(d.t==='reihe'){const r=[];for(const s of d.saaten)r.push(ergebnis(Object.assign({},d.o,{seed:s})));postMessage({t:'reihe',r,id:d.id})}
 else if(d.t==='ab'){AB={};for(const x of d.L)AB[x.k]=Kampf({leute:x.leute,gross:x.g,schrauben:d.r,seed:d.seed+x.k*101});postMessage({t:'abda',id:d.id})}
 else if(d.t==='abtakt'){const t0=performance.now(),R=[];let m=0;for(const k in AB)m+=AB[k].F.length;const a=new Float32Array(m*N*4),ids=new Uint16Array(m);let o=0,ev=[];for(const k in AB){const q=AB[k];for(let i=0;i<d.n;i++)q.schritt();o+=q.schreib4(a.subarray(o*N*4),ids.subarray(o));const e=q.ev.splice(0);for(const x of e)if(ev.length<160&&x.k!=='schwung')ev.push(x);R.push([+k,...q.zaehl()])}postMessage({t:'abbild',a,ids,m:o,ev,R,ms:(performance.now()-t0)/d.n,w:d.w,id:d.id},[a.buffer,ids.buffer])}
 else if(d.t==='abraus'){const L=AB[d.k].raus();postMessage({t:'abweg',L,nach:d.nach,id:d.id})}
 else if(d.t==='abrein')AB[d.k].rein(d.L);
 else if(d.t==='abjubel')for(const k in AB)AB[k].jubel(d.team);
 else if(d.t==='schrauben'&&K)Object.assign(K.R,d.r)}}
})(typeof self!=='undefined'?self:globalThis);
