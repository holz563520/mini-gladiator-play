// WAS DIE DATEI TUT: Alarm nach einem Überfall der Wegelagerer, nur Rechnung (AT3 Schritt WL4, WEGELAGERER_FAHRPLAN.md). Überlebende laufen über die Straßen zum nächsten Ort mit genug
// Garnison, dort sammeln sich Soldaten, marschieren zum Versteck, suchen einen Tag und bewachen die Straße drei Tage. Wer vorher umzieht, entkommt; wer bleibt, bekommt genau einen Besuch.
// Ohne Überlebende kein Alarm. Spielerschutz (E15): gesucht wird nur am Tatort, niemand folgt der Bande, der Ludus ist nie ein Ziel.
// Schnittstelle (AT3WEGALARM, Stand al liegt in z.gla.wl.al, geführt von wegelager.js WL3):
//   neu() · melde(z, al, {e, x, y, sofort, spaeter, gruppe, sieger}) → {nr, neu, ort, n, an} oder null (kein Alarm). sofort/spaeter = Zahl oder Liste, gruppe = Gruppe aus wegbeute.js.
//     Ist die Gruppe selbst ein Trupp aus soldaten() (schl 'al<nr>'): alle tot → dieser Alarm ist vorbei; Überlebende holen Verstärkung; sieger 1 (Soldaten gewinnen) → sie bleiben einfach da.
//   schritt(z, al, bande) → [{was, nr, e, x, y, ort, n, truppe, an}], was = zeuge | sammeln | marsch | da | leer | vorbei. bande = {st, e, x, y} aus wegelager.js oder null.
//     da: Bande lauert (st 2) auf der Straße oder im Umkreis; bei offenem Fernrohr oder Kampf (st 3, 4) wartet der Besuch; sonst leer (Lager verlassen). Je Alarm genau eins von beiden.
//   gesperrt(z, al, e, x, y) → '' | 'alarm' (Soldaten kommen noch) | 'search' | 'guarded'
//   lage(z, al) → [{nr, st, e, ort, x, y, zx, zy, tx, ty, n, truppe, klasse, an, bis, frei}]: x, y jetzt, zx, zy Ziel des Wegs, tx, ty Tatort, an = Soldaten am Versteck, bis = Ende dieses Stands,
//     frei = Straße wieder frei. st 0 Zeuge liegt noch · 1 Zeuge läuft · 2 Soldaten sammeln sich · 3 Marsch · 4 Suche · 5 Wache
//   soldaten(z, al, nr) → Gruppe wie wegbeute.js gruppe(); null, solange die Leute des Orts noch laden (bereit() → Promise; melde stößt das Laden schon an) · stand/ausStand/abdruck.
// Wege: Zeit je Straße wie reisen.js zu Fuß (Seeweg wie dort), Lage auf dem echten Straßenlauf (strassenlinie.js). Alle Zeiten stehen fest, sobald der Alarm ausgelöst ist.
// Leute: Soldaten des Orts; reichen sie nicht, werden andere echte Einwohner eingezogen (rolle 'miliz'). Tote fehlen.
// Kerne: nur Weltkern (Regel 13). Kosten (Regel 14): Suche im Ortsnetz nur beim Auslösen und nur bis zum nächsten großen Ort, sonst nur die laufenden Alarme. Kein Zufall, nur ganze Zahlen im Stand.
// Zahlen in daten/wegalarm.json (Vorschläge). Notausschalter ?wl=0, ?wl4=0: niemand schlägt Alarm.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',GEH={};
var AUS=/[?&]wl4?=0(?![0-9])/.test(Q);
function mod(g,f){if(root[g])return root[g];if(NODE)return require('./'+f);if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function RS(){return mod('AT3REISEN','reisen.js')}
function SO(){return mod('AT3SOLDATEN','soldaten.js')}
function SL(){return mod('AT3STRASSENLINIE','strassenlinie.js')}
function LE(){return mod('AT3LEUTE','stadtleute.js')}
function DWI(){return mod('AT3DWI','dealwithit.js')}
var STAND=1,WX=614400,HOCH=307200,M31=2147483647,ZEIT=4e15,MAX=16,MAXG=32,MAXW=255,FT=10000;
var WART=0,ZEUGE=1,SAMMELN=2,MARSCH=3,SUCHE=4,WACHE=5,WAS=['','zeuge','sammeln','marsch'];
var KLASSEN=['wanderer','reiter','karren','karawane','soldaten'];
var DAT=null;
function lade(){if(NODE)return require('./daten/wegalarm.json');var x=new XMLHttpRequest();x.open('GET','daten/wegalarm.json'+Q,false);x.send();return JSON.parse(x.responseText)}
function D(){return DAT||(DAT=lade())}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function um(x){x=Math.trunc(x)%WX;return x<0?x+WX:x}
function dxW(a,b){var d=b-a;return d>WX/2?d-WX:d<-WX/2?d+WX:d}
function weit(x,y,u,v){var dx=dxW(x,u),dy=v-y;return Math.sqrt(dx*dx+dy*dy)}
function zahl(v){return Array.isArray(v)?v.length:Math.max(0,v|0)}
function netz(z){var R=RS();return R&&z.wg&&z.wg.ans&&R.netzWeltkern(z)?R.netz():null}
// Dauer der Straße e zu Fuß in Ticks, wie reisen.js zeit()
function zeit(N,e){var R=RS(),t=R.TEMPO[0]*((N.kanten[e*4+3]&8)?R.SEE:1),l=N.kanten[e*4+2]*R.LEN;return Math.max(1,((l*10+t-1)/t)|0)}
function kante(N,a,b){var best=-1,bt=M31;for(var j=N.ab[a];j<N.ab[a+1];j++)if(N.zu[j]===b){var t=zeit(N,N.ka[j]);if(t<bt){bt=t;best=N.ka[j]}}return best}

// ── Tatort auf der Straße: Anteil (0 … FT) vom ersten Ort der Straße aus. Linie hier immer frisch gebaut, damit der Stand nie davon abhängt, was gerade im Speicher liegt ──
function anteil(z,N,e,x,y){var S=SL(),l=S&&!(N.kanten[e*4+3]&8)?S.bauen(z.wg.ans,z.wg.seed>>>0,e):null,P=N.pkt,a=N.kanten[e*4],b=N.kanten[e*4+1];
 if(!l)l={x:[P[a*2],P[a*2]+dxW(P[a*2],P[b*2])],y:[P[a*2+1],P[b*2+1]],s:null};
 var n=l.x.length,s=0,len=0,bd=Infinity,bs=0;for(var i=1;i<n;i++){var px=dxW(x,um(l.x[i-1])),py=l.y[i-1]-y,ux=l.x[i]-l.x[i-1],uy=l.y[i]-l.y[i-1],q=ux*ux+uy*uy,L=Math.sqrt(q);
  var f=q>0?Math.max(0,Math.min(1,-(px*ux+py*uy)/q)):0,ex=px+ux*f,ey=py+uy*f,d=ex*ex+ey*ey;if(d<bd){bd=d;bs=s+L*f}s+=L}
 len=s;return len>0?Math.round(bs*FT/len):0}
// ── Nächster Ort, der noch genug Soldaten daheim hat: von beiden Enden der Straße aus über das Ortsnetz, bricht am ersten passenden Ort ab ──
function frei(z,al,k){var n=SO().garnison(z,k);al.a.forEach(function(a){if(a.ort===k)n-=a.n});return n}
function suche(z,al,N,e,f){var C=D(),a=N.kanten[e*4],b=N.kanten[e*4+1],t=zeit(N,e),g=new Map(),vor=new Map(),zu=new Set(),offen=[];
 function rein(k,c,v){if(c>C.weit||zu.has(k)||g.has(k)&&g.get(k)<=c)return;g.set(k,c);vor.set(k,v);offen.push([c,k])}
 rein(a,Math.ceil(t*f/FT),-1);rein(b,Math.ceil(t*(FT-f)/FT),-1);
 while(offen.length){var bi=0;for(var i=1;i<offen.length;i++)if(offen[i][0]<offen[bi][0]||(offen[i][0]===offen[bi][0]&&offen[i][1]<offen[bi][1]))bi=i;
  var o=offen[bi],k=o[1];offen[bi]=offen[offen.length-1];offen.pop();if(zu.has(k))continue;zu.add(k);
  if(frei(z,al,k)>=C.garnison){var w=[];for(var q=k;q!==-1;q=vor.get(q))w.push(q);w.reverse();return w.length<=MAXW?{ort:k,d:Math.max(1,o[0]),w:w}:null}
  for(var j=N.ab[k];j<N.ab[k+1];j++)rein(N.zu[j],o[0]+zeit(N,N.ka[j]),k)}
 return null}

// ── Alarm auslösen ──
function neu(){return{nr:1,a:[],g:[]}}
function bei(a,e,x,y){return a.e===e||weit(a.x,a.y,x,y)<D().nah}
function finde(al,nr){for(var i=0;i<al.a.length;i++)if(al.a[i].nr===nr)return al.a[i];return null}
// wievielter Alarm der Gegend; ruhe = Tick, bis zu dem dieser Alarm dauert
function gegend(z,al,x,y,ruhe){var C=D(),r=null;al.g=al.g.filter(function(g){return z.tick-g[3]<=C.vergessen});
 al.g.forEach(function(g){if(!r&&weit(g[0],g[1],x,y)<=C.gegend)r=g});if(!r){r=[x,y,0,0];al.g.push(r);if(al.g.length>MAXG)al.g.shift()}
 r[2]=Math.min(99,r[2]+1);r[3]=Math.max(r[3],ruhe);return r[2]}
function melde(z,al,o){if(AUS||!al||!o)return null;var C=D(),so=zahl(o.sofort),sp=zahl(o.spaeter),G=o.gruppe,m=/^al(\d+)$/.exec(String(G&&G.schl||G||'')),alt=m?finde(al,+m[1]):null;
 if(alt){if(so+sp&&o.sieger===1)return null;al.a.splice(al.a.indexOf(alt),1)}      // eigene Verfolger besiegt
 if(!(so+sp))return null;var N=netz(z);if(!N||!ganz(o.e,0,N.kanten.length/4-1))return null;
 var x=um(o.x),y=Math.max(0,Math.min(HOCH-1,Math.trunc(o.y))),f=anteil(z,N,o.e,x,y),t0=z.tick+(so?0:C.spaeter),v=null;
 al.a.forEach(function(a){if(!v&&a.st<MARSCH&&bei(a,o.e,x,y))v=a});      // Trupp für diese Stelle, der noch nicht marschiert
 var rest=v?{a:al.a.filter(function(a){return a!==v})}:al,W=suche(z,rest,N,o.e,f);if(!W)return null;
 var t1=t0+W.d,t2=t1+C.sammeln,t3=t2+W.d,T=[t0,t1,t2,t3,t3+C.suche,t3+C.suche+C.wache];if(v&&t1>v.T[2])v=null;      // Zeuge käme erst nach dem Abmarsch an: eigener Trupp
 if(!v&&al.a.length>=MAX){var w=al.a.filter(function(a){return a.st===WACHE&&a.f})[0];if(!w)return null;al.a.splice(al.a.indexOf(w),1)}
 if(!v){W=suche(z,al,N,o.e,f);if(!W)return null;if(W.d!==t1-t0){t1=t0+W.d;t2=t1+C.sammeln;t3=t2+W.d;T=[t0,t1,t2,t3,t3+C.suche,t3+C.suche+C.wache]}}
 var kl=G&&KLASSEN.indexOf(G.klasse)>=0?G.klasse:'',a=v,n=gegend(z,al,x,y,v?Math.max(v.T[5],T[5]):T[5]),st=C.staerke+C.mehr*(n-1);
 if(!a){a={nr:al.nr++,st:WART,f:0,n:0};al.a.push(a)}
 if(!v||T[3]<v.T[3]){if(v)a.st=WART;a.e=o.e;a.x=x;a.y=y;a.an=f;a.ort=W.ort;a.w=W.w;a.T=T;a.kl=kl;a.n=0;a.p=0;while(al.a.some(function(b){return b!==a&&b.ort===a.ort&&b.p===a.p}))a.p++}      // der schnellste Zeuge zählt
 var alle=frei(z,{a:al.a.filter(function(b){return b!==a})},a.ort);a.n=Math.max(a.n,Math.min(C.hoechstens,st,alle));
 bereit();return{nr:a.nr,neu:v?0:1,ort:a.ort,n:a.n,an:a.T[3]}}

// ── Ablauf ──
function meldung(z,a,was){return{was:was,nr:a.nr,e:a.e,x:a.x,y:a.y,ort:a.ort,n:a.n,truppe:SO().truppeVon(z,a.ort),an:a.T[3]}}
function schritt(z,al,b){var R=[];if(AUS||!al||!al.a.length)return R;
 al.a.slice().forEach(function(a){for(;;){
  if(a.st>=SUCHE&&!a.f){var s=b&&bei(a,b.e,b.x,b.y)?(b.st==null?2:b.st):0;if(s===2){a.f=1;R.push(meldung(z,a,'da'))}else if(s!==3&&s!==4){a.f=2;R.push(meldung(z,a,'leer'))}}
  if(z.tick<a.T[a.st])return;
  if(a.st===WACHE){if(!a.f)return;al.a.splice(al.a.indexOf(a),1);R.push(meldung(z,a,'vorbei'));return}
  a.st++;if(WAS[a.st])R.push(meldung(z,a,WAS[a.st]))}});return R}
function gesperrt(z,al,e,x,y){if(AUS||!al)return'';var s=-1;al.a.forEach(function(a){if(a.st>s&&bei(a,e,x,y))s=a.st});return s<0?'':s===WACHE?'guarded':s===SUCHE?'search':'alarm'}

// ── Lage auf der Karte: p Ticks Fußweg vom Tatort entfernt, auf dem echten Straßenlauf (fehlt er noch, auf der Geraden) ──
function aufStrasse(z,N,e,f){var S=SL(),l=null,P=N.pkt,a=N.kanten[e*4],b=N.kanten[e*4+1],p;if(S&&!(N.kanten[e*4+3]&8)){l=S.linie(z.wg.ans,z.wg.seed>>>0,e);if(!l){S.arbeiten(1);l=S.linie(z.wg.ans,z.wg.seed>>>0,e)}}
 if(l){p=S.punkt(l,l.len*f);return[um(p[0]),Math.trunc(p[1])]}return[um(P[a*2]+dxW(P[a*2],P[b*2])*f),Math.trunc(P[a*2+1]+(P[b*2+1]-P[a*2+1])*f)]}
function wo(z,N,a,p){if(p<=0)return[a.x,a.y];var K=N.kanten,w=a.w,hin=K[a.e*4]===w[0],f=a.an/FT,d=Math.max(1,Math.ceil(zeit(N,a.e)*(hin?f:1-f)));
 if(p<d){var q=p/d;return aufStrasse(z,N,a.e,hin?f*(1-q):f+(1-f)*q)}p-=d;
 for(var i=1;i<w.length;i++){var e=kante(N,w[i-1],w[i]);if(e<0)break;d=zeit(N,e);if(p<d)return aufStrasse(z,N,e,K[e*4]===w[i-1]?p/d:1-p/d);p-=d}
 var k=w[w.length-1];return[N.pkt[k*2],N.pkt[k*2+1]]}
function lage(z,al){if(AUS||!al||!al.a.length)return[];var N=netz(z);if(!N)return[];
 return al.a.map(function(a){var T=a.T,d=T[1]-T[0],t=z.tick,p=a.st===WART?0:a.st===ZEUGE?Math.max(0,Math.min(d,t-T[0])):a.st===SAMMELN?d:a.st===MARSCH?Math.max(0,Math.min(d,T[3]-t)):0,L=wo(z,N,a,p),O=[N.pkt[a.ort*2],N.pkt[a.ort*2+1]],hin=a.st<=SAMMELN;
  return{nr:a.nr,st:a.st,e:a.e,ort:a.ort,x:L[0],y:L[1],zx:hin?O[0]:a.x,zy:hin?O[1]:a.y,tx:a.x,ty:a.y,n:a.n,truppe:SO().truppeVon(z,a.ort),klasse:a.kl,an:T[3],bis:T[a.st],frei:T[5]}})}

// ── Der Trupp als Gruppe (Format wie wegbeute.js gruppe). Je Ort bekommt jeder laufende Alarm ein eigenes Stück der Liste, damit niemand in zwei Trupps steht ──
var LD=null,LP=null;
function bereit(){if(LP)return LP;var L=LE();if(!L)return Promise.resolve(false);LP=L.bereit().then(function(d){LD=d;return true},function(){LP=null;return false});return LP}
function namen(z,a){var S=SO(),L=LE(),w=z.wg,O=L.ortVon(w.seed>>>0,w.gen,w.ans,a.ort,LD),X=z.dwi?DWI():null;if(!O)return null;
 var vorn=D().hoechstens*a.p,mil=S.leute(O,0,a.ort&127,O.n),M=new Set(mil),alle=mil.concat(S.leute(O,3,a.ort&127,O.n).filter(function(q){return !M.has(q)}));
 if(alle.length<vorn+a.n*2)for(var nr=1;nr<O.n&&alle.length<vorn+a.n*2+64;nr++)if(alle.indexOf(nr)<0)alle.push(nr);
 return alle.slice(vorn).filter(function(q){return !(X&&X.istTot(z,a.ort,q))}).slice(0,a.n).map(function(q,i){return{nr:q,ort:a.ort,name:L.name(L.person(O,q)),rolle:i===0?'fuehrer':M.has(q)?'soldat':'miliz'}})}
function soldaten(z,al,nr){var a=al&&!AUS?finde(al,nr):null;if(!a)return null;if(!LD){bereit();return null}
 var tr=SO().truppeVon(z,a.ort),L=namen(z,a);if(!L)return null;
 return{schl:'al'+a.nr,klasse:'soldaten',art:'alarm',heim:a.ort,nach:a.ort,leute:L,mehr:0,wagen:0,ochsen:[],skulls:Math.min(5,1+(SO().RUEST[tr]|0)+(a.n>=7?1:0)+(a.n>=12?1:0)),kunde:false,truppe:tr,ruest:SO().RUEST[tr]|0}}

// ── Spielstand: null, solange nie jemand Alarm geschlagen hat ──
function stand(al){return al&&(al.nr>1||al.a.length||al.g.length)?kopie({format:STAND,nr:al.nr,a:al.a,g:al.g}):null}
function okAlarm(a){return !!a&&ganz(a.nr,1,M31)&&ganz(a.st,WART,WACHE)&&ganz(a.f,0,2)&&ganz(a.n,1,D().hoechstens)&&ganz(a.p,0,MAX)&&ganz(a.e,0,M31)&&ganz(a.x,0,WX-1)&&ganz(a.y,0,HOCH-1)&&ganz(a.an,0,FT)&&ganz(a.ort,0,65535)&&
 (a.kl===''||KLASSEN.indexOf(a.kl)>=0)&&Array.isArray(a.w)&&a.w.length>=1&&a.w.length<=MAXW&&a.w.every(function(k){return ganz(k,0,65535)})&&a.w[a.w.length-1]===a.ort&&
 Array.isArray(a.T)&&a.T.length===6&&a.T.every(function(t,i){return ganz(t,0,ZEIT)&&(!i||t>=a.T[i-1])})}
// null = kein Alarm gespeichert (neu() nehmen), false = kaputt
function ausStand(d){if(d==null)return null;if(d.format!==STAND||!ganz(d.nr,1,M31)||!Array.isArray(d.a)||d.a.length>MAX||!d.a.every(okAlarm)||!Array.isArray(d.g)||d.g.length>MAXG||
  !d.g.every(function(g){return Array.isArray(g)&&g.length===4&&ganz(g[0],0,WX-1)&&ganz(g[1],0,HOCH-1)&&ganz(g[2],1,99)&&ganz(g[3],0,ZEIT)}))return false;
 return kopie({nr:d.nr,a:d.a,g:d.g})}
function abdruck(al,f){if(!stand(al))return;f(0x616c);f(al.nr);f(al.a.length);al.a.forEach(function(a){[a.nr,a.st,a.f,a.n,a.p,a.e,a.x,a.y,a.an,a.ort].concat(a.w,a.T).forEach(f)});al.g.forEach(function(g){g.forEach(f)})}

var AL={AUS:AUS,STAND:STAND,MAX:MAX,MAXG:MAXG,D:D,neu:neu,melde:melde,schritt:schritt,gesperrt:gesperrt,lage:lage,soldaten:soldaten,bereit:bereit,stand:stand,ausStand:ausStand,abdruck:abdruck};
if(NODE)module.exports=AL;else root.AT3WEGALARM=AL;
})(typeof self!=='undefined'?self:this);
