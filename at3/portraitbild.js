// WAS DIE DATEI TUT: Profilbilder nach Stand (AT3 Schritt PB1): zeichnet Hintergrund, Kleidung, Kopfbedeckung, Schmuck, Haar- und Bartpflege, Spuren und Haltung im Bild
// aus dem Ausstattungskatalog daten/portraits.json (PB0) in die sprechende Nahaufnahme (nahaufnahme.js male, Pixelbild 160 × 104) und eine einfache Fassung ins Minibild
// (kampfkern.js KK.leutebild, 80 × 100: Kleidfarbe, Kopfbedeckung, Hintergrundton). Läuft im Kampfkern; Katalog und Pakete erst beim ersten Bild geladen.
// Anmeldestelle für die Berufspakete PB2a–e: PORTRAIT.beruf(id, zeichne) für alles, was zu einem Beruf gehört, und PORTRAIT.teil(art, id, zeichne) für ein Bauteil, das
// ein Paket zeichnet (Feld „wer“ im Katalog, z. B. ein Ding in der Hand). zeichne(Z) wird je Ebene einmal gerufen: Z.ebene = 'rumpf' (unter dem Kopf, Rumpfbild),
// 'kopf' (Kopfbild, bewegt und neigt sich mit dem Kopf; Z.ky(y) rechnet Kopfmaße aus face-shots.js head() in Bildpunkte um) oder 'vorn' (über allem, z. B. die Hand).
// Z.r(x,y,w,h,farbe) malt einen Pixelblock, Z.x0 = Mitte (folgt der Kopfdrehung), Z.aus = Ausstattung, Z.f(art,id) = Farben des Bauteils, Z.zz(n) = feste Zufallszahl 0–1,
// Z.hand = {x,y} der Faust (vorn rechts, gezeichnet von PB1; Ding darüber oder daneben malen). Fehler in einem Paket stören das Bild nicht.
// Wer ist wer: g.pb = {stand (Katalog-Id) oder standNr 1–6, rolle, zweig, gebaeude, wert, system, besucher, haltung}, gesetzt vom Aufrufer (AT3PORTRAIT.wunsch).
// Fehlt g.pb, wird der Stand aus der Kleidfarbe der Stadtleute (stadtfigur.js TUCH) gelesen; Beruf und Bauer gibt es dann nicht.
// Fest je Person (Kennung g.id), kein Spielzufall, nichts gespeichert, keine Wirkung auf Werte oder Kämpfe. Zahlen und Anteile sind Vorschläge (Regel 11).
// Kosten: Ausstattung und Hintergrund einmal je Person (höchstens 8 gemerkt), je Bild nur einige Hundert Pixelblöcke. Notausschalter ?pb1=0 (Kern-Adresse) bzw. w.pb1=0.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]pb1=0/.test(root.location.search||''));
var D=null, PAKETE=false, BERUF={}, TEIL={}, MERK=new Map(), MERKMAX=8;

// ── Katalog ──
function katalog(d){if(d)D=d;if(D)return D;
 try{if(typeof module!=='undefined'&&module.exports&&typeof require==='function'){D=JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'daten','portraits.json'),'utf8'));return D}}catch(e){}
 try{var x=new root.XMLHttpRequest(),v=(root.location&&(root.location.search||'').match(/[?&]v=([^&]*)/)||[])[1]||'';x.open('GET','daten/portraits.json?v='+v,false);x.send();if(x.status===200||x.status===0&&x.responseText)D=JSON.parse(x.responseText)}catch(e){}
 return D}
// Pakete PB2a–e (Dateien aus dem Katalog); fehlt eins noch, bleibt der Beruf ohne Merkmal
function pakete(){if(PAKETE||!D)return;PAKETE=true;var v=(root.location&&(root.location.search||'').match(/[?&]v=([^&]*)/)||[])[1]||'';
 (D.pakete||[]).forEach(function(p){try{if(typeof root.importScripts==='function')root.importScripts(p.datei+'?v='+v);else if(typeof require==='function')require(require('path').join(__dirname,p.datei))}catch(e){}})}
function beruf(id,fn){if(typeof fn==='function')BERUF[id]=fn;MERK.clear()}
function teil(art,id,fn){if(typeof fn==='function')TEIL[art+':'+id]=fn;MERK.clear()}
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
 A.tuch=/^(kittel|kittel-eng|tunika|tunika-kurz)$/.test(A.kleidung)&&/^#[0-9a-f]{6}$/i.test(T||'')?T:K[Math.floor(zz(h,8)*K.length)]||T||'#8a8370';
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

// ── Rumpf: Kleidung und Tracht (Rumpfbild, 160 × 104, Schultern ab Zeile 80) ──
function kleid(Z){var A=Z.aus,r=Z.r,sx=Z.x0,f=farben('kleidung',A.kleidung),c=A.tuch,hell=mix(c,'#ffffff',.16),dkl=mix(c,'#000000',.28),saum=mix(c,'#1a120c',.5),y,hw,io,x,k=A.kleidung;
 if(k==='lendentuch')return;   // nackter Oberkörper, das Lendentuch ist unter dem Bildrand
 var tief=k==='toga'||k==='toga-streif'?6:k==='kittel-eng'?-4:0;
 for(y=80;y<104;y++){hw=Math.min(84,Math.ceil(31+(y-80)*4.4));var u=(y-80)/(17+tief);io=u<1?Math.round(21*Math.sqrt(1-u*u)):0;
  r(sx-hw,y,hw-io,1,c);r(sx+io,y,hw-io,1,c);r(sx-hw,y,Math.min(hw-io,Math.round(hw*.28)),1,hell);x=Math.max(io,Math.round(hw*.5));if(hw>x)r(sx+x,y,hw-x,1,dkl);
  if(io&&k!=='lumpen'){var b=k==='tunika'||k==='tunika-kurz'||k==='seide'?3:2;r(sx-io-1,y,b,1,k==='tunika'||k==='seide'?hex(f[1],saum):saum);r(sx+io-b+1,y,b,1,k==='tunika'||k==='seide'?hex(f[1],saum):saum)}}
 [[-46,93,11],[-31,97,7],[27,96,8],[44,92,12]].forEach(function(p){r(sx+p[0],p[1],1,p[2],dkl)});
 if(k==='lumpen'){for(var i=0;i<14;i++){var px=sx-50+Z.zz(i)*100,py=88+Z.zz(i+20)*14;r(px,py,2+Z.zz(i+40)*3,2,Z.haut);r(px,py-1,3,1,saum)}for(x=-40;x<40;x+=4)r(sx+x,80+Z.zz(x+90)*3,2,2,dkl)}
 if(k==='sackkittel'){for(y=84;y<104;y+=2)for(x=-60;x<60;x+=4)r(sx+x+(y%4),y,1,1,mix(c,'#000000',.18));r(sx-14,82,28,2,hex(farben('schmuck','schnur')[0],'#482a10'))}
 if(k==='kittel'||k==='kittel-eng'){r(sx-1,96,2,8,saum);for(y=97;y<104;y+=3){r(sx-3,y,2,1,'#d8c499');r(sx+2,y,2,1,'#d8c499')}}
 if(k==='mantel'||k==='purpurmantel'){var m0=hex(f[k==='mantel'?0:0],'#122f43'),m1=hex(f[1],m0);for(y=80;y<104;y++){hw=Math.min(84,Math.ceil(33+(y-80)*4.6));var w=Math.round(hw*.62);r(sx-hw,y,w-12,1,m0);r(sx+hw-w+12,y,w-12,1,m1)}
  if(k==='purpurmantel'){for(x=-62;x<=62;x+=2)if(Math.abs(x)>20)r(sx+x,81+Math.abs(x)*.12,2,4,'#d2cbbe');for(x=-56;x<=56;x+=9)if(Math.abs(x)>22)r(sx+x,83+Math.abs(x)*.12,1,2,'#0e0c0b')}
  else{r(sx+30,86,6,6,hex(f[2],'#c8963e'));r(sx+31,87,4,4,mix(hex(f[2],'#c8963e'),'#ffffff',.3))}}
 if(k==='toga'||k==='toga-streif'){for(i=0;i<5;i++)for(y=80;y<104;y++)r(sx-30+i*9+(y-80)*1.4,y,1,1,mix(c,'#000000',.2));
  if(k==='toga-streif'){var st=hex(f[1],'#5e2250');for(y=80;y<104;y++)r(sx-44+(y-80)*1.4,y,4,1,st)}}
 if(k==='seide'){for(y=84;y<104;y+=5)r(sx-40+(y%3)*6,y,30,1,mix(c,'#ffffff',.28));r(sx-8,92,16,1,hex(f[2],'#c3a347'))}}
function tracht(Z){var A=Z.aus,r=Z.r,sx=Z.x0,k=A.tracht,f=farben('tracht',k),a=hex(f[0],'#69421c'),b=hex(f[1],a),c=hex(f[2],b),y,x,i;
 switch(k){
  case 'schuerze':case 'lederschuerze':for(y=90;y<104;y++)r(sx-20,y,40,1,y%2&&k==='lederschuerze'?b:a);r(sx-20,90,40,1,b);r(sx-21,82,3,9,a);r(sx+18,82,3,9,a);
   if(k==='lederschuerze')for(y=92;y<104;y+=3){r(sx-18,y,1,1,c);r(sx+17,y,1,1,c)}break;
  case 'schulterpolster':for(var s=-1;s<=1;s+=2){r(sx+s*52-12,82,24,9,a);r(sx+s*52-12,82,24,2,b);for(x=-9;x<10;x+=6)r(sx+s*52+x,85,1,5,mix(a,'#000000',.3))}break;
  case 'seilrolle':for(i=0;i<3;i++){var ex=sx-52,ey=86,ra=14-i*3,rb=8-i*2;for(var u=0;u<64;u++){var an=u/64*6.283;r(ex+Math.cos(an)*ra,ey+Math.sin(an)*rb,2,2,(u+i)%5?b:a)}}r(ex-2,ey+rb,3,104-ey-rb,a);break;
  case 'kiepe':r(sx-62,66,26,16,a);r(sx+36,66,26,16,a);for(x=-62;x<-36;x+=4)r(sx+x,67,2,14,b);for(x=36;x<62;x+=4)r(sx+x,67,2,14,b);r(sx-28,80,5,24,a);r(sx+23,80,5,24,a);break;
  case 'fell':for(x=-66;x<=66;x+=2){var top=80+Math.abs(x)*.08,lg=9+Math.round(Z.zz(x+200)*5);r(sx+x,top,2,lg,Z.zz(x+300)<.5?a:b);if(Z.zz(x+400)<.2)r(sx+x,top+lg,1,2,c)}break;
  case 'lederpanzer':for(y=84;y<104;y++)r(sx-34-(y-84)*.6,y,68+(y-84)*1.2,1,y%5===0?b:a);r(sx-2,84,4,20,b);for(y=88;y<104;y+=5){r(sx-26,y,2,2,c);r(sx+24,y,2,2,c)}r(sx-46,80,10,6,b);r(sx+36,80,10,6,b);break;
  case 'kettenhemd':for(y=82;y<104;y++){hw=Math.min(80,Math.ceil(32+(y-80)*4.3));for(x=-hw;x<hw;x+=2)r(sx+x+(y%2),y,1,1,(x+y)%4?a:b)}break;
  case 'schaerpe':for(y=80;y<104;y++)r(sx-50+(y-80)*3.6,y,9,1,a);r(sx+30,98,7,6,b);break;
  case 'priesterrock':for(y=82;y<104;y++){var hw=Math.min(84,Math.ceil(31+(y-80)*4.4));r(sx-hw,y,hw*2,1,a)}r(sx-18,82,6,22,b);r(sx+12,82,6,22,b);for(y=86;y<104;y+=6){r(sx-17,y,4,1,'#c3a347');r(sx+13,y,4,1,'#c3a347')}break;
  case 'kostuem':for(y=82;y<104;y++){hw=Math.min(84,Math.ceil(31+(y-80)*4.4));r(sx-hw,y,hw,1,a);r(sx,y,hw,1,b)}for(i=0;i<5;i++){x=sx-30+i*15;r(x,92,3,3,c);r(x+1,91,1,5,c)}break;
  case 'umhang-dunkel':for(y=78;y<104;y++){var hw2=Math.min(86,Math.ceil(34+(y-78)*4.2));r(sx-hw2,y,hw2-16,1,a);r(sx+16,y,hw2-16,1,b)}break;
  case 'livree':for(y=86;y<104;y+=4)r(sx-2,y,3,2,b);for(y=82;y<104;y++){r(sx-6,y,1,1,b);r(sx+5,y,1,1,b)}r(sx-50,82,14,2,b);r(sx+36,82,14,2,b);break;
 }}
// ── Kopf: Kopfbedeckung, Ohrring, Halseisen, Halstuch (Kopfmaße wie face-shots.js head: Schädel oben −5, Augen 27, Mund 51, Ohren ±32) ──
function kopfteil(Z){var A=Z.aus,r=function(x,y,w,h,c){Z.r(Z.x0+x,Z.ky(y),w,h,c)},k=A.kopf,f=farben('kopf',k),a=hex(f[0],'#5c5650'),b=hex(f[1],a),c=hex(f[2],b),x,y,i;
 function kuppel(y0,y1,hw,ca,cb){for(y=y0;y<=y1;y++){var u=(y1-y)/(y1-y0+1),w=Math.round(hw*Math.sqrt(1-u*u));r(-w,y,w*2,1,ca);r(-w,y,Math.max(1,Math.round(w*.4)),1,cb)}}
 switch(k){
  case 'lappen':kuppel(-11,6,29,a,b);r(26,4,6,6,a);r(30,9,3,8,b);break;
  case 'kapuze':for(y=-13;y<64;y++){var w=y<8?Math.round(36*Math.sqrt(Math.max(0,1-((8-y)/22)*((8-y)/22)))):36-(y>40?(y-40)*.3:0),inn=y<2?0:y<10?Math.round((y-2)*3.2):27;r(-w,y,w-inn,1,a);r(inn,y,w-inn,1,b)}break;
  case 'strohhut':kuppel(-16,1,21,b,c);for(x=-44;x<44;x+=2){if(x>24&&x<32)continue;var e=Z.zz(x+500)<.3?1:0;r(x,1,2,4+e,x%4?b:a);if(e)r(x,6,1,1,c)}r(-21,-1,42,2,a);break;   // abgebissen
  case 'filzkappe':kuppel(-12,6,28,a,b);r(-29,5,58,2,mix(a,'#000000',.3));break;
  case 'wollmuetze':kuppel(-15,5,28,a,b);for(x=-28;x<28;x+=3)r(x,2,1,5,mix(a,'#000000',.25));r(-2,-19,4,5,b);break;
  case 'kopftuch':kuppel(-12,8,30,a,b);for(y=8;y<34;y++){r(-31,y,5,1,a);r(26,y,5,1,b)}r(-28,8,56,2,mix(a,'#000000',.2));break;
  case 'stirnband':r(-28,7,56,4,a);r(-28,7,56,1,b);r(-34,8,6,3,a);r(-37,11,3,8,a);r(-33,11,2,6,b);break;
  case 'reisehut':kuppel(-11,0,20,b,c);for(x=-42;x<42;x+=1)r(x,0+Math.round(Math.abs(x)*.04),1,4,Math.abs(x)>38?a:b);r(-20,-1,40,1,a);r(16,4,1,14,a);break;
  case 'lederkappe':kuppel(-9,8,28,a,b);r(-1,-9,2,17,mix(a,'#000000',.35));r(-28,8,56,1,mix(a,'#000000',.35));break;
  case 'kranz-blumen':for(x=-27;x<=27;x+=3){var yy=6+Math.round(Math.abs(x)*.08);r(x,yy,3,3,a);if(Math.abs(x)%9===0){r(x,yy-1,3,3,b);r(x+1,yy,1,1,c)}}break;
  case 'lorbeer':for(x=-28;x<=28;x+=4){var ly=5+Math.round(Math.abs(x)*.1);r(x,ly,3,2,x%8?a:b);r(x+1,ly-2,2,2,b)}r(-1,7,2,2,c);break;
  case 'stirnreif':r(-27,9,54,2,a);r(-27,9,54,1,b);r(-2,7,4,4,'#3c6b85');r(-1,8,1,1,'#ffffff');break;
  case 'krone':r(-25,3,50,6,a);r(-25,3,50,1,b);for(x=-24;x<=20;x+=11){r(x,-6,4,9,a);r(x+1,-8,2,2,b)}r(-12,5,3,3,c);r(9,5,3,3,c);r(-2,4,4,4,'#3c6b85');break;
  case 'priesterbinde':r(-28,5,56,5,a);r(-28,9,56,1,mix(a,'#000000',.2));r(-31,8,4,30,b);r(-33,12,3,26,b);break;
  case 'peruecke':for(y=-13;y<40;y++){var pw=y<6?Math.round(35*Math.sqrt(Math.max(0,1-((6-y)/20)*((6-y)/20)))):35-Math.max(0,y-30);var pi=y<4?0:y<12?Math.round((y-4)*3.2):26;
    if(pw>pi){r(-pw,y,pw-pi,1,a);r(pi,y,pw-pi,1,a)}}
   for(y=-11;y<38;y+=4)for(x=-33;x<=33;x+=5){var ox=x+(y/4%2)*2;if(y>3&&Math.abs(ox)<27||y<6&&Math.abs(ox)>35*Math.sqrt(Math.max(0,1-((6-y)/20)*((6-y)/20)))-2)continue;r(ox-1,y,3,2,b);r(ox,y,1,1,mix(b,'#ffffff',.35));r(ox-1,y+2,3,1,mix(a,'#000000',.25))}break;   // gepudert, vom Vorgänger geerbt
 }
 if(TEIL['kopf:'+k])fremd(TEIL['kopf:'+k],Z);
 // Haarpflege, die 1.0 nicht kennt: Strubbel (Büschel über der Frisur), geölt (Glanzstreifen), verfilzt (Knoten)
 var hc=hex(Z.g&&Z.g.appearance&&Z.g.appearance.hair,'#443025');
 if(k==='keine'&&A.haar==='strubbel')for(x=-22;x<=22;x+=5){var sl=3+Math.round(Z.zz(x+700)*4);r(x,-6-sl+Math.abs(x)*.12,2,sl,hc);r(x+(x<0?-1:1),-7-sl+Math.abs(x)*.12,1,2,hc)}
 if(k==='keine'&&(A.haar==='geoelt'||A.haar==='locken'&&A.stand==='edelmann'))for(i=0;i<4;i++)r(-14+i*7,-3+(i%2),4,1,mix(hc,'#ffffff',.45));
 if(A.haar==='verfilzt')for(i=0;i<6;i++)r(i%2?-31:28,30+i*7,4,3,mix(hc,'#000000',.3));
 var s=A.schmuck;
 if(s==='ohrring'){r(-33,44,1,4,'#c3a347');r(-35,48,4,3,'#c3a347');r(-34,49,2,1,'#e8cc70')}
 if(s==='halseisen'){for(x=-16;x<16;x++)r(x,70+Math.round(x*x*.006),1,6,x%5?'#3e3934':'#7f7870');r(-3,76,6,5,'#3e3934');r(-1,77,2,3,'#7f7870')}
 if(A.tracht==='halstuch'){var hf=farben('tracht','halstuch'),h0=hex(hf[0],'#5d0b07');for(y=74;y<90;y++){var hw=Math.max(1,Math.round(17-(y-74)*1.05));r(-hw,y,hw*2,1,h0)}r(-3,74,6,4,hex(hf[1],'#d8c499'))}}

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
function faust(Z,x,y){var r=Z.r,s=Z.haut,d=Z.schatten,l=Z.licht,i;for(i=y+14;i<104;i++){var ax=x+3+(i-y-14)*.25;r(ax,i,13,1,s);r(ax,i,3,1,l);r(ax+10,i,3,1,d)}
 r(x,y,19,16,s);r(x,y,19,3,l);r(x+15,y,4,16,d);for(i=0;i<4;i++)r(x+1+i*4.5,y+3,1,10,d);r(x-3,y+6,4,5,s)}
var HAND={
 weihrauchfass:function(Z,f,x,y){var r=Z.r,t=Z.t;r(x+8,y-24,1,24,f[1]);r(x+12,y-24,1,24,f[1]);r(x+4,y-34,14,10,f[0]);r(x+4,y-34,14,2,mix(f[0],'#ffffff',.3));r(x+9,y-37,4,3,f[0]);
  for(var i=0;i<3;i++)r(x+10+Math.round(Math.sin(t*2+i)*2),y-42-i*4-Math.round((t*6)%4),1,1,'#d2cbbe')},
 weintraube:function(Z,f,x,y){var r=Z.r;r(x+8,y-6,1,6,f[1]);r(x+4,y-8,8,3,f[1]);for(var i=0;i<9;i++)r(x+3+(i%3)*3+(i>5?1:0),y-18+Math.floor(i/3)*3,3,3,i%2?f[0]:mix(f[0],'#ffffff',.2))},
 wachstafel:function(Z,f,x,y){var r=Z.r;r(x-24,y-4,26,18,f[0]);r(x-22,y-2,22,14,f[1]);for(var i=0;i<4;i++)r(x-20,y+i*3,12+((i*7)%7),1,mix(f[1],'#000000',.35));r(x+16,y-14,1,14,'#a69f95')},
 mistgabel:function(Z,f,x,y){var r=Z.r;r(x+8,y-62,3,104-y+62,f[1]);r(x,y-64,20,2,f[0]);for(var i=0;i<4;i++)r(x+i*6,y-78,1,14,f[0]);r(x+19,y-78,1,6,f[0]);r(x+20,y-80,2,2,f[0])},   // eine verbogen
 fisch:function(Z,f,x,y){var r=Z.r;r(x+4,y-7,10,5,f[0]);r(x+4,y-7,10,1,f[1]);r(x+13,y-9,3,9,f[0]);r(x+5,y-6,1,1,'#0e0c0b')},
 raeucherpfeife:function(Z,f,x,y){var r=Z.r;for(var i=0;i<14;i++)r(x-i*1.6,y-2-i*.9+i*i*.04,2,2,f[0]);r(x-26,y-12,5,5,f[0]);r(x-25,y-15,1,2,f[1]);r(x-23,y-18,1,2,f[1])},
 kerbstock:function(Z,f,x,y){var r=Z.r;r(x+7,y-40,4,40,f[0]);for(var i=0;i<7;i++)r(x+7,y-36+i*5,2,1,f[1])},
 schluesselbund:function(Z,f,x,y){var r=Z.r;r(x+5,y+12,8,8,f[0]);r(x+7,y+14,4,4,Z.haut);for(var i=0;i<4;i++){r(x+3+i*4,y+20,1,8,i%2?f[0]:f[1]);r(x+3+i*4,y+26,3,2,i%2?f[0]:f[1])}}};
// Lage der Faust je Ding (zum Mund geführt oder stolz gezeigt); Pakete können HANDLAGE[id] = [dx, y] ergänzen
var HANDLAGE={weintraube:[22,60],raeucherpfeife:[20,66],fisch:[28,72]};
function vorn(Z){var A=Z.aus,r=Z.r,sx=Z.x0,s=A.schmuck,f=farben('schmuck',s),a=hex(f[0],'#c3a347'),b=hex(f[1],a),c=hex(f[2],b),x;
 function kette(lo,col,dick){for(x=-17;x<=17;x++)r(sx+x,80+Math.round((1-(x*x)/289)*lo),dick,dick>1?1:1,x%3?col:mix(col,'#ffffff',.3))}
 if(s==='schnur'){kette(8,a,1);r(sx-1,89,2,4,b)}
 if(s==='holzamulett'){kette(8,'#482a10',1);r(sx-3,88,6,7,a);r(sx-2,89,4,5,b)}
 if(s==='kette-silber'||s==='kette-gold'){kette(9,a,2);kette(11,b,1);if(s==='kette-gold'){r(sx-3,91,6,6,c);r(sx-2,92,4,4,a)}}
 if(s==='amtskette'){for(x=-22;x<=22;x+=4)r(sx+x,81+Math.round((1-(x*x)/484)*12),4,3,x%8?a:b);r(sx-5,93,10,10,a);r(sx-3,95,6,6,b);r(sx-1,97,2,2,'#8c1a10')}
 if(s==='brosche'){r(sx-30,88,7,7,a);r(sx-29,89,5,5,b);r(sx-27,91,1,1,'#ffffff')}
 if(s==='fibel'){r(sx+34,84,8,6,a);r(sx+35,85,6,4,b);r(sx+33,87,10,1,a)}
 if(s==='geldbeutel'){for(var y=80;y<104;y++)r(sx+40-(y-80)*2.6,y,3,1,'#482a10');r(sx+36,94,12,10,a);r(sx+38,94,8,2,b)}
 // Hände: rechts das Ding des Berufs, links das Zeichen des Vorarbeiters bzw. Leiters; ein Ring zeigt sich an der Hand vor der Brust
 var hand=A.hand!=='keine'&&A.hand,zu=A.zusatz!=='keiner'&&A.zusatz,ring=s==='ring',HL=HANDLAGE[hand]||[30,84];
 if(hand||ring&&!zu){var hx=hand?sx+HL[0]:sx-14,hy=hand?HL[1]:88;faust(Z,hx,hy);Z.hand={x:hx,y:hy};
  if(ring){r(hx+5,hy+8,4,2,a);r(hx+6,hy+7,2,1,b)}
  if(hand){var hf=farben('hand',hand);if(HAND[hand])HAND[hand](Z,[hex(hf[0],'#69421c'),hex(hf[1],'#a69f95')],hx,hy);else if(TEIL['hand:'+hand])fremd(TEIL['hand:'+hand],Z)}}
 if(zu){var zx=sx-50,zy=86,zf=farben('zusatz',zu);faust(Z,zx,zy);if(!Z.hand)Z.hand={x:zx,y:zy};HAND[zu](Z,[hex(zf[0],'#8c602e'),hex(zf[1],'#482a10')],zx,zy);if(ring&&hand){r(zx+5,zy+8,4,2,a)}}}

// Paketzeichner sicher rufen
function fremd(fn,Z,x){try{fn(Z,x)}catch(e){Z.fehler=(Z.fehler||0)+1}}

// ── Anschluss an die Nahaufnahme ──
// opt(g, w) → Zusätze für M.faceShot.paint: {g (mit Frisur), under, onHead, sink, tilt, nach(k) malt Hintergrund und Vordergrund ins fertige Bild 320 × 208}
// hemd = bisheriges Hemd aus nahaufnahme.js (für Spuren auf der Kleidung wird darüber gezeichnet)
var HG=new Map();
function aktiv(w){return !AUS&&!(w&&w.pb1===0)&&!!katalog()}
function nahOpt(g,w,M){if(!aktiv(w))return null;pakete();var A=ausstattung(g);if(!A)return null;var ap=g.appearance||{},t=+w.t||0,yaw=+w.yaw||0,
 haut=hex(ap.skin,'#c19169'),schatten=hex(ap.shade,'#875e43'),licht=mix(haut,'#fff2dc',.22),hl=HALTUNG[A.haltung]||HALTUNG.normal,B=BERUF[A.beruf];
 function Zv(q,T,ebene,x0){var Z={ebene:ebene,q:q,r:T.r,x0:x0,fx:x0+Math.round(yaw*5),t:t,yaw:yaw,aus:A,haut:haut,schatten:schatten,licht:licht,f:farben,zz:function(n){return zz(A.h,1000+n)},
   ky:function(y){return 10+y},g:g,M:M};return Z}
 var rumpfZ=null;
 return {aus:A,g:frisur(g,A),sink:hl[0],tilt:hl[1],
  under:function(q,T,tt,yw){var Z=Zv(q,T,'rumpf',80+Math.round(yw*3));kleid(Z);tracht(Z);if(TEIL['tracht:'+A.tracht])fremd(TEIL['tracht:'+A.tracht],Z);spuren(Z,'kleid');if(B)fremd(B,Z);rumpfZ=Z},
  onHead:function(q,T,tt,yw){var Z=Zv(q,T,'kopf',80+Math.round(yw*4));kopfteil(Z);spuren(Z,'gesicht');spuren(Z,'haar');if(B)fremd(B,Z)},
  nach:function(k,W,H){var cv=HG.get(A.id);if(!cv){cv=hintergrund(A,new root.OffscreenCanvas(160,104));if(HG.size>=MERKMAX)HG.delete(HG.keys().next().value);HG.set(A.id,cv)}
   k.save();k.setTransform(1,0,0,1,0,0);k.imageSmoothingEnabled=false;k.globalCompositeOperation='destination-over';k.drawImage(cv,0,0,W,H);k.restore();
   k.save();k.setTransform(W/160,0,0,H/104,0,0);var T={r:function(x,y,w,h,c){k.fillStyle=c;k.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}},
    Z=Zv(k,T,'vorn',80+Math.round(yaw*3));vorn(Z);spuren(Z,'haende');if(B)fremd(B,Z);k.restore()}}}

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
 _zeichner:{hintergrund:hintergrund,kleid:kleid,tracht:tracht,kopfteil:kopfteil,spuren:spuren,vorn:vorn},
 angemeldet:function(){return{berufe:Object.keys(BERUF),teile:Object.keys(TEIL)}}};
root.PORTRAIT=A;root.AT3PORTRAIT=A;
if(typeof module!=='undefined'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:this);
