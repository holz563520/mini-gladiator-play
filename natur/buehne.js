// WAS DIE DATEI TUT: FS46 (NATUERLICH_FAHRPLAN.md): Übungsbühne (self.AT3BUEHNE). Haupuppen, Sandgrube, Faustkeller, Schießbahn und Sparren im Übungshof zeigen dieselben natürlichen Bewegungen wie das Kampffenster. Nur Bild, läuft nur im Kampfkern (kampfkern.js KK.uebungsbild), aus mit ?fs46=0 oder ?fs=0.
// So geht es: Ein Übender und ein unsichtbarer Partner stehen in einem erfundenen Kampf. Seine Uhren (wind, swing, pendingStrike …) laufen wie in sim.js, gemalt wird mit denselben Dateien wie im Kampffenster (dist/natur, kampflauf). Aus dem Ablauf werden
//   die Bilder des Streifens herausgegriffen. Gerechnet wird kein Kampf, niemand lernt oder verletzt sich, kein Kampfzufall.
// Der Kampfkern rechnet auch echte Kämpfe („nur Ergebnis“). Darum ist hier alles nur geliehen: lade() merkt sich jede Stelle, die die Bewegungsdateien ändern, und nimmt sie sofort zurück. mit(f) setzt sie nur für die Dauer von f ein.
//   Ein Kampf sieht davon nie etwas (tests/fs46.cjs gleich).
// Schnittstelle: an → darf gespielt werden · mit(f) · attacke(M, o) → Streifen für 'att:…' und 'combo:…' · uebung(M, o) → Streifen für hauen, boxen, bogen, armbrust, sparren. Wirft etwas, malt kampfkern.js den bisherigen Streifen.
(function(G){
'use strict';
var q=G.location&&G.location.search||'',v=(q.match(/[?&]v=([^&]*)/)||[])[1]||'',aus=function(s){return new RegExp('[?&]'+s+'=0(?![0-9])').test(q)};
// Was das Kampffenster nach arena.js noch zum Malen lädt, in derselben Reihenfolge
var GRUND=['block-contact','hit-contact','todes-fx','sturz-fx','gangarten','koennen-stufen','koennen/aufstehen','koennen/tritt','koennen/schildstoss','koennen/abstechen','koennen/kampfschritt','koennen-spiel'];
var LAUF=['wechsel','waffen','koerper','menge','richtung','schuetzen','ansturm','schwung'];
// [Schritt, Datei]; Schalter ?fsN=0 wie im Kampffenster (kampffenster.js FS_AN)
var NATUR=[[2,'ebenen'],[3,'kern'],[4,'koennen'],[4,'mut'],[20,'schwert'],[21,'kurz'],[22,'zweihand'],[23,'axt'],[25,'speer'],[26,'hellebarde'],[28,'bogen'],[24,'wucht'],[27,'schild'],[30,'parade'],[5,'faust-gerade'],[9,'faust-abwehr'],[8,'faust-treffer'],[7,'faust-tief'],[6,'faust-haken'],[10,'faust'],[31,'treffer'],[15,'gleichgewicht'],[33,'waffen'],[42,'boxkampf']];
// Gehören nicht zum Üben: Fallen, Liegen, Ausdruck, Jubel, Boxring
var OHNE=['schwerkraft','fallen','liegen','aufstehen','geschleift','wurf','haltung','drohen','ende','angst','gruppe','ausdruck','jubel','boxszenen','ring'];
var API=G.AT3BUEHNE={GRUND:GRUND,LAUF:LAUF,NATUR:NATUR,OHNE:OHNE,an:!aus('fs')&&!aus('fs46')&&!aus('fs2')&&!aus('fs3')&&!aus('fs33'),stellen:null,fehler:null,pruef:null/* Anschluss für tests/fs46.cjs */};

// ══════ Leihen ══════
// Alle Stellen, an denen eine Datei etwas ändern kann: self, MG und die Sammlungen darin
function foto(){var M=G.MG,F=new Map(),nimm=function(o,nur){if(!o||F.has(o))return;var m=new Map();Object.getOwnPropertyNames(o).forEach(function(k){if(nur&&!nur(k))return;var d=Object.getOwnPropertyDescriptor(o,k);if(d)m.set(k,d)});F.set(o,m)};
 nimm(G);nimm(M);Object.keys(M).forEach(function(k){var o=M[k],t=typeof o;if(k!=='s'&&o&&(t==='object'||t==='function')&&o!==G&&!ArrayBuffer.isView(o))nimm(o)});nimm(M.s);nimm(M.s.options);return F}
function gleich(a,b){return !!a&&!!b&&Object.is(a.value,b.value)&&a.get===b.get&&a.set===b.set}
function lade(){var vor=foto(),i,L=[];
 function hole(n){G.importScripts('../'+n+'.js?v='+v)}
 try{hole('at3/kampflauf');LAUF.concat('gehen','schritt','gang').forEach(function(n){hole('at3/kampflauf/'+n)});zeichner();GRUND.forEach(hole);
  NATUR.forEach(function(x){if(!aus('fs'+x[0]))hole('natur/'+x[1])});sofort(function(){if(!G.AT3LAUF.anschluss(G.MG))throw Error('FS46: Könnensstufen fehlen')});
  /* Rock und Umhang wie im Gehstreifen desselben Manns (ludusbild), sonst zöge er sich vor jedem Schlag um */G.AT3LAUF.rock=null;G.AT3LAUF.mantel=function(){return false}}
 finally{vor.forEach(function(m,o){var da=new Set(Object.getOwnPropertyNames(o));da.forEach(function(k){var d=Object.getOwnPropertyDescriptor(o,k),a=m.get(k);if(!gleich(a,d))L.push([o,k,a||null,d])});m.forEach(function(a,k){if(!da.has(k))L.push([o,k,a,null])})});
  API.stellen=L;for(i=0;i<L.length;i++)stelle(L[i][0],L[i][1],L[i][2])}}
// Wie im Kampffenster setzt der Lauf seine Stellen in den Text von arena.js ein. So entsteht ein zweiter Zeichner, der nur für die Bühne da ist; der des Kampfkerns bleibt, wie er ist
function zeichner(){var x=new G.XMLHttpRequest(),u;x.open('GET','../arena.js?v='+v,false);x.send();if(x.status!==200)throw Error('FS46: arena.js fehlt');u=G.URL.createObjectURL(new G.Blob([G.AT3LAUF.einsetzen(x.responseText)+'\n//# sourceURL=fs46/arena.js'],{type:'text/javascript'}));try{G.importScripts(u)}finally{G.URL.revokeObjectURL(u)}}
// ansturm.js hängt sich erst einen Augenblick später ein; dann wäre hier schon alles zurückgenommen
function sofort(f){var P=G.Promise;G.Promise={resolve:function(){return {then:function(f){f()}}}};try{f()}finally{G.Promise=P}}
function stelle(o,k,d){if(d){if(d.configurable===false&&d.writable)o[k]=d.value;else Object.defineProperty(o,k,d)}else delete o[k]}
var tief=0;
// f mit allen Bewegungsdateien; danach ist self und MG wieder genau wie vorher. Was die Dateien inzwischen selbst geändert haben (z. B. ein abgeschalteter Teil), bleibt für das nächste Mal
API.mit=function(f){if(tief)return f();if(!API.stellen)lade();var L=API.stellen,i,M=G.MG,b=M.s.battle,rng=M.s.rng,zu=Math.random,C=M.combatResponses,cl=C&&Object.getOwnPropertyDescriptor(C,'last');tief=1;for(i=0;i<L.length;i++){L[i][2]=Object.getOwnPropertyDescriptor(L[i][0],L[i][1])||null;stelle(L[i][0],L[i][1],L[i][3])}
 try{return f()}finally{M.s.battle=b;M.s.rng=rng;Math.random=zu;if(C)stelle(C,'last',cl||null);for(i=0;i<L.length;i++){L[i][3]=Object.getOwnPropertyDescriptor(L[i][0],L[i][1])||null;stelle(L[i][0],L[i][1],L[i][2])}tief=0}};

// ══════ Die Bühne ══════
var MASS=.6,nr=0;      // Maßstab des Spielfelds (renderLudusActors)
// o: {g, links, stand Abstand zum Ziel in Weltpunkten, ziel(k) → [Höhe, Abstand davor] in Weltpunkten, partner Ausrüstung des Partners, fern}
function buehne(M,o){var R=M.combatStepRate||1.12,r=o.links?-1:1,X=520,Y=400,g=o.g,id='fs46-'+(++nr),b={id:id,time:0,actors:[],leaders:[],obstacles:[],projectiles:[],effects:[],width:1040,height:720,view:1,paused:false,log:[]},
  leib=function(g,id,team,x,a){return {id:id,g:g,team:team,x:x,y:Y,a:a,index:team,seed:1,baseX:x,baseY:Y,energy:100,ammo:0,state:'idle',phase:0,moveSpeed:0,cool:0,down:false,fallSide:-1,hit:0,stagger:0,fallTimer:0,wind:0,swing:0,closeCombat:!o.fern,target:null}},
  p=JSON.parse(JSON.stringify(g)),a,z;
 p.id='fs46-partner';for(var k in p.body)Object.assign(p.body[k],{hp:100,pain:0,bleed:0,missing:false,fracture:null,internal:null,wounds:[]});p.dead=false;p.blood=100;if(o.partner)o.partner(p);
 a=leib(g,'fs46-ich',0,X,o.links?Math.PI:0);z=leib(p,'fs46-ziel',1,X+r*o.stand/MASS,o.links?0:Math.PI);a.target=z.id;z.target=a.id;if(o.fern)a.ammo=5;b.actors=[a,z];
 var S={a:a,z:z,b:b,t:10,r:r,R:R,ziel:null,vor:0};a.animationClock=z.animationClock=S.t;
 // Die Trefferstelle liegt an der Puppe, nicht am unsichtbaren Partner
 var an=M.gait&&M.gait.anchor,ca=M.contactAnchor,wo=function(alt){return function(w){if(w===z&&S.ziel)return {x:X+r*(o.stand-S.ziel[1])/MASS,y:Y-S.ziel[0]/MASS};return alt.apply(this,arguments)}};
 S.los=function(f){var x,ms=G.AT3MITSCHRIFT;try{G.AT3MITSCHRIFT={akt:function(){return {b:b,kern:true}}};/* Gangart aus der Bewegung, wie bei „nur Ergebnis“ (kampflauf.js) */if(an)M.gait.anchor=wo(an);if(ca)M.contactAnchor=wo(ca);M.s.battle=b;Math.random=function(){return .5};x=f(S)}finally{if(an)M.gait.anchor=an;if(ca)M.contactAnchor=ca;if(ms)G.AT3MITSCHRIFT=ms;else delete G.AT3MITSCHRIFT}return x};
 // ein Bild malen; c = Ziel (Fußpunkt bei 0, 0) oder nichts: Dann zählt nur, dass die Bewegung weitergeht
 S.male=function(c){var k=c||leer();k.save();k.scale(MASS,MASS);k.translate(-a.x,-a.y);try{M.malFigur(k,a)}finally{k.restore()}};
 // Uhr um dt Sekunden (Bilduhr) weiter, wie fixedStep: Ausholen, Schwung, Treffer
 S.takt=function(dt){var d=dt*R,u,n;S.t+=dt;b.time+=dt;a.animationClock=z.animationClock=S.t;
  [a,z].forEach(function(m){if(m.wind>0){m.wind-=d;if(m.wind<=1e-6){m.wind=0;if(m.schwung)m.schwung()}}
   else if(m.swing>0){m.swing=Math.max(0,m.swing-d);if(m.swing<1e-6){m.swing=0;m.swingKind=null}}
   ['kickTimer','shieldBashTimer','sandKick','reloadTimer','dodgeTimer','hit','stagger','guardTime','cool'].forEach(function(k){if(m[k]>0){m[k]=Math.max(0,m[k]-d);if(m[k]<1e-6)m[k]=0}});
   if(m.pendingStrike&&!(m.wind>0)){m.pendingStrike.left-=d;if(m.pendingStrike.left<=1e-6){n=m.pendingStrike;m.pendingStrike=null;if(m.traf)m.traf(n)}}
   if(!(m.wind>0||m.swing>0||m.kickTimer>0||m.shieldBashTimer>0||m.sandKick>0||m.reloadTimer>0)&&/^(attack|kick|shieldbash|sandkick|reload)$/.test(m.state))m.state='idle'})};
 // m schlägt: Technik te, Ausholen in Kampfsekunden, Ziel an der Puppe
 S.schlage=function(m,te,wind,ziel){var T=M.meleeTiming(m.g,M.weapon(m),te);if(m===a)S.ziel=ziel||null;m.state='attack';m.technique=te;m.wind=m.windMax=wind==null?T.wind:wind;m.swing=0;m.swingKind=null;
  m.schwung=function(){m.schwung=null;m.swingKind=te;m.swing=m.swingMax=T.swing;m.pendingStrike={target:m.target,kind:te,left:T.swing*.55,len:T.swing*.55,ef:{partId:'chest',damage:10}}};return {aus:m.wind/R,hit:(m.wind+T.swing*.55)/R,ende:(m.wind+T.swing)/R}};
 return S}
var LEER=null;function leer(){if(!LEER)LEER=new G.OffscreenCanvas(1,1).getContext('2d');return LEER}
// Bis zur Bühnenzeit T laufen, höchstens SCHRITT je Bild, damit jede Bewegung ihren Weg kennt
var SCHRITT=1/60;
function bis(S,T,vor){while(T-S.t>1e-6){var dt=Math.min(SCHRITT,T-S.t);if(T-S.t-dt<.004)dt=T-S.t;if(vor)vor(S,dt);S.takt(dt);if(T-S.t>1e-6)S.male()}}
// Gehen oder rennen um dx Weltpunkte (Strecke in der Karte) in Richtung Ziel (über 0) oder zurück; der Fußpunkt wandert wirklich, darum rutscht nichts
function geh(S,dx,tempo,sturm,foto){var a=S.a,x0=a.x,L=Math.abs(dx)/MASS,ri=dx<0?-1:1,T=L/tempo,t0=S.t,M=G.MG,st=M.walkStride(a.g,tempo),n=Math.max(2,Math.round(T/(sturm?.08:.12))),i;a.state=sturm?'charge':dx<0?'retreat':'move';a.moveSpeed=a.gaitSpeed=tempo;a.gaitStride=st;a.gaitForward=ri;a.gaitDepth=0;
 var lauf=function(S,dt){var d=tempo*dt;a.x+=S.r*ri*d;a.phase+=d*2*Math.PI/st*ri};
 for(i=1;i<=n;i++){bis(S,t0+T*i/n,lauf);S.vor+=dx/n;foto(i===n?'letzt':'geht')}a.x=x0+S.r*dx/MASS;a.moveSpeed=a.gaitSpeed=0;a.state='idle'}
// Bilder sammeln: foto(t) malt den Augenblick t; dauer ergibt sich aus dem Abstand zum nächsten Bild
function kamera(S,Z,cols,links){var c=new G.OffscreenCanvas(Z.W*cols,Z.H),x=c.getContext('2d',{willReadFrequently:true}),K={c:c,x:x,n:0,zeit:[],vor:[],weg:[]},ax=links?Z.W-Z.AX:Z.AX;
 K.ax=ax;K.nimm=function(i,klinge){if(K.n>=cols&&i==null)throw Error('FS46: Streifen voll');i=i==null?K.n++:i;x.save();x.beginPath();x.rect(i*Z.W,0,Z.W,Z.H);x.clip();x.translate(i*Z.W+ax,Z.AY);S.male(x);if(API.pruef)API.pruef(S,i);if(klinge!=null)x.clearRect(links?-klinge-90:klinge,-100,90,90);x.restore();return i};return K}

// ══════ Attacken an der Puppe (UG3c) ══════ o: {e Auftrag, g, liste, anl, stand, nah, ziele (ZIEL), klinge, kann, waffe, Z Zelle, AUS (WUCHT_AUS), zuschnitt, halb}
var TEIL={slash:'chest',overhead:'head',thrust:'belly',spin:'chest',charge:'head',pierce:'belly',heartStab:'chest',lungStab:'chest',organStab:'belly',gutting:'belly',ribBreaker:'chest',pelvisBreaker:'belly',throatBlow:'neck',collarBreaker:'rs',neckBreaker:'neck'};
API.attacke=function(M,o){return API.mit(function(){var S=buehne(M,{g:o.g,links:o.links,stand:o.stand}),a=S.a,R=S.R,Zt=[],vor=[],folge=[],tr=[],wurf=-1,zug=-1,K=kamera(S,o.Z,64,o.links);
 function foto(schnitt){Zt.push(S.t);vor.push(Math.round(S.vor));folge.push(K.nimm(null,schnitt?o.stand-S.vor-schnitt:null));return folge.length-1}
 function um(L,t0,schnitt){L.forEach(function(d){bis(S,t0+d);foto(schnitt)})}
 function hieb(k,nr,letzt,wind){var te=k==='charge'?'overhead':M.SPECIAL_MOVES[k]||k,erst=!nr,T=M.meleeTiming(a.g,M.weapon(a),te),t0=S.t,z=S.schlage(a,te,wind||T.wind*o.AUS*(erst?1:.6),o.ziele[k]),st=te==='thrust'&&o.klinge?11:0,s0=a.schwung;a.attackVariant=te==='slash'?nr%3:0;
  a.schwung=function(){s0();a.pendingStrike.ef.partId=TEIL[k]||'chest'};um((erst?[.2,.4,.6,.78,.9]:[.3,.65,.9]).map(function(f){return f*z.hit}),t0);bis(S,t0+z.hit);tr.push({i:foto(st),art:k});
  if(letzt)um([.06,.15,.28,.46].map(function(d){return z.hit+d}),t0,st);else{um([z.hit+.08],t0,st);bis(S,t0+Math.max(z.ende+.05,z.hit+.14))}}
 S.los(function(){var k=o.liste[0],t0,T;a.state='guard';bis(S,S.t+.5);foto();bis(S,S.t+.1);
  if(o.liste.length>1)o.liste.forEach(function(k,i){hieb(k,i,i===o.liste.length-1)});
  else if(k==='kick'||k==='shieldBash'){var kt=k==='kick',mx=(kt?M.T.kickTime:M.T.sbTime)||(kt?.48:.44),wi=(kt?M.T.kickWind:M.T.sbWind)||mx/2;if(o.nah>2)geh(S,o.nah,85,false,foto);T=M.meleeTiming(a.g,M.weapon(a),k);t0=S.t;S.ziel=[kt?30:38,5];
   a.state='attack';a.technique=k;a.wind=a.windMax=T.wind*o.AUS;a.schwung=function(){a.schwung=null;a.state=kt?'kick':'shieldbash';a[kt?'kickTimer':'shieldBashTimer']=mx;a.pendingStrike={target:a.target,kind:k,left:wi,ef:{partId:kt?'belly':'chest',damage:8}}};var h=(a.wind+wi)/R,e=(mx-wi)/R;
   um([.3,.6,.8].map(function(f){return f*h}),t0);bis(S,t0+h);tr.push({i:foto(),art:k});um([.06,.13,.21,.33].map(function(d){return h+d}),t0);if(o.nah>2)geh(S,-o.nah,85,false,foto)}
  else if(k==='charge'){geh(S,-o.anl,75,false,foto);a.state='guard';bis(S,S.t+.16);foto();geh(S,o.anl+4,175,true,foto);hieb('charge',1,true,.12*R);geh(S,-4,60,false,foto)}
  else if(k==='sand'){t0=S.t;a.state='sandkick';a.sandKick=.62;um([.06,.13,.2],t0);bis(S,t0+.31/R);wurf=foto();um([.36,.45,.54].map(function(d){return d/R+.02}),t0);bis(S,t0+.66);tr.push({i:foto(),art:k})}
  else if(k==='pierce'){t0=S.t;T=M.meleeTiming(a.g,M.weapon(a),'thrust');var z=S.schlage(a,'thrust',T.wind*o.AUS,o.ziele.pierce),s1=a.schwung;a.schwung=function(){s1();a.pendingStrike.ef.partId='belly'};um([.2,.4,.6,.78,.9].map(function(f){return f*z.hit}),t0);bis(S,t0+z.hit);
   // Durchstich wie im Kampffenster: Die Waffe steckt, dann reißt er sie heraus
   a.swing=0;a.swingKind=null;a.state='piercing';S.steckt={target:'fs46-ziel',part:'belly',left:.6,len:.6};a.pierceContact=S.steckt;tr.push({i:foto(11),art:k});var t1=S.t;[.09,.22,.36,.45,.52].forEach(function(d){bis(S,t1+d,function(S,dt){S.steckt.left=Math.max(.01,S.steckt.left-dt*R)});var i=foto(11);if(d===.45)zug=i});a.pierceContact=null;a.state='guard';bis(S,S.t+.14);foto()}
  else hieb(k,0,true);
  a.state='guard';bis(S,S.t+.16);foto();
  // Verschnaufen: die Grundhaltung, in der er endet
  folge.ruhe=folge[folge.length-1]});
 var n=K.n,dauer=Zt.map(function(t,i){return Math.max(30,Math.round(((i+1<Zt.length?Zt[i+1]:t+.12)-t)*1000))}),z=o.zuschnitt(K.c,n,1,o.Z.W,o.Z.H,K.ax,o.Z.AY,o.halb);K.c.width=K.c.height=1;
 return Object.assign(z,{treffer:tr[0].i,treffern:tr,folge:Array.prototype.slice.call(folge),dauer:dauer,vor:vor,wurf:wurf,zug:zug,ruhe:folge.ruhe,stand:o.stand,fs46:1})})};

// ══════ Übungen mit fester Bildzahl ══════ o: {u, g, links, stand, Z, AUS, zuschnitt, halb}. Die Bilder 0 bis 11 behalten ihre Bedeutung aus kampfkern.js (Treffer in Bild treffer), dahinter kommen neue:
// mehr = {getroffen:[a, b], block:[a, b], duck:[a, b]} Nummern der Bilder für den, der einsteckt, blockt oder abtaucht
var FEST={hauen:{treffer:6,n:15},boxen:{treffer:7,n:18},bogen:{treffer:8,n:12},armbrust:{treffer:9,n:12},sparren:{treffer:5,n:12}};
API.FEST=FEST;
// Der Partner schlägt zu, a antwortet. was: getroffen, block, duck. Zwei Bilder: gleich nach dem Aufprall und kurz danach
function antwort(M,S,was,foto){var a=S.a,z=S.z,N=M.natur,C=M.combatResponses,fist=M.weapon(a).id==='fist',sch=!fist&&M.usableShield(a)&&!M.weapon(a).twoHand,R=S.R,t0=S.t,h=S.schlage(z,'slash'),s0=z.schwung,zw=was==='duck'?[.1,.17]:was==='block'?[.015,.1]:[.055,.15];
 S.ziel=null;z.schwung=function(){s0();if(was==='block'){if(fist)N.abwehr.plane(a,z,'head','slash',z.pendingStrike.left/R,'doppel');else if(sch)N.schild.beginn(a,z,'slash',z.pendingStrike.left/R,{});else N.parade.beginn(a,z,'slash','chest',z.pendingStrike.left/R,null)}};
 z.traf=function(){z.traf=null;try{if(was==='getroffen')C.impact(z,a,7,false,M.weapon(z),fist?'head':'chest');else if(was==='duck'){if(fist)N.abwehr.vorbei(a,z,'head','slash','ducken');else N.parade.vorbei(a,z,'head','slash','tauchen')}else C.block(z,a,false,M.weapon(z))}catch(e){API.fehler=e}};
 bis(S,t0+h.hit);zw.forEach(function(d,i){bis(S,t0+h.hit+d);foto(i)});z.wind=z.swing=0;z.swingKind=null;z.pendingStrike=null;bis(S,S.t+.8)}
API.uebung=function(M,o){return API.mit(function(){var F=FEST[o.u],D=o.links?1:0,Zn=o.u==='sparren'?2:1,K=null,dauer=null,mehr=null,teile=[];
 for(var zeile=0;zeile<Zn;zeile++){var li=Zn===2?zeile===1:D===1,S=buehne(M,{g:o.g,links:li,stand:o.stand,fern:/bogen|armbrust/.test(o.u)}),a=S.a;K=kamera(S,o.Z,F.n,li);teile.push(K);
  S.los(function(){spiele[o.u](M,S,K,o,function(L){dauer=L},function(m){mehr=m})})}
 var c=K.c;if(Zn===2){c=new G.OffscreenCanvas(o.Z.W*F.n,o.Z.H*2);var x=c.getContext('2d',{willReadFrequently:true});/* Zeile 1 schaut nach links; beide Zeilen haben den Fußpunkt an derselben Stelle der Zelle */
  teile.forEach(function(k,j){for(var i=0;i<F.n;i++)x.drawImage(k.c,i*o.Z.W,0,o.Z.W,o.Z.H,i*o.Z.W,j*o.Z.H,o.Z.W,o.Z.H);k.c.width=1})}
 var z=o.zuschnitt(c,F.n,Zn,o.Z.W,o.Z.H,Zn===2?o.Z.AX:K.ax,o.Z.AY,o.halb);c.width=c.height=1;z.n=Math.min(12,F.n);if(o.u==='sparren')z.n=4;
 z.treffer=F.treffer;z.dauer=dauer;z.mehr=mehr;z.fs46=1;return z})};
function ms(T,letzt){return T.map(function(t,i){return Math.round(((i+1<T.length?T[i+1]:t+letzt)-t)*1000)})}
var spiele={
 hauen:function(M,S,K,o,zeit,mehr){var a=S.a,T=[],f=function(i){T.push(S.t);K.nimm(i)};a.state='guard';bis(S,S.t+.6);f(0);bis(S,S.t+.1);
  var t0=S.t,z=S.schlage(a,o.art,M.meleeTiming(a.g,M.weapon(a),o.art).wind*o.AUS,o.ziel);[.22,.44,.64,.8,.92].forEach(function(q,i){bis(S,t0+q*z.hit);f(1+i)});[0,.06,.14,.25,.4].forEach(function(d,i){bis(S,t0+z.hit+d);f(6+i)});bis(S,t0+z.hit+.75);f(11);zeit(ms(T.concat(),.14));
  S.t+=0;bis(S,S.t+.6);var m={getroffen:[12,12],block:[13,13],duck:[14,14]};['getroffen','block','duck'].forEach(function(w){antwort(M,S,w,function(i){if(i)K.nimm(m[w][i])})});mehr(m)},
 sparren:function(M,S,K,o,zeit,mehr){var a=S.a,T=[],f=function(i){T.push(S.t);K.nimm(i)};a.state='guard';bis(S,S.t+.6);f(0);bis(S,S.t+.1);
  var t0=S.t,z=S.schlage(a,o.art,M.meleeTiming(a.g,M.weapon(a),o.art).wind*o.AUS,null);[.25,.5,.72,.9].forEach(function(q,i){bis(S,t0+q*z.hit);f(1+i)});[0,.07,.17,.32].forEach(function(d,i){bis(S,t0+z.hit+d);f(5+i)});zeit(ms(T,.16));bis(S,S.t+.7);
  var m={getroffen:[9,9],block:[10,10],duck:[11,11]};['getroffen','block','duck'].forEach(function(w){antwort(M,S,w,function(i){if(i)K.nimm(m[w][i])})});mehr(m)},
 // 0, 11 Deckung · 1 bis 3 Gerade (Treffer 2) · 4 bis 9 Haken (Treffer 7) · 10 Doppeldeckung
 boxen:function(M,S,K,o,zeit,mehr){var a=S.a,N=M.natur,t0,z;a.riemen=1;N.box={riemen:G.AT3BOXKAMPF.riemen};a.state='guard';S.z.x+=0;bis(S,S.t+.6);K.nimm(0);bis(S,S.t+.2);K.nimm(11);bis(S,S.t+.2);
  t0=S.t;z=S.schlage(a,'thrust',null,null);[[.7,1]].forEach(function(q){bis(S,t0+q[0]*z.hit);K.nimm(q[1])});bis(S,t0+z.hit);K.nimm(2);bis(S,t0+z.hit+.1);K.nimm(3);bis(S,S.t+.9);
  t0=S.t;z=S.schlage(a,'slash',null,null);[[.25,4],[.55,5],[.82,6]].forEach(function(q){bis(S,t0+q[0]*z.hit);K.nimm(q[1])});bis(S,t0+z.hit);K.nimm(7);[[.08,8],[.2,9]].forEach(function(q){bis(S,t0+z.hit+q[0]);K.nimm(q[1])});bis(S,S.t+.9);
  var m={getroffen:[12,13],block:[14,15],duck:[16,17]};['getroffen','block','duck'].forEach(function(w){antwort(M,S,w,function(i){K.nimm(m[w][i]);if(w==='block'&&!i)K.nimm(10)})});zeit([120,90,120,80,70,110,170,130,90,90,130,110]);mehr(m)},
 // Erst ein ungesehener Schuss, damit er den nächsten Pfeil wirklich aus dem Köcher holt
 bogen:function(M,S,K,o,zeit){var a=S.a,T=[],R=S.R,W=.55,schuss=function(){a.state='attack';a.technique='shoot';a.wind=a.windMax=W;a.schwung=function(){a.schwung=null;a.swingKind='shoot';a.swing=a.swingMax=.3;a.cool=1.5}},f=function(i){T.push(S.t);K.nimm(i)},L=S.z.x;
  S.z.x=S.a.x+S.r*320;a.cool=1.4;bis(S,S.t+.2);schuss();bis(S,S.t+(W+.3)/R+.02);var t0=S.t,wart=a.cool/R;[.08,.3,.5,.72].forEach(function(q,i){bis(S,t0+q*wart);f(i)});bis(S,t0+wart+.05);t0=S.t;schuss();var h=W/R;[.12,.4,.7,.97].forEach(function(q,i){bis(S,t0+q*h);f(4+i)});
  bis(S,t0+h+.012);f(8);bis(S,t0+h+.1);f(9);bis(S,t0+h+.24);f(10);bis(S,t0+h+.42);f(11);var D=ms(T,.19);/* zielt länger als im Kampf */D[7]+=200;zeit(D);S.z.x=L},
 armbrust:function(M,S,K,o,zeit){var a=S.a,T=[],R=S.R,f=function(i){T.push(S.t);K.nimm(i)};S.z.x=S.a.x+S.r*320;bis(S,S.t+.2);a.state='reload';a.reloadDuration=2.2;a.reloadTimer=2.2;var t0=S.t,L=2.2/R;[.06,.24,.4,.62,.78,.93].forEach(function(q,i){bis(S,t0+q*L);f(i)});bis(S,t0+L+.05);
  t0=S.t;var W=.55;a.state='attack';a.technique='shoot';a.wind=a.windMax=W;a.schwung=function(){a.schwung=null;a.swingKind='shoot';a.swing=a.swingMax=.3;a.reloadTimer=0};var h=W/R;[.15,.5,.95].forEach(function(q,i){bis(S,t0+q*h);f(6+i)});bis(S,t0+h+.02);a.ammo=5;f(9);bis(S,t0+h+.1);f(10);bis(S,t0+h+.26);f(11);var D=ms(T,.2);D[8]+=180;zeit(D)}};
API.buehne=buehne;API.bis=bis;API.MASS=MASS;API.SCHRITT=SCHRITT;
})(typeof self!=='undefined'?self:globalThis);
