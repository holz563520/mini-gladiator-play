// WAS DIE DATEI TUT: FS40 (NATUERLICH_FAHRPLAN.md): Regie für den Ausdruck. Wie oft gedroht, gezagt, kurz gejubelt und am Ende gefeiert wird, damit es nie albern wirkt. Nur Bild, nur im Kampffenster von AT3, eingeschaltet, aus mit ?fs40=0 (dann ist die ganze Welle 5 nur noch mit ?fs=1 zu sehen) oder ?fs=0.
// Selbst bewegt die Datei nichts. drohen.js, angst.js, gruppe.js, jubel/kern.js, jubel/kurz.js und jubel/wahl.js fragen hier, bevor sie eine Geste beginnen.
//
// 1. Höchstens P.voll große Gesten zugleich, über alle Dateien gezählt: drohen, Angst im Kampf, kurzer Jubel, Siegesjubel, Aufgeben, zwei Kameraden (ein Paar zählt einmal).
//    Klein und nicht gezählt: hängender Kopf, stilles Stehen um den Toten, ruhige Gesten der übrigen Sieger, die Haltung selbst (haltung.js).
// 2. Wie oft: je Mann eine Pause zwischen zwei Gesten, nach Angst droht er eine Weile nicht (und umgekehrt), Angst zeigt er jedes Mal seltener, dieselbe Drohung sieht man lange nicht wieder, egal von wem.
// 3. Am Ende: Gibt einer stehend auf, jubelt einer und einer fleht. Sonst jubeln zwei, oder einer jubelt und zwei Kameraden feiern, oder bei zwei Siegern feiern sie miteinander.
// 4. Große Kämpfe (mehr als P.gross Leute): Ausdruck nur bei den P.nah Leuten, die der Kamera am nächsten sind. Wer dazukommt oder herausfällt, wird über P.weich Sekunden ein- und ausgeblendet. Über 60 Leute gar nicht.
// 5. Sind mit ?fs19=0 nur die Fäuste eingeschaltet (FSNUR), sagt dabei(a) dem Kern und den Ebenen, wen sie trotzdem malen, auch wenn er eine Waffe trägt.
//
// M.natur.regie: darf(a, art) vor dem Beginn · nimm(a, art, id) beim Beginn · frei() Platz für eine große Geste? · zahl() · gesehen() Drohungen der letzten Zeit · g(a) 0 bis 1 Stärke der Haltung · jubler(b, L) wie viele groß jubeln · haelt() das Kampfende wartet auf ein Paar
// Liest nur. Eigener Darstellungszufall aus Kennungen, kein Kampfzufall, nichts am Kämpfer, nichts im Spielstand. Alle Zahlen sind Vorschläge (Regel 11). Zeiten in Sekunden Kampfzeit.
(()=>{
const M=window.MG,N=M&&M.natur;if(!N||!N.kern||!N.eb||N.regie)return;
const P={voll:2,luecke:1.4/* zwischen zwei Gesten im ganzen Kampf */,mann:8/* eigene Pause */,umschwung:11/* Angst ↔ Drohen */,angst:[0,9,15,24,40]/* Pause vor der 1., 2., … Angst */,droh:[2,28]/* so viele Drohungen je Mann, dazu eine je so viele Sekunden */,wieder:45/* dieselbe Drohung */,ruhD:.75,ruhA:.6/* so lange muss es voraussichtlich ruhig bleiben */,kurz:14/* kurzer Jubel nach einem Treffer */,gross:8,nah:8,halten:11,klein:34/* Bildpunkte: kleiner erkennt man nichts */,weich:.5,paar2:.4,paar3:.6};
const kl=(x,a,b)=>x<a?a:x>b?b:x,wuerfel=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return((h^h>>>15)>>>0)/4294967296};
let Z=null;/* {b, L: Liste der Gesten [{a, art, id, t}], G: Map Kämpfer → 0 bis 1, W: Set der Nahen, plan, ende} */
const stand=()=>{const b=M.s.battle;if(!b)return Z=null;if(!Z||Z.b!==b)Z={b,L:[],G:new Map(),W:null,plan:0,uhr:0,ende:null};return Z};
const zeit=()=>M.s.battle.time||0,liegt=a=>!!(a.down||a.g&&a.g.dead);

// ══════ Was läuft gerade? ══════
const an=(a,art)=>art==='droh'?N.drohen&&N.drohen.von(a):art==='angst'?N.angst&&N.angst.geste(a):art==='kurz'?N.jubel&&N.jubel.kurz&&N.jubel.kurz.von(a):null;
function paare(){const S=N.gruppe&&N.gruppe.stand0();if(!S||S.b!==M.s.battle)return[];return S.G.filter(g=>g.art!=='verlierer'&&g.art!=='toter'&&N.gruppe.seit(g)<N.gruppe.arten[g.art].dauer)}
function zahl(){const S=stand();if(!S)return 0;const b=S.b,t=zeit(),da=new Set();let n=0;
 if(!b.finale)for(const e of S.L)if(!da.has(e.a)&&(t-e.t<.08&&t>=e.t||an(e.a,e.art))){da.add(e.a);n++}
 const J=N.jubel,Q=J&&J.stand0&&J.stand0();if(Q&&Q.b===b)for(const[a,s]of Q.S)if(J.seit(s)<s.q.dauer)n++;
 if(b.finale&&N.angst)for(const a of b.actors){const s=N.angst.von(a);if(s&&N.angst.seit(s)<N.angst.arten[s.art].dauer)n++}
 return n+paare().length}
const frei=()=>zahl()<P.voll;

// ══════ Bleibt genug Zeit? ══════ Eine Geste, die nach einem Zehntel abbricht, ist nur ein Zucken. Geschätzt aus dem, was der Kampf schon weiß: Schlagpausen und Abstände. Echte Sekunden bis zum nächsten Schlag gegen ihn oder von ihm
const TEMPO=.75,NAEHER=125;
function ruhe(a){let n=9,d0=1e9;for(const x of M.s.battle.actors){if(x.team===a.team||liegt(x)||x.surrendered||!x.g)continue;const d=Math.hypot(x.x-a.x,(x.y-a.y)*1.2);d0=Math.min(d0,d);const auf=x.target===a.id||x.target===a||x.target&&x.target.id===a.id;if(x.fallTimer>0||x.kneeTimer>0){n=Math.min(n,Math.max(x.fallTimer||0,x.kneeTimer||0)+.4);continue}if(auf&&(x.wind>0||x.pendingStrike)&&d<190)return 0;if(auf||d<90)n=Math.min(n,Math.max((d-85)/NAEHER,0)+Math.max(0,x.cool||0)+(x.state==='retreat'||x.state==='circle'?.4:.1))}
 const eig=Math.max((d0-85)/NAEHER,0)+Math.max(0,a.cool||0)+(a.state==='retreat'||a.state==='circle'?.4:.05);return Math.min(n,eig)/TEMPO}

// ══════ Darf er jetzt? ══════
const letzte=(a,f)=>{for(let i=Z.L.length-1;i>=0;i--)if(Z.L[i].a===a&&(!f||f(Z.L[i])))return Z.L[i];return null};
function darf(a,art,fiel){const S=stand();if(!S||g(a)<.5||!frei())return false;const t=zeit(),e=letzte(a),seit=e?t-e.t:1e9,alle=S.L.length?t-S.L[S.L.length-1].t:1e9;
 if(art==='kurz')return fiel?seit>2:seit>4&&alle>P.luecke&&!S.L.some(q=>q.a===a&&q.art==='kurz'&&t-q.t<P.kurz);
 const gegen=letzte(a,q=>art==='angst'?q.art!=='angst':q.art==='angst');if(gegen&&t-gegen.t<P.umschwung)return false;
 if(ruhe(a)<(art==='angst'?P.ruhA:P.ruhD))return false;
 if(art==='angst'){const n=S.L.filter(q=>q.a===a&&q.art==='angst').length;return alle>P.luecke&&seit>P.angst[Math.min(n,P.angst.length-1)]}
 if(S.L.filter(q=>q.a===a&&q.art==='droh').length>=P.droh[0]+Math.floor(t/P.droh[1]))return false;
 return art==='antwort'?seit>P.mann*.5:seit>P.mann&&alle>P.luecke}
function nimm(a,art,id){const S=stand();if(S)S.L.push({a,art:art==='antwort'?'droh':art,id:id||null,t:zeit()})}
const gesehen=()=>{const S=stand(),t=S?zeit():0;return S?S.L.filter(e=>e.art==='droh'&&t-e.t<P.wieder).map(e=>e.id):[]};

// ══════ Große Kämpfe: nur nah an der Kamera ══════
function nahe(S){const b=S.b,V=M.arenaView;if(b.actors.length<=P.gross)return null;if(b.actors.length>60||!V||!(V.scale>0))return new Set();const s=V.scale,px=80*s/Math.max(1,V.width/(document.getElementById('arenaCanvas')?.clientWidth||V.width)),L=[];if(px<P.klein)return new Set();
 for(const a of b.actors){if(liegt(a)||!a.g||!a.g.body)continue;const dx=(a.x-V.cx)*s/V.width,dy=(a.y-40-V.cy)*s/V.height;if(Math.abs(dx)<.48&&Math.abs(dy)<.48)L.push([a,Math.hypot(dx,dy)])}
 L.sort((p,q)=>p[1]-q[1]);return new Set(L.filter(([a],i)=>i<P.nah||i<P.halten&&S.W&&S.W.has(a)).map(q=>q[0]))}
const g=a=>{if(!Z||Z.b!==M.s.battle)stand();return!Z?0:Z.W?Z.G.get(a)||0:1};
function takt(dt){const S=stand();if(!S)return;const d=M.injuryShots?.frozen||S.b.paused?0:kl(dt||0,0,.1);S.uhr+=d;if(S.uhr>=S.plan){S.plan=S.uhr+.25;S.W=nahe(S)}
 if(S.W)for(const a of S.b.actors){const v=S.G.get(a)||0,soll=S.W.has(a)?1:0;if(v===soll)continue;let n=kl(v+(soll?1:-1)*d/P.weich,0,1);if(!n&&(an(a,'droh')||an(a,'angst')))n=.02;/* erst die Geste zu Ende */S.G.set(a,n)}
 ende(S)}
// Die Haltung wird mit g(a) schwächer
const mal=(q,k)=>[q[0]*k,q[1],q[2]*k],mal3=(q,k)=>q.map(x=>x*k);
function schwach(A,k){if(!A||k>=1)return A;if(k<=0)return null;for(const n of['t','l','n','x'])A[n]=mal(A[n],k);for(const n of['k','r','f'])A[n]=mal3(A[n],k);A.sch*=k;A.um*=k;const q=A.arme;if(q){q.g*=k;q.zm=mal3(q.zm,k);q.zo=mal3(q.zo,k);q.zw*=k}return A}
{const v=N.kern.ausdruck;if(v)N.kern.ausdruck=z=>{const k=g(z.a);return k>0?schwach(v(z),k):null}}

// ══════ Am Kampfende ══════
const neben=(p,q)=>Math.hypot(p.x-q.x,(p.y-q.y)*1.4)<88;
function jubler(b,L){const S=stand(),J=N.jubel;if(!S||J.wunsch||!N.gruppe||N.gruppe.wunsch)return 3;const key=J.stand0().key,sieger=b.finale&&b.finale.winner;S.ende={key,uhr:S.uhr,ohne:false};
 if(b.finale&&b.actors.some(a=>a.surrendered&&a.team!==sieger&&!liegt(a)))return 1;
 if(L.length<2||S.ersatz===key||b.actors.some(a=>a.riemen))return P.voll;const w=wuerfel(b.id+'|feier|'+key),R=L.length===2?L:L.slice(1),paar=R.some((p,i)=>R.some((q,j)=>j>i&&neben(p,q)));
 if(!paar||w>=(L.length===2?P.paar2:P.paar3))return P.voll;S.ende.paar=true;S.ende.ohne=L.length===2;return S.ende.ohne?0:1}
// Fanden sich die beiden doch nicht (kein Platz, keine Hand frei), wird gejubelt wie sonst
function ende(S){const E=S.ende,J=N.jubel;if(!E||!E.ohne||S.uhr-E.uhr<.35)return;E.ohne=false;const Q=J.stand0();if(!paare().length&&Q&&Q.b===S.b&&Q.key===E.key){S.ersatz=E.key;Q.key=undefined}}
// Das Kampfende wartet auf ein Paar wie auf einen Jubel, aber nur, wenn es statt eines Jubels feiert
const haelt=()=>!!(Z&&Z.b===M.s.battle&&Z.ende&&Z.ende.paar&&paare().some(q=>q.L.every(s=>s.a.state==='celebrate')&&(q.fs40??(q.fs40=Z.uhr-Z.ende.uhr))<1));

let aus=null;const stopp=e=>{if(!aus)console.error('FS40 abgeschaltet:',e);aus=e},sicher=(f,sonst)=>function(...x){if(aus)return sonst;try{return f(...x)}catch(e){stopp(e);return sonst}};
{const p0=M.presentationStep;M.presentationStep=function(dt){sicher(takt)(dt);return p0&&p0.apply(this,arguments)};if(p0&&p0.at3)M.presentationStep.at3=p0.at3}
N.regie={P,get aus(){return aus},darf:sicher(darf,false),nimm:sicher(nimm),ruhe:sicher(ruhe,0),frei:sicher(frei,false),zahl:sicher(zahl,0),gesehen:sicher(gesehen,[]),g:sicher(g,1),jubler:sicher(jubler,3),haelt:sicher(haelt,false),stand0:()=>Z,neu(){Z=null},
 dabei:sicher(a=>!!a&&!!M.s.battle&&M.s.battle.actors.length<=60&&g(a)>0,false)};
})();
