// WAS DIE DATEI TUT: Gemeinsame Schnittstelle für die neuen Häuser auf dem Spielfeld (GEBAEUDE_FAHRPLAN.md, Schritt GB0): self.L4GEB. Jedes Gebäude hat eine eigene Datei (LISTE), meldet sich mit
// melde() an und ersetzt damit sein altes Haus. Meldet sich niemand an (Datei fehlt, ist noch Platzhalter oder fehlerhaft), bleibt still das alte Haus stehen. Gebäudechats ändern diese Datei nicht.
// · melde({id, masse, raum, vorn, bilder, leben, schilder, texte}): id = Ort aus orte.js.
//   masse {x, y, w, h, fy, fuss}: das eine fertige Bild gb<n>-haus in Weltpunkten, fy = vordere Fußlinie (wie beim alten Haus, tools/gb-haus.cjs <id> masse).
//   raum(g, H), vorn(g, H): malen in Weltpunkten, erst raum, dann vorn, zusammen in dasselbe Bild. Auch Listen [f1, f2 …]: jeder Teil ist ein eigenes Häppchen beim Vorzeichnen (höchstens 4 ms gedrosselt).
//   bilder(H): weitere feste Bilder [{id, x, y, w, h, fy, fuss, ebene, male}], nur wo jemand dahinter oder darunter stehen kann (Vordach, Laube). male wie raum (Funktion oder Liste, Weltpunkte).
//   leben(H): läuft einmal, wenn das Haus fertig gemalt ist. Hier Bildstreifen vorzeichnen (H.blatt, H.bau) und bewegte Teile anmelden (H.teil).
//   schilder: Kennungen aller Witze und Schilder in sprache/<datei>-en.json (Test, doppelte Witze in GB13). texte:false = keine Textdatei.
//   raum, vorn und bilder werden nur einmal gemalt; was nachts anders ist, ist ein bewegtes Teil, das H.nacht() fragt.
// · H = {id, nr, pre, ort, t(k, werte), werk, blatt(w, h), bau(f), teil(o), stunde(), nacht()}. Alle Kennungen beginnen mit H.pre (gb3-); fehlt es, wird es ergänzt.
// · teil({id, gross, rect, fps, male(g, t), rang, fy, ebene}): bewegtes Teil. Malt nur in rect. gross:true läuft auch in der Übersicht (höchstens 2 je Haus; zwei große kosten schon rund 0,2 ms, eines ist besser). rang: 0 wichtig, größer fällt zuerst weg.
//   Der Verwalter entscheidet viermal je Sekunde: außerhalb des Bilds und über dem Budget steht ein Teil still (letztes Einzelbild), unter Zoom NAH werden kleine Teile gar nicht gezeichnet.
//   Darum muss das Hausbild ohne die kleinen Teile vollständig aussehen. Grenzen: 45 bewegte Teile zugleich auf dem ganzen Feld, 20 je Haus nah, 2 in der Übersicht, 30 Bilder je Sekunde.
// · ersetzt(id): fragen haeuser-west.js, haeuser-ost.js, leben.js, schmiede.js. statt(bild): ein altes Haus will sein Bild anmelden; ist es ersetzt, entsteht hier an genau derselben Stelle das neue
//   (gleiche Reihenfolge, gleiche Gehkarte: Sperrflächen und Türen bleiben immer die alten). Kleine Dinge davor (ALT nennt nur, was verschwindet) bleiben: Gräber, Feuerschalen, Abgang, Wäsche, Heu, Karren …
//   Überzüge aus leben.js auf dem alten Haus (Fackeln, Laternen, Fahnen, Rauch, Fliegen, Ratten) enden mit ihm; das neue Haus bringt eigene mit.
// · Leistung: Vorzeichnen höchstens 3 ms am Stück, Sichtbares zuerst, bis dahin Grundfläche als Ersatz. Kein eigener Takt je Bild. Nichts im Spielstand, kein Spielzufall.
// Notausschalter: ?gb=0 (alle alten Häuser), ?gb1=0 bis ?gb12=0 je Gebäude (der Medicus hat ?khh=0). Ohne markt.js (?mv=0) gibt es keine Zeichenhilfen, dann bleiben die alten Häuser. Werkzeug tools/gb-haus.cjs.
(function(root){
'use strict';
var L4=root.L4;if(!L4||!L4.bild)return;
var Q=root.location&&root.location.search||'',D=root.document,SKRIPT=D&&D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var jetzt=root.performance&&root.performance.now?function(){return root.performance.now()}:function(){return Date.now()};
var LISTE=[['hall-of-dead','totenhalle'],['barracks','kaserne'],['armoury','waffenkammer'],['beastrium','beastrium'],['training-cellar','keller'],['forge','schmiede'],['bowyer','bogner'],['ludus','ludus'],
 ['slave-market','sklavenmarkt'],['warehouse','lagerhaus'],['troop-yard','truppenplatz'],['gate','tor']].map(function(e,i){return{id:e[0],datei:'geb-'+e[1]+'.js',nr:i+1}});
// Das Medicus-Haus (medicushaus.js, KHH) hat eigenen Lader, eigene Zeichnung und eigene Weiten-Regel und bleibt, wie es ist. Hier zählen nur seine bewegten Teile ins gemeinsame Budget.
function medicusTeile(){var M=root.L4MEDHAUS;return M&&M.teile?M.teile():LEER}
var LEER=[];
// Was mit dem alten Haus verschwindet (Bildkennungen)
var ALT={'hall-of-dead':['hall-of-dead','hall-of-dead-s1','hall-of-dead-s3'],barracks:['barracks','barracks-s1','barracks-s2'],armoury:['sf3-armoury'],beastrium:['sf3-beastrium'],
 'training-cellar':['sf3-training-cellar'],forge:['sf3-forge','sf3-forge-vordach'],bowyer:['sf3-bowyer','sf3-bowyer-vorn'],ludus:['sf3-ludus','sf3-ludus-laube'],
 'slave-market':['slave-market','slave-market-vorn','slave-market-vorn-s1'],warehouse:['sf3-warehouse'],'troop-yard':['troop-yard-tisch','troop-yard-zeichen-0','troop-yard-zeichen-1','troop-yard-zeichen-2','troop-yard-schild'],
 gate:['sf1-tor']};
var GRENZE={zugleich:45,nah:20,fern:2,fps:30},NAH=.7,ARB=3,TAKT=250;
var EINTRAG={},VON={},NEU={},PRE={};
LISTE.forEach(function(e){EINTRAG[e.id]=e;ALT[e.id].forEach(function(b){VON[b]=e.id})});
function vorsatz(e){return 'gb'+e.nr+'-'}
function werk(){return root.L4MARKT&&root.L4MARKT.werk||null}
function aus(e){return /[?&]gb=0(?![0-9])/.test(Q)||new RegExp('[?&]'+'gb'+e.nr+'=0(?![0-9])').test(Q)}
function klage(){if(root.console)root.console.error.apply(root.console,['L4GEB:'].concat([].slice.call(arguments)))}

// ── Anmelden ──
function melde(o){var e=o&&EINTRAG[o.id],m=o&&o.masse;if(!e){klage('unbekanntes Haus',o&&o.id);return false}if(aus(e)||!werk())return false;
 if(NEU[e.id]){klage('doppelt angemeldet',e.id);return false}
 if(!m||['x','y','w','h','fy'].some(function(k){return typeof m[k]!=='number'||!isFinite(m[k])})||m.w<1||m.h<1||!(o.raum||o.vorn)){klage('masse, raum oder vorn fehlt',e.id);return false}
 var d=NEU[e.id]={e:e,o:o,pre:vorsatz(e),bytes:0,teile:[],bilder:[],tx:o.texte===false?{}:null,gebaut:false,fertig:false};PRE[d.pre]=d;
 d.H={id:e.id,nr:e.nr,pre:d.pre,ort:L4.ortVon(e.id),werk:werk(),t:function(k,w){var s=d.tx&&d.tx[k]!=null?String(d.tx[k]):'';return w?s.replace(/\{(\w+)\}/g,function(a,n){return w[n]!=null?w[n]:a}):s},
  blatt:function(w,h){w=Math.max(1,w|0);h=Math.max(1,h|0);d.bytes+=w*h*4;return L4._leinwand(w,h)},bau:function(f){jobs.push({d:d,f:f});planen()},teil:function(t){if(t&&t.id&&t.id.indexOf(d.pre)!==0)t.id=d.pre+t.id;return teil(t)},
  stunde:stunde,nacht:nacht};
 texte(d);return true}
function texte(d){if(d.tx)return;if(!root.fetch){d.tx={};return}
 var schrift=D&&D.fonts&&D.fonts.load?D.fonts.load('10px "AT3 Text"').catch(function(){}):null;
 Promise.all([root.fetch(BASIS+'../sprache/'+d.e.datei.replace(/\.js$/,'')+'-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error('sprache '+r.status);return r.json()}),schrift])
  .then(function(r){return r[0]},function(x){klage(d.e.id,x);return{}}).then(function(j){d.tx=j;planen()})}
function ersetzt(id){return !!NEU[id]}
function weg(bild){return !!(VON[bild]&&NEU[VON[bild]])}
function statt(bild){start();if(!weg(bild))return false;baue(NEU[VON[bild]]);return true}
// Das alte Tor steht in boden.js, das vor markt.js geladen wird: hier nachträglich tauschen (noch nicht gemalt, also ohne Kosten)
var angefangen=false;function start(){if(angefangen)return;angefangen=true;if(NEU.gate){ALT.gate.forEach(function(b){L4.entferne(b)});baue(NEU.gate)}}

// ── Bilder ──
function anmelden(d,b,male){b.ebene=b.ebene||'sortiert';b.x=Math.round(b.x);b.y=Math.round(b.y);b.w=Math.round(b.w);b.h=Math.round(b.h);if(b.fy==null)b.fy=b.y+b.h;
 if(!b.fuss)b.fuss={x:b.x,y:b.fy-Math.min(16,b.h),w:b.w,h:Math.min(16,b.h)};
 if(b.id.indexOf(d.pre)!==0)b.id=d.pre+b.id;delete b.male;delete b.img;if(b.ebene!=='boden')b.zuschnitt=true;if(b.ebene!=='boden')L4.bild(b);d.bilder.push(b);
 var L=[].concat(male||[]),c=null;L.forEach(function(f,i){jobs.push({d:d,f:function(){if(!c)c=L4._leinwand(b.w,b.h);return malen(c,b,f,d)}})});
 if(L.length)jobs.push({d:d,f:function(){b.img=c||L4._leinwand(b.w,b.h);if(b.ebene==='boden')L4.bild(b);else L4.neuZeichnen()}})}   // GB14: eigener Auftrag, weil ein Maler jetzt über mehrere Bilder gehen kann
function malen(c,b,f,d){var g=c.getContext('2d'),r;g.save();try{g.imageSmoothingEnabled=false;g.translate(-b.x,-b.y);r=f(g,d.H);if(r&&r.next)return zuEnde(g,r)}finally{if(!r||!r.next)g.restore()}}
function* zuEnde(g,r){try{yield* r}finally{g.restore()}}
function baue(d){if(d.gebaut)return;d.gebaut=true;var o=d.o,m=o.masse,ex=[];
 anmelden(d,{id:'haus',ort:d.e.id,x:m.x,y:m.y,w:m.w,h:m.h,fy:m.fy,fuss:m.fuss},[].concat(o.raum||[],o.vorn||[]));
 try{ex=o.bilder?o.bilder(d.H)||[]:[]}catch(x){klage(d.e.id,'bilder',x)}ex.forEach(function(b){if(!b.ort)b.ort=d.e.id;anmelden(d,b,b.male)});
 jobs.push({d:d,f:function(){L4.bilder().forEach(function(b){if((b.ort===d.e.id||b.id.replace(/-s\d+$/,'')===d.e.id)&&b.id.indexOf(d.pre)!==0&&b.ebene!=='boden')b.zuschnitt=true});   // GB13: was vom alten Haus stehen bleibt (Gräberschicht der Halle), ist fast ganz durchsichtig
  if(o.leben)o.leben(d.H)}});planen()}
// Nur der Raum ohne Vorderwand (Prüfbild; späterer Innenraum), eigene Leinwand
function raumBild(id){var d=NEU[id];if(!d)return null;var m=d.o.masse,c=L4._leinwand(m.w,m.h);[].concat(d.o.raum||[]).forEach(function(f){var r=malen(c,m,f,d);if(r)while(!r.next().done);});return c}

// ── Vorzeichnen in Häppchen: Sichtbares zuerst, Häuser warten nur auf ihre eigenen Texte ──
var jobs=[],uhr=0,E={bauMs:0,bauMax:0,haeppchen:0,bewegt:0,steht:0,aus:0,weggelassen:0};
function sichtbar(d,k){var m=d.o.masse;if(!k.cw)return true;var w=k.cw/k.z/2,h=k.ch/k.z/2;return m.x<k.x+w&&m.x+m.w>k.x-w&&m.y<k.y+h&&m.y+m.h>k.y-h}
function naechster(){var k=L4.kamera(),b=-1;for(var i=0;i<jobs.length;i++){if(!jobs[i].d.tx)continue;if(sichtbar(jobs[i].d,k))return i;if(b<0)b=i}return b}
var OFFEN=null;   // GB14: angefangener Auftrag, der zuerst weitergeht (L4.arbeit, kern.js)
function arbeite(bis){var i=OFFEN?jobs.indexOf(OFFEN):naechster();if(i<0){OFFEN=null;return false}var j=jobs[i],t0=jetzt(),ganz=true;try{ganz=(j.a||(j.a=L4.arbeit(j.f))).weiter(bis||1/0)}catch(x){klage(j.d.e.id,x)}
 var ms=jetzt()-t0;OFFEN=ganz?null:j;if(ganz)jobs.splice(jobs.indexOf(j),1);letztes=ms;E.bauMs+=ms;E.bauMax=Math.max(E.bauMax,ms);E.haeppchen++;if(!jobs.some(function(q){return q.d===j.d}))j.d.fertig=true;return true}
var letztes=0;L4._eileNoch=function(){var k=L4.kamera();return jobs.some(function(j){return sichtbar(j.d,k)})};      // Spielstart schneller: fehlt im Bild noch ein Haus?
function lauf(){uhr=0;var t0=jetzt(),n=0,arb=L4.eile&&L4.eile()?16:ARB;while((!n++||jetzt()-t0+letztes<arb)&&arbeite(t0+arb*.8));if(jobs.length)planen();else verwalte()}
function planen(){if(!uhr&&jobs.some(function(j){return j.d.tx}))uhr=root.setTimeout(lauf,0)}
var offen0=L4._offen,alles0=L4._allesVorzeichnen,render0=L4._render;
L4._offen=function(){return(offen0?offen0():0)+jobs.length};
L4._allesVorzeichnen=function(){if(alles0)alles0();while(arbeite());if(alles0)alles0();verwalte()};
// Für Werkzeuge: wartet auf die Texte aller angemeldeten Häuser (danach malt _allesVorzeichnen alles)
function bereit(){return new Promise(function(ok){(function f(){for(var k in NEU)if(!NEU[k].tx)return root.setTimeout(f,10);ok()})()})}

// ── Verwalter der bewegten Teile ──
var TEILE=[],WAHL=[],vUhr=0;
function teil(o){var p=o&&o.id&&/^(gb\d+-)/.exec(o.id),d=p&&PRE[p[1]],r=o&&o.rect;if(!d||!r||!(r.w>0&&r.h>0)||!o.male){klage('teil: id, rect oder male fehlt',o&&o.id);return null}
 for(var i=TEILE.length-1;i>=0;i--)if(TEILE[i].id===o.id)entferne(o.id);
 var m0=o.male,p2={id:o.id,d:d,gross:!!o.gross,rang:o.rang||0,fps:Math.min(GRENZE.fps,o.fps||10),zu:0,t:0,l:null,dist:0,n:TEILE.length};
 p2.l=L4.leben({id:o.id,rect:r,fps:1e-6,ebene:o.ebene||'sortiert',fy:o.fy!=null?o.fy:d.o.masse.fy+.01+d.teile.length*.0001,male:function(g,t){if(!p2.zu)return;if(p2.zu===2)p2.t=t;m0(g,p2.t)}});
 p2.l.art='gebaeude';TEILE.push(p2);d.teile.push(p2);if(!vUhr)vUhr=root.setTimeout(takt,TAKT);return p2.l}
function entferne(id){for(var i=0;i<TEILE.length;i++)if(TEILE[i].id===id){var p=TEILE.splice(i,1)[0];p.d.teile.splice(p.d.teile.indexOf(p),1);return L4.entferne(id)}return false}
function vergleich(a,b){return(b.gross-a.gross)||a.rang-b.rang||a.dist-b.dist||a.n-b.n}
// zu: 0 nicht gezeichnet (klein und weit weg), 1 steht still, 2 bewegt sich. k = fremde Kamera (Werkzeugbilder): stellt nichts auf der Leinwand neu
function verwalte(k){var fremd=!!k,i,p,r;k=k||L4.kamera();var nah=k.z>=NAH,w=k.cw/k.z/2,h=k.ch/k.z/2,n=0,alle=0,M=medicusTeile();WAHL.length=0;for(i in NEU)NEU[i].an=0;
 for(i=0;i<TEILE.length;i++){p=TEILE[i];r=p.l.rect;p.neu=!nah&&!p.gross?0:1;if(!p.neu)continue;alle++;
  if(r.x>k.x+w||r.x+r.w<k.x-w||r.y>k.y+h||r.y+r.h<k.y-h)continue;var dx=r.x+r.w/2-k.x,dy=r.y+r.h/2-k.y;p.dist=dx*dx+dy*dy;WAHL.push(p)}
 for(i=0;i<M.length;i++){r=M[i].rect;if((nah||M[i].fern)&&!(r.x>k.x+w||r.x+r.w<k.x-w||r.y>k.y+h||r.y+r.h<k.y-h))n++}var med=n;   // der Medicus ist schon im Bild: für die anderen bleibt der Rest von 45
 var GL=root.L4GEL,gl=GL&&GL.verwalte?GL.verwalte(fremd?k:undefined)|0:0;n+=gl;   // GB13: auch Mauer und Bäume (GL2, höchstens 14) zählen ins Budget von 45
 WAHL.sort(vergleich);for(i=0;i<WAHL.length&&n<GRENZE.zugleich;i++){p=WAHL[i];if(p.d.an>=(nah?GRENZE.nah:GRENZE.fern))continue;p.d.an++;n++;p.neu=2}
 for(i=0;i<TEILE.length;i++){p=TEILE[i];var alt=p.zu;p.zu=p.neu;p.l.fps=p.zu===2?p.fps:1e-6;if(!fremd&&(alt===0)!==(p.zu===0)&&L4.neuStelle)L4.neuStelle(p.l.rect)}
 if(!fremd){E.bewegt=n;E.aus=TEILE.length-alle;E.weggelassen=WAHL.length-n+med+gl;E.steht=alle-n+med+gl;E.medicus=med;E.gelaende=gl}return n}
function takt(){vUhr=0;if(!TEILE.length)return;if(!L4.laeuft||L4.laeuft())verwalte();vUhr=root.setTimeout(takt,TAKT)}
if(render0)L4._render=function(g,o){if(!TEILE.length||!o||!o.cam)return render0(g,o);var d=o.dpr||1;verwalte({x:o.cam.x,y:o.cam.y,z:o.cam.z,cw:(o.bw||g.canvas.width)/d,ch:(o.bh||g.canvas.height)/d});
 try{return render0(g,o)}finally{var still=E.bewegt;verwalte(L4.kamera());E.bewegt=still}};

// ── Uhrzeit des Spiels (0 bis 24) für „nachts anders als am Tag“; ohne Weltkern Mittag. probe(h) nur für Werkzeuge ──
var PROBE=null;
function stunde(){if(PROBE!=null)return PROBE;var s=root.AT3SPIEL,k=s&&s.kern&&s.kern(),z=k&&k.zustand;return z?((z.tick|0)%12000)/500:12}
function nacht(){var h=stunde();return h>=19.6||h<6.3}   // wie am Markt (marktleben.js istNacht)

// ── Laden (spiel.js): alle Gebäudedateien zugleich, dann erst die alten Häuser. Eine fehlende Datei hält nichts auf ──
function laden(skript){if(!werk())return Promise.resolve();
 return Promise.all(LISTE.filter(function(e){return !aus(e)}).map(function(e){return skript('ludus/'+e.datei,'L4GEB_'+e.nr).catch(function(){})})).then(start)}
function speicher(id){var d=NEU[id];if(!d)return 0;return d.bilder.reduce(function(s,b){return s+(b.img?b.img.width*b.img.height*4:0)},d.bytes)}   // Bytes: fertige Bilder und Bildstreifen (H.blatt)
root.L4GEB={LISTE:LISTE,ALT:ALT,GRENZE:GRENZE,NAH:NAH,melde:melde,ersetzt:ersetzt,weg:weg,statt:statt,teil:teil,entferne:entferne,laden:laden,bereit:bereit,raumBild:raumBild,stunde:stunde,nacht:nacht,
 probe:function(h){PROBE=h},verwalte:verwalte,speicher:speicher,mess:E,haus:function(id){return NEU[id]||null},teile:function(){return TEILE},get werk(){return werk()}};
})(typeof self!=='undefined'?self:this);
