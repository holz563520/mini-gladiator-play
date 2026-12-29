// WAS DIE DATEI TUT: Nahverkehr ohne Spielstand rund um die Orte (AT3 Schritt LW2b, LEBEN_FAHRPLAN.md Teil A). Leute aus dem Ort auf kurzen Wegen im Umland:
// Bauern aufs Feld, Hirten auf die Weide, Holzfäller und Jäger in den Wald, Fischer ans Wasser, Gräber in die Grube, Bettler vor dem Tor, Wasserholer zum Bach,
// Wanderer ein Stück die Straße zum Nachbarort hinaus. Grundlage ist der echte Tagesplan jeder Person (LW4, tagesablauf.js): wer laut Plan draußen arbeitet (Plan „feld“),
// vor dem Tor bettelt (Plan „bettler“) oder im kleinen Ort ohne Brunnen bzw. Schenke auf dem Platz Feierabend macht, geht in diesem Zeitfenster vom Tor hinaus.
// Wege: vom Tor (dieselbe Stelle, an der Reisende ohne offenen Plan beginnen: Torring aus LW1b, strassenlinie.js TOR_R) die echte Straße (LW1a) entlang bis zur Abzweigung, dann ein kurzes Stück quer zum Platz
// (Fischer und Wasserholer zum nächsten Flusslauf aus weltgen.js flussLinien). Platz fest je Person (Stammfeld). Tempo wie LW5/LW7 (10 Felder je Spielminute).
// Übergabe an der Stadt (LW7): ist der Ort gerade geöffnet (stadtleben.js), entscheidet AT3STADTLEBEN.wo(ort, nr, tick): nur wer dort „draussen“ ist, steht im Umland,
// wer in der Stadt zu sehen, drinnen oder verreist ist, nicht. So steht niemand an zwei Stellen. Verreiste (p.reise) fehlen immer.
// Kerne (Regel 13): Weltkern (Fragen 'umlandOrte' und 'umland' in stadtleute.js): Orte im Ausschnitt über die Erdzellen, je Ort und Spieltag ein kleines Paket
// (Straßenstücke, Flusspunkte, Zeitfenster und Plätze der Leute). Hauptkern: Auswahl im Ausschnitt (alle SEL_MS), Obergrenze CAP (Handy kleiner), Lage aus der Uhr, Malen
// mit den Besucherblättern nach Stand (figurbild.js über den Kampfkern, wie stadtleben.js), Antippen öffnet die echte Person (stadtleute.js) mit „Doing now“.
// Nichts wird gespeichert: kein Spielstand, kein Fingerabdruck, keine Reise im Weltkern. Kosten hängen nur am Ausschnitt und an den Orten darin, nie an der Welt (Regel 14).
// NK12a (NAHANSICHT_FAHRPLAN.md): malen(…, N) legt die Figuren in den Korb N von gk/nah/leute.js (neue Nahansicht) statt zu malen; mit A.frei und ohne N malt es nur, wer dort nicht hineingehört.
// Nur in den Nahstufen und nur mit „Traffic“ an (weltkarte.js nahverkehr(f)). Zahlen sind Vorschläge (Regel 11). Notausschalter ?lw2b=0.
(function(root){
'use strict';
var Q=root.location&&root.location.search||'';
var AUS=/[?&]lw2b=0/.test(Q);
// ── Vorschläge (Regel 11) ──
var TEMPO=10, LINIE_MS=8, WARTE_MAX=5, R_UM=48, KLEIN_N=400, MAX_P=6000, TEIL=600, MAX_ORTE=12, MAX_ZELLEN=36, RAND=230, GW=600, ZF=1024, WX=GW*ZF, TAG=12000, MIN=1440;
var CAP_PC=400, CAP_HANDY=150, LODF=[1,.5,.25,.12], SEL_MS=250, ORTE_MS=800, ORTE_NEU=5000, MERK=24;
var HALB=[20,20,29,50,80,100,125,170];      // halbe Planbreite je Ortsgröße g (gemessen: G2 ≈ 58, G3 ≈ 100, G4 ≈ 160, G5 ≈ 200, G7 ≈ 340 Felder)
// Arten: 0 Feld, 1 Weide, 2 Wald, 3 Wasser (Fischer), 4 Grube, 5 Bettler vor dem Tor, 6 Wasserholer, 7 Wanderer
var ART=['feld','weide','wald','steg','grube','bettler','wasser','wanderer'];
var WEIT=[[3,30],[6,38],[10,44],[3,20],[6,30],[1,3],[3,14],[0,0]], QUER=[[2,12],[4,14],[4,12],[1,3],[2,10],[1,2.5],[2,6],[0,0]];
var T_ART={farm:0,plant:0,gather:0,tap:0,beekeep:0,herd:1,tame:1,fell:2,chop:2,hunt:2,trap:2,fish:3,dig:4,quarry:4,mine:4};
var BETTLER_ID={'beggar-guild':1,'rookery-court':1};
var HIN=['Off to the fields','Off to the pasture','Off to the woods','Off to the water','Off to the pit','Off to beg at the gate','Off to fetch water','Out for a walk'];
var DA_TXT={6:'Fetching water, the long way',7:'Halfway to the neighbours, reconsidering'};
var HEIM='Heading back to town';
function mix(a){a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b);return(a^a>>>16)>>>0}
function jetzt(){return root.performance?root.performance.now():Date.now()}
function hashP(k,nr){return mix((k+1)*0x9e3779b1^mix(nr+0x51ed))}      // wie stadtleben.js vorbereiten: dieselbe Person bekommt denselben Besuchertyp
function lib(n,glob){if(root[glob])return root[glob];if(typeof module!=='undefined'&&module.exports&&typeof require==='function')try{return require('./'+n)}catch(x){return null}
 if(typeof root.importScripts==='function')try{root.importScripts(n+Q)}catch(x){return null}return root[glob]||null}

// ══ Weltkern ══
// Ort zu einer Erdzelle (einmal je Ansicht der Welt)
function kVon(A,c){var M=A._nvK;if(!M){M=new Map();var n=A.kopf?A.kopf[0]:A.orte.length;for(var k=0;k<n&&k<A.orte.length;k++){var q=A.orte[k]&0xffffff;if(!M.has(q))M.set(q,k)}A._nvK=M}var r=M.get(c);return r==null?-1:r}
// Orte, deren Umland den Ausschnitt d = {u0, v0, u1, v1} (Weltfelder) berühren kann; nur über die Erdzellen des Ausschnitts (feste Höchstzahl), nächste zur Mitte zuerst
function orte(z,d){if(AUS)return null;var A=z&&z.wg&&z.wg.ans,RS=lib('reisen.js','AT3REISEN');if(!A||!A.ort||!RS||!RS.netzWeltkern||!RS.netzWeltkern(z))return null;var N=RS.netz(),P=N.pkt;
 var u0=+d.u0-RAND,u1=+d.u1+RAND,v0=+d.v0-RAND,v1=+d.v1+RAND,cx0=Math.floor(u0/ZF),cx1=Math.floor(u1/ZF),cy0=Math.max(0,Math.floor(v0/ZF)),cy1=Math.min(299,Math.floor(v1/ZF));
 if((cx1-cx0+1)*(cy1-cy0+1)>MAX_ZELLEN)return{zuGross:true,orte:[]};var L=[],mu=(+d.u0+(+d.u1))/2,mv=(+d.v0+(+d.v1))/2;
 for(var cy=cy0;cy<=cy1;cy++)for(var cx=cx0;cx<=cx1;cx++){var c=cy*GW+((cx%GW)+GW)%GW;if(!(A.ort[c]&15))continue;var k=kVon(A,c);if(k<0||k*2+1>=P.length)continue;
  var x=P[k*2]+Math.round((mu-P[k*2])/WX)*WX,y=P[k*2+1];if(x<u0||x>u1||y<v0||y>v1)continue;L.push([(x-mu)*(x-mu)+(y-mv)*(y-mv),{k:k,x:P[k*2],y:y}])}
 L.sort(function(a,b){return a[0]-b[0]});return{orte:L.slice(0,MAX_ORTE).map(function(e){return e[1]})}}

// Straßenstück einer Kante e ab Ort k (Weltfelder relativ zum Ortspunkt, x über die Naht entfaltet), höchstens lmax Felder lang
function strasse(A,seed,SLI,N,k,b,e,lmax){var l=SLI&&SLI.linie?SLI.linie(A,seed,e):null,P=N.pkt,x0=P[k*2],y0=P[k*2+1],X=[],Y=[],S=[];
 if(l){var rueck=A.kanten[e*4]!==k,n=l.x.length,sl=0,px=0,py=0;
  for(var q=0;q<n;q++){var i=rueck?n-1-q:q,dx=l.x[i]-x0,dy=l.y[i]-y0;dx-=Math.round(dx/WX)*WX;if(q)sl+=Math.hypot(dx-px,dy-py);X.push(dx);Y.push(dy);S.push(sl);px=dx;py=dy;if(sl>lmax)break}
  return{X:Float32Array.from(X),Y:Float32Array.from(Y),S:Float32Array.from(S),len:sl,ganz:l.len,b:b,fein:1}}
 var bx=P[b*2]-x0,by=P[b*2+1]-y0;bx-=Math.round(bx/WX)*WX;var L=Math.hypot(bx,by)||1,m=Math.min(L,lmax);      // Ersatz: Gerade zum Nachbarort (Linie noch nicht da, ?lw1a=0)
 return{X:Float32Array.from([0,bx*m/L]),Y:Float32Array.from([0,by*m/L]),S:Float32Array.from([0,m]),len:m,ganz:L,b:b,fein:0}}
// Punkt auf dem Straßenstück in Länge s, dazu die Richtung (Einheitsvektor)
function punkt(R,s){var S=R.S,n=S.length;if(n<2)return[R.X[0]||0,R.Y[0]||0,1,0];if(s<=0)s=0;if(s>=S[n-1])s=S[n-1];var lo=0,hi=n-1;while(hi-lo>1){var m=(lo+hi)>>1;if(S[m]<=s)lo=m;else hi=m}
 var d=S[hi]-S[lo],f=d>0?(s-S[lo])/d:0,dx=R.X[hi]-R.X[lo],dy=R.Y[hi]-R.Y[lo],l=Math.hypot(dx,dy)||1;return[R.X[lo]+dx*f,R.Y[lo]+dy*f,dx/l,dy/l]}
// Tor: wo die Straße das Planquadrat (halbe Breite h) verlässt
function torS(R,h){for(var i=0;i<R.S.length;i++)if(Math.abs(R.X[i])>h||Math.abs(R.Y[i])>h){if(!i)return 0;var a=i-1,ux=R.X[i]-R.X[a],uy=R.Y[i]-R.Y[a],f=1,t;
  if(ux&&Math.abs(R.X[i])>h){t=((R.X[i]>0?h:-h)-R.X[a])/ux;if(t>=0&&t<f)f=t}if(uy&&Math.abs(R.Y[i])>h){t=((R.Y[i]>0?h:-h)-R.Y[a])/uy;if(t>=0&&t<f)f=t}return R.S[a]+(R.S[i]-R.S[a])*f}
 return R.len}
function draussen(x,y,h){return Math.max(Math.abs(x),Math.abs(y))>=h+1}
// Tor wie strassenlinie.js ende (LW1b, Ort ohne offenen Plan): erster Punkt der Linie mit Abstand (Quadratring) ≥ R, dieselbe Stelle wie der Anfang der Reisenden
function torP(R,r){for(var i=0;i<R.S.length;i++)if(Math.max(Math.abs(R.X[i]),Math.abs(R.Y[i]))>=r)return R.S[i];return R.len}
// Flusspunkte rund um den Ort (Erdzelle und Nachbarn), außerhalb des Plans und in Reichweite, nächste zuerst
function fluss(A,seed,G,x0,y0,h){if(!G||!G.flussLinien||!A.flu)return[];var cx=Math.floor(x0/ZF),cy=Math.floor(y0/ZF),L=[];
 for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){var y=cy+dy;if(y<0||y>=300)continue;var x=((cx+dx)%GW+GW)%GW,F;try{F=G.flussLinien(seed,A,x,y)}catch(e){F=[]}var vx=(cx+dx-x)*ZF;
  for(var i=0;i<F.length;i++){var f=F[i];for(var j=0;j<f.x.length;j++){var px=f.x[j]+vx-x0,py=f.y[j]-y0;px-=Math.round(px/WX)*WX;var r=Math.hypot(px,py);
   if((Math.abs(px)>h+1||Math.abs(py)>h+1)&&r<=h+R_UM)L.push([r,px,py])}}}
 L.sort(function(a,b){return a[0]-b[0]});return L.slice(0,24).map(function(e){return[e[1],e[2]]})}

// Paket je Ort und Spieltag. c = {z, TA, TD, O (stadtleute-Ort), L (stadtleute), WO (wohnort), tag, wer(nr) → Person mit reise und wohn}
function paket(c){if(AUS)return null;var t0=jetzt(),von=Math.max(0,c.von|0),z=c.z,A=z&&z.wg&&z.wg.ans,RS=lib('reisen.js','AT3REISEN'),O=c.O,TA=c.TA,TD=c.TD,tg=c.tag|0;
 if(!A||!O||!TA||!TD||!RS||!RS.netzWeltkern||!RS.netzWeltkern(z))return null;
 var seed=z.wg.seed>>>0,N=RS.netz(),k=O.k|0,SLI=lib('strassenlinie.js','AT3STRASSENLINIE'),G=lib('weltgen.js','AT3WG'),SF=lib('stadtfigur.js','AT3STADTFIGUR');
 var gg=Math.max(0,Math.min(7,O.g|0)),lw1b=!!(SLI&&SLI.TOR_R&&!SLI.AUS1B),h=lw1b?(SLI.TOR_R[gg]||SLI.TOR_R[3])+(SLI.TOR_AUS|0):HALB[gg],x0=N.pkt[k*2],y0=N.pkt[k*2+1],E=[];      // Tor wie LW1b (Torring der Reisenden), ohne LW1b das Planquadrat
 for(var j=N.ab[k];j<N.ab[k+1];j++){var e=N.ka[j];if(A.kanten[e*4+3]&8)continue;E.push([e,N.zu[j]])}      // Seewege und Fähren nicht (B12)
 var fehlt=function(){return SLI&&SLI.linie&&!SLI.AUS&&E.some(function(q){return !SLI.linie(A,seed,q[0])})};if(fehlt()&&SLI.arbeiten){SLI.arbeiten(LINIE_MS);if(fehlt()&&!c.eilig)return{warte:true,k:k,tag:tg,ms:jetzt()-t0}}      // Linien fehlen noch: kurz rechnen, sonst später noch einmal fragen (nie lange Pausen im Weltkern)
 var R=E.map(function(q){var s=strasse(A,seed,SLI,N,k,q[1],q[0],600);s.sg=lw1b?torP(s,h):torS(s,h);return s}).filter(function(s){return s.len>s.sg+2});      // in jedem Teil gleich (Speicher der Linien), geschickt nur mit Teil 0
 var FL=R.length?fluss(A,seed,G,x0,y0,h):[],FP=FL.map(function(p){var b=null,bd=1e9;R.forEach(function(s,ri){for(var i=0;i<s.S.length;i++){if(s.S[i]<s.sg+1)continue;var d=Math.hypot(s.X[i]-p[0],s.Y[i]-p[1]);if(d<bd){bd=d;b=[ri,s.S[i],s.X[i],s.Y[i]]}}});
  if(!b||bd>30)return null;var ux=b[2]-p[0],uy=b[3]-p[1],l=Math.hypot(ux,uy)||1;return[b[0],b[1],p[0]+ux/l-b[2],p[1]+uy/l-b[3]]}).filter(Boolean);      // Ufer: 1 Feld vor dem Wasser
 var hatBr=false,hatSch=false;
 O.geb.forEach(function(g){if(TD.orte.brunnen.ids.indexOf(g.id)>=0)hatBr=true;if(TD.orte.schenke.ids.indexOf(g.id)>=0)hatSch=true});
 // Kandidaten: Belegschaft der Draußen-Betriebe und Bettlergilden, im kleinen Ort ohne Brunnen oder Schenke alle
 var K=[],klein=O.n<=KLEIN_N;
 if(klein)for(var a=0;a<O.n;a++)K.push(a);
 else O.geb.forEach(function(g){if(T_ART[g.t]==null&&!BETTLER_ID[g.id])return;K.push(g.kopf);for(var q=0;q<g.vor;q++)K.push(g.f0+q);for(q=0;q<g.arb;q++)K.push(g.ab+q)});
 if(K.length>MAX_P)K.length=MAX_P;var zahl=K.length,bis=Math.min(zahl,c.bis==null?zahl:Math.max(von,c.bis|0));
 var TUN=Object.keys(TD.tun||{}),TI={};TUN.forEach(function(id,i){TI[id]=i});var ti=function(id){var i=TI[id];if(i==null){i=TI[id]=TUN.length;TUN.push(id)}return i};
 var nr=[],art=[],st=[],hh=[],an=[],wb=[],rj=[],rs=[],ox=[],oy=[],so=[0],sAb=[],sTun=[],pz=0;
 function gang(p,q,A0,W0,segs,i0,i1){if(!R.length||W0-A0<6)return;var hs=hashP(k,p.nr),h2=mix(hs^0x6e4a5b),ri=h2%R.length,Rr=R[ri],s,dx=0,dy=0;
  if((q===3||q===6)&&FP.length){var f=FP[(h2>>>4)%FP.length];ri=f[0];Rr=R[ri];s=f[1];dx=f[2];dy=f[3]}
  else if(q===7){var bis=Math.min(Rr.ganz-30,Rr.len),zeit=(W0-A0-10)/2*TEMPO;s=Math.min(bis,Rr.sg+zeit);if(s-Rr.sg<15)return}
  else{var w=WEIT[q],u=QUER[q],f1=((h2>>>8)&1023)/1023,f2=((h2>>>18)&1023)/1023,sd0=(u[0]+(u[1]-u[0])*f2)*((h2>>>30)&1?1:-1),ok=false;s=Math.min(Rr.len-1,Rr.sg+w[0]+(w[1]-w[0])*f1);
   for(var v=0;v<12&&!ok;v++){var pt=punkt(Rr,s),sd=v&1?-sd0:sd0;dx=-pt[3]*sd;dy=pt[2]*sd;ok=draussen(pt[0],pt[1],h)&&draussen(pt[0]+dx,pt[1]+dy,h)&&draussen(pt[0]+dx/2,pt[1]+dy/2,h);if(!ok&&(v&1))s=Math.min(Rr.len-1,s+4)}      // Platz nie im Torring: andere Seite, sonst weiter hinaus
   if(!ok){dx=0;dy=0}}
  if(s<=Rr.sg)return;var fs=SF&&SF.figurStand?SF.figurStand(p):2,hl=SF&&SF.haltung?SF.haltung(p):null;if(fs===0&&hl===3)fs=1;
  nr.push(p.nr);art.push(q);st.push(fs);hh.push(hs);an.push(A0);wb.push(W0);rj.push(ri);rs.push(s);ox.push(dx);oy.push(dy);
  for(var i=i0;i<=i1;i++){sAb.push(segs[i].ab);sTun.push(ti(segs[i].tun))}so.push(sAb.length)}
 for(var ii=von;ii<bis;ii++){var p=c.wer(K[ii]);if(!p||p.reise)continue;pz++;var g=p.geb>=0?O.geb[p.geb]:null,T=TA.tag(TD,O,p.nr,tg,{L:c.L,WO:c.WO,p:p,wohn:p.wohn||null});if(!T)continue;
  var S=T.segs,ta=g?T_ART[g.t]:null,i=0;
  while(i<S.length){var sg=S[i];if(sg.art!=='da'){i++;continue}var o=sg.ort&&sg.ort.art,q=-1;
   if(T.plan==='feld'&&o==='arbeit'&&ta!=null)q=ta;
   else if(T.plan==='bettler'&&o==='tor')q=5;
   else if(klein&&o==='platz'&&(sg.tun==='pause'||sg.tun==='feierabend')){var hz=mix(hashP(k,p.nr)^Math.imul(tg+1,0x2545f491));if(!hatSch&&sg.tun==='feierabend'&&hz%3===0)q=7}
   else if(klein&&o==='brunnen'&&(sg.tun==='pause'||sg.tun==='feierabend')&&(mix(hashP(k,p.nr)^Math.imul(tg+3,0x2545f491))&1))q=6;      // Wasserholer: im kleinen Ort jeder zweite Brunnengang hinaus an Bach oder Quelle
   if(q<0){i++;continue}var j2=i;while(j2+1<S.length&&S[j2+1].art==='da'&&S[j2+1].ort&&S[j2+1].ort.art===o&&(q<5||S[j2+1].tun===sg.tun))j2++;
   gang(p,q,S[i].ab,S[j2].bis,S,i,j2);i=j2+1}}
 var en=TUN.map(function(id){var x=TD.tun&&TD.tun[id];return x&&x.en||id});
 return{k:k,name:O.name||'',tag:tg,von:von,bis:bis,zahl:zahl,mehr:bis<zahl,x:x0,y:y0,h:h,klein:klein,strassen:von?null:R.map(function(s){return{X:s.X,Y:s.Y,S:s.S,len:s.len,ganz:s.ganz,sg:s.sg,b:s.b,fein:s.fein}}),fluss:FP.length,
  n:nr.length,nr:Int32Array.from(nr),art:Uint8Array.from(art),st:Uint8Array.from(st),hs:Uint32Array.from(hh),an:Float32Array.from(an),w:Float32Array.from(wb),j:Uint8Array.from(rj),
  s:Float32Array.from(rs),ox:Float32Array.from(ox),oy:Float32Array.from(oy),so:Int32Array.from(so),sAb:Float32Array.from(sAb),sTun:Uint8Array.from(sTun),tun:TUN,en:en,
  kandidaten:pz,ms:jetzt()-t0}}

// Teile eines Pakets zusammensetzen (Hauptkern): Gänge hintereinander, Abschnitte mit verschobenem Anfang
function zusammen(L){if(L.length===1)return L[0];var P0=L[0],n=0,ns=0;L.forEach(function(x){n+=x.n;ns+=x.sAb.length});var r={};for(var q in P0)r[q]=P0[q];
 function cat(f,T){var a=new T(n),o=0;L.forEach(function(x){a.set(x[f],o);o+=x.n});return a}
 r.n=n;r.nr=cat('nr',Int32Array);r.art=cat('art',Uint8Array);r.st=cat('st',Uint8Array);r.hs=cat('hs',Uint32Array);r.an=cat('an',Float32Array);r.w=cat('w',Float32Array);r.j=cat('j',Uint8Array);
 r.s=cat('s',Float32Array);r.ox=cat('ox',Float32Array);r.oy=cat('oy',Float32Array);r.sAb=new Float32Array(ns);r.sTun=new Uint8Array(ns);r.so=new Int32Array(n+1);
 var gi=0,si=0,ms=0;L.forEach(function(x){r.sAb.set(x.sAb,si);r.sTun.set(x.sTun,si);for(var i=0;i<x.n;i++)r.so[gi+i]=x.so[i]+si;gi+=x.n;si+=x.sAb.length;ms+=x.ms});r.so[n]=ns;
 r.tun=L[L.length-1].tun;r.en=L[L.length-1].en;r.kandidaten=L.reduce(function(s,x){return s+x.kandidaten},0);r.mehr=false;r.bis=r.zahl;r.ms=ms;r.teilMaxMs=Math.max.apply(null,L.map(function(x){return x.ms}));return r}
// ══ Lage (Hauptkern und Prüfung): Gang i von Paket P zur Minute m → {x, y (Weltfelder), gehe, zurueck, art, tun (Text)} oder null ══
function dauer(P,i){var R=P.strassen[P.j[i]],al=P.s[i]-R.sg,qu=Math.hypot(P.ox[i],P.oy[i]),tot=al+qu,d=tot/TEMPO,f=P.w[i]-P.an[i];if(f<2*d+2)d=Math.max(0,(f-2)/2);if(d<=0)d=f/2.01;return{al:al,qu:qu,tot:tot,d:d}}
function lage(P,i,m){var a=P.an[i],b=P.w[i];if(!(m>=a&&m<b))return null;var R=P.strassen[P.j[i]],D=dauer(P,i),q=1,zur=false;
 if(m-a<D.d)q=(m-a)/D.d;else if(b-m<D.d){q=(b-m)/D.d;zur=true}
 var d=q*D.tot,x,y;if(d<=D.al){var p=punkt(R,R.sg+d);x=p[0];y=p[1]}else{var p2=punkt(R,P.s[i]),f=D.qu>0?(d-D.al)/D.qu:1;x=p2[0]+P.ox[i]*f;y=p2[1]+P.oy[i]*f}
 var gehe=q<1,txt;if(gehe)txt=zur?HEIM:HIN[P.art[i]];else if(DA_TXT[P.art[i]])txt=DA_TXT[P.art[i]];else{var s0=P.so[i],s1=P.so[i+1],ti=s0;for(var j=s0;j<s1;j++)if(P.sAb[j]<=m)ti=j;txt=P.en[P.sTun[ti]]||'';var tu=P.tun[P.sTun[ti]]}
 return{x:P.x+x,y:P.y+y,gehe:gehe,zurueck:zur,art:P.art[i],tun:tu||(gehe?'unterwegs':''),txt:txt}}

// ══ Hauptkern ══
var O=null,LA=null,ORTE=new Map(),VIS=[],VKEY='',VZEIT=0,VFRAGT=false,PFRAGT=false,SEL=null,LISTE=[],LISTEN=[],HANDY=false,CAP=CAP_PC,S64=null,MASS=null,BL=new Map(),WUNSCH=new Map(),WART=false,FEHLER=0,ANZ=null;
var M={gezeigt:0,aktiv:0,kandidaten:0,cap:0,orte:0,pakete:0,paketMs:0,paketMaxMs:0,selMs:0,selMaxMs:0,ms:0,maxMs:0,woVersteckt:0,anfragen:0,blaetter:0};
function handy(){try{return !!(root.matchMedia&&root.matchMedia('(pointer:coarse)').matches)&&Math.min(root.screen.width,root.screen.height)<900}catch(x){return false}}
function rechteck(CX,CY,Z,W,H){var hb=W/2*Z,hh=H/2*Z,R=6,uu=[],vv=[];[[CX-hb,CY-hh],[CX+hb,CY-hh],[CX-hb,CY+hh+64],[CX+hb,CY+hh+64]].forEach(function(p){uu.push((p[0]/32+p[1]/16)/2);vv.push((p[1]/16-p[0]/32)/2)});
 var r={u0:Math.min.apply(null,uu)-R,u1:Math.max.apply(null,uu)+R,v0:Math.min.apply(null,vv)-R,v1:Math.max.apply(null,vv)+R};r.key=Math.round(r.u0/16)+':'+Math.round(r.v0/16)+':'+Math.round((r.u1-r.u0)/16);return r}
function wrapU(u,x){return u+Math.round((x-u)/WX)*WX}
// Orte im Ausschnitt und ihre Pakete holen (je eine Anfrage gleichzeitig)
function holen(R,tag){var t=Date.now();
 if(!VFRAGT&&(R.key!==VKEY&&t-VZEIT>=ORTE_MS||t-VZEIT>=ORTE_NEU)){VFRAGT=true;VZEIT=t;var key=R.key;M.anfragen++;
  O.umland({frage:'umlandOrte',u0:Math.floor(R.u0),v0:Math.floor(R.v0),u1:Math.ceil(R.u1),v1:Math.ceil(R.v1)}).then(function(a){VFRAGT=false;if(!a||!a.orte)return;VKEY=key;VIS=a.orte.orte||[];M.orte=VIS.length;if(LA)LA.plan()},function(){VFRAGT=false})}
 if(PFRAGT)return;for(var i=0;i<VIS.length;i++){var o=VIS[i],e=ORTE.get(o.k);if(e&&(e.pk&&e.pk.tag===tag||e.fehl&&t-e.fehl<10000))continue;
  PFRAGT=true;M.anfragen++;(function(k,wn){var T=[];(function teil(von){O.umland({frage:'umland',k:k,tag:tag,von:von,bis:von+TEIL,eilig:wn>=WARTE_MAX}).then(function(a){var P=a&&a.umland;if(!P){PFRAGT=false;ORTE.set(k,{fehl:Date.now()});return}
   if(P.warte){PFRAGT=false;M.warte=(M.warte|0)+1;ORTE.set(k,{fehl:Date.now()-9500,wn:wn+1});return}      // Straßenlinien noch nicht fertig: in 0,5 s noch einmal
   if(P.ms>M.paketMaxMs)M.paketMaxMs=P.ms;T.push(P);if(P.mehr){M.anfragen++;return teil(P.bis)}PFRAGT=false;P=zusammen(T);      // in Teilen zu TEIL Personen: keine lange Pause im Weltkern
   ORTE.delete(k);ORTE.set(k,{pk:P});M.pakete++;M.paketMs=P.ms;while(ORTE.size>MERK)ORTE.delete(ORTE.keys().next().value);SEL=null;if(LA)LA.plan()},function(){PFRAGT=false;ORTE.set(k,{fehl:Date.now()})})})(0)})(o.k,(e&&e.wn)|0);return}}
// Weiteste Stelle eines Gangs vom Ortspunkt (einmal je Paket)
function weite(P){if(P.weit!=null)return P.weit;var r=P.h+2;for(var i=0;i<P.n;i++){var R=P.strassen[P.j[i]],p=punkt(R,P.s[i]),d=Math.hypot(p[0],p[1])+Math.hypot(P.ox[i],P.oy[i])+2;if(d>r)r=d}return P.weit=r}
// Auswahl: alle Gänge der Orte im Bild, die zur Minute m draußen im Ausschnitt sind; fest je Person gekappt; Übergabe an der Stadt über stadtleben.wo
function auswahl(R,m,tick,cap,mu){var t0=jetzt(),K=[],SLB=root.AT3STADTLEBEN,versteckt=0;
 VIS.forEach(function(o){var e=ORTE.get(o.k),P=e&&e.pk;if(!P)return;var dx=wrapU(P.x,mu)-P.x,r=weite(P),cx=P.x+dx;if(cx+r<R.u0||cx-r>R.u1||P.y+r<R.v0||P.y-r>R.v1)return;      // Umland ganz außerhalb: nichts rechnen
  for(var i=0;i<P.n;i++){if(!(m>=P.an[i]&&m<P.w[i]))continue;var L=lage(P,i,m);if(!L)continue;var x=L.x+dx;if(x<R.u0||x>R.u1||L.y<R.v0||L.y>R.v1)continue;K.push([P.hs[i],P,i])}});
 M.kandidaten=K.length;if(K.length>cap){K.sort(function(a,b){return a[0]-b[0]});K.length=cap}
 if(SLB&&SLB.wo&&!SLB.AUS7)K=K.filter(function(q){var r=SLB.wo(q[1].k,q[1].nr[q[2]],tick);if(r&&r.wo!=='draussen'){versteckt++;return false}return true});      // LW7: nur wer in der offenen Stadt draußen ist
 M.woVersteckt=versteckt;var ms=jetzt()-t0;M.selMs=ms;if(ms>M.selMaxMs)M.selMaxMs=ms;return{K:K,t:Date.now(),key:R.key,m:m}}
// Blätter wie stadtleben.js: das Blatt des Besuchertyps nach Stand (figurbild.js über den Kampfkern)
function farben(pal){var S=S64||root.AT3_64;return S.PALETTEN[pal||S.PALETTE].farben.map(function(f){return S.farbe(f)})}
function leinwand(w,h,px,pal){var P=farben(pal),c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data;
 for(var i=0;i<px.length;i++){var n=px[i];if(n===255)continue;var f=P[n];if(!f)continue;d[i*4]=f[0];d[i*4+1]=f[1];d[i*4+2]=f[2];d[i*4+3]=255}x.putImageData(im,0,0);return c}
function massVon(R){var P={};R.posen.forEach(function(p){P[p.id]=p.ab});return{w:R.fw,h:R.fh,ax:R.ax,ay:R.ay,P:P}}
var TYP=null;function typen(){if(TYP)return TYP;var SLB=root.AT3STADTLEBEN;if(SLB&&SLB.typen)return TYP=SLB.typen();var STN=[5,3,2,3,2,2,3],bag=[],T=[[],[],[],[],[],[],[]];STN.forEach(function(n,s){for(var i=0;i<n;i++)bag.push(s)});for(var t=0;t<60;t++)T[bag[t%bag.length]].push(t);return TYP=T}
function typVon(st,hs){var T=typen(),L=T[st]||T[2];return L[hs%L.length]}
function typBlatt(ty){var B=BL.get(ty);if(B)return B;if(!WUNSCH.has(ty))WUNSCH.set(ty,1);return null}
function bestellen(){if(WART||FEHLER>=3||!O||!O.anschluss||!WUNSCH.size)return;var ty=Array.from(WUNSCH.keys()).slice(0,8);WART=true;
 O.anschluss().then(function(KA){return KA.kfiguren({btypen:ty,bseed:O.seed()>>>0,lasten:false},'',O.V||'')}).then(function(R){if(!MASS)MASS=massVon(R);
  R.blaetter.forEach(function(b){BL.set(b.pid,{c:leinwand(b.w,b.h,b.p64,R.palette)})});ty.forEach(function(x){WUNSCH.delete(x)});M.blaetter=BL.size;FEHLER=0},function(e){FEHLER++;console.warn('Nahverkehr, Blätter:',e)})
  .then(function(){WART=false;if(LA)LA.plan()})}
// Malen: A = RHAPI aus weltkarte.js {g, cam(), tick(), hoeheBei(x,y), umX, zf(), plan(), cv}
function malen(A,CX,CY,Z,W,H,N){LA=A;if(N)LISTEN=[];else{LISTE=[];if(!A.frei)LISTEN=[]}var cam=A.cam();if(AUS||!O||cam.lod>=4){M.gezeigt=0;return false}
 var t0=jetzt(),g=A.g,tk=A.tick(),tag=Math.floor(tk/TAG),m=(tk-tag*TAG)*MIN/TAG,R=rechteck(CX,CY,Z,W,H),mu=cam.x,geht=false,n=0;
 M.minute=Math.round(m);M.tag=tag;holen(R,tag);var cap=Math.round(CAP*LODF[Math.min(3,cam.lod)]);M.cap=cap;M.aktiv=VIS.filter(function(o){var e=ORTE.get(o.k);return e&&e.pk}).length;
 if(!SEL||SEL.key!==R.key||Date.now()-SEL.t>=SEL_MS||Math.abs(SEL.m-m)>2)SEL=auswahl(R,m,tk,cap,mu);
 var D=[];SEL.K.forEach(function(q){var P=q[1],i=q[2],L=lage(P,i,m);if(!L)return;var X=wrapU(L.x,mu),dir=null;
  if(L.gehe){var L2=lage(P,i,m+.3);if(L2){var ddx=L2.x-L.x,ddy=L2.y-L.y;if(ddx||ddy)dir=ddx-ddy}geht=true}
  else{X+=(((P.hs[i]>>>8)&255)/255-.5)*.8;}      // kleine feste Streuung am Platz
  D.push({P:P,i:i,X:X,Y:L.y+(L.gehe?0:(((P.hs[i]>>>16)&255)/255-.5)*.8),q:X+L.y,L:L,d:dir})});
 if(!N)D.sort(function(a,b){return a.q-b.q});else if(D.length>N.max)D.sort(function(a,b){return a.P.hs[a.i]-b.P.hs[b.i]});var tt=jetzt();
 for(var j=0;j<D.length;j++){var e=D[j],h=A.hoeheBei(A.umX?A.umX(Math.floor(e.X)):Math.floor(e.X),Math.floor(e.Y));if(h==null)h=cam.z;
  var sx=((e.X-e.Y)*32-CX)/Z+W/2,sy=((e.X+e.Y)*16-h*8-CY)/Z+H/2;if(sx<-56||sy<-72||sx>W+56||sy>H+104)continue;if(A.frei&&A.frei(e.X,e.Y)!==!!N){if(N)N.rest++;continue}if(N&&N.L.length>=N.max)continue;
  var P=e.P,i=e.i,hs=P.hs[i],B=typBlatt(typVon(P.st[i],hs));n++;var wer={k:P.k,nr:P.nr[i],name:P.name,sx:sx,sy:sy,P:P,i:i};(N?LISTEN:LISTE).push(wer);
  if(!B||!MASS){if(N){N.lege(wer,null,0,0,0,0,e.X,e.Y,0,0);continue}g.fillStyle='#4a3f30';g.fillRect(Math.round(sx-3/Z),Math.round(sy-20/Z),Math.max(2,Math.round(6/Z)),Math.max(2,Math.round(20/Z)));continue}
  var Pm=MASS.P,col=Pm.stehen,tun=e.L.tun,re=e.d==null?((hs>>>3)&1):e.d>=0?0:1;
  if(e.L.gehe)col=Pm.gehen+((Math.floor(tt/110)+P.nr[i])&7);
  else if(tun==='feldarbeit'&&Pm.arbeiten!=null&&P.art[i]!==1)col=Pm.arbeiten+(Math.floor((tt+(hs&1023))/220)&3);
  else if((tun==='betteln'||tun==='pause')&&Pm.ausruhen!=null)col=Pm.ausruhen;
  else if(Pm.umschauen!=null&&(P.art[i]===1||P.art[i]===7))col=Pm.umschauen+((Math.floor((tt+(hs&4095))/900))&1);
  if(N){N.lege(wer,B.c,col*MASS.w,re*MASS.h,MASS.w,MASS.h,e.X,e.Y,MASS.ax,MASS.ay);continue}
  var kz=1/Z;g.drawImage(B.c,col*MASS.w,re*MASS.h,MASS.w,MASS.h,Math.round(sx-MASS.ax*kz),Math.round(sy-MASS.ay*kz),Math.max(1,Math.round(MASS.w*kz)),Math.max(1,Math.round(MASS.h*kz)))}
 M.gezeigt=A.frei?LISTE.length+LISTEN.length:n;bestellen();M.ms=jetzt()-t0;if(M.ms>M.maxMs)M.maxMs=M.ms;
 return geht||WART||VFRAGT||PFRAGT}
// Antippen: nächste gezeigte Figur → Profil der echten Person (stadtleute.js) mit „Doing now“
function bei(A,cx,cy){if(AUS||!LISTE.length&&!LISTEN.length||!O||!O.oeffnen||A.cam().lod>=4)return false;var cv=A.cv,r=cv.getBoundingClientRect(),f=cv.width/(r.width||1),px=(cx-r.left)*f,py=(cy-r.top)*f,best=null,bd=(14*f)*(14*f),Z=A.zf?A.zf():1;
 for(var i=0;i<LISTE.length;i++){var e=LISTE[i],dx=e.sx-px,dy=e.sy-10/Z-py,d=dx*dx+dy*dy;if(d<bd){bd=d;best=e}}
 for(i=0;i<LISTEN.length;i++){e=LISTEN[i];if(e.d&&!e.d.nr)continue;dx=e.sx-px;dy=e.sy-10/Z-py;d=dx*dx+dy*dy;if(d<bd){bd=d;best=e}}
 return best?zeig(best):false}
function zeig(best){if(!best||!O||!O.oeffnen)return false;
 ANZ=best;O.oeffnen({k:best.k,name:best.name,nr:best.nr});tunStart();return true}
var TUN={el:null,uhr:0};
function tunText(a,tick){var tg=Math.floor(tick/TAG),m=(tick-tg*TAG)*MIN/TAG,e=ORTE.get(a.k),P=e&&e.pk;if(!P||P.tag!==tg)return'';
 for(var i=0;i<P.n;i++)if(P.nr[i]===a.nr&&m>=P.an[i]&&m<P.w[i]){var L=lage(P,i,m);return L?L.txt:''}return''}
function tunStart(){if(TUN.uhr||typeof document==='undefined')return;TUN.uhr=setInterval(tunTakt,400);setTimeout(tunTakt,60)}
function tunTakt(){var vor=document.getElementById('leutePfad'),feld=document.getElementById('leute');if(!ANZ||!vor||feld&&feld.hidden||!LA){if(TUN.el)TUN.el.hidden=true;if(!ANZ){clearInterval(TUN.uhr);TUN.uhr=0}return}
 var txt=tunText(ANZ,LA.tick());if(!txt){if(TUN.el)TUN.el.hidden=true;return}
 var el=TUN.el;if(!el||!el.isConnected){el=TUN.el=document.createElement('p');el.id='lw2bTun';el.className='leise';el.innerHTML='<b>Doing now:</b> <span></span>'}
 if(el.previousSibling!==vor)vor.parentNode.insertBefore(el,vor.nextSibling);if(el.lastChild.textContent!==txt)el.lastChild.textContent=txt;el.hidden=false}
function tunZu(){ANZ=null;if(TUN.el)TUN.el.hidden=true}
// Anschluss im Spiel (spiel.js nvStart). o = {karte (AT3KARTE), umland(d) → Promise Antwort des Weltkerns, anschluss() → Promise KA, seed() → Zahl, V, oeffnen({k, name, nr})}
// LW8: Obergrenze aus dem Master-Editor (localStorage at3.lw8.obergrenzen umlandPc/umlandHandy, Regler in „Tagesablauf“), sofort im offenen Spiel (Ereignis 'storage'); ?lw8=0 nur Grundzahl
function grenze(){var c=HANDY?CAP_HANDY:CAP_PC;if(/[?&]lw8=0\b/.test(Q))return c;try{var g=JSON.parse(root.localStorage.getItem('at3.lw8.obergrenzen')||'null'),v=g?+(HANDY?g.umlandHandy:g.umlandPc):NaN;if(isFinite(v))c=Math.max(0,Math.min(2000,Math.round(v)))}catch(x){}return c}
function start(o){if(AUS||O)return false;O=o;HANDY=handy();CAP=grenze();try{root.addEventListener('storage',function(e){if(e.key==='at3.lw8.obergrenzen'){CAP=grenze();SEL=null;if(LA&&LA.plan)LA.plan()}})}catch(x){}S64=root.AT3_64||null;if(o.karte&&o.karte.nahverkehr)o.karte.nahverkehr({malen:malen,bei:bei,zeig:zeig});
 if(typeof document!=='undefined')document.addEventListener('click',function(e){var x=e.target;if(ANZ&&x&&x.closest&&x.closest('#leutePfad,#leuteZurueck,#leuteZu,#leuteInhalt'))tunZu()},true);return true}
function zustand(){var o={};for(var k in M)o[k]=M[k];o.aus=AUS;o.handy=HANDY;o.capGrund=CAP;o.pakete=ORTE.size;o.vis=VIS.map(function(v){var e=ORTE.get(v.k);return{k:v.k,n:e&&e.pk?e.pk.n:-1}});return o}

var NV={AUS:AUS,TEMPO:TEMPO,R_UM:R_UM,HALB:HALB,ART:ART,CAP_PC:CAP_PC,CAP_HANDY:CAP_HANDY,LODF:LODF,orte:orte,paket:paket,torP:torP,zusammen:zusammen,TEIL:TEIL,lage:lage,dauer:dauer,punkt:punkt,torS:torS,auswahl:auswahl,
 start:start,malen:malen,bei:bei,tunText:tunText,tunZu:tunZu,zustand:zustand,liste:function(){return LISTE.concat(LISTEN)},_orte:ORTE,_vis:function(v){if(v)VIS=v;return VIS},_setzeO:function(o){O=o},_cap:function(){return CAP}};
if(typeof module!=='undefined'&&module.exports)module.exports=NV;else root.AT3NAHVERKEHR=NV;
})(typeof self!=='undefined'?self:this);
