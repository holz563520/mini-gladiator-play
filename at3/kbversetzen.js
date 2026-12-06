// WAS DIE DATEI TUT: Buden und Betriebsgebäude des Komplettbaus versetzen (Schritt N12gbbb, Teil a) im Weltkern von Arena Theory 3.0. Mit dem Werkzeug „Move“ hebt der
// Spieler eine fertige Bude (Theke, z. B. Gruel Cart, Beer Tent, Public Latrine) oder ein Betriebsgebäude (Tür) des Komplettbaus (komplettbau.js, N12e) auf und setzt
// es an eine neue Mitte. Befehl kbUmzug {id, x, y} (über gestaltung.js ARTEN wie anBauen, kern.js GES_ARTEN), {ab:1} bricht einen wartenden Umzug ab.
// Regeln (gleich für Befehl und Geist, versetzpruefen.js): Fläche wie komplettbau.js pruefen (Land, kein Weg, nichts Gebautes außer dem Gebäude selbst, nicht
// geschützt, höchstens 1 Stufe Hang), Lage im Rahmen des Parks (relative Lage 0–511 wie komplettbau.js bauOk). Gebäuderegeln (gebaeuderegeln.js plan, N12ca): die
// Drehung wird so gewählt, dass die Theke (Bude: 2 Felder, 1 Feld Anstehen) bzw. die Tür am fertigen normalen Weg liegt, die alte Drehung zuerst; passt keine,
// bleibt die alte Drehung und die Antwort nennt den Hinweis counter_not_on_path bzw. door_blocked (versetzt wird trotzdem, den Anschluss bietet Teil b an).
// Eine Theke vor einem Queue Path wird abgelehnt (stall_has_queue, wie gebaeuderegeln.js). Leer räumen wie die Arena (N12ga): steht jemand auf der neuen Fläche,
// wartet der Umzug (einmal je Sekunde neu geprüft, nach 2 Spieltagen move_timeout); auf der alten Fläche räumt bau.js anlageLoeschen wie beim Versetzen der Arena.
// Versetzen kostet nichts und geht sofort (wie Arena und Häuschen, bau.js anlageSchreiben kostet nichts, Thomas 20.11.2026). Spielstand: wartender Umzug in z.ges
// (gestaltung.js Feld kbu). Werte der Regeln wie daten/gebaeuderegeln.json arten.bude/arten.tuer (alle Buden und Betriebsgebäude gleich; nur der Lieferzugang weicht
// je Gebäude ab, er ist hier nicht geprüft, Empfehlung ohne Rückfrage). Kerne: nur Weltkern (und Node-Tests). Kosten: Prüfung nur der Fläche und der Felder vor
// Theke/Tür (größtes Betriebsgebäude 4 × 4, je Drehung), unabhängig von der Weltgröße (Regel 14). Notausschalter ?n12gbbb=0 (Befehl abgelehnt, Spiel hebt nicht auf).
// Wiederverwendet: Flächenprüfung bau.js anlageBoden/anlageLoeschen/anlageSchreiben (AR1b), Theken- und Türregel gebaeuderegeln.js (N12ca), Umzug mit Warten (N12ga).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n12gbbb=0/.test(root.location.search||''));
var ST=64, WX=ST*9600, WY=ST*4800, MAX_REL=511, TAKT=20, FRIST=24000;     // FRIST = 2 Spieltage wie gestaltung.js (Vorschlag, Regel 11)
function BAU(){return root.AT3BAU||(typeof module!=='undefined'&&module.exports?require('./bau.js'):null)}
function GR(){if(root.AT3REGELN)return root.AT3REGELN;if(typeof module!=='undefined'&&module.exports)return require('./gebaeuderegeln.js');if(typeof root.importScripts==='function'){root.importScripts('gebaeuderegeln.js'+(root.location&&root.location.search||''));return root.AT3REGELN}return null}
function GES(){return root.AT3GEST||(typeof module!=='undefined'&&module.exports?require('./gestaltung.js'):null)}
function um(X){X%=WX;return X<0?X+WX:X}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function finde(z,id){var k=z.kb;if(!k||!k.stufe)return null;for(var i=0;i<k.bauten.length;i++)if(k.bauten[i].id===id)return k.bauten[i];return null}
function beweglich(b){return !!b&&!!b.fertig&&(b.art==='bude'||b.art==='tuer')&&!b.ein&&!b.aus}
// Regel wie gebaeuderegeln.js regel() mit arten.bude/arten.tuer; w, h ungedreht
function regel(b){var bude=b.art==='bude',q=b.dreh&1;
 return{id:b.id,art:b.art,zugang:bude?'theke':'tuer',w:q?b.h:b.w,h:q?b.w:b.h,seite:'s',breite:bude?2:1,haeuschen:false,schlange:false,reserve:0,liefer:null,anstehen:bude?1:0,tor:{ein:-1,aus:0},ausbau:null}}
function leuteAuf(z){var S=new Set(),P=z.per?z.per.p:[];for(var i=0;i<P.length;i++)S.add(P[i].y*WX+P[i].x);return S}
// N12d2b3: wächst der Park über 512 Felder hinaus (Stufen ohne Obergrenze), darf auch dort versetzt werden: Grenze = Park plus 64 Felder, höchstens 2047
function relGrenze(k){var m=0;k.bauten.forEach(function(b){m=Math.max(m,b.x+b.w,b.y+b.h)});return Math.min(2047,Math.max(MAX_REL,m+64))}
// Eine Lage (neue Mitte x, y, Drehung d): {grund} = geht nicht; sonst {X0,Y0,w,h,r,leute,zugang:true/false/'queue'}
function lage(z,b,x,y,d,C,L){var B=BAU(),R=GR(),r=regel(b),p0=R.plan(r,0,0,d),W=p0.w,H=p0.h,X0=um(x-(W>>1)),Y0=y-(H>>1),k=z.kb,Gs=GES(),mn=1e9,mx=-1,leute=0,i;
 var dx=um(X0-k.x0),dy=Y0-k.y0,MR=relGrenze(k);if(dx>WX/2||dx+W-1>MR||dy<0||dy+H-1>MR)return{grund:'frame'};
 if(Y0<1||Y0+H>=WY-1)return{grund:'edge'};
 for(var j=0;j<H;j++)for(i=0;i<W;i++){var X=um(X0+i),Y=Y0+j,a=B.anlageBoden(z,X,Y,C,b.raum);if(typeof a==='string')return{grund:a};
  if(Gs&&z.ges&&Gs.geschuetzt(z,X,Y))return{grund:'protected'};if(L.has(Y*WX+X))leute=1;if(a[0]<mn)mn=a[0];if(a[1]>mx)mx=a[1]}
 if(mx-mn>1)return{grund:'too_steep'};
 var p=R.plan(r,X0,Y0,d),zu=true;
 for(i=0;i<p.vor.length;i++){var t=B.wegTyp(z,um(p.vor[i][0]),p.vor[i][1],C);if(t===5){zu='queue';break}if(!t)zu=false}
 return{X0:X0,Y0:Y0,w:W,h:H,r:d,leute:leute,zugang:zu}}
// Prüfen ohne Ändern (Befehl und Geist): {ok, grund, warte, hin, X0, Y0, w, h, r}
function pruefen(z,id,x,y){if(AUS)return{ok:0,grund:'off'};var b=finde(z,id);if(!b)return{ok:0,grund:'unplaced'};if(!beweglich(b))return{ok:0,grund:b.fertig?'not_movable':'not_finished'};
 if(!G(x,-WX,2*WX)||!G(y,0,WY-1))return{ok:0,grund:'invalid'};x=um(x);
 var C=new Map(),L=leuteAuf(z),erst=null,ohne=null;
 for(var n=0;n<4;n++){var d=(b.dreh+n)&3,e=lage(z,b,x,y,d,C,L);if(!n)erst=e;if(e.grund)continue;if(e.zugang===true){ohne=e;break}if(!ohne&&e.zugang===false)ohne=e}
 var e2=ohne||erst;if(e2.grund)return{ok:0,grund:e2.grund,X0:um(x-(b.w>>1)),Y0:y-(b.h>>1),w:b.w,h:b.h,r:b.dreh};
 if(e2.zugang==='queue')return{ok:0,grund:'stall_has_queue',X0:e2.X0,Y0:e2.Y0,w:e2.w,h:e2.h,r:e2.r};
 var m={ok:1,grund:'',X0:e2.X0,Y0:e2.Y0,w:e2.w,h:e2.h,r:e2.r};if(!e2.zugang)m.hin=b.art==='bude'?'counter_not_on_path':'door_blocked';if(e2.leute)m.warte='people';
 if(um(k0(z)+b.x)===e2.X0&&z.kb.y0+b.y===e2.Y0&&b.dreh===e2.r)return{ok:0,grund:'nothing',X0:e2.X0,Y0:e2.Y0,w:e2.w,h:e2.h,r:e2.r};
 return m}
function k0(z){return z.kb.x0}
function zellen(X0,Y0,W,H){var L=[];for(var j=0;j<H;j++)for(var i=0;i<W;i++)L.push(um(X0+i),Y0+j);return L}
function setzen(z,b,e){var B=BAU(),k=z.kb;B.anlageLoeschen(z,zellen(um(k.x0+b.x),k.y0+b.y,b.w,b.h),b.raum);
 b.x=um(e.X0-k.x0);b.y=e.Y0-k.y0;b.w=e.w;b.h=e.h;b.dreh=e.r;B.anlageSchreiben(z,zellen(e.X0,e.Y0,e.w,e.h),B.A_ANLAGE,b.raum);k.zaehler++}
// ── Befehl ──
var ARTEN={kbUmzug:function(w){return !!w&&typeof w==='object'&&(w.ab===1||(typeof w.id==='string'&&/^[a-z0-9-]{1,40}$/.test(w.id)&&G(w.x,0,WX-1)&&G(w.y,0,WY-1)))}};
function befehl(z,w,nr,meld){var g=z.ges;if(AUS||!g){meld(z,nr,'off',{kbv:1});return}
 if(w.ab===1){var war=!!g.kbu;g.kbu=null;g.zaehler++;meld(z,nr,war?'':'nothing',{kbv:1,ab:1});return}
 var e=pruefen(z,w.id,w.x,w.y);if(!e.ok){meld(z,nr,e.grund,{kbv:1,id:w.id});return}
 if(e.warte){g.kbu={id:w.id,x:w.x,y:w.y,t0:z.tick,nr:nr};g.zaehler++;meld(z,nr,'',{kbv:1,id:w.id,warte:e.warte});return}
 if(g.kbu&&g.kbu.id===w.id){g.kbu=null;g.zaehler++}
 setzen(z,finde(z,w.id),e);meld(z,nr,'',{kbv:1,id:w.id,fertig:1,hin:e.hin||'',x:e.X0,y:e.Y0,r:e.r})}
// Wartender Umzug: einmal je Sekunde (gestaltung.js schritt)
function schritt(z,g,meld){var u=g.kbu;if(!u||(z.tick-u.t0)%TAKT)return;var e=pruefen(z,u.id,u.x,u.y);
 if(e.ok&&e.warte){if(z.tick-u.t0>=FRIST){g.kbu=null;g.zaehler++;meld(z,u.nr,'move_timeout',{kbv:1,id:u.id})}return}
 g.kbu=null;g.zaehler++;if(!e.ok){meld(z,u.nr,e.grund,{kbv:1,id:u.id});return}
 setzen(z,finde(z,u.id),e);meld(z,u.nr,'',{kbv:1,id:u.id,fertig:1,hin:e.hin||'',x:e.X0,y:e.Y0,r:e.r})}
// Spielstand (in gestaltung.js stand/ausStand) und Fingerabdruck
function umzugOk(u){return !!u&&typeof u==='object'&&typeof u.id==='string'&&/^[a-z0-9-]{1,40}$/.test(u.id)&&G(u.x,0,WX-1)&&G(u.y,0,WY-1)&&G(u.t0,0,4294967295)&&G(u.nr,0,4294967295)}
function stand(u){return u?{id:u.id,x:u.x,y:u.y,t0:u.t0,nr:u.nr}:null}
function abdruck(u,f){f(-4712);f(u.x);f(u.y);f(u.t0);for(var i=0;i<u.id.length;i++)f(u.id.charCodeAt(i))}
// Geist (versetzpruefen.js) und Spiel: welche Gebäude lassen sich versetzen
var KV={ARTEN:ARTEN,FRIST:FRIST,pruefen:pruefen,befehl:befehl,schritt:schritt,umzugOk:umzugOk,stand:stand,abdruck:abdruck,beweglich:beweglich,regel:regel,an:function(v){AUS=!v}};
if(typeof module!=='undefined'&&module.exports)module.exports=KV;else root.AT3KBVERSETZ=KV;
})(typeof self!=='undefined'?self:this);
