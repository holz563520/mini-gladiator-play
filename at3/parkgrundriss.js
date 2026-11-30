// WAS DIE DATEI TUT: Parkgrundriss und Standortsuche des Arena-Geländes (Schritt N12d, AT3_NEUAUSRICHTUNG.md 3.3 „Parkgrundriss und Standortsuche“, 3.4 „Wege“).
// Aus einem Bedarf (Gebäude-IDs) entsteht ein vollständiges Baupaket: Hauptrundweg als Ring, Buden außen am Ring mit der Theke zum Weg, Attraktionen im Block
// dahinter (Warteschleife vom Eingangshäuschen am Ring bis vor das Tor, normaler Weg vom Tor zum Ausgangshäuschen), Dienstweg dahinter mit Stichen zu jedem
// Lieferzugang, Betriebsgebäude an der Außenseite des Dienstwegs, Parkeingang mit Platz in der Mitte der Eingangsseite, Anschluss an die nächste Straße.
// suchen(auftrag) vergleicht mehrere Ringgrößen, vier Ausrichtungen und viele Lagen auf dem echten Gelände: Platz frei (bestehende Gebäude, Wege unter Gebäuden,
// Warteschlangen und geschützte Flächen des Spielers bleiben unangetastet; vorhandene Wege werden mitbenutzt), Gebäuderegeln (gebaeuderegeln.js, N12ca) und
// „Path sense“ (pfadsinn.js, N12c2a) ohne Fehler, dann Punkte nach Kosten, Erdarbeit, Anschluss, freiem Korridor für den späteren Ringausbau, verteilter
// Versorgung und Hinweisen (Gewichte in daten/parkgrundriss.json). Bei Platzmangel der Reihe nach: kleinere Ringe, Buden verschieben, kurzer Stichweg ohne Ring
// mit Hinweis, sonst begründete Meldung mit größter freier Fläche und Alternativen. Keine Endlossuche: Zellenbudget und feste Zahl genauer Prüfungen.
// Reine Rechnung ohne Bildschirm, läuft auf jedem Kern; im Spiel im Weltkern (Anfrage „parkgrundriss“). Kosten wachsen nur mit der Parkfläche (höchstens
// werte.suchFlaecheMax Felder), nie mit der Weltgröße (Regel 14). Notausschalter ?n12d=0 (Weltkern antwortet „aus“, nichts wird geplant).
// Wiederverwendet: Baupläne, Drehung, Tor/Theke/Tür, Lieferzugang und Prüfung aus gebaeuderegeln.js, Wegklassen und Prüfer aus pfadsinn.js, Wegarten aus bau.js
// (G6a/AR1b) über wegklassen.json, Erdarbeit je Stufe wie N11b3c.
(function(root){
'use strict';
var FREI=0,WEG=1,SCHLANGE=2,BELEGT=3,AUSSEN=4,GESCHUETZT=5;
var HR=1,NW=2,WS=3,DW=4,HAUS=6,BAU=7;
var DX=[0,-1,0,1],DY=[-1,0,1,0];
var DREH={n:0,w:1,s:2,e:3},ZUM_RING={n:[0,1],w:[1,0],s:[0,-1],e:[-1,0]};
var DE={ok:'Platz gefunden',loop:'voller Ring',postponed:'Buden verschoben',no_room_for_loop:'kein Platz für einen Ring, Stichweg',no_space:'kein Platz',
 no_road:'keine Straße am Park',too_big:'Park zu groß für eine Suche',nothing:'nichts zu bauen',unknown:'unbekanntes Gebäude'};

function libs(){var GR=root.AT3REGELN,PS=root.AT3PFAD;
 if((!GR||!PS)&&typeof require==='function'){GR=GR||require('./gebaeuderegeln.js');PS=PS||require('./pfadsinn.js')}
 return{GR:GR,PS:PS}}
function key(x,y){return x+','+y}

// ── Bedarf in Stücke mit Regel zerlegen ──
function stuecke(bedarf,C){var GR=C.GR,kat={},L=[],unbekannt=[];(C.KAT||[]).forEach(function(g){kat[g.id]=g});
 (bedarf||[]).forEach(function(id,n){var g=kat[id],r=g&&g.bereich==='arena'?GR.regel(C.R,id,g.zugang):null;
  if(!r||r.art==='teil'){unbekannt.push(id);return}L.push({id:id,n:n,r:r,art:r.art})});
 return{L:L,unbekannt:unbekannt}}
// ── N12e2b: Warteschleife nach Einlass und Fassungsvermögen (AT3_NEUAUSRICHTUNG.md 3.3/3.4, Zahlen daten/parkgrundriss.json „schleife“, Vorschläge Regel 11) ──
// Wartende = min(Plätze, Zielwartezeit ÷ Einlass je Person); Felder = Wartende ÷ Personen je Feld (wie besucher.js: einer je halbes Feld), mindestens die
// Stufenlänge (werte.schlange), höchstens was als kompakte Schlangenlinie neben das Tor passt. 256 Felder (MAX_SCHLANGE) ist keine Zielgröße.
// Notausschalter ?n12e2b=0: gerade Schleife mit werte.schlange Feldern wie N12d.
var N12E2B=!(root.location&&/[?&]n12e2b=0/.test(root.location.search||''));
function schleifeZiel(r,P){var S=P.schleife||{},A=(S.anlagen&&S.anlagen[r.id])||S.standard||{},pl=Math.max(1,A.plaetze|0||1),ein=A.einlassSek>0?A.einlassSek:1,
 zw=S.zielWarteSek>0?S.zielWarteSek:60,pj=Math.max(1,S.personenJeFeld|0||1),warten=Math.min(pl,Math.ceil(zw/ein)),min=Math.max(1,P.werte.schlange|0);
 return{warten:warten,felder:Math.max(min,Math.ceil(warten/pj)),pj:pj,max:Math.max(1,S.maxReihen|0||4)}}
function gruppe(id,P){var V=P.versorgung||{};for(var g in V)if(V[g].indexOf(id)>=0)return g;return null}

// ── Ein Paket im eigenen Rahmen bauen. typ 'ring' oder 'stich'; zuschlag = Felder größer als nötig; latSeite = erzwungene Seite der Latrine ──
function bauen(st,C,typ,zuschlag,latSeite){
 var GR=C.GR,P=C.P,V=P.werte,W=C.W,q=Math.max(1,V.schlange|0),b=typ==='ring'?Math.max(1,(W.klassen.hauptrundweg.breite|0)):1,LA=(W.werte&&W.werte.latrineAbstand)||4;
 var A=st.filter(function(s){return s.art==='attraktion'}),B=st.filter(function(s){return s.art==='bude'}),T=st.filter(function(s){return s.art==='tuer'});
 var seiten=typ==='ring'?{n:[],w:[],s:[],e:[]}:{w:[],e:[]},aussen=typ==='ring'?{n:[],e:[],w:[]}:{w:[],e:[]};
 var oA=typ==='ring'?P.seiten.attraktion:['e','w'],oB=typ==='ring'?P.seiten.bude:['w','e'],oT=typ==='ring'?P.seiten.tuer:['e','w'];
 function breite(s){return s.r.w}
 function laenge(L){var n=0;L.forEach(function(s,i){n+=breite(s);if(i)n+=luecke(L[i-1],s)});return n}
 function luecke(a,c){var g=Math.max(a.art==='attraktion'?a.r.reserve|0:V.abstand|0,c.art==='attraktion'?c.r.reserve|0:V.abstand|0);
  var ga=gruppe(a.id,P),gc=gruppe(c.id,P);if((ga==='latrine'&&gc==='essen')||(ga==='essen'&&gc==='latrine'))g=Math.max(g,LA);return g}
 function kuerzeste(o,ziel){var best=o[0],bl=1e9;o.forEach(function(s){var l=laenge(ziel[s]);if(l<bl-1e-9){bl=l;best=s}});return best}
 // Attraktionen reihum, Buden nach Versorgung reihum (Essen, Trinken, Sonstiges), Latrine auf eine Seite ohne Garküche
 A.forEach(function(s,i){seiten[oA[i%oA.length]].push(s)});
 var Bs=B.slice().sort(function(a,c){var R={essen:0,trinken:1};var ra=gruppe(a.id,P),rc=gruppe(c.id,P);ra=ra in R?R[ra]:ra==='latrine'?3:2;rc=rc in R?R[rc]:rc==='latrine'?3:2;return ra-rc||a.n-c.n});
 var bi=0;Bs.forEach(function(s){var g=gruppe(s.id,P);
  if(g==='latrine'){var frei=oB.filter(function(x){return !seiten[x].some(function(y){return gruppe(y.id,P)==='essen'})});
   var z=latSeite&&seiten[latSeite]?latSeite:frei.length?kuerzeste(frei,seiten):kuerzeste(oB,seiten);seiten[z].push(s);return}
  seiten[oB[bi++%oB.length]].push(s)});
 T.forEach(function(s,i){aussen[oT[i%oT.length]].push(s)});
 // S-Seite: links und rechts vom Platz
 var platz=Math.max(3,V.platz|0),sL=[],sR=[];if(seiten.s){seiten.s.forEach(function(s,i){(i%2?sR:sL).push(s)})}
 // Größe
 var innen=Math.max(1,V.ringInnenMin|0),RW,RH;
 if(typ==='ring'){RW=Math.max(laenge(seiten.n),2*Math.max(laenge(sL),laenge(sR))+platz+2,innen+2*b)+zuschlag;
  RH=Math.max(laenge(seiten.w),laenge(seiten.e),innen+2*b)+zuschlag}
 else{RW=1;RH=Math.max(laenge(seiten.w),laenge(seiten.e),2)}
 var occ=new Map(),bauten=[],fehler=null;
 function setz(x,y,c){occ.set(key(x,y),c)}
 function get(x,y){return occ.get(key(x,y))}
 // Ring oder Rückgrat
 var x,y,i;
 if(typ==='ring'){for(y=0;y<RH;y++)for(x=0;x<RW;x++)if(x<b||y<b||x>=RW-b||y>=RH-b)setz(x,y,HR)}
 else for(y=0;y<RH;y++)setz(0,y,NW);
 function abb(s){return s==='n'?function(cx,cy){return[cx,cy]}:s==='w'?function(cx,cy){return[cy,RH-1-cx]}:s==='s'?function(cx,cy){return[RW-1-cx,RH-1-cy]}:function(cx,cy){return[RW-1-cy,cx]}}
 function lang(s){return s==='n'||s==='s'?RW:RH}
 // N12e2b: Form der Schleife im Bauplan der Seite: Spalte c = Felder vom Tor weg zur Seite ohne Ausgang (Vektor l), Zeile t = Felder vom Tor Richtung Ring.
 // Reihen parallel zum Ring, Verbinder abwechselnd am Ende, zwischen zwei Reihen ein freies Feld (sonst Abkürzung über Nachbarfelder); höchstens so breit
 // wie die Anlage auf der Torseite, höchstens maxReihen Reihen (Abstand zur Anlage ≤ schleifeAbstand). Eingangshäuschen unter dem letzten Feld.
 function schleifeForm(s,p,seite){var z=schleifeZiel(s.r,P),d=ZUM_RING[seite],e=p?p.tor.einVor:null,a=p?p.tor.ausVor:null,l=[0,0],br=1;
  if(!N12E2B){var Z0=[];for(var t0=0;t0<q;t0++)Z0.push([0,t0]);return{zellen:Z0,tief:q,hc:0,l:l,pj:z.pj,warten:z.warten,reihen:1,breite:1}}
  // Breite: ohne Bauplan (Tiefe vorab) aus der Regel: Torfeld ein = Mitte + tor.ein, die Seite ohne Ausgang reicht bis zum Rand
  var L=s.r.w,m=L>>1,ia=Math.max(0,Math.min(L-1,m+(s.r.tor.ein|0))),ib=Math.max(0,Math.min(L-1,m+(s.r.tor.aus|0)));br=ia<ib?ia+1:ia>ib?L-ia:1;
  if(p&&Math.abs(e[0]-a[0])+Math.abs(e[1]-a[1])===1)l=[e[0]-a[0],e[1]-a[1]];else if(p)br=1;
  var n=z.felder,Z=[],c,t=0,hc=0,rh=0;
  if(br<2){n=Math.min(n,Math.max(q,z.max*2-1));for(t=0;t<n;t++)Z.push([0,t]);return{zellen:Z,tief:n,hc:0,l:l,pj:z.pj,warten:z.warten,reihen:1,breite:1}}
  n=Math.min(n,z.max*br+z.max-1);
  for(var r0=0;Z.length<n;r0++){t=2*r0;rh=r0+1;for(var k=0;k<br&&Z.length<n;k++){c=r0&1?br-1-k:k;Z.push([c,t]);hc=c}
   if(Z.length<n){Z.push([hc,t+1]);t++}}
  return{zellen:Z,tief:t+1,hc:hc,l:l,pj:z.pj,warten:z.warten,reihen:rh,breite:br}}
 function tiefe(s){return s.art==='attraktion'?schleifeForm(s,null,'n').tief+1+s.r.h:s.r.h}
 var band={};Object.keys(seiten).forEach(function(s){var d=2;seiten[s].forEach(function(t){d=Math.max(d,tiefe(t)+1+(t.art==='attraktion'&&aussen[s]&&aussen[s].length?t.r.reserve|0:0))});band[s]=d});
 if(typ==='ring'&&!band.s)band.s=2;
 function rechteck(M,cx0,cy0,w,h){var a=M(cx0,cy0),c=M(cx0+w-1,cy0+h-1);return[Math.min(a[0],c[0]),Math.min(a[1],c[1])]}
 function setzStueck(s,seite,cx0,cy0){var M=abb(seite),o=rechteck(M,cx0,cy0,s.r.w,s.r.h),dreh=DREH[seite],p=GR.plan(s.r,o[0],o[1],dreh);
  for(var k=0;k<p.felder.length;k++){var f=p.felder[k];if(get(f[0],f[1])!=null){fehler=fehler||'overlap';}setz(f[0],f[1],BAU)}
  var bt={id:s.id,art:s.art,r:s.r,x0:o[0],y0:o[1],dreh:dreh,seite:seite,haus:null,p:p};
  if(s.art==='attraktion'&&p.tor){var d=ZUM_RING[seite],e=p.tor.einVor,a=p.tor.ausVor,t;
   var sl=schleifeForm(s,p,seite),Dq=sl.tief;
   sl.zellen.forEach(function(z){setz(e[0]+sl.l[0]*z[0]+d[0]*z[1],e[1]+sl.l[1]*z[0]+d[1]*z[1],WS)});
   for(t=0;t<Dq;t++)setz(a[0]+d[0]*t,a[1]+d[1]*t,NW);
   bt.haus={ein:[e[0]+sl.l[0]*sl.hc+d[0]*Dq,e[1]+sl.l[1]*sl.hc+d[1]*Dq],aus:[a[0]+d[0]*Dq,a[1]+d[1]*Dq]};setz(bt.haus.ein[0],bt.haus.ein[1],HAUS);setz(bt.haus.aus[0],bt.haus.aus[1],HAUS);
   bt.schlange={felder:sl.zellen.length,fasst:sl.zellen.length*sl.pj,warten:sl.warten,reihen:sl.reihen,breite:sl.breite}}
  bauten.push(bt);return bt}
 function reihe(L,seite,start){var cx=start;L.forEach(function(s,i){if(i)cx+=luecke(L[i-1],s);setzStueck(s,seite,cx,-tiefe(s));cx+=breite(s)})}
 Object.keys(seiten).forEach(function(s){if(s==='s')return;var L=seiten[s],n=laenge(L);reihe(L,s,Math.max(0,(lang(s)-n)>>1))});
 var pc=0,eingang,ausDir;
 if(typ==='ring'){pc=RW>>1;var p0=pc-(platz>>1),p1=p0+platz-1,nl=laenge(sL);
  // links vom Platz (kleineres cx) rückwärts, rechts vorwärts
  var cx=p0-nl;reihe(sL,'s',Math.max(0,cx));reihe(sR,'s',p1+1);
  var ein=abb('s')(pc,-1);eingang=ein;ausDir=[0,1]}
 else{eingang=[0,RH];ausDir=[0,1]}
 setz(eingang[0],eingang[1],NW);
 // Betriebsgebäude an der Außenseite des Dienstwegs, Tür zum Dienstweg
 Object.keys(aussen).forEach(function(s){var L=aussen[s];if(!L.length)return;var n=laenge(L),cx=(lang(s)-n)>>1,D=band[s];
  L.forEach(function(t,i){if(i)cx+=luecke(L[i-1],t);setzStueck(t,s,cx,-D-t.r.h);cx+=breite(t)})});
 // Dienstweg: Rechteck um alles (Eingangsseite mit Lücke am Platz) bzw. U um das Rückgrat
 var dienst=[],X0,X1,Y0,Y1;
 if(typ==='ring'){X0=-band.w;X1=RW-1+band.e;Y0=-band.n;Y1=RH-1+band.s}
 else{X0=-band.w;X1=band.e;Y0=-2;Y1=RH}
 function dw(x,y){var c=get(x,y);if(c==null||c===DW)setz(x,y,DW);else fehler=fehler||'service_blocked'}
 for(x=X0;x<=X1;x++)dw(x,Y0);for(y=Y0;y<=Y1;y++){dw(X0,y);dw(X1,y)}
 var gx0=eingang[0]-2,gx1=eingang[0]+2;
 if(typ==='ring'){for(x=X0;x<=X1;x++)if(x<=gx0||x>=gx1)dw(x,Y1);dienst=[[gx0,Y1],[gx1,Y1]]}
 else dienst=[[X0,Y1],[X1,Y1]];
 // Rückgrat kürzen: oben bis zum ersten Ziel
 if(typ==='stich'){var oben=RH;bauten.forEach(function(bt){var ps=bt.p.vor.concat(bt.haus?[bt.haus.ein,bt.haus.aus]:[]);ps.forEach(function(v){
   if(bt.art==='bude'&&v[0]===0)oben=Math.min(oben,v[1]);if(bt.haus&&Math.abs(v[0])===1&&(v===bt.haus.ein||v===bt.haus.aus))oben=Math.min(oben,v[1])})});
  for(y=0;y<oben&&y<RH;y++)if(get(0,y)===NW)occ.delete(key(0,y))}
 // Stiche zu den Lieferzugängen: Breitensuche über freie Felder, nie neben Besucherwegen (Lieferungen kreuzen das Volk nicht)
 var tmax=0;bauten.forEach(function(bt){if(bt.art==='tuer')tmax=Math.max(tmax,bt.r.h,bt.r.w)});
 var BX0=X0-tmax-3,BX1=X1+tmax+3,BY0=Y0-tmax-3,BY1=Y1+2;
 function besucherNah(x,y){for(var s=0;s<4;s++){var c=get(x+DX[s],y+DY[s]);if(c===HR||c===NW||c===WS||c===HAUS)return true}return false}
 function stich(v){if(get(v[0],v[1])===DW)return true;if(get(v[0],v[1])!=null||besucherNah(v[0],v[1]))return false;
  var vor=new Map(),Q=[v],k0=key(v[0],v[1]);vor.set(k0,null);
  for(var i=0;i<Q.length&&i<4096;i++){var c=Q[i];for(var s=0;s<4;s++){var nx=c[0]+DX[s],ny=c[1]+DY[s],nk=key(nx,ny);if(vor.has(nk)||nx<BX0||nx>BX1||ny<BY0||ny>BY1)continue;
    var o=get(nx,ny);if(o===DW){var z=c;while(z){setz(z[0],z[1],DW);z=vor.get(key(z[0],z[1]))}return true}
    if(o!=null||besucherNah(nx,ny))continue;vor.set(nk,c);Q.push([nx,ny])}}
  return false}
 bauten.forEach(function(bt){var l=bt.p.liefer;if(l&&l.art==='seite'&&!stich(l.vor))fehler=fehler||'no_service_route'});
 // Rahmen
 var mx=1e9,my=1e9,Mx=-1e9,My=-1e9;occ.forEach(function(c,k){var p=k.split(','),a=+p[0],d=+p[1];if(a<mx)mx=a;if(d<my)my=d;if(a>Mx)Mx=a;if(d>My)My=d});
 return{typ:typ,zuschlag:zuschlag,RW:RW,RH:RH,occ:occ,bauten:bauten,eingang:eingang,ausDir:ausDir,dienst:dienst,fehler:fehler,
  rahmen:{x:mx,y:my,w:Mx-mx+1,h:My-my+1},ring:typ==='ring'?{x:0,y:0,w:RW,h:RH,b:b}:null}}

// ── Paket drehen (0–3 Vierteldrehungen wie gebaeuderegeln.js) und an den Ursprung legen. Gibt Felder als Listen, Baupläne, Eingang, Dienstzugänge ──
function drehen(pk,D,C){var GR=C.GR,R=pk.rahmen,w=R.w,h=R.h,T=dreher(w,h,D),W2=D&1?h:w,H2=D&1?w:h,ok=true;
 function M(x,y){return T(x-R.x,y-R.y)}
 var fx=[],fy=[],fc=[];pk.occ.forEach(function(c,k){var p=k.split(','),m=M(+p[0],+p[1]);fx.push(m[0]);fy.push(m[1]);fc.push(c)});
 var B=pk.bauten.map(function(bt){var o=bt.p.felder,a=M(o[0][0],o[0][1]),mnx=a[0],mny=a[1];o.forEach(function(f){var m=M(f[0],f[1]);if(m[0]<mnx)mnx=m[0];if(m[1]<mny)mny=m[1]});
  var p=GR.plan(bt.r,mnx,mny,(bt.dreh+D)&3),haus=bt.haus?{ein:M(bt.haus.ein[0],bt.haus.ein[1]),aus:M(bt.haus.aus[0],bt.haus.aus[1])}:null;
  if(bt.p.tor){var e=M(bt.p.tor.einVor[0],bt.p.tor.einVor[1]);if(e[0]!==p.tor.einVor[0]||e[1]!==p.tor.einVor[1])ok=false}
  if(bt.p.vor.length){var v=M(bt.p.vor[0][0],bt.p.vor[0][1]);if(!p.vor.some(function(u){return u[0]===v[0]&&u[1]===v[1]}))ok=false}
  return{id:bt.id,art:bt.art,r:bt.r,p:p,haus:haus,dreh:(bt.dreh+D)&3,schlange:bt.schlange||null}});
 var dir=[[0,1],[1,0],[0,-1],[-1,0]][D&3];   // Eingangsseite (Süd im Bauplan) nach der Drehung: Süd → Ost → Nord → West
 var rg=null;if(pk.ring){var a1=M(pk.ring.x,pk.ring.y),a2=M(pk.ring.x+pk.ring.w-1,pk.ring.y+pk.ring.h-1);rg={x:Math.min(a1[0],a2[0]),y:Math.min(a1[1],a2[1]),w:D&1?pk.ring.h:pk.ring.w,h:D&1?pk.ring.w:pk.ring.h}}
 return{D:D,w:W2,h:H2,fx:fx,fy:fy,fc:fc,bauten:B,eingang:M(pk.eingang[0],pk.eingang[1]),ausDir:dir,dienst:pk.dienst.map(function(p){return M(p[0],p[1])}),ok:ok,ring:rg}}
function dreher(w,h,dreh){dreh&=3;return dreh===0?function(i,j){return[i,j]}:dreh===1?function(i,j){return[j,w-1-i]}:dreh===2?function(i,j){return[w-1-i,h-1-j]}:function(i,j){return[h-1-j,i]}}

// ── Path sense über ein gedrehtes Paket (Rahmen + 1 Feld Rand) ──
function pfadPlan(g,C){var PS=C.PS,W=C.W,w=g.w+2,h=g.h+2,k=new Array(w*h).fill(0),a=new Array(w*h).fill(0),KL={};
 Object.keys(W.klassen).forEach(function(n){KL[W.klassen[n].nr]=W.klassen[n].standard});
 for(var i=0;i<g.fc.length;i++){var c=g.fc[i];if(c>=1&&c<=4){var j=(g.fy[i]+1)*w+g.fx[i]+1;k[j]=c;a[j]=KL[c]}}
 function S(p){return p?[p[0]+1,p[1]+1]:null}
 var G=g.bauten.map(function(bt){var p=C.GR.plan(bt.r,bt.p.x+1,bt.p.y+1,bt.p.dreh);return PS.ausBauplan(p,bt.haus?{ein:S(bt.haus.ein),aus:S(bt.haus.aus)}:null)});
 return{w:w,h:h,k:k,a:a,eingang:S(g.eingang),dienst:g.dienst.map(S),gebaeude:G}}

// ── Versorgungslücke: je Gruppe (Essen, Trinken, Latrine) größter Abstand entlang des Rings zwischen zwei ihrer Buden als Anteil des Rings (1 = nur eine), Mittel ──
function versorgungsLuecke(g,P){if(!g.ring)return 1;var R=g.ring,U=2*(R.w+R.h),Gs={},m=0;
 function pos(x,y){var cx=Math.max(R.x,Math.min(R.x+R.w-1,x)),cy=Math.max(R.y,Math.min(R.y+R.h-1,y));
  if(cy===R.y)return cx-R.x;if(cx===R.x+R.w-1)return R.w+cy-R.y;if(cy===R.y+R.h-1)return R.w+R.h+(R.x+R.w-1-cx);return 2*R.w+R.h+(R.y+R.h-1-cy)}
 g.bauten.forEach(function(bt){var gr=gruppe(bt.id,P);if(!gr||bt.art!=='bude')return;var v=bt.p.vor[0];(Gs[gr]=Gs[gr]||[]).push(pos(v[0],v[1]))});
 Object.keys(Gs).forEach(function(gr){var L=Gs[gr].sort(function(a,b){return a-b}),gap=0;if(L.length<2)gap=U;else for(var i=0;i<L.length;i++){var d=(i+1<L.length?L[i+1]:L[0]+U)-L[i];if(d>gap)gap=d}
  m+=gap/U});
 var ng=Object.keys(Gs).length;return ng?m/ng:1}

// ── Gelände des Auftrags: g = Feldcode je Feld (0 frei, 1 Weg/Straße, 2 Warteschlange, 3 belegt, 4 außerhalb, 5 vom Spieler geschützt), erd = Erdarbeit je Feld ──
function prefix(A,w,h,f){var S=new Int32Array((w+1)*(h+1));for(var y=0;y<h;y++){var r=0;for(var x=0;x<w;x++){r+=f(A[y*w+x])?1:0;S[(y+1)*(w+1)+x+1]=S[y*(w+1)+x+1]+r}}return S}
function summe(S,w,x,y,bw,bh){var W1=w+1;return S[(y+bh)*W1+x+bw]-S[y*W1+x+bw]-S[(y+bh)*W1+x]+S[y*W1+x]}
// Größte freie Rechteckfläche (Histogramm je Zeile)
function groessteFrei(A,w,h){var H=new Int32Array(w),best={w:0,h:0,x:0,y:0,n:0};
 for(var y=0;y<h;y++){for(var x=0;x<w;x++)H[x]=A[y*w+x]===FREI?H[x]+1:0;var st=[];
  for(x=0;x<=w;x++){var hh=x<w?H[x]:0,s=x;while(st.length&&st[st.length-1][1]>=hh){var t=st.pop(),n=t[1]*(x-t[0]);if(n>best.n)best={w:x-t[0],h:t[1],x:t[0],y:y-t[1]+1,n:n};s=t[0]}st.push([s,hh])}}
 return best}

// SB3 (Spielbarkeit 30.11.2026): Gebäudeflächen des Pakets g an der Lage X,Y höchstens 1 Stufe Spanne (niedrigste Ecke aus E = erd, höchste aus HO = hoch,
// beide relativ zum selben Grund). Nur wenn das Gelände hoch mitliefert (komplettbau.js gelaende); Probe- und Mustergelände ohne hoch unverändert.
function flach(g,X,Y,E,HO,w){for(var b=0;b<g.bauten.length;b++){var p=g.bauten[b].p,mn=1e9,mx=-1;
  for(var y=Y+p.y;y<Y+p.y+p.h;y++)for(var x=X+p.x,i=y*w+x,e=i+p.w;i<e;i++){if(E[i]<mn)mn=E[i];if(HO[i]>mx)mx=HO[i];if(mx-mn>1)return false}}
 return true}
// ── Suche ──
function suchen(auf,C){C=C||{};var L=libs();C.GR=C.GR||L.GR;C.PS=C.PS||L.PS;var P=C.P,V=P.werte,W=C.W,GW=P.gewichte,PR=P.preise,t0=Date.now();
 var w=auf.w|0,h=auf.h|0,A=auf.g,E=auf.erd||null,HO=E&&auf.hoch&&auf.hoch.length===w*h?auf.hoch:null,N=w*h,erg={ok:false,art:null,grund:null,vorschlaege:[],gepruefte:0,zellen:0,verschoben:[],unbekannt:[],hinweise:[]};
 if(!(w>0&&h>0)||N>(V.suchFlaecheMax||65536)){erg.grund='too_big';return erg}
 var S0=stuecke(auf.bedarf,C);erg.unbekannt=S0.unbekannt;if(!S0.L.length){erg.grund='nothing';return erg}
 var HART=prefix(A,w,h,function(c){return c!==FREI&&c!==WEG}),hatWeg=false,parktor=auf.parktor||null;for(var i=0;i<N;i++)if(A[i]===WEG){hatWeg=true;break}
 var FR=prefix(A,w,h,function(c){return c===FREI});
 var stempel=new Int32Array(N),stNr=0;
 // Abstand jedes Felds zur nächsten Straße (einmal je Suche, Breitensuche über freie Felder und Wege); schätzt den Anschluss jeder Lage
 var ABST=new Int32Array(N).fill(-1),AQ=[];for(i=0;i<N;i++)if(A[i]===WEG||(parktor&&i===parktor[1]*w+parktor[0])){ABST[i]=0;AQ.push(i)}
 for(i=0;i<AQ.length;i++){var ac=AQ[i],ax=ac%w,ay=(ac/w)|0;for(var as=0;as<4;as++){var bx=ax+DX[as],by=ay+DY[as];if(bx<0||by<0||bx>=w||by>=h)continue;var bi2=by*w+bx;
  if(ABST[bi2]<0&&A[bi2]===FREI){ABST[bi2]=ABST[ac]+1;AQ.push(bi2)}}}
 // Stufen der Alternativen
 var wesentlich=S0.L.filter(function(s){if(s.art!=='bude')return true;return !!gruppe(s.id,P)});
 var seen={};wesentlich=wesentlich.filter(function(s){if(s.art!=='bude')return true;var g=gruppe(s.id,P);if(seen[g])return false;seen[g]=1;return true});
 var stufen=[{typ:'ring',L:S0.L,z:V.zuschlag||[0]},{typ:'ring',L:wesentlich,z:[0],kurz:true},{typ:'stich',L:wesentlich,z:[0],kurz:true}];
 if(wesentlich.length===S0.L.length)stufen.splice(1,1);
 var budget=V.zellenBudget||3e6;
 for(var si=0;si<stufen.length;si++){var stf=stufen[si],varianten=[];
  stf.z.forEach(function(z){var pk=null,lat=null,ver=0;
   for(var tr=0;tr<5;tr++){pk=bauen(stf.L,C,stf.typ,z,lat);if(pk.fehler)break;
    var g0=drehen(pk,0,C),pr=C.PS.pruefen(pfadPlan(g0,C),W),lk=pr.fehler.filter(function(f){return f.grund==='latrine_by_kitchen'});
    if(!lk.length||tr===4){varianten.push({pk:pk,z:z});break}lat=['w','n','e','s'][tr]}});
  var kand=[];
  varianten.forEach(function(va){for(var D=0;D<4;D++){var g=drehen(va.pk,D,C);if(!g.ok||g.w>w||g.h>h)continue;
    var pp=pfadPlan(g,C),pr=C.PS.pruefen(pp,W),erlaubt=stf.typ==='stich'?/^(no_ring|ring_not_at_entrance|ring_dead_end|stall_off_ring|ring_split)$/:null;
    var F=pr.fehler.filter(function(f){return !erlaubt||!erlaubt.test(f.grund)}),Hn=pr.hinweise.filter(function(f){return !erlaubt||!erlaubt.test(f.grund)});
    if(F.length){g.pfadFehler=F;continue}
    g.pfad=pr;g.pfadHinweise=Hn;g.va=va;g.luecke=versorgungsLuecke(g,P);
    var seitenA={};g.bauten.forEach(function(bt){if(bt.art==='attraktion')seitenA[bt.dreh]=1});g.seiten=Object.keys(seitenA).length;
    var preis=0,nz=g.fc.length;for(var j=0;j<nz;j++){var c=g.fc[j];preis+=c===HR?PR.hauptrundweg:c===NW?PR.nebenweg:c===WS?PR.warteschleife:c===DW?PR.dienstweg:c===HAUS?PR.haeuschen:0}
    g.preis=preis;
    // Lagen grob: Rahmen ohne harte Felder zuerst
    var st=Math.max(1,V.schritt|0),L2=[];
    function lage(ox,oy){var ex=ox+g.eingang[0]+g.ausDir[0],ey=oy+g.eingang[1]+g.ausDir[1],ab=ex>=0&&ey>=0&&ex<w&&ey<h?ABST[ey*w+ex]:-1;
     L2.push([ox,oy,summe(HART,w,ox,oy,g.w,g.h)*4096+(ab<0?(hatWeg||parktor?4095:0):Math.min(4095,ab))])}
    var xs=[],ys=[];for(var ox=0;ox+g.w<=w;ox+=st)xs.push(ox);if(xs.length&&xs[xs.length-1]!==w-g.w)xs.push(w-g.w);
    for(var oy=0;oy+g.h<=h;oy+=st)ys.push(oy);if(ys.length&&ys[ys.length-1]!==h-g.h)ys.push(h-g.h);
    ys.forEach(function(oy){xs.forEach(function(ox){lage(ox,oy)})});
    L2.sort(function(a,b){return a[2]-b[2]});
    var maxL=Math.max(1,Math.floor(budget/Math.max(1,nz*4*varianten.length)));
    var gut=0;for(var li=0;li<L2.length&&li<maxL&&gut<2*(V.fein||24);li++){var X=L2[li][0],Y=L2[li][1],ok=true,reuse=0,rabatt=0,erd=0;erg.gepruefte++;
     for(j=0;j<nz;j++){var wi=(Y+g.fy[j])*w+X+g.fx[j],wc=A[wi],cc=g.fc[j];erg.zellen++;
      if(wc===FREI){}else if(wc===WEG&&cc>=1&&cc<=4&&cc!==WS){reuse++;rabatt+=cc===HR?PR.hauptrundweg:cc===NW?PR.nebenweg:PR.dienstweg}else{ok=false;break}
      if(E)erd+=E[wi]|0}
     if(!ok)continue;
     if(HO&&!flach(g,X,Y,E,HO,w))continue;      // SB3: jede Gebäudefläche höchstens 1 Stufe wie komplettbau.js pruefen
     var ex=X+g.eingang[0]+g.ausDir[0],ey=Y+g.eingang[1]+g.ausDir[1],ab=ex>=0&&ey>=0&&ex<w&&ey<h?ABST[ey*w+ex]:-1;
     if(ab<0&&(hatWeg||parktor))continue;if(ab<0)ab=0;gut++;
     kand.push({g:g,x:X,y:Y,reuse:reuse,rabatt:rabatt,erd:erd,grob:1000-(g.preis-rabatt)-GW.erde*erd*PR.erde+GW.wiederverwendet*reuse-(GW.anschluss+GW.kosten*PR.nebenweg)*ab})}}});
  if(!kand.length)continue;
  kand.sort(function(a,b){return b.grob-a.grob});
  // fein: Anschluss an die Straße
  var fein=[];for(var ki=0;ki<kand.length&&fein.length<(V.fein||24);ki++){var k=kand[ki];
   if(fein.some(function(f){return f.g===k.g&&Math.abs(f.x-k.x)<2*(V.schritt|0||1)&&Math.abs(f.y-k.y)<2*(V.schritt|0||1)}))continue;
   var an=anschluss(k);if(an===null)continue;k.an=an;fein.push(k)}
  // voll: Gebäuderegeln, Korridor, Punkte
  fein.forEach(function(k){k.punkteGrob=k.grob});fein.sort(function(a,b){return b.punkteGrob-a.punkteGrob});
  // N12e2b: zuerst die beste Lage je Variante und Drehung, dann nach Punkten auffüllen (sonst verdrängen viele Lagen einer Drehung bessere andere)
  var vz=[],vd=new Set();fein.forEach(function(k){var kk=varianten.indexOf(k.g.va)+'/'+k.g.D;if(!vd.has(kk)){vd.add(kk);vz.push(k)}});
  fein.forEach(function(k){if(vz.indexOf(k)<0)vz.push(k)});if(N12E2B)fein=vz;
  var voll=[];fein.slice(0,V.voll||8).forEach(function(k){var r=regelnPruefen(k);if(!r.ok)return;k.regeln=r;korridor(k);punkte(k,stf);voll.push(k)});
  if(!voll.length)continue;
  voll.sort(function(a,b){return b.punkte-a.punkte});
  var wahl=[];voll.forEach(function(k){if(wahl.length>=(V.kandidaten||3))return;
   if(wahl.some(function(o){return o.g.D===k.g.D&&o.g.va===k.g.va&&Math.abs(o.x-k.x)<(V.kandidatAbstand||8)&&Math.abs(o.y-k.y)<(V.kandidatAbstand||8)}))return;wahl.push(k)});
  erg.ok=true;erg.art=stf.typ==='stich'?'no_room_for_loop':stf.kurz?'postponed':'loop';erg.grund=erg.art;
  if(stf.kurz)erg.verschoben=S0.L.filter(function(s){return stf.L.indexOf(s)<0}).map(function(s){return s.id});
  erg.vorschlaege=wahl.map(ausgabe);if(!hatWeg&&!parktor)erg.hinweise.push('no_road');
  erg.ms=Date.now()-t0;return erg}
 // nichts passt
 var gf=groessteFrei(A,w,h),min=bauen(wesentlich,C,'stich',0,null);
 erg.grund='no_space';erg.groesste={x:gf.x,y:gf.y,w:gf.w,h:gf.h};erg.braucht={w:min.rahmen.w,h:min.rahmen.h};
 var gesch=0;for(i=0;i<N;i++)if(A[i]===GESCHUETZT)gesch++;erg.geschuetzt=gesch;
 var kl=null;S0.L.forEach(function(s){if(s.art==='attraktion'){(C.KAT||[]).forEach(function(g){if(g.bereich!=='arena'||g.zugang!=='attraktion'||g.id===s.id)return;var r=C.GR.regel(C.R,g.id,g.zugang);
   if(r&&r.w*r.h<s.r.w*s.r.h&&(!kl||r.w*r.h<kl.n))kl={id:g.id,n:r.w*r.h,statt:s.id}})}});
 erg.alternativen=['bigger_park'].concat(kl?['smaller_building']:[]).concat(gesch?['clear_own']:[]);erg.kleiner=kl;
 erg.ms=Date.now()-t0;return erg;

 // Anschluss vom Feld vor dem Parkeingang bis zur nächsten Straße (vorhandener Weg) oder zum Parktor; null = Straße da, aber nicht erreichbar
 function anschluss(k){var g=k.g;stNr++;for(var j=0;j<g.fc.length;j++)stempel[(k.y+g.fy[j])*w+k.x+g.fx[j]]=stNr;
  var sx=k.x+g.eingang[0]+g.ausDir[0],sy=k.y+g.eingang[1]+g.ausDir[1];
  if(sx<0||sy<0||sx>=w||sy>=h)return hatWeg||parktor?null:{n:0,felder:[],dienst:[]};
  var si=sy*w+sx;if(stempel[si]===stNr||(A[si]!==FREI&&A[si]!==WEG))return null;
  if(!hatWeg&&!parktor)return{n:0,felder:[],dienst:[]};
  // erst mit Abstand zum Paket (der Zugang läuft nicht am Dienstweg entlang), sonst dicht daneben
  function nah(ni){var x=ni%w,y=(ni/w)|0;for(var s=0;s<4;s++){var nx=x+DX[s],ny=y+DY[s];if(nx>=0&&ny>=0&&nx<w&&ny<h&&stempel[ny*w+nx]===stNr&&!(nx===sx-g.ausDir[0]&&ny===sy-g.ausDir[1]))return true}return false}
  var M,ziel=-1,tor=parktor?parktor[1]*w+parktor[0]:-2;
  for(var lauf=0;lauf<2&&ziel<0;lauf++){M=new Map();var Q=[si];M.set(si,-1);
   for(var i=0;i<Q.length&&i<(V.anschlussMax||4096);i++){var c=Q[i];if((A[c]===WEG)||c===tor){ziel=c;break}var cx=c%w,cy=(c/w)|0;
    for(var s=0;s<4;s++){var nx=cx+DX[s],ny=cy+DY[s];if(nx<0||ny<0||nx>=w||ny>=h)continue;var ni=ny*w+nx;if(M.has(ni)||stempel[ni]===stNr)continue;
     if(A[ni]!==FREI&&A[ni]!==WEG)continue;if(!lauf&&A[ni]===FREI&&nah(ni))continue;M.set(ni,c);Q.push(ni)}}}
  if(ziel<0)return null;var F=[],z=ziel;while(z>=0){if(A[z]===FREI)F.push([z%w,(z/w)|0]);z=M.get(z)}
  return{n:F.length,felder:F.reverse(),dienst:[]}}
 function welt(X,Y){if(X<0||Y<0||X>=w||Y>=h)return C.GR.AUSSEN;var c=A[Y*w+X];return c===FREI?C.GR.FREI:c===WEG?C.GR.WEG:c===SCHLANGE?C.GR.SCHLANGE:c===AUSSEN?C.GR.AUSSEN:C.GR.BELEGT}
 function regelnPruefen(k){var g=k.g,M=new Map(),i,F=[],Hn=[];
  for(i=0;i<g.fc.length;i++){var c=g.fc[i];M.set(key(k.x+g.fx[i],k.y+g.fy[i]),c===WS?C.GR.SCHLANGE:c>=1&&c<=4?C.GR.WEG:C.GR.BELEGT)}
  k.an.felder.forEach(function(f){M.set(key(f[0],f[1]),C.GR.WEG)});
  g.bauten.forEach(function(bt){var p=C.GR.plan(bt.r,bt.p.x+k.x,bt.p.y+k.y,bt.p.dreh),eigen=new Set(p.felder.map(function(f){return key(f[0],f[1])}));
   var haus=bt.haus?{ein:[bt.haus.ein[0]+k.x,bt.haus.ein[1]+k.y],aus:[bt.haus.aus[0]+k.x,bt.haus.aus[1]+k.y]}:null;
   var r=C.GR.pruefen(p,function(X,Y){var kk=key(X,Y);if(eigen.has(kk))return welt(X,Y);var c=M.get(kk);return c==null?welt(X,Y):c},haus);
   r.fehler.forEach(function(f){F.push({id:bt.id,grund:f.grund,x:f.x,y:f.y})});r.hinweise.forEach(function(f){Hn.push({id:bt.id,grund:f.grund,x:f.x,y:f.y})})});
  return{ok:!F.length,fehler:F,hinweise:Hn}}
 // Korridor für den späteren Ringausbau: Streifen neben dem Paket auf den drei Seiten ohne Eingang, Anteil freier Felder
 function korridor(k){var g=k.g,K=V.korridor||12,L=[],d=g.ausDir;
  [['n',0,-1],['w',-1,0],['s',0,1],['e',1,0]].forEach(function(s){if(s[1]===d[0]&&s[2]===d[1])return;var x0,y0,bw,bh;
   if(s[0]==='n'){x0=k.x;y0=k.y-K;bw=g.w;bh=K}else if(s[0]==='s'){x0=k.x;y0=k.y+g.h;bw=g.w;bh=K}else if(s[0]==='w'){x0=k.x-K;y0=k.y;bw=K;bh=g.h}else{x0=k.x+g.w;y0=k.y;bw=K;bh=g.h}
   var cx0=Math.max(0,x0),cy0=Math.max(0,y0),cx1=Math.min(w,x0+bw),cy1=Math.min(h,y0+bh),fr=cx1>cx0&&cy1>cy0?summe(FR,w,cx0,cy0,cx1-cx0,cy1-cy0):0;
   L.push({seite:s[0],x:x0,y:y0,w:bw,h:bh,frei:fr/(bw*bh)})});
  L.sort(function(a,b){return b.frei-a.frei});k.korridore=L}
 function punkte(k,stf){var g=k.g,hin=g.pfadHinweise.length+k.regeln.hinweise.length,p=1000,teile={};
  teile.kosten=-GW.kosten*(g.preis-k.rabatt+k.an.n*PR.nebenweg);teile.erde=-GW.erde*k.erd*PR.erde;teile.anschluss=-GW.anschluss*k.an.n;
  teile.korridor=GW.korridor*Math.round(100*(k.korridore[0]?k.korridore[0].frei:0));teile.wiederverwendet=GW.wiederverwendet*k.reuse;teile.hinweise=-GW.hinweis*hin;
  teile.versorgung=-Math.round(GW.luecke*g.luecke);teile.seiten=GW.seiten*g.seiten;teile.ohneRing=stf.typ==='stich'?-GW.ohneRing:0;
  teile.verschoben=-GW.verschoben*(S0.L.length-stf.L.length);
  for(var t in teile)p+=teile[t];k.punkte=Math.round(p);k.teile=teile}
 function ausgabe(k){var g=k.g,K=[],X=k.x,Y=k.y;
  for(var j=0;j<g.fc.length;j++)if(g.fc[j]>=1&&g.fc[j]<=4)K.push([X+g.fx[j],Y+g.fy[j],g.fc[j]]);
  k.an.felder.forEach(function(f){K.push([f[0],f[1],NW])});
  return{x:X,y:Y,w:g.w,h:g.h,dreh:g.D,typ:g.va.pk.typ,zuschlag:g.va.z,punkte:k.punkte,teile:k.teile,
   kosten:{gold:Math.round(g.preis-k.rabatt+k.an.n*PR.nebenweg+k.erd*PR.erde),wege:K.length,erde:k.erd,vorhanden:k.reuse,anschluss:k.an.n},
   ring:g.ring?{x:g.ring.x+X,y:g.ring.y+Y,w:g.ring.w,h:g.ring.h}:null,eingang:[g.eingang[0]+X,g.eingang[1]+Y],dienst:g.dienst.map(function(p){return[p[0]+X,p[1]+Y]}),
   wege:K,anschluss:k.an.felder,
   gebaeude:g.bauten.map(function(bt){return{id:bt.id,art:bt.art,x:bt.p.x+X,y:bt.p.y+Y,w:bt.p.w,h:bt.p.h,dreh:bt.dreh,
    haus:bt.haus?{ein:[bt.haus.ein[0]+X,bt.haus.ein[1]+Y],aus:[bt.haus.aus[0]+X,bt.haus.aus[1]+Y]}:null,schlange:bt.schlange||null}}),
   korridore:k.korridore,hinweise:g.pfadHinweise.map(function(f){return f.grund}).concat(k.regeln.hinweise.map(function(f){return f.grund})),versorgung:g.luecke}}
}

// ── Gebaute Pakete wieder als Feldraster (Editor, Tests): Weg 1, Schlange 2, Gebäude/Häuschen 3 ──
function einzeichnen(A,w,v){if(!v)return A;var B=A.slice?A.slice():Array.from(A);
 v.wege.forEach(function(f){var i=f[1]*w+f[0];B[i]=f[2]===WS?SCHLANGE:WEG});
 v.gebaeude.forEach(function(g){for(var y=g.y;y<g.y+g.h;y++)for(var x=g.x;x<g.x+g.w;x++)B[y*w+x]=BELEGT;if(g.haus){B[g.haus.ein[1]*w+g.haus.ein[0]]=BELEGT;B[g.haus.aus[1]*w+g.haus.aus[0]]=BELEGT}});
 return B}

// ── Probegelände (Editor, Tests): flach, hügelig mit Fels, eng am Fluss, bebaut mit geschützter Fläche, winzig (nur Stichweg), Schachtel (kein Platz) ──
function muster(name,seed){var s=(seed|0)||7;function rnd(){s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff}
 var w=96,h=80,g,erd,i,x,y,parktor=null;
 if(name==='eng'){w=64;h=44}if(name==='winzig'){w=28;h=26}if(name==='schachtel'){w=20;h=14}
 g=new Uint8Array(w*h);erd=new Uint8Array(w*h);
 for(x=0;x<w;x++)g[(h-1)*w+x]=WEG;                                    // Weltstraße am Südrand
 if(name==='huegel'){for(y=0;y<h;y++)for(x=0;x<w;x++){var v=Math.sin(x/9)+Math.cos(y/7)+0.6*Math.sin((x+y)/5);erd[y*w+x]=Math.max(0,Math.round(v*1.5))}
  for(i=0;i<9;i++){var cx=(rnd()*w)|0,cy=(rnd()*(h-6))|0,r=2+((rnd()*3)|0);for(y=cy-r;y<=cy+r;y++)for(x=cx-r;x<=cx+r;x++)if(x>=0&&y>=0&&x<w&&y<h-1&&(x-cx)*(x-cx)+(y-cy)*(y-cy)<=r*r)g[y*w+x]=BELEGT}}
 if(name==='eng'){for(y=0;y<h-1;y++)for(x=0;x<w;x++){var fl=20+Math.round(4*Math.sin(y/5));if(x>=fl&&x<fl+5)g[y*w+x]=AUSSEN}}
 if(name==='bebaut'){function rect(x0,y0,bw,bh,c){for(y=y0;y<y0+bh;y++)for(x=x0;x<x0+bw;x++)g[y*w+x]=c}
  rect(4,6,10,8,BELEGT);rect(30,20,6,6,BELEGT);rect(60,4,30,24,GESCHUETZT);for(y=14;y<h-1;y++)g[y*w+9]=WEG;rect(70,50,8,8,BELEGT);rect(40,60,4,4,BELEGT)}
 return{name:name,w:w,h:h,g:g,erd:erd,parktor:parktor}}

function text(g,P){return P&&P.en&&P.en[g]||DE[g]||g}
function datenPruefen(P,R,KAT){var F=[];function f(id,t){F.push({id:id,text:t})}
 if(!P||P.format!=='at3-parkgrundriss'){f('format','Format „at3-parkgrundriss“ fehlt');return{fehler:F}}
 ['schlange','abstand','platz','ringInnenMin','schritt','zellenBudget','fein','voll','anschlussMax','korridor','kandidaten','suchFlaecheMax'].forEach(function(k){if(!(P.werte[k]>0))f(k,'Zahl > 0 fehlt')});
 if(!Array.isArray(P.werte.zuschlag)||!P.werte.zuschlag.length)f('zuschlag','Liste fehlt');
 ['hauptrundweg','nebenweg','warteschleife','dienstweg','haeuschen','erde'].forEach(function(k){if(!(P.preise[k]>=0))f('preise.'+k,'Preis fehlt')});
 ['kosten','erde','anschluss','korridor','wiederverwendet','hinweis','luecke','seiten','ohneRing','verschoben'].forEach(function(k){if(typeof P.gewichte[k]!=='number')f('gewichte.'+k,'Gewicht fehlt')});
 var kat={};(KAT||[]).forEach(function(g){kat[g.id]=g});
 Object.keys(P.versorgung||{}).forEach(function(gr){P.versorgung[gr].forEach(function(id){if(!kat[id])f(id,'Versorgung: unbekanntes Gebäude');else if(kat[id].zugang!=='bude')f(id,'Versorgung nur aus Buden')})});
 Object.keys(P.pakete||{}).forEach(function(n){P.pakete[n].forEach(function(id){if(!kat[id]||kat[id].bereich!=='arena')f(n+'.'+id,'Probepaket: unbekanntes Gebäude')})});
 var se=['n','w','s','e'];Object.keys(P.seiten||{}).forEach(function(a){if(!P.seiten[a].length||P.seiten[a].some(function(s){return se.indexOf(s)<0}))f('seiten.'+a,'Seiten n, w, s, e')});
 if(P.seiten&&P.seiten.tuer&&P.seiten.tuer.indexOf('s')>=0)f('seiten.tuer','Betriebsgebäude nie an der Eingangsseite');
 ['ok','loop','postponed','no_room_for_loop','no_space','no_road','too_big','nothing'].forEach(function(k){if(!P.en||!P.en[k])f('en.'+k,'englischer Text fehlt')});
 return{fehler:F}}

var PG={FREI:FREI,WEG:WEG,SCHLANGE:SCHLANGE,BELEGT:BELEGT,AUSSEN:AUSSEN,GESCHUETZT:GESCHUETZT,HR:HR,NW:NW,WS:WS,DW:DW,
 suchen:suchen,flach:flach,bauen:bauen,schleifeZiel:schleifeZiel,drehen:drehen,pfadPlan:pfadPlan,muster:muster,einzeichnen:einzeichnen,groessteFrei:groessteFrei,datenPruefen:datenPruefen,text:text,DE:DE};
if(typeof module!=='undefined'&&module.exports)module.exports=PG;else root.AT3PARK=PG;
})(typeof self!=='undefined'?self:this);
