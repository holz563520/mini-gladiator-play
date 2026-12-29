// WAS DIE DATEI TUT: Tiere in der Welt (AT3 Schritt T2, 07.12.2026): Verhalten der Wildtiere im Sichtbereich – grasen, wandern, stehen, liegen, fliehen
// (vor Personen, dem Spieler in First Person, eigenen Hunden und Raubtieren), jagen (Wolf und Streuner hetzen Beute, nur als Bild: das Erlegen kommt mit T3/T6),
// Rudel und Herde folgen dem Leittier. Reine Rechnung ohne Bildschirm, läuft im Tierkern (tierwelt-kern.js, eigener Hintergrundkern) und in Node für Tests.
// Nur Tiere im Sichtbereich (Rechteck in Feldern plus Rand) werden bewegt, höchstens grenzen.aktiv (512, die nächsten zur Mitte); wer hinausläuft, wird mit
// seiner Lage gemerkt (höchstens grenzen.merk), kommt er wieder ins Bild, geht es dort weiter. Nichts davon ist Spielzustand: nicht gespeichert, gleiche
// Eingaben = gleiche Bewegung (Zufall je Tier aus der Kennung). Kosten (Regel 14): je Takt O(Tiere im Fenster) für die Auswahl, je Rechenschritt
// O(aktive Tiere × Nachbarn im Raster); nichts hängt an der Weltgröße. Begehbar entscheidet frei(x, y, art) des Aufrufers (Biom der Art, kein Wasser).
// Rechenschritt = grenzen.schritt Ticks (5 = ¼ s bei 1×), höchstens grenzen.schritteMax je Takt (schneller Vorlauf springt, statt zu rechnen).
// Liste der Tiere wie wildsicht.js: Float64Array [n, je Tier Kennung, x, y (Feld), Art, hp, Leittier]. Ausgabe: Float64Array [n, je Tier Kennung, x, y, Richtung
// (0 +x, 1 +y, 2 −y, 3 −x wie karren.js), Pose (0 stehen, 1 gehen, 2 rennen, 3 grasen, 4 liegen), Weg (Felder, für Schrittbilder), Zustand].
// Wiederverwendet (Regel 17): Kennung und Rudel aus tiere.js (Gruppe = Kartenstück und Gruppe, Glied 0 = Leittier), Mischer wie weltgen.js, Ruhebeschäftigungen
// wie die Tierschau (tierschau.js: grasen, liegen, auf und ab) und die Stier-Haltungen aus ST6 (Stand, Schritt, Grasen, Liegen).
// NK14b1 (29.12.2026): Tiere laufen um Hindernisse herum statt daran hängen zu bleiben (tierweg.js): Solange die Bahn frei ist, rechnet alles wie vorher; steht etwas im Weg (Haus, Ort, Wasser,
// falsches Biom), sucht das Tier einmal einen Weg und folgt ihm. frei(x, y, art, gast) des Aufrufers entscheidet. heimat(): wessen Platz in einem Gebäude oder Ort liegt, der lebt auf dem nächsten
// freien Feld; wer beim Bauen in ein Gebäude gerät, geht hinaus (raus). Gast (e.gast, vom Tierkern ausgesucht): streunende Köter und Bullen, die an manchen Tagen auf Straßen und Plätzen eines Orts sind und nur dort laufen.
// Ausgabe takt(): S.zwischen = Lagen nach jedem Rechenschritt (höchstens 3 je Takt vor der letzten), damit das Gleiten auf der Karte bei schnellem Spiel keine Hausecke abschneidet.
(function(root){
'use strict';
function WEG(){return root.AT3TIERWEG||(typeof module!=='undefined'&&module.exports?require('./tierweg.js'):null)}
var Z={RUHE:0,WANDERN:1,FLIEHEN:2,JAGEN:3,FOLGEN:4,LIEGEN:5,GRASEN:6};
var POSE={STEHEN:0,GEHEN:1,RENNEN:2,GRASEN:3,LIEGEN:4};
var TPS=20, ZELLE=8, MAX_STOER=64;
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function hz(id){return mix((id%4294967291)>>>0^mix(Math.floor(id/4294967296)+0x5bd1e995))}
function rnd(a){a.r=mix((a.r+0x9e3779b9)>>>0);return a.r/4294967296}
function zw(a,v,b){return v+rnd(a)*(b-v)}

// ── Daten: j = tierwelt.json, ids = Artkennungen in der Reihenfolge der Artnummern (tiere.json, danach Probearten) ──
function daten(j,ids){if(!j||!j.arten)throw new Error('tierwelt.json: arten fehlen');var G=j.grenzen||{},A=[],nach={},i;
 for(i=0;i<ids.length;i++)nach[ids[i]]=i;
 function art(id,s){var an=(s.anteil||[1,1,1,1]).slice(0,4),sum=an.reduce(function(x,y){return x+y},0)||1;
  return{id:id,gehen:+s.gehen||.6,rennen:+s.rennen||3,radius:+s.radius||6,flucht:+s.flucht||0,mensch:(s.flieht||[]).indexOf('mensch')>=0,
   fliehtA:(s.flieht||[]).filter(function(x){return nach[x]!=null}).map(function(x){return nach[x]}),
   jagt:(s.jagt||[]).filter(function(x){return nach[x]!=null}).map(function(x){return nach[x]}),jagdWeite:+s.jagdWeite||0,jagdDauer:+s.jagdDauer||10,jagdLust:+s.jagdLust||0,
   anteil:an.map(function(x){return x/sum}),bild:s.bild||{}}}
 var Q=Object.assign({},j.arten,(j.probe&&j.probe.arten)||{});
 for(i=0;i<ids.length;i++)A.push(Q[ids[i]]?art(ids[i],Q[ids[i]]):null);
 return{A:A,nach:nach,aktiv:G.aktiv||512,merk:G.merk||4096,schritt:G.schritt||5,schritteMax:G.schritteMax||48,rand:G.rand||8}}

function neu(P){return{P:P,L:[],A:new Map(),merk:new Map(),tick:-1,n:0,schritte:0,us:0,sprung:0,wege:0,zwischen:null,zwN:0}}

// Liste der Tiere im Fenster (wildsicht.js) übernehmen; weggefallene (erlegt, gefangen, Fenster verlassen) verschwinden.
function wild(S,buf,gaeste){var n=buf[0]|0,L=new Array(n),da=new Set();
 for(var i=0;i<n;i++){var o=1+i*6,id=buf[o];L[i]={id:id,x:buf[o+1]+.5,y:buf[o+2]+.5,a:buf[o+3]|0,leit:buf[o+5]===1};da.add(id)}
 (gaeste||[]).forEach(function(g){L.push({id:g.id,x:g.x,y:g.y,a:g.a,leit:false,gast:true});da.add(g.id)});
 S.L=L;S.A.forEach(function(a,id){if(!da.has(id))S.A.delete(id)});S.merk.forEach(function(v,id){if(!da.has(id))S.merk.delete(id)})}

function gruppe(id){return Math.floor(id/2048)}                 // Kartenstück × 16 + Gruppe (tiere.js kennung)
function glied(id){return Math.floor(id/64)%32}
function tierNeu(e,lg){var a={id:e.id,a:e.a,gast:!!e.gast,w:null,wi:0,wx:0,wy:0,wn:0,wz:0,wv:true,halb:null,fn:0,fw:0,fd:0,dw:-9,eng:0,wf:0,raus:null,hx:e.x,hy:e.y,x:lg?lg.x:e.x,y:lg?lg.y:e.y,leit:e.leit,gk:gruppe(e.id),m:glied(e.id),z:Z.RUHE,bis:0,tx:0,ty:0,
 dir:lg?lg.dir:(hz(e.id)>>>3)&3,weg:lg?lg.weg:0,ziel:-1,r:hz(e.id),v:1,fx:0,fy:0,pose:0,lauf:0};a.v=.85+rnd(a)*.3;return a}

// Sichtbereich: aktive Tiere wählen (die nächsten zur Mitte), Hinausgelaufene merken
function auswahl(S,b){var P=S.P,R=[],mx=(b.x0+b.x1)/2,my=(b.y0+b.y1)/2;
 for(var i=0;i<S.L.length;i++){var e=S.L[i];if(!P.A[e.a]||e.weg)continue;var a=S.A.get(e.id),lg=a||S.merk.get(e.id),x=lg?lg.x:e.x,y=lg?lg.y:e.y;
  if(x<b.x0||x>b.x1||y<b.y0||y>b.y1)continue;R.push({e:e,d:(x-mx)*(x-mx)+(y-my)*(y-my)})}
 if(R.length>P.aktiv){R.sort(function(p,q){return p.d-q.d||p.e.id-q.e.id});R.length=P.aktiv}
 var neuA=new Map();for(i=0;i<R.length;i++){var e2=R[i].e,a2=S.A.get(e2.id);if(!a2){a2=tierNeu(e2,S.merk.get(e2.id));S.merk.delete(e2.id)}neuA.set(e2.id,a2)}
 S.A.forEach(function(a,id){if(neuA.has(id))return;S.merk.delete(id);S.merk.set(id,{x:a.x,y:a.y,dir:a.dir,weg:a.weg});if(S.merk.size>P.merk)S.merk.delete(S.merk.keys().next().value)});
 S.A=neuA}

// Platz jedes Tiers prüfen (nach neuer Tierliste, neuen Sperrkarten oder neuem Tag). Q = {code(x, y): −1 unbekannt, 0 frei, sonst gesperrt; frei: wie takt; Gäste (e.gast) bleiben auf ihrer Straße}.
// Liefert Float64Array [n, je Tier Kennung, x, y] für alle, die nicht auf ihrem Feld aus der Liste stehen (x = −1: zurzeit nicht zu zeigen).
function heimat(S,Q){var P=S.P,R=[],W=WEG();
 function platz(x,y,a,weit){return W.nahes(x,y,weit||160,function(X,Y){return Q.code(X,Y)===0&&Q.frei(X,Y,a,false)})}
 for(var i=0;i<S.L.length;i++){var e=S.L[i],p=P.A[e.a];if(e.ox==null){e.ox=e.x;e.oy=e.y}var x=e.ox,y=e.oy,c=Q.code(Math.floor(x),Math.floor(y));e.weg=false;
  if(e.gast){if(c!==3)e.weg=true}else if(c<0)e.weg=true;else if(c>0){var n=platz(x,y,e.a);if(n){x=n[0];y=n[1]}else e.weg=true}
  e.x=x;e.y=y;var m=S.merk.get(e.id);if(m&&!Q.frei(Math.floor(m.x),Math.floor(m.y),e.a,e.gast))S.merk.delete(e.id);
  var a=S.A.get(e.id);if(a){a.hx=x;a.hy=y;if(a.w)a.w=null;if(!a.raus&&Q.code(Math.floor(a.x),Math.floor(a.y))>0&&!Q.frei(Math.floor(a.x),Math.floor(a.y),e.a,a.gast))a.raus=a.gast?[x,y]:platz(a.x,a.y,e.a,40)||[x,y]}
  if(e.weg)R.push(e.id,-1,-1);else if(x!==e.ox||y!==e.oy)R.push(e.id,x,y)}
 var out=new Float64Array(1+R.length);out[0]=R.length/3;out.set(R,1);return out}

// ── ein Rechenschritt ──
function richtung(dx,dy){return Math.abs(dx)>=Math.abs(dy)?(dx>=0?0:3):(dy>=0?1:2)}
// Schritt Richtung (tx, ty) mit Tempo v (Felder je Schritt). Freie Bahn: geradeaus. Hindernis in den nächsten 4 Feldern: Weg darum herum. true = bewegt, false = angekommen oder kein Weg
var SICHT=4;
// Der Blick wechselt erst, wenn die neue Richtung deutlich überwiegt: kein Zittern auf Schrägen
function blick(a,dx,dy){var q=a.dir,l=q===0?dx:q===3?-dx:q===1?dy:-dy;if(l>0&&(a.weg-a.dw<1||l>=(q===0||q===3?Math.abs(dy):Math.abs(dx))*.6))return;q=richtung(dx,dy);if(q!==a.dir){a.dir=q;a.dw=a.weg}}
function bewege(a,nx,ny,dx,dy,s){a.x=nx;a.y=ny;blick(a,dx,dy);a.weg+=s;a.lauf=s;return true}
function hinaus(a,v){var dx=a.raus[0]-a.x,dy=a.raus[1]-a.y,d=Math.hypot(dx,dy);if(d<=v+.01){bewege(a,a.raus[0],a.raus[1],dx,dy,d);a.raus=null;return true}return bewege(a,a.x+dx/d*v,a.y+dy/d*v,dx,dy,v)}
function gehe(a,tx,ty,v,frei,tick){if(a.raus)return hinaus(a,v);tick=tick||0;if(a.halb){if(Math.hypot(tx-a.halb[0],ty-a.halb[1])<1.5&&tick<a.halb[2])return false;a.halb=null}var dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy);
 if(a.w){if(a.wz!==a.z||(tick>=a.wn&&Math.hypot(tx-a.wx,ty-a.wy)>1.5))a.w=null;else return folge(a,v,frei)}
 if(d<.05)return false;var s=Math.min(d,v),ux=dx/d,uy=dy/d,nx=a.x+ux*s,ny=a.y+uy*s;
 if(Math.floor(nx)===Math.floor(a.x)&&Math.floor(ny)===Math.floor(a.y))return bewege(a,nx,ny,dx,dy,s);
 var offen=function(X,Y){return frei(X,Y,a.a,a.gast)},w=Math.min(d,Math.max(SICHT,s));
 if(WEG().strahl(a.x,a.y,a.x+ux*w,a.y+uy*w,offen))return bewege(a,nx,ny,dx,dy,s);
 if(tick<a.wf)return false;if(ZAEHLT&&ZAEHLT.rest--<=0)return true;var r=WEG().suche(a.x,a.y,tx,ty,offen);if(!r){a.wf=tick+TPS;return false}
 weg(a,r.pts,tx,ty,tick,r.voll);return folge(a,v,frei)}
function weg(a,pts,tx,ty,tick,voll){a.wv=voll;a.w=pts;a.wi=0;a.wx=tx;a.wy=ty;a.wz=a.z;a.wn=tick+TPS/2;if(ZAEHLT)ZAEHLT.wege++}
var ZAEHLT=null, SUCHEN=8;      // höchstens so viele Wegsuchen je Rechenschritt, der Rest kommt ¼ s später dran
// Dem gefundenen Weg folgen
function folge(a,v,frei){var x=a.x,y=a.y,r=v,p=a.w;while(r>1e-6&&a.wi<p.length){var dx=p[a.wi]-x,dy=p[a.wi+1]-y,d=Math.hypot(dx,dy);if(d<=r){x=p[a.wi];y=p[a.wi+1];r-=d;a.wi+=2}else{x+=dx/d*r;y+=dy/d*r;r=0}}
 if(a.wi>=p.length){a.w=null;if(!a.wv)a.halb=[a.wx,a.wy,a.wn+3*TPS]}      // Ziel nicht zu erreichen: hier ist Schluss, nicht hin und her
 if((Math.floor(x)!==Math.floor(a.x)||Math.floor(y)!==Math.floor(a.y))&&!frei(Math.floor(x),Math.floor(y),a.a,a.gast)){a.w=null;return false}
 var s=v-r;if(s<1e-6)return false;
 // Blick dorthin, wo der Weg in 3 Feldern ist, nicht zu jeder Stufe einer schrägen Gasse
 var vx=x,vy=y,b=3;for(var i=a.wi;i<p.length&&b>0;i+=2){var ex=p[i]-vx,ey=p[i+1]-vy,e=Math.hypot(ex,ey);if(e>b){vx+=ex/e*b;vy+=ey/e*b;b=0}else{vx=p[i];vy=p[i+1];b-=e}}
 return bewege(a,x,y,vx-a.x,vy-a.y,s)}
// Fliehen: geradewegs weg von der Gefahr wie immer; ist dort etwas im Weg, um das Hindernis herum
function fliehe(a,v,frei,tick){if(a.raus)return hinaus(a,v);var dx=a.x-a.fx,dy=a.y-a.fy,d=Math.hypot(dx,dy)||1;
 if(a.w&&a.wz===Z.FLIEHEN){var ok=folge(a,v,frei);if(!a.w){a.fw=tick+2*TPS;a.fd=Math.hypot(a.x-a.fx,a.y-a.fy)}return ok}
 a.w=null;if(tick<a.fw&&d>a.fd-1)return true;      // am Ende des Umwegs kurz sichern, statt gleich wieder zurückzulaufen; kommt die Gefahr näher, geht es weiter
 var ux=dx/d,uy=dy/d,nx=a.x+ux*v,ny=a.y+uy*v;
 if(Math.floor(nx)===Math.floor(a.x)&&Math.floor(ny)===Math.floor(a.y))return bewege(a,nx,ny,dx,dy,v);
 var offen=function(X,Y){return frei(X,Y,a.a,a.gast)},w=Math.max(SICHT,v);if(WEG().strahl(a.x,a.y,a.x+ux*w,a.y+uy*w,offen))return bewege(a,nx,ny,dx,dy,v);
 if(tick<a.wf)return false;if(ZAEHLT&&ZAEHLT.rest--<=0)return true;var r=WEG().flucht(a.x,a.y,a.fx,a.fy,18,offen);if(!r){a.wf=tick+TPS/2;if(++a.eng<4)return false;r=WEG().suche(a.x,a.y,a.fx-ux*8,a.fy-uy*8,offen);if(!r)return false}a.eng=0;      // in die Enge getrieben: nach 2 Sekunden Ausbruch an der Gefahr vorbei
 weg(a,r.pts,0,0,tick,true);return folge(a,v,frei)}
function ruhe(a,p,tick,schritt,frei){var w=rnd(a),an=p.anteil,dt;a.w=null;
 if(w<an[0]&&!a.gast){a.z=Z.GRASEN;dt=zw(a,4,12)}
 else if(w<an[0]+an[1]||(a.gast&&w<.6)){a.z=Z.WANDERN;var r=a.gast?14:p.radius;for(var k=0;k<(a.gast?16:6);k++){var wi=rnd(a)*6.2832,ri=Math.sqrt(rnd(a))*r;a.tx=a.hx+Math.cos(wi)*ri;a.ty=a.hy+Math.sin(wi)*ri;if(!frei||frei(Math.floor(a.tx),Math.floor(a.ty),a.a,a.gast))break}dt=zw(a,6,16)}
 else if(w<an[0]+an[1]+an[2]){a.z=Z.RUHE;dt=zw(a,2,6)}
 else{a.z=Z.LIEGEN;dt=zw(a,10,30)}
 a.bis=tick+Math.round(dt*TPS/schritt)*schritt;a.ziel=-1}
function raster(S){var R=new Map();S.A.forEach(function(a){var k=Math.floor(a.x/ZELLE)*65536+Math.floor(a.y/ZELLE),L=R.get(k);if(!L)R.set(k,L=[]);L.push(a)});return R}
function nahe(R,x,y,w,f){var x0=Math.floor((x-w)/ZELLE),x1=Math.floor((x+w)/ZELLE),y0=Math.floor((y-w)/ZELLE),y1=Math.floor((y+w)/ZELLE);
 for(var i=x0;i<=x1;i++)for(var j=y0;j<=y1;j++){var L=R.get(i*65536+j);if(L)for(var k=0;k<L.length;k++)f(L[k])}}
// nächste Bedrohung in Fluchtweite (Personen, Raubtiere; jagende Raubtiere werden früher bemerkt) oder null
function bedrohung(a,p,R,ST){if(!(p.flucht>0))return null;var best=null,bd=1e9,w=p.flucht,i;
 if(p.mensch)for(i=0;i<ST.length;i++){var s=ST[i];if(s.a>=0&&p.fliehtA.indexOf(s.a)<0)continue;var d=Math.hypot(s.x-a.x,s.y-a.y);if(d<w&&d<bd){bd=d;best=s}}
 if(p.fliehtA.length)nahe(R,a.x,a.y,w*1.5,function(b){if(b===a||p.fliehtA.indexOf(b.a)<0)return;var d=Math.hypot(b.x-a.x,b.y-a.y),ww=b.z===Z.JAGEN?w*1.5:w;if(d<ww&&d<bd){bd=d;best=b}});
 return best}
function schritt(S,tick,ST,frei){var P=S.P,sch=P.schritt,sek=sch/TPS,R=raster(S),leit=new Map();
 S.A.forEach(function(a){if(a.leit&&!a.gast)leit.set(a.gk,a)});ZAEHLT=S;S.rest=SUCHEN;
 S.A.forEach(function(a){var p=P.A[a.a];a.lauf=0;if(!p)return;if(a.raus){hinaus(a,p.rennen*.7*sek);return}
  var t=bedrohung(a,p,R,ST),L=!a.leit&&!a.gast?leit.get(a.gk):null;
  if(t){if(a.z!==Z.FLIEHEN)a.bis=tick+3*TPS;if(a.z!==Z.FLIEHEN||tick>=a.fn||Math.hypot(t.x-a.fx,t.y-a.fy)<3){if(a.z!==Z.FLIEHEN||Math.hypot(t.x-a.fx,t.y-a.fy)>=3)a.fn=tick+15;if(a.z!==Z.FLIEHEN||Math.hypot(t.x-a.fx,t.y-a.fy)>=3){a.fx=t.x;a.fy=t.y}else{a.fx+=(t.x-a.fx)*.5;a.fy+=(t.y-a.fy)*.5}}a.z=Z.FLIEHEN;a.halb=null;a.ziel=-1}      // zwischen zwei Gefahren nicht bei jedem Schritt umkehren
  if(a.z===Z.FLIEHEN){if(!t&&tick>=a.bis)ruhe(a,p,tick,sch,frei)
   else{if(!fliehe(a,p.rennen*a.v*sek,frei,tick))a.bis=Math.min(a.bis,tick+TPS)}
   return}
  // Rudel: jagt das Leittier, jagen alle mit
  if(L&&L.z===Z.JAGEN&&a.z!==Z.JAGEN){a.z=Z.JAGEN;a.ziel=L.ziel;a.bis=L.bis}
  if(a.z===Z.JAGEN){var b=S.A.get(a.ziel);if(!b||tick>=a.bis||Math.hypot(b.x-a.x,b.y-a.y)>p.jagdWeite*1.6||(L&&L.z!==Z.JAGEN)){a.z=Z.LIEGEN;a.bis=tick+Math.round(zw(a,8,15)*TPS/sch)*sch;a.ziel=-1;return}
   if(Math.hypot(b.x-a.x,b.y-a.y)<.6){a.z=Z.RUHE;a.bis=tick+2*TPS;a.ziel=-1;return}      // zugepackt und abgerutscht: die Beute zieht weiter (Erlegen kommt mit T3/T6)
   var o=a.leit?0:(a.m%3-1)*.8;if(!gehe(a,b.x+o,b.y-o,p.rennen*.92*a.v*sek,frei,tick)){a.z=Z.RUHE;a.bis=tick+2*TPS;a.ziel=-1}return}
  // Herde und Rudel: Abstand zum Leittier halten
  if(L){var sx=L.x+((a.m%3)-1)*1.3,sy=L.y+(Math.floor(a.m/3)%3-1)*1.3,dl=Math.hypot(sx-a.x,sy-a.y);
   if(dl>3||a.z===Z.FOLGEN){if(dl<.8||(a.z!==Z.FOLGEN&&tick<a.wf)){if(a.z===Z.FOLGEN||tick>=a.bis)ruhe(a,p,tick,sch,frei);if(a.z===Z.WANDERN)a.z=Z.RUHE;return}a.z=Z.FOLGEN;
    if(!gehe(a,sx,sy,(dl>8?p.rennen*.7:p.gehen*1.6)*a.v*sek,frei,tick)){a.wf=tick+4*TPS;ruhe(a,p,tick,sch,frei);if(a.z===Z.WANDERN)a.z=Z.RUHE}return}}      // Platz neben dem Leittier nicht zu erreichen: hier bleiben, später noch einmal
  if(!L&&a.z===Z.FOLGEN)ruhe(a,p,tick,sch,frei);      // das Leittier ist nicht mehr im Bild: selbst weitermachen statt auf es zu warten
  // Jagdlust: Leittier oder Einzelgänger sucht Beute in Jagdweite (nur bei einer neuen Entscheidung)
  if(tick>=a.bis&&p.jagt.length&&(a.leit||!L)&&rnd(a)*10<p.jagdLust){var bb=null,bd=1e9;
   nahe(R,a.x,a.y,p.jagdWeite,function(c){if(p.jagt.indexOf(c.a)<0)return;var d=Math.hypot(c.x-a.x,c.y-a.y);if(d<p.jagdWeite&&d<bd){bd=d;bb=c}});
   if(bb){a.z=Z.JAGEN;a.ziel=bb.id;a.bis=tick+Math.round(p.jagdDauer*TPS);return}}
  if(tick>=a.bis){ruhe(a,p,tick,sch,frei);if(L&&a.z===Z.WANDERN){a.tx=L.x+(rnd(a)-.5)*4;a.ty=L.y+(rnd(a)-.5)*4}}
  if(a.z===Z.WANDERN){if(Math.hypot(a.hx-a.x,a.hy-a.y)>p.radius*2.5){a.tx=a.hx;a.ty=a.hy}      // weit weg (nach Flucht oder Jagd): heim
   if(!gehe(a,a.tx,a.ty,p.gehen*a.v*sek,frei,tick))a.z=Z.RUHE}});
 S.schritte++}
function pose(a,p,sek){if(a.lauf>0)return a.lauf>p.gehen*1.4*a.v*sek?POSE.RENNEN:POSE.GEHEN;return a.z===Z.GRASEN?POSE.GRASEN:a.z===Z.LIEGEN?POSE.LIEGEN:POSE.STEHEN}

// Ein Takt: Sichtbereich b {x0,y0,x1,y1} (Felder, Rand wird hier zugegeben), Störer ST [{x,y,a}] (a −1 Person, sonst Artnummer, z. B. eigene Hunde),
// bis Tick tick rechnen. Liefert die Ausgabe (siehe Kopf).
function takt(S,b,ST,tick,frei){var t0=Date.now(),P=S.P,r=P.rand;
 auswahl(S,{x0:b.x0-r,y0:b.y0-r,x1:b.x1+r,y1:b.y1+r});
 ST=(ST||[]).slice(0,MAX_STOER);
 if(S.tick<0||tick<S.tick)S.tick=tick;
 var n=Math.floor((tick-S.tick)/P.schritt);if(n>P.schritteMax){S.sprung+=n-P.schritteMax;S.tick+=(n-P.schritteMax)*P.schritt;n=P.schritteMax}
 var ab=Math.max(0,n-4),zn=n?n-ab-1:0,ZW=zn?new Float32Array(S.A.size*zn*2):null,zi=0;
 for(var i=0;i<n;i++){S.tick+=P.schritt;schritt(S,S.tick,ST,frei);if(i>=ab&&i<n-1){zi=(i-ab)*2;S.A.forEach(function(a){ZW[zi]=a.x-a.hx;ZW[zi+1]=a.y-a.hy;zi+=zn*2})}}
 S.zwN=zn;S.zwischen=ZW;if(ZW){zi=0;S.A.forEach(function(a){for(var q=0;q<zn;q++){ZW[zi]+=a.hx-a.x;ZW[zi+1]+=a.hy-a.y;zi+=2}})}      // Abstand zur letzten Lage, klein genug für Float32
 var out=new Float64Array(1+S.A.size*7),o=1;
 S.A.forEach(function(a){var p=P.A[a.a];out[o++]=a.id;out[o++]=a.x;out[o++]=a.y;out[o++]=a.dir;out[o++]=n?pose(a,p,P.schritt/TPS):(a.pose||0);out[o++]=a.weg;out[o++]=a.z;if(n)a.pose=out[o-3]});
 out[0]=S.A.size;S.n=S.A.size;S.us=(Date.now()-t0)*1000;return out}

var TW={Z:Z,POSE:POSE,daten:daten,neu:neu,wild:wild,takt:takt,schritt:schritt,heimat:heimat,gehe:gehe,richtung:richtung,hz:hz,gruppe:gruppe,glied:glied};
if(typeof module!=='undefined'&&module.exports)module.exports=TW;else root.AT3TW=TW;
})(typeof self!=='undefined'?self:this);
