// WAS DIE DATEI TUT: Ehrentafel und Leben der Toten in der Halle der Toten (AT3 Schritt TH7, TOTENHALLE_FAHRPLAN.md): self.L4TOTLEBEN. Drei Teile:
// 1) Reine Rechnung (auch Node): gespraech(a, b, nr) baut aus zwei Einträgen des Totenbuchs (totenbuch.js) ein Gespräch zweier Nachbarn, gruss(a, n, nr) die Begrüßung eines Neuen.
//    Grundregel wie TH4: Namen, Zahlen, Tage, Mörder und Opfer kommen nur aus den Einträgen und ihrer Kampfchronik; fehlt ein Wert, fällt das Thema weg. Themen und Bedingungen in THEMEN unten.
// 2) Hauptkern, unten in der Halle: Zwei benachbarte Geister (gleiche Reihe) drehen sich zueinander (spiegeln und lehnen sich 4 Punkte hin) und reden abwechselnd, je Zeile eine Blase über dem Sprecher (eigene Blase th7-blase,
//    nie mehr als eine; mit der Vorbeigeh-Blase aus TH4 höchstens zwei zugleich). Nur nah herangezoomt, nicht bei offener Karte und nicht, solange TH4 redet; Antippen bricht ab.
//    Zieht jemand ein (neuer Geist während des Besuchs oder Tod gestern/heute, je Grab einmal je Browser), drehen sich alle Geister der Kammer nach ihm um und ein Nachbar
//    begrüßt ihn; ist er der Erste einer frisch geöffneten Kammer, redet er mit sich selbst.
//    Ehrentafel: das Schild am Eingang (sonst „Pending“) zeigt die besten drei nach Stärke (Grabstufe, höchster Kampfwert, Kills, Nummer; totenbuch.js tafel), Antippen öffnet die
//    ganze Liste in Seiten zu 20, ein Name führt zu seinem Grab (L4TOTE.zuGrab, auch über Etagen). Daten aus dem Weltkern (KERN.leute frage 'toten' tafel), sonst aus der Halle selbst.
// 3) Musik: „Aula Lorum“ aus 1.0 (dist/music/aula-lorum.webm|m4a), leise und in Schleife, solange die Halle offen ist; lädt erst beim ersten Betreten, Lautstärke über WebAudio
//    (iPhones ignorieren audio.volume). L4TOTLEBEN.musik(false) schaltet sie ab (für TH6). Notausschalter ?th7m=0 (nur Musik), ?th7=0 (alles, auch ?th=0).
// Kein Spielzufall, nichts im Spielstand; gemerkt wird nur im Browser, wer schon begrüßt wurde (localStorage at3-th7, höchstens 200). Kosten: eine Blase mit 4 Bildern je Sekunde,
// nur solange sie zu sehen ist; ein Tafelbild, nur beim Öffnen und bei neuen Toten gemalt; je Sekunde ein kurzer Blick, ob jemand eingezogen ist. Texte sprache/totenleben-en.json.
(function(root){
'use strict';
var D=root.document,KNOTEN=typeof module!=='undefined'&&module.exports,Q=!KNOTEN&&root.location&&root.location.search||'';
if(!KNOTEN&&/[?&](th|th1|th7)=0(?![0-9])/.test(Q))return;
var TX=null,SEITE=20;
function hash(s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);return(h^h>>>13)>>>0}
function gross(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function fuelle(t,w){var ok=true,s=t.replace(/\{(\w+)\}/g,function(m,k,i){var v=w[k];if(v==null||v===''){ok=false;return''}v=String(v);var vor=t.slice(0,i);return!vor||/[.?]\s+$/.test(vor)?gross(v):v});return ok?s:null}

// ── 1) Was weiß man über einen Toten? Nur, was im Eintrag steht ──
function vorname(n){return String(n||'').split(' ')[0]}
function todesart(e){var u=e.u||'',kopf=e.a&&(e.a.f||[]).indexOf('head')>=0;if(/Durchtrennung|in half|bisect/i.test(u))return'geteilt';if(/Enthauptung|behead|decapit/i.test(u)||kopf)return'kopf';return''}
// Getötete Menschen aus der Chronik (TH2, kurze Form in g.ch.t: [art, opfer, waffe, sek, tag, kampf, skulls, sieg, tot, wer])
function opfer(e){var C=e&&e.ch;if(!C||!Array.isArray(C.t))return[];return C.t.filter(function(t){return Array.isArray(t)&&t[8]===1&&(!t[9]||t[9]==='human')&&typeof t[1]==='string'&&t[1]}).map(function(t){return{n:t[1],tag:t[4]|0}})}
function fakten(e){var z=Array.isArray(e.z)?e.z:null;return{nr:e.nr,n:vorname(e.n),k:z?z[2]|0:null,f:z?z[0]|0:null,t:e.t|0,m:e.m||'',st:e.st|0,tod:todesart(e),geb:Array.isArray(e.gb)&&e.gb[1]||'',opfer:opfer(e)}}
// Themen: Bedingung für X (spricht zuerst) und Y; gibt die Werte für die Platzhalter oder null
var THEMEN={
 kills_mehr:function(x,y){return x.k!=null&&y.k!=null&&x.k>y.k&&y.k>0?{xk:x.k,yk:y.k}:null},
 kills_null:function(x,y){return x.k>0&&y.k===0?{xk:x.k}:null},
 kills_gleich:function(x,y){return x.k!=null&&x.k===y.k&&x.k>0&&x.nr<y.nr?{xk:x.k}:null},
 beide_null:function(x,y){return x.k===0&&y.k===0&&x.nr<y.nr?{}:null},
 taeter_opfer:function(x,y){if(!y.m)return null;var v=x.opfer.filter(function(o){return o.n===y.m&&o.tag>=y.t})[0];return v?{victim:v.n,vday:v.tag,yday:y.t}:null},
 gleicher_moerder:function(x,y){return x.m&&x.m===y.m&&x.nr<y.nr?{killer:x.m}:null},
 tage:function(x,y){return x.t<y.t?{xday:x.t,yday:y.t,diff:y.t-x.t}:null},
 kopf:function(x,y){return y.tod==='kopf'&&x.tod!=='kopf'?{}:null},
 geteilt:function(x,y){return y.tod==='geteilt'&&x.tod!=='geteilt'?{}:null},
 stufe:function(x,y){return x.st>=4&&y.st&&y.st<=2?{xmal:TX.mal[x.st]}:null},
 heimat:function(x,y){return x.geb&&x.geb===y.geb&&x.nr<y.nr?{town:x.geb}:null},
 kaempfe:function(x,y){return x.f>=3&&y.f===1?{xf:x.f}:null},
 allgemein:function(x,y){return x.nr<y.nr?{}:null}
};
var NEU={
 neu_moerder:function(n){return n.m?{killer:n.m}:null},
 neu_tag:function(n){return{nday:n.t}},
 neu_kills:function(n){return n.k>0?{nk:n.k}:null},
 neu_kills0:function(n){return n.k===0?{}:null},
 neu_kopf:function(n){return n.tod==='kopf'?{}:null},
 neu_allg:function(){return{}}
};
// Alle Gespräche, die zu den beiden passen: [{id, x, y, zeilen:[{wer: 0 = a, 1 = b, text}]}]
function alle(a,b){if(!TX||!a||!b)return[];var A=fakten(a),B=fakten(b),aus=[];
 [[A,B,0],[B,A,1]].forEach(function(p){var x=p[0],y=p[1];Object.keys(THEMEN).forEach(function(th){var w=THEMEN[th](x,y),L=TX.themen[th];if(!w||!L)return;
  w=Object.assign({xn:x.n,yn:y.n},w);L.forEach(function(g,i){var z=g.map(function(t,j){var s=fuelle(t,w);return s==null?null:{wer:(j&1)^p[2],text:s}});if(z.every(Boolean))aus.push({id:th+':'+i+':'+p[2],thema:th,zeilen:z})})})});
 return aus}
var GEDACHT={};      // je Paar: schon geführte Gespräche dieser Sitzung
function gespraech(a,b,nr){var L=alle(a,b);if(!L.length)return null;var k=a.nr+'/'+b.nr,G=GEDACHT[k]||(GEDACHT[k]=[]),f=L.filter(function(g){return G.indexOf(g.id)<0});if(!f.length){G.length=0;f=L}
 var daten=f.filter(function(g){return g.thema!=='allgemein'}),h=hash(k+'|'+(nr|0)),wahl=daten.length&&(h%4)?daten:f,g=wahl[(h>>>3)%wahl.length];G.push(g.id);return g}
// Begrüßung: a = Nachbar, n = der Neue; wer 0 = a, 1 = n
function gruss(a,n,nr){if(!TX||!a||!n)return null;var N=fakten(n),aus=[];Object.keys(NEU).forEach(function(th){var w=NEU[th](N),L=TX.neu[th];if(!w||!L)return;w=Object.assign({nn:N.n},w);
  L.forEach(function(g,i){var z=g.map(function(t,j){var s=fuelle(t,w);return s==null?null:{wer:j&1,text:s}});if(z.every(Boolean))aus.push({id:th+':'+i,thema:th,zeilen:z})})});
 if(!aus.length)return null;var daten=aus.filter(function(g){return g.thema!=='neu_allg'&&g.thema!=='neu_tag'}),h=hash(n.nr+'|'+n.n+'|'+(nr|0)),wahl=daten.length&&(h%3)?daten:aus;return wahl[(h>>>3)%wahl.length]}
// Allein in einer neuen Kammer: der Neue redet mit sich selbst (wer 0 = er)
function allein(n){var A=TX&&TX.neu.neu_allein;if(!A||!n)return null;var i=hash(n.nr+'|'+n.n)%A.length;return{id:'neu_allein:'+i,thema:'neu_allein',zeilen:A[i].map(function(t){return{wer:0,text:t}})}}
// Ehrentafel wie totenbuch.js tafel, für Einträge, die nur hier vorliegen
function tafelAus(E,seite){var L=E.map(function(e){return{nr:e.nr,n:e.n,st:e.st|0,kw:e.kw?e.kw[1]|0:0,k:e.z?e.z[2]|0:0,t:e.t|0}}).sort(function(a,b){return b.st-a.st||b.kw-a.kw||b.k-a.k||a.nr-b.nr}),m=Math.ceil(L.length/SEITE);
 seite=Math.max(0,Math.min(Math.max(0,m-1),seite|0));return{seite:seite,seiten:m,zahl:L.length,L:L.slice(seite*SEITE,(seite+1)*SEITE)}}

var P={THEMEN:THEMEN,NEU:NEU,fakten:fakten,alle:alle,gespraech:gespraech,gruss:gruss,allein:allein,tafelAus:tafelAus,fuelle:fuelle,texte:function(t){TX=t;return P},vergiss:function(){GEDACHT={}}};
if(KNOTEN){module.exports=P;return}

// ══════ 2) In der Halle ══════
var U=root.L4U;if(!U)return;
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'',AT3=SKRIPT.replace(/[^/?#]*([?#].*)?$/,'')+'../../',V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',SCHR='"AT3 Text",monospace';
function H(){return root.L4TOTE}
function ESC(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function kartEl(){return D.querySelector('#ludus4 .l4u .l4karte')}
function karteOffen(){var k=kartEl();return!!k&&!k.hidden}
function th4(){var G=root.L4GEISTER;return G&&G.lage?G.lage():{nr:-1,blase:-1}}
function nacht(){var S=root.AT3SPIEL,t=S&&S.tick;if(!(t>=0))return false;var m=t%12000/12000*24;return m>=20||m<5}
function heute(){var S=root.AT3SPIEL,t=S&&S.tick;return t>=0?Math.floor(t/12000):-1}
var RECHTS=0;      // dir-Wert, mit dem ein Geist nach rechts schaut (Bild ungespiegelt)
var K=null,uhr=0,WANN=0,PRUEF=0,NR=0,GS=null,BL=null,BEKANNT=null,WARTEN=[],M={gespraeche:0,gruesse:0,zeilen:0,maxBlasen:0,tafel:0};

// ── Blase (wie TH4, eigenes Bild) ──
// SPR4a: neue Blase (L4U.ruf), geflüstert; der nächste redet erst, wenn der Satz gelesen sein kann. Notausschalter ?spr4a=0
function blaseAn(){if(U.blaseNeu&&U.blaseNeu('spr4a')){BL={neu:true,h:null,rect:{x:-99,y:-99,w:0,h:0},nr:-1};return}
 var c=U.leinwand(330,90);BL={c:c,rect:{x:-99,y:-99,w:0,h:0},nr:-1};BL.l=K.leben({id:'th7-blase',rect:BL.rect,fps:4,ebene:'oben',male:function(g){var r=BL.rect;if(r.w)g.drawImage(c,0,0,r.w*2,r.h*2,r.x,r.y,r.w,r.h)}})}
function rahmen(w,h){var g=BL.c.getContext('2d'),t=w>>1,R=function(x,y,b,z,c){g.fillStyle=c;g.fillRect(x,y,b,z)};g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,330,90);g.scale(2,2);
 R(1,0,w-2,h,'#20354f');R(0,1,w,h-2,'#20354f');R(2,1,w-4,h-2,'#d5e4f4');R(1,2,w-2,h-4,'#d5e4f4');R(t-3,h-1,6,2,'#20354f');R(t-2,h+1,4,2,'#20354f');R(t-1,h+3,2,1,'#20354f');R(t-2,h-2,4,2,'#d5e4f4');R(t-1,h,2,2,'#d5e4f4');g.setTransform(1,0,0,1,0,0);return g}
function neuBlase(nr,text,sek){if(BL.h)BL.h.zu();sek=sek||zeit(text);BL.h=U.ruf(function(){var q=H()&&H().geist(nr);return q&&q.l?{x:q.gx,y:q.l.rect.y+4}:null},text,{ms:sek*1000,ton:U.fluester(text)});if(!BL.h){BL.nr=-1;return false}
 BL.nr=nr;M.maxBlasen=Math.max(M.maxBlasen,1+(th4().blase>=0?1:0));return Math.max(sek,BL.h.dauer/1000)}
function zeit(text){return Math.min(5,2.2+text.length*.045)}
function blase(nr,text,sek){var q=H().geist(nr);if(!BL||!q||!text)return false;if(BL.neu)return neuBlase(nr,text,sek);var m=BL.c.getContext('2d');m.setTransform(1,0,0,1,0,0);m.font='18px '+SCHR;var z=[''],mx=0;
 text.split(' ').forEach(function(x){var v=z[z.length-1]?z[z.length-1]+' '+x:x;if(m.measureText(v).width>264&&z[z.length-1])z.push(x);else z[z.length-1]=v});z=z.slice(0,3);z.forEach(function(s){mx=Math.max(mx,m.measureText(s).width)});
 var w=Math.ceil(mx/2)+12,h=z.length*11+7,g=rahmen(w,h);g.font='18px '+SCHR;g.textBaseline='top';g.textAlign='left';g.fillStyle='#14233a';z.forEach(function(s,i){g.fillText(s,12,8+i*22)});
 var r=BL.rect,b=q.l.rect;r.x=Math.max(2,Math.min(K.W-w-2,Math.round(b.x+(q.b?(q.dir?q.b.cw-q.b.ax:q.b.ax):10)-w/2)));r.y=Math.max(2,Math.round(b.y-h+2));r.w=w;r.h=h+4;BL.nr=nr;BL.l._fi=-1;K.neuZeichnen();
 var n=1+(th4().blase>=0?1:0);if(n>M.maxBlasen)M.maxBlasen=n;return true}
function blaseZu(){if(!BL)return;var r=BL.rect;BL.nr=-1;if(BL.h){BL.h.zu();BL.h=null}if(r.w){r.x=r.y=-99;r.w=r.h=0;if(K)K.neuZeichnen()}}

// ── Gespräche ──
function sichtbar(nr,c){var s=H().stelle(nr),bw=c.cw/c.z/2-40,bh=c.ch/c.z/2-30;return Math.abs(s.x-c.x)<bw&&Math.abs(s.y-50-c.y)<bh}
function bereitGeist(nr){var q=H().geist(nr);return q&&q.b?q:null}
// Die Geister sind fast von vorn gezeichnet: Spiegeln allein sieht man kaum. Darum lehnen sie sich zusätzlich 4 Punkte zum anderen hin (Schwebeort gx, über dreh neu gesetzt).
var LEHNE=4;
function schauHin(nr,zuNr){var a=H().stelle(nr).x,b=H().stelle(zuNr).x;if(Math.abs(a-b)<4)return;var q=H().geist(nr),d=b>a?RECHTS:1-RECHTS;if(!q)return;var G=GS,x0=G&&G.gx&&G.gx[nr]!=null?G.gx[nr]:q.gx,x=x0+(b>a?LEHNE:-LEHNE);
 if(q.dir!==d||q.gx!==x){q.gx=x;H().dreh(nr,d)}}
function merkeDir(G,nr){var q=H().geist(nr);if(q&&!(nr in G.dirs)){G.dirs[nr]=q.dir;(G.gx||(G.gx={}))[nr]=q.gx}}
function ruhig(){var c=K.kamera(),t=th4();return c.z>=.8&&!karteOffen()&&t.nr<0&&!(root.L4TOTFANS&&root.L4TOTFANS.redet())}      // TH9: solange ein Fan redet, schweigen die Nachbarn
function naechsterWann(min){WANN=uhr+Math.max(min||0,(nacht()?9:18)+hash('w'+(++NR))%(nacht()?8:13))}
function starte(G){GS=G;G.i=-1;G.bis=uhr+(G.vorlauf||.5);if(G.wer.length>1){G.wer.forEach(function(n){merkeDir(G,n)});schauHin(G.wer[0],G.wer[1]);schauHin(G.wer[1],G.wer[0])}}
function gespraechSuchen(){var T=H(),c=K.kamera();if(!ruhig()||th4().blase>=0)return false;
 var L=T.eintraege(T.etage()).filter(function(e){return bereitGeist(e.nr)&&sichtbar(e.nr,c)}),da={},paare=[];L.forEach(function(e){da[e.nr]=e});
 L.forEach(function(e){var p=T.platz(e.nr),n=da[e.nr+1];if(n&&p.platz%6!==5)paare.push([e,n])});if(!paare.length)return false;
 var p=paare[hash('p'+NR)%paare.length],g=gespraech(p[0],p[1],NR);if(!g)return false;M.gespraeche++;starte({wer:[p[0].nr,p[1].nr],zeilen:g.zeilen,thema:g.thema,dirs:{}});return true}
function zeileWeiter(){var G=GS;G.i++;if(G.i>=G.zeilen.length){ende();return}var z=G.zeilen[G.i],nr=G.wer[z.wer];if(!H().geist(nr)){ende();return}
 if(G.wer.length>1)schauHin(nr,G.wer[1-z.wer]);var s=blase(nr,z.text);M.zeilen++;G.bis=uhr+(s>1?s:zeit(z.text))}
function ende(still){var G=GS;GS=null;blaseZu();if(!G)return;if(!still&&H()&&H().offen())Object.keys(G.dirs).forEach(function(n){var q=H().geist(+n);if(!q)return;var x=G.gx&&G.gx[n]!=null?G.gx[n]:q.gx;if(q.dir!==G.dirs[n]||q.gx!==x){q.gx=x;H().dreh(+n,G.dirs[n])}});naechsterWann(4)}

// ── Einzug: alle der Kammer drehen sich nach dem Neuen um, ein Nachbar begrüßt ihn ──
var GRUSS=null;function begruesst(){if(GRUSS)return GRUSS;GRUSS=[];try{var x=JSON.parse(root.localStorage.getItem('at3-th7')||'[]');if(Array.isArray(x))GRUSS=x.filter(function(s){return typeof s==='string'}).slice(-200)}catch(e){}return GRUSS}
function schluessel(e){return hash(e.nr+'|'+e.n+'|'+e.t).toString(36)}
function merkeGruss(e){var G=begruesst(),k=schluessel(e);if(G.indexOf(k)<0){G.push(k);while(G.length>200)G.shift();try{root.localStorage.setItem('at3-th7',JSON.stringify(G))}catch(x){}}}
function einzug(e){var T=H(),p=T.platz(e.nr),L=T.eintraege(T.etage()).filter(function(x){var q=T.platz(x.nr);return x.nr!==e.nr&&q.kammer===p.kammer&&T.geist(x.nr)});
 var nb=[e.nr-1,e.nr+1,e.nr-6,e.nr+6].map(function(n){return L.filter(function(x){return x.nr===n})[0]}).filter(Boolean)[0]||L[L.length-1];
 if(GS)ende();merkeGruss(e);M.gruesse++;var g=nb?gruss(nb,e,NR):allein(e),G={wer:nb?[nb.nr,e.nr]:[e.nr],zeilen:g?g.zeilen:[],thema:g?g.thema:'',dirs:{},vorlauf:1.4,neu:e.nr};
 GS=G;L.forEach(function(x){merkeDir(G,x.nr);schauHin(x.nr,e.nr)});merkeDir(G,e.nr);if(nb)schauHin(e.nr,nb.nr);G.i=-1;G.bis=uhr+G.vorlauf;if(!g)G.bis=uhr+6}
// Beim Öffnen: wer schon da liegt, ist bekannt; der Letzte wird begrüßt, wenn er gestern oder heute starb und noch nicht begrüßt wurde
function kennen(){var T=H(),L=T.eintraege(T.etage()),h=heute();BEKANNT={};L.forEach(function(e){if(T.geist(e.nr))BEKANNT[e.nr]=1});
 var last=L.filter(function(e){return T.geist(e.nr)}).pop();if(last&&h>=0&&last.t>=h-1&&begruesst().indexOf(schluessel(last))<0)WARTEN.push(last)}
function neuPruefen(){var T=H(),L=T.eintraege(T.etage());if(!BEKANNT){kennen();return}
 L.forEach(function(e){if(!BEKANNT[e.nr]&&T.geist(e.nr)&&T.geist(e.nr).b){BEKANNT[e.nr]=1;if(begruesst().indexOf(schluessel(e))<0)WARTEN.push(e)}})}
function takt(dt){uhr+=dt;if(!K||!H()||!H().offen())return;
 if(root.L4THINTRO&&root.L4THINTRO.laeuft()){if(GS)ende();return}      // TH6: im Intro reden nur Grom und wer dran ist; Begrüßungen warten bis danach
 if(GS){if(karteOffen()||th4().nr>=0){ende();return}if(uhr>=GS.bis){if(GS.zeilen.length&&GS.i<GS.zeilen.length)zeileWeiter();else ende()}}
 if(uhr>=PRUEF){PRUEF=uhr+1;neuPruefen();tafelPruefen()}
 if(!GS&&WARTEN.length&&ruhig()){var e=WARTEN.shift();if(H().geist(e.nr)&&sichtbar(e.nr,K.kamera()))einzug(e);else WARTEN.unshift(e)}
 if(!GS&&uhr>=WANN&&TX){naechsterWann();gespraechSuchen()}}

// ── Ehrentafel ──
var TAFEL=null,TZ=-1,TL=0;
var GOLD=['#e0b23c','#a87a1e','#fbe7a0'],STEIN=['#8b8a82','#77766e','#5f5e57','#a3a198','#43423d'],EISEN=['#3a3a3e','#6a6b71','#8f9096'];
function lokal(s){var T=H(),E=[];for(var n=0;n<T.etagen();n++)E=E.concat(T.eintraege(n));return tafelAus(E,s)}
function tafelHolen(s){var S=root.AT3SPIEL,k=S&&S.kern&&S.kern(),T=H();if(k&&k.leute)return k.leute({frage:'toten',tafel:s}).then(function(r){var t=r&&r.toten&&r.toten.tafel;return t&&t.zahl===T.zahl()?t:lokal(s)},function(){return lokal(s)});return Promise.resolve(lokal(s))}
function zeilen(g,zl,x,y,zh,px,c,al){g.font=px+'px '+SCHR;g.textAlign=al||'center';g.textBaseline='top';g.fillStyle=c;zl.forEach(function(z,i){g.fillText(z,x,y+i*zh)})}
function kuerze(g,s,mx){s=String(s);if(g.measureText(s).width<=mx)return s;while(s.length>1&&g.measureText(s+'.').width>mx)s=s.slice(0,-1);return s+'.'}
function tafelMalen(g){var R=function(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)},B=TX.tafel.bild,L=TAFEL&&TAFEL.L||[];g.clearRect(0,0,92,67);
 R(0,0,92,67,'#1b1a18');R(1,1,90,65,STEIN[2]);R(4,4,84,59,'#34332f');R(1,1,90,1,STEIN[3]);zeilen(g,[B[0]],46,7,10,9,GOLD[0]);R(10,18,72,1,GOLD[1]);for(var i=0;i<4;i++)R(84,6+i*17,2,2,EISEN[2]);
 if(!L.length){zeilen(g,['1. '+B[1],'2. '+B[1],'3. '+B[1]],12,21,10,8,'#c9c4b4','left');zeilen(g,[B[2]],46,52,10,7,'#a0553f');return}
 g.font='8px '+SCHR;var Z=L.slice(0,3).map(function(e,i){return(i+1)+'. '+kuerze(g,e.n,62)});zeilen(g,Z,10,21,10,8,'#e8e1cc','left');
 zeilen(g,[(TAFEL.zahl>3?B[3]:B[4]).replace('{n}',TAFEL.zahl)],46,52,10,7,'#a0553f')}
function tafelBild(){var T=H(),r=T.rect('stairs'),y=r.y;if(K.bilder().some(function(b){return b.id==='th7-tafel'}))return;
 K.bild({id:'th7-tafel',x:r.x+250,y:y-74,w:92,h:67,fy:y+.25,fuss:{x:r.x+250,y:y-4,w:2,h:2},male:tafelMalen})}
function tafelNeu(){var b=K&&K.bilder().filter(function(x){return x.id==='th7-tafel'})[0];if(!b)return;M.tafel++;if(b.img){tafelMalen(b.img.getContext('2d'));K.neuStelle(b)}else K.neuZeichnen()}
function tafelPruefen(){var z=H().zahl();if(z===TZ||TL)return;TL=1;tafelHolen(0).then(function(t){TL=0;TAFEL=t;TZ=z;tafelNeu()},function(){TL=0;TZ=z})}
function stil(){if(D.getElementById('th7Stil'))return;var s=D.createElement('style');s.id='th7Stil';s.textContent='#ludus4 .l4karte.th7Karte{max-height:54%;overflow:auto;overscroll-behavior:contain}#ludus4 .th7Liste{margin:6px 0}#ludus4 .th7Name{display:block;width:100%;text-align:left;margin:3px 0;padding:4px 6px;background:none;border:1px solid #6b5537;border-radius:3px;font:inherit;color:inherit;cursor:pointer}#ludus4 .th7Name small{display:block;opacity:.75}#ludus4 .th7Knoepfe{display:flex;gap:6px;align-items:center;flex-wrap:wrap}';D.head.appendChild(s)}
function tafelKarte(s){var k=kartEl(),Tt=TX.tafel;if(!k)return;stil();k.classList.add('th7Karte');k.dataset.id='th-ding-tafel';k.hidden=false;k.scrollTop=0;
 var kopf='<button class="l4zu" aria-label="Close">×</button><b>'+ESC(Tt.name)+'</b><br><span class="leise">';k.innerHTML=kopf+ESC(Tt.laedt)+'</span>';
 tafelHolen(s).then(function(t){if(k.hidden||k.dataset.id!=='th-ding-tafel')return;if(!t.zahl){k.innerHTML=kopf+ESC(Tt.leer)+'</span>';return}
  k.innerHTML=kopf+ESC(Tt.sub)+'</span><div class="th7Liste">'+t.L.map(function(e,i){return'<button type="button" class="th7Name" data-nr="'+e.nr+'"><b>'+(t.seite*SEITE+i+1)+'. '+ESC(e.n)+'</b><small>'+ESC(fuelle(Tt.zeile,{stufe:TX.stufe[e.st]||'?',k:e.k|0,t:e.t|0})||'')+'</small></button>'}).join('')+'</div>'+
   (t.seiten>1?'<div class="th7Knoepfe">'+(t.seite>0?'<button type="button" class="knopf klein" data-s="'+(t.seite-1)+'">'+ESC(Tt.zurueck)+'</button>':'')+'<span class="leise">'+ESC(fuelle(Tt.seite,{s:t.seite+1,m:t.seiten}))+'</span>'+(t.seite<t.seiten-1?'<button type="button" class="knopf klein" data-s="'+(t.seite+1)+'">'+ESC(Tt.weiter)+'</button>':'')+'</div>':'');
  Array.prototype.forEach.call(k.querySelectorAll('.th7Name'),function(b){b.onclick=function(){var nr=+b.dataset.nr,I=U.instanz();if(I)I.karteZu();k.classList.remove('th7Karte');H().zuGrab(nr)}});
  Array.prototype.forEach.call(k.querySelectorAll('[data-s]'),function(b){b.onclick=function(){tafelKarte(+b.dataset.s)}})})}

// ── 3) Musik ──
var MU={an:!/[?&]th7m=0(?![0-9])/.test(Q),a:null,ac:null,g:null,soll:false,LAUT:.32,laeuft:false};
function musikLaden(){if(MU.a||!D)return MU.a;var a=D.createElement('audio');a.loop=true;a.preload='auto';a.src=AT3+'../music/aula-lorum.'+(a.canPlayType('audio/webm; codecs="opus"')?'webm':'m4a');MU.a=a;
 var A=root.AudioContext||root.webkitAudioContext;if(A)try{MU.ac=new A();var s=MU.ac.createMediaElementSource(a);MU.g=MU.ac.createGain();MU.g.gain.value=0;s.connect(MU.g);MU.g.connect(MU.ac.destination)}catch(x){MU.ac=MU.g=null}
 if(!MU.g)a.volume=0;return a}
function blende(ziel,sek){if(MU.g){var t=MU.ac.currentTime,p=MU.g.gain;p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.linearRampToValueAtTime(ziel,t+sek)}else if(MU.a){var a=MU.a,v0=a.volume,t0=Date.now();var f=function(){var u=Math.min(1,(Date.now()-t0)/(sek*1000));a.volume=v0+(ziel-v0)*u;if(u<1&&MU.soll===(ziel>0))setTimeout(f,80)};f()}}
function musikStart(){if(!MU.an||!MU.soll||root.document.hidden)return;var a=musikLaden();if(!a)return;if(MU.ac&&MU.ac.state==='suspended')MU.ac.resume().catch(function(){});
 var p=a.play();MU.laeuft=true;if(p&&p.catch)p.catch(function(){MU.laeuft=false;var nochmal=function(){root.removeEventListener('pointerdown',nochmal,true);if(MU.soll)musikStart()};root.addEventListener('pointerdown',nochmal,true)});blende(MU.LAUT,2.5)}
function musikStopp(sofort){MU.soll=false;if(!MU.a)return;blende(0,sofort?.05:1.2);var a=MU.a;setTimeout(function(){if(!MU.soll){a.pause();MU.laeuft=false}},sofort?60:1300)}
function musik(an){if(an===undefined)return{an:MU.an,laeuft:MU.laeuft,soll:MU.soll};MU.an=!!an;if(!an)musikStopp(true);else if(H()&&H().offen()){MU.soll=true;musikStart()}return MU.an}
if(D)D.addEventListener('visibilitychange',function(){if(!MU.a)return;if(D.hidden){MU.a.pause();MU.laeuft=false}else if(MU.soll)musikStart()});

// ── Anschluss ──
function laden(){return P.bereit||(P.bereit=root.fetch(AT3+'sprache/totenleben-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error('totenleben-en.json '+r.status);return r.json()}).then(function(t){TX=t}).catch(function(e){P.bereit=null;if(root.console)console.warn('TH7 texts:',e)}))}
root.addEventListener('ludus4u:auf',function(ev){if(!ev.detail||ev.detail.id!=='totenhalle'||!H())return;K=U.instanz();uhr=0;PRUEF=1;GS=null;WARTEN=[];TZ=-1;TL=0;naechsterWann(8);kennen();
 laden().then(function(){if(!K||U.instanz()!==K||!H().offen())return;blaseAn();tafelBild();tafelPruefen();U.takt(takt)});MU.soll=true;musikStart()});
root.addEventListener('ludus4u:zu',function(ev){if(ev.detail&&ev.detail.id==='totenhalle'){GS=null;BL=null;K=null;BEKANNT=null;WARTEN=[];musikStopp()}});
// Antippen: vor TH1/TH4 (Einfangphase), damit die Geister wieder in ihrer alten Richtung stehen, bevor TH4 sich die Richtung merkt
root.addEventListener('ludus4u:tap',function(ev){var d=ev.detail||{};if(d.karte!=='totenhalle'||!K)return;if(GS&&/^th-geist-/.test(d.id))ende(false);
 if(d.id==='th-ding-tafel'&&TX){ev.preventDefault();setTimeout(function(){var k=kartEl();if(k)k.classList.remove('thKarte');tafelKarte(0)},0)}},true);
laden();
P.lage=function(){return{gespraech:GS?{wer:GS.wer.slice(),thema:GS.thema,zeile:GS.i,neu:GS.neu}:null,blase:BL&&(BL.h||BL.rect.w)?BL.nr:-1,warten:WARTEN.map(function(e){return e.nr}),tafel:TAFEL,mess:M}};
P.sprich=function(a,b){if(!K)return false;var e1=H().geist(a),e2=H().geist(b);if(!e1||!e2)return false;var g=gespraech(e1.e,e2.e,++NR);if(!g)return false;if(GS)ende();starte({wer:[a,b],zeilen:g.zeilen,thema:g.thema,dirs:{}});return g};
P.einzug=function(nr){var q=H()&&H().geist(nr);if(!q)return false;einzug(q.e);return true};P.blase=blase;P.musik=musik;P._takt=takt;P.tafelKarte=tafelKarte;P.RECHTS=function(v){if(v!=null)RECHTS=v;return RECHTS};
root.L4TOTLEBEN=P;
})(typeof self!=='undefined'?self:this);
