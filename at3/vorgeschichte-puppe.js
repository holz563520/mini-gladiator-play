'use strict';
// WAS DIE DATEI TUT: Gliederpuppe der Vorgeschichte (INTRO_FAHRPLAN.md, VB5-3), window.VGPUPPE: eine 1.0-Figur, die im Raum wirklich fallen, liegen, sich abstützen, aufstehen und sich drehen kann, von jeder Seite gesehen.
// · puppe(gladiator,{…}) nimmt die Originalfigur EINMAL in ruhiger Haltung ab (VGDREH.koerper: dieselben Punkte wie in der Kreisfahrt) und verteilt die Punkte auf 14 Knochen. Danach kostet eine neue Haltung kein Neuzeichnen mehr:
//   Liegen, Knien und Stürze sind nur noch Knochenwinkel. Nichts wird neu gemalt, Gesicht, Lumpen, Rüstung sind Punkt für Punkt die von 1.0. Die Füße (in 1.0 von der Seite gemalt) zeigen nach vorn.
// · spur([[t,{…}],…],puppe) = Bewegung aus Schlüsselbildern, dazwischen weiche Kurven (VG.bahn). Hände und Füße sind Orte im Raum (h/f: [x,y,z] an der Brust bzw. am Becken, mit true dahinter = fester Ort in der Welt):
//   steht ein Fuß in zwei Bildern am selben Ort, kann er nicht rutschen. Ellbogen und Knie rechnet die Puppe selbst.
// · Licht in festen Stufen (STUFEN), kein Verlauf. boden, ring, himmel, dunst = Platz ringsum mit völlig freier Kamera; bild() = Kamera mit beliebiger Drehung um die Blickachse (die Welt kippt), scharf bei 0° und 90°.
// Maße: ein Mann rund 90 hoch, y nach oben, die Puppe schaut nach +z (dreh = 0) und dreht sich mit dreh nach +x.
(()=>{
const VG=window.VG,{cl,sm,mix,hsh,mk,bahn}=VG,D=window.VGDREH,R=window.VGRAUM,PI=Math.PI;
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47);
// ---------- Rechnen: Lage = [9 Zahlen Drehung zeilenweise, 3 Zahlen Ort] ----------
const eins=()=>[1,0,0,0,1,0,0,0,1,0,0,0];
function mal(a,b,o=new Array(12)){for(let i=0;i<3;i++){const x=a[i*3],y=a[i*3+1],z=a[i*3+2];o[i*3]=x*b[0]+y*b[3]+z*b[6];o[i*3+1]=x*b[1]+y*b[4]+z*b[7];o[i*3+2]=x*b[2]+y*b[5]+z*b[8];o[9+i]=x*b[9]+y*b[10]+z*b[11]+a[9+i];}return o;}
const pkt=(m,x,y,z)=>[m[0]*x+m[1]*y+m[2]*z+m[9],m[3]*x+m[4]*y+m[5]*z+m[10],m[6]*x+m[7]*y+m[8]*z+m[11]],ri=(m,x,y,z)=>[m[0]*x+m[1]*y+m[2]*z,m[3]*x+m[4]*y+m[5]*z,m[6]*x+m[7]*y+m[8]*z];
// Drehung: erst seitlich neigen (rol, + nach +x), dann vor (nei, + nach vorn), dann drehen (dreh, + von +z nach +x)
function lage(dreh,nei,rol,x=0,y=0,z=0){const c=Math.cos(dreh),s=Math.sin(dreh),a=Math.cos(nei),b=Math.sin(nei),e=Math.cos(rol),f=Math.sin(rol);
 return [c*e-s*b*f,c*f+s*b*e,s*a, -a*f,a*e,-b, -s*e-c*b*f,-s*f+c*b*e,c*a, x,y,z];}
const norm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];},kreuz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],skal=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
// Achsen eines Glieds: hoch = gegen die Gliedrichtung, vorn möglichst nah an v
function achsen(hoch,v){const y=norm(hoch),z=norm(plus(v,y,-skal(v,y))),x=kreuz(y,z);return [x[0],y[0],z[0],x[1],y[1],z[1],x[2],y[2],z[2]];}
// ruhende Achsen A0 am Punkt p0 → neue Achsen A1 am Punkt p1
function von(A0,p0,A1,p1){const o=new Array(12);for(let i=0;i<3;i++)for(let j=0;j<3;j++)o[i*3+j]=A1[i*3]*A0[j*3]+A1[i*3+1]*A0[j*3+1]+A1[i*3+2]*A0[j*3+2];for(let i=0;i<3;i++)o[9+i]=p1[i]-(o[i*3]*p0[0]+o[i*3+1]*p0[1]+o[i*3+2]*p0[2]);return o;}
// zwei Glieder: Gelenk dazwischen; pol = wohin es zeigt. Zu weit weg: gestreckt, das Ende bleibt zurück
function knick(a,z,l1,l2,pol){let d=minus(z,a),l=Math.hypot(...d);const M=l1+l2-.05,mi=Math.abs(l1-l2)+2;const e=l>M?M:l<mi?mi:l;d=l>.001?[d[0]/l,d[1]/l,d[2]/l]:[0,-1,0];const q=(l1*l1-l2*l2+e*e)/(2*e),h=Math.sqrt(Math.max(0,l1*l1-q*q)),p=norm(plus(pol,d,-skal(pol,d)));return {g:[a[0]+d[0]*q+p[0]*h,a[1]+d[1]*q+p[1]*h,a[2]+d[2]*q+p[2]*h],e:plus(a,d,e),v:p,fehl:l-e};}

// ---------- Licht: feste Stufen, kühl im Schatten ----------
const STUFEN={grau:[[.36,.39,.5],[.5,.53,.62],[.66,.68,.74],[.83,.84,.86],[1.0,.99,.96],[1.13,1.11,1.06]]};
const TAFEL=new Map();function tafeln(name){let t=TAFEL.get(name);if(!t){const s=STUFEN[name];t={n:s.length,r:new Uint8Array(s.length*256),g:new Uint8Array(s.length*256),b:new Uint8Array(s.length*256)};s.forEach((k,i)=>{for(let v=0;v<256;v++){t.r[i<<8|v]=Math.min(255,v*k[0]);t.g[i<<8|v]=Math.min(255,v*k[1]);t.b[i<<8|v]=Math.min(255,v*k[2]);}});TAFEL.set(name,t);}return t;}

// ---------- Malen und Schatten einer Punktwolke an Knochen ----------
// Für die Gliederpuppe und für die Tiere (vorgeschichte-tier.js): GR = Gruppen von Punkten je Knochenpaar, M = Lage je Knochen; W bekommt malen und schatten
function maler(W,GR,M,o){
 // Malen. o: licht (Richtung zur Sonne), stufen, ohne = Menge von Knochennamen, hell = Stufen mehr oder weniger
 const TT=[0,0,0],m1=new Float64Array(12),m2=new Float64Array(12);
 const nachKamera=(P,m,o2)=>{const {ca,sa,cp,sp,C}=P;for(let j=0;j<4;j++){const i=j<3?j:9,a=j<3?m[j]:m[9]-C[0],b=j<3?m[3+j]:m[10]-C[1],c=j<3?m[6+j]:m[11]-C[2],h=a*sa+c*ca;void i;o2[j]=a*ca-c*sa;o2[4+j]=b*cp-h*sp;o2[8+j]=-(h*cp+b*sp);}return o2;};// Zeilen: rechts, oben, Tiefe
 W.malen=(P,o2)=>{const T=tafeln(o2.stufen||'grau'),TR=T.r,TG=T.g,TB=T.b,nS=T.n-1,{w,h,c:C,z:ZB,f,cx,cy}=P,LI=o2.licht,aus=o2.ohne,he=o2.hell||0,nah=o2.nah||6,dicht=o2.dicht||.88,/* Größe naher Punkte: mehr = keine Löcher, weniger = schärfer */mi=P.ort(...W.jetzt.becken,[0,0,0])[2],fein=f/Math.max(20,mi)/1.5*W.gr,schritt=Math.max(o2.schritt||1,fein<.62?3:fein<1.02?2:1),/* o2.schritt: große Tiere kommen auch in der Nähe mit jedem zweiten Punkt aus */fk=(schritt>1?1.25*schritt**.5:1.3)*W.gr*(o.fett||1);
  /* nächste Knochen zuerst */for(const e of GR){const m=M[e.a],q=e.x.length>>1;e.t=P.ort(m[0]*e.x[q]+m[1]*e.y[q]+m[2]*e.z[q]+m[9],m[3]*e.x[q]+m[4]*e.y[q]+m[5]*e.z[q]+m[10],m[6]*e.x[q]+m[7]*e.y[q]+m[8]*e.z[q]+m[11],TT)[2];/* ganz neben dem Bild: weglassen */if(!e.rad){let d=0;for(let i=0;i<e.k;i+=7)d=Math.max(d,Math.hypot(e.x[i]-e.x[q],e.y[i]-e.y[q],e.z[i]-e.z[q]));e.rad=d*1.25+3;}const rp=e.t>1?e.rad*f/e.t*1.25:0;e.weg=e.t<-e.rad||e.t>e.rad*1.5&&(TT[0]+rp<0||TT[0]-rp>w||TT[1]+rp<0||TT[1]-rp>h);}GR.sort((a,b)=>a.t-b.t);
  for(const e of GR){if(e.weg||aus&&aus.has(e.a))continue;const A=M[e.a],B2=M[e.b],a=nachKamera(P,A,m1),b=e.m?nachKamera(P,B2,m2):null,X0=e.x,Y0=e.y,Z0=e.z,N=e.n,c=e.c,wt=e.w,lx=LI[0]*A[0]+LI[1]*A[3]+LI[2]*A[6],ly=LI[0]*A[1]+LI[1]*A[4]+LI[2]*A[7],lz=LI[0]*A[2]+LI[1]*A[5]+LI[2]*A[8],klinge=e.a===(o.klinge??13),fe=e.a===2?fk*(o.kopfGr||1):fk;
   /* Kamera aus Sicht des Knochens: abgewandte Punkte fallen vor jeder weiteren Rechnung weg */const qx=P.C[0]-A[9],qy=P.C[1]-A[10],qz=P.C[2]-A[11],kx=A[0]*qx+A[3]*qy+A[6]*qz,ky=A[1]*qx+A[4]*qy+A[7]*qz,kz=A[2]*qx+A[5]*qy+A[8]*qz,gr0=-.2*Math.sqrt(kx*kx+ky*ky+kz*kz),a0=a[0],a1=a[1],a2=a[2],a3=a[3],a4=a[4],a5=a[5],a6=a[6],a7=a[7],a8=a[8],a9=a[9],a10=a[10],a11=a[11];
   const kz2=e.k;for(let i=0;i<kz2;i+=schritt){const x=X0[i],y=Y0[i],z=Z0[i],j=i*3,nx=N[j],ny=N[j+1],nz=N[j+2];if(!klinge&&(nx||ny||nz)&&nx*(kx-x)+ny*(ky-y)+nz*(kz-z)<gr0)continue;let Z=a8*x+a9*y+a10*z+a11,xr=a0*x+a1*y+a2*z+a3,yr=a4*x+a5*y+a6*z+a7;
    if(b){const q2=wt[i],r=1-q2;Z=Z*r+q2*(b[8]*x+b[9]*y+b[10]*z+b[11]);xr=xr*r+q2*(b[0]*x+b[1]*y+b[2]*z+b[3]);yr=yr*r+q2*(b[4]*x+b[5]*y+b[6]*z+b[7]);}if(Z<nah)continue;
    const q=f/Z,g2=Math.ceil(q*(q>5?fe*dicht:fe)/1.5),X=(cx+xr*q-g2*.5+.5)|0,Y=(cy-yr*q-g2*.5+.5)|0;const innen=X>=0&&Y>=0&&X+g2<=w&&Y+g2<=h;if(!innen&&(X+g2<=0||Y+g2<=0||X>=w||Y>=h))continue;
    let t0=0;if(innen){t0=Y*w+X;/* sicher verdeckt: gar nicht erst beleuchten */if(Z>=ZB[t0]&&Z>=ZB[t0+g2-1]&&(g2===1||Z>=ZB[t0+(g2-1)*w]&&Z>=ZB[t0+(g2-1)*(w+1)]))if(g2<3||g2<8&&Z>=ZB[t0+(g2>>1)*(w+1)])continue;}
    const l=nx||ny||nz?nx*lx+ny*ly+nz*lz:ly*.8;let n=((l*.5+.5)*nS*.95+he+(g2<4?BAY[(Y&3)*4+(X&3)]*.35:0)+.35)|0;n=(n<0?0:n>nS?nS:n)<<8;const k3=c[i],col=0xff000000|TB[n|k3>>16&255]<<16|TG[n|k3>>8&255]<<8|TR[n|k3&255];
    if(innen&&g2<3){if(Z<ZB[t0]){ZB[t0]=Z;C[t0]=col;}if(g2===2){if(Z<ZB[t0+1]){ZB[t0+1]=Z;C[t0+1]=col;}t0+=w;if(Z<ZB[t0]){ZB[t0]=Z;C[t0]=col;}if(Z<ZB[t0+1]){ZB[t0+1]=Z;C[t0+1]=col;}}continue;}
    const x1=X<0?0:X,x2=X+g2>w?w:X+g2,y2=Y+g2>h?h:Y+g2;for(let v=Y<0?0:Y;v<y2;v++)for(let u=x1,t=v*w+x1;u<x2;u++,t++)if(Z<ZB[t]){ZB[t]=Z;C[t]=col;}}}};
 // Schatten in ein Feld (siehe Schatten)
 W.schatten=(f,LI,aus)=>{const s=f.s,n=f.n,kx=LI[0]/LI[1],kz=LI[2]/LI[1],d=f.d;for(const e of GR){if(aus&&aus.has(e.a))continue;const m=M[e.a];for(let i=0;i<e.k;i+=5){const x=e.x[i],y=e.y[i],z=e.z[i],Y=m[3]*x+m[4]*y+m[5]*z+m[10];if(Y<-1)continue;const a=((m[0]*x+m[1]*y+m[2]*z+m[9]-Y*kx-f.x)/s+n/2)|0,b=((m[6]*x+m[7]*y+m[8]*z+m[11]-Y*kz-f.z)/s+n/2)|0;if(a>0&&b>0&&a<n-1&&b<n-1){const j=b*n+a;d[j]=d[j+1]=d[j+n]=d[j+n+1]=1;}}}};
}
// ---------- Puppe ----------
const KN=['becken','brust','kopf','oaL','uaL','oaR','uaR','osL','usL','osR','usR','fuL','fuR','waffe'],NR=Object.fromEntries(KN.map((k,i)=>[k,i]));
const RUHE={m:{x:22.7,y:-25.2},o:{x:-23.8,y:-25.2},a:-1.57};// Arme gestreckt schräg nach unten, Klinge senkrecht nach oben
// o: stufe, saat, kopfVon (Kopf einer anderen Puppe, z. B. mit Helm), kopfGr (vergrößert), farbe(c,x,y,z,ebene) → neue Farbe oder 0 = Punkt weg
function puppe(g,o={}){const f=window.VGBEW.neu(g,{stufe:o.stufe||2,saat:o.saat??5,tempo:0});f.haltung(RUHE);if(o.schmerz)f.a.facePain=1;for(let i=0;i<70;i++){if(o.schmerz)f.a.facePain=1;f.schritt(1/60);}
 const k=D.koerper(g,f.a,{trocken:true,nackt:!!o.glatt});k.fassen();const q=k.merken(),O=q.ort,vn=q.von,v3=p=>[p.x,p.y,0];
 // Gelenke in Ruhe. Beine: Mittellinie jeder Seite aus den Punkten selbst
 const mitte=(seite,y0,y1)=>{let s=0,n=0;for(let i=vn[0];i<vn[1];i++)if(q.Py[i]>y0&&q.Py[i]<y1&&(q.Px[i]>TR)===(seite>0)){s+=q.Px[i];n++;}return n?s/n:seite*7;};
 let TR=0;{let a=1e9,b=-1e9;for(let i=vn[0];i<vn[1];i++)if(q.Py[i]<9&&q.Py[i]>6){a=Math.min(a,q.Px[i]);b=Math.max(b,q.Px[i]);}TR=(a+b)/2;}
 const S=O.sr.y/57.6,KY=16.4*S,HY=31*S,J={hueL:[-4.6*S,HY,0],hueR:[4.6*S,HY,0],knL:[mitte(-1,KY-2,KY+2),KY,0],knR:[mitte(1,KY-2,KY+2),KY,0],knoeL:[mitte(-1,5.5*S,8*S),4.4*S,0],knoeR:[mitte(1,5.5*S,8*S),4.4*S,0],schL:v3(O.sl),schR:v3(O.sr),haL:v3(O.hl),haR:v3(O.hr),taille:[0,38*S,0],hals:[0,O.sr.y+8.5*S,0]};
 J.elL=J.schL.map((v,i)=>(v+J.haL[i])/2);J.elR=J.schR.map((v,i)=>(v+J.haR[i])/2);
 const len=(a,b)=>Math.hypot(...minus(J[a],J[b])),L={oa:len('schL','elL'),ua:len('elL','haL'),os:len('hueL','knL'),us:len('knL','knoeL')},LR={oa:len('schR','elR'),ua:len('elR','haR'),os:len('hueR','knR'),us:len('knR','knoeR')};
 // Punkte verteilen: Knochen a, Knochen b, Anteil b
 const G=new Map(),SCHON=new Set(),dazu=(a,b,w,x,y,z,nx,ny,nz,c)=>{/* fast gleiche Punkte (Naht zwischen Vorder- und Rückbild) nur einmal */const dk=((Math.floor(x*1.5+.05)+256)*512+Math.floor(z*1.5+.05)+256)*512+Math.floor(y*1.5+.05)+(a===13?512*512*600:0);if(SCHON.has(dk)&&a!==2&&a!==11&&a!==12)return;SCHON.add(dk);const id=w>.02&&b!==a?a*16+b:a*17,e=G.get(id)||(G.set(id,{a,b,w:[],x:[],y:[],z:[],n:[],c:[]}),G.get(id));{/* dunkelgrüne Umrisslinie von 1.0 wird dunkelbraun */const r=c&255,g2=c>>8&255;if(r<66&&g2>=r+2&&g2<80&&(c>>16&255)<74)c=0xff1c222b;}e.w.push(id===a*17?0:w);e.x.push(x);e.y.push(y);e.z.push(z);e.n.push(nx,ny,nz);e.c.push(c);};
 const ebene=(li,Q,von2)=>{const P2=Q||q,V=von2||vn;for(let i=V[li];i<V[li+1];i++){let x=P2.Px[i],y=P2.Py[i],z=P2.Pz[i],nx=P2.Nx[i],nz=P2.Nz[i],c=P2.Pc[i];if(o.farbe){c=o.farbe(c,x,y,z,li);if(!c)continue;}
   if(li===0){const R2=x>TR,s=R2?1:0,os=R2?NR.osR:NR.osL,us=R2?NR.usR:NR.usL,fu=R2?NR.fuR:NR.fuL,kn=R2?J.knoeR:J.knoeL;if(y<4.6*S){/* Fuß: von der Seite gemalt, hier nach vorn gedreht */const dx=x-kn[0];x=kn[0]-z*.86;z=dx*.95+1.2;const t=nx;nx=-nz;nz=t;dazu(fu,fu,0,x,y,z,nx,0,nz,c);}
     else if(y<KY+4)dazu(us,os,sm((y-KY+4)/8),x,y,z,nx,0,nz,c);else dazu(os,NR.becken,sm((y-HY+4)/7)*.8,x,y,z,nx,0,nz,c);void s;}
   else if(li===1){if(y<31*S){const os=x>0?NR.osR:NR.osL;dazu(NR.becken,os,cl((31*S-y)/(11*S))*.62*cl(Math.abs(x)/5),x,y,z,nx,0,nz,c);}else dazu(NR.becken,NR.brust,sm((y-33*S)/(13*S)),x,y,z,nx,0,nz,c);}
   else if(li===2){const k2=o.kopfGr||1;if(k2!==1){x=O.kopf.x+(x-O.kopf.x)*k2;y=O.kopf.y+(y-O.kopf.y)*k2+(o.kopfHub||0);z*=k2;}dazu(NR.kopf,NR.kopf,0,x,y,z,nx,0,nz,c);}
   else if(li===3||li===4){const rr=li===4,s=rr?J.schR:J.schL,h=rr?J.haR:J.haL,oa=rr?NR.oaR:NR.oaL,ua=rr?NR.uaR:NR.uaL,vx=h[0]-s[0],vy=h[1]-s[1],u=((x-s[0])*vx+(y-s[1])*vy)/(vx*vx+vy*vy);z-=mix(0,rr?9.5:-2,sm(cl(u)*1.15));
     if(u<.12)dazu(oa,NR.brust,sm((.12-u)/.2)*.7,x,y,z,nx,0,nz,c);else dazu(oa,ua,sm((u-.4)/.2),x,y,z,nx,0,nz,c);}
   else if(li>=6){const d=(x-O.hr.x)/.8;x=O.hr.x+d;z-=9.5+d*.44;dazu(NR.waffe,NR.waffe,0,x,y,z,nx,0,nz,c);}}};
 for(const li of [0,1,3,4])ebene(li);if(o.kopfVon){const e=o.kopfVon.roh;ebene(2,e,e.von);}else ebene(2);if(!o.ohneWaffe){ebene(6);ebene(7);}
 // Deckel: die Punkte bilden offene Röhren. Scheitel, Hals und Saum bekommen eine Fläche, sonst sieht man beim Fallen hinein
 const deckel=(li,oben,wohin,eck,dunkler,P2=q,V=vn)=>{const S2=new Map();for(let i=V[li];i<V[li+1];i++){if(P2.Pz[i]<-90)continue;const k2=Math.floor(P2.Px[i]*1.5+.01),e=S2.get(k2);const y=P2.Py[i];if(!e)S2.set(k2,{y,c:P2.Pc[i],z0:P2.Pz[i],z1:P2.Pz[i]});else{if(oben?y>e.y+.05:y<e.y-.05){e.y=y;e.c=P2.Pc[i];}e.z0=Math.min(e.z0,P2.Pz[i]);e.z1=Math.max(e.z1,P2.Pz[i]);}}
  const xs=[...S2.keys()],a=Math.min(...xs),b=Math.max(...xs),m=(a+b)/2,hb=(b-a)/2+.01;let z0=1e9,z1=-1e9;for(const e of S2.values()){z0=Math.min(z0,e.z0);z1=Math.max(z1,e.z1);}const zm=(z0+z1)/2,hz=(z1-z0)/2,zahl=new Map();let haupt=0,hz2=0;for(const e of S2.values()){const n=(zahl.get(e.c)||0)+1;zahl.set(e.c,n);if(n>hz2){hz2=n;haupt=e.c;}}for(const [k2,e] of S2){const t=Math.pow(Math.max(0,1-Math.pow(Math.abs((k2-m)/hb),2/eck)),eck/2)*hz;let c=li===2&&oben?haupt:e.c;if(dunkler)c=0xff000000|((c>>16&255)*dunkler|0)<<16|((c>>8&255)*dunkler|0)<<8|((c&255)*dunkler|0);for(let z=-t;z<=t;z+=.6)wohin((k2+.5)/1.5,e.y,z+zm,c);}};
 {const kq=o.kopfVon?o.kopfVon.roh:q,k2=o.kopfGr||1,kp=(x,y,z,c)=>dazu(NR.kopf,NR.kopf,0,O.kopf.x+(x-O.kopf.x)*k2,O.kopf.y+(y-O.kopf.y)*k2+(o.kopfHub||0),z*k2,0,0,0,c);deckel(2,true,kp,.7,0,kq,kq.von);deckel(2,false,kp,.7,.6,kq,kq.von);
  deckel(1,true,(x,y,z,c)=>dazu(NR.brust,NR.brust,0,x,y,z,0,0,0,c),.75,.8);deckel(1,false,(x,y,z,c)=>dazu(NR.becken,NR.becken,0,x,y+3,z,0,0,0,c),.75,.45);}
 const GR=[...G.values()].map(e=>({a:e.a,b:e.b,m:e.w.some(v=>v>0),k:e.x.length,w:Float32Array.from(e.w),x:Float32Array.from(e.x),y:Float32Array.from(e.y),z:Float32Array.from(e.z),n:Float32Array.from(e.n),c:Uint32Array.from(e.c)}));
 const gr=o.gr||1;if(gr!==1){for(const e of GR)for(const f2 of [e.x,e.y,e.z])for(let i=0;i<f2.length;i++)f2[i]*=gr;for(const n in J)J[n]=J[n].map(v=>v*gr);for(const l of [L,LR])for(const n in l)l[n]*=gr;for(const n of ['kopf','brust'])O[n]={x:O[n].x*gr,y:O[n].y*gr};}
 const W={g,roh:q,J,S,gr,HY:HY*gr,O,GR,n:GR.reduce((a,e)=>a+e.k,0),M:KN.map(eins),jetzt:{},fehl:{}},M=W.M;
 const A0={};for(const [n,a,b] of [['oaL','schL','elL'],['uaL','elL','haL'],['oaR','schR','elR'],['uaR','elR','haR'],['osL','hueL','knL'],['usL','knL','knoeL'],['osR','hueR','knR'],['usR','knR','knoeR']])A0[n]=[achsen(minus(J[a],J[b]),[0,0,1]),J[a]];
 // Der Ellbogen schlägt nie um: zeigt der Arm fast in seine Beugerichtung, wäre sie unbestimmt. Darum dreht sie sich je Bild höchstens ein Stück weiter; bei einem Schnitt (Hand springt) gilt sie sofort
 const LETZT={};function ruhig(s,a,h,w){const d=norm(minus(h,a)),z=norm(plus(w,d,-skal(w,d))),l=LETZT[s];let v=z;if(l&&Math.hypot(...minus(l.h,h))<26){const u=norm(plus(l.v,d,-skal(l.v,d))),c=skal(u,z),W2=Math.acos(cl(c,-1,1)),m=.22+.1*cl(1-Math.abs(skal(norm(w),d)));if(W2>m){let q=plus(z,u,-c);if(Math.hypot(...q)<.05)q=kreuz(d,u);q=norm(q);v=[0,1,2].map(i=>u[i]*Math.cos(m)+q[i]*Math.sin(m));}}LETZT[s]={v,h:h.slice()};return v;}
 // Haltung einnehmen: p = Zahlen wie aus spur()
 W.rumpf=p=>{const be=mal(lage(p.dreh,p.nei,p.rol,p.x,p.y,p.z),[1,0,0,0,1,0,0,0,1,0,-W.HY,0]),dr=(m,q2,a,b,c)=>mal(m,mal(lage(a,b,c,q2[0],q2[1],q2[2]),[1,0,0,0,1,0,0,0,1,-q2[0],-q2[1],-q2[2]])),br=dr(be,J.taille,p.bd,p.bn,p.br),ko=dr(br,J.hals,p.kd,p.kn,p.kr);return {be,br,ko};};
 /* Sohle: wie tief die Füße in Ruhe unter 0 gemalt sind; darum steht die ganze Puppe so viel höher */W.sohle=0;for(const e of GR)if(e.a===11||e.a===12)for(const y of e.y)W.sohle=Math.max(W.sohle,-y);W.sohle*=.8;const PRUEF=GR.filter(e=>e.a<3);
 W.stelle=p0=>{const H=W.sohle,p={...p0,y:p0.y+H,hLy:p0.hLy+H*.6,hRy:p0.hRy+H*.6,fLy:p0.fLy+H,fRy:p0.fRy+H},{be,br,ko}=W.rumpf(p);M[0]=be;M[1]=br;M[2]=ko;W.p=p;const Z=W.jetzt;
  const arm=(s,r,len2,n1,n2,h)=>{const a=pkt(br,...J['sch'+s]),wunsch=ri(br,(r?1:-1)*(.55+(p['ea'+s]||0)),-.35+(p['eh'+s]||0),-.9+(p['ev'+s]||0)),pol=ruhig(s,a,h,wunsch),q2=knick(a,h,len2.oa,len2.ua,pol),v=q2.v.map(x=>-x);M[n1]=von(...A0['oa'+s],achsen(minus(a,q2.g),v),a);M[n2]=von(...A0['ua'+s],achsen(minus(q2.g,q2.e),v),q2.g);Z['sch'+s]=a;Z['el'+s]=q2.g;Z['ha'+s]=q2.e;W.fehl['h'+s]=q2.fehl;return [M[n2],v,norm(minus(q2.e,q2.g))];};
  arm('L',0,L,3,4,[p.hLx,p.hLy,p.hLz]);const [,,ur]=arm('R',1,LR,5,6,[p.hRx,p.hRy,p.hRz]);
  {/* Klinge: wa 0 = in Verlängerung des Unterarms, PI/2 = quer dazu nach vorn; wq = zur Seite */const v=ri(M[6],0,0,1),s=ri(M[6],1,0,0),wa=p.wa,wq=p.wq,dir=norm([0,1,2].map(i=>ur[i]*Math.cos(wa)+v[i]*Math.sin(wa)*Math.cos(wq)+s[i]*Math.sin(wa)*Math.sin(wq)));/* kw > 0: Klinge zeigt in eine feste Richtung der Welt (kx,ky,kz), damit ein Hieb genau trifft */if(p.kw>0){const q=norm([0,1,2].map(i=>dir[i]*(1-p.kw)+[p.kx,p.ky,p.kz][i]*p.kw));dir[0]=q[0];dir[1]=q[1];dir[2]=q[2];}Z.klinge=dir;M[13]=von([1,0,0,0,1,0,0,0,1],J.haR,achsen(dir,plus(v,ur,-.3)),Z.haR);}
  const bein=(s,r,len2,n1,n2,n3,f)=>{const a=pkt(be,...J['hue'+s]),kn=J['knoe'+s][1],fl=lage(p['fd'+s],p['fn'+s],0),kz=ri(fl,0,kn,0),pol=ri(be,(r?1:-1)*(.12+(p['ka'+s]||0)),0,1),q2=knick(a,plus(f,kz),len2.os,len2.us,pol);M[n1]=von(...A0['os'+s],achsen(minus(a,q2.g),q2.v),a);M[n2]=von(...A0['us'+s],achsen(minus(q2.g,q2.e),q2.v),q2.g);const b=[...J['knoe'+s]];b[2]=0;fl[9]=q2.e[0]-(fl[0]*b[0]+fl[1]*b[1]);fl[10]=q2.e[1]-(fl[3]*b[0]+fl[4]*b[1]);fl[11]=q2.e[2]-(fl[6]*b[0]+fl[7]*b[1]);M[n3]=fl;Z['hue'+s]=a;Z['kn'+s]=q2.g;Z['fu'+s]=minus(q2.e,kz);W.fehl['f'+s]=q2.fehl;};
  bein('L',0,L,7,8,11,[p.fLx,p.fLy,p.fLz]);bein('R',1,LR,9,10,12,[p.fRx,p.fRy,p.fRz]);Z.kopf=pkt(ko,O.kopf.x,O.kopf.y,0);Z.brust=pkt(br,0,O.brust.y,0);Z.becken=pkt(be,0,W.HY,0);
  /* Boden: Rumpf und Kopf liegen auf, sie sinken nicht ein. Nur wenn etwas tief genug hängt, hebt sich die ganze Puppe um das fehlende Stück */if(p.y<W.HY*.8+H&&!o.schwebt){let mi=0;for(const e of PRUEF){const m=M[e.a];for(let i=0;i<e.k;i+=11){const y=m[3]*e.x[i]+m[4]*e.y[i]+m[5]*e.z[i]+m[10];if(y<mi)mi=y;}}W.hub=mi<-1.2?-1.2-mi:0;if(W.hub){for(const m of M)m[10]+=W.hub;for(const k in Z)if(k!=='klinge')Z[k][1]+=W.hub;}}else W.hub=0;return W;};
 maler(W,GR,M,o);
 // Kopf (oder andere Knochen) einer zweiten Abnahme als Wechselbild: W.gesicht='name' schaltet um
 const eigen=GR.filter(e=>e.a===2);W.wechsel=(name,V)=>{(W.koepfe??={ruhig:eigen})[name]=V.GR.filter(e=>e.a===2);};W.gesicht=name=>{if(W.kopfJetzt===name)return;W.kopfJetzt=name;const n=W.koepfe[name];for(let i=GR.length-1;i>=0;i--)if(GR[i].a===2)GR.splice(i,1);GR.push(...n);};
 return W;}
const menge=(...n)=>new Set(n.map(k=>NR[k]));

// ---------- Bewegung aus Schlüsselbildern ----------
// Schlüssel: x,y,z Becken (y in Ruhe = puppe.HY), dreh, nei, rol, b = [vor,seit,dreh] Brust, k = [vor,seit,dreh] Kopf, hL/hR, fL/fR = [x,y,z(,true)], fd/fn = Fuß gedreht/geneigt ([L,R]), wa, wq Klinge, eL/eR = [auf,hoch,vor] Ellbogen, kL/kR Knie nach außen.
// Was fehlt, bleibt wie im vorigen Bild
function spur(W,LI){let S={x:0,y:W.HY,z:0,dreh:0,nei:0,rol:0,b:[0,0,0],k:[0,0,0],hL:[-5,-27,6],hR:[5,-27,6],fL:[-8,0,0,true],fR:[8,0,0,true],fd:null,fn:null,wa:1.6,wq:0,eL:[0,0,0],eR:[0,0,0],kL:0,kR:0};
 const K=LI.map(([t,n])=>{if(('fL' in n||'fR' in n)&&!('fn' in n))n={...n,fn:null};S={...S,...n};const p={x:S.x,y:S.y,z:S.z,dreh:S.dreh,nei:S.nei,rol:S.rol,bn:S.b[0],br:S.b[1],bd:S.b[2]||0,kn:S.k[0],kr:S.k[1],kd:S.k[2]||0,wa:S.wa,wq:S.wq,kaL:S.kL,kaR:S.kR},{be,br}=W.rumpf(p);
  for(const s of ['L','R']){const h=S['h'+s],f=S['f'+s],a=W.J['sch'+s],q=h[3]?h:pkt(br,a[0]+h[0],a[1]+h[1],a[2]+h[2]),u=f[3]?f:pkt(be,f[0],W.HY+f[1],f[2]),i=s==='L'?0:1;p['h'+s+'x']=q[0];p['h'+s+'y']=q[1];p['h'+s+'z']=q[2];p['f'+s+'x']=u[0];p['f'+s+'y']=u[1];p['f'+s+'z']=u[2];p['fd'+s]=S.fd?S.fd[i]:S.dreh;p['fn'+s]=S.fn?S.fn[i]:f[3]?0:S.nei;const e=S['e'+s];p['ea'+s]=e[0];p['eh'+s]=e[1];p['ev'+s]=e[2];}
  return [t,p];});const b=bahn(K),t1=K[K.length-1][0],t0=K[0][0];return t=>b(cl(t,t0,t1));}

// Gehen und Stehen: L, R = [[Aufsetzen, x, z],…] (der Fuß hebt sich dau Sekunden vorher und steht sonst fest), Becken und Knie folgen den Füßen. K = Schlüssel des Oberkörpers wie in spur, Hände immer an der Brust gemessen
function fuss(plan,t,dau,hoch){let i=0;while(i<plan.length-1&&t>=plan[i+1][0])i++;const a=plan[i],b=plan[i+1];if(b){const d=b[3]||dau;if(t>b[0]-d){const u=(t-b[0]+d)/d,k=sm(u);return [mix(a[1],b[1],k),Math.pow(Math.sin(PI*Math.pow(u,.9)),1.35)*(b[4]||hoch),mix(a[2],b[2],k),Math.sin(PI*u)*.5*(u<.5?1:-.35)];}}return [a[1],0,a[2],0];}
function gehend(W,o){let S={nei:0,rol:0,dreh:0,tief:0,b:[0,0,0],k:[0,0,0],hL:[-5,-27,6],hR:[5,-27,6],wa:1.6,wq:0,eL:[0,0,0],eR:[0,0,0],vx:0,vz:0};const g=W.gr,K=o.K.map(([t,n])=>{S={...S,...n};return [t,{nei:S.nei,rol:S.rol,dreh:S.dreh,tief:S.tief,bn:S.b[0],br:S.b[1],bd:S.b[2]||0,kn:S.k[0],kr:S.k[1],kd:S.k[2]||0,wa:S.wa,wq:S.wq,vx:S.vx,vz:S.vz,...Object.fromEntries(['L','R'].flatMap(s=>['x','y','z'].map((q,i)=>['r'+s+q,S['h'+s][i]*g]).concat(['a','h','v'].map((q,i)=>['e'+q+s,S['e'+s][i]]))))}];}),b=bahn(K),t0=K[0][0],t1=K[K.length-1][0],bl=31*g*.985;
 return t=>{const p=b(cl(t,t0,t1)),l=fuss(o.L,t,o.dau||.5,(o.hoch||6)*g),r=fuss(o.R,t,o.dau||.5,(o.hoch||6)*g),ab=Math.hypot(l[0]-r[0],l[2]-r[2])/2-5*g;p.x=(l[0]+r[0])/2+p.vx;p.z=(l[2]+r[2])/2+p.vz;p.y=Math.sqrt(Math.max(9,bl*bl-Math.max(0,ab)**2))-p.tief*g+Math.sin(t*2.2+(o.ph||0))*.25*g;p.bn+=Math.sin(t*2.2+(o.ph||0)+.6)*.012;p.fLx=l[0];p.fLy=l[1];p.fLz=l[2];p.fRx=r[0];p.fRy=r[1];p.fRz=r[2];p.fnL=l[3];p.fnR=r[3];p.fdL=p.fdR=p.dreh;p.kaL=p.kaR=o.breit||.1;
  const {br}=W.rumpf(p);for(const s of ['L','R']){const a=W.J['sch'+s],q=pkt(br,a[0]+p['r'+s+'x'],a[1]+p['r'+s+'y'],a[2]+p['r'+s+'z']);p['h'+s+'x']=q[0];p['h'+s+'y']=q[1];p['h'+s+'z']=q[2];}return p;};}

// ---------- Platz ----------
function schattenFeld(n=320,s=2){return {n,s,x:0,z:0,d:new Uint8Array(n*n),fest:null};}
// Boden bis zum Halbmesser RW: A = {bo, N, fein?} wie VGDREH.arena; nah(X,Z,k) darf die Helligkeit (0…256) ändern; S = schattenFeld
function boden(P,A,o={}){const {w,h,c,z:ZB,f,cx,cy,ca,sa,cp,sp}=P,{bo,N,fein}=A,S=o.schatten,CX=P.C[0],CZ=P.C[2],H=P.H,RW=o.radius||D.RW,nah=o.nah,hell=o.hell??1,sd=S&&S.d,sf=S&&S.fest,sn=S&&S.n,si=S&&1/S.s;
 for(let sy=0;sy<h;sy++){const vy=(cy-sy-.5)/f,dY=vy*cp-sp;if(dY>=-1e-4)continue;const s=-H/dY;if(s>1700)continue;const dd=(cp+vy*sp)*s,x0=CX-sa*dd,z0=CZ-ca*dd,k=s/f,ax=ca*k,az=-sa*k,Zt=s*1.012+.7,kh=hell*256|0,kd=kh*.6|0;let X=x0+(.5-cx)*ax,Z=z0+(.5-cx)*az,q=sy*w;
  const stufe=fein?k<fein.ab*.22?2:k<fein.ab?1:0:0;
  for(let sx=0;sx<w;sx++,X+=ax,Z+=az,q++){if(Zt>=ZB[q]||X*X+Z*Z>RW*RW)continue;let col;if(stufe===2)col=fein.d2[(((Z/fein.n)&255)<<8)+((X/fein.n)&255)];else if(stufe===1)col=fein.d1[(((Z/fein.m)&255)<<8)+((X/fein.m)&255)];else{const i=(X+N/2)|0,j=(Z+N/2)|0;col=i>=0&&j>=0&&i<N&&j<N?bo[j*N+i]:bo[0];}
   let k2=kh;if(nah)k2=nah(X,Z,k2);if(S){const a=((X-S.x)*si+sn/2)|0,b=((Z-S.z)*si+sn/2)|0;if(a>=0&&b>=0&&a<sn&&b<sn&&sd[b*sn+a])k2=k2*.6|0;}void sf;void kd;
   ZB[q]=Zt;c[q]=0xff000000|((Math.imul(col&0xff00ff,k2)>>>8)&0xff00ff)|(Math.imul(col>>>8&255,k2)&0xff00);}}}
// Rundbild (Muster 2048 × 256 aus VGDREH.arena) auf 32 Wandstücken: richtig bei jeder Neigung
function rundbild(A,RB=2700,RH=300){const c=mk(2048,256,{willReadFrequently:true}),g=c.getContext('2d'),im=g.createImageData(2048,256),d=new Uint32Array(im.data.buffer);for(let y=0;y<256;y++)for(let x=0;x<2048;x++)d[y*2048+x]=A.px[(x*RB/2048|0)*RH+(y*RH/256|0)];g.putImageData(im,0,0);return R.bild(c);}
const SEG=32;function ring(P,m,o={}){const r=o.radius||D.RW,H=o.hoehe||300,y0=o.y||0,{sa,ca}=P;for(let i=0;i<SEG;i++){const a=i/SEG*2*PI,b=(i+1)/SEG*2*PI,xa=Math.sin(a)*r,za=Math.cos(a)*r,xb=Math.sin(b)*r,zb=Math.cos(b)*r;/* hinter der Kamera */if((P.C[0]-xa)*sa+(P.C[2]-za)*ca<0&&(P.C[0]-xb)*sa+(P.C[2]-zb)*ca<0)continue;const u=i*64,ul=u,ur=u+63.99;/* lesbar: Schrift steht von innen richtig herum */R.flaeche(P,[[xa,y0,za],[xb,y0,zb],[xb,y0+H,zb],[xa,y0+H,za]],[[o.lesbar?2048-u-.01:ul,255.9],[o.lesbar?2048-u-64:ur,255.9],[o.lesbar?2048-u-64:ur,0],[o.lesbar?2048-u-.01:ul,0]],m,{beid:1,hell:o.hell?o.hell(a):1});}}
// Himmel aus einem Bild (256 × 256), viermal ringsum, unendlich weit
function himmel(P,m,o={}){const [x,y,z]=P.C,r=1000,u=o.unten??-140,ob=o.oben??1000,O={fest:9e8,beid:1};for(let k=0;k<4;k++){const w=k*PI/2+.3,c=Math.cos(w),s=Math.sin(w),V=(a,b)=>[x+a*c-r*s,y+b,z-a*s-r*c];R.flaeche(P,[V(-r,u),V(r,u),V(r,ob),V(-r,ob)],[[0,255.9],[255.9,255.9],[255.9,0],[0,0]],m,O);}/* größer als die Seiten: die stehen schräg dazu, sonst blieben Ecken offen */const q=r*1.5;R.flaeche(P,[[x-q,y+ob,z+q],[x+q,y+ob,z+q],[x+q,y+ob,z-q],[x-q,y+ob,z-q]],[[0,.5],[.4,.5],[.4,0],[0,0]],m,O);}
// Morgendunst: fünf feste Stufen nach der Entfernung, an den Grenzen gerastert. farbe [r,g,b], ab/bis Entfernung, stark = Anteil der letzten Stufe
function dunst(P,o){const {w,h,c,z}=P,N=5,TR=new Uint8Array(N*256+256),TG=new Uint8Array(N*256+256),TB=new Uint8Array(N*256+256),k=N/(o.bis-o.ab);for(let n=0;n<=N;n++)for(let v=0;v<256;v++){const a=n/N*o.stark;TR[n<<8|v]=v+(o.farbe[0]-v)*a;TG[n<<8|v]=v+(o.farbe[1]-v)*a;TB[n<<8|v]=v+(o.farbe[2]-v)*a;}
 for(let y=0,j=0;y<h;y++)for(let x=0;x<w;x++,j++){const Z=z[j];if(Z<o.ab||Z>1e7)continue;let n=((Z-o.ab)*k+BAY[(y&3)*4+(x&3)]*.7+.35)|0;if(n<=0)continue;if(n>N)n=N;n<<=8;const q=c[j];c[j]=0xff000000|TB[n|q>>16&255]<<16|TG[n|q>>8&255]<<8|TR[n|q&255];}}

// ---------- Kamera mit Drehung um die Blickachse ----------
// Drei kleine Bilder: gerade, quer (für 90°) und ein quadratisches dazwischen. So bleibt der Ausschnitt gleich, nichts wird aufgeblasen. nimm(kam) stellt P ein, zeig() legt es auf die Bühne
function bild(){const {B,G}=VG,PN=D.Puffer(),PQ=D.Puffer(),PS=D.Puffer();let P=PN,w0=180,h0=390,dreh=0,art='n';const b={get P(){return P;},get w(){return w0;},get h(){return h0;},
 nimm(k){const hoch=VG.hoch();w0=hoch?180:Math.round(180*B.W/B.H);h0=hoch?Math.round(180*B.H/B.W):180;dreh=VG.RUHIG?0:k.roll||0;/* kleinste Neigungen weglassen: gerade Bildpunkte sind schärfer und kosten halb so viel */if(Math.abs(dreh)<1)dreh=Math.sign(dreh)*Math.max(0,Math.abs(dreh)-.03);const a=Math.abs(Math.atan2(Math.sin(dreh),Math.cos(dreh))),br=(k.brenn||.93)*(hoch?h0:h0*1.22);let z=1;
  if(a<.004){art='n';P=PN;P.groesse(w0,h0);}else if(Math.abs(a-PI/2)<.004){art='q';P=PQ;P.groesse(h0,w0);}else{art='s';P=PS;/* so groß, wie der gedrehte Ausschnitt braucht, in Stufen */const s=Math.abs(Math.sin(dreh)),c=Math.abs(Math.cos(dreh)),gr=a<.13?1:a<.3?1.12:1.3,W=Math.ceil((w0*c+h0*s)/gr/16)*16+4,H=Math.ceil((w0*s+h0*c)/gr/16)*16+4;z=gr;if(P.w<W||P.h<H||P.w>W*1.6||P.h>H*1.6)P.groesse(W,H);}
  P.frei({brenn:1,...k});P.f=br/z;P.cx=P.w/2+(k.mx||0)*w0/z;P.cy=P.h/2+(k.my||0)*h0/z;b.z=z;P.z.fill(1e9);return P;},
 // x,y Ruckeln in Punkten; a = Deckkraft (Doppelbild)
 zeig(x=0,y=0,a=1){VG.flach();P.g.putImageData(P.im,0,0);b.leg(x,y,a);},
 leg(x=0,y=0,a=1,gr=1){const u=B.W/w0;G.imageSmoothingEnabled=false;G.globalAlpha=a;if(art==='n'){const r=x||y?8:0;G.drawImage(P.cv,Math.round(x-r),Math.round(y-r),B.W+2*r,B.H+2*r);}else{const c=Math.cos(dreh)*u*b.z*gr,s=Math.sin(dreh)*u*b.z*gr;G.setTransform(c,s,-s,c,B.W/2+x,B.H/2+y);G.drawImage(P.cv,-P.w/2,-P.h/2);}VG.flach();}};return b;}
// ---------- Schild: eigene Scheibe, nicht Teil der Puppe ----------
// schildMuster(item) = Vorder- und Rückseite aus 1.0; schild(P,mitte,richtung,halbmesser,{licht,vorn,hinten,rand,niete,fein})
function schildMuster(it){return [false,true].map(rear=>{const s=window.MG.shieldArt.sprite(it,{rear}),c=mk(32,32,{willReadFrequently:true});c.getContext('2d',{willReadFrequently:true}).drawImage(s.canvas,s.ox-s.hw-.5,s.oy-s.hw-.5,s.hw*2+2,s.hw*2+2,0,0,32,32);return R.bild(c);});}
function schild(P,m,n,r,o){const LI=o.licht,TAU=PI*2,A=norm(n),q=Math.abs(A[1])>.9?[0,0,1]:[0,1,0],u=norm(plus(q,A,-(q[0]*A[0]+q[1]*A[1]+q[2]*A[2]))),s=kreuz(u,A),e=(a,b,d)=>[0,1,2].map(i=>m[i]+u[i]*a*r+s[i]*b*r+A[i]*d*r),k=1.0;const L=A[0]*LI[0]+A[1]*LI[1]+A[2]*LI[2];
 for(const [d,hell] of [[.05,cl(.62+L*.5,.45,1.1)],[-.05,cl(.5-L*.4,.38,.95)]])R.flaeche(P,[e(-k,-k,d),e(-k,k,d),e(k,k,d),e(k,-k,d)],[[0,31.9],[31.9,31.9],[31.9,0],[0,0]],d>0?o.vorn:o.hinten,{beid:1,hell});
 const N=o.fein||20;for(let i=0;i<N;i++){const a=i/N*TAU,b=(i+1.05)/N*TAU;R.glied(P,e(Math.cos(a)*.97,Math.sin(a)*.97,0),e(Math.cos(b)*.97,Math.sin(b)*.97,0),r*.062,r*.062,i%5===2?o.niete:o.rand,LI,{glanz:1});}
 R.glied(P,e(0,0,.03),e(0,0,.14),r*.2,r*.14,o.rand,LI,{glanz:1});}
// ---------- Staub und Blut ----------
// wirf = Körner und Ballen am Boden, blut = Tropfen aus einer Wunde (fallen und bleiben kurz liegen), uhr(dt), malen(P). ballen/korn = je drei Farben
function staubfeld({korn,ballen,rot}){const TAU=PI*2,T0=[0,0,0],rnd=VG.rnd;let T=[];const f={leer(){T=[];},get zahl(){return T.length;},
 wirf(x,z,n,k,ri2=[0,0],y=1){for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(8,46)*k;T.push({x:x+Math.cos(a)*3,y,z:z+Math.sin(a)*3,vx:Math.cos(a)*v+ri2[0],vy:rnd(10,62)*k,vz:Math.sin(a)*v+ri2[1],g:rnd(.6,1.5),l:rnd(.35,.8),t:0,art:0});}for(let i=0;i<n/7;i++){const a=rnd(0,TAU),v=rnd(12,34)*k;T.push({x:x+Math.cos(a)*5,y:y+2,z:z+Math.sin(a)*5,vx:Math.cos(a)*v+ri2[0]*.6,vy:rnd(4,14)*k,vz:Math.sin(a)*v+ri2[1]*.6,g:rnd(5,10)*Math.sqrt(k),l:rnd(.5,.95),t:0,art:1});}},
 blut(p,n,v,streu=30){for(let i=0;i<n;i++)T.push({x:p[0],y:p[1],z:p[2],vx:v[0]*rnd(.3,1.1)+rnd(-streu,streu),vy:v[1]*rnd(.3,1.1)+rnd(-streu,streu),vz:v[2]*rnd(.3,1.1)+rnd(-streu,streu),g:rnd(.7,1.9),l:rnd(.6,1.5),t:0,art:2});},
 uhr(dt){for(const p of T){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.art===1){p.vx*=1-2.6*dt;p.vz*=1-2.6*dt;p.vy*=1-1.5*dt;}else p.vy-=230*dt;if(p.y<.4){p.y=.4;p.vy=0;const k=p.art===2?0:.8;p.vx*=k;p.vz*=k;}}T=T.filter(p=>p.t<p.l);},
 malen(P){for(const p of T){const u=p.t/p.l;if(p.art===1)wolke(P,p.x,p.y,p.z,p.g*.62,ballen[0],u,p.g*9);else D.punkt(P,p.x,p.y,p.z,Math.min(p.g,4*P.ort(p.x,p.y,p.z,T0)[2]/P.f),(p.art?rot:korn)[(p.g*7|0)%3]);}}};
 // Staubballen: sechs kleine volle Scheiben, die auseinandertreiben und schrumpfen; kein Raster, kein Schleier
 function wolke(P,x,y,z,r,fa0,u,saat){for(let i=0;i<6;i++){const a=hsh(i*3.1+saat)*TAU,d=r*(.35+u*.8)*hsh(i*7.3+saat),q=r*(.62-.1*(i%3))*Math.sin(PI*Math.min(1,.28+u*.72))*1.05;if(q<.5)continue;P.ort(x+Math.cos(a)*d,Math.max(q*.4,y+Math.sin(a)*d*.7),z+Math.sin(a*2)*d*.5,T0);const Z=T0[2];if(Z<34)continue;const s2=P.f/Z,n=Math.max(1,Math.min(26,Math.round(q*s2))),X0=Math.round(T0[0]),Y0=Math.round(T0[1]),{w,h,c,z:ZB}=P,fa=i%3===0?ballen[2]:fa0;for(let j=-n;j<=n;j++){const Y=Y0+j;if(Y<0||Y>=h)continue;const b=Math.sqrt(n*n-j*j)|0;for(let X1=Math.max(0,X0-b);X1<=Math.min(w-1,X0+b);X1++){const m=Y*w+X1;if(Z<ZB[m]){ZB[m]=Z;c[m]=j>n*.35?ballen[1]:fa;}}}}}
 return f;}
// ---------- Kampf: Schritte, Fall und Übergänge in einem ----------
const mischp=(a,b,k)=>{if(k<=0)return a;if(k>=1)return b;const o={...a};for(const n in b)o[n]=a[n]===undefined?b[n]:a[n]+(b[n]-a[n])*k;return o;};
// geh = gehend(…)-Angaben, fall = [ab, Dauer des Übergangs, Schlüsselbilder für spur]. Füße drehen sich nur, solange sie in der Luft sind
function kampf(W,o){const g=gehend(W,o),kd=o.K.reduce((L,[t,n])=>{L.push([t,{d:n.dreh??(L.length?L[L.length-1][1].d:0)}]);return L;},[]),dr=kd.length>1?bahn(kd):()=>kd[0][1],dAt=t=>dr(cl(t,kd[0][0],kd[kd.length-1][0])).d;
 const fd=(plan,t)=>{let i=0;while(i<plan.length-1&&t>=plan[i+1][0])i++;const a=dAt(plan[i][0]+.04),b=plan[i+1];if(!b)return a;const d=b[3]||o.dau||.5,z=dAt(b[0]+.04);return t>b[0]-d?mix(a,z,sm((t-b[0]+d)/d)):a;};
 const steht=t=>{const p=g(t);p.fdL=fd(o.L,t);p.fdR=fd(o.R,t);return p;};if(!o.fall)return steht;const [ab,da,K]=o.fall,s=spur(W,K);return t=>t<=ab?steht(t):t>=ab+da?s(t):mischp(steht(t),s(t),sm((t-ab)/da));}
// ---------- Mantel an der Puppe ----------
// Echtes Tuch (VGDREH.mantel) in der Welt statt um die Mitte: der Kragen sitzt auf den Schultern und macht jede Neigung und Drehung mit, der Stoff schwingt von selbst nach. uhr(dt,wind) nach W.stelle, malen(P,…) wie VGDREH.mantel
function umhang(W,stufe,o={}){const S=W.S*W.gr,an=(i,n)=>{const w=mix(-1.36,1.36,i/(n-1));return pkt(W.M[1],Math.sin(w)*13.4*S,W.J.schL[1]+(2.6-Math.abs(Math.sin(w))*2.2)*W.gr,(-Math.cos(w)*8.6+.6)*S);};
 const t=D.mantel(stufe,{laenge:o.laenge||0,runden:5,anker:an,stoss(x,y,z){/* Rumpf, Becken und Oberschenkel als Säulen, dem Körper nach gekippt */let r=null;const Z=W.jetzt;for(const [a,b,ra,rb] of [[Z.becken,Z.brust,9.6,10.4],[Z.hueL,Z.knL,6.2,5.4],[Z.hueR,Z.knR,6.2,5.4],[Z.knL,Z.fuL,5.2,4.6],[Z.knR,Z.fuR,5.2,4.6]]){const vx=b[0]-a[0],vy=b[1]-a[1],vz=b[2]-a[2],u=cl(((x-a[0])*vx+(y-a[1])*vy+(z-a[2])*vz)/(vx*vx+vy*vy+vz*vz+.01)),dx=x-a[0]-vx*u,dy=y-a[1]-vy*u,dz=z-a[2]-vz*u,q=mix(ra,rb,u)*S,l=dx*dx+dy*dy+dz*dz;if(l<q*q){const k=q/Math.sqrt(l+.001);x=a[0]+vx*u+dx*k;y=a[1]+vy*u+dy*k;z=a[2]+vz*u+dz*k;r=[x,y,z];}}return r;}});return t;}
// Klänge aller Kämpfe: stampf = schwerer Tritt oder Aufschlag, schwirr = etwas fliegt dicht vorbei
Object.assign(VG.EIGEN,{
 stampf(A,z,t,v){const o=A.createOscillator(),g=A.createGain(),s=A.createBufferSource(),f=A.createBiquadFilter(),h=A.createGain();o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(30,t+.22);g.gain.setValueAtTime(v*1.5,t);g.gain.exponentialRampToValueAtTime(.001,t+.42);o.connect(g);g.connect(z);o.start(t);o.stop(t+.45);s.buffer=VG.rauschen(A,.4);f.type='lowpass';f.frequency.setValueAtTime(1800,t);f.frequency.exponentialRampToValueAtTime(180,t+.2);h.gain.setValueAtTime(v*1.2,t);h.gain.exponentialRampToValueAtTime(.001,t+.3);s.connect(f);f.connect(h);h.connect(z);s.start(t);},
 schwirr(A,z,t,v){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=VG.rauschen(A,.6);f.type='bandpass';f.Q.value=1.6;f.frequency.setValueAtTime(260,t);f.frequency.linearRampToValueAtTime(900,t+.16);f.frequency.linearRampToValueAtTime(240,t+.36);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*1.6,t+.16);g.gain.linearRampToValueAtTime(0,t+.38);s.connect(f);f.connect(g);g.connect(z);s.start(t);}});
window.VGPUPPE={maler,achsen,von,knick,skal,schild,schildMuster,staubfeld,kampf,mischp,umhang,puppe,spur,gehend,fuss,menge,NR,KN,lage,mal,pkt,ri,norm,kreuz,plus,minus,schattenFeld,boden,rundbild,ring,himmel,dunst,bild,STUFEN,tafeln,BAY};
})();
