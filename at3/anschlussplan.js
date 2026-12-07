// WAS DIE DATEI TUT: Anschlüsse vorschlagen (Schritt N12gb, Teil gba; Fahrplan Regel 20) im Weltkern von Arena Theory 3.0: Ist die Anlage im Tormodus zu, weil
// die Schlange zum Tor fehlt (no_queue_to_gate), der Weg vom Tor zum Ausgangshäuschen fehlt (no_path_from_gate) oder ein Häuschen nicht an der Straße steht
// (house_not_at_street), rechnet plan() den kürzesten Anschluss: Queue Path vom Feld vor Tür IN bis an das Eingangshäuschen, normaler Weg vom Feld vor Tür OUT
// bis an das Ausgangshäuschen, normaler Weg vom Häuschen bis an das vorhandene Wegnetz (gebauter Weg oder Weltstraße). Vorhandene passende Wege werden
// mitbenutzt (kostenlos), neue Felder kosten wie ein gebauter Weg (bau.js pruefenWeg, Rampen eingerechnet). Anfrage „anschluss“ (ändert nichts) liefert den Plan für
// die Geistervorschau (anschlussvorschlag.js); erst Befehl anBauen {sig} baut ihn, nachdem er im Weltkern neu gerechnet und mit der gezeigten Kennung verglichen
// wurde (sonst „changed“, das Spiel zeigt den neuen Plan). Empfehlung ohne Rückfrage: gebaut wird als eigene Gestaltung des Spielers (geschützt wie ein von Hand
// gebauter Weg), außer die Anlage ist an den Verwalter zurückgegeben (dann auto:1). Normaler Weg = Kiesweg, Klasse Nebenweg; Schlange = Queue Path.
// SB7 (30.11.2026): Steht das Eingangshäuschen hinter einem Weg (die Schlange darf keinen Weg kreuzen) oder findet der Weg vom Tor das Ausgangshäuschen nicht, versetzt
// der Plan das Häuschen auf das nächste passende Feld (Regeln wie arenaHaus, möglichst 8 Felder Schlange), kostenlos wie von Hand; Tor direkt am Weg = Meldung
// gate_on_path (Arena versetzen). Notausschalter ?sb7=0 (Plan wie vorher).
// SB18 (05.12.2026): Ein Dienstweg (Klasse dienstweg, z. B. hinter den Bauten des Komplettbaus) ist für Gäste kein Weg (Path sense, kbstufe.js). Bisher zählte er
// im Plan als Wegnetz: das Ausgangshäuschen blieb an einem Dienstweg stehen bzw. der Weg vom Tor lief über ihn, Path sense meldete „exit_blocked“. Jetzt ist er
// im Plan eigene Feldart DW: kein Netz für die Häuschen (Teil 3 legt dann einen Kiesweg bis an einen Besucherweg), nicht begehbar für Weg und Schlange, versetzte
// Häuschen nur neben einen Besucherweg (oder auf freies Land mit Weg zum Netz). Für die Regelprobe zählt er weiter als Weg (wie attraktion.js). Notausschalter ?sb18=0.
// Suche: Breitensuche mit Kosten 0 (vorhandener Weg) / 1 (neues Feld), höchstens MAX_BESUCH Felder und MAX_LANG Felder Länge je Teil; nichts hängt von der
// Weltgröße ab (Regel 14). Kerne: nur Weltkern (und Node-Tests), Rechnung nur auf Nachfrage bzw. beim Bestätigen (Regel 13).
// Wiederverwendet: Tormodus, Felder vor dem Tor und Häuschen aus attraktion.js (N12cb), Regelprüfung aus gebaeuderegeln.js (N12ca), Bodenregeln, Preis und
// Bauen der Wege aus bau.js (G6a, N11b3c), Schutz aus gestaltung.js (N12ga). Notausschalter ?n12gb=0 (das Spiel fragt nicht, der Befehl wird abgelehnt).
(function(root){
'use strict';
function BAU(){return root.AT3BAU||(typeof module!=='undefined'&&module.exports?require('./bau.js'):null)}
function ATT(){return root.AT3ATT||(typeof module!=='undefined'&&module.exports?require('./attraktion.js'):null)}
function GRG(){return root.AT3REGELN||(typeof module!=='undefined'&&module.exports?require('./gebaeuderegeln.js'):null)}
function GES(){return root.AT3GEST||(typeof module!=='undefined'&&module.exports?require('./gestaltung.js'):null)}
function ARN(){return root.AT3ARENA||(typeof module!=='undefined'&&module.exports?require('./arena.js'):null)}      // SB7: Häuschen versetzen wie arenaHaus
var AUS=!!(root.location&&/[?&]n12gb=0/.test(root.location.search||'')), SB7=!(root.location&&/[?&]sb7=0/.test(root.location.search||'')), SB18=!(root.location&&/[?&]sb18=0/.test(root.location.search||'')), SB26=!(root.location&&/[?&]sb26=0/.test(root.location.search||''));
var ST=64, WX=ST*9600, WY=ST*4800, DX=[0,-1,0,1], DY=[-1,0,1,0], MAX_BESUCH=6144, MAX_LANG=64, MIN_Q=8;
var FREI=0, W=1, Q=2, SPERR=3, BAUM=4, DW=5, RODEN=1;      // SB18: DW = Dienstweg (für Gäste kein Weg)      // SB7: BAUM = Baum im Weg (wird für den Anschluss gefällt), RODEN = Gold je Baum (Vorschlag)
function fk(a){return a===FREI?1:a===BAUM&&SB7?2:-1}
var WEG_ART='kiesweg', WEG_KL='nebenweg', Q_ART='warteweg', BYTE={kiesweg:2|(2<<6),warteweg:5};
var GRUENDE={no_queue_to_gate:1,no_path_from_gate:1,house_not_at_street:1};
function um(X){return X<0?X+WX:X>=WX?X-WX:X}
function rel(X,x0){var d=X-x0;if(d<-WX/2)d+=WX;else if(d>WX/2)d-=WX;return d}
function k(X,Y){return Y*WX+um(X)}
function anlage(z){var r=z&&z.gla&&z.gla.ar;return r&&r.anl&&r.anl.x>=0?r.anl:null}
// Feldart für die Suche: P = geplante Felder (Schlüssel → W/Q), sonst Bauwerk/Wegschicht/Weltstraße/Boden der Welt
function arten(z,P,dw){      // SB18: dw = Dienstweg als eigene Feldart (nur der Arena-Anschluss; Tür- und Budenanschluss wie bisher)
 var C=new Map(),B=BAU(),M=new Map();
 return function(X,Y){X=um(X);if(Y<0||Y>=WY-1)return SPERR;var kk=Y*WX+X,p=P.get(kk);if(p)return p;if(M.has(kk))return M.get(kk);var a;
  if(B.feld(z,X,Y))a=SPERR;else{var v=B.wegAt(z,X,Y);if(v)a=(v&7)===5?Q:dw&&(v>>6)===B.KLASSE.dienstweg?DW:W;else if(B.wegTyp(z,X,Y,C)>10)a=W;else{var bw=B.bodenWeg(z,X,Y,C);a=typeof bw!=='string'?FREI:bw==='nature'&&typeof B.anlageBoden(z,X,Y,C,0)!=='string'?BAUM:SPERR}}      // SB7: Baum (nicht Fels) = BAUM
  M.set(kk,a);return a}}
// Breitensuche mit Kosten 0/1 (Eimer je Kosten). kosten(X,Y) → 0, 1 oder −1 (gesperrt); ziel(X,Y) → true. Gibt die Feldliste [X,Y,…] vom Start bis zum Ziel oder null.
function suche(starts,kosten,ziel){var D=new Map(),V=new Map(),L=new Map(),E=[[]],n=0,i,s;
 for(i=0;i<starts.length;i++){var X=um(starts[i][0]),Y=starts[i][1],c=kosten(X,Y),kk=Y*WX+X;if(c<0||D.has(kk))continue;D.set(kk,c);L.set(kk,1);V.set(kk,-1);(E[c]||(E[c]=[])).push(X,Y)}
 for(var d=0;d<E.length;d++){var Q_=E[d];if(!Q_)continue;
  for(i=0;i<Q_.length;i+=2){var x=Q_[i],y=Q_[i+1],kx=y*WX+x;if(D.get(kx)!==d)continue;
   if(ziel(x,y,kx,V)){var R=[],c2=kx;while(c2>=0){R.unshift(c2%WX,Math.floor(c2/WX));c2=V.get(c2)}return R}
   if(++n>MAX_BESUCH)return null;var l=L.get(kx);if(l>=MAX_LANG)continue;
   for(s=0;s<4;s++){var nx=um(x+DX[s]),ny=y+DY[s],nk=ny*WX+nx,cc=kosten(nx,ny);if(cc<0)continue;var nd=d+cc;if(D.has(nk)&&D.get(nk)<=nd)continue;
    D.set(nk,nd);V.set(nk,kx);L.set(nk,l+1);(E[nd]||(E[nd]=[])).push(nx,ny)}}}
 return null}
function nachbar(X,Y,h){return h&&Math.abs(rel(X,h[0]))+Math.abs(Y-h[1])===1}
function neben(f,X,Y,code){for(var s=0;s<4;s++)if(f(X+DX[s],Y+DY[s])===code)return true;return false}
// Regel wie attraktion.js torRegel (N12cb), für die Probe mit den geplanten Feldern
function regel(A){return{id:A.id,art:'attraktion',zugang:'tor',w:A.w,h:A.h,seite:'s',breite:2,haeuschen:true,schlange:true,reserve:0,liefer:null,anstehen:0,
 tor:{ein:A.tor.ein,aus:A.tor.aus},ausbau:null,schlangeMax:ATT().MAX_SCHLANGE,anlage:null}}
function probe(z,rec,f,E,U){var R=GRG(),A=ATT().ANLAGEN[rec.typ];if(!A.ap)A.ap=R.plan(regel(A),0,0,0);
 function feld(i,j){var X=um(rec.x+i),Y=rec.y+j;if(ATT().innen(rec,X,Y))return R.FREI;var a=f(X,Y);return a===Q?R.SCHLANGE:a===W||a===DW?R.WEG:R.FREI}      // SB18: Dienstweg zählt für die Regel wie attraktion.js
 function lok(h){return h?[rel(h[0],rec.x),h[1]-rec.y]:null}
 var e=R.pruefen(A.ap,feld,{ein:lok(E||rec.ein),aus:lok(U||rec.aus)});return e.fehler.map(function(x){return x.grund})}
// Gerade Stücke aus neuen Feldern (Pfadreihenfolge) als Rechtecke für bauWeg
function stuecke(F){var S=[],i=0;while(i<F.length){var x0=F[i],y0=F[i+1],j=i+2,ax=-1;
  while(j<F.length){var dx=rel(F[j],F[j-2]),dy=F[j+1]-F[j-1],a=dy===0&&Math.abs(dx)===1?0:dx===0&&Math.abs(dy)===1?1:-1;if(a<0||(ax>=0&&a!==ax))break;ax=a;j+=2}
  var mn=0,mx=0,my=y0,My=y0;for(var q=i;q<j;q+=2){var r=rel(F[q],x0);if(r<mn)mn=r;if(r>mx)mx=r;if(F[q+1]<my)my=F[q+1];if(F[q+1]>My)My=F[q+1]}
  S.push({x:um(x0+mn),y:my,w:mx-mn+1,h:My-my+1});i=j}
 return S}
// ── SB7: Liegt das Häuschen hinter einem Weg (Schlange darf keinen Weg kreuzen) oder eingesperrt, sucht der Plan von der Tür aus das nächste Feld, an dem ein
// Häuschen nach den Regeln von arenaHaus stehen darf (an der Straße, nicht vor dem Tor, Boden, Höhe), und versetzt es dorthin (kostenlos wie von Hand).
// Gesucht wird wie die Schlange bzw. der Weg selbst; das Häuschen kommt neben das letzte Feld, nie auf ein Feld der Kette oder ein geplantes Feld.
function aufKette(V,kx,nk){var c=kx;while(c>=0){if(c===nk)return true;c=V.get(c)}return false}
function hausPlatz(z,rec,art,f,P,anders,min,frei){return function(X,Y,kx,V){if(min){var n=0,c=kx;while(c>=0){n++;c=V.get(c)}if(n<min)return false}for(var s=0;s<4;s++){var nx=um(X+DX[s]),ny=Y+DY[s],nk=k(nx,ny);
  if(f(nx,ny)!==FREI||P.has(nk)||aufKette(V,kx,nk)||(anders&&(SB26?Math.abs(rel(nx,anders[0]))<=1&&Math.abs(ny-anders[1])<=1:anders[0]===nx&&anders[1]===ny)))continue;      // SB26: nicht neben das andere Häuschen (auch das schon versetzte)
  if(SB18&&!frei&&!besucherNeben(f,P,nx,ny))continue;      // SB18: nicht nur an einem Dienstweg
  var h=ATT().hausPruefen(z,rec,art,nx,ny,frei);if(h.ok){V.platz=[h.x,h.y,h.seite,frei?1:0];return true}}return false}}
function besucherNeben(f,P,X,Y){for(var s=0;s<4;s++){var nx=um(X+DX[s]),ny=Y+DY[s];if(f(nx,ny)===W&&!P.has(k(nx,ny)))return true}return false}
function umsuche1(starts,kosten,ziel){var V0=null,L=suche(starts,kosten,function(X,Y,kx,V){V0=V;return ziel(X,Y,kx,V)});return L&&V0&&V0.platz?{L:L,h:V0.platz}:null}
// Schlange möglichst mit MIN_Q Feldern (sonst stauen sich die Zuschauer schon am Häuschen), sonst die kürzeste; Weg vom Tor immer der kürzeste. frei (nur im
// zweiten Durchgang, Weg vom Tor schon geplant): Häuschen auch auf freiem Land, den Weg zum Netz plant Teil 3 mit (er darf am geplanten Weg vom Tor entlanglaufen).
function umsuche(starts,kosten,platz,min,frei){return(min&&umsuche1(starts,kosten,platz(min,0)))||umsuche1(starts,kosten,platz(0,0))||
 (frei&&min&&umsuche1(starts,kosten,platz(min,1)))||(frei&&umsuche1(starts,kosten,platz(0,1)))||null}
function hash(s){var h=0x811c9dc5;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return('0000000'+(h>>>0).toString(16)).slice(-8)}
// ── Plan: {grund, teile:[{zweck,art,felder (neu),alle}], fehlt:[zweck], neu, kosten, gold, sig, gruen, auto} oder {fehler} ──
function plan1(z,vorn){var rec=anlage(z);if(!rec)return{fehler:'unplaced'};if(!rec.m||!ATT().ANLAGEN[rec.typ].tor)return{fehler:'old_layout'};
 if(!z.wg||!z.wg.ans)return{fehler:'no_world'};ATT().zustand(z,rec);
 if(rec.offen)return{fehler:'open'};if(!rec.ein)return{fehler:'no_entrance'};if(!rec.aus)return{fehler:'no_exit'};
 var P=new Map(),f=arten(z,P,SB18),tv=ATT().torVor(rec),ev=tv[0],av=tv[1],ek=k(ev[0],ev[1]),ak=k(av[0],av[1]),T=[],fehlt=[],HS=[],ein=rec.ein,aus=rec.aus,vorher=probe(z,rec,f);
 function merk(zweck,art,L,code){var N=[],Bm=[];for(var i=0;i<L.length;i+=2){var a=f(L[i],L[i+1]);if(a===FREI||a===BAUM)N.push(L[i],L[i+1]);if(a===BAUM)Bm.push(L[i],L[i+1]);P.set(k(L[i],L[i+1]),code)}T.push({zweck:zweck,art:art,felder:N,alle:L,baum:Bm})}
 function s1(){
 // 1. Schlange: vom Feld vor Tür IN über Queue Path oder freies Land bis an das Eingangshäuschen (nie über normale Wege, nie vor Tür OUT)
 if(vorher.indexOf('no_queue_to_gate')>=0){var L1=f(ev[0],ev[1])===W?null:suche([ev],function(X,Y){var kk=k(X,Y);if(kk===ak)return -1;var a=f(X,Y);return a===Q?0:fk(a)},function(X,Y){return nachbar(X,Y,ein)});
  var kq=function(X,Y){var kk=k(X,Y);if(kk===ak)return -1;var a=f(X,Y);return a===Q?0:fk(a)};
  if(!L1&&SB7&&f(ev[0],ev[1])!==W){var u1=umsuche([ev],kq,function(m,fr){return hausPlatz(z,rec,'ein',f,P,aus,m,fr)},MIN_Q,vorn);if(u1){L1=u1.L;ein=u1.h;HS.push({art:'ein',x:ein[0],y:ein[1],seite:ein[2],frei:ein[3]|0});P.set(k(ein[0],ein[1]),SPERR)}}
  if(L1)merk('queue',Q_ART,L1,Q);else fehlt.push(SB7&&f(ev[0],ev[1])===W?'gate_on_path':'queue')}
 }
 function s2(){
 // 2. Weg vom Tor: vom Feld vor Tür OUT über normalen Weg oder freies Land bis an das Ausgangshäuschen (nie über die Schlange, nie vor Tür IN)
 if(vorher.indexOf('no_path_from_gate')>=0){var L2=f(av[0],av[1])===Q?null:suche([av],function(X,Y){var kk=k(X,Y);if(kk===ek)return -1;var a=f(X,Y);return a===W?0:fk(a)},function(X,Y){return nachbar(X,Y,aus)});
  if(!L2&&SB7&&f(av[0],av[1])!==Q){var u2=umsuche([av],function(X,Y){var kk=k(X,Y);if(kk===ek)return -1;var a=f(X,Y);return a===W?0:fk(a)},function(m){return hausPlatz(z,rec,'aus',f,P,ein,m,0)},0);
   if(u2){L2=u2.L;aus=u2.h;HS.push({art:'aus',x:aus[0],y:aus[1],seite:aus[2]});P.set(k(aus[0],aus[1]),SPERR)}}
  if(L2)merk('exit',WEG_ART,L2,W);else fehlt.push('exit')}
 }
 if(vorn){s2();s1()}else{s1();s2()}      // SB7: vorn = erst der Weg vom Tor, dann die Schlange (sonst schließt die Schlange Tür OUT ein)
 // 3. Häuschen an die Straße: vom Häuschen bis an das vorhandene Wegnetz (geplante Wege dieses Plans zählen als Weg, aber nicht als Netz)
 [['ein',ein],['aus',aus]].forEach(function(h){var H=h[1],netz=function(X,Y){return f(X,Y)===W&&!P.has(k(X,Y))};
  for(var s=0;s<4;s++)if(netz(H[0]+DX[s],H[1]+DY[s]))return;
  var st=[];for(s=0;s<4;s++)st.push([H[0]+DX[s],H[1]+DY[s]]);
  var L3=suche(st,function(X,Y){var kk=k(X,Y);if(kk===ek)return -1;var a=f(X,Y);return P.get(kk)===W?0:fk(a)},function(X,Y){for(var s=0;s<4;s++){var nx=X+DX[s],ny=Y+DY[s];if(netz(nx,ny)&&!(nx===H[0]&&ny===H[1]))return true}return false});
  if(L3){var neu_=[];for(var i=0;i<L3.length;i+=2)if(P.get(k(L3[i],L3[i+1]))!==W)neu_.push(L3[i],L3[i+1]);if(neu_.length)merk('street_'+h[0],WEG_ART,neu_,W)}else fehlt.push('street_'+h[0])});
 var nach=probe(z,rec,f,ein,aus),kosten=0,neu=0,seg=0,grund='',B=BAU();
 var baeume=0;T.forEach(function(t){t.st=stuecke(t.felder);seg+=t.st.length;neu+=t.felder.length/2;t.kosten=t.baum.length/2*(B.PREIS+RODEN);baeume+=t.baum.length/2;
  var BS=new Set();for(var i=0;i<t.baum.length;i+=2)BS.add(k(t.baum[i],t.baum[i+1]));var ohne=[];for(i=0;i<t.felder.length;i+=2)if(!BS.has(k(t.felder[i],t.felder[i+1])))ohne.push(t.felder[i],t.felder[i+1]);      // SB7: Bäume einzeln bepreist
  stuecke(ohne).forEach(function(r){var w={x:r.x,y:r.y,w:r.w,h:r.h,art:t.art};if(t.art===WEG_ART)w.klasse=WEG_KL;var e=B.pruefenWeg(z,w);if(!e.ok&&e.grund!=='no_gold'&&!grund)grund=e.grund;t.kosten+=e.kosten|0});kosten+=t.kosten});
 var g=z.ges,auto=g&&!g.anl?1:0,sig=hash(T.map(function(t){return t.zweck+':'+t.felder.join(',')}).join('|')+HS.map(function(h){return '|'+h.art+'@'+h.x+','+h.y}).join(''));
 return{grund:rec.grund,vorher:vorher,nach:nach,teile:T,fehlt:fehlt,haus:HS,neu:neu,stuecke:seg,baeume:baeume,roden:RODEN,kosten:kosten,gold:z.bau?z.bau.gold:B.START_GOLD,sig:sig,gruen:!nach.length&&!grund,bad:grund,auto:auto}}
// SB7: erst Schlange, dann Weg vom Tor; fehlt dabei etwas, zweiter Durchgang mit dem Weg vom Tor zuerst (Häuschen dann auch auf freiem Land). Der vollständigere gewinnt.
function plan(z){var a=plan1(z,false);if(!SB7||a.fehler||(a.gruen&&!a.fehlt.length))return a;var b=plan1(z,true);
 if(b.fehler)return a;if(b.gruen&&!a.gruen)return b;if(b.fehlt.length<a.fehlt.length)return b;return a}
// ── Befehl anBauen {sig}: neu rechnen, mit der gezeigten Kennung vergleichen, Gold und Baustellen prüfen, Stück für Stück bauWeg (Baustellen wie von Hand) ──
var ARTEN={anBauen:function(w){return !!w&&typeof w==='object'&&typeof w.sig==='string'&&/^[0-9a-f]{8}$/.test(w.sig)}};
function bauen(z,w,nr,meld){if(AUS){meld(z,nr,'off');return}if(!z.bau)z.bau=BAU().neu();var p=plan(z),B=BAU(),b=z.bau;
 if(p.fehler){meld(z,nr,p.fehler,{an:1});return}
 if(p.sig!==w.sig){meld(z,nr,'changed',{an:1});return}
 if(!p.neu&&!(p.haus&&p.haus.length)){meld(z,nr,'nothing',{an:1});return}
 if(p.bad){meld(z,nr,p.bad,{an:1});return}
 if(p.kosten>b.gold){meld(z,nr,'no_gold',{an:1,kosten:p.kosten});return}
 if(b.auf.length+p.stuecke>B.MAX_BAUSTELLEN){meld(z,nr,'too_many_sites',{an:1});return}
 var n=0,k_=0,fehler='',ar=z.gla&&z.gla.ar,nr0=b.nr;      // SB25: nr0 = erste Baustelle dieses Anschlusses
 for(var h=0;p.haus&&h<p.haus.length&&!fehler;h++){var H=p.haus[h],hw={art:H.art,x:H.x,y:H.y};if(!H.frei)ARN().befehl(z,'arenaHaus',hw);else if(ar&&ar.anl&&!ATT().hausSetzen(z,ar.anl,H.art,H.x,H.y,1)&&H.art==='ein'){ar.ax=H.x;ar.ay=H.y}      // frei: Weg zum Netz kommt mit (Sammelpunkt wie arena.js sammel)
  var q=ar&&ar.anl&&ar.anl[H.art];      // SB7: Häuschen zuerst versetzen
  if(!q||q[0]!==H.x||q[1]!==H.y)fehler='house';else if(z.ges&&!p.auto)GES().merk(z,'arenaHaus',hw)}
 if(fehler){meld(z,nr,fehler,{an:1});return}
 for(var i=0;i<p.teile.length&&!fehler;i++){var t=p.teile[i],tb=t.baum||[];for(var j=0;j<tb.length;j+=2)B.stumpf(z,tb[j],tb[j+1],1);if(tb.length){b.gold-=tb.length/2*RODEN;k_+=tb.length/2*RODEN}      // SB7: Bäume im Weg fällen (Holz verbrannt), dann bauen wie von Hand
  for(var j=0;j<t.st.length;j++){var r=t.st[j],x={x:r.x,y:r.y,w:r.w,h:r.h,art:t.art};if(t.art===WEG_ART)x.klasse=WEG_KL;if(p.auto)x.auto=1;
  var g0=b.gold,e=B.befehl(z,'bauWeg',x,-1);if(e){fehler=e;break}k_+=g0-b.gold;n+=r.w*r.h;if(z.ges)GES().merk(z,'bauWeg',x)}}
 if(ar&&n&&b.nr>nr0&&(!w||w.ziel==null))ar.anb=[nr0,b.nr];      // SB25: arena.js rückt den Kampftermin weiter, solange diese Baustellen offen sind
 meld(z,nr,fehler?(n?'partial':fehler):'',{an:1,kosten:k_,felder:n,auto:p.auto,haus:p.haus?p.haus.length:0})}
// ── Anfrage „anschluss“ aus dem Spiel (nur Weltkern, ändert nichts) ──
function anfrage(z,d){var m;try{m=AUS?{aus:true}:plan(z)}catch(e){m={fehler:'error'}}
 if(m.teile)m.teile=m.teile.map(function(t){return{zweck:t.zweck,art:t.art,felder:t.felder,alle:t.alle,kosten:t.kosten,b:BYTE[t.art]}});
 m.art='anschluss';m.id=d.id;self.postMessage(m)}
// ── SB10: Gebäude mit Tür (bisher Lupanar, Ziel 'lup' = z.lup, 8 × 8): offen, sobald ein fertiger normaler Weg oder eine Weltstraße an einer Wand liegt (lupanarpark.js offen).
// Fehlt er, rechnet planTuer den kürzesten normalen Weg (Kiesweg) von einem freien Feld an der Wand bis an das vorhandene Wegnetz (Queue Path zählt nicht), gleiche
// Suche, Preise und Geistervorschau wie oben. Anfrage „anschluss“ und Befehl anBauen mit {ziel:'lup'}; ohne ziel bleibt alles wie N12gb. Notausschalter ?sb10=0.
var TUER_AUS=!!(root.location&&/[?&]sb10=0/.test(root.location.search||''));
var TUER={lup:function(z){var L=z.lup;return L&&L.stufe&&L.x>=0?{x:L.x,y:L.y,w:8,h:8}:null}};
function tuerOk(ziel){return typeof ziel==='string'&&Object.prototype.hasOwnProperty.call(TUER,ziel)}
function planTuer(z,ziel){var r=tuerOk(ziel)?TUER[ziel](z):null;if(!r)return{fehler:'no_building'};if(!z.wg||!z.wg.ans)return{fehler:'no_world'};
 var B=BAU(),C=new Map(),P=new Map(),f=arten(z,P),R=[],i,t,T=[],fehlt=[];
 for(i=0;i<r.w;i++)R.push([um(r.x+i),r.y-1],[um(r.x+i),r.y+r.h]);for(i=0;i<r.h;i++)R.push([um(r.x-1),r.y+i],[um(r.x+r.w),r.y+i]);
 for(i=0;i<R.length;i++){t=B.wegTyp(z,R[i][0],R[i][1],C);if((t>=1&&t<=4)||t>10)return{fehler:'open'}}
 var L=suche(R,function(X,Y){var a=f(X,Y);return a===W?0:a===FREI?1:-1},function(X,Y){return f(X,Y)===W});
 if(L){var N=[];for(i=0;i<L.length;i+=2)if(f(L[i],L[i+1])===FREI)N.push(L[i],L[i+1]);T.push({zweck:'door',art:WEG_ART,felder:N,alle:L})}else fehlt.push('door');
 var kosten=0,neu=0,seg=0,grund='';
 T.forEach(function(t){t.st=stuecke(t.felder);seg+=t.st.length;neu+=t.felder.length/2;t.kosten=0;
  t.st.forEach(function(q){var e=B.pruefenWeg(z,{x:q.x,y:q.y,w:q.w,h:q.h,art:t.art,klasse:WEG_KL});if(!e.ok&&e.grund!=='no_gold'&&!grund)grund=e.grund;t.kosten+=e.kosten|0});kosten+=t.kosten});
 var sig=hash('tuer:'+ziel+':'+r.x+','+r.y+'|'+T.map(function(t){return t.zweck+':'+t.felder.join(',')}).join('|'));
 return{ziel:ziel,grund:'closed',vorher:['no_path'],nach:L?[]:['no_path'],teile:T,fehlt:fehlt,neu:neu,stuecke:seg,kosten:kosten,gold:z.bau?z.bau.gold:B.START_GOLD,sig:sig,gruen:!!L&&!grund,bad:grund,auto:0}}
var bauenAnlage=bauen,anfrageAnlage=anfrage;
bauen=function(z,w,nr,meld){if(!w||w.ziel==null)return bauenAnlage(z,w,nr,meld);if(TUER_AUS||AUS){meld(z,nr,'off',{an:1});return}if(!tuerOk(w.ziel)){meld(z,nr,'no_building',{an:1});return}
 var orig=plan;plan=function(z2){return planTuer(z2,w.ziel)};try{bauenAnlage(z,w,nr,meld)}finally{plan=orig}};
anfrage=function(z,d){if(!d||d.ziel==null)return anfrageAnlage(z,d);var orig=plan;plan=function(z2){return TUER_AUS?{aus:true}:planTuer(z2,d.ziel)};try{anfrageAnlage(z,d)}finally{plan=orig}};
// ── N12gbbbb: Bude bzw. Betriebsgebäude des Komplettbaus nach dem Versetzen ohne Weg an Theke/Tür (kbversetzen.js Hinweis counter_not_on_path / door_blocked):
// kürzester Kiesweg von den Feldern vor Theke bzw. Tür (gebaeuderegeln.js plan vor, Bude 2 Felder, Tür 1) bis ans Wegnetz, gleiche Suche, Preise, Geist und anBauen
// wie SB10, Ziel 'kb:<id>'. Die Felder vor der Theke müssen frei, Baum (wird gefällt wie SB7) oder schon Weg sein (sonst front_blocked), Queue Path davor = stall_has_queue. Notausschalter ?n12gbbbb=0.
var KB_AUS=!!(root.location&&/[?&]n12gbbbb=0/.test(root.location.search||''));
function KBV(){return root.AT3KBVERSETZ||(typeof module!=='undefined'&&module.exports?require('./kbversetzen.js'):null)}
function kbId(ziel){var m=typeof ziel==='string'&&/^kb:([a-z0-9-]{1,40})$/.exec(ziel);return m?m[1]:null}
function planKb(z,ziel){if(KB_AUS)return{aus:true};var id=kbId(ziel),kb=z.kb,b=null,i;if(kb&&kb.stufe)for(i=0;i<kb.bauten.length;i++)if(kb.bauten[i].id===id)b=kb.bauten[i];
 if(!b||!b.fertig||(b.art!=='bude'&&b.art!=='tuer'))return{fehler:'no_building'};if(!z.wg||!z.wg.ans)return{fehler:'no_world'};
 var B=BAU(),C=new Map(),P=new Map(),f=arten(z,P),X0=um(kb.x0+b.x),Y0=kb.y0+b.y,V=GRG().plan(KBV().regel(b),X0,Y0,b.dreh).vor,N=[],T=[],fehlt=[],offen=true,t;
 for(i=0;i<V.length;i++){var vx=um(V[i][0]),vy=V[i][1];t=B.wegTyp(z,vx,vy,C);if(t===5)return{fehler:'stall_has_queue'};if((t>=1&&t<=4)||t>10)continue;offen=false;
  if(fk(f(vx,vy))<0)return{fehler:'front_blocked'};N.push(vx,vy)}      // frei oder Baum (SB7: wird gefällt), Fels/Bauwerk/Hang = front_blocked
 if(offen)return{fehler:'open'};
 var L=suche(V,function(X,Y){var a=f(X,Y);return a===W?0:fk(a)},function(X,Y){return f(X,Y)===W});
 if(L){var S=new Set(),F=[],Bm=[],A=L.concat(N);for(i=0;i<A.length;i+=2){var kk=A[i+1]*WX+A[i],a=f(A[i],A[i+1]);if(S.has(kk)||(a!==FREI&&a!==BAUM))continue;S.add(kk);F.push(A[i],A[i+1]);if(a===BAUM)Bm.push(A[i],A[i+1])}
  T.push({zweck:b.art==='bude'?'counter':'kbdoor',art:WEG_ART,felder:F,alle:A,baum:Bm})}else fehlt.push(b.art==='bude'?'counter':'kbdoor');
 var kosten=0,neu=0,seg=0,grund='',baeume=0;      // Bäume einzeln bepreist wie SB7, der Rest wie bau.js pruefenWeg
 T.forEach(function(t){t.st=stuecke(t.felder);seg+=t.st.length;neu+=t.felder.length/2;t.kosten=t.baum.length/2*(B.PREIS+RODEN);baeume+=t.baum.length/2;
  var BS=new Set();for(var i=0;i<t.baum.length;i+=2)BS.add(k(t.baum[i],t.baum[i+1]));var ohne=[];for(i=0;i<t.felder.length;i+=2)if(!BS.has(k(t.felder[i],t.felder[i+1])))ohne.push(t.felder[i],t.felder[i+1]);
  stuecke(ohne).forEach(function(q){var e=B.pruefenWeg(z,{x:q.x,y:q.y,w:q.w,h:q.h,art:t.art,klasse:WEG_KL});if(!e.ok&&e.grund!=='no_gold'&&!grund)grund=e.grund;t.kosten+=e.kosten|0});kosten+=t.kosten});
 var hin=b.art==='bude'?'counter_not_on_path':'door_blocked';
 var sig=hash('kb:'+id+':'+X0+','+Y0+','+b.dreh+'|'+T.map(function(t){return t.zweck+':'+t.felder.join(',')}).join('|'));
 return{ziel:ziel,grund:'closed',vorher:[hin],nach:L?[]:[hin],teile:T,fehlt:fehlt,neu:neu,stuecke:seg,baeume:baeume,roden:RODEN,kosten:kosten,gold:z.bau?z.bau.gold:B.START_GOLD,sig:sig,gruen:!!L&&!grund,bad:grund,auto:0}}
var planTuer0=planTuer,tuerOk0=tuerOk;
tuerOk=function(ziel){return kbId(ziel)?!KB_AUS:tuerOk0(ziel)};
planTuer=function(z,ziel){return kbId(ziel)?planKb(z,ziel):planTuer0(z,ziel)};
var AN={sb7:function(v){SB7=!!v},sb18:function(v){SB18=!!v},sb26:function(v){SB26=!!v},GRUENDE:GRUENDE,planTuer:planTuer,planKb:planKb,TUER:TUER,ARTEN:ARTEN,BYTE:BYTE,MAX_BESUCH:MAX_BESUCH,MAX_LANG:MAX_LANG,plan:plan,bauen:bauen,anfrage:anfrage,stuecke:stuecke,an:function(v){AUS=!v}};
if(typeof module!=='undefined'&&module.exports)module.exports=AN;else root.AT3ANSCHLUSS=AN;
})(typeof self!=='undefined'?self:this);
