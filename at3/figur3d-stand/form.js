// WAS DIE DATEI TUT: KD2 (KAMPF3D_FAHRPLAN.md): Formen der 3D-Figur für den Grafikchip. Baut aus dem Aussehen eines Mannes EINMAL ein festes Netz mit Knochen und ein kleines Tonbild (welcher Stoff, welcher Muskelton je Hautstelle).
// Danach ändern sich je Bild nur noch die Knochen (F3.knochen, reine Rechnung). Gemalt wird in chip.js. Maße und Muskeln kommen aus dist/figur/teile.js (FORM, MUSKEL, KLEID) und ruestung.js, das Spiel lädt nichts hiervon.
// Achsen am Mann: x zu seiner linken Hand, y nach unten, z nach vorn; ein Schritt = ein Figurenpunkt. Kopf, Haar, Bart, Helm und Gesicht stehen in aussehen.js, Waffe und Schild in waffen.js.
(function(){'use strict';const API=MG.figurTeile,{FORM,MUSKEL,KLEID,RUESTUNG:RU}=API,RAD=Math.PI/180;
const cl=(v,a,b)=>v<a?a:v>b?b:v,glatt=u=>{u=cl(u,0,1);return u*u*(3-2*u)};
const mix=(a,b,f)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-f)+parseInt(b.slice(i,i+2),16)*f).toString(16).padStart(2,'0')).join(''),dunkel=(c,f=.26)=>mix(c,'#1a1a1c',f),hell=(c,f=.3)=>mix(c,'#fff0d0',f);
// ── Rechnen ──
const add=(a,b,f=1)=>[a[0]+b[0]*f,a[1]+b[1]*f,a[2]+b[2]*f],sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],kreuz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]),norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},lerp=(a,b,f)=>[0,1,2].map(i=>a[i]+(b[i]-a[i])*f);
// Achsenkreuz [X,Y,Z]; dreh = zu seiner Linken, neig = nach vorn, kipp = zu seiner linken Seite (Grad)
const mal=(R,v)=>[0,1,2].map(i=>R[0][i]*v[0]+R[1][i]*v[1]+R[2][i]*v[2]),malM=(A,B)=>B.map(v=>mal(A,v));
const lage=(dreh=0,neig=0,kipp=0)=>{const s=Math.sin,c=Math.cos,a=dreh*RAD,p=neig*RAD,r=kipp*RAD;return malM(malM([[c(a),0,-s(a)],[0,1,0],[s(a),0,c(a)]],[[1,0,0],[0,c(p),-s(p)],[0,s(p),c(p)]]),[[c(r),s(r),0],[-s(r),c(r),0],[0,0,1]])};
const weich=(A,t)=>{t=cl(t,0,A.length-1.0001);const i=t|0,f=t-i,a=A[Math.max(0,i-1)],b=A[i],c=A[i+1],d=A[Math.min(A.length-1,i+2)];return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))};
const stelle=(Y,y)=>{let i=0;while(i<Y.length-2&&Y[i+1]<y)i++;return i+cl((y-Y[i])/(Y[i+1]-Y[i]),0,1)};
const knick=(p,q,l,pol)=>{const d=sub(q,p),w=len(d),e=norm(d),n=norm(sub(pol,e.map(v=>v*dot(pol,e))));return add(lerp(p,q,.5),n,w<2*l?Math.sqrt(l*l-w*w/4):0)};

// ════ Knochen ════ jeder ist ein Achsenkreuz R mit Ort p. Rumpfteile rechnen in Maßen der ruhenden Figur, Glieder ab ihrem Gelenk (y den Knochen entlang, z zur Beuge)
const KN=['becken','brust','hals','kopf','gesicht','oberarmR','oberarmL','unterarmR','unterarmL','handR','handL','schenkelR','schenkelL','wadeR','wadeL','fussR','fussL','waffe','schild',/* KD4b: was am Kopf hängt und schwingt */'kopfHinten','kopfR','kopfL','kopfBart','kopfBusch'],K=Object.fromEntries(KN.map((n,i)=>[n,i]));
const CY=-49.6,KOPF=-65.7/* Kopfmitte der ruhenden Figur */;
// Töne: 0 Licht, 1 Grund, 2 Halbschatten, 3 Schatten, dahinter dunklere fürs hintere Glied. Metall und Haar gehen denselben Weg, nur mit mehr Stufen
const reihe=(c,s,l)=>{const t=dunkel(s,.2);return[hell(c,l),c,mix(c,s,.5),s,mix(s,t,.5),t]},sieben=(c,matt)=>[mix(c,'#fffdf2',matt?.4:.8),mix(c,'#fffbe8',matt?.2:.42),c,mix(c,'#26283a',.13),mix(c,'#1f2030',.3),mix(c,'#1b1a26',.5),mix(c,'#1b1a26',.68)];

// ════ Netz ════ Punkte [Ort 3, Richtung 3, Tonbild 2, Beugen 3, Knochen a b, Gewicht b, Teil, Gruppe, Lichtart, Hebung]
const BREIT=17,TB=512,SP=48,ZL=9/* Rock: Spalten rundum, Zeilen vom Gurt zum Saum */,GR={rumpf:1,armr:2,arml:3,beinr:4,beinl:5,kopf:6,helm:7,waffe:8,schild:9,rock:10,haar:120/* Strähnen, Zöpfe, lange Bärte */},MUSK=1,STREIF=2/* schmaler Streifen: weicht dem Stoff in den oberen sechs Bit, wenn er im Bild zu schmal wird */,LINIE=4/* Falte im Rock: im Bild immer durchgehend, chip.js (KD8a0-4) */,OHNEKANTE=128;
class Netz{constructor(){this.V=[];this.I=[];this.J={frei:[],strang:[],helm:[]};/* KD8b0: eigene Listen für Helm, Haar darunter und Strähnen, siehe ruestung/helme.js */this.tb=new Uint8Array(TB*TB*4);this.farben=[];this.namen={};this.teil=0;this.muster=new Map()}
 stoff(name,F){if(this.namen[name]!=null)return this.namen[name];this.farben.push(F);return this.namen[name]=this.farben.length}
 /* KD8b0: jedes Stück an die tiefste freie Stelle statt in Reihen, braucht rund halb so viel Platz */platz(b,h){const H=this.H??=new Uint16Array(TB);let bx=-1,by=TB;for(let x=0;x+b<=TB;x++){if(x&&H[x]===H[x-1]&&H[x+b-1]>=H[x-1])continue;let y=0;for(let i=x;i<x+b&&y<by;i++)if(H[i]>y)y=H[i];if(y<by){by=y;bx=x}}if(bx<0||by+h>TB)throw Error('Tonbild voll');H.fill(by+h,bx,bx+b);return[bx,by]}
 punkt(x,y,q,fl){const i=(y*TB+x)*4;if(!q){this.tb[i+3]=0;return}this.tb[i]=q[0];this.tb[i+1]=q[1];this.tb[i+2]=fl|(q[2]||0);this.tb[i+3]=255}
 // T {name, gruppe, licht: 0 Haut 1 Rumpf 2 Kopf 3 Metall, kn, heb, musk, ohneKante}; R Zeilen, S Spalten; ort(i,j) → {p,n?,f?,k2?,w?}; tv = Texelzeile je Netzzeile; farbe(zeile,spalte 0..1)
 flaeche(T,R,S,ort,tv,tw,farbe,rund=true){const id=++this.teil,th=Math.ceil(tv[R-1])+1,[tx,ty]=this.platz(tw,th),C=rund?S:S-1,G=[...Array(R)].map((_,i)=>[...Array(S)].map((_,j)=>ort(i,j))),n0=this.V.length/BREIT,fl=T.musk?MUSK:0;
  const N=G.map((z,i)=>z.map((q,j)=>{if(q.n)return q.n;const a=G[Math.max(0,i-1)][j].p,b=G[Math.min(R-1,i+1)][j].p,l=z[rund?(j+S-1)%S:Math.max(0,j-1)].p,r=z[rund?(j+1)%S:Math.min(S-1,j+1)].p;return norm(kreuz(sub(b,a),sub(r,l)))}));
  let sg=0;if(rund)for(let i=0;i<R;i++){const m=G[i].reduce((s,q)=>add(s,q.p,1/S),[0,0,0]);for(let j=0;j<S;j++)sg+=dot(N[i][j],sub(G[i][j].p,m))}const vz=rund&&sg<0?-1:1;
  for(let i=0;i<R;i++)for(let j=0;j<=C;j++){const q=G[i][j%S],n=N[i][j%S].map(v=>v*(q.n?1:vz)),f=q.f||[0,0,0];this.V.push(...q.p,...n,tx+j/C*tw,ty+.02+tv[i],...f,T.kn,q.k2??T.kn,q.w||0,id,(GR[T.gruppe]||T.gruppe)+(T.ohneKante?OHNEKANTE:0),T.licht+(T.heb||0)*16)}
  const ZI=this.J[T.nur||T.gruppe]||this.I;for(let i=0;i<R-1;i++)for(let j=0;j<C;j++){const a=n0+i*(C+1)+j,b=a+C+1;if(T.dreh)ZI.push(a,b,a+1,b,b+1,a+1)/* KD8a0-3: beide Dreiecke gleich herum, chip.js unterscheidet am Rock innen und außen */;else ZI.push(a,b,a+1,b+1,b,a+1)}
  for(let y=0;y<th;y++){let i=0;while(i<R-2&&tv[i+1]<y+.5)i++;const z=i+cl((y+.5-tv[i])/((tv[i+1]-tv[i])||1),0,1);for(let x=0;x<tw;x++)this.punkt(tx+x,ty+y,farbe(z,(x+.5)/tw),fl)}return id}
 // Schlauch aus Ringen {c Mitte, X, Z Achsen, r:[x+,x-,z+,z-], e Rundung (2 = Ellipse), u, fr: Zuwachs beim Beugen}. farbe({s quer -1..1, v vorn -1..1, w Winkel (0 vorn, + zu seiner Linken), u, x: Weg am Umfang}) → [Stoff,Ton] oder null
 // T.fein: kleineres Tonbild für einfarbige Teile (KD8b0)
 schlauch(T,L,farbe,S=20){const X0=[1,0,0],Z0=[0,0,1],sp=(a,e)=>{const w=a*2*Math.PI,c=Math.cos(w),s=Math.sin(w);return[Math.sign(c)*Math.abs(c)**(2/e),Math.sign(s)*Math.abs(s)**(2/e)]},R=L.length;let um=0;const tv=[0];for(let i=0;i<R;i++){const r=L[i].r;um=Math.max(um,(r[0]+r[1]+r[2]+r[3])*1.57);if(i)tv.push(tv[i-1]+Math.max(.2,2*(T.fein||1)*(len(sub(L[i].c,L[i-1].c))+.5*Math.abs(r[2]-L[i-1].r[2]))))}
  const ring=(k,x,z,r)=>add(add([0,0,0],k.X||X0,x*(x>0?r[0]:r[1])),k.Z||Z0,z*(z>0?r[2]:r[3]));
  return this.flaeche(T,R,S,(i,j)=>{const k=L[i],[x,z]=sp(j/S,k.e||2);return{p:add(k.c,ring(k,x,z,k.r)),f:k.fr?add(ring(k,x,z,k.fr),[0,k.fy||0,0]):null,k2:k.k2,w:k.w}},tv,Math.max(8,Math.ceil(um*2*(T.fein||1))),(z,a)=>{const i=Math.min(R-2,z|0),f=z-i,k=L[i],k1=L[i+1],[x,v]=sp(a,k.e||2);return farbe({s:x,v,w:Math.atan2(x,v)/RAD,u:k.u+(k1.u-k.u)*f})})}
 kugel(T,c,r,farbe,S=14){return this.schlauch(T,[-90,-60,-30,0,30,60,90].map(a=>({c:add(c,[0,1,0],Math.sin(a*RAD)*r[1]),r:[r[0],r[0],r[2],r[2]].map(v=>Math.max(.05,v*Math.cos(a*RAD))),u:Math.sin(a*RAD)})),farbe,S)}
 // Gemalter Fleck: ganze Punkte, rasten in chip.js aufs Bildraster ein
 fleck(M,F){const k=M.join('/')+Object.keys(F).join()+Object.values(F).join();let p=this.muster.get(k);if(!p){const b=Math.max(...M.map(z=>z.length)),h=M.length,[x,y]=this.platz(b+1,h+1);for(let j=0;j<=h;j++)for(let i=0;i<=b;i++)this.punkt(x+i,y+j,F[M[j]?.[i]],0);this.muster.set(k,p=[x,y,b,h])}return p}}
// feste Töne: 16 + Stufe. Muskeltöne: 0 Grund, 1 Halbschatten, 2 Schatten, 3 Licht
const fest=t=>16+t,mt=k=>k===-1?3:k;

// ════ Der Mann ════ m = {S torsoStatur, sw, mk, thin, bmk, bthin, skin, shade, cloth, hair, style, bart 0..7, frau, gross, nackt, panzer {material,q} oder je Teil {chestplate:{material,q},leftarm:…} (KD8a0), waffe, schild, helm}
function baue(m){const n=new Netz(),{S}=m,mk=S.mk,fat=S.fat,RS=ruestung(m.panzer),pz=RS.chestplate,nackt=!!m.nackt&&!pz,B={n,m,K,stoffe:pz,ruestung:RS};
 // KD8a0: jedes der sieben Teile (der Helm ist das achte, m.helm) hat eigenen Stoff und eigene Güte. form(P,teil,u) = so viel höher liegt das Blech an dieser Stelle (F3.SATZ, Dateien in ruestung/)
 const form=(P,teil,u)=>P?.satz?.[teil]?.(u)||0;
 const HA=n.stoff('haut',reihe(m.skin,m.shade,.28)),TU=n.stoff('tuch',reihe(m.cloth,dunkel(m.cloth,.27),.13)),LE=n.stoff('lende',reihe(KLEID.lende[0],KLEID.lende[1],.06)),GU=n.stoff('gurt',reihe(KLEID.gurt[0],KLEID.gurt[1],.1)),BA=n.stoff('band',reihe(KLEID.armband,dunkel(KLEID.armband,.3),.1)),SO=n.stoff('sohle',[KLEID.sohle,KLEID.sohle,KLEID.sohle,KLEID.sohle,KLEID.sohle,KLEID.sohle]),RI=n.stoff('riemen',reihe(KLEID.riemen,dunkel(KLEID.riemen,.3),.1)),SN=n.stoff('schnalle',[KLEID.schnalle[0],KLEID.schnalle[1]]);
 Object.assign(B,{HA,TU,LE,reihe,sieben,fest,mt});
 // Rüstung: dieselben Muster wie in 2D (dist/figur/ruestung.js, freigegeben mit PK1b). Gemalter Schatten am linken Rand entfällt, den macht hier das Licht auf der Form
 const satzR=(n0,F)=>F&&n.stoff(n0,[F.l,F.g,F.h,F.d,mix(F.d,'#1a1a1c',.14),mix(F.d,'#1a1a1c',.28)]),FARB=new Map(),farbenVon=P=>{let L=FARB.get(P);if(!L){const RT=RU.toene(P),k=FARB.size?'#'+FARB.size:'';FARB.set(P,L=[['panzer',RT],['eisen2',RT.e],['besatz',RT.b]].filter(q=>q[1]).map(([n0,F])=>[satzR(n0+k,F),F]))}return L},
  ausF=(c,P=pz)=>{for(const[r,F]of farbenVon(P))for(const[k,t]of[['g',0],['h',1],['d',2],['l',3]])if(F[k]===c)return[r,t];return[n.stoff('einzel'+c,reihe(c,dunkel(c,.3),.3)),0]},
  amGlied=(P,u,L,teil,v)=>{const c=RU.glied(P,{x:0,y:0},{x:0,y:1},{u:Math.floor(u)+.5,len:L,s:cl(v*9,-7.3,9),h:9},teil);return c?ausF(c,P):[HA,0]};
 // ── Rumpf ── jede Zeile hat die Breite von vorn (S.w) und die Tiefe der Seite (FORM.tiefe)
 const Y=FORM.stuetzen(CY),T=FORM.tiefe(S),bru=FORM.brustUnten(CY,mk,fat),vz=Math.round(CY-5.5),un=FORM.gurtO-2-vz,fr=!!m.frau,dick=pz?.dick?1:pz?.mat==='leather'?.35:0,
  taille=y=>fr?1-.1*Math.exp(-(((y+36.5)/4.6)**2))+.07*Math.exp(-(((y+26)/4.5)**2))-.04*Math.exp(-(((y+53)/4)**2)):1,bauch=y=>y>-43&&y<-27?S.bel*Math.sin((y+43)/16*Math.PI):0,busen=y=>fr?1.15*Math.exp(-(((y+44.6)/3)**2)):0,
  mass=(y,d=0)=>{const t=stelle(Y,y);return[weich(S.w,t)*taille(y)+bauch(y)*.35+d,weich(T.V,t)*(fr&&y>-42?.95:1)+busen(y)+bauch(y)*1.5+d,weich(T.H,t)+d]};
 const rumpf=(TT,y0,y1,r,farbe,N=22,S1=28,e=2.25)=>{const L=[];for(let i=0;i<=N;i++){const y=y0+(y1-y0)*i/N,[w,V,H]=r(y),g=glatt((-31-y)/11);/* KD4b Atem: so weit wölbt sich diese Zeile beim Einatmen (Brust vor und breit, Bauch vor, der Dicke mit dem ganzen Bauch) */const ab1=Math.exp(-(((y+46.5)/5.5)**2)),ab2=Math.exp(-(((y+36)/5)**2))*(.45+(fr?0:Math.min(1,S.bel*.28)));L.push({c:[0,y,0],r:[w,w,V,H],fr:[ab1*.62+ab2*.25,ab1*.62+ab2*.25,ab1*1.15+ab2,ab1*.4],u:y,e,k2:K.brust,w:g})}const zu=(k,f,dy)=>({...k,c:[0,k.u+dy,0],r:k.r.map(v=>v*f)});L.unshift(zu(L[0],.03,-1.3),zu(L[0],.55,-1.1));L.push(zu(L.at(-1),.03,.1));return n.schlauch({kn:K.becken,gruppe:'rumpf',licht:1,...TT},L,farbe,S1)};
 const P0={vz,gurt:FORM.gurtO,br:bru,fat,zaehl:{brust:0,ruecken:0}},band=[CY+3.2,CY+8.2];
 rumpf({name:'rumpf',musk:1},vz-.2,-24.2,y=>mass(y,dick*(y>-53?1:.4)+form(pz,'brust',y)),q=>{const y=q.u,w=mass(y)[0],s=q.s*w,vorn=q.v>0,a=Math.abs(s);
  if(pz){if(y<vz+.6&&a<4)return[HA,2];const c=RU.brust(pz,0,{l:-99,r:99},{y:Math.max(vz,Math.floor(y)),a:w},{vorn,s:q.s,st:1},P0);return c?ausF(c):[HA,0]}
  if(!nackt&&vorn&&y<vz+3.4){const d=y-vz;if(d<1.4?a<3.7:d<2.4?a<2.7:a<1.6)return[HA,d<1.4?2:0]}
  if(nackt&&fr&&y>band[0]&&y<band[1])return[TU,y>band[1]-1||vorn&&a<.6&&y>band[0]+1.2?1:0];
  const mm=(nackt?mk:vorn?Math.max(.22,mk*.7):Math.max(mk,.42))*(fr?.8:1);let k=MUSKEL[vorn?'muskelVorn':'muskelHinten'](s-.5,w,Math.floor(y)-vz,bru-vz,un,mm,nackt?fat:0,nackt?S.duenn:0);if(k>0&&Math.abs(q.s)>.9)k=0;
  if(fr&&nackt&&vorn&&y<bru+2&&y>band[0]-3)k=0;
  if(!nackt){if(vorn&&y>bru+1)k=0;if(k===2&&(vorn||a>.7))k=1;if(k===-1&&mk<.6)k=0;if(vorn&&k===0&&(Math.abs(s+4.5)<.5&&y>CY+12||Math.abs(s-3.5)<.5&&y>CY+13))k=1}
  if(!vorn&&k===0&&y>=-37&&y<-32){const e=(y+37)*.34;if(a>1.1+e&&a<2.2+e)k=1}
  return[nackt?HA:TU,mt(k)]});
 // ── Gürtel und Rock ── der Rock liegt um beide Schenkel: seine Weite rechnet F3.rock je Bild, das Netz kennt nur Zeile und Richtung
 const ab=nackt?-30.4:-28,zeile=-18+(pz?RU.rockLang(pz):0)/* letzte Zeile des Rocks */,bis=nackt?-22:zeile+.6;B.rock={ab,bis,oben:nackt?ab:ab-1.6/* unter dem Gurt */,ST:ZL,nackt,mass,schlitz:pz?.satz?.schlitz||0};
 {const RG=pz&&(pz.mat==='metal'?'#6b4e34':pz.mat==='medium'?pz.L.leather:pz.grund),RO=nackt?LE:pz?n.stoff('rock',reihe(RG,dunkel(RG,.3),.08)):TU,S1=SP,sek=16,STR=12/* Streifen am Rüstungsrock: fünf Punkte breit wie in 2D, gerade Zahl, damit Zungen und Lücken aufgehen */,Z=ZL,e0=nackt?.5:.62,eck=w=>{const c=Math.cos(w),s=Math.sin(w);return[Math.sign(c)*Math.abs(c)**e0,Math.sign(s)*Math.abs(s)**e0]};
  // Richtungen nach gleichem Weg am Umfang, damit Falten und Streifen rundum gleich breit sind
  const UM=[],W0=[0];for(let i=1;i<=720;i++){const a=eck((i-1)*Math.PI/360),b=eck(i*Math.PI/360);W0.push(W0[i-1]+Math.hypot((b[0]-a[0])*1.25,b[1]-a[1]))}for(let j=0,i=0;j<S1;j++){const z=j/S1*W0[720];while(W0[i+1]<z)i++;UM.push(eck((i+(z-W0[i])/(W0[i+1]-W0[i]))*Math.PI/360))}
  if(pz){B.rock.streifen=[...Array(STR)].map((_,i)=>[(i*5-1)/STR/5,(i*5+1)/STR/5].map(a=>((a%1)+1)%1*S1))}
  B.rock.UM=UM;B.rock.stoff=RO;/* KD8a0-3: Farbe des Schattens innen */n.flaeche({name:'rock',gruppe:'rock',licht:1,dreh:1,kn:40/* besonderer Knochen: k2 = Spalte, p = [Deckel?, Zeile, 0], den Ort rechnet tuch() */},Z+2,S1,(i,j)=>({p:[i===0||i===Z+1?1:0,cl(i-1,0,Z-1),0],k2:j,n:norm([UM[j][0],-.12,UM[j][1]])}),[0,.01,...[...Array(Z-1)].map((_,i)=>(i+1)*(bis-ab)*2/(Z-1)),(bis-ab)*2+6/* eigene Zeilen für den Deckel unten, sonst hat er die Löcher der Fransen */],pz?STR*10:128,(z,a)=>{const y=ab+cl(z-1,0,Z-1)/(Z-1)*(bis-ab),f=a*sek+.5,k=Math.floor(f)%sek,r=f-Math.floor(f);if(z>Z+.16)return[RO,2];
   if(nackt)return[LE,y>bis-1?2:0];if(pz){/* Saum je Güte wie PK3a. Das Tuch weicht dem Leder, wo ein ganzer Streifen im Bild schmaler als gut ein Punkt würde (knochen, chip.js): dort gab es Lücken */const v=Math.floor(a*STR*5+1)%(STR*5),yz=Math.min(zeile,Math.floor(y));const c=RU.rock(pz,v,0,yz,-99,99,zeile,m.cloth);if(RU.rockWeg(pz,v,0,yz,-99,99,zeile)&&!(c===m.cloth&&zeile-yz>=2&&!pz.kaputt&&pz.q!==0&&pz.q!==4/* KD8a0-4: Der Schlitz saß genau unter dem Tuchstreifen und kappte ihn, er ist dort nur noch zwei Punkte tief */))return null;return c===m.cloth?[TU,Math.floor(v/5),STREIF|RO<<2]:c===RG?[RO,0]:c===dunkel(RG,.3)?[RO,2]:ausF(c)}if(y>bis-1.05&&(k&1))return null;const falte=r<.2||r>.82;return falte&&y>-26?[RO,2,LINIE]:[RO,0]})}
 const eigenerGurt=!!F3.guertelForm?.(m.guertel);/* KD8f0: ruestung/guertel.js baut Band und Schnalle */if(!nackt&&!eigenerGurt)n.schlauch({name:'gurt',gruppe:'rumpf',licht:1,kn:K.becken,heb:1},[-31.3,-31.1,-29.9,-28.6,-27.3,-27.1].map((y,i)=>{const[w,V,H]=mass(-29),d=.8+dick+form(pz,'brust',-29),g=i%5?1:.6;return{c:[0,y,0],r:[w+d,w+d,V+d,H+d].map(v=>v*g),u:y,e:2.6}}),q=>[GU,q.u>-28.2?2:0],28);
 // Zierstück auf Brust und Rücken: ganzer Fleck wie die Schnalle
 B.zier=[];if(pz)for(const vorn of[1,0]){const Q=[],P=[];for(let y=vz;y<=FORM.gurtO;y++)Q.push({y,l:-12,r:12,m:.5,a:12});RU.zier(pz,P0,Q,vorn?0:Math.PI,(x,y,c)=>P.push([x,y,c]));if(!P.length)continue;const x0=Math.min(...P.map(q=>q[0])),x1=Math.max(...P.map(q=>q[0])),y0=Math.min(...P.map(q=>q[1])),y1=Math.max(...P.map(q=>q[1])),F={},Z=[...Array(y1-y0+1)].map(()=>Array(x1-x0+1).fill('.'));for(const[x,y,c]of P){F[c]??=[ausF(c)[0],fest([1,2,3,0][ausF(c)[1]])];Z[y-y0][x-x0]=String.fromCharCode(97+Object.keys(F).indexOf(c))}const G=Object.fromEntries(Object.keys(F).map((c,i)=>[String.fromCharCode(97+i),F[c]])),y=(y0+y1+1)/2;B.zier.push({p:[0,y,vorn?mass(y)[1]+dick:-mass(y)[2]-dick],nor:[0,0,vorn?1:-1],x:[vorn?1:-1,0,0],muster:n.fleck(Z.map(z=>z.join('')),G),ax:(x1-x0+1)/2,ay:(y1-y0+1)/2,kurz:.75,gruppe:GR.rumpf})}
 B.schnalle=nackt||eigenerGurt?null:{p:[0,-29.1,mass(-29)[1]+.9+dick+form(pz,'brust',-29)],muster:n.fleck(['abbb','abbb','abbb','aaaa'],{a:[SN,fest(1)],b:[SN,fest(0)]})};
 n.schlauch({name:'hals',gruppe:'rumpf',licht:0,kn:K.hals,ohneKante:1},[0,.33,.66,1].map(f=>({c:[0,f*12-1,0],r:fr?[2.8,2.8,2.8,3]:[3.4,3.4,3.2,3.6],u:f})),q=>[HA,q.u>.42?2:0],14);
 // ── Glieder ── vorn V, hinten R; halbkugelige Enden k0, k1
 const glied=(TT,L,V,R,k0,k1,farbe,{plus=0,von=0,bis=1,quer=.94,V2,R2,min=0}={})=>{const Z=[],ring=(u,f)=>{const t=cl(u/L,0,1)*4,pl=typeof plus==='function'?plus(u):plus,v=Math.max(min,weich(V,t))*f+pl,r=Math.max(min,weich(R,t))*f+pl,x=(v-pl+r-pl)/2*quer+pl,k={c:[0,u,0],r:[x,x,v,r],u,e:2.15};if(V2){const a=(Math.max(min,weich(V2,t))-Math.max(min,weich(V,t)))*f,b=(Math.max(min,weich(R2,t))-Math.max(min,weich(R,t)))*f;k.fr=[(a+b)*.35,(a+b)*.35,a,b]}Z.push(k)};
  if(von===0&&k0)for(const a of[88,60,32])ring(-k0*Math.sin(a*RAD),Math.cos(a*RAD));for(let i=0;i<=12;i++)ring(L*(von+(bis-von)*i/12),1);if(bis===1&&k1)for(const a of[32,60,88])ring(L+k1*Math.sin(a*RAD),Math.cos(a*RAD));else Z.push({...Z.at(-1),c:[0,Z.at(-1).u+.05,0],fr:null,r:[.05,.05,.05,.05]});if(von>0||TT.name==='aermel')Z.unshift({...Z[0],r:[.05,.05,.05,.05],fr:null});/* oben zu, sonst schaut die Haut durch den Ärmel */return n.schlauch({licht:0,...TT},Z,farbe,18)};
 for(const s of['r','l']){const G=s.toUpperCase(),vzS=s==='r'?-1:1;
  {const F=FORM.bein(m.bthin,m.bmk),g='bein'+s,P=RS[LANG[s]+'leg'],p=P?.dick?.65:P?.3:0;B['bein'+G]={F,p,P};
   glied({name:'schenkel',gruppe:g,kn:K['schenkel'+G],musk:!P},15.2,F.V,F.R,F.k0,F.k1,q=>P?amGlied(P,q.u,16.5,s+'t',q.s):[HA,mt(MUSKEL.muskelSchenkel(cl(q.u/15.2,0,1),q.v,m.bmk))],{plus:u=>p+form(P,'schenkel',u)});
   glied({name:'wade',gruppe:g,kn:K['wade'+G],musk:!P},15.2,F.v,F.r,2.7,1.6,q=>P?amGlied(P,q.u,13.4,s+'sh',q.s):[HA,mt(MUSKEL.muskelWade(cl(q.u/15.2,0,1),q.v,m.bmk))],{plus:u=>p+form(P,'wade',u)});
   const SC=P&&n.stoff('schuh'+(P.nr?'#'+P.nr:''),(c=>reihe(c,dunkel(c,.3),.3))(KLEID.schuh(P))),L=[[-3.9,-1.2,1.2,1.4],[-3.3,-2.6,2,1.7],[-1.6,-3,2.5,1.9],[1,-2.7,2.8,1.95],[4,-1.2,3.1,2],[6.6,0,2.9,2],[8,1,2.1,2],[8.5,1.8,1.1,2]].map(([z,o,b])=>({c:[0,(o+3)/2,z],X:[1,0,0],Z:[0,1,0],r:[b,b,(3-o)/2,(3-o)/2],u:z,e:3}));L.unshift({...L[0],r:[.05,.05,.05,.05]});L.push({...L.at(-1),r:[.05,.05,.05,.05]});
   n.schlauch({name:'fuss',gruppe:g,kn:K['fuss'+G],licht:0},L,q=>{const z=q.u,ob=z<1?-2.7:-2.7+(z-1)*.52,y=(ob+3)/2+q.v*(3-ob)/2;if(y>1.9&&z>-3.85)return[SO,fest(1)];if(!m.nackt&&!P&&z>=.8&&z<2.8)return[RI,0];if(P)return[SC,0];return[HA,y>1.2?1:0]},16)}
  {const F=FORM.arm(m.thin,m.mk,0),F1=FORM.arm(m.thin,m.mk,1),g='arm'+s,P=RS[LANG[s]+'arm'],PS=RS[LANG[s]+'shoulder'],p=P?.dick?.7:P?.35:0,ps=PS?.dick?.7:.35;B['arm'+G]={F,F1,p,P,PS};
   glied({name:'oberarm',gruppe:g,kn:K['oberarm'+G],musk:!P},14,F.V,F.R,F.k0,F.k1,q=>P?amGlied(P,q.u,15.5,s+'ua',q.s):[HA,mt(MUSKEL.muskelArm(cl(q.u/14,0,1),q.v,m.mk))],{plus:u=>p+form(P,'oberarm',u),V2:F1.V,R2:F1.R});
   if(PS){const L=RU.kappe(PS);glied({name:'kappe',gruppe:g,kn:K['oberarm'+G]},14,F.V,F.R,F.k0+.6,0,q=>ausF(RU.schulter(PS,Math.floor(cl(q.v*5.5,-2.9,5))/* den Schatten am Rand macht das Licht */,cl(Math.floor(q.u+3.2),0,9),{u:q.u},{x0:-6,x1:5,y0:0,y1:9,L},s,false),PS),{plus:u=>Math.max(p,ps)+.8+(P||m.nackt&&!pz?0:.45/* Ärmel darunter */)+form(PS,'kappe',u),bis:(L+.2)/14,V2:F1.V,R2:F1.R})}
   if(!m.nackt&&!P)glied({name:'aermel',gruppe:g,kn:K['oberarm'+G],musk:1},14,F.V,F.R,F.k0+.4,0,q=>{if(q.u>7)return[TU,2];const f=Math.abs(q.v-.1+q.u/28)<.14&&q.u>2.6;return[TU,f?1:mk>.4&&((q.v-.3)/.4)**2+((q.u/14-.12)/.12)**2<1?3:0]},{plus:.95,bis:.6,min:3.2,V2:F1.V,R2:F1.R});
   glied({name:'unterarm',gruppe:g,kn:K['unterarm'+G],musk:!P},14,F.v,F.r,2.3,1.2,q=>P?amGlied(P,q.u,13,s+'fa',q.s):!m.nackt&&q.u>9.2&&q.u<11.6?[BA,0]:[HA,mt(MUSKEL.muskelUnterarm(cl(q.u/14,0,1),q.v,m.mk))],{plus:u=>p+form(P,'unterarm',u)});
   // Faust: abgerundeter Block mit Fingerkante, der Daumen liegt zur Beuge
   n.schlauch({name:'hand',gruppe:g,kn:K['hand'+G],licht:0},[[-2.5,.55],[-1.7,.9],[0,1],[1.7,.95],[2.6,.62],[2.8,.02]].map(([u,q])=>({c:[0,u+.4,0],r:[2.35*q,2.35*q,2.75*q,2.75*q].map(v=>v*(fr?.9:1)),u,e:2.8})),q=>[HA,q.u>1.5?2:q.v>.3&&Math.abs(q.u-.2)<.4?1:0],16)}}
 Object.assign(B,{glied,rumpf,mass,ausF,dick});
 F3.kopf(B);if(m.waffe)F3.gladius(B);if(m.schild)F3.scutum(B);
 for(const f of F3.ZUSATZ||[])f(B);/* KD8: Dateien in ruestung/ hängen sich hier an: (F3.ZUSATZ??=[]).push(B=>{…}). Sie bauen nur, wenn der Mann ihr Stück trägt, sonst nichts */
 {const c=n.farben[B.rock.stoff-1].at(-1);B.rock.tief=n.stoff('rockschatten',[mix(c,'#000000',.4)])}/* KD8a0-3: ganz oben im Rock */
 return Object.assign(m,{B,netz:{V:new Float32Array(n.V),I:new Uint16Array([...n.J.frei,...n.I,...n.J.strang,...n.J.helm]),spannen:[n.J.frei.length,n.J.frei.length+n.I.length,n.J.frei.length+n.I.length+n.J.strang.length],tb:n.tb,farben:n.farben,teile:n.teil,namen:n.namen}})}
// Farben eines Rüstungsstücks, wie stoffe() in teile.js
const TEILE=['chestplate','leftshoulder','rightshoulder','leftarm','rightarm','leftleg','rightleg'],LANG={r:'right',l:'left'};
// ein Stück für alles oder je Teil eins; gleiche Stücke teilen sich Stoff und Farben
function ruestung(p){const A={},da=new Map();if(p)for(const d of TEILE){const it=p.material?p:p[d];if(!it)continue;const k=it.material+(it.q||0)+(it.modell||'');if(!da.has(k)){const P=stoffe(it);P.nr=da.size;da.set(k,P)}A[d]=da.get(k)}return A}
function stoffe(it){const L=MG.itemLook({kind:'armor',...it}),mat=it.material,grund=mat==='medium'?L.leather:L.metal;return{NR:null,form:1/* Güte an der Form wie PK3a */,satz:F3.SATZ?.[it.modell||mat+(it.q||0)],L,mat,q:it.q||0,haut:0,grund,dk:mat==='leather'&&L.dark?mix(grund,L.dark,.75):dunkel(grund,.3),licht:mix(grund,L.edge,.7),trim:L.trim,metall:L.metal,mdk:dunkel(L.metal,.3),dick:mat==='leather'?0:1}}

// ════ Rock ════ KD8a0-2: ein Tuch über beiden Schenkeln, je Bild neu aus der Haltung gerechnet (ohne Gedächtnis: gleiche Haltung, gleiches Bild, darum kann nichts zittern).
// Früher war jede Zeile EIN Ring um beide Beine, höchstens 12,5 Punkte weit und immer waagerecht am Becken: Ein gehobener Schenkel ragte vorn hinaus, der Ring blieb als Glocke stehen.
// Jetzt hat jede Spalte ihren eigenen Saumpunkt. Wohin ein Schenkel zeigt, dorthin geht das Tuch mit; auf der Gegenseite hängt es weiter gerade herunter; an den Flanken fällt es über den Schenkel bis unter dessen Unterseite.
// KD8a0-4: Der Saum läuft über die Nachbarn weich (Schleife RZ.glatt), geht bei hohem Schenkel über das Knie und fällt davor herunter, stößt weich an (sanft) und wird außen am Glied auf dem kürzesten Weg geschoben, nur hinter dem Glied in fester Richtung (stoss). Vorher sprang er im Augenblick der Berührung.
// Vom Gurt zum Saum läuft das Tuch gerade und wird aus dem Bein herausgeschoben, wo es sonst durchginge. Alles in Achsen des Beckens. Gibt (SP+1) × ZL Orte (letzte Spalte = Deckel oben und unten)
const RUHE_H=-29.4/* Höhe der Hüftgelenke */,B15=15.2;
// Zahlen des Rocks (KD8a0-4): so gesucht, dass der Saum in keiner Bewegung mehr ruckt als das Knie (tests/kd8a0-2.cjs, Ruhe)
const RZ={liegt:[0.9,1.2]/* so weit gekippt wickelt sich das Tuch um beide Schenkel */,mit:[0.4,0.9]/* Ferse angezogen */,folgt:[1.05,2]/* ab welcher Seite das Tuch dem Schenkel folgt statt zu hängen */,hoch:[0.5,0.45]/* ab wann ein Schenkel als gehoben gilt */,ueber:[3.3,4.1]/* so weit geht der Saum dann über das Knie hinaus und fällt davor herunter */,vorn:[0.3,1.1],zug:9,glatt:[1,1,2,2]/* mit dem wievielten Nachbarn */,rand:0.35,fern:[0.5,1.8],rund:[1.75,1,1.4],weich:1.8,bauch:[-20.5,6,2.75],huefte:3,gurt:[.6,.4]/* erst ab hier schiebt sich das Tuch an der Hüfte über den Gurt */,ruhig:0.8,blech:.6,knie:1.1};
// weiches Anstoßen: Das Tuch fängt schon kurz vor dem Bein an auszuweichen, sonst gibt es im Augenblick der Berührung einen Ruck
const sanft=(t,m)=>t>=m?t:t<=-m?0:(t+m)*(t+m)/(4*m);
// Schiebt den Punkt O3 aus einem Glied heraus: Mitte M, Achse a, Vorderseite z, Halbmesser vorn/hinten rv, rr an dieser Stelle, Richtung N, Kraft w. Liegt der Punkt schon außen am Glied, geht er den kürzesten Weg, liegt er dahinter, wandert er weich in Richtung N hindurch
const O3=new Float64Array(3);
function stoss(mx,my,mz,z,rv,rr,ru,N,m,w){const qx=O3[0]-mx,qy=O3[1]-my,qz=O3[2]-mz,q2=qx*qx+qy*qy+qz*qz,gr=(rv>rr?rv:rr)*ru;if(q2>(gr+m)*(gr+m)&&q2>gr*gr*(1+RZ.fern[0]))return;/* zu weit weg */const nz=N[0]*z[0]+N[1]*z[1]+N[2]*z[2],quer=(rv+rr)*.47,r=(quer+((nz>0?rv:rr)-quer)*nz*nz)*ru;if(r<.5)return;
 let p=qx*N[0]+qy*N[1]+qz*N[2];const g=RZ.rund[0]*glatt((p/r+RZ.rund[1])/RZ.rund[2])/r;let x=N[0]+qx*g,y=N[1]+qy*g,zz=N[2]+qz*g;const l=Math.sqrt(x*x+y*y+zz*zz)||1;x/=l;y/=l;zz/=l;p=qx*x+qy*y+qz*zz;
 const D=r*r-q2+p*p;if(D<=0)return;let s=sanft(Math.sqrt(D)-p,m)*glatt(D/(r*r*RZ.rand))*w;if(p<0)s*=1-(1-glatt((1-q2/(r*r)+RZ.fern[0])/RZ.fern[1]))*glatt(-p/(.4*r));if(s>0){O3[0]+=x*s;O3[1]+=y*s;O3[2]+=zz*s}}
function tuch(m,P,R,A,be,Rb){const{ab,bis,nackt,mass,UM}=m.B.rock,T=new Float32Array((SP+1)*ZL*4),in3=v=>[dot(v,Rb[0]),dot(v,Rb[1]),dot(v,Rb[2])],RO=P.leben?.rock||[0,0],L8=bis-RUHE_H/* so weit reicht der Saum am Schenkel */,luft=(nackt?.45:.75)+(m.rockWeit||0)/* KD9a0: weicht dem Wulst einer Wunde aus */,UE=nackt?[0,0]/* der Schurz reicht nicht bis zum Knie */:RZ.ueber;
 // Schwerkraft in Achsen des Beckens
 const gw=in3([0,1,0]),liegt=glatt((RZ.liegt[0]-gw[1])/RZ.liegt[1])/* liegt er, hängt nichts mehr herunter: das Tuch wickelt sich um beide Schenkel */;
 const BE=['R','L'].map(G=>{const h=in3(sub(A['huefte'+G],be));h[1]-=30;const a=norm(in3(sub(A['knie'+G],A['huefte'+G]))),z=in3(R['schenkel'+G][2]),q=m.B['bein'+G],rv=[],rr=[];for(let i=0;i<=4;i++){rv.push(Math.max(1,weich(q.F.V,i))+q.p+luft);rr.push(Math.max(1,weich(q.F.R,i))+q.p+luft)}rv[4]+=RZ.knie+(q.P?.4:0);rv[3]+=.6/* Kniescheibe, Kniebuckel */;const s=Math.hypot(a[0],a[2]),w=norm(in3(sub(A['fuss'+G],A['knie'+G]))),mit=Math.max(liegt,glatt((-dot(a,w)-RZ.mit[0])/RZ.mit[1])*glatt(s/.8))/* so weit wickelt sich das Tuch auch hinten um den Schenkel: er liegt, oder die Ferse ist angezogen und die Wade ginge sonst durch das hängende Tuch */;
  return{h,a,z,mit,rv,rr,s,hoch:glatt((s-RZ.hoch[0])/RZ.hoch[1]),hu:RZ.huefte*glatt((s-RZ.gurt[0])/RZ.gurt[1]),hx:a[0]/(s+.1),hz:a[2]/(s+.1)}});
 // Ring in Ruhe: oben der Gurt, unten der Saum
 const ring=(y,f)=>{let[w,V,H]=mass(Math.min(y,-24),m.B.dick);w+=.5+f*.9;V+=.4+f*.8;H+=.4+f*.6;if(y>-28){const d=Math.max(...BE.map(b=>(b.rv[3]+b.rr[3])/2));w=Math.max(w,4.9+d*.94-(nackt?1.2:.4));V=Math.max(V,BE[0].rv[3]);H=Math.max(H,BE[0].rr[3])}return[w,V,H]};
 const yo=m.B.rock.oben,r0=ring(ab,0),r8=ring(bis,cl((bis+28)/10,0,1)),setz=(j,i,x,y,z)=>{const o=(i*(SP+1)+j)*4;T[o]=x;T[o+1]=y;T[o+2]=z};
 // Unterleib: bis y = −24 steckt der Rumpf im Rock, das Tuch liegt immer darüber
 const m0=mass(-30,m.B.dick+.7),m1=mass(-24,m.B.dick+.7),[by,bw,bm]=RZ.bauch;
 const mi=[0,0,0],mo=[0,0,0],NN=[];let SA=new Float64Array(SP*3),SB=new Float64Array(SP*3);
 // ── Saum ── je Spalte ein Zielpunkt aus beiden Schenkeln
 for(let j=0;j<SP;j++){const[cx,cz]=UM[j],fx=cx*r8[0],fz=cz*(cz>0?r8[1]:r8[2]),nl=Math.hypot(cx,cz),ex=cx/nl,ez=cz/nl,sl=glatt((fx+3.6)/7.2);let X=0,Y=0,Z=0;
  for(let g=0;g<2;g++){const b=BE[g],ge=g?sl:1-sl,{h,a,s}=b,qx=fx-h[0],qz=fz-h[2],ql=Math.hypot(qx,qz)||1,c=(qx*b.hx+qz*b.hz)/ql/* 1 = das Tuch liegt auf der Seite, zu der der Schenkel zeigt */,f0=glatt((c+RZ.folgt[0])/RZ.folgt[1]),f=f0+(1-f0)*b.mit;
   // kleinste Drehung von „gerade nach unten“ zum Schenkel
   const k=1/(1+Math.max(a[1],-.35)),dr=(x,z)=>{const t=x*a[0]+z*a[2];return[x-a[0]*t*k,-t,z-a[2]*t*k]},n=dr(ex,ez),N=[ex+(n[0]-ex)*f,n[1]*f,ez+(n[2]-ez)*f];{/* zwischen den Beinen weicht das Tuch zur Mitte aus, nicht nach oben */const w=(1-ge)*1.6;N[0]=N[0]*ge-(g?1:-1)*w;N[1]*=ge;N[2]=N[2]*ge+ez*w*.5;const t=dot(N,a);for(let i=0;i<3;i++)N[i]-=a[i]*t;const l=len(N)||1;for(let i=0;i<3;i++)N[i]/=l}NN.push(N);
   if(ge<=0)continue;
   const vo=b.hoch*glatt((c-RZ.vorn[0])/RZ.vorn[1]),an=1-(1-Math.min(1,(b.rv[3]+.3)/ql))*glatt(s/.65)*glatt((c+.4)/.8)/* gehoben liegt das Tuch auf, statt darüber zu schweben */,o=dr(qx*an,qz*an),u=L8+s*(1.2+1.8*Math.max(glatt(c),b.mit))+vo*UE[0],fl=glatt((1-Math.abs(c)-.02)/.45)*(1-glatt((-c-.1)/.4))*Math.min(1,s*1.6),gt=dot(gw,a),r=((b.rv[3]+b.rr[3])/2+1.2)*fl+vo*UE[1];
   const sx=h[0]+a[0]*u+o[0]+(gw[0]-a[0]*gt)*r,sy=h[1]+a[1]*u+o[1]+(gw[1]-a[1]*gt)*r,sz=h[2]+a[2]*u+o[2]+(gw[2]-a[2]*gt)*r;
   X+=ge*(fx+(sx-fx)*f);Y+=ge*(bis+(sy-bis)*f);Z+=ge*(fz+(sz-fz)*f)}
  // Zieht der gehobene Schenkel den Saum über dem anderen hoch, gibt der Stoff nach, bis auch dieser wieder bedeckt ist
  for(let g=0;g<2;g++){const{h,a,rv,s}=BE[g],qx=X-h[0],qy=Y-h[1],qz=Z-h[2],u=qx*a[0]+qy*a[1]+qz*a[2],fe=L8+.3+.7*s-u;if(fe<=0||u<=0)continue;const d=Math.sqrt(Math.max(0,qx*qx+qy*qy+qz*qz-u*u)),k=fe*(1-glatt((d-rv[3]-.5)/5))*glatt((g?sl:1-sl)*4)*glatt(u/RZ.zug);X+=a[0]*k;Y+=a[1]*k;Z+=a[2]*k}
  SA[j*3]=X;SA[j*3+1]=Y;SA[j*3+2]=Z}
 // Nachbarn ziehen aneinander: Der Saum läuft weich, keine Spalte springt allein
 for(const w of RZ.glatt){for(let j=0;j<SP;j++){const a=(j+SP-w)%SP*3,b=j*3,c=(j+w)%SP*3;SB[b]=(SA[a]+2*SA[b]+SA[c])/4;SB[b+1]=(SA[a+1]+2*SA[b+1]+SA[c+1])/4;SB[b+2]=(SA[a+2]+2*SA[b+2]+SA[c+2])/4}[SA,SB]=[SB,SA]}
 // ── Tuch ── vom Gurt gerade zum Saum, aus Schenkeln, Knien und Unterleib herausgeschoben
 const sw=1-RZ.ruhig*Math.max(BE[0].mit,BE[1].mit)/* in der Hocke und im Liegen klemmt der Stoff und schwingt weniger, sonst drückt ihn der Schwung quer durch den Schenkel */;
 for(let j=0;j<SP;j++){const[cx,cz]=UM[j],ax=cx*r0[0],az=cz*(cz>0?r0[1]:r0[2]),nl=Math.hypot(cx,cz),ex=cx/nl,ez=cz/nl,X=SA[j*3]+RO[0]*sw,Y=SA[j*3+1],Z=SA[j*3+2]+RO[1]*sw;
  for(let i=0;i<ZL;i++){const t=i/(ZL-1);O3[0]=ax+(X-ax)*t;O3[1]=yo+(Y-yo)*t;O3[2]=az+(Z-az)*t;
   for(let g=0;g<2;g++){const b=BE[g],a=b.a,h=b.h,gu=i?1:b.hu/RZ.huefte/* gehoben: schon am Gurt */;if(gu<=0)continue;const u=(O3[0]-h[0])*a[0]+(O3[1]-h[1])*a[1]+(O3[2]-h[2])*a[2],hu=b.hu;if(u>-1-hu&&u<B15+6){const w=cl(u/B15,0,1)*4,k=Math.min(3,w|0),v=w-k,rv=b.rv[k]+(b.rv[k+1]-b.rv[k])*v,rr=b.rr[k]+(b.rr[k+1]-b.rr[k])*v;let ru=1;if(u>B15)ru=Math.sqrt(Math.max(0,1-((u-B15)/((rv+rr)/2))**2));else if(u<1)ru=(u+1)/2+(Math.sqrt(Math.max(0,1-((1-u)/(2+hu))**2))-(u+1)/2)*(hu/RZ.huefte);/* gehoben: auch die Hüfte neben dem Gurt */
     stoss(h[0]+a[0]*u,h[1]+a[1]*u,h[2]+a[2]*u,b.z,rv,rr,Math.max(0,ru),NN[j*2+g],RZ.weich*(u<1?Math.max(.01,(u+1+hu)/(2+hu)):1),gu)}}
   let x=O3[0],z=O3[2];const y=O3[1];
   if(i&&y<by){/* fest nach außen, nicht von der Mitte weg: dort wäre die Richtung zufällig */const v=cl((y+30)/6,0,1),mehr=RZ.blech*Math.min(1,i/3)/* Kante des Brustblechs */,w=m0[0]+(m1[0]-m0[0])*v+mehr,c=z>0?1:2,d=m0[c]+(m1[c]-m0[c])*v+mehr;if((x/w)**2+(z/d)**2<2.6){const ux=ex/w,uz=ez/d,A2=ux*ux+uz*uz,B2=x/w*ux+z/d*uz,D2=B2*B2-A2*((x/w)**2+(z/d)**2-1);if(D2>0){const s=sanft((-B2+Math.sqrt(D2))/A2,bm*Math.min(1,i*i/16)/* am Gurt eng, sonst deckt der Rock ihn zu */)*glatt((by-y)/bw)*glatt(D2/A2/.3);x+=ex*s;z+=ez*s}}}
   setz(j,i,x,y,z);if(!i){mo[0]+=x/SP;mo[1]+=y/SP;mo[2]+=z/SP}if(i===ZL-1){mi[0]+=x/SP;mi[1]+=y/SP;mi[2]+=z/SP}}}
 setz(SP,0,...mo);setz(SP,ZL-1,mi[0]*.7+mo[0]*.3,mi[1]*.7+mo[1]*.3,mi[2]*.7+mo[2]*.3);
 return T}

// Wie weit liegt ein Punkt (Achsen des Beckens) vor dem Tuch? < 0 = darunter. s = Spalte 0 bis 48, auch dazwischen. Schreibt nach RAUS: Abstand, Richtung nach außen (3), Weg unter dem Saum. Für alles, was vor dem Rock hängt (KD8f0)
const RAUS=new Float64Array(5);
function vorTuch(T,s,x,y,z){s=((s%SP)+SP)%SP;const j=s|0,f=s-j,B4=(SP+1)*4,a=j*4,b=((j+1)%SP)*4,l=((j+SP-1)%SP)*4,r=((j+2)%SP)*4;let best=1e9,bi=0,bt=0,qx=0,qy=0,qz=0;
 for(let i=0;i<ZL-1;i++){const o=i*B4,p=o+B4,ax=T[o+a]+(T[o+b]-T[o+a])*f,ay=T[o+a+1]+(T[o+b+1]-T[o+a+1])*f,az=T[o+a+2]+(T[o+b+2]-T[o+a+2])*f,dx=T[p+a]+(T[p+b]-T[p+a])*f-ax,dy=T[p+a+1]+(T[p+b+1]-T[p+a+1])*f-ay,dz=T[p+a+2]+(T[p+b+2]-T[p+a+2])*f-az,t0=((x-ax)*dx+(y-ay)*dy+(z-az)*dz)/(dx*dx+dy*dy+dz*dz||1),t=cl(t0,0,1),ex=x-ax-dx*t,ey=y-ay-dy*t,ez=z-az-dz*t,e=ex*ex+ey*ey+ez*ez;if(e<best){best=e;bi=i;bt=t0;qx=ax+dx*t;qy=ay+dy*t;qz=az+dz*t}}
 const i=bi,o=Math.max(0,i-1)*B4,p=Math.min(ZL-1,i+2)*B4,m=(i+(bt>.5?1:0))*B4,vx=T[p+a]-T[o+a]+(T[p+b]-T[o+b]),vy=T[p+a+1]-T[o+a+1]+(T[p+b+1]-T[o+b+1]),vz=T[p+a+2]-T[o+a+2]+(T[p+b+2]-T[o+b+2]),wx=T[m+r]-T[m+l],wy=T[m+r+1]-T[m+l+1],wz=T[m+r+2]-T[m+l+2];let nx=vy*wz-vz*wy,ny=vz*wx-vx*wz,nz=vx*wy-vy*wx;const w=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;nx/=w;ny/=w;nz/=w;
 RAUS[0]=(x-qx)*nx+(y-qy)*ny+(z-qz)*nz;RAUS[1]=nx;RAUS[2]=ny;RAUS[3]=nz;RAUS[4]=i===ZL-2&&bt>1?Math.sqrt(best):0;return RAUS}
// Spalte des Rocks, die in Ruhe in diese Richtung zeigt (x, z in Anteilen seiner Weite)
const rockSpalte=(UM,x,z)=>{let k=0,w=-9;const l=Math.hypot(x,z)||1,c=UM.map(u=>(u[0]*x+u[1]*z)/(l*Math.hypot(u[0],u[1])));c.forEach((v,j)=>{if(v>w){w=v;k=j}});const q=j=>{const u=UM[(j+SP)%SP];return(u[0]*z-u[1]*x)/l},a=q(k),n=a*q(k+1)<=0?1:-1,b=q(k+n);return k+(a===b?0:n*a/(a-b))};

// ════ Haltung → Knochen ════ gleiche Angaben wie in figur3d-skizze/haltungen.js. sicht = {dreh, hoch, x, y}: Drehung zum Betrachter, Blick von oben, Ort im Bild
function knochen(m,P,sicht){const g0=m.gross||1,R={},O={},setz=(n,r,p)=>{R[n]=r;O[n]=p};
 const Rb=lage(...(P.becken?.dreh||[])),Rc=lage(...(P.brust?.dreh||[])),Rk=lage(...(P.kopf||[])),be=P.becken?.p||[0,-30,0],up=norm(add(Rb[1].map(v=>-v),Rc[1],-1)),br=add(be,up,19.6),ko=add(add(br,Rc[1],-7),Rk[1],-9.1);
 setz('becken',Rb,add(be,mal(Rb,[0,30,0])));setz('brust',Rc,add(br,mal(Rc,[0,-CY,0])));setz('kopf',Rk,ko);
 {const a=add(br,mal(Rc,[0,-3,-.6])),b=add(ko,mal(Rk,[0,5,-.8])),d=sub(b,a),E=norm(d),X=norm(kreuz(E,Rc[2]));setz('hals',[X,E.map(v=>v*len(d)/12),norm(kreuz(X,E))],a)}
 const A={becken:be,brust:br,kopf:ko},beuge={};
 for(const s of['r','l']){const v=s==='r'?-1:1,G=s.toUpperCase(),a=P['arm'+G]||{},f=P['bein'+G]||{},sch=add(br,mal(Rc,[v*(m.sw*(m.frau?.95:1)-.3),1+(a.heb||0)*-2.5,-.4+(a.vor||0)]));let h=a.welt||add(sch,mal(a.frei?lage():Rc,a.p||[v*1.2,26.6,2.2]));const d=sub(h,sch),w=len(d);if(w>27.7)h=add(sch,d,27.7/w);
  const e=knick(sch,h,14,mal(Rc,a.pol||[v*.35,0,-1])),hue=add(be,mal(Rb,[v*4.9,.6,0])),fu=f.p||[v*8,-.1,s==='r'?-1.5:1.5],dk=lage(f.dreh??v*(s==='r'?16:10),0,0);let q=sub(fu,hue);if(len(q)>30.2)q=add([0,0,0],q,30.2/len(q));const fuss=add(hue,q),kn=knick(hue,fuss,15.2,mal(dk,f.pol||[v*.12,0,1]));
  // Vorderseite des Glieds zeigt zur Beuge; bei fast gestrecktem Glied weich zurück zur Brust, damit nichts springt
  const seite=(p,g,q,ruhe,vz)=>{const x=sub(lerp(p,q,.5),g),w=len(x)*vz,W=norm(x.map(c=>c*vz));return norm(lerp(ruhe,W,glatt((Math.abs(w)-.8)/3)))},rahmen=(p,q,z)=>{const E=norm(sub(q,p)),Z=norm(sub(z,E.map(c=>c*dot(z,E))));return[kreuz(E,Z),E,Z]};
  const va=seite(sch,e,h,Rc[2],1),vb=seite(hue,kn,fuss,dk[2],-1),U=rahmen(e,h,va);setz('oberarm'+G,rahmen(sch,e,va),sch);setz('unterarm'+G,U,e);setz('hand'+G,U,h);setz('schenkel'+G,rahmen(hue,kn,vb),hue);setz('wade'+G,rahmen(kn,fuss,vb),kn);setz('fuss'+G,malM(dk,lage(0,f.neig||0,0)),fuss);
  beuge[s]=cl((1-len(sub(h,sch))/28)*2.2,0,1);Object.assign(A,{['schulter'+G]:sch,['ellbogen'+G]:e,['hand'+G]:h,['huefte'+G]:hue,['knie'+G]:kn,['fuss'+G]:fuss})}
 // KD3: Kommt die Lage aus der Physik (muskeln.js, M.skelett()), gelten deren Achsenkreuze und Gelenke. Alles danach (Rock, Gesicht, Licht) bleibt gleich
 if(P.skelett){const K3=P.skelett;Object.assign(R,K3.R);Object.assign(O,K3.O);Object.assign(A,K3.A);Object.assign(beuge,K3.beuge);const b=O.becken,c=O.brust;be.splice(0,3,...b);Rb.splice(0,3,...R.becken);O.becken=add(b,mal(Rb,[0,30,0]));O.brust=add(c,mal(R.brust,[0,-CY,0]));const a=add(c,mal(R.brust,[0,-3,-.6])),k=add(O.kopf,mal(R.kopf,[0,5,-.8])),d=sub(k,a),E=norm(d),X=norm(kreuz(E,R.brust[2]));setz('hals',[X,E.map(v=>v*len(d)/12),norm(kreuz(X,E))],a)}
 const quer=(E,b)=>{const B=Math.abs(dot(E,b))<.95?b:[0,1,0];return norm(kreuz(E,B))};
 if(m.waffe){const w=P.waffe||{},E=norm(w.ri||[0,.95,.3]),N=quer(E,w.flach||[1,0,0]);setz('waffe',[N,E,kreuz(N,E)],w.ort/* KD4d: liegt sie im Sand oder kommt sie aus der Physik, steht hier ihr Ort */||A['hand'+(w.hand||'r').toUpperCase()])}
 if(m.schild){const r=P.schild?.R||lage(...(P.schild?.dreh||[0,0,0]));setz('schild',r,P.schild?.ort/* KE2: er liegt im Sand */||add(A.handL,r[2],2.6))}
 const TUCH=tuch(m,P,R,A,be,Rb);
 // Welt und Betrachter
 const W=lage(...(P.ganz?.dreh||[])),wo=P.ganz?.p||[0,0,0],s=Math.sin(sicht.dreh*RAD),c=Math.cos(sicht.dreh*RAD),Sh=Math.sin((sicht.hoch||0)*RAD),Ch=Math.cos((sicht.hoch||0)*RAD),dir=v=>{const x=v[0]*c+v[2]*s,d=v[2]*c-v[0]*s;return[x,v[1]*Ch+d*Sh,d*Ch-v[1]*Sh]},ort=p=>{const q=dir(add(mal(W,p),wo));return[q[0]*g0+(sicht.x||0),q[1]*g0+(sicht.y||0),q[2]*g0+(sicht.z||0)]};
 const VR={},VO={};for(const n in R){const f=/kopf|waffe|schild/.test(n)?1:g0;VR[n]=R[n].map(a=>dir(mal(W,a)).map(v=>v*f));VO[n]=ort(O[n])}
 // Das Gesicht wendet sich halb vorn etwas weiter zum Betrachter als der Schädel: beide Augen bleiben im Bild, von vorn und von der Seite stimmt es genau
 {const Z=VR.kopf[2],w=Math.atan2(Z[0],Z[2])/RAD,a=Math.abs(w),d=a<90?14*Math.sin(a*2*RAD)*Math.hypot(Z[0],Z[2]):0,D=lage(-Math.sign(w)*d,0,0);VR.gesicht=malM(VR.kopf,D);VO.gesicht=VO.kopf;VR.blick=w}
 // KD4b: Haar, Bart und Helmbusch drehen sich um ihre Angel am Kopf
 for(const n of KN.slice(19)){const q=P.leben?.strang?.[n];VR[n]=q?malM(VR.kopf,q.R):VR.kopf;VO[n]=q?add(VO.kopf,mal(VR.kopf,sub(q.p,mal(q.R,q.p)))):VO.kopf}
 // hinteres Glied dunkler
 const t=(p,q)=>{const d=dir(mal(W,sub(p,q)))[2];return d<-6.5?2:d<-3.5?1:0},F={};for(const G of['R','L']){const a=t(lerp(A['schulter'+G],A['ellbogen'+G],.7),A.brust),b=t(lerp(A['ellbogen'+G],A['hand'+G],.5),A.brust),x=a===2?2:Math.min(a,b||a),c1=t(lerp(A['huefte'+G],A['knie'+G],.6),A.becken),c2=t(lerp(A['knie'+G],A['fuss'+G],.5),lerp(A.fussL,A.fussR,.5)),y=Math.max(c1,c2)===2&&Math.min(c1,c2)>0?2:Math.min(c1,c2);for(const n of['oberarm','unterarm','hand'])F[n+G]=x;for(const n of['schenkel','wade','fuss'])F[n+G]=y}
 const knie={};/* KD9a0: wie weit das Knie gebeugt ist, 0 gestreckt bis 1: so weit zieht es eine Wunde auf */for(const G of['R','L'])knie[G]=cl((1-dot(norm(R['schenkel'+G][1]),norm(R['wade'+G][1])))*1.1,0,1);
 const D=new Float32Array(KN.length*16);KN.forEach((n,i)=>{const r=VR[n]||VR.becken,o=VO[n]||VO.becken;D.set([...r[0],F[n]||0,...r[1],n==='oberarmR'?beuge.r:n==='oberarmL'?beuge.l:n==='becken'?P.leben?.atem||0:/^(schenkel|wade)/.test(n)?knie[n.at(-1)]/* KD9a0 */:0,...r[2],0,...o,1],i*16)});
 // KD4d: abgetrennte Glieder verschwinden im Stumpf (Fleisch und Knochen kommen mit KD9)
 for(const[n,z]of P.weg||[]){const i=K[n]*16,o=VO[z];if(!o)continue;for(let c=0;c<11;c++)if(c%4<3)D[i+c]=0;D.set(o,i+12)}
 // KD8a0: welche Tuchstreifen am Rüstungsrock breit genug zu sehen sind (ein Bit je Streifen)
 let streifen=0;{const T=TUCH,q=(j,z)=>{const a=(j|0)%SP,b=(a+1)%SP,f=j-(j|0),o=z*(SP+1)*4;return[0,1,2].map(c=>T[o+a*4+c]*(1-f)+T[o+b*4+c]*f)};(m.B.rock.streifen||[]).forEach(([a,b],i)=>{const c=(b>a?(a+b)/2:(a+b+SP)/2)%SP,y=mal(VR.becken,sub(q(c,7),q(c,3))),l=Math.hypot(y[0],y[1])||1;let b2=0;for(const z of[3,5,7]){const d=mal(VR.becken,sub(q(b,z),q(a,z)));b2+=(d[1]*y[0]-d[0]*y[1])/l/3}/* KD8a0-4: Mittel aus drei Zeilen, sonst ging ein Streifen am Rand dauernd an und aus. Schmale malt chip.js einen Punkt breit */if(b2>.65)streifen|=1<<i})}
 // KD8a0-3: Schaut man irgendwo von unten in den Rock? Dann zeigt ein Stück des Deckels (Mitte des Saums, Saum j + 1, Saum j) zum Betrachter, und chip.js macht ihn dort auf. Im Stehen fast nie, dann kostet es nichts
 let offen=null;{const M=VR.becken,O=VO.becken,S=new Float32Array(SP*3),q=(o,c)=>M[0][c]*TUCH[o]+M[1][c]*TUCH[o+1]+M[2][c]*TUCH[o+2]+O[c],o=(ZL-1)*(SP+1)*4;for(let j=0;j<SP;j++)for(let c=0;c<3;c++)S[j*3+c]=q(o+j*4,c);
  const x=(q(o+SP*4,0)-.3*q(SP*4,0))/.7,y=(q(o+SP*4,1)-.3*q(SP*4,1))/.7/* Mitte des Saums: die Mitte des Deckels liegt höher */;let a=(SP-1)*3,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let b=0;b<SP*3;a=b,b+=3)if((S[b]-x)*(S[a+1]-y)-(S[b+1]-y)*(S[a]-x)>.02){x0=Math.min(x0,x,S[a],S[b]);x1=Math.max(x1,x,S[a],S[b]);y0=Math.min(y0,y,S[a+1],S[b+1]);y1=Math.max(y1,y,S[a+1],S[b+1])}if(x1>x0)offen={saum:S,wo:[x0,y0,x1,y1]/* nur dort kann die Öffnung liegen */}}
 return{D,offen,knie:Math.max(knie.R,knie.L)/* KD9a0 */,streifen,behang:m.B.behang?F3.behangLage(m,P,{R,O,A,tuch:TUCH,W,wo,ort,g0}):null/* KD8f0 */,rock:TUCH,deckt:m.B.rock.bis-RUHE_H-1.4-m.B.rock.schlitz/* so weit vom Hüftgelenk ist der Schenkel immer unter dem Tuch */,VR,VO,A,ort,flecken:flecken(m,P,VR,VO)}}

// ════ Flecken ════ Gesicht und Schnalle: ganze Punkte, die aufs Raster einrasten und nur in groben Stufen mitkippen
function flecken(m,P,VR,VO){const L=[],B=m.B,hin=(n,v)=>add(VO[n],mal(VR[n],v)),setz=(n,{p,nor,x,muster,ax,ay,kurz=.45,mitte,gruppe,nah=.12},g=1)=>{const N=mal(VR[n],nor).map(v=>v/g);if(N[2]<nah)return;const o=hin(n,p),X=mal(VR[n],x).map(v=>v/g),Y=VR[n][1].map(v=>v/g),fx=Math.hypot(X[0],X[1]),fy=Math.hypot(Y[0],Y[1]);if(fx<.05||fy<.05)return;let w=Math.atan2(Y[1],Y[0])-Math.PI/2;if(w<-Math.PI)w+=2*Math.PI;w=Math.abs(w)<.34?0:Math.round(w/(Math.PI/8))*(Math.PI/8);if(mitte&&Math.abs(w)<.1)o[1]=o[1]*.35+hin(n,mitte)[1]*.65;
  const kx=(fx>kurz?1:fx/kurz)*Math.sign(X[0]*Math.cos(w)+X[1]*Math.sin(w)||1),ky=fy>.62?1:fy/.62,cx=Math.round(o[0]-(ax%1))+(ax%1),cy=Math.round(o[1]-(ay%1))+(ay%1),c=Math.cos(w),s=Math.sin(w),x0=Math.floor(cx)-9,y0=Math.floor(cy)-9,r=(i,j)=>{const X=x0+i*19,Yy=y0+j*19,dx=X-cx,dy=Yy-cy;return[X,Yy,(dx*c+dy*s)/kx+ax,(-dx*s+dy*c)/ky+ay,...muster,o[2]-5,gruppe]};L.push(...r(0,0),...r(1,0),...r(0,1),...r(1,0),...r(1,1),...r(0,1))};
 if(P.nurHelm){if(B.stein)setz('gesicht',F3.helmStein(m));return new Float32Array(L)}
 if(B.schnalle)setz('becken',{p:B.schnalle.p,nor:[0,0,1],x:[1,0,0],muster:B.schnalle.muster,ax:2,ay:2,kurz:.75,gruppe:GR.rumpf},m.gross||1);
 for(const z of B.zier)setz(z.kn||'brust'/* KD8g3 */,z,z.kn==='kopf'?1:m.gross||1);
 for(const z of B.guertelFlecken||[])setz('becken',z,m.gross||1);/* KD8f0 */
 for(const f of F3.gesicht(m,P.miene||'ruhig',VR.blick,P.leben,P.helmAb))setz('gesicht',f);return new Float32Array(L)}

const F3=window.F3={baue,vorTuch,rockSpalte,SP,TEILE,RUESTUNG:RU,knochen,flecken,KN,K,GR,TB,BREIT,Netz,FORM,MUSKEL,KLEID,CY,KOPF,add,sub,dot,kreuz,len,norm,lerp,mal,malM,lage,mix,dunkel,hell,reihe,sieben,fest,cl,glatt,weich,RAD};
})();
