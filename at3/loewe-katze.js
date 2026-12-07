// WAS DIE DATEI TUT: Löwe als neue Katze in Arena Theory 3.0 (LOEWE_FAHRPLAN.md L3b1). Jeder Löwe, der in AT3 kämpft, ist der Berberlöwe aus dist/katze.js und
// dist/katze-kampf.js (beide unverändert) statt des Löwen aus arena-beasts.js. Läuft im Kampffenster (sichtbar) und im Kampfkern („nur Ergebnis“).
// Anschluss: arena-core.js ruft für Löwen Beasts.makeLion/step/health/writeBack. Diese vier werden hier umhüllt und liefern die Katze; Aufstellung, zweite Reihe,
// Urteil der Menge, Ergebnis bleiben der Kampf aus 1.0. Was der eigene Katzenschritt (katze-kampf.js fixed) sonst selbst macht (Liegender unter der Katze,
// Abstand, Abwehr am Boden, Hundebisse), hängt hier an denselben Bausteinen von 1.0, nur in Kämpfen mit Löwe (b.lk).
// Geladen erst, wenn ein Löwe kämpft. Notausschalter ?l3b=0 (Löwe wie in L3a). Hauptspiel 1.0 lädt diese Datei nie.
'use strict';
(function(G){
var LK=G.AT3LK={an:false,
 KERN:['katze','katze-koepfe','katze-kampf','katze-beinzug'],                                   // Regeln: Kampfkern und Kampffenster
 BILD:['gladiator-boden','katze-sound','katze-boden','tier-shots','tier-kino','katze-nahkopf','katze-shots','katze-vorstellung','katze-tod','loewe-shots'], // Bild und Ton: nur Kampffenster
 // Eingemessen gegen den 1.0-Löwen, wie ihn AT3 bisher hatte (tests/loewe-l3b.cjs ausgleich). Vorschläge (Regel 11).
 MASS:{schaden:.64,haerte:.48,wuerge:.35,rudel:1.25,abriss:1.6,wehr:1,wehrTakt:.8,tod:.8}};
var cl=function(v,a,b){return v<a?a:v>b?b:v;};
LK.hatLoewe=function(){return [].concat.apply([],arguments).some(function(u){return u&&u.kind==='lion';});};   // Listen von Einheiten

// ---------- Löwe aus den Spieldaten (L) → Katze (D) ----------
function saat(s){var h=2166136261,i;s=String(s);for(i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0;}
LK.katze=function(L){var C=G.KATZE,D=C.create('barbary',saat(L.id||L.name)),s=L.stats;   // gleicher Löwe = gleiches Fell, gleiche Mähne
 D.id=L.id;D.name=L.name;
 D.stats=Object.assign({},D.stats,{biss:s.kraft,pranke:s.kraft,kraft:s.kraft,tempo:s.tempo,zaeh:s.zaeh,ausdauer:s.zaeh,wild:s.wild,mut:s.wild});
 return D;};
var ALT={head:'kopf',chest:'brust',belly:'bauch',front:'vl',rear:'hl'};

// ---------- Einschalten: einmal, nachdem die Katzendateien geladen sind ----------
LK.start=function(){
 if(LK.an)return true;var M=G.MG,C=G.KATZE,K=C&&C.K,BZ=G.Beasts,S=M&&M.s;if(!K||!K.I||!BZ||!G.AN)return false;LK.an=true;
 var alt={make:BZ.makeLion,step:BZ.step,health:BZ.health,back:BZ.writeBack},BX0=K.I.BX.slice(),BY0=K.I.BY.slice();
 var wir=function(){var b=S.battle;return b&&b.lk?b:null;};
 // Laufbereich der Katze auf das Feld dieses Kampfs (große Arena von 1.0: doppelt so groß)
 function feld(b){var X=K.I.BX,Y=K.I.BY;if(!b){X[0]=BX0[0];X[1]=BX0[1];Y[0]=BY0[0];Y[1]=BY0[1];return;}
  var F=M.fieldGeom(b);X[0]=F.cx-F.rx+42;X[1]=F.cx+F.rx-42;Y[0]=F.cy-F.ry+40;Y[1]=F.cy+F.ry-40;}
 BZ.makeLion=function(L,team,x,y){
  var D=LK.katze(L),a=K.makeFighter(D,team,x,y),c=L.condition||{health:100,blood:100,rear:100,hunger:0},tf=cl(c.health/100,.05,1),P=a.P,m=LK.MASS;
  a.lion=L;a.released=true;      // die Katze lauert selbst; das Warten der zweiten Reihe (arena-core.js idle) kennt nur die Haltungen des 1.0-Löwen
  P.swipe*=m.schaden;P.bite*=m.schaden;P.choke*=m.schaden*m.wuerge;P.ram*=m.schaden;P.res*=m.haerte;P.size=P.sz;
  for(var p in a.tissue)a.tissue[p]=a.max[p]*(p==='hl'?cl(c.rear/100,.05,1):tf);
  a.blood=c.blood;a.energy=100*(1-(c.hunger||0)/250);
  (L.wounds||[]).slice(-14).forEach(function(w,i){a.wounds.push(w.u!=null?Object.assign({},w):{part:ALT[w.part]||'bauch',u:(i*5%7)-3,v:(i*3%5)-2,size:cl(w.size/2,1,4),kind:w.cut?'cut':'blunt',seed:i*97});});
  return a;};
 BZ.health=function(a){return a&&a.katze?K.health(a):alt.health.apply(this,arguments);};
 BZ.writeBack=function(a){if(!a||!a.katze)return alt.back.apply(this,arguments);
  var L=a.lion,tf=Math.min.apply(null,['kopf','hals','brust','bauch','vl'].map(function(p){return a.tissue[p]/a.max[p];}));
  L.condition.health=Math.round(cl(tf*100,0,100));L.condition.rear=Math.round(cl(a.tissue.hl/a.max.hl*100,0,100));L.condition.blood=Math.round(cl(a.blood,0,100));
  L.wounds=a.wounds.slice(-14).map(function(w){return Object.assign({},w);});
  if(a.g.dead){L.dead=true;L.cause=a.g.cause||'Fell in the arena';L.killer=a.g.killer||'';}
  L.kills=(L.kills||0)+(a.kills||0);};
 BZ.step=function(a,dt){if(!a.katze)return alt.step.apply(this,arguments);
  K.stepCat(a,dt);if(!a.fig.jump)M.fieldPt(a,34);};       // rundes Feld: nicht in die Ecken

 // ---------- Kampf mit Löwe merken (arena-core.js baut ihn), Gesicht nicht in den Spielstand ----------
 var bau=G.AN.build;G.AN.build=function(){var b=bau.apply(this,arguments);b.lk=b.actors.some(function(a){return a.katze&&a.lion;});feld(b.lk?b:null);
  // Rudel: zwei Löwen der Katze teilen sich die Beute und stehen sich im Weg; ohne Zuschlag wären sie deutlich schwächer als zwei 1.0-Löwen (gemessen)
  if(b.lk)[0,1].forEach(function(t){var R=b.actors.filter(function(a){return a.katze&&a.lion&&a.team===t;});if(R.length>1)R.forEach(function(a){var P=a.P,f=LK.MASS.rudel;P.swipe*=f;P.bite*=f;P.choke*=f;P.ram*=f;P.res*=f;});});
  return b;};
 var aus=G.AN.outcome;G.AN.outcome=function(b){var r=aus.apply(this,arguments);if(b&&b.lk){b.actors.forEach(function(a){if(a.g&&a.g.flayed&&!a.katze){a.flayedEnde=a.g.flayed;delete a.g.flayed;}});feld(null);}return r;};  // bleibendes Narbengesicht: L4b/SK3

 // ---------- Der Liegende unter der Katze (wie katze-kampf.js fixed) ----------
 var halter=function(b,a){if(!a.pinnedBy)return null;var l=b.actors.find(function(x){return x.id===a.pinnedBy;});
  if(l&&!l.g.dead&&l.victim===a.id)return l;delete a.pinnedBy;return null;};
 var mensch=function(a){return !a.katze&&!a.dog&&!a.hahn;};
 var rs=M.resolveStrike;M.resolveStrike=function(a){var b=wir();if(b&&mensch(a)&&!a.g.dead&&halter(b,a)){a.wind=0;a.pendingStrike=null;return;}return rs.apply(this,arguments);};
 // Unter dem Löwen: Wer noch bei Sinnen ist, sticht alle wehrTakt s mit Chance wehr nach ihm (gewöhnlicher Treffer am Löwen; genug Schaden zwingt ihn loszulassen, Regel aus
 // katze-kampf.js). Wer im Griff das Bewusstsein verliert, dessen Kehle lässt er nicht mehr los: nach tod s ist er tot (wie beim 1.0-Löwen, „Hilfe kommt zu spät“).
 function imGriff(b,a,l,dt){var m=LK.MASS;
  if(a.down){a.lkTod=(a.lkTod||0)+dt;if(a.lkTod>=m.tod){l.kills=(l.kills||0)+1;M.death(a,l.mode==='nape'?'Neck broken by the lion':'Throat crushed by the lion',l);b.log.unshift({time:Math.floor(b.time),text:l.g.name+' does not let go of '+a.g.name+'. Help arrives in time for the funeral.'});}return;}
  a.lkTod=0;a.lkWehr=(a.lkWehr||0)+dt;if(a.lkWehr<m.wehrTakt||l.mode==='legdrag')return;a.lkWehr=0;
  if(Math.random()<m.wehr*cl(.5+(a.g.stats.will||50)/100,.5,1.5)*cl((a.energy||0)/40,.3,1)){var t0=l.taken;M.rexReceive(a,l,false);
   if(l.taken>t0)b.log.unshift({time:Math.floor(b.time),text:a.g.name+' strikes '+l.g.name+' from below. It has never been that close to a customer.'});}}
 // Losgelassen (Stich von unten oder Helfer): wie beim 1.0-Löwen weicht er zurück und der Befreite kommt wieder auf die Beine, wenn er noch kann (Schwellen aus arena-beasts.js release)
 var rr=M.rexReceive;M.rexReceive=function(a,l){var b=wir(),v=b&&l&&l.katze&&l.victim&&!l.g.dead?b.actors.find(function(x){return x.id===l.victim;}):null,r=rr.apply(this,arguments);
  if(!v||l.g.dead||l.victim||v.katze||v.g.dead||!a||!a.g)return r;
  l.rgTo=K.I.wegZiel(l,a,260);l.rgAt=b.time;l.rgFoe=a.id;l.regroups=(l.regroups||0)+1;K.I.state(l,'regroup',3);b.lkFrei=(b.lkFrei||0)+1;
  var g=v.g,kann=mensch(v)&&M.health(g)>37&&g.body.head.hp>12&&g.body.neck.hp>9&&g.body.chest.hp>10&&g.blood>=28;
  if(kann){v.down=false;v.fallDuration=v.fallTimer=2.3;v.riseDuration=1.35;v.riseAttempted=false;v.riseHoldChecked=false;v.riseHold=0;v.state='fallen';}else v.fallTimer=Math.max(v.fallTimer||0,1.2);
  return r;};
 var ua=M.updateActor;M.updateActor=function(a,dt){var b=wir(),l;if(!b||!mensch(a)||a.g.dead||!(l=halter(b,a)))return ua.apply(this,arguments);
  var r=ua.apply(this,arguments);if(!a.g.dead)imGriff(b,a,l,dt/1.12);if(!a.pinnedBy)return r;if(!a.g.dead&&!a.down)a.fallTimer=Math.max(a.fallTimer||0,(a.riseDuration||1)+.45);a.wind=0;a.pendingStrike=null;if(a.state==='rising')a.state='fallen';return r;};
 var ul=M.updateLocomotion;M.updateLocomotion=function(a,x,y,p,dt){var r=ul.apply(this,arguments),b=wir();if(b&&mensch(a)&&K.bodenStep)K.bodenStep(a,dt/1.12);return r;};
 // Abstand: Menschen stehen nicht im Löwen, Löwen nicht ineinander
 var HALT=['downed','wrestle','cpin','join','pin','nape','rake','drag','tear','scalp','legdrag'];
 var frei=function(c){return !c.g.dead&&!c.fig.jump&&HALT.indexOf(c.mode)<0;};
 var cp=M.collisionPairs;M.collisionPairs=function(o){var b=wir();if(!b)return cp.apply(this,arguments);
  var r=cp.call(this,Object.assign({},o,{actors:o.actors.filter(function(a){return !a.katze;})})),K1=b.actors.filter(function(a){return a.katze;}),i,j;
  K1.forEach(function(c){if(c.g.dead||c.fig.jump)return;b.actors.forEach(function(a){if(a.katze||a.dog||a.g.dead||a.pinnedBy||a.fallTimer>0)return;
   var dx=a.x-c.x,dy=a.y-c.y,d=Math.hypot(dx,dy*1.6)||1,min=(c.r+(a.r||14))*.8;if(d<min){a.x+=dx/d*(min-d)*.5;a.y+=dy/d*(min-d)*.3;}});});
  for(i=0;i<K1.length;i++)for(j=i+1;j<K1.length;j++){var c=K1[i],e=K1[j];if(!frei(c)||!frei(e))continue;var dx=e.x-c.x,dy=e.y-c.y,d=Math.hypot(dx,dy*1.6)||1,min=(c.r+e.r)*.75;
   if(d<min){var k=(min-d)/d,wc=e.P.mass/(c.P.mass+e.P.mass);c.x-=dx*k*wc*.5;c.y-=dy*k*wc*.3;e.x+=dx*k*(1-wc)*.5;e.y+=dy*k*(1-wc)*.3;}}
  return r;};
 // Hund gegen Löwe (nur Kampf-Labor): welcher Hund gerade rechnet (Bissstelle am Lauf der Katze)
 var D=G.DOG;if(D)['step','holdOn'].forEach(function(n){var o=D[n];if(typeof o==='function')D[n]=function(d){if(!wir())return o.apply(this,arguments);K.asking=d;try{return o.apply(this,arguments);}finally{K.asking=null;}};});
 K.OPT.tear=LK.MASS.abriss;
 if(typeof document!=='undefined')bild(M,S,C,K,wir);
 return true;};

// ---------- Nur Kampffenster: abgezogene Gesichter, Kopfbild in der Kampftafel, Nahaufnahmen ----------
function bild(M,S,C,K,wir){
 // katze-kampf.js zeichnet Gesichter und Hautlappen nur in Kämpfen mit b.katze; für die Dauer des Zeichnens gilt das auch hier
 ['battleOverlay','battleUnderlay'].forEach(function(n){var o=M[n];M[n]=function(ctx,b){if(!b||!b.lk||b.katze)return o.apply(this,arguments);b.katze=true;try{return o.apply(this,arguments);}finally{b.katze=false;}};});
 // Kampftafel (battle-hud.js): zeichnet den Löwen mit mode 'threaten' bei 0,0 auf 80 × 100; hier das Kopfbild der Katze
 var dr=M.drawRex;M.drawRex=function(ctx,a){if(!a||!a.katze||a.x!==0||a.y!==0||a.mode!=='threaten')return dr.apply(this,arguments);
  var f=C.actor(a.katze,'stand'),R,sz=a.P.sz,k=89/(50*sz);R=C.rig(f,0);C.draw(ctx,f,-9-R.hcx*sz*k,-27-R.hcy*sz*k,k,1,{time:0,noShadow:true});};   // Leinwand steht auf 46,74 und 0,9-fach
 var T=G.TIER_SHOTS,L=G.LOEWE_SHOTS;if(!T||!T.cat||!L)return;
 // Nahaufnahmen KA5/KA6 wie im Katzen-Kampf-Editor (gleiche Schwellen): schwere Treffer, je Art und Stelle einmal, dazwischen mindestens LK.PAUSE s Kampfzeit;
 // tödliche, Abriss, Gesicht, Nackenbiss und Tod immer. Angezeigt über loewe-shots.js (Kinobild, Kampfzeit steht).
 // Die gleichzeitig laufenden Nahaufnahmen (Drag, Am Boden) bleiben aus: das Kinobild hält den Kampf an.
 var MIN={claw:35,bite:25,pin:20,legclaw:30,combo:30,rake:20,grip:15,napehold:15,choke:15},FANG={hang:1.3,clinch:1.6,rake:1.6},IMMER={tear:1,flay:1,nape:1,catDeath:1};LK.PAUSE=4;
 var kampf=null,da={},zuletzt=-99;
 K.shot=function(kind,b,V,limb,o){o=o||{};var bt=wir();if(!bt||!b||!b.katze||!L.ready()||kind==='catDrag'||kind==='catBoden')return false;
  var m=M.injuryShots&&M.injuryShots.mode?M.injuryShots.mode():'all',eigen=b.team===0||V&&V.team===0;if(m==='off'||m!=='all'&&!eigen||bt.benchmark||M.benchmarkActive)return false;
  if(kampf!==bt.id){kampf=bt.id;da={};zuletzt=-99;}
  var immer=o.kill||IMMER[kind],eigenArt=kind==='catHurt'||kind==='catFang'||kind==='catDeath',
   zone=eigenArt?(o.cls||o.how||'')+limb:T.CAT_OWN&&T.CAT_OWN.indexOf(kind)>=0?(kind==='legclaw'?limb:''):kind==='claw'?T.zoneOf(limb,o.back):kind==='bite'||kind==='pin'?T.biteZone(limb):limb,
   key=b.id+'|'+(V?V.id:'')+'|'+kind+(o.drag?'drag':'')+'|'+zone,min=kind==='catHurt'?2.2:kind==='catFang'?FANG[o.how]||0:o.drag?0:MIN[kind]||20;
  if(!immer&&(T.active||bt.time-zuletzt<LK.PAUSE||(o.dmg||0)<min||da[key]))return false;
  if(!eigenArt&&(!V||!V.g||V.katze||V.dog||V.hahn))return false;
  var e=kind==='catHurt'?T.play(Object.assign({kind:kind,victim:b,attacker:V,part:limb},o)):kind==='catFang'?T.play(Object.assign({kind:kind,victim:b,attacker:V,part:limb},o)):
   kind==='catDeath'?T.play({kind:kind,cat:b,attacker:V,who:o.who,cause:o.cause}):T.play(Object.assign({kind:kind,limb:kind==='flay'?'bite':limb,victim:V,beast:T.cat(b),toss:false},o));
  // Band und Zeilen wie loewe-shots.js (passen samt „tap to skip“ ins Bild, erst „in the jaws“, ab dem Abriss „torn off“); eigene Katzenbilder haben ihren eigenen Zeichner
  if(!eigenArt&&!e.own&&!(T.CAT_OWN&&T.CAT_OWN.indexOf(kind)>=0)&&e.title){e.titleCut=e.title;e.titleHold=kind==='tear'||kind==='flay'?e.title.replace(/ torn off$/,' in the jaws'):e.title;if(kind==='flay')e.cutKey='off';}
  da[key]=1;zuletzt=bt.time;e.lion=true;e.battle=bt.id;LK.letzte=e;LK.bilder=(LK.bilder||0)+1;return true;};
 vorstellung(M,S,T,L,wir);
}

// ---------- L3b1b Vorstellung (KA6c, dist/katze-vorstellung.js unverändert): einmal zu Kampfbeginn, nur der erste Löwe ----------
// Beginnt im ersten Bild des Kampfs, bevor der erste Kampfschritt läuft (M.presentationStep kommt in arena.js vor M.fixedStep); solange sie läuft, hält loewe-shots.js
// die Kampfzeit an (e.lion). Stellt der Moderator noch vor, wartet sie (dann steht der Kampf ebenfalls). Eigene Fläche genau über dem Feld (L.host) statt Kinobild:
// das geteilte Bild meldet 1.0 einen Treffer, der Moderator würde dem Löwen eine Verletzung andichten. Nur Bild und Ton, kein Kampfwert.
function vorstellung(M,S,T,L,wir){var war=null,V=LK.vor={el:null,e:null,n:0};if(!T.CAT_INTRO_LEN)return;
 var aus=function(){return !!(M.injuryShots&&M.injuryShots.mode)&&M.injuryShots.mode()==='off';};
 function lage(){var f=document.getElementById('arenaCanvas'),r=f&&f.getBoundingClientRect(),c=V.el.firstChild,s=V.el.style;if(!r||r.width<80||r.height<60)return false;
  var q=cl(r.width/r.height,.8,1.9),w=Math.min(r.width,r.height*q),h=w/q,H=Math.round(660/q);   // sehr hohe oder breite Felder: Rand bleibt schwarz, Kopf und Schrift bleiben im Bild
  s.left=r.left+'px';s.top=r.top+'px';s.width=r.width+'px';s.height=r.height+'px';c.style.width=w+'px';c.style.height=h+'px';if(c.height!==H)c.height=H;return true;}
 function weg(){var el=V.el;V.el=V.e=null;L.host=null;if(!el)return;el.style.pointerEvents='none';el.style.opacity='0';setTimeout(function(){el.remove();},260);}   // Überblenden in den Kampf
 function los(b){var a=b.actors.find(function(x){return x.katze&&x.lion&&!x.g.dead;});if(!a)return;
  var el=V.el=document.createElement('div');el.id='lkVorstellung';el.style.cssText='position:fixed;z-index:30;background:#000;display:flex;align-items:center;justify-content:center;overflow:hidden;cursor:pointer;transition:opacity .24s';
  el.innerHTML='<canvas width="660" height="420" style="display:block"></canvas>';document.body.appendChild(el);if(!lage()){weg();return;}
  el.addEventListener('click',function(ev){ev.stopPropagation();T.skip();weg();});
  var e=V.e=T.play({kind:'catIntro',cat:a,onEnd:weg});e.lion=true;e.battle=b.id;L.host=el.firstChild;V.n++;requestAnimationFrame(wache);}
 // je Bild: Fläche bleibt auf dem Feld; Ende, sobald der Kampf weg ist oder die Nahaufnahmen auf „Off“ gestellt werden
 function wache(){if(!V.el)return;var b=S.battle,v=document.getElementById('battleView');if(!b||b.id!==V.e.battle||b.result||v&&v.hidden||aus()||!lage()){T.skip();weg();return;}requestAnimationFrame(wache);}
 var ps=M.presentationStep;M.presentationStep=function(){var b=wir();
  if(b&&war!==b.id&&!b.paused&&!(M.modIntro&&M.modIntro())){war=b.id;
   if(b.time<=b.startTime&&!b.result&&!b.finale&&!b.benchmark&&!M.benchmarkActive&&!T.catIntroOff&&L.ready()&&!aus())
    try{los(b);}catch(err){console.warn('L3b1b',err);T.skip();weg();}}
  return ps.apply(this,arguments);};
}
})(typeof globalThis!=='undefined'?globalThis:self);
