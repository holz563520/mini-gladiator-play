// WAS DIE DATEI TUT: JB5 (JUBEL_FAHRPLAN.md): Angeben und Publikum, fünfzehn Posen zur Tribüne, in Arena und Boxring. Nur Bild, seit JB7 eingeschaltet, aus mit ?jb5=0. Grundlage: kern.js daneben.
// Laut: muskel (Muskeln zeigen) · kuss (Kuss zur Tribüne) · beuge (tiefe Verbeugung) · trommel (auf die Brust, mit Schild auf den Schild) · wurf (Waffe hochwerfen und fangen, ohne Waffe eine Münze; Stufe 1 bis 3 lässt sie fallen) · anfeuern (Publikum anfeuern) · runde (Ehrenrunde) · riemen (Klinge oder Lederriemen küssen) · seil (auf die Seile lehnen, nur im Boxring)
// Leise: schweiss (Schweiß abwischen) · unglaub (ungläubig auf die Hände schauen, Stufe 1 bis 3) · stuetz (erschöpft auf die Waffe gestützt) · nick (knappes Nicken, ab Stufe 8) · gruss (stummer Gruß mit der Klinge, ab Stufe 8) · wund (hält sich die Seite, für Verletzte, auch mit gebrochenem Bein)
//
// Eine Pose ist eine Liste von Stationen [Sekunde, {…}], dazwischen läuft K.kurve weich. Körper wie in kern.js (t l n x k s r f), Hände je nach Ausrüstung:
//   Der hintere Unterarm liegt immer hinter dem Gesicht (ebenen.js), darum macht alles am Kopf die vordere Hand, auch mit der Waffe darin.
//   F  [vordere, hintere] mit bloßen Händen · W  [Hand, Winkel, Winkel langer Waffen] und L (leere Hand) ohne Schild · S  wie W und Z (Schildhand) mit Schild. Fehlt etwas, ruht es. W und S dürfen fehlen: dann ruht die Waffe auf der Schulter
// Felder in pose(): vor  [[von, bis]] Sekunden, in denen die hintere Hand vor dem Körper ist (sie geht dafür gestreckt über den Kopf, wie ueber() in tanzen.js) · e(v)  Beugung der Ellbogen {r, l} · hand(v, seite)  'offen' oder 'daumen' für jede leere Hand · fern  der hintere Arm macht die Geste · mehr(P, z, v, art)  Zittern, Atmen, Takt darüber
//   fuer {stufe:[von, bis]} oder {wund:true}: für wen sie gedacht ist, danach richtet sich auch die Zufallswahl · passt(a, b)  falsch = geht hier gar nicht (kern.js fragt beides, die Feinauswahl macht JB7)
(()=>{
const M=window.MG,N=M&&M.natur,J=N&&N.jubel;if(!J||J.angeben)return;{let q=location.search;try{q+='&'+window.parent.location.search.slice(1)}catch(e){}if(/[?&]jb5=0/.test(q))return}
const{sanft,G,schulter}=J,K=N.kern,PI=Math.PI,sin=Math.sin,cos=Math.cos,kl=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,u)=>a+(b-a)*u,m2=(p,q,u)=>p.map((x,i)=>mix(x,q[i],u)),auf=(v,a,d)=>sanft((v-a)/d),zwischen=(v,a,b,d=.2)=>auf(v,a,d)*(1-auf(v,b-d,d)),welle=(v,f)=>sin(2*PI*f*v);
const stufeVon=a=>{const S=J.von(a);if(S&&S.stufe5)return S.stufe5;const l=J.stufe||(N.koennen?N.koennen.von(a,null).eigen:6);if(S)S.stufe5=l;return l};
const ring=b=>!!b.actors[0].riemen,mass=a=>{const B=K.von(a);return B&&B.c?Math.abs(B.c.sx):(a.g.height||180)/180*1.14};
const heil=(a,L)=>L.every(k=>{const p=a.g.body[k];return!(p&&(p.missing||p.fracture))}),ARML=['ls','lua','lfa','lh'],ARMR=['rs','rua','rfa','rh'];

// ══════ Stationen → Haltung ══════
const KOERPER={t:1.5,l:1,n:0,x:0,k:[0,0,0],s:0,r:[9,0,0],f:[-9,0,.03]};
// art: F bloße Hände, W Waffe ohne Schild, S mit Schild
const artVon=z=>!z.arm.l&&z.arm.r?'S'/* nur der vordere Arm ist gesund: er macht alles allein */:!z.J.waffe?'F':z.J.schild?'S':'W';
function baue(L,art,z){const lang=z.J.lang,q=schulter(z);return L.map(([s,o])=>{const p={};for(const k in KOERPER)p[k]=o[k]!==undefined?o[k]:KOERPER[k];const w=h=>z.J.bogen&&h[3]!==undefined?h[3]:lang&&h[2]!==undefined?h[2]:h[1];
 if(art==='F'){const f=o.F||[[14,-36],[-13,-35]];p.m=f[0];p.o=f[1];p.w=0}
 else if(art==='W'){p.m=o.W?o.W[0]:[q.h[0]+p.l*.75,q.h[1]+p.t*.85];p.w=o.W?w(o.W):q.w;p.o=o.L||[-13+p.l*.4,-35+p.t*.5]}
 else{const h=o.S||o.W;p.m=h?h[0]:[15,-35];p.w=h?w(h):lang?-1.42:-1.2;p.o=o.Z||[7+p.l*.45,-42+p.t*.6]}return[s*1000,p]})}
const kopie=p=>{const o={};for(const k in p)o[k]=Array.isArray(p[k])?p[k].slice():p[k];return o};
// Soll der hintere Arm vor den Körper (oder zurück), geht er gestreckt neben dem Kopf vorbei: ebenen.js holt ihn nur nach vorn, solange der Unterarm den Rumpf nicht berührt
const WEG=.46;
function ueber(P,z,v,vor){let da=false;for(const[a,b]of vor){if(v>a+WEG*.45&&v<b-WEG*.45)da=true;for(const t of[a,b]){const u=(v-t+(t===a?0:WEG))/WEG;if(u>0&&u<1){const e=sanft(Math.min(u,1-u)*3);P.s=mix(P.s,-5,e);P.o=m2(P.o,[P.l-8.5+P.s,-75.6],e);const r=t===a?u:1-u;if(r>2/3)P.o[0]+=7*sin(PI*(r-2/3)*3);P.k=[P.k[0]+.12*e,P.k[1]+3.5*e,P.k[2]]}}}
 if(da)P.vorn=true;return P}
function pose(id,q){const C=new Map(),letzte=q.L[q.L.length-1][0];q.dauer=q.dauer||letzte;
 J.melde(id,Object.assign({miene:()=>'happy'},q,{jb5:true,haltung(z){const v=z.v,art=artVon(z),key=art+(z.J.lang?'l':'')+(z.J.bogen?'b':'')+(z.J.links?'<':'');let R=C.get(key);if(!R)C.set(key,R=baue(q.L,art,z));z.stufe=stufeVon(z.a);
  let P=kopie(K.kurve(R,v*1000));P.vorn=false;if(q.mehr)P=q.mehr(P,z,v,art)||P;
  if(art!=='S'&&q.vor)ueber(P,z,v,typeof q.vor==='function'?q.vor(art):q.vor);const e=q.e&&q.e(v,art);P.e=e?{r:e.r??1,l:art==='S'?1:e.l??1}:{r:1,l:1};
  // Links geführte Waffe oder nur noch ein gesunder Arm: die Hände tauschen, damit die Geste zu sehen bleibt
  if(z.J.waffe&&z.J.links||art==='F'&&!q.fern&&!z.arm.r&&z.arm.l){const h=P.m;P.m=P.o;P.o=h;P.e={r:-P.e.l,l:-P.e.r};P.vorn=art==='F'}
  if(!z.J.waffe)delete P.w;return P}}))}

// ══════ Finger an jeder leeren Hand ══════ offene Hand oder Daumen hoch, auf der Ebene der Hand. Auch die Münze (wurf) wird hier gemalt
const RAND='#22150c';
{const h0=J.hand;J.hand=function(a,side,R,e,h,haut,fern){const S=J.von(a);if(!S||!S.q.jb5)return h0.apply(this,arguments);const v=J.seit(S);if(v<0||v>S.q.dauer||!S.J)return;
 const nah=side==='r',leer=!S.J.waffe||(S.J.links?nah:!nah&&!S.J.schild);if(S.q.dazu)S.q.dazu(a,S,v,side,R,h);if(!leer)return;const f=S.q.hand&&S.q.hand(v,nah?'m':'o',S);if(!f)return;const dx=h.x-e.x,dy=h.y-e.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
 if(f==='offen'){const qx=-uy,qy=ux;for(const[b,c]of[[3.4,RAND],[2,haut]])for(let j=0;j<4;j++)for(let i=0;i<5;i++){const s=(j-1.5)*(1.5+i*.28);R(h.x+ux*(2.4+i)+qx*s-b/2,h.y+uy*(2.4+i)+qy*s-b/2,b,b,c)}}
 else if(f==='daumen'){R(h.x-2.6,h.y-8.4,4,6,RAND);R(h.x-1.7,h.y-7.6,2.2,5.4,haut)}}}

// ══════ 1. Muskeln zeigen ══════ beide Arme, dann die Brust pressen, zuletzt der Bizeps mit Kuss
pose('muskel',{titel:'Muskeln zeigen',miene:v=>v<.5?'happy':v<1.8?'focused':v<3?'angry':'laugh',vor:[[1.62,3.05]],staub:[[.62,.5]],
 e:v=>({l:v<1.7||v>2.9?-1:1}),
 L:[[0,{}],[.35,{t:4,l:4,n:.03,k:[.12,1,1],r:[11,0,0],f:[-11,0,.03],F:[[22,-34],[-22,-34]],W:[[21,-36],-.6,-1.3],L:[-22,-34],Z:[1,-40]}],
  [.7,{t:2.5,l:-2,n:-.03,k:[-.14,0,-1],r:[13,0,0],f:[-13,0,.03],F:[[19,-65],[-23,-65]],W:[[19,-64],-1.5],L:[-23,-65],Z:[-14,-60]}],[1.6,{t:2.5,l:-2,n:-.03,k:[-.16,0,-1],r:[13,0,0],f:[-13,0,.03],F:[[19,-65],[-23,-65]],W:[[19,-64],-1.5],L:[-23,-65],Z:[-14,-60]}],
  [2.1,{t:7,l:8,n:.05,k:[.2,1.5,1.5],s:3,r:[14,0,0],f:[-13,0,.12],F:[[14,-36],[11,-33]],W:[[20,-40],-1.15,-1.35],L:[12,-34],Z:[10,-40]}],[2.65,{t:7.5,l:8,n:.05,k:[.22,1.5,1.5],s:3,r:[14,0,0],f:[-13,0,.12],F:[[14,-36],[11,-33]],W:[[20,-40],-1.15,-1.35],L:[12,-34],Z:[10,-40]}],
  [3.15,{t:2,l:3,k:[0,0,0],r:[12,0,0],f:[-11,0,.03],F:[[20,-64],[-14,-33]],W:[[20,-62],-1.4],L:[-15,-32],Z:[4,-42]}],[3.55,{t:2,l:6,n:.02,k:[.2,5,1.5],r:[12,0,0],f:[-11,0,.06],F:[[19,-64],[-14,-33]],W:[[20,-61],-1.4],L:[-15,-32],Z:[4,-42]}],[3.9,{t:2,l:-1,k:[-.2,-1,-.5],r:[12,0,0],f:[-11,0,.03],F:[[20,-66],[-15,-33]],W:[[20,-64],-1.4],L:[-16,-32],Z:[4,-42]}],[4.35,{t:2,l:-1,k:[-.2,-1,-.5],r:[12,0,0],f:[-11,0,.03],F:[[20,-66],[-15,-33]],W:[[20,-64],-1.4],L:[-16,-32],Z:[4,-42]}],[4.8,{}]],
 mehr(P,z,v,art){const p=zwischen(v,.75,1.65,.12)*Math.abs(welle(v-.75,1.7)),zi=(zwischen(v,2.05,2.8,.15)+.35*zwischen(v,.8,1.6))*welle(v,12)*(z.stufe<=3?1.3:.45);P.m[1]+=2.4*p;P.m[0]-=1.5*p;if(art!=='S'){P.o[1]+=2.4*p;P.o[0]+=1.5*p}P.k[0]+=.16*zwischen(v,.8,1.65,.15)*welle(v-.8,1.15);P.m[0]+=zi*.8;P.k[1]+=zi*.5;P.l+=zi*.4;const q=zwischen(v,3.9,4.5,.12)*Math.abs(welle(v-3.9,1.8));P.m[1]+=2*q;return P}});

// ══════ 2. Kuss zur Tribüne ══════ einer nach vorn, einer zur anderen Seite, zum Schluss mit beiden Händen
pose('kuss',{titel:'Kuss zur Tribüne',blick:v=>v>1.45&&v<2.75?-1:1,hand:(v,s,S)=>v>.35&&v<4&&(s==='m'||v>2.7)?'offen':null,miene:v=>v%1.3<.75&&v<3.4?'happy':'laugh',
 L:[[0,{}],[.55,{t:2,l:3,k:[.05,1,0],F:[[13,-58],[-13,-33]],L:[-13,-33],S:[[13,-56],-1.5],W:[[13,-56],-1.5]}],[.8,{t:2,l:3,k:[.08,1,0],F:[[12,-59],[-13,-33]],L:[-13,-33],S:[[12,-57],-1.5],W:[[12,-57],-1.5]}],[1.12,{t:3,l:7,n:.04,k:[-.08,0,0],f:[-10,0,.25],F:[[31,-52],[-16,-36]],L:[-16,-36],s:0,S:[[29,-54],-1.05,-1.3],W:[[29,-54],-1.05,-1.3]}],[1.4,{t:2.5,l:6,n:.03,k:[-.1,0,0],f:[-10,0,.2],F:[[31,-49],[-16,-36]],L:[-16,-36],S:[[29,-52],-1,-1.3],W:[[29,-52],-1,-1.3]}],
  [1.9,{t:2,l:3,k:[.05,1,0],F:[[13,-58],[-13,-33]],L:[-13,-33],S:[[13,-56],-1.5],W:[[13,-56],-1.5]}],[2.1,{t:2,l:3,k:[.08,1,0],F:[[12,-59],[-13,-33]],L:[-13,-33],S:[[12,-57],-1.5],W:[[12,-57],-1.5]}],[2.42,{t:3,l:7,n:.04,k:[-.08,0,0],f:[-10,0,.25],F:[[31,-52],[-16,-36]],L:[-16,-36],S:[[29,-54],-1.05,-1.3],W:[[29,-54],-1.05,-1.3]}],[2.68,{t:2.5,l:6,n:.03,k:[-.1,0,0],f:[-10,0,.2],F:[[30,-49],[-16,-36]],L:[-16,-36],S:[[29,-52],-1,-1.3],W:[[29,-52],-1,-1.3]}],
  [3.15,{t:4.5,l:4,n:.02,k:[.12,1.5,1],F:[[13,-58],[-14,-33]],L:[-14,-33],S:[[13,-56],-1.5],W:[[13,-56],-1.5]}],[3.35,{t:5,l:4,n:.02,k:[.14,1.5,1],F:[[12,-59],[-14,-33]],L:[-14,-33],S:[[12,-57],-1.5],W:[[12,-57],-1.5]}],[3.68,{t:0,l:-3,n:-.03,k:[-.2,0,-1],r:[11,0,.2],f:[-10,0,.2],F:[[28,-62],[-28,-62]],L:[-28,-62],S:[[27,-62],-1.1,-1.35],W:[[27,-62],-1.1,-1.35],Z:[-14,-54]}],[4.05,{t:1,l:-3,n:-.03,k:[-.2,0,-1],r:[11,0,0],f:[-10,0,.03],F:[[30,-58],[-30,-58]],L:[-30,-58],S:[[28,-59],-1.05,-1.35],W:[[28,-59],-1.05,-1.35],Z:[-14,-52]}],[4.5,{}]]});

// ══════ 3. Tiefe Verbeugung ══════ weit ausholen, die Hand vor den Bauch, tief hinunter; dann noch einmal zur anderen Seite
const BT=[[0,0],[1.95,1]];
pose('beuge',{titel:'Tiefe Verbeugung',blick:v=>v>2.05&&v<4.15?-1:1,hand:(v,s,S)=>S.J.waffe?null:'offen',miene:v=>v>.6&&v<1.7||v>2.6&&v<3.7?'focused':'happy',
 L:[[0,{}],...BT.flatMap(([a,b])=>{const tief=b?1.12:1;return[[a+.45,{t:0,l:-4,n:-.03,k:[-.15,0,-.5],F:[[29,-59],[-15,-36]],W:[[27,-58],-.9,-1.25],L:[-16,-37],Z:[0,-42]}],[a+.88,{t:5,l:13*tief,n:.14*tief,x:-6,k:[.4,3,3],r:[14,0,-.12],f:[-11,0,.12],F:[[9,-33],[-31,-51]],W:[[8,-34],-2.75,-2.55],L:[-28,-52],Z:[-10,-48]}],[a+1.25,{t:6,l:16*tief,n:.2*tief,x:-8,k:[.52,4,4],r:[15,0,-.15],f:[-11,0,.15],F:[[10,-31],[-28,-58]],W:[[9,-32],-2.8,-2.6],L:[-24,-60],Z:[-9,-50]}],[a+1.5,{t:6,l:16*tief,n:.2*tief,x:-8,k:[.52,4,4],r:[15,0,-.15],f:[-11,0,.15],F:[[10,-31],[-28,-58]],W:[[9,-32],-2.8,-2.6],L:[-24,-60],Z:[-9,-50]}],[a+1.92,{t:1.5,l:0,n:0,k:[-.05,0,0],F:[[15,-37],[-15,-37]],W:[[16,-40],-1.3],L:[-15,-37]}]]}),[4.35,{}]]});

// ══════ 4. Brust trommeln ══════ zwei Wirbel mit Gebrüll dazwischen. Mit Schild dröhnt der Schild, der Anfänger verschluckt sich am Ende
const TR=[[.55,1.75,3],[2.65,3.75,4]];
pose('trommel',{titel:'Auf die Brust trommeln',vor:art=>art==='F'?[[.05,1.95],[2.35,4.1]]:[],miene:v=>v>1.8&&v<2.6?'shout':v>3.8?'shout':'angry',staub:[[.4,.7],[2.45,.7]],
 L:[[0,{}],[.4,{t:6,l:3,k:[-.1,0,0],r:[14,0,0],f:[-14,0,.03],F:[[17,-47],[1,-41]],W:[[14,-46],-1.5],L:[-21,-58],S:[[22,-50],-1.35],Z:[11,-43]}],[1.75,{t:6,l:0,n:-.02,k:[-.2,0,0],r:[14,0,0],f:[-14,0,.03],F:[[17,-47],[1,-41]],W:[[14,-46],-1.5],L:[-21,-58],S:[[22,-50],-1.35],Z:[11,-43]}],
  [2.0,{t:3,l:-6,n:-.07,k:[-.42,0,-1],r:[14,0,0],f:[-14,0,.03],F:[[29,-60],[-29,-60]],W:[[27,-60],-1.1,-1.35],L:[-29,-60],Z:[-14,-54]}],[2.4,{t:3,l:-6,n:-.07,k:[-.45,0,-1],r:[14,0,0],f:[-14,0,.03],F:[[29,-61],[-29,-61]],W:[[27,-61],-1.1,-1.35],L:[-29,-61],Z:[-14,-54]}],
  [2.7,{t:8,l:5,n:.02,k:[0,1,1],r:[15,0,0],f:[-15,0,.03],F:[[17,-46],[1,-40]],W:[[14,-45],-1.5],L:[-21,-58],S:[[23,-48],-1.35],Z:[12,-42]}],[3.7,{t:7,l:0,n:-.02,k:[-.25,0,0],r:[15,0,0],f:[-15,0,.03],F:[[17,-46],[1,-40]],W:[[14,-45],-1.5],L:[-21,-58],S:[[23,-48],-1.35],Z:[12,-42]}],[4.05,{t:2,l:-3,n:-.03,k:[-.3,0,0],r:[13,0,0],f:[-13,0,.03],F:[[23,-60],[-20,-40]],W:[[22,-62],-1.3],L:[-20,-40]}],[4.6,{}]],
 mehr(P,z,v,art){for(const[a,b,f]of TR){const k=zwischen(v,a,b,.12);if(!k)continue;const p=(v-a)*f*2*PI,m=.5+.5*cos(p),o=.5-.5*cos(p);if(art==='S'){P.m=m2(P.m,[P.m[0]+4,P.m[1]-7],k*m);P.o[0]+=1.6*k*(1-m);P.w-=.25*k*m}else if(art==='W'){P.m=m2([P.m[0]-4*k,P.m[1]],[P.m[0]+11,P.m[1]-7],k*m);P.o[1]-=9*k*m}else{P.m=m2([P.m[0]-6*k,P.m[1]],[P.m[0]+11,P.m[1]-7],k*m);P.o=m2(P.o,[P.o[0]+15,P.o[1]+3],k*o)}P.t+=1*k*Math.abs(cos(p));P.s+=2*k*cos(p);P.k[2]+=.8*k*(1-Math.abs(cos(p)))}
  if(z.stufe<=3){const h=zwischen(v,4,4.6,.12)*Math.abs(welle(v-4,2.6));P.l+=6*h;P.k[0]+=.45*h}const br=zwischen(v,1.95,2.5,.12)*welle(v,10);P.k[1]+=.5*br;P.m[1]+=.6*br;return P}});

// ══════ 5. Waffe hochwerfen und fangen ══════ echte Schwerkraft, sie dreht sich um ihre Mitte. Könner schauen beim zweiten Wurf nicht einmal hin, der Anfänger greift daneben und klaubt sie aus dem Sand
const W1=.85,HOCH=[34,50],flugT=h=>2*Math.sqrt(2*h/G),W1T=flugT(HOCH[0]),W2=W1+W1T+.78,W2T=flugT(HOCH[1]),HW=[17,-46],WT=1.5,WD=W2+W2T+1.05;
const DROP=Math.sqrt(2*(HOCH[0]+46-3)/G)+Math.sqrt(2*HOCH[0]/G),AF=W1+DROP,GR=3.35,GRIFF=[25,.8];
const wurfT=[[.45,3],[W1-.12,6],[W1,WT],[W1+W1T-.08,WT],[W1+W1T,WT],[W1+W1T+.12,5]];
const PW=(o={})=>Object.assign({t:WT,l:2,F:[HW,[-13,-35]],W:[HW,-1.5],L:[-13,-35]},o),tief={t:5,l:4,n:0,k:[.1,0,0],F:[[17,-38],[-13,-34]],W:[[17,-39],-1.5],L:[-14,-34]};
const fang=t=>[[t-.2,PW({k:[-.12,0,0]})],[t,PW({k:[-.05,0,0]})],[t+.12,tief]],ab=t=>[[t-.38,PW({})],[t-.14,tief],[t,PW({k:[-.18,0,0]})],[t+.14,PW({k:[-.35,0,-.5],F:[[18,-49],[-13,-35]],W:[[18,-49],-1.5]})]];
const LK=[[0,{}],...ab(W1),...fang(W1+W1T),...ab(W2),[W2+W2T*.5,PW({l:-1,k:[0,0,0],F:[[16,-46],[-14,-32]],W:[[16,-46],-1.5],L:[-14,-32]})],...fang(W2+W2T),[W2+W2T+.42,{t:1,l:-2,k:[-.12,0,0],r:[12,0,0],F:[[17,-70],[-15,-32]],W:[[16,-70],-1.45],L:[-15,-32]}],[WD-.22,{t:1,l:-2,k:[-.12,0,0],r:[12,0,0],F:[[17,-70],[-15,-32]],W:[[16,-70],-1.45],L:[-15,-32]}],[WD,{}]];
const LA=[[0,{}],...ab(W1),[W1+W1T-.12,PW({k:[-.3,0,0],F:[[20,-55],[-14,-45]],W:[[20,-55],-1.5],L:[-14,-45]})],[W1+W1T+.06,{t:4,l:7,k:[.2,1,1],F:[[22,-44],[-17,-48]],W:[[22,-44],-1.5],L:[-17,-48]}],[AF+.12,{t:3,l:-6,n:-.05,k:[-.1,-1,0],s:-3,r:[7,-8,-.3],f:[-12,0,.05],F:[[19,-58],[-21,-60]],W:[[19,-58],-3.14],L:[-21,-60]}],[AF+.45,{t:2,l:4,k:[.4,1,1],F:[[19,-40],[-15,-40]],W:[[19,-40],-3.14],L:[-15,-40]}],[2.45,{t:1.5,l:0,k:[-.1,-3,0],F:[[18,-36],[-15,-36]],W:[[18,-36],-3.14],L:[-15,-36]}],[2.8,{t:1.5,l:0,k:[.05,3,0],F:[[16,-34],[-14,-35]],W:[[16,-34],-3.14],L:[-14,-35]}],
 [GR-.06,{t:15,l:16,n:.32,x:-5,k:[.35,2,2],r:[13,0,0],f:[-13,0,.35],F:[[24,-23],[-10,-30]],W:[[24,-23],-3.46,-3.46,-5.28/* Bogen */],L:[-10,-30]}],[GR+.1,{t:15,l:16,n:.32,x:-5,k:[.3,2,2],r:[13,0,0],f:[-13,0,.35],F:[[24,-23],[-10,-30]],W:[[24,-23],-3.46,-3.46,-5.28/* Bogen */],L:[-10,-30]}],[3.95,{t:2,l:-1,k:[-.05,0,0],F:[[17,-56],[-17,-55]],W:[[17,-56],-1.3],L:[-20,-54]}],[4.4,{t:2,l:0,k:[.12,0,0],F:[[18,-58],[-19,-55]],W:[[18,-57],-1.3],L:[-21,-54]}],[4.7,{}]];
// Lage des Griffs in der Luft: Punkte ab den Füßen, Boden 0. T Länge der Waffe
function luft(v,T,koennen){const L=T/2,flug=(t0,h,n)=>{const u=v-t0,TT=flugT(h),w=-1.5-2*PI*n*u/TT,cy=HW[1]+WT-L*sin(1.5)-(Math.sqrt(2*G*h)*u-G*u*u/2),cx=HW[0]+L*cos(1.5);return{x:cx-L*cos(w),y:cy-L*sin(w),w}};
 if(v>W1&&v<W1+W1T)return flug(W1,HOCH[0],1);if(koennen)return v>W2&&v<W2+W2T?flug(W2,HOCH[1],2):null;
 if(v<W1+W1T||v>GR)return null;const q=v-AF;if(q>=0)return{x:GRIFF[0],y:GRIFF[1]-(q<.2?4*sin(PI*q/.2):0),w:-3*PI+(q<.2?.05*sin(PI*q/.1):0)};
 const D=AF-W1-W1T,p=(v-W1-W1T)/D,y1=HW[1]+WT-L*sin(1.5),v0=Math.sqrt(2*G*HOCH[0])*D,w=mix(-1.5-2*PI,-3*PI,p);return{x:mix(HW[0]+L*cos(1.5),GRIFF[0]-L,p)-L*cos(w),y:y1+v0*p+(GRIFF[1]-y1-v0)*p*p-L*sin(w),w}}
// Ein Bogen steht aufrecht, wo eine Klinge nach oben zeigt, und liegt quer im Sand
const bogenW=(w,v,k)=>k||v<W1+W1T?w+1.5:mix(-2*PI,-2.5*PI,kl((v-W1-W1T)/(AF-W1-W1T),0,1));
pose('wurf',{titel:'Waffe hochwerfen und fangen',L:LK,dauer:WD,staub:S=>S.stufe5<=3?[[AF,.9]]:[],hand:(v,s,S)=>S.J.waffe||s!=='m'?null:S.stufe5>3?(v>W1&&v<W1+W1T-.05||v>W2&&v<W2+W2T-.05?'offen':null):v>W1&&v<AF+.5?'offen':null,
 miene:()=>'happy',mieneS:(v,S)=>S.stufe5<=3?v<W1+W1T-.1?'happy':v<AF+.7?'fear':v<GR+.2?'pain':'happy':v<W1+W1T+.3?'focused':v>W2+W2T+.2?'laugh':S.stufe5>=8?'tired':'happy',
 // Münze ohne Waffe: liegt in der Hand, fliegt, wird zuletzt geprüft
 dazu(a,S,v,side,R,h){if(S.J.waffe||side!==(S.J.hand==='fern'?'l':'r')||v<.25)return;const B=K.von(a),k=S.stufe5>3,p=luft(v,0,k);let x=h.x+3,y=h.y-4,b=4.6;if(p&&B){const q=B.vonBoden(p.x,p.y);x=q[0];y=q[1]-(k?4:2);b=Math.abs(cos((v-W1)*17))*4.8+.8}R(x-b/2-1,y-3.4,b+2,6.8,RAND);R(x-b/2,y-2.6,b,5.2,'#e2b33c');R(x-b/2,y-2.6,b,1.6,'#fff0b0')}});
{const q=J.arten.get('wurf'),koennen=q.haltung,merk={};pose('wurf-a',{titel:'',L:LA,dauer:WD});merk.a=J.arten.get('wurf-a').haltung;J.arten.delete('wurf-a');q.haltung=z=>{const l=stufeVon(z.a),k=l>3,P=(k?koennen:merk.a)(z),v=z.v,T=z.J.waffe&&!z.J.bogen?z.J.T:0,p=luft(v,T,k);
  if(!k&&v>=GR-.35&&v<GR+.12){/* die Hand geht genau an den Griff */const u=sanft((v-GR+.35)/.3);P.greif=[GRIFF[0],GRIFF[1],u]}
  // Könner: beim zweiten Wurf schaut er zu den Leuten
  if(k&&l>=6){const u=zwischen(v,W2+.1,W2+W2T+.1,.15);P.k=[mix(P.k[0],.06,u),mix(P.k[1],-1,u),mix(P.k[2],0,u)]}
  if(p&&z.J.waffe)P.wo={x:p.x,y:p.y,w:z.J.bogen?bogenW(p.w,v,k):p.w};return P}}

// ══════ 6. Publikum anfeuern ══════ Hände von unten nach oben, immer höher, dann die Hand ans Ohr, dann beide Fäuste
const AN=[.75,1.3,1.85];
pose('anfeuern',{titel:'Publikum anfeuern',blick:v=>v>2.15&&v<3.45?-1:1,hand:v=>v>.2&&v<3.4?'offen':null,miene:v=>v<2.2?'shout':v<3.4?'focused':'shout',staub:[[3.98,.5],[4.4,.5]],
 L:[[0,{}],[.45,{t:4,l:4,k:[.05,1,0],F:[[23,-37],[-23,-37]],W:[[21,-40],-1.1,-1.35],L:[-23,-37],Z:[3,-40]}],...AN.flatMap((a,i)=>[[a,{t:1-i*.6,l:-1-i,n:-.01*i,k:[-.1-.06*i,0,-.5],F:[[22,-59-5*i],[-22,-59-5*i]],W:[[19,-58-5*i],-1.3-.06*i],L:[-22,-59-5*i],Z:[-4-3*i,-48-4*i]}],...(i<2?[[a+.27,{t:4.5,l:3,k:[.02,1,.5],F:[[24,-41-3*i],[-24,-41-3*i]],W:[[22,-43-3*i],-1.1,-1.35],L:[-24,-41-3*i],Z:[2,-41]}]]:[])]),
  [2.45,{t:3,l:7,n:.05,k:[.12,1,0],r:[12,0,0],F:[[13,-65],[-16,-36]],W:[[14,-64],-2.1,-1.7],S:[[14,-64],-2.1,-1.7],L:[-16,-36]}],[3.2,{t:4,l:9,n:.07,k:[.18,1.5,.5],r:[13,0,0],F:[[14,-65],[-16,-36]],W:[[15,-64],-2.1,-1.7],S:[[15,-64],-2.1,-1.7],L:[-16,-36]}],
  [3.65,{t:4,l:2,k:[0,0,0],F:[[17,-57],[-17,-57]],W:[[17,-57],-1.4],L:[-17,-57],Z:[-3,-48]}],[4.5,{t:2,l:0,k:[-.15,0,0],F:[[17,-64],[-17,-64]],W:[[16,-64],-1.45],L:[-17,-64],Z:[-8,-55]}],[4.9,{}]],
 mehr(P,z,v,art){const p=zwischen(v,3.65,4.6,.1),u=p*(.5-.5*cos(2*PI*(v-3.65)/.42));P.m[1]-=8*u;if(art!=='S')P.o[1]-=8*u;P.t+=p*3-4.5*u;P.r[2]+=.3*u;P.f[2]+=.3*u;P.k[0]+=.05*zwischen(v,2.5,3.3)*welle(v,1.6);return P}});

// ══════ 7. Ehrenrunde ══════ einmal im Bogen herum, Faust oder Waffe oben, den Kopf bei den Leuten. Nie durch einen Liegenden, nie über den Rand
const RA=.3,RT=4.25,RE=RA+RT,RB=[128,108,88,70,55,42],RY=[];for(const p of[-24,-32,-16,-40,24,32,16,40,-8,8])for(const q of[24,32,16,40,-24,-32,-16,-40,-8,8])if(Math.abs(p-q)>=15)RY.push([p,q]);// so weit nach hinten und vorn auf Hin- und Rückweg
function runde(S,a){const b=M.s.battle,X=a.x+S.v0[0]+S.dx,Y=a.y+S.v0[1]+S.dy,r=ring(b),l=r?896:58,re=r?1184:(b.width||1040)-58,m=S.gross,D=[];for(const g of b.actors){if(g===a||!g.g)continue;const u=J.versatz(g)||[0,0];if(g.down||g.g.dead){let x0=1e9,x1=-1e9;for(const k of['head','chest','belly','lf','rf']){let p=null;try{p=K.stelle(g,k)}catch(e){}if(p&&isFinite(p.x)&&Math.abs(p.x-g.x)<130){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x)}}if(x1<x0){x0=g.x-45;x1=g.x+45}D.push([x0-8,x1+8,g.y,13])}else D.push([g.x+u[0]-34,g.x+u[0]+34,g.y+u[1],22])}
 // so nah er am Anfang schon steht, so nah darf er überall sein
 const eng=D.map(q=>Math.max(q[0]-X,X-q[1],0)<10&&Math.abs(q[2]-Y)<q[3]);
 /* FS54: zuerst nur Bögen, auf denen er nie dicht vor einem Liegenden vorbeiläuft und ihn verdeckt */for(const zu of J.fs54?[1,0]:[0])for(const A of RB)for(const[p,q]of RY)for(const d of[S.blick,-S.blick]){let ok=true;for(let i=1;i<40&&ok;i++){const f=2*PI*i/40,x=X+d*A*m*(1-cos(f)),y=Y+(i<20?p:q)*m*Math.abs(sin(f));if(x<l||x>re||r&&(y<712||y>868))ok=false;else for(let j=0;j<D.length;j++){const g=D[j];if(x>g[0]&&x<g[1]&&Math.abs(y-g[2])<g[3]&&!(eng[j]&&(i<4||i>36))||zu&&g[3]===13&&x>g[0]&&x<g[1]&&y>g[2]&&y<g[2]+70&&i>3&&i<37){ok=false;break}}}if(ok)return{A:A*m,B:p*m,C:q*m,d}}
 return{A:0,B:0,C:0,d:S.blick}}
// Gleichmäßiges Tempo auf dem Bogen: φ aus dem Weg, Tabelle einmal je Lauf. Sanft an und aus
function bogen(R){const n=80,L=[0];for(let i=1;i<=n;i++){const f=2*PI*(i-.5)/n;L.push(L[i-1]+Math.hypot(R.A*sin(f),(i<=n/2?R.B:R.C)*cos(f))*2*PI/n)}R.lang=L[n];R.L=L;return R}
const zeitweg=u=>{const r=.12;u=kl(u,0,1);const v=1/(1-r);return u<r?v*u*u/2/r:u>1-r?1-v*(1-u)*(1-u)/2/r:v*(u-r/2)};
function lage(R,v){if(!R.lang)return{x:0,y:0,s:0,v:0};const s=R.lang*zeitweg((v-RA)/RT);let i=1;while(i<80&&R.L[i]<s)i++;const f=2*PI*(i-1+(s-R.L[i-1])/Math.max(1e-6,R.L[i]-R.L[i-1]))/80;return{x:R.d*R.A*(1-cos(f)),y:(f<PI?R.B:R.C)*Math.abs(sin(f)),s}}
pose('runde',{titel:'Ehrenrunde',beine:true,dauer:RE+.45,laeuft:true,L:[[0,{}],[1,{}]],blick:v=>v>RA+RT*.5&&v<RE+.02?-1:1,miene:v=>v>RE?'laugh':v%1.6<.8?'shout':'happy',staub:Array.from({length:10},(_,i)=>[RA+.3+i*.4,.3])});
J.arten.get('runde').haltung=z=>{const S=J.von(z.a),R=S.runde5||{lang:0},v=z.v,m=S.gross,s=lage(R,v).s/m,tempo=(R.lang/m||0)/RT,Q=kl(tempo*.58,34,66),art=artVon(z),an=auf(v,.05,.3)*(1-auf(v,RE-.12,.3)),steht=!R.lang,p=(steht?(v-RA)*1.9:s/Q)+.18,St=.36,w=steht?1.5:St*Q/2,co=Math.abs(z.vor),fx=.55+.45*co,fy=.28*z.tief*(1-co*.5);
 const fuss=(q,x0)=>{q-=Math.floor(q);let x,y,k;if(q<St){x=w-2*w*q/St;y=0;k=q>St*.7?.5*(q/St-.7)/.3:0}else{const u=(q-St)/(1-St);x=-w+2*w*sanft(u)+5*sin(PI*u)*u;y=-14*sin(PI*Math.pow(u,.72));k=mix(.9,-.2,u)}x=mix(x0,x,an);const X=x/fx;return[X,y*an-X*fy,k*an]};
 const c=cos(2*PI*p),b=cos(4*PI*(p-St/2)),winkt=welle(v,1.9),P={t:mix(1.5,2.2+2.2*b,an),l:1+5*an,n:.08*an,x:2*an,k:[-.1*an,.5,0],s:2.5*c*an,r:fuss(p,9),f:fuss(p+.5,-9),vorn:false,e:{r:1,l:1}},q=J.stand(z),ruhM=z.J.waffe&&!z.J.links?q.m:[14,-36],hoch=[17,-71-2.5*b],arm=[-13-9*c,-39-4*Math.abs(c)];
 P.k[0]+=.08*an*winkt;const oben=art==='F'?[17+2*winkt,-70-2*b]:hoch,uW=z.J.waffe?(z.J.lang?-1.45:-1.35)+.14*winkt:0;let W=m2(ruhM,oben,an),L=art==='S'?m2([6,-41],[7+2*c,-42],an):m2([-13,-35],arm,an);P.m=W;P.o=L;if(z.J.waffe)P.w=mix(q.w??-1.2,uW,an);
 if(z.J.waffe&&z.J.links||art==='F'&&!z.arm.r&&z.arm.l){P.m=L;P.o=W}return P};

// ══════ 8. Schweiß abwischen ══════ Unterarm über die Stirn, abschütteln, dass es spritzt, tief schnaufen
const SW=[1.42,2.72];
pose('schweiss',{titel:'Schweiß abwischen',miene:v=>v<3.1?'tired':v<3.7?'tired':'happy',
 L:[[0,{}],[.5,{t:2.5,l:2,k:[.05,-1,0],F:[[2,-71],[-13,-34]],L:[-13,-34],S:[[7,-73],-2.3,-1.75],W:[[7,-73],-2.3,-1.75]}],[1.05,{t:2.5,l:1,k:[-.12,1,0],F:[[15,-69],[-13,-34]],L:[-13,-34],S:[[17,-68],-2.0,-1.6],W:[[17,-68],-2.0,-1.6]}],[1.25,{t:2,l:1,k:[-.05,0,0],F:[[21,-61],[-13,-34]],L:[-13,-34],S:[[20,-58],-1.7,-1.5],W:[[20,-58],-1.7,-1.5]}],[1.45,{t:4,l:5,n:.03,k:[.08,1,0],F:[[29,-35],[-13,-33]],L:[-13,-33],S:[[25,-38],-.9,-1.35],W:[[25,-38],-.9,-1.35]}],
  [1.9,{t:2.5,l:2,k:[.05,-1,0],F:[[2,-71],[-13,-34]],L:[-13,-34],S:[[7,-73],-2.3,-1.75],W:[[7,-73],-2.3,-1.75]}],[2.35,{t:2.5,l:1,k:[-.12,1,0],F:[[15,-69],[-13,-34]],L:[-13,-34],S:[[17,-68],-2.0,-1.6],W:[[17,-68],-2.0,-1.6]}],[2.55,{t:2,l:1,k:[-.05,0,0],F:[[21,-61],[-13,-34]],L:[-13,-34],S:[[20,-58],-1.7,-1.5],W:[[20,-58],-1.7,-1.5]}],[2.75,{t:4,l:5,n:.03,k:[.08,1,0],F:[[29,-35],[-13,-33]],L:[-13,-33],S:[[25,-38],-.9,-1.35],W:[[25,-38],-.9,-1.35]}],
  [3.3,{t:4,l:5,n:.03,k:[.18,1,1],F:[[15,-30],[-14,-31]],L:[-14,-31]}],[3.8,{t:1,l:-3,n:-.03,k:[-.3,0,-1],F:[[14,-31],[-14,-31]],L:[-14,-31]}],[4.15,{t:2,l:1,k:[.05,0,0],F:[[14,-31],[-14,-31]],L:[-14,-31]}],[4.5,{}]],
 e:v=>v>3.05&&v<4.3?{r:-1,l:1}:{},
 mehr(P,z,v){const at=welle(v,1.25)*(1-auf(v,4,.4))*(z.stufe>=8?.6:1);P.l-=1.3*at;P.t-=.9*at;P.k[2]-=.8*at;return P}});
const zufall=n=>{const x=sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x)};
// Tropfen: rein aus der Uhr gerechnet, nichts wird gemerkt
function tropfen(c,a,S){const v=J.seit(S),B=K.von(a);if(!B||v<SW[0]-.12||v>SW[1]+.8)return;const X=a.x+(B.vx||0),Y=a.y+(B.vy||0),q=S.gross,wx=25;for(let i=0;i<2;i++)for(let k=0;k<13;k++){const r=zufall(i*41+k),r2=zufall(i*17+k*5+3),t=v-SW[i]+.1-r*.09;if(t<0)continue;const x=wx+(38+75*r2)*t,y0=-48+10*r,vy=-22-44*zufall(i*7+k*3),yy=y0+vy*t+G*t*t/2,bo=2+5*r2-3;if(yy>bo&&t>.75)continue;const g=1.5+1.3*r,am=yy>bo;c.globalAlpha=am?.5*(1-t/.75):.95;c.fillStyle=am?'#7d6a4a':r>.5?'#e8f4f6':'#a9cfdc';c.fillRect(X+S.blick*q*Math.min(x,wx+(38+75*r2)*.6)-g/2,Y+q*Math.min(yy,bo)-g/2,g,am?g*.6:g)}c.globalAlpha=1}
{const o0=M.battleOverlay;M.battleOverlay=function(c){const r=o0&&o0.apply(this,arguments);const Z=J.stand0();if(Z&&Z.b===M.s.battle&&Z.key)for(const[a,S]of Z.S)if(S.q.id==='schweiss'){c.save();tropfen(c,a,S);c.restore()}return r}}

// ══════ 9. Ungläubig auf die Hände schauen ══════ war ich das? Zum Liegenden, wieder auf die Hände, Hände an den Kopf, dann erst freut er sich
pose('unglaub',{titel:'Ungläubig auf die Hände schauen',fuer:{stufe:[1,3]},vor:art=>art==='F'?[[.02,2.95]]:[],hand:v=>v>.3&&v<3.75?'offen':null,miene:v=>v<3.75?'fear':v<4.05?'happy':'laugh',staub:[[4.42,.5]],
 L:[[0,{}],[.55,{t:2.5,l:3,k:[.3,1.5,1],F:[[21,-46],[14,-43]],W:[[20,-45],-1.2,-1.35],L:[-14,-35],S:[[21,-46],-1.2,-1.35]}],[1.15,{t:2.5,l:4,k:[.34,2,1.5],F:[[21,-47],[14,-44]],W:[[20,-46],-1.0,-1.3],L:[-14,-35],S:[[21,-47],-1.0,-1.3]}],[1.45,{t:1.5,l:6,n:.03,k:[.05,3,0],F:[[20,-42],[13,-39]],W:[[19,-42],-1.2,-1.35],L:[-14,-35],S:[[20,-42],-1.2,-1.35]}],[1.9,{t:1.5,l:6,n:.03,k:[.08,3,0],F:[[20,-42],[13,-39]],W:[[19,-42],-1.2,-1.35],L:[-14,-35],S:[[20,-42],-1.2,-1.35]}],
  [2.2,{t:2.5,l:3,k:[.34,1.5,1.5],F:[[20,-49],[14,-46]],W:[[20,-48],-1.2,-1.35],L:[-14,-35],S:[[21,-49],-1.2,-1.35]}],[2.6,{t:2.5,l:3,k:[.34,1.5,1.5],F:[[20,-49],[14,-46]],W:[[20,-48],-1.2,-1.35],L:[-14,-35],S:[[21,-49],-1.2,-1.35]}],[3.1,{t:4,l:-2,n:-.03,k:[-.12,0,0],F:[[12,-72],[-10,-72]],L:[-10,-72],W:[[13,-71],-2.3,-1.8],S:[[13,-71],-2.3,-1.8]}],[3.75,{t:4.5,l:-2,n:-.03,k:[-.16,0,0],F:[[12,-72],[-10,-72]],L:[-10,-72],W:[[13,-71],-2.3,-1.8],S:[[13,-71],-2.3,-1.8]}],
  [4.05,{t:7,l:4,k:[.05,0,0],F:[[17,-50],[-17,-50]],W:[[17,-50],-1.4],L:[-17,-50]}],[4.24,{t:-2.5,l:0,k:[-.15,0,0],r:[9,-3.5,.4],f:[-9,-3.5,.4],F:[[17,-70],[-17,-70]],W:[[16,-70],-1.5],L:[-17,-70],Z:[-8,-58]}],[4.45,{t:5,l:2,k:[0,0,1],F:[[18,-60],[-18,-60]],W:[[17,-60],-1.45],L:[-18,-60],Z:[-4,-50]}],[4.95,{}]],
 mehr(P,z,v,art){const w=(zwischen(v,.55,1.25)+zwischen(v,2.2,2.7))*welle(v,1.5),zi=zwischen(v,.3,3.6)*welle(v,8)*.45;P.m[1]+=1.8*w+zi;if(art!=='S')P.o[1]-=1.8*w-zi;const nein=zwischen(v,3.15,3.75,.12)*welle(v,2.4);P.k[1]+=1.8*nein;P.k[0]+=.05*nein;if(P.w)P.w+=.12*w;return P}});

// ══════ 10. Erschöpft auf die Waffe gestützt ══════ lange Waffen im Stehen, kurze auf einem Knie, ohne Waffe die Hände auf den Knien. Einmal hebt er müde die Hand
const S1=.7,S2=3.75,SE=4.7,knieT=14;
pose('stuetz',{titel:'Erschöpft aufgestützt',beine:true,dauer:SE,L:[[0,{}],[1,{}]],miene:v=>v>2.35&&v<3.2?'happy':'tired',staub:S=>S.J&&S.J.waffe&&!S.J.lang&&!S.J.bogen?[[S1-.05,.8]]:[],hand:(v,s,S)=>v>2.25&&v<3.35&&(S.J.waffe?true:s==='m')?'offen':null});
J.arten.get('stuetz').haltung=z=>{const v=z.v,art=artVon(z),W=art!=='F'&&!z.J.bogen,steht=!W||z.J.T>50,an=auf(v,.1,S1-.1)*(1-auf(v,S2,.85)),h=zwischen(v,2.15,3.45,.35),at=welle(v,1.05),q=J.stand(z),P={t:0,l:0,n:0,x:0,k:[0,0,0],s:0,r:[9,0,0],f:[-9,0,.03],vorn:false,e:{r:1,l:1}};
 const sack=an*(1-h*.7);if(!steht){/* auf ein Knie */P.t=mix(1.5,knieT,an)+.7*at*an;P.l=mix(1,10-5*h,an)+1.8*at*an;P.n=.05*an;P.r=m2([9,0,0],[17,0,0],an);P.f=m2([-9,0,.03],[-15,0,1.15],an);const b=sin(PI*kl(an,0,1));P.f[1]=-1.5*b;P.k=[.42*sack+.05*at*an,1.5*an,2*sack]}
 else{P.t=mix(1.5,W?5:7,an)+.9*at*an;P.l=mix(1,(W?11:15)-5*h,an)+2*at*an;P.n=(W?.05:.11)*an;P.x=-4*an;P.r=m2([9,0,0],[12,0,0],an);P.f=m2([-9,0,.03],[-13,0,.1],an);P.k=[.4*sack+.05*at*an,1.5*an,2*sack]}
 P.t+=1.2*(1-an);
 if(W){/* Die Spitze steckt fest an einem Fleck im Sand, die Hand liegt auf dem Griff */const T=z.J.T,gx=steht?27:29,H=Math.min(T-1,steht?58:36),sx=Math.sqrt(Math.max(0,T*T-H*H)),n=P.n*(.5+.5*Math.abs(z.vor)),px=P.x*(.4+.6*Math.abs(z.vor)),hx=gx-sx*.9-px,hy=-H-P.t+2,c=cos(n),s=sin(n),hand=[c*hx+s*hy,-s*hx+c*hy],w=Math.atan2(H,sx*.9+.01)-n;P.m=m2(q.m||[14,-36],hand,an);P.w=mix(q.w??-1.2,w,sanft(an*1.15));if(!z.J.links&&q.w<-2)P.w=mix(q.w,w,an);
  if(art==='S')P.o=m2([6,-41],[8+P.l*.4,-40+.5*at],an);else{const wink=[-24,-60+2*welle(v,1.8)];P.o=m2(m2([-13,-35],[P.l-15,-30],an),wink,h)}}
 else if(art==='F'){const kn=[19,-25-P.t*.2];P.m=m2(m2([14,-36],kn,an),[27,-57+2*welle(v,1.8)],h);P.o=m2([-13,-35],[-3+P.l*.4,-27],an)}
 else{P.m=m2(q.m||[14,-36],[17,-40],an);P.w=mix(q.w??-1.2,-1.35,an);P.o=m2(m2([-13,-35],[-3+P.l*.4,-27],an),[-24,-58+2*welle(v,1.8)],h)}
 if(z.J.waffe&&z.J.links||art==='F'&&!z.arm.r&&z.arm.l){const x=P.m;P.m=P.o;P.o=x}if(art==='F')delete P.w;return P};

// ══════ 11. Knappes Nicken ══════ der Veteran: ein Blick, ein Nicken, zur anderen Seite noch eins. Sonst nichts
const nicken=(v,a)=>{const u=(v-a)/.62;return u<=0||u>=1?0:u<.35?sanft(u/.35):1-sanft((u-.35)/.65)};
pose('nick',{titel:'Knappes Nicken',fuer:{stufe:[8,10]},dauer:3.3,blick:v=>v>1.65&&v<2.95?-1:1,miene:()=>'focused',L:[[0,{}],[1,{}]]});
J.arten.get('nick').haltung=z=>{const v=z.v,P=J.stand(z),n=nicken(v,.75)+.75*nicken(v,2.05);P.vorn=false;P.e={r:1,l:1};P.t=1.6;P.x=0;P.l=.5+2.6*n;P.k=[.4*n-.03,.6+1.5*n,2*n];P.s=0;if(!z.J.waffe){const a=auf(v,.1,.35)*(1-auf(v,2.9,.35));P.m=m2([14,-36],[14,-31],a);P.o=m2([-13,-35],[-14,-31],a)}return P};

// ══════ 12. Stummer Gruß ══════ die Klinge senkrecht vors Gesicht, kurz still, dann zur Seite gesenkt. Ohne Waffe die Faust aufs Herz
pose('gruss',{titel:'Stummer Gruß',fuer:{stufe:[8,10]},miene:()=>'focused',vor:[],
 L:[[0,{}],[.65,{t:.8,l:0,k:[0,0,0],r:[6,0,0],f:[-6,0,0],F:[[7,-45],[-13,-33]],W:[[14,-51],-1.57],L:[-13,-33]}],[1.35,{t:.8,l:0,k:[.02,0,0],r:[6,0,0],f:[-6,0,0],F:[[7,-45],[-13,-33]],W:[[14,-51],-1.57],L:[-13,-33]}],[1.7,{t:1.4,l:3,n:.02,k:[.3,1.5,1.5],r:[6,0,0],f:[-6,0,0],F:[[7,-44],[-13,-33]],W:[[14,-50],-1.57],L:[-13,-33]}],[2.15,{t:.8,l:0,k:[.02,0,0],r:[6,0,0],f:[-6,0,0],F:[[7,-45],[-13,-33]],W:[[14,-51],-1.57],L:[-13,-33]}],[2.65,{t:1.2,l:1,k:[-.04,0,0],r:[8,0,0],f:[-7,0,0],F:[[24,-34],[-14,-34]],W:[[24,-40],-.35,-1.2],L:[-14,-34]}],[3.05,{t:1.2,l:1,k:[-.04,0,0],r:[8,0,0],f:[-7,0,0],F:[[24,-34],[-14,-34]],W:[[24,-40],-.35,-1.2],L:[-14,-34]}],[3.5,{}]]});

// ══════ 13. Verletzt ══════ hält sich die Seite, reckt trotzdem die Faust, sackt hustend zusammen und versucht es noch einmal
pose('wund',{titel:'Verletzt, aber er steht',fuer:{wund:true},fern:true,miene:v=>v>1.05&&v<1.8?'shout':v>3.3?'happy':'pain',hand:(v,s,S)=>v>3.35&&v<4.1&&s==='o'?'daumen':null,
 L:[[0,{t:3,l:5,k:[.15,1,1]}],[.5,{t:5,l:7,n:.03,x:-2,k:[.25,1,1],r:[8,0,0],f:[-11,0,.1],F:[[10,-34],[-13,-33]],W:[[10,-35],-2.75,-2.4],L:[-13,-33],S:[[16,-41],-1.25,-1.4],Z:[4,-36]}],[1.15,{t:2.5,l:0,n:-.02,k:[-.1,0,0],r:[8,0,0],f:[-11,0,.05],F:[[7,-35],[-17,-68]],W:[[7,-36],-2.75,-2.4],L:[-17,-68],S:[[17,-65],-1.35],Z:[4,-37]}],[1.7,{t:3,l:1,n:-.02,k:[-.08,0,0],r:[8,0,0],f:[-11,0,.05],F:[[7,-35],[-17,-65]],W:[[7,-36],-2.75,-2.4],L:[-17,-65],S:[[17,-62],-1.3],Z:[4,-37]}],
  [2.1,{t:7,l:12,n:.08,x:-4,k:[.4,2,2],r:[10,0,0],f:[-12,0,.2],F:[[12,-31],[-12,-36]],W:[[12,-32],-2.75,-2.4],L:[-12,-36],S:[[20,-42],-1.15,-1.35],Z:[8,-35]}],[2.9,{t:7,l:12,n:.08,x:-4,k:[.4,2,2],r:[10,0,0],f:[-12,0,.2],F:[[12,-31],[-12,-36]],W:[[12,-32],-2.75,-2.4],L:[-12,-36],S:[[20,-42],-1.15,-1.35],Z:[8,-35]}],[3.4,{t:4,l:4,n:.02,k:[.02,1,0],r:[8,0,0],f:[-11,0,.05],F:[[9,-34],[-23,-56]],W:[[9,-35],-2.75,-2.4],L:[-23,-56],S:[[20,-54],-1.3],Z:[4,-37]}],[4.0,{t:4,l:4,n:.02,k:[.05,1,0],r:[8,0,0],f:[-11,0,.05],F:[[9,-34],[-23,-56]],W:[[9,-35],-2.75,-2.4],L:[-23,-56],S:[[20,-54],-1.3],Z:[4,-37]}],[4.5,{t:3,l:5,k:[.12,1,1]}]],
 mehr(P,z,v,art){const zi=zwischen(v,.8,1.8)*welle(v,7.5),hu=zwischen(v,2.1,2.95,.12)*Math.max(0,welle(v-2.1,2.4)),wa=welle(v,.55),H=art==='S'?P.m:P.o;H[0]+=.9*zi;H[1]+=.7*zi;P.l+=3.5*hu+wa;P.k[0]+=.2*hu;P.k[2]+=1.5*hu;P.t+=1.2*hu;P.x+=1.3*wa;return P}});

// ══════ 14. Klinge oder Riemen küssen ══════ erst ansehen, dann der Kuss, dann hoch damit. Ohne Waffe erst die eine, dann die andere Faust
pose('riemen',{titel:'Klinge oder Riemen küssen',blick:v=>v>1.55&&v<2.6?-1:1,miene:v=>v<2.6?'focused':'laugh',
 L:[[0,{}],[.5,{t:2,l:2,k:[.18,1,1],F:[[19,-52],[-13,-34]],W:[[17,-41],-1.45,-1.5],L:[-13,-33],Z:[1,-39]}],[.85,{t:2,l:2,k:[.18,1,1],F:[[19,-52],[-13,-34]],W:[[17,-41],-1.45,-1.5],L:[-13,-33],Z:[1,-39]}],[1.15,{t:2,l:5,n:.02,k:[.18,2.5,1],F:[[14,-59],[-13,-34]],W:[[17.5,-44],-1.62,-1.6],L:[-13,-33],Z:[1,-39]}],[1.4,{t:2,l:5,n:.02,k:[.2,2.5,1],F:[[14,-59],[-13,-34]],W:[[17.5,-44],-1.62,-1.6],L:[-13,-33],Z:[1,-39]}],
  [1.85,{t:2,l:2,k:[.05,1,0],F:[[19,-50],[-13,-34]],W:[[19,-47],-1.35,-1.45],L:[-13,-33],Z:[1,-39]}],[2.05,{t:2,l:5,n:.02,k:[.2,2.5,1],F:[[14,-59],[-13,-34]],W:[[17.5,-39],-1.62,-1.6],L:[-13,-33],Z:[1,-39]}],[2.3,{t:2,l:5,n:.02,k:[.2,2.5,1],F:[[14,-59],[-13,-34]],W:[[17.5,-39],-1.62,-1.6],L:[-13,-33],Z:[1,-39]}],
  [2.8,{t:3.5,l:-3,n:-.03,k:[-.2,0,-.5],r:[12,0,0],f:[-11,0,.03],F:[[17,-72],[-17,-72]],W:[[16,-72],-1.5],L:[-19,-60],Z:[-8,-55]}],[3.75,{t:1.5,l:-3,n:-.03,k:[-.24,0,-.5],r:[12,0,0],f:[-11,0,.03],F:[[17,-73],[-17,-73]],W:[[16,-73],-1.5],L:[-20,-62],Z:[-8,-56]}],[4.2,{}]],
 mehr(P,z,v,art){const p=zwischen(v,2.85,3.75,.12)*Math.abs(welle(v-2.85,1.7));P.m[1]+=5*p;if(art==='F')P.o[1]+=5*p;P.t+=1.3*p;return P}});

// ══════ 15. Auf die Seile lehnen ══════ nur im Ring: rückwärts an die Seile, Ellbogen darauf, Füße gekreuzt, winkt lässig ab
const LV=4.9,lehnt=v=>auf(v,.1,.45)*(1-auf(v,4.3,.45));
pose('seil',{titel:'Auf die Seile lehnen',beine:true,dauer:LV,passt:(a,b)=>ring(b),L:[[0,{}],[1,{}]],hand:(v,s)=>s==='m'&&v>1.75&&v<3.5?'offen':null,miene:v=>v>1.9&&v<3.4?'laugh':'happy'});
J.arten.get('seil').haltung=z=>{const v=z.v,k=lehnt(v),sch=welle(v,.7)*k,g=zwischen(v,1.65,3.6,.35),kr=auf(v,.6,.35)*(1-auf(v,3.95,.35)),P={t:1.5+1.2*k,l:1-5*k+.5*sch,n:(-.26-.012*sch)*k,x:0,s:0,r:[9,0,0],f:[-9,0,.03],vorn:false,e:{r:1,l:1}};
 P.r=m2([9,0,0],[mix(13,8,kr),0,.25*kr],k);P.f=m2([-9,0,.03],[mix(3,17,kr),0,-.12*kr],k);if(kr>0&&kr<1)P.f[1]=-3*sin(PI*kr);P.k=[(.2-.12*g)*k+.05*welle(v,1.1)*k,.5*k,0];
 const ell=[P.l+8,-35],wink=[P.l+31,-57+3.5*welle(v,1.7)];P.m=m2(m2([14,-36],ell,k),wink,g);P.o=m2([-13,-35],[P.l-13,-36],k);return P};

// ══════ Anschlüsse an kern.js ══════
const wund=a=>!heil(a,['lt','rt','lsh','rsh','lf','rf'])||!heil(a,ARML)||!heil(a,ARMR)||(a.g.blood??100)<60;
// Für wen? Nur bei der Zufallswahl; erzwungen (?jbart=) macht es jeder
J.fuer5=(q,a)=>{const f=q.fuer;if(!f)return true;if(f.wund)return wund(a);const l=stufeVon(a);return l>=f.stufe[0]&&l<=f.stufe[1]};
function einrichten(b,a,S){S.da5=true;stufeVon(a);if(S.q.laeuft){S.runde5=bogen(runde(S,a));S.blick=S.runde5.d;S.richtung=S.dx*S.blick}
 if(S.q.id==='seil'){const R=N.ring&&N.ring.MASS;if(!R)return;const X=a.x+S.v0[0],Y=kl(a.y+S.v0[1],720,856),cx=(R.x0+R.x1)/2,ka=(R.x1-R.x0)/2+(Y-(R.y0+R.y1)/2)/((R.y1-R.y0)/2)*14,frei=d=>{const x=cx+d*(ka-14);return!b.actors.some(g=>{if(g===a||!g.down&&!g.g.dead)return false;const L=['head','chest','belly','lf','rf'].map(k=>K.stelle(g,k)).filter(p=>p&&isFinite(p.x)).map(p=>p.x);return Math.abs(g.y-Y)<16&&x>Math.min(...L)-20&&x<Math.max(...L)+20})};
  let d=X<cx?-1:1;const quer=q=>b.actors.some(g=>g!==a&&(g.down||g.g.dead)&&(g.x-X)*q>0);if(quer(d)&&!quer(-d)||!frei(d))d=-d;S.seil5=d;const nx=cx+d*(ka-14);S.dx=nx-a.x-S.v0[0];S.dy=Y-a.y-S.v0[1];S.d=Math.hypot(S.dx,S.dy);S.weg=Math.max(.3,S.d/84+.12);S.blick=-d;/* geht rückwärts an die Seile */S.richtung=S.dx*S.blick;S.um=false}}
{const t0=J.takt;J.takt=function(dt){const r=t0.apply(this,arguments),Z=J.stand0();if(Z)for(const[a,S]of Z.S)if(S.q.jb5&&!S.da5)einrichten(Z.b,a,S);return r};
 const v0=J.versatz;J.versatz=function(a){const p=v0.apply(this,arguments),S=J.von(a);if(!p||!S||!S.runde5)return p;const q=lage(S.runde5,kl(J.seit(S),0,RE));return[p[0]+q.x,p[1]+q.y]};
 const i0=J.miene;J.miene=function(a){const S=J.von(a);if(!S||!S.q.mieneS)return i0.apply(this,arguments);const v=J.seit(S);return v<0||v>S.q.dauer+.6?'happy':S.q.mieneS(v,S)}}
// Für ring.js: wo steht er im Bild, und wie weit lehnt er sich in die Seile?
J.amSeil=a=>{const S=J.von(a);if(!S||!S.seil5)return null;const p=J.versatz(a),v=J.seit(S);const k=v>0&&v<S.q.dauer?lehnt(v):0;return{x:p[0]+6*k*S.seil5,y:p[1],w:.34*k*S.seil5}};
J.angeben={NAMEN:['muskel','kuss','beuge','trommel','wurf','anfeuern','runde','riemen','seil','schweiss','unglaub','stuetz','nick','gruss','wund'],luft,ZEIT:{W1,W1T,W2,W2T,AF,GR},stufeVon};
})();
