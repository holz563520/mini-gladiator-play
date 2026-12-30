// WAS DIE DATEI TUT: KD8f0 (KAMPF3D_FAHRPLAN.md): Baukasten für alle Gürtel der 3D-Figur und zwei fertige Muster: Leder, Güte 3 (Band, Nieten, Schnalle, drei Riemen) und NB002 Net-Mender (Zopf, Netznadel, Netz mit Blei).
// Vorlage ist dist/guertel-art.js (Farben kommen von dort: MG.beltArt.farben), für NB001 bis NB027 dist/at3/arsenal/nb….js. m.guertel = {material, q, modell?}. Gürtel ohne Eintrag sehen aus wie bisher.
//
// SO KOMMT EIN GÜRTEL DAZU (KD8f1 bis KD8f9): eigene Datei in ruestung/, darin
//   F3.guertel('leather1', {behang:{lang:8, art:'riemen'}, bau(H){ … }});        Schlüssel: Stoff + Güte (leather, medium, metal) oder das Modell (nb001)
// behang = es hängt etwas: lang = Länge in Punkten ab Bandunterkante, art = Feder aus werte.js (riemen leicht, netz schwer), steif:[x, …] = dort hängt eine Hüftplatte, die nicht knickt. Hängt nichts, weglassen.
// Maße: x = Weg um den Leib in Punkten, 0 = Bauchmitte, + zu seiner linken Hand, H.U = ganzer Umfang, H.U/2 = Rückenmitte. y wie in der Vorlage (Band −33 bis −26). Beim Behang zählt y ab Bandunterkante nach unten.
//   H.f, H.s              Farben der Vorlage und fertige Stoffe dazu: led, met, kan, bes, tuch. H.stoff(name, farbe, metall) macht einen eigenen. [Stoff, fest(0 hell … 5 dunkel)] = fester Ton, [Stoff, 0] = Licht macht den Ton
//   H.band(y0, y1, farbe, {dick, wulst})        das Band. farbe({x, y, vorn}) → [Stoff, Ton]. wulst(y) = so viel höher liegt es dort
//   H.auflage({x0, x1, y0, y1, dick, form}, farbe)   etwas, das auf dem Band liegt und seiner Rundung folgt (Platte, Nadel, Taschenklappe). form(u) → [y0, y1] macht es spitz oder rund
//   H.schnalle(muster, farben, {y, dick})       flach auf dem Bauch: ganze Punkte aus Textzeilen, von hinten nie zu sehen
//   H.riemen({x, breit, lang, dick}, farbe)     hängender Riemen. farbe({s: −1 bis 1 quer, y}) → [Stoff, Ton]
//   H.platte({x, breit, lang, dick}, farbe)     Hüftplatte: wie ein Riemen, breiter, starr (x muss in behang.steif stehen)
//   H.vorhang(lang, farbe)                      ringsum oder ein Stück (von, bis): Netz, Schurz, Fransen. farbe({x, y, a: 0 bis 12 ringsum}) → [Stoff, Ton] oder null = Loch
//   H.kugel({x, y, r}, farbe)                   Gewicht, Quaste oder Anhänger am Behang
// WIE DER BEHANG FÄLLT: zwölf Ketten zu je vier Gliedern rund um den Leib (F3.behangLage), alles Hängende liegt zwischen ihnen. Jedes Glied weicht Rock, Schenkeln, Waden und Boden aus. Der Schwung kommt aus leben.js und ist nur Bild, die Physik weiß nichts davon.
(function(){'use strict';const{K,sub,dot,norm,cl,glatt,weich,sieben,fest,mix,RAD}=F3,GU=F3.GUERTEL={},N=12,GL=4,BAND=31,HANG=32,KETTE=45/* besonderer Knochen, siehe chip.js */,EX=2/.62/* Rundung des Rocks wie in form.js */;
F3.guertel=(name,G)=>{if(GU[name])throw Error('Gürtel doppelt: '+name);GU[name]=G};
F3.guertelForm=it=>it?GU[it.modell||it.material+(it.q||0)]||null:null;

// ════ Werkzeug ════
const zeug=(B,G)=>{const{n,m,mass,dick}=B,it=m.guertel,f=MG.beltArt.farben(it),pz=B.stoffe,S=m.S,fr=!!m.frau;
 const matt=c=>[mix(c,'#ffffff',.2),c,mix(c,'#000000',.16),mix(c,'#000000',.3),mix(c,'#000000',.45),mix(c,'#0a0808',.62)],stoff=(name,c,metall)=>n.stoff('gu-'+name,metall?sieben(c):matt(c)),s={led:stoff('led',f.led),met:stoff('met',f.met,1),kan:stoff('kan',f.kan,1),bes:stoff('bes',f.bes,1),tuch:stoff('tuch',f.tuch)};
 // Leib in Höhe y: halbe Breite, Tiefe vorn und hinten, mit der Rüstung darunter
 const leib=y=>mass(y,dick*(y>-53?1:.4)+(pz?.satz?.brust?.(y)||0)),RD=2/2.4,eck=w=>{const x=Math.sin(w),z=Math.cos(w);return[Math.sign(x)*Math.abs(x)**RD,Math.sign(z)*Math.abs(z)**RD]};
 // Weg um den Leib: Winkel ↔ Punkte
 const W=[0],L0=leib(-29.5).map(v=>v+1),pkt=(r,w)=>{const[x,z]=eck(w);return[x*r[0],z*(z>0?r[1]:r[2])]};for(let i=1;i<=720;i++){const a=pkt(L0,(i-1)*Math.PI/360),b=pkt(L0,i*Math.PI/360);W.push(W[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
 const U=W[720],winkel=x=>{x=((x%U)+U)%U;let a=0,b=720;while(b-a>1){const c=a+b>>1;W[c]>x?b=c:a=c}return(a+(x-W[a])/(W[b]-W[a]))*Math.PI/360};
 // Stelle auf dem Leib: x Weg, y Höhe, h Abstand. Atmet und beugt sich genau wie der Rumpf darunter
 const ort=(x,y,h)=>{const w=winkel(x),r=leib(y),[px,pz1]=pkt(r.map(v=>v+h),w),a1=Math.exp(-(((y+46.5)/5.5)**2)),a2=Math.exp(-(((y+36)/5)**2))*(.45+(fr?0:Math.min(1,S.bel*.28))),[ex,ez]=eck(w),t=.02,p1=pkt(r,w-t),p2=pkt(r,w+t);
  return{p:[px,y,pz1],n:norm([-(p2[1]-p1[1]),0,p2[0]-p1[0]]),f:[ex*(a1*.62+a2*.25),0,ez*(ez>0?a1*1.15+a2:a1*.4)],k2:K.brust,w:glatt((-31-y)/11)}};
 const H={B,m,it,q:it.q||0,f,s,stoff,fest,U,ort,unten:-26,fuer:x=>x/U*N};B.guertelFlecken=[];
 // Abstand zur nächsten Stelle einer Reihe (alle ab Punkte, versetzt um vs): auf halbe Punkte gerundet, damit jede Niete gleich breit wird. ab = H.U / ganze Zahl
 H.weit=(x,ab,vs=0)=>Math.abs(x-Math.round((Math.round(x/ab-vs)+vs)*ab*2)/2);
 // So weit ist x in einem Muster mit Länge ab, der Anfang liegt auf halben Punkten
 H.stelle=(x,ab)=>{let j=Math.floor(x/ab),a=Math.round(j*ab*2)/2;if(x<a)a=Math.round(--j*ab*2)/2;else{const b=Math.round((j+1)*ab*2)/2;if(x>=b)a=b}return x-a};
 H.band=(y0,y1,farbe,{dick:d=1.4,wulst=()=>0,licht=1}={})=>{const Z=Math.max(3,Math.round((y1-y0)*1.5)),Y=[...Array(Z+1)].map((_,i)=>y0+(y1-y0)*i/Z),R=Z+3,C=40;H.unten=y1;H.dick=d;H.wulst=wulst;
  const zeile=i=>i===0?[y0,-.4]:i===R-1?[y1,-.4]:[Y[i-1],d+wulst(Y[i-1])],tv=[0];for(let i=1;i<R;i++)tv.push(tv[i-1]+(i===1||i===R-1?1:(y1-y0)/Z*2));
  return n.flaeche({name:'guertel',gruppe:BAND,licht,kn:K.becken,heb:1},R,C,(i,j)=>{const[y,h]=zeile(i);return ort(j/C*U,y,h)},tv,Math.round(U*2),(z,a)=>{const i=Math.min(R-2,z|0),y=zeile(i)[0]+(zeile(i+1)[0]-zeile(i)[0])*(z-i),x=a*U>U/2?a*U-U:a*U;return farbe({x,y,vorn:Math.abs(x)<U/4})})};
 H.auflage=({x0,x1,y0,y1,dick:d=1,form=()=>[y0,y1],licht=1},farbe)=>{const C=Math.max(5,Math.ceil((x1-x0)/1.2)+3),b=x1-x0,G1=(H.dick||1.4)-.3;return n.flaeche({name:'auflage',gruppe:BAND,licht,kn:K.becken,heb:2},5,C,(i,j)=>{const rand=!j||j===C-1||!i||i===4,u=cl((j-1)/(C-3),0,1),[a,c]=form(u);return ort(x0+b*u,a+(c-a)*cl((i-1)/2,0,1),rand?G1:G1+.3+d)},[0,.6,.6+(y1-y0),.6+(y1-y0)*2,1.2+(y1-y0)*2],Math.ceil(b*2),(z,a)=>{const[c,e]=form(a);return farbe({x:x0+b*a,y:c+(e-c)*cl((z-1)/2,0,1),u:a,v:cl((z-1)/2,0,1)})},false)};
 H.schnalle=(muster,F,{x=0,y=-29.5,dick:d=.8,kern}={})=>{const b=Math.max(...muster.map(z=>z.length)),h=muster.length,o=ort(x,y,(H.dick||1.4)+d);if(kern)H.auflage({x0:x-b/2+1,x1:x+b/2-1,y0:y-h/2+1,y1:y+h/2-1,dick:d},()=>kern);B.guertelFlecken.push({p:o.p,nor:o.n,x:[o.n[2],0,-o.n[0]],muster:n.fleck(muster,F),ax:b/2,ay:h/2,kurz:.8,gruppe:BAND})};
 // ── Hängendes ── Punkte = [Kette 0..12, Glied, Abstand nach außen], f = [Weg zur Seite]. Den Rest macht chip.js
 const SEG=(G.behang?.lang||8)/GL,T=(name,o={})=>({name,gruppe:HANG,licht:1,kn:KETTE,...o});
 H.riemen=({x=0,breit=3,lang=8,dick:d=.7,spitz=0,von=-1.2,licht=1},farbe)=>{const c=H.fuer(x),b=breit/2,E=[[-b,-.1],[-b,d*.8],[-b*.7,d],[b*.7,d],[b,d*.8],[b,-.1],[0,-.2]],NR=[[-1,0,.2],[-.7,0,.7],[-.15,0,1],[.15,0,1],[.7,0,.7],[1,0,.2],[0,0,-1]],Z=Math.max(4,Math.round(lang/1.3)),Y=[von,...[...Array(Z+1)].map((_,i)=>i/Z*lang),lang+.05],R=Y.length,X=[];
  let um=0;for(let j=0;j<=7;j++){if(j)um+=Math.hypot(E[j%7][0]-E[j-1][0],E[j%7][1]-E[j-1][1]);X.push(um)}
  /* gleich breite Schritte im Tonbild je Ecke */const S1=7;return n.flaeche(T('riemen',{licht}),R,S1,(i,j)=>{const y=Y[i],e=i===R-1?.05:spitz&&y>lang-spitz?Math.max(.2,(lang-y)/spitz):1;return{p:[c,y/SEG,.15+E[j][1]],f:[E[j][0]*e,0,0],n:norm(i===R-1?[0,1,0]:NR[j])}},Y.map(y=>(y-von)*2),S1*Math.max(4,Math.ceil(breit*2)),(z,a)=>{const i=Math.min(R-2,z|0),y=Y[i]+(Y[i+1]-Y[i])*(z-i),j=Math.min(6,a*7|0),g=a*7-j,e=E[j][0]+(E[(j+1)%7][0]-E[j][0])*g;return farbe({s:e/b,y,x:x+e,innen:j>4})})};
 H.platte=(o,farbe)=>H.riemen({dick:1.2,...o},farbe);
 H.vorhang=(lang,farbe,{von=0,bis=N,hoch=.35,ohneKante=1,licht=1,saum}={})=>{const rund=bis-von>=N,C=Math.round((bis-von)*3)+(rund?0:1),Z=Math.max(4,Math.round(lang/1.6)),R=Z+2,Y=i=>i?(i-1)/Z*lang:-1.2,tw=Math.round((bis-von)*U/N*2);return n.flaeche(T('vorhang',{ohneKante,licht}),R,C,(i,j)=>({p:[von+(bis-von)*j/(rund?C:C-1),Y(i)/SEG,hoch],f:[0,0,0],n:[0,0,1]}),[...Array(R)].map((_,i)=>(Y(i)+1.2)*2),tw,(z,a)=>{const i=Math.min(R-2,z|0),y=Y(i)+(Y(i+1)-Y(i))*(z-i),k=von+(bis-von)*a;return y>lang?null:farbe({a:k,x:k>N/2?(k-N)/N*U:k/N*U,y})},rund)};
 H.kugel=({x=0,a=H.fuer(x),y,r=1.8,hoch=r,ab=.6,licht=3},farbe)=>n.flaeche(T('gewicht',{licht,heb:1}),6,10,(i,j)=>{const w=j/10*2*Math.PI,v=(-90+i*36)*RAD,c=Math.max(.03,Math.cos(v)),q=[Math.sin(w)*c,Math.sin(v),Math.cos(w)*c];return{p:[a,(y+q[1]*hoch)/SEG,ab+q[2]*r],f:[q[0]*r,0,0],n:q}},[0,1,2,3,4,5].map(i=>i*hoch*.8),14,(z,u)=>farbe({v:z/5,u}));
 return H};
// Alles, was am Gürtel hängt, fängt an der Unterkante des Bandes an
(F3.ZUSATZ??=[]).push(B=>{const G=F3.guertelForm(B.m.guertel);if(!G)return;const H=zeug(B,G);B.guertelZeug=H;G.bau(H);if(!G.behang)return;const{lang=8,art='riemen',steif=[],schwer=.75}=G.behang,an=[],aus=[];for(let i=0;i<N;i++){const o=H.ort(i/N*H.U,H.unten,(H.dick||1.4)-.5);an.push([o.p[0],H.unten-.4,o.p[2]]);aus.push(o.n)}
 let r;const st=new Set();for(const x of steif){const c=H.fuer(x);st.add(((Math.floor(c)%N)+N)%N);st.add(((Math.ceil(c)%N)+N)%N)}
 B.behang={an,aus,spalte:an.map(a=>F3.rockSpalte(B.rock.UM,a[0]/(r=B.mass(-29,B.dick))[0],a[2]/r[a[2]>0?1:2]))/* Spalte des Rocks darunter */,seg:lang/GL,schwer,steif:st};B.haengt.push({behang:1,an,l:lang,art,schwer})});

// ════ Lage der Ketten ════ q = {R,O,A,tuch,W,wo,ort,g0} aus F3.knochen. → 60 × [x,y,z,Größe] im Bild. Gerechnet wird in Achsen des Beckens und ohne kleine Listen, denn das läuft je Mann und Bild
const KP=new Float64Array((GL+1)*3),ALLE=new Float64Array(N*(GL+1)*3),BE=new Float64Array(4*7),TR=.35/* Trägheit je Bild */,TW=.25,RAUS=.25,WEICH=2/* Dämpfung im Raum, größter Abstand, so schnell geht es aus dem Bein heraus */,dick4=(F,t)=>{const z=t*4;return weich(F,z)};
// wie sehr das Gewicht nach unten zieht: im Stehen voll, im Liegen hält die Reibung den Behang auf dem Körper (dieselbe Formel in leben.js)
F3.behangSchwer=(s,aufrecht)=>s*(.45+.55*cl(aufrecht*1.5,0,1));
F3.behangLage=(m,P,{O,R,A,tuch,W,wo,ort,g0})=>{const{an,aus,seg,schwer,steif,spalte}=m.B.behang,{oben}=m.B.rock,[X,Y,Z]=R.becken,ob=O.becken,D=new Float32Array(N*(GL+1)*4),lok=v=>[dot(v,X),dot(v,Y),dot(v,Z)],gw=[W[0][1],W[1][1],W[2][1]]/* unten in Achsen des Mannes */,[gx,gy,gz]=lok(gw),grund=2.5-wo[1]-dot(gw,ob);
 // Beine: Achse und Dicke
 const FO=[];let nb=0;const bein=(a,b,V,H,p)=>{const u=lok(sub(a,ob)),v=lok(sub(b,a)),o=nb*7;BE.set(u,o);BE.set(v,o+3);BE[o+6]=1/(dot(v,v)||1);FO[nb++]=[V,H,p+.6]};for(const G of['R','L']){if(P.weg?.some(w=>w[0]==='schenkel'+G))continue;const{F,p}=m.B['bein'+G],k=A['knie'+G];bein(A['huefte'+G],k,F.V,F.R,p);bein(k,A['fuss'+G],F.v,F.r,p)}
 let x=0,y=0,z=0,ay=0,vorn=0/* 1 vorn, −1 hinten, 0 an der Seite: dorthin weicht die Kette dem Bein aus, damit sie über dem gehobenen Schenkel liegt und nie darunter rutscht */;
 let sp=0;const ausRock=()=>{if(y<oben-5/* KD8a0-4: bei gehobenem Schenkel steigt das Tuch an der Hüfte über den Gurt */)return;const q=F3.vorTuch(tuch,sp,x,y,z),d=.5-q[0]/* KD8a0-4 */;if(d>0){const k=1.05*d*(1-glatt(q[4]/7))/* unter dem Saum läuft es weich aus, sonst springt das Glied dort */;x+=q[1]*k;y+=q[2]*k;z+=q[3]*k}},
 frei=()=>{// aus Rock und Leib heraus, dann aus den Beinen, zuletzt aus dem Boden
  ausRock();
  for(let j=0;j<nb;j++){const o=j*7,vx=BE[o+3],vy=BE[o+4],vz=BE[o+5],dx=x-BE[o],dy=y-BE[o+1],dz=z-BE[o+2],t=cl((dx*vx+dy*vy+dz*vz)*BE[o+6],0,1),ex=dx-vx*t,ey=dy-vy*t,ez=dz-vz*t,w2=ex*ex+ey*ey+ez*ez;if(w2>90||!(j&1)&&t<.75)continue;/* KD8a0-2: soweit das Tuch auf dem Schenkel liegt, weicht die Kette nur dem Tuch aus */const[V,H,p]=FO[j],r=(Math.max(dick4(V,t),dick4(H,t))+p)*(vorn&&!(j&1)?glatt(t*2.6+.3):1)/* in der Leiste drückt der Bauch, dort weicht nichts nach oben aus */,w=Math.sqrt(w2);if(w<r&&w>.01){const l=Math.sqrt(vy*vy+vz*vz);if(vorn&&l>1){const fy=-vz/l*vorn,fz=vy/l*vorn,q=ey*fy+ez*fz,s=Math.sqrt(Math.max(0,r*r-(w2-q*q)))-q;y=Math.max(y+fy*s,ay-4.5);z+=fz*s}else{const s=r/w-1;x+=ex*s;y+=ey*s;z+=ez*s}}}
  const h=gx*x+gy*y+gz*z-grund;if(h>0){x-=gx*h;y-=gy*h;z-=gz*h}},
 laenge=(px,py,pz,mx)=>{const dx=x-px,dy=y-py,dz=z-pz,l=Math.sqrt(dx*dx+dy*dy+dz*dz);if(l>.01&&(!mx||l>seg*mx)){const f=seg*(mx||1)/l;x=px+dx*f;y=py+dy*f;z=pz+dz*f}};
 const sw=F3.behangSchwer(schwer,gy),ru=norm([gx*sw,1-sw+gy*sw,gz*sw]),L=P.leben?.behang;
 for(let i=0;i<N;i++){sp=spalte[i];const s=L?lok(L[i]):ru;vorn=aus[i][2]>.3?1:aus[i][2]<-.3?-1:0;ay=an[i][1];KP.set(an[i],0);for(let k=1;k<=GL;k++){const o=k*3-3,px=KP[o],py=KP[o+1],pz=KP[o+2],f=(k+1)/(GL+1);x=px+(ru[0]+(s[0]-ru[0])*f)*seg;y=py+(ru[1]+(s[1]-ru[1])*f)*seg;z=pz+(ru[2]+(s[2]-ru[2])*f)*seg;for(let j=0;j<3;j++){frei();laenge(px,py,pz)}frei();laenge(px,py,pz,k===1?2.4:1.3);for(let j=0;j<4;j++)ausRock();{const h=gx*x+gy*y+gz*z-grund;if(h>0){x-=gx*h;y-=gy*h;z-=gz*h}}KP[o+3]=x;KP[o+4]=y;KP[o+5]=z}
  if(steif.has(i)){/* eine Platte knickt nicht: sie dreht sich so weit nach außen, dass kein Glied im Bein steckt */const o=aus[i],a=an[i];let w=-.1;for(let k=2;k<=GL;k++){const j=k*3;w=Math.max(w,Math.atan2((KP[j]-a[0])*o[0]+(KP[j+2]-a[2])*o[2]-.9,Math.max(1,KP[j+1]-a[1])))}w=Math.min(w,1.3);for(let k=1;k<=GL;k++){x=a[0]+o[0]*Math.sin(w)*seg*k;y=a[1]+Math.cos(w)*seg*k;z=a[2]+o[2]*Math.sin(w)*seg*k;const h=gx*x+gy*y+gz*z-grund;if(h>0){x-=gx*h;y-=gy*h;z-=gz*h}KP[k*3]=x;KP[k*3+1]=y;KP[k*3+2]=z}}
  ALLE.set(KP,i*(GL+1)*3)}
 // Trägheit: im laufenden Bild (leben.js) folgen die Ketten dieser Lage gedämpft und nie sprunghaft, auch wenn ein Schenkel von einem Bild aufs nächste dagegenschlägt. Stillstehende Tafeln zeigen die Lage selbst
 let Q=ALLE;const T=P.leben?.traege;if(T){const S=T.S,n=T.nr-S.da;S.n=!S.x||n<0||n>4?-1:n/* −1 = neu anfangen */;if(S.n<0){S.x=ALLE.slice();S.v=new Float64Array(ALLE.length)}else for(let j=0;j<n;j++)for(let i=0;i<ALLE.length;i++){S.v[i]+=(ALLE[i]-S.x[i])*TR*TR-S.v[i]*2*TR;S.x[i]+=S.v[i]};S.da=T.nr;Q=S.x}
 // in Achsen des Mannes. Ruckt das Becken beim Rennen, gibt der Behang das nicht weiter: er darf bis zu WEICH Punkte hinter dem Becken zurückbleiben, am Band nichts, an der Spitze ganz
 const S=T?.S,neu=S&&!S.w,schritte=S?S.n:0;if(neu){S.w=new Float64Array(ALLE.length);S.u=new Float64Array(ALLE.length);S.c=new Float64Array(ALLE.length)}
 for(let j=0,i=0;j<Q.length;i+=4,j+=3){const a=Q[j],b=Q[j+1]+30/* ab Beckenmitte */,c=Q[j+2];let p0=X[0]*a+Y[0]*b+Z[0]*c,p1=X[1]*a+Y[1]*b+Z[1]*c,p2=X[2]*a+Y[2]*b+Z[2]*c;
  if(S){const w=S.w,u=S.u;if(neu||schritte<0){w[j]=p0;w[j+1]=p1;w[j+2]=p2;u[j]=u[j+1]=u[j+2]=0}else for(let k=0;k<schritte;k++){u[j]+=(p0-w[j])*TW*TW-u[j]*2*TW;u[j+1]+=(p1-w[j+1])*TW*TW-u[j+1]*2*TW;u[j+2]+=(p2-w[j+2])*TW*TW-u[j+2]*2*TW;w[j]+=u[j];w[j+1]+=u[j+1];w[j+2]+=u[j+2]}
   const e0=w[j]-p0,e1=w[j+1]-p1,e2=w[j+2]-p2,e=Math.hypot(e0,e1,e2),q=e>1e-6?WEICH*Math.tanh(e/WEICH)/e*((i/4)%(GL+1))/GL:0;p0+=e0*q;p1+=e1*q;p2+=e2*q;
   if((i/4)%(GL+1)){/* zuletzt noch einmal aus Rock, Bein und Boden heraus, auf dem kürzesten Weg */x=p0*X[0]+p1*X[1]+p2*X[2];y=p0*Y[0]+p1*Y[1]+p2*Y[2]-30;z=p0*Z[0]+p1*Z[1]+p2*Z[2];const x0=x,y0=y,z0=z,r=i/4/(GL+1)|0;sp=spalte[r];vorn=0;frei();const c=S.c,f=neu||schritte<0?1:1-(1-RAUS)**schritte;c[j]+=(x-x0-c[j])*f;c[j+1]+=(y-y0-c[j+1])*f;c[j+2]+=(z-z0-c[j+2])*f;x=x0+c[j];y=y0+c[j+1];z=z0+c[j+2];ausRock();ausRock();ausRock();/* auf dem Stoff liegt er immer sofort, sonst verschwände er beim Schritt kurz darunter */y+=30;p0=X[0]*x+Y[0]*y+Z[0]*z;p1=X[1]*x+Y[1]*y+Z[1]*z;p2=X[2]*x+Y[2]*y+Z[2]*z}}
  const p=ort([ob[0]-Y[0]*30+p0,ob[1]-Y[1]*30+p1,ob[2]-Y[2]*30+p2]);D[i]=p[0];D[i+1]=p[1];D[i+2]=p[2];D[i+3]=g0}
 return D};

// ══════ Muster 1: Leder, Güte 3 ══════ genietetes Band mit Mittelnaht, Dornschnalle aus Metall, drei breite Riemen vorn und hinten mit Metallenden
F3.guertel('leather3',{behang:{lang:9,art:'riemen'},bau(H){const{led,met,kan}=H.s,k=Math.round(H.U/4),ab=H.U/k;
 H.band(-33,-26,p=>{const r=p.y+33;if(r<1)return[led,fest(0)];if(r>6)return[led,3];const u=H.weit(p.x,ab,.5);if(u<.5&&(r>=1.2&&r<2.4||r>=4.8&&r<6))return[kan,fest(2)];if(r>=3.2&&r<4.1)return[led,fest(4)];return[led,0]});
 const F={h:[met,fest(0)],m:[met,fest(2)],d:[met,fest(4)],i:[led,fest(5)],z:[kan,fest(1)],k:[led,fest(5)]};
 H.schnalle(['kkkkkkkk','khhhhhhk','kmiiiimk','kmiiiimk','kmizzzzz','kmiiiimk','kmiiiimk','kddddddk','kkkkkkkk'],F,{y:-29.5,kern:[met,fest(3)]});
 for(const x of[-5.5,0,5.5,H.U/2-5.5,H.U/2,H.U/2+5.5])H.riemen({x,breit:3,lang:9},p=>p.y>7?[met,p.y<7.6?fest(1):p.s>.5?fest(4):fest(2)]:p.y<1?[led,fest(4)]:p.s<-.55?[led,fest(0)]:[led,p.s>.7?1:0])}});

// ══════ Muster 2: NB002 Net-Mender ══════ geflochtener Gurt mit knöcherner Netznadel und rotem Garn, ringsum ein Rest Wurfnetz mit Blei an jedem Knoten
F3.guertel('nb002',{behang:{lang:12.5,art:'netz'},bau(H){const seil=H.stoff('seil','#a9814d'),netz=H.stoff('netz','#dccb98'),rot=H.stoff('garn','#c8503f'),bein=H.stoff('bein','#e6d9b0'),blei=H.stoff('blei','#8d999f',1),k=Math.round(H.U/5.2),ab=H.U/k;
 // Zopf: zwei Stränge, die gegeneinander laufen, dazwischen eine Rille
 H.band(-33,-26,p=>{const y=p.y+29.5,o=Math.floor(Math.abs(y)+.01);if(o<.5&&Math.abs(y)<.5)return[seil,fest(4)];const u=H.stelle(p.x+Math.min(3,o),ab);return[seil,u<1?fest(5):u<2.6?fest(0):y>2.4?fest(3):fest(2)]},{dick:1,wulst:y=>.75*Math.sin(cl(Math.abs(y+29.5)/3.5,0,1)*Math.PI)});
 H.auflage({x0:-9.5,x1:4,y0:-31,y1:-28.8,dick:1.2,form:u=>{const b=1.15*Math.min(1,u*5+.15,(1-u)*7+.4);return[-29.9-b,-29.9+b]}},p=>[bein,p.v>.62?fest(2):p.u>.86&&p.v>.3?fest(4):fest(0)]);
 H.auflage({x0:-3.6,x1:-.4,y0:-32.2,y1:-27.4,dick:1.9},p=>[rot,((p.y*.62)%1+1)%1<.36?fest(3):p.u<.4?fest(0):fest(1)]);
 // Netz: zwölf Rauten ringsum, zwei übereinander. Ein Knoten sitzt auf jeder Kette, dort hängt das Blei
 H.vorhang(12,p=>{const v=p.y/6,a=p.a,d1=Math.abs(((a+v)%1+1.5)%1-.5),d2=Math.abs(((a-v)%1+1.5)%1-.5),d=Math.min(d1,d2);if(d>.105)return null;if(d1<.13&&d2<.13)return[netz,fest(0)];return p.a>.55&&p.a<1.55&&v>.45&&v<1.5?[rot,fest(1)]:[netz,fest(1)]});
 for(let a=0;a<12;a++)H.kugel({a,y:12.2,r:1.45,hoch:1.7},()=>[blei,0])}});
})();
