// WAS DIE DATEI TUT: Hunderennen auf dem Dog Track des Parks (AT3 Schritt N12k2c1, Fahrplan N12k2): Rennplan, Feld, Rennen, Wetten im Wettbüro, Einnahmen.
// Es laufen nur gefangene Hunde aus dem eigenen Zwinger (hundfang.js, z.dwi.zw; Regel 24: Tiere nur fangen, nie kaufen), höchstens 6 (eine Spur je Hund aus
// rennbahn.js), keiner, der gerade mit der Meute unterwegs ist (hatzzug.js). Unter 2 Hunden fällt das Rennen aus (Zuschauer gucken in den leeren Sand).
// Je Rennbahn alle PERIODE Ticks ein Rennen, im Takt der Einlässe des Parkbetriebs (parkbetrieb.js SHOW = 600, Versatz Index × 37 wie theatershow.js):
// Einlass und Wetten (3 Einlässe), Lauf, Siegerehrung (Auszahlung), Auslass. Gerechnet wird das Rennen mit der Rennrechnung aus 1.0 (hunderennen.js runner/simulate,
// Formeln unverändert übernommen, dort nur gelesen): Höchsttempo aus Schnelligkeit, Durchhalten aus Ausdauer, Tagesform, Start, Antritte, Windschatten, selten
// ein Stolperer. Die Rennwerte (Schnelligkeit, Ausdauer) kommen hier ohne den Kampfkern aus Stufe und Seed des Hunds im Maßstab der 1.0-Erzeugung
// (Kampfwert 33 + 14 × Stufe, je Wert ±20 % fest aus dem Seed); Empfehlung ohne Rückfrage, Vorschlag (Regel 11).
// Wetten: jeder Zuschauer setzt EINSATZ Gold am Wettbrett, auf welchen Hund, folgt der Quote (Favorit beliebter, fester Zufall). Quote wie 1.0 odds() aus festen Proberennen
// mit MARGE für das Haus. Bei der Siegerehrung zahlt das Haus die Gewinner aus; Einsatz minus Auszahlung geht in die Kasse
// (wie das Hutgeld im Theater) oder, wenn ein Außenseiter gewinnt, aus der Kasse.
// Zwei Teile in einer Datei (wie theatershow.js):
//  · Weltkern: einlass(z,a,n), schritt(z,t,P) einmal je Sekunde aus parkbetrieb.js, ende(z,a) und phase für rennbahngaeste.js, kurz(z) für die Frage „rennen“.
//    Spielstand im Parkbetrieb (z.pbt.rn), Fingerabdruck.
//  · Hauptkern (und Tests): rennen(feld, seed) rechnet dasselbe Rennen nach (gleiche Zahlen = gleiche Spuren), zeile() macht die Zeilen der Objektkarte.
// Kerne: Rechnung im Weltkern (Regel 13), das Nachrechnen für die Karte im Hauptkern einmal je Rennen (6 Hunde × ~600 Bilder, unter 2 ms).
// Kosten (Regel 14): je Sekunde fest je fertiger Rennbahn (höchstens 4 gemeldet), ein Rennen je PERIODE; nichts wächst mit der Welt.
// Notausschalter ?n12k2c=0 (keine Rennen, Zuschauer verschwinden wie bisher im Gebäude).
// SB16 (05.12.2026): Hat der Zwinger weniger als MIN_FELD Hunde, läuft keine leere Bahn mehr: Zuschauer leihen ihre Straßenköter für ein „Mutt Derby“ (ERSATZ_FELD Läufer
// zusammen mit dem eigenen Hund, Stufe 0, schwach, je Rennen fest aus dem Seed). Geliehen, nicht gekauft, gehören nie dem Park und gehen nach dem Rennen heim (Regel 24 bleibt).
// Die Objektkarte sagt dann klar, dass im Zwinger Hunde fehlen und wo man sie fängt. Wetten und Kasse wie bei echten Rennen. Siege der Köter zählen nicht in die Bahnstatistik.
// Notausschalter nur dafür ?sb16=0 (dann wieder „no race“ wie vorher). Empfehlung ohne Rückfrage, Zahlen sind Vorschläge (Regel 11).
(function(root){
'use strict';
var STAND=1, SEK=20, M31=2147483647, MAX_GOLD=100000000, FPS=30;
// Vorschläge (Regel 11)
var PERIODE=2400, START=1240, LAUF_ENDE=1840, SIEG_ENDE=1960;      // 120 s: Einlass und Wetten 62 s (3 Einlässe), Lauf bis 30 s, Siegerehrung 6 s, Auslass
var DIST=250, SPUREN=6, MIN_FELD=2, EINSATZ=1, MARGE=15, VOLL=200, Q_MIN=11, Q_MAX=990, BOXEN_VOR=200;      // Strecke in m (1.0 „Dorfrennen“), Quote in Zehnteln
var PH_EIN=0, PH_LAUF=1, PH_SIEG=2, PH_AUS=3;
var AUS=!!(root.location&&/[?&]n12k2c=0/.test(root.location.search||''));
var T6B=!(root.location&&/[?&]t6b=0/.test(root.location.search||''));      // T6b: gefangene Wölfe und Streuner laufen mit
var ERSATZ_FELD=4, ERSATZ_AUS=!!(root.location&&/[?&]sb16=0/.test(root.location.search||''));      // SB16, Vorschlag (Regel 11)
var KOETER=['Scab','Mange Pie','Old Limp','Tripe Breath','Wobbles','Sir Itchalot','Cart-Dodger','Three-Legs Larry','Gutter Prince','Flea Cathedral','Bonebreath',"Nobody's Rex"];
// Texte für SB16 (rennen-en.json darf in diesem Schritt nicht angefasst werden; steht dort ein gleichnamiger Text, gilt der)
var TX16={ersatz:"Mutt Derby: the kennels hold {n} caught dog(s), so the punters lent their own curs. Nobody bought anything; the mutts go home after, if they still have one.",
 ersatzInfo:"Want real races? Catch dogs at your kennels (Dog catching, Septimus Rabies). Two caught dogs and the track is yours again.",
 ersatzHund:"{name}, a punter's mutt, lent for one race. Not yours, not for sale, not caught."};
function h32(seed,a,s){var h=2166136261,i,t=seed+':'+a+':'+s;for(i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
function cl(v,a,b){return Math.min(b,Math.max(a,v))}
function ist(z,a){var k=z&&z.kb,b=k&&k.bauten[a];return !AUS&&!!b&&b.id==='racetrack'}
function lauf(tick,a){var x=tick-a*37;return{nr:Math.floor(x/PERIODE),ph:((x%PERIODE)+PERIODE)%PERIODE}}
function phase(ph){return ph<START?PH_EIN:ph<LAUF_ENDE?PH_LAUF:ph<SIEG_ENDE?PH_SIEG:PH_AUS}

// ── Rennrechnung aus 1.0 (hunderennen.js mulberry, gauss, runner, simulate; Formeln unverändert, RACE_SD/RACE_WIND wie dort voreingestellt) ──
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function gauss(r){var u=0,v=0;while(!u)u=r();while(!v)v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
var FORM_SD=.07, WIND=.008;
function runner(s,health){var h=cl((health==null?100:health)/100,.3,1);return{vmax:(7+s.tempo*.12)*(.72+.28*h),acc:1.15+s.tempo/110,s0:60+s.ausdauer*3,tire:.0012*(1-s.ausdauer/140)}}
function simulate(dogs,dist,seed){var r=mulberry(seed),dt=1/FPS;
 var L=dogs.map(function(x){var R=runner(x,x.hp==null?100:x.hp),o={vmax:R.vmax,acc:R.acc,s0:R.s0,tire:R.tire,form:1+gauss(r)*FORM_SD,react:.05+r()*.35,ph:[r()*6.3,r()*6.3,r()*6.3],fq:[.7+r()*.6,1.6+r()*.8,3+r()*1.5]};
  o.stumble=r()<.08?{at:dist*(.15+r()*.7),len:.45+r()*.4}:null;o.s=0;o.v=0;o.t=null;o.trace=[];o.kick=gauss(r)*0.07;var ns=3+Math.floor(r()*3);o.surge=[];
  for(var j=0;j<ns;j++)o.surge.push({at:.08+r()*.88,len:1+r()*1.8,amp:(r()<.62?1:-.75)*(0.06+r()*0.06)});return o});
 var t=0,end=null,i,l;
 while(t<120&&(end==null||t<end)){t+=dt;if(end==null&&L.every(function(l){return l.t!=null}))end=t+3;
  var front=0;for(i=0;i<L.length;i++)if(L[i].t==null&&L[i].s>front)front=L[i].s;
  for(i=0;i<L.length;i++){l=L[i];if(l.t!=null){l.s+=l.v*dt;l.v*=.97;l.trace.push(l.s);continue}
   if(t<l.react){l.trace.push(0);continue}
   var n=.026*Math.sin(t*l.fq[0]+l.ph[0])+.014*Math.sin(t*l.fq[1]+l.ph[1])+.008*Math.sin(t*l.fq[2]+l.ph[2]);
   var q=l.s/dist,fat=1-Math.max(0,l.s-l.s0)*l.tire,sg=0;
   for(var k=0;k<l.surge.length;k++){var u=l.surge[k],ts=u.t0!=null?u.t0:(q>=u.at?(u.t0=t):null);if(ts!=null&&t-ts<u.len){var x=(t-ts)/u.len;sg+=u.amp*Math.pow(Math.sin(Math.PI*x),2)}}
   var gap=front-l.s,draft=gap<.5?-.022:Math.min(.07,gap*(WIND||.006));
   var goal=l.vmax*l.form*(1+n+sg+draft+l.kick*(q-.5)*2)*cl(fat,.55,1);
   if(l.stumble&&l.s>=l.stumble.at&&!l.stumble.done){if(l.stumble.t0==null)l.stumble.t0=t;if(t-l.stumble.t0<l.stumble.len)goal*=.25;else l.stumble.done=true}
   l.v+=(goal-l.v)*Math.min(1,dt*l.acc);var s1=l.s+l.v*dt;
   if(s1>=dist&&l.t==null)l.t=t-dt+(dist-l.s)/Math.max(.1,l.v);
   l.s=s1;l.trace.push(l.s)}}
 var order=L.map(function(l,i){return i}).sort(function(a,b){return(L[a].t!=null?L[a].t:999)-(L[b].t!=null?L[b].t:999)||a-b}),place=[];order.forEach(function(i,p){place[i]=p+1});
 return{dist:dist,lanes:L.map(function(l,i){return{trace:l.trace,time:l.t,place:place[i],stumble:!!(l.stumble&&l.stumble.t0!=null)}}),order:order}}
var RW=function(s){return .72*s.tempo+.28*s.ausdauer};      // 1.0 API.RW

// ── Feld: gefangene Hunde aus dem Zwinger (z.dwi.zw: [Kennung, Name, Seed, Stufe, Hatzen, Bisse]), nicht mit der Meute unterwegs ──
function werte(seed,stufe){var kw=33+14*cl(+stufe||0,0,6),h=h32(seed>>>0,'rw','hr');
 return{tempo:cl(Math.round(kw*(.8+.4*((h&1023)/1023))),10,99),ausdauer:cl(Math.round(kw*(.8+.4*(((h>>>10)&1023)/1023))),10,99)}}
function feld(z){if(AUS||!z)return[];if(!z.dwi||!Array.isArray(z.dwi.zw)){var L0=[];if(T6B)wilde(z,L0);return L0}var weg={},hz=z.gla&&z.gla.hz;      // T6b: Wölfe auch ohne Zwingerliste
 if(hz&&Array.isArray(hz.zug))hz.zug.forEach(function(t){(t.hunde||[]).forEach(function(e){weg[e[0]]=1})});
 var L=[];z.dwi.zw.forEach(function(e){if(L.length>=SPUREN||!Array.isArray(e)||typeof e[0]!=='string'||!e[0]||weg[e[0]])return;var st=Math.round(cl(+e[3]||0,0,6)*10)/10,w=werte(e[2]>>>0,st);
  L.push({id:e[0].slice(0,40),name:String(e[1]||'?').slice(0,40),stufe:st,seed:e[2]>>>0,tempo:w.tempo,ausdauer:w.ausdauer})});if(T6B)wilde(z,L);return L}
// T6b: gefangene Hundeartige aus der Tierschau (z.gla.wf.tiere bzw. z.tsc.tiere, Käfig hund: Wolf, Streuner, Buschwolf, Tundrawolf, Hochlandwolf) laufen nach den
// Zwingerhunden mit. Kennung „tw:<Artnummer>:<Tierkennung>“, damit der Spielstand Werte und Rasse wiederfindet; Rennwerte Tempo und Ausdauer fest aus dem Seed in der
// Spanne der Art (tiere.json/tierkatalog.json, gleicher Maßstab 0–100 wie die Hunde aus 1.0), Rasse fürs Bild aus der Art (hund.js wie wildblatt.js). Ohne solche
// Tiere bleibt das Feld wie bisher. Notausschalter ?t6b=0. Empfehlung ohne Rückfrage, Vorschlag (Regel 11).
function TIx(){if(root.AT3TIERE)return root.AT3TIERE;if(typeof module!=='undefined'&&module.exports)return require('./tiere.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('tiere.js'+(root.location&&root.location.search||''))}catch(e){return null}}return root.AT3TIERE||null}
function wildWerte(wa,seed){var T=TIx(),A=T&&T.D?T.D().arten:null,s=A&&A[wa];if(!s||!s.quelle||s.quelle.datei!=='hund.js')return null;var W=s.werte||[],h=h32(seed>>>0,'tw',wa),q=s.quelle;
 function r(k,x){var v=W[k==='tempo'?1:2]||[40,60];return v[0]+x%(v[1]-v[0]+1)}
 return{tempo:cl(r('tempo',h&1023),10,99),ausdauer:cl(r('ausdauer',(h>>>10)&1023),10,99),rasse:String(q.rasse||(q.rassen&&q.rassen.length?q.rassen[(h>>>20)%q.rassen.length]:'wolf'))}}
function wildId(id){var m=/^tw:(\d+):/.exec(id);return m?+m[1]:-1}
function wilde(z,L){var w=z.gla&&z.gla.wf,ts=w&&Array.isArray(w.tiere)?w.tiere:z.tsc&&Array.isArray(z.tsc.tiere)?z.tsc.tiere:null;if(!ts)return;
 ts.forEach(function(t){if(L.length>=SPUREN||!t||t.art!=='hund'||t.gefangen!==1||typeof t.id!=='string'||!t.id)return;var v=wildWerte(t.wa|0,t.seed>>>0);if(!v)return;
  L.push({id:('tw:'+(t.wa|0)+':'+t.id).slice(0,40),name:String(t.name||'?').slice(0,40),stufe:cl(t.stufe|0,0,6),seed:t.seed>>>0,tempo:v.tempo,ausdauer:v.ausdauer,rasse:v.rasse})})}
function laeufer(id,name,stufe,seed){var wa=wildId(id),v=wa>=0?wildWerte(wa,seed):null,w=v||werte(seed,stufe),o={id:id,name:name,stufe:stufe,seed:seed,tempo:w.tempo,ausdauer:w.ausdauer};if(v)o.rasse=v.rasse;return o}
// Quoten in Zehnteln wie 1.0 odds(): Siegchance aus PROBEN festen Proberennen (Seeds 1 … PROBEN), Haus behält MARGE %. Je Feld einmal gerechnet (~15 ms), dann gemerkt.
var QC=new Map(), PROBEN=24;
function quoten(F){if(!F.length)return[];var key=F.map(function(d){return d.id+':'+d.tempo+':'+d.ausdauer}).join('|');if(QC.has(key))return QC.get(key).slice();
 var w=F.map(function(){return .5});for(var i=1;i<=PROBEN;i++)w[simulate(F,DIST,(0x9e3779b1*i)>>>0).order[0]]++;var s=PROBEN+.5*F.length;
 var q=w.map(function(x){return cl(Math.floor(10*(100-MARGE)/100/(x/s)),Q_MIN,Q_MAX)});if(QC.size>64)QC.clear();QC.set(key,q);return q.slice()}
// Ein ganzes Rennen aus Feld und Seed (Weltkern und Hauptkern rechnen dasselbe)
function rennen(F,seed){return simulate(F,DIST,seed>>>0)}
// SB16: Feld mit geliehenen Kötern auffüllen, wenn der Zwinger zu wenig Hunde hat (je Rennbahn a und Rennen nr fest)
function koeter(d){return!!d&&typeof d.id==='string'&&d.id.indexOf('koeter:')===0}
function mitErsatz(z,a,nr,F){if(AUS||ERSATZ_AUS||!F||F.length>=MIN_FELD||!z)return F;var L=F.slice(),b=h32(z.seed>>>0,a,'kt'+nr)%KOETER.length,i=0;
 while(L.length<ERSATZ_FELD){var h=h32(z.seed>>>0,a,'kt'+nr+':'+i),w=werte(h,0);
  L.push({id:'koeter:'+h.toString(36),name:KOETER[(b+i*5)%KOETER.length],stufe:0,seed:h,tempo:w.tempo,ausdauer:w.ausdauer});i++}
 return L}
function rseed(z,a,nr){return h32(z.seed>>>0,a,'rn'+nr)}

// ── Spielstand je Rennbahn (Index in z.kb.bauten) ──
function neu(){return{format:STAND,v:{},ges:{rennen:0,leer:0,einsatz:0,aus:0,haus:0,verlust:0}}}
function T(z){var t=z.pbt;if(!t)return null;return t.rn||(t.rn=neu())}
function eintrag(t,a){return t.v[a]||(t.v[a]={w:0,nr:-1,n:0,f:[],q:[],s:[],sg:-1,pl:[],zt:0,ein:0,aus:0,g:0,nrA:-1,sieg:{}})}
// Zuschauer eines Einlasses (parkbetrieb.js); wer während Lauf und Siegerehrung kommt, wettet aufs nächste Rennen
function einlass(z,a,n){if(!n||!ist(z,a))return;var t=T(z);if(!t)return;var e=eintrag(t,a);e.w=Math.min(VOLL*2,e.w+n)}
function startRennen(z,a,e,nr){e.nr=nr;e.n=Math.min(VOLL,e.w);e.w=Math.max(0,e.w-e.n);e.f=mitErsatz(z,a,nr,feld(z));e.q=quoten(e.f);e.s=e.f.map(function(){return 0});e.sg=-1;e.pl=[];e.zt=0;e.ein=0;e.aus=0;e.g=0;
 if(e.f.length<MIN_FELD)return;var R=rennen(e.f,rseed(z,a,nr));e.sg=R.order[0];e.pl=R.lanes.map(function(l){return l.place});e.zt=Math.round((R.lanes[e.sg].time||0)*100);
 var w=e.q.map(function(q){return 1000/q}),ws=w.reduce(function(x,y){return x+y},0);      // Wetten: Favorit beliebter
 for(var i=0;i<e.n;i++){var r=(h32(z.seed>>>0,a,'w'+nr+':'+i)%10000)/10000*ws,k=0;while(k<w.length-1&&r>=w[k]){r-=w[k];k++}e.s[k]++}
 e.ein=e.n*EINSATZ;e.aus=Math.floor(e.s[e.sg]*EINSATZ*e.q[e.sg]/10)}
function abrechnen(z,t,e,th){var g=e.ein-e.aus,bau=z.bau;th.ges.rennen++;
 if(e.f.length<MIN_FELD){th.ges.leer++;e.g=0;return}
 th.ges.einsatz+=e.ein;th.ges.aus+=e.aus;
 if(g>0){t.heute.gold+=g;t.ges.gold+=g;t.offen=Math.min(MAX_GOLD,t.offen+g);th.ges.haus+=g}
 else if(g<0){var c=bau?Math.min(bau.gold,-g):0;if(bau&&c){bau.gold-=c;bau.zaehler++}g=-c;th.ges.verlust+=c}
 e.g=g;if(koeter(e.f[e.sg]))return;var id=e.f[e.sg].id;e.sieg[id]=Math.min(M31,(e.sieg[id]|0)+1);var ks=Object.keys(e.sieg);if(ks.length>32)delete e.sieg[ks[0]]}
// ── Eine Sekunde (aus parkbetrieb.js nach den Vorstellungen; P = park(z)) ──
function schritt(z,t,P){if(AUS||!t)return;var th=t.rn;
 for(var i=0;i<P.attr.length;i++){var a=P.attr[i];if(!ist(z,a))continue;if(!th)th=T(z);var e=eintrag(th,a),L=lauf(z.tick,a);
  if(L.ph>=START&&e.nr!==L.nr)startRennen(z,a,e,L.nr);      // Boxen zu: Feld, Wetten und Ausgang stehen fest
  if(L.ph>=LAUF_ENDE&&e.nr===L.nr&&e.nrA!==L.nr){e.nrA=L.nr;abrechnen(z,t,e,th)}}}      // Siegerehrung: Auszahlung
// Für rennbahngaeste.js: Tick, an dem der Auslass des laufenden (im Einlass: des kommenden) Rennens beginnt; null = keine Rennen
function ende(z,a){if(AUS||!ist(z,a))return null;var L=lauf(z.tick,a);return z.tick+(L.ph<SIEG_ENDE?SIEG_ENDE-L.ph:PERIODE-L.ph+SIEG_ENDE)}
function phaseJetzt(z,a){if(AUS||!ist(z,a))return -1;return phase(lauf(z.tick,a).ph)}
// Meldung an den Hauptkern (Frage „rennen“): höchstens 4 Rennbahnen, mit Feld, Seed und Startzeit, damit Karte und Objektkarte dasselbe Rennen nachrechnen
function kurz(z){var t=z&&z.pbt&&z.pbt.rn;if(AUS||!z||!z.kb)return null;var L=[],k=z.kb;
 k.bauten.forEach(function(b,a){if(L.length>=4||!b.fertig||!ist(z,a))return;var e=t&&t.v[a]||null,R=lauf(z.tick,a),ph=phase(R.ph),jetzt=!!e&&e.nr===R.nr&&ph>PH_EIN;
  var naechst=jetzt?null:mitErsatz(z,a,R.ph>=START?R.nr+1:R.nr,feld(z)),x=k.x0+b.x,ff=jetzt?e.f:naechst;
  L.push({a:a,x:x,y:k.y0+b.y,dreh:b.dreh&3,nr:R.nr,ph:ph,tick:z.tick,start:z.tick-R.ph+START,rest:Math.ceil(((ph===PH_EIN?START:ph===PH_LAUF?LAUF_ENDE:ph===PH_SIEG?SIEG_ENDE:PERIODE)-R.ph)/SEK),
   f:jetzt?e.f:naechst,q:jetzt?e.q:quoten(naechst),s:jetzt?e.s:null,n:jetzt?e.n:Math.min(VOLL,e?e.w:0),seed:jetzt?rseed(z,a,R.nr):0,sg:jetzt&&ph>=PH_SIEG?e.sg:-1,zt:jetzt&&ph>=PH_SIEG?e.zt:0,
   ko:ff.filter(koeter).length,ein:jetzt?e.ein:0,aus:jetzt&&ph>=PH_SIEG?e.aus:0,g:jetzt&&ph>=PH_SIEG?e.g:0,sieg:e?Object.assign({},e.sieg):{},
   letzt:!jetzt&&e&&e.nrA>=0&&e.nrA===e.nr?(e.f.length>=MIN_FELD?{name:e.f[e.sg].name,n:e.n,ein:e.ein,aus:e.aus,g:e.g,q:e.q[e.sg]}:{leer:1}):null})});
 return{rn:L,ges:t?Object.assign({},t.ges):null,PERIODE:PERIODE,START:START,DIST:DIST}}
// ── Spielstand (im Parkbetrieb; kaputt = verworfen, Rennbahn beginnt neu) ──
function G(v,a,c){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=c}
var GES=['rennen','leer','einsatz','aus','haus','verlust'];
function stand(th){if(!th)return null;var v=[];Object.keys(th.v).forEach(function(a){var e=th.v[a];
  v.push([+a,e.w,e.nr,e.n,e.f.map(function(d){return[d.id,d.name,Math.round(d.stufe*10),d.seed]}),e.q.slice(),e.s.slice(),e.sg,e.pl.slice(),e.zt,e.ein,e.aus,e.g,e.nrA,Object.keys(e.sieg).map(function(id){return[id,e.sieg[id]]})])});
 return{format:STAND,v:v,ges:GES.map(function(k){return th.ges[k]})}}
function hundOk(d){return Array.isArray(d)&&d.length===4&&typeof d[0]==='string'&&d[0].length>0&&d[0].length<=40&&typeof d[1]==='string'&&d[1].length<=40&&G(d[2],0,60)&&G(d[3],0,4294967295)}
function ausStand(d){if(!d||d.format!==STAND||!Array.isArray(d.v)||d.v.length>255||!Array.isArray(d.ges)||d.ges.length!==GES.length||!d.ges.every(function(x){return G(x,0,M31*1)}))return null;
 var ok=d.v.every(function(e){return Array.isArray(e)&&e.length===15&&G(e[0],0,255)&&G(e[1],0,VOLL*2)&&G(e[2],-M31,M31)&&G(e[3],0,VOLL)&&Array.isArray(e[4])&&e[4].length<=SPUREN&&e[4].every(hundOk)&&
  Array.isArray(e[5])&&e[5].length===e[4].length&&e[5].every(function(q){return G(q,Q_MIN,Q_MAX)})&&Array.isArray(e[6])&&e[6].length===e[4].length&&e[6].every(function(x){return G(x,0,VOLL)})&&
  G(e[7],-1,SPUREN-1)&&Array.isArray(e[8])&&e[8].length<=SPUREN&&e[8].every(function(x){return G(x,1,SPUREN)})&&G(e[9],0,M31)&&G(e[10],0,MAX_GOLD)&&G(e[11],0,MAX_GOLD)&&G(e[12],-MAX_GOLD,MAX_GOLD)&&G(e[13],-M31,M31)&&
  Array.isArray(e[14])&&e[14].length<=32&&e[14].every(function(x){return Array.isArray(x)&&x.length===2&&typeof x[0]==='string'&&x[0].length<=40&&G(x[1],0,M31)})});
 if(!ok)return null;var th=neu();
 d.v.forEach(function(e){var f=e[4].map(function(h){return laeufer(h[0],h[1],h[2]/10,h[3])}),s={};e[14].forEach(function(x){s[x[0]]=x[1]});      // T6b: laeufer = Wildtiere mit Werten und Rasse ihrer Art
  th.v[e[0]]={w:e[1],nr:e[2],n:e[3],f:f,q:e[5].slice(),s:e[6].slice(),sg:e[7],pl:e[8].slice(),zt:e[9],ein:e[10],aus:e[11],g:e[12],nrA:e[13],sieg:s}});
 GES.forEach(function(k,i){th.ges[k]=d.ges[i]});return th}
function abdruck(th,f){if(!th)return;f(-2122);GES.forEach(function(k){f(th.ges[k])});Object.keys(th.v).forEach(function(a){var e=th.v[a];f(+a);f(e.w);f(e.nr);f(e.n);f(e.sg);f(e.ein);f(e.aus);f(e.g);f(e.nrA);f(e.f.length)})}

// ── Hauptkern: Zeilen der Objektkarte (T = Texte aus sprache/rennen-en.json) ──
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fuell(s,o){return String(s||'').replace(/\{(\w+)\}/g,function(m,k){return o[k]!=null?o[k]:m})}
function quote(q){return(q/10).toFixed(1)}
function tx(T,k){return T[k]!=null?T[k]:TX16[k]}
function zeile(d,T){if(!d||!d.rn||!d.rn.length||!T)return null;var H=[],S=[];
 d.rn.forEach(function(x,i){var pre=d.rn.length>1?fuell(T.nr,{n:i+1})+' ':'',ph=T['phase.'+x.ph]||'',leer=!x.f||x.f.length<MIN_FELD;
  var z1=pre+fuell(leer?T.leer:T.jetzt,{phase:ph,s:x.rest,n:x.n,hunde:x.f?x.f.length:0});H.push('<b>'+esc(z1)+'</b>');S.push(z1);
  var ko=leer?0:x.f.filter(koeter).length;
  if(ko){var z0=fuell(tx(T,'ersatz'),{n:x.f.length-ko});H.push('<b>'+esc(z0)+'</b><br><span class="leise">'+esc(tx(T,'ersatzInfo'))+'</span>');S.push(z0+' '+tx(T,'ersatzInfo'))}
  if(!leer){var L=x.f.map(function(h,k){return fuell(T.hund,{nr:k+1,name:h.name,quote:quote(x.q[k]||0),einsatz:x.s?x.s[k]:'–',sieg:x.sieg&&x.sieg[h.id]|0})});H.push('<span class="leise">'+esc(L.join(' · '))+'</span>')}
  else H.push('<span class="leise">'+esc(T.leerInfo)+'</span>');
  if(!leer&&x.sg>=0){var w=x.f[x.sg],z2=fuell(x.g>=0?T.sieg:T.siegVerlust,{name:w.name,quote:quote(x.q[x.sg]),zeit:(x.zt/100).toFixed(2),ein:x.ein,aus:x.aus,g:Math.abs(x.g)});H.push(esc(z2));S.push(z2)}
  else if(!leer&&x.ph===PH_EIN)H.push('<span class="leise">'+esc(T.wetten)+'</span>');
  if(x.letzt&&x.sg<0){var l=x.letzt,z3=l.leer?T.letztLeer:fuell(l.g>=0?T.letzt:T.letztVerlust,{name:l.name,quote:quote(l.q),ein:l.ein,aus:l.aus,g:Math.abs(l.g)});H.push('<span class="leise">'+esc(z3)+'</span>')}});
 if(d.ges&&d.ges.rennen)H.push('<span class="leise">'+esc(fuell(T.ges,{rennen:d.ges.rennen,haus:d.ges.haus,verlust:d.ges.verlust}))+'</span>');
 return{html:H.join('<br>'),text:S.join(' ')}}
var RN={STAND:STAND,PERIODE:PERIODE,START:START,LAUF_ENDE:LAUF_ENDE,SIEG_ENDE:SIEG_ENDE,DIST:DIST,FPS:FPS,SPUREN:SPUREN,MIN_FELD:MIN_FELD,EINSATZ:EINSATZ,MARGE:MARGE,VOLL:VOLL,BOXEN_VOR:BOXEN_VOR,
 PH_EIN:PH_EIN,PH_LAUF:PH_LAUF,PH_SIEG:PH_SIEG,PH_AUS:PH_AUS,lauf:lauf,phase:phase,phaseJetzt:phaseJetzt,werte:werte,feld:feld,quoten:quoten,rennen:rennen,simulate:simulate,RW:RW,
 ERSATZ_FELD:ERSATZ_FELD,koeter:koeter,mitErsatz:mitErsatz,ersatzText:function(d){return fuell(TX16.ersatzHund,{name:d&&d.name||'?'})},ersatzAn:function(x){ERSATZ_AUS=!x},
 wildWerte:wildWerte,t6b:function(x){if(x!=null)T6B=!!x;return T6B},
 einlass:einlass,schritt:schritt,ende:ende,kurz:kurz,stand:stand,ausStand:ausStand,abdruck:abdruck,zeile:zeile,an:function(x){AUS=!x},aus:function(){return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=RN;else root.AT3RENNEN=RN;
})(typeof self!=='undefined'?self:this);
