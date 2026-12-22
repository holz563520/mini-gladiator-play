// WAS DIE DATEI TUT: Wege in der Stadt (AT3 Schritt LW5, LEBEN_FAHRPLAN.md Teil B). Aus der Sperrkarte eines Stadtplans (ortssperre.js maske: Gassen, Plätze, Türen, Tore)
// wird einmal je geöffnetem Ort ein Wegnetz (nur begehbare Felder, zu Fuß, Tempo der Feldklasse) und je Ziel eine Abstandskarte, gespeichert als Richtungskarte
// (2 Bit je Feld: welcher Nachbar liegt näher am Ziel). Ziele: jedes Arbeits- und Nutzgebäude mit Tür, Brunnen, Marktstände, Forum, Tore, Plätze, Schlafplätze auf der
// Straße, Felder. Häuser sind Ziele ohne eigene Karte: ihr Weg ist die Umkehrung des Wegs vom anderen Ende (Haus ↔ Arbeit, Markt, Schenke … hat immer ein Ende mit Karte).
// Dann kosten tausende Leute fast nichts: ein Weg ist nur das Ablaufen der Richtungskarte (höchstens einige Hundert Schritte), kein Suchen je Person.
// Die Lage einer Person folgt aus dem Tagesplan (tagesablauf.js, LW4) und der Uhrzeit: auf dem Weg entlang der echten Gassen mit Grundtempo, nichts gespeichert.
// Kerne: Karten im Helferkern (helfer.js, Auftrag 'stadtwege', in Paketen, damit der Helfer nie lange blockiert), Ziele und Lage dort, wo der Plan liegt
// (Master-Editor, ab LW6 Bildkern). Speicher: höchstens MAX_ORTE Orte und MAX_BYTES Karten gemerkt, ältester Ort fällt heraus. Kosten nur beim Öffnen eines Orts,
// nichts hängt an der Weltgröße (Regel 14). Fehlt eine Karte noch, gerade Linie als Ersatz (Sichtbares zuerst, Regel 20). Notausschalter ?lw5=0.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]lw5=0/.test(root.location.search||''));
var DS=[[0,-1],[-1,0],[0,1],[1,0]];   // Seiten wie ortssperre.js: 0 Nord, 1 West, 2 Süd, 3 Ost
// Feldklasse (ortssperre.js) → Kosten je Feld zu Fuß (1000 / Tempo): Gasse 10, Platz 9, Kai/Tor/Steg 10, Feldweg 11, Haus/Wiese/Welt 12, Wald 13, Felder 14/18/25
var KOSTEN=[0,10,9,10,10,11,10,12,12,14,18,25,13,12,0,0];
var TEMPO=100;            // Grundtempo: Kosten je Spielminute (= 10 Gassenfelder je Minute), Vorschlag (Regel 11)
var PAKET=32;             // höchstens Karten je Helferauftrag (kleine Pakete nach Netzgröße, Helfer bleibt frei für die Welt)
var MAX_ORTE=3, MAX_BYTES=24*1048576;
var BAU_OHNE={mauer:1,hof:1,house:1,shack:1,grab:1};   // Gebäude ohne eigene Karte (Häuser: Umkehrung; Höfe und Gräber: nur Ersatzziele)
var HAUS={house:1,shack:1};
function mix(a){a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b);return(a^a>>>16)>>>0}
function kante(a,b,s){if((a>>(4+s))&1)return false;if((b>>(4+((s+2)&3)))&1)return false;return true}   // wie ortssperre.js kante

// ── Ziele aus dem Plan (überall gleich, nur Rechnung). Ergebnis Z: {W, c: Zellen, karte: 1/0, art, bau (Plan-Bautennummer oder −1), V: id → Ziele, gruppen} ──
function ziele(P,M){var W=P.W,c=[],karte=[],art=[],bau=[],V={},G={tor:[],markt:[],forum:[],brunnen:[],platz:[],schlaf:[],feld:[],grab:[]};
 function frei(k){return k>=0&&k<W*W&&(M[k]&15)>0}
 // Anlaufzelle: das Feld selbst oder das nächste begehbare Feld ringsum (Dinge wie Brunnen und Marktstände sperren)
 function anlauf(i,j){if(i<0||j<0||i>=W||j>=W)return -1;if(frei(j*W+i))return j*W+i;for(var r=1;r<=3;r++)for(var dj=-r;dj<=r;dj++)for(var di=-r;di<=r;di++){
   if(Math.max(Math.abs(di),Math.abs(dj))!==r)continue;var x=i+di,y=j+dj;if(x<0||y<0||x>=W||y>=W)continue;if(frei(y*W+x)&&(M[y*W+x]&15)!==7)return y*W+x}return -1}
 function neu(z,k,a,b,g){if(z<0)return -1;var n=c.length;c.push(z);karte.push(k?1:0);art.push(a);bau.push(b);if(g)G[g].push(n);return n}
 // Gebäude mit Tür: Zielzelle ist das Türfeld (innen an der Tür). Höfe nicht (niemand wohnt oder arbeitet dort, Arbeit draußen über Felder), Gräber: eins reicht
 for(var b=0;b<P.bauten.length;b++){var e=P.bauten[b];if(!e||!e.tuer||e.rolle==='mauer'||e.rolle==='hof'||!(e.w>0)||(e.rolle==='grab'&&G.grab.length))continue;var t=e.tuer;if(t[0]<0||t[1]<0||t[0]>=W||t[1]>=W)continue;var k=t[1]*W+t[0];if(!frei(k))continue;
  var n=neu(k,!BAU_OHNE[e.rolle],HAUS[e.rolle]?'haus':e.rolle==='grab'?'grab':'bau',b,e.rolle==='grab'?'grab':null);(V[e.id]||(V[e.id]=[])).push(n)}
 // Dinge: Brunnen, Marktstände, Forum
 var mk=0;for(var d=0;d<P.dinge.length;d++){var q=P.dinge[d],r=q.rolle;if(r==='well')neu(anlauf(q.i,q.j),1,'brunnen',-1,'brunnen');
  else if(r==='market'&&mk<4){if(neu(anlauf(q.i,q.j),1,'markt',-1,'markt')>=0)mk++}else if(r==='forum'&&!G.forum.length)neu(anlauf(q.i,q.j),1,'forum',-1,'forum')}
 // Tore: zusammenhängende Torfelder der Mauer, je Tor das mittlere Feld; ohne Mauer der Straßeneingang des Plans
 var Wh=P.wehr,tf=[];if(Wh&&Wh.k)for(var w=0;w<Wh.k.length;w++)if(Wh.f.charAt(w*4)==='t'&&frei(Wh.k[w]))tf.push(Wh.k[w]);
 komponenten(tf,W).forEach(function(L){neu(L[L.length>>1],1,'tor',-1,'tor')});
 if(!G.tor.length&&P.tor)neu(anlauf(Math.min(W-1,P.tor.i),Math.min(W-1,P.tor.j)),1,'tor',-1,'tor');
 // Plätze: die drei größten Platzflächen, je Fläche das Feld nahe ihrer Mitte
 var pf=[];for(var p=0;p<W*W;p++){var ch=P.zellen.charAt(p);if((ch==='o'||ch==='m')&&frei(p))pf.push(p)}
 komponenten(pf,W).sort(function(a,b){return b.length-a.length||a[0]-b[0]}).slice(0,3).forEach(function(L){var sx=0,sy=0;L.forEach(function(k){sx+=k%W;sy+=(k/W)|0});sx/=L.length;sy/=L.length;
  var best=L[0],bd=1e9;L.forEach(function(k){var dx=k%W-sx,dy=((k/W)|0)-sy,dd=dx*dx+dy*dy;if(dd<bd){bd=dd;best=k}});neu(best,1,'platz',-1,'platz')});
 // Schlafplätze auf der Straße (wohnort.js SCHLAF = 8) und Felder (Arbeit draußen ohne eigenes Gebäude im Plan): feste Gassen- bzw. Feldzellen aus dem Plan-Seed
 var gs=[],ff=[];for(p=0;p<W*W;p++){ch=P.zellen.charAt(p);if(!frei(p))continue;if(ch==='s')gs.push(p);else if(ch==='f')ff.push(p)}
 var ps=(P.seed>>>0)^0x51ad,s;if(P.schlaf&&P.schlaf.length)P.schlaf.forEach(function(q){neu(anlauf(q.i,q.j),1,'schlaf',-1,'schlaf')});   // SD5a: Plan mit eigenen Schlafplätzen (stadt/plan.js spielplan)
 else for(s=0;s<8&&gs.length;s++)neu(gs[mix(ps+s*0x9e37)%gs.length],1,'schlaf',-1,'schlaf');
 for(s=0;s<6&&ff.length;s++)neu(ff[mix(ps+0x7777+s*0x85eb)%ff.length],1,'feld',-1,'feld');
 if(!G.platz.length&&gs.length)neu(gs[gs.length>>1],1,'platz',-1,'platz');
 return{W:W,c:c,karte:karte,art:art,bau:bau,V:V,gruppen:G}}
function komponenten(L,W){var S=new Set(L),R=[],seen=new Set();L.forEach(function(k){if(seen.has(k))return;var Q=[k],C=[];seen.add(k);
  while(Q.length){var a=Q.pop();C.push(a);var i=a%W;[a-W,a+W,i>0?a-1:-1,i<W-1?a+1:-1].forEach(function(n){if(n>=0&&S.has(n)&&!seen.has(n)){seen.add(n);Q.push(n)}})}
  C.sort(function(a,b){return a-b});R.push(C)});return R}

// ── Wegnetz (Helferkern): begehbare Felder in fester Reihenfolge, Nachbarn mit offenen Kanten, Kosten je Feld, Zusammenhang ──
function netz(W,M){var N=W*W,idx=new Int32Array(N),n=0,k;for(k=0;k<N;k++)idx[k]=(M[k]&15)&&KOSTEN[M[k]&15]?n++:-1;
 var cell=new Int32Array(n),cost=new Uint8Array(n),nb=new Int32Array(n*4).fill(-1);
 for(k=0;k<N;k++){var a=idx[k];if(a<0)continue;cell[a]=k;cost[a]=KOSTEN[M[k]&15];var i=k%W,j=(k-i)/W;
  for(var s=0;s<4;s++){var x=i+DS[s][0],y=j+DS[s][1];if(x<0||y<0||x>=W||y>=W)continue;var q=y*W+x,b=idx[q];if(b<0||!kante(M[k],M[q],s))continue;nb[a*4+s]=b}}
 // Zusammenhang (Wege nur innerhalb einer Fläche; sonst Ersatzlinie)
 var comp=new Int32Array(n).fill(-1),st=new Int32Array(n),nc=0;for(a=0;a<n;a++){if(comp[a]>=0)continue;var sp=0;st[sp++]=a;comp[a]=nc;
  while(sp){var u=st[--sp];for(s=0;s<4;s++){var v=nb[u*4+s];if(v>=0&&comp[v]<0){comp[v]=nc;st[sp++]=v}}}nc++}
 return{W:W,n:n,idx:idx,cell:cell,cost:cost,nb:nb,comp:comp}}
function idxVon(W,M){var N=W*W,idx=new Int32Array(N),n=0;for(var k=0;k<N;k++)idx[k]=(M[k]&15)&&KOSTEN[M[k]&15]?n++:-1;return{idx:idx,n:n}}

// Richtungskarte eines Ziels (Dijkstra mit Eimern, ganze Zahlen). Hört auf, sobald alle wichtigen Felder seiner Fläche erreicht sind (Ziele = Startpunkte aller Wege).
var _d=null,_x=null,_h=new Int32Array(64);
function karte(Nz,src,wichtig,need,out,off){var n=Nz.n,nb=Nz.nb,cost=Nz.cost;if(!_d||_d.length<n){_d=new Uint32Array(n);_x=new Int32Array(n)}var dist=_d,nxt=_x,head=_h;
 dist.fill(0xffffffff,0,n);head.fill(-1);dist[src]=0;nxt[src]=-1;head[0]=src;var cur=0,left=1,got=0;
 while(left>0){var b=cur&63,a=head[b];if(a<0){cur++;continue}head[b]=nxt[a];left--;if(dist[a]!==cur)continue;
  if(wichtig[a]&&++got>=need)break;
  for(var s=0;s<4;s++){var c=nb[a*4+s];if(c<0)continue;var nd=cur+cost[c];if(nd<dist[c]){dist[c]=nd;var bb=nd&63;nxt[c]=head[bb];head[bb]=c;left++;
   var r=(s+2)&3,o=off+(c>>2),sh=(c&3)*2;out[o]=(out[o]&~(3<<sh))|(r<<sh)}}}
 return cur}
// Helferauftrag: a = {art:'stadtwege', id, W, m (Sperrkarte), c (Zielzellen, Int32Array), z (Zielnummern dieses Pakets)} → Karten des Pakets
var NETZ=[];   // die letzten zwei Netze im Helfer (je Ort einmal gebaut)
function rechnen(a){var t0=Date.now(),Nz=null,i;for(i=0;i<NETZ.length;i++)if(NETZ[i].id===a.id){Nz=NETZ[i].N;break}
 var neuN=!Nz;if(!Nz){Nz=netz(a.W,a.m);NETZ.unshift({id:a.id,N:Nz});if(NETZ.length>2)NETZ.pop()}var tn=Date.now()-t0;
 var n=Nz.n,bpm=(n+3)>>2,zs=a.z,out=new Uint8Array(bpm*zs.length),wichtig=Nz._w,needC=Nz._need;
 if(!wichtig||Nz._wk!==a.c.length){wichtig=new Uint8Array(n);needC=new Map();for(i=0;i<a.c.length;i++){var u=Nz.idx[a.c[i]];if(u>=0&&!wichtig[u]){wichtig[u]=1;var cc=Nz.comp[u];needC.set(cc,(needC.get(cc)||0)+1)}}Nz._w=wichtig;Nz._need=needC;Nz._wk=a.c.length}
 var weit=0;for(i=0;i<zs.length;i++){var src=Nz.idx[a.c[zs[i]]];if(src<0)continue;var w=karte(Nz,src,wichtig,needC.get(Nz.comp[src])||1,out,i*bpm);if(w>weit)weit=w}
 var r={art:'stadtwege',id:a.id,z:zs,bpm:bpm,n:n,karten:out,ms:Date.now()-t0,netzMs:tn,weit:weit};if(neuN||a.comp)r.comp=Nz.comp.slice();return r}   // Kopie: der Helfer behält sein Netz, die Antwort wird übergeben (transfer)

// ── Ort beim Verbraucher (Editor, ab LW6 Bildkern): Ziele, Karten, Wege, Lage ──
var ORTE=new Map(),BYTES=0;
// O (stadtleute-Ort, wahlweise): dann bekommen nur Gebäude eine Karte, in denen jemand arbeitet (Plan hat oft mehr Gebäude als die Liste, z. B. Weinkeller)
function ort(key,P,M,O){if(AUS)return null;var S=ORTE.get(key);if(S){ORTE.delete(key);ORTE.set(key,S);return S}
 var t0=Date.now(),Z=ziele(P,M),I=idxVon(P.W,M);S={key:key,P:P,M:M,W:P.W,Z:Z,idx:I.idx,n:I.n,bpm:(I.n+3)>>2,K:new Array(Z.c.length),comp:null,bytes:0,pfade:new Map(),gz:null,ms:Date.now()-t0,
  offen:0,fertig:0,helferMs:0,netzMs:0,maxPaketMs:0};
 if(O&&O.geb){var nutzt=new Uint8Array(Z.c.length);for(var gi=0;gi<O.geb.length;gi++){var r=gebZiel(S,O,gi);if(r>=0)nutzt[r]=1}
  for(z=0;z<Z.c.length;z++)if(Z.art[z]==='bau'&&!nutzt[z])Z.karte[z]=0}
 for(var z=0;z<Z.c.length;z++)if(Z.karte[z])S.offen++;
 ORTE.set(key,S);while(ORTE.size>MAX_ORTE)weg(ORTE.keys().next().value);return S}
// LW6: Ort aus fertigen Zielen (Ortskern: ziele + Sperrkarte), ohne Plan. Gleich wie ort(), nur ohne P.
function ortAus(key,W,M,Z,O){if(AUS)return null;var S=ORTE.get(key);if(S){ORTE.delete(key);ORTE.set(key,S);return S}
 var I=idxVon(W,M);S={key:key,P:null,M:M,W:W,Z:Z,idx:I.idx,n:I.n,bpm:(I.n+3)>>2,K:new Array(Z.c.length),comp:null,bytes:0,pfade:new Map(),gz:null,ms:0,offen:0,fertig:0,helferMs:0,netzMs:0,maxPaketMs:0};
 if(O&&O.geb){var nutzt=new Uint8Array(Z.c.length);for(var gi=0;gi<O.geb.length;gi++){var r=gebZiel(S,O,gi);if(r>=0)nutzt[r]=1}for(var z=0;z<Z.c.length;z++)if(Z.art[z]==='bau'&&!nutzt[z])Z.karte[z]=0}
 for(z=0;z<Z.c.length;z++)if(Z.karte[z])S.offen++;ORTE.set(key,S);while(ORTE.size>MAX_ORTE)weg(ORTE.keys().next().value);return S}
function weg(key){var S=ORTE.get(key);if(!S)return;BYTES-=S.bytes;ORTE.delete(key)}
// Helferaufträge eines Orts in Paketen: Sammelziele zuerst (Tor, Markt, Brunnen, Plätze …), dann Gebäude
// Paketgröße nach Netzgröße: eine Karte kostet etwa n/25000 ms, ein Paket soll ~25 ms (ungedrosselt) nicht übersteigen
function auftraege(S,paket){paket=paket||Math.max(4,Math.min(PAKET,Math.floor(800000/Math.max(1,S.n))));var Z=S.Z,L=[],z;for(z=0;z<Z.c.length;z++)if(Z.karte[z]&&Z.art[z]!=='bau')L.push(z);for(z=0;z<Z.c.length;z++)if(Z.karte[z]&&Z.art[z]==='bau')L.push(z);
 var c=Int32Array.from(Z.c),R=[];for(var i=0;i<L.length;i+=paket)R.push({art:'stadtwege',id:S.key,W:S.W,m:S.M,c:c,z:L.slice(i,i+paket),comp:i===0?1:0});return R}
function aufnehmen(S,r){if(!S||!r||r.id!==S.key)return false;if(r.comp)S.comp=r.comp;S.helferMs+=r.ms;S.netzMs+=r.netzMs||0;if(r.ms>S.maxPaketMs)S.maxPaketMs=r.ms;
 for(var i=0;i<r.z.length;i++){var z=r.z[i];if(S.K[z])continue;S.K[z]=new Uint8Array(r.karten.buffer,r.karten.byteOffset+i*r.bpm,r.bpm);S.fertig++}
 S.bytes+=r.karten.byteLength;BYTES+=r.karten.byteLength;while(BYTES>MAX_BYTES&&ORTE.size>1){var k=ORTE.keys().next().value;if(k===S.key)break;weg(k)}
 S.pfade.clear();return true}
// Ohne Helfer (Node, Probe): alle Karten hier rechnen
function allesHier(S){auftraege(S).forEach(function(a){aufnehmen(S,rechnen(a))});return S}

// Weg von Ziel a nach Ziel b: Liste der Felder (Zellnummern) und Kosten, oder Ersatz (gerade Linie)
function pfad(S,a,b){if(a<0||b<0)return null;var key=a*65536+b,P=S.pfade.get(key);if(P){if(S.pfade.size>3072){S.pfade.delete(key);S.pfade.set(key,P)}return P}      // LW8: Treffer nach hinten (zuletzt benutzt), wenn der Speicher voll wird
 if(a===b)P={z:[S.Z.c[a]],cum:[0],C:0,echt:true};
 else if(S.K[b])P=laufen(S,S.Z.c[a],b,false);else if(S.K[a])P=laufen(S,S.Z.c[b],a,true);
 if(!P)P=gerade(S,S.Z.c[a],S.Z.c[b]);
 if(S.pfade.size>4096)alteRaus(S.pfade,1024);S.pfade.set(key,P);return P}
// LW8: statt alles zu leeren die am längsten nicht benutzten heraus (größte Stadt der dichtesten Welt hat mehr als 4.096 Wege im Tag; ganz leeren ließ alle Gehenden im nächsten Bild
// neu laufen; nur die ältesten ohne Auffrischen traf immer dieselben ersten Bewohner jeder Auswahlrunde, gedrosselt bis 80 ms in einem Bild)
function alteRaus(Mp,n){var it=Mp.keys();while(n-->0){var k=it.next();if(k.done)break;Mp.delete(k.value)}}
function laufen(S,start,z,umkehren){var K=S.K[z],W=S.W,idx=S.idx,ziel=S.Z.c[z],u=idx[start],v=idx[ziel];if(u<0||v<0)return null;if(S.comp&&S.comp[u]!==S.comp[v])return null;
 var Z=[start],k=start,lim=S.n+1;while(k!==ziel&&lim-->0){var a=idx[k];var d=(K[a>>2]>>((a&3)*2))&3,i=k%W;
  var x=i+DS[d][0],y=(k-i)/W+DS[d][1];if(x<0||y<0||x>=W||y>=W)return null;k=y*W+x;if(idx[k]<0)return null;Z.push(k)}
 if(k!==ziel)return null;if(umkehren)Z.reverse();var cum=new Array(Z.length);cum[0]=0;for(var n=1;n<Z.length;n++)cum[n]=cum[n-1]+KOSTEN[S.M[Z[n]]&15];
 return{z:Z,cum:cum,C:cum[cum.length-1],echt:true}}
function gerade(S,a,b){var W=S.W,ax=a%W,ay=(a-ax)/W,bx=b%W,by=(b-bx)/W,L=Math.max(1,Math.round(Math.hypot(bx-ax,by-ay)));return{z:[a,b],cum:[0,L*10],C:L*10,echt:false}}
// Punkt auf dem Weg nach Kosten s (Feldmitten, Planfelder)
function punkt(S,P,s){var W=S.W,Z=P.z,cum=P.cum,n=Z.length;if(s<=0||n===1)return xy(W,Z[0]);if(s>=P.C)return xy(W,Z[n-1]);
 var lo=0,hi=n-1;while(hi-lo>1){var m=(lo+hi)>>1;if(cum[m]<=s)lo=m;else hi=m}var f=(s-cum[lo])/Math.max(1e-9,cum[hi]-cum[lo]),a=xy(W,Z[lo]),b=xy(W,Z[hi]);return{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f}}
function xy(W,k){var i=k%W;return{x:i+0.5,y:(k-i)/W+0.5}}

// ── Ort aus tagesablauf.js → Ziel. c = {O (stadtleute-Ort), nr (Person) oder gast, hausZahl: id → Zahl der Häuser dieser Art in der Liste (wohnort.js)} ──
function planVonListe(q,M,n){return M>=n?q:q%M}
function gebZiel(S,O,gi){if(!O||gi<0||gi>=O.geb.length)return -1;var gz=S.gz&&S.gz.O===O?S.gz:(S.gz={O:O,m:new Map()});if(gz.m.has(gi))return gz.m.get(gi);
 var g=O.geb[gi],id=g.id,q=0,n=0;for(var i=0;i<O.geb.length;i++)if(O.geb[i].id===id){if(i<gi)q++;n++}
 var G=S.Z.gruppen,V=S.Z.V[id],r=-1;function aus(L,h){return L&&L.length?L[h%L.length]:-1}
 if(V&&V.length)r=V[planVonListe(q,V.length,n)];
 else if(/^(well|cistern|aqueduct)$/.test(id))r=aus(G.brunnen,q);else if(/^(market|trading-post)$/.test(id))r=aus(G.markt,q);
 else if(id==='forum')r=G.forum.length?G.forum[0]:aus(G.markt,q);else if(id==='cemetery')r=aus(G.grab,q);
 else if(g.lage==='aussen'||/^(agri|farm|food\/farm)/.test(g.zweig||''))r=aus(G.feld,q+gi);
 if(r<0)r=aus(G.platz,gi);if(r<0)r=aus(G.tor,gi);gz.m.set(gi,r);return r}
var ART_GRUPPE={markt:'markt',brunnen:'brunnen',forum:'forum',tor:'tor',platz:'platz',bad:'brunnen',arena:'markt',tempel:'platz',schenke:'platz',herberge:'platz'};
function zielVon(S,o,c){if(!S||!o)return -1;c=c||{};var G=S.Z.gruppen,h=mix(((c.nr==null?0x4000+(c.heim|0):c.nr)+1)*0x9e3779b1);
 if(o.art==='streife')return o.ziel?zielVon(S,o.ziel,c):zielVon(S,{art:'tor',geb:-1},c);   // Streife ohne Ziel (Anfang/Ende eines Wegs, siehe streifeZiel): Tor
 if(o.art==='heim'){var V=S.Z.V[o.haus];if(!V||!V.length)return G.platz.length?G.platz[h%G.platz.length]:-1;var n=c.hausZahl&&c.hausZahl[o.haus]||V.length;return V[planVonListe(o.q|0,V.length,n)]}
 if(o.art==='strasse')return G.schlaf.length?G.schlaf[(o.platz|0)%G.schlaf.length]:G.platz.length?G.platz[0]:-1;
 if(o.geb>=0)return gebZiel(S,c.O,o.geb);
 var L=G[ART_GRUPPE[o.art]||'platz'];if(!L||!L.length)L=G.platz.length?G.platz:G.tor;return L.length?L[h%L.length]:-1}

// ── Lage zur Uhrzeit: r = Ergebnis von tagesablauf.tagesort/gastort. Streife: c.vorher(minute) liefert die Lage (tagesort) am selben Tag zu einer anderen Minute. ──
// Ergebnis {x, y (Planfelder, Mitte), art 'da'|'weg'|'fehlt', innen (im Gebäude), pfad, echt} oder null (verreist)
function zeitWeg(P,ab,bis,m){var C=P.C,v=Math.max(TEMPO,C/Math.max(1,bis-ab));return Math.min(C,(m-ab)*v)}
// Weg von oder zur Streife: das Streifenziel kurz vor bzw. nach dem Weg (zu(m) = Lage am selben Tag zur Minute m)
function streifeZiel(o,zu,m){if(!o||o.art!=='streife'||o.ziel||!zu)return o;var x=zu(m);return x&&x.ort&&x.ort.art==='streife'&&x.ort.ziel?{art:'streife',geb:-1,ziel:x.ort.ziel}:o}
function lage(S,r,c){if(!S||!r||r.art==='fehlt'||!r.ort&&r.art!=='weg')return null;c=c||{};
 if(r.art==='weg'){var a=zielVon(S,streifeZiel(r.von,c.vorher,r.ab-0.5),c),b=zielVon(S,streifeZiel(r.ort,c.vorher,r.bis+0.5),c);if(a<0||b<0)return null;var P=pfad(S,a,b),s=zeitWeg(P,r.ab,r.bis,r.min),p=punkt(S,P,s);
  return{x:p.x,y:p.y,art:s>=P.C?'da':'weg',innen:s>=P.C,pfad:P,von:a,nach:b,echt:P.echt}}
 if(r.ort.art==='streife'&&r.ort.ziel&&c.vorher){var T=40,t0=Math.floor(r.min/T)*T,v=t0>r.ab?c.vorher(t0-0.5):null,z1=zielVon(S,r.ort.ziel,c);
  if(v&&v.ort&&v.ort.art==='streife'&&v.ort.ziel){var z0=zielVon(S,v.ort.ziel,c);if(z0>=0&&z1>=0&&z0!==z1){var Q=pfad(S,z0,z1),s2=zeitWeg(Q,t0,t0+T,r.min),q=punkt(S,Q,s2);
   return{x:q.x,y:q.y,art:s2>=Q.C?'da':'weg',innen:false,pfad:Q,von:z0,nach:z1,echt:Q.echt}}}
  if(z1<0)return null;var e=xy(S.W,S.Z.c[z1]);return{x:e.x,y:e.y,art:'da',innen:false,ziel:z1}}
 var z=zielVon(S,r.ort,c);if(z<0)return null;var f=xy(S.W,S.Z.c[z]);return{x:f.x,y:f.y,art:'da',innen:S.Z.art[z]==='bau'||S.Z.art[z]==='haus',ziel:z}}
// Alle Wege eines Tagesplans (für die Linie im Editor): T = tagesablauf.tag/gastTag, für Streife je Takt
function tagWege(S,T,c,streife){var R=[];if(!S||!T)return R;c=c||{};T.segs.forEach(function(g){
  if(g.art==='weg'){var a=zielVon(S,streifeZiel(g.von,streife,g.ab-0.5),c),b=zielVon(S,streifeZiel(g.ort,streife,g.bis+0.5),c);if(a>=0&&b>=0)R.push({ab:g.ab,bis:g.bis,pfad:pfad(S,a,b)})}
  else if(g.ort&&g.ort.art==='streife'&&streife){var pv=-1;for(var m=g.ab;m<g.bis;m+=40){var x=streife(m+0.1);if(!x||!x.ort||!x.ort.ziel)continue;var z=zielVon(S,x.ort.ziel,c);
   if(pv>=0&&z>=0&&z!==pv)R.push({ab:m,bis:Math.min(g.bis,m+40),pfad:pfad(S,pv,z),streife:true});if(z>=0)pv=z}}});return R}
function stand(){var o={orte:ORTE.size,bytes:BYTES,max:MAX_BYTES,maxOrte:MAX_ORTE};return o}

var SW={AUS:AUS,ortAus:ortAus,KOSTEN:KOSTEN,TEMPO:TEMPO,PAKET:PAKET,MAX_ORTE:MAX_ORTE,MAX_BYTES:MAX_BYTES,ziele:ziele,netz:netz,karte:karte,rechnen:rechnen,ort:ort,weg:weg,auftraege:auftraege,
 aufnehmen:aufnehmen,allesHier:allesHier,pfad:pfad,punkt:punkt,gebZiel:gebZiel,zielVon:zielVon,lage:lage,tagWege:tagWege,stand:stand,
 setzeGrenzen:function(o){if(o.orte)MAX_ORTE=o.orte;if(o.bytes)MAX_BYTES=o.bytes},leeren:function(){ORTE.clear();BYTES=0}};
if(typeof module!=='undefined'&&module.exports)module.exports=SW;else root.AT3STADTWEGE=SW;
})(typeof self!=='undefined'?self:this);
