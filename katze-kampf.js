'use strict';
// WAS DIE DATEI TUT: ARENA THEORY · KATZEN-KAMPF (KA3a; eigenständige Testversion; wird nur vom Katzen-Kampf-Editor dist/katze-kampf.html geladen)
// =====================================================================================================
// · Katze als Kämpfer nach dem Muster von Bär (dist/baer-kampf.js) und Hund: Menschen treffen die Katze über M.rexReceive, die Katze trifft
//   Menschen über M.hit; gezeichnet über M.drawRex mit KATZE.draw (Skelett aus dist/katze.js). Ausgangspunkt der Angriffe ist der Löwe aus 1.0
//   (Pranke, Sprung, Biss, Niederhalten; Regel 11 im Katzenfahrplan).
// · Gewebe je Körperstelle (kopf, hals, brust, bauch, vl, hl), Blut, Wunden an der getroffenen Stelle, Mut, Flucht. Die Mähne schützt den Hals.
// · Angriffe in KA3a (Texte Englisch): Drohen, Ansprung (ducken, Hinterteil wackelt, Sprung auf den Gegner, reißt ihn um), Prankenhieb,
//   Prankenfolge links und rechts, Biss, Niederhalten mit Würgebiss in die Kehle, Flucht.
// · KA3b: Anschleichen und Umkreisen (lauert geduckt, solange der Gegner hinsieht, springt von hinten an), Scheinangriff, aufgerichtet boxen,
//   Festkrallen und Heranziehen, Nackenbiss, Aufschlitzen mit den Hinterläufen, Wegzerren von den Helfern (rückwärts, wie Rex Vetus und Bär B3c3),
//   Ausweichen (Sprung zurück), sichtbares Zucken an der getroffenen Stelle, Zurückgeworfen, Gegenangriff, sichtbares Lahmen, Tod auf der Seite.
//   Schalter K.OPT.reakt (Adresse ?katzeReakt=0).
// · KA3c: Gliedmaße abreißen (12) am gehaltenen Liegenden, Startwerte des Löwen aus LOEWE_FAHRPLAN.md nach Klasse gestaffelt, über M.sever;
//   Gesicht abziehen (14, Regeln im Abschnitt „Skalpieren“ in BAER_FAHRPLAN.md) nach einem Biss ins Gesicht, Hautlappen im Maul und im Sand.
//   Eigener Zufall je Katze (b.kr), damit ein Kampf mit und ohne bis zum ersten Abriss oder Skalp gleich läuft. Schalter K.OPT.tear, K.OPT.skalp
//   (Vielfache, 0 = aus; Adresse ?katzeAbriss=0, ?katzeSkalp=0).
// · Zielen von Anfang an (Lehre aus Bär B3c1): Die Trefferstelle steht vor dem Ausholen fest; Rumpf, Pranke und Maul greifen genau dorthin
//   (Abschnitt „Zielen“), am Liegenden liegt eine Pranke auf der Brust und das Maul an der Kehle. Prüfwert: K.contacts.
// · Eigener Simulationsschritt für Kämpfe mit Katzen (K.build, M.fixedStep nur für battle.katze), aus denselben Bausteinen wie arena-core.js.
// · KA4a: Katze gegen Katze und Löwen zu mehreren. Gegen Katzen: aufgerichtet ringen (beide stehen auf den Hinterbeinen und schlagen sich mit beiden
//   Pranken um Kopf und Hals), der Ansprung wirft die andere Katze auf die Seite, Niederhalten mit Kehl- oder Nackenbiss an der liegenden Katze,
//   die liegende tritt mit den Hinterläufen nach oben und kann sich losreißen; Rivalen kämpfen selten bis zum Tod, der Verlierer flieht,
//   sobald seine Gesundheit unter eine Schwelle aus dem Mut fällt (b.giveUp, Vielfaches K.OPT.rival). Rudel (Löwen, ab zwei auf einer Seite): alle gehen auf dieselbe Beute, die anderen schleichen außen herum nach hinten,
//   hält einer die Beute, wehren die anderen die Helfer ab oder packen die Beute an den Beinen. Schalter K.OPT.ringen, K.OPT.rudel
//   (Adresse ?katzeRingen=0, ?katzeRudel=0).
// · KA4b: Katze gegen Hund. Hunde (dist/hund.js, unverändert) laufen im Katzenkampf über DOG.step; der Hund hängt mit dem Maul am Punkt des
//   Katzenskeletts, den er beißt (M.contactAnchor für Katzen; Arm- und Beinbisse gehen in den Lauf auf seiner Seite: von vorn Vorderpranke, von hinten
//   Hinterlauf, wie Bär B4a). Hängt ein Hund vorn, schlägt oder beißt die Katze sofort nach ihm (er lässt meist los und fliegt zurück); hängt er hinten,
//   wirbelt sie herum und schleudert ihn ab. Meute: mehrere hängende Hunde kosten Mut und können eine leichte Katze auf die Seite reißen (sie tritt
//   von unten nach den Hunden); eine Großkatze reißen sie kaum um. Ansprung auf einen Hund drückt ihn zu Boden. Hundezeilen im Bericht englisch.
//   Schalter K.OPT.hunde, Adresse ?katzeHunde=0.
// · KA4c: Katze gegen Bär. Bär (dist/baer-kampf.js, unverändert) und Katze in einer Arena: der Katzenschritt rechnet beide (BAER.K.stepBear); für den
//   Bärenschritt gilt die Katze als Löwe (der Bär trifft sie über ihren eigenen Empfang, ihr Ansprung wirft leichte Bären über seinen Umwurf).
//   Der Bär packt die Katze aufgerichtet ('kring', Ringen geführt von hier): beide auf den Hinterbeinen, er beißt in Hals und Kopf und drückt sie mit den
//   Pranken, sie schlägt mit beiden Pranken nach seinem Kopf; der Stärkere wirft den anderen. Die Katze springt an (leichter Bär geht um, sonst Prankenhieb
//   im Sprung und gleich wieder zurück) und weicht seinen Schlägen aus. Schalter K.OPT.baer, Adresse ?katzeBaer=0.
// · KA5a: Nahaufnahmen „Katze verletzt Mensch“ (dist/katze-shots.js, dist/katze-nahkopf.js an TIER_SHOTS): der Kern ruft K.shot(art,katze,opfer,stelle,…)
//   im Bild des Treffers (shotFor in hurtHuman), des Abrisses (vor M.sever) und des Bisses ins Gesicht; während einer Nahaufnahme steht die Kampfzeit.
//   K.shot setzt nur der Katzen-Kampf-Editor. Schalter K.OPT.nah, Adresse ?katzeNah=0.
// Keine Spieldatei wird geändert; die Werte sind vorläufig (Einmessen in KA25). Schalter: K.OPT, Adresse ?katzeSprung=0, ?katzeMaehne=0.
// =====================================================================================================
(()=>{
const M=window.MG,C=window.KATZE,AN=window.AN;if(!M||!C||!AN)return;
const S=M.s,H=window.HahnArena,DG=()=>window.DOG,BZ=()=>window.Beasts,cl=M.clamp,TAU=Math.PI*2,MC=4.2;
const rnd=(a,b)=>a+Math.random()*(b-a),sm=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u);},lerp=(a,b,t)=>a+(b-a)*t,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const K={SCALE:1.08,TMAX:180,OPT:{schaden:1,haerte:1,maehne:1,sprung:1,reakt:1,wucht:1.9,tear:1,skalp:1,nah:1,ueben:0,zeigen:0,ringen:1,rudel:1,rival:1,hunde:1,baer:1,flink:1,sprint:1,laut:1,klug:1,schaedel:0,wirbel:1},force:null};C.K=K;
// KA11 Schädelstich des Jaguars (Vorschlag, bis zur Entscheidung von Thomas aus): Bauart D beißt Menschen oft in den Kopf, die Eckzähne stechen durch Helm
// und Schädeldecke (kein Zerdrücken, das bleibt den Bären). Schalter K.OPT.schaedel, Adresse ?katzeSchaedel=1. Aus: kein zusätzlicher Zufall, nichts ändert sich.
try{if(new URLSearchParams(location.search).get('katzeSchaedel')==='1')K.OPT.schaedel=1;}catch{}
const skullBite=(b,kind)=>!!K.OPT.schaedel&&kind==='bite'&&b.P?.bauart==='D';
// Laute im Kampf (01.12.2026): Brüllen, Schmerz über katze-sound.js (KA8), Schalter K.OPT.laut, Adresse ?katzeLaute=0
try{const q=new URLSearchParams(location.search);if(q.get('katzeLaute')==='0')K.OPT.laut=0;if(q.get('katzeKlug')==='0')K.OPT.klug=0;}catch{}
if(!C.sound)C.sound=(k,b)=>{if(K.OPT.laut&&b?.katze)try{C.playSound?.(k,b.katze);}catch(e){}};
// Sprint, Zurückweichen, Drohen (KA3f1, Rückmeldung Thomas 30.11.2026 „brutal echt“): Galopp als Löwensprint (dist/katze.js), Zurückweichen als schneller Satz nach hinten
// mit eingezogenem Kopf und flachen Ohren statt Rückwärtsgehen, Drohen kurz und angespannt (tief, Muskeln gespannt, zwei Scheinstöße, Fauchen, peitschender Schwanz).
// Schalter K.OPT.sprint (zusammen mit KATZE.SPRINT), Adresse ?katzeSprint=0.
try{if(new URLSearchParams(location.search).get('katzeSprint')==='0')K.OPT.sprint=0;}catch{}
K.setSprint=on=>{K.OPT.sprint=on?1:0;C.setSprint(on);};
// KA3e (Rückmeldung Thomas 30.11.2026): Beim Würgebiss stand der Kopf des Liegenden als Block vor dem Maul. Ursache: die Katze trat von der
// Rumpfseite an die Kehle, der Kopf des Opfers (in der Arena zuerst gezeichnet) ragte dann gleich hinter dem Maul hoch. Jetzt tritt sie von der
// Kopfseite heran, mit dem Gesicht zum Rumpf: Maul an der Kehle, der Kopf des Opfers liegt unter Kinn, Mähne und Brust. Gilt für Würgebiss,
// Nackenbiss, Wegzerren (fasst gleich so) und Niederhalten gegen Katze (cpin). Schalter K.OPT.kehle, Adresse ?katzeKehle=0.
K.OPT.kehle=1;try{if(new URLSearchParams(location.search).get('katzeKehle')==='0')K.OPT.kehle=0;}catch{}
// Blickrichtung beim Halten: +1 nach rechts. hp = Kopf des Opfers, gp = Kehle; ohne Schalter wie bisher von der Seite, auf der sie steht.
function holdFace(b,gp,hp){if(!K.OPT.kehle||!hp||Math.abs(hp.x-gp.x)<1)return b.x<=gp.x?1:-1;return hp.x>gp.x?-1:1;}K.holdFace=holdFace;
try{const q=new URLSearchParams(location.search);if(q.get('katzeSprung')==='0')K.OPT.sprung=0;if(q.get('katzeMaehne')==='0')K.OPT.maehne=0;if(q.get('katzeReakt')==='0')K.OPT.reakt=0;if(q.get('katzeAbriss')==='0')K.OPT.tear=0;if(q.get('katzeNah')==='0')K.OPT.nah=0;if(q.get('katzeSkalp')==='0')K.OPT.skalp=0;if(q.get('katzeRingen')==='0')K.OPT.ringen=0;if(q.get('katzeRudel')==='0')K.OPT.rudel=0;if(q.get('katzeHunde')==='0')K.OPT.hunde=0;if(q.get('katzeBaer')==='0')K.OPT.baer=0;if(q.get('katzeFlink')==='0')K.OPT.flink=0;if(q.get('katzeWirbel')==='0')K.OPT.wirbel=0;}catch{}
// KA26c Schlussprüfung Kampf (15.12.2026, Empfehlung ohne Rückfrage): (1) Blut und Flecken eines Treffers am liegenden Menschen kommen aus der
// getroffenen Stelle (Kehle, Nacken), nicht von seinem Standpunkt an den Füßen; (2) nach dem Ansprung auf einen Hund liegt der Hund unter der Brust der
// Katze (vorher stand sie hinter oder neben ihm); (3) ein Bär richtet sich nur gegen Katzen auf, die mindestens K.RING_MIN seines Gewichts haben, kleine
// schlägt er (Rotluchs, Ozelot, Serval … rangen sonst aufgerichtet mit einem Braunbären, ohne seine Pranken zu erreichen); (4) Wegzerren nur, wenn die
// Katze mindestens K.DRAG_MIN des Gewichts des Menschen hat (ein Rotluchs zerrt keinen Gladiator weg). Schalter K.OPT.ka26c, Adresse ?katzeKA26c=0.
K.OPT.ka26c=1;K.RING_MIN=.18;K.DRAG_MIN=.45;try{if(new URLSearchParams(location.search).get('katzeKA26c')==='0')K.OPT.ka26c=0;}catch{}
const canDrag=(b,T)=>!K.OPT.ka26c||!human(T)||b.P.mass>=(T.g.weight||80)*K.DRAG_MIN;K.canDrag=canDrag;
// Flink (Rückmeldung Thomas 30.11.2026): sprintet früher und schneller heran, weicht bei jedem Treffer zurück, zerrt ein Opfer am Boden sofort von den anderen weg,
// lauert kürzer, springt schneller. Schalter K.OPT.flink (zusammen mit KATZE.FLINK in dist/katze.js), Adresse ?katzeFlink=0.

// ---------------------------------------------------------------- Angriffe (Name im Spiel Englisch, Bedienung Deutsch)
K.ATTACKS=[['threat','Threat display','Drohen','Bleibt stehen, legt die Ohren an, brüllt, der Schwanz peitscht, Scheinhieb mit der Pranke.'],
 ['stalk','Stalk and circle','Anschleichen und Umkreisen','Schleicht tief am Boden im Bogen um den Gegner. Sieht er her, duckt sie sich und lauert; zeigt er den Rücken, springt sie an.'],
 ['feint','Mock charge','Scheinangriff','Kurzer Sprint auf den Gegner, bricht knapp vor ihm ab, faucht und weicht zurück.'],
 ['pounce','Pounce','Ansprung','Duckt sich, das Hinterteil wackelt, springt aus den Hinterbeinen auf den Gegner und reißt ihn mit dem ganzen Gewicht um.'],
 ['swipe','Paw swipe','Prankenhieb','Hieb mit ausgefahrenen Krallen, vier Furchen.'],['flurry','Paw flurry','Prankenfolge','Drei schnelle Hiebe, abwechselnd mit beiden Pranken.'],
 ['box','Rear up and box','Aufgerichtet boxen','Steht kurz auf den Hinterbeinen und schlägt mit beiden Pranken von oben nach Kopf und Schultern.'],
 ['grab','Grab and pull','Festkrallen und Heranziehen','Schlägt beide Vorderpranken in die Schultern, zieht den Gegner heran und reißt ihn zu Boden.'],
 ['bite','Bite','Biss','Schnappt nach Arm, Schulter oder Bein und reißt.'],['pin','Throat hold','Niederhalten und Würgebiss','Steht über dem Liegenden, eine Pranke auf der Brust, und hält die Kehle zu, bis er sich nicht mehr rührt.'],
 ['nape','Nape bite','Nackenbiss','Beide Pranken auf dem Rücken des Liegenden, die Eckzähne im Nacken zwischen den Wirbeln.'],
 ['rake','Hind-leg rake','Aufschlitzen mit den Hinterläufen','Hält den Liegenden fest und tritt mit beiden Hinterpfoten gegen Bauch und Beine.'],
 ['drag','Drag away','Wegzerren','Zerrt den Liegenden am Hals rückwärts von seinen Helfern weg, wie Rex Vetus.'],
 ['tear','Tear off a limb','Gliedmaße abreißen','Verbeißt sich in Hand, Fuß, Unterarm oder Unterschenkel des Liegenden, stemmt die Hinterbeine ein und reißt ruckartig zurück, bis das Glied abreißt. Knopf: sicher, sofern die Katze groß genug ist.'],
 ['scalp','Tear off the face','Gesicht abziehen','Beißt dem Liegenden ins Gesicht und zieht Haut und Fleisch von der Stirn bis zum Kinn ab. Nur Löwen und andere Großkatzen (☠4 und ☠5); ein geschlossener Helm verhindert es.'],
 ['dodge','Dodge','Ausweichen','Springt vor dem Schlag zurück, dann Gegenangriff. Knopf: dem nächsten Schlag weicht sie sicher aus.'],
 ['recoil','Knocked back','Zurückgeworfen','Ein schwerer Treffer wirft sie einen Schritt zurück. Knopf: der nächste Treffer wirft sie zurück.'],
 ['flee','Flee','Flucht','Hat genug.']];
const HOLD=['pin','nape','rake','drag','tear','scalp'];K.HOLD=HOLD;// die Katze hat ein Opfer fest
const CHOLD=['cpin','join'];K.CHOLD=CHOLD;// KA4a: hält eine liegende Katze (cpin) oder packt die Beute eines Rudelgefährten an den Beinen (join)
const NAME=Object.fromEntries(K.ATTACKS.map(a=>[a[0],a[1]]));

// ---------------------------------------------------------------- Kampfparameter aus den Istwerten (vorläufig, KA25 misst ein)
const PART_MAX={kopf:28,hals:24,brust:40,bauch:36,vl:22,hl:22},PARTS=Object.keys(PART_MAX);K.PARTS=PARTS;
K.PART_DE={kopf:'Kopf',hals:'Hals',brust:'Brust',bauch:'Flanke',vl:'Vorderpranke',hl:'Hinterlauf'};
const PART_EN={kopf:'head',hals:'neck',brust:'chest',bauch:'flank',vl:'forepaw',hl:'hind leg'};
function params(D){const s=D.stats,f=v=>v/50,Br=C.breed(D.breed),wf=Math.pow(D.weight/250,.6)*(K.OPT.bal===0?1:Br.bal||1),/* KA25: Ausgleich je Sorte (KATZE.BAL, Vorschlag) */SH=C.shapeOf(D),sz=C.szOf(D,SH);
 const swipe=95*(.5+.5*f(s.pranke))*(.7+.3*f(s.kraft))*wf,bite=90*(.5+.5*f(s.biss))*(.8+.2*f(s.kraft))*wf;
 return {swipe,bite,choke:bite*.34,ram:34*(.5+.5*f(s.kraft))*wf*wf,res:27*(.6+.4*f(s.zaeh))*wf,mass:D.weight*(.6+.4*f(s.kraft)),pace:cl(.7+.3*f(s.tempo),.6,1.3),stam:.7+.3*f(s.ausdauer),
  wild:cl(s.wild/100,0,1),mut:cl(s.mut/100,0,1),interrupt:22*(.7+.3*f(s.zaeh))*wf,sz,SH,mane:cl((SH.mane||0)*(D.appearance?.mane||1),0,1.3),bauart:Br.bauart,skulls:Br.skulls0??C.skullsOf(Br)/* KA25: Verhalten (Abriss, Zorn, Gesicht) nach der Tabellenklasse, die Anzeige nach der gemessenen */,leap:C.leapRange(D),
  // KA3b (vorläufig, KA25): Ausweichen aus Schnelligkeit, schwere Katzen weichen seltener aus; Vorlieben je Bauart (Tiger boxt und beißt in den Nacken, Leopard krallt sich fest und schlitzt)
  evade:cl(.34*(.4+.6*f(s.tempo))/Math.sqrt(Math.max(.3,D.weight/200)),.05,.5),boxP:{B:.3,K:.2,I:.04}[Br.bauart]??.1,grabP:{C:.3,D:.22,I:.3}[Br.bauart]??.13,
  napeP:{A:.3,J:.3,I:.15}[Br.bauart]??.7,rakeP:{C:.9,H:.9,D:.6}[Br.bauart]??.35};}
K.params=params;

// ---------------------------------------------------------------- Katze als Kämpfer
K.makeFighter=function(D,team,x,y){
 const rng=S.rng,g=M.makeGladiator(0,team===1);S.rng=rng;
 g.name=D.name;g.id='katze-'+D.id+'-'+Math.floor(Math.random()*1e6).toString(36);g.role='Soldat';g.traits=[];g.enemyGear={weapon:null,secondary:null,shield:null,armor:{}};g.equipment={weapon:null,secondary:null,shield:null,armor:{}};
 for(const k in g.stats)g.stats[k]=48;Object.assign(g.stats,{will:100,morale:100,agility:cl(D.stats.tempo,15,95),reflex:cl(D.stats.tempo,15,95),strength:cl(D.stats.kraft,15,99),toughness:cl(D.stats.zaeh,15,99)});g.weight=D.weight;g.height=D.height;
 const P=params(D),a=M.createCombatActor(g,team,0),fig=C.actor(D,'stand'),tissue={},max={};for(const p of PARTS){max[p]=PART_MAX[p];tissue[p]=max[p];}
 fig.rate=2.2;fig.facing=team?-1:1;fig.wounds=[];fig.dist=0;
 Object.assign(a,{rex:true,katze:D,fig,P,x,y,r:17*P.sz,tissue,max,wounds:fig.wounds,blood:100,bleed:{},morale:100,energy:100,spray:[],pool:null,velocity:0,a:team?Math.PI:0,
  mode:'approach',clock:0,duration:0,cool:rnd(.3,1),leapCool:0,z:0,hit:0,dirx:team?-1:1,diry:0,victim:null,kills:0,hits:0,attacks:{},taken:0,threatDone:false,pounces:0,landed:0,pins:0,lastDist:0,phase:0,
  brings:0,bleaps:0,bfloors:0,bthrown:0,bdodges:0,stalks:0,lurks:0,feints:0,boxes:0,grabs:0,napes:0,rakes:0,dragged:0,dodges:0,recoils:0,skullBites:0,retorts:0,tears:0,scalps:0,faces:0,snaps:0,giveUp:cl(60-40*P.mut,15,50)*rnd(.7,1.3),wrestles:0,cpins:0,escapes:0,kicks:0,guards:0,joins:0,flanks:0,downs:0,swats:0,whirls:0,shaken:0,dogDowns:0,planned:false,kr:(Math.random()*4294967296)>>>0});
 return a;};
const out=a=>a.katze||a.bear?a.g.dead||a.fled:a.dog?DG().out(a):a.down||a.surrendered||a.g.dead;K.out=out;
K.health=b=>cl(Math.min(...['kopf','hals','brust'].map(p=>b.tissue[p]/b.max[p]),(b.tissue.bauch+b.tissue.vl+b.tissue.hl)/(b.max.bauch+b.max.vl+b.max.hl))*100*Math.min(1,b.blood/70),0,100);
// Ein verwundeter Löwe oder Tiger wird gefährlicher (Fahrplan, Angriff 13): schwere Großkatzen schlagen unter 55 % Gesundheit härter und schneller zu
const fury=b=>b.P.skulls>=4&&K.health(b)<55;K.fury=fury;
function log(t){const b=S.battle;if(!b)return;b.log.unshift({time:Math.floor(b.time),text:t});b.log.length=Math.min(60,b.log.length);K.onLog?.(t);}
function state(b,mode,dur=0){b.Oprev=b.Ocur||null;if(mode==='approach'&&b.mode!=='approach')b.planned=false;b.mode=mode;b.clock=0;b.duration=dur;b.struck=false;b.ticks=0;b.phase=0;b.aimPt=null;b.aimPts=null;b.faceAt=b.faceHit=null;if(mode==='recoil')b.rcV={w:rnd(.65,1.55),h:rnd(.6,1.45),s:rnd(-1,1)};if(NAME[mode])b.attacks[mode]=(b.attacks[mode]||0)+1;}

// ---------------------------------------------------------------- Blut (wie bei Hund und Bär)
function spray(b,x,y,z,n,dir=null){for(let i=0;i<n;i++){const an=dir==null?rnd(0,TAU):dir+rnd(-.7,.7),v=rnd(15,75);b.spray.push({x,y,z,vx:Math.cos(an)*v,vy:Math.sin(an)*v*.55,vz:rnd(10,70),s:Math.random()<.3?2:1});}
 if(b.spray.length>240)b.spray.splice(0,b.spray.length-240);}
function stain(x,y,r){M.stains.push({x:x+rnd(-3,3),y:y+rnd(-2,2),r});if(M.stains.length>420)M.stains.shift();}
function stepSpray(b,dt){for(let i=b.spray.length-1;i>=0;i--){const p=b.spray[i];p.vz-=170*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.z<=0){b.spray.splice(i,1);if(Math.random()<.55)stain(p.x,p.y,p.s+Math.random()*1.4);}}}
const scaleOf=b=>b.P.sz*K.SCALE;
function partWorld(b,part){const R=b.fig._R,f=C.facing(b.fig),s=scaleOf(b);if(!R)return {x:b.x,y:b.y,z:20*s};const [ax,ay]=C.anchor(R,part);return {x:b.x+f*ax*s,y:b.y,z:-ay*s};}

// ---------------------------------------------------------------- Schaden an der Katze. kind: bite | claw | cut | stab | blunt
const WOUND_AT={kopf:[[-3,3],[-3,3]],hals:[[-3,3],[-3,3]],brust:[[-4,4],[-5,4]],bauch:[[-9,9],[-4,4]],vl:[[-1.5,1.5],[-4,4]],hl:[[-2,2],[-4,4]]};
function hurt(b,part,dmg,kind,att){if(b.g.dead||!(dmg>0))return 0;const P=b.P;
 // Mähne (Fahrplan: schützt Hals und Nacken): Hiebe und Bisse bleiben in den Haaren hängen, Stiche kommen besser durch
 let mf=1;if(part==='hals'&&P.mane>.05&&K.OPT.maehne){mf=1-cl(P.mane,0,1)*(kind==='stab'?.25:.5)*K.OPT.maehne;mf=cl(mf,.2,1);if(mf<.8&&att&&!att.katze&&Math.random()<.35)log(att.g.name+"'s blow is lost in "+b.g.name+"'s mane.");}
 const wd=dmg*mf*({cut:.95,blunt:.8,stab:1,bite:.95,claw:1}[kind]??1)/(P.res*K.OPT.haerte);
 b.tissue[part]=Math.max(0,b.tissue[part]-wd);b.taken+=wd;b.hit=.3;
 const bk={bite:.03,claw:.045,cut:.045,stab:.045,blunt:.006}[kind]??.02,pk={hals:1.7,kopf:1,brust:1,bauch:1.2,vl:.8,hl:.8}[part];
 b.bleed[part]=(b.bleed[part]||0)+wd*bk*pk;b.blood=Math.max(0,b.blood-wd*({bite:.07,claw:.1,cut:.1,stab:.09,blunt:.02}[kind]??.05)*pk);
 b.morale-=wd*1.3*(1-P.mut)*(part==='kopf'?1.2:1)*(1.1-P.wild*.5);if(att?.katze)b.catHitAt=S.battle?.time||0;
 const [u,v]=WOUND_AT[part];b.wounds.push({part,u:rnd(u[0],u[1]),v:rnd(v[0],v[1]),size:cl(wd/3.5,1,6),kind,seed:Math.random()*1e4});if(b.wounds.length>20)b.wounds.shift();// Zeichenarbeit: höchstens 20 Wunden je Katze
 const w=partWorld(b,part);spray(b,w.x,w.y,w.z,Math.min(26,3+wd*1.4),att?Math.atan2(b.y-att.y,b.x-att.x):null);if(wd>5)stain(w.x,w.y,2+wd*.15);
 if(att){b.lastAttacker=att.id;att.damage=(att.damage||0)+wd;if(wd>4&&!HOLD.includes(b.mode))b.grudge=att.id;
  // Zucken an der getroffenen Stelle (KA3b, wie Bär B3c3): Kopf reißt hoch, Hals duckt weg, Brust weicht zurück, Pranke hebt sich, Flanke krümmt sich, Kruppe sackt weg
  if(K.OPT.reakt&&wd>.2)b.fl={t:S.battle?.time||0,part,w:cl(wd/1.6,.35,1),front:(att.x-b.x)*C.facing(b.fig)>0,roar:wd>1.4};}
 if(wd>3)C.sound?.('pain',b);
 if(b.tissue.hals<=0||b.tissue.kopf<=0||b.tissue.brust<=0)die(b,att,{hals:'Throat opened',kopf:'Skull broken',brust:'Heart found'}[b.tissue.hals<=0?'hals':b.tissue.kopf<=0?'kopf':'brust']);
 return wd;}
K.hurt=hurt;
function die(b,a,cause){if(b.g.dead)return;releaseVictim(b);b.g.dead=true;b.down=true;b.death=true;b.g.cause=cause||'Bled out';b.g.killer=a?a.g.name:'';if(a)a.kills=(a.kills||0)+1;state(b,'dead',99);
 const fig=b.fig;if(fig.jump){fig.jump=null;fig.mode='stand';fig.pose=null;}C.go(fig,null);fig.back=0;C.pose(fig,'side');log(a?a.g.name+' kills '+b.g.name+'. ('+b.g.cause+') The crowd wanted it the other way round.':b.g.name+' bleeds out in the sand.');K.deathShot?.(b,a);/* KA6d: Sterbe-Nahaufnahme (katze-tod.js) */}

// ---------------------------------------------------------------- Treffer an der Katze (Mensch, Hund, Löwe) über M.rexReceive
const HPART={head:'kopf',neck:'hals',chest:'brust',belly:'bauch',ls:'brust',rs:'brust',lua:'vl',rua:'vl',lfa:'vl',rfa:'vl',lh:'vl',rh:'vl',lt:'hl',rt:'hl',lsh:'hl',rsh:'hl',lf:'hl',rf:'hl'};
function receive(a,d,projectile,snapshot){if(d.g.dead)return;const ef=snapshot||M.effective(a),w=ef.w||{};
 if(a.bear&&K.OPT.baer){bearHits(a,d,ef);return;}// KA4c: der Bär trifft die Katze (sie kann ausweichen)
 if(a.dog||a.lion||a.rex){const part=(a.dog&&K.OPT.hunde?dogPart(d,ef.partId,a):HPART[ef.partId])||(Math.random()<.4?'hl':Math.random()<.5?'bauch':'hals'),n0=d.wounds.length,dead0=d.g.dead,wd=hurt(d,part,(ef.damage||w.damage||10)*rnd(.85,1.15),'bite',a);
  if(a.dog)fangShot(d,a,part,wd,{how:'hang',kill:!dead0&&d.g.dead,wound:d.wounds.length>n0||n0>=20?d.wounds[d.wounds.length-1]:null});afterHit(d,a,wd);return;}
 if(!projectile&&dist(a,d)>ef.range+d.r+18)return;
 if(projectile&&w.id==='net'){M.floater?.(d.x,d.y-60,'TEARS THE NET','#e9d1a2');log(d.g.name+' tears through the net.');return;}
 // Die Katze ist schwerer zu treffen als der Bär: im Sprung und im Lauf kaum, über dem Opfer leicht
 const FH=K.forceHurt;if(FH)K.forceHurt=null;// KA6a: Editor erzwingt einen Treffer an einer Stelle (Nahaufnahme „Mensch verletzt Katze“ im Kampf)
 if(!projectile&&K.OPT.reakt&&!FH&&dodge(d,a))return;
 const ag=a.g.stats,fast=d.fig.jump?.45:(d.fig.v||0)>120?.25:0,acc=cl(.2+(projectile?ag.precision:ag.dexterity||48)*.014+(ag.experience||0)*.01-fast+(HOLD.includes(d.mode)?.2:0),.2,.97);
 if(!FH&&Math.random()>acc)return;
 let dmg=ef.damage*rnd(.8,1.2)*(projectile?1:M.spacingFactor?M.spacingFactor(w,dist(a,d)-d.r*.5,ef.range):1)*(a.energy<15?.6:1);if(w.id==='fist')dmg*=.3;else if(w.bladed)dmg*=1.1;
 const rel=Math.abs(M.angleDiff(M.angle(d,a),d.a)),r=Math.random();
 const part=FH?.part||(rel<.9?(r<.3?'kopf':r<.48?'hals':r<.76?'brust':'vl'):rel<2.2?(r<.1?'hals':r<.3?'brust':r<.72?'bauch':r<.85?'vl':'hl'):(r<.5?'hl':r<.92?'bauch':'hals'));
 const kind=w.bladed?(w.attack==='thrust'||/spear|trident|dagger|javelin/.test(w.id||'')?'stab':'cut'):projectile?'stab':'blunt';
 const n0=d.wounds.length,w0=d.wounds[n0-1],dead0=d.g.dead,front=(a.x-d.x)*C.facing(d.fig)>=0,wd=hurt(d,part,dmg,kind,a);M.recordDamage?.(a,ef.attackKey||a.lastAttackKey||'slash',dmg);
 const wNew=d.wounds[d.wounds.length-1];hurtShot(d,a,part,wd,w,!!projectile,wNew&&wNew!==w0?wNew:null,!dead0&&d.g.dead,front);a.contactPoint={x:d.x,y:d.y-28*d.P.sz};if(w.item)w.item.blood=Math.min(1,(w.item.blood||0)+dmg/55);
 if(wd>5)log(a.g.name+' hits '+d.g.name+' in the '+PART_EN[part]+'.');afterHit(d,a,wd);}
// KA6a: Nahaufnahme „Mensch verletzt Katze“ im Bild des Treffers (dist/katze-shots.js, kind 'catHurt'); Auswahl (welche, wie oft) im Kampf-Editor (K.shot).
// Adresse ?katzeWunde=0 schaltet nur diese ab, ?katzeNah=0 alle.
function hurtShot(d,a,part,wd,w,proj,wound,kill,front){const T=window.TIER_SHOTS;if(!K.OPT.nah||!K.shot||!(wd>0)||!a||a.katze||a.dog||a.bear||a.lion||a.rex||!T||T.catHurtOff||T.catOff)return false;
 const cls=T.catHurtClass?.(w.id||'fist',proj);if(!cls)return false;return K.shot('catHurt',d,a,part,{dmg:wd,kill,cls,wItem:w.item||null,wound,front,proj});}
K.hurtShot=hurtShot;
// KA6b: Nahaufnahme „Tier gegen Katze“ (kind 'catFang'): Hund hängt an der Katze, Katze schlägt ihn weg, Katze gegen Katze (Biss, Prankenfolge), Bär beißt.
// Startet im Bild des Treffers; Auswahl im Kampf-Editor (K.shot). Adresse ?katzeTierNah=0 schaltet nur diese ab.
function fangShot(d,a,part,wd,o){const T=window.TIER_SHOTS;if(!K.OPT.nah||!K.shot||!a||!T||T.catFangOff||T.catOff)return false;return K.shot('catFang',d,a,part,{dmg:wd||0,...o});}
K.fangShot=fangShot;
// Ausweichen (KA3b, nach Bär B3c3): nur wenn die Katze den Schlag von vorn kommen sieht und nicht selbst angreift, springt oder wendet. Sie springt zurück
// (alle Pfoten in der Luft, nichts rutscht), der Schlag geht vorbei, dann greift sie sofort an. Chance: P.evade mal Zustand, kurz nacheinander seltener.
function dodge(d,a,boost=1){if(d.mode==='dodge'&&(a.x-d.x)*C.facing(d.fig)>0)return true;// mitten im Sprung zurück geht auch der Nachschlag vorbei
 if(d.g.dead||!['approach','stalk','feint'].includes(d.mode)||d.fig.jump||d.fig.turn||d.fig.turnWant||(d.fig.v||0)>60||(a.x-d.x)*C.facing(d.fig)<=0)return false;const t=S.battle?.time||0;
 const p=d.dodgeNext?1:d.P.evade*(.4+.6*K.health(d)/100)*(1-.6*K.lame(d))*(d.energy<20?.5:1)*(t-(d.dodgeAt||-9)<1.5?.4:1)*boost;if(Math.random()>=p)return false;
 d.dodgeNext=false;d.dodgeAt=t;d.dodges++;d.energy-=3;d.from=a.id;releaseVictim(d);state(d,'dodge',.6);d.retort=a.id;d.retortUntil=t+1.8;d.grudge=a.id;C.express(d.fig,'snarl',t);
 log(d.g.name+' springs back. '+a.g.name+"'s blow cuts nothing but the smell of cat.");return true;}
function afterHit(d,a,wd){if(d.g.dead)return;const t=S.battle?.time||0;
 if(K.OPT.reakt&&!HOLD.includes(d.mode)&&!d.fig.jump&&a){
  // schwerer Treffer: wirft sie einen Schritt zurück (nicht mitten im eigenen Angriff, nicht im Lauf), danach Gegenangriff
  const fl=K.OPT.flink,frei=fl?['approach','stalk','feint','dodge','threat'].includes(d.mode)||d.mode==='pounce'&&d.phase===0&&!(K.OPT.klug&&d.gap):['approach','stalk','feint','dodge'].includes(d.mode);
  const kl=K.OPT.klug;if((d.recoilNext||wd>=(kl?K.OPT.wucht*.65:fl?.5:K.OPT.wucht))&&t-(d.recoilAt||-9)>(kl?1.8:fl?.7:2)&&(fl||(d.fig.v||0)<60)&&frei){d.recoilNext=false;d.recoilAt=t;d.recoils++;d.from=a.id;d.recoilW=cl(wd/K.OPT.wucht,.5,1.6);if(d.fig.mode==='crouch')C.pose(d.fig,'stand');state(d,'recoil',fl?(kl?.38:.45)+.2*d.recoilW:.6);if(kl)d.rcDir=wegZiel(d,a,80,true);// flink: jeder echte Treffer, Weg nach Wuchtd.retort=a.id;d.retortUntil=t+1.8;d.grudge=a.id;
   log(wd>=K.OPT.wucht?'The blow throws '+d.g.name+' back a step. It snarls and comes straight back.':d.g.name+' flinches back from the blade, ears flat, and comes again.');}
  // sonst: der Kopf schnellt zum Angreifer, sie schlägt oder beißt zurück, sobald er in Reichweite ist
  else if(wd>.5&&['approach','stalk','feint'].includes(d.mode)&&Math.random()<(K.OPT.klug?.7+.3*d.P.wild:.45+.4*d.P.wild)){d.retort=a.id;d.retortUntil=t+1.3;d.grudge=a.id;if(d.mode!=='approach')state(d,'approach');}}
 K.FJ?.hit(d,wd);// KA15: Treffer, während sie am Gesicht hängt
 if(HOLD.includes(d.mode)||CHOLD.includes(d.mode)){d.interrupt=(d.interrupt||0)+wd;if(d.interrupt>=d.P.interrupt*.3){releaseVictim(d);d.grudge=a.id;state(d,'approach');d.cool=.3;log(a.g.name+' drives '+d.g.name+' off its victim.');}}}
const baseReceive=M.rexReceive;M.rexReceive=function(a,d){if(d?.katze)return receive.apply(this,arguments);return baseReceive?.apply(this,arguments);};

// ---------------------------------------------------------------- Die Katze trifft
const pick=L=>{let x=Math.random()*L.reduce((n,e)=>n+e[1],0);for(const e of L){x-=e[1];if(x<=0)return e[0];}return L[0][0];};
const SWIPE_AT=[['head',.24],['chest',.26],['belly',.1],['lua',.09],['rua',.09],['lfa',.06],['rfa',.06],['ls',.05],['rs',.05]];
const BITE_AT=[['ls',.14],['rs',.14],['lua',.14],['rua',.14],['lfa',.1],['rfa',.1],['lt',.12],['rt',.12]];
const CAT_AT=[['kopf',.15],['hals',.15],['brust',.25],['bauch',.25],['vl',.1],['hl',.1]];
// KA4a: Stellen am Menschen auf Stellen an der Katze umgerechnet (Zielen auf eine andere Katze); Katzenstellen bleiben
const CATP={head:'kopf',neck:'hals',chest:'brust',belly:'bauch',ls:'brust',rs:'brust',lua:'vl',rua:'vl',lfa:'vl',rfa:'vl',lh:'vl',rh:'vl',lt:'hl',rt:'hl',lsh:'hl',rsh:'hl',lf:'hl',rf:'hl'};
const catPart=p=>PART_MAX[p]?p:CATP[p]||'brust';
const C_SWIPE=[['kopf',.35],['hals',.15],['brust',.2],['vl',.2],['bauch',.1]],C_BITE=[['hals',.35],['kopf',.15],['vl',.25],['brust',.1],['hl',.15]];
const human=t=>t&&!t.katze&&!t.bear&&!t.dog,fallen=t=>human(t)&&((t.fallTimer||0)>0||t.down||t.state==='fallen');
function humanPart(t,kind){let p=pick(kind==='bite'?BITE_AT:SWIPE_AT);if(t.g.body[p]?.missing)p='chest';return p;}
// Rüstung: Zähne wie beim Hund (DOG.biteFactor), Krallen und Wucht kommen besser durch
function armorF(t,part,kind){const bf=DG()?.biteFactor?.(t,part,kind==='ram'?'leap':'bite')?.f??1;return kind==='bite'||kind==='choke'||kind==='nape'?Math.min(1,bf*1.3):kind==='ram'?.6+.4*bf:.4+.6*bf;}
// TATZENWIRBEL (Rückmeldung Thomas 01.12.2026: „hauen ständig daneben, sollen mit Schlagkombinationen auf die Gegner eindreschen“).
// Krallen kommen von unten und von der Seite um den Schild herum: Hiebe und Bisse treffen wie ein Folgeschlag (comboBonus), der Schild fängt
// weniger ab; mitten in einer Kombination ist die Deckung offen (noch weniger Block). Schalter K.OPT.wirbel, Adresse ?katzeWirbel=0.
function wirbelEf(ef,b,kind){if(kind==='ram'){ef.blockRoll=Math.random()/.6;return;}if(kind!=='swipe'&&kind!=='bite')return;ef.comboBonus=true;ef.blockRoll=Math.random()/((b.combo||0)>0&&S.battle.time<(b.comboUntil||0)+1.5?.3:.5);}
K.COMBO={swipe:[['flurry',.45],['swipe',.3],['bite',.25]],flurry:[['bite',.5],['swipe',.3],['flurry',.2]],bite:[['flurry',.55],['swipe',.45]]};
// Nach einem Hieb geht es ohne Pause weiter: 2 bis 4 Angriffe hintereinander (wilde Katzen mehr), jeder Folgeangriff schneller.
function chain(b,T,m){if(!K.OPT.wirbel||!T||T.g.dead||!human(T)||fallen(T)||b.energy<12||K.lame(b)>.6)return false;const mx=2+Math.round(2*b.P.wild);if((b.combo||0)>=mx)return false;
 if(!inReach(b,T)){if(dist(b,T)<reachOf(b)+110){b.combo=(b.combo||0)+1;b.comboUntil=S.battle.time+.9;state(b,'approach');b.cool=0;return true;}return false;}
 b.combo=(b.combo||0)+1;b.comboUntil=S.battle.time+.9;startAttack(b,T,pick(K.COMBO[m]||K.COMBO.swipe));b.duration*=.72;b.combos=(b.combos||0)+1;
 if(b.combo===2&&Math.random()<.5)log(pick([[b.g.name+' does not stop. Left, right, left. The shield is somewhere else.',1],[b.g.name+' works him like a scratching post.',1],[b.g.name+' keeps swinging. Each blow arrives before the last one has finished hurting.',1]]));return true;}
function hurtHuman(b,t,kind,partId,dmg){const old=t.taken,wasDead=t.g.dead,sk=skullBite(b,kind)&&partId==='head'&&!t.g.body.head?.missing,f=sk?1:armorF(t,partId,kind);dmg*=f*K.OPT.schaden*(fury(b)?1.15:1)*(sk?1.3:1);
 const rg=Math.max(70,dist(b,t)+20);
 const ef={...M.effective(b),damage:dmg,range:rg,attackKey:'cat-'+kind,partId,w:{id:'cat-'+kind,name:NAME[kind==='choke'?'pin':kind==='ram'?'pounce':kind]||'Mauling',damage:dmg,range:rg,weight:kind==='ram'?12:kind==='swipe'?7:4,pen:.3,crit:1.2,bladed:false,ammo:0,block:0}};
 if(K.OPT.wirbel)wirbelEf(ef,b,kind);
 let ldx=0;if(K.OPT.ka26c&&fallen(t)&&!t.g.dead){try{const pt=M.contactAnchor(t,partId||'chest');if(Number.isFinite(pt?.x)){ldx=pt.x-t.x;t.x+=ldx;ef.range=Math.max(ef.range,dist(b,t)+20);ef.w.range=ef.range;}}catch{ldx=0;}}// KA26c: Blut aus der Wunde, nicht von den Füßen
 try{M.hit(b,t,false,ef);}finally{t.x-=ldx;}const landed=t.taken>old;
 if(landed&&sk){b.skullBites=(b.skullBites||0)+1;const p=t.g.body.head;if(p)p.bleed=(p.bleed||0)+.8;log(b.g.name+' drives its fangs '+(helmOf(t)?'through the helmet and ':'')+'into '+t.g.name+"'s skull.");}
 if(landed){b.hits++;if(K.OPT.wirbel&&kind==='swipe'&&!t.g.dead&&!fallen(t)){t.kx=(t.kx||0)+(t.x>=b.x?1:-1)*12;b.whack=S.battle.time;}/* Tatzenwirbel: jeder Hieb lässt ihn taumeln, das Tier setzt nach */if(kind==='bite'||kind==='choke'||kind==='nape')b.fig.mouthBlood=Math.min(1,(b.fig.mouthBlood||0)+.2);const p=t.g.body[partId];if(p&&kind!=='ram')p.bleed=(p.bleed||0)+(.6+dmg*.025)*f;
  try{const pt=M.contactAnchor(t,partId||'chest');spray(b,pt.x,pt.y+8,Math.max(4,t.y-pt.y),8+dmg*.35,b.a);}catch{}
  if(!wasDead&&t.g.dead){b.kills++;b.roarAt=0;}
  if(K.OPT.nah&&K.shot)try{shotFor(b,t,kind,partId,t.taken-old,!wasDead&&t.g.dead,f<.75);}catch{}}
 return landed;}
// KA5a: Nahaufnahme „Katze verletzt Mensch“ im Bild des Treffers (dist/katze-shots.js an TIER_SHOTS). Welche gezeigt wird, entscheidet der Katzen-Kampf-Editor
// in K.shot (Schwelle, je Art und Stelle einmal je Opfer); ohne K.shot (Serien, Tests) ändert sich nichts. Abreißen und Gesicht abziehen haben eigene
// Aufrufe (stepTear, stepScalp); KA5b: eigene Katzenbilder (siehe unten). Schalter K.OPT.nah, Adresse ?katzeNah=0, ?katzeNahEigen=0.
function shotFor(b,t,kind,part,dmg,kill,armored){const m=b.mode;if(m==='tear'||m==='scalp')return false;
 // KA5b: eigene Katzenbilder im Bild des Treffers (Festkrallen beim Einschlagen beider Pranken, Aufschlitzen beim Tritt, Prankenfolge beim ersten Hieb,
 // Prankenhieb ans Bein, Nackenbiss ohne Tod, Würgebiss beim tödlichen Biss, Säbelzahnstich bei Säbelzahnkatzen am Hals)
 if(m==='grab')return kind==='swipe'?K.shot('grip',b,t,'ls',{dmg,kill,armored}):false;
 if(m==='rake')return K.shot('rake',b,t,'belly',{dmg,kill,armored});
 const sab=b.P?.bauart==='I';
 if(m==='flurry'&&kind==='swipe'&&!/^[lr](t|sh|f)$/.test(part)&&K.shot('combo',b,t,part,{dmg,kill,armored}))return true;
 if((kind==='choke'||kind==='nape')&&sab&&m!=='drag')return K.shot('sabre',b,t,'neck',{dmg,kill,armored});
 if(kind==='choke'&&kill&&m!=='drag')return K.shot('choke',b,t,'neck',{dmg,kill:true,armored});
 if((m==='nape'||kind==='nape')&&!kill)return K.shot('napehold',b,t,'neck',{dmg,kill:false,armored});
 if(kind==='swipe'){if(/^[lr](t|sh|f)$/.test(part))return K.shot('legclaw',b,t,part,{dmg,kill,armored});const back=!fallen(t)&&((b.x-t.x)*Math.cos(t.a||0)+(b.y-t.y)*Math.sin(t.a||0))<0;return K.shot('claw',b,t,part,{dmg,kill,armored,back});}
 if(kind==='bite'){if(fallen(t)||t.pinnedBy===b.id)return K.shot('pin',b,t,part,{dmg,kill,armored});return K.shot('bite',b,t,part,{dmg,kill,armored,held:t.katzeGrip===b.id||t.heldBy===b.id});}
 if(kind==='choke'||kind==='nape'){if(m==='drag')return K.shot('pin',b,t,'neck',{dmg,kill,armored,drag:true});if(m==='nape'||kind==='nape')return kill?K.shot('nape',b,t,'neck',{kill:true}):false;return K.shot('pin',b,t,'neck',{dmg,kill,armored});}
 return false;}
K._shotFor=shotFor;// für den Test (Auswahl der Bilder)
function strike(b,t,kind,dmg,at){if(!t||t.g.dead)return false;
 if(t.katze){if((kind==='swipe'||kind==='bite')&&!b.inClinch&&K.OPT.reakt&&dodge(t,b))return false;const pt=kind==='nape'||kind==='choke'?'hals':at?catPart(at):pick(CAT_AT),n0=t.wounds.length,dead0=t.g.dead,wd=hurt(t,pt,dmg*K.OPT.schaden,kind==='swipe'?'claw':kind==='ram'?'blunt':'bite',b);
  if(kind!=='ram')fangShot(t,b,pt,wd,{how:kind==='swipe'?'rake':'clinch',kill:!dead0&&t.g.dead,wound:t.wounds.length>n0||n0>=20?t.wounds[t.wounds.length-1]:null});b.hits++;if(t.g.dead)b.kills++;afterHit(t,b,wd);return true;}
 if(t.dog)return hitDog(b,t,kind,dmg,at);
 if(t.bear)return BK()?hitBear(b,t,kind,dmg,at):false;// KA4c
 if(!human(t))return false;return hurtHuman(b,t,kind,at||humanPart(t,kind),dmg);}
function fell(b,t,why,dur,push){if(!human(t)||t.g.dead)return;M.knockdown(t,why,dur);t.kx=(t.kx||0)+Math.cos(b.a)*push;t.ky=(t.ky||0)+Math.sin(b.a)*push*.3;}
function releaseVictim(b){const t=S.battle?.actors.find(a=>a.id===b.victim);if(t&&t.pinnedBy===b.id)delete t.pinnedBy;if(t&&t.heldBy===b.id){delete t.heldBy;if(t.mode==='downed'&&!t.g.dead)t.duration=Math.min(t.duration,t.clock+.5);}b.victim=null;b.interrupt=0;
 const g=b.grabbed&&S.battle?.actors.find(a=>a.id===b.grabbed);if(g&&g.katzeGrip===b.id)delete g.katzeGrip;b.grabbed=null;}
const act=id=>S.battle?.actors.find(a=>a.id===id);
// Der Liegende fällt so, dass sein Kopf von der Katze weg zeigt (wie nach dem Ansprung)
function bestSide(b,T){const f=C.facing(b.fig);let best=-1,bx=-1e9;for(const fs of [-1,1]){T.fallSide=fs;const x=(groundPoint(T,'head').x-T.x)*f;if(x>bx){bx=x;best=fs;}}T.fallSide=best;}
// Helfer: andere Gegner, die stehen und nah an der Katze sind
const helpers=(b,V)=>foes(b).filter(a=>a!==V&&!fallen(a)&&!a.down&&dist(a,b)<175);
const lameOf=(b,p)=>cl((.6-b.tissue[p]/b.max[p])/.6,0,1);
K.lame=b=>Math.max(lameOf(b,'vl'),lameOf(b,'hl'));

// ---------------------------------------------------------------- Abreißen und Gesicht abziehen (KA3c): Schlussangriffe am gehaltenen Liegenden
// Abreißen: Regeln des Löwen (LOEWE_FAHRPLAN.md, L1: alle 0,5 s ein Schnapper nach Arm oder Bein am gehaltenen Liegenden, zuerst nach dem am
// schwersten verletzten Glied, Arm- oder Beinschiene halbiert, höchstens ein Abriss je Opfer und Kampf). Der Löwe aus 1.0 (rund 190 kg) entspricht ☠4.
// Nach Klasse gestaffelt: ☠1 nie, ☠2 Hand und Fuß, ☠3 dazu Unterarm und Unterschenkel, ab ☠4 dazu der ganze Arm, aber nicht beim Wegzerren (nur am
// still Gehaltenen). Das ganze Bein nie. Die Folgen kommen unverändert aus M.sever (sim.js).
// Eingemessen (KA3c, 28.11.2026): Mit den 9 % des Löwen riss der Berberlöwe in rund der Hälfte der Kämpfe ab (die Katze hält viel länger fest als Rex
// Vetus zerrt). Auf das Ziel des Löwen (Abriss in 10–15 % der Kämpfe gegen Menschen) gesenkt: Staffel ×0,15, ☠4 1,35 %, ☠5 1,65 % je Schnapper.
// Ergebnis: 11,5 % der Kämpfe, Siegquote verschiebt sich höchstens 1 Punkt (tests/katze-ka3c.cjs ausgleich). Vorläufig bis KA25.
const TEAR_P=[0,0,.003,.0075,.0135,.0165],TEAR_EVERY=.5;K.TEAR_P=TEAR_P;
const LIMB_MIN={lh:2,rh:2,lf:2,rf:2,lfa:3,rfa:3,lsh:3,rsh:3,lua:4,rua:4};
const LIMB_EN={lh:'left hand',rh:'right hand',lfa:'left forearm',rfa:'right forearm',lua:'left arm',rua:'right arm',lf:'left foot',rf:'right foot',lsh:'left leg below the knee',rsh:'right leg below the knee'};
const GRIP_AT={lh:'lfa',rh:'rfa',lfa:'lua',rfa:'rua',lua:'ls',rua:'rs',lf:'lsh',rf:'rsh',lsh:'lt',rsh:'rt'};// dort liegt die Pranke, während das Maul reißt
// Gesicht abziehen (BAER_FAHRPLAN.md, Abschnitt „Skalpieren“): Löwe und große Katzen (☠4, ☠5), 3 % je Biss ins Gesicht des gehaltenen Liegenden;
// offener Helm (Leder, Schienen) halbiert, geschlossener (Metall) verhindert es; höchstens einmal je Opfer. Den Biss ins Gesicht gibt es dafür neu:
// jeder vierte Biss beim Niederhalten geht über Nase und Mund statt an die Kehle (Maulgriff wie beim echten Löwen: erstickt genauso, gleicher Schaden),
// nur wenn das Abziehen an ist.
const SKALP_P=.03,FACE_P=.25;
// Eigener Zufall je Katze: verbraucht den Zufall des Kampfes nicht, darum läuft ein Kampf mit und ohne bis zum ersten Abriss oder Skalp gleich
function rr(b){let x=b.kr=(b.kr+0x6D2B79F5)>>>0;x=Math.imul(x^x>>>15,x|1);x^=x+Math.imul(x^x>>>7,x|61);return((x^x>>>14)>>>0)/4294967296;}
const limbsFor=(b,V,from)=>Object.keys(LIMB_MIN).filter(id=>LIMB_MIN[id]<=b.P.skulls&&!(from==='drag'&&LIMB_MIN[id]>=4)&&V.g.body[id]&&!V.g.body[id].missing);
function tearLimb(b,V,from){const L=limbsFor(b,V,from);if(!L.length)return null;let low=1e9,best=[];
 for(const id of L){const hp=V.g.body[id].hp??100;if(hp<low-.01){low=hp;best=[id];}else if(hp<low+.01)best.push(id);}return best[Math.floor(rr(b)*best.length)];}
const tearChance=(b,V,id)=>TEAR_P[cl(b.P.skulls,0,5)]*((M.armorProtection?.(V.g,id)||0)>0?.5:1)*K.OPT.tear;
function helmOf(V){const h=human(V)?DG()?.armorMat?.(V,'head'):null;return h?{art:h.m==='metal'?'closed':'open',m:h.m}:null;}
const canFace=(b,V)=>K.OPT.skalp>0&&b.P.skulls>=4&&human(V)&&!V.g.lebt3/* BG1 */&&!V.g.body.head?.missing;
function skalpChance(b,V){if(!canFace(b,V)||V.g.flayed)return 0;const h=helmOf(V);return h?.art==='closed'?0:SKALP_P*(h?.5:1)*K.OPT.skalp;}
K.tearChance=tearChance;K.skalpChance=skalpChance;K.helm=helmOf;K.LIMB_EN=LIMB_EN;K.limbsFor=limbsFor;
// Schnapper beim Halten und Zerren; trifft der Wurf, beginnt das Abreißen
function snap(b,V,from,dt){if(V.tornOnce||!human(V)||V.g.dead)return false;b.snapClock=(b.snapClock||0)+dt;if(b.snapClock<TEAR_EVERY)return false;b.snapClock=0;
 const id=tearLimb(b,V,from);if(!id)return false;b.snaps++;if(rr(b)>=tearChance(b,V,id))return false;startTear(b,V,id,from);return true;}
function startTear(b,V,id,from){b.hold=from==='nape'?'nape':'pin';V.tornOnce=true;state(b,'tear',1.7);b.limb=id;b.tears++;b.carry=null;b.tug=0;
 log(b.g.name+' lets go of the throat and sinks its teeth into '+V.g.name+"'s "+LIMB_EN[id]+'.');}
function startScalp(b,V){b.hold=b.mode==='nape'?'nape':'pin';state(b,'scalp',1.9);b.phase=1;b.scalps++;b.flapOn=false;
 log(b.g.name+' works its jaws over '+V.g.name+"'s face"+(helmOf(V)?', under the rim of the helmet':'')+'.');}
// Das Gesicht kommt ab: Hautlappen im Maul, rohes Gesicht mit freien Augäpfeln. Folgen wie eine schwere Kopfwunde (Blutung, Schmerz), keine Sonderregel.
function flay(b,V){if(V.g.flayed||V.g.dead)return;V.g.flayed={by:b.g.name,at:S.battle?.time||0};V.flayedAt=S.battle?.time||0;b.flapOn=true;
 strike(b,V,'bite',b.P.bite*.3*rnd(.9,1.1),'head');const h=V.g.body.head;if(h){h.bleed=(h.bleed||0)+5;try{M.noteInjury?.(V.g,'head','Face torn off',b.g.name,'Teeth');}catch{}}
 const w=groundPoint(V,'head');spray(b,w.x,w.y,6,30,null);for(let i=0;i<5;i++)stain(w.x+rnd(-7,7),w.y+rnd(-3,3),i?rnd(1.2,2.6):4);
 log(b.g.name+' pulls '+V.g.name+"'s face off in one piece, forehead to chin. He is still in there, looking out.");}
function mouthWorld(b){const R=b.fig._R,s=scaleOf(b),f=C.facing(b.fig);if(!R)return {x:b.x+f*30*s,z:20*s};const [x,y]=mouthOf(R,b.P.SH);return {x:b.x+f*x*s,z:-y*s};}

// ---------------------------------------------------------------- Bewegung: der Körper kommt nur so weit voran, wie die Beine laufen (KATZE.step, fig.dist)
const BX=[110,930],BY=[190,605];
function brake(b){const v=b.fig.v||0,hs=Math.sqrt(cl(b.katze.weight/200,.3,2));return v*v/(2*((C.FLINK?240+1.6*v:60+1.2*v))/hs*1.4)*scaleOf(b);}
function head(b,tx,ty,gait,durch){const fig=b.fig,dx=tx-b.x,dy=ty-b.y,d=Math.hypot(dx,dy)||1,want=dx>=0?1:-1;
 fig.back=0;if((fig.bdir||1)<0&&(fig.v||0)>1){C.go(fig,null);return d;}// kommt sie aus dem Rückwärtsgang, hält sie erst an
 if(Math.abs(dx)>12&&want!==C.facing(fig)&&!fig.turn&&!fig.turnWant)C.turn(fig);
 if(fig.turn||fig.turnWant||fig.mode!=='stand'&&!fig.go){C.go(fig,null);if(fig.mode!=='stand'&&!fig.jump)C.pose(fig,'stand');}
 else if(!durch&&d<=brake(b)+2)C.go(fig,null);
 else{const lame=K.lame(b);if(lame>.45&&gait==='gallop')gait='trot';C.go(fig,gait);fig.pace=b.P.pace*(1-.5*lame)*(b.energy<15?.8:1)*(K.OPT.klug&&gait!=='walk'?1.18:1);}
 b.dirx=dx/d;b.diry=dy/d;return d;}
// Rückwärts gehen (KA3b, wie Bär B3c3): Blick bleibt, wo er ist; der Körper geht nach hinten (KATZE a.back). Läuft sie noch vorwärts, hält sie erst an.
function backTo(b,tx,ty,pf=1){const fig=b.fig,dx=tx-b.x,dy=ty-b.y,d=Math.hypot(dx,dy)||1;
 if(fig.turn||fig.turnWant||fig.mode!=='stand'||fig.jump){C.go(fig,null);if(fig.mode!=='stand'&&!fig.jump&&!fig.turn)C.pose(fig,'stand');return d;}
 if((fig.bdir||1)>0&&(fig.v||0)>1){C.go(fig,null);return d;}
 fig.back=1;C.go(fig,'walk');fig.pace=1.4*b.P.pace*pf*(1-.5*K.lame(b));b.dirx=dx/d;b.diry=dy/d;return d;}
function halt(b){const fig=b.fig;C.go(fig,null);if(fig.mode!=='stand'&&!fig.jump&&!fig.turn)C.pose(fig,'stand');}
function faceTo(b,t){const fig=b.fig,want=t.x>=b.x?1:-1;if(want!==C.facing(fig)&&!fig.turn&&!fig.turnWant){C.turn(fig);return false;}return !fig.turn&&!fig.turnWant;}
// Platz vor dem Gegner: die Katze steht seitlich daneben, Pranke und Maul reichen hin
const reachOf=b=>(b.P.SH.L*.5+23)*scaleOf(b);
const inReach=(b,t)=>(t.x-b.x)*C.facing(b.fig)>10&&Math.abs(t.x-b.x)<reachOf(b)+(t.r||14)*.5+8&&Math.abs(t.y-b.y)<22&&!b.fig.turn;
// Klug kämpfen (Rückmeldung Thomas 01.12.2026, Schalter K.OPT.klug, Adresse ?katzeKlug=0): Fluchtziel weg von den Gegnern, aber nie in die Wand.
// Prüft 16 Richtungen: Abstand zur Wand am Ziel, Abstand zu allen Gegnern am Ziel, Weg nicht durch einen Gegner hindurch. back=1: nicht auf den Angreifer zu (Satz rückwärts).
const WAND=b=>Math.min(b.x-BX[0],BX[1]-b.x,(b.y-BY[0])*2,(BY[1]-b.y)*2);
function wegZiel(b,A,len,back){const F=foesOf(b),ax=A?A.x-b.x:0,ay=A?A.y-b.y:0,al=Math.hypot(ax,ay)||1;let best=null,bs=-1e9;
 for(let i=0;i<16;i++){const w=i/16*Math.PI*2,ux=Math.cos(w),uy=Math.sin(w)*.75;if(back&&A&&(ux*ax+uy*ay)/al>-.05)continue;
  const tx=cl(b.x+ux*len,BX[0]+40,BX[1]-40),ty=cl(b.y+uy*len,BY[0]+20,BY[1]-20),got=Math.hypot(tx-b.x,ty-b.y);
  let fd=1e9,thr=0;for(const f of F){fd=Math.min(fd,Math.hypot(f.x-tx,f.y-ty));const vx=f.x-b.x,vy=f.y-b.y,pr=(vx*ux+vy*uy);if(pr>0&&pr<got){const q=Math.hypot(vx-ux*pr,vy-uy*pr);if(q<45)thr+=45-q;}}
  const wall=Math.min(tx-BX[0],BX[1]-tx,(ty-BY[0])*2,(BY[1]-ty)*2);const sc=Math.min(wall,160)*1.2+Math.min(fd,300)*.8+got*.5-thr*4;if(sc>bs){bs=sc;best={x:tx,y:ty,ux,uy,got};}}
 return best||{x:b.x,y:b.y,ux:0,uy:0,got:0};}
function foesOf(b){return (S.battle?.actors||[]).filter(a=>a.team!==b.team&&!a.g.dead&&!a.fled);}
function spot(b,t){const side=b.x<=t.x?-1:1;return {x:cl(t.x+side*(reachOf(b)+(t.r||14)*.2),BX[0],BX[1]),y:t.y+1};}

// ---------------------------------------------------------------- Zielen: Pranke und Maul treffen die Stelle (von Anfang an, wie Bär B3c1)
// Die Trefferstelle am Gegner wird ins Maß des Katzenskeletts umgerechnet (x nach vorn, y nach oben negativ). Der Rumpf lehnt sich so weit,
// dass Vorderpranke bzw. Hals und Kopf hinreichen (hoch: Vorderkörper hebt sich, die Katze steht kurz auf den Hinterbeinen), dann greifen Pranke und Maul den Punkt.
const HY={head:-62,neck:-56,chest:-47,belly:-35,ls:-49,rs:-49,lua:-43,rua:-43,lfa:-35,rfa:-35,lh:-35,rh:-35,lt:-23,rt:-23,lsh:-11,rsh:-11,lf:-2,rf:-2};
// Stelle am Liegenden in Arenakoordinaten: dieselbe Lage wie contactAnchor in sim.js, aber für jedes Körperteil
function groundPoint(V,part){if(V._bgOn&&V.bgP&&!V.bgLeg&&window.GLADI_BODEN)return window.GLADI_BODEN.point(V,part);/* KA3g3: Stelle folgt der Haltung am Boden (gemeinsame Gladiator-Datei, katze-boden.js) */const sc=(V.g.height||180)/180*1.14,face=Math.cos(V.a||0)>=0?1:-1,rot=(V.fallSide||-1)*1.35,xs=part[0]==='l'?-8:part[0]==='r'?8:0,ys=HY[part]??-45;
 return {x:V.x+(12+Math.cos(rot)*xs-Math.sin(rot)*ys)*sc*face,y:V.y+(5+Math.sin(rot)*xs+Math.cos(rot)*ys)*sc};}
function worldPoint(V,part){if(V.dog){const p=DG()?.anchorOf?.(V,PART_MAX[part]?part:CATP[part]||'brust',S.battle?.time||0);if(p)return {x:p.x,y:p.y};}if(V.katze){const w=partWorld(V,catPart(part));return {x:w.x,y:V.y-w.z};}if(V.bear&&BK()){const w=BK().partWorld(V,catPart(part));return {x:w.x,y:V.y-w.z};}part=part||'chest';if(fallen(V))return groundPoint(V,part);try{return M.contactAnchor(V,part);}catch{return {x:V.x,y:V.y-50};}}
function aimPoint(b,V,part){const w=worldPoint(V,part),s=scaleOf(b);return {x:cl((w.x-b.x)*C.facing(b.fig)/s,6,84),y:cl((w.y-b.y)/s,-96,-2)};}
K.aimPoint=aimPoint;K.groundPoint=groundPoint;
const curOf=fig=>fig.pose?.cur||C.poseSet(fig.mode,fig.SH||C.shapeOf(fig.cat));
// Rumpf lehnen: zusätzliche Neigung (p) und Vorschub (hx), damit die Schulter bis auf r an den Punkt T herankommt
function lean(Cc,SH,T,r){const L=SH.L,sy0=Cc.hy-L*Math.sin(Cc.p),up=(sy0-r*.72)-T.y;let p=0;
 if(up>0)p=Math.asin(cl(up/L,0,.66));else if(T.y>sy0+r*.8)p=-.1;
 const sx=Cc.hx+L*Math.cos(Cc.p+p);return {p,hx:cl(T.x-sx-r*.78,-6,13)};}
// Ein Prankenhieb: v 0…1 (Treffer bei .42). Ausholen neben die Schulter, Hieb zum Punkt, die Krallen ziehen nach unten durch, zurück auf den Boden.
const HITV=.42;
function pawStroke(O,Cc,SH,T,v,far,LN){if(v<=0||v>=1)return;const L=SH.L,sx=Cc.hx+LN.hx+L*Math.cos(Cc.p+LN.p),sy=Cc.hy-L*Math.sin(Cc.p+LN.p),wx=Cc.wx-(far?3:0),wy=Cc.wy;
 const W=[sx+6-wx,sy+3-wy,.5],Hh=[T.x-MC*.96-wx,T.y-MC*.28-wy,1.02],F=[Hh[0]-4,Hh[1]+8,.6];let a,c,e;
 if(v<.26){a=[0,0,0];c=W;e=sm(v/.26);}else if(v<HITV){a=W;c=Hh;e=(v-.26)/(HITV-.26);e*=e;}else if(v<.6){a=Hh;c=F;e=sm((v-HITV)/(.6-HITV));}else{a=F;c=[0,0,0];e=sm((v-.6)/.4);}
 const kx=far?'fx':'nx',ky=far?'fy':'ny',ka=far?'fa':'na';O[kx]=lerp(a[0],c[0],e);O[ky]=lerp(a[1],c[1],e);O[ka]=lerp(a[2],c[2],e);if(!far)O.claws=Math.max(O.claws||0,sm((v-.12)/.1)*sm((.75-v)/.1));}
const stay=v=>v<.6?sm(v/.3):sm((1-v)/.4);// wie lange sich der Rumpf lehnt
// Maul zum Punkt: Hals und Kopf zeigen gemeinsam auf T. Die vordere Zahnreihe liegt im Kopf bei (MX,MY) mal Kopfgröße; Hals und Kopf bilden
// zusammen einen starren Arm bis dorthin (Länge reach, um dl nach unten geknickt). Ist der Punkt näher oder weiter, schiebt sich der Rumpf.
const MX=10.5,MY=3.2;
function mouthTo(O,Cc,SH,T,LN,w){const L=SH.L,p=Cc.p+LN.p*w,nbx=Cc.hx+LN.hx*w+L*Math.cos(p)+3*Math.cos(p)-2*Math.sin(p),nby=Cc.hy-L*Math.sin(p)-3*Math.sin(p)-2*Math.cos(p);
 const ax=SH.neck+MX*SH.headS,ay=MY*SH.headS,reach=Math.hypot(ax,ay),dl=Math.atan2(ay,ax),d=Math.hypot(T.x-nbx,T.y-nby),a=cl(Math.atan2(-(T.y-nby),T.x-nbx)+dl,-1.3,1.3);
 O.ne=(O.ne||0)+(a-Cc.ne)*w;O.he=(O.he||0)+(a-Cc.he)*w;O.hx=(O.hx||0)+cl(d-reach,-9,6)*Math.cos(a-dl)*w;}

// Nachführen: einmal das Skelett mit der Überlagerung rechnen (kein Zeichnen) und den Rest des Abstands ausgleichen. So sitzen Maul und Pranke
// auch dann auf der Stelle, wenn Becken oder Bein im Skelett nachgeben. Kostet eine Skelettrechnung je Bild, nur während Biss, Hieb und Würgebiss.
function mouthOf(R,SH){const hs=SH.headS,ch=Math.cos(R.he),sh=Math.sin(R.he);return [R.hcx+(MX*ch+MY*sh)*hs,R.hcy+(-MX*sh+MY*ch)*hs];}
function pawOf(R){const l=R.legs[3];return [l.fx+MC*Math.cos(l.ang),l.fy-MC*Math.sin(l.ang)];}
function refine(b,O,t,w,Tm,Tp){if(w<=.02)return;const fig=b.fig,SH=b.P.SH;fig.over=O;const R=C.rig(fig,t);
 if(Tm){const [x,y]=mouthOf(R,SH),ex=Tm.x-x,ey=Tm.y-y,r=SH.neck+MX*SH.headS,da=cl(-ey/r,-.35,.35)*w;O.hx=(O.hx||0)+cl(ex,-7,7)*w;O.ne=(O.ne||0)+da;O.he=(O.he||0)+da*.5;}
 if(Tp){const [x,y]=pawOf(R);O.nx=(O.nx||0)+cl(Tp.x-x,-8,8)*w;O.ny=(O.ny||0)+cl(Tp.y-y,-8,8)*w;}}
// Aufgerichtet boxen (KA3b): Beide Pranken stehen vor der Brust in Deckung (G), holen nach oben aus (W), schlagen zum Punkt, ziehen die Krallen nach unten durch (F)
// und kehren in die Deckung zurück. v 0…1 je Schlag, Treffer bei .5; e: wie weit die Katze aufgerichtet ist.
const BOXV=[.12,.36],BOXHIT=BOXV.map(v=>v+.25);K.BOXHIT=BOXHIT;
function boxPaw(O,Cc,SH,T,v,far,LN,e){const L=SH.L,ph=Cc.p+LN.p,sx=Cc.hx+LN.hx+L*Math.cos(ph),sy=Cc.hy-L*Math.sin(ph),wx=Cc.wx-(far?3:0),wy=Cc.wy;
 const G=[sx+6-wx,sy+11-wy],W=[G[0]-3,G[1]-9],Hh=[T.x-MC*.96-wx,T.y-MC*.28-wy],F=[Hh[0]-2,Hh[1]+9];let a,c,k;
 if(v<=0||v>=1){a=G;c=G;k=0;}else if(v<.3){a=G;c=W;k=sm(v/.3);}else if(v<.5){a=W;c=Hh;k=((v-.3)/.2)**2;}else if(v<.7){a=Hh;c=F;k=sm((v-.5)/.2);}else{a=F;c=G;k=sm((v-.7)/.3);}
 const x=lerp(a[0],c[0],k)*e,y=lerp(a[1],c[1],k)*e,an=(v>.3&&v<.7?1.05:.7)*e;if(far){O.fx=x;O.fy=y;O.fa=an;}else{O.nx=x;O.ny=y;O.na=an;}}
// ---------------------------------------------------------------- Überlagerte Bewegung je Angriff (Zahlen für KATZE a.over)
const OKEYS=['mus','hx','hy','p','bend','ne','he','ta','tc','nx','ny','na','fx','fy','fa','mouth','lip','tongue','claws','lash','ear','sc','tdx','tdy','ax','ay','z'];
const SEG=[[0,.36],[.32,.68],[.64,1]],RH=[.1,.55];K.RH=RH;// RH: Flugphase beim Satz zurück (KA3f1)
K.FLURRY=SEG.map(s=>s[0]+HITV*(s[1]-s[0]));
function over(b,t){const fig=b.fig,SH=b.P.SH,m=b.mode,u=b.duration?cl(b.clock/b.duration,0,1):0,O={},hr=b.hit>0?b.hit/.3:0;
 if(fig.jump||fig.turn){/* Sprung und Wenden gehören dem Skelett */}
 else if(b.g.dead){const e=sm(b.clock/1.3);O.mouth=.25*e;O.tongue=.3*e;O.ear=-.5*e;}// liegt auf der Seite (Haltung side), Maul halb offen
 else if(m==='threat'&&K.OPT.sprint){const e=sm(u/.08)*sm((1-u)/.12),lg=v=>{const q=(u-v)/.13;return q>0&&q<1?Math.sin(Math.PI*q)*(q<.35?1:1-.4*(q-.35)):0;},l=Math.max(lg(.26),lg(.6)),sl=Math.max(lg(.3),lg(.64)),tr=Math.sin(t*37);
  // KA3f1: tief gestellt, Kopf tief vorn, Muskeln gespannt; zwei Scheinstöße: der Rumpf schnellt über den stehenden Pfoten nach vorn, die nahe Pranke klatscht auf den Boden
  O.hy=4.6*e-1.5*l;O.ne=-.24*e+.06*l;O.he=-.06*e;O.hx=-2.6*e+7*l;O.p=-.03*e;O.lash=1;O.ear=-e;O.lip=e*(.9+.1*tr);O.mouth=(.38+.25*l)*e;O.sc=e;O.mus=.9*e;O.nx=9*sl;O.ny=-7*Math.sin(Math.PI*Math.min(1,sl*1.4));O.na=.6*sl;O.claws=sl;}
 else if(m==='threat'){const e=sm(u/.15)*sm((1-u)/.15),sw=sm((u-.52)/.08)*sm((.8-u)/.14);O.hy=2.4*e;O.ne=-.14*e;O.hx=-2*e;O.lash=e;O.ear=-.9*e;O.lip=.7*e;O.sc=.6*e;O.nx=10*sw;O.ny=-12*sw;O.na=.95*sw;O.claws=sw;}
 else if((m==='swipe'||m==='flurry')&&b.aimPt){const Cc=curOf(fig);
  if(m==='swipe'){const T=b.aimPt,LN=lean(Cc,SH,T,27*SH.leg),w=stay(u);O.p=LN.p*w;O.hx=LN.hx*w;pawStroke(O,Cc,SH,T,u,false,{p:O.p,hx:O.hx});O.ear=-.8*w;O.lip=.6*w;O.mouth=.3*w;O.lash=.7*w;refine(b,O,t,sm((u-.3)/.1)*sm((.47-u)/.04),null,T);}
  else{const A=b.aimPts||[b.aimPt,b.aimPt,b.aimPt],TL={x:(A[0].x+A[1].x+A[2].x)/3,y:Math.min(A[0].y,A[1].y,A[2].y)},LN=lean(Cc,SH,TL,27*SH.leg),w=sm(u/.14)*sm((1-u)/.2);O.p=LN.p*w;O.hx=LN.hx*w;
   SEG.forEach((s,i)=>pawStroke(O,Cc,SH,A[i],(u-s[0])/(s[1]-s[0]),i===1,{p:O.p,hx:O.hx}));O.ear=-.9*w;O.lip=.8*w;O.mouth=.4*w;O.lash=w;}}
 else if(m==='bite'&&b.aimPt){const Cc=curOf(fig),T=b.aimPt,LN=lean(Cc,SH,T,SH.neck+10),w=stay(u),snap=sm((u-.3)/.15)*sm((.62-u)/.14);O.p=LN.p*w;O.hx=LN.hx*w+3*snap;mouthTo(O,Cc,SH,T,LN,w);
  O.mouth=u<.45?.85*sm(u/.3):.16+.1*Math.max(0,1-(u-.45)/.1);O.lip=.7*w;O.ear=-.8*w;{const rw=sm((u-.3)/.13)*sm((.7-u)/.15);refine(b,O,t,rw,T,null);refine(b,O,t,rw,T,null);}if(b.struck&&u<.85)O.he+=.1*Math.sin(t*34)*sm((.85-u)/.15);}
 else if((m==='pin'&&b.phase===1||m==='nape'||m==='rake'||m==='tear'&&b.phase===1||m==='scalp'||(m==='cpin'||m==='join')&&b.phase===1)&&b.aimPt){const Cc=curOf(fig),w=sm(b.clock/.4),W=wrench(b,u,t),T=W?{x:b.aimPt.x-W.back,y:b.aimPt.y-W.up}:b.aimPt,Tc=b.aimPts?.[0]||T,LN=lean(Cc,SH,T,SH.neck+10);if(W)LN.p-=.27*cl((T.y+15)/12,0,1);/* Glied am Boden: vorn tief hinunter */O.p=LN.p*w;O.hx=LN.hx*w;if(W){O.hy=W.brace*2.2;O.p+=W.brace*.05;}mouthTo(O,Cc,SH,T,LN,w);
  O.nx=(Tc.x-1-Cc.wx)*w;O.ny=(Tc.y-MC-Cc.wy)*w;O.na=.2*w;O.claws=w;O.mouth=.28*w;O.lip=.5*w;O.ear=-.7*w;O.lash=.5*w;refine(b,O,t,w,T,Tc);refine(b,O,t,w,T,Tc);const tk=cl(1-(b.clock-(b.tickAt||0))/.3,0,1);O.he+=.07*Math.sin(t*30)*tk*w;O.hx+=1.2*tk*w;
  if(m!=='pin'&&!((m==='cpin'||m==='join')&&!b.cnape)){const Tf=b.aimPts?.[1]||Tc;O.fx=(Tf.x-4-Cc.wx)*w;O.fy=(Tf.y-MC-Cc.wy)*w;O.fa=.2*w;O.he+=-.06*w;}// Nackenbiss: beide Pranken auf dem Rücken
  if(W){O.ne+=W.up*.012;O.he+=W.shake;O.mouth=W.open;O.lip=Math.max(O.lip,W.brace);O.ear=-1*w;O.lash=.8+W.brace*.2;O.tdx=(O.tdx||0)+W.brace*2;}
  if(m==='rake'){const k=sm(u/.15)*sm((1-u)/.15),kick=(Math.sin(TAU*2*cl((u-.1)/.8,0,1)-Math.PI/2)*.5+.5)*k;// zwei Tritte mit beiden Hinterpfoten, Höhepunkt bei u = .3 und .7
   O.hy+=7*k;O.p-=.08*k;O.bend=(O.bend||0)+2*k;O.tdx=(4+16*kick)*k;O.tdy=-(2.5+6*kick)*k;O.ax=(6+12*kick)*k;O.ay=3*k;O.lash=1;O.claws=1;}}
 else if(m==='wrestle'&&b.aimPts){const Cc=curOf(fig),A=b.aimPts,TH={x:(A[0].x+A[1].x)/2,y:Math.min(A[0].y,A[1].y)},LN=lean(Cc,SH,TH,27*SH.leg),e=sm(b.clock/.3)*sm((b.duration-b.clock)/.3),off=b.team?.17:0;
  O.p=Math.max(LN.p,.78-cl((TH.x-40)/40,0,.4))*e;O.hx=LN.hx*e;O.hy=4*e;O.bend=-e;O.ta=.5*e;const L2={p:O.p,hx:O.hx};// KA4a: beide aufgerichtet, Pranken abwechselnd (Treffer bei v = .5)
  for(let i=0;i<2;i++){const q=(b.clock-.3+off+i*.35)/.7;boxPaw(O,Cc,SH,A[i],b.clock>.3&&b.clock<b.duration-.3?q-Math.floor(q):0,i===1,L2,e);}
  O.claws=e;O.ear=-e;O.lip=e;O.mouth=(.45+.25*Math.sin(b.clock*9))*e;O.ne=.2*e;O.lash=e;}
 else if(m==='downed'){const e=sm(b.clock/.4),Hh=b.heldBy&&act(b.heldBy),k=Hh&&b.kickAt!=null?sm((b.clock-b.kickAt)/.12)*(1-sm((b.clock-b.kickAt-.12)/.3)):0;// KA4a: liegt auf der Seite, faucht, tritt nach oben
  O.ear=-e;O.lip=e;O.mouth=(.5+.2*Math.sin(t*11))*e;O.lash=e;O.tdx=6*k;O.tdy=-8*k;O.claws=k;}
 else if(m==='box'&&b.aimPts){const Cc=curOf(fig),A=b.aimPts,TH={x:(A[0].x+A[1].x)/2,y:Math.min(A[0].y,A[1].y)},LN=lean(Cc,SH,TH,27*SH.leg),e=sm(u/.22)*sm((1-u)/.2);
  O.p=Math.max(LN.p,.78-cl((TH.x-40)/40,0,.4))*e;O.hx=LN.hx*e;// weit entfernte Ziele: weniger steil, damit die Pranken hinreichen
  O.hy=4*e;O.bend=-e;O.ta=.5*e;const L2={p:O.p,hx:O.hx};BOXV.forEach((v0,i)=>boxPaw(O,Cc,SH,A[i],(u-v0)/.5,i===1,L2,e));
  O.claws=e;O.ear=-.9*e;O.lip=.9*e;O.mouth=.45*e;O.ne=.2*e;O.lash=e;{const rw=sm((u-BOXHIT[0]+.07)/.05)*sm((BOXHIT[0]+.07-u)/.05);refine(b,O,t,rw,null,A[0]);refine(b,O,t,rw,null,A[0]);}}
 else if(m==='grab'&&b.aimPts){const Cc=curOf(fig),A=b.aimPts,TH={x:(A[0].x+A[1].x)/2,y:Math.min(A[0].y,A[1].y)},LN=lean(Cc,SH,TH,27*SH.leg),e=sm(u/.28)*sm((1-u)/.18),pull=sm((u-.38)/.3)*sm((1-u)/.2);
  O.p=Math.max(LN.p,.45)*e-.12*pull;O.hx=LN.hx*e-4*pull;O.hy=2*e+3*pull;
  A.forEach((T,i)=>{const far=i===1,wx=Cc.wx-(far?3:0),x=(T.x-MC*.96-wx)*e,y=(T.y-MC*.28-Cc.wy)*e;if(far){O.fx=x;O.fy=y;O.fa=.9*e;}else{O.nx=x;O.ny=y;O.na=.9*e;}});
  O.claws=sm((u-.15)/.1);O.ear=-.9*e;O.lip=.9*e;O.mouth=.5*e;O.ne=-.1*pull;O.lash=e;{const rw=sm((u-.2)/.1)*sm((.85-u)/.1);refine(b,O,t,rw,null,A[0]);refine(b,O,t,rw,null,A[0]);}}
 else if(m==='drag'&&b.aimPt){const Cc=curOf(fig),T=b.aimPt,L0=lean(Cc,SH,T,SH.neck+10),LN={p:L0.p*.8,hx:L0.hx*.6},w=sm(b.clock/.35);O.p=LN.p*w;O.hx=LN.hx*w;mouthTo(O,Cc,SH,T,LN,w);refine(b,O,t,w,T,null);
  O.mouth=.3*w;O.lip=.8*w;O.ear=-.8*w;O.hy=1.5*w;O.he+=.05*Math.sin(t*7)*w;O.lash=.6*w;}
 else if(m==='legdrag'&&K.LD)K.LD.over(b,O,t);// KA3g1
 else if(m==='trip'&&K.TR)K.TR.over(b,O,t);// KA14b
 else if(m==='faceleap'&&K.FJ)K.FJ.over(b,O,t);// KA15
 else if(m==='stalk'){const e=sm(b.clock/.5);O.ne=-.12*e;O.he=.06*e;O.ear=-.35*e;O.ta=.25*e;O.tc=.3*e;if(b.phase===1)O.lash=.25+.25*Math.sin(t*2.2);}// tief, Kopf flach voraus, nur die Schwanzspitze zuckt
 else if(m==='feint'&&b.phase>=1){const q=b.clock-b.pc,e=b.phase===1?sm(q/.15):1-sm(q/.4),sl=b.phase===1?sm((q-.15)/.1)*sm((.55-q)/.12):0;
  O.hx=-2.5*e;O.hy=1.5*e;O.ear=-e;O.lip=.95*e;O.mouth=.5*e;O.lash=e;O.ne=-.08*e;O.ny=-9*sl;O.nx=6*sl;O.na=.8*sl;O.claws=sl;}// bremst, faucht, schlägt in die Luft
 else if(m==='dodge'){const e=sm(u/.12)*sm((1-u)/.35),hop=u>.1&&u<.6?Math.sin(Math.PI*(u-.1)/.5):0;O.hx=-5*e;O.p=.1*e;O.ne=.14*e;O.he=.1*e;O.ear=-1;O.lip=e;O.mouth=.6*e;O.z=7*hop*SH.leg;O.lash=e;}
 else if(m==='recoil'&&K.OPT.sprint){const e=sm(u/.1)*(1-sm((u-.55)/.45)),hop=u>RH[0]&&u<RH[1]?Math.sin(Math.PI*(u-RH[0])/(RH[1]-RH[0])):0,ld=u>RH[1]?Math.sin(Math.PI*cl((u-RH[1])/.3,0,1)):0;
  // KA3f1: Satz zurück: geduckt, Kopf eingezogen, Ohren flach, faucht; in der Luft alle Pfoten frei, Landung federt ab
  O.hx=-4*e;O.hy=2.2*e+3*ld;O.p=.08*hop;O.ne=-.2*e;O.he=.14*e;O.ear=-1;O.lip=e;O.mouth=.7*e;O.lash=e;O.mus=e;O.z=8*hop*SH.leg*(b.rcV?b.rcV.h:1);}
 else if(m==='recoil'){const e=sm(u/.2)*(1-sm((u-.45)/.55));O.hx=-4*e;O.p=.06*e;O.ne=.16*e;O.ear=-1;O.lip=e;O.mouth=.75*e;}// zurückgeworfen, Schmerzlaut
 else if(m==='regroup'){const e=b.phase===1?sm((b.clock-b.pc)/.2):0;O.ear=-.8+.5*e;O.lash=.6+.4*e;O.lip=.8*e;O.mouth=.3*e;O.hy=3*e;O.ne=-.18*e;O.mus=.8*e;O.sc=e;}// rennt mit angelegten Ohren, fixiert dann geduckt
 else if(m==='pounce'&&b.phase===0){O.ear=.3;}
 // Treffer (KA3b, wie Bär B3c3): zuckt an der getroffenen Stelle (e), dann schnellt der Kopf zum Angreifer (s); bei schweren Treffern Schmerzlaut
 if(K.OPT.wirbel&&(m==='swipe'||m==='flurry')){const hs=m==='swipe'?[HITV]:K.FLURRY;let im=0;for(const h of hs){const q=(u-h-.01)/.2;if(q>0&&q<1)im=Math.max(im,Math.sin(Math.PI*q));}O.hx=(O.hx||0)+5*im;O.hy=(O.hy||0)+1.6*im;O.mouth=Math.max(O.mouth||0,.55*im);O.ear=Math.min(O.ear||0,-im);O.lash=1;}// Tatzenwirbel: Schultern und Kopf werfen sich in jeden Hieb
 if(K.OPT.wirbel&&b.slamT!=null&&!fig.jump){const q=(t-b.slamT)/.4;if(q>=0&&q<1){const e=(1-q)*(1-q);O.hy=(O.hy||0)+5*e;O.he=(O.he||0)+.12*e*Math.sin(q*40);O.mouth=Math.max(O.mouth||0,.7*e);O.claws=Math.max(O.claws||0,e);}}// Wuchtsprung: Aufprall federt durch den ganzen Körper
 const fl=K.OPT.reakt&&b.fl&&!b.g.dead&&!fig.jump?b.fl:null,ad=(k,v)=>{O[k]=(O[k]||0)+v;};
 if(fl){const q=(t-fl.t)/.55;if(q>=1||q<0)b.fl=null;else{const free=['approach','stalk','feint','recoil','dodge','flee'].includes(m),kl=free?1:HOLD.includes(m)?.15:.35;// mitten im eigenen Angriff nur ein kleines Zucken: Pranke und Maul bleiben am Ziel
   const e=Math.sin(Math.PI*.5*Math.min(1,q/.3))*(1-sm((q-.3)/.7))*fl.w*kl,s=fl.front&&free?sm((q-.2)/.25)*(1-sm((q-.65)/.35))*fl.w:0,g=Math.max(e,s),p=fl.part;
   if(p==='kopf'){ad('he',.3*e);ad('ne',.12*e);ad('hx',-2.5*e);}else if(p==='hals'){ad('ne',-.22*e);ad('he',.18*e);ad('hx',-2*e);}
   else if(p==='brust'){ad('hx',-3*e);ad('p',.07*e);ad('bend',1.2*e);}else if(p==='vl'){ad('hx',-1.5*e);ad('p',.04*e);if(!(fig.v>2)&&free){ad('ny',-5*e);ad('nx',-3*e);}}
   else if(p==='bauch'){ad('bend',2.4*e);ad('hy',-1.2*e);}else{ad('hy',2.6*e);ad('p',.07*e);}
   O.ear=Math.max(-1,(O.ear||0)-.9*g);if(fl.roar){O.mouth=Math.max(O.mouth||0,.7*g);O.lip=Math.max(O.lip||0,g);}if(s>0){ad('ne',.1*s);ad('he',-.12*s);ad('hx',2*s);}}}
 else if(hr>0&&!b.g.dead&&!fig.jump&&!K.OPT.reakt){O.hy=(O.hy||0)+1.1*hr;O.ear=(O.ear||0)-hr;O.lip=Math.max(O.lip||0,.7*hr);O.mouth=Math.max(O.mouth||0,.25*hr);}
 // Lahmen (KA3b, wie Bär B3c3): Tritt die kranke Vorderpranke auf, geht der Kopf hoch (die Katze nimmt Last von ihr); lahmt sie hinten, sackt die Kruppe weg.
 // Im Stand hält sie die kranke Vorderpranke angehoben. Die Pfoten bleiben dabei stehen (nur Rumpf, Hals und Kopf bewegen sich).
 const lv=lameOf(b,'vl'),lh=lameOf(b,'hl');if((lv>0||lh>0)&&!b.g.dead&&fig.mode==='stand'&&!fig.turn&&!fig.jump){const G=C.GAITS.walk,c=fig.cyc||0,gs=fig.gs||0,st=i=>{const v=((c+G.off[i])%1+1)%1;return v<G.duty?Math.sin(Math.PI*v/G.duty):0;},sv=st(3),sh=st(2);
  ad('ne',.24*lv*gs*sv);ad('he',-.1*lv*gs*sv);ad('p',.05*lv*gs*sv-.06*lh*gs*sh);ad('hy',1.8*lh*gs*sh);
  if(lv>.5&&gs<.2&&['approach','threat','stalk','feint'].includes(m)&&!(O.ny<0))ad('ny',-5*(lv-.5)*(1-gs*5));}
 const pv=b.Oprev,w=pv?sm(b.clock/.18):1;if(w<1)for(const k of OKEYS){const a=pv[k]||0,c=O[k]||0;if(a||c)O[k]=a+(c-a)*w;}
 b.Ocur=O;fig.over=O;}

// ---------------------------------------------------------------- Ein Schritt der Katze
function foes(b){return S.battle.actors.filter(a=>a.team!==b.team&&!a.g.dead&&!a.surrendered&&!(a.katze&&a.fled)&&!(a.dog&&DG().out(a)));}
function chooseTarget(b){const L=foes(b);if(!L.length)return null;
 if(K.OPT.hunde&&S.battle.hasDogs){const h=hangers(b).sort((p,q)=>dist(p,b)-dist(q,b))[0];if(h)return h;}// KA4b: der Hund, der an ihr hängt, zuerst
 if(pride(b)){const r=prideTarget(b,L);if(r)return r;}
 const g=b.grudge&&L.find(a=>a.id===b.grudge);if(g&&dist(g,b)<260)return g;
 const up=L.filter(a=>a.katze||!(a.down&&M.health(a.g)<25));
 return (up.length?up:L).sort((p,q)=>dist(p,b)-dist(q,b))[0];}
// Sprungfenster in Bildpunkten: von der kürzesten Sprungweite bis zur vollen (KATZE.leapRange); die Vorderpfoten landen WX vor der Körpermitte
const WXof=b=>b.P.SH.L*.5+1.2,leapMax=b=>(b.P.leap/b.P.sz-2+WXof(b))*scaleOf(b),leapMin=b=>(34+WXof(b))*scaleOf(b);
K.leapMax=leapMax;K.leapMin=leapMin;
// Wie schnell der Gegner auf die Katze zukommt (Bildpunkte je Sekunde) und wie lange Ducken und Wackeln bis zum Absprung dauern
const closing=(b,T)=>{const dx=T.x-b.x,dy=T.y-b.y,d=Math.hypot(dx,dy)||1;return cl(-((b.tvx||0)*dx+(b.tvy||0)*dy)/d,0,220);},PREP=2,FLY=1.15;const prep=()=>K.OPT.flink?1:PREP;// flink: Ducken und Absprung dauern nur noch rund eine halbe Sekunde
// Plan vor dem Angriff (KA3b): Anschleichen und Umkreisen aus der Ferne, Scheinangriff aus mittlerer Entfernung; selten, vorläufig (KA25)
function planOf(b,T,d){const w=b.wantPlan;b.wantPlan=null;if(w)return w;
 if(pride(b)&&K.OPT.sprung&&b.flanks<2&&d>leapMin(b)+60&&mates(b).some(m=>isLion(m)&&m.tvId===T.id&&dist(m,T)<d)&&Math.random()<.75){b.flanks++;return 'stalk';}// KA4a Rudel: ein anderer Löwe ist näher dran, dieser geht außen herum nach hintenif(b.energy<40||K.lame(b)>.3)return null;
 if(K.OPT.sprung&&d>240&&b.stalks<1&&Math.random()<.35)return 'stalk';if(d>120&&d<560&&b.feints<2&&Math.random()<.25)return 'feint';return null;}
const safePart=(T,p)=>T.g.body[p]?.missing?'chest':p;
function startAttack(b,T,kind){if(kind==='legdrag'){if(K.LD&&human(T)&&!fallen(T))K.LD.start(b,T);else kind='bite';if(b.mode==='legdrag')return;}b.energy-=kind==='flurry'||kind==='box'||kind==='grab'?9:5;
 if(kind==='box'){b.parts=[pick([['head',.5],['ls',.25],['rs',.25]]),pick([['head',.35],['chest',.25],['ls',.2],['rs',.2]])].map(p=>safePart(T,p));state(b,'box',1.5);b.aimPts=b.parts.map(p=>aimPoint(b,T,p));b.aimPt=b.aimPts[0];b.boxes++;}
 else if(kind==='grab'){b.parts=['ls','rs'].map(p=>safePart(T,p));state(b,'grab',1.6);b.aimPts=b.parts.map(p=>aimPoint(b,T,p));b.aimPt=b.aimPts[0];b.grabs++;b.grabbed=null;b.pulled=false;}
 else if(kind==='flurry'){b.parts=T.katze||T.dog?[pick(C_SWIPE),pick(C_SWIPE),pick(C_SWIPE)]:[humanPart(T,'swipe'),humanPart(T,'swipe'),humanPart(T,'swipe')];state(b,'flurry',1.25);b.aimPts=b.parts.map(p=>aimPoint(b,T,human(T)||T.katze||T.dog?p:null));b.aimPt=b.aimPts[0];}
 else{b.part=human(T)?(skullBite(b,kind)&&!T.g.body.head?.missing&&Math.random()<.4?'head':humanPart(T,kind)):T.katze?pick(kind==='bite'?C_BITE:C_SWIPE):T.dog?pick(kind==='bite'?D_BITE:D_SWIPE):null;state(b,kind,kind==='bite'?.85:.78);b.aimPt=aimPoint(b,T,b.part);}b.targetId=T.id;}
// ---------------------------------------------------------------- KA4a: Katze gegen Katze und Rudel
// Echtes Verhalten: Rivalen richten sich voreinander auf und schlagen mit beiden Pranken nach Kopf und Hals, beißen in den Hals (die Mähne fängt
// viel ab), wer umgeworfen wird, liegt auf der Seite und tritt mit den Hinterläufen nach oben; der Verlierer flieht meist (K.OPT.rival: Treffer
// von Katzen kosten mehr Mut). Löwen jagen gemeinsam: alle gehen auf dieselbe Beute, einer von vorn, die anderen außen herum; hält einer die Beute,
// wehren die anderen die Helfer ab oder packen die Beute an den Beinen. Werte vorläufig (KA25).
const isLion=b=>b.P.bauart==='A'||/lion/.test(b.katze.breed||'');
const mates=b=>S.battle.actors.filter(a=>a!==b&&a.katze&&a.team===b.team&&!a.g.dead&&!a.fled);
const pride=b=>!!K.OPT.rudel&&isLion(b)&&mates(b).some(isLion);K.pride=pride;
function holderOf(b,V){return mates(b).find(m=>(HOLD.includes(m.mode)||m.mode==='cpin')&&m.victim===V.id);}
function prideTarget(b,L){
 for(const m of mates(b)){if(!isLion(m)||!(HOLD.includes(m.mode)||m.mode==='cpin'))continue;const V=act(m.victim);if(!V||V.g.dead)continue;
  const Hs=L.filter(a=>a!==V&&!fallen(a)&&!a.down&&!(a.katze&&a.mode==='downed')&&dist(a,V)<230);
  if(Hs.length){const h=Hs.find(a=>a.id===b.guardId)||Hs.sort((p,q)=>dist(p,V)-dist(q,V))[0];/* bleibt bei dem Helfer, den es schon abwehrt */if(b.guardId!==h.id){b.guardId=h.id;b.guards++;log(b.g.name+' turns on '+h.g.name+', who was coming to help. Lions share the work.');}return h;}
  if(dist(b,V)<520)return V;}
 const tg=mates(b).filter(isLion).map(m=>act(m.tvId)).filter(a=>a&&L.includes(a));// sonst die Beute des nächsten Rudelgefährten
 return tg.length?tg.sort((p,q)=>dist(p,b)-dist(q,b))[0]:null;}
function canWrestle(b,T,any){if(!T||!T.katze||T.g.dead||b.g.dead||T.fig.jump||T.fig.turn||b.fig.jump||T.heldBy)return false;if(K.OPT.flink&&((T.fig.v||0)>60||(b.fig.v||0)>60||T.mode==='recoil'||b.mode==='recoil'))return false;// flink: nicht aus vollem Lauf oder Zurückweichen heraus aufrichten
 if(!['approach','threat','stalk','feint','recoil'].includes(T.mode)&&!(any&&T.mode==='dodge'))return false;
 const dx=T.x-b.x;return Math.abs(dx)<reachOf(b)+reachOf(T)+(any?40:20)&&Math.abs(T.y-b.y)<34&&C.facing(T.fig)===(dx<=0?1:-1)&&C.facing(b.fig)===(dx>=0?1:-1);}
function startWrestle(b,T){const dur=rnd(2,3.4);for(const [x,y] of [[b,T],[T,b]]){releaseVictim(x);if(x.fig.mode!=='stand')C.pose(x.fig,'stand');state(x,'wrestle',dur);x.partner=y.id;x.inClinch=true;x.targetId=y.id;}
 b.wrestles++;b.energy-=6;T.energy-=6;log(b.g.name+' and '+T.g.name+' rear up chest to chest and go at each other with both paws.');}
const pw=x=>x.P.mass*(.5+cl(x.energy,0,100)/200)*(.4+.6*K.health(x)/100)*rnd(.7,1.3);
function knockCat(V,by){const fg=V.fig;if(fg.jump){fg.jump=null;fg.mode='stand';fg.pose=null;}releaseVictim(V);V.inClinch=false;V.partner=null;state(V,'downed',rnd(2.5,3.5));V.heldBy=by.id;C.go(fg,null);C.pose(fg,'side');V.downs++;}
function resolveWrestle(a,c){const A=pw(a),B=pw(c),win=A>=B?a:c,lose=win===a?c:a;a.inClinch=c.inClinch=false;
 if(Math.random()<cl(.35+.4*(Math.max(A,B)/Math.max(1,Math.min(A,B))-1),.2,.8)){knockCat(lose,win);win.victim=lose.id;win.partner=null;state(win,'cpin');win.cnape=Math.random()<.3;log(win.g.name+' throws '+lose.g.name+' over onto its side and goes for the throat.');}
 else{for(const [x,y] of [[a,c],[c,a]]){x.partner=null;x.from=y.id;state(x,'recoil',.6);x.cool=rnd(.5,1);}log(a.g.name+' and '+c.g.name+' break apart, both bleeding, neither convinced.');}}
function stepWrestle(b,dt,t){const W=act(b.partner),P=b.P;
 if(!W||W.g.dead||(W.bear?W.mode!=='kring'||W.kring!==b.id:W.mode!=='wrestle'||W.partner!==b.id)){if(W?.bear&&W.kring===b.id)ringEnd(W);b.inClinch=false;b.partner=null;state(b,'approach');b.cool=.4;return;}
 C.go(b.fig,null);faceTo(b,W);b.aimPts=W.bear?[aimPoint(b,W,'brust'),aimPoint(b,W,'vl')]:[aimPoint(b,W,'kopf'),aimPoint(b,W,'hals')];// KA4c: Kopf und Hals des aufgerichteten Bären erreicht sie nicht, sie schlägt nach Brust und Schulterb.aimPt=b.aimPts[0];
 // zwei Pranken abwechselnd, je 0,7 s ein Schlag, Treffer in der Mitte des Schlags (wie das Bild in over)
 const off=b.team?.17:0;for(let i=0;i<2;i++){const q=(b.clock-.3+off+i*.35)/.7,q0=(b.clock-dt-.3+off+i*.35)/.7;
  if(b.clock>.3&&b.clock<b.duration-.3&&Math.floor(q-.5)>Math.floor(q0-.5)&&dist(b,W)<reachOf(b)+(W.bear?60*W.P.sz:reachOf(W))+40){if(i===0)b.chk={kind:'box',T:b.aimPts[0]};strike(b,W,'swipe',P.swipe*.4*rnd(.85,1.15),W.bear?(i?'vl':'brust'):i?pick(C_BITE.slice(0,2)):pick(C_SWIPE));b.energy-=1.2;if(b.g.dead||W.g.dead)return;}}
 if(b.clock>=b.duration&&W.bear){resolveRing(b,W);return;}
 if(b.clock>=b.duration&&(b.id<W.id||b.clock>b.duration+.4))resolveWrestle(b,W);}
// Landung auf einer Katze: reißt sie auf die Seite (schwerer, von hinten: eher) oder beide richten sich auf und ringen
function catLanding(b,T){b.landed++;const p=cl(.3+.35*(b.P.mass/Math.max(1,T.P.mass)-1)+(b.fromBehind?.3:0),.15,.9);
 if(!T.fig.jump&&Math.random()<p){knockCat(T,b);b.victim=T.id;b.afterLand=true;log(b.g.name+' lands on '+T.g.name+' and rolls it over onto its side.');}
 else{b.wrestleAfter=T.id;log(b.g.name+' crashes into '+T.g.name+'. It stays on its feet and rears up to meet it.');}}
const rivalDone=(b,t)=>b.catHitAt!=null&&t-b.catHitAt<4&&K.health(b)<b.giveUp*K.OPT.rival;// KA4a: gegen Katzen gibt sie auf, bevor sie stirbt
function standUp(b){delete b.heldBy;delete b.joinedBy;C.pose(b.fig,'stand');if(b.morale<30||rivalDone(b,S.battle?.time||0)){state(b,'flee',7);log(b.g.name+' scrambles up and runs. It knows when it has lost.');}else{state(b,'approach');b.cool=.3;}}
function stepDowned(b,dt,t){const P=b.P;C.go(b.fig,null);let Hh=b.heldBy&&act(b.heldBy);
 if(Hh&&(Hh.g.dead||Hh.victim!==b.id||!(CHOLD.includes(Hh.mode)||Hh.mode==='pounce'))){delete b.heldBy;Hh=null;b.duration=Math.min(b.duration,b.clock+.4);}
 if(b.fig.mode!=='side'&&!b.fig.want)C.pose(b.fig,'side');
 if(Hh){b.duration=Math.max(b.duration,b.clock+.5);
  if(Hh.mode==='cpin'&&Hh.phase===1&&b.energy>8){// tritt mit beiden Hinterläufen nach dem Bauch des Halters und versucht, sich herauszuwinden
   if(b.clock-(b.kickAt??-9)>=.6){b.kickAt=b.clock;b.kicks++;b.energy-=2;b.chk=null;strike(b,Hh,'swipe',P.swipe*.35*rnd(.85,1.15),'bauch');if(b.g.dead||Hh.g.dead)return;}
   const jn=b.joinedBy&&act(b.joinedBy),pe=cl(.22*(P.mass/Math.max(1,Hh.P.mass))*(.4+b.energy/100)*(.5+P.wild),.03,.45)*(jn&&jn.mode==='join'?.5:1);
   if(Math.random()<pe*dt){b.escapes++;releaseVictim(Hh);Hh.from=b.id;state(Hh,'recoil',.6);log(b.g.name+' twists free from under '+Hh.g.name+'.');standUp(b);}}}
 else{const Hd=K.OPT.hunde&&S.battle.hasDogs?hangers(b):[];// KA4b: von der Meute umgerissen: tritt mit den Hinterläufen nach den Hunden
  if(Hd.length&&b.energy>6&&b.clock-(b.kickAt??-9)>=.6){b.kickAt=b.clock;b.kicks++;b.energy-=2;strike(b,Hd[0],'swipe',P.swipe*.45*rnd(.85,1.15),'bauch');if(b.g.dead)return;}
  if(b.clock>=b.duration)standUp(b);}}
// Halten einer liegenden Katze (cpin) oder Mitpacken an den Beinen der Beute eines Rudelgefährten (join); Pranke auf der Brust, Maul an Hals bzw. Bein
function stepCHold(b,V,dt,t){const P=b.P,fig=b.fig,s=scaleOf(b),m=b.mode,cat=V&&V.katze;
 const end=(c=.4)=>{releaseVictim(b);state(b,'approach');b.cool=c;};
 if(!V||V.g.dead){end(.6);return;}
 if(m==='cpin'&&!(cat&&V.mode==='downed'&&V.heldBy===b.id)){end(.3);return;}
 if(m==='join'){const Hm=holderOf(b,V),hp=foes(b).some(a=>a!==V&&!fallen(a)&&!a.down&&!(a.katze&&a.mode==='downed')&&dist(a,V)<230);// kommen Helfer, lässt es die Beine los und wehrt sie ab
  if(!Hm||hp||!(cat?V.mode==='downed':fallen(V))||b.clock>7){end(.5);return;}if(cat)V.joinedBy=b.id;}
 const part=m==='join'?b.legPart||'hl':'hals',gp=cat?partWorld(V,part):groundPoint(V,part);
 if(b.phase===0){const f=m==='join'?(b.x<=gp.x?1:-1):holdFace(b,gp,cat?partWorld(V,'kopf'):groundPoint(V,'head')),mr=(P.SH.L*.5+P.SH.neck*.7+7)*s,x=cl(gp.x-f*mr,BX[0],BX[1]),y=cl(V.y+(m==='join'?-14:3),BY[0],BY[1]),dd=head(b,x,y,m!=='join'&&K.OPT.kehle&&Math.abs(x-b.x)>45?'trot':'walk');
  if(dd<8){halt(b);if(faceTo(b,gp)&&f===C.facing(fig)&&!fig.turn&&(fig.v||0)<2&&fig.mode==='stand'){b.phase=1;b.clock=0;b.tickAt=-9;b.interrupt=0;
    if(m==='cpin'){b.cpins++;b.pins++;log(b.g.name+(b.cnape?' pins '+V.g.name+' down and sinks its fangs into the nape.':' stands over '+V.g.name+' and takes it by the throat.'));}
    else{b.joins++;log(b.g.name+' joins in and takes '+V.g.name+' by the '+(cat?'hind leg':'leg')+'. Lions do not take turns.');}}}
  if(b.clock>5)end(.3);return;}
 halt(b);b.aimPt=aimPoint(b,V,part);const bp=cat?'brust':m==='join'?'belly':'chest';b.aimPts=[aimPoint(b,V,bp),aimPoint(b,V,cat?'bauch':'belly')];
 if(b.clock-(b.tickAt<0?-.2:b.tickAt)>=(m==='join'?.6:.5)){b.tickAt=b.clock;b.energy-=1;b.chk={kind:'pin',T:b.aimPt};
  if(m==='join')strike(b,V,'bite',P.bite*.45*rnd(.85,1.15),cat?'hl':part);else strike(b,V,b.cnape?'nape':'choke',(b.cnape?P.bite*.42:P.choke)*rnd(.85,1.15),'hals');}}

// ---------------------------------------------------------------- KA4b: Katze gegen Hund (Schalter K.OPT.hunde, Adresse ?katzeHunde=0)
// Echtes Verhalten (Saufänger und Hetzhunde an Großkatzen): Hunde greifen von hinten an Keulen, Hinterläufen und Flanke an, von vorn an Kehle,
// Nacken und Vorderläufen. Die Katze schlägt mit der Pranke nach dem Kopf des Hundes oder beißt ihm in den Nacken; hängt er hinten, wirbelt sie herum.
// Eine Meute zermürbt die Katze (Mut sinkt je weiterem hängendem Hund) und kann eine leichte Katze auf die Seite reißen; von dort tritt sie mit den
// Hinterläufen. hund.js bleibt unverändert: sein Bisspunkt kommt über M.contactAnchor, sein Umreißen über M.knockdown. Werte vorläufig (KA25).
const D_SWIPE=[['kopf',.4],['hals',.2],['brust',.25],['vl',.15]],D_BITE=[['hals',.55],['kopf',.2],['brust',.15],['vl',.1]];
const LIMBS=['lua','rua','lfa','rfa','lh','rh','lt','rt','lsh','rsh','lf','rf'];
const hangers=b=>S.battle?S.battle.actors.filter(a=>a.dog&&!a.g.dead&&a.mode==='grip'&&a.victim===b.id):[];K.hangers=hangers;
// Biss in Arm oder Bein: in den Lauf auf der Seite, an der der Hund steht (vorn Vorderpranke, hinten Hinterlauf), gemerkt für die Dauer des Griffs
function dogPart(v,part,d){if(!LIMBS.includes(part))return HPART[part]||null;if(!d||!v.fig)return HPART[part];const k=d._bp;if(d.victim===v.id&&k&&k.v===v.id&&k.p===part)return k.b;
 const bp=(d.x-v.x)*C.facing(v.fig)>0?'vl':'hl';if(d.victim===v.id)d._bp={v:v.id,p:part,b:bp};return bp;}
K.dogPart=dogPart;
const baseAnchor=M.contactAnchor;M.contactAnchor=function(v,part){if(!v?.katze||!K.OPT.hunde||!v.fig?._R||!S.battle)return baseAnchor.apply(this,arguments);
 const L=S.battle.actors,q0=K.asking;// der Hund, der gerade rechnet (zwei Hunde können dieselbe Stelle am Menschen meinen, aber an verschiedenen Läufen hängen)
 let d=q0&&q0.dog&&(q0.victim===v.id||q0.target===v.id)?q0:L.find(a=>a.dog&&a.victim===v.id&&a.gripPart===part);if(!d){let best=1e9;for(const a of L)if(a.dog&&!a.g.dead){const q=dist(a,v);if(q<best){best=q;d=a;}}}
 const w=partWorld(v,dogPart(v,part,d)||'brust');return {x:w.x,y:w.y-w.z};};
// Umreißen durch Hunde (hund.js ruft M.knockdown wie am Menschen): nie „gefallen“ wie ein Mensch; die Meute reißt eine Katze nur dann auf die Seite,
// wenn die hängenden Hunde zusammen mehr als rund 60 % ihres Gewichts wiegen
const baseKnock=M.knockdown;M.knockdown=function(t){if(t?.katze){if(K.OPT.hunde)packDown(t);return false;}return baseKnock.apply(this,arguments);};
function packDown(V){if(V.g.dead||V.fig.jump||['downed','flee','gone','wrestle'].includes(V.mode))return;const H=hangers(V),r=H.reduce((n,d)=>n+d.dog.weight,0)/Math.max(1,V.katze.weight);
 if(r<.6||Math.random()>cl((r-.5)*.9,0,.85))return;releaseVictim(V);V.inClinch=false;V.partner=null;state(V,'downed',rnd(1.8,2.8));C.go(V.fig,null);C.pose(V.fig,'side');V.downs++;V.dogDowns++;
 log((H.length>1?'The pack':H[0].g.name)+' drags '+V.g.name+' over onto its side. It fights on from its back.');}
// Die Katze trifft einen Hund: Hieb, Biss, Wucht; ein hängender Hund lässt meist los und fliegt zurück (je schwerer die Katze, desto sicherer)
function hitDog(b,t,kind,dmg,at){const D=DG();if(!D||t.g.dead)return false;const grip=t.mode==='grip'&&t.victim===b.id;
 if(!t.down&&!grip&&Math.random()<(t.P.evade||.2)*(kind==='ram'?.6:.8)){D.state(t,'evade',.35);t.escapeAngle=M.angle(b,t);return false;}
 const dead0=t.g.dead,part=PART_MAX[at]?at:pick(CAT_AT);D.hurt(t,part,dmg*2.2*K.OPT.schaden*(fury(b)?1.15:1),kind==='bite'||kind==='choke'||kind==='nape'?'bite':kind==='ram'?'crush':'tear',b);b.hits++;
 if(kind==='bite')b.fig.mouthBlood=Math.min(1,(b.fig.mouthBlood||0)+.15);
 if(grip&&!t.g.dead&&K.OPT.hunde){const q=b.katze.weight/Math.max(1,t.dog.weight);if(Math.random()<cl(.35+.2*q,.3,.95)){D.release(t);D.state(t,'backoff',.6);t.kbx=(t.kbx||0)+(t.x>=b.x?1:-1)*(50+25*cl(q,0,3));t.kby=(t.kby||0)+rnd(-20,20);b.swats++;{const bw=b.wounds.filter(w=>w.kind==='bite').pop();fangShot(b,t,bw?.part||'hl',0,{how:'swat',wound:bw||null});}
   log(kind==='bite'?b.g.name+' snaps round and bites '+t.g.name+' off its leg.':b.g.name+' swats '+t.g.name+' off with one paw.');}
  else if(Math.random()<.4)log(t.g.name+' takes the blow and hangs on.');}
 if(!dead0&&t.g.dead){b.kills++;log(b.g.name+' kills '+t.g.name+'. The rest of the pack reconsiders, briefly.');}return true;}
// Hängt ein Hund an ihr: vorn sofort Hieb oder Biss nach ihm (ohne sich erst hinzustellen), hinten herumwirbeln
function dogTurn(b,t){if(!K.OPT.hunde||!S.battle.hasDogs||b.cool>0||b.fig.jump||b.fig.turn||b.fig.turnWant)return false;const H=hangers(b);if(!H.length)return false;
 const f=C.facing(b.fig),front=H.filter(d=>(d.x-b.x)*f>4).sort((p,q)=>dist(p,b)-dist(q,b))[0];halt(b);
 if(front){b.energy-=4;startAttack(b,front,Math.random()<(b.P.skulls>=3?.4:.25)?'bite':'swipe');b.swatAt=t;return true;}
 if(t-(b.whirlAt??-9)<1.4)return false;b.whirlAt=t;state(b,'whirl',1.5);b.whirlDogs=H.map(d=>d.id);b.whirls++;b.energy-=4;C.turn(b.fig);C.express(b.fig,'snarl',t);return true;}
// Ende des Herumwirbelns: jeder Hund, der hinten hängt, fliegt mit einer Chance aus dem Gewichtsverhältnis ab
function whirlEnd(b){const D=DG();
 // wer schon während der Drehung den Griff verloren hat, ist abgeschüttelt
 for(const id of b.whirlDogs||[]){const d=act(id);if(d&&!d.g.dead&&!(d.mode==='grip'&&d.victim===b.id)){d.kbx=(d.kbx||0)+(d.x>=b.x?1:-1)*60;b.shaken++;log(b.g.name+' whips round and shakes '+d.g.name+' loose.');}}b.whirlDogs=null;
 for(const d of hangers(b)){const q=b.katze.weight/Math.max(1,d.dog.weight),p=cl(.25+.12*q,.2,.8)*(b.energy<20?.6:1);
 if(Math.random()<p){D.release(d);D.state(d,'backoff',.7);d.kbx=(d.kbx||0)+(d.x>=b.x?1:-1)*(70+20*cl(q,0,3));b.shaken++;strike(b,d,'swipe',b.P.swipe*.3*rnd(.85,1.15),'brust');log(b.g.name+' whips round and flings '+d.g.name+' off like a wet rag.');}
 else log(b.g.name+' whips round. '+d.g.name+' swings with it and does not let go.');}}
// Meute: jeder weitere hängende Hund kostet Mut (der Mut der Sorte bremst)
function packMorale(b,dt){if(!K.OPT.hunde||!S.battle.hasDogs)return;const n=hangers(b).length;if(n>=2)b.morale=Math.max(0,b.morale-dt*(n-1)*3*(1.3-b.P.mut));}
// Landung auf einem Hund: drückt ihn zu Boden, die Katze setzt sofort nach
function dogLanding(b,T){b.landed++;const D=DG();if(T.mode==='grip')D.release(T);T.down=true;D.state(T,'down',rnd(1,1.6));if(K.OPT.ka26c){const f=C.facing(b.fig),dd=Math.cos(T.a||0)>=0?1:-1,hl=38*Math.cbrt((T.dog?.weight||60)/75),mx=mouthWorld(b).x+f*3;T.x=cl(mx-dd*hl,BX[0],BX[1]);T.y=cl(Math.min(T.y,b.y-5),BY[0],BY[1]);b.onDog=T.id;b.onDogUntil=S.battle.time+1.6;}/* KA26c: der Hund liegt unter ihr, sein Hals unter ihrem Maul */b.grudge=T.id;b.cool=0;log(b.g.name+' lands on '+T.g.name+' and flattens it into the sand.');}
// Hundezeilen (Deutsch in hund.js) im Kampfbericht englisch; Unbekanntes fällt weg
const PDOG={kopf:'head',hals:'throat',brust:'chest',bauch:'flank',vl:'foreleg',hl:'hind leg'};
function gripLine(b,m){const L=b.actors,d=L.find(a=>a.dog&&a.g.name===m[1]),v=L.find(a=>a.g.name===m[2]);let part='';
 if(d&&v?.katze)part=PART_EN[dogPart(v,d.gripPart,d)||'brust'];else if(d&&v?.dog)part=PDOG[d.gripPart]||'neck';else part={neck:'throat',head:'face',chest:'chest',lt:'thigh',rt:'thigh',lsh:'leg',rsh:'leg'}[d?.gripPart]||'arm';
 return m[1]+' sinks its teeth into '+m[2]+"'s "+part+' and hangs on.';}
const EN=[[/^(.+?) verbeißt sich .* von (.+)!$/,gripLine],[/^(.+?) tötet (.+?)\. \(.*\)$/,'$1 kills $2.'],[/^(.+?) verblutet im Sand\.$/,'$1 bleeds out in the sand.'],[/^(.+?) beißt sich in den Liegenden\.$/,'$1 tears into the fallen.'],
 [/^(.+?) klemmt die Rute ein und flieht!$/,'$1 tucks its tail and runs.'],[/^(.+?) nimmt Anlauf\.$/,'$1 takes a run-up.'],[/^(.+?) prallt gegen (.+?), der Mann hält stand\.$/,'$1 bounces off $2, who does not budge.'],
 [/^(.+?) reißt (.+?) am Bein von den Füßen!$/,'$1 pulls $2 off its feet by the leg!'],[/^(.+?) reißt (.+?) von den Beinen\.$/,'$1 knocks $2 off its legs.'],[/^(.+?) reißt sich aus dem Netz\.$/,'$1 tears free of the net.'],
 [/^(.+?) reißt sich von (.+?) los\.$/,'$1 wrenches free of $2.'],[/^(.+?) springt (.+?) im falschen Moment an und reißt ihn um!$/,'$1 hits $2 at the wrong moment and bowls it over!'],[/^(.+?) springt (.+?) an und wirft ihn um!$/,'$1 leaps at $2 and knocks it over!'],
 [/^(.+?) stürmt los\.$/,'$1 charges.'],[/^(.+?) verheddert sich im Netz\.$/,'$1 gets tangled in the net.'],[/^(.+?) verliert den Griff\.$/,'$1 loses its grip.'],[/^(.+?) wirft sich winselnd auf den Rücken\.$/,'$1 rolls onto its back, whimpering.'],
 [/^(.+?) zerrt am (?:Arm|Bein) von (.+?)\.$/,'$1 worries at $2\'s leg.'],[/^(.+?) reißt an (.+?)\.$/,'$1 tears at $2.'],[/^(.+?) greift (.+?) von hinten an!$/,'$1 goes for $2 from behind!'],[/^(.+?) nutzt die Lücke und stürmt auf (.+?) zu!$/,'$1 sees an opening and rushes $2!'],
 [/^(.+?) fällt (.+?) in die Flanke!$/,'$1 takes $2 in the flank!'],[/^(.+?) packt (.+?) von hinten!$/,'$1 grabs $2 from behind!'],[/^(.+?) tritt (.+?) weg und kommt frei\.$/,'$1 kicks $2 away and gets free.'],[/^(.+?) tritt (.+?) vom Bein weg\.$/,'$1 kicks $2 off its leg.'],
 [/^(.+?) reißt den Arm los, die Zähne rutschen an der Rüstung ab\.$/,'$1 wrenches free; the teeth slide off the armour.'],[/^(.+?) reißt den Arm aus dem Maul von (.+?)\.?$/,"$1 rips its limb out of $2's jaws."],[/^(.+?) fängt (.+?) im Sprung ab\.$/,'$1 catches $2 in mid-leap.'],
 [/^(.+?) schlägt (.+?) los\.$/,'$1 beats $2 loose.'],[/^(.+?) trifft (.+?) (?:am|an der|in die) .*\.$/,'$1 hits $2.'],[/^(.+?) wehrt den Sprung von (.+?) ab\.$/,"$1 fends off $2's leap."],[/^(.+?) tritt nach (.+?)\.$/,'$1 kicks at $2.'],[/^(.+?) wirft (.+?) im Ringen um!$/,'$1 throws $2 while wrestling!']];
function enDog(text,b){for(const [re,to] of EN){const m=text.match(re);if(m)return typeof to==='function'?to(b,m):text.replace(re,to);}let x=text;for(const a of b.actors)x=x.split(a.g.name).join('#');return /[äöüß]| (sich|der|die|den|und|von|im) /.test(x)?null:text;}
K.enDog=enDog;
function englishLog(b,top){if(!b.hasDogs||b.log[0]===top)return;let i=0;while(i<b.log.length&&b.log[i]!==top){const e=b.log[i],t=enDog(e.text,b);if(t==null)b.log.splice(i,1);else{e.text=t;i++;}}}

// ---------------------------------------------------------------- KA4c: Katze gegen Bär (Schalter K.OPT.baer, Adresse ?katzeBaer=0)
// Echtes Tier als Maßstab: Tiger und Löwen greifen Bären an, indem sie springen, Nacken und Rücken anfallen und gleich wieder abspringen; der Bär richtet sich
// auf, packt mit beiden Pranken, beißt in Hals und Kopf und drückt den Gegner zu Boden; ein schwerer Braunbär ist für eine Katze zu schwer zum Umwerfen.
// Der Bär läuft mit seinem eigenen Schritt (BAER.K.stepBear, baer-kampf.js unverändert). Für diesen Schritt gilt jede Katze als Löwe (lion): der Bär zielt,
// schlägt und beißt sie über ihren eigenen Empfang (receive → bearHits), ihr Ansprung wirft leichte Bären über seinen Umwurf (knocked, bis 1,5 × Katzengewicht).
// Das Ringen aufgerichtet ('kring') führt dieser Abschnitt: der Bär richtet sich auf (BAER.pose 'rear'), beißt im Takt in Hals und Kopf, die Pranken drücken
// auf Schultern und Nacken; die Katze steht im Ringen ihrer Art ('wrestle', KA4a) und schlägt mit beiden Pranken nach seinem Kopf.
const BK=()=>window.BAER?.K,BB=()=>window.BAER;K.BK=BK;
function lionize(b,on){for(const a of b.actors)if(a.katze){if(on){a._ln=a.lion;a._sr=a.surrendered;a.lion=true;if(a.fled)a.surrendered=true;}else{a.lion=a._ln;a.surrendered=a._sr;delete a._ln;delete a._sr;}}}
function bstate(x,mode,dur=0){x.mode=mode;x.clock=0;x.duration=dur;x.struck=false;x.ticks=0;x.aimPt=null;x.leap=null;x.rush=false;}// wie state() in baer-kampf.js
const RING_OK=['approach','back','threat','swipe','bite','slam','recoil','dodge'];
function canRing(W,c){return !!(K.OPT.baer&&K.OPT.ringen&&W?.bear&&c?.katze&&!W.g.dead&&!c.g.dead&&!W.fled&&!c.fled&&RING_OK.includes(W.mode)&&!W.leap&&!W.fig.turn&&(W.fig.v||0)<70&&
 ['approach','threat','stalk','feint','recoil','dodge','swipe','bite','flurry'].includes(c.mode)&&!c.fig.jump&&!c.fig.turn&&!c.inClinch&&!(K.OPT.flink&&((c.fig.v||0)>60||c.mode==='recoil'))&&Math.abs(c.y-W.y)<34&&Math.abs(c.x-W.x)<reachOf(c)+70*W.P.sz&&(!K.OPT.ka26c||c.P.mass>=W.P.mass*K.RING_MIN));}
function startRing(W,c,byCat){releaseVictim(c);if(c.fig.mode!=='stand')C.pose(c.fig,'stand');state(c,'wrestle',rnd(2.6,4.2));c.partner=W.id;c.inClinch=true;c.targetId=W.id;
 bstate(W,'kring',99);W.kring=c.id;W.victim=null;W.ringT=0;W.upT=0;W.fig.rate=2.6;/* Grundtempo des Bären (nach dem Umwurf war es schneller) */BB().go(W.fig,null);c.brings++;c.energy-=6;W.energy-=4;
 log(byCat?c.g.name+' rears up into '+W.g.name+'. The bear accepts the invitation and rises to meet it.':W.g.name+' rises on its hind legs and gathers '+c.g.name+' in. Neither of them came to hug.');}
function ringEnd(W){if(W.mode!=='kring')return;W.kring=null;bstate(W,'approach');W.cool=rnd(.5,1);if(!W.g.dead&&W.fig.mode!=='stand')BB().pose(W.fig,'stand');}
const bpw=W=>W.P.mass*(.5+cl(W.energy,0,100)/200)*(.4+.6*BK().health(W)/100)*rnd(.7,1.3);
function resolveRing(c,W){const A=pw(c),Bw=bpw(W);c.inClinch=false;c.partner=null;ringEnd(W);
 if(Bw>A&&Math.random()<cl(.35+.4*(Bw/Math.max(1,A)-1),.25,.85)){knockCat(c,W);delete c.heldBy;c.duration=rnd(1.4,2.2);c.bthrown++;W.cool=0;W.grudge=c.id;
  log(W.g.name+' leans its whole weight in and throws '+c.g.name+' down on its side. Physics, as usual, sides with the heavier party.');return;}
 if(A>Bw&&Math.random()<cl(.3+.4*(A/Math.max(1,Bw)-1),.15,.7)){const m0=W.mode;lionize(S.battle,true);try{W.lastAttacker=c.id;M.knockdown(W);}finally{lionize(S.battle,false);}if(W.mode==='floored')c.bfloors++;
  state(c,'approach');c.cool=.2;return;}
 state(c,'recoil',.6);c.from=W.id;c.cool=rnd(.5,1);log(c.g.name+' and '+W.g.name+' drop back to all fours. Both bleeding, both pretending it was their idea.');}
// Der Bär im Ringen: richtet sich auf, Gesicht zur Katze, beißt im Takt (0,75 s, versetzt zur Katze) in Hals oder Kopf, Pranken auf ihren Schultern
function stepRing(W,dt,t){const c=act(W.kring),fig=W.fig,B=BB();if(!c||c.g.dead||c.mode!=='wrestle'||c.partner!==W.id){ringEnd(W);return false;}
 W.clock+=dt;W.ringT+=dt;W.hit=Math.max(0,(W.hit||0)-dt);W.energy=Math.max(0,W.energy-dt*6);B.go(fig,null);
 const want=c.x>=W.x?1:-1;if(want!==B.facing(fig)&&!fig.turn&&!fig.turnWant)B.turn(fig);else if(!fig.turn&&fig.mode!=='rear'&&!fig.want)B.pose(fig,'rear');
 const up=fig.mode==='rear'&&!B.moving(fig);W.upT=up?(W.upT||0)+dt:Math.max(0,(W.upT||0)-dt*2);const cyc=(W.ringT+.37)%.75,q0=(W.ringT-dt+.37)%.75;
 if(up&&W.ringT>.5&&cyc<q0&&dist(W,c)<reachOf(c)+90*W.P.sz){const r=Math.random(),part=r<.5?'hals':r<.75?'kopf':r<.9?'brust':'vl',bite=r<.8;
  const wd=hurt(c,part,(bite?W.P.bite*.55:(W.P.swipe||W.P.bite)*.4)*rnd(.85,1.15)*K.OPT.schaden,bite?'bite':'claw',W);W.mouthOpen=t;if(bite)W.fig.mouthBlood=Math.min(1,(W.fig.mouthBlood||0)+.1);
  W.ringHits=(W.ringHits||0)+1;if(wd>4&&Math.random()<.5)log(W.g.name+(bite?' gets its jaws into the '+PART_EN[part]+' of ':' cuffs ')+c.g.name+'.');if(c.g.dead){W.kills=(W.kills||0)+1;ringEnd(W);return false;}}
 const e=sm(W.upT/.5),mo=t-(W.mouthOpen||-9)<.25?.95:.3+.15*Math.sin(t*9);
 fig.over={p:-.06*e,hx:3*e,mouth:mo*e,lip:e,ear:-e,nx:7*e,ny:-5*e,fx:10*e,fy:-9*e,na:.4*e};// leicht in die Katze gelehnt, Zähne gezeigt, Pranken vor auf Schultern und Nacken
 B.step(fig,dt,t);fig._R=B.rig(fig,t);return true;}
function stepBearIn(W,dt){const bt=S.battle,t=bt.time;if(!BK())return;
 if(W.mode==='kring'&&!W.g.dead&&K.OPT.baer&&stepRing(W,dt,t))return;
 const m0=W.mode;lionize(bt,true);try{BK().stepBear(W,dt);}finally{lionize(bt,false);}
 // greift der Bär eine Katze aus der Nähe an, richtet er sich oft lieber auf und ringt (Lippenbär seltener, er schlägt lieber)
 if(K.OPT.baer&&W.mode!==m0&&['swipe','bite','slam'].includes(W.mode)){const c=act(W.aim);if(c?.katze&&canRing(W,c)&&Math.random()<(W.P.bauart==='D'?.2:.45))startRing(W,c,false);}}
// Der Bär trifft die Katze: Stelle nach Angriff, sie weicht seinen langsamen Hieben öfter aus als den Schlägen eines Menschen
function bearHits(W,d,ef){const k=String(ef.attackKey||'').replace('baer-',''),bite=k==='bite'||k==='pin';
 if(!d.inClinch&&K.OPT.reakt&&dodge(d,W,1.3)){d.bdodges++;return;}
 const part=bite?pick([['hals',.4],['kopf',.15],['brust',.2],['vl',.15],['bauch',.1]]):k==='ram'?pick([['brust',.4],['bauch',.4],['vl',.2]]):pick([['kopf',.3],['hals',.15],['brust',.25],['bauch',.15],['vl',.15]]);
 const n0=d.wounds.length,dead0=d.g.dead,wd=hurt(d,part,(ef.damage||10)*rnd(.85,1.15),bite?'bite':k==='ram'||k==='slam'?'blunt':'claw',W);if(bite)fangShot(d,W,part,wd,{how:'bear',kill:!dead0&&d.g.dead,wound:d.wounds.length>n0||n0>=20?d.wounds[d.wounds.length-1]:null});d.trauma=(d.trauma||0)+Math.max(.01,wd);afterHit(d,W,wd);
 if(k==='slam'&&!d.g.dead&&!d.fig.jump&&d.mode!=='downed'&&Math.random()<cl(W.P.mass/Math.max(1,d.P.mass)/4,.1,.6)){knockCat(d,W);delete d.heldBy;d.duration=rnd(1.2,1.8);d.bthrown++;log(W.g.name+' brings a paw down on '+d.g.name+' and flattens it.');}}
// Die Katze trifft den Bären: Gewebe, Blut und Zucken rechnet der Bär selbst (BAER.K.hurt)
function hitBear(b,t,kind,dmg,at){const bite=kind==='bite'||kind==='choke'||kind==='nape';const wd=BK().hurt(t,at?catPart(at):pick(CAT_AT),dmg*K.OPT.schaden*(fury(b)?1.15:1),bite?'bite':kind==='ram'?'blunt':'claw',b);
 b.hits++;if(bite)b.fig.mouthBlood=Math.min(1,(b.fig.mouthBlood||0)+.15);if(t.g.dead){b.kills++;if(t.mode==='kring')ringEnd(t);}return wd>0;}
// Landung auf dem Bären: ein leichter Bär geht um (Umwurf des Bären, Löwenregel), sonst krallt sie sich kurz fest, schlägt zu und springt gleich zurück
function bearLanding(b,T,ok){b.bleaps++;if(ok)b.landed++;let fl=false;
 if(ok){lionize(S.battle,true);try{T.lastAttacker=b.id;M.knockdown(T);}finally{lionize(S.battle,false);}fl=T.mode==='floored';}
 if(fl){b.bfloors++;b.cool=0;b.grudge=T.id;b.wantLeap=false;return;}
 if(ok&&!T.g.dead)strike(b,T,Math.random()<.5?'bite':'swipe',(b.P.bite||b.P.swipe)*.6*rnd(.85,1.15),pick([['hals',.4],['kopf',.2],['brust',.4]]));
 b.bounce=T.id;log(b.g.name+' hits '+T.g.name+' at full stretch, rakes, and is off again before the bear has finished turning round.');}
// Niemand steht im Bären: Menschen weichen, Katzen nach Gewicht (nicht im Sprung, nicht im Ringen, nicht liegend)
function bearSpace(b){for(const br of b.actors){if(!br.bear||br.g.dead)continue;for(const a of b.actors){if(a===br||a.dog||a.g.dead||a.pinnedBy||a.fallTimer>0)continue;
  if(a.katze&&(a.fig.jump||a.inClinch||['downed','cpin','join'].includes(a.mode)))continue;if(a.bear&&(a.mode==='clinch'||br.mode==='clinch'))continue;
  const dx=a.x-br.x,dy=a.y-br.y,d=Math.hypot(dx,dy*1.6)||1,min=(br.r+(a.r||14))*.8;if(d>=min)continue;const wa=a.katze||a.bear?br.P.mass/(br.P.mass+a.P.mass):1;
  a.x+=dx/d*(min-d)*.5*wa;a.y+=dy/d*(min-d)*.3*wa;if(a.katze||a.bear){br.x-=dx/d*(min-d)*.5*(1-wa);br.y-=dy/d*(min-d)*.3*(1-wa);}}}}
// An der Wand (klug): steht sie länger als 0,9 s an der Wand und kommt ein Gegner von innen, bricht sie seitlich zur Mitte aus und kommt im Anlauf zurück
function wallBreak(b,T,t,dt){const near=WAND(b)<70;b.wallT=near?(b.wallT||0)+dt:0;if(b.wallT<.9||t-(b.rgAt||-99)<3||K.lame(b)>.6||b.fig.jump)return false;
 const F=foesOf(b).filter(f=>dist(f,b)<170);if(!F.length)return false;const g=wegZiel(b,F[0],260);if(g.got<60)return false;
 b.wallT=0;b.rgTo=g;b.rgAt=t;b.regroups=(b.regroups||0)+1;b.wallBreaks=(b.wallBreaks||0)+1;state(b,'regroup',4.5);b.rgFoe=T.id;log(pick([[b.g.name+' will not be pinned to the wall. It goes round '+T.g.name+' like water round a stone.',1],[b.g.name+' slips along the wall and out into open sand. The wall was never the plan.',1]]));return true;}
const ROAR_IN=['approach','stalk','regroup','threat','backoff','pin','cpin'];
// WUCHTSPRUNG (Rückmeldung Thomas 01.12.2026, deckt KA3f2): Staub beim Abdruck und bei der Landung; im Flug lenkt die Katze nach, bis sie über dem
// Ziel ist (nur in der Luft, die Pfoten rutschen nie); der Getroffene fliegt nach Gewichtsverhältnis zurück. Schalter K.OPT.wirbel.
const ok0=(T,gap)=>!!T&&!T.g.dead&&gap<48;
function staub(b,x,y,n,vx){try{M.emit(x,y,n,'#bda579',Math.abs(vx)+40);}catch{}}
function wuchtFlug(b,J,T,t,dt){const u=t-J.t0,s=scaleOf(b),f=C.facing(b.fig);
 if(!b.kicked&&u>=J.t1-.04){b.kicked=true;staub(b,b.x-f*b.P.SH.L*.4*s,b.y+1,12,-f*50);}
 if(!T||T.g.dead||b.struck||u<=J.t1||u>=J.t2-.02)return;const rest=(J.t2-u)*J.vx*s,lx=b.x+b.dirx*rest+f*(WXof(b)+J.dB)*s,ly=b.y+b.diry*rest,ex=T.x-lx,ey=T.y-ly,k=Math.min(1,dt/Math.max(.05,J.t2-u)),lim=170*s*dt;
 b.x=cl(b.x+cl(ex*k,-lim,lim),BX[0],BX[1]);b.y=cl(b.y+cl(ey*k,-lim,lim),BY[0],BY[1]);}
function stepCat(b,dt){const bt=S.battle,fig=b.fig,P=b.P,t=bt.time;b.clock+=dt;b.cool=Math.max(0,b.cool-dt);b.leapCool=Math.max(0,b.leapCool-dt);b.hit=Math.max(0,b.hit-dt);stepSpray(b,dt);
 if(!b.g.dead){let bl=0;for(const p of PARTS){const v=b.bleed[p]||0;if(v>0){bl+=v;b.bleed[p]=v*Math.exp(-dt*.1);}}b.blood=Math.max(0,b.blood-bl*dt);
  if(bl>.25&&Math.random()<dt*6){const w=partWorld(b,PARTS[Math.floor(Math.random()*6)]);stain(w.x,w.y,1+Math.random()*2);}
  b.energy=Math.min(100,b.energy+dt*4*P.stam);packMorale(b,dt);if(b.blood<=16)die(b,bt.actors.find(a=>a.id===b.lastAttacker)||null,'Bled out');}
 // Brüllen im Kampf (Thomas 01.12.2026): rein optisch und als Laut, ohne Einfluss auf den Ablauf (kein Zufall verbraucht).
 // Beim Lauern und Annähern alle 5–8 s, nach einem Riss am Menschen sofort.
 if(!b.g.dead&&!fig.jump&&!fig.expr&&ROAR_IN.includes(b.mode)&&t>=(b.roarAt??1.5)){b.roars=(b.roars||0)+1;b.roarAt=t+5+3*((b.roars*.618+(b.id||'').length*.37)%1);C.express(fig,'roar',t);C.sound?.('roar',b);}
 if(b.g.dead){b.pool=b.pool||{r:0};b.pool.r=Math.min(22*P.sz,b.pool.r+dt*5);animate(b,dt,t);return;}
 let V=b.victim&&bt.actors.find(a=>a.id===b.victim);
 if(V&&V.g.dead&&(HOLD.includes(b.mode)||CHOLD.includes(b.mode))){log(b.g.name+' holds on a little longer, to be sure. '+V.g.name+' has stopped arguing.');releaseVictim(b);state(b,'approach');b.cool=.9;V=null;}
 if((b.morale<=0||rivalDone(b,t))&&b.mode!=='flee'&&b.mode!=='gone'&&b.mode!=='downed'&&!fig.jump){b.inClinch=false;releaseVictim(b);state(b,'flee',7);log(b.g.name+' has had enough and runs. Nobody asks for a refund to its face.');}
 if(K.OPT.reakt&&b.team===0&&(K.force==='dodge'||K.force==='recoil')){b[K.force+'Next']=true;K.force=null;}
 if(b.onDog){const Dg=act(b.onDog);if(!Dg||Dg.mode!=='down'||t>b.onDogUntil)b.onDog=null;else if(Dg.y>b.y-3)Dg.y=b.y-3;}// KA26c: der umgeworfene Hund bleibt unter ihr (hinter ihr gezeichnet)
 const m=b.mode;
 if(m==='flee'){if(fig.mode==='side'||fig.mode==='crouch')C.pose(fig,'stand');const d=head(b,b.x<520?BX[0]:BX[1],b.y,'gallop',true);if(b.clock>b.duration||d<16){b.fled=true;b.surrendered=true;state(b,'gone',99);}animate(b,dt,t);return;}
 if(m==='gone'){halt(b);animate(b,dt,t);return;}
 if(m==='regroup'){const F=act(b.rgFoe),Tg=F&&!F.g.dead&&!fallen(F)?F:chooseTarget(b);if(fig.mode!=='stand'&&!fig.want&&!fig.jump&&!fig.turn)C.pose(fig,'stand');// KA3f1 Absetzen: weit weg rennen (0), umdrehen und fixieren (1), dann Anstürmen
  if(!Tg){halt(b);state(b,'approach');}
  else if(b.phase===0){const d=head(b,b.rgTo.x,b.rgTo.y,'gallop',true);if(d<26||b.clock>2.8){halt(b);b.phase=1;b.pc=b.clock;b.rgWait=K.OPT.klug?rnd(.15,.4):rnd(.35,.8);}}
  else{halt(b);faceTo(b,Tg);if(b.clock-b.pc>b.rgWait&&!fig.turn&&!fig.turnWant&&(fig.v||0)<5){state(b,'approach');b.cool=0;b.charge=true;b.targetId=Tg.id;if(K.OPT.sprung&&Math.random()<(K.OPT.klug&&K.lame(b)<.45?.9:.55)){b.wantLeap=true;b.leapCool=0;b.energy=Math.max(b.energy,40);}log(b.g.name+' comes back at '+Tg.g.name+' at a flat run.');}}
  animate(b,dt,t);return;}
 if(m==='faceleap'&&K.FJ){K.FJ.step(b,dt,t);animate(b,dt,t);return;}// KA15: Sprung ins Gesicht (dist/katze-gesicht.js)
 if(m==='trip'&&K.TR){K.TR.step(b,dt,t);animate(b,dt,t);return;}// KA14b: Beine wegschlagen im Lauf (dist/katze-beinschlag.js)
 if(m==='legdrag'&&K.LD){K.LD.step(b,dt,t);animate(b,dt,t);return;}// KA3g1: Beinbiss und Rückwärtszerren (dist/katze-beinzug.js)
 if(m==='downed'){stepDowned(b,dt,t);animate(b,dt,t);return;}// KA4a: liegt auf der Seite (von einer Katze umgeworfen)
 if(m==='wrestle'){stepWrestle(b,dt,t);animate(b,dt,t);return;}// KA4a: aufgerichtet ringen mit einer anderen Katze
 if(m==='cpin'||m==='join'){stepCHold(b,V,dt,t);animate(b,dt,t);return;}// KA4a: hält eine liegende Katze, packt die Beute des Rudels an den Beinen
 // ---- Ansprung läuft (Sprung des Skeletts): Landung prüfen, danach niederhalten
 if(m==='pounce'&&b.phase===2){const J=fig.jump,T=bt.actors.find(a=>a.id===b.targetId);
  if(K.OPT.wirbel&&J)wuchtFlug(b,J,T,t,dt);
  if(J&&!b.struck&&t-J.t0>=J.t2){b.struck=true;const s=scaleOf(b),f=C.facing(fig),px=b.x+f*(WXof(b)+J.dB)*s,gap=T?Math.hypot(T.x-px,(T.y-b.y)*1.2):1e9;K.lastLanding={gap,t};
   if(K.OPT.wirbel)staub(b,px,b.y,ok0(T,gap)?16:10,f*60);if(T&&!T.g.dead&&gap<(K.OPT.wirbel?48:34)){const ok=strike(b,T,'ram',P.ram*rnd(.85,1.15),'chest');
    if(ok&&human(T)){b.landed++;if(!T.g.dead){M.knockdown(T,'Pulled down by '+b.g.name,3);bestSide(b,T);T.kx=(T.kx||0)+f*(K.OPT.wirbel?cl(45+35*P.mass/(T.g.weight||80),55,130):26);if(K.OPT.wirbel){T.ky=(T.ky||0)+(T.y-b.y)*.8;b.slamT=t;}b.victim=T.id;b.afterLand=true;
      log(b.g.name+' lands on '+T.g.name+' with everything it weighs. He goes down under it.');}else log(b.g.name+' lands on '+T.g.name+'. The landing was the whole fight.');}
    else if(human(T))log(T.g.name+' twists aside. '+b.g.name+' lands on sand and takes it personally.');
    else if(ok&&T.katze&&!T.g.dead)catLanding(b,T);
    else if(ok&&T.dog&&!T.g.dead)dogLanding(b,T);
    else if(T.bear&&!T.g.dead&&K.OPT.baer)bearLanding(b,T,ok);
    else if(T.dog&&!ok)log(T.g.name+' jinks aside. '+b.g.name+' lands on nothing.');}
   else if(T)log(b.g.name+' springs and finds only sand where '+T.g.name+' was standing.');}
  if(!J){b.leapCool=K.OPT.klug?rnd(2,3.5):rnd(3.5,6);b.gap=null;const Vv=b.afterLand&&bt.actors.find(a=>a.id===b.victim);b.afterLand=false;const Wr=b.wrestleAfter&&act(b.wrestleAfter);b.wrestleAfter=null;
  if(Vv&&!Vv.g.dead&&fallen(Vv)){state(b,'pin');if(b.fromBehind)b.wantHold='nape';}
  else if(Vv&&Vv.katze&&!Vv.g.dead&&Vv.heldBy===b.id){state(b,'cpin');b.cnape=b.fromBehind||Math.random()<.3;}
  else if(Wr&&canWrestle(b,Wr,true))startWrestle(b,Wr);
  else if(b.bounce&&act(b.bounce)&&!act(b.bounce).g.dead){const W=act(b.bounce);b.bounce=null;releaseVictim(b);if(C.facing(b.fig)!==(W.x>=b.x?1:-1)&&!b.fig.turn)C.turn(b.fig);state(b,'dodge',.6);b.from=W.id;b.retort=W.id;b.retortUntil=t+1.8;b.dodges++;}// KA4c: gleich wieder zurück
  else{releaseVictim(b);state(b,'approach');b.cool=.4;}b.fromBehind=false;b.bounce=null;}
  animate(b,dt,t);return;}
 const T=HOLD.includes(m)&&V?V:chooseTarget(b);
 if(!T){halt(b);if(m!=='approach')state(b,'approach');animate(b,dt,t);return;}
 if(T.id!==b.tvId){b.tvId=T.id;b.tvx=b.tvy=0;}else if(dt>0){b.tvx=lerp(b.tvx,(T.x-b.tpx)/dt,.15);b.tvy=lerp(b.tvy,(T.y-b.tpy)/dt,.15);}b.tpx=T.x;b.tpy=T.y;
 const d=dist(b,T);
 if(m==='approach'){let f=K.force&&b.team===0?K.force:null;if(f){K.force=null;
   if(['pin','nape','rake','drag','tear','scalp'].includes(f)){if(human(T)){if(!fallen(T))fell(b,T,'Pulled down by '+b.g.name,3,8);b.wantHold=f==='nape'?'nape':f==='pin'||f==='scalp'?'pin':null;b.wantNext=['rake','drag','tear','scalp'].includes(f)?f:null;}f=null;}
   else if(f==='threat')b.threatDone=false;else if(f==='pounce'){b.leapCool=0;b.wantLeap=true;b.forcedLeap=true;b.energy=Math.max(b.energy,40);}else if(f==='flee'){b.morale=0;f=null;}
   else if(f==='dodge'||f==='recoil'){b[f+'Next']=true;f=null;}else if(f==='stalk'||f==='feint'){b.wantPlan=f;b.planned=false;b.energy=Math.max(b.energy,45);f=null;}}
  // Gegenangriff (KA3b): nach einem Treffer oder Ausweichen greift sie den Angreifer an, sobald er in Reichweite ist
  const rt=b.retort&&t<b.retortUntil?act(b.retort):null;if(b.retort&&(!rt||rt.g.dead))b.retort=null;
  // Übungsmodus (KA3d, wie Bär B3b2): ohne Auftrag geht die Katze der Seite A nur an ihren Platz vor der Übungsfigur und wartet
  const ub=K.OPT.ueben&&b.team===0&&!f&&!K.force&&!b.wantHold&&!b.wantNext&&!b.wantLeap&&!b.wantPlan;if(ub){b.threatDone=true;b.planned=true;b.retort=null;}
  if(ub){const sp=spot(b,T);if(fallen(T)){halt(b);faceTo(b,T);}else{const dd=head(b,sp.x,sp.y,d>130?'trot':'walk');if(dd<10){halt(b);faceTo(b,T);}}}
  else if(dogTurn(b,t)){}// KA4b: ein Hund hängt an ihr
  else if(T.katze&&T.mode==='downed'&&!T.heldBy&&d<300){b.victim=T.id;T.heldBy=b.id;T.duration=Math.max(T.duration,T.clock+2.5);state(b,'cpin');b.cnape=Math.random()<.3;}
  else if(pride(b)&&(fallen(T)||T.katze&&T.mode==='downed')&&holderOf(b,T)&&(b.joinAt==null||t-b.joinAt>2)){b.victim=T.id;b.joinAt=t;state(b,'join');b.legPart=human(T)?pick([['lt',.3],['rt',.3],['lsh',.2],['rsh',.2]]):'hl';}
  else if(fallen(T)&&!T.pinnedBy){b.victim=T.id;state(b,'pin');}
  else if(!b.threatDone&&(d>260&&closing(b,T)<40&&b.clock>.6||f==='threat')){b.threatDone=true;if(K.OPT.sprint){state(b,'threat',1.5);C.express(fig,'snarl',t);log(b.g.name+' flattens itself, hisses and lunges twice at nothing. Nothing flinches. Everyone else does.');}else{state(b,'threat',2.4);C.express(fig,'roar',t);log(b.g.name+' roars. The front rows remember an appointment.');}}
  else if((!b.planned||t>(b.planAt||0)+4&&d>120)&&!rt&&human(T)&&!fallen(T)&&!f){b.planned=true;b.planAt=t;const pl=planOf(b,T,d);
   if(pl==='stalk'){state(b,'stalk',12);b.targetId=T.id;b.stalks++;log(b.g.name+' drops low and starts to circle '+T.g.name+'. It is in no hurry. He is.');}
   else if(pl==='feint'){state(b,'feint',5);b.targetId=T.id;b.feints++;}}
  else if(K.OPT.klug&&wallBreak(b,T,t,dt)){}
  else if(K.TR&&(f==='trip'?K.TR.start(b,T):!f&&!rt&&!(K.OPT.ueben&&b.team===0)&&K.TR.want(b,T,d,dt))){}
  else if(K.FJ&&(f==='faceleap'?K.FJ.start(b,T):!f&&!rt&&!(K.OPT.ueben&&b.team===0)&&K.FJ.want(b,T,d,dt))){}// KA15: Luchs und Kleinkatzen springen ins Gesicht// KA14b: Gepard schlägt im Lauf die Beine weg
  else if(K.OPT.klug&&K.OPT.sprung&&!(K.OPT.ueben&&b.team===0)&&!fallen(T)&&human(T)&&b.leapCool<=0&&b.energy>25&&K.lame(b)<.45&&d<leapMin(b)+30&&(rt||foesOf(b).filter(f=>dist(f,b)<150).length>1||b.clock>1.6)&&Math.random()<dt*(rt?4:3)){const Tj=rt&&human(rt)&&!fallen(rt)?rt:T;state(b,'pounce',7);b.targetId=Tj.id;b.retort=null;b.gap=null;log(pick([[b.g.name+' wheels away, takes three bounds of room, and turns.',1],[b.g.name+' gives ground on purpose. Nobody in the arena mistakes it for retreat.',1]]));}// klug: bedrängt oder zu lange ohne Treffer: Abstand holen, dann springen
  else if(!rt&&K.OPT.sprung&&!fallen(T)&&!(T.katze&&(T.mode==='downed'||T.mode==='wrestle'))&&!(bt.hasDogs&&hangers(b).length)&&(b.wantLeap||!(K.OPT.ueben&&b.team===0)&&b.leapCool<=0&&b.energy>30&&d>leapMin(b)+30&&K.lame(b)<.45)){b.wantLeap=false;state(b,'pounce',7);b.targetId=T.id;}
  else{const sp=spot(b,T),fl=K.OPT.flink,dd=head(b,sp.x,sp.y,d>(fl?150:280)?'gallop':d>(fl?60:130)?'trot':'walk');if(dd<10)faceTo(b,T);
   if(['swipe','flurry','bite','box','grab','legdrag'].includes(f)&&!inReach(b,T))K.force=f;// Knopf gedrückt: erst hingehen
   if(inReach(b,T)&&(b.cool<=0||rt===T)&&(fig.v||0)<30&&!fig.turn&&!fig.turnWant&&fig.mode==='stand'){halt(b);let k=f&&f!=='threat'?f:null;
    if(!k&&rt===T){k=Math.random()<.6?'swipe':'bite';b.retorts++;b.retort=null;}
    if(!k)k=pick([['swipe',K.OPT.wirbel?.32:.42],['flurry',b.energy>25?(K.OPT.wirbel?.42:.25):.05],['bite',.2],['box',human(T)&&b.energy>25?P.boxP:0],['grab',human(T)&&b.energy>30?P.grabP:0],['legdrag',K.LD&&human(T)&&!fallen(T)&&b.energy>25?K.LD.chance(b,T):0]]);
    if(T.bear&&K.OPT.baer&&K.OPT.ringen&&(k==='box'||!f&&Math.random()<.12*cl(P.mass/Math.max(1,T.P.mass)*1.6,0,1))&&canRing(T,b))startRing(T,b,true);// KA4c: schwere Katzen richten sich auch gegen den Bären auf
    else if(T.katze&&K.OPT.ringen&&(k==='box'||!f&&Math.random()<(P.bauart==='B'||P.bauart==='K'?.45:.32))&&canWrestle(b,T))startWrestle(b,T);// KA4a: gegen Katzen oft aufgerichtet ringen
    else{if((k==='box'||k==='grab')&&!human(T))k='swipe';if(t>(b.comboUntil||0))b.combo=0;startAttack(b,T,k);if(b.combo>0)b.duration*=.72;}}}}
 else if(m==='threat'){halt(b);faceTo(b,T);if(b.clock>b.duration||d<115&&b.clock>.5){state(b,'approach');b.cool=.2;}}
 else if(m==='pounce'){const mx=leapMax(b),mn=leapMin(b);
  if(fallen(T)||T.g.dead||b.clock>b.duration||b.phase===0&&d<mn&&!b.forcedLeap&&!K.OPT.klug){if(b.phase===1)C.pose(fig,'stand');state(b,'approach');b.leapCool=1.5;}
  else if(b.phase===0){
   if(d<mn&&K.OPT.klug){if(!b.gap||b.clock<.05)b.gap=wegZiel(b,T,mn+70-d+40);const dd=Math.hypot(b.gap.x-b.x,b.gap.y-b.y);if(b.gap.got<25||b.clock>3){state(b,'approach');b.leapCool=1.2;b.gap=null;}else if(dd>14)head(b,b.gap.x,b.gap.y,'gallop',true);else{b.gap=null;halt(b);}}// klug: im Galopp Abstand holen, weg von Gegnern und Wand, dann umdrehen und springen
   else if(d<mn){const ax=cl(b.x+(b.x<T.x?-1:1)*(mn+40-d+30),BX[0],BX[1]);if(Math.abs(ax-b.x)<12){state(b,'approach');b.leapCool=2.5;}else head(b,ax,b.y,'trot',true);}// zu nah: nimmt erst Abstand
   else if(d>mx*.72+closing(b,T)*prep()+brake(b))head(b,T.x,T.y,d>mx+(K.OPT.flink?90:320)?'gallop':d>mx+(K.OPT.flink?30:120)?'trot':'walk',true);// kommt der Gegner entgegen, bleibt sie stehen und lauert: sie duckt sich so früh, dass er beim Absprung im Sprungfenster ist
   else{halt(b);if(faceTo(b,T)&&(fig.v||0)<1&&(fig.mode==='stand'||fig.mode==='crouch')&&!C.moving(fig)){b.phase=1;C.leap(fig);}}}
  else if(b.phase===1){// duckt sich; bis zum Absprung folgt die Sprungweite dem Gegner (mit Vorhalt)
   if(fig.jump){b.phase=2;b.kicked=false;b.forcedLeap=false;b.pounces++;b.energy-=18;C.sound?.('roar',b);}
   else{// Vorhalt: Zeit bis zur Landung (Rest des Duckens, Wackeln, Absprung, Flug). Der Gegner läuft höchstens bis auf Schlagweite heran, nicht durch die Katze hindurch.
    const P0=fig.pose,rest=P0&&P0.to?Math.max(0,P0.t0+P0.dur-t):0,lead=FLY+rest,ux=(T.x-b.x)/(d||1),uy=(T.y-b.y)/(d||1),cv=closing(b,T),dl=Math.max(mn*.95,d-cv*lead),s=scaleOf(b),sw=cl(b.tvx*uy-b.tvy*ux,-60,60)*lead*.5;
    const dx=ux*dl+uy*sw,dy=uy*dl-ux*sw;
    if((T.x>=b.x?1:-1)!==C.facing(fig)){C.pose(fig,'stand');state(b,'approach');b.leapCool=1.5;}
    else{const dn=Math.hypot(dx,dy)||1;fig.leapDist=cl((dn/s-WXof(b)+2)*P.sz,34*P.sz,P.leap);b.dirx=dx/dn;b.diry=dy/dn;}}}}
 else if(m==='swipe'||m==='bite'){halt(b);const u=b.clock/b.duration,Tt=bt.actors.find(a=>a.id===b.targetId);
  if(!b.struck&&Tt&&!Tt.g.dead)b.aimPt=aimPoint(b,Tt,b.part);
  if(!b.struck&&u>=(m==='bite'?.45:HITV)){b.struck=true;if(Tt&&!Tt.g.dead&&dist(b,Tt)<reachOf(b)+40){b.chk={kind:m,T:b.aimPt};const ok=strike(b,Tt,m,(m==='bite'?P.bite*.8:P.swipe)*rnd(.85,1.15),b.part);
    if(ok&&m==='swipe'&&human(Tt)&&!Tt.g.dead&&!fallen(Tt)&&Math.random()<cl(.12+.1*P.mass/(Tt.g.weight||80),0,.5)*(K.OPT.wirbel&&(b.combo||0)<1?.3:1)){fell(b,Tt,'Swatted off his feet by '+b.g.name,2.6,14);log(b.g.name+' swats '+Tt.g.name+' off his feet with one paw.');}
    else if(ok&&m==='bite'&&human(Tt)&&!Tt.g.dead)log(b.g.name+' closes its teeth on '+Tt.g.name+' and pulls.');}}
  if(u>=1&&!chain(b,Tt,m)){state(b,'approach');b.combo=0;b.cool=rnd(.35,.8)*(b.energy<15?2:1)*(fury(b)?.75:1)*(K.OPT.wirbel?.6:1);}}
 else if(m==='flurry'){halt(b);const u=b.clock/b.duration,Tt=bt.actors.find(a=>a.id===b.targetId),i=b.ticks;
  if(Tt&&!Tt.g.dead)for(let k=i;k<3;k++)b.aimPts[k]=aimPoint(b,Tt,b.parts[k]);
  if(i<3&&u>=K.FLURRY[i]){b.ticks++;if(Tt&&!Tt.g.dead&&dist(b,Tt)<reachOf(b)+40){if(i!==1)b.chk={kind:'swipe',T:b.aimPts[i]};strike(b,Tt,'swipe',P.swipe*.55*rnd(.85,1.15),b.parts[i]);}}
  if(u>=1&&!chain(b,Tt,m)){state(b,'approach');b.combo=0;b.cool=rnd(.6,1.1)*(b.energy<15?2:1)*(fury(b)?.75:1)*(K.OPT.wirbel?.55:1);}}
 else if(HOLD.includes(m)){
  if(b.team===0&&(K.force==='tear'||K.force==='scalp')&&m!=='tear'&&m!=='scalp'){b.wantNext=K.force;K.force=null;if(b.wantNext==='scalp'&&m==='nape'){state(b,'pin');b.wantHold='pin';}}
  if(!fallen(T)||T.pinnedBy&&T.pinnedBy!==b.id){releaseVictim(b);state(b,'approach');b.cool=.3;}
  else if(m==='pin'&&b.phase===0){// neben den Hals des Liegenden treten: so, dass das Maul die Kehle erreicht
   const gp=groundPoint(T,'neck'),f=holdFace(b,gp,groundPoint(T,'head')),s=scaleOf(b),mr=(P.SH.L*.5+P.SH.neck*.7+7)*s,x=cl(gp.x-f*mr,BX[0],BX[1]),y=cl(T.y+3,BY[0],BY[1]),dd=head(b,x,y,K.OPT.kehle&&Math.abs(x-b.x)>45&&!T._bgOn?'trot':'walk');/* KA3e: um den Kopf herum im Trab; wehrt er sich am Boden (KA3g3), Schritt für Schritt durch seine Tritte */T.pinnedBy=b.id;
   if(dd<8){halt(b);if((f===C.facing(fig)||faceTo(b,gp))&&f===C.facing(fig)&&!fig.turn&&(fig.v||0)<2&&fig.mode==='stand'){b.phase=1;b.clock=0;b.tickAt=-9;b.interrupt=0;b.pins++;const hold=b.wantHold||(Math.random()<P.napeP*.5?'nape':'pin');b.wantHold=null;
     if(hold==='nape'){b.mode='nape';b.napes++;b.attacks.nape=(b.attacks.nape||0)+1;log(b.g.name+' plants both paws on '+T.g.name+"'s back and drives its fangs into his neck, between the bones.");}
     else log(b.g.name+' stands over '+T.g.name+', one paw on his chest, and takes him by the throat.');aimHold(b,T);}}
   if(b.clock>5){releaseVictim(b);state(b,'approach');b.cool=.3;}}
  else if(m==='drag'){// Wegzerren (KA3b, wie Rex Vetus und Bär B3c3): rückwärts von den Helfern weg, das Opfer am Hals vor sich; es schleift nach, springt nie
   T.pinnedBy=b.id;b.aimPt=aimPoint(b,T,'neck');const dd=backTo(b,b.dragTo.x,b.dragTo.y,.8),ox=T.x,oy=T.y,lim=(200+(fig.v||0)*scaleOf(b))*dt;
   T.x=ox+cl(cl(b.x+b.dragOff,BX[0],BX[1])-ox,-lim,lim);T.y=oy+cl(cl(b.y+b.dragDy,BY[0],BY[1])-oy,-lim,lim);T.kx=T.ky=0;b.dragLen=(b.dragLen||0)+Math.hypot(T.x-ox,T.y-oy);
   if(b.tickAt==null||b.clock-b.tickAt>=.7){b.tickAt=b.clock;strike(b,T,'choke',P.choke*.6*rnd(.85,1.15),'neck');}
   if(b.clock>b.duration||dd<12||b.clock>.8&&(fig.v||0)<1&&Math.abs(b.x-b.dragTo.x)>20&&(b.x<=BX[0]+2||b.x>=BX[1]-2)){halt(b);const hm=b.hold;state(b,'pin');b.wantHold=hm==='nape'?'nape':'pin';}
   else if(!T.g.dead)snap(b,T,'drag',dt);}
  else if(m==='tear')stepTear(b,T,dt,t);
  else if(m==='scalp')stepScalp(b,T,dt,t);
  else{halt(b);aimHold(b,T);
   if(m==='rake'){const u=b.clock/b.duration;// zwei Tritte mit beiden Hinterpfoten gegen Bauch und Oberschenkel
    if(b.ticks<2&&u>=[.3,.7][b.ticks]){b.ticks++;if(strike(b,T,'swipe',P.swipe*.55*rnd(.85,1.15),safePart(T,pick([['belly',.5],['lt',.25],['rt',.25]])))&&b.ticks===1)log(b.g.name+' holds on and rakes '+T.g.name+"'s belly with both hind feet. The crowd looks away, then back.");}
    if(u>=1){const hm=b.hold||'pin';state(b,hm);b.phase=1;b.clock=.5;b.tickAt=.5;aimHold(b,T);}}
   else{const nape=m==='nape';
    if(b.clock-(b.tickAt<0?-.2:b.tickAt)>=.5){b.tickAt=b.clock;b.energy-=1;
     // KA3c: jeder vierte Biss geht über Nase und Mund (nur wenn das Gesicht abgezogen werden kann); das Maul wandert erst hin, dann beißt es
     if(!nape&&b.faceHit==null&&(b.wantNext==='scalp'||canFace(b,T)&&rr(b)<FACE_P)){b.faceAt=b.clock;b.faceHit=b.clock+.24;b.faces++;}
     else{b.chk={kind:'pin',T:b.aimPt};if(!(K.SB&&K.SB.bite(b,T,nape)))strike(b,T,nape?'nape':'choke',(nape?P.bite*.42:P.choke)*rnd(.85,1.15),'neck');}}// KA16: Säbelzahnkatzen stechen einmal und halten (dist/katze-saebel.js)
    if(b.faceHit!=null&&b.clock>=b.faceHit){b.faceHit=null;b.chk={kind:'face',T:b.aimPt};const ok=strike(b,T,'choke',P.choke*rnd(.85,1.15),'neck'),w=b.wantNext==='scalp';// Maulgriff erstickt wie der Würgebiss (gleicher Schaden), nur das Abziehen kommt dazu
     if(w){b.wantNext=null;const h=helmOf(T);if(!canFace(b,T)||T.g.flayed||h?.art==='closed')log(T.g.flayed?'There is no face left to take.':h?.art==='closed'?"The closed helmet holds. "+b.g.name+' chews on iron and hates it.':b.g.name+' is not big enough to take a face. It settles for the throat.');else if(!T.g.dead)startScalp(b,T);}
     else if(ok&&!T.g.dead&&rr(b)<skalpChance(b,T))startScalp(b,T);}
    if(b.mode===m&&b.wantNext==='tear'){b.wantNext=null;const id=T.tornOnce?null:tearLimb(b,T,m);if(id)startTear(b,T,id,m);else log(T.tornOnce?T.g.name+' has already given a limb. One is the rule.':b.g.name+' is too small to tear anything off. It bites harder instead.');}
    if(b.mode===m&&!T.g.dead)snap(b,T,m,dt);
    if(b.mode!==m){}
    else{const H=K.OPT.flink?foes(b).filter(a=>a!==T&&!fallen(a)&&!a.down&&dist(a,b)<380):helpers(b,T),f=C.facing(fig),hx=H.length?H.reduce((n,a)=>n+a.x,0)/H.length:null,room=Math.abs(cl(b.x-f*120,BX[0],BX[1])-b.x)>50;
    if(T.g.dead){}
    else if(b.wantNext==='rake'||b.clock>1.2&&b.energy>20&&Math.random()<dt*.5*P.rakeP){b.wantNext=null;b.hold=m;state(b,'rake',1.5);b.rakes++;aimHold(b,T);}
    else if(b.wantNext==='drag'&&!canDrag(b,T)){b.wantNext=null;log(b.g.name+' braces and pulls. '+T.g.name+' is twice its weight and stays where he is. It settles for his throat.');}
    else if(canDrag(b,T)&&(room||K.OPT.flink&&H.length)&&(b.wantNext==='drag'||H.length&&(K.OPT.flink?b.clock>.25&&b.dragged<4&&Math.random()<dt*8:(hx-b.x)*f>0&&b.clock>.5&&b.dragged<2&&Math.random()<dt*3))){b.wantNext=null;const cy=H.length?H.reduce((n,a)=>n+a.y,0)/H.length:b.y,fl=K.OPT.flink;
     // flink: stehen die anderen hinter ihr oder ist hinten die Wand, zerrt sie das Opfer schräg zur Seite weg (immer rückwärts, das Opfer vor sich)
     const hinten=fl&&H.length&&(hx-b.x)*f<0,bx=(fl?(hinten||!room?50:170):120),sy=(b.y>=cy?1:-1),ty=cl(b.y+sy*(fl?(hinten||!room?150:70):40),BY[0],BY[1]);
     b.hold=m;b.dragTo={x:cl(b.x-f*bx,BX[0],BX[1]),y:fl&&Math.abs(ty-b.y)<30&&!room?cl(b.y-sy*150,BY[0],BY[1]):ty};b.dragOff=T.x-b.x;b.dragDy=T.y-b.y;state(b,'drag',K.OPT.flink?3.4:2.8);b.aimPt=aimPoint(b,T,'neck');b.tickAt=null;b.dragged++;b.dragLen=0;
     log(b.g.name+' drags '+T.g.name+' away by the throat. His friends are welcome to follow.');}}}}}
 else if(m==='stalk'){// Anschleichen und Umkreisen (KA3b): tief am Boden im Bogen nach hinten; sieht der Gegner her, duckt sie sich und lauert
  // Ablauf: im Bogen schleichen (rund 2–3 s), dann geduckt lauern (1,5–2 s), wieder schleichen; zeigt der Gegner den Rücken oder hat sie zweimal gelauert, springt sie an
  const Tt=act(b.targetId)||T,rel=Math.abs(M.angleDiff(M.angle(Tt,b),Tt.a||0)),dd=dist(b,Tt),mx=leapMax(b),mn=leapMin(b),can=K.OPT.sprung&&dd<mx*.9&&dd>mn,crouched=fig.mode==='crouch';// springt auch, wenn sie sich noch duckt (der Sprung wartet, bis sie unten ist)
  if(fallen(Tt)||Tt.g.dead||b.clock>b.duration||dd<mn*.8){if(fig.mode==='crouch')C.pose(fig,'stand');state(b,'approach');b.cool=.2;}
  else if(rel>2.1&&can&&dd>mn+10&&(fig.v||0)<40){b.fromBehind=true;state(b,'pounce',7);b.targetId=Tt.id;log(b.g.name+' has crept round behind '+Tt.g.name+'. He never sees it leave the ground.');}
  else if(b.phase===1){halt(b);if(faceTo(b,Tt)&&(fig.v||0)<1&&fig.mode!=='crouch'&&!fig.want&&!C.moving(fig))C.pose(fig,'crouch');
   if(K.OPT.flink&&(!crouched||C.moving(fig)))b.lurkEnd=Math.max(b.lurkEnd,b.clock+(b.lurkLen||.5));// flink: die kurze Lauerzeit zählt erst, wenn sie unten ist
   if(crouched&&can&&(closing(b,Tt)>70||b.clock>b.lurkEnd&&b.lurks>=(K.OPT.flink?1:2))){state(b,'pounce',7);b.targetId=Tt.id;}// kommt er auf sie zu oder hat sie lange genug gelauert: Ansprung
   else if(b.clock>b.lurkEnd){if(b.lurks>=2){C.pose(fig,'stand');state(b,'approach');b.cool=.2;}else{b.phase=0;b.circleEnd=b.clock+(K.OPT.flink?rnd(.9,1.4):rnd(2,3.2));C.pose(fig,'stand');}}}
  else{if(b.clock>(b.circleEnd||rnd(1.6,2.4))&&dd<380){b.phase=1;b.lurkLen=rnd(.4,.7);b.lurkEnd=b.clock+(K.OPT.flink?b.lurkLen:rnd(1.4,2.2));b.lurks++;halt(b);}
   else{const cur=M.angle(Tt,b),na=cur+cl(M.angleDiff((Tt.a||0)+Math.PI,cur),-1,1),R=cl(dd,mn+40,Math.max(mn+60,mx*.85));
    const g=dd>170?'walk':'stalk';head(b,cl(Tt.x+Math.cos(na)*R,BX[0],BX[1]),cl(Tt.y+Math.sin(na)*R*.8,BY[0],BY[1]),g,true);fig.pace=b.P.pace*(g==='walk'?1.3:3)*(1-.5*K.lame(b));}}}// weit weg im tiefen Schritt, nah im Schleichen
 else if(m==='feint'){// Scheinangriff (KA3b): Sprint, bricht knapp vor dem Gegner ab, faucht, weicht rückwärts zurück
  const Tt=act(b.targetId)||T,dd=dist(b,Tt);
  if(Tt.g.dead||fallen(Tt)||b.clock>b.duration){state(b,'approach');b.cool=.4;}
  else if(b.phase===0){if(dd<reachOf(b)+60+brake(b)||b.clock>2){b.phase=1;b.pc=b.clock;halt(b);C.express(fig,'snarl',t);log(b.g.name+' charges '+Tt.g.name+', stops a stride short and spits at him. He will need a moment.');}
   else head(b,Tt.x,Tt.y,dd>260?'gallop':'trot',true);}
  else if(b.phase===1){halt(b);faceTo(b,Tt);if(b.clock-b.pc>.7&&(fig.v||0)<5){b.phase=2;b.pc=b.clock;}}
  else{const l=dd||1,d2=backTo(b,cl(b.x-(Tt.x-b.x)/l*70,BX[0],BX[1]),cl(b.y-(Tt.y-b.y)/l*20,BY[0],BY[1]));if(b.clock-b.pc>1.2||d2<10){halt(b);state(b,'approach');b.cool=rnd(.6,1.2);}}}
 else if(m==='box'){halt(b);const u=b.clock/b.duration,Tt=act(b.targetId);
  if(Tt&&!Tt.g.dead)for(let k=b.ticks;k<2;k++)b.aimPts[k]=aimPoint(b,Tt,b.parts[k]);
  if(b.ticks<2&&u>=BOXHIT[b.ticks]){const i=b.ticks++;if(Tt&&!Tt.g.dead&&dist(b,Tt)<reachOf(b)+40){if(i===0)b.chk={kind:'box',T:b.aimPts[0]};const ok=strike(b,Tt,'swipe',P.swipe*.75*rnd(.85,1.15),b.parts[i]);
    if(ok&&i===1&&human(Tt)&&!Tt.g.dead&&!fallen(Tt)&&Math.random()<cl(.18+.12*P.mass/(Tt.g.weight||80),0,.6)){fell(b,Tt,'Boxed down by '+b.g.name,2.6,12);log(b.g.name+' rears up and boxes '+Tt.g.name+' into the sand with both paws.');}
    else if(ok&&i===1)log(b.g.name+' rears up and rains both paws down on '+Tt.g.name+'.');}}
  if(u>=1){state(b,'approach');b.cool=rnd(.5,1)*(b.energy<15?2:1)*(fury(b)?.75:1);}}
 else if(m==='grab'){halt(b);const u=b.clock/b.duration,Tt=act(b.targetId);
  if(Tt&&!Tt.g.dead)b.aimPts=b.parts.map(p=>aimPoint(b,Tt,p));
  if(!b.struck&&u>=.3){b.struck=true;if(Tt&&!Tt.g.dead&&human(Tt)&&!fallen(Tt)&&dist(b,Tt)<reachOf(b)+40){b.chk={kind:'grab',T:b.aimPts[0]};const ok=strike(b,Tt,'swipe',P.swipe*.4*rnd(.85,1.15),b.parts[0]);strike(b,Tt,'swipe',P.swipe*.4*rnd(.85,1.15),b.parts[1]);
    if(ok&&!Tt.g.dead){b.grabbed=Tt.id;Tt.katzeGrip=b.id;log(b.g.name+' sinks both forepaws into '+Tt.g.name+"'s shoulders and hauls him in.");}}}
  const V2=b.grabbed&&act(b.grabbed);
  if(V2&&!b.pulled){if(V2.g.dead||fallen(V2)){delete V2.katzeGrip;b.grabbed=null;}
   else{const want=b.x+C.facing(fig)*reachOf(b)*.7,k=Math.min(1,dt*5);V2.x+=(want-V2.x)*k;V2.y+=(b.y+1-V2.y)*k;V2.kx=V2.ky=0;V2.wind=0;V2.pendingStrike=null;// er wird herangezogen und kommt nicht zum Schlag
    if(u>=.72){b.pulled=true;delete V2.katzeGrip;b.grabbed=null;fell(b,V2,'Pulled down by '+b.g.name,3,0);bestSide(b,V2);b.victim=V2.id;}}}
  if(u>=1){const W=b.victim&&act(b.victim);if(W&&fallen(W)&&!W.g.dead)state(b,'pin');else{releaseVictim(b);state(b,'approach');b.cool=rnd(.4,.8);}}}
 else if(m==='whirl'){C.go(fig,null);if(b.clock>.35&&!fig.turn&&!fig.turnWant||b.clock>b.duration){whirlEnd(b);state(b,'approach');b.cool=rnd(.25,.5);}}// KA4b: herumwirbeln gegen den Hund hinten
 else if(m==='dodge'||m==='recoil'){const A=act(b.from),u=b.clock/b.duration;if(fig.mode!=='stand'&&!fig.want&&!fig.jump)C.pose(fig,'stand');
  // Ausweichen: ein Sprung zurück (in der Luft wandert der Körper, die Pfoten rutschen nicht); zurückgeworfen: ein Schritt vom Angreifer weg
  if(m==='dodge'){halt(b);if(A&&u>.1&&u<.6){const away=A.x>=b.x?-1:1,l=dist(A,b)||1;b.x=cl(b.x+away*55*dt,BX[0],BX[1]);b.y=cl(b.y-(A.y-b.y)/l*12*dt,BY[0],BY[1]);}}
  else if(K.OPT.sprint){halt(b);if(A&&u>RH[0]&&u<RH[1]){const away=A.x>=b.x?-1:1,l=dist(A,b)||1,V=b.rcV||{w:1,s:0},w=(40+30*(b.recoilW||1))*V.w/(b.duration*(RH[1]-RH[0]));const rd=K.OPT.klug&&b.rcDir;if(rd&&rd.got>5){b.x=cl(b.x+rd.ux*w*dt,BX[0],BX[1]);b.y=cl(b.y+(rd.uy*w*.8+V.s*70)*dt,BY[0],BY[1]);}else{b.x=cl(b.x+away*w*dt,BX[0],BX[1]);b.y=cl(b.y+(-(A.y-b.y)/l*14+V.s*70)*dt,BY[0],BY[1]);}}}// KA3f1: nur in der Luft, die Pfoten rutschen nicht
  else if(A&&b.clock<b.duration*.65){const away=A.x>=b.x?-1:1,fl=K.OPT.flink,tx=cl(b.x+away*(fl?35+30*(b.recoilW||1):40),BX[0],BX[1]);if(away===-C.facing(fig))backTo(b,tx,b.y,fl?2.6:1.6);else head(b,tx,b.y,fl?'trot':'walk');}else halt(b);
  if(b.clock>=b.duration){halt(b);const A2=act(b.from);// Absetzen (Rückmeldung Thomas 01.12.2026): manchmal rennt sie nach dem Satz weit weg, dreht um und stürmt wieder an
   if(m==='recoil'&&K.OPT.sprint&&A2&&!A2.g.dead&&t-(b.rgAt||-99)>5&&K.lame(b)<.45&&Math.random()<cl(.3+.25*((b.recoilW||1)-1)+(b.energy>50?.08:0),.2,.55)){const aw=A2.x>=b.x?-1:1,far=rnd(230,400),tx=cl(b.x+aw*far,BX[0]+30,BX[1]-30),ty=cl(b.y+rnd(-90,90),BY[0]+10,BY[1]-10);
    b.rgTo=K.OPT.klug?wegZiel(b,A2,far):{x:Math.abs(tx-b.x)<120?cl(b.x-aw*far,BX[0]+30,BX[1]-30):tx,y:ty};b.rgAt=t;b.regroups=(b.regroups||0)+1;state(b,'regroup',4.5);b.rgFoe=A2.id;log(pick([[b.g.name+' bolts across the sand. The crowd cheers, briefly, until it turns round.',1],[b.g.name+' runs for it. Then stops. Then looks back. That is worse.',1],[b.g.name+' puts thirty paces between itself and '+A2.g.name+'. It is only borrowing them.',1]]));}
   else{state(b,'approach');b.cool=m==='dodge'?0:.2;}}}
 animate(b,dt,t);}
function animate(b,dt,t){const fig=b.fig;over(b,t);C.step(fig,dt,t);fig._R=C.rig(fig,t);if(b.chk)contactCheck(b);if(K.OPT.zeigen&&b.team===0)trail(b,t);// rechnet auch ohne Bild die Haltung weiter (Reihenrechnung)
 const way=Math.abs((fig.dist||0)-b.lastDist)*scaleOf(b);b.lastDist=fig.dist||0;
 if(way>0&&!b.g.dead){b.x=cl(b.x+b.dirx*way,BX[0],BX[1]);b.y=cl(b.y+b.diry*way,BY[0],BY[1]);}
 b.velocity=b.moveSpeed=dt>0?way/dt:0;b.a=C.facing(fig)>0?0:Math.PI;b.face=C.facing(fig);fig.mouthBlood=Math.max(0,(fig.mouthBlood||0)-dt*.004);if(b.mode==='trip'&&K.TR)K.TR.post(b,t);}// KA14b: Pranke im Lauf ans Schienbein nachführen
// Prüfwert: Abstand von Pranke bzw. Maul zur Trefferstelle im Bild des Treffers, in Einheiten des Skeletts (K.contacts, für den Test)
K.contacts=[];
function contactCheck(b){const q=b.chk,R=b.fig._R;b.chk=null;if(!R||!q.T)return;const SH=b.P.SH,l=R.legs[3],paw=q.kind==='swipe'||q.kind==='box'||q.kind==='grab';
 const hs=SH.headS,ch=Math.cos(R.he),sh=Math.sin(R.he),x=paw?l.fx+MC*Math.cos(l.ang):R.hcx+(MX*ch+MY*sh)*hs,y=paw?l.fy-MC*Math.sin(l.ang):R.hcy+(-MX*sh+MY*ch)*hs;
 K.contacts.push({kind:q.kind,d:Math.hypot(x-q.T.x,y-q.T.y),tx:q.T.x,ty:q.T.y,x,y});b.mark={kind:q.kind,x,y,tx:q.T.x,ty:q.T.y,d:Math.hypot(x-q.T.x,y-q.T.y),f:C.facing(b.fig),t:S.battle?.time||0};if(K.contacts.length>200)K.contacts.shift();}
// ---------------------------------------------------------------- Editor (KA3d, wie Bär B3b2): Sprungbahn, Anzeige von Reichweite und Treffpunkt, Wunden von Hand
// Nur bei K.OPT.zeigen (Reiter Attacken) und nur für die Katze der Seite A; im Spiel nie gezeichnet.
function trail(b,t){const J=b.fig.jump;if(!J){if(b.trailOn){b.trailOn=false;b.trailEnd=t;}return;}
 if(!b.trailOn){b.trailOn=true;b.trail=[];}if(b.trail.length<120){const w=partWorld(b,'brust');b.trail.push([Math.round(w.x),Math.round(b.y-w.z)]);}}
function drawAim(ctx,a,t){const f=C.facing(a.fig),s=scaleOf(a),y=Math.round(a.y),x0=Math.round(a.x+f*10),x1=Math.round(a.x+f*(reachOf(a)+8)),lo=Math.min(x0,x1),w=Math.abs(x1-x0);
 ctx.fillStyle='#f3d27a';for(let x=lo;x<lo+w;x+=6){ctx.fillRect(x,y-22,3,1);ctx.fillRect(x,y+22,3,1);}for(let v=-22;v<22;v+=6){ctx.fillRect(x0,y+v,1,3);ctx.fillRect(x1,y+v,1,3);}
 // Sprungweite: von leapMin bis leapMax vor der Katze (orange Striche am Boden)
 if(K.OPT.sprung){const l0=Math.round(a.x+f*leapMin(a)),l1=Math.round(a.x+f*leapMax(a)),lo2=Math.min(l0,l1),w2=Math.abs(l1-l0);ctx.fillStyle='#e08a3c';for(let x=lo2;x<lo2+w2;x+=8)ctx.fillRect(x,y+27,4,1);ctx.fillRect(l0,y+24,1,7);ctx.fillRect(l1,y+24,1,7);}
 const kreuz=(px,py,c)=>{ctx.fillStyle=c;ctx.fillRect(px-4,py,9,1);ctx.fillRect(px,py-4,1,9);};
 const m=a.mark,frisch=m&&t-m.t<2.5;if(a.aimPt&&!frisch)kreuz(Math.round(a.x+f*a.aimPt.x*s),Math.round(a.y+a.aimPt.y*s),'#f3d27a');
 if(frisch){kreuz(Math.round(a.x+m.f*m.tx*s),Math.round(a.y+m.ty*s),'#ffffff');ctx.fillStyle='#ff4a3a';ctx.fillRect(Math.round(a.x+m.f*m.x*s)-1,Math.round(a.y+m.y*s)-1,3,3);}
 if(a.trail&&(a.trailOn||t-(a.trailEnd||-9)<2.5)){ctx.fillStyle='#e08a3c';for(let i=0;i<a.trail.length;i+=2){const p=a.trail[i];ctx.fillRect(p[0]-1,p[1]-1,2,2);}}}
K.wound=function(b,part,kind,wd){const mh=K.OPT.maehne;K.OPT.maehne=0;try{return hurt(b,part,wd*b.P.res*K.OPT.haerte/({cut:.95,blunt:.8,stab:1,bite:.95,claw:1}[kind]??1),kind,null);}finally{K.OPT.maehne=mh;}};// wd = Gewebepunkte, die wirklich ankommen (an der Mähne vorbei)
K.heal=function(b){if(b.g.dead)return;for(const p of PARTS){b.tissue[p]=b.max[p];b.bleed[p]=0;}b.blood=100;b.morale=100;b.energy=100;b.wounds.length=0;b.pool=null;b.fl=null;b.hit=0;};
K.reach=b=>reachOf(b)+8;
// ---------------------------------------------------------------- Ablauf Abreißen (KA3c): an das Glied treten, verbeißen, Hinterbeine einstemmen, ruckartig
// zurückreißen (das Opfer wird am Glied mitgezogen), bei 72 % reißt das Glied ab (M.sever), die Katze schüttelt es im Maul und lässt es fallen.
// Danach hält sie wieder an der Kehle (oder im Nacken) wie vorher.
const TEAR_HIT=.18,TEAR_OFF=.72,TEAR_DROP=.93,FLAY_AT=.62,FLAP_DROP=.9;K.TEAR_OFF=TEAR_OFF;K.FLAY_AT=FLAY_AT;
function tug(b,T,v,dt){const f=C.facing(b.fig),x=-f*v;T.x=cl(T.x+x-(b.tug||0),BX[0],BX[1]);b.tug=x;}// zieht das Opfer v Bildpunkte zur Katze
function carryLimb(b,L,drop){const mw=mouthWorld(b);if(!drop){L.x=mw.x;L.y=b.y+2;L.z=Math.max(2,mw.z-2);L.vx=L.vy=L.vz=0;L.t=0;return;}
 L.vx=-C.facing(b.fig)*rnd(25,50);L.vy=rnd(-12,12);L.vz=35;L.t=0;}
function backToHold(b,T){const hm=b.hold||'pin';if(b.carry){carryLimb(b,b.carry,true);b.carry=null;}tug(b,T,0,0);state(b,'pin');b.wantHold=hm==='nape'?'nape':'pin';}
function stepTear(b,T,dt,t){const fig=b.fig,P=b.P,id=b.limb;T.pinnedBy=b.id;
 if(b.phase===0){// an das Glied treten: das Maul muss es erreichen; sie bleibt, wenn es geht, in ihrer Blickrichtung
  const gp=groundPoint(T,id),s=scaleOf(b),mr=(P.SH.L*.5+P.SH.neck*.7+7)*s;let f=C.facing(fig),x=gp.x-f*mr;if(x<BX[0]||x>BX[1]){f=-f;x=gp.x-f*mr;}
  const dd=head(b,cl(x,BX[0],BX[1]),cl(T.y+3,BY[0],BY[1]),'walk');b.aimPt=aimPoint(b,T,id);b.aimPts=[aimPoint(b,T,GRIP_AT[id])];
  if(dd<8||b.clock>3.5){halt(b);if((f===C.facing(fig)||faceTo(b,gp))&&f===C.facing(fig)&&!fig.turn&&(fig.v||0)<2&&fig.mode==='stand'||b.clock>4.5){b.phase=1;b.clock=0;}}
  return;}
 halt(b);const u=b.clock/b.duration;b.aimPt=aimPoint(b,T,id);b.aimPts=[aimPoint(b,T,GRIP_AT[id])];
 if(!b.struck&&u>=TEAR_HIT){b.struck=true;b.chk={kind:'tear',T:b.aimPt};strike(b,T,'bite',P.bite*.7*rnd(.9,1.1),id);}
 if(u>.3&&u<TEAR_OFF)tug(b,T,3+3*Math.sin((u-.3)/(TEAR_OFF-.3)*Math.PI*3.5),dt);else if(u>=TEAR_OFF)tug(b,T,(b.tug?Math.abs(b.tug):0)*Math.exp(-dt*8),dt);
 if(b.ticks<1&&u>=TEAR_OFF){b.ticks=1;if(!T.g.body[id]?.missing&&!T.g.dead){const n=M.limbs?.length||0;if(K.OPT.nah)K.shot?.('tear',b,T,id,{toss:false});/* KA5a: Nahaufnahme im Bild des Abrisses, noch mit Glied */M.sever?.(b,T,id);const L=M.limbs?.[M.limbs.length-1];if(L&&L.part===id&&M.limbs.length>=n)b.carry=L;}
  if(T.g.body[id]?.missing){fig.mouthBlood=1;const gp=groundPoint(T,id);spray(b,gp.x,gp.y,8,26,C.facing(fig)>0?Math.PI:0);b.torn=(b.torn||0)+1;
   log(b.g.name+' braces its hind legs, wrenches back and tears off '+T.g.name+"'s "+LIMB_EN[id]+'. It shakes it like a rag.');}}
 if(b.carry){if(u<TEAR_DROP)carryLimb(b,b.carry,false);else{carryLimb(b,b.carry,true);b.carry=null;log(b.g.name+' drops the '+LIMB_EN[id].replace(/^(left|right) /,'')+' in the sand and growls at anyone who looks at it.');}}
 if(b.clock>=b.duration)backToHold(b,T);}
// Ablauf Gesicht abziehen (KA3c): Maul über Nase und Mund, verbeißen, langsam zurückziehen mit kurzem Schütteln, bei 62 % kommt das Gesicht ab,
// der Hautlappen hängt im Maul und fällt bei 90 % in den Sand. Danach hält sie wieder an der Kehle.
function stepScalp(b,T,dt,t){const P=b.P;T.pinnedBy=b.id;halt(b);const u=b.clock/b.duration;b.aimPt=aimPoint(b,T,'head');b.aimPts=[aimPoint(b,T,'chest')];
 if(!b.struck&&u>=.14){b.struck=true;b.chk={kind:'scalp',T:b.aimPt};strike(b,T,'bite',P.bite*.45*rnd(.9,1.1),'head');if(!T.g.dead&&!T.g.flayed&&K.OPT.nah&&K.shot?.('flay',b,T,'bite'))b.clock=Math.max(b.clock,b.duration*FLAY_AT);}/* KA5a: Nahaufnahme ab dem Zubeißen; danach ist das Gesicht auch in der Arena ab (wie Bär) */
 if(b.ticks<1&&u>=FLAY_AT){b.ticks=1;flay(b,T);}
 if(b.flapOn&&u>=FLAP_DROP){b.flapOn=false;const mw=mouthWorld(b),bt=S.battle;(bt.flaps=bt.flaps||[]).push({x:mw.x-C.facing(b.fig)*4,y:b.y+3,skin:T.g.appearance?.skin||'#c08a64',seed:Math.random()*1e3,f:C.facing(b.fig)});
  if(bt.flaps.length>12)bt.flaps.shift();log(b.g.name+' spits the face into the sand. The crowd goes very quiet, then very loud.');}
 if(b.clock>=b.duration)backToHold(b,T);}

// Ruck beim Abreißen und Abziehen (Bildpunkte im Raster der Katze): back = Maul zieht zurück, up = hebt sich, brace = Hinterbeine eingestemmt
function wrench(b,u,t){const m=b.mode;if(m!=='tear'&&m!=='scalp')return null;const T0=m==='tear'?TEAR_HIT:.14,OFF=m==='tear'?TEAR_OFF:FLAY_AT,END=m==='tear'?TEAR_DROP:FLAP_DROP;
 const grip=sm((u-T0+.06)/.08),brace=grip*(1-sm((u-END)/(1-END))),pre=u<OFF?sm((u-T0-.05)/.1):0;
 let back=0,up=0,shake=0,open=u<T0?.85*sm(u/T0):.2;
 if(u<OFF){const j=m==='tear'?Math.max(0,Math.sin((u-T0-.05)/(OFF-T0-.05)*Math.PI*3.5)):.5+.5*Math.sin(t*26);back=pre*(m==='tear'?2+4*j:1.5+5*sm((u-T0)/(OFF-T0)));shake=m==='scalp'?.12*pre*Math.sin(t*31):.05*pre*j;}
 else{const a=sm((u-OFF)/.06),z=1-sm((u-END)/(1-END));back=(m==='tear'?11:9)*a*z;up=(m==='tear'?9:6)*a*z;shake=.32*Math.sin(t*24)*a*(1-sm((u-END+.04)/.04));open=u>END-.03?.6:.25;}
 return {back,up,shake,brace,open};}
// Zielpunkte beim Halten: Würgebiss an der Kehle, eine Pranke auf der Brust; Nackenbiss etwas höher am Hals, beide Pranken auf Schulter und Rücken
function aimHold(b,T){const face=b.faceAt!=null&&b.clock>=b.faceAt&&b.clock<b.faceAt+.48;b.aimPt=aimPoint(b,T,face?'head':'neck');if(b.mode==='nape'||b.hold==='nape'&&b.mode==='rake'){b.aimPt.y-=2.5;b.aimPts=[aimPoint(b,T,'ls'),aimPoint(b,T,'chest')];}else b.aimPts=[aimPoint(b,T,'chest')];}
K.stepCat=stepCat;
// KA3g1: Bausteine für dist/katze-beinzug.js (nur lesen und aufrufen)
K.I={state,strike,log,halt,backTo,faceTo,head,wegZiel,dist,worldPoint,aimPoint,groundPoint,mouthWorld,scaleOf,staub,spray,stain,releaseVictim,hurt,afterHit,curOf,lean,mouthTo,refine,fallen,human,bestSide,act,reachOf,inReach,BX,BY,MC};

// ---------------------------------------------------------------- Zeichnen in der Arena (über M.drawRex)
// KA3c: abgezogenes Gesicht am Menschen (wenige Kästchen über dem Kopf der Figur: rohes Fleisch, lidlose Augäpfel, offene Zähne, Nasenloch),
// Hautlappen im Maul und im Sand. Das Gesicht des Gehaltenen zeichnet die Katze vor sich selbst (liegt unter ihr), alle anderen kommen
// über M.battleOverlay. Kostet je Gesicht rund 30 Rechtecke, nur solange jemand ein abgezogenes Gesicht hat.
// Gesicht in den Koordinaten der Figur (Rückmeldung Thomas 28.11.2026: muss genau auf dem Kopf sitzen, keine Maske). Der Kopfzeichner von 1.0
// (arena.js: drawFace) malt das Gesicht von vorn um den Kopfmittelpunkt h = (1, −66) im Körper der Figur: Gesichtshaut x−5…x+5, y−5…y+9, Augen
// x−4…x−2 und x+3…x+5 auf y+2…y+4, Nase x+1…x+2, Mund darunter. Genau diese Fläche wird ersetzt: rohes Fleisch mit Muskelfasern, lidlose Augäpfel
// an der Stelle der Augen, Nasenlöcher statt Nase, Zähne statt Lippen, ausgefranster Rand; Ohren, Haare, Bart, Helm und Umriss bleiben.
// Lage, Größe, Blickrichtung und Kippen im Liegen wie arena.js; nur das leichte Wiegen des Oberkörpers (torsoLean) fehlt (±1 Kästchen).
const FACE=['.e.rrLre.e.','erLrrLrrLre','rrrLrrrLrrr','rLrrrrrrrLr','rrddrrrddrr','rrrrrrrrrrr','rdddrrrdddr','rWWWrrrrWWW','rWPWrrrrWPW','rWWWrrddWWW','rrrrrrddrrr','errrrrrrrre','rrTTTTTTrrr','erTdTdTdrre','.e.errre.e.'],
 FACE_C={r:'#9c2219',L:'#c4493c',d:'#4e0b08',e:'#7a1810',W:'#f3efe2',P:'#1d1410',T:'#eee4c6'};
K.FACE_AT={x:-4,y:-71};// linke obere Ecke des Musters in Figurenkoordinaten (Kopfmittelpunkt 1, −66 → x−5, y−5)
function drawFace(ctx,V){const g=V.g,sc=(g.height||180)/180*1.14,wide=cl(.85+(g.weight||80)/420,.98,1.18)*(g.statureWide||1),face=Math.cos(V.a||0)>=0?1:-1,fl=fallen(V)||g.dead?1:0,age=(S.battle?.time||0)-(V.flayedAt||0);
 ctx.save();ctx.translate(Math.round(V.x),Math.round(V.y));ctx.scale(sc*wide*face,sc);ctx.translate(fl*12,0);ctx.rotate(fl*(V.fallSide||-1)*1.35);const x0=K.FACE_AT.x,y0=K.FACE_AT.y;
 for(let j=0;j<FACE.length;j++)for(let i=0;i<11;i++){const k=FACE[j][i];if(!k||k==='.')continue;ctx.fillStyle=FACE_C[k];ctx.fillRect(x0+i,y0+j,1.04,1.04);}
 ctx.fillStyle='#8d1c13';const n=Math.min(3,1+Math.floor(age*2));for(let i=0;i<n;i++)ctx.fillRect(x0+2+i*3,y0+15,1,Math.min(5,1+age*2+i)|0);// Blut läuft vom Kinn den Hals hinunter
 ctx.restore();}
function drawFlap(ctx,x,y,skin,hang){// Hautlappen: hängt im Maul (hang) oder liegt im Sand
 const W=hang?[3,5,6,5,4,3]:[2,5,7,7,6,3],dx=hang?0:-3;for(let j=0;j<W.length;j++){const w=W[j],xs=Math.round(x+dx-(hang?w/2:0));ctx.fillStyle=j%3===1?'#a0281e':skin;ctx.fillRect(xs,Math.round(y+(hang?j:j*.5)),w,1);}
 ctx.fillStyle='#5a0d08';ctx.fillRect(Math.round(x+dx+(hang?-1:1)),Math.round(y+(hang?2:1)),1,1);ctx.fillRect(Math.round(x+dx+(hang?1:3)),Math.round(y+(hang?2:1)),1,1);}// zwei Augenlöcher
const heldBy=(V,a)=>V.pinnedBy===a.id&&a.victim===V.id&&!a.g.dead;
{const ov=M.battleOverlay;M.battleOverlay=function(ctx,b){ov?.apply(this,arguments);if(!b?.katze)return;for(const V of b.actors)if(V.g?.flayed&&human(V)&&!M.krRoh?.(V)/* KR4: runder Kopf malt es selbst */&&!V.g.body.head?.missing&&!b.actors.some(a=>a.katze&&heldBy(V,a)))drawFace(ctx,V);};}
{const ul=M.battleUnderlay;M.battleUnderlay=function(ctx,b){ul?.apply(this,arguments);if(b?.katze&&b.flaps)for(const f of b.flaps)drawFlap(ctx,f.x,f.y,f.skin,false);};}
const baseDraw=M.drawRex;
M.drawRex=function(ctx,a){if(!a?.katze)return baseDraw?.apply(this,arguments);const px=Math.round(a.x),py=Math.round(a.y),t=S.battle?.time||0;
 if(a.pool&&a.pool.r>1){ctx.fillStyle='#4c0f0b';ctx.beginPath();ctx.ellipse(px,py+2,a.pool.r*1.3,a.pool.r*.32,0,0,TAU);ctx.fill();}
 const V=a.victim&&act(a.victim);if(V&&V.g.flayed&&human(V)&&heldBy(V,a)&&!M.krRoh?.(V)/* KR4 */)drawFace(ctx,V);
 const t0=performance.now();a.fig._R=C.draw(ctx,a.fig,px,py,K.SCALE,1,{time:t});K.drawMs=(K.drawMs||0)*.95+(performance.now()-t0)*.05;
 if(K.OPT.zeigen&&a.team===0&&!a.g.dead&&!a.fled)drawAim(ctx,a,t);
 if(a.flapOn&&a.mode==='scalp'&&V){const mw=mouthWorld(a);drawFlap(ctx,mw.x,py-mw.z,V.g.appearance?.skin||'#c08a64',true);}
 if(a.spray.length)for(const p of a.spray){ctx.fillStyle='#8d1c13';ctx.fillRect(Math.round(p.x),Math.round(p.y-p.z),p.s,p.s);}
 if(a.fled&&!a.g.dead){ctx.fillStyle='#e9d6a2';ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.fillText('flees',a.x,a.y-58*a.P.sz);}};

// ---------------------------------------------------------------- Kampf bauen und rechnen (Bausteine wie arena-core.js, dazu der Zweig für Katzen)
// Einheit: {kind:'cat',D,key} oder wie in AN.build ({kind:'human',g,key})
K.build=function(spec){const nc=u=>u.kind!=='cat';
 const nb=u=>nc(u)&&u.kind!=='bear',b=AN.build({blue:spec.blue.filter(nb),red:spec.red.filter(nb),title:spec.title||'Cat pit',small:true});b.katze=true;b.editor=true;
 [spec.blue,spec.red].forEach((list,team)=>{const L=list.filter(u=>!nc(u)),others=list.length-L.length;L.forEach((u,i)=>{
   const a=K.makeFighter(u.D,team,team?800-(others?70:0):240+(others?70:0),cl(395+(i-(L.length-1)/2)*120,220,580));a.unit={kind:'cat',key:u.key,L:{name:u.D.name},row:'front'};a.unitKey=u.key;a.row='front';b.actors.push(a);});});
 [spec.blue,spec.red].forEach((list,team)=>{const L=list.filter(u=>u.kind==='bear'&&BK());L.forEach((u,i)=>{// KA4c: Bären aus baer-kampf.js
   const a=BK().makeFighter(u.D,team,team?800:240,cl(395+(i-(L.length-1)/2)*120,220,580));a.unit={kind:'bear',key:u.key,L:{name:u.D.name},row:'front'};a.unitKey=u.key;a.row='front';b.actors.push(a);});});
 b.hasDogs=b.actors.some(a=>a.dog);b.hasBears=b.actors.some(a=>a.bear);return b;};
const live=(b,t)=>b.actors.filter(a=>a.team===t&&!out(a));
function fixed(dt){const b=S.battle;if(!b||b.paused)return;if(b.ende&&b.time-b.ende.at>4)return;if(H?.shots?.active)return;
 if(b.hasDogs&&DG()?.paused?.())return;const top=b.log[0];
 M.groundPools?.(dt);b.time+=dt;H?.setSim?.(true);
 try{for(const a of b.actors){
   if(a.katze){stepCat(a,dt);continue;}
   if(a.bear){stepBearIn(a,dt);continue;}// KA4c: Bär aus baer-kampf.js
   if(a.dog){K.asking=a;DG().step(a,dt);K.asking=null;a._px=a.x;a._py=a.y;continue;}// KA4b: Hund aus hund.js, Schritt wie im Bärenkampf
   if(a.lion){BZ().step(a,dt);continue;}// KA3d: Löwe aus 1.0 (Rex Vetus, arena-beasts.js) für „alt neben neu“, Schritt wie arena-core.js
   const x=a.x,y=a.y,p=a.phase||0,pin=a.pinnedBy&&b.actors.find(l=>l.id===a.pinnedBy&&!l.g.dead&&l.victim===a.id);
   if(pin&&!a.g.dead){// liegt unter der Katze: fällt zu Ende, steht aber nicht auf und schlägt nicht
    a.wind=0;a.pendingStrike=null;M.updateActor(a,dt*1.12);if(!a.g.dead&&!a.down)a.fallTimer=Math.max(a.fallTimer||0,(a.riseDuration||1)+.45);a.wind=0;a.pendingStrike=null;if(K.OPT.kehle&&a.state==='rising')a.state='fallen';}// KA3e: wer schon halb aufstand, liegt unter der Katze wieder flach (sonst sitzt er im Bild aufrecht vor ihrem Maul)
   else if(a.puppe&&!a.g.dead){// Übungsfigur (KA3d, wie Bär B3b2): steht still und schlägt nicht; fällt und wird gehalten wie jeder andere
    if(a.pinnedBy)delete a.pinnedBy;a.cool=Math.max(a.cool||0,1);M.updateActor(a,dt*1.12);a.wind=0;a.pendingStrike=null;
    if(!(a.fallTimer>0)&&!a.down&&a.state!=='fallen'&&Math.abs(a.kx||0)+Math.abs(a.ky||0)<.5){a.x=x;a.y=y;}}
   else{if(a.pinnedBy)delete a.pinnedBy;const held=b.hasDogs&&DG().humanPre(a);if(!held)M.resolveStrike(a,dt*1.12);M.updateActor(a,dt*1.12);if(held){a.wind=0;a.pendingStrike=null;}}
   M.updateLocomotion(a,x,y,p,dt*1.12);K.bodenStep?.(a,dt);}// KA3g3: Abwehr am Boden (katze-boden.js)
  if(b.hasDogs)for(const d of b.actors)if(d.dog&&d.mode==='grip'&&d.victim){const v=b.actors.find(a=>a.id===d.victim);if(v){K.asking=d;DG().holdOn(d,v,dt);K.asking=null;}}
  M.collisionPairs({actors:b.actors.filter(a=>!a.katze&&!a.dog&&!a.bear&&!(a.lion&&(a.mode==='leap'||a.g.dead)))});
  // Menschen stehen nicht in der Katze: der Schwerere bleibt, der Leichtere weicht (nicht im Sprung, sonst könnte sie nie landen)
  for(const c of b.actors)if(c.katze&&!c.g.dead&&!c.fig.jump&&c.mode!=='faceleap')for(const a of b.actors)if(!a.katze&&!a.dog&&!a.bear&&!a.g.dead&&!a.pinnedBy&&!(a.fallTimer>0)){const dx=a.x-c.x,dy=a.y-c.y,d=Math.hypot(dx,dy*1.6)||1,min=(c.r+(a.r||14))*.8;if(d<min){a.x+=dx/d*(min-d)*.5;a.y+=dy/d*(min-d)*.3;}}
  if(b.hasBears)bearSpace(b);// KA4c: Menschen und Katzen stehen nicht im Bären
  // KA4a: Katzen stehen nicht ineinander (nicht im Sprung, nicht im Ringen oder Halten, nicht liegend)
  const free=c=>c.katze&&!c.g.dead&&!c.fig.jump&&!['downed','wrestle','cpin','join','pin','nape','rake','drag','tear','scalp','legdrag','trip','faceleap'].includes(c.mode);
  for(let i=0;i<b.actors.length;i++){const c=b.actors[i];if(!free(c))continue;for(let j=i+1;j<b.actors.length;j++){const e=b.actors[j];if(!free(e))continue;const dx=e.x-c.x,dy=e.y-c.y,d=Math.hypot(dx,dy*1.6)||1,min=(c.r+e.r)*.75;if(d<min){const k=(min-d)/d,wc=e.P.mass/(c.P.mass+e.P.mass);c.x-=dx*k*wc*.5;c.y-=dy*k*wc*.3;e.x+=dx*k*(1-wc)*.5;e.y+=dy*k*(1-wc)*.3;}}}
  M.stepProjectiles(dt);
  if(b.hasDogs)for(const a of b.actors)if(a.dog&&a._px!=null&&a.mode!=='leap'){const jx=a.x-a._px,jy=a.y-a._py,jl=Math.hypot(jx,jy);if(jl>4){a.x=a._px+jx/jl*4;a.y=a._py+jy/jl*4;}}
  for(const a of b.actors)if(a.g.dead&&!a.death)a.death=true;
 }finally{H?.setSim?.(false);englishLog(b,top);}
 H?.post?.(b,dt);
 if(b.ende)return;const L=[live(b,0).length,live(b,1).length],late=b.time-b.startTime>=K.TMAX;if(L[0]&&L[1]&&!late)return;
 b.endAt??=b.time;if(b.time-b.endAt<1)return;
 b.ende={winner:L[0]&&L[1]?-1:L[0]?0:L[1]?1:-1,at:b.time,timeout:late&&!!(L[0]&&L[1])};K.onEnd?.(b);}
K.fixed=fixed;
const inner=M.fixedStep;M.fixedStep=function(dt){const b=S.battle;if(!b?.katze)return inner.apply(this,arguments);{const X=window.TIER_SHOTS;if(K.shot&&X?.active&&!((X.cur||X.q?.[0])?.live&&!X.q.some(e=>!e.live)))return;}/* KA3g3: eine (auch wartende) gleichzeitige Nahaufnahme hält den Kampf nicht an, eine wartende gewöhnliche schon (sie beginnt im Bild ihres Geschehens) *//* KA3g2: eine gleichzeitige Nahaufnahme (Drag) hält den Kampf nicht an *//* KA5a: während einer Katzen-Nahaufnahme steht die Kampfzeit (wie beim Bären) */return fixed(dt);};

// Viele Kämpfe derselben Aufstellung ohne Bild rechnen (make: liefert je Kampf eine frische Aufstellung)
K.series=function(make,n=20,maxSeconds=K.TMAX+5){const CNT=['stalks','lurks','feints','boxes','grabs','napes','rakes','dragged','dodges','recoils','skullBites','retorts','tears','scalps','faces','snaps','wrestles','cpins','escapes','kicks','guards','joins','flanks','downs','swats','whirls','shaken','dogDowns','brings','bleaps','bfloors','bthrown','bdodges','regroups','legdrags','ldShakes','ldFree','ldKicks','ldStabs','trips','trFell','stabs','sabresBroken','faceLeaps','faceClings','faceThrown'],old=S.battle,R={n,wins:[0,0],draw:0,time:0,pounces:0,landed:0,pins:0,deadCats:0,fled:0,ms:0,...Object.fromEntries(CNT.map(k=>[k,0]))},t0=performance.now();
 for(let i=0;i<n;i++){const b=K.build(make());b.time=b.startTime=0;S.battle=b;M.stains.length=0;let k=0;while(!b.ende&&k++<maxSeconds*60)fixed(1/60);
  const w=b.ende?b.ende.winner:-1;if(w<0)R.draw++;else R.wins[w]++;R.time+=b.time;R.fightsTear=(R.fightsTear||0)+(b.actors.some(a=>a.katze&&a.tears>0||a.lion&&!a.katze&&b.actors.some(h=>!h.lion&&human(h)&&Object.values(h.g.body).some(p=>p.missing)))?1:0);R.deadLions=(R.deadLions||0)+b.actors.filter(a=>a.lion&&!a.katze&&a.g.dead).length;R.fightsScalp=(R.fightsScalp||0)+(b.actors.some(a=>a.katze&&a.scalps>0)?1:0);R.deadHumans=(R.deadHumans||0)+b.actors.filter(a=>!a.katze&&!a.lion&&!a.dog&&!a.bear&&a.g.dead).length;R.deadDogs=(R.deadDogs||0)+b.actors.filter(a=>a.dog&&a.g.dead).length;R.deadBears=(R.deadBears||0)+b.actors.filter(a=>a.bear&&a.g.dead).length;R.fledBears=(R.fledBears||0)+b.actors.filter(a=>a.bear&&a.fled).length;for(const a of b.actors)if(a.katze){R.pounces+=a.pounces;R.landed+=a.landed;R.pins+=a.pins;for(const k of CNT)R[k]+=a[k]||0;if(a.g.dead)R.deadCats++;if(a.fled)R.fled++;}R.fightsFled=(R.fightsFled||0)+(b.actors.some(a=>a.katze&&a.fled)?1:0);}
 R.time/=n;R.ms=performance.now()-t0;S.battle=old;return R;};
})();
