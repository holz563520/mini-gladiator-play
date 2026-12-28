// WAS DIE DATEI TUT: JB3 (JUBEL_FAHRPLAN.md): neun Tänze für den Sieger, in Arena und Boxring: huefte (Hüftschwung), stampf (Stampftanz), kasa (Kasatschok), ente (Ententanz), gleit (rückwärts über den Sand gleiten), partnerin (Tanz mit der Waffe, ohne Waffe mit einer Unsichtbaren), schulter (Schulterwackeln), kreis (hüpfend um den Liegenden), esel (Ritt auf einem Esel, den es nicht gibt). seit JB7 eingeschaltet, aus mit ?jb3=0. ?jbstufe=1 zeigt jeden als Tölpel. Grundlage: kern.js daneben.
// Jeder Tanz ist eine Funktion pose(b, z) vom Takt b (0 bis takte), dazu eine Schlusspose schluss(e, z), e = Sekunden seit dem letzten Takt. tanz() baut daraus Anfang, Hauptteil und Ende.
// Könnerstufe: 1 bis 3 verlieren den Takt (gang() verbiegt die Zeit, Arme und Füße laufen auseinander, in der Mitte stolpern sie, das Gesicht dazu), ab 8 tanzt der Rumpf knapper.
// Wer sich beim Tanzen fortbewegt (gleit, kreis), hat ort(b, S, a) → Versatz in Feldpunkten. Er ist am Ende wieder, wo er angefangen hat.
(()=>{
const M=window.MG,N=M&&M.natur,J=N&&N.jubel;if(!J||J.tanz3)return;const K=N.kern,{sanft,G,feder}=J,PI=Math.PI,sin=Math.sin,cos=Math.cos;
const kl=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,u)=>a+(b-a)*u,m2=(p,q,u)=>p.map((x,i)=>mix(x,q[i],u)),auf=(v,a,d)=>sanft((v-a)/d);
const weg=(v,L)=>{if(v<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(v<L[i][0]){const u=sanft((v-L[i-1][0])/(L[i][0]-L[i-1][0])),a=L[i-1][1],b=L[i][1];return Array.isArray(a)?m2(a,b,u):mix(a,b,u)}return L[L.length-1][1]};
// Hüpfer im Takt: q 0 bis 1 über T Sekunden, davon F in der Luft, mit echter Schwerkraft; am Boden federt er genau mit dem Tempo, mit dem er kommt
const hops=(q,T,F)=>{const B=T-F,s=q*T,v0=G*F/2;if(s<B)return{t:v0*B/PI*sin(PI*s/B),luft:-1};const u=s-B;return{t:-(v0*u-G*u*u/2),luft:u/F}};
// Ein großer Sprung aus der Hocke tief: e Sekunden, h Höhe → {t, luft −1 oder 0 bis 1, seit Landung}
const satz=(e,tief,h)=>{const q=J.sprung(h),ab=tief/q.v*1.2;if(e<ab)return{t:tief*(1-Math.pow(kl(e/ab,0,1),1.2)),luft:-1,seit:-1};const u=e-ab;return u<q.T?{t:-J.flug(h,u),luft:u/q.T,seit:-1}:{t:feder(q.v,u-q.T),luft:-1,seit:u-q.T}},satzEnde=(tief,h)=>{const q=J.sprung(h);return tief/q.v*1.2+q.T};
// Hände: W Waffenhand mit Winkel a (lange Waffe al), leer = die andere ohne Schild, schild = Schildhand, f = beide bloßen Hände. br, bl = Beugung der Ellbogen (1 unten, −1 oben; „el“ gehört bogen.js)
function arme(z,P,o){const q=z.J;P.w=0;if(q.waffe){P.m=o.W.slice();P.w=q.lang?o.al??-1.42:o.a;P.o=(q.schild?o.schild||[7,-42]:o.leer).slice();if(o.vl&&!q.schild)P.vorn=true;if(o.ew)[P.br,P.bl]=o.ew;if(q.schild)P.bl=1;if(q.links){const h=P.m;P.m=P.o;P.o=h;const e=P.br;P.br=P.bl;P.bl=e;P.vorn=false}}
 else{P.m=o.f[0].slice();P.o=(q.schild?o.schild||[7,-42]:o.f[1]).slice();if(o.vf&&!q.schild)P.vorn=true;if(o.ef)[P.br,P.bl]=o.ef}return P}
const grund=()=>({t:2,l:2,n:0,x:0,k:[0,0,0],s:0,r:[9,0,0],f:[-9,0,.03],br:1,bl:1});
const mische=(A,B,u)=>{if(u<=0)return A;if(u>=1)return B;const P=K.mische(A,B,u);P.vorn=!!(A.vorn&&(B.vorn||u<.05)||B.vorn&&u>=.5)/* geht der Arm zurück, wartet ebenen.js selbst, bis der Ellbogen hinter der Schulter ist */;return P};
const SCH=z=>J.schulter(z);
// Abschnitte [[ab Takt, pose], …], über .5 Takte weich ineinander
const teile=(b,z,L)=>{let P=L[0][1](b,z);for(let i=1;i<L.length;i++){const u=sanft((b-L[i][0]+.25)/.5);if(u>0)P=mische(P,L[i][1](b,z),u)}return P};

// Soll der hintere Arm vor den Körper, geht er erst über den Kopf: ebenen.js holt ihn nur nach vorn, solange der Unterarm den Rumpf nicht berührt (sonst spränge er hindurch). u 0 bis 1
function ueber(P,z,u){if(z.J.schild||u<=0||u>=1||z.J.links&&z.J.waffe)return P;const e=sanft(Math.min(u,1-u)*3);P.s=mix(P.s,-5,e);P.o=m2(P.o,[P.l-8.5+P.s,-75.6],e);if(u>2/3)P.o[0]+=7*sin(PI*(u-2/3)*3);/* im Bogen nach vorn, damit der Ellbogen nie hinter der Schulter liegt */P.bl=mix(P.bl,1,e);P.k=[P.k[0]+.12*e,P.k[1]+4*e,P.k[2]];/* gestreckt neben dem Kopf, der weicht etwas aus */P.vorn=u>.45;return P}
// ══════ Der Takt ══════
const stufe=(S,a)=>S.stufe??(S.stufe=J.stufe||(N.koennen?N.koennen.von(a,null).eigen:6)),tapsig=l=>kl((4-l)/3,0,1);
let JETZT=null;/* für wen gerade Blick, Miene und Schatten gefragt werden */
// Verlorener Takt: erst schleicht er hinterher, dann stolpert er auf halbem Weg, danach hetzt er nach und kommt doch zu spät
function gang(q,b,u){if(!u||b<=0)return b;const bs=q.takte*.46;return b-u*(.3*sanft(b/bs)+.1*sin(b*2.3)*sanft(b)+.8*sanft((b-bs)/1.6)-.5*sanft((b-bs-1.7)/(q.takte-bs-1.7)))}
const stolper=(q,b,u)=>{const x=(b-q.takte*.46)/1.7;return u&&x>0&&x<1?u*sin(PI*x)*(1-.25*x):0};
const taktVon=(q,v,u)=>gang(q,(v-q.an)/q.bt,u);
function tanz(id,q){q.dauer=q.an+q.takte*q.bt+q.ende;const u=()=>JETZT?tapsig(stufe(JETZT.S,JETZT.a)):0;
 J.melde(id,{titel:q.titel,beine:true,boden:q.boden,dauer:q.dauer,tanz:q,staub:q.staub&&(S=>q.staub.map(([b,s])=>[q.an+b*q.bt,s])),
  blick:q.blick&&(v=>v<q.an?1:q.blick(taktVon(q,v,u()))),hoch:q.hoch&&(v=>v<q.an?0:Math.max(0,q.hoch(taktVon(q,v,u())))),
  miene(v){const b=(v-q.an)/q.bt,t=u();if(t){if(stolper(q,b,t)>.12)return'fear';if(b>q.takte*.46+1.5&&b<q.takte-.6)return'focused'}return v<q.an?'happy':q.miene?q.miene(b):b>q.takte?'laugh':'happy'},
  haltung(z){const S=J.von(z.a),l=stufe(S,z.a),t=tapsig(l),b0=(z.v-q.an)/q.bt,b=gang(q,b0,t),B=Math.max(0,b);z.S=S;let P=q.pose(Math.min(B,q.takte+.6),z);
   // Der Tölpel: die Füße sind schon woanders als die Arme
   if(t&&!q.ort&&b<q.takte){const F=q.pose(Math.max(0,B-.42*t*sanft(b0/3)),z);for(const k of['t','x','r','f'])P[k]=F[k]}
   if(l>=8){const D=.16+(l-8)*.04;for(const k of['l','n','x','s'])P[k]*=1-D;P.k=P.k.map(x=>x*(1-D))}
   const e=(b-q.takte)*q.bt;P=mische(P,q.schluss(Math.max(0,e),z),sanft((e+.1)/.24));
   const st=stolper(q,b0,t);if(st){const w=sin(b0*q.bt*2*PI*2.6);P.l+=9*st;P.n+=.07*st;P.x+=4*st;P.t+=1.5*st;P.k=[P.k[0]+.38*st,P.k[1]+1.5*st,P.k[2]+1.5*st];if(!q.ort)P.r=[P.r[0]+7*st,P.r[1]*(1-kl(st*1.6,0,1)),P.r[2]];P.m=[P.m[0]+4*st,P.m[1]-(6+7*w)*st];if(!z.J.schild&&!P.vorn)P.o=[P.o[0]-7*st,P.o[1]-(7-7*w)*st]}
   const an=auf(z.v,0,q.an);if(an<1){const A=J.stand(z);A.s=0;A.br=A.bl=1;if(A.w===undefined)A.w=0;const vo=P.vorn;P=mische(A,P,an);if(vo)P=ueber(P,z,kl(z.v/q.an,0,1))}
   P.e={r:P.br,l:P.bl};return P}})}
// Fortbewegung und Gesicht hängen am Kämpfer: kleine Hüllen um die Anschlüsse aus kern.js, sonst ändert sich dort nichts
{const v0=J.versatz;J.versatz=a=>{const p=v0(a);if(!p)return p;const S=J.von(a),q=S&&S.q.tanz;if(!q||!q.ort)return p;const v=J.seit(S);if(v<=q.an)return p;const b=kl(taktVon(q,v,tapsig(stufe(S,a))),0,q.takte),d=q.ort(b,S,a);return[p[0]+d[0],p[1]+d[1]]};
 for(const k of['wende','miene','schatten']){const f=J[k];J[k]=a=>{const S=J.von(a);JETZT=S&&S.q.tanz?{S,a}:null;try{return f(a)}finally{JETZT=null}}}}
// Freie Strecke am Boden: wie weit kann a aus seinem Tanzplatz in Richtung ri gehen, ohne an jemanden oder an den Rand zu stoßen?
const mitte=S=>[S.v0[0]+S.dx,S.v0[1]+S.dy];
function frei(a,S,ri,max){const b=M.s.battle,c=mitte(S),x=a.x+c[0],y=a.y+c[1],ring=b.actors[0].riemen,l=ring?895:50,r=ring?1185:(b.width||1040)-50;let d=ri>0?r-x:x-l;for(const g of b.actors){if(g===a||Math.abs(g.y-y)>20)continue;const w=g.down||g.g&&g.g.dead?88:34,q=(g.x-x)*ri;if(q>0)d=Math.min(d,q-w)}return kl(d,0,max)}

// ══════ 1. Hüftschwung ══════ erst kreist das Becken, immer tiefer und schneller, dann Stoß links, Stoß rechts mit der Hand am Hinterkopf
tanz('huefte',{titel:'Hüftschwung',an:.4,takte:8,bt:.46,ende:.8,miene:b=>b>3.9?'laugh':'happy',
 pose:(b,z)=>teile(b,z,[[0,(b,z)=>{const p=2*PI*(.5*b+.07*b*b),c=cos(p),s=sin(p),P=grund();Object.assign(P,{t:2.6+1.25*Math.min(b,4.4)+1.9*s,x:9*c,l:2-8.5*c,n:-.035*c,k:[.12*c,-1.6*c,1],r:[11,0,.18*Math.max(0,-c)],f:[-11,0,.05+.3*Math.max(0,c)]});
   const q=SCH(z);return arme(z,P,{W:q.h,a:q.w,al:q.w,leer:[-13,-32],schild:[6,-40],f:[[14,-32],[-13,-32]],ew:[-.8,-.2],ef:[-.2,-.2]})}],
  [4,(b,z)=>{const q=Math.tanh(3*sin(PI*b))/.995,zw=Math.abs(cos(PI*b)),P=grund();Object.assign(P,{t:3+3*zw,x:10*q,l:2-10*q,n:-.05*q,s:2*q,k:[.2*q,-1.5*q,1.4*zw],r:[10,q<0?4*q:0,.4*Math.max(0,-q)],f:[-10,q>0?-4*q:0,.5*Math.max(0,q)]});
   return arme(z,P,{W:[13-3*q,-72+2*zw],a:-1.5-.3*q,al:-1.5-.12*q,leer:[-13,-32],schild:[6+3*q,-42],f:[[14,-32],[-7,-69]],ew:[1,-.2],ef:[-.2,-1]})}]]),
 schluss(e,z){const P=grund();Object.assign(P,{t:3+feder(30,e),x:-9,l:9,n:.05,k:[-.2,-1,0],r:[15,0,.45],f:[-8,0,0]});return arme(z,P,{W:[16,-72],a:-1.2,al:-1.45,leer:[-14,-31],schild:[4,-42],f:[[17,-71],[-14,-31]],ew:[1,-.2],ef:[1,-.2]})}});

// ══════ 2. Stampftanz ══════ breit und tief, rechts, links, rechts-links-rechts, die Fäuste fallen mit
const ST=[[1,'r',.85],[2,'f',.85],[3,'r',.8],[3.5,'f',.48],[4,'r',.48],[5,'f',.85],[6,'r',.85],[7,'f',.8],[7.5,'r',.48],[8,'f',.48]];
tanz('stampf',{titel:'Stampftanz',an:.4,takte:8,bt:.43,ende:1,staub:ST.map(q=>[q[0],q[2]>.6?.75:.5]).concat([[8.55,1]]),miene:b=>b>8.4||b%4>2.6?'shout':'angry',
 pose(b,z){const P=grund();P.r=[14,0,0];P.f=[-14,0,.04];P.t=6;P.l=5;let h=0,nach=9;for(const[ts,k,d]of ST){const u=(b-ts+d)/d;if(u>0&&u<1){h=u<.58?sanft(u/.58):1-Math.pow((u-.58)/.42,2);const H=d>.6?1:.6;P[k]=k==='r'?[14-2*h,-20*H*h,-.25*h]:[-14+3*h,-18*H*h,.3*h];const s=k==='r'?-1:1;P.x+=5*s*h*H;P.l-=6*s*h*H;P.n+=.05*s*h*H;P.s-=4*s*h*H;P.t-=3.4*h*H}if(b>=ts)nach=Math.min(nach,(b-ts)*.43)}
  const D=nach<9?feder(46,nach):0,schlag=nach<9?Math.exp(-7*nach):0;P.t+=D;P.k=[.16*schlag-.05*h,0,1+2.4*schlag-1.2*h];const y=-53*h-37*(1-h)+D;
  return arme(z,P,{W:z.J.schild?[22-3*schlag,-46-5*h]:[17,y],a:z.J.schild?-1.2-.35*schlag:-1.15-.3*h,al:-1.45,leer:[-17,y+2],schild:[11-1.5*schlag,-43],f:[[18,y],[-17,y+1]]})},
 schluss(e,z){const u=sanft(e/.24),P=grund(),zi=sin(e*2*PI*11)*.5*u;Object.assign(P,{t:9+feder(50,e-.23),x:0,l:6+zi*.5,n:.02,k:[-.28+.02*zi,1,0],r:[17,e<.23?-9*sin(PI*e/.23):0,0],f:[-15,0,.05]});return arme(z,P,{W:[21,-57+zi],a:-1.1,al:-1.4,leer:[-23,-57+zi],schild:[-8,-45],f:[[23,-57+zi],[-23,-57-zi]],ew:[1,1],ef:[1,1]})}});

// ══════ 3. Kasatschok ══════ aus der Hocke die Beine nach vorn werfen, zum Schluss ein großer Sprung
const KT=12.6,KH=16,KF=satzEnde(KT,KH),KB=.37;
const hocke=(b,z)=>{const i=Math.floor(b),q=b-i,h=hops(q,KB,.15),re=i%2===0,ex=sanft((q-.02)/.34)*(1-sanft((q-.7)/.3)),luft=Math.min(0,h.t),P=grund(),wurf=[mix(3,27,ex),-1.4-6*ex+luft,-.5*ex],steh=[mix(3,-3,ex),luft,.32];Object.assign(P,{t:KT+h.t,x:-3-2*ex,l:-1-4*ex,n:-.05*ex,k:[.03+.06*ex,1,1.4*(1-ex)],r:re?wurf:steh,f:re?steh:wurf});
  return arme(z,P,{W:[15,-60-2*ex],a:-1.45+.12*(re?1:-1)*ex,al:-1.5,leer:[-14,-32],schild:[8,-43],f:[[1,-41],[9,-44]],vf:true,ew:[1,-.2],ef:[-.8,1]})};
tanz('kasa',{titel:'Kasatschok',an:.5,takte:8,bt:KB,ende:KF+.75,staub:[[0,.5],[2,.35],[4,.35],[6,.35],[8+KF/KB,1.1]],hoch:b=>b>8?-satz((b-8)*KB,KT,KH).t:-hops(b%1,KB,.15).t,miene:b=>b>8.4?'shout':b>8+KF/KB?'laugh':'happy',pose:(b,z)=>hocke(Math.min(b,7.999),z),
 schluss(e,z){const q=satz(e,KT,KH),l=q.luft>=0,u=l?sin(PI*q.luft):0,P=grund(),of=sanft((e-.06)/.2),lan=q.seit>=0;Object.assign(P,{t:q.t,l:2-3*u,k:[-.16*of,0,-.6*u],r:l?[9+13*u,q.t+1-3*u,-.4*u]:[lan?12:5,0,0],f:l?[-9-13*u,q.t+1-3*u,.6*u]:[lan?-12:-5,0,.04]});const y=lan?-66+feder(20,q.seit):mix(-44,-66,of);
  return arme(z,P,{W:[mix(15,20,of),mix(-60,-70,of)],a:-1.25,al:-1.42,leer:[-24*of-6*(1-of),y],schild:[mix(8,-16,of),mix(-43,-58,of)],f:[[mix(0,25,of),y],[mix(7,-25,of),y]],ew:[1,1],ef:[1,1]})}});

// ══════ 4. Ententanz ══════ Schnabel, Flügel, Bürzel, Klatschen
const watschel=b=>{const s=sin(PI*b),P=grund();Object.assign(P,{x:3.5*s,n:.05*s,l:3-2*s,t:3.4+1.2*Math.abs(cos(PI*b)),r:[8,s<0?6*s:0,-.2*Math.max(0,-s)],f:[-8,s>0?-6*s:0,.2*Math.max(0,s)],k:[-.07*s,2.5*Math.abs(cos(PI*b)),0]});return P};
tanz('ente',{titel:'Ententanz',an:.5,takte:8,bt:.45,ende:.85,miene:b=>b>8||b>6?'laugh':b<2&&b*2%1<.5?'shout':'happy',staub:[[8.3,.6]],
 pose:(b,z)=>ueber(teile(b,z,[[0,(b,z)=>{const P=watschel(b),q=.5+.5*sin(2*PI*(2*b-.25)),o=3.2*q;P.k[0]-=.06*q;P.l+=2;return arme(z,P,z.J.schild?{W:[15,-55],a:-.12-.42*q,al:-1.2,schild:[6,-41],leer:[0,0],f:[[22,-57-o],[7,-42]]}:{W:[-3,-39],a:SCH(z).w,al:SCH(z).w,leer:[20,-58-o*.8],vl:true,vf:true,f:[[22,-57-o],[21,-53+o*.7]],ew:[-.8,1]})}],
  [2,(b,z)=>{const P=watschel(b),q=sin(2*PI*2*b),h=mix(1,-q,sanft((b-2.3)/.2))/* erst wenn die Hand hinten ist */;P.t-=1.6*q;P.l+=1;return arme(z,P,{W:[14,-47-3*q],a:-1.3+.2*q,al:-1.42,leer:[-15,-46-3*q],schild:[9,-43-2*q],f:[[14,-46-3*q],[-14,-46-3*q]],ew:[1,h],ef:[-q,h]})}],
  [4,(b,z)=>{const u=kl((b-4)/2,0,1),s=sin(2*PI*2*b),P=grund();Object.assign(P,{t:4+6*sin(PI*Math.min(1,u*1.1)),x:-5+4.2*s,l:12-1.5*s,n:.06,k:[-.3,1,0],r:[8,0,.12*Math.max(0,s)],f:[-9,0,.12*Math.max(0,-s)]});return arme(z,P,{W:[19,-45],a:-1.25,al:-1.42,leer:[-18,-39+2*s],schild:[8,-41],f:[[-3,-33],[-19,-39+2*s]],ew:[1,-.4],ef:[-.2,-.4]})}],
  [6,(b,z)=>{const P=watschel(b),q=.5+.5*cos(2*PI*2*b)/* 1 = Hände zusammen */;P.k[0]+=.05;P.t+=1.2*q;return arme(z,P,z.J.schild?{W:[17-3*q,-47],a:-.95-.45*q,al:-1.3-.15*q,schild:[8+q,-43],leer:[0,0],f:[[19,-52],[8,-43]]}:{W:[14,-40],a:-1.3,al:-1.42,leer:[17-6*(1-q),-46-9*(1-q)],vl:true,vf:true,f:[[20,-52-7*(1-q)],[19,-50+7*(1-q)]]})}]]),z,(b-5.5)/1.1),
 schluss(e,z){const P=grund(),s=sin(2*PI*4*e)*Math.exp(-3*e);Object.assign(P,{t:6+feder(28,e),x:-6+4*s,l:11,n:.06,k:[-.34,2,0],r:[9,0,-.3],f:[-9,0,0]});return arme(z,P,{W:[20,-47],a:-1.2,al:-1.42,leer:[-22,-54],schild:[7,-42],f:[[23,-58],[-22,-55]],ew:[1,1],ef:[-.6,1]})}});

// ══════ 5. Rückwärts über den Sand gleiten ══════ er schaut nach vorn und fährt nach hinten: ein Fuß steht auf dem Ballen fest, der andere gleitet flach
const GD=17,gleitU=q=>{const u=kl(q,0,1);return .35*u+.65*sanft(u)},gleitB=b=>b<4?Math.floor(b)+gleitU(b%1):b<5?4:b<9?4-(Math.floor(b)-5)-gleitU(b%1):0;
tanz('gleit',{titel:'Rückwärts gleiten',an:.35,takte:9,bt:.43,ende:.75,staub:[0,1,2,3,5,6,7,8].map(b=>[b+.35,.32]),blick:b=>b>4.35&&b<9.15?-1:1,miene:b=>b>9?'laugh':b>4&&b<5?'happy':'focused',
 ort(b,S,a){if(S.gd==null){const gr=(a.g.height||180)/180*1.14*(a.renderScale||1);S.gd=frei(a,S,-S.blick,GD*4*gr)/4;S.gk=S.gd/gr}return[-S.blick*S.gd*gleitB(b),0]},
 pose(b,z){const steht=b>=4&&b<5||b>=9,i=steht?0:Math.floor(b),u=steht?0:gleitU(b%1),D=z.S.gk??GD,dreht=b<4.35||b>=9.15?0:1,h=D/2,P=grund();
  let vorn=[h-D*u,-.56,0],fest=[-h+D*u,0,.62*sin(PI*Math.min(1,.12+u))];if(steht){vorn=[8,0,0];fest=[-8,0,.05];if(b>=4&&b<5){const q=sin(PI*(b-4));P.t-=1.5*q}}
  const gerade=i%2===0;P.f=gerade||steht?fest:vorn;P.r=gerade||steht?vorn:fest;const w=sin(PI*b),ni=sin(PI*(b%1));Object.assign(P,{t:P.t+2.2+1.2*ni,l:6-1.5*ni,n:.045,x:0,s:2.5*w,k:[.05*w,3*ni-1,0]});void dreht;const q=SCH(z);
  return arme(z,P,{W:q.h,a:q.w+.05*w,al:q.w,leer:[-6+13*w,-33-1.5*Math.abs(w)],ew:[-.8,1],schild:[6,-41],f:[[9-11*w,-33-1.5*Math.abs(w)],[-6+13*w,-33-1.5*Math.abs(w)]]})},
 schluss(e,z){const P=grund();Object.assign(P,{t:2+feder(26,e-.1),l:-3,n:-.05,x:0,k:[.12,0,0],r:[13,0,-.4],f:[-7,0,0]});return arme(z,P,{W:[20,-58],a:-1.05,al:-1.42,leer:[-22,-40],schild:[2,-42],f:[[23,-52],[-22,-42]]})}});

// ══════ 6. Die Waffe als Partnerin ══════ im Dreiertakt wiegen, einmal um sich drehen, sie tief nach hinten legen, dann der Kuss. Ohne Waffe tanzt er mit einer, die nur er sieht
const dame=(z,P,h,w,wl)=>{const q=z.J,L=q.lang?wl:w,g=[h[0]+cos(L)*20,h[1]+sin(L)*20];return arme(z,P,{W:h,a:w,al:wl,leer:g,vl:true,vf:true,schild:[5,-41],f:[[h[0]+6,h[1]-3],[h[0]+2+cos(w)*22,h[1]+sin(w)*22]],ew:[1,1]})};
tanz('partnerin',{titel:'Die Waffe als Partnerin',an:.55,takte:9,bt:.42,ende:.65,blick:b=>b>3.1&&b<4.1?-1:1,miene:b=>b>4.6&&b<6.9?'focused':b>9?'laugh':'happy',
 pose:(b,z)=>teile(b,z,[[0,(b,z)=>{const p=2*PI*b/3,s=sin(p),i=Math.floor(b),q=b-i,h=-5*sin(PI*q),P=grund();Object.assign(P,{t:2+2.4*Math.pow(Math.max(0,cos(p)),2),x:8*s,n:.075*s,l:1-3.5*s,k:[.16*s-.05,-1.5*s,0],r:[9+2*s,i%3===0?h:0,.1],f:[-8+2*s,i%3===1?h:0,.12]});return dame(z,P,[15-1.5*s,-35],-1.5+.26*s,-1.5+.1*s)}],
  [4.7,(b,z)=>{const u=sanft((b-4.6)/.9),w=sin(PI*kl((b-5)/1.7,0,1)),P=grund();Object.assign(P,{t:3+5.5*u+1.4*w,x:5*u,l:3+8*u,n:.07*u,k:[.2*u,1.5*u,.5*u],r:[9+10*u,0,0],f:[-9-4*u,0,.05+.35*u]});return dame(z,P,[16+4*u,-36+1*u],-1.5+.95*u,-1.5+.5*u)}],
  [6.9,(b,z)=>{const s=sin(PI*(b-6.9)),P=grund();Object.assign(P,{t:2.4+.8*Math.abs(s),x:3*s,n:.035*s,l:2-1.5*s,k:[.06-.05*s,0,0],r:[9,0,.12*Math.max(0,-s)],f:[-9,0,.15*Math.max(0,s)]});return dame(z,P,[15,-37],-1.5+.08*s,-1.5+.05*s)}]]),
 schluss(e,z){const u=sanft(e/.25)*(1-sanft((e-.42)/.2)),P=grund();Object.assign(P,{t:2,l:2+3*u,n:.02*u,k:[.16*u-.03,2.5*u,.4*u],r:[10,0,0],f:[-9,0,.3*u]});return dame(z,P,[16.5,-40],-1.42,-1.47)}});

// ══════ 7. Schulterwackeln ══════ nur die Schultern, der Kopf bleibt stehen. Tief nach vorn, weit nach hinten
tanz('schulter',{titel:'Schulterwackeln',an:.4,takte:8,bt:.44,ende:.8,miene:b=>b>2&&b<4.4?'laugh':b>8?'laugh':'happy',
 pose(b,z){const g=sin(2*PI*1.5*b),st=.75+.25*sin(PI*b/4),L=weg(b,[[0,3],[1.8,13],[2.6,13],[4.4,-9],[5.4,-9],[7,10],[8,2]]),P=grund();Object.assign(P,{l:L+1.2*g,s:7*g*st,n:L*.007,x:-L*.4,t:3.4+Math.abs(L)*.32+.7*Math.abs(g),k:[-L*.012,-1.1*g,0],r:[12,0,L<0?-.03*-L:0],f:[-12,0,.05+(L>3?(L-3)*.025:0)]});
  const y=-46+2.6*g,y2=-46-2.6*g;return arme(z,P,{W:[24-1.5*g,y],a:-1.2-.1*g,al:-1.42,leer:[-26-1.5*g,y2],schild:[9+2*g,-43],f:[[26-1.5*g,y],[-26-1.5*g,y2]],ew:[.6,.6],ef:[.6,.6]})},
 schluss(e,z){const P=grund(),r=Math.exp(-4*e)*sin(2*PI*3.4*e);Object.assign(P,{t:3+feder(26,e),s:7*r,l:-4,n:-.05,x:3,k:[-.12,0,0],r:[12,0,0],f:[-11,0,.04]});return arme(z,P,{W:[22,-62],a:-1.15,al:-1.42,leer:[-15,-32],schild:[5,-42],f:[[22,-62],[-22,-62]],ew:[1,-.2],ef:[1,1]})}});

// ══════ 8. Im Kreis um den Liegenden ══════ Hopserlauf hinter ihm vorbei und vorn zurück
const KZ=9,KBT=.42,KL=.24,tri=u=>{const s=Math.asin(.985*sin(2*PI*(u-.25)))/Math.asin(.985);return(s+1)/2},hoehe=u=>{const q=sin(2*PI*u);return Math.sign(q)*Math.pow(Math.abs(q),1.3)};
function kreis(S,a){const b=M.s.battle,g=S.g,c=mitte(S),x=a.x+c[0],y=a.y+c[1],gr=S.gross,ri=S.blick;let x0=1e9,x1=-1e9;for(const k of['head','chest','belly','lf','rf','lsh','rsh']){let p=null;try{p=K.stelle(g,k)}catch(e){}if(p&&isFinite(p.x)&&Math.abs(p.x-g.x)<130){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x)}}if(x1<x0){x0=g.x-45;x1=g.x+45}
 const ring=b.actors[0].riemen,l=ring?890:46,r=ring?1190:(b.width||1040)-46,w=kl(ri>0?Math.min(x1+30*gr,r)-x:x-Math.max(x0-30*gr,l),0,240),hin=g.y-20-y,vor=g.y+18-y,da=d=>b.actors.some(q=>q!==a&&q!==g&&Math.abs(q.y-y-d)<16&&(q.x-x)*ri>-30&&(q.x-x)*ri<w+30);
 if(J.fs54){/* FS54: hin und zurück hinter ihm vorbei, in zwei Bahnen, so sieht man den Liegenden immer */const h1=g.y-42-y,h2=g.y-33-y;if(y+h1>=(ring?714:44)&&!da(h1)&&!da(h2))return S.kr={w,hin:h1,vor:h2};if(y+h2>=(ring?714:44)&&!da(h2))return S.kr={w,hin:h2,vor:h2}}
 const H=da(hin),V=da(vor);return S.kr=H&&V?{w:0,hin:0,vor:0}:{w,hin:H?vor:hin,vor:V?hin:vor}/* steht hinten oder vorn jemand, geht er auf der freien Seite hin und zurück */}
tanz('kreis',{titel:'Im Kreis um den Liegenden',boden:true,an:.3,takte:KZ,bt:KBT,ende:.9,blick:b=>b>KZ/2&&b<KZ-.12?-1:1,hoch:b=>b<KZ?-hops(b%1,KBT,KL).t:0,staub:Array.from({length:KZ},(_,i)=>[i+.05,.35]),miene:b=>b>KZ?'laugh':'happy',
 ort(b,S,a){const k=S.kr||kreis(S,a),u=b/KZ,g=1-KL/KBT,h=hoehe(b>=KZ?1:(Math.floor(b)+sanft((b%1-g)/(1-g)))/KZ);/* nach hinten und vorn nur in der Luft */return[S.blick*k.w*tri(u),h>=0?k.hin*h:-k.vor*h]},
 pose(b,z){const B=Math.min(b,KZ-1e-6),q=B%1,h=hops(q,KBT,KL),luft=Math.min(0,h.t),k=z.S.kr||{w:0},v=k.w/z.S.gross/(KZ/2*KBT)/* Punkte je s */,g=1-KL/KBT,a=kl(v*(KBT-KL)/2,0,9),i=Math.floor(B);
  const bein=off=>{const p=((B+off)%2+2)%2;if(p<g){const u=p/g;return[a-2*a*u,-.56,.25*u]}const u=(p-g)/(2-g),e=sanft(u);return[mix(-a,a,e)+5*sin(PI*u),luft-13*Math.pow(sin(PI*u),1.3),.75*(1-u)*sin(PI*Math.min(1,u*1.6))-.15*u]};
  const P=grund(),s=i%2?1:-1,w=sin(PI*q);Object.assign(P,{t:1.5+h.t,l:5,n:.05,x:0,s:3*s*w,k:[-.06,1,.8*(1-w)],r:bein(0),f:bein(1)});
  return arme(z,P,{W:[15,-70-3*w],a:-1.45+.22*s*w,al:-1.5,leer:[-15-5*w,-50-9*w],schild:[8,-43-2*w],f:[[17+3*w,-52-13*w*(s>0?1:.3)],[-15-5*w,-50-12*w*(s<0?1:.3)]]})},
 schluss(e,z){const u=sanft((e-.12)/.25),P=grund();Object.assign(P,{t:2+feder(40,e)+3*u,l:2+7*u,n:.05*u,k:[.12*u,1*u,0],r:[11,0,0],f:[-10,0,.05+.2*u]});return arme(z,P,{W:[15,-70],a:-1.35,al:-1.5,leer:[-20,-38],schild:[5,-42],f:[[mix(17,24,u),mix(-52,-36,u)],[mix(-15,-21,u),mix(-50,-38,u)]]})}});

// ══════ 9. Ritt auf dem Esel, den es nicht gibt ══════ Zügel in der Hand, ein Klaps, am Ende bockt das Vieh
const EB=.35,ET=8,EH=13,EE=satzEnde(ET,EH);
tanz('esel',{titel:'Ritt auf dem unsichtbaren Esel',an:.5,takte:9,bt:EB,ende:EE+.65,hoch:b=>b>9?-satz((b-9)*EB,ET,EH).t:-hops(b%1,EB,.15).t,staub:[0,1,2,3,4,5,6,7,8].map(b=>[b+.05,.3]).concat([[9+EE/EB,1]]),miene:b=>b>9&&b<9+EE/EB?'fear':b>9?'laugh':b>4.6&&b<7?'shout':'happy',
 pose(b,z){const B=Math.min(b,8.999),q=B%1,h=hops(q,EB,.15),luft=Math.min(0,h.t),w=sin(PI*q),i=Math.floor(B),kl2=sanft((B-4.5)/.4)*(1-sanft((B-7)/.4)),P=grund(),kr=2*PI*B*.8;Object.assign(P,{t:ET-.5+h.t,x:-2+2*w,l:5-5*w,n:.03-.05*w,k:[.1-.14*w,1.5-2*w,.6],r:[13+(i%2?1.5:0),luft,.12],f:[-11-(i%2?0:1.5),luft,.2]});
  const zu=[18-2*w,-41-2*w],klaps=[-15-4*w,-31-9*w],wirb=[9+5*cos(kr),-71+2.5*sin(kr)];
  P.vorn=false;const o=arme(z,P,{W:wirb,a:-1.5+.55*cos(kr),al:-1.5+.12*cos(kr),leer:zu,schild:[8,-43],f:[zu,[zu[0]-3,zu[1]+2]],vl:kl2<.05,vf:kl2<.05});if(kl2>0&&!z.J.schild){const k=z.J.links&&z.J.waffe?'m':'o';o[k]=m2(o[k],klaps,kl2)}return ueber(o,z,(B-6.5)/1)},
 schluss(e,z){const q=satz(e,ET,EH),l=q.luft>=0,u=l?sin(PI*q.luft):0,P=grund(),r=l?sin(q.luft*3*PI):0,la=q.seit>=0,wk=la?Math.exp(-2.6*q.seit)*sin(q.seit*13):0;Object.assign(P,{t:q.t+(la?1.5:0),l:l?-7*u:la?4+5*wk:3,n:l?-.1*u:.04*wk,x:la?-2*wk:0,k:[l?-.25*u:.1*wk,0,0],r:l?[12+9*u,q.t-5*u,-.4*u]:[la?10:13,0,0],f:l?[-11+5*u,q.t-9*u,.5*u]:[la?-10:-12,0,.04]});
  const y=-50-14*u+5*wk;return arme(z,P,{W:[17,-64-7*u],a:-1.3+.2*r,al:-1.5,leer:[-19-4*u,y+4*r],schild:[8,-44-6*u],f:[[20+4*u,y-4*r],[-19-4*u,y+4*r]]})}});
{let q=location.search;try{q+='&'+window.parent.location.search.slice(1)}catch(e){}const w=/[?&]jbstufe=(\d+)/.exec(q);if(w)J.stufe=kl(+w[1],1,10)/* zum Ansehen: jeder tanzt wie Stufe … */}
J.tanz3={gang,taktVon,NAMEN:['huefte','stampf','kasa','ente','gleit','partnerin','schulter','kreis','esel']};
})();
