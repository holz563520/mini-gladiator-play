// WAS DIE DATEI TUT: Manuelle Gestaltung im Weltkern von Arena Theory 3.0 (Schritt N12ga): eigene Gestaltung des Spielers schützen, an den Verwalter zurückgeben,
// Anlage versetzen erst, wenn sie leer ist. Gezeichnet wird hier nichts; das Werkzeug „Move“ und „Hand over“ sitzt in spiel.js.
// Schutz: Was der Spieler selbst baut (bauWeg, bauBoden ohne auto) oder selbst setzt (arenaSetzen, arenaHaus ohne auto), merkt sich diese Datei je Feld (Bit je Feld,
// nur für Kartenstücke mit Schutz, dünn wie bau.js). Die Anlage samt Häuschen ist als Ganzes geschützt (anl). Der automatische Parkplaner (N12d/N12e) fragt
// geschuetzt(z,X,Y) bzw. bereich(z,x,y,w,h) und lässt geschützte Felder in Ruhe; seine eigenen Befehle tragen auto:1 und schützen nichts.
// Rückgabe an den Verwalter: Befehl gestFrei (Rechteck) löscht den Schutz dort, auch den der Anlage, wenn das Rechteck sie berührt. gestSchutz (Rechteck) schützt
// auch leeres Land (Platz freihalten). Abreißen lässt den Schutz stehen (der Spieler will dort nichts, also baut auch der Verwalter nichts).
// Versetzen (anlageUmzug {x,y} = neue Mitte, {ab:1} = abbrechen): Ist die Anlage belegt (Kampftermin gebucht oder Zuschauer noch auf dem Gelände) oder steht
// jemand auf der neuen Fläche, wartet der Umzug, bis sie leer ist; solange nimmt die Arena keinen neuen Termin an (arena.js, Grund moving). Der laufende Kampf
// wird nicht abgesagt (Empfehlung ohne Rückfrage: sonst gehen Prämie und Tickets verloren). Nach 2 Spieltagen gibt der Umzug auf (move_timeout).
// Versetzt wird mit dem vorhandenen arenaSetzen (AR1b/N12cb), Häuschen fallen dabei wie bisher weg; Häuschen versetzt der Spieler mit arenaHaus (kostenlos).
// Kerne: nur Weltkern (und Node-Tests). Kosten: Schutz je Befehl höchstens 1.024 Felder, Umzug ein Blick je Sekunde, nur solange einer wartet. Nichts hängt von der
// Weltgröße ab (Regel 14). Ohne Befehl gestAn bleibt z.ges leer und der Fingerabdruck wie bisher. Notausschalter ?n12g=0 (das Spiel schickt gestAn nicht).
// Wiederverwendet: Rechteck-Regeln und Meldungen aus bau.js (G5a/G6a), Prüfung und Setzen der Anlage aus attraktion.js (AR1b), Befehl arenaSetzen aus arena.js.
(function(root){
'use strict';
function BAU(){return root.AT3BAU||(typeof module!=='undefined'&&module.exports?require('./bau.js'):null)}
function ATT(){return root.AT3ATT||(typeof module!=='undefined'&&module.exports?require('./attraktion.js'):null)}
function AR(){return root.AT3ARENA||(typeof module!=='undefined'&&module.exports?require('./arena.js'):null)}
var STAND=1, ST=64, CX=9600, WX=ST*CX, WY=ST*4800, MAX_A=1024, TAKT=20, FRIST=24000, MAX_ST=65536;   // FRIST = 2 Spieltage (Vorschlag, Regel 11)
function um(X){return X<0?X+WX:X>=WX?X-WX:X}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function key(X,Y){return(Y>>6)*CX+(X>>6)}
function qi(X,Y){return((Y&63)<<6)|(X&63)}
function neu(){return{st:new Map(),n:0,anl:0,umzug:null,zaehler:0}}
function bit(g,X,Y){var s=g.st.get(key(X,Y)),q=qi(X,Y);return !!s&&!!(s[q>>3]&(1<<(q&7)))}
function setzeBit(g,X,Y,an){var k=key(X,Y),s=g.st.get(k),q=qi(X,Y),m=1<<(q&7);
 if(an){if(!s){if(g.st.size>=MAX_ST)return false;s=new Uint8Array(512);g.st.set(k,s)}if(s[q>>3]&m)return false;s[q>>3]|=m;g.n++;return true}
 if(!s||!(s[q>>3]&m))return false;s[q>>3]&=~m;g.n--;for(var i=0;i<512;i++)if(s[i])return true;g.st.delete(k);return true}
function anlage(z){var r=z.gla&&z.gla.ar;return r&&r.anl&&r.anl.x>=0?r.anl:null}
function aufAnlage(rec,X,Y){if(!rec)return false;if(ATT().innen(rec,X,Y))return true;var e=rec.ein,a=rec.aus;return !!((e&&e[0]===X&&e[1]===Y)||(a&&a[0]===X&&a[1]===Y))}
// ── Abfragen für den Parkplaner (N12d/N12e) und das Spiel ──
function geschuetzt(z,X,Y){var g=z.ges;if(!g||Y<0||Y>=WY)return false;X=um(X);return bit(g,X,Y)||(!!g.anl&&aufAnlage(anlage(z),X,Y))}
function bereich(z,x,y,w,h){var n=0;for(var j=0;j<h;j++)for(var i=0;i<w;i++)if(geschuetzt(z,x+i,y+j))n++;return n}
// ── Befehle ──
function rechteck(w){return !!w&&typeof w==='object'&&G(w.x,0,WX-1)&&G(w.y,0,WY-1)&&G(w.w,1,MAX_A)&&G(w.h,1,MAX_A)&&w.w*w.h<=MAX_A}
var ARTEN={
 gestAn:function(w){return !!w&&w.an===1},
 gestFrei:rechteck,
 gestSchutz:rechteck,
 anlageUmzug:function(w){return !!w&&typeof w==='object'&&(w.ab===1||(G(w.x,0,WX-1)&&G(w.y,0,WY-1)))},
 anBauen:function(w){return !!AN()&&AN().ARTEN.anBauen(w)},      // N12gb: Anschlussvorschlag bauen (anschlussplan.js)
 kbUmzug:function(w){return !!KV()&&KV().ARTEN.kbUmzug(w)}};      // N12gbbb: Bude/Betriebsgebäude des Komplettbaus versetzen (kbversetzen.js)
function KV(){if(root.AT3KBVERSETZ)return root.AT3KBVERSETZ;if(typeof module!=='undefined'&&module.exports)return require('./kbversetzen.js');if(typeof root.importScripts==='function'){root.importScripts('kbversetzen.js'+(root.location&&root.location.search||''));return root.AT3KBVERSETZ}return null}
function AN(){if(root.AT3ANSCHLUSS)return root.AT3ANSCHLUSS;if(typeof module!=='undefined'&&module.exports)return require('./anschlussplan.js');if(typeof root.importScripts==='function'){root.importScripts('anschlussplan.js'+(root.location&&root.location.search||''));return root.AT3ANSCHLUSS}return null}
function meldBau(z,nr,grund,mehr){if(!z.bau)z.bau=BAU().neu();var b=z.bau,m=mehr||{};m.nr=nr;m.ok=grund?0:1;m.grund=grund||'';m.ges=1;if(b.meld.length>=256)b.meld.shift();b.meld.push(m);b.zaehler++}
function meldArena(z,m){var a=z.gla;if(!a)return;m.tick=z.tick;m.arena=1;m.art='umzug';a.meld.push(m);if(a.meld.length>8)a.meld.shift();a.zaehler++}
function befehl(z,art,w,nr){
 if(art==='gestAn'){if(!z.ges)z.ges=neu();return}
 if(art==='anBauen'){AN().bauen(z,w,nr,meldBau);return}      // N12gb
 if(art==='kbUmzug'){KV().befehl(z,w,nr,meldBau);return}      // N12gbbb
 var g=z.ges;
 if(art==='gestFrei'||art==='gestSchutz'){if(!g){meldBau(z,nr,'off');return}var an=art==='gestSchutz',n=0,rec=anlage(z),anl=0;
  for(var j=0;j<w.h;j++)for(var i=0;i<w.w;i++){var X=um(w.x+i),Y=w.y+j;if(Y>=WY)continue;if(setzeBit(g,X,Y,an))n++;if(!anl&&aufAnlage(rec,X,Y))anl=1}
  if(anl&&g.anl!==(an?1:0)){g.anl=an?1:0;n++}
  if(n)g.zaehler++;meldBau(z,nr,'',{felder:n,anl:anl,frei:an?0:1});return}
 if(art==='anlageUmzug'){if(!g){meldArena(z,{ok:0,grund:'off'});return}
  if(w.ab===1){var war=!!g.umzug;g.umzug=null;g.zaehler++;meldArena(z,{ok:war?1:0,grund:war?'':'nothing',ab:1});return}
  if(!anlage(z)){meldArena(z,{ok:0,grund:'unplaced'});return}
  g.umzug={x:w.x,y:w.y,t0:z.tick,w:''};g.zaehler++;versuch(z,g);return}}
// Nach einem Bau-Befehl des Spielers (kern.js): gebaute Felder des Rechtecks schützen. auto:1 = Befehl des Verwalters, schützt nichts.
function merk(z,art,w){var g=z.ges;if(!g||!w||w.auto)return;
 if(art==='arenaSetzen'||art==='arenaHaus'){if(anlage(z)&&!g.anl){g.anl=1;g.zaehler++}return}
 if(art!=='bauWeg'&&art!=='bauBoden')return;var B=BAU(),n=0;
 for(var j=0;j<w.h;j++)for(var i=0;i<w.w;i++){var X=um(w.x+i),Y=w.y+j;if(Y>=WY)continue;if((B.weg(z,X,Y)||B.feld(z,X,Y))&&setzeBit(g,X,Y,true))n++}
 if(n)g.zaehler++}
// ── Umzug: einmal je Sekunde versuchen, solange einer wartet ──
function warum(z,r,u){if(r.termin)return'show';if(r.bes)return'visitors';
 var rec=r.anl,A=ATT().ANLAGEN[rec.typ],a=z.gla,p=ATT().pruefen(z,rec,um(u.x-(A.w>>1)),u.y-(A.h>>1),[[a.mx,a.my],a.md||null]);
 return p.ok?'':p.grund==='people'?'people':'!'+p.grund}
function versuch(z,g){var u=g.umzug,r=z.gla&&z.gla.ar;if(!u)return;
 if(!r||!anlage(z)){g.umzug=null;g.zaehler++;meldArena(z,{ok:0,grund:'unplaced'});return}
 var w=warum(z,r,u);
 if(w&&w.charAt(0)!=='!'){if(z.tick-u.t0>=FRIST){g.umzug=null;g.zaehler++;meldArena(z,{ok:0,grund:'move_timeout'});return}
  if(u.w!==w){u.w=w;g.zaehler++;meldArena(z,{ok:1,warte:w,x:u.x,y:u.y})}return}
 g.umzug=null;g.zaehler++;if(w){meldArena(z,{ok:0,grund:w.slice(1)});return}
 AR().befehl(z,'arenaSetzen',{x:u.x,y:u.y});var M=z.gla.meld,m=M[M.length-1];
 if(m&&m.art==='arenaSetzen'&&m.ok){if(!g.anl)g.anl=1;meldArena(z,{ok:1,fertig:1,x:r.anl.x,y:r.anl.y})}}
function schritt(z){var g=z.ges;if(g&&g.kbu)KV().schritt(z,g,meldBau);if(!g||!g.umzug||(z.tick-g.umzug.t0)%TAKT)return;versuch(z,g)}
// ── Spielstand und Fingerabdruck ──
var HEX='0123456789abcdef';
function hex(s){var o='';for(var i=0;i<512;i++)o+=HEX[s[i]>>4]+HEX[s[i]&15];return o}
function stand(g){if(!g)return null;var L=[];Array.from(g.st.keys()).sort(function(a,b){return a-b}).forEach(function(k){L.push([k,hex(g.st.get(k))])});
 return{format:STAND,anl:g.anl,st:L,umzug:g.umzug?{x:g.umzug.x,y:g.umzug.y,t0:g.umzug.t0,w:g.umzug.w}:null,zaehler:g.zaehler,kbu:g.kbu?KV().stand(g.kbu):undefined}}      // N12gbbb: kbu
function ausStand(d){if(!d||d.format!==STAND||!(d.anl===0||d.anl===1)||!Array.isArray(d.st)||d.st.length>MAX_ST||!G(d.zaehler,0,2147483647))return null;var g=neu(),i,j;
 for(i=0;i<d.st.length;i++){var e=d.st[i];if(!Array.isArray(e)||!G(e[0],0,CX*4800-1)||typeof e[1]!=='string'||!/^[0-9a-f]{1024}$/.test(e[1])||g.st.has(e[0]))return null;
  var s=new Uint8Array(512),n=0;for(j=0;j<512;j++){s[j]=parseInt(e[1].substr(j*2,2),16);for(var b=s[j];b;b&=b-1)n++}if(!n)return null;g.st.set(e[0],s);g.n+=n}
 var u=d.umzug;if(u!==null&&u!==undefined){if(!u||!G(u.x,0,WX-1)||!G(u.y,0,WY-1)||!G(u.t0,0,4294967295)||['','show','visitors','people'].indexOf(u.w)<0)return null;g.umzug={x:u.x,y:u.y,t0:u.t0,w:u.w}}
 if(d.kbu!=null){if(!KV()||!KV().umzugOk(d.kbu))return null;g.kbu=KV().stand(d.kbu)}      // N12gbbb
 g.anl=d.anl;g.zaehler=d.zaehler;return g}
function abdruck(g,f){f(-4711);f(g.anl);f(g.n);f(g.zaehler);Array.from(g.st.keys()).sort(function(a,b){return a-b}).forEach(function(k){var s=g.st.get(k);f(k);
 for(var i=0;i<512;i+=4)f(s[i]|(s[i+1]<<8)|(s[i+2]<<16)|(s[i+3]<<24))});var u=g.umzug;if(u){f(u.x);f(u.y);f(u.t0)}else f(-1);if(g.kbu)KV().abdruck(g.kbu,f)}      // N12gbbb
// Für das Spiel: wie viel geschützt ist, ob ein Umzug wartet
function kurz(z){var g=z.ges;if(!g)return null;return{n:g.n,anl:g.anl,umzug:g.umzug?{x:g.umzug.x,y:g.umzug.y,w:g.umzug.w}:null}}
var GS={STAND:STAND,FRIST:FRIST,TAKT:TAKT,ARTEN:ARTEN,neu:neu,befehl:befehl,merk:merk,schritt:schritt,geschuetzt:geschuetzt,bereich:bereich,stand:stand,ausStand:ausStand,abdruck:abdruck,kurz:kurz};
if(typeof module!=='undefined'&&module.exports)module.exports=GS;else root.AT3GEST=GS;
})(typeof self!=='undefined'?self:this);
