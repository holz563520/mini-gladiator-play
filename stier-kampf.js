'use strict';
// WAS DIE DATEI TUT: ARENA THEORY · STIER-KAMPF (ST3a1, ST3a2, ST3b1, ST3b2, ST3c1, ST3c2, ST3c3a, ST3c3b, ST3d1, ST3d2; Anschlüsse für Tiere ST4a in stier-tiere.js; eigenständige Testversion; wird nur vom Stier-Kampf-Editor dist/stier-kampf.html geladen)
// =====================================================================================================
// · Rind als Kämpfer nach dem Muster von Katze und Bär (dist/katze-kampf.js, dist/baer-kampf.js): Menschen treffen das Rind über M.rexReceive,
//   das Rind trifft Menschen über M.hit; gezeichnet über M.drawRex mit STIER.draw (Skelett und Bewegung aus dist/stier.js, ST1 und ST2).
// · Der natürliche Angriff (STIER_FAHRPLAN.md, „Der Angriff des Stiers“, Regel 12): Ziel fassen (anstarren, Kopf senken, scharren, schnauben),
//   Abstand schaffen (trabt weg und kommt im Bogen zurück), Anlauf im Galopp aus ST2 (fast gerade Bahn, nachlenken nur wenig, je schneller, desto weniger),
//   Kopf senken in den letzten zwei Sprüngen, dann je nach Lage: Umrammen (Wucht nach Gewicht und Tempo, der Mann fliegt durch den Sand), Streifen
//   (das Horn reißt eine Furche, er taumelt), Verfehlen (läuft ins Leere, bremst und wirft sich herum, oder kracht in die Wand und ist benommen).
//   Nachsetzen am Liegenden (Horn von oben, Kopf hoch reißen, Trampeln beim Darüberlaufen), Ermüden (jeder Anlauf kostet viel, danach steht er und pumpt).
// · Ob der Mensch ausweicht, entscheidet hier der Kampfkern (Reflexe, Rüstung, sieht er den Stier). Gegenwehr ST3b1: er erwartet den Stier im tiefen Stand,
//   weicht mit einem späten Seitschritt aus oder wirft sich im Hechtsprung zur Seite und rollt ab; Angst nach Willenskraft (zurückweichen, stolpern, weglaufen,
//   an die Wand drücken). Nur Bild über a.practiceResponse, a.dodgeTimer und a.lift (Figurenzeichner aus arena.js), Notausschalter ?stierWehr=0, ?stierAngst=0.
// · Aufspießen (ST3a2): das führende Horn dringt ein (Bauch, Brust, Oberschenkel), der Stier reißt den Kopf hoch, trägt den Mann (sein Gewicht zieht den Kopf
//   herunter), schüttelt ihn und wirft ihn hoch (Flug über den Rücken mit Überschlag) oder schleudert ihn seitlich ab (flacher Flug, rutscht aus).
//   Der Mann hängt über dem Horn und knickt ein, fliegt und schlägt auf: über den Anschluss a.lift in arena.js (Entscheidung Thomas 28.11.2026), nur Bild.
// · Gewebe je Körperstelle (kopf, hals, brust, bauch, vl, hl), Blut, Wunden an der getroffenen Stelle des Rinds (über das Bild gemalt), Tod durch Hinlegen.
// · Eigener Simulationsschritt für Kämpfe mit Rindern (K.build, M.fixedStep nur für battle.stier), aus denselben Bausteinen wie arena-core.js.
// · Nahbereich (ST3c1): Hornstoß von unten, Hornschwenk, Ausschlagen mit der Bewegung des Manns (Stelle halten, herumgewirbelt, angehoben), ?stierNah=0.
// · Bauch aufschlitzen (ST3c2): Horn reißt beim Aufspießen oder Hornstoß von unten die Bauchdecke auf; Haltung „Bauch halten“ (krümmt sich, auf die Knie,
//   schleppt sich einhändig weg, bleibt liegen oder kämpft selten weiter), Überleben nach Zähigkeit, Blut und Versorgung, Narbe und bleibender Schaden, ?stierSchlitz=0.
// · Am Boden und Flucht (ST3c3b): schützt Kopf und Bauch, rollt sich weg, kriecht weg; Stier flieht verwundet oder entmutigt zum Tor. ?stierBoden=0, ?stierFlucht=0.
// · Kopf zerstampfen (ST3d1): steigt über dem Liegenden vorn hoch, beide Vorderhufe auf den Kopf, drückt nach, stampft noch einmal; Mann schützt das Gesicht,
//   rollt weg, zuckt und erschlafft oder bleibt benommen liegen; Helm entscheidet. ?stierStampf=0.
// · ST3d2: Nahaufnahme Kopf zerstampfen (dist/stier-shots.js über TIER_SHOTS): K.shot im Bild des Aufpralls, der Kampf steht, solange TIER_SHOTS.active gilt.
// · ST7a1: K.shot('ram',…) beim Umrammen (Stelle, tödlich, Brustkorb eingedrückt) und beim Schild (umgeworfen, in die Knie), im Bild des Aufpralls.
// · ST7c: K.shot('hook'|'gut'|'swing'|'kick',…) in nahHit im Bild des Treffers (Stelle, Horn, Rüstung, Ausgang); angehoben: K.shot('impale',…,{below:true}).
// · ST7d: K.shot('wallPin'|'hornSnap'|'groundGore',…) beim Stoß an die Mauer (startPin), beim Hornbruch an Mauer, Schild, Speer (hornBreak) und wenn der Stier am Liegenden den Kopf senkt (gore); dist/stier-shots-wand.js.
// · ST8a: K.hurtShot (Treffer eines Menschen, eingestemmter Speer) und K.deathShot (Tod) aus dist/stier-wunde.js; K.forcePart legt die Stelle des nächsten Treffers fest.
// · ST7b: K.shot('impale',…) beim Aufspießen im Bild des Treffers (Stelle, führendes Horn, Wurf, tödlich, Rüstung hält); stand der Mann abgewandt, sitzt das Horn im Rücken
//   (V.horn.back: Drehpunkt hinten, er biegt sich nach hinten durch; abschaltbar mit K.OPT.spiessRuecken=0).
// · An die Wand drücken und Horn bricht (ST3c3a): gequetscht zwischen Stirn und Mauer, Arme stemmen, sackt herunter; Horn bricht an Schild, Mauer, Speer. ?stierQuetsch=0, ?stierHorn=0.
// · ST20b Schlussprüfung Kampf (nur Bild, kein Kampf geht anders aus): Reihenfolge Mann und Stier bleibt beim Treffer gleich (kein Umspringen), das nahe Horn liegt vor
//   dem Mann, Kopf und fernes Horn dahinter, die Stirn bleibt an Schild und Brust stehen statt im Mann zu verschwinden. Ebenen am Ende des Zeichenteils, ?stierST20b=0.
// Keine Spieldatei wird geändert; die Werte sind vorläufig (Einmessen in ST19). Schalter: K.OPT, Adresse ?stierWand=0, ?stierNach=0.
// =====================================================================================================
(()=>{
const M=window.MG,C=window.STIER,AN=window.AN;if(!M||!C||!AN)return;
const S=M.s,H=window.HahnArena,DG=()=>window.DOG,cl=M.clamp,TAU=Math.PI*2;
const rnd=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,t)=>a+(b-a)*t,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const K={SCALE:1.08,TMAX:180,OPT:{schaden:1,haerte:1,wucht:1,ausweichen:1,wand:1,nach:1,spiess:1,ueben:0,zeigen:0,wehr:1,angst:1,stemm:1,hieb:1,nah:1,schlitz:1,quetsch:1,hornbruch:1,boden:1,flucht:1,stampf:1,zurueck:1,ebenen:1,bodenOut:null,versorgung:2,gutOut:'auto',reakt:'auto'},force:null,forceOut:null,contacts:[]};C.K=K;
try{const q=new URLSearchParams(location.search);if(q.get('stierWand')==='0')K.OPT.wand=0;if(q.get('stierNach')==='0')K.OPT.nach=0;if(q.get('stierSpiess')==='0')K.OPT.spiess=0;if(q.get('stierWehr')==='0')K.OPT.wehr=0;if(q.get('stierAngst')==='0')K.OPT.angst=0;if(q.get('stierStemm')==='0')K.OPT.stemm=0;if(q.get('stierHieb')==='0')K.OPT.hieb=0;if(q.get('stierNah')==='0')K.OPT.nah=0;if(q.get('stierSchlitz')==='0')K.OPT.schlitz=0;if(q.get('stierQuetsch')==='0')K.OPT.quetsch=0;if(q.get('stierHorn')==='0')K.OPT.hornbruch=0;if(q.get('stierBoden')==='0')K.OPT.boden=0;if(q.get('stierFlucht')==='0')K.OPT.flucht=0;if(q.get('stierStampf')==='0')K.OPT.stampf=0;if(q.get('stierZurueck')==='0')K.OPT.zurueck=0;if(q.get('stierST20b')==='0')K.OPT.ebenen=0;}catch{}
// Zurückweichen (Rückmeldung Thomas 30.11.2026): prügelt ein Mensch auf den Stier ein, zuckt er, wirft den Kopf hoch und tritt ein paar schnelle Schritte
// rückwärts (von hinten getroffen: springt nach vorn weg), dann kommt er wütend wieder. Schalter K.OPT.zurueck, Adresse ?stierZurueck=0. Sprint: dist/stier.js (STIER.SPRINT).

// ---------------------------------------------------------------- Angriffe (Name im Spiel Englisch, Bedienung Deutsch)
K.ATTACKS=[['threat','Fix and paw','Ziel fassen','Stellt sich zum Gegner, starrt ihn an, senkt den Kopf, scharrt mit dem Vorderhuf und schnaubt.'],
 ['space','Make room','Abstand schaffen','Steht der Gegner zu nah für einen Anlauf, trabt er weg und kommt im Bogen zurück.'],
 ['charge','Charge','Ansturm','Anlauf im Galopp, in den letzten zwei Sprüngen geht der Kopf tief. Umrammen, Aufspießen, Streifen oder Verfehlen, je nachdem, wie er trifft.'],
 ['impale','Gore and toss','Aufspießen','Ansturm, bei dem das Horn eindringt: Kopf hoch, tragen, schütteln, dann hochwerfen oder abschleudern.'],
 ['gore','Gore the fallen','Nachsetzen','Liegt der Gegner, tritt er heran, stößt mit den Hörnern von oben zu und reißt den Kopf hoch. Wer unter ihm liegt, wird getrampelt.'],
 ['stamp','Stamp the head','Kopf zerstampfen','Liegt der Gegner mit dem Kopf vor seiner Brust, steigt er vorn hoch und stampft mit beiden Vorderhufen auf den Kopf, drückt nach und stampft noch einmal.'],
 ['hook','Hook from below','Hornstoß von unten','Nahbereich: steht der Gegner dicht vor dem Kopf, senkt er ihn ganz und reißt das Horn von unten in Bauch oder Oberschenkel; manchmal hebt er ihn an und schleudert ihn ab.'],
 ['swing','Horn sweep','Hornschwenk','Nahbereich: steht der Gegner neben dem Kopf, holt er zur Gegenseite aus und schwenkt den Kopf seitlich mit dem Horn gegen ihn.'],
 ['kick','Kick','Ausschlagen','Nahbereich: steht der Gegner hinter ihm, verlagert er das Gewicht nach vorn und schlägt mit einem Hinterhuf nach hinten aus.'],
 ['recoil','Flinch back','Zurückweichen','Knopf: als hätte ihn ein harter Hieb getroffen. Zuckt, wirft den Kopf hoch, tritt ein paar schnelle Schritte rückwärts und kommt wütend wieder.'],
 ['blown','Blown','Ermüden','Knopf: die Kraft fällt auf 10. Er steht mit pumpenden Flanken und schnaubt, bis er wieder Luft hat.']];
K.OUTCOMES=[['ram','Umrammen'],['impale','Aufspießen und hochwerfen'],['fling','Aufspießen und abschleudern'],['graze','Streifen'],['miss','Verfehlen (Herumwerfen)'],['wall','Verfehlen (in die Wand)'],
 ['shieldPush','Schild: zurückgeschoben'],['shieldKnee','Schild: in die Knie'],['shieldOver','Schild: umgeworfen'],['spearHold','Speer: biegt sich'],['spearBreak','Speer: bricht'],['cutHit','Hieb im Vorbeilaufen']];
K.OUTCOMES.push(['hookLift','Hornstoß: angehoben, abgeschleudert'],['hookStab','Hornstoß: Stich, hält die Stelle'],['swingFall','Hornschwenk: herumgewirbelt, fällt'],['swingCatch','Hornschwenk: herumgewirbelt, fängt sich'],
 ['kickFall','Ausschlagen: umgeworfen, hält die Stelle'],['kickHold','Ausschlagen: zurückgeworfen, hält die Stelle'],['nahMiss','Nahbereich: weicht aus']);
K.OUTCOMES.push(['gutHook','Hornstoß: Bauch aufgeschlitzt'],['gutToss','Aufspießen: Bauch aufgeschlitzt, hochgeworfen']);// ST3c2
K.OUTCOMES.push(['pin','An die Wand drücken'],['pinLie','Wand: sackt herunter, bleibt liegen'],['pinRise','Wand: sackt herunter, steht auf'],['hornWall','Horn bricht an der Wand'],['hornShield','Horn bricht am Schild'],['hornSpear','Horn bricht am Speer']);// ST3c3a
K.OUTCOMES.push(['groundCover','Am Boden: Kopf und Bauch schützen'],['groundRoll','Am Boden: wegrollen'],['groundCrawl','Am Boden: wegkriechen'],['flee','Stier flieht zum Ausgang']);// ST3c3b
K.OUTCOMES.push(['stampCrush','Kopf zerstampfen: zerquetscht'],['stampHelm','Kopf zerstampfen: Helm hält'],['stampRoll','Kopf zerstampfen: rollt weg']);// ST3d1
K.FORCE_OF={groundCover:'gore',groundRoll:'gore',groundCrawl:'gore',flee:'flee',stampCrush:'gore',stampHelm:'gore',stampRoll:'gore'};
const NAH_OUT={hookLift:'hook',hookStab:'hook',swingFall:'swing',swingCatch:'swing',kickFall:'kick',kickHold:'kick',gutHook:'hook',nahMiss:null};K.NAH_OUT=NAH_OUT;
const NAME=Object.fromEntries(K.ATTACKS.map(a=>[a[0],a[1]]));

// ---------------------------------------------------------------- Kampfparameter aus den Istwerten (vorläufig, ST19 misst ein)
// Startwerte nach dem Fahrplan: Rammen und Gewicht bestimmen die Wucht, Hornstoß das Eindringen des Horns, Schnelligkeit den Anlauf,
// Ausdauer, wie viele Anläufe er hintereinander schafft. Gewichtsbezug ist der Spanische Kampfstier (550 kg).
const PART_MAX={kopf:34,hals:34,brust:46,bauch:44,vl:26,hl:26},PARTS=Object.keys(PART_MAX);K.PARTS=PARTS;
K.PART_DE={kopf:'Kopf',hals:'Nacken',brust:'Brust',bauch:'Flanke',vl:'Vorderlauf',hl:'Hinterlauf'};
const PART_EN={kopf:'head',hals:'neck',brust:'chest',bauch:'flank',vl:'foreleg',hl:'hind leg'};
function params(D){const s=D.stats,f=v=>v/50,wf=Math.pow(D.weight/550,.6)*(K.OPT.bal===0?1:(C.breed(D.breed).bal||1)*(D.form==='ox'?C.OX_BAL??1:1))/* ST19: Ausgleich je Rasse (STIER.BAL) und für den Ochsen (STIER.OX_BAL), Vorschlag */,SH=C.shapeOf(D),sz=C.szOf(D,SH);
 return {ram:300*(.5+.5*f(s.ramm))*(.6+.4*f(s.kraft))*wf,gore:190*(.5+.5*f(s.horn))*(.7+.3*f(s.kraft))*wf,hoof:30*(.6+.4*f(s.kraft))*wf,
  res:44*(.6+.4*f(s.zaeh))*wf,mass:D.weight*(.6+.4*f(s.kraft)),stam:cl(.55+.45*f(s.ausdauer),.4,1.5),wild:cl(s.wild/100,0,1),mut:cl(s.mut/100,0,1),
  // jeder Anlauf kostet viel Kraft (Fahrplan: „ein Rind kämpft in kurzen, heftigen Anläufen und wird schnell müde“)
  runCost:cl(30/(.55+.45*f(s.ausdauer)),18,45),interrupt:20*(.7+.3*f(s.zaeh))*wf,sz,SH,hs:Math.sqrt(cl(D.weight/500,.4,2.4)),pc:C.paceOf(D),skulls:C.skullsOf(D.soll||40)/* Tabellenklasse; die Anzeige nimmt seit ST19 die gemessene (B.skulls) */};}
K.params=params;
// Reichweite des Kopfs aus dem Skelett (einmal je Tier): Stirn im Stand, mit gesenktem Kopf und ganz unten (Horn am Boden)
function frontOf(R,SH){const he=R.he,hs=SH.headS;return [R.hcx+Math.cos(he)*5*hs,R.hcy-Math.sin(he)*5*hs];}
function probe(D,SH){const a=C.actor(D,'stand');a.SH=SH;C.step(a,0,0);const R0=C.rig(a,0);a.hl=1;const R1=C.rig(a,0);a.hl=0;a.hg=1;const R2=C.rig(a,0);
 return {stand:frontOf(R0,SH),low:frontOf(R1,SH),down:frontOf(R2,SH)};}

// ---------------------------------------------------------------- Rind als Kämpfer
K.makeFighter=function(D,team,x,y){
 const rng=S.rng,g=M.makeGladiator(0,team===1);S.rng=rng;
 g.name=D.name;g.id='stier-'+D.id+'-'+Math.floor(Math.random()*1e6).toString(36);g.role='Soldat';g.traits=[];g.enemyGear={weapon:null,secondary:null,shield:null,armor:{}};g.equipment={weapon:null,secondary:null,shield:null,armor:{}};
 for(const k in g.stats)g.stats[k]=48;Object.assign(g.stats,{will:100,morale:100,agility:cl(D.stats.tempo,15,95),reflex:cl(D.stats.tempo*.6,15,80),strength:cl(D.stats.kraft,15,99),toughness:cl(D.stats.zaeh,15,99),dexterity:99,experience:10});// ob er trifft, entscheidet der Kampfkern (Bahn, Ausweichen); M.hit soll dann nicht noch einmal würfelng.weight=D.weight;g.height=D.height;
 const P=params(D),a=M.createCombatActor(g,team,0),fig=C.actor(D,'stand'),tissue={},max={};for(const p of PARTS){max[p]=PART_MAX[p];tissue[p]=max[p];}
 fig.SH=P.SH;C.step(fig,0,0);if(team){fig.th=fig.thH=fig.thT=Math.PI;fig.fs=1;fig.feet=null;}
 const PR=probe(D,P.SH),NP=nahProbe(D,P.SH),u=P.sz*K.SCALE;
 Object.assign(a,{rex:true,stier:D,fig,P,PR,NP,x,y,r:15*P.sz,ext:PR.stand[0]*u,tissue,max,wounds:[],blood:100,bleed:{},morale:100,energy:100,spray:[],dust:[],pool:null,velocity:0,a:team?Math.PI:0,
  mode:'approach',clock:0,duration:0,cool:rnd(.3,1),hit:0,victim:null,targetId:null,kills:0,hits:0,attacks:{},taken:0,lox:fig.ox,loz:fig.oz,ty:null,threatDone:false,phase:0,ticks:0,
  charges:0,sidesteps:0,dives:0,frights:0,rams:0,grazes:0,misses:0,walls:0,throws:0,gores:0,tramples:0,blows:0,spaces:0,butts:0,caved:0,impales:0,tosses:0,flings:0,hooks:0,swings:0,kicks:0,nahHits:0,nahMiss:0,lifts:0,shields:0,spears:0,breaks:0,cuts:0,cutHits:0,stamps:0,stampHits:0,crushed:0,stuck:[],debris:[],flights:[],lead:Math.random()<.5?'l':'r'});
 return a;};
const out=a=>a.stier?a.g.dead||a.fled:a.bear?a.g.dead||a.fled:a.dog&&DG()?DG().out(a):a.down||a.surrendered||a.g.dead;K.out=out;// ST4a: Hunde zählen wie in hund.js
K.health=b=>cl(Math.min(...['kopf','hals','brust'].map(p=>b.tissue[p]/b.max[p]),(b.tissue.bauch+b.tissue.vl+b.tissue.hl)/(b.max.bauch+b.max.vl+b.max.hl))*100*Math.min(1,b.blood/70),0,100);
function log(t){const b=S.battle;if(!b)return;b.log.unshift({time:Math.floor(b.time),text:t});b.log.length=Math.min(60,b.log.length);K.onLog?.(t);}
function state(b,mode,dur=0){if(b.fig?.back)C.back(b.fig,0);b.mode=mode;b.clock=0;b.duration=dur;b.struck=false;b.ticks=0;b.phase=0;if(NAME[mode])b.attacks[mode]=(b.attacks[mode]||0)+1;}
const uOf=b=>b.P.sz*K.SCALE,facing=b=>C.state(b.fig).facing,act=id=>S.battle?.actors.find(a=>a.id===id);

// ---------------------------------------------------------------- Blut und Staub (wie bei Hund, Bär und Katze)
function spray(b,x,y,z,n,dir=null){for(let i=0;i<n;i++){const an=dir==null?rnd(0,TAU):dir+rnd(-.7,.7),v=rnd(15,75);b.spray.push({x,y,z,vx:Math.cos(an)*v,vy:Math.sin(an)*v*.55,vz:rnd(10,70),s:Math.random()<.3?2:1});}
 if(b.spray.length>240)b.spray.splice(0,b.spray.length-240);}
function stain(x,y,r){M.stains.push({x:x+rnd(-3,3),y:y+rnd(-2,2),r});if(M.stains.length>420)M.stains.shift();}
function stepSpray(b,dt){for(let i=b.spray.length-1;i>=0;i--){const p=b.spray[i];p.vz-=170*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.z<=0){b.spray.splice(i,1);if(Math.random()<.55)stain(p.x,p.y,p.s+Math.random()*1.4);}}
 for(let i=b.dust.length-1;i>=0;i--){const p=b.dust[i];p.vz-=150*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.z<=0)b.dust.splice(i,1);}}
// Sand aus den Hufen: fliegt nach hinten, Menge nach Tempo (Zeichenarbeit: höchstens 90 Körner je Rind)
function sand(b,x,y,n,vx,up=1){for(let i=0;i<n;i++)b.dust.push({x:x+rnd(-4,4),y:y+rnd(-2,2),z:rnd(0,3),vx:vx+rnd(-30,30),vy:rnd(-12,12),vz:rnd(20,70)*up,c:Math.random()<.5?'#c9b17f':'#a8905f'});if(b.dust.length>90)b.dust.splice(0,b.dust.length-90);}
// Stelle am Körper des Rinds im Bild (aus dem Skelett des letzten Bilds): x nach vorn, y nach oben negativ, in Skelett-Einheiten
function anchor(R,part){if(part==='kopf')return [R.hcx,R.hcy];if(part==='hals')return [lerp(R.nbx,R.sx,.4),lerp(R.nby,R.sy,.4)-1];if(part==='brust')return [R.sx+2,R.sy+7];
 if(part==='bauch')return [R.cx,(R.hy+R.sy)/2+6];const fr=part==='vl',l=R.legs.find(l=>l.front===fr&&l.near)||R.legs[fr?3:2];return [l.kx,l.ky];}
K.anchor=anchor;K.partWorld=(b,p)=>partWorld(b,p);
function toWorld(b,x,y){const R=b.fig._R,th=R?R.th:(facing(b)>0?0:Math.PI),u=uOf(b);return {x:b.x+Math.cos(th)*x*u,y:b.y+(y+C.DK*Math.sin(th)*x)*u};}
function partWorld(b,part){const R=b.fig._R;if(!R)return {x:b.x,y:b.y,z:30*uOf(b)};const [ax,ay]=anchor(R,part),w=toWorld(b,ax,0);return {x:w.x,y:b.y,z:-ay*uOf(b)};}
// Stirn des Rinds im Bild (Arenakoordinaten mit Höhe, wie M.contactAnchor)
function brow(b){const R=b.fig._R;if(!R)return {x:b.x+facing(b)*b.ext,y:b.y-30*uOf(b)};const [x,y]=frontOf(R,b.P.SH);return toWorld(b,x,y);}
K.brow=brow;
// Spitze des führenden Horns im Bild (dieselbe räumliche Kurve wie der Zeichner, Seitenansicht): Kopfrahmen wie in drawBull (Bezugshaltung HE0 = −0,8)
const HC=Math.cos(-.8),HS=Math.sin(-.8);
function tipLocal(R,SH,D,fr=1){const P0=C.hornCurve(SH,D.appearance.horn||1),P=fr<1?C.hornCut(P0,fr):P0,q=P[P.length-1],A=q[0]+.62*q[2],B=-q[1]+.24*q[2];
 const x=-1.2+HC*A-HS*B,y=-5.6+HS*A+HC*B,co=Math.cos(R.he)*SH.headS,si=Math.sin(R.he)*SH.headS;return [R.hcx+co*x+si*y,R.hcy-si*x+co*y];}
function hornTip(b){const R=b.fig._R;if(!R)return brow(b);const [x,y]=tipLocal(R,b.P.SH,b.stier,b.fig.hornBr?.[facing(b)>0?'r':'l']??1);return toWorld(b,x,y);}
K.hornTip=hornTip;

// ---------------------------------------------------------------- Schaden am Rind. kind: cut | stab | blunt | bite | claw
const WOUND_AT={kopf:[[-3,3],[-3,2]],hals:[[-4,4],[-3,3]],brust:[[-3,3],[-3,4]],bauch:[[-10,10],[-4,4]],vl:[[-1.5,1.5],[-3,5]],hl:[[-2,2],[-3,5]]};
function hurt(b,part,dmg,kind,att){if(b.g.dead||!(dmg>0))return 0;const P=b.P;
 const wd=dmg*({cut:.95,blunt:.75,stab:1,bite:.9,claw:.95}[kind]??1)/(P.res*K.OPT.haerte);
 b.tissue[part]=Math.max(0,b.tissue[part]-wd);b.taken+=wd;b.hit=.3;
 const bk={bite:.03,claw:.04,cut:.045,stab:.05,blunt:.006}[kind]??.02,pk={hals:1.6,kopf:.9,brust:1,bauch:1.2,vl:.8,hl:.8}[part];
 b.bleed[part]=(b.bleed[part]||0)+wd*bk*pk;b.blood=Math.max(0,b.blood-wd*({bite:.06,claw:.08,cut:.09,stab:.09,blunt:.02}[kind]??.05)*pk);
 b.morale-=wd*1.1*(1-P.mut)*(1.1-P.wild*.5);
 const [u,v]=WOUND_AT[part];if(kind!=='blunt'||wd>4){b.wounds.push({part,u:rnd(u[0],u[1]),v:rnd(v[0],v[1]),size:cl(wd/3,1,6),kind,t:S.battle?.time||0,seed:Math.random()*1e4});if(b.wounds.length>20)b.wounds.shift();}// Zeichenarbeit: höchstens 20 Wunden je Rind
 const w=partWorld(b,part);if(kind!=='blunt'){spray(b,w.x,w.y,w.z,Math.min(26,3+wd*1.4),att?Math.atan2(b.y-att.y,b.x-att.x):null);if(wd>5)stain(w.x,w.y,2+wd*.15);}
 if(att){b.lastAttacker=att.id;att.damage=(att.damage||0)+wd;if(wd>2.5)b.grudge=att.id;}
 if(b.tissue.hals<=0||b.tissue.kopf<=0||b.tissue.brust<=0)die(b,att,{hals:'Neck opened',kopf:'Skull broken',brust:'Heart found'}[b.tissue.hals<=0?'hals':b.tissue.kopf<=0?'kopf':'brust']);
 return wd;}
K.hurt=hurt;
// Tod: Das Rind sinkt über den Kniefall auf die Seite des Liegens (Haltung „Liegen“ aus ST1/ST2)
function die(b,a,cause){if(b.g.dead)return;b.g.dead=true;b.down=true;b.death=true;b.g.cause=cause||'Bled out';b.g.killer=a?a.g.name:'';if(a)a.kills=(a.kills||0)+1;state(b,'dead',99);
 const fig=b.fig;C.go(fig,null);C.head(fig,'up');b.ty=null;if(!fig.turn)C.pose(fig,'lie');
 log(a?a.g.name+' kills '+b.g.name+'. ('+b.g.cause+') The butcher has been told to wait.':b.g.name+' kneels in the sand and does not get up. The crowd claps for the sand.');K.deathShot?.(b,a,b.g.cause);/* ST8a: Sterbe-Nahaufnahme (stier-wunde.js) */}

// ---------------------------------------------------------------- Treffer am Rind (Mensch, Hund, Löwe) über M.rexReceive
const HPART={head:'kopf',neck:'hals',chest:'brust',belly:'bauch',ls:'brust',rs:'brust',lua:'vl',rua:'vl',lfa:'vl',rfa:'vl',lh:'vl',rh:'vl',lt:'hl',rt:'hl',lsh:'hl',rsh:'hl',lf:'hl',rf:'hl'};
function receive(a,d,projectile,snapshot){if(d.g.dead)return;const ef=snapshot||M.effective(a),w=ef.w||{};
 if(a.dog||a.lion||a.rex){const part=HPART[ef.partId]||(Math.random()<.4?'hl':Math.random()<.5?'bauch':'hals'),wd=hurt(d,part,(ef.damage||w.damage||10)*rnd(.85,1.15),'bite',a);afterHit(d,a,wd);return;}
 if(!projectile&&dist(a,d)>ef.range+d.r+d.ext*.6+18)return;
 if(projectile&&w.id==='net'){M.floater?.(d.x,d.y-60,'SHRUGS OFF THE NET','#e9d1a2');log(d.g.name+' shakes the net off its horns and keeps the knot as a souvenir.');return;}
 // Im Galopp schwer zu treffen, benommen an der Wand oder mit dem Kopf am Boden leicht
 const ag=a.g.stats,v=d.fig.v||0,fast=v>220?.25:v>120?.12:0,easy=d.mode==='wall'?.3:d.mode==='gore'&&d.phase>=1?.12:d.mode==='blown'?.1:0;
 const acc=cl(.25+(projectile?ag.precision:ag.dexterity||48)*.014+(ag.experience||0)*.01-fast+easy,.2,.97);if(Math.random()>acc)return;
 let dmg=ef.damage*rnd(.8,1.2)*(projectile?1:M.spacingFactor?M.spacingFactor(w,dist(a,d)-d.r*.5,ef.range):1)*(a.energy<15?.6:1);if(w.id==='fist')dmg*=.25;else if(w.bladed)dmg*=1.05;
 const rel=Math.abs(M.angleDiff(M.angle(d,a),d.a)),r=Math.random();
 const part=K.forcePart||(rel<.9?(r<.35?'kopf':r<.55?'hals':r<.8?'brust':'vl'):rel<2.2?(r<.18?'hals':r<.36?'brust':r<.74?'bauch':r<.86?'vl':'hl'):(r<.55?'hl':r<.92?'bauch':'hals'));K.forcePart=null;// ST8a: K.forcePart (Kampf-Editor) legt die Stelle des nächsten Treffers fest
 const kind=w.bladed?(w.attack==='thrust'||/spear|trident|dagger|javelin/.test(w.id||'')?'stab':'cut'):projectile?'stab':'blunt';
 const n0=d.wounds.length,w0=d.wounds[n0-1],dead0=d.g.dead,wd=hurt(d,part,dmg,kind,a);M.recordDamage?.(a,ef.attackKey||a.lastAttackKey||'slash',dmg);
 K.hurtShot?.(d,a,part,wd,w,!!projectile,d.wounds[d.wounds.length-1]!==w0?d.wounds[d.wounds.length-1]:null,!dead0&&d.g.dead);// ST8a: Nahaufnahme „Mensch verletzt Stier“ (stier-wunde.js)
a.contactPoint={x:d.x,y:d.y-30*d.P.sz};if(w.item)w.item.blood=Math.min(1,(w.item.blood||0)+dmg/55);
 if(wd>5)log(a.g.name+' hits '+d.g.name+' in the '+PART_EN[part]+'.');afterHit(d,a,wd);}
// Ein Treffer macht ihn nicht langsamer: Der Ansturm lässt sich nicht abbrechen (Regel 7). Steht er, merkt er sich den Angreifer und nimmt ihn als Nächstes.
function afterHit(d,a,wd){if(d.g.dead||!a)return;const t=S.battle?.time||0;
 if(d.mode==='gore'&&wd>2.5&&Math.random()<.4+.4*d.P.wild){d.grudge=a.id;C.head(d.fig,'up');state(d,'approach');d.cool=.2;}
 else if(wd>1&&['approach','threat'].includes(d.mode))d.grudge=a.id;
 if(wd>3&&d.mode==='threat'&&d.clock<.6)d.clock=Math.max(d.clock,d.duration-.5);// ein Stich treibt ihn sofort los
 if(K.OPT.zurueck&&wd>=.6&&human(a))recoilTry(d,a,wd,t);
 d.hitAt=t;}
// Zurückweichen: nicht mitten im Ansturm, Aufspießen, Nahangriff oder Nachsetzen, nicht aus vollem Lauf, nicht öfter als etwa jede Sekunde
function recoilTry(d,a,wd,t){if(!['approach','threat','space','blown','wall','recoil'].includes(d.mode)||d.mode==='recoil'&&d.clock<.3)return false;const fig=d.fig;
 if(fig.mode!=='stand'||C.moving(fig)||fig.turn||fig.act||(fig.v||0)>150||t-(d.recoilAt??-9)<.8)return false;startRecoil(d,a,wd);return true;}
function startRecoil(d,a,wd){const t=S.battle?.time||0,w=cl(wd/8,.4,1.6),fwd=!!a&&(a.x-d.x)*facing(d)<0;// von hinten getroffen: nach vorn weg
 state(d,'recoil',.5+.3*w);d.recoilAt=t;d.recoils=(d.recoils||0)+1;d.recoilW=w;d.recoilFwd=fwd;if(a){d.from=a.id;d.grudge=a.id;}
 C.head(d.fig,'up');C.expr(d.fig,w>.9?'toss':'snort',t);
 log(fwd?d.g.name+' jumps forward from the blow behind it and swings round, looking for the culprit.':w>1?'The blow rocks '+d.g.name+' back on its heels. It shakes its head and comes again.':d.g.name+' flinches back from the blade, snorting, then lowers its horns.');}
function recoil(b,dt,t){const fig=b.fig,u=b.clock/b.duration,w=b.recoilW||1,f=facing(b),dir=b.recoilFwd?f:-f;
 b.jerk=.55*Math.min(1,w)*Math.sin(Math.PI*cl(b.clock/.4,0,1));// Kopf schnellt hoch und kommt wieder
 const frei=room(b,dir)>(dir===f?brakePx(b):0)+18;
 if(u<.7&&frei){if(b.recoilFwd){C.back(fig,0);C.go(fig,'trot');}else{C.back(fig,1);C.go(fig,'trot');}b.ty=null;}
 else{C.go(fig,null);b.ty=null;}
 if(b.clock>=b.duration&&(fig.v||0)<4){C.back(fig,0);b.jerk=0;halt(b);state(b,'approach');b.threatDone=true;b.cool=.1;}}
K.recoil=startRecoil;
const baseReceive=M.rexReceive;M.rexReceive=function(a,d){if(d?.stier)return receive.apply(this,arguments);return baseReceive?.apply(this,arguments);};

// ---------------------------------------------------------------- Das Rind trifft
const pick=L=>{let x=Math.random()*L.reduce((n,e)=>n+e[1],0);for(const e of L){x-=e[1];if(x<=0)return e[0];}return L[0][0];};
const human=t=>t&&!t.stier&&!t.katze&&!t.bear&&!t.dog&&!t.rex,fallen=t=>human(t)&&((t.fallTimer||0)>0||t.down||t.state==='fallen');
const safePart=(T,p)=>T.g.body[p]?.missing?'chest':p;
// Rüstung (über DOG.biteFactor wie bei Katze und Bär): gegen die Wucht hilft sie wenig, gegen das Horn viel, gegen den Huf mittel
function armorF(t,part,kind){const bf=DG()?.biteFactor?.(t,part,'bite')?.f??1;return kind==='ram'?.62+.38*bf:kind==='gore'?.32+.68*bf:.5+.5*bf;}
K.armorF=armorF;
function hurtHuman(b,t,kind,partId,dmg){const old=t.taken,wasDead=t.g.dead,f=armorF(t,partId,kind);dmg*=f*K.OPT.schaden;
 const rg=Math.max(70,dist(b,t)+20),nm={ram:'Charge',gore:'Horn',hoof:'Hooves',fall:'The ground'}[kind]||'Horns';
 // blockRoll 1: Eine Waffe pariert kein halbes Tonnengewicht (Schild stemmen kommt in ST3b)
 const ef={...M.effective(b),damage:dmg,range:rg,attackKey:'bull-'+kind,partId,blockRoll:1,w:{id:'bull-'+kind,name:nm,damage:dmg,range:rg,weight:kind==='ram'||kind==='fall'?16:kind==='hoof'?10:6,pen:kind==='gore'?.5:.25,crit:1.2,bladed:false,ammo:0,block:0}};
 M.hit(b,t,false,ef);const landed=t.taken>old;
 if(landed){b.hits++;const p=t.g.body[partId];// Hornstich = tiefer Stich wie im Spiel (registerCombatInjury in sim.js): Stichzähler hoch, Blutung mindestens 3 + Stiche
  if(p&&kind==='gore'){p.deepStabs=Math.min(24,(p.deepStabs||0)+1);p.bleed=Math.max((p.bleed||0)+(1+dmg*.03)*f,3+p.deepStabs);}
  if(kind==='gore'){b.hornBlood=Math.min(1,(b.hornBlood||0)+.35);try{const pt=M.contactAnchor(t,partId||'chest');spray(b,pt.x,pt.y+8,Math.max(4,t.y-pt.y),8+dmg*.35,b.a);}catch{}}
  if(!wasDead&&t.g.dead)b.kills++;
  if(!t.g.dead&&!t.down&&t.g.body.chest&&!(t.g.body.chest.hp>0))caveIn(b,t);}
 return landed;}
// Eingedrückter Brustkorb: 1.0 zählt eine Brust mit 0 erst unter Gesundheit 62 (sim.js, incapacitated). Gegen ein halbes Tonnengewicht gilt hier fest:
// ist der Brustkorb eingedrückt, steht er nicht mehr auf (wie down() in sim.js, nur die Kampfwerte; Moral und Spielstand bleiben unberührt)
function caveIn(b,t){M.fallFx?.onDown?.(t);t.hitsAtDown??=t.hitsTaken||0;t.healthAtDown??=Math.round(M.health(t.g));
 t.down=true;t.kneeTimer=0;t.state='down';t.wind=0;t.block=false;t.reason='Ribcage caved in by '+b.g.name;t.downWhy='Brustkorb';b.caved++;
 log(t.g.name+"'s ribcage has gone in like a basket under a cart. He stays down and breathes in very small pieces.");}
function strike(b,t,kind,dmg,at){if(!t||t.g.dead)return false;
 if(t.stier){const wd=hurt(t,pick([['kopf',.3],['hals',.2],['brust',.2],['bauch',.2],['vl',.1]]),dmg*K.OPT.schaden,kind==='gore'?'stab':'blunt',b);b.hits++;if(t.g.dead)b.kills++;afterHit(t,b,wd);return true;}
 if(!human(t))return K.hitOther?K.hitOther(b,t,kind,dmg,at):false;return hurtHuman(b,t,kind,at,dmg);}// ST4a: Tiere (stier-tiere.js)
// Der Umgerannte fällt so, dass sein Kopf vom Rind weg zeigt (er wird von vorn umgerissen)
const HY={head:-62,neck:-56,chest:-47,belly:-35,ls:-49,rs:-49,lua:-43,rua:-43,lfa:-35,rfa:-35,lh:-35,rh:-35,lt:-23,rt:-23,lsh:-11,rsh:-11,lf:-2,rf:-2};
function groundPoint(V,part){if(V._bgOn&&V.bgP)return bgPoint(V,part);const sc=(V.g.height||180)/180*1.14,face=Math.cos(V.a||0)>=0?1:-1,rot=(V.fallSide||-1)*1.35,xs=part[0]==='l'?-8:part[0]==='r'?8:0,ys=HY[part]??-45;
 return {x:V.x+(12+Math.cos(rot)*xs-Math.sin(rot)*ys)*sc*face,y:V.y+(5+Math.sin(rot)*xs+Math.cos(rot)*ys)*sc};}
K.groundPoint=groundPoint;
function bestSide(b,T,f){let best=-1,bx=-1e9;for(const fs of [-1,1]){T.fallSide=fs;const x=(groundPoint(T,'head').x-T.x)*f;if(x>bx){bx=x;best=fs;}}T.fallSide=best;}
// Welche Stelle die Stirn trifft: die Körperstelle des Menschen, die im Augenblick des Aufpralls der Stirn am nächsten ist
const RAM_PARTS=['chest','belly','lt','rt','ls','rs'],GRAZE_PARTS=['lt','rt','belly','ls','rs','lua','rua','lsh','rsh'];
function impactPart(b,V,w=brow(b),L=RAM_PARTS){let best=L[0],bd=1e9;const dep=V.y-b.y;for(const p of L){if(V.g.body[p]?.missing||!(V.g.body[p]?.hp>0)&&L.length>1)continue;let q;try{q=M.contactAnchor(V,p);}catch{continue;}const d=Math.abs(q.y-dep-w.y)+(p[0]==='l'||p[0]==='r'?rnd(0,4):0);if(d<bd){bd=d;best=p;}}return best;}
function contact(kind,b,V,part,ground){const w=kind==='graze'?hornTip(b):brow(b);let q;try{q=ground?groundPoint(V,part):M.contactAnchor(V,part);}catch{q={x:V.x,y:V.y-40};}
 // Abstand im Raum: der Versatz in der Tiefe der Arena (V.y − b.y) ist die Seite, zu der das Horn ausgreift, und zählt nicht als Höhenfehler
 const dx=q.x-w.x,dy=q.y-(V.y-b.y)-w.y,d=Math.hypot(dx,dy),e={kind,part,dx,dy,d,cm:d/(1.14*81/180),t:S.battle?.time||0,v:Math.round(b.fig.v||0),hl:+(b.fig.hl||0).toFixed(2),hg:+(b.fig.hg||0).toFixed(2)};K.contacts.push(e);if(K.contacts.length>200)K.contacts.shift();return e;}

// ---------------------------------------------------------------- Bewegung: Der Körper kommt nur so weit voran, wie die Beine laufen (STIER.step, Ort ox/oz)
const BX=[110,930],BY=[190,605];
// Platz bis zur Wand in Blickrichtung (Bildpunkte), Bremsweg und der Weg, den Bremsen plus Herumwerfen braucht (aus den Werten von STIER.step)
const xb=b=>[BX[0]+b.ext,BX[1]-b.ext];
function room(b,f=facing(b)){const X=xb(b);return f>0?X[1]-b.x:b.x-X[0];}
function brakePx(b){const v=b.fig.v||0,hs=b.P.hs;return v*v/(2*820/hs)*uOf(b);}
function throwPx(b){const v=b.fig.v||0,hs=b.P.hs,v1=240*b.P.pc,a=Math.min(v,v1);return ((v>v1?(v*v-v1*v1)/(2*820/hs):0)+a*a/(2*430/hs))*uOf(b)+8;}
K.room=room;K.throwPx=throwPx;
// Fahren: Richtung über STIER.turn (immer über die Vorderansicht), Tempo über STIER.go; quer (in der Tiefe der Arena) lenkt er nur im Lauf nach
function drive(b,tx,ty,gait,through){const fig=b.fig,st=C.state(fig),dx=tx-b.x,dy=ty-b.y,d=Math.hypot(dx,dy),want=dx>=0?1:-1;b.ty=ty;
 if(fig.mode!=='stand'&&!C.moving(fig)){C.go(fig,gait);return d;}
 if(Math.abs(dx)>16&&want!==st.facing&&!fig.turn&&!fig.turnWant){C.turn(fig,'auto');if(st.v>200*b.P.pc)b.throws++;}
 if(!fig.turn&&!fig.turnWant&&room(b,st.facing)<brakePx(b)+6&&!(b.mode==='charge'&&K.OPT.wand))C.go(fig,null);// nicht in die Wand laufen (außer im Ansturm)
 else if(!through&&Math.abs(dx)<=brakePx(b)+3&&Math.abs(dy)<16)C.go(fig,null);
 else C.go(fig,gait==='gallop'&&b.energy<15?'trot':gait);
 return d;}
function halt(b){C.go(b.fig,null);b.ty=null;}
function faceTo(b,t){const fig=b.fig,want=t.x>=b.x?1:-1;if(want!==facing(b)&&!fig.turn&&!fig.turnWant){C.go(fig,null);C.turn(fig,'stand');return false;}return !fig.turn&&!fig.turnWant;}
const minRun=b=>cl(200+80*b.P.wild,200,280)*Math.sqrt(b.P.sz);// so viel Anlauf will er mindestens

// ---------------------------------------------------------------- Ziel fassen: was sich bewegt, nah ist oder ihn zuletzt verletzt hat
function foes(b){return S.battle.actors.filter(a=>a.team!==b.team&&!a.g.dead&&!a.surrendered&&!(a.stier&&a.fled)&&!(a.bear&&a.fled)&&!(a.dog&&DG()?.out(a)));}
function chooseTarget(b){const L=foes(b).filter(a=>!a.horn&&!a.fly);if(!L.length)return null;
 const g=b.grudge&&L.find(a=>a.id===b.grudge);if(g&&dist(g,b)<420)return g;
 const up=L.filter(a=>a.stier||!a.down);// wer kampfunfähig liegt, ist kein Ziel, solange noch einer steht
 const score=a=>dist(a,b)-(a.moveSpeed||a.velocity||0)*.6-(a.id===b.targetId?60:0);
 return (up.length?up:L).sort((p,q)=>score(p)-score(q))[0];}

// ---------------------------------------------------------------- Aufprall: Umrammen, Streifen, Verfehlen (entscheidet der Kampfkern)
// Bahn: voll getroffen nahe der Mitte, am Rand nur gestreift. Ausweichen: Reflexe und Gewandtheit, schwere Rüstung macht langsamer,
// wer den Stier nicht kommen sieht, weicht kaum aus, ein hohes Tempo lässt weniger Zeit. Die Bewegung des Ausweichens folgt in ST3b.
const laneOf=(b,V)=>({ram:(11*uOf(b)+(V.r||12))/1.6,graze:(Math.max(11,C.hornSpan(b.stier,b.P.SH)/C.CM*.5+4)*uOf(b)+(V.r||12))/1.45});
K.laneOf=laneOf;
function dodgeP(b,V,sf,busy){const ag=V.g.stats,sees=Math.abs(M.angleDiff(M.angle(V,b),V.a||0))<1.6,bf=DG()?.biteFactor?.(V,'chest','bite')?.f??1;
 return cl((.07+(ag.reflex||48)*.004+(ag.agility||48)*.0025)*(sees?1:.25)*(1-.4*(1-bf))*(1-.3*cl(sf,0,1))*((V.stagger||0)>0||(V.wind||0)>0||busy?.5:1)*K.OPT.ausweichen,0,.8);}
K.dodgeP=dodgeP;
function impact(b,V){const fig=b.fig,P=b.P,v=fig.v||0,sf=cl(v/(380*P.pc),0,1.1),f=facing(b),dy=Math.abs(V.y-b.y),L=laneOf(b,V),forced=b.forceOut;b.hitIds.add(V.id);b.hitAt={id:V.id,t:S.battle.time};
 let o=dy<L.ram?'ram':'graze';const lk=o,pl=b.plan?.get(V.id);// ST3b1: der Kampfkern hat schon vor dem Aufprall entschieden, der Mann ist schon in Bewegung
 if(pl!==undefined){if(pl)o=pl;}else{const pd=dodgeP(b,V,sf);if(Math.random()<pd)o=o==='ram'&&Math.random()<.45?'graze':'miss';}
 if(pl==='shield'||pl==='spear'){if(upright(V)&&V.bw?.kind===pl&&(pl==='shield'?shieldHit(b,V,sf,lk):spearHit(b,V,sf)))return pl;o=lk;}// ST3b2: Schild stemmen, Speer einstemmen
 if(o==='ram'&&Math.random()<pinP(b,V))o='pin';// ST3c3a: an der Mauer wird gequetscht statt geworfen
 if(o==='ram'&&Math.random()<impaleP(b,V,sf)*(b.slip?.6:1))o='impale';b.slip=false;
 if(forced&&V.id===b.targetId&&(BRACE_OUT[forced]||forced==='cutHit')){b.forceOut=null;}
 else if(forced&&V.id===b.targetId){o=forced==='wall'?'miss':forced==='fling'||forced==='gutToss'?'impale':forced;b.forceOut=null;if(forced==='wall')b.toWall=true;if(o==='impale')b.throwWant=forced==='fling'?'fling':'toss';if(forced==='gutToss')b.gutForce=1;}
 if(/^pin/.test(o)){if(o!=='pin')b.pinOut=o==='pinLie'?'lie':'rise';if(upright(V)&&wallGap(V,f)<(V.r||12)+40){startPin(b,V,sf);return 'pin';}o='ram';b.pinOut=null;}
 if(o==='impale'){startImpale(b,V,sf);return o;}
 const side=V.y>=b.y?1:-1;
 if(o==='ram'){const part=impactPart(b,V),dmg=P.ram*(.35+.65*sf)*K.OPT.wucht*rnd(.85,1.15);contact('ram',b,V,part);
  // Stirn trifft die Stelle, Schulter und Brust des Rinds kommen gleich hinterher und treffen den Brustkorb (Fahrplan: „Aufprall von Stirn und Schulter, Rippen brechen“)
  const ribs=V.g.body.chest?.hp>0?'chest':pick([['ls',.4],['rs',.4],['neck',.2]]);// ist der Brustkorb schon eingedrückt, trifft es Schultern und Hals
  const ok=part===ribs?strike(b,V,'ram',dmg,part):strike(b,V,'ram',dmg*.6,part)|strike(b,V,'ram',dmg*.55,ribs);b.rams++;
  const D=cl(25+38*sf*Math.sqrt(P.mass/(V.g.weight||80)),30,190),tt=.3+D/400;
  K.shot?.('ram',b,V,{part,kill:V.g.dead,cave:!(V.g.body.chest?.hp>0)});// ST7a: Nahaufnahme Umrammen im Bild des Aufpralls (dist/stier-shots.js)
  if(!V.g.dead){M.knockdown(V,'Run down by '+b.g.name,2.6+1.2*sf);bestSide(b,V,f);}V.kx=V.ky=0;b.toss={id:V.id,vx:f*2*D/tt,vy:side*D*.35*2/tt,left:tt,T:tt};
  fig.v=v*cl(1-.6*(V.g.weight||80)/P.mass,.6,.95);
  if(V.g.dead)log(b.g.name+' goes through '+V.g.name+' at full gallop. He lands somewhere behind it, finished.');
  else if(ok)log(b.g.name+' hits '+V.g.name+' head-on and throws him across the sand like a sack of meal.');else log(b.g.name+' hits '+V.g.name+' square, but the armour takes it. He still goes down.');}
 else if(o==='graze'){const part=impactPart(b,V,hornTip(b),GRAZE_PARTS),dmg=P.gore*.3*(.5+.5*sf)*rnd(.85,1.15);contact('graze',b,V,part);const ok=strike(b,V,'gore',dmg,part);b.grazes++;
  V.ky=(V.ky||0)+side*40;if(!V.g.dead){if(sf>.6&&Math.random()<.35){M.knockdown(V,'Spun round by '+b.g.name,1.8);bestSide(b,V,f);}else M.stagger?.(V,18,side>0?Math.PI/2:-Math.PI/2);}
  log(ok?b.g.name+"'s horn rips a furrow along "+V.g.name+"'s "+({lt:'thigh',rt:'thigh',belly:'belly',ls:'shoulder',rs:'shoulder',lua:'arm',rua:'arm',lsh:'shin',rsh:'shin'}[part]||'side')+' and spins him round.':b.g.name+' clips '+V.g.name+' in passing. The armour screams, he does not.');}
 else{b.misses++;if(pl===undefined)V.ky=(V.ky||0)+side*28;const dv=V.bw?.kind==='dive';
  log(dv?V.g.name+' throws himself flat out of the way. '+b.g.name+' thunders over the spot where he was and finds only sand.':V.g.name+' steps out of the way. '+b.g.name+' thunders past and takes a little of his cloak with it.');}
 return o;}
// Trampeln: läuft er im Galopp über einen Liegenden, treffen ihn die Hufe (einmal je Lauf)
// ---------------------------------------------------------------- Aufspießen (ST3a2)
// Chance aus dem Ramm-Treffer: Hornstoß, Hornform (Langhörner und Urzeitrinder treffen breit, spießen aber schlechter), Tempo, Rüstung am Bauch,
// ein schwerer Mann ist schwerer zu heben. Vorschlag, eingemessen in ST19; Regler „Aufspießen“ im Kampf-Editor, Notausschalter ?stierSpiess=0.
function impaleP(b,V,sf){if(!K.OPT.spiess||sf<.25)return 0;const P=b.P,s=b.stier.stats,bf=DG()?.biteFactor?.(V,'belly','bite')?.f??1,ba=C.breed(b.stier.breed||b.stier.breedId)?.bauart,
  form=ba==='C'||ba==='H'?.5:1,heavy=cl(1.4-(V.g.weight||80)/(P.mass*.25),.4,1);
 return cl((.16+.44*(s.horn||50)/100)*Math.sqrt(cl(sf,0,1))*Math.pow(bf,.7)*form*heavy*K.OPT.spiess*Math.pow(b.fig.hornBr?.[facing(b)>0?'r':'l']??1,1.5),0,.9);}
K.impaleP=impaleP;
const IMP_PARTS=['belly','chest','lt','rt'],IMP_EN={belly:'belly',chest:'chest',lt:'thigh',rt:'thigh'};
// Drehpunkt am Körper des Menschen (Figureneinheiten wie in arena.js: x nach vorn, y nach oben negativ): vorn auf der getroffenen Stelle
const PIV={belly:[5,-35],chest:[5,-45],lt:[4,-23],rt:[4,-23]};K.PIV=PIV;
const G=390;// Schwerkraft in Bildpunkten je s² (Mensch 1,80 m ≈ 70 Bildpunkte)
function startImpale(b,V,sf){const fig=b.fig,P=b.P,f=facing(b),t=S.battle.time;
 // das führende Horn trifft die Seite des Manns, die ihm gegenüber steht: linkes Horn → rechter Oberschenkel
 let part=impactPart(b,V,hornTip(b),IMP_PARTS.filter(p=>p[0]!=='l'&&p[0]!=='r'||p===(b.lead==='l'?'rt':'lt')));if(b.gutForce)part='belly';part=safePart(V,part);
 contact('impale',b,V,part);const dmg=P.gore*(.55+.45*sf)*K.OPT.wucht*rnd(.85,1.15),ok=strike(b,V,'gore',dmg,part);b.impales++;
 const away=K.OPT.spiessRuecken!==0&&!V.down&&Math.cos(V.a||0)*(b.x-V.x)<0;// ST7b: stand er abgewandt (lief weg), trifft das Horn den Rücken
 if(!M.knockdown(V,'Gored by '+b.g.name,3)){V.fallTimer=V.fallDuration=3;V.riseDuration=V.riseDuration||1.25;V.state='fallen';}
 V.fallSide=1;if(!away)V.a=b.x<V.x?Math.PI:0;V.kx=V.ky=0;V.wind=0;V.pendingStrike=null;V.block=false;
 V.horn={by:b.id,part,near:Math.random()<.5,sw:0,swv:0,fold:.25,sf};b.victim=V.id;b.throwWant=b.throwWant||(Math.random()<cl(.35+P.mass/((V.g.weight||80)*20),.35,.75)?'toss':'fling');
 if(away)V.horn.back=true;
 // ST7b: Nahaufnahme im Bild des Treffers: dieselbe Stelle (Oberschenkel nahe der Mitte als Leiste), dasselbe Horn, derselbe Wurf (dist/stier-shots.js kind:'impale')
 K.shot?.('impale',b,V,{spot:away?'back':part==='belly'||part==='chest'?part:Math.random()<.35?'groin':'thigh',lead:b.lead==='l'?'l':'r',toss:b.throwWant,kill:V.g.dead,ok});
 state(b,'impale');b.carryT=rnd(.45,.95)*(1.2-.4*P.wild);b.tipPrev=null;fig.v=(fig.v||0)*cl(1-.5*(V.g.weight||80)/P.mass,.55,.9);C.go(fig,'trot');C.head(fig,'up');b.hornBlood=1;
 log(V.g.dead?b.g.name+' picks up what is left of '+V.g.name+' on its '+(b.lead==='l'?'left':'right')+' horn.':
  b.g.name+' hooks '+V.g.name+' on its '+(b.lead==='l'?'left':'right')+' horn, through the '+IMP_EN[part]+(ok?'':' (the armour turns most of it)')+', and lifts him off the sand.');}
// Ablauf am Horn: 0 Kopf hoch (der Mann kommt mit), 1 tragen (er bremst, das Gewicht zieht den Kopf herunter), 2 schütteln, 3 Ruck nach oben und loslassen
function impale(b,dt,t){const fig=b.fig,P=b.P,V=act(b.victim);
 if(!V||!V.horn){b.hlOver=null;b.jerk=0;state(b,'approach');b.threatDone=true;b.cool=.5;return;}
 const load=cl((V.g.weight||80)/(P.mass*.3),.15,.75),c=b.clock;
 if(b.phase===0){const k=cl(c/.35,0,1);b.hlOver=lerp(1,load,k*k*(3-2*k));C.go(fig,(fig.v||0)>150?'trot':null);V.horn.fold=lerp(.25,1.1,k);if(c>=.35){b.phase=1;b.pc=c;}}
 else if(b.phase===1){C.go(fig,null);b.hlOver=load+.04*Math.sin(t*9);if(c-b.pc>=b.carryT&&(fig.v||0)<60){b.phase=2;b.pc=c;C.expr(fig,'toss',t);}}
 else if(b.phase===2){halt(b);const u=c-b.pc;b.hlOver=cl(load-.08+.2*Math.sin(u*TAU*3),0,1);
  if(!b.shook&&u>.3){b.shook=true;const ok=strike(b,V,'gore',P.gore*.15*rnd(.8,1.2),V.horn.part);if(ok)log(b.g.name+' shakes him on the horn like a dog with a slipper. The horn goes in a little further each time.');}
  if(u>=.7){b.phase=3;b.pc=c;b.shook=false;}}
 else{halt(b);const u=(c-b.pc)/.45,k=cl(u/.3,0,1);b.jerk=u<.35?k*k*(3-2*k):1-cl((u-.35)/.65,0,1);b.hlOver=load*(1-k);
  if(u>=.3&&V.horn)release(b,V,b.throwWant);
  if(u>=1){b.jerk=0;b.hlOver=null;b.throwWant=null;b.victim=null;C.head(fig,'up');state(b,'approach');b.threatDone=true;b.cool=rnd(.6,1.2);}}
 if(b.mode==='impale'&&wallCheck(b)){}}
// Der Mann hängt am Horn: der Drehpunkt (vorn auf der getroffenen Stelle) sitzt genau auf der Hornspitze, der Körper knickt darüber ein und schwingt
// mit jeder Bewegung des Kopfs mit (gedämpftes Pendel, angetrieben von der Beschleunigung der Hornspitze)
function attach(b,dt){const V=act(b.victim);if(!V||!V.horn)return;const H=V.horn,tip=hornTip(b),u=uOf(b),fac=Math.cos(V.a||0)>=0?1:-1;
 const pv=b.tipPrev,vx=pv&&dt>0?(tip.x-pv.x)/dt:0,vy=pv&&dt>0?(tip.y-pv.y)/dt:0,ax=pv&&dt>0&&pv.vx!=null?(vx-pv.vx)/dt:0,ay=pv&&dt>0&&pv.vy!=null?(vy-pv.vy)/dt:0;b.tipPrev={x:tip.x,y:tip.y,vx,vy};
 H.swv+=(-38*H.sw-5*H.swv-cl(ax,-4000,4000)*.0016-cl(ay,-4000,4000)*.0008*fac)*dt;H.sw=cl(H.sw+H.swv*dt,-.7,.7);
 // ST3c1: H.bl 0 … 1 blendet weich vom Stand in die Lage am Horn (Drehpunkt wandert von seiner Stelle am Körper zur Hornspitze); H.base: Grundneigung (Hornstoß: aufrecht)
 const e=H.bl==null?1:ease(H.bl);if(H.bl!=null){H.bl=Math.min(1,H.bl+dt/.14);H.x0??=V.x;H.y0??=V.y;}
 let [px,py]=PIV[H.part]||PIV.belly;if(H.back)px=-px;// ST7b: im Rücken sitzt der Drehpunkt hinten, der Mann biegt sich über dem Horn nach hinten durch
 const thigh=H.part==='lt'||H.part==='rt',base=(H.base??((H.back?-1:1)*(Math.PI/2+(thigh?.55:0))))+fac*H.sw,fold=H.fold*(thigh?.45:1)+.06*Math.sin((S.battle?.time||0)*11+V.x);
 const s=figS(V);V.x=lerp(H.x0??tip.x,tip.x,e);V.y=cl(lerp(H.y0??V.y,b.y+(H.near?3:-3)*u,e),BY[0],BY[1]);V.kx=V.ky=0;
 const pyW=lerp((H.y0??V.y)+py*s,tip.y,e);V.lift={dx:0,dy:pyW-V.y-py*(1-e)*s,tx:px*(1-e),ty:py*(1-e),px,py,r:(base+fold)*e,rf:(base-fold)*e};H.tip=tip;}
// Wurf: Hochwerfen (über den Rücken des Stiers, mit Überschlag, landet auf Rücken, Bauch oder Kopf) oder Abschleudern (seitlich, flach, rutscht aus).
// Der Flug endet genau in der Liegehaltung, die arena.js zeichnet (Versatz 12/5 und Neigung fallSide·1,35), damit der Aufschlag ohne Sprung übergeht.
const CEN=[0,-38];
function release(b,V,kind){const H=V.horn;if(!H)return;const L=V.lift||{},P=b.P,f=facing(b),fac=Math.cos(V.a||0)>=0?1:-1,s=(V.g.height||180)/180*1.14,
  wide=cl(.85+(V.g.weight||80)/420,.98,1.18)*(V.g.statureWide||1),sw=s*wide,r0=((L.r||0)+(L.rf??L.r??0))/2;
 // Ort der Körpermitte im Augenblick des Loslassens (aus der Lage am Horn)
 const cx=CEN[0]-(L.px||0),cy=CEN[1]-(L.py||0),Wc={x:V.x+(L.dx||0)+sw*fac*(Math.cos(r0)*cx-Math.sin(r0)*cy),y:V.y+(L.dy||0)+s*(Math.sin(r0)*cx+Math.cos(r0)*cy)};
 const toss=kind!=='fling',back=Math.random()<.6,fs=toss?(back?-1:1):(Math.random()<.75?1:-1),be=fs*1.35;// fallSide: −1 auf dem Rücken, +1 auf dem Bauch
 let r1=be;while(r1<r0+(toss?1.2:-.6))r1+=TAU;if(!toss&&r1-r0>2.2)r1-=TAU;// Hochwerfen: Überschlag vorwärts über den Kopf; Abschleudern: wenig Drehung
 const Rc={x:Math.cos(be)*CEN[0]-Math.sin(be)*CEN[1],y:Math.sin(be)*CEN[0]+Math.cos(be)*CEN[1]},str=cl(P.mass/((V.g.weight||80)*7),.7,1.25);
 V.x=Wc.x-sw*fac*(12+Rc.x);const z0=Math.max(4,V.y+s*(5+Rc.y)-Wc.y);
 const vz=(toss?rnd(190,260):rnd(110,160))*str,T=(vz+Math.sqrt(vz*vz+2*G*z0))/G,side=H.near?1:-1;
 // Hochwerfen: über den Rücken, landet hinter dem Hinterteil (Rumpflänge plus ein Stück), leicht seitlich; Abschleudern: flach zur Seite
 const rear=b.x-f*(P.SH.L*.55*uOf(b)+rnd(15,55)*str),vx=toss?(rear-V.x)/T:f*rnd(25,60)*str/T,vy=toss?side*rnd(10,28)/T:side*rnd(55,95)*str/T;
 V.fallSide=fs;V.horn=null;b.victim=null;gutTear(b,V,H);
 V.fly={by:b.id,kind:toss?'toss':'fling',t:0,T,z:z0,vz,vx,vy,r0,r1,fold0:Math.abs(((L.r||0)-(L.rf??L.r??0))/2),tx:12+Rc.x,ty:5+Rc.y,vImp:vz+G*T-vz};
 b.flights.push(V.id);if(toss)b.tosses++;else b.flings++;C.expr(b.fig,'toss',S.battle.time);
 log(toss?b.g.name+' throws its head up and '+V.g.name+' goes over its back, turning in the air like a badly thrown coin.':b.g.name+' flicks its head sideways and slings '+V.g.name+' off the horn into the sand.');}
// Flug: Bahn mit Schwerkraft, Drehung gleichmäßig bis zur Liegehaltung, das Einknicken löst sich in der Luft; Aufschlag mit Schaden an der Aufschlagstelle
function stepFlights(b,dt){for(let i=b.flights.length-1;i>=0;i--){const V=act(b.flights[i]),F=V?.fly;if(!F){b.flights.splice(i,1);if(V)delete V.lift;continue;}
  F.t=Math.min(F.T,F.t+dt);const k=F.t/F.T;F.z=Math.max(0,F.z+F.vz*dt-G*dt*dt/2);F.vz-=G*dt;V.x=cl(V.x+F.vx*dt,BX[0]-30,BX[1]+30);V.y=cl(V.y+F.vy*dt,BY[0],BY[1]);
  const r=lerp(F.r0,F.r1,k),fd=F.fold0*Math.max(0,1-k/.6);V.lift={dx:0,dy:-F.z,tx:F.tx,ty:F.ty,px:CEN[0],py:CEN[1],r:r+fd,rf:fd>.01?r-fd:undefined};if(V.lift.rf===undefined)delete V.lift.rf;
  if(Math.random()<dt*10)sand(b,V.x,V.y,1,0,.3);
  if(F.t>=F.T){b.flights.splice(i,1);delete V.lift;V.fly=null;land(b,V,F);}}}
function land(b,V,F){const vi=Math.abs(F.vz),toss=F.kind==='toss',head=toss&&Math.random()<.22,part=safePart(V,head?'head':V.fallSide<0?'chest':pick([['chest',.6],['belly',.4]]));
 const dmg=(10+vi*.075)*(toss?1:.7)*rnd(.85,1.15);if(!V.g.dead)strike(b,V,'fall',dmg,part);
 V.fallTimer=Math.max(V.fallTimer||0,(V.riseDuration||1.25)+rnd(1,2.2));V.fallDuration=V.fallTimer+1;V.state=V.state==='fallen'||V.g.dead||V.down?V.state:'fallen';
 sand(b,V.x,V.y,14,F.vx*.3,1.3);M.stains.push({x:V.x,y:V.y+2,r:2});
 const sl=toss?.25:.45;b.toss={id:V.id,vx:F.vx*(toss?.4:.9)*2,vy:F.vy*.9*2,left:sl,T:sl};
 if(V.gutNext&&!V.g.dead){if(V.gutNext.out==='lie'){V.gutLie={t:S.battle.time,by:V.gutNext.by};V.gutNext=null;}else V.gutNext.landed=1;}
 if(!V.g.dead)log(V.g.name+' comes down '+(head?'on his head':V.fallSide<0?'flat on his back':'face first')+(toss?' some way behind the bull. The sand is not as soft as it looks.':' and rolls to a stop. He is not sure which way is up.'));}

function trample(b,V){b.trampled.add(V.id);const v=b.fig.v||0;if(v<140||Math.random()>.65)return;const part=safePart(V,pick([['chest',.35],['belly',.35],['lt',.15],['rt',.15]]));
 if(strike(b,V,'hoof',b.P.hoof*cl(v/300,.6,1.3)*rnd(.8,1.2),part)){b.tramples++;bgJolt(V,5);log(b.g.name+' runs straight over '+V.g.name+'. Half a ton of hooves, one at a time.');}}

// ---------------------------------------------------------------- Ablauf je Bild
function stepBull(b,dt){const bt=S.battle,fig=b.fig,P=b.P,t=bt.time;b.clock+=dt;b.cool=Math.max(0,b.cool-dt);b.hit=Math.max(0,b.hit-dt);stepSpray(b,dt);
 if(!b.g.dead){let bl=0;for(const p of PARTS){const v=b.bleed[p]||0;if(v>0){bl+=v;b.bleed[p]=v*Math.exp(-dt*.1);}}b.blood=Math.max(0,b.blood-bl*dt);
  if(bl>.25&&Math.random()<dt*6){const w=partWorld(b,PARTS[Math.floor(Math.random()*6)]);stain(w.x,w.y,1+Math.random()*2);}
  const v=fig.v||0;b.energy=Math.min(100,b.energy+dt*(v<5?5:v<130?2:0)*P.stam*(b.mode==='blown'?1.6:1));if(b.blood<=16)die(b,act(b.lastAttacker)||null,'Bled out');}
 if(b.flights.length)stepFlights(b,dt);if(b.debris.length)stepDebris(b,dt);if(b.hornBits?.length)stepBits(b,dt);
 if(b.g.dead){if(b.victim){const V=act(b.victim);if(V?.horn)release(b,V,'fling');}b.pool=b.pool||{r:0};b.pool.r=Math.min(26*P.sz,b.pool.r+dt*5);animate(b,dt,t);return;}
 if(b.toss){const q=b.toss,V=act(q.id);if(V&&q.left>0){const k=q.left/q.T;V.x=cl(V.x+q.vx*k*dt,BX[0],BX[1]);V.y=cl(V.y+q.vy*k*dt,BY[0],BY[1]);q.left-=dt;if(Math.random()<dt*20)sand(b,V.x,V.y,1,-q.vx*.1,.6);}else b.toss=null;}
 if(K.tierStep?.(b,dt,t)){animate(b,dt,t);return;}// ST4a: gegen Tiere (stier-tiere.js)
 const m=b.mode;
 // ---- Ansturm läuft: das Ziel steht fest, gewechselt wird erst nach dem Lauf
 if(m==='charge'){charge(b,dt,t);animate(b,dt,t);if(b.mode==='impale')attach(b,dt);return;}
 if(m==='impale'){impale(b,dt,t);animate(b,dt,t);attach(b,dt);return;}
 if(m==='hook'||m==='swing'||m==='kick'){nah(b,dt,t);animate(b,dt,t);if(b.victim)attach(b,dt);return;}
 if(m==='pin'){pin(b,dt,t);animate(b,dt,t);return;}
 if(m==='flee'){flee(b,dt,t);animate(b,dt,t);return;}
 if(m==='recoil'){recoil(b,dt,t);animate(b,dt,t);return;}
 if(m==='wall'){halt(b);if(b.clock>b.duration){C.head(fig,'up');state(b,'approach');b.threatDone=true;b.cool=.2;}animate(b,dt,t);return;}
 if(m==='blown'){halt(b);if(b.clock>.3&&b.clock<.4&&!fig.expr)C.expr(fig,'snort',t);if(b.clock>b.duration&&b.energy>35){state(b,'approach');b.threatDone=false;}animate(b,dt,t);return;}
 const T=m==='gore'&&act(b.targetId)||chooseTarget(b);
 if(!T){halt(b);if(m!=='approach')state(b,'approach');animate(b,dt,t);return;}
 const d=dist(b,T),f=facing(b);
 if(m==='approach'&&K.OPT.ueben&&b.team===0&&!K.force&&!b.wantCharge&&!b.wantGore&&!b.wantSpace){halt(b);if(!fallen(T))faceTo(b,T);animate(b,dt,t);return;}
 if(m==='approach'){let fc=K.force&&b.team===0?K.force:null;if(fc){K.force=null;K.OPT.bodenOut=/^ground/.test(K.forceOut||'')?K.forceOut:null;if(K.OPT.bodenOut)K.forceOut=null;
   if(fc==='flee'){startFlee(b,true);animate(b,dt,t);return;}
   if(fc==='blown'){b.energy=10;}else if(fc==='gore'){if(human(T)&&!fallen(T)){M.knockdown(T,'Knocked down for the test',6);bestSide(b,T,f);}b.wantGore=true;}
   else if(fc==='charge'){b.energy=Math.max(b.energy,60);b.wantCharge=true;}else if(fc==='impale'){b.energy=Math.max(b.energy,60);b.wantCharge=true;K.forceOut=K.forceOut||'impale';}else if(fc==='space')b.wantSpace=true;else if(fc==='recoil'){startRecoil(b,human(T)?T:null,8);animate(b,dt,t);return;}else if(fc==='threat')b.threatDone=false;else if(fc==='hook'||fc==='swing'||fc==='kick'){if(human(T)&&!T.g.dead){startNah(b,T,fc,true);animate(b,dt,t);return;}}}
  if(!b.wantCharge&&!b.wantGore&&!fc&&(b.fleeAt??0)<=t){b.fleeAt=t+1;if(Math.random()<fleeP(b)){startFlee(b);animate(b,dt,t);return;}}
  if(fallen(T)&&!T.g.dead&&(K.OPT.nach||b.wantGore)&&b.energy>10&&(b.wantGore||b.cool<=0)){b.wantGore=false;b.targetId=T.id;b.gorePart=null;b.fallSeen=null;b.buttN=0;state(b,'gore');}
  else if(b.energy<25&&!b.wantCharge){state(b,'blown',rnd(3,5));b.blows++;C.head(fig,'low');log(b.g.name+' stands with its tongue out and its flanks pumping. It will be back.');}
  else if(fallen(T)){halt(b);faceTo(b,T);}
  else if(!b.wantSpace&&!b.wantCharge&&nahTry(b,T)){}
  else if(b.wantSpace||d<minRun(b)&&!b.wantCharge||b.wantCharge&&d<minRun(b)*.8){b.wantSpace=false;startSpace(b,T);}
  else{b.targetId=T.id;state(b,'threat',b.threatDone?rnd(.6,1.1):rnd(1.8,2.8)*(1.2-.4*P.wild));b.pawed=false;}}
 else if(m==='threat'){halt(b);const ok=faceTo(b,T);b.targetId=T.id;
  if(ok){C.head(fig,'low');if(!b.threatDone&&!b.pawed&&b.clock>.4){b.pawed=true;C.act(fig,'paw');C.expr(fig,'snort',t);
    log(b.g.name+' fixes its eyes on '+T.g.name+', lowers its head and paws the sand. '+T.g.name+' suddenly remembers his mother.');fright(b,T);}
  brace(b,T);}
  if(!fallen(T)&&b.clock>.5&&nahTry(b,T)){}
  else if(fallen(T)){state(b,'approach');}
  else if(b.clock>b.duration&&ok&&!fig.act&&(fig.v||0)<5){b.threatDone=true;if(d<minRun(b)*.8&&!b.wantCharge)startSpace(b,T);else startCharge(b,T);}}
 else if(m==='space'){const Tt=act(b.targetId)||T;
  // weg vom Gegner, bis genug Platz ist (der Gegner läuft mit, darum zählt der Abstand zu ihm, nicht ein fester Punkt). Wird er verfolgt, geht er in den Galopp
  // und wirft sich vor der Wand herum (Regel 10, Herumwerfen); so kommt er mit Platz für den Anlauf zurück.
  if(b.phase===0){const X=xb(b),A=b.away,gx=cl(Tt.x+A.dir*(A.want+80),X[0],X[1]),dd=dist(b,Tt),chased=dd<A.want*.9&&b.clock>.6;
   if(chased&&b.clock>.4&&(fig.v||0)<150&&!fig.turn&&nahTry(b,Tt,'kick'))return animate(b,dt,t);
   drive(b,gx,A.y,chased||C.SPRINT&&Math.abs(gx-b.x)>220?'gallop':'trot',true);const go=facing(b)===A.dir&&!fig.turn&&!fig.turnWant,v=fig.v||0;
   if(go&&(dd>=A.want&&(Tt.x-b.x)*A.dir<0||room(b,A.dir)<throwPx(b)+30&&b.clock>.8)||b.clock>6){b.phase=1;b.pc=b.clock;
    if(v>200*P.pc){C.go(fig,null);C.turn(fig,'throw');b.throws++;}}}
  else{// im Bogen zurück: weiter traben, das Wenden im Lauf dreht ihn zum Gegner
   // Sobald er zum Gegner steht, geht der Anlauf los, auch wenn der Bogen kürzer war als gewünscht (dann trifft er mit weniger Tempo)
   // Ist der Gegner hinter ihm schon zu nah für den Bogen (er läuft ihm nach), hält er an und tritt im Stand um
   const bh=-(Tt.x-b.x)*facing(b);if(fig.turn&&fig.turn.kind==='throw'){C.go(fig,null);if((fig.v||0)>40&&Math.random()<dt*25){const w=toWorld(b,b.P.SH.L*.3,0);sand(b,w.x,b.y+1,2,facing(b)*(fig.v||0)*uOf(b)*.25,1.2);}}
   else if(b.standTurn==null&&!fig.turn)b.standTurn=bh>0&&bh<2.2*85*uOf(b);
   if(b.standTurn&&!fig.turn&&!fig.turnWant&&bh>0){halt(b);if((fig.v||0)<1)faceTo(b,Tt);}else if(!b.standTurn||!fig.turn)drive(b,Tt.x,Tt.y,'trot',true);
   const ok=(Tt.x-b.x)*facing(b)>0&&!fig.turn&&!fig.turnWant;if(ok&&b.okAt==null)b.okAt=b.clock;
   const dd=dist(b,Tt),near=(Tt.x-brow(b).x)*facing(b)<30;
   if(ok&&near&&b.clock-b.okAt>.3&&(b.tries||0)<2){b.tries=(b.tries||0)+1;startSpace(b,Tt,true);}// steht er schon am Kopf: noch einmal Platz schaffen
   else if(ok&&(dd>=minRun(b)*.7||b.clock-b.okAt>.5)){b.threatDone=true;b.okAt=null;b.tries=0;startCharge(b,Tt);}
   else if(b.clock>9){halt(b);state(b,'approach');}}
  if(fallen(Tt)){halt(b);state(b,'approach');}}
 else if(m==='gore')gore(b,T,dt,t);
 animate(b,dt,t);}
// Abstand schaffen: der Bogen zurück (Wenden im Lauf, Halbmesser 85 Einheiten) frisst ein Stück des Abstands
function startSpace(b,T,again,short){const P=b.P,want=short?minRun(b)*.55+20:minRun(b)+60;// short: nach dem Nachsetzen nur ein paar Sprünge zurück, dann kurzer Anlauf
let away=b.x<T.x?-1:1;const X=xb(b);if(!again)b.tries=0;
 if((away<0?b.x-X[0]:X[1]-b.x)<want*.8)away=-away;// an der Wand: er trabt am Gegner vorbei auf die andere Seite
 const x=cl(T.x+away*want,X[0],X[1]),y=cl(b.y+(b.y<T.y?-1:1)*rnd(20,60),BY[0]+10,BY[1]-10);
 b.away={x,y,dir:away,want};b.targetId=T.id;b.okAt=null;b.standTurn=null;state(b,'space');b.spaces++;C.head(b.fig,'up');}
function startCharge(b,T){b.wantCharge=false;b.targetId=T.id;b.hitIds=new Set();b.trampled=new Set();b.toWall=false;if(K.forceOut&&b.team===0){b.forceOut=K.forceOut;K.forceOut=null;const hf={hornWall:['wall','wall'],hornShield:['shieldPush','shield'],hornSpear:['spearHold','spear']}[b.forceOut];if(hf){b.forceOut=hf[0];b.hornForce=hf[1];}}// ein erzwungener Ausgang gilt, bis ein Ansturm das Ziel wirklich erreicht
 state(b,"charge",8);b.charges++;b.plan=new Map();b.pre=new Map();b.braceForce=null;b.lockY=null;fright(b,T);b.energy-=b.P.runCost;b.lowered=false;b.passT=0;b.laneDx={};C.head(b.fig,'up');
 const T0=T;log(b.g.name+' charges '+T0.g.name+'. The tail goes up, the sand comes up, the crowd comes up.');}

// Ansturm: phase 0 Anlauf (Kopf oben, in den letzten zwei Sprüngen tief), 1 nach dem Gegner noch ein Stück weiter, 2 Herumwerfen
function charge(b,dt,t){const fig=b.fig,P=b.P,T=act(b.targetId),f=facing(b),v=fig.v||0,u=uOf(b);
 if(b.phase===0){
  const tx=T&&!T.g.dead?T.x:b.x+f*400,ty=b.lockY!=null?b.lockY:T&&!T.g.dead?T.y:b.y;drive(b,tx+f*40,ty,'gallop',true);
  // Kopf senken: rund eine halbe Sekunde vor dem Ziel (zwei Galoppsprünge)
  if(!b.lowered&&T&&(T.x-brow(b).x)*f<Math.max(70,v*u*.6)){b.lowered=true;C.head(fig,'low');}
  if(v>200&&Math.random()<dt*14){const hx=toWorld(b,-P.SH.L*.5,0);sand(b,hx.x,b.y+1,2,-f*v*u*.15);}
  if(T)brace(b,T);lane(b);if(b.mode!=='charge')return;// aufgespießt: ab hier läuft impale()
  const behind=T&&(T.x-b.x)*f<-(b.ext*.3+10);
  if(!T||T.g.dead||behind||b.hitIds.has(T.id)||b.clock>4){b.phase=1;b.pc=b.clock;b.passT=rnd(.25,.5);}
  wallCheck(b);}
 else if(b.phase===1){C.go(fig,'gallop');b.ty=null;lane(b);if(b.mode!=='charge')return;
  if(b.clock-b.pc>.25&&b.lowered){C.head(fig,'up');b.lowered=false;}
  if(wallCheck(b))return;
  // Reicht der Platz für Bremsen und Herumwerfen, wirft er sich herum; sonst läuft er in die Wand (Schalter „Lauf in die Wand“ aus: er bremst immer)
  const need=throwPx(b),r=room(b),late=b.clock-b.pc>b.passT;
  if(!b.toWall&&(late&&r>need||!K.OPT.wand&&(late||r<need))){if(v>200*P.pc){C.go(fig,null);C.turn(fig,'throw');b.throws++;}else C.turn(fig,'auto');b.phase=2;b.pc=b.clock;}}
 else{// Herumwerfen läuft (STIER.turn 'throw': bremst mit gestemmten Vorderbeinen, Hinterhand bricht aus); danach fasst er kurz neu Ziel
  if(fig.turn&&fig.turn.kind==='throw'&&(fig.v||0)>40&&Math.random()<dt*25){const w=toWorld(b,P.SH.L*.3,0);sand(b,w.x,b.y+1,2,f*(fig.v||0)*u*.25,1.2);}
  C.go(fig,null);b.ty=null;if(!fig.turn&&!fig.turnWant&&(fig.v||0)<3){state(b,'approach');b.threatDone=true;b.cool=.3;}
  else if(b.clock-b.pc>4){state(b,'approach');}}}
// Wer in der Bahn steht, wird getroffen (nicht nur das Ziel: mehrere Gladiatoren vor dem Stier fliegen alle); Liegende werden getrampelt
// Getroffen wird nur, wer vor dem Kopf stand und jetzt erreicht wird (Übergang von vorn nach hinten), nicht, wer schon neben dem Rumpf steht.
// Mitte der Bahn: die Stirn zählt; am Rand: die Spitze des Horns.
// Nachbesserung ST3c3 (14.12.2026, drunter und drüber): wer den Schild stemmt, wird an der Vorderseite des Schilds getroffen (Hand des Schildarms 17 vor der Mitte),
// nicht erst an der Körpermitte; sonst lief die Stirn durch den Schild bis in den Mann (Bild für Bild gesehen)
const SHIELD_FACE=17;
function lane(b){const f=facing(b),w=brow(b),h=hornTip(b),v=b.fig.v||0,pre=b.laneDx||(b.laneDx={});
 for(const V of foes(b)){if(!human(V)){if(!V.stier)K.tierLane?.(b,V);continue;}if(V.horn||V.fly)continue;// ST4a: Tiere in der Bahn (stier-tiere.js)
 const dy=Math.abs(V.y-b.y),L=laneOf(b,V),pt=dy<L.ram?w:h,dx=(V.x-pt.x)*f,was=pre[V.id];pre[V.id]=dx;
  if(v<90||b.fig.turn)continue;
  if(fallen(V)){if(!b.trampled.has(V.id)&&dy<L.ram&&(V.x-b.x)*f<b.ext*.2&&(V.x-b.x)*f>-b.ext*.6)trample(b,V);continue;}
  const hit=V.bw?.kind==='shield'&&shieldArea(V)?SHIELD_FACE+v/120:(V.r||12)*.4;/* am Schild: halbes Bild vorausgerechnet, damit die Stirn nicht über den Schild hinausschießt */if(K.OPT.wehr&&!b.hitIds.has(V.id)&&dx>hit&&dy<L.graze+8){prep(b,V,dx-hit,dy,L);plan(b,V,dx-hit,dy,L);if(V.bw?.kind==='spear')spearTouch(b,V);}
  if(!b.hitIds.has(V.id)&&(dy<L.graze||b.plan?.has(V.id))&&dx<=hit&&was!=null&&was>hit)impact(b,V);}}
// Wand: kommt er mit Tempo an, kracht er hinein (Kopf, benommen); langsam bleibt er nur stehen
function wallCheck(b){const fig=b.fig,v=fig.v||0,r=room(b),u=uOf(b);if(r>2||fig.turn)return false;
 if(v>110){const sf=cl(v/(380*b.P.pc),0,1.1),f=facing(b),w=brow(b);fig.v=0;C.go(fig,null);b.ty=null;b.x-=f*5;
  const wd=hurt(b,'kopf',(8+22*sf)*rnd(.8,1.2),'blunt',null);b.walls++;sand(b,w.x,b.y,14,-f*60,1.4);C.expr(fig,'toss',S.battle.time);C.head(fig,'low');
  state(b,'wall',1.4+1.4*sf);log(b.g.name+' hits the wall with its whole skull. The wall holds. The bull has to think about it.');hornRoll(b,'wall',sf);return true;}
 C.go(fig,null);b.ty=null;if(b.mode==='charge'&&b.phase<2){b.phase=2;b.pc=b.clock;C.turn(fig,'stand');}return false;}

// Nachsetzen am Liegenden: neben ihn treten, Kopf bis an den Boden, Horn hinein, Kopf hoch reißen; zwei bis drei Mal, dann Abstand für den nächsten Anlauf
const GORE_AT=[['belly',.34],['chest',.34],['lt',.1],['rt',.1],['neck',.06],['ls',.06]];
// Das Horn sucht, was noch heil ist (zerstörte Stellen werden seltener getroffen)
const gorePick=T=>safePart(T,pick(GORE_AT.map(([p,w])=>[p,T.g.body[p]?.hp>0?w:w*.15])));
function gore(b,T,dt,t){const fig=b.fig,P=b.P,u=uOf(b);
 if(b.stamp?.on){stampRun(b,act(b.stamp.vid)||T,dt);return;}// ST3d1: läuft das Zerstampfen, bricht es nichts ab (auch nicht der Tod)
 // Steht er auf, während der Stier über ihm ist: noch wackelig und vor dem Kopf → Stirnstoß, er liegt wieder; steht er schon fest → zurück und kurz anrennen
 if(T&&!T.g.dead&&!fallen(T)){if(butt(b,T,t))return;C.head(fig,'up');b.gorePart=null;startSpace(b,T,false,true);b.cool=.3;return;}
 if(!T||T.g.dead){C.head(fig,'up');state(b,'approach');b.cool=.5;return;}
 b.fallSeen=t;
 // liegt er kampfunfähig und steht noch ein anderer: der Stehende ist die Gefahr
 if(T.down){const o=chooseTarget(b);if(o&&o!==T&&!o.down){C.head(fig,'up');b.gorePart=null;state(b,'approach');b.cool=.3;return;}}
 if(!b.gorePart){b.stamp=b.ticks<9?stampTry(b,T):null;b.gorePart=b.stamp?'head':gorePick(T);}
 const gp=groundPoint(T,b.gorePart),reach=b.PR.down[0]*u,SP=b.stamp?stampSpot(b,T):null;
 // Seite wählen: von da, wo er schon steht; der Kopf reicht bis an die Stelle. ST3d1 Zerstampfen: über ihm, Blick in die Richtung seines Kopfs
 const sideX=SP?-SP.f:b.x<=gp.x?-1:1,spotX=SP?SP.x:cl(gp.x+sideX*reach,xb(b)[0],xb(b)[1]),spotY=SP?SP.y:cl(gp.y+1,BY[0],BY[1]),dyTol=SP?7:16;
 if(b.phase===0){C.head(fig,'up');const dx=spotX-b.x,dy=spotY-b.y;
  if(Math.abs(dx)<9&&Math.abs(dy)<dyTol){halt(b);if(faceTo(b,SP?{x:b.x+SP.f*50}:gp)&&(fig.v||0)<2&&!C.moving(fig)){b.phase=1;b.pc=b.clock;if(SP){b.stamp.vid=T.id;stampStart(b,T);}else K.shot?.('groundGore',b,T,{part:b.gorePart});/* ST7d */}}
  else if(Math.abs(dx)<30&&Math.abs(dy)>=dyTol)drive(b,spotX-sideX*70,spotY,'walk',true);// zu weit seitlich: ein paar Schritte zurück, dann neu ansetzen
  else drive(b,spotX,spotY,Math.abs(dx)>90?'trot':'walk',false);// zum Liegenden trabt er, die letzten Schritte geht er
  if(b.clock>7){b.gorePart=null;b.stamp=null;startSpace(b,T);}}
 else if(b.phase===1&&(Math.abs(spotX-b.x)>14||Math.abs(spotY-b.y)>18)){C.head(fig,'up');b.phase=0;}// ST3c3b: er ist weggerollt oder weggekrochen, neu ansetzen
 else if(b.phase===1){halt(b);C.head(fig,'graze');// Kopf geht bis an den Boden
  if((fig.hg||0)>.8){const part=b.gorePart,dmg=P.gore*.7*rnd(.85,1.15);contact('gore',b,T,part,true);const ok=strike(b,T,'gore',dmg,part);b.gores++;b.ticks++;bgJolt(T,ok?7:4);
   C.head(fig,'up');C.expr(fig,'toss',t);b.phase=2;b.pc=b.clock;
   if(b.ticks===1)log(b.g.name+' drives its horns down into '+T.g.name+' and tosses its head. '+T.g.name+' is lifted an inch, then dropped.');
   else if(ok)log(b.g.name+' does it again. It is thorough, the way only cattle can be.');}
  else if(b.clock-b.pc>2.5){C.head(fig,'up');b.phase=2;b.pc=b.clock;}}
 else{halt(b);if(b.clock-b.pc>rnd(.8,1.1)){if(b.ticks<(K.OPT.bodenOut==='groundCrawl'?1:P.wild>.8?3:2)&&b.energy>12){b.phase=1;b.pc=b.clock;b.gorePart=gorePick(T);
    // eine andere Stelle braucht einen anderen Platz
    const g2=groundPoint(T,b.gorePart);if(Math.abs((g2.x+sideX*reach)-b.x)>10)b.phase=0;}
   else{b.gorePart=null;b.cool=rnd(1.5,2.5);startSpace(b,T);}}}}

// Stirnstoß aus dem Stand: der Mann kommt eben erst hoch (vor weniger als 0,7 s lag er noch) und steht vor dem Kopf; der Stier reißt den Kopf hoch
// und stößt ihn mit der Stirn zurück in den Sand, dann setzt er wieder nach. Höchstens zweimal je Nachsetzen, danach kurzer Anlauf.
function butt(b,T,t){const fig=b.fig,P=b.P,u=uOf(b),f=facing(b),w=brow(b);
 if(b.fallSeen==null||t-b.fallSeen>.7||(b.buttN||0)>=2||(T.x-b.x)*f<=0)return false;
 if(Math.hypot(T.x-w.x,(T.y-b.y)*1.6)>34*u+(T.r||12))return false;
 b.buttN=(b.buttN||0)+1;b.butts++;b.fallSeen=null;b.gorePart=null;b.phase=0;b.clock=0;C.head(fig,'up');C.expr(fig,'toss',t);
 const part=impactPart(b,T),dmg=P.ram*.22*K.OPT.wucht*rnd(.85,1.15);contact('ram',b,T,part);strike(b,T,'ram',dmg,part);
 if(!T.g.dead&&!T.down){M.knockdown(T,'Butted down by '+b.g.name,2.2);bestSide(b,T,f);
  const D=cl(18+10*Math.sqrt(P.mass/(T.g.weight||80)),18,45),tt=.25+D/400,side=T.y>=b.y?1:-1;T.kx=T.ky=0;b.toss={id:T.id,vx:f*2*D/tt,vy:side*D*.2*2/tt,left:tt,T:tt};}
 log(T.g.name+' gets halfway up. '+b.g.name+' puts him back down with its forehead, the way one shuts a drawer.');return true;}

// ---------------------------------------------------------------- Gegenwehr der Gladiatoren (ST3b1): Erwarten, Seitschritt, Hechtsprung mit Abrollen, Angst
// Nur Bild, keine neue Regel (Fahrplan „Bewegungen der Gladiatoren“): Ob er ausweicht, entscheidet der Kampfkern wie bisher (dodgeP, gleiche Verteilung),
// nur schon kurz vor dem Aufprall, damit der Mann sich wirklich bewegt: Er ist aus der Bahn, wenn der Stier ankommt (Ausweichen) oder halb (Streifen).
// Gezeichnet mit dem Figurenzeichner des Spiels: a.practiceResponse (Neigung, Ducken, Kniebeuge, Kopf), a.dodgeTimer (Fußarbeit des Seitsprungs aus 1.0),
// a.lift (Drehung des ganzen Körpers beim Hechtsprung, Anschluss aus ST3a2). Notausschalter K.OPT.wehr (?stierWehr=0) und K.OPT.angst (?stierAngst=0).
const upright=V=>human(V)&&!V.g.dead&&!V.down&&!((V.fallTimer||0)>0)&&V.state!=='fallen'&&!V.horn&&!V.fly&&!((V.kneeTimer||0)>0);
const ease=k=>(k=cl(k,0,1),k*k*(3-2*k)),figS=V=>(V.g.height||180)/180*1.14;
const isPuppe=V=>!!V.puppe||K.OPT.ueben&&V.team===1;
function wehrEnd(V){const w=V.bw;V.bw=null;delete V.practiceResponse;if(w?.lift&&!V.horn&&!V.fly)delete V.lift;if(V.bwArms){V.bwFade={a:V.bwArms,t:0};}}
K.wehrEnd=wehrEnd;
const PK=['tilt','lean','duck','headX','headY','knee'];
function pose(V,o){const p=V.bwR||(V.bwR={}),w=V.bw,fade=w&&w.from?Math.max(0,1-w.t/.12):0;Object.assign(p,{kind:'brace',k:0,tilt:0,lean:0,duck:0,dx:0,dy:0,headX:0,headY:0,knee:0},o);
 if(fade>0)for(const k of PK)p[k]+=(w.from[k]-p[k])*fade*fade*(3-2*fade);V.practiceResponse=p;}
const poseNow=V=>V.practiceResponse?Object.fromEntries(PK.map(k=>[k,V.practiceResponse[k]||0])):null;
// Erwarten: steht er im Blick des Stiers, geht er tief, Gewicht auf den Ballen, Kopf vor. Wohin er schaut und geht, entscheidet weiter das Spiel (nur Bild)
function brace(b,V){if(!K.OPT.wehr||!upright(V)||V.bw||V.holdNext||isPuppe(V)&&K.OPT.reakt==='stand'&&b.mode!=='charge')return;V.bw={kind:'brace',by:b.id,t:0,f:0};}
// Angst nach Willenskraft (und Wunden): höchstens einmal je Stier in 10 s gewürfelt. An der Wand drückt er sich dagegen, sonst weicht er zurück oder läuft weg.
function fright(b,V){if(!K.OPT.wehr||!K.OPT.angst||!upright(V)||V.bw&&V.bw.kind!=='brace')return;const t=S.battle.time,F=V.feared||(V.feared={});if(t-(F[b.id]??-99)<10)return;F[b.id]=t;
 const pu=isPuppe(V),rk=K.OPT.reakt,will=V.g.stats.will??50,hp=M.health?.(V.g)??100;
 const p=pu?(rk.startsWith('fear')?1:rk==='auto'?cl((55-will)/90,0,.4):0):cl((55-will)/90*(1+(100-hp)/200),0,.45);if(Math.random()>=p)return;
 const away=V.x>=b.x?1:-1,wallX=away>0?BX[1]-V.x:V.x-BX[0],kind=pu&&rk.length>5?rk.slice(5):wallX<75?'wall':Math.random()<.5?'back':'run';
 V.bw={kind,from:poseNow(V),by:b.id,t:0,T:kind==='run'?rnd(1.8,2.6):kind==='back'?rnd(1.2,1.8):rnd(2.5,3.5)+Math.max(0,wallX-75)/60,away,x0:V.x,y0:V.y,trem:rnd(0,9)};b.frights++;
 log(kind==='wall'?V.g.name+' presses himself flat against the wall, as if the wall might take his side.':kind==='run'?V.g.name+' decides this is not his fight after all and runs. The bull has longer legs and fewer doubts.':V.g.name+' backs away from '+b.g.name+', one small step at a time, weapon held out like an apology.');}
// Planen: kurz vor dem Aufprall (Zeit bis zur Stirn unter der Reaktionszeit) entscheidet der Kampfkern, ob und wie weit er ausweicht. Die Verteilung ist dieselbe wie
// beim Würfeln im Aufprall (ST3a1): ausgewichen mit dodgeP, dann im Ramm-Streifen zu 45 % nur halb (Streifen). Erzwungener Ausgang im Editor zählt vor.
function plan(b,V,gap,dy,L){if(b.plan.has(V.id))return;const vp=Math.max(80,b.velocity||0),lead=cl(.42-(V.g.stats.reflex||48)*.0018,.24,.4);if(gap/vp>lead)return;
 const forced=b.forceOut&&V.id===b.targetId&&!BRACE_OUT[b.forceOut]&&b.forceOut!=='cutHit'?b.forceOut:null,pu=isPuppe(V),rk=K.OPT.reakt;
 // ST3b2: wer schon hinter Schild oder Speer steht, bleibt stehen; wer schon früh ausweichen wollte, weicht aus (dieselbe Würfelung, nur früher)
 if(V.bw&&(V.bw.kind==='shield'||V.bw.kind==='spear')&&upright(V)){b.plan.set(V.id,V.bw.kind);if(V.id===b.targetId)b.lockY=b.y;return;}
 const pre=b.pre?.get(V.id);
 if(!upright(V)){if(forced)b.plan.set(V.id,forced==='wall'||forced==='miss'?'miss':forced==='graze'?'graze':null);return;}
 let out;if(forced)out=forced==='wall'||forced==='miss'?'miss':forced==='graze'?'graze':null;
 else if(pre==='dodgeF')out='miss';else if(pre==='dodge'&&!pu)out=dy<L.ram&&Math.random()<.45?'graze':'miss';else if(pre==='stay'&&!pu)out=null;
 else if(pu&&(rk==='stand'||rk==='shield'||rk==='spear'))out=null;else if(pu&&(rk==='step'||rk==='dive'||rk==='hieb'||rk==='hiebDive'))out='miss';
  else{// wer gleich zum Schlag ausholen würde, kann wie beim Würfeln im Aufprall nur halb so gut ausweichen. Ohne Gegenwehr holt im Aufprall gut die Hälfte
  // der Bereiten gerade aus (gemessen 104 von 197); darum hier: holt er schon aus, oder ist er bereit und würde es mit der Hälfte tun
  const sf=cl((b.fig.v||0)/(380*b.P.pc),0,1.1),busy=(V.swing||0)>0||(V.wind||0)>0||(V.cool||0)<=lead+.15&&Math.random()<.5;out=Math.random()<dodgeP(b,V,sf,busy)?(dy<L.ram&&Math.random()<.45?'graze':'miss'):null;}
 b.plan.set(V.id,out);if(!out)return;if(V.id===b.targetId)b.lockY=b.y;/* der Stier hält seine Linie, der Mann ist schon weg */const tip=hornTip(b),fb=facing(b),tc=Math.max(.06,Math.min(gap,(V.x-tip.x)*fb-(V.r||12)*.4)/vp);
 // wohin: weg von der Mittellinie des Stiers, knapp aus der Bahn (Ausweichen) oder nur bis zum Rand des Horns (Streifen)
 let dir=Math.sign(V.y-b.y)||(Math.random()<.5?-1:1);const want=out==='miss'?L.graze+rnd(3,7):(L.ram+L.graze)/2;
 if(V.y+dir*(want-dy)<BY[0]+4||V.y+dir*(want-dy)>BY[1]-4){dir=-dir;}const D=Math.max(0,dir*Math.sign(V.y-b.y||dir)>0?want-dy:want+dy);
 const fac=b.x>=V.x?1:-1,ag=(V.g.stats.agility||48)/50,dive=out==='miss'&&(pu&&(rk==='dive'||rk==='hiebDive')||!(pu&&(rk==='step'||rk==='hieb'))&&(D>30*figS(V)||Math.random()<.22*ag));
 if(dive)b.dives++;else b.sidesteps++;
 const mv=cl(tc*(dive?.75:.7),.1,dive?.32:.26),T0=dive?Math.min(.08,tc*.2):0;
 V.bw={kind:dive?'dive':'step',by:b.id,t:0,T:dive?T0+mv+.35+.3+.15+.4:T0+mv+.16,T0,mv,x0:V.x,y0:V.y,dir,D,fac,ddx:-fac*(dive?rnd(8,15):rnd(0,4)),out,from:poseNow(V)};V.a=fac>0?0:Math.PI;V.pendingStrike=null;V.wind=0;
 if(out==='miss')cutPlan(b,V,dive,pu,rk);}
// Ein Bild der Gegenwehr; gibt true zurück, wenn er auf der Stelle steht (dann laufen die Beine nicht)
function wehrStep(V,dt,x,y){if(!V.bw&&V.holdNext&&upright(V))holdStart(V);if(!V.bw&&V.gutNext?.landed&&upright(V))gutStart(act(V.gutNext.by),V,1);const w=V.bw;if(!w)return false;const B=act(w.by);
 if(!K.OPT.wehr||!(w.kind==='hold'||w.kind==='gut'||w.kind==='pinned'?holdOk(V):upright(V))||!B||B.g.dead&&w.kind!=='hold'&&w.kind!=='gut'){wehrEnd(V);return false;}
 w.t+=dt;const t=w.t,s=figS(V),face=B.x>=V.x?1:-1;{const r2=wehrStep2(V,w,B,dt);if(r2!==null)return r2;const r3=nahStep(V,w,B,dt);if(r3!==null)return r3;}
 if(w.kind==='brace'){// tief, Gewicht vorn; fade aus, sobald er nicht mehr gemeint ist
  const meant=B.targetId===V.id&&(B.mode==='threat'||B.mode==='charge'&&B.phase===0);w.f=cl(w.f+(meant?dt/.3:-dt/.25),0,1);if(!meant&&w.f<=0){wehrEnd(V);return false;}
  const k=ease(w.f),br=Math.sin((S.battle.time+(V.seed||0))*2.6)*.4;
  pose(V,{lean:3.2*k,duck:2.6*k+br*k,headX:1.6*k,headY:.6*k,knee:.26*k});
  return false;}
 if(w.kind==='step'){// später Seitschritt: abdrücken, Sprung zur Seite (Fußarbeit des Seitsprungs aus 1.0), landen und abfangen; Oberkörper dreht weg, der Stier geht knapp vorbei
  const T0=w.T0,mv=w.mv,u=cl((t-T0)/mv,0,1),k=ease(u),air=Math.sin(u*Math.PI),pre=Math.max(0,1-Math.abs(t-T0)/.08),lu=cl((t-T0-mv*.7)/((w.Tb??w.T)-T0-mv*.7),0,1),land=Math.sin(lu*Math.PI);
  if(t>=T0&&!w.hop){w.hop=1;V.dodgeTimer=.24;V.dodgeAngle=w.dir>0?Math.PI/2:-Math.PI/2;V.side=w.dir*w.fac>0?1:-1;}
  V.x=w.x0+w.ddx*k;V.y=cl(w.y0+w.dir*w.D*k,BY[0],BY[1]);V.a=w.fac>0?0:Math.PI;
  pose(V,{tilt:-.13*air,lean:-5.5*air+2*pre,duck:3.5*air+2.5*pre+3*land,headX:-3*air,knee:.18*pre+.22*land});if(w.cut)cutStep(V,w,B,(.18*pre+.22*land)*19+1.5,false);
  if(t>=w.T){V.dodgeTimer=0;wehrEnd(V);V.cool=Math.min(V.cool||0,.15);}return true;}
 if(w.kind==='dive'){// Hechtsprung mit Abrollen: tief gehen, abspringen und flach zur Seite fliegen (Kopf vom Stier weg), flach landen und in der Tiefe der Arena
  // um die Längsachse weiterrollen (von der Seite: liegt und schiebt sich weiter), über die Hocke hochkommen, aufstehen. Ohne Überschlag über Kopf.
  const T0=w.T0,T1=T0+w.mv,T2=T1+.35,T3=T2+.3,T4=T3+.15;let r=0,H=38*s,knee=0,duck=0,lean=0,roll=0;
  if(t<T0){const k=t/T0;knee=.38*k;duck=3*k;lean=2*k;}
  else if(t<T1){const u=(t-T0)/(T1-T0),k=ease(u);r=-1.5*k;H=lerp(38*s,10*s,k)+16*Math.sin(u*Math.PI);knee=.38*(1-u);duck=3;}
  else if(t<T2){const u=(t-T1)/(T2-T1);r=-1.5+.12*Math.sin(u*TAU);H=10*s+2.5*s*Math.abs(Math.sin(u*Math.PI*2));knee=.5*Math.sin(u*Math.PI);duck=3;roll=ease(u);}
  else if(t<T3){const u=ease((t-T2)/(T3-T2));r=-1.5*(1-u);H=lerp(10*s,38*s,u);knee=.6*u;duck=3;lean=1.5*u;roll=1;}
  else if(t<T4){knee=.6;duck=3;lean=1.5;roll=1;}
  else{const u=ease(cl((t-T4)/((w.Tb??w.T)-T4),0,1));knee=.6*(1-u);duck=3*(1-u);lean=1.5*(1-u);roll=1;}
  const k=ease((t-T0)/(T1-T0));V.x=w.x0+w.ddx*k;V.y=cl(w.y0+w.dir*(w.D*k+7*s*roll),BY[0],BY[1]);V.a=w.fac>0?0:Math.PI;
  if(t>=T0&&t<T3){V.lift={dx:0,dy:38*s-H,tx:0,ty:-38,px:0,py:-38,r};w.lift=1;}else if(w.lift){delete V.lift;w.lift=0;}
  pose(V,{knee,duck,lean});if(w.cut&&t>=T1&&t<T3)cutStep(V,w,B,knee*19+1.5,true,T3);else if(w.cut&&t>=T3&&V.bwArms){delete V.bwArms;w.cut.done=true;}
  if(t>=w.T){wehrEnd(V);V.cool=Math.min(V.cool||0,.2);}return true;}
 // Angst: zurückweichen (Blick zum Stier, kleine Schritte rückwärts, am Ende stolpert er manchmal), weglaufen (dreht und rennt; an der Wand drückt er sich dagegen),
 // an die Wand drücken (zittert). Solange der Stier ihn meint, bleibt die Angst (höchstens 2,5-mal so lang)
 const going=B.targetId===V.id&&['threat','charge','space'].includes(B.mode);
 if(w.kind==='back'){V.a=face>0?0:Math.PI;V.x=cl(x+w.away*38*dt,BX[0],BX[1]);V.y=y;pose(V,{lean:-2.5,duck:1.5,headX:-1,knee:.1});
  if(t>=w.T&&!going||t>=w.T*2.5){wehrEnd(V);if(Math.random()<.3){if(Math.random()<.45){M.knockdown(V,'Tripped over his own heels',1.6);log(V.g.name+' backs into his own heels and sits down hard in the sand.');}else M.stagger?.(V,14,w.away>0?0:Math.PI);}}return false;}
 if(w.kind==='run'){V.a=w.away>0?0:Math.PI;const sp=(95+(V.g.stats.agility||48)*.5)*(M.limbState?.(V.g)?.canBurst===false?.5:1);V.x=cl(x+w.away*sp*dt,BX[0],BX[1]);V.y=cl(y+(w.y0>395?-1:1)*12*dt,BY[0],BY[1]);
  pose(V,{lean:4,headX:-1.5});if(V.x<=BX[0]+1||V.x>=BX[1]-1){w.kind='wall';w.t=0;w.from=poseNow(V);w.T=rnd(1.5,2.5);return false;}if(t>=w.T&&!going||t>=w.T*2.5)wehrEnd(V);return false;}
 if(w.kind==='wall'){V.a=face>0?0:Math.PI;const wx=w.away>0?BX[1]:BX[0],d=wx-x;V.x=Math.abs(d)>2?x+Math.sign(d)*Math.min(Math.abs(d),60*dt):x;V.y=y;
  const tr=Math.sin((t+w.trem)*31)*.5+Math.sin((t+w.trem)*17)*.3;pose(V,{lean:-4.5,tilt:-.03+tr*.015,duck:1.5,headX:-2+tr*.4,knee:.14});
  if(t>=w.T&&!going||t>=w.T*2.5)wehrEnd(V);return Math.abs(d)<=2;}
 wehrEnd(V);return false;}

// ---------------------------------------------------------------- Gegenwehr Teil 2 (ST3b2): Schild stemmen, Speer einstemmen, Hieb im Vorbeilaufen
// Wer Schild oder Speer (Dreizack) trägt und nicht ausweicht, stellt sich dem Stier: rund 0,85 s vor dem Aufprall entscheidet der Kampfkern. Ausweichen wird
// dabei mit derselben Würfelung wie in ST3b1 gewürfelt, nur früher; wer nicht ausweicht, stemmt sich nach Willenskraft und Erfahrung dagegen (Vorschlag).
// Schild: hält die Hornspitze ab, nicht die Wucht (zurückgeschoben, in die Knie oder mit dem Schild umgeworfen, nach Wucht, Kraft und Schildgröße; ein kleiner
// Schild lässt das Horn manchmal abgleiten). Speer: kniend dahinter, Schaft im Sand, der Stier läuft hinein (Stich mit seinem eigenen Schwung), der Schaft
// biegt sich oder bricht (die Spitze bleibt im Stier stecken), der Mann wird trotzdem umgerissen. Hieb: nach Seitschritt in Nacken oder Flanke, nach dem
// Hechtsprung aus dem Liegen in Flanke oder Hinterlauf. Arme über den Anschluss für Armhaltungen des Figurenzeichners (M.gait.finPose, von außen gesetzt,
// nur im Bild zwischen zwei Rechenschritten), Waffe beim Biegen von hier gezeichnet (echtes Waffenbild aus weapon-art.js, in zwei Hälften).
// Notausschalter K.OPT.stemm (?stierStemm=0) und K.OPT.hieb (?stierHieb=0). Werte vorläufig (ST19).
const NUP=7,SPEARS=['spear','trident'],BRACE_OUT={shieldPush:'shield',shieldKnee:'shield',shieldOver:'shield',spearHold:'spear',spearBreak:'spear'};K.BRACE_OUT=BRACE_OUT;
const wideOf=V=>cl(.85+(V.g.weight||80)/420,.98,1.18)*(V.g.statureWide||1),faceOf=V=>Math.cos(V.a||0)>=0?1:-1;
function shieldArea(V){const s=M.usableShield?.(V);if(!s)return 0;return M.shieldDefs?.find(d=>d.id===s.def)?.area??.34;}
function braceHow(V){if(!K.OPT.stemm)return null;const w=M.weapon?.(V);if(w&&!V.disarmed&&SPEARS.includes(w.id))return 'spear';return shieldArea(V)?'shield':null;}
K.braceHow=braceHow;
const braceP=V=>{const st=V.g.stats;return cl(.4+((st.will??50)-50)*.006+(st.experience||0)*.02,.15,.85);};
// Weltpunkt → Figureneinheiten (wie der Figurenzeichner in arena.js: Ursprung an den Füßen, x nach vorn, y nach oben negativ, Körper um lift abgesenkt;
// mit a.lift gedreht wie beim Hechtsprung)
function loc(V,X,Y,lift=0){const s=figS(V),f=faceOf(V),L=V.lift,sx=s*wideOf(V);
 if(L&&!V.horn&&!V.fly){let x=(X-V.x-(L.dx||0))*f/sx-(L.tx||0),y=(Y-V.y-(L.dy||0))/s-(L.ty||0);const c=Math.cos(-(L.r||0)),si=Math.sin(-(L.r||0));return {x:c*x-si*y+(L.px||0),y:si*x+c*y+(L.py||0)};}
 return {x:(X-V.x)*f/sx,y:(Y-V.y)/s-lift};}
function world(V,p,lift=0){const s=figS(V);return {x:V.x+faceOf(V)*s*wideOf(V)*p.x,y:V.y+s*(p.y+lift)};}
const REST=V=>({main:{x:16,y:-31},off:{x:-7,y:-36},angle:-.5,lean:0,drop:0});
const mixP=(a,b,k)=>({x:lerp(a.x,b.x,k),y:lerp(a.y,b.y,k)});
function arms(V,A,k=1){const R=REST(V);V.bwArms={main:mixP(R.main,A.main,k),off:mixP(R.off,A.off||R.off,k),angle:lerp(R.angle,A.angle,k),lean:lerp(0,A.lean||0,k),drop:lerp(0,A.drop||0,k)};delete V.bwFade;}
// Früh entscheiden: stemmen oder ausweichen (Ausweichen mit derselben Würfelung wie im Aufprall). Ohne Schild und Speer bleibt alles wie in ST3b1.
function prep(b,V,gap,dy,L){const pr=b.pre||(b.pre=new Map());if(pr.has(V.id))return;const vp=Math.max(80,b.velocity||0);if(gap/vp>.85)return;
 if(!upright(V)||V.bw&&V.bw.kind!=='brace'){pr.set(V.id,null);return;}
 const fz=b.forceOut&&V.id===b.targetId?b.forceOut:null,pu=isPuppe(V),rk=K.OPT.reakt,auto=!pu||rk==='auto',how=braceHow(V);
 if(fz==='cutHit'){b.braceForce='cutHit';b.forceOut=null;pr.set(V.id,'dodgeF');return;}
 let go=null;
 if(fz&&BRACE_OUT[fz]){const want=BRACE_OUT[fz];if(K.OPT.stemm&&(want==='spear'?how==='spear':shieldArea(V)>0)){go=want;b.braceForce=fz;b.forceOut=null;}}
 else if(fz){pr.set(V.id,null);return;}
 else if(!auto){go=K.OPT.stemm&&(rk==='shield'&&shieldArea(V)?'shield':rk==='spear'&&how==='spear'?'spear':null);}
 else if(how){const sf=cl((b.fig.v||0)/(380*b.P.pc),0,1.1),sees=Math.abs(M.angleDiff(M.angle(V,b),V.a||0))<1.6;
  // wie im Aufprall: wer gleich zum Schlag ausholen würde, weicht nur halb so gut aus (gut die Hälfte der Bereiten, siehe plan)
  const busy=(V.swing||0)>0||(V.wind||0)>0||Math.random()<.5;if(Math.random()<dodgeP(b,V,sf,busy)){pr.set(V.id,'dodge');return;}go=sees&&Math.random()<braceP(V)?how:null;if(!go){pr.set(V.id,'stay');return;}}
 pr.set(V.id,go);if(!go)return;
 V.bw={kind:go,by:b.id,t:0,f:0,from:poseNow(V)};V.a=b.x>=V.x?0:Math.PI;V.pendingStrike=null;V.wind=0;if(go==='shield')b.shields++;else b.spears++;
 log(go==='shield'?V.g.name+' sets his shoulder behind his shield and plants his feet. It is the bravest thing he has ever done with a piece of wood.':
  V.g.name+' drops to one knee and digs the butt of his '+(M.weapon(V).id==='trident'?'trident':'spear')+' into the sand. He has seen this done. He has also seen it go wrong.');}
// Hieb im Vorbeilaufen: nach dem Ausweichen (Kampfkern: ob er es versucht nach Willenskraft und Erfahrung, ob er trifft nach Geschick und Erfahrung)
function cutPlan(b,V,dive,pu,rk){if(!K.OPT.hieb||!V.bw)return;const w=M.weapon?.(V);if(!w||w.id==='fist'||w.ammo>0||w.id==='net')return;
 const fz=b.braceForce==='cutHit'&&V.id===b.targetId;if(fz)b.braceForce=null;const st=V.g.stats,pz=pu&&(rk==='hieb'||rk==='hiebDive'),auto=!pu||rk==='auto';
 if(!(fz||pz||auto&&Math.random()<cl(.3+(st.will??50)*.003+(st.experience||0)*.02,.2,.75)*(dive?.6:1)))return;
 const hitP=fz||pz?1:cl(.25+(st.dexterity||48)*.006+(st.experience||0)*.015,.15,.8)*(dive?.55:1);
 V.bw.cut={part:dive?pick([['bauch',.6],['hl',.4]]):pick([['hals',.55],['bauch',.45]]),hit:Math.random()<hitP,done:false,k:0,fol:0,stab:SPEARS.includes(w.id)||/dagger|javelin/.test(w.id)||w.attack==='thrust'};b.cuts++;}
function cutStep(V,w,B,lift,dive,endAt){const c=w.cut,s=figS(V);if(!c)return;if(w.Tb==null)w.Tb=w.T;if(c.t0==null)c.t0=w.t;
 if(dive&&!c.picked){c.picked=1;let best=c.part,bd=1e9;for(const p of ['hals','bauch','hl']){const r=(partWorld(B,p).x-V.x)*facing(B)+20*s;if(r<=8*s&&Math.abs(r)<bd){bd=Math.abs(r);best=p;}}c.part=best;}
 const W=partWorld(B,c.part),fB=facing(B),rel=(W.x-V.x)*fB;// rel < 0: die Stelle kommt erst noch
 if(c.st==null){c.w=cl(1+(rel+28*s)/(90*s),0,1);w.T=Math.max(w.T,w.t+.36);if(rel>=-28*s||w.t>1.3||B.g.dead||!upright(V))c.st=w.t;}
 else if(!c.done){w.T=Math.max(w.T,w.t+.26);if(w.t-c.st>=.12){c.done=true;c.at=w.t;if(Math.abs(rel)<45*s&&!B.g.dead&&upright(V)){
   if(c.hit){const ef=M.effective(V),wp=ef.w||{},sf=cl((B.fig.v||0)/(380*B.P.pc),0,1.1),dmg=(ef.damage||wp.damage||12)*rnd(.8,1.2)*(1+.4*sf)*(wp.bladed?1.05:1),kind=wp.bladed?(c.stab?'stab':'cut'):'blunt';
    const wd=hurt(B,c.part,dmg,kind,V);M.recordDamage?.(V,'bull-pass',dmg);if(wp.item)wp.item.blood=Math.min(1,(wp.item.blood||0)+dmg/55);B.cutHits++;afterHit(B,V,wd);
    log(V.g.name+(c.stab?' sticks his point into ':' cuts into ')+B.g.name+"'s "+PART_EN[c.part]+' as it thunders past. A good blow. The bull may disagree.');}
   else log(V.g.name+' swings at '+B.g.name+' as it goes by and hits a great deal of air.');}}}
 else c.fol=cl((w.t-c.at)/.24,0,1);
 // Arm: bereit → ausholen (je näher die Stelle, desto weiter) → Schlag in 0,09 s, die Klinge endet an der Stelle → durchziehen → zurück
 const T=loc(V,W.x,B.y-W.z,lift),S0={x:9,y:-49},tx=dive?T.x:Math.max(T.x,14),R=REST(V);let an=Math.atan2(T.y-S0.y,tx-S0.x);if(c.anP!=null)an=c.anP+Math.atan2(Math.sin(an-c.anP),Math.cos(an-c.anP));if(!dive)an=cl(an,-.4,1.3);c.anP=an;if(c.st!=null){if(c.anS==null)c.anS=an;an=c.anS;}
 let u=c.st==null?0:ease(cl((w.t-c.st)/.12,0,1)),fo=c.done?ease(c.fol):0,back=c.done?ease(cl((c.fol-.45)/.55,0,1)):0;let main,angle;
 if(c.stab){const pull={x:S0.x-4+Math.cos(an)*6,y:S0.y+3+Math.sin(an)*6},hit={x:S0.x+Math.cos(an)*25,y:S0.y+Math.sin(an)*25};main=c.st==null?mixP(R.main,pull,c.w):mixP(pull,hit,u);angle=c.st==null?lerp(R.angle,an,c.w):an;if(c.done)main=mixP(hit,pull,fo);}
 else{const wind={x:-1,y:-63},hit={x:S0.x+Math.cos(an)*22,y:S0.y+Math.sin(an)*22};
  if(c.st==null){main=mixP(R.main,wind,c.w);angle=lerp(R.angle,-2.2,c.w);}else if(!c.done){main=mixP(wind,hit,u);angle=lerp(-2.2,an+.15,u);}
  else{const a2=an+.5*fo;main={x:S0.x+Math.cos(a2)*21,y:S0.y+Math.sin(a2)*21};angle=an+.15+.6*fo;}}
 if(endAt!=null)back=Math.max(back,ease(cl((w.t-(endAt-.14))/.14,0,1)));
 if(back>0){main=mixP(main,R.main,back);angle=lerp(angle,R.angle,back);}
 arms(V,{main,off:shieldArea(V)?{x:12,y:-46}:{x:-6,y:-40},angle},Math.min(1,(w.t-c.t0)/.1));}
// Haltungen: Schild (Schulter dahinter, Gewicht vorn, Beine gebeugt), Speer (kniend, Schaft im Sand, Spitze auf Brust oder Nacken des Stiers)
function shieldPose(V,k){pose(V,{lean:2.5*k,duck:2*k,headX:-.6*k,headY:.8*k,knee:.24*k});arms(V,{main:{x:2,y:-47},off:{x:17,y:-47},angle:-1.25,lean:2.5},k);}
function spearGeo(V,B,k){const w=V.bw,kn=.8*k,lift=kn*19+1.5,part=w.hit?.part||'hals',aim=spearPt(B,w.hit?w.hit.u:.3);
 const butt={x:-3,y:-lift},T=loc(V,aim.x,aim.y,lift);let th=Math.atan2(T.y-butt.y,T.x-butt.x);th=cl(th,-.85,-.18);
 const c=Math.cos(th),s=Math.sin(th),main={x:butt.x+12*c,y:butt.y+12*s},off={x:main.x+14*c,y:main.y+14*s},tip={x:main.x+51*c,y:main.y+51*s};
 w.geo={th,lift,buttW:world(V,butt,lift),tipW:world(V,tip,lift),aimW:aim,part};return {kn,main,off,th};}
function spearPose(V,B,k){const g=spearGeo(V,B,k),R=REST(V);pose(V,{lean:3*k,duck:1.5*k,headX:.8*k,knee:g.kn});
 const ka=ease(cl(k*1.2,0,1));arms(V,{main:g.main,off:shieldArea(V)?{x:g.off.x+2,y:g.off.y-4}:g.off,angle:g.th,lean:3,drop:0},ka);}
// Schild: Aufprall der Stirn auf den Schild. Gibt false zurück, wenn das Horn am kleinen Schild abgleitet (dann trifft es wie sonst)
function shieldHit(b,V,sf,lk){const P=b.P,f=facing(b),area=shieldArea(V);if(!area)return false;const fz=b.braceForce&&BRACE_OUT[b.braceForce]==='shield'&&V.id===b.targetId?b.braceForce:null;if(fz)b.braceForce=null;
 if(!fz&&Math.random()<cl(.42-area,0,.3)){b.slip=true;wehrEnd(V);log(b.g.name+"'s horn slides off the edge of "+V.g.name+"'s little shield and finds the man behind it.");return false;}
 const side=V.y>=b.y?1:-1,dmg=P.ram*(.35+.65*sf)*K.OPT.wucht*rnd(.85,1.15);
 const D=cl(25+38*sf*Math.sqrt(P.mass/(V.g.weight||80)),30,190),str=V.g.stats.strength||48,q=D*(1.25-.5*str/100)*(1.12-.4*area);
 const res=fz==='shieldPush'?'push':fz==='shieldKnee'?'knee':fz==='shieldOver'?'over':lk==='graze'?'push':q<62?'push':q<105?'knee':'over';
 contact('ram',b,V,'ls');strike(b,V,'ram',dmg*({push:lk==='graze'?.04:.1,knee:.16,over:.3}[res]),'ls');if(res!=='push')K.shot?.('ram',b,V,{part:'chest',shield:res,kill:V.g.dead});hornRoll(b,'shield',sf);V.shieldHits=(V.shieldHits||0)+1;b.fig.v=(b.fig.v||0)*(res==='over'?.85:.72);
 const A=V.bwArms;if(V.g.dead||res==='over'||!upright(V)){wehrEnd(V);if(!V.g.dead&&!V.down){M.knockdown(V,'Bowled over behind his shield by '+b.g.name,2.2+sf);bestSide(b,V,f);}
  V.kx=V.ky=0;const Dd=D*.7,tt=.3+Dd/400;b.toss={id:V.id,vx:f*2*Dd/tt,vy:side*Dd*.3*2/tt,left:tt,T:tt};
  if(!V.g.dead)log(b.g.name+' hits the shield and keeps going. '+V.g.name+' goes over backwards with the shield on top of him, like a beetle under its own lid.');return true;}
 // zurückgeschoben und zur Seite (die Spitze gleitet am Schild ab, der Stier geht vorbei); in die Knie: am Ende kniet er
 V.bw={kind:'shove',by:b.id,t:0,T:res==='knee'?.42:.5,x0:V.x,y0:V.y,dx:f*Math.min(95,D*(res==='knee'?.55:.7)),dy:side*rnd(30,40)*(lk==='graze'?.8:1),knee:res==='knee',from:poseNow(V),A:A?{main:{...A.main},off:{...A.off},angle:A.angle,lean:A.lean}:null};
 log(res==='knee'?V.g.name+' takes the bull on his shield and is driven down onto one knee. The shield holds. His knees have opinions about it.':
  lk==='graze'?b.g.name+"'s horn screeches along "+V.g.name+"'s shield and he is shoved aside.":V.g.name+' takes the bull square on the shield and is shoved back through the sand, still on his feet. The crowd had not expected that.');return true;}
// Speer: die Spitze trifft Brust oder Nacken des anrennenden Stiers (sein eigener Schwung treibt sie hinein), der Schaft biegt sich, bricht vielleicht
function spearTouch(b,V){const w=V.bw;if(!w||w.kind!=='spear'||w.hit||!w.geo||w.f<.6)return;if(reachU(b,V)==null)return;touch(b,V);}
const neckW=(b,part)=>{const P0=partWorld(b,part);return {x:P0.x,y:b.y-P0.z-NUP*uOf(b)};};K.neckW=neckW;
// Wo die Spitze den Stier trifft: auf der Linie vom Nackenbuckel zur Stirn die erste Stelle in Reichweite des Schafts (mit gesenktem Kopf kommt die Stirn zuerst)
function spearPt(b,u){const N=neckW(b,'hals'),F=brow(b);return {x:lerp(N.x,F.x,u),y:lerp(N.y,F.y-3*uOf(b),u)};}
function reachU(b,V){const g=V.bw?.geo;if(!g)return null;const Lw=63*figS(V)*.97;for(let i=0;i<=10;i++){const P=spearPt(b,i/10);if(Math.hypot(P.x-g.buttW.x,P.y-g.buttW.y)<=Lw)return i/10;}return null;}
K.spearPt=spearPt;
function touch(b,V){const w=V.bw,P=b.P,sf=cl((b.fig.v||0)/(380*P.pc),0,1.1),fz=b.braceForce&&BRACE_OUT[b.braceForce]==='spear'&&V.id===b.targetId?b.braceForce:null,ef=M.effective(V),wp=ef.w||{},it=M.weapon(V)?.item;
 const u=reachU(b,V)??1,part=u<.6?'hals':'kopf',dmg=(ef.damage||wp.damage||18)*rnd(.85,1.15)*(1.5+3*sf)*Math.sqrt(P.mass/550)*K.OPT.schaden;
 const brk=fz?fz==='spearBreak':Math.random()<cl(.15+.5*sf*Math.sqrt(P.mass/550)-.05*(it?.q||1),.08,.85);if(fz)b.braceForce=null;
 w.hit={t:w.t,part,brk,u};w.item=it||{kind:'weapon',def:M.weapon(V).id,q:1};const nw0=b.wounds[b.wounds.length-1],dd0=b.g.dead,wd=hurt(b,part,dmg,'stab',V);M.recordDamage?.(V,'bull-spear',dmg);K.hurtShot?.(b,V,part,wd,{id:M.weapon(V)?.id,item:it},false,b.wounds[b.wounds.length-1]!==nw0?b.wounds[b.wounds.length-1]:null,!dd0&&b.g.dead,{how:'brace',brk});/* ST8a: Speer biegt sich */if(it)it.blood=Math.min(1,(it.blood||0)+.6);afterHit(b,V,wd);
 b.fig.v=(b.fig.v||0)*(brk?.8:.62);C.expr(b.fig,'toss',S.battle.time);b.bendV=V.id;if(part==='kopf'||b.hornForce==='spear')hornRoll(b,'spear',sf);
 // der Kopf kommt trotzdem: kurz danach reißt er den Mann um (Wucht nach Gewicht und Tempo, ein gutes Stück davon fängt der Schaft ab)
 const rp=impactPart(b,V);w.ram={part:rp,dmg:P.ram*(.35+.65*sf)*K.OPT.wucht*rnd(.85,1.15)*.35,D:cl(25+38*sf*Math.sqrt(P.mass/(V.g.weight||80)),30,190)*.55,side:V.y>=b.y?1:-1,f:facing(b)};w.knockAt=w.t+.1;
 log(b.g.name+' runs onto the '+(M.weapon(V).id==='trident'?'trident':'spear')+' with its whole weight. The point goes into its '+PART_EN[part]+' and the shaft bends like a fishing rod.');}
function spearHit(b,V,sf){const w=V.bw;if(!w||w.kind!=='spear')return false;if(!w.hit)touch(b,V);if(!w.hit)return false;
 contact('ram',b,V,w.ram.part);w.knockAt=Math.min(w.knockAt,Math.max(w.t+.02,w.hit.t+.06));return true;}
// Schaft bricht: die Spitze bleibt im Stier stecken, das Ende fällt aus der Hand in den Sand; er kämpft für den Rest dieses Kampfs ohne die Waffe (nur der Kampf, die Waffe im Spielstand bleibt heil)
function breakShaft(b,V){const w=V.bw,g=w.geo;if(!g||w.broken)return;w.broken=true;b.breaks++;const it=w.item||M.weapon(V)?.item||{kind:'weapon',def:M.weapon(V).id,q:1},s=figS(V),f=faceOf(V);
 const tipEnd=spearPt(b,w.hit.u),ang=Math.atan2(tipEnd.y-g.buttW.y,(tipEnd.x-g.buttW.x));
 if(!b.g.dead){b.stuck.push({u:w.hit.u,item:it,ang,f0:facing(b),s,t:S.battle.time});if(b.stuck.length>3)b.stuck.shift();}
 const mid={x:lerp(g.buttW.x,tipEnd.x,.4),y:lerp(g.buttW.y,tipEnd.y,.4)};b.debris.push({item:it,x:mid.x,y:V.y+2,z:V.y-mid.y,vz:rnd(30,60),vx:-f*rnd(10,30),ang,av:rnd(-7,7)*-f,s,r0:-12,r1:19,t:0});if(b.debris.length>4)b.debris.shift();
 V._dis0=V.disarmed=true;V._disD=false;sand(b,mid.x,V.y,4,0,.6);
 log('The shaft snaps with a crack like a dry branch. The point stays in '+b.g.name+'. '+V.g.name+' is left holding a walking stick.');}
// Ein Bild der neuen Gegenwehr (aus wehrStep aufgerufen)
function wehrStep2(V,w,B,dt){const t=w.t,going=B.targetId===V.id&&B.mode==='charge'&&B.phase===0;
 if(w.kind==='shield'||w.kind==='spear'){V.a=B.x>=V.x?0:Math.PI;
  if(!w.hit){w.f=cl(w.f+(going||B.hitIds?.has?.(V.id)&&w.ram?dt/(w.kind==='spear'?.32:.25):-dt/.3),0,1);if(!going&&w.f<=0&&t>.3){wehrEnd(V);return false;}}
  const k=ease(w.f);if(w.kind==='shield'){if(Math.abs(V.y-B.y)<1)V.y=B.y+.02;shieldPose(V,k);return true;}// gleiche Tiefe: Mann nach dem Stier zeichnen (Nachbesserung ST3c3)
  spearPose(V,B,k);
  if(w.hit){if(w.hit.brk&&!w.broken&&(t>=w.hit.t+.05||w.knockAt!=null&&t>=w.knockAt))breakShaft(B,V);
   if(w.knockAt!=null&&t>=w.knockAt){const R=w.ram;wehrEnd(V);B.bendV=null;B.hitIds?.add(V.id);if(!V.g.dead&&R){strike(B,V,'ram',R.dmg,R.part);if(!V.g.dead&&!V.down){M.knockdown(V,'Run down over his own spear by '+B.g.name,2.4);bestSide(B,V,R.f);}
     V.kx=V.ky=0;const tt=.3+R.D/400;B.toss={id:V.id,vx:R.f*2*R.D/tt,vy:R.side*R.D*.35*2/tt,left:tt,T:tt};if(!V.g.dead)log(V.g.name+' is bowled over anyway. Half a ton does not stop because it has been asked to.');}return false;}
   if(t>w.hit.t+1.2){wehrEnd(V);B.bendV=null;return false;}}
  return true;}
 if(w.kind==='shove'){if(w.fa==null)w.fa=V.a;V.a=w.fa;const u=cl(t/w.T,0,1),k=1-Math.pow(1-u,3),ky=ease(cl(u*1.6,0,1)),A=w.A;V.x=cl(w.x0+w.dx*k,BX[0],BX[1]);V.y=cl(w.y0+w.dy*ky,BY[0],BY[1]);
  // Nachbesserung ST3c3: solange die Stirn noch am Schild ist, schiebt sie ihn vor sich her (Schild bleibt vor der Stirn, nichts sticht durch)
  if(B&&Math.abs(V.y-B.y)<1)V.y=B.y+(w.dy<0?-.02:.02);
  if(B&&t<w.T&&!B.g.dead&&Math.abs(V.y-B.y)<laneOf(B,V).ram+6){const fb=w.dx>0?1:-1,own=w.px==null?0:Math.abs(V.x-w.px),d=Math.min((brow(B).x+fb*SHIELD_FACE-V.x)*fb,Math.max(0,9-own));if(d>0){w.x0+=fb*d;V.x=cl(V.x+fb*d,BX[0],BX[1]);}}// höchstens 9 Bildpunkte je Bild, kein Sprung
  w.px=V.x;
  if(Math.random()<dt*(1-u)*30)sand(B,V.x-w.dx*.1,V.y+1,1,-(w.dx>0?1:-1)*20,.4);
  // in die Knie: nach dem Rutschen kniet er (hält den Schild vor sich), dann steht er wieder auf; zurückgeschoben: fängt sich und steht wieder normal
  const T1=w.T,hold=w.knee?.9:0,T2=T1+hold,T3=T2+(w.knee?.45:.18),up=ease(cl((t-T2)/(T3-T2),0,1)),rec=t<T1?Math.sin(u*Math.PI):0,kn=w.knee?(t<T1?lerp(.3,.75,ease(u)):.75*(1-up)):(.24+.12*rec)*(1-up);
  pose(V,{lean:(2.5-4.5*rec)*(1-up),tilt:-.06*rec,duck:(2+1.5*rec)*(1-up),headX:(-.6-1.5*rec)*(1-up),knee:kn});
  if(A)arms(V,{main:{x:A.main.x-2*rec,y:A.main.y},off:{x:A.off.x-5*rec,y:A.off.y+1*rec},angle:A.angle,lean:A.lean*(1-rec)},1-up);
  if(t<T3)V.cool=Math.max(V.cool||0,T3-t);
  if(t>=T3){wehrEnd(V);delete V.bwArms;delete V.bwFade;if(!w.knee)M.stagger?.(V,10,w.dx>0?0:Math.PI);V.cool=Math.min(V.cool||0,.3);}return true;}
 return null;}
// Armhaltung an den Figurenzeichner: nur zwischen zwei Rechenschritten gesetzt (vor dem nächsten Schritt wieder weg), damit sim.js sie nie sieht
function hookFP(){const G=M.gait||(M.gait={});if(G.finPose?.stier)return;const base=G.finPose,fn=function(a,sc,scY){const A=a.bwArms;if(A)return {main:{...A.main},off:{...A.off},angle:A.angle,lean:A.lean||0,drop:A.drop||0};return base?base.call(this,a,sc,scY):null;};fn.stier=1;G.finPose=fn;}
function armsPre(b){for(const a of b.actors){if(a._fpPC){if(a.pierceContact===a._fpPC)delete a.pierceContact;a._fpPC=null;}if(a._disD){a.disarmed=a._dis0;a._disD=false;}}}
function armsPost(b,dt){hookFP();for(const a of b.actors){if(a.stier)continue;
  if(a.bwFade&&!a.bw){const F=a.bwFade;F.t+=dt;if(F.t>=.15||!upright(a)&&!a.lift){delete a.bwFade;delete a.bwArms;}else{const A=F.a,R=REST(a),k=1-ease(F.t/.15);a.bwArms={main:mixP(R.main,A.main,k),off:mixP(R.off,A.off,k),angle:lerp(R.angle,A.angle,k),lean:A.lean*k,drop:A.drop*k};}}
  else if(!a.bw&&a.bwArms)delete a.bwArms;
  if(a.bwArms&&!a.pierceContact&&!a.horn&&!a.fly&&!a.g.dead){a._fpPC={grab:'stier'};a.pierceContact=a._fpPC;}
  const w=a.bw;if(w&&w.kind==='spear'&&w.hit&&!w.broken&&!a.disarmed&&M.weaponArt){a._dis0=a.disarmed;a.disarmed=true;a._disD=true;}}}
// Zeichnen: gebogener Schaft (zwei Hälften des echten Waffenbilds), steckende Spitzen im Stier, abgebrochenes Ende im Sand
function seg(ctx,item,P0,P1,r0,r1,sy=1){const L=Math.hypot(P1.x-P0.x,P1.y-P0.y);if(!(L>1))return;ctx.save();ctx.translate(P0.x,P0.y);ctx.rotate(Math.atan2(P1.y-P0.y,P1.x-P0.x));ctx.scale(L/(r1-r0),sy*L/(r1-r0));
 ctx.beginPath();ctx.rect(0,-14,r1-r0,28);ctx.clip();try{M.weaponArt.draw(ctx,item,{x:-r0,y:0,angle:0,scale:1,blood:item.blood||0,drips:false});}catch{}ctx.restore();}
function drawShafts(ctx,b){if(!M.weaponArt)return;const t=S.battle?.time||0;
 if(b.bendV){const V=act(b.bendV),w=V?.bw;if(!w||w.kind!=='spear'||!w.hit||w.broken||!w.geo){b.bendV=null;}else{const g=w.geo,s=figS(V),it=w.item||{kind:'weapon',def:'spear',q:1};
  const A=g.buttW,Bt=spearPt(b,w.hit.u),c=Math.hypot(Bt.x-A.x,Bt.y-A.y),Lw=63*s,cc=Math.min(c,Lw),h=Math.sqrt(Math.max(0,Lw*Lw/4-cc*cc/4))*Math.min(1,(t-0)*0+1),nx=(Bt.y-A.y)/(c||1),ny=-(Bt.x-A.x)/(c||1),sg=ny<0?1:-1;
  const E={x:A.x+(Bt.x-A.x)*cc/(c||1),y:A.y+(Bt.y-A.y)*cc/(c||1)},Mi={x:(A.x+E.x)/2+nx*h*sg,y:(A.y+E.y)/2+ny*h*sg};
  seg(ctx,it,A,Mi,-12,19.5);seg(ctx,it,Mi,E,19.5,51);}}
 for(const q of b.stuck){const f=facing(b),an=f===q.f0?q.ang:Math.PI-q.ang,sw=Math.sin(t*7+q.t)*.06*Math.min(1,(b.fig.v||0)/150),a2=an+sw,len=13*q.s,E=spearPt(b,Math.min(q.u,.5)),S0={x:E.x-Math.cos(a2)*len,y:E.y-Math.sin(a2)*len};
  ctx.save();ctx.globalAlpha=1;seg(ctx,q.item,S0,E,19.5,32.5);ctx.restore();}
 for(const d of b.debris){const c=Math.cos(d.ang),s=Math.sin(d.ang),L=(d.r1-d.r0)*d.s/2,X=d.x,Y=d.y-d.z;seg(ctx,d.item,{x:X-c*L,y:Y-s*L},{x:X+c*L,y:Y+s*L},d.r0,d.r1);}}
function stepDebris(b,dt){for(const d of b.debris){d.t+=dt;if(d.z>0||d.vz>0){d.vz-=G*dt;d.z=Math.max(0,d.z+d.vz*dt);d.x+=d.vx*dt;d.ang+=d.av*dt;if(d.z<=0){d.vz=0;d.av=0;d.ang=Math.atan2(Math.sin(d.ang)*.2,Math.cos(d.ang));d.vx=0;}}}}

// ---------------------------------------------------------------- Nahbereich (ST3c1): Hornstoß von unten, Hornschwenk, Ausschlagen
// Fahrplan „Der Angriff des Stiers“, Punkt 2: steht der Gegner zu nah für einen Anlauf, bleiben Hornschwenk, Hornstoß von unten und Ausschlagen.
// Steht er dicht vor dem Kopf: Kopf ganz tief, dann reißt der Stier das Horn von unten hoch (Bauch, Oberschenkel, Brust); manchmal hängt der Mann kurz am Horn,
// wird angehoben und seitlich abgeschleudert (Lage am Horn, Wurf und Aufschlag aus ST3a2). Steht er neben dem Kopf: ausholen zur Gegenseite, dann schwenkt der
// Kopf seitlich gegen ihn (über die Kopfdrehung thH aus ST2, kein Umklappen); der Mann wird herumgewirbelt und fängt sich oder fällt. Steht er hinter ihm:
// Gewicht nach vorn, ein Hinterbein zieht an und schlägt nach hinten aus (Anschluss a.kick in stier.js); der Mann wird nach hinten geworfen und hält sich die
// getroffene Stelle (im Stand oder nach dem Aufstehen). Ob er ausweicht und was ihm geschieht, entscheidet der Kampfkern; getroffen wird nur, wenn Horn oder Huf
// die Stelle im Bild wirklich erreichen (Abstand gemessen wie in ST3a1). Notausschalter K.OPT.nah (?stierNah=0): Verhalten wie ST3b2. Werte vorläufig (ST19).
const NAH_PARTS={hook:['belly','lt','rt','chest'],swing:['lt','rt','belly','chest','ls','rs','lua','rua'],kick:['belly','chest','lt','rt']};
const NAH_EN={belly:'belly',chest:'ribs',lt:'thigh',rt:'thigh',ls:'shoulder',rs:'shoulder',lua:'arm',rua:'arm',head:'head',neck:'neck'};
const SW_B=.7;// Schwenk: der Mann steht schräg vorn neben dem Kopf (Winkel vom Nackenansatz)
// Proben aus dem Skelett (einmal je Tier): Hornspitze mit tiefem Kopf und mitten im Hochreißen, Nackenansatz und Hornspitze beim Schwenk, Huf beim Ausschlagen
function nahProbe(D,SH){const a=C.actor(D,'stand');a.SH=SH;C.step(a,0,0);a.hl=1;const R1=C.rig(a,0);a.hl=.5;a.jerk=.4;const R2=C.rig(a,0);a.jerk=0;a.hl=.85;const R3=C.rig(a,0);
 a.hl=0;a.kick=1;a.kickLeg=2;const R4=C.rig(a,0),l=R4.legs[2];a.kick=0;
 return {low:tipLocal(R1,SH,D),mid:tipLocal(R2,SH,D),sw:tipLocal(R3,SH,D),nb:[R3.nbx,R3.nby],hoof:[l.fx,l.fy],hip:R4.hx};}
// Hornspitze beim Schwenk: Kopf und Hals drehen um den Nackenansatz in der Ebene der Arena (Winkel ang zur Seite side)
function swingTip(b,ang,side){const R=b.fig._R,f=facing(b),u=uOf(b);if(!R)return hornTip(b);const [tx,ty]=tipLocal(R,b.P.SH,b.stier),Lt=tx-R.nbx;
 return {x:b.x+f*(R.nbx+Math.cos(ang)*Lt)*u,y:b.y+ty*u,z:side*Math.sin(ang)*Lt*u};}
function hoofW(b){const R=b.fig._R;if(!R)return {x:b.x,y:b.y};const l=R.legs[b.kickLeg??2];return toWorld(b,l.fx,l.fy);}
// Abstand im Bild zwischen Horn oder Huf und der Stelle (Versatz in der Tiefe zählt nicht als Höhenfehler, wie contact())
function nahContact(kind,b,V,part,w){let q;try{q=M.contactAnchor(V,part);}catch{q={x:V.x,y:V.y-40};}const dx=q.x-w.x,dy=q.y-(V.y-b.y)-w.y,d=Math.hypot(dx,dy),
  e={kind,part,dx,dy,d,cm:d/(1.14*81/180),t:S.battle?.time||0,v:Math.round(b.fig.v||0),hl:+(b.fig.hl||0).toFixed(2)};K.contacts.push(e);if(K.contacts.length>200)K.contacts.shift();return e;}
function nearPart(b,V,w,L,pen){let best=null;for(const p of L){if(V.g.body[p]?.missing)continue;let q;try{q=M.contactAnchor(V,p);}catch{continue;}const d=Math.hypot(q.x-w.x,q.y-(V.y-b.y)-w.y)+(pen?.[p]||0);if(!best||d<best.d)best={p,d};}return best;}
const partY=(V,p,b)=>{try{return M.contactAnchor(V,p).y-(V.y-b.y);}catch{return b.y-40;}};
// Wo der Mann zum Rind steht: vorn (fx > 0, Bildpunkte ab Rumpfmitte), in der Tiefe dz
const rel=(b,V)=>({fx:(V.x-b.x)*facing(b),dz:V.y-b.y});
// Wo das Rind für den Angriff stehen muss (für den erzwungenen Angriff im Editor; im Kampf greift er nur an, wenn der Mann schon so steht)
function nahSpot(b,V,kind){const u=uOf(b),N=b.NP,dir=kind==='kick'?(b.x>=V.x?1:-1):(V.x>=b.x?1:-1),side=b.nahSide||Math.sign(V.y-b.y)||1;
 if(kind==='hook')return {x:V.x-dir*(N.mid[0]*u+(V.r||12)*.25),y:V.y,dir};
 if(kind==='swing'){const Lt=(N.sw[0]-N.nb[0])*u;return {x:V.x-dir*(N.nb[0]*u+Lt*.88*Math.cos(SW_B)),y:cl(V.y-side*Lt*.88*Math.sin(SW_B),BY[0],BY[1]),dir};}
 // er kommt von vorn heran (vorn hält ihn der Rumpf auf Abstand), tritt im Stand um und hat den Mann dann gut eine Huflänge hinter der Kruppe
 return {x:V.x+dir*Math.max(Math.abs(N.hip)*u+10+(V.r||12)*.8+3,b.P.SH.L*.5*u+6+(b.r+(V.r||12))*.8+4),y:V.y,dir};}
// Liegt der Mann so, dass ein Nahangriff passt? (Bildpunkte; Vorschlag)
function nahZone(b,V){const u=uOf(b),N=b.NP,{fx,dz}=rel(b,V),a=Math.abs(dz),Lt=(N.sw[0]-N.nb[0])*u,r=V.r||12;
 if(fx>N.mid[0]*u-14&&fx<N.mid[0]*u+r+10&&a<14)return 'hook';
 const nx=fx-N.nb[0]*u,rr=Math.hypot(nx,a),be=Math.atan2(a,nx);if(a>=10&&rr>Lt*.55&&rr<Lt+r*.6&&be>.35&&be<1.25)return 'swing';
 if(fx<N.hip*u&&fx>N.hoof[0]*u*.88-r*.5&&a<16)return 'kick';return null;}
function nahTry(b,T,only){if(!K.OPT.nah||!human(T)||!upright(T)||b.energy<8||(b.nahCool||0)>S.battle.time||b.fig.turn||b.fig.turnWant)return false;
 const z=nahZone(b,T);if(!z||only&&z!==only)return false;b.nahCool=S.battle.time+.6;if(Math.random()>.55+.35*b.P.wild)return false;startNah(b,T,z,false);return true;}
K.nahZone=nahZone;K.nahSpot=nahSpot;K.swingTip=swingTip;K.hoofW=hoofW;
function startNah(b,T,kind,forced){const f=facing(b);halt(b);b.targetId=T.id;b.nahKind=kind;b.nahSide=forced&&Math.abs(T.y-b.y)<8?1:Math.sign(T.y-b.y)||(Math.random()<.5?-1:1);// im Editor steht der Mann auf der nahen Seite (gut zu sehen)
b.nahRes=null;b.nahHit=null;b.nahMin=null;b.nahSet=!!forced;b.nahArr=false;b.nahPart=null;b.nahBest=null;
 state(b,kind);b[kind==='hook'?'hooks':kind==='swing'?'swings':'kicks']++;b.energy-=4;if(!forced)nahGo(b,T);
 // Ausgang (Kampfkern): ausweichen (weniger Zeit als vor dem Anlauf), sonst je nach Angriff; erzwungener Ausgang im Editor zählt vor
 const fo=K.forceOut&&b.team===0&&(NAH_OUT[K.forceOut]===kind||K.forceOut==='nahMiss')?K.forceOut:null;if(fo)K.forceOut=null;
 const pu=isPuppe(T),rk=K.OPT.reakt,P=b.P,wr=(T.g.weight||80);let o;
 b.gutForce=fo==='gutHook'?1:0;if(fo)o=fo==='nahMiss'?'miss':fo==='gutHook'?'hookStab':fo;
 else if(!(pu&&rk==='stand')&&Math.random()<dodgeP(b,T,.35)*.55*K.OPT.ausweichen)o='miss';
 else if(kind==='hook')o=K.OPT.spiess&&Math.random()<cl(impaleP(b,T,.9)*2.4,.12,.6)?'hookLift':'hookStab';
 else if(kind==='swing')o=Math.random()<cl(.22+.3*P.mass/(wr*8)-((T.g.stats.agility||48)-50)*.004,.15,.7)?'swingFall':'swingCatch';
 else o=Math.random()<cl(.28+.3*P.mass/(wr*7),.2,.75)?'kickFall':'kickHold';
 b.nahOut=o;
 if(kind==='kick')log(b.g.name+' shifts its weight onto its forelegs. '+T.g.name+' is standing exactly where a sensible man would not.');
 else if(kind==='swing')log(b.g.name+' swings its head round at '+T.g.name+', who is standing far too close to be charged and much too close to be safe.');
 else log(b.g.name+' drops its head right under '+T.g.name+'. Too close for a run, which is not the same as too close.');}
// Los: Seite und (beim Ausschlagen) das Bein auf der Seite des Manns erst jetzt festlegen, das Rind steht nun richtig
function nahGo(b,V){b.phase=1;b.pc=0;b.clock=0;b.nahSide=Math.sign(V.y-b.y)||b.nahSide;b.kickLeg=facing(b)>0?2:0;}// Ausschlagen mit dem Hinterbein der nahen Seite (im Bild vorn, gut zu sehen)
// Ein Bild des Nahangriffs
function nah(b,dt,t){const fig=b.fig,P=b.P,V=act(b.targetId),k=b.nahKind,c=b.clock,f=facing(b),u=uOf(b);
 const end=cool=>{b.hlOver=null;b.jerk=0;b.kick=0;b.swH=0;C.head(fig,'up');state(b,'approach');b.threatDone=true;b.cool=cool??rnd(.5,1);b.nahCool=S.battle.time+rnd(1.2,2.2);};
 if(b.phase===0){// Stellung nehmen (nur für den erzwungenen Angriff im Editor): hingehen, dann zum Mann (Hornstoß, Schwenk) oder von ihm weg (Ausschlagen) drehen
  if(!V||V.g.dead||!upright(V)){end();return;}const sp=nahSpot(b,V,k),dx=sp.x-b.x,dy=sp.y-b.y;
  if(b.nahArr||Math.abs(dx)<14&&Math.abs(dy)<12){b.nahArr=true;halt(b);const ok=faceTo(b,{x:b.x+sp.dir*100});
   if(ok&&(fig.v||0)<2&&!C.moving(fig)){if(nahZone(b,V)===k||c>12)nahGo(b,V);
    // Ausschlagen im Editor: das Rind kann nicht rückwärts gehen; die Übungsfigur tritt von hinten heran, wie ein Gladiator, der es von hinten versucht
    else if(k==='kick'&&isPuppe(V)&&!V.bw)V.bw={kind:'stepIn',by:b.id,t:0,tx:b.x-f*(Math.abs(b.NP.hip)*u+16+(V.r||12)*.8),ty:b.y-5,y0:V.y,T:5};
    else if(Math.abs(dx)>40||Math.abs(dy)>30)b.nahArr=false;}}
  else if(Math.abs(dx)<26&&Math.abs(dy)>=12)drive(b,sp.x-sp.dir*60,sp.y,'walk',true);
  else drive(b,sp.x,sp.y,Math.abs(dx)>140?'trot':'walk',false);if(c>16)end();return;}
 halt(b);if(!V||V.g.dead&&!V.horn){end();return;}
 const pu=c,o=b.nahOut;
 if(k==='hook'){// 1 Kopf ganz tief (0,35 s), 2 Horn von unten hochreißen (0,24 s), 3 oben halten (angehoben: hängt am Horn), 4 Kopf zurück
  if(b.phase===1){const e=ease(c/.35);b.hlOver=lerp(b.hl0??=fig.hl||0,1,e);if(c>.05&&!b.snort){b.snort=1;C.expr(fig,'snort',t);}
   if(o==='miss'&&c>.22&&!b.nahRes){b.nahRes='miss';nahDodge(b,V,k);}
   if(c>=.35){b.phase=2;b.pc=c;b.hl0=null;b.snort=0;}}
  else if(b.phase===2){const uu=cl((c-b.pc)/.24,0,1),e=ease(uu);b.hlOver=1-e;b.jerk=e;
   if(!b.nahRes&&upright(V)){// die Stelle, an der die Spitze am nächsten vorbeikommt: getroffen im Bild, in dem sie sich wieder entfernt (Abstand gemessen)
    const tip=hornTip(b),cand=b.gutForce?['belly']:o==='hookLift'?['belly',b.lead==='l'?'rt':'lt']:NAH_PARTS.hook,best=nearPart(b,V,tip,cand,{belly:0,chest:3,lt:4,rt:4}),pb=b.nahBest,r=V.r||12;
    if(best&&pb&&best.d>pb.d&&pb.d<=r+10||uu>=1){const use=pb&&(!best||pb.d<best.d)?pb:best;b.nahPart=use?use.p:'belly';const e2=nahContact('hook',b,V,b.nahPart,tip);
     b.nahRes=use&&use.d<=r+10?o:'air';nahHit(b,V,k,b.nahRes,b.nahPart,e2);}
    b.nahBest=best;}
   if(uu>=1){b.phase=3;b.pc=c;}}
  else if(b.phase===3){b.jerk=1;b.hlOver=0;if(V.horn&&c-b.pc>.22){V.horn.near=b.nahSide>0;release(b,V,'fling');b.lifts++;}if(c-b.pc>(b.nahRes==='hookLift'?.3:.12)){b.phase=4;b.pc=c;}}
  else{const e=ease((c-b.pc)/.4);b.jerk=1-e;b.hlOver=0;if(e>=1)end();}
  return;}
 if(k==='swing'){// 1 ausholen zur Gegenseite (0,3 s), 2 Schwenk gegen ihn (0,26 s), 3 zurück (0,45 s); Winkel ang (positiv: zu ihm), Kopf halb tief
  const sd=b.nahSide,set=a=>{b.ang=a;b.swH=sd*f*a;};
  if(b.phase===1){const e=ease(c/.3);set(-.38*e);b.hlOver=lerp(b.hl0??=fig.hl||0,.85,e);if(o==='miss'&&c>.2&&!b.nahRes){b.nahRes='miss';nahDodge(b,V,k);}if(c>=.3){b.phase=2;b.pc=c;b.hl0=null;C.expr(fig,'toss',t);}}
  else if(b.phase===2){const uu=cl((c-b.pc)/.26,0,1),a=lerp(-.38,1.05,ease(uu));set(a);b.jerk=.25*Math.sin(uu*Math.PI);
   if(!b.nahRes&&upright(V)){const N=b.fig._R,nbx=b.x+f*(N?N.nbx:b.NP.nb[0])*u,nx=(V.x-nbx)*f,dz=Math.abs(V.y-b.y),be=Math.atan2(dz,nx);
    if(a>=be||uu>=1){const tip=swingTip(b,a,sd),Lt=Math.hypot(tip.x-nbx,tip.z),rr=Math.hypot(nx,dz),r=V.r||12;
     const pen={};for(const p of NAH_PARTS.swing)pen[p]=p===(sd>0?'lt':'rt')||p===(sd>0?'ls':'rs')||p===(sd>0?'lua':'rua')||p==='belly'||p==='chest'?0:6;const part=nearPart(b,V,tip,NAH_PARTS.swing,pen)?.p||'belly';
     const e2=nahContact('swing',b,V,part,{x:tip.x,y:tip.y});b.nahRes=rr<Lt+r*1.1&&rr>Lt*.45&&a>=be?o:'air';b.nahDbg={rr,Lt,be,a,nx,dz};nahHit(b,V,k,b.nahRes,part,e2);}}
   if(uu>=1){b.phase=3;b.pc=c;}}
  else{const e=ease((c-b.pc)/.45);set(1.05*(1-e));b.jerk=0;b.hlOver=.85*(1-e);if(e>=1)end();}
  return;}
 // Ausschlagen: 1 Gewicht nach vorn, Bein zieht an (0,3 s), 2 Huf schnellt nach hinten (0,15 s), 3 zurück (0,4 s)
 if(b.phase===1){const e=ease(c/.3);b.kick=-.3*e;b.hlOver=lerp(b.hl0??=fig.hl||0,.35,e);if(o==='miss'&&c>.18&&!b.nahRes){b.nahRes='miss';nahDodge(b,V,k);}if(c>=.3){b.phase=2;b.pc=c;b.hl0=null;}}
 else if(b.phase===2){const uu=cl((c-b.pc)/.15,0,1);b.kick=lerp(-.3,1,ease(uu));
  if(!b.nahRes&&upright(V)&&(b.kick>=.75||uu>=1)){const h=hoofW(b),L=NAH_PARTS.kick.filter(p=>!V.g.body[p]?.missing);let part=L[0],bd=1e9;for(const p of L){const d=Math.abs(partY(V,p,b)-h.y);if(d<bd){bd=d;part=p;}}
   const e2=nahContact('kick',b,V,part,h);b.nahRes=e2.d<=(V.r||12)+12?o:'air';nahHit(b,V,k,b.nahRes,part,e2);}
  if(uu>=1){b.phase=3;b.pc=c;}}
 else{const e=ease((c-b.pc)/.4);b.kick=1-e;b.hlOver=.35*(1-e);if(e>=1)end();}}
// Ausweichen im Nahbereich (nur Bild, entschieden in startNah): zurückspringen (Fußarbeit des Rückwärtssprungs aus 1.0), beim Schwenk geduckt
function nahDodge(b,V,kind){b.nahMiss++;if(!upright(V)){return;}const away=kind==='kick'?-facing(b):facing(b);
 if(!K.OPT.wehr){V.x=cl(V.x+away*20,BX[0],BX[1]);return;}
 V.bw={kind:'nahBack',by:b.id,t:0,T:.42,x0:V.x,y0:V.y,dx:away*rnd(22,30),dy:kind==='swing'?b.nahSide*rnd(4,9):0,duck:kind==='swing'?1:0,from:poseNow(V)};V.a=away>0?Math.PI:0;V.jumpTimer=.26;V.pendingStrike=null;V.wind=0;
 log(kind==='kick'?V.g.name+' hops back. The hoof goes past his knee with a noise like a door slamming.':kind==='swing'?V.g.name+' ducks and skips back. The horn takes the air where his hip was.':V.g.name+' jumps back as the horn comes up. It misses him by the width of a bad thought.');}
// Treffer im Nahbereich: Schaden über die Wege des Spiels (M.hit über strike), Bewegung des Manns nur Bild
function nahHit(b,V,kind,res,part,e2){if(res==='miss')return;
 if(res==='air'){b.nahMiss++;// ST3c2: im Editor erzwungener Bauchstoß knapp vorbei: das Rind versucht es gleich noch einmal (höchstens dreimal)
  if(kind==='hook'&&b.gutForce&&isPuppe(V)&&(b.gutTries=(b.gutTries||0)+1)<4){K.forceOut='gutHook';K.force='hook';}else b.gutTries=0;log(kind==='kick'?b.g.name+' kicks out and finds nothing but air behind it.':b.g.name+"'s horn hooks the air an inch short of "+V.g.name+'.');return;}
 const P=b.P,f=facing(b),sd=b.nahSide,ex=part;b.nahHit={kind,res,part,d:e2.d,cm:e2.cm};b.nahHits++;
 if(kind==='hook'){const dmg=P.gore*(res==='hookLift'?.6:.45)*K.OPT.wucht*rnd(.85,1.15),ok=strike(b,V,'gore',dmg,ex);b.hornBlood=1;
  if(res==='hookLift'&&!V.g.dead&&K.OPT.wehr){// angehoben: er klappt über dem Horn ein, hängt kurz, dann schleudert der Stier ihn seitlich ab (Wurf aus ST3a2)
   wehrEnd(V);delete V.bwArms;if(!M.knockdown(V,'Hooked up by '+b.g.name,3)){V.fallTimer=V.fallDuration=3;V.riseDuration=V.riseDuration||1.25;V.state='fallen';}
   V.fallSide=1;V.a=b.x<V.x?Math.PI:0;V.kx=V.ky=0;V.wind=0;V.pendingStrike=null;V.block=false;
   V.horn={by:b.id,part:ex,near:sd>0,sw:0,swv:0,fold:.75,base:0,bl:0};b.victim=V.id;b.tipPrev=null;
   log(b.g.name+' brings its '+(b.lead==='l'?'left':'right')+' horn up into '+V.g.name+"'s "+NAH_EN[ex]+(ok?'':' (the armour turns the point)')+' and lifts him clean off his feet, folded over the horn like washing on a line.');
   K.shot?.('impale',b,V,{spot:ex==='belly'||ex==='chest'?ex:'thigh',lead:b.lead==='l'?'l':'r',toss:'fling',kill:V.g.dead,ok,below:true});}// ST7c: angehoben = Aufspießen aus ST7b, Horn von unten
  else if(ex==='belly'&&!V.g.dead&&gutRoll(b,V,.85)){gutWound(b,V,'hook');gutStart(b,V,0);K.shot?.('gut',b,V,{lead:b.lead==='l'?'l':'r',out:V.bw?.kind==='gut'?V.bw.out:'lie',kill:V.g.dead});}// ST7c
  else{nahStagger(b,V,ex,'hook',f,res);K.shot?.('hook',b,V,{part:ex,lead:b.lead==='l'?'l':'r',kill:V.g.dead,ok});/* ST7c */log(ok?b.g.name+' stabs upward into '+V.g.name+"'s "+NAH_EN[ex]+'. He staggers back holding it, which is the natural thing to do and no help at all.':b.g.name+' jabs up at '+V.g.name+'. The armour holds; his dignity does not.');}
  return;}
 if(kind==='swing'){const dmg=P.gore*.35*K.OPT.wucht*rnd(.85,1.15),ok=strike(b,V,'gore',dmg,ex);b.hornBlood=Math.min(1,(b.hornBlood||0)+.4);if(!V.g.dead)nahSpin(b,V,ex,res);K.shot?.('swing',b,V,{part:ex,lead:b.lead==='l'?'l':'r',fall:res==='swingFall',kill:V.g.dead,ok});// ST7c
  log(ok?b.g.name+"'s horn catches "+V.g.name+' across the '+NAH_EN[ex]+' and spins him round like a door in the wind.':b.g.name+' swipes '+V.g.name+' with the side of its horn. The armour rings and he turns a full circle anyway.');return;}
 const dmg=P.hoof*1.3*K.OPT.wucht*rnd(.85,1.15),ok=strike(b,V,'hoof',dmg,ex);// Ausschlagen
 if(!V.g.dead){if(res==='kickFall'){const D=cl(22+14*Math.sqrt(P.mass/(V.g.weight||80)),24,60),tt=.25+D/400,away=-f;M.knockdown(V,'Kicked flat by '+b.g.name,2.2);bestSide(b,V,away);V.kx=V.ky=0;
   b.toss={id:V.id,vx:away*2*D/tt,vy:sd*D*.12*2/tt,left:tt,T:tt};wehrEnd(V);if(K.OPT.wehr)V.holdNext={part:ex,by:b.id,T:rnd(1.4,2)};}
  else nahStagger(b,V,ex,'kick',-f,res);}
 K.shot?.('kick',b,V,{part:ex,fall:res==='kickFall',kill:V.g.dead,ok,leg:b.kickLeg??2});// ST7c
 log(ok?b.g.name+' kicks backwards and catches '+V.g.name+' in the '+NAH_EN[ex]+(res==='kickFall'?'. He sits down three paces away and holds it.':'. He folds round the place and holds it.'):b.g.name+' lands a hoof on '+V.g.name+"'s armour. It is a very loud way of being lucky.");}
// Bewegungen des Manns (Fahrplan „Bewegungen der Gladiatoren“): getroffene Stelle halten, herumgewirbelt werden
// Stelle halten geht auch kniend (das Spiel lässt ihn nach einem Treffer manchmal in die Knie gehen)
const holdOk=V=>human(V)&&!V.g.dead&&!V.down&&!((V.fallTimer||0)>0)&&V.state!=='fallen'&&!V.horn&&!V.fly;
function nahStagger(b,V,part,kind,away,res){if(!K.OPT.wehr||!holdOk(V))return;const D=kind==='kick'?rnd(20,30):rnd(10,18);
 V.bw={kind:'hold',by:b.id,t:0,T:rnd(1.3,1.9),part,x0:V.x,y0:V.y,dx:away*D,push:.3,from:poseNow(V),fa:V.a};V.pendingStrike=null;V.wind=0;}
function holdStart(V){const h=V.holdNext;V.holdNext=null;if(!K.OPT.wehr)return;V.bw={kind:'hold',by:h.by,t:0,T:h.T,part:h.part,x0:V.x,y0:V.y,dx:0,push:0,from:poseNow(V),fa:V.a,after:1};}
function nahSpin(b,V,part,res){if(!K.OPT.wehr||!upright(V)){if(res==='swingFall'){M.knockdown(V,'Spun off his feet by '+b.g.name,2);bestSide(b,V,facing(b));}else M.stagger?.(V,16,b.nahSide>0?Math.PI/2:-Math.PI/2);return;}
 V.bw={kind:'spun',by:b.id,t:0,T:res==='swingFall'?.5:.95,part,x0:V.x,y0:V.y,dz:b.nahSide*rnd(22,32),dx:facing(b)*rnd(4,10),fall:res==='swingFall',fa:V.a,from:poseNow(V)};V.pendingStrike=null;V.wind=0;}
// Ein Bild dieser Bewegungen (aus wehrStep); null: nicht von hier
function nahStep(V,w,B,dt){const t=w.t,s=figS(V);if(w.kind==='gut')return gutStep(V,w,B,dt);if(w.kind==='pinned')return pinStep(V,w,B,dt);
 if(w.kind==='stepIn'){const d=w.tx-V.x;V.a=d>=0?0:Math.PI;V.x+=Math.sign(d)*Math.min(Math.abs(d),48*dt);V.y+=cl(w.ty-V.y,-30*dt,30*dt);if(Math.abs(d)<1.5||t>=w.T)wehrEnd(V);return false;}
 if(w.kind==='nahBack'){const u=cl(t/.26,0,1),k=1-Math.pow(1-u,2.4);V.x=cl(w.x0+w.dx*k,BX[0],BX[1]);V.y=cl(w.y0+w.dy*k,BY[0],BY[1]);const land=Math.sin(cl((t-.2)/.22,0,1)*Math.PI);
  pose(V,{lean:-2.5*Math.sin(u*Math.PI)+1.5*land,duck:(w.duck?4.5:1)*Math.sin(cl(t/.3,0,1)*Math.PI)+2*land,headX:-1.5*Math.sin(u*Math.PI),knee:.2*land});if(t>=w.T){V.jumpTimer=0;wehrEnd(V);V.cool=Math.min(V.cool||0,.2);}return true;}
 if(w.kind==='hold'){// getroffen: zurückgestoßen (kurz), krümmt sich um die Stelle und hält sie mit beiden Händen; zittert, richtet sich langsam wieder auf
  V.a=w.fa;const kn=(V.kneeTimer||0)>0,pu=cl(t/w.push,0,1),k=w.push?1-Math.pow(1-pu,3):1;if(!kn){V.x=cl(w.x0+w.dx*k,BX[0],BX[1]);V.y=w.y0;}else w.push=0;
  const inn=ease(cl((t-(w.push?w.push*.4:0))/.22,0,1)),out=ease(cl((t-(w.T-.35))/.35,0,1)),g=inn*(1-out),hy=HY[w.part]??-35,low=cl((-hy-23)/24,0,1),tr=Math.sin((t+(V.seed||0))*23)*.25;
  pose(V,{lean:(3+2*(1-low))*g+(w.push?-3*Math.sin(pu*Math.PI):0),duck:(2.5+3*(1-low))*g,headX:(1.5+tr*.3)*g,headY:1*g,knee:kn?0:(.14+.12*(1-low))*g,tilt:.03*g*tr});
  const px=w.part==='lt'||w.part==='rt'?5:7,py=hy+1+2*(1-low)*g;arms(V,{main:{x:px,y:py},off:{x:px-2,y:py-2},angle:1.1,lean:1},g);
  V.cool=Math.max(V.cool||0,.2);if(t>=w.T&&!(kn&&t<w.T*2)){wehrEnd(V);V.cool=Math.min(V.cool||0,.3);}return true;}
 if(w.kind==='spun'){// herumgewirbelt: das Horn reißt ihn zur Seite und dreht ihn um sich selbst (Blick zurück, dann wieder nach vorn), Arme fliegen, er taumelt; fängt sich oder fällt
  const u=cl(t/.45,0,1),k=1-Math.pow(1-u,2.2);V.x=cl(w.x0+w.dx*k,BX[0],BX[1]);V.y=cl(w.y0+w.dz*k,BY[0],BY[1]);
  const turned=t>.1&&t<.38;V.a=turned?w.fa+Math.PI:w.fa;const fl=Math.sin(cl(t/.55,0,1)*Math.PI),rec=ease(cl((t-.55)/.4,0,1));
  pose(V,{tilt:(turned?.1:-.12)*fl,lean:-3.5*fl*(1-rec),duck:2.5*fl+1.5*rec*(1-rec),headX:-2*fl,knee:.12*fl+.15*rec*(1-rec)});
  arms(V,{main:{x:15,y:-54},off:{x:-13,y:-51},angle:-1.6,lean:-2},fl*(1-rec));
  if(w.fall&&t>=w.T){wehrEnd(V);delete V.bwArms;M.knockdown(V,'Spun off his feet by '+B.g.name,2);bestSide(B,V,facing(B));V.ky=(V.ky||0)+Math.sign(w.dz)*14;return false;}
  if(t>=w.T){wehrEnd(V);V.cool=Math.min(V.cool||0,.3);}return true;}
 return null;}
// ---------------------------------------------------------------- Bauch aufschlitzen (ST3c2)
// Fahrplan „Der Angriff des Stiers“ (Thomas 27.11.2026: „kann man manchmal überleben, muss man aber nicht“). Nur ein Horntreffer in den Bauch, bei dem der Stier
// den Kopf hochreißt (Hornstoß von unten, Ruck beim Aufspießen oder Anheben), mit hoher Wucht. Chance nach Hornstoß und Hornform (spitze Haken nach vorn und oben
// am höchsten; kurze Stummel, sehr lange Hörner und dicke Hörner weniger), Bauchschutz (Leder) halbiert sie, Schienen ein Viertel, Metall verhindert sie fast
// immer (Vorschlag, eingemessen in ST19; Regler „Aufschlitzen“ 0–3, Notausschalter ?stierSchlitz=0). Die Wunde geht über die Wege des Spiels: Wundbuch
// (M.recordWound, M.noteInjury „Ausgeweidet“ wie die Sonderattacke Ausweiden in gangarten.js), starke Blutung, innere Verletzung (35 Tage), Stichzähler,
// Blutverlust; sterben im Kampf über die Blutung des Spiels. Nach dem Kampf: Überleben nach Zähigkeit, Blut und Versorgung (Stufen des Medicus 0–3),
// mit Versorgung beim Medicus etwa ein Drittel; Überlebende behalten die Narbe (M.addScar) und einen bleibenden Schaden (chronic am Bauch, wie sim.js).
const GUT_ARMOR={leather:.5,medium:.25,metal:.04};
function hookForm(SH){const len=SH.hornLen??17.6,lf=len<6?.45:len<10?.75:len<=30?1:len<=45?.8:.6;
 return cl((.55+.35*(SH.hornFwd??.45)+.25*(SH.hornUp??.9)-.3*Math.max(0,SH.hornOut??0))*lf/Math.pow(SH.hornThick||1,.35),.25,1.15);}
function gutArmor(V){const A=DG()?.armorMat?.(V,'belly');return A?GUT_ARMOR[A.m]??.04:1;}
function gutP(b,V,w){if(!K.OPT.schlitz||!human(V)||V.gut)return 0;const s=b.stier.stats,wf=cl((w-.35)/.5,0,1);
 return cl((.1+.32*(s.horn||50)/100)*hookForm(b.P.SH)*wf*gutArmor(V)*K.OPT.schlitz,0,.75);}
K.gutP=gutP;K.hookForm=hookForm;
function gutRoll(b,V,w){const f=b.gutForce;b.gutForce=0;if(!K.OPT.schlitz||!human(V)||V.gut)return false;return !!f||Math.random()<gutP(b,V,w);}
// Danach: liegen bleiben, sich einhändig wegschleppen oder (selten) weiterkämpfen; nach Blut, Zähigkeit und Willenskraft (Vorschlag)
function gutOutcome(V){const o=K.OPT.gutOut;if(o&&o!=='auto')return o;const st=V.g.stats,blood=V.g.blood??100,r=Math.random();
 const fight=cl(.04+((st.will??50)-50)*.003+((st.toughness??50)-50)*.002,.01,.12),lie=cl(.4+(100-blood)*.006-((st.toughness??50)-50)*.004,.2,.8);
 return r<fight?'fight':r<fight+lie?'lie':'drag';}
function gutWound(b,V,via){const g=V.g,B=g.body.belly;if(!B||B.missing)return;const t=S.battle.time;
 if(M.gait?.applyInjury)M.gait.applyInjury(b,V,'gutted','belly','horn','Ausgeweidet');
 else{B.bleed=(B.bleed||0)+6;B.hp=Math.max(1,B.hp-18);try{M.recordWound(g,'belly','Ausgeweidet',b.g.name,'Horn',20);}catch{}B.internal??={days:35,severe:true};
  B.deepStabs=Math.min(24,(B.deepStabs||0)+2);g.blood=Math.max(30,(g.blood??100)-6);(g.gaitMarks||(g.gaitMarks=[])).push({m:'guts',part:'belly',side:'r',t});}
 B.gutted=true;B.pain=100;B.injury='Ausgeweidet';try{M.noteInjury?.(g,'belly','Ausgeweidet',b.g.name,'Horn');}catch{}
 V.gut={by:b.id,t,via,fate:null};b.guts=(b.guts||0)+1;b.gutTries=0;b.hornBlood=1;
 try{const pt=M.contactAnchor(V,'belly');spray(b,pt.x,pt.y+8,Math.max(4,V.y-pt.y),26,facing(b)>0?0:Math.PI);}catch{}M.stains.push({x:V.x,y:V.y+2,r:3});
 log(via==='hook'?b.g.name+' hooks under '+V.g.name+"'s ribs and rips upward. The belly opens like a badly sewn sack, and he grabs it with both hands.":
  b.g.name+"'s horn tears up through "+V.g.name+"'s belly as the head comes up. What should be inside is now partly outside.");}
// Beim Hochreißen am Horn (Aufspießen, Anheben): gewürfelt im Augenblick des Loslassens
function gutTear(b,V,H){if(!H||H.part!=='belly'||V.g.dead||V.gut){b.gutForce=0;return;}if(!gutRoll(b,V,H.sf??.85))return;gutWound(b,V,'toss');V.gutNext={by:b.id,out:gutOutcome(V)};}
// Haltung „Bauch halten“ (baut auf „Stelle halten“ aus ST3c1 auf): krümmt sich um die Wunde, beide Hände drauf, geht in die Knie; dann je nach Ausgang
// vornüber in den Sand (bleibt liegen), sich halb aufrichten und gebückt wegschleppen (eine Hand am Bauch, die andere hängt), oder aufstehen und weiterkämpfen.
function gutStart(b,V,ground){if(!b)return;const out=V.gutNext?.out||gutOutcome(V);V.gutNext=null;
 if(!K.OPT.wehr||!holdOk(V)){if(out==='lie'||!K.OPT.wehr){M.knockdown(V,'Belly torn open by '+b.g.name,4);V.gutLie={t:S.battle.time,by:b.id};}return;}
 const away=V.x>=b.x?1:-1;V.bw={kind:'gut',by:b.id,t:ground?.12:0,T:0,out,x0:V.x,y0:V.y,dx:ground?0:away*rnd(8,13),away,fa:V.a,from:poseNow(V),dragT:rnd(2.6,3.6),ground:!!ground};
 V.pendingStrike=null;V.wind=0;if(ground)log(V.g.name+' gets halfway up, then folds round his belly and goes down on his knees.');}
const GUT_A=.3,GUT_B=.85;
function gutStep(V,w,B,dt){const t=w.t,o=w.out,kn=t<GUT_A?.3*ease(t/GUT_A):t<GUT_B?lerp(.3,1,ease((t-GUT_A)/(GUT_B-GUT_A))):1,tr=Math.sin((t+(V.seed||0))*21)*.3;
 const both={main:{x:6,y:-33},off:{x:4,y:-35},angle:1.15,lean:1},inn=ease(cl(t/.2,0,1));
 if(t<GUT_B){// krümmt sich, Stoß zurück, dann in die Knie
  const pu=cl(t/.22,0,1),k=1-Math.pow(1-pu,3);V.a=w.fa;V.x=cl(w.x0+w.dx*k,BX[0],BX[1]);V.y=w.y0;
  pose(V,{lean:(3.6-1.2*ease(cl((t-GUT_A)/.4,0,1)))*inn+(w.dx?-3*Math.sin(pu*Math.PI):0),duck:(3.2-.8*ease(cl((t-GUT_A)/.4,0,1)))*inn,headX:(1.6+tr*.3)*inn,headY:1*inn,knee:kn,tilt:.03*tr*inn});
  arms(V,both,inn);V.cool=Math.max(V.cool||0,.3);return true;}
 const u=t-GUT_B;
 if(o==='lie'){// vornüber: Oberkörper sinkt, dann fällt er (Liegehaltung und Bluten aus dem Spiel) und bleibt liegen
  const k=ease(cl(u/.45,0,1));V.x=w.cx??w.x0+w.dx;V.y=w.y0;const q=w.k0??1;pose(V,{lean:lerp(q<1?3.2:2.4,4.8,k),duck:lerp(q<1?2.6:2.4,4,k),headX:1.6+1.2*k,headY:1,knee:lerp(q,1,ease(cl(u/.3,0,1))),tilt:.03*tr});arms(V,q<1?{main:mixP({x:9,y:-27},both.main,k),off:both.off,angle:lerp(.6,1.15,k),lean:1}:both,1);
  if(u>=.45){wehrEnd(V);delete V.bwArms;M.knockdown(V,'Belly torn open by '+B.g.name,4);V.fallSide=1;V.gutLie={t:S.battle.time,by:B.id};
   log(V.g.name+' tips forward onto his face and stays there, both hands still on the job.');}return true;}
 if(o==='rise'){// bleibt gebückt stehen: richtet sich langsam halb auf, eine Hand am Bauch, dann geht es (für das Spiel) weiter
  const k=ease(cl(u/.7,0,1));V.x=w.cx??w.x0;V.y=w.y0;pose(V,{lean:lerp(3,1.2,k),duck:lerp(2.4,1,k),headX:lerp(1.6,.6,k),headY:lerp(1,.4,k),knee:lerp(w.k0??.5,0,k),tilt:.03*tr*(1-k)});
  arms(V,{main:mixP({x:9,y:-27},REST(V).main,k),off:both.off,angle:lerp(.6,REST(V).angle,k),lean:1-k},1);if(u>=.7){wehrEnd(V);V.cool=Math.min(V.cool||0,.4);}return true;}
 if(o==='fight'){// steht auf, gekrümmt, eine Hand bleibt am Bauch; dann kämpft er weiter (selten)
  const k=ease(cl(u/.8,0,1));V.a=w.fa;V.x=w.x0+w.dx;V.y=w.y0;pose(V,{lean:2.4-1.9*k,duck:2.4-1.9*k,headX:1.6-1.4*k,headY:1-.9*k,knee:lerp(1,0,k),tilt:.03*tr*(1-k)});
  arms(V,{main:mixP(both.main,REST(V).main,k),off:both.off,angle:lerp(1.15,REST(V).angle,k),lean:1-k},1);
  if(u>=.8){wehrEnd(V);V.cool=Math.min(V.cool||0,.4);log(V.g.name+' stands up holding his insides in with one hand and raises his weapon with the other. Nobody in the stands has seen anything braver or stupider.');}return true;}
 // wegschleppen: halb aufrichten, gebückt und langsam weg vom Stier, eine Hand am Bauch, die andere hängt; dann sackt er zusammen oder bleibt gebückt stehen
 const up=ease(cl(u/.5,0,1)),go=cl((u-.35)/.3,0,1),sp=(10+((V.g.stats.toughness??50)-50)*.08)*cl((V.g.blood??100)/80,.4,1)*go,bob=Math.abs(Math.sin(u*5.5))*go;
 w.cx??=w.x0+w.dx;w.cx=cl(w.cx+w.away*sp*dt,BX[0],BX[1]);V.a=w.away>0?0:Math.PI;V.x=w.cx;V.y=w.y0;
 pose(V,{lean:lerp(2.4,3,up)+.6*bob,duck:lerp(2.4,2.4,up)+.6*bob,headX:1.6,headY:1,knee:lerp(1,.5,up)+.08*bob,tilt:.04*tr});
 arms(V,{main:mixP(both.main,{x:9,y:-27},up),off:both.off,angle:lerp(1.15,.6,up),lean:1},1);V.cool=Math.max(V.cool||0,.3);
 if(!w.said&&u>.4){w.said=1;log(V.g.name+' drags himself away one-handed, the other hand doing the work of a whole belly.');}
 if(u>=w.dragT){w.k0=.5+.08*bob;w.t=GUT_B;w.out=(V.g.blood??100)<60||Math.random()<.55?'lie':'rise';}
 return go<=0;}
// Wer liegen bleibt, steht nicht mehr auf (wie caveIn: zählt als kampfunfähig); Blutung und Tod laufen über das Spiel
function gutLying(b){for(const V of b.actors){const L=V.gutLie;if(!L||V.g.dead||V.down)continue;if(!(V.fallTimer>0)&&V.state!=='fallen'){M.knockdown(V,'Belly torn open',4);}
 V.fallTimer=Math.max(V.fallTimer||0,(V.riseDuration||1.25)+.6);V.fallDuration=Math.max(V.fallDuration||0,V.fallTimer+1);
 if(b.time-L.t>1.3){V.down=true;V.kneeTimer=0;V.state='down';V.wind=0;V.block=false;V.reason='Belly torn open';V.downWhy='Bauch';V.hitsAtDown??=V.hitsTaken||0;V.healthAtDown??=Math.round(M.health(V.g));}}}
// Nach dem Kampf (oder im Editor auf Knopfdruck): überlebt er die Wunde? Zähigkeit, Blut am Kampfende und Versorgung (0 keine, 1 Verband, 2 Medicus, 3 beste Pflege)
const gutChance=(V,tier=K.OPT.versorgung)=>cl(.1+.11*tier+((V.g.stats.toughness??50)-50)*.006+((V.g.blood??100)-50)*.003,.03,.7);K.gutChance=gutChance;
K.TIER_DE=['keine Versorgung','Verband (Erste Hilfe)','Medicus','Medicus, beste Pflege'];
function gutFate(V,tier=K.OPT.versorgung,force){const G=V.gut;if(!G)return null;if(G.fate&&!force)return G.fate;const g=V.g;
 if(g.dead&&!G.after){G.fate='arena';return G.fate;}
 const p=gutChance(V,tier);G.p=p;G.tier=tier;const ok=force?force==='lives':Math.random()<p;
 if(ok){G.fate='lives';g.dead=false;G.after=false;try{M.addScar?.(g,'belly','Bauch aufgeschlitzt');}catch{}const B=g.body.belly;B.chronic=Math.max(B.chronic||0,G.chronic||Math.round(rnd(14,24)));G.chronic=B.chronic;
  log(V.g.name+' lives. He will have a scar like a second mouth and will never again bend down for a dropped coin without thinking about it.');}
 else{G.fate='died';G.after=true;g.dead=true;g.cause='Belly wound (after the fight)';log(V.g.name+' dies of the belly wound '+(tier?'despite the stitching':'in the corridor under the stands')+'. The bull is not told.');}
 return G.fate;}
K.gutFate=gutFate;
// Im Editor: der Überlebende Wochen später (verheilt bis auf die Narbe und den bleibenden Schaden), ohne Rüstung, damit die Narbe zu sehen ist (Narbe zeichnet arena.js)
K.gutHealed=function(V){const g=V.g;if(V.gut?.fate!=='lives')return false;for(const [id,p] of Object.entries(g.body)){if(p.missing)continue;p.bleed=0;p.deepStabs=0;p.internal=null;p.fracture=null;p.pain=0;p.wounds=[];p.hp=100-(p.chronic||0);p.injury=p.chronic?'Dauerhafte Einschränkung':'';p.grade=M.injuryGrade?.(p)??0;}
 g.blood=100;g.dead=false;V.down=false;V.gutLie=null;V.gutNext=null;V.fallTimer=0;V.kneeTimer=0;V.state='idle';V.death=false;delete V.bw;delete V.bwArms;delete V.practiceResponse;
 if(g.enemyGear)g.enemyGear.armor={};if(g.equipment)g.equipment.armor={};V.unarmored=true;V.dressings={};V.bloodMarks={};V.a=Math.PI/2;V.cool=Math.max(V.cool||0,3);const Bu=act(V.gut.by);if(Bu){const d=V.x>=Bu.x?1:-1;V.x=cl(Bu.x+d*(Bu.P.SH.L*.5*uOf(Bu)+90),BX[0]+20,BX[1]-20);}try{M.invalidateActor?.(V);}catch{}return true;};
// ---------------------------------------------------------------- An die Wand drücken, Horn bricht (ST3c3a)
// Fahrplan „Der Angriff des Stiers“ (Punkt 7) und „Bewegungen der Gladiatoren“: Steht der Mann beim Umrammen mit dem Rücken nah an der Mauer, fliegt er nicht,
// sondern wird zwischen Stirn und Mauer gequetscht: Stoß nach hinten an die Mauer, der Stier drückt mit gesenktem Kopf nach (mahlt, die Hinterhand schiebt,
// Sand fliegt, zwei bis drei Quetschungen über die Wege des Spiels), der Mann stemmt beide Arme gegen den Kopf; dann lässt der Stier ab und der Mann sackt
// an der Wand herunter (kippt um und bleibt liegen, oder stemmt sich an der Mauer wieder hoch). Ob er quetscht, entscheidet der Kampfkern (Vorschlag 85 %
// der Ramm-Treffer, wenn hinter dem Mann weniger als eine Körperbreite plus 24 Bildpunkte Platz ist).
// Horn bricht: am Schild, an der Mauer (Lauf in die Wand, beim Quetschen), am Speer (die Spitze trifft das Horn). Es bricht das Horn, das in diesem Augenblick
// vorn steht (das nahe Horn im Bild), beim Rest 30–60 % der Länge; das Stück fliegt in den Sand, der Stumpf blutet. Danach spießt das Rind mit dem Stumpf
// schlechter und stößt schwächer (bleibender Schaden am Tier, D.hornBroken). Chance nach Hornlänge und Dicke (Vorschlag). Nur Bild und Kampfkern, keine
// Spieldatei. Notausschalter ?stierQuetsch=0, ?stierHorn=0, Regler „Horn bricht“ im Kampf-Editor. Werte vorläufig (ST19).
const wallGap=(V,f)=>f>0?BX[1]-V.x:V.x-BX[0];K.BX=BX;
function pinP(b,V){if(!K.OPT.quetsch||!human(V)||!upright(V))return 0;return wallGap(V,facing(b))<(V.r||12)+24?.85:0;}
K.pinP=pinP;
const nearSide=b=>facing(b)>0?'r':'l';
const hornFrag=SH=>cl(Math.sqrt((SH.hornLen??17.6)/17.6)/Math.pow(SH.hornThick||1,.6),.5,2);
function hornP(b,how,sf=1){if(!K.OPT.hornbruch||(b.fig.hornBr?.[nearSide(b)]??1)<1)return 0;const s=cl(sf,0,1.1);
 return cl(({wall:.14*s,pin:.1,shield:.05+.07*s,spear:.1}[how]||0)*hornFrag(b.P.SH)*K.OPT.hornbruch,0,.8);}
K.hornP=hornP;
function hornRoll(b,how,sf){if(b.hornForce===how){b.hornForce=null;return hornBreak(b,how);}return Math.random()<hornP(b,how,sf)&&hornBreak(b,how);}
function hornBreak(b,how,side=nearSide(b),fr=rnd(.3,.6)){if(b.g.dead)return false;const fig=b.fig,HB=fig.hornBr||(fig.hornBr={});if((HB[side]??1)<1)return false;
 const near=side===nearSide(b),tip=near?hornTip(b):brow(b),f=facing(b);HB[side]=fr;b.hornBr=HB;(b.stier.hornBroken||(b.stier.hornBroken={}))[side]=fr;b.hornBreaks=(b.hornBreaks||0)+1;
 if(b.P.gore0==null)b.P.gore0=b.P.gore;b.P.gore=b.P.gore0*(1-.18*Object.values(HB).filter(v=>v<1).length);const other=side==='l'?'r':'l';if(b.lead===side&&(HB[other]??1)>=1)b.lead=other;
 const nt=near?hornTip(b):tip;hurt(b,'kopf',rnd(4,8),'blunt',null);b.bleed.kopf=(b.bleed.kopf||0)+.5;b.morale-=12;b.hornBlood=1;
 const col=b.stier.appearance.colors,len=Math.max(4,Math.hypot(tip.x-nt.x,tip.y-nt.y)+2);
 (b.hornBits||(b.hornBits=[])).push({x:tip.x,y:b.y+3,z:Math.max(4,b.y-tip.y),vx:-f*rnd(25,60)*(how==='spear'?-.4:1),vy:rnd(-20,20),vz:rnd(40,90),ang:Math.atan2(tip.y-nt.y,tip.x-nt.x),av:rnd(-12,12),len,col:col.horn,tip:col.hornTip,t:0});
 if(b.hornBits.length>4)b.hornBits.shift();spray(b,nt.x,b.y,Math.max(4,b.y-nt.y),10,null);sand(b,nt.x,b.y,4,0,.8);C.expr(fig,'toss',S.battle.time);
 const H=(side==='l'?'left':'right')+' horn';
 log({wall:'There is a crack like a pot dropped on stone. '+b.g.name+' leaves part of its '+H+' in the wall.',pin:b.g.name+"'s "+H+' hits the wall beside the man and snaps. The wall is unimpressed. So, briefly, is the bull.',
  shield:b.g.name+"'s "+H+' snaps on the shield boss and spins off into the sand. The shield maker will hear about this.',spear:'The spear point glances off '+b.g.name+"'s "+H+' and the horn breaks. Both parties look surprised.',
  editor:b.g.name+' now has one horn fewer than it would like.'}[how]||b.g.name+' breaks its '+H+'.');
 if(how==='wall'||how==='shield'||how==='spear')K.shot?.('hornSnap',b,act(b.targetId)||null,{how,side});// ST7d
 return true;}
K.hornBreak=hornBreak;K.hornMend=b=>{b.fig.hornBr=null;b.hornBr=null;delete b.stier.hornBroken;if(b.P.gore0!=null)b.P.gore=b.P.gore0;b.hornBits=[];};
function stepBits(b,dt){for(const p of b.hornBits){p.t+=dt;if(p.z>0||p.vz>0){p.vz-=420*dt;p.z=Math.max(0,p.z+p.vz*dt);p.x+=p.vx*dt;p.y+=p.vy*dt;p.ang+=p.av*dt;
  if(p.z===0){p.vz=p.vz<-60?-p.vz*.25:0;p.vx*=.4;p.vy*=.4;p.av*=.3;}}}}
function drawBits(ctx,b){for(const p of b.hornBits){const c=Math.cos(p.ang),s=Math.sin(p.ang),n=Math.max(3,Math.round(p.len));
 for(let i=0;i<n;i++){const k=i/(n-1);ctx.fillStyle=k>.65?p.tip:p.col;const w=k<.45?2:1;ctx.fillRect(Math.round(p.x+c*(i-n*.3)),Math.round(p.y-p.z+s*(i-n*.3)),w,w);}
 ctx.fillStyle='#e6d6b0';ctx.fillRect(Math.round(p.x-c*n*.3),Math.round(p.y-p.z-s*n*.3),2,2);}}
// Quetschen: 0 Stoß an die Mauer (0,16 s), 1 drücken und mahlen (1,1–1,7 s nach Wildheit), 2 ablassen (Kopf hoch, 0,4 s)
function startPin(b,V,sf){const f=facing(b),P=b.P,fig=b.fig,r=V.r||12,part=impactPart(b,V);contact('ram',b,V,part);
 const dmg=P.ram*(.35+.65*sf)*.5*K.OPT.wucht*rnd(.85,1.15),from=poseNow(V);wehrEnd(V);delete V.bwArms;const fo=b.pinOut;b.pinOut=null;
 state(b,'pin');b.pins=(b.pins||0)+1;b.targetId=V.id;b.pinT=rnd(1.1,1.7)*(.8+.4*P.wild);b.pinHit=0;fig.v=0;C.go(fig,null);b.ty=null;C.head(fig,'low');b.hl0=fig.hl||0;b.px0=b.x;
 const wx=(f>0?BX[1]:BX[0])-f*Math.max(2,r*.25);b.pinDx=wx-V.x;V.a=f>0?Math.PI:0;V.pendingStrike=null;V.wind=0;V.block=false;V.kx=V.ky=0;
 V.bw={kind:'pinned',by:b.id,t:0,x0:V.x,y0:V.y,wx,out:fo,from,fa:V.a};b.pinHorn=b.hornForce==='pin'||Math.random()<hornP(b,'pin');if(b.hornForce==='pin')b.hornForce=null;pinStep(V,V.bw,b,0);// Haltung gleich im selben Bild (kein Bild ohne Haltung)
 K.shot?.('wallPin',b,V,{part});// ST7d: Nahaufnahme an die Wand drücken, Zeitlupe gleichzeitig mit der Arena (dist/stier-shots-wand.js); vor dem Treffer, damit ein Rippenbruch schon beim Stoß zu sehen ist
 strike(b,V,'ram',dmg,part);
 log(b.g.name+' catches '+V.g.name+' with his back to the wall and does not stop. There is nowhere to fly to, so he stays where he is, between a skull and a wall.');}
function pin(b,dt,t){const fig=b.fig,P=b.P,V=act(b.targetId),c=b.clock,f=facing(b),X=xb(b);if(b.phase<2)halt(b);
 const w=V?.bw,ok=!!(V&&!V.g.dead&&w&&w.kind==='pinned'&&w.by===b.id&&!w.release);
 if(b.phase<2&&!ok){b.phase=2;b.pc=c;b.hlP=fig.hl||0;}
 if(b.phase===0){const k=ease(c/.16);b.x=cl(b.px0+b.pinDx*k,X[0],X[1]);b.hlOver=lerp(b.hl0,.62,k);if(c>=.16){b.phase=1;b.pc=c;}return;}
 if(b.phase===1){const u=c-b.pc,gr=Math.sin(u*7.5);b.hlOver=.62+.12*gr;b.jerk=.12*Math.max(0,gr);
  // Stirn bleibt am Mann: kleine Korrektur des Orts (die Hufe schieben im Sand), höchstens 25 Bildpunkte je Sekunde
  const gap=(V.x-f*(V.r||12)*.45-brow(b).x);b.x=cl(b.x+cl(gap,-25*dt,25*dt),X[0],X[1]);
  if(Math.random()<dt*10){const h=toWorld(b,-P.SH.L*.5,0);sand(b,h.x,b.y+1,1,-f*50,.6);}
  if(b.pinHorn&&u>.12){b.pinHorn=false;hornBreak(b,'pin');}
  if(u>(b.pinHit+1)*.5&&u<b.pinT-.2){b.pinHit++;strike(b,V,'ram',P.ram*.09*K.OPT.wucht*rnd(.8,1.2),b.pinHit%2?'belly':'chest');if(b.pinHit===1)C.expr(fig,'snort',t);}
  if(u>=b.pinT){w.release=1;b.phase=2;b.pc=c;b.hlP=fig.hl||0;log(b.g.name+' lets go of '+V.g.name+' and backs its head out of him, like a man taking his foot off a beetle.');}
  return;}
 // Nachbesserung ST3c3 (14.12.2026): nach dem Ablassen tritt er im Schritt rückwärts, bis vor der Stirn Platz für den Mann ist (rund eine Körperlänge),
 // sonst kippt der Mann unter das Rind (Bild für Bild gesehen); an einer Mauer hinter ihm oder nach 2,2 s hört er auf
 const e=ease((c-b.pc)/.4);b.hlOver=lerp(b.hlP??.62,0,e);b.jerk=0;
 const need=V?PIN_ROOM:0,back=!!V&&Math.abs(V.x-brow(b).x)<need&&room(b,-f)>18&&c-b.pc<2.2;
 if(back){C.back(fig,1);C.go(fig,'walk');b.ty=null;}else{C.back(fig,0);C.go(fig,null);b.ty=null;}
 if(e>=1&&!back&&(fig.v||0)<4){b.hlOver=null;C.head(fig,'up');state(b,'approach');b.cool=rnd(.5,.9);b.threatDone=true;}}
const PIN_ROOM=104;// Platz vor der Stirn, damit der Mann der Länge nach umkippen kann (Bildpunkte, Vorschlag)
// Bewegung des Manns: Rücken an der Mauer, beide Hände an der Stirn des Stiers (stemmt sich dagegen), zittert, geht langsam in die Knie;
// nach dem Ablassen sackt er an der Wand herunter (in die Knie, Arme sinken), dann kippt er um oder stemmt sich an der Mauer hoch
function pinStep(V,w,B,dt){const t=w.t,tr=Math.sin((t+(V.seed||0))*29)*.5+Math.sin((t+(V.seed||0))*13)*.3;V.a=w.fa;V.y=w.y0+(B&&Math.abs(B.y-w.y0)<1?.02:0);// gleiche Tiefe: der Mann wird nach dem Stier gezeichnet (Nachbesserung ST3c3, Ebenen siehe pairOf)
 if(w.release&&w.r0==null){w.r0=t;w.p0={...(V.practiceResponse||{})};w.a0=V.bwArms?{main:{...V.bwArms.main},off:{...V.bwArms.off},angle:V.bwArms.angle,lean:V.bwArms.lean}:null;
  w.out=w.out||(V.down||!(V.g.body.chest?.hp>0)||(M.health?.(V.g)??100)<45||Math.random()<.45?'lie':'rise');}
 if(w.r0==null){const k=ease(t/.16);V.x=lerp(w.x0,w.wx,k);V.kneeTimer=0;// zwischen Stirn und Mauer gehalten: er kann nicht in die Knie, bis der Stier ablässt
const jolt=Math.sin(cl(t/.3,0,1)*Math.PI),sag=cl((t-.3)/1.6,0,1);
  pose(V,{lean:-1.5-2.3*k-1.2*jolt,duck:.8+1.2*sag+.25*tr,headX:-2.2*k-1*jolt,headY:.4,knee:.08+.16*sag,tilt:tr*.012});
  const bw=brow(B),h=loc(V,bw.x,bw.y),hx=cl(h.x,6,21),hy=cl(h.y,-54,-28);arms(V,{main:{x:hx,y:hy-3},off:{x:hx-2.5,y:hy+3},angle:.25,lean:-1},ease(t/.2));
  V.cool=Math.max(V.cool||0,.3);return true;}
 const u=t-w.r0,k=ease(cl(u/.8,0,1)),q=w.p0,A=w.a0;V.x=w.wx;
 const frei=!B||B.mode!=='pin'||Math.abs(brow(B).x-V.x)>=PIN_ROOM-6;// sitzt an der Mauer, bis der Stier zurückgetreten ist (höchstens 2,6 s)
 if(u<.8||w.out==='lie'&&(u<.95||!frei&&u<2.6)){pose(V,{lean:lerp(q.lean??-3.8,-2.2,k),duck:lerp(q.duck??2,3.6,k),headX:lerp(q.headX??-2.2,-.6,k),headY:lerp(q.headY??.4,1.4,k),knee:lerp(q.knee??.24,1,k),tilt:lerp(q.tilt||0,.04,k)});
  if(A)arms(V,{main:mixP(A.main,{x:7,y:-26},k),off:mixP(A.off,{x:3,y:-24},k),angle:lerp(A.angle,.9,k),lean:lerp(A.lean,0,k)},1);V.cool=Math.max(V.cool||0,.3);return true;}
 if(w.out==='lie'){wehrEnd(V);delete V.bwArms;if(!V.g.dead&&!V.down){M.knockdown(V,'Crushed against the wall by '+B.g.name,3);V.fallSide=1;}
  log(V.g.name+' slides down the wall, sits for a moment as if waiting for something, and then tips over sideways.');return true;}
 const r=ease(cl((u-.8)/.6,0,1));pose(V,{lean:lerp(-2.2,0,r),duck:lerp(3.6,0,r),headX:lerp(-.6,0,r),headY:lerp(1.4,0,r),knee:lerp(1,0,r),tilt:lerp(.04,0,r)});
 const R=REST(V);arms(V,{main:mixP({x:7,y:-26},R.main,r),off:mixP({x:3,y:-24},R.off,r),angle:lerp(.9,R.angle,r),lean:0},1);
 if(r>=1){wehrEnd(V);V.cool=Math.min(V.cool||0,.3);log(V.g.name+' pushes himself back up the wall with both hands. He has learned something about walls.');}return true;}
// ---------------------------------------------------------------- Kopf zerstampfen (ST3d1, Wunsch Thomas 30.11.2026)
// Schwerste Form des Nachsetzens: Der Stier steht über dem Liegenden, dessen Kopf vor seiner Brust liegt, starrt hinunter und schnaubt (Gewicht auf der
// Hinterhand), steigt vorn hoch (Hinterhand knickt ein und schiebt, Hinterhufe bleiben stehen, Vorderbeine angewinkelt, Kopf hoch, Schwanz schlägt;
// nie senkrecht), kommt mit beiden Vorderhufen zugleich genau auf den Kopf herunter (gemessen wie Horn und Stirn), drückt nach (Hufe mahlen) und stampft
// je nach Wildheit noch ein- oder zweimal; dann gehen die Hufe zurück, er schüttelt den Kopf. Der Mann sieht ihn steigen: Arme vor das Gesicht, Kopf weg,
// oder er rollt sich im letzten Augenblick weg (dann treffen die Hufe Schulter, Brust oder nur den Sand). Getroffen: Kopf in den Sand gedrückt, Arme und
// Beine zucken und erschlaffen (tot, Kopf zerquetscht) oder er bleibt benommen liegen (Helm hält). Helm entscheidet über die Wege des Spiels (Tod,
// Kopfwunde über M.hit, Schädelbruch über M.skullBlow). Chance je Nachsetzen nach Wildheit und Kraft (Vorschlag: Spanischer Kampfstier rund jedes fünfte),
// Regler „Zerstampfen“ (K.OPT.stampf 0–3), Notausschalter ?stierStampf=0. Steigen über den Anschluss a.rear in stier.js. Nahaufnahme ST3d2
// (K.shot('stamp',…) im Bild des Aufpralls, gesetzt vom Kampf-Editor; dist/stier-shots.js).
const ST={set:.7,rise:.75,rise2:.5,top:.12,fall:.2,press:.8,back:.5,top1:.9,top2:.72,dx:6};K.ST=ST;
const STAMP_KILL={none:.85,leather:.6,medium:.35,metal:.12};K.STAMP_KILL=STAMP_KILL;
function helmMat(V){try{for(const i of M.armorItems(V.g)||[])if(M.definition(i)?.parts?.includes('head'))return ['leather','medium'].includes(i.material)?i.material:'metal';}catch{}return 'none';}
K.helmMat=helmMat;
function stampP(b,V){if(!K.OPT.stampf||!human(V)||V.g.body.head?.missing)return 0;const P=b.P,s=b.stier.stats;return cl(.2*K.OPT.stampf*cl(Math.pow(P.wild/.85,2),0,1.6)*(.8+.2*(s.kraft||50)/50),0,.95);}
function stampTry(b,V){const fo=/^stamp/.test(K.forceOut||'')&&b.team===0?K.forceOut:null;if(fo){K.forceOut=null;return {force:fo};}return Math.random()<stampP(b,V)?{}:null;}
// Wo die Vorderhufe im Stand stehen (Mitte beider Hufe, Einheiten vor dem Ort des Rinds), einmal je Tier
function hoofStand(b){if(b.hoofX!=null)return b.hoofX;const a=C.actor(b.stier,'stand');a.SH=b.P.SH;C.step(a,0,0);const R=C.rig(a,0);return b.hoofX=(R.legs[1].fx+R.legs[3].fx)/2;}
function hoofMid(b){const R=b.fig._R;if(!R)return {x:b.x,y:b.y};const u=uOf(b),x=(R.legs[1].fx+R.legs[3].fx)/2,y=(R.legs[1].fy+R.legs[3].fy)/2,w=toWorld(b,x,0);return {x:w.x,y:b.y+y*u};}
K.hoofMid=hoofMid;
const headDir=V=>{const h=groundPoint(V,'head'),c=groundPoint(V,'chest');return h.x>=c.x?1:-1;};
// Platz: über dem Liegenden, Blick in die Richtung, in die sein Kopf zeigt, die Vorderhufe ST.dx Einheiten hinter dem Kopf
function stampSpot(b,V){const h=groundPoint(V,'head'),f=headDir(V),u=uOf(b),X=xb(b);return {x:cl(h.x-f*(hoofStand(b)+ST.dx)*u,X[0],X[1]),y:cl(V.y+8,BY[0],BY[1]),f,h};}// knapp vor ihm in der Tiefe (das Rind wird über ihm gezeichnet)
function stampRoll(V){if(V.down||!K.OPT.boden)return false;const st=V.g.stats;return Math.random()<cl(.1+((st.agility||48)-40)*.006+((st.reflex||48)-48)*.004,.04,.45);}
function stampStart(b,V){const s=b.stamp,P=b.P,fo=s.force;s.on=true;s.n=0;s.N=fo==='stampRoll'?1:2+(Math.random()<P.wild*.6?1:0);s.k='set';s.t=0;s.helm=helmMat(V);s.out=null;
 s.roll=fo==='stampRoll'||!fo&&stampRoll(V);b.stamps=(b.stamps||0)+1;halt(b);C.head(b.fig,'low');C.expr(b.fig,'snort',S.battle.time);
 if(!V.down&&V.fallTimer>0){V.fallTimer=Math.max(V.fallTimer,(V.riseDuration||1.25)+2.4);V.fallDuration=Math.max(V.fallDuration||0,V.fallTimer);}// wer unter dem steigenden Stier liegt, kommt nicht mehr hoch
 V.stp={k:'see',t:0,by:b.id,press:0};log(b.g.name+' stands over '+V.g.name+' and looks down at his head for a long moment. Cattle do not have a word for mercy. Or for anything.');}
function stampEnd(b,V){const s=b.stamp;b.stamp=null;b.rear=b.rearReach=b.rearLunge=b.rearLook=0;b.rearDx=b.rearDy=0;C.head(b.fig,'up');C.expr(b.fig,'toss',S.battle.time);
 if(V?.stp&&V.stp.k==='see')V.stp.k='end';b.gorePart=null;b.phase=2;b.pc=b.clock;b.ticks=Math.max(b.ticks,9);}
// Ziel nehmen: Abstand der Vorderhufe (jetzt) zum Kopf; beim zweiten Stampfen stehen die Hufe schon auf dem alten Ziel
function stampAim(b,V,again){const s=b.stamp,u=uOf(b),f=facing(b),H=V.g.body.head?.missing?groundPoint(V,'neck'):groundPoint(V,'head'),m=hoofMid(b),dx0=again?b.rearDx:0,dy0=again?b.rearDy:0;
 s.dx=cl(dx0+(H.x-m.x)*f/u,1,16);s.dy=cl(dy0+(m.y-H.y)/u,0,20);s.aim={x:H.x,y:H.y};s.dx0=again?dx0:s.dx;s.dy0=again?dy0:s.dy;b.rearDx=s.dx0;b.rearDy=s.dy0;}
function stampRun(b,V,dt){const s=b.stamp,fig=b.fig,P=b.P,u=uOf(b),f=facing(b),t=S.battle.time;s.t+=dt;halt(b);
 const top=s.n?ST.top2:ST.top1,riseT=s.n?ST.rise2:ST.rise;
 if(s.k==='set'){b.rearLook=ease(s.t/.3);if(s.t>=ST.set){s.k='rise';s.t=0;C.head(fig,'up');C.expr(fig,'snort',t);
   stampAim(b,V,0);
   if(V.stp)V.stp.k='see';}}
 else if(s.k==='rise'){const k=ease(s.t/riseT);b.rear=top*k;b.rearLook=s.n?1-k:0;b.rearLunge=s.n?3*(1-k):0;if(s.n===0)b.rearReach=0;else{b.rearDx=lerp(s.dx0,s.dx,k);b.rearDy=lerp(s.dy0,s.dy,k);}
  if(s.t>riseT*.4&&Math.random()<dt*20){const w=toWorld(b,-P.SH.L*.5,0);sand(b,w.x,b.y+1,1,-f*30,.8);}// die Hinterhand schiebt
  if(s.roll&&s.t>=riseT*.6&&V.stp&&V.stp.k==='see'&&!V.g.dead){V.stp.k='roll';V.stp.t=0;}// rollt sich im letzten Augenblick weg
  if(s.t>=riseT){s.k='top';s.t=0;}}
 else if(s.k==='top'){if(s.t>=ST.top){s.k='fall';s.t=0;s.r0=b.rear;s.q0=b.rearReach;}}
 else if(s.k==='fall'){const k=cl(s.t/ST.fall,0,1);b.rear=s.r0*(1-k*k);b.rearReach=lerp(s.q0,1,Math.min(1,k*1.4));b.rearLunge=3*k;b.rearLook=k;
  if(s.t>=ST.fall){b.rear=0;b.rearReach=1;s.k='press';s.t=0;s.n++;stampHit(b,V);}}
 else if(s.k==='press'){const k=s.t;b.rear=0;b.rearReach=1;b.rearLunge=3;b.rearLook=1;b.rearDx=s.dx+(s.hit==='sand'?0:Math.sin(k*15)*.7*Math.min(1,k*3));// mahlen
  if(s.hit==='sand')b.rearDy=Math.max(0,s.dy-s.t*40);else if(V.g.body.head?.missing)b.rearDy=s.dy*(1-.3*ease(s.t/.25));// Kopf zerquetscht: die Hufe sinken in den Brei
  if(V.stp)V.stp.press=s.hit==='head'?Math.min(1,.6+k):0;
  if(Math.random()<dt*14){const m=hoofMid(b);sand(b,m.x,m.y+2,1,rnd(-30,30),.5);}
  if(s.t>=ST.press+(s.n===1?.2:0)){const more=s.n<s.N&&!s.roll&&s.hit!=='sand'&&(!V.g.dead||Math.random()<.5)&&b.energy>8;
   if(more){s.k='rise';s.t=0;C.head(fig,'up');C.expr(fig,'snort',t);stampAim(b,V,1);}else{s.k='back';s.t=0;if(V.stp)V.stp.press=0;}}}
 else if(s.k==='back'){const k=ease(s.t/ST.back);b.rearReach=1-k;b.rearLunge=3*(1-k);b.rearLook=1-k;if(V.stp)V.stp.press=0;if(s.t>=ST.back)stampEnd(b,V);}}
// Aufprall: Abstand Huf–Kopf gemessen; liegt der Kopf unter den Hufen, entscheiden Helm und Gewicht (forciert: stampCrush, stampHelm)
function stampHit(b,V){const s=b.stamp,P=b.P,m=hoofMid(b),H=V.g.body.head?.missing?groundPoint(V,'neck'):groundPoint(V,'head'),u=uOf(b),d=Math.hypot(m.x-H.x,m.y-H.y),dead0=V.g.dead,t=S.battle.time;
 const e={kind:'stamp',part:'head',dx:H.x-m.x,dy:H.y-m.y,d,cm:d/(1.14*81/180),t,n:s.n,rolled:!!s.roll};K.contacts.push(e);if(K.contacts.length>200)K.contacts.shift();
 sand(b,m.x,m.y+2,14,0,1.3);b.energy=Math.max(0,b.energy-4);
 if(d>6*u+2){// der Kopf ist nicht mehr unter den Hufen (weggerollt): Schulter, Brust oder nur Sand
  let part=null;for(const p of ['ls','rs','chest']){const q=groundPoint(V,p);if(Math.hypot(m.x-q.x,m.y-q.y)<10*u+6){part=p;break;}}
  s.hit=part?'body':'sand';e.part=part||'sand';s.out=s.out||'roll';b.stampMiss=(b.stampMiss||0)+1;
  if(part&&!dead0){strike(b,V,'hoof',P.hoof*2.2*rnd(.85,1.15),part);bgJolt(V,6);log('The hooves come down on '+V.g.name+"'s "+(part==='chest'?'chest':'shoulder')+'. Not the head. He will count that as luck later, between coughs.');}
  else log('The hooves come down in the sand where '+V.g.name+"'s head was a moment ago. He is not there any more, which is the whole trick.");
  if(V.stp&&V.stp.k!=='roll'){V.stp.k='daze';V.stp.t=0;}return;}
 s.hit='head';b.stampHits=(b.stampHits||0)+1;if(dead0){V.stp&&(V.stp.press=1);return;}
 const fo=s.force,mf=cl(Math.sqrt(P.mass/450),.5,1.4),pk=cl((STAMP_KILL[s.helm]??.85)*mf*(s.n>1?.6:1),0,.97);
 const kill=fo==='stampCrush'?s.n===1:fo==='stampHelm'?false:Math.random()<pk;
 K.shot?.('stamp',b,V,{kill,helm:s.helm,n:s.n});
 if(kill){const h=V.g.body.head;if(h){h.hp=0;h.grade=5;h.injury='Crushed';}V.headCrushed=true;s.out='crush';b.crushed=(b.crushed||0)+1;
  V.stp={k:'hit',t:0,by:b.id,press:1,dead:true};M.death(V,'Head stamped flat by '+b.g.name,b);b.kills++;if(h)h.missing=true;stampPulp(b,V,H,s.helm);
  log(s.helm==='none'?'Both front hooves, the whole front half of '+b.g.name+', on one head. The head loses.':s.helm==='metal'?'The helmet folds like a tin cup. So does the rest.':'The '+(s.helm==='leather'?'leather cap':'helmet')+' was a gesture. Nothing more.');}
 else{const dmg=P.hoof*(s.helm==='none'?1.6:s.helm==='leather'?1.3:1)*rnd(.85,1.15);strike(b,V,'hoof',dmg,'head');try{M.skullBlow?.(b,V,{id:'bull-hoof',name:'Hooves',bladed:false},dmg*3,{lying:true});}catch{}
  s.out=s.out||'helm';if(!V.g.dead){V.stp={k:'hit',t:0,by:b.id,press:1,daze:true};if(!(V.fallTimer>0)&&!V.down)M.knockdown?.(V,'Stunned under the hooves',4.5);else if(V.fallTimer>0){V.fallTimer=Math.max(V.fallTimer,(V.riseDuration||1.25)+3.2);V.fallDuration=Math.max(V.fallDuration||0,V.fallTimer);}
   log(s.n>1?'Again. The '+(s.helm==='none'?'skull':'helmet')+' holds again, for reasons nobody will ever understand.':s.helm==='none'?V.g.name+' takes both hooves to the head and is, against all odds, still in it. Somewhat.':'The helmet caves in and holds. '+V.g.name+' lies there, ringing like a bell nobody wants to hear.');}
  else{V.stp={k:'hit',t:0,by:b.id,press:1,dead:true};s.out='crush';b.kills++;}}}
// Kopf zerquetscht in der Arena: der Kopf fehlt an der Figur (Weg des Spiels für fehlende Teile), an seiner Stelle Knochenbrei, Helmstücke, Blut (wie beim Bären)
const PULP_B=['#e3b3ab','#cf8f88','#b86c68','#f0cbc0'],PULP_K=['#f1e6c8','#cbb48c','#b0443a','#e8dcc0'],HELM_K={leather:['#6b4a2c','#4a3220'],medium:['#8a8676','#5c5a50'],metal:['#9aa0a2','#5d6468']};
function stampPulp(b,V,H,helm){const bt=S.battle,A=V.g.appearance||{},hx=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:null,skin=hx(A.skin)||'#c19169',hair=hx(A.hair)||'#443025',bits=[];
 for(let i=0;i<34;i++){const an=rnd(0,TAU),r=i<12?rnd(0,5):rnd(3,12);const k=i<9?'shard':i<21?'brain':'bone';bits.push({x:Math.cos(an)*r*1.3,y:Math.sin(an)*r*.45,c:k==='shard'?(i%3===2?hair:skin):k==='brain'?PULP_B[i%4]:PULP_K[i%2?0:1],s:k==='brain'?(i%3?1:2):k==='shard'?2:1});}
 if(helm!=='none')for(let i=0;i<4;i++){const an=rnd(0,TAU),r=rnd(2,9);bits.push({x:Math.cos(an)*r*1.3,y:Math.sin(an)*r*.45,c:HELM_K[helm][i%2],s:i?2:3,w:i?3:4});}
 (bt.stampPulp=bt.stampPulp||[]).push({x:H.x,y:H.y+2,bits});for(let i=0;i<8;i++)stain(H.x+rnd(-8,8),H.y+rnd(-2,3),i?rnd(1.5,3.5):6);}
function drawStampPulp(ctx,L){for(const q of L){const x=Math.round(q.x),y=Math.round(q.y),R=(px,py,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x+Math.round(px),y+Math.round(py),w,h);};
 R(-7,-2,14,4,'#4c0f0b');R(-4,-3,8,6,'#4c0f0b');R(-4,-1,8,2,'#7d150e');for(const p of q.bits)R(p.x,p.y,p.w||p.s,p.s,p.c);}}
// Haltung des Mannes (nur Bild, gezeichnet über M.fallFx.pose wie ST3c3b): sieht ihn steigen, Arme vor das Gesicht, Kopf weg; wegrollen; Kopf in den Sand
// gedrückt; zucken und erschlaffen (tot) oder benommen liegen (Arme sinken langsam vom Gesicht)
// ausgelagert in die gemeinsame Gladiator-Datei (B3d3, dist/gladiator-boden.js, GLADI_BODEN.blow); hier nur der Anschluss an den Stier
const stampPose=(V,dt)=>GB.blow(V,dt,{BY,on:by=>!!act(by)?.stamp?.on});
K.stampPose=stampPose;
// ---------------------------------------------------------------- Bild: Skelett rechnen, Ort aus den Hufen übernehmen
function animate(b,dt,t){const fig=b.fig;C.step(fig,dt,t);if(b.hlOver!=null)fig.hl=b.hlOver;fig.jerk=b.jerk||0;fig.kick=b.kick||0;fig.kickLeg=b.kickLeg??2;fig.rear=b.rear||0;fig.rearReach=b.rearReach||0;fig.rearDx=b.rearDx||0;fig.rearLunge=b.rearLunge||0;fig.rearDy=b.rearDy||0;fig.rearLook=b.rearLook||0;if(b.swH&&!fig.turn)fig.thH=fig.th+b.swH;
 if(b.mode==='blown'||b.energy<20)fig.ex=Math.max(fig.ex||0,b.mode==='blown'?1:.6);// pumpende Flanken, offene Nüstern
 fig._R=C.rig(fig,t);
 const u=uOf(b),dx=(fig.ox-b.lox)*u,dz=(fig.oz-b.loz)*u*C.DK;b.lox=fig.ox;b.loz=fig.oz;const X=xb(b);
 if(!b.g.dead||dx||dz){b.x=cl(b.x+dx,X[0],X[1]);b.y=cl(b.y+dz,b.exitY??BY[0],BY[1]);
  // quer nachlenken: nur im Lauf, im Schritt bis zur Hälfte des Wegs, im vollen Galopp nur ein Achtel
  const v=fig.v||0;if(b.ty!=null&&v>1&&!fig.turn){const vp=v*u,lat=vp*lerp(.55,.12,cl(v/(380*b.P.pc),0,1))*(b.latF||1);b.y=cl(b.y+cl(b.ty-b.y,-lat*dt,lat*dt),BY[0],BY[1]);}}
 const way=Math.hypot(dx,dz);b.velocity=b.moveSpeed=dt>0?way/dt:0;b.a=facing(b)>0?0:Math.PI;b.face=facing(b);b.hornBlood=Math.max(0,(b.hornBlood||0)-dt*.003);}
K.stepBull=stepBull;

// ---------------------------------------------------------------- Am Boden und Flucht (ST3c3b)
// Am Boden (Fahrplan „Bewegungen der Gladiatoren“: schützt Kopf und Bauch, rollt sich weg, wird vom Horn noch einmal angehoben oder unter den Hufen gestoßen,
// kriecht weg). Nur Bild, keine neue Regel: Wann er liegt, wie lange und ob ihn Horn oder Huf treffen, entscheidet der Kampfkern wie bisher. Der Liegende
// zieht die Knie an und nimmt die Arme über den Kopf, wenn der Stier über ihm ist oder auf ihn zuläuft; solange der Stier zum Nachsetzen erst herankommt,
// rollt er sich mit Glück (Gewandtheit, Willenskraft) quer aus der Bahn; ist der Stier fort, schiebt er sich weg (auf dem Rücken mit den Fersen, auf dem Bauch
// auf den Ellbogen), immer in Richtung seines Kopfes und nur, wenn der vom Stier weg zeigt. Hände und Füße, die schieben, stehen dabei fest im Sand.
// Gezeichnet über den Anschluss des Spiels für Sturz und Liegen (M.fallFx.pose, Schlüsselbilder wie sturz-fx.js; ohne sturz-fx.js nur für diese Figuren),
// vor dem Aufstehen kehrt die Haltung weich ins Liegen des Spiels zurück. Notausschalter ?stierBoden=0.
// Flucht: Ein verwundeter oder entmutigter Stier sucht den Ausgang (Tor oben in der Mitte der Arena), wartet davor, bis es aufgeht, und trottet hinaus
// (a.fled: aus dem Kampf). Chance nach Moral, Gesundheit, Mut und Wildheit (Vorschlag): Kampfrinder fast nie, Ochsen und zahme Rassen bald. ?stierFlucht=0.
// Haltungen, Rolle, Kriechen und Zeichnen ausgelagert in die gemeinsame Gladiator-Datei (B3d3, dist/gladiator-boden.js), hier nur die Entscheidung des Liegenden am Stier
const GATE={x:520},GB=window.GLADI_BODEN;
const {lie:bgLie,X:bgX,side:bgSide,head:bgHead}=GB,BG_CYC=GB.CYC;
function bgLying(V){if(!human(V)||V.g.dead||V.horn||V.fly||V.bw||V.gutLie||V.gut&&V.down||V.state==='crawl'||V.draggedBy||V.grabbedBy)return false;
 if(V.down||V.state==='fallen'&&!(V.fallTimer>0))return true;const r=V.riseDuration||1.25;return (V.fallTimer||0)>r&&((V.fallDuration||2.1)-V.fallTimer)>.35;}
const bgLeft=V=>V.down||!(V.fallTimer>0)?99:V.fallTimer-(V.riseDuration||1.25);
function bgThreat(V){let best=null;for(const B of S.battle.actors){if(!B.stier||B.g.dead||B.fled||B.fleeing)continue;const f=facing(B),ahead=(V.x-B.x)*f,dy=Math.abs(V.y-B.y),d=dist(B,V);
  let lv=0,kind='';if(B.mode==='gore'&&B.targetId===V.id){lv=B.phase>=1||d<B.PR.down[0]*uOf(B)*1.6?3:d<220?2:0;kind='gore';}
  else if(B.mode==='charge'&&ahead>-10&&ahead<240&&dy<45){lv=ahead<150?3:2;kind='run';}
  else if(d<105&&ahead>0&&B.mode!=='space'){lv=1;kind='near';}
  if(lv&&(!best||lv>best.lv))best={B,lv,kind,d};}return best;}
function bgJolt(V,a){if(V&&K.OPT.boden&&V.bgP)V.bgJ={t:0,a};}
K.bgJolt=bgJolt;
// Stelle am Liegenden in seiner jetzigen Haltung (ST3c3b): Beine und Arme folgen Füßen und Händen, damit das Horn beim Nachsetzen genau dort trifft
const bgPoint=GB.point;K.bgStats={};
function bodenStep(V,dt){if(V.stier)return;if(V.stp){stampPose(V,dt);return;}const on=K.OPT.boden&&bgLying(V),G=V.bg;
 if(!on){if(G){delete V.bg;delete V.bgP;V._bgOn=false;}return;}
 const g=V.bg||(V.bg={kind:'none',t:0,from:null,fk:1,cyc:0,rolls:0,ep:S.battle.time,crawlTry:null,rollTry:{},d:bgSide(V),moved:0,tr:0});
 if(g.d!==bgSide(V)){g.d=bgSide(V);g.kind='none';g.from=null;}// anders hingefallen: neu ansetzen
 const d=g.d,th=bgThreat(V),left=bgLeft(V),st=V.g.stats,awake=!V.down||(V.g.blood??100)>30,fo=K.OPT.bodenOut&&isPuppe(V)?K.OPT.bodenOut:null;
 let want='none';
 if(left<.9||!awake){want='none';}
 else if(th&&th.lv>=3)want='cover';
 else if(th&&th.kind==='gore'&&!V.down&&g.kind!=='crawl'){const key=th.B.id+':'+th.B.charges+':'+th.B.gores;
  if(g.kind==='roll'&&g.cyc<g.rollN)want='roll';
  else{if(g.rollTry[key]==null)g.rollTry[key]=fo==='groundRoll'||fo!=='groundCover'&&fo!=='groundCrawl'&&g.rolls<1&&Math.random()<cl(.18+((st.agility||48)-40)*.008+((st.will??50)-50)*.004,.08,.6);
   want=g.rollTry[key]&&th.d>th.B.PR.down[0]*uOf(th.B)+25?'roll':'cover';}}
 else if(th&&th.lv>=1)want='cover';
 else if(g.kind==='roll'&&g.cyc<g.rollN)want='roll';
 else{// kein Stier nah: wegschieben, wenn der Kopf vom Stier weg zeigt und noch Zeit ist (einmal je Liegen gewürfelt)
  const B=S.battle.actors.find(a=>a.stier&&!a.g.dead&&!a.fled),away=!B||(V.x-B.x)*bgHead(V)>-20,room=bgHead(V)>0?BX[1]-V.x:V.x-BX[0];
  if(g.crawlTry==null&&left>1.5&&(!B||dist(B,V)>120))g.crawlTry=fo==='groundCrawl'||fo!=='groundCover'&&fo!=='groundRoll'&&Math.random()<(V.down?.45:.55)+((st.will??50)-50)*.004;
  if(g.kind==='crawl'&&left>.9+BG_CYC[d<0?'scoot':'crawl']&&room>14&&(V.down?g.moved<60:g.moved<90))want='crawl';
  else if(g.crawlTry&&away&&room>30&&left>1.5&&g.moved<20)want='crawl';}
 if(want!==g.kind){{g.from=g.base||bgLie(d);g.fk=0;g.kind=want;g.t=0;g.cyc=0;g.push=0;if(want!=='none')K.bgStats[want]=(K.bgStats[want]||0)+1;if(want==='roll'){g.rolls++;g.rollN=fo==='groundRoll'?3:2+(Math.random()<.4?1:0);g.ry=Math.sign(V.y-(th?.B.y??V.y))||(V.y<400?1:-1);if(V.y+g.ry*45>BY[1]||V.y+g.ry*45<BY[0])g.ry=-g.ry;g.rx=th?Math.sign(V.x-th.B.x)||1:0;}}}
 GB.run(V,dt,{left,th:!!th,BX,BY});}
// Welt-Ort der Glieder (für Tests und Messung): Becken, Hände, Füße
K.bgWorld=GB.world;
const hookFall=GB.hook;
K.bodenStep=bodenStep;

// Flucht des Stiers: zum Tor oben in der Mitte, davor warten (das Tor geht auf, er ist aus dem Kampf), dann schräg hinein ins Dunkel
function fleeP(b){if(!K.OPT.flucht||b.fled||b.fleeing)return 0;const P=b.P,h=K.health(b)/100,lim=(1-P.mut)*(1.15-.6*P.wild);
 const fear=cl((60-b.morale)/60,0,1)*.7+cl((.45-h)/.45,0,1)*.6;return cl(fear*lim*1.3*K.OPT.flucht-.04,0,.85);}
K.fleeP=fleeP;
function startFlee(b,forced){b.fleeing=true;b.latF=1.7;// auf der Flucht schräg zum Tor (stärker quer als im Angriff, der fast gerade läuft)
 b.flees=(b.flees||0)+1;b.victim=null;state(b,'flee');b.phase=0;C.head(b.fig,'up');b.fleeForced=!!forced;
 log(b.g.name+' has had enough. It turns its back on the crowd and trots towards the gate, which is exactly what the crowd paid not to see.');}
K.startFlee=startFlee;// ST4d: der Verlierer im Kampf Stier gegen Stier flieht (stier-stiere.js)
function flee(b,dt,t){const fig=b.fig,G={x:GATE.x,y:BY[0]},X=xb(b);
 // erst an die Mauer neben dem Tor (seitlich nachlenken braucht Weg), dann an der Mauer entlang bis vor das Tor
 if(b.phase===0){b.fs??=b.x<G.x?-1:1;const sx=cl(G.x+b.fs*170,X[0],X[1]);drive(b,sx,G.y,b.energy>25&&Math.abs(sx-b.x)>150?'gallop':'trot',false);
  if(Math.abs(sx-b.x)<30&&!fig.turn||b.clock>9){b.phase=3;}}
 else if(b.phase===3){const sx=G.x+b.fs*80;if(Math.abs(sx-b.x)<14&&!fig.turn){halt(b);if((fig.v||0)<3){b.phase=1;b.pc=b.clock;}}else drive(b,sx,G.y,'walk',true);if(b.clock>16){b.phase=1;b.pc=b.clock;}}
 else if(b.phase===1){halt(b);C.head(fig,'up');if(b.clock-b.pc>.3&&!b.fled){b.fled=true;C.expr(fig,'snort',t);log('The gate creaks open. '+b.g.name+' does not look back. Neither, it turns out, does anyone in the stands.');}
  if(b.clock-b.pc>1.1&&(fig.v||0)<2){b.phase=2;b.pc=b.clock;b.exitY=BY[0]-80;}}
 else{drive(b,G.x-b.fs*200,BY[0]-70,'walk',true);b.fade=Math.max(b.fade||0,cl((BY[0]-15-b.y)/45,0,1),cl((b.clock-b.pc-.4)/2.1,0,1));if(b.fade>=1){b.gone=true;halt(b);}}}// schräg zum Tor hinauf, im Dunkel des Tors ausgeblendet

// ---------------------------------------------------------------- Zeichnen in der Arena (über M.drawRex)
// Wunden über das Bild des Rinds gemalt: an der Stelle im Skelett (dreht und läuft mit), dunkler Kern, rote Ränder, Blut läuft mit der Zeit nach unten.
function drawWounds(ctx,b,R,px,py){const u=uOf(b),th=R.th,c=Math.cos(th),s=Math.sin(th),now=S.battle?.time||0;
 for(const w of b.wounds){if((w.part==='vl'||w.part==='hl')&&Math.abs(c)<.3)continue;const [ax,ay]=anchor(R,w.part),x=ax+w.u,y=ay+w.v,X=Math.round(px+c*x*u),Y=Math.round(py+(y+C.DK*s*x)*u);
  const n=Math.max(1,Math.round(w.size*u*.55)),h=Math.max(1,Math.round(n*(w.kind==='cut'?.4:.7)));
  ctx.fillStyle='#5a0c08';ctx.fillRect(X-Math.floor(n/2),Y-Math.floor(h/2),n,h);ctx.fillStyle='#9a1a12';ctx.fillRect(X-Math.floor(n/2),Y-Math.floor(h/2)-1,n,1);
  const run=Math.min(8,Math.round((now-w.t)*1.5*w.size/3+1)),q=(w.seed%3)-1;ctx.fillStyle='#7a120c';ctx.fillRect(X+q,Y+Math.ceil(h/2),1,Math.round(run*u*.6));}}
const baseDraw=M.drawRex;
M.drawRex=function(ctx,a){if(!a?.stier)return baseDraw?.apply(this,arguments);const px=Math.round(a.x-facing(a)*(K.stopPx?.(a)||0)),py=Math.round(a.y),t=S.battle?.time||0;
 if(a.pool&&a.pool.r>1){ctx.fillStyle='#4c0f0b';ctx.beginPath();ctx.ellipse(px,py+2,a.pool.r*1.4,a.pool.r*.3,0,0,TAU);ctx.fill();}
 if(S.battle?.stampPulp&&S.battle.actors.find(x=>x.stier)===a)drawStampPulp(ctx,S.battle.stampPulp);// ST3d1
 const t0=performance.now();const R=C.draw(ctx,a.fig,px,py,K.SCALE,1,{time:t});a.fig._R=R||a.fig._R;if(R&&a.wounds.length)drawWounds(ctx,a,R,px,py);K.drawMs=(K.drawMs||0)*.95+(performance.now()-t0)*.05;
 if((a.hornBlood||0)>.08&&!a.g.dead){const h=hornTip(a),f=facing(a),n=a.hornBlood>.5?3:2;h.x+=px-Math.round(a.x);ctx.fillStyle='#6e120c';for(let i=0;i<n;i++)ctx.fillRect(Math.round(h.x-f*(i*2+1)),Math.round(h.y+i*.6),2,1);}
 if(a.bendV||a.stuck.length||a.debris.length)drawShafts(ctx,a);
 if(a.hornBits?.length)drawBits(ctx,a);
 if(a.spray.length){ctx.fillStyle='#8d1c13';for(const p of a.spray)ctx.fillRect(Math.round(p.x),Math.round(p.y-p.z),p.s,p.s);}
 if(a.dust.length)for(const p of a.dust){ctx.fillStyle=p.c;ctx.fillRect(Math.round(p.x),Math.round(p.y-p.z),2,1);}
 if(K.OPT.zeigen&&!a.g.dead){const w=brow(a),f=facing(a);ctx.fillStyle='#f2d36b';ctx.fillRect(Math.round(w.x)-1,Math.round(w.y)-1,3,3);ctx.fillStyle='#f2d36b40';ctx.fillRect(Math.round(Math.min(a.x,a.x+f*300)),Math.round(a.y)-1,300,2);}
 if((a.fled||a.fleeing)&&!a.g.dead&&!a.fade){ctx.fillStyle='#e9d6a2';ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.fillText('flees',a.x,a.y-70*a.P.sz);}};
{const drawBull=M.drawRex;M.drawRex=function(ctx,a){if(!a?.stier||!a.fade&&!a.gone)return drawBull.apply(this,arguments);if(a.gone)return;ctx.save();ctx.globalAlpha=cl(1-a.fade,0,1);try{return drawBull.apply(this,arguments);}finally{ctx.restore();}};}// ST3c3b: ins Dunkel des Tors
// Nachbesserung ST3c3 (14.12.2026, drunter und drüber): Mann und Stier in gleicher Tiefe Kopf an Mann. Der Mann wird dann immer nach dem Stier gezeichnet (y knapp größer).
// An der Mauer (zwischen Stirn und Mauer): an der Stelle des Stiers nur das ferne Horn, dann der Mann, gleich danach der Stier ohne das ferne Horn (Kopf vor der Brust).
// Am Schild: erst der Stier, dann der Mann mit dem Schild vor der Stirn (Kopf und Hörner hinter dem Schild, nichts sticht durch).
{const pairOf=a=>{if(!S.battle||a.fade||a.gone||a.g.dead)return null;for(const V of S.battle.actors){const w=V.bw;if(!w||V.stier||V.g.dead||!(V.y>a.y&&V.y-a.y<1))continue;
   if(w.kind==='pinned'&&w.by===a.id)return {V,m:'pin'};
   if((w.kind==='shield'&&a.targetId===V.id||w.kind==='shove'&&w.by===a.id)&&shieldArea(V)){const d=(V.x-brow(a).x)*facing(a);if(d>-12&&d<40)return {V,m:'shield'};}}return null;},drawPrev=M.drawRex;
 M.drawRex=function(ctx,a){const P=a?.stier&&!a._pinPass?pairOf(a):null;if(P?.m!=='pin')return drawPrev.apply(this,arguments);
  C.draw(ctx,a.fig,Math.round(a.x),Math.round(a.y),K.SCALE,1,{time:S.battle?.time||0,hornMode:'far'});};
 const pa=M.afterActor;M.afterActor=function(ctx,a){pa?.apply(this,arguments);const w=a?.bw;if(!w||a.stier)return;const B=(w.by!=null?act(w.by):null)||S.battle?.actors.find(x=>x.stier&&x.targetId===a.id);if(!B?.stier)return;const P=pairOf(B);if(P?.V!==a)return;
  if(P.m==='pin'){B._pinPass=true;B.fig.hornMode='nofar';try{M.drawRex(ctx,B);}catch(e){}finally{B._pinPass=false;B.fig.hornMode=null;}}
};}

// ST20b (Schlussprüfung, drunter und drüber): Stehen Mann und Stier in gleicher Tiefe Kopf an Mann, entschied bisher die Reihenfolge der Liste: der Kopf lag vor dem
// Mann und sprang im Bild des Treffers dahinter; Riesenhörner lagen ganz vor oder ganz hinter ihm. Jetzt gilt durchgehend: Stier ohne das nahe Horn, Mann, nahes Horn.
// Nur Bild: für das Einsortieren wird V.y einen Augenblick (vom Unterbau bis zum Zeichnen des Stiers) angehoben und sofort zurückgesetzt, nichts davon sieht der Kampfkern.
{const wide=a=>{if(a._hornW==null){const P=C.hornCurve(a.P.SH,a.stier.appearance.horn||1);a._hornW=P[P.length-1][2]*a.P.SH.headS*uOf(a);}return a._hornW;},T_HIT=.2;
 // Paar in gleicher Tiefe: {V, nah: nahes Horn vor dem Mann, hoch: Mann muss nach dem Stier kommen}
 const lagen=a=>{if(!K.OPT.ebenen||!S.battle||!a?.stier||a.fade||a.gone||a.g.dead||!a.fig._R||a.fig.turn)return null;const f=facing(a);
  if(a.victim){const V=act(a.victim);if(V?.horn&&V.horn.by===a.id)return {V,nah:true,hoch:true};}
  // eben abgeworfen: er bleibt vor dem Stier, bis er sichtbar dahinter ist (sonst spränge er im Bild des Loslassens hinter den Rücken)
  for(const id of a.flights||[]){const V=act(id);if(V?.fly?.by===a.id&&V.y>a.y-12)return {V,nah:false,hoch:true};}
  const V=act(a.targetId);if(!V||!human(V)||V.horn||V.fly||V.bw?.kind==='pinned')return null;const dy=V.y-a.y,m=a.mode;
  if(m==='charge'){const w=V.bw?.kind,hit=a.hitIds?.has(V.id),d=(V.x-brow(a).x)*f;if(d<(hit?-64:-34)||d>70||dy<0||dy>16||w==='step'||w==='dive'||fallen(V)&&!hit)return null;
   const frisch=!hit||a.hitAt?.id===V.id&&S.battle.time-a.hitAt.t<T_HIT;if(!frisch)return null;return {V,nah:(w!=='shield'&&w!=='shove')||wide(a)>18,hoch:true};}
  // im Nahbereich Kopf an Mann (nicht beim Ausschlagen, da liegt der nahe Hinterlauf vor ihm)
  if(m!=='kick'&&m!=='gore'&&m!=='wall'&&Math.abs(dy)<1&&!fallen(V)&&(V.x-a.x)*f>0&&(V.x-brow(a).x)*f<70)return {V,nah:true,hoch:true};
  if(m==='gore'&&a.phase>=1&&!a.stamp&&fallen(V)&&dy>0&&dy<14)return {V,nah:true,hoch:false};
  return null;};
 K.lagen=lagen;
 // Stirn am Mann: so weit wird der Stier im Bild zurückgehalten, damit der Kopf an Schild oder Brust ansteht (höchstens 36 Bildpunkte, löst sich in einer Drittelsekunde)
 K.stopPx=a=>{if(!K.OPT.ebenen||a.g.dead)return 0;const t=S.battle?.time||0;if(a._stT===t)return a._stop||0;const dt=a._stT==null?0:cl(t-a._stT,0,.1);a._stT=t;let q=0;
  const L=a.mode==='charge'?lagen(a):null,V=L?.V;if(V&&V.bw?.kind!=='spear'&&Math.abs(V.y-a.y)<laneOf(a,V).ram){const hit=a.hitIds.has(V.id);if(!hit||t-a.hitAt.t<.07){const sh=/^(shield|shove)$/.test(V.bw?.kind)&&shieldArea(V);
    q=cl((brow(a).x-V.x)*facing(a)+(sh?SHIELD_FACE*figS(V)*wideOf(V)+4:10*figS(V))+9*a.P.SH.headS*uOf(a),0,36);/* 9: das Maul reicht vor die Stirn */}}
  return a._stop=Math.max(q,(a._stop||0)-dt*110);};
 let auf=[],seit=[];const ab=()=>{for(const [V,y] of auf)V.y=y;for(const [V,x] of seit)V.x=x;auf=[];seit=[];};K.ebenenAb=ab;
 const ul=M.battleUnderlay;M.battleUnderlay=function(ctx,b){ab();ul?.apply(this,arguments);if(!b?.stier||!K.OPT.ebenen)return;for(const a of b.actors){const L=a.stier&&lagen(a);if(L?.hoch&&L.V.y<=a.y&&!auf.some(q=>q[0]===L.V)){auf.push([L.V,L.V.y]);L.V.y=a.y+.01;L.V._lagen=a.id;}
  if(L?.V.horn){const q=K.stopPx(a);if(q>.5){seit.push([L.V,L.V.x]);L.V.x-=facing(a)*q;}}/* am Horn: der Mann wird um dasselbe Stück versetzt, die Wunde bleibt auf der Hornspitze */}};
 const prev=M.drawRex;M.drawRex=function(ctx,a){if(!a?.stier||a._pinPass)return prev.apply(this,arguments);const i=auf.findIndex(q=>q[0]._lagen===a.id),V0=i>=0?auf[i][0]:null;if(V0){V0.y=auf[i][1];auf.splice(i,1);}
  const L=lagen(a);a._nah=null;if(!L?.nah||!(V0===L.V||L.V.y>a.y))return prev.apply(this,arguments);a._nah=L.V.id;a.fig.hornMode='nonear';try{return prev.apply(this,arguments);}finally{a.fig.hornMode=null;}};
 const pa=M.afterActor;M.afterActor=function(ctx,V){pa?.apply(this,arguments);if(!S.battle?.stier||!V||V.stier)return;const x=seit.findIndex(q=>q[0]===V);if(x>=0){V.x=seit[x][1];seit.splice(x,1);}for(const a of S.battle.actors)if(a._nah===V.id&&a.stier){a._nah=null;
   C.draw(ctx,a.fig,Math.round(a.x-facing(a)*(K.stopPx(a)||0)),Math.round(a.y),K.SCALE,1,{time:S.battle.time||0,hornMode:'near'});}};}

// ---------------------------------------------------------------- Kampf bauen und rechnen (Bausteine wie arena-core.js, dazu der Zweig für Rinder)
// Einheit: {kind:'bull',D,key} oder wie in AN.build ({kind:'human',g,key})
K.build=function(spec){const nc=u=>u.kind!=='bull',nb=u=>nc(u)&&u.kind!=='bear'&&u.kind!=='cat';// ST4b/ST4c: Bären und Katzen baut stier-tiere.js (K.afterBuild)
 const b=AN.build({blue:spec.blue.filter(nb),red:spec.red.filter(nb),title:spec.title||'Bull ring',small:true});b.stier=true;b.editor=true;
 [spec.blue,spec.red].forEach((list,team)=>{const L=list.filter(u=>!nc(u)),others=list.length-L.length;L.forEach((u,i)=>{
   const a=K.makeFighter(u.D,team,team?820-(others?70:0):230+(others?70:0),cl(395+(i-(L.length-1)/2)*130,220,580));a.unit={kind:'bull',key:u.key,L:{name:u.D.name},row:'front'};a.unitKey=u.key;a.row='front';b.actors.push(a);});});
 K.afterBuild?.(b,spec);return b;};
const live=(b,t)=>b.actors.filter(a=>a.team===t&&!out(a));
function fixed(dt){const b=S.battle;if(!b||b.paused)return;if(b.ende&&b.time-b.ende.at>4)return;if(H?.shots?.active)return;
 if(b.hasDogs&&DG()?.paused?.())return;const top=b.log[0];K.ebenenAb?.();
 M.groundPools?.(dt);b.time+=dt;armsPre(b);H?.setSim?.(true);
 try{for(const a of b.actors){
   if(a.stier){stepBull(a,dt);continue;}
   if(K.stepOther?.(a,dt))continue;// ST4a: Hunde (stier-tiere.js)
   const x=a.x,y=a.y,p=a.phase||0;
   if(a.horn||a.fly){// am Horn oder in der Luft (ST3a2): Wunden und Blutung laufen, sonst handelt er nicht; Ort und Lage setzt der Stier
    M.updateActor(a,dt*1.12);a.x=x;a.y=y;a.fallTimer=Math.max(a.fallTimer||0,(a.riseDuration||1.25)+.6);a.fallDuration=a.fallTimer+1;a.wind=0;a.pendingStrike=null;a.kx=a.ky=0;continue;}
   if(a.puppe&&!a.g.dead){// Übungsfigur (Reiter Attacken, wie Bär und Katze): steht still und schlägt nicht; fällt wie jeder andere
    a.cool=Math.max(a.cool||0,1);M.updateActor(a,dt*1.12);a.wind=0;a.pendingStrike=null;if(!(a.fallTimer>0)&&!a.down&&a.state!=='fallen'&&Math.abs(a.kx||0)+Math.abs(a.ky||0)<.5){a.x=x;a.y=y;}}
   else{if(a.bw&&a.bw.kind!=='brace'){a.cool=Math.max(a.cool||0,.25);a.wind=0;a.pendingStrike=null;}M.resolveStrike(a,dt*1.12);M.updateActor(a,dt*1.12);}
   const still=wehrStep(a,dt,x,y);M.updateLocomotion(a,still?a.x:x,still?a.y:y,p,dt*1.12);bodenStep(a,dt);}
  K.postStep?.(b,dt);// ST4a: Griffe der Hunde, Flug, Platz am Rind (stier-tiere.js)
  M.collisionPairs({actors:b.actors.filter(a=>!a.stier&&!a.dog&&!a.bear&&!a.katze&&!a.horn&&!a.fly)});// ST4b/ST4c: Bären und Katzen weichen in stier-tiere.js
  // Menschen stehen nicht im Rind: sie weichen dem Körper (Rumpf als längliche Form), nicht im schnellen Lauf (da wird gerammt) und nicht, wer liegt
  for(const c of b.actors)if(c.stier&&!c.g.dead&&(c.fig.v||0)<90)for(const a of b.actors)if(!a.stier&&!a.dog&&!a.bear&&!a.katze&&!a.g.dead&&!(a.fallTimer>0)&&!a.down&&!a.horn&&!a.fly&&a.bw?.kind!=='pinned'){const dx0=a.x-c.x,rear=dx0*facing(c)<0&&c.NP,L=rear?Math.abs(c.NP.hip)*uOf(c)+10:c.P.SH.L*.5*uOf(c)+6,ex=Math.max(0,Math.abs(dx0)-L)*Math.sign(dx0),dy=a.y-c.y,d=Math.hypot(ex,dy*1.6)||1,min=rear&&ex?(a.r||14)*.8+2:(c.r+(a.r||14))*.8;// ST3c1: hinter dem Rind zählt das Hinterteil (Kruppe), nicht die Rumpfellipse
   if(d<min){if(ex===0){a.y+=Math.sign(dy||1)*(min-Math.abs(dy*1.6))*.4;}else{a.x+=ex/d*(min-d)*.6;a.y+=dy/d*(min-d)*.3;}}}
  M.stepProjectiles(dt);
  for(const a of b.actors)if(a.g.dead&&!a.death)a.death=true;
 }finally{H?.setSim?.(false);K.logDone?.(b,top);}
 H?.post?.(b,dt);armsPost(b,dt);gutLying(b);hookFall();
 if(b.ende)return;const L=[live(b,0).length,live(b,1).length],late=b.time-b.startTime>=K.TMAX;if(L[0]&&L[1]&&!late)return;
 b.endAt??=b.time;if(b.time-b.endAt<1)return;
 b.ende={winner:L[0]&&L[1]?-1:L[0]?0:L[1]?1:-1,at:b.time,timeout:late&&!!(L[0]&&L[1])};for(const a of b.actors)if(a.gut)gutFate(a);K.onEnd?.(b);}
K.fixed=fixed;
const inner=M.fixedStep;M.fixedStep=function(dt){const b=S.battle;if(!b?.stier)return inner.apply(this,arguments);if(window.TIER_SHOTS?.active)return;/* ST3d2: Nahaufnahme läuft, Kampfzeit steht (wie baer-kampf.js; K.fixed selbst rechnet weiter, für Tests und Bild vor) */return fixed(dt);};

// Viele Kämpfe derselben Aufstellung ohne Bild rechnen (make: liefert je Kampf eine frische Aufstellung)
const CNT=['charges','sidesteps','dives','frights','shields','spears','breaks','cuts','cutHits','rams','grazes','misses','walls','throws','gores','tramples','blows','spaces','butts','caved','impales','tosses','flings','hooks','swings','kicks','nahHits','nahMiss','lifts','guts','pins','hornBreaks','flees','stamps','stampHits','crushed'];K.CNT=CNT;
const seriesRaw=function(make,n=20,maxSeconds=K.TMAX+5){const old=S.battle,R={n,wins:[0,0],draw:0,time:0,deadBulls:0,ms:0,gut:{},...Object.fromEntries(CNT.map(k=>[k,0]))},t0=performance.now();
 for(let i=0;i<n;i++){const b=K.build(make());b.time=b.startTime=0;S.battle=b;M.stains.length=0;let k=0;while(!b.ende&&k++<maxSeconds*60)fixed(1/60);
  const w=b.ende?b.ende.winner:-1;if(w<0)R.draw++;else R.wins[w]++;R.time+=b.time;for(const a of b.actors){if(a.stier){for(const k of CNT)R[k]+=a[k]||0;if(a.g.dead)R.deadBulls++;}else if(a.gut){const f=a.gut.fate||gutFate(a);R.gut[f]=(R.gut[f]||0)+1;}}}
 R.time/=n;R.ms=performance.now()-t0;S.battle=old;return R;};
// ST3d2: gerechnete Serien zeigen keine Nahaufnahme und halten nicht an (wie baer-kampf.js)
K.series=function(){const TS=window.TIER_SHOTS,act=TS?.active,sh=K.shot;if(TS)TS.active=false;K.shot=null;try{return seriesRaw.apply(this,arguments);}finally{K.shot=sh;if(TS)TS.active=act||TS.active;}};
})();
