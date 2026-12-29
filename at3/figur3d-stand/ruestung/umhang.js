// WAS DIE DATEI TUT: KD8g0 (KAMPF3D_FAHRPLAN.md): Grundlage für alle Umhänge der 3D-Figur: das Tuch (hängt an beiden Schultern, weht, fällt, liegt) und das Muster Stufe 1 bis 10 mit Borte. Vorlage: dist/figur/zierrat.js (Z.umhang) und dist/at3/kampflauf/schwung.js.
// Anziehen: m.umhang = Umhang aus MG.mantles {color, trim, pattern, length}, bei Musterleuten kd2Mann({umhang: Stufe 1 bis 50}). Ohne Umhang bleibt am Mann alles Punkt für Punkt gleich.
// Das Tuch ist ein Netz aus 7 × 9 Knoten (Spalten × Reihen). Reihe 0 und 1 sitzen fest auf Kragen und Schultern, der Rest hängt frei: Schwere, Wind, Fahrtwind, Rumpf, Rock, Arme, Beine, Boden. Reine Rechnung, keine Uhr, kein Zufall. Nur Bild: der Kampf weiß nichts davon.
// · Im Kampf rechnet leben.js mit (o.haengt.umhang() → Tuch, P.leben.umhang = Knoten). · Bei gestellten Haltungen fällt es hier von selbst in Ruhe (F3.knochen).
//
// SO KOMMT EIN AUSSEHEN DAZU (KD8g1, KD8g2): eigene Datei in ruestung/, darin je zehn Stufen (mt.pattern 1 bis 4)
//   F3.UMHAENGE[1] = {mal(p, H) { … }, bau(B, H) { … }};
// mal färbt die Außenseite: p.s quer −1..1, p.x Punkte von der Mitte, p.rand Punkte bis zur Seitenkante, p.oben Punkte ab Kragen, p.ab Punkte bis zum Saum → null (Loch), [Stoff, Ton] oder nichts (dann gilt das Muster: Tuch, Borte, Saum). Ton 0 Grund, 1 Halbschatten, 2 Schatten, 3 Licht.
// bau (darf fehlen) hängt echte Form an (Pelzkragen, Fransen). H = {tuch, innen, borte Stoffe, L Länge, mt, kante (Breite der Borte), ruhe(s, reihe) → Ort am stehenden Mann}. Auf dem Tuch liegende Flächen bekommen den Knochen 41 wie unten in baue.
(function(){'use strict';const{K,CY,cl,glatt,add,dunkel,reihe,fest}=F3,SP=7,RE=9,N=SP*RE,KN=41/* besonderer Knochen: chip.js legt die Fläche auf die Knoten */,LUFT=1/* so weit bleibt das Tuch vom Körper weg */,UM=F3.UMHAENGE??={};
F3.UMHANGNETZ={SP,RE,KN};
// ══════ Zahlen zum Verstellen (Vorschläge) ══════
const Z=F3.UMHANGWERTE={schwere:560/* wie werte.js */,teile:4,laeufe:3,zieh:5.2/* Luft quer zum Tuch, je Sekunde */,gleit:.9/* Luft längs */,daempf:2.2,wind:.75,druck:.35/* wie steif es gegen Stauchen ist */,schraeg:.35,biege:.12,reib:.25,still:.9,schub:.5/* so weit schiebt ein Arm je Durchgang */,falten:1.6/* je halbe Breite */,tiefe:1.7};
const laenge=mt=>mt.length*.45+18;/* wie in 2D */

// ══════ Schnitt: wo jeder Knoten am ruhig stehenden Mann liegt (Maße der ruhenden Figur, y nach unten) ══════
// Rumpf samt Blech (F3.satz) und Gurt
const koerperMass=B=>{const blech=B.stoffe?.satz?.brust;return y=>B.mass(y,B.dick+Math.max(0,blech?.(y)||0)+(!B.m.nackt&&y>-32&&y<-26?.9:0))};
function schnitt(B,mt){const{m}=B,mass=koerperMass(B),sx=m.sw*(m.frau?.95:1)-.3,L=laenge(mt),zu=(q,y,x)=>q*Math.max(.02,1-Math.min(1,x/mass(y)[0])**2.25)**(1/2.25)/* Rumpf ist etwas eckiger als eine Ellipse */,hint=(y,x)=>-zu(mass(y)[2],y,x)-LUFT,vorn=(y,x)=>zu(mass(y)[1],y,x)+LUFT,
  arm=Math.max(...['R','L'].map(G=>{const A=B['arm'+G];return Math.max(A.F.k0+.4,A.F.V[0],A.F.R[0],A.F.R[1])+(A.PS?Math.max(A.p,A.PS.dick?.7:.35)+.9:m.nackt?A.p:Math.max(A.p,.95))})),br=sx+.4,ob=-54.4,P=[];
 const kugel=(x,y,l=LUFT)=>{const q=(arm+l)**2-(x-sx)**2-(y-CY-1)**2;return q>0?Math.sqrt(q):-9}/* Schulter am Ansatz des Arms */,hinten=(y,x)=>Math.min(hint(y,x),-.4-kugel(x,y,LUFT+.3)),dach=(x,z)=>CY+1-Math.sqrt(Math.max(1,(arm+LUFT*.8)**2-(x-sx)**2-(z+.4)**2));
 const w54=mass(-54)[0],xs=[0,1,2,3].map(i=>i/3),ruecken=(y)=>{let b=0;for(let q=-52;q<=Math.min(y,-24);q++)b=Math.max(b,mass(q)[2]);return b+LUFT};
 const reihen=[// je Reihe vier Stellen von der Mitte (a=0) zur Kante (a=1)
  [[0,ob,-mass(-54.2)[2]-LUFT*.6],[w54*.72,ob-.7,-mass(-54.2)[2]*.62-.4],[w54+.6,ob-.1,1.3],[Math.min(sx-3.2,w54*1.2),-49.9,vorn(-49.9,Math.min(sx-3.2,w54*1.2))+.8]],
  [[0,-51.2,hint(-51.2,0)],[br*.36,-51.6,hint(-51.6,Math.min(br*.36,5))-.2],[br*.7,-52.6,hinten(-52.2,br*.7)+.6],[br*.93,dach(br*.93,3.4)-.9,3.4]],
  [[0,-47.8,hint(-47.8,0)],[br*.36,-47.9,-ruecken(-48)+.5],[br*.72,-48.3,Math.min(hinten(-48.3,br*.72),-Math.max(ruecken(-48)-2,arm+LUFT))],[br*1.02,-49.2,-arm-LUFT]]];
 const y2=-47.8,y1=ob+L;for(let r=3;r<RE;r++){const v=(r-2)/(RE-3),y=y2+(y1-y2)*v;reihen.push(xs.map(a=>[br*a*(1.02+.16*v),y-a*a*.4,-(ruecken(y)+1.1*v)*(1-a*a)-(arm+LUFT+.9*v)*a*a]))}
 for(const R of reihen)for(let c=0;c<SP;c++){const a=Math.abs(c-3),q=R[a];P.push([c<3?-q[0]:q[0],q[1],q[2]])}return{P,sx,arm,L}}

// ══════ Tuch ══════
class Tuch{constructor(B){const S=B.umhang,{P,sx,arm}=S,{m}=B,mass=koerperMass(B);this.S=S;this.sx=sx;this.arm=arm;this.x=new Float64Array(N*3);this.v=new Float64Array(N*3);this.alt=new Float64Array(N*3);
  const G=this.G=[],bind=(a,b,k,d)=>G.push([a*3,b*3,Math.hypot(...P[a].map((v,i)=>v-P[b][i])),k,d,a<SP*2?0:1,b<SP*2?0:1]),i=(c,r)=>r*SP+c;
  for(let r=1;r<RE;r++)for(let c=0;c<SP;c++){if(r>1){bind(i(c,r-1),i(c,r),1,Z.druck);if(c<SP-1)bind(i(c,r),i(c+1,r),1,Z.druck);if(c<SP-1){bind(i(c,r-1),i(c+1,r),Z.schraeg,Z.schraeg*.4);bind(i(c+1,r-1),i(c,r),Z.schraeg,Z.schraeg*.4)}if(r>2)bind(i(c,r-2),i(c,r),Z.biege*.5,Z.biege);if(c<SP-2)bind(i(c,r),i(c+2,r),Z.biege,Z.biege)}}
  this.GI=Int32Array.from(G.flatMap(q=>[q[0],q[1]]));this.GF=Float64Array.from(G.flatMap(q=>{const w=q[5]+q[6];return w?[q[2],q[3],q[4],q[5]/w,q[6]/w]:[0,0,0,0,0]}));
  // Längstes Maß jeder Bahn ab der Schulter: so dehnt sich nichts, auch wenn er rennt oder stürzt
  this.lang=P.map((_,k)=>{let l=0;for(let j=k;j>=SP*2;j-=SP)l+=Math.hypot(...P[j].map((v,c)=>v-P[j-SP][c]));return l*1.02});
  // Rumpf je Punkt Höhe von −56 bis −16: halbe Breite, vorn, hinten
  this.M=[];for(let y=-56;y<=-16;y++){const q=mass(Math.min(y,-24)),f=cl((y+28)/10,0,1);this.M.push([q[0]+(y>-29?.6+f*.9:0),q[1]+(y>-29?.5+f*.8:0),q[2]+(y>-29?.5+f*.6:0)])}
  this.bein=(4.7+.6*m.bmk)*(.6+.4*m.bthin)+(B.beinR.p||B.beinL.p?.7:0);this.ua=Math.max(...B.armR.F.v,...B.armR.F.r)*.9+Math.max(B.armR.p,B.armL.p);this.nackt=B.rock.nackt;this.unten=B.rock.bis}
 // Körper als Zahlenreihe: Brust und Becken (Ort, Achsen), dann Schulter, Ellbogen, Hand, Hüfte, Knie, Fuß je Seite
 koerper(s){const A=s.A,R=s.R,L=[...A.brust,...R.brust.flat(),...A.becken,...R.becken.flat()];for(const G of['R','L'])for(const n of['schulter','ellbogen','hand','huefte','knie','fuss'])L.push(...A[n+G]);return L}
 // Stelle der ruhenden Figur → Raum: oben mit der Brust, unten mit dem Becken
 ort(C,p,o,out){const g=glatt((-31-p[1])/11);for(let i=0;i<3;i++)out[o+i]=g*(C[i]+C[3+i]*p[0]+C[6+i]*(p[1]-CY)+C[9+i]*p[2])+(1-g)*(C[12+i]+C[15+i]*p[0]+C[18+i]*(p[1]+30)+C[21+i]*p[2])}
 fest(C,out,boden){const P=this.S.P,q=[0,0,0];for(let r=0;r<2;r++)for(let c=0;c<SP;c++){const k=r*SP+c,p=P[k],a=Math.abs(c-3)/3,s=c<3?-1:1,o=24+(c<3?0:18);/* hebt sich die Schulter (Atem, Schreck, Ausholen), geht das Tuch dort mit */
   const w=c===3?0:r?a*a:a*a*.3;for(let i=0;i<3;i++)q[i]=p[i];if(w){const d=[0,0,0];for(let i=0;i<3;i++)for(let j=0;j<3;j++)d[i]+=(C[o+j]-C[j])*C[3+i*3+j];q[0]+=w*cl(d[0]-s*this.sx,-2,2);q[1]+=w*cl(d[1]-1,-3.5,1.5);q[2]+=w*cl(d[2]+.4,-2.5,2.5)}
   const n=k*3;for(let i=0;i<3;i++)out[n+i]=C[i]+C[3+i]*q[0]+C[6+i]*(q[1]-CY)+C[9+i]*q[2];if(r&&a>.5)this.stab(out,n,C,o,this.arm+LUFT*.5);if(out[n+1]>boden-.6)out[n+1]=boden-.6}}
 // aus einem runden Stab (Arm, Bein) herausschieben. C[o…] = Anfang, C[o+3…] = Ende
 stab(x,n,C,o,r,r2=r,weit=9){let a=0,l=0;for(let i=0;i<3;i++){const e=C[o+3+i]-C[o+i];a+=(x[n+i]-C[o+i])*e;l+=e*e}a=cl(a/(l||1),0,1);const R=r+(r2-r)*a;let d=0;const q=this.q;for(let i=0;i<3;i++){q[i]=x[n+i]-C[o+i]-(C[o+3+i]-C[o+i])*a;d+=q[i]*q[i]}if(d>=R*R||d<1e-6)return false;d=Math.sqrt(d);const f=Math.min(R-d,weit)/d;for(let i=0;i<3;i++)x[n+i]+=q[i]*f;return true}
 // aus Rumpf und Rock heraus. Der Rock ist so weit wie in F3.knochen
 rumpf(x,n,C,a3=0){const px=x[n],py=x[n+1],pz=x[n+2];let a=px-C[0],b=py-C[1],c=pz-C[2];const y1=a*C[6]+b*C[7]+c*C[8]+CY,x1=a*C[3]+b*C[4]+c*C[5],z1=a*C[9]+b*C[10]+c*C[11];a=px-C[12];b=py-C[13];c=pz-C[14];const y0=a*C[18]+b*C[19]+c*C[20]-30,x0=a*C[15]+b*C[16]+c*C[17],z0=a*C[21]+b*C[22]+c*C[23],g=glatt((-31-(y0+y1)/2)/11),y=y0+(y1-y0)*g,X=x0+(x1-x0)*g,ZZ=z0+(z1-z0)*g;
  /* Er bleibt ein Umhang: nie nach vorn auf die Brust und nie über den Kopf, auch nicht im Sturz */const vz=ZZ-(a3*2.2-4),hy=-57-y;if(vz>0||hy>0){const e=-cl(vz,0,1.1),f=cl(hy,0,1.1);for(let j=0;j<3;j++)x[n+j]+=e*(C[21+j]+(C[9+j]-C[21+j])*g)+f*(C[18+j]+(C[6+j]-C[18+j])*g);if(vz>1.1)return true}
  if(y<-56||y>this.unten+1.5)return false;
  const f=cl(y+56,0,39.999),i=f|0,h=f-i,A=this.M[i],B=this.M[i+1];let w=A[0]+(B[0]-A[0])*h,V=A[1]+(B[1]-A[1])*h,H=A[2]+(B[2]-A[2])*h;
  if(y>-28){const D=this.D;for(let s=0;s<2;s++){const o=s*6,k=cl((y-D[o+1])/((D[o+4]-D[o+1])||1),0,1),bx=D[o]+(D[o+3]-D[o])*k,bz=D[o+2]+(D[o+5]-D[o+2])*k,d=this.bein;w=Math.max(w,Math.abs(bx)+d-.7);V=Math.max(V,bz+d+.5);H=Math.max(H,d-bz+.4)}const ro=this.rock,u=cl((y+28)/9,0,1)**1.3;/* der Rock schwingt selbst (leben.js) */w=Math.min(w,14)+Math.abs(ro[0])*u*1.8;V=Math.min(V,12.5);H=Math.min(H,13)+Math.max(0,-ro[1])*u}
  w+=LUFT;H+=LUFT;V+=LUFT;const T=ZZ>0?V:H;if(X>=w||X<=-w||ZZ>=T||ZZ<=-T)return false;const ex=y>-28?3:2.25/* der Rock ist eckiger */,e=(Math.abs(X/w)**ex+Math.abs(ZZ/T)**ex)**(1/ex);if(e>=1)return false;let dx,dz;if(e<.55&&Math.abs(X)<w*.8){/* tief drin: zum Rücken hinaus */dx=0;dz=-H*(1-Math.abs(X/w)**ex)**(1/ex)-ZZ}else{dx=X/e-X;dz=ZZ/e-ZZ}
  for(let j=0;j<3;j++)x[n+j]+=dx*(C[15+j]+(C[3+j]-C[15+j])*g)+dz*(C[21+j]+(C[9+j]-C[21+j])*g);return true}
 // ein Bild weiter. s = {R, A} aus skelett(), rock = Schwung des Rocksaums aus leben.js, wind in Punkten je Sekunde, boden = Höhe des Sandes
 schritt(s,dt=1/60,wind=[0,0,0],boden=3){const x=this.x,v=this.v,alt=this.alt,P=this.S.P;let C1=this.koerper(s),C0=this.C;this.q??=[0,0,0];this.rock=s.rock||[0,0];
  if(!C0||Math.hypot(C1[0]-C0[0],C1[1]-C0[1],C1[2]-C0[2])>30){/* neu oder versetzt */C0=C1;for(let k=0;k<N;k++)this.ort(C1,P[k],k*3,x);v.fill(0);if(!this.ruht){this.ruht=true;this.C=C1;for(let i=0;i<70;i++)this.schritt(s,dt,wind,boden);this.ruht=false}}
  const n=Z.teile,h=dt/n,fe=new Float64Array(SP*6),C=new Float64Array(60),da=Math.exp(-Z.daempf*h),lim=boden-.6,GI=this.GI,GF=this.GF,GN=GI.length>>1;
  for(let t=1;t<=n;t++){for(let i=0;i<60;i++)C[i]=C0[i]+(C1[i]-C0[i])*t/n;const bd=[0,1,2].map(i=>(C1[i]-C0[i])/n);
   // Hüften und Knie in Maßen des Beckens, für die Weite des Rocks
   const D=this.D??=new Float64Array(12);for(let q=0;q<2;q++)for(let j=0;j<2;j++){const o=24+q*18+9+j*3;for(let i=0;i<3;i++)D[q*6+j*3+i]=(C[o]-C[12])*C[15+i*3]+(C[o+1]-C[13])*C[16+i*3]+(C[o+2]-C[14])*C[17+i*3];D[q*6+j*3+1]-=30}
   this.fest(C,fe,boden);for(let i=0;i<SP*6;i++)x[i]=fe[i];
   // Luft: quer zum Tuch bremst und trägt sie stark, längs kaum
   for(let r=2;r<RE;r++)for(let c=0;c<SP;c++){const k=(r*SP+c)*3,l=c?k-3:k,m=c<SP-1?k+3:k,o=k-SP*3,u=r<RE-1?k+SP*3:k,ax=x[m]-x[l],ay=x[m+1]-x[l+1],az=x[m+2]-x[l+2],bx=x[u]-x[o],by=x[u+1]-x[o+1],bz=x[u+2]-x[o+2];let nx=by*az-bz*ay,ny=bz*ax-bx*az,nz=bx*ay-by*ax;const w=Math.hypot(nx,ny,nz)||1;nx/=w;ny/=w;nz/=w;
    const rx=wind[0]*Z.wind-v[k],ry=wind[1]*Z.wind-v[k+1],rz=wind[2]*Z.wind-v[k+2],q=(rx*nx+ry*ny+rz*nz)*(1-Math.exp(-Z.zieh*h)),g=1-Math.exp(-Z.gleit*h);
    v[k]=(v[k]+nx*q+rx*g)*da;v[k+1]=(v[k+1]+ny*q+ry*g)*da+Z.schwere*h;v[k+2]=(v[k+2]+nz*q+rz*g)*da}
   for(let i=SP*6;i<N*3;i++){alt[i]=x[i];x[i]+=v[i]*h}
   for(let l=0;l<Z.laeufe;l++){for(let g=0,i=0,j=0;g<GN;g++,i+=2,j+=5){const a=GI[i],b=GI[i+1],r0=GF[j],dx=x[b]-x[a],dy=x[b+1]-x[a+1],dz=x[b+2]-x[a+2],e=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6,f=(e-r0)/e*(e>r0?GF[j+1]:GF[j+2]),p=f*GF[j+3],q=f*GF[j+4];x[a]+=dx*p;x[a+1]+=dy*p;x[a+2]+=dz*p;x[b]-=dx*q;x[b+1]-=dy*q;x[b+2]-=dz*q}
    for(let k=SP*2;k<N;k++){const o=k*3,a=(SP+k%SP)*3,dx=x[o]-x[a],dy=x[o+1]-x[a+1],dz=x[o+2]-x[a+2],e=Math.sqrt(dx*dx+dy*dy+dz*dz),L=this.lang[k];if(e>L){const f=L/e;x[o]=x[a]+dx*f;x[o+1]=x[a+1]+dy*f;x[o+2]=x[a+2]+dz*f}}
    for(let k=SP*2;k<N;k++){const o=k*3,vx=x[o],vy=x[o+1],vz=x[o+2];let an=false;
     if(x[o+1]<lim-.8||l===0&&alt[o+1]<lim-.8){/* unter dem Liegenden bleibt es einfach am Boden */for(let q=0;q<2;q++){const j=24+q*18;an=this.stab(x,o,C,j,this.arm+LUFT*.4,this.ua+LUFT*.6+.6,Z.schub)||an;an=this.stab(x,o,C,j+3,this.ua+LUFT*.6,2.6+LUFT*.6,Z.schub)||an;if(k>=SP*5){an=this.stab(x,o,C,j+9,this.bein+LUFT*.5,this.bein*.8+LUFT*.5)||an;an=this.stab(x,o,C,j+12,this.bein*.8+LUFT*.5,3+LUFT*.5)||an}}an=this.rumpf(x,o,C,Math.abs(k%SP-3))||an/* zuletzt: Klemmt es zwischen Arm und Rücken, gewinnt der Rücken */}
     /* Herausgeschoben werden macht keinen Schwung, sonst federte das Tuch am Körper */if(an){alt[o]+=(x[o]-vx)*Z.still;alt[o+1]+=(x[o+1]-vy)*Z.still;alt[o+2]+=(x[o+2]-vz)*Z.still}
     if(l===Z.laeufe-1&&an)for(let i=0;i<3;i++)alt[o+i]+=(x[o+i]-alt[o+i]-bd[i])*Z.reib;
     if(x[o+1]>lim){x[o+1]=lim;if(l===Z.laeufe-1){alt[o]+=(x[o]-alt[o])*.9;alt[o+2]+=(x[o+2]-alt[o+2])*.9;alt[o+1]=lim}}}}
   for(let i=SP*6;i<N*3;i++)v[i]=cl((x[i]-alt[i])/h,-420,420)}
  this.C=C1;return Float32Array.from(x)/* eigenes Feld je Bild: Abläufe werden auch vorausgerechnet */}}
F3.Umhangtuch=Tuch;

// ══════ Fläche am Mann ══════
const falte=(s,r)=>{const f=glatt((r-1.6)/4.5)*Z.tiefe,w=Math.PI*2*(s*Z.falten+.12);return f*(.5-.5*Math.cos(w))};
function baue(B){const{n,m}=B,mass=koerperMass(B),mt=m.umhang;if(!mt)return;const S=B.umhang=schnitt(B,mt),A=UM[mt.pattern]||UM[0],{P,L}=S,at=(s,r)=>{const c=cl((s+1)*3,0,5.999),i=c|0,f=c-i,q=cl(r,0,RE-1.001),j=q|0,g=q-j,a=P[j*SP+i],b=P[j*SP+i+1],d=P[(j+1)*SP+i],e=P[(j+1)*SP+i+1];return[0,1,2].map(k=>(a[k]*(1-f)+b[k]*f)*(1-g)+(d[k]*(1-f)+e[k]*f)*g)},
  H={tuch:n.stoff('umhang',reihe(mt.color,dunkel(mt.color,.28),.16)),innen:n.stoff('umhanginnen',reihe(dunkel(mt.color,.46),dunkel(mt.color,.6),.05)),borte:n.stoff('umhangborte',reihe(mt.trim,dunkel(mt.trim,.28),.16)),L,mt,kante:1.7,ruhe:at};
 // Reihen und Spalten: außen von −1 nach 1, innen zurück, ein geschlossener flacher Schlauch
 const Q=20,ZE=[0,.5,1,1.5,2,2.5,3,3.5,4,4.5,5,5.5,6,6.5,7,7.5,8],weg=[0];for(let i=1;i<ZE.length;i++)weg.push(weg[i-1]+Math.hypot(...at(0,ZE[i]).map((v,k)=>v-at(0,ZE[i-1])[k])));const lang=weg.at(-1),halb=r=>{let l=0;for(let i=0;i<12;i++)l+=Math.hypot(...at(-1+i/6,r).map((v,k)=>v-at(-1+(i+1)/6,r)[k]));return l/2},HB=ZE.map(halb),breit=Math.max(...HB),tw=Math.ceil(breit*2)*4,
  spalte=j=>j<=Q?[-1+2*j/Q,1]:[1-2*(j-Q)/Q,-1];
 n.flaeche({name:'umhang',gruppe:11,licht:4,kn:KN},ZE.length,Q*2,(i,j)=>{const[s,se]=spalte(j),r=ZE[i],e=.02;return{p:[(s+1)*3,r,se],n:[0,0,1],f:[falte(s,r),(falte(s+e,r)-falte(s-e,r))/(6*e),(falte(s,r+e)-falte(s,r-e))/(2*e)]}},weg.map(v=>v*2),tw,(z,a)=>{
  const aussen=a<.5,s=aussen?-1+4*a:3-4*a,i=Math.min(ZE.length-2,z|0),f=z-i,hb=HB[i]+(HB[i+1]-HB[i])*f,oben=weg[i]+(weg[i+1]-weg[i])*f,x=s*hb,p={s,x,rand:hb-Math.abs(x),oben,ab:lang-oben,lang,aussen};
  // Saum: ausgefranst wie in 2D, mal fehlt ein Zahn, mal ein halber
  const zahn=Math.floor((x+60)/2.3);if(p.ab<[0,1.9,.4,1.5,0,1.1,2][((zahn*5)%7+7)%7])return null;
  const q=aussen&&A.mal?.(p,H);if(q!==undefined&&q!==false)return q;
  if(p.oben>1.8&&(p.rand<H.kante||p.ab<H.kante+1.3))return[aussen?H.borte:H.innen,p.ab<.9?1:0];
  if(!aussen)return[H.innen,0];
  // Falten wie in 2D: dunkle Keile in den Tälern, die nach unten breiter werden, rechts davon ein weicher Rand, links am Grat ein Licht
  const pe=hb/Z.falten,w=(((s*Z.falten+.12)%1+1.5)%1-.5)*pe,u=oben/lang,d=.35+.75*u;if(u>.09){if(Math.abs(w)<d)return[H.tuch,2];if(w>0&&w<d+.9)return[H.tuch,1];if(u<.84&&u>.14&&Math.abs(w+pe*.36)<.5)return[H.tuch,3]}return[H.tuch,0]});
 // Kragen wie in 2D (Z.kragen): liegt vorn auf beiden Schultern, frei am Hals, unten eine dunkle Kante. Sitzt fest auf der Brust
 const KR=[-55.6,-55,-54,-53,-52,-51.1,-50.3,-50.2],weit=y=>3+(y+55.4)*.85,kr=y=>{const d=y<-50.25&&y>-55.5?1.15:.2,q=mass(y),b=Math.max(q[0]+d,S.sx+.6-Math.max(0,-51.6-y)*1.75)/* reicht bis auf den Ansatz des Arms */;return[b,b,q[1]+d,q[2]+d*.6]};
 n.schlauch({name:'umhangkragen',gruppe:11,licht:4,kn:K.brust},KR.map(y=>({c:[0,y,0],r:kr(y),u:y,e:2.25})),q=>{if(q.v<-.15)return null;const x=Math.abs(q.s)*kr(q.u)[0],w=weit(q.u);if(q.v>0&&x<w)return null;return[H.tuch,q.u>-51?2:x<w+1&&q.v>.3?1:q.u<-54?3:0]},32);
 // Schließen an beiden Schultern
 const M=n.fleck(['aab','abc','bcc'],{a:[H.borte,fest(0)],b:[H.borte,fest(1)],c:[H.borte,fest(3)]}),sy=-51.4;for(const s of[-1,1]){const q=kr(sy),x=weit(sy)+.2;B.zier.push({p:[s*x,sy,q[2]*(1-Math.min(1,x/q[0])**2.25)**(1/2.25)+.3],nor:F3.norm([s*.3,-.2,.9]),x:[1,0,0],muster:M,ax:1.5,ay:1.5,kurz:.75,gruppe:11})}
 A.bau?.(B,H);
 (B.haengt??=[]).umhang=()=>new Tuch(B)}
(F3.ZUSATZ??=[]).push(baue);

// ══════ Knoten für den Grafikchip ══════ aus der Bewegung (P.leben.umhang) oder, bei gestellter Haltung, einmal ausgehängt und gemerkt
const kn=F3.knochen,RUHE=new WeakMap();
const gestellt=(m,P)=>{let M=RUHE.get(m);if(!M)RUHE.set(m,M=new Map());const k=JSON.stringify([P.ganz,P.becken,P.brust,P.armR,P.armL,P.beinR,P.beinL,P.umhangWind,P.skelett&&P.skelett.A]);let q=M.get(k);if(q)return q;const g=m.gross||1,k0=kn(m,{...P,leben:null},{dreh:0}),A={},R={};for(const n in k0.A)A[n]=k0.ort(k0.A[n]).map(v=>v/g);for(const n of['brust','becken'])R[n]=k0.VR[n].map(a=>a.map(v=>v/g));
 const T=new Tuch(m.B);let x;for(let i=0;i<150;i++)x=T.schritt({A,R},1/60,P.umhangWind||[0,0,0]);const W=F3.lage(...(P.ganz?.dreh||[])),wo=P.ganz?.p||[0,0,0];q=new Float32Array(N*3);for(let i=0;i<N;i++){const d=[0,1,2].map(c=>x[i*3+c]-wo[c]);for(let c=0;c<3;c++)q[i*3+c]=F3.dot(W[c],d)}if(M.size>60)M.clear();M.set(k,q);return q};
F3.knochen=(m,P,sicht)=>{const k=kn(m,P,sicht);if(!m.B.umhang||P.nurHelm)return k;const x=P.leben?.umhang||gestellt(m,P),U=new Float32Array(N*3);for(let i=0;i<N;i++)U.set(k.ort([x[i*3],x[i*3+1],x[i*3+2]]),i*3);k.umhang=U;return k};

// ══════ Muster Stufe 1 bis 10: Tuch mit Borte ══════ mehr als das, was baue von selbst malt, braucht es nicht
UM[0]={};
})();
