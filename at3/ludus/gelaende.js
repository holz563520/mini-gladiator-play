// WAS DIE DATEI TUT: Mauer, Bäume, Büsche, Felsen, Bänke und Anschlagtafel des Spielfelds in der Qualität der neuen Häuser (GEBAEUDE_FAHRPLAN.md, Schritt GL2): self.L4GEL.
// · Ersetzt die Bilder sf1-mauer-*, sf1-olive, sf1-zypresse-*, sf1-bank-*, sf1-tafel aus boden.js unter derselben Kennung und mit derselben Fußlinie (L4.bild ersetzt vor dem ersten Vorzeichnen, das alte Bild
//   wird nie gemalt). Gehkarte, Sperrflächen, Wegnetz, L4BODEN und das Tor (GB12) bleiben unberührt. leben.js: Krähen und Zypressen wie bisher; die acht Büschel des Olivenbaums entfallen, die ganze Krone bewegt sich hier.
// · Flaches und alles außerhalb der Mauer (Bäume, Büsche, Felsen, Innenseite der Seitenmauern, Strebepfeiler, Stützbalken) wird in den Boden gebacken: Einträge in L4BODEN.dekoListe bekommen ein eigenes male(g, q),
//   boden.js ruft es statt des alten Bilds (eine Zeile). Kostet je Bild nichts.
// · Mauer: „Sie soll niemanden aussperren.“ Jeder Stein kommt aus Ort und Streuzahl, kein Stück wiederholt sich. Seitenmauern: Wehrgang mit Brüstung, zehn ungleich hohe Abschnitte mit Stirnflächen, innen sichtbare
//   Böschung (14 Punkte, liegt ganz in der alten Sperrfläche und unter allen Häusern). Die Ruine vor dem Sklavenmarkt behält ihre Höhen (L4BODEN.suedHoehe).
// · Olivenbaum: der ungeschlagene Meister des Hofs. Jeder Lanista hat jemanden mit einer Axt geschickt, der Baum hat die Äxte behalten.
// · Bewegt: Krone (groß, auch in der Übersicht) aus einzelnen Zweigen mit eigenem Takt, fallende Blätter, Sandale, Efeu, Zettel, Strohwache, ein Busch, in dem jemand sitzt. Nachts öffnet der Baum die Augen, hinter einem
//   zugemauerten Loch schiebt jemand einen Stein heraus, Pilze leuchten, die Laterne der Strohwache brennt.
// · Verwalter: höchstens 14 bewegte Teile, unter Zoom 0,7 nur die Krone; außer Sicht steht alles still. Texte sprache/gelaende-en.json. Nichts im Spielstand, kein Spielzufall.
// Notausschalter ?gl2=0 (dann bleiben alle alten Bilder). Braucht markt.js (Zeichenhilfen), boden.js und gebaeude.js.
(function(root){
'use strict';
var L4=root.L4,B=root.L4BODEN,G=root.L4GEB,Z=G&&G.werk,Q=root.location&&root.location.search||'';
if(!L4||!B||!Z||!B.dekoListe||/[?&]gl2=0(?![0-9])/.test(Q))return;
var D=root.document,SKRIPT=D&&D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var R=Z.R,al=Z.al,oval=Z.oval,linie=Z.linie,klein=Z.klein,kleinB=Z.kleinB,brett=Z.brett,pfosten=Z.pfosten,shade=Z.shade,hs=Z.hs,noise=Z.noise,O='#1f1710',TAU=Math.PI*2;
var MA=L4.mauer,DI=MA.d,HN=B.hoehen.nord,HS=B.hoehen.sued,ZH=12,XI=MA.x0+DI,XR=MA.x1-DI,YI=MA.y0+DI,YS=MA.y1-DI;
var STAHL=['#97a4a8','#5d6a70','#dfe9ea','#3c464b'],BEIN=['#f3e8c6','#cdb884','#fffbe6'],GOLD=['#d9ab3c','#8e6a22','#fbe39a'];
var jetzt=root.performance&&root.performance.now?function(){return root.performance.now()}:function(){return Date.now()};
var TX=null,NAMEN={};
function T(k){NAMEN[k]=1;return TX&&TX[k]!=null?String(TX[k]):''}

// ══════ Vorzeichnen in Häppchen (höchstens 3 ms am Stück, Sichtbares zuerst) ══════
var jobs=[],uhr=0,E={bauMs:0,bauMax:0,haeppchen:0,bytes:0,bewegt:0},BILDER=[];
function blatt(w,h){w=Math.max(1,Math.ceil(w));h=Math.max(1,Math.ceil(h));E.bytes+=w*h*4;return L4._leinwand(w,h)}
function auftrag(f,r){jobs.push({f:f,r:r||null});planen()}
function sichtbar(r,k){if(!r||!k.cw)return !r;var w=k.cw/k.z/2,h=k.ch/k.z/2;return r.x<k.x+w&&r.x+r.w>k.x-w&&r.y<k.y+h&&r.y+r.h>k.y-h}
var OFFEN=null,letztes=0;   // GB14: angefangener Auftrag geht zuerst weiter (L4.arbeit, kern.js)
function arbeite(bis){if(!jobs.length||!TX)return false;var k=L4.kamera(),i=0;for(var n=0;n<jobs.length;n++)if(jobs[n].r&&sichtbar(jobs[n].r,k)){i=n;break}
 if(OFFEN&&(i=jobs.indexOf(OFFEN))<0)i=0;var j=jobs[i],t0=jetzt(),ganz=true;try{ganz=(j.a||(j.a=L4.arbeit(j.f))).weiter(bis||1/0)}catch(x){if(root.console)root.console.error('L4GEB: gelaende',x)}var ms=jetzt()-t0;OFFEN=ganz?null:j;if(ganz)jobs.splice(jobs.indexOf(j),1);letztes=ms;E.bauMs+=ms;E.bauMax=Math.max(E.bauMax,ms);E.haeppchen++;return true}
var noch0=L4._eileNoch;L4._eileNoch=function(){var k=L4.kamera();return !!(noch0&&noch0())||jobs.some(function(j){return j.r&&sichtbar(j.r,k)})};
function lauf(){uhr=0;var t0=jetzt(),n=0,arb=L4.eile&&L4.eile()?12:3;while((!n++||jetzt()-t0+letztes<arb)&&arbeite(t0+arb*.8));if(jobs.length)planen()}
function planen(){if(!uhr&&TX&&jobs.length)uhr=root.setTimeout(lauf,0)}
var offen0=L4._offen,alles0=L4._allesVorzeichnen;
L4._offen=function(){return(offen0?offen0():0)+jobs.length};
L4._allesVorzeichnen=function(){while(arbeite());if(alles0)alles0();while(arbeite());verwalte()};
var bereitP=new Promise(function(ok){if(!root.fetch){TX={};return ok()}
 root.fetch(BASIS+'../sprache/gelaende-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error('sprache '+r.status);return r.json()}).catch(function(x){if(root.console)root.console.error('L4GEB: gelaende',x);return{}}).then(function(j){TX=j;planen();ok()})});
var bereit0=G.bereit;G.bereit=function(){return Promise.all([bereit0(),bereitP])};
// Bild anmelden: L = Liste von Malschritten in Weltpunkten, jeder ein Häppchen
function bild(b,L){b.ebene=b.ebene||'sortiert';if(b.ebene!=='boden')b.zuschnitt=true;   /* GB13: nur der deckende Ausschnitt wird gezeichnet */
 b.x=Math.round(b.x);b.y=Math.round(b.y);b.w=Math.round(b.w);b.h=Math.round(b.h);delete b.male;delete b.img;L4.bild(b);BILDER.push(b);var c=null;
 L.forEach(function(f,i){auftrag(function*(){if(!c)c=L4._leinwand(b.w,b.h);var g=c.getContext('2d');g.save();g.imageSmoothingEnabled=false;g.translate(-b.x,-b.y);try{var r=f(g);if(r&&r.next)yield* r}finally{g.restore()}},b)});if(L.length)auftrag(function(){b.img=c||L4._leinwand(b.w,b.h);L4.neuZeichnen()},b);return b}

// ══════ Malhilfen ══════
function gross(g,s,x,y,f,c){g.save();g.translate(Math.round(x),Math.round(y));g.scale(f,f);klein(g,s,0,0,c,'left');g.restore()}
function nagel(g,x,y){R(g,x,y,2,2,O);R(g,x,y,1,1,STAHL[0])}
// Schild mit Zeilen, Farbe je Zeile; gibt die Breite zurück
function tafel(g,cx,y,L,F,c,s,b){var w=0;L.forEach(function(z){w=Math.max(w,kleinB(z))});w=b||w+8;brett(g,Math.round(cx-w/2),y,w,L.length*7+3,c,s);L.forEach(function(z,i){klein(g,z,cx+1,y+2+i*7,F[i%F.length])});return w}
function papier(g,cx,y,L,F){var w=0;L.forEach(function(z){w=Math.max(w,kleinB(z))});w+=6;var x=Math.round(cx-w/2),h=L.length*7+3;R(g,x-1,y-1,w+2,h+2,O);R(g,x,y,w,h,'#efe2bc');R(g,x,y,w,1,'#fffbe6');R(g,x+w-3,y+h-3,3,3,'#c4b184');L.forEach(function(z,i){klein(g,z,cx+1,y+2+i*7,F[i%F.length])});R(g,x+w/2-1,y-1,2,2,'#b8322a');return w}
// Eingeritzt: erst eine glatt gescheuerte Stelle, dann dunkle Schrift
function ritz(g,s,x,y,c){var w=kleinB(s),i,k;x=Math.round(x);y=Math.round(y);for(i=-3;i<w+3;i++){k=hs(i*2.7+x);R(g,x+i,y-2-(k>.5?1:0),1,9+(k>.3?1:0)+(k>.7?1:0),k>.8?'#d3c6a0':'#ddd1ad')}for(i=0;i<w/5;i++)R(g,x+hs(i+x)*w,y-1+hs(i*3)*7,2,1,'#c4b68e');klein(g,s,x,y,c||'#3e3324','left')}
// Malt f auf eine eigene kleine Leinwand und legt einen dunklen Rand darum (für Unregelmäßiges)
function umrissen(g,x,y,w,h,f,c){x=Math.floor(x);y=Math.floor(y);var a=L4._leinwand(w+2,h+2),q=a.getContext('2d'),b=L4._leinwand(w+2,h+2),p=b.getContext('2d');q.imageSmoothingEnabled=false;q.translate(1-x,1-y);f(q);p.drawImage(a,0,0);p.globalCompositeOperation='source-in';p.fillStyle=c||O;p.fillRect(0,0,w+2,h+2);
 [[-1,0],[1,0],[0,-1],[0,1]].forEach(function(o){g.drawImage(b,x-1+o[0],y-1+o[1])});g.drawImage(a,x-1,y-1)}
// Form aus Flecken, gefüllt mit einem anderen Muster (zugemauerte Löcher)
function gefuellt(g,x,y,w,h,form,fuell){umrissen(g,x,y,w,h,function(q){form(q);q.globalCompositeOperation='source-atop';fuell(q)},'#2a2018')}

// ══════ Mauerwerk ══════
var PAL=[['#cdbf99','#bcad86','#dbcea9','#c4b48c'],['#a9a593','#98947f','#bbb6a2','#a29d8a'],['#c6a676','#b3925f','#d2b688','#bd9c6c'],['#b0664a','#9a543c','#c07a58','#a65c42']],FUGE='#5a4f3c',MOOS=['#3f5a28','#587a34','#7f9c48'];
var REIHEN={};
function reihen(y0,y1,s){var k=[y0,y1,s].join(),A=REIHEN[k];if(A)return A;A=REIHEN[k]=[];for(var y=y0,i=0;y<y1;i++){var h=6+(hs(s+i*4.7)*5|0);if(y1-y-h<4)h=y1-y;A.push([y,h]);y+=h}return A}
function stein(g,x,y,w,h,c,k){R(g,x,y,w,h,c);R(g,x,y,w,1,shade(c,1.2));R(g,x,y,1,h,shade(c,1.1));R(g,x,y+h-1,w,1,shade(c,.76));R(g,x+w-1,y+1,1,h-1,shade(c,.84));
 if(k>.55)R(g,x+(k>.8?w-1:0),y+(k>.7?h-1:0),1,1,FUGE);if(k<.2){R(g,x+w-2,y,2,1,FUGE);R(g,x+w-1,y+1,1,1,FUGE)}if(k>.3&&k<.42)R(g,x+2+k*7,y+2,Math.min(3,w-4),1,shade(c,.8));if(k>.9)R(g,x+2,y+h-3,2,1,shade(c,1.16));
 if(k>.965&&w>9){var m=x+w*.4;R(g,m,y,1,h*.5,'#4a3e2e');R(g,m+1,y+h*.4,1,h*.6,'#4a3e2e')}}
// Wand von X0 aus; gemalt wird nur xa bis xe (Häppchen), die Steine hängen nur am Ort
function wand(g,X0,xa,xe,y0,y1,s,f,art){g.save();g.beginPath();g.rect(xa,y0,xe-xa,y1-y0);g.clip();R(g,xa,y0,xe-xa,y1-y0,shade(FUGE,f));
 reihen(y0,y1,s).forEach(function(r,ri){for(var x=X0-Math.floor(hs(s+ri*2.3)*16),i=0;x<xe;i++){var k=hs(s+ri*31.7+i*5.3),w=8+(hs(s+ri*17.1+i*3.1)*13|0)+(k<.1?9:0);if(x+w>xa){var n=noise(x*.013+s,r[0]*.03+s*.7),t=noise(x*.03+7,r[0]*.05+s),P=art!=null?PAL[art]:n>.68?PAL[1]:n<.3?PAL[2]:PAL[0],kk=hs(k*917+ri),m=f*(.84+.24*t)*(.93+.14*hs(k*77));
   if(kk<.014&&art==null){R(g,x,r[0],w-1,r[1]-1,'#241c15');R(g,x+1,r[0]+r[1]-3,w-3,1,'#3d3226');if(kk<.007){R(g,x+w/2,r[0]+r[1]-5,1,4,MOOS[1]);R(g,x+w/2+2,r[0]+r[1]-4,1,3,MOOS[2]);R(g,x+w/2-2,r[0]+r[1]-3,1,2,MOOS[0])}}
   else stein(g,x,r[0],w-1,r[1]-1,shade(kk>.985&&art==null?PAL[3][i&3]:P[(kk*3.99)|0],m),kk)}x+=w}});g.restore()}
function moos(g,x0,x1,y,s,tief,dicht){for(var x=x0;x<x1;x++){var n=noise(x*.07+s,s*1.3),k=hs(x*1.7+s);if(n<(dicht==null?.52:dicht))continue;var h=1+(n-.4)*(tief||6)*k|0;R(g,x,y,1,h+1,MOOS[k>.75?2:k>.35?1:0]);if(k>.8)R(g,x,y-1,1,1,MOOS[2])}}
function riss(g,x,y,l,s,q){for(var i=0;i<l;i++){var k=hs(s+i*2.3);if(k<.22)x--;else if(k>.78)x++;var b=i<l*.4&&(q||1)>1?2:1;R(g,x,y+i,b,1,'#33291c');if(k>.5)R(g,x+b,y+i,1,1,'rgba(240,228,190,.4)');if(k>.93&&l-i>8)riss(g,x+1,y+i,(l-i)*.5|0,s+i*7,1)}}
function halme(g,x,y,s,n){for(var i=0;i<n;i++){var k=hs(s+i*3.3),h=2+(k*6|0),d=hs(s+i)>.5?1:-1;R(g,x+i*2-n,y-h,1,h,MOOS[(k*2.99)|0]);R(g,x+i*2-n+d,y-h-1,1,2,MOOS[2])}}
// Zinne: Deckfläche, Stirn, angeschlagene Ecken; jede in Breite, Höhe und Schaden anders
function zinne(g,x,y,w,h,s,tief){var k=hs(s),f=.95+.12*hs(s*3.1),c=PAL[k>.7?1:k<.2?2:0][(hs(s*7)*3.99)|0],t=tief||4;R(g,x-1,y-1,w+2,h+t+2,O);R(g,x,y,w,t,shade(c,1.16*f));R(g,x,y,w,1,shade(c,1.3*f));R(g,x,y+t,w,h,shade(c,.86*f));R(g,x,y+t,w,1,shade(c,1.02*f));R(g,x+w-1,y+t,1,h,shade(c,.68*f));
 if(h>5){R(g,x,y+t+(h>>1),w,1,shade(FUGE,1));R(g,x+(w*(.3+.4*hs(s*5))|0),y+t+(k>.5?0:h>>1),1,h>>1,shade(FUGE,1))}
 if(k>.35){var a=k>.65?x+w-3:x;g.clearRect(a-(a===x?1:0),y-1,4,2+(k*3|0));R(g,a,y+1+(k*3|0),3,1,O)}if(hs(s*11)>.6){R(g,x+1,y,w>>1,1,MOOS[1]);R(g,x+2,y+1,2,1,MOOS[2])}}
// Wehrgang von oben: große ungleiche Platten
function gang(g,X0,xa,xe,y0,y1,s){g.save();g.beginPath();g.rect(xa,y0,xe-xa,y1-y0);g.clip();R(g,xa,y0,xe-xa,y1-y0,'#6c604a');for(var y=y0,ri=0;y<y1;ri++){var h=6+(hs(s+ri*9)*4|0);if(y1-y-h<3)h=y1-y;for(var x=X0-(hs(s+ri)*12|0),i=0;x<xe;i++){var k=hs(s+ri*13.3+i*4.1),w=11+(k*17|0);if(x+w>xa){var c=shade(k>.8?'#c2bba4':'#d6caa6',(.9+.16*hs(k*99))*(.92+.14*noise(x*.02,s)));R(g,x,y,w-1,h-1,c);R(g,x,y,w-1,1,shade(c,1.12));R(g,x+w-2,y+1,1,h-2,shade(c,.86));if(k<.12)R(g,x+3,y+3,4,1,shade(c,.75));if(k>.95)R(g,x+w-5,y+1,3,2,MOOS[1])}x+=w}y+=h}g.restore()}

root.L4GEL={hilfe:{T:T}};
// ══════ Efeu, Flicken, Löcher ══════
var LAUB_E=['#24401f','#3a5f2a','#548236','#7fa84a'];
function blattE(g,x,y,k){R(g,x-1,y-1,5,4,LAUB_E[0]);R(g,x,y,3,2,LAUB_E[k>.6?2:1]);R(g,x,y,2,1,LAUB_E[k>.3?3:2]);R(g,x+1,y+2,1,1,LAUB_E[1])}
// Ranke mit einzelnen Blättern; ph null = steht still
function ranke(g,x,y,l,s,ph){var i,k,px=x;for(i=0;i<l;i++){var w=ph==null?0:Math.sin(ph+i*.055)*i/l*3.2,nx=x+Math.sin(i*.13+s)*2.5+w;linie(g,px,y+i-1,nx,y+i,'#3a2e1c',1);px=nx}
 for(i=0;i<l;i+=2){k=hs(s+i*1.9);var b=(1-i/l*.55)*(5+5*hs(s*3+i)),w2=ph==null?0:Math.sin(ph+i*.055)*i/l*3.2;blattE(g,x+Math.sin(i*.13+s)*2.5+w2+(k-.5)*b*1.6-1,y+i,hs(s+i*7));if(k>.4)blattE(g,x+Math.sin(i*.13+s)*2.5+w2+(hs(s+i*5)-.5)*b*1.8-1,y+i+1,hs(s+i*3))}}
function dick(g,x0,y0,x1,y1,d,c){linie(g,x0-d/2,y0-d/2,x1-d/2,y1-d/2,c,d)}
// Umrisse derer, die gegangen sind (rund 0,9 Figuren hoch)
var FORM={
 lauf:function(q,x,f){var c='#000';oval(q,x+7,f-42,5,5,c);dick(q,x+5,f-35,x-1,f-19,10,c);dick(q,x+4,f-34,x+15,f-29,5,c);dick(q,x+15,f-29,x+17,f-36,4,c);dick(q,x+1,f-34,x-10,f-29,5,c);dick(q,x-10,f-29,x-13,f-22,4,c);dick(q,x,f-18,x+11,f-14,6,c);dick(q,x+11,f-14,x+10,f-3,5,c);dick(q,x-2,f-18,x-7,f-8,6,c);dick(q,x-7,f-8,x-17,f-6,5,c)},
 hoch:function(q,x,f){var c='#000';oval(q,x,f-40,5,5,c);dick(q,x,f-34,x,f-18,11,c);dick(q,x-4,f-33,x-12,f-43,5,c);dick(q,x-12,f-43,x-10,f-50,4,c);dick(q,x+4,f-33,x+12,f-42,5,c);dick(q,x+12,f-42,x+13,f-50,4,c);dick(q,x-3,f-18,x-6,f-2,6,c);dick(q,x+3,f-18,x+7,f-2,6,c)},
 leiter:function(q,x,f){var c='#000';oval(q,x+2,f-41,5,5,c);dick(q,x,f-35,x-1,f-18,12,c);dick(q,x+4,f-32,x+10,f-24,5,c);dick(q,x-1,f-18,x-9,f-2,6,c);dick(q,x+1,f-18,x+9,f-3,6,c);R(q,x-26,f-34,56,3,c);R(q,x-26,f-26,56,3,c);for(var i=0;i<7;i++)R(q,x-22+i*8,f-34,2,9,c)}};
function menschenloch(g,art,x,f,s){var b=art==='leiter'?60:46;al(g,.35,function(){umrissen(g,x-b/2,f-54,b,56,function(q){FORM[art](q,x,f)},'#2a2018')});gefuellt(g,x-b/2,f-54,b,54,function(q){FORM[art](q,x,f)},function(q){wand(q,x-b/2,x-b/2-1,x+b/2+1,f-54,f,s,.98,3)});
 for(var i=0;i<9;i++)R(g,x-b/2+hs(s+i)*b,f-1-hs(s+i*3)*2,2+hs(i)*3,2,shade(PAL[3][i&3],.8))}
function stich(g,x,y,s){linie(g,x-5,y-1,x+5,y+1,'#3a2c18',2);linie(g,x-5,y-1,x+5,y,'#e2c98c',1)}
function rundschild(g,x,y,r,c,c2,s){oval(g,x,y,r+1,r+1,O);oval(g,x,y,r,r,shade(c,.8));oval(g,x-1,y-1,r-1,r-1,c);for(var i=0;i<6;i++){var a=i/6*TAU+s;linie(g,x+Math.cos(a)*4,y+Math.sin(a)*4,x+Math.cos(a)*(r-2),y+Math.sin(a)*(r-2),c2,2)}oval(g,x,y,4,4,O);oval(g,x,y,3,3,STAHL[0]);R(g,x-2,y-2,2,1,STAHL[2]);for(i=0;i<8;i++){a=i/8*TAU+.3;R(g,x+Math.cos(a)*(r-1),y+Math.sin(a)*(r-1),1,1,STAHL[2])}linie(g,x+r*.3,y-r*.7,x+r*.6,y-r*.1,'#1a120c',1)}
function langschild(g,x,y,w,h,c,s){R(g,x-1,y-1,w+2,h+2,O);R(g,x,y,w,h,c);R(g,x,y,2,h,shade(c,1.3));R(g,x+w-3,y,3,h,shade(c,.72));R(g,x+2,y+2,w-4,1,GOLD[0]);R(g,x+2,y+h-3,w-4,1,GOLD[1]);oval(g,x+w/2,y+h/2,3,4,O);oval(g,x+w/2,y+h/2,2,3,GOLD[0]);linie(g,x+3,y+4,x+w-5,y+h*.35,GOLD[0],1);linie(g,x+3,y+h-5,x+w-5,y+h*.65,GOLD[0],1);R(g,x+w-6,y+3,3,5,'#1a120c');nagel(g,x,y+h*.3);nagel(g,x+w-2,y+h*.7)}
function grabstein(g,x,y,w,h,L,s){umrissen(g,x,y,w,h,function(q){for(var i=0;i<h;i++){var e=i<7?Math.round(7-Math.sqrt(49-(7-i)*(7-i))):0,c=shade('#8e96a0',.92+.16*hs(s+i));R(q,x+e,y+i,w-2*e,1,c);R(q,x+e,y+i,2,1,'#b8c0c8');R(q,x+w-e-2,y+i,2,1,'#666e78')}});L.forEach(function(z,i){klein(g,z,x+w/2+1,y+8+i*7,'#c8d0d6');klein(g,z,x+w/2,y+7+i*7,'#2c3238')});riss(g,x+w-7,y+h-12,12,s,1);moos(g,x+1,x+w-1,y+h-3,s,4,.4)}
// Tür als Flicken: einen Spalt offen, dahinter Ziegel
function flicktuer(g,x,y,w,h,c,s){R(g,x-4,y-4,w+8,h+5,O);R(g,x-3,y-3,w+6,h+3,'#7d5834');R(g,x-3,y-3,w+6,1,'#b98a54');R(g,x,y,w,h,O);wand(g,x+w-8,x+w-8,x+w,y,y+h,s,.8,3);for(var i=0;i<w-9;i+=6){var k=shade(c,.86+.25*hs(s+i));R(g,x+i,y,5,h,k);R(g,x+i,y,1,h,shade(k,1.25));R(g,x+i+2,y+4+hs(i+s)*(h-14),1,8,shade(k,.75))}R(g,x+w-10,y,2,h,O);[.16,.76].forEach(function(p){R(g,x-1,y+h*p,w-8,4,O);R(g,x-1,y+h*p+1,w-9,2,STAHL[1])});oval(g,x+w-14,y+h*.52,2,2,O);R(g,x+w-15,y+h*.52-1,2,2,GOLD[0])}
function leiterBild(g,x,y0,y1,b,frei){var y;[0,b-3].forEach(function(o,i){pfosten(g,x+o,y0+i*3,y1,3,x+i,i?-2:2)});for(y=y1-8;y>y0+4;y-=8){if(y<frei){R(g,x+3,y,3,3,O);R(g,x+3,y,2,2,'#d8b078');R(g,x+b-5,y+1,3,3,O);R(g,x+b-4,y+1,2,2,'#d8b078')}else{var k=hs(y);R(g,x-1,y-1,b+2,5,O);R(g,x,y,b,3,k>.5?'#a87a48':'#8c6740');R(g,x,y,b,1,'#d0a06a')}}}
function balken(g,x0,y0,x1,y1,d,s){linie(g,x0-d/2-1,y0-1,x1-d/2-1,y1-1,O,d+2);var n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))|0;for(var i=0;i<=n;i++){var x=x0+(x1-x0)*i/n-d/2,y=y0+(y1-y0)*i/n,k=hs(s+(i>>2));R(g,x,y,d,1,shade('#8c6740',.85+.25*k));R(g,x,y,1,1,'#c09258');R(g,x+d-1,y,1,1,'#5d4028')}}
function keil(g,x,y){R(g,x-7,y-3,15,5,O);R(g,x-6,y-2,13,3,'#6d4c32');R(g,x-6,y-2,13,1,'#a07a4c')}
// Strichliste der Gefangenen: anfangs ordentlich, dann nicht mehr
function striche(g,x0,x1,y0,n,s){var x=x0,y=y0;for(var i=0;i<n;i++){var wild=Math.max(0,i/n-.45)*9;for(var j=0;j<4;j++){var a=(hs(s+i*7+j)-.5)*wild,h=9+hs(s+i+j*3)*3;linie(g,x+j*3+1,y+1,x+j*3+a+1,y+h+1,'#efe6c8',1);linie(g,x+j*3,y,x+j*3+a,y+h,'#3e3324',1)}if(hs(s+i*13)>.08+wild*.03)linie(g,x-2,y+8+hs(i)*2,x+11,y+2,'#3e3324',1);x+=17+hs(s+i)*4;if(x>x1){x=x0+hs(i)*8;y+=16+(hs(i*3)*2|0)}}return[x,y]}

// ══════ Nordmauer ══════
var NT=MA.y0-HN-ZH,NK=NT+ZH,NW=NK+DI,NF=YI;      // Bildoberkante, Kronenkante hinten, Wandkante oben, Fuß
(function(){var x0=MA.x0,x1=MA.x1,L=[],x,i;
 function chunk(a,b){L.push(function(g){wand(g,x0,a,b,NW,NF,17,1)});L.push(function(g){gang(g,x0,a,b,NK,NW,41)})}
 for(x=x0;x<x1;x+=32)chunk(x,Math.min(x1,x+32));      // GB14: halb so breite Häppchen, dieselben Steine
 // Zinnen: Breite, Höhe, Abstand frei; manche fehlen, manche sind längst etwas anderes
 var ZI=[];for(x=x0+3,i=0;x<x1-9;i++){var k=hs(i*3.7+2),w=9+(hs(i*5.1)*8|0);if(k>.1)ZI.push([x,w,5+(hs(i*2.9)*4|0),i,k]);x+=w+6+(hs(i*7.7)*7|0)}
 L.push(function(g){ZI.slice(0,ZI.length>>1).forEach(zi(g))},function(g){ZI.slice(ZI.length>>1).forEach(zi(g))});
 function zi(g){return function(z){var u=NK+5-z[2]-4;if(z[4]>.955){helmstapel(g,z[0]+6,NK+6)}else if(z[4]>.93){R(g,z[0]-1,NK-7,z[1]+2,14,O);R(g,z[0],NK-6,z[1],12,'#d9c79a');R(g,z[0],NK-6,z[1],1,'#fff0c8');R(g,z[0]+3,NK-1,z[1]-5,1,'#a89468');linie(g,z[0]+z[1],NK+5,z[0]+z[1]+5,NK+9,O,2)}else zinne(g,z[0],Math.max(NT+1,u),z[1],z[2],z[3],4)}}
 function helmstapel(g,x,y){for(var j=0;j<2;j++){var c=j?GOLD:STAHL;oval(g,x,y-3-j*5,5,4,O);oval(g,x,y-3-j*5,4,3,c[0]);R(g,x-3,y-5-j*5,2,1,c[2]);R(g,x-5,y-1-j*5,11,2,O);R(g,x-4,y-1-j*5,9,1,c[1])}}
 // Kante des Gangs, Verfärbung, Moos, Risse
 L.push(function*(g){R(g,x0,NW-2,x1-x0,1,'#efe5c6');R(g,x0,NW-1,x1-x0,1,O);for(var x=x0;x<x1;x++){if(!(x&63))yield;var n=noise(x*.05,3);R(g,x,NW,1,2+n*4,'rgba(30,22,12,.35)');if(hs(x*1.9)>.985){R(g,x,NW-2,3+hs(x)*4,2,O);R(g,x+1,NW+1,2,3,'#241c15')}}yield;moos(g,x0,x1,NW-2,5,8,.6);yield;moos(g,x0,x1,NK+3,9,5,.62)},
  function*(g){for(var i=0;i<34;i++){if(!(i&7))yield;var x=x0+hs(i*3.9)*(x1-x0),l=20+hs(i*2.1)*60,b=3+hs(i)*7;al(g,.1,function(){for(var j=0;j<b;j++)R(g,x+j,NW+2,1,l*(.6+.4*hs(i+j)),'#2a2014')})}},
  function*(g){for(var i=0;i<17;i++){if(!(i&3))yield;var x=x0+20+i*88+hs(i*4.4)*50;riss(g,x,NW+2+hs(i*2.2)*20,18+hs(i*7)*46,i*11,i%3?1:2)}},
  function*(g){for(var x=x0;x<x1;x+=1){if(!(x&63))yield;var n=noise(x*.035,8);if(n>.45)R(g,x,NF-(n-.35)*22*hs(x*2.1),1,30,MOOS[hs(x)*2.99|0])}R(g,x0,NF-2,x1-x0,2,'#3a3224');for(var i=0;i<60;i++)halme(g,x0+hs(i*3.1)*(x1-x0),NF,i,2+(hs(i)*4|0))});
 // Ecken: Fuß der Seitenmauern
 L.push(function(g){for(var c=0;c<14;c++){var h=Math.round((1-c/14)*HN*.96);R(g,XI+c,NF-h,1,h,shade('#7c7056',.72+c*.012));R(g,XR-1-c,NF-h,1,h,shade('#b3a681',.98-c*.01));if(c%4===3){R(g,XI+c,NF-h,1,h,'#4a4030');R(g,XR-1-c,NF-h,1,h,'#6a5e46')}}for(c=0;c<8;c++){R(g,XI,NF-c*12-4,Math.min(14,2+c*0+ (1-(c*12+4)/HN)*14),1,'#4a4030');R(g,XR-(1-(c*12+4)/HN)*14,NF-c*12-6,(1-(c*12+4)/HN)*14,1,'#6a5e46')}});
 // Ausgänge a. D.
 L.push(function(g){menschenloch(g,'lauf',103,142,3)},function(g){menschenloch(g,'hoch',142,143,8)},function(g){menschenloch(g,'leiter',184,142,14)},
  function(g){tafel(g,140,52,[T('loecher')],['#f3e2b8'],'#7a2a1c',3);R(g,113,48,2,5,O);R(g,166,48,2,5,O);nagel(g,113,47);nagel(g,166,47);ritz(g,T('loch1'),82,80);ritz(g,T('loch2'),131,79);ritz(g,T('loch3'),165,90)});
 // Über der Halle: was die Verwaltung schreibt und was darunter gekratzt steht
 L.push(function(g){var s=T('aussperren'),b=kleinB(s)*2,x=214;gross(g,s,x+1,53,2,'#e9dcb6');gross(g,s,x,52,2,'#5e1f16');for(var i=0;i<9;i++)R(g,x+hs(i*7)*b,61,1,2+hs(i)*7,'#5e1f16');ritz(g,T('bemerkt'),x+b-30,70)});
 // Leiter ohne die zwei obersten Sprossen
 L.push(function(g){al(g,.3,function(){R(g,502,56,19,87,'#1d160c')});leiterBild(g,498,44,143,20,62);ritz(g,T('fast'),520,NW+5)},
  function(g){var y=136;R(g,520,y,9,7,O);R(g,521,y+1,7,5,'#8a5a34');R(g,521,y+1,7,1,'#c08a52');R(g,519,y+4,3,3,O)});      // ein Stiefel ohne Mann
 L.push(function(g){var L1=T('schutz1'),L2=T('schutz2'),L3=T('schutz3'),w=kleinB(L1)+14;brett(g,554,50,82,26,'#27506a',9);klein(g,L1,595,53,'#f3e2b8');var a=kleinB(L2),b=kleinB(L3),x=595-(a+b+5)/2;klein(g,L2,x,60,'#9ab4c0','left');R(g,x-1,62,a+2,1,'#e0503a');klein(g,L3,x+a+5,60,'#ffd870','left');klein(g,T('schutz4'),596,67,'#f3e2b8');nagel(g,556,52);nagel(g,632,52);nagel(g,556,72)},
  function(g){flicktuer(g,664,62,30,50,'#4f7a6a',5)},function(g){tafel(g,678,49,[T('ausgang')],['#f7f0da'],'#2f7a3c',7,34);tafel(g,673,82,[T('ausgang2')],['#5a2a1c'],'#efe2bc',8)},
  function(g){rundschild(g,722,84,13,'#a8342a','#d9ab3c',.2)},function(g){langschild(g,738,58,18,34,'#3a5a8a',3)},function(g){rundschild(g,770,72,10,'#4a7a4a','#efe2bc',.9);tafel(g,745,97,[T('schilde')],['#3a2818'],'#d2ae70',12)});
 // Genäht: der Medicus war hier
 L.push(function(g){riss(g,792,46,62,31,2);riss(g,793,46,62,31,2);for(var i=0;i<7;i++)stich(g,794,52+i*8,i);linie(g,791,106,781,112,'#cdb27a',1);linie(g,780,112,772,118,O,2);linie(g,780,111,772,117,STAHL[2],1)});
 // Marcus trägt mit
 L.push(function(g){grabstein(g,882,64,34,44,[T('stein1'),T('stein2'),T('stein3')],4)},function(g){R(g,916,120,31,25,O);for(var i=0;i<24;i++){var w=Math.round(14*Math.sqrt(1-Math.pow((24-i)/25,2)));R(g,931-w,121+i,2*w,1,i<5?'#0a0705':'#140e0a')}for(i=0;i<14;i++){var x=914+hs(i*3)*34,y=140+hs(i)*4;R(g,x-1,y-1,5,4,O);R(g,x,y,3,2,PAL[i&1][i&3])}brett(g,914,127,36,5,'#8c6740',3);g.save();g.translate(932,138);g.rotate(-.16);brett(g,-19,-2,38,5,'#7d5834',5);g.restore()},
  function(g){var b=T('tunnel1');tafel(g,933,104,[b,T('tunnel2')],['#2f1c0e','#a02a1c'],'#d2ae70',21);oval(g,960,121,3,4,O);oval(g,960,121,2,3,STAHL[0]);R(g,959,125,3,14,O);R(g,960,125,1,13,STAHL[2]);nagel(g,960,114);linie(g,960,115,960,117,'#cdb27a',1)},
  function(g){balken(g,972,50,982,143,6,3);keil(g,983,142);R(g,964,48,18,5,O);R(g,965,49,16,3,'#6d4c32')},
  function(g){tafel(g,1026,45,[T('termin1'),T('termin2')],['#f5ecd0','#f3c95a'],'#3a3048',31)});
 // Strichliste
 L.push(function(g){striche(g,1100,1216,NW+13,19,6)},function(g){ritz(g,T('zaehlen0'),1099,NW+4);ritz(g,T('zaehlen'),1180,NW+4,'#8e231d')});
 // Kreidetür
 L.push(function(g){var c='#f4f0e2',x=1496,y=90;[[x,y,x+1,y+53],[x+26,y+1,x+25,y+53],[x,y,x+26,y+1]].forEach(function(l){linie(g,l[0],l[1],l[2],l[3],c,1);linie(g,l[0]+1,l[1]+(l[3]-l[1]>20?6:0),l[2]+1,l[3],c,1)});oval(g,x+21,y+28,2,2,c);R(g,x+21,y+28,1,1,'#6a604a');klein(g,T('kreide1'),x+14,y+8,c);ritz(g,T('kreide2'),x+5,y-10);oval(g,x+12,y+24,5,6,'#6a604a');oval(g,x+12,y+25,3,4,'#4a4232');riss(g,x+13,y+30,14,5,1)});      // die Delle ist auf Stirnhöhe
 // stehender Efeu (bewegter liegt daneben)
 L.push(function*(g){for(var e of[[52,34,1],[74,22,2],[424,28,5],[868,52,6],[984,26,7],[1092,44,8],[1262,34,10],[1474,64,11],[1550,48,12]]){ranke(g,e[0],NW-3,e[1],e[2],null);yield}});
 bild({id:'sf1-mauer-nord',x:x0,y:NT,w:x1-x0,h:NF-NT,fy:YI,fuss:{x:x0,y:MA.y0,w:x1-x0,h:DI}},L)})();

// ══════ Seitenmauern: Wehrgang mit Brüstung in zehn ungleich hohen Abschnitten, dazu Böschung und Pfeiler im Boden ══════
var STUFE=[0,-7,5,-3,-12,3,-5,6,-4,0];      // Höhe je Abschnitt gegen die alte Mauer (0 = gleich); die letzten hundert Punkte steigen in Stufen zur Südmauer ab
function deko(x0,y0,x1,y1,male){B.dekoListe.push({t:'gl2',x:x0,y:y1,x0:x0,y0:y0,x1:x1,y1:y1,male:male})}
var REST=[];
['w','o'].forEach(function(s,si){var y0=YI,y1=YS,n=10,st=Math.ceil((y1-y0)/n),xl=si?XR:MA.x0,W=DI,saat=si?500:0;
 function hoch(i){return HN+(i>8?0:STUFE[si?(i*3+2)%9:i])}
 for(var i=0;i<n;i++)(function(i){var a=y0+i*st,b=Math.min(y1,y0+(i+1)*st),T0=i<9?[[a,b,hoch(i)]]:[[a,a+24,HN],[a+24,a+52,HN-14],[a+52,a+80,HN-28],[a+80,b,HS]],h1=i<8?hoch(i+1):i===8?HN:HS,top=a-T0[0][2]-ZH-30,u=i<9?b-Math.min(h1,T0[0][2])+2:b;
  var L=[];T0.forEach(function(t,ti){var ya=t[0]-t[2],yb=t[1]-t[2],hn=ti<T0.length-1?T0[ti+1][2]:i<9?h1:0,stirn=Math.max(0,t[2]-hn);
   L.push(function(g){R(g,xl-(si?0:1),ya,W+1,yb-ya+stirn,O);gang(g,xl,xl,xl+W,ya,yb,saat+i*7+ti);
     // Brüstung innen (niedrig) und außen (Zinnen), Schatten auf dem Gang
     var xi=si?xl:xl+W-5,xa=si?xl+W-7:xl;for(var y=ya;y<yb;){var l=7+(hs(y*1.3+saat)*9|0);l=Math.min(l,yb-y);var c=shade(PAL[hs(y+saat)>.7?1:hs(y+saat)<.2?2:0][(hs(y*3)*3.99)|0],1.06);stein(g,xi,y,5,l-1,c,hs(y*7));R(g,xi,y+l-1,5,1,FUGE);y+=l}
     al(g,.28,function(){R(g,si?xl+5:xl+7,ya,3,yb-ya,'#1d160c')});if(!si)al(g,.2,function(){R(g,xl+W-7,ya,2,yb-ya,'#1d160c')});
     if(stirn){wand(g,xl,xl,xl+W,yb,yb+stirn,saat+i+ti*3,.8);R(g,xl,yb-1,W,1,'#efe5c6');al(g,.35,function(){R(g,xl,yb+stirn-1,W,5,'#1d160c')})}});
   L.push(function(g){var xa=si?xl+W-10:xl-1;for(var y=ya+6,j=0;y<yb-3;j++){var k=hs(saat+i*17+j*5.7);if(k>.12)zinne(g,xa+(k>.5?1:0),y-6-(k*4|0),9+(k*3|0),4+(k*5|0),saat+i*31+j,4);y+=15+(hs(saat+i*13+j*3.1)*9|0)}moos(g,xl,xl+W,yb-3,i+saat,5,.62)})});
  L.push(function(g){SACHE[si][i](g,xl+W/2,T0[0][0]-T0[0][2],b-T0[0][2])});
  bild({id:'sf1-mauer-'+s+i,x:xl-8,y:top,w:W+16,h:u-top,fy:b,fuss:{x:xl,y:a-T0[0][2],w:W,h:b-a}},L)})(i)});
// Was auf dem Wehrgang herumsteht, je Abschnitt etwas anderes. x = Mitte, a = oben, b = unten im Bild
function strohwache(g,x,y,k){var d=[0,1,0,-1][k||0];linie(g,x-1,y,x-1+d,y-24,O,3);linie(g,x,y,x+d,y-24,'#a87a48',1);R(g,x-9+d,y-22,18,3,O);R(g,x-8+d,y-21,16,1,'#a87a48');umrissen(g,x-8+d,y-24,16,17,function(q){for(var i=0;i<34;i++)R(q,x-5+d+hs(i*3)*9,y-22+hs(i*5)*12,1+(i&1),3,['#e9d08a','#c9a04c','#f3e0a4'][i%3]);R(q,x-6+d,y-15,12,3,'#7a2a1c')});oval(g,x+d,y-28,6,6,O);oval(g,x+d,y-28,5,5,STAHL[0]);R(g,x-4+d,y-31,4,2,STAHL[2]);R(g,x-5+d,y-27,10,4,O);R(g,x-3+d,y-26,2,1,'#e9d08a');R(g,x+2+d,y-26,2,1,'#e9d08a');R(g,x-1+d,y-37,3,5,'#b8322a')}
function eimer(g,x,y,c){R(g,x-5,y-9,10,10,O);R(g,x-4,y-8,8,8,c||'#7d5834');R(g,x-4,y-6,8,1,STAHL[1]);R(g,x-4,y-2,8,1,STAHL[1]);R(g,x-3,y-8,6,1,'#1a120c')}
function steinhaufen(g,x,y,s,n){for(var i=0;i<n;i++){var r=Math.floor((n-i)/n*3),k=hs(s+i),px=x-9+k*18*(1-i/n*.6)+i/n*5,py=y-i/n*11;oval(g,px,py,5,4,O);oval(g,px,py,4,3,shade(PAL[1+(i&1)][i&3],.86));R(g,px-3,py-2,4,1,'#efe6c8')}}
function lade(g,x,y){R(g,x-1,y-1,3,3,O)}
var LEER=function(){};
var SACHE=[[
 function(g,x,a,b){linie(g,x+9,a+50,x+9,a+28,O,2);R(g,x+5,a+34,7,9,O);strohwache(g,x-1,a+52,0);tafel(g,x,a+58,[T('wache1'),T('wache2')],['#f3e2b8','#ffd870'],'#3a3048',3,27);eimer(g,x+6,a+98)},
 function(g,x,a,b){for(var i=0;i<4;i++){brett(g,x-11+(i&1)*2,a+34+i*7,23-(i%3)*2,5,['#8c6740','#7d5834','#a07a4c','#6d4c32'][i],i*9+2)}R(g,x-8,a+66,16,7,'#1a120c');halme(g,x+4,a+72,4,3)},
 function(g,x,a,b){steinhaufen(g,x-1,a+64,5,13);tafel(g,x,a+70,[T('steine1'),T('steine2')],['#3a2818','#a02a1c'],'#efe2bc',7,27)},
 function(g,x,a,b){      // Schilderhaus
  R(g,x-11,a+24,22,42,O);for(var i=0;i<5;i++)R(g,x-10+i*4,a+26,3,39,shade('#7a4a3a',.85+.3*hs(i)));R(g,x-6,a+34,12,31,'#140e0a');R(g,x-3,a+60,6,4,'#6d4c32');for(var r=0;r<4;r++)for(var j=0;j<5;j++){var w=8+r*2,c=shade('#4f7d8a',.8+.35*hs(r*5+j));R(g,x-w+j*w*.4-1,a+13+r*4,w*.4+1,6,O);R(g,x-w+j*w*.4,a+14+r*4,w*.4-1,4+(hs(j+r)*2|0),c)}papier(g,x,a+42,[T('pause1'),T('pause2')],['#3a2818','#a02a1c'])},
 function(g,x,a,b){riss(g,x-3,a+20,30,9,2);R(g,x-12,a+52,24,15,'#120c08');for(var i=0;i<8;i++)R(g,x-12+i*3,a+51-(hs(i)*3|0),3,3+(hs(i*3)*4|0),PAL[0][i&3]);brett(g,x-4,a+46,6,28,'#a07a4c',7);brett(g,x+3,a+48,5,24,'#7d5834',5)},
 function(g,x,a,b){      // Stuhl mit Blick nach innen
  R(g,x-7,a+42,13,3,O);R(g,x-7,a+28,3,28,O);R(g,x-6,a+29,1,26,'#a87a48');R(g,x-6,a+43,11,1,'#d0a06a');R(g,x+4,a+44,2,12,O);R(g,x-6,a+31,8,2,'#a8342a');R(g,x-5,a+40,10,3,'#c4452f');oval(g,x+8,a+53,3,3,O);oval(g,x+8,a+53,2,2,'#e8b44a');tafel(g,x,a+62,[T('sitz1'),T('sitz2')],['#3a2818'],'#d2ae70',11,27)},
 function(g,x,a,b){for(var i=0;i<16;i++)halme(g,x-9+hs(i)*20,a+36+hs(i*3)*50,i*3,3);umrissen(g,x-9,a+20,18,40,function(q){linie(q,x,a+58,x-1,a+38,'#6a4a2c',3);for(var i=0;i<40;i++)R(q,x-7+hs(i*3.1)*13,a+22+hs(i*1.7)*19,3,2,LAUB_E[1+(i%3)])},LAUB_E[0])},
 function(g,x,a,b){leiterBild(g,x-5,a+20,a+88,12,0);R(g,x+8,a+70,3,14,O);R(g,x+9,a+71,1,12,'#cdb27a')},      // hochgezogen, damit niemand hilft
 function(g,x,a,b){R(g,x-10,a+40,20,14,O);R(g,x-9,a+41,18,12,'#5a3a2a');R(g,x-9,a+41,18,3,'#7d5834');[[-6,38],[-1,36],[4,39]].forEach(function(p){oval(g,x+p[0],a+p[1],3,4,O);oval(g,x+p[0],a+p[1],2,3,'#6f9b40');R(g,x+p[0]-1,a+p[1]-6,2,3,'#8a5a34')});tafel(g,x,a+58,[T('dienst1'),T('dienst2')],['#efe6c8'],'#2f4a3a',13,27)},      // Dienst nach Vorschrift: Flaschen
 function(g,x,a,b){steinhaufen(g,x+2,a+18,31,6)}
],[
 function(g,x,a,b){eimer(g,x-5,a+44,'#3a4a5a');linie(g,x-5,a+34,x+5,a+20,'#cdb27a',1);R(g,x+1,a+48,9,3,O);R(g,x+2,a+49,7,1,BEIN[0]);halme(g,x,a+90,3,5)},
 function(g,x,a,b){for(var i=0;i<6;i++){var y=a+30+i*8;R(g,x-10+(i%2)*3,y,5,3,'#3a2e20');R(g,x+2+(i%2)*3,y+4,5,3,'#3a2e20')}R(g,x-5,a+86,10,5,O);R(g,x-4,a+85,8,5,'#8a5a34');R(g,x-7,a+90,14,2,O);tafel(g,x,a+94,[T('spur')],['#a02a1c'],'#efe2bc',5,25)},      // Fußspuren enden an einem Hut
 function(g,x,a,b){langschild(g,x-9,a+34,18,32,'#7a3a6a',5);nagel(g,x-9,a+35)},
 function(g,x,a,b){R(g,x-9,a+44,18,11,O);R(g,x-8,a+45,16,9,STAHL[1]);R(g,x-8,a+45,16,2,STAHL[2]);R(g,x-6,a+47,12,3,'#1a120c');for(var i=0;i<5;i++){R(g,x-6+i*3,a+40-(i%2)*3,2,6,i%2?'#e8b44a':'#c4452f')}R(g,x-7,a+55,3,8,O);R(g,x+4,a+55,3,8,O)},
 function(g,x,a,b){riss(g,x+2,a+14,46,23,2);eimer(g,x-4,a+82,'#6d7a5a')},
 function(g,x,a,b){for(var i=0;i<5;i++)brett(g,x-12+(i%2),a+30+i*8,24-(i%2)*3,6,['#a07a4c','#6d4c32','#8c6740'][i%3],i*5+40);R(g,x-13,a+44,26,3,O);seilQ(g,x-13,a+45,26)},
 function(g,x,a,b){grabstein(g,x-11,a+40,22,28,[T('platte')],8)},
 function(g,x,a,b){steinhaufen(g,x,a+58,44,9);halme(g,x-6,a+84,9,6)},
 function(g,x,a,b){strohbett(g,x,a+48)},
 function(g,x,a,b){halme(g,x,a+16,5,6)}
]];
function seilQ(g,x,y,w){for(var i=0;i<w;i++)R(g,x+i,y+((i>>1)&1),1,1,(i&2)?'#e2c98c':'#a88a50')}
function strohbett(g,x,y){R(g,x-10,y-6,20,26,O);R(g,x-9,y-5,18,24,'#c9a04c');for(var i=0;i<26;i++)R(g,x-9+hs(i*3)*15,y-5+hs(i*7)*22,3,1,i&1?'#f3e0a4':'#a07a30');R(g,x-7,y-4,14,6,O);R(g,x-6,y-3,12,4,'#8e96a0');R(g,x-6,y-3,12,1,'#c8d0d6');R(g,x-9,y+7,18,9,'#7a2a3a');R(g,x-9,y+7,18,1,'#b05a6a')}      // Kopfkissen: ein Grabstein
// Innenseite: von oben schräg gesehen, unten am breitesten; davor Strebepfeiler. In 64er-Stücken, passend zu den Bodenstreifen
(function(){var b=14,P=[[[182,66],[300,70],[372,60],[700,64],[905,66],[1040,58],[1190,64]],[[200,60],[268,64],[420,70],[640,62],[900,64],[1080,60],[1225,64]]];
 function innen(si,ya,yb){var x0=si?XR-b:XI,x1=x0+b;deko(x0-(si?6:0),ya,x1+(si?0:6),yb,function(g){g.save();g.beginPath();g.rect(x0-6,ya,b+12,yb-ya);g.clip();
   al(g,.3,function(){R(g,si?x0-4:x1,ya,4,yb-ya,'#1d160c')});if(!si)al(g,.16,function(){R(g,x1+4,ya,3,yb-ya,'#1d160c')});R(g,x0,ya,b,yb-ya,'#3e3526');
   for(var k=0;k<3;k++){var cw=[4,5,4][k],cx=si?x1-[4,9,13][k]:x0+[0,4,9][k];for(var y=YI-20+(k*7),i=0;y<yb;i++){var l=9+(hs(si*90+k*31+i*3.7)*15|0);if(y+l>ya){var t=hs(si*40+k*17+i*7.1),c=shade(PAL[t>.72?1:t<.2?2:0][(t*77|0)&3],(si?.94:.7)+(si?-.06:.07)*k+.1*t);if(t>.03&&t<.97)stein(g,cx,y,cw,l-1,c,.5);else R(g,cx,y,cw,l-1,'#1f1810')}y+=l}}
   for(y=ya;y<yb;y++){var n=noise(y*.05,si*9+3);if(n>.5){var q=(n-.45)*16*hs(y*1.9)|0;R(g,si?x0:x1-q,y,q,1,MOOS[hs(y)*2.99|0])}}g.restore()})}
 for(var si=0;si<2;si++)for(var y=YI;y<YS;){var e=Math.min(YS,(Math.floor(y/64)+1)*64);innen(si,y,e);y=e}
 P.forEach(function(A,si){A.forEach(function(p,j){var x=si?XR-b-2:XI-1,y=p[0]+20,h=p[1];deko(x-2,y-h-4,x+b+5,y+4,function(g){R(g,x-1,y-h-3,b+4,h+4,O);R(g,x,y-h-2,b+2,5,shade('#d6caa6',si?1.05:.95));R(g,x,y-h-2,b+2,1,'#f3e9cc');wand(g,x,x,x+b+2,y-h+3,y,si*50+j*9+5,si?1:.88);al(g,.3,function(){R(g,x,y,b+4,3,'#1d160c')});halme(g,x+4,y+1,j*3+si,3);if(j%3===1)riss(g,x+6,y-h+6,24,j+si*5,1);if(j%3===2)ranke(g,x+(si?4:11),y-h+2,26,j+7,null)})})});
 // Außen: Stützbalken gegen die Mauer, Keile, Steine
 [[0,230,6,60],[0,610,10,74],[0,1010,5,66],[0,1180,12,50],[1,210,1595,66],[1,560,1592,58],[1,930,1596,72],[1,1130,1590,56]].forEach(function(q,j){var si=q[0],x0=si?MA.x1-1:MA.x0+1,y=q[1];deko(si?x0-2:q[2]-8,y-q[3]-6,si?q[2]+8:x0+4,y+6,function(g){al(g,.25,function(){oval(g,q[2],y+1,8,3,'#1d160c')});balken(g,x0,y-q[3],q[2],y,j%2?5:4,j*7);keil(g,q[2]+(si?-1:1),y)})})})();

// ══════ Südmauer, von außen gesehen ══════
(function(){var T0=B.tor,RU=B.ruine,y0=YS-HS,yk=y0+DI,hoeh=B.suedHoehe;
 // rechts: volle Höhe
 (function(){var xa=T0.x1,xb=MA.x1,L=[],x,i;for(x=xa;x<xb;x+=56)(function(a,b){L.push(function*(g){gang(g,xa,a,b,y0,yk,71);yield;wand(g,xa,a,b,yk,MA.y1,33,.98)})})(x,Math.min(xb,x+56));
  L.push(function(g){for(var x=xa+5,i=0;x<xb-12;i++){var k=hs(i*4.9+61),w=9+(k*9|0);if(k>.09)zinne(g,x,yk-15-(k*4|0),w,6+(hs(i*2.3)*4|0),900+i,5);x+=w+5+(hs(i*6.1)*9|0)}});
  L.push(function*(g){R(g,xa,yk-1,xb-xa,1,O);for(var x=xa;x<xb;x++){if(!(x&63))yield;R(g,x,yk,1,2+noise(x*.05,33)*3,'rgba(30,22,12,.35)');var n=noise(x*.035,48);if(n>.42)R(g,x,MA.y1-(n-.32)*20*hs(x*2.1),1,20,MOOS[hs(x)*2.99|0])}yield;moos(g,xa,xb,yk-2,15,8,.58);yield;for(i=0;i<8;i++)riss(g,xa+60+i*72+hs(i)*30,yk+2+hs(i*2)*8,18+hs(i*7)*30,i*13+400,i%3?1:2)});
  L.push(function(g){var s=T('aussen'),b=kleinB(s)*2;gross(g,s,975,yk+9,2,'#efe2bc');gross(g,s,974,yk+8,2,'#27405a');linie(g,980+b,yk+13,1000+b,yk+13,'#27405a',2);linie(g,993+b,yk+8,1000+b,yk+13,'#27405a',2);linie(g,993+b,yk+19,1000+b,yk+14,'#27405a',2)},
   function(g){flicktuer(g,1132,yk+14,28,48,'#8a4a6a',15);tafel(g,1146,yk+3,[T('klopfen')],['#3a2818'],'#efe2bc',9)},
   function(g){langschild(g,1172,yk+20,20,34,'#3f7a5a',7);rundschild(g,1206,yk+34,12,'#c9922c','#5e1f16',.5)},
   function(g){menschenloch(g,'hoch',1243,MA.y1-1,45);tafel(g,1290,yk+7,[T('rettung1'),T('rettung2')],['#f3e2b8','#ffd870'],'#7a2a1c',29)},
   function(g){grabstein(g,1316,yk+24,30,37,[T('titus1'),T('titus2')],12)},
   function(g){balken(g,1364,yk+6,1376,MA.y1-1,6,5);keil(g,1377,MA.y1-2);tafel(g,1408,yk+22,[T('knarren1'),T('knarren2')],['#2f1c0e','#a02a1c'],'#d2ae70',51)},
   function(g){      // Hier wäre der Tunnel herausgekommen
    var x=1476,y=MA.y1;R(g,x-13,y-9,27,10,O);for(var i=0;i<9;i++){var w=12*Math.sqrt(1-Math.pow((8-i)/9,2));R(g,x-w,y-8+i,2*w,1,'#0c0806')}linie(g,x-2,y-3,x+4,y-7,BEIN[1],2);[0,1,2,3].forEach(function(f){linie(g,x+4,y-7+f,x+9,y-10+f*2,BEIN[0],1)});ritz(g,T('beinahe'),x-13,yk+40)},
   function(g){tafel(g,1524,yk+12,[T('innen1'),T('innen2')],['#f7f0da','#ffd870'],'#8e231d',60);R(g,1524,yk+29,2,4,O)},
   function(g){[[962,40,21],[1112,34,22],[1226,26,23],[1338,20,24],[1457,44,25],[1010,24,26]].forEach(function(e){ranke(g,e[0],yk-4,e[1],e[2],null)});for(var i=0;i<30;i++)halme(g,xa+hs(i*3.7)*(xb-xa),MA.y1,i+70,2+(hs(i)*4|0))});
  bild({id:'sf1-mauer-sued-rechts',x:xa,y:y0-ZH,w:xb-xa,h:MA.y1-y0+ZH,fy:MA.y1,fuss:{x:xa,y:YS,w:xb-xa,h:DI}},L)})();
 // links: vor dem Sklavenmarkt eingestürzt. Höhe je Spalte wie bisher, damit im Gang dahinter alle ganz zu sehen sind
 (function(){var xa=MA.x0,xb=T0.x0,L=[],V=L4._leinwand(xb-xa,MA.y1-y0+ZH),vg=V.getContext('2d'),x,oy=y0-ZH;vg.translate(-xa,-oy);function kr(x){return YS-hoeh(x)}
  for(x=xa;x<xb;x+=56)(function(a,b){L.push(function*(){gang(vg,xa,a,b,y0,yk,83);yield;wand(vg,xa,a,b,yk,MA.y1,37,.98)})})(x,Math.min(xb,x+56));
  for(x=xa;x<xb;x+=110)(function(a,b){L.push(function*(g){for(var x=a,d;x<b;x++){if(!(x&31))yield;d=HS-hoeh(x);g.drawImage(V,x-xa,0,1,ZH+DI+HS-d,x,oy+d,1,ZH+DI+HS-d)}})})(x,Math.min(xb,x+110));
  L.push(function*(g){var x;V.width=0;for(x=xa;x<xb;x++){if(!(x&63))yield;R(g,x,kr(x)+DI-1,1,1,O);R(g,x,kr(x)+DI,1,3,'rgba(30,22,12,.35)')}
    for(x=xa+1;x<xb;x++){var a=kr(x-1),b=kr(x);if(a===b)continue;var hx=a<b?x-1:x,o=Math.min(a,b),dh=Math.abs(a-b);R(g,hx-1,o,3,dh,'#8f8464');R(g,hx,o,1,dh,O);R(g,a<b?x:x-1,o+dh,1,2,O)}});
  if(!RU)L.push(function(g){for(var x=xa+5,i=0;x<xb-12;i++){var w=10+(hs(i*4.9+7)*9|0);zinne(g,x,yk-16,w,7,970+i,5);x+=w+7}});
  L.push(function*(g){moos(g,xa,xb,MA.y1-5,19,9,.5);yield;R(g,xa,MA.y1-1,xb-xa,1,'#3a3224');for(var i=0;i<34;i++)halme(g,xa+hs(i*3.3)*(xb-xa),MA.y1,i+170,2+(hs(i)*4|0));ranke(g,54,yk-2,34,31,null);ranke(g,650,yk+6,30,33,null)});
  if(RU){L.push(function(g){[[43,11],[59,9]].forEach(function(z,i){zinne(g,z[0],yk-17,z[1],7,970+i,5)});[676,690].forEach(function(x,i){zinne(g,x,yk-16+i*2,9,6,980+i,5)});
    for(var k=0;k<58;k++){var x=RU.a-20+hs(k*7.3)*(RU.b-RU.a+40),w=3+(hs(k*1.9)*7|0),h=2+(hs(k*3.3)*4|0),y=kr(x|0)+3+hs(k*5.5)*(DI-9),c=PAL[k%5===4?3:k&1][k&3];R(g,x-1,y-1,w+2,h+2,O);R(g,x,y,w,h,c);R(g,x,y,w,1,shade(c,1.25))}
    for(k=0;k<30;k++)halme(g,RU.a+hs(k*4.9)*(RU.b-RU.a),kr(RU.a+hs(k*4.9)*(RU.b-RU.a)|0)+DI-1,k+30,2)},
   function(g){      // Absperrung: ein Seil, wo die Mauer war, und eine Bitte
    var yy=function(x){return kr(x)+DI-2};[232,318,452,560].forEach(function(x,i){pfosten(g,x,yy(x)-9,yy(x)+13,3,i,i%2?1:-1)});[[234,318],[320,452],[454,560]].forEach(function(p){for(var x=p[0];x<p[1];x++){var u=(x-p[0])/(p[1]-p[0]),y=yy(p[0])-6+Math.sin(u*Math.PI)*8;R(g,x,y-1,1,3,O);R(g,x,y,1,1,(x>>1)&1?'#e2c98c':'#a88a50')}});
    tafel(g,386,MA.y1-19,[T('denken1'),T('denken2')],['#2f1c0e','#a02a1c'],'#efe2bc',44)},
    function(g){for(var j=0;j<3;j++){var c=['#6d4c32','#8c6740','#5d4028'][j];brett(g,498+j*3-(j&1)*4,MA.y1-21+j*6,50-j*4,4,c,j*5+60)}tafel(g,150,MA.y1-18,[T('ersatz1'),T('ersatz2')],['#f3e2b8'],'#27506a',62);[[590,8],[604,10],[617,7]].forEach(function(p,i){R(g,p[0]-1,MA.y1-p[1]-1,12,p[1]+1,O);stein(g,p[0],MA.y1-p[1],10,p[1]-1,PAL[3][i],.5)})})}
  bild({id:'sf1-mauer-sued-links',x:xa,y:oy,w:xb-xa,h:MA.y1-oy,fy:MA.y1,fuss:{x:xa,y:YS,w:xb-xa,h:DI}},L)})()})();

// ══════ Laub: ein Büschel aus einzelnen Blättern, in Klumpen von hinten nach vorn (unten dunkel, oben links hell) ══════
// P = [Rand, dunkel, mittel, hell, Glanz]; art: 0 schmal (Olive), 1 rund, 2 Nadeln
var OLV=['#1f2a1c','#3a4c33','#5f7350','#8b9d74','#bccaa0'];
function blatt1(g,x,y,k,art,c,d){if(art===2){var v=k>.5?1:-1;R(g,x,y,1,2,c);R(g,x+v,y+2,1,2,c);return}if(art===1){R(g,x,y,3,2,c);R(g,x+1,y-1,1,4,c);return}
 if(k<.34)R(g,x,y,4,d||1,c);else if(k<.67){R(g,x,y,2,d||1,c);R(g,x+2,y+1,2,d||1,c)}else{R(g,x,y+1,2,d||1,c);R(g,x+2,y,2,d||1,c)}}
// GB14: gibt zwischen den Klumpen ab (yield), damit das Vorzeichnen Pausen machen kann
function* laub(g,cx,cy,rx,ry,P,s,o){o=o||{};var art=o.art||0,n=o.klumpen||Math.max(4,Math.round(rx*ry/42)),K=[],i,j;for(i=0;i<n;i++){var a=hs(s+i*3.7)*TAU,d=Math.sqrt(hs(s+i*5.9))*.78;K.push([cx+Math.cos(a)*rx*d,cy+Math.sin(a)*ry*d,(.34+.2*hs(s+i*7.3))*Math.min(rx,ry*1.35)])}K.sort(function(a,b){return a[1]-b[1]});
 function streu(k,m,r,c,dx,dy,dick2){for(j=0;j<m;j++){var a=hs(s+k*97+j*1.31+r*9)*TAU,d=Math.sqrt(hs(s*3+k*41+j*2.17+r));blatt1(g,K[k][0]+dx+Math.cos(a)*K[k][2]*r*d*1.25-2,K[k][1]+dy+Math.sin(a)*K[k][2]*r*d,hs(j*3.3+k),art,c,dick2)}}
 for(i=0;i<n;i++){var q=K[i][2]*K[i][2];oval(g,K[i][0],K[i][1],K[i][2]*1.1,K[i][2]*.85,P[0]);streu(i,q*.7,1.16,P[0],0,1,2);yield}
 for(i=0;i<n;i++){q=K[i][2]*K[i][2];streu(i,q*.55,1.02,P[1],0,1,1);streu(i,q*.55,.86,P[2],-1,-1,1);streu(i,q*.3,.62,P[3],-K[i][2]*.26,-K[i][2]*.3,1);streu(i,q*.07,.5,P[4],-K[i][2]*.34,-K[i][2]*.42,1);yield}
 if(o.frucht)for(i=0;i<o.frucht[1];i++){var x=cx+(hs(s+i*8.1)-.5)*rx*1.5,y=cy+(hs(s+i*4.3)-.35)*ry*1.2;R(g,x,y,2,3,P[0]);R(g,x,y,2,2,o.frucht[0]);R(g,x,y,1,1,o.frucht[2]||'#f0e8f4')}}
function laubGanz(g,cx,cy,rx,ry,P,s,o){var r=laub(g,cx,cy,rx,ry,P,s,o);while(!r.next().done);}
// Ast oder Stamm: Rohr mit Licht links, Schatten rechts und Rinde
function rohr(g,P,H,s,ohne){for(var p=ohne?1:0;p<3;p++)for(var i=1;i<P.length;i++){var a=P[i-1],b=P[i],n=Math.max(1,Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))));for(var j=0;j<=n;j++){var t=j/n,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,r=a[2]+(b[2]-a[2])*t;
  if(p===0)oval(g,x,y,r+1,r+1,O);else if(p===1)oval(g,x,y,r,r,H[0]);else{var k=hs(s+i*31+(j>>1)*1.7);oval(g,x-r*.3,y-r*.3,Math.max(0,r*.5),Math.max(0,r*.5),H[1]);if(k>.55)R(g,x-r*(.7-k*.5),y-r*.5,1,3,H[2]);if(k<.4)R(g,x+r*(.6-k*2),y,1,3,H[3])}}}}
var RINDE=['#6f5c44','#8e7859','#b59c76','#43362a'];

// ══════ Der Olivenbaum: ungeschlagen ══════
var BA=B.baum,BX=BA.x,BY=BA.y;
// Verdrehter Stamm aus fünf Strängen, die umeinander laufen
function stammX(h){return BX-3+Math.sin(h*.05)*4-h*.09}
function stammW(h){return 15+20*Math.exp(-h/13)+4*Math.sin(h*.085+1)+(h>62?-(h-62)*.45:0)}
function stamm(g,h0,h1){for(var h=h0;h<h1;h++){var y=BY+3-h,cx=stammX(h),w=stammW(h),S=[];for(var i=0;i<6;i++){var f=i/6*TAU+h*.038;S.push([Math.sin(f)*w*.66,Math.cos(f),i])}S.sort(function(a,b){return a[1]-b[1]});R(g,cx-w,y,2*w+1,1,RINDE[3]);
  S.forEach(function(q){var r=w*.43,l=Math.round(cx+q[0]-r),e=Math.round(cx+q[0]+r);for(var x=l;x<=e;x++){var u=(x-l)/(e-l||1),n=hs(q[2]*17+Math.floor(u*7)*3.1+Math.floor((h+u*5)/6)*1.3),v=u<.09||u>.93?0:u<.32?2:u<.62?1:3,c=v===0?'#2c2118':v===2?RINDE[2]:v===1?RINDE[1]:RINDE[0];if(v&&n>.8)c=shade(c,.74);else if(v&&n<.1)c=shade(c,1.14);if(q[1]<0)c=shade(c,.62);if(x>cx+w*.55)c=shade(c,.8);R(g,x,y,1,1,c)}})}}
function knotenloch(g,x,y,rx,ry){oval(g,x,y,rx+3,ry+3,RINDE[3]);oval(g,x-1,y-1,rx+2,ry+2,RINDE[2]);oval(g,x,y,rx+1,ry+1,RINDE[0]);oval(g,x,y,rx,ry,'#140d08')}
function axt(g,x,y,dx,dy,l,s){linie(g,x,y-1,x+dx*l,y+dy*l-1,O,4);linie(g,x+1,y,x+dx*l,y+dy*l,'#a87a48',2);linie(g,x+1,y,x+dx*l,y+dy*l,'#d0a06a',1);umrissen(g,x-8,y-8,17,17,function(q){for(var i=0;i<9;i++)R(q,x-4+(dx>0?-i*.6+3:i*.6-6),y-4-(i>5?i-5:0)*.6+i*.1,4,9+(i>5?(i-5)*1.2:0),i<3?STAHL[1]:STAHL[0]);R(q,x+(dx>0?-6:4),y-5,2,11,STAHL[2])});for(var i=0;i<4;i++)R(g,x+(dx>0?-9:6)+(i&1),y-6+i*4,4,3,RINDE[1+(i&1)])}      // die Rinde wächst über die Schneide
var AUGE=[[-13,-66,4,5],[6,-69,4,4]];
var ZWEIGE=[[8,-170,24,15,3],[-34,-193,27,13,5],[-74,-172,27,15,9],[30,-146,21,14,11],[-10,-190,23,13,14],[-99,-148,16,12,17],[-46,-162,30,17,19],[-4,-150,27,16,23],[-78,-134,25,14,29],[28,-122,17,10,31],[-36,-134,22,12,37]];
var HOLZB=null;function HOLZT(f){if(!HOLZB)HOLZB=L4._leinwand(176,222);var q=HOLZB.getContext('2d');q.save();q.translate(110-BX,210-BY);f(q);q.restore()}
var AESTE=(function(a,b){return[[[a-13,b-74,13],[a-26,b-98,10],[a-46,b-122,7],[a-74,b-140,4],[a-96,b-146,2]],[[a-32,b-106,7],[a-40,b-134,5],[a-48,b-160,4],[a-70,b-172,2]],[[a-42,b-140,4],[a-34,b-168,3],[a-32,b-188,2]],
 [[a-4,b-74,13],[a+4,b-102,9],[a,b-132,6],[a-6,b-160,4],[a-10,b-184,2]],[[a+4,b-104,6],[a+20,b-124,4],[a+34,b-142,3],[a+38,b-150,1]],[[a+1,b-134,4],[a+10,b-152,3],[a+12,b-170,2]]].concat([[-26,-2,-46,6,-58,4],[20,0,38,7,52,5],[-10,2,-18,9,-30,12],[8,2,12,10,24,12]].map(function(w){return[[a+w[0]*.6,b+w[1]-4,7],[a+w[0],b+w[1],5],[a+w[2],b+w[3]-4,3],[a+w[4],b+w[5]-5,1]]}))})(BX,BY);
bild({id:'sf1-olive',x:BX-126,y:BY-212,w:190,h:218,fy:BY,fuss:{x:BX-BA.rx,y:BY-BA.ry,w:2*BA.rx,h:2*BA.ry}},[
 function(){HOLZT(function(q){stamm(q,0,8)})},function(){HOLZT(function(q){stamm(q,8,18)})},function(){HOLZT(function(q){stamm(q,18,32)})},function(){HOLZT(function(q){stamm(q,32,50)})},function(){HOLZT(function(q){stamm(q,50,60)})},function(){HOLZT(function(q){stamm(q,60,70)})},function(){HOLZT(function(q){stamm(q,70,92)})}].concat(AESTE.map(function(p,i){return function(){HOLZT(function(q){rohr(q,p,RINDE,i*3+3,1)})}}),[
 function(g){umrissen(g,BX-108,BY-206,170,212,function(q){q.drawImage(HOLZB,BX-110,BY-210)});HOLZB.width=0;HOLZB=null},
 function(g){      // Wurzeln, Augen, Mund
  AUGE.forEach(function(a){knotenloch(g,BX+a[0],BY+a[1],a[2],a[3])});linie(g,BX-20,BY-75,BX-8,BY-72,'#2c2118',2);linie(g,BX+2,BY-75,BX+11,BY-78,'#2c2118',2);
  for(var x=-18;x<13;x++){var u=(x+18)/31,y=BY-55+Math.round(Math.sin(u*Math.PI)*5-u*2),h=Math.round(2+Math.sin(u*Math.PI)*4);R(g,BX+x,y-2,1,h+4,RINDE[2]);R(g,BX+x,y-1,1,h+2,'#2c2118');R(g,BX+x,y,1,h,'#140d08')}[[-14,2],[-8,3],[1,3],[7,2]].forEach(function(z){R(g,BX+z[0],BY-54+(z[0]>-9&&z[0]<3?3:1),3,z[1],RINDE[2])});
  linie(g,BX+3,BY-51,BX+25,BY-58,O,5);linie(g,BX+3,BY-50,BX+25,BY-57,'#a87a48',3);linie(g,BX+3,BY-50,BX+24,BY-57,'#d0a06a',1);R(g,BX+25,BY-60,2,7,'#e8c890')},      // er kaut auf einem Axtstiel
 function(g){axt(g,BX-27,BY-38,-.86,-.5,24,1);axt(g,BX+18,BY-82,.75,-.66,18,4);
  linie(g,BX+16,BY-18,BX+44,BY-31,O,5);linie(g,BX+16,BY-17,BX+38,BY-27,STAHL[2],2);linie(g,BX+17,BY-15,BX+38,BY-25,STAHL[1],1);linie(g,BX+36,BY-32,BX+41,BY-20,O,4);linie(g,BX+37,BY-31,BX+41,BY-21,GOLD[0],2);linie(g,BX+40,BY-28,BX+46,BY-31,'#7a3a2a',3)},
 function(g){      // Meistergürtel, Säge, Herz
  for(var x=-24;x<22;x++){var y=BY-34+Math.round(Math.cos((x+1)/23*1.3)*4);R(g,BX+x,y-1,1,13,O);R(g,BX+x,y,1,11,'#a8242a');R(g,BX+x,y,1,1,'#e0605a');R(g,BX+x,y+1,1,1,GOLD[1]);R(g,BX+x,y+9,1,1,GOLD[1])}
  var s=T('meister'),w=kleinB(s)+8;umrissen(g,BX-2-w/2,BY-35,w,15,function(q){R(q,BX-2-w/2,BY-33,w,11,GOLD[0]);R(q,BX-w/2,BY-35,w-4,15,GOLD[0]);R(q,BX-w/2,BY-35,w-4,1,GOLD[2]);R(q,BX-w/2,BY-21,w-4,1,GOLD[1])});klein(g,s,BX-1,BY-30,'#5e3a10');
  R(g,BX-41,BY-14,20,8,O);for(var i=0;i<19;i++){R(g,BX-40+i,BY-13,1,4,i&1?STAHL[0]:STAHL[2]);R(g,BX-40+i,BY-9,1,i&1?2:1,STAHL[1])}R(g,BX-50,BY-17,10,11,O);R(g,BX-49,BY-16,8,9,'#8a5a34');R(g,BX-47,BY-13,4,3,O);      // die Säge blieb nach vier Fingern stecken
  var hx=BX-4,hy=BY-12;klein(g,T('herz1'),hx-7,hy,'#f0dcb0');klein(g,T('herz2'),hx+14,hy,'#f0dcb0');R(g,hx,hy,2,2,'#c4452f');R(g,hx+3,hy,2,2,'#c4452f');R(g,hx,hy+1,5,2,'#c4452f');R(g,hx+1,hy+3,3,1,'#c4452f');R(g,hx+2,hy+4,1,1,'#c4452f')}
]));
// Vor dem Stamm, noch im Steinkranz: Wurzeln, was vom ersten Herausforderer blieb, das Schild des Lanistas
bild({id:'gl2-olive-vorn',x:BX-90,y:BY-44,w:186,h:72,fy:BY+27,fuss:{x:BX-60,y:BY+18,w:120,h:8}},[
 function(g){rohr(g,[[BX-16,BY+1,5],[BX-34,BY+10,4],[BX-44,BY+18,2],[BX-56,BY+17,1]],RINDE,31);rohr(g,[[BX+6,BY+2,5],[BX+14,BY+13,4],[BX+30,BY+18,2],[BX+40,BY+16,1]],RINDE,33);for(var i=0;i<26;i++){var x=BX-62+hs(i*3.3)*124,y=BY+4+hs(i*7.1)*17;R(g,x,y,3,1,i%3?'#7f9168':'#a7b58a');if(i%5===0)R(g,x+4,y+1,2,2,'#2c2130')}},
 function(g){      // Hand, die nicht loslässt
  g.save();g.translate(-4,-5);linie(g,BX+30,BY+20,BX+50,BY-16,O,5);linie(g,BX+31,BY+20,BX+50,BY-15,'#a87a48',3);linie(g,BX+31,BY+20,BX+49,BY-14,'#d0a06a',1);R(g,BX+48,BY-20,6,5,O);R(g,BX+49,BY-19,4,3,'#e8c890');linie(g,BX+18,BY+17,BX+31,BY+7,O,6);linie(g,BX+19,BY+17,BX+32,BY+8,BEIN[0],2);linie(g,BX+21,BY+20,BX+33,BY+11,BEIN[1],2);
   for(var i=0;i<4;i++){R(g,BX+33+i*1.6,BY+9-i*4,9,4,O);R(g,BX+34+i*1.6,BY+10-i*4,7,2,BEIN[i&1?1:0]);R(g,BX+34+i*1.6,BY+10-i*4,2,1,BEIN[2])}g.restore();
  tafel(g,BX+61,BY+11,[T('holz1'),T('holz2')],['#3a2818','#a02a1c'],'#efe2bc',5)},
 function(g){pfosten(g,BX-62,BY-20,BY+18,4,3,1);pfosten(g,BX-46,BY-18,BY+20,3,5,0);tafel(g,BX-55,BY-28,[T('brenn1'),T('brenn2')],['#f3e2b8','#ffd870'],'#6d4c32',17);halme(g,BX-60,BY+19,3,4);halme(g,BX-42,BY+21,5,3)}
]);

// ══════ Krone: jeder Zweig ein eigenes Bild mit eigenem Takt ══════
var KRONE=[];ZWEIGE.forEach(function(z,i){var w=z[2]*2+22,h=z[3]*2+22,k={x:BX+z[0]-w/2|0,y:BY+z[1]-h/2|0,w:w,h:h,c:null,p:i*1.93+hs(i)*3,v:.55+.25*hs(i*7),s:z[4],hoch:-z[1]};KRONE.push(k);
 auftrag(function*(){var c=blatt(w,h),g=c.getContext('2d');g.translate(-k.x,-k.y);yield* laub(g,BX+z[0],BY+z[1],z[2],z[3],OLV,z[4],{frucht:['#3a2440',3+(i%3)]});k.c=c},{x:k.x,y:k.y,w:w,h:h})});

// ══════ Zypressen: vier Persönlichkeiten ══════
var ZYP=['#14251a','#22402c','#33593a','#4e7a48','#7a9c58'];
// form(t) = halbe Breite (0 bis 1), t von unten nach oben
function zypresse(g,x,y,h,w,s,form,neig){var i,k,n,X=function(t){return x+(neig||0)*t*t};for(var p=0;p<3;p++)for(i=0;i<h;i+=p?2:1){var t=i/h,b=w*form(t)*(1+.16*Math.sin(i*.33+s)+.1*Math.sin(i*.9+s*3)),yy=y-7-i;if(b<.6&&t<.98)continue;
  if(p===0){R(g,X(t)-b-1,yy-1,2*b+3,2,ZYP[0])}else if(p===1){R(g,X(t)-b,yy,2*b+1,2,ZYP[1]);R(g,X(t)-b,yy,b*1.25,2,ZYP[2])}
  else{n=Math.max(1,b*.8|0);for(var j=0;j<n;j++){k=hs(s+i*3.1+j*7.7);var px=X(t)-b+k*2*b,l=2+(hs(s+i+j)*4|0),hell=(px-X(t))/b;R(g,px,yy-l,1,l,hell<-.35?ZYP[k>.12?3:4]:hell<.15?ZYP[k>.5?3:2]:ZYP[k>.6?0:1])}if(hs(s+i*1.7)>.5)R(g,X(t)-b-1-(hs(i)>.6?1:0),yy-2,1,3,ZYP[1]);if(hs(s+i*2.9)>.55)R(g,X(t)+b+1,yy-2,1,3,ZYP[0])}}}
function flamme(t){return Math.pow(Math.sin(Math.PI*Math.pow(Math.min(1,t*.985+.015),.6)),.8)*(1-t*.2)}
function stummel(g,x,y){R(g,x-3,y-10,7,11,O);R(g,x-2,y-10,5,10,RINDE[0]);R(g,x-2,y-10,2,10,RINDE[2]);R(g,x-4,y-2,9,3,O);R(g,x-3,y-2,7,2,RINDE[1])}
var ZL=B.zypressen;
[[function(z,g){      // vom Henker gestutzt: der Schnitt sitzt, der Rest liegt im Korb
   var x=z[0],y=z[1];stummel(g,x,y);zypresse(g,x,y,58,13,3,function(t){return Math.pow(Math.sin(Math.PI*Math.pow(t*.62+.02,.6)),.8)});oval(g,x,y-65,9,3,O);oval(g,x,y-65,8,2,'#d8b078');oval(g,x-1,y-65,5,1,'#f0d4a0');R(g,x-1,y-65,2,1,'#a87a48');
   },function(z,g){var x=z[0]-15,y=z[1]+1;umrissen(g,x-11,y-24,22,26,function(q){zypresse(q,x+2,y-1,19,6,5,function(t){return 1-t*.9},5)});R(g,x-9,y-11,19,12,O);for(var i=0;i<17;i++)for(var j=0;j<10;j+=2)R(g,x-8+i,y-10+j,1,2,((i>>1)+(j>>1))&1?'#c09258':'#8a6236');R(g,x-9,y-11,19,2,O);R(g,x-8,y-11,17,1,'#e0b878');R(g,x+3,y-7,2,5,'#a02a1c')},{x:-26,y:-76,w:46,h:80}],
 [function(z,g){var x=z[0],y=z[1];stummel(g,x,y);zypresse(g,x,y,84,11,9,flamme,6)},function(z,g){var x=z[0],y=z[1];linie(g,x+17,y,x+8,y-46,O,3);linie(g,x+18,y,x+9,y-45,'#a87a48',1);R(g,x+4,y-48,9,3,O);R(g,x+5,y-47,7,1,'#d0a06a');      // Krücke vom Medicus
   tafel(g,x-1,y-24,[T('schnitt1'),T('schnitt2')],['#3a2818','#a02a1c'],'#efe2bc',12)},{x:-24,y:-102,w:48,h:106}],
 [function(z,g){var x=z[0],y=z[1];stummel(g,x,y);zypresse(g,x,y,92,12,5,flamme,-3)},function(z,g){var x=z[0],y=z[1],i;      // angekettet, sicher ist sicher
   for(i=0;i<3;i++){for(var j=0;j<20;j++){var yy=y-34-i*17+Math.round(Math.sin(j/19*Math.PI)*4);R(g,x-10+j,yy-1,1,4,O);R(g,x-10+j,yy,1,2,(j>>1)&1?STAHL[0]:STAHL[1])}}for(i=0;i<8;i++)R(g,x+3+i*1.6,y-8+Math.sin(i/8*Math.PI)*5,2,2,i&1?STAHL[0]:STAHL[3]);oval(g,x+17,y-4,6,6,O);oval(g,x+17,y-4,5,5,STAHL[3]);oval(g,x+15,y-6,2,2,STAHL[1]);R(g,x+14,y-7,1,1,STAHL[2]);tafel(g,x-1,y-24,[T('flucht1'),T('flucht2')],['#f5ecd0'],'#8e231d',14)},{x:-24,y:-108,w:50,h:112}],
 [function(z,g){var x=z[0],y=z[1];stummel(g,x,y);zypresse(g,x-4,y+1,70,8,13,flamme,-9);zypresse(g,x+3,y,96,9,17,flamme,5)},function(z,g){var x=z[0],y=z[1];oval(g,x-8,y-42,7,5,O);for(var i=0;i<14;i++)R(g,x-14+hs(i)*9,y-45+hs(i*3)*6,4,1,i&1?'#a87a48':'#6d4c32');R(g,x-12,y-47,7,3,O);R(g,x-11,y-47,5,3,STAHL[0]);R(g,x-11,y-47,3,1,STAHL[2])},{x:-24,y:-110,w:48,h:114}]      // zwei, die sich nicht riechen können; ein Nest mit Helm
].forEach(function(e,i){var z=ZL[i];if(!z)return;var m=e[2];bild({id:'sf1-zypresse-'+i,x:z[0]+m.x,y:z[1]+m.y,w:m.w,h:m.h,fy:z[1],fuss:{x:z[0]-8,y:z[1]-6,w:16,h:6}},[e[0].bind(null,z),e[1].bind(null,z)])});

// ══════ Bänke: Sitz und Lehne auf der alten Höhe, damit echte Figuren richtig sitzen ══════
var SI=Math.round(L4.MASS*.25),LE=Math.round(L4.MASS*.5);
function bankSchatten(g,x,y){al(g,.3,function(){oval(g,x+3,y,33,4,'#1d160c')})}
function sitz(g,x,y,F,s){for(var i=0;i<2;i++)brett(g,x-30+(i?1:0),y-SI-5+i*4,60-(i?3:0),3,F[i],s+i*4);R(g,x-29,y-SI+4,57,1,O)}
[function(g,x,y){      // Sargdeckel als Lehne, die Füße sind Sargfüße
  // Der Sarg steht hinter dem rechten Ende: links verdeckt der Aussichtsturm (GB11) die Bank
  umrissen(g,x+8,y-58,30,56,function(q){for(var i=0;i<54;i++){var u=i/53,h=u<.24?8+u/.24*5:13-(u-.24)/.76*4;for(var j=-Math.round(h);j<=h;j++)R(q,x+23+j,y-57+i,1,1,shade('#7a4a2c',(.86+.28*hs((j>>2)*3.1))*(j<-h+2?1.35:j>h-2?.66:1)))}});[T('sarg1'),T('sarg2'),T('sarg3'),T('sarg4')].forEach(function(z,i){klein(g,z,x+24,y-49+i*7,i<2?'#f3e2b8':'#f0b83a')});R(g,x+15,y-20,2,3,GOLD[0]);R(g,x+29,y-20,2,3,GOLD[0]);
  brett(g,x-29,y-LE-2,34,6,'#6d4428',8);[-27,22].forEach(function(o,i){R(g,x+o-1,y-SI,7,SI+1,O);R(g,x+o,y-SI,5,SI,i?'#5a3a2a':'#6d4c32');R(g,x+o,y-3,5,2,GOLD[1])});sitz(g,x,y,['#8a5a34','#6d4428'],3)},
 function(g,x,y){      // Das rechte Bein ist geliehen
  brett(g,x-28,y-LE-3,5,LE+3,'#6d4c32',4);R(g,x+20,y-LE-2,5,LE-8,O);R(g,x+21,y-LE-1,3,LE-10,'#7d5834');R(g,x+19,y-SI,7,5,O);R(g,x+20,y-SI,5,4,'#a8703c');R(g,x+20,y-SI+3,5,5,O);R(g,x+21,y-SI+4,3,4,'#d8a878');R(g,x+18,y-5,8,6,O);R(g,x+19,y-4,6,4,'#d8a878');R(g,x+18,y-1,9,2,'#7a4a24');R(g,x+19,y-3,6,1,'#7a4a24');
  tafel(g,x-2,y-LE-13,[T('bein1'),T('bein2')],['#2f1c0e','#a02a1c'],'#c4a06a',23,56);sitz(g,x,y,['#a07a4c','#8c6740'],11);brett(g,x-2,y-SI-6,13,4,'#4f7a8a',5)},
 function(g,x,y){      // Lehne: ein Ruder, Bein: ein Schildrest, Wartebank für die andere Bank
  brett(g,x-26,y-LE-6,4,LE+6,'#7d5834',6);oval(g,x+22,y-7,7,7,O);oval(g,x+22,y-7,6,6,'#3a5a8a');oval(g,x+22,y-7,3,3,GOLD[0]);R(g,x+15,y,15,2,O);R(g,x+20,y-LE-4,4,LE-6,O);R(g,x+21,y-LE-4,2,LE-7,'#8c6740');
  linie(g,x-31,y-LE+4,x+22,y-LE-1,O,4);linie(g,x-31,y-LE+5,x+22,y-LE,'#b98a54',2);umrissen(g,x+18,y-LE-6,16,11,function(q){oval(q,x+26,y-LE-1,7,4,'#b98a54');R(q,x+20,y-LE-3,10,1,'#e0b878')});tafel(g,x-17,y-LE-13,[T('warten1'),T('warten2')],['#f3e2b8','#ffd870'],'#3a5a4a',27);sitz(g,x,y,['#8c6740','#a07a4c'],17)}
].forEach(function(f,i){var b=B.baenke[i];if(!b)return;bild({id:'sf1-bank-'+i,x:b[0]-44,y:b[1]-60,w:84,h:65,fy:b[1],fuss:{x:b[0]-30,y:b[1]-10,w:60,h:10}},[function(g){bankSchatten(g,b[0],b[1]);f(g,b[0],b[1])}])});

// ══════ Anschlagtafel ══════
var TA=B.tafel,TH=Math.round(L4.MASS*1.25);
bild({id:'sf1-tafel',x:TA.x-36,y:TA.y-90,w:72,h:95,fy:TA.y,fuss:{x:TA.x-26,y:TA.y-8,w:52,h:8}},[function(g){var x=TA.x,y=TA.y,i,j;al(g,.3,function(){oval(g,x+6,y,32,4,'#1d160c')});pfosten(g,x-25,y-TH-6,y+1,5,3,1);
  pfosten(g,x+21,y-TH-6,y+1,4,6,-1);linie(g,x+17,y,x+22,y-20,O,4);linie(g,x+18,y,x+22,y-19,'#8c6740',2);R(g,x+19,y-24,9,4,O);seilQ(g,x+19,y-23,9);R(g,x-31,y-TH-1,62,37,O);for(i=0;i<5;i++)brett(g,x-30+(i&1),y-TH+i*7,60-(i&1)*2,6,['#7d5834','#8c6740','#6d4c32','#4f7a8a','#7d5834'][i],i*7+3)},
 function(g){var x=TA.x,y=TA.y-TH,r,i;for(r=0;r<3;r++)for(i=0;i<8;i++){var w=26+r*4,px=x-w+i*w/4+(r&1)*2,k=hs(r*9+i);if(k<.06)continue;R(g,px-1,y-16+r*4,w/4+1,6,O);R(g,px,y-15+r*4,w/4-1,4+(k*2|0),shade('#a8543a',.75+.45*k));R(g,px,y-15+r*4,w/4-1,1,'#d8886a')}      // Dächlein
  var s=T('tafel'),b=kleinB(s)+10;brett(g,x-b/2,y-25,b,10,'#27365a',9);klein(g,s,x+1,y-23,'#fbe39a')},
 function(g){var x=TA.x,y=TA.y-TH;[[-28,1,17,14,.1],[-9,0,15,18,.4],[8,3,20,12,.7],[-27,17,20,15,.2],[13,17,15,16,.9],[-5,20,16,13,.5]].forEach(function(p,j){R(g,x+p[0]-1,y+p[1]-1,p[2]+2,p[3]+2,O);R(g,x+p[0],y+p[1],p[2],p[3],['#efe2bc','#d8caa0','#f3ead0'][j%3]);R(g,x+p[0],y+p[1],p[2],1,'#fffbe6');for(var l=3;l<p[3]-2;l+=2)R(g,x+p[0]+2,y+p[1]+l,p[2]-4-hs(j*9+l)*6,1,'#a89468');R(g,x+p[0]+p[2]/2,y+p[1]-1,2,2,'#b8322a')});
  papier(g,x+4,y+5,[T('zettel1')],['#a02a1c']);papier(g,x-15,y+18,[T('zettel2'),T('zettel3')],['#3a2818','#a02a1c'])}]);

// ══════ Bewegtes: eigener kleiner Verwalter (nah höchstens GR.nah Teile, in der Übersicht nur die Krone) ══════
var TEILE=[],GR={nah:14},NAH=.7,vUhr=0,PROBEZ=null;
function nacht(){return G.nacht()}
function teil(o){var m0=o.male,p={id:'gl2-'+o.id,gross:!!o.gross,fps:o.fps,fern:o.fern||o.fps,rang:o.rang||0,zu:0,t:0,l:null};p.l=L4.leben({id:p.id,rect:o.rect,fps:1e-6,ebene:o.ebene||'sortiert',fy:o.fy,male:function(g,t){if(!p.zu)return;if(p.zu===2)p.t=t;m0(g,p.t)}});p.l.art='gelaende';TEILE.push(p);if(!vUhr)vUhr=root.setTimeout(takt,250);return p}
function verwalte(k){var fremd=!!k;k=k||L4.kamera();var nah=k.z>=NAH,w=k.cw/k.z/2,h=k.ch/k.z/2,n=0,L=TEILE.slice().sort(function(a,b){return b.gross-a.gross||a.rang-b.rang});
 L.forEach(function(p){var r=p.l.rect,alt=p.zu,da=!(r.x>k.x+w||r.x+r.w<k.x-w||r.y>k.y+h||r.y+r.h<k.y-h);p.zu=!nah&&!p.gross?0:da&&n<GR.nah?2:1;if(p.zu===2)n++;p.l.fps=p.zu===2?(nah?p.fps:p.fern):1e-6;if(!fremd&&(alt===0)!==(p.zu===0)&&L4.neuStelle)L4.neuStelle(r)});if(!fremd)E.bewegt=n;return n}
function takt(){vUhr=0;if(!L4.laeuft||L4.laeuft())verwalte();vUhr=root.setTimeout(takt,250)}
var render0=L4._render;if(render0)L4._render=function(g,o){if(!TEILE.length||!o||!o.cam)return render0(g,o);var d=o.dpr||1;verwalte({x:o.cam.x,y:o.cam.y,z:o.cam.z,cw:(o.bw||g.canvas.width)/d,ch:(o.bh||g.canvas.height)/d});try{return render0(g,o)}finally{verwalte(L4.kamera())}};
// Einzelbilder in einen Streifen vorzeichnen, dann abspielen. q = [x, y, w, h], male(g, k), folge(t) → Bild oder −1
function film(id,q,n,fps,fy,male,folge,o){o=o||{};var c=null,i;for(i=0;i<n;i++)(function(k){auftrag(function(){if(!c)c=blatt(q[2]*n,q[3]);var g=c.getContext('2d');g.save();g.beginPath();g.rect(k*q[2],0,q[2],q[3]);g.clip();g.translate(k*q[2]-q[0],-q[1]);male(g,k);g.restore()},{x:q[0],y:q[1],w:q[2],h:q[3]})})(i);
 teil({id:id,rang:o.rang,fps:fps,fy:fy,rect:{x:q[0],y:q[1],w:q[2],h:q[3]},male:function(g,t){if(!c)return;var k=folge(t);if(k>=0)g.drawImage(c,k*q[2],0,q[2],q[3],q[0],q[1],q[2],q[3])}})}
// Krone: eine Böe läuft von links nach rechts durch, jeder Zweig folgt nach seinem Gewicht. Ganze Punkte, damit nichts verschwimmt
function wind(t){return .55+.45*Math.sin(t*.31)*Math.sin(t*.13+1)}
var KR={x:BX-128,y:BY-214,w:190,h:118};
function zweigX(k,t){return Math.round((Math.sin(t*k.v*1.5+k.p-k.x*.02)*1.5+Math.sin(t*.42-1)*1.5)*wind(t)*(.45+k.hoch/170))}
function zweigY(k,t){return Math.round(Math.sin(t*k.v*1.1+k.p*1.7)*1.1*wind(t))}
teil({id:'krone',gross:true,fps:8,fern:2.5,fy:BY+.02,rect:KR,male:function(g,t){for(var i=0;i<KRONE.length;i++){var k=KRONE[i];if(k.c)g.drawImage(k.c,k.x+zweigX(k,t),k.y+zweigY(k,t))}}});
// Blätter: jedes hat seinen eigenen Fall und bleibt kurz liegen
teil({id:'blaetter',rang:2,fps:10,fy:BY+27.5,rect:{x:BX-122,y:BY-128,w:196,h:158},male:function(g,t){for(var i=0;i<7;i++){var d=6.3+i*1.37,u=(t+i*2.9)%d/d,n=Math.floor((t+i*2.9)/d),x0=BX-96+hs(i*5+n)*128,y1=BY+2+hs(i*3+n*7)*22,y0=BY-122+hs(n+i)*20;if(u>.92)continue;var f=Math.min(1,u/.7),x=x0+Math.sin(f*9+i)*7*(1-f*.3)+f*14,y=y0+(y1-y0)*f,k=f<1?Math.floor(t*4+i)&1:0;x=Math.round(x);y=Math.round(y);g.fillStyle='#2f3f28';g.fillRect(x,y+(k?0:1),k?2:4,k?4:2);g.fillStyle=i%3?OLV[3]:OLV[4];g.fillRect(x,y,k?1:4,k?3:1)}}});
// Sandalen des letzten Herausforderers am tiefsten Ast
film('sandale',[BX-114,BY-134,38,46],7,9,BY+.03,function(g,k){var a=(k-3)*.1,x=BX-98,y=BY-132;[[0,31],[9,20]].forEach(function(p,j){var ex=x+p[0]+Math.sin(a*(1+j*.4))*p[1],ey=y+Math.cos(a)*p[1];linie(g,x+j*8,y,ex,ey,O,2);linie(g,x+j*8,y,ex,ey,'#cdb27a',1);R(g,ex-3,ey,6,11,O);R(g,ex-2,ey+1,4,9,'#b0703c');R(g,ex-2,ey+1,1,9,'#dc9a5c');R(g,ex-2,ey+3,4,1,'#5a3018');R(g,ex-2,ey+6,4,1,'#5a3018')})},function(t){return Math.max(0,Math.min(6,Math.round(3+3.2*Math.sin(t*1.7)*(.35+.65*Math.abs(Math.sin(t*.23+.6))))))},{rang:1});
// Nachts öffnet der Baum die Augen, sieht sich um und blinzelt
teil({id:'augen',rang:0,fps:8,fy:BY+.04,rect:{x:BX-19,y:BY-75,w:32,h:15},male:function(g,t){if(!nacht())return;var u=t%7.3,auf=u<.16||u>.5&&u<.62?0:u<.24?.5:1,b=Math.round(Math.sin(t*.37)*2);if(!auf)return;AUGE.forEach(function(a,i){if(t%19>16&&i)return;var x=BX+a[0],y=BY+a[1],r=(a[3]-1)*auf;oval(g,x,y,a[2],r+.5,'#8a5a10');oval(g,x,y,a[2]-1,r,'#f0b83a');oval(g,x,y,1.5,Math.min(r,2),'#fff2b0');g.fillStyle='#140d08';g.fillRect(x-1+b,y-Math.floor(r*.7),2,Math.max(1,Math.floor(r*1.4)))})}});
// Efeu an der Mauer
[[466,46,5.5,0],[648,30,6.5,1],[950,60,7.5,2],[1240,54,8.5,3]].forEach(function(e,i){film('efeu'+i,[e[0]-10,NW-4,21,e[1]+6],8,[5,6,4,5][i],YI+.01+i*.001,function(g,k){ranke(g,e[0],NW-3,e[1]-3,e[2],k/8*TAU)},function(t){return Math.floor(t*[4,5,3.3,4.4][i]+i*2.3)%8},{rang:5+i})});
[[1118,40,9.5],[1557,36,10.5]].forEach(function(e,i){film('efeu-sued'+i,[e[0]-10,YS-HS+DI-5,21,e[1]+6],8,[5,4][i],MA.y1+.01+i*.001,function(g,k){ranke(g,e[0],YS-HS+DI-4,e[1]-3,e[2],k/8*TAU)},function(t){return Math.floor(t*[3.7,4.6][i]+i*3)%8},{rang:7+i})});
// Zettel an der Tafel: einer will weg
film('zettel',[TA.x+7,TA.y-TH+20,24,24],6,9,TA.y+.01,function(g,k){for(var i=0;i<17;i++){var d=i<3?0:Math.sin(i*.32+k*1.05)*(i-2)*.22*(k?1:0),x=TA.x+10+Math.round(d);R(g,x-1,TA.y-TH+22+i,18,1,O);R(g,x,TA.y-TH+22+i,16,1,k&&i>13?'#c4b184':'#f7f0da');if(i>3&&i<14&&i%2)R(g,x+2,TA.y-TH+22+i,11-hs(i)*4,1,'#a89468')}R(g,TA.x+9,TA.y-TH+38,18,1,O);R(g,TA.x+17,TA.y-TH+21,2,2,'#b8322a')},function(t){var u=t%6.7;return u<3.4?1+Math.floor(t*8)%5:0},{rang:3});
// Strohwache auf der Westmauer schwankt, nachts brennt ihre Laterne
(function(){var x=MA.x0+DI/2-1,y=YI-HN+52;film('strohwache',[x-13,y-40,28,42],3,4,YI+119.5,function(g,k){strohwache(g,x,y,k===2?3:k)},function(t){var u=t%8.1;return u<2.4?[0,1,0,2][Math.floor(u*3.3)%4]:0},{rang:6});
 teil({id:'laterne',rang:4,fps:6,fy:YI+119.6,rect:{x:MA.x0+DI/2-8,y:YI-HN+18,w:36,h:40},male:function(g,t){if(!nacht())return;var a=g.globalAlpha,f=.8+.2*Math.sin(t*7.1)*Math.sin(t*3.3),cx=MA.x0+DI/2+9,cy=YI-HN+38;g.globalAlpha=a*.16*f;oval(g,cx,cy,17,17,'#ffc050');oval(g,cx,cy,11,11,'#ffc050');g.globalAlpha=a;R(g,cx-2,cy-3,5,7,'#e8a03a');R(g,cx-1,cy-1+(Math.floor(t*6)&1),2,4,'#fff0b0')}})})();
// Nachts wird weitergegraben: ein Stein im mittleren Loch ruckt heraus, fällt fast und wird wieder hineingezogen
film('graeber',[142-9,142-34,18,16],7,8,YI+.02,function(g,k){var d=[0,1,2,4,5,3,1][k],x=142,y=142-28;if(!k)return;R(g,x-6,y-3,12,8,'#0c0806');if(k>2)R(g,x-4,y-2,7,5,'#f0a83c');R(g,x-6-0,y-3+d,12,7,O);stein(g,x-5,y-2+d,10,5,'#c07a58',.5);if(k>3){R(g,x+3,y+6+d,2,2,'#d8cbb0');R(g,x-5,y+7,1,1,'#d8cbb0')}},function(t){if(!nacht())return -1;var u=t%9.2;return u<3?Math.min(4,1+Math.floor(u*1.4)+(Math.floor(u*8)&1&&u<2?-1:0)):u<5.5?4:u<5.8?5:u<6.1?6:0},{rang:2});
// Pilze am Mauerfuß und im Steinkranz leuchten nachts
var PILZ=[[486,143],[492,144],[958,143],[976,144],[1518,144],[BX-34,BY+23],[BX-28,BY+25],[BX+16,BY+26]];
function pilze(id,L,fy,ph){var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;L.forEach(function(p){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});teil({id:id,rang:9,fps:3,fy:fy,rect:{x:x0-8,y:y0-12,w:x1-x0+16,h:y1-y0+15},male:function(g,t){var n=nacht();L.forEach(function(p,i){var h=4+(i%2)*2;if(n){var a=g.globalAlpha;g.globalAlpha=a*(.16+.1*Math.sin(t*1.3+i*2+ph));oval(g,p[0],p[1]-h,7,6,'#6af0c8');g.globalAlpha=a}g.fillStyle=O;g.fillRect(p[0]-4,p[1]-h-2,8,4);g.fillRect(p[0]-2,p[1]-h,4,h+1);g.fillStyle=n?'#e8fff4':'#efe6cc';g.fillRect(p[0]-1,p[1]-h+1,2,h-1);g.fillStyle=n?'#6af0c8':'#a8543a';g.fillRect(p[0]-3,p[1]-h-1,6,2);g.fillStyle=n?'#d8fff0':'#e8a888';g.fillRect(p[0]-2,p[1]-h-1,2,1)})}})}
pilze('pilze0',PILZ.slice(0,2),YI+.03,0);pilze('pilze1',PILZ.slice(2,4),YI+.031,1);pilze('pilze2',PILZ.slice(4,5),YI+.032,2);pilze('pilze3',PILZ.slice(5),BY+27.2,3);

// ══════ Bäume, Büsche und Felsen im Boden: je Eintrag eigene Art, Form und Streuzahl. Jede Art wird einmal auf eine eigene Leinwand gemalt und nach dem Backen wieder freigegeben ══════
var GRUENE=[['#16240f','#2f4a22','#4b7030','#74994a','#a3c066'],['#1a2618','#36503a','#567752','#83a26c','#b4c890'],['#22260e','#4a5220','#737c30','#a3a848','#d0cc6e'],['#1a2410','#3c5426','#628038','#93ab52','#c8d47a'],['#2a1a10','#5c3a1c','#8c5a26','#ba8238','#e0b25a']];
var LAGER={},frei=0;
function ausLager(k,x0,y0,w,h,male){return function*(g,q){var c=LAGER[k],r;if(!c){c=L4._leinwand(w,h);var p=c.getContext('2d');p.imageSmoothingEnabled=false;p.translate(-x0,-y0);r=male(p,q);if(r&&r.next)yield* r;LAGER[k]=c}g.drawImage(c,x0,y0);if(!frei)frei=root.setTimeout(function(){frei=0;for(var n in LAGER)LAGER[n].width=0;LAGER={}},9000)}}
// Stammfuß: läuft unten breit aus statt rund zu enden
function fuss(g,x,y,r,H,s){for(var i=0;i<9;i++){var u=i/8,l=Math.round(r*(1+u*u*(.9+.5*hs(s)))),e=Math.round(r*(1+u*u*(.9+.5*hs(s+1)))),yy=y-6+i;if(i===8){for(var j=-l;j<=e;j++)if(hs(s+(j>>1))>.4)R(g,x+j,yy,1,1,O);continue}R(g,x-l-1,yy,l+e+3,1,O);R(g,x-l,yy,l+e+1,1,H[0]);R(g,x-l+1,yy,l,1,H[1]);R(g,x-l+1,yy,Math.max(1,l*.35),1,H[2]);R(g,x+e*.5,yy,Math.max(1,e*.5),1,H[3]);if(i>3){R(g,x-r*.3,yy,1,1,H[3]);R(g,x+r*.2,yy,1,1,H[3])}}}
var FUSS={eiche:6,pinie:4,oliv:6,tot:6,feige:7,weide:6,lorbeer:4},GRAU=['#8a8274','#a8a090','#ccc4b0','#565044'];
var ART={
 eiche:function*(g,x,y,s,n){var P=GRUENE[n%4];rohr(g,[[x,y,6*s],[x-2*s,y-20*s,5*s],[x-1,y-38*s,4*s]],RINDE,n);rohr(g,[[x,y-24*s,3*s],[x+16*s,y-42*s,2*s]],RINDE,n+1);rohr(g,[[x-2,y-26*s,3*s],[x-17*s,y-40*s,2*s]],RINDE,n+2);for(var i=0;i<6;i++)yield* laub(g,x+[0,-18,17,-9,11,0][i]*s+(hs(n+i)-.5)*8,y-[64,50,48,40,38,52][i]*s,(15+hs(n*3+i)*6)*s,(10+hs(n+i*3)*4)*s,P,n*7+i*13,{art:1})},
 pinie:function*(g,x,y,s,n){var k=(hs(n)-.5)*14;rohr(g,[[x,y,4*s],[x+k*.4,y-26*s,3*s],[x+k,y-52*s,2.5*s]],['#7a5238','#9a6c4a','#c08a60','#4a2e20'],n);[[-16,-50],[15,-54]].forEach(function(p){rohr(g,[[x+k*.7,y-38*s,2*s],[x+k+p[0]*s,y+p[1]*s,1]],RINDE,n+p[0])});for(var i=0;i<5;i++)yield* laub(g,x+k+[-19,19,0,-9,10][i]*s,y-[56,58,68,62,60][i]*s,(15+hs(n+i)*4)*s,(6+hs(n*2+i)*2)*s,GRUENE[0],n*5+i*11,{art:2})},
 oliv:function*(g,x,y,s,n){rohr(g,[[x+2,y,6*s],[x-4*s,y-14*s,5*s],[x+3*s,y-28*s,3*s],[x+1,y-40*s,2*s]],RINDE,n);rohr(g,[[x-3*s,y-14*s,3*s],[x-15*s,y-32*s,2*s]],RINDE,n+3);for(var i=0;i<5;i++)yield* laub(g,x+[-15,13,-2,4,-20][i]*s,y-[42,40,54,36,34][i]*s,(14+hs(n+i)*5)*s,(9+hs(n*2+i)*3)*s,OLV,n*3+i*17,{frucht:i%2?['#3a2440',2]:null})},
 tot:function*(g,x,y,s,n){rohr(g,[[x,y,6*s],[x+3*s,y-22*s,5*s],[x-1*s,y-40*s,3*s],[x+4*s,y-66*s,1]],['#8a8274','#a8a090','#ccc4b0','#565044'],n);[[2,-24,18,-44,20,-60],[1,-34,-16,-48,-22,-64],[0,-44,10,-56,18,-70],[2,-16,-12,-26,-22,-28]].forEach(function(p,i){rohr(g,[[x+p[0]*s,y+p[1]*s,3*s],[x+p[2]*s,y+p[3]*s,1.6*s],[x+p[4]*s,y+p[5]*s,.6]],['#8a8274','#a8a090','#ccc4b0','#565044'],n+i)});yield* laub(g,x+20*s,y-61*s,6*s,4*s,GRUENE[4],n)},      // ein letztes Büschel
 feige:function*(g,x,y,s,n){for(var i=0;i<4;i++)rohr(g,[[x+(i-1.5)*3*s,y,3*s],[x+(i-1.5)*13*s,y-26*s,2*s],[x+(i-1.5)*17*s,y-44*s,1]],['#8a8474','#a8a28e','#c8c2aa','#5a5444'],n+i);for(i=0;i<6;i++)yield* laub(g,x+[-24,24,-9,12,0,-2][i]*s,y-[38,40,54,52,36,62][i]*s,(12+hs(n+i)*5)*s,(10+hs(n*2+i)*4)*s,GRUENE[3],n*9+i*7,{art:1,frucht:i%2?['#6a2a5a',3]:null})},
 weide:function*(g,x,y,s,n){rohr(g,[[x,y,6*s],[x+4*s,y-24*s,5*s],[x,y-48*s,3*s]],RINDE,n);yield* laub(g,x,y-56*s,24*s,12*s,GRUENE[2],n);for(var i=0;i<26;i++){var u=(i%13)/12*2-1,px=x+u*28*s,l=(26+hs(n+i)*24)*s*(1-Math.abs(u)*.2),y0=y-(60-Math.abs(u)*14)*s;for(var j=0;j<l;j+=2){var w=Math.sin(j*.12+i)*1.5;R(g,px+w-1,y0+j,4,2,GRUENE[2][0]);R(g,px+w,y0+j,2,2,GRUENE[2][i<13?1+(j>>1&1):2+(j>>1&1)])}}},
 lorbeer:function*(g,x,y,s,n){rohr(g,[[x,y,4*s],[x,y-20*s,3*s]],RINDE,n);for(var i=0;i<6;i++)yield* laub(g,x+(hs(n+i)-.5)*6*s,y-(16+i*11)*s,(15-i*1.9)*s,(9-i*.5)*s,GRUENE[1],n+i*19,{art:1})},
 zyp:function(g,x,y,s,n){stummel(g,x,y);var d=hs(n);zypresse(g,x,y,(d>.6?104:80+d*20)*s,(9+hs(n*2)*5)*s,n,d<.3?function(t){return flamme(t)*(1-.35*Math.sin(t*9))}:flamme,(hs(n*5)-.5)*14)}
};
var FOLGE={baum:['eiche','feige','pinie','weide'],oliv:['oliv','tot','lorbeer','pinie']},zahl={baum:0,oliv:0};
// Büsche: Ginster, Lavendel, Farn, Dorn, Beere, Horst, Oleander; sieben Arten, jede Pflanze anders
function busch(g,q){var x=Math.round(q.x),y=Math.round(q.y),s=q.s||1,a=(hs(s*1.31)*7)|0,f=q.aussen?.86:1,i,k,C=function(c){return shade(c,f)};al(g,.22,function(){oval(g,x+1,y+3,8,2,'#1d160c')});
 if(a===2){for(i=0;i<9;i++){k=(i-4)/4;for(var j=0;j<8;j++){var px=x+k*j*(1+Math.abs(k)*.3),py=y+2-Math.sin(j/8*2.2)*8*(1-Math.abs(k)*.35);R(g,px,py,1,2,C(j&1?'#4f7a30':'#6f9b40'));if(j>2)R(g,px+(k<0?-1:1),py+1,1,1,C('#3a5f2a'))}}return}
 if(a===5){for(i=0;i<16;i++){k=hs(s+i*3);linie(g,x+(k-.5)*6,y+3,x+(k-.5)*18,y-3-hs(s+i)*8,C(['#a89a4c','#c8b868','#7f8a3c'][i%3]),1)}return}
 if(a===3){for(i=0;i<11;i++){k=hs(s+i*3)*TAU;linie(g,x,y,x+Math.cos(k)*9,y-3+Math.sin(k)*5,C(i&1?'#6a5a44':'#4f4232'),1)}for(i=0;i<9;i++)R(g,x+(hs(s+i)-.5)*15,y-3+(hs(s+i*5)-.5)*9,2,1,C('#7f8a4c'));return}
 var P=a===0?['#3a3a14','#5d6b2e','#8f9a3a']:a===1?['#2c3a34','#4f6a58','#7f9a7c']:a===4?['#1f3018','#36542a','#547a38']:['#22341c','#3f6030','#6a8a44'];for(i=0;i<5;i++)oval(g,x+(hs(s+i)-.5)*10,y-1+(hs(s+i*2)-.5)*4,3+hs(s+i*3)*2.4,3+hs(s+i*4),C(P[0]));for(i=0;i<26;i++){k=hs(s+i*1.7);R(g,x-7+k*13,y-5+hs(s+i*2.9)*8,2,1,C(P[hs(s+i)>.45?2:1]))}
 var F=[['#f0d23a','#fbec8a'],['#8a6ac0','#c0a4e4'],0,0,['#c4302a','#f08070'],0,['#e0688a','#f8b0c4']][a];for(i=0;i<(a===1?11:8);i++){k=hs(s+i*4.1);var bx=x-7+k*13,by=y-6+hs(s+i*6.3)*7;R(g,bx,by,a===4?2:1,a===1?3:2,C(F[0]));R(g,bx,by,1,1,C(F[1]))}}
// Felsen: gebrochene Kanten, helle Deckfläche, Moos; Größe und Umriss aus der Streuzahl
function fels(g,x,y,s,gr,f){f=f||1;var w=Math.round(9*gr+hs(s)*7*gr),h=Math.round(7*gr+hs(s*3)*6*gr),T1=['#8f8a7a','#7c8088','#9a8c70'][(hs(s*7)*3)|0];al(g,.26,function(){oval(g,x+3,y+1,w+3,3,'#1d160c')});umrissen(g,x-w-1,y-h-1,2*w+3,h+4,function(q){for(var i=0;i<=h;i++){var t=i/h,b=w*(.42+.58*Math.pow(t,.55))+Math.sin(i*.9+s)*1.3,o=(hs(s*5)-.5)*w*.5*(1-t);for(var j=-Math.round(b);j<=b;j++){var u=j/b,z=(u+(1-t)*.35)<-.2?1.14:u<.42?.94:.68;if(t<.28)z=1.3;R(q,x+o+j,y-h+i,1,1,shade(T1,z*f*(.95+.1*hs(j*3+i*7+s))))}}});
 linie(g,x-w*.2,y-h*.75,x-w*.05,y-h*.1,shade(T1,.5),1);linie(g,x+w*.35,y-h*.6,x+w*.5,y-1,shade(T1,.45),1);for(var i=0;i<w;i++){var k=hs(s+i*2.3);if(k>.5)R(g,x-w*.7+i*1.2,y-h*(.95-k*.25),2,1+k*2,MOOS[(k*2.99)|0])}halme(g,x-w+1,y+2,s,2);halme(g,x+w,y+2,s+3,3)}
B.dekoListe.forEach(function(q,i){if(q.male)return;var x=q.x,y=q.y,s=q.sk||1,n=q.s||i;
 if(q.t==='baum'||q.t==='oliv'||q.t==='zyp'){if(y>1990&&x>1300)s=Math.min(s,.62);   // vor der Koppel: der Marktboden liegt über allem, was höher ragt
  var a=q.t==='zyp'?'zyp':FOLGE[q.t][zahl[q.t]++%4],m=ART[a],w=q.t==='zyp'?26:54*s+6,h=q.t==='zyp'?112*s+8:92*s+8;q.x0=Math.floor(x-w);q.x1=Math.ceil(x+w);q.y0=Math.floor(y-h);q.y1=y+14;
  q.male=ausLager('b'+i,q.x0,q.y0,q.x1-q.x0,q.y1-q.y0,function*(g){al(g,.28,function(){oval(g,x+(a==='zyp'?16:24)*s,y+2,(a==='zyp'?18:30)*s,(a==='zyp'?5:8)*s,'#1d160c')});var r=m(g,x,y,s,n);if(r&&r.next)yield* r;if(FUSS[a])fuss(g,x+(a==='oliv'?2*s:0),y+FUSS[a]*s-1,FUSS[a]*s,a==='tot'||a==='feige'?GRAU:a==='pinie'?['#7a5238','#9a6c4a','#c08a60','#4a2e20']:RINDE,n)})}
 else if(q.t==='fels'){q.x0=x-24;q.x1=x+26;q.y0=y-22;q.y1=y+9;q.male=ausLager('f'+i,Math.floor(q.x0),Math.floor(q.y0),52,34,function(g){fels(g,Math.round(x),Math.round(y+3),n,.62+hs(n*1.9)*.5,.92)})}
 else if(q.t==='busch'){q.x0=x-12;q.x1=x+12;q.y0=y-13;q.y1=y+7;q.male=busch}});
// Große Büsche und Felsen am Mauerfuß und draußen, damit die Mauer nicht wie hingestellt aussieht
[[91,262,1],[95,356,.8],[93,1128,1.1],[91,1296,.9],[1511,268,1],[1514,428,.9],[1511,662,.8],[1509,1186,1.1],[1512,1290,.8],[54,1379,1.1],[212,1374,.8],[476,1376,1],[612,1381,.8],[986,1379,1.1],[1096,1376,.8],[1300,1378,1],[1394,1382,.8],[1562,1378,1.1],
 [8,176,1.2],[30,318,.8],[12,540,1.1],[28,716,.9],[6,812,1],[26,1060,1.2],[8,1128,.9],[30,1330,1],[1593,158,1.1],[1576,432,.8],[1592,622,1.2],[1578,846,.8],[1593,1012,1],[1577,1180,.9],[1590,1338,1.2],[12,1420,1],[1590,1430,.9],[230,2036,1.1],[560,2040,.9],[960,2041,1.1],[1200,2038,.8]
].forEach(function(p,i){var x=p[0],y=p[1],s=p[2],stein1=i%6===4,a=i%3,P=GRUENE[(i*3+1)%4];deko(x-26,y-30,x+28,y+7,ausLager('g'+i,x-26,y-30,54,37,function*(g){if(stein1){fels(g,x,y+2,i*7+1,.8*s,.95);return}al(g,.28,function(){oval(g,x+5,y+2,17*s,4,'#1d160c')});linie(g,x,y+1,x-3,y-8,O,3);linie(g,x+3,y+1,x+7,y-7,O,3);
  yield* laub(g,x-7*s,y-8*s,10*s,7*s,P,i*17,{art:a});yield* laub(g,x+8*s,y-9*s,9*s,6*s,P,i*17+5,{art:a,frucht:i%4===1?['#c4302a',5,'#ffb0a0']:i%4===2?['#e0688a',6,'#fcd0dc']:null});yield* laub(g,x,y-15*s,9*s,6*s,P,i*17+9,{art:a,frucht:i%4===2?['#e0688a',4,'#fcd0dc']:null})}))});
B.dekoListe.sort(function(a,b){return a.y1-b.y1});
// Ganz unten auf der Karte
bild({id:'gl2-fels',x:300,y:1998,w:84,h:48,fy:2042,fuss:{x:320,y:2036,w:44,h:6}},[function(g){fels(g,344,2040,5,1.9,1);tafel(g,342,2022,[T('fels')],['#f3e2b8'],'#6d4c32',9)}]);
// Ein Busch am Ende des Tunnels. Niemand da
var BU=[1431,1386];function buschMann(g,k){var x=BU[0],y=BU[1],d=[0,-1,1,-1,0][k];al(g,.28,function(){oval(g,x+4,y,24,4,'#1d160c')});laubGanz(g,x-12+d,y-9,13,9,GRUENE[0],71,{art:1});laubGanz(g,x+12-d,y-10,12,8,GRUENE[0],75,{art:1});laubGanz(g,x+d,y-18,14,9,GRUENE[0],79,{art:1});R(g,x-19,y-3,7,4,O);R(g,x-18,y-3,5,2,'#b0703c');R(g,x+12,y-3,7,4,O);R(g,x+13,y-3,5,2,'#b0703c')}
function zettelBusch(g,h){papier(g,BU[0]+2,BU[1]-16-h,[T('niemand')],['#3a2818'])}
bild({id:'gl2-busch',x:BU[0]-32,y:BU[1]-34,w:66,h:40,fy:BU[1],fuss:{x:BU[0]-20,y:BU[1]-6,w:40,h:6}},[function(g){buschMann(g,0);zettelBusch(g,0)}]);
film('busch-ruckelt',[BU[0]-32,BU[1]-38,66,44],5,11,BU[1]+.01,function(g,k){if(!k)return;buschMann(g,k);zettelBusch(g,k===4?2:k&1)},function(t){var u=t%11.7;return u>9&&u<10.3?1+Math.floor(t*11)%4:-1},{rang:4});

root.L4GEL={teile:function(){return TEILE},bilder:function(){return BILDER},texte:function(){return TX||{}},namen:NAMEN,verwalte:verwalte,mess:E,GRENZE:GR,zweig:function(i,t){return[zweigX(KRONE[i],t),zweigY(KRONE[i],t)]},zweige:KRONE.length,bereit:bereitP,
 speicher:function(){return BILDER.reduce(function(s,b){return s+(b.img?b.img.width*b.img.height*4:0)},E.bytes)}};

})(typeof self!=='undefined'?self:this);
