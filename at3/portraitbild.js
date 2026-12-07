// WAS DIE DATEI TUT: Profilbilder nach Stand (AT3 Schritt PB1): zeichnet Hintergrund, Kleidung, Kopfbedeckung, Schmuck, Haar- und Bartpflege, Spuren und Haltung im Bild
// aus dem Ausstattungskatalog daten/portraits.json (PB0) in die sprechende Nahaufnahme (nahaufnahme.js male, Pixelbild 160 × 104) und eine einfache Fassung ins Minibild
// (kampfkern.js KK.leutebild, 80 × 100: Kleidfarbe, Kopfbedeckung, Hintergrundton). Läuft im Kampfkern; Katalog und Pakete erst beim ersten Bild geladen.
// Anmeldestelle für die Berufspakete PB2a–e: PORTRAIT.beruf(id, zeichne) für alles, was zu einem Beruf gehört, und PORTRAIT.teil(art, id, zeichne) für ein Bauteil, das
// ein Paket zeichnet (Feld „wer“ im Katalog, z. B. ein Ding in der Hand). zeichne(Z) wird je Ebene einmal gerufen: Z.ebene = 'rumpf' (unter dem Kopf, Rumpfbild),
// 'kopf' (Kopfbild, bewegt und neigt sich mit dem Kopf; Z.ky(y) rechnet Kopfmaße aus face-shots.js head() in Bildpunkte um) oder 'vorn' (über allem, z. B. die Hand).
// Z.r(x,y,w,h,farbe) malt einen Pixelblock, Z.x0 = Mitte (folgt der Kopfdrehung), Z.aus = Ausstattung, Z.f(art,id) = Farben des Bauteils, Z.zz(n) = feste Zufallszahl 0–1,
// Z.hand = {x,y} der Faust (vorn rechts, gezeichnet von PB1; Ding darüber oder daneben malen). Fehler in einem Paket stören das Bild nicht.
// Güte wie das 1.0-Gesicht: Pakete zeichnen mit Z.form(y0,y1,f,farbe,o) (Umriss, Licht links, Schatten rechts, Übergangsmuster), Z.kasten, Z.linie, Z.toene, Z.faust.
// Jede Ebene wird je Person und Kopfstellung einmal vorgezeichnet und dann nur hingelegt (Z.t = 0, nichts bewegt sich darin; höchstens 30 Ebenen gemerkt).
// Wer ist wer: g.pb = {stand (Katalog-Id) oder standNr 1–6, rolle, zweig, gebaeude, wert, system, besucher, haltung}, gesetzt vom Aufrufer (AT3PORTRAIT.wunsch).
// Fehlt g.pb, wird der Stand aus der Kleidfarbe der Stadtleute (stadtfigur.js TUCH) gelesen; Beruf und Bauer gibt es dann nicht.
// Fest je Person (Kennung g.id), kein Spielzufall, nichts gespeichert, keine Wirkung auf Werte oder Kämpfe. Zahlen und Anteile sind Vorschläge (Regel 11).
// Kosten: Ausstattung und Hintergrund einmal je Person (höchstens 8 gemerkt), je Bild nur einige Hundert Pixelblöcke. Notausschalter ?pb1=0 (Kern-Adresse) bzw. w.pb1=0.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]pb1=0/.test(root.location.search||''));
var EBENE=null, D=null, PAKETE=false, BERUF={}, TEIL={}, MERK=new Map(), MERKMAX=8;

// ── Katalog ──
function katalog(d){if(d)D=d;if(D)return D;
 try{if(typeof module!=='undefined'&&module.exports&&typeof require==='function'){D=JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'daten','portraits.json'),'utf8'));return D}}catch(e){}
 try{var x=new root.XMLHttpRequest(),v=(root.location&&(root.location.search||'').match(/[?&]v=([^&]*)/)||[])[1]||'';x.open('GET','daten/portraits.json?v='+v,false);x.send();if(x.status===200||x.status===0&&x.responseText)D=JSON.parse(x.responseText)}catch(e){}
 return D}
// Pakete PB2a–e (Dateien aus dem Katalog); fehlt eins noch, bleibt der Beruf ohne Merkmal
function pakete(){if(PAKETE||!D)return;PAKETE=true;var v=(root.location&&(root.location.search||'').match(/[?&]v=([^&]*)/)||[])[1]||'';
 (D.pakete||[]).forEach(function(p){try{if(typeof root.importScripts==='function')root.importScripts(p.datei+'?v='+v);else if(typeof require==='function')require(require('path').join(__dirname,p.datei))}catch(e){}})}
function beruf(id,fn){if(typeof fn==='function')BERUF[id]=fn;MERK.clear();if(EBENE)EBENE.clear()}
function teil(art,id,fn){if(typeof fn==='function')TEIL[art+':'+id]=fn;MERK.clear();if(EBENE)EBENE.clear()}
function nach(L,id){for(var i=0;i<(L||[]).length;i++)if(L[i].id===id)return L[i];return null}
function farben(art,id){var b=D&&nach(D.bauteile[art],id);return b&&b.farben||[]}

// ── feste Zufallszahlen aus der Kennung ──
function mixh(a){a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b);return(a^a>>>16)>>>0}
function kenn(s){var h=0x811c9dc5;s=String(s||'');for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
function zz(h,n){return mixh(h^Math.imul(n+1,0x9e3779b1))/4294967296}
function wahlL(L,u){var s=0,i;for(i=0;i<L.length;i++){s+=L[i][1];if(u*100<s)return L[i][0]}return L.length?L[L.length-1][0]:null}

// ── Stand und Beruf ──
var TUCH=null;
function standAusTuch(c){if(!TUCH){var F=root.AT3STADTFIGUR;if(!F&&typeof root.importScripts==='function'){try{root.importScripts('stadtfigur.js')}catch(e){}F=root.AT3STADTFIGUR}
  if(!F&&typeof require==='function'){try{F=require(require('path').join(__dirname,'stadtfigur.js'))}catch(e){}}TUCH=F&&F.TUCH||[]}
 c=String(c||'').toLowerCase();for(var i=TUCH.length-1;i>=0;i--)if(TUCH[i].indexOf(c)>=0)return i+1;return 0}
function standVon(q){var Z=D.zuordnung,i,w;for(i=0;i<Z.length;i++){w=Z[i].wenn;
 if((!w.rolle||w.rolle.indexOf(q.rolle)>=0)&&(!w.stand||w.stand.indexOf(q.standNr)>=0)&&(!w.zweig||String(q.zweig||'').indexOf(w.zweig)===0)&&(!w.haltung||w.haltung.indexOf(q.haltung)>=0))return Z[i].stand}return null}
function berufVon(q){var B=D.berufe,i,b;
 if(q.rolle)for(i=0;i<B.length;i++){b=B[i];if(b.fuer&&b.fuer.rolle===q.rolle&&(!b.fuer.wert||b.fuer.wert.indexOf(q.wert)>=0))return b}
 if(q.gebaeude)for(i=0;i<B.length;i++){b=B[i];if(b.gebaeude.indexOf(q.gebaeude)>=0)return b}return null}
// Besucher (figurbild.js-Stand) → Katalog-Stand
function standBesucher(n){var S=D.staende;for(var i=0;i<S.length;i++)if(S[i].besucher===n)return S[i].id;return null}
var HAAR={geschoren:0,verfilzt:3,strubbel:1,topfschnitt:6,kurz:1,gekaemmt:2,geoelt:2,locken:9},BART={stoppeln:1,zottel:7,gestutzt:2,spitz:5,rasiert:0,'geoelter-bart':2};
var HALTUNG={normal:[0,0],aufrecht:[-3,0],gebeugt:[5,.04],trottelig:[3,-.07],geduckt:[7,.02]};
// Ausstattung einer Person (einmal je Person gerechnet)
function ausstattung(g){if(!katalog())return null;var id=String(g.id||''),m=MERK.get(id);if(m)return m;
 var h=kenn(id),pb=g.pb||{},q={rolle:pb.rolle||'',standNr:pb.standNr|0,zweig:pb.zweig||'',haltung:pb.haltung,wert:pb.wert,gebaeude:pb.gebaeude};
 if(!q.standNr&&!pb.stand&&!pb.besucher)q.standNr=standAusTuch(g.appearance&&g.appearance.cloth);
 if(q.haltung==null&&root.AT3GANG&&root.AT3GANG.haltung&&q.standNr)try{q.haltung=root.AT3GANG.haltung({stand:Math.max(0,q.standNr),talent:g.talent!=null?g.talent:g.potential,alter:g.age})}catch(e){}
 var sid=pb.stand||(pb.besucher&&standBesucher(pb.besucher))||standVon(q)||'tageloehner',S=nach(D.staende,sid)||D.staende[2],b=berufVon(q),R=nach(D.rollen,q.rolle);
 var A={id:id,h:h,stand:S.id,hintergrund:wahlL(S.hintergrund,zz(h,1)),kleidung:wahlL(S.kleidung,zz(h,2)),kopf:wahlL(S.kopf,zz(h,3)),schmuck:wahlL(S.schmuck,zz(h,4)),
  haar:wahlL(S.haar,zz(h,5)),bart:wahlL(S.bart,zz(h,6)),haltung:wahlL(S.haltung,zz(h,7)),spuren:[],beruf:b?b.id:null,hand:'keine',tracht:'keine',zusatz:R?R.zusatz:'keiner'};
 S.spuren.forEach(function(s,i){if(zz(h,20+i)*100<s[1])A.spuren.push({art:s[0],wo:/^(schlamm|erde|kot|fett|staub)$/.test(s[0])?'kleid':'gesicht',st:1})});
 if(b){A.hand=b.je&&(b.je[q.gebaeude]||b.je[pb.system])||b.hand;A.tracht=b.tracht||'keine';if(b.kopf)A.kopf=b.kopf;
  b.spuren.forEach(function(s){var st=s.st+(R&&R.spuren|0);if(st>0)A.spuren.push({art:s.art,wo:s.wo,st:st})})}
 var K=farben('kleidung',A.kleidung),T=g.appearance&&g.appearance.cloth;
 // Kleidfarbe: einfache Kleider in der Standfarbe der Person, besondere in ihren Katalogfarben
 A.tuch=/^(kittel|kittel-eng|tunika|tunika-kurz|mantel)$/.test(A.kleidung)&&/^#[0-9a-f]{6}$/i.test(T||'')?T:K[Math.floor(zz(h,8)*K.length)]||T||'#8a8370';
 A.ton=(farben('hintergrund',A.hintergrund)[1])||'#40352b';
 if(MERK.size>=MERKMAX)MERK.delete(MERK.keys().next().value);MERK.set(id,A);return A}
// Figur mit gepflegtem Haar und Bart (Kopie; 1.0-Frisuren und -Bärte)
function frisur(g,A){var a=g.appearance||{},n={};for(var k in a)n[k]=a[k];if(HAAR[A.haar]!=null)n.style=HAAR[A.haar];if(BART[A.bart]!=null)n.beard=BART[A.bart];
 var c={};for(k in g)c[k]=g[k];c.appearance=n;return c}

// ── Farbe ──
function mix(a,b,k){function p(s){return[1,3,5].map(function(i){return parseInt(s.slice(i,i+2),16)})}var x=p(a),y=p(b);return'#'+x.map(function(v,i){return Math.max(0,Math.min(255,Math.round(v+(y[i]-v)*k))).toString(16).padStart(2,'0')}).join('')}
function hex(c,f){return/^#[0-9a-f]{6}$/i.test(c||'')?c:f}

// ── Hintergrund (einmal je Person, 160 × 104) ──
function hintergrund(A,cv){var q=cv.getContext('2d'),f=farben('hintergrund',A.hintergrund),a=hex(f[0],'#24201d'),b=hex(f[1],a),c=hex(f[2],b),h=A.h,x,y,i,n=0;
 function r(x0,y0,w,hh,col){q.fillStyle=col;q.fillRect(Math.round(x0),Math.round(y0),Math.max(1,Math.round(w)),Math.max(1,Math.round(hh)))}
 function z(){return zz(h,100+n++)}
 r(0,0,160,104,b);
 switch(A.hintergrund){
  case 'kerkerwand':for(y=0;y<104;y+=13)for(x=-((y/13)%2)*11;x<160;x+=22){r(x,y,21,12,z()<.5?b:mix(b,a,.3));r(x,y,21,1,c);r(x,y+12,22,1,a)}
   r(18,40,7,7,a);r(19,41,5,5,mix(c,'#000000',.2));r(20,42,3,3,b);for(i=0;i<9;i++)r(122+i*3,18,1,9,mix(c,'#ffffff',.15));r(120,22,28,1,mix(c,'#ffffff',.1));break;   // Strichliste hört mittendrin auf
  case 'gosse':for(y=0;y<80;y+=10)for(x=-(y/10%2)*9;x<160;x+=18)r(x,y,17,9,z()<.4?mix(b,a,.4):b);for(i=0;i<30;i++)r(z()*160,z()*80,1,3+z()*6,mix(a,'#0e1a1e',.5));
   r(0,80,160,24,a);for(x=0;x<160;x+=3)r(x,78+z()*4,3,3,c);r(130,68,12,11,'#0e0c0b');r(132,66,8,3,'#0e0c0b');break;   // Rattenloch
  case 'lehmwand':for(i=0;i<70;i++)r(z()*160,z()*104,2+z()*5,1+z()*2,z()<.5?c:mix(b,a,.5));for(i=0;i<6;i++){x=z()*150;y=z()*90;for(var k=0;k<10;k++){r(x,y,1,2,a);x+=z()*2-.6;y+=2}}
   for(i=0;i<22;i++)r(z()*160,z()*104,3+z()*3,1,'#c3a347');break;   // Stroh schaut heraus
  case 'bretter':case 'stallwand':for(x=0,i=0;x<160;i++){var bw=13+Math.floor(z()*9),col=i%2?b:mix(b,c,.3);r(x,0,bw,104,col);r(x,0,1,104,a);r(x+bw-2,0,1,104,mix(col,'#ffffff',.08));
    if(z()<.5)r(x+3+z()*6,10+z()*80,3,2,a);if(A.hintergrund==='stallwand')for(k=0;k<4;k++)r(x-1,z()*104,3,4+z()*5,c);x+=bw}
   if(A.hintergrund==='bretter'){r(31,24,2,2,'#7f7870');r(33,22,1,3,'#7f7870')}break;   // schiefer Nagel
  case 'putz':for(i=0;i<40;i++)r(z()*160,z()*104,4+z()*8,1,mix(b,c,.4));r(124,0,36,28,'#955f3f');for(y=0;y<28;y+=5)for(x=124+(y/5%2)*4;x<160;x+=9)r(x,y,8,4,'#6c3f28');
   for(y=0;y<30;y++)r(122+z()*4+y*.15,y,3,1,b);break;   // abgeplatzte Ecke
  case 'ziegel':for(y=0;y<104;y+=6)for(x=-(y/6%2)*8;x<160;x+=16){r(x,y,15,5,z()<.3?mix(a,b,.6):a);r(x,y,15,1,mix(a,'#ffffff',.1))}for(y=5;y<104;y+=6)r(0,y,160,1,mix(c,'#0e0c0b',.5));break;
  case 'teppich':r(0,0,160,104,a);for(y=4;y<96;y+=14)for(x=(y/14%2)*10;x<160;x+=20){q.fillStyle=b;q.beginPath();q.moveTo(x,y);q.lineTo(x+7,y+7);q.lineTo(x,y+14);q.lineTo(x-7,y+7);q.fill();r(x,y+6,1,2,c)}
   for(x=0;x<160;x+=3)r(x,97,1,7,c);r(30,30,12,10,mix(a,'#5c5650',.4));r(30,30,12,1,c);r(36,33,1,4,'#0e0c0b');break;   // Flicken über dem Dolchloch
  case 'fresko':r(0,0,160,104,c);r(6,6,148,70,a);r(9,9,142,64,mix(a,b,.1));r(6,6,148,2,b);r(6,74,148,2,b);for(x=14;x<150;x+=6)r(x,82+Math.round(Math.sin(x*.3)*3),3,2,hex(f[2],'#3c6b85'));r(0,90,160,14,mix(b,a,.15));break;
  case 'marmor':for(y=0;y<104;y+=34)for(x=-(y/34%2)*25;x<160;x+=50){r(x,y,49,33,z()<.5?b:mix(b,c,.4));r(x,y,49,1,c);r(x,y+33,50,1,a)}
   for(i=0;i<7;i++){x=z()*160;y=z()*104;for(k=0;k<18;k++){r(x,y,1,1,a);x+=1;y+=z()*2-1}}break;
  case 'vorhang':for(x=0;x<160;x+=8){r(x,0,8,104,a);r(x+2,0,3,104,b);r(x+3,0,1,104,mix(b,'#ffffff',.12))}for(x=0;x<160;x+=2)r(x,98+(x%4?1:0),2,6,mix(a,'#000000',.3));
   r(140,40,3,22,'#c3a347');r(138,62,7,8,'#e8cc70');break;   // Quaste
 }
 // dunkler Rand, damit das Gesicht vorn steht (statt des alten Verlaufs)
 var vg=q.createRadialGradient(74,44,18,80,52,104);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(8,6,4,.62)');q.fillStyle=vg;q.fillRect(0,0,160,104);return cv}

// ── Zeichenwerkzeug (Güte wie das 1.0-Gesicht): Umriss, Licht von links oben, Grund, Schatten, Übergänge im Schachbrettmuster ──
// toene(c) → {o Umriss, d Schatten, m Grund, l Licht, h Glanz}; form(r, y0, y1, f, T, o): f(y) → [xl, xr] oder [xl, xr, [lochL, lochR]] oder null;
// Umriss oben überall dort, wo eine Zeile über die vorige hinausragt, an den Enden jeder Zeile und am Loch, o.unten = Umriss unten, o.lo/o.hi = Lichtgrenzen 0–1
function toene(c){c=hex(c,'#8a8370');return{o:mix(c,'#140c08',.6),d:mix(c,'#1c1410',.3),m:c,l:mix(c,'#fff4dc',.2),h:mix(c,'#fffaf0',.45)}}
function zeile(r,y,xl,xr,T,lo,hi,loch){xl=Math.round(xl);xr=Math.round(xr);var w=xr-xl;if(w<1)return;if(w<3){r(xl,y,w,1,T.o);return}
 var a=xl+Math.round(w*lo),b=xl+Math.round(w*hi),L0=loch?Math.round(loch[0]):1e9,L1=loch?Math.round(loch[1]):-1e9;
 function seg(x0,x1,c){if(x1<=x0)return;if(x1<=L0||x0>=L1){r(x0,y,x1-x0,1,c);return}if(x0<L0)r(x0,y,L0-x0,1,c);if(x1>L1)r(L1,y,x1-L1,1,c)}
 seg(xl,a,T.l);seg(a,b,T.m);seg(b,xr,T.d);if(y%2){seg(a,a+1,T.l);seg(b-1,b,T.m)}else{seg(a-1,a,T.m);seg(b,b+1,T.m)}
 r(xl,y,1,1,T.o);r(xr-1,y,1,1,T.o);if(loch&&L1>L0){r(L0-1,y,1,1,T.o);r(L1,y,1,1,T.o)}}
function form(r,y0,y1,f,T,o){o=o||{};var p=null,y,s;for(y=y0;y<=y1;y++){s=f(y);if(!s){p=null;continue}var xl=Math.round(s[0]),xr=Math.round(s[1]);if(xr-xl<1){p=null;continue}
  zeile(r,y,xl,xr,T,o.lo!=null?o.lo:.24,o.hi!=null?o.hi:.7,s[2]);
  if(!p)r(xl,y,xr-xl,1,T.o);else{if(xl<p[0])r(xl,y,p[0]-xl,1,T.o);if(xr>p[1])r(p[1],y,xr-p[1],1,T.o)}
  if(!p&&o.glanz)r(xl+Math.round((xr-xl)*.18),y+1,Math.max(1,Math.round((xr-xl)*.22)),1,T.h);p=[xl,xr]}
 if(o.unten&&p)r(p[0],y1,p[1]-p[0],1,T.o)}
// Kästchen mit Umriss (für Dinge, Schnallen, Steine)
function kasten(r,x,y,w,h,T){r(x-1,y-1,w+2,h+2,T.o);r(x,y,w,h,T.m);r(x,y,w,1,T.l);r(x,y,1,h,T.l);r(x+w-1,y+1,1,h-1,T.d);r(x+1,y+h-1,w-1,1,T.d)}
// Linie aus Bildpunkten (Falten, Stiele, Ketten)
function linie(r,x0,y0,x1,y1,c,d){var n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1),i;d=d||1;for(i=0;i<=n;i++)r(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,d,d,c)}

// ── Rumpf: Kleidung und Tracht (Rumpfbild, 160 × 104, Schultern ab Zeile 80) ──
function schulter(y){return Math.min(84,31+(y-80)*4.4)}
function kragen(y,tief){var u=(y-80)/(17+tief);return u<1?21*Math.sqrt(1-u*u):0}
function falten(r,sx,T,n,y0,tief,aussen){for(var i=0;i<n;i++){var bx=sx-42+i*84/(n-1),dir=bx<sx?-1:1;for(var y=y0;y<104;y++){var x=bx+dir*(y-y0)*.35+Math.sin(y*.45+i)*1.2;if(Math.abs(x-sx)<kragen(y,tief||0)+3||aussen&&Math.abs(x-sx)<Math.max(15,(schulter(y)+3)*aussen)+2)continue;r(x,y,1,1,T.d);if(y%3)r(x+1,y,1,1,T.l)}}}
function kleid(Z){var A=Z.aus,r=Z.r,sx=Z.x0,f=farben('kleidung',A.kleidung),k=A.kleidung,T=toene(A.tuch),y,x,i;
 if(k==='lendentuch')return;   // nackter Oberkörper, das Lendentuch ist unter dem Bildrand
 var tief=k==='toga'||k==='toga-streif'?6:k==='kittel-eng'?-5:0;
 for(y=80;y<104;y++){var ih=kragen(y,tief);if(!ih)break;r(sx-ih,y,ih*2,1,Z.haut);r(sx+4,y,Math.max(1,ih-4),1,Z.schatten)}   // Brust im Ausschnitt statt 1.0-Rumpf
 form(r,80,103,function(y){var hw=schulter(y),io=kragen(y,tief);return[sx-hw,sx+hw,io?[sx-io,sx+io]:null]},T,{lo:.2,hi:.66});
 // Kragen: Saum mit Licht oben und Schatten im Ausschnitt
 var Sm=toene(k==='tunika'||k==='tunika-kurz'||k==='seide'?hex(f[1],T.d):T.d);
 for(y=80;y<80+17+tief;y++){var io=kragen(y,tief);if(!io)break;var w=k==='tunika'||k==='seide'?3:2;r(sx-io-w,y,w,1,Sm.m);r(sx+io,y,w,1,Sm.d);if(y%2===0){r(sx-io-w,y,1,1,Sm.l)}}
 if(k!=='toga'&&k!=='toga-streif')falten(r,sx,T,4,90,tief);
 if(k==='lumpen'){for(i=0;i<6;i++){var px=Math.round(sx-46+Z.zz(i)*92),py=Math.round(89+Z.zz(i+20)*11),pw=3+Math.round(Z.zz(i+40)*4);r(px-1,py-1,pw+2,4,T.o);r(px,py,pw,2,Z.schatten);r(px+1,py,pw-2,1,Z.haut)}
  var Pt=toene(hex(f[2],'#5f3d23'));kasten(r,sx+22,92,8,7,Pt);for(i=0;i<4;i++)r(sx+22+i*2,91,1,1,'#d8c499');for(x=-30;x<30;x+=3)r(sx+x,80+Math.round(Z.zz(x+90)*2),2,2,T.o)}   // Flicken mit großen Stichen
 if(k==='sackkittel'){for(y=84;y<104;y+=2)for(x=-60;x<60;x+=4)r(sx+x+(y%4?2:0),y,1,1,T.d);var St=toene('#69421c');for(x=-15;x<15;x++)r(sx+x,81+Math.round(x*x*.012),1,2,x%3?St.m:St.l)}
 if(k==='kittel'||k==='kittel-eng'){r(sx-1,94,2,10,T.o);for(y=95;y<104;y+=3){r(sx-3,y,2,1,'#d8c499');r(sx+2,y+1,2,1,'#b49c6c')}}
 if(k==='mantel'||k==='purpurmantel'){var M0=toene(hex(f[0],'#122f43'));for(var s=-1;s<=1;s+=2)form(r,79,103,function(y){var hw=schulter(y)+3,inn=Math.max(12,hw*.42);return s<0?[sx-hw,sx-inn]:[sx+inn,sx+hw]},M0,{lo:.3,hi:.75});
  falten(r,sx,M0,6,92,0,.42);
  if(k==='purpurmantel'){for(s=-1;s<=1;s+=2)for(x=16;x<=70;x+=1){var yy=Math.max(79,79+Math.ceil((x-34)/4.6));if(yy>99)break;r(sx+s*x,yy,1,4,(x+yy)%2?'#f6ecd0':'#d2cbbe');r(sx+s*x,yy+4,1,1,'#8c8478');if(x%7===0)r(sx+s*x,yy+1,1,2,'#0e0c0b')}}   // Hermelin, aus Ratte
  else{var Fb=toene(hex(f[2],'#c8963e'));kasten(r,sx+29,85,7,6,Fb);r(sx+31,87,3,2,Fb.h)}}
 if(k==='toga'||k==='toga-streif'){var Tg=toene(A.tuch);form(r,80,103,function(y){var x0=sx-48+(y-80)*1.5;return[x0,x0+30+(y-80)*.6]},Tg,{lo:.15,hi:.6});
  for(i=0;i<4;i++)for(y=81+i*5;y<104;y++){x=sx-44+i*7+(y-80)*1.5;r(x,y,1,1,Tg.d);r(x+1,y,1,1,Tg.l)}
  if(k==='toga-streif'){var Ss=toene(hex(f[1],'#5e2250'));for(y=80;y<104;y++){x=sx-18+(y-80)*2.1;r(x,y,4,1,Ss.m);r(x,y,1,1,Ss.l);r(x+3,y,1,1,Ss.d)}}}
 if(k==='seide'){for(y=84;y<104;y+=4)for(x=-56;x<-8;x+=1)if(Math.sin(x*.22+y)>.55)r(sx+x+(y-80)*.4,y,1,1,T.h);var Go=toene(hex(f[2],'#c3a347'));for(y=80;y<97;y++){var j=kragen(y,0);if(j){r(sx-j-4,y,1,1,Go.m);r(sx+j+3,y,1,1,Go.d)}}}}
function tracht(Z){var A=Z.aus,r=Z.r,sx=Z.x0,k=A.tracht,f=farben('tracht',k),a=hex(f[0],'#69421c'),b=hex(f[1],a),c=hex(f[2],b),Ta=toene(a),Tb=toene(b),Tc=toene(c),y,x,i,s;
 switch(k){
  case 'schuerze':case 'lederschuerze':form(r,89,103,function(y){var w=19+(y-89)*.5;return[sx-w,sx+w]},Ta,{lo:.2,hi:.7});for(s=-1;s<=1;s+=2)linie(r,sx+s*18,89,sx+s*26,80,Ta.o,2);
   for(s=-1;s<=1;s+=2)linie(r,sx+s*17,89,sx+s*25,81,Ta.m,1);
   if(k==='lederschuerze'){for(y=92;y<104;y+=3){r(sx-17,y,1,1,Tc.l);r(sx+16,y,1,1,Tc.l)}kasten(r,sx-5,95,10,6,Ta)}else{for(y=92;y<104;y+=4)r(sx-14+(y%8),y,8,1,Ta.d)}break;
  case 'schulterpolster':for(s=-1;s<=1;s+=2)form(r,81,92,function(y){var w=13-Math.max(0,(y-88))*1.5;return[sx+s*52-w,sx+s*52+w]},Ta,{glanz:1,unten:1});for(s=-1;s<=1;s+=2)for(x=-8;x<9;x+=5)r(sx+s*52+x,85,1,5,Ta.d);break;
  case 'seilrolle':for(i=0;i<3;i++){var ex=sx-52,ey=87,ra=15-i*4,rb=9-i*2;for(var u=0;u<90;u++){var an=u/90*6.283,px=ex+Math.cos(an)*ra,py=ey+Math.sin(an)*rb;r(px,py+1,2,2,Ta.o);r(px,py,2,2,(u+i*7)%6<3?Tb.m:Tb.l)}}linie(r,sx-52,96,sx-48,104,Tb.d,2);break;
  case 'kiepe':for(s=-1;s<=1;s+=2){form(r,64,82,function(y){return[sx+s*50-13,sx+s*50+13]},Ta,{lo:.3,hi:.7});for(y=66;y<82;y+=3)for(x=-11;x<12;x+=4)r(sx+s*50+x+(y%2?2:0),y,2,1,Tb.l);r(sx+s*50-13,64,26,1,Tb.o)}
   for(s=-1;s<=1;s+=2)form(r,80,103,function(y){return[sx+s*25-3,sx+s*25+3]},Ta);break;
  case 'fell':for(x=-68;x<=68;x+=2){var top=79+Math.abs(x)*.07,lg=8+Math.round(Z.zz(x+200)*6),cc=Z.zz(x+300)<.5?Ta:Tb;r(sx+x,top,2,lg+1,cc.o);r(sx+x,top,2,lg,cc.m);r(sx+x,top,1,lg-2,cc.l);if(Z.zz(x+400)<.25)r(sx+x+1,top+lg,1,2,Tc.m)}break;
  case 'lederpanzer':form(r,83,103,function(y){var w=33+(y-83)*.9;return[sx-w,sx+w,y<92?[sx-9+(y-83)*.4,sx+9-(y-83)*.4]:null]},Ta,{lo:.22,hi:.68});r(sx-1,92,2,12,Ta.o);
   for(y=88;y<104;y+=5){kasten(r,sx-27,y,2,2,Tc);kasten(r,sx+25,y,2,2,Tc)}for(s=-1;s<=1;s+=2)form(r,79,86,function(y){return[sx+s*42-7,sx+s*42+7]},Tb,{glanz:1,unten:1});break;
  case 'kettenhemd':for(y=82;y<104;y++){var hw=schulter(y)-2,io=kragen(y,0);for(x=-hw;x<hw;x+=2){if(Math.abs(x)<io)continue;var t=x/hw;r(sx+x+(y%2),y,1,1,t<-.5?Tb.l:t>.4?Ta.d:(x+y)%4?Ta.m:Tb.m);if((x+y)%6===0)r(sx+x+(y%2),y,1,1,Tb.h)}}break;
  case 'schaerpe':form(r,80,103,function(y){var x0=sx-50+(y-80)*3.4;return[x0,x0+10]},Ta,{lo:.25,hi:.7});kasten(r,sx+26,94,8,7,Tb);r(sx+28,96,4,3,Tb.h);break;
  case 'priesterrock':form(r,81,103,function(y){var hw=schulter(y),io=kragen(y,0);return[sx-hw,sx+hw,io?[sx-io,sx+io]:null]},Ta,{lo:.2,hi:.66});falten(r,sx,Ta,4,90);
   for(s=-1;s<=1;s+=2)form(r,82,103,function(y){return[sx+s*16-3,sx+s*16+4]},Tb);for(y=86;y<104;y+=6){r(sx-17,y,4,1,'#c3a347');r(sx+14,y,4,1,'#c3a347')}break;
  case 'kostuem':form(r,81,103,function(y){var hw=schulter(y),io=kragen(y,0);return[sx-hw,sx,io?[sx-io,sx+io]:null]},Ta);form(r,81,103,function(y){var hw=schulter(y),io=kragen(y,0);return[sx,sx+hw,io?[sx-io,sx+io]:null]},Tb);
   for(i=0;i<5;i++){x=sx-30+i*15;for(var d=0;d<4;d++){r(x-d,92+d,d*2+1,1,Tc.m);r(x-d,99-d,d*2+1,1,Tc.d)}r(x,92,1,1,Tc.h)}break;   // Rauten; die Schellen sind gestohlen
  case 'umhang-dunkel':for(s=-1;s<=1;s+=2)form(r,77,103,function(y){var hw=schulter(y)+4,inn=Math.max(15,hw*.32);return s<0?[sx-hw,sx-inn]:[sx+inn,sx+hw]},s<0?Ta:Tb,{lo:.3,hi:.75});falten(r,sx,Ta,6,86,0,.32);break;
  case 'livree':form(r,83,103,function(y){var w=30+(y-83)*.8;return[sx-w,sx+w,[sx-7,sx+7]]},Ta,{lo:.22,hi:.68});for(y=86;y<104;y+=4){kasten(r,sx-10,y,2,2,Tb);kasten(r,sx+8,y,2,2,Tb)}
   for(s=-1;s<=1;s+=2)form(r,80,84,function(y){return[sx+s*44-8,sx+s*44+8]},Tb,{unten:1});break;
 }}
// ── Kopf: Kopfbedeckung, Ohrring, Halseisen, Halstuch (Kopfmaße wie face-shots.js head: Schädel oben −5, Haaransatz um 8, Augen 27, Mund 51, Ohren ±32) ──
function kopfteil(Z){var A=Z.aus,X=Z.x0,R=function(x,y,w,h,c){Z.r(X+x,Z.ky(y),w,h,c)},k=A.kopf,f=farben('kopf',k),Ta=toene(hex(f[0],'#5c5650')),Tb=toene(hex(f[1],f[0]||'#5c5650')),Tc=toene(hex(f[2],f[1]||f[0]||'#5c5650')),x,y,i,s;
 function F(y0,y1,fn,T,o){form(R,y0,y1,fn,T,o)}
 function kuppel(y0,y1,hw,T,o){F(y0,y1,function(y){var u=(y1-y)/(y1-y0+1),w=hw*Math.sqrt(Math.max(0,1-u*u));return[-w,w]},T,o||{glanz:1})}
 function schlag(y,hw){for(x=-hw;x<hw;x++){R(x,y,1,1,Z.schatten);if((x+y)%2)R(x,y+1,1,1,Z.schatten)}}   // Schatten der Kopfbedeckung auf der Stirn
 switch(k){
  case 'lappen':schlag(11,24);kuppel(-12,10,30,Ta);for(x=-26;x<26;x+=6)R(x,0+Math.round(Math.abs(x)*.1),1,9,Ta.d);F(6,13,function(y){return[26,33-Math.abs(y-9)]},Tb);F(12,24,function(y){return[28+(y-12)*.2,32+(y-12)*.3]},Tb);break;
  case 'kapuze':F(-15,72,function(y){var aw=y<6?37*Math.sqrt(Math.max(0,1-((6-y)/22)*((6-y)/22))):37+(y>45?(y-45)*.5:0),iw=y<4?0:y<12?(y-4)*3.3:y<58?27:Math.max(0,27-(y-58)*2);return[-aw,aw,iw>1?[-iw,iw]:null]},Ta,{lo:.2,hi:.62});
   for(y=6;y<58;y++){R(-28,y,1,1,Ta.o);R(27,y,1,1,Ta.o)}break;
  case 'strohhut':schlag(11,25);kuppel(-16,8,21,Tb);F(6,8,function(y){return[-21,21]},Tc);
   F(7,12,function(y){var w=45-Math.abs(y-9)*3;return[-w,w,y>=10?[26,26+(y-9)*2.5]:null]},Ta,{lo:.25,hi:.75});for(x=-44;x<44;x+=2){if(x>22&&x<36)continue;if(Z.zz(x+500)<.45)R(x,12+(x%4?0:1),1,1+Math.round(Z.zz(x+600)*2),Ta.d)}
   break;   // eine Ziege hat abgebissen
  case 'filzkappe':schlag(11,25);kuppel(-11,9,29,Ta);F(7,10,function(y){return[-30,30]},Tb,{unten:1});break;
  case 'wollmuetze':schlag(12,25);kuppel(-16,8,29,Ta);for(x=-26;x<27;x+=3)R(x,-6+Math.round(Math.abs(x)*.12),1,14-Math.round(Math.abs(x)*.12),Ta.d);F(6,11,function(y){return[-30,30]},Ta,{unten:1});
   for(x=-28;x<29;x+=2)R(x,8,1,2,Ta.l);kasten(R,-3,-21,6,5,Tb);break;   // Bommel
  case 'kopftuch':schlag(12,24);kuppel(-13,10,31,Ta);for(s=-1;s<=1;s+=2)F(8,36,function(y){var w=8-Math.max(0,y-26)*.5;return s<0?[-32,-32+w]:[32-w,32]},s<0?Ta:Tb);for(x=-30;x<31;x++)R(x,9+((x+30)%5===0?1:0),1,1,Ta.d);for(x=-20;x<21;x+=8)linie(R,x,-8+Math.abs(x)*.2,x*1.15,8,Ta.d,1);kasten(R,27,30,5,5,Tb);break;
  case 'stirnband':F(8,12,function(y){return[-30,30]},Ta,{unten:1});R(-30,9,60,1,Ta.l);F(9,22,function(y){return[-36+(y-9)*.15,-31+(y-9)*.1]},Ta);F(10,19,function(y){return[-33+(y-10)*.5,-29+(y-10)*.5]},Tb);break;
  case 'reisehut':schlag(11,26);kuppel(-11,6,20,Tb);F(5,7,function(y){return[-20,20]},Ta);F(5,10,function(y){var w=43-Math.abs(y-7)*4;return[-w,w+2]},Ta,{lo:.25,hi:.72});linie(R,18,10,22,30,Tc.d,1);break;   // Kinnband
  case 'lederkappe':schlag(11,25);kuppel(-10,10,29,Ta);for(y=-9;y<10;y++)R(-1+Math.round((y+9)*.05),y,1,1,Ta.o);F(8,10,function(y){return[-30,30]},Ta,{unten:1});for(x=-26;x<27;x+=4)R(x,9,1,1,Tb.l);break;
  case 'kranz-blumen':for(x=-29;x<=29;x+=2){var yy=7+Math.round(Math.abs(x)*.1);R(x,yy,2,3,Ta.o);R(x,yy,2,2,x%4?Ta.m:Ta.l)}for(x=-25;x<=25;x+=8){var fy=6+Math.round(Math.abs(x)*.1),Tf=x%16?Tb:Tc;kasten(R,x-1,fy-1,3,3,Tf);R(x,fy,1,1,'#fff6d8')}break;
  case 'lorbeer':for(s=-1;s<=1;s+=2)for(i=0;i<8;i++){var lx=s*(4+i*3.4),ly=5+i*1.1;R(lx-(s<0?3:0),ly-1,4,3,Ta.o);R(lx-(s<0?2:0),ly-1,3,2,i%2?Ta.m:Tb.l);R(lx-(s<0?3:-1),ly+2,3,2,Ta.o);R(lx-(s<0?2:-1),ly+2,2,1,Tb.m)}kasten(R,-1,6,2,2,Tc);break;
  case 'stirnreif':F(9,11,function(y){return[-29,29]},Ta,{unten:1});R(-27,9,54,1,Tb.h);kasten(R,-2,7,4,4,toene('#3c6b85'));R(-1,8,1,1,'#ffffff');break;
  case 'krone':for(x=-24;x<=20;x+=11)F(-7,4,function(y){var w=y<-4?1:2.5;return[x+2-w,x+2+w]},Ta);F(3,10,function(y){return[-27,27]},Ta,{unten:1,glanz:1});
   for(x=-24;x<=20;x+=11)kasten(R,x+1,-9,2,2,Tb);kasten(R,-14,5,3,3,Tc);kasten(R,11,5,3,3,Tc);kasten(R,-2,4,4,4,toene('#3c6b85'));R(-1,5,1,1,'#ffffff');break;   // erbt man, verliert man selten freiwillig
  case 'priesterbinde':F(6,11,function(y){return[-30,30]},Ta,{unten:1});for(s=0;s<2;s++)F(10,42-s*5,function(y){return[-34+s*3,-30+s*3]},Tb);R(-28,8,56,1,Tb.m);break;
  case 'peruecke':F(-14,40,function(y){var aw=y<6?36*Math.sqrt(Math.max(0,1-((6-y)/21)*((6-y)/21))):36-Math.max(0,y-30)*1.2,iw=y<4?0:y<12?(y-4)*3.2:26;return iw>=aw?null:[-aw,aw,iw>1?[-iw,iw]:null]},Ta,{lo:.25,hi:.7});
   for(y=-11;y<38;y+=4)for(x=-32;x<=32;x+=5){var ox=x+(y/4%2)*2,ww=y<6?36*Math.sqrt(Math.max(0,1-((6-y)/21)*((6-y)/21)))-3:33;if(y>3&&Math.abs(ox)<28||Math.abs(ox)>ww)continue;R(ox-1,y+2,3,1,Ta.d);R(ox-1,y,3,2,Tb.m);R(ox-1,y,1,1,Tb.h)}break;   // gepudert, vom Vorgänger geerbt
 }
 if(TEIL['kopf:'+k])fremd(TEIL['kopf:'+k],Z);
 // Haarpflege, die 1.0 nicht kennt: Strubbel (Büschel über der Frisur), geölt (Glanzstreifen), verfilzt (Knoten)
 var Th=toene(hex(Z.g&&Z.g.appearance&&Z.g.appearance.hair,'#443025'));
 if(k==='keine'&&A.haar==='strubbel')for(x=-22;x<=22;x+=5){var sl=3+Math.round(Z.zz(x+700)*4),sy=-6-sl+Math.round(Math.abs(x)*.12);R(x-1,sy,4,sl+1,Th.o);R(x,sy+1,2,sl,Th.m);R(x,sy+1,1,sl-1,Th.l)}
 if(k==='keine'&&(A.haar==='geoelt'||A.haar==='locken'&&A.stand==='edelmann'))for(i=0;i<5;i++)R(-16+i*7,-4+(i%2),4,1,Th.h);
 if(A.haar==='verfilzt')for(i=0;i<10;i++){var vx=(i%2?-31:26)+Math.round(Z.zz(i+800)*4),vy=24+i*5;linie(R,vx,vy,vx+(i%3)-1,vy+7,Th.o,1);R(vx+1,vy+1,1,4,Th.d)}
 var sm=A.schmuck;
 if(sm==='ohrring'){var Go=toene('#c3a347');R(-33,44,1,3,Go.d);for(var a=0;a<12;a++){var ang=a/12*6.283;R(-33+Math.round(Math.cos(ang)*2.5),50+Math.round(Math.sin(ang)*2.5),1,1,a<4?Go.h:a<8?Go.m:Go.d)}}
 if(sm==='halseisen'){var Ei=toene('#5c5650');F(69,75,function(y){return[-17,17]},Ei,{unten:1,glanz:1});for(x=-14;x<15;x+=7)kasten(R,x,71,2,2,toene('#3e3934'));kasten(R,-3,76,6,4,Ei);R(-1,77,2,2,'#1a1614')}   // Schloss ohne Schlüsselloch
 if(A.tracht==='halstuch'){var Hf=farben('tracht','halstuch'),Th2=toene(hex(Hf[0],'#5d0b07'));F(72,90,function(y){var hw=Math.max(1,18-(y-72)*1.05);return[-hw,hw]},Th2,{lo:.2,hi:.65});for(i=0;i<3;i++)linie(R,-10+i*8,74,-4+i*4,86,Th2.d,1);kasten(R,-3,73,6,4,toene(hex(Hf[1],'#d8c499')))}}

// ── Spuren (gesicht, haar, kleid, haende) ──
var SPUR={russ:'schmier',blut:'spritz','blut-mensch':'spritz',tinte:'punkt',farbe:'spritz',purpur:'punkt',staub:'staub',schlamm:'schmier',erde:'schmier',kot:'schmier',fett:'glanz',
 saege:'staub',harz:'punkt',salz:'staub',schuppen:'glanz',wein:'mund',federn:'flocke',brandblasen:'punkt',stiche:'punkt',narbe:'narbe',kratzer:'kratzer',gruen:'wangen',
 veilchen:'auge',schminke:'schminke',rausch:'nase',mehl:'staub',schwefel:'staub'};
function spuren(Z,wo){var A=Z.aus;A.spuren.forEach(function(s,j){if(s.wo!==wo||TEIL['spuren:'+s.art]&&(fremd(TEIL['spuren:'+s.art],Z,s),true))return;
 var f=farben('spuren',s.art),a=hex(f[0],'#412614'),b=hex(f[1],a),n=s.st*4,i,art=SPUR[s.art]||'punkt',z=function(k){return Z.zz(j*50+k)};
 if(wo==='gesicht'){var R=function(x,y,w,h,c){Z.r(Z.fx+x,Z.ky(y),w,h,c)};
  if(art==='auge'){var ex=z(1)<.5?-17:14;R(ex-5,24,13,2,a);R(ex-6,26,3,6,a);R(ex+6,26,3,5,b);R(ex-4,32,11,2,b);if(s.st>1)R(ex-3,34,8,1,a)}
  else if(art==='nase'){R(-3,40,6,5,a);R(-2,41,2,1,b);R(-20,38,7,4,a);R(13,38,7,4,a)}
  else if(art==='wangen'){R(-21,36,9,7,a);R(12,36,9,7,a);R(-19,37,3,2,b)}
  else if(art==='schminke'){R(-22,8,44,4,a);R(-20,38,6,3,b);R(14,38,6,3,b);R(-5,50,10,2,b)}
  else if(art==='mund'){R(-9,50,3,4,a);R(6,50,3,5,a);R(-8,54,1,2,b)}
  else if(art==='narbe'){var nx=z(2)<.5?-20:8;for(i=0;i<10+s.st*3;i++)R(nx+i*.9,14+i*1.6,1,2,i%3?a:b)}
  else if(art==='kratzer'){for(i=0;i<3*s.st;i++)R(-16+z(i)*30+i,34+z(i+9)*12+i,1,3,a)}
  else for(i=0;i<n;i++){var x=-22+z(i)*44,y=8+z(i+30)*52;if(Math.abs(y-27)<3&&(x<-8||x>7))y+=6;   // nicht auf die Augen
   if(art==='schmier')R(x,y,3+z(i+60)*4,2,i%2?a:b);else if(art==='staub'||art==='flocke')R(x,y,1,1,i%2?a:b);else if(art==='glanz')R(x,y,2,1,b);else R(x,y,art==='spritz'&&i%3===0?2:1,art==='spritz'?2:1,i%2?a:b)}}
 else if(wo==='haar'){for(i=0;i<n+2;i++)Z.r(Z.x0-22+z(i)*44,Z.ky(-4+z(i+30)*12),art==='flocke'?2:1,1,i%2?a:b)}
 else if(wo==='kleid'){for(i=0;i<n*2;i++){var kx=Z.x0-44+z(i)*88,ky=86+z(i+30)*17;Z.r(kx,ky,art==='schmier'?3+z(i+60)*5:art==='spritz'&&i%3===0?2:1,art==='schmier'?2:1,i%2?a:b)}}
 else if(wo==='haende'&&Z.hand){for(i=0;i<n;i++)Z.r(Z.hand.x+1+z(i)*16,Z.hand.y+1+z(i+30)*13,art==='schmier'?3:1,1,i%2?a:b)}})}

// ── Vorn: Schmuck auf der Brust, Hände mit Dingen ──
// Faust wie im 1.0-Gesicht: Ärmel in der Kleidfarbe, vier Finger mit Knöcheln, Daumen vorn, Umriss
function faust(Z,x,y){var r=Z.r,S=toene(Z.haut),K=toene(Z.aus.kleidung==='lendentuch'?Z.haut:Z.aus.tuch),i;S.d=Z.schatten;S.o=mix(Z.schatten,'#140c08',.55);
 form(r,y+13,104,function(yy){var u=(yy-y-13)*.22;return[x+2+u,x+17+u]},K,{lo:.25,hi:.7});r(x+2,y+13,15,2,K.o);
 form(r,y,y+14,function(yy){var c=yy===y?2:yy===y+1?1:0;return[x+c,x+19-c]},S,{lo:.2,hi:.72,unten:1});
 for(i=0;i<4;i++){var fx=x+1+i*4.5;r(fx+3,y+1,1,9,S.o);r(fx,y+1,3,2,S.h);r(fx,y+8,3,1,S.d)}
 form(r,y+7,y+12,function(yy){return[x-3,x+8-(yy-y-7)*.4]},S,{lo:.3,hi:.8,unten:1});r(x-2,y+8,3,1,S.h)}
function sk(c){return toene(c)}
var HAND={
 weihrauchfass:function(Z,f,x,y){var r=Z.r,t=Z.t,A=sk(f[0]),K=sk(f[1]);linie(r,x+7,y,x+9,y-22,K.d,1);linie(r,x+13,y,x+12,y-22,K.m,1);
  form(r,y-34,y-22,function(yy){var w=yy<y-30?4+(yy-y+34):8-Math.max(0,yy-y+26)*.6;return[x+10-w,x+11+w]},A,{glanz:1,unten:1});kasten(r,x+9,y-38,3,3,A);
  for(var i=0;i<4;i++){var ry=y-42-i*4-Math.round((t*6)%4);r(x+10+Math.round(Math.sin(t*2+i)*2),ry,2,1,i%2?'#d2cbbe':'#a69f95')}},
 weintraube:function(Z,f,x,y){var r=Z.r,B=sk(f[0]),G=sk(f[1]);linie(r,x+9,y,x+10,y-7,G.d,1);form(r,y-10,y-7,function(){return[x+4,x+12]},G,{unten:1});
  for(var i=0;i<10;i++){var bx=x+3+(i%3)*3+(i>5?1:0)+(i>8?1:0),by=y-21+Math.floor(i/3)*3;r(bx-1,by-1,5,5,B.o);r(bx,by,3,3,B.m);r(bx,by,1,1,B.h);r(bx+2,by+2,1,1,B.d)}},
 wachstafel:function(Z,f,x,y){var r=Z.r,H=sk(f[0]),W=sk(f[1]);kasten(r,x-25,y-5,27,19,H);kasten(r,x-22,y-2,21,13,W);for(var i=0;i<4;i++)linie(r,x-20,y+i*3,x-20+9+((i*5)%7),y+i*3+(i%2),W.o,1);
  linie(r,x+16,y-16,x+15,y,sk('#a69f95').o,2);linie(r,x+16,y-16,x+15,y,'#d2cbbe',1)},
 mistgabel:function(Z,f,x,y){var r=Z.r,E=sk(f[0]),H=sk(f[1]);r(x+7,y-62,5,104-y+62,H.o);r(x+8,y-62,2,104-y+62,H.l);r(x+10,y-62,1,104-y+62,H.d);
  form(r,y-66,y-63,function(){return[x-1,x+21]},E,{unten:1});for(var i=0;i<4;i++){var tx=x+i*6;r(tx-1,y-80,3,14,E.o);r(tx,y-80,1,14,i===3?E.d:E.l)}r(x+20,y-82,3,3,E.o);r(x+21,y-81,1,1,E.l)},   // eine Zinke verbogen
 fisch:function(Z,f,x,y){var r=Z.r,F=sk(f[0]),B=sk(f[1]);form(r,y-10,y-2,function(yy){var w=5.5-Math.abs(yy-y+6)*1.1;return[x+9-w-2,x+9+w]},F,{glanz:1,unten:1});
  form(r,y-12,y,function(yy){var w=2-Math.abs(yy-y+6)*.3;return[x+15,x+15+Math.max(1,3-w)]},F);r(x+5,y-7,1,1,'#0e0c0b');r(x+7,y-5,1,3,B.d);for(var i=0;i<3;i++)r(x+8+i*2,y-8+(i%2),1,1,B.h)},
 raeucherpfeife:function(Z,f,x,y){var r=Z.r,H=sk(f[0]);for(var i=0;i<15;i++){var px=x-i*1.6,py=y-1-i*.9+i*i*.045;r(px,py,3,3,H.o);r(px,py,2,1,H.l)}kasten(r,x-28,y-13,6,6,H);r(x-27,y-12,4,1,'#e8723a');
  for(i=0;i<3;i++)r(x-26+Math.round(Math.sin(Z.t*1.7+i)*1.5),y-17-i*3,1+(i%2),1,'#a69f95')},
 kerbstock:function(Z,f,x,y){var r=Z.r,H=sk(f[0]);r(x+6,y-41,6,42,H.o);r(x+7,y-40,2,40,H.l);r(x+9,y-40,2,40,H.d);for(var i=0;i<8;i++)r(x+7,y-37+i*4,3,1,sk(f[1]).o)},   // jede Kerbe ein Faulpelz
 schluesselbund:function(Z,f,x,y){var r=Z.r,E=sk(f[0]),M=sk(f[1]);for(var a=0;a<16;a++){var an=a/16*6.283;r(x+9+Math.round(Math.cos(an)*4),y+17+Math.round(Math.sin(an)*4),1,1,a<6?E.h:E.m)}
  for(var i=0;i<4;i++){var T=i%2?E:M,kx=x+3+i*4;r(kx-1,y+20,3,9,T.o);r(kx,y+20,1,8,T.l);r(kx,y+26,3,2,T.m);r(kx+1,y+27,2,1,T.d)}}};
// Lage der Faust je Ding (zum Mund geführt oder stolz gezeigt); Pakete können HANDLAGE[id] = [dx, y] ergänzen
var HANDLAGE={weintraube:[22,60],raeucherpfeife:[20,66],fisch:[28,72]};
function vorn(Z){var A=Z.aus,r=Z.r,sx=Z.x0,s=A.schmuck,f=farben('schmuck',s),Ta=toene(hex(f[0],'#c3a347')),Tb=toene(hex(f[1],f[0]||'#c3a347')),Tc=toene(hex(f[2],f[1]||f[0]||'#c3a347')),x,y;
 // Kette: Glieder abwechselnd hell und dunkel, Umriss darunter
 function kette(lo,T,w){for(x=-18;x<=18;x++){var yy=80+Math.round((1-(x*x)/324)*lo);r(sx+x,yy+1,1,w,T.o);r(sx+x,yy,1,w,x%2?T.l:T.d);if(x%4===0)r(sx+x,yy,1,1,T.h)}}
 if(s==='schnur'){kette(8,toene('#482a10'),1);kasten(r,sx-1,88,2,4,toene('#f6ecd0'))}   // Zahn, Herkunft unklar
 if(s==='holzamulett'){kette(8,toene('#482a10'),1);kasten(r,sx-3,88,6,7,Ta);r(sx-1,90,2,3,Tb.d)}
 if(s==='kette-silber'||s==='kette-gold'){kette(9,Ta,1);kette(12,Tb,1);if(s==='kette-gold'){kasten(r,sx-3,92,6,6,Tc);r(sx-2,93,2,2,Tc.h)}}
 if(s==='amtskette'){for(x=-24;x<=24;x+=4){y=81+Math.round((1-(x*x)/576)*12);kasten(r,sx+x-1,y,3,3,x%8?Ta:Tb)}kasten(r,sx-5,93,10,10,Ta);kasten(r,sx-3,95,6,6,Tb);r(sx-1,97,2,2,'#8c1a10');r(sx-4,94,2,1,Ta.h)}
 if(s==='brosche'){kasten(r,sx-31,88,7,7,Ta);kasten(r,sx-29,90,3,3,Tb);r(sx-29,90,1,1,'#ffffff')}
 if(s==='fibel'){kasten(r,sx+33,85,9,6,Ta);linie(r,sx+31,88,sx+44,86,Ta.o,1);r(sx+35,86,3,2,Ta.h)}
 if(s==='geldbeutel'){var Le=toene('#482a10');for(y=80;y<104;y++){r(sx+40-(y-80)*2.6,y,3,1,Le.o);r(sx+41-(y-80)*2.6,y,1,1,Le.l)}form(r,93,103,function(yy){var w=6+Math.min(2,(yy-93)*.6);return[sx+42-w,sx+42+w]},Ta,{glanz:1});linie(r,sx+37,95,sx+47,95,Ta.o,1);kasten(r,sx+41,98,2,2,Tb)}
 // Hände: rechts das Ding des Berufs, links das Zeichen des Vorarbeiters bzw. Leiters; ein Ring zeigt sich an der Hand vor der Brust
 var hand=A.hand!=='keine'&&A.hand,zu=A.zusatz!=='keiner'&&A.zusatz,ring=s==='ring',HL=HANDLAGE[hand]||[30,84];
 if(hand||ring&&!zu){var hx=hand?sx+HL[0]:sx-14,hy=hand?HL[1]:88;faust(Z,hx,hy);Z.hand={x:hx,y:hy};
  if(ring){kasten(r,hx+5,hy+8,4,2,Ta);r(hx+6,hy+7,2,1,Tb.h)}
  if(hand){var hf=farben('hand',hand);if(HAND[hand])HAND[hand](Z,[hex(hf[0],'#69421c'),hex(hf[1],'#a69f95')],hx,hy);else if(TEIL['hand:'+hand])fremd(TEIL['hand:'+hand],Z)}}
 if(zu){var zx=sx-50,zy=86,zf=farben('zusatz',zu);faust(Z,zx,zy);if(!Z.hand)Z.hand={x:zx,y:zy};HAND[zu](Z,[hex(zf[0],'#8c602e'),hex(zf[1],'#482a10')],zx,zy);if(ring&&hand){kasten(r,zx+5,zy+8,4,2,Ta)}}}

// Paketzeichner sicher rufen
function fremd(fn,Z,x){try{fn(Z,x)}catch(e){Z.fehler=(Z.fehler||0)+1}}

// ── Anschluss an die Nahaufnahme ──
// opt(g, w) → Zusätze für M.faceShot.paint: {g (mit Frisur), under, onHead, sink, tilt, nach(k) malt Hintergrund und Vordergrund ins fertige Bild 320 × 208}
// hemd = bisheriges Hemd aus nahaufnahme.js (für Spuren auf der Kleidung wird darüber gezeichnet)
var HG=new Map(),EBENEMAX=30;EBENE=new Map();
function aktiv(w){return !AUS&&!(w&&w.pb1===0)&&!!katalog()}
function nahOpt(g,w,M){if(!aktiv(w))return null;pakete();var A=ausstattung(g);if(!A)return null;var ap=g.appearance||{},t=+w.t||0,yaw=+w.yaw||0,
 haut=hex(ap.skin,'#c19169'),schatten=hex(ap.shade,'#875e43'),licht=mix(haut,'#fff2dc',.22),hl=HALTUNG[A.haltung]||HALTUNG.normal,B=BERUF[A.beruf];
 function Zv(q,T,ebene,x0){var Z={ebene:ebene,q:q,r:T.r,x0:x0,fx:x0+Math.round(yaw*5),t:0,yaw:yaw,aus:A,haut:haut,schatten:schatten,licht:licht,f:farben,zz:function(n){return zz(A.h,1000+n)},
   ky:function(y){return 10+y},g:g,M:M};
   Z.toene=toene;Z.form=function(y0,y1,fn,T,o){form(Z.r,y0,y1,fn,typeof T==='string'?toene(T):T,o)};Z.kasten=function(x,y,w,h,T){kasten(Z.r,x,y,w,h,typeof T==='string'?toene(T):T)};Z.linie=function(x0,y0,x1,y1,c,d){linie(Z.r,x0,y0,x1,y1,c,d)};Z.faust=function(x,y){faust(Z,x,y)};return Z}
 // Jede Ebene wird je Person und Kopfstellung einmal vorgezeichnet (ruhendes Bild, die Drehung kennt nur 3 Stellungen) und danach nur noch hingelegt
 function vor(key,h,dy,fn){var c=EBENE.get(key);if(c){EBENE.delete(key);EBENE.set(key,c);return c}c=new root.OffscreenCanvas(160,h);var q=c.getContext('2d');q.imageSmoothingEnabled=false;q.translate(0,dy);
  fn(q,{r:function(x,y,w,hh,col){q.fillStyle=col;q.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(hh)))}});
  if(EBENE.size>=EBENEMAX)EBENE.delete(EBENE.keys().next().value);EBENE.set(key,c);return c}
 return {aus:A,g:frisur(g,A),sink:hl[0],tilt:hl[1],
  under:function(q,T,tt,yw){var x0=80+Math.round(yw*3),c=vor(A.id+'|r|'+x0,104,0,function(q2,T2){var Z=Zv(q2,T2,'rumpf',x0);kleid(Z);tracht(Z);if(TEIL['tracht:'+A.tracht])fremd(TEIL['tracht:'+A.tracht],Z);spuren(Z,'kleid');if(B)fremd(B,Z)});
   q.save();q.setTransform(1,0,0,1,0,0);q.drawImage(c,0,0);q.restore()},
  onHead:function(q,T,tt,yw){var x0=80+Math.round(yw*4),fx=x0+Math.round(yw*5),c=vor(A.id+'|k|'+x0+'|'+fx,144,20,function(q2,T2){var Z=Zv(q2,T2,'kopf',x0);Z.fx=fx;kopfteil(Z);spuren(Z,'gesicht');spuren(Z,'haar');if(B)fremd(B,Z)});
   q.drawImage(c,0,-20)},
  nach:function(k,W,H){var cv=HG.get(A.id);if(!cv){cv=hintergrund(A,new root.OffscreenCanvas(160,104));if(HG.size>=MERKMAX)HG.delete(HG.keys().next().value);HG.set(A.id,cv)}
   k.save();k.setTransform(1,0,0,1,0,0);k.imageSmoothingEnabled=false;k.globalCompositeOperation='destination-over';k.drawImage(cv,0,0,W,H);k.restore();
   var x0=80+Math.round(yaw*3),c=vor(A.id+'|v|'+x0,104,0,function(q2,T2){var Z=Zv(q2,T2,'vorn',x0);vorn(Z);spuren(Z,'haende');if(B)fremd(B,Z)});
   k.save();k.setTransform(1,0,0,1,0,0);k.imageSmoothingEnabled=false;k.drawImage(c,0,0,W,H);k.restore()}}}

// ── Minibild 80 × 100 (einfach): Kleidfarbe, Kopfbedeckung, Hintergrundton ──
// vorher(g) setzt die Kleidfarbe; nachher(c) färbt den 1.0-Hintergrund (#202d2f) um und setzt die Kopfbedeckung grob auf den Scheitel
var KAPPE={lappen:[0,0,1],kapuze:[0,3,1],strohhut:[4,1,0],filzkappe:[1,0,1],wollmuetze:[0,0,2],kopftuch:[0,2,1],stirnband:[0,0,0],reisehut:[4,0,0],lederkappe:[0,0,1],
 'kranz-blumen':[0,0,0],lorbeer:[0,0,0],stirnreif:[0,0,0],krone:[0,0,2],priesterbinde:[0,1,0],peruecke:[1,3,1],helm:[1,0,2],topfhelm:[1,0,2],'helm-busch':[1,0,3],schleier:[0,3,0]};
function miniVorher(g,w){if(!aktiv(w))return null;pakete();var A=ausstattung(g);if(!A)return null;g.appearance=g.appearance||{};g.appearance.cloth=A.tuch;return A}
function miniNachher(c,A){var k=c.getContext('2d'),d=k.getImageData(0,0,80,100),p=d.data,t=A.ton,R=parseInt(t.slice(1,3),16),G=parseInt(t.slice(3,5),16),Bl=parseInt(t.slice(5,7),16),top=-1,x,y,i,l=99,re=0;
 for(y=0;y<100;y++)for(x=0;x<80;x++){i=(y*80+x)*4;if(p[i]===32&&p[i+1]===45&&p[i+2]===47){var v=.62+.38*(1-Math.abs(x-40)/40)*(1-y/160);p[i]=R*v;p[i+1]=G*v;p[i+2]=Bl*v}
  else if(y<82&&x>12&&x<68){if(top<0)top=y;if(y<top+5){l=Math.min(l,x);re=Math.max(re,x)}}}
 k.putImageData(d,0,0);var K=KAPPE[A.kopf];if(!K||top<0)return;var f=farben('kopf',A.kopf),a=hex(f[0],'#5c5650'),b=hex(f[1],a),m=(l+re)>>1,hw=Math.max(5,(re-l)>>1)+1;
 function r(x0,y0,w,h,col){k.fillStyle=col;k.fillRect(x0,y0,w,h)}
 if(/stirnband|stirnreif|kranz|lorbeer|priesterbinde/.test(A.kopf)){r(m-hw,top+3,hw*2,2,a);r(m-hw,top+3,hw*2,1,b);return}
 r(m-hw+1,top-1-K[2],hw*2-2,3+K[2],a);r(m-hw+1,top-1-K[2],hw*2-2,1,b);if(K[0])r(m-hw-K[0],top+2,hw*2+K[0]*2,1+(K[0]>2?1:0),b);if(K[1])r(m-hw,top+2,2,K[1]*3,a),r(m+hw-2,top+2,2,K[1]*3,a);
 if(A.kopf==='krone')for(x=-hw+2;x<hw-1;x+=3)r(m+x,top-5,1,2,b)}

// ── Hauptkern: Wunsch eines Aufrufers aus einer Person (stadtleute.js) bzw. einem Besucher ──
// p = Person {stand 1–6, rolle, …}, z = {zweig, gebaeude, wert, system, besucher, haltung} (was der Aufrufer weiß)
function wunsch(p,z){z=z||{};var o={standNr:p&&p.stand|0,rolle:p&&p.rolle||''};for(var k in z)if(z[k]!=null)o[k]=z[k];return o}

var A={AUS:AUS,katalog:katalog,beruf:beruf,teil:teil,ausstattung:ausstattung,standVon:function(q){katalog();return standVon(q)},berufVon:function(q){katalog();return berufVon(q)},
 HANDLAGE:HANDLAGE,frisur:frisur,nahOpt:nahOpt,miniVorher:miniVorher,miniNachher:miniNachher,wunsch:wunsch,HAND:HAND,HAAR:HAAR,BART:BART,HALTUNG:HALTUNG,
 _zeichner:{toene:toene,form:form,kasten:kasten,faust:faust,hintergrund:hintergrund,kleid:kleid,tracht:tracht,kopfteil:kopfteil,spuren:spuren,vorn:vorn},
 angemeldet:function(){return{berufe:Object.keys(BERUF),teile:Object.keys(TEIL)}}};
root.PORTRAIT=A;root.AT3PORTRAIT=A;
if(typeof module!=='undefined'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:this);
