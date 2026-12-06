// WAS DIE DATEI TUT: Ausbau der Masterplan-Stufen zu echten Wegen (Schritt N12d2b1, AT3_NEUAUSRICHTUNG.md 3.4 „Ausbaustufen“). Was masterplan.js (N12d2a)
// nur freihält, wird hier gebaut: Querspange der Acht (Quarters, Hauptrundweg quer durch die Ringmitte), Great Amphitheatre in der Ringmitte (Grand Circuit)
// mit Warteschleife, Weg vom Tor und Häuschen, zwei Abkürzungen quer durch die Mitte (Nebenweg vom vorderen zum hinteren Ring) und ein zweiter Parkeingang
// auf der Rückseite (Nebenweg durch den Dienstweg nach außen, Anschluss an die nächste Straße). Jede Lage wird mit „Path sense“ (pfadsinn.js) über das ganze
// Paket und mit den Gebäuderegeln (gebaeuderegeln.js) geprüft; nur eine fehlerfreie Lage wird genommen, sonst bleibt die Fläche frei und der Plan sagt es.
// Dazu die Viertel für Kampf, Tiere und Vergnügen (daten/masterplan.json „viertel“) mit Namen und Fläche. ausbauen(plan, gelaende, C) hängt an jede Stufe
// „ausbau“ an (wird von masterplan.rechnen() aufgerufen); mitAusbau(v, au) gibt Paket und Ausbau zusammen (für die Erfolgsprüfung).
// Reine Rechnung ohne Bildschirm, läuft auf jedem Kern; im Spiel im Weltkern mit der Anfrage „masterplan“ (einmal je Gelände). Kosten wachsen nur mit der
// Parkfläche (eine Path-sense-Prüfung je Lage, höchstens 8 Lagen für die Mitte und 24 für den zweiten Eingang).
// Wiederverwendet: Pläne und Prüfung aus gebaeuderegeln.js, Prüfer aus pfadsinn.js, Feldcodes und Preise aus parkgrundriss.js. Notausschalter ?n12d2b=0.
(function(root){
'use strict';
function libs(){var PG=root.AT3PARK,GR=root.AT3REGELN,PS=root.AT3PFAD;
 if((!PG||!GR||!PS)&&typeof require==='function'){PG=PG||require('./parkgrundriss.js');GR=GR||require('./gebaeuderegeln.js');PS=PS||require('./pfadsinn.js')}
 return{PG:PG,GR:GR,PS:PS}}
function K(x,y){return x+','+y}
var HAUS=9,BAU=7;

// ── Belegung von Paket und Ausbau: Feld → Code (1–4 Wege, 7 Gebäude, 9 Häuschen) ──
function belegung(v,au){var M=new Map();v.wege.forEach(function(f){M.set(K(f[0],f[1]),f[2])});
 function geb(g){for(var y=g.y;y<g.y+g.h;y++)for(var x=g.x;x<g.x+g.w;x++)M.set(K(x,y),BAU);if(g.haus){M.set(K(g.haus.ein[0],g.haus.ein[1]),HAUS);M.set(K(g.haus.aus[0],g.haus.aus[1]),HAUS)}}
 v.gebaeude.forEach(geb);
 if(au){(au.ohne||[]).forEach(function(f){M.delete(K(f[0],f[1]))});(au.wege||[]).forEach(function(f){M.set(K(f[0],f[1]),f[2])});(au.gebaeude||[]).forEach(geb);
  (au.anschluss2||[]).forEach(function(f){M.set(K(f[0],f[1]),2)})}
 return M}
function regelVon(id,C){var g=null;(C.KAT||[]).forEach(function(k){if(k.id===id)g=k});return g?C.GR.regel(C.R,id,g.zugang):null}

// ── Path sense über Paket und Ausbau (Rahmen + 1 Feld Rand; Anschlüsse an die Straße wie in der Standortsuche nicht mitgeprüft) ──
function pfad(v,au,C){var PS=C.PS,W=C.W,x0=v.x-1,y0=v.y-1,x1=v.x+v.w,y1=v.y+v.h;
 (au&&au.wege||[]).forEach(function(f){x0=Math.min(x0,f[0]-1);y0=Math.min(y0,f[1]-1);x1=Math.max(x1,f[0]+1);y1=Math.max(y1,f[1]+1)});
 var w=x1-x0+1,h=y1-y0+1,k=new Array(w*h).fill(0),a=new Array(w*h).fill(0),KL={},an=new Set((v.anschluss||[]).concat(au&&au.anschluss2||[]).map(function(f){return K(f[0],f[1])}));
 Object.keys(W.klassen).forEach(function(n){KL[W.klassen[n].nr]=W.klassen[n].standard});
 var M=belegung(v,au);M.forEach(function(c,kk){if(c<1||c>4||an.has(kk))return;var p=kk.split(','),X=+p[0]-x0,Y=+p[1]-y0;if(X<0||Y<0||X>=w||Y>=h)return;k[Y*w+X]=c;a[Y*w+X]=KL[c]});
 function S(p){return p?[p[0]-x0,p[1]-y0]:null}
 var G=v.gebaeude.concat(au&&au.gebaeude||[]).map(function(g){var r=regelVon(g.id,C),p=C.GR.plan(r,g.x-x0,g.y-y0,g.dreh);return PS.ausBauplan(p,g.haus?{ein:S(g.haus.ein),aus:S(g.haus.aus)}:null)});
 return PS.pruefen({w:w,h:h,k:k,a:a,eingang:S(v.eingang),dienst:(v.dienst||[]).concat(au&&au.dienst||[]).map(S),eingaenge:(au&&au.eingaenge||[]).map(S),gebaeude:G},W)}

// ── Gebäuderegeln für ein Ausbau-Gebäude gegen Paket, Ausbau und Gelände ──
function regeln(g,v,au,gel,C){var GR=C.GR,PG=C.PG,M=belegung(v,au),r=regelVon(g.id,C),p=GR.plan(r,g.x,g.y,g.dreh),eigen=new Set(p.felder.map(function(f){return K(f[0],f[1])}));
 function welt(X,Y){if(X<0||Y<0||X>=gel.w||Y>=gel.h)return GR.AUSSEN;var c=gel.g[Y*gel.w+X];return c===PG.FREI?GR.FREI:c===PG.WEG?GR.WEG:c===PG.SCHLANGE?GR.SCHLANGE:c===PG.AUSSEN?GR.AUSSEN:GR.BELEGT}
 return GR.pruefen(p,function(X,Y){var kk=K(X,Y);if(eigen.has(kk))return welt(X,Y);var c=M.get(kk);if(c==null)return welt(X,Y);return c===3?GR.SCHLANGE:c>=1&&c<=4?GR.WEG:GR.BELEGT},g.haus)}

// ── Querspange der Acht: Hauptrundweg quer durch die Ringmitte, vom vorderen zum hinteren Ring ──
// SB11: Querspange und Abkürzungen der Mitte nur auf freiem Gelände oder vorhandenem Weg (vorher ungeprüft: Weg auf Fels/Steilhang, Bau scheiterte mit „nature“); Notausschalter ?sb11=0
var SB11=!(root.location&&/[?&]sb11=0/.test(root.location.search||''));
var SP3LF=!(root.location&&/[?&]sp3lf=0/.test(root.location.search||''));      // Spielbarkeit 3: Lieferzugänge in eingang2 (siehe dort)
function aufGel(L,gel,PG){if(!SB11||!gel||!gel.g)return true;for(var i=0;i<L.length;i++){var x=L[i][0],y=L[i][1];if(x<0||y<0||x>=gel.w||y>=gel.h)return false;var c=gel.g[y*gel.w+x];if(c!==PG.FREI&&c!==PG.WEG)return false}return true}
function spange(R,b,dir){var L=[],x,y;
 if(dir[1]){var sx=R.x+(R.w>>1)-(b>>1);for(y=R.y+b;y<R.y+R.h-b;y++)for(x=sx;x<sx+b;x++)L.push([x,y,1])}
 else{var sy=R.y+(R.h>>1)-(b>>1);for(x=R.x+b;x<R.x+R.w-b;x++)for(y=sy;y<sy+b;y++)L.push([x,y,1])}
 return L}

// ── Great Amphitheatre in der Ringmitte: Lagen nach Blickrichtung des Tors, jede mit Schleife, Weg vom Tor, Häuschen und zwei Abkürzungen ──
function richtung(p){var e=p.tor.einVor;return e[1]<p.y?[0,-1]:e[1]>=p.y+p.h?[0,1]:e[0]<p.x?[-1,0]:[1,0]}
function lagenMitte(id,R,b,dir,q,C){var r=regelVon(id,C);if(!r||r.art!=='attraktion')return[];var I={x:R.x+b,y:R.y+b,w:R.w-2*b,h:R.h-2*b},L=[],quer=!!dir[1];
 var ff=[dir,quer?[1,0]:[0,1],quer?[-1,0]:[0,-1],[-dir[0],-dir[1]]];
 ff.forEach(function(f){for(var d=0;d<4;d++){var p0=C.GR.plan(r,0,0,d),fd=richtung(p0);if(fd[0]!==f[0]||fd[1]!==f[1])continue;var W=p0.w,H=p0.h,x0,y0,ab=[];
   // ab = Querlagen der Abkürzungen (x bei Eingang Nord/Süd, sonst y); zielAb = die Abkürzung, an der die Häuschen stehen (sonst am Ring)
   var zumRing=(f[0]===dir[0]&&f[1]===dir[1])||(f[0]===-dir[0]&&f[1]===-dir[1]);
   function luecken(lo,a0,a1,hi){var g1=a0-lo,g2=hi-a1;if(g1>=2)ab.push(lo+(g1>>1));if(g2>=2)ab.push(hi-1-(g2>>1))}
   if(zumRing){if(f[1]){x0=I.x+((I.w-W)>>1);y0=f[1]>0?I.y+I.h-q-1-H:I.y+q+1;luecken(I.x,x0,x0+W,I.x+I.w)}
    else{y0=I.y+((I.h-H)>>1);x0=f[0]>0?I.x+I.w-q-1-W:I.x+q+1;luecken(I.y,y0,y0+H,I.y+I.h)}}
   else if(f[0]){var bw=W+q+2;x0=I.x+((I.w-bw)>>1)+(f[0]<0?q+2:0);y0=I.y+((I.h-H)>>1);var xs=f[0]>0?x0+W+q+1:x0-q-2;ab.push(xs);
    if(f[0]>0){if(x0-I.x>=2)ab.push(I.x+((x0-I.x)>>1))}else{var g2=I.x+I.w-(x0+W);if(g2>=2)ab.push(I.x+I.w-1-(g2>>1))}}
   else{var bh=H+q+2;y0=I.y+((I.h-bh)>>1)+(f[1]<0?q+2:0);x0=I.x+((I.w-W)>>1);var ys=f[1]>0?y0+H+q+1:y0-q-2;ab.push(ys);
    if(f[1]>0){if(y0-I.y>=2)ab.push(I.y+((y0-I.y)>>1))}else{var g3=I.y+I.h-(y0+H);if(g3>=2)ab.push(I.y+I.h-1-(g3>>1))}}
   if(x0<I.x||y0<I.y||x0+W>I.x+I.w||y0+H>I.y+I.h)continue;
   var p=C.GR.plan(r,x0,y0,d);
   [false].concat(zumRing?[true]:[]).forEach(function(um){var wege=[],e=p.tor.einVor,a=p.tor.ausVor,t,haus;
   for(t=0;t<q;t++)wege.push([e[0]+f[0]*t,e[1]+f[1]*t,3]);
   if(!um){for(t=0;t<q;t++)wege.push([a[0]+f[0]*t,a[1]+f[1]*t,2]);haus={ein:[e[0]+f[0]*q,e[1]+f[1]*q],aus:[a[0]+f[0]*q,a[1]+f[1]*q]}}
   else{// Umweg (Rundgang ums Amphitheatre): in der Ringmitte dreht sich die Laufrichtung gegenüber außen um. Der Weg vom Tor führt darum vom Ausgangstor weg,
    // einmal um das Gebäude herum und auf der Seite des Eingangs zum Ring, damit das Ausgangshäuschen in Laufrichtung hinter dem Eingangshäuschen liegt.
    var ex={x0:p.x-1,y0:p.y-1,x1:p.x+p.w,y1:p.y+p.h},eu=[Math.sign(a[0]-e[0]),Math.sign(a[1]-e[1])],R4=[eu,[-f[0],-f[1]],[-eu[0],-eu[1]],f],c=[a[0],a[1]],k=0,n2=0;
    function rand(x,y){return x>=ex.x0&&y>=ex.y0&&x<=ex.x1&&y<=ex.y1&&(x===ex.x0||y===ex.y0||x===ex.x1||y===ex.y1)}
    wege.push([c[0],c[1],2]);
    while(k<4&&n2++<4*(p.w+p.h)+16){var nx=c[0]+R4[k][0],ny=c[1]+R4[k][1];if(!rand(nx,ny)){k++;if(k===4)break;continue}c=[nx,ny];wege.push([nx,ny,2]);
     if(k===3&&!rand(c[0]+f[0],c[1]+f[1]))break}
    for(t=1;t<q;t++)wege.push([c[0]+f[0]*t,c[1]+f[1]*t,2]);haus={ein:[e[0]+f[0]*q,e[1]+f[1]*q],aus:[c[0]+f[0]*q,c[1]+f[1]*q]}}
   var belegt=new Set(),ab2=ab.slice();
   p.felder.forEach(function(c){belegt.add(K(c[0],c[1]))});wege.forEach(function(c){belegt.add(K(c[0],c[1]))});belegt.add(K(haus.ein[0],haus.ein[1]));belegt.add(K(haus.aus[0],haus.aus[1]));
   var ok=true;[haus.ein,haus.aus].concat(wege).forEach(function(c){if(c[0]<I.x||c[1]<I.y||c[0]>=I.x+I.w||c[1]>=I.y+I.h)ok=false});if(!ok)return;
   ab2=ab2.filter(function(s){var n;for(n=quer?I.y:I.x;n<(quer?I.y+I.h:I.x+I.w);n++){var X=quer?s:n,Y=quer?n:s;if(belegt.has(K(X,Y)))return false}return true});
   if(!zumRing&&ab2.indexOf(ab[0])<0)ok=false;
   ab2.forEach(function(s){var n;for(n=quer?I.y:I.x;n<(quer?I.y+I.h:I.x+I.w);n++)wege.push(quer?[s,n,2]:[n,s,2])});
   if(!ok||!ab2.length)return;
   L.push({f:f,zumRing:zumRing,umweg:um,abk:ab2.length,geb:{id:id,art:'attraktion',x:p.x,y:p.y,w:p.w,h:p.h,dreh:d,haus:haus,mitte:true},wege:wege})})}});
 return L}

// ── Zweiter Parkeingang auf der Rückseite: Nebenweg vom hinteren Ring nach außen, Dienstweg dort geöffnet, Anschluss an die nächste Straße ──
function eingang2(v,au,gel,C,dir){var PG=C.PG,R=v.ring,M=belegung(v,au),bk=[-dir[0],-dir[1]],quer=!!dir[1],b=(C.W.klassen.hauptrundweg.breite|0)||2,L=[];
 var lo=quer?R.x+b:R.y+b,hi=quer?R.x+R.w-b:R.y+R.h-b,mid=(lo+hi-1)>>1,cs=[];for(var c=lo;c<hi;c++)cs.push(c);cs.sort(function(a,b2){return Math.abs(a-mid)-Math.abs(b2-mid)||a-b2});
 function rand(c){return quer?[c,bk[1]<0?R.y:R.y+R.h-1]:[bk[0]<0?R.x:R.x+R.w-1,c]}
 function imRahmen(x,y){return x>=v.x&&y>=v.y&&x<v.x+v.w&&y<v.y+v.h}
 function gelFrei(x,y){if(x<0||y<0||x>=gel.w||y>=gel.h)return false;var g=gel.g[y*gel.w+x];return g===PG.FREI||g===PG.WEG}
 var pp=quer?[1,0]:[0,1];
 // Lieferzugänge des Pakets: nach dem Öffnen des Dienstwegs muss jeder noch über den Dienstweg von außen erreichbar sein
 var LF=[];v.gebaeude.forEach(function(g){var r=regelVon(g.id,C),p=r&&C.GR.plan(r,g.x,g.y,g.dreh);if(p&&p.liefer&&p.liefer.art==='seite')LF.push(p.liefer.vor)});
 var erreicht=null;
 function beliefert(ohne,neu){var oh=new Set(ohne.map(function(f){return K(f[0],f[1])})),S=new Set(),Q=[];
  (v.dienst||[]).concat(neu).forEach(function(d){var k=K(d[0],d[1]);if(M.get(k)===4&&!oh.has(k)&&!S.has(k)){S.add(k);Q.push(d)}});
  for(var i=0;i<Q.length;i++)for(var s2=0;s2<4;s2++){var nx=Q[i][0]+[1,-1,0,0][s2],ny=Q[i][1]+[0,0,1,-1][s2],nk=K(nx,ny);if(!S.has(nk)&&!oh.has(nk)&&M.get(nk)===4){S.add(nk);Q.push([nx,ny])}}
  erreicht=S;return(SP3LF?LF0:LF).every(function(l){return S.has(K(l[0],l[1]))})}
 // Spielbarkeit 3 (06.12.2026): nur Lieferzugänge, die schon vorher über den Dienstweg erreichbar sind, müssen es bleiben. Liegt einer am Rundweg (Komplettbau erlaubt das),
 // war beliefert() für jeden Durchbruch falsch: kein zweiter Eingang, kein Anbau nach Grand Circuit („no_annex_fit“ in 3 von 3 Welten). Notausschalter ?sp3lf=0.
 var LF0=LF;if(SP3LF){var LFa=LF;LF=[];beliefert([],[])||0;LF=LFa;LF0=LF.filter(function(l){return erreicht.has(K(l[0],l[1]))})}
 for(var ci=0;ci<cs.length&&L.length<(C.M.ausbau&&C.M.ausbau.eingang2Lagen||24);ci++){var e0=rand(cs[ci]),weg=[],ohne=[],ok=true,t=1;
  while(true){var x=e0[0]+bk[0]*t,y=e0[1]+bk[1]*t;if(!imRahmen(x,y))break;var cc=M.get(K(x,y));
   if(cc==null){if(!gelFrei(x,y))ok=false}else if(cc===4){ohne.push([x,y]);for(var s=-1;s<=1;s+=2){var X=x+pp[0]*s,Y=y+pp[1]*s;if(M.get(K(X,Y))===4)ohne.push([X,Y])}}else ok=false;
   for(var s3=-1;s3<=1&&ok;s3+=2){var c3=M.get(K(x+pp[0]*s3,y+pp[1]*s3));if(c3>=1&&c3<=3||c3===HAUS)ok=false}
   if(!ok)break;weg.push([x,y,2]);t++}
  if(!ok||!weg.length)continue;
  var sohne=new Set(ohne.map(function(f){return K(f[0],f[1])})),dienst=[];
  ohne.forEach(function(f){for(var s2=0;s2<4;s2++){var nx=f[0]+[1,-1,0,0][s2],ny=f[1]+[0,0,1,-1][s2],nk=K(nx,ny);if(!sohne.has(nk)&&M.get(nk)===4&&!dienst.some(function(d){return d[0]===nx&&d[1]===ny}))dienst.push([nx,ny])}});
  if(!beliefert(ohne,dienst))continue;
  L.push({weg:weg,ohne:ohne,dienst:dienst,tor:weg[weg.length-1],aus:[weg[weg.length-1][0]+bk[0],weg[weg.length-1][1]+bk[1]]})}
 return L}
// Anschluss vom Feld vor dem zweiten Eingang an die nächste Straße (Breitensuche über freies Gelände außerhalb des Parkrahmens, nie durch Paket oder Ausbau)
function anschluss(st,v,au,gel,C){var PG=C.PG,M=belegung(v,au),w=gel.w,h=gel.h,max=(C.M.ausbau&&C.M.ausbau.anschlussMax)||6000;
 if(st[0]<0||st[1]<0||st[0]>=w||st[1]>=h)return null;var si=st[1]*w+st[0];if(gel.g[si]!==PG.FREI&&gel.g[si]!==PG.WEG)return null;
 var tor=gel.parktor?gel.parktor[1]*w+gel.parktor[0]:-2,V=new Map([[si,-1]]),Q=[si],ziel=-1;
 for(var i=0;i<Q.length&&i<max;i++){var c=Q[i];if(gel.g[c]===PG.WEG||c===tor){ziel=c;break}var x=c%w,y=(c/w)|0;
  for(var s=0;s<4;s++){var nx=x+[1,-1,0,0][s],ny=y+[0,0,1,-1][s];if(nx<0||ny<0||nx>=w||ny>=h)continue;var ni=ny*w+nx;if(V.has(ni)||M.has(K(nx,ny))||(nx>=v.x&&ny>=v.y&&nx<v.x+v.w&&ny<v.y+v.h))continue;
   if(gel.g[ni]!==PG.FREI&&gel.g[ni]!==PG.WEG)continue;V.set(ni,c);Q.push(ni)}}
 if(ziel<0)return null;var F=[],z=ziel;while(z>=0){if(gel.g[z]===PG.FREI)F.push([z%w,(z/w)|0]);z=V.get(z)}return F.reverse()}

// ── Viertel: Attraktionen nach daten „viertel“ (Kampf, Tiere, Vergnügen), Fläche = umschließendes Rechteck samt Häuschen ──
function viertel(v,au,M){var V=M.viertel||{},L=[];Object.keys(V).forEach(function(q){var G=v.gebaeude.concat(au.gebaeude||[]).filter(function(g){return g.art==='attraktion'&&(V[q].ids||[]).indexOf(g.id)>=0});
  if(!G.length)return;var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;function um(x,y){if(x<x0)x0=x;if(y<y0)y0=y;if(x>x1)x1=x;if(y>y1)y1=y}
  G.forEach(function(g){um(g.x,g.y);um(g.x+g.w-1,g.y+g.h-1);if(g.haus){um(g.haus.ein[0],g.haus.ein[1]);um(g.haus.aus[0],g.haus.aus[1])}});
  L.push({id:q,name:V[q].name,gebaeude:G.map(function(g){return g.id}),x:x0,y:y0,w:x1-x0+1,h:y1-y0+1})});return L}

function kosten(au,P){var PR=P.preise,n=0;(au.wege||[]).forEach(function(f){n+=f[2]===1?PR.hauptrundweg:f[2]===3?PR.warteschleife:PR.nebenweg});
 n+=(au.anschluss2||[]).length*PR.nebenweg;(au.gebaeude||[]).forEach(function(g){if(g.haus)n+=2*PR.haeuschen});return Math.round(n)}

// ── Ausbau aller Stufen eines Masterplans ──
function ausbauen(plan,gel,C){var L=libs();C.PG=C.PG||L.PG;C.GR=C.GR||L.GR;C.PS=C.PS||L.PS;var M=C.M,MP=root.AT3MASTER||(typeof require==='function'?require('./masterplan.js'):null);
 if(!plan||!plan.ok)return plan;var b=(C.W.klassen.hauptrundweg.breite|0)||2,dir=plan.dir,erste=-1,t0=Date.now(),pr=0;
 M.stufen.forEach(function(s,i){if(erste<0&&(s.grundriss==='acht'||s.grundriss==='grand'))erste=i});
 plan.stufen.forEach(function(st,s){var v=st.vorschlag;if(!v||!v.ring||s>plan.top)return;var gr=M.stufen[s].grundriss,
  au={wege:[],ohne:[],gebaeude:[],dienst:[],eingaenge:[],anschluss2:[],teile:[],hinweise:[],viertel:[],kosten:0,pfad:null};
  if(gr==='acht'){var sp=spange(v.ring,b,dir),t={wege:sp};var r1=aufGel(sp,gel,C.PG)?pfad(v,t,C):{ok:false};pr++;
   if(r1.ok){au.wege=au.wege.concat(sp);au.teile.push('spange')}else au.hinweise.push('spange_no_fit')}
  if(gr==='grand'){var ids=MP?MP.mitte(M,s):[],q=M.stufen[s].schlange||C.P.werte.schlange;
   ids.forEach(function(id){var Ls=lagenMitte(id,v.ring,b,dir,q,C),gut=null;
    for(var i=0;i<Ls.length&&!gut;i++){var t2={wege:au.wege.concat(Ls[i].wege),gebaeude:au.gebaeude.concat([Ls[i].geb])};pr++;
     if(aufGel(Ls[i].wege,gel,C.PG)&&pfad(v,t2,C).ok&&regeln(Ls[i].geb,v,t2,gel,C).ok)gut=Ls[i]}
    if(gut){au.wege=au.wege.concat(gut.wege);au.gebaeude.push(gut.geb);au.teile.push('mitte','abkuerzung');au.abkuerzungen=gut.abk;au.blick=gut.zumRing?'ring':'abkuerzung'}
    else au.hinweise.push('mitte_no_fit')});
   if(!(M.ausbau&&M.ausbau.eingang2===false)){var E2=eingang2(v,au,gel,C,dir),gut2=null;
    for(var j=0;j<E2.length&&!gut2;j++){var t3={wege:au.wege.concat(E2[j].weg),ohne:E2[j].ohne,gebaeude:au.gebaeude,dienst:E2[j].dienst,eingaenge:[E2[j].tor]};pr++;if(pfad(v,t3,C).ok)gut2=E2[j]}
    if(gut2){au.wege=au.wege.concat(gut2.weg);au.ohne=gut2.ohne;au.dienst=gut2.dienst;au.eingaenge=[gut2.tor];au.teile.push('eingang2');au.eingang2=gut2.tor;
     var an=anschluss(gut2.aus,v,au,gel,C);if(an){au.anschluss2=an}else au.hinweise.push('second_gate_no_road')}
    else au.hinweise.push('second_gate_no_fit')}}
  if(erste>=0&&s>=erste)au.viertel=viertel(v,au,M);
  var r=pfad(v,au,C);pr++;au.pfad={ok:r.ok,fehler:r.fehler.map(function(f){return f.grund}),hinweise:r.hinweise.map(function(f){return f.grund})};
  au.kosten=kosten(au,C.P);st.ausbau=au});
 plan.ausbauMs=Date.now()-t0;plan.ausbauPruefungen=pr;return plan}

// Paket und Ausbau zusammen (gleiche Form wie ein Vorschlag aus der Standortsuche; für zustandAusPaket und den Editor)
function mitAusbau(v,au){if(!v||!au)return v;var oh=new Set((au.ohne||[]).map(function(f){return K(f[0],f[1])}));
 var o=Object.assign({},v);o.wege=v.wege.filter(function(f){return !oh.has(K(f[0],f[1]))}).concat(au.wege,(au.anschluss2||[]).map(function(f){return[f[0],f[1],2]}));
 o.gebaeude=v.gebaeude.concat(au.gebaeude||[]);o.dienst=(v.dienst||[]).concat(au.dienst||[]);o.eingaenge=au.eingaenge||[];return o}

var AU={sb11:function(v){if(v!=null)SB11=!!v;return SB11},sp3lf:function(v){if(v!=null)SP3LF=!!v;return SP3LF},ausbauen:ausbauen,mitAusbau:mitAusbau,pfad:pfad,spange:spange,lagenMitte:lagenMitte,eingang2:eingang2,viertel:viertel,belegung:belegung};
if(typeof module!=='undefined'&&module.exports)module.exports=AU;else root.AT3AUSBAU=AU;
})(typeof self!=='undefined'?self:this);
