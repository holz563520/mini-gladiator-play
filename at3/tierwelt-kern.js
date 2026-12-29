// WAS DIE DATEI TUT: Tierkern von Arena Theory 3.0 (Schritt T2, 07.12.2026): eigener Hintergrundkern für das Verhalten der Wildtiere im Sichtbereich (tierwelt.js).
// Bekommt vom Hauptkern (tierwelt-karte.js) einmal die Erde (wie Bild-, Orts- und Marktkern), die Tiere des Fensters (wildsicht.js, nur bei Änderung) und
// höchstens 5× je Sekunde den Blick (Rechteck in Feldern, Weltuhr, Störer); rechnet bis zu dieser Weltuhr und schickt die Lagen der aktiven Tiere zurück.
// Begehbar: Biom passt zur Art (tiere.js Maske; Probearten: alles Land außer Fels, Schnee, Eis), kein Wasser, kein Ortsplatz (außer Arten, die bei Menschen leben).
// Die Kartenstücke dafür rechnet der Kern selbst aus Seed und Erde (weltgen.js, wie der Bildkern), nur die, in denen aktive Tiere laufen, höchstens 64 gemerkt.
// Kosten (Regel 14): nur Sichtbares, nichts hängt an der Weltgröße. Spielzustand ändert sich hier nie (nichts gespeichert, Weltkern unberührt, Regel 13).
// Fällt der Kern aus oder fehlt Worker, stehen die Tiere wie in T1b still. Notausschalter ?t2=0 (wird gar nicht erst gestartet).
// NK14b1 (29.12.2026): dazu gesperrt sind Gebäude, Orte und alles Gebaute. Die Karte dafür kommt fertig aus dem Weltkern (tiersperre.js, je Kartenstück ein Byte je Feld), die festen Dinge der Karte (Marktstand,
// Medicus, Buden, fremde Arena) als Rechtecke vom Hauptkern. Solange ein Kartenstück unbekannt ist, erscheint dort kein Tier. „heim“ meldet, wer nicht auf dem Feld aus der Tierliste steht (tierwelt.js heimat()).
// Dazu die Meute der Hatz (Umweg um Häuser bei gleicher Dauer, tierweg.js bahn()) und die Rehe der Jagdkette: Führt der Weltkern eines durch ein Gebäude, läuft hier sein Bild außen herum, der Spielstand bleibt.
importScripts('weltgen.js'+self.location.search,'tierkatalog.js'+self.location.search,'tiere.js'+self.location.search,'tierweg.js'+self.location.search,'tierwelt.js'+self.location.search);
var WEG=self.AT3TIERWEG;
var G=self.AT3WG, TI=self.AT3TIERE, TW=self.AT3TW;
var ST=64, FF=ST*ST, SX=9600, SY=4800, WX=SX*ST, WY=SY*ST, MAXST=64;
var A=null, seed=0, gen=-1, ST_C=new Map(), P=null, S=null, MASKE=[], MENSCH=[], stUs=0, stN=0;
var LAND=0;[2,3,4,5,6,7,13,14,15,16,17].forEach(function(b){LAND|=1<<b});
function json(u){var x=new XMLHttpRequest();x.open('GET',u+self.location.search,false);x.send();if(x.status!==200&&x.status!==0)throw new Error(u+' '+x.status);return JSON.parse(x.responseText)}
function vorbereiten(){if(P)return;var tw=json('daten/tierwelt.json');if(self.AT3TIERKAT)try{tw=self.AT3TIERKAT.mischeWelt(tw)}catch(x){}   // T4: Katalogarten
 var D=TI.D(),ids=D.arten.map(function(s){return s.id}),pro=Object.keys((tw.probe&&tw.probe.arten)||{});
 MASKE=D.arten.map(function(s){return s.mask});MENSCH=D.arten.map(function(s){return s.mensch});
 pro.forEach(function(){MASKE.push(LAND);MENSCH.push(false)});P=TW.daten(tw,ids.concat(pro));S=TW.neu(P);GA=tw.gaeste||null}
function stueck(cx,cy){var k=cx*8192+cy,b=ST_C.get(k);if(b){ST_C.delete(k);ST_C.set(k,b);return b}if(!A)return null;var t=performance.now();
 b=G.ausschnitt(A,cx,cy,ST_C.size>=MAXST?(function(){var o=ST_C.keys().next().value,ob=ST_C.get(o);ST_C.delete(o);return ob})():new Uint8Array(G.GEL_BYTES));
 G.gelaende({seed:seed,cx:cx,cy:cy,daten:b});ST_C.set(k,b);stUs+=(performance.now()-t)*1000;stN++;return b}
var lK=-1, lP=null;
function frei(x,y,a,gast){if(y<0||y>=WY)return false;x%=WX;if(x<0)x+=WX;var c=code(x,y);if(gast)return c===3;if(c)return false;
 var k=(x>>6)*8192+(y>>6);if(k!==lK||!lP){lP=stueck(x>>6,y>>6);lK=k}if(!lP)return false;var q=((y&63)<<6)|(x&63);
 if(!(MASKE[a]&(1<<lP[FF*2+q])))return false;if(lP[FF*3+q]===6&&!MENSCH[a])return false;return true}
// ── NK14b1: Sperrkarte ── AUS = ?nk14b=0; SPK: Kartenstück → Bytes, null = nichts darin, fehlt = unbekannt
var AUS=false, SPK=null, sK=-1, sP=null, FESTE=new Set(), TAG=0;
function code(x,y){if(AUS)return 0;if(!SPK||y<0||y>=WY)return -1;x%=WX;if(x<0)x+=WX;var k=(x>>6)*8192+(y>>6);if(k!==sK){sP=SPK.get(k);sK=k}if(sP===undefined)return -1;if(FESTE.size&&FESTE.has(y*WX+x))return 1;return sP?sP[((y&63)<<6)|(x&63)]:0}
var WBUF=null;
function wild(){if(!S)return;TW.wild(S,WBUF||new Float64Array(1),gaesteListe());heim()}
function heim(){if(AUS||!S)return;var b=TW.heimat(S,{code:code,frei:frei});self.postMessage({art:'heim',gen:gen,da:!!SPK,buf:b,gaeste:gaesteListe()},[b.buffer])}
// Gäste: An manchen Tagen (GA.anteil) streunen in einem Ort im Fenster ein paar Köter oder ein Bulle durch die Straßen. Es sind echte Tiere mit eigener Kennung aus einem Rudel, das GA.weite Kartenstücke entfernt lebt
// (Orte und Rudel liegen sonst zu weit auseinander, wildnis.js). Gesucht wird in kleinen Schritten je Takt, je Ort und Spieltag einmal; wer gerade zu sehen ist, bleibt, auch wenn der Tag wechselt.
var GAST=new Map(), GA=null;
function gaesteListe(){var L=[];GAST.forEach(function(g){if(g.L)L=L.concat(g.L)});return L}
function gaesteNeu(){if(AUS||!GA||!SPK||!A)return false;var da=new Set(),neu=false;SPK.forEach(function(p,k){if(!p)return;var X=Math.floor(k/8192)>>4,Y=(k%8192)>>4,z=Y*G.GW+X;if(!(A.ort[z]&15)||da.has(z))return;var o=G.ortPunkt(seed,A,X,Y),kk=(((o[0]%WX)+WX)%WX>>6)*8192+(o[1]>>6);if(!SPK.has(kk))return;da.add(z);
  var g=GAST.get(z);if(g&&(g.tag===TAG||(g.L&&g.L.some(function(e){return S.A.has(e.id)}))))return;if(g&&g.L)neu=true;var h=TW.hz(seed*4096+z*31+TAG*7919);GAST.set(z,{tag:TAG,x:o[0],y:o[1],h:h,rest:h%1000<GA.anteil*1000?GA.versuche:0,L:null})});
 GAST.forEach(function(g,z){if(!da.has(z)){if(g.L)neu=true;GAST.delete(z)}});return neu}
function gaesteSuchen(){var neu=false,n=0;GAST.forEach(function(g){while(g.rest>0&&n<4){n++;g.rest--;var h=g.h=TW.hz(g.h*17+g.rest+1),r=GA.weite[0]+h%(GA.weite[1]-GA.weite[0]+1),w=(h>>>8)/16777216*6.2832,cx=(((g.x>>6)+Math.round(Math.cos(w)*r))%SX+SX)%SX,cy=(g.y>>6)+Math.round(Math.sin(w)*r);if(cy<0||cy>=SY)continue;
   var b=G.ausschnitt(A,cx,cy,new Uint8Array(G.GEL_BYTES));G.gelaende({seed:seed,cx:cx,cy:cy,daten:b});var R=TI.wild({wg:{ans:A,seed:seed}},TI.entstehen(seed,cx,cy,b),seed,cx,cy).filter(function(q){return GA.arten[TI.D().arten[q.a].id]});if(!R.length)continue;
   var q=R[h%R.length],art=TI.D().arten[q.a].id,mx=GA.arten[art],zahl=1+(h>>>5)%mx,P=plaetze(g,zahl);if(!P)continue;g.rest=0;g.L=q.t.slice(-zahl).map(function(t,i){return{id:TI.kennung(cx,cy,q.g,t.m,q.a),a:q.a,x:P[i*2]+.5,y:P[i*2+1]+.5}});neu=true}});return neu}
// Straßenfelder für n Gäste: eine Stelle im Ort (nicht am Rand), die übrigen daneben
function plaetze(g,n){var S0=[],X=g.x,Y=g.y,x,y;for(y=-70;y<=70;y++)for(x=-70;x<=70;x++)if(code(X+x,Y+y)===3&&(code(X+x-1,Y+y)===3)+(code(X+x+1,Y+y)===3)+(code(X+x,Y+y-1)===3)+(code(X+x,Y+y+1)===3)>1)S0.push(X+x,Y+y);if(S0.length<40)return null;
 var i=(g.h%(S0.length>>1))*2,a=S0[i],b=S0[i+1],N=[];for(i=0;i<S0.length;i+=2)N.push([Math.abs(S0[i]-a)+Math.abs(S0[i+1]-b),S0[i],S0[i+1]]);N.sort(function(p,q){return p[0]-q[0]});var R=[];for(i=0;i<n;i++){var e=N[i*2]||N[0];R.push(e[1],e[2])}return R}
// Rehe der Jagdkette: L = [n, je Reh Nummer, x, y, Richtung]. Nur wer durch Gesperrtes müsste, bekommt eine eigene Lage
var REH=new Map(), REHZ=new Map(), rehTick=-1;
function rehe(L,tick){var n=L?L[0]:0,R=[],da=new Set(),dt=rehTick<0?0:Math.min(40,Math.max(0,tick-rehTick));rehTick=tick;if(AUS||!SPK){REHZ.clear();return null}
 for(var i=0;i<n;i++){var id=L[1+i*4],x=L[2+i*4],y=L[3+i*4],X=Math.floor(x),Y=Math.floor(y),c=code(X,Y),z=REHZ.get(id),v9=REH.get(id);da.add(id);if(!c&&v9){var ex=x-v9[0],ey=y-v9[1],el=Math.hypot(ex,ey);if(el>.01&&el<3&&code(Math.floor(x+ex/el*.6),Math.floor(y+ey/el*.6))===1)c=9}      // gleich steht es vor der Wand: schon hier abbiegen
  if(c<0){REHZ.delete(id);continue}
  if(c===0&&!z){REH.set(id,[x,y]);continue}var off=function(u,v){return code(u,v)===0&&frei(u,v,0,false)},zi=c===0||c===9?[x,y]:WEG.nahes(x,y,24,off);if(!zi)continue;
  if(!z){var v0=c===9?[x,y]:v9||zi;REHZ.set(id,z={a:0,gast:false,w:null,wi:0,wf:0,wn:0,wz:0,raus:null,z:0,x:v0[0],y:v0[1],dir:L[4+i*4],weg:0,lauf:0})}
  var d=Math.hypot(zi[0]-z.x,zi[1]-z.y);if(d>30){z.x=zi[0];z.y=zi[1];z.w=null;d=0}var mv=dt>0&&d>.05&&TW.gehe(z,zi[0],zi[1],Math.min(d,(d>2?2.2:.8)*dt/20),frei,tick);
  REH.set(id,[x,y]);if(c===0&&Math.hypot(x-z.x,y-z.y)<.12){REHZ.delete(id);continue}R.push(id,z.x,z.y,z.dir,mv?1:0)}
 REH.forEach(function(v,id){if(!da.has(id)){REH.delete(id);REHZ.delete(id)}});if(!R.length)return null;var b=new Float64Array(1+R.length);b[0]=R.length/5;b.set(R,1);return b}
var MEU=[];
function bahnen(){if(AUS||!SPK||!MEU.length)return;self.postMessage({art:'bahn',L:MEU.map(function(t){var t0=performance.now(),dx=t.x-t.x0;if(dx>WX/2)dx-=WX;else if(dx<-WX/2)dx+=WX;var b=WEG.bahn(t.x0+.5,t.y0+.5,dx,t.y-t.y0,code);return{q:t.q,b:b,ms:performance.now()-t0}})})}
self.onmessage=function(e){var d=e.data;try{
 if(d.art==='welt'){A=G.ansicht(d.buf.buffer);seed=d.seed>>>0;gen=d.gen;AUS=!!d.aus;SPK=null;sK=lK=-1;lP=null;ST_C.clear();if(S){S.A.clear();S.merk.clear()}GAST.clear()}
 else if(d.art==='sperre'){if(AUS||d.gen!==gen)return;vorbereiten();SPK=new Map();for(var i=0;i<d.keys.length;i+=2)SPK.set(d.keys[i],d.keys[i+1]<0?null:d.buf.subarray(d.keys[i+1]*FF,(d.keys[i+1]+1)*FF));sK=-1;if(gaesteNeu())wild();else heim();bahnen()}
 else if(d.art==='fest'){FESTE=new Set();d.L.forEach(function(r){for(var v=0;v<r[3];v++)for(var u=0;u<r[2];u++)FESTE.add((r[1]+v)*WX+((r[0]+u)%WX+WX)%WX)});vorbereiten();heim();bahnen()}
 else if(d.art==='meute'){MEU=d.L;bahnen()}
 else if(d.art==='wild'){vorbereiten();WBUF=d.buf;wild()}
 else if(d.art==='blick'){vorbereiten();var tg=Math.floor(d.tick/12000);if(tg!==TAG){TAG=tg;if(gaesteNeu())wild()}if(gaesteSuchen())wild();var t9=performance.now(),rh=rehe(d.rehe,d.tick),out=TW.takt(S,d.b,d.st||[],d.tick,frei);
  self.postMessage({art:'lagen',n:d.n,tick:S.tick,buf:out,us:S.us,aktiv:S.n,schritte:S.schritte,sprung:S.sprung,stuecke:ST_C.size,zw:S.zwischen,zwN:S.zwN,reh:rh,wege:S.wege,ms:performance.now()-t9,stUs:stN?Math.round(stUs/stN):0,
   probe:Object.keys(P.nach).length},[out.buffer])}
}catch(x){self.postMessage({art:'fehler',text:String(x&&x.message||x)})}};
