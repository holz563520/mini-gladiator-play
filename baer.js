'use strict';
// =====================================================================================================
// ARENA THEORY · BÄREN (eigenständige Testversion, ändert keine Spieldatei, hängt nicht an window.MG)
// · Bären-Modell wie bei den Hunden (dist/hund.js): jede Sorte hat Sollwerte je Wert (werte, acht Werte),
//   der einzelne Bär bekommt Anlage (64 Bernoulli-Versuche um den Sortenwert) und Istwert (um Sortenwert minus 20).
// · Zeichner: Bär in Seitenansicht aus einem Skelett (Sohlengänger, Füße stehen fest), Haltungen Stand, Sitzen,
//   Liegen, Aufgerichtet mit weichen Übergängen. Köpfe und Fell je Sorte: dist/baer-koepfe.js.
// · Bewegung (B2): Passgang, Galopp, aufrecht gehen, Wenden, Mimik; BAER.step(a,dt,t) je Bild, dann BAER.draw.
// · Pixelgrafik (Rückmeldung Thomas 27.11.2026): alle Formen in ganzen Rasterkästchen (BAER.PX, wie KATZE.PX und der Löwe aus 1.0).
//   Wenden ist eine echte Drehung über die Vorderansicht: Kopf führt, Rumpf wird kürzer, Beine rücken nebeneinander, Kopf von vorn.
//   Fell und Speck schwingen an einer Feder nach, schwere Bären beschleunigen und bremsen langsamer.
//   a.sprint = 1 (B3c2, Angriff): gestreckter flacher Galopp, siehe sprintGait.
//   a.back = 1 (B3c3): der Gang läuft rückwärts (a.bdir = -1), die Füße stehen dabei fest wie vorwärts. Gewechselt wird nur im Stand.
// · Sortenliste und Werte: BAER_SORTEN.md. Fahrplan: BAER_FAHRPLAN.md. Editor: dist/baer-editor.html.
// Maßstab wie im Spiel: 81 Einheiten = 180 cm → 2,22 cm je Einheit.
// =====================================================================================================
(()=>{
const TAU=Math.PI*2,CM=180/81,cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const BAER={};window.BAER=BAER;BAER.CM=CM;

// ---------------------------------------------------------------- Zufall (wie dist/hund.js)
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function bern(r,mean,n=64){let hits=0;const p=cl((mean-1)/99,.01,.98);for(let i=0;i<n;i++)if(r()<p)hits++;return Math.round(1+99*hits/n);}
function hrand(s){const x=Math.sin(s*12.9898)*43758.5453;return x-Math.floor(x);}

// ---------------------------------------------------------------- Werte
// [Kennung, Bedienung (Deutsch), Spiel (Englisch)]
const STATS=[['kraft','Kraft','Strength'],['pranke','Prankenhieb','Paw Strike'],['biss','Bisskraft','Bite'],['tempo','Schnelligkeit','Speed'],['ausdauer','Ausdauer','Stamina'],['zaeh','Zähigkeit','Toughness'],['wild','Wildheit','Ferocity'],['mut','Mut','Courage']];
// Kampfgewichte je Wert (Vorschlag aus B0, wird in B28 eingemessen)
const KAMPF={kraft:1.3,pranke:1.4,biss:1.3,tempo:.5,ausdauer:.4,zaeh:1.3,wild:1,mut:1};
const kampfOf=v=>STATS.reduce((a,[k])=>a+(v[k]||0)*KAMPF[k],0)/STATS.length;

// ---------------------------------------------------------------- Sorten (aus BAER_SORTEN.md, Reihenfolge wie dort)
// [Kennung, englischer Name, Bauart, kg, Schulterhöhe cm, aufgerichtet cm, Gefahrenköpfe, acht Sollwerte, Schritt im Fahrplan, englische Beschreibung]
const ROH=[
 ["sunborneo","Bornean Sun Bear","A",35,60,110,1,[30,42,58,60,50,40,78,70],"B9","The smallest bear alive. Nobody told the bear."],
 ["sun","Sun Bear","A",55,70,140,1,[38,46,62,58,50,45,80,72],"B9","Dog-sized, short-tempered, and it can turn around inside its own skin to bite whoever holds it."],
 ["slothlanka","Sri Lankan Sloth Bear","B",90,70,150,2,[47,70,45,50,55,52,82,80],"B10","Eats termites. Treats faces as a side dish."],
 ["sloth","Indian Sloth Bear","B",120,80,170,2,[53,74,47,50,55,56,85,82],"B10","Grew up fighting tigers and never learned to run away. Aims for the face, every time."],
 ["spectacled","Spectacled Bear","C",130,80,180,2,[55,55,62,48,52,55,40,45],"B11","A quiet fruit eater wearing glasses. The crowd will be disappointed until it isn't."],
 ["floridacave","Florida Cave Bear","C",250,110,230,3,[69,62,68,46,50,66,45,50],"B25","Extinct for ten thousand years. Somebody dug one up anyway."],
 ["pandaqinling","Qinling Panda","D",110,75,160,2,[51,45,80,30,35,58,30,50],"B11","The brown one. Rarer than the famous one and just as unwilling to stand up."],
 ["panda","Giant Panda","D",115,75,165,2,[52,45,82,30,35,58,30,50],"B11","Bites through bamboo all day. An arm is softer than bamboo."],
 ["moonbaloch","Balochistan Black Bear","E",80,70,145,1,[45,50,52,58,55,46,55,48],"B17","A desert bear the colour of rust, thin as its prospects."],
 ["moonjapan","Japanese Black Bear","E",90,70,150,2,[47,52,54,58,55,48,62,52],"B12","Small, black, and responsible for most of the bad mornings in the mountain villages."],
 ["moonformosa","Formosan Black Bear","E",110,75,160,2,[51,54,56,57,55,52,62,54],"B16","Wears a white V on its chest. It does not stand for victory. Usually."],
 ["moonindochina","Indochinese Black Bear","E",120,75,165,2,[53,55,57,56,55,54,62,54],"B16","The moon on its chest is the last pretty thing some people see."],
 ["moon","Himalayan Black Bear","E",130,80,170,2,[55,57,58,56,56,56,70,60],"B12","Stands up to look you in the eye first. Considered polite, by bears."],
 ["moontibet","Tibetan Black Bear","E",140,80,175,2,[56,58,59,55,56,58,66,58],"B16","A bear in a thick collar, dressed for a funeral at altitude."],
 ["moonussuri","Ussuri Black Bear","E",180,90,190,3,[62,62,62,54,56,62,68,60],"B12","The biggest of the moon bears. Shares its forest with tigers and has not been eaten yet."],
 ["blackflorida","Florida Black Bear","F",130,80,170,2,[55,54,54,62,58,54,42,40],"B17","Raids beehives and rubbish heaps. In the arena it settles for what is available."],
 ["glacier","Glacier Bear","F",130,80,170,2,[55,54,54,62,60,55,44,42],"B18","Blue-grey like old ice, and about as sentimental."],
 ["blacklouisiana","Louisiana Black Bear","F",140,80,175,2,[56,55,55,61,58,55,42,40],"B17","Long in the face, slow to anger, quick once it gets there."],
 ["kermode","Spirit Bear","F",140,80,175,2,[56,55,55,61,58,55,44,42],"B13","White as a ghost. Makes more of them."],
 ["cinnamon","Cinnamon Bear","F",150,85,180,2,[58,56,56,61,58,56,46,44],"B13","Smells of nothing like cinnamon."],
 ["black","Eastern Black Bear","F",150,85,180,2,[58,56,56,61,58,56,45,42],"B13","Runs away nine times out of ten. Tickets are sold for the tenth."],
 ["blacknewfoundland","Newfoundland Black Bear","F",160,85,180,3,[59,57,58,60,58,58,48,45],"B18","Sleeps half the year, eats for the other half, and wakes up in a mood."],
 ["blackhaida","Haida Gwaii Black Bear","F",200,95,195,3,[64,60,64,58,57,62,50,48],"B18","An island black bear with a skull built for cracking shells. Helmets are shells."],
 ["gobi","Gobi Bear","G",120,85,165,2,[53,58,56,58,66,56,50,48],"B21","Fewer than fifty left. The arena is working on that number."],
 ["isabelline","Himalayan Brown Bear","G",150,90,180,2,[58,62,60,58,62,58,55,52],"B21","A pale red bear from the roof of the world. Some say it is the yeti. The yeti does not comment."],
 ["cantabrian","Cantabrian Brown Bear","G",160,90,185,3,[59,63,61,58,60,60,52,50],"B19","Small for a brown bear. Do not mention it."],
 ["marsican","Marsican Brown Bear","G",170,95,190,3,[60,64,62,56,60,61,42,48],"B19","Famously gentle. The handlers are paid to change that."],
 ["syrian","Syrian Brown Bear","G",180,95,190,3,[62,66,63,58,60,62,60,56],"B21","The pale bear of the eastern provinces, long used to being stared at by crowds."],
 ["pyrenean","Pyrenean Brown Bear","G",190,95,195,3,[63,66,64,58,60,63,55,52],"B19","Takes a sheep a night in the mountains. Shepherds donated this one."],
 ["tianshan","Tian Shan Brown Bear","G",200,100,200,3,[64,68,65,58,62,64,58,55],"B22","Known for its long white claws. You will get a good look at them."],
 ["tibetanblue","Tibetan Blue Bear","G",200,100,200,3,[64,67,65,58,62,64,62,56],"B22","Almost nobody has seen one alive. Fewer have seen one twice."],
 ["caucasian","Caucasian Brown Bear","G",240,105,215,3,[68,70,68,58,60,67,62,58],"B20","Mountain-bred, thick-necked, and patient about nothing."],
 ["atlas","Atlas Bear","G",250,105,215,3,[69,72,70,58,60,70,72,66],"B20","The arena bear of the old empire. Hunted to nothing for shows exactly like this one."],
 ["brown","Eurasian Brown Bear","G",250,105,220,3,[69,71,69,58,60,68,60,58],"B1","The plain brown bear every legion learned to respect. Plain is not the same as harmless."],
 ["mexicangrizzly","Mexican Grizzly","G",250,105,215,3,[69,73,69,59,60,69,74,68],"B24","The silver bear. Ranchers poisoned the last one; this one has heard."],
 ["carpathian","Carpathian Brown Bear","G",300,115,230,3,[73,74,72,57,60,72,62,60],"B20","Fat on forest and somebody's orchard. The largest bear the old continent still dares to keep."],
 ["grizzly","Grizzly Bear","G",380,120,245,5,[79,86,77,60,62,84,90,84],"B24","Not the biggest bear. Only the one that never backs down. Playing dead is said to help."],
 ["siberian","East Siberian Brown Bear","G",350,120,240,4,[77,78,76,58,62,76,76,70],"B22","From a country where winter kills everything weak. This is what was left."],
 ["abc","ABC Islands Bear","G",350,120,240,4,[77,77,77,58,60,76,70,66],"B23","A brown bear with a polar bear somewhere in the family. The family does not talk about it."],
 ["ussuribrown","Ussuri Brown Bear","G",400,125,250,4,[80,80,79,57,60,79,80,74],"B23","The black grizzly of the far east. Fights tigers over dinner and sometimes is the dinner."],
 ["californiagrizzly","California Grizzly","G",450,130,260,5,[83,87,81,57,60,85,90,84],"B24","The golden bear. Extinct everywhere except on a flag and, tonight, in here."],
 ["kamchatka","Kamchatka Brown Bear","G",480,135,270,4,[85,83,83,56,60,83,60,64],"B23","Raised on salmon, enormous, and almost good-natured. Almost carries a lot of weight in that sentence."],
 ["alaska","Alaska Peninsula Brown Bear","G",500,135,275,4,[86,85,84,56,60,84,68,68],"B25","Half a ton of coastal bear. It has never met anything it had to walk around."],
 ["kodiak","Kodiak Bear","G",600,140,290,5,[91,89,88,54,58,88,70,72],"B25","The largest brown bear alive. Stands up taller than the gate it came through."],
 ["pizzly","Grolar Bear","H",450,135,270,4,[83,82,84,58,66,80,80,76],"B14","Half grizzly, half polar bear. It inherited both tempers and neither excuse."],
 ["polar","Polar Bear","H",550,150,300,5,[89,86,92,58,78,86,86,82],"B14","The only bear that looks at a man and sees food without thinking it over. Playing dead saves it the trouble."],
 ["auvergne","Auvergne Bear","I",50,60,120,1,[36,42,44,58,54,42,45,42],"B26","The little grandfather of all bears. Everything worse came later."],
 ["etruscan","Etruscan Bear","I",150,85,180,2,[58,58,58,58,58,57,55,52],"B26","The ancestor of brown bear and cave bear alike. A great deal to answer for."],
 ["smallcave","Small Cave Bear","I",250,100,210,3,[69,64,74,48,52,70,50,54],"B26","A cave bear in a smaller size. The stairs down to the cells were built for it."],
 ["deninger","Deninger's Bear","I",350,125,260,4,[77,70,80,50,54,77,55,58],"B27","What cave bears were before they got comfortable."],
 ["cave","Cave Bear","I",500,135,300,4,[86,76,88,46,52,86,55,62],"B15","Ate plants and slept in caves full of its own dead. Still nobody moved in next door."],
 ["agriotherium","Agriotherium","I",600,150,300,5,[91,82,97,52,52,88,84,80],"B27","The hardest bite of any bear that ever lived. Bones were the point."],
 ["shortfaced","Giant Short-faced Bear","I",800,170,340,5,[96,90,90,70,72,90,82,84],"B15","A bear on long legs that looks down on a mounted rider. It outran horses. You are not a horse."],
 ["arctotherium","Arctotherium","I",1200,180,400,5,[99,94,95,50,54,97,88,90],"B15","The largest bear the earth ever carried. The arena floor has been reinforced. The gladiators have not."]
];
const BAUART={A:'Sun Bear',B:'Sloth Bear',C:'Spectacled Bear',D:'Panda',E:'Asian Black Bear',F:'American Black Bear',G:'Brown Bear',H:'Polar Bear',I:'Prehistoric'};
// Gestalt je Sorte (Standard = Europäischer Braunbär). Sorten ohne eigenes shape gelten als noch nicht gebaut.
const SHAPE0={head:'br',L:43,leg:1,bulk:1,hump:4.2,belly:0,neck:12,headS:1.1,snout:1,ear:1,stop:1,claw:3.4,shag:1,legW:1,tail:1};
const SHAPE_INFO=[['L','Rumpflänge',34,52,.5],['leg','Beinlänge',.7,1.4,.01],['bulk','Rumpfdicke',.7,1.4,.01],['hump','Schulterbuckel',0,9,.1],['belly','Bauch',-2,6,.1],['neck','Halslänge',7,20,.5],['headS','Kopfgröße',.7,1.4,.01],['snout','Schnauzenlänge',.6,1.5,.01],['ear','Ohrgröße',.5,2,.01],['stop','Stirnabsatz',0,2,.05],['claw','Krallenlänge',1,7,.1],['shag','Fell-Zotteln',0,2.5,.05],['legW','Beindicke',.7,1.4,.01],['tail','Schwanz',0,2.5,.05]];
// B9 Malaienbär (Bauart A): klein, kurzes glattes Fell (keine Zotteln), kein Buckel, kurzer Hals, breiter runder Kopf mit kurzer Schnauze,
// winzige Ohren, sehr lange Sichelkrallen, Brustfleck und lose Nackenhaut (mark:'sun', gezeichnet in dist/baer-koepfe.js über BAER.MARKS)
const SUN={head:'sun',mark:'sun',L:36,leg:1.08,bulk:.9,hump:0,belly:.6,neck:12.5,headS:1.18,snout:.66,ear:.55,stop:.35,claw:5,shag:0,legW:.94,tail:.45};
// Notausschalter ?baerB9=0: beide Malaienbären gelten wieder als nicht gebaut (alter Stand)
const B9_OFF=typeof location!=='undefined'&&/[?&]baerB9=0/.test(location.search);
const SHAPES_BY=B9_OFF?{brown:{}}:{brown:{},sun:SUN,sunborneo:{...SUN,L:35,leg:1.08,bulk:.87,headS:1.16,snout:.62,ear:.5,claw:4.8,legW:.9}};
// B10 Lippenbär (Bauart B): schlaksig, hohe lange Beine, kein Buckel (die Nackenmähne macht den Höcker), zottelig, lange helle Schnauze mit
// vorstülpbaren Lippen, große zottelige Ohren, lange weiße Sichelkrallen vorn (sickle: Kralle biegt sich nach unten), längster Bärenschwanz;
// Mähne und Brustzeichen (V bzw. Y) über BAER.MARKS.sloth in dist/baer-koepfe.js
const SLOTH={head:'sloth',mark:'sloth',chest:'Y',L:40,leg:1.1,bulk:.9,hump:0,belly:.3,neck:12.5,headS:1.02,snout:1.22,ear:1.2,stop:.25,claw:6.4,sickle:1,shag:2.2,legW:.93,tail:1.5};
// Notausschalter ?baerB10=0: beide Lippenbären gelten wieder als nicht gebaut (alter Stand)
const B10_OFF=typeof location!=='undefined'&&/[?&]baerB10=0/.test(location.search);
if(!B10_OFF&&!B9_OFF){SHAPES_BY.sloth=SLOTH;SHAPES_BY.slothlanka={...SLOTH,chest:'V',L:39,leg:1.08,bulk:.86,headS:1,snout:1.16,ear:1.1,claw:6,shag:1.5,legW:.9,tail:1.4};}
// B11 Brillenbär (Bauart C): mittelgroß, schlanker als der Braunbär, lange Vorderbeine, kaum Buckel, kurze Schnauze mit steiler Stirn,
// runde Ohren, mäßig zottelig; helle Brille um die Augen und Zeichnung über Kehle und Brust (BAER.MARKS.spec in dist/baer-koepfe.js).
// B11 Panda (Bauart D): rund und gedrungen, sehr großer breiter Kopf (Kaumuskeln), kurze Schnauze, kurze dicke Beine, kein Buckel,
// schwarze Beine und Schultergurt (Fellfarbe leg, Gurt über BAER.MARKS.panda), kurzer heller Schwanz; Qinling braun statt schwarz, kleinerer Kopf.
const SPEC={head:'spec',mark:'spec',L:40,leg:1.06,bulk:.92,hump:.8,belly:.4,neck:12,headS:1.08,snout:.7,ear:.85,stop:1.2,claw:3.8,shag:.7,legW:.95,tail:.7};
const PANDA={head:'panda',mark:'panda',L:39,leg:1.0,bulk:1.08,hump:0,belly:1.4,neck:11,headS:1.28,snout:.6,ear:1.05,stop:1.4,claw:3.3,shag:.35,legW:1.1,tail:.95};
// Notausschalter ?baerB11=0: Brillenbär und beide Pandas gelten wieder als nicht gebaut (alter Stand)
const B11_OFF=typeof location!=='undefined'&&/[?&]baerB11=0/.test(location.search);
if(!B11_OFF&&!B10_OFF&&!B9_OFF){SHAPES_BY.spectacled=SPEC;SHAPES_BY.panda=PANDA;SHAPES_BY.pandaqinling={...PANDA,L:38.5,bulk:1.05,headS:1.2,snout:.62,ear:1,legW:1.06};}
// B12 Kragenbär (Bauart E): mittelgroß, schlanker als der Braunbär, kein Buckel, runder Kopf mit fast geradem Profil und mittellanger heller
// Schnauze, sehr große runde abstehende Ohren, kurze gebogene dunkle Kletterkrallen; Halskrause aus langem Fell an Nacken, Halsseiten und Kehle
// (ruff: Größe der Krause), weißes Kinn (chin, Japan ohne) und weißes V auf der Brust (vW: Breite; beim Japanischen oft schwach oder fehlend), beides über BAER.MARKS.moon.
const MOON={head:'moon',mark:'moon',ruff:1.2,vW:1,chin:1,L:39.5,leg:1.04,bulk:.93,hump:.3,belly:.3,neck:11.5,headS:1.04,snout:.8,ear:1.45,stop:.55,claw:3,shag:.8,legW:.95,tail:.6};
// Notausschalter ?baerB12=0: alle drei Kragenbären gelten wieder als nicht gebaut (alter Stand)
const B12_OFF=typeof location!=='undefined'&&/[?&]baerB12=0/.test(location.search);
if(!B12_OFF&&!B11_OFF&&!B10_OFF&&!B9_OFF){SHAPES_BY.moon=MOON;SHAPES_BY.moonjapan={...MOON,ruff:.7,vW:.55,chin:0,L:37.5,bulk:.9,headS:1.02,snout:.74,ear:1.35,shag:.6,legW:.93};
 SHAPES_BY.moonussuri={...MOON,ruff:1.6,vW:1.15,L:41.5,bulk:.98,hump:.6,headS:1.07,snout:.84,ear:1.4,claw:3.2,shag:1.1,legW:.98,tail:.65};}
// B13 Schwarzbär (Bauart F): gerader Rücken ohne Buckel (Kruppe etwa so hoch wie die Schulter), gerades Profil ohne Stirnabsatz, längere schmale
// helle Schnauze, hohe aufrechte Ohren, kurzes glattes Fell, kurze gebogene dunkle Kletterkrallen, hohe schlanke Beine (schnell);
// Kopf und Brustfleck (nur Felle mit bib) in dist/baer-koepfe.js (BAER.HEADS.blk, BAER.MARKS.blk), Nase je Fell (nose, Kermodebär dunkel).
const BLACK={head:'blk',mark:'blk',L:40.5,leg:1.06,bulk:.92,hump:0,belly:.5,neck:11.5,headS:.98,snout:1.02,ear:1.3,stop:0,claw:2.7,shag:.3,legW:.94,tail:.55};
// Notausschalter ?baerB13=0: alle drei Schwarzbären gelten wieder als nicht gebaut (alter Stand)
const B13_OFF=typeof location!=='undefined'&&/[?&]baerB13=0/.test(location.search);
if(!B13_OFF&&!B12_OFF&&!B11_OFF&&!B10_OFF&&!B9_OFF){SHAPES_BY.black=BLACK;SHAPES_BY.cinnamon={...BLACK,L:40.5,headS:.99,ear:1.28};
 SHAPES_BY.kermode={...BLACK,L:39.5,bulk:.9,headS:.97,snout:1,ear:1.25,shag:.4,legW:.93};}
// B17 Kragenbär und Schwarzbären (Phase C, nur Gestalt und Fell): Belutschistan-Kragenbär (kleinster Kragenbär aus dem trockenen Bergland:
// kurzes dünnes Fell, kleine Krause, schmales V, schlank und leicht), Florida-Schwarzbär (kurzes glattes Fell, schlank, oft weißer Brustfleck)
// und Louisiana-Schwarzbär (langer, schmaler, flacher Schädel, lange Schnauze). Vorhandene Sorten bleiben unverändert.
// Notausschalter ?baerB17=0: die drei Sorten gelten wieder als nicht gebaut (alter Stand)
const B17_OFF=typeof location!=='undefined'&&/[?&]baerB17=0/.test(location.search);
if(!B17_OFF&&!B13_OFF&&!B12_OFF&&!B11_OFF&&!B10_OFF&&!B9_OFF){
 SHAPES_BY.moonbaloch={...MOON,ruff:.55,vW:.82,L:36.5,leg:1.05,bulk:.86,hump:.2,belly:.1,neck:11.5,headS:1,snout:.82,ear:1.32,claw:2.9,shag:.35,legW:.9,tail:.55};
 SHAPES_BY.blackflorida={...BLACK,L:39.5,bulk:.9,headS:.97,snout:1.02,ear:1.27,shag:.2,legW:.93};
 SHAPES_BY.blacklouisiana={...BLACK,L:40,bulk:.9,headS:.96,snout:1.14,ear:1.24,shag:.3,legW:.93};}
// B18 Schwarzbären 3 (Phase C, nur Gestalt und Fell): Gletscherbär (silbrig blaugrau aus schwarzen Haaren mit weißen Spitzen, dichteres Fell,
// dunklere Beine und dunkles Gesicht), Neufundland-Schwarzbär (kräftiger Bau, dichter langer Winterpelz), Haida-Gwaii-Schwarzbär (größter
// Schwarzbär, sehr großer Schädel, mächtige Kiefer). Vorhandene Sorten bleiben unverändert.
// Notausschalter ?baerB18=0: die drei Sorten gelten wieder als nicht gebaut (alter Stand)
const B18_OFF=typeof location!=='undefined'&&/[?&]baerB18=0/.test(location.search);
if(!B18_OFF&&!B13_OFF&&!B12_OFF&&!B11_OFF&&!B10_OFF&&!B9_OFF){
 SHAPES_BY.glacier={...BLACK,L:39.5,bulk:.92,headS:.97,snout:.98,ear:1.24,shag:.65,legW:.94};
 SHAPES_BY.blacknewfoundland={...BLACK,L:41.5,bulk:.98,belly:.8,headS:1,snout:1.02,ear:1.2,shag:.95,legW:.98,tail:.6};
 SHAPES_BY.blackhaida={...BLACK,L:43,bulk:1,belly:.7,headS:1.07,snout:1.05,ear:1.18,claw:2.9,shag:.5,legW:1,tail:.6};}
// B14 Eisbär (Bauart H): langer Hals, schmaler langer Kopf mit „römischer“ Nase, kleine Ohren, kein Buckel, Hinterhand höher als die Schulter
// (rump, nur im Stand gelesen), lange Beine, riesige Pranken mit Fell über Zehen und Sohle (paw), kurze dunkle Krallen, dichtes Fell; Kopf in
// dist/baer-koepfe.js (BAER.HEADS.polar). Pizzly (Grolar Bear): Mischform, leichter Buckel, kürzerer Hals, Kopf zwischen beiden Eltern (pz),
// braune Beine (leg) und brauner Augenring (Fellfarbe ring).
const POLAR={head:'polar',L:46,leg:1.08,bulk:1,hump:0,rump:3.2,belly:.6,neck:16.5,headS:.94,snout:1.2,ear:.6,stop:0,claw:1.8,shag:.7,legW:1.12,paw:1.4,tail:.7};
// Notausschalter ?baerB14=0: Eisbär und Pizzly gelten wieder als nicht gebaut (alter Stand)
const B14_OFF=typeof location!=='undefined'&&/[?&]baerB14=0/.test(location.search);
if(!B14_OFF&&!B13_OFF&&!B12_OFF&&!B11_OFF&&!B10_OFF&&!B9_OFF){SHAPES_BY.polar=POLAR;
 SHAPES_BY.pizzly={...POLAR,pz:1,legMix:.4,L:45,leg:1.03,hump:1.8,rump:.8,neck:14,headS:1.02,snout:1.08,ear:.78,stop:.4,claw:3,shag:.9,legW:1.08,paw:.8,tail:.8};}
// B19 Braunbären Europa 1 (Bauart G, Kopf 'br' wie der Europäische Braunbär): kleinere Bergbären Südeuropas.
// Abruzzenbär: gedrungen, breiter Kopf mit kurzem breitem Gesicht und deutlichem Stirnabsatz, heller Kopf (Fellfarbe head), ruhiger Blick.
// Kantabrischer Braunbär: klein und schlank, etwas höhere Beine, dunkelbraun mit gelblichen Haarspitzen (light), dunkle Beine (leg, legMix).
// Pyrenäenbär: mittelgroß, goldbraun, dunkle Beine, heller Kopf. Alles nur über vorhandene Gestaltwerte; Fellfarbe head liest nur der Kopf 'br'.
const B19_OFF=typeof location!=='undefined'&&/[?&]baerB19=0/.test(location.search);// Notausschalter ?baerB19=0 (mit ?baerB14=0 usw. ebenfalls aus)
if(!B19_OFF&&!B14_OFF&&!B13_OFF&&!B12_OFF&&!B11_OFF&&!B10_OFF&&!B9_OFF){
 SHAPES_BY.cantabrian={L:39.5,leg:1.03,bulk:.91,hump:3.7,legMix:.45,headS:1.05,snout:.98,ear:1.06,stop:1.05,claw:3.1,shag:.85,legW:.94,tail:.9};
 SHAPES_BY.marsican={L:40.5,leg:.97,bulk:.99,hump:3.5,belly:.4,headS:1.14,snout:.8,ear:.96,stop:1.4,claw:3.2,shag:.95,legW:.98};
 SHAPES_BY.pyrenean={L:41.5,leg:1,bulk:.97,hump:4,legMix:.55,headS:1.08,snout:.95,ear:1,stop:1.12,claw:3.3,legW:.97};}
// B15 Urzeit (Bauart I): Höhlenbär: sehr breiter Schädel mit steiler, gewölbter Stirn (Kopf BAER.HEADS.cave), hohe Schultern und abfallender
// Rücken (rump negativ: Becken tiefer als beim Braunbären, nur im Stand gelesen), kurze dicke Beine, zottelig, heller Bauch (lightBelly: der
// Bauchstreifen nimmt die Fellfarbe bib statt des Schattens, nur gelesen, wenn die Sorte es setzt). Kurznasenbär: sehr lange Beine, kurzer
// Rumpf, kurzes breites Gesicht mit hohem Schädel (Kopf BAER.HEADS.arcto), kurzes Fell, helle Brille (Fellfarbe ring). Arctotherium: Bauart
// Kurznasenbär, noch massiger, tiefer Brustkorb, heller Kehlfleck (BAER.MARKS.arcto). szK: Zeichenmaß, damit die Schulterhöhe trotz der langen
// bzw. kurzen Beine der Tabelle entspricht (nur gelesen, wenn die Sorte es setzt).
const CAVE={head:'cave',lightBelly:1,szK:.97,L:44,leg:.9,bulk:1.12,hump:6.4,rump:-2.6,belly:1,neck:11,headS:1.2,snout:.86,ear:.75,stop:1.9,claw:3.4,shag:1.7,legW:1.2,tail:.8};
const ARCTO={head:'arcto',szK:.88,L:39,leg:1.34,bulk:.96,hump:2.2,belly:.2,neck:13.5,headS:1.12,snout:.55,ear:.9,stop:1.6,claw:3.6,shag:.35,legW:1.06,tail:.6};
// Notausschalter ?baerB15=0: Höhlenbär, Kurznasenbär und Arctotherium gelten wieder als nicht gebaut (alter Stand)
const B15_OFF=typeof location!=='undefined'&&/[?&]baerB15=0/.test(location.search);
if(!B15_OFF&&!B14_OFF&&!B13_OFF&&!B12_OFF&&!B11_OFF&&!B10_OFF&&!B9_OFF){SHAPES_BY.cave=CAVE;SHAPES_BY.shortfaced=ARCTO;
 SHAPES_BY.arctotherium={...ARCTO,mark:'arcto',szK:.85,L:43,leg:1.24,bulk:1.16,hump:3,belly:1.4,neck:13,headS:1.2,snout:.62,ear:.85,stop:1.4,claw:4,shag:.6,legW:1.16};}
// B16 Kragenbären 2 (Phase C, nur Gestalt und Fell; Kopf, Krause und V über BAER.HEADS.moon und BAER.MARKS.moon): Formosa-Kragenbär (schlank,
// mittlere Krause, breites weißes V, weißes Kinn), Indochina-Kragenbär (Tropenbär: kurzes glänzendes Fell, kleine Krause, cremefarbener
// Halbmond, hellbraune Schnauze, kein weißes Kinn), Tibet-Kragenbär (sehr langes, wolliges Fell mit Unterwolle, mächtige Krause, die Ohren
// stecken halb im Fell). Vorhandene Sorten bleiben unverändert.
// Notausschalter ?baerB16=0: die drei Sorten gelten wieder als nicht gebaut (alter Stand)
const B16_OFF=typeof location!=='undefined'&&/[?&]baerB16=0/.test(location.search);
if(!B16_OFF&&!B12_OFF&&!B11_OFF&&!B10_OFF&&!B9_OFF){
 SHAPES_BY.moonformosa={...MOON,ruff:1,vW:1.25,L:38.5,bulk:.91,hump:.25,headS:1.02,snout:.82,ear:1.42,claw:2.9,shag:.65,legW:.94,tail:.55};
 SHAPES_BY.moonindochina={...MOON,ruff:.72,vW:.95,chin:0,L:39,bulk:.92,hump:.2,belly:.2,headS:1.02,snout:.86,ear:1.44,claw:3,shag:.45,legW:.94,tail:.55};
 SHAPES_BY.moontibet={...MOON,ruff:1.8,vW:.9,L:40.5,bulk:1,hump:.5,belly:.5,headS:1.06,snout:.78,ear:1.28,claw:3.1,shag:1.6,legW:.98,tail:.7};}
// B20 Braunbären Europa 2 und Afrika (Bauart G, Kopf 'br'). Karpatenbär: größter Bär Europas, schwer, großer breiter Kopf, dichtes dunkles Fell.
// Kaukasischer Braunbär: kräftiger Nacken, wechselhaftes Fell, oft heller Schulterfleck (Fellfarbe patch über BAER.MARKS.patch).
// Atlasbär: gedrungen, kurzer Kopf, zottelig, schwarzbraun mit rötlichem Bauch (Fellfarbe belly, nur der Rumpf liest sie) und weißer Schnauze.
const B20_OFF=typeof location!=='undefined'&&/[?&]baerB20=0/.test(location.search);// Notausschalter ?baerB20=0 (mit ?baerB19=0 usw. ebenfalls aus)
if(!B20_OFF&&!B19_OFF&&!B14_OFF&&!B13_OFF&&!B12_OFF&&!B11_OFF&&!B10_OFF&&!B9_OFF){
 SHAPES_BY.carpathian={L:44.5,bulk:1.06,hump:4.7,belly:.5,neck:12.5,headS:1.16,snout:.98,ear:.95,stop:1.05,claw:3.6,shag:1.15,legW:1.04};
 SHAPES_BY.caucasian={mark:'patch',L:43,leg:1.01,bulk:1.02,hump:4.5,neck:12.5,headS:1.1,snout:1.02,ear:1,stop:1,claw:3.5,shag:1.1,legW:1.01};
 SHAPES_BY.atlas={L:41.5,leg:.95,bulk:1.06,hump:4.2,belly:.8,headS:1.1,snout:.84,ear:.95,stop:1.25,claw:3.5,shag:1.6,legW:1.04,tail:1.1};}
// B21 Braunbären Asien 1 (Bauart G, Kopf 'br'). Gobibär: Wüstenbär, mager und hochbeinig, kleiner Kopf, dünnes kurzes Fell, hell sandbraun,
// dunklere Beine (leg, legMix), heller Halsstreif (Fellfarbe collar über BAER.MARKS.collar, collarW Breite, nur gelesen, wenn die Sorte es setzt).
// Isabellbär (Himalaya-Braunbär): rötlich sandfarben bis strohgelb, helle Haarspitzen (light), dichtes langes Fell, größere Ohren, lange helle
// Krallen; manche mit hellem Kragen (collar). Syrischer Braunbär: kleinster Braunbär Vorderasiens, hell strohblond bis graubraun, dunkler
// Mähnenstreif am Widerrist (Fellfarbe patch dunkel über den vorhandenen BAER.MARKS.patch), helle Krallen.
const B21_OFF=typeof location!=='undefined'&&/[?&]baerB21=0/.test(location.search);// Notausschalter ?baerB21=0 (mit ?baerB20=0 usw. ebenfalls aus)
if(!B21_OFF&&!B20_OFF&&!B19_OFF&&!B14_OFF&&!B13_OFF&&!B12_OFF&&!B11_OFF&&!B10_OFF&&!B9_OFF){
 SHAPES_BY.gobi={mark:'collar',collarW:.8,L:40,leg:1.1,bulk:.86,hump:3.2,belly:-.6,neck:12.5,headS:1,snout:1.04,ear:1.05,stop:.95,claw:3.2,shag:.4,legW:.9,legMix:.6,tail:.8};
 SHAPES_BY.isabelline={mark:'collar',collarW:1.1,L:41,leg:1.02,bulk:.95,hump:3.8,neck:12,headS:1.06,snout:1,ear:1.18,stop:1,claw:3.9,shag:1.3,legW:.97,tail:.9};
 SHAPES_BY.syrian={mark:'patch',L:42,leg:1.01,bulk:.97,hump:4.1,neck:12,headS:1.07,snout:1.02,ear:1.05,stop:1,claw:3.6,shag:1.05,legW:.98};}
// B22 Braunbären Asien 2 (Bauart G, Kopf 'br'). Tien-Shan-Bär: mittelgroß, hellbraun bis rötlich, auffällig lange weiße Krallen (claw, Fellfarbe
// claw fast weiß), oft hellere Vorderbeine nicht. Tibetischer Blaubär: dichtes langes zotteliges Fell, schwarzbraun mit bläulichem Schimmer
// (light blaugrau), breiter heller gelbbrauner Kragen über Schultern und Brust (BAER.MARKS.collar aus B21 mit breitem collarW).
// Sibirischer Braunbär: groß und schwer, dunkelbraun bis fast schwarz, langes dichtes Fell, langer Schädel (snout), hoher Buckel.
const B22_OFF=typeof location!=='undefined'&&/[?&]baerB22=0/.test(location.search);// Notausschalter ?baerB22=0 (mit ?baerB21=0 usw. ebenfalls aus)
if(!B22_OFF&&!B21_OFF&&!B20_OFF&&!B19_OFF&&!B14_OFF&&!B13_OFF&&!B12_OFF&&!B11_OFF&&!B10_OFF&&!B9_OFF){
 SHAPES_BY.tianshan={L:42,leg:1.03,bulk:.98,hump:4.2,neck:12.5,headS:1.07,snout:1.02,ear:1.08,stop:1,claw:4.8,shag:1.05,legW:.99};
 SHAPES_BY.tibetanblue={mark:'collar',collarW:1.7,L:42,leg:.99,bulk:1,hump:4.3,neck:12,headS:1.08,snout:1.06,ear:1.12,stop:.95,claw:3.8,shag:1.55,legW:1,tail:.9};
 SHAPES_BY.siberian={L:45,leg:.98,bulk:1.06,hump:4.5,belly:.5,neck:13,headS:1.13,snout:1.12,ear:.92,stop:.9,claw:3.7,shag:1.3,legW:1.05};}
// B23 Braunbären Fernost (Bauart G, Kopf 'br'). Ussuri-Braunbär („schwarzer Grizzly“): groß, fast schwarz, langer Schädel mit flacher Stirn
// (wenig Stirnabsatz), kräftiger Nacken. Kamtschatkabär: sehr groß und fett vom Lachs (bulk, belly; szK .96, weil Fett und Fell sonst über die Tabellenhöhe tragen), sehr breiter Schädel (headS), kurze
// Schnauze, dunkelbraun mit violettem Schimmer der Haarspitzen (light). ABC-Inselbär: Braunbär mit Eisbärenblut, schmaler langer Kopf mit
// geradem Profil (snout, stop klein), längerer Hals, flacherer Buckel, dunkelbraun. Nur vorhandene Gestaltwerte, vorhandene Sorten unverändert.
const B23_OFF=typeof location!=='undefined'&&/[?&]baerB23=0/.test(location.search);// Notausschalter ?baerB23=0 (mit ?baerB22=0 usw. ebenfalls aus)
if(!B23_OFF&&!B22_OFF&&!B21_OFF&&!B20_OFF&&!B19_OFF&&!B14_OFF&&!B13_OFF&&!B12_OFF&&!B11_OFF&&!B10_OFF&&!B9_OFF){
 SHAPES_BY.ussuribrown={L:44.5,leg:1,bulk:1.04,hump:4.4,belly:.4,neck:13,headS:1.1,snout:1.14,ear:.95,stop:.6,claw:3.6,shag:1.1,legW:1.04};
 SHAPES_BY.kamchatka={szK:.96,L:46,leg:.99,bulk:1.13,hump:4.7,belly:1.1,neck:13,headS:1.24,snout:.92,ear:.9,stop:1.15,claw:3.7,shag:1.2,legW:1.09};
 SHAPES_BY.abc={L:44,leg:1.02,bulk:.99,hump:3.4,belly:.3,neck:14,headS:1.02,snout:1.2,ear:.88,stop:.5,claw:3.3,shag:.9,legW:1.02,tail:.85};}
// B24 Grizzlys (Bauart G, Kopf 'br'). Grizzly: hoher Schulterbuckel, eingedelltes Profil (stop), sehr lange helle Krallen, Fell braun mit
// silbergrauen Haarspitzen (light), dunklere Beine (leg, legMix). Mexikanischer Grizzly („el oso plateado“): kleinster Grizzly, silbrig
// gelbgrau mit dunklerer Unterseite (Fellfarbe belly aus B20), große helle Krallen. Kalifornischer Grizzly: groß und schwer, gewaltiger
// Buckel, goldbraun mit hellen Spitzen. Grizzly und Kalifornischer mit szK .95, weil der hohe Buckel sonst über die Tabellenhöhe trägt.
// Nur vorhandene Gestaltwerte, vorhandene Sorten unverändert.
const B24_OFF=typeof location!=='undefined'&&/[?&]baerB24=0/.test(location.search);// Notausschalter ?baerB24=0 (mit ?baerB23=0 usw. ebenfalls aus)
if(!B24_OFF&&!B23_OFF&&!B22_OFF&&!B21_OFF&&!B20_OFF&&!B19_OFF&&!B14_OFF&&!B13_OFF&&!B12_OFF&&!B11_OFF&&!B10_OFF&&!B9_OFF){
 SHAPES_BY.grizzly={szK:.95,L:43.5,leg:1.01,bulk:1.03,hump:5.4,belly:.3,neck:12.5,headS:1.12,snout:.96,ear:.98,stop:1.3,claw:4.6,shag:1.2,legW:1.03,legMix:.5};
 SHAPES_BY.mexicangrizzly={L:41.5,leg:1,bulk:.97,hump:4.9,neck:12,headS:1.07,snout:.96,ear:1,stop:1.25,claw:4.4,shag:1.1,legW:.98};
 SHAPES_BY.californiagrizzly={szK:.95,L:45.5,leg:1,bulk:1.08,hump:6,belly:.6,neck:12.5,headS:1.17,snout:.98,ear:.95,stop:1.3,claw:4.6,shag:1.25,legW:1.07,legMix:.5};}
// B25 Riesen. Alaska-Küstenbraunbär (Bauart G, Kopf 'br'): massiger Küstenbär, fett vom Lachs (bulk, belly), langer Rumpf, großer Kopf,
// kürzere dunklere Krallen als der Grizzly (gräbt wenig), mittelbraun, im Sommer ausgebleicht (light). Kodiakbär: größter lebender Braunbär,
// riesiger breiter Kopf, höchster Buckel der lebenden Braunbären, sehr dicker Rumpf und dicke Beine, dunkelbraun bis blond.
// Florida-Kurzschnauzenbär (Bauart C wie der Brillenbär, Kopf 'spec', Zeichnung BAER.MARKS.spec nur schwach über die Fellfarbe bib):
// wuchtiger tonnenförmiger Rumpf, kurzes breites Gesicht mit steiler Stirn, kräftige Beine, kaum Buckel.
// szK: Zeichenmaß, damit die Schulterhöhe trotz Fett und Buckel der Tabelle entspricht. Nur vorhandene Gestaltwerte, Bestand unverändert.
const B25_OFF=typeof location!=='undefined'&&/[?&]baerB25=0/.test(location.search);// Notausschalter ?baerB25=0 (mit ?baerB24=0 usw. ebenfalls aus)
if(!B25_OFF&&!B24_OFF&&!B23_OFF&&!B22_OFF&&!B21_OFF&&!B20_OFF&&!B19_OFF&&!B15_OFF&&!B14_OFF&&!B13_OFF&&!B12_OFF&&!B11_OFF&&!B10_OFF&&!B9_OFF){
 SHAPES_BY.alaska={szK:.96,L:46.5,leg:.99,bulk:1.12,hump:4.8,belly:1,neck:13,headS:1.2,snout:1.02,ear:.92,stop:1.05,claw:3.3,shag:1.05,legW:1.08};
 SHAPES_BY.kodiak={szK:.92,L:47.5,leg:.99,bulk:1.17,hump:6.2,belly:1.1,neck:13,headS:1.3,snout:.96,ear:.88,stop:1.2,claw:3.5,shag:1.2,legW:1.12};
 SHAPES_BY.floridacave={...SPEC,L:43,leg:1.02,bulk:1.14,hump:1.2,belly:1,neck:12.5,headS:1.16,snout:.66,ear:.8,stop:1.3,claw:3.9,shag:.55,legW:1.14,tail:.65};}
// B26 Urzeit 2 (Bauart I). Auvergne-Bär (Ursus minimus): klein, schlank, kletterfreudig, Gestalt und Kopf wie der Kragenbär ('moon'), aber nur
// kurze Krause (ruff) und statt des großen V nur ein kleiner heller Brustfleck (schmales V, vW), kurze gebogene Krallen. Etruskerbär (Ursus etruscus):
// zwischen Kragenbär und Braunbär, Kopf 'br' mit leicht eingedelltem Profil, kaum Buckel, lange Beine, dunkelbraun. Kleiner Höhlenbär (kleine
// Höhlenbärenform): Gestalt des Höhlenbären (Kopf 'cave'), kleiner, noch kürzere Beine, sehr steile Stirn, graubraun mit heller Schnauze und
// hellem Bauch (lightBelly aus B15). Nur vorhandene Gestaltwerte, Bestand unverändert.
const B26_OFF=typeof location!=='undefined'&&/[?&]baerB26=0/.test(location.search);// Notausschalter ?baerB26=0 (mit ?baerB25=0 usw. ebenfalls aus)
if(!B26_OFF&&!B25_OFF&&!B24_OFF&&!B23_OFF&&!B22_OFF&&!B21_OFF&&!B20_OFF&&!B19_OFF&&!B15_OFF&&!B14_OFF&&!B13_OFF&&!B12_OFF&&!B11_OFF&&!B10_OFF&&!B9_OFF){
 SHAPES_BY.auvergne={...MOON,ruff:.3,vW:.5,chin:0,L:35,leg:1.08,bulk:.82,hump:.1,belly:0,neck:11.5,headS:1,snout:.86,ear:1.3,stop:.5,claw:2.8,shag:.35,legW:.86,tail:.55};
 SHAPES_BY.etruscan={L:41,leg:1.04,bulk:.94,hump:1.6,belly:.3,neck:12,headS:1.04,snout:.96,ear:1.15,stop:.85,claw:3.2,shag:.8,legW:.96,tail:.75};
 SHAPES_BY.smallcave={...CAVE,szK:1.01,L:40,leg:.86,bulk:1.06,hump:5.4,rump:-2.2,belly:.8,headS:1.15,snout:.82,ear:.8,stop:2.1,claw:3.2,shag:1.4,legW:1.12};}
// B27 Urzeit 3 (Bauart I). Deninger-Bär (Ursus deningeri, Vorfahr des Höhlenbären): Kopf des Höhlenbären, aber Stirn noch flacher (stop),
// längere Beine, kleinerer Buckel, Rücken fällt weniger ab, etwas kürzere Zotteln, dunkelbraun ohne hellen Bauch (lightBelly 0).
// Agriotherium (Bärenhund-Bär aus Afrika und Eurasien): Kopf des Kurznasenbären (kurzer, hoher Schädel, tiefes Kinn = gewaltige Kiefer),
// hundeartig langer Rumpf, relativ lange Beine, kaum Buckel, kurzes Fell, sandbraun mit dunklen Beinen (leg, legMix), keine Brille.
// Nur vorhandene Gestaltwerte, vorhandene Sorten unverändert. szK: Schulterhöhe nach Tabelle (gemessen).
const B27_OFF=typeof location!=='undefined'&&/[?&]baerB27=0/.test(location.search);// Notausschalter ?baerB27=0 (mit ?baerB15=0 usw. ebenfalls aus)
if(!B27_OFF&&!B15_OFF&&!B14_OFF&&!B13_OFF&&!B12_OFF&&!B11_OFF&&!B10_OFF&&!B9_OFF){
 SHAPES_BY.deninger={...CAVE,lightBelly:0,szK:.97,L:43,leg:.97,bulk:1.06,hump:5.2,rump:-1.6,belly:.6,neck:11.5,headS:1.14,snout:.9,ear:.8,stop:1.1,claw:3.3,shag:1.25,legW:1.12,tail:.8};
 SHAPES_BY.agriotherium={...ARCTO,szK:.94,L:47,leg:1.2,bulk:1,hump:1.4,belly:-.2,neck:14,headS:1.28,snout:.7,ear:.72,stop:1.1,claw:3.4,shag:.25,legW:1.08,legMix:.55,tail:.9};}
// B28 Einmessen (07.12.2026, Vorschlag, Regel 11): Klasse (☠) nach gemessener Kampfstärke, Ausgleichsfaktor je Sorte (wie DOG.BAL) nur für Ausreißer.
// Maßstab: ein frischer Bär der Klasse ☠k schlägt k talentierte Gladiatoren (Stufe 2, Leder, Gladius) in etwa der Hälfte der Kämpfe
// (Gladiator-Wert GE zwischen k−0,5 und k+0,5, Toleranz 0,15). Werte und Siegquoten: BAER_SORTEN.md, Abschnitt „Einmessen (B28)“. Notausschalter ?baerB28=0.
const B28_OFF=typeof location!=='undefined'&&/[?&]baerB28=0/.test(location.search);
const B28_SKULLS=B28_OFF?{}:{blacknewfoundland:2,cantabrian:2,marsican:2,pizzly:5,alaska:5};
// B30 (Wunsch von Thomas, 28.12.2026): so realistisch wie möglich, das Gewicht entscheidet, kein Bär bekommt einen Zuschlag. Ersetzt die Ausnahme für die Grizzlys vom 27.11.2026.
// Totenköpfe nach dem Gewicht der Sorte: ☠1 bis 80 kg · ☠2 bis 150 · ☠3 bis 300 · ☠4 unter 500 · ☠5 ab 500. Die Kampfstärke nach Gewicht rechnet baer-kampf.js (K.gewicht). Notausschalter ?baerB30=0 (Stand B28).
const B30_OFF=B28_OFF||typeof location!=='undefined'&&/[?&]baerB30=0/.test(location.search);
const skullsKg=kg=>kg<=80?1:kg<=150?2:kg<=300?3:kg<500?4:5;
const B28_BAL=B28_OFF||!B30_OFF?{}:{grizzly:1.25,californiagrizzly:1.2};// nur noch mit ?baerB30=0
const BREEDS=ROH.map(([id,name,bauart,kg0,cm0,up0,skulls0,w,step,desc])=>{const werte={};STATS.forEach(([k],i)=>werte[k]=w[i]);const skulls=B30_OFF?B28_SKULLS[id]??skulls0:skullsKg(kg0);
 return {id,name,bauart,group:BAUART[bauart],kg0,cm0,up0,skulls,skulls0,bal:B28_BAL[id]??1,werte,step,desc,built:!!SHAPES_BY[id],shape:SHAPES_BY[id]||null,soll:Math.round(kampfOf(werte)*10)/10};});
const breed=id=>BREEDS.find(b=>b.id===id)||BREEDS.find(b=>b.id==='brown');
const shapeOf=d=>{const B=breed((d?.bear||d)?.breed||d);return B._sh||(B._sh={...SHAPE0,...(B.shape||{})});};
BAER.BREEDS=BREEDS;BAER.STATS=STATS;BAER.KAMPF=KAMPF;BAER.kampfOf=kampfOf;BAER.BAUART=BAUART;BAER.SHAPE0=SHAPE0;BAER.SHAPE_INFO=SHAPE_INFO;BAER.breed=breed;BAER.shapeOf=shapeOf;
BAER.skullsOf=B=>(typeof B==='string'?breed(B):B).skulls;// seit B30 nach Gewicht (skulls0: Tabelle aus B0)
BAER.BAL=B28_BAL;BAER.B28_SKULLS=B28_SKULLS;BAER.B28_OFF=B28_OFF;BAER.B30_OFF=B30_OFF;BAER.skullsKg=skullsKg;

// ---------------------------------------------------------------- Fell und Köpfe (Sorten tragen sich in dist/baer-koepfe.js ein)
BAER.COATS={_:[{id:'brown',name:'Brown',w:1,base:'#6b4a2e',light:'#8c6843',shade:'#4c3320',dark:'#2c1d12',muzzle:'#a78760',claw:'#d8c8a2'}]};
BAER.HEADS={};
const NAMES=['Ursus','Brutus','Bruno','Goliath','Honeytooth','Grumble','Old Scratch','Mange','Lard','Widowmaker','Tiny','Nero','Maul','Clawdius','Otho','Gnasher','Winter','Hunger','Butcher','Sweetie','Moloch','Barrel','Crusher','Nap','Tallow','Bonecrack','Vespasian','Pudding','Gravel','Mercy'];
const hex2=n=>cl(Math.round(n),0,255).toString(16).padStart(2,'0');
const MIX=new Map();
function mix(a,b,t){const key=a+b+t;let v=MIX.get(key);if(v)return v;const pa=parseInt(a.slice(1,7),16),pb=parseInt(b.slice(1,7),16);
 v='#'+hex2(lerp(pa>>16,pb>>16,t))+hex2(lerp(pa>>8&255,pb>>8&255,t))+hex2(lerp(pa&255,pb&255,t));if(MIX.size>4000)MIX.clear();MIX.set(key,v);return v;}
const shadeHex=(h,f)=>'#'+[1,3,5].map(i=>hex2(parseInt(h.slice(i,i+2),16)*f)).join('');
BAER.mix=mix;

// ---------------------------------------------------------------- Einen Bären würfeln (Verfahren der Hunde: DOG.create)
// Größe und Gewicht: Faktor 0,88–1,12 um die Sortengröße, Gewicht wächst mit der Größe und etwas mit der Kraft-Anlage
function sizeOf(B,groesse,kraftCap,bulk){const f=cl(1+(groesse-50)*.005,.88,1.12);
 return {height:Math.round(B.cm0*f),upright:Math.round(B.up0*f),weight:Math.round(B.kg0*Math.pow(f,2.6)*(.94+.12*bulk)*(1+(kraftCap-B.werte.kraft)*.003))};}
function create(breedId='brown',seed=(Math.random()*4294967296)>>>0){const B=breed(breedId),r=mulberry(seed),caps={},stats={};
 for(const [k] of STATS){const m=B.werte[k];caps[k]=bern(r,m);stats[k]=Math.min(caps[k],bern(r,m-20));}
 const coats=BAER.COATS[B.id]||BAER.COATS._;let tw=coats.reduce((a,c)=>a+(c.w||1),0),x=r()*tw,coat=coats[0];for(const c of coats){x-=(c.w||1);if(x<=0){coat=c;break;}}
 const f=.93+r()*.14,colors={};for(const k of ['base','light','shade','dark','muzzle','claw','bib','leg','nose','ring','head','patch','belly','collar'])if(coat[k])colors[k]=k==='claw'||k==='nose'?coat[k]:shadeHex(coat[k],f);
 const groesse=bern(r,50,12),bulk=r(),sz=sizeOf(B,groesse,caps.kraft,bulk);
 return {id:'baer-'+seed.toString(36),seed,wv:1,breed:B.id,breedName:B.name,soll:B.soll,name:NAMES[Math.floor(r()*NAMES.length)],sex:r()<.6?'Boar':'Sow',ageYears:5+Math.floor(r()*14),
  groesse,bulk,height:sz.height,upright:sz.upright,weight:sz.weight,stats,caps,appearance:{coat:coat.id,coatName:coat.name,colors,scarSeed:Math.floor(r()*1e6)},wins:0,losses:0,kills:0,dead:false};}
// Talent wie DOG.talent: 63 ist der Durchschnitt der Sorte
const talent=D=>{const B=breed(D.breed);return Math.round(cl(63+3.5*STATS.reduce((a,[k])=>a+(D.caps[k]-B.werte[k]),0)/STATS.length,1,99));};
// Zeichenmaß: 47 Einheiten Schulterhöhe = Bezugsbär (105 cm)
const params=D=>{const k=shapeOf(D).szK;return {sz:k?D.height/(47*CM)*k:D.height/(47*CM)};};// szK (B15): nur Sorten, die es setzen
BAER.create=create;BAER.sizeOf=sizeOf;BAER.talent=talent;BAER.params=params;
// Bühnenfigur: ein Bär mit Haltung (wird vom Editor und später von Kampf und Käfig benutzt)
BAER.actor=(D,mode='stand')=>({id:D.id,bear:D,P:params(D),mode,pose:null,queue:[]});

// ---------------------------------------------------------------- Grundformen im Pixelraster (Rückmeldung Thomas 27.11.2026: Pixelgrafik wie die Gladiatoren)
// Übernommen von den Katzen (KATZE.PX in dist/katze.js, dort nach R und bone im Löwen aus 1.0): jede Form wird zeilenweise in ganze Rasterkästchen
// zerlegt, kein weicher Rand, kein Zurücklesen von Bildern. GS: Kantenlänge eines Kästchens in Zeichen-Einheiten (BAER.PX Welt-Einheiten, unabhängig
// von der Größe des Bären). M: Lage, Drehung und Spiegelung, wird auf die Punkte gerechnet statt auf die Zeichenfläche, damit alles im selben geraden
// Raster liegt; TS: Maßstab für Breiten. push/pop: Unterrahmen (Kopf, Unterkiefer) wie c.save/translate/rotate/scale.
BAER.PX=1;let GS=1,TS=1;const M=[1,0,0,1,0,0],MST=[],XS=[],XD=[],PB=[];
const txf=(x,y)=>M[0]*x+M[2]*y+M[4],tyf=(x,y)=>M[1]*x+M[3]*y+M[5];
function push(x,y,rot=0,sc=1){MST.push(M[0],M[1],M[2],M[3],M[4],M[5],TS);const co=Math.cos(rot)*sc,si=Math.sin(rot)*sc,e=txf(x,y),f=tyf(x,y),a=M[0]*co+M[2]*si,b=M[1]*co+M[3]*si,cc=-M[0]*si+M[2]*co,d=-M[1]*si+M[3]*co;
 M[0]=a;M[1]=b;M[2]=cc;M[3]=d;M[4]=e;M[5]=f;TS*=sc;}
function pop(){if(MST.length<7)return;TS=MST.pop();for(let i=5;i>=0;i--)M[i]=MST.pop();}
function spansPoly(c,P,n){const g=GS;let y0=1e9,y1=-1e9;for(let i=0;i<n;i++){const y=P[i*2+1];if(y<y0)y0=y;if(y>y1)y1=y;}
 for(let r=Math.round(y0/g),r1=Math.round(y1/g);r<r1;r++){const yc=(r+.5)*g;let m=0;
  for(let i=0,j=n-1;i<n;j=i++){const ay=P[i*2+1],by=P[j*2+1];if((ay>yc)!==(by>yc)){const x=P[i*2]+(yc-ay)/(by-ay)*(P[j*2]-P[i*2]),d=ay>yc?1:-1;let k=m++;while(k>0&&XS[k-1]>x){XS[k]=XS[k-1];XD[k]=XD[k-1];k--;}XS[k]=x;XD[k]=d;}}
  let w=0,st=0;for(let k=0;k<m;k++){if(w===0)st=XS[k];w+=XD[k];if(w===0){const xa=Math.round(st/g),xb=Math.round(XS[k]/g);if(xb>xa)c.rect(xa*g,r*g,(xb-xa)*g,g);}}}}
function spansDisk(c,x,y,r){const g=GS;if(r<g*.62){c.rect(Math.round(x/g-.5)*g,Math.round(y/g-.5)*g,g,g);return;}
 for(let q=Math.round((y-r)/g),q1=Math.round((y+r)/g);q<q1;q++){const dy=(q+.5)*g-y,h2=r*r-dy*dy;if(h2<=0)continue;const hw=Math.sqrt(h2),xa=Math.round((x-hw)/g),xb=Math.round((x+hw)/g);if(xb>xa)c.rect(xa*g,q*g,(xb-xa)*g,g);}}
function poly(c,pts,col){const n=pts.length;for(let i=0;i<n;i++){const x=pts[i][0],y=pts[i][1];PB[i*2]=txf(x,y);PB[i*2+1]=tyf(x,y);}c.fillStyle=col;c.beginPath();spansPoly(c,PB,n);c.fill();}
function disk(c,x,y,r,col){c.fillStyle=col;c.beginPath();spansDisk(c,txf(x,y),tyf(x,y),r*TS);c.fill();}
function rr(c,x,y,w,h,col){const g=GS,cx=txf(x+w/2,y+h/2),cy=tyf(x+w/2,y+h/2),W=Math.max(1,Math.round(w*TS/g)),H=Math.max(1,Math.round(h*TS/g));c.fillStyle=col;c.fillRect(Math.round(cx/g-W/2)*g,Math.round(cy/g-H/2)*g,W*g,H*g);}
// Dünne Linie als Kette von Kästchen (wie bone im Löwen aus 1.0)
function seg(c,x,y,xx,yy,w,col){const g=GS,a=txf(x,y),b=tyf(x,y),d=txf(xx,yy),e=tyf(xx,yy),s=Math.max(1,Math.round(w*TS/g))*g,n=Math.max(1,Math.ceil(Math.hypot(d-a,e-b)/g));c.fillStyle=col;c.beginPath();
 for(let i=0;i<=n;i++)c.rect(Math.round((a+(d-a)*i/n-s/2)/g)*g,Math.round((b+(e-b)*i/n-s/2)/g)*g,s,s);c.fill();}
function limb(c,x,y,xx,yy,w1,w2,col){const a=txf(x,y),b=tyf(x,y),d=txf(xx,yy),e=tyf(xx,yy);w1*=TS;w2*=TS;
 const dx=d-a,dy=e-b,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;PB[0]=a+nx*w1/2;PB[1]=b+ny*w1/2;PB[2]=d+nx*w2/2;PB[3]=e+ny*w2/2;PB[4]=d-nx*w2/2;PB[5]=e-ny*w2/2;PB[6]=a-nx*w1/2;PB[7]=b-ny*w1/2;
 c.fillStyle=col;c.beginPath();spansPoly(c,PB,4);spansDisk(c,a,b,w1/2);spansDisk(c,d,e,w2/2);c.fill();}
// Gelenk aus zwei Knochen (wie ik in dist/hund.js)
function ik(jx,jy,fx,fy,a,b,dir){let dx=fx-jx,dy=fy-jy,dd=Math.hypot(dx,dy);const mx=a+b-.05;if(dd>mx){fx=jx+dx/dd*mx;fy=jy+dy/dd*mx;dx=fx-jx;dy=fy-jy;dd=mx;}dd=Math.max(dd,Math.abs(a-b)+.1);
 const th=Math.atan2(dy,dx),al=Math.acos(cl((a*a+dd*dd-b*b)/(2*a*dd),-1,1)),an=th+dir*al;return {kx:jx+Math.cos(an)*a,ky:jy+Math.sin(an)*a,fx,fy};}
BAER.prim={rr,poly,disk,seg,limb,hrand,push,pop};

// ---------------------------------------------------------------- Haltungen
// Jede Haltung ist ein Satz Zahlen; Übergänge mischen die Zahlen weich. Die Hinterfüße stehen in allen Haltungen
// an derselben Stelle (ax), nichts rutscht: Beim Hinsetzen sinkt der Hintern hinter die Füße, beim Aufrichten hebt sich der Rumpf darüber.
// hx,hy Becken · p Neigung des Rumpfs (0 waagerecht) · bend Buckel der Wirbelsäule · ax,ay Sprunggelenk hinten · wx,wy Handgelenk vorn
// pa Neigung der Vorderpranke · ne Hals (Winkel nach oben) · he Kopf (Winkel nach oben) · sag Bauch sackt durch
const MODES=['stand','sit','lie','rear'];
function poseSet(mode,SH){const lf=SH.leg,L=SH.L,A0=-L/2-3.5,rH=12*SH.bulk,reach=27*lf;
 if(mode==='sit'){const hx=A0-12.5*lf,hy=-rH*.86,p=1.0,sx=hx+L*Math.cos(p),sy=hy-L*Math.sin(p);return {hx,hy,p,bend:4.5,ax:A0,ay:-5.2,wx:sx+5,wy:sy+23.5*lf,pa:-1.2,ne:.42,he:-.16,sag:2};}
 if(mode==='lie'){const hx=-L/2-1,hy=-rH*.84;return {hx,hy,p:0,bend:-.4,ax:A0,ay:-5,wx:hx+L+15*lf,wy:-5.2,pa:0,ne:-.3,he:-.03,sag:3};}
 if(mode==='rear'){const hx=A0+3,hy=-(5.2+reach*.94),p=1.4,sx=hx+L*Math.cos(p),sy=hy-L*Math.sin(p);return {hx,hy,p,bend:1.8,ax:A0,ay:-5.2,wx:sx+9.5,wy:sy+17*lf,pa:-1.25,ne:.95,he:-.12,sag:3.2};}
 const rb=SH.rump||0,hx=-L/2,hy=-(5.2+reach*.9)-rb,p=.02-rb/L;return {hx,hy,p,bend:0,ax:A0,ay:-5.2,wx:hx+L*Math.cos(p)-.5,wy:-5.4,pa:0,ne:-.32,he:-.3,sag:0};}
const KEYS=['hx','hy','p','bend','ax','ay','wx','wy','pa','ne','he','sag'];
const ease=u=>u*u*u*(u*(u*6-15)+10);
// Aktuelle Haltung (gemischt). Schwere Bären brauchen länger.
function curPose(a,t,SH){const P=a.pose;if(!P||P.mode!==a.mode&&!P.to){const set=poseSet(a.mode,SH);a.pose={mode:a.mode,cur:set,to:null};return set;}
 if(P.to){const u=cl((t-P.t0)/P.dur,0,1),e=ease(u),cur={};for(const k of KEYS)cur[k]=lerp(P.from[k],P.to[k],e);
  const dw=Math.abs(P.to.wx-P.from.wx)+Math.abs(P.to.wy-P.from.wy);if(dw>4&&P.to.wy>-8&&P.from.wy>-8)cur.wy-=Math.sin(Math.PI*u)*Math.min(5,dw*.25);// Pranke wird gehoben, nicht geschoben
  P.cur=cur;if(u>=1){P.to=null;P.cur=poseSet(P.mode,SH);if(a.queue.length)setMode(a,a.queue.shift(),t,true);}return P.cur;}
 return P.cur=poseSet(P.mode,SH);}
// Haltung wechseln. Zwischen Liegen und Aufgerichtet geht es über den Stand (kein Sprung).
function setMode(a,mode,t=performance.now()/1000,queued=false){if(!MODES.includes(mode))return;const SH=a.SH||shapeOf(a.bear);if(!queued)a.queue.length=0;
 const from={...curPose(a,t,SH)},was=a.pose?.mode||a.mode;if(mode===was&&!a.pose?.to)return;
 if(!queued&&((was==='lie'&&mode==='rear')||(was==='rear'&&mode==='lie'))){a.queue.push(mode);mode='stand';}
 const heavy=cl(a.bear.weight/400,.3,2),dur=((mode==='rear'||was==='rear'?1.5:1.0)+.45*heavy)/(a.rate||1);
 a.mode=mode;a.pose={mode,from,to:poseSet(mode,SH),t0:t,dur,cur:from};}
BAER.MODES=MODES;BAER.setMode=setMode;BAER.poseSet=poseSet;
BAER.snap=(a,mode)=>{a.mode=mode;a.pose=null;a.queue.length=0;};
BAER.moving=a=>!!(a.pose&&a.pose.to)||a.queue.length>0;

// ---------------------------------------------------------------- Gangarten (Muster wie GAITS/cyc2 in dist/hund.js, eigene Bärenwerte)
// off: Versatz je Bein [hinten fern, vorn fern, hinten nah, vorn nah] · duty: Anteil am Boden · stride: Weg des Fußes am Boden · v: Tempo (Einheiten je Sekunde)
// roll: Abrollen (Ferse bzw. Handgelenk hebt sich, die Zehen bleiben stehen) · curl: Pranke klappt im Schwung ein · hs, fs: Füße greifen weiter vor
// Passgang: Hinter- und Vorderbein einer Seite fast zusammen, drei Füße am Boden. Galopp: erst beide Hinterbeine, dann beide Vorderbeine, dann Schwebephase.
const GAITS={walk:{name:'Pace walk',de:'Passgang',off:[.1,0,.6,.5],duty:.66,stride:25,lift:4,roll:.75,curl:.35,v:42,hs:0,fs:0},
 run:{name:'Gallop',de:'Galopp',off:[.55,.12,.45,0],duty:.34,stride:31,lift:7.5,roll:.9,curl:.5,v:250,hs:0,fs:2},
 up:{name:'Upright walk',de:'Aufrecht gehen',off:[0,0,.5,0],duty:.7,stride:9,lift:2.2,roll:.45,curl:.1,v:14,hs:0,fs:0}};
// Gestreckter Galopp beim Angriff (B3c2, a.sprint = 1): längerer Sprung, kürzer am Boden (längere Schwebephase), Pranken greifen weiter vor.
// Ein gemeinsames Arbeitsobjekt, kein neues Objekt je Bild. Bei s = 0 ist es genau der normale Galopp.
const SG={...GAITS.run};
function sprintGait(s){const R=GAITS.run;if(!(s>.001))return R;SG.stride=R.stride*(1+.2*s);SG.duty=R.duty-.07*s;SG.lift=R.lift*(1+.2*s);SG.fs=R.fs+1*s;SG.hs=R.hs+.5*s;return SG;}
const FOOT_H=9.6,FOOT_V=6.6,Z1={dx:0,up:0,a:0,st:false};
// Ein Fuß im Takt: sS Schrittweite (0–1), sL Hub (0–1)
function footCyc(G,c,i,sS,sL,lf){const u=((c+G.off[i])%1+1)%1,st=G.stride*lf*sS;
 if(u<G.duty){const s=u/G.duty,q=s>.72?(s-.72)/.28:0;return {dx:st*(.5-s),up:0,a:-G.roll*q*q*sL,st:true};}
 const v=(u-G.duty)/(1-G.duty),w=v*v*(3-2*v),sn=Math.sin(Math.PI*v);return {dx:st*(w-.5),up:G.lift*lf*sL*sn,a:(-G.roll*(1-w)-G.curl*sn)*sL,st:false};}
const smooth=u=>u*u*(3-2*u);
// Befehle: go = null | 'walk' | 'run' | 'up'. Der Bär hält erst an, wechselt die Haltung und läuft dann los.
BAER.GAITS=GAITS;
BAER.go=(a,kind)=>{a.go=GAITS[kind]?kind:null;a.want=null;};
BAER.pose=(a,mode)=>{if(MODES.includes(mode)){a.go=null;a.want=mode;}};
BAER.turn=a=>{a.turnWant=true;};
BAER.facing=a=>a.facing||1;
// Einen Zeitschritt rechnen (einmal je Bild vor dem Zeichnen). Kosten: ein paar Rechnungen, kein Zeichnen.
function step(a,dt,t){dt=cl(dt,0,.05);const D=a.bear,SH=a.SH||shapeOf(D),lf=SH.leg,heavy=cl(D.weight/400,.3,2),hs=Math.sqrt(heavy);let v=a.v||0;
 const need=a.want||(a.go?(a.go==='up'?'rear':'stand'):null),busy=BAER.moving(a);let vT=0;
 if(need&&a.mode!==need){if(v<1&&!busy&&!a.turn){v=0;setMode(a,need,t);}}
 else{if(a.want)a.want=null;if(a.go&&!busy)vT=GAITS[a.go].v*(a.pace||1);}
 // Wenden: im Sitzen und Liegen erst aufstehen
 if(a.turnWant&&!a.turn){if(a.mode==='sit'||a.mode==='lie'){if(!busy&&!a.want)a.want='stand';}else if(!busy){a.turnWant=false;a.turn={t0:t,dur:(.9+.5*heavy)/(a.rate||1),from:a.facing||1};}}
 if(a.turn){const u=(t-a.turn.t0)/a.turn.dur;a.tl=Math.sin(Math.PI*cl(u,0,1));if(u>=.5)a.facing=-a.turn.from;if(u>=1){a.turn=null;a.tl=0;}}
 // Tempo: schwere Bären kommen langsam in Fahrt und bremsen langsam
 if(v<1)a.bdir=a.back?-1:1;const bd=a.bdir||1;if(bd!==(a.back?-1:1))vT=0;// rückwärts (B3c3): Richtungswechsel erst im Stand
 const v0=v,acc=(30+.6*Math.max(vT,v))/hs*(vT<v?1.3:1);v+=cl(vT-v,-acc*dt,acc*dt);a.v=v;
 if(v<.5&&!a.turn)a.gk=a.mode==='rear'?'up':'quad';const up=a.gk==='up';
 a.gs=smooth(cl(v/(up?8:27),0,1));const mt=!up&&v>85?1:0;a.mix=cl((a.mix||0)+cl(mt-(a.mix||0),-dt*2.2,dt*2.2),0,1);
 const st=a.sprint&&!up&&a.mix>.6?1:0,sp=a.spr=cl((a.spr||0)+cl(st-(a.spr||0),-dt*2.5,dt*2.5),0,1),RG=sprintGait(sp);
 const len=(up?GAITS.up.stride/GAITS.up.duty:lerp(GAITS.walk.stride/GAITS.walk.duty,RG.stride/RG.duty,smooth(a.mix)))*lf*Math.max(a.gs,.3);
 a.cyc=(a.cyc||0)+bd*v*dt/len+(a.turn?dt*1.3*a.tl*(1-a.gs):0);a.dist=(a.dist||0)+bd*v*dt*(a.facing||1);
 // Fell und Speck: Feder, angeregt vom Auf und Ab des Gangs (q) und vom Anfahren und Bremsen (qx)
 const c=a.cyc,m=smooth(a.mix),w=a.gs*(1-m),r=a.gs*m,tq=up?.5*a.gs*Math.sin(2*TAU*c):w*.7*Math.sin(2*TAU*c)+r*2.2*(1+1.4*sp)*lerp(1,cl(hs*hs/.36,1,3.5),sp)*Math.sin(TAU*(c-.2));// im Sturm wackeln Fell, Speck und Buckel deutlich stärker
 const tx=cl(-(v-v0)/Math.max(dt,1e-3)*.012-v*.005,-3.5,3.5),om=10/hs,dm=2*.25*om;
 a.qv=(a.qv||0)+(om*om*(tq-(a.q||0))-dm*(a.qv||0))*dt;a.q=cl((a.q||0)+a.qv*dt,-4-3*sp,4+3*sp);
 a.qxv=(a.qxv||0)+(om*om*(tx-(a.qx||0))-dm*(a.qxv||0))*dt;a.qx=cl((a.qx||0)+a.qxv*dt,-4,4);}
BAER.step=step;
// Stauchung beim Wenden: der Bär dreht sich um die Hochachse, in der Seitenansicht wird er kurz schmal
const turnScale=(a,t)=>{if(!a.turn)return a.facing||1;const u=cl((t-a.turn.t0)/a.turn.dur,0,1),f=a.turn.from*Math.cos(Math.PI*smooth(u));return Math.abs(f)<.04?(f<0?-.04:.04):f;};
BAER.turnScale=turnScale;
// Echte Drehung über die Vorderansicht (Rückmeldung Thomas 27.11.2026): b Drehwinkel des Rumpfs (0 Seite … π/2 von vorn … π andere Seite),
// h Drehwinkel des Kopfes: er führt, dreht zuerst zum Betrachter und kommt zuerst in der neuen Richtung an. F: Blickrichtung vor dem Wenden.
const yawOf=(a,t)=>{const u=cl((t-a.turn.t0)/a.turn.dur,0,1),b=Math.PI*smooth(u);return {F:a.turn.from,b,h:Math.min(Math.PI,b+.6*Math.sin(Math.PI*u))};};
BAER.yaw=(a,t)=>a.turn?yawOf(a,t):null;

// ---------------------------------------------------------------- Mimik: wittern, gähnen, Lefzen heben, Ohren spielen
const EXPR={sniff:{de:'Wittern',dur:2.8},yawn:{de:'Gähnen',dur:3.4},snarl:{de:'Lefzen',dur:2.6},ears:{de:'Ohren',dur:1.6}};
BAER.EXPR=EXPR;BAER.express=(a,kind,t)=>{if(EXPR[kind])a.expr={kind,t0:t,dur:EXPR[kind].dur};};
function faceOf(a,t,ph){const F={mouth:0,lip:0,ear:0,blink:0,nose:0,dne:0,dhe:0},bt=(t+ph*3)%4.3;if(t>0&&bt>4.17)F.blink=1;
 const X=a.expr;if(!X)return F;const u=(t-X.t0)/X.dur;if(u>=1||u<0){if(u>=1)a.expr=null;return F;}
 const ramp=X.kind==='yawn'?.36:.22,e=smooth(cl(u/ramp,0,1))*smooth(cl((1-u)/ramp,0,1));
 if(X.kind==='sniff'){F.dne=.3*e;F.dhe=.5*e;F.nose=Math.sin(t*20)*.4*e;F.ear=.8*e;}
 else if(X.kind==='yawn'){F.mouth=e;F.dhe=.3*e;F.dne=.1*e;F.ear=-.6*e;if(e>.45)F.blink=1;}
 else if(X.kind==='snarl'){F.lip=e*(.9+.1*Math.sin(t*31));F.mouth=.2*e;F.ear=-e;F.dne=-.08*e;F.dhe=-.06*e;}
 else F.ear=Math.sin(u*TAU*2)*e;
 return F;}

// ---------------------------------------------------------------- Überlagerung für Angriffe (B3, dist/baer-kampf.js)
// a.over: Zahlen, die auf die Haltung addiert werden (Schlüssel wie oben), dazu nx,ny (nahe Vorderpranke), fx,fy (ferne Vorderpranke),
// na (Winkel der nahen Pranke), mouth, lip, ear (Mimik). a.rate: Haltungswechsel und Wenden schneller (Kampf).
function overPose(C,O){const R={};for(const k of KEYS)R[k]=C[k]+(O[k]||0);return R;}
// ---------------------------------------------------------------- Skelett
function rig(a,t,SH){const O=a.over,C=O?overPose(curPose(a,t,SH),O):curPose(a,t,SH),lf=SH.leg,L=SH.L,D=a.bear,ph=(D.seed%97)*.13;
 const breathe=Math.sin(t*1.45+ph),still=1-cl(Math.abs(C.p-.02)*.4,0,.5),F=faceOf(a,t,ph);
 if(O){if(O.blink>.5)F.blink=1;if(O.mouth)F.mouth=Math.max(F.mouth,O.mouth);if(O.lip)F.lip=Math.max(F.lip,O.lip);if(O.ear)F.ear+=O.ear;}
 // Gang: Füße im Takt, Rumpf wippt, nickt und (im Galopp) rollt und krümmt sich
 const gs=a.gs||0,gl=Math.max(gs,a.tl||0);let dhy=0,dp=0,dbend=0,dne=0,dhe=0,hsx=0,fsx=0,F4=null;
 if(gl>.002){const c=a.cyc||0,up=a.gk==='up',m=up?0:smooth(a.mix||0),w=gs*(1-m),r=gs*m,sp=a.spr||0,W=GAITS.walk,R=sprintGait(sp),U=GAITS.up;
  if(up){dhy=gs*(4.8+.4*Math.sin(2*TAU*c));dp=.045*gs*Math.sin(TAU*c);dne=-.03*gs*Math.sin(TAU*c);
   F4=[footCyc(U,c,0,gs,gl,lf),Z1,footCyc(U,c,2,gs,gl,lf),Z1];}
  else{dhy=w*(1.5+.7*Math.sin(2*TAU*c))+r*(2.6-2.6*Math.cos(TAU*(c-.36)))+r*sp*1.2;dp=w*.025*Math.sin(2*TAU*c+1.2)+r*.13*Math.cos(TAU*(c-.67));
   // Sturm: Rumpf tiefer, Rücken streckt und krümmt sich stärker, Hals und Kopf tief und nach vorn gestreckt
   dbend=r*(.8+2.2*(1+.5*sp)*Math.cos(TAU*(c-.36)));dne=w*(-.05+.04*Math.sin(2*TAU*c+.8))+r*(.2-.1*Math.cos(TAU*(c-.67)))-r*sp*.3;dhe=.05*w*Math.sin(TAU*c)+.12*r+.14*r*sp;hsx=r*R.hs;fsx=r*R.fs;
   F4=[0,1,2,3].map(i=>{if(m<.001)return footCyc(W,c,i,gs,gl,lf);const B=footCyc(R,c,i,gs,gl,lf);if(m>.999)return B;const A=footCyc(W,c,i,gs,gl,lf);
    return {dx:lerp(A.dx,B.dx,m),up:lerp(A.up,B.up,m),a:lerp(A.a,B.a,m),st:m<.5?A.st:B.st};});}}
 const p=C.p+dp,bend=C.bend+dbend,Tx=Math.cos(p),Ty=-Math.sin(p),Nx=-Math.sin(p),Ny=-Math.cos(p),fem=14*lf,tib=13*lf,hum=13*lf,rad=14*lf,Ty0=Math.abs(Math.sin(C.p));
 let hx=C.hx,hy=C.hy+breathe*.12+dhy;
 // Hinterfüße stehen fest: reicht das Bein im Übergang nicht, gibt das Becken nach, nicht der Fuß
 if(!F4){const jx=hx+2*Tx-2.5*Nx,jy=hy+2*Ty-2.5*Ny,dx=C.ax-jx,dy=C.ay-jy,d=Math.hypot(dx,dy),mx=fem+tib-.4;if(d>mx){hx+=dx/d*(d-mx);hy+=dy/d*(d-mx);}}
 const sx=hx+L*Tx,sy=hy+L*Ty;
 // Abrollen: hebt sich Ferse oder Handgelenk (Winkel < 0), bleibt die Zehenspitze stehen und das Gelenk wandert nach oben
 const leg=(front,near)=>{const off=near?0:1,g=F4&&F4[(near?2:0)+(front?1:0)],ga=g&&g.a<0?g.a:0;
  if(front){const jx=sx-1*Tx-1.2*Nx+off*1.2,jy=sy-1*Ty-1.2*Ny-off*.6;let fx=C.wx-off*(3.2-6*Ty0),fy=C.wy-off*Ty0*1.5;if(O){fx+=(near?O.nx:O.fx)||0;fy+=(near?O.ny:O.fy)||0;}
   if(g){fx+=g.dx+fsx+FOOT_V*(1-Math.cos(ga));fy+=FOOT_V*Math.sin(ga)-g.up;}const r=ik(jx,jy,fx,fy,hum,rad,1);
   return {front,near,jx,jy,kx:r.kx,ky:Math.min(r.ky,-6.4*SH.legW),fx:r.fx,fy:Math.min(r.fy,-5.2*SH.legW),ang:C.pa+(g?g.a:0)+(O&&near&&O.na||0),st:g?g.st:true,px:r.fx+FOOT_V*Math.cos(ga)};}
  const jx=hx+2*Tx-2.5*Nx-off*1.2,jy=hy+2*Ty-2.5*Ny-off*.5;let fx=C.ax+off*3.4,fy=C.ay;
  if(g){fx+=g.dx+hsx+FOOT_H*(1-Math.cos(ga));fy+=FOOT_H*Math.sin(ga)-g.up;}const r=ik(jx,jy,fx,fy,fem,tib,-1);
  return {front,near,jx,jy,kx:r.kx,ky:Math.min(r.ky,-7*SH.legW),fx:r.fx,fy:Math.min(r.fy,-5*SH.legW),ang:g?g.a:0,st:g?g.st:true,px:r.fx+FOOT_H*Math.cos(ga)};};
 const nbx=sx+3*Tx+3*Nx,nby=sy+3*Ty+3*Ny,nod=breathe*.015*still,ne=C.ne+nod+dne+F.dne;
 const hcx=nbx+SH.neck*Math.cos(ne),hcy=nby-SH.neck*Math.sin(ne);
 return {C,p,bend,Tx,Ty,Nx,Ny,hx,hy,sx,sy,L,breathe,legs:[leg(false,false),leg(true,false),leg(false,true),leg(true,true)],nbx,nby,hcx,hcy,he:C.he+nod+dhe+F.dhe,face:F,
  cx:(hx+sx)/2,lie:cl(1-Math.abs(hy+10)/8,0,1)*(1-cl(p,0,1))};}
BAER.rig=(a,t)=>rig(a,t,a.SH||shapeOf(a.bear));

// ---------------------------------------------------------------- Zeichner
const G=-.25;// nichts reicht unter den Boden: Speck und Fell legen sich auf
function drawBear(c,a,px,py,k,face,opt={}){const D=a.bear,col=D.appearance.colors,SH=a.SH||shapeOf(D),sz=(a.P||(a.P=params(D))).sz,t=opt.time??performance.now()/1000;
 const R=rig(a,t,SH),{Tx,Ty,Nx,Ny,hx,hy,sx,sy,L,C}=R,bk=SH.bulk,lw=SH.legW,seed=D.seed%1000,q=a.q||0,qx=a.qx||0;
 // Wenden: Punkt (x, Tiefe z zur nahen Seite) liegt im Bild bei x·bc + z·bs; Breiten bleiben, darum wird der Bär von vorn breit statt schmal
 const Y=a.turn?yawOf(a,t):null,F=Y?Y.F:(a.facing||1),cb=Y?Math.cos(Y.b):1,sb=Y?Math.sin(Y.b):0,ch=Y?Math.cos(Y.h):1,bc=F*cb,bs=-F*sb,ts=bc,zw=8.5*bk;
 const base=col.base,light=col.light,shade=col.shade,dark=col.dark,legC=col.leg||mix(base,dark,.34),farC=col.leg?mix(col.leg,'#000000',.32):mix(dark,shade,.45),clawC=col.claw;// leg: eigene Beinfarbe (B11 Panda)
 c.save();c.translate(px,py);c.scale(k,k);
 if(!opt.noShadow){c.fillStyle='#1c140c50';c.beginPath();c.ellipse(face*ts*R.cx*sz,1.2,(L*.5+18+R.lie*8)*sz*(1-cl(R.p,0,1.4)*.35)*Math.max(.42,Math.abs(ts)),(4.2+R.lie)*sz,0,0,TAU);c.fill();}
 c.scale(face*sz,sz);GS=(opt.px||BAER.PX)/sz;MST.length=0;
 let curZ=0;const lay=z=>{curZ=z;M[0]=bc;M[1]=0;M[2]=0;M[3]=1;M[4]=bs*z;M[5]=0;TS=1;};lay(0);
 const gy=y=>Math.min(y,G);
 // Runde Masse: nur die Mitte dreht mit, die Rundung bleibt (von vorn ist der Rumpf rund, nicht flach)
 const blob=(x,y,r,cc)=>{const X=M[0]*x+M[4],m0=M[0],m4=M[4],pts=[];for(let i=0;i<16;i++){const an=i/16*TAU;pts.push([X+Math.cos(an)*r,gy(y+Math.sin(an)*r)]);}M[0]=1;M[4]=0;poly(c,pts,cc);M[0]=m0;M[4]=m4;};
 // ---- Pranke und Fuß mit Krallen
 function claws(x,y,dx,dy,h,n){const len=SH.claw;const z0=curZ;for(let i=0;i<n;i++){const o=(i-(n-1)/2)*h*.24,bx=x-dy*o,by=y+dx*o;if(bs)M[4]=bs*(z0+(i-(n-1)/2)*1.6*lw);
  if(SH.sickle&&n===4){// B10 Sichelkralle (nur vorn): erst flach nach vorn, dann nach unten gebogen, Spitze schmal
   const mx=bx+dx*len*.55-dy*len*.05,my=by+dy*len*.55+dx*len*.05+len*.08;seg(c,bx,by,mx,gy(my),.85,clawC);seg(c,mx,gy(my),mx+dx*len*.38-dy*len*.3,gy(my+dy*len*.38+dx*len*.3+len*.42),.6,clawC);}
  else seg(c,bx,by,bx+dx*len*.8-dy*len*.12,gy(by+dy*len*.8+dx*len*.12+len*.28),.75,clawC);}M[4]=bs*z0;}
  // Farbe nach Tiefe: beim Wenden wird das nahe Bein zum fernen, ohne Farbsprung
 const upN=col.leg?(SH.legMix?mix(base,col.leg,SH.legMix):col.leg):mix(base,legC,.35);// legMix (B14 Pizzly): Oberschenkel nur teils in der Beinfarbe
 function drawLeg(l){const dz=l.near?1:-1,dq=Math.round(cl((dz*cb+1)/2+(l.front?.5:-.3)*sb,0,1)*8)/8,cc=dq>=1?legC:dq<=0?farC:mix(farC,legC,dq),up=dq>=1?upN:dq<=0?farC:mix(farC,upN,dq);lay(dz*zw);
  if(l.front){limb(c,l.jx,Math.min(l.jy,-8*lw*bk),l.kx,l.ky,16*lw*bk,12.5*lw,up);limb(c,l.kx,l.ky,l.fx,l.fy,12.5*lw,10.4*lw,cc);
   const dx=Math.cos(l.ang),dy=-Math.sin(l.ang),pr=3.1*lw,x0=l.fx-dx*1.2,y0=l.fy-dy*1.2+2.2,x1=l.fx+dx*6.6,y1=l.fy+dy*6.6+2.2,gp=y=>Math.min(y,-pr);
   limb(c,x0-dx*2.6,gp(y0-dy*2.6),x1,gp(y1),6.2*lw,5.2*lw,cc);claws(x1+dx*2,gp(y1)+dy*2+.2,dx,dy,5.2*lw,4);if(SH.paw)pawFur(x0-dx*2.6,gp(y0-dy*2.6),x1+dx*1.6,gp(y1),dx,dy,pr,cc);}
  else{limb(c,l.jx,Math.min(l.jy,-10*lw*bk),l.kx,l.ky,20*lw*bk,14*lw,up);limb(c,l.kx,l.ky,l.fx,l.fy,13.5*lw,10*lw,cc);
   {const fr=2.9*lw,dx=Math.cos(l.ang),dy=-Math.sin(l.ang),y0=l.fy+2.2,gf=y=>Math.min(y,-fr),xt=l.fx+dx*9.6,yt=gf(y0+dy*9.6+.4);// Sohle: Ferse bis Zehen, rollt beim Gehen ab
    limb(c,l.fx-dx*3.6,gf(y0-dy*3.6),xt,yt,5.8*lw,4.8*lw,cc);claws(xt+dx*1.8,yt+dy*1.8+.1,dx,dy,4.8*lw,3);if(SH.paw)pawFur(l.fx-dx*3.6,gf(y0-dy*3.6),xt+dx*1.2,yt,dx,dy,fr,cc);}}}
 // B14 Pfotenfell (SH.paw, Eisbär): dichtes Haar über den Zehen und unter der Sohle, Krallen schauen nur vorn heraus; hängt am Boden (gy) fest
 function pawFur(xa,ya,xb,yb,dx,dy,r,cc){const hc=mix(cc,light,.35),n=5,P=SH.paw;for(let i=0;i<=n;i++){const u=i/n,x=lerp(xa,xb,u),y=lerp(ya,yb,u)+r*.9,h=hrand(i*5.3+seed+xa*.1);
   seg(c,x,gy(y-.2),x-dx*(.6+h)*P,gy(y+(.7+.8*h)*P),.8,i%2?hc:mix(cc,shade,.45));}seg(c,xb,gy(yb-r*.6),xb+dx*1.1*P,gy(yb+r*.5),.9,hc);}
 // Reihenfolge nach Tiefe: von der Seite ferne Beine, Rumpf, nahe Beine; von vorn Hinterbeine, Rumpf, Vorderbeine
 const dep=l=>(l.jx-R.cx)*sb+(l.near?zw:-zw)*cb,LS=Y?[...R.legs].sort((p,q)=>dep(p)-dep(q)):R.legs;
 for(const l of LS)if(Y?dep(l)<0:!l.near)drawLeg(l);lay(0);
 // ---- Rumpf: Wirbelsäule als Bogen vom Becken zur Schulter, oben Rücken mit Buckel, unten Bauch
 const top=[],bot=[],n=14,mx=(hx+sx)/2+Nx*R.bend*2,my=(hy+sy)/2+Ny*R.bend*2,br=R.breathe*.35,hump=Math.max(0,SH.hump-q*.35);
 for(let i=0;i<=n;i++){const u=i/n,q=1-u,x=q*q*hx+2*u*q*mx+u*u*sx,y=q*q*hy+2*u*q*my+u*u*sy;
  let tx=2*q*(mx-hx)+2*u*(sx-mx),ty=2*q*(my-hy)+2*u*(sy-my);const tl=Math.hypot(tx,ty)||1;tx/=tl;ty/=tl;const nx=ty,ny=-tx;// zeigt zum Rücken
  const rt=(12.4-1.1*Math.sin(Math.PI*cl(u/.7,0,1))+1.4*u)*bk+hump*Math.exp(-Math.pow((u-.82)/.22,2));
  const rb=(13+(1.8+SH.belly+C.sag)*Math.sin(Math.PI*cl((u-.05)/.9,0,1))+(br+q*1.1)*Math.sin(Math.PI*u))*bk;
  top.push([x+nx*rt,gy(y+ny*rt)]);bot.push([x-nx*rb,gy(y-ny*rb)]);}
 disk(c,hx-Tx*10.5*bk+Nx*5*bk,hy-Ty*10.5*bk+Ny*5*bk,2.4*SH.tail,shade);// Stummelschwanz
 blob(hx,hy,12.6*bk,base);blob(sx,sy,13.6*bk,base);
 if(sb>.02){// von vorn: Schultern und Buckel als runde Masse, der Rumpf ist so breit wie hoch (sonst bliebe vom Buckel nur eine Spitze)
  let ui=0;for(let i=1;i<=n;i++)if(top[i][1]<top[ui][1])ui=i;const [ux,uy]=top[ui],hr=(8+3*sb)*bk;blob(ux,uy+hr-.4,hr,base);
  for(const sd of [-1,1]){M[4]=bs*sd*3.5*bk;blob(sx,sy+1.5*bk,12.5*bk,base);blob(hx,hy,11.5*bk,base);}M[4]=0;
  limb(c,hx,Math.min(hy,-11.5*bk),sx,Math.min(sy,-12.5*bk),23*bk,25*bk,base);}// Rumpf als runde Walze zwischen Becken und Schulter
 const wide=Math.abs(bc)>.15,strip=Math.abs(bc)>.5;// fast von vorn ist die Seitenfläche nur noch ein Strich: weglassen, die runden Massen tragen die Form
 if(wide)poly(c,[...top,...[...bot].reverse()],base);
 // Brust vorn (zwischen Schulter und Hals) und Hals
 // Kopf führt die Drehung: Hals schwenkt mit dem Kopfwinkel
 const HX=bc*R.nbx+F*ch*(R.hcx-R.nbx),nw=24*bk;M[0]=1;M[4]=0;limb(c,bc*(sx+Tx*1),Math.min(sy+Ty*1,-nw/2),HX,Math.min(R.hcy,-7.75*SH.headS),nw,15.5*SH.headS,base);
 lay(0);
 // Schattierung: Bauch dunkler, Rücken und Buckel heller
 if(strip)poly(c,bot.slice(1,n).map(([x,y])=>[x+Nx*3.4,gy(y+Ny*3.4)]).concat(bot.slice(1,n).reverse()),SH.lightBelly&&col.bib?col.bib:(col.belly||shade));// lightBelly (B15 Höhlenbär): heller Bauch; belly (B20 Atlasbär): eigene Bauchfarbe
 if(strip)poly(c,top.slice(2,n).concat(top.slice(2,n).reverse().map(([x,y],i)=>{return [x-Nx*2,y-Ny*2];})),light+'90');
 // Zotteln: am Bauch hängend, am Rücken und Buckel abstehend (fest je Bär, flimmert nicht)
 if(SH.shag>0&&strip){const s=SH.shag;for(let i=1;i<n;i++){const [x,y]=bot[i],h=hrand(i*3.7+seed);if(y<G-1){seg(c,x,y-.6,x-1.3-h+qx*(.5+h),gy(y+.9*s+h*s),.9,col.belly||shade);seg(c,x+1.8,y-.6,x+.8-h+qx*(.4+h),gy(y+.6*s+h*.8*s),.8,mix(col.belly||shade,dark,.4));}
   if(i%2&&Math.abs(cb)>.3){const [X,Y]=top[i];seg(c,X,Y+.6,X-1.3*s-h*s*.6+qx*.5,Y-.15*s-h*.35*s-Math.abs(q)*.15,.9,mix(base,light,.5));}}
  for(let i=0;i<4;i++){const u=.25+i*.2,h=hrand(i*9.1+seed);seg(c,lerp(sx,R.hcx,u)-Nx*-8*bk*(1-u*.3),gy(lerp(sy,R.hcy,u)+ (8*bk*(1-u*.3))),lerp(sx,R.hcx,u)-1.5+qx*.6,gy(lerp(sy,R.hcy,u)+9.5*bk*(1-u*.3)+h*1.6*s),.9,shade);}}
 for(const l of LS)if(Y?dep(l)>=0:l.near)drawLeg(l);
 // Zeichnung an Hals und Brust je Sorte (B9: Brustfleck, lose Nackenhaut), nur wenn die Sorte sie setzt; liegt vor den nahen Beinen, unter dem Kopf
 if(SH.mark&&BAER.MARKS[SH.mark]){M[0]=1;M[4]=0;BAER.MARKS[SH.mark](c,{SH,col,bc,sb,x0:bc*(sx+Tx),y0:Math.min(sy+Ty,-nw/2),x1:HX,y1:Math.min(R.hcy,-7.75*SH.headS),w0:nw,w1:15.5*SH.headS,gy,seed,q,sx,sy,Tx,Ty,Nx,Ny});lay(0);}
 // ---- Kopf (Zeichner je Sorte)
 {const hs=SH.headS,o={t,breathe:R.breathe,prim:BAER.prim,f:R.face};M[1]=0;M[2]=0;M[3]=1;M[4]=HX;M[5]=Math.min(R.hcy,G-6.5*hs);TS=1;
  if(Math.abs(ch)>=.5){// von der Seite; beim Wenden wird die Schnauze kürzer, je weiter der Kopf zum Betrachter dreht
   M[0]=F*ch<0?-1:1;if(opt.headArt){c.save();c.translate(HX,M[5]);c.scale(M[0],1);c.rotate(-R.he);c.scale(hs,hs);opt.headArt(c,k*sz*hs,R.face||{});c.restore();push(0,0,0,1);}// Nahaufnahme: feiner Kopf je Sorte (dist/baer-nahkopf.js)
   else{push(0,0,-R.he,hs);(BAER.HEADS[SH.head]||headPlain)(c,D,Y?{...SH,snout:SH.snout*(.4+1.2*(Math.abs(ch)-.5))}:SH,col,o);}}
  else{M[0]=1;push(0,0,0,hs);o.yaw=F*ch*2;o.pitch=R.he;(BAER.HEADS_FRONT[SH.head]||headFront)(c,D,SH,col,o);}// von vorn
  pop();lay(0);}
 if(a.wounds&&a.wounds.length||a.mouthBlood>0&&!opt.headArt)drawWounds(c,a,R,SH);
 c.restore();return R;}
// Kopf von vorn (Ersatz, wenn die Sorte keinen eigenen hat): o.yaw -1…1 schiebt Schnauze und Augen zur Seite, in die der Kopf schaut
function headFront(c,D,SH,col,o){const mx=(o.yaw||0)*3;disk(c,-5.4,-6.2,2.6,col.base);disk(c,5.4,-6.2,2.6,col.base);disk(c,0,0,8,col.base);disk(c,mx,2.6,4,col.muzzle||col.light);rr(c,mx-1.4,.6,2.8,2,'#17100c');rr(c,mx*.6-4.2,-2.8,1.3,1.3,'#120c08');rr(c,mx*.6+2.9,-2.8,1.3,1.3,'#120c08');}
BAER.HEADS_FRONT={};BAER.MARKS={};
function headPlain(c,D,SH,col){disk(c,0,0,7.6,col.base);poly(c,[[3,-5],[13.5,-2],[14,1.5],[6,5],[0,6]],col.base);rr(c,12.4,-2.2,2,2,'#17100c');rr(c,4.6,-2.6,1.2,1.2,'#120c08');}
// ---------------------------------------------------------------- Wunden und Blut am Bären (B3): sitzen an der getroffenen Stelle und wandern mit dem Körper
// Stellen: kopf, hals, brust, bauch, vl (Vorderpranke), hl (Hinterlauf). Wunde: {part,u,v,size 1–6,kind: claw|bite|cut|stab|blunt,seed}
function anchor(R,part){const {Tx,Ty,Nx,Ny,hx,hy,sx,sy}=R,l=R.legs;
 if(part==='kopf')return [R.hcx+2,R.hcy-1];if(part==='hals')return [(sx+R.hcx)/2+1,(sy+R.hcy)/2+1];
 if(part==='brust')return [sx-5*Tx-4*Nx,sy-5*Ty-4*Ny];if(part==='vl')return [(l[3].jx+l[3].kx)/2,(l[3].jy+l[3].ky)/2+1];
 if(part==='hl')return [(l[2].jx+l[2].kx)/2,(l[2].jy+l[2].ky)/2+1];return [(hx+sx)/2-4*Nx,(hy+sy)/2-4*Ny];}
BAER.anchor=anchor;
function drawWounds(c,a,R,SH){const W=a.wounds||[];
 for(const w of W){const [ax,ay]=anchor(R,w.part),x=ax+w.u,y=Math.min(ay+w.v,G-1),n=w.size,s=w.seed;
  if(w.kind==='claw'){for(let i=0;i<4;i++){const o=(i-1.5)*1.25;seg(c,x-n*.9+o*.3,y+o-n*.35,x+n*.9+o*.3,y+o+n*.35,.75,i%2?'#8d1c13':'#5d140f');}}
  else if(w.kind==='bite'){for(let i=0;i<4;i++)rr(c,x+(i%2?1:-1)*(1+n*.35)+hrand(s+i)-.5,y+(i<2?-1:1)*(.8+n*.2),1.1,1.1+n*.15,'#5d140f');rr(c,x-n*.3,y-.5,n*.6+.6,1,'#8d1c13');}
  else if(w.kind==='blunt'){rr(c,x-n*.5,y-n*.3,n+1,n*.6+.6,'#3a1c1880');}
  else if(w.kind==='stab'){rr(c,x-.6,y-.6,1.4+n*.15,1.4+n*.15,'#3d0c08');rr(c,x-.2,y+.8,.9,n*.7,'#8d1c13');}
  else{seg(c,x-n*.9,y-n*.45,x+n*.9,y+n*.45,.9+n*.08,'#5d140f');seg(c,x-n*.7,y-n*.3,x+n*.6,y+n*.3,.5,'#a3261b');}
  if(n>2.5)rr(c,x+hrand(s)*1.5-.7,y+.6,.8,Math.min(1.2+n*.8,G-y-.3),'#7d150e');}
 if(a.mouthBlood>0){const m=a.mouthBlood,hs=SH.headS,x=R.hcx+Math.cos(R.he)*11*hs,y=Math.min(R.hcy,G-6.5*hs)-Math.sin(R.he)*11*hs+1.6*hs;
  rr(c,x-1.5*hs,y,3.6*hs,1.1*hs+m*hs,'#8d1c13');if(m>.4)rr(c,x-.4*hs,y+1.4*hs,1*hs,1.6*hs*m,'#7d150e');if(m>.7)rr(c,x-3*hs,y-.6*hs,2*hs,1*hs,'#6b1611');}}
BAER.draw=drawBear;
})();
