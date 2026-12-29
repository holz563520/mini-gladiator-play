// WAS DIE DATEI TUT: Der Tisch zum Annähen im Operationssaal (MEDICUS_FAHRPLAN.md, Schritt KH6a): self.L4KHTISCH, hängt sich mit L4KRANKENHAUS.anmelden('hall') an die Etage −2.
// · Tisch antippen: Empfänger → Stück → Spender (Werte des Glieds, Längenunterschied, Chancen) → Rückfrage mit Namen des Spenders → Do it. Dazu Nachnähen schiefer Glieder für 5.000 Gold.
//   Gerechnet und gebucht wird nur über AT3EINGRIFF (eingriff.js, KH3): info() und mache(). Hier steht keine Regel aus 1.0, nur ELTERN (was woran hängt), um Fehlendes zu benennen.
// · Szene nach dem OP-Film aus 1.0 (annaehen.js filmStep, stepFix): hingehen, hinlegen, Holzhammer, Säge, Tragen, Nähen, Ausgang (sitzt, schief, abgefallen mit Ratte). Erst wird gebucht, dann gespielt:
//   Verlassen, Neuladen oder Skip ändert nie etwas am Ergebnis. Die Liegenden sind die echten 1.0-Figuren (liegebild.js, KA.liegebild), davor und danach aus den echten Daten der Person gezeichnet.
// · Doktor und Valeria aus medicus-leute.png (NF3), dasselbe Bild wie oben, nicht kopiert. leute(false) räumt sie ab; ist Valeria woanders unterwegs, nimmt KH9a nur sie weg (l.weg). Fertige Szene im selben Raum: kein zweites Bild vom Saal.
// · oeffne(pid) springt aus der Krankenakte (KH4) direkt zum Empfänger. quelle({...}) ersetzt die Daten für Werkzeuge und Tests, film(o) spielt eine Szene ohne Buchung.
// · KH6c: Ab dem Hinlegen spielt kh-posse.js die Szene (Betäubung, Säge, Tragen, Nähen, Ausgang in wechselnden Nummern, Großaufnahmen, Geräusche); Stellen „KH6c“. Ohne sie (?kh6c=0, Ladefehler) läuft die Szene von hier wie bisher.
// Kosten: ohne Szene nur Tisch (Bild) und zwei Figuren mit 2 Bildern je Sekunde; alles Vorgezeichnete in L4U.leinwand, beim Verlassen der Etage frei. Nichts im Spielstand.
// Texte sprache/kh-tisch-en.json. Notausschalter ?kh6a=0, ?kh=0. Werkzeug tools/kh6a-tisch.cjs, Test tests/at3-kh6a.cjs.
// · The Exchange (TS8, TALENTSCOUT_FAHRPLAN.md), Stellen „TS8“: dritte Art am selben Tisch. Knopf in der Empfängerliste → Empfänger (wer ganz ist) → Stück → Spender → bei einem Arm: welche Waffe die Hand behält →
//   Rückfrage mit beiden Namen, die Warnung steht rot auf dem Knopf. Szene wie beim Annähen, dazu: Das eigene Glied des Empfängers wird abgesägt und fliegt in den Eimer (eigenSchritt), bevor das neue angenäht wird.
//   Texte sprache/kh-tausch-en.json, erst geladen, wenn die Art offen ist (AT3EINGRIFF.ARTEN.tausch: aus(), tor()). Notausschalter ?ts8=0, ?ts=0. Werkzeug tools/ts8-tisch.cjs, Test tests/at3-ts8-browser.cjs.
(function(root){
'use strict';
function pk7(u){var F=self.AT3FELDFIGUR;return F?F.pfad(u):u}/* PK7a (feldfigur.js): neue Köpfe und Körper */
var D=root.document,U=root.L4U,B=root.L4UBAU,Q=root.L4KRANKENHAUS,L4=root.L4;if(!U||!B||!Q||!L4)return;
var SUCHE=root.location&&root.location.search||'';if(/[?&](kh|kh1|kh3|kh6a)=0(?![0-9])/.test(SUCHE))return;
var TAUS=/[?&]ts8?=0(?![0-9])/.test(SUCHE),TT=null,TAN=false;      // TS8
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var P=Q.PLAETZE.hall.saal[0],X0=P.x,FY=288,OBEN=234,AY=251,LINKS=X0+60,RECHTS=X0+158,ORT='kh-saal-table',hs=B.hs,TX=null,SCHR='"AT3 Text",monospace';
var HOLZ=['#7a5a3e','#6b4d34','#4b3727','#9a7a52'],O='#1a110b',EISEN=['#5f686a','#a9b2b4','#e2e8e6'],BLUT=['#5a1712','#7a2018','#8f2a24','#c43a46'];
var ELTERN={lh:'lfa',rh:'rfa',lfa:'lua',rfa:'rua',lua:'ls',rua:'rs',ls:'chest',rs:'chest',lf:'lsh',rf:'rsh',lsh:'lt',rsh:'rt',lt:'belly',rt:'belly'};
// Schnittstellen am Liegenden (annaehen.js CUT, für 180 cm)
var CUT={ls:[-26,1],lua:[-25,3],lfa:[-20,7],lh:[-14,10],rs:[-28,-9],rua:[-28,-11],rfa:[-30,-18],rh:[-25,-15],lt:[-8,2],lsh:[-3,7],lf:[5,10],rt:[-8,-2],rsh:[2,-10],rf:[9,-7]};
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function linie(g,x0,y0,x1,y1,w,c){var n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(var i=0;i<=n;i++)R(g,x0+(x1-x0)*i/n-w/2,y0+(y1-y0)*i/n-w/2,w,w,c)}
function ESC(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fuell(s,o){return String(s).replace(/\{(\w+)\}/g,function(a,k){return o[k]!=null?o[k]:a})}
function wahl(a){return a[Math.floor(Math.random()*a.length)]}      // nur Sprüche und Teilchen
function vorname(n){return String(n||'').split(' ')[0]||'He'}
function lerp(a,b,k){return a+(b-a)*k}
function weich(v){v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
function bein(w){return/^[lr](t|sh|f)$/.test(w)}

// ══════ Quelle: Spiel (AT3EINGRIFF über beide Kerne) oder Werkzeug ══════
var QU=null;
function S(){return root.AT3SPIEL}
function per(){var G=S()&&S().glad;return G&&G.per||{}}
function skriptEin(){if(root.AT3EINGRIFF)return Promise.resolve(root.AT3EINGRIFF);return new Promise(function(ok,nein){var s=D.createElement('script');s.src=BASIS+'../../eingriff.js'+(V?'?v='+V:'');s.onload=function(){root.AT3EINGRIFF?ok(root.AT3EINGRIFF):nein(new Error('eingriff.js'))};s.onerror=function(){nein(new Error('eingriff.js'))};D.head.appendChild(s)})}
var SPIEL={
 liste:function(){var id=Object.keys(per())[0],K=S()&&S().kern&&S().kern();if(!id||!K)return Promise.resolve([]);return K.glaDaten({eingriff:{art:'annaehen',pids:[+id]}}).then(function(d){return d?d.liste:[]})},
 info:function(o){return skriptEin().then(function(E){return E.info(o)})},
 mache:function(o){return skriptEin().then(function(E){return E.mache(o)})},
 person:function(pid){return S().kern().glaDaten({person:pid}).then(function(r){if(!r||!r.g)throw new Error('gone');return r.g})},
 liegebild:function(w){return S().lf.anschluss().then(function(KA){return KA.liegebild(w,'',S().lf.V)})}};
function q(){return QU||SPIEL}

// ══════ Tisch ══════ zwei Metzgertische aneinandergeschoben, keiner passt zum anderen
function tischMalen(g){var i,x;g.translate(-(X0-2),-(OBEN-6));R(g,X0+4,FY-3,190,5,'rgba(0,0,0,.45)');
 [[X0,96,HOLZ[0],HOLZ[1]],[X0+100,94,'#83684a','#6f563b']].forEach(function(t,n){var a=t[0],w=t[1],y=OBEN+n;
  [a+3,a+w-9].forEach(function(b){R(g,b,y+30,6,FY-y-30,O);R(g,b+1,y+30,4,FY-y-31,HOLZ[2]);R(g,b+1,y+30,1,FY-y-31,HOLZ[1])});R(g,a+9,FY-10,w-18,4,O);R(g,a+9,FY-9,w-18,2,HOLZ[2]);
  R(g,a-1,y-1,w+2,38,O);R(g,a,y,w,28,t[2]);for(i=0;i<5;i++)R(g,a,y+5+i*5,w,1,t[3]);R(g,a,y,w,1,HOLZ[3]);for(i=0;i<26;i++)R(g,a+2+hs(i,n,11)*(w-12),y+2+hs(i,n,12)*24,3+hs(i,n,13)*6,1,i%3?t[3]:HOLZ[2]);      // Kerben vom Zielen
  R(g,a,y+28,w,8,'#5b4330');R(g,a,y+28,w,1,'#8a6a46');R(g,a,y+35,w,1,HOLZ[2]);
  for(i=0;i<11;i++){x=a+8+hs(i,n,21)*(w-22);R(g,x,y+3+hs(i,n,22)*21,3+hs(i,n,23)*9,2+hs(i,n,24)*3,BLUT[i%2])}for(i=0;i<5;i++)R(g,a+10+hs(i,n,25)*(w-20),y+28,2,3+hs(i,n,26)*7,BLUT[1+(i&1)]);
  var z=root.L4MARKT&&root.L4MARKT.werk,s=n?TX.schildR:TX.schildL;if(z){var b=z.kleinB(s)+8;R(g,a+w/2-b/2,y+29,b,9,O);R(g,a+w/2-b/2+1,y+30,b-2,7,n?'#cbb583':'#d8caa0');z.klein(g,s,a+Math.round(w/2),y+31,n?'#2f4a26':'#7a2018')}});
 R(g,X0+95,OBEN+2,6,33,'#0c0807');R(g,X0+95,OBEN+12,6,3,EISEN[0]);R(g,X0+95,OBEN+22,6,3,EISEN[0]);      // Spalt, mit zwei Klammern gehalten
 R(g,X0+96,FY-14,4,2,BLUT[1])}
function ding(){// Eimer unter der Gebeseite, Werkzeug an der Wand gehört KH1
 var x=X0+40,y=FY+2;K.bild({id:'kh-tisch-eimer',x:x-2,y:y-20,w:26,h:23,fy:y,fuss:{x:x,y:y-6,w:20,h:6},male:function(g){g.translate(-(x-2),-(y-20));R(g,x-1,y-2,23,3,'rgba(0,0,0,.4)');R(g,x,y-14,20,14,O);R(g,x+1,y-13,18,12,'#6b5a44');R(g,x+1,y-13,18,2,'#8a7558');R(g,x+2,y-11,16,2,'#4a1a16');R(g,x+1,y-5,18,1,'#3a2c20');R(g,x+5,y-18,4,7,O);R(g,x+6,y-17,2,6,'#d8b48a');R(g,x+12,y-16,3,5,O);R(g,x+13,y-15,1,4,'#8a5a3a')}})}

// ══════ Doktor und Valeria ══════
var K=null,LAUF=0,DOK=null,VAL=null,MIT=true,PNG=null,uhr=0,SZ=null,F=null,WARTE=false;
// KH6c: die Posse. PO() = geladen und bereit; POSSE = spielt gerade (dann sind die stehenden Bilder von Doktor und Valeria ausgeblendet)
var POSSE=null,PODA=false,RUHT=false;
function posseLaden(){if(/[?&]kh6c=0(?![0-9])/.test(SUCHE)||PODA)return;function da(){if(root.L4KHPOSSE)root.L4KHPOSSE.bereit.then(function(x){PODA=!!x})}if(root.L4KHPOSSE){da();return}var s=D.createElement('script');s.src=BASIS+'kh-posse.js'+(V?'?v='+V:'');s.onload=da;s.onerror=function(){if(root.console)console.warn('KH6c: kh-posse.js')};D.head.appendChild(s)}
function posseAn(o){POSSE=null;if(!PODA)return;var KV=root.L4KHVALERIA;if(MIT!==false||KV){if(KV&&!RUHT){RUHT=true;KV.pause(true)}MIT=true;leutAn();if(DOK)DOK.ziel=X0+98}      // KH9a ruht: Beide spielen hier mit, auch wenn sie gerade woanders war
 var P2=root.L4KHPOSSE,v=VAL&&!VAL.l.weg?{x:VAL.x,fy:VAL.fy}:null;
 if(P2.start({K:K,X0:X0,FY:FY,OBEN:OBEN,AY:AY,F:F,SZ:SZ,valeria:v,haut:(o.don||o.rec).haut,haut2:o.rec.haut,schnitt:schnitt,einmal:einmal,zeile:zeile,sagDok:sagDok,sagVal:sagVal,sagLieg:sagLieg,wort:wortbild,blut:blut,warte:function(a,k){return warteAuf(a,k,.03)}})){POSSE=P2;if(WBL)K.leben(WBL)}}
function posseAus(){if(POSSE){POSSE.ende();POSSE=null}if(RUHT){RUHT=false;if(root.L4KHVALERIA)root.L4KHVALERIA.pause(false)}}
var BLATT={fw:48,fh:94,ax:24,ay:86};
function blatt(){var N=root.L4NPC,p=N&&N.personen?N.personen().filter(function(x){return x.id==='medicus'&&x.bild&&x.bild.img&&x.spec.blatt})[0]:null;if(p)return p.bild.img;
 if(!PNG){PNG=new root.Image();PNG.onload=function(){PNG.da=1;if(K)K.neuZeichnen()};PNG.src=pk7(BASIS+'../medicus-leute.png'+(V?'?v='+V:''))}return PNG.da?PNG:null}
function leutAn(){if(!MIT||DOK)return;function l(id,x,fy,z){var p={x:x,ziel:x,fy:fy,z:z,dir:1,pose:'stehen',ph:0};p.l=K.leben({id:'kh-tisch-'+id,rect:{x:x-24,y:fy-86,w:48,h:92},fps:2,ebene:'sortiert',fy:fy,male:function(g,t){if(POSSE)return;if(KH6D&&PODA&&root.L4KHPOSSE.neu()){root.L4KHPOSSE.steht(g,id,p,uhr);return}var b=blatt();if(!b)return;var c=p.pose==='gehen'?Math.floor(p.ph)%8:p.pose==='hammer'?18+(uhr*6.4|0)%4:p.pose==='winken'?14+(uhr*7.6|0)%4:p.pose==='schauen'?12+(t|0)%2:8+Math.floor(t*2)%4;
  g.drawImage(b,c*BLATT.fw,(p.z+(p.dir<0?1:0))*BLATT.fh,BLATT.fw,BLATT.fh,Math.round(p.x)-BLATT.ax,p.fy-BLATT.ay,BLATT.fw,BLATT.fh)}});return p}
 DOK=l('doktor',X0+96,262,0);VAL=l('valeria',X0+208,300,2);VAL.dir=-1;DOK.hoch=-7}
function leutWeg(){[DOK,VAL].forEach(function(p){if(p&&K)K.entferne(p.l.id)});DOK=VAL=null}
function gang(p,dt){if(!p)return;var d=p.ziel-p.x,v=34*dt;if(Math.abs(d)>.5){p.dir=d<0?-1:1;p.x+=Math.abs(d)<v?d:v*p.dir;p.ph+=dt*8;p.geht=1;p.pose='gehen'}else if(p.geht){p.geht=0;p.pose='stehen'}p.l.fps=F?15:p.geht?12:2;p.l.rect.x=Math.round(p.x)-24}

// ══════ Liegende, Säge, Nadel, Glied, Ratte: ein bewegtes Bild vor dem Tisch ══════
// SZ = {don, rec} je {pid, x, k, vor, nach, bild (vor|nach), weh, schlaf}, dazu Fäden und Flecken auf dem Tisch
// KH6d: neuer Pixelstil (at3/liege-neu.js): m = Weltpunkte je Bildpunkt, dazu Kopf, Schnittstellen und Winkel des angesetzten Glieds
var KH6D=!/[?&]kh6[cd]=0(?![0-9])/.test(SUCHE);
function gehBild(pid,g){return q().liegebild({id:pid,g:g,neu:'geht'}).then(function(r){if(!r.k){if(r.bild&&r.bild.close)r.bild.close();throw new Error('alt')}var c=U.leinwand(r.cw*r.n,r.ch*2);c.getContext('2d').drawImage(r.bild,0,0);if(r.bild.close)r.bild.close();return{bild:c,cw:r.cw,ch:r.ch,ax:r.ax,ay:r.ay,k:r.k}})}
function blattAus(r){var c=U.leinwand(r.cw*r.n,r.ch);c.getContext('2d').drawImage(r.bild,0,0);if(r.bild.close)r.bild.close();var b={c:c,cw:r.cw,ch:r.ch,ax:r.ax,ay:r.ay,k:r.k,m:r.m||1,kopf:r.kopf,cut:r.cut,wz:r.wz};if(r.glied){var d=U.leinwand(r.glied.w,r.glied.h);d.getContext('2d').drawImage(r.glied.bild,0,0);if(r.glied.bild.close)r.glied.bild.close();b.glied={c:d,w:r.glied.w,h:r.glied.h,ax:r.glied.ax,ay:r.glied.ay,m:r.m||0}}return b}
function blattFrei(b){if(b){b.c.width=b.c.height=0;if(b.glied)b.glied.c.width=b.glied.c.height=0}}
function liegBild(pid,g,glied){var l=LAUF;return q().liegebild({id:pid,g:g,glied:glied||null,neu:KH6D?1:0}).then(function(r){if(l!==LAUF||!K){if(r.bild&&r.bild.close)r.bild.close();throw new Error('weg')}return blattAus(r)})}
function schnitt(a,w){var c=CUT[w]||[0,0],b=a.vor||a.nach,k=b&&b.k||1;if(b&&b.cut&&b.cut[w])return{x:a.x+b.cut[w][0],y:AY+b.cut[w][1]};return{x:a.x+c[0]*k,y:AY+c[1]*k}}
// Lederriemen quer über Brust und Schenkel, mit Schnalle; wer sich windet, hat den unteren gesprengt
function riemen(g,x,m){x=Math.round(x/m)*m;var y0=Math.round((AY-9)/m)*m,y1=Math.round((AY+9)/m)*m;function F(a,b,w,h,c){g.fillStyle=c;g.fillRect(x+a*m,b,w*m,h)}F(-1,y0,5,y1-y0,'#1f130b');F(0,y0,3,y1-y0,'#6b4a2e');F(0,y0,1,y1-y0,'#4a321f');F(2,y0,1,y1-y0,'#8a6642');for(var y=y0+m;y<y1;y+=4*m)F(1,y,1,m,'#4a321f');F(-1,AY+m,5,4*m,'#1f130b');F(-1,AY+2*m,5,2*m,EISEN[1]);F(1,AY+2*m,1,2*m,'#1f130b')}
function liegerMalen(g,a,t){var b=a&&a.da&&(a.zeigt==='nach'?a.nach||a.vor:a.zeigt==='mitte'?a.mitte||a.vor:a.vor);if(!b)return;var c=a.weh?2+(Math.floor(t*9)%3):Math.floor(t*.8+a.x)&1;if(b.m!==1){g.imageSmoothingEnabled=false;var m=b.m;g.drawImage(b.c,c*b.cw,0,b.cw,b.ch,Math.round(a.x/m)*m-b.ax*m,Math.round(AY/m)*m-b.ay*m,b.cw*m,b.ch*m);riemen(g,a.x-15,m);if(!a.weh)riemen(g,a.x-1,m);return}
 g.drawImage(b.c,c*b.cw,0,b.cw,b.ch,a.x-b.ax,AY-b.ay,b.cw,b.ch);
 R(g,a.x-27,AY-8,2,13,O);R(g,a.x-26,AY-8,1,13,'#5a4028');if(!a.weh){R(g,a.x-6,AY-7,2,13,O);R(g,a.x-5,AY-7,1,13,'#5a4028')}}      // Riemen; wer sich windet, hat einen schon gesprengt
function gliedMalen(g,p,b){var A=root.L4POSSEFIG,m=b.m;if(A)A.setze(g,'glied',b.c,p.x,p.y,p.w,b.ax,b.ay);else{g.save();g.imageSmoothingEnabled=false;g.translate(p.x,p.y);g.rotate(p.w);g.drawImage(b.c,-b.ax*m,-b.ay*m,b.w*m,b.h*m);g.restore()}}
function szeneMalen(g,t){if(!SZ)return;var i,p;SZ.flecken.forEach(function(s){R(g,s[0],s[1],s[2],s[3],'#6e2621')});liegerMalen(g,SZ.don,t);liegerMalen(g,SZ.rec,t);
 if(SZ.naht&&!SZ.rec.weh)for(i=0;i<SZ.faeden;i++){p=SZ.naht;R(g,p.x+(i-3.5)*1.4,p.y+(i&1?1:-1),1,1,'#1a1010');R(g,p.x+(i-3.5)*1.4+1,p.y+(i&1?2:0),1,1,BLUT[3])}
 [SZ.eigen,SZ.glied].forEach(function(p){var b=p&&p.b;if(b&&b.m){gliedMalen(g,p,b);return}if(b){g.save();g.translate(Math.round(p.x),Math.round(p.y));g.rotate(p.w);g.drawImage(b.c,-b.ax,-b.ay);g.restore()}});      // TS8: eigen = das alte Glied auf dem Weg in den Eimer
 if(SZ.saege){p=SZ.saege;var o=Math.sin(uhr*22)*5;R(g,p.x-11+o,p.y-3,22,6,O);R(g,p.x-10+o,p.y-2,20,4,EISEN[1]);R(g,p.x-10+o,p.y-2,20,1,EISEN[2]);for(i=0;i<20;i+=2)R(g,p.x-10+o+i,p.y+2,1,1,EISEN[0]);R(g,p.x+10+o,p.y-5,8,9,O);R(g,p.x+11+o,p.y-4,6,7,'#7a5a3a');R(g,p.x+13+o,p.y-2,2,3,'#3a2a1c');R(g,p.x-6+o,p.y-1,6,2,BLUT[2])}
 if(SZ.nadel){p=SZ.nadel;var hub=Math.max(0,Math.sin(uhr*9))*9,nx=p.x+Math.cos(uhr*9)*3,ny=p.y-hub;linie(g,nx,ny,nx+2,ny-6,1,EISEN[2]);linie(g,nx+2,ny-6,p.x-3,p.y+1,1,BLUT[3])}
 SZ.fx.forEach(function(p){R(g,p.x,p.y-p.z,p.z>0?2:1,p.z>0?2:1,p.c)});
 [SZ.don,SZ.rec].forEach(function(a){if(!a||!a.da||!a.schlaf)return;for(i=0;i<3;i++){var u=(t*.5+i/3)%1,x=a.x-38+u*9,y=AY-22-u*16;if(u>.9)continue;R(g,x-1,y-1,6,6,'rgba(20,12,8,.6)');R(g,x,y,4,1,'#e8dcc0');R(g,x+2,y+1,1,1,'#e8dcc0');R(g,x+1,y+2,1,1,'#e8dcc0');R(g,x,y+3,4,1,'#e8dcc0')}});
 if(SZ.ratte)ratte(g,SZ.ratte,t)}
function ratte(g,r,t){var d=r.d,s=Math.sin(t*30)>0?1:0,x=r.x,y=r.y;R(g,x-6,y,13,1,'rgba(0,0,0,.4)');R(g,x-4*d-(d<0?2:0)-1,y-4,9,5,O);R(g,x-4*d-(d<0?2:0),y-3,7,3,'#7a7068');R(g,x+(d>0?3:-5),y-4,3,3,'#8a8076');R(g,x+(d>0?5:-6),y-3,1,1,'#e2626c');R(g,x+(d>0?4:-4),y-5,1,1,'#c88a90');linie(g,x-4*d,y-2,x-11*d,y-4+s,1,'#b88a80');R(g,x-2,y,1,1+s,'#3a3430');R(g,x+2,y,1,2-s,'#3a3430')}      // rat() aus 1.0
function szeneNeu(){szeneWeg();SZ={don:null,rec:null,flecken:[],fx:[],faeden:0};SZ.l=K.leben({id:'kh-tisch-szene',rect:{x:X0-60,y:190,w:300,h:128},fps:3,ebene:'sortiert',fy:FY+.3,male:szeneMalen});return SZ}
function szeneWeg(){if(!SZ)return;[SZ.don,SZ.rec].forEach(function(a){if(a){blattFrei(a.vor);blattFrei(a.nach);blattFrei(a.mitte)}});if(K){K.entferne('kh-tisch-szene');K.neuZeichnen()}SZ=null}
function blut(x,y,n,v){for(var i=0;i<n&&SZ.fx.length<60;i++)SZ.fx.push({x:x,y:y+4,z:3,vx:(Math.random()-.5)*v,vy:Math.random()*8,vz:20+Math.random()*v,l:.7+Math.random()*.5,c:BLUT[1+(i%3)]})}
function teilchen(dt){var a=SZ.fx;for(var i=a.length-1;i>=0;i--){var p=a[i];p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vz-=140*dt;p.z+=p.vz*dt;if(p.z<=0){p.z=0;p.vx=p.vy=p.vz=0;if(!p.b){p.b=1;if(SZ.flecken.length<40&&p.y>OBEN&&p.y<OBEN+27)SZ.flecken.push([p.x,p.y,2,1])}}if(p.l<=0)a.splice(i,1)}}

// ══════ Sprechblase und Knallwort: je eine Leinwand, immer wieder benutzt ══════
var BL=null,WB=null,WBL=null;
// SPR4b: neue Blase (L4BLASE). BL ist dann nur noch der Merker: h = Blase, bis = so lange steht sie, lese = bis dahin gelesen
var REDE=Q.rede;
// Während der Operation steht kein Kasten über Tisch, Doktor und Eimer: Der Doktor redet darüber, wer liegt, darunter
function zone(){return ZONE}
function quer(){var c=K.kamera();return c.cw>c.ch}      // Handy quer: Platz ist nur neben dem Tisch
function neuSag(kopf,text,sek,unten){zu(WB);zu(BL);var d=sek||Math.max(2.2,1+String(text).length*.05),h;if(F)ZONE=[POSSE?{x:X0-20,y:164,w:236,h:148}:{x:X0-6,y:174,w:210,h:138}];h=REDE.sag('kh-tisch',kopf,text,{ms:d*1000,weit:!!F,unten:!!F&&unten,breit:F&&quer()?196:0,meiden:F?zone:null});if(!h)return;BL.h=h;BL.rect.w=1;BL.bis=uhr+Math.max(d,h.dauer/1000);BL.lese=uhr+h.dauer/1000-.3}
var ZONE=[];
function blaseAn(){if(REDE.an())BL={rect:{x:-99,y:-99,w:0,h:0},bis:0,h:null,lese:0};else{var c=U.leinwand(340,130);BL={c:c,rect:{x:-99,y:-99,w:0,h:0},bis:0};K.leben({id:'kh-tisch-blase',rect:BL.rect,fps:3,ebene:'oben',male:function(g){var r=BL.rect,i,x,y;if(!r.w)return;g.drawImage(c,0,0,r.w*2,r.h*2,r.x,r.y,r.w,r.h);x=Math.max(r.x+9,Math.min(r.x+r.w-9,Math.round(BL.mit.x)));y=r.y+BL.h;for(i=0;i<6;i++){R(g,x-6+i,y-1+i,12-2*i,1,'#3a2616');if(i<5)R(g,x-4+i,y-1+i,8-2*i,1,'#f3e2b8')}}})}
 var d=U.leinwand(300,64);WB={c:d,rect:{x:-99,y:-99,w:0,h:0},bis:0};WBL=K.leben({id:'kh-tisch-wort',rect:WB.rect,fps:3,ebene:'oben',male:function(g){var r=WB.rect;if(r.w)g.drawImage(d,0,0,r.w*2,r.h*2,r.x,r.y,r.w,r.h)}})}
function sag(x,y,text,sek,mit,kopf,unten){if(BL&&!BL.c){if(text)neuSag(kopf,text,sek,unten);return}zu(WB);if(!BL||!text)return;var g=BL.c.getContext('2d'),z=[''],mx=0,i;g.setTransform(1,0,0,1,0,0);g.font='18px '+SCHR;String(text).split(' ').forEach(function(w){var v=z[z.length-1]?z[z.length-1]+' '+w:w;if(g.measureText(v).width>300&&z[z.length-1])z.push(w);else z[z.length-1]=v});z=z.slice(0,4);z.forEach(function(s){mx=Math.max(mx,g.measureText(s).width)});
 var w=Math.ceil(mx/2)+12,h=z.length*11+8,r=BL.rect;g.clearRect(0,0,340,130);R(g,2,0,w*2-4,h*2,'#3a2616');R(g,0,2,w*2,h*2-4,'#3a2616');R(g,4,2,w*2-8,h*2-4,'#f3e2b8');R(g,2,4,w*2-4,h*2-8,'#f3e2b8');
 r.x=Math.round(Math.max(40,Math.min(280-w,x-w/2)));r.y=Math.round(y-h-6);r.w=w;r.h=h+6;
 g.fillStyle='#2a1a10';g.textBaseline='top';g.textAlign='left';z.forEach(function(t,i){g.fillText(t,12,8+i*22)});BL.mit=mit||{x:x};BL.h=h;BL.bis=uhr+(sek||Math.max(2.2,1+String(text).length*.05));K.neuZeichnen()}
function sagDok(t,s){if(DOK&&t)sag(DOK.x,DOK.fy-68,t,s,DOK,function(){return POSSE&&POSSE.orte()?POSSE.orte().d:DOK?{x:DOK.x,y:DOK.fy-REDE.STEHT}:null})}
function sagVal(t,s){if(VAL&&t&&!VAL.l.weg)sag(VAL.x,VAL.fy-66,t,s,null,function(){return POSSE&&POSSE.orte()&&POSSE.orte().v||(VAL?{x:VAL.x,y:VAL.fy-(KH6D?51:REDE.STEHT)}:null)})}
function sagLieg(a,t,s){if(a&&t)sag(a.x-34,AY-24,t,s,null,function(){return SZ?liegKopf(a):null},true)}
function liegKopf(a){var b=a.zeigt==='nach'?a.nach||a.vor:a.vor||a.nach,k=b&&b.k||1;if(b&&b.kopf)return{x:a.x+b.kopf[0],y:AY+b.kopf[1],rx:5,ry:4,welt:true};return{x:a.x-37*k,y:AY-13*k,rx:8*k,ry:6*k,welt:true}}
function knall(k,c){wortbild(F&&F.tausch&&TT.wortbild[k]||TX.wortbild[k],c)}
function wortbild(t,c){if(!WB)return;if(!POSSE)zu(BL);var g=WB.c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,300,64);g.font='44px '+SCHR;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#120b08';[[-4,0],[4,0],[0,-4],[0,4],[4,6]].forEach(function(o){g.fillText(t,150+o[0],32+o[1])});g.fillStyle=c;g.fillText(t,150,32);
 WB.rect.x=X0+98-75;WB.rect.y=POSSE?168:148;WB.rect.w=150;WB.rect.h=32;WB.bis=uhr+1.5;K.neuZeichnen()}
function zu(b){if(b&&b.h){b.h.zu();b.h=null}if(b&&b.rect.w){b.rect.x=b.rect.y=-99;b.rect.w=b.rect.h=0;if(K)K.neuZeichnen()}}

// ══════ Der Ablauf ══════ F = {art, w (Wurzel), r (Ergebnis), t, einmal, geher, namen}. Zeiten in Sekunden nach 1.0
function einmal(k,fn){if(F.ein[k]||F.pause>0)return;var r=BL.h?BL.lese-uhr:0;if(r>.05){F.pause=Math.min(2.5,r);return}F.ein[k]=1;fn()}      // SPR4b: Erst ist der letzte Satz gelesen, dann geht es weiter; so lange steht die Uhr der Szene
function zeile(k){var a=F.tausch&&TT.z[k]||TX.z[k];return a?fuell(wahl(a),F.namen):''}
function geher(pid,x,ziel,name,bild){var b=root.L4LEUTE&&L4.laeuft&&root.L4LEUTE.bild(pid),f=U.figur({id:'kh-tisch-geher-'+pid,x:x,fy:318,bild:b||null,name:name,tippen:null});f.tippen=null;f.row=1;f.px=x;f.ziel=ziel;f.v=x>ziel?-78:78;if(bild)Promise.resolve(bild).then(function(b){if(F&&!f.an)f.b=b;else b.bild.width=0},function(){});return f}
function geht(f,dt){if(!f||f.an)return true;f.px+=f.v*dt;f.ph=(f.ph||0)+dt*9;if((f.ziel-f.px)*f.v<=0){f.px=f.ziel;f.an=true;K.entferne(f.id);return true}f.x=Math.round(f.px);f.col=Math.floor(f.ph)%8;f.row=f.v<0?1:0;return false}
// o = {art, w, r:{ausgang}, rec:{pid, name, vor, nach}, don:{…}, fertig}; vor und nach sind Versprechen auf Blätter
function film(o){if(!K)return;REDE.still();szeneNeu();F={art:o.art,w:o.w,r:o.r,t:0,ein:{},fix:o.art==='nachnaehen',tausch:o.art==='tausch'&&!!TT,fertig:o.fertig,warte:0,o:o};
 F.namen={E:vorname(o.rec.name),S:o.don?vorname(o.don.name):'',w:TX.wort[o.w],W:TX.wort[o.w].toUpperCase(),p:TX.stueck[o.w]};
 function lieger(p,x){var a={pid:p.pid,x:x,zeigt:'vor',da:false},s=SZ;['vor','nach'].concat(p.mitte?'mitte':[]).forEach(function(k){Promise.resolve(p[k]).then(function(b){if(SZ===s){a[k]=b;if(k==='vor')a.x=Math.max(a.x,x-60+b.ax)}else blattFrei(b)},function(){a.fehlt=1})});return a}
 SZ.rec=lieger(o.rec,RECHTS+4);F.gr=geher(o.rec.pid,X0+300,RECHTS,o.rec.name,o.rec.geht);if(o.don){SZ.don=lieger(o.don,LINKS+4);F.gd=geher(o.don.pid,X0+350,LINKS,o.don.name,o.don.geht)}
 SZ.l.fps=PODA?20:15;var k=karteEl();if(k)k.hidden=true;var c=K.kamera();K.kamera({x:X0+100,y:226,z:Math.max(c.zmin,Math.min(c.zmax,c.cw/244,c.ch/200))});knopfAn();if(DOK)DOK.ziel=X0+98;posseAn(o)}
function knopfAn(){knopfWeg();var f=D.querySelector('#ludus4 .l4u .l4u-feld');if(!f)return;stil();var b=D.createElement('button');b.type='button';b.id='ktSkip';b.className='knopf klein';b.textContent=TX.skip;b.onclick=function(e){e.stopPropagation();skip()};f.appendChild(b)}
function knopfWeg(){var b=D.getElementById('ktSkip');if(b)b.remove()}
function skip(){if(F)F.skip=true}
function ende(){var f=F;posseAus();F=null;knopfWeg();zu(BL);zu(WB);[f.gr,f.gd].forEach(function(x){if(x&&!x.an)K.entferne(x.id)});if(SZ){SZ.saege=SZ.nadel=SZ.glied=SZ.eigen=SZ.ratte=null;SZ.fx=[];SZ.l.fps=3;[SZ.rec,SZ.don].forEach(function(a){if(a){a.da=true;a.zeigt='nach';a.weh=false;a.schlaf=true}});SZ.bis=uhr+45}
 if(DOK){DOK.pose='stehen';DOK.ziel=X0+98}K.neuZeichnen();if(f.fertig)f.fertig()}
function warteAuf(a,k,dt){if(!a||a[k]||a.fehlt||F.warte>12)return false;F.warte+=dt;return true}      // Bild noch im Hintergrundkern: die Uhr der Szene steht so lange
function filmSchritt(dt){if(F.skip&&!warteAuf(SZ.rec,'nach',dt)&&!warteAuf(SZ.don,'nach',dt)){ende();return}if(F.skip)return;if(F.pause>0){F.pause-=dt;return}if(F.fix)fixSchritt(dt);else naehSchritt(dt)}
function hin(a){a.da=true;K.neuZeichnen()}
function naehSchritt(dt){var t=F.t,r=SZ.rec,d=SZ.don,cd=schnitt(d,F.w),cr=schnitt(r,F.w),aus=F.r.ausgang,G;if(POSSE&&POSSE.schritt(dt))return;
 if(F.tausch&&t>=12.6){if(t<12.6+EIGEN){if(!eigenSchritt(t-12.6,dt,r,cr)&&!(F.pause>0))F.t+=dt;return}t-=EIGEN}      // TS8: Nach dem Tragen kommt erst das eigene Glied ab; danach läuft die Szene weiter wie beim Annähen
 if(t<4.6){if(geht(F.gr,dt)&&!r.da){if(warteAuf(r,'vor',dt))return;hin(r)}if(geht(F.gd,dt)&&!d.da){if(warteAuf(d,'vor',dt))return;hin(d)}einmal('kommt',function(){sagDok(zeile('kommt'))});if(d.da)einmal('sp',function(){sagLieg(d,zeile('spender'),1.8);F.pause=1.8});if(t>4.4&&(!r.da||!d.da))return}
 else if(t<7){if(DOK)DOK.ziel=cd.x-6;einmal('tz',function(){sagDok(zeile('tock'))});if(t>6&&DOK&&!DOK.geht)DOK.pose='hammer';if(t>6.4)einmal('tock',function(){knall('tock','#f4d37a');d.schlaf=r.schlaf=true})}
 else if(t<10.2){if(DOK&&!DOK.geht)DOK.pose='stehen';SZ.saege={x:cd.x+2,y:cd.y};einmal('sz',function(){sagDok(zeile('saege'))});F.bl=(F.bl||0)+dt;if(F.bl>.28){F.bl=0;blut(cd.x,cd.y,4,28)}
  if(t>9){einmal('wach',function(){d.schlaf=false;d.weh=true;sagLieg(d,zeile('wach'),2)})}if(t>10&&(warteAuf(d,'nach',dt)||warteAuf(r,'nach',dt)))return}
 else if(t<12.6){einmal('ab',function(){SZ.saege=null;d.zeigt='nach';SZ.glied={b:(d.vor||{}).glied,x:cd.x,y:cd.y,w:.4};knall('snap','#e2626c');blut(cd.x,cd.y,26,70);SZ.flecken.push([cd.x-6,Math.min(cd.y+3,OBEN+23),12,4]);if(DOK)DOK.ziel=cr.x-4});
  if(t>10.9)einmal('tr',function(){sagDok(zeile('trag'),1.7)});G=SZ.glied;if(!G)return;var k=weich((t-10.3)/2);G.x=lerp(cd.x,cr.x,k);G.y=lerp(cd.y,cr.y,k)-Math.sin(k*3.14)*20;G.w=.4+Math.sin(t*4)*.4*(1-k);if(DOK){DOK.x=lerp(cd.x-6,cr.x-4,k);DOK.ziel=DOK.x;DOK.dir=1;DOK.pose=k<1?'gehen':'stehen';DOK.ph+=dt*8}if(t>11.3){d.weh=false;d.schlaf=true}}
 else if(t<16.4){G=SZ.glied;if(G){var z=r.vor&&r.vor.wz?r.vor.wz[F.w]:bein(F.w)?-1.3:F.w[0]==='l'?-1:2.2;G.w=lerp(G.w,z,Math.min(1,dt*5));G.x=cr.x;G.y=cr.y}SZ.naht=cr;SZ.nadel={x:cr.x+1,y:cr.y};F.st=(F.st||0)+dt;if(F.st>.42&&SZ.faeden<8){F.st=0;SZ.faeden++}
  einmal('n1',function(){sagDok(zeile('naht'),1.8)});if(t>14.4&&t<15)einmal('n2',function(){r.schlaf=false;sagLieg(r,zeile('empf'),1.8)})}
 else if(aus!=='ab'){einmal('da',function(){SZ.nadel=null;SZ.glied=null;r.zeigt='nach';r.weh=true;knall(aus,aus==='ok'?'#9fd48a':'#f4d37a');blut(cr.x,cr.y,8,30);if(DOK&&aus==='ok')DOK.pose='winken'});if(t>17.8){r.weh=false;if(DOK&&!DOK.geht)DOK.pose='stehen';einmal('oe',function(){sagLieg(r,zeile(aus+'E'))})}
  if(t>20.4)einmal('od',function(){sagDok(zeile(aus))});if(t>23.6)F.skip=true}
 else{G=SZ.glied;einmal('da',function(){SZ.nadel=null;SZ.naht=null;knall('ab','#e2626c');F.vy=0;if(DOK)DOK.pose='schauen'});
  if(G&&F.ein.da&&!F.lag){F.vy+=dt*260;G.y+=F.vy*dt;G.x-=dt*12;G.w+=dt*5;if(G.y>=304){G.y=304;F.lag=1;blut(G.x,300,6,24)}}
  if(t>17.4){einmal('ra',function(){SZ.ratte={x:44,y:306,d:1};sagVal(zeile('abV'))});var q=SZ.ratte;if(q){if(!q.hat){q.x+=dt*80;if(q.x>=(G?G.x:200)-12){q.hat=t+.4}}else if(t>q.hat){q.d=-1;q.x-=dt*66;if(G){G.x=q.x-9;G.y=q.y-4;G.w=1.5}if(q.x<44){SZ.ratte=null;SZ.glied=null}}}}
  if(t>21)einmal('od',function(){SZ.glied=SZ.ratte=null;r.zeigt='nach';sagDok(zeile('ab'))});if(t>24)F.skip=true}
 if(!(F.pause>0))F.t+=dt}
// TS8: Das neue Glied liegt daneben, der Doktor sägt das gesunde alte ab, es fliegt in den Eimer unter der Gebeseite. → true, solange auf ein Bild gewartet wird
var EIGEN=6,EIMER={x:X0+50,y:FY-9};
function eigenSchritt(u,dt,r,cr){var G=SZ.glied,E,k;if(G){G.x=lerp(G.x,cr.x+15,Math.min(1,dt*6));G.y=lerp(G.y,cr.y-10,Math.min(1,dt*6));G.w=lerp(G.w,.15,Math.min(1,dt*5))}
 if(u<3.2){SZ.saege={x:cr.x+2,y:cr.y};einmal('es',function(){sagDok(zeile('eigenSaege'))});F.bl=(F.bl||0)+dt;if(F.bl>.28){F.bl=0;blut(cr.x,cr.y,4,28)}
  if(u>2.1)einmal('ew',function(){r.schlaf=false;r.weh=true;sagLieg(r,zeile('eigenWach'),1.9)});if(u>3&&warteAuf(r,'mitte',dt))return true}
 else{einmal('eab',function(){SZ.saege=null;r.zeigt='mitte';SZ.eigen={b:(r.vor||{}).glied,x:cr.x,y:cr.y,w:.4,t:0};knall('snap','#e2626c');blut(cr.x,cr.y,26,70);SZ.flecken.push([cr.x-6,Math.min(cr.y+3,OBEN+23),12,4])});
  E=SZ.eigen;if(E){E.t+=dt;k=Math.min(1,E.t/1.15);E.x=lerp(cr.x,EIMER.x,k);E.y=lerp(cr.y,EIMER.y,k*k)-Math.sin(k*3.14)*30;E.w+=dt*8;if(k>=1){SZ.eigen=null;knall('eimer','#f4d37a');blut(EIMER.x,EIMER.y-8,5,22);r.weh=false;r.schlaf=true}}
  if(u>5.3&&!SZ.eigen)einmal('ee',function(){sagDok(zeile('eimer'),1.9)})}
 return false}
function fixSchritt(dt){var t=F.t,r=SZ.rec,c=schnitt(r,F.w);if(POSSE&&POSSE.schritt(dt))return;
 if(t<2.6){if(geht(F.gr,dt)&&!r.da){if(warteAuf(r,'vor',dt))return;hin(r)}if(t>2.4&&!r.da)return}
 else if(t<4.8){if(DOK)DOK.ziel=c.x-4;einmal('tz',function(){sagDok(zeile('fixTock'))});if(t>3.9&&DOK&&!DOK.geht)DOK.pose='hammer';if(t>4.3)einmal('tock',function(){knall('tock','#f4d37a');r.schlaf=true})}
 else if(t<8){if(DOK&&!DOK.geht)DOK.pose='stehen';SZ.saege={x:c.x+2,y:c.y};einmal('sz',function(){sagDok(zeile('fixSaege'))});F.bl=(F.bl||0)+dt;if(F.bl>.28){F.bl=0;blut(c.x,c.y,4,28)}if(t>6.7)einmal('w',function(){r.schlaf=false;r.weh=true;sagLieg(r,zeile('fixWach'),1.6)});if(t>7.8&&warteAuf(r,'nach',dt))return}
 else if(t<10){einmal('dreh',function(){SZ.saege=null;r.weh=false;r.schlaf=true;knall('krrk','#f4d37a');blut(c.x,c.y,10,40);sagDok(zeile('fixDreh'),2)})}
 else if(t<13.4){SZ.naht=c;SZ.nadel={x:c.x+1,y:c.y};F.st=(F.st||0)+dt;if(F.st>.36&&SZ.faeden<8){F.st=0;SZ.faeden++}einmal('v',function(){sagVal(zeile('valeria'))})}
 else{einmal('g',function(){SZ.nadel=null;r.zeigt='nach';r.schlaf=false;r.weh=true;knall('gerade','#9fd48a');if(DOK)DOK.pose='winken'});if(t>14.6){r.weh=false;if(DOK&&!DOK.geht)DOK.pose='stehen';einmal('e',function(){sagLieg(r,zeile('fixE'))})}if(t>17)einmal('o',function(){sagDok(zeile('fixOk'))});if(t>19.6)F.skip=true}
 if(!(F.pause>0))F.t+=dt}
var ruheZ=9;
function takt(dt){if(!K)return;uhr+=dt;gang(DOK,dt);gang(VAL,dt);if(BL&&BL.rect.w&&uhr>BL.bis)zu(BL);if(WB&&WB.rect.w&&uhr>WB.bis)zu(WB);
 if(F){if(POSSE)POSSE.leben(dt);filmSchritt(dt);if(SZ)teilchen(dt);return}if(SZ&&SZ.bis&&uhr>SZ.bis&&!W)szeneWeg();
 ruheZ-=dt;if(ruheZ<0){ruheZ=16+Math.random()*14;if(!W&&!FERN()){if(Math.random()<.65)sagDok(wahl(TX.z.ruhe));else sagVal(wahl(TX.z.valeria));if(!SZ&&DOK)DOK.ziel=X0+60+Math.random()*80}}}
function FERN(){return K.kamera().z<.5}

// ══════ Fenster ══════ W = {art, rec, info, w, don, sort, alle}
var W=null,LISTE=null,NR=0;
function karteEl(){return D.querySelector('#ludus4 .l4u .l4karte')}
function stil(){if(D.getElementById('ktStil'))return;var s=D.createElement('style');s.id='ktStil';s.textContent='#ludus4 .ktListe{display:flex;flex-direction:column;gap:5px;margin-top:6px}#ludus4 .ktListe button{display:block;width:100%;min-height:48px;margin:0;padding:6px 8px;border:2px solid var(--rand);background:var(--papier2,#e6d3a6);color:var(--tinte);font:inherit;text-align:left;cursor:pointer;line-height:1.2}#ludus4 .ktListe button:disabled{opacity:.6;cursor:default}#ludus4 .ktListe small{display:block;font-size:14px}#ludus4 .ktListe .ktR{float:right;margin-left:8px}'+
 '#ludus4 .ktSort{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}#ludus4 .ktSort button{min-height:44px}#ludus4 .ktSort button[aria-pressed=true]{background:var(--rand);color:var(--papier)}#ludus4 .ktChance{margin:8px 0;padding:0;list-style:none}#ludus4 .ktChance li{display:flex;gap:8px;margin:4px 0;line-height:1.2}#ludus4 .ktChance b{flex:none;min-width:46px;text-align:right}'+
 '#ludus4 .l4karte.khKarte[data-id="'+ORT+'"]{max-height:84%;padding-right:10px}#ludus4 .l4karte[data-id="'+ORT+'"]>b:first-of-type{display:block;margin-right:44px}#ludus4 .l4karte[data-id="'+ORT+'"] p{margin:5px 0}#ludus4 .l4karte.khKarte .l4zu{min-width:44px;min-height:44px}#ktSkip{position:absolute;right:8px;top:8px;min-height:44px;min-width:72px;z-index:2}#ludus4 .khKnoepfe button.ktGefahr{border-color:#7a1a14}#ludus4 .khKnoepfe button.ktGefahr small{display:block;margin-top:2px;font-size:15px;line-height:1.15;color:#7a1a14}';D.head.appendChild(s)}
function kopf(u){return'<b>'+ESC(TX.ort.name)+'</b>'+(u?'<p>'+ESC(u)+'</p>':'')}
function zeig(h,kn){stil();var k=Q.karte(ORT,h,kn||[]);if(!k)return null;k.onclick=function(e){var b=e.target.closest&&e.target.closest('[data-kt]');if(e.target.closest&&e.target.closest('.l4zu')){W=null;NR++;return}if(!b||b.disabled||!W)return;e.stopPropagation();druck(b.dataset.kt)};return k}
function grundText(g,pid){var t=TX.grund[g]||TX.grund[''],p=per()[pid],n=p&&p.bett&&p.bett.ruhe;return g==='bed'&&n?t+' ('+n+(n===1?' day)':' days)'):t}
function warten(p,nr){return p.then(function(r){if(nr!==NR||!K)throw new Error('alt');return r})}
function fehl(e){if(e&&(e.message==='alt'||e.message==='weg'))return;if(root.console&&e)console.warn('KH6a:',e);if(!K)return;W=W||{art:'annaehen'};zeig(kopf(e&&e.message==='timeout'?TX.grund.timeout:TX.fehler),[[TX.wahl.zurueck,function(){oeffnen()}]])}
function fehlend(g){var o=[];for(var w in ELTERN)if(g.body[w]&&g.body[w].missing&&g.body[ELTERN[w]]&&!g.body[ELTERN[w]].missing)o.push(w);return o}
function schiefe(g){return Object.keys(ELTERN).filter(function(w){var p=g.body[w],e=g.body[ELTERN[w]];function s(x){return x&&!x.missing&&x.graft&&x.graft.kind==='crooked'}return s(p)&&!(s(e)&&e.graft.day===p.graft.day&&e.graft.fromId===p.graft.fromId)})}
function holen(){return q().liste().then(function(L){LISTE={};(L||[]).forEach(function(e){var A=root.AT3ASSESS,k=!e.u||A&&A.kennt&&A.kennt(e.u,'talent');LISTE[e.pid]={pid:e.pid,name:e.g.name,grund:e.grund,fehlt:fehlend(e.g),schief:schiefe(e.g),tausch:e.u?[]:ganze(e.g),talent:k?Math.round(e.g.potential||0):null}});return LISTE})}
function namen(){return W&&{E:LISTE[W.rec]?vorname(LISTE[W.rec].name):'',S:LISTE[W.don]?vorname(LISTE[W.don].name):'',p:TX.stueck[W.w]||'',w:TX.wort[W.w]||''}}
function alleVon(k){return Object.keys(LISTE).map(function(i){return LISTE[i]}).filter(function(e){return e[k].length}).sort(function(a,b){return(a.grund?1:0)-(b.grund?1:0)||(b.talent||0)-(a.talent||0)||a.pid-b.pid})}
function oeffnen(pid,art){if(F||WARTE)return;var nr=++NR;W={art:art||'annaehen',sort:'wert'};zeig(kopf(TX.laedt));warten(Promise.all([holen(),tauschAn()]),nr).then(function(){if(W.art==='tausch'&&!TAN)W.art='annaehen';if(pid&&LISTE[pid]&&LISTE[pid][W.art==='annaehen'?'fehlt':W.art==='tausch'?'tausch':'schief'].length)empfaenger(pid);else werListe()}).catch(fehl)}
function werListe(){W.rec=W.don=W.w=W.wf=null;if(W.art==='tausch'){tauschWer();return}var fix=W.art!=='annaehen',L=alleVon(fix?'schief':'fehlt'),T=TX.wahl,s=alleVon('schief').length;
 zeig(kopf(L.length?(fix?T.schiefWer:T.wer):(fix?T.schiefKeiner:T.keiner))+(L.length?'<div class="ktListe">'+L.map(function(e){return'<button type="button" data-kt="rec:'+e.pid+'"'+(e.grund?' disabled':'')+'><span class="ktR">'+(e.talent==null?'':ESC(fuell(T.talent,{n:e.talent})))+'</span><b>'+ESC(e.name)+'</b><small>'+ESC(fuell(fix?T.schiefZeile:T.fehlt,{p:(fix?e.schief:e.fehlt).map(function(w){return TX.stueck[w]}).join(', ')}))+(e.grund?' · '+ESC(grundText(e.grund,e.pid)):'')+'</small></button>'}).join('')+'</div>':''),
  (fix?[[T.annaehKnopf,function(){W.art='annaehen';werListe()}]]:s?[[fuell(T.schiefKnopf,{n:s}),function(){W.art='nachnaehen';werListe()}]]:[]).concat(TAN?[[TT.wahl.knopf,function(){W.art='tausch';werListe()}]]:[]))}
function empfaenger(pid){W.rec=pid;W.don=W.w=null;var nr=++NR;zeig(kopf(TX.laedt));warten(q().info({art:W.art,pid:pid}),nr).then(function(I){W.info=I;if(I.grund){zeig(kopf(LISTE[pid].name+': '+grundText(I.grund,pid)),[[TX.wahl.zurueck,werListe]]);return}
  if(I.stuecke.length===1){W.w=I.stuecke[0].wurzel;W.art==='tausch'?tauschSpender():W.art==='annaehen'?spenderListe():frage()}else stueckListe()}).catch(fehl)}
function stueckListe(){W.w=W.don=W.wf=null;zeig(kopf(fuell(W.art==='tausch'?TT.wahl.was:TX.wahl.was,namen()))+'<div class="ktListe">'+W.info.stuecke.map(function(s){return'<button type="button" data-kt="stueck:'+s.wurzel+'"><b>'+ESC(TX.stueck[s.wurzel])+'</b></button>'}).join('')+'</div>',[[TX.wahl.zurueck,werListe]])}
function stueck(){return W.info.stuecke.filter(function(s){return s.wurzel===W.w})[0]}
function pz(v){return Math.round(v*100)}
function drei(c){var o=pz(c.ok),k=pz(c.crooked);return{ok:o,cr:k,ab:100-o-k}}      // zusammen immer 100
function spenderListe(){W.don=null;var T=TX.wahl,s=stueck(),frei=s.spender.filter(function(d){return !d.grund&&LISTE[d.pid]}),zu=s.spender.length-frei.length,n=namen(),st=W.sort;
 function tal(d){var t=LISTE[d.pid].talent;return t==null?1e3:t}function wt(d){return d.wert?d.wert.punkte:-1}
 frei.sort(function(a,b){return(st==='talent'?tal(a)-tal(b):st==='chance'?b.chance.ok-a.chance.ok:0)||wt(b)-wt(a)||a.pid-b.pid});var zeigen=W.alle?frei:frei.slice(0,20);
 zeig(kopf(fuell(frei.length?T.spender:T.keinSpender,n))+(frei.length>1?'<div class="ktSort">'+['wert','chance','talent'].map(function(k){return'<button type="button" class="knopf klein" data-kt="sort:'+k+'" aria-pressed="'+(k===st)+'">'+ESC(T['sort.'+k])+'</button>'}).join('')+'</div>':'')+
  '<div class="ktListe">'+zeigen.map(function(d){var e=LISTE[d.pid],c=drei(d.chance);return'<button type="button" data-kt="don:'+d.pid+'"><span class="ktR">'+(e.talent==null?'':ESC(fuell(T.talent,{n:e.talent})))+'</span><b>'+ESC(e.name)+'</b><small>'+wertText(d)+'</small><small>'+ESC(fuell(T.chance,c))+' · '+laenge(d)+'</small></button>'}).join('')+
  (frei.length>zeigen.length?'<button type="button" data-kt="alle">'+ESC(fuell(T.mehr,{n:frei.length-zeigen.length}))+'</button>':'')+'</div>'+(zu?'<p class="leise">'+ESC(fuell(T.gesperrt,{n:zu}))+'</p>':''),[[T.zurueck,W.info.stuecke.length>1?stueckListe:werListe]])}
function wertText(d){var T=TX.wahl,v=d.wert;return v?ESC(fuell(T.wert,{n:Math.round(v.punkte)})+' · '+fuell(T.werte,{k:Math.round(v.kraft),b:Math.round(v.beweglich),r:Math.round(v.robust)}))+(d.dauer>0?' · '+ESC(fuell(T.dauer,{n:Math.round(d.dauer)})):''):ESC(T.unbekannt)}
function laenge(d){return ESC(d.laenge?fuell(TX.wahl.laenge,{n:(d.laenge>0?'+':'−')+Math.abs(d.laenge)}):TX.wahl.gleich)}
// Bildstreifen für den Weg zum Tisch (SF5): oben lädt das Hoffeld sie, hier unten wird die Reihenfolge gemeldet
function holeStreifen(ids){try{root.L4LEUTE&&root.L4LEUTE.nahe(ids)}catch(e){}}
function frage(){if(W.art!=='annaehen')holeStreifen([W.rec]);var n=namen(),T=TX.frage,s=stueck(),I=W.info;function gold(v){return Math.round(v).toLocaleString('en-US')}
 if(W.art!=='annaehen'){var arm=I.gold<I.kosten,o={k:gold(I.kosten),g:gold(I.gold),d:Math.round(s.dauer*10)/10,n:I.tage,E:n.E,p:n.p,w:n.w};zeig('<b>'+ESC(fuell(T.fixTitel,o))+'</b><p>'+ESC(fuell(T.fixText,o))+'</p><p>'+ESC(fuell(T.fixBett,o))+' '+ESC(fuell(T.fixGold,o))+'</p>'+(arm?'<p>'+ESC(TX.grund.no_gold)+'</p>':''),(arm?[]:[[fuell(T.fixJa,o),los]]).concat([[TX.wahl.zurueck,I.stuecke.length>1?stueckListe:werListe]]));return}
 var d=s.spender.filter(function(x){return x.pid===W.don})[0],c=drei(d.chance);n.n=I.tage;
 zeig('<b>'+ESC(fuell(T.titel,n))+'</b><p>'+ESC(fuell(T.text,n))+'</p><p class="leise">'+wertText(d)+' · '+laenge(d)+'</p><ul class="ktChance">'+['ok','cr','ab'].map(function(k){return'<li><b>'+c[k]+'%</b><span>'+ESC(fuell(T[k],n))+'</span></li>'}).join('')+'</ul><p>'+ESC(fuell(T.bett,n))+'</p>',[[T.ja,los],[fuell(T.nein,n),spenderListe]])}
function druck(a){var i=a.indexOf(':'),k=i<0?a:a.slice(0,i),v=a.slice(i+1),ts=W.art==='tausch';if(k==='rec')empfaenger(+v);else if(k==='stueck'){W.w=v;ts?tauschSpender():W.art==='annaehen'?spenderListe():frage()}else if(k==='sort'){W.sort=v;ts?tauschSpender():spenderListe()}else if(k==='alle'){W.alle=true;ts?tauschSpender():spenderListe()}else if(k==='don'){W.don=+v;W.wf=null;holeStreifen([W.rec,W.don]);ts?tauschWaffe():frage()}else if(k==='wf'&&ts){W.wf=v||null;tauschFrage()}}
// Do it: erst die Bilder von vorher holen, dann buchen, dann spielen. Ab dem Buchen gilt das Ergebnis, egal was auf dem Bildschirm passiert
function los(){if(WARTE||F||!W)return;WARTE=true;var o={art:W.art,rec:W.rec,don:W.art!=='nachnaehen'?W.don:0,w:W.w,wahl:W.w+(W.art==='tausch'&&W.wf?':'+W.wf:'')},n=namen(),l=LAUF,nR=LISTE[o.rec].name,nD=o.don?LISTE[o.don].name:'',s=stueck(),d=o.don&&s.spender.filter(function(x){return x.pid===o.don})[0],unb=!!(d&&!d.wert),ids=[o.rec].concat(o.don||[]);zeig(kopf(TX.laedt));
 Promise.all(ids.map(function(id){return q().person(id)})).then(function(G){if(l!==LAUF)throw new Error('weg');
  return q().mache({art:o.art,pid:o.rec,spender:o.don||undefined,wahl:o.wahl}).then(function(r){WARTE=false;if(l!==LAUF||!K)return;if(!r.ok){W={art:o.art,sort:'wert'};zeig(kopf(grundText(r.grund,o.rec)),[[TX.wahl.zurueck,function(){oeffnen(0,o.art)}]]);return}
   W=null;var bild=ids.map(function(id,i){return{pid:id,name:i?nD:nR,haut:G[i]&&G[i].appearance&&G[i].appearance.skin,vor:liegBild(id,G[i],i||!o.don||o.art==='tausch'?o.w:null),geht:KH6D?gehBild(id,G[i]):null,nach:q().person(id).then(function(g){return liegBild(id,g)})}});
   if(o.art==='tausch'){bild[0].mitte=liegBild(o.rec,ohne(G[0],r.vorher&&r.vorher.teile||[]));bild[0].mitte.catch(stumm)}      // TS8: der Empfänger zwischen altem und neuem Glied
   bild.forEach(function(b){b.vor.catch(stumm);b.nach.catch(stumm)});film({art:o.art,w:o.w,r:r,rec:bild[0],don:bild[1],fertig:function(){ergebnis(o,r,n,unb)}})})}).catch(function(e){WARTE=false;fehl(e)})}
function stumm(){}
// ══════ TS8 The Exchange: Fenster ══════ Kette eines Stücks nur zum Benennen und für das Zwischenbild; was geht, sagt AT3EINGRIFF.info
var TWURZEL=['lua','rua','lt','rt'];
function kette(w){return Object.keys(ELTERN).concat(w).filter(function(k,i,A){if(A.indexOf(k)!==i)return false;for(var x=k;x;x=ELTERN[x])if(x===w)return true;return false})}
function ganze(g){return TWURZEL.filter(function(w){return kette(w).every(function(k){return g.body[k]&&!g.body[k].missing})})}
function ohne(g,teile){g=JSON.parse(JSON.stringify(g));teile.forEach(function(k){if(g.body[k])Object.assign(g.body[k],{missing:true,hp:0,bleed:0,pain:0})});g.stump='bandaged';return g}
function tauschAn(){if(TAUS||!root.fetch)return Promise.resolve(TAN=false);return skriptEin().then(function(E){var A=E.ARTEN.tausch;if(!A||A.aus&&A.aus()||A.tor&&!A.tor())return false;
  return TT?true:root.fetch(BASIS+'../../sprache/kh-tausch-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error('kh-tausch-en.json');return r.json()}).then(function(t){TT=t;return true})}).then(function(x){return TAN=!!x},function(){return TAN=false})}
function tauschWer(){var L=alleVon('tausch'),T=TT.wahl;zeig(kopf(L.length?T.wer:T.keiner)+(L.length?'<div class="ktListe">'+L.map(function(e){return'<button type="button" data-kt="rec:'+e.pid+'"'+(e.grund?' disabled':'')+'><span class="ktR">'+(e.talent==null?'':ESC(fuell(TX.wahl.talent,{n:e.talent})))+'</span><b>'+ESC(e.name)+'</b><small>'+ESC(e.grund?grundText(e.grund,e.pid):T.ganz)+'</small></button>'}).join('')+'</div>':''),
  [[TX.wahl.annaehKnopf,function(){W.art='annaehen';werListe()}]])}
function bringtKurz(d){var T=TT.wahl,B=d.bringt||[];if(!bein(W.w))return B.length>1?fuell(T.arm,{n:B.length}):B.length?T.arm1:T.arm0;return B.length?fuell(T.bein,{t:B.map(function(b){return fuell(T.stat,{w:TT.stat[b.key]||b.key,n:Math.round(b.ist[1]-b.ist[0])})}).join(', ')}):T.bein0}
function merktZeile(b){return fuell(TT.frage.merktZeile,{w:TT.waffe[b.key]||TT.stat[b.key]||b.key,a:Math.round(b.ist[0]),b:Math.round(b.ist[1]),c:b.soll[0]==null?'?':Math.round(b.soll[0]),d:b.soll[1]==null?'?':Math.round(b.soll[1])})}
function tauschSpender(){W.don=W.wf=null;var T=TX.wahl,T2=TT.wahl,s=stueck(),frei=s.spender.filter(function(d){return !d.grund&&LISTE[d.pid]}),zu=s.spender.length-frei.length,n=namen(),st=W.sort;
 function tal(d){var t=LISTE[d.pid].talent;return t==null?1e3:t}function wt(d){return d.wert?d.wert.punkte:-1}
 frei.sort(function(a,b){return(st==='talent'?tal(a)-tal(b):st==='chance'?b.chance.ok-a.chance.ok:0)||wt(b)-wt(a)||a.pid-b.pid});var zeigen=W.alle?frei:frei.slice(0,20);
 zeig(kopf(fuell(frei.length?T2.spender:T2.keinSpender,n))+'<p class="leise">'+ESC(fuell(T2.eigen,{E:n.E,n:Math.round(s.eigen.punkte)}))+'</p>'+(frei.length>1?'<div class="ktSort">'+['wert','chance','talent'].map(function(k){return'<button type="button" class="knopf klein" data-kt="sort:'+k+'" aria-pressed="'+(k===st)+'">'+ESC(T['sort.'+k])+'</button>'}).join('')+'</div>':'')+
  '<div class="ktListe">'+zeigen.map(function(d){var e=LISTE[d.pid],c=drei(d.chance);return'<button type="button" data-kt="don:'+d.pid+'"><span class="ktR">'+(e.talent==null?'':ESC(fuell(T.talent,{n:e.talent})))+'</span><b>'+ESC(e.name)+'</b><small>'+wertText(d)+' · '+ESC(bringtKurz(d))+'</small><small>'+ESC(fuell(T.chance,c))+' · '+laenge(d)+'</small></button>'}).join('')+
  (frei.length>zeigen.length?'<button type="button" data-kt="alle">'+ESC(fuell(T.mehr,{n:frei.length-zeigen.length}))+'</button>':'')+'</div>'+(zu?'<p class="leise">'+ESC(fuell(T.gesperrt,{n:zu}))+'</p>':''),[[T.zurueck,W.info.stuecke.length>1?stueckListe:werListe]])}
function tauschDon(){return stueck().spender.filter(function(x){return x.pid===W.don})[0]}
// Ein Arm: welche eine Waffe die Hand behält. Ein Bein oder nichts Besseres: gleich zur Rückfrage
function tauschWaffe(){var d=tauschDon(),B=!bein(W.w)&&d.bringt||[],T=TT.wahl;if(!B.length){tauschFrage();return}
 zeig(kopf(fuell(T.waffeFrage,namen()))+'<div class="ktListe">'+B.map(function(b){return'<button type="button" data-kt="wf:'+ESC(b.key)+'"><b>'+ESC(TT.waffe[b.key]||b.key)+'</b><small>'+ESC(fuell(T.waffeZeile,{a:Math.round(b.ist[0]),b:Math.round(b.ist[1]),c:b.soll[0]==null?'?':Math.round(b.soll[0]),d:b.soll[1]==null?'?':Math.round(b.soll[1])}))+'</small></button>'}).join('')+'</div>',[[TX.wahl.zurueck,tauschSpender]])}
function tauschFrage(){var n=namen(),T=TT.frage,s=stueck(),I=W.info,d=tauschDon(),c=drei(d.chance),B=(d.bringt||[]).filter(function(b){return bein(W.w)||b.key===W.wf}),R=I.regel&&I.regel.sauber||[0,0],zurueck=!bein(W.w)&&(d.bringt||[]).length?tauschWaffe:tauschSpender;n.n=I.tage;n.a=R[0];n.b=R[1];
 var k=zeig('<b>'+ESC(fuell(T.titel,n))+'</b><p>'+ESC(fuell(T.text,n))+'</p><p class="leise">'+ESC(fuell(T.vergleich,{E:n.E,S:n.S,a:Math.round(s.eigen.punkte),b:d.wert?Math.round(d.wert.punkte):'?'}))+' · '+laenge(d)+'</p><p>'+ESC(B.length?fuell(T.merkt,{t:B.map(merktZeile).join(', ')}):T.merktNichts)+'</p>'+
  '<ul class="ktChance">'+['ok','cr','ab'].map(function(x){return'<li><b>'+c[x]+'%</b><span>'+ESC(fuell(T[x],n))+'</span></li>'}).join('')+'</ul><p>'+ESC(fuell(T.bett,n))+'</p>',[[fuell(T.ja,n),los],[T.nein,zurueck]]),b=k&&k.querySelector('.khKnoepfe button');
 if(b){b.classList.add('ktGefahr');var w=D.createElement('small');w.textContent=T.rot[bein(W.w)?'leg':'arm'];b.appendChild(w)}}      // Fällt es ab, fehlt beiden ein Glied: steht rot auf dem Knopf
function ergebnis(o,r,n,unb){var T=o.art==='tausch'?Object.assign({},TX.ergebnis,TT.ergebnis):TX.ergebnis,z=Object.assign({},n,{n:r.tage,k:Math.round(r.kosten||0).toLocaleString('en-US')}),h='<b>'+ESC(fuell(T[r.ausgang],n))+'</b><p>'+ESC(fuell(r.ausgang==='fixed'?T.fixText:r.ausgang==='ab'?T.abText:T.okText,z))+'</p>';
 if(r.ausgang==='ok'||r.ausgang==='crooked'){if(unb)h+='<p>'+ESC(fuell(T.unbekannt,n))+'</p>';else if(r.nachher)h+='<p>'+ESC(fuell(T.dauer,{n:Math.round(r.nachher.dauer*10)/10}))+'</p>'}
 if(o.art==='tausch'&&r.nachher&&r.nachher.bringt&&r.nachher.bringt.length)h+='<p>'+ESC(fuell(T.merkt,{t:r.nachher.bringt.map(merktZeile).join(', ')}))+'</p>';
 h+='<p>'+ESC(fuell(o.don?T.bett2:T.bett1,z))+'</p>';W={art:o.art,sort:'wert'};zeig(h,[[T.weiter,function(){oeffnen(0,o.art)}],[T.fertig,function(){W=null;var k=karteEl();if(k)k.hidden=true}]])}

// ══════ Anschluss ══════
function aufbau(k){LAUF++;posseAus();posseLaden();K=k;F=null;SZ=null;DOK=VAL=null;BL=WB=null;W=null;WARTE=false;uhr=0;ruheZ=9;
 K.bild({id:'kh-tisch',x:X0-2,y:OBEN-6,w:200,h:FY-OBEN+9,fy:FY,fuss:{x:X0,y:FY-24,w:194,h:24},male:tischMalen});ding();K.ort({id:ORT,name:TX.ort.name,sub:TX.ort.sub,sign:TX.ort.sign,rect:{x:X0-4,y:OBEN-20,w:204,h:FY-OBEN+22},platzhalter:false,tuer:{x:X0+98,y:316},anker:{x:X0+98,y:OBEN-60}});
 leutAn();blaseAn();U.takt(takt);if(ZIEL){var z=ZIEL;ZIEL=0;oeffnen(z.pid,z.art)}}
function ab(){LAUF++;NR++;posseAus();if(root.L4KHPOSSE&&root.L4KHPOSSE.frei)root.L4KHPOSSE.frei();K=null;F=null;SZ=null;DOK=VAL=null;BL=WB=null;W=null;WARTE=false;LISTE=null}
var ZIEL=0;
root.addEventListener('kh:etage',function(e){if(e.detail&&e.detail.id!=='hall')ab()});
root.addEventListener('ludus4u:zu',function(){ab()});
root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{};if(d.karte!=='krankenhaus'||!K||!TX)return;if(F||WARTE){if(e.preventDefault)e.preventDefault();return}if(d.id!==ORT){W=null;NR++;return}if(e.preventDefault)e.preventDefault();oeffnen()});
// Aus der Krankenakte (KH4): Etage wechseln und gleich beim Empfänger weitermachen; art 'nachnaehen' für schiefe Glieder
function oeffne(pid,art){if(!TX)return false;if(K){oeffnen(pid,art);return true}ZIEL={pid:pid|0,art:art};if(!Q.gehe('hall')){ZIEL=0;return false}if(!Q.offen())U.oeffne('krankenhaus');return true}
function wartende(){var P=per(),n=0;for(var id in P)if(P[id]&&P[id].bett&&P[id].bett.grund==='limb')n++;return n}
root.L4KHTISCH={oeffne:oeffne,ELTERN:ELTERN,CUT:CUT,fehlend:fehlend,schiefe:schiefe,wartende:wartende,quelle:function(o){QU=o||null},film:function(o){film(o)},liegBild:liegBild,gehBild:gehBild,skip:skip,leute:function(an){MIT=!!an;if(K){if(an)leutAn();else leutWeg()}},
 stand:function(){return{an:!!K,film:F?{t:F.t,art:F.art}:null,szene:SZ?{don:SZ.don&&{da:SZ.don.da,zeigt:SZ.don.zeigt,nach:!!SZ.don.nach},rec:SZ.rec&&{da:SZ.rec.da,zeigt:SZ.rec.zeigt,nach:!!SZ.rec.nach}}:null,fenster:W?{art:W.art,rec:W.rec,w:W.w,don:W.don,wf:W.wf||null}:null,tausch:TAN,wartet:WARTE}},
 _lauf:function(sek){for(var i=0;i<sek*50&&F;i++)takt(.02)},      // KH6c: Werkzeuge, echte Sekunden samt Lesepausen
 _vor:function(t){if(!F)return;for(var i=0;i<4000&&F&&F.t<t;i++){var a=F.t;uhr+=.02;gang(DOK,.02);gang(VAL,.02);if(POSSE)POSSE.leben(.02);filmSchritt(.02);if(SZ)teilchen(.02);if(BL.rect.w&&uhr>BL.bis)zu(BL);if(WB.rect.w&&uhr>WB.bis)zu(WB);if(F&&F.t===a&&F.warte&&!(F.pause>-.05))break}},      // Werkzeuge: Szene bis t vorspulen
 bereit:root.fetch(BASIS+'../../sprache/kh-tisch-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error('kh-tisch-en.json '+r.status);return r.json()}).then(function(t){TX=t;return Q.bereit}).then(function(){var x=Q.texte();if(!x)return;x['zahl.titel'].hall=TX.zahl;Q.zahl('hall',wartende);Q.anmelden('hall',aufbau)}).catch(function(e){if(root.console)console.warn('KH6a:',e)})};
})(typeof self!=='undefined'?self:this);
