// WAS DIE DATEI TUT: Gebäuderegeln des Arena-Geländes (Schritt N12ca, AT3_NEUAUSRICHTUNG.md 3.3, Fahrplan Regel 20): Attraktion (ein Tor, Häuschen an der Straße,
// Schlange zum Tor, Weg vom Tor zum Ausgangshäuschen), Bude / Besucherdienst (Theke am normalen Weg, keine Schlange), Betriebsgebäude (eine Tür, Lieferzugang).
// Rechnet aus einer Regel (daten/gebaeuderegeln.json + Feld „zugang“ aus gebaeude.json) und Lage x0, y0, Drehung 0–3 den Bauplan: Fläche, Tor-, Theken- oder
// Türfelder, Vorfelder davor, Lieferzugang, Ausbaureserve, Ausbaufläche. pruefen() prüft einen Bauplan gegen ein Feldraster (Rückruf feld(X,Y) → FREI, WEG,
// SCHLANGE, BELEGT, AUSSEN) und nennt Fehler (sperren den Bau) und Hinweise. datenPruefen() prüft die Regeltafel gegen den Gebäudekatalog.
// muster() legt um einen Bauplan einen kleinsten gültigen Anschluss (nur für Editor und Tests; der echte Parkplaner kommt mit N12d/N12e).
// Reine Rechnung ohne Bildschirm und ohne Abhängigkeiten, läuft auf jedem Kern; im Spiel später im Weltkern (Regel 13). Kosten je Aufruf begrenzt durch die
// Fläche (größte Ausbaufläche 28 × 96) und MAX_SCHLANGE / MAX_WEG Felder Suche, nichts hängt von der Weltgröße ab (Regel 14).
// Wiederverwendet: Zugangsarten und Gründe aus attraktion.js (AR1b: no_entrance, no_exit), Seitenzählung N/W/S/O und MAX_SCHLANGE wie dort, Tor der Sandgrube
// (N12j1, ANLAGEN.sandviertel), Kettensuche über Queue Path wie attraktion.js schlange() (aus 2.0 welt-arena.js schlangeRechnen).
(function(root){
'use strict';
var FREI=0, WEG=1, SCHLANGE=2, BELEGT=3, AUSSEN=4;
var MAX_SCHLANGE=256, MAX_WEG=1024;
var DX=[0,-1,0,1], DY=[-1,0,1,0], SEITEN='nwse';           // Seiten 0 Nord, 1 West, 2 Süd, 3 Ost (wie attraktion.js)
var ARTEN=['attraktion','bude','tuer','teil'], LIEFER=['n','w','s','e','tuer','theke',null];
// Für Bude und Laden: diese Gebäude dürfen nie eine Warteschlange haben (Plan 3.3: Essen, Getränke, Toiletten, Souvenirs ohne Queue Path)
var NIE_SCHLANGE=/^(stall-|public-latrine$|betting$|fortune$|healer-stall$|petal-thrower$|rotten-fruit$|vice-tent$|apothecary-stall$)/;      // N15e3b: Apotheke
var DE={occupied:'Fläche belegt',blocked:'Fläche nicht bebaubar',no_entrance:'kein Eingangshäuschen',no_exit:'kein Ausgangshäuschen',
 house_not_at_street:'Häuschen nicht an der Straße',house_on_building:'Häuschen auf dem Gebäude',no_queue_to_gate:'keine Warteschlange vom Eingangshäuschen zum Tor',
 no_path_from_gate:'kein normaler Weg vom Tor zum Ausgangshäuschen',counter_not_on_path:'Theke nicht am normalen Weg',stall_has_queue:'Bude an einer Warteschlange',
 door_blocked:'Tür ohne Weg',door_on_queue:'Tür an einer Warteschlange',no_delivery_access:'Lieferzugang ohne Weg',delivery_on_queue:'Lieferzugang an einer Warteschlange',
 blocks_passage:'Anstehen vor der Theke sperrt den Durchgang',queue_too_long:'Warteschlange länger als erlaubt',reserve_used:'Ausbaureserve verbaut',
 no_room_to_grow:'Ausbaufläche verbaut'};

function isInt(v){return typeof v==='number'&&v===Math.floor(v)}
// ── Regel eines Gebäudes: Art-Vorgaben aus R.arten, darüber die Angaben je Gebäude. zugang = Feld aus gebaeude.json. null = keine Regel. ──
function regel(R,id,zugang){var e=R&&R.gebaeude&&R.gebaeude[id],a=R&&R.arten&&R.arten[zugang];if(!e||!a)return null;
 var r={id:id,art:zugang,zugang:a.zugang,w:e.w,h:e.h,seite:e.seite||a.seite,breite:e.breite!=null?e.breite:a.breite,haeuschen:!!a.haeuschen,schlange:!!a.schlange,
  reserve:e.reserve!=null?e.reserve:a.reserve,liefer:e.liefer!==undefined?e.liefer:a.liefer,anstehen:e.anstehen!=null?e.anstehen:(a.anstehen||0),
  tor:e.tor||{ein:-1,aus:0},ausbau:e.ausbau||null,schlangeMax:e.schlangeMax||MAX_SCHLANGE,anlage:e.anlage||null};
 return r}
function alle(R,katalog){var L=[];(katalog||[]).forEach(function(g){if(g.bereich!=='arena')return;var r=regel(R,g.id,g.zugang);if(r){r.name=g.name;L.push(r)}});return L}

// ── Bauplan: alles zuerst im Bauplan des Gebäudes (Breite w, Tiefe h, Zugangsseite r.seite), dann gedreht und an x0,y0 (linke obere Ecke) gelegt ──
// Drehung dreh = Vierteldrehungen gegen den Uhrzeigersinn auf der Karte (Süd → Ost → Nord → West).
function dreher(w,h,dreh){dreh&=3;return dreh===0?function(i,j){return[i,j]}:dreh===1?function(i,j){return[j,w-1-i]}:dreh===2?function(i,j){return[w-1-i,h-1-j]}:function(i,j){return[h-1-j,i]}}
function seiteNr(c){return SEITEN.indexOf(c)}
// Felder außen vor Seite s im Bauplan: Stelle k entlang der Seite (0 … Länge−1), Tiefe t (1 = direkt davor)
function aussen(w,h,s,k,t){return s===0?[k,-t]:s===1?[-t,k]:s===2?[k,h-1+t]:[w-1+t,k]}
function innenRand(w,h,s,k){return s===0?[k,0]:s===1?[0,k]:s===2?[k,h-1]:[w-1,k]}
function laenge(w,h,s){return s===0||s===2?w:h}
function plan(r,x0,y0,dreh){dreh=(dreh|0)&3;var w=r.w,h=r.h,T=dreher(w,h,dreh),W=dreh&1?h:w,H=dreh&1?w:h;
 function P(ij){var p=T(ij[0],ij[1]);return[x0+p[0],y0+p[1]]}
 var p={id:r.id,art:r.art,zugang:r.zugang,x:x0,y:y0,w:W,h:H,dreh:dreh,felder:[],seite:-1,tor:null,theke:null,tuer:null,vor:[],durch:[],liefer:null,reserve:[],ausbau:[],
  welt:P,regel:r},i,j,k,t;
 for(j=0;j<h;j++)for(i=0;i<w;i++)p.felder.push(P([i,j]));
 var s=r.seite?seiteNr(r.seite):-1;
 if(s>=0&&r.zugang){var L=laenge(w,h,s);p.seite=(s+dreh)&3;
  if(r.zugang==='tor'){var m=L>>1,a=Math.max(0,Math.min(L-1,m+(r.tor.ein|0))),b=Math.max(0,Math.min(L-1,m+(r.tor.aus|0)));
   p.tor={ein:P(innenRand(w,h,s,a)),aus:P(innenRand(w,h,s,b)),einVor:P(aussen(w,h,s,a,1)),ausVor:P(aussen(w,h,s,b,1))};p.vor=[p.tor.einVor,p.tor.ausVor]}
  else{var B=Math.max(1,Math.min(L,r.breite|0)),st=(L-B)>>1,Z=[];for(k=0;k<B;k++)Z.push(P(innenRand(w,h,s,st+k)));
   var tief=r.zugang==='theke'?Math.max(1,r.anstehen|0):1;for(t=1;t<=tief;t++)for(k=0;k<B;k++)p.vor.push(P(aussen(w,h,s,st+k,t)));
   if(r.zugang==='theke'){p.theke=Z;for(k=0;k<B;k++)p.durch.push(P(aussen(w,h,s,st+k,tief+1)));
    p.seitlich=[P(aussen(w,h,s,st-1,1)),P(aussen(w,h,s,st+B,1))]}
   else p.tuer=Z}}
 // Lieferzugang: eigene Seite (Mitte, ein Feld davor), durch die Tür oder über die Theke
 var lf=r.liefer;
 if(lf==='tuer'&&p.tuer)p.liefer={art:'tuer',vor:p.vor[0]};
 else if(lf==='theke'&&p.theke)p.liefer={art:'theke',vor:p.vor[0]};
 else if(lf&&seiteNr(lf)>=0){var ls=seiteNr(lf),LL=laenge(w,h,ls),lk=(LL-1)>>1;p.liefer={art:'seite',seite:(ls+dreh)&3,feld:P(innenRand(w,h,ls,lk)),vor:P(aussen(w,h,ls,lk,1))}}
 // Ausbaureserve: Ring der Breite reserve um die Fläche; Ausbaufläche: größte Stufe, mittig um die Fläche (ohne die Fläche selbst)
 var rv=r.reserve|0;for(j=-rv;j<h+rv;j++)for(i=-rv;i<w+rv;i++)if(i<0||j<0||i>=w||j>=h)p.reserve.push(P([i,j]));
 if(r.ausbau){var aw=r.ausbau.w,ah=r.ausbau.h,ax=(w-aw)>>1,ay=(h-ah)>>1;for(j=ay;j<ay+ah;j++)for(i=ax;i<ax+aw;i++)if(i<0||j<0||i>=w||j>=h)p.ausbau.push(P([i,j]))}
 return p}

// ── Prüfen gegen ein Feldraster. feld(X,Y) → FREI / WEG (normaler Weg oder Straße) / SCHLANGE (Queue Path) / BELEGT (Gebäude, Fels, Wasser) / AUSSEN.
// haus = {ein:[X,Y], aus:[X,Y]} für Attraktionen. Gibt {ok, fehler:[{grund,x,y}], hinweise:[…], schlange: Felder vom Eingangshäuschen bis zum Tor} zurück. ──
function nb(X,Y,s){return[X+DX[s],Y+DY[s]]}
function key(X,Y){return X+','+Y}
function anWeg(feld,X,Y,code){for(var s=0;s<4;s++){var n=nb(X,Y,s);if(feld(n[0],n[1])===code)return true}return false}
// Kürzeste Kette über Felder der Art code von den Nachbarn von start (Häuschen) bis zum Feld ziel; Länge in Feldern oder −1. Höchstens max Felder.
function kette(feld,start,ziel,code,max){var d=new Map(),Q=[],i,s;
 for(s=0;s<4;s++){var n=nb(start[0],start[1],s),k=key(n[0],n[1]);if(!d.has(k)&&feld(n[0],n[1])===code){d.set(k,1);Q.push(n)}}
 for(i=0;i<Q.length;i++){var q=Q[i],dist=d.get(key(q[0],q[1]));if(q[0]===ziel[0]&&q[1]===ziel[1])return dist;if(Q.length>=max)continue;
  for(s=0;s<4;s++){var m=nb(q[0],q[1],s),mk=key(m[0],m[1]);if(d.has(mk)||feld(m[0],m[1])!==code)continue;d.set(mk,dist+1);Q.push(m)}}
 return -1}
function pruefen(p,feld,haus){var F=[],H=[],i,c,r=p.regel,erg={ok:false,fehler:F,hinweise:H,schlange:0};
 function f(g,x){F.push({grund:g,x:x?x[0]:null,y:x?x[1]:null})}
 function h(g,x){H.push({grund:g,x:x?x[0]:null,y:x?x[1]:null})}
 var innen=new Set();p.felder.forEach(function(q){innen.add(key(q[0],q[1]))});
 for(i=0;i<p.felder.length;i++){c=feld(p.felder[i][0],p.felder[i][1]);if(c!==FREI){f(c===AUSSEN?'blocked':'occupied',p.felder[i]);break}}
 if(p.tor){var e=haus&&haus.ein,a=haus&&haus.aus;
  if(!e)f('no_entrance');else if(innen.has(key(e[0],e[1])))f('house_on_building',e);else if(!anWeg(feld,e[0],e[1],WEG))f('house_not_at_street',e);
  if(!a)f('no_exit');else if(innen.has(key(a[0],a[1])))f('house_on_building',a);else if(!anWeg(feld,a[0],a[1],WEG))f('house_not_at_street',a);
  if(e){var n=feld(p.tor.einVor[0],p.tor.einVor[1])===SCHLANGE?kette(feld,e,p.tor.einVor,SCHLANGE,MAX_SCHLANGE):-1;
   if(n<0)f('no_queue_to_gate',p.tor.einVor);else{erg.schlange=n;if(n>r.schlangeMax)h('queue_too_long',p.tor.einVor)}}
  if(a){var m=feld(p.tor.ausVor[0],p.tor.ausVor[1])===WEG?anWegKette(feld,p.tor.ausVor,a):false;if(!m)f('no_path_from_gate',p.tor.ausVor)}}
 if(p.theke){var alleWeg=true;p.vor.forEach(function(q){c=feld(q[0],q[1]);if(c===SCHLANGE)alleWeg=null;else if(c!==WEG&&alleWeg)alleWeg=false});
  var qn=p.vor.concat(p.durch,p.seitlich).some(function(q){return feld(q[0],q[1])===SCHLANGE});
  if(qn)f('stall_has_queue',p.vor[0]);else if(!alleWeg)f('counter_not_on_path',p.vor[0]);
  else{var tief=p.durch.every(function(q){return feld(q[0],q[1])===WEG}),seit=p.seitlich.every(function(q){return feld(q[0],q[1])===WEG});if(!tief&&!seit)h('blocks_passage',p.vor[0])}}
 if(p.tuer){c=feld(p.vor[0][0],p.vor[0][1]);if(c===SCHLANGE)f('door_on_queue',p.vor[0]);else if(c!==WEG)f('door_blocked',p.vor[0])}
 if(p.liefer&&p.liefer.art==='seite'){c=feld(p.liefer.vor[0],p.liefer.vor[1]);
  if(c===SCHLANGE)f('delivery_on_queue',p.liefer.vor);else if(c!==WEG){if(r.art==='tuer')f('no_delivery_access',p.liefer.vor);else h('no_delivery_access',p.liefer.vor)}}
 for(i=0;i<p.reserve.length;i++)if(feld(p.reserve[i][0],p.reserve[i][1])===BELEGT){h('reserve_used',p.reserve[i]);break}
 for(i=0;i<p.ausbau.length;i++)if(feld(p.ausbau[i][0],p.ausbau[i][1])===BELEGT){h('no_room_to_grow',p.ausbau[i]);break}
 erg.ok=!F.length;return erg}
// Normaler Weg vom Feld vor dem Tor bis an das Ausgangshäuschen (höchstens MAX_WEG Felder Suche)
function anWegKette(feld,von,haus){var d=new Set([key(von[0],von[1])]),Q=[von],i,s;
 for(i=0;i<Q.length;i++){var q=Q[i];if(Math.abs(q[0]-haus[0])+Math.abs(q[1]-haus[1])===1)return true;if(Q.length>=MAX_WEG)continue;
  for(s=0;s<4;s++){var n=nb(q[0],q[1],s),k=key(n[0],n[1]);if(!d.has(k)&&feld(n[0],n[1])===WEG){d.add(k);Q.push(n)}}}
 return false}

// ── Regeltafel gegen den Gebäudekatalog prüfen (Editor, Tests). Gibt {fehler:[{id,text}], hinweise:[…]} zurück. ──
function datenPruefen(katalog,R){var F=[],H=[];function f(id,t){F.push({id:id,text:t})}function h(id,t){H.push({id:id,text:t})}
 if(!R||R.format!=='at3-gebaeuderegeln'){f('format','Format „at3-gebaeuderegeln“ fehlt');return{fehler:F,hinweise:H}}
 ARTEN.forEach(function(a){if(!R.arten||!R.arten[a])f(a,'Art „'+a+'“ fehlt in „arten“')});
 var kat={};(katalog||[]).forEach(function(g){kat[g.id]=g});
 (katalog||[]).forEach(function(g){if(g.bereich!=='arena')return;var e=R.gebaeude[g.id];
  if(!e){f(g.id,'keine Gebäuderegel (jedes Gebäude des Arena-Geländes braucht eine)');return}
  var r=regel(R,g.id,g.zugang);if(!r){f(g.id,'Zugang „'+g.zugang+'“ ohne Art in „arten“');return}
  if(!isInt(e.w)||!isInt(e.h)||e.w<1||e.h<1)f(g.id,'Fläche ungültig');
  var gr=g.groesse||{};if(isInt(gr.w)&&(gr.w!==e.w||gr.h!==e.h))f(g.id,'Fläche '+e.w+' × '+e.h+' passt nicht zur Größe '+gr.w+' × '+gr.h+' im Katalog');
  if(LIEFER.indexOf(r.liefer)<0)f(g.id,'Lieferzugang „'+r.liefer+'“ unbekannt');
  if(r.liefer==='tuer'&&r.zugang!=='tuer')f(g.id,'Lieferung durch die Tür, aber das Gebäude hat keine Tür');
  if(r.liefer==='theke'&&r.zugang!=='theke')f(g.id,'Lieferung über die Theke, aber das Gebäude hat keine Theke');
  if(r.zugang&&seiteNr(r.seite)<0)f(g.id,'Zugangsseite „'+r.seite+'“ unbekannt');
  if(r.liefer&&r.liefer===r.seite&&r.zugang==='tor')f(g.id,'Lieferzugang auf der Torseite: Karren fahren durch die Schlange');
  if(r.zugang==='tor'){var L=laenge(r.w,r.h,seiteNr(r.seite)),m=L>>1,a=m+(r.tor.ein|0),b=m+(r.tor.aus|0);
   if(a<0||b<0||a>=L||b>=L)f(g.id,'Tor liegt außerhalb der Seite');else if(a===b)f(g.id,'Ein- und Ausgang des Tors auf demselben Feld')}
  if((r.zugang==='theke'||r.zugang==='tuer')&&r.breite>laenge(r.w,r.h,seiteNr(r.seite)))h(g.id,'Theke/Tür breiter als die Seite (wird gekürzt)');
  if(NIE_SCHLANGE.test(g.id)&&g.zugang!=='bude')f(g.id,'Essen, Trinken, Latrine und Souvenirs sind Buden ohne Warteschlange, nicht „'+g.zugang+'“');
  if(r.ausbau&&(r.ausbau.w<r.w||r.ausbau.h<r.h))f(g.id,'Ausbaufläche kleiner als die Fläche');
  if(e.vorschlag)h(g.id,'Vorschlag ohne Vorlage: '+e.vorschlag.join(', '))});
 Object.keys(R.gebaeude||{}).forEach(function(id){var g=kat[id];if(!g)f(id,'Regel für ein Gebäude, das es im Katalog nicht gibt');else if(g.bereich!=='arena')f(id,'Regel für ein Gebäude außerhalb des Arena-Geländes')});
 return{fehler:F,hinweise:H}}

// ── Kleinster gültiger Anschluss um einen Bauplan (nur Editor und Tests, kein Parkplaner): Straße vor der Zugangsseite, bei Attraktionen Häuschen an der Straße,
// gerade Schlange zum Tor und Weg vom Tor zum Ausgangshäuschen, Lieferweg als U um die Rückseite. Gibt {feld: Map "X,Y" → Art, haus} zurück. ──
function muster(r,x0,y0,dreh){var w=r.w,h=r.h,T=dreher(w,h,dreh|0),M=new Map(),haus=null,i,j;
 if(r.zugang&&r.seite!=='s')return null;                          // Muster nur für Zugang nach Süden im Bauplan (alle Regeln heute)
 function W(i,j){var p=T(i,j);return[x0+p[0],y0+p[1]]}
 function setz(i,j,c){var p=W(i,j);M.set(key(p[0],p[1]),c)}
 var D=r.zugang==='tor'?4:1,o=Math.max(3,(r.reserve|0)+1);
 if(r.liefer&&seiteNr(r.liefer)>=0){for(i=-1;i<=w;i++)setz(i,-1,WEG);for(j=-1;j<h+D;j++){setz(-1,j,WEG);setz(w,j,WEG)}}
 for(i=-o;i<w+o;i++)setz(i,h-1+D,WEG);                            // Straße
 if(r.zugang==='tor'){var mm=w>>1,a=Math.max(0,Math.min(w-1,mm+(r.tor.ein|0))),b=Math.max(0,Math.min(w-1,mm+(r.tor.aus|0)));
  for(j=h;j<h+D-2;j++){setz(a,j,SCHLANGE);setz(b,j,WEG)}             // Schlange zum Tor, Weg vom Tor
  haus={ein:W(a,h+D-2),aus:W(b,h+D-2)}}                            // Häuschen an der Straße
 return{feld:M,haus:haus}}
function feldAus(M,sonst){return function(X,Y){var c=M.get(key(X,Y));return c===undefined?(sonst===undefined?FREI:sonst):c}}
function text(g){return DE[g]||g}

var GR={FREI:FREI,WEG:WEG,SCHLANGE:SCHLANGE,BELEGT:BELEGT,AUSSEN:AUSSEN,MAX_SCHLANGE:MAX_SCHLANGE,MAX_WEG:MAX_WEG,ARTEN:ARTEN,SEITEN:SEITEN,
 regel:regel,alle:alle,plan:plan,pruefen:pruefen,datenPruefen:datenPruefen,muster:muster,feldAus:feldAus,text:text,DE:DE};
if(typeof module!=='undefined'&&module.exports)module.exports=GR;else root.AT3REGELN=GR;
})(typeof self!=='undefined'?self:this);
