// WAS DIE DATEI TUT: Anschlüsse vorschlagen (Schritt N12gb, Teil gba; Fahrplan Regel 20) im Weltkern von Arena Theory 3.0: Ist die Anlage im Tormodus zu, weil
// die Schlange zum Tor fehlt (no_queue_to_gate), der Weg vom Tor zum Ausgangshäuschen fehlt (no_path_from_gate) oder ein Häuschen nicht an der Straße steht
// (house_not_at_street), rechnet plan() den kürzesten Anschluss: Queue Path vom Feld vor Tür IN bis an das Eingangshäuschen, normaler Weg vom Feld vor Tür OUT
// bis an das Ausgangshäuschen, normaler Weg vom Häuschen bis an das vorhandene Wegnetz (gebauter Weg oder Weltstraße). Vorhandene passende Wege werden
// mitbenutzt (kostenlos), neue Felder kosten wie ein gebauter Weg (bau.js pruefenWeg, Rampen eingerechnet). Anfrage „anschluss“ (ändert nichts) liefert den Plan für
// die Geistervorschau (anschlussvorschlag.js); erst Befehl anBauen {sig} baut ihn, nachdem er im Weltkern neu gerechnet und mit der gezeigten Kennung verglichen
// wurde (sonst „changed“, das Spiel zeigt den neuen Plan). Empfehlung ohne Rückfrage: gebaut wird als eigene Gestaltung des Spielers (geschützt wie ein von Hand
// gebauter Weg), außer die Anlage ist an den Verwalter zurückgegeben (dann auto:1). Normaler Weg = Kiesweg, Klasse Nebenweg; Schlange = Queue Path.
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
var AUS=!!(root.location&&/[?&]n12gb=0/.test(root.location.search||''));
var ST=64, WX=ST*9600, WY=ST*4800, DX=[0,-1,0,1], DY=[-1,0,1,0], MAX_BESUCH=6144, MAX_LANG=64;
var FREI=0, W=1, Q=2, SPERR=3;
var WEG_ART='kiesweg', WEG_KL='nebenweg', Q_ART='warteweg', BYTE={kiesweg:2|(2<<6),warteweg:5};
var GRUENDE={no_queue_to_gate:1,no_path_from_gate:1,house_not_at_street:1};
function um(X){return X<0?X+WX:X>=WX?X-WX:X}
function rel(X,x0){var d=X-x0;if(d<-WX/2)d+=WX;else if(d>WX/2)d-=WX;return d}
function k(X,Y){return Y*WX+um(X)}
function anlage(z){var r=z&&z.gla&&z.gla.ar;return r&&r.anl&&r.anl.x>=0?r.anl:null}
// Feldart für die Suche: P = geplante Felder (Schlüssel → W/Q), sonst Bauwerk/Wegschicht/Weltstraße/Boden der Welt
function arten(z,P){var C=new Map(),B=BAU(),M=new Map();
 return function(X,Y){X=um(X);if(Y<0||Y>=WY-1)return SPERR;var kk=Y*WX+X,p=P.get(kk);if(p)return p;if(M.has(kk))return M.get(kk);var a;
  if(B.feld(z,X,Y))a=SPERR;else{var v=B.wegAt(z,X,Y);if(v)a=(v&7)===5?Q:W;else if(B.wegTyp(z,X,Y,C)>10)a=W;else a=typeof B.bodenWeg(z,X,Y,C)==='string'?SPERR:FREI}
  M.set(kk,a);return a}}
// Breitensuche mit Kosten 0/1 (Eimer je Kosten). kosten(X,Y) → 0, 1 oder −1 (gesperrt); ziel(X,Y) → true. Gibt die Feldliste [X,Y,…] vom Start bis zum Ziel oder null.
function suche(starts,kosten,ziel){var D=new Map(),V=new Map(),L=new Map(),E=[[]],n=0,i,s;
 for(i=0;i<starts.length;i++){var X=um(starts[i][0]),Y=starts[i][1],c=kosten(X,Y),kk=Y*WX+X;if(c<0||D.has(kk))continue;D.set(kk,c);L.set(kk,1);V.set(kk,-1);(E[c]||(E[c]=[])).push(X,Y)}
 for(var d=0;d<E.length;d++){var Q_=E[d];if(!Q_)continue;
  for(i=0;i<Q_.length;i+=2){var x=Q_[i],y=Q_[i+1],kx=y*WX+x;if(D.get(kx)!==d)continue;
   if(ziel(x,y)){var R=[],c2=kx;while(c2>=0){R.unshift(c2%WX,Math.floor(c2/WX));c2=V.get(c2)}return R}
   if(++n>MAX_BESUCH)return null;var l=L.get(kx);if(l>=MAX_LANG)continue;
   for(s=0;s<4;s++){var nx=um(x+DX[s]),ny=y+DY[s],nk=ny*WX+nx,cc=kosten(nx,ny);if(cc<0)continue;var nd=d+cc;if(D.has(nk)&&D.get(nk)<=nd)continue;
    D.set(nk,nd);V.set(nk,kx);L.set(nk,l+1);(E[nd]||(E[nd]=[])).push(nx,ny)}}}
 return null}
function nachbar(X,Y,h){return h&&Math.abs(rel(X,h[0]))+Math.abs(Y-h[1])===1}
function neben(f,X,Y,code){for(var s=0;s<4;s++)if(f(X+DX[s],Y+DY[s])===code)return true;return false}
// Regel wie attraktion.js torRegel (N12cb), für die Probe mit den geplanten Feldern
function regel(A){return{id:A.id,art:'attraktion',zugang:'tor',w:A.w,h:A.h,seite:'s',breite:2,haeuschen:true,schlange:true,reserve:0,liefer:null,anstehen:0,
 tor:{ein:A.tor.ein,aus:A.tor.aus},ausbau:null,schlangeMax:ATT().MAX_SCHLANGE,anlage:null}}
function probe(z,rec,f){var R=GRG(),A=ATT().ANLAGEN[rec.typ];if(!A.ap)A.ap=R.plan(regel(A),0,0,0);
 function feld(i,j){var X=um(rec.x+i),Y=rec.y+j;if(ATT().innen(rec,X,Y))return R.FREI;var a=f(X,Y);return a===Q?R.SCHLANGE:a===W?R.WEG:R.FREI}
 function lok(h){return h?[rel(h[0],rec.x),h[1]-rec.y]:null}
 var e=R.pruefen(A.ap,feld,{ein:lok(rec.ein),aus:lok(rec.aus)});return e.fehler.map(function(x){return x.grund})}
// Gerade Stücke aus neuen Feldern (Pfadreihenfolge) als Rechtecke für bauWeg
function stuecke(F){var S=[],i=0;while(i<F.length){var x0=F[i],y0=F[i+1],j=i+2,ax=-1;
  while(j<F.length){var dx=rel(F[j],F[j-2]),dy=F[j+1]-F[j-1],a=dy===0&&Math.abs(dx)===1?0:dx===0&&Math.abs(dy)===1?1:-1;if(a<0||(ax>=0&&a!==ax))break;ax=a;j+=2}
  var mn=0,mx=0,my=y0,My=y0;for(var q=i;q<j;q+=2){var r=rel(F[q],x0);if(r<mn)mn=r;if(r>mx)mx=r;if(F[q+1]<my)my=F[q+1];if(F[q+1]>My)My=F[q+1]}
  S.push({x:um(x0+mn),y:my,w:mx-mn+1,h:My-my+1});i=j}
 return S}
function hash(s){var h=0x811c9dc5;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return('0000000'+(h>>>0).toString(16)).slice(-8)}
// ── Plan: {grund, teile:[{zweck,art,felder (neu),alle}], fehlt:[zweck], neu, kosten, gold, sig, gruen, auto} oder {fehler} ──
function plan(z){var rec=anlage(z);if(!rec)return{fehler:'unplaced'};if(!rec.m||!ATT().ANLAGEN[rec.typ].tor)return{fehler:'old_layout'};
 if(!z.wg||!z.wg.ans)return{fehler:'no_world'};ATT().zustand(z,rec);
 if(rec.offen)return{fehler:'open'};if(!rec.ein)return{fehler:'no_entrance'};if(!rec.aus)return{fehler:'no_exit'};
 var P=new Map(),f=arten(z,P),tv=ATT().torVor(rec),ev=tv[0],av=tv[1],ek=k(ev[0],ev[1]),ak=k(av[0],av[1]),T=[],fehlt=[],ein=rec.ein,aus=rec.aus,vorher=probe(z,rec,f);
 function merk(zweck,art,L,code){var N=[];for(var i=0;i<L.length;i+=2){if(f(L[i],L[i+1])===FREI)N.push(L[i],L[i+1]);P.set(k(L[i],L[i+1]),code)}T.push({zweck:zweck,art:art,felder:N,alle:L})}
 // 1. Schlange: vom Feld vor Tür IN über Queue Path oder freies Land bis an das Eingangshäuschen (nie über normale Wege, nie vor Tür OUT)
 if(vorher.indexOf('no_queue_to_gate')>=0){var L1=f(ev[0],ev[1])===W?null:suche([ev],function(X,Y){var kk=k(X,Y);if(kk===ak)return -1;var a=f(X,Y);return a===Q?0:a===FREI?1:-1},function(X,Y){return nachbar(X,Y,ein)});
  if(L1)merk('queue',Q_ART,L1,Q);else fehlt.push('queue')}
 // 2. Weg vom Tor: vom Feld vor Tür OUT über normalen Weg oder freies Land bis an das Ausgangshäuschen (nie über die Schlange, nie vor Tür IN)
 if(vorher.indexOf('no_path_from_gate')>=0){var L2=f(av[0],av[1])===Q?null:suche([av],function(X,Y){var kk=k(X,Y);if(kk===ek)return -1;var a=f(X,Y);return a===W?0:a===FREI?1:-1},function(X,Y){return nachbar(X,Y,aus)});
  if(L2)merk('exit',WEG_ART,L2,W);else fehlt.push('exit')}
 // 3. Häuschen an die Straße: vom Häuschen bis an das vorhandene Wegnetz (geplante Wege dieses Plans zählen als Weg, aber nicht als Netz)
 [['ein',ein],['aus',aus]].forEach(function(h){var H=h[1],netz=function(X,Y){return f(X,Y)===W&&!P.has(k(X,Y))};
  for(var s=0;s<4;s++)if(netz(H[0]+DX[s],H[1]+DY[s]))return;
  var st=[];for(s=0;s<4;s++)st.push([H[0]+DX[s],H[1]+DY[s]]);
  var L3=suche(st,function(X,Y){var kk=k(X,Y);if(kk===ek)return -1;var a=f(X,Y);return P.get(kk)===W?0:a===FREI?1:-1},function(X,Y){for(var s=0;s<4;s++){var nx=X+DX[s],ny=Y+DY[s];if(netz(nx,ny)&&!(nx===H[0]&&ny===H[1]))return true}return false});
  if(L3){var neu_=[];for(var i=0;i<L3.length;i+=2)if(P.get(k(L3[i],L3[i+1]))!==W)neu_.push(L3[i],L3[i+1]);if(neu_.length)merk('street_'+h[0],WEG_ART,neu_,W)}else fehlt.push('street_'+h[0])});
 var nach=probe(z,rec,f),kosten=0,neu=0,seg=0,grund='',B=BAU();
 T.forEach(function(t){t.st=stuecke(t.felder);seg+=t.st.length;neu+=t.felder.length/2;t.kosten=0;
  t.st.forEach(function(r){var w={x:r.x,y:r.y,w:r.w,h:r.h,art:t.art};if(t.art===WEG_ART)w.klasse=WEG_KL;var e=B.pruefenWeg(z,w);if(!e.ok&&e.grund!=='no_gold'&&!grund)grund=e.grund;t.kosten+=e.kosten|0});kosten+=t.kosten});
 var g=z.ges,auto=g&&!g.anl?1:0,sig=hash(T.map(function(t){return t.zweck+':'+t.felder.join(',')}).join('|'));
 return{grund:rec.grund,vorher:vorher,nach:nach,teile:T,fehlt:fehlt,neu:neu,stuecke:seg,kosten:kosten,gold:z.bau?z.bau.gold:B.START_GOLD,sig:sig,gruen:!nach.length&&!grund,bad:grund,auto:auto}}
// ── Befehl anBauen {sig}: neu rechnen, mit der gezeigten Kennung vergleichen, Gold und Baustellen prüfen, Stück für Stück bauWeg (Baustellen wie von Hand) ──
var ARTEN={anBauen:function(w){return !!w&&typeof w==='object'&&typeof w.sig==='string'&&/^[0-9a-f]{8}$/.test(w.sig)}};
function bauen(z,w,nr,meld){if(AUS){meld(z,nr,'off');return}if(!z.bau)z.bau=BAU().neu();var p=plan(z),B=BAU(),b=z.bau;
 if(p.fehler){meld(z,nr,p.fehler,{an:1});return}
 if(p.sig!==w.sig){meld(z,nr,'changed',{an:1});return}
 if(!p.neu){meld(z,nr,'nothing',{an:1});return}
 if(p.bad){meld(z,nr,p.bad,{an:1});return}
 if(p.kosten>b.gold){meld(z,nr,'no_gold',{an:1,kosten:p.kosten});return}
 if(b.auf.length+p.stuecke>B.MAX_BAUSTELLEN){meld(z,nr,'too_many_sites',{an:1});return}
 var n=0,k_=0,fehler='';
 for(var i=0;i<p.teile.length&&!fehler;i++){var t=p.teile[i];for(var j=0;j<t.st.length;j++){var r=t.st[j],x={x:r.x,y:r.y,w:r.w,h:r.h,art:t.art};if(t.art===WEG_ART)x.klasse=WEG_KL;if(p.auto)x.auto=1;
  var g0=b.gold,e=B.befehl(z,'bauWeg',x,-1);if(e){fehler=e;break}k_+=g0-b.gold;n+=r.w*r.h;if(z.ges)GES().merk(z,'bauWeg',x)}}
 meld(z,nr,fehler?(n?'partial':fehler):'',{an:1,kosten:k_,felder:n,auto:p.auto})}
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
var AN={GRUENDE:GRUENDE,planTuer:planTuer,TUER:TUER,ARTEN:ARTEN,BYTE:BYTE,MAX_BESUCH:MAX_BESUCH,MAX_LANG:MAX_LANG,plan:plan,bauen:bauen,anfrage:anfrage,stuecke:stuecke,an:function(v){AUS=!v}};
if(typeof module!=='undefined'&&module.exports)module.exports=AN;else root.AT3ANSCHLUSS=AN;
})(typeof self!=='undefined'?self:this);
