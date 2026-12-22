'use strict';
// WAS DIE DATEI TUT: Räumliche Bausteine der Vorgeschichte (INTRO_FAHRPLAN.md, VB5-2), window.VGRAUM. Ergänzt vorgeschichte-dreh.js um alles, was man für einen begehbaren Ort braucht, im selben kleinen Bild mit Tiefenspeicher:
// · bild(canvas) → Muster mit Verkleinerungsstufen (nichts flimmert in der Ferne), flaeche(P,ecken,uv,muster,o) = ebene Fläche mit richtiger Perspektive, auch wenn die Kamera hindurchfährt; kasten, haus.
// · glied(P,…) = rundes Glied (Finger, Ärmel, Tierbein) mit Licht; hand(P,…) = Hand mit Ringen, deren Daumen schnippen kann; maultier(P,…) = das Maultier aus outside-wagon.js, dieselben Teile und Farben, mit Tiefe.
// · backen(…)/tafel(P,…) = Leute aus 1.0-Figuren, vorab ringsum abgenommen und als Tafel hingestellt, die sich mit der Kamera mitdreht. Kostet fast nichts, trägt eine Menschenmenge.
// · muenze(P,…) = die Münze des Films: echte Scheibe mit Prägung und Spiegelung (Sequenz 2 und 10). kette(…) = durchhängende Kette.
// Maße wie überall: ein Mann ist rund 90 hoch, y nach oben.
(()=>{
const VG=window.VG,{cl,sm,mix,hsh,mk,F,rgb,TAU}=VG,M=window.MG,D=window.VGDREH,{pack,packHex}=D;
// ---------- Muster ----------
const log2=v=>31-Math.clz32(v);
function bild(c){let w=c.width,h=c.height;if(w&(w-1)||h&(h-1))throw new Error('Muster braucht Zweierpotenzen '+w+'×'+h);let d=new Uint32Array(c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data.buffer.slice(0));d=window.VGKERN.u32(d);const S=[{w,h,d,s:log2(w)}];
 while(w>4&&h>4&&S.length<6){const W=w>>1,H=h>>1,n=window.VGKERN.u32(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let r=0,g=0,b=0,k=0;for(const j of [2*y*w+2*x,2*y*w+2*x+1,(2*y+1)*w+2*x,(2*y+1)*w+2*x+1]){const q=d[j];if((q>>>24)<120)continue;k++;r+=q&255;g+=q>>8&255;b+=q>>16&255;}n[y*W+x]=k>1?pack(r/k|0,g/k|0,b/k|0):0;}S.push({w:W,h:H,d:n,s:log2(W)});w=W;h=H;d=n;}
 return {w:c.width,h:c.height,S,c};}
// ---------- Ebene Flächen ----------
const NAH=3,EV=[],AU=[];for(let i=0;i<24;i++){EV.push(new Float64Array(5));AU.push(new Float64Array(5));}
// o: hell 0…1.3, beid (beide Seiten sichtbar), dunst [r,g,b,Stärke je 1000 Einheiten], fest (Tiefe ganz hinten)
function flaeche(P,E,UV,m,o={}){const n=E.length,{w,h,c,z}=P;let vorn=0;
 for(let i=0;i<n;i++){const e=E[i],v=EV[i],xr=e[0]*P.ca-e[2]*P.sa-P.E,d=P.D-(e[0]*P.sa+e[2]*P.ca),y=e[1]-P.H;v[0]=xr;v[1]=y*P.cp+d*P.sp;v[2]=d*P.cp-y*P.sp;v[3]=UV[i][0];v[4]=UV[i][1];if(v[2]>NAH)vorn++;}
 if(!vorn)return;let k=0;// an der nahen Ebene abschneiden
 for(let i=0;i<n;i++){const a=EV[i],b=EV[(i+1)%n],ia=a[2]>NAH,ib=b[2]>NAH;if(ia){AU[k++].set(a);}if(ia!==ib){const t=(NAH-a[2])/(b[2]-a[2]),q=AU[k++];for(let j=0;j<5;j++)q[j]=a[j]+(b[j]-a[j])*t;}}
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,mz=0;for(let i=0;i<k;i++){const q=AU[i],iz=1/q[2];mz+=q[2];q[0]=P.cx+P.f*q[0]*iz;q[1]=P.cy-P.f*q[1]*iz;q[3]*=iz;q[4]*=iz;q[2]=iz;if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1];}
 if(x1<=0||x0>=w||y1<=0||y0>=h)return;
 // Fläche und Steigungen aus dem größten Dreieck
 let A=0;for(let i=0;i<k;i++){const a=AU[i],b=AU[(i+1)%k];A+=a[0]*b[1]-b[0]*a[1];}if(Math.abs(A)<.5)return;if(A>0&&!o.beid)return;// A < 0: Vorderseite (Ecken gegen den Uhrzeigersinn von vorn)
 let bi=1,ba=0;const a=AU[0];for(let i=1;i<k-1;i++){const p=AU[i],q=AU[i+1],t=Math.abs((p[0]-a[0])*(q[1]-a[1])-(q[0]-a[0])*(p[1]-a[1]));if(t>ba){ba=t;bi=i;}}
 const p=AU[bi],q=AU[bi+1],X1=p[0]-a[0],Y1=p[1]-a[1],X2=q[0]-a[0],Y2=q[1]-a[1],dt=1/(X1*Y2-X2*Y1),gr=j=>{const d1=p[j]-a[j],d2=q[j]-a[j];return [(d1*Y2-d2*Y1)*dt,(d2*X1-d1*X2)*dt];},[zx,zy]=gr(2),[ux,uy]=gr(3),[vx,vy]=gr(4);
 mz/=k;const e0=E[0],e1=E[1],tl=Math.hypot(UV[1][0]-UV[0][0],UV[1][1]-UV[0][1])/(Math.hypot(e1[0]-e0[0],e1[1]-e0[1],e1[2]-e0[2])||1),st=Math.max(0,Math.min(m.S.length-1,Math.round(Math.log2(Math.max(.01,tl*mz/P.f))+.1))),S=m.S[st],T=S.d,mu=S.w-1,mv=S.h-1,sh=S.s,fk=1/(1<<st);
 let hell=o.hell??1;const du=o.dunst,dk=du?1-Math.exp(-mz*du[3]/1000):0,k8=Math.round(hell*(1-dk)*256),fr=du?Math.round(du[0]*dk):0,fg=du?Math.round(du[1]*dk):0,fb=du?Math.round(du[2]*dk):0,rb=fb<<16|fr,gg=fg<<8,ueber=hell>1&&hell*(1-dk)+dk>.99;
 const Y0=Math.max(0,Math.ceil(y0-.5)),Y1e=Math.min(h-1,Math.floor(y1-.5)),fern=o.fest,KE=window.VGKERN,kern=KE.da(T,z,c),KP=KE.P;if(kern){KP[41]=zx;KP[43]=ux;KP[45]=vx;KP[46]=fk;KP[47]=hell;}
 for(let Y=Y0;Y<=Y1e;Y++){const yc=Y+.5;let l=1e9,r=-1e9;for(let i=0;i<k;i++){const s=AU[i],t=AU[(i+1)%k];if((s[1]<=yc)===(t[1]<=yc))continue;const x=s[0]+(yc-s[1])/(t[1]-s[1])*(t[0]-s[0]);if(x<l)l=x;if(x>r)r=x;}
  const xa=Math.max(0,Math.ceil(l-.5)),xb=Math.min(w-1,Math.ceil(r-.5)-1);if(xa>xb)continue;const dx=xa+.5-a[0],dy=yc-a[1];let iz=a[2]+zx*dx+zy*dy,u=a[3]+ux*dx+uy*dy,v=a[4]+vx*dx+vy*dy,j=Y*w+xa;if(kern){KP[40]=iz;KP[42]=u;KP[44]=v;KE.E.zeile(z.byteOffset+j*4,c.byteOffset+j*4,xb-xa+1,T.byteOffset,mu,mv,sh,fern||0,ueber?1:0,k8,rb,gg,fr,fg,fb);continue;}
  for(let X=xa;X<=xb;X++,j++,iz+=zx,u+=ux,v+=vx){const Z=fern||1/iz;if(Z>=z[j])continue;const zz=fern?1/iz:Z,s=T[((v*zz*fk&mv)<<sh)+(u*zz*fk&mu)];if((s>>>24)<120)continue;z[j]=Z;
   if(ueber){const r1=Math.min(255,(s&255)*hell+fr),g1=Math.min(255,(s>>8&255)*hell+fg),b1=Math.min(255,(s>>16&255)*hell+fb);c[j]=0xff000000|b1<<16|g1<<8|r1;}
   else c[j]=0xff000000|((Math.imul(s&0xff00ff,k8)>>>8)&0xff00ff)+rb|((Math.imul(s>>>8&255,k8)&0xff00))+gg;}}}
// Quader: x,z Mitte unten, w Breite (x), d Tiefe (z), h Höhe, dreh um die Hochachse; m Muster für alle Seiten oder {seite,oben}
function kasten(P,x,y,z,w,h,d,m,o={}){const c=Math.cos(o.dreh||0),s=Math.sin(o.dreh||0),q=(a,b,e)=>[x+a*c+e*s,y+b,z-a*s+e*c],W=w/2,T=d/2,L=o.L||[.6,.7,.4],k=o.k||1,sei=m.seite||m,ob=m.oben||m,g=o.hell??1,f=(nx,nz)=>g*(.62+.5*Math.max(0,(nx*c+nz*s)*L[0]+(-nx*s+nz*c)*L[2]));const O={dunst:o.dunst};
 O.hell=f(0,1);flaeche(P,[q(-W,0,T),q(W,0,T),q(W,h,T),q(-W,h,T)],[[0,sei.h],[w*k,sei.h],[w*k,sei.h-h*k],[0,sei.h-h*k]],m.vorn||sei,O);O.hell=f(0,-1);flaeche(P,[q(W,0,-T),q(-W,0,-T),q(-W,h,-T),q(W,h,-T)],[[0,sei.h],[w*k,sei.h],[w*k,sei.h-h*k],[0,sei.h-h*k]],sei,O);
 O.hell=f(1,0);flaeche(P,[q(W,0,T),q(W,0,-T),q(W,h,-T),q(W,h,T)],[[0,sei.h],[d*k,sei.h],[d*k,sei.h-h*k],[0,sei.h-h*k]],sei,O);O.hell=f(-1,0);flaeche(P,[q(-W,0,-T),q(-W,0,T),q(-W,h,T),q(-W,h,-T)],[[0,sei.h],[d*k,sei.h],[d*k,sei.h-h*k],[0,sei.h-h*k]],sei,O);
 O.hell=g*1.12;flaeche(P,[q(-W,h,T),q(W,h,T),q(W,h,-T),q(-W,h,-T)],[[0,d*k],[w*k,d*k],[w*k,0],[0,0]],ob,O);}

// ---------- Runde Glieder ----------
// tone = Farbstufen dunkel → hell (gepackt), von toene(farbe); Licht L in Weltrichtung
const toene=(hex,n=7,weiss=.55)=>{const c=rgb(hex),o=[];for(let i=0;i<n;i++){const k=i/(n-1),q=mix(.42,1.12,k),w=Math.max(0,k-.72)*weiss;o.push(pack(...c.map((v,j)=>Math.min(255,mix(v*q+(j?0:(1-k)*10),255,w))|0)));}return o;};
const A0=[0,0,0],B0=[0,0,0];
function glied(P,a,b,ra,rb,ton,L,o={}){P.ort(a[0],a[1],a[2],A0);P.ort(b[0],b[1],b[2],B0);if(A0[2]<NAH+ra||B0[2]<NAH+rb)return;const sa=P.f/A0[2],sb=P.f/B0[2],Ra=ra*sa,Rb=rb*sb,{w,h,c,z}=P,X0=Math.max(0,Math.floor(Math.min(A0[0]-Ra,B0[0]-Rb))),X1=Math.min(w-1,Math.ceil(Math.max(A0[0]+Ra,B0[0]+Rb))),Y0=Math.max(0,Math.floor(Math.min(A0[1]-Ra,B0[1]-Rb))),Y1=Math.min(h-1,Math.ceil(Math.max(A0[1]+Ra,B0[1]+Rb))),dx=B0[0]-A0[0],dy=B0[1]-A0[1],L2=dx*dx+dy*dy+1e-6,n=ton.length-1,ho=o.hoehe||1;
 // Licht in Kamerarichtungen: rechts, oben, zur Kamera
 const lx=L[0]*P.ca-L[2]*P.sa,lh=L[0]*P.sa+L[2]*P.ca,ly=L[1]*P.cp-lh*P.sp,lz=lh*P.cp+L[1]*P.sp,q0=o.ab??0,q1=o.bis??1;
 /* sehr nahe, große Glieder in Blöcken von 2 × 2 Punkten: ein Viertel der Rechnung */const gb=Ra>75||Rb>75?2:1;for(let Y=gb>1?Y0&~1:Y0;Y<=Y1;Y+=gb)for(let X=gb>1?X0&~1:X0;X<=X1;X+=gb){let t=((X+.5-A0[0])*dx+(Y+.5-A0[1])*dy)/L2;if(q0>0&&t<q0||q1<1&&t>q1)continue;t=t<0?0:t>1?1:t;const R=Ra+(Rb-Ra)*t,ex=X+.5-A0[0]-dx*t,ey=Y+.5-A0[1]-dy*t,dd=R*R-ex*ex-ey*ey;if(dd<0)continue;const j=Y*w+X,Zm=A0[2]+(B0[2]-A0[2])*t,Rt=(ra+(rb-ra)*t)*ho;if(Zm-Rt>=z[j])continue;/* liegt sicher dahinter */const nz=Math.sqrt(dd)/R,Z=Zm-nz*Rt;if(Z>=z[j])continue;const nx=ex/R,ny=-ey/R;let l=.34+.72*Math.max(0,nx*lx+ny*ly+nz*lz)+(o.heller||0);if(o.glanz){const s=nx*lx*.5+ny*(ly*.5+.3)+nz*(lz*.5+.5);if(s>.86)l=1.2;}if(o.korn)l+=(hsh(((t*o.korn[0])|0)*7.1+((Math.atan2(nx,nz)*o.korn[1])|0)*3.3)-.5)*o.korn[2];let i=l*n;i=i<0?0:i>n?n:i;const fa=ton[i+.5|0];z[j]=Z;c[j]=fa;if(gb>1){const re=X+1<w,un=Y+1<h;if(re&&Z<z[j+1]){z[j+1]=Z;c[j+1]=fa;}if(un&&Z<z[j+w]){z[j+w]=Z;c[j+w]=fa;}if(re&&un&&Z<z[j+w+1]){z[j+w+1]=Z;c[j+w+1]=fa;}}}}

// ---------- Hand ----------
// Rechte Hand, Handgelenk bei p, r = halbe Fausthöhe. Eigene Achsen: vor (Unterarm → Finger), hoch (Daumenseite), aus (Handrücken). beuge 0 gestreckt … 1 Faust (auch je Finger [Zeige … kleiner]), daumen 0 liegt unter dem Zeigefinger … 1 hochgeschnippt, ringe = [[Finger, Farbe, Stein?]]
const GOLD=toene('#d8a838'),RUBIN=toene('#c02838'),SMAR=toene('#2a9a68'),NAGEL=toene('#ecc9b4');
function achsen(vor,hoch){const n=(v)=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l);},f=n(vor),d=f[0]*hoch[0]+f[1]*hoch[1]+f[2]*hoch[2],u=n(hoch.map((x,i)=>x-f[i]*d)),a=[f[1]*u[2]-f[2]*u[1],f[2]*u[0]-f[0]*u[2],f[0]*u[1]-f[1]*u[0]];return {f,u,a};}
function hand(P,p,vor,hoch,r,haut,L,o={}){const {f,u,a}=achsen(vor,hoch),sp=o.links?-1:1,W=(x,y,s)=>[0,1,2].map(i=>p[i]+(f[i]*x+u[i]*y+a[i]*s*sp)*r),be=k=>Array.isArray(o.beuge)?o.beuge[k]:o.beuge??1,g=(A,B,ra,rb,t,q)=>glied(P,A,B,ra*r,rb*r,t,L,q);
 // Mittelhand, vier Knochen und Ballen
 const Y=[.62,.22,-.2,-.6],XK=[1.7,1.82,1.74,1.55],RR=[.27,.29,.27,.23];g(W(0,0,0),W(.9,0,.05),.5,.62,haut);for(let k=0;k<4;k++)g(W(.2,Y[k]*.5,.12),W(XK[k],Y[k],.14),.34,RR[k]*1.08,haut);g(W(.35,.35,-.15),W(1,.62,-.22),.42,.36,haut);
 const LG=[[.8,.55,.42],[.9,.62,.46],[.84,.58,.44],[.64,.44,.36]],spitze=[];
 for(let k=0;k<4;k++){const b=be(k);let x=XK[k],y=Y[k],s=.14,w=0,q=W(x,y,s);const kn=(o.kn||[1.25,1.65,1.15]).map(v=>v*b);for(let j=0;j<3;j++){w+=kn[j];const l=LG[k][j];x+=Math.cos(w)*l;s-=Math.sin(w)*l;y+=(o.spreiz||0)*(1.5-k)*.12*l+(o.faecher?o.faecher[k]*l:0);/* faecher = jeder Finger für sich zur Seite (V-Zeichen) */const e=W(x,y,s),ra=RR[k]*(1-j*.09),rb=RR[k]*(.92-j*.09);g(q,e,ra,rb,haut);
    if(j===2&&b<.6)g(W(x-Math.cos(w)*.2,y,s+Math.sin(w)*.2+rb*.55),e,rb*.6,rb*.5,NAGEL);
    const ring=(o.ringe||[]).find(v=>v[0]===k&&(v[3]||0)===j);if(ring){const t1=[0,1,2].map(i=>mix(q[i],e[i],.3)),t2=[0,1,2].map(i=>mix(q[i],e[i],.66));g(t1,t2,ra*1.2,ra*1.2,ring[1]||GOLD,{glanz:1,ab:.01,bis:.99});if(ring[2]){const nx=Math.sin(w),ns=Math.cos(w),m=[0,1,2].map(i=>mix(t1[i],t2[i],.5)+(f[i]*nx+a[i]*ns*sp)*ra*1.15*r);g(m,m,.125,.125,ring[2],{glanz:1});}}
    q=e;}spitze.push(q);}
 // Daumen: zwei Glieder, schnellt hoch
 const d=o.daumen??0,ab=o.abspreiz??0,t0=W(.35,.6,-.35),t1=W(mix(1.15,.95,d),mix(1.02,1.42,d)+ab*.2,-.5-ab*.5),t2=W(mix(1.98,1.35,d),mix(1.12,2.25,d)+ab*.3,mix(-.18,-.42,d)-ab*.8);g(t0,t1,.36,.29,haut);g(t1,t2,.28,.23,haut);g([0,1,2].map(i=>mix(t1[i],t2[i],.72)+u[i]*.1*r),[0,1,2].map(i=>t2[i]+u[i]*.09*r),.17,.15,NAGEL);
 return {spitze,daumen:t2,W};}

// ---------- Maultier ----------
// Teile, Maße und Farben aus animal('maultier') in outside-wagon.js (dort flach, Blick nach rechts); hier bekommt jedes Teil eine Dicke. k = Einheiten je Punkt der Vorlage, dreh = Blickrichtung (0 = +x)
let MT=null;function maultier(P,x,y,z,k,dreh,t,L,o={}){MT??={c:toene('#5a4636'),d:toene('#3f3126'),l:toene('#93887c'),h:toene('#2a1a10'),z:toene('#7a2a1e'),w:toene('#e9ddc0'),n:toene('#141012')};const s=1.15,c=Math.cos(dreh),q=Math.sin(dreh),V=(a,b,e)=>[x+(a*c+e*q)*k,y+b*k,z+(-a*q+e*c)*k],g=(a,b,ra,rb,ton,p)=>glied(P,V(...a),V(...b),ra*k,rb*k,ton,L,p),kau=o.kau?Math.sin(t*7)*.5+.5:0,nick=(o.nick||0),zuck=o.ohr||0,at=Math.sin(t*1.9)*.15,KO=[90,9,.16];
 for(const [lx,sd] of [[-8,-1],[-5.6,1],[6,-1],[8,1]]){const zz=sd*2.6;g([lx*s,12,zz],[lx*s+.3,6.4,zz],1.7,1.15,MT.d);g([lx*s+.3,6.4,zz],[lx*s,1.4,zz],1.05,.95,MT.d);g([lx*s,1.2,zz],[lx*s+.4,.8,zz],1.35,1.3,MT.h);}
 g([-7.6,16.4,0],[7.4,16.8,0],5.6+at,5.3+at,MT.c,{korn:KO});g([-6,14.4,0],[6,14.6,0],4.7+at,4.4,MT.l,{korn:KO});
 const sw=Math.sin(t*2.6)*1.4;g([-12.4,18.5,0],[-14.2,14,sw*.5],.8,.7,MT.d);g([-14.2,14,sw*.5],[-14.6,9.6,sw],.8,1.1,MT.h);
 const hx=18.4+nick*1.6,hy=27-nick*5,T=o.dreh||0,hz=v=>v;g([8.6,18.4,0],[15,25.4-nick*3,0],3.5,2.7,MT.c,{korn:KO});for(let i=0;i<13;i++){const u=i/12;g([mix(8,14.6,u)-1.4,mix(21.8,29,u)-nick*3*u,0],[mix(8,14.6,u)-2,mix(23.4,30.4,u)-nick*3*u,0],.7,.6,MT.d);}
 g([hx-2.4,hy+.7,0],[hx+1.5,hy-.8,0],3.1,2.7,MT.c,{korn:KO});g([hx+2,hy-1,0],[hx+4.6,hy-2.1,0],2.4,2.1,MT.l);g([hx+1.6,hy-3-kau*.5,0],[hx+4.1,hy-3.9-kau*.7,kau*.5],1.5,1.25,MT.l);
 for(const sd of [-1,1]){g([hx+5.9,hy-1.6,sd*.95],[hx+6,hy-1.6,sd],.42,.4,MT.n);g([hx+.2,hy+1.2,sd*2.35],[hx+.4,hy+1.15,sd*2.4],.78,.78,MT.w);const lid=Math.max(o.lid||0,sd>0?o.zwinker||0:0);/* zwinker: nur das Auge auf der linken Seite des Tiers */g([hx+.5,hy+1.1-lid*.1,sd*2.68],[hx+.62,hy+1.05,sd*2.7],.55,.5,MT.n);g([hx-.05,hy+1.95-lid*.72,sd*(2.5+lid*.12)],[hx+.75,hy+1.8-lid*.66,sd*(2.5+lid*.16)],.55+lid*.42,.5+lid*.42,lid>.5?MT.c:MT.d);if(lid>.6){g([hx-.75,hy+1.2,sd*3.4],[hx+.3,hy+.62,sd*3.66],.24,.26,MT.n);g([hx+.3,hy+.62,sd*3.66],[hx+1.35,hy+1.02,sd*3.36],.26,.22,MT.n);}/* Wimpernstrich */
  const w=sd>0?zuck:-zuck*.4+Math.sin(t*1.7)*.12;g([hx-2.6,hy+3,sd*1.3],[hx-3-w*2,hy+7.5,sd*(1.9+w*3)],1.05,1.15,sd>0?MT.c:MT.d);g([hx-3-w*2,hy+7.5,sd*(1.9+w*3)],[hx-2.9-w*3,hy+11.6-Math.abs(w)*2.4,sd*(2.1+w*5)],1.15,.45,sd>0?MT.c:MT.d);g([hx-2.2-w*2,hy+6.6,sd*(1.9+w*3)],[hx-2.2-w*2.6,hy+9.6-Math.abs(w)*2,sd*(2+w*4)],.6,.4,MT.l);}
 // Decke (kein Halfter: Wunsch Thomas)
 g([-3,17.1,0],[2.6,17.2,0],5.72+at,5.7+at,MT.z,{ab:.03,bis:.97,korn:[6,5,.3]});return {maul:V(hx+5,hy-3,0),kopf:V(hx,hy,0)};}

// ---------- Leute als Tafeln ----------
const WN=16,BP=1.5;// Ansichten ringsum, Punkte je Einheit
let BK=null;
// fig = {g, a} oder VGBEW-Figur; gibt ein Bild je Ansicht (n = Nummern der Ansichten, sonst alle)
function ansichten(k,L,nur,bp=BP){BK??=D.Puffer();const BW=Math.ceil(100*bp/4)*4,BH=Math.ceil(134*bp/4)*4;BK.groesse(BW,BH);const o=[];for(let i=0;i<WN;i++){if(nur&&!nur.includes(i)){o.push(null);continue;}const w=i/WN*TAU;BK.frei({x:Math.sin(w)*700,y:150,z:Math.cos(w)*700,tx:0,ty:52,tz:0,brenn:700*bp/BH*1.01,mitte:.5});BK.c.fill(0);BK.z.fill(1e9);k.malen(BK,{...L,licht:[.35,.7,.55]});
  let x0=BW,x1=0,y0=BH,y1=0;for(let y=0;y<BH;y++)for(let x=0;x<BW;x++)if(BK.c[y*BW+x]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}const bw=x1-x0+1,bh=y1-y0+1,d=new Uint32Array(bw*bh);for(let y=0;y<bh;y++)for(let x=0;x<bw;x++)d[y*bw+x]=BK.c[(y+y0)*BW+x+x0];BK.ort(0,0,0,A0);o.push({w:bw,h:bh,d,ox:A0[0]-x0,oy:A0[1]-y0,bp});}return o;}
const T0=[0,0,0];
// p = {x,y,z,dreh,b: Ansichten}; hell, dunst wie bei flaeche
function tafel(P,p,o={}){P.ort(p.x,p.y,p.z,T0);const Z=T0[2];if(Z<9)return;let i=Math.round((Math.atan2(P.C[0]-p.x,P.C[2]-p.z)-(p.dreh||0))/TAU*WN)%WN;if(i<0)i+=WN;let B=p.b[i];if(!B){for(let d=1;d<8&&!B;d++)B=p.b[(i+d)%WN]||p.b[(i-d+WN)%WN];if(!B)return;}
 const s=P.f/Z/B.bp*(p.gr||1),x0=T0[0]-B.ox*s,y0=T0[1]-B.oy*s-(p.hub||0)*P.f/Z,{w,h,c,z}=P,X0=Math.max(0,Math.ceil(x0-.5)),X1=Math.min(w,Math.ceil(x0+B.w*s-.5)),Y0=Math.max(0,Math.ceil(y0-.5)),Y1=Math.min(h,Math.ceil(y0+B.h*s-.5));if(X0>=X1||Y0>=Y1)return;
 const du=o.dunst,dk=du?1-Math.exp(-Z*du[3]/1000):0,nah=cl((Z-20)/70),k8=Math.min(256,Math.round((o.hell??1)*(1-dk)*mix(.62,1,nah)*256)),rb=Math.round((du?.[2]||0)*dk)<<16|Math.round((du?.[0]||0)*dk),gg=Math.round((du?.[1]||0)*dk)<<8,is=1/s,sp=p.spiegel;
 for(let Y=Y0;Y<Y1;Y++){const r=((Y+.5-y0)*is|0)*B.w;let j=Y*w+X0;for(let X=X0;X<X1;X++,j++){if(Z>=z[j])continue;let u=(X+.5-x0)*is|0;if(sp)u=B.w-1-u;const q=B.d[r+u];if(!q)continue;z[j]=Z;c[j]=0xff000000|((Math.imul(q&0xff00ff,k8)>>>8)&0xff00ff)+rb|(Math.imul(q>>>8&255,k8)&0xff00)+gg;}}}

// ---------- Kette ----------
// Glieder zwischen zwei Punkten, durchhängend; schwing verschiebt die Mitte
const EIS=[pack(66,72,74),pack(128,138,142),pack(196,206,206),pack(40,42,44),pack(92,100,104)];
function kette(P,a,b,hang,n,gr=1,schwing=0){const p=[0,0,0];for(let i=0;i<n;i++){const u=(i+.5)/n,h=hang*4*u*(1-u);for(let q=0;q<3;q++)p[q]=mix(a[q],b[q],u);p[1]-=h;p[0]+=schwing*4*u*(1-u);if(i&1)D.punkt(P,p[0],p[1],p[2],1.5*gr,EIS[0]);else{D.punkt(P,p[0]-.6*gr,p[1]+.3*gr,p[2],1.2*gr,EIS[1]);D.punkt(P,p[0]+.5*gr,p[1]-.4*gr,p[2],1.2*gr,EIS[3]);D.punkt(P,p[0]-.5*gr,p[1]+.6*gr,p[2]+.2,.6*gr,EIS[2]);}}}
// waagerechter Eisenreif um eine Achse
function reif(P,x,y,z,rx,rz,h){const n=Math.ceil(rx*9);for(let i=0;i<n;i++){const w=i/n*TAU,X=x+Math.sin(w)*rx,Z=z+Math.cos(w)*rz,l=Math.sin(w)*.6+Math.cos(w)*.5;for(let j=0;j<h;j+=.6)D.punkt(P,X,y+j,Z,.95,j>h-.7?EIS[1]:l>.3&&j>h*.35&&j<h*.7?EIS[4]:EIS[0]);}D.punkt(P,x,y+h*.3,z+rz+.5,1.8,EIS[3]);}

// ---------- Münze ----------
// Prägung wie auf einem römischen Silberstück (Thomas, 22.12.2026): vorn der Sieger mit Lorbeer und Schuppenpanzer, Umschrift ADHVC VIVIT · VICTOR („lebt noch“), Wertzahl I; hinten derselbe Mann als Schädel (dieselbe Narbe, dieselbe Zahnlücke, der Kranz verwelkt), gekreuzte Gladii, im Abschnitt VIXIT („hat gelebt“).
// Jedes Teil wölbt sich nach seinem Abstand zum Rand aus dem Grund (heb). Gerechnet einmal, in kleinen Schritten: praegungVorab() lässt den Film dazwischen weiterlaufen, praegung() rechnet den Rest sofort.
const MN=128,KIPP=42;let PR=null,PRG=null,PRV=null;
function praegung(){if(PR)return PR;PRG??=praegen();let q;do q=PRG.next();while(!q.done);return PR=q.value;}
function praegungVorab(){return PRV??=(async()=>{PRG??=praegen();while(!PR){const t=performance.now();do{const q=PRG.next();if(q.done){PR??=q.value;break;}}while(performance.now()-t<4);await VG.luft();}return PR;})();}
// Titelmünze (Sequenz 10): dieselbe Rückseite, vorn ARENA THEORY III, ringsum der Titel des Lieds. titelVorab() rechnet sie in kleinen Schritten, titel() gibt sie heraus
let TIT=null,TITV=null;const titelVorab=()=>TITV??=(async()=>{const h=(await praegungVorab(),praegung()).h,g=praegen(true);for(;;){const t=performance.now();let q;do q=g.next();while(!q.done&&performance.now()-t<4);if(q.done){TIT={v:q.value,h};break;}await VG.luft();}return TIT;})();
function* praegen(nurTitel){const R=MN/2,c0=mk(MN,MN,{willReadFrequently:true}),g0=c0.getContext('2d',{willReadFrequently:true});let TR=null;
 // Form malen und als Fläche zurückgeben; X0…Y1 = nur dieser Ausschnitt ist belegt
 const mask=f=>{const g=g0;g.save();g.clearRect(0,0,MN,MN);g.translate(R,R);if(TR){g.translate(TR[1],TR[2]);g.scale(TR[0],TR[0]);}g.fillStyle=g.strokeStyle='#fff';g.lineCap=g.lineJoin='round';f(g);g.restore();const q=g.getImageData(0,0,MN,MN).data,m=new Uint8Array(MN*MN);let x0=MN,x1=0,y0=MN,y1=0;for(let i=0;i<m.length;i++)if(m[i]=q[i*4+3]){const x=i%MN,y=i/MN|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}return {m,x0,x1,y0,y1};};
 const jede=(k,fn)=>{for(let y=k.y0;y<=k.y1;y++)for(let x=k.x0;x<=k.x1;x++)fn(y*MN+x);},an=128;
 const dist=k=>{const {m}=k,d=new Float32Array(MN*MN),q=Math.SQRT2,x0=Math.max(1,k.x0),x1=Math.min(MN-2,k.x1),y0=Math.max(1,k.y0),y1=Math.min(MN-2,k.y1);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*MN+x;if(m[i]>=an)d[i]=Math.min(1e3,d[i-1]+1,d[i-MN]+1,d[i-MN-1]+q,d[i-MN+1]+q);}for(let y=y1;y>=y0;y--)for(let x=x1;x>=x0;x--){const i=y*MN+x;if(d[i])d[i]=Math.min(d[i],d[i+1]+1,d[i+MN]+1,d[i+MN+1]+q,d[i+MN-1]+q);}return d;};
 const kurve=(g,L,zu=true)=>{const n=L.length,p=i=>zu?L[(i+n)%n]:L[Math.max(0,Math.min(n-1,i))];g.beginPath();g.moveTo(...L[0]);for(let i=0;i<(zu?n:n-1);i++){const a=p(i-1),b=p(i),c=p(i+1),d=p(i+2);g.bezierCurveTo(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1]);}if(zu)g.closePath();};
 function* seite(mal){TR=null;const H=new Float32Array(MN*MN).fill(.38),DU=new Float32Array(MN*MN).fill(1),RU=new Float32Array(MN*MN).fill(1),KI=new Float32Array(MN*MN);
 // dunkel: Furche um ein Teil, das Teil selbst etwas heller; ruhe = wie stark die Wölbung noch schattiert
 const dunkel=(f,b,k,ruhe=1)=>{const m=mask(f).m,a=mask(g=>{g.lineWidth=b*2;f(g,true);});jede(a,i=>{if(m[i]>=an){DU[i]=1.25;RU[i]=ruhe;}else if(a.m[i]>102)DU[i]=Math.min(DU[i],k);});};
 // heb: gewölbtes Teil auf den Grund (h<0 = vertieft); br = wie weit die Wölbung reicht, um = Kerbe ringsum
 const heb=(f,h,br,um=0)=>{if(um){const o=mask(g=>{f(g);g.lineWidth=um*2;g.stroke();});jede(o,i=>{if(o.m[i]>=an)H[i]-=.1;});}const k=mask(f),d=dist(k);jede(k,i=>{if(d[i]>0){const e=Math.min(1,d[i]/br);H[i]+=h*Math.sqrt(1-(1-e)*(1-e));}});};
 const K={dunkel,tr:t=>{TR=t;},frei:L=>{const m=mask(g=>{kurve(g,L);g.fill();}),a=mask(g=>{kurve(g,L);g.fill();g.lineWidth=2.4;g.stroke();});jede(a,i=>{if(m.m[i]>=an){H[i]=.38;DU[i]=RU[i]=1;KI[i]=0;}else if(a.m[i]>=an)DU[i]=Math.min(DU[i],.35);});},
  ring:(s,r,w0,st)=>{const f=(g,k)=>{g.font='16px "AT3 Text",monospace';g.textAlign='center';g.textBaseline='middle';for(let i=0;i<s.length;i++){const w=w0+i*st;g.save();g.translate(Math.cos(w)*r,Math.sin(w)*r);g.rotate(w+Math.PI/2);if(s[i]==='.'){g.beginPath();g.arc(0,0,1.5,0,TAU);g.fill();if(k)g.stroke();}else{g.fillText(s[i],0,0);if(k)g.strokeText(s[i],0,0);if(s[i]==='D'){g.fillRect(-4.2,-5.1,2.7,10);if(k)g.strokeRect(-4.2,-5.1,2.7,10);}}g.restore();}};heb(f,.14,1);dunkel(f,1.2,.25,.3);const m=mask(f);jede(m,i=>{if(m.m[i]>=an)KI[i]=26;});},
  zeile:(s,y,ab,gr=20)=>{const f=(g,k)=>{g.font=gr+'px "AT3 Text",monospace';g.textAlign='center';g.textBaseline='middle';for(let i=0;i<s.length;i++){const x=(i-(s.length-1)/2)*ab;g.fillText(s[i],x,y);if(k)g.strokeText(s[i],x,y);}};heb(f,.14,1);dunkel(f,1.3,.22,.25);const m=mask(f);jede(m,i=>{if(m.m[i]>=an)KI[i]=KIPP;});},
  schwert:(x,y,w)=>{const d=F=>g=>{g.translate(x,y);g.rotate(w);F(g);},E=(L,h,b)=>{const f=d(g=>{g.beginPath();L.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill();});heb(f,h,b);dunkel((g,k)=>{f(g);if(k)g.stroke();},1.1,.35,.8);};E([[-4,-14],[-4,-96],[0,-105],[4,-96],[4,-14]],.3,3.2);heb(d(g=>g.fillRect(-.7,-94,1.4,78)),-.2,1);E([[-8,-14],[8,-14],[7,-9.5],[-7,-9.5]],.36,2);E([[-2.4,-9.5],[2.4,-9.5],[2.4,1],[-2.4,1]],.3,2);heb(d(g=>{for(const q of [-7,-4,-1])g.fillRect(-2.6,q,5.2,.9);}),-.16,1);const k=d(g=>{g.beginPath();g.arc(0,3.6,4,0,TAU);g.fill();});heb(k,.4,4);dunkel((g,z)=>{k(g);if(z)g.stroke();},1.1,.35,.9);},
  ziffer:()=>{const f=(g,st)=>{for(const [x,y,w,h] of [[34.2,20,4.6,18],[31,18.6,11,3.2],[31,36,11,3.2]]){if(st)g.strokeRect(x,y,w,h);g.fillRect(x,y,w,h);}};heb(f,.26,1.6);dunkel(f,1.4,.25,.6);},nacht:(L,k)=>{const m=mask(g=>{kurve(g,L);g.fill();});jede(m,i=>{if(m.m[i]>=an)DU[i]=Math.min(DU[i],k);});},zweig:(L,b)=>{const f=(g,st)=>{kurve(g,L,false);g.lineWidth=b+(st?2:0);g.stroke();};heb(f,.24,b/2);dunkel(f,1,.35,.6);},heb,poly:(L,h,br,um)=>heb(g=>{kurve(g,L);g.fill();},h,br,um),strich:(L,b,h)=>heb(g=>{kurve(g,L,false);g.lineWidth=b;g.stroke();},h,b/2),
  blatt:(x,y,w,l,b,h=.26)=>{const f=(g,st)=>{g.translate(x,y);g.rotate(w);g.beginPath();g.moveTo(-l,0);g.quadraticCurveTo(-l*.1,-b*2,l,0);g.quadraticCurveTo(-l*.1,b*2,-l,0);g.fill();if(st)g.stroke();};heb(f,h,b);dunkel(f,1.1,.3,.7);}};
 heb(g=>{g.lineWidth=3;g.beginPath();g.arc(0,0,62,0,TAU);g.stroke();},.45,2.5);yield;
 heb(g=>{for(let i=0;i<72;i++){const w=i/72*TAU,z=Math.sin(i*12.9)*.25;g.beginPath();g.arc(Math.cos(w)*(58+z),Math.sin(w)*(58+z),1.55+z*.6,0,TAU);g.fill();}},.34,1.5);yield;
 for(let y=0;y<MN;y++)for(let x=0;x<MN;x++)H[y*MN+x]+=.035*(Math.sin(x*.21+Math.sin(y*.13)*2)+Math.sin(y*.27+Math.sin(x*.11)*2.4));/* von Hand geschlagen: der Grund ist nicht ganz eben */yield;
 yield* mal(K);yield;
 const G=new Float32Array(H);for(let y=1;y<MN-1;y++)for(let x=1;x<MN-1;x++){const i=y*MN+x;G[i]=(H[i]*4+H[i-1]+H[i+1]+H[i-MN]+H[i+MN])/8;}yield;
 const N=new Int8Array(MN*MN*2),Q=new Uint8Array(MN*MN),l=G.length-1;for(let y=1;y<MN-1;y++)for(let x=1;x<MN-1;x++){const i=y*MN+x;N[i*2]=cl((G[i-1]-G[i+1])*1.9,-1,1)*110*RU[i];N[i*2+1]=cl(cl((G[i+MN]-G[i-MN])*1.9,-1,1)*110*RU[i]+KI[i],-120,120);const mw=(G[Math.max(0,i-3)]+G[Math.min(l,i+3)]+G[Math.max(0,i-3*MN)]+G[Math.min(l,i+3*MN)])/4;Q[i]=cl((.8+(G[i]-mw)*1.5)*DU[i],.12,1)*255;}
 // Verkleinerungsstufen 128, 64, 32, 16: klein oder flach gesehen bleibt die Prägung ruhig statt zu rauschen
 const S=[{N,K:Q,w:MN}];while(S.length<4){const a=S[S.length-1],w=a.w>>1,n=new Int8Array(w*w*2),k=new Uint8Array(w*w);for(let y=0;y<w;y++)for(let x=0;x<w;x++){const i=2*y*a.w+2*x,j=i+a.w,o=y*w+x;n[o*2]=(a.N[i*2]+a.N[i*2+2]+a.N[j*2]+a.N[j*2+2])/4;n[o*2+1]=(a.N[i*2+1]+a.N[i*2+3]+a.N[j*2+1]+a.N[j*2+3])/4;k[o]=(a.K[i]+a.K[i+1]+a.K[j]+a.K[j+1])/4;}S.push({N:n,K:k,w});}
 return {S,H:G};}
 const SCHAEDEL=[[13,-25],[18,-17],[20.5,-12.5]],HINTEN=[[-19,8],[-25,-1],[-27,-13],[-21,-25],[-9,-32],[3,-31.5]];
 const kranz=(K,welk)=>{const B=[[-25,-3],[-22,-11],[-15,-17.5],[-6,-21.5],[3,-24],[11,-25.5]];if(welk)K.zweig(B,1.8);else K.strich(B,1.6,.16);const n=welk?5:6;for(let i=0;i<n;i++){const u=i/(n-1)*4.6,j=Math.floor(u),f=u-j,a=B[j],b=B[j+1],x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f,w=Math.atan2(b[1]-a[1],b[0]-a[0]);
   if(!welk){K.blatt(x-.5,y-4.4,w-.6,6.4,2.7,.3);K.blatt(x+1.5,y+3,w+.4,5.6,2.3,.3);}
   else{const z=[0,1,0,1,0][i];if(i!==2)K.blatt(x,y-3.6+z,w-1.2+z*.4,4.8,1.7,.28);if(i!==1)K.blatt(x+.5,y+4.6,w+1.3-z*.3,4.8,1.6,.28);}}
   if(welk){K.strich([[-25,-3],[-29,4],[-27,10]],1.6,.2)}else{K.strich([[-25,-3],[-31,3],[-29,10],[-33,16]],2.2,.24);K.strich([[-25,-3],[-27,5],[-24,12],[-27,19]],2.2,.24);}};
 if(nurTitel)return yield* seite(function*(K){K.ring('YOU BLEED',50.3,-Math.PI/2-4*.245,.245);yield;K.ring('.',50.3,-.02,0);K.ring('.',50.3,Math.PI+.02,0);yield;K.ring('I GET PAID',50.3,Math.PI/2-4.5*.245,.245);yield;
  K.zeile('ARENA',-20,14.5,27);yield;K.zeile('THEORY',3,14.5,27);yield;
  /* III als geschlagene Balken zwischen zwei Zweigen */{const f=(g,st)=>{for(const x of [-11,0,11]){for(const [a,b,w,h] of [[x-2.4,17,4.8,20],[x-4.6,16,9.2,3],[x-4.6,35,9.2,3]]){if(st)g.strokeRect(a,b,w,h);g.fillRect(a,b,w,h);}}};K.heb(f,.3,1.8);yield;K.dunkel(f,1.4,.25,.6);}yield;
  for(const s of [-1,1]){K.strich([[s*20,38],[s*27,31],[s*31,21]],1.5,.2);yield;for(const [x,y,w] of [[21,33,-.3],[26,36,-1.1],[27,26,-.6],[32,29,-1.4],[31,18,-1.1]]){K.blatt(s*x,y,s>0?w:Math.PI-w,4.6,1.9,.3);yield;}}
 });
 const v=yield* seite(function*(K){K.ring('ADHVC VIVIT.VICTOR',50.3,Math.PI*.80,.238);yield;K.ziffer();
  /* Brust mit Schuppenpanzer und Mantel, reicht bis an den Perlkranz */const BR=[[-17,24],[-24,32],[-35,38],[-37,42],[-24,50],[-8,54.5],[8,54.5],[22,50],[26,44],[17,36],[9,31],[2,26]];K.frei(BR);yield;K.poly(BR,.34,9);
  for(let z=0;z<4;z++)for(let i=0;i<8;i++){const x=-14+i*5+(z&1)*2.5,y=38+z*4.4;if(x<-10+z*1.5||x>21-z*1.2||Math.hypot(x,y+2)>53)continue;K.strich([[x-2.4,y-1],[x-1.6,y+1.6],[x,y+2.6],[x+1.6,y+1.6],[x+2.4,y-1]],1,-.24);}
  K.poly([[-17,25],[-25,32],[-36,39],[-35,43],[-22,51],[-13,53],[-11,44],[-8,36],[-10,28]],.22,4,.7);yield;for(const L of [[[-17,29],[-24,37],[-29,45]],[[-13,31],[-19,41],[-22,50]],[[-10,34],[-14,43],[-16,52]]])K.strich(L,1.3,-.26);
  K.heb(g=>{g.beginPath();g.arc(-11,34,4,0,TAU);g.fill();},.34,3.6,.9);yield;K.heb(g=>{g.beginPath();g.arc(-11,34,1.4,0,TAU);g.fill();},-.3,1.2);
  K.tr([1.17,-3.5,-4]);
  K.poly([...SCHAEDEL,[18.3,-9.5],[23,-3],[27.5,2],[25,4.3],[20.5,4.8],[21.8,7.5],[19.5,9.5],[21.4,12],[18.6,14.6],[21,18.5],[18.5,23],[11,24],[4,21.5],[4.5,26],[7,30],[-3,32],[-16,29],[-16,22],...HINTEN],.42,11);
  K.poly([[3,15],[1,2],[-3,-4],[-10,-2],[-16,6],...HINTEN,[12,-26],[9,-20],[3,-17],[1,-8]].slice(3),.1,3);
  for(let i=0;i<10;i++){const x=-22+i*3.4;K.strich([[x,-24+Math.abs(i-6)*1.1],[x-2,-19+Math.abs(i-6)*1.1]],1.1,-.12);}for(let i=0;i<6;i++)K.strich([[-22+i*2.2,-4+i*1.2],[-19+i*2,2+i*1.1]],1.1,-.13);
  K.strich([[8,-12.5],[14,-14.6],[20,-12.4]],2.6,.2);yield;K.poly([[9.5,-7.6],[13.5,-10],[17.5,-7.8],[13.5,-5.8]],-.2,1.6);yield;K.heb(g=>{g.beginPath();g.arc(14.6,-7.8,1.6,0,TAU);g.fill();},.26,1.5);yield;K.strich([[9,-4.4],[13,-3.4],[17,-4.8]],1,-.1);
  K.strich([[18,3.2],[20.5,1],[22.8,3.4]],1.3,-.18);yield;K.strich([[16,2],[11.6,6],[10.4,11.5]],1.2,-.15);
  K.poly([[10.5,7],[16,8.2],[21.5,8.4],[20.5,11.2],[15,12.2],[11.5,10.4]],-.34,1.4);yield;for(const x of [13,15.6,20.3])K.heb(g=>g.fillRect(x-1,8.2,2,2.6),.42,1);
  K.poly([[-6,-4],[-2.4,-6],[-.4,-2],[-3,3.4],[-5.6,3]],.18,1.8,.6);yield;K.strich([[-3.6,-3.6],[-2.2,-1.4],[-3.8,.8]],1,-.2);
  K.strich([[2,18.5],[-2,13],[-3,6]],1.4,-.1);yield;K.strich([[-9,19],[-2,30]],2.4,.1);
  K.strich([[5,-1],[8.2,4],[9,8],[7.6,15]],1.7,-.27);yield;for(const y of [2,6.5,11])K.strich([[5.4+y*.17,y+.6],[10+y*.05,y-.6]],1,-.2);
  kranz(K,false);yield;K.tr(null);});
 yield;
 const h=yield* seite(function*(K){K.zeile('VIXIT',42.5,11.5);yield;K.strich([[-46,31.5],[0,31.5],[46,31.5]],1.8,.3);yield;K.strich([[-45,33.6],[0,33.6],[45,33.6]],.9,-.12);
  K.schwert(-41,25,.95);yield;K.schwert(41,25,-.95);yield;K.tr([1.13,3,-5.5]);
  K.frei([...SCHAEDEL,[17.6,-9.5],[20.6,-4.8],[17,-1],[16.5,3],[19.6,5.2],[20.5,12],[21,20.5],[18.5,24.5],[11,25.2],[2,22.5],[-3,17],[-4,30],[-14,30],[-14,11],...HINTEN]);
  K.poly([...SCHAEDEL,[17.6,-9.5],[20.6,-4.8],[17,-1],[16.5,3],[19.6,5.2],[20,9.4],[12,10],[5,9],[2,5],[-5,7],[-11,9],...HINTEN],.42,11);
  K.poly([[-5,3],[-1,3],[1.5,9],[6,13],[13,14],[19.5,13],[20,17],[21,20.5],[18.5,24.5],[11,25.2],[2,22.5],[-3,16]],.36,5,.8);
  K.poly([[6.8,-7],[9,-12],[14.6,-12.8],[18,-9],[16.4,-3.6],[11,-2]],-.62,2.6);yield;K.poly([[17,-2.4],[18.2,1],[15.6,3.6],[13.4,1.6]],-.5,1.6);
  K.strich([[7,-.6],[2,1.2],[-4,.6],[-9,-1]],3,.2);yield;K.poly([[4,-6],[2,-1.6],[-4,-2],[-6,-8],[-1,-12]],-.13,3.5);
  K.poly([[6,8.6],[13,9.4],[20.4,9.2],[20,13.6],[13,14.4],[7,13]],-.3,1);
  for(const x of [8,10.5,13,15.4,20])K.heb(g=>g.fillRect(x-1,7.8,2.1,4),.5,1);yield;for(const x of [8,10.5,13,15.4,17.9])K.heb(g=>g.fillRect(x-1,12.4,2.1,3.2),.46,1);yield;K.nacht([[16.8,8],[18.8,8],[18.8,12],[16.8,12]],.25);/* Zahnlücke wie im Gesicht */
  K.nacht([[8,-7],[10,-11],[14.4,-11.6],[16.8,-8.6],[15.6,-4.4],[11,-3]],.3);yield;K.nacht([[17,-1.6],[17.6,.8],[15.6,2.8],[14.2,1.4]],.3);yield;K.strich([[-12,-28],[-10,-22],[-13,-17],[-10,-12]],1,-.2);yield;K.strich([[-24,-6],[-17,-7],[-13,-3],[-8,-4]],1,-.14);
  K.strich([[4.8,2],[7.4,4.4],[8.6,7.4]],1.6,-.32);yield;K.strich([[8.4,15],[7.4,19.4]],1.6,-.3);yield;K.strich([[5,18],[10,16.8]],1,-.22);
  for(const [x,y] of [[-9,13],[-9.5,19.5],[-9,26]])K.poly([[x-5,y-2.4],[x+4,y-2.4],[x+4.6,y+2],[x-4.4,y+2.4]],.3,2.4,.6);
  kranz(K,true);yield;K.tr(null);yield;K.blatt(-41,-3,1.1,5,1.9,.3);yield;K.blatt(40,0,-.9,5,1.9,.3);yield;K.blatt(-20,27.5,.25,5,1.8,.3);yield;K.blatt(33,28,-.3,4.6,1.7,.3);});
 return {v,h};}
const strahl=[0,0,0],STUFEN=[.03,.15,.27,.4,.54,.69,.86,1.06];
// m Mitte, n Achse der Scheibe (zeigt aus der Vorderseite), ob = Richtung „oben“ der Prägung, r Halbmesser; umgebung(x,y,z) → [r,g,b] 0…2: was sich im Silber spiegelt
function muenze(P,m,n,ob,r,umgebung,o={}){const PG=o.praegung||praegung(),{f:N,u:U,a:Q}=achsen(n,ob),h=r*.075,C=P.C,{w,h:hh,c,z}=P;P.ort(m[0],m[1],m[2],T0);const Z=T0[2];if(!(Z>=NAH))return;const R=P.f/Math.max(2,Z-r)*r*1.03,X0=Math.max(0,Math.floor(T0[0]-R)),X1=Math.min(w-1,Math.ceil(T0[0]+R)),Y0=Math.max(0,Math.floor(T0[1]-R)),Y1=Math.min(hh-1,Math.ceil(T0[1]+R));
 const ox=C[0]-m[0],oy=C[1]-m[1],oz=C[2]-m[2],on=ox*N[0]+oy*N[1]+oz*N[2],ou=ox*U[0]+oy*U[1]+oz*U[2],oq=ox*Q[0]+oy*Q[1]+oz*Q[2],sicht=on>0?1:-1,GS=(sicht>0?PG.v:PG.h).S,G=GS[Math.max(0,Math.min(3,Math.floor(Math.log2(MN/(2*R))+.3+(Math.abs(on)<.5*Math.hypot(ox,oy,oz)?1:0))))|0],GW=G.w;
 for(let Y=Y0;Y<=Y1;Y++)for(let X=X0;X<=X1;X++){const a=(X+.5-P.cx)/P.f,b=(P.cy-Y-.5)/P.f,vz=P.cp+b*P.sp,wy=b*P.cp-P.sp,dx=a*P.ca-vz*P.sa,dz=-a*P.sa-vz*P.ca,dy=wy,dn=dx*N[0]+dy*N[1]+dz*N[2],du=dx*U[0]+dy*U[1]+dz*U[2],dq=dx*Q[0]+dy*Q[1]+dz*Q[2];
  let t=(sicht*h-on)/dn,u=ou+du*t,q=oq+dq*t,nx,ny,nz,ka=1;const rr=u*u+q*q;
  if(t>0&&rr<=r*r){const i=Math.min(GW-1,Math.max(0,(-q*sicht/r*.5+.5)*GW|0)),j=Math.min(GW-1,Math.max(0,(.5-u/r*.5)*GW|0)),k=j*GW+i,fl=Math.min(1,Math.abs(dn)*1.5),gx=G.N[k*2]/127*fl,gy=G.N[k*2+1]/127*fl,/* flach gesehen wird die Prägung ruhig statt zu flimmern */l=1/Math.sqrt(1+gx*gx+gy*gy);nx=(N[0]*sicht-Q[0]*sicht*gx+U[0]*gy)*l;ny=(N[1]*sicht-Q[1]*sicht*gx+U[1]*gy)*l;nz=(N[2]*sicht-Q[2]*sicht*gx+U[2]*gy)*l;ka=G.K[k]/255;}
  else{// Rand: Zylinder, geriffelt
   const A=du*du+dq*dq,B=ou*du+oq*dq,D2=B*B-A*(ou*ou+oq*oq-r*r);if(D2<0||A<1e-9)continue;t=(-B-Math.sqrt(D2))/A;const v=on+dn*t;if(t<=0||v>h||v<-h)continue;u=ou+du*t;q=oq+dq*t;const w2=Math.atan2(q,u),ri=Math.sin(w2*90)*.55,cu=Math.cos(w2),cq=Math.sin(w2);nx=U[0]*(cu-cq*ri)+Q[0]*(cq+cu*ri);ny=U[1]*(cu-cq*ri)+Q[1]*(cq+cu*ri);nz=U[2]*(cu-cq*ri)+Q[2]*(cq+cu*ri);const l=1/Math.hypot(nx,ny,nz);nx*=l;ny*=l;nz*=l;ka=.9;}
  const j=Y*w+X;if(t>=z[j])continue;/* t = Tiefe entlang der Blickachse */const dl=1/Math.sqrt(dx*dx+dy*dy+dz*dz),s=-2*(dx*nx+dy*ny+dz*nz);umgebung((dx+nx*s)*dl,(dy+ny*s)*dl,(dz+nz*s)*dl,strahl);z[j]=t;const kk=ka*(o.hell??1),lu=(strahl[0]*.3+strahl[1]*.5+strahl[2]*.2)*kk,sf=STUFEN[lu>=1?7:lu<=0?0:Math.round(lu*7)],f=kk*sf/Math.max(.02,lu),st=v=>{v=v*f*255;return v>255?255:v|0;};/* acht feste Helligkeiten wie von Hand gemalt, kein Verlauf */c[j]=pack(st(strahl[0]),st(strahl[1]),st(strahl[2]));}}

// ---------- Lichtschein in Pixeln ----------
// Statt weicher Verläufe: Ringe fester Helligkeit, an den Grenzen gerastert, im Punktmaß des kleinen Bilds. farben = [Anteil des Halbmessers, Farbe] von innen nach außen; x,y in Bildpunkten, r Halbmesser in Punkten des kleinen Bilds
const SCHEIN=new Map(),BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function schein(P,name,farben,x,y,r,a){if(a<=0)return;const {G,B}=VG;let c=SCHEIN.get(name);if(!c){const N=128;c=mk(N*2,N*2);const g=c.getContext('2d'),im=g.createImageData(N*2,N*2),d=new Uint32Array(im.data.buffer),F2=farben.map(([u,f])=>[u,packHex(f)]);for(let j=0;j<N*2;j++)for(let i=0;i<N*2;i++){const q=Math.hypot(i+.5-N,j+.5-N)/N+(BAY[(j&3)*4+(i&3)]/16-.5)*.045,f=F2.find(v=>q<v[0]);d[j*N*2+i]=f?f[1]:0;}g.putImageData(im,0,0);SCHEIN.set(name,c);}
 const u=B.W/P.w,R=Math.round(r)*u;VG.flach();G.globalCompositeOperation='screen';G.globalAlpha=Math.min(1,Math.round(a*12)/12);G.drawImage(c,Math.round(x/u)*u-R,Math.round(y/u)*u-R,R*2,R*2);VG.flach();}

// ---------- Klänge ----------
Object.assign(VG.EIGEN,{
 surren(A,z,t,v){for(const [f,a] of [[2637,.5],[3951,.25],[5274,.12]]){const o=A.createOscillator(),g=A.createGain(),l=A.createOscillator(),lg=A.createGain();o.frequency.value=f;l.frequency.setValueAtTime(5,t);l.frequency.linearRampToValueAtTime(13,t+2.4);lg.gain.value=a*v*.06;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a*v*.07,t+.5);g.gain.linearRampToValueAtTime(0,t+2.6);l.connect(lg);lg.connect(g.gain);o.connect(g);g.connect(z);o.start(t);l.start(t);o.stop(t+2.7);l.stop(t+2.7);}},
 wirbel(A,z,t,v){for(let i=0;i<34;i++){const a=t+i*.062+i*i*.0007,o=A.createOscillator(),g=A.createGain();o.frequency.value=3100+(i&1)*420;g.gain.setValueAtTime(v*.09*(1-i/40),a);g.gain.exponentialRampToValueAtTime(.0008,a+.05);o.connect(g);g.connect(z);o.start(a);o.stop(a+.06);}},
 sand(A,z,t,v){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain(),o=A.createOscillator(),h=A.createGain();s.buffer=VG.rauschen(A,.5);f.type='bandpass';f.Q.value=.6;f.frequency.setValueAtTime(1500,t);f.frequency.exponentialRampToValueAtTime(420,t+.2);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.36);s.connect(f);f.connect(g);g.connect(z);s.start(t);o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(48,t+.12);h.gain.setValueAtTime(v*.9,t);h.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(h);h.connect(z);o.start(t);o.stop(t+.22);},
 schnauben(A,z,t,v){for(const [d,l,k] of [[0,.2,1],[.24,.42,.8]]){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain(),m=A.createOscillator(),mg=A.createGain();s.buffer=VG.rauschen(A,.8);f.type='bandpass';f.Q.value=1.1;f.frequency.setValueAtTime(700,t+d);f.frequency.linearRampToValueAtTime(260,t+d+l);g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(v*k,t+d+.04);g.gain.linearRampToValueAtTime(0,t+d+l);m.frequency.value=27;mg.gain.value=v*k*.5;m.connect(mg);mg.connect(g.gain);s.connect(f);f.connect(g);g.connect(z);s.start(t+d);s.stop(t+d+l+.02);m.start(t+d);m.stop(t+d+l);}},
 tuch(A,z,t,v){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=VG.rauschen(A,.6);f.type='bandpass';f.Q.value=.5;f.frequency.setValueAtTime(350,t);f.frequency.linearRampToValueAtTime(1100,t+.16);f.frequency.linearRampToValueAtTime(300,t+.42);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.12);g.gain.linearRampToValueAtTime(0,t+.44);s.connect(f);f.connect(g);g.connect(z);s.start(t);}});
window.VGRAUM={schein,bild,flaeche,kasten,glied,toene,hand,achsen,maultier,ansichten,tafel,kette,reif,muenze,praegung,praegungVorab,titelVorab,GOLD,RUBIN,SMAR,WN};
})();
