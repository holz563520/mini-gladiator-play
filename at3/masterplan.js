// WAS DIE DATEI TUT: Masterplan des Arena-Parks in Ausbaustufen (Schritt N12d2a, AT3_NEUAUSRICHTUNG.md 3.4 „Ausbaustufen“). Aus Gelände und Parkgrenze
// entsteht einmal ein Plan für alle Stufen (daten/masterplan.json: First Loop, Second Thoughts, Quarters, Grand Circuit): zuerst sucht die Standortsuche
// aus N12d (parkgrundriss.js) den Platz für die höchste Stufe, die auf das Gelände passt (bei Grand Circuit mit Ring groß genug für das Great Amphitheatre
// in der Mitte); ihr Rahmen ist der ganze Park. Darin bekommt jede kleinere Stufe einen eigenen Bereich an derselben Eingangsseite, ineinander geschachtelt,
// und ihr Baupaket wird mit der Standortsuche nur in diesem Bereich gesucht. Was spätere Stufen brauchen, ist von Anfang an als Korridor festgelegt
// (Bereich der nächsten Stufe ohne den eigenen, dazu Ringmitte für das Great Amphitheatre und Querspange der Acht). vorgabe() gibt der Standortsuche für
// eine Stufe das Gelände mit allem außerhalb ihres Bereichs gesperrt (ersetzt nichts aus N12d). Erfolgsprüfung je Stufe als Liste (vollständiger
// Besucherkreislauf je Attraktion, Essen, Trinken und Latrinen nach Besucherzahl, keine Schleife über ihrer Obergrenze, Ausgang von überall, Geldreserve);
// naechste() schlägt die nächste Stufe erst vor, wenn die Liste grün ist. Reine Rechnung ohne Bildschirm, läuft auf jedem Kern; im Spiel im Weltkern
// (Anfrage „masterplan“, einmal je Gelände, Ergebnis nach Geländeabdruck zwischengespeichert, nie je Bild). Kosten wachsen nur mit der Parkfläche.
// Bis zu 3000 Besucher (Thomas, 29.11.2026): Schleifen je Stufe länger (daten: schlange), Probegelände „weit“ 160 × 128 für die großen Stufen.
// Wiederverwendet: suchen(), bauen(), Feldcodes und Probegelände aus parkgrundriss.js, Regeln aus gebaeuderegeln.js. Notausschalter ?n12d2=0 (Weltkern
// antwortet „aus“). Wachsen statt neu ordnen: masterwachsen.js (N12d2b2, Stufe.wachsen; paket(plan,s) gibt das Paket einer Stufe). Acht, Great Amphitheatre in der Mitte und zweiter Eingang als echte Wege: masterausbau.js (N12d2b1, Stufe.ausbau). Noch nicht: Anschluss an Plantisch und Spiel (N12d2c).
(function(root){
'use strict';
var DIRS=[[0,1],[1,0],[0,-1],[-1,0]];   // Eingangsseite nach außen je Drehung des Pakets (wie parkgrundriss.js drehen())

function libs(){var PG=root.AT3PARK,GR=root.AT3REGELN,AU=root.AT3AUSBAU,WA=root.AT3WACHSEN;
 if((!PG||!GR||!AU||!WA)&&typeof require==='function'){PG=PG||require('./parkgrundriss.js');GR=GR||require('./gebaeuderegeln.js');try{AU=AU||require('./masterausbau.js')}catch(e){}try{WA=WA||require('./masterwachsen.js')}catch(e){}}
 return{PG:PG,GR:GR,AU:AU,WA:WA}}

// ── Bedarf einer Stufe: alle Gebäude bis einschließlich dieser Stufe (ohne die für die Mitte) ──
function bedarf(M,s){var L=[];for(var i=0;i<=s&&i<M.stufen.length;i++)L=L.concat(M.stufen[i].neu||[]);return L}
function mitte(M,s){var L=[];for(var i=0;i<=s&&i<M.stufen.length;i++)L=L.concat(M.stufen[i].mitte||[]);return L}
function stueckeVon(ids,C){var kat={},L=[];(C.KAT||[]).forEach(function(g){kat[g.id]=g});
 ids.forEach(function(id,n){var g=kat[id],r=g?C.GR.regel(C.R,id,g.zugang):null;if(r&&r.art!=='teil')L.push({id:id,n:n,r:r,art:r.art})});return L}

// Rechnungsdaten einer Stufe: eigene Schleifenlänge (M.stufen[s].schlange, länger mit mehr Besuchern) und auf Wunsch Ringzuschlag
function cStufe(C,s,z){var q=C.M.stufen[s]&&C.M.stufen[s].schlange;if(!q&&!z)return C;var P2=JSON.parse(JSON.stringify(C.P));if(q)P2.werte.schlange=q;if(z)P2.werte.zuschlag=[z,z+6];
 return{P:P2,R:C.R,KAT:C.KAT,W:C.W,GR:C.GR,PS:C.PS,PG:C.PG,M:C.M}}
// Probegelände: die aus parkgrundriss.js, dazu „weit“ (160 × 128, flach, Straße am Südrand) für die großen Stufen
// N12d2b2: „gestaltet“ = „weit“ mit vom Spieler gestalteten (geschützten) Flächen neben dem ersten Ring, wo der Park sonst hinwachsen würde
function muster(name,seed){var PG=libs().PG;if(name!=='weit'&&name!=='gestaltet')return PG.muster(name,seed);var w=160,h=128,g=new Uint8Array(w*h),erd=new Uint8Array(w*h),x,y;
 for(x=0;x<w;x++)g[(h-1)*w+x]=PG.WEG;
 if(name==='gestaltet'){for(y=96;y<122;y++)for(x=60;x<72;x++)g[y*w+x]=PG.GESCHUETZT;for(y=60;y<70;y++)for(x=40;x<56;x++)g[y*w+x]=PG.GESCHUETZT}
 return{name:name,w:w,h:h,g:g,erd:erd,parktor:null}}

// ── Rechtecke ──
function innen(a,b){return a.x>=b.x&&a.y>=b.y&&a.x+a.w<=b.x+b.w&&a.y+a.h<=b.y+b.h}
function minus(R,S){var L=[],x0=Math.max(R.x,S.x),x1=Math.min(R.x+R.w,S.x+S.w),y0=Math.max(R.y,S.y),y1=Math.min(R.y+R.h,S.y+S.h);
 if(x0>=x1||y0>=y1)return[{x:R.x,y:R.y,w:R.w,h:R.h}];
 if(y0>R.y)L.push({x:R.x,y:R.y,w:R.w,h:y0-R.y});if(y1<R.y+R.h)L.push({x:R.x,y:y1,w:R.w,h:R.y+R.h-y1});
 if(x0>R.x)L.push({x:R.x,y:y0,w:x0-R.x,h:y1-y0});if(x1<R.x+R.w)L.push({x:x1,y:y0,w:R.x+R.w-x1,h:y1-y0});return L}
// Bereich mit Länge entlang der Eingangsseite (al) und Tiefe (de), an der Eingangsseite des Rahmens F, um den Eingang E zentriert, im Elternbereich
function bereich(F,P,dir,E,al,de){var R;
 if(dir[1]){al=Math.min(al,P.w);de=Math.min(de,P.h);var x=Math.max(P.x,Math.min(P.x+P.w-al,E[0]-(al>>1)));
  R={x:x,y:dir[1]>0?P.y+P.h-de:P.y,w:al,h:de}}
 else{al=Math.min(al,P.h);de=Math.min(de,P.w);var y=Math.max(P.y,Math.min(P.y+P.h-al,E[1]-(al>>1)));
  R={x:dir[0]>0?P.x+P.w-de:P.x,y:y,w:de,h:al}}
 return R}
// Reihe direkt vor der Eingangsseite eines Bereichs (Vorplatz, darüber erreicht jede Stufe den gemeinsamen Anschluss)
function vorplatz(B,dir){return dir[1]?{x:B.x,y:dir[1]>0?B.y+B.h:B.y-1,w:B.w,h:1}:{x:dir[0]>0?B.x+B.w:B.x-1,y:B.y,w:1,h:B.h}}

// ── Gelände für die Standortsuche einer Stufe: außerhalb des Bereichs gesperrt, Straßen bleiben, Anschluss und Vorplatz als Weg ──
function sperren(gel,B,zugang,vp,PG){var w=gel.w,h=gel.h,A=gel.g,G=new Uint8Array(w*h),x,y,i;
 for(y=0;y<h;y++)for(x=0;x<w;x++){i=y*w+x;var c=A[i];G[i]=(x>=B.x&&y>=B.y&&x<B.x+B.w&&y<B.y+B.h)||c===PG.WEG?c:PG.AUSSEN}
 function weg(x,y){if(x<0||y<0||x>=w||y>=h)return;i=y*w+x;if(A[i]===PG.FREI||A[i]===PG.WEG)G[i]=PG.WEG}
 (zugang||[]).forEach(function(f){weg(f[0],f[1])});
 if(vp)for(y=vp.y;y<vp.y+vp.h;y++)for(x=vp.x;x<vp.x+vp.w;x++)weg(x,y);
 return G}
function vorgabe(plan,s,gel,C){C=C||{};var PG=C.PG||libs().PG,st=plan&&plan.stufen&&plan.stufen[s];if(!st||!st.bereich)return null;
 return{w:gel.w,h:gel.h,g:sperren(gel,st.bereich,plan.anschluss,vorplatz(st.bereich,plan.dir),PG),erd:gel.erd,hoch:gel.hoch||null,parktor:gel.parktor||null}}

// ── Ring groß genug für die Mitte: Zuschlag aus Innenfläche und Fläche der Mitte samt Schleife und Häuschen ──
function zuschlagMitte(st,ids,C){if(!ids.length)return 0;var PG=C.PG,pk=PG.bauen(st,C,'ring',0,null),b=pk.ring?pk.ring.b:2,iA=pk.RW-2*b,iD=pk.RH-2*b,q=C.P.werte.schlange|0,rd=C.M.werte.mitteRand|0,z=0;
 stueckeVon(ids,C).forEach(function(m){var a1=m.r.w+2*rd,d1=m.r.h+q+1+2*rd,a2=m.r.h+2*rd,d2=m.r.w+q+1+2*rd;
  z=Math.max(z,Math.min(Math.max(a1-iA,d1-iD,0),Math.max(a2-iA,d2-iD,0)))});return z}

// ── Masterplan rechnen ──
function rechnen(gel,C){C=C||{};var L=libs();C.PG=C.PG||L.PG;C.GR=C.GR||L.GR;var PG=C.PG,M=C.M,t0=Date.now(),erg={ok:false,top:-1,stufen:[],grund:null,ms:0,suchen:0};
 var N=M.stufen.length,auf=function(G,ids){return{w:gel.w,h:gel.h,g:G,erd:gel.erd,hoch:gel.hoch||null,parktor:gel.parktor||null,bedarf:ids}};
 // 1. höchste Stufe, die als voller Ring passt
 var top=-1,v=null,ersteErg=null;
 for(var s=N-1;s>=0&&top<0;s--){var ids=bedarf(M,s),md=mitte(M,s),st=stueckeVon(ids,C),Cq=cStufe(C,s,0),z=zuschlagMitte(st,md,Cq),Cs=cStufe(C,s,z);
  var e=PG.suchen(auf(gel.g,ids),Cs);erg.suchen++;if(s===0)ersteErg=e;
  if(e.ok&&e.art==='loop'){top=s;v=e.vorschlaege[0];v.mitteZuschlag=z}}
 if(top<0){erg.grund='no_plan';erg.erste=ersteErg?{grund:ersteErg.grund,art:ersteErg.art,groesste:ersteErg.groesste||null,braucht:ersteErg.braucht||null,alternativen:ersteErg.alternativen||[]}:null;
  erg.ms=Date.now()-t0;return erg}
 var dir=DIRS[v.dreh&3],F={x:v.x,y:v.y,w:v.w,h:v.h},E=v.eingang;
 erg.ok=true;erg.top=top;erg.grund=top<N-1?'kleiner':'ok';erg.rahmen=F;erg.dir=dir;erg.dreh=v.dreh;erg.eingang=E;erg.anschluss=v.anschluss;
 var B=new Array(N),V=new Array(N),G=new Array(N);B[top]=F;V[top]=v;G[top]=v.mitteZuschlag?'mitte_frei':'loop';
 // 2. kleinere Stufen von oben nach unten: eigener Bereich an der Eingangsseite, darin suchen
 for(s=top-1;s>=0;s--){var Ci=cStufe(C,s,0),stk=stueckeVon(bedarf(M,s),C),pk=PG.bauen(stk,Ci,'ring',0,null),sp=M.werte.spiel|0,par=B[s+1],v2=null,g2=null;
  var Bs=bereich(F,par,dir,E,pk.rahmen.w+2*sp,pk.rahmen.h+sp);
  for(var tr=0;tr<2&&!v2;tr++){var e2=PG.suchen(auf(sperren(gel,Bs,v.anschluss,vorplatz(Bs,dir),PG),bedarf(M,s)),Ci);erg.suchen++;
   if(e2.ok&&e2.art!=='no_room_for_loop'){var best=null,bd=1e9;e2.vorschlaege.forEach(function(u){var d=Math.abs(u.eingang[0]-E[0])+Math.abs(u.eingang[1]-E[1]);if(d<bd){bd=d;best=u}});v2=best;g2=e2.art;v2.verschoben=e2.verschoben||[]}
   else{g2=e2.grund||e2.art;if(tr===0&&!(Bs.w===par.w&&Bs.h===par.h&&Bs.x===par.x&&Bs.y===par.y))Bs={x:par.x,y:par.y,w:par.w,h:par.h};else break}}
  B[s]=Bs;V[s]=v2;G[s]=v2?g2:(g2||'no_space')}
 // 3. Korridore und Ausgabe je Stufe
 var b=(C.W&&C.W.klassen&&C.W.klassen.hauptrundweg&&C.W.klassen.hauptrundweg.breite)|0||2;
 for(s=0;s<N;s++){var o={nr:M.stufen[s].nr,id:M.stufen[s].id,name:M.stufen[s].name,grundriss:M.stufen[s].grundriss,bereich:s<=top?B[s]:null,vorschlag:s<=top?V[s]:null,
   grund:s<=top?G[s]:'too_small',korridore:[],frei:[]};
  if(s<=top){for(var t=s+1;t<=top;t++)minus(B[t],B[t-1]).forEach(function(r){if(r.w>0&&r.h>0)o.korridore.push({stufe:t,art:'corridor',x:r.x,y:r.y,w:r.w,h:r.h})});
   var vs=V[s];
   if(vs&&vs.ring&&M.stufen[s].grundriss==='acht'){var d=DIRS[vs.dreh&3],R=vs.ring;
    o.frei.push(d[1]?{art:'spange',x:R.x+(R.w>>1)-(b>>1),y:R.y+b,w:b,h:Math.max(0,R.h-2*b)}:{art:'spange',x:R.x+b,y:R.y+(R.h>>1)-(b>>1),w:Math.max(0,R.w-2*b),h:b})}
   if(vs&&vs.ring&&mitte(M,s).length&&s===top)o.frei.push({art:'mitte',x:vs.ring.x+b,y:vs.ring.y+b,w:Math.max(0,vs.ring.w-2*b),h:Math.max(0,vs.ring.h-2*b),ids:mitte(M,s)})}
  erg.stufen.push(o)}
 // N12d2b1: Querspange, Great Amphitheatre mit Abkürzungen und zweiter Eingang als echte Wege (masterausbau.js; ohne die Datei oder mit C.ohneAusbau wie N12d2a)
 if(L.AU&&!C.ohneAusbau)L.AU.ausbauen(erg,gel,C);
 // N12d2b2: jede Stufe wächst aus der vorigen (masterwachsen.js, Ergebnis je Stufe in „wachsen“; vorschlag und ausbau bleiben wie oben; ohne Ausbau oder mit C.ohneWachsen nicht)
 if(L.WA&&L.AU&&!C.ohneAusbau&&!C.ohneWachsen)L.WA.wachsen(erg,gel,C);
 erg.ms=Date.now()-t0;return erg}

// ── Erfolgsprüfung ──
// zu = {besucher, attraktionen:[{id,kreislauf,warten,platz}], buden:{essen,trinken,latrine}, ausgang:Anteil 0..1, gold:Zahl oder null (unbekannt = offen)}
function pruefen(zu,stufe,M){var W=M.werte,pb=W.proBude||{},L=[],bes=Math.max(0,zu.besucher|0),A=zu.attraktionen||[],Bu=zu.buden||{};
 function p(id,ok,ist,soll){L.push({id:id,ok:ok,ist:ist,soll:soll,en:M.en&&M.en[id]||id})}
 var k=A.filter(function(a){return a.kreislauf}).length;p('kreislauf',A.length>0&&k===A.length,k,A.length);
 ['essen','trinken','latrine'].forEach(function(g){var soll=Math.max(1,Math.ceil(bes/Math.max(1,pb[g]||1))),ist=Bu[g]|0;p(g,ist>=soll,ist,soll)});
 var schl=A.filter(function(a){return(a.warten|0)>(a.platz|0)}),mx=0;A.forEach(function(a){if((a.warten|0)-(a.platz|0)>mx)mx=(a.warten|0)-(a.platz|0)});
 p('schleife',!schl.length,schl.length?schl.map(function(a){return a.id}):0,0);
 var au=typeof zu.ausgang==='number'?zu.ausgang:0;p('ausgang',au>=(W.ausgangAnteil||1)-1e-9,Math.round(au*100)/100,W.ausgangAnteil||1);
 var gd=zu.gold;p('reserve',gd==null?null:gd>=(stufe.reserve|0),gd==null?null:gd,stufe.reserve|0);
 var gruen=L.every(function(x){return x.ok===true});return{gruen:gruen,liste:L}}
// Zustand eines geplanten Pakets: Besucherzahl der Stufe, Kreislauf aus Häuschen und Wegen, Buden je Versorgungsgruppe, Wartende geschätzt, Ausgang per Breitensuche
function zustandAusPaket(v,stufe,C,gold){var M=C.M,P=C.P,W=M.werte,PG=C.PG||libs().PG,bes=stufe.besucher|0;
 if(!v)return{besucher:bes,attraktionen:[],buden:{},ausgang:0,gold:gold==null?null:gold};
 var gruppe={};Object.keys(P.versorgung||{}).forEach(function(g){P.versorgung[g].forEach(function(id){gruppe[id]=g})});
 var Bu={essen:0,trinken:0,latrine:0},A=v.gebaeude.filter(function(g){return g.art==='attraktion'});
 v.gebaeude.forEach(function(g){var gr=gruppe[g.id];if(g.art==='bude'&&gr)Bu[gr]=(Bu[gr]|0)+1});
 // Besucherwege (Ring, Nebenweg, Schleife, Häuschen) von Eingang aus erreichbar?
 var K=new Map(),key=function(x,y){return x+','+y};
 v.wege.forEach(function(f){if(f[2]!==PG.DW)K.set(key(f[0],f[1]),f[2])});(v.anschluss||[]).forEach(function(f){K.set(key(f[0],f[1]),PG.NW)});
 A.forEach(function(g){if(g.haus){K.set(key(g.haus.ein[0],g.haus.ein[1]),9);K.set(key(g.haus.aus[0],g.haus.aus[1]),9)}});
 var seen=new Set(),Q=[v.eingang],k0=key(v.eingang[0],v.eingang[1]);if(K.has(k0)){seen.add(k0)}else Q=[];
 for(var i=0;i<Q.length;i++){var c=Q[i];for(var d=0;d<4;d++){var nx=c[0]+DIRS[d][0],ny=c[1]+DIRS[d][1],nk=key(nx,ny);if(!seen.has(nk)&&K.has(nk)){seen.add(nk);Q.push([nx,ny])}}}
 var platz=((stufe.schlange|0)||(P.werte.schlange|0))*(W.personenJeFeld|0),warten=A.length?Math.round(bes*(W.anteilWartend||0)/A.length):0;
 return{besucher:bes,buden:Bu,ausgang:K.size?seen.size/K.size:0,gold:gold==null?null:gold,
  attraktionen:A.map(function(g){var ok=!!g.haus&&seen.has(key(g.haus.ein[0],g.haus.ein[1]))&&seen.has(key(g.haus.aus[0],g.haus.aus[1]));return{id:g.id,kreislauf:ok,warten:warten,platz:g.schlange&&g.schlange.felder?g.schlange.felder*(W.personenJeFeld|0):platz}})}}   // N12e2b: echte Felder der Schleife
// Nächste Stufe nur bei grüner Liste der laufenden Stufe
function naechste(plan,s,zu,M){var st=M.stufen[s],r=pruefen(zu,st,M),n=s+1,da=plan&&plan.ok&&n<=plan.top&&plan.stufen[n]&&plan.stufen[n].vorschlag;
 return{gruen:r.gruen,liste:r.liste,naechste:r.gruen&&da?n:null,text:M.en[r.gruen?(n<M.stufen.length?(da?'gruen':'kleiner'):'letzte'):'rot']}}

// ── Geländeabdruck (Zwischenspeicher im Weltkern: einmal je Gelände, neu bei Geländeänderung) ──
function abdruck(gel,M,P){var h=2166136261>>>0;function f(x){h^=x&255;h=Math.imul(h,16777619)>>>0}
 f(gel.w);f(gel.w>>8);f(gel.h);f(gel.h>>8);var g=gel.g,e=gel.erd,i;for(i=0;i<g.length;i++)f(g[i]);if(e)for(i=0;i<e.length;i++)f(e[i]+7);
 if(gel.parktor){f(gel.parktor[0]);f(gel.parktor[1])}f(M&&M.version||0);f(P&&P.version||0);return h>>>0}

// ── Datenprüfer (Master-Editor, Tests) ──
function datenPruefen(M,KAT,P){var F=[];function f(id,t){F.push({id:id,text:t})}
 if(!M||M.format!=='at3-masterplan'){f('format','Format „at3-masterplan“ fehlt');return{fehler:F}}
 if(!Array.isArray(M.stufen)||!M.stufen.length){f('stufen','Stufen fehlen');return{fehler:F}}
 var kat={},ids={};(KAT||[]).forEach(function(g){kat[g.id]=g});var vb=-1,vr=-1;
 M.stufen.forEach(function(s,i){var n='stufe '+(i+1);if(s.nr!==i+1)f(n,'Nummer '+(i+1)+' erwartet');if(!s.id||ids[s.id])f(n,'eindeutige id fehlt');ids[s.id]=1;
  if(!s.name)f(n,'englischer Name fehlt');if(['ring','acht','grand'].indexOf(s.grundriss)<0)f(n,'Grundriss ring, acht oder grand');
  if(s.schlange!=null&&!(s.schlange>=1))f(n,'Schleifenlänge ≥ 1');if(!(s.besucher>vb))f(n,'Besucher müssen je Stufe steigen');vb=s.besucher;if(!(s.reserve>=vr))f(n,'Reserve darf nicht sinken');vr=s.reserve;
  if(!Array.isArray(s.neu)||(!s.neu.length&&!(s.mitte||[]).length))f(n,'keine neuen Gebäude');
  (s.neu||[]).concat(s.mitte||[]).forEach(function(id){if(!kat[id]||kat[id].bereich!=='arena')f(n+'.'+id,'unbekanntes Gebäude des Arena-Geländes');else if(kat[id].zugang==='teil')f(n+'.'+id,'Bauteil, kein Gebäude')});
  (s.mitte||[]).forEach(function(id){if(kat[id]&&kat[id].zugang!=='attraktion')f(n+'.'+id,'Mitte nur für Attraktionen')})});
 if(!(M.stufen[0].neu||[]).some(function(id){return kat[id]&&kat[id].zugang==='attraktion'}))f('stufe 1','braucht eine Attraktion');
 if(M.stufen[0].neu.indexOf('drafting-shed')<0)f('stufe 1','Bauhütte gehört in die erste Stufe (3.4)');
 var W=M.werte||{};['spiel','personenJeFeld'].forEach(function(k){if(!(W[k]>0))f(k,'Zahl > 0 fehlt')});if(!(W.mitteRand>=0))f('mitteRand','Zahl ≥ 0 fehlt');
 if(!(W.anteilWartend>=0&&W.anteilWartend<=1))f('anteilWartend','Anteil 0 bis 1');if(!(W.ausgangAnteil>0&&W.ausgangAnteil<=1))f('ausgangAnteil','Anteil über 0 bis 1');
 ['essen','trinken','latrine'].forEach(function(g){if(!(W.proBude&&W.proBude[g]>0))f('proBude.'+g,'Zahl > 0 fehlt');
  if(P&&P.versorgung&&!(P.versorgung[g]||[]).length)f('versorgung.'+g,'in parkgrundriss.json fehlt die Gruppe')});
 (M.pruefpunkte||[]).concat(['gruen','rot','letzte','no_plan','kleiner','corridor','mitte','spange','anbau','verbindung','regrow_reordered','regrow_no_connection','expansion_no_fit','corridor_built']).forEach(function(k){if(!M.en||!M.en[k])f('en.'+k,'englischer Text fehlt')});
 return{fehler:F}}

var MP={rechnen:rechnen,muster:muster,vorgabe:vorgabe,pruefen:pruefen,zustandAusPaket:zustandAusPaket,naechste:naechste,abdruck:abdruck,datenPruefen:datenPruefen,
 bedarf:bedarf,mitte:mitte,minus:minus,innen:innen,bereich:bereich,DIRS:DIRS,
 stueckeVon:stueckeVon,cStufe:cStufe,zuschlagMitte:zuschlagMitte,   // N12d2b2 (masterwachsen.js)
 paket:function(plan,s){var WA=libs().WA;if(WA)return WA.paket(plan,s);var st=plan&&plan.stufen&&plan.stufen[s];return st?st.vorschlag:null}};
if(typeof module!=='undefined'&&module.exports)module.exports=MP;else root.AT3MASTER=MP;
})(typeof self!=='undefined'?self:this);
