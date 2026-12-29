// WAS DIE DATEI TUT: Kampfeditor 3D: lässt den Kampf aus dem Anker der Adresse laufen (#a={s:[[{t Typ,n Anzahl,k Können,w Wesen,r Rüstung,g Güte,h Helm,b Gürtel,u Umhang,a Waffe,s Schild}],[…]],p Platz,nr Kampfnummer}, Regeln in kampf3d-wahl.js).
// · Waffe und Schild (KE2) stehen am Mann (p.waffe, p.schild) für den Rechenkern und an der Figur (m.waffe, m.schild) für das Bild. Wo der Schild ist, sagt der Rechenkern, auch wenn er im Sand liegt.
// · Gemischte Trupps (KE1): Wer was trägt, rechnet kampf3d-wahl.js aus der Kampfnummer. Große Kämpfe haben höchstens MISCHBILD verschiedene Figuren aus gemischten Trupps, danach wiederholt sich die Ausrüstung. Der Umhang ist nur Bild und wird hier gerechnet, der Kampf merkt nichts davon.
// · Lädt Figur, Bewegung, Verstand, Wunden und Arena aus figur3d-stand/ (neuester Stand von prototypes/figur3d/, nichts davon ist hier noch einmal gebaut).
// · Gerechnet wird auf mehreren Kernen (schlacht.js): Das Feld ist in Streifen geteilt, je Kern einer. Ist ein Streifen entschieden, ziehen die Übrigen dorthin, wo noch gekämpft wird.
// · Schafft das Gerät die Rechnung nicht in echtem Tempo, läuft der Kampf langsamer, aber flüssig: Zwischen zwei gerechneten Schritten wird weich überblendet. Kein Schritt wird ausgelassen.
// · Echte Wunden (kleine Kämpfe bis 12 Leute): Jeder Mann hat seine KD9WUNDEN, gefüttert aus dem Rechenkern (Feld L.leib). Schnitte, Stümpfe und liegende Stücke kommen aus dem Ordner der Wunden, neue von selbst. Große Kämpfe behalten die Flecken. Aus mit ?wunden=0. Offene Schlagadern spritzen im Herzschlag (KD9d2-2, W.flug). Vorarbeit gegen den Ruck beim ersten Kopf (KD9c4-4) aus mit ?vorarbeit=0.
(async function(){
'use strict';
const D=document,$=i=>D.getElementById(i),ORT=new URL('figur3d-stand/',location.href).href,Q=new URLSearchParams(location.search),ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches,HANDY=matchMedia('(pointer:coarse)').matches;
const sage=(t,k)=>{$('ansage').innerHTML='';$('ansage').append(t);if(k){const s=D.createElement('small');s.textContent=k;$('ansage').append(s)}};
const zu=()=>{if(parent!==window)parent.postMessage({at3:'kampf3d',zu:1},location.origin);else location.href='kampf3d-editor.html'+location.search+location.hash};
$('zurueck').onclick=zu;addEventListener('keydown',e=>{if(e.key==='Escape')zu()});
let AN;try{AN=JSON.parse(decodeURIComponent(location.hash.slice(3)));if(!AN.s[0].length||!AN.s[1].length)throw 0}catch(e){sage('Keine Aufstellung','Zurück zum Editor');return}
const neu=nr=>{history.replaceState(null,'',location.pathname+location.search+'#a='+encodeURIComponent(JSON.stringify({...AN,nr})));location.reload()};
$('noch').onclick=()=>neu(AN.nr);$('anders').onclick=()=>neu(1+Math.floor(Math.random()*999999));
try{
const ST=await(await fetch(ORT+'stand.json?t='+Date.now())).json(),url=f=>ORT+f+'.js?v='+ST.hash,skript=u=>new Promise((ok,nein)=>{const s=D.createElement('script');s.src=u;s.async=false;s.onload=ok;s.onerror=()=>nein(Error(u+' fehlt'));D.head.appendChild(s)});
const LEUTE=await(await fetch(ORT+'editor-leute.json?v='+ST.hash)).json();
// ══════ Aufstellung ══════
const X=K3DWAHL,AB=await(await fetch(ORT+'angebot.json?v='+ST.hash)).json();AN.s=AN.s.map(L=>L.slice(0,X.TRUPPS).map(q=>({...X.trupp(q,AB),t:q.t/* unbekannter Typ: wie bisher der erste */})));
const ZAHL=AN.s.map(L=>L.reduce((a,q)=>a+q.n,0)),GES=ZAHL[0]+ZAHL[1],GROSS=Math.max(...ZAHL),GRUBE=AN.p==='grube'?GROSS<=10:AN.p==='feld'?false:GROSS<=6&&GES<=11,KLEIN=GES<=12,ECHT=KLEIN&&!!ST.wunden&&Q.get('wunden')!=='0',reihen=GRUBE?6:Math.max(1,Math.min(18,Math.ceil(Math.sqrt(GROSS*1.6)))),spalten=Math.ceil(GROSS/reihen);
if(!GRUBE)window.FELD={x:Math.min(960,Math.max(420,spalten*44+350)),z:Math.min(540,Math.max(240,reihen*26+95))};
let s0=(AN.nr*48271+11)>>>0;const wurf=()=>{s0=(s0+0x6D2B79F5)|0;let t=Math.imul(s0^s0>>>15,1|s0);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
await skript(url(GRUBE?'arena/welt':'arena/feld'));
await Promise.all(['../data.js','../guertel-art.js','../figur/ruestung.js','../figur/teile.js'].map(f=>skript(f+'?v=418e1148')).concat([...ST.seite,...(ECHT?ST.wunden:[])].map(f=>skript(url(f)))));
const A=ARENA,B=KD4SCHLACHT,N=B.ZAHLEN,OB=B.GL.length*9;
// ── Arena auf eigenem Kern bauen ──
const kern=(L,rest)=>{const w=new Worker(URL.createObjectURL(new Blob(['self.FELD='+JSON.stringify(window.FELD||null)+';importScripts('+L.map(u=>JSON.stringify(u)).join(',')+');\n'+rest],{type:'text/javascript'})));return w};
const bau=new Promise((ok,nein)=>{const w=kern([GRUBE?'arena/welt':'arena/feld',...ST.bau].map(url),'onmessage=()=>postMessage('+(GRUBE?'AR_BAU':'AR_FELD')+'())');w.onmessage=e=>{ok(e.data);w.terminate()};w.onerror=e=>nein(Error(e.message));w.postMessage(0)});
// ══════ Kerne ══════ starten, während die Seite noch lädt (KD9c4-4)
const wunsch=+Q.get('kerne')||0,KERNE=Math.max(1,Math.min(wunsch||Math.min(6,(navigator.hardwareConcurrency||4)-1),...ZAHL,Math.ceil(GES/6))),W=[];
const CODE=`let S=null;onmessage=e=>{const d=e.data;try{if(d.start){S=KD4SCHLACHT(d.start);postMessage({ok:1})}else if(d.nimm){S.nimm(d.nimm);postMessage({ok:1})}else if(d.gib)postMessage({pakete:S.gib(d.gib)});else if(d.jubel){S.jubel();postMessage({ok:1})}else{const t=performance.now(),b=S.schritt(d.fremd);b.ms=performance.now()-t;b.entgleist=S.entgleist||0;postMessage(b,[b.nr.buffer,b.w.buffer])}}catch(x){postMessage({fehler:String(x&&x.message||x)})}}`;
const frage=(k,d)=>new Promise((ok,nein)=>{const w=W[k];w.onmessage=e=>e.data.fehler?nein(Error('Kern '+(k+1)+': '+e.data.fehler)):ok(e.data);w.onerror=e=>nein(Error('Kern '+(k+1)+': '+e.message));w.postMessage(d)}),alle=f=>Promise.all(W.map((_,k)=>f(k)));
for(let k=0;k<KERNE;k++)W.push(kern([GRUBE?'arena/welt':'arena/feld',...ST.kern].map(url),CODE));
const KERNEDA=alle(k=>frage(k,{start:{saat:AN.nr+k*977,genau:KLEIN,leib:ECHT,platz:GRUBE?{}:{tor:[[-A.XB+18,0],[A.XB-18,0]],rand:1}}}));
KERNEDA.catch(()=>{});/* gemeldet wird es unten beim Warten */
// ── Figuren ── je Trupp höchstens drei Fassungen, in kleinen Kämpfen jeder sein eigener Mann (dann wechselt auch die Hautfarbe mit Anstrengung und Blutverlust)
const FARBE=['#4a78a8','#a5443a'],NACKT={brutus:1,rufus:1},TEILE=Object.keys(KD4SCHADENWERTE.RUESTUNG.teile),WESEN=Object.keys(KD4VERSTANDWERTE.wesen),netze=new Map(),MANN=[];
const figur=(q,T,team,v,eigen)=>{const k=[q.t,T.r&&T.r.id,T.h&&T.h.id,T.b&&T.b.id,T.u&&T.u.id,T.a&&T.a.id,T.s&&T.s.id,team,v,eigen].join();if(!netze.has(k)){const a=structuredClone((LEUTE.typen[q.t]||Object.values(LEUTE.typen)[0]).f[v]);a.cloth=FARBE[team];if(T.r)a.panzer=X.bild(T.r);else a.nackt=!!NACKT[q.t];if(T.h)a.helm=X.bild(T.h);if(T.b)a.guertel=X.bild(T.b);if(T.u)a.umhang=MG.mantles[T.u.stufe-1];if(T.a&&T.a.id!=='gladius')a.waffe=T.a.id;if(T.s)a.schild={def:T.s.id,q:2,team};const m=F3.baue(a),NA=m.netz.namen;/* Rock, Schurz und Helmbusch in der Farbe der Seite, sonst gleichen sich zwei Reihen in Metall */for(const n of['rock','lende','busch'])if(NA&&NA[n]){const F=m.netz.farben,i=NA[n]-1;F[i]=F3.reihe(FARBE[team],F3.dunkel(FARBE[team],.3),.12)}netze.set(k,{m,masse:KD3MASSE(T.u?ohneTuch(m):m)})}return netze.get(k)};
// Der Umhang (Gruppe 11 in umhang.js) zählt nicht zum Körper, sonst wäre ein Mann mit Umhang für die Physik dicker
const ohneTuch=m=>{const V=m.netz.V,B=F3.BREIT,W=[];for(let i=0;i<V.length;i+=B)if(V[i+15]!==11)for(let j=0;j<B;j++)W.push(V[i+j]);return{...m,netz:{...m.netz,V:W}}};
// Wer trägt was? In großen Kämpfen teilen sich die gemischten Trupps MISCHBILD Figuren nach ihrer Größe: Jede kostet den Grafikchip rund 2 MB
const MISCHBILD=40,GEMISCHT=AN.s.flat().filter(X.gemischt).reduce((a,q)=>a+q.n,0),TRAGEN=AN.s.map((L,t)=>L.map((q,i)=>X.stuecke(AB,q,AN.nr,t+'/'+i,!X.gemischt(q)?1:KLEIN?q.n:Math.min(q.n,Math.max(1,Math.floor(q.n*MISCHBILD/GEMISCHT))))));
const pause=()=>new Promise(r=>setTimeout(r));let fertig=0;
for(let t=0;t<2;t++){const L=[];AN.s[t].forEach((q,k)=>{const Z=TRAGEN[t][k];for(let i=0;i<q.n;i++)L.push([q,i,Z[i%Z.length],X.gemischt(q)?i%Z.length:i])});/* mischen, damit die Trupps nicht in Blöcken stehen */for(let i=L.length-1;i>0;i--){const j=Math.floor(wurf()*(i+1));[L[i],L[j]]=[L[j],L[i]]}
 const R=Math.min(reihen,L.length);for(let i=0;i<L.length;i++){const[q,,T,j]=L[i],f=figur(q,T,t,j%3,KLEIN?t+'-'+i:0),sp=Math.floor(i/R),inR=Math.min(R,L.length-sp*R),z=(i%R-(inR-1)/2)*(GRUBE?50:52)+(sp&1?14:0)+(wurf()-.5)*10,x=(GRUBE?46:95)+sp*(GRUBE?40:44)+(wurf()-.5)*10,nr=t*100+i;
  MANN.push({nr,team:t,m:f.m,L:null,p:{nr,team:t,mann:f.masse,stufe:q.k,ruestung:X.schutz(T,TEILE),...X.haende(T),verstand:{wesen:q.w==='zufall'||!WESEN.includes(q.w)?[WESEN[Math.floor(wurf()*WESEN.length)]]:[q.w]},x:t?x:-x,z:z+(GRUBE?222:0),blick:t?-Math.PI/2:Math.PI/2,saat:1+Math.floor(wurf()*1e6),haengt:(f.m.B.haengt||[]).map(h=>({...h}))}});
  if(++fertig%8===0){sage('Sie ziehen sich an …',fertig+' von '+GES);await pause()}}}
const M=new Map(MANN.map(q=>[q.nr,q]));
// ── Umhänge ── nur Bild: je gerechnetem Schritt ein Schritt Tuch. Wer nicht mehr gerechnet wird, dessen Tuch bleibt liegen
const TUCH=MANN.filter(q=>q.m.B.umhang);for(const q of TUCH)q.tuch=new F3.Umhangtuch(q.m.B);let tuchMs=0;
const wehe=b=>{if(!TUCH.length)return;const t0=performance.now(),WE=KD3WERTE,t=b.nr/60;for(const q of TUCH){const d=b.men.get(q.nr);if(!d)continue;const s0=(q.nr+3)*1.317%6.283,w=d.L.raus==='tot'?0:WE.leben.wind*(.6+.4*Math.sin(t*.53+s0*.2))*(1+.7*Math.sin(t*1.9+s0)*Math.sin(t*3.7+s0*.5));q.tuchA=q.tuchB;q.tuchB=q.tuch.schritt({...B.auf(d.w,d.o).skelett,rock:d.L.leben.rock},1/60,[w*.9,-w*.12,w*.45],WE.welt.boden);q.tuchA||=q.tuchB}tuchMs+=(performance.now()-t0-tuchMs)*.08};
const tuchBild=q=>{const a=q.tuchA,b=q.tuchB;if(q.zurRuhe||u>=1||a===b)return b;const z=new Float32Array(b.length);for(let i=0;i<z.length;i++)z[i]=a[i]+(b[i]-a[i])*u;return z};
// ── Echte Wunden ── nur Bild. Geht bei einem Mann etwas schief, bekommt er wieder Flecken, der Kampf läuft weiter
const ALLEW=[],neuW=(q,m)=>{const W=KD9WUNDEN(m),malt=W.malt;/* blaue Flecken nur auf Haut, nicht auf Blech und Haar. Löcher und Risse in der Rüstung bleiben unter laufendem Blut zu sehen */W.malt=function(k,s,...x){if(s===this.S.blau&&this.klasse(k)!=='haut'||q.gemalt&&this.nass.has(k)&&q.spur.netz.maske[k]>2)return;malt.call(this,k,s,...x)};W.alle=ALLEW;W.wand=A.kontakt;return W};if(ECHT)for(const q of MANN)ALLEW.push(q.W=neuW(q,q.m));
const ohneW=(q,e)=>{console.warn('Wunden von '+q.nr+': '+(e&&e.message||e));const i=ALLEW.indexOf(q.W);if(i>=0)ALLEW.splice(i,1);q.W=null;q.wFehler=String(e&&e.message||e)};
// Wer nicht mehr gerechnet wird, blutet trotzdem aus: Blut, Druck und Puls gehen wie in innen.js weiter, sonst spritzte es aus ihm ewig gleich stark
const blutetAus=I=>{const KR=I.WERTE.kreislauf,dt=1/60,eil=1+KR.pulsBlutung*(I.puls-KR.puls[0])/120;let f=0;for(const w of I.wunden){w.alter+=dt;f+=w.rate*Math.exp(-w.alter/w.gerinnt)*I.druck*eil*(1-w.aussen+w.aussen*(w.verband?KR.verband:I.halt&&I.halt.teil===w.teil?KR.zudruecken:1))}I.blut=Math.max(0,I.blut-f*dt);const ziel=I.tot?0:Math.min(I.druck,F3.glatt((I.blut-KR.druck[0])/(KR.druck[1]-KR.druck[0])));I.druck+=(ziel-I.druck)*(1-Math.exp(-dt/(I.tot?.8:1.1)))};
// Tropfen aus offenen Schlagadern in die Teilchenliste der Arena, zwischen zwei Schritten weich wie die Männer
const spritzt=n=>{if(!K)return n;const s=(1-Math.min(1,u))/60;for(const W of ALLEW){if(!W.flug||!W.flug.length)continue;const F=s?W.flug.filter(q=>q.t>=s).map(q=>({...q,t:q.t-s,p:[q.p[0]-q.v[0]*s,q.p[1]-q.v[1]*s,q.p[2]-q.v[2]*s]})):W.flug;
 W.flugpunkte.call({flug:F},(x,y,z,t)=>{const p=A.bild(x,y,z);if(p[0]<K.kx||p[1]<K.ky||p[0]>K.kx+K.b||p[1]>K.ky+K.h||(n+1)*6>AUS.length)return;aus6[0]=Math.floor(p[0]);aus6[1]=Math.floor(p[1]);aus6[2]=A.tiefe(x,y,z)+.5;aus6[3]=NR['tropfen'+t];AUS.set(aus6,n*6);n++})}return n},aus6=new Float32Array(6);
const wunden=b=>{if(!ALLEW.length)return;const t0=performance.now();for(const q of MANN){if(!q.W||!q.b)continue;const d=b.men.get(q.nr),W=q.W;try{
  if(d){q.lage=W.lage(B.auf(d.w,d.o));if(d.L.leib)q.I=B.leib(q.I,d.L.leib,q.p.mann)}else if(q.I)blutetAus(q.I);
  for(const s of W.stuecke||[])s.vor=s.ruht?null:{R:{...s.L.R},O:{...s.L.O}};try{W.schritt(1/60,q.lage,q.I||null)}catch(e){/* eine Wundform verrechnet sich: Seine übrigen Wunden behält er. Gemeldet wird es einmal */if(!q.wFehler){q.wFehler=String(e&&e.message||e);console.warn('Wunde bei '+q.nr+': '+(e&&e.stack||e))}if(!W.figur)throw e}
  for(const t of W.tropfen.splice(0))if(t.da)S.blut(t.p[0],t.p[2],1.1);/* schon gelandet */else if(b.nr%2)S.spritz(t.p[0],t.p[1],t.p[2],0,-8,0,1);
  for(const s of W.stuecke||[])if(s.prall){const[x,,z,k]=s.prall;s.prall=null;S.staub(x,z,Math.round(Math.max(2,Math.min(9,k/60))),Math.max(.45,Math.min(1,k/500)));S.kuhle(x,z,5,3,0,1)}}catch(e){ohneW(q,e)}}
 wundMs+=(performance.now()-t0-wundMs)*.08};
// Dellen, Schnitte und Löcher im Blech (F3.getroffen) auf den Mann mit den echten Wunden übertragen, bis KD8h1-3 beide von selbst eins sind. Beide haben dieselbe Farbtafel, darum genügt es, die geänderten Punkte und das verbeulte Netz zu übernehmen
const delle=q=>{const s=q.spur;if(!s||!s.narben||!q.W)return;const W=q.W;try{W.oeffne();q.gemalt??=new Map();
  const t=W.n.tb,t0=q.m.netz.tb,t1=s.netz.tb,MA=s.netz.maske,G=q.gemalt;W.offen=false;for(let k=0,o=0;k<MA.length;k++,o+=4){if(!MA[k]||!t[o+3])continue;const c=t1[o]*256+t1[o+1];if(G.get(k)===c)continue;/* was die Wunde selbst gemalt hat, geht vor. Blut wischt der neue Hieb weg */if(!W.nass.has(k)&&t[o]*256+t[o+1]!==(G.has(k)?G.get(k):t0[o]*256+t0[o+1]))continue;W.nass.delete(k);t[o]=t1[o];t[o+1]=t1[o+1];t[o+2]=t1[o+2];G.set(k,c);W.merk(k)}
  Object.assign(W.netz,{V:s.netz.V,maske:MA,stand:s.netz.stand})}catch(e){ohneW(q,e)}};
// Fliegende Stücke zwischen zwei Schritten weich überblenden, wie die Männer
const stuecke=(q,f)=>{for(const s of q.W.stuecke||[]){let z=s;if(s.vor&&f<1){const R={...s.L.R},O={...s.L.O};for(const b of s.K)for(const n of[b.n,...Object.keys(b.kn)]){const r=s.vor.R[n],o=s.vor.O[n];if(!r||!o)continue;R[n]=R[n].map((a,i)=>F3.lerp(r[i],a,f));O[n]=F3.lerp(o,O[n],f)}z=Object.create(s,{L:{value:{...s.L,R,O}}})}s.W.figur.stueck9=z}return KD9STUECK.leute(q.W)};
// ── Vorarbeit (KD9c4-4) ── sonst ruckt der erste abgetrennte Kopf: Während der Kampf lädt, trennt sie unsichtbar an einer Wegwerf-Fassung Kopf und Arm ab. Danach sammelt sie je Mann die Hautpunkte des Kopfs, im Kampf nur in Bildern, in denen Zeit übrig ist. Nur mit echten Wunden
const VOR={fertig:!ECHT||!window.KD9VORARBEIT||Q.get('vorarbeit')==='0',probe:0,laengste:0,ms:0},VORG=VOR.fertig?null:(function*(){yield*KD9VORARBEIT.probe(MANN[0].m,m=>neuW({},m));VOR.probe=1;for(const q of MANN)if(q.W){yield*KD9VORARBEIT.haut(q.m);if(q.W)q.W.oeffne();yield}VOR.haut=1;for(const q of[MANN[GES-1],MANN[0]])yield*KD9VORARBEIT.uebe(q.m,m=>neuW({},m))})();
const vorarbeit=ms=>{if(VOR.fertig)return;const t0=performance.now();let t=t0;try{do{VOR.fertig=!!VORG.next().done;const t1=performance.now();if(VOR.probe)VOR.laengsteImKampf=Math.max(VOR.laengsteImKampf||0,t1-t);VOR.laengste=Math.max(VOR.laengste,t1-t);t=t1}while(!VOR.fertig&&t-t0<ms)}catch(e){VOR.fertig=true;console.warn('Vorarbeit: '+(e&&e.stack||e))}VOR.ms+=t-t0};
const probe=(async()=>{while(!VOR.fertig&&!VOR.probe){vorarbeit(8);await pause()}})();
// ── Bild ──
const cv=$('bild'),MK=$('marken'),mk=MK.getContext('2d'),C0=F3CHIP(cv);let VOLK={b:48,h:88,ax:24,ay:83,bilder:[],stoffe:[]};
if(GRUBE){sage('Die Ränge füllen sich …');await pause();let i=0;window.kd2Mann=()=>F3.baue(structuredClone(LEUTE.volk[i++%LEUTE.volk.length]));VOLK=AR_LEUTE()}
sage('Der Sand wird geharkt …');const BAU=await bau,C=ARCHIP(C0),NR=C.lade(BAU,VOLK),S=AR_SANDKERN(BAU,NR),V=GRUBE?AR_VOLK(NR):null,AUS=new Float32Array(6*(ECHT?12500:4000));
const dpr=Math.min(3,devicePixelRatio||1),KW=KD4KAMPFWERTE,stufen=GRUBE?KW.kamera.stufen:[1,2,3,4,5],bueh=$('buehne');let BB=0,HB=0,R=null;const groesse=()=>{BB=Math.round(bueh.clientWidth*dpr);HB=Math.round(bueh.clientHeight*dpr);R=KD4REGIE({b:BB,h:HB,ruhig:ruhig||!KLEIN,WERTE:{kamera:{...KW.kamera,stufen:GRUBE?stufen:stufen.filter(z=>z>=Math.max(1,Math.min(3,Math.round(HB*.5/A.H))))/* hochkant nicht als schmaler Streifen */,viele:GRUBE?KW.kamera.viele:1e9},wucht:KW.wucht}});if(hand)R.hand(hand)};
let hand=null,K=null;addEventListener('resize',groesse);groesse();
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();aus=true;sage('Dem Grafikchip ging die Luft aus','Weniger Leute oder „Noch einmal“')});
await KERNEDA;
{const P=W.map(()=>[]);for(let t=0;t<2;t++){const L=MANN.filter(q=>q.team===t).sort((a,b)=>a.p.z-b.p.z||a.nr-b.nr);L.forEach((q,i)=>P[Math.floor(i*KERNE/L.length)].push(q.p))}await alle(k=>frage(k,{nimm:P[k]}))}
// ══════ Rechnen ══════ immer ein paar Schritte voraus, alle Kerne im Gleichschritt
const bilder=[];let aus=false,ende=null,schrittNr=0,rate=30,rechenMs=0,tempo=+Q.get('tempo')||1,wechsel=0,entgleist=0;const ORTE=new Map(),VORAUS=4;
const warte=()=>new Promise(r=>setTimeout(r,4));
async function rechne(){let nachher=0;while(!aus){if(bilder.length>=VORAUS){await warte();continue}const t0=performance.now();let fremd=null;if(KERNE>1){const f=[];for(const[n,p]of ORTE)f.push(n,p[0],p[1]);fremd=Float32Array.from(f)}
  const T=await alle(k=>frage(k,{fremd}));schrittNr++;const b={men:new Map(),taten:[],ev:[],da:[0,0],nr:schrittNr};let ms=0;for(const t of T){ms=Math.max(ms,t.ms);for(let i=0;i<t.nr.length;i++){const o=i*N,n=t.nr[i];b.men.set(n,{w:t.w,o,L:t.L[i]});if(t.L[i].fest||t.L[i].raus)ORTE.delete(n);else ORTE.set(n,[t.w[o+OB],t.w[o+OB+2]])}b.taten.push(...t.taten);b.ev.push(...t.ev);b.da[0]+=t.da[0];b.da[1]+=t.da[1]}
  entgleist=T.reduce((a,t)=>a+t.entgleist,0);bilder.push(b);rechenMs+=(ms-rechenMs)*.08;const d=performance.now()-t0;rate+=(1000/Math.max(d,1)-rate)*.06;
  if(!ende&&(!b.da[0]||!b.da[1])){ende=b.ende={sieger:!b.da[0]&&!b.da[1]?-1:b.da[0]?0:1,zeit:schrittNr/60,da:b.da};if(ende.sieger>=0)await alle(k=>frage(k,{jubel:1}))}
  if(ende&&++nachher>420)return;
  // Wer in seinem Streifen fertig ist, hilft, wo der eigenen Seite am meisten fehlt
  if(!ende&&KERNE>1&&schrittNr%20===0)for(let k=0;k<KERNE;k++){const t=T[k];if(!t.frei.length)continue;const team=t.da[0]?0:1;let z=-1,zw=-1e9;T.forEach((q,j)=>{if(j===k||!q.da[1-team])return;const w=q.da[1-team]-q.da[team]-Math.abs(j-k)*.5;if(w>zw){zw=w;z=j}});if(z<0)continue;const{pakete}=await frage(k,{gib:t.frei.slice(0,12)});if(pakete.length){wechsel+=pakete.length;T[z].da[team]+=pakete.length;await frage(z,{nimm:pakete})}}}}
// ══════ Zeigen ══════
let zeit=0,u=1,wundMs=0,letzt=performance.now(),fps=60,malMs=0,lauf=0,blutN=0;const MAXBLUT=KLEIN?99:HANDY?30:80;
const einspielen=b=>{lauf=b.nr/60;for(const[n,q]of b.men){const m=M.get(n);m.a=m.b?{w:m.b.w,o:m.b.o}:q;m.b=q;if(q.L.spuren)m.spuren=q.L.spuren;m.L=q.L;if(q.L.fest)m.zurRuhe=1}wehe(b);wunden(b);for(const[n,...w]of b.taten){if(w.length>7&&M.get(w[7])?.W)continue;/* tropft und spritzt schon aus der echten Wunde */S[n](...w)}
 for(const e of b.ev){if(e.r&&F3.getroffen){const m=M.get(e.auf);if(!m.W||Object.keys(m.p.ruestung).length)/* ohne Rüstung schneidet die echte Wunde selbst in den Stoff */try{m.spur=F3.getroffen(m.spur||m.m,e.r);delle(m)}catch(x){}}if(V&&e.was==='treffer'&&e.joule>25)V.ruf({t:zeit,x:e.p[0],z:e.p[2],stark:Math.min(1.2,.3+e.joule/90),art:e.ab||e.tot?'schreck':'jubel'})}S.schritt(1/60);
 $('zaehler').innerHTML='<span class="bl">'+b.da[0]+'</span> gegen <span class="ro">'+b.da[1]+'</span>';if(b.ende)schluss(b.ende);return b.ev};
const schluss=e=>{const n=['Blau','Rot'];sage(e.sieger<0?'Keiner steht mehr':n[e.sieger]+' gewinnt','nach '+Math.round(e.zeit)+' Sekunden, '+(e.sieger<0?'alle liegen':e.da[e.sieger]+' von '+ZAHL[e.sieger]+(e.da[e.sieger]===1?' steht noch':' stehen noch')))};
// Blut auf der Haut: ein eigenes Farbbild je Verwundetem. In großen Kämpfen gröbere Stufen und höchstens MAXBLUT Bilder, sonst läuft der Speicher voll
let blutDran=0,farbZeilen=1;const mitBlut=new Set();for(const m of new Set(MANN.map(q=>q.m)))farbZeilen+=m.netz.farben.length;const blut=()=>{for(let i=0;i<MANN.length;i++){const q=MANN[blutDran=(blutDran+1)%MANN.length];if(q.W||!q.spuren||!q.L||!q.sichtbar)continue;const st=q.spuren.map((_,j)=>q.L.stufen[j]||0).map(s=>KLEIN?s:s-s%3),g=q.spur||q.m,k=st.join()+(g.narben?'#'+g.narben.stand:'');if(k===q.blutK&&g===q.blutG)continue;if(!q.blut&&blutN>=MAXBLUT)continue;if(!KLEIN&&!mitBlut.has(q.m)){/* jede blutende Figur braucht eigene Farbzeilen */const z=q.m.netz.farben.length+3;if(farbZeilen+z>C0.TAFEL)continue;farbZeilen+=z;mitBlut.add(q.m)}const alt=q.blut;q.blut=KD4BLUT(g,'m'+q.nr+'/',0,st,q.spuren);q.blutK=k;q.blutG=g;if(alt&&alt!==q.blut){C0.vergiss(alt);KD4BLUT.raus&&KD4BLUT.raus(alt)}else if(!alt)blutN++;return}};
const misch=new Float32Array(N);
function bild(){const leute=[],orte=[],liegt=[];blut();
 const ka=K;for(const q of MANN){if(!q.b)continue;const b=q.b,a=q.a,x=b.w[b.o+OB],y=b.w[b.o+OB+1],z=b.w[b.o+OB+2],p=A.bild(x,y,z);q.px=p;if(q.W&&q.W.stuecke)liegt.push(...stuecke(q,u));if(!q.L.raus&&!q.L.fest)if(q.L.was!=='flieht')orte.push([x,-30,z]);q.sichtbar=!ka||p[0]>ka.kx-70&&p[0]<ka.kx+ka.b+70&&p[1]>ka.ky-60&&p[1]<ka.ky+ka.h+90;if(!q.sichtbar)continue;
  let w=b.w,o=b.o;if(!q.zurRuhe&&u<1&&a.w!==b.w){for(let i=0;i<N;i++)misch[i]=a.w[a.o+i]+(b.w[b.o+i]-a.w[a.o+i])*u;w=misch;o=0}const f=B.auf(w,o);q.kopf=f.skelett.O.kopf;
  leute.push({m:q.W?q.W.figur:q.blut||q.spur||q.m,P:{skelett:f.skelett,waffe:f.waffe,...(f.schild?{schild:f.schild}:{}),miene:q.L.miene,leben:{...q.L.leben,...(KLEIN?{}:{haut:0}),...(q.tuch?{umhang:tuchBild(q)}:{})},weg:q.W?KD9STUMPF.weg(q.W,q.L.weg):q.L.weg},dreh:0,welt:null})}
 leute.push(...liegt);
 if(!KLEIN&&orte.length>8)for(const c of[0,2]){/* ein paar Ausreißer ziehen die Kamera nicht weg */const L=orte.map(p=>p[c]).sort((a,b)=>a-b),k=Math.floor(L.length*.08);for(const p of orte)p[c]=Math.max(L[k],Math.min(L[L.length-1-k],p[c]))}
 return{leute,orte}}
function marken(){const z=K.zoom,b=MK.width,h=MK.height;mk.clearRect(0,0,b,h);if(GES<=2)return;for(const q of MANN){if(!q.sichtbar||!q.kopf||q.L.raus)continue;const p=A.bild(...q.kopf),x=Math.round(p[0]-K.kx),y=Math.round(p[1]-K.ky)-21;mk.fillStyle='#17110c';mk.fillRect(x-3,y-1,7,3);mk.fillRect(x-2,y+2,5,1);mk.fillRect(x-1,y+3,3,1);mk.fillStyle=q.team?'#e2604a':'#6fb0e2';mk.fillRect(x-2,y,5,1);mk.fillRect(x-1,y+1,3,1);mk.fillRect(x,y+2,1,1)}}
C.sand([{x:0,y:0,b:A.B,h:A.H,d:(()=>{const n=A.B*A.H,d=new Uint8Array(n*4);for(let i=0;i<n;i++){d[i*4]=S.M[i];d[i*4+1]=S.G[i];d[i*4+2]=S.F[i];d[i*4+3]=255}return d})()}]);
function zeige(dt){let ev=[];zeit+=dt;
 if(tempo>0&&!(KLEIN&&R.stockt())){const v=Math.min(60*tempo,Math.max(1,rate*.96));u+=dt*v*(bilder.length>=VORAUS-1?1.04:bilder.length?1:.9);while(u>=1&&bilder.length){u-=1;ev.push(...einspielen(bilder.shift()))}if(u>1)u=1}
 const{leute,orte}=bild();if(hand)R.hand(hand);const q=R.schritt(dt,orte.length?orte:MANN.filter(m=>m.b).map(m=>[m.b.w[m.b.o+OB],-30,m.b.w[m.b.o+OB+2]]),ev);
 const auf=(v,m)=>Math.min(m,Math.ceil(v/32)*32),b=auf(q.b,A.B),h=auf(q.h,A.H),kx=Math.max(0,Math.min(A.B-b,q.kx)),ky=Math.max(0,Math.min(A.H-h,q.ky)),zs=q.zoom/dpr;
 if(cv.width!==b||cv.height!==h){cv.width=MK.width=b;cv.height=MK.height=h}const l=Math.max(0,Math.round((BB/dpr-b*zs)/2)),o=Math.max(0,Math.round((HB/dpr-h*zs)/2));for(const c of[cv,MK]){c.style.width=b*zs+'px';c.style.height=h*zs+'px';c.style.transform='translate('+(l||-(q.kx-kx)*zs)+'px,'+(o||-(q.ky-ky)*zs)+'px)'}K={kx,ky,b,h,zoom:q.zoom};
 C.sand(S.geaendert());let n=V?V.bild(zeit,1,AUS):0;n=spritzt(S.teile(AUS,n));C.male({b,h,kx,ky,leute,teile:AUS,anzahl:n,t:zeit,zeigen:true});marken();return leute.length}
let gemalt=0,messT=0;function schleife(t){if(aus)return;const roh=(t-letzt)/1000,dt=Math.min(.1,Math.max(.001,roh));letzt=t;fps+=(1/dt-fps)*.05;const t0=performance.now();try{gemalt=zeige(dt)}catch(e){fehler(e);return}const mal=performance.now()-t0;malMs+=(mal-malMs)*.05;if(!VOR.fertig)vorarbeit(mal<9?3:.5);
 if(t-messT>400){messT=t;$('mess').textContent=(tempo?'Tempo '+Math.round(Math.min(tempo,rate*.96/60)*100)+' %':'Pause')+' · '+Math.round(fps)+' Bilder/s · '+Math.round(lauf)+' s'}requestAnimationFrame(schleife)}
const fehler=e=>{aus=true;console.error(e);sage('Das ging nicht',String(e&&e.message||e))};
// ══════ Bedienung ══════
D.querySelectorAll('[data-tempo]').forEach(b=>b.onclick=()=>{tempo=+b.dataset.tempo;D.querySelectorAll('[data-tempo]').forEach(q=>q.setAttribute('aria-pressed',q===b))});
const mitte=()=>hand||{x:K.kx+K.b/2,y:K.ky+K.h/2,zoom:K.zoom},setzHand=q=>{const b=BB/q.zoom/2,h=HB/q.zoom/2,k=(v,r,m)=>r*2>=m?m/2:Math.max(r,Math.min(m-r,v));hand={x:k(q.x,b,A.B),y:k(q.y,h,A.H),zoom:q.zoom};$('folgt').setAttribute('aria-pressed','false')},naher=d=>{if(!K)return;const q=mitte(),i=stufen.reduce((a,s,j)=>Math.abs(s-q.zoom)<Math.abs(stufen[a]-q.zoom)?j:a,0);setzHand({...q,zoom:stufen[Math.max(0,Math.min(stufen.length-1,i+d))]})};
$('plus').onclick=()=>naher(1);$('minus').onclick=()=>naher(-1);$('folgt').onclick=()=>{hand=null;R.frei();$('folgt').setAttribute('aria-pressed','true')};
const F=new Map();let weit=0;bueh.addEventListener('pointerdown',e=>{F.set(e.pointerId,[e.clientX,e.clientY]);bueh.setPointerCapture(e.pointerId);weit=0});
bueh.addEventListener('pointermove',e=>{const a=F.get(e.pointerId);if(!a||!K)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];if(F.size===1&&!hand&&Math.hypot(dx,dy)<6)return;F.set(e.pointerId,[e.clientX,e.clientY]);if(F.size===1){const q=mitte();setzHand({...q,x:q.x-dx*dpr/q.zoom,y:q.y-dy*dpr/q.zoom})}else{const[p,q]=[...F.values()],w=Math.hypot(p[0]-q[0],p[1]-q[1]);if(!weit)weit=w;if(w>weit*1.3){naher(1);weit=w}else if(w<weit/1.3){naher(-1);weit=w}}});
for(const n of['pointerup','pointercancel'])bueh.addEventListener(n,e=>{F.delete(e.pointerId);weit=0});let radT=0;bueh.addEventListener('wheel',e=>{e.preventDefault();if(e.timeStamp-radT<120)return;radT=e.timeStamp;naher(e.deltaY<0?1:-1)},{passive:false});
const ergebnis=()=>['3D-Kampf '+ZAHL.join(' gegen ')+', Kampfnummer '+AN.nr,'Stand '+ST.commit+' vom '+ST.datum.slice(0,16).replace('T',' '),ende?(ende.sieger<0?'Keiner':['Blau','Rot'][ende.sieger])+' gewinnt nach '+Math.round(ende.zeit)+' s, '+ende.da.join(' zu ')+' stehen':'läuft noch, '+Math.round(lauf)+' s',Math.round(fps)+' Bilder/s, Zeichnen '+malMs.toFixed(1)+' ms, Rechnen '+rechenMs.toFixed(1)+' ms je Schritt auf '+KERNE+(KERNE===1?' Kern':' Kernen')+(ALLEW.length?', Wunden '+wundMs.toFixed(1)+' ms':'')+(TUCH.length?', Umhänge '+tuchMs.toFixed(1)+' ms':'')+', Tempo '+Math.round(Math.min(1,rate*.96/60)*100)+' %',navigator.userAgent].join('\n');
$('kopie').onclick=()=>{navigator.clipboard.writeText(ergebnis()).then(()=>{$('kopie').textContent='Kopiert'},()=>prompt('Ergebnis',ergebnis()));setTimeout(()=>{$('kopie').textContent='Ergebnis kopieren'},1800)};
window.PROBE={vorarbeit:VOR,get stand(){return{ende,schrittNr,fps,malMs,rechenMs,wundMs,tuchMs,farbZeilen,figuren:netze.size,rate,KERNE,wechsel,entgleist,gemalt,blutN,da:MANN.filter(q=>q.L&&!q.L.raus).length,K}},hand:q=>q?setzHand(q):$('folgt').onclick(),ergebnis,M};
rechne().catch(fehler);while(bilder.length<2&&!aus)await warte();await probe;if(!aus){sage('');PROBE.start=performance.now();requestAnimationFrame(t=>{letzt=t;schleife(t)})}
}catch(e){console.error(e);sage('Das ging nicht',String(e&&e.message||e))}
})();
