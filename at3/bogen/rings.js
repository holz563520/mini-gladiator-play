// WAS DIE DATEI TUT: Ten Rings, die Zielscheibe (BOGENTURNIER_FAHRPLAN.md, BS6). Meldet sich bei L4BOGEN (buehne.js) als 'rings' an und spielt eine Runde aus AT3BOGEN.runde('rings', …) ab. Rechnet nichts aus.
//   Worauf man schaut: die große Scheibe (Pfeile nah an der Mitte). Wer vorn liegt: der goldene Wimpel auf dem höchsten Balken. Je Schütze ein Kopf und ein Balken, jeder Pfeil ist ein Klotz in der Höhe seiner Ringe.
//   x, y eines Schusses sind Meter um die Mitte (ein Ring = 3 cm), wert = Ringe. Ein Pfeil mit vorher:{x, y} (Regel „nochmal“) wird erst gezeigt, vom Richter gezogen, dann fliegt der gültige.
//   Dauer bei Tempo 1: 40 bis 80 s für 2 bis 12 Schützen (je Pfeil 10,5 s geteilt durch die Zahl der Schützen, höchstens 4,5 s). Hochkant liegt die Bahn in die Tiefe, quer von links nach rechts.
//   Gemeinsames für BS6 liegt hier als L4BOGEN.b6 (Texte, Farben, Kopfkarten, Wiese, Sand, Heu, Leute, Schießhaltung, Fackeln): village.js braucht darum diese Datei vor sich.
//   Das Porträt auf der Scheibe ist der vergrößerte Kopf der Originalfigur v1 (Regel 22: nichts Gemaltes); derselbe Mann steht in der ersten Reihe.
// Leistung: Platz einmal vorgezeichnet (1,3 MB) und bei frei() zurückgegeben, höchstens 60 lose Teile, zwei Szenen zugleich. Notausschalter ?bs=0, ?bs6=0. Texte sprache/bogen-rings-en.json.
(function(root){
'use strict';
const B=root.L4BOGEN,D=root.document,SUCH=root.location&&root.location.search||'';if(!B||B.b6||/[?&]bs6=0(?![0-9])/.test(SUCH))return;
const SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
const W=B.werk,{R,schatten,text,breite,brett,schild,pfahl,pfeil,leinwand,hs,kl,sanft,halb,zf,zw,eins,warte,O,HZ,SA,BLAU}=W,figur=B.figur;

// ══════ Gemeinsames für beide Bühnen (B.b6) ══════
let TX=null,TXL=null;
const txt=()=>TXL||(TXL=fetch(BASIS+'../sprache/bogen-rings-en.json'+(V?'?v='+V:'')).then(r=>{if(!r.ok)throw Error('bogen-rings-en.json');return r.json()}).then(j=>{TX=j}).catch(e=>{TXL=null;throw e}));
const TT=k=>{let v=TX;for(const q of k.split('.'))v=v&&v[q];return v==null?'':v};
// Farben: die eigenen blau (der zweite hellblau), Fremde nach ihrer Figur, sonst reihum. [Feder, zweite Feder]
const BLAU2=['#7fd0e0','#ffffff'],FEST={witwe:['#3a3340','#c23a2a'],merula:['#d2702a','#efe6cf'],gallus:['#4f8f42','#e8d46a'],neffe:['#8a4fb0','#f0d0f4'],diener:['#b9b4a0','#5d5a4e']};
const REIHE=[['#c23a2a','#efe6cf'],['#e8b43a','#7a4a12'],['#2f9a8a','#d8f0e0'],['#d86a9a','#fff0f4'],['#efe6cf','#8a2a1e'],['#7a5a34','#e8d46a'],['#5a6a2c','#e8f0b0'],['#e0863a','#3a2616'],['#8f979d','#24140a'],['#a03068','#f0c23e'],['#3f4a9a','#f0c23e'],['#1f1710','#e8b43a']];
function farben(wer,blau){const F={},frei=REIHE.slice();let b=0;const eigen=w=>blau.includes(w)||String(w).startsWith('m:');
 for(const w of wer)if(eigen(w))F[w]=b++?BLAU2:BLAU;
 for(const w of wer)if(!F[w]){const f=figur(String(w)),c=f&&f.id!=='nero'&&FEST[f.id];if(c&&!Object.values(F).includes(c))F[w]=c}
 for(const w of wer)if(!F[w])F[w]=frei.shift()||REIHE[0];return{F,eigen}}
const ruhe=f=>f.hat('bereit')?'bereit':f.hat('steht')?'steht':'fest';
// Kopfkarte: Kopf der Figur im Rahmen, unten ein Streifen in der Farbe der Federn; eigene tragen eine weiße Kerbe (Farbe nie allein)
function karte(id,F,eigen){const f=figur(String(id)),p=f.hat('still')?'still':ruhe(f),h=f.kopf(p,0,false);return leinwand(14,18,g=>{R(g,0,0,14,18,O);R(g,.5,.5,13,13.5,'#d9c79a');R(g,.5,.5,13,1,'#efe2b8');for(let i=0;i<5;i++)R(g,1+hs(i,7)*9,2+hs(i,9)*10,3,.5,'#c4b081');
  g.save();g.beginPath();g.rect(.5,.5,13,13.5);g.clip();f.mal(g,p,0,7-h.x,8.5-h.y,false);g.restore();R(g,.5,14,13,3.5,F[0]);R(g,.5,14,13,1,F[1]);R(g,.5,16.5,13,1,'rgba(0,0,0,.25)');if(eigen){R(g,5,14.5,4,2.5,'#fff');R(g,6,15,2,1.5,F[0])}})}
// Wiese: der Ausschnitt des echten Spielfelds, gespiegelt aneinandergelegt, damit nirgends eine Naht entsteht
function wiese(g,b,h){const wi=B.wiese(),w=wi.width,q=wi.height;g.save();for(let Y=0,j=0;Y<h*2;Y+=q,j++)for(let X=0,i=0;X<b*2;X+=w,i++){g.setTransform(i&1?-1:1,0,0,j&1?-1:1,i&1?X+w:X,j&1?Y+q:Y);g.drawImage(wi,0,0)}g.restore()}
// Sand in vier Tönen mit ausgefranstem Rand; drin(x, y) sagt, wo
function sand(g,x0,y0,x1,y1,drin,s){for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){if(!drin(x+hs(y>>2,s)*5-2.5,y+hs(x>>2,s+1)*5-2.5))continue;const n=hs(x,y+77+s),m=hs(x>>3,(y>>2)+s);R(g,x,y,1,1,n>.94?SA[3]:n>.8?SA[2]:m>.55?SA[1]:SA[0]);if(!drin(x,y+3)&&n>.4)R(g,x,y,1,1,'#7d6a35')}
 for(let i=0;i<(x1-x0)*(y1-y0)/260;i++){const x=x0+hs(i,s+3)*(x1-x0),y=y0+hs(i,s+4)*(y1-y0);if(drin(x-4,y-3)&&drin(x+6,y+3)){R(g,x,y,3,1,SA[3]);R(g,x+1,y+1,3,.5,'#e4c78f');if(i%5===0){R(g,x-3,y+2,2,1,'#8d8878');R(g,x-3,y+1.5,1.5,.5,'#c3beac')}}}}
const STROH=['#f0d98a','#e2c56a','#c9a24a','#a47d34'];
function ballen(g,x,y,w,h,s){R(g,x-.5,y-.5,w+1,h+1,O);for(let j=0;j<h;j++)for(let i=0;i<w;i+=1.5){const n=hs((i*2+s*31)|0,j+s*17);R(g,x+i,y+j,1.5,1,j>h-3?(n>.5?STROH[3]:STROH[2]):n>.82?STROH[3]:n>.5?STROH[2]:n>.16?STROH[1]:STROH[0])}
 for(const q of[.28,.72]){R(g,x+w*q,y,1,h,'#6b4826');R(g,x+w*q+1,y,.5,h,'#f6e6a8')}for(let i=0;i<w/5;i++)R(g,x+hs(i,s)*w,y+h-.5,.5,2+hs(i,s+2)*2,STROH[1+(i&1)])}
function strauch(g,cx,cy,w,h,n,s){const F=['#4d7a35','#3b6229','#5f8f42','#2e4d20'];for(let i=0;i<n;i++){const a=hs(i,s)*6.28,q=Math.sqrt(hs(i,s+1)),x=cx+Math.cos(a)*q*w,y=cy+Math.sin(a)*q*h;R(g,x,y,5,4,F[(i+(y>cy+h*.3?1:0))%4]);if(i%5===0)R(g,x+1,y,2,1,'#86b45a')}}
function blumen(g,x0,y0,b,h,n,s){for(let i=0;i<n;i++){const x=x0+hs(i,s)*b,y=y0+hs(i,s+1)*h,c=['#f6ecd0','#f0c23e','#d86a9a','#9cc4ea'][i&3];R(g,x,y+1,.5,2,'#4d6b2a');R(g,x-.5,y,1.5,1,c);R(g,x,y-.5,.5,.5,'#fff')}}
function grasrand(g,x0,y0,b,h,n,s){for(let i=0;i<n;i++){const x=x0+hs(i,s)*b,y=y0+hs(i,s+1)*h;R(g,x,y,.5,2.5,i%2?'#4d6b2a':'#7f9c46');R(g,x+1,y+.5,.5,2,'#5f7d33')}}
function fass(g,X,Y,F){schatten(g,X,Y+1,8,2.5);R(g,X-7,Y-18,14,19,O);R(g,X-6.5,Y-17.5,13,18,'#6f4826');R(g,X-6.5,Y-17.5,3,18,'#8a5e34');R(g,X+3.5,Y-17.5,3,18,'#523418');for(let i=0;i<4;i++)R(g,X-3+i*2.5,Y-16+hs(i,X)*9,.5,5,'#523418');R(g,X-6.5,Y-13,13,1.5,'#55585e');R(g,X-6.5,Y-4,13,1.5,'#55585e');R(g,X-6.5,Y-13,13,.5,'#8f979d');for(let i=0;i<5;i++)pfeil(g,X-4.5+i*2.3,Y-14,1.5+(hs(i,4)-.5)*.2,13+hs(i,3)*4,{st:1,f:F||BLAU})}
// Leute: stehen nie ganz still (Atem, Blick); a = {f, x, y, p, i, li, ruhe, ph, gast}
function leute(K){const L=K.leute={};return(n,f,x,y,o)=>L[n]=Object.assign({n,f:figur(f),x,y,p:null,i:0,ph:zf()*9,li:false,ruhe:ruhe(figur(f))},o)}
function mann(K,g,a){if(a.weg||a.x<K.aus.x-40||a.x>K.aus.x+K.aus.b+40||a.y<K.aus.y-10||a.y>K.aus.y+K.aus.h+70)return;const p=a.p||a.ruhe,n=a.f.n(p);let i=a.i;if(!a.p){const t=(K.t+a.ph)*(a.gast?1.1:1.6);i=n>2?[0,1,2,3,2,1][(t|0)%6]%n:(t|0)%n}schatten(g,a.x,a.y+1,11,3);a.f.mal(g,p,i,a.x,a.y+(a.dy||0),a.li);if(a.drauf)a.drauf(g,a)}
function leuteTakt(K){for(const n in K.leute){const a=K.leute[n];if(a.bis&&K.t>a.bis){a.p=null;a.bis=null;a.takt=0;a.i=0;a.dy=0}if(a.takt)a.i=((K.t+a.ph)/a.takt|0);if(a.hupf)a.dy=-Math.abs(Math.sin((K.t+a.ph)*9))*a.hupf}}
const gaeste=(K,p,s,o)=>{for(const n in K.leute){const a=K.leute[n];if(!a.gast||!a.f.hat(p))continue;a.p=p;a.i=(zf()*3)|0;a.bis=K.t+s+zf()*.5;a.takt=p==='jubel'?.17+zf()*.08:0;a.hupf=p==='jubel'&&o?o:0}};
// Schießen: ziehen und halten bis zum Lösen (T Sekunden), danach lösen und sich freuen oder ärgern
function*zielen(a,T){const f=a.f;let u=0;if(f.hat('zieht')){const z=Math.min(.75,T*.62);while(u<z){u+=yield;a.p='zieht';a.i=Math.min(9,(u/z*10)|0)}while(u<T){u+=yield;a.p='haelt';a.i=(u*9|0)%3}}else{const p=f.hat('zielt')?'zielt':f.hat('winkt')?'winkt':ruhe(f),n=f.n(p),z=Math.min(.5,T*.5);while(u<T){u+=yield;a.p=p;a.i=Math.min(n-1,(u/z*(n-1))|0)}}}
function*danach(a,T,gut){const f=a.f;let u=0;if(f.hat('los')){const z=Math.min(.36,T*.5);while(u<z){u+=yield;a.p='los';a.i=Math.min(7,(u/z*8)|0)}}const p=gut>0&&f.hat('froh')?'froh':gut<0&&f.hat('flucht')?'flucht':gut<0&&f.hat('traurig')?'traurig':null;while(u<T){u+=yield;if(p){a.p=p;a.i=(u*6|0)%f.n(p);a.dy=gut>0?-Math.abs(Math.sin(u*10))*3:0}else if(u>.3){a.p=null;a.i=0}}a.p=null;a.i=0;a.dy=0}
const abschuss=a=>({x:a.x+(a.li?-22:22),y:a.y-20});
// Fackeln: tags Rauch, im Dunkeln Flamme; Lichter für K.licht
function fackeln(K,g,L){const an=W.dunkel(K.stunde);for(const f of L){if(!K.drin(f[0],f[1],50))continue;const x=f[0]+1,y=f[1]-26;R(g,x-2.5,y-3,5,4,O);R(g,x-2,y-2.5,4,3,'#6b4826');if(an){const w=Math.sin(K.t*11+f[0]),q=Math.sin(K.t*17+f[1]);R(g,x-2.5,y-7,5,4.5,'#c8501e');R(g,x-1.5+w*.6,y-10,3.5,4,'#e88a2a');R(g,x-1,y-7,2.5,3.5,'#f8d060');R(g,x-.5+w,y-12+q,1.5,3,'#e88a2a');R(g,x-.5,y-5.5,1,2,'#fff6d0')}else{R(g,x-1.5,y-4,3,1.5,'#2a2018');for(let i=0;i<2;i++){const u=(K.t*.3+f[0]*.1+i*.5)%1;R(g,x-.5+Math.sin(u*9+i)*2,y-5-u*14,1.5,1.5,'rgba(120,112,98,'+(.5-u*.5).toFixed(2)+')')}}}}
const lichter=L=>L.map(f=>({x:f[0]+1,y:f[1]-30,r:96}));
// Wimpelleine von (x0, y0) nach (x1, y1), flattert
function leine(K,g,x0,y0,x1,y1,s){if(!K.drin((x0+x1)/2,(y0+y1)/2,Math.abs(x1-x0)/2+20))return;const F=[['#b23c2a','#8a2a1e'],['#d8b04a','#a88030'],['#3f6f9a','#2c5274'],['#5f8f42','#456c2e']],b=x1-x0,wi=1+.6*Math.sin(K.t*.35+s);for(let i=0;i<=b;i++)R(g,x0+i,y0+(y1-y0)*i/b+Math.sin(i/b*3.14)*7,1,.5,'#e8dcb4');const n=Math.round(b/13);for(let i=1;i<n;i++){const u=i/n,x=x0+u*b,y=y0+(y1-y0)*u+Math.sin(u*3.14)*7+.5,c=F[(i+s)%4];for(let k=0;k<6;k++){const w=Math.sin(K.t*4+i+k*.5+s)*k*.25*wi;R(g,x-3+k*.5+w,y+k,6-k,1,c[0]);R(g,x+1-k*.2+w,y+k,Math.max(.5,2-k*.3),1,c[1])}}}
// Der vorgezeichnete Platz, nur der sichtbare Teil; außerhalb geht die Wiese weiter
let RAND=null,RN=0;
function grund(K,g,pl,b,h){const a=K.aus;if(a.x<0||a.y<0||a.x+a.b>b||a.y+a.h>h){if(!RAND)RAND=leinwand(64,64,q=>{q.setTransform(1,0,0,1,0,0);q.drawImage(B.wiese(),-180,-130)});for(let X=Math.floor(a.x/64)*64;X<a.x+a.b;X+=64)for(let Y=Math.floor(a.y/64)*64;Y<a.y+a.h;Y+=64)if(X<0||Y<0||X+64>b||Y+64>h)g.drawImage(RAND,X,Y,64,64)}
 const x=Math.max(0,a.x|0),y=Math.max(0,a.y|0),w=Math.min(b-x,Math.ceil(a.b)+2),q=Math.min(h-y,Math.ceil(a.h)+2);if(w>0&&q>0)g.drawImage(pl,x*2,y*2,w*2,q*2,x,y,w,q)}
const stapel=(K,k)=>{const A=TT(k);if(!Array.isArray(A))return A;const m=K.spruch[k]||(K.spruch[k]=[]);if(!m.length)m.push(...A.map((_,i)=>[zf(),i]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]));return A[m.pop()]};
const kopfOrt=a=>{const h=a.f.kopf(a.p||a.ruhe,0,a.li);return[a.x+h.x,a.y+h.y-9]};
const spricht=(K,n,k,o)=>{const a=K.leute[n];if(a&&!a.weg)K.sag(n,stapel(K,k),()=>kopfOrt(a),0,o)};
// Hund Refund und Krähen aus den Bildstreifen von BS1
function hundMalen(K,g,H){if(H.weg)return;const f=figur('hund');let i=H.p;if(H.geht)i=H.schnell?13+((K.t*9|0)&1):(K.t*8|0)&3;else if(H.p===9)i=9+((K.t*.7|0)&1)+((K.t/4|0)%3===1?2:0);else if(H.p===5)i=5+((K.t*3|0)&1);f.mal(g,'b',i,H.x,H.y,H.li);if(H.maul){const s=H.li?-1:1;pfeil(g,H.x+s*22,H.y-10,H.li?3.14:0,12,{st:1,f:H.maul})}}
function*hundGeh(K,H,x,y,v){H.li=x<H.x;H.geht=1;H.schnell=v>40;const sx=H.x,sy=H.y,d=Math.hypot(x-sx,y-sy)/v;let t=0;while(t<d){t+=yield;const u=Math.min(1,t/d);H.x=sx+(x-sx)*u;H.y=sy+(y-sy)*u}H.geht=0;H.schnell=0}
function kraeheMalen(K,g,k){if(k.weg)return;const f=figur('kraehe');if(!k.fl)schatten(g,k.x,k.y,4,1.5,.2);f.mal(g,'b',k.fl?3+((K.t*11|0)%3):((K.t*.6+k.x)|0)%7===0?1:0,k.x,k.y-(k.h||0),k.li);if(k.maul)k.maul(g,k.x+(k.li?-8:8),k.y-(k.h||0)-4)}
function*kraeheFlug(K,k,x,y,s){k.fl=1;k.li=x<k.x;const sx=k.x,sy=k.y;let t=0;while(t<s){t+=yield;const u=sanft(t/s);k.x=sx+(x-sx)*u;k.y=sy+(y-sy)*u;k.h=Math.sin(u*3.14)*16}k.fl=0;k.h=0}
// Schmetterling: zwei Punkte, die flattern
function falter(K,g,q){const x=q.x+Math.sin(K.t*.7+q.s)*q.b+Math.sin(K.t*2.3+q.s)*5,y=q.y+Math.cos(K.t*.5+q.s*2)*q.h+Math.sin(K.t*3.1)*3,f=(K.t*9|0)&1;R(g,x-(f?2:1),y,f?2:1,1.5,q.f);R(g,x+.5,y,f?2:1,1.5,q.f);R(g,x,y,.5,1.5,'#2a1a0e')}
const G=B.b6={stunde:K=>{const o=K.vor.opt||{};return o.stunde==null?12:o.stunde},txt,TT,farben,karte,wiese,sand,ballen,strauch,blumen,grasrand,fass,leute,mann,leuteTakt,gaeste,zielen,danach,abschuss,fackeln,lichter,leine,grund,stapel,kopfOrt,spricht,hundMalen,hundGeh,kraeheMalen,kraeheFlug,falter,ruhe,STROH,randFrei(){if(RAND&&RN<=0){RAND.width=RAND.height=1;RAND=null}},n(d){RN+=d}};

// ══════ Ten Rings ══════
const M=180,RAD=54;   // Weltpunkte je Meter auf der Scheibe: ein Ring (3 cm) = 5,4 Punkte
const LAY={
 hoch:{n:'hoch',b:200,h:420,T:[100,120],wand:[0,200,3],tor:[100,3],S:[88,328],fass:[58,331],stein:[60,300],Q:[[160,334],[181,338]],hay:[30,35],
  G:[['v0',16,232,0],['v6',31,264,0],['v8',14,297,0]],ex:[178,209,1],exS:[160,228],R:[18,338,0],quintus:[185,298,1],tafel:[8,337,184],
  F:[[45,203],[155,314]],seil:[[42,202,42,312],[158,214,158,312]],leinen:[[0,60,38,196,0],[162,196,200,60,2]],blick:[100,210],kr:[70,56],hund:[[-20,300],[58,330],[220,318]]},
 quer:{n:'quer',b:440,h:200,T:[350,102],wand:[262,440,2],tor:[350,2],S:[56,112],fass:[34,111],stein:[84,117],Q:[[26,172],[52,180],[80,174]],
  G:[['v0',24,56,0],['v6',58,60,0],['v2',92,56,0],['v3',128,60,0],['v8',164,57,0]],ex:[268,86,0],exS:[222,50],R:[322,190,1],quintus:[414,188,1],hay:[216,24],tafel:[118,113,184],
  F:[[106,140],[306,186]],seil:[[8,64,236,64]],leinen:[[0,8,262,20,0]],blick:[220,100],kr:[330,40],hund:[[-20,150],[40,116],[460,190]]}};
const AMT=['#f0e3ba','#d86a9a'];
function scheibe(g,cx,cy){
 // Strohpolster auf einem Bock
 schatten(g,cx,cy+78,58,5);for(const s of[-1,1]){for(let i=0;i<80;i++){R(g,cx+s*(34+i*.16)-2,cy+2+i,5,1,O)}for(let i=0;i<80;i++){R(g,cx+s*(34+i*.16)-1.5,cy+2+i,4,1,HZ[1]);R(g,cx+s*(34+i*.16)-1.5,cy+2+i,1,1,HZ[s<0?0:2]);if(i%9===4)R(g,cx+s*(34+i*.16),cy+2+i,1,2,HZ[3])}}
 R(g,cx-63,cy-63,126,126,O);for(let j=0;j<124;j++)for(let i=0;i<124;i+=1.5){const n=hs((i*2)|0,j+5),sp=(Math.hypot(i-62,j-62)/3|0)&1;R(g,cx-62+i,cy-62+j,1.5,1,n>.86?STROH[3]:n>.55?STROH[2]:(n>.2)^sp?STROH[1]:STROH[0])}
 for(const q of[-40,0,40]){R(g,cx-62,cy+q-1,124,2,'#6b4826');R(g,cx-62,cy+q-1,124,.5,'#a87a48')}for(let i=0;i<50;i++)R(g,cx-62+hs(i,11)*122,cy+62+hs(i,12)*4,.5,3,STROH[1+(i&1)]);
 // Scheibe: Papier, zehn Ringe; außen hell, dann dunkel, grün, rot, Gold
 const TON=[['#efe2b0','#d9c88e'],['#efe2b0','#d9c88e'],['#4a443e','#37322d'],['#4a443e','#37322d'],['#6f9a8a','#588273'],['#6f9a8a','#588273'],['#c2503a','#a03a2a'],['#c2503a','#a03a2a'],['#ecc04a','#d0a030'],['#ecc04a','#d0a030']];
 for(let y=-RAD-1;y<=RAD+1;y+=.5)for(let x=-RAD-1;x<=RAD+1;x+=.5){const r=Math.hypot(x+.25,y+.25);if(r>RAD+1)continue;if(r>RAD){R(g,cx+x,cy+y,.5,.5,O);continue}const k=Math.min(9,(10-r/5.4)|0),rest=r/5.4-Math.floor(r/5.4),n=hs((x*2)|0,(y*2)|0);R(g,cx+x,cy+y,.5,.5,rest<.1&&k<9?(k===2||k===3?'#8a8478':'#2a1a0e'):TON[k][n>.72?1:0])}
 // Gebrauch: alte Löcher, Flicken, Regenspuren
 for(let i=0;i<46;i++){const a=hs(i,21)*6.28,q=Math.sqrt(hs(i,22))*50;R(g,cx+Math.cos(a)*q,cy+Math.sin(a)*q,1,1,'#1d150d')}R(g,cx-44,cy+22,9,8,O);R(g,cx-43.5,cy+22.5,8,7,'#d9c79a');R(g,cx-43.5,cy+25,8,.5,'#a89468');for(let i=0;i<9;i++)R(g,cx-30+i*7+hs(i,23)*3,cy-52+hs(i,24)*30,.5,5+hs(i,25)*6,'rgba(60,40,20,.25)');
 // Porträt des vorigen Bürgermeisters: ein Aushang, mitten auf die Scheibe genagelt. Sein Kopf doppelt so groß, die Mitte sitzt auf der Nase
 const f=figur('v1'),h=f.kopf('still',0,false),c=leinwand(20,20,q=>f.mal(q,'still',0,10-h.x,10-h.y,false)),q=c.getContext('2d',{willReadFrequently:true}),d=q.getImageData(0,0,40,40);
 R(g,cx-16.5,cy-19.5,33,37,O);R(g,cx-16,cy-19,32,36,'#e6d8b0');R(g,cx-16,cy-19,32,1,'#f6ecd0');R(g,cx-16,cy+15,32,2,'#c4b081');for(let i=0;i<40;i++)R(g,cx-15+hs(i,31)*29,cy-17+hs(i,32)*32,2+hs(i,33)*2,.5,i%3?'#d9c79a':'#cbb888');R(g,cx+12,cy+13,4.5,4.5,STROH[1]);R(g,cx+12,cy+13,1,1,'#c4b081');
 for(const[nx,ny]of[[-14,-17],[13,-17],[-14,14]]){R(g,cx+nx-.5,cy+ny-.5,2,2,O);R(g,cx+nx,cy+ny,1,1,'#c9ccd0')}
 for(let y=0;y<40;y++)for(let x=0;x<40;x++){const k=(y*40+x)*4;if(d.data[k+3]<128)continue;const X=x-22,Y=y-23;if(Math.abs(X+.5)>15.5||Y<-18.5||Y>14)continue;R(g,cx+X,cy+Y,1,1,'rgb('+d.data[k]+','+d.data[k+1]+','+d.data[k+2]+')')}
 for(let k=7;k<10;k++)for(let a=0;a<240;a++){const w=a/240*6.28,r=(10-k)*5.4;if(hs(a,k)>.25)R(g,cx+Math.cos(w)*r,cy+Math.sin(w)*r,.5,.5,k===9?'#8e1f2a':'rgba(142,31,42,.7)')}R(g,cx-1,cy-1,2,2,'#8e1f2a');R(g,cx-.5,cy-.5,1,1,'#f6dc86');
 // Amtskette, Schleife
 R(g,cx-63,cy-66,126,4,O);R(g,cx-62.5,cy-65.5,125,3,HZ[1]);R(g,cx-62.5,cy-65.5,125,1,HZ[0]);for(let i=0;i<12;i++)R(g,cx-58+i*10.5,cy-64,1,1,'#c9ccd0')}
function platz(L){const tx=k=>TT('rings.schild.'+k),[cx,cy]=L.T,hoch=L.n==='hoch';return leinwand(L.b,L.h,g=>{wiese(g,L.b,L.h);
 // Bahn aus Sand: hochkant in die Tiefe, quer von links nach rechts
 if(hoch){sand(g,40,186,160,340,(x,y)=>Math.abs(x-100)<30+(y-186)*.1&&y>190&&y<336,1);for(let i=0;i<16;i++){const y=318-i*8,x=96+(i&1)*7+hs(i,31)*3;R(g,x,y,2,3.5,'#a98348');R(g,x+2,y+.5,.5,3,'#dcc08a')}for(let x=62;x<142;x+=1)if(hs(x,2)>.18)R(g,x,331+hs(x>>3,3),1,1.5,'#f0e6cc')}
 else{sand(g,10,82,300,124,(x,y)=>y>88&&y<120&&x>14&&x<296,1);for(let i=0;i<20;i++){const x=70+i*11,y=102+(i&1)*5+hs(i,31)*3;R(g,x,y,4,1.5,'#a98348');R(g,x+.5,y+1.5,3,.5,'#dcc08a')}for(let y=89;y<120;y++)if(hs(y,2)>.18)R(g,70+hs(y>>3,3),y,1.5,1,'#f0e6cc')}
 // zertretenes Gras: wo die Leute stehen, unter der Scheibe, vor der Tafel
 for(let i=0;i<420;i++){const k=i%4,q=k===0?[cx-70+hs(i,1)*140,cy+62+hs(i,2)*30]:k===1?[L.G[0][1]-14+hs(i,1)*(hoch?34:170),L.G[0][2]-6+hs(i,2)*(hoch?80:14)]:k===2?[L.tafel[0]+hs(i,1)*L.tafel[2],L.tafel[1]-12+hs(i,2)*12]:[L.Q[0][0]-26+hs(i,1)*70,L.Q[0][1]-6+hs(i,2)*14];R(g,q[0],q[1],1.5+hs(i,3)*3,.5,['#a08a4a','#8a7a3f','#b59a5c','#6f6a34'][i&3])}
 // Heuwand als Pfeilfang, mit den Fehlschüssen früherer Jahre
 const[w0,w1,wr]=L.wand;schatten(g,(w0+w1)/2,wr*17+3,(w1-w0)/2,4);for(let r=0;r<wr;r++)for(let x=w0-(r&1)*17;x<w1;x+=34)ballen(g,x+.5,2+r*17,33,16,r*7+x);
 for(let i=0;i<9;i++){const x=w0+12+hs(i,41)*(w1-w0-24),y=8+hs(i,42)*(wr*17-14);if(Math.hypot(x-cx,y-cy)>70)pfeil(g,x,y,hoch?-1.1+hs(i,43)*.3:-.3+hs(i,43)*.3,8,{st:1,f:[W.ROT,W.GELB,BLAU][i%3]})}
 scheibe(g,cx,cy);
 // Schild über der Scheibe
 const sx=L.tor[0],sy=L.tor[1];R(g,sx-49,sy,98,25,O);for(let i=0;i<3;i++){R(g,sx-48,sy+1+i*7.7,96,7.5,HZ[1+i%2]);R(g,sx-48,sy+1+i*7.7,96,1,HZ[0])}for(let i=0;i<20;i++)R(g,sx-45+hs(i,71)*86,sy+3+hs(i,72)*19,6,.5,HZ[3]);[[-47,1],[45,1],[-47,21],[45,21]].forEach(q=>R(g,sx+q[0],sy+q[1],1.5,1.5,'#c9ccd0'));text(g,tx('tor'),sx+.5,sy+2,'#1f1710',16);text(g,tx('tor'),sx,sy+1,'#f3dfa8',16);text(g,tx('unter'),sx,sy+16.5,'#f0a890');pfeil(g,sx+41,sy+12,-.9,9,{st:1,f:W.GELB});
 // Seile mit Pfosten vor den Zuschauern
 for(const[x0,y0,x1,y1]of L.seil){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let i=0;i<=n;i++){const u=i/n;R(g,x0+(x1-x0)*u+(x0===x1?Math.sin(u*9.42)*1.5:0),y0+(y1-y0)*u-14+(x0===x1?0:Math.abs(Math.sin(u*9.42))*3),1,1,i%6<3?'#e8dcb4':'#b23c2a')}for(let k=0;k<=3;k++)pfahl(g,x0+(x1-x0)*k/3-1,y0+(y1-y0)*k/3,16,2.5)}
 // Schild des Verlierers, Kleinkram
 const[ex,ey]=L.exS;pfahl(g,ex-1,ey+12,12,2);schild(g,tx('ex'),ex,ey-12,{g:'#d8c0c8',hell:'#f0dce2',dunkel:'#a88a94'});
 fass(g,L.fass[0],L.fass[1]);schild(g,tx('seil'),L.hay[0],L.hay[1]);
 const[qx,qy]=L.stein;R(g,qx-8,qy-1,17,12,O);R(g,qx-7,qy,15,10.5,'#a9a693');R(g,qx-7,qy,15,1.5,'#cfccb8');R(g,qx-7,qy+8,15,2.5,'#7c7a6b');for(let k=0;k<5;k++)R(g,qx-6+hs(k,5)*12,qy+2+hs(k,6)*6,1.5,.5,k&1?'#8d8a7a':'#c0bdab');text(g,'50',qx+.5,qy+1,'#1f1710');R(g,qx-6,qy+8,2,2,'#6d8a3a');
 // Tisch des Richters: Strichliste, Tinte, angebissener Apfel
 const[rx,ry,rl]=L.R,tx0=rx+(rl?-27:9);schatten(g,tx0+9,ry+1,12,3);R(g,tx0,ry-17,19,5,O);R(g,tx0+.5,ry-16.5,18,2,HZ[0]);R(g,tx0+.5,ry-14.5,18,2,HZ[2]);R(g,tx0+1,ry-12,2.5,13,O);R(g,tx0+15.5,ry-12,2.5,13,O);R(g,tx0+1.5,ry-12,1.5,12.5,HZ[1]);R(g,tx0+16,ry-12,1.5,12.5,HZ[1]);R(g,tx0+3,ry-21,8,5,O);R(g,tx0+3.5,ry-20.5,7,4,'#e6dcc0');for(let i=0;i<4;i++)R(g,tx0+4.5+i*1.5,ry-19.5,.5,2,'#7e2430');R(g,tx0+13,ry-21,3.5,4,O);R(g,tx0+13.5,ry-20.5,2.5,3,'#2c5274');W.butzen(g,tx0+17,ry-20);
 // Sträucher, Blumen, Kram am Rand
 if(hoch){strauch(g,10,190,9,6,50,61);strauch(g,192,196,8,6,44,64);blumen(g,4,300,34,36,9,5);blumen(g,164,320,34,14,6,8);grasrand(g,40,186,120,6,40,3)}
 else{strauch(g,200,150,10,6,50,61);strauch(g,6,134,8,6,40,64);blumen(g,200,130,60,60,9,5);blumen(g,380,170,56,26,8,8);grasrand(g,14,120,280,5,60,3)}
 [[cx-52,cy+84],[cx+48,cy+82],[cx-8,cy+88]].forEach((q,i)=>pfeil(g,q[0],q[1],1.2+i*.2,13,{st:1,f:i&1?W.GELB:W.ROT}));
 // Tafel: Gestell, Rillen, fünf Lampen für die fünf Durchgänge
 const[bx,by,bw]=L.tafel;schatten(g,bx+bw/2,by+80,bw/2,3);pfahl(g,bx,by+80,82,4);pfahl(g,bx+bw-4,by+80,82,4);R(g,bx+3,by+8,bw-6,70,O);for(let j=0;j<9;j++){R(g,bx+4,by+9+j*7.6,bw-8,7.6,j&1?'#4a3626':'#553e2a');R(g,bx+4,by+9+j*7.6,bw-8,.5,'#6b4e34');for(let i=0;i<bw/9;i++)R(g,bx+6+hs(i,j+80)*(bw-16),by+11+j*7.6+hs(i,j)*4,4,.5,'#3a2a1c')}
 for(let k=1;k<=5;k++){R(g,bx+5,by+62-k*8.8,bw-10,.5,k===5?'#b98a20':'#7a6248')}R(g,bx+1,by+3,bw-2,7,O);R(g,bx+1.5,by+3.5,bw-3,6,HZ[1]);R(g,bx+1.5,by+3.5,bw-3,1.5,HZ[0]);R(g,bx+1.5,by+8,bw-3,1.5,HZ[2]);for(let i=0;i<18;i++)R(g,bx+5+hs(i,90)*(bw-12),by+5+hs(i,91)*3,5,.5,HZ[3]);
 for(let i=0;i<26;i++)R(g,bx+2+hs(i,92)*(bw-4),by+78+hs(i,93)*3,.5,2.5,i&1?'#5f7d33':'#7f9c46');for(const f of L.F)pfahl(g,f[0],f[1],26,2)})}

function bau(K){G.n(1);K.spruch={};K.pf=[];K.wer=[];K.S={};K.pass=0;K.vorn=null;K.wx=null;K.ring=null;K.stunde=G.stunde(K);K.kr={x:0,y:0,weg:1};K.hund={x:-30,y:300,p:9,weg:1};K.falter=[{x:60,y:250,b:30,h:20,s:1,f:'#f6ecd0'},{x:150,y:300,b:20,h:14,s:4,f:'#f0c23e'}];
 K.neu=()=>{const q=K.W>K.H*1.25?'quer':'hoch';if(!K.lay||K.lay.n!==q)einrichten(K,q);K.sieh(K.lay.blick[0],K.lay.blick[1],2,true)};
 if(TX)K.neu();else txt().then(()=>{if(!K.zu)K.neu()})}
function einrichten(K,q){const L=K.lay=LAY[q];if(K.pfc){K.pfc.width=1;K.pfc=null}for(const p of K.pf)p.fest=0;if(K.pl)K.pl.width=K.pl.height=1;K.pl=platz(L);K.welt={b:L.b,h:L.h};K.licht=G.lichter(L.F).concat([{x:L.T[0],y:L.T[1],r:150}]);const alt=K.leute&&K.leute.s,neu=G.leute(K);
 L.G.forEach(q=>neu(q[0],q[0],q[1],q[2],{gast:1,li:!!q[3]}));neu('ex','v1',L.ex[0],L.ex[1],{gast:1,li:!!L.ex[2],ex:1,drauf:schaerpe});neu('richter','richter',L.R[0],L.R[1],{li:!!L.R[2]});neu('quintus','quintus',L.quintus[0],L.quintus[1],{li:!!L.quintus[2]});
 for(let i=0;i<3;i++){const q=L.Q[i];if(q)neu('w'+i,'nero',q[0],q[1],{li:q[0]>L.S[0]&&L.n==='hoch',weg:1})}const s=neu('s','nero',L.S[0],L.S[1],{weg:1});if(alt){s.f=alt.f;s.weg=alt.weg;s.wer=alt.wer}reihe(K);K.regie=W.regie(K,szenen(K));K.kr.weg=1;K.hund.weg=1;
 K.falter[0].x=L.T[0]-50;K.falter[0].y=L.T[1]+110;K.falter[1].x=L.S[0]+60;K.falter[1].y=L.S[1]-30}
// Schärpe des vorigen Bürgermeisters: quer über die Brust, damit man ihn wiederfindet
function schaerpe(g,a){const s=a.li?-1:1;for(let i=0;i<9;i++){R(g,a.x+s*(-4+i)-1,a.y-32+i*1.6,2.5,2,i%4===3?'#f6dc86':'#d86a9a')}R(g,a.x+s*4-1.5,a.y-19,3,3,'#f0c23e');R(g,a.x+s*4-.5,a.y-18,1,1,'#8e1f2a')}
// Wer als Nächster dran ist, wartet sichtbar
function reihe(K){const n=K.wer.length,L=K.leute;if(!n)return;for(let i=0;i<3;i++){const a=L['w'+i],w=K.wer[(K.dran+1+i)%n];if(!a)continue;if(n<2+i){a.weg=1;continue}a.weg=0;a.f=figur(String(w));a.ruhe=G.ruhe(a.f);a.wer=w}}
const ort=(K,x,y)=>{const[cx,cy]=K.lay.T;return[cx+x*M,cy-y*M]};
function fuehrt(K){let b=null;for(const w of K.wer){const s=K.S[w];if(!s.n)continue;if(!b||s.pkt>b.pkt||s.pkt===b.pkt&&s.nah<b.nah)b=s}return b&&b.w}

function mal(K,g){const L=K.lay;if(!L||!K.pl)return;G.grund(K,g,K.pl,L.b,L.h);for(const q of L.leinen)G.leine(K,g,q[0],q[1],q[2],q[3],q[4]);const[cx,cy]=L.T,hoch=L.n==='hoch',wa=hoch?-1.05:-.25;
 // Pfeile in Scheibe, Stroh und Heu: stecken vor der Scheibe, hinter allen Leuten
 if(!K.pfc)K.pfc=leinwand(190,205);const px=cx-95,py=cy-115;g.drawImage(K.pfc,px,py,190,205);
 for(const q of K.pf){if(q.fest||q.raus!=null&&K.t>q.raus)continue;const[x,y]=ort(K,q.x,q.y),u=K.t-q.t0,z=u<.5?Math.sin(u*70)*.16*(1-u/.5):0;if(u>=.5&&q.raus==null){const c=K.pfc.getContext('2d');R(c,x-px-1,y-py-1,2,2,'#1d150d');pfeil(c,x-px,y-py,wa+q.a,10,{st:1,f:q.F});q.fest=1}R(g,x-1,y-1,2,2,'#1d150d');pfeil(g,x,y,wa+q.a+z,10,{st:1,f:q.F})}
 if(K.ring){const u=(K.t-K.ring.t)/.6;if(u<1){const r=4+u*(K.ring.gold?30:16);for(let i=0;i<36;i++){const a=i/36*6.28+K.t;R(g,K.ring.x+Math.cos(a)*r,K.ring.y+Math.sin(a)*r,1.5,1.5,K.ring.gold?(i&1?'#fff6d0':'#f0c23e'):'#fff6dc')}}else K.ring=null}
 // Krähe auf dem Polster
 if(!K.kr.weg&&K.kr.y<cy)G.kraeheMalen(K,g,K.kr);
 // alles, was steht, nach der Fußlinie
 const S=[];for(const n in K.leute){const a=K.leute[n];if(!a.weg)S.push([a.y,()=>G.mann(K,g,a)])}if(!K.hund.weg)S.push([K.hund.y,()=>G.hundMalen(K,g,K.hund)]);if(!K.kr.weg&&K.kr.y>=cy)S.push([K.kr.y+30,()=>G.kraeheMalen(K,g,K.kr)]);S.sort((p,q)=>p[0]-q[0]);for(const s of S)s[1]();
 for(const f of K.falter)G.falter(K,g,f);G.fackeln(K,g,L.F);
 // Tafel: Balken aus Klötzen, Köpfe darunter, Lampen der Durchgänge
 const[bx,by,bw]=L.tafel,n=K.wer.length;for(let k=0;k<5;k++){const x=bx+bw/2-22+k*11,an=k<K.pass,jetzt=k===K.pass-1&&!K.aus_;R(g,x-2.5,by+.5,5,5.5,O);R(g,x-2,by+1,4,4.5,an?(jetzt&&(K.t*3|0)&1?'#fff6d0':'#f0c23e'):'#3a2a1c');if(an)R(g,x-1,by+1.5,1.5,1.5,'#fff6d0')}
 if(n){const sp=Math.min(26,(bw-12)/n),x0=bx+bw/2-sp*n/2,gy=by+62;K.spalte=w=>x0+sp*(K.wer.indexOf(w)+.5);
  if(!K.tfc||K.tfc.width!==bw*2){if(K.tfc)K.tfc.width=1;K.tfc=leinwand(bw,78);K.tfBis=K.t+.1}
  if(K.t<K.tfBis||K.tfV!==K.vorn){K.tfV=K.vorn;const g=K.tfc.getContext('2d');g.clearRect(0,0,bw,78);g.save();g.translate(-bx,-by-8);for(let i=0;i<n;i++){const s=K.S[K.wer[i]],x=x0+sp*(i+.5),bb=Math.min(11,sp-2);let y=gy;R(g,x-bb/2-.5,gy-45,bb+1,45.5,'rgba(20,14,8,.35)');
   for(const b of s.bl){const u=sanft(kl((K.t-b.t)/.3,0,1)),h=Math.max(.5,b.w*.88*u);y-=h;if(!b.w){R(g,x-bb/2,y-.5,bb,1,'#8a8478');y-=.5;continue}R(g,x-bb/2-.5,y-.5,bb+1,h+1,O);R(g,x-bb/2,y,bb,h,s.F[0]);R(g,x-bb/2,y,1.5,h,s.F[1]);if(h>2)R(g,x+bb/2-1.5,y+.5,1.5,h-.5,'rgba(0,0,0,.28)');if(b.w===10&&h>6){R(g,x-1,y+h/2-1,2,2,'#f6dc86')}}
   s.oben=y;if(s.n&&sp>=12)text(g,String(s.pkt),x+.5,y-9,K.vorn===s.w?'#f6dc86':'#e6dcc0');
   g.drawImage(s.karte,halb(x-7),gy+1.5,14,18)}g.restore()}
  g.drawImage(K.tfc,bx,by+8,bw,78);if(K.dranW&&!K.aus_){const x=K.spalte(K.dranW),p=(K.t*4|0)&1;R(g,x-8.5,gy+.5,17,1,'#fff6d0');R(g,x-8.5,gy+19.5,17,1,'#fff6d0');R(g,x-8.5,gy+.5,1,20,'#fff6d0');R(g,x+7.5,gy+.5,1,20,'#fff6d0');R(g,x-2.5,gy-3+p,5,1,'#fff6d0');R(g,x-1.5,gy-2+p,3,1,'#fff6d0')}
  // der goldene Wimpel: steht auf dem höchsten Balken und sonst nirgends
  if(K.vorn){const s=K.S[K.vorn],zx=K.spalte(K.vorn),zy=s.oben-(sp>=12?10:1);if(K.wx==null){K.wx=zx;K.wy=zy}const k=1-Math.exp(-K.dt*9);K.wx+=(zx-K.wx)*k;K.wy+=(zy-K.wy)*k;const x=halb(K.wx),y=halb(K.wy);R(g,x-1,y-15,2,15.5,O);R(g,x-.5,y-14.5,1,14.5,'#e6dcc0');R(g,x-1.5,y-16.5,3,2.5,O);R(g,x-1,y-16,2,1.5,'#f6dc86');
   for(let i=0;i<11;i++){const w=Math.sin(K.t*7-i*.6)*i*.14,h=7-i*.6;R(g,x+.5+i,y-14.5+w+(7-h)/2-.5,1,h+1,O)}for(let i=0;i<10;i++){const w=Math.sin(K.t*7-i*.6)*i*.14,h=7-i*.65;R(g,x+.5+i,y-14.5+w+(7-h)/2,1,h,i%3===2?'#b98a20':'#f0c23e');R(g,x+.5+i,y-14.5+w+(7-h)/2,1,1,'#fbe7a4')}}}
 // fliegender Pfeil über allem
 if(K.flug){const f=K.flug;pfeil(g,f.x,f.y,f.a,17,{f:f.F});for(let i=1;i<4;i++)R(g,f.x-Math.cos(f.a)*(19+i*5),f.y-Math.sin(f.a)*(19+i*5),3,.5,'rgba(255,250,230,'+(.6-i*.15)+')')}
 K.teileMalen()}
function takt(K,dt){if(!K.lay)return;G.leuteTakt(K);if(K.regie)K.regie(dt)}
function frei(K){G.n(-1);if(K.pl){K.pl.width=K.pl.height=1;K.pl=null}for(const k of['pfc','tfc'])if(K[k]){K[k].width=K[k].height=1;K[k]=null}for(const w in K.S)K.S[w].karte.width=1;G.randFrei()}
function sperre(K){const L=K.lay;if(!L)return[];const[bx,by,bw]=L.tafel;return[{x:L.T[0]-56,y:L.T[1]-56,b:112,h:112},{x:bx,y:by-8,b:bw,h:86}]}

// ══════ Kleine Szenen ══════ laufen neben dem Schießen her, höchstens zwei zugleich (Regie in buehne.js)
function szenen(K){const L=K.lay,[cx,cy]=L.T,S=(n,art,x,y,f,wenn)=>({n,art,x,y,f,wenn}),pose=function*(a,p,s,tk){if(!a.f.hat(p))return;a.p=p;let u=0;while(u<s){u+=yield;a.i=(u/(tk||.3)|0)%a.f.n(p)}a.p=null;a.i=0};
 return[
 S('kraehe','tier',cx,cy-60,function*(){const k=K.kr;k.weg=0;k.x=cx+140;k.y=cy-150;yield*G.kraeheFlug(K,k,cx+zw(-40,40),cy-63,1.4);const n=K.pf.length;let u=0;while(u<7&&K.pf.length===n)u+=yield;if(K.pf.length!==n)K.spritz(k.x,k.y-6,3,['#1f1710','#3a3a3e'],26,cy+70);yield*G.kraeheFlug(K,k,cx-160,cy-170,1.2);k.weg=1}),
 S('hund','tier',L.S[0],L.S[1],function*(){const H=K.hund,p=L.hund;H.weg=0;H.x=p[0][0];H.y=p[0][1];H.maul=null;yield*G.hundGeh(K,H,p[1][0],p[1][1],34);H.p=5;yield*warte(1.6);H.maul=W.ROT;H.p=9;yield*warte(.5);G.spricht(K,'richter','rings.spricht.hund');yield*G.hundGeh(K,H,p[2][0],p[2][1],62);H.weg=1}),
 S('ex','rede',L.ex[0],L.ex[1],function*(){G.spricht(K,'ex','rings.spricht.ex');yield*pose(K.leute.ex,'schreck',1.6)}),
 S('richter','rede',L.R[0],L.R[1],function*(){const a=K.leute.richter;yield*pose(a,'isst',1.8,.3);G.spricht(K,'richter','rings.spricht.richter');yield*pose(a,'schreibt',1.6,.25)}),
 S('quintus','rede',L.quintus[0],L.quintus[1],function*(){const a=K.leute.quintus;G.spricht(K,'quintus','rings.spricht.quintus');yield*pose(a,'redet',2,.22);yield*pose(a,'reibt',1.4,.25)}),
 S('gast','rede',L.G[1][1],L.G[1][2],function*(){const n=eins(L.G)[0];G.spricht(K,n,'rings.spricht.gast');yield*pose(K.leute[n],'lacht',1.4)}),
 S('welle','volk',L.G[0][1],L.G[0][2],function*(){for(const q of L.G){const a=K.leute[q[0]];a.p='jubel';a.takt=.16;a.hupf=3;a.bis=K.t+.9;yield*warte(.22)}}),
 S('wartet','rede',L.Q[0][0],L.Q[0][1],function*(){const a=K.leute.w0;if(a.weg)return;G.spricht(K,'w0','rings.spricht.wartet');yield*pose(a,a.f.hat('gaehnt')?'gaehnt':a.f.hat('finger')?'finger':a.f.hat('winkt')?'winkt':'still',1.8)}),
 S('stroh','ding',cx,cy+60,function*(){for(let i=0;i<7;i++){K.teil({x:cx+zw(-58,58),y:cy+62,vx:zw(-8,8),vy:0,g:60,f:G.STROH[i%4],b:.5,h:2.5,leb:1.6,boden:cy+78+zw(0,6),weh:14});yield*warte(.12)}}),
 S('ex2','rede',L.ex[0],L.ex[1],function*(){yield*pose(K.leute.ex,'lacht',1.2);G.spricht(K,'ex','rings.spricht.ex')})]}

// ══════ Eine Runde abspielen ══════
function*einPfeil(K,s,per,letzter){const L=K.lay,a=K.leute.s,S=K.S[s.wer];let hop=0;K.dranW=s.wer;if(a.wer!==s.wer){a.wer=s.wer;a.f=S.f;a.ruhe=G.ruhe(a.f);a.weg=0;a.ph=zf()*9;K.dran=K.wer.indexOf(s.wer);reihe(K);let u=0;hop=Math.min(.25,per*.12);while(u<hop){u+=yield;a.dy=-Math.sin(u/hop*3.14)*4}a.dy=0}
 const klein=K.schau().h<L.h-30,schuss=function*(e,gilt,T){yield*G.zielen(a,T*.45);const p=G.abschuss(a),z=ort(K,kl(e.x,-.47,.47),kl(e.y,-.45,.6)),d=Math.max(.16,Math.min(.5,T*.2)),mx=(p.x+z[0])/2,my=Math.min(p.y,z[1])-34;let u=0,vx=p.x,vy=p.y;if(klein)K.sieh(L.blick[0],(L.T[1]-64+L.S[1]+6)/2,2);
   K.lauf(G.danach(a,T*.5,!gilt?-1:e.wert>=9?1:e.wert<=4?-1:0));while(u<d){u+=yield;const q=Math.min(1,u/d),x=(1-q)*(1-q)*p.x+2*q*(1-q)*mx+q*q*z[0],y=(1-q)*(1-q)*p.y+2*q*(1-q)*my+q*q*z[1];K.flug={x,y,a:Math.atan2(y-vy,x-vx)||-1,F:S.F};vx=x;vy=y}K.flug=null;
   const q={x:kl(e.x,-.47,.47),y:kl(e.y,-.45,.6),F:S.F,t0:K.t,a:zw(-.12,.12),w:e.wert};K.pf.push(q);return{q,z}};
 if(s.vorher){const v=yield*schuss({x:s.vorher.x,y:s.vorher.y,wert:0},false,per*.8);K.spritz(v.z[0],v.z[1],3,G.STROH,24,L.T[1]+80);yield*warte(.25);v.q.raus=K.t;K.teil({x:v.z[0],y:v.z[1],vx:-20,vy:-40,g:260,b:8,h:1,f:'#e0bd84',leb:1.2,boden:L.T[1]+84});const r=K.leute.richter;r.p=r.f.hat('wirft')?'wirft':null;r.bis=K.t+.7;r.takt=.2}
 const{z}=yield*schuss(s,true,per),w=s.wert;
 // Treffer: Klotz auf den Balken, Wimpel wandert, die Leute antworten
 S.pkt+=w;S.n++;S.nah=Math.min(S.nah,Math.hypot(s.x,s.y));S.bl.push({w,t:K.t});K.tfBis=K.t+.45;const alt=K.vorn;K.vorn=fuehrt(K);K.ring={x:z[0],y:z[1],t:K.t,gold:w===10};
 if(w===10){K.wackel=.5;K.spritz(z[0],z[1],9,['#f0c23e','#fff6d0','#c2503a'],46,L.T[1]+80);G.gaeste(K,'jubel',.9,3);const e=K.leute.ex;e.p='schreck';e.bis=K.t+1;e.takt=0;if(per>1.4&&K.cam.z===2&&!klein){K.sieh(L.T[0],L.T[1]+10,3);K.lauf(function*(){yield*warte(.7);K.sieh(L.blick[0],L.blick[1],2)})}}
 else if(w>=8)K.spritz(z[0],z[1],4,['#fff6d0','#e0bd84'],30,L.T[1]+80);else if(w===0){K.spritz(z[0],z[1],6,G.STROH,34,L.T[1]+84);G.gaeste(K,'lacht',.8)}else K.spritz(z[0],z[1],3,['#d9c88e','#8a8478'],22,L.T[1]+80);
 if(alt&&alt!==K.vorn&&K.spalte){G.gaeste(K,'jubel',.7,2);K.spritz(K.spalte(K.vorn),K.S[K.vorn].oben-6,8,['#f0c23e','#fbe7a4'],30,L.tafel[1]+60)}
 if(klein&&(letzter||per>2.2)){yield*warte(Math.min(.3,per*.1));K.sieh(L.blick[0],L.h,2)}
 yield*warte(per*(s.vorher?.2:.35)-hop)}
function zeig(K,runde){return txt().then(()=>{if(K.zu)return;if(!K.lay)K.neu();const blau=K.vor.opt&&K.vor.opt.blau||[],wer=[];for(const s of runde.schuesse)if(!wer.includes(s.wer))wer.push(s.wer);for(const w of runde.platz||[])if(!wer.includes(w))wer.push(w);
 const{F,eigen}=farben(wer,blau);K.wer=wer;K.dran=-1;for(const w of wer)K.S[w]={w,F:F[w],f:figur(String(w)),karte:karte(w,F[w],eigen(w)),pkt:0,n:0,nah:9,bl:[],oben:0,eigen:eigen(w)};const n=wer.length||1,per=kl(10.5/n,.75,4.5);K.per=per;
 return K.lauf(function*(){yield*warte(.8);let nr=null;for(let i=0;i<runde.schuesse.length;i++){const s=runde.schuesse[i];if(s.nr!==nr){nr=s.nr;K.pass++;if(K.pass>1)yield*warte(1)}const nx=runde.schuesse[i+1];yield*einPfeil(K,s,per,!nx||nx.nr!==s.nr)}
  // Schluss: es gilt die Reihenfolge der Rechnung; der Sieger tritt vor, Wimpel und Kranz stehen bei ihm
  K.bildSieger=K.vorn;const sieger=runde.platz&&runde.platz[0]!=null?runde.platz[0]:K.vorn;K.vorn=sieger;K.aus_=1;K.dranW=null;const a=K.leute.s,S=K.S[sieger],L=K.lay;if(S){a.wer=sieger;a.f=S.f;a.ruhe=G.ruhe(a.f);K.dran=wer.indexOf(sieger);reihe(K)}
  if(K.schau().h<L.h-30)K.sieh(L.blick[0],L.h,2);G.gaeste(K,'jubel',3.2,3);let u=0,k=0;while(u<3.4){u+=yield;if(S&&a.f.hat('froh')){a.p='froh';a.i=(u*6|0)%a.f.n('froh');a.dy=-Math.abs(Math.sin(u*9))*5}if(u>k&&K.spalte){k+=.28;K.spritz(K.spalte(sieger)+zw(-6,6),S.oben-8,5,[S.F[0],'#f0c23e','#fff6d0'],40,L.tafel[1]+62)}}a.p=null;a.dy=0}).ende})}
function tipp(K,x,y){const L=K.lay;if(!L)return;const sage=k=>K.sag('tipp',G.stapel(K,'rings.tipp.'+k),x,y-4,{s:2.4});let nah=null;for(const n in K.leute){const a=K.leute[n];if(!a.weg&&Math.abs(x-a.x)<13&&y<a.y+3&&y>a.y-56&&(!nah||a.y>nah.y))nah=a}
 if(nah)return G.spricht(K,nah.n,'rings.spricht.'+(nah.ex?'ex':nah.n==='richter'||nah.n==='quintus'?nah.n:nah.gast?'gast':'wartet'),{s:2.4});const[bx,by,bw]=L.tafel;
 sage(Math.hypot(x-L.T[0],y-L.T[1])<RAD?'scheibe':Math.abs(x-L.T[0])<64&&Math.abs(y-L.T[1])<64?'stroh':x>bx&&x<bx+bw&&y>by?'tafel':y<L.wand[2]*17+4&&x>L.wand[0]?'heu':Math.hypot(x-L.fass[0],y-L.fass[1]+9)<12?'fass':'gras')}
B.buehne('rings',{bau,zeig,frei,takt,mal,sperre,tipp});
})(typeof self!=='undefined'?self:this);
