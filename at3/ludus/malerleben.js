// WAS DIE DATEI TUT: Phase ML „Still Life, Mostly“ (MALER_FAHRPLAN.md, Schritt ML6): Leben an den Staffeleien. self.L4MALERLEBEN, reine Darstellung.
// · 15 Szenen (DEFS): Katze geht über die nasse Leinwand (Pfoten bleiben auf dem Bild), Katze auf dem Stuhl TAKEN, Ochse leckt Farbe, der Gemalte sieht sein Bild und geht wortlos, Nasenstreit, Wind nimmt die Skizze mit,
//   Krähe als Kritikerin, Refund als Modell und im leeren Rahmen, Ratte stiehlt die Rübe vom Hocker, Daumen im Auge, Wein und Farbe verwechselt, Falter auf nasser Farbe, Niesen, dazu der Aufstieg mit neuer Kleidung.
// · Regie: höchstens eine Szene zugleich (der Ochse läuft nebenher). Dieselbe frühestens nach RUHE Sekunden, nie zweimal dieselbe Art hintereinander, am längsten nicht gesehene zuerst. Sprüche aus gemischten Stapeln.
// · Vorrang haben Kunden (ML5): Steht einer an der Staffelei, redet hier dort niemand, und Szenen, die den Maler brauchen, brechen ab, sobald einer kommt. Pfoten und Kleckse gibt es nur auf Übungsbildern:
//   ein verkauftes Bild sieht überall gleich aus.
// · Aufstieg: maler.js besetze fragt aufstieg(nr, kleid, tausch). true = die Szene ruft tausch (genau einmal, auch bei Abbruch), false = sofort umziehen.
// · Wiederverwendet: Hund, Krähen, Ratte, Falter, Farbspritzer und entlaufener Ochse aus marktleben.js (leih, ochse, wirf), Katze aus katze.js und Gladiatorfiguren aus dem Kampfkern (malerbild).
//   Szenen sind kleine Abläufe (function*), yield = Sekunden. L4MALER.pose legt sich über die Haltung und wird am Ende immer zurückgenommen.
// · Leistung: ohne Szene vier Blicke je Sekunde, außer Sicht einer je Sekunde. Katze einmal 63 KB, der Gemalte höchstens 190 KB und nur, solange er da ist.
// Nichts im Spielstand, kein Spielzufall. Notausschalter ?ml6=0, ?ml=0. Texte: sprache/maler-en.json, Abschnitt ml6. Werkzeug tools/ml-leben.cjs, Test tests/at3-ml6.cjs.
(function(root){
'use strict';
var RUHE=150,PAUSEN=[1.6,3.6],DEFS=[];
// n Name, art, wenn() → Beigaben oder null, f(z, o) = Ablauf
function szene(n,art,wenn,f){DEFS.push({n:n,art:art,wenn:wenn,f:f})}
// K = mögliche [{d, o}], L = {Name: Zeit}: nie Gesehenes zuerst, dann das Älteste; dieselbe Art nicht zweimal, wenn es anders geht
function waehle(K,L,t,zf,vorige){K=K.filter(function(k){return L[k.d.n]==null||t-L[k.d.n]>=RUHE});var A=K.filter(function(k){return k.d.art!==vorige});if(A.length)K=A;if(!K.length)return null;
 K=K.map(function(k){return{k:k,w:(L[k.d.n]==null?-1e6:L[k.d.n])+zf()*50}}).sort(function(a,b){return a.w-b.w});return K[Math.floor(zf()*Math.min(3,K.length))].k}
function dauer(s){return Math.max(1.8,Math.min(4.2,1.1+String(s).length*.05))}
var RE={DEFS:DEFS,RUHE:RUHE,waehle:waehle,dauer:dauer},NODE=typeof module!=='undefined'&&module.exports;

var L4=root.L4,D=root.document,A=root.L4MALER;if(!NODE&&(!L4||!A||!root.L4MARKT||/[?&]ml6?=0(?![0-9])/.test(root.location&&root.location.search||'')))return;
var MASS=NODE?52:L4.MASS,SKRIPT=!NODE&&D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),VS=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var X=null,Z=null,NEBEN=[],LETZT={},VORIGE='',PAUSE=3,STAPEL={},ZN=20261222,NR=0,UHR=0,AN=true,VERLAUF=[],AUF=[],DAT={zaun:[],leute:[]},GAST=null,GASTT=-999,HOLT=0,M={bereit:false,fehler:'',szenen:0,ab:0,ms:0,max:0,n:0,bytes:0};
function zf(){ZN=(ZN*16807)%2147483647;return ZN/2147483647}      // nur Darstellung
function zw(a,b){return a+zf()*(b-a)}
function eins(L){return L[Math.floor(zf()*L.length)]}
function B(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
var O='#22150c',F6=['#b3261c','#2f5f9a','#d9a52c','#3f7d46','#e8e0cc','#7a3a7e'];
function fehl(wo,e){M.fehler=wo+': '+String(e&&e.stack||e).slice(0,300);if(root.console)console.warn('ML6:',wo,e)}

// ══════ Wer ist da? ══════
var PLATZ=NODE?[]:A.plaetze,EX=[928,1020];
function MK(){return root.L4MALERKUNDEN||null}
function ML(){var m=root.L4MARKTLEBEN;return m&&m.leih&&m.ochse&&m.mess.bereit?m:null}
function pl(nr){var K=MK();return K?K.plaetze()[nr]:null}
function kunde(nr){var p=pl(nr),s=p&&p.s;return s&&s.fig&&s.st!=='geht'?s:null}
function anstehend(nr){var p=pl(nr);return !!(p&&(p.s||p.auf))}
function da(nr){var l=A.lage(nr);return l.bereit&&!l.heim&&!l.geht&&!l.tuch&&l.haltung!=='leer'&&l.haltung!=='schlafen'}
function frei(nr){return da(nr)&&!anstehend(nr)}      // er hat keinen Kunden und kann mitspielen
function uebt(nr){return frei(nr)&&A.lage(nr).haltung==='ueben'&&!!A.bild(nr)}
function einer(f){var L=[0,1].filter(f);return L.length?{nr:eins(L)}:null}
function tag(){return ![0,1].some(function(i){return A.lage(i).tuch})}
function leute(){return [0,1].some(function(i){var s=kunde(i);return s&&/kommt|bereit/.test(s.st)||pl(i)&&pl(i).s&&pl(i).s.st==='geht'})}
function sicht(){var c=L4.kamera(),w=c.cw/2/c.z,h=c.ch/2/c.z;return c.z>=.5&&974>c.x-w-20&&974<c.x+w+20&&1760>c.y-h&&1760<c.y+h+20}

// ══════ Sagen ══════
function zieh(k){var L=k.split('.').reduce(function(o,n){return o&&o[n]},X);return Array.isArray(L)?root.L4MARKT.stapel(STAPEL,k,L,zf):L||''}
function still(z){if(z.bl){L4.zeige(z.bl,null);z.bl=null}}
// Der Maler an Staffelei nr sagt etwas (nie, solange dort ein Kunde redet); gibt die Lesezeit zurück
function sprich(z,nr,s,sek){if(!s||!da(nr)||anstehend(nr))return 0;sek=sek||dauer(s);still(z);var l=A.lage(nr),w={x:Math.round(l.x),y:Math.round(l.y-MASS-12-l.kiste)};z.v.s.push(s);if(L4.zeige)L4.zeige(w,s,{ms:sek*1000,breit:112,bei:nr?.58:.42});z.bl=w;return sek}
function sag(z,nr,k,sek){return sprich(z,nr,zieh(k),sek)}
// Wer gerade ohne Kunden dasteht, gibt seinen Senf dazu
function senf(z,k,sek){var o=einer(frei);return o?sag(z,o.nr,k,sek):0}

// ══════ Figuren ══════
// Haltung über die laufende legen: b = Bild im Streifen (0 steht, 2 Daumen, 3 Auge, 4–8 tupft, 9 Farbe, 10 begutachtet, 11 zeigt, 12 redet, 13 Arme hoch, 14 reicht)
function pose(z,nr,b,o){if(b==null){delete z.p[nr];A.pose(nr,null);return}z.p[nr]=Object.assign({b:b,dx:0,h:0,a:0},o||{});A.pose(nr,z.p[nr])}
function* huepf(z,nr,h,s,b){if(b!=null||!z.p[nr])pose(z,nr,b||0);var q=z.p[nr],t=0;while(t<s){t+=yield 0;q.h=Math.sin(Math.min(1,t/s)*Math.PI)*h;L4.neuZeichnen()}q.h=0}
function* ruettel(z,nr,n,w){var q=z.p[nr];if(!q)return;for(var i=0;i<n;i++){q.dx=i&1?-w:w;L4.neuZeichnen();yield .06}q.dx=0}
function ding(z,o){o=Object.assign({x:0,y:0,h:0,vor:0},o);var f=o.f=L4.figur({id:'ml6-'+(++NR),art:o.art,x:Math.round(o.x),y:Math.round(o.y),fy:o.y+o.vor,bw:o.bw||40,bh:o.bh||90,unten:6,male:function(g){if(!o.aus)o.mal(g,Math.round(o.x),Math.round(o.y-o.h),o)}});
 o.setz=function(x,y,h){o.x=x;o.y=y;if(h!=null)o.h=h;f.x=Math.round(x);f.y=Math.round(y);f.fy=y+o.vor;L4.neuZeichnen()};o.raus=function(){if(o.f){L4.entferne(f.id);o.f=null}};if(z)z.a.push(o);return o}
function* wurf(o,x,y,h,s,bogen){var x0=o.x,y0=o.y,h0=o.h,t=0;while(t<s){t+=yield 0;var u=Math.min(1,t/s);o.setz(x0+(x-x0)*u,y0+(y-y0)*u,h0+(h-h0)*u+Math.sin(u*Math.PI)*(bogen==null?16:bogen))}}
function schatten(g,x,y,r){B(g,x-r,y-1,r*2,2,'rgba(29,22,12,.24)');B(g,x-r+2,y-2,r*2-4,4,'rgba(29,22,12,.14)')}
function spritz(x,y,n){var m=ML();if(m)m.wirf(x,y,n,'farbe')}
// kleine Zeichen über dem Kopf: stern, ruf, punkte, blau
function zeichen(z,x,y,art,sek){var t0=UHR,d=sek||1.1;x=Math.round(x);y=Math.round(y);var id='ml6-z'+(++NR%6);L4.leben({id:id,ebene:'oben',fps:15,rect:{x:x-20,y:y-24,w:40,h:32},male:function(g){var u=(UHR-t0)/d,i,h;if(u<0||u>=1)return;h=Math.round(u*6);g.globalAlpha=u>.7?(1-u)/.3:1;
  if(art==='stern')for(i=0;i<4;i++){var a=u*7+i*1.57,sx=Math.round(x+Math.cos(a)*11),sy=Math.round(y+Math.sin(a)*4);B(g,sx-1,sy-3,2,6,'#f0c64e');B(g,sx-3,sy-1,6,2,'#f0c64e')}
  else if(art==='punkte'){B(g,x-13,y-13,26,12,O);B(g,x-12,y-12,24,10,'#f3e2b8');B(g,x-2,y-2,4,3,O);for(i=0;i<3;i++)if(u*4>i)B(g,x-8+i*7,y-8,3,3,O)}
  else{B(g,x-3,y-18-h,6,12,O);B(g,x-2,y-17-h,4,10,'#e23b26');B(g,x-3,y-5-h,6,6,O);B(g,x-2,y-4-h,4,4,'#e23b26')}g.globalAlpha=1}});z.l.push(id);neben(function*(){yield d+.1;L4.entferne(id)})}
function neben(f){var n={it:f(),w:0};NEBEN.push(n);return n}
// Farbspuren im Gras, verblassen von selbst
var SPUR=[],SPURL=null;
function spur(x,y,c){SPUR.push([Math.round(x),Math.round(y),c,UHR]);if(SPUR.length>44)SPUR.shift();if(!SPURL)SPURL=L4.leben({id:'ml6-spur',ebene:'sortiert',fy:1694,fps:4,rect:{x:860,y:1716,w:460,h:140},male:function(g){SPUR.forEach(function(q){var u=(UHR-q[3])/26;if(u>=1)return;g.globalAlpha=.85*(1-u);B(g,q[0],q[1],3,2,q[2]);B(g,q[0]-1,q[1]-2,1,1,q[2]);B(g,q[0]+1,q[1]-3,1,1,q[2]);B(g,q[0]+3,q[1]-2,1,1,q[2])});g.globalAlpha=1}})}

// ══════ Die Katze ══════ ein echtes Tier (katze.js), lebt am Markt; der Stuhl TAKEN gehört ihr
var KZ={wo:'weg',b:null,o:null,laedt:0,seit:-999},SITZ={x:994,y:1753.4,h:20},TOR={x:1262,y:1834};
function katzeLaden(){if(KZ.b||KZ.laedt)return;KZ.laedt=1;root.L4MARKT.werk.frage('malerbild',{katze:1}).then(function(r){KZ.b=r.bilder[0];M.bytes+=KZ.b.bytes},function(e){fehl('cat',e)})}
function katzeMal(g,x,y,o){var b=KZ.b,i=o.i;if(!b)return;if(o.geht)i=Math.floor(o.weg/3)%8;if(o.boden)schatten(g,x,Math.round(o.y),9);g.globalAlpha=o.al==null?1:o.al;if(o.li){g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(b.bild,i*b.cw,0,b.cw,b.ch,-b.ax,-b.ay,b.cw,b.ch);g.restore()}else g.drawImage(b.bild,i*b.cw,0,b.cw,b.ch,x-b.ax,y-b.ay,b.cw,b.ch);g.globalAlpha=1}
function katze(){if(KZ.o)return KZ.o;KZ.o=ding(null,{art:'tier',x:TOR.x,y:TOR.y,i:8,li:true,weg:0,boden:true,al:0,bw:60,bh:80,mal:katzeMal});return KZ.o}
function katzeFort(){if(KZ.o){L4.entferne(KZ.o.f.id);KZ.o=null}KZ.wo='weg';KZ.seit=UHR}
function* trab(o,x,y,v,farbe){o.geht=true;var d,dt=0,n=0;if(Math.abs(x-o.x)>2)o.li=x<o.x;while((d=Math.hypot(x-o.x,y-o.y))>.6){var s=Math.min(d,v*dt);o.weg+=s;n+=s;if(farbe&&n>7){n=0;spur(o.x+(o.li?5:-5),o.y-(o.weg/7&1?0:2),farbe)}o.setz(o.x+(x-o.x)/d*s,o.y+(y-o.y)/d*s);dt=yield 0}o.geht=false;o.i=8}
function* sprung(o,x,y,h,s,bogen){if(Math.abs(x-o.x)>3)o.li=x<o.x;o.i=13;L4.neuZeichnen();yield .35;o.i=12;o.boden=false;yield* wurf(o,x,y,h,s,bogen)}
function* katzeKommt(o){if(KZ.wo==='stuhl'){o.i=8;yield .7;yield .5;o.li=false;o.vor=0;yield* sprung(o,1006,1800,0,.42,8);o.boden=true;o.i=8;KZ.wo='da';yield .2;return}KZ.wo='da';var t=0;while(t<.4){t+=yield 0;o.al=Math.min(1,t/.4);L4.neuZeichnen()}o.al=1;yield* trab(o,1150,1828,58);yield* trab(o,1040,1826,58)}
function* katzeAufStuhl(o){yield* trab(o,1012,1790,46);o.i=8;yield .4;yield* sprung(o,SITZ.x,SITZ.y,SITZ.h,.45,12);o.boden=false;o.i=8;o.li=true;KZ.wo='stuhl';KZ.seit=UHR;yield .5}

szene('stuhl','katze',function(){return KZ.b&&KZ.wo==='weg'&&!leute()&&!kunde(0)&&!kunde(1)?{}:null},function*(z){var o=katze();yield* katzeKommt(o);yield* katzeAufStuhl(o);for(var i=0;i<5;i++){o.i=i&1?15:14;L4.neuZeichnen();yield .28}o.i=9;L4.neuZeichnen();yield .5;senf(z,'stuhl');o.i=10;L4.neuZeichnen();yield 3});

// Über die nasse Leinwand: oben auf die Kante, quer hinunter, die Pfoten bleiben auf dem Bild
szene('katze','katze',function(){return KZ.b&&KZ.wo!=='da'&&!leute()&&!kunde(0)&&!kunde(1)?einer(uebt):null},function*(z,q){var nr=q.nr,o=katze(),ex=EX[nr],r=nr?1:-1,c=eins(['#2f5f9a','#b3261c','#3f7d46']),i;yield* katzeKommt(o);yield* trab(o,ex-r*22,1800,56);z.nr=nr;o.vor=4;
 pose(z,nr,10);yield* sprung(o,ex,1775,51,.5,12);o.i=8;o.li=!nr;L4.neuZeichnen();yield .5;pose(z,nr,0);sag(z,nr,'katze.sieht',2);yield 1.1;o.i=14;L4.neuZeichnen();yield .3;o.i=9;yield .5;
 // schräg über das Bild nach unten
 o.geht=true;var x0=ex+r*7,x1=ex-r*7,t=0,n=0;o.li=x1<x0;yield* wurf(o,x0,1775,44,.3,2);while(t<1.9){t+=yield 0;var u=Math.min(1,t/1.9);o.weg+=.35;o.setz(x0+(x1-x0)*u,1775,44-20*u);if(u*6>n){n++;var px=Math.round(10+(x0+(x1-x0)*u-ex)),py=Math.round(5+u*18);A.kleckse(nr,[[px-1,py,3,2,c],[px-2,py-2,1,1,c],[px,py-3,1,1,c],[px+2,py-2,1,1,c]]);spritz(ex,1748,1)}}
 pose(z,nr,13);yield* sprung(o,ex-r*30,1802,0,.4,6);o.vor=0;o.boden=true;o.i=8;yield .15;sag(z,nr,'katze.weg');yield* ruettel(z,nr,6,1);yield* trab(o,1030,1824,66,c);pose(z,nr,0);yield 1.2;pose(z,nr,10);yield .8;pose(z,nr,null);
 if(zf()<.5){yield* katzeAufStuhl(o);o.i=14;yield .6;o.i=10;L4.neuZeichnen();yield .5}else{yield* trab(o,1150,1828,60,c);yield* trab(o,TOR.x,TOR.y,60,c);for(t=0;t<.4;){t+=yield 0;o.al=1-t/.4;L4.neuZeichnen()}katzeFort()}});

// ══════ Der Ochse ══════ ein echtes Zugtier vom Ring, der Stallknecht holt es zurück (marktleben.js). Läuft nebenher
var FARBZIEL={n:'farbe',P:[[838,1936],[846,1862],[868,1836]],ne:true,k:'ochse.weg'},OCHSE=null;
szene('ochse','ochse',function(){return ML()&&!OCHSE&&!leute()&&!kunde(0)?{}:null},function*(z){var S,n=0,ge=0;S=ML().ochse(FARBZIEL,function(x,y,t,dt){n+=dt;
   if(n>.34){n=0;if(!OCHSE.m){OCHSE.m=ding(null,{x:x+42,y:1852,mal:function(g,X){var w=Math.sin(UHR*8)>0?1:0;B(g,X-5,1809,8,3,'#b3261c');B(g,X-3,1812,1,2+w*2,'#b3261c');B(g,X+1,1811-w,5,3,O);B(g,X+1,1812-w,4,1,'#e2543c')}})/* Maul rot verschmiert, die Zunge geht hin und her */}L4.neuZeichnen();if(zf()<.3)spritz(x+44,1812,1)}
   if(!ge&&t>1.4&&!Z){ge=1;var q={v:{s:[]},bl:null};OCHSE.z=q;if(senf(q,'ochse'))M.szenen++}});
 if(!S)return'';OCHSE={S:S,m:null};neben(function*(){while(!S.zuende){yield .3;if(OCHSE.m&&!weidet()){OCHSE.m.raus();OCHSE.m=null}}if(OCHSE.m)OCHSE.m.raus();OCHSE=null});yield .2});
function weidet(){return !!root.L4OCHSEN&&L4OCHSEN.ochsen().some(function(o){return o.weidet&&o.ru})}

// ══════ Der Gemalte ══════ kommt vom Tor, sieht sein Bild (am Zaun oder auf der Staffelei) und geht wortlos. Nur ein lebender eigener Mann, der gerade nichts zu tun hat und nicht im Bild steht
function gastSuche(){if(GAST||UHR-GASTT<150)return;var P=root.AT3SPIEL&&root.AT3SPIEL.kern&&root.AT3SPIEL.kern()||PROBE;if(!P||!P.glaDaten)return;var L=[],ok={},i;DAT.leute.forEach(function(l){if(!l.grund&&!(l.hp<50))ok[l.pid]=1});
 [0,1].forEach(function(nr){var s=kunde(nr);if(s&&s.st==='malt'&&ok[s.b.wen.id])L.push({id:s.b.wen.id,nr:nr,b:s.b.nr})});A.zaunListe().forEach(function(e,j){if(e&&e.b&&ok[e.b.wen.id])L.push({id:e.b.wen.id,zaun:j,b:e.b.nr})});
 L=L.filter(function(e){return !hierZuSehen(e.id)});if(!L.length)return;var e=L[Math.floor(zf()*L.length)];GASTT=UHR;GAST={laedt:1};P.glaDaten({person:e.id}).then(function(r){if(!r||!r.g)throw new Error('no data');return root.L4MARKT.werk.frage('malerbild',{gs:[{id:e.id,g:r.g,eigen:1}],gang:1})}).then(function(r){if(!r.bilder[0])throw new Error('no strip');e.s=r.bilder[0];M.bytes+=e.s.bytes;e.um=UHR;GAST=e},function(x){GAST=null;if(!/no /.test(String(x)))fehl('visitor',x)})}
function hierZuSehen(id){var N=root.L4LEUTE,c=L4.kamera(),w=c.cw/2/c.z,h=c.ch/2/c.z;return !!(N&&N.liste)&&N.liste().some(function(f){return +f.id===+id&&f.sicht&&Math.abs(f.x-c.x)<w&&Math.abs(f.fy-c.y)<h+60})}
function gastFort(){if(GAST&&GAST.s){M.bytes-=GAST.s.bytes;if(GAST.s.bild.close)GAST.s.bild.close()}GAST=null;GASTT=UHR}
function gastOrt(e){if(e.nr!=null){var s=kunde(e.nr);return s&&s.st==='malt'&&s.b.nr===e.b?{W:e.nr?[[826,1400],[826,1700],[846,1786],[872,1826],[1086,1826],[1078,1788]]:[[826,1400],[826,1700],[850,1770],[874,1783]],li:!!e.nr}:null}
 var z=A.zaunListe()[e.zaun];if(!z||!z.b||z.b.nr!==e.b)return null;var x=934+e.zaun*22.8;return{W:[[826,1400],[826,1690],[850,1745],[x-19,1743]],li:false}}
szene('modell','gast',function(){if(!GAST||GAST.laedt||leute())return null;var o=gastOrt(GAST);if(!o||UHR-GAST.um>90){gastFort();return null}return o},function*(z,o){var e=GAST,b=e.s,q=ding(z,{x:o.W[0][0],y:o.W[0][1],i:8,li:false,weg:0,bw:60,mal:function(g,x,y,q){var i=q.geht?Math.floor(q.weg/5.2)%8:q.i;g.drawImage(b.bild,i*b.cw,(q.li?1:0)*b.ch,b.cw,b.ch,x-b.ax,y-b.ay,b.cw,b.ch)}});
 // er kommt von oben ins Bild: das Stück davor muss niemand sehen
 z.gast=1;var c=L4.kamera(),oben=c.y-c.ch/2/c.z,i;q.setz(826,Math.max(1400,Math.min(1690,oben-8)));var geh=function*(x,y){var d,dt=0;q.geht=true;while((d=Math.hypot(x-q.x,y-q.y))>.6){var s=Math.min(d,62*dt);if(Math.abs(x-q.x)>3)q.li=x<q.x;q.weg+=s;q.setz(q.x+(x-q.x)/d*s,q.y+(y-q.y)/d*s);dt=yield 0}q.geht=false;q.i=8};
 for(i=1;i<o.W.length;i++)yield* geh(o.W[i][0],o.W[i][1]);q.li=o.li;L4.neuZeichnen();yield 1;q.i=9;L4.neuZeichnen();yield 2;zeichen(z,q.x,q.y-MASS-8,'punkte',2.2);yield 2.5;q.i=8;L4.neuZeichnen();yield .5;q.li=!q.li;L4.neuZeichnen();yield .7;q.li=!q.li;q.i=9;L4.neuZeichnen();yield .9;q.i=8;
 neben(function*(){yield 1.5;if(Z===z)senf(z,'modell')});for(i=o.W.length-2;i>0;i--)yield* geh(o.W[i][0],o.W[i][1]);yield* geh(826,Math.max(1400,Math.min(1690,oben-8)))});

// ══════ Szenen der beiden Maler ══════
szene('nasen','streit',function(){return frei(0)&&frei(1)?{}:null},function*(z){z.nr=2;var L=zieh('nasen'),a=zf()<.5?0:1,i;for(i=0;i<L.length;i++){var n=i&1?1-a:a;pose(z,n,[11,12,14,13][i%4]);pose(z,1-n,i&1?0:10);yield sprich(z,n,L[i])+.1}
 pose(z,0,3);pose(z,1,3);yield .5;[0,1].forEach(function(n){pose(z,n,13)});yield* ruettel(z,1-a,6,1);yield .3;pose(z,0,null);pose(z,1,null);yield .8});

szene('auge','missgeschick',function(){return einer(frei)},function*(z,o){var nr=o.nr,l=A.lage(nr);z.nr=nr;pose(z,nr,2);yield 1.4;pose(z,nr,0);yield .3;pose(z,nr,2,{dx:nr?-1:1});sag(z,nr,'auge.vor',1.7);yield 1.8;pose(z,nr,3);still(z);zeichen(z,l.x+(nr?-4:4),l.y-l.kiste-47,'stern',1.4);yield* ruettel(z,nr,8,1);yield .7;pose(z,nr,0);yield sag(z,nr,'auge.nach')*.9;pose(z,nr,null)});

szene('niesen','missgeschick',function(){return einer(uebt)},function*(z,o){var nr=o.nr,r=nr?-1:1,l=A.lage(nr),i,L;z.nr=nr;for(i=0;i<3;i++){pose(z,nr,10,{a:-r*.05*(i+1)});L4.neuZeichnen();yield .42}pose(z,nr,14,{a:r*.14,dx:r*3});zeichen(z,l.x,l.y-l.kiste-MASS-4,'ruf',.8);spritz(EX[nr],1742,14);
 for(L=[],i=0;i<30;i++){var c=F6[Math.floor(zf()*6)],s=1+(zf()*2|0);L.push([1+Math.floor(zf()*17),1+Math.floor(zf()*23),s,s,c])}A.kleckse(nr,L);yield .7;pose(z,nr,0);yield .6;pose(z,nr,10);yield sag(z,nr,'niesen')*.95;pose(z,nr,null);yield .4});

// Der Pinsel kommt ins Glas, das Glas an den Mund
szene('wein','missgeschick',function(){return einer(frei)},function*(z,o){var nr=o.nr,r=nr?-1:1,l=A.lage(nr),c=eins(['#2f5f9a','#3f7d46','#7a3a7e']),y=l.y-l.kiste,b=ding(z,{x:l.x+r*13,y:l.y,h:20+l.kiste,vor:.4,mal:function(g,x,y,b){B(g,x-3,y-7,7,9,O);B(g,x-2,y-6,5,7,'#8a6238');B(g,x-2,y-6,5,2,b.c||'#7a1f2c');B(g,x-2,y-3,5,1,'#c9ced0')}}),m;z.nr=nr;
 pose(z,nr,0);yield .7;pose(z,nr,9);yield .5;b.c=c;spritz(b.x,y-20,3);L4.neuZeichnen();yield .8;pose(z,nr,10);yield* wurf(b,l.x+r*8,l.y,37+l.kiste,.5,0);yield .9;yield* wurf(b,l.x+r*13,l.y,20+l.kiste,.35,0);
 m=ding(z,{x:l.x+r*4,y:l.y,h:40+l.kiste,vor:.5,mal:function(g,x,y){B(g,x-2,y,5,2,c);B(g,x-1,y+2,1,3,c);B(g,x+1,y+2,1,1,c)}});pose(z,nr,0);L4.neuZeichnen();yield .8;zeichen(z,l.x,y-MASS-4,'ruf',.8);yield sag(z,nr,'wein');b.aus=1;pose(z,nr,null);yield .5});

// Der Wind nimmt die Skizze mit. Steht drüben noch einer, landet sie in seinem Gesicht
szene('wind','wind',function(){return einer(uebt)},function*(z,o){var nr=o.nr,an=1-nr,trifft=frei(an),r=nr?-1:1,im=A.bild(nr),ex=A.extra(nr),p=pl(nr),l=A.lage(an),i,b,t0=UHR;z.nr=trifft?2:nr;
 var luft=L4.leben({id:'ml6-wind',ebene:'oben',fps:30,rect:{x:840,y:1690,w:260,h:130},male:function(g){for(var i=0;i<9;i++){var u=((UHR-t0)*.8+i*.137)%1,x=nr?1090-u*250:850+u*250,y=1702+i*12+Math.sin(u*6+i)*5;g.globalAlpha=.5*Math.sin(u*Math.PI);B(g,Math.round(x),Math.round(y),i%3?9:14,1,'#f4ecd8');if(i%3===0)B(g,Math.round(x+r*8),Math.round(y+4),3,2,'#8f9a3a')}g.globalAlpha=1}});z.l.push('ml6-wind');yield 1;pose(z,nr,0);
 b=ding(z,{x:EX[nr],y:1775,h:24,vor:60,w:0,bw:60,mal:function(g,x,y,b){g.save();g.translate(x,y-13);g.rotate(b.w);g.scale(b.k==null?1:b.k,1);B(g,-11,-14,22,28,O);g.drawImage(im,-10,-13,20,26);ex.forEach(function(q){B(g,q[0]-10,q[1]-13,q[2],q[3],q[4])});g.restore()}});
 for(i=0;i<8;i++){b.w=(i&1?.06:-.04)*r;b.setz(EX[nr]+(i&1),1775);yield .07}if(p&&p.selbst){p.ut=0;p.selbst.seed=(p.selbst.seed+7919)%2147483647}A.leinwand(nr,null);pose(z,nr,14,{dx:r*2});zeichen(z,A.lage(nr).x,A.lage(nr).y-MASS-6,'ruf',.8);
 var flug=function*(x,h,s,dreh){var x0=b.x,h0=b.h,w0=b.w,t=0;while(t<s){t+=yield 0;var u=Math.min(1,t/s);b.w=w0+(dreh-w0)*u+Math.sin(u*9)*.2*(1-u);b.k=Math.abs(Math.cos(u*Math.PI*2))*.6+.4;b.setz(x0+(x-x0)*u,1775,h0+(h-h0)*u+Math.sin(u*Math.PI)*34)}};
 if(trifft){yield* flug(l.x+(an?-3:3),30+l.kiste,1.3,r*6.4);b.k=1;b.w=r*.1;b.setz(b.x,1775,30+l.kiste);pose(z,an,13);L4.entferne('ml6-wind');yield* ruettel(z,an,10,1);pose(z,nr,13);yield sag(z,an,'wind.gesicht')*.95;b.vor=0;yield* wurf(b,b.x+(an?14:-14),1790,-6,.6,4);b.w=r*1.5;L4.neuZeichnen();pose(z,an,0);yield sag(z,nr,'wind.danach')*.9}
 else{yield* flug(EX[nr]+r*170,130,2.1,r*9);b.aus=1;pose(z,nr,0);L4.entferne('ml6-wind');yield sag(z,nr,'wind.weg')*.95}pose(z,nr,null);pose(z,an,null);yield .4});

// ══════ Tiere vom Markt ══════ (leih in marktleben.js; das Tier gehört solange der Szene)
function leih(z,n,wer,f){var m=ML(),S=m&&m.leih({n:'ml6-'+n,braucht:wer?[wer]:[],f:f});if(S)z.leih.push(S);return S}
function* bis(S,max,f){var t=0;while(!S.zuende&&t<(max||30)&&!(f&&f()))t+=yield .05;return !S.zuende}
function hundDa(){var m=ML(),h=m&&m.hund&&m.hund();return !!h&&!h.s&&Math.hypot(h.x-974,h.y-1700)<720}
function vogelDa(){var m=ML();return !!m&&m.kraehen().some(function(k){return !k.s&&!k.fl})}

szene('kritik','vogel',function(){return tag()&&vogelDa()?{nr:zf()<.5?0:1}:null},function*(z,o){var nr=o.nr,r=nr?1:-1,st=0,K=leih(z,'kritik','kraehe',function*(S,W){var a=W.kraehe();yield* W.flug(a,EX[nr]-r*3,1709,1775.5,190,44);st=1;a.li=r<0;yield* W.warte(.9);a.tut='pickt';yield* W.warte(.5);a.tut='';yield* W.warte(.4);a.tut='pickt';yield* W.warte(.4);a.tut='';a.li=r>0;yield* W.warte(1);a.tut='ruft';st=2;yield* W.warte(.9);a.tut='';yield* W.warte(1.6);st=3;W.wirf(a.x,a.y,2,'feder')});if(!K)return'';
 yield* bis(K,12,function(){return st});if(frei(nr)){z.nr=nr;pose(z,nr,10)}yield* bis(K,8,function(){return st>1});if(frei(nr)){if(uebt(nr)){A.kleckse(nr,[[11,3,2,4,'#f4f0e6'],[12,7,1,5,'#f4f0e6']])}pose(z,nr,12);yield sag(z,nr,'kritik')}else yield* bis(K,6);pose(z,nr,null);yield* bis(K,4)});

// Refund hält als Erster still
szene('hundmodell','hund',function(){return hundDa()&&!leute()&&!kunde(0)&&!kunde(1)?einer(frei):null},function*(z,o){var nr=o.nr,st=0,K=leih(z,'modell','hund',function*(S,W){var a=W.hund();if(!(yield* W.lauf(a,868,1826,76)))return;if(!(yield* W.lauf(a,nr?985:966,1806,70,{frech:1})))return;a.li=!nr;a.tut='sitzt';st=1;yield* W.warte(7);a.tut='kratzt';st=2;yield* W.warte(1.6);a.tut='';yield* W.lauf(a,868,1828,84,{frech:1})});if(!K)return'';
 if(!(yield* bis(K,20,function(){return st})))return;z.nr=nr;pose(z,nr,10);yield .6;pose(z,nr,2);yield 1.1;yield sag(z,nr,'hund.modell');pose(z,nr,5);yield .5;pose(z,nr,6);yield .5;pose(z,nr,9);yield .4;pose(z,nr,4);yield* bis(K,6,function(){return st>1});pose(z,nr,13);yield sag(z,nr,'hund.weg')*.8;pose(z,nr,null)});

// Refund sitzt hinter dem leeren Rahmen: ein fertiges Porträt für 90 Gold
szene('rahmen','hund',function(){return hundDa()&&!leute()?{}:null},function*(z){var st=0,K=leih(z,'rahmen','hund',function*(S,W){var a=W.hund();if(!(yield* W.lauf(a,868,1826,78)))return;if(!(yield* W.lauf(a,1052,1826,78)))return;if(!(yield* W.lauf(a,1060,1802,60,{frech:1})))return;if(!(yield* W.lauf(a,1086,1796,40,{frech:1})))return;a.li=false;a.tut='sitzt';st=1;yield* W.warte(6.5);a.tut='bellt';st=2;yield* W.warte(1.2);a.tut='';yield* W.lauf(a,1056,1804,60,{frech:1});yield* W.lauf(a,1050,1828,70,{frech:1});yield* W.lauf(a,868,1828,84)});if(!K)return'';
 if(!(yield* bis(K,24,function(){return st})))return;yield 1.2;var n=einer(frei);if(n){z.nr=n.nr;pose(z,n.nr,11);yield sag(z,n.nr,'rahmen');pose(z,n.nr,null)}yield* bis(K,8,function(){return st>1});yield 1.4});

// Die Rübe hält still, bis die Ratte kommt
szene('ruebe','ratte',function(){return ML()&&uebt(0)&&A.lage(0).modell===1?{nr:0}:null},function*(z){var st=0,K=leih(z,'ruebe','',function*(S,W){var q=W.ratte(1066,1740,{li:true}),mal=function(g,X,Y){Y-=7;B(g,X-5,Y-5,11,8,O);B(g,X-4,Y-4,9,6,'#e6dcc4');B(g,X-4,Y-4,9,2,'#a04a86');B(g,X-8,Y-7,4,2,'#4f6a2c');B(g,X-7,Y-4,3,1,'#6f8b44')};q.vor=20;if(!(yield* W.lauf(q,983,1744,52,{frech:1})))return;q.k=1;yield* W.warte(.7);q.k=0;yield* W.warte(.4);q.z=20;q.x=966;q.li=true;W.stell(q);q.k=1;st=1;yield* W.warte(1);A.ohneModell(true);z.ruebe=1;q.traegt=mal;q.k=0;st=2;W.stell(q);yield* W.warte(.8);q.z=0;q.x=984;q.li=false;W.stell(q);yield* W.lauf(q,1068,1742,74,{frech:1})});if(!K)return'';
 z.nr=0;yield* bis(K,12,function(){return st});pose(z,0,8);yield* bis(K,5,function(){return st>1});yield .9;pose(z,0,2);yield 1;pose(z,0,0);zeichen(z,A.lage(0).x,A.lage(0).y-MASS-6,'ruf',.8);yield sag(z,0,'ruebe');pose(z,0,12);yield 1;pose(z,0,null)});

// Ein Falter setzt sich auf die nasse Farbe und wird mitgemalt
szene('falter','falter',function(){return ML()?einer(uebt):null},function*(z,o){var nr=o.nr,r=nr?1:-1,ex=EX[nr],st=0,c=eins(F6.slice(0,4)),K=leih(z,'falter','',function*(S,W){var a=W.luft({x:ex-r*70,y:1690,fy:1775.6,w:8,h:9,u:8,fps:30,mal:function(g,X,Y,a){W.anker(g,'falter',a.sitzt?(Math.floor(UHR*1.6)%3?2:0):Math.floor(UHR*13)%3,X,Y,5,5);if(a.bunt){B(g,X-4,Y-3,3,2,c);B(g,X+2,Y-3,3,2,c);B(g,X-1,Y+3,1,3,c)}}}),t=0,x0=a.x;while(t<3){t+=yield;var u=Math.min(1,t/3);a.x=x0+(ex-3-x0)*u+Math.sin(t*5)*11*(1-u);a.y=1690+44*u+Math.sin(t*7)*7*(1-u);W.stell(a)}a.sitzt=true;st=1;while(st<2)yield;a.bunt=1;yield* W.warte(1);a.sitzt=false;st=3;t=0;while(t<3.4){t+=yield;a.x+=r*(26+Math.sin(t*4)*22)*.03;a.y-=(t<1?6:24)*.03+Math.sin(t*9)*.7;W.stell(a)}});if(!K)return'';
 z.nr=nr;yield* bis(K,6,function(){return st});pose(z,nr,10);yield 1;pose(z,nr,5);yield .5;pose(z,nr,9);yield .4;pose(z,nr,4);A.kleckse(nr,[[4,8,3,2,c],[8,8,3,2,c],[7,9,1,3,O]]);st=2;yield .6;pose(z,nr,0);yield sag(z,nr,'falter');pose(z,nr,null);yield* bis(K,4)});

// ══════ Aufstieg ══════ (kommt von selbst dran, sobald maler.js ihn meldet; tausch zieht ihm das neue Kleid an)
var AUFSTIEG={n:'aufstieg',art:'aufstieg',f:function*(z,o){var nr=o.nr,l=A.lage(nr),t0,r=nr?-1:1,x=l.x,y=l.y-l.kiste;z.nr=nr;z.trotz=1;pose(z,nr,10);yield .9;pose(z,nr,13);zeichen(z,x,y-MASS-6,'ruf',.9);yield* huepf(z,nr,7,.35,13);t0=UHR;
 // Farbwolke: erst hüllt sie ihn ein, dann zerstäubt sie
 L4.leben({id:'ml6-wolke',ebene:'sortiert',fy:l.y+1.2,fps:30,rect:{x:Math.round(x)-46,y:Math.round(y)-78,w:92,h:92},male:function(g){var u=(UHR-t0)/1.7,i;if(u<0||u>=1)return;for(i=0;i<72;i++){var a=i*2.399,q=Math.sqrt((i+.5)/72),e=u<.35?u/.35:1,v=u<.45?0:(u-.45)/.55,rr=Math.round((3+4*e)*(.75+(i*7%5)*.13)*(1-v));if(rr<1)continue;var px=Math.round(x+Math.cos(a)*q*(18*e+24*v)),py=Math.round(y-27+Math.sin(a)*q*(32*e+18*v)-v*9),c=F6[(i*5+(i/6|0))%6],h=Math.round(rr*.6);
   B(g,px-h-1,py-rr-1,h*2+2,rr*2+2,O);B(g,px-rr-1,py-h-1,rr*2+2,h*2+2,O);B(g,px-h,py-rr,h*2,rr*2,c);B(g,px-rr,py-h,rr*2,h*2,c);if(rr>2)B(g,px-h,py-rr+1,h,1,'rgba(255,250,230,.75)')}}});z.l.push('ml6-wolke');
 yield .68;z.tausch();spritz(x,y-30,12);yield .25;pose(z,nr,13);yield .9;L4.entferne('ml6-wolke');yield* huepf(z,nr,5,.3,13);pose(z,nr,11);yield sag(z,nr,'aufstieg.k'+o.kl);if(frei(1-nr)){pose(z,nr,0);pose(z,1-nr,12);yield sag(z,1-nr,'aufstieg.neid');pose(z,1-nr,null)}pose(z,nr,null);yield .5}};
function aufstieg(nr,kl,tausch){if(!M.bereit||!PROBE&&(!L4.laeuft||!L4.laeuft()||LAUFT<1)||!sicht()||!da(nr))return false;AUF=AUF.filter(function(a){if(a.nr!==nr)return true;a.tausch();return false});AUF.push({nr:nr,kl:kl,t:UHR,tausch:tausch});planen(0);return true}

// ══════ Regie ══════
var PROBE=null,LAUFT=0;
function los(d,o){var z={n:d.n,d:d,o:o,t:0,w:0,p:{},a:[],l:[],leih:[],v:{t:UHR,n:d.n,s:[]},nr:null,bl:null};if(d===AUFSTIEG)z.tausch=function(){if(!z.hat){z.hat=1;try{o.tausch()}catch(e){fehl('dress',e)}}};z.it=d.f(z,o);Z=z;var r;try{r=z.it.next();if(r.done){z.zu=1;var leer=r.value==='';ende(z,leer?'ging nicht':'fertig');return !leer}z.w=r.value||0}catch(e){fehl(d.n,e);ende(z,'Fehler');return false}LETZT[d.n]=UHR;VORIGE=d.art;M.szenen++;VERLAUF.push(z.v);if(VERLAUF.length>200)VERLAUF.shift();return true}
function ende(z,wie){z.v.wie=wie;z.v.d=UHR-z.v.t;if(z.tausch)z.tausch();for(var i=0;i<2;i++)if(z.p[i])A.pose(i,null);z.a.forEach(function(o){o.raus()});z.l.forEach(function(id){L4.entferne(id)});if(z.ruebe){neben(function*(){var t=0;while(t<9)t+=yield 1;A.ohneModell(false)})}if(z.gast)gastFort();
 if(wie!=='fertig'){still(z);var m=ML();z.leih.forEach(function(S){if(!S.zuende&&m)m.beende(S)});if(KZ.wo==='da')katzeHeim()}if(Z===z)Z=null;PAUSE=zw(PAUSEN[0],PAUSEN[1])}
function katzeHeim(){var o=KZ.o;if(!o)return;o.vor=0;neben(function*(){if(o.h>0)yield* wurf(o,o.x+6,1802,0,.3,4);o.boden=true;yield* trab(o,1150,1828,80);yield* trab(o,TOR.x,TOR.y,80);if(KZ.o===o)katzeFort()});KZ.wo='heim'}
function beende(){if(Z){var z=Z;M.ab++;try{z.it.return()}catch(e){}ende(z,'ab')}}
// Kommt an der Staffelei der laufenden Szene ein Kunde an, geht er vor (der Aufstieg spielt ohne Worte weiter)
function gestoert(z){if(z.trotz)return false;return z.nr!=null&&[0,1].some(function(i){return(z.nr===2||z.nr===i)&&(kunde(i)||!da(i))})}
function lauf1(q,dt){q.w-=dt;if(q.w>0)return true;var r=q.it.next(q.zeit==null?dt:q.zeit+dt);q.zeit=null;if(r.done)return false;q.w=r.value||0;if(q.w>0)q.zeit=q.w;return true}
function schritt(dt){UHR+=dt;LAUFT++;var i;for(i=NEBEN.length-1;i>=0;i--)try{if(!lauf1(NEBEN[i],dt))NEBEN.splice(i,1)}catch(e){fehl('side',e);NEBEN.splice(i,1)}
 if(SPURL&&SPUR.length&&UHR-SPUR[SPUR.length-1][3]>27){SPUR=[];L4.entferne('ml6-spur');SPURL=null}
 if(Z){var z=Z;z.t+=dt;if(gestoert(z)||z.t>70){beende();return}try{if(!lauf1(z,dt))ende(z,'fertig')}catch(e){fehl(z.n,e);ende(z,'Fehler')}return}
 AUF=AUF.filter(function(a){if(!da(a.nr)||UHR-a.t>45){a.tausch();return false}return true});if(AUF.length){var a=AUF.shift();los(AUFSTIEG,a);return}
 // Auch die Katze hat einmal genug vom Stuhl
 if(KZ.wo==='stuhl'&&KZ.o){var u=(UHR-KZ.seit)%7;i=UHR-KZ.seit>4?u<5.6?10+(Math.floor(u/1.4)&1):u<6.2?9:14:KZ.o.i;if(KZ.o.i!==i){KZ.o.i=i;L4.neuZeichnen()}if(UHR-KZ.seit>170&&!leute()){var o=KZ.o;neben(function*(){yield* katzeKommt(o);katzeHeim()});KZ.wo='da'}}
 if(!AN)return;gastSuche();if((PAUSE-=dt)>0)return;var t=tag(),K=[];DEFS.forEach(function(d){if(!t&&d.n!=='stuhl'||LETZT[d.n]!=null&&UHR-LETZT[d.n]<RUHE)return;var o=d.wenn();if(o)K.push({d:d,o:o})});var k=waehle(K,LETZT,UHR,zf,VORIGE);if(!k||!los(k.d,k.o)){PAUSE=1;if(k)LETZT[k.d.n]=UHR-RUHE+25}}
function holen(){var P=PROBE||root.AT3SPIEL&&root.AT3SPIEL.kern&&root.AT3SPIEL.kern();if(!P||!P.malerDaten||UHR-HOLT<12&&HOLT)return;HOLT=UHR||.01;P.malerDaten().then(function(d){if(d)DAT={zaun:d.zaun||[],leute:d.leute||[]}},function(e){fehl('data',e)})}
var RAF=0,TO=0,LETZTT=0,HAND=false;
function takt(){RAF=0;TO=0;if(HAND)return;var n=root.performance.now(),K=root.AT3KUNDEN;if(!M.bereit||!A.mess.bereit||!L4.laeuft||!L4.laeuft()||K&&K.angehalten&&K.angehalten()){LETZTT=0;planen(600);return}
 if(!sicht()){if(LETZTT&&n-LETZTT>4000){beende();AUF.forEach(function(a){a.tausch()});AUF=[]}if(!LETZTT)LETZTT=n;planen(1000);return}
 katzeLaden();holen();var dt=LETZTT?Math.min(Z||NEBEN.length?.08:.3,(n-LETZTT)/1000):0;LETZTT=n;schritt(dt);var ms=root.performance.now()-n;M.ms+=ms;M.max=Math.max(M.max,ms);M.n++;planen()}
function planen(ms){if(HAND||RAF)return;if(ms==null&&(Z||NEBEN.length)){if(TO){clearTimeout(TO);TO=0}RAF=root.requestAnimationFrame(takt);return}if(TO){if(ms!==0)return;clearTimeout(TO)}TO=setTimeout(takt,ms==null?250:ms)}

if(NODE){module.exports=RE;return}
root.L4MALERLEBEN=Object.assign({mess:M,laeuft:function(){return Z?Z.n:''},verlauf:function(){return VERLAUF},texte:function(){return X},aufstieg:aufstieg,beende:beende,
 starte:function(n){if(Z)return false;var d=DEFS.filter(function(d){return d.n===n})[0],o=d&&d.wenn();return !!o&&los(d,o)},moeglich:function(n){var d=DEFS.filter(function(d){return d.n===n})[0];return !!(d&&d.wenn())},
 // Werkzeuge und Tests
 hand:function(an){HAND=!!an;if(!an)planen(0)},schritt:schritt,laden:function(){katzeLaden();HOLT=0;holen()},an:function(a){AN=!!a},probe:function(k){PROBE=k;HOLT=0},neu:function(){LETZT={};GASTT=-999;PAUSE=.5;VORIGE=''},_:{get Z(){return Z},get GAST(){return GAST},get OCHSE(){return OCHSE},KZ:KZ,NEBEN:NEBEN,get SPUR(){return SPUR},uhr:function(){return UHR}}},RE);
root.fetch(BASIS+'../sprache/maler-en.json'+(VS?'?v='+VS:'')).then(function(r){if(!r.ok)throw new Error('maler-en.json '+r.status);return r.json()}).then(function(j){X=j.ml6;M.bereit=!!X;planen(1500)}).catch(function(e){fehl('texts',e)});
})(typeof self!=='undefined'?self:this);
