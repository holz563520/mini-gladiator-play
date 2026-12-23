// WAS DIE DATEI TUT: Die Liste „Cage 'Em All“ (BESTIENTAFEL_FAHRPLAN.md, Schritt CE4): self.L4ALBUM. Alle Tierarten und Rassen aus dem Album (tieralbum.js, Frage album) auf einem Blatt über dem
// ganzen Bildschirm: Reiter je Klasse, drei Filter, je Art eine Zeile mit echtem Bild (fehlt sie: dasselbe Bild als Umriss), Totenköpfen, Kreidehaken für ♂ und ♀ und Stempel.
// Antippen klappt das Blatt der Art auf: großes Bild, Tag des Fangs, wo sie lebt, Fakten (tierfakten.js).
//   auf({art})  öffnet die Liste; mit art (Kennung oder Haken wie 'loewe:w') gleich beim aufgeklappten Tier. Ohne art springt sie nach einem Fang zum neuen Tier und stempelt.
//   zu() · offen() · bereit() · t(k) Text · mess Zähler
// · Haken: Kreidestrich = ist da, gestrichelt auf hellem Grund = verkauft, leer = fehlt (auch ohne Farbe zu unterscheiden).
// · Keine eigene Tierliste: Arten und Klassen kommen aus dem Album, das Bild aus der Angabe „quelle“ in daten/tiere.json und tierkatalog.json. Neue Arten stehen von selbst da.
// · Bilder: Zeichner aus 1.0 (hund.js, baer.js, katze.js, stier.js, unverändert) in einem eigenen Hintergrundkern, immer nur einer Klasse, ein Tier nach dem anderen, Sichtbares zuerst.
//   Löwinnen ohne Mähne wie loewenblatt.js. Höchstens BILD_MB im Speicher. Kann der Browser das nicht, bleibt die Zeile ohne Bild.
// · Kosten: geschlossen nichts (nur ein Ohr für at3:tieralbum). Offen steht das Spielfeld still (L4.ruhe), gezeichnet werden nur sichtbare Zeilen. Beim Schließen ist alles frei.
// · CE6 „The Coop“: letzter Reiter mit den 120 Hahnenrassen aus dem Album (haehne), eigener Titel und eigene Prozentzahl im Kopf, Texte unter „hahn“. Bilder aus hahn/zeichner.js, die Gruppendatei
//   einer Rasse lädt erst, wenn sie zu sehen ist. Ohne Fakt (sprache/hahnfakten-en.json, CE6b und CE6c) fehlt der Faktenblock einfach. Notausschalter ?ce6=0: kein Reiter.
// Nichts im Spielstand (Zettel „New“ nimmt der Befehl ceGesehen ab). Zurück-Taste und Escape schließen. Notausschalter ?ce=0, ?ce4=0. Texte sprache/tieralbum-en.json.
(function(root){
'use strict';
var D=root.document,Q=root.location&&root.location.search||'';if(!D||/[?&]ce[14]?=0(?![0-9])/.test(Q))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var ZH=92,BILD_MB=4,PB=104,PH=76,FILTER=['alle','fehlt','da'],LIBS={'hund.js':'hund','baer.js':'baer','katze.js':'katze','stier.js':'stier'};
var TX=null,BIO={},QUELLE={},MESS={bilder:0,bildMs:0,bildMax:0,zeilen:0,zeilenMax:0,bytes:0,bytesMax:0,fehler:''};
var RUHIG=root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches;
function ESC(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function t(k,w,roh){var s=roh!=null?roh:TX&&TX[k]!=null?TX[k]:'';return w?String(s).replace(/\{(\w+)\}/g,function(m,n){return w[n]!=null?w[n]:m}):s}
// Text der offenen Seite: bei den Hähnen zuerst unter „hahn“
function tx(k,w){var H=S.klasse==='hahn'&&TX&&TX.hahn;return H&&H[k]!=null?w?t('',w,H[k]):H[k]:t(k,w)}
function url(p){return BASIS+'../'+p+(V?'?v='+V:'')}
function json(p){return root.fetch(url(p)).then(function(r){if(!r.ok)throw new Error(p+' '+r.status);return r.json()})}
var BEREIT=json('sprache/tieralbum-en.json').then(function(j){TX=j;return true}).catch(function(e){if(root.console)console.warn('CE4 texts:',e);return false});
function kern(){var S=root.AT3SPIEL;return S&&S.kern?S.kern():null}
function bereit(){var K=kern();return !!(TX&&K&&K.album)}

// ── Was seit dem letzten Öffnen geschah ──
var NEU=[],TOT={};
root.addEventListener('at3:tieralbum',function(e){var d=e.detail||{};
 (d.neu||[]).forEach(function(k){delete TOT[k];NEU=NEU.filter(function(x){return x!==k});NEU.push(k)});(d.weg||[]).forEach(function(k){TOT[k]=1;NEU=NEU.filter(function(x){return x!==k})});
 if(OFFEN)holen().then(function(){if(!OFFEN)return;kopf();neu(false)})});
function artVon(k){return String(k||'').replace(/:[mw]$/,'')}

// ══════ Zeichen als kleine Pixelbilder (die Schrift kennt sie nicht, Handys machten sonst bunte Bildchen daraus) ══════
function svg(b,h,p,z){return '<svg viewBox="0 0 '+b+' '+h+'" width="'+b*z+'" height="'+h*z+'" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="'+p+'"/></svg>'}
var ZEI={m:svg(9,9,'M5 0h4v4h-1v-2h-1v1h-1v1h-1v-1h1v-1h1v-1h-2zM1 3h4v1h1v4h-1v1h-4v-1h-1v-4h1zM1 4v4h4v-4z',2),w:svg(7,10,'M1 0h5v1h1v4h-1v1h-2v1h2v1h-2v2h-1v-2h-2v-1h2v-1h-2v-1h-1v-4h1zM1 1v4h5v-4z',2),
 kopf:svg(7,7,'M1 0h5v1h1v3h-1v1h-1v2h-1v-1h-1v1h-1v-2h-1v-1h-1v-3h1zM1 2v2h2v-2zM4 2v2h2v-2z',2)};
function strich(st){return st===2?'<svg class="ce4hk" viewBox="0 0 32 32" aria-hidden="true"><path d="M6 17l7 9L27 5" /><path d="M7 19l6 6L25 8" class="d"/></svg>':st===1?'<svg class="ce4hk alt" viewBox="0 0 32 32" aria-hidden="true"><path d="M6 17l7 9L27 5"/></svg>':''}
function koepfe(n){var h='<span class="ce4sk" role="img" aria-label="'+ESC(t('gefahr',{n:n}))+'">';for(var i=0;i<5;i++)h+='<i'+(i<n?'':' class="o"')+'>'+ZEI.kopf+'</i>';return h+'</span>'}

// ══════ Tierbilder: Hintergrundkern je Klasse ══════
// Auftrag {nr, sorte, weib, seed, w, h} → {nr, bild (ImageBitmap), ms}. Das Tier steht, schaut nach rechts, mit den Füßen am unteren Rand. Kleine Arten bleiben etwas kleiner als große.
// Hähne: Punktraster aus hahn-engine.js mit den Rassen aus at3/hahn, ein Rasterpunkt = d.p Bildpunkte, damit es zu den anderen Tieren passt. Große Rassen füllen das Bild, Zwerge bleiben kleiner.
function hahnZeichner(G,HB,v){var X=G.CF,H=G.AT3HAHN,B=G.AT3HAHNBILD,LAD={};B.haken(X);
 return function(d){var r=H.nach[d.sorte];if(!r)throw new Error('breed '+d.sorte);if(!LAD[r.grp]){G.importScripts(HB+'gruppe-'+r.grp+'.js'+v);LAD[r.grp]=1}
  var R=H.neu(X,d.seed,{rasse:r.id,tag:0,minQuality:5,maxQuality:7}),w=Math.floor(d.w/d.p),h=Math.floor(d.h/d.p),f=Math.max(.72,Math.min(1,Math.pow(r.cm/76,.35)));
  function mal(W,Hh,ox,oy,s){var g=new X.PixGrid(W,Hh),P=new X.Painter(g);P.setT(ox,oy,s,1,0,0,-14);X.drawRoosterSide(P,R,{},0);var x0=W,x1=-1,y0=Hh,y1=-1,x,y;
   for(y=0;y<Hh;y++)for(x=0;x<W;x++)if(g.d[y*W+x]>>>24>120){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x1<0)throw new Error('empty '+r.id);return{g:g,x0:x0,x1:x1,y0:y0,y1:y1}}
  var q=2,m=mal(260,220,130,180,q),k=Math.min((w-6)/((m.x1-m.x0+1)/q),(h-5)/((m.y1-m.y0+1)/q))*f,ox=Math.round(w/2-((m.x0+m.x1+1)/2-130)/q*k),oy=Math.round(h-3-(m.y1+1-180)/q*k),e=mal(w,h,ox,oy,k);
  var a=new OffscreenCanvas(w,h),c=new OffscreenCanvas(d.w,d.h),g=c.getContext('2d');a.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(e.g.d.buffer,e.g.d.byteOffset,w*h*4),w,h),0,0);
  g.imageSmoothingEnabled=false;g.drawImage(a,0,0,w*d.p,h*d.p);return{bild:c.transferToImageBitmap(),s:r.cm}}}
function zeichner(G,L){var X=G[{hund:'DOG',baer:'BAER',katze:'KATZE',stier:'STIER'}[L]],CM=180/81,REF={hund:62,baer:80,katze:78,stier:110}[L];
 return function(d){var male;
  if(L==='hund'){var h=X.create(d.sorte,d.seed),a={dog:h,P:X.params(h),id:null,g:{dead:false,name:h.name},team:0,mode:'stand',clock:1,duration:1,cyc:0,moveSpeed:0,wounds:[],gore:{},bleed:{},mouthBlood:0,energy:100,hit:0,z:0,spray:[],a:0,down:false,raceStretch:1};
   male=function(c,x,y,k){X.draw(c,a,x,y,k,1,{time:0,noShadow:true,pool:false})}}
  else{var T=X.create(d.sorte,d.seed),A=T.appearance||{};
   if(L==='katze'&&A.mane>.1){if(d.weib){A.mane=.01;T.height=Math.round(T.height*.88);T.length=Math.round(T.length*.9);T.sex='Female'}else A.mane=Math.max(A.mane,1)}
   var b=X.actor(T,'stand'),z=0;b.facing=1;for(var i=0;i<20;i++){z+=1/30;X.step(b,1/30,z)}
   male=function(c,x,y,k){X.draw(c,b,x,y,k,1,{time:z,noShadow:true})}}
  var W=640,H=480,q=1.6,c=new OffscreenCanvas(W,H),g=c.getContext('2d',{willReadFrequently:true}),x0=W,x1=-1,y0=H,y1=-1,n,x,y;male(g,W/2,H*.8,q);
  n=new Uint32Array(g.getImageData(0,0,W,H).data.buffer);for(y=0;y<H;y++)for(x=0;x<W;x++)if(n[y*W+x]>>>24>120){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0)throw new Error('empty '+d.sorte);var bw=(x1-x0+1)/q,bh=(y1-y0+1)/q,f=Math.max(.78,Math.min(1,Math.pow(Math.sqrt(bw*bh)/REF,.7))),P=Math.round(d.h*.05),k=Math.min((d.w-2*P)/bw,(d.h-2*P)/bh)*f;
  c=new OffscreenCanvas(d.w,d.h);g=c.getContext('2d');g.imageSmoothingEnabled=false;male(g,Math.round(d.w/2-((x0+x1+1)/2-W/2)/q*k),Math.round(d.h-P-(y1+1-H*.8)/q*k),k);return{bild:c.transferToImageBitmap(),s:Math.sqrt(bw*bh)}}}
function quelleText(L){var v=V?'?v='+V:'',HB=new URL('../hahn/',SKRIPT).href,hahn=L==='hahn';return 'self.window=self;self.MG={s:{},clamp:function(v,a,b){return v<a?a:v>b?b:v},dist:function(a,b){return Math.hypot(a.x-b.x,a.y-b.y)},angle:function(a,b){return Math.atan2(b.y-a.y,b.x-a.x)}};\n'+
 'importScripts('+(hahn?[new URL('../../hahn-engine.js'+v,SKRIPT).href,HB+'rassen.js'+v,HB+'zeichner.js'+v].map(function(u){return JSON.stringify(u)}):(L==='hund'?['hund']:[L,L+'-koepfe']).map(function(n){return JSON.stringify(new URL('../../'+n+'.js'+(V?'?v='+V:''),SKRIPT).href)})).join(',')+');var Z=('+(hahn?hahnZeichner:zeichner).toString()+')(self,'+JSON.stringify(hahn?HB:L)+','+JSON.stringify(v)+');\n'+
 'onmessage=function(e){var d=e.data,t=performance.now();try{var r=Z(d);postMessage({nr:d.nr,bild:r.bild,s:r.s,ms:performance.now()-t},[r.bild])}catch(x){postMessage({nr:d.nr,fehler:String(x&&x.message||x)})}}'}
var WK=null,WKL='',WARTET='',NR=0,CACHE=new Map(),WILL=[];
function wkWeg(){if(WK){WK.terminate();WK=null}WKL='';WARTET=''}
function lib(a){if(a.klasse==='hahn')return{L:'hahn',s:a.id.slice(5)};var q=QUELLE[a.id];if(q&&LIBS[q.datei])return{L:LIBS[q.datei],s:q.rasse||q.sorte};var m=/^hund\.(.+)$/.exec(a.id);return m?{L:'hund',s:m[1]}:null}
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
function bild(a,g,w,h){var k=a.id+':'+(g==='w'?'w':'m')+'@'+w+'x'+h,b=CACHE.get(k);if(b!==undefined){CACHE.delete(k);CACHE.set(k,b);return b}WILL.push({k:k,a:a,g:g,w:w,h:h});return null}
function merke(k,b){CACHE.set(k,b);if(b)MESS.bytes+=b.width*b.height*4;if(MESS.bytes>MESS.bytesMax)MESS.bytesMax=MESS.bytes}
function platz(n){if(MESS.bytes+n<=BILD_MB*1048576)return;CACHE.forEach(function(b,k){if(b&&MESS.bytes+n>BILD_MB*1048576){MESS.bytes-=b.width*b.height*4;b.close();CACHE.delete(k)}})}
function weiter(){if(!OFFEN||WARTET||!WILL.length)return;var w=null;while(WILL.length&&!w){w=WILL.shift();if(CACHE.has(w.k))w=null}if(!w)return;var q=lib(w.a);
 if(!q||!q.s||!root.Worker||!root.OffscreenCanvas){merke(w.k,false);return weiter()}
 if(WKL!==q.L){wkWeg();try{var u=URL.createObjectURL(new Blob([quelleText(q.L)],{type:'text/javascript'}));WK=new Worker(u);URL.revokeObjectURL(u);WKL=q.L}catch(x){MESS.fehler=String(x);merke(w.k,false);return}
  WK.onerror=function(e){if(e.preventDefault)e.preventDefault();MESS.fehler='worker: '+(e.message||'?');var k=WARTET;wkWeg();if(k)merke(k,false);planen()}
  WK.onmessage=function(e){var d=e.data;if(d.nr!==NR){if(d.bild)d.bild.close();return}var k=WARTET;WARTET='';if(d.bild){platz(d.bild.width*d.bild.height*4);merke(k,d.bild);MESS.bilder++;MESS.bildMs+=d.ms;MESS.bildMax=Math.max(MESS.bildMax,d.ms);(MESS.s||(MESS.s={}))[k]=d.s}else{MESS.fehler=k+' '+d.fehler;merke(k,false)}planen()}}
 WARTET=w.k;WK.postMessage({nr:++NR,sorte:q.s,weib:w.g==='w'?1:0,seed:hash(w.a.id+w.g),w:w.w,h:w.h,p:Math.max(1,Math.round(dpr()))})}
// Bild in eine Leinwand: da oder verkauft in Farbe mit Bodenschatten, sonst als dunkler Umriss. true = fertig (auch, wenn es keins gibt)
function malen(cv,a,g,hat){var W=cv.width,H=cv.height,b=bild(a,g,W,H),c=cv.getContext('2d');c.clearRect(0,0,W,H);if(!b)return b===false;
 if(hat){c.fillStyle='rgba(36,20,10,.28)';c.beginPath();c.ellipse(W/2,H*.94,Math.min(W*.36,H*.62),H*.045,0,0,7);c.fill();c.drawImage(b,0,0);return true}
 c.drawImage(b,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#3a281a';c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over';return true}

// ══════ Blatt ══════
var P=null,OFFEN=false,DA=null,S={klasse:'',filter:'alle',art:''},L=[],POOL=[],BLATT=null,BH=0,RAF=0,RUHT=null,FOKUS=null,STEMPEL={},LAUFNR=0,IM=false,ERW=0;
function el(k){return P&&P.querySelector(k)}
function dpr(){return Math.min(2,Math.max(1,root.devicePixelRatio||1))}
function bauen(){stil();P=D.createElement('div');P.id='ce4';P.setAttribute('role','dialog');P.setAttribute('aria-modal','true');P.setAttribute('aria-label',t('titel'));
 P.innerHTML='<div class="ce4blatt"><div class="ce4kopf"><div class="ce4tit"><b>'+ESC(t('titel'))+'</b><span></span></div><div class="ce4zahl" role="img"></div><button class="ce4zu" data-ce4="zu" aria-label="'+ESC(t('zu'))+'">×</button></div>'+
  '<div class="ce4reiter" role="tablist"></div><div class="ce4filter"></div><div class="ce4rolle"><div class="ce4hoch"></div><p class="ce4leer">'+ESC(t('laedt'))+'</p></div></div>';
 D.body.appendChild(P);P.addEventListener('click',klick);el('.ce4rolle').addEventListener('scroll',planen,{passive:true})}
function ruhe(an){if(an&&D.documentElement.classList.contains('vb3c'))return;var U=root.L4U,I=U&&U.offen&&U.offen()?U.instanz():root.L4;if(an){if(I&&I.ruhe){RUHT=I;I.ruhe(true)}}else if(RUHT){var R=RUHT;RUHT=null;if(R===root.L4&&U&&U.offen&&U.offen())return;R.ruhe(false)}}
function skript(n,g){if(root[g])return Promise.resolve();return new Promise(function(ok){var s=D.createElement('script');s.src=BASIS+n+(V?'?v='+V:'');s.onload=ok;s.onerror=function(){s.remove();ok()};D.head.appendChild(s)})}
var DATEN=null;
function daten(){return DATEN||(DATEN=Promise.all([json('daten/tiere.json'),json('daten/tierkatalog.json'),json('sprache/fangbrett-en.json').catch(function(){return{}}),skript('tierfakten.js','L4TIERFAKTEN').then(function(){return root.L4TIERFAKTEN&&root.L4TIERFAKTEN.laden()})]).then(function(j){
  [j[0],j[1]].forEach(function(d){(d.arten||[]).forEach(function(a){if(a.quelle)QUELLE[a.id]=a.quelle})});for(var k in j[2])if(/^bio\.\d+$/.test(k))BIO[k.slice(4)]=j[2][k]},function(e){DATEN=null;throw e}))}
function holen(){var K=kern();return K&&K.album?K.album().then(function(d){if(d){if(d.haehne&&!/[?&]ce6=0(?![0-9])/.test(Q)){d.arten=d.arten.concat(d.haehne);d.klassen.push({id:'hahn',hat:d.coop.hat,alle:d.coop.alle})}DA=d}return d}):Promise.resolve(null)}

function auf(o){if(!bereit())return false;o=o||{};var nr=++LAUFNR;if(!OFFEN){OFFEN=true;FOKUS=D.activeElement;bauen();D.documentElement.classList.add('ce4offen');ruhe(true);verlaufAn();root.addEventListener('keydown',taste,true);root.addEventListener('resize',groesse);el('.ce4zu').focus({preventScroll:true})}
 Promise.all([holen(),daten()]).then(function(r){if(!OFFEN||nr!==LAUFNR)return;if(!r[0])throw new Error('no album');zeige(o)}).catch(function(e){MESS.fehler=String(e);if(OFFEN&&nr===LAUFNR&&!L.length)leer(t('kaputt'))});return true}
function finde(id){id=artVon(id);return DA&&DA.arten.filter(function(a){return a.id===id})[0]||null}
function zeige(o){var ziel=o.art&&finde(o.art),fang=null;NEU=NEU.filter(finde);STEMPEL={};
 if(!ziel&&NEU.length){var W=NEU.filter(function(k){return !/^hahn\./.test(k)});if(!W.length)W=NEU;fang=finde(W[W.length-1]);      // ein Fang geht vor dem Kauf eines Hahns
  NEU.forEach(function(k){STEMPEL[artVon(k)]=1})}NEU=[];var z=ziel||fang;
 if(z){S.klasse=z.klasse;S.filter='alle'}if(!DA.klassen.some(function(k){return k.id===S.klasse}))S.klasse=DA.klassen[0]?DA.klassen[0].id:'';S.art=ziel?ziel.id:'';
 kopf();neu(true);if(z)hin(z.id)}
function zu(vonZurueck){if(!OFFEN)return false;OFFEN=false;LAUFNR++;if(DA&&DA.arten.some(function(a){return a.neu})&&kern())kern().befehl('ceGesehen',{});
 root.removeEventListener('keydown',taste,true);root.removeEventListener('resize',groesse);if(RAF){root.cancelAnimationFrame(RAF);RAF=0}wkWeg();CACHE.forEach(function(b){if(b)b.close()});CACHE.clear();MESS.bytes=0;WILL=[];POOL=[];BLATT=null;BH=0;L=[];DA=null;TOT={};STEMPEL={};
 P.querySelectorAll('canvas').forEach(function(c){c.width=c.height=0});P.remove();P=null;D.documentElement.classList.remove('ce4offen');ruhe(false);if(vonZurueck!==true)verlaufAus();
 if(FOKUS&&FOKUS.isConnected&&FOKUS.focus)FOKUS.focus({preventScroll:true});FOKUS=null;return true}
// Zurück-Taste: ein Eintrag im Verlauf, solange die Liste offen ist. history.back() meldet sich erst später, darum wird mitgezählt (wie vollbild.js)
function verlaufAn(){if(IM||ERW)return;try{root.history.pushState({ce4:1},'');IM=true}catch(x){}}
function verlaufAus(){if(!IM)return;IM=false;ERW++;try{root.history.back()}catch(x){ERW--}}
root.addEventListener('popstate',function(e){if(ERW){ERW--;e.stopImmediatePropagation();if(OFFEN)verlaufAn();return}if(!IM)return;IM=false;e.stopImmediatePropagation();zu(true)},true);
function taste(e){if(!OFFEN)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();zu()}else if(e.key==='Tab'){var B=[].filter.call(P.querySelectorAll('button'),function(b){return b.offsetParent}),i=B.indexOf(D.activeElement);
  if(i<0||e.shiftKey&&i===0||!e.shiftKey&&i===B.length-1){e.preventDefault();(e.shiftKey?B[B.length-1]:B[0]).focus()}}}
function groesse(){if(!OFFEN||!DA)return;blattBauen();zeichne()}

// ── Kopf, Reiter, Filter ──
function setz(e,h){if(e._h!==h){e._h=h;e.innerHTML=h}}
function kopf(){var hahn=S.klasse==='hahn',Z=hahn?DA.coop:DA,p=Z.prozent,mehr=!hahn&&DA.arten.some(function(a){return a.neu});el('.ce4tit b').textContent=tx('titel');el('.ce4tit span').textContent=mehr?t('mehr'):p>=100?tx('voll'):Z.hat?tx('unter'):tx('null');
 var z=el('.ce4zahl');setz(z,String(p).split('').map(function(c){return '<i>'+c+'</i>'}).join('')+'<i>%</i>');z.setAttribute('aria-label',tx('prozent',{p:p,h:Z.hat,a:Z.alle}));
 setz(el('.ce4reiter'),DA.klassen.map(function(k){var n=TX.klasse[k.id]||k.id;return '<button role="tab" data-ce4="klasse" data-id="'+ESC(k.id)+'" aria-selected="'+(k.id===S.klasse)+'"><b>'+ESC(n)+'</b><span>'+k.hat+'/'+k.alle+'</span></button>'}).join(''));
 setz(el('.ce4filter'),FILTER.map(function(f){return '<button class="knopf klein" data-ce4="filter" data-id="'+f+'" aria-pressed="'+(f===S.filter)+'">'+ESC(tx('filter')[f])+'</button>'}).join(''))}
function passt(a){return S.filter==='alle'||a.haken.some(function(h){return S.filter==='fehlt'?h.st===0:h.st===2})}
function leer(m){var e=el('.ce4leer');e.hidden=!m;e.textContent=m||''}

// ── Liste: feste Zeilenhöhe, höchstens ein Blatt dazwischen, gezeichnet wird nur Sichtbares ──
function neu(oben){L=DA.arten.filter(function(a){return a.klasse===S.klasse&&passt(a)});if(S.art&&!L.some(function(a){return a.id===S.art}))S.art='';leer(L.length?'':tx('leer')[S.filter]);if(oben)el('.ce4rolle').scrollTop=0;POOL.forEach(function(z){z.k='';z.nr=-1});blattBauen();zeichne()}
function offenNr(){for(var i=0;i<L.length;i++)if(L[i].id===S.art)return i;return -1}
function yVon(nr){var o=offenNr();return nr*ZH+(o>=0&&nr>o?BH:0)}
function hin(id){for(var i=0;i<L.length;i++)if(L[i].id===id){var R=el('.ce4rolle');R.scrollTop=S.art===id?yVon(i):Math.max(0,yVon(i)-(R.clientHeight-ZH)/3);zeichne();return}}
function planen(){if(OFFEN&&DA&&!RAF)RAF=root.requestAnimationFrame(zeichne)}
function zeileBauen(){var e=D.createElement('div'),q=dpr();e.className='ce4z';e.innerHTML='<button data-ce4="art"><span class="ce4bild"><canvas width="'+PB*q+'" height="'+PH*q+'"></canvas><em></em></span><span class="ce4tx"><b></b><span class="ce4k"></span><i></i></span><span class="ce4h"></span></button>';
 el('.ce4hoch').appendChild(e);return{el:e,b:e.firstChild,cv:e.querySelector('canvas'),st:e.querySelector('em'),n:e.querySelector('b'),sk:e.querySelector('.ce4k'),u:e.querySelector('i'),h:e.querySelector('.ce4h'),nr:-1,k:'',bild:''}}
function zeichne(){if(RAF){root.cancelAnimationFrame(RAF);RAF=0}if(!OFFEN||!DA)return;var t0=root.performance.now(),R=el('.ce4rolle'),y0=R.scrollTop,y1=y0+R.clientHeight,n=Math.ceil(R.clientHeight/ZH)+2,i,j=0;
 while(POOL.length<n)POOL.push(zeileBauen());WILL=[];var frei={},sicht=[];for(i=0;i<L.length;i++){var y=yVon(i);if(y+ZH>y0&&y<y1)sicht.push(i)}
 POOL.forEach(function(z){if(sicht.indexOf(z.nr)>=0)frei[z.nr]=z});var rest=POOL.filter(function(z){return !frei[z.nr]||frei[z.nr]!==z});
 if(BLATT)blattMalen(y0,y1);
 sicht.forEach(function(nr){zeileSetzen(frei[nr]||rest[j++],nr)});for(;j<rest.length;j++){rest[j].nr=-1;if(rest[j].el.style.display!=='none')rest[j].el.style.display='none'}
 el('.ce4hoch').style.height=L.length*ZH+(offenNr()>=0?BH:0)+'px';var ms=root.performance.now()-t0;MESS.zeilen++;MESS.zeilenMax=Math.max(MESS.zeilenMax,ms);weiter()}
function hakenHtml(a){return a.haken.map(function(h){return '<span class="ce4s st'+h.st+'">'+(h.g?'<u>'+ZEI[h.g]+'</u>':'')+strich(h.st)+'</span>'}).join('')}
function zeigG(a){var b=null;[2,1].some(function(s){b=a.haken.filter(function(h){return h.st===s})[0];return b});return{g:(b||a.haken[0]).g||'m',hat:!!b}}
function wo(a,kurz){var B=a.biome.map(function(b){return BIO[b]}).filter(Boolean);if(!B.length)return t(kurz?'geruecht':'woNirgends');if(B.length>7)return t(kurz?'ueberall':'woUeberall');return kurz?B.join(', '):t('wo',{b:B.join(', ')})}
function gestorben(a){return a.haken.some(function(h){return h.st===0&&TOT[a.id+(h.g?':'+h.g:'')]})}
function masse(a){return t('',{k:a.kg,c:a.cm},TX.hahn.masse)}
function unten(a){var N=a.haken.filter(function(h){return h.st===2&&h.name}).map(function(h){return h.name});return gestorben(a)?tx('gestorben'):N.length?N.join(' & '):a.haken.some(function(h){return h.st===1})?tx('verkauft'):a.klasse==='hahn'?masse(a):wo(a,true)}
function stempel(a){var v=a.haken.filter(function(h){return h.st===2}).length;return v&&v===a.haken.length&&v>1?t('stempelVoll'):v?tx('stempel'):''}
function sagen(a){return a.name+'. '+t('gefahr',{n:a.gefahr})+'. '+a.haken.map(function(h){return(h.g?t('g')[h.g]+': ':'')+tx('st')[h.st]}).join(', ')}
function zeileSetzen(z,nr){var a=L[nr],y=yVon(nr),offen=a.id===S.art,k=JSON.stringify(a)+(gestorben(a)?1:0);if(z.nr!==nr||z.y!==y){z.nr=nr;z.y=y;z.el.style.transform='translateY('+y+'px)'}z.el.style.display='';
 if(z.offen!==offen){z.offen=offen;z.b.setAttribute('aria-expanded',String(offen));z.el.classList.toggle('auf',offen)}
 if(z.k!==k){z.k=k;z.bild='';var s=stempel(a);z.b.dataset.id=a.id;z.b.setAttribute('aria-label',sagen(a));z.el.classList.toggle('hahn',a.klasse==='hahn');z.el.classList.toggle('fehlt',!a.haken.some(function(h){return h.st}));
  z.n.innerHTML=(a.neu?'<small>'+ESC(t('neu'))+'</small>':'')+ESC(a.name);z.sk.innerHTML=koepfe(a.gefahr);z.u.textContent=unten(a);z.u.className=gestorben(a)?'tot':'';z.h.innerHTML=hakenHtml(a);z.st.textContent=s;z.st.className=s?(a.haken.length>1&&s===t('stempelVoll')?'voll':'da'):''}
 if(STEMPEL[a.id]){delete STEMPEL[a.id];if(!RUHIG&&z.st.textContent){z.st.classList.add('knall');var E=z.el;setTimeout(function(){E.classList.add('ruck')},650);setTimeout(function(){E.classList.remove('ruck');z.st.classList.remove('knall')},1100)}}
 var G=zeigG(a),b=a.id+G.g+G.hat;if(z.bild!==b)z.bild=malen(z.cv,a,G.g,G.hat)?b:''}

// ── Aufgeklapptes Blatt ──
function haeltText(a,h){var k=a.id+(h.g?':'+h.g:'');if(h.st===2)return '<b>'+ESC(h.name||t('g')[h.g])+'</b> '+ESC(tx('erstmals',{t:h.tag+1}));if(h.st===1)return ESC(t('verkauftAm',{t:h.bis+1}));return ESC(tx(TOT[k]?'gestorben':'frei'))}
function blattBauen(){var i=offenNr(),H=el('.ce4hoch');if(i<0){if(BLATT){BLATT.el.remove();BLATT=null}BH=0;return}
 var a=L[i],k=JSON.stringify(a)+H.clientWidth;if(BLATT&&BLATT.k===k)return;if(BLATT)BLATT.el.remove();var zwei=a.haken.length>1,e=D.createElement('div'),q=dpr(),w=Math.floor((Math.min(H.clientWidth,560)-(zwei?46:36))/(zwei?2:1)),h=zwei?Math.round(w*.64):Math.round(Math.min(w*.56,190)),voll=a.haken.length>1&&stempel(a)===t('stempelVoll');
 e.className='ce4b';e.innerHTML='<div class="ce4p">'+a.haken.map(function(x){return '<div class="ce4pb'+(x.st?'':' fehlt')+'"><canvas width="'+w*q+'" height="'+h*q+'" style="width:'+w+'px;height:'+h+'px"></canvas>'+(x.g?'<u aria-label="'+ESC(t('g')[x.g])+'" role="img">'+ZEI[x.g]+'</u>':'')+'<p>'+haeltText(a,x)+'</p></div>'}).join('')+'</div>'+
  (voll?'<p class="ce4satz">'+ESC(t('satz'))+'</p>':'')+'<p class="ce4wer" hidden></p><p class="ce4wo">'+(a.klasse==='hahn'?'“'+ESC(a.text)+'”<br>'+ESC(masse(a)):ESC(wo(a)))+'</p>'+(root.L4TIERFAKTEN&&(a.klasse!=='hahn'||root.L4TIERFAKTEN.fakten(a.id).length)?root.L4TIERFAKTEN.block(a.id):'');
 H.appendChild(e);BLATT={el:e,k:k,a:a,cv:[].slice.call(e.querySelectorAll('canvas')),fertig:[]};mass();if(a.klasse==='hund')hunde(a,BLATT)}
function mass(){BH=BLATT.el.offsetHeight+6;BLATT.el.style.transform='translateY('+(offenNr()+1)*ZH+'px)'}
function blattMalen(y0,y1){var y=(offenNr()+1)*ZH;if(y>y1||y+BH<y0)return;BLATT.a.haken.forEach(function(h,i){if(!BLATT.fertig[i])BLATT.fertig[i]=malen(BLATT.cv[i],BLATT.a,h.g||'m',h.st>0)})}
// Hunde haben nur einen Haken je Rasse; wer davon da ist, mit Geschlecht: Zwinger aus dem Seed wie im Kampf (tieralbum.js hund), gefangene aus dem Wildfang
function hunde(a,B){if(!a.haken.some(function(h){return h.st===2}))return;var K=kern(),G=root.AT3SPIEL&&root.AT3SPIEL.glad,r=a.id.slice(5);if(!K||!K.glaDaten)return;
 Promise.all([K.glaDaten({wf:1}).catch(function(){return null}),skript('../tieralbum.js','AT3TIERALBUM').then(function(){return json('daten/hunderassen.json')}).then(function(j){root.AT3TIERALBUM.setzeRassen(j.rassen)})]).then(function(x){if(BLATT!==B)return;var N=[];
  (x[0]&&x[0].tiere||[]).forEach(function(e){if(e.art==='hund'&&e.rasse===r)N.push([e.name,e.weib])});(G&&Array.isArray(G.zw)?G.zw:[]).forEach(function(e){var h=root.AT3TIERALBUM.hund(e[2],e[3]);if(h.rasse===r)N.push([e[1],h.weib])});
  if(!N.length)return;var p=B.el.querySelector('.ce4wer');p.innerHTML=ESC(t('sitzt',{n:''}))+N.map(function(n){return '<span>'+ESC(n[0]||'?')+' '+(n[1]===0||n[1]===1?ZEI[n[1]?'w':'m']:'')+'</span>'}).join(' ');p.hidden=false;mass();zeichne()}).catch(function(e){MESS.fehler=String(e)})}

function klick(e){if(e.target===P){zu();return}var b=e.target.closest?e.target.closest('[data-ce4]'):null;if(!b)return;var w=b.dataset.ce4,id=b.dataset.id;if(w==='zu'){zu();return}if(!DA)return;
 if(w==='klasse'&&id!==S.klasse){S.klasse=id;S.art='';wechsel(b)}else if(w==='filter'&&id!==S.filter){S.filter=id;S.art='';wechsel(b)}
 else if(w==='art'){var R=el('.ce4rolle'),alt=offenNr();if(S.art===id){S.art='';blattBauen();zeichne();return}
  var i=L.findIndex(function(a){return a.id===id}),stelle=yVon(i)-R.scrollTop;S.art=id;blattBauen();zeichne();var y=yVon(i),h=R.clientHeight;if(alt>=0&&alt<i)R.scrollTop=y-stelle;      // die angetippte Zeile bleibt unter dem Finger
  if(y-R.scrollTop+ZH+BH>h)R.scrollTo({top:Math.min(y,y+ZH+BH-h),behavior:RUHIG?'auto':'smooth'});zeichne()}}
function wechsel(b){var w=b.dataset.ce4,id=b.dataset.id;kopf();neu(true);var n=el('[data-ce4="'+w+'"][data-id="'+id+'"]');if(n)n.focus({preventScroll:true})}

function stil(){if(D.getElementById('ce4Css'))return;var c=D.createElement('style');c.id='ce4Css';c.textContent=
 'html.ce4offen{overflow:hidden}#ce4{position:fixed;inset:0;z-index:55;background:rgba(14,12,11,.82);display:flex;justify-content:center;color:var(--tinte);font-size:20px;line-height:1.1}#ce4 [hidden]{display:none!important}#ce4 button{font-family:inherit;touch-action:manipulation;cursor:pointer}#ce4 p{margin:0}#ce4 svg{display:block}'+
 '#ce4 .ce4blatt{display:flex;flex-direction:column;width:100%;max-width:640px;height:100%;background:var(--papier);border:3px solid var(--rand);box-shadow:inset 0 0 0 3px var(--papier2);padding:max(8px,env(safe-area-inset-top)) 9px max(6px,env(safe-area-inset-bottom))}'+
 '#ce4 .ce4kopf{display:flex;align-items:center;gap:8px;flex:none}#ce4 .ce4tit{flex:1;min-width:0}#ce4 .ce4tit b{display:block;font-weight:normal;font-size:34px;line-height:.95;text-transform:uppercase;color:var(--blut);white-space:nowrap}#ce4 .ce4tit span{display:block;font-size:17px;line-height:1;color:var(--tinte2);margin-top:2px}'+
 '#ce4 .ce4zahl{display:flex;gap:2px;flex:none}#ce4 .ce4zahl i{font-style:normal;font-size:32px;line-height:38px;width:21px;text-align:center;color:#f6ecd0;background:linear-gradient(#2b2b2a 0 47%,var(--nacht) 47% 53%,#343633 53%);border:1px solid var(--nacht)}#ce4 .ce4zu{flex:none;width:44px;height:44px;margin-right:-4px;font-size:34px;line-height:1;background:none;border:0;color:var(--tinte)}'+
 '#ce4 .ce4reiter{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:3px;margin-top:8px;flex:none;border-bottom:3px solid var(--rand)}#ce4 .ce4reiter button{min-width:0;min-height:48px;padding:4px 1px;border:0;background:var(--papier2);color:var(--tinte);font-size:19px;line-height:1}#ce4 .ce4reiter b,#ce4 .ce4reiter span{display:block;font-weight:normal}#ce4 .ce4reiter span{font-size:17px}#ce4 .ce4reiter [aria-selected=true]{background:var(--rand);color:var(--knopf-an)}'+
 '#ce4 .ce4filter{display:flex;gap:6px;padding:8px 0;flex:none}#ce4 .ce4filter .knopf{flex:1;min-height:44px;padding:4px 2px}#ce4 .ce4filter [aria-pressed=true]{background:var(--knopf-an);box-shadow:inset 3px 3px 0 var(--tinte2)}'+
 '#ce4 .ce4rolle{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;position:relative}#ce4 .ce4hoch{position:relative;overflow:hidden}#ce4 .ce4leer{padding:26px 12px;text-align:center;color:var(--tinte2);font-size:22px}'+
 '#ce4 .ce4z{position:absolute;left:0;right:0;top:0;height:'+ZH+'px;padding-bottom:6px}#ce4 .ce4z>button{position:relative;display:flex;align-items:center;gap:8px;width:100%;height:100%;padding:0 6px 0 0;text-align:left;background:var(--knopf-an);border:2px solid var(--rand);color:var(--tinte);font-size:20px;line-height:1}#ce4 .ce4z.fehlt>button{background:none;border-style:dashed}#ce4 .ce4z.auf{padding-bottom:0}#ce4 button:focus-visible{outline:3px solid var(--blut);outline-offset:-3px}'+
 '#ce4 .ce4bild{position:relative;flex:none;width:'+PB+'px;height:'+PH+'px}#ce4 .ce4bild canvas{width:100%;height:100%;display:block}#ce4 .ce4tx{flex:1;min-width:0}#ce4 .ce4tx b{font-weight:normal;font-size:23px;line-height:.92;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}#ce4 .ce4tx b small{font-size:16px;background:var(--gut);color:var(--knopf-an);padding:0 5px;margin-right:5px}'+
 '#ce4 .ce4tx i{display:block;font-style:normal;font-size:17px;color:var(--tinte2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#ce4 .ce4tx i.tot{color:var(--blut);white-space:normal;line-height:.9}#ce4 .ce4sk{display:flex;gap:3px;margin:5px 0 4px;color:var(--blut)}#ce4 .ce4sk i{color:var(--blut)}#ce4 .ce4sk i.o{opacity:.18}'+
 '#ce4 .ce4h{display:flex;gap:4px;flex:none}#ce4 .ce4s{position:relative;width:36px;height:48px;background:#2b2b2a;border:2px solid var(--rand);color:#e8e0cc;display:block}#ce4 .ce4s u{position:absolute;left:0;right:0;top:2px;display:flex;justify-content:center}#ce4 .ce4s u svg{height:15px;width:auto}#ce4 .ce4hk{position:absolute;left:0;bottom:0;width:32px;height:28px}#ce4 .ce4s>svg:first-child{bottom:8px}'+
 '#ce4 .ce4hk path{fill:none;stroke:#f6f1e2;stroke-width:5}#ce4 .ce4hk path.d{stroke:#fff;stroke-width:2;stroke-dasharray:5 2}#ce4 .ce4s.st1{background:var(--papier2);border-style:dashed;color:var(--tinte)}#ce4 .ce4hk.alt path{stroke:var(--tinte2);stroke-width:3;stroke-dasharray:4 3}#ce4 .ce4s.st0{background:#4a453d}'+
 '#ce4 .ce4bild em{display:none;position:absolute;left:4px;top:5px;font-style:normal;text-transform:uppercase;font-size:17px;line-height:1;padding:1px 5px;color:var(--blut);background:rgba(246,236,208,.78);border:2px solid var(--blut);box-shadow:0 0 0 1px rgba(246,236,208,.78),0 0 0 2px var(--blut);transform:rotate(-9deg);transform-origin:50% 50%}#ce4 .ce4bild em.da,#ce4 .ce4bild em.voll{display:block}#ce4 .hahn .ce4bild em{top:auto;bottom:7px}#ce4 .ce4bild em.voll{background:var(--blut);color:var(--knopf-an)}'+
 '#ce4 .ce4bild em.knall{animation:ce4knall .3s .4s cubic-bezier(.6,0,1,.6) both;z-index:2}@keyframes ce4knall{0%{opacity:0;transform:rotate(14deg) scale(4)}30%{opacity:1}100%{opacity:1;transform:rotate(-9deg) scale(1)}}#ce4 .ce4z.ruck>button{animation:ce4ruck .3s linear}@keyframes ce4ruck{0%,100%{transform:none}20%{transform:translate(-3px,3px) rotate(-.6deg)}50%{transform:translate(3px,-1px) rotate(.5deg)}75%{transform:translate(-1px,1px)}}'+
 '#ce4 .ce4b{position:absolute;left:0;right:0;top:0;background:var(--knopf-an);border:2px solid var(--rand);border-top:0;padding:8px 10px 6px;font-size:20px;line-height:1.08}#ce4 .ce4p{display:flex;gap:10px;justify-content:center}#ce4 .ce4pb{position:relative;min-width:0;background:var(--papier);border:2px solid var(--papier2)}#ce4 .ce4pb.fehlt{border-style:dashed;background:var(--papier2)}#ce4 .ce4pb canvas{display:block}#ce4 .ce4pb>u{position:absolute;left:5px;top:5px}#ce4 .ce4pb p{padding:4px 6px 5px;font-size:18px;line-height:1;contain:inline-size;border-top:1px dotted var(--rand)}#ce4 .ce4pb p b{font-weight:normal;color:var(--blut);display:block;overflow:hidden;text-overflow:ellipsis}'+
 '#ce4 .ce4satz{display:table;margin:12px auto 4px;padding:3px 10px;text-transform:uppercase;font-size:21px;color:var(--blut);border:2px solid var(--blut);box-shadow:0 0 0 2px var(--knopf-an),0 0 0 3px var(--blut);transform:rotate(-2deg)}#ce4 .ce4wer{padding-top:6px}#ce4 .ce4wer span{white-space:nowrap;margin-right:6px}#ce4 .ce4wer svg{display:inline-block;height:15px;width:auto}#ce4 .ce4wo{padding:7px 0;color:var(--tinte2)}@media(max-width:350px){#ce4 .ce4tit b{font-size:27px}#ce4 .ce4reiter button{font-size:17px;padding:4px 0}#ce4 .ce4reiter span{font-size:15px}}';
 D.head.appendChild(c)}
root.L4ALBUM={auf:auf,zu:function(){return zu()},offen:function(){return OFFEN},bereit:bereit,laden:BEREIT,t:t,mess:MESS,lage:function(){return{klasse:S.klasse,filter:S.filter,art:S.art,zeilen:L.length,neu:NEU.slice(),bilder:CACHE.size,malt:!!WARTET||WILL.length>0,worker:!!WK}}};
})(typeof self!=='undefined'?self:this);
