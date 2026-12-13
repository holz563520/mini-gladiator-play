// WAS DIE DATEI TUT: Wegsuche von Arena Theory 3.0 (Schritt G6b). Reine Rechnung ohne Bildschirm, nur ganze Zahlen. Zwei Stufen:
// naher Weg = feldgenaues A* in einem Fenster aus 5 × 5 Kartenstücken (320 × 320 Felder) um den Start, 8 Richtungen ohne Eckenschneiden;
// Fernweg = Suche im Straßennetz des Weltgenerators (W1b: Orte und Verbindungen) von Ort zu Ort, dazu feldgenau der nahe Weg bis zur nächsten Netzstraße.
// Profile aus begehbar.js (zu Fuß, Karren; Karrenhülle 1 Feld: schräg nur, wenn beide Nachbarfelder frei sind; Türen nur zu Fuß, Tore für alle).
// Kerne: läuft auf den Helferkernen (helfer.js), ohne Helfer im Weltkern; nie auf dem Hauptkern (Regel 13). Ein Auftrag bringt alle Daten mit
// (Paket: Kartenstücke des Fensters, fertig oder als Erdausschnitt zum Selbstrechnen, und Bau-Kartenstücke). Darum ist das Ergebnis gleich,
// egal wer rechnet (0/1/2/4/6 Helfer). Kosten hängen nur vom Fenster ab, nie von der Weltgröße (Regel 14).
// Wiederverwendet aus 2.0 welt-begehbar.js (als Kopie angepasst): A* mit Binärhaufen, Stempel statt Löschen, Schätzung „Schachbrett mit Schrägen“,
// Schrägschritt nur, wenn beide Wege über die Nachbarfelder gehen (schraeg), Kosten = Strecke / Tempo des Zielfelds. Keine Wegglättung (AT3_PLAN 6.2:
// kein Abschneiden von Wandecken).
// Ergebnis (Int32Array): [Code, Modus (0 nah, 1 fern), Felder, Kosten, Orte, Knoten, Netzkosten, Teilweg (1 = endet am Fensterrand), X0, Y0, X1, Y1, …, Ort-Nummern …].
// Codes: 0 ok, 1 no_path, 2 no_map, 3 start_blocked, 4 goal_blocked, 5 no_road, 6 no_town.
// G6c (Karren): a.anschl = Weg zur nächsten Weltstraße, die das Profil benutzen darf (Dijkstra im Fenster, Modus 2); gibt es keine, endet der Weg am weitesten
// erreichbaren fertigen gebauten Weg dieses Profils (Kopf[7] = 2), sonst no_road. a.startFrei = Startfeld darf gesperrt sein. a.temp = hinter den Orten je Feld das Tempo (für die Fahrt ohne Kartenstücke).
// N7a4a1: a.orte = [{x0, y0, W, m}] Sperrkarten der Orte und Außenposten, die das Fenster berühren (ortssperre.js maske); ohne a.orte wie vorher.
// Bisherige Aufträge (ohne anschl/temp) rechnen und antworten genau wie in G6b.
// N11b4a Hochweg (Brücken aus bruecke.js, N11b2): paket(…, z) gibt dazu bru = je Brückenstück im Fenster [X, Y, Merker] (Merker: dir | Anschluss Seite b <<2+b |
// Abgang zum Boden <<6+b | Steigung 1024 | darunter gesperrt 2048, Seiten b wie bruecke.js: 0 +x, 1 +y, 2 −x, 3 −y), der Auftrag a.bru. Das Deck ist eine eigene
// Ebene (Knoten hinter den Bodenfeldern): oben laufen von Stück zu Stück (Kante an Kante) und vorn/hinten auf den Boden, wo das Deck aufliegt (an den Seiten Geländer);
// darunter durch nur ab 2 freien Stufen (sonst ist der Boden darunter gesperrt); schräg nicht an Pfeilerecken vorbei. Deck zu Fuß 1,0, Karren 1,0 (Brücke wie Weltstraße),
// Steigung wie Hang mit einer Stufe (zu Fuß ×0,9, Karren ×0,5). Start auf einem gesperrten Feld unter dem Deck = oben (a.e0 = 1: immer oben). a.ebenen: hinter allem je Feld
// des Wegs 1 = oben, 0 = Boden. Ohne Brücken im Fenster alles genau wie vorher. Notausschalter ?n11b4=0 (paket ohne bru).
(function(root){
'use strict';
function BG(){return root.AT3BEGEH||(typeof module!=='undefined'&&module.exports?require('./begehbar.js'):null)}
function OSm(){return root.AT3ORTSSPERRE||(typeof module!=='undefined'&&module.exports?require('./ortssperre.js'):null)}
function ORm(){return root.AT3ORTE||(typeof module!=='undefined'&&module.exports?require('./orte.js'):null)}   // LW3a: Ortsgrößen für hw
var LW3A=!(root.location&&/[?&]lw3a=0/.test(root.location.search||''));
function WG(){return root.AT3WG||(typeof module!=='undefined'&&module.exports?require('./weltgen.js'):null)}
function BRm(){return root.AT3BRU||(typeof module!=='undefined'&&module.exports?require('./bruecke.js'):null)}
var ST=64, F=ST*ST, SX=9600, SY=4800, WX=ST*SX, WY=ST*SY, FEN=5, HALB=2, FS=FEN*ST, NN=FS*FS, TERR=F*4, BAUB=F*9, KOPF=8;
var CODE=['ok','no_path','no_map','start_blocked','goal_blocked','no_road','no_town'];
var GW=F*8, K_O=1000000, K_D=1414214, MAXT=115, H_O=(K_O/MAXT)|0, H_D=(K_D/MAXT)|0;   // Kosten je Schritt = K / Tempo; Schätzung mit dem besten Tempo
var DX=[0,-1,0,1], DY=[-1,0,1,0], SCHR=[[0,1],[1,2],[2,3],[3,0]];
// Netzstraße als Anschluss (Wegschicht des Weltgenerators: 1 Pfad, 2 Straße, 3 Brücke, 4 Furt, 5 Steg, 6 Ortsplatz, 7 Fähre)
var ANSCHLUSS=[[0,1,1,1,1,1,1,0],[0,0,1,1,0,0,1,0]];
function umS(cx){return cx<0?cx+SX:cx>=SX?cx-SX:cx}
function umX(X){return X<0?X+WX:X>=WX?X-WX:X}

// ── N11b4a Hochweg: Brückenstücke des Fensters (läuft im Weltkern, bruecke.js). Tabellen wie bruecke.js (Seiten 0 +x, 1 +y, 2 −x, 3 −y). ──
var HW_AN=!(root.location&&/[?&]n11b4=0/.test(root.location.search||'')), MAXD=8192;   // MAXD = bruecke.js MAX_STUECKE
var BDX=[1,0,-1,0], BDY=[0,1,0,-1], BEIN=[[0,3],[0,1],[1,2],[3,2]], BKANTE=[[1,2],[3,2],[0,3],[0,1]], BGEGEN=[[0,3],[0,1],[1,2],[3,2]];
function bdeck(p,c){return BEIN[p.dir].indexOf(c)>=0?p.h0:p.h1}
function bschl(BR,z,p,b){var q=BR.auf(z,p.x+BDX[b],p.y+BDY[b]);if(!q)return false;var a=BKANTE[b],g=BGEGEN[b];return bdeck(p,a[0])===bdeck(q,g[0])&&bdeck(p,a[1])===bdeck(q,g[1])}
// Stücke je Kartenstück, neu nur wenn sich an den Brücken etwas geändert hat (Kosten je Auftrag: 25 Kartenstücke, nicht alle Stücke der Welt)
function bruIndex(g){var c=g._hw;if(c&&c.z===g.zaehler&&c.n===g.st.size)return c.M;var M=new Map();
 g.st.forEach(function(p){var k=(p.x>>6)*8192+(p.y>>6),L=M.get(k);if(!L)M.set(k,L=[]);L.push(p)});g._hw={z:g.zaehler,n:g.st.size,M:M};return M}
function bruPaket(z,cx0,cy0){var g=z&&z.bru,BR;if(!HW_AN||!g||!g.st||!g.st.size||!(BR=BRm()))return null;var M=bruIndex(g),L=[],i,j,b;
 for(i=0;i<FEN*FEN&&L.length<MAXD*3;i++){var cy=cy0+((i/FEN)|0);if(cy<0||cy>=SY)continue;var A=M.get(umS(cx0+i%FEN)*8192+cy);if(!A)continue;
  for(j=0;j<A.length&&L.length<MAXD*3;j++){var p=A[j],inf=BR.info(z,p.x,p.y),f=p.dir;
   for(b=0;b<4;b++){if(bschl(BR,z,p,b))f|=4<<b;else if((b===p.dir||b===((p.dir+2)&3))&&!inf.pf[BKANTE[b][0]]&&!inf.pf[BKANTE[b][1]])f|=64<<b}
   if(p.h0!==p.h1)f|=1024;if(inf.frei<BR.DURCH)f|=2048;L.push(p.x,p.y,f)}}
 return L.length?Int32Array.from(L):null}

// ── Paket (läuft im Weltkern): Daten des Fensters ab Stück cx0, cy0. holeT(key) → fertiges Kartenstück oder null, holeB(key) → Bau-Puffer oder null,
// ans = Erdansicht für fehlende Stücke (der Rechner erzeugt sie selbst aus dem Seed, gleiche Bytes wie im Weltkern). Tab je Stück: Versatz, Typ (0 fehlt,
// 1 fertig, 2 Erdausschnitt), Versatz Bau (−1 = nichts gebaut).
function paket(cx0,cy0,holeT,holeB,ans,z){var G=WG(),tab=new Int32Array(FEN*FEN*3),L=[],n=0,i,cx,cy,k,t,b,GB=(G.GEL_BYTES+7)&~7;
 for(i=0;i<FEN*FEN;i++){cx=umS(cx0+i%FEN);cy=cy0+((i/FEN)|0);tab[i*3]=-1;tab[i*3+2]=-1;if(cy<0||cy>=SY)continue;k=cx*8192+cy;
  t=holeT(k);if(t){tab[i*3]=n;tab[i*3+1]=1;L.push([n,t,TERR]);n+=TERR}
  else if(ans&&ans.E){var r=new Uint8Array(G.GEL_BYTES);G.ausschnitt(ans,cx,cy,r);tab[i*3]=n;tab[i*3+1]=2;L.push([n,r,G.GEL_BYTES]);n+=GB}
  b=holeB?holeB(k):null;if(b){tab[i*3+2]=n;L.push([n,b,BAUB]);n+=BAUB}}
 var d=new Uint8Array(n);for(i=0;i<L.length;i++)d.set(L[i][1].subarray(0,L[i][2]),L[i][0]);
 return{daten:d,tab:tab,bru:z?bruPaket(z,cx0,cy0):null}}

// ── Netz (W1b): Orte mit Lage in Feldern und Verbindungen als Nachbarliste. Je Rechner einmal je Welt (gen) gesetzt. ──
var NETZ=null;
function netzBauen(seed,ans,gen){var G=WG(),nO=ans.kopf?ans.kopf[0]:0,nK=ans.kopf?ans.kopf[1]:0,pkt=new Int32Array(nO*2),i;
 for(i=0;i<nO;i++){var c=ans.orte[i]&0xFFFFFF,p=G.ortPunkt(seed,ans,c%G.GW,(c/G.GW)|0);pkt[i*2]=umX(p[0]);pkt[i*2+1]=p[1]}
 return{gen:gen,nO:nO,nK:nK,pkt:pkt,kanten:new Uint16Array(ans.kanten.subarray(0,nK*4)),hw:hwBauen(seed,ans,nK)}}
// LW3a: je Landverbindung 1 = Highway oder Imperial Road nach strassen.js (kleinerer Ort ab G4 oder größerer ab G5; jede Imperial Road erfüllt das), sonst 0.
// Karawanen dürfen darauf fahren, auch wenn W1b dort nur einen Pfad angelegt hat (reisen.js kosten). Gleicher Seed = gleiche Liste in Welt-, Markt- und Helferkern.
function hwBauen(seed,ans,nK){var O=ORm();if(!LW3A||!O||!O.groesse||!ans.orte)return null;var K=ans.kanten,nO=ans.orte.length,g=new Uint8Array(nO),hw=new Uint8Array(nK),k;
 try{for(k=0;k<nO;k++)g[k]=O.groesse(seed>>>0,ans,k)}catch(x){return null}
 for(k=0;k<nK;k++){if(K[k*4+3]&8)continue;var a=g[K[k*4]],b=g[K[k*4+1]];if(Math.min(a,b)>=4||Math.max(a,b)>=5)hw[k]=1}return hw}
function netzSetzen(n){var nO=n.nO,nK=n.nK,K=n.kanten,ab=new Int32Array(nO+1),zu=new Int32Array(nK*2),ka=new Int32Array(nK*2),i;
 for(i=0;i<nK;i++){ab[K[i*4]+1]++;ab[K[i*4+1]+1]++}for(i=0;i<nO;i++)ab[i+1]+=ab[i];var p=ab.slice(0,nO);
 for(i=0;i<nK;i++){var a=K[i*4],b=K[i*4+1];zu[p[a]]=b;ka[p[a]++]=i;zu[p[b]]=a;ka[p[b]++]=i}
 NETZ={gen:n.gen,nO:nO,pkt:n.pkt,kanten:K,ab:ab,zu:zu,ka:ka,roh:n}}
function netzHat(gen){return !!NETZ&&NETZ.gen===gen}
function netz(){return NETZ?NETZ.roh:null}

// ── Haufen (aus 2.0) ──
var hN=new Int32Array(4096), hF=new Int32Array(4096), hLen=0;
function hPush(u,f){if(hLen>=hN.length){var a=new Int32Array(hN.length*2),b=new Int32Array(hN.length*2);a.set(hN);b.set(hF);hN=a;hF=b}
 var i=hLen++;while(i>0){var q=(i-1)>>1;if(hF[q]<=f)break;hN[i]=hN[q];hF[i]=hF[q];i=q}hN[i]=u;hF[i]=f}
function hPop(){var u=hN[0],lu=hN[--hLen],lf=hF[hLen],i=0;for(;;){var c=2*i+1;if(c>=hLen)break;if(c+1<hLen&&hF[c+1]<hF[c])c++;if(hF[c]>=lf)break;hN[i]=hN[c];hF[i]=hF[c];i=c}
 if(hLen>0){hN[i]=lu;hF[i]=lf}return u}

// ── Arbeitsfelder je Rechner (wiederverwendet, Stempel statt Löschen) ──
var tem=null, temS, gS, par, stp, zu, stamp=0;
function speicher(){if(tem)return;var M_=NN+MAXD;tem=new Int16Array(M_);temS=new Uint32Array(M_);gS=new Int32Array(M_);par=new Int32Array(M_);stp=new Uint32Array(M_);zu=new Uint32Array(M_)}

// N12a: nächstes Feld mit Netzstraße (AN = 1) im Fenster nach Schrittabstand (gerade 1, schräg 1,414) von s0, −1 = keins. Kosten fest (25 Kartenstücke × 4.096 Felder).
function strasseNah(T,AN,s0){var sx=s0%FS,sy=(s0/FS)|0,best=-1,bd=1e9;
 for(var i=0;i<FEN*FEN;i++){var t=T[i];if(!t)continue;var ox=(i%FEN)*ST,oy=((i/FEN)|0)*ST;
  for(var q=0;q<F;q++){if(AN[t[3*F+q]]!==1)continue;var lx=ox+(q&63),ly=oy+(q>>6),dx=lx-sx,dy=ly-sy;if(dx<0)dx=-dx;if(dy<0)dy=-dy;var d=dx>dy?dx*1000+dy*414:dy*1000+dx*414;if(d<bd){bd=d;best=ly*FS+lx}}}
 return best}
// ── Rechnung eines Auftrags {p, x0, y0, x1, y1, cx0, cy0, seed, fern, daten, tab} ──
// N12a: Karren fahren überall. Anschluss-Suche eines Karrens (nächste Netzstraße) flutete sonst das ganze Fenster über die Wiese (gemessen 600 ms):
// darum erst die nächste Netzstraße im Fenster suchen (Feldabstand) und mit Schätzung dorthin fahren; gibt es keine, gilt für diese Suche die alte Regel
// (nur gebaute Wege bis zu ihrem Ende, wie G6c). ALTG merkt, dass BG.alt für diese eine Suche umgestellt ist.
var ALTG=false;
function rechnen(a){try{return rechnen0(a)}finally{if(ALTG){ALTG=false;BG().alt(false)}}}
function rechnen0(a){speicher();var G=WG(),B=BG(),d=a.daten,tab=a.tab,T=new Array(FEN*FEN),BU=new Array(FEN*FEN),i,p=a.p,seed=a.seed>>>0;
 for(i=0;i<FEN*FEN;i++){var o=tab[i*3],ty=tab[i*3+1],ob=tab[i*3+2];T[i]=null;BU[i]=ob>=0?d.subarray(ob,ob+BAUB):null;
  if(ty===1)T[i]=d.subarray(o,o+TERR);
  else if(ty===2){var r=new Uint8Array(G.GEL_BYTES);r.set(d.subarray(o,o+G.GEL_BYTES));G.gelaende({seed:seed,cx:umS(a.cx0+i%FEN),cy:a.cy0+((i/FEN)|0),daten:r});T[i]=r}}
 function idx(cx,cy){var dx=cx-a.cx0;if(dx<0)dx+=SX;else if(dx>=SX)dx-=SX;var dy=cy-a.cy0;return dx>=FEN||dy<0||dy>=FEN?-1:dy*FEN+dx}
 function hole(cx,cy){var j=idx(cx,cy);return j<0?null:T[j]}
 function holeB(cx,cy){var j=idx(cx,cy);return j<0?null:BU[j]}
 holeB.besucher=!!a.besucher;   // N12c2b2: Besucher meiden den Dienstweg (begehbar.js tempo)
 holeB.ort=a.orte&&a.orte.length&&OSm()?OSm().lupe(a.orte):null;   // N7a4a1: Sperrkarten der Orte im Fenster (begehbar.js)
 var OX=a.cx0*ST, OY=a.cy0*ST;
 function lokal(X,Y){var lx=X-OX;if(lx<0)lx+=WX;else if(lx>=WX)lx-=WX;var ly=Y-OY;return lx<0||lx>=FS||ly<0||ly>=FS?-1:ly*FS+lx}
 stamp++;if(stamp>4e9){temS.fill(0);stp.fill(0);zu.fill(0);stamp=1}
 function tp(u){if(temS[u]===stamp)return tem[u];temS[u]=stamp;var X=umX(OX+u%FS),Y=OY+((u/FS)|0),v=B.tempo(hole,holeB,seed,X,Y,p);v=v>0?v:0;if(v&&DM){var di=DM.get(u);if(di!==undefined&&(BRD[di*3+2]&2048))v=0}tem[u]=v;return v}
 function schritt(u,s){var lx=u%FS,ly=(u/FS)|0,nx=lx+DX[s],ny=ly+DY[s];if(nx<0||ny<0||nx>=FS||ny>=FS)return -1;
  if(!B.kante(holeB,umX(OX+lx),OY+ly,s,p))return -1;var v=ny*FS+nx;return tp(v)>0?v:-1}
 // N11b4a: Deck-Knoten NN+i je Brückenstück i, Feld DF[i]; DM Feld → Stück; EIN_ Bodenfeld → [Stück, Seite] (Aufgang); PF Pfeilerecken (für schräge Schritte)
 var BRD=a.bru&&a.bru.length>=3?a.bru:null,ND=BRD?Math.min((BRD.length/3)|0,MAXD):0,DF=null,DM=null,EIN_=null,PF=null;
 if(ND){DF=new Int32Array(ND);DM=new Map();EIN_=new Map();PF=new Set();
  for(i=0;i<ND;i++){var bu=lokal(BRD[i*3],BRD[i*3+1]);DF[i]=bu;if(bu>=0)DM.set(bu,i)}
  for(i=0;i<ND;i++){var fl=BRD[i*3+2],u0=DF[i];if(u0<0)continue;var lx0=u0%FS,ly0=(u0/FS)|0,db=B.WELT[p][3]||0;
   if(fl&1024)db=(db*(p===B.KARREN?(B.ALT?85:50):90)/100)|0;temS[NN+i]=stamp;tem[NN+i]=db;
   for(var c=0;c<4;c++)PF.add((ly0+(c>>1))*(FS+1)+lx0+(c&1));
   for(var b=0;b<4;b++)if(fl&(64<<b)){var gx=lx0+BDX[b],gy=ly0+BDY[b];if(gx<0||gy<0||gx>=FS||gy>=FS)continue;var gu=gy*FS+gx,E=EIN_.get(gu);if(!E)EIN_.set(gu,E=[]);E.push(i,b)}}}
 function feld(u){return u<NN?u:DF[u-NN]}
 var s0=lokal(a.x0,a.y0),z0=a.fern||AS?-1:lokal(a.x1,a.y1),zx=z0%FS,zy=(z0/FS)|0;
 var AS=!!a.anschl,TP=!!a.temp,ASK=false;
 if(AS&&p===B.KARREN&&!B.ALT&&!a.fern&&s0>=0){var nz=strasseNah(T,ANSCHLUSS[p],s0);if(nz>=0){AS=false;ASK=true;z0=nz;zx=z0%FS;zy=(z0/FS)|0}else{ALTG=true;B.alt(true)}}
 function aus(code,modus,L,kosten,knoten,orte,nk){var nF=L?L.length:0,nO=orte?orte.length:0,r=new Int32Array(KOPF+nF*2+nO+(TP?nF:0));
  r[0]=code;r[1]=modus;r[2]=nF;r[3]=kosten|0;r[4]=nO;r[5]=knoten|0;r[6]=nk|0;
  for(var j=0;j<nF;j++){var fj=feld(L[j]);r[KOPF+j*2]=umX(OX+fj%FS);r[KOPF+j*2+1]=OY+((fj/FS)|0)}for(j=0;j<nO;j++)r[KOPF+nF*2+j]=orte[j];if(TP)for(j=0;j<nF;j++)r[KOPF+nF*2+nO+j]=tem[L[j]];
  if(a.ebenen&&nF){var r2=new Int32Array(r.length+nF);r2.set(r);for(j=0;j<nF;j++)r2[r.length+j]=L[j]>=NN?1:0;r=r2}return r}
 var modus=a.fern?1:AS||ASK?2:0;
 if(s0<0||(!a.fern&&!AS&&z0<0)||!hole(a.x0>>6,a.y0>>6))return aus(2,modus);
 if(DM&&DM.has(s0)&&(a.e0===1||!tp(s0)))s0=NN+DM.get(s0);      // N11b4a: unter einem niedrigen Deck steht man oben
 else if(!tp(s0)){if(!a.startFrei)return aus(3,modus);tem[s0]=1}      // G6c: ein Karren auf einem gesperrten Feld (Weg darunter abgerissen) darf noch wegfahren
 if(!a.fern&&!AS&&!tp(z0)&&!(DM&&DM.has(z0)))return aus(4,modus);
 // Fernweg: Ziel ist jedes Feld mit Netzstraße, das das Profil benutzen darf, oder der nächste Ort; geschätzt wird zum nächsten Ort hin.
 // Liegt beides nicht im Fenster, endet der nahe Weg am Feld, das dem Ort am nächsten kommt (Teilweg, Kopf[7] = 1; der Karren holt in G6c das nächste Fenster).
 var AN=ANSCHLUSS[p],oA=-1,TX=a.x1,TY=a.y1;
 if(a.fern){if(!NETZ||NETZ.gen!==a.gen||!NETZ.nO)return aus(6,1);oA=naechster(a.x0,a.y0);TX=NETZ.pkt[oA*2];TY=NETZ.pkt[oA*2+1]}
 var zO=a.fern?lokal(TX,TY):-1;
 function rand(u){u=feld(u);var lx=u%FS,ly=(u/FS)|0;return lx===0||ly===0||lx===FS-1||ly===FS-1}
 function gebaut(u){u=feld(u);var X=umX(OX+u%FS),Y=OY+((u/FS)|0),b=holeB(X>>6,Y>>6);if(!b)return false;var g=b[GW+(((Y&63)<<6)|(X&63))];return ((g>>4)&3)===3&&B.GEBAUT[p][g&7]>0}
 function istZiel(u){u=feld(u);if(AS){var X0=umX(OX+u%FS),Y0=OY+((u/FS)|0),t0=hole(X0>>6,Y0>>6);return !!t0&&AN[t0[3*F+(((Y0&63)<<6)|(X0&63))]]===1}if(!a.fern)return u===z0;if(u===zO||(zO<0&&rand(u)))return true;var X=umX(OX+u%FS),Y=OY+((u/FS)|0),t=hole(X>>6,Y>>6);return !!t&&AN[t[3*F+(((Y&63)<<6)|(X&63))]]===1}
 function h(u){if(AS)return 0;u=feld(u);var dx,dy;if(a.fern){dx=Math.abs(umX(OX+u%FS)-TX);if(dx>WX-dx)dx=WX-dx;dy=Math.abs(OY+((u/FS)|0)-TY)}else{dx=u%FS-zx;dy=((u/FS)|0)-zy;if(dx<0)dx=-dx;if(dy<0)dy=-dy}
  return dx>dy?H_O*(dx-dy)+H_D*dy:H_O*(dy-dx)+H_D*dx}
 function rel(u,v,k){var g=gS[u]+((k/tem[v])|0);if(stp[v]===stamp&&g>=gS[v])return;stp[v]=stamp;gS[v]=g;par[v]=u;hPush(v,g+h(v))}
 hLen=0;stp[s0]=stamp;gS[s0]=0;par[s0]=-1;hPush(s0,h(s0));var gef=-1,knoten=0,u,s,v,best=s0,bestH=h(s0),endB=-1;
 while(hLen){u=hPop();if(zu[u]===stamp)continue;zu[u]=stamp;knoten++;
  if(istZiel(u)){gef=u;break}
  if(a.fern){var hu=h(u);if(hu<bestH){bestH=hu;best=u}}
  if(AS&&u!==s0&&(endB<0||gS[u]>gS[endB])&&gebaut(u))endB=u;
  if(u>=NN){var di=u-NN,fl=BRD[di*3+2],fu=DF[di],lx=fu%FS,ly=(fu/FS)|0,Xw=umX(OX+lx),Yw=OY+ly;      // N11b4a: oben auf dem Deck
   for(var b=0;b<4;b++){var nx=lx+BDX[b],ny=ly+BDY[b];if(nx<0||ny<0||nx>=FS||ny>=FS)continue;var nf=ny*FS+nx;
    if(fl&(4<<b)){var dj=DM.get(nf);if(dj!==undefined&&zu[NN+dj]!==stamp)rel(u,NN+dj,K_O)}
    else if((fl&(64<<b))&&zu[nf]!==stamp&&B.kante(holeB,Xw,Yw,3-b,p)&&tp(nf)>0)rel(u,nf,K_O)}
   continue}
  for(s=0;s<4;s++){v=schritt(u,s);if(v>=0&&zu[v]!==stamp)rel(u,v,K_O)}
  if(EIN_){var E=EIN_.get(u);if(E)for(var e=0;e<E.length;e+=2){var dk=E[e],fd=DF[dk];if(zu[NN+dk]!==stamp&&B.kante(holeB,umX(OX+fd%FS),OY+((fd/FS)|0),3-E[e+1],p))rel(u,NN+dk,K_O)}}
  for(s=0;s<4;s++){var s1=SCHR[s][0],s2=SCHR[s][1],ax=schritt(u,s1);if(ax<0)continue;var ay=schritt(u,s2);if(ay<0)continue;
   var d1=schritt(ax,s2);if(d1<0||d1!==schritt(ay,s1)||zu[d1]===stamp)continue;
   if(PF){var ex=u%FS+(DX[s1]+DX[s2]>0?1:0),ey=((u/FS)|0)+(DY[s1]+DY[s2]>0?1:0);if(PF.has(ey*(FS+1)+ex))continue}      // N11b4a: nicht schräg an einem Pfeiler vorbei
   rel(u,d1,K_D)}}
 var teil=0;if(gef<0&&AS){if(endB<0)return aus(5,2,null,0,knoten);gef=endB;teil=2}
 if(gef<0){if(!a.fern||best===s0)return aus(a.fern?5:1,modus,null,0,knoten);gef=best}
 if(a.fern&&feld(gef)!==zO){var X=umX(OX+feld(gef)%FS),Y=OY+((feld(gef)/FS)|0),tt=hole(X>>6,Y>>6);if(!tt||AN[tt[3*F+(((Y&63)<<6)|(X&63))]]!==1)teil=1}
 var L=[];for(u=gef;u!==-1;u=par[u])L.push(u);L.reverse();
 if(AS){var ra=aus(0,2,L,gS[gef],knoten);ra[7]=teil;return ra}
 if(!a.fern)return aus(0,0,L,gS[gef],knoten);
 // Netzstufe: nächster Ort am Start → nächster Ort am Ziel, Suche im Graphen (niedrigste Kosten zuerst)
 var R=netzRoute(p,oA,a.x1,a.y1),r;
 r=R?aus(0,1,L,gS[gef],knoten,R.orte,R.kosten):aus(6,1,L,gS[gef],knoten);r[7]=teil;return r}

function naechster(X,Y){var n=NETZ,best=-1,bd=Infinity;for(var i=0;i<n.nO;i++){var dx=Math.abs(n.pkt[i*2]-X);if(dx>WX-dx)dx=WX-dx;var dy=n.pkt[i*2+1]-Y,dd=dx*dx+dy*dy;if(dd<bd){bd=dd;best=i}}return best}
// Verbindungsart: 1 Pfad, 2 Straße, +4 mit Fähre, 8 Seeweg. Karren nicht auf Pfaden. Kosten = Länge (Pfad × 1,05, Vorschlag).
function netzRoute(p,A,X1,Y1){var n=NETZ;if(!n||!n.nO)return null;var Z=naechster(X1,Y1);if(A<0||Z<0)return null;
 if(A===Z)return{orte:[A],kosten:0};
 var nO=n.nO,g=new Int32Array(nO).fill(2147483647),vor=new Int32Array(nO).fill(-1),fertig=new Uint8Array(nO),K=n.kanten;hLen=0;g[A]=0;hPush(A,0);
 while(hLen){var u=hPop();if(fertig[u])continue;fertig[u]=1;if(u===Z)break;
  for(var j=n.ab[u];j<n.ab[u+1];j++){var e=n.ka[j],art=K[e*4+3],v=n.zu[j];if(fertig[v])continue;if(p===1&&!(art&8)&&(art&3)===1)continue;
   var c=g[u]+((art&3)===1&&!(art&8)?((K[e*4+2]*105/100)|0):K[e*4+2])+1;if(c<g[v]){g[v]=c;vor[v]=u;hPush(v,c)}}}
 if(!fertig[Z])return null;var L=[];for(var w=Z;w!==-1;w=vor[w])L.push(w);L.reverse();return{orte:L,kosten:g[Z]}}

var WS_={CODE:CODE,FEN:FEN,HALB:HALB,FS:FS,KOPF:KOPF,K_O:K_O,K_D:K_D,ANSCHLUSS:ANSCHLUSS,paket:paket,bruPaket:bruPaket,hochweg:function(v){if(v!=null)HW_AN=!!v;return HW_AN},rechnen:rechnen,netzBauen:netzBauen,netzSetzen:netzSetzen,netzHat:netzHat,netz:netz,netzRoute:netzRoute};
if(typeof module!=='undefined'&&module.exports)module.exports=WS_;else root.AT3WEG=WS_;
})(typeof self!=='undefined'?self:this);
