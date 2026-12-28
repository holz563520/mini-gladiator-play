// WAS DIE DATEI TUT: FS42 (NATUERLICH_FAHRPLAN.md): ein ganzer Boxkampf im neuen Ring (natur/ring.js) mit echten Arena-Figuren, den Faustschlägen aus FS5 bis FS10 und Lederriemen an den Händen: window.AT3BOXKAMPF. Nur Bild, läuft nur im Kampffenster (kampffenster.js, Modus „box“).
// Alles entscheidet box-engine.js (BX), unverändert: Regeln, Gegner, Treffer, Verletzungen, Ausgang. Der Kampf wird mit demselben Startwert einmal vorausgerechnet (ablauf, wie BX.simulate) und danach abgespielt. Weil das Bild weiß, was gleich kommt,
//   beginnt das Ausholen rechtzeitig, die Deckung ist vor der Faust oben, und wer sich duckt, taucht vor dem Schlag ab. Treffer, Block und Niederschlag fallen genau auf den Augenblick der Engine.
// Schläge: Gerade → thrust · Schwinger → overhead (Schwinger) oder slash (Haken), je nachdem, wie viel Zeit seit seinem letzten Schlag war · Uppercut → spin (Kopf: Aufwärtshaken, Körper: Brustschlag). Welche Hand, sagt die Engine.
// Abwehr: Block → Deckung aus FS9 · duck → ducken oder unten durch · slip → zurücklehnen oder ducken · Rückwärtssprung → Rückschritt. K.O.: fällt mit Schwerkraft (FS11, FS12), hier auch ohne ?fs=1 geladen.
// Die Kämpfer hängen an keiner Rechnung von 1.0 mehr: fixedStep stellt nur, was box-engine.js vorgibt. Sie boxen mit Kopien, gebucht wird hier nichts. Preisgeld, Lernen und Verletzungen schreibt weiter box-game.js (Anschluss: FS44).
// Auftrag {id, modus:'box', seed, stufe 1 bis 15, own: Gladiator, gegner: Gladiator oder nichts (dann BX.makeOpponent), platz:{box:1}, wieder?}. Zurück: {auftrag, box:1, ergebnis: f.result der Engine, seed}.
// FS43 (natur/boxszenen.js, ohne ?fs=1, aus mit ?fs43=0): Einmarsch, Ringrichter, Ecken, Seile, Anzählen und Armheben hängen an den mit FS43 beschrifteten Stellen; ohne die Datei läuft alles wie in FS42. AT3BOXKAMPF.stand() (Uhr, Ablauf, Männer), ablauf(...).ev, VOR (Sekunden vor dem Gong). Notausschalter ?fs42=0, ?fs41=0 oder ?fs=0: derselbe Kampf mit dem Bild aus 1.0 (box-art.js). Zahlen sind Vorschläge (Regel 11). Prüfen: tools/fs-boxkampf.cjs, tests/fs42.cjs.
// FS44, freiwillige Felder am Auftrag (nur Bild): sprache:'de' (Knöpfe und Zurufe deutsch, natur/boxkampf-de.json, fürs Menü BOXKÄMPFE in 1.0) · direkt:1 (keine Tafel, das Ergebnis geht gleich zurück, 1.0 hat seine eigene) · kurz:1 (ohne Einmarsch, los kurz vor dem Gong) ·
//   ton:false · ownSaat, gegnerSaat (fehlende Boxwerte eines Manns immer gleich ergänzen). box-art.js (Bild aus 1.0) lädt nur noch, wenn ein Notausschalter es verlangt.
// FS53 (Nacharbeit, aus mit ?fs53=0): Ein Schlag daneben geht knapp am Gesicht vorbei (er zuckt zurück) oder, wenn der andere selbst gerade schlägt, über dessen Schulter; danach reißt es den Schläger nach vorn (box-daneben). Einen abgebrochenen Schlag sieht man als Finte: Schulter und Faust zucken vor und gehen wieder zurück (box-finte, s.fin = Beginn). Ausholen, Schwung und Treffer am Kämpfer bleiben dieselben.
(function(G){'use strict';
var D=G.document,A={},X=null,SZ=null/* FS43 */,TX={},DT=1/60,MASSSTAB=.54/* Engine-Punkt in Feldpunkten */,VOR=1.5,NACH=3.4;
function kl(x,a,b){return x<a?a:x>b?b:x}
function wurf(s,n){var x=Math.sin(s*12.9898+n*78.233)*43758.5453;return x-Math.floor(x)}      // eigener Darstellungszufall
function kopie(o){return JSON.parse(JSON.stringify(o))}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fuell(s,o){return String(s||'').replace(/\{(\w+)\}/g,function(a,k){return o[k]!=null?o[k]:a})}
function aus(n){var q=G.location&&G.location.search||'';try{if(G.parent!==G)q+='&'+G.parent.location.search.slice(1)}catch(e){}return new RegExp('[?&]'+n+'=0(?![0-9])').test(q)}

A.fs53=!aus('fs53');

// ══════ Den Kampf vorausrechnen ══════ Reine Rechnung ohne Browser (tests/fs42.cjs). Dieselben Schritte wie BX.simulate, dazwischen wird nur gelesen
// → {f, n, x:[Orte], z:[je Schritt [Kraft, Ausdauer, Taumeln, Jubel]], schlaege, ev, ende}
var HOLT={thrust:.27,slash:.31,overhead:.46,spin:.34};      // so lange vor dem Treffer beginnt das Ausholen höchstens
A.ablauf=function(BX,gA,gB,seed){var f=BX.createFight(gA,gB,seed),x=[[f.b[0].x],[f.b[1].x]],z=[],S=[],offen=[null,null],n=0,sah=0,ev=[],i;
 while(!f.over&&n<60*120){BX.step(f,DT);n++;var neu=f.events.slice(sah);sah=f.events.length;
  z.push([f.b[0].cons/f.b[0].consMax,f.b[0].energy/100,f.b[0].stagger,f.b[1].cons/f.b[1].consMax,f.b[1].energy/100,f.b[1].stagger,f.cheer]);
  for(i=0;i<2;i++){x[i].push(f.b[i].x);var s=offen[i];
   if(s){if(s.act.hit){offen[i]=null;s.t=n*DT;s.aus='miss';neu.forEach(function(e){if(e.type==='hit'&&e.who===i){s.aus='hit';s.kopf=e.head;s.P=e.power;s.crit=e.crit;s.ko=e.ko}else if((e.type==='block'||e.type==='dodge'||e.type==='evade')&&e.who===1-i){s.aus=e.type;s.wie=e.how;if(e.power)s.P=e.power}})}
    else if(f.b[i].act!==s.act||f.b[i].state!=='wind'&&f.b[i].state!=='strike'){offen[i]=null;s.ab=n*DT}}
   if(neu.some(function(e){return e.type==='throw'&&e.who===i})&&f.b[i].act){s={wer:i,kind:f.b[i].act.kind,hand:f.b[i].act.hand,t0:n*DT,act:f.b[i].act};offen[i]=s;S.push(s)}}
  neu.forEach(function(e){ev.push(Object.assign({},e,{t:n*DT}))})}
 // Welcher Schlag im Bild, und wann holt er aus?
 var letzt=[-9,-9];S.forEach(function(s,k){delete s.act;var t=s.t!=null?s.t:s.t0+.2,frei=t-letzt[s.wer]-.1;s.nr=k;
  s.art=s.kind==='gerade'?'thrust':s.kind==='uppercut'?'spin':frei>.42&&wurf(seed%9973,k)<.72?'overhead':'slash';s.von=Math.max(t-HOLT[s.art],letzt[s.wer]+.1);if(s.von>s.t0)s.von=s.t0;letzt[s.wer]=s.t!=null?s.t:s.ab;
  s.teil=s.aus==='hit'?s.kopf?'head':s.kind==='uppercut'?'belly':'chest':s.aus==='block'&&wurf(seed%9973,k+.5)<.22?'chest':'head'});
 // Schlagen beide zugleich, nimmt jeder, der die hintere Faust nähme, im Bild die vordere: Eine hintere läge hinter dem eigenen Körper und zugleich vor dem Arm des anderen (Regel 3 gegen Regel 4, wie kreuzt in FS6)
 var bisT=function(s){return s.t!=null?s.t:s.ab};S.forEach(function(s){s.faust=s.hand==='lead'||S.some(function(q){return q.wer!==s.wer&&q.von<bisT(s)+.02&&bisT(q)>s.von})?'r':'l'});
 if(A.fs53)planeRest(S,ev,bisT);/* FS53 */
 // Orte weich: Die Engine rückt in Stufen, Füße können das nicht. Glockenkurve über ein Zehntel, der Abstand bleibt derselbe
 var W=[];for(i=-7;i<=7;i++)W.push(Math.exp(-i*i/18));x=x.map(function(L){return L.map(function(_,j){var a=0,b=0;for(var k=-7;k<=7;k++){var q=L[kl(j+k,0,L.length-1)];a+=q*W[k+7];b+=W[k+7]}return a/b})});
 return{f:f,n:n,x:x,z:z,schlaege:S,ev:ev,ende:n*DT,ko:(ev.filter(function(e){return e.type==='down'})[0]||{}).t}};

// FS53: Wann beginnt die Finte (fin), und wie lange darf es ihn nach einem Schlag ins Leere nach vorn reißen (nach)? Beides endet, bevor ihn die Engine wieder braucht
var FINTE=.46,NACHSCHWUNG=.5;
function planeRest(S,ev,bisT){S.forEach(function(s){if(s.t==null){var a=s.ab-FINTE;S.forEach(function(q){if(q!==s&&q.wer===s.wer&&bisT(q)<=s.ab)a=Math.max(a,bisT(q)+.12)});ev.forEach(function(e){if(e.type==='hit'&&e.who!==s.wer&&e.t<s.ab-.03)a=Math.max(a,e.t+.2)});s.fin=Math.min(a,s.t0)}
 else if(s.aus!=='hit'&&s.aus!=='block'){var n=s.t+NACHSCHWUNG;S.forEach(function(q){if(q!==s&&q.wer===s.wer&&bisT(q)>s.t)n=Math.min(n,q.t==null?q.fin||q.von:q.von)});s.nach=n-s.t;
  // Hat der andere gerade keine Zeit zurückzuzucken? Dann geht die Faust über seine Schulter
  s.eng=S.some(function(q){return q.wer!==s.wer&&q.von<s.t+.06&&bisT(q)>s.t-.14})||ev.some(function(e){return e.type==='hit'&&e.who===s.wer&&e.t<s.t&&e.t>s.t-.45})}})}

// ══════ Wo stehen sie im Feld? ══════ Im Kampf der Engine gibt es nur eine Linie. Im Bild wandert sie langsam durch den Ring, wer weiter hinten steht, bleibt es (sonst wechselten dauernd die Ebenen). T.seil (FS43): schwere Treffer landen in den Seilen
A.ort=function(T,seed,i,t){var u=kl(t,0,T.ko!=null?T.ko+.25:T.ende),j=kl(u/DT,0,T.n),k=Math.floor(j),q=j-k,von=function(L){return L[k]+(L[Math.min(T.n,k+1)]-L[k])*q},x=von(T.x[i]),y=von(T.x[1-i]),s=wurf(seed%9973,3)<.5?-1:1,p=wurf(seed%9973,4)*6.283,w=s*(.15+.09*Math.sin(u*.41+p)),g=Math.min(1,u/3),dx=(34*Math.sin(u*.23+p)-34*Math.sin(p))*g;
 dx=kl(dx,-138-Math.min(x,y)*MASSSTAB,138-Math.max(x,y)*MASSSTAB);/* nie bis in die Seile an den Seiten, das macht FS43 */
 var y0=776+(34*Math.sin(u*.31+p*2)-14*Math.sin(p*2))*g;if(T.seil){y0+=10;var z=i?[y,x]:[x,y];dx=SZ.seil(T.seil,u,dx,function(n){return z[n]*MASSSTAB*Math.cos(w)},function(n){return y0+z[n]*MASSSTAB*Math.sin(w)})}/* FS43 */
 return{x:1040+dx+x*MASSSTAB*Math.cos(w),y:y0+x*MASSSTAB*Math.sin(w)}};

// ══════ Lederriemen ══════ Gerufen aus arena.js (FS42), gleich nach der Hand, auf derselben Ebene. R, L = Rechteck und Linie von arena.js, e Ellbogen, h Hand, fern = hintere Hand
var LEDER=['#4a2c18','#8a5a34','#b5814f'],FERN=['#38210f','#6a4427','#7f5937'];
function riemen(R,L,e,h,fern){var F=fern?FERN:LEDER,dx=h.x-e.x,dy=h.y-e.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,nx=-uy,ny=ux,i,x,y;
 // vier Windungen um den Unterarm bis ans Handgelenk
 for(i=0;i<4;i++){x=h.x-ux*(4.6+i*2.5);y=h.y-uy*(4.6+i*2.5);if(4.6+i*2.5>d-2)break;var b=2.6+i*.14;L(x-nx*b,y-ny*b,x+nx*b,y+ny*b,F[0],2.3);L(x-nx*(b-.4)+ux*.35,y-ny*(b-.4)+uy*.35,x+nx*(b-.4)+ux*.35,y+ny*(b-.4)+uy*.35,F[1],1.3)}
 // um die Knöchel: zwei Riemen, dazwischen Haut, ein loses Ende
 R(h.x-3,h.y-2.4,6,1.9,F[1]);R(h.x-3,h.y-2.4,6,.6,F[2]);R(h.x-3,h.y-.5,6,.6,F[0]);R(h.x-3,h.y+1,6,1.6,F[1]);R(h.x-3,h.y+2.4,6,.6,F[0]);
 if(!fern){x=h.x-ux*13;y=h.y-uy*13;if(d>15){R(x-1,y+1.6,1.3,3.4,F[0]);R(x-1,y+1.6,.8,2.8,F[1])}}}

// ══════ Regie: je Rechenschritt die Kämpfer so stellen, wie es die Engine will ══════
var R112=function(){return G.MG.combatStepRate||1.12};
function ohneZusatz(f){var M=G.MG,L=['gait','blockContact','hitContact'].map(function(k){return M[k]}),w=L.map(function(o){return o&&o.active});L.forEach(function(o){if(o)o.active=false});var r=M.s.rng;try{return f()}finally{L.forEach(function(o,i){if(o)o.active=w[i]});M.s.rng=r}}
function dauer(a,art){try{return G.MG.meleeTiming(a.g,G.MG.weapon(a),art).swing}catch(e){return .3}}
function schritt(dt){var M=G.MG,b=X.b,T=X.T,N=M.natur,t,i;if(X.halt)return;X.uhr+=dt;b.time+=dt;t=X.t=Math.round((X.uhr-X.vor)*6000)/6000/* FS43: gerundet, damit der Kampf mit längerem Einmarsch auf denselben Rechenschritten liegt */;if(M.groundPools)M.groundPools(dt);
 if(!X.gong&&t>=0){X.gong=1;N.ring.gong(1.2);ton('bell',1)}
 for(i=0;i<2;i++){var a=b.actors[i],g=b.actors[1-i],o=A.ort(T,X.seed,i,t);if(SZ)o=SZ.ort(i,t,o);M.combatResponses.tick(a,dt);a.x=o.x;a.y=o.y;a.moveSpeed=0;/* die kleinen Schritte setzt der Bewegungskern selbst */a.hit=Math.max(0,(a.hit||0)-dt);a.facePain=Math.max(0,(a.facePain||0)-dt)}
 if(SZ)SZ.schritt(dt);/* FS43 */
 for(i=0;i<2;i++){a=b.actors[i];g=b.actors[1-i];if(a.down||a.state==='rising'&&a.fallTimer>0/* FS43: Aufstehversuch */)continue;a.a=Math.atan2(g.y-a.y,g.x-a.x);if(SZ){var wi=SZ.winkel(i);if(wi!=null)a.a=wi}a.target=g.id;
  var z=T.z[kl(Math.floor(t/DT),0,T.n-1)];if(t>=0)a.energy=z[i*3+1]*100;var st=t>=0&&t<T.ende?z[i*3+2]:0;a.stagger=st>.03?st*R112():0;a.state=X.jubelt===i?'celebrate':a.stagger>0?'stagger':'guard';
  schlagen(a,g,i,t,dt)}
 while(X.ev<T.ev.length&&(SZ&&T.ko!=null&&T.ev[X.ev].type==='end'?SZ.plan().aus/* FS43: erst wird ausgezählt */:T.ev[X.ev].t)<=t+1e-6){var e=T.ev[X.ev++];if(SZ)SZ.ereignis(e);if(e.type==='down')X.faellt={e:e,t:e.t+.034};ereignis(e)}
 if(X.faellt&&t>=X.faellt.t){umfallen(X.faellt.e);X.faellt=null}/* zwei Bilder später, damit man die Faust noch ankommen sieht */
 if(T.ko!=null)M.battleTempo=t>T.ko&&t<T.ko+.6?.45:1;/* dieselbe Zeitlupe wie im Boxkampf aus 1.0 */
 if(X.jubelt==null&&T.f.result.winner>=0&&t>(SZ?SZ.plan().jubel:T.ko!=null?T.ko+1.7:T.ende+.35)){X.jubelt=T.f.result.winner;var w=b.actors[X.jubelt];w.wind=w.swing=0;w.pendingStrike=null;w.stagger=0}
 if(t>(SZ?SZ.plan().tafel:T.ende+(T.ko!=null?1.4:NACH))&&!(X.jubelt!=null&&M.natur.jubel&&M.natur.jubel.haelt())/* JB1: erst zu Ende jubeln */)tafel()}
function schlagen(a,g,i,t,dt){var L=X.L[i],s=L[X.nr[i]],R=R112(),C=G.MG.combatResponses,N=G.MG.natur;
 if(a.swing>0&&!a.pendingStrike)a.swing=Math.max(0,a.swing-dt*R);
 while(s&&(s.t!=null?t>=s.t:t>=s.ab)){// der Treffer selbst: Zeitpunkt und Ergebnis der Engine
  X.nr[i]++;var warDa=a.pendingStrike||a.wind>0;a.wind=0;a.pendingStrike=null;
  if(s.t==null){a.swing=0}else{var T=dauer(a,s.art);a.swingKind=a.technique=s.art;a.swingMax=T;a.swing=T*.45;if(!warDa)a.swing=T*.4;
   ohneZusatz(function(){var w=G.MG.weapon(a);if(s.aus==='hit'){C.impact(a,g,s.P*.45,false,w,s.teil);g.hit=.16;g.facePain=.8;g.lastAttackerId=a.id;X.ziel.delete(a)}else if(s.aus==='block'){C.block(a,g,false,w);X.ziel.delete(a)}else{C.whiff(a,g,false);var q=X.ziel.get(a);if(q)q.bis=t+.3}})}
  s=L[X.nr[i]]}
 var q=X.ziel.get(a);if(q&&q.bis!=null&&t>q.bis)X.ziel.delete(a);
 if(!s||t<s.von)return;
 var bis=(s.t!=null?s.t:Math.max(s.ab+.05,s.t0+.2))-t;T=dauer(a,s.art);X.hand.set(a,s.faust);
 if(bis*R>.55*T){a.technique=s.art;a.wind=bis*R-.55*T;a.windMax=Math.max(a.windMax||0,a.wind);a.swing=0;a.pendingStrike=null}
 else{if(!a.pendingStrike){a.windMax=0;a.pendingStrike={target:g.id,left:0,ef:{partId:s.teil,w:G.MG.weapon(a),range:70,blockRoll:1}}}a.wind=0;a.technique=a.swingKind=s.art;a.swingMax=T;a.swing=bis*R+.45*T;a.pendingStrike.left=bis*R}
 // Abwehr und Ziel stehen kurz vor dem Treffer fest
 if(!s.klar&&s.t!=null&&bis<=.17){s.klar=1;if(!N.abwehr)return;
  if(s.aus==='block')N.abwehr.plane(g,a,s.teil,s.art,bis);
  else if(s.aus!=='hit'){var h=N.kern.stelle(g,'head');
   if(s.aus==='dodge'){var y=wurf(X.seed%9973,s.nr+.25),wie=s.wie==='duck'?s.art==='thrust'||y<.45?'ducken':'rollen':s.art==='spin'||y<.6?'lehnen':'ducken';N.abwehr.kurz(g,null,'head',s.art,bis,wie)}
   if(h&&A.fs53&&s.aus==='miss')X.ziel.set(a,daneben(a,g,s,h,bis));/* FS53 */else if(h){/* vorbei: dorthin, wo der Kopf eben noch war, höchstens so weit der Arm reicht; ohne Ausweichen knapp darüber */var r=(a.g.height||180)/180*1.14,vor=Math.sign(g.x-a.x)||1,x=h.x+(s.aus==='dodge'?vor*3:0),weit=Math.abs(x-a.x),max=44*r;if(s.aus==='evade'&&weit>max)x=a.x+vor*max;X.ziel.set(a,{x:x,y:h.y-(s.aus==='miss'?14*r:s.aus==='dodge'?1:0),dick:-1})}}}}
// FS53: wohin geht die Faust, die nicht trifft? Nie über den Kopf, das sah nach Winken aus
function daneben(a,g,s,h,bis){var r=(a.g.height||180)/180*1.14,vor=Math.sign(g.x-a.x)||1,N=G.MG.natur;
 if(!s.eng&&!(g.stagger>0)&&!g.down){/* er zuckt zurück, die Faust bleibt eine Handbreit vor dem Gesicht stehen */N.abwehr.kurz(g,null,'head',s.art,bis,'lehnen');return{x:h.x+vor*r,y:h.y+(s.art==='spin'?1:3)*r,dick:-1}}
 /* über die Schulter, neben dem Hals vorbei: hängt am Kopf des anderen, weil der sich selbst bewegt */s.schulter=1;return{x:h.x+vor*19*r,y:h.y+7*r,dick:-1,an:g,dx:vor*19*r,dy:7*r}}
function zuege(){var K=G.MG.natur.kern,F=G.MG.natur.faust,P0={t:3,l:3,n:.005,x:0,r:[9,0,0],f:[-9,0,.06],m:[25,-53],o:[18,-61],k:[0,0,.4],s:0},P=function(o){return Object.assign({},P0,o)},GEDAECHTNIS={};
 // [Anteil der Zeit, Haltung]: m = die Faust, um die es geht. Finte: laden, vorzucken und aufstampfen, stehen, zurück ans Kinn
 var B={finte:[[0,P({})],[.3,P({t:6.5,l:-1,n:-.02,x:-1.5,m:[13,-51],o:[19,-61],r:[12,-2.4,-.18],f:[-11,0,.05],k:[.03,-.6,.8],s:-4})],[.56,P({t:7,l:9.5,n:.05,x:5,m:[36,-59],o:[15,-60],r:[17,0,0],f:[-11,0,.45],k:[-.06,1.6,1],s:4})],[.68,P({t:7,l:9,n:.045,x:4.6,m:[35,-59],o:[15,-60],r:[17,0,0],f:[-11,0,.42],k:[-.06,1.4,1],s:4})],[1,P({t:5,l:-1,n:-.03,x:-1.5,m:[15,-57],o:[15,-62],r:[14,0,0],f:[-11,0,.05],k:[.03,-.8,1]})]],
  thrust:[[0,P({t:3.2,l:11,n:.07,x:6,m:[44,-62],o:[13,-57],r:[17,0,0],f:[-12,0,.66],k:[-.04,-.6,.6]})],[.2,P({t:5.5,l:15,n:.14,x:9,m:[42,-51],o:[1,-52],r:[18,0,0],f:[-8,-2,.75],k:[.05,1.6,1.3]})],[.48,P({t:8,l:14,n:.14,x:10,m:[26,-43],o:[-7,-53],r:[18,0,0],f:[1,-3.5,.35],k:[.08,2,2]})],[.76,P({t:6,l:8,n:.06,x:6,m:[20,-49],o:[8,-57],r:[15,0,0],f:[-3,0,.1],k:[.03,.8,1]})],[1,P({})]],
  spin:[[0,P({t:1.5,l:8,n:.03,x:5,m:[31,-63],o:[13,-56],r:[14,0,0],f:[-10,0,.7],k:[-.08,-1,-.2]})],[.24,P({t:0,l:4,n:-.03,x:5,m:[23,-64],o:[3,-49],r:[13,0,.15],f:[-8,0,.75],k:[-.12,-1.2,-.4]})],[.56,P({t:6,l:8,n:.05,x:6,m:[18,-52],o:[2,-53],r:[15,0,0],f:[-4,-2,.3],k:[.05,1,1.4]})],[1,P({})]]};
 // stark = wie viel davon übrig bleibt, wenn die Zeit knapp ist. Der Anfang (die Faust ist gerade dort) bleibt
 function kurve(n,u,stark,l){stark=Math.round(kl(stark,.4,1.1)*10)/10;var k=n+stark+'|'+l,q=GEDAECHTNIS[k];if(!q){var D=Object.assign({},P0,F.deckung(l),{s:0});q=GEDAECHTNIS[k]=B[n].map(function(b,i){return[b[0]*1000,i===B[n].length-1&&n!=='finte'?D:!i?n==='finte'?D:b[1]:K.mische(D,b[1],stark)]})}return K.kurve(q,u*1000)}
 function meiner(z){if(!X||G.MG.s.battle!==X.b||z.w.id!=='fist')return-1;return z.a===X.b.actors[0]?0:z.a===X.b.actors[1]?1:-1}
 function stufe(z){return z.koennen?z.koennen.eigen:6}
 K.zug('box-finte',{rang:23,weich:.07,lauf:true,ellbogen:true,ziel:false,
  gilt:function(z){var i=meiner(z),s=i>=0&&X.L[i][X.nr[i]];if(!s||s.t!=null||s.fin==null||X.t<s.fin||X.t>=s.ab||s.ab-s.fin<.1)return false;return{key:'f'+s.nr,links:s.faust==='l'}},
  haltung:function(z){var i=meiner(z),s=X.L[i][X.nr[i]],w=s.ab-s.fin;return F.fussfrei(kurve('finte',(X.t-s.fin)/w,w/.36,stufe(z)),z.abstand)}});
 K.zug('box-daneben',{rang:22,weich:.06,lauf:true,ellbogen:true,daneben:function(){return true},
  gilt:function(z){var i=meiner(z),s=i>=0&&X.L[i][X.nr[i]-1];if(!s||!(s.nach>=.16)||!B[s.art]||X.t>=s.t+s.nach||a53(z.a))return false;return{key:'d'+s.nr,links:s.faust==='l'}},
  haltung:function(z){var i=meiner(z),s=X.L[i][X.nr[i]-1],l=stufe(z);return F.fussfrei(kurve(s.art,(X.t-s.t)/s.nach,(1.15-.045*l)*kl(s.nach/.36,.5,1),l),z.abstand)}});
 // Schlägt er selbst, kann er nicht weg, aber der Kopf geht zur Seite: gerufen aus kern.js über jeder eigenen Faust (FS8)
 var z8=K.zucken;K.zucken=function(z,p,id){p=z8?z8(z,p,id):p;var i=meiner(z);if(i<0||!p||!p.k)return p;var L=X.L[1-i];for(var j=Math.max(0,X.nr[1-i]-1);j<=X.nr[1-i];j++){var s=L[j];if(!s||!s.schulter)continue;var v=X.t-s.t,e=v<-.13||v>.24?0:v<0?Math.sin((v+.13)/.13*Math.PI/2):Math.cos(v/.24*Math.PI/2);if(e>0){p=Object.assign({},p);p.k=[p.k[0]-.3*e,p.k[1]-5.5*e,p.k[2]+.5*e];p.l=(p.l||0)-2.5*e}}return p};
 function a53(a){return a.stagger>0||a.down}}
function ereignis(e){var M=G.MG,b=X.b,a=b.actors[e.who],W=T1();
 if(e.type==='backstep'&&!a.down&&M.natur.abwehr)M.natur.abwehr.kurz(a,null,'head','thrust',.09,'rueck');
 else if(e.type==='hit'){var g=b.actors[1-e.who];if(e.power>7||e.crit){M.crowdEvent('hit',{team:e.who});if(M.s.options.shake)M.shake=Math.min(2.2,e.power*.18)}if(e.crit)tropfen(g,5,'#8f2f26',70)}
 else if(e.type==='Platzwunde'||e.type==='Schädelbruch'||e.type==='Nasenbruch'){/* Verletzungen kommen als eigene Ereignisse mit ihrem Namen als Art */a.bloodMarks=Object.assign({},a.bloodMarks,{head:1});tropfen(a,8,'#8f2f26',80)}
 else if(e.type==='nose')a.g.nose={type:e.form,dir:e.dir,k:e.k,bend:e.bend};
 else if(e.type==='tooth'){a.g.teeth=a.g.teeth||{missing:[],gold:[]};a.g.teeth.missing=(a.g.teeth.missing||[]).concat(e.tooth);if(SZ)tropfen(a,3,'#8f2f26',90);else tropfen(a,2,'#efe6cf',95)}
 else if(e.type==='down')M.crowdEvent('kill',{team:1-e.who});
 else if(e.type==='end'){M.natur.ring.gong(1.4);if(X.T.ko==null)M.crowdEvent('kill',{team:e.winner})}
 if(W)try{G.BXS.event(e,X.T.f)}catch(q){}}
function umfallen(e){var M=G.MG,a=X.b.actors[e.who];a.wind=a.swing=a.stagger=0;a.pendingStrike=null;a.fallSide=-1;if(M.fallFx&&M.fallFx.onDown)M.fallFx.onDown(a);a.down=true;a.state='down'}
function tropfen(a,n,farbe,v){var h=G.MG.natur.kern.stelle(a,'head');if(!h||!X.spritzer)return;for(var i=0;i<n;i++)X.spritzer.push({x:h.x,y:h.y,vx:(wurf(X.uhr*97,i)-.5)*v+(Math.cos(a.a||0)>=0?-1:1)*v*.5,vy:-20-wurf(X.uhr*31,i+9)*v*.7,t:0,boden:a.y+3+wurf(X.uhr,i)*9-4,c:farbe,g:farbe==='#efe6cf'?2.4:1.5+wurf(X.uhr,i+3)})}
// Tropfen und Zähne: fliegen, fallen in den Sand und bleiben dort (höchstens 60)
function spritzer(c,dt){var L=X.spritzer;while(L.length>60)L.shift();for(var i=0;i<L.length;i++){var p=L[i];if(p.y<p.boden){p.vy+=330*dt;p.x+=p.vx*dt;p.y=Math.min(p.boden,p.y+p.vy*dt)}if(p.y>=p.boden!==!!X.unten)continue;c.fillStyle=p.c;c.fillRect(Math.round(p.x*2)/2,Math.round(p.y*2)/2,p.g,X.unten?p.g*.6:p.g)}}

// ══════ Ton ══════ box-sfx.js aus 1.0
function T1(){return X.ton&&G.BXS&&G.BXS.ready}
function ton(k,v){if(T1())try{G.BXS[k](v)}catch(e){}}
function tonAn(){if(!X||!X.ton||!G.BXS)return;try{if(G.BXS.unlock())G.BXS.enable(true)}catch(e){}}

// ══════ Kamera ══════ erst der ganze Ring, dann beide aus der Nähe, beim Niederschlag auf den Liegenden
function kamera(b,w,h,W,H){var A0=b.actors[0],B0=b.actors[1],N=G.MG.natur.kern,vx=function(a){var q=N.von(a);return q&&q.vx||0},mx=(A0.x+B0.x+vx(A0)+vx(B0))/2,my=(A0.y+B0.y)/2,ab=Math.abs(A0.x-B0.x),hoch=h>w*1.15,feld=X.t<-.35||X.t==null?hoch?430:470:kl(ab+(hoch?150:165),205,300),K=X.kam,ko=X.T.ko!=null&&X.t>X.T.ko,l=ko&&b.actors.filter(function(a){return a.down})[0];
 if(l){mx=(l.x*1.2+(l===A0?B0:A0).x*.8)/2;my=l.y;feld=X.jubelt!=null?G.MG.natur.jubel?kl(Math.abs(A0.x+vx(A0)-B0.x-vx(B0))+130,230,320)/* JB7: lehnt er an den Seilen, bleiben beide im Bild */:300:235;if(X.jubelt!=null&&G.MG.natur.jubel)mx=(A0.x+vx(A0)+B0.x+vx(B0))/2/* JB1 */}if(X.feld)feld=X.feld;
 var zy=my-(feld>400?-4:34),sk=SZ&&!X.feld&&SZ.kamera(hoch);if(sk){mx=sk.x;zy=sk.y;feld=sk.feld}/* FS43 */if(!K)K=X.kam={x:mx,y:zy,feld:feld,t:performance.now()};var jetzt=performance.now(),d=kl((jetzt-K.t)/1000,0,.1),e=1-Math.exp(-2.6*d),e2=1-Math.exp(-1.7*d);K.t=jetzt;K.x+=(mx-K.x)*e;K.y+=(zy-K.y)*e;K.feld+=(feld-K.feld)*e2;
 return{zoom:Math.min(w,h)/K.feld/Math.min(w/W,h/H),x:K.x,y:K.y}}

// ══════ Tafel und Knöpfe ══════
var CSS='@font-face{font-family:"AT3 Text";src:url(fonts/at3-text-vt323.woff) format("woff");font-display:swap}'+
'body.at3-box #bhud,body.at3-box #battleTop,body.at3-box #battleBottom,body.at3-box #battleEvent,body.at3-box #modCard,body.at3-box .bh-mod,body.at3-box .mg-gold,body.at3-box #finaleBanner{display:none!important}'+
'body.at3-box #battleView{display:block!important;position:fixed;inset:0;background:#0d080e}body.at3-box #arenaCanvas{display:block;width:100%!important;height:100dvh!important;max-height:none!important}'+
'.bk{--papier:#d8c499;--papier2:#b49c6c;--tinte:#24140a;--tinte2:#5f3d23;--blut:#5d0b07;--rand:#412614;--knopf:#c09a6c;--knopf-an:#f6ecd0;font:20px/1.12 "AT3 Text",ui-monospace,monospace;color:var(--tinte)}.bk button{font:20px/1 "AT3 Text",ui-monospace,monospace;color:var(--tinte);background:var(--knopf);border:3px solid var(--rand);box-shadow:inset 0 0 0 2px var(--knopf-an);min-height:44px;padding:6px 12px;cursor:pointer}.bk button:active{background:var(--knopf-an)}'+
'#bkOben{position:fixed;z-index:9300;left:0;right:0;top:0;padding:max(8px,env(safe-area-inset-top)) 8px 0;display:grid;grid-template-columns:1fr auto 1fr;gap:8px;max-width:760px;margin:0 auto;pointer-events:none}#bkOben>div{background:var(--papier);border:3px solid var(--rand);box-shadow:inset 0 0 0 2px var(--papier2);padding:5px 8px;min-width:0}#bkOben b{display:block;font-weight:normal;font-size:22px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#bkOben .r{text-align:right}'+
'#bkOben i{display:block;height:10px;margin-top:3px;background:#3a2415;border:2px solid var(--rand)}#bkOben i u{display:block;height:100%;background:#9b2c20;transform-origin:0 50%}#bkOben .r i u{transform-origin:100% 50%}#bkOben i+i{height:7px}#bkOben i+i u{background:#b98a2f}#bkOben .bl b{color:#1f466e}#bkOben .r b{color:#7c1f16}#bkZeit{font-size:32px;min-width:46px;text-align:center;align-self:start}'+
'#bkUnten{position:fixed;z-index:9300;left:0;right:0;bottom:max(10px,env(safe-area-inset-bottom));display:flex;gap:8px;justify-content:center}'+
'#bkTafel{position:fixed;inset:0;z-index:9700;display:flex;align-items:flex-end;justify-content:center;padding:12px 12px max(12px,env(safe-area-inset-bottom))}#bkTafel>div{box-sizing:border-box;width:min(460px,100%);max-height:70dvh;overflow-y:auto;background:var(--papier);border:3px solid var(--rand);box-shadow:inset 0 0 0 3px var(--papier2),0 8px 0 rgba(0,0,0,.4);padding:14px 16px}#bkTafel h2{margin:0;font:normal 34px/1 "AT3 Text",ui-monospace,monospace;color:var(--blut);overflow-wrap:anywhere}#bkTafel p{margin:6px 0 8px}#bkTafel table{width:100%;border-collapse:collapse}#bkTafel td,#bkTafel th{font:20px/1.1 "AT3 Text",ui-monospace,monospace;color:var(--tinte);padding:3px 0;border-top:2px dotted var(--papier2);font-weight:normal;text-align:center}#bkTafel td:first-child,#bkTafel th:first-child{text-align:left}#bkTafel button{width:100%;margin-top:10px}'+
'#bkAlt{position:fixed;inset:0;z-index:9200;background:#0d080e;display:flex;align-items:center;justify-content:center}#bkAlt canvas{width:100%;max-height:100%;object-fit:contain}';
function leiste(){var o=D.createElement('div'),u=D.createElement('div'),n=X.namen;o.id='bkOben';o.className='bk';o.innerHTML='<div class="bl"><b>'+esc(n[0])+'</b><i><u></u></i><i><u></u></i></div><div id="bkZeit">30</div><div class="r"><b>'+esc(n[1])+'</b><i><u></u></i><i><u></u></i></div>';
 u.id='bkUnten';u.className='bk';u.innerHTML='<button type="button" data-k="tempo">1×</button><button type="button" data-k="ton">'+esc(TX[X.ton?'ton.an':'ton.aus'])+'</button><button type="button" data-k="ende">'+esc(TX.ende)+'</button>';D.body.appendChild(o);D.body.appendChild(u);if(X.a.wieder){var li=false;try{li=G.parent.document.documentElement.classList.contains('vb3c')}catch(e){}o.style[li?'paddingLeft':'paddingRight']='62px'}/* FS44: Platz für das ✕ */X.balken=[].slice.call(o.querySelectorAll('u'));X.zeit=o.querySelector('#bkZeit');
 u.onclick=function(e){var k=e.target.dataset&&e.target.dataset.k,O=G.MG.s.options;tonAn();if(k==='tempo'){O.speed=O.speed===2?1:2;e.target.textContent=O.speed+'×'}else if(k==='ton'){X.ton=!X.ton;if(X.ton)tonAn();else try{G.BXS.enable(false)}catch(q){}O.sound=X.ton;e.target.textContent=TX[X.ton?'ton.an':'ton.aus']}else if(k==='ende')tafel()};anzeigen()}
function anzeigen(){if(!X||!X.balken)return;var t=X.t==null?-1:X.t,z=t<0?[1,1,0,1,1]:X.T.z[kl(Math.floor(t/DT),0,X.T.n-1)];[z[0],z[1],z[3],z[4]].forEach(function(v,i){v=kl(v,0,1).toFixed(3);if(X.balken[i].dataset.v!==v){X.balken[i].dataset.v=v;X.balken[i].style.transform='scaleX('+v+')'}});var s=String(Math.ceil(kl(30-Math.max(0,Math.min(t,X.T.ko!=null?X.T.ko:t)),0,30)));if(X.zeit.textContent!==s)X.zeit.textContent=s}
var WIE={'K.O.':'ko','Schädelbruch':'schaedel','Tod':'tod','Punktsieg':'punkte','Unentschieden':'remis'};
function senden(){if(X.gesendet)return;X.gesendet=true;try{G.BXS.crowd(0,false);G.BXS.enable(false)}catch(e){}X.K.melde({art:'ergebnis',ergebnis:{auftrag:X.a.id,box:1,seed:X.seed,ergebnis:X.T.f.result}})}
function tafel(){if(X.fertig)return;X.fertig=true;if(X.a.direkt)return senden();/* FS44 */var r=X.T.f.result,n=X.namen,w=r.winner,v=D.createElement('div'),st=r.stats,summe=function(o){return o.gerade+o.schwinger+o.uppercut},reihe=function(k,a,b){return'<tr><td>'+esc(TX[k])+'</td><td>'+a+'</td><td>'+b+'</td></tr>'};
 v.id='bkTafel';v.className='bk';v.innerHTML='<div role="dialog" aria-labelledby="bkT"><h2 id="bkT">'+esc(w<0?TX.unentschieden:fuell(TX.sieg,{name:n[w]}))+'</h2><p>'+esc(fuell(TX['wie.'+WIE[r.how]],{name:w<0?'':n[1-w],zeit:Math.round(X.T.ko!=null?X.T.ko:r.time)}))+'</p><table><tr><th></th><th>'+esc(n[0])+'</th><th>'+esc(n[1])+'</th></tr>'+
  reihe('punkte',r.points[0],r.points[1])+reihe('getroffen',summe(st[0].landed)+' / '+summe(st[0].thrown),summe(st[1].landed)+' / '+summe(st[1].thrown))+reihe('geblockt',st[0].blocks,st[1].blocks)+reihe('ausgewichen',st[0].dodges+st[0].evaded,st[1].dodges+st[1].evaded)+reihe('zaehne',r.teeth[0].length,r.teeth[1].length)+'</table><button type="button">'+esc(TX.zurueck)+'</button></div>';
 D.body.appendChild(v);var u=D.getElementById('bkUnten');if(u)u.remove();v.querySelector('button').onclick=senden}

// ══════ Anschlüsse im Kampffenster ══════
function anschluss(){var M=G.MG,N=M.natur,b=X.b,mein=function(){return X&&M.s.battle===X.b};
 var f0=M.fixedStep;M.fixedStep=function(dt){if(!mein())return f0.apply(this,arguments);if(!b.paused)schritt(dt||DT)};
 var p0=M.presentationStep;M.presentationStep=function(dt){if(!mein())return p0&&p0.apply(this,arguments);if(N.jubel&&N.jubel.kurz)N.jubel.kurz.takt(dt);/* JB6 */if(N.jubel&&X.jubelt!=null)N.jubel.takt(dt);/* JB1 */if(N.gruppe&&X.jubelt!=null)N.gruppe.takt(dt);/* FS39 */anzeigen();if(T1()&&!b.paused)try{var z=X.T.z[kl(Math.floor((X.t||0)/DT),0,X.T.n-1)];G.BXS.crowd(X.t<0?.2:X.t>X.T.ende?.5:z[6],X.t<X.T.ende)}catch(e){}};
 var h0=M.updateBattleHUD;M.updateBattleHUD=function(){return mein()?undefined:h0&&h0.apply(this,arguments)};
 ['speakLine','scream'].forEach(function(k){var s=M[k];if(typeof s==='function')M[k]=function(){return mein()?undefined:s.apply(this,arguments)}});M.modIntro=function(){return false};
 M.battleCamera=kamera;
 // Ringe am Boden bleiben (wer ist blau, wer rot), dazu was im Sand liegt und was gerade fliegt
 var u0=M.battleUnderlay,o0=M.battleOverlay;M.battleUnderlay=function(c,q){var r=u0&&u0.call(this,c,SZ&&mein()?Object.assign(Object.create(q),{actors:q.actors.slice(0,2)})/* FS43: kein Ring um die Helfer */:q);if(mein()){var n=X.bild==null?0:kl(X.uhr-X.bild,0,.05);X.bild=X.uhr;X.dt=n;X.unten=1;spritzer(c,n);if(SZ)SZ.unten(c)}return r};
 M.battleOverlay=function(c){var r=o0&&o0.apply(this,arguments);if(mein()){X.unten=0;spritzer(c,0);if(SZ)SZ.oben(c)}return r};
 // Welche Hand schlägt, sagt die Engine. Zwei hintere Fäuste zugleich gehen nicht (FS6)
 var F=N.faust,g0=F.gesund;F.gesund=function(z,hand){var h=X&&X.hand.get(z.a);if(h){hand=h;if(h==='l'&&F.kreuzt(z))hand='r'}return g0?g0(z,hand):hand};
 var z0=N.abwehr.ziel;N.abwehr.ziel=function(v,a,s,g){var q=X&&X.ziel.get(a);if(q&&q.an){var h=N.kern.stelle(q.an,'head');if(h){q.x=h.x+q.dx;q.y=h.y+q.dy}}/* FS53 */return q?{x:q.x,y:q.y,dick:q.dick}:z0(v,a,s,g)};if(A.fs53)zuege();/* FS53 */
 N.kern.ohne('faust-klammern')/* die Engine kennt kein Klammern. Hugging is extra */}

function lade(src,K){return K.hole(src)}
function dateien(K){var N=G.MG.natur||{},L=[];if(!N.ring)L.push('../natur/ring');if(!aus('fs11')&&!N.schwerkraft)L.push('../natur/schwerkraft');if(!aus('fs11')&&!aus('fs12')&&!N.fallen)L.push('../natur/fallen');if(!aus('fs43')){/* FS43: der Aufstehversuch beim Anzählen braucht Liegen und Aufstehen (FS13, FS14) */if(!aus('fs11')&&!aus('fs12')&&!aus('fs13')){if(!N.liegen)L.push('../natur/liegen');if(!aus('fs14')&&!N.aufstehen)L.push('../natur/aufstehen')}if(!N.boxszenen)L.push('../natur/boxszenen')}return L.reduce(function(p,n){return p.then(function(){return lade(n,K)})},Promise.resolve())}
// Eigene Boxwerte ergänzen wie prep() in box-game.js, aber mit festem Zufall und nur an der Kopie
function bereite(BX,g,seed){var s=g.stats||{};g.moves=g.moves||{};if(!g.boxing||!g.teeth||g.moves.backstep==null)BX.ensureBoxing(g,Math.max(12,.6*((s.strength||20)+(s.dexterity||20)+(s.reflex||20))/3),BX.rng(seed^0x5bd1));return g}
function nackt(g){g.enemyGear={weapon:null,secondary:null,shield:null,armor:{}};g.equipment={weapon:null,secondary:null,shield:null,armor:{}};return g}
// FS44: Die Tonrechner von 1.0 (kampfsound-worker.js, schrei-worker.js) liegen eine Ebene höher. Ohne sie rechnete der Hauptkern die Geräusche mitten im Kampf
function tonrechner(){var W=G.Worker;if(typeof W!=='function'||W.fs44)return;var N=function(u,o){return new W(/^(kampfsound|schrei)-worker\.js/.test(u)?'../'+u:u,o)};N.prototype=W.prototype;N.fs44=1;try{G.Worker=N}catch(e){}}
A.start=function(a,K){tonrechner();var M=G.MG,St=M.s,BX=G.BX,seed=(a.seed>>>0)||1,own=nackt(bereite(BX,kopie(a.own),a.ownSaat||seed)),geg,DE=null;own.enemy=false;
 var neu=!aus('fs')&&!aus('fs41')&&!aus('fs42');
 return fetch('sprache/boxkampf-en.json?v='+K.v).then(function(r){return r.json()}).then(function(t){TX=t;return a.sprache==='de'?fetch('../natur/boxkampf-de.json?v='+K.v).then(function(r){return r.json()}).then(function(d){DE=d;TX=Object.assign({},t,d.kampf)}):0}).then(function(){var em=D.querySelector('#kfBoot em');if(em)em.textContent=TX.laedt;return neu?dateien(K).then(function(){SZ=!aus('fs43')&&G.MG.natur.boxszenen||null;return SZ?SZ.lade(function(n){return DE?Promise.resolve({json:function(){return DE.szenen}}):fetch(n+'?v='+K.v)}):0}):0}).then(function(){
  St.rng=seed;geg=a.gegner?bereite(BX,kopie(a.gegner),a.gegnerSaat||seed+1):BX.makeOpponent(own,a.stufe||8,seed,function(){return M.makeGladiator(0,true)});nackt(geg);geg.enemy=true;
  var T=A.ablauf(BX,kopie(own),kopie(geg),seed);X={a:a,K:K,seed:seed,T:T,namen:[own.name,geg.name],uhr:0,vor:SZ?SZ.VOR:VOR,t:-(SZ?SZ.VOR:VOR),ev:0,nr:[0,0],L:[0,1].map(function(i){return T.schlaege.filter(function(s){return s.wer===i})}),hand:new WeakMap(),ziel:new Map(),spritzer:[],ton:a.ton!==false&&St.options.sound!==false&&!St.options.mute};
  St.battle=null;St.roster=[];try{M.ui.click('nav:home')}catch(e){console.warn(e)}M.stains=[];M.limbs=[];M.swings=[];M.floaters=[];M.shake=0;[].concat(M.fx||[],M.shots||[]).forEach(function(p){p.active=false});
  Object.assign(St.options,{closeups:'off',speed:1,sound:X.ton/* FS44: Ton aus heißt auch Publikum aus */});var st=D.createElement('style');st.textContent=CSS;D.head.appendChild(st);D.addEventListener('pointerdown',tonAn,true);
  return neu&&M.natur&&M.natur.faust&&M.natur.abwehr&&M.natur.eb?M.natur.ring.starte({seed:seed,basis:'.',v:'?v='+K.v}):null}).then(function(r){
  if(!r){SZ=null;return Promise.resolve(G.BXA?0:K.hole('../box-art')).then(function(){return altesBild(own,geg,K)})}
  if(SZ)X.T.seil=SZ.seile(X.T);
  var b=G.AN.build({title:'Boxing',blue:[{kind:'human',key:'b0',row:'front',g:own}],red:[{kind:'human',key:'r0',row:'front',g:geg}]});b.league=0;b.lesson=true;b.obstacles=[];b.leaders=null;b.lead=null;X.b=b;
  b.actors.sort(function(p,q){return p.team-q.team});b.actors.forEach(function(q,i){var o=A.ort(X.T,seed,i,0);q.x=o.x;q.y=o.y;q.riemen=1;if(M.koerperNeu&&M.figurBesondere)q.unarmored=true;/* PK5: mit ?pk=1 boxen sie mit nacktem Oberkörper, das Lendentuch hat ihre Farbe */q.state='guard';q.wind=q.swing=0;q.pendingStrike=null;q.warCry=0;q.a=i?Math.PI:0});if(SZ)SZ.start(X,b,function(i,t){return A.ort(X.T,seed,i,t)});/* FS43 */
  M.battleTempo=1;M.natur.box={riemen:riemen};anschluss();if(a.kurz)while(X.t<-VOR)schritt(DT);/* FS44: die Gasse ungesehen */D.body.classList.add('at3-box');St.battle=b;var boot=D.getElementById('kfBoot');if(boot)boot.remove();M.ui.render();leiste();tonAn();K.melde({art:'laeuft'})})};
// Notausschalter: derselbe Kampf mit dem Bild aus 1.0
function altesBild(own,geg,K){var v=D.createElement('div');v.id='bkAlt';v.innerHTML='<canvas width="1280" height="720"></canvas>';D.body.appendChild(v);var boot=D.getElementById('kfBoot');if(boot)boot.remove();var f=G.BX.createFight(kopie(own),kopie(geg),X.seed),s=new G.BXA.Scene(v.firstChild),alt=performance.now(),rest=0;X.alt=f;s.setFight(f,X.namen);s.intro=null;s.showBars=false;leiste();tonAn();K.melde({art:'laeuft'});
 (function bild(t){if(X.fertig)return;var d=Math.min(.05,Math.max(0,(t-alt)/1000));alt=t;rest+=d*(G.MG.s.options.speed||1)*(s.cut?.12:f.slow>0?.45:1);for(var n=0;rest>=DT&&n<8;n++){G.BX.step(f,DT);rest-=DT}X.t=f.t;s.consume(T1()?G.BXS:null);s.render(d);anzeigen();if(f.over&&f.t-f.result.time>1.6)return tafel();requestAnimationFrame(bild)})(alt)}
A.stand=function(){return X};A.riemen=riemen;A.VOR=VOR;A.HOLT=HOLT;
A.riemen=riemen;/* FS46: dieselben Riemen im Faustkeller (natur/buehne.js) */G.AT3BOXKAMPF=A;
})(typeof self!=='undefined'?self:this);
