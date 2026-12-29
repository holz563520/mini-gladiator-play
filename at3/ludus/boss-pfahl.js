// WAS DIE DATEI TUT: Spielfeld 4.0, „The Encore Wing“ (GEFAENGNIS_FAHRPLAN.md, Schritt BG8): der Gast bei den Barden, als Bild. Einer der 90 Berüchtigten steht angekettet links der Straße, den drei
// Barden gegenüber. self.L4BOSSPFAHL, reine Darstellung; Gesang, Sprüche von selbst und Tauschen kommen mit BG9.
// · Platz nachgemessen: rechts bei den dreien ist nichts mehr frei (Laute ab x 838, Schilder bis 934, Zelt ab 932). Links steht er auf x 746, y 1421: vor dem Torturm (Fuß 1384), hinter dem Dach von
//   Arms (ab 1427), neben der Straße (ab 782). Der breiteste Gast reicht singend von 714 bis 778, der höchste (Hörner) bis 1350. Sein Pfosten steht links davon auf x 706, alle Schilder hängen noch weiter
//   links, darum überlappt nie ein Hut oder Horn ein Schild. Frei bleiben Straße, Tor, Zelt, Arms und die sechs Zuhörerplätze der Barden.
// · Sammelplätze ausziehender Trupps (auszug.js), die hier lagen, rücken an den Straßenrand, solange der Pfosten steht.
// · Figur: Bildbogen gast/<Kennung>.webp aus dem 1.0-Figurenzeichner samt Kennzeichen (tools/bg-pfahl-bild.cjs bogen), Maße in boss-pfahl.json. Geladen ist immer nur der eine, der dort steht.
//   Masken bleiben ganz: Dort singt der Kopf mit, ein Mund ist nicht zu sehen.
// · Kette: Seilrechnung wie bei den Barden, vom Ring am Pfosten zur Schelle am hinteren Fuß, also nie quer über den Körper. Ist niemand da, liegt sie mit offener Schelle am Boden.
// · Feste Schnittstelle: setze(id oder null) → Promise(true, sobald er steht), haltung(name, ms), mund(0…1), schlag(), blase(text, ms, {breit, bei}), ort, tippen und leer (ersetzbar, BG9: Karte beim Gast, Liste an der leeren Kette), lage().
//   Haltungen: stehen, singen, schlafen und schmollen bleiben, meckern läuft einmal; mit ms jede nur so lange, danach steht er, nachts schläft er.
// · Pfosten, Schild und Kette erscheinen erst, wenn der erste Boss im Kerker sitzt (kern.zustand.kerker, Ereignis at3:kerker) oder setze(id) jemanden bringt. Wer dort steht, kommt aus pfahl des Kerkerbuchs
//   (BG2); folgen=false schaltet das ab, dann führt nur noch setze() (so macht es BG9, barde/boss-auftritt.js).
// · Leistung: ein drawImage für ihn, eines für die ruhende Kette; außer Sicht steht alles still.
// Nichts im Spielstand, kein Spielzufall. Notausschalter ?bg8=0, ?bg=0. Texte: sprache/boss-pfahl-en.json, seine Sätze aus bossrede.js (erst beim ersten Antippen geladen).
(function(root){
'use strict';
function pk7(u){var F=self.AT3FELDFIGUR;return F?F.pfad(u):u}/* PK7a (feldfigur.js): neue Köpfe und Körper */
var ORT={x:746,y:1421},PFOSTEN={x:706,y:1419,h:45},RING={x:710,y:1405},GLIEDER=13,GLIED=3.4,SPERRE={x:696,y:1402,w:78,h:24};
var DAUER={stehen:0,singen:0,meckern:4200,schmollen:0,schlafen:0},TAKT=600;
// Sammelplätze, die dem Pfosten weichen: [alt x, y, neu x, y], alle am Straßenrand, keiner näher als 24 Punkte an einem anderen
var UMZUG=[[752,1400,770,1384],[726,1412,842,1390],[756,1428,768,1452],[700,1402,848,1418]];
function mundBild(v){return v<.15?0:v<.55?1:2}
// Bild einer Haltung nach u ms, m Mundbild, s Schlag (0 aus, 1 getroffen), p Gestenpaar 0/1: Nummer innerhalb der Haltung; reine Rechnung
function bildVon(n,u,m,s,p){if(!(u>0))u=0;
 if(n==='stehen')return u%4700>4560?4:Math.floor(u/560)%4;
 if(n==='singen')return(p*2+s)*3+m;
 if(n==='meckern')return(Math.floor(u/420)%2)*2+(m?1:0);
 if(n==='schmollen'){var w=u%5200;return w>5040?3:w>3000&&w<4200?(Math.floor((w-3000)/200)%2?1:0):w>4400?2:0}      // tippt mit dem Fuß, scharrt
 if(n==='schlafen')return[0,1,2,1][Math.floor(u/900)%4];
 return 0}
if(typeof module!=='undefined'&&module.exports){module.exports={ORT:ORT,PFOSTEN:PFOSTEN,RING:RING,GLIEDER:GLIEDER,GLIED:GLIED,SPERRE:SPERRE,DAUER:DAUER,UMZUG:UMZUG,bildVon:bildVon,mundBild:mundBild};return}
var L4=root.L4,LOC=root.location&&root.location.search||'';if(!L4||!L4.MV||/[?&]bg8?=0(?![0-9])/.test(LOC))return;
var D=root.document,SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',Q=V?'?v='+V:'',O='#22150c';
var TX=null,DATEN=null,KB=null,ZB=null,GAST=null,WILL=null,RUF=0,DA=false,ZEIT=null,NACHT=null,TEST=null,MESS={bereit:false,fehler:'',bilder:0,ms:0,max:0,bytes:0};
function jetzt(){return ZEIT!=null?ZEIT:root.performance.now()}
function nacht(){if(NACHT!=null)return NACHT;var G=root.L4GEB;return!!(G&&G.nacht&&G.nacht())}
var zn=(Math.random()*1e6)|1;function zf(){zn=(zn*16807)%2147483647;return zn/2147483647}      // nur Darstellung, kein Spielzufall
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function bild(w,h,s,f){var c=L4._leinwand(w*s,h*s),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.scale(s,s);f(g);return c}
function json(u){return root.fetch(pk7(u+Q)).then(function(r){if(!r.ok)throw Error(u+' '+r.status);return r.json()})}

// ── Pfosten mit Schild und Zettel (ein Bild, hinter ihm); Zettel je nach Gast ──
var PB={x:640,y:1372,w:74,h:50};
function pfostenMalen(art){return bild(PB.w,PB.h,1,function(g){var M=root.L4MARKT,px=PFOSTEN.x-PB.x,fy=PFOSTEN.y-PB.y,y,i;
 g.globalAlpha=.28;g.fillStyle='#1d160c';g.beginPath();g.ellipse(px+2,fy-.5,9,2.4,0,0,7);g.fill();g.globalAlpha=1;
 for(y=fy-PFOSTEN.h;y<fy;y++){R(g,px-4,y,8,1,O);R(g,px-3,y,6,1,(y*7%19)<3?'#5c3f24':'#76532f');R(g,px-3,y,1,1,'#a07a48');R(g,px+2,y,1,1,'#4a3119')}
 [[-1,-1],[1,0],[-3,1]].forEach(function(q){R(g,px+q[0],fy-PFOSTEN.h+q[1],2,2,'#8a6238')});R(g,px-4,fy-PFOSTEN.h,2,1,'rgba(0,0,0,0)');
 for(i=0;i<5;i++)R(g,px-8+i*3.4,fy-3+(i%2),4,3,['#8a8272','#6d6658','#a19985'][i%3]);
 R(g,px-5,RING.y-PB.y-3,10,4,O);R(g,px-4,RING.y-PB.y-2,8,2,'#6a6a62');R(g,px+2,RING.y-PB.y-1,4,5,O);R(g,px+3,RING.y-PB.y,2,3,'#9a9a90');      // Eisenband, Ring zum Gast hin
 // Schilder hängen schief am linken Arm: die Schrift Buchstabe für Buchstabe versetzt, damit sie lesbar bleibt
 function schief(w,h,x,y0,k,f){var c=bild(w,h,1,f);for(var j=0;j<w;j++)g.drawImage(c,j,0,1,h,x+j,y0+Math.round((j-w/2)*k),1,h)}
 function zeile(s,cx,y0,k,c){if(!M||!M.klein)return;var x=Math.round(cx-M.kleinB(s)/2);for(var j=0;j<s.length;j++){M.klein(g,s[j],x,y0+Math.round((x+1-cx)*k),c,'left');x+=M.kleinB(s[j])+1}}
 schief(60,13,8,5,.05,function(q){R(q,0,0,60,13,O);R(q,1,1,58,11,'#a27a47');R(q,1,1,58,1,'#c49a60');R(q,1,7,58,1,'#8a6438');R(q,0,10,2,3,O);[[2,2],[56,2],[56,9]].forEach(function(n){R(q,n[0],n[1],2,2,'#d6d1c0')})});zeile(TX.schild,38,9,.05,'#24150b');
 schief(56,18,9,20,-.05,function(q){R(q,0,0,56,18,O);R(q,1,1,54,16,'#e9dcb6');R(q,1,1,54,1,'#fbf3d8');R(q,51,13,4,4,'#b9a878');R(q,27,0,2,3,'#8a2a1e')});TX.zettel[art].forEach(function(s,j){zeile(s,37,23+j*7,-.05,j||art==='leer'?'#9a2a1c':'#3a2818')})})}
function gliederMalen(){return bild(40,5,2,function(g){for(var q=0;q<4;q++)for(var a=0;a<2;a++){g.save();g.translate((q*2+a)*5+2.5,2.5);g.rotate([0,Math.PI/2,Math.PI/4,-Math.PI/4][q]);if(a){R(g,-2.4,-.8,4.8,1.6,'#1b1815');R(g,-2,-.4,4,.8,'#a5a298')}else{R(g,-2.4,-1.5,4.8,3,'#1b1815');R(g,-2,-1.1,4,2.2,'#6f6a5e');R(g,-2,-1.1,4,.8,'#a5a298');R(g,-1,-.5,2,1,'#1b1815')}g.restore()}})}
function zMalen(){var Z=[0,0,5,3,1,1,2,2,1,1,3,1,0,4,5];return bild(8,8,3,function(g){for(var o=0;o<2;o++)for(var i=0;i<Z.length;i+=3){var e=o?0:.6;R(g,1+Z[i]-e,1+Z[i+1]-e,Z[i+2]+2*e,1+2*e,o?'#f3ead0':O)}})}

// ── Kette ── vom Ring zur Schelle (ohne Gast zu einer offenen Schelle am Boden); der Boden steigt zum Pfosten hin kaum
var KX=new Float32Array(GLIEDER),KY=new Float32Array(GLIEDER),AX=new Float32Array(GLIEDER),AY=new Float32Array(GLIEDER),EX=0,EY=0,KT=0,RUHE=0,STOSS=0,KBILD=null,KOX=0,KOY=0,FERTIG=false;
function boden(i){return PFOSTEN.y-1+(i/(GLIEDER-1))*1.6+(i%3)*.4}
function ketteEnde(){if(GAST){EX=ORT.x+GAST.m[4];EY=ORT.y+GAST.m[5]}else{EX=RING.x+25;EY=ORT.y-1}for(var i=0;i<GLIEDER;i++){var u=i/(GLIEDER-1);KX[i]=AX[i]=RING.x+(EX-RING.x)*u;KY[i]=AY[i]=Math.min(boden(i),RING.y+(EY-RING.y)*u+Math.sin(u*3.14)*14)}RUHE=0;FERTIG=false;KT=0}
function schritt(){var e=GLIEDER-1,i,k,dx,dy,d,z,weit=0;if(STOSS){RUHE=0;FERTIG=false}else if(RUHE>12)return;
 for(i=1;i<e;i++){dx=KX[i]-AX[i];dy=KY[i]-AY[i];weit=Math.max(weit,Math.abs(dx),Math.abs(dy));AX[i]=KX[i];AY[i]=KY[i];dx=Math.max(-1.4,Math.min(1.4,dx));dy=Math.max(-1.4,Math.min(1.4,dy));KX[i]+=dx*(KY[i]>=boden(i)-.1?.5:.95);KY[i]+=dy*.95+.17;if(STOSS&&i>e-6)KY[i]-=STOSS*(i-e+6)*.3}STOSS=0;RUHE=weit<.2?RUHE+1:0;
 for(k=0;k<14;k++){var zug=0;KX[0]=RING.x;KY[0]=RING.y;KX[e]=EX;KY[e]=EY;for(i=0;i<e;i++){dx=KX[i+1]-KX[i];dy=KY[i+1]-KY[i];d=Math.sqrt(dx*dx+dy*dy)||1;if(d<=GLIED)continue;if(d-GLIED>zug)zug=d-GLIED;z=(d-GLIED)/d*.5;if(i){KX[i]+=dx*z;KY[i]+=dy*z}if(i+1<e){KX[i+1]-=dx*z;KY[i+1]-=dy*z}}
  for(i=1;i<e;i++)if(KY[i]>boden(i))KY[i]=boden(i);if(zug<.02)break}
 KX[0]=RING.x;KY[0]=RING.y;KX[e]=EX;KY[e]=EY}
function glieder(g,x,y){for(var i=0;i<GLIEDER-1;i++){var dx=KX[i+1]-KX[i],dy=KY[i+1]-KY[i],q=Math.abs(dx)>1.6*Math.abs(dy)?0:Math.abs(dy)>1.6*Math.abs(dx)?1:dx*dy>0?2:3;g.drawImage(KB,(q*2+(i&1))*10,0,10,10,x+(KX[i]+KX[i+1])/2-2.5,y+(KY[i]+KY[i+1])/2-2.5,5,5)}
 if(!GAST){R(g,x+EX-1,y+EY-5,9,6,'#1d1b19');R(g,x+EX,y+EY-4,7,1.5,'#a9a9a0');R(g,x+EX,y+EY-2.5,2,2.5,'#5c5c56');R(g,x+EX+5,y+EY-2.5,2,1,'#5c5c56');R(g,x+EX+2,y+EY-2.5,3,3.5,'#8b6d44')}}      // offene Schelle
function kette(g,t){var i,n;if(!KT||t<KT||t-KT>1500){for(i=0;i<60;i++)schritt();KT=t}else{n=Math.min(4,Math.floor((t-KT)/16.7));if(n){for(i=0;i<n;i++)schritt();KT=t-Math.min(16,(t-KT)-n*16.7)}}
 if(RUHE<=12){glieder(g,0,0);return}
 if(!FERTIG){KOX=Math.floor(RING.x)-5;KOY=RING.y-6;if(!KBILD)KBILD=L4._leinwand(96,56);var k=KBILD.getContext('2d');k.setTransform(1,0,0,1,0,0);k.clearRect(0,0,96,56);k.imageSmoothingEnabled=false;k.setTransform(2,0,0,2,0,0);glieder(k,-KOX,-KOY);FERTIG=true}
 g.drawImage(KBILD,KOX,KOY,48,28)}

// ── Haltung, Mund, Schlag ──
var Z={n:'stehen',t:0,d:0},MUND=0,MT=-1e9,ST=-1e9,SA=TAKT,SZ=0,AUSSEN=-1e9,NAECHST=0,SPRICHT=-1e9,NR=0,GEHABT=[];
function grund(){return nacht()?'schlafen':'stehen'}
function stelle(n,d){if(n!==Z.n){STOSS=.5;SZ=0}Z.n=n;Z.t=jetzt();Z.d=d==null?DAUER[n]:Math.max(0,+d||0);if(n==='meckern'&&!Z.d)Z.d=DAUER.meckern;L4.neuZeichnen()}
function haltung(n,d){if(!DAUER.hasOwnProperty(n)||!GAST)return false;AUSSEN=jetzt();stelle(n,d);return true}
function mund(v){AUSSEN=MT=jetzt();MUND=Math.max(0,Math.min(1,+v||0))}
function schlag(){var t=jetzt(),a=t-ST;AUSSEN=t;if(a>220&&a<1600)SA=a;ST=t;SZ++;if(Z.n==='singen'&&SZ%4===1)STOSS=Math.max(STOSS,.2)}      // nur auf die Eins, dazwischen ruht die Kette (BG9: spart die Hälfte)
function wo(){return{x:ORT.x,y:ORT.y+(GAST?GAST.m[8]:-40)-7}}
function blase(s,ms,o){AUSSEN=jetzt();if(!L4.zeige)return false;if(!s||!GAST){SPRICHT=-1e9;return L4.zeige(wo(),null)}return sage(s,ms||3000,o)}
function sage(s,ms,o){SPRICHT=jetzt()+ms*.8;return L4.zeige(wo(),s,{ms:ms,breit:o&&o.breit||128,bei:o&&o.bei||.5,ton:o&&o.ton})}
function reihum(L){return L[NR++%L.length]}
// Antippen: ein Satz über den Pfosten aus bossrede.js, mit den Tatsachen aus dem Kerkerbuch. BG9 ersetzt das durch die Karte
var REDE=null;
function rede(){if(root.AT3BOSSREDE)return root.AT3BOSSREDE.laden();return REDE||(REDE=new Promise(function(ok,nein){var s=D.createElement('script');s.src=BASIS+'../bossrede.js'+Q;s.onload=ok;s.onerror=function(){REDE=null;nein(Error('bossrede.js'))};D.head.appendChild(s)}).then(function(){return root.AT3BOSSREDE.laden()}))}
function antippen(){var id=GAST&&GAST.id;if(!id)return false;rede().then(function(){if(!GAST||GAST.id!==id)return;var d=buch(),e=d&&d.L.filter(function(x){return x.id===id})[0]||{},s=root.AT3BOSSREDE.satz(id,'pfahl',{wer:e.wer,ort:typeof e.ort==='string'?e.ort:null,tage:e.tage,wunden:e.wunden},{saat:GEHABT.length},GEHABT);
  if(s){GEHABT.push(s.kennung);if(GEHABT.length>40)GEHABT.shift();sage(s.text,3600)}}).catch(function(e){if(root.console)console.warn('BG8',e)});return true}
function brettTippen(){if(!GAST&&API.leer)return API.leer();var s=reihum(GAST?weiblich(GAST.id)?TX.brettSie:TX.brett:TX.leer);return L4.zeige?L4.zeige({x:676,y:PB.y+2},s,{ms:3400,breit:128,bei:.5}):false}
// Zeitvertreib, solange ihn niemand führt (60 s Ruhe) und man ihn sieht: meckern und schmollen, stumm; singen lässt ihn erst BG9
function selbst(t){if(t-AUSSEN<60000){NAECHST=0;return}if(!NAECHST||NAECHST<t-20000){NAECHST=t+4000+zf()*8000;return}if(t<NAECHST||Z.d)return;NAECHST=t+14000+zf()*18000;if(nacht())return;stelle(zf()<.45?'meckern':'schmollen',zf()<.5?4200:7000)}
function mundJetzt(t,n){if(t-MT<700)return MUND;if(n==='singen')return[.9,.3,.7,0,.8,.4,0,.6][Math.floor(t/150)%8];if(n==='meckern')return[.8,0,.6,.3,0,.7,0][Math.floor(t/130)%7];if(t<SPRICHT)return[.7,0,.4,.8,0,.5][Math.floor(t/120)%6];return 0}
var S={s:0,p:0,nr:0};
function schlagJetzt(t){var a=t-ST,z=SZ,p=SA;if(a>2200){p=TAKT;z=Math.floor((t-Z.t)/TAKT);a=(t-Z.t)%TAKT}S.s=a<p*.45?1:0;S.p=Math.floor(z/4)&1}
// Beim Reden im Stehen und beim Schmollen bleibt das Bild, nur beim Stehen öffnet er den Mund: dafür dient die erste Geste
function nummer(t){var n=Z.n,m=mundBild(mundJetzt(t,n));if(n==='singen')schlagJetzt(t);if(n==='stehen'&&(t<SPRICHT||t-MT<700)){S.s=S.p=0;n='singen'}return DATEN.col[n][0]+bildVon(n,t-Z.t,m,S.s,S.p)}
function male(g){if(!GAST){kette(g,jetzt());return}var t0=root.performance.now(),t=jetzt(),n=Z.n;
 if(Z.d&&t-Z.t>=Z.d||t<Z.t)stelle(grund(),0);else if(!Z.d&&(n==='stehen'||n==='schlafen')&&t-AUSSEN>=(n==='stehen'?60000:8000)&&n!==grund())stelle(grund(),0);
 selbst(t);n=Z.n;var i=S.nr=nummer(t),m=GAST.m,s=DATEN.sk,sp=DATEN.spalten,w=m[0],h=m[1];
 g.drawImage(GAST.bogen,(i%sp)*w*s,Math.floor(i/sp)*h*s,w*s,h*s,ORT.x-m[2],ORT.y-m[3],w,h);kette(g,t);
 if(n==='schlafen')for(var j=0;j<2;j++){var u=((t-Z.t)/3600+j/2)%1,a=u<.15?u/.15:u>.7?(1-u)/.3:1,z=6+u*5;g.globalAlpha=Math.max(0,a);g.drawImage(ZB,ORT.x+14+u*9-z/2+Math.sin(u*7)*1.5,ORT.y+m[8]+4-u*18-z/2,z,z);g.globalAlpha=1}
 t0=root.performance.now()-t0;MESS.bilder++;MESS.ms+=(t0-MESS.ms)/Math.min(MESS.bilder,120);if(t0>MESS.max)MESS.max=t0}

// ── Aufstellen ──
function weiblich(id){return DATEN.sie.indexOf(id)>=0}
var ALT=null,BILD=null;
function plaetze(weg){var A=root.L4AUSZUG;if(!A||!A.PLAETZE)return false;UMZUG.forEach(function(u){A.PLAETZE.forEach(function(p){if(weg?p[0]===u[0]&&p[1]===u[1]:p[0]===u[2]&&p[1]===u[3]){p[0]=weg?u[2]:u[0];p[1]=weg?u[3]:u[1]}})});return true}
function zeigen(){if(DA)return;DA=true;ketteEnde();
 ALT=[];for(var y=SPERRE.y;y<SPERRE.y+SPERRE.h;y+=8)for(var x=SPERRE.x;x<SPERRE.x+SPERRE.w;x+=8)ALT.push([x,y,L4.gehkarte.wert(x,y)]);
 L4.gehkarte.setze(SPERRE,2);var n=0;(function noch(){if(DA&&!plaetze(true)&&n++<60)root.setTimeout(noch,1000)})();      // auszug.js lädt leute.js nach
 BILD=L4.bild({id:'bg8-pfosten',x:PB.x,y:PB.y,w:PB.w,h:PB.h,fy:PFOSTEN.y,img:pfostenMalen(zettel())});
 L4.figur({id:'bg8-brett',x:676,y:PFOSTEN.y,fy:PFOSTEN.y-1,bw:1,bh:1,tw:36,th:48,male:function(){},tippen:brettTippen});
 L4.figur({id:'bg8-gast',x:ORT.x,y:ORT.y,fy:ORT.y,bw:44,bh:84,unten:6,tw:20,th:62,male:male,tippen:function(){return GAST?API.tippen():API.leer?API.leer():brettTippen()}})}
function zettel(){return GAST?weiblich(GAST.id)?'sie':'er':'leer'}
function verstecken(){if(!DA)return;DA=false;['bg8-pfosten','bg8-brett','bg8-gast'].forEach(function(i){L4.entferne(i)});ALT.forEach(function(a){L4.gehkarte.setze({x:Math.floor(a[0]/8)*8,y:Math.floor(a[1]/8)*8,w:7,h:7},a[2])});plaetze(false);L4.neuZeichnen()}
function stehtDa(g){if(GAST&&L4.zeige&&jetzt()<SPRICHT/.8)L4.zeige(wo(),null);if(GAST&&GAST!==g)GAST.bogen.width=GAST.bogen.height=1;GAST=g;GEHABT=[];SPRICHT=MT=ST=-1e9;AUSSEN=-1e9;NAECHST=0;if(DA){ketteEnde();if(BILD){BILD.img=pfostenMalen(zettel());BILD._zi=null;BILD._zq=null;L4.neuStelle('bg8-pfosten');L4.neuStelle({x:PB.x,y:PB.y,w:PB.w,h:PB.h})}}else zeigen();stelle(grund(),0);
 MESS.bytes=(PB.w*PB.h+96*56+80*10+24*24+(g?g.bogen.width*g.bogen.height:0))*4}
function blatt(id){return new Promise(function(ok,nein){var im=new root.Image();im.onload=function(){var c=L4._leinwand(im.width,im.height);c.getContext('2d').drawImage(im,0,0);ok(c)};im.onerror=function(){nein(Error('gast/'+id))};im.src=pk7(BASIS+'gast/'+id+'.webp'+Q)})}
// Der bisherige Gast bleibt stehen, bis der neue geladen ist; schnelle Wechsel: nur der letzte zählt. → true, wenn genau dieser jetzt dort steht
function setze(id){id=id==null?null:String(id);var nr=++RUF;WILL=id;return API.bereit.then(function(b){if(!b||nr!==RUF)return false;if(id&&!DATEN.b.hasOwnProperty(id)){WILL=GAST&&GAST.id;return false}
  if(!id){if(GAST||!DA)stehtDa(null);return true}if(GAST&&GAST.id===id)return true;
  return blatt(id).then(function(c){if(nr!==RUF){c.width=c.height=1;return false}stehtDa({id:id,m:DATEN.b[id],bogen:c});return true},function(e){WILL=GAST&&GAST.id;MESS.fehler=String(e.message);if(root.console)console.warn('BG8',e);return false})})}
function buch(){if(TEST)return TEST;var A=root.AT3SPIEL,k=A&&A.kern&&A.kern(),d=k&&k.zustand&&k.zustand.kerker;return d&&Array.isArray(d.L)?d:null}
// Kerkerbuch lesen: Pfosten ab dem ersten Insassen (wer noch unterwegs ist, zählt nicht), Gast nach pfahl
function lesen(){var d=buch();if(!d||!MESS.bereit)return;var weg=d.unterwegs||[],drin=d.L.some(function(e){return weg.indexOf(e.id)<0}),p=d.pfahl&&d.pfahl[0]||null;
 if(API.folgen===false){if(!GAST){if(drin)zeigen();else if(!WILL)verstecken()}return}      // BG9 führt den Gast selbst, Pfosten und leere Kette bleiben hier
 if(p){if(p!==WILL)setze(p);return}if(WILL||GAST){setze(null).then(function(){if(!drin&&!GAST)verstecken()});return}if(drin)zeigen();else verstecken()}

var API=root.L4BOSSPFAHL={ort:ORT,setze:setze,haltung:haltung,mund:mund,schlag:schlag,blase:blase,tippen:antippen,leer:null,folgen:true,mess:MESS,texte:function(){return TX},
 lage:function(){return{id:GAST&&GAST.id,da:DA,haltung:Z.n,bild:S.nr,nacht:nacht()}},
 _zeit:function(t){ZEIT=t;return ZEIT},_nacht:function(v){NACHT=v==null?null:!!v;return NACHT},_buch:function(d){TEST=d;lesen()},_daten:function(){return DATEN},_weg:verstecken,
 _kette:function(){var s=0;for(var i=1;i<GLIEDER;i++)s+=Math.hypot(KX[i]-KX[i-1],KY[i]-KY[i-1]);return{laenge:s,max:(GLIEDER-1)*GLIED,x:Array.from(KX),y:Array.from(KY),ruht:RUHE>12}}};
API.bereit=Promise.all([json(BASIS+'../sprache/boss-pfahl-en.json'),json(BASIS+'boss-pfahl.json')]).then(function(a){TX=a[0];DATEN=a[1];KB=gliederMalen();ZB=zMalen();MESS.bereit=true;root.addEventListener('at3:kerker',lesen);lesen();return true}).catch(function(e){MESS.fehler=String(e&&e.message||e);if(root.console)console.warn('BG8 Gast:',e);return false});
})(typeof self!=='undefined'?self:this);
