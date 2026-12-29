// WAS DIE DATEI TUT: Leben in der Lagerhalle (LAGERHALLE_FAHRPLAN.md, Schritt LH9): self.L4LAGERLEBEN. Geladen von lagerhalle.js (Stelle Leben): an(K, H) übernimmt Modius, zu() beim Hinaufgehen. Drei Teile:
// 1) Reine Rechnung (auch Node): unterschied(alt, neu) = was wirklich kam und ging (zwei Stände aus uebersicht), zeile(gruppe, Werte, o) = der Spruch, der heute dran ist. Jeder Spruch gehört zu einem Tag von zehn
//    (Weltuhr), wird höchstens einmal in zehn Tagen gesagt und fällt weg, wenn ein Wert fehlt oder seine Bedingung nicht stimmt; dann spielt die Szene stumm. Texte sprache/lager-leben-en.json (200 Sprüche).
// 2) Modius Shortweight aus dem Bogen von LH5: räumt ein, was kam (vom Lastkran an den festen Platz), trägt hinaus, was ging (zur Klappe), sonst 28 kleine Szenen dort, wo die Kamera ist. Er nimmt nie etwas:
//    Gezeigt wird nur ein Stück einer Ware, die da ist, und es kommt zurück. Die Zahl über ihm ist die gebuchte Menge. Ändert sich der Bestand, geht eine Blase mit alter Zahl sofort zu.
//    Außerhalb des Bilds springt er den Weg entlang, bis man ihn sehen könnte. Am Todestag eines eigenen Manns (Totenbuch) fallen alle Sprüche mit t weg, dazu alles über Särge und Grabsteine.
// 3) Nebenher höchstens eine zweite Szene: der Auditor (Ratte mit Tasche), die Pranke im Käfig, die Hand in der Klappe, der Lastkran, ein Tropfen von der Decke.
// Leistung: im Speicher nur zwei Bildfolgen zugleich (Gang und Marotte), der Bogen bleibt gepackt und wird zum Ausschneiden kurz entpackt; je Figur wenige drawImage; fünf lose Teile. Nichts im Spielstand, kein Spielzufall.
// Notausschalter ?lh9=0 (auch ?lh=0, ?lh4=0): Modius steht wie nach LH4 am Pult. Bei „Bewegung reduzieren“ ebenso. Werkzeug tools/lh9-leben.cjs, Test tests/at3-lh9.cjs.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,D=root.document,SUCHE=!NODE&&root.location&&root.location.search||'';
if(/[?&](lh|lh1|lh4|lh9)=0(?![0-9])/.test(SUCHE))return;
var TX=null,GR=[],ZEHN=10,TAG=12000,SARG=/^(coffins|gravestones|prostheses|bones)$/;
function hash(s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);return(h^h>>>13)>>>0}
function zahl(n){return Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g,',')}
function fuelle(t,w){var ok=true,s=t.replace(/\{(\w+)\}/g,function(_,k){var v=w[k];if(v==null||v===''){ok=false;return''}return typeof v==='number'?zahl(v):v});return ok?s:null}

// ══════ 1) Rechnung ══════
var GESAGT={};      // Spruch → Tag, an dem er zuletzt fiel (nur in dieser Sitzung)
function texte(j){if(j){TX=j;GR=Object.keys(j.gruppen)}return TX}
// Bedingungen: o = {tod, da, sold, art, max, ort}. Unbekanntes Wort = Ort
function passt(tags,o){return !tags||tags.split(' ').every(function(t){return t==='t'?!o.tod:t==='v'?!!o.sold:t==='da'?!!o.da:t==='max'?!!o.max:/^[rwnk]$/.test(t)?o.art===t:o.ort===t})}
// Alle Zeilen einer Gruppe, die jetzt stimmen: [{id, text, roh, dran}]
function zeilen(gr,w,o){var L=TX&&TX.gruppen[gr],aus=[],v=GR.indexOf(gr);o=o||{};if(!L||o.tod==null||o.tod&&o.ware&&SARG.test(o.ware))return aus;
 L.forEach(function(z,i){var t=typeof z==='string'?z:z[0],tags=typeof z==='string'?'':z[1];if(!passt(tags,o))return;var x=fuelle(t,w||{});if(x)aus.push({id:gr+'.'+i,text:x,roh:t,dran:(i+v*3)%ZEHN})});return aus}
// Der Spruch für heute. o.leihen: ist heute keiner mehr übrig, einer von einem anderen Tag (nach Zugang und Abgang, sonst nur nach längerer Stille); auch der fällt danach zehn Tage aus
function zeile(gr,w,o){o=o||{};var tag=o.tag|0,L=zeilen(gr,w,o).filter(function(z){var g=GESAGT[z.id];return g==null||Math.abs(tag-g)>=ZEHN}),H=L.filter(function(z){return z.dran===(tag%ZEHN+ZEHN)%ZEHN});if(!H.length&&o.leihen)H=L;if(!H.length)return null;
 var z=H[hash(gr+tag+'|'+(o.nr|0))%H.length];if(!o.nurSehen)GESAGT[z.id]=tag;return z}
function mengen(u){var m={};if(u&&u.gew)for(var g in u.gew)u.gew[g].plaetze.forEach(function(p){if(p[1])m[p[0]]=[p[1],g]});return m}
// Was kam (rein) und was ging (raus), größte Bewegung zuerst
function unterschied(A,B){var a=mengen(A),b=mengen(B),aus=[],k;for(k in b){var d=b[k][0]-(a[k]?a[k][0]:0);if(d>0)aus.push({art:'rein',id:k,n:d,gew:b[k][1]})}for(k in a){d=a[k][0]-(b[k]?b[k][0]:0);if(d>0)aus.push({art:'raus',id:k,n:d,gew:a[k][1]})}
 return aus.sort(function(x,y){return y.n-x.n||(x.id<y.id?-1:1)})}
// Werte der ganzen Halle für die Tafel
function summen(u){var un=u&&u.gew&&u.gew.unlabelled,k=u?u.sorten:0;return u&&k?{n:u.stueck,k:k,g:u.wert,f:!(un&&un.n)&&k<207?207-k:null}:{}}
var P={texte:texte,zeilen:zeilen,zeile:zeile,unterschied:unterschied,summen:summen,mengen:mengen,fuelle:fuelle,hash:hash,_vergiss:function(){GESAGT={}},_gesagt:function(){return GESAGT}};
if(NODE){module.exports=P;return}

// ══════ 2) Unten in der Halle ══════
var U=root.L4U;if(!U||!D)return;root.L4LAGERLEBEN=P;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,'')+'../../',V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VQ=V?'?v='+V:'',LEISE=!!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion:reduce)').matches);
var O='#140d08',S=Math.sin,EY=144,BX=68,KRX=443;
var ESSBAR=/^(posca|beer|mead|wine|fine-wine|spiced-wine|must|milk|goat-milk|olive-oil|garum|honey|lard|flour|puls|meal|bread|vegetables|grapes|olives|fruit|mushrooms|oysters|fish|mackerel|eggs|pork|beef|mutton|meat|grilled-fish|sausages|stew|spit-roasted-ox|salted-rations|cheese|pies|honey-cakes|stuffed-dormice|roast-peacock|flamingo-tongues|bear-ham|oysters-on-ice|lion-steak)$/;
var PULT=null,STILL=20,SATZ=-99;      // hat er so viele Sekunden nichts gesagt, darf er einen Spruch von einem anderen Tag vorziehen (der fällt dann zehn Tage aus)
var K=null,H=null,LAUF=0,uhr=0,NR=0,F=null,ALT=null,AUFG=[],WARTL={},ZULETZT={},OFT={},SZ=null,NB=null,nbPause=5,JETZT='',JETZTN='',BLASE=[],FX=[],fxL=null,JS=null,BLOB=null,RAT=null,TOR={auf:0,hand:0},PF={v:0},KR={dy:0,ruck:0},TR={y:-1,p:0},TOD=null,TODT='',todUhr=0,HER={},GK=null,GKV=0,VERG=null,probeUhr=null,TAKTK=null;
var M={szenen:[],neben:[],saetze:[],maxBlasen:0,taktMax:0,taktSumme:0,taktN:0,wege:0,keinWeg:0,laden:0,zugemacht:0,stumm:0,fehler:''};
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
function lade(p,art){return root.fetch(BASIS+p+VQ).then(function(r){if(!r.ok)throw new Error(p+' '+r.status);return art==='blob'?r.blob():r.json()})}
var bereit=lade('sprache/lager-leben-en.json').then(function(j){return texte(j)}).catch(function(e){M.fehler='texts: '+e;return null});
function kern(){var s=root.AT3SPIEL;return s&&typeof s.kern==='function'&&s.kern()||null}
function tick(){if(probeUhr)return probeUhr();var k=kern();return k&&k.zustand?k.zustand.tick|0:0}
function heute(){return Math.floor(tick()/TAG)}
function stand(){return H.stand()}
function menge(id){var m=VERG&&VERG[id];return m?m[0]:0}
function zf(s){return hash(s+'|'+(++NR)+'|'+heute())/4294967296}      // fest aus Zähler und Weltuhr, kein Spielzufall
function waehle(L,s){return L.length?L[Math.floor(zf(s)*L.length)]:null}

// ── Bogen: gepackt gehalten, je Szene zum Ausschneiden kurz entpackt. Zwei Fächer: 0 = Gang, 1 = Marotte ──
var FACH=[null,null],LEINEN=[],HAND=null,HALB={stehen:2,schlafen:2,stecken:2,balancieren:3};
function leinen(i,w,h){var c=LEINEN[i];if(!c)c=LEINEN[i]=U.leinwand(1,1);c.width=w;c.height=h;return c}
function bilderVon(f){var L=JS.folgen[f].b;var h=HALB[f];return h?L.filter(function(_,i){return h===2?!(i&1):i%3<2}):L}
function holen(f){var q=/^(gehen|tragen|tragenkopf)$/.test(f)?0:1,A=FACH[q];if(A&&A.f===f)return A;if(!JS||!BLOB||!K)return null;
 A={f:f,q:q,da:false,fps:JS.folgen[f].fps*(HALB[f]===2?.5:HALB[f]?2/3:1)};var lauf=LAUF;M.laden++;FACH[q]=A;
 root.createImageBitmap(BLOB).then(function(im){if(lauf!==LAUF||FACH[q]!==A){im.close();return}
  var L=bilderVon(f).map(function(n){return JS.b[n]}),V=L.map(function(b){return b[10]?JS.b[b[10]]:null}),w=0,h=0,hw=0,hh=0,ox=[],hx=[];L.forEach(function(b){ox.push(w);w+=b[2];h=Math.max(h,b[3])});V.forEach(function(b){hx.push(hw);if(b){hw+=b[2];hh=Math.max(hh,b[3])}});
  var c=leinen(q,w,h+hh),g=c.getContext('2d');L.forEach(function(b,i){g.drawImage(im,b[0],b[1],b[2],b[3],ox[i],0,b[2],b[3])});V.forEach(function(b,i){if(b)g.drawImage(im,b[0],b[1],b[2],b[3],hx[i],h,b[2],b[3])});im.close();A.c=c;A.b=L;A.v=V;A.ox=ox;A.hx=hx;A.h=h;A.da=true;if(F&&F.akt&&F.akt!==A&&F.akt.q===q){F.akt=A;F.folge=f;F.bild=0}if(K)K.neuZeichnen()},function(e){if(FACH[q]===A)FACH[q]=null;M.fehler='sheet: '+e});return A}
function fachVon(f){for(var i=0;i<2;i++)if(FACH[i]&&FACH[i].f===f&&FACH[i].da)return FACH[i];return null}

// ── Die Ware in seinen Händen: ein Stück, nur solange es sie gibt ──
function wareNehmen(id){wareWeg();var W=root.L4WARENBILD;F.ware=id;if(!W||!W.hat(id))return;var q=W.stueck(id,1,0),c=leinen(2,38,36);c.getContext('2d').drawImage(q,0,0);q.width=q.height=0}
function wareWeg(){F.ware=null;if(LEINEN[2])LEINEN[2].width=LEINEN[2].height=1}
function wareMalen(g,x,y,w){if(!F.ware&&!w||!LEINEN[2]||LEINEN[2].width<2)return;g.save();g.translate(Math.round(x),Math.round(y));if(w)g.rotate(w);g.drawImage(LEINEN[2],-19,-34);g.restore()}
function figurMalen(g){var A=F.akt;if(!A||!A.da||F.al<=0)return;var i=Math.min(A.b.length-1,F.bild),b=A.b[i],v=A.v[i],l=b[9];if(F.al<1)g.globalAlpha=F.al;
 g.fillStyle='rgba(12,7,5,.45)';g.fillRect(F.x-27,F.fy-1,56,3);g.fillRect(F.x-22,F.fy+2,46,2);g.save();g.translate(F.x,F.fy);if(F.links)g.scale(-1,1);g.imageSmoothingEnabled=false;
 g.drawImage(A.c,A.ox[i],0,b[2],b[3],-b[4]/2,-b[5]/2,b[2]/2,b[3]/2);
 if(l&&F.ware&&LEINEN[2]&&LEINEN[2].width>1){g.save();g.translate(l[0]/2,l[1]/2);g.rotate(l[2]*Math.PI/180);if(F.links)g.scale(-1,1);g.drawImage(LEINEN[2],-19,-34);g.restore()}
 if(v)g.drawImage(A.c,A.hx[i],A.h,v[2],v[3],-v[4]/2,-v[5]/2,v[2]/2,v[3]/2);g.restore();if(F.al<1)g.globalAlpha=1}
function zeig(f,bild){var A=fachVon(f);if(!A)return false;F.akt=A;F.folge=f;F.bild=bild;return true}
function lastPunkt(){var A=F.akt,b=A&&A.b[Math.min(A.b.length-1,F.bild)],l=b&&b[9];return l?[F.x+(F.links?-1:1)*l[0]/2,F.fy+l[1]/2]:[F.x+(F.links?-16:16),F.fy-24]}

// ── Wege auf der Gehkarte, wie waffen-leben.js; ERR = was vom Fuß der Treppe aus erreichbar ist ──
var VOR=null,SQ=null,ERR=null;
function offen(x,y){return GK.wert(x,y)!==2}
function linieFrei(ax,ay,bx,by){var n=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/3));for(var i=0;i<=n;i++){var x=ax+(bx-ax)*i/n,y=ay+(by-ay)*i/n;if(!offen(x,y)||!offen(x-5,y)||!offen(x+5,y))return false}return true}
function flut(zelle,ziel){var b=GK.b,n=b*GK.h,d=GK.d,a=0,e=0,c,i,q;if(!VOR||VOR.length!==n){VOR=new Int32Array(n);SQ=new Int32Array(n)}VOR.fill(-1);VOR[zelle]=zelle;SQ[e++]=zelle;
 while(a<e&&(ziel<0||VOR[ziel]<0)){c=SQ[a++];for(i=0;i<4;i++){q=i===0?c-1:i===1?c+1:i===2?c-b:c+b;if(i===0&&!(c%b)||i===1&&c%b===b-1||q<0||q>=n||VOR[q]>=0||d[q]===2)continue;VOR[q]=c;SQ[e++]=q}}}
function zelleVon(x,y){return Math.floor(y/GK.zelle)*GK.b+Math.floor(x/GK.zelle)}
function erreichbar(){flut(zelleVon(148,EY+92),-1);ERR=new Uint8Array(VOR.length);for(var i=0;i<VOR.length;i++)ERR[i]=VOR[i]>=0?1:0}
// Nächste freie, erreichbare Stelle um (x, y), höchstens r Weltpunkte weit
function platz(x,y,r){var Z=GK.zelle,b=GK.b,bx=Math.floor(x/Z),by=Math.floor(y/Z),n=Math.ceil((r||72)/Z),best=null,bd=1e9;if(!ERR)erreichbar();
 for(var j=-n;j<=n;j++)for(var i=-n;i<=n;i++){var cx=bx+i,cy=by+j,c=cy*b+cx;if(cx<1||cy<0||cx>=b-1||cy>=GK.h||!ERR[c]||!ERR[c-1]||!ERR[c+1])continue;var dd=i*i+j*j*1.6;if(dd<bd){bd=dd;best=i||j?[cx*Z+Z/2,cy*Z+Z/2]:[x,y]}}return best}
function weg(ax,ay,bx,by){var von=zelleVon(ax,ay),nach=zelleVon(bx,by),Z=GK.zelle,b=GK.b,i;M.wege++;if(GK.d[nach]===2){M.keinWeg++;return null}if(GK.d[von]===2){var s=platz(ax,ay,60);if(!s)return null;ax=s[0];ay=s[1];von=zelleVon(ax,ay)}
 flut(nach,von);if(VOR[von]<0){M.keinWeg++;return null}var L=[[ax,ay]],c=von;while(c!==nach){c=VOR[c];L.push([(c%b)*Z+Z/2,Math.floor(c/b)*Z+Z/2])}L.push([bx,by]);
 var o=[L[0]],j=0;while(j<L.length-1){var z=j+1;for(i=Math.min(L.length-1,j+40);i>j+1;i--)if(linieFrei(L[j][0],L[j][1],L[i][0],L[i][1])){z=i;break}o.push(L[z]);j=z}return o}
function imBild(x,y,r){var c=K.kamera(),bw=c.cw/c.z/2+(r||0),bh=c.ch/c.z/2+(r||0);return Math.abs(x-c.x)<bw&&y>c.y-bh&&y-54<c.y+bh}
// Im Bogen zwischen zwei Reihen ist er hinter der Wand
function deckkraft(x,y){for(var i=1;i<3;i++){var o=EY+336*i;if(y>o-146&&y<o-8)return y<o-134?(o-134-y)/12:y>o-30?(y-o+30)/22:0}return 1}

// ── Schritte: Generatoren. yield Zahl = so viele Sekunden, yield Funktion = bis sie wahr ist ──
function*warteAuf(f){holen(f);var bis=uhr+4;yield function(){return !!fachVon(f)||uhr>bis};return !!fachVon(f)}
var GANG={gehen:55,tragen:47,tragenkopf:43};
function*geh(ziel,folge){folge=folge||'gehen';if(!ziel)return false;if(Math.hypot(ziel[0]-F.x,ziel[1]-F.fy)<5)return true;if(!(yield* warteAuf(folge)))return false;var w=weg(F.x,F.fy,ziel[0],ziel[1]);if(!w)return false;
 var i=0,d=0,s=0,v=GANG[folge]*(AUFG.length>1?1.5:1),letzt=uhr,seh=0;zeig(folge,0);
 yield function(){var dt=uhr-letzt;letzt=uhr;d+=v*dt;
  if(uhr>seh){seh=uhr+.5;if(!imBild(F.x,F.fy,34)){for(;;){var a=w[i],z=w[i+1];if(!z)break;var l=Math.hypot(z[0]-a[0],z[1]-a[1])||1;if(d>=l){d-=l;i++;continue}if(imBild(a[0]+(z[0]-a[0])*d/l,a[1]+(z[1]-a[1])*d/l,30))break;d+=8}}}
  for(;;){a=w[i];z=w[i+1];if(!z){F.x=Math.round(ziel[0]);F.fy=F.y=Math.round(ziel[1]);F.al=deckkraft(F.x,F.fy);zeig(folge,0);return true}l=Math.hypot(z[0]-a[0],z[1]-a[1])||1;if(d<l)break;d-=l;i++}
  s+=v*dt;if(z[0]-a[0]>2)F.links=false;else if(z[0]-a[0]<-2)F.links=true;F.x=Math.round(a[0]+(z[0]-a[0])*d/l);F.fy=F.y=Math.round(a[1]+(z[1]-a[1])*d/l);F.al=deckkraft(F.x,F.fy);zeig(folge,Math.floor(s/JS.schritt)%8);return false};return true}
// Eine Bildfolge spielen: o = {s Dauer, rueck rückwärts, von, bis (Bilder), dann(i) bei jedem neuen Bild}
function*tu(folge,o){o=o||{};if(!(yield* warteAuf(folge)))return false;var A=fachVon(folge),von=o.von||0,bis=o.bis==null?A.b.length:o.bis,n=bis-von,t0=uhr,alt=-1,s=o.s||n/A.fps;
 yield function(){var k=Math.floor((uhr-t0)*A.fps);if(uhr-t0>=s)return true;var i=von+(o.rueck?n-1-k%n:k%n);if(!zeig(folge,i))return true;if(k!==alt){alt=k;if(o.dann)o.dann(i,k)}return false};return true}
function schau(x){F.links=x<F.x}

// ── Blasen: höchstens zwei in der Halle, auch zusammen mit Antworten beim Antippen (K.zeige) ──
function kopf(){return F&&F.al>.4?{x:F.x+(F.links?-2:2),y:F.fy-55-(F.folge==='tragenkopf'||F.folge==='balancieren'?24:0)}:null}
function blasen(){BLASE=BLASE.filter(function(b){return b.h&&b.h.lebt});return BLASE}
function seiteOffen(){return [root.L4LAGERSEITE,root.L4STOCK].some(function(A){return !!(A&&A.offen&&A.offen())})}      // über Liste, Ware (LH7) und Übersicht (LH8) redet er nur, wenn man ihn antippt
function lesezeit(t){return 1.9+t.length*.052}
function sagRoh(z,werte){if(!z||!K)return 0;blasen().forEach(function(b){b.h.zu()});BLASE=[];var s=lesezeit(z.text),h;
 if(U.blaseNeu&&U.blaseNeu('spr4a'))h=U.ruf(kopf,z.text,{ms:s*1000});else{K.zeige({x:F.x,y:F.fy-56},z.text,{ms:s*1000});h=null}
 if(h){BLASE.push({h:h,roh:z.roh,text:z.text,werte:werte});if(h.dauer&&isFinite(h.dauer))s=Math.max(s,h.dauer/1000)}SATZ=uhr;M.saetze.push({t:uhr,id:z.id,text:z.text,tag:heute()});if(M.saetze.length>400)M.saetze.shift();M.maxBlasen=Math.max(M.maxBlasen,blasen().length);return s}
// w = Funktion → Werte aus dem Lager; wird beim Sagen und bei jedem neuen Bestand gerechnet
function umst(o){var u=stand();return Object.assign({tag:heute(),tod:TOD,da:!!(u&&u.sorten),nr:NR,leihen:uhr-SATZ>STILL},o)}
function sag(gr,w,o){if(F.al<.5||!imBild(F.x,F.fy,-10)||K.kamera().z<.55||seiteOffen()){M.stumm++;return 0}var z=zeile(gr,w?w():{},umst(o));if(!z){M.stumm++;return 0}return sagRoh(z,w)}
function hatZeile(gr,w,o){return !!zeile(gr,w?w():{},Object.assign(umst(o),{nurSehen:1}))}
function pruefeBlasen(){blasen().forEach(function(b){if(b.werte&&fuelle(b.roh,b.werte())!==b.text){b.h.zu();M.zugemacht++}})}
function werteWare(id){return function(){return{w:H.name(id),m:menge(id)||null}}}

// ── Kleine Wirkungen über ihm: ein loses Teil, nur wenn etwas zu sehen ist ──
function wirk(art,x,y,d,o){FX.push(Object.assign({art:art,x:x,y:y,t0:uhr,d:d},o||{}));if(FX.length>12)FX.shift();fxKasten()}
function fxKasten(){var r=fxL&&fxL.rect;if(!r)return;if(!FX.length){r.x=r.y=-99;r.w=r.h=0;return}var a=1e9,b=1e9,c=-1e9,d=-1e9;FX.forEach(function(e){var x2=e.x2==null?e.x:e.x2,y2=e.y2==null?e.y:e.y2;a=Math.min(a,e.x-34,x2-24);b=Math.min(b,e.y-46,y2-58);c=Math.max(c,e.x+34,x2+24);d=Math.max(d,e.y+12,y2+8)});r.x=Math.round(a);r.y=Math.round(b);r.w=Math.round(c-a);r.h=Math.round(d-b)}
function fxMalen(g){var kl=root.L4MARKT.klein;FX.forEach(function(e){var u=(uhr-e.t0)/e.d,i,x=e.x,y=e.y;if(u<0||u>1)return;
 if(e.art==='staub'){for(i=0;i<9;i++){var a=i*.72+1,r=4+u*15;g.globalAlpha=Math.max(0,.7-u*.7);R(g,x+Math.cos(a)*r,y-u*12+S(a)*r*.45,i%3?2:3,2,i%2?'#cfc3a6':'#a89c84')}}
 else if(e.art==='zahl'){g.globalAlpha=u>.75?(1-u)*4:1;var yy=Math.round(y-Math.min(1,u*2.4)*14),b=root.L4MARKT.kleinB(e.text);R(g,x-b/2-4,yy-3,b+8,13,O);R(g,x-b/2-3,yy-2,b+6,11,e.gut?'#e9dcb6':'#cdb98c');R(g,x-b/2-3,yy-2,b+6,1,'#fff5d6');kl(g,e.text,Math.round(x),yy+1,e.gut?'#3d6420':'#9a2a1c')}
 else if(e.art==='zzz'){for(i=0;i<3;i++){var q=(u*3+i/3)%1,zx=Math.round(x+8+q*14+S(q*7)*2),zy=Math.round(y-q*30),k=q>.5?2:1;g.globalAlpha=1-q;R(g,zx,zy,3+k,1,'#e8f2ff');for(var j=0;j<2+k;j++)R(g,zx+2+k-j,zy+1+j,1,1,'#e8f2ff');R(g,zx,zy+3+k,3+k,1,'#e8f2ff')}}
 else if(e.art==='schweiss'){for(i=0;i<4;i++){q=(u*4+i/4)%1;g.globalAlpha=1-q;R(g,x+(i&1?1:-1)*(10+q*9),y-8-S(q*3.1)*9,1,2,'#a8dcf0')}}
 else if(e.art==='platsch'){for(i=0;i<5;i++){g.globalAlpha=1-u;R(g,x+(i-2)*u*7,y-S(u*3.1)*(4+i%3*3),1,2,'#a8d8ea')}}
 else if(e.art==='schreck'){g.globalAlpha=1-u*u;for(i=0;i<3;i++){R(g,x-6+i*6,y-8-(i===1?4:0),1,5,'#ffe9a8')}}
 else if(e.art==='wurf'&&e.id===e.halt.id){var v=Math.min(1,u*1.05);g.globalAlpha=1;wareMalen(g,x+(e.x2-x)*v,y+(e.y2-y)*v-S(v*Math.PI)*16,(e.x2<x?-1:1)*S(v*Math.PI)*.5||1e-4)}
 g.globalAlpha=1})}
function fxTakt(){if(!FX.length)return;var n=FX.length;FX=FX.filter(function(e){return uhr-e.t0<e.d});if(FX.length!==n)fxKasten()}

// ── Orte ──
var RAUM=['stairs','cellar','granary','larder','cloth','metal','yard','curio','bites'];
function gewVon(id){for(var g in H.stand().gew){if(H.stand().gew[g].plaetze.some(function(p){return p[0]===id}))return g}return null}
// Räume, die gerade zu sehen sind (Mitte des Bodens im Bild), der Mitte am nächsten zuerst
function raeume(){var c=K.kamera(),bw=c.cw/c.z/2,bh=c.ch/c.z/2;return RAUM.map(function(id){var o=H.ORT[id],x=o[0]+232,y=o[1]+88,ux=Math.min(c.x+bw,o[0]+464)-Math.max(c.x-bw,o[0]),uy=Math.min(c.y+bh,o[1]+190)-Math.max(c.y-bh,o[1]);return{id:id,d:Math.hypot(x-c.x,y-c.y),da:ux>90&&uy>70}}).filter(function(e){return e.da}).sort(function(a,b){return a.d-b.d}).map(function(e){return e.id})}
// Wo er vor einem Regalplatz steht: hinter der Pritsche, wenn er dort hinkommt, sonst davor
function regalPunkt(gew,id){var L=H.stand().gew[gew],i=L?L.plaetze.map(function(p){return p[0]}).indexOf(id):-1,q,o=H.ORT[gew];if(gew==='unlabelled')return{p:platz(230,318,80),z:[204,316]};if(i<0||!o)return null;q=root.L4LAGERREGAL.platz(gew,i);if(!q)return null;
 var m=H.masse(gew),oben=i<2*m.n,x=Math.max(o[0]+34,Math.min(o[0]+430,q.x-22)),p=oben&&platz(x,o[1]+24,14)||platz(x,o[1]+92,84);return p&&{p:p,z:[q.x,q.b]}}
function imRaum(gew,dx,dy){var o=H.ORT[gew];return platz(o[0]+dx,o[1]+dy,90)}

// ── Einräumen und Hinaustragen: nur, was der Bestand sagt ──
function*legAb(z){schau(z[0]);yield* tu('einraeumen',{von:0,bis:5});if(F.ware){var p=lastPunkt(),id=F.ware;wirk('wurf',p[0],p[1],.38,{x2:z[0],y2:z[1],id:id,halt:{id:id}});var w=F.ware;F.ware=null;yield .4;if(w)wareWeg();wirk('staub',z[0],z[1],1.1)}yield* tu('einraeumen',{von:5,bis:10})}
function*nimm(id,z){schau(z[0]);if(!(yield* warteAuf('einraeumen')))return false;zeig('einraeumen',5);yield .3;wareNehmen(id);wirk('staub',z[0],z[1],.9);yield* tu('einraeumen',{von:0,bis:5,rueck:1});return true}
function KRP(){return platz(376,262,60)}
function KLP(){return platz(380,EY+30,60)}
function*einraeumen(e){var q=regalPunkt(e.gew,e.id);if(!q||!menge(e.id))return;yield* geh(KRP());schau(KRX);kranRuck(1);yield* tu('ertappt',{von:3,bis:5,s:.6});if(!menge(e.id))return;if(!(yield* nimm(e.id,[KRX-10,EY+82])))return;
 var schwer=root.L4WARENBILD&&root.L4WARENBILD.art(e.id).w>19;if(!(yield* geh(q.p,schwer?'tragenkopf':'tragen'))||!menge(e.id)){wareWeg();return}
 var n=e.n;yield* legAb(q.z);if(!menge(e.id))return;wirk('zahl',F.x,F.fy-62,3,{text:'+'+zahl(n),gut:1});var s=sag('rein',function(){return menge(e.id)?{w:H.name(e.id),n:n}:{}},{ware:e.id,leihen:1});yield* tu('reden',{s:Math.max(1.6,s)})}
function*hinaus(e){var q=F.ware===e.id?null:regalPunkt(e.gew,e.id);if(q){if(!(yield* geh(q.p)))return;if(!(yield* nimm(e.id,q.z)))return}
 yield* geh(KLP(),'tragen');schau(420);torAuf(3.2);yield .5;yield* tu('einraeumen',{von:0,bis:4});TOR.hand=1;yield .5;wareWeg();TOR.hand=0;wirk('zahl',F.x,F.fy-62,3,{text:'-'+zahl(e.n)});
 var s=sag('raus',function(){return{w:H.name(e.id),n:e.n}},{ware:e.id,sold:e.sold,leihen:1});yield* tu(menge(e.id)?'reden':'weinen',{s:Math.max(2,s)})}

// ══════ Szenen ══════ wo(r) = Vorbereitung im Raum r → Angaben oder null (geht gerade nicht); spiel = Ablauf. ruhe Sekunden bis zur Wiederholung
var PAUSE=72;
function pl(r,f){return function(q){return q===r&&f()}}
function redeAkt(p,blick,folge,gr,w,o,min){return function*(){if(!(yield* geh(p)))return;if(blick!=null)schau(blick);yield* warteAuf(folge);zeig(folge,0);var s=sag(gr,w,o);yield* tu(folge,{s:Math.max(min||3,s)})}}
function plaetze(r,f){var G=stand().gew[r];return r==='stairs'||!G?[]:G.plaetze.filter(f)}
function dingAkt(r,dx,dy,blick,folge){return{wo:pl(r,function(){var t=root.L4LAGERHAUFEN.bau[r].bilder.tafel,p=t?platz(t.x-30,H.ORT[r][1]+dy,90):imRaum(r,dx,dy);/* links neben der Schiefertafel, nicht dahinter */return p&&{gr:'ding',o:{ort:r},spiel:redeAkt(p,H.ORT[r][0]+blick,folge,'ding',null,{ort:r},3.4)}})}}
var SZENEN={
 schreiben:{wo:pl('stairs',function(){var p=platz(354,238,40);return p&&{gr:'pult',spiel:redeAkt(p,270,'wurst','pult',null,null,4)}})},
 waage:{wo:pl('stairs',function(){var p=platz(204,250,60);return p&&{gr:'waage',spiel:redeAkt(p,300,'wiegen','waage',null,null,3.6)}})},
 schluessel:{wo:function(r){var p=imRaum(r,r==='stairs'?150:150+60*(NR%3),96);return p&&{gr:'schluessel',spiel:redeAkt(p,p[0]+9,'zaehlen','schluessel',null,null,4)}}},
 tafel:{wo:pl('stairs',function(){if(!stand().sorten)return null;var p=platz(206,EY+34,40),w=function(){return summen(stand())};return p&&{gr:'summe',w:w,spiel:redeAkt(p,280,'reden','summe',w,null,3)}})},
 leer:{wo:function(r){if(stand().sorten)return null;var p=imRaum(r,190,96);return p&&{gr:'leer',spiel:redeAkt(p,p[0]+(NR&1?9:-9),'weinen','leer',null,null,4)}}},
 staub:{wo:function(r){var e=waehle(plaetze(r,function(p){return !p[1]}),'st'),q=e&&regalPunkt(r,e[0]),w=e&&function(){return menge(e[0])?{}:{w:H.name(e[0])}},o=e&&{ware:e[0]};return q&&{gr:'staub',w:w,o:o,spiel:function*(){yield* geh(q.p);schau(q.z[0]);if(menge(e[0]))return;wirk('staub',q.z[0],q.z[1],1.2);yield* redeAkt(q.p,q.z[0],'weinen','staub',w,o,3.6)()}}}},
 probe:{wo:function(r){var e=waehle(plaetze(r,function(p){return p[1]&&ESSBAR.test(p[0])}),'pr'),q=e&&regalPunkt(r,e[0]),w=e&&werteWare(e[0]);return q&&{gr:'probe',w:w,o:{ware:e[0]},spiel:function*(){yield* geh(q.p);schau(q.z[0]);if(!menge(e[0]))return;yield* tu('probe',{von:0,bis:7});wirk('schreck',F.x,F.fy-58,.6);var s=menge(e[0])?sag('probe',w,{ware:e[0]}):0;yield* tu('probe',{von:7,bis:12,s:Math.max(2,s)})}}}},
 gross:{wo:function(r){var u=stand(),mx=0,g,L;for(g in u.gew)u.gew[g].plaetze.forEach(function(p){mx=Math.max(mx,p[1])});L=plaetze(r,function(p){return p[1]>=10}).sort(function(a,b){return b[1]-a[1]});var e=L[0],q=e&&regalPunkt(r,e[0]),w=e&&werteWare(e[0]),o=e&&{ware:e[0],max:e[1]===mx};return q&&{gr:'gross',w:w,o:o,spiel:function*(){yield* geh(q.p);if(!menge(e[0]))return;yield* redeAkt(q.p,q.z[0],'reden','gross',w,o,3)()}}}},
 herkunft:{wo:function(r){var L=plaetze(r,function(p){return p[1]&&HER[p[0]]&&HER[p[0]].art}),e=waehle(L,'he');if(!e){herFragen(r);return null}var q=regalPunkt(r,e[0]),w=werteWare(e[0]),o={ware:e[0],art:HER[e[0]].art};return q&&{gr:'herkunft',w:w,o:o,spiel:function*(){yield* geh(q.p);if(!menge(e[0]))return;yield* redeAkt(q.p,q.z[0],'reden','herkunft',w,o,3)()}}}},
 kopf:{wo:function(r){var e=waehle(plaetze(r,function(p){return p[1]&&!SARG.test(p[0])}),'ko'),q=e&&regalPunkt(r,e[0]),w=e&&werteWare(e[0]);return q&&{gr:'kopf',w:w,o:{ware:e[0]},spiel:function*(){yield* geh(q.p);if(!menge(e[0])||!(yield* nimm(e[0],q.z)))return;var o=H.ORT[r],b=platz(q.p[0]<o[0]+232?q.p[0]+110:q.p[0]-110,o[1]+94,60);
   if(b)yield* geh(b,'tragenkopf');if(verschwunden(e[0]))return;yield* warteAuf('balancieren');zeig('balancieren',0);var s=sag('kopf',w,{ware:e[0]});yield* tu('balancieren',{s:Math.max(2,s)});if(verschwunden(e[0]))return;yield* geh(q.p,'tragenkopf');if(verschwunden(e[0]))return;yield* legAb(q.z)}}}},
 schlafen:{wo:function(r){var p=imRaum(r,r==='stairs'?250:180,104);return p&&{gr:'schlafen',spiel:function*(){yield* geh(p);yield* warteAuf('schlafen');wirk('staub',F.x,F.fy,1);zeig('schlafen',0);wirk('zzz',F.x+6,F.fy-44,7.5);yield* tu('schlafen',{s:2.4});var s=sag('schlafen');yield* tu('schlafen',{s:Math.max(5,s)});wirk('staub',F.x,F.fy,1)}}}},
 stecken:{wo:function(r){if(r==='stairs'||stand().gew[r].stufe<3)return null;var p=imRaum(r,200,92);return p&&{gr:'stecken',spiel:function*(){yield* geh(p);yield* warteAuf('stecken');wirk('staub',F.x-20,F.fy,1);wirk('staub',F.x+22,F.fy,1);wirk('schweiss',F.x,F.fy-46,5);zeig('stecken',0);var s=sag('stecken');yield* tu('stecken',{s:Math.max(4,s)});wirk('staub',F.x,F.fy,1)}}}},
 ratte:{neben:'auditor',wo:function(r){var o=H.ORT[r],p=imRaum(r,170,96),z=p&&platz(p[0]+58,p[1]+2,40),v=z&&platz(o[0]+(r==='stairs'||UEB[r]?300:400),o[1]+100,60);return v&&Math.hypot(z[0]-p[0],z[1]-p[1])>34&&{gr:'ratte',spiel:function*(){yield* geh(p);schau(z[0]);yield* warteAuf('ertappt');zeig('ertappt',4);if(!rattHer(v,z))return;yield function(){return !RAT.weg};RAT.links=F.x<RAT.f.x;wirk('schreck',F.x,F.fy-58,.6);var s=sag('ratte');yield* tu('ertappt',{von:2,bis:5,s:Math.max(2.6,s)});rattWeg(v)}}}},
 kaefig:{neben:'pranke',wo:pl('bites',function(){if(!stand().gew.bites.stufe)return null;var o=H.ORT.bites,p=platz(o[0]+297,o[1]+112,50)||imRaum('bites',280,96);return p&&{gr:'kaefig',spiel:function*(){yield* geh(p);schau(o[0]+390);yield* tu('stehen',{s:1});PF.ziel=1;yield .5;wirk('schreck',F.x,F.fy-58,.7);yield* warteAuf('ertappt');zeig('ertappt',1);var s=sag('kaefig');yield* tu('ertappt',{s:Math.max(2.8,s)});PF.ziel=0}}})},
 kran:{neben:'kran',wo:pl('stairs',function(){var p=KRP();return p&&{gr:'tuer',o:{ort:'kran'},spiel:function*(){yield* geh(p);schau(KRX);kranRuck(1.6);yield* redeAkt(p,KRX,'reden','tuer',null,{ort:'kran'},3)()}}})},
 klappe:{neben:'hand',wo:pl('stairs',function(){var p=KLP();return p&&{gr:'tuer',o:{ort:'klappe'},spiel:function*(){yield* geh(p);schau(420);TOR.klopf=uhr+.8;yield .9;torAuf(3.4);yield .4;TOR.hand=1;yield* redeAkt(p,420,'reden','tuer',null,{ort:'klappe'},3)();TOR.hand=0}}})},
 kasten:{wo:pl('stairs',function(){var p=platz(276,320,50);return p&&{gr:'',spiel:function*(){yield* geh(p);schau(200);yield* tu('wurst',{von:0,bis:5,s:2.6});yield* tu('wurst',{von:5,bis:10,s:2})}}})},
 karre:{wo:pl('stairs',function(){var p=platz(292,304,50);return p&&{gr:'',spiel:function*(){yield* geh(p);schau(340);wirk('schweiss',F.x,F.fy-46,3);yield* tu('ertappt',{von:1,bis:5,s:3});wirk('staub',F.x+16,F.fy,1)}}})},
 tropfen:{neben:'tropfen',wo:pl('stairs',function(){var p=platz(TRX,TRY-8,40);return p&&{gr:'',spiel:function*(){yield* geh([TRX,p[1]]);yield* tu('stehen',{s:1});tropf(F.fy-54);yield function(){return TR.y<0};yield* tu('ertappt',{s:1.6});yield* tu('stehen',{s:1.2})}}})},
 treppe:{wo:pl('stairs',function(){var p=platz(152,EY+30,30);return p&&{gr:'',spiel:function*(){yield* geh(p);schau(120);yield* tu('stehen',{s:2.6});yield* tu('reden',{s:1.2})}}})},
 stille:{wo:pl('stairs',function(){if(!TOD)return null;var p=platz(196,EY+36,40);return p&&{gr:'trauer',vor:1,spiel:function*(){yield* geh(p);schau(148);var s=sag('trauer');yield* tu('stehen',{s:Math.max(4,s)})}}})},
 fass:dingAkt('cellar',150,112,350,'reden'),kornkasten:dingAkt('granary',150,112,380,'reden'),haken:dingAkt('larder',150,112,340,'reden'),puppe:dingAkt('cloth',150,112,320,'reden'),amboss:dingAkt('metal',150,112,350,'wiegen'),saeule:dingAkt('yard',150,112,330,'ertappt'),fuss:dingAkt('curio',150,112,340,'reden')};
var UEB={larder:1,yard:1};
// Die getragene Ware ging mitten in der Szene fort: Es ist genau das Stück, das hinausmuss
function verschwunden(id){if(menge(id))return false;if(!AUFG.some(function(a){return a.art==='raus'&&a.id===id}))wareWeg();return true}
// Herkunft fragt der Weltkern je Ware einmal je Tag, höchstens drei auf einmal; nur eindeutige Herkunft zählt
var herUhr=0;function herFragen(r){var k=kern(),L;if(uhr<herUhr||!k||!k.lagerhalle)return;herUhr=uhr+8;L=plaetze(r,function(p){return p[1]&&!HER[p[0]]}).slice(0,3);L.forEach(function(p){HER[p[0]]={art:''};k.lagerhalle({was:'ware',id:p[0]}).then(function(w){herSetzen(p[0],w)},function(){})})}
function herSetzen(id,w){var a={},L=w&&w.her||[];L.forEach(function(e){a[e.art]=1});var A=Object.keys(a);HER[id]={art:A.length===1&&!(w.unbekannt>0)?A[0]:''}}

// ── Wer ist dran ──
function*szeneVon(n,a){if(!F)return;JETZT=n;M.szenen.push({t:uhr,n:n});if(M.szenen.length>300)M.szenen.shift();yield* a.spiel();JETZT=''}
function hier(r){var o=H.ORT[r];return F.x>=o[0]&&F.x<o[0]+470&&F.fy>=o[1]-20&&F.fy<o[1]+196}      // kurze Wege: lieber eine Szene in dem Raum, in dem er schon ist
function naechste(){if(AUFG.length)return AUFG[0].art==='rein'?arbeit(einraeumen):arbeit(hinaus);var RS=raeume(),L=[],n,i,a;if(!RS.length)RS=['stairs'];
 for(n in SZENEN){if(ZULETZT[n]!=null&&uhr-ZULETZT[n]<PAUSE||SZENEN[n].neben&&JETZTN===SZENEN[n].neben)continue;for(i=0;i<RS.length;i++){a=null;try{a=SZENEN[n].wo(RS[i])}catch(e){M.fehler=n+': '+e.message}if(!a)continue;var red=a.gr&&!seiteOffen()&&hatZeile(a.gr,a.w,a.o);L.push({n:n,a:a,r:zf('sz'+n)+(red?.55:0)+(a.vor?2:0)+(hier(RS[i])?.4:0)-(OFT[n]||0)*.45})}}
 if(!L.length)return null;L.sort(function(x,y){return y.r-x.r});var z=L[0];ZULETZT[z.n]=uhr;OFT[z.n]=(OFT[z.n]||0)+1;return szeneVon(z.n,z.a)}
function*arbeit(f){var e=AUFG.shift();JETZT=e.art;M.szenen.push({t:uhr,n:e.art,id:e.id,menge:e.n});F.arbeit=e;yield* f(e);F.arbeit=null;JETZT=''}
function*pause(){var p=.8+zf('pa')*1.6;yield* tu('stehen',{s:p})}
// Nichts frei: ein paar Schritte durch den Raum, dann wieder schauen
function*bummeln(){var r=raeume()[0]||'stairs',p=imRaum(r,90+zf('bu')*280,96);yield* geh(p);yield* tu('stehen',{s:2.5})}
function laufen(X,ende){if(!X)return ende();var n=0;while(n++<6){if(typeof X.w==='number'){if(uhr<X.bis)return X;X.w=null}else if(X.w){if(!X.w())return X;X.w=null}var q=X.it.next();if(q.done)return ende();X.w=q.value;if(typeof X.w==='number')X.bis=uhr+X.w}return X}
function szenenTakt(){SZ=laufen(SZ,function(){if(!JS||!BLOB)return null;var it=F.pausiert?naechste()||bummeln():AUFG.length?naechste():pause();F.pausiert=!F.pausiert;if(F.ware&&!F.arbeit&&!AUFG.length)wareWeg();return{it:it,w:null}})}

// ══════ Neues im Lager ══════
function neuerStand(u){var A=ALT;ALT=u;VERG=mengen(u);GK=K.gehkarte;ERR=null;pruefeBlasen();if(!A)return;var L=unterschied(A,u);if(!L.length)return;L.forEach(function(e){delete HER[e.id]});
 var raus=L.filter(function(e){return e.art==='raus'}),k=kern();if(raus.length&&k&&k.lagerDaten&&!P._ohneLog)k.lagerDaten().then(function(d){auftraege(L,d&&d.log)},function(){auftraege(L,null)});else auftraege(L,null)}
// Aufträge: dieselbe Ware wird zusammengelegt, Kommen und Gehen hebt sich auf; höchstens drei warten, die größten zuerst
function auftraege(L,log){if(!K)return;L.forEach(function(e){if(e.art==='raus'&&log){var z=log.filter(function(x){return x.id===e.id&&(x.art==='vk'||x.art==='los')}).pop();e.sold=!!(z&&z.art==='vk')}
  var a=AUFG.filter(function(x){return x.id===e.id})[0];if(!a){AUFG.push(e);return}var n=(a.art==='rein'?a.n:-a.n)+(e.art==='rein'?e.n:-e.n);if(!n){AUFG.splice(AUFG.indexOf(a),1);return}a.art=n>0?'rein':'raus';a.n=Math.abs(n);if(e.art==='raus')a.sold=e.sold&&a.sold!==false});
 AUFG.sort(function(a,b){return(b.id===F.ware?1:0)-(a.id===F.ware?1:0)||b.n-a.n});AUFG=AUFG.slice(0,3)}
// Beim Hinabgehen: was seit dem letzten Mal geschah, sonst was laut Herkunft heute kam
var MERK=null;
function anfang(u){if(!u)return;if(MERK){ALT=MERK;neuerStand(u);return}ALT=u;VERG=mengen(u);var k=kern();if(!k||!k.lagerhalle||!u.sorten)return;var lauf=LAUF,t=heute();
 k.lagerhalle({was:'liste',sort:'neu',n:3}).then(function(r){return Promise.all((r&&r.zeilen||[]).map(function(z){return k.lagerhalle({was:'ware',id:z.id})}))}).then(function(W){if(lauf!==LAUF)return;var L=[];W.forEach(function(w){if(!w)return;herSetzen(w.id,w);var n=0;(w.her||[]).forEach(function(e){if(e.tag===t)n+=e.m});n=Math.min(n,menge(w.id));if(n)L.push({art:'rein',id:w.id,n:n,gew:w.gew})});auftraege(L,null)}).catch(function(){})}
// Todestag: starb heute einer der eigenen Männer (letzter Eintrag im Totenbuch)? Solange das offen ist, gilt TOD = null, dann spricht er nicht
function todFragen(){var k=kern(),t=heute(),lauf=LAUF;todUhr=uhr+15;if(P.probeTod!=null){TOD=!!P.probeTod;TODT=t;return}if(!k||!k.leute){TOD=false;TODT=t;return}
 k.leute({frage:'toten',nr:0}).then(function(a){var n=a&&a.toten?a.toten.zahl|0:0;return n?k.leute({frage:'toten',ab:n-1,n:1}).then(function(b){var L=b&&b.toten&&b.toten.L;return L&&L[0]?L[0].t:-1}):-1}).then(function(d){if(lauf!==LAUF)return;var neu=d===t;if(neu&&!TOD)blasen().forEach(function(b){b.h.zu()});TOD=neu;TODT=t},function(){if(lauf===LAUF&&TOD===null)TOD=null})}

// ══════ 3) Nebenher ══════
// Der Auditor: eine Ratte mit Umhängetasche und Papier. Eigene Figur, antippbar
var RB=null;
function ratteBild(){var c=RB=U.leinwand(120,20),g=c.getContext('2d');for(var f=0;f<4;f++){g.save();g.translate(f*30,0);var l=f===1?1:0,sitz=f>1;
 if(!sitz){R(g,5,7,14,8,O);R(g,3,9,2,5,O);R(g,6,8,12,6,'#5f534b');R(g,6,8,10,2,'#8a7b70');R(g,7,12,9,2,'#4a4039');R(g,17,6,8,7,O);R(g,18,7,6,5,'#6e6158');R(g,18,7,4,1,'#988a7e');R(g,18,4,3,3,O);R(g,19,5,1,1,'#c98a80');R(g,25,9,2,3,O);R(g,25,10,1,1,'#e09a90');R(g,21,8,3,3,'#d8b04a');R(g,22,9,1,1,'#fff6d0');R(g,0,11-l,4,1,'#b07a70');R(g,3,12-l,2,1,'#b07a70');[7+l,11-l*2,15+l,17-l].forEach(function(x){R(g,x,15,2,2,'#b07a70')});R(g,9,9,5,5,O);R(g,10,10,3,3,'#9a6a34');R(g,10,10,3,1,'#cf9a58');R(g,13,7,1,3,'#7a5230')}
 else{R(g,6,7,10,10,O);R(g,7,8,8,8,'#5f534b');R(g,7,8,3,6,'#8a7b70');R(g,11,11,3,5,'#a89a8c');R(g,9,1,9,8,O);R(g,10,2,7,6,'#6e6158');R(g,10,2,4,1,'#988a7e');R(g,8,0,4,3,O);R(g,9,1,2,1,'#c98a80');R(g,18,4,2,3,O);R(g,18,5,1,1,'#e09a90');R(g,13,3,3,3,'#d8b04a');R(g,14,4,1,1,'#fff6d0');R(g,1,15,6,1,'#b07a70');R(g,8,16,3,1,'#b07a70');R(g,13,16,3,1,'#b07a70');R(g,4,11,4,5,O);R(g,5,12,2,3,'#9a6a34');
  R(g,15,8,8,8,O);R(g,16,9,6,6,'#eadcb2');R(g,17,10,4,1,'#5a4630');R(g,17,12,f===2?2:4,1,'#5a4630');R(g,f===2?19:20,f===2?7:9,1,4,'#f4f0e2')}g.restore()}}
function rattAn(){ratteBild();RAT={x:0,fy:0,al:0,links:false,weg:null,d:0,i:0,t:0,s:0};RAT.f=K.figur({id:'lh9-ratte',x:-60,y:0,fy:0,bw:16,bh:20,unten:4,tw:16,th:24,gleich:function(){return RAT.al?rattBildNr()+'|'+RAT.links:'x'},male:function(g){if(!RAT.al)return;var f=RAT.f,n=rattBildNr();R(g,f.x-10,f.fy-1,21,2,'rgba(10,6,4,.45)');g.save();g.translate(f.x,f.fy);if(RAT.links)g.scale(-1,1);g.drawImage(RB,n*30,0,30,20,-13,-17,30,20);g.restore()},
  tippen:function(){if(RAT.al)H.sage(RAT.f.x,RAT.f.fy-20,TX.ratteTipp[(NR++)%TX.ratteTipp.length])}})}
function rattBildNr(){return RAT.weg?Math.floor(RAT.s/5)&1:2+(Math.floor(uhr*2.5)&1)}
function rattHer(von,nach){var w=weg(von[0],von[1],nach[0],nach[1]);if(!w)return false;RAT.weg=w;RAT.i=0;RAT.d=0;RAT.al=1;RAT.ende=0;RAT.f.x=von[0];RAT.f.fy=RAT.f.y=von[1];return true}
function rattWeg(nach){if(rattHer([RAT.f.x,RAT.f.fy],nach))RAT.ende=1;else{RAT.al=0;RAT.f.x=-60}}
function rattTakt(dt){if(!RAT||!RAT.weg)return;var w=RAT.weg,a,z,l;RAT.d+=78*dt;RAT.s+=78*dt;for(;;){a=w[RAT.i];z=w[RAT.i+1];if(!z){RAT.weg=null;RAT.f.x=Math.round(a[0]);RAT.f.fy=RAT.f.y=Math.round(a[1]);if(RAT.ende){RAT.al=0;RAT.f.x=-60}return}l=Math.hypot(z[0]-a[0],z[1]-a[1])||1;if(RAT.d<l)break;RAT.d-=l;RAT.i++}
 if(Math.abs(z[0]-a[0])>2)RAT.links=z[0]<a[0];RAT.f.x=Math.round(a[0]+(z[0]-a[0])*RAT.d/l);RAT.f.fy=RAT.f.y=Math.round(a[1]+(z[1]-a[1])*RAT.d/l)}
// Klappe zum Stand: geht auf, dahinter ist es schwarz, manchmal kommt eine Hand
function torAuf(s){TOR.bis=uhr+s}
function torMalen(g){var x=386,y=62,o=Math.round(TOR.v*50),i;if(TOR.klopf>uhr){i=Math.floor(uhr*9)&1;for(var k=0;k<3;k++)R(g,x-8-k*3-i,y+22+k*7,3,1,'#ffe9a8')}if(o<2)return;R(g,x,y,o,81,'#070403');for(i=0;i<4;i++)R(g,x+3+i*13,y+4+i*3,1,70-i*6,'rgba(255,190,110,.05)');R(g,x+o,y,3,81,O);R(g,x+o+1,y,1,81,'#c08a4a');
 var h=TOR.h;if(h>.05&&o>30){var hx=x+22,hy=y+48,l=Math.round(h*20),t=TOR.hand&&h>.95?Math.floor(uhr*5)&1:0;R(g,hx-l,hy-5,l+10,11,O);R(g,hx-l+7,hy-4,l+2,9,'#7a2c30');R(g,hx-l+7,hy-4,l+2,2,'#b04a4c');R(g,hx-l+6,hy-5,3,11,'#d8b04a');R(g,hx-l-3,hy-4,9,8,O);R(g,hx-l-2,hy-3,8,6,'#c8956a');R(g,hx-l-2,hy-3,8,1,'#eebc92');for(i=0;i<3;i++){R(g,hx-l-8+(t&&i===1?2:0),hy-4+i*3,6,3,O);R(g,hx-l-7+(t&&i===1?2:0),hy-3+i*3,6,1,'#dca67a')}R(g,hx-l,hy-8,3,5,O);R(g,hx-l+1,hy-7,1,4,'#dca67a');R(g,hx-l-4,hy-1,1,2,'#f2cf5a')}}
// Käfig: eine Pranke zwischen den Stäben
function pfoteMalen(g){if(PF.v<.04)return;var o=H.ORT.bites,x=o[0]+338,y=o[1]+126,l=Math.round(PF.v*36),z=Math.floor(uhr*7)&1,i,q;
 // Arm: struppiges Fell, oben Licht, unten Zotteln; verschwindet zwischen den Stäben
 for(i=-8;i<l;i++){var c=Math.round(S(i*.13)*1.6),h=7+(i<4?1:0);q=hash('fell'+i)%7;R(g,x-i,y-2+c-(q===1?1:0),1,h+3+(q===3?2:0),O);R(g,x-i,y-1+c,1,h+(q===3?2:0),q<2?'#5a4038':q<5?'#4a332e':'#6b4d42');R(g,x-i,y-1+c,1,2,q&1?'#8f6a58':'#7a584a');R(g,x-i,y+h-2+c,1,1,'#33221f')}
 // Pranke: Ballen, drei Finger mit Krallen, ein Finger tippt
 var px=x-l,py=y+Math.round(S(l*.13)*1.6);R(g,px-8,py-4,11,13,O);R(g,px-9,py-2,2,9,O);R(g,px-7,py-3,9,11,'#5a4038');R(g,px-8,py-1,2,7,'#5a4038');R(g,px-7,py-3,8,3,'#8f6a58');R(g,px-5,py+3,4,3,'#2e1f1c');R(g,px-1,py+5,3,3,'#3d2a26');
 for(i=0;i<3;i++){var t=i===1?z:0,fy=py-4+i*5;R(g,px-15+t,fy,8,5,O);R(g,px-14+t,fy+1,7,3,'#6b4d42');R(g,px-14+t,fy+1,6,1,'#a07a66');R(g,px-12+t,fy+3,2,1,'#3d2a26');R(g,px-19+t,fy+1,5,3,O);R(g,px-18+t,fy+2,4,1,'#f2ead2');R(g,px-18+t,fy+1,2,1,'#c9bf9c')}}
// Lastkran aus LH4: derselbe Maler, dazu ruckt er
function kranRuck(s){KR.ruck=uhr+s}
function kranAn(){var l=K.lebendes().filter(function(e){return e.id==='lh-ein-l-kran'})[0];if(!l)return;var alt=l.male;l.male=function(g,t){var dy=KR.dy;if(!dy)return alt.call(l,g,t);g.save();g.beginPath();g.rect(l.rect.x,EY+12,l.rect.w,l.rect.h);g.clip();if(dy>0){R(g,KRX-1,EY+12,4,dy+1,O);R(g,KRX,EY+12,2,dy+1,'#cdb27a')}g.translate(0,dy);alt.call(l,g,t);g.restore()}}
// Ein Tropfen von der Decke in die kleine Pfütze
var TRX=326,TRY=292;
function tropf(bis){TR.y=EY+118;TR.v=0;TR.bis=bis||TRY}
function tropfMalen(g){R(g,TRX-9,TRY,19,3,'rgba(120,170,190,.28)');R(g,TRX-6,TRY-1,12,5,'rgba(120,170,190,.28)');R(g,TRX-4,TRY,5,1,'rgba(214,240,248,.6)');if(TR.ring>0){var r=Math.round((1-TR.ring)*9);R(g,TRX-r,TRY+1,2,1,'#cfeaf4');R(g,TRX+r,TRY+1,2,1,'#cfeaf4');R(g,TRX-1,TRY+1-(r>>1),2,1,'#cfeaf4')}if(TR.y>=0){R(g,TRX-1,TR.y,2,4,'#a8d8ea');R(g,TRX-1,TR.y,1,2,'#eafaff')}}
function klein(dt){var a=TOR.bis>uhr?1:0;TOR.v=Math.max(0,Math.min(1,(TOR.v||0)+(a?3.2:-2.6)*dt));TOR.h=Math.max(0,Math.min(1,(TOR.h||0)+(TOR.hand&&TOR.v>.8?3.4:-4)*dt));PF.v=Math.max(0,Math.min(1,PF.v+(PF.ziel?5:-2.4)*dt));KR.dy=KR.ruck>uhr?Math.round(S(uhr*21)*2+S(uhr*3.4)*5):0;if(TR.ring>0)TR.ring-=dt*1.6;
 if(TR.y>=0){TR.v+=420*dt;TR.y+=TR.v*dt;if(TR.y>=TR.bis){wirk('platsch',TRX,TR.bis,.5);if(TR.bis>=TRY)TR.ring=1;TR.y=-1}}}
var NEBEN={
 auditor:function*(r){var o=H.ORT[r],v=platz(o[0]+(UEB[r]||r==='stairs'?330:416),o[1]+100,60),a=platz(o[0]+150+zf('ra')*130,o[1]+100,60),b=platz(o[0]+110,o[1]+112,60);if(!v||!a||!b||!rattHer(v,a))return;yield function(){return !RAT.weg};yield 2.6;if(rattHer([RAT.f.x,RAT.f.fy],b)){yield function(){return !RAT.weg};yield 1.8}rattWeg(v);yield function(){return !RAT.weg}},
 pranke:function*(r){PF.ziel=1;yield 1.5;PF.ziel=0;yield .5;PF.ziel=1;yield .4;PF.ziel=0;yield .6},
 hand:function*(r){TOR.klopf=uhr+.8;yield 1;torAuf(3);yield .6;TOR.hand=1;yield 1.7;TOR.hand=0;yield 1.4},
 kran:function*(r){kranRuck(1.8);yield 2},
 tropfen:function*(r){for(var i=0;i<3;i++){tropf();yield function(){return TR.y<0};yield .5+zf('tr')*.9}}};
var NBORT={auditor:function(){return true},pranke:function(r){return r==='bites'&&stand().gew.bites.stufe>0},hand:function(r){return r==='stairs'},kran:function(r){return r==='stairs'},tropfen:function(r){return r==='stairs'}};
function nebenTakt(dt){if(NB){NB=laufen(NB,function(){JETZTN='';nbPause=uhr+3.5+zf('np')*4;return null});return}if(uhr<nbPause||JETZT==='rein'||JETZT==='raus')return;
 var RS=raeume(),L=[],n;for(n in NEBEN){var r=RS.filter(NBORT[n])[0];if(r&&!(ZULETZT['n-'+n]!=null&&uhr-ZULETZT['n-'+n]<66)&&(n!=='auditor'||!RAT.al)&&!(SZENEN[JETZT]&&SZENEN[JETZT].neben===n))L.push([n,n==='auditor'?waehle(RS,'au'):r])}var z=waehle(L,'nb');if(!z){nbPause=uhr+3;return}ZULETZT['n-'+z[0]]=uhr;JETZTN=z[0];M.neben.push({t:uhr,n:z[0]});if(M.neben.length>300)M.neben.shift();NB={it:NEBEN[z[0]](z[1]),w:null}}

// ══════ Ablauf ══════
function takt(dt){if(!K||U.instanz()!==K)return;var t0=root.performance.now(),u=stand();uhr+=dt;if(F.offen&&u!==ALT)neuerStand(u);if(uhr>todUhr||TODT!==heute())todFragen();
 try{szenenTakt();nebenTakt(dt)}catch(e){M.fehler='scene '+JETZT+': '+(e&&e.message);SZ=NB=null;JETZT=JETZTN=''}rattTakt(dt);klein(dt);fxTakt();var da=F.al>.5&&imBild(F.x,F.fy,-6);H.modius.x=da?F.x:PULT[0];H.modius.fy=da?F.fy:PULT[1];      /* Antworten der Halle und der Übersicht (LH8) kommen von dort, wo er steht */
 var d=root.performance.now()-t0;M.taktN++;M.taktSumme+=d;M.taktMax=Math.max(M.taktMax,d)}
function tippModius(){if(!K)return;var u=stand(),L=H.text('modius')[H.ganzeStufe()],t=TOD?zeile('trauer',{},umst({leihen:1})):null,s=t?t.text:fuelle(L[(NR++)%L.length],{n:u.stueck,k:u.sorten,g:u.wert});if(!s)return;blasen().forEach(function(b){b.h.zu()});wirk('schreck',F.x,F.fy-58,.6);H.sage(F.x,F.fy-56,s)}
function an(k,h){if(LEISE||!root.createImageBitmap)return false;zu();K=k;H=h;GK=k.gehkarte;PULT=[h.modius.x,h.modius.fy];LAUF++;uhr=0;SATZ=-99;SZ=NB=null;nbPause=4;AUFG=[];ZULETZT={};OFT={};FX=[];BLASE=[];HER={};TOD=null;TODT='';todUhr=0;herUhr=0;ERR=null;TOR={v:0,h:0,hand:0,bis:0,klopf:0};PF={v:0,ziel:0};KR={dy:0,ruck:0};TR={y:-1,ring:0};
 var p=platz(h.modius.x-18,h.modius.fy+2,60)||[354,238],i=k.orte().filter(function(o){return o.id==='lh-ein-modius'})[0];if(i)k.orte().splice(k.orte().indexOf(i),1);
 F=k.figur({id:'lh9-modius',x:Math.round(p[0]),y:Math.round(p[1]),fy:Math.round(p[1]),bw:46,bh:96,unten:8,tw:26,th:58,links:true,al:1,bild:0,folge:'',akt:null,ware:null,gleich:function(){return F&&F.akt?F.folge+F.bild+(F.links?'l':'r')+F.ware+Math.round(F.al*9)+(F.akt.da?1:0):'-'},male:figurMalen,tippen:tippModius});
 rattAn();kranAn();fxL=k.leben({id:'lh9-fx',rect:{x:-99,y:-99,w:0,h:0},fps:15,ebene:'oben',male:fxMalen});k.leben({id:'lh9-tor',rect:{x:372,y:60,w:80,h:86},fps:10,ebene:'sortiert',fy:EY+.5,male:torMalen});
 var b=h.ORT.bites;k.leben({id:'lh9-pranke',rect:{x:b[0]+280,y:b[1]+116,w:70,h:28},fps:10,ebene:'sortiert',fy:b[1]+159,male:pfoteMalen});k.leben({id:'lh9-tropf',rect:{x:TRX-12,y:EY+116,w:24,h:TRY-EY-110},fps:15,ebene:'sortiert',fy:TRY-14,male:tropfMalen});
 // höchstens zwei Blasen: Kommt eine Antwort der Halle, macht er seine zu
 var z=k.zeige;k.zeige=function(wo,text,o){if(text)blasen().forEach(function(q){q.h.zu()});return z.call(k,wo,text,o)};
 var lauf=LAUF;Promise.all([bereit,JS||lade('lagerhalle/modius.json'),BLOB||lade('lagerhalle/modius.png','blob')]).then(function(a){if(lauf!==LAUF||!a[0])return;JS=a[1];BLOB=a[2];holen('stehen')}).catch(function(e){M.fehler='load: '+e});
 h.frage().then(function(){if(lauf!==LAUF)return;anfang(h.stand());F.offen=1});if(TAKTK!==k){TAKTK=k;U.takt(takt)}return true}
function zu(){LAUF++;if(H&&PULT){H.modius.x=PULT[0];H.modius.fy=PULT[1]}if(K&&ALT&&F&&F.offen)MERK=ALT;blasen().forEach(function(b){b.h.zu()});K=H=F=TAKTK=SZ=NB=RAT=RB=fxL=GK=ERR=VOR=SQ=null;ALT=VERG=null;AUFG=[];BLASE=[];FX=[];FACH=[null,null];LEINEN=[];BLOB=null;JETZT=JETZTN=''}

P.an=an;P.zu=zu;P.mess=M;P.bereit=bereit;P.SZENEN=SZENEN;P.NEBEN=NEBEN;P.probeTod=null;P.probeUhr=function(f){probeUhr=f||null};P.merk=function(u){MERK=u||null};P.herkunft=function(id,w){herSetzen(id,w)};
// Für Werkzeuge und Tests: Szene n im Raum r sofort spielen; true, wenn sie dort geht
P.spiele=function(n,r){if(!K||!JS)return false;var a=SZENEN[n]&&SZENEN[n].wo(r);if(!a)return false;ZULETZT[n]=uhr;wareWeg();SZ={it:szeneVon(n,a),w:null};F.pausiert=false;return true};
P.lage=function(){return K&&F?{uhr:uhr,szene:JETZT,neben:JETZTN,x:F.x,fy:F.fy,al:F.al,folge:F.folge,ware:F.ware,aufgaben:AUFG.map(function(e){return[e.art,e.id,e.n,!!e.sold]}),blasen:blasen().length,texte:blasen().map(function(b){return b.text}),tod:TOD,ratte:RAT.al,bereit:!!fachVon('stehen')||!!F.akt,frei:[-4,0,4].some(function(d){return GK.wert(F.x+d,F.fy)!==2||GK.wert(F.x,F.fy+d)!==2}),laedt:!!(FACH[0]&&!FACH[0].da||FACH[1]&&!FACH[1].da)}:null};
P.speicher=function(){return LEINEN.reduce(function(a,c){return a+(c?c.width*c.height*4:0)},0)};
})(typeof self!=='undefined'?self:typeof globalThis!=='undefined'?globalThis:this);
