// WAS DIE DATEI TUT: JB1 (JUBEL_FAHRPLAN.md): das Muster, fünf ganz verschiedene Jubel: sprung (Freudensprünge), tanz (alberner Tanz), spott (auslachen und zeigen), droh (Daumen über den Hals, Faust), knien (auf die Knie, in den Himmel brüllen). Aufbau siehe kern.js daneben.
// Jeder hat Anfang, Hauptteil und Ende. Alles im Figurenmaß, Blick nach rechts, Boden 0, Schulterhöhe −49, der Arm reicht 26 Punkte weit.
(()=>{
const N=window.MG&&MG.natur,J=N&&N.jubel;if(!J)return;const{sanft,rollen,haengt,huepf}=J,K=N.kern,kl=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,u)=>a+(b-a)*u,m2=(p,q,u)=>[mix(p[0],q[0],u),mix(p[1],q[1],u)],auf=(v,a,d)=>sanft((v-a)/d),PI=Math.PI;
// Zwischen Stationen [Sekunde, Wert] weich weiter
const weg=(v,L)=>{if(v<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(v<L[i][0]){const u=sanft((v-L[i-1][0])/(L[i][0]-L[i-1][0])),a=L[i-1][1],b=L[i][1];return Array.isArray(a)?a.map((x,k)=>mix(x,b[k],u)):mix(a,b,u)}return L[L.length-1][1]};
// Waffenhand und Winkel in P setzen, wenn die ruhende Hand die Waffe hält (die zeigende ist dann leer)
const ruhend=z=>J.schulter(z).h,ruhW=z=>J.schulter(z).w;

// ══════ 1. Freudensprünge auf der Stelle, Beine angezogen, Faust nach oben ══════ drei Sprünge, jeder höher und mit anderen Beinen
const SP=huepf([13,20,25],.5,.33),BEIN=[{r:[4,0],f:[-6,0],zug:12},{r:[-9,0],f:[-19,0],zug:13},{r:[17,0],f:[-17,0],zug:15}];
J.melde('sprung',{titel:'Freudensprünge',beine:true,dauer:SP.ende+1.15,hoch:v=>SP.lage(v).hoch,staub:SP.staub,miene:v=>v<.3?'happy':v>SP.ende+.25?'laugh':'shout',
 haltung(z){const v=z.v,q=SP.lage(v),luft=q.u>=0,B=BEIN[Math.max(0,q.i)],P={t:q.t,l:3,n:0,x:0,k:[0,0,0],s:0};
  const an=luft?sanft(q.u/.3)*(1-sanft((q.u-.66)/.34)):0/* Beine angezogen */,zehe=luft?.55*(1-an)+.25*an:0,vorab=!luft&&q.seit>8&&v>SP.L[0].ab-.16||!luft&&q.i<2&&q.seit<8&&q.seit>.17?.5*(v>1?sanft((q.seit-.17)/.16):sanft((v-SP.L[0].ab+.16)/.16)):0;
  const fuss=(s,ziel)=>[mix(s,ziel[0],an),luft?q.t-B.zug*an:0,Math.max(zehe,vorab)+(B===BEIN[1]?.7*an:0)];P.r=fuss(8,B.r);P.f=fuss(-8,B.f);
  // Die Faust stößt beim Abspringen hoch und wird beim Landen heruntergerissen
  const stoss=SP.L.map(s=>sanft((v-s.ab+.08)/.2)*(1-sanft((v-s.auf+.03)/.2))),k=Math.max(...stoss),beide=stoss[2],ende=q.i===2&&!luft?auf(q.seit,.35,.3):0,pump=ende*Math.sin(kl((q.seit-.5)/.56,0,1)*4*PI)*3.4;
  const unten=[17,-43+Math.min(6,Math.max(0,q.t)*.5)];P.m=m2(unten,[13,-75.4],k);P.o=m2([-15,-40],[-15,-74],beide);
  if(z.J.schild)P.o=m2([7,-42],[-12,-66],beide);if(ende){P.m=[mix(P.m[0],17,ende),mix(P.m[1],-53,ende)+pump];if(!z.J.schild)P.o=m2(P.o,[-14,-37],ende)}
  P.w=mix(z.J.lang?-1.35:-.95,-1.5,k);P.l+=(luft?-1.5:Math.min(5,Math.max(0,q.t)*.45))*(1-ende*.4);P.n=luft?[-.03,.05,-.04][q.i]*an:Math.min(.07,Math.max(0,q.t)*.006);P.k=[luft?-.2*k:.05*Math.min(1,Math.max(0,q.t)/6),luft?-.5:0,luft?-1:Math.min(2.4,Math.max(0,q.t)*.22)];
  if(v<.3)P.k[0]-=.12*Math.sin(v/.3*PI);if(z.J.links&&z.J.waffe){const h=P.m;P.m=P.o;P.o=h;P.w=mix(-.95,-1.5,k)}return P}});

// ══════ 2. Alberner Tanz ══════ erst Hüfte links, Hüfte rechts, dann Hühnerflügel mit Knie hoch und Umdrehen, am Ende steht die Pose
const TB=.44,TA=.4,TM=TA+4*TB,TE=TA+8*TB;
J.melde('tanz',{titel:'Alberner Tanz',beine:true,dauer:TE+.95,blick:v=>v>TA+5.5*TB&&v<TA+7.5*TB?-1:1,hoch:v=>v>TM&&v<TE?2.5:0,miene:v=>v>TE?'laugh':v>TM?'shout':'happy',staub:[[TE+.02,.6]],
 haltung(z){const v=z.v,b=(v-TA)/TB,an=auf(v,0,TA),s=Math.sin(PI*b),c=Math.abs(Math.cos(PI*b)),P={l:2,n:0,x:0,t:2,k:[0,0,0],s:0,r:[9,0,0],f:[-9,0,.03],m:[15,-42],o:[-13,-40]},W=z.J.waffe;P.w=z.J.lang?-1.4:-1.2;
  // Hüfte: Becken weit zur Seite, Brust und Kopf halten dagegen, der freie Fuß tippt
  const A={t:3.2+2.6*(1-c),x:8*s,l:2-9*s,n:-.02*s,k:[.16*s,-2.2*s,1.2*c],r:[9+(s<0?-s*5:0),s<0?-Math.max(0,-s)*5.5:0,s<0?-.35*-s:0],f:[-9-(s>0?s*5:0),s>0?-s*5.5:0,s>0?.55*s:.03],s:2*s};
  if(W){A.m=[13-9*s,-71+3*c];A.w=-1.5-.5*s;A.o=z.J.schild?[4+4*s,-42]:[-15,-31]}else{const p=2*PI*b;A.m=[11+6*Math.cos(p),-42+7*Math.sin(p)];A.o=[9-6*Math.cos(p),-42-7*Math.sin(p)];A.vorn=true;A.w=0}
  // Huhn: Knie hoch im Wechsel, Ellbogen schlagen, Kopf ruckt vor
  const i=Math.floor(b),q=b-i,h=Math.sin(PI*q),re=i%2===0,flap=Math.sin(PI*2*b),H={t:4-5*h,x:re?-3:3,l:5+1.5*flap,n:.05,k:[.1,4.5*Math.pow(Math.abs(Math.sin(PI*b)),3)-1,1.5-2*h],r:re?[13,-15*h,-.25*h]:[4,0,0],f:re?[-4,0,0]:[-3,-15*h,.35*h],s:0,m:[15,-49-1.5*flap],o:z.J.schild?[6,-45]:[-13,-49-1.5*flap],w:z.J.lang?-1.45:-1.25+.12*flap};
  // Schlusspose: Ferse vor, ein Arm hoch, einer in die Hüfte
  const e=v-TE,F={t:3+J.feder(34,e),x:-5,l:-3,n:-.05,k:[-.14,-1,-.5],r:[20,0,-.45],f:[-9,0,0],s:0,m:W?[14,-74]:[23,-66],o:z.J.schild?[5,-42]:W?[-17,-33]:[-23,-66],w:-1.45};
  const k1=sanft((b-3.75)/.5),k2=sanft((v-TE+.1)/.2),Q=K.mische(K.mische(ohneV(A),H,k1),F,k2),R=K.mische(P,Q,an);if(!W&&A.vorn&&k1<.5)R.vorn=true;if(k1>0&&k2<1&&!z.J.schild){const f=(1-2*(.5+.5*flap))*Math.min(k1,1-k2)+(1-Math.min(k1,1-k2));R.e=W?{l:-Math.abs(f)}:{r:f,l:-f}}if(z.J.links&&W){const x=R.m;R.m=R.o;R.o=x}return R}});
const ohneV=A=>{const o=Object.assign({},A);delete o.vorn;return o};

// ══════ 3. Auslachen und mit dem Finger zeigen ══════
const L1=.55,L2=2.0,L3=2.95,L4=3.95;
J.melde('spott',{titel:'Auslachen und zeigen',boden:true,dauer:4.6,miene:v=>v<.35?'happy':'laugh',finger:v=>v>L1-.1&&v<L2+.05||v>L3+.05&&v<L4+.05?'zeig':null,
 haltung(z){const v=z.v,la=auf(v,.4,.25)*(1-auf(v,L4+.1,.4)),ha=Math.abs(Math.sin(PI*5.1*v)),zu=auf(v,L3-.05,.28)*(1-auf(v,L4-.05,.3)),rueck=auf(v,L2-.02,.25)*(1-auf(v,L3-.12,.25)),stich=zu*Math.max(0,Math.sin((v-L3-.1)*2*PI*3.1));
  const P={t:1.5+la*(2*ha)+rueck*2+zu*5,l:weg(v,[[0,2],[.4,5],[L2,5],[L2+.25,-6],[L3-.1,-6],[L3+.22,11],[L4,11],[L4+.35,1]])+la*1.3*(ha-.5),n:weg(v,[[0,0],[.4,.04],[L2,.04],[L2+.25,-.09],[L3-.1,-.09],[L3+.22,.1],[L4,.1],[L4+.35,0]]),x:-2*zu+3*rueck,k:[weg(v,[[0,0],[.35,.3],[L2,.22],[L2+.25,-.42],[L3-.1,-.42],[L3+.22,.3],[L4,.26],[L4+.35,.02]])+la*.07*(ha-.5),0,la*1.4*ha],s:0,r:[11+4*zu,0,0],f:[-9-3*zu,0,.05+.3*zu]};
  // zeigende Hand: zum Gesicht am Boden, dann an den Bauch, dann drei Stiche in die Luft, dann die Träne aus dem Auge
  const zeig=weg(v,[[0,[14,-38]],[L1-.2,[14,-56]],[L1,[P.l+25,-39]],[L2,[P.l+25,-39]],[L2+.25,[8,-39]],[L3-.05,[8,-39]],[L3+.2,[P.l+20,-33]],[L4,[P.l+20,-33]],[L4+.22,[P.l+9,-61]],[L4+.42,[P.l+11,-60]],[4.6,[13,-36]]]);zeig[0]+=stich*5;zeig[1]+=stich*2.6+(v<L2?la*1.2*ha:0);
  const bauch=[5+P.l*.3,-38+la*ha],rest=z.J.waffe&&z.J.frei?ruhend(z):z.J.schild?[7,-41]:zu>.01?m2(bauch,[14,-24],zu):bauch;
  rollen(z,zeig,rest,P);if(z.J.hand==='nah'&&!z.J.schild&&(!z.J.waffe||z.J.frei))P.vorn=true;
  if(z.J.waffe&&!z.J.frei)P.w=weg(v,[[0,-.9],[L1,.16],[L2,.16],[L2+.25,z.J.lang?-1.3:-.8],[L3,z.J.lang?-1.3:-.8],[L3+.2,.12],[L4,.12],[L4+.25,-1.35],[4.6,-1.2]]);else if(z.J.waffe)P.w=ruhW(z);if(z.J.schild&&!z.J.frei&&v>L4)P.m=weg(v,[[L4,[P.l+20,-33]],[L4+.4,[16,-44]],[5,[16,-44]]]);return P}});

// ══════ 4. Drohen: Daumen über den Hals, dann die Faust ══════
// Hand am eigenen Hals: der Ellbogen zeigt nach unten statt vors Gesicht
const beuge=(P,z)=>{const nah=z.J.hand==='nah'||P.m===P.hals,h=nah?P.m:P.o,s=(nah?9:-9)+P.l;P.e={};P.e[nah?'r':'l']=kl((h[0]-s)/5,-1,1);delete P.hals;return P};
const D0=.42,D1=.75,D2=1.05,D3=1.75,D4=2.15,D5=3.55;
J.melde('droh',{titel:'Daumen über den Hals und Faust',boden:true,dauer:4.4,miene:v=>v<D4?'angry':v<D5?'shout':'angry',finger:v=>v>D1-.15&&v<D3+.25?'daumen':null,staub:[[D0,.8]],
 haltung(z){const v=z.v,stampf=v<D0?Math.sin(PI*kl(v/D0,0,1)):0,sch=auf(v,D4,.2)*(1-auf(v,D5,.25)),wut=Math.sin((v-D4)*2*PI*3.3)*sch,beb=Math.sin(v*41)*.35*(auf(v,D3,.2)*(1-auf(v,D5,.3)));
  const P={t:v<D0?-1.2*stampf:2+J.feder(62,v-D0)+2.5*auf(v,D3,.3)*(1-auf(v,D5,.35))+Math.max(0,wut)*1.4,l:weg(v,[[0,1],[D0,4],[D1,0],[D3,-1],[D4,10],[D5,10],[4.1,-3],[4.4,-2]])+wut*1.2,n:weg(v,[[0,0],[D0,.03],[D1,-.03],[D3,-.03],[D4,.1],[D5,.1],[4.1,-.03],[4.4,-.02]]),x:2*sch,k:[weg(v,[[0,.05],[D0,.12],[D1,-.13],[D3,-.16],[D4,.3],[D5,.27],[4.1,-.12],[4.4,-.08]]),beb,.6*sch],s:0,r:[v<D0?mix(8,14,sanft(v/D0)):14,-9*stampf,-.3*stampf],f:[-9,0,.04+.25*sch]};
  // Daumen: von der fernen Halsseite langsam herüber, am Ende ein Ruck zur Seite. Dann die Faust unter seine Nase
  const hals=[[D1-.05,[P.l-1,-51.5]],[D2,[P.l-4,-51.5]],[D3-.12,[P.l+10,-51.5]],[D3+.02,[P.l+22,-51]]],faust=[[D4-.1,[17,-42]],[D4+.12,[P.l+20,-54]],[D5,[P.l+20,-54]],[4.0,[15,-38]],[4.4,[14,-35]]];
  if(z.J.waffe&&z.J.hand==='fern'&&z.arm.r){/* Kein Schild: der Daumen gehört der vorderen Hand, die Waffe liegt dabei quer am Hals nach hinten, ein Bogen hängt nach unten. Danach geht sie zurück und die leere Faust kommt vor */
   P.m=weg(v,[[0,[14,-34]],...hals,[D4-.05,[2,-33]],[D4+.2,ruhend(z)],[4.1,ruhend(z)],[4.4,[12,-33]]]);const w0=ruhW(z);P.hals=P.m;P.w=!z.J.bogen?weg(v,[[0,w0],[D1,-3.0],[D3,-2.95],[D4+.1,w0]]):weg(v,[[0,w0],[D1,1.62],[D3-.1,1.5],[D3+.05,1],[D4+.1,w0]]);P.o=weg(v,[[0,[-13,-35]],[D3+.1,[-14,-38]],...faust]);P.o[0]+=wut*4.4;P.o[1]-=wut*3.4;if(v>D4-.25&&v<4.25){P.vorn=true;P.s=6*sch}return v<D3+.1?beuge(P,z):(delete P.hals,P)}
  const zeig=weg(v,[[0,[14,-37]],...hals,...faust]);zeig[0]+=wut*4.4;zeig[1]-=wut*3.4;
  const rest=z.J.waffe&&z.J.frei?ruhend(z):z.J.schild?[7,-42]:weg(v,[[0,[-13,-36]],[D4,[-15,-39]],[4.4,[-13,-34]]]);rollen(z,zeig,rest,P);
  if(z.J.waffe&&!z.J.frei)P.w=weg(v,[[0,-1.2],[D1,-3.0],[D3,-2.95],[D4,-1.3],[D5,-1.2],[4.4,z.J.lang?-1.4:-1]])+wut*.22;else if(z.J.waffe)P.w=ruhW(z);return v<D3+.1?beuge(P,z):P}});

// ══════ 5. Auf die Knie fallen und in den Himmel brüllen ══════
const TIEF=14.6,KN=.62,KA=KN+Math.sqrt(2*TIEF/J.G),KB=KA+.3,N54=!!J.fs54,KC=N54?2.7:3.35,KH=3.3/* FS54: von hier an drückt er sich hoch */,KT=1.57,KE=N54?KH+KT+.13:4.75,knie=t=>[[-9,0,1.15],[-15,0,1.2]].map(q=>q.slice());
const unten=(z,v)=>{const at=Math.sin(v*2*PI*.85),q=z.J.lang||z.J.bogen?{h:[17,-37],w:-1.45}:{h:[16,-29],w:-.5},P={t:TIEF+.5+.6*at,l:7-.9*at,n:.03,x:0,k:[.3+.03*at,1.5,2.5-.5*at],s:0,r:knie()[0],f:knie()[1],m:q.h,o:z.J.schild?[8,-33]:[3,-28],w:q.w};if(!z.J.schild)P.vorn=true;return P};
// FS54: vom Knie hoch, t = Sekunden seit Beginn. Kopf sinkt, der vordere Fuß wird vorgesetzt, die freie Hand drückt aufs Knie, das Gewicht wandert darüber, erst zäh, dann schneller, oben schwankt er kurz nach und atmet aus
const hochK=K.kurve&&[[0,{t:TIEF+.5,l:7,n:.03,x:0,k:[.3,1.5,2.5],r:[-9,0,1.15],f:[-15,0,1.2]}],[.17,{t:TIEF-.2,l:9,n:.03,x:-2,k:[.36,1.8,2.8],r:[4,-4.6,.15],f:[-15,0,1.2]}],[.36,{t:TIEF-.4,l:12,n:.06,x:0,k:[.4,2,3],r:[15,0,0],f:[-15,0,1.18]}],[.6,{t:TIEF+.3,l:16,n:.1,x:4,k:[.36,2,3],r:[15,0,0],f:[-15,0,1.1]}],[.9,{t:11.6,l:16,n:.1,x:6,k:[.3,1.6,2.4],r:[15,0,0],f:[-14.5,0,.85]}],[1.18,{t:5.6,l:9,n:.05,x:5,k:[.16,1,1.4],r:[15,0,0],f:[-9,-2.4,.45]}],[1.38,{t:1.7,l:0,n:-.02,x:2,k:[-.06,0,0],r:[14,0,0],f:[-4,0,.05]}],[KT,{t:1.4,l:1,n:0,x:0,k:[0,0,0],r:[14,0,0],f:[-4,0,.03]}]].map(q=>[q[0]*1000,q[1]]);
const hoch=(z,t)=>{const p=K.kurve(hochK,t*1000),P={};for(const k in p)P[k]=Array.isArray(p[k])?p[k].slice():p[k];const q=J.stand(z),e=unten(z,KH),j=z.J,ho=auf(t,.8,.68),kn=auf(t,.2,.2)*(1-auf(t,.86,.26)),knie=[P.l*.25+13.5,-15.5-P.t*.93];
  // Füße am Ende dorthin, wo das ruhige Stehen sie haben will
  P.r=m3(P.r,q.r,auf(t,1.36,.2));P.f=m3(P.f,q.f,auf(t,1.36,.2));
  P.m=m2(e.m,q.m,ho);P.o=m2(e.o,q.o,ho);P.w=mix(e.w,q.w===undefined?0:q.w,ho);const frei=!j.waffe?'m':j.schild?null:j.links?'m':'o';if(frei)P[frei]=m2(P[frei],knie,kn);if(!j.schild&&t<1.08)P.vorn=true;return P},m3=(a,b,u)=>a.map((x,i)=>mix(x,b[i],u));
J.melde('knien',{titel:'Auf die Knie und brüllen',beine:true,dauer:KE,miene:v=>v<KN?'focused':v<KB?'happy':v<KC?'shout':'pain',staub:N54?[[KA,1.15],[KH+.36,.35]]:[[KA,1.15]],auf:N54?{ab:KN+.12,von:KH,T:KT,haltung:hoch}:null,
 haltung(z){const v=z.v,W=z.J.waffe;if(N54&&v>=KH)return hoch(z,v-KH);if(v>=KC+.45)return unten(z,v);
  const f=v<KN?0:v<KA?J.G*(v-KN)*(v-KN)/2:TIEF+Math.max(-2.2,J.feder(46,v-KA)*.6),P={t:v<KN?1+2.2*Math.sin(PI*kl(v/KN,0,1))*sanft(v/KN):f,n:0,x:0,s:0},r0=[8,0,0],f0=[-8,0,.03],[r1,f1]=knie(),u=kl((v-KN)/(KA-KN),0,1);
  P.r=r0.map((x,i)=>mix(x,r1[i],sanft(u)));P.f=f0.map((x,i)=>mix(x,f1[i],sanft(u)));if(u>0&&u<1){P.r[1]=-2.4*Math.sin(PI*u);P.f[1]=-2.4*Math.sin(PI*u)}
  const stoss=v>KA?Math.exp(-7*(v-KA))*Math.sin(kl((v-KA)*9,0,PI)):0,br=auf(v,KB,.28)*(1-auf(v,KC,.35)),gr=auf(v,KB+.9,.5)*(1-auf(v,KC,.3)),zi=br*Math.sin(v*2*PI*11)*(.55+.5*gr),wo=br*Math.sin((v-KB)*2*PI*1.05);
  P.l=weg(v,[[0,2],[KN,-1],[KA,1],[KB,3],[KB+.3,-5],[KC,-7],[KC+.45,7]])+5*stoss+zi*.3;P.n=weg(v,[[0,0],[KN,-.03],[KA,0],[KB+.3,-.07],[KC,-.11],[KC+.45,.03]]);P.t+=-1.2*br*Math.max(0,wo);
  P.k=[weg(v,[[0,.05],[KN*.8,-.2],[KA,-.05],[KB,.12],[KB+.28,-.5],[KC,-.62],[KC+.45,.3]])+zi*.02,weg(v,[[KB,0],[KB+.3,-1.5],[KC,-1.5],[KC+.45,1.5]])+zi*.35,2.4*stoss+weg(v,[[KC,0],[KC+.45,2.5]])];
  const hk=[17+P.l+1.5*wo,-66-3*gr+zi*.7],ho=[-19+P.l-1.5*wo,-65-3*gr-zi*.7],e=unten(z,v);P.m=weg(v,[[0,[15,-36]],[KN,[17,-33]],[KA,[19,-42]],[KB,[14,-37]],[KB+.24,hk],[KC,hk],[KC+.42,e.m]]);P.o=weg(v,[[0,z.J.schild?[6,-41]:[-13,-35]],[KN,z.J.schild?[5,-39]:[-16,-32]],[KA,[-19,-43]],[KB,z.J.schild?[4,-40]:[-14,-37]],[KB+.24,ho],[KC,ho],[KC+.42,e.o]]);if(v>KC+.3&&!z.J.schild)P.vorn=true;
  const w0=haengt(z).w;P.w=W?weg(v,[[0,w0],[KN,w0*.8],[KA,z.J.lang?-1.35:-.4],[KB,z.J.lang?-1.35:-.5],[KB+.24,-1.25],[KC,-1.2],[KC+.42,e.w]])+zi*.03:0;return P},
 ruhe:N54?null:z=>unten(z,z.v)});
})();
