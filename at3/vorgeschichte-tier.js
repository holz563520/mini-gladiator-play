'use strict';
// WAS DIE DATEI TUT: Tiere der Vorgeschichte als Gliederpuppen (INTRO_FAHRPLAN.md, VB5-5, VB5-6), window.VGTIER: Wolf (hund.js), Bär (baer.js, baer-koepfe.js), Tiger (katze.js, katze-koepfe.js, VB5-7) und Auerochse (stier.js, stier-koepfe.js), rundum zu sehen, mit freier Kamera.
// So entsteht der Körper: Die Zeichner von 1.0 malen das Tier EINMAL von der Seite, getrennt nach Rute, Rumpf, Hals, Kopf, Kiefer und nahen Beinen (die Malbefehle werden dafür nur umgeleitet, an 1.0 ändert sich nichts).
// Jede Spalte des Rumpfs und jede Zeile eines Beins bekommt eine Tiefe wie ein Baumstamm. Nichts wird neu gemalt: jeder Punkt hat die Farbe des Originals. Beim Rind kommt das Gesicht aus der Vorderansicht,
// die Hörner sind dieselbe räumliche Kurve, aus der 1.0 beide Ansichten zeichnet.
// · wolf(o), rind(o), baer(o) → W mit W.stelle(p), W.malen(P,o), W.schatten(f,L) wie VGPUPPE.puppe; W.ruhe() = Haltung im Stand. p: x,z Mitte des Rumpfs, y Höhe über dem Stand, dreh, nei (+ Nase nach unten), rol, bn/bd Brust gegen Becken,
//   hn/hd/hr Hals, kn/kd/kr Kopf, ki Maul 0…1, tn/td Rute, je Fuß i (0 vorn −x, 1 vorn +x, 2 hinten −x, 3 hinten +x) fx,fy,fz Ort in der Welt, fn Neigung, fd Drehung.
// · lauf(W,{…}) = Schritt, Trab, Galopp auf einer beliebigen Bahn: jeder Fuß steht fest am Boden, bis er abhebt. spur(W,[[t,{…}],…]) = Bewegung aus Schlüsselbildern.
(()=>{
const VG=window.VG,{cl,sm,mix,hsh,mk,rgb,bahn,TAU}=VG,U=window.VGPUPPE,{mal,lage,pkt,ri,norm,minus,plus,skal,achsen,von,knick,maler}=U,PI=Math.PI;
const pack=(r,g,b)=>(255<<24|b<<16|g<<8|r)>>>0,hex=h=>pack(...rgb(h));
const KN=['becken','brust','hals','kopf','kiefer','vlo','vlm','vlf','vro','vrm','vrf','hlo','hlm','hlf','hro','hrm','hrf','rute','rute2'],NR=Object.fromEntries(KN.map((k,i)=>[k,i]));
// ---------- Ebenen eines 1.0-Bilds trennen ----------
// n Ebenen, wohin(art,wert) entscheidet bei jedem Malbefehl die Ebene (−1 = weglassen). Zustand und Pfade gehen an alle, gemalt wird nur auf eine
const MALT=new Set(['fill','fillRect','stroke']);
function ebenen(n,w,h,merk){const G=[];for(let i=0;i<n;i++)G.push(mk(w,h,{willReadFrequently:true}).getContext('2d',{willReadFrequently:true}));const Z={tiefe:0,zahl:0,farbe:'',ebene:0};
 const c=new Proxy({},{get(_,k){const v=G[0][k];if(typeof v!=='function')return v;if(MALT.has(k))return (...a)=>{merk(k,Z);if(Z.ebene>=0)G[Z.ebene][k](...a);};return (...a)=>{if(k==='save'){Z.tiefe++;merk('save',Z);}else if(k==='restore'){Z.tiefe--;merk('restore',Z);}let r;for(const g of G)r=g[k](...a);return r;};},set(_,k,v){if(k==='fillStyle'){Z.farbe=v;merk('farbe',Z);}for(const g of G)g[k]=v;return true;}});
 return {c,G,Z,bild:i=>({w,h,d:new Uint32Array(G[i].getImageData(0,0,w,h).data.buffer)})};}
// ---------- Bild → Punkte mit Tiefe ----------
// B Bild, s Punkte je Einheit, ox/oy Lage des Nullpunkts. art 'spalte' (Rumpf, Hals, Kopf: rund um die Längsachse) oder 'zeile' (Beine). hd(x,y,halb) halbe Dicke, mitte(x,y) Versatz zur Seite, pw Rundung (2 rund, mehr = kastiger),
// kappe [hinten, vorn] Rundung der Enden. dazu(x,y,z,nx,ny,nz,Farbe): x nach vorn, y nach unten, z zur Seite, nur die Seite z ≥ Mitte, gespiegelt wird draußen
function tiefe(B,s,ox,oy,o,dazu){const {w,h,d}=B,zf=new Float32Array(w*h).fill(-1),pw=o.pw||2,quer=o.art==='zeile',N1=quer?h:w,N2=quer?w:h,at=quer?(a,b)=>a*w+b:(a,b)=>b*w+a;let a0=1e9,a1=-1;
 for(let a=0;a<N1;a++)for(let b=0;b<N2;b++)if((d[at(a,b)]>>>24)>100){a0=Math.min(a0,a);a1=Math.max(a1,a);break;}
 for(let a=a0;a<=a1;a++){let b=0;while(b<N2){while(b<N2&&(d[at(a,b)]>>>24)<=100)b++;if(b>=N2)break;const b0=b;let leer=0,b1=b;while(b<N2&&leer<(o.luecke||1)){if((d[at(a,b)]>>>24)>100){b1=b;leer=0;}else leer++;b++;}const m=(b0+b1+1)/2,ha=(b1+1-b0)/2;
   const X=quer?(m-ox)/s:(a+.5-ox)/s,Y=quer?(a+.5-oy)/s:(m-oy)/s;let D=o.hd(X,Y,ha/s);if(o.kappe){const r0=o.kappe[0]*s,r1=o.kappe[1]*s,e0=a-a0+.5,e1=a1-a+.5;if(e0<r0)D*=Math.sqrt(Math.max(0,1-(1-e0/r0)**2));if(e1<r1)D*=Math.sqrt(Math.max(0,1-(1-e1/r1)**2));}
   for(let q=b0;q<=b1;q++){const i=at(a,q);if((d[i]>>>24)<=100)continue;const u=Math.abs(q+.5-m)/ha;zf[i]=D*Math.pow(Math.max(0,1-Math.pow(u,pw)),1/pw);}}}
 const zv=(x,y)=>x<0||y<0||x>=w||y>=h?-1:zf[y*w+x],st=1/s*1.02;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const z=zf[y*w+x];if(z<0)continue;const l=zv(x-1,y),r=zv(x+1,y),u=zv(x,y-1),t=zv(x,y+1),q=v=>v<0?0:v;let nx=-(q(r)-q(l))*s/2,ny=-(q(t)-q(u))*s/2,nz=1;if(l<0&&r<0)nx=0;const nl=Math.hypot(nx,ny,nz);nx/=nl;ny/=nl;nz/=nl;
  const X=(x+.5-ox)/s,Y=(y+.5-oy)/s,c=d[y*w+x]|0xff000000,mz=o.mitte?o.mitte(X,Y):0,tief=Math.min(q(l),q(r),q(u),q(t)),n=Math.min(40,Math.max(1,Math.ceil((z-tief)/st)));for(let k=0;k<(tief>0?n:n+1);k++)dazu(X,Y,mz,z-(z-tief)*k/n,nx,ny,nz,c,x,y);}}
// ---------- Tier aus Punkten und Gelenken ----------
// J: Gelenke in Einheiten der Vorlage [x vorn, y unten(−oben), z seitlich]; K Maßstab; xm Mitte
function tier({J,K,xm,punkte,o,art}){const f=(x,y,z)=>[z*K,-y*K,(x-xm)*K],Q={};for(const n in J)Q[n]=f(...J[n]);
 const G=new Map(),SCHON=new Set();let n=0;punkte((a,b,w,x,y,z,nx,ny,nz,c)=>{const [X,Y,Z]=f(x,y,z),r=1.5/(o.dicht||1),dk=(((Math.round(X*r)+300)*640+Math.round(Z*r)+300)*640+Math.round(Y*r)+40)*4+(a>2&&a<5?1:a>4&&a<17?2:a>16?3:0);if(SCHON.has(dk))return;SCHON.add(dk);if(w<.02||a===b){w=0;b=a;}else if(w>.98){a=b;w=0;}const id=a*32+b;let e=G.get(id);if(!e)G.set(id,e={a,b,w:[],x:[],y:[],z:[],n:[],c:[]});e.w.push(w);e.x.push(X);e.y.push(Y);e.z.push(Z);e.n.push(nz,-ny,nx);e.c.push(c);n++;});
 const GR=[...G.values()].map(e=>({a:e.a,b:e.b,m:e.a!==e.b,k:e.x.length,w:Float32Array.from(e.w),x:Float32Array.from(e.x),y:Float32Array.from(e.y),z:Float32Array.from(e.z),n:Float32Array.from(e.n),c:Uint32Array.from(e.c)}));
 // Mischen: benachbarte Punkte liegen sonst hintereinander, beim Auslassen (Ferne) blieben Streifen
 // Reihenfolge: die Ferne malt nur jeden zweiten oder dritten Punkt. Sechs Töpfe nach dem Schachbrett im Raum, reihum gezogen: was übrig bleibt, deckt gleichmäßig, ohne Löcher und Streifen
 for(const e of GR){const N=e.k,T=[[],[],[],[],[],[]],p=[];for(let i=0;i<N;i++)T[(((Math.round(e.x[i]*1.5)+Math.round(e.y[i]*1.5)+Math.round(e.z[i]*1.5))%6)+6)%6].push(i);const L=Math.max(...T.map(t=>t.length));for(let i=0;i<L;i++)for(const t of T)p.push(t.length?t[i%t.length]:0);const n2=p.length;for(const k of ['w','x','y','z','c']){const a=e[k];e[k]=a.constructor.from(p,j=>a[j]);}const a=e.n;e.n=new Float32Array(n2*3);for(let i=0;i<n2;i++)for(let j=0;j<3;j++)e.n[i*3+j]=a[p[i]*3+j];e.k=n2;window.VGPUPPE.kernlisten(e);}
 const W={art,Q,K,gr:1,GR,n,M:[...KN,...Array(o.mehr||0)].map(()=>[1,0,0,0,1,0,0,0,1,0,0,0])/* o.mehr = zusätzliche Knochen hinter KN, die der Aufrufer selbst stellt (Esel) */,jetzt:{},NR,mitte:[0,Q.rumpf[1],0]},M=W.M,Z=W.jetzt;maler(W,GR,M,{klinge:-1,fett:1.42*Math.sqrt(o.dicht||1)*(o.dicht>1?1.08:1)});
 const BE=['vl','vr','hl','hr'],B0=BE.map((b,i)=>{const j=Q[b+'j'],k=Q[b+'k'],w=Q[b+'w'],p=Q[b+'p'],v=norm(minus(w,j)),q=minus(k,j),s=skal(q,v),pol=norm(minus(q,v.map(x=>x*s)));return {j,k,w,p,l1:Math.hypot(...minus(k,j)),l2:Math.hypot(...minus(w,k)),pol,a1:achsen(minus(j,k),[0,0,1]),a2:achsen(minus(k,w),[0,0,1]),wp:minus(w,p),n:5+i*3,vorn:i<2};});
 W.heim=B0.map(b=>b.p);W.bein=B0;
 const dr=(m,q,a,b,c)=>mal(m,mal(lage(a,b,c,q[0],q[1],q[2]),[1,0,0,0,1,0,0,0,1,-q[0],-q[1],-q[2]]));
 W.rumpf=p=>{const m=W.mitte;return mal(lage(p.dreh,p.nei,p.rol,p.x,p.y+m[1],p.z),[1,0,0,0,1,0,0,0,1,-m[0],-m[1],-m[2]]);};
 W.stelle=p=>{W.p=p;const wu=W.rumpf(p),be=dr(wu,W.mitte,-p.bd/2,-p.bn/2,0),br=dr(wu,W.mitte,p.bd/2,p.bn/2,0),ha=dr(br,Q.hals,p.hd,p.hn,p.hr),ko=dr(ha,Q.kopf,p.kd,p.kn,p.kr),ki=dr(ko,Q.kiefer,0,(o.kieferRuhe||0)*-1+p.ki*(o.kieferWeit||.63),0),r1=dr(be,Q.rute,p.td,-p.tn,0),r2=dr(r1,Q.rute2,p.td*.8,-p.tn*.6,0);
  M[0]=be;M[1]=br;M[2]=ha;M[3]=ko;M[4]=ki;M[17]=r1;M[18]=r2;
  B0.forEach((b,i)=>{const m=b.vorn?br:be,a=pkt(m,...b.j),fl=lage(p['fd'+i],p['fn'+i],0),wz=plus([p['fx'+i],p['fy'+i],p['fz'+i]],ri(fl,...b.wp)),q=knick(a,wz,b.l1,b.l2,ri(m,...b.pol)),vz=b.pol[2]>=0?1:-1,v=q.v.map(x=>x*vz);M[b.n]=von(b.a1,b.j,achsen(minus(a,q.g),v),a);M[b.n+1]=von(b.a2,b.k,achsen(minus(q.g,q.e),v),q.g);
   fl[9]=q.e[0]-(fl[0]*b.w[0]+fl[1]*b.w[1]+fl[2]*b.w[2]);fl[10]=q.e[1]-(fl[3]*b.w[0]+fl[4]*b.w[1]+fl[5]*b.w[2]);fl[11]=q.e[2]-(fl[6]*b.w[0]+fl[7]*b.w[1]+fl[8]*b.w[2]);M[b.n+2]=fl;Z['fu'+i]=pkt(fl,...b.p);});
  Z.becken=pkt(wu,...W.mitte);Z.brust=pkt(br,...Q.hals);Z.kopf=pkt(ko,...Q.kopf);Z.maul=pkt(ko,...Q.maul);if(Q.huef)Z.huef=pkt(be,...Q.huef);if(Q.nacken)Z.nacken=pkt(ko,...Q.nacken);Z.augeL=pkt(ko,-Q.auge[0],Q.auge[1],Q.auge[2]);Z.augeR=pkt(ko,...Q.auge);if(Q.hornR){Z.hornR=pkt(ko,...Q.hornR);Z.hornL=pkt(ko,-Q.hornR[0],Q.hornR[1],Q.hornR[2]);Z.stirn=pkt(ko,...Q.stirn);}return W;};
 // Ruhehaltung an einem Ort
 W.ruhe=(x=0,z=0,dreh=0)=>{const c=Math.cos(dreh),s=Math.sin(dreh),p={x,y:0,z,dreh,nei:0,rol:0,bn:0,bd:0,hn:0,hd:0,hr:0,kn:0,kd:0,kr:0,ki:0,tn:0,td:0};B0.forEach((b,i)=>{p['fx'+i]=x+b.p[0]*c+b.p[2]*s;p['fy'+i]=0;p['fz'+i]=z-b.p[0]*s+b.p[2]*c;p['fn'+i]=0;p['fd'+i]=dreh;});return p;};
 W.stelle(W.ruhe());return W;}
const GERADE=(z0,z1)=>v=>sm((v-z0)/(z1-z0));

// ---------- Wolf ----------
function wolf(o={}){const DOG=window.DOG,D=DOG.create('wolf',o.saat??5);D.appearance.scars=0;const d={dog:D,g:{},P:DOG.params(D),mode:'snap',clock:0,duration:.3,cyc:0,moveSpeed:0,a:0,wounds:[],gore:{},hit:0},t=1.05,S=o.fein||2,sz=d.P.sz,w=100*S,h=74*S,ox=36*S,oy=68*S,R=DOG.rig(d,t);
 // Ebenen: 0 Rute, 1 Rumpf, 2 Hals, 3 Kopf, 4 Kiefer, 5 Ohren, 6 Hinterbein, 7 Vorderbein
 let ohr=0;const E=ebenen(8,w,h,(k,Z)=>{if(k==='save'&&Z.tiefe===2)Z.zahl++;if(k==='save'&&Z.zahl===4&&Z.tiefe===3)ohr++;const i=Z.tiefe>=2,n=Z.zahl;Z.ebene=n<2||n===2&&i?-1:n===2?0:n===3?(i?1:2):n===4?(i?(Z.tiefe>=4?4:Z.tiefe===3&&ohr===1?5:3):6):n===5?(i?6:7):7;});
 DOG.draw(E.c,d,ox,oy,S/sz,1,{noShadow:true,pool:false,time:t,key:null});
 const HS=1.22,ca=Math.cos(R.ha),sa=Math.sin(R.ha),hp=(x,y)=>[R.Hp.x+(ca*x-sa*y)*HS,R.Hp.y+(sa*x+ca*y)*HS],hl=(X,Y)=>{const x=(X-R.Hp.x)/HS,y=(Y-R.Hp.y)/HS;return [ca*x+sa*y,-sa*x+ca*y];},K=o.gr||1.36,L=R.legs,vj=L[0],hj=L[1],SV=4.3,SH=4.5;
 const J={rumpf:[(R.hip.x+R.sh.x)/2,R.hip.y,0],hals:[R.N.x-1,R.N.y+1,0],kopf:[...hp(-3,-1),0],kiefer:[...hp(5.4,1.9),0],rute:[...Object.values(R.body(-5,-5)),0],maul:[...hp(9.5,1.6),0],auge:[...hp(4.4,-4.7),3.3]};J.rute2=[J.rute[0]-2.5,J.rute[1]+8,0];
 for(const [b,l,s] of [['vl',vj,-SV],['vr',vj,SV],['hl',hj,-SH],['hr',hj,SH]]){const w2=l.w||l.h;J[b+'j']=[l.j.x,l.j.y,s];J[b+'k']=[l.k.x,l.k.y,s];J[b+'w']=[w2.x,w2.y,s];J[b+'p']=[l.f.x,0,s];}
 const xm=J.rumpf[0],hx=R.hip.x,sx=R.sh.x;
 const dicke=bahn([[-60,{d:4}],[hx-6,{d:4.6}],[hx+2,{d:5.6}],[hx+12,{d:4.9}],[sx-9,{d:5.9}],[sx-1,{d:6.3}],[sx+6,{d:5.6}],[60,{d:5}]]),kd=bahn([[-20,{d:4}],[-6,{d:5.2}],[-1,{d:6.2}],[3,{d:4.9}],[6.2,{d:2.9}],[10,{d:2.2}],[14,{d:1.6}],[30,{d:1}]]);
 return tier({J,K,xm,o:{...o,kieferRuhe:.63,kieferWeit:.63},art:'wolf',punkte:dazu=>{
  const T=(i,q,wer)=>tiefe(E.bild(i),S,ox,oy,q,(x,y,mz,z,nx,ny,nz,c)=>{for(const s of [1,-1]){const [a,b,w2]=wer(x,y,s);dazu(a,b,w2,x,y,s*(mz+z),nx,ny,s*nz,c);if(mz>1&&z>.4)dazu(a,b,w2,x,y,s*(mz-z),nx,ny,-s*nz,c);}});
  T(1,{hd:x=>dicke(x).d,pw:2.1,kappe:[3,4]},x=>[0,1,GERADE(xm-9,xm+9)(x)]);
  T(2,{hd:x=>5.6,pw:2,kappe:[0,0]},(x,y)=>{const u=((x-J.hals[0])*(J.kopf[0]-J.hals[0])+(y-J.hals[1])*(J.kopf[1]-J.hals[1]))/((J.kopf[0]-J.hals[0])**2+(J.kopf[1]-J.hals[1])**2);return u<.5?[1,2,sm((u+.55)/.8)]:[2,3,sm((u-.55)/.6)];});
  T(3,{hd:(x,y)=>kd(hl(x,y)[0]).d*HS,pw:2.3,kappe:[2,1.6]},()=>[3,3,0]);T(4,{hd:x=>1.75*HS,pw:2.6,kappe:[1,1.4]},()=>[4,4,0]);T(5,{hd:()=>1.1,pw:2,mitte:()=>3.6*HS},()=>[3,3,0]);
  T(0,{art:'zeile',hd:(x,y,q)=>Math.min(q,2.6),pw:2},(x,y)=>[17,18,sm((y-J.rute[1]-5)/7)]);
  const bein=(i,l,s0,v,koerper)=>T(i,{art:'zeile',hd:(x,y,q)=>Math.min(q*.82,y<l.k.y-6?2.9:2.6),pw:2.2,mitte:()=>s0},(x,y,s)=>{const n=NR[v+(s<0?'l':'r')+'o'],w2=l.w||l.h;if(y<l.j.y+7)return [n,koerper,sm((l.j.y+7-y)/11)];if(y<(l.k.y+w2.y)/2)return [n,n+1,sm((y-l.k.y+2.4)/4.8)];return [n+1,n+2,sm((y-w2.y+1.6)/3.2)];});
  bein(6,hj,SH,'h',0);bein(7,vj,SV,'v',1);}});}

// ---------- Bär ----------
// Atlasbär, der Arenabär aus 1.0 (baer.js, baer-koepfe.js). Er steht, geht und richtet sich auf: auf = 0…1 über VGTIER.aufrecht(W,p,auf,[x,z]) (Hinterfüße bleiben stehen, das Becken kommt über sie, der Kopf schaut geradeaus)
function baer(o={}){const BA=window.BAER,D=BA.create(o.rasse||'atlas',o.saat??5),col=D.appearance.colors,S=o.fein||2,t=1.2,a=BA.actor(D,'stand'),m=BA.mix,sz=BA.params(D).sz;
 const w=128*S,h=92*S,ox=60*S,oy=84*S,/* S in Vierteln, sonst passt das Bild nicht */legC=col.leg||m(col.base,col.dark,.34),upN=new Set([m(col.base,legC,.35),col.leg]),KP=BA.HEADS[o.kopf||'br'];
 // Ebenen: 0 Stummelschwanz und Rumpf mit Hals, 1 Hinterbein, 2 Vorderbein, 3 Kopf, 4 Kiefer, 5 Rachen, 6 Ohr. Der Kopf wird für die Trennung mit offenem Maul gemalt
 let ph=0,kopf=0,kf=0;const TIEF='#6e2a25',NASE='#17100c',E=ebenen(7,w,h,(k,Z)=>{if(k!=='farbe')return;const f=Z.farbe;if(!kopf){if(ph===0&&f===col.shade)ph=1;else if(ph>0&&upN.has(f))ph=Math.min(3,ph+1);Z.ebene=ph===0?-1:ph-1;return;}
  if(kf===0){Z.ebene=-1;kf=1;}/* fernes Ohr */else if(kf===1){Z.ebene=3;if(f==='#3a1512'){Z.ebene=5;kf=2;}}else if(kf===2){if(f===TIEF)Z.ebene=5;else{Z.ebene=4;kf=3;}}else if(kf>=3&&kf<20){kf++;if(kf>9){Z.ebene=3;}if(f===NASE)kf=20;}else{kf++;/* Nase, Auge, Braue, dann das nahe Ohr (2 Scheiben), Nackenfell */Z.ebene=kf===23||kf===24?6:3;}});E.Z.ebene=-1;
 let KL=null;const name=o.kopf||'br';/* erst die Gestalt der Sorte lesen, dann ohne Zotteln malen: aus einzelnen Haaren würden räumlich Bretter. Das Fell kommt unten als Büschel in denselben Farben zurück */BA.HEADS[name]=(c,D2,SH2)=>{KL={SH:SH2};};try{BA.draw(mk(4,4).getContext('2d'),a,0,0,1,1,{noShadow:true,time:t});}finally{BA.HEADS[name]=KP;}a.SH={...KL.SH,shag:0};const R=BA.rig(a,t),FB=[hex(m(col.base,col.light,.5)),hex(m(col.base,col.shade,.6)),hex(m(col.belly||col.shade,col.dark,.4))],BB=hex(col.belly||col.shade),BS=hex(col.base);
 BA.HEADS[name]=(c,D2,SH2,col2,q)=>{kopf=1;KL={SH:SH2};KP(c,D2,SH2,col2,{...q,f:{...q.f,mouth:.6,lip:.35,blink:0,ear:0,nose:0}});kopf=2;E.Z.ebene=-1;};
 try{BA.draw(E.c,a,ox,oy,S/sz,1,{noShadow:true,time:t,px:sz/S});}finally{BA.HEADS[name]=KP;}
 const SH1=KL.SH,hs=SH1.headS,bk=SH1.bulk,lw=SH1.legW,K=(o.gr||1)*sz*90/81,L=R.legs,vj=L.find(l=>l.front&&l.near),hj=L.find(l=>!l.front&&l.near),kx=R.hcx,ky=R.hcy,c0=Math.cos(R.he)*hs,s0=Math.sin(R.he)*hs,kp=(x,y)=>[kx+c0*x+s0*y,ky-s0*x+c0*y],hl=(X,Y)=>{const x=X-kx,y=Y-ky;return [(c0*x-s0*y)/hs/hs,(s0*x+c0*y)/hs/hs];},tip=6.4+8*SH1.snout,SB=8.5*bk;
 const J={rumpf:[(R.hx+R.sx)/2,(R.hy+R.sy)/2,0],huef:[R.hx,R.hy,0],hals:[R.sx+2,R.sy-1,0],kopf:[...kp(-2,1),0],kiefer:[...kp(5.4,2.6),0],rute:[R.hx-10,R.hy-5,0],maul:[...kp(tip-1,1.6),0],auge:[...kp(5,-2.6),5*hs],nacken:[...kp(-5,-5),0]};J.rute2=[J.rute[0]-1,J.rute[1]+3,0];
 for(const [b,l,s] of [['vl',vj,-SB],['vr',vj,SB],['hl',hj,-SB],['hr',hj,SB]]){J[b+'j']=[l.jx,l.jy,s];J[b+'k']=[l.kx,l.ky,s];J[b+'w']=[l.fx,l.fy,s];J[b+'p']=[l.fx+2,0,s];}
 const xm=J.rumpf[0],hx=R.hx,sx=R.sx,dicke=bahn([[-80,{d:8}],[hx-13,{d:10}],[hx-2,{d:13.4*bk}],[(hx+sx)/2,{d:14.2*bk}],[sx-4,{d:14.4*bk}],[sx+7,{d:12.4*bk}],[kx-3,{d:9.4*hs}],[kx+8,{d:8*hs}],[90,{d:7}]]),kd=bahn([[-20,{d:5}],[-8,{d:6.4}],[-2,{d:8.4}],[3,{d:8}],[6.4,{d:5}],[8.4,{d:3.9}],[tip-2,{d:3.3}],[tip,{d:2.6}],[30,{d:2}]]);
 return tier({J,K,xm,o:{kieferRuhe:.47,kieferWeit:.72,...o},art:'baer',punkte:dazu=>{
  const T=(i,q,wer)=>tiefe(E.bild(i),S,ox,oy,q,(x,y,mz,z,nx,ny,nz,c)=>{for(const s of [1,-1]){if(i<3){/* Büschel: längs des Haars gestreckt */const u=hsh(Math.floor(x*.42+hsh(Math.floor(y*1.2)+Math.floor(z*1.2)*7)*3)*3.1+Math.floor(y*1.2)*7.7+Math.floor(s*z*1.2)*13.3);if(u<.24){if((c|0)===(BS|0))c=u<.13?FB[0]:FB[1];else if((c|0)===(BB|0)&&u<.16)c=FB[2];}}const [a2,b,w2]=wer(x,y,s);dazu(a2,b,w2,x,y,s*(mz+z),nx,ny,s*nz,c);if(mz>1&&z>.4)dazu(a2,b,w2,x,y,s*(mz-z),nx,ny,-s*nz,c);}});
  const h0=J.hals[0],h1=kx;T(0,{hd:(x,y,q)=>Math.min(dicke(x).d,q*1.25),pw:2.2,kappe:[8,3]},x=>x<h0-7?[0,1,GERADE(xm-13,xm+13)(x)]:x<(h0+h1)/2?[1,2,sm((x-h0+7)/((h1-h0)*.5+7))]:[2,3,sm((x-(h0+h1)/2)/((h1-h0)*.8))*.8]);
  T(3,{hd:(x,y)=>kd(hl(x,y)[0]).d*hs,pw:2.4,kappe:[3,1.8]},()=>[3,3,0]);T(4,{hd:x=>3*hs,pw:2.6,kappe:[1,1.6]},()=>[4,4,0]);T(5,{hd:()=>2.4*hs,pw:3},()=>[4,4,0]);T(6,{hd:()=>1.5*hs,pw:2,mitte:()=>6*hs},()=>[3,3,0]);
  const bein=(i,l,v,koerper,dick)=>T(i,{art:'zeile',hd:(x,y,q)=>Math.min(q*.86,dick(y)),pw:2.2,mitte:()=>SB},(x,y,s)=>{const n=NR[v+(s<0?'l':'r')+'o'];if(y<l.jy+8)return [n,koerper,sm((l.jy+8-y)/14)];if(y<(l.ky+l.fy)/2)return [n,n+1,sm((y-l.ky+3)/6)];return [n+1,n+2,sm((y-l.fy+2)/4)];});
  bein(1,hj,'h',0,y=>y<hj.ky?8.2*lw:6*lw);bein(2,vj,'v',1,y=>y<vj.ky?7*lw:5.6*lw);}});}
// Aufrichten: k 0 (vier Beine) … 1 (steht). ort = [x,z] Mitte zwischen den Hinterfüßen; Vorderpranken hängen vor der Brust, wenn nichts anderes gesagt ist (f0, f1 = Ort in der Welt)
function aufrecht(W,p,k,ort,o={}){const c=Math.cos(p.dreh),s=Math.sin(p.dreh),h2=W.heim[2],G=W.K,W0=(a,b,e)=>[ort[0]+a*c+e*s,b,ort[1]-a*s+e*c];p.nei=mix(p.nei,-1.36+(o.nei||0),k);p.hn+=(.12+(o.hn||0))*k;p.kn+=(1.0+(o.kn||0))*k;p.y=0;
 for(const i of [2,3]){const q=W0(W.heim[i][0]*(1+.12*k),0,0);p['fx'+i]=q[0];p['fz'+i]=q[2];p['fy'+i]=0;p['fd'+i]=p.dreh;p['fn'+i]=0;}
 const hu=W.Q.huef,z0=mix(hu[2]-h2[2],3*G,k),y0=mix(hu[1],hu[1]*1.04,k),T=W0(0,y0-(o.tief||0),z0);p.x=T[0];p.z=T[2];halte(W,p,'huef',T);
 if(k>0){const br=W.M[1];for(const i of [0,1]){const v=i?1:-1,j=W.bein[i].j,q=pkt(br,j[0]*.98+v*(o.auss||0),j[1]-6*G,j[2]+0),fo=[Math.sin(p.dreh),0,Math.cos(p.dreh)],T2=[q[0]+fo[0]*17*G,q[1]-9*G,q[2]+fo[2]*17*G],kk=sm(cl(k*1.6-.1));p['fx'+i]=mix(p['fx'+i],T2[0],kk);p['fy'+i]=mix(p['fy'+i],T2[1],kk);p['fz'+i]=mix(p['fz'+i],T2[2],kk);p['fn'+i]=mix(p['fn'+i],.9,kk);p['fd'+i]=p.dreh;}W.stelle(p);}return p;}

// ---------- Tiger ----------
// Der Tiger aus 1.0 (katze.js, katze-koepfe.js), Sorte Kaspischer Tiger: der Tiger, den Rom nach Köpfen bezahlt hat. Ohne Mähne, mit Streifen. Die Ebenen werden nach den Farben getrennt, die drawCat nacheinander setzt:
// ferne Beine (weg), Schwanz, Rumpf mit Hals, nahes Hinterbein, nahes Vorderbein (beginnen mit dem Oberschenkelton), Kopf (über KATZE.HEADS abgefangen). Der Kopf wird zweimal abgenommen, zu und brüllend:
// Knochen 3 trägt den geschlossenen, Knochen 4 den offenen (um 1000 nach vorn versetzt abgelegt, damit nichts doppelt wegfällt, und je Bild auf den Kopf zurückgeschoben). W.maul(an) schaltet um. Krallen sind draußen.
function tiger(o={}){const KA=window.KATZE,D=KA.create(o.rasse||'caspian',o.saat??7),col=D.appearance.colors,S=o.fein||2,t=1.2,a=KA.actor(D,'stand'),SH=KA.shapeOf(D),sz=KA.szOf(D,SH),lw=SH.legW,bk=SH.bulk,hs=SH.headS;
 const w=140*S,h=78*S,ox=74*S,oy=72*S,upN=KA.mix(col.base,col.light,(SH.legL||[.22])[0]);
 // Ebenen: 0 Schwanz, 1 Rumpf und Hals, 2 nahes Hinterbein, 3 nahes Vorderbein, 4 Kopf zu, 5 Kopf offen (zweites Bild)
 const zeichne=(over,nurKopf)=>{let ph=0,schw=0,kopf=0;const E=ebenen(6,w,h,(k,Z)=>{if(kopf){Z.ebene=nurKopf?5:4;return;}if(k!=='farbe'){if(k==='save'||k==='restore')return;Z.ebene=nurKopf?-1:Z.ebene;return;}const f=Z.farbe;
   if(ph===0&&f===col.base)ph=1;else if(ph===1&&f===col.tuft)schw=1;else if(ph===1&&schw&&f!==col.tuft)ph=2;else if((ph===2||ph===3)&&f===upN)ph++;Z.ebene=nurKopf?-1:ph===0?-1:ph===1?0:ph===2?1:ph===3?2:3;});E.Z.ebene=-1;
  const alt=KA.HEADS.tiger;KA.HEADS.tiger=(...q)=>{kopf=1;try{alt(...q);}finally{kopf=0;E.Z.ebene=-1;}};a.over=over;let R;try{R=KA.draw(E.c,a,ox,oy,S/sz,1,{noShadow:true,time:t,px:sz/S});}finally{KA.HEADS.tiger=alt;a.over=null;}return {E,R};};
 const {E,R}=zeichne({claws:1,ear:-.2}),E2=zeichne({claws:1,mouth:1,lip:1,tongue:.4,ear:-.9},true).E,K=(o.gr||1)*sz*90/81,L=R.legs,vj=L[3],hj=L[2];
 const co=Math.cos(R.he)*hs,si=Math.sin(R.he)*hs,HX=R.hcx,HY=Math.min(R.hcy,-.25-6*hs),kp=(x,y)=>[HX+co*x+si*y,HY-si*x+co*y],hl=(X,Y)=>{const x=X-HX,y=Y-HY;return [(co*x-si*y)/hs/hs,(si*x+co*y)/hs/hs];},tip=5.6+7*SH.snout,SB=6.8*bk;
 const J={rumpf:[(R.hx+R.sx)/2,(R.hy+R.sy)/2,0],huef:[R.hx,R.hy,0],hals:[R.nbx,R.nby,0],kopf:[...kp(-2,1),0],kiefer:[...kp(5,3),0],rute:[R.hx-8,R.hy-2,0],maul:[...kp(tip-1,2.2),0],auge:[...kp(4.4,-3.4),4.6*hs],nacken:[...kp(-5,-5),0]};J.rute2=[J.rute[0]-16,J.rute[1]+18,0];
 for(const [b,l,s] of [['vl',vj,-SB],['vr',vj,SB],['hl',hj,-SB],['hr',hj,SB]]){J[b+'j']=[l.jx,l.jy,s];J[b+'k']=[l.kx,l.ky,s];J[b+'w']=[l.fx,l.fy,s];J[b+'p']=[l.front?l.px:l.tx,0,s];}
 const xm=J.rumpf[0],hx=R.hx,sx=R.sx,h0=R.nbx,h1=R.hcx,dicke=bahn([[-80,{d:5}],[hx-9,{d:6.8}],[hx,{d:9*bk}],[(hx+sx)/2,{d:8.6*bk}],[sx-3,{d:9.6*bk}],[sx+5,{d:8.8*bk}],[h0+4,{d:7.6}],[h1-4,{d:7.6*hs}],[90,{d:7}]]),kd=bahn([[-20,{d:6}],[-7,{d:7}],[-2,{d:8.2}],[3,{d:7.6}],[6.5,{d:5.4}],[9,{d:4}],[tip-1,{d:3.2}],[tip+1,{d:2.5}],[30,{d:2.2}]]);
 const W=tier({J,K,xm,o:{kieferRuhe:0,kieferWeit:0,...o},art:'tiger',punkte:dazu=>{
  const T=(B,i,q,wer,vor=0)=>tiefe(B.bild(i),S,ox,oy,q,(x,y,mz,z,nx,ny,nz,c)=>{for(const s of [1,-1]){const [a2,b,w2]=wer(x,y,s);dazu(a2,b,w2,x+vor,y,s*(mz+z),nx,ny,s*nz,c);if(mz>1&&z>.4)dazu(a2,b,w2,x+vor,y,s*(mz-z),nx,ny,-s*nz,c);}});
  T(E,1,{hd:(x,y,q)=>Math.min(dicke(x).d,q*1.05),pw:2.2,kappe:[6,2]},x=>x<h0-7?[0,1,GERADE(xm-12,xm+12)(x)]:x<(h0+h1)/2?[1,2,sm((x-h0+7)/((h1-h0)*.5+7))]:[2,3,sm((x-(h0+h1)/2)/((h1-h0)*.7))*.8]);
  T(E,0,{art:'zeile',hd:(x,y,q)=>Math.min(q,2.3*SH.tailW),pw:2},x=>[17,18,sm((J.rute[0]-4-x)/26)]);
  for(const [B,i,vor] of [[E,4,0],[E2,5,1000]])T(B,i,{hd:(x,y)=>kd(hl(x,y)[0]).d*hs,pw:2.4,kappe:[2.4,1.6]},()=>vor?[4,4,0]:[3,3,0],vor);
  const bein=(i,l,v,koerper,dick)=>T(E,i,{art:'zeile',hd:(x,y,q)=>Math.min(q*.86,dick(y)),pw:2.2,mitte:()=>SB},(x,y,s)=>{const n=NR[v+(s<0?'l':'r')+'o'];if(y<l.jy+7)return [n,koerper,sm((l.jy+7-y)/12)];if(y<(l.ky+l.fy)/2)return [n,n+1,sm((y-l.ky+3)/6)];return [n+1,n+2,sm((y-l.fy+2)/4)];});
  bein(2,hj,'h',0,y=>y<hj.ky?7.2*lw:y<hj.fy?4.6*lw:3.6*lw);bein(3,vj,'v',1,y=>y<vj.ky?6.4*lw:4.2*lw);}});
 const st=W.stelle,VZ=[1,0,0,0,1,0,0,0,1,0,0,-1000*K];W.stelle=p=>{st(p);W.M[4]=mal(W.M[3],VZ);W.jetzt.herz=pkt(W.M[1],0,-(R.sy+1)*K,(R.sx-1-xm)*K);return W;};W.offen=false;const ZU=new Set([4]),AUF=new Set([3]);W.maul=an=>{W.offen=!!an;return W;};W.kopfOhne=()=>W.offen?AUF:ZU;
 const m0=W.malen;W.malen=(P,o2)=>{const q=W.kopfOhne();return m0(P,{...o2,ohne:o2.ohne?new Set([...o2.ohne,...q]):q});};const s0=W.schatten;W.schatten=(f,L2,aus)=>s0(f,L2,aus?new Set([...aus,...W.kopfOhne()]):W.kopfOhne());
 W.stelle(W.ruhe());W.D=D;return W;}

// ---------- Auerochse und andere Rinder ----------
function rind(o={}){const ST=window.STIER,D=ST.create(o.rasse||'aurochs',o.saat??3,'bull'),col=D.appearance.colors,S=o.fein||2.5,t=1;const a=ST.actor(D);a.th=0;const kopfArt=o.rasse||'aurochs';
 const w=150*S,h=96*S,ox=52*S,oy=88*S,m=ST.mix,schwanz=m(col.base,col.shade,.4),BF=new Set([m(col.base,col.light,.3),m(col.base,col.light,.42),m(col.base,col.light,.55),col.hoof,m(col.hoof,'#000000',.5)]);
 // Form lesen, Kopf aus dem Bild heraushalten
 let SHP=null;const alt=ST.HEADS[kopfArt];ST.HEADS[kopfArt]=(c,D2,SH)=>{SHP=SH;};let E,R,sz;
 try{ST.draw(mk(4,4).getContext('2d'),a,0,0,1,1,{noShadow:true,noFx:true,time:t});sz=D.height/(ST.CM*(30*SHP.leg+9+(9.8+2.2*SHP.chest)*SHP.bulk+SHP.wither+(SHP.shd||0)));
  /* Ebenen: 0 Schwanz, 1 Rumpf und Hals, 2 nahe Beine */let ph=0,quaste=false;E=ebenen(3,w,h,(k,Z)=>{if(k!=='farbe')return;const f=Z.farbe;if(ph===0&&f===schwanz)ph=1;else if(ph===1&&f===col.tuft)quaste=true;else if(ph===1&&quaste&&f===col.base)ph=2;Z.ebene=ph===0?-1:ph===1?0:BF.has(f)?2:1;});E.Z.ebene=-1;
  R=ST.draw(E.c,a,ox,oy,S/sz,1,{noShadow:true,noFx:true,time:t,px:sz/S});}finally{ST.HEADS[kopfArt]=alt;}
 const SH=SHP,hs=SH.headS,K=(o.gr||1)*sz*90/81,co=Math.cos(R.he)*hs,si=Math.sin(R.he)*hs,kp=(x,y)=>[R.hcx+co*x+si*y,R.hcy-si*x+co*y],L=R.legs.filter(l=>l.near),vj=L.find(l=>l.front),hj=L.find(l=>!l.front),SB=10.2;
 const tip=7+9*SH.face,HP=ST.hornCurve(SH,D.appearance.horn||1),HE0=-.8,HC=Math.cos(HE0),HS=Math.sin(HE0),horn=(f,u,l)=>[-1.6+HC*f+HS*u,-5.3+HS*f-HC*u,5+l],sp=HP[HP.length-1],hz=horn(sp[0],sp[1],sp[2]);
 const J={rumpf:[(R.hx+R.sx)/2,(R.hy+R.sy)/2,0],hals:[R.sx+3,R.sy-2,0],kopf:[...kp(-2,0),0],kiefer:[...kp(3,4),0],rute:[R.hx-8.6,R.hy-6,0],maul:[...kp(tip,0),0],stirn:[...kp(2,-7),0],auge:[...kp(4.6,-3.4),6.4*hs],hornR:[...kp(hz[0],hz[1]),hz[2]*hs]};J.rute2=[J.rute[0]-1,J.rute[1]+18,0];
 for(const [b,l,s] of [['vl',vj,-SB],['vr',vj,SB],['hl',hj,-SB],['hr',hj,SB]]){J[b+'j']=[l.jx,l.jy,s];J[b+'k']=[l.ex,l.ey,s];J[b+'w']=[l.kx,l.ky,s];J[b+'p']=[l.fx,0,s];}
 const xm=J.rumpf[0],bk=SH.bulk,dicke=bahn([[-80,{d:9}],[R.hx-9,{d:11}],[R.hx+2,{d:13.2*bk}],[(R.hx+R.sx)/2,{d:14*bk}],[R.sx-2,{d:15.6*bk}],[R.sx+8,{d:12.5}],[R.hcx-3,{d:8.6}],[R.hcx+12,{d:7.6}],[120,{d:7}]]);
 // Kopf von der Seite und von vorn einzeln, ohne Hörner (die kommen als Kurve)
 const NUL=Array.from({length:9},(_,i)=>[0,0,0,i/8]),kb=30*S,kopf=art=>{const c=mk(kb*2,kb*2,{willReadFrequently:true}),g=c.getContext('2d',{willReadFrequently:true});g.translate(kb,kb);g.scale(S,S);const q={t,breathe:0,prim:ST.prim,horn:NUL,bull:true,f:{ear:0,nost:.6,white:.6,blink:0},hornX:()=>()=>0,hornY:()=>()=>2};(art?ST.HEADS_FRONT:ST.HEADS)[kopfArt](g,D,SH,col,q);return {w:kb*2,h:kb*2,d:new Uint32Array(g.getImageData(0,0,kb*2,kb*2).data.buffer)};},KS=kopf(0),KV=kopf(1);
 for(let y=0;y<KS.h;y++)for(let x=0;x<KS.w;x++){const X=(x-kb)/S;if(X<-5.6||X<-1.5&&(y-kb)/S<-6.6)KS.d[y*KS.w+x]=0;}/* Ohren und Hornansatz weg */
 const F=SH.face,vu=-9.4,vo=13.6*F,zuV=x=>mix(vu,vo,cl((x+5.6)/(tip+5.8))),breit=x=>{const y=Math.round(zuV(x)*S+kb);let q=0;for(let z=0;z<8.8*S;z++)if((KV.d[y*KV.w+kb+z]>>>24)>100)q=z;return q/S;},vorn=(z,v)=>{const c=KV.d[Math.round(v*S+kb)*KV.w+Math.round(z*S+kb-.5)];return (c>>>24)>100?c|0xff000000:0;};
 return tier({J,K,xm,o:{dicht:1.35,...o},art:'rind',punkte:dazu=>{
  const T=(i,q,wer)=>tiefe(E.bild(i),S,ox,oy,q,(x,y,mz,z,nx,ny,nz,c)=>{for(const s of [1,-1]){const [a2,b,w2]=wer(x,y,s);dazu(a2,b,w2,x,y,s*(mz+z),nx,ny,s*nz,c);if(mz>1&&z>.4)dazu(a2,b,w2,x,y,s*(mz-z),nx,ny,-s*nz,c);}});
  const h0=J.hals[0],h1=R.hcx;T(1,{hd:x=>dicke(x).d,pw:2.2,kappe:[7,2]},x=>x<h0-6?[0,1,GERADE(xm-13,xm+13)(x)]:x<(h0+h1)/2?[1,2,sm((x-h0+6)/((h1-h0)*.5+6))]:[2,3,sm((x-(h0+h1)/2)/((h1-h0)*.62))*.75]);
  T(0,{art:'zeile',hd:(x,y,q)=>Math.min(q,2.4),pw:2},(x,y)=>[17,18,sm((y-J.rute[1]-12)/10)]);
  {const B=E.bild(2),mi=(vj.jx+hj.jx)/2*S+ox;for(const [l,v,koerper,seite] of [[hj,'h',0,-1],[vj,'v',1,1]]){const d2=B.d.slice();for(let y=0;y<h;y++)for(let x=0;x<w;x++)if((x-mi)*seite<0)d2[y*w+x]=0;
    tiefe({w,h,d:d2},S,ox,oy,{art:'zeile',hd:(x,y,q)=>Math.min(q*.86,5.6),pw:2.2,mitte:()=>SB},(x,y,mz,z,nx,ny,nz,c)=>{for(const s of [1,-1]){const n=NR[v+(s<0?'l':'r')+'o'];let a2,b,w2;if(y<l.ey-4){a2=n;b=koerper;w2=sm((l.jy+9-y)/13);}else if(y<(l.ey+l.ky)/2){a2=n;b=n+1;w2=sm((y-l.ey+3)/6);}else{a2=n+1;b=n+2;w2=sm((y-l.ky+2)/4);}dazu(a2,b,w2,x,y,s*(mz+z),nx,ny,s*nz,c);if(z>.4)dazu(a2,b,w2,x,y,s*(mz-z),nx,ny,-s*nz,c);}});}}
  // Kopf: Seitenbild gibt Höhe, Vorderbild Breite, jede Fläche nimmt die Farbe des Bilds, das sie besser sieht
  tiefe(KS,S,kb,kb,{hd:x=>breit(x),pw:2.7,kappe:[2.2,1.7]},(x,y,mz,z,nx,ny,nz,c)=>{const [X,Y]=kp(x,y),nX=(co*nx+si*ny)/hs,nY=(-si*nx+co*ny)/hs;for(const s of [1,-1]){let f=c;const oben=ny<-.5,front=x>tip-2.4&&nx>.35;if(front)f=vorn(s*Math.min(z,4.9),mix(8.2,13.2,cl((y+3)/6.6))*F)||c;else if(oben)f=vorn(s*z,Math.max(-7.2,zuV(x)))||c;dazu(3,3,0,X,Y,s*z*hs,nX,nY,s*nz,f);}});
  // Hörner und Ohren
  const HF=rgb(col.horn),HT=rgb(col.hornTip),HB=rgb(m(col.horn,col.shade,.38)),th=3.7*SH.hornThick;for(let i=0;i<HP.length-1;i++){const A=horn(...HP[i]),B=horn(...HP[i+1]),v=minus(B,A),l=Math.hypot(...v),ax=norm(v),q=Math.abs(ax[1])>.8?[1,0,0]:[0,1,0],u1=norm(U.kreuz(ax,q)),u2=U.kreuz(ax,u1),n=Math.ceil(l*S*1.1);for(let k=0;k<n;k++){const s1=(i+k/n)/(HP.length-1),r=th*.5*Math.pow(1-s1,.62)+.12,N=Math.ceil(r*TAU*S*1.05)+2,fa=s1<.1?HB:s1>.78?HT:s1>.7?HF.map((e,j)=>mix(e,HT[j],.45)):HF.map((e,j)=>e*(1-.07*((s1*30|0)%2)));for(let j=0;j<N;j++){const w2=j/N*TAU,c2=Math.cos(w2),s2=Math.sin(w2),nn=u1.map((e,g)=>e*c2+u2[g]*s2),p=A.map((e,g)=>e+v[g]*k/n+nn[g]*r),[X,Y]=kp(p[0],p[1]),nX=(co*nn[0]+si*nn[1])/hs,nY=(-si*nn[0]+co*nn[1])/hs;for(const s of [1,-1])dazu(3,3,0,X,Y,s*p[2]*hs,nX,nY,s*nn[2],pack(fa[0]|0,fa[1]|0,fa[2]|0));}}}
  const oc=[hex(m(col.base,col.light,.22)),hex(m(col.shade,'#7a5548',.42))];for(let k=0;k<26;k++)for(let j=0;j<20;j++){const u=k/25,w2=j/20*TAU,r=Math.sin(Math.min(1,u*.9+.12)*PI)*1.9,e=Math.cos(w2)*r,g=Math.sin(w2)*r*.38,[X,Y]=kp(-2.8-u*1.6+e,-4.1+u*.9+g);for(const s of [1,-1])dazu(3,3,0,X,Y,s*(6.4+u*7*SH.ear)*hs,Math.cos(w2)*.6,Math.sin(w2),0,oc[Math.sin(w2)>0?1:0]);}}});}

// ---------- Gang ----------
// S(t) = Weg in Einheiten, P(s) = [x,z,Blickrichtung] auf der Bahn. gang: weite (Weg je Runde), auf (Anteil am Boden), ab [vier Einsätze], hub, wippe, nick. dazu(p,t,Runde) ändert die fertige Haltung (Kopf, Maul …)
const GANG={schritt:{weite:46,auf:.66,ab:[0,.5,.75,.25],hub:6,wippe:.7,nick:.012},trab:{weite:58,auf:.52,ab:[0,.5,.5,0],hub:8,wippe:1.6,nick:.02},galopp:{weite:150,auf:.3,ab:[.62,.74,.08,.2],hub:15,wippe:6,nick:.13}};
function lauf(W,o){const g=o.gang,{S,P}=o,H=W.heim,gr=o.gr||1;return t=>{const s=S(t),[x,z,dr]=P(s),r=s/g.weite,ph=r*TAU,kraft=o.kraft?o.kraft(t):1,p={x,y:0,z,dreh:dr,nei:0,rol:0,bn:0,bd:0,hn:0,hd:0,hr:0,kn:0,kd:0,kr:0,ki:0,tn:0,td:0};
  for(let i=0;i<4;i++){const q=r+g.ab[i],n=Math.floor(q),u=q-n,ort=k=>{const [a,b,d]=P((k+g.auf/2-g.ab[i])*g.weite),c=Math.cos(d),e=Math.sin(d),h=H[i];return [a+h[0]*c+h[2]*e,b-h[0]*e+h[2]*c,d];},A=ort(n);let fy=0,fn=0;if(u>g.auf){const v=(u-g.auf)/(1-g.auf),B=ort(n+1),k=sm(v);for(let j=0;j<3;j++)A[j]=mix(A[j],B[j],k);fy=Math.sin(PI*Math.pow(v,.85))*g.hub*gr;fn=Math.sin(PI*v)*(v<.6?1:.5)*1.1;}else if(g.auf<.4)fn=.5*sm((u/g.auf-.7)/.3);p['fx'+i]=A[0];p['fy'+i]=fy;p['fz'+i]=A[1];p['fn'+i]=fn;p['fd'+i]=A[2];}
  if(g===GANG.galopp||g.sprung){p.y=(Math.sin(ph-.5)*.5+.35)*g.wippe*kraft*gr;p.nei=Math.sin(ph+1.0)*g.nick*kraft;p.bn=-Math.sin(ph+.2)*.2*kraft;p.hn=Math.sin(ph+2.2)*.16*kraft;p.tn=.7+.2*Math.sin(ph);}else{p.y=Math.sin(ph*2+1)*g.wippe*gr*kraft;p.nei=Math.sin(ph*2)*g.nick;p.hn=Math.sin(ph*2+2)*.03;p.td=Math.sin(ph)*.12;}
  o.dazu?.(p,t,r);return p;};}
// Bewegung aus Schlüsselbildern. Werte wie bei stelle; Füße f0…f3 = [x,y,z(,true = Ort in der Welt)], sonst vom Platz des Tiers aus gemessen (heim = 'heim'); fehlt etwas, bleibt es
function spur(W,LI){let S={x:0,y:0,z:0,dreh:0,nei:0,rol:0,bn:0,bd:0,hn:0,hd:0,hr:0,kn:0,kd:0,kr:0,ki:0,tn:0,td:0,f0:'heim',f1:'heim',f2:'heim',f3:'heim',fn:[0,0,0,0]};const Kl=LI.map(([t,n])=>{S={...S,...n};const p={};for(const k in S)if(!/^f/.test(k))p[k]=S[k];const c=Math.cos(S.dreh),s=Math.sin(S.dreh);for(let i=0;i<4;i++){let f=S['f'+i];if(f==='heim'){const h=W.heim[i];f=[h[0],0,h[2]];}const w=f[3]?f:[S.x+f[0]*c+f[2]*s,f[1],S.z-f[0]*s+f[2]*c];p['fx'+i]=w[0];p['fy'+i]=w[1];p['fz'+i]=w[2];p['fn'+i]=S.fn[i];p['fd'+i]=S.dreh;}return [t,p];}),b=bahn(Kl),t0=Kl[0][0],t1=Kl[Kl.length-1][0];return t=>b(cl(t,t0,t1));}
// Tier so schieben, dass ein gemessener Punkt (z. B. 'maul') genau auf ziel liegt; die Füße bleiben stehen
function halte(W,p,name,ziel,k=1){W.stelle(p);const d=minus(ziel,W.jetzt[name]);p.x+=d[0]*k;p.y+=d[1]*k;p.z+=d[2]*k;W.stelle(p);return p;}

// ---------- Laute: dieselben wie in 1.0 (hund-sound.js, stier-sound.js), aber über den Ton des Films ----------
// Beide holen sich ihren Ausgang selbst. Hier bekommen sie einen, der immer auf den gerade laufenden Ton zeigt (Film oder Prüfvideo)
let JETZT=null;const BUS=new WeakMap(),TON=new Proxy({},{get(_,k){const {A,z,t}=JETZT;if(k==='currentTime')return t;if(k==='destination')return z;if(k==='state')return 'running';if(k==='_bus'||k==='_stBus')return BUS.get(z)?.[k];const v=A[k];return typeof v==='function'?v.bind(A):v;},set(_,k,v){if(k==='_bus'||k==='_stBus'){const z=JETZT.z;BUS.set(z,{...BUS.get(z),[k]:v});}else JETZT.A[k]=v;return true;}});
let WD=null,RD=null;const wolfLaut=art=>(A,z,t,v)=>{JETZT={A,z,t};if(!WD){WD=DOG.create('wolf',5);const a=window.AudioContext,b=window.webkitAudioContext;window.AudioContext=function(){return TON;};try{DOG.audio.ac();}finally{window.AudioContext=a;if(b)window.webkitAudioContext=b;}}DOG.audio.playFor(art,WD,v*3);},rindLaut=art=>(A,z,t,v)=>{JETZT={A,z,t};const S=STIER.audio;RD??=STIER.create('aurochs',3,'bull');S.play(art,S.pitchOf(RD),v*3,{a:TON,sp:S.profileOf(RD)});};
// Bär (baer-sound.js): eigener Ausgang, weil er seine Verteilung unter demselben Namen ablegt wie der Hund
let BD=null;const TONB=new Proxy({},{get(_,k){return k==='_bus'?BUS.get(JETZT.z)?._baer:TON[k];},set(_,k,v){if(k==='_bus'){const z=JETZT.z;BUS.set(z,{...BUS.get(z),_baer:v});}else TON[k]=v;return true;}}),baerLaut=art=>(A,z,t,v)=>{JETZT={A,z,t};const S=BAER.audio;BD??=BAER.create('atlas',5);S.useContext(TONB);S.vol=1;S.playFor(art,BD,v*3);};
// Tiger (katze-sound.js): eigener Ausgang wie beim Bären
let KD=null;const TONK=new Proxy({},{get(_,k){return k==='_kbus'?BUS.get(JETZT.z)?._katze:TON[k];},set(_,k,v){if(k==='_kbus'){const z=JETZT.z;BUS.set(z,{...BUS.get(z),_katze:v});}else TON[k]=v;return true;}}),tigerLaut=art=>(A,z,t,v)=>{JETZT={A,z,t};KD??=KATZE.create('caspian',7);KATZE.audio.playFor(art,KD,v*3,TONK);};
Object.assign(VG.EIGEN,{tigerBruell:tigerLaut('roar'),tigerFauch:tigerLaut('snarl'),tigerKnurr:tigerLaut('growl'),tigerZisch:tigerLaut('hiss'),tigerSchmerz:tigerLaut('pain'),tigerTod:tigerLaut('death'),tigerPrust:tigerLaut('chuff'),baerBruell:baerLaut('roar'),baerBrumm:baerLaut('grumble'),baerSchnaub:baerLaut('huff'),baerSchmerz:baerLaut('pain'),baerTod:baerLaut('death'),wolfKnurr:wolfLaut('growl'),wolfFauch:wolfLaut('snarl'),wolfBiss:wolfLaut('shake'),wolfTod:wolfLaut('death'),wolfJaul:wolfLaut('yelp'),stierBruell:rindLaut('bellow'),stierSchnaub:rindLaut('snort'),stierScharr:rindLaut('paw')});
window.VGTIER={tier,wolf,rind,baer,tiger,LADEN_TIGER:['../katze.js','../katze-koepfe.js','../katze-sound.js'],aufrecht,lauf,spur,halte,GANG,NR,KN,LADEN:['../hund.js','../hund-sound.js','../stier.js','../stier-koepfe.js','../stier-sound.js','vorgeschichte-tier.js'],LADEN_BAER:['../baer.js','../baer-koepfe.js','../baer-sound.js']};
})();
