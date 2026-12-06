// WAS DIE DATEI TUT: Automatischer Komplettbau nach Zustimmung (Schritt N12e1, AT3_NEUAUSRICHTUNG.md 3.4). Baut die erste Ausbaustufe des Masterplans
// („First Loop“: Parkeingang, kleiner Ring, Fighting Pit mit Warteschleife und Häuschen, Gruel Cart, Beer Tent, Public Latrine, Dienstweg, Anschluss) als ein
// Gesamtpaket in die echte Spielwelt. Ablauf: (1) Weltkern-Anfrage „komplett“ liest das echte Gelände rund um den Startplatz (gelaende: Wege, Straßen,
// Wasser, Belegtes, Geschütztes, Hang, Höhe), rechnet Masterplan (N12d2a/N12d2b1) und Standortsuche (N12d) darauf und schickt den fertigen Bauwert samt Prüfung
// und Gesamtpreis zurück, ohne etwas zu ändern. (2) Erst die Bestätigung (Geistervorschau N12fa, „Confirm & build“) schickt den Befehl
// kbBauen. Er prüft alles noch einmal gegen die dann aktuelle Welt (geändert = abgelehnt mit Grund und Feld, nichts gebaut), zieht den Gesamtpreis ab, sperrt
// die Flächen aller Gebäude und Häuschen sofort, legt alle Wege als Baustellen in bau.js an (Abschnitte zu je 32 Feldern, wachsen zugleich, mit Bauarbeitern
// und Material, wenn die Wirtschaft läuft, G7) und baut die Gebäude danach der Reihe nach (Baufolge: erst alle Wege, dann Attraktion, Buden, Latrine).
// Das Bild eines Gebäudes erscheint, wenn es fertig ist (Bildtafel daten/lastpark.json, bis die eigenen Bilder kommen; fest()).
// Kerne: Rechnung nur im Weltkern (Anfrage einmal je Knopfdruck), Befehl im Weltkern (prüft höchstens 4.096 Wegfelder und 32 Gebäude einmal), Schritt einmal je
// Sekunde; der Hauptkern zeigt nur. Kosten wachsen nur mit der Parkfläche, nie mit der Welt (Regel 14). Spielstand kb, Fingerabdruck nur mit Komplettbau.
// Vorschläge (Regel 11): alles kostet 1 je Feld wie bau.js (Wege, Gebäude- und Häuschenfelder), Bauzeit 10 Ticks je Gebäudefeld, Rahmen 160 × 128 Felder um
// den Startplatz, Bauhütte wird nicht doppelt gebaut. Notausschalter ?n12e=0 (Weltkern antwortet „aus“, Befehl wird abgelehnt).
// N12e2a: Gebäude und Häuschen bauen Bauarbeiter mit Material wie ein Raum (G7: 1 Bretter je Feld, Wege 1 Stein je Kies-/Pflaster-/Queue-Path-Feld): Felder
// gleich nach der Bestätigung „geplant“, in der Baufolge Baustellen zu je 16 Feldern mit Standplatz am Weg (bau.js planAnlage). Bedarf und Vorrat in der Prüfung.
// Ohne Wirtschaft feste Bauzeit je Feld (bau.js). ?n12e2=0: wie N12e1 (feste Bauzeit, ohne Bauarbeiter und Material).
// Wiederverwendet: Masterplan und Standortsuche (masterplan.js, parkgrundriss.js, gebaeuderegeln.js, pfadsinn.js), Boden- und Belegungsprüfung, Anlagefelder,
// Wegschicht, Baustellen und Bauarbeiter (bau.js, waren.js), geschützte Gestaltung (gestaltung.js), Bildtafel und Bildwahl aus der Probewelt (lastpark.js N12e0a).
(function(root){
'use strict';
var ST=64, WX=ST*9600, WY=ST*4800, FREI=0, WEG=1, SCHLANGE=2, BELEGT=3, AUSSEN=4, GESCHUETZT=5;
var MAX_STUFE=root.location&&/[?&]n12d2b3=0/.test(root.location.search||'')?4:999;      // N12d2b3: Stufen ohne Obergrenze (masterstufen.js; 999 nur als Sicherung des Spielstands)
var RAUM0=0x2000000, MAX_WEGE=4096, MAX_BAUTEN=32, MAX_REL=MAX_STUFE>4?2047:511, MAX_MELD=8, TAKT=20, JE=32, JE_G=16, FELD_TICKS=10, RW=160, RH=128, GROSS=32, STAND='at3-komplettbau-1';
var CODE={1:'hauptrundweg',2:'nebenweg',3:'warteschleife',4:'dienstweg'};
var AUS=!!(root.location&&/[?&]n12e=0/.test(root.location.search||''));
var SB3=!(root.location&&/[?&]sb3=0/.test(root.location.search||''));      // Spielbarkeit SB3, Notausschalter ?sb3=0
var SB11=!(root.location&&/[?&]sb11=0/.test(root.location.search||''));      // SB11: der Park räumt Fels wie die Arena (SB6), kostenlos; Notausschalter ?sb11=0
function MAT(){var B=BAU();return !!(B&&B.kbMat&&B.kbMat())}
function BAU(){return root.AT3BAU||(typeof module!=='undefined'&&module.exports?require('./bau.js'):null)}
function GES(){return root.AT3GEST||null}
function um(X){X%=WX;return X<0?X+WX:X}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function neu(){return{stufe:0,x0:0,y0:0,n:0,bauten:[],wege:[],offen:0,meld:[],zaehler:0}}
function melde(z,nr,grund,mehr){if(!z.kb)z.kb=neu();var k=z.kb,m=mehr||{};m.nr=nr;m.ok=grund?0:1;m.grund=grund||'';m.tick=z.tick;k.meld.push(m);if(k.meld.length>MAX_MELD)k.meld.shift();k.zaehler++;return grund||null}

// ── Gelände für Masterplan und Standortsuche aus der echten Welt: Rahmen w × h mit der Mitte mx,my. sperr = weitere belegte Rechtecke [[X,Y,w,h],…]
//    (Marktstand, Medicus, Bauhütte, Zwinger: noch keine Anlagefelder). Startplatz als Parktor, wenn keine Straße im Rahmen liegt. ──
function torFrei(g,w,h,p){for(var r=1;r<=4;r++)for(var dy=-r;dy<=r;dy++)for(var dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;var x=p[0]+dx,y=p[1]+dy;
  if(x>=0&&y>=0&&x<w&&y<h&&g[y*w+x]===FREI)return[x,y]}return p}
function gelaende(z,mx,my,w,h,sperr,start){var B=BAU(),x0=um(mx-(w>>1)),y0=Math.max(1,Math.min(WY-h-2,my-(h>>1))),N=w*h,g=new Uint8Array(N),e=new Int32Array(N),e1=new Int32Array(N),C=new Map(),Gs=GES(),mn=1e9,x,y,i;
 for(y=0;y<h;y++)for(x=0;x<w;x++){i=y*w+x;var X=um(x0+x),Y=y0+y,t=B.wegTyp(z,X,Y,C);
  if(t){g[i]=t===5?SCHLANGE:WEG;e[i]=-1;continue}
  var r=B.anlageBoden(z,X,Y,C,0,SB11);
  if(typeof r==='string'){g[i]=r==='water'||r==='edge'||r==='too_far'?AUSSEN:BELEGT;e[i]=-1;continue}
  if(r[1]-r[0]>1){g[i]=BELEGT;e[i]=-1;continue}
  if(Gs&&z.ges&&Gs.geschuetzt(z,X,Y)){g[i]=GESCHUETZT;e[i]=-1;continue}
  e[i]=r[0];e1[i]=r[1];if(r[0]<mn)mn=r[0]}
 (sperr||[]).forEach(function(s){for(var j=0;j<s[3];j++)for(var k=0;k<s[2];k++){var dx=um(s[0]+k)-x0;if(dx<0)dx+=WX;var dy=s[1]+j-y0;if(dx<w&&dy>=0&&dy<h)g[dy*w+dx]=BELEGT}});
 var erd=new Uint8Array(N),hoch=new Uint8Array(N),hatWeg=false;for(i=0;i<N;i++){if(e[i]>=0){erd[i]=Math.min(255,e[i]-mn);hoch[i]=Math.min(255,e1[i]-mn)}if(g[i]===WEG)hatWeg=true}
 var pt=null;if(!hatWeg&&start){var px=um(start[0])-x0;if(px<0)px+=WX;var py=start[1]-y0;if(px>=0&&py>=0&&px<w&&py<h)pt=[px,py]}
 if(pt&&g[pt[1]*w+pt[0]]!==FREI)pt=torFrei(g,w,h,pt);      // Spielbarkeit 30.11.2026: Startplatz = Marktstand liegt in der eigenen Sperrfläche → nächstes freies Feld daneben (sonst nie ein First Loop)
 return{w:w,h:h,g:g,erd:erd,hoch:SB3?hoch:null,parktor:pt,x0:x0,y0:y0}}      // SB3: hoch = Höchststufe je Feld, damit der Planer keine Gebäudefläche über 1 Stufe wählt (wie pruefen)

// ── Bauwert aus dem Vorschlag einer Stufe (Felder relativ zu x0,y0): Wege [x,y,Byte,…] ohne vorhandene, Gebäude mit Häuschen. K = bau.js KLASSE, W = wegklassen.json ──
function wegByte(code,W,K){var kl=CODE[code]||'nebenweg',k=W&&W.klassen&&W.klassen[kl],a=k?k.standard:2;if(a===5)return 5;return a|((K[kl]||0)<<6)}
function wert(v,gel,stufe,W,K){var L=[],seen={};
 (v.wege||[]).forEach(function(f){var x=f[0],y=f[1],c=gel.g[y*gel.w+x];if(c===WEG||c===SCHLANGE||seen[y*gel.w+x])return;seen[y*gel.w+x]=1;L.push(x,y,wegByte(f[2],W,K))});
 var Bt=(v.gebaeude||[]).map(function(b){return{id:b.id,art:b.art||'',x:b.x,y:b.y,w:b.w,h:b.h,dreh:b.dreh&3,ein:b.haus?[b.haus.ein[0],b.haus.ein[1]]:null,aus:b.haus?[b.haus.aus[0],b.haus.aus[1]]:null}});
 // Baufolge: Attraktionen zuerst, dann Buden, dann der Rest (Betrieb)
 var R={attraktion:0,bude:1};Bt.sort(function(a,b){return(R[a.art]!=null?R[a.art]:2)-(R[b.art]!=null?R[b.art]:2)});
 // N12e2b: Warteschleifen je Attraktion (Felder, fasst, Wartende nach Einlass) als Auskunft; kbBauen liest sie nicht
 var Sl=(v.gebaeude||[]).filter(function(b){return b.schlange}).map(function(b){return{id:b.id,felder:b.schlange.felder,fasst:b.schlange.fasst,warten:b.schlange.warten,reihen:b.schlange.reihen}});
 return{stufe:stufe,x0:gel.x0,y0:gel.y0,wege:L,bauten:Bt,schleifen:Sl}}

// ── Befehl prüfen (Form) ──
function punkt(p){return p===null||(Array.isArray(p)&&p.length===2&&G(p[0],0,MAX_REL)&&G(p[1],0,MAX_REL))}
function bauOk(b){return !!b&&typeof b==='object'&&typeof b.id==='string'&&/^[a-z0-9-]{1,40}$/.test(b.id)&&typeof b.art==='string'&&b.art.length<=16&&G(b.x,0,MAX_REL)&&G(b.y,0,MAX_REL)&&G(b.w,1,64)&&G(b.h,1,64)&&G(b.dreh,0,3)&&punkt(b.ein)&&punkt(b.aus)}
var ARTEN={kbBauen:function(w){if(!w||typeof w!=='object'||!G(w.stufe,1,MAX_STUFE)||!G(w.x0,0,WX-1)||!G(w.y0,0,WY-1)||!Array.isArray(w.wege)||w.wege.length%3||w.wege.length>MAX_WEGE*3||!Array.isArray(w.bauten)||!w.bauten.length||w.bauten.length>MAX_BAUTEN)return false;
 for(var i=0;i<w.wege.length;i+=3){var c=w.wege[i+2];if(!G(w.wege[i],0,MAX_REL)||!G(w.wege[i+1],0,MAX_REL)||!G(c,1,255)||(c&7)<1||(c&7)>5||(c&0x38))return false}
 return w.bauten.every(bauOk)}};

// ── Gegen die aktuelle Welt prüfen (ändert nichts). Gibt {ok,grund,x,y,kosten,wege,felder,vorhanden} ──
function zellen(b,x0,y0){var L=[];for(var j=0;j<b.h;j++)for(var i=0;i<b.w;i++)L.push(um(x0+b.x+i),y0+b.y+j);return L}
function pruefen(z,w){var B=BAU(),C=new Map(),S=new Set(),Gs=GES(),fel=0,neuW=0,vorh=0,stein=0,i,j;if(!z.wg||!z.wg.ans)return{ok:false,grund:'no_world'};
 function fehl(g,X,Y){return{ok:false,grund:g,x:X,y:Y}}
 var P=z.per?z.per.p:[],leute=new Set();for(i=0;i<P.length;i++)leute.add(P[i].y*WX+P[i].x);
 for(j=0;j<w.bauten.length;j++){var b=w.bauten[j],L=zellen(b,w.x0,w.y0),mn=1e9,mx=-1;
  [b.ein,b.aus].forEach(function(p){if(p)L.push(um(w.x0+p[0]),w.y0+p[1])});
  for(i=0;i<L.length;i+=2){var X=L[i],Y=L[i+1],k=Y*WX+X;if(S.has(k))return fehl('overlap',X,Y);S.add(k);
   var r=B.anlageBoden(z,X,Y,C,0,SB11);if(typeof r==='string')return fehl(r,X,Y);if(Gs&&z.ges&&Gs.geschuetzt(z,X,Y))return fehl('protected',X,Y);if(leute.has(k))return fehl('people',X,Y);
   if(i<2*b.w*b.h){if(r[0]<mn)mn=r[0];if(r[1]>mx)mx=r[1]}fel++}
  if(mx-mn>1)return fehl('too_steep',um(w.x0+b.x),w.y0+b.y)}
 for(i=0;i<w.wege.length;i+=3){var X2=um(w.x0+w.wege[i]),Y2=w.y0+w.wege[i+1],k2=Y2*WX+X2;if(S.has(k2))return fehl('overlap',X2,Y2);
  if(B.wegTyp(z,X2,Y2,C)||B.wegAt(z,X2,Y2)){vorh++;continue}      // vorhandene (auch geplante) Wege werden mitbenutzt
  var r2=B.anlageBoden(z,X2,Y2,C,0,SB11);if(typeof r2==='string')return fehl(r2,X2,Y2);if(r2[1]-r2[0]>1)return fehl('too_steep',X2,Y2);
  if(Gs&&z.ges&&Gs.geschuetzt(z,X2,Y2))return fehl('protected',X2,Y2);neuW++;if((w.wege[i+2]&7)>1)stein++}
 var kosten=(neuW+fel)*B.PREIS;return{ok:true,grund:'',kosten:kosten,wege:neuW,felder:fel,vorhanden:vorh,bretter:fel,stein:stein,vorrat:vorrat(z)}}
// N12e2a: Materialbedarf wie G7 (1 Bretter je Gebäude- und Häuschenfeld, 1 Stein je Kies-, Pflaster-, Stein- und Queue-Path-Feld, Trampelpfad nichts);
// Vorrat = verfügbare Bretter und Stein in Lagern und Stapeln (null ohne Wirtschaft). Fehlt Material, wird trotzdem gebaut, die Baustellen warten (Hinweis).
function vorrat(z){var g=z.war;if(!g||!g.start)return null;var v=[0,0];g.inv.forEach(function(i){if(i.t===1||i.t===4){v[0]+=i.p[0]-i.r[0];v[1]+=i.p[1]-i.r[1]}});return v}
// N12b2c Bauherr meldet den Bedarf an den Verwalter (einkauf.js fragt einmal je Spieltag): noch fehlendes Material der Komplettbau-Baustellen = Bretter je
// geplantem Gebäude-/Häuschenfeld, Stein je geplantem Kies-/Pflaster-/Queue-Path-Feld, abzüglich dessen, was schon an den Baustellen liegt. Felder in Arbeit
// haben ihr Material schon. null ohne Komplettbau, ohne Wirtschaft oder mit ?n12e2=0. Kosten: höchstens 4.096 Wegfelder und 32 Gebäude, einmal je Spieltag.
function bauherr(z){var k=z.kb,B=BAU(),g=z.war;if(!k||!k.stufe||!g||!g.start||!MAT())return null;var r=[0,0,0,0,0,0],i,q,S=new Set();
 if(k.offen)for(i=0;i<k.wege.length;i+=2){var v=B.wegAt(z,k.wege[i],k.wege[i+1]);if(v&&((v>>4)&3)===B.Z_PLAN&&(v&7)>1)r[1]++}
 k.bauten.forEach(function(b){if(b.fertig||!b.mat)return;var L=felder(b,k.x0,k.y0);for(q=0;q<L.length;q+=2)if(B.anlageZu(z,L[q],L[q+1])===B.Z_PLAN)r[0]++});
 if(z.bau)z.bau.auf.forEach(function(a){if(a.kb)S.add(a.nr)});
 g.inv.forEach(function(x){if(x.t===3&&S.has(x.id))for(q=0;q<2;q++)r[q]=Math.max(0,r[q]-x.p[q])});return r}

// ── Befehl kbBauen: prüfen, bezahlen, Flächen sperren, Wege als Baustellen, Gebäude in die Baufolge ──
function bauen(z,w,nr){if(AUS)return melde(z,nr,'off');var B=BAU();if(!z.kb)z.kb=neu();var k=z.kb;if(k.stufe>=w.stufe)return melde(z,nr,'already');
 var S=w.stufe>1?STU():null,sg=S?S.vorher(z,w):w.stufe>1?'off':null;if(sg)return melde(z,nr,sg);      // N12e3: Stufe dran? (kbstufe.js)
 var p=pruefen(z,w);if(!p.ok)return melde(z,nr,p.grund,{x:p.x,y:p.y});
 if(S){var pf=S.pfad(z,w);if(pf)return melde(z,nr,pf.grund,{x:pf.x,y:pf.y});w=umsetzen(k,w)||(verschieben(k,w)?umsetzen(k,w):null);if(!w)return melde(z,nr,'frame')}      // N12e3: Path sense über den gebauten Park
 if(!z.bau)z.bau=B.neu();if(p.kosten>z.bau.gold)return melde(z,nr,'no_gold',{kosten:p.kosten});
 var nb=[];w.bauten.forEach(function(b){var raum=(B.RAUM_ANL|(RAUM0+k.n++))>>>0;B.anlageSchreiben(z,zellen(b,w.x0,w.y0),B.A_ANLAGE,raum);
  var e={id:b.id,art:b.art,x:b.x,y:b.y,w:b.w,h:b.h,dreh:b.dreh,ein:b.ein,aus:b.aus,raum:raum,ab:0,fertig:0,mat:MAT()?1:0};
  [b.ein,b.aus].forEach(function(q){if(q)B.anlageSchreiben(z,[um(w.x0+q[0]),w.y0+q[1]],B.A_HAUS,(B.RAUM_ANL|(RAUM0+k.n++))>>>0)});
  if(e.mat)B.planAnlage(z,felder(e,w.x0,w.y0),0);nb.push(e)});      // N12e2a: Fläche gesperrt, Felder „geplant“, Bau erst in der Baufolge
 var L=[],Wg=[],C=new Map(),U=[[],[],[],[]];for(var i=0;i<w.wege.length;i+=3){var X=um(w.x0+w.wege[i]),Y=w.y0+w.wege[i+1],wv=B.wegAt(z,X,Y);if(B.wegTyp(z,X,Y,C)||wv){if(S&&wv&&(wv&7)!==5&&(w.wege[i+2]&7)!==5&&(w.wege[i+2]>>6)&&(wv>>6)!==(w.wege[i+2]>>6))U[w.wege[i+2]>>6].push(X,Y);continue}L.push(X,Y,w.wege[i+2]);Wg.push(X,Y)}
 if(S)U.forEach(function(u,kl){if(u.length&&B.klassenUm)B.klassenUm(z,u,kl)});      // N12e3: Verbindungsweg durch den Dienstweg = nur Klasse umstellen (kostenlos, wie bau.js N12c2b2)
 var nrn=B.planWege(z,L,JE);z.bau.gold-=p.kosten;
 k.stufe=w.stufe;k.x0=w.x0;k.y0=w.y0;k.bauten=k.bauten.concat(nb);k.wege=S?k.wege.concat(Wg):Wg;k.offen=Wg.length>>1;      // N12e3: Wege der Stufen sammeln
 var MK=MPK();if(MK&&MK.merken)MK.merken(z,w,LETZT);      // SB2: Gesamtpaket des gebauten Parks merken (masterpark.js), daraus wächst die nächste Stufe
 return melde(z,nr,null,{kosten:p.kosten,wege:p.wege,felder:p.felder,baustellen:nrn.length,stein:p.stein,bretter:p.bretter})}
// N12e3: Bauwert einer späteren Stufe in den Rahmen des gebauten Parks umrechnen (meist gleich, weil derselbe Rahmen um den Marktstand); null = passt nicht
function umsetzen(k,w){if(w.x0===k.x0&&w.y0===k.y0)return w;var dx=um(w.x0-k.x0),dy=w.y0-k.y0,L=[],i;if(dx>WX/2)dx-=WX;
 for(i=0;i<w.wege.length;i+=3){var x=w.wege[i]+dx,y=w.wege[i+1]+dy;if(!G(x,0,MAX_REL)||!G(y,0,MAX_REL))return null;L.push(x,y,w.wege[i+2])}
 var Bt=w.bauten.map(function(b){var p=function(q){return q?[q[0]+dx,q[1]+dy]:null};return{id:b.id,art:b.art,x:b.x+dx,y:b.y+dy,w:b.w,h:b.h,dreh:b.dreh,ein:p(b.ein),aus:p(b.aus)}});
 if(!Bt.every(bauOk))return null;return{stufe:w.stufe,x0:k.x0,y0:k.y0,wege:L,bauten:Bt}}
// SB11: Stufen 3–4 rechnen im größeren Rahmen (GROSS Felder mehr je Seite, gleiche Mitte, masterpark.js). Liegt ein Teil links oder über dem Ursprung des
// gebauten Parks, rückt der Ursprung dorthin: alle relativen Lagen der Gebäude wandern mit (Weltlage unverändert), k.rw/k.rh halten die Mitte fest.
function verschieben(k,w){var dx=um(k.x0-w.x0),dy=k.y0-w.y0;if(dx>WX/2)dx-=WX;if(MAX_STUFE>4){dx=Math.max(0,dx);dy=Math.max(0,dy)}if(dx<0||dy<0||(!dx&&!dy))return false;      // N12d2b3: Rahmen wächst mit dem Park, liegt nur in einer Richtung vor dem Ursprung: nur dorthin rücken
 if(!k.bauten.every(function(b){return b.x+b.w+dx<=MAX_REL&&b.y+b.h+dy<=MAX_REL}))return false;
 var f=function(q){return q?[q[0]+dx,q[1]+dy]:q};k.bauten.forEach(function(b){b.x+=dx;b.y+=dy;b.ein=f(b.ein);b.aus=f(b.aus)});
 k.rw=(k.rw||RW)+2*dx;k.rh=(k.rh||RH)+2*dy;k.x0=um(k.x0-dx);k.y0=k.y0-dy;k.zaehler++;return true}
function MPK(){if(root.AT3MPARK)return root.AT3MPARK;if(typeof module!=='undefined'&&module.exports)return require('./masterpark.js');try{importScripts('masterpark.js'+(self.location.search||''))}catch(x){}return root.AT3MPARK||null}      // SB2
function STU(){return root.AT3KBSTUFE||(typeof module!=='undefined'&&module.exports?require('./kbstufe.js'):(importScripts('kbstufe.js'+(self.location.search||'')),root.AT3KBSTUFE))}
function befehl(z,art,w,nr){if(art==='kbBauen')return bauen(z,w,nr);if(EB_ARTEN[art])return EB().befehl(z,art,w,nr);return null}
// N12fb: Einzelbau aus dem Parkbericht (einzelbau.js) hängt ein Gebäude an z.kb an; hier nur die Befehle ebBauen und pbWeg angemeldet
var EB_ARTEN={ebBauen:1,pbWeg:1};function EB(){if(root.AT3EINZELBAU)return root.AT3EINZELBAU;if(typeof module!=='undefined'&&module.exports)return require('./einzelbau.js');root.importScripts('einzelbau.js'+(root.location&&root.location.search||''));return root.AT3EINZELBAU}
ARTEN.ebBauen=function(w){return EB().ARTEN.ebBauen(w)};ARTEN.pbWeg=function(w){return EB().ARTEN.pbWeg(w)};

// ── Schritt (einmal je Sekunde): erst alle Wege fertig (oder vom Spieler entfernt), dann ein Gebäude nach dem anderen ──
function schritt(z){var k=z.kb;if(!k||!k.stufe||z.tick%TAKT)return;var B=BAU(),i;
 if(k.offen){var n=0;for(i=0;i<k.wege.length;i+=2){var v=B.wegAt(z,k.wege[i],k.wege[i+1]);if(v&&((v>>4)&3)!==B.Z_FERTIG)n++}if(n!==k.offen){k.offen=n;k.zaehler++}if(n)return}
 for(i=0;i<k.bauten.length;i++){var b=k.bauten[i];if(b.fertig)continue;if(!b.ab){b.ab=z.tick;k.zaehler++}
  if(b.mat){var L=felder(b,k.x0,k.y0);if(b.ab===z.tick){B.planAnlage(z,L,JE_G,steh(k,b));return}
   for(var o=0,q=0;q<L.length;q+=2)if(B.anlageZu(z,L[q],L[q+1])===B.Z_PLAN||B.anlageZu(z,L[q],L[q+1])===B.Z_ARBEIT)o++;
   if(!o){b.fertig=z.tick;k.zaehler++}return}
  if(z.tick-b.ab>=b.w*b.h*FELD_TICKS){b.fertig=z.tick;k.zaehler++}return}}      // N12e1 (und ?n12e2=0): feste Bauzeit
// N12e2a: Felder eines Gebäudes samt Häuschen; Standplatz = nächstes Wegfeld des Komplettbaus am Eingangshäuschen (sonst an der Mitte), sonst das Häuschen
function felder(b,x0,y0){var L=zellen(b,x0,y0);[b.ein,b.aus].forEach(function(p){if(p)L.push(um(x0+p[0]),y0+p[1])});return L}
function steh(k,b){var p=b.ein||[b.x+(b.w>>1),b.y+(b.h>>1)],cx=um(k.x0+p[0]),cy=k.y0+p[1],best=null,bd=1e9;
 for(var i=0;i<k.wege.length;i+=2){var dx=Math.abs(k.wege[i]-cx);if(dx>WX/2)dx=WX-dx;var d=dx+Math.abs(k.wege[i+1]-cy);if(d<bd){bd=d;best=[k.wege[i],k.wege[i+1]]}}
 return best||(b.ein?[cx,cy]:null)}

// ── Meldung an den Hauptkern, Bilder für die Karte ──
function meld(z){var k=z.kb;if(!k)return null;return{stufe:k.stufe,x0:k.x0,y0:k.y0,offen:k.offen,zaehler:k.zaehler,meld:k.meld.slice(),
 bauten:k.bauten.map(function(b){return{id:b.id,art:b.art,x:b.x,y:b.y,w:b.w,h:b.h,dreh:b.dreh,ein:b.ein,aus:b.aus,fertig:b.fertig?1:0,bau:b.ab&&!b.fertig?1:0,fp:fort(z,b)}})}}      // N12e2c: fp
// N12e2c Baustellenbild: Fortschritt eines Gebäudes in Achteln (0 = nicht angefangen, 8 = fertig) aus den fertigen Feldern samt Häuschen; ohne Material
// (N12e1, ?n12e2=0) nach der Bauzeit. fortKey: Fortschritt aller laufenden Gebäude als Schlüssel, damit der Weltkern nur bei einem neuen Achtel meldet.
function fort(z,b){if(b.fertig)return 8;if(!b.ab)return 0;var k=z.kb;if(!b.mat)return Math.min(7,((z.tick-b.ab)*8/Math.max(1,b.w*b.h*FELD_TICKS))|0);
 var B=BAU(),L=felder(b,k.x0,k.y0),f=0;for(var q=0;q<L.length;q+=2)if(B.anlageZu(z,L[q],L[q+1])===B.Z_FERTIG)f++;return Math.min(7,(f*8/Math.max(1,L.length>>1))|0)}
function fortKey(z){var k=z.kb,s='';if(!k)return s;for(var i=0;i<k.bauten.length;i++){var b=k.bauten[i];if(b.ab&&!b.fertig)s+=i+'.'+fort(z,b)+';'}return s}
var RICHTUNG=['sued','ost','nord','west'];
function bild(T,id,dreh){var e=(T.bilder&&T.bilder[id])||T.unbekannt;if(e.dreh)return{art:e.dreh[dreh&3],ersatz:!!e.ersatz};if(e.stand)return{art:'marktstand-'+e.stand+'-2x2-'+(T.richtung||RICHTUNG)[dreh&3],ersatz:!!e.ersatz};return{art:e.bild,ersatz:!!e.ersatz}}      // N12i1: „dreh“ = eigenes Bild je Drehung (Theater)
function fest(m,T){var L=[];if(!m||!T)return L;m.bauten.forEach(function(b){if(!b.fertig)return;var x=um(m.x0+b.x+(b.w>>1)),y=m.y0+b.y+(b.h>>1),bi=bild(T,b.id,b.dreh);
 L.push({art:bi.art,x:x,y:y,anl:1,info:{kb:1,id:b.id,ersatz:bi.ersatz}});
 ['ein','aus'].forEach(function(s){var p=b[s];if(p&&T.haeuschen)L.push({art:T.haeuschen[s],x:um(m.x0+p[0]),y:m.y0+p[1],r:b.dreh&1,info:{kb:1,id:b.id,haus:s}})})});return L}

// ── Spielstand und Fingerabdruck ──
function stand(k){return{format:STAND,stufe:k.stufe,x0:k.x0,y0:k.y0,n:k.n,offen:k.offen,zaehler:k.zaehler,wege:k.wege.slice(),
 bauten:k.bauten.map(function(b){var e=[b.id,b.art,b.x,b.y,b.w,b.h,b.dreh,b.ein,b.aus,b.raum,b.ab,b.fertig];if(b.mat)e.push(1);return e}),pv:k.v||undefined,rw:k.rw||undefined,rh:k.rh||undefined}}      // SB11: rw/rh = Rahmen nach dem Verschieben      // SB2: pv = Gesamtpaket (masterpark.js)      // N12e2a: 13. Wert = mit Material
function ausStand(d){if(!d||d.format!==STAND||!G(d.stufe,0,MAX_STUFE)||!G(d.x0,0,WX-1)||!G(d.y0,0,WY-1)||!G(d.n,0,1e6)||!G(d.offen,0,MAX_WEGE)||!G(d.zaehler,0,2147483647)||!Array.isArray(d.wege)||d.wege.length>MAX_WEGE*2*Math.max(4,d.stufe)||d.wege.length%2||!Array.isArray(d.bauten)||d.bauten.length>MAX_BAUTEN*Math.max(4,d.stufe))return null;      // N12d2b3: Grenzen wachsen mit der Stufe      // N12e3: bis zu 4 Stufen
 if(!d.wege.every(function(v,i){return G(v,0,i%2?WY-1:WX-1)}))return null;var k=neu();k.stufe=d.stufe;k.x0=d.x0;k.y0=d.y0;k.n=d.n;k.offen=d.offen;k.zaehler=d.zaehler;k.wege=d.wege.slice();
 for(var i=0;i<d.bauten.length;i++){var a=d.bauten[i];if(!Array.isArray(a)||!(a.length===12||(a.length===13&&a[12]===1)))return null;var b={id:a[0],art:a[1],x:a[2],y:a[3],w:a[4],h:a[5],dreh:a[6],ein:a[7],aus:a[8],raum:a[9],ab:a[10],fertig:a[11],mat:a[12]?1:0};
  if(!bauOk(b)||!G(b.raum,0,4294967295)||!G(b.ab,0,2147483647)||!G(b.fertig,0,2147483647))return null;k.bauten.push(b)}if(d.pv&&typeof d.pv==='object'&&G(d.pv.s,1,MAX_STUFE))k.v=d.pv;if(G(d.rw,RW,2*MAX_REL)&&G(d.rh,RH,2*MAX_REL)){k.rw=d.rw;k.rh=d.rh}return k}      // SB2: geprüft wird pv in masterpark.js pvOk vor dem Gebrauch
function abdruck(k,f){f(-1212);f(k.stufe);f(k.x0);f(k.y0);f(k.n);f(k.offen);if(k.rw){f(k.rw);f(k.rh)}k.bauten.forEach(function(b){f(b.x);f(b.y);f(b.w);f(b.h);f(b.raum|0);f(b.ab);f(b.fertig);if(b.mat)f(7)})}

// ── Weltkern-Anfrage {art:'komplett',id,x,y,sperr,start,ohne}: rechnet den Plan der ersten Stufe, ändert nichts. Antwort {plan,pruef,gold,namen,ms} oder {grund}/{aus} ──
var daten=null;
function anfrage(z,d,haken){function antwort(m){m.art='komplett';m.id=d.id;self.postMessage(m)}
 if(AUS){antwort({aus:true});return}
 if(!G(d.x,0,WX-1)||!G(d.y,0,WY-1)){antwort({fehler:'invalid'});return}
 if(!z||!z.wg||!z.wg.ans){antwort({fehler:'no_world'});return}
 if(z.kb&&z.kb.stufe>=1){antwort({grund:'already',meld:meld(z)});return}
 var q=self.location.search;haken.bauLaden();
 ['gebaeuderegeln.js','pfadsinn.js','parkgrundriss.js','masterplan.js','masterausbau.js'].forEach(function(f,n){var g=['AT3REGELN','AT3PFAD','AT3PARK','AT3MASTER','AT3AUSBAU'][n];if(!self[g])importScripts(f+q)});
 function j(u){return fetch(u).then(function(r){return r.json()})}
 (daten?Promise.resolve(daten):Promise.all(['parkgrundriss','gebaeuderegeln','gebaeude','wegklassen','masterplan'].map(function(n){return j('daten/'+n+'.json')}))
   .then(function(x){daten={P:x[0],R:x[1],KAT:x[2].gebaeude,W:x[3],M:x[4]};return daten}))
  .then(function(D){var t=performance.now(),r=d.schieb?schieben(z,d,D):plan(z,d,D);r.ms=performance.now()-t;antwort(r)})
  .catch(function(x){antwort({fehler:String(x&&x.message||x)})})}
// Reine Rechnung der Anfrage (auch für Node-Tests): D = Datentafeln {P,R,KAT,W,M}
// Stufe 1 braucht kein Wachsen (masterwachsen.js, N12d2b2; kommt mit N12e3): ohneWachsen spart Rechenzeit
function plan(z,d,D,MP){MP=MP||root.AT3MASTER||(typeof require==='function'?require('./masterplan.js'):null);var B=BAU(),ohne=d.ohne||[];
 var M=JSON.parse(JSON.stringify(D.M));if(ohne.length)M.stufen.forEach(function(s){s.neu=(s.neu||[]).filter(function(id){return ohne.indexOf(id)<0})});
 if(d.tausch&&M.stufen[0])M.stufen[0].neu=M.stufen[0].neu.map(function(id){var n=d.tausch[id];return typeof n==='string'&&/^[a-z0-9-]{1,40}$/.test(n)?n:id});      // N12fa: „Suggest another building“
 var gel=gelaende(z,d.x,d.y,d.w||RW,d.h||RH,d.sperr||[],d.start||null),e=MP.rechnen(gel,{P:D.P,R:D.R,KAT:D.KAT,W:D.W,M:M,ohneWachsen:true}),st=e&&e.stufen&&e.stufen[0],v=st&&st.vorschlag;
 if(!v)return{grund:(st&&st.grund)||(e&&e.grund)||'no_space',top:e?e.top:-1};
 var w=wert(v,gel,1,D.W,B.KLASSE),p=pruefen(z,w),nam={};(D.KAT||[]).forEach(function(g){nam[g.id]=g.name});
 LETZT={v:v,w:gel.w,h:gel.h,x0:gel.x0,y0:gel.y0,sperr:d.sperr||[],stufe:st.name,top:e.top,bereich:st.bereich||null};      // N12fa: für „Place manually“
 return{plan:w,pruef:p,gold:z.bau?z.bau.gold:B.START_GOLD,namen:w.bauten.map(function(b){return nam[b.id]||b.id}),stufe:st.name,top:e.top,bereich:st.bereich||null}}

// ── N12fa „Place manually“: der zuletzt gerechnete Vorschlag (LETZT, nur im Weltkern) um schieb = [dx,dy] Felder versetzt. Das Gelände wird am neuen Ort neu gelesen,
//    damit vorhandene Wege dort mitbenutzt werden, dann wie vor jeder Bestätigung geprüft (ändert nichts). Path sense und Anschluss an die Straße prüft das nicht. ──
var LETZT=null;
function schieben(z,d,D){var B=BAU(),s=d.schieb;if(!LETZT)return{grund:'no_plan'};if(!Array.isArray(s)||s.length!==2||!G(s[0],-4096,4096)||!G(s[1],-4096,4096))return{fehler:'invalid'};var L=LETZT;
 var gel=gelaende(z,um(L.x0+(L.w>>1)+s[0]),L.y0+(L.h>>1)+s[1],L.w,L.h,L.sperr,null),w=wert(L.v,gel,1,D.W,B.KLASSE),p=pruefen(z,w),nam={};(D.KAT||[]).forEach(function(g){nam[g.id]=g.name});
 return{plan:w,pruef:p,gold:z.bau?z.bau.gold:B.START_GOLD,namen:w.bauten.map(function(b){return nam[b.id]||b.id}),stufe:L.stufe,top:L.top,bereich:L.bereich,hand:1}}

var KB={GROSS:GROSS,mitte:function(k){return k?[um(k.x0+((k.rw||RW)>>1)),k.y0+((k.rh||RH)>>1)]:null},verschieben:verschieben,sb11:function(v){if(v!=null)SB11=!!v;return SB11},torFrei:torFrei,ARTEN:ARTEN,schieben:schieben,STAND:STAND,FELD_TICKS:FELD_TICKS,JE:JE,RW:RW,RH:RH,neu:neu,gelaende:gelaende,wert:wert,pruefen:pruefen,befehl:befehl,schritt:schritt,meld:meld,fort:fort,fortKey:fortKey,bild:bild,fest:fest,
 stand:stand,ausStand:ausStand,abdruck:abdruck,anfrage:anfrage,plan:plan,aus:function(v){if(v!=null)AUS=!!v;return AUS}};
KB.bauherr=bauherr;      // N12b2c
if(typeof module!=='undefined'&&module.exports)module.exports=KB;else root.AT3KOMPLETT=KB;
})(typeof self!=='undefined'?self:this);
