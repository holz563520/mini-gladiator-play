// WAS DIE DATEI TUT: Wachsen statt neu ordnen (Schritt N12d2b2, AT3_NEUAUSRICHTUNG.md 3.4 „Ausbaustufen“). Bisher sucht jede Masterplan-Stufe ihr Baupaket
// im eigenen Bereich neu; dann müsste der Spieler beim Ausbau alles abreißen. Hier wächst jede Stufe aus der vorigen: Stufe n+1 übernimmt Ring, Gebäude,
// Häuschen, Schleifen, Wege und Dienstweg von Stufe n unverändert und verlängert den Rundweg um einen Anbau: ein Verbindungsweg (Nebenweg) führt von einer
// Ringseite durch den dort geöffneten Dienstweg nach außen (Lieferzugänge bleiben erreichbar), daran hängt ein Anbauring nur mit den neuen Gebäuden der Stufe
// (Standortsuche aus N12d, parkgrundriss.js, auf dem Gelände mit allem Bestehenden gesperrt). Der Ausbau der Stufe (Querspange, Great Amphitheatre in der
// Mitte, zweiter Eingang; masterausbau.js) kommt in den Anbau. Geprüft wird das Ganze mit „Path sense“ vom Haupteingang (die Laufrichtung je Ring aus der
// eigenen Prüfung, weil Path sense nur einen Ringmittelpunkt kennt) und den Gebäuderegeln. Was der Spieler selbst gestaltet hat (Feldcode GESCHUETZT, im
// Spiel aus AT3GEST, N12ga), fasst der Plan nie an: liegt es in einem Korridor, plant er darum herum und sagt es (Hinweis „corridor_built“). Passt kein Anbau,
// bleibt das neu geordnete Paket aus N12d2a als Rückfall, mit Hinweis.
// wachsen(plan, gelaende, C) hängt an jede Stufe „wachsen“ an (wird von masterplan.rechnen() nach dem Ausbau aufgerufen): {art:'start'|'anbau'|'neu', gesamt
// (Paket in Vorschlagsform: x,y,w,h,ring,ringe,eingang,dienst,wege,anschluss,gebaeude,eingaenge), neu (nur das in dieser Stufe Hinzugekommene), verbindung,
// anbau, ausbau, pfad, kosten, hinweise}. Die Felder aus N12d2a/N12d2b1 (vorschlag, ausbau, bereich, korridore, frei) bleiben unverändert.
// Reine Rechnung ohne Bildschirm, läuft auf jedem Kern; im Spiel im Weltkern mit der Anfrage „masterplan“ (einmal je Gelände). Kosten wachsen nur mit der
// Parkfläche (je Stufe höchstens werte.wachsenSuchen Standortsuchen). Wiederverwendet: suchen() aus parkgrundriss.js, eingang2(), ausbauen(), pfad(),
// mitAusbau() aus masterausbau.js, Regeln aus gebaeuderegeln.js. Notausschalter ?n12d2b2=0 (Weltkern rechnet ohne Wachsen, wie N12d2b1).
(function(root){
'use strict';
function libs(){var PG=root.AT3PARK,GR=root.AT3REGELN,PS=root.AT3PFAD,AU=root.AT3AUSBAU,MP=root.AT3MASTER;
 if(typeof require==='function'){PG=PG||require('./parkgrundriss.js');GR=GR||require('./gebaeuderegeln.js');PS=PS||require('./pfadsinn.js');AU=AU||require('./masterausbau.js');MP=MP||require('./masterplan.js')}
 return{PG:PG,GR:GR,PS:PS,AU:AU,MP:MP}}
function K(x,y){return x+','+y}
var DIRS=[[0,1],[1,0],[0,-1],[-1,0]];
// SB20 (05.12.2026): passt kein voller Ring als Anbau an den gebauten Park (C.spaet, nur masterpark.js wachsGebaut), nimmt anbauen einen Anbau mit verschobenen Buden (Hinweis 'postponed'). Notausschalter ?sb20=0.
var SB20=!(root.location&&/[?&]sb20=0/.test(root.location.search||''));

// ── Paket-Hilfen ──
function kopie(v){return{x:v.x,y:v.y,w:v.w,h:v.h,dreh:v.dreh,typ:v.typ,ring:v.ring?Object.assign({},v.ring):null,ringe:(v.ringe||(v.ring?[v.ring]:[])).map(function(r){return Object.assign({},r)}),
 eingang:v.eingang.slice(),dienst:(v.dienst||[]).map(function(p){return p.slice()}),wege:v.wege.map(function(f){return f.slice()}),anschluss:(v.anschluss||[]).map(function(f){return f.slice()}),anschluss2:(v.anschluss2||[]).map(function(f){return f.slice()}),
 gebaeude:v.gebaeude.map(function(g){return Object.assign({},g,{haus:g.haus?{ein:g.haus.ein.slice(),aus:g.haus.aus.slice()}:null})}),eingaenge:(v.eingaenge||[]).map(function(p){return p.slice()})}}
function rahmen(v){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;function um(x,y){if(x<x0)x0=x;if(y<y0)y0=y;if(x>x1)x1=x;if(y>y1)y1=y}
 v.wege.forEach(function(f){um(f[0],f[1])});v.gebaeude.forEach(function(g){um(g.x,g.y);um(g.x+g.w-1,g.y+g.h-1);if(g.haus){um(g.haus.ein[0],g.haus.ein[1]);um(g.haus.aus[0],g.haus.aus[1])}});
 (v.ringe||[]).forEach(function(r){um(r.x,r.y);um(r.x+r.w-1,r.y+r.h-1)});v.x=x0;v.y=y0;v.w=x1-x0+1;v.h=y1-y0+1;return v}
// Teil (Ausbau, Verbindung, Anbau) in das Gesamtpaket einfügen; ohne = geöffnete Dienstwegfelder
function einfuegen(G,t){var oh=new Set((t.ohne||[]).map(function(f){return K(f[0],f[1])}));
 if(oh.size){G.wege=G.wege.filter(function(f){return !oh.has(K(f[0],f[1]))});G.dienst=G.dienst.filter(function(p){return !oh.has(K(p[0],p[1]))})}
 var da=new Map();G.wege.forEach(function(f,i){da.set(K(f[0],f[1]),i)});
 (t.wege||[]).forEach(function(f){var k=K(f[0],f[1]);if(da.has(k))G.wege[da.get(k)]=f.slice();else{da.set(k,G.wege.length);G.wege.push(f.slice())}});
 (t.gebaeude||[]).forEach(function(g){G.gebaeude.push(Object.assign({},g))});(t.dienst||[]).forEach(function(p){G.dienst.push(p.slice())});
 (t.eingaenge||[]).forEach(function(p){G.eingaenge.push(p.slice())});(t.anschluss2||[]).forEach(function(f){G.anschluss2.push(f.slice())});if(t.ring)G.ringe.push(Object.assign({},t.ring));return rahmen(G)}
function preis(t,P){var PR=P.preise,n=0;(t.wege||[]).forEach(function(f){n+=f[2]===1?PR.hauptrundweg:f[2]===3?PR.warteschleife:f[2]===4?PR.dienstweg:PR.nebenweg});
 (t.gebaeude||[]).forEach(function(g){if(g.haus)n+=2*PR.haeuschen});return Math.round(n)}

// ── Gelände mit allem Bestehenden gesperrt (Belegtes des Gesamtpakets und sein Anschluss an die Straße); Straßen bleiben oder werden gesperrt ──
function gesperrt(gel,G,PG,strassenZu){var w=gel.w,h=gel.h,A=new Uint8Array(gel.g),au={wege:[],ohne:[],gebaeude:[],anschluss2:[]},M=libs().AU.belegung(G,au);
 if(strassenZu)for(var i=0;i<A.length;i++)if(A[i]===PG.WEG)A[i]=PG.AUSSEN;
 function zu(x,y){if(x>=0&&y>=0&&x<w&&y<h)A[y*w+x]=PG.BELEGT}
 M.forEach(function(c,k){var p=k.split(',');zu(+p[0],+p[1])});(G.anschluss||[]).forEach(function(f){zu(f[0],f[1])});
 return{w:w,h:h,g:A,erd:gel.erd,hoch:gel.hoch||null,parktor:null}}

// ── Verbindungswege: von einer Ringseite nach außen durch den Dienstweg (eingang2 aus masterausbau.js mit der Seite als „hinten“) ──
function verbinder(G,R,seite,gel,C){var AU=libs().AU,v={x:G.x,y:G.y,w:G.w,h:G.h,ring:R,wege:G.wege,gebaeude:G.gebaeude,dienst:G.dienst},au={wege:[],ohne:[],gebaeude:[],anschluss2:[]};
 var L=AU.eingang2(v,au,gel,C,[-seite[0],-seite[1]]),PG=C.PG,M=AU.belegung(G,au),an=new Set((G.anschluss||[]).map(function(f){return K(f[0],f[1])}));
 return L.filter(function(c){var a=c.aus;if(a[0]<0||a[1]<0||a[0]>=gel.w||a[1]>=gel.h)return false;var g=gel.g[a[1]*gel.w+a[0]];
  return g===PG.FREI&&!M.has(K(a[0],a[1]))&&!an.has(K(a[0],a[1]))})}
// Kandidaten über die Ringseiten verteilt: je Seite die mittlere, eine linke und eine rechte Lage
function auswahl(L,n){if(L.length<=n)return L;var o=[L[0]],i;for(i=1;i<L.length&&o.length<n;i+=Math.max(1,Math.floor(L.length/n)))if(o.indexOf(L[i])<0)o.push(L[i]);return o}

// ── Path sense über das Ganze vom Haupteingang; Laufrichtung kommt aus der Prüfung je Ring (Path sense kennt nur einen Ringmittelpunkt) ──
function pfadGanz(G,C){var r=libs().AU.pfad({x:G.x,y:G.y,w:G.w,h:G.h,wege:G.wege,gebaeude:G.gebaeude,dienst:G.dienst,eingang:G.eingang,anschluss:(G.anschluss||[]).concat(G.anschluss2||[])},
  {wege:[],ohne:[],gebaeude:[],dienst:[],eingaenge:G.eingaenge,anschluss2:[]},C);
 var F=r.fehler.filter(function(f){return f.grund!=='exit_against_flow'});return{ok:!F.length,fehler:F.map(function(f){return f.grund}),hinweise:r.hinweise.map(function(f){return f.grund})}}

// ── Gestaltetes des Spielers in den Korridoren: Felder mit Feldcode GESCHUETZT je Korridor einer späteren Stufe ──
function gestaltetIn(gel,rects,PG){var n=0,x0=1e9,y0=1e9,x1=-1,y1=-1,seen=new Set();
 rects.forEach(function(r){for(var y=Math.max(0,r.y);y<Math.min(gel.h,r.y+r.h);y++)for(var x=Math.max(0,r.x);x<Math.min(gel.w,r.x+r.w);x++){var i=y*gel.w+x;
  if(gel.g[i]===PG.GESCHUETZT&&!seen.has(i)){seen.add(i);n++;if(x<x0)x0=x;if(y<y0)y0=y;if(x>x1)x1=x;if(y>y1)y1=y}}});
 return n?{felder:n,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1}:null}

// ── Ein Anbau für Stufe s an das Gesamtpaket G ──
function anbauen(G,s,plan,gel,C){var L=libs(),PG=C.PG,M=C.M,MP=L.MP,AU=L.AU,mx=(M.werte&&M.werte.wachsenSuchen)||6,je=(M.werte&&M.werte.wachsenJeSeite)||2,gutMax=(M.werte&&M.werte.wachsenGut)||2,gut=0,erg={ok:false,suchen:0};
 var ids=(M.stufen[s].neu||[]).slice(),md=M.stufen[s].mitte||[],stk=MP.stueckeVon(ids,C),z=md.length?MP.zuschlagMitte(stk,md,MP.cStufe(C,s,0)):0,Cs=MP.cStufe(C,s,z);
 if(!stk.length){erg.grund='nothing';return erg}
 // Ringe von neu nach alt, Seiten: zuerst links und rechts der Eingangsseite, dann hinten (die Eingangsseite bleibt der Vorplatz)
 var d=plan.dir,seiten=[[d[1],d[0]],[-d[1],-d[0]],[-d[0],-d[1]]],K2=[];
 G.ringe.slice().reverse().forEach(function(R){seiten.forEach(function(sd){auswahl(verbinder(G,R,sd,gel,C),je).forEach(function(c){K2.push({R:R,seite:sd,c:c})})})});
 var best=null,spaet=[];
 for(var i=0;i<K2.length&&erg.suchen<mx&&gut<gutMax;i++){var k=K2[i],ver={wege:k.c.weg.concat([[k.c.aus[0],k.c.aus[1],2]]),ohne:k.c.ohne,dienst:k.c.dienst},G1=einfuegen(kopie(G),ver);
  var gs=gesperrt(gel,G1,PG,true);gs.g[k.c.aus[1]*gel.w+k.c.aus[0]]=PG.WEG;gs.bedarf=ids;
  var e=PG.suchen(gs,Cs);erg.suchen++;if(e.ok&&e.art==='postponed'&&SB20&&C.spaet)spaet.push({k:k,ver:ver,G1:G1,e:e});if(!e.ok||e.art!=='loop')continue;
  probieren(k,ver,G1,e)}
 // SB20: Kein voller Ring passt: einen Anbau mit verschobenen Buden nehmen („postponed“, die Buden kommen später einzeln über den Plantisch), statt der Stufe gar keinen
 if(!best)for(i=0;i<spaet.length&&gut<gutMax;i++)probieren(spaet[i].k,spaet[i].ver,spaet[i].G1,spaet[i].e,true);
 function probieren(k,ver,G1,e,sp){
  for(var j=0;j<e.vorschlaege.length;j++){var a=e.vorschlaege[j],an=a.anschluss||[];
   // Anbau: Wege samt Anschluss (wird Nebenweg im Park), Gebäude, Dienstzugänge, Ring
   var teil={wege:a.wege.map(function(f){return f.slice()}),gebaeude:a.gebaeude,dienst:a.dienst,ring:a.ring};
   var G2=einfuegen(kopie(G1),teil),pr=pfadGanz(G2,C);if(!pr.ok)continue;
   var punkte=a.punkte-(an.length+ver.wege.length)*((C.P.gewichte&&C.P.gewichte.anschluss)||1);
   // Ausbau der Stufe gleich mit prüfen: ein Anbau, in dem Querspange, Mitte oder zweiter Eingang fehlen, verliert Punkte
   var x=mitAusbauPruefen(a,G1,G2,s,plan,gel,C);punkte-=((M.werte&&M.werte.wachsenAusbauMalus)||400)*x.hin.length;
   if(sp)x.hin.push('postponed');gut++;if(!best||punkte>best.punkte)best={punkte:punkte,ver:ver,a:a,G1:G1,G2:x.G,pr:x.pr||pr,au:x.au,hin:x.hin,seite:k.seite,z:z};break}}
 if(!best){erg.grund=K2.length?'no_annex_fit':'no_connection';return erg}
 erg.ok=true;erg.best=best;return erg}

// Anbau mit Ausbau zusammen: Gesamtpaket, Path sense, Hinweise (expansion_no_fit, wenn der Ausbau das Ganze bricht; sonst die Hinweise des Ausbaus)
function mitAusbauPruefen(a,G1,G2,s,plan,gel,C){var AU=libs().AU,au=ausbauAnbau(a,G1,s,plan,gel,C),hin=[];
 if(au&&au.pfad&&au.pfad.ok){var t=AU.mitAusbau(a,au),zus={wege:[],ohne:au.ohne,gebaeude:au.gebaeude,dienst:au.dienst,eingaenge:au.eingaenge,anschluss2:au.anschluss2};
  var alt=new Set(a.wege.map(function(f){return K(f[0],f[1])+','+f[2]}));t.wege.forEach(function(f){if(!alt.has(K(f[0],f[1])+','+f[2]))zus.wege.push(f)});
  var G3=einfuegen(kopie(G2),zus),p3=pfadGanz(G3,C);
  if(p3.ok){au.hinweise.forEach(function(h){hin.push(h)});return{G:G3,pr:p3,au:au,hin:hin}}}
 if(au&&(au.teile.length||au.hinweise.length))hin.push('expansion_no_fit');return{G:G2,pr:null,au:null,hin:hin}}

// ── Ausbau (Querspange, Mitte, zweiter Eingang) im Anbau, gegen das Gelände mit allem Bestehenden gesperrt ──
function ausbauAnbau(a,G1,s,plan,gel,C){var L=libs(),AU=L.AU,mini={ok:true,top:s,dir:plan.dir,stufen:[]};for(var i=0;i<=s;i++)mini.stufen.push(i===s?{vorschlag:a}:{vorschlag:null});
 var gs=gesperrt(gel,G1,C.PG,false);AU.ausbauen(mini,gs,C);return mini.stufen[s].ausbau||null}

// ── Wachsen aller Stufen eines Masterplans ──
function wachsen(plan,gel,C){var L=libs();C.PG=C.PG||L.PG;C.GR=C.GR||L.GR;C.PS=C.PS||L.PS;var PG=C.PG,M=C.M,AU=L.AU,t0=Date.now(),su=0;
 if(!plan||!plan.ok||!plan.stufen[0]||!plan.stufen[0].vorschlag)return plan;
 var erste=-1;M.stufen.forEach(function(st,i){if(erste<0&&(st.grundriss==='acht'||st.grundriss==='grand'))erste=i});
 var G=null;
 for(var s=0;s<=plan.top;s++){var st=plan.stufen[s],o={art:null,gesamt:null,neu:null,verbindung:null,anbau:null,ausbau:null,pfad:null,kosten:0,hinweise:[],gestaltet:null,viertel:[]};
  // Gestaltetes in den Korridoren dieser Stufe (Bereich ohne den der vorigen)
  var kor=s>0?(plan.stufen[s-1].korridore||[]).filter(function(r){return r.stufe===s}):[];
  if(s===0){G=kopie(AU.mitAusbau(st.vorschlag,st.ausbau)||st.vorschlag);G.ringe=st.vorschlag.ring?[Object.assign({},st.vorschlag.ring)]:[];G.anschluss2=st.ausbau?st.ausbau.anschluss2.slice():[];rahmen(G);
   o.art='start';o.neu={wege:G.wege.slice(),gebaeude:G.gebaeude.slice()};o.kosten=st.vorschlag.kosten?st.vorschlag.kosten.gold:preis(G,C.P)}
  else{var r=anbauen(G,s,plan,gel,C);su+=r.suchen;
   if(r.ok){var b=r.best,G2=b.G2;o.ausbau=b.au;b.hin.forEach(function(h){o.hinweise.push(h)});
    o.art='anbau';o.verbindung=b.ver;o.anbau={x:b.a.x,y:b.a.y,w:b.a.w,h:b.a.h,ring:b.a.ring,eingang:b.a.eingang,seite:b.seite,punkte:b.a.punkte};
    var vorher=new Set(G.wege.map(function(f){return K(f[0],f[1])+','+f[2]})),nG=G.gebaeude.length;
    o.neu={wege:G2.wege.filter(function(f){return !vorher.has(K(f[0],f[1])+','+f[2])}),gebaeude:G2.gebaeude.slice(nG),ohne:b.ver.ohne.concat(o.ausbau?o.ausbau.ohne:[])};
    o.kosten=preis(o.neu,C.P)+Math.round(((b.a.kosten&&b.a.kosten.erde)|0)*C.P.preise.erde);G=G2}
   else{// Rückfall: das neu geordnete Paket aus N12d2a (der Spieler müsste umbauen), mit Hinweis
    o.hinweise.push(r.grund==='no_connection'?'regrow_no_connection':'regrow_reordered');
    if(st.vorschlag){G=kopie(AU.mitAusbau(st.vorschlag,st.ausbau)||st.vorschlag);G.ringe=st.vorschlag.ring?[Object.assign({},st.vorschlag.ring)]:[];G.anschluss2=st.ausbau?st.ausbau.anschluss2.slice():[];rahmen(G);o.art='neu';o.neu={wege:G.wege.slice(),gebaeude:G.gebaeude.slice()};o.kosten=preis(G,C.P)}
    else{o.art=null}}}
  if(G&&o.art){o.gesamt=kopie(G);o.gesamt.eingaenge=G.eingaenge.slice();o.pfad=o.art==='start'&&st.ausbau?st.ausbau.pfad:pfadGanz(G,C);
   if(erste>=0&&s>=erste)o.viertel=AU.viertel(G,{gebaeude:[]},M);
   // Gestaltetes des Spielers im Korridor dieser Stufe oder dicht am gewachsenen Park (Rand werte.gestaltetRand): der Plan ging darum herum
   var rd=(M.werte&&M.werte.gestaltetRand)||6,ge=gestaltetIn(gel,kor.concat([{x:G.x-rd,y:G.y-rd,w:G.w+2*rd,h:G.h+2*rd}]),PG);
   if(ge){o.gestaltet=ge;o.hinweise.unshift('corridor_built')}}
  st.wachsen=o}
 plan.wachsenMs=Date.now()-t0;plan.wachsenSuchen=su;return plan}

// Paket einer Stufe für Erfolgsprüfung, Editor und spätere Schritte (N12d2c, N12e): gewachsen, wenn vorhanden, sonst Paket mit Ausbau wie N12d2b1
function paket(plan,s){var st=plan&&plan.stufen&&plan.stufen[s];if(!st)return null;if(st.wachsen&&st.wachsen.gesamt)return st.wachsen.gesamt;
 var AU=libs().AU;return st.vorschlag?(AU&&st.ausbau?AU.mitAusbau(st.vorschlag,st.ausbau):st.vorschlag):null}

// Gestaltetes aus der Welt ins Gelände: freie Felder, die der Spieler geschützt hat (fn(X,Y) → wahr, im Weltkern AT3GEST.geschuetzt), werden GESCHUETZT.
// Wege bleiben Wege (mitbenutzen erlaubt), Belegtes bleibt belegt. Kosten nur mit der Parkfläche (höchstens werte.suchFlaecheMax Felder).
function gestaltung(gel,fn){var PG=libs().PG,o=gel.welt||{x:0,y:0},n=0;if(!gel||!gel.g||typeof fn!=='function')return 0;
 for(var y=0;y<gel.h;y++)for(var x=0;x<gel.w;x++){var i=y*gel.w+x;if(gel.g[i]===PG.FREI&&fn(o.x+x,o.y+y)){gel.g[i]=PG.GESCHUETZT;n++}}gel.gestaltet=n;return n}

var WA={sb20:function(v){if(v!=null)SB20=!!v;return SB20},anbauen:anbauen,      // SB2: Anbau an den gebauten Park (masterpark.js wachsGebaut)
 wachsen:wachsen,gestaltung:gestaltung,paket:paket,verbinder:verbinder,pfadGanz:pfadGanz,gestaltetIn:gestaltetIn,gesperrt:gesperrt,einfuegen:einfuegen,kopie:kopie};
if(typeof module!=='undefined'&&module.exports)module.exports=WA;else root.AT3WACHSEN=WA;
})(typeof self!=='undefined'?self:this);
