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
(function(root){
'use strict';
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

function neu(P){return{P:P,L:[],A:new Map(),merk:new Map(),tick:-1,n:0,schritte:0,us:0,sprung:0}}

// Liste der Tiere im Fenster (wildsicht.js) übernehmen; weggefallene (erlegt, gefangen, Fenster verlassen) verschwinden.
function wild(S,buf){var n=buf[0]|0,L=new Array(n),da=new Set();
 for(var i=0;i<n;i++){var o=1+i*6,id=buf[o];L[i]={id:id,x:buf[o+1]+.5,y:buf[o+2]+.5,a:buf[o+3]|0,leit:buf[o+5]===1};da.add(id)}
 S.L=L;S.A.forEach(function(a,id){if(!da.has(id))S.A.delete(id)});S.merk.forEach(function(v,id){if(!da.has(id))S.merk.delete(id)})}

function gruppe(id){return Math.floor(id/2048)}                 // Kartenstück × 16 + Gruppe (tiere.js kennung)
function glied(id){return Math.floor(id/64)%32}
function tierNeu(e,lg){var a={id:e.id,a:e.a,hx:e.x,hy:e.y,x:lg?lg.x:e.x,y:lg?lg.y:e.y,leit:e.leit,gk:gruppe(e.id),m:glied(e.id),z:Z.RUHE,bis:0,tx:0,ty:0,
 dir:lg?lg.dir:(hz(e.id)>>>3)&3,weg:lg?lg.weg:0,ziel:-1,r:hz(e.id),v:1,fx:0,fy:0,pose:0,lauf:0};a.v=.85+rnd(a)*.3;return a}

// Sichtbereich: aktive Tiere wählen (die nächsten zur Mitte), Hinausgelaufene merken
function auswahl(S,b){var P=S.P,R=[],mx=(b.x0+b.x1)/2,my=(b.y0+b.y1)/2;
 for(var i=0;i<S.L.length;i++){var e=S.L[i];if(!P.A[e.a])continue;var a=S.A.get(e.id),lg=a||S.merk.get(e.id),x=lg?lg.x:e.x,y=lg?lg.y:e.y;
  if(x<b.x0||x>b.x1||y<b.y0||y>b.y1)continue;R.push({e:e,d:(x-mx)*(x-mx)+(y-my)*(y-my)})}
 if(R.length>P.aktiv){R.sort(function(p,q){return p.d-q.d||p.e.id-q.e.id});R.length=P.aktiv}
 var neuA=new Map();for(i=0;i<R.length;i++){var e2=R[i].e,a2=S.A.get(e2.id);if(!a2){a2=tierNeu(e2,S.merk.get(e2.id));S.merk.delete(e2.id)}neuA.set(e2.id,a2)}
 S.A.forEach(function(a,id){if(neuA.has(id))return;S.merk.delete(id);S.merk.set(id,{x:a.x,y:a.y,dir:a.dir,weg:a.weg});if(S.merk.size>P.merk)S.merk.delete(S.merk.keys().next().value)});
 S.A=neuA}

// ── ein Rechenschritt ──
function richtung(dx,dy){return Math.abs(dx)>=Math.abs(dy)?(dx>=0?0:3):(dy>=0?1:2)}
var WINKEL=[0,.7854,-.7854,1.5708,-1.5708];
// Schritt Richtung (tx, ty) mit Tempo v (Felder je Schritt); weicht Gesperrtem bis 90° aus. true = bewegt.
function gehe(a,tx,ty,v,frei){var dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy);if(d<.05)return false;var s=Math.min(d,v),ux=dx/d,uy=dy/d;
 for(var k=0;k<WINKEL.length;k++){var c=Math.cos(WINKEL[k]),si=Math.sin(WINKEL[k]),vx=ux*c-uy*si,vy=ux*si+uy*c,nx=a.x+vx*s,ny=a.y+vy*s;
  if((Math.floor(nx)!==Math.floor(a.x)||Math.floor(ny)!==Math.floor(a.y))&&!frei(Math.floor(nx),Math.floor(ny),a.a))continue;
  a.x=nx;a.y=ny;a.dir=richtung(vx,vy);a.weg+=s;a.lauf=s;return true}
 return false}
function ruhe(a,p,tick,schritt){var w=rnd(a),an=p.anteil,dt;
 if(w<an[0]){a.z=Z.GRASEN;dt=zw(a,4,12)}
 else if(w<an[0]+an[1]){a.z=Z.WANDERN;var r=p.radius,wi=rnd(a)*6.2832,ri=Math.sqrt(rnd(a))*r;a.tx=a.hx+Math.cos(wi)*ri;a.ty=a.hy+Math.sin(wi)*ri;dt=zw(a,6,16)}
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
 S.A.forEach(function(a){if(a.leit)leit.set(a.gk,a)});
 S.A.forEach(function(a){var p=P.A[a.a];a.lauf=0;if(!p)return;
  var t=bedrohung(a,p,R,ST),L=!a.leit?leit.get(a.gk):null;
  if(t){if(a.z!==Z.FLIEHEN)a.bis=tick+3*TPS;a.z=Z.FLIEHEN;a.fx=t.x;a.fy=t.y;a.ziel=-1}
  if(a.z===Z.FLIEHEN){if(!t&&tick>=a.bis)ruhe(a,p,tick,sch)
   else{var dx=a.x-a.fx,dy=a.y-a.fy,d=Math.hypot(dx,dy)||1;if(!gehe(a,a.x+dx/d*4,a.y+dy/d*4,p.rennen*a.v*sek,frei))a.bis=Math.min(a.bis,tick+TPS)}
   return}
  // Rudel: jagt das Leittier, jagen alle mit
  if(L&&L.z===Z.JAGEN&&a.z!==Z.JAGEN){a.z=Z.JAGEN;a.ziel=L.ziel;a.bis=L.bis}
  if(a.z===Z.JAGEN){var b=S.A.get(a.ziel);if(!b||tick>=a.bis||Math.hypot(b.x-a.x,b.y-a.y)>p.jagdWeite*1.6||(L&&L.z!==Z.JAGEN)){a.z=Z.LIEGEN;a.bis=tick+Math.round(zw(a,8,15)*TPS/sch)*sch;a.ziel=-1;return}
   if(Math.hypot(b.x-a.x,b.y-a.y)<.6){a.z=Z.RUHE;a.bis=tick+2*TPS;a.ziel=-1;return}      // zugepackt und abgerutscht: die Beute zieht weiter (Erlegen kommt mit T3/T6)
   var o=a.leit?0:(a.m%3-1)*.8;gehe(a,b.x+o,b.y-o,p.rennen*.92*a.v*sek,frei);return}
  // Herde und Rudel: Abstand zum Leittier halten
  if(L){var sx=L.x+((a.m%3)-1)*1.3,sy=L.y+(Math.floor(a.m/3)%3-1)*1.3,dl=Math.hypot(sx-a.x,sy-a.y);
   if(dl>3||a.z===Z.FOLGEN){if(dl<.8){ruhe(a,p,tick,sch);return}a.z=Z.FOLGEN;gehe(a,sx,sy,(dl>8?p.rennen*.7:p.gehen*1.6)*a.v*sek,frei);return}}
  // Jagdlust: Leittier oder Einzelgänger sucht Beute in Jagdweite (nur bei einer neuen Entscheidung)
  if(tick>=a.bis&&p.jagt.length&&(a.leit||!L)&&rnd(a)*10<p.jagdLust){var bb=null,bd=1e9;
   nahe(R,a.x,a.y,p.jagdWeite,function(c){if(p.jagt.indexOf(c.a)<0)return;var d=Math.hypot(c.x-a.x,c.y-a.y);if(d<p.jagdWeite&&d<bd){bd=d;bb=c}});
   if(bb){a.z=Z.JAGEN;a.ziel=bb.id;a.bis=tick+Math.round(p.jagdDauer*TPS);return}}
  if(tick>=a.bis){ruhe(a,p,tick,sch);if(L&&a.z===Z.WANDERN){a.tx=L.x+(rnd(a)-.5)*4;a.ty=L.y+(rnd(a)-.5)*4}}
  if(a.z===Z.WANDERN){if(Math.hypot(a.hx-a.x,a.hy-a.y)>p.radius*2.5){a.tx=a.hx;a.ty=a.hy}      // weit weg (nach Flucht oder Jagd): heim
   if(!gehe(a,a.tx,a.ty,p.gehen*a.v*sek,frei))a.z=Z.RUHE}});
 S.schritte++}
function pose(a,p,sek){if(a.lauf>0)return a.lauf>p.gehen*1.4*a.v*sek?POSE.RENNEN:POSE.GEHEN;return a.z===Z.GRASEN?POSE.GRASEN:a.z===Z.LIEGEN?POSE.LIEGEN:POSE.STEHEN}

// Ein Takt: Sichtbereich b {x0,y0,x1,y1} (Felder, Rand wird hier zugegeben), Störer ST [{x,y,a}] (a −1 Person, sonst Artnummer, z. B. eigene Hunde),
// bis Tick tick rechnen. Liefert die Ausgabe (siehe Kopf).
function takt(S,b,ST,tick,frei){var t0=Date.now(),P=S.P,r=P.rand;
 auswahl(S,{x0:b.x0-r,y0:b.y0-r,x1:b.x1+r,y1:b.y1+r});
 ST=(ST||[]).slice(0,MAX_STOER);
 if(S.tick<0||tick<S.tick)S.tick=tick;
 var n=Math.floor((tick-S.tick)/P.schritt);if(n>P.schritteMax){S.sprung+=n-P.schritteMax;S.tick+=(n-P.schritteMax)*P.schritt;n=P.schritteMax}
 for(var i=0;i<n;i++){S.tick+=P.schritt;schritt(S,S.tick,ST,frei)}
 var out=new Float64Array(1+S.A.size*7),o=1;
 S.A.forEach(function(a){var p=P.A[a.a];out[o++]=a.id;out[o++]=a.x;out[o++]=a.y;out[o++]=a.dir;out[o++]=n?pose(a,p,P.schritt/TPS):(a.pose||0);out[o++]=a.weg;out[o++]=a.z;if(n)a.pose=out[o-3]});
 out[0]=S.A.size;S.n=S.A.size;S.us=(Date.now()-t0)*1000;return out}

var TW={Z:Z,POSE:POSE,daten:daten,neu:neu,wild:wild,takt:takt,schritt:schritt,gehe:gehe,richtung:richtung,hz:hz,gruppe:gruppe,glied:glied};
if(typeof module!=='undefined'&&module.exports)module.exports=TW;else root.AT3TW=TW;
})(typeof self!=='undefined'?self:this);
