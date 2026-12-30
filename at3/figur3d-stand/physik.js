// WAS DIE DATEI TUT: KD3 (KAMPF3D_FAHRPLAN.md): die Physik des Körpers. 13 feste Teile mit Gewicht, 12 Gelenke mit Grenzen und Muskeln, Boden mit Reibung. Reine Rechnung ohne Browser, Bild, Uhr und Zufall: läuft in der Seite, in Node und auf einem eigenen Kern (Worker).
// Verfahren: feste kleine Zeitschritte, Orte und Drehungen werden direkt berichtigt (XPBD). Muskeln sind weiche Drehfedern mit Höchstkraft, Gelenkgrenzen sind hart. Achsen wie in form.js: x zu seiner Linken, y nach unten, z nach vorn.
// Körper k: Ort X[3k], Drehung Q[4k] (x,y,z,w), Tempo V, Drehtempo O. Was die Muskeln wollen, setzt muskeln.js: ziel (Drehung je Gelenk), kraft (0 bis 1 je Gelenk), F und M (Kräfte, die die Beine auf Rumpf und Becken geben), anker (stehende Füße).
(function(W){'use strict';
const TEIL=['becken','brust','kopf','oberarmR','unterarmR','oberarmL','unterarmL','schenkelR','wadeR','fussR','schenkelL','wadeL','fussL'],T=Object.fromEntries(TEIL.map((n,i)=>[n,i])),N=13,RAD=Math.PI/180;
// Gelenk: [Name, Art, Elternteil, Kind, Seite]
const GELENK=[['taille','taille',0,1,1],['hals','hals',1,2,1],['schulterR','schulter',1,3,-1],['ellbogenR','ellbogen',3,4,-1],['schulterL','schulter',1,5,1],['ellbogenL','ellbogen',5,6,1],['huefteR','huefte',0,7,-1],['knieR','knie',7,8,-1],['knoechelR','knoechel',8,9,-1],['huefteL','huefte',0,10,1],['knieL','knie',10,11,1],['knoechelL','knoechel',11,12,1]],G=Object.fromEntries(GELENK.map((g,i)=>[g[0],i])),NG=12;
const LANG={arm:14,bein:15.2,ruecken:9.8,hals:7,kopf:9.1,huefte:4.9};
// Schwerpunkt jedes Teils, gemessen vom Bezugspunkt der Zeichnung (Becken und Brust: be und br in form.js; Kopf: Mitte; Glieder und Fuß: ihr oberes Gelenk)
const MITTE=[[0,-2,0],[0,2,0],[0,0,0],[0,6.2,0],[0,8,0],[0,6.2,0],[0,8,0],[0,6.6,0],[0,6.6,0],[0,1.4,2],[0,6.6,0],[0,6.6,0],[0,1.4,2]];
const DICK=[8,8,8,3,3,3,3,4,3.4,3.4,4,3.4,3.4];// so dick ist jedes Teil an der Wand
const HAND=[0,6,0];// Mitte der Faust vom Schwerpunkt des Unterarms aus
const cl=(v,a,b)=>v<a?a:v>b?b:v;
// Länge wie Math.hypot in Node und Chrome, bis aufs letzte Bit, aber ohne den langsamen Aufruf (BF2-2). Damit rechnet jeder Browser gleich
const hyp2=(a,b)=>{a=Math.abs(a);b=Math.abs(b);const m=a>b?a:b;if(m===0)return 0;a/=m;b/=m;return Math.sqrt(a*a+b*b)*m};
const hyp3=(a,b,c)=>{a=Math.abs(a);b=Math.abs(b);c=Math.abs(c);const m=a>b?a>c?a:c:b>c?b:c;if(m===0)return 0;let n=a/m;const s=n*n;n=b/m;let t=n*n;const p=s+t,k=p-s-t;n=c/m;t=n*n-k;return Math.sqrt(p+t)*m};
const hyp4=(a,b,c,d)=>{a=Math.abs(a);b=Math.abs(b);c=Math.abs(c);d=Math.abs(d);let m=a>b?a:b;if(c>m)m=c;if(d>m)m=d;if(m===0)return 0;let n=a/m;const s=n*n;n=b/m;let t=n*n;const p=s+t;let k=p-s-t;n=c/m;t=n*n-k;const q=p+t;k=q-p-t;n=d/m;t=n*n-k;return Math.sqrt(q+t)*m};
// ── Drehungen ──
const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],qk=a=>[-a[0],-a[1],-a[2],a[3]],qn=a=>{const l=hyp4(a[0],a[1],a[2],a[3])||1;return[a[0]/l,a[1]/l,a[2]/l,a[3]/l]};
const qd=(q,v)=>{const x=q[0],y=q[1],z=q[2],w=q[3],a=2*(y*v[2]-z*v[1]),b=2*(z*v[0]-x*v[2]),c=2*(x*v[1]-y*v[0]);return[v[0]+w*a+y*c-z*b,v[1]+w*b+z*a-x*c,v[2]+w*c+x*b-y*a]};
const qa=(x,y,z,w)=>{const s=Math.sin(w/2);return[x*s,y*s,z*s,Math.cos(w/2)]},qv=r=>{const w=hyp3(r[0],r[1],r[2]);return w<1e-9?[0,0,0,1]:qa(r[0]/w,r[1]/w,r[2]/w,w)};
const qr=q=>{const s=q[3]<0?-1:1,l=hyp3(q[0],q[1],q[2]);if(l<1e-9)return[0,0,0];const w=2*Math.atan2(l,q[3]*s)*s/l;return[q[0]*w,q[1]*w,q[2]*w]};// Drehung → Achse mal Winkel
const qs=(a,b,u)=>{let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3],s=1;if(d<0){d=-d;s=-1}if(d>.9995)return qn([0,1,2,3].map(i=>a[i]+(b[i]*s-a[i])*u));const w=Math.acos(d),n=Math.sin(w),p=Math.sin((1-u)*w)/n,q=Math.sin(u*w)/n*s;return[0,1,2,3].map(i=>a[i]*p+b[i]*q)};
// aus Achsenkreuz [X,Y,Z] (Spalten)
const qR=R=>{const[a,b,c]=R,t=a[0]+b[1]+c[2];let q;if(t>0){const s=Math.sqrt(t+1)*2;q=[(b[2]-c[1])/s,(c[0]-a[2])/s,(a[1]-b[0])/s,s/4]}else if(a[0]>b[1]&&a[0]>c[2]){const s=Math.sqrt(1+a[0]-b[1]-c[2])*2;q=[s/4,(b[0]+a[1])/s,(c[0]+a[2])/s,(b[2]-c[1])/s]}else if(b[1]>c[2]){const s=Math.sqrt(1+b[1]-a[0]-c[2])*2;q=[(b[0]+a[1])/s,s/4,(c[1]+b[2])/s,(c[0]-a[2])/s]}else{const s=Math.sqrt(1+c[2]-a[0]-b[1])*2;q=[(c[0]+a[2])/s,(c[1]+b[2])/s,s/4,(a[1]-b[0])/s]}return qn(q)};
const Rq=q=>[qd(q,[1,0,0]),qd(q,[0,1,0]),qd(q,[0,0,1])];
// Zerlegen in Schwenk (Achse in x und z) und Drehung um den eigenen Knochen (y)
const zerlege=q=>{const l=Math.hypot(q[1],q[3]);if(l<1e-6)return{r:qr(q),d:0};const s=q[3]<0?-1:1,t=[0,q[1]/l*s,0,q[3]/l*s],r=qr(qm(q,qk(t)));return{r,d:2*Math.atan2(t[1],t[3])}};
const VZ=g=>g[1]==='taille'||g[1]==='hals'?-1:1;// Rumpf und Kopf sitzen oben auf ihrem Gelenk: nach vorn heißt dort andersherum
const ein=w=>{while(w>Math.PI)w-=2*Math.PI;while(w<-Math.PI)w+=2*Math.PI;return w};
// Gelenkstellung als Winkel in Grad: Scharnier {beuge, quer}, Kugel {vor, aus, dreh, voll: 1 = genau an der Grenze}
function winkel(g,q,L){const seite=g[4];if(g[1]==='ellbogen'||g[1]==='knie'){const v=g[1]==='knie'?-1:1,w=ein(2*Math.atan2(q[0],q[3]))*v,r=qm(qk(qa(1,0,0,w*v)),q);return{beuge:w/RAD,quer:2*Math.asin(Math.min(1,Math.hypot(r[0],r[1],r[2])))/RAD}}
 const{r,d}=zerlege(q),vor=r[0]*VZ(g)/RAD,aus=-r[2]*seite/RAD,dreh=ein(d)*seite/RAD,a=vor>0?L.vor:L.rueck,b=aus>0?L.aussen:L.innen,e=dreh>0?L.drehAus:L.drehEin;return{vor,aus,dreh,schwenk:Math.hypot(vor/a,aus/b),drehung:Math.abs(dreh)/e}}
// nächste erlaubte Stellung, null = schon erlaubt
function erlaubt(g,q,L){const seite=g[4];if(g[1]==='ellbogen'||g[1]==='knie'){const v=g[1]==='knie'?-1:1,w=ein(2*Math.atan2(q[0],q[3]))*v,m=w<-1.9?L.bis*RAD:cl(w,L.von*RAD,L.bis*RAD);return qa(1,0,0,m*v)}
 const{r,d}=zerlege(q),dr=ein(d)*seite,vor=r[0]*VZ(g),aus=-r[2]*seite,a=(vor>0?L.vor:L.rueck)*RAD,b=(aus>0?L.aussen:L.innen)*RAD,m=Math.hypot(vor/a,aus/b),e=cl(dr,-L.drehEin*RAD,L.drehAus*RAD);if(m<=1&&e===dr)return null;const f=m>1?1/m:1;return qm(qv([r[0]*f,0,r[2]*f]),qa(0,1,0,e*seite))}

// ══════ Ein Körper ══════ mann = {gewicht, fett, kraft (0 bis 100), sw Schulterbreite, frau, punkte: je Teil Stellen der Haut [x,y,z] vom Schwerpunkt aus, tiefe: [Brust, Becken] halbe Dicke, breite}
function koerper(mann,WE){const w=WE.welt,M=w.meter,n=WE.gewicht,fett=Math.max(0,(mann.fett||13)-13)*n.fett*mann.gewicht;
 const art=['becken','brust','kopf','oberarm','unterarm','oberarm','unterarm','schenkel','wade','fuss','schenkel','wade','fuss'];let sum=0;for(const a of art)sum+=n[a];
 const masse=art.map((a,i)=>(mann.gewicht-fett)*n[a]/sum+(i===0?fett*.6:i===1?fett*.4:0)),S=mann.breite||1;
 // Trägheit wie Quader (halbe Maße), kleine Teile etwas träger, damit nichts zittert
 const halb=[[9,8,6.5],[11,11,6.5],[7.5,9.5,7.5],[3.6,7.5,3.6],[3.2,8.5,3.2],[3.6,7.5,3.6],[3.2,8.5,3.2],[5,8.5,5],[3.8,8.5,3.8],[3.6,3,6.5],[5,8.5,5],[3.8,8.5,3.8],[3.6,3,6.5]],I=halb.map(([a,b,c],i)=>[b*b+c*c,a*a+c*c,a*a+b*b].map(v=>Math.max(masse[i],1.7)*v/3*(i===9||i===12?1.6:1.15)));
 const sw=mann.sw*(mann.frau?.95:1)-.3,H=LANG,weg=(i,p)=>[p[0]-MITTE[i][0],p[1]-MITTE[i][1],p[2]-MITTE[i][2]];
 const ANK=[[[0,-H.ruecken,0],[0,H.ruecken,0]],[[0,-H.hals,0],[0,H.kopf,0]],[[-sw,1,-.4],[0,0,0]],[[0,H.arm,0],[0,0,0]],[[sw,1,-.4],[0,0,0]],[[0,H.arm,0],[0,0,0]],[[-H.huefte,.6,0],[0,0,0]],[[0,H.bein,0],[0,0,0]],[[0,H.bein,0],[0,0,0]],[[H.huefte,.6,0],[0,0,0]],[[0,H.bein,0],[0,0,0]],[[0,H.bein,0],[0,0,0]]].map(([a,b],i)=>[weg(GELENK[i][2],a),weg(GELENK[i][3],b)]);
 const stark=WE.kraft.fest+WE.kraft.je*(mann.kraft??50),NM=M*M;
 const K={mann,WE,N,X:new Float64Array(N*3),Q:new Float64Array(N*4),V:new Float64Array(N*3),O:new Float64Array(N*3),masse,im:masse.map(m=>1/m),I,ii:I.map(v=>v.map(x=>1/x)),ANK,stark,sw,gesamt:masse.reduce((a,b)=>a+b,0),
  ziel:GELENK.map(()=>[0,0,0,1]),kraft:new Float64Array(NG).fill(1),LG:GELENK.map(g=>WE.gelenk[g[1]]),
  hoch:GELENK.map(g=>WE.gelenk[g[1]].kraft*stark*NM),hart:GELENK.map(g=>1/(WE.gelenk[g[1]].kraft*stark*NM/(WE.gelenk[g[1]].weich*RAD))),
  F:new Float64Array(N*3),M:new Float64Array(N*3),passiv:0,anker:[null,null],fuehre:[null,null],griff:[null,null],punkte:mann.punkte,weit:mann.punkte.map(L=>Math.max(...L.map(p=>Math.hypot(...p)))),beruehrt:new Float64Array(N),fehl:new Float64Array(NG)};
 // Teile, die nicht ineinander dürfen: Stab gegen Stab [Teil, von, bis, Radius]
 const r=mann.rumpf||{b:10,t:6.5,bb:9,bt:6.5},st=(i,a,b,rr)=>[i,weg(i,a),weg(i,b),rr],unter=s=>st(T['unterarm'+s],[0,2,0],[0,14.6,0],2.5),ober=s=>st(T['oberarm'+s],[0,9,0],[0,14,0],2.6),brust=v=>st(1,[v*(r.b-r.t),0,.4],[v*(r.b-r.t),10,.4],r.t),becken=v=>st(0,[v*Math.max(1.5,r.bb-r.bt),-9,.4],[v*Math.max(1.5,r.bb-r.bt),2,.4],r.bt);
 const sch=s=>st(T['schenkel'+s],[0,5,0],[0,15,0],3.1),wa=s=>st(T['wade'+s],[0,1,0],[0,14.6,0],2.7),fu=s=>st(T['fuss'+s],[0,1,-1.5],[0,1,6],2.5);K.paare=[[sch('R'),sch('L')],[wa('R'),wa('L')],[wa('R'),fu('L')],[fu('R'),wa('L')],[fu('R'),fu('L')]];
 for(const s of['R','L'])K.paare.push([unter(s),brust(-1)],[unter(s),brust(1)],[unter(s),becken(-1)],[unter(s),becken(1)],[ober(s),brust(s==='R'?-1:1)],[unter(s),sch(s)]);K.paare.push([unter('R'),unter('L')]);
 return K}

// ══════ Waffe in der rechten Hand (KD4d) ══════ sie ist ein eigenes Teil (Nummer 13) mit Gewicht. w = {kilo, sp: Schwerpunkt vor der Hand, laenge: Spitze vor der Hand, knauf, traeg: Trägheit quer, breite, kraft (Nm im Handgelenk), weich (Grad)}. y läuft die Klinge entlang, x zeigt zur Schneide
function bewaffne(K,w){const mehr=(a,n)=>{const b=new Float64Array(n);b.set(a);return b};K.N=14;K.X=mehr(K.X,42);K.V=mehr(K.V,42);K.O=mehr(K.O,42);K.F=mehr(K.F,42);K.M=mehr(K.M,42);K.Q=mehr(K.Q,56);K.beruehrt=mehr(K.beruehrt,14);K.masse=[...K.masse,w.kilo];K.im=[...K.im,1/w.kilo];const I=Array.isArray(w.traeg)?w.traeg:[w.traeg,w.traeg*.09,w.traeg*1.04],gl=w.glied??4/* Unterarm der Hand, die sie hält: 4 rechts, 6 links (Bogen, BF2-3e) */;K.I=[...K.I,I];K.ii=[...K.ii,I.map(v=>1/v)];
 K.punkte=[...K.punkte,[[0,w.laenge-w.sp,0],[0,-w.knauf-w.sp,0],[w.breite,4-w.sp,0],[-w.breite,4-w.sp,0],[0,8-w.sp,.8],[0,8-w.sp,-.8]]];K.weit=[...K.weit,w.laenge];const M=K.WE.welt.meter**2,st=K.stark;
 K.waffe={w,glied:gl,greift:true,griff:[0,-w.sp,0],q:[0,0,0,1],kraft:1,hoch:w.kraft*st*M,hart:w.weich*RAD/(w.kraft*st*M)};const uq=[0,1,2,3].map(c=>K.Q[4*gl+c]),h=qd(uq,HAND),q=qm(uq,qa(1,0,0,1.2)),m=qd(q,K.waffe.griff);for(let c=0;c<3;c++)K.X[39+c]=K.X[3*gl+c]+h[c]-m[c];for(let c=0;c<4;c++)K.Q[52+c]=K.waffe.q[c]=q[c];
 // nicht durch den eigenen Leib
 const seg=(i,a,b,r)=>[i,a.map((v,c)=>v-MITTE[i][c]),b.map((v,c)=>v-MITTE[i][c]),r],kl=[13,[0,7-w.sp,0],[0,w.laenge-2-w.sp,0],.7],rf=K.mann.rumpf||{b:10,t:6.5};K.paare.push([kl,seg(1,[0,0,.4],[0,10,.4],rf.t)],[kl,seg(2,[0,-1,0],[0,1.6,0],7)],[kl,seg(7,[0,4,0],[0,15,0],3.4)],[kl,seg(10,[0,4,0],[0,15,0],3.4)],[kl,seg(6,[0,1,0],[0,15,0],2.4)]);
 return K}

// ══════ Ein kleiner Zeitschritt ══════
function schritt(K,dt){const{X,Q,V,O,im,ii,masse,WE}=K,n=WE.zeit.teile,h=dt/n;for(let k=0;k<n;k++){if(K.vorher)K.vorher(h);teil(K,h)}
 for(let i=0;i<X.length;i++)if(!Number.isFinite(X[i]))throw Error('Rechnung entgleist')}
// KD4d: für zwei Männer, die sich berühren: ein einzelner kleiner Schritt, dazwischen rechnet kampf.js die Berührungen
const klein=(K,h)=>{if(K.vorher)K.vorher(h);teil(K,h)};
// Bewegungs- und Lageenergie: Ein Körper ohne Muskelkraft darf nie Schwung gewinnen
function energie(K){const{V,O,X,Q,I,masse}=K,g=K.WE.welt.schwere;let e=0,p=0;for(let i=0;i<N;i++){const j=3*i,w=qd([-Q[4*i],-Q[4*i+1],-Q[4*i+2],Q[4*i+3]],[O[j],O[j+1],O[j+2]]);e+=.5*masse[i]*(V[j]*V[j]+V[j+1]*V[j+1]+V[j+2]*V[j+2])+.5*(I[i][0]*w[0]*w[0]+I[i][1]*w[1]*w[1]+I[i][2]*w[2]*w[2]);p-=masse[i]*g*X[j+1]}return[e,p]}
function teil(K,h){const vor=K.passiv>0?energie(K):null;teil0(K,h);if(vor){const[e,p]=energie(K),darf=vor[0]+vor[1]-p+(1-K.passiv)*K.gesamt*40;if(e>darf&&e>1){const f=Math.sqrt(Math.max(0,darf)/e);for(let i=0;i<N*3;i++){K.V[i]*=f;K.O[i]*=f}}}}
// BF2-2: der innerste Rechenschritt ohne Zwischenlisten. Alles läuft über feste Zahlenfelder, darum wartet nichts auf den Müllsammler. Reihenfolge und Rundung jeder Rechnung sind genau die von vorher: tests/bf2-2.cjs vergleicht Bit für Bit mit dem gespeicherten Ablauf. Wer hier etwas ändert, ändert jede Bewegung
const _q=new Float64Array(4),_z=new Float64Array(4),_r=new Float64Array(3),_a=new Float64Array(3),_b=new Float64Array(3),_d=new Float64Array(3),_e=new Float64Array(3),_ra=new Float64Array(3),_rb=new Float64Array(3),_ia=new Float64Array(3),_ib=new Float64Array(3),_g=new Float64Array(3)/* Nachgiebigkeit, Grenze, Ergebnis */;
let X,Q,IM,II;
// Drehträgheit in Weltachsen anwenden: I⁻¹·v
function traege(i,v,o){const k=4*i,m=3*i,x=Q[k],y=Q[k+1],z=Q[k+2],w=Q[k+3],v0=v[0],v1=v[1],v2=v[2];let a=2*(z*v1-y*v2),b=2*(x*v2-z*v0),c=2*(y*v0-x*v1);const p=(v0+w*a-y*c+z*b)*II[m],q=(v1+w*b-z*a+x*c)*II[m+1],r=(v2+w*c-x*b+y*a)*II[m+2];a=2*(y*r-z*q);b=2*(z*p-x*r);c=2*(x*q-y*p);o[0]=p+w*a+y*c-z*b;o[1]=q+w*b+z*a-x*c;o[2]=r+w*c+x*b-y*a}
// Teil i um v (Achse mal Winkel) mal f weiterdrehen
function drehe(i,v,f){const k=4*i,a=Q[k],b=Q[k+1],c=Q[k+2],d=Q[k+3],r0=v[0]*f,r1=v[1]*f,r2=v[2]*f,x=a+.5*(r0*d+r1*c-r2*b),y=b+.5*(r1*d+r2*a-r0*c),z=c+.5*(r2*d+r0*b-r1*a),w=d-.5*(r0*a+r1*b+r2*c),l=hyp4(x,y,z,w)||1;Q[k]=x/l;Q[k+1]=y/l;Q[k+2]=z/l;Q[k+3]=w/l}
// Stelle L[n…] am Teil i in Weltrichtung → o
function stelle(i,L,n,o){const k=4*i,x=Q[k],y=Q[k+1],z=Q[k+2],w=Q[k+3],v0=L[n],v1=L[n+1],v2=L[n+2],a=2*(y*v2-z*v1),b=2*(z*v0-x*v2),c=2*(x*v1-y*v0);o[0]=v0+w*a+y*c-z*b;o[1]=v1+w*b+z*a-x*c;o[2]=v2+w*c+x*b-y*a}
// Lage von Teil b gegen Teil a → _q
function gegen(a,b){a*=4;b*=4;const x=-Q[a],y=-Q[a+1],z=-Q[a+2],w=Q[a+3],e=Q[b],f=Q[b+1],g=Q[b+2],h=Q[b+3];_q[0]=w*e+x*h+y*g-z*f;_q[1]=w*f-x*g+y*h+z*e;_q[2]=w*g+x*f-y*e+z*h;_q[3]=w*h-x*e-y*f-z*g}
// Drehung → Achse mal Winkel in _r
function achse(x,y,z,w){const s=w<0?-1:1,l=hyp3(x,y,z);if(l<1e-9){_r[0]=_r[1]=_r[2]=0;return}const f=2*Math.atan2(l,w*s)*s/l;_r[0]=x*f;_r[1]=y*f;_r[2]=z*f}
// was fehlt von Lage q (Feld ab n) bis zum Ziel z, als Achse mal Winkel in _r: z·q⁻¹
function fehlt(z,q,n){const x=z[0],y=z[1],c=z[2],w=z[3],e=-q[n],f=-q[n+1],g=-q[n+2],h=q[n+3];achse(w*e+x*h+y*g-c*f,w*f-x*g+y*h+c*e,w*g+x*f-y*e+c*h,w*h-x*e-y*f-c*g)}
// _r in die Achsen des Teils a drehen
function welt(a){const k=4*a,x=Q[k],y=Q[k+1],z=Q[k+2],w=Q[k+3],v0=_r[0],v1=_r[1],v2=_r[2],p=2*(y*v2-z*v1),q=2*(z*v0-x*v2),r=2*(x*v1-y*v0);_r[0]=v0+w*p+y*r-z*q;_r[1]=v1+w*q+z*p-x*r;_r[2]=v2+w*r+x*q-y*p}
// Ortsberichtigung: Punkt _a an Teil i und Punkt _b an Teil j (j < 0 = Welt) um _d zueinander; _g[0] = Nachgiebigkeit/h², _g[1] = höchste Verschiebung mal Trägheit. _g[2] = wie viel
function zieh(i,j){const d0=_d[0],d1=_d[1],d2=_d[2],l=hyp3(d0,d1,d2);if(l<1e-9){_g[2]=0;return}const e0=d0/l,e1=d1/l,e2=d2/l,a0=_a[0],a1=_a[1],a2=_a[2],r0=a1*e2-a2*e1,r1=a2*e0-a0*e2,r2=a0*e1-a1*e0;_ra[0]=r0;_ra[1]=r1;_ra[2]=r2;traege(i,_ra,_ia);let w=IM[i]+r0*_ia[0]+r1*_ia[1]+r2*_ia[2];if(j>=0){const b0=_b[0],b1=_b[1],b2=_b[2],s0=b1*e2-b2*e1,s1=b2*e0-b0*e2,s2=b0*e1-b1*e0;_rb[0]=s0;_rb[1]=s1;_rb[2]=s2;traege(j,_rb,_ib);w+=IM[j]+s0*_ib[0]+s1*_ib[1]+s2*_ib[2]}
 const p=Math.min(l/(w+_g[0]),_g[1]),m=IM[i],k=3*i;_g[2]=p;X[k]+=e0*p*m;X[k+1]+=e1*p*m;X[k+2]+=e2*p*m;drehe(i,_ia,p);if(j>=0){const n=IM[j],o=3*j;X[o]-=e0*p*n;X[o+1]-=e1*p*n;X[o+2]-=e2*p*n;drehe(j,_ib,-p)}}
// Drehberichtigung: Kind j um _r gegen Elternteil i (i < 0 = Welt)
function wende(i,j){const r0=_r[0],r1=_r[1],r2=_r[2],l=hyp3(r0,r1,r2);if(l<1e-7)return;const e0=r0/l,e1=r1/l,e2=r2/l;_e[0]=e0;_e[1]=e1;_e[2]=e2;traege(j,_e,_ib);let w=e0*_ib[0]+e1*_ib[1]+e2*_ib[2];if(i>=0){traege(i,_e,_ia);w+=e0*_ia[0]+e1*_ia[1]+e2*_ia[2]}const p=Math.min(l/(w+_g[0]),_g[1]);drehe(j,_ib,p);if(i>=0)drehe(i,_ia,-p)}
// wie erlaubt() oben, von _q nach _z. false = schon erlaubt
function darf(k,L){const g=GELENK[k],seite=g[4],art=g[1],x=_q[0],y=_q[1],z=_q[2],w=_q[3];if(art==='ellbogen'||art==='knie'){const v=art==='knie'?-1:1,b=ein(2*Math.atan2(x,w))*v,m=b<-1.9?L.bis*RAD:cl(b,L.von*RAD,L.bis*RAD),u=m*v,s=Math.sin(u/2);_z[0]=s;_z[1]=0*s;_z[2]=0*s;_z[3]=Math.cos(u/2);return true}
 const l=hyp2(y,w);let d=0;if(l<1e-6)achse(x,y,z,w);else{const s=w<0?-1:1,t1=y/l*s,t3=w/l*s;achse(x*t3+z*t1,y*t3-w*t1,z*t3-x*t1,w*t3+y*t1);d=2*Math.atan2(t1,t3)}
 const r0=_r[0],r2=_r[2],dr=ein(d)*seite,vor=r0*(k<2?-1:1),aus=-r2*seite,a=(vor>0?L.vor:L.rueck)*RAD,b=(aus>0?L.aussen:L.innen)*RAD,m=hyp2(vor/a,aus/b),e=cl(dr,-L.drehEin*RAD,L.drehAus*RAD);if(m<=1&&e===dr)return false;
 const f=m>1?1/m:1,p=r0*f,q=r2*f,n=hyp2(p,q);let q0=0,q2=0,q3=1;if(!(n<1e-9)){const s=Math.sin(n/2);q0=p/n*s;q2=q/n*s;q3=Math.cos(n/2)}const u=e*seite,s=Math.sin(u/2),c=Math.cos(u/2);_z[0]=q0*c-q2*s;_z[1]=q3*s;_z[2]=q0*s+q2*c;_z[3]=q3*c;return true}
const flach3=L=>{const o=new Float64Array(L.length*3);L.forEach((p,i)=>{o[3*i]=p[0];o[3*i+1]=p[1];o[3*i+2]=p[2]});return o};
// feste Maße des Körpers als Zahlenfelder, neu nur, wenn eine Waffe dazukommt
function felder(K){const N=K.N;K._f={N,paare:K.paare.length,punkte:K.punkte,PX:new Float64Array(N*3),PQ:new Float64Array(N*4),im:Float64Array.from(K.im),ii:flach3(K.ii),ank:flach3(K.ANK.flat()),pk:K.punkte.map(flach3),pa:flach3(K.paare.flatMap(([a,b])=>[a[1],a[2],b[1],b[2]]))};return K._f}
// Gelenkgrenzen
function grenzen(K,h){const LG=K.LG;for(let k=0;k<NG;k++){const G0=GELENK[k],a=G0[2],b=G0[3],L=LG[k];_g[0]=0;_g[1]=Infinity;if(L.bis){/* Scharnier: quer gibt es keine Bewegung */gegen(a,b);const u=Math.atan2(_q[0],_q[3]),s=Math.sin(u),c=Math.cos(u),x=_q[0],y=_q[1],z=_q[2],w=_q[3];achse(s*w-c*x,s*z-c*y,-(c*z)-s*y,c*w+s*x);welt(a);wende(a,b)}
  gegen(a,b);const beugt=_q[0],wq=_q[3];if(darf(k,L)){fehlt(_z,_q,0);const e=hyp3(_r[0],_r[1],_r[2]);if(e<5e-8)continue;const F=K.fehl[k],d=Math.max(0,e-F)+Math.min(F,Math.max(2.5*h,(k===8||k===11?.25:k===7||k===10?.1:.03)*F)),streckt=L.bis&&ein(2*Math.atan2(beugt,wq))*(G0[1]==='knie'?-1:1)/RAD<L.von/* nie über die Streckung hinaus: volle Härte */,f=streckt?1:e>1e-9?Math.min(1,d/e):0;_r[0]*=f;_r[1]*=f;_r[2]*=f;welt(a);wende(a,b)}}}
// Klinge gegen Unterarm: Der Ellbogen beugt nach +z, dort ist der Daumen, dort kommt die Klinge heraus
function anschlag(g,A){gegen(g,13);const a=_q[0],b=_q[1],c=_q[2],d=_q[3],x=2*(a*b-c*d),y=1-2*(a*a+c*c),z=2*(b*c+a*d);let u=x,v=y,w=z;const tief=-Math.max(A.quer+(A.ueber-A.quer)*cl(1-Math.abs(x)/A.ab,0,1),A.breit*Math.abs(x));if(w<tief){const m=Math.sqrt(1-tief*tief)/(hyp2(u,v)||1);u*=m;v*=m;w=tief}if(v<A.knick){const n=Math.sqrt(1-A.knick*A.knick)/(hyp2(u,w)||1);u*=n;w*=n;v=A.knick}
 const p=y*w-z*v,q=z*u-x*w,r=x*v-y*u,l=hyp3(p,q,r);if(l<1e-6)return;const f=Math.atan2(l,x*u+y*v+z*w)/l*A.weich;_r[0]=p*f;_r[1]=q*f;_r[2]=r*f;welt(g);_g[0]=0;_g[1]=Infinity;wende(g,13)}
// Knochen halten zusammen
function knochen(K,ANK){_g[0]=0;_g[1]=Infinity;for(let k=0;k<NG;k++){const a=GELENK[k][2],b=GELENK[k][3],A=3*a,B=3*b;stelle(a,ANK,6*k,_b);stelle(b,ANK,6*k+3,_a);_d[0]=X[A]+_b[0]-X[B]-_a[0];_d[1]=X[A+1]+_b[1]-X[B+1]-_a[1];_d[2]=X[A+2]+_b[2]-X[B+2]-_a[2];zieh(b,a)}const WA=K.waffe;if(WA&&WA.greift){stelle(13,WA.griff,0,_a);const g=WA.glied,g3=3*g;stelle(g,HAND,0,_b);_d[0]=X[g3]+_b[0]-X[39]-_a[0];_d[1]=X[g3+1]+_b[1]-X[40]-_a[1];_d[2]=X[g3+2]+_b[2]-X[41]-_a[2];zieh(13,g)}}
const _p=new Float64Array(3),_s=new Float64Array(3),_p1=new Float64Array(3),_s1=new Float64Array(3);let LIEGT=0;
function boden(K,FE,h){const B=K.WE.welt.boden,mu=K.WE.welt.reibung,PX=FE.PX,PQ=FE.PQ,weit=K.weit;for(let i=0;i<K.N;i++){const j=3*i,k=4*i;if(X[j+1]+weit[i]<B)continue;const L=FE.pk[i];for(let n=0;n<L.length;n+=3){const v0=L[n],v1=L[n+1],v2=L[n+2];{const x=Q[k],y=Q[k+1],z=Q[k+2],w=Q[k+3],a=2*(y*v2-z*v1),b=2*(z*v0-x*v2),c=2*(x*v1-y*v0);if(X[j+1]+(v1+w*b+z*a-x*c)-B<=0)continue}
   stelle(i,L,n,_a);const y=X[j+1]+_a[1]-B,qx=PQ[k],qy=PQ[k+1],qz=PQ[k+2],qw=PQ[k+3],a=2*(qy*v2-qz*v1),b=2*(qz*v0-qx*v2),c=2*(qx*v1-qy*v0),o0=v0+qw*a+qy*c-qz*b,o1=v1+qw*b+qz*a-qx*c,o2=v2+qw*c+qx*b-qy*a,war=PX[j+1]+o1-B,tief=war>0?Math.min(y,Math.max(0,y-war)+(i===9||i===12?50:14)*h):y;_d[0]=0;_d[1]=-tief;_d[2]=0;_g[0]=0;_g[1]=Infinity;zieh(i,-1);const no=_g[2];K.beruehrt[i]=1;if(i!==9&&i!==12&&i!==13)LIEGT=1;
   stelle(i,L,n,_a);const dx=X[j]+_a[0]-PX[j]-o0,dz=X[j+2]+_a[2]-PX[j+2]-o2;_d[0]=-dx;_d[1]=0;_d[2]=-dz;_g[0]=0;_g[1]=mu*no;zieh(i,-1)}}}
// So tief steckten die zwei Stäbe von Paar o am Anfang dieses kleinen Schritts ineinander
const dort=(FE,i,L,n)=>{const k=4*i,q=FE.PQ,v=qd([q[k],q[k+1],q[k+2],q[k+3]],[L[n],L[n+1],L[n+2]]);return[FE.PX[3*i]+v[0],FE.PX[3*i+1]+v[1],FE.PX[3*i+2]+v[2]]};
function tiefe(PA,o,i,j,FE,r){const p=dort(FE,i,PA,o),a=dort(FE,i,PA,o+3),q=dort(FE,j,PA,o+6),b=dort(FE,j,PA,o+9),u=[a[0]-p[0],a[1]-p[1],a[2]-p[2]],v=[b[0]-q[0],b[1]-q[1],b[2]-q[2]],c=[p[0]-q[0],p[1]-q[1],p[2]-q[2]],P=(x,y)=>x[0]*y[0]+x[1]*y[1]+x[2]*y[2],A=P(u,u),D=P(v,v),E=P(u,v),C=P(u,c),F=P(v,c),N=A*D-E*E;let s=N>1e-6?cl((E*F-C*D)/N,0,1):.5,t=(E*s+F)/D;if(t<0){t=0;s=cl(-C/A,0,1)}else if(t>1){t=1;s=cl((E-C)/A,0,1)}return r-hyp3(c[0]+u[0]*s-v[0]*t,c[1]+u[1]*s-v[1]*t,c[2]+u[2]*s-v[2]*t)}
function teil0(K,h){const{V,O,WE,F,M,ziel,kraft,LG,hoch,hart,beruehrt}=K,g=WE.welt.schwere,N=K.N/* 13, mit Waffe 14 (KD4d) */,WA=K.waffe,FE=K._f&&K._f.N===N&&K._f.paare===K.paare.length&&K._f.punkte===K.punkte?K._f:felder(K),PX=FE.PX,PQ=FE.PQ,ANK=FE.ank,hh=h*h;X=K.X;Q=K.Q;IM=FE.im;II=FE.ii;
 PX.set(X);PQ.set(Q);
 for(let i=0;i<N;i++){const j=3*i,om=i===13?34:24,vm=i===13?2200:700,m=IM[i];V[j]+=h*F[j]*m;V[j+1]+=h*(g+F[j+1]*m);V[j+2]+=h*F[j+2]*m;_ra[0]=M[j];_ra[1]=M[j+1];_ra[2]=M[j+2];traege(i,_ra,_ia);for(let c=0;c<3;c++){O[j+c]=cl((O[j+c]+h*_ia[c])*(1-.4*h),-om,om);V[j+c]=cl(V[j+c],-vm,vm);X[j+c]+=h*V[j+c]}_ra[0]=O[j];_ra[1]=O[j+1];_ra[2]=O[j+2];drehe(i,_ra,h)}
 // ── Stehende Füße ── der Ballen bleibt, wo er steht; die Ferse darf sich heben. Bewegte Füße (fuehre) folgen ihrem Weg mit begrenzter Kraft; mit gegen stößt sich das Bein dabei am eigenen Becken ab (kein Schwung aus dem Nichts)
 for(let s=0;s<2;s++){const i=s?12:9,j=3*i,A=K.anker[s]||K.fuehre[s];if(!A)continue;stelle(i,A.an,0,_a);if(A.gegen)stelle(0,ANK,s?54:36,_b);_d[0]=A.p[0]-X[j]-_a[0];_d[1]=A.p[1]-X[j+1]-_a[1];_d[2]=A.p[2]-X[j+2]-_a[2];_g[0]=A.weich/hh;_g[1]=A.hoechst*h*h;zieh(i,A.gegen?0:-1);fehlt(A.q,Q,4*i);_g[0]=A.wweich/hh;_g[1]=A.whoechst*h*h;wende(-1,i)}
 // ── Hände, die sich aufstützen oder etwas halten (KD4b) ── griff = {teil: Körperteil oder −1 = Boden, p: Stelle vom Schwerpunkt des Teils aus oder Ort in der Welt, weich, hoechst}: begrenzte Kraft, das andere Teil drückt zurück
 for(let s=0;s<2;s++){const A=K.griff[s];if(!A)continue;const i=s?6:4,j=A.teil;stelle(i,HAND,0,_a);if(j>=0)stelle(j,A.p,0,_b);for(let c=0;c<3;c++)_d[c]=(j<0?A.p[c]:X[3*j+c]+_b[c])-X[3*i+c]-_a[c];if(A.gleitet){/* BF2-3c: Die Hand hält den Schaft, aber er darf durch sie hindurchgleiten */_r[0]=0;_r[1]=1;_r[2]=0;welt(j);const f=(_d[0]*_r[0]+_d[1]*_r[1]+_d[2]*_r[2])*A.gleitet;_d[0]-=_r[0]*f;_d[1]-=_r[1]*f;_d[2]-=_r[2]*f}_g[0]=A.weich/hh;_g[1]=A.hoechst*h*h;zieh(i,j)}
 // ── Muskeln und Gelenkgrenzen ──
 for(let k=0;k<NG;k++){const f=kraft[k];if(f>.001){const a=GELENK[k][2],b=GELENK[k][3];gegen(a,b);fehlt(ziel[k],_q,0);welt(a);_g[0]=hart[k]/f/hh;_g[1]=hoch[k]*f*h*h;wende(a,b)}}
 // ── Handgelenk (KD4d) ── es stellt die Waffe mit begrenzter Kraft in ihre Lage, der Unterarm spürt den Gegendruck. Darum zieht eine schwere Klinge nach und schwingt über
 if(WA&&WA.greift&&WA.kraft>.001){fehlt(WA.q,Q,52);_g[0]=WA.hart/WA.kraft/hh;_g[1]=WA.hoch*WA.kraft*h*h;wende(WA.glied,13)}
 // ── Anschlag des Handgelenks (BF2-10) ── WA.grenze = {ueber, quer, ab, breit, knick, weich}: Weiter dreht sich die Klinge nicht in der Faust. Will die Bewegung mehr, drückt der Anschlag Unterarm, Ellbogen und Schulter mit
 if(WA&&WA.greift&&WA.grenze)anschlag(WA.glied,WA.grenze);
 grenzen(K,h);knochen(K,ANK);
 // ── Geführter Rumpf (BF2) ── Becken und Brust ziehen mit begrenzter Kraft an ihren geplanten Platz. Senkrecht zählt, was die Beine tragen
 if(K.rumpf)for(const R of K.rumpf){const i=R.i,j=3*i;_a[0]=_a[1]=_a[2]=0;_g[0]=R.weich/hh;_g[1]=R.hoechst*h*h;_d[0]=R.p[0]-X[j];_d[1]=0;_d[2]=R.p[2]-X[j+2];zieh(i,-1);_d[0]=0;_d[1]=R.p[1]-X[j+1];_d[2]=0;_g[1]=R.hoch*h*h;zieh(i,-1);fehlt(R.q,Q,4*i);_g[0]=R.wweich/hh;_g[1]=R.whoechst*h*h;wende(-1,i)}
 knochen(K,ANK);
 // ── Glieder gehen nicht durch den Körper ──
 {const PA=FE.pa,L=K.paare;for(let n=0;n<L.length;n++){const i=L[n][0][0],j=L[n][1][0],I3=3*i,J3=3*j,o=12*n;stelle(i,PA,o,_p);stelle(j,PA,o+6,_s);const c0=X[I3]+_p[0]-(X[J3]+_s[0]),c1=X[I3+1]+_p[1]-(X[J3+1]+_s[1]),c2=X[I3+2]+_p[2]-(X[J3+2]+_s[2]);if(Math.abs(c0)+Math.abs(c1)+Math.abs(c2)>60)continue;stelle(i,PA,o+3,_p1);stelle(j,PA,o+9,_s1);
  const u0=_p1[0]-_p[0],u1=_p1[1]-_p[1],u2=_p1[2]-_p[2],v0=_s1[0]-_s[0],v1=_s1[1]-_s[1],v2=_s1[2]-_s[2],A=u0*u0+u1*u1+u2*u2,D=v0*v0+v1*v1+v2*v2,E=u0*v0+u1*v1+u2*v2,C=u0*c0+u1*c1+u2*c2,G1=v0*c0+v1*c1+v2*c2,den=A*D-E*E;let s=den>1e-6?cl((E*G1-C*D)/den,0,1):.5,t=(E*s+G1)/D;if(t<0){t=0;s=cl(-C/A,0,1)}else if(t>1){t=1;s=cl((E-C)/A,0,1)}
  _a[0]=_p[0]+u0*s;_a[1]=_p[1]+u1*s;_a[2]=_p[2]+u2*s;_b[0]=_s[0]+v0*t;_b[1]=_s[1]+v1*t;_b[2]=_s[2]+v2*t;const d0=X[I3]+_a[0]-X[J3]-_b[0],d1=X[I3+1]+_a[1]-X[J3+1]-_b[1],d2=X[I3+2]+_a[2]-X[J3+2]-_b[2],l=hyp3(d0,d1,d2),z=L[n][0][3]+L[n][1][3]-l;if(z<=0||l<1e-6)continue;const alt=K.fest&&(i<7||i===13)?tiefe(PA,o,i,j,FE,L[n][0][3]+L[n][1][3]):z,f=Math.min(z,Math.max(0,z-Math.max(0,alt))+24*h)/l;/* Was in diesem Schritt neu eindringt, wird ganz aufgehalten, wie am Boden; nur alte Tiefe geht langsam heraus. Gilt für Arme und Klinge, solange die Bewegung ihn führt (K.fest) Vorher schob das Glied mit höchstens 24 Punkten je Sekunde dagegen, ein schwingender Arm fuhr einfach hindurch (BF2-2) */_d[0]=d0*f;_d[1]=d1*f;_d[2]=d2*f;_g[0]=alt>0?.25/K.masse[i]:0;_g[1]=Infinity;zieh(i,j)}}
 // ── Wand, Brunnen, Säcke (KD4d, vorher von außen angehängt) ── K.wand(x,y,z,r) → [dx,dz] oder null
 if(K.wand)for(let i=0;i<13;i++){const c=K.wand(X[3*i],X[3*i+1],X[3*i+2],DICK[i]);if(!c)continue;const l=Math.hypot(c[0],c[1]),f=Math.min(1,60*h/l);X[3*i]+=c[0]*f;X[3*i+2]+=c[1]*f;/* an der Wand wird er gebremst */X[3*i]-=(X[3*i]-PX[3*i]-c[0]*f)*Math.min(1,8*h)}
 // ── Boden ──
 for(let i=0;i<N;i++)beruehrt[i]*=1-20*h;
 LIEGT=0;boden(K,FE,h);
 // liegt Gewicht auf einem Glied, zählen Knochen und Gelenkgrenzen noch einmal
 if(LIEGT){grenzen(K,h);knochen(K,ANK);boden(K,FE,h);knochen(K,ANK);boden(K,FE,h)}
 // Rest der Überschreitung merken: die Grenze stoppt sofort, zurück geht es langsam. Sonst würde aus dem Zurückschieben Schwung
 for(let k=0;k<NG;k++){gegen(GELENK[k][2],GELENK[k][3]);if(darf(k,LG[k])){fehlt(_z,_q,0);K.fehl[k]=hyp3(_r[0],_r[1],_r[2])}else K.fehl[k]=0}
 // ── Tempo aus dem neuen Ort ──
 for(let i=0;i<N;i++){const j=3*i,k=4*i;V[j]=(X[j]-PX[j])/h;V[j+1]=(X[j+1]-PX[j+1])/h;V[j+2]=(X[j+2]-PX[j+2])/h;const x=Q[k],y=Q[k+1],z=Q[k+2],w=Q[k+3],a=-PQ[k],b=-PQ[k+1],c=-PQ[k+2],d=PQ[k+3],s=(w*d-x*a-y*b-z*c<0?-2:2)/h;O[j]=(w*a+x*d+y*c-z*b)*s;O[j+1]=(w*b-x*c+y*d+z*a)*s;O[j+2]=(w*c+x*b-y*a+z*d)*s}
 // Geführter Rumpf: Wer nachgibt, schwingt nicht nach, die Beine schlucken den Unterschied zum gewollten Tempo
 if(K.rumpf)for(const R of K.rumpf){const j=3*R.i;for(let c=0;c<3;c++){V[j+c]+=(R.v[c]-V[j+c])*R.mit;O[j+c]+=(R.o[c]-O[j+c])*R.mit}}
 // Dämpfung in den Gelenken: Muskeln und Sehnen schlucken Schwung, auch beim Bewusstlosen ein wenig
 // K.zielV (BF2-2): so schnell will die Bewegung das Gelenk gerade drehen (Achsen des Elternteils). Gebremst wird nur, was davon abweicht: Vorher hielt die Bremse jeden geplanten Schwung auf, der Arm hinkte nach und schoss dann über
 for(let k=0;k<NG;k++){const A=GELENK[k][2],B=GELENK[k][3],a=3*A,b=3*B,D=Math.min(.5,LG[k].daempf*(K.locker?K.locker[k]:1)*(.3+.7*Math.min(1,kraft[k]))*h);let r0=O[b]-O[a],r1=O[b+1]-O[a+1],r2=O[b+2]-O[a+2];if(K.zielV&&K.zielV[k]){const v=K.zielV[k];_r[0]=v[0];_r[1]=v[1];_r[2]=v[2];welt(A);r0-=_r[0];r1-=_r[1];r2-=_r[2]}const l=hyp3(r0,r1,r2);if(l<1e-6)continue;const e0=r0/l,e1=r1/l,e2=r2/l;_e[0]=e0;_e[1]=e1;_e[2]=e2;traege(A,_e,_ia);traege(B,_e,_ib);const p=l*D/(e0*(_ia[0]+_ib[0])+e1*(_ia[1]+_ib[1])+e2*(_ia[2]+_ib[2]));for(let c=0;c<3;c++){O[a+c]+=_ia[c]*p;O[b+c]-=_ib[c]*p}}
 // BF2-3c: Das Handgelenk bremst eine schwere Waffe, sonst pendelt sie endlos. Ohne WA.brems (Gladius) wie bisher
 if(WA&&WA.greift&&WA.brems>0){const a=12,b=39;let r0=O[b]-O[a],r1=O[b+1]-O[a+1],r2=O[b+2]-O[a+2];const l=hyp3(r0,r1,r2);if(l>1e-6){_e[0]=r0/l;_e[1]=r1/l;_e[2]=r2/l;traege(4,_e,_ia);traege(13,_e,_ib);const p=l*Math.min(.5,WA.brems*h)/(_e[0]*(_ia[0]+_ib[0])+_e[1]*(_ia[1]+_ib[1])+_e[2]*(_ia[2]+_ib[2]));for(let c=0;c<3;c++){O[a+c]+=_ia[c]*p;O[b+c]-=_ib[c]*p}}}
}
// ══════ Ablesen ══════
const lies={ort:(K,i)=>[K.X[3*i],K.X[3*i+1],K.X[3*i+2]],q:(K,i)=>[K.Q[4*i],K.Q[4*i+1],K.Q[4*i+2],K.Q[4*i+3]],
 punkt(K,i,p){const m=MITTE[i],v=qd(lies.q(K,i),[p[0]-m[0],p[1]-m[1],p[2]-m[2]]);return[K.X[3*i]+v[0],K.X[3*i+1]+v[1],K.X[3*i+2]+v[2]]},bezug:(K,i)=>lies.punkt(K,i,[0,0,0]),
 schwer(K){const X=K.X,V=K.V,g=K.gesamt;let a=0,b=0,c=0,d=0,e=0,f=0;for(let i=0;i<N;i++){const j=3*i,m=K.masse[i];a+=X[j]*m;b+=X[j+1]*m;c+=X[j+2]*m;d+=V[j]*m;e+=V[j+1]*m;f+=V[j+2]*m}return{c:[a/g,b/g,c/g],v:[d/g,e/g,f/g]}},
 gelenk:(K,k)=>qm(qk(lies.q(K,GELENK[k][2])),lies.q(K,GELENK[k][3])),winkel:(K,k)=>winkel(GELENK[k],lies.gelenk(K,k),K.LG[k])};
// Teil an seinen Platz setzen (Bezugspunkt der Zeichnung, Drehung)
function setze(K,i,p,q){const m=qd(q,MITTE[i]);for(let c=0;c<3;c++){K.X[3*i+c]=p[c]+m[c];K.V[3*i+c]=0;K.O[3*i+c]=0}for(let c=0;c<4;c++)K.Q[4*i+c]=q[c]}
const API={hyp2,hyp3,hyp4,klein,bewaffne,HAND,energie,TEIL,T,GELENK,G,NG,N,LANG,MITTE,RAD,koerper,schritt,setze,lies,winkel,erlaubt,qm,qk,qn,qd,qa,qv,qr,qs,qR,Rq,ein,cl};W.KD3PHYSIK=API;if(typeof module==='object'&&module.exports)module.exports=API;
})(typeof self!=='undefined'?self:globalThis);
