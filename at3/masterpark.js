// WAS DIE DATEI TUT: Masterplan im echten Park (Schritt N12d2c1, AT3_NEUAUSRICHTUNG.md 3.4 „Ausbaustufen“). Weltkern-Anfrage „masterpark“: liest das
// echte Gelände um den Startplatz genau wie der Komplettbau (komplettbau.js gelaende(), nur gelesen; derselbe Rahmen 160 × 128), legt den schon gebauten
// Komplettbau-Park (z.kb: Gebäude, Häuschen, neue Wege) als Boden darunter, damit der Plan derselbe bleibt, und rechnet den Masterplan (masterplan.js) nur,
// wenn sich der Geländeabdruck geändert hat (Zwischenspeicher, nie je Bild). Dazu die Erfolgsprüfung aus dem echten Park (zustand()): fertige Gebäude,
// beide Häuschen jeder Attraktion an Besucherwegen, die vom Parkeingang erreichbar sind (Breitensuche über fertige Wege ohne Dienstweg, im Rahmen), Buden
// je Versorgungsgruppe, Anteil der Besucherwege mit Weg zum Ausgang, echtes Gold. Wartende schätzt sie, bis N12e2 die echten Schlangen meldet
// (Haken warten(b) → {warten,platz}). Besucher sind die geplanten der Stufe, bis echte Besucher kommen (N12h). Die nächste Stufe wird erst bei grüner Liste
// genannt (masterplan.js naechste()); vorschlag() macht daraus die Anschlussstelle für N12f/N12e3 ({id,stufe,name,grund,neu}), angemeldet wird sie dort.
// ansicht() baut das HTML für den Plantisch (AT3PLANTISCH.masterplan, englisch, Rattenpergament-Klassen), läuft ohne Bildschirm auf jedem Kern.
// Kerne: Rechnung nur im Weltkern (Anfrage beim Öffnen des Plantischs und wenn sich der Komplettbau ändert), Hauptkern zeigt nur. Kosten wachsen nur
// mit der Parkfläche (Rahmen fest), nie mit der Welt (Regel 14). Ohne Wachsen gerechnet (das kommt mit dem Bau der Stufen 2–4, N12e3; spart bis zu 3 s
// im Weltkern). Notausschalter ?n12d2c=0 (Weltkern antwortet „aus“, Plantisch zeigt den alten Platzhalter).
// Wiederverwendet: Gelände und Sperrflächen aus komplettbau.js, Masterplan, Erfolgsprüfung und Abdruck aus masterplan.js, Wegschicht aus bau.js.
(function(root){
'use strict';
var ST=64, WX=ST*9600, FREI=0, MAX_Z=4;
var AUS=!!(root.location&&/[?&]n12d2c=0/.test(root.location.search||''));
function req(f){return typeof require==='function'?require('./'+f):null}
function KB(){return root.AT3KOMPLETT||req('komplettbau.js')}
function MP(){return root.AT3MASTER||req('masterplan.js')}
function BAU(){return root.AT3BAU||req('bau.js')}
function um(X){X%=WX;return X<0?X+WX:X}

// ── Gelände: echtes Gelände wie beim Komplettbau, der eigene Komplettbau-Park gilt als Boden ──
function gelaende(z,d){var K=KB(),g=K.gelaende(z,d.x,d.y,d.w||K.RW,d.h||K.RH,d.sperr||[],d.start||null),k=z.kb,w=g.w,h=g.h,i;
 function frei(X,Y){var dx=um(X)-g.x0;if(dx<0)dx+=WX;var dy=Y-g.y0;if(dx>=0&&dy>=0&&dx<w&&dy<h)g.g[dy*w+dx]=FREI}
 var vp=versetztPaare(k);if(k&&k.stufe){k.bauten.forEach(function(b){if(vp.some(function(q){return q.b===b}))return;for(var j=0;j<b.h;j++)for(var q=0;q<b.w;q++)frei(k.x0+b.x+q,k.y0+b.y+j);
   [b.ein,b.aus].forEach(function(p){if(p)frei(k.x0+p[0],k.y0+p[1])})});
  for(i=0;i<k.wege.length;i+=2)frei(k.wege[i],k.wege[i+1]);
  if(!g.parktor&&d.start){var weg=false;for(i=0;i<g.g.length&&!weg;i++)if(g.g[i]===1)weg=true;
   var px=um(d.start[0])-g.x0;if(px<0)px+=WX;var py=d.start[1]-g.y0;if(!weg&&px<w&&py>=0&&py<h){g.parktor=[px,py];if(g.g[py*w+px]!==FREI&&K.torFrei)g.parktor=K.torFrei(g.g,w,h,g.parktor)}}}      // SB2: Parktor wie beim First Loop neben den Marktstand (sonst „no_plan“ für alle Stufen)
 g.welt={x:g.x0,y:g.y0};return g}

// ── Erfolgsprüfung aus dem echten Park ──
// Besucherweg: fertiger Weg (auch Queue Path) ohne Dienstweg-Klasse, oder Weltstraße (wegTyp ≥ 10)
function besWeg(z,B,X,Y,C){var v=z.bau?B.wegAt(z,X,Y):0;if(v)return((v>>4)&3)===B.Z_FERTIG&&(v>>6)!==B.KLASSE.dienstweg;return B.wegTyp(z,X,Y,C)>=10}
function zustand(z,d,M,P,haken){var k=z.kb,B=BAU(),K=KB();if(!k||!k.stufe)return null;var s=k.stufe-1,st=M.stufen[s],W=M.werte,bes=st.besucher|0,C=new Map();
 var x0=um(d.x-((d.w||K.RW)>>1)),w=d.w||K.RW,h=d.h||K.RH,y0=Math.max(1,Math.min(9600*ST/2-h-2,d.y-(h>>1)));
 function drin(X,Y){var dx=um(X)-x0;if(dx<0)dx+=WX;var dy=Y-y0;return dx>=0&&dx<w&&dy>=0&&dy<h}
 var gruppe={};Object.keys(P.versorgung||{}).forEach(function(g){P.versorgung[g].forEach(function(id){gruppe[id]=g})});
 var Bu={essen:0,trinken:0,latrine:0},A=[];
 k.bauten.forEach(function(b){if(!b.fertig)return;var gr=gruppe[b.id];if(b.art==='bude'&&gr)Bu[gr]++});
 // Eingang: fertiger Besucherweg des Parks, der dem Startplatz am nächsten liegt; Breitensuche im Rahmen
 var sx=d.start?um(d.start[0]):um(d.x),sy=d.start?d.start[1]:d.y,best=-1,bd=1e9,i,eig=[];
 for(i=0;i<k.wege.length;i+=2){var X=k.wege[i],Y=k.wege[i+1];if(!besWeg(z,B,X,Y,C))continue;eig.push(X,Y);var dx=Math.abs(X-sx),dd=Math.min(dx,WX-dx)+Math.abs(Y-sy);if(dd<bd){bd=dd;best=eig.length-2}}
 var schl=function(X,Y){return z.bau?(B.wegAt(z,X,Y)&7)===5:false};
 var H=new Set();k.bauten.forEach(function(b){[b.ein,b.aus].forEach(function(p){if(p)H.add((k.y0+p[1])*WX+um(k.x0+p[0]))})});   // Häuschen sind begehbar
 var seen=new Set(),Q=[];if(best>=0){Q.push(eig[best],eig[best+1]);seen.add(eig[best+1]*WX+eig[best])}
 for(i=0;i<Q.length;i+=2)for(var r=0;r<4;r++){var nx=um(Q[i]+(r===1?1:r===3?-1:0)),ny=Q[i+1]+(r===0?1:r===2?-1:0),key=ny*WX+nx;
  if(seen.has(key)||!drin(nx,ny)||!(H.has(key)||besWeg(z,B,nx,ny,C)))continue;
  var qa=schl(Q[i],Q[i+1]),qb=schl(nx,ny);var ha=H.has(Q[i+1]*WX+Q[i]),hb=H.has(key);if((ha&&hb)||(qa!==qb&&!ha&&!hb))continue;      // Schleife nur über Häuschen betreten und verlassen, nie von Häuschen zu Häuschen (wie RCT)
  seen.add(key);Q.push(nx,ny)}
 // Kreislauf: beide Häuschen erreicht, am Gebäude eine erreichte Schleife (Queue Path) und ein erreichter Weg vom Tor
 var hk=function(p){return p?(k.y0+p[1])*WX+um(k.x0+p[0]):-1};
 function amTor(b){var q=0,wg=0;for(var j=-1;j<=b.h;j++)for(var i2=-1;i2<=b.w;i2++){if((j<0||j>=b.h)===(i2<0||i2>=b.w))continue;var X=um(k.x0+b.x+i2),Y=k.y0+b.y+j;
  if(!seen.has(Y*WX+X)||H.has(Y*WX+X))continue;if((B.wegAt(z,X,Y)&7)===5)q++;else wg++}return q>0&&wg>0}
 var nA=k.bauten.filter(function(b){return b.art==='attraktion'}).length,schaetz=nA?Math.round(bes*(W.anteilWartend||0)/nA):0,platz=((st.schlange|0)||3)*(W.personenJeFeld|0),geschaetzt=false;
 k.bauten.forEach(function(b){if(b.art!=='attraktion')return;var q=haken&&haken.warten?haken.warten(b):null;if(!q)geschaetzt=true;
  A.push({id:b.id,kreislauf:!!b.fertig&&seen.has(hk(b.ein))&&seen.has(hk(b.aus))&&amTor(b),warten:q?q.warten|0:schaetz,platz:q?q.platz|0:platz})});
 var erreicht=0,gesamt=0;for(i=0;i<eig.length;i+=2)if(seen.has(eig[i+1]*WX+eig[i]))erreicht++;
 for(i=0;i<k.wege.length;i+=2){var v=z.bau?B.wegAt(z,k.wege[i],k.wege[i+1]):0;if(!(v&&(v>>6)===B.KLASSE.dienstweg))gesamt++}   // entfernte Wege zählen als nicht erreicht
 var offen=k.bauten.filter(function(b){return !b.fertig}).length;
 return{stufe:s,besucher:bes,attraktionen:A,buden:Bu,ausgang:gesamt?erreicht/gesamt:0,gold:z.bau?z.bau.gold:null,geschaetzt:geschaetzt,bau:{wege:k.offen|0,bauten:offen}}}

// ── Auswertung: Stufenliste, Prüfung, nächste Stufe (klein, geht an den Hauptkern) ──
function auswerten(plan,zu,M,KAT){var nam={};(KAT||[]).forEach(function(g){nam[g.id]=g.name});var gebaut=zu?zu.stufe+1:0;
 var L=M.stufen.map(function(st,s){var p=plan&&plan.stufen&&plan.stufen[s];
  return{nr:st.nr,id:st.id,name:st.name,besucher:st.besucher|0,reserve:st.reserve|0,neu:(st.neu||[]).concat(st.mitte||[]).map(function(id){return nam[id]||id}),
   passt:!!(p&&p.vorschlag),grund:p?p.grund:'no_plan',korridore:p?p.korridore.length:0,gebaut:s<gebaut}});
 var r={stufen:L,top:plan?plan.top:-1,ok:!!(plan&&plan.ok),gebaut:gebaut,pruef:null,naechste:null,text:''};
 if(!zu){r.naechste=r.ok&&L[0].passt?0:null;return r}
 var n=MP().naechste(plan,zu.stufe,zu,M);r.pruef={gruen:n.gruen,liste:n.liste,geschaetzt:zu.geschaetzt,bau:zu.bau,besucher:zu.besucher};r.naechste=n.naechste;r.text=n.text;return r}
// Anschlussstelle für N12f/N12e3: die nächste Stufe als Vorschlag ({id,stufe,name,grund,neu}) oder null. Stufe 1 meldet der Komplettbau selbst (N12e1).
function vorschlag(e,T){if(!e||e.naechste==null||e.naechste<1)return null;var st=e.stufen[e.naechste];if(!st)return null;
 return{id:'mp-stufe-'+st.nr,stufe:st.nr,name:st.name,grund:t(T,'mpk.vorschlag',{n:st.nr,b:st.besucher}),neu:st.neu.slice()}}

// ── Ansicht für den Plantisch (HTML, englisch) ──
function t(T,k,w){var s=(T&&T.texte&&T.texte[k])||k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function ansicht(e,T){if(!e)return'<p class="leise">'+esc(t(T,'mpk.rechnet'))+'</p>';if(e.aus)return null;if(e.fehler)return'<p class="leise">'+esc(t(T,'mpk.fehler'))+'</p>';
 var h='';if(!e.ok)h+='<p class="schlecht">'+esc(t(T,'mpk.keinPlan'))+'</p>';
 e.stufen.forEach(function(s,i){var z=s.gebaut?t(T,'mpk.gebaut'):s.passt?(i===e.naechste?t(T,'mpk.dran'):t(T,'mpk.geplant')):t(T,'mpk.passtNicht');
  h+='<p class="karte"><b>'+esc(s.nr+'. '+s.name)+'</b> <span class="'+(s.passt||s.gebaut?'leise':'schlecht')+'">· '+esc(z)+'</span><br><span class="leise">'+
   esc(t(T,'mpk.stufe',{b:s.besucher,r:s.reserve}))+'<br>'+esc(s.neu.join(', '))+'</span></p>'});
 var p=e.pruef;if(p){h+='<p><b>'+esc(t(T,'mpk.pruefung',{n:e.gebaut}))+'</b></p>';
  if(p.bau&&(p.bau.wege||p.bau.bauten))h+='<p class="leise">'+esc(t(T,'mpk.imBau',{w:p.bau.wege,b:p.bau.bauten}))+'</p>';
  h+='<p class="karte">'+p.liste.map(function(x){var z=x.ok===true?'✓':x.ok===false?'✗':'?',ist=Array.isArray(x.ist)?x.ist.join(', '):x.ist;
   return'<span class="'+(x.ok===true?'leise':'schlecht')+'">'+z+' '+esc(x.en)+(x.soll!=null&&x.id!=='schleife'?' ('+esc(ist)+' / '+esc(x.soll)+')':'')+'</span>'}).join('<br>')+'</p>';
  if(p.geschaetzt)h+='<p class="leise">'+esc(t(T,'mpk.geschaetzt',{b:p.besucher}))+'</p>';
  h+='<p class="leise">'+esc(e.text||'')+'</p>'}
 else if(e.naechste===0)h+='<p class="leise">'+esc(t(T,'mpk.start'))+'</p>';
 return h}

// ── Weltkern-Anfrage {art:'masterpark',id,x,y,sperr,start,ohne,geist}: ändert nichts (geist = Stufe für die Geistervorschau, N12f2c2). Antwort {erg,abdruck,zwischen,ms} oder {aus}/{fehler} ──
var daten=null,ZW=new Map(),ZWW=new Map(),ZL=null;
function rechnen(z,d,D,haken){var M=JSON.parse(JSON.stringify(D.M)),ohne=d.ohne||[],k0=z.kb,KQ=KB();
 if(k0&&k0.stufe&&KQ){var rw=k0.rw||d.w||KQ.RW,rh=k0.rh||d.h||KQ.RH;d=Object.assign({},d,{x:um(k0.x0+(rw>>1)),y:k0.y0+(rh>>1)});
  if(SB11&&k0.stufe>=2&&KQ.GROSS)d.w=KQ.RW+2*KQ.GROSS,d.h=KQ.RH+2*KQ.GROSS}      // SB11: Stufen 3–4 im größeren Rahmen, gleiche Mitte      // SB2: Rahmen des gebauten Parks (von Hand versetzt), sonst liegt ein Anbau außerhalb seines Rahmens („frame“)
 var N3=N12D2B3(k0,d,D,M);if(N3){d=N3.d;D=N3.D;M=N3.M}      // N12d2b3: ab Grand Circuit Stufen ohne Obergrenze (masterstufen.js): Rahmen wächst mit dem Park, nur Anbau
 if(ohne.length)M.stufen.forEach(function(s){s.neu=(s.neu||[]).filter(function(id){return ohne.indexOf(id)<0})});
 var gel=gelaende(z,d),M0=MP(),ab=(M0.abdruck(gel,M,D.P)^(ohne.length*2654435761))>>>0,plan=ZW.get(ab),alt=!!plan;
 if(!plan){plan=N3?N3.plan:M0.rechnen(gel,{P:D.P,R:D.R,KAT:D.KAT,W:D.W,M:M,ohneWachsen:true});if(ZW.size>=MAX_Z)ZW.delete(ZW.keys().next().value);ZW.set(ab,plan)}
 var zu=zustand(z,d,M,D.P,haken),r={erg:auswerten(plan,zu,M,D.KAT),abdruck:ab,zwischen:alt};ZL=r.erg;anbauGrenze(z,gel,zu,r.erg,D,M,ab);var g2=null;function weit(){if(!g2){var w0=d.w||KQ.RW,h0=d.h||KQ.RH,F=(D.P&&D.P.werte&&D.P.werte.suchFlaecheMax)||65536,R=Math.min(SB20_RAND,Math.floor((Math.sqrt((w0-h0)*(w0-h0)+4*F)-w0-h0)/4));g2=gelaende(z,Object.assign({},d,{w:w0+2*R,h:h0+2*R}))}return g2}if(SB20&&k0&&k0.stufe&&KQ&&r.erg.naechste==null&&zu&&r.erg.pruef&&r.erg.pruef.gruen&&r.erg.stufen[zu.stufe+1]&&!r.erg.stufen[zu.stufe+1].passt)anbauGrenze(z,weit(),zu,r.erg,D,M,(ab^0x5b20)>>>0);if(SB20)spaeter(r.erg);if(N3)STU().nachher(r.erg,M);/* N12e3: letzte Prüfung für kbstufe.js */if(d.geist){var gl=gel,gw=wachsGebaut(z,gel,d.geist|0,D,M,ab);if(SB20&&gw&&!gw.G&&k0&&k0.stufe&&KQ){var gw2=wachsGebaut(z,weit(),d.geist|0,D,M,(ab^0x5b20)>>>0);if(gw2&&gw2.G){gl=g2;gw=gw2}}var pw=gw?plan:ZWW.get(ab);if(!pw){pw=N3?plan:M0.rechnen(gel,{P:D.P,R:D.R,KAT:D.KAT,W:D.W,M:M});if(ZWW.size>=2)ZWW.delete(ZWW.keys().next().value);ZWW.set(ab,pw)}r.geist=geist(z,gl,pw,d.geist|0,D,gw)}return r}
// N12d2b3: Stufen ohne Obergrenze (masterstufen.js, nur im Weltkern geladen, wenn der Park die letzte feste Stufe erreicht). Notausschalter ?n12d2b3=0.
function STU(){if(root.AT3STUFEN)return root.AT3STUFEN;if(typeof require==='function')return require('./masterstufen.js');try{importScripts('masterstufen.js'+(self.location.search||''))}catch(x){}return root.AT3STUFEN||null}
function N12D2B3(k,d,D,M){if(!k||!k.stufe||!M.ohneEnde||k.stufe<4)return null;var S=STU();return S?S.vorbereiten(k,d,D,M):null}
function MAXS(){var S=root.AT3STUFEN||(typeof require==='function'?STU():null);return S&&!S.aus()?S.DEF.maxStufe:4}
// SB11: Der volle Ring einer höheren Stufe passt im Rahmen oft nicht („too_small“), als Anbau an den gebauten Park (wachsGebaut, wie der Geist) aber schon.
// Bei grüner Prüfung und gemerktem Paket wird die nächste Stufe dann als Anbau genannt (grund 'anbau'). Nur im Weltkern, Ergebnis zwischengespeichert (ZG).
// Notausschalter ?sb11=0.
var SB11=!(root.location&&/[?&]sb11=0/.test(root.location.search||''));
// SB20 (Spielbarkeit 3, 05.12.2026): In Wüste und Steppe (Hang, See) passte der Anbau der nächsten Stufe im Rahmen des Parks nicht, die Stufe blieb „too_small“.
// Klappt der Anbau im gewohnten Rahmen nicht, wird er einmal in einem um SB20_RAND Felder je Seite größeren Rahmen versucht (höchstens so groß, wie parkgrundriss.js suchen erlaubt, suchFlaecheMax; gleiche Mitte; liegt der Anbau dann
// links oder über dem Ursprung, rückt komplettbau.js verschieben den Ursprung nach, wie bei SB11). Geist und Bau nehmen dann diesen Rahmen. Stufen hinter einer
// erreichbaren Anbaustufe heißen „later“ statt „too_small“ (sie wachsen erst an, wenn die Stufe davor steht), gebaute Stufen „built“. Notausschalter ?sb20=0.
var SB20=!(root.location&&/[?&]sb20=0/.test(root.location.search||'')),SB20_RAND=48;
function spaeter(e){if(!e.stufen)return;e.stufen.forEach(function(st,i){if(!st||st.passt||st.grund!=='too_small')return;if(st.gebaut)st.grund='built';else if(e.naechste!=null&&i>e.naechste)st.grund='later'})}
function anbauGrenze(z,gel,zu,e,D,M,ab){if(!SB11||!zu||!e.pruef||!e.pruef.gruen||e.naechste!=null)return;var n=zu.stufe+1,st=e.stufen[n];if(!st||st.passt)return;
 var gw=wachsGebaut(z,gel,n+1,D,M,ab);if(!gw||!gw.G)return;st.passt=true;st.grund='anbau';e.naechste=n;e.text=(M.en&&M.en.gruen)||e.text}
// N12f2c2: Geistervorschau einer späteren Stufe für den Plantisch (nur zeigen; gebaut wird sie mit N12e3). Bauwert wie beim Komplettbau (komplettbau.js wert),
// gerechnet mit Wachsen (masterwachsen.js, Stufe n übernimmt den gebauten Park, nur auf „Show me“, eigener Zwischenspeicher), schon gebaute Wege und Gebäude fallen weg, Preis 1 je neuem Feld wie bau.js. Antwort {plan,namen,felder,wege,kosten,stufe,name} oder {grund}
function geist(z,gel,plan,n,D,gw){var st=plan&&plan.stufen&&plan.stufen[n-1],WA=root.AT3WACHSEN||req('masterwachsen.js'),v=gw?gw.G:st&&((WA&&WA.paket(plan,n-1))||st.vorschlag);
 if(gw&&gw.grund)return{grund:gw.grund,stufe:n};if(!v)return{grund:(st&&st.grund)||'no_plan',stufe:n};
 var K=KB(),B=BAU(),w=K.wert(v,gel,n,D.W,B.KLASSE),L=[],i,nam={},f=0;(D.KAT||[]).forEach(function(g){nam[g.id]=g.name});
 var um0=0;for(i=0;i<w.wege.length;i+=3){var wv=z.bau?B.wegAt(z,um(w.x0+w.wege[i]),w.y0+w.wege[i+1]):0;if(!wv)L.push(w.wege[i],w.wege[i+1],w.wege[i+2]);
  else if(umKlasse(wv,w.wege[i+2])){L.push(w.wege[i],w.wege[i+1],w.wege[i+2]);um0++}}w.wege=L;      // N12e3: vorhandener Weg mit anderer Klasse (Verbindungsweg durch den Dienstweg) bleibt drin, wird nur umgestellt (kostenlos)
 var alt={};if(z.kb)z.kb.bauten.forEach(function(b){alt[um(z.kb.x0+b.x)+':'+(z.kb.y0+b.y)+':'+b.id]=1});
 versetztPaare(z.kb).forEach(function(q){alt[q.X+':'+q.Y+':'+q.id]=1});      // SB15: versetzte Bude gilt an ihrer Planlage als gebaut
 w.bauten=w.bauten.filter(function(b){return !alt[um(w.x0+b.x)+':'+(w.y0+b.y)+':'+b.id]});w.bauten.forEach(function(b){f+=b.w*b.h+(b.ein?1:0)+(b.aus?1:0)});
 if(SB15&&z.kb&&z.kb.stufe&&K.pruefen&&z.wg&&z.wg.ans){var pr=K.pruefen(z,w);if(pr&&!pr.ok&&pr.grund!=='no_world')return{grund:pr.grund+(pr.x!=null?' @ '+pr.x+','+pr.y:''),stufe:n,pruef:pr}}      // SB15: Geist erst nach derselben Prüfung wie „Confirm & build“ grün, sonst Grund zeigen
 if(gw)GEMERKT={n:n,sig:sig(w.bauten,w.x0,w.y0),G:gw.G,x0:gel.x0,y0:gel.y0};      // SB2: für merken() nach dem Bau
 return{plan:w,namen:w.bauten.map(function(b){return nam[b.id]||b.id}),felder:f,wege:L.length/3-um0,kosten:f+L.length/3-um0,umklassen:um0,stufe:n,name:st.name||'',gewachsen:gw?1:0}}

// ── SB2: Wachsen aus dem wirklich gebauten Park. Bisher rechnete der Geist den ganzen Masterplan neu und ließ Stufe n aus der neu gerechneten Stufe n−1
//    wachsen; lag der gebaute Park anders (Place manually, Find another location, anderes Gebäude, anderes Gelände nach dem Bau), stand die neue Stufe auf
//    gebauten Wegen und „Confirm & build“ lehnte ab („road“). Jetzt merkt sich der Park beim Bau sein Gesamtpaket (z.kb.v, Spielstand „pv“): Stufe 1 aus dem
//    Vorschlag des Komplettbaus, jede weitere aus ihrem Geist. Daraus wächst die nächste Stufe nur als Anbau (masterwachsen.js anbauen); passt keiner, sagt der
//    Geist das (no_annex_fit/no_connection) statt einen Plan über dem gebauten Park zu zeigen. Ältere Stände ohne „pv“ rechnen wie vorher.
var GEMERKT=null,DIRS=[[0,1],[1,0],[0,-1],[-1,0]];
function WAc(){if(root.AT3WACHSEN)return root.AT3WACHSEN;if(typeof require==='function')return require('./masterwachsen.js');importScripts('masterwachsen.js'+(self.location.search||''));return root.AT3WACHSEN}
function sig(L,x0,y0){return L.map(function(b){return b.id+'@'+um(x0+b.x)+','+(y0+b.y)}).sort().join(';')}
function zahl(v){return typeof v==='number'&&v===Math.floor(v)&&v>=-4096&&v<=4096}
function feld(a,n){return Array.isArray(a)&&a.length>=n&&a.length<=4&&a.every(zahl)}
function liste(a,n,max){return a==null||(Array.isArray(a)&&a.length<=max&&a.every(function(f){return feld(f,n)}))}
function eck(r){return r==null||(r&&typeof r==='object'&&zahl(r.x)&&zahl(r.y)&&zahl(r.w)&&zahl(r.h))}
// N12d2b3: Grenzen des gemerkten Pakets wachsen mit der Stufe (bis Stufe 4 wie vorher: 8000 Wege, 4000 Dienstwege, 8 Ringe, 64 Gebäude)
function pvOk(p){var G=p&&p.g;if(!p||typeof p!=='object'||!zahl(p.s)||p.s<1||p.s>MAXS()||typeof p.x0!=='number'||typeof p.y0!=='number'||!G||typeof G!=='object')return false;
 if(!feld(G.eingang,2)||!zahl(G.dreh)||!eck(G.ring)||!liste(G.wege,3,2000*Math.max(4,p.s))||!liste(G.dienst,2,1000*Math.max(4,p.s))||!liste(G.anschluss,2,2000)||!liste(G.anschluss2,2,2000)||!liste(G.eingaenge,2,64))return false;
 if(G.ringe!=null&&!(Array.isArray(G.ringe)&&G.ringe.length<=Math.max(8,p.s+4)&&G.ringe.every(eck)))return false;
 return Array.isArray(G.gebaeude)&&G.gebaeude.length<=16*Math.max(4,p.s)&&G.gebaeude.every(function(b){return b&&typeof b.id==='string'&&/^[a-z0-9-]{1,40}$/.test(b.id)&&typeof b.art==='string'&&b.art.length<=16&&
  zahl(b.x)&&zahl(b.y)&&zahl(b.w)&&zahl(b.h)&&zahl(b.dreh)&&(b.haus==null||(b.haus&&feld(b.haus.ein,2)&&feld(b.haus.aus,2)))})}
function kompakt(G){var c=function(a){return(a||[]).map(function(f){return f.slice()})};
 return{x:G.x,y:G.y,w:G.w,h:G.h,dreh:G.dreh&3,typ:G.typ,ring:G.ring?{x:G.ring.x,y:G.ring.y,w:G.ring.w,h:G.ring.h,b:G.ring.b}:null,ringe:(G.ringe||[]).map(function(r){return{x:r.x,y:r.y,w:r.w,h:r.h,b:r.b}}),
  eingang:G.eingang.slice(),dienst:c(G.dienst),wege:c(G.wege),anschluss:c(G.anschluss),anschluss2:c(G.anschluss2),eingaenge:c(G.eingaenge),
  gebaeude:G.gebaeude.map(function(b){return{id:b.id,art:b.art||'',x:b.x,y:b.y,w:b.w,h:b.h,dreh:b.dreh&3,haus:b.haus?{ein:b.haus.ein.slice(),aus:b.haus.aus.slice()}:null}})}}
// SB15: von Hand versetzte Buden und Betriebsgebäude (kbversetzen.js) stehen im gemerkten Paket noch an der Planlage. Bisher gab das Gelände die neue Lage als
// eigenen Park frei (das Wachsen plante darüber hinweg, „occupied“) und der Geist strich nur Gebäude mit gleicher Lage (dieselbe Bude kam an der alten Lage ein
// zweites Mal). Jetzt: die neue Lage bleibt im Gelände belegt, die Planlage im Paket bleibt belegt (Lücke, keine neue Bude), und der Geist führt die Bude als
// gebaut. Paare: Paket-Gebäude ohne gebautes Gegenstück an seiner Lage ↔ gebautes Gebäude gleicher Kennung ohne Gegenstück im Paket. Notausschalter ?sb15=0.
var SB15=!(root.location&&/[?&]sb15=0/.test(root.location.search||''));
function versetztPaare(k){var p=k&&k.v,P=[];if(!SB15||!k||!k.stufe||!p||!p.g||!Array.isArray(p.g.gebaeude))return P;
 var frei=k.bauten.slice(),offen=[];
 p.g.gebaeude.forEach(function(g){var X=um(p.x0+g.x),Y=p.y0+g.y;for(var i=0;i<frei.length;i++){var b=frei[i];if(b.id===g.id&&um(k.x0+b.x)===X&&k.y0+b.y===Y){frei.splice(i,1);return}}offen.push([g,X,Y])});
 offen.forEach(function(o){if(o[0].haus)return;for(var i=0;i<frei.length;i++){var b=frei[i];if(b.id!==o[0].id||b.ein||b.aus)continue;P.push({b:b,id:b.id,X:o[1],Y:o[2]});frei.splice(i,1);return}});
 return P}
function versetzt(p,gel){return versetzt0(p,gel)}
function versetzt0(p,gel){var WA=WAc(),G=WA.kopie(p.g),dx=um(p.x0-gel.x0),dy=p.y0-gel.y0;if(dx>WX/2)dx-=WX;
 G.ringe=(p.g.ringe||[]).map(function(r){return Object.assign({},r)});if(!G.ringe.length&&G.ring)G.ringe=[Object.assign({},G.ring)];
 if(!dx&&!dy)return WA.einfuegen(G,{});
 var f=function(q){q[0]+=dx;q[1]+=dy};G.wege.forEach(f);G.dienst.forEach(f);G.anschluss.forEach(f);G.anschluss2.forEach(f);G.eingaenge.forEach(f);f(G.eingang);
 G.gebaeude.forEach(function(b){b.x+=dx;b.y+=dy;if(b.haus){f(b.haus.ein);f(b.haus.aus)}});G.ringe.forEach(function(r){r.x+=dx;r.y+=dy});if(G.ring){G.ring.x+=dx;G.ring.y+=dy}
 return WA.einfuegen(G,{})}
// Stufe n (1-basiert) aus dem gemerkten Paket wachsen lassen: {G} oder {grund}; null = kein gemerktes Paket (alter Weg)
var ZG=new Map();
function wachsGebaut(z,gel,n,D,M,ab){var k=z.kb,p=k&&k.v;if(!p||!k.stufe||p.s!==k.stufe||n<=p.s||!pvOk(p))return null;
 var key=ab+':'+n+':'+p.s+':'+p.x0+':'+p.y0+':'+p.g.gebaeude.length+':'+p.g.wege.length+':'+(k.zaehler|0)+':'+k.x0+':'+k.y0;if(ZG.has(key))return ZG.get(key);
 var WA=WAc(),r;
 try{var G=versetzt(p,gel),C={P:D.P,R:D.R,KAT:D.KAT,W:D.W,M:M,PG:root.AT3PARK||req('parkgrundriss.js'),GR:root.AT3REGELN||req('gebaeuderegeln.js'),PS:root.AT3PFAD||req('pfadsinn.js'),spaet:SB20},pl={dir:DIRS[G.dreh&3]};
  for(var s=p.s;s<n&&G;s++){var a=WA.anbauen(G,s,pl,gel,C);if(!a.ok){r={grund:a.grund||'no_annex_fit'};G=null}else G=a.best.G2}
  if(G)r={G:G}}catch(x){r=null}
 if(ZG.size>=2)ZG.delete(ZG.keys().next().value);ZG.set(key,r);return r}
// Nach dem Bau einer Stufe (komplettbau.js bauen, Weltkern): Gesamtpaket merken. L = letzter First-Loop-Vorschlag des Komplettbaus ({v,…}) für Stufe 1.
function merken(z,w,L){var k=z.kb;if(!k||!k.stufe)return;try{
 if(w.stufe===1){var v=L&&L.v;if(v&&v.gebaeude&&sig(v.gebaeude,w.x0,w.y0)===sig(w.bauten,w.x0,w.y0)){var WA=WAc(),G=WA.kopie(v);G.ringe=v.ring?[Object.assign({},v.ring)]:[];k.v={s:1,x0:w.x0,y0:w.y0,g:kompakt(G)}}else k.v=null;return}
 var m=GEMERKT;if(m&&m.n===w.stufe&&m.sig===sig(w.bauten,w.x0,w.y0))k.v={s:w.stufe,x0:m.x0,y0:m.y0,g:kompakt(m.G)};else k.v=null}catch(x){k.v=null}}
// N12e3: vorhandener Weg wv soll nach dem Plan (Wegbyte p) eine andere Klasse bekommen (gleicher Belag bleibt, Queue Path nie)
function umKlasse(wv,p){return(wv&7)!==5&&(p&7)!==5&&((p>>6)&3)>0&&((wv>>6)&3)!==((p>>6)&3)}
function anfrage(z,d,haken){function antwort(m){m.art='masterpark';m.id=d.id;self.postMessage(m)}
 if(AUS){antwort({aus:true});return}
 if(typeof d.x!=='number'||typeof d.y!=='number'){antwort({fehler:'invalid'});return}
 if(!z||!z.wg||!z.wg.ans){antwort({fehler:'no_world'});return}
 var q=self.location.search;haken.bauLaden();
 ['gebaeuderegeln.js','pfadsinn.js','parkgrundriss.js','masterplan.js','masterausbau.js','komplettbau.js'].forEach(function(f,n){var g=['AT3REGELN','AT3PFAD','AT3PARK','AT3MASTER','AT3AUSBAU','AT3KOMPLETT'][n];if(!self[g])importScripts(f+q)});
 if(d.geist&&!self.AT3WACHSEN)importScripts('masterwachsen.js'+q);      // N12f2c2a: Geist einer späteren Stufe wächst aus dem gebauten Park
 function j(u){return fetch(u).then(function(r){return r.json()})}
 (daten?Promise.resolve(daten):Promise.all(['parkgrundriss','gebaeuderegeln','gebaeude','wegklassen','masterplan'].map(function(n){return j('daten/'+n+'.json')}))
   .then(function(x){daten={P:x[0],R:x[1],KAT:x[2].gebaeude,W:x[3],M:x[4]};return daten}))
  .then(function(D){var t0=performance.now(),r=rechnen(z,d,D,haken);r.ms=performance.now()-t0;antwort(r)})
  .catch(function(x){antwort({fehler:String(x&&x.message||x)})})}

var MPK={sb11:function(v){if(v!=null)SB11=!!v;return SB11},sb20:function(v){if(v!=null)SB20=!!v;return SB20},sb15:function(v){if(v!=null)SB15=!!v;return SB15},versetztPaare:versetztPaare,merken:merken,pvOk:pvOk,geist:geist,gelaende:gelaende,zustand:zustand,auswerten:auswerten,vorschlag:vorschlag,ansicht:ansicht,rechnen:rechnen,anfrage:anfrage,
 leeren:function(){ZW.clear();ZWW.clear();ZG.clear();ZL=null;GEMERKT=null},zuletzt:function(){return ZL},aus:function(v){if(v!=null)AUS=!!v;return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=MPK;else root.AT3MPARK=MPK;
})(typeof self!=='undefined'?self:this);
