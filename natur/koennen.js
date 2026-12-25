// WAS DIE DATEI TUT: FS4 (NATUERLICH_FAHRPLAN.md): Könnerstufe als Regler für jede natürliche Kampfbewegung (M.natur.koennen). Nur Bild, nur im Kampffenster von AT3, seit FS10 für Faustkämpfer eingeschaltet, aus mit ?fs4=0 (dann bewegt sich jeder wie Stufe 6).
// Die Stufe 1 bis 10 kommt aus koennen-stufen.js (Technik und Waffenbeherrschung). Je Schlag weicht sie ab wie dort: 78 % eigene Stufe, 15 % eine höher, 4 % zwei höher, 3 % eine tiefer, aus eigenem Darstellungszufall.
//
// In einer Bewegung (kern.js) steht alles in z.koennen = {eigen, stufe dieses Schlags, r Regler}. Allein: von(a, schlag).
//   regler(stufe)     Zahlen für die Tabelle im Fahrplan, siehe unten
//   forme(K, {hit, stufe})          Schlüsselbilder eines Schlags für diese Stufe: Ausholen, Kraft, Nachschwung. Der Treffer bleibt bei hit, die Hand dort genau an ihrer Stelle
//   forme(K, {stufe, art:'getroffen'})   dasselbe für die Antwort auf einen Treffer (Zeit 0 = Treffer)
//   deckung(stufe)    Grundhaltung mit erhobenen Händen · stand(t, stufe, s)  dieselbe mit Federn und Füßen (s = Versatz je Mann)
// Geformte Schlüsselbilder werden gemerkt (je Liste und ganze Stufe einmal gerechnet). Beginn und Ende sind immer deckung(stufe). ende(K) = Millisekunden bis zum letzten Bild.
// Liest nur. Kein Kampfzufall, kein Spielstand, keine Merker am Kämpfer.
(()=>{
const M=window.MG,N=M&&M.natur;if(!N||!N.kern||N.koennen)return;const{RUHE,mische,federn}=N.kern;
const kl=(x,a,b)=>x<a?a:x>b?b:x,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)},zw=(a,b,u)=>a+(b-a)*u,ganz=l=>kl(Math.round(+l||1),1,10),OHNE=6;
// ══════ Regler, stufenlos von Tölpel (1) bis Legende (10) ══════
const REGLER=[];
function rechne(l){const s=(l-1)/9,b=1-s;return{stufe:l,s,b,
 ausholen:zw(1.5,.5,s),       // wie weit er ausholt (1 = wie gezeichnet)
 verrat:zw(1.35,.72,s),       // über 1: das Ausholen steht früh da und verrät den Schlag, unter 1: erst im letzten Augenblick
 kraft:zw(.4,1.2,s),          // wie viel Hüfte und Schulter im Treffer dabei sind
 fuss:zw(.05,1.15,s),         // wie sehr der hintere Fuß mitdrückt
 nach:zw(1.6,.55,s),          // wie weit ihn der eigene Schlag mitreißt
 zurueck:zw(1.25,.72,s),      // Dauer bis zur Deckung
 offen:b**1.2,                // wie weit die Deckung nach dem Schlag offen steht
 trippeln:kl((.62-s)/.62,0,1),// unnötige kleine Schritte
 breite:zw(5.5,11.5,s),       // halber Stand
 getroffen:zw(1.45,.55,s),    // wie weit ein Treffer ihn wegwirft
 rudern:b**1.5,               // Arme fliegen
 blick:zw(.35,1,s),           // Blick bleibt am Gegner
 abrollen:kl((s-.3)/.6,0,1),  // für FS11 bis FS15: 0 fällt wie ein Brett, 1 rollt ab
 jubel:zw(1,.25,s)}}          // für FS36, FS37: 1 überdreht, klein = knapp und ruhig
const regler=l=>REGLER[l=ganz(l)]||(REGLER[l]=Object.freeze(rechne(l)));

// ══════ Stufe je Kämpfer und Schlag ══════
const aus=()=>!!M.skillMovesOff||M.s.options?.skillMoves===false||!M.skillMoves;
const streu=(a,n)=>{const s=String(a.id);let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h=Math.imul(h^(n|0)+0x51ed,0x5bd1e995);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return((h^h>>>15)>>>0)/4294967296};
const EIGEN=new WeakMap(),ALLG=['slash','thrust','block','dodge'];
// Für Fäuste kennt das Spiel keine Waffenbeherrschung (immer 0), damit käme keiner über Stufe 5. Hier zählen dafür Erfahrung und Gewandtheit
function punkte(a,k){const KS=M.skillMoves;let p=KS.skillOf(a,k);const st=a.g&&a.g.stats;if(st&&k!=='dodge'&&k!=='shield'&&M.weapon(a).id==='fist')p+=((st.experience||0)+(st.agility||0))/2*(1-KS.P.skillMix);return p}
function eigen(a,art){const KS=M.skillMoves;if(aus())return OHNE;if(a._ksLevel!=null)return ganz(a._ksLevel);const k=KS.MOVES[art]?art:'';let q=EIGEN.get(a);const t=M.s.battle?.time||0;if(!q||!(t-q.t<.5&&t>=q.t))EIGEN.set(a,q={t});
 if(q[k]==null)try{q[k]=ganz(1+Math.floor((k?punkte(a,k):ALLG.reduce((s,n)=>s+punkte(a,n),0)/ALLG.length)/10))}catch(e){q[k]=OHNE}return q[k]}
function abweichung(a,nr){const P=M.skillMoves?.P;if(!P||aus()||!P.deviate||a._ksDev===false)return 0;if(a._ksForceDev!=null)return a._ksForceDev|0;const r=streu(a,nr);return r<P.down1?-1:r<P.down1+P.up2?2:r<P.down1+P.up2+P.up1?1:0}
function von(a,schlag){const e=eigen(a,schlag&&schlag.art),stufe=schlag?ganz(e+abweichung(a,schlag.nr)):e;return{eigen:e,stufe,r:regler(stufe)}}

// ══════ Haltungen ══════
// Anfänger: schmaler Stand, Hände tief und auseinander, Kopf vorgestreckt. Veteran: breit und tief, Fäuste am Kinn, Ellbogen am Körper
const TOELPEL={t:.5,l:5.5,n:.03,x:0,r:[5,0,0],f:[-6,0,0],m:[22,-46],o:[7,-43],k:[.05,1.5,1]},LEGENDE={t:4,l:3,n:.015,x:0,r:[11.5,0,0],f:[-11.5,0,.12],m:[25,-59],o:[19,-55],k:[-.02,-.3,.8]},DECK=[];
const deckung=l=>DECK[l=ganz(l)]||(DECK[l]=(s=>s<.5?mische(TOELPEL,RUHE,s*2):mische(RUHE,LEGENDE,s*2-1))((l-1)/9));
function stand(t,l,s=0){const r=regler(l),p=federn(t,s,{takt:zw(1.75,1.05,r.s),stark:zw(1.3,.5,r.s),basis:deckung(l)});
 // Trippeln: mal der eine, mal der andere Fuß sucht sich einen neuen Platz und kreuzt dabei fast den anderen. Den Schritt selbst macht der Bewegungskern
 if(r.trippeln>0){const u=t*1.5+s,i=Math.floor(u),h=n=>{const x=Math.sin((n+s)*127.1)*43758.5453;return x-Math.floor(x)};p.r=[p.r[0]+(h(i>>1)*11-6)*r.trippeln,p.r[1],p.r[2]];p.f=[p.f[0]+(h((i+1>>1)+71)*11-4)*r.trippeln,p.f[1],p.f[2]]}return p}

// ══════ Schlüsselbilder formen ══════
const MERK=new WeakMap(),G0=RUHE,feld=(p,k)=>p[k]===undefined?G0[k]:p[k],plus=(b,p,q,w)=>Array.isArray(b)?b.map((v,i)=>v+(p[i]-q[i])*w):b+(p-q)*w;
const deckel=(x,ab,max)=>x<=ab?x:ab+(max-ab)*(1-Math.exp(-(x-ab)/(max-ab)));      // ab hier weich gebremst, nie über max
// Haltung p, gemessen an der Ruhe der Vorlage, mit eigenem Gewicht je Teil auf die Deckung der Stufe gesetzt
function setze(p,D,g){const o={};for(const k of['t','l','n','x','k'])o[k]=plus(D[k],feld(p,k),G0[k],g.koerper);for(const k of['r','f'])o[k]=plus(D[k],feld(p,k),G0[k],g.fuesse??1);for(const k of['m','o']){const a=feld(p,k);o[k]=[zw(D[k][0],a[0],g[k]??1),zw(D[k][1],a[1],g[k]??1)]}if(p.w!==undefined)o.w=p.w;return o}
function schlag(K,hit,l){const r=regler(l),D=deckung(l),R=[[0,D]],letzt=K[K.length-1][0]-hit;
 for(let i=1;i<K.length-1;i++){const[ms,p]=K[i],d=ms-hit;let o,T;
  if(d<0){const u=ms/hit,e=1-u*u*u,w=1+(r.ausholen-1)*e;T=hit*Math.pow(u,1/r.verrat);T=ms<hit?Math.min(T,hit-22):T;
   o=setze(p,D,{koerper:w,m:Math.min(1.25,w),o:.75});o.o=[o.o[0]-8*r.offen*u,o.o[1]+7*r.offen*u]}
  else if(d===0){T=hit;o=setze(p,D,{koerper:r.kraft,m:1,o:.8});o.m=p.m?p.m.slice():o.m;o.f[2]=zw(D.f[2],feld(p,'f')[2],r.fuss);o.o=[o.o[0]-10*r.offen,o.o[1]+9*r.offen]}
  else{const v=sanft(d/190),w=zw(r.kraft,r.nach,v),b=Math.sin(Math.PI*kl(d/letzt,0,1)**.7);T=hit+d*zw(1,r.zurueck,v);o=setze(p,D,{koerper:w,m:1-.6*r.s*v,o:.8});o.f[2]=zw(D.f[2],feld(p,'f')[2],r.fuss);
   // Der Anfänger fällt dem Schlag hinterher, fängt sich mit einem Schritt, beide Hände hängen
   o.x+=6*r.offen*b;o.l+=4*r.offen*b;o.n+=.06*r.offen*b;o.t+=2*r.offen*b;o.r=[o.r[0]+7*r.offen*b,o.r[1],o.r[2]];o.m=[o.m[0]-3*r.offen*b,o.m[1]+13*r.offen*b];o.o=[o.o[0]-9*r.offen*b,o.o[1]+4*r.offen*b];
   // … aber er stolpert nur, er liegt nicht
   o.l=deckel(o.l,11,17);o.n=deckel(o.n,.07,.15);o.t=deckel(o.t,7,10);o.x=deckel(o.x,6,11)}
  if(T>R[R.length-1][0]+4)R.push([T,o]);else R[R.length-1]=[R[R.length-1][0],o]}
 R.push([hit+letzt*r.zurueck,D]);return R}
function getroffen(K,l){const r=regler(l),D=deckung(l),R=[[0,D]],n=K.length,letzt=K[n-1][0];
 for(let i=1;i<n-1;i++){const[ms,p]=K[i],b=Math.sin(Math.PI*kl(ms/letzt,0,1)**.6),o=setze(p,D,{koerper:r.getroffen,m:zw(1,.45,r.s),o:zw(1,.45,r.s),fuesse:zw(1.2,.7,r.s)});
  o.t=kl(o.t,-1,15);o.k=[o.k[0]*zw(1.1,.75,r.blick),o.k[1],o.k[2]];o.m=[o.m[0]+5*r.rudern*b,o.m[1]-9*r.rudern*b*(i%2?1:-.4)];o.o=[o.o[0]-13*r.rudern*b,o.o[1]-10*r.rudern*b*(i%2?.3:1)];R.push([ms<70?ms:70+(ms-70)*r.zurueck,o])}
 const E=Object.assign({},D,{x:(K[n-1][1].x||0)*Math.min(1,r.getroffen)});R.push([70+(letzt-70)*r.zurueck,E]);return R}
function forme(K,{hit=0,stufe=OHNE,art='schlag'}={}){const l=ganz(stufe),k=art+l+'|'+hit;let m=MERK.get(K);if(!m)MERK.set(K,m={});return m[k]||(m[k]=art==='getroffen'?getroffen(K,l):schlag(K,hit,l))}
N.koennen={von,eigen,abweichung,regler,forme,deckung,stand,ende:K=>K[K.length-1][0],OHNE,NAMEN:M.skillMoves?.NAMES};
})();
