// WAS DIE DATEI TUT: Kampf um einen Betrieb auf seinem Kampfbild (AT3 Schritt RZ5, RAUBZUG_FAHRPLAN.md), self.AT3RAUBKAMPF. Bis 10 gegen 10, ansehen oder nur Ergebnis. Steht niemand Wache, statt des Kampfs eine kurze Szene.
// Notausschalter ?rz5=0, ?rz=0 (an = false, oeffne und nur lehnen mit „off“ ab).
// Auf der Spielseite (lädt fehlende Dateien selbst):
//   auftrag({id, seed, trupp, ziel, platz, gegner}) → Promise<Auftrag>. trupp = [{g, her, geb}] oder Kämpfer, der Erste führt an · ziel = volles Ziel aus betriebe.js · platz = b aus fangplatz.js oder betriebplatz.js lesen
//     gegner = fertige Liste aus AT3BETRIEBE.gegner(), dieselbe wie im Fernrohr; fehlt sie, wird sie aus ziel und welt (Weltseed) gerechnet, freiwillig H, C, tot. welt ist auch für die Arbeiter der Szene nötig.
//   vonZug(R, {platz, welt, gegner}) → Promise<Auftrag> aus kern.raubzug() im Stand 4 · oeffne(auftrag, {v, pause, weiter}) → ansehen · nur(auftrag, v) → „nur Ergebnis“ im Kampfkern
//   Ergebnis wie KA.rechne, dazu ausgang: sieg | verloren | rueckzug | leer (keine Wachen, einheiten []), lauf (Kampfsekunde von Retreat oder null).
//   befehl(auftrag, erg, {q, k, tag}) → Daten für kern.befehl('rzErgebnis', …) samt Waffen der Besiegten (beute.js) · tote(auftrag, erg) → Nummern der gefallenen Leute des Orts (Vorarbeiter), für RZ8.
// Beide Arten gehen gleich aus: Hindernisse, Plätze und Gegner stehen im Auftrag, gerechnet wird in beiden mit bau() und derselben Mitschrift (kampfmitschrift.js), Bilder und Klänge würfeln nicht mit. Nur Retreat ändert etwas.
// Regeln: eckiges Feld 2080 × 1440, Trupp links, Wachen gegenüber, Schützen hinten. Kein Urteil der Menge: Wer unten liegt, lebt, und wird heimgetragen. Buchung wie im Nachtkampf (Siege, Moral, Erschöpfung, Gelerntes).
// Läuft im Kampfkern (kampfkern.js KK.raub → rechne) und im Kampffenster (kampffenster.js, Modus „raub“ → start). Die Arbeiter, die weglaufen, sind nur Bild: Der Kampf kennt sie nicht.
// Wiederverwendet: 1.0-Kampf, Bausteine aus nachtkampf.js (NA11), betriebplatz.js (RZ2), betriebe.js (RZ0), Arbeiter und ihre Plätze aus raubfernrohr.js (RZ3), damit sie dort stehen, wo man sie durchs Fernrohr sah.
// BO4a (BOSSE_FAHRPLAN.md): Trägt der Auftrag das Feld boss (bosskampf.js), rechnet und zeigt diese Datei einen Bosskampf; die Regeln dazu stehen dort. Ohne das Feld läuft keine Zeile davon.
// Fliehende Arbeiter (RENNEN_FAHRPLAN.md): echte Figuren mit dem neuen Rennen, Stolperer, Hut und Rufe macht raubflucht.js; ?flucht=0 = kleine Bilder wie vorher.
// Kosten: ohne Aufruf nichts, nichts je Tick, nichts je Weltgröße. Zahlen in Z sind Vorschläge (Regel 11).
(function(G){
'use strict';
var D=G.document,Q=G.location&&G.location.search||'',A={VERSION:1,an:!/[?&]rz5?=0(?![0-9])/.test(Q)};
var Z={renn:235,hutRenn:265,geh:105,budget:4};
var NODE=typeof module!=='undefined'&&!!module.exports&&!D,SRC=D&&D.currentScript&&D.currentScript.src||'',BASIS=SRC.replace(/[^/]*$/,''),V=(SRC.match(/[?&]v=([^&#]+)/)||[])[1]||'5750d378',TX=null,LADT={},DATEN={};
function kopie(x){return JSON.parse(JSON.stringify(x))}
function hash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,0x846ca68b);return(h^h>>>16)>>>0}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fuell(s,o){return String(s).replace(/\{(\w+)\}/g,function(m,k){return o[k]==null?m:o[k]})}

// ══════ Spielseite: Auftrag ══════
function hol(f,name){if(NODE&&!G[name])G[name]=require('./'+f);if(G[name])return Promise.resolve();return LADT[f]||(LADT[f]=new Promise(function(ja,nein){var s=D.createElement('script');s.src=BASIS+f+'?v='+V;s.onload=ja;s.onerror=function(){delete LADT[f];nein(new Error(f+' fehlt'))};D.head.appendChild(s)}))}
function json(f){if(DATEN[f])return Promise.resolve(DATEN[f]);if(NODE)return Promise.resolve(DATEN[f]=require('./'+f));return G.fetch(BASIS+f+'?v='+V).then(function(r){if(!r.ok)throw new Error(f+' fehlt');return r.json()}).then(function(j){return DATEN[f]=j})}
function lade(boss){return Promise.all([hol('kampfanschluss.js','AT3Kampf'),hol('fangplatz.js','AT3FANGPLATZ'),hol('stadtfigur.js','AT3STADTFIGUR'),hol('angriff.js','AT3ANGRIFF'),hol('angriffziel.js','AT3ANGRIFFZIEL'),hol('betriebe.js','AT3BETRIEBE'),hol('raubfernrohr.js','AT3RAUBFERNROHR'),
  boss?hol('beruechtigte.js','AT3BERUECHTIGT'):0,json('daten/handlungen.json'),json('daten/angriffziel.json'),json('sprache/raubkampf-en.json').then(function(x){TX=x})]).then(function(){return hol('kampfkarte.js','AT3KAMPFKARTE')}).then(function(){return hol('betriebplatz.js','AT3BETRIEBPLATZ')})
  .then(function(){return Promise.all([G.AT3BETRIEBE.bereit,boss?G.AT3BERUECHTIGT.bereit:0])})}
A.lade=lade;
function eigener(e){if(e.id&&e.herkunft&&e.g)return e;var h=e.her&&e.her.name&&e.her.ortId!=null?e.her:{art:'schule',ortId:0,name:'The Ludus'},b=e.geb&&e.geb.name&&e.geb.ortId!=null?e.geb:{ortId:h.ortId,name:h.name};
 return{id:String(e.g.id),name:e.g.name,art:'human',herkunft:{art:h.art||'stadt',ortId:h.ortId,name:h.name},geburtsort:b,g:e.g}}
A.auftrag=function(o){if(!A.an)return Promise.reject(new Error('off'));var z=o.ziel,T=o.trupp||[];if(!z||!o.platz)return Promise.reject(new Error('no target'));if(!T.length||T.length>10)return Promise.reject(new Error('raubkampf: 1 bis 10 Mann, nicht '+T.length));
 return lade(!!z.boss).then(function(){var B=G.AT3BETRIEBPLATZ,b=B.mach(o.platz,z);return(NODE?Promise.resolve():B.lade(b)).then(function(){var F=G.AT3FANGPLATZ,RF=G.AT3RAUBFERNROHR,P=B.gilt(b)?B:F,H=o.H||DATEN['daten/handlungen.json'],C=o.C||DATEN['daten/angriffziel.json'],w=o.welt==null?null:o.welt>>>0,
   rot=o.gegner||(z.stufe?G.AT3BETRIEBE.gegner(z,w,{H:H,C:C,tot:o.tot}):[]),S=B.start(b),m=F.groesse(b),blau=T.map(eigener),titel=fuell(TX.titel,{name:z.name||'?'}),seed=(o.seed==null?hash(o.id):o.seed)>>>0||1,a;if(z.stufe&&!rot.length)throw new Error('nobody');if(rot.length>10)throw new Error('raubkampf: höchstens 10 Gegner, nicht '+rot.length);
   var arb=w==null&&!o.arbeiter?[]:o.arbeiter||RF.arbeiter({ziel:z,seed:w,C:C,tot:o.tot},rot),AU=RF.aufstellung(b,z,rot.map(RF.rolle),arb.length,1);
   a=rot.length?G.AT3Kampf.auftrag(o.id,seed,{blau:blau.map(function(k){return{kaempfer:k,reihe:'front'}}),rot:rot.map(function(e){return{kaempfer:e.kaempfer,reihe:e.reihe||'front'}})},titel):{id:String(o.id),seed:seed,titel:titel,spec:{title:titel,blue:blau.map(function(k){return{kind:'human',key:k.id,row:'front',g:k.g}}),red:[]},herkunft:[]};
   a.modus='raub';a.spec.raub=1;a.platz=b;
   a.raub={name:z.name||'',leer:rot.length?0:1,W:m.W,H:m.H,g:m.g,h:P.hindernisse(b),trupp:S.trupp,gegner:S.gegner,gegnerName:TX.gegner.wachen,boss:rot.filter(function(e){return RF.rolle(e)==='boss'}).map(function(e){return e.kaempfer.id})[0]||'',
    nr:rot.reduce(function(n,e){if(/^p\d+$/.test(e.kaempfer.person||''))n[e.kaempfer.id]=+e.kaempfer.person.slice(1);return n},{}),leute:arb.map(function(e,i){return{name:e.name,g:e.g,x:AU.arbeiter[i].x,y:AU.arbeiter[i].y}})};
   return kopie(a)})})};
A.vonZug=function(R,o){if(!R||!R.kampf||!R.kader||!R.kader.length)return Promise.reject(new Error('no fight'));var x=Object.assign({},o||{});x.id='rz:'+R.q+':'+R.kampf.k;x.seed=R.kampf.seed;x.trupp=R.kader;if(!x.ziel)x.ziel=R.ziel;return A.auftrag(x)};
A.oeffne=function(a,o){if(!A.an)return Promise.reject(new Error('off'));return G.AT3Kampf.fenster(a,{basis:o&&o.basis||'',v:o&&o.v||V,pause:o&&o.pause,weiter:o&&o.weiter})};
A.nur=function(a,v,basis){if(!A.an)return Promise.reject(new Error('off'));return a.raub.leer?Promise.resolve(leer(a)):G.AT3Kampf.rechne(a,basis||'',v||V)};
function leer(a){return{auftrag:a.id,seed:a.seed>>>0,raub:1,sieger:0,zeit:0,zeitAus:false,haengt:false,ausgang:'leer',lauf:null,einheiten:[]}}
A.tote=function(a,e){return e.einheiten.filter(function(u){return u.team===1&&u.tot&&a.raub.nr[u.key]!=null}).map(function(u){return a.raub.nr[u.key]})};
A.befehl=function(a,e,o){var KA=G.AT3Kampf,B=G.AT3BEUTE;var bo=!a.raub.leer&&B&&B.bossAus?B.bossAus(e,a.spec.red.map(function(u){return{id:u.key,g:u.g}})):null;return{q:o.q,k:o.k,sieger:e.sieger,wk:{kills:KA.kills(e)},boss:bo||undefined,      // BG2
 
  beute:e.sieger===0&&!a.raub.leer&&B?B.aus(e,{sieger:e.sieger,seed:a.seed,q:a.id,ort:a.raub.name,tag:o.tag|0,gegner:a.spec.red.map(function(u){return{id:u.key,g:u.g}})}):[],
  einheiten:e.einheiten.filter(function(u){return u.team===0}).map(function(u){return{key:String(u.key),g:u.g||null,tot:u.tot,unten:u.unten,leben:u.leben,verletzt:u.verletzt,schwer:u.schwer,verletzungen:u.verletzungen,ursache:u.ursache,toeter:String(u.toeter||'').slice(0,80),waffe:KA.tod(e,u).waffe,taten:u.taten}})}};

// ══════ Wege der Weglaufenden: Raster 20 über dem Feld, kürzester Weg um alles herum, was steht. Die Kämpfer brauchen das nicht: Auf diesen Karten blieb in 84 Kämpfen an 28 Betrieben niemand hängen ══════
var ZE=20,RAD=15;
function netz(H,W,HO,feld){var nx=Math.ceil(W/ZE),ny=Math.ceil(HO/ZE),R=new Uint8Array(nx*ny),i,x,y;for(i=0;i<R.length;i++){x=(i%nx+.5)*ZE;y=((i/nx|0)+.5)*ZE;if(x<feld[0]||x>feld[2]||y<feld[1]||y>feld[3]||H.some(function(o){return o.hp>0&&o.r&&Math.hypot(o.x-x,o.y-y)<o.r+RAD}))R[i]=1}
 return{R:R,nx:nx,ny:ny,H:H}}
function zelle(N,x,y){var cx=Math.max(0,Math.min(N.nx-1,Math.floor(x/ZE))),cy=Math.max(0,Math.min(N.ny-1,Math.floor(y/ZE))),c=cy*N.nx+cx,k,i,j,b=-1,bd=1e9,d;if(!N.R[c])return c;
 for(k=1;k<8&&b<0;k++)for(j=-k;j<=k;j++)for(i=-k;i<=k;i++){if(cx+i<0||cx+i>=N.nx||cy+j<0||cy+j>=N.ny||N.R[(cy+j)*N.nx+cx+i])continue;d=Math.hypot((cx+i+.5)*ZE-x,(cy+j+.5)*ZE-y);if(d<bd){bd=d;b=(cy+j)*N.nx+cx+i}}return b}
function welle(N,x,y,E){var R=N.R,V4=[1,-1,N.nx,-N.nx],s=zelle(N,x,y),L,n,c,e,k;E=E?E.fill(0):new Uint16Array(R.length);if(s<0)return E;L=[s];E[s]=1;for(n=0;n<L.length;n++){c=L[n];for(k=0;k<4;k++){e=c+V4[k];if(k<2&&(e/N.nx|0)!==(c/N.nx|0))continue;if(e>=0&&e<R.length&&!R[e]&&!E[e]){E[e]=E[c]+1;L.push(e)}}}return E}
function versperrt(H,ax,ay,zx,zy,r){var dx=zx-ax,dy=zy-ay,l=Math.hypot(dx,dy)||1,i,o,u;dx/=l;dy/=l;for(i=0;i<H.length;i++){o=H[i];if(!(o.hp>0)||!o.r)continue;u=(o.x-ax)*dx+(o.y-ay)*dy;if(u<=0||u>=l)continue;if(Math.abs((o.x-ax)*dy-(o.y-ay)*dx)<o.r+r)return true}return false}
// Nächster Punkt auf dem Weg zum Ziel der Welle E, so weit voraus, wie freie Bahn ist
function wegpunkt(N,E,ax,ay,r){var nx=N.nx,R=N.R,c=zelle(N,ax,ay),p,n,i,j,e,g,x,y;if(c<0||!E[c])return null;p={x:(c%nx+.5)*ZE,y:((c/nx|0)+.5)*ZE,ziel:E[c]===1};for(n=0;n<14;n++){g=c;for(j=-1;j<=1;j++)for(i=-1;i<=1;i++){e=c+j*nx+i;if(e<0||e>=R.length||R[e]||!E[e]||i&&j&&(R[c+i]||R[c+j*nx]))continue;if(E[e]<E[g])g=e}if(g===c)break;c=g;x=(c%nx+.5)*ZE;y=((c/nx|0)+.5)*ZE;
  if(n&&versperrt(N.H,ax,ay,x,y,r))break;p={x:x,y:y,ziel:E[c]===1}}return p}
function strecke(N,ax,ay,zx,zy){var E=welle(N,zx,zy),L=[],n=0,p;while(n++<80){p=wegpunkt(N,E,ax,ay,12);if(!p||Math.hypot(p.x-ax,p.y-ay)<1)break;L.push([p.x,p.y]);ax=p.x;ay=p.y;if(p.ziel)break}L.push([zx,zy]);return L}
A._netz=netz;A._strecke=strecke;

// ══════ Kampf (Kampfkern und Kampffenster) ══════
function BO(a){if(!a.boss)return null;if(!G.AT3BOSSKAMPF)throw new Error('bosskampf.js fehlt');return G.AT3BOSSKAMPF}      // BO4a
function T(){var K=G.AT3NACHTKAMPF;if(!K||!K.teile)throw new Error('nachtkampf.js fehlt');return K.teile}
var gehuellt=false,drin=false;
function huelle(){if(gehuellt)return;gehuellt=true;var M=G.MG,innen=M.fixedStep;M.fixedStep=function(dt){var b=M.s.battle,s=this,w=arguments;if(!b||!b.raub||drin)return innen.apply(s,w);if(b.paused||b.ende)return;
  drin=true;try{return T().eckig(function(){var r=innen.apply(s,w);if(b.boss)G.AT3BOSSKAMPF.schritt(b,dt);T().aus(b);return r})}finally{drin=false}}}
function schuetze(x){var w=x.g.enemyGear&&x.g.enemyGear.weapon;return x.row==='back'||x.g.role==='Fernkämpfer'||!!w&&/^(bow|crossbow)$/.test(w.def)?1:0}
// X = Lauf {a, b, teile:[Ergebnis], lauf}. Das Feld gleicht in Kern und Fenster bis auf den Punkt
function neu(a){return{a:a,b:null,teile:[],lauf:null,blau:kopie(a.spec.blue),rot:kopie(a.spec.red)}}
function bau(X){var M=G.MG,a=X.a,R=a.raub,MS=G.AT3MITSCHRIFT,seed=a.seed>>>0||1,b,f,O=BO(a),ab=null;huelle();if(O){O.vor(X);ab=O.karte(X)}
 X.blau.forEach(function(u){u.g.enemy=false});X.rot.forEach(function(u){u.g.enemy=true});X.blau.concat(X.rot).forEach(function(u){var g=u.g;if(!g.appearance&&M.ensureIdentity)M.ensureIdentity(g);if(g.tuch){g.appearance.cloth=g.tuch;delete g.tuch}});
 f=function(){return T().eckig(function(){return G.AN.build({blue:X.blau,red:X.rot,title:a.titel,small:true})})};try{b=MS?MS.bau(M,seed,f):(M.s.rng=seed,f())}finally{if(ab)ab()}
 if(!M.leagues[-1])M.leagues[-1]=Object.assign({},M.leagues[0],{arena:5});      // großes Feld ohne Ränge, wie fangkampf.js
 b.raub=1;b.lesson=true;b.opponent=R.gegnerName;b.league=R.g>1?-1:0;if(!ab){b.width=R.W;b.height=R.H;b.view=R.g;b.obstacles=R.h.map(function(o){return Object.assign({},o)})}
 if(ab)b.actors.forEach(function(x){x._px=x.x;x._py=x.y});else [0,1].forEach(function(t){var L=b.actors.filter(function(x){return x.team===t}),P=t?R.gegner:R.trupp;L.map(function(x,i){return[schuetze(x),i,x]}).sort(function(p,q){return p[0]-q[0]||p[1]-q[1]}).forEach(function(e,i){var p=P[i],x=e[2];if(!p)return;x.x=p.x;x.y=p.y;x.a=t?Math.PI:0;x._px=p.x;x._py=p.y})});
 if(MS)MS.start(M,b,{seed:seed,stoss:true,kern:true});X.b=b;if(O)O.start(X);return b}
function abbruch(X){var b=X.b;if(b.ende)return false;X.lauf=b.time-b.startTime;b.ende={winner:-1,at:b.time,timeout:false};return true}
function ergebnis(X){var a=X.a,O=BO(a);if(O)O.ende(X);var e=T().runde(X,X.b.ende?X.b.ende.winner:-1),aus=X.lauf!=null?'rueckzug':e.sieger===0?'sieg':'verloren';T().buchen(X,aus==='sieg');e.einheiten.forEach(function(u){delete u._a});if(O)O.nach(X,e);
 return Object.assign({auftrag:a.id,seed:a.seed>>>0,raub:1},e,{haengt:!X.b.ende,ausgang:aus,lauf:X.lauf})}
// Ganzer Kampf ohne Bild. a.lauf = in dieser Kampfsekunde Retreat (zum Nachrechnen eines angesehenen Kampfs)
A.rechne=function(a){if(a.raub.leer)return leer(a);var M=G.MG,S=M.s,X=neu(kopie(a)),b,n=0,max=300*60;
 try{M.stains=[];M.limbs=[];M.swings=[];M.floaters=[];M.shake=0;(M.shots||[]).forEach(function(p){p.active=false});b=bau(X);S.battle=b;while(!b.ende&&n++<max){if(a.lauf!=null&&b.time-b.startTime>=a.lauf-1e-6&&abbruch(X))break;M.fixedStep(1/60);if(A.spion)A.spion(b)}
  return ergebnis(X)}finally{if(a.boss&&a.wl&&G.AT3WEGKAMPF)G.AT3WEGKAMPF.aus(M);S.battle=null;S.records=[];S.inventory=[]}};

// ══════ Kampffenster ══════
var F=null;      // laufendes Fenster {a, K, X, erg, b, maler, leute}
var CSS='@font-face{font-family:"AT3 Text";src:url(fonts/at3-text-vt323.woff) format("woff");font-display:swap}'+
'.rk{--papier:#d8c499;--papier2:#b49c6c;--tinte:#24140a;--tinte2:#5f3d23;--blut:#5d0b07;--rand:#412614;--knopf:#c09a6c;--knopf-an:#f6ecd0;position:fixed;inset:0;z-index:9700;display:flex;align-items:center;justify-content:center;background:rgba(14,12,11,.55);padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom));font:20px/1.15 "AT3 Text",ui-monospace,monospace;color:var(--tinte);font-variant-ligatures:none}'+
'.rk>div{box-sizing:border-box;width:min(460px,100%);max-height:100%;overflow-y:auto;background:var(--papier);border:3px solid var(--rand);box-shadow:inset 0 0 0 3px var(--papier2),0 8px 0 rgba(0,0,0,.4);padding:14px 16px}'+
'.rk h2{margin:0;font:normal 34px/1 "AT3 Text",ui-monospace,monospace;color:var(--blut)}.rk p{margin:6px 0 10px}.rk ul{list-style:none;margin:0;padding:0}.rk li{display:flex;justify-content:space-between;gap:12px;padding:3px 0;border-top:2px dotted var(--papier2)}.rk li b{font-weight:normal}.rk li span{text-align:right;color:var(--tinte2)}.rk li.t b,.rk li .x{color:var(--blut)}'+
'.rk button{display:block;width:100%;min-height:50px;margin-top:12px;font:22px/1.1 "AT3 Text",ui-monospace,monospace;color:var(--tinte);background:var(--knopf);border:3px solid var(--rand);box-shadow:inset 0 0 0 2px var(--knopf-an);cursor:pointer}.rk button:active{background:var(--knopf-an)}.rk button.haupt{background:var(--blut);color:#f6ecd0}'+
'@media(max-height:500px){.rk>div{width:min(720px,100%);padding:9px 14px}.rk h2{font-size:28px}.rk p{margin:3px 0 6px}.rk ul{display:grid;grid-template-columns:1fr 1fr;column-gap:22px}.rk button{margin-top:8px;min-height:46px}}'+
'#rkSzene{position:fixed;inset:0;z-index:9600;background:#120e0a;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}#rkSzene canvas{display:block;width:100%;height:100%}#rkSzene div{position:absolute;left:12px;right:12px;bottom:max(14px,env(safe-area-inset-bottom));max-width:520px;margin:auto;box-sizing:border-box;padding:12px 14px;background:#d8c499;color:#24140a;border:3px solid #412614;box-shadow:inset 0 0 0 2px #b49c6c,0 5px 0 rgba(0,0,0,.4);font:24px/1.1 "AT3 Text",ui-monospace,monospace;font-variant-ligatures:none}#rkSzene small{display:block;margin-top:5px;font-size:18px;color:#5f3d23}'+
'body.at3-raub #bhud.has-mod{grid-template-rows:auto auto minmax(0,1fr) auto}body.at3-raub .bh-teams.many{grid-template-columns:1fr 1fr}body.at3-raub #kinoFilm .kf-bar{margin:0;border:0;border-radius:0}'+
'body.at3-raub .mg-gold,body.at3-raub .bh-mod{display:none!important}body.at3-raub #battleView [data-action=profilemenu]{display:none!important}body.at3-raub #battleView [data-action=surrender]{font-size:0!important}body.at3-raub #battleView [data-action=surrender] *{display:none}body.at3-raub #battleView [data-action=surrender]::after{content:"RETREAT";font-size:12px}';
function bis(f,ms){var t0=performance.now();return new Promise(function(ja,nein){(function t(){try{if(f()||ms&&performance.now()-t0>ms)return ja()}catch(e){return nein(e)}G.requestAnimationFrame(t)})()})}
// K wie bei fangkampf.js: {v, hole, melde, vor}
A.start=function(a,K){var boot=D.getElementById('kfBoot'),em=boot&&boot.querySelector('em'),b=a.platz,M=G.MG;F={a:a,K:K,X:null,erg:null,gesendet:false,b:b,leute:null};
 return Promise.all([fetch('sprache/raubkampf-en.json?v='+K.v).then(function(r){return r.json()}),K.hole('nachtkampf'),K.hole('fangplatz'),K.hole('raubflucht').catch(function(e){console.warn('Flucht',e)}),a.raub.leer?0:K.vor(a),a.boss?K.hole('wegkampf').then(function(){return K.hole('bosskampf')}):0]).then(function(x){TX=x[0];if(a.boss){Object.assign(TX,a.boss.worte);TX.feind.boss=x[0].feind.boss}T().tonkerne();if(em)em.textContent=TX.laedt[a.raub.leer?'leer':'kampf'];return G.AT3FANGPLATZ.lade(b)}).then(function(){return a.boss&&a.wl&&a.wl.gespanne.length?G.AT3WEGKAMPF.bilder(a.wl,a.spec).then(function(B){F.wagen=B.wagen}):0}).then(function(){
  // Fehlte beim Auftrag das eigene Bild (oder fehlt es jetzt), stünde Gemaltes neben den Hindernissen des Kampfs: dann überall die Geländekarte
  var P=G.AT3FANGPLATZ,gleich=function(){return JSON.stringify(P.hindernisse(b))===JSON.stringify(a.raub.h)};if(!gleich()){b.k=0;if(!gleich()){delete b.k;console.warn('RZ5: Bild und Hindernisse weichen ab')}}
  var m=F.maler=P.maler(b),fertig=false;if(m.ganz)m.ganz().then(function(){fertig=true},function(){fertig=true});return bis(function(){return m.schritt(4)}).then(function(){return m.ganz?bis(function(){return fertig&&m.schritt(4)},4000):0})}).then(function(){
  var st=D.createElement('style');st.textContent=CSS;D.head.appendChild(st);hut(M);if(a.raub.leer){szene();if(boot)boot.remove();K.melde({art:'laeuft'});return}
  umhuelle();F.X=neu(a);los();if(boot)boot.remove();K.melde({art:'laeuft'})})};
function los(){var M=G.MG,S=M.s,X=F.X,P=G.AT3FANGPLATZ,b,bg,zs;S.battle=null;try{M.ui.click('nav:home')}catch(e){console.warn(e)}
 M.stains=[];M.limbs=[];M.swings=[];M.floaters=[];M.shake=0;[].concat(M.fx||[],M.shots||[]).forEach(function(p){p.active=false});if(G.AT3TOETER)G.AT3TOETER.an(M);if(G.AT3CHRONIK)G.AT3CHRONIK.an(M);
 S.options.speed=1;P.imKampf(M,F.maler,F.b);bg=M.missionBackdrop;zs=M.drawSprite;
 // Weglaufende Arbeiter stehen als Bilder ohne Größe in der Hindernisliste: 1.0 sortiert sie nach der Tiefe ein und rechnet nicht mit ihnen
 M.missionBackdrop=function(c){var s=S.battle;if(M.nkBild&&s&&s.raub)M.nkBild(s);if(F.leute&&s)F.leute.schritt(s.paused?0:null);bg.apply(this,arguments)};
 M.drawSprite=function(c,o){return o.rk?o.rk(c):o.flucht?(o.flucht(c),true):o.wagen&&F.wagen?G.AT3WEGKAMPF.malWagen(M,c,o):zs.apply(this,arguments)};
 b=bau(X);S.roster=X.blau.map(function(u){return u.g});if(F.a.raub.leute.length){F.leute=volk(F.a);F.leute.renn();b.obstacles=b.obstacles.concat(F.leute.L.map(function(f){return f.o}));if(F.leute.FL)b.obstacles=b.obstacles.concat(F.leute.FL.extra)}
 if(F.wagen)b.obstacles=b.obstacles.concat(F.wagen);
 S.battle=b;F.t0=performance.now();M.ui.render()}
// Einmal je Fenster: kein Publikum, kein Moderator, Retreat statt Aufgeben, Ende
function umhuelle(){var M=G.MG,S=M.s;D.body.classList.add('at3-raub');function raub(){return S.battle&&S.battle.raub}
 var seite=M.ui.getPage;M.ui.getPage=function(){return raub()?'outside':seite.apply(this,arguments)};      // audio.js: draußen gibt es keine Ränge
 var sp=M.speakLine;M.speakLine=function(t,wer){return raub()&&wer==='moderator'?undefined:sp.apply(this,arguments)};
 [[M,'sound'],[M.audioEngine,'sound']].forEach(function(p){var o=p[0],f=o&&o[p[1]];if(typeof f==='function')try{o[p[1]]=function(k){return raub()&&/^(crowd|jubel|laugh|boo|win|applause)$/.test(k)?undefined:f.apply(this,arguments)}}catch(e){}});
 var hud=M.updateBattleHUD;M.updateBattleHUD=function(){var b0=S.battle,b,tm;if(b0&&b0.raub)b0.log.slice(0,6).forEach(function(l){if(/crowd/i.test(l.text))l.text=l.text.replace(/[^.!?]*\bcrowd\b[^.!?]*[.!?]/gi,'').trim()||l.text});
  var r=hud.apply(this,arguments);b=S.battle;if(b&&b.raub){if(b.actors.length>7){tm=D.querySelector('#bhud .bh-teams');if(tm&&!tm.classList.contains('many'))tm.classList.add('many')}if(b.ende&&!F.erg&&b===F.X.b)fertig()}return r};
 D.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-action="surrender"],[data-action="profilemenu"]');if(!t||!raub())return;e.preventDefault();e.stopImmediatePropagation();if(t.dataset.action==='surrender')frage()},true);M.surrender=function(){frage()};
 T().sparen(M)}
function frage(){var b=F.X.b,pause,v;if(b.ende||F.erg||D.getElementById('rkFrage'))return;pause=b.paused;b.paused=true;v=D.createElement('div');v.className='rk';v.id='rkFrage';
 v.innerHTML='<div role="dialog" aria-labelledby="rkF"><h2 id="rkF">'+esc(TX.rueckzug)+'?</h2><p>'+esc(TX.rueckfrage.replace(/\{boss\}/g,F.a.boss?F.a.boss.name:''))+'</p><button type="button" data-r="1">'+esc(TX.rueckzug)+'</button><button type="button" data-r="0">'+esc(TX.bleiben)+'</button></div>';
 D.body.appendChild(v);v.onclick=function(e){var t=e.target.closest&&e.target.closest('[data-r]');if(!t)return;v.remove();b.paused=pause;if(t.dataset.r==='1'&&abbruch(F.X)){try{G.MG.injuryShots.skip()}catch(x){}fertig()}}}
function fertig(){if(F.erg)return;var e=F.erg=ergebnis(F.X);e.angesehen=true;e.dauerMs=Math.round(performance.now()-F.t0);
 var t0=performance.now(),still=0;setTimeout(function warte(){var I=G.MG.injuryShots,l=I&&(I.arena||(I.pending||[]).length);still=l?0:still+1;if(still<3&&performance.now()-t0<12000)return setTimeout(warte,250);tafel()},e.ausgang==='rueckzug'?100:900)}
function tafel(){if(D.getElementById('rkTafel'))return;var e=F.erg,a=F.a,k=e.ausgang,W=TX.aus[k==='leer'&&!a.raub.leute.length?'nachtleer':k],L=[],n={tot:0,unten:0,steht:0},v=D.createElement('div'),gut=k==='sieg'||k==='leer',h=hash(a.id);
 if(k==='leer')L.push('<li><b>'+esc(TX.alle)+'</b></li>');
 e.einheiten.forEach(function(u){if(u.team!==0)return;if(a.boss&&a.boss.gefesselt.indexOf(u.key)>=0&&e.befreit.indexOf(u.key)<0&&e.sieger!==0){L.push('<li><b>'+esc(u.name)+'</b><span>'+esc(TX.gefesselt)+'</span></li>');return}var z=u.tot?'tot':u.unten?'unten':u.schwer?'schwer':u.verletzt?'verletzt':'heil';L.push('<li><b>'+esc(u.name)+'</b><span'+(u.tot?' class="x"':'')+'>'+esc(TX.mann[z])+'</span></li>')});
 e.einheiten.forEach(function(u){if(u.team!==1)return;var z=u.tot?'tot':u.unten?'unten':'steht';if(u.eigen){L.push('<li><b>'+esc(u.name)+'</b><span'+(u.tot?' class="x"':'')+'>'+esc(TX.eigen[z])+'</span></li>');return}if(u.key===a.raub.boss){L.push('<li class="t"><b>☠ '+esc(u.name)+'</b><span>'+esc(z==='unten'&&u.g&&u.g.lebt3&&TX.feind.boss||TX.feind[z])+'</span></li>')}else n[z]++});if(a.boss){W=[W[0].replace(/\{boss\}/g,a.boss.name),W[1].map(function(s){return s.replace(/\{boss\}/g,a.boss.name)})]}if(n.tot+n.unten+n.steht)L.push('<li class="t"><b>'+esc(TX.gegner.alle)+'</b><span>'+esc(fuell(TX.zaehl,n))+'</span></li>');
 v.className='rk';v.id='rkTafel';v.innerHTML='<div role="dialog" aria-labelledby="rkT"><h2 id="rkT">'+esc(W[0])+'</h2><p>'+esc(W[1][h%W[1].length])+(e.zeit?' <small>('+esc(fuell(TX.dauer,{s:Math.round(e.zeit)}))+')</small>':'')+'</p><ul>'+L.join('')+'</ul><button type="button" class="'+(gut?'haupt':'')+'">'+esc(TX.weiter[gut?'sieg':'sonst'])+'</button></div>';
 D.body.appendChild(v);v.querySelector('button').onclick=function(){if(F.gesendet)return;F.gesendet=true;F.K.melde({art:'ergebnis',ergebnis:e})}}
A.stand=function(){return F};

// ── Leute, die laufen: Arbeiter (und in der Szene der Trupp). Jede Figur ein kleines Bild, je Bild höchstens Z.budget ms Neuzeichnen, wer am längsten wartet zuerst ──
function volk(a,trupp){var M=G.MG,R=a.raub,m=G.AT3FANGPLATZ.groesse(a.platz),N=netz(R.h,R.W,R.H,[70,m.feld[1]-40,R.W-70,m.feld[3]+20]),L=[],letzt=0,rest=0,kosten=1.5,V0={L:L,t:0,renn:renn,schritt:schritt,neueste:0},HM=null,FL=null,nacht=a.platz.zeit==='nacht';
 function figur(g,x,y,art,i){g=kopie(g);if(M.ensureIdentity)M.ensureIdentity(g);if(g.tuch){g.appearance.cloth=g.tuch;delete g.tuch}var f={art:art,i:i,x:x,y:y,g:g,weg:[],v:0,warte:0,alt:-1,c:null,res:0,da:true,a:{g:g,x:0,y:0,a:art==='arb'?(i%2?Math.PI:0):0,state:'idle',phase:i*2.4,energy:100,ammo:0,moveSpeed:0,team:art==='arb'?1:0,bloodMarks:{}}};
  f.o={x:x,y:y,r:0,hp:0,type:'sprite',rk:function(c){return male(c,f)}};L.push(f);return f}
 R.leute.forEach(function(e,i){figur(e.g,e.x,e.y,'arb',i)});if(trupp)a.spec.blue.forEach(function(u,i){var p=R.trupp[i];var x=Math.max(90,p.x-430);figur(u.g,x,p.y,'wir',i).weg=strecke(N,x,p.y,p.x,p.y)});
 if(L.length&&trupp){HM=L.filter(function(f){return f.art==='arb'}).sort(function(p,q){return q.x-p.x})[0]||null;if(HM){HM.g.strohhut=1;HM.a.g=HM.g}}V0.hutmann=HM;if(L.length&&G.AT3RAUBFLUCHT&&G.AT3RAUBFLUCHT.an()){FL=V0.FL=G.AT3RAUBFLUCHT.neu({id:a.id,kampf:!trupp,hutmann:HM,rufe:TX.rufe,H:R.H,h:R.h,hutBoden:hutBoden});if(D.fonts&&D.fonts.load)D.fonts.load('20px "AT3 Text"').catch(function(){})}
 // Weg vom Trupp, auf eigener Höhe zum rechten Rand hinaus; hinter der Kampffläche verblassen sie, dort steht nur noch Gemaltes
 function renn(){L.forEach(function(f){if(f.art==='arb')fort(f,Z.renn*(.88+(hash(f.g.id)%25)/100),f.i*.13)});if(FL)FL.renn(L)}
 function fort(f,v,w){var c=zelle(N,m.feld[2],Math.max(m.cy+60,Math.min(m.feld[3]-20,f.y+(f.i%3-1)*18))),y=((c/N.nx|0)+.5)*ZE;f.weg=strecke(N,f.x,f.y,m.feld[2],y);f.weg.push([m.feld[2]+150,y]);f.v=v;f.warte=w||0;f.raus=1}V0.fort=fort;V0.zu=function(f,x,y,v){f.weg=strecke(N,f.x,f.y,x,y);f.v=v;f.raus=0};
 function schritt(dt){var n=performance.now()/1000;if(dt==null)dt=letzt?Math.min(.05,n-letzt):0;letzt=n;rest=Z.budget;V0.t+=dt;if(FL)FL.takt(dt,V0);L.forEach(function(f){var a=f.a,p=f.weg[0],d,s,ax=f.x,ay=f.y,ph=a.phase;if(!f.da)return;if(f.warte>0){f.warte-=dt;p=null}if(!p||!dt){if(!p){a.state='idle';a.moveSpeed=0}if(FL&&!p)FL.nach(f,ax,ay,dt);return}
   s=FL?FL.tempo(f,dt,f.v||Z.geh)*dt:(f.v||Z.geh)*dt;while(p&&s>0){d=Math.hypot(p[0]-f.x,p[1]-f.y);if(d<=s){f.x=p[0];f.y=p[1];s-=d;f.weg.shift();p=f.weg[0]}else{f.x+=(p[0]-f.x)/d*s;f.y+=(p[1]-f.y)/d*s;s=0}}
   if(FL)FL.nach(f,ax,ay,dt);else{a.a=Math.atan2(f.y-ay,f.x-ax);a.state=f.v>150?'charge':'move';a.x=f.x;a.y=f.y;if(M.updateLocomotion)M.updateLocomotion(a,ax,ay,ph,dt,1);a.x=a.y=0}f.o.x=f.x;f.o.y=f.y;f.geht=1;if(!f.weg.length){a.state='idle';a.moveSpeed=0;f.geht=0;if(f.raus){f.da=false;f.c=null}}});
  // Wer in diesem Bild neu gemalt wird
  L.filter(function(f){return f.da&&!(f.direkt=!!FL&&!FL.viel&&!nacht&&blass(f)===1)}).sort(function(p,q){return p.alt-q.alt}).forEach(function(f){if(FL){f.neu=!f.c||rest>0&&n-f.alt>(FL.viel?.04:0)||n-f.alt>.12;if(f.neu)rest-=kosten;return}f.neu=!f.c||n-f.alt>(f.geht||f.weg.length?.05:.16)&&rest>0;if(f.neu)rest-=kosten})}
 function blass(f){return f.raus?Math.max(0,Math.min(1,(m.feld[2]+140-f.x)/100)):1}
 function male(c,f){if(!f.da)return true;if(FL){if(!FL.sicht(c,f.x,f.y,90))return true;if(f.direkt){FL.direkt(c,f);return true}}var T0=c.getTransform(),res=Math.max(.75,Math.min(3,Math.ceil(T0.a*4)/4)),l=84*res,ob=136*res,w=Math.ceil(2*l),h=Math.ceil(ob+30*res),t;
  if(!f.c||f.neu||Math.abs(f.res-res)>.6){t=performance.now();if(!f.c||f.c.width!==w||f.c.height!==h){f.c=D.createElement('canvas');f.c.width=w;f.c.height=h}var g=f.c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.save();g.translate(l,ob);g.scale(res/.6,res/.6);if(FL)FL.zeichne(g,f);else M.renderLudusActors(g,[Object.assign({},f.a,{x:0,y:0})]);g.restore();
   if(nacht){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(14,22,52,.2)';g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over'}f.res=res;f.alt=performance.now()/1000;f.neu=false;kosten=kosten*.8+(performance.now()-t)*.2}
  var q=1/f.res,al=c.imageSmoothingEnabled,ga=c.globalAlpha,k=blass(f);c.imageSmoothingEnabled=true;c.globalAlpha=ga*k;c.drawImage(f.c,f.x-84,f.y-136,f.c.width*q,f.c.height*q);c.globalAlpha=ga;c.imageSmoothingEnabled=al;return true}
 return V0}
// Strohhut in Figurenkoordinaten, sitzt nur auf dem Kopf des einen Manns. Derselbe Hut liegt danach am Boden
var STROH=[[-14,-13,28,3,'#2b2115'],[-13,-13,26,2,'#d8b25c'],[-13,-12,26,1,'#a67f36'],[-8,-20,16,8,'#2b2115'],[-7,-19,14,7,'#d8b25c'],[-7,-19,14,1,'#f0d58c'],[-7,-15,14,2,'#7a2a1c'],[3,-18,3,2,'#b98f42'],[-5,-17,2,1,'#b98f42'],[9,-13,2,1,'#2b2115']];
function hut(M){if(M.rkHut)return;M.rkHut=1;var F0=M.figureDecor;M.figureDecor=function(a,P){if(F0)F0.apply(this,arguments);if(P.layer!=='front'||!a||!a.g||!a.g.strohhut||a.g.hutweg)return;STROH.forEach(function(r){P.rect(P.head.x+r[0],P.head.y+r[1]+6,r[2],r[3],r[4])})}}
function hutBoden(c,x,y,dreh){c.save();c.translate(x,y);c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(0,1,15,4,0,0,Math.PI*2);c.fill();c.rotate(dreh||0);STROH.forEach(function(r){c.fillStyle=r[4];c.fillRect(r[0],r[1]+11,r[2],r[3])});c.restore()}

// ── Szene ohne Wachen: Der Trupp kommt, die Arbeiter rennen, einer kehrt um und holt seinen Hut. Nur Bild, nichts wird gewürfelt; antippen überspringt sie ──
function szene(){var a=F.a,P=G.AT3FANGPLATZ,b=F.b,VO=volk(a,true),v=D.createElement('div'),cv=D.createElement('canvas'),tx=D.createElement('div'),c=cv.getContext('2d',{alpha:false}),hind=P.hindernisse(b),zeichner=P.zeichner(b),m=P.groesse(b),h0=hash(a.id),HM=VO.hutmann,ph='',t=0,letzt=0,cam=null,Hb=null,ende=false,raf=0,ARB=VO.L.filter(function(f){return f.art==='arb'}),WIR=VO.L.filter(function(f){return f.art==='wir'}),FL=VO.FL,st=F.messung={bilder:0,ms:0,alle:[]};
 v.id='rkSzene';v.appendChild(cv);v.appendChild(tx);D.body.appendChild(v);G.MG.s.battle=null;v.onclick=schluss;
 function sag(k){ph=k;t=0;var L=TX.szene[k];tx.innerHTML=esc(fuell(L[h0%L.length],{wer:HM?String(HM.g.name).split(' ')[0]:''}))+'<small>'+esc(TX.tippen)+'</small>'}
 function schluss(){if(ende)return;ende=true;G.cancelAnimationFrame(raf);F.erg=leer(a);F.erg.angesehen=true;tx.remove();tafel()}F.szene={schluss:schluss,phase:function(){return ph},t:function(){return t},VO:VO,cam:function(){return cam},hut:function(){return Hb},weiter:function(dt){lauf(dt);bild(dt)}};
 function schau(f,l){f.a.a=l?Math.PI:0}
 function lauf(dt){t+=dt;VO.schritt(dt);
  if(ph==='ruhe'&&t>2){sag('merken');ARB.forEach(function(f){schau(f,true)})}
  else if(ph==='merken'&&t>1.3){sag('rennen');VO.renn()}
  else if(ph==='rennen'){if(HM&&!Hb&&t>.75&&(!FL||FL.hutFrei(HM)||t>1.5)){Hb={x:HM.x-14,y:HM.y+2,z:62,vz:60,dreh:0};HM.g.hutweg=1;HM.c=null}
   if(HM&&t>2.1){HM.weg=[];HM.geht=0;HM.a.state='idle';HM.a.moveSpeed=0;HM.raus=0;if(FL){FL.tut(HM,'tastet');FL.sagt(HM,'hut')}sag('hut')}}
  else if(ph==='hut'){if(t>.55)schau(HM,true);if(t>1.9){if(FL)FL.tut(HM,'');VO.zu(HM,Hb.x+20,Hb.y,Z.hutRenn*.8);sag('zurueck')}}
  else if(ph==='zurueck'&&!HM.weg.length&&t>.3){schau(HM,true);HM.greift=1;if(FL)FL.tut(HM,'greift');sag('nimmt')}
  else if(ph==='nimmt'){if(Hb&&t>.6){Hb=null;HM.g.hutweg=0;HM.c=null;if(FL)FL.tut(HM,'setzt')}if(FL&&t>1.2&&t<=2)FL.tut(HM,'winkt');if(t>2){if(FL)FL.tut(HM,'');VO.fort(HM,Z.hutRenn);sag('weg')}}
  else if(ph==='weg'&&t>2.6)schluss();else if(ph==='niemand'&&t>4)schluss();
  if(Hb&&Hb.z>0){Hb.vz-=260*dt;Hb.z=Math.max(0,Hb.z+Hb.vz*dt);Hb.x-=40*dt;Hb.dreh+=dt*7;if(!Hb.z)Hb.dreh=.12}}
 function ziel(W,H){var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,L=ph==='ruhe'||ph==='merken'||!ARB.length?ARB.concat(WIR.slice(0,3)):ph==='rennen'?ARB.filter(function(f){return f.da&&f.x<m.W-150}).concat(HM?[HM,HM]:[]):[HM],zm=ph==='ruhe'||ph==='merken'||ph==='rennen'||ph==='niemand'?1.15:1.7;
  if(Hb&&ph!=='rennen')L=L.concat([Hb]);L.forEach(function(f){if(!f)return;x0=Math.min(x0,f.x);x1=Math.max(x1,f.x);y0=Math.min(y0,f.y-50);y1=Math.max(y1,f.y)});if(x0>x1){x0=m.cx-200;x1=m.cx+200;y0=m.cy-60;y1=m.cy+60}
  var mn=Math.max(W/m.W,H/m.H),z=Math.max(mn,Math.min(zm*W/600,Math.min(W/(x1-x0+190),H/(y1-y0+260)))),hw=W/2/z,hh=H/2/z;z=Math.min(z,3*(W<H?W/390:H/390)/1.6);z=Math.max(mn,z);hw=W/2/z;hh=H/2/z;
  return{x:Math.max(hw,Math.min(m.W-hw,(x0+x1)/2)),y:Math.max(hh,Math.min(m.H-hh,(y0+y1)/2+40/z*H/844)),z:z}}
 function bild(dt){var t0=performance.now(),d=Math.min(2,G.devicePixelRatio||1),W=Math.round(v.clientWidth*d),H=Math.round(v.clientHeight*d);if(!W||!H)return;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;cam=null}
  var q=ziel(W,H),k=cam?1-Math.exp(-dt*3):1;if(!cam)cam=q;cam={x:cam.x+(q.x-cam.x)*k,y:cam.y+(q.y-cam.y)*k,z:cam.z*Math.pow(q.z/cam.z,k)};if(!F.maler.fertig&&F.maler.schritt)F.maler.schritt(2);
  c.setTransform(1,0,0,1,0,0);c.fillStyle='#120e0a';c.fillRect(0,0,W,H);c.translate(Math.round(W/2-cam.x*cam.z),Math.round(H/2-cam.y*cam.z));c.scale(cam.z,cam.z);c.imageSmoothingEnabled=false;P.grund(c,F.maler,b);
  var FI=VO.L.filter(function(f){return f.da}),O=FI.map(function(f){return[f.y,function(){f.o.rk(c)}]}).concat(hind.map(function(h){return[h.y,function(){zeichner(c,h,FI)}]}));if(Hb)O.push([Hb.y,function(){hutBoden(c,Hb.x,Hb.y-Hb.z,Hb.dreh)}]);O.sort(function(p,q){return p[0]-q[0]}).forEach(function(e){e[1]()});
  // Ausrufezeichen über jedem, der den Trupp bemerkt
  if(ph==='merken'&&t>.15)ARB.forEach(function(f){var x=Math.round(f.x),y=Math.round(f.y-108-Math.max(0,Math.sin(Math.min(1,(t-.15)*4)*Math.PI))*9);c.fillStyle='#24140a';c.fillRect(x-6,y-3,12,30);c.fillStyle='#ffd24a';c.fillRect(x-3,y,6,14);c.fillRect(x-3,y+18,6,6)});
  if(F.maler.vorn)F.maler.vorn(c);if(FL){FL.staubMalen(c);FL.blasen(c)}var ms=performance.now()-t0;st.bilder++;st.ms+=ms;st.alle.push(ms);if(st.alle.length>900)st.alle.shift()}
 sag(ARB.length?'ruhe':'niemand');if(G.matchMedia&&G.matchMedia('(prefers-reduced-motion:reduce)').matches){VO.schritt(0);bild(0);schluss();return}
 (function takt(j){if(ende)return;var n=j||performance.now(),dt=letzt?Math.min(.05,Math.max(0,(n-letzt)/1000)):0;letzt=n;if(!F.szene.halt){lauf(dt);bild(dt)}if(!ende)raf=G.requestAnimationFrame(takt)})()}
A.Z=Z;
G.AT3RAUBKAMPF=A;if(typeof module!=='undefined'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:globalThis);
