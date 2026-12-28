// WAS DIE DATEI TUT: FS11 (NATUERLICH_FAHRPLAN.md): Schwerkraft beim Hinfallen (M.natur.schwerkraft). Muster: Sturz nach hinten. Nur Bild, nur im Kampffenster von AT3, seit FS19 eingeschaltet, aus mit ?fs11=0.
// So geht es: Der Körper ist eine Kette aus Kopf, Brust, Hüfte, zwei Knien, zwei Füßen und zwei Händen, jedes Stück mit eigenem Gewicht, die Knochen mit fester Länge, die Knie beugen nur nach vorn.
// Beginnt ein Sturz, wird die Bahn einmal vorausgerechnet (rechne, 216 kleine Schritte, höchstens dreimal, bis er am richtigen Ort landet) und danach nur noch abgespielt. Er beginnt genau in der Haltung, in der er zuletzt gemalt wurde.
//  · Der Stoß kippt ihn vom Schlag weg, die Füße stehen, bis das Gewicht hinter ihnen ist. Dann trägt nichts mehr: Er fällt immer schneller, die Hüfte schlägt auf, Rücken, Schultern und Kopf folgen,
//    die Beine schlagen hoch, fallen nacheinander zurück und auseinander, alles federt einmal kurz nach. Staub, wo Hüfte und Rücken aufschlagen.
//  · Könnerstufe (r.abrollen): Der Anfänger bleibt steif, die Fersen rutschen weg, der Kopf schlägt nach. Der Veteran geht in die Knie, macht den Rücken rund, zieht das Kinn an und fängt mit den Armen ab.
//  · Wer bewusstlos umfällt (oder stirbt), hat keine Kraft in Armen, Beinen und Nacken.
// Vom Kampf vorgegeben und unverändert: wann er fällt, wie lange, wo er liegt und nach welcher Seite (a.fallSide). Liegt er nach vorn, malt weiter sturz-fx.js, bis FS12 die übrigen Stürze bringt.
// Anschluss: legt sich über M.fallFx.pose (sturz-fx.js), arena.js bleibt unberührt. Kein Kampfzufall, kein Spielstand, nichts am Kämpfer. Wirft etwas einen Fehler, malt wieder sturz-fx.js.
(()=>{
const M=window.MG,F0=M&&M.fallFx;if(!M||!F0||!F0.pose||!F0.state)return;const N=M.natur=M.natur||{};if(N.schwerkraft)return;
const kl=(x,a,b)=>x<a?a:x>b?b:x,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)},zw=(a,b,u)=>a+(b-a)*u;
// Figurenmaß: 1,75 m sind rund 74 Punkte. T = Länge der gerechneten Bahn; dauert der Sturz im Kampf anders, läuft sie schneller oder langsamer ab
const HUEFTE=30,RUECKEN=20,HALS=16,BEIN=16,ARM=26.8,G=560,DT=1/240,T=.9,SCHRITTE=Math.round(T/DT),JE=2,WEICH=.16;
// Punkte: 0 Hüfte 1 Brust 2 Kopf 3 Knie vorn 4 Fuß vorn 5 Knie hinten 6 Fuß hinten 7 vordere Hand 8 hintere Hand (vorn = dem Betrachter zugewandt, rechts)
const GEWICHT=[16,20,5,5,3,5,3,2.2,2.2],W=GEWICHT.map(m=>1/m),NP=9,KAN=22;
const lage=(px,py,t)=>{const s=Math.sin(t),c=Math.cos(t);return{tx:px-HUEFTE*s,ty:py+HUEFTE*c,c,s,t}};       // Hüfte px,py und Neigung t → Verschiebung wie in arena.js
const raus=(X,x,y)=>[X.tx+X.c*x-X.s*y,X.ty+X.s*x+X.c*y],rein=(X,x,y)=>{const u=x-X.tx,v=y-X.ty;return[X.c*u+X.s*v,-X.s*u+X.c*v]};
const LIEGT=1.35,liegeHuefte=t=>[12+HUEFTE*Math.sin(t),5-HUEFTE*Math.cos(t)];

// ══════ Bahn vorausrechnen ══════
// S = Anfang {t Neigung, h Hüfte, l Vorlage, k Kopf, r, f Füße, m, o Hände, w Waffenwinkel} im Bild der Figur · o = {rolle 0 bis 1, schlaff, stoss 0 bis 1, oben Treffer am Kopf, unten Treffer in Bauch oder Beine, z(n) Zufall, ende Neigung im Liegen}
// Zwei Abschnitte: Bis die Hüfte aufschlägt, fällt die ganze Kette mit festen Knochen über den stehenden Füßen. Danach ruht die Hüfte, Rücken, Kopf, Oberschenkel und Unterschenkel fallen als Pendel um ihre Gelenke.
function rechne(S,o){let B=einmal(S,o,0),v=0;// Der Stoß wird so bemessen, dass er von selbst dort landet, wo der Kampf ihn hinlegt
 for(let i=0;i<2&&Math.abs(B.roh)>5;i++){const u=kl(v+B.roh/B.auf*.8,-110,60);if(u===v)break;const C=einmal(S,o,u);v=u;if(Math.abs(C.roh)<Math.abs(B.roh))B=C;else break}return B}
function einmal(S,o,anlauf){const x=new Float64Array(NP),y=new Float64Array(NP),vx=new Float64Array(NP),vy=new Float64Array(NP),ax=new Float64Array(NP),ay=new Float64Array(NP),bahn=new Float32Array((SCHRITTE/JE+1)*KAN);
 const{rolle:R,schlaff,z}=o,B=1-R,E=o.ende,[ex,ey]=liegeHuefte(E),setz=(i,p)=>{x[i]=p[0];y[i]=p[1]};
 setz(0,S.h);{const s=Math.sin(S.t),c=Math.cos(S.t);setz(1,[S.h[0]+s*RUECKEN,S.h[1]-c*RUECKEN])}setz(2,S.k);setz(4,S.r);setz(6,S.f);setz(7,S.m);setz(8,S.o);
 const winkel=()=>Math.atan2(x[1]-x[0],y[0]-y[1]);let th=winkel(),om=0,l=S.l,w=S.w,nr=0,auf=-1,ruecken=-1,kopf=-1,kraft=1,ka=0,kv=0;const los=[S.r[1]<-3,S.f[1]<-3],an=i=>[x[0]+Math.cos(th)*i,y[0]+Math.sin(th)*i];
 for(const[k,f,q]of[[3,4,6],[5,6,-6]]){const a=an(q),dx=x[f]-a[0],dy=y[f]-a[1],d=kl(Math.hypot(dx,dy),1,31.9),w=Math.atan2(dy,dx)-Math.acos(d/32);x[k]=a[0]+Math.cos(w)*BEIN;y[k]=a[1]+Math.sin(w)*BEIN}
 // Stoß: oben mehr als unten, der Kopf am meisten, wenn er getroffen wurde
 const st=zw(52,104,o.stoss)+kl(S.k[0]-4,0,24)*4.2;/* steht er vorgebeugt, richtet ihn der Stoß erst auf */vx[0]=-st*(o.unten?.62:.4);vx[1]=-st*(o.oben?1.05:.92);vx[2]=-st*(o.oben?1.6:.85);vx[0]+=anlauf;vx[1]+=Math.min(anlauf,anlauf*.25);vx[2]+=Math.min(anlauf,anlauf*.25);vx[7]=-st*.1;vx[8]=-st*.2;vy[7]=-40*B;vy[8]=-55*B;
 const halb=(S.r[0]+S.f[0])/2,ab=zw(.2,.27,R),schreib=()=>{let j=nr++*KAN;for(let i=0;i<NP;i++){bahn[j++]=x[i];bahn[j++]=y[i]}bahn[j++]=th;bahn[j++]=l;bahn[j++]=w};
 // Liegende Beine: Winkel von Ober- und Unterschenkel, 0 = senkrecht nach unten, π/2 = nach vorn
 const XE=lage(ex,ey,E),glied=(a,f)=>{const dx=f[0]-a[0],dy=f[1]-a[1],d=kl(Math.hypot(dx,dy),1,31.9),g=Math.atan2(dy,dx)-Math.acos(d/32),k=[a[0]+Math.cos(g)*BEIN,a[1]+Math.sin(g)*BEIN];return[Math.atan2(k[0]-a[0],k[1]-a[1]),Math.atan2(f[0]-k[0],f[1]-k[1])]};
 const P=[{k:3,f:4,q:6,ziel:glied(raus(XE,6,-HUEFTE),raus(XE,12,-2))},{k:5,f:6,q:-6,ziel:glied(raus(XE,-6,-HUEFTE),raus(XE,-10,0))}];
 schreib();
 for(let n=1;n<=SCHRITTE;n++){const t=n*DT,u=kl(-th/LIEGT,0,1);
  // ── Arme: Punkte mit Gewicht, die Muskeln ziehen, die Schulter hält sie fest ──
  for(const i of[7,8]){const vorn=i===7,seit=auf<0?0:t-auf,X=lage(x[0],y[0],th);let px,py,k,D;
   if(schlaff){px=vorn?6:-8;py=-28;k=auf<0?14:zw(10,60,sanft((seit-.2)/.2));if(seit>.2){px=vorn?2:-17;py=vorn?-35:-26}D=4}
   else if(auf<0){const g=sanft((-th-.18)/zw(.75,.5,R));px=zw(vorn?25:7,vorn?-15:-23,g*zw(.55,1,R));py=zw(vorn?-60:-70,-47+(vorn?6:0),g);k=zw(150,240,R);D=14}      // erst fliegen sie hoch, dann greifen sie nach hinten zum Boden
   else if(seit<.2){px=vorn?-13:-19;py=vorn?-37:-52;k=170;D=12}else{px=vorn?2:-17;py=vorn?-35:-26;k=vorn?70:60;D=12}
   const p=raus(X,px,py);vx[i]+=((p[0]-x[i])*k-(vx[i]-vx[1])*D)*DT;vy[i]+=((p[1]-y[i])*k-(vy[i]-vy[1])*D+G)*DT}
  if(auf<0){// ══ Fallen ══
   const sp=(x[0]*16+x[1]*20+x[2]*5)/41-halb;if(kraft>=1&&(schlaff||sp<-5||t>ab))kraft=.999;if(kraft<1)kraft=Math.max(0,kraft-DT/(schlaff?.05:zw(.28,.16,R)));      // Die Beine tragen nur, solange das Gewicht über den Füßen ist
   for(let i=0;i<7;i++){vy[i]+=G*DT;ax[i]=x[i];ay[i]=y[i]}
   {const h=kraft*(schlaff?.5:.97);vy[0]-=G*DT*h;vy[1]-=G*DT*h*.92;vy[2]-=G*DT*h*.92;vx[0]-=B*46*DT*(1-kraft)}
   {const d=Math.sin(Math.max(.06,-th))*G*(schlaff?.35:zw(.62,.3,R))*DT;vx[1]-=d*Math.cos(th);vy[1]+=d*Math.sin(th)*.35}      // je weiter er kippt, desto stärker zieht es ihn
   {const k=schlaff?26:zw(70,260,R),vor=zw(0,6,R)*(schlaff?0:1),c=Math.cos(th),s=Math.sin(th),px=x[1]+c*(1+vor)+s*HALS,py=y[1]+s*(1+vor)-c*HALS;vx[2]+=((px-x[2])*k-(vx[2]-vx[1])*9)*DT;vy[2]+=((py-y[2])*k-(vy[2]-vy[1])*9)*DT}      // Nacken
   // Ein freier Fuß rutscht nach vorn weg, das Bein streckt sich
   if(los[0])vx[4]+=zw(520,200,R)*DT;if(los[1])vx[6]+=(schlaff?500:zw(1500,1300,R))*DT;
   for(let i=0;i<7;i++){x[i]+=vx[i]*DT;y[i]+=vy[i]*DT}
   const loest=[sp<-7||kraft<.75,kraft<=0&&th<-zw(.42,.62,R)],fb=u*5,boden=[-.4-5.6*Math.max(0,Math.cos(th)),-5.95,-9.4,-2.5+fb,0,-2.5+fb,0];
   for(let it=0;it<6;it++){const halt=(i,j,d)=>{const dx=x[j]-x[i],dy=y[j]-y[i],e=Math.hypot(dx,dy)||1e-6,c=(e-d)/e/(W[i]+W[j]);x[i]+=dx*c*W[i];y[i]+=dy*c*W[i];x[j]-=dx*c*W[j];y[j]-=dy*c*W[j]};
    halt(0,1,RUECKEN);th=winkel();{const e=Math.hypot(x[2]-x[1],y[2]-y[1]);if(e>HALS+1.5)halt(1,2,HALS+1.5);else if(e<HALS-2)halt(1,2,HALS-2)}
    for(let i=0;i<2;i++){const{k,f,q}=P[i],a=an(q),dx=x[k]-a[0],dy=y[k]-a[1],e=Math.hypot(dx,dy)||1e-6,c=(e-BEIN)/e/(W[0]+W[k]);x[0]+=dx*c*W[0];y[0]+=dy*c*W[0];x[1]+=dx*c*W[0]*.6;y[1]+=dy*c*W[0]*.6;x[k]-=dx*c*W[k];y[k]-=dy*c*W[k];
     const fest=!loest[i]&&!los[i],dw=W[f];if(fest){x[f]=i?S.f[0]:S.r[0];y[f]=i?S.f[1]:S.r[1];W[f]=1e-9}else los[i]=true;halt(k,f,BEIN);W[f]=dw;
     // Knie beugt nur nach vorn: liegt es hinter der Linie Hüfte–Fuß, kommt es zurück. Der Oberschenkel geht nicht weiter nach hinten als der Rücken
     const b=an(q),ux=x[f]-b[0],uy=y[f]-b[1],kr=ux*(y[k]-b[1])-uy*(x[k]-b[0]),L=Math.hypot(ux,uy)||1;if(kr>-.8*L){const m=(kr/L+.8)*.6;x[k]+=uy/L*m;y[k]-=ux/L*m}
     const d=Math.atan2(x[k]-b[0],y[k]-b[1]),rel=Math.atan2(Math.sin(d+th),Math.cos(d+th));if(rel<-.35){const g=-.35-th;x[k]=b[0]+Math.sin(g)*BEIN;y[k]=b[1]+Math.cos(g)*BEIN}}
    for(let i=0;i<7;i++)if(y[i]>boden[i])y[i]=boden[i]}
   // Ferse am Gesäß: weiter faltet sich ein Bein nicht. Kommt die Hüfte dem Fuß näher, schiebt sie ihn nach vorn weg
   for(const p of P){const a=an(p.q),v=a[0]+11*sanft((-th-.25)/.6);if(-th>.25&&x[p.f]<v){const d=(v-x[p.f])*.35;x[p.f]+=d;ax[p.f]+=d;los[p.k===5?1:0]=true}}
   const alt=vy[0],tn=winkel();om=om*.5+.5*(tn-(o.th0??tn))/DT;o.th0=th=tn;
   for(let i=0;i<7;i++){vx[i]=kl((x[i]-ax[i])/DT,-260,260);vy[i]=kl((y[i]-ay[i])/DT,-90,330);if(y[i]>=boden[i]-1e-6)vx[i]*=i===4||i===6?.985:.9}
   if(t>.1&&(y[0]>=boden[0]-1e-6||y[1]>=boden[1]-1e-6||kraft<=0&&(y[0]>boden[0]-7&&vy[0]<alt*.5||y[0]>boden[0]-18&&vy[0]<12)||t>.6)){auf=t;// Die Hüfte schlägt auf: Der Schwung geht in Rücken und Beine
    const k=kl(alt/170,.6,1.1)*(schlaff?.72:1);vy[0]=-34*k;vx[0]=kl(vx[0],-70,0);om=kl(om,-8,-2);ka=Math.atan2(x[2]-x[1],y[1]-y[2])-th;ka=Math.atan2(Math.sin(ka),Math.cos(ka));kv=0;
    P.forEach((p,i)=>{const b=an(p.q),g=glied(b,[x[p.f],y[p.f]]);p.a=Math.atan2(x[p.k]-b[0],y[p.k]-b[1]);p.b=Math.atan2(x[p.f]-x[p.k],y[p.f]-y[p.k]);p.a=Math.max(p.a,-th-.4);while(p.b>p.a+.3)p.b-=2*Math.PI;while(p.b<p.a-2.7)p.b=p.a-2.7;p.va=k*zw(5,3.8,R)*(i?.82:1)*zw(.9,1.1,z(3+i));p.vb=k*zw(6,2.6,R)*(i?.85:1);p.h=k*zw(9,5,R)*zw(.8,1.2,z(5));p.von=[x[p.f],y[p.f]];p.da=p.a>p.ziel[0];p.db=p.b>p.ziel[1]})}
  }else{// ══ Aufgeschlagen ══
   const seit=t-auf;vy[0]+=G*DT;y[0]+=vy[0]*DT;const bo=Math.min(ey,-.4-5.6*Math.max(0,Math.cos(th)))+0;if(y[0]>bo){y[0]=bo;vy[0]=vy[0]>30?-vy[0]*.15:0}
   vx[0]*=Math.exp(-DT*26);x[0]+=vx[0]*DT;
   // Rücken: dreht um die Hüfte, immer schneller, und federt einmal nach
   const a0=om;om-=G/RUECKEN*zw(.95,.62,R)*Math.sin(Math.min(1.5,-th))*DT;if(R>.3&&!schlaff&&ruecken<0)om*=Math.exp(-DT*3*R);/* der Könner rollt ab statt aufzuschlagen */th+=om*DT;if(th<E){th=E;if(ruecken<0)ruecken=t;om=om<-1.2?-om*zw(.2,.1,R):0}
   // Kopf: bleibt zuerst zurück, schlägt dann auf
   kv+=(-(schlaff?20:zw(26,150,R))*(ka-(schlaff?0:zw(-.02,.42,R)*(ruecken<0?1:kl(1-(t-ruecken)/.22,0,1))))-G/HALS*.8*(-Math.sin(kl(th+ka,-1.55,1.55)))*(schlaff?1:zw(.9,.35,R))-(om-a0)/DT*.5*(ruecken<0?1:0)*.2)*DT;kv*=Math.exp(-DT*7);ka+=kv*DT;const kb=th<-1?-.07:-.4;if(ka<kb){ka=kb;if(kopf<0&&th<-1.2)kopf=t;kv=kv<-1.5?-kv*.28:0}
   x[1]=x[0]+Math.sin(th)*RUECKEN;y[1]=y[0]-Math.cos(th)*RUECKEN;x[2]=x[1]+Math.sin(th+ka)*HALS+Math.cos(th);y[2]=y[1]-Math.cos(th+ka)*HALS+Math.sin(th);vx[1]=0;vy[1]=0;
   // Beine: Pendel um Hüfte und Knie. Erst hoch, dann fallen sie und bleiben liegen
   for(const p of P){const[za,zb]=p.ziel,c=an(p.q);
    // Das hintere Bein steckt unter ihm: Der Fuß springt kurz hoch, schießt am Boden nach vorn und bremst im Sand ab, das Knie geht dabei hoch und fällt um
    if(p.k===5){const D=zw(.26,.32,z(6))*(schlaff?1.25:1),v=kl(seit/D,0,1),e=1-(1-v)*(1-v),f=raus(XE,-10,0),X=Math.max(c[0]+9*(1-v),p.von[0]+(f[0]+x[0]-ex-p.von[0])*e),Y=p.von[1]+(f[1]-p.von[1])*v*v*v-Math.sin(Math.PI*v)*p.h-(v>=1?Math.max(0,Math.sin((seit-D)*30))*Math.exp(-(seit-D)*16)*1.3:0),g=glied(c,[X,Y]);x[p.k]=c[0]+Math.sin(g[0])*BEIN;y[p.k]=c[1]+Math.cos(g[0])*BEIN;x[p.f]=x[p.k]+Math.sin(g[1])*BEIN;y[p.f]=y[p.k]+Math.cos(g[1])*BEIN;continue}
    if(!p.da&&seit>.05&&p.va<3)p.va+=26*DT;if(!p.db&&seit>.03)p.vb+=(p.b<0?110:46)*DT;
    p.va-=G/BEIN*1.02*Math.max(.25,Math.sin(p.a))*DT*(p.da?1:.35);p.vb-=G/BEIN*1.15*Math.max(.2,Math.sin(p.b))*DT*(p.db?1:.35);p.va*=Math.exp(-DT*1.2);p.vb*=Math.exp(-DT*1.6);p.a+=p.va*DT;p.b+=p.vb*DT;
    if(p.a>za)p.da=true;else if(p.da){p.a=za;p.va=p.va<-1.5?-p.va*.24:0}
    if(p.b<p.a-2.6){p.b=p.a-2.6;p.vb=Math.max(p.vb,p.va)}if(p.b>p.a-.04){p.b=p.a-.04;p.vb=Math.min(p.vb,p.va)}if(p.b>zb)p.db=true;else if(p.db){p.b=zb;p.vb=p.vb<-1.5?-p.vb*.2:0}
    x[p.k]=c[0]+Math.sin(p.a)*BEIN;y[p.k]=c[1]+Math.cos(p.a)*BEIN;x[p.f]=x[p.k]+Math.sin(p.b)*BEIN;y[p.f]=y[p.k]+Math.cos(p.b)*BEIN}}
  for(const[i,q]of[[7,9],[8,-9]]){x[i]+=vx[i]*DT;y[i]+=vy[i]*DT;const c=Math.cos(th),s=Math.sin(th),sx=x[1]+c*q,sy=y[1]+s*q,dx=x[i]-sx,dy=y[i]-sy,e=Math.hypot(dx,dy);if(e>ARM){x[i]=sx+dx/e*ARM;y[i]=sy+dy/e*ARM;const v=(vx[i]*dx+vy[i]*dy)/e;if(v>0){vx[i]-=v*dx/e;vy[i]-=v*dy/e}}const b=(i===7?0:2)+2*u;if(y[i]>b){y[i]=b;if(vy[i]>0)vy[i]*=-.15;vx[i]*=.9}}
  // Rücken: rund beim Könner, durchgedrückt beim Aufschlag des Anfängers
  l+=((schlaff?0:auf<0?zw(-3.2,3.4,R):t-auf<.16?zw(-1.6,4.4,R):0)-l)*(1-Math.exp(-DT*16));
  // Waffe: schwenkt mit dem Arm nach hinten, damit sie dort landet, wo sie gleich liegt
  {const zi=auf<0?zw(-.9,-2.2,sanft((-th-.1)/.6)):-Math.PI;w+=Math.atan2(Math.sin(zi-w),Math.cos(zi-w))*(1-Math.exp(-DT*(auf<0?13:26)))}
  if(n%JE===0)schreib()}
 // Rest der Hüfte bis zur vorgegebenen Stelle: in den Flug gelegt, am Boden rutscht nichts nach
 // Kanten glätten (rund 3 Hundertstel), der Aufprall bleibt hart
 {const alt=new Float32Array(nr);for(let k=0;k<18;k++)for(let m=0;m<2;m++){for(let i=0;i<nr;i++)alt[i]=bahn[i*KAN+k];for(let i=1;i<nr-1;i++)bahn[i*KAN+k]=(alt[i-1]+2*alt[i]+alt[i+1])/4}}
 const A=auf<0?T*.5:auf,ia=Math.min(nr-1,Math.round(A/DT/JE)),fehl=ex-bahn[(nr-1)*KAN];for(let i=0;i<nr;i++){const u=Math.min(1,i/ia),m=fehl*u*u*(1.6-.6*u);for(const k of[0,1,2,7,8])bahn[i*KAN+k*2]+=m;for(const k of[3,5])bahn[i*KAN+k*2]+=m*(i>ia?1:.55+.45*u*u*u);if(i>ia)for(const k of[4,6])bahn[i*KAN+k*2]+=m;else{bahn[i*KAN+8]+=m*u*u*u;bahn[i*KAN+12]+=m*u*u*u}}
 return{bahn,n:nr,auf:A,ruecken:ruecken<0?A+.2:ruecken,kopf:kopf<0?A+.25:kopf,ende:E,roh:fehl}}
const WERT=new Float64Array(KAN);
function bei(B,p){const f=kl(p,0,1)*(B.n-1),i=Math.min(B.n-2,f|0),u=f-i,a=i*KAN,b=B.bahn;for(let k=0;k<KAN;k++)WERT[k]=b[a+k]+(b[a+KAN+k]-b[a+k])*u;return WERT}

// ══════ Zuletzt gemalte Haltung und letzter Treffer, nur gemerkt ══════
const BILD=new WeakMap(),HIEB=new WeakMap(),FALL=new WeakMap();
const STAND={t:0,h:[0,-29],l:1,k:[2,-65],r:[14,0],f:[-13,0],m:[16,-42],o:[-9,-42],w:-.6};
// Lage der Zeichnung im Feld, ohne Kamera: Figurenmaß mit den Füßen bei 0, Blick nach rechts
function merke(a,P){const c=P.ctx,B=c.istEbenen&&c.basis;if(!B)return;const[m0,m1,m2,m3,m4,m5]=c.st/* FS19: Lage gleich aus dem Aufzeichner, ohne DOMMatrix */,sy=(a.g.height||180)/180*1.14,sx=sy*kl(.85+(a.g.weight||80)/420,.98,1.18)*(a.g.statureWide||1)*P.facing,A=P.anchors||{};
 let R=BILD.get(a);if(!R)BILD.set(a,R={});const e=1/(B[0]*sx),f=1/(B[3]*sy),q=(x,y)=>[(m0*x+m2*y+m4-B[4])*e-a.x/sx,(m1*x+m3*y+m5-B[5])*f-a.y/sy],l=P.chest.x,o=q(0,-HUEFTE),u=q(0,-HUEFTE-RUECKEN);
 R.zeit=P.time;R.blick=P.facing;R.t=Math.atan2(u[0]-o[0],o[1]-u[1]);R.h=o;R.l=kl(l,-9,9);R.k=q(P.head.x-R.l,P.head.y);R.r=A.rf?q(A.rf.x,A.rf.y):null;R.f=A.lf?q(A.lf.x,A.lf.y):null;R.m=q(P.mainHand.x-R.l,P.mainHand.y);R.o=q(P.offHand.x-R.l,P.offHand.y);
 const H=a._handLocal,T=a._tipLocal;R.w=H&&T?Math.atan2(T.y-H.y,T.x-H.x)+R.t:-.6}
{const R=M.combatResponses,i0=R&&R.impact;if(i0)R.impact=function(a,b,dmg,fern,w,teil){const r=i0.apply(this,arguments);try{if(b&&typeof b==='object')HIEB.set(b,{t:M.s.battle?.time||0,schaden:dmg||0,teil:teil||'chest'})}catch(e){}return r}}
const streu=(a,n)=>{const s=String(a.id);let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h=Math.imul(h^(n|0)+0x1b11,0x5bd1e995);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return((h^h>>>15)>>>0)/4294967296};

// ══════ Ein Sturz: beim ersten Bild rechnen, danach abspielen ══════
function sturz(a,st,time){let q=FALL.get(a);if(q&&st.p>=q.p-.05&&time-q.zeit<.5&&time>=q.zeit){q.p=st.p;q.zeit=time;return q}
 if(st.p>.35)return null;                                     // mitten im Sturz zum ersten Mal zu sehen (Wiederholung): wie bisher
 const b=BILD.get(a),blick=Math.cos(a.a||0)>=0?1:-1,S={...STAND};if(b&&Math.abs(time-b.zeit)<.12&&b.blick===blick&&Math.abs(b.t)<.8)for(const k in S)if(b[k]!=null)S[k]=b[k];
 const h=HIEB.get(a),nah=h&&Math.abs((M.s.battle?.time||0)-h.t)<.35?h:null,n=(q?q.n:0)+1,z=i=>streu(a,n*31+i),teil=nah?nah.teil:'',K=N.koennen;let rolle=.45;if(K)try{rolle=K.regler(K.eigen(a)).abrollen}catch(e){}
 const o={rolle:kl(rolle+(z(1)-.5)*.16,0,1),schlaff:!!st.limp,stoss:kl((nah?.35+nah.schaden/55:/Umgerannt|umgesto/.test((a.fallReasons||[]).slice(-1)[0]||'')?.8:.3)+(z(2)-.5)*.2,0,1),oben:teil==='head'||teil==='neck',unten:teil==='belly'||/^[lr](t|sh|f)$/.test(teil),z,ende:-(a.agony?.lie||LIEGT)};
 q={n,p:st.p,zeit:time,p0:st.p,B:rechne(S,o),dauer:st.limp?F0.P.down:Math.min(F0.P.fall,Math.max(.3,((a.fallDuration||2.1)-(a.riseDuration||1.25))*.9)),takt:a.fallTimer>0?M.combatStepRate||1.12:1,z};FALL.set(a,q);return q}
function haltung(a,st,q){const p=q.p0>=.05?st.p:(st.p-q.p0)/(1-q.p0),v=bei(q.B,p),th=v[18],X=lage(v[0],v[1],th),l=v[19],w=v[20],b=a.g.body,aus=sanft((p-(1-WEICH))/WEICH),pt=k=>[v[2*k],v[2*k+1]];
 const kopf=rein(X,v[4],v[5]),fuss={r:pt(4),l:pt(6)},hand={m:pt(7),o:pt(8)},los=p*T>q.B.auf+.05;
 return{fs11:true,T:X,S:false,C:false,w:aus,hx:kl(kopf[0]-1,-7,7)*(1-aus),hy:kl(kopf[1]+HUEFTE+RUECKEN+HALS,-5,7)*(1-aus),sh:kl(Math.abs(th)/1.1,0,1),hold:!los&&!a.g.dead,
  lift:x=>zw(X.ty,x,aus),tilt:x=>zw(th,x,aus),tx:x=>zw(X.tx,x,aus),lean:x=>zw(l,x,aus),
  leg(side,hip,foot,knee,ft){const f=rein(X,...fuss[side]);let dx=f[0]-hip.x,dy=f[1]-hip.y,d=Math.hypot(dx,dy)||1;if(d>31.6){dx*=31.6/d;dy*=31.6/d;d=31.6}const g=Math.atan2(dy,dx)-Math.acos(kl(d/32,-1,1)),kx=hip.x+Math.cos(g)*BEIN,ky=hip.y+Math.sin(g)*BEIN,fx=hip.x+dx,fy=hip.y+dy;
   // Der stehende Fuß bleibt flach, der freie hängt am Schienbein
   const steht=fuss[side][1]>-1.5?1-sanft((-th-.65)/.6):0,schien=Math.atan2(fx-kx,fy-ky),frei=kl(-schien*.55,-.7,.12),fa=zw(frei,-th,steht);
   foot.x=zw(fx,foot.x,aus);foot.y=zw(fy,foot.y,aus);knee.x=zw(kx,knee.x,aus);knee.y=zw(ky,knee.y,aus);return zw(fa,ft,aus)},
  hands(m,o,wa,sh){const R={m,o,a:wa};for(const[s,k,alt]of[['r','m',m],['l','o',o]]){if(b[s+'ua']?.fracture||b[s+'fa']?.fracture)continue;const h=rein(X,...hand[k]);let x=h[0]+l,y=h[1];const r=sh[s],dx=x-r.x,dy=y-r.y,d=Math.hypot(dx,dy);if(d>ARM){x=r.x+dx/d*ARM;y=r.y+dy/d*ARM}R[k]={x:zw(x,alt.x,aus),y:zw(y,alt.y,aus)}}
   const will=w-th,dd=Math.atan2(Math.sin(wa-will),Math.cos(wa-will));R.a=will+dd*aus;return R}}}

// ══════ Staub: Hüfte, dann Rücken. Halb durchsichtige Körner, flach am Boden unter allen Figuren ══════
const FARBE=['#efdcae','#8f7347','#dcc592'];
function staub(a,P){const q=FALL.get(a);if(!q)return;const c=P.ctx,B=c.istEbenen&&c.basis,s=q.p*T+(P.time-q.zeit)*q.takt/q.dauer*T;if(!B||s<q.B.auf||s>q.B.ruecken+.75)return;const sc=(a.g.height||180)/180*1.14,blick=P.facing,war=c.T&&c.T.n;
 c.save();c.setTransform(B[0],B[1],B[2],B[3],B[4],B[5]);c.globalAlpha=1;if(war)c.teil('boden');
 for(const[wann,x0,n,k]of[[q.B.auf,-18,18,0],[q.B.ruecken,-44,16,90]]){const t=s-wann;if(t<0)continue;for(let i=0;i<n;i++){const z=j=>q.z(100+k+i*5+j),leben=.34+z(0)*.36;if(t>leben)continue;const seite=i%2?1:-1,br=1-Math.exp(-t*7),x=x0+seite*(4+z(1)*26*br+z(2)*4),y=4+z(3)*9-Math.max(0,(24+z(4)*44)*t-120*t*t),g=2+(z(2)*3|0)+(t>.12?1:0),d=Math.round((1-t/leben)*(i%3===1?120:215));
   c.fillStyle=FARBE[i%3]+(d<16?'0':'')+d.toString(16);c.fillRect(Math.round(a.x+x*sc*blick),Math.round(a.y+y*sc),g,g)}}
 if(war)c.teil(war);c.restore()}

// ══════ Anschluss ══════
const aus={fehler:null},rufe=F0.pose;
F0.pose=function(a,time){const alt=rufe.call(this,a,time);if(aus.fehler||!alt||alt.S||alt.C)return alt;try{const st=F0.state(a);if(!st||st.kind!=='fall'||st.knee||(a.fallSide||-1)>0)return alt;const q=sturz(a,st,time);return q?haltung(a,st,q):alt}catch(e){aus.fehler=e;console.error('FS11 abgeschaltet:',e);return alt}};
{const d0=M.figureDecor;M.figureDecor=function(a,P){const r=d0&&d0.apply(this,arguments);if(P&&P.layer==='front'&&!P.portrait&&a&&a.g&&!aus.fehler&&M.s.battle)try{if(a.fallTimer>0||a.down||a.g.dead)staub(a,P);if(!(a.fallTimer>0||a.down||a.g.dead)||N.aufstehen&&a.state==='rising'&&!a.down&&!a.g.dead/* FS14: geben beim Aufstehen die Beine nach, fällt er aus dieser Haltung */)merke(a,P)}catch(e){aus.fehler=e;console.error('FS11 abgeschaltet:',e)}return r}}
// Beim Laden ein paarmal vorrechnen, damit der erste Sturz im Kampf nicht der langsamste ist
for(let i=0;i<12;i++)rechne(STAND,{rolle:i/11,schlaff:i%4===3,stoss:i/11,z:()=>.5,ende:-LIEGT});
N.schwerkraft={rechne,bei,lage,raus,rein,T,KAN,LIEGT,liegeHuefte,aus,von:a=>FALL.get(a),/* FS12 */STAND,streu,bild:a=>BILD.get(a),hieb:a=>HIEB.get(a)};
})();
