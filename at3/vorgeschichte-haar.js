'use strict';
// WAS DIE DATEI TUT: Bewegtes Haar und gedrehtes Geschirr für die Vorgeschichte (INTRO_FAHRPLAN.md, VB5-14), window.VGHAAR. Bisher nur in „Taken“ (vorgeschichte-heim.js) benutzt.
// · schopf(k, look) = Strähnen auf dem Kopf einer VGDREH-Figur: Wurzeln aus den gemalten Haarpunkten, jede Strähne eine gedämpfte Feder. schritt(dt, ort, wind) bewegt sie nach Kopfbewegung und Luftzug, malen(P, lage) setzt Punkte ins kleine Bild.
// · nah(d, w, h, look, t, wind) = dasselbe für die Großaufnahme (flaches Gesicht aus faceShot), malt vor der Lichtrechnung ins Bild.
// · topf(profil, ton, L, o) = rundes Gefäß aus einem Profil, gibt den Zeichner (P, x, y, z) zurück, der es mit dem Boden genau auf y stellt; platte(…) = Tischplatte mit fest gemalten Schatten.
// Leistung: höchstens 120 Strähnen zu 8 Punkten, nichts wird neu abgenommen. Notausschalter ?vghaar=0 (Haar starr wie vorher).
(()=>{
const VG=window.VG,{cl,mix,hsh,rgb,TAU}=VG,D=window.VGDREH,AN=!/[?&]vghaar=0/.test(location.search);
const toene=(hex,L)=>{const c=rgb(hex||'#3a2a1e');return L.map(k=>D.pack(...c.map(v=>Math.max(6,Math.min(255,v*k+(k>1?(k-1)*26:0)))|0)));};
// Punkt ins kleine Bild ohne Umweg über Felder (dieselbe Abbildung wie P.ort)
function pl(P,x,y,z,gr,col){const h=y-P.H,a=x*P.ca-z*P.sa-P.E,d=P.D-(x*P.sa+z*P.ca),Z=d*P.cp-h*P.sp;if(Z<8)return;const q=P.f/Z,g=Math.max(1,Math.round(q*gr)),X=Math.round(P.cx+a*q),Y=Math.round(P.cy-(h*P.cp+d*P.sp)*q),w=P.w;if(X<0||Y<0||X+g>w||Y+g>P.h)return;const zb=P.z,c=P.c;for(let v=0,j=Y*w+X;v<g;v++,j+=w)for(let u=0;u<g;u++)if(Z<zb[j+u]){zb[j+u]=Z;c[j+u]=col;}}
// Haar oder Haut? Gleicher Farbton wie das Haar, egal wie hell (Regel wie in koerper)
function haarig(look){const A=rgb(look.hair||'#3a2a1e'),U=rgb(look.skin),S=A[0]+A[1]+A[2]||1;return c=>{const r=c&255,g=c>>8&255,b=c>>16&255,k=(r+g+b)/S;return Math.abs(r-A[0]*k)+Math.abs(g-A[1]*k)+Math.abs(b-A[2]*k)<Math.abs(r-U[0])+Math.abs(g-U[1])+Math.abs(b-U[2])&&r+g+b<(U[0]+U[1]+U[2])*.82;};}
//            Cropped Short Swept Long Tied Stub Fringe None Pony Curls Going Braids
const LANG=[1.8,3.6,7,11,5,3.4,4.6,0,5,4.4,2.4,6.5];
function schopf(k,look){const q=k.merken(),a=q.von[2],b=q.von[3],ist=haarig(look),o=q.ort.kopf,ob=q.kuppe.ob,L=LANG[look.style]??5,S=[];if(!AN||!L)return {schritt(){},malen(){}};
 const da=new Set();for(let n=0;n<9000&&S.length<120;n++){const i=a+(hsh(n*1.37+.3)*(b-a)|0);if(!ist(q.Pc[i]))continue;const x=q.Px[i]-o.x,y=q.Py[i],z=q.Pz[i]-.8,w=Math.atan2(x,z),oben=y>ob-4.5;if(y<ob-15)continue;const f=Math.round(w*7)+':'+Math.round(y/2.4);if(da.has(f))continue;da.add(f);
  if(Math.abs(w)<.95&&!oben)continue;const vorn=Math.abs(w)<.95,r=Math.hypot(x,z)||1;S.push({x:x+o.x,y,z:z+.8,nx:x/r,nz:z/r,oben,l:(vorn?Math.min(L*.6,3.6):L)*(.65+hsh(n*3.1)*.6),t:n*5%4,w:8+hsh(n*7.7)*6,a:hsh(n*9.1)*TAU,ox:0,oz:0,vx:0,vz:0,nei:(hsh(n*2.9)-.5)*.9});}
 // Stirnhaar: Büschel von der vorderen Schädelkante über den Ansatz, breit an der Wurzel, spitz am Ende, alle in dieselbe Richtung gekämmt
 {const AN2=new Map();for(let i=a;i<b;i++){const x=q.Px[i]-o.x,z=q.Pz[i]-.8,w=Math.atan2(x,z);if(Math.abs(w)>1.05||q.Py[i]<ob-9||!ist(q.Pc[i]))continue;const f=Math.round(w*9),e=AN2.get(f);if(!e||q.Py[i]<e[1])AN2.set(f,[x,q.Py[i],z]);}
  for(const [f,[x,y,z]] of AN2){const m=hsh(f*4.7+3),r=Math.hypot(x,z)||1;S.push({x:x+o.x,y:ob-.2,z:z+.8,nx:x/r,nz:z/r,oben:false,stirn:1,l:Math.min(L,4.6)*(.45+m*.55)+1.6+Math.max(0,ob-1-y),t:(f+20)%3,w:7+m*4,a:m*TAU,ox:0,oz:0,vx:0,vz:0,nei:.55+m*.35});}}
 const T=toene(look.hair,[.62,.85,1.08,1.4]),KU=q.kuppe.ku||1,kuppel=y=>{const t=(y-ob+KU)/KU;return t>0?Math.pow(1-Math.pow(Math.min(.988,t),2.7),1/2.7):1;};/* dieselbe Rundung wie der Schädel in koerper */let alt=null,v0=null,uhr=0;const p=[0,0,0];
 return {n:S.length,S,
  // kopf = Ort des Kopfs in der Welt, dreh = Drehung des Manns, wind = [x,z] in der Welt
  schritt(dt,kopf,dreh,wind){if(dt<=0)return;uhr+=dt;let bx=0,bz=0,fx=0,fz=0;if(alt){const v=[(kopf[0]-alt[0])/dt,(kopf[2]-alt[2])/dt];if(v0&&Math.hypot(v[0]-v0[0],v[1]-v0[1])<400){bx=-(v[0]-v0[0])/dt;bz=-(v[1]-v0[1])/dt;}v0=v;fx=cl(-v[0]*.9,-150,150);fz=cl(-v[1]*.9,-150,150);}alt=kopf;/* Fahrtwind */
   const c=Math.cos(dreh),s=Math.sin(dreh),lim=v=>cl(v,-260,260),wx=lim(bx*.35)+wind[0]+fx,wz=lim(bz*.35)+wind[1]+fz,gx=wx*c-wz*s,gz=wx*s+wz*c;
   for(const h of S){const b=Math.sin(uhr*2.1+h.x*.35+h.a*.25)*.6+Math.sin(uhr*3.7+h.a)*.4;h.vx+=((gx*(.75+.5*b)+b*26)-h.ox*h.w*h.w-h.vx*4.2)*dt;h.vz+=((gz*(.75+.5*b)+b*14)-h.oz*h.w*h.w-h.vz*4.2)*dt;h.ox=cl(h.ox+h.vx*dt,-3.2,3.2);h.oz=cl(h.oz+h.vz*dt,h.stirn?-.3:-3.2,3.2);}},
  // lage(x,y,z) = Körperpunkt → Welt; d = Verschiebung des Kopfs seit dem Abnehmen
  malen(P,lage,ort,hub=0){const dx=ort.kopf.x-o.x,dy=ort.kopf.y-o.y+hub,O=lage(0,0,0),A=lage(1,0,0),B=lage(0,1,0),C=lage(0,0,1),ax=A[0]-O[0],ay=A[1]-O[1],az=A[2]-O[2],bx=B[0]-O[0],by=B[1]-O[1],bz=B[2]-O[2],cx=C[0]-O[0],cy=C[1]-O[1],cz=C[2]-O[2],K=lage(o.x+dx,o.y,0),nah=P.ort(K[0],K[1],K[2],[0,0,0])[2]/P.f,sch=Math.max(.36,nah*.85),ex=P.C[0]-K[0],ez=P.C[2]-K[2],el=Math.hypot(ex,ez)||1;
   for(const h of S){/* abgewandte Strähnen liegen hinter dem Kopf */if((h.nx*ax+h.nz*cx)*ex/el+(h.nx*az+h.nz*cz)*ez/el<-.3)continue;const n=Math.max(3,Math.ceil(h.l/sch));for(let j=0;j<=n;j++){const u=j/n,e=u*u,au=h.stirn?1.5+Math.sin(u*2.6)*.8:.35+(h.oben?Math.sin(Math.min(1,u*1.5)*1.57)*1.7:Math.sin(u*2.4)*.75),wi=e*(h.stirn?Math.min(h.l,5):h.l)*.22,yy=h.y-h.l*(h.oben?e*.8:u),ku=h.stirn?kuppel(yy):1,x=o.x+(h.x-o.x)*ku+dx+h.nx*au+h.ox*wi+h.nei*u*(h.stirn?1.6:h.l*.3),y=yy+dy,z=.8+(h.z-.8)*ku+h.nz*au+h.oz*wi,X=O[0]+ax*x+bx*y+cx*z,Y=O[1]+ay*x+by*y+cy*z,Z=O[2]+az*x+bz*y+cz*z;
     if(h.stirn&&u<.75){const br=1.05*(1-u);pl(P,X-ax*br,Y-ay*br,Z-az*br,.95,T[Math.max(0,h.t-1)]);pl(P,X+ax*br,Y+ay*br,Z+az*br,.95,T[h.t]);}pl(P,X,Y,Z,u>.8?.55:h.stirn?1:.85,T[Math.max(0,h.t-(u>.72?1:0))]);}}}};}
// Großaufnahme: d = Bildpunkte (0xAABBGGRR) des Gesichts vor der Lichtrechnung
function nah(d,w,h,look,t,wind){const L=LANG[look.style]??5;if(!AN||!L)return;const ist=haarig(look),T=toene(look.hair,[.6,.85,1.12,1.45]),W=[];
 for(let x=30;x<130;x++){// Haaransatz über der Stirn und die Außenkante
  let y=2;while(y<60&&!(d[y*w+x]>>>24))y++;if(y>=34||!ist(d[y*w+x]))continue;/* tiefer beginnt das Ohr */const y0=y;let e=y;while(e<62&&(ist(d[e*w+x])||ist(d[(e+1)*w+x])))e++;const m=hsh(x*3.7);if(m<.42&&e-y0>3)W.push([x,Math.max(y0+1,e-2-(m*20|0)%4),e<40?1:0,x*1.3]);if(hsh(x*5.9)<.3)W.push([x,y0+1,2,x*2.1]);if(hsh(x*8.3)<.45&&e-y0>6)W.push([x,y0+2+(hsh(x)*(e-y0-4)|0),3,x*.7]);}
 for(const [x,y,art,s] of W){const l=art===2?2+hsh(s)*2.5:art===1?2+Math.min(7,L)*(.35+hsh(s)*.6):4+L*.6*hsh(s),a=(x-80)/40,b=Math.sin(t*2.3+x*.09)*.6+Math.sin(t*4.1+s)*.4,zug=(b*(.9+Math.abs(wind)*.5)+wind)*l*.24,n=Math.ceil(l),f=T[(s*7|0)&3];
  for(let j=0;j<=n;j++){const u=j/n,X=Math.round(x+a*u*(art===2?2:1)+zug*u*u),Y=Math.round(art===2?y-Math.sin(u*2.4)*l*.7:y+u*l);if(X<0||Y<0||X>=w||Y>=h)continue;d[Y*w+X]=f;}}}
// ---------- Geschirr ----------
// profil = [[Höhe, Halbmesser], …] von unten nach oben; ton = Farbstufen dunkel → hell; o.voll = [Höhe, Farbe] Inhalt, o.streif = [von, bis, ton] bemalter Ring
// Die Punkte werden einmal gerechnet (zwei Feinheiten: nah und fern), im Film nur noch gesetzt
function topf(pr,ton,L,o={}){const H=pr[pr.length-1][0],R=h=>{let i=1;while(i<pr.length-1&&pr[i][0]<h)i++;const a=pr[i-1],b=pr[i];return mix(a[1],b[1],cl((h-a[0])/((b[0]-a[0])||1)));},k=Math.hypot(...L)||1;
 const FE=[.24,.38].map(st=>{const F=[],I=[];for(let h=0;h<=H+.001;h+=st){const r=R(h),nr=R(Math.min(H,h+.3))-R(Math.max(0,h-.3)),m=Math.ceil(TAU*r/st);for(let i=0;i<m;i++){const w=i/m*TAU,s=Math.sin(w),c=Math.cos(w),to=o.streif&&h>o.streif[0]&&h<o.streif[1]?o.streif[2]:ton,l=cl(.26+.72*Math.max(0,(s*L[0]+c*L[2]-nr*.8*L[1])/k)+(h>H-st*1.5?.22:0)+(hsh((i/m*23|0)*3.1+(h*1.4|0)*7.7)-.5)*.09-(h<.5?.14:0));
    F.push(s*r,h,c*r,s,c,to[Math.round(l*(to.length-1))]);if(h>H*.45)I.push(s*(r-.35),h,c*(r-.35),s,c,ton[Math.round((.12+.1*h/H)*(ton.length-1))]);}}
  if(o.voll){const r=R(o.voll[0])-.3;for(let a=-r;a<=r;a+=st)for(let b=-r;b<=r;b+=st)if(a*a+b*b<=r*r)F.push(a,o.voll[0],b,0,0,o.voll[1][hsh((a*1.1|0)*5.3+(b*1.1|0)*9.1)<.2?1:0]);}
  const f=a=>({p:Float32Array.from(a.filter((_,i)=>i%6<5)),c:Uint32Array.from(a.filter((_,i)=>i%6===5))});return {st,F:f(F),I:f(I)};});
 return (P,x,y,z)=>{const Z=P.ort(x,y,z,[0,0,0])[2];if(Z<14)return;const G=FE[Z/P.f>.17?1:0],gr=Math.max(G.st*1.5,Z/P.f*.9),ex=P.C[0]-x,ez=P.C[2]-z,el=Math.hypot(ex,ez)||1;for(const [q,v] of [[G.F,1],[G.I,-1]])for(let i=0,j=0;i<q.c.length;i++,j+=5){const s=q.p[j+3],c=q.p[j+4],n=(s*ex+c*ez)/el*v;if((s||c)&&n<-.08)continue;pl(P,x+q.p[j],y+q.p[j+1],z+q.p[j+2],gr,q.c[i]);}};}
// Tischplatte mit fest gemalten Schatten: x0…x1, z0…z1 = Ausschnitt, dinge = [[x,z,Halbmesser,Länge], …], vom Licht li weg gestreckt, harte Kante
function platte(holz,[x0,x1,z0,z1],dinge,li){const w=512,h=256,c=VG.mk(w,h,{willReadFrequently:true}),g=c.getContext('2d',{willReadFrequently:true}),q=holz.S[0],im=g.createImageData(w,h),d=new Uint32Array(im.data.buffer);for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++){const x=mix(x0,x1,(X+.5)/w),z=mix(z0,z1,(Y+.5)/h);let k=1;for(const [a,b,r,lang] of dinge){const dx=a-li[0],dz=b-li[2],l=Math.hypot(dx,dz),ux=l?dx/l:1,uz=l?dz/l:0,A=(x-a)*ux+(z-b)*uz,B=-(x-a)*uz+(z-b)*ux,e=A>0?Math.max(0,A-lang)/r:A/r,f=B/(r*(1-.25*cl(A/(r+lang))));if(e*e+f*f<1)k=.42;}
  const v=q.d[((z-z0|0)&q.h-1)*q.w+((x-x0|0)&q.w-1)];d[Y*w+X]=D.pack((v&255)*k|0,(v>>8&255)*k|0,(v>>16&255)*k|0);}g.putImageData(im,0,0);return window.VGRAUM.bild(c);}
window.VGHAAR={schopf,nah,topf,platte,an:AN};
})();
