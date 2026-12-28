// WAS DIE DATEI TUT: Bühne der Bogenturniere (BOGENTURNIER_FAHRPLAN.md, BS1): self.L4BOGEN. Rahmen für alle fünf Wettbewerbe: Bildstreifen laden, Uhr, Kamera, Pfeile, lose Teile, Sprechblasen, kleine Szenen, Tag, Abend und Nacht.
//   L4BOGEN.buehne(art, {bau(K), zeig(K, runde, tempo), frei()})    meldet einen Wettbewerb an (orchard.js, später rings, village, taxman, drop)
//   L4BOGEN.spiele(el, runde, {tempo:1|2|4, blau:[wer], fertig})    spielt eine Runde aus AT3BOGEN.runde ab
//   L4BOGEN.leiter(el, daten, {schuss, nimm})                       Apfelschuss Schuss für Schuss (steht in orchard.js)
//   L4BOGEN.figur(id)                                               Bildstreifen: Originale, Vito, Stroh, eigene Männer
//   L4BOGEN.leute([{id, g, satz, blau}]) · besetze({nero, harrow, vito}) · leuteFrei()      BS8: echte Leute des Tages (bogenfigur.js), die Originale aus BS4 und wer am Apfel steht. Notausschalter ?bs8=0
// K (für die Wettbewerbe): g Zeichenfläche in Weltpunkten · t Uhr · cam {x, y, z} · sieh(x, y, z, hart) · lauf(function*) · teil(…) · sag(wer, Text, x, y) · schau() sichtbarer Ausschnitt · werk (Pixelwerkzeuge)
// Raster: 2 Bildpunkte je Weltpunkt, z = Punkte des Bildschirms je Weltpunkt (2 normal, 4 beim Treffer), immer ohne Glättung.
// Leistung: Platz einmal vorgezeichnet, höchstens 60 lose Teile, höchstens zwei Szenen zugleich, was außerhalb des Ausschnitts liegt, wird nicht gemalt. Verdeckt oder „Bewegung reduzieren“: Stillstand.
// Nur Bild: rechnet nichts aus, kein Spielstand. Notausschalter ?bs=0 und ?bs1=0. Texte sprache/bogen-orchard-en.json. Bilder aus tools/bs-figuren.cjs.
(function(root){
'use strict';
const D=root.document,SUCH=root.location&&root.location.search||'';if(!D||root.L4BOGEN||/[?&]bs1?=0(?![0-9])/.test(SUCH))return;
const SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',MIT=u=>BASIS+u+(V?'?v='+V:'');
const O='#1f1710',HZ=['#a87a48','#8a6036','#6b4826','#46301b'],SA=['#d8b77c','#cba76a','#bd9759','#a98348'],MAX=60;
const hs=(a,b)=>{let n=Math.imul(a*374761393+b*668265263^0x5bf03635,1274126177);n^=n>>>15;n=Math.imul(n,2246822519);return((n^n>>>13)>>>0)/4294967296};
let ZN=20261227;const zf=()=>{ZN=(ZN*16807)%2147483647;return ZN/2147483647},zw=(a,b)=>a+zf()*(b-a),eins=A=>A[Math.floor(zf()*A.length)];      // nur Darstellung
const kl=(x,a,b)=>x<a?a:x>b?b:x,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)},halb=x=>Math.round(x*2)/2;
const RUHIG=()=>!!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches);

// ══════ Pixelwerkzeuge ══════ alle malen in Weltpunkten auf eine Fläche, deren Maßstab der Aufrufer gesetzt hat
function leinwand(w,h,m){const c=D.createElement('canvas');c.width=w*2;c.height=h*2;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.setTransform(2,0,0,2,0,0);if(m)m(g);return c}
const R=(g,x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(halb(x),halb(y),halb(w),halb(h))};
const schatten=(g,x,y,w,h,a)=>{g.fillStyle='rgba(20,14,8,'+(a||.34)+')';for(let i=-h;i<h;i+=.5){const q=halb(w*Math.sqrt(Math.max(0,1-i*i/(h*h+.1))));g.fillRect(halb(x)-q,halb(y+i),q*2,.5)}};
const text=(g,t,x,y,f,sz,al)=>{g.font=(sz||8)+'px "AT3 Tiny"';g.textAlign=al||'center';g.textBaseline='top';g.fillStyle=f;g.fillText(t,halb(x),halb(y))};
const breite=(g,t,sz)=>{g.font=(sz||8)+'px "AT3 Tiny"';return g.measureText(t).width};
// Schild: Brett mit Rand, Maserung, Nägeln. L = Zeilen, eine Zeile darf [Text, Farbe] sein
function brett(g,x,y,w,h,L,o){o=o||{};R(g,x+1,y+h,w,1.5,'rgba(0,0,0,.35)');R(g,x,y,w,h,O);R(g,x+1,y+1,w-2,h-2,o.g||'#dccb9b');R(g,x+1,y+1,w-2,1,o.hell||'#f0e3ba');R(g,x+1,y+h-2.5,w-2,1.5,o.dunkel||'#b9a472');for(let i=0;i<w*h/60;i++)R(g,x+2+hs(i,x)*(w-8),y+2+hs(i,y)*(h-5),3,.5,o.dunkel||'#c7b485');R(g,x+2,y+2,1,1,O);R(g,x+w-3,y+2,1,1,O);L.forEach((q,i)=>text(g,Array.isArray(q)?q[0]:q,x+w/2+.5,y+2+i*8,Array.isArray(q)?q[1]:o.f||'#2a1a0e'))}
function schild(g,L,mx,y,o){L=[].concat(L);const w=Math.ceil(Math.max(...L.map(t=>breite(g,t))))+9;brett(g,Math.round(mx-w/2),y,w,L.length*8+5,L,o);return w}
function pfahl(g,x,y,h,w){w=w||3;R(g,x-.5,y-h-.5,w+1,h+1,O);R(g,x,y-h,w,h,HZ[1]);R(g,x,y-h,1,h,HZ[0]);R(g,x+w-1,y-h,1,h,HZ[2]);for(let i=0;i<h;i+=7)R(g,x+1,y-h+3+i+hs(i,x|0)*2,1,1,HZ[3])}
function apfel(g,x,y,r,f){r=r||3;const F=f===1?['#8fae3c','#6d8a2a','#c9dc7a']:['#c22a24','#8c1a18','#f07a60'];for(let j=-r;j<=r;j+=.5){const w=Math.sqrt(r*r-j*j+.6);R(g,x-w-.5,y+j,2*w+1,.5,O)}for(let j=-r+.5;j<=r-.5;j+=.5){const w=Math.sqrt((r-.5)*(r-.5)-j*j+.3);R(g,x-w,y+j,2*w,.5,F[0]);R(g,x+w*.35,y+j,w*.65,.5,F[1])}R(g,x-r*.5,y-r*.5,1,1,F[2]);if(r>2.4&&f!==1)R(g,x+.5,y+r*.3,.5,.5,'#f2c48a');R(g,x,y-r-1.5,.5,2,'#3a2616');R(g,x+.5,y-r-1.5,1.5,1,'#5c8a35')}
function butzen(g,x,y){R(g,x-1.5,y-3,3,1,'#c22a24');R(g,x-.5,y-2,1.5,3,'#efe2b0');R(g,x+.5,y-2,.5,3,'#cdbb80');R(g,x-1.5,y+1,3,1,'#c22a24');R(g,x,y-4,.5,1,'#3a2616');R(g,x,y-1,.5,1,'#3a2616')}
// Pfeil: x, y = Spitze (oder Eintrittsstelle), a = Winkel, L = Länge, st = steckt (ohne Spitze), f/f2 Federn
const BLAU=['#4f86c0','#9cc4ea'],ROT=['#c23a2a','#efe6cf'],GELB=['#e8b43a','#efe6cf'];
function pfeil(g,x,y,a,L,o){o=o||{};const cx=Math.cos(a),sy=Math.sin(a),F=o.f||ROT;for(let i=0;i<=L;i+=.5){const px=x-cx*i,py=y-sy*i;R(g,px,py+.5,.5,.5,'#5a3f22');R(g,px,py,.5,.5,'#e0bd84')}for(let i=0;i<5;i+=.5){const px=x-cx*(L-i),py=y-sy*(L-i);R(g,px+sy*1.5,py-cx*1.5,.5,1,F[0]);R(g,px-sy*1.5,py+cx*1.5,.5,1,F[1])}if(!o.st){R(g,x-cx-.5,y-sy-.5,2,1.5,'#8f979d');R(g,x-cx*.5,y-sy*.5-.5,1.5,1,'#dfe5ea')}}
// Fertige Drehungen eines kleinen Bildes, damit fallende Dinge im Raster bleiben
function drehungen(w,n,m){const A=[];for(let i=0;i<n;i++){const c=leinwand(w,w),g=c.getContext('2d',{willReadFrequently:true});g.translate(w/2,w/2);g.rotate(i/n*Math.PI*2);g.translate(-w/2,-w/2);m(g);const d=g.getImageData(0,0,c.width,c.height);for(let k=3;k<d.data.length;k+=4)d.data[k]=d.data[k]>127?255:0;g.putImageData(d,0,0);A.push(c)}return{w,n,mal(g,x,y,a){const i=((Math.round(a/(Math.PI*2)*n)%n)+n)%n;g.drawImage(A[i],halb(x-w/2),halb(y-w/2),w,w)},pixel:w*w*4*n}}

// ══════ Laden ══════
const E={bereit:null,bild:null,wiese:null,F:null,TX:null,pixel:0};
const bildLaden=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error(u));i.src=u});
const holen=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u);return r.json()});
function laden(){return E.bereit||(E.bereit=Promise.all([bildLaden(MIT('leute/orchard.webp')),holen(MIT('leute/orchard.json')),bildLaden(MIT('leute/wiese.webp')),holen(MIT('../sprache/bogen-orchard-en.json')),schrift(),leben()]).then(a=>{E.bild=a[0];E.F=a[1].figuren;E.wiese=a[2];E.TX=a[3];E.pixel=a[0].width*a[0].height}).catch(e=>{E.bereit=null;throw e}))}
// BS11: Szenen, Marotten und Leute am Rand (leben.js); fehlt die Datei oder steht ?bs11=0, bleibt alles wie in BS8
let LEBEN=null;const leben=()=>LEBEN||(LEBEN=/[?&]bs11=0(?![0-9])/.test(SUCH)?Promise.resolve():new Promise(ok=>{const s=D.createElement('script');s.src=MIT('leben.js');s.onload=()=>Promise.resolve(root.L4BOGEN.leben&&root.L4BOGEN.leben.bereit).then(ok,ok);s.onerror=()=>{LEBEN=null;ok()};D.head.appendChild(s)}));
function schrift(){if(!root.FontFace)return null;const L=[['AT3 Tiny','tiny5.woff2'],['AT3 Text','at3-text-vt323.woff']].map(([n,f])=>new FontFace(n,'url('+MIT('../fonts/'+f)+')').load().then(x=>D.fonts.add(x)));return Promise.all(L).catch(()=>{})}
const T=(k,o)=>{let v=E.TX;for(const q of k.split('.'))v=v&&v[q];if(v==null)return'';if(typeof v==='string'&&o)for(const q in o)v=v.split('{'+q+'}').join(o[q]);return v};

// ══════ Figuren ══════ Bild: [x, y, b, h, ax, ay, kx, ky, px, py, pw] in Bildpunkten, k = Kopf, p = Mitte des aufgelegten Pfeils (Weltpunkte)
const NAME={'o:witwe':'witwe','o:merula':'merula','o:gallus':'gallus','o:neffe':'neffe','o:diener':'diener',schuetze:'nero',traeger:'harrow'},MERK={};
// BS8: MEHR = Bildstreifen neben orchard.webp: echte Gladiatoren und Einheimische ('m:12', 'f:3' aus bogenfigur.js), Originale ('o:witwe') und Vito je Verbandsstufe ('vito2') aus BS4. ROLLE = wer eine feste Rolle spielt:
// Die Apfelbühne kennt nur Schützen 'nero', Träger 'harrow' und 'vito', im Spiel stehen dort {nero:'m:12', harrow:'m:14', vito:'vito1'}. folgt = in einer ganzen Runde am Apfel ist es der, der gerade schießt
const MEHR={},ROLLE={};let folgt=null;
function streifen(n,P,bild){const b=(p,i)=>{const A=P[p]||P.steht||P.bereit||P.fest||P.b;return A[((i|0)%A.length+A.length)%A.length]};
 return{id:n,posen:P,hat:p=>!!P[p],n:p=>(P[p]||[]).length,bild:b,kopf(p,i,li){const z=b(p,i);return{x:li?-z[6]:z[6],y:z[7]}},
  mal(g,p,i,x,y,li){const z=b(p,i),X=halb(x),Y=halb(y),im=bild();if(!im)return;if(li){g.save();g.translate(X,Y);g.scale(-1,1);g.drawImage(im,z[0],z[1],z[2],z[3],-z[4]/2,-z[5]/2,z[2]/2,z[3]/2);g.restore()}else g.drawImage(im,z[0],z[1],z[2],z[3],X-z[4]/2,Y-z[5]/2,z[2]/2,z[3]/2)}}}
function figur(id){if(folgt!==null){if(/^[mof]:/.test(id))folgt=id;else if(id==='nero'&&folgt)id=folgt}if(ROLLE[id])id=ROLLE[id];if(MEHR[id])return MEHR[id].f;
 let n=E.F&&(E.F[id]?id:E.F[NAME[id]]?NAME[id]:'nero');if(!n)return null;if(!E.F[n]){if(ROLLE[n])return MEHR[ROLLE[n]].f;if(ROLLE.nero)return MEHR[ROLLE.nero].f;n='richter'}return MERK[n]||(MERK[n]=streifen(n,E.F[n],()=>E.bild))}
// Fehlende Haltungen aus vorhandenen strecken: Jede Figur kann danach ziehen, halten, lösen, nachlegen, gehen
const dehne=(A,n)=>[...Array(n)].map((_,i)=>A[Math.min(A.length-1,Math.floor(i/n*A.length))]);
function voll(P){const Q=Object.assign({},P),r=P.bereit||P.steht||P.fest;if(P.zielt&&!P.zieht){Q.zieht=dehne(P.zielt,10);Q.haelt=[0,1,2].map(()=>P.zielt[P.zielt.length-1])}if(P.zielt||P.zieht){const l=P.los||r;Q.los=l.length<8?dehne(l,8):l;if(!P.holt)Q.holt=dehne(r,6)}if(!P.geht)Q.geht=dehne(r,8);if(P.fest&&P.m1&&!P.zaehlt)Q.zaehlt=P.m1;return Q}
// Eigener kleiner Kern für echte Leute; ohne ihn (?bs8=0, Fehler) bleibt es bei Nero und Harrow
const BS8=!/[?&]bs8=0(?![0-9])/.test(SUCH);let KERN=null,KNR=0,OJ=null;const KW={};
function kern(d){if(!BS8||!root.Worker)return Promise.reject(Error('aus'));if(!KERN){KERN=new Worker(BASIS+'../bogenfigur.js?v='+V);KERN.onmessage=e=>{const q=KW[e.data.nr];delete KW[e.data.nr];if(q)e.data.fehler?q.no(Error(e.data.fehler)):q.ok(e.data);else if(e.data.bild)e.data.bild.close()};KERN.onerror=e=>{for(const k in KW){KW[k].no(Error(e.message||'bogenfigur.js'));delete KW[k]}}}
 return new Promise((ok,no)=>{const nr=++KNR;KW[nr]={ok,no};KERN.postMessage(Object.assign({nr},d))})}
// Bilder umpacken, damit nur im Speicher liegt, was heute gebraucht wird (Grenze 12 MB): F = {Figur:{Haltung:[Zeilen]}} → [neue Zeilen, Leinwand]
function packe(F,bild){const M=new Map,L=[];for(const n in F)for(const p in F[n])for(const z of F[n][p]){const k=z.slice(0,4).join();if(!M.has(k)){const e={z,b:z[2]+1,h:z[3]+1};M.set(k,e);L.push(e)}}
 const B=Math.max(256,Math.min(1536,Math.ceil(Math.sqrt(L.reduce((a,e)=>a+e.b*e.h,0))*1.05/64)*64)),H=new Int32Array(B+1);let Y=0;for(const e of L.sort((p,q)=>q.h-p.h)){let bx=0,by=1e9;for(let x=0;x+e.b<=B+1;x+=2){let y=0;for(let i=x;i<x+e.b&&y<by;i++)if(H[i]>y)y=H[i];if(y<by){by=y;bx=x}}for(let i=bx;i<bx+e.b;i++)H[i]=by+e.h;e.x=bx;e.y=by;Y=Math.max(Y,by+e.h)}
 const c=D.createElement('canvas');c.width=B;c.height=Y;const g=c.getContext('2d');for(const e of L)g.drawImage(bild,e.z[0],e.z[1],e.z[2],e.z[3],e.x,e.y,e.z[2],e.z[3]);const R2={};for(const n in F){R2[n]={};for(const p in F[n])R2[n][p]=F[n][p].map(z=>{const e=M.get(z.slice(0,4).join());return[e.x,e.y].concat(z.slice(2))})}return[R2,c]}
const RAND=['richter','quintus','hund','kraehe','v0','v1','v2','v3','v4','v6','v8'],GAESTE=['witwe','merula','gallus','diener','neffe'];
// Aus orchard.webp nur die Leute dieser Bühne; wen es echt gibt (Schütze, Träger, Vito), der braucht seinen Platzhalter nicht
function grund(art){const N=RAND.concat(art==='orchard'?GAESTE:[],ROLLE.nero?[]:['nero'],art!=='orchard'||ROLLE.vito?[]:['vito'],art!=='orchard'||ROLLE.harrow?[]:['harrow']),k=N.join();if(E.satz===k)return Promise.resolve();if(!E.F0)E.F0=E.F;
 return bildLaden(MIT('leute/orchard.webp')).then(i=>{const F={};for(const n of N)if(E.F0[n])F[n]=E.F0[n];const r=packe(F,i);if(E.bild){if(E.bild.getContext)E.bild.width=E.bild.height=1;else E.bild.src=''}i.src='';for(const n in MERK)delete MERK[n];E.F=r[0];E.bild=r[1];E.pixel=r[1].width*r[1].height;E.satz=k})}
const LEUTEG={},LAEDT={};let RUNDEN=0;
function merke(id,P,im){const e={bild:im,pixel:im.width*im.height};e.f=streifen(id.replace(/^o:/,''),P,()=>e.bild);MEHR[id]=e;return e}
function weg(id){const e=MEHR[id];if(!e)return;delete MEHR[id];if(e.bild&&e.bild.close)e.bild.close();else if(e.bild&&e.bild.getContext)e.bild.width=e.bild.height=1;e.bild=null}
// o = {art, rolle:{nero, harrow, vito}} der nächsten Bühne. Leute holen: [{id:'m:12', g, satz:'schuetze'|'feld'|'traeger', blau}, {id:'o:witwe'}, {id:'vito1'}]. Schon Geholtes bleibt, was nicht in der Liste steht, wird freigegeben. Wer nicht kommt, wird von Nero vertreten
function leute(L,o){const R0=RUNDEN,da=new Set(L.map(q=>q.id));for(const id in MEHR)if(!da.has(id.replace(/^sturz\|/,'')))weg(id);
 return laden().then(()=>Promise.all(L.map(q=>{if(q.g)LEUTEG[q.id]=q;if(MEHR[q.id]&&MEHR[q.id].satz===q.satz)return null;const k=q.id+'|'+(q.satz||'');if(LAEDT[k])return LAEDT[k];
  const p=q.g?kern({id:q.id,g:q.g,satz:q.satz,blau:q.blau?1:0}).then(r=>[r.posen,r.bild]):(OJ||(OJ=holen(MIT('leute/originale.json')).catch(e=>{OJ=null;throw e}))).then(j=>{const n=q.id.replace(/^o:/,'');if(!j.figuren[n])throw Error(q.id);return bildLaden(MIT('leute/'+j.bild[n])).then(i=>{const P={};for(const p in j.figuren[n])if(!/^(zusehen|m2|m3)$/.test(p)&&(p!=='m1'||/^(vito|ausrufer)/.test(n)))P[p]=j.figuren[n][p];const r=packe({n:P},i);i.src='';return[r[0].n,r[1]]})});
  return LAEDT[k]=p.then(r=>{delete LAEDT[k];if(R0!==RUNDEN){if(r[1].close)r[1].close();return}weg(q.id);merke(q.id,voll(r[0]),r[1]).satz=q.satz},e=>{delete LAEDT[k];if(BS8)console.warn('Bogen, Bild von '+q.id+':',e&&e.message||e)})})).then(()=>{besetze(o&&o.rolle||{});return grund(o&&o.art)}))}
function leuteFrei(){RUNDEN++;for(const id in MEHR)weg(id);for(const k in ROLLE)delete ROLLE[k];for(const k in LEUTEG)delete LEUTEG[k];if(KERN){KERN.terminate();KERN=null}for(const k in KW){KW[k].no(Error('zu'));delete KW[k]}
 if(E.bild){if(E.bild.getContext)E.bild.width=E.bild.height=1;else E.bild.src=''}if(E.wiese)E.wiese.src='';Object.assign(E,{bereit:null,bild:null,wiese:null,F:null,F0:null,satz:'',pixel:0});for(const n in MERK)delete MERK[n]}
function besetze(o){for(const k in ROLLE)delete ROLLE[k];for(const k in o)if(o[k]&&MEHR[o[k]])ROLLE[k]=o[k]}
// Stürze von The Drop (BS7 kennt fünf Leute): Eigene und Einheimische kommen aus dem Kern, sobald sie oben stehen, Originale ohne eigene Sturzbilder fallen in ihren vorhandenen Haltungen
function sturzAn(){const X=B7();if(!X||X.bs8)return;X.bs8=1;const f0=X.figur,d0=X.da,b0=X.brauch,E0=id=>{const n=String(id).replace(/^o:/,'');return!!(X.F&&X.F[n])},fremd=id=>/^[mfo]:/.test(id)&&!E0(id)&&(MEHR[id]||LEUTEG[id]);
 X.figur=id=>{if(!fremd(id))return f0(id);const s=MEHR['sturz|'+id];if(s)return s.f;const e=MEHR[id];if(!e)return f0(id);if(!e.sturz){const P=e.f.posen,h=P.froh||P.steht,u=P.flucht||h;e.sturz=streifen(e.f.id,{luft:[h[0],u[0],h[h.length-1]],strampelt:[h[0],h[h.length-1]],haengt:[h[0],h[h.length-1],h[0]],rutscht:[u[0],u[u.length-1]],flach:[h[0]],mist:[(P.steht||P.bereit)[0],u[0],(P.still||P.bereit)[0]]},()=>e.bild)}return e.sturz};
 X.da=id=>fremd(id)?!!MEHR['sturz|'+id]||!LEUTEG[id]||!KERN:d0(id);
 X.brauch=L=>{for(const k in MEHR)if(k.startsWith('sturz|')&&!L.includes(k.slice(6)))weg(k);const R0=RUNDEN;for(const id of L){const q=LEUTEG[id],k='sturz|'+id;if(!q||!KERN||MEHR[k]||LAEDT[k])continue;LAEDT[k]=kern({id,g:q.g,satz:'sturz',blau:q.blau?1:0}).then(r=>{delete LAEDT[k];if(R0!==RUNDEN)r.bild.close();else merke(k,r.posen,r.bild)},()=>{delete LAEDT[k]})}b0(L.filter(id=>!fremd(id)))}}
const B7=()=>root.L4BOGEN&&root.L4BOGEN.bs7;
// Kopfbild für Karten: Ausschnitt um den Kopf, doppelt so groß wie auf dem Platz
function gesicht(id,px,o){o=o||{};const c=D.createElement('canvas'),k=Math.round(px/1.5);c.width=c.height=k;c.className='bo-gesicht';c.style.width=c.style.height=px+'px';const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle=o.grund||'#6d5236';g.fillRect(0,0,k,k);for(let i=0;i<14;i++){g.fillStyle=i%2?'rgba(0,0,0,.09)':'rgba(255,230,180,.06)';g.fillRect((hs(i,3)*k)|0,(hs(i,4)*k)|0,7,1)}g.setTransform(2,0,0,2,0,0);if(o.mal){o.mal(g,k/2);return c}const f=figur(id),q=o.pose||(f.hat('steht')?'steht':f.hat('fest')?'fest':'bereit'),h=f.kopf(q,o.i||0,o.li);g.setTransform(2,0,0,2,0,0);const X=k/4-h.x+(o.dx||0),Y=k/4-h.y+(o.dy||0);f.mal(g,q,o.i||0,X,Y,o.li);if(o.drauf)o.drauf(g,X+h.x,Y+h.y);return c}

// ══════ Licht ══════ Tag hell, Abend warm, Nacht blau; Fackeln werfen einen gestuften Schein
const TON=[[0,'#38426a'],[5.6,'#4a4f78'],[6.6,'#d6b4a6'],[7.8,'#ffffff'],[16.8,'#ffffff'],[18.4,'#ffd9a4'],[19.5,'#d58f78'],[20.6,'#4c5080'],[24,'#38426a']];
const hx=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16));
function ton(h){let i=0;while(i<TON.length-2&&h>TON[i+1][0])i++;const a=TON[i],b=TON[i+1],u=(h-a[0])/(b[0]-a[0]),p=hx(a[1]),q=hx(b[1]);return p.map((v,k)=>Math.round(v+(q[k]-v)*u))}
const dunkel=h=>h<6.6||h>18.9;
let SCHEIN=null;function schein(){if(SCHEIN)return SCHEIN;const N=48,c=D.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');for(let y=0;y<N;y++)for(let x=0;x<N;x++){const r=Math.hypot(x-23.5,y-23.5)/24;if(r<1){const s=Math.floor((1-r)*5+((x+y)&1?.35:-.15));if(s>0){g.fillStyle='rgba(255,'+(196+s*8)+','+(120+s*18)+','+(s*.2)+')';g.fillRect(x,y,1,1)}}}return SCHEIN=c}

// ══════ Eine Bühne im Fenster ══════
const ARTEN={},OFFEN=new Set;let HAND=false;
function auf(el,art,vor){if(!ARTEN[art])throw Error('Bühne fehlt: '+art);const A=(root.L4BOGEN.leben||(a=>a))(ARTEN[art],art);   // BS11: Leben auf dem Festplatz legt sich um die Bühne (leben.js)

 const cv=D.createElement('canvas');cv.className='bo-platz';cv.setAttribute('aria-hidden','true');el.appendChild(cv);const g=cv.getContext('2d',{alpha:false});
 const K={el,cv,g,art,vor:vor||{},t:0,dt:0,W:0,H:0,dpr:1,cam:{x:0,y:0,z:2},ziel:{x:0,y:0,z:2},rand:{o:0,u:0,r:0},stunde:12,grau:0,wackel:0,zu:false,teile:[],blasen:[],laeufe:[],licht:[],mess:{n:0,summe:0,max:0},werk:W,hs,zf,zw,eins,T,figur,tempo:1};
 K.sieh=(x,y,z,hart)=>{K.ziel.x=x;K.ziel.y=y;if(z)K.ziel.z=z;if(hart){if(K.randZiel&&!K.steht)Object.assign(K.rand,K.randZiel);K.steht=1;K.cam.x=x;K.cam.y=y;K.cam.z=K.ziel.z}};
 // sichtbarer Ausschnitt in Weltpunkten (ohne den Teil unter dem Blatt)
 K.schau=()=>{const z=K.cam.z,b=(K.W-K.rand.r)/z,h=(K.H-K.rand.o-K.rand.u)/z;return{x:K.cx,y:K.cy,b,h}};
 K.drin=(x,y,r)=>{const s=K.schau();r=r||0;return x>s.x-r&&x<s.x+s.b+r&&y>s.y-r&&y<s.y+s.h+r};
 K.teil=o=>{if(K.teile.length>=MAX)K.teile.shift();K.teile.push(Object.assign({x:0,y:0,vx:0,vy:0,g:220,boden:1e9,leb:1,b:1,h:1,f:'#fff',t:0},o))};
 K.spritz=(x,y,n,F,k,boden)=>{for(let i=0;i<n;i++){const a=zf()*6.28,q=zw(.3,1)*k;K.teil({x,y,vx:Math.cos(a)*q+k*.35,vy:Math.sin(a)*q*.8-k*.45,f:F[i%F.length],b:i%3?1:1.5,h:i%4?1:1.5,leb:zw(.6,1.5),boden:(boden||y+50)+zw(-3,4)})}};
 K.lauf=(f,o)=>{const it=typeof f==='function'?f(K):f;const l=Object.assign({it},o||{});l.ende=new Promise(ok=>l.fertig=ok);K.laeufe.push(l);return l};
 K.halt=l=>{const i=K.laeufe.indexOf(l);if(i>=0){K.laeufe.splice(i,1);try{l.it.return&&l.it.return()}catch(e){}l.fertig()}};
 K.sag=(wer,t,x,y,o)=>{if(!t||K.stumm&&!(o&&o.laut))return;o=o||{};K.blasen=K.blasen.filter(b=>b.wer!==wer);if(K.blasen.length>1)K.blasen.shift();const Z=umbruch(g,t,o.b||124);K.blasen.push({wer,Z,x,y,t:K.t,bis:K.t+(o.s||1.4+t.length*.055),kopf:o.kopf||0})};
 const mass=()=>{const r=el.getBoundingClientRect(),w=Math.round(r.width)||390,h=Math.round(r.height)||300,d=kl(Math.round((root.devicePixelRatio||1)*2)/2,1,2);if(w!==K.W||h!==K.H||d!==K.dpr){K.W=w;K.H=h;K.dpr=d;cv.width=Math.round(w*d);cv.height=Math.round(h*d);cv.style.width=w+'px';cv.style.height=h+'px';K.neu&&K.neu()}};
 K.mass=mass;
 function kamera(dt){if(K.randZiel){const q=1-Math.exp(-dt*14);for(const k in K.rand){K.rand[k]+=(K.randZiel[k]-K.rand[k])*q;if(Math.abs(K.randZiel[k]-K.rand[k])<1)K.rand[k]=K.randZiel[k]}}const c=K.cam,z=K.ziel,k=1-Math.exp(-dt*(K.eile||6));c.x+=(z.x-c.x)*k;c.y+=(z.y-c.y)*k;if(c.z!==z.z){c.zu=(c.zu||0)+dt;if(c.zu>.05){c.z+=Math.sign(z.z-c.z);c.zu=0}}   /* ganze Stufen 2, 3, 4: nie krumm vergrößert */
  if(K.wackel>0)K.wackel=Math.max(0,K.wackel-dt*3);const b=K.welt||{b:840,h:352},vb=(K.W-K.rand.r)/c.z,vh=(K.H-K.rand.o-K.rand.u)/c.z;
  const um=(m,v,g)=>v>=g?(g-v)/2:kl(m-v/2,0,g-v);K.cx=halb(um(c.x,vb,b.b)+(K.wackel>0?Math.sin(K.t*70)*K.wackel*2:0));K.cy=halb((vh>=b.h?(b.h-vh)/2:kl(c.y-vh/2,0,b.h-vh))+(K.wackel>0?Math.cos(K.t*83)*K.wackel*1.5:0))}
 function takt(dt){K.dt=dt;K.t+=dt;for(const l of K.laeufe.slice()){const r=l.it.next(dt);if(r.done){const i=K.laeufe.indexOf(l);if(i>=0)K.laeufe.splice(i,1);l.fertig(r.value)}}
  for(let i=K.teile.length-1;i>=0;i--){const p=K.teile[i];p.t+=dt;if(p.t>p.leb){K.teile.splice(i,1);continue}if(!p.liegt){p.vy+=p.g*dt;p.x+=p.vx*dt+(p.weh?Math.sin(K.t*3+p.y*.2)*p.weh*dt:0);p.y+=p.vy*dt;if(p.a!=null)p.a+=(p.va||0)*dt;if(p.y>p.boden){p.y=p.boden;if(p.hops&&p.vy>30){p.vy*=-.42;p.vx*=.6;p.hops--;if(p.klang)p.klang()}else{p.liegt=true;if(!p.bleibt)p.leb=Math.min(p.leb,p.t+.5)}}}}
  K.blasen=K.blasen.filter(b=>b.bis>K.t);if(A.takt)A.takt(K,dt);kamera(dt)}
 function mal(){const t0=root.performance.now(),d=K.dpr*K.cam.z,vb=K.W/K.cam.z,vh=K.H/K.cam.z;K.oy=K.cy-K.rand.o/K.cam.z;g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.fillStyle='#3d4a26';g.fillRect(0,0,cv.width,cv.height);g.setTransform(d,0,0,d,-Math.round(K.cx*d),-Math.round(K.oy*d));
  K.aus={x:K.cx-4,y:K.oy-4,b:vb+8,h:vh+8};A.mal(K,g);lichtMalen(vb,vh);if(A.nach)A.nach(K,g);blasenMalen();const m=root.performance.now()-t0;K.mess.n++;K.mess.summe+=m;K.mess.max=Math.max(K.mess.max,m)}
 // Teile zeichnet der Wettbewerb selbst (er weiß, was davor liegt), hier nur die Hilfe
 K.teileMalen=(f)=>{for(const p of K.teile){if(f&&!f(p))continue;if(p.mal)p.mal(g,p);else{g.globalAlpha=p.leb-p.t<.25&&p.weich?.5:1;R(g,p.x,p.y,p.b,p.h,p.f);g.globalAlpha=1}}};
 let lc=null;function lichtMalen(vb,vh){let F=ton(K.stunde);if(K.grau>0){const m=(F[0]+F[1]+F[2])/3*.86;F=F.map((v,i)=>Math.round(v+(m*[.94,.98,1.06][i]-v)*K.grau))}if(F[0]>250&&F[1]>250&&F[2]>250)return;const w=Math.ceil(vb/2),h=Math.ceil(vh/2);if(!lc)lc=D.createElement('canvas');if(lc.width<w||lc.height<h){lc.width=w;lc.height=h}const l=lc.getContext('2d');l.globalCompositeOperation='source-over';l.fillStyle='rgb('+F.join(',')+')';l.fillRect(0,0,w,h);
  if(dunkel(K.stunde))for(const q of K.licht){if(q.an&&!q.an())continue;const r=q.r*(1+.05*Math.sin(K.t*9+q.x)+.03*Math.sin(K.t*23+q.y)),X=(q.x-K.cx-r)/2,Y=(q.y-K.oy-r)/2;if(X>w||Y>h||X+r<0||Y+r<0)continue;l.drawImage(schein(),Math.round(X),Math.round(Y),Math.round(r),Math.round(r))}
  g.save();g.globalCompositeOperation='multiply';g.drawImage(lc,0,0,w,h,K.cx,K.oy,w*2,h*2);g.restore()}
 // Sprechblasen: bleiben im sichtbaren Ausschnitt und weichen allem aus, was A.sperre nennt (Apfel, Träger, Ziel)
 function blasenMalen(){const s=K.schau(),SP=A.sperre?A.sperre(K):[],weg=[];for(const b of K.blasen){const q=typeof b.x==='function'?b.x():[b.x,b.y],w=Math.ceil(Math.max(...b.Z.map(t=>breite(g,t))))+9,h=b.Z.length*8+6,frei=(X,Y)=>![...SP,...weg].some(r=>X<r.x+r.b&&X+w>r.x&&Y<r.y+r.h&&Y+h>r.y);
   if(q[0]<s.x-6||q[0]>s.x+s.b+6||w>s.b-4)continue;let X=kl(q[0]-w*.35,s.x+3,s.x+s.b-w-3),Y=kl(q[1]-h-7,s.y+3,s.y+s.h-h-4),ok=false;for(const[dx,dy]of[[0,0],[-w*.4,0],[w*.3,0],[0,-14],[-w*.7,-6],[-w*.7,14],[w*.6,-6],[0,-30],[-w*.5,-30],[-w*.8,30]]){const x=kl(X+dx,s.x+3,s.x+s.b-w-3),y=kl(Y+dy,s.y+3,s.y+s.h-h-4);if(frei(x,y)&&!(q[0]>x-2&&q[0]<x+w+2&&q[1]+8>y&&q[1]+8<y+h)){X=x;Y=y;ok=true;break}}if(!ok)continue;
   X=halb(X);Y=halb(Y);weg.push({x:X-2,y:Y-2,b:w+4,h:h+8});R(g,X-1,Y,w+2,h,O);R(g,X,Y-1,w,h+2,O);R(g,X,Y,w,h,'#f6ecd0');R(g,X,Y+h-1,w,1,'#d8c79a');if(q[1]>Y+h-2){const sx=kl(q[0],X+5,X+w-7);for(let i=0;i<5;i++){R(g,sx-i*.5-.5,Y+h+i,6-i,1,O);R(g,sx-i*.5,Y+h+i-1,5-i,1,'#f6ecd0')}}b.Z.forEach((t,i)=>text(g,t,X+w/2+.5,Y+3+i*8,'#24140a'))}}
 let raf=0,letzt=0,still=false;const bild=n=>{raf=0;if(K.zu)return;if(!el.isConnected){K.frei();return}const dt=letzt?Math.min(.05,(n-letzt)/1000):.016;letzt=n;if(!HAND&&!D.hidden&&!K.ruht/* BS8: Standbild, solange die Leute wechseln */){mass();if(RUHIG()&&!K.wichtig){if(!still){takt(.016);mal();still=true}}else{still=false;takt(dt*K.tempo);mal()}}raf=root.requestAnimationFrame(bild)};
 K.schritt=dt=>{mass();takt(dt);mal()};K.einBild=()=>{still=false};
 K.frei=()=>{if(K.zu)return;K.zu=true;if(raf)root.cancelAnimationFrame(raf);for(const l of K.laeufe.slice())K.halt(l);OFFEN.delete(K);if(A.frei)A.frei(K);cv.width=cv.height=1;cv.remove();if(!OFFEN.size){SCHEIN=null}};
 mass();A.bau(K);OFFEN.add(K);kamera(1);raf=root.requestAnimationFrame(bild);
 // Schauen und antippen: ziehen verschiebt den Ausschnitt, ein kurzer Tipp fragt den Wettbewerb
 let z0=null;cv.addEventListener('pointerdown',e=>{z0={x:e.clientX,y:e.clientY,cx:K.cam.x,cy:K.cam.y,weit:0};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
 cv.addEventListener('pointermove',e=>{if(!z0)return;const dx=e.clientX-z0.x,dy=e.clientY-z0.y;z0.weit=Math.max(z0.weit,Math.hypot(dx,dy));if(z0.weit>7&&!K.gebannt){K.vonHand=K.t+5;const b=K.welt,s=K.schau();K.sieh(kl(z0.cx-dx/K.cam.z,s.b/2,b.b-s.b/2),kl(z0.cy-dy/K.cam.z,s.h/2,b.h-s.h/2),K.ziel.z,true)}});
 cv.addEventListener('pointerup',e=>{const w=z0&&z0.weit;z0=null;if(w!=null&&w<=7&&A.tipp){const r=cv.getBoundingClientRect();A.tipp(K,K.cx+(e.clientX-r.left)/K.cam.z,K.oy+(e.clientY-r.top)/K.cam.z)}});cv.addEventListener('pointercancel',()=>{z0=null});
 return K}
function umbruch(g,t,b){const W=t.split(' '),Z=[];let z='';for(const w of W){const q=z?z+' '+w:w;if(z&&breite(g,q)>b){Z.push(z);z=w}else z=q}if(z)Z.push(z);return Z}

// ══════ Szenen ══════ am längsten nicht gesehene zuerst, nie zweimal in einer Minute, höchstens zwei zugleich (Regie nach MV11)
function regie(K,DEFS,o){o=o||{};const L={};let pause=o.erst||1.2;const an=[];K.szene=n=>{const d=DEFS.find(x=>x.n===n);if(d)start(d)};K.szenenHalt=()=>{for(const a of an.splice(0))K.halt(a.l)};K.szenenAn=()=>an.map(a=>a.d.n);K.szenenZahl=0;
 function start(d){L[d.n]=K.t;K.szenenZahl++;const a={d,l:K.lauf(d.f)};a.l.ende.then(()=>{const i=an.indexOf(a);if(i>=0)an.splice(i,1)});an.push(a)}
 return dt=>{if(K.ernst||K.gespannt)return;pause-=dt;if(pause>0||an.length>=2)return;const M=DEFS.filter(d=>(L[d.n]==null||K.t-L[d.n]>=62)&&!an.some(a=>a.d.art===d.art)&&(!d.wenn||d.wenn(K)));if(!M.length){pause=1;return}const w=d=>(L[d.n]==null?-1e4:L[d.n])+(K.drin(d.x,d.y,20)?-3e4:0)+zf()*400;const S=M.map(d=>[w(d),d]).sort((a,b)=>a[0]-b[0]);start(S[0][1]);pause=zw(1.6,3.4)}}
function*warte(s){while(s>0)s-=yield}

const W={R,leinwand,schatten,text,breite,brett,schild,pfahl,apfel,butzen,pfeil,drehungen,hs,kl,sanft,halb,zf,zw,eins,warte,regie,gesicht,O,HZ,SA,BLAU,ROT,GELB,dunkel};
root.L4BOGEN={
 buehne(art,o){ARTEN[art]=o},
 // BS8: In der Apfelrunde ist der Schütze immer der, der dran ist, und ein wiederholter Pfeil (Lucan, vorher) wird davor gezeigt. Viele Schüsse laufen schneller, damit keine Runde weit über 80 Sekunden dauert
 spiele(el,runde,o){o=o||{};let K=null,zu=false,mal=1,tempo=o.tempo||1;const apfel=runde.art==='orchard';if(apfel){runde=Object.assign({},runde,{schuesse:runde.schuesse.reduce((L,s)=>L.concat(s.vorher?[Object.assign({},s,{tot:0,teil:null},s.vorher,{vorher:null}),s]:[s]),[])});mal=Math.max(1,Math.min(3,runde.schuesse.length*4.6/72))}
  const w=laden().then(()=>{if(zu)return;sturzAn();folgt=apfel?'':null;K=auf(el,runde.art,{runde,opt:o,stunde:o.stunde});K.tempo=tempo*mal;return Promise.resolve(ARTEN[runde.art].zeig(K,runde,o.tempo||1)).then(()=>{if(apfel)folgt=null;o.fertig&&!zu&&o.fertig()})});return{warte:w,buehne:()=>K,tempo(n){tempo=n;if(K)K.tempo=n*mal},zu(){zu=true;if(apfel)folgt=null;if(K)K.frei()}}},
 figur,laden,T,werk:W,auf,holz:HZ,
 leute,leuteFrei,besetze,sturzAn,   // BS8: echte Gladiatoren, Einheimische, Originale und Vito laden, in Rollen stellen, freigeben
 stand:()=>({offen:OFFEN.size,pixel:E.pixel+Object.values(MEHR).reduce((n,e)=>n+e.pixel,0),mehr:Object.keys(MEHR),buehnen:[...OFFEN]}),wiese:()=>E.wiese,
 hand(an){HAND=!!an},   // für Werkzeuge und Tests: die Uhr läuft nur noch über K.schritt(dt)
 saat(n){ZN=n}};
})(typeof self!=='undefined'?self:this);
