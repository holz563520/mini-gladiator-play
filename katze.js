'use strict';
// =====================================================================================================
// ARENA THEORY · KATZEN (Löwen, Tiger und alle Raubkatzen; eigenständige Testversion, ändert keine Spieldatei, hängt nicht an window.MG)
// · Modell wie bei Hunden und Bären (dist/hund.js, dist/baer.js): jede Sorte hat Sollwerte je Wert (acht Werte),
//   die einzelne Katze bekommt Anlage (64 Bernoulli-Versuche um den Sortenwert) und Istwert (um Sortenwert minus 20).
// · Pixelgrafik: alle Formen werden in ganze Rasterkästchen zerlegt (KATZE.PX), passend zu den Figuren und zum Löwen aus 1.0.
// · Zeichner: Katze in Seitenansicht aus einem Skelett (Zehengänger, Pfoten stehen fest, biegsame Wirbelsäule, langer Schwanz),
//   Haltungen Stand, Sitzen, Liegen, Ducken mit weichen Übergängen; Gangarten Schleichen, Schritt, Trab, Galopp; Sprung; Mimik (KA2). Köpfe, Mähnen und Fell je Sorte: dist/katze-koepfe.js.
// · Sortenliste und Werte: KATZEN_SORTEN.md. Fahrplan: KATZEN_FAHRPLAN.md. Editor: dist/katze-editor.html.
// Maßstab wie im Spiel: 81 Einheiten = 180 cm → 2,22 cm je Einheit.
// =====================================================================================================
(()=>{
const TAU=Math.PI*2,CM=180/81,cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const KATZE={};window.KATZE=KATZE;KATZE.CM=CM;
// Flinker (Rückmeldung Thomas 30.11.2026): schneller anfahren, schneller ducken und abspringen. Notausschalter KATZE.FLINK=0 bzw. Adresse ?katzeFlink=0.
KATZE.FLINK=1;try{if(new URLSearchParams(location.search).get('katzeFlink')==='0')KATZE.FLINK=0;}catch{}
// Wuchtsprung (Rückmeldung Thomas 01.12.2026: „der Sprung muss viel eindrucksvoller sein“): höherer Bogen, längere Flugzeit, tieferes Ducken vor dem Absprung.
// Notausschalter KATZE.WUCHT=0 bzw. Adresse ?katzeWirbel=0.
KATZE.WUCHT=1;try{if(new URLSearchParams(location.search).get('katzeWirbel')==='0')KATZE.WUCHT=0;}catch{}
// Sprint und Muskeln (KA3f1, Rückmeldung Thomas 30.11.2026 „brutal echt“): Galopp als echter Löwensprint (weiter, schneller, Wirbelsäule bündelt und streckt sich stärker,
// Kopf tief und ruhig, Schwanz steuert), Schulter- und Schenkelmuskeln arbeiten sichtbar. Notausschalter KATZE.SPRINT=0 bzw. Adresse ?katzeSprint=0; umschalten mit KATZE.setSprint(on).
KATZE.SPRINT=1;try{if(new URLSearchParams(location.search).get('katzeSprint')==='0')KATZE.SPRINT=0;}catch{}
// KA26a: Fellmuster am Rumpf auch beim Wenden von vorn (Streifen, Flecken). Notausschalter KATZE.FRONTPAT=0 bzw. Adresse ?katzeVornMuster=0.
KATZE.FRONTPAT=1;try{if(new URLSearchParams(location.search).get('katzeVornMuster')==='0')KATZE.FRONTPAT=0;}catch{}
// KA26a: fernes Hinterknie im Liegen unter der Rückenlinie halten. Notausschalter KATZE.LIEKNEE=0 bzw. Adresse ?katzeKnie=0.
KATZE.LIEKNEE=1;try{if(new URLSearchParams(location.search).get('katzeKnie')==='0')KATZE.LIEKNEE=0;}catch{}

// ---------------------------------------------------------------- Zufall (wie dist/hund.js und dist/baer.js)
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function bern(r,mean,n=64){let hits=0;const p=cl((mean-1)/99,.01,.98);for(let i=0;i<n;i++)if(r()<p)hits++;return Math.round(1+99*hits/n);}
function hrand(s){const x=Math.sin(s*12.9898)*43758.5453;return x-Math.floor(x);}

// ---------------------------------------------------------------- Werte (dieselben acht wie beim Bären, damit Katze und Bär vergleichbar sind)
// [Kennung, Bedienung (Deutsch), Spiel (Englisch)]
const STATS=[['kraft','Kraft','Strength'],['pranke','Prankenhieb','Paw Strike'],['biss','Bisskraft','Bite'],['tempo','Schnelligkeit','Speed'],['ausdauer','Ausdauer','Stamina'],['zaeh','Zähigkeit','Toughness'],['wild','Wildheit','Ferocity'],['mut','Mut','Courage']];
// Kampfgewichte je Wert (Vorschlag aus KA0, wird in KA25 eingemessen)
const KAMPF={kraft:1.2,pranke:1.3,biss:1.4,tempo:.8,ausdauer:.3,zaeh:1,wild:1,mut:1};
const kampfOf=v=>STATS.reduce((a,[k])=>a+(v[k]||0)*KAMPF[k],0)/STATS.length;

// ---------------------------------------------------------------- Sorten (aus KATZEN_SORTEN.md, Reihenfolge wie dort)
// [Kennung, englischer Name, Bauart, kg, Schulterhöhe cm, Länge Kopf und Rumpf cm, Gefahrenköpfe, acht Sollwerte, Schritt im Fahrplan, ausgestorben, englische Beschreibung]
const ROH=[
 ["asiatic","Asiatic Lion","A",175,105,190,4,[77,76,80,62,45,74,74,84],"KA17",0,"The last few hundred live in one forest in India. This one took a wrong turn."],
 ["tsavo","Tsavo Lion","A",180,110,195,4,[78,78,80,64,50,68,88,86],"KA17",0,"No mane, no manners. Its grandfathers ate a railway crew and it kept the recipe."],
 ["masai","Masai Lion","A",190,115,200,4,[80,78,82,62,46,76,76,86],"KA17",0,"The lion from every picture book. The book left out the last page."],
 ["whitelion","White Lion","A",190,115,200,4,[79,76,80,60,44,74,70,80],"KA18",0,"White as a temple statue. The priests call it a blessing. The priests are not coming into the arena."],
 ["barbary","Barbary Lion","A",230,120,215,5,[86,82,86,58,44,84,80,90],"KA1",1,"The lion Rome built its arenas for. It has been killing gladiators since before your family had a name."],
 ["cape","Cape Lion","A",240,120,220,5,[87,83,86,57,44,84,82,88],"KA18",1,"Black mane, black belly, black mood. Shot to extinction by people who stood very far away."],
 ["bali","Bali Tiger","B",95,80,150,3,[61,72,70,72,50,58,76,70],"KA19",1,"The smallest tiger there ever was. Small is a word people use from outside the cage."],
 ["sumatran","Sumatran Tiger","B",120,85,160,4,[67,76,74,72,50,62,84,76],"KA19",0,"Smallest tiger alive, angriest tiger alive. The two facts are related."],
 ["javan","Javan Tiger","B",130,90,165,4,[69,77,75,70,50,64,80,74],"KA19",1,"Declared extinct. The paperwork was premature."],
 ["southchina","South China Tiger","B",150,95,170,4,[73,79,77,69,50,67,80,74],"KA20",0,"Declared a pest and hunted to nothing. It has opinions about people with spears."],
 ["indochinese","Indochinese Tiger","B",170,100,180,4,[76,81,80,68,50,70,80,76],"KA20",0,"A jungle tiger. You will hear it exactly once."],
 ["caspian","Caspian Tiger","B",220,110,200,5,[85,87,85,65,52,78,84,80],"KA20",1,"The tiger Rome paid for by the head. It came all the way from Persia to meet you."],
 ["bengal","Bengal Tiger","B",220,110,200,5,[85,88,86,66,50,78,88,84],"KA9",0,"The man-eater of the old stories. Most of the stories are true and all of them are short."],
 ["siberian","Siberian Tiger","B",250,115,210,5,[88,90,88,63,54,82,84,82],"KA9",0,"The biggest cat alive. It hunts bears when it is bored."],
 ["amur","Amur Leopard","C",48,65,120,2,[44,62,62,78,55,50,78,66],"KA21",0,"The rarest big cat on earth. After tonight, slightly rarer, or you are."],
 ["leopard","African Leopard","C",60,70,130,3,[50,66,68,78,55,56,86,74],"KA10",0,"Wounded, it does not run. It waits in the grass and settles the account."],
 ["blackpanther","Black Panther","C",60,70,130,3,[50,66,68,78,55,56,90,76],"KA10",0,"A leopard in mourning clothes. It dressed for your funeral."],
 ["persian","Persian Leopard","C",75,75,145,3,[55,70,70,75,55,60,84,74],"KA18",0,"Rome ordered these by the hundred and called them all panthers. The panthers did not care what they were called."],
 ["jaguar","Jaguar","D",95,70,150,3,[63,72,88,66,52,68,82,80],"KA11",0,"Other cats go for the throat. This one bites straight through the skull and saves time."],
 ["pantanal","Pantanal Jaguar","D",130,78,170,4,[71,77,94,63,52,74,84,82],"KA11",0,"Eats caimans. A man in armour is a caiman that complains."],
 ["clouded","Clouded Leopard","E",20,50,95,1,[28,44,58,76,50,34,60,46],"KA12",0,"A small cat with the teeth of a much larger mistake."],
 ["snow","Snow Leopard","E",50,60,120,2,[45,60,60,76,58,52,50,50],"KA12",0,"Has never killed a man in all of history. The crowd has paid to watch it reconsider."],
 ["floridapuma","Florida Panther","F",60,65,130,3,[50,62,64,80,58,52,62,52],"KA13",0,"Screams like a murdered woman at night. Usually it is only practising."],
 ["patagonian","Patagonian Puma","F",100,78,155,3,[62,70,72,78,58,60,66,58],"KA13",0,"Jumps the height of the arena wall from a standstill. The front row has been informed."],
 ["cheetah","Cheetah","G",50,80,130,2,[40,30,42,99,30,36,40,30],"KA14",0,"Fastest thing on four legs and frightened of nearly everything. Nearly."],
 ["kingcheetah","King Cheetah","G",50,80,130,2,[40,30,42,98,30,36,44,32],"KA14",0,"The same coward in a far more expensive coat."],
 ["bobcat","Bobcat","H",12,50,85,1,[20,38,40,74,55,28,80,62],"KA21",0,"Twelve kilos of cat that has never once checked the size of its opponent."],
 ["serval","Serval","H",14,60,90,1,[22,40,36,82,55,26,56,44],"KA15",0,"All legs and ears. Jumps three metres straight up, which is where your face is."],
 ["ocelot","Ocelot","H",14,45,90,1,[22,38,46,74,52,28,64,50],"KA21",0,"The prettiest coat in the arena. Senators' wives have asked what happens to it afterwards."],
 ["caracal","Caracal","H",17,48,90,1,[25,44,42,84,56,30,70,56],"KA15",0,"Plucks birds out of the air. Eyes are slower than birds."],
 ["lynx","Eurasian Lynx","H",28,65,110,2,[33,50,52,76,58,38,62,52],"KA15",0,"Kills deer four times its weight by hanging on to the throat. It is very good at hanging on."],
 ["megantereon","Megantereon","I",100,72,150,3,[66,74,60,58,45,64,80,76],"KA22",1,"The first of the sabertooths. It had the idea, the others had the size."],
 ["dinofelis","Dinofelis","I",120,75,160,4,[70,76,76,60,48,68,84,80],"KA22",1,"Hunted your ancestors when they still lived in trees. It remembers the taste."],
 ["homotherium","Scimitar Cat","I",190,110,190,4,[80,72,74,72,70,72,80,82],"KA16",1,"A sabertooth that could run all day. Mammoth calves found this unfair."],
 ["smilodon","Sabertooth","I",250,100,190,5,[92,90,70,50,40,86,86,86],"KA16",1,"Holds you down with arms like a bear and opens your throat with two knives. Quick, at least."],
 ["populator","Giant Sabertooth","I",400,120,230,5,[99,96,74,44,38,94,88,90],"KA22",1,"The heaviest cat that ever lived. Its teeth are longer than your dagger and it brought two."],
 ["americancheetah","American Cheetah","J",80,85,160,3,[55,50,58,94,42,48,56,46],"KA23",1,"Built like a cheetah, armed like a puma. The antelope it chased still runs too fast for no reason."],
 ["cavelion","Cave Lion","J",320,130,230,5,[93,88,90,58,48,88,82,90],"KA23",1,"The cave painters drew it without a mane and from a respectful distance."],
 ["ngandong","Ngandong Tiger","J",370,130,240,5,[95,94,92,56,48,90,86,84],"KA23",1,"A tiger and a half. The half is the problem."],
 ["americanlion","American Lion","J",400,135,250,5,[97,92,93,60,50,90,82,88],"KA24",1,"A quarter larger than any lion alive. The gate was widened. The odds were not."],
 ["tigon","Tigon","K",180,105,190,4,[78,80,80,64,46,72,78,78],"KA24",0,"A tiger's temper with a lion's pride. Nobody asked for either."],
 ["liger","Liger","K",400,125,250,5,[96,88,88,46,36,88,60,70],"KA24",0,"The largest cat that exists, bred by a man with too much money. Lazy until fed. You are the feeding."]
];
const BAUART={A:'Lion',B:'Tiger',C:'Leopard',D:'Jaguar',E:'Snow and Clouded Leopard',F:'Puma',G:'Cheetah',H:'Lynx and Small Cats',I:'Sabertooth',J:'Prehistoric',K:'Hybrid'};
// Gestalt je Sorte (Standard = Löwe). Sorten ohne eigenes shape gelten als noch nicht gebaut.
const SHAPE0={head:'lion',L:42,leg:1,bulk:1,chest:1,tuck:1,wither:1.6,neck:14,headS:1,snout:1,ear:1,tail:1,tailW:1,mane:1,maneBelly:.4,legW:1,paw:1};
const SHAPE_INFO=[['L','Rumpflänge',34,54,.5],['leg','Beinlänge',.7,1.4,.01],['bulk','Rumpfdicke',.7,1.4,.01],['chest','Brusttiefe',.6,1.5,.01],['tuck','Taille',0,2,.05],['wither','Widerrist',0,5,.1],['neck','Halslänge',8,22,.5],['headS','Kopfgröße',.7,1.4,.01],['snout','Schnauzenlänge',.6,1.5,.01],['ear','Ohrgröße',.5,2.5,.01],['tail','Schwanzlänge',.1,1.6,.01],['tailW','Schwanzdicke',.5,2.5,.05],['mane','Mähne',0,1.6,.01],['maneBelly','Bauchmähne',0,1.5,.01],['legW','Beindicke',.7,1.5,.01],['paw','Pfotengröße',.7,1.6,.01]];
// Berberlöwe: gedrungen und tief gebaut, breiter Kopf, sehr große dunkle Mähne bis unter den Bauch
const SHAPES_BY={barbary:{leg:.95,bulk:1.06,chest:1.08,headS:1.1,mane:1.2,maneBelly:1},
// Löwen 2 (KA17, Regel 7: echtes Tier). Massai-Löwe: der Löwe aus dem Bilderbuch, hochbeinig und schlank, gerader Rücken (wenig Widerrist), volle nach
// hinten gekämmte Mähne ohne Bauchmähne, nur ein paar Fransen an der Brust. Asiatischer Löwe: etwas kleiner und leichter, kurze dünne Mähne, die Ohren
// bleiben frei, längs am Bauch eine hängende Hautfalte (fold), große Schwanzquaste (tuft). Tsavo-Löwe: hager mit langen Beinen und schmaler Taille,
// keine Mähne, nur kurze Stoppeln an Nacken und Kehle (stub: kurze Haarstriche statt Büscheln), etwas längere Schnauze und größere Ohren. Kopf: der bedrohliche Löwenkopf.
 masai:{leg:1.06,bulk:.98,chest:1.02,tuck:1.1,wither:.9,neck:14.5,headS:1.04,mane:1.05,maneBelly:.18,legW:.98},
 asiatic:{leg:.97,bulk:.97,chest:1,tuck:1.05,wither:1.4,headS:.98,ear:1.12,mane:.58,maneBelly:0,tail:1.05,tuft:1.4,fold:1},
 tsavo:{L:43,leg:1.09,bulk:.88,chest:.98,tuck:1.4,wither:1.3,neck:14.5,headS:1,snout:1.06,ear:1.08,mane:0,maneBelly:0,stub:1,legW:.95,tuft:.85},
// Löwen 3 (KA18, Regel 7: echtes Tier). Weißer Löwe: ein Südafrikanischer Löwe mit hellem Fell (Leuzismus, kein Albino): Gestalt eines kräftigen
// Steppenlöwen, gerader Rücken, volle Mähne cremeweiß bis hellgelb mit kaum Bauchmähne, blaugraue oder goldene Augen, rosa Nase. Kaplöwe: der größte
// Löwe, schwer und tief gebaut, sehr breiter Kopf, riesige tiefschwarze Mähne über Schultern und Brust bis unter den ganzen Bauch, heller Kranz ums
// Gesicht (inneres Mähnenbüschel hell, äußeres schwarz), schwarze Ohrspitzen (Fell earTip, katze-koepfe.js). Kopf: der bedrohliche Löwenkopf.
 whitelion:{leg:1.02,bulk:1,chest:1.04,tuck:1.05,wither:1.1,neck:14.2,headS:1.04,mane:1.02,maneBelly:.28,legW:1},
 cape:{L:44,leg:.97,bulk:1.1,chest:1.1,tuck:.85,wither:1.8,neck:14,headS:1.15,mane:1.28,maneBelly:1.15,legW:1.06,paw:1.06},
// Tiger (KA9, Regel 7: echtes Tier): langer, tief hängender Rumpf, gerader Rücken mit wenig Widerrist, schwere Vorderhand, keine Mähne, sehr langer Schwanz
// mit schwarzer Spitze statt Quaste, runder Kopf mit kürzerer Schnauze; Streifen je Tier (pat, patN Zahl, patW Breite, patL Länge), Backenbart (ruff).
// Bengaltiger: schlank-muskulös, kräftig orange, viele schmale schwarze Streifen. Sibirischer Tiger: größer, dicker (Winterfell), heller, weniger und
// schmalere bräunliche Streifen, großer Backenbart und Bauchfell.
 bengal:{head:'tiger',L:47,leg:.97,bulk:1.02,chest:1.02,tuck:.7,wither:.9,neck:13,headS:1.02,snout:.9,ear:.85,tail:1.2,tailW:1.05,mane:0,maneBelly:0,legW:1.06,paw:1.05,tuft:.5,pat:'stripe',patN:14,patW:1,patL:1,ruff:1,legL:[.04,.16,.45]},
 siberian:{head:'tiger',L:49,leg:.98,bulk:1.1,chest:1.06,tuck:.5,wither:1,neck:13.5,headS:1.08,snout:.92,ear:.8,tail:1.15,tailW:1.15,mane:0,maneBelly:0,legW:1.1,paw:1.1,tuft:.55,pat:'stripe',patN:11,patW:.8,patL:.9,ruff:1.45,legL:[.05,.18,.48]},
// Tiger 3 (KA20, Regel 7: echtes Tier). Südchinesischer Tiger: mittelgroß und schlank, schmaler Schädel mit etwas längerer Schnauze, kurzes, leuchtend
// gelboranges Fell, wenige, sehr breite und kurze Streifen weit auseinander (oft rautenförmig), kleiner Backenbart. Indochinesischer Tiger: kleiner und
// dunkler als der Bengaltiger, Dschungeltier mit kompaktem Rumpf, viele schmale, kurze Streifen (oft doppelt oder abgebrochen). Kaspischer Tiger
// (ausgestorben, der Tiger der Römer aus Persien): groß und schwer, dickes langes Winterfell (dicker Rumpf, buschiger Schwanz), rostig ockerfarben, viele
// schmale, eng stehende braune statt schwarze Streifen (Fell pat), sehr großer Backenbart. Kopf: der bedrohliche Tigerkopf (auf dem Löwenkopf).
 southchina:{head:'tiger',L:45,leg:.96,bulk:.97,chest:1,tuck:.85,wither:.85,neck:12.8,headS:.97,snout:.98,ear:.86,tail:1.2,tailW:1,mane:0,maneBelly:0,legW:1.02,paw:1.01,tuft:.5,pat:'stripe',patN:9,patW:1.45,patL:.8,ruff:.75,legL:[.04,.16,.45]},
 indochinese:{head:'tiger',L:45,leg:.95,bulk:.99,chest:1.01,tuck:.75,wither:.85,neck:12.8,headS:1,snout:.9,ear:.84,tail:1.18,tailW:1.02,mane:0,maneBelly:0,legW:1.04,paw:1.03,tuft:.5,pat:'stripe',patN:18,patW:.78,patL:.78,ruff:.85,legL:[.04,.16,.45]},
 caspian:{head:'tiger',L:49,leg:.98,bulk:1.13,chest:1.08,tuck:.45,wither:1,neck:13.6,headS:1.08,snout:.92,ear:.78,tail:1.12,tailW:1.3,mane:0,maneBelly:0,legW:1.1,paw:1.1,tuft:.55,pat:'stripe',patN:17,patW:.62,patL:.92,ruff:1.65,legL:[.05,.18,.48]},
// Tiger 2 (KA19, Regel 7: echtes Tier). Sumatra-Tiger: der kleinste lebende Tiger, kompakter Dschungeltiger, dunkelstes Orange, sehr viele schmale, eng
// stehende Streifen (oft doppelt, bis tief auf die Beine), der größte Backenbart aller Tiger (beim Kater fast eine Halsmähne). Bali-Tiger (ausgestorben): der
// kleinste Tiger überhaupt, zierlich und leicht, tief dunkelorange, wenige kurze Streifen, kleiner Backenbart. Java-Tiger (ausgestorben): klein bis
// mittelgroß und schlank, lange schmale Schnauze, dunkles Fell mit den meisten, längsten und dünnsten Streifen aller Tiger. Kopf: der bedrohliche Tigerkopf.
 sumatran:{head:'tiger',L:43,leg:.93,bulk:.96,chest:.99,tuck:.8,wither:.8,neck:12.4,headS:.96,snout:.88,ear:.86,tail:1.16,tailW:1,mane:0,maneBelly:0,legW:1.01,paw:1.01,tuft:.5,pat:'stripe',patN:21,patW:.74,patL:1.05,ruff:1.6,legL:[.04,.16,.45]},
 bali:{head:'tiger',L:41,leg:.92,bulk:.92,chest:.97,tuck:.92,wither:.75,neck:12.1,headS:.93,snout:.88,ear:.88,tail:1.16,tailW:.96,mane:0,maneBelly:0,legW:.97,paw:.97,tuft:.5,pat:'stripe',patN:10,patW:.95,patL:.78,ruff:.8,legL:[.04,.16,.45]},
 javan:{head:'tiger',L:44,leg:.95,bulk:.96,chest:.99,tuck:.85,wither:.8,neck:12.6,headS:.96,snout:1.02,ear:.84,tail:1.18,tailW:1,mane:0,maneBelly:0,legW:1.01,paw:1.01,tuft:.5,pat:'stripe',patN:24,patW:.58,patL:1.18,ruff:1.05,legL:[.04,.16,.45]},
// Leopard (KA10, Regel 7: echtes Tier): langgestreckter, sehr muskulöser Rumpf auf kurzen, kräftigen Beinen, tief am Boden, kaum Widerrist, schwerer Nacken,
// großer breiter Kopf mit kurzer Schnauze und kleinen runden Ohren, sehr langer Schwanz mit weißer Unterseite an der Spitze; Rosetten je Tier (pat 'rosette',
// patN Zahl, patS Größe). Schwarzer Panther: dieselbe Gestalt (ein schwarzer Leopard), etwas schlanker, Muster scheint nur dunkel durch.
 leopard:{head:'leopard',L:46,leg:.86,bulk:.98,chest:1.02,tuck:.95,wither:.5,neck:12.5,headS:1.1,snout:.8,ear:.74,tail:1.3,tailW:1.25,mane:0,maneBelly:0,legW:1.08,paw:1.06,tuft:.3,pat:'rosette',patN:16,patS:1,legL:[.06,.2,.5]},
 blackpanther:{head:'leopard',L:46,leg:.87,bulk:.95,chest:1,tuck:1.05,wither:.5,neck:12.5,headS:1.08,snout:.8,ear:.74,tail:1.32,tailW:1.2,mane:0,maneBelly:0,legW:1.05,paw:1.04,tuft:.3,pat:'rosette',patN:16,patS:1,legL:[.04,.1,.25]},
// Persischer Leopard (KA18): der größte Leopard, schwerer und länger als der Afrikanische, dickes langes Winterfell (dickerer Rumpf, sehr dicker buschiger
// Schwanz), großer Kopf; hell graugelb mit großen, weit stehenden Rosetten (weniger, größere: patN, patS).
 persian:{head:'leopard',L:48,leg:.88,bulk:1.05,chest:1.05,tuck:.8,wither:.6,neck:12.8,headS:1.13,snout:.82,ear:.72,tail:1.28,tailW:1.5,mane:0,maneBelly:0,legW:1.1,paw:1.1,tuft:.3,pat:'rosette',patN:12,patS:1.32,legL:[.07,.22,.52]},
// Amurleopard (KA21): Leopard aus dem kalten Fernen Osten, kleiner als der Persische, längere Beine für den Schnee, dichtes langes Winterfell (sehr dicker
// buschiger Schwanz), sehr hell cremegelb mit großen, weit stehenden Rosetten mit dickem schwarzem Rand, gelbgrüne Augen.
 amur:{head:'leopard',L:45,leg:.94,bulk:1,chest:1.02,tuck:.9,wither:.5,neck:12.4,headS:1.06,snout:.8,ear:.72,tail:1.34,tailW:1.55,mane:0,maneBelly:0,legW:1.05,paw:1.12,tuft:.3,pat:'rosette',patN:11,patS:1.38,legL:[.07,.22,.52]},
// Jaguar (KA11, Regel 7: echtes Tier): gedrungen und schwer, tiefe breite Brust, kurze sehr dicke Beine und große Pranken, kurzer dicker Schwanz (reicht kaum
// bis zum Sprunggelenk hinab), sehr großer, breiter Kopf mit kräftigem Kiefer und kurzer Schnauze, kleine runde Ohren; wenige große, eckige Rosetten mit
// ein bis vier Punkten in der Mitte (pat 'jaguar'), Vollflecken an Rückgrat, Beinen und weißem Bauch. Pantanal-Jaguar: größer, massiger, Stiernacken, heller.
 jaguar:{head:'jaguar',L:44,leg:.82,bulk:1.08,chest:1.1,tuck:.75,wither:.6,neck:12,headS:1.2,snout:.82,ear:.7,tail:.66,tailW:1.4,mane:0,maneBelly:0,legW:1.18,paw:1.16,tuft:.3,pat:'jaguar',patN:11,patS:1.35,legL:[.06,.2,.5]},
 pantanal:{head:'jaguar',L:46,leg:.83,bulk:1.15,chest:1.14,tuck:.6,wither:.8,neck:12.5,headS:1.26,snout:.84,ear:.68,tail:.64,tailW:1.48,mane:0,maneBelly:0,legW:1.24,paw:1.22,tuft:.3,pat:'jaguar',patN:11,patS:1.45,legL:[.06,.2,.5]},
// Schneeleopard und Nebelparder (KA12, Regel 7: echtes Tier). Schneeleopard: gedrungen, dichtes langes Fell (dicker Rumpf), kurze Vorderbeine, riesige
// Pfoten (Schneeschuhe), kleiner runder Kopf mit kurzer Schnauze und kleinen runden Ohren, Schwanz fast so lang wie der Körper und sehr dick; rauchgrau bis
// cremeweiß mit großen, verwaschenen offenen Rosetten (pat 'rosette' mit großen patS, wenigen patN); weitester Sprung aller Katzen (leap: Faktor auf
// KATZE.leapRange, sonst 1). Nebelparder: langer niedriger Rumpf auf sehr kurzen Beinen, breite Pfoten, Schwanz so lang wie der Körper und dick, langer
// Kopf mit den längsten Eckzähnen im Verhältnis; große Wolkenflecken (pat 'cloud': lang gezogene, dunkel umrandete Flecken mit dunklerer Mitte, patMid),
// zwei Streifen im Nacken, Ringe am Schwanz.
 snow:{head:'leopard',L:44,leg:.84,bulk:1.08,chest:1.04,tuck:.55,wither:.4,neck:12,headS:.98,snout:.72,ear:.64,tail:1.55,tailW:1.95,mane:0,maneBelly:0,legW:1.14,paw:1.34,tuft:.3,pat:'rosette',patN:12,patS:1.45,legL:[.12,.28,.6],leap:1.35},
 clouded:{head:'clouded',L:47,leg:.78,bulk:.92,chest:.98,tuck:.95,wither:.3,neck:12.5,headS:1.02,snout:.92,ear:.66,tail:1.5,tailW:1.55,mane:0,maneBelly:0,legW:1.06,paw:1.18,tuft:.3,pat:'cloud',patN:9,patS:1.35,patMid:.3,legL:[.06,.2,.5],leap:1.15},
// Puma (KA13, Regel 7: echtes Tier): schlank und lang, langer Hals, kleiner runder Kopf mit kurzer Schnauze und aufrechten runden Ohren, lange Hinterbeine
// (hind: Becken höher als die Schulter), große Pfoten, sehr langer dicker Schwanz mit dunkler Spitze (tuft); einfarbig ohne Muster, Bauch, Kehle und Schnauze
// weiß, schwarze Flecken an den Schnurrhaarwurzeln. Florida-Puma kleiner, schlanker, dunkler rötlich braun; Patagonischer Puma groß und schwer, gräulich.
 floridapuma:{head:'puma',L:46,leg:.98,bulk:.9,chest:.98,tuck:1.2,wither:.3,neck:14.5,headS:.86,snout:.8,ear:.92,tail:1.38,tailW:1.2,mane:0,maneBelly:0,legW:.98,paw:1.08,tuft:.5,hind:1.1,legL:[.06,.18,.36],leap:1.2},
 patagonian:{head:'puma',L:49,leg:1,bulk:1,chest:1.04,tuck:1.05,wither:.4,neck:14.5,headS:.9,snout:.82,ear:.88,tail:1.36,tailW:1.32,mane:0,maneBelly:0,legW:1.06,paw:1.14,tuft:.55,hind:1.12,legL:[.08,.2,.38],leap:1.25},
// Gepard (KA14, Regel 7: echtes Tier): leicht und hochbeinig wie ein Windhund, sehr tiefe Brust und ganz schmale Taille, biegsamer Rücken, kleiner runder Kopf
// mit kurzer Schnauze und kleinen Ohren, dünne Beine mit kleinen Pfoten (stumpfe Krallen), langer flacher Schwanz als Steuer mit Ringen und weißer Spitze;
// goldgelb mit runden schwarzen Vollflecken (pat 'spot'), Tränenstreifen im Gesicht. Königsgepard: dieselbe Gestalt, Flecken zu großen Klecksen
// zusammengeflossen, drei breite Streifen über den Rücken (pat 'king').
 cheetah:{head:'cheetah',L:44,leg:1.22,bulk:.82,chest:1.12,tuck:1.9,wither:.8,neck:14,headS:.78,snout:.74,ear:.72,tail:1.3,tailW:.95,mane:0,maneBelly:0,legW:.82,paw:.86,tuft:.35,pat:'spot',patN:70,patS:1,legL:[.12,.28,.5]},
 kingcheetah:{head:'cheetah',L:44,leg:1.22,bulk:.84,chest:1.12,tuck:1.85,wither:.8,neck:14,headS:.79,snout:.74,ear:.72,tail:1.3,tailW:.98,mane:0,maneBelly:0,legW:.83,paw:.87,tuft:.4,pat:'king',patN:26,patS:1,legL:[.12,.28,.5]},
// Säbelzahnkatzen (KA16, Regel 7: echtes Tier, nach Skelettfunden). Smilodon fatalis: gedrungen und bärenstark, hoher Widerrist, Rücken fällt zum Becken ab
// (kurze Lende, Hinterbeine kürzer: hind < 1), sehr dicke Vorderbeine mit riesigen Pranken (foreW: Dicke der Vorderbeine und -pranken), dicker Nacken,
// breiter Kopf mit kleinen Ohren, Stummelschwanz (kein Quast); Fell gelbbraun mit blassen Flecken (pat 'spot' ohne Schwanzringe: patRing 0, Fleckenfarbe
// kaum dunkler als das Fell). Homotherium (Scimitarkatze): hochbeinig und schlanker, Vorderbeine deutlich länger als die Hinterbeine (stark abfallender
// Rücken wie bei einer Hyäne), langer Hals, kleinerer Kopf mit längerer Schnauze, kurze breite Säbel, kurzer Schwanz, einfarbig sandgelb.
// sabre: Länge der Säbel im Kopf (wie KATZE_NAH), Kopf 'sabre' (katze-koepfe.js) zeichnet sie auch bei geschlossenem Maul. leap: kürzerer Sprung (Lauerjäger).
 smilodon:{head:'sabre',L:43,leg:.9,bulk:1.2,chest:1.16,tuck:.45,wither:2.8,neck:13,headS:1.14,snout:.86,ear:.6,tail:.22,tailW:1.6,mane:0,maneBelly:0,legW:1.16,foreW:1.2,paw:1.26,tuft:0,hind:.9,pat:'spot',patN:22,patS:1.3,patRing:0,sabre:1.6,legL:[.1,.24,.42],leap:.8},
 homotherium:{head:'sabre',L:45,leg:1.08,bulk:.98,chest:1.06,tuck:1.15,wither:2.2,neck:16,headS:.98,snout:.98,ear:.58,tail:.3,tailW:1.25,mane:0,maneBelly:0,legW:1.02,foreW:1.12,paw:1.08,tuft:0,hind:.82,sabre:.85,legL:[.1,.22,.4],leap:.9},
// Säbelzahnkatzen 2 (KA22, Regel 7: echtes Tier, nach Skelettfunden). Megantereon: die erste Säbelzahnkatze, so groß wie ein Jaguar, kräftig und
// gedrungen mit sehr starken Vorderbeinen, Rücken fällt leicht ab, kurzer Schwanz, lange Säbel mit Kinnlappen, vermutlich gefleckt. Dinofelis: „falsche
// Säbelzahnkatze“, Körper wie ein schwerer Jaguar mit langem Schwanz, starken Vorderbeinen, breitem Kopf, nur kurzen abgeflachten Säbeln; blasse Rosetten
// (Vorschlag nach dem Waldleben). Smilodon populator: die schwerste Katze aller Zeiten (400 kg), noch höherer Widerrist und dickere Vorderbeine als der
// Smilodon fatalis, riesiger Kopf mit den längsten Säbeln, Stummelschwanz, dunkler gelbbraun mit blassen Flecken.
 megantereon:{head:'sabre',L:42,leg:.88,bulk:1.08,chest:1.08,tuck:.7,wither:1.6,neck:12.8,headS:1.06,snout:.84,ear:.62,tail:.42,tailW:1.25,mane:0,maneBelly:0,legW:1.08,foreW:1.16,paw:1.18,tuft:0,hind:.95,pat:'spot',patN:24,patS:1.1,patRing:0,sabre:1.15,legL:[.08,.22,.45],leap:.9},
 dinofelis:{head:'sabre',L:44,leg:.86,bulk:1.1,chest:1.1,tuck:.7,wither:.8,neck:12.5,headS:1.12,snout:.84,ear:.66,tail:.95,tailW:1.25,mane:0,maneBelly:0,legW:1.12,foreW:1.12,paw:1.16,tuft:.3,pat:'rosette',patN:13,patS:1.2,sabre:.5,legL:[.06,.2,.5],leap:.95},
 populator:{head:'sabre',L:46,leg:.95,bulk:1.18,chest:1.16,tuck:.4,wither:3.2,neck:13.4,headS:1.16,snout:.88,ear:.58,tail:.2,tailW:1.6,mane:0,maneBelly:0,legW:1.18,foreW:1.28,paw:1.34,tuft:0,hind:.88,pat:'spot',patN:20,patS:1.4,patRing:0,sabre:1.85,legL:[.1,.24,.42],leap:.7},
// Urzeit 1 (KA23, Regel 7: echtes Tier nach Skelettfunden). Amerikanischer Gepard (Miracinonyx): mit dem Puma verwandt, aber gebaut wie ein Gepard:
// lange Beine, tiefe Brust, schmale Taille, kleiner Kopf mit kurzem, hoch gewölbtem Gesicht (Pumakopf), langer Schwanz; jagte im Sprint über offenes Land und
// sprang weit, Fell vermutlich einfarbig gelbbraun wie beim Puma. Höhlenlöwe (Panthera spelaea): größer und höher als der heutige Löwe, langer Rumpf,
// dickes, helles graugelbes Fell, nach den Höhlenmalereien ohne Mähne, nur ein kurzer Kragen, schwache Streifen (Malereien und Eisfunde). Ngandong-Tiger:
// der größte Tiger, ein Drittel schwerer als der Sibirische, sehr lang, tief und massig, kurzes tropisches Fell ohne großen Backenbart.
 americancheetah:{head:'puma',L:45,leg:1.16,bulk:.88,chest:1.1,tuck:1.6,wither:.7,neck:14.2,headS:.84,snout:.74,ear:.82,tail:1.32,tailW:1.05,mane:0,maneBelly:0,legW:.88,paw:.92,tuft:.45,hind:1.06,legL:[.1,.26,.45],leap:1.25},
 cavelion:{L:47,leg:1.04,bulk:1.08,chest:1.08,tuck:1,wither:1.2,neck:14.8,headS:1.12,snout:1.04,ear:1,tail:1.02,tailW:1.12,mane:0,maneBelly:0,stub:.6,legW:1.08,paw:1.1,tuft:.7,pat:'stripe',patN:10,patW:.7,patL:.7},
 ngandong:{head:'tiger',L:51,leg:1,bulk:1.15,chest:1.1,tuck:.45,wither:1.1,neck:14,headS:1.14,snout:.94,ear:.78,tail:1.12,tailW:1.15,mane:0,maneBelly:0,legW:1.14,paw:1.14,tuft:.55,pat:'stripe',patN:13,patW:1,patL:1,ruff:.35,legL:[.05,.18,.48]},
// Urzeit 2 und Mischlinge (KA24, Regel 7: echtes Tier). Amerikanischer Löwe (Panthera atrox, ausgestorben): ein Viertel größer als der heutige Löwe,
// sehr lange Beine, langer Rumpf, längere Schnauze, kurzes rötlich gelbbraunes Fell, wohl nur ein kurzer Kragen statt Mähne. Tigon (Tigervater, Löwenmutter):
// kleiner als beide Eltern, Tigerkopf mit Backenbart, gelbbraunes Löwenfell mit schwachen braunen Tigerstreifen, keine Mähne. Liger (Löwenvater, Tigermutter):
// die größte Katze überhaupt, länger und schwerer als beide Eltern, Löwenkopf mit kleiner Mähne, sandgelb mit blassen Streifen an Flanke und Beinen.
 americanlion:{L:52,leg:1.12,bulk:1.06,chest:1.08,tuck:1.15,wither:1.3,neck:15.2,headS:1.14,snout:1.08,ear:.96,tail:1.04,tailW:1.05,mane:0,maneBelly:0,stub:.8,legW:1.08,paw:1.12,tuft:.8},
 tigon:{head:'tiger',L:45,leg:.98,bulk:1,chest:1.02,tuck:.9,wither:1,neck:13.6,headS:1.04,snout:.95,ear:.9,tail:1.1,tailW:1.02,mane:0,maneBelly:0,legW:1.04,paw:1.04,tuft:.7,pat:'stripe',patN:12,patW:.85,patL:.8,ruff:1.15,legL:[.04,.16,.45]},
 liger:{L:54,leg:1.02,bulk:1.14,chest:1.12,tuck:.8,wither:1.2,neck:15,headS:1.2,snout:1.02,ear:.95,tail:1.06,tailW:1.1,mane:.72,maneBelly:0,legW:1.14,paw:1.16,tuft:.75,pat:'stripe',patN:9,patW:.8,patL:.7},
// Luchs und Kleinkatzen (KA15, Regel 7: echtes Tier). Eurasischer Luchs: kurzer Rumpf auf langen Beinen, Hinterbeine länger (hind), riesige behaarte Pfoten
// (Schneeschuhe), Stummelschwanz mit schwarzer Spitze (stubTip), Backenbart (ruff), hohe spitze Ohren (earP: Höhe der Spitzohren, die runden Löwenohren
// werden klein) mit langen schwarzen Pinseln (earT); grau bis rötlich mit wechselnd vielen dunklen Flecken. Karakal: schlank und hochbeinig, einfarbig
// rötlich, sehr lange schmale Ohren mit schwarzer Rückseite und den längsten Pinseln, mittellanger Schwanz mit dunkler Spitze. Serval: die längsten Beine
// und der längste Hals aller Katzen, kleiner Kopf, riesige ovale Ohren ohne Pinsel (earB: breitere Ohren), schwarzweiße Ohrrückseite, kurzer Schwanz mit
// Ringen, Flecken am Rumpf und Längsstreifen im Nacken (neckLines). Alle drei springen hoch und weit (leap), der Serval am weitesten.
 lynx:{head:'lynx',L:38,leg:1.14,bulk:.92,chest:1.02,tuck:1.1,wither:.5,neck:12.5,headS:1.2,snout:.72,ear:.42,earP:1.12,earT:1,ruff:1,tail:.22,tailW:1.35,mane:0,maneBelly:0,legW:.96,paw:1.32,tuft:0,stubTip:1,hind:1.06,pat:'spot',patN:34,patS:.8,patRing:0,legL:[.06,.18,.4],leap:1.15},
 caracal:{head:'caracal',L:40,leg:1.12,bulk:.86,chest:1,tuck:1.3,wither:.4,neck:13,headS:1.1,snout:.74,ear:.4,earP:1.5,earT:1.3,tail:.56,tailW:.95,mane:0,maneBelly:0,legW:.9,paw:1,tuft:.55,hind:1.08,legL:[.04,.12,.3],leap:1.3},
 serval:{head:'serval',L:38,leg:1.32,bulk:.8,chest:1.02,tuck:1.5,wither:.6,neck:15,headS:.98,snout:.72,ear:.4,earP:2.1,earB:1.6,earT:0,tail:.48,tailW:.95,mane:0,maneBelly:0,legW:.84,paw:.9,tuft:.5,hind:1.04,pat:'spot',patN:40,patS:.95,neckLines:1,legL:[.06,.2,.45],leap:1.35},
// Rotluchs und Ozelot (KA21, Regel 7: echtes Tier). Rotluchs: halb so groß wie der Eurasische Luchs, kompakt, Hinterbeine länger, kurze Ohrpinsel, kleiner
// Backenbart, Stummelschwanz oben schwarz an der Spitze, unten weiß, rötlich- bis graubraun mit dunklen Flecken und gebänderten Beinen. Ozelot: niedrig und
// kräftig gebaut, kurze Beine mit auffallend großen Vorderpfoten, großer Kopf, runde Ohren mit schwarzer Rückseite und weißem Fleck, mittellanger
// geringelter Schwanz; Fell mit Ketten länglicher, dunkel umrandeter Flecken mit bräunlicher Mitte (pat 'cloud', klein), Nackenstreifen, Streifen über die Backe.
 bobcat:{head:'lynx',L:36,leg:1.04,bulk:.94,chest:1.02,tuck:1.05,wither:.5,neck:12.5,headS:1.16,snout:.72,ear:.42,earP:.92,earT:.42,ruff:.7,tail:.2,tailW:1.25,mane:0,maneBelly:0,legW:.98,paw:1.12,tuft:0,stubTip:1,hind:1.07,pat:'spot',patN:30,patS:.72,patRing:0,legL:[.1,.26,.5],leap:1.12},
 ocelot:{head:'ocelot',L:39,leg:.86,bulk:.94,chest:1.02,tuck:1,wither:.4,neck:12.2,headS:1.18,snout:.74,ear:.6,tail:.6,tailW:.95,mane:0,maneBelly:0,legW:1.04,paw:1.2,tuft:.3,pat:'cloud',patN:17,patS:.56,patMid:.34,legL:[.06,.2,.5],leap:1.1}};
// KA25 Einmessen (07.12.2026, Vorschlag, Regel 11, Empfehlung ohne Rückfrage, Muster Bär B28): Klasse (☠) nach gemessener Kampfstärke, Ausgleichsfaktor
// je Sorte nur für Ausreißer (wirkt in katze-kampf.js params wie das Gewicht). Zielstufe: frische Katze ☠k schlägt k talentierte Gladiatoren in etwa der Hälfte
// der Kämpfe (Gladiatorwert GE zwischen k−0,5 und k+0,5, Toleranz 0,15). Werte und Siegquoten: KATZEN_SORTEN.md, „Einmessen (KA25)“. Notausschalter ?katzeKA25=0.
const KA25_OFF=typeof location!=='undefined'&&/[?&]katzeKA25=0/.test(location.search);
const KA25_SKULLS=KA25_OFF?{}:{asiatic:3,tsavo:2,masai:3,whitelion:2,barbary:3,cape:3,bali:2,sumatran:2,javan:2,southchina:2,indochinese:2,caspian:3,bengal:3,siberian:3,leopard:2,blackpanther:2,persian:2,jaguar:2,pantanal:2,floridapuma:2,patagonian:2,lynx:1,megantereon:2,dinofelis:2,homotherium:2,smilodon:3,populator:4,americancheetah:2,cavelion:3,ngandong:4,americanlion:3,tigon:2,liger:4};// gegen Gladiatorgruppen schwächer als die Tabelle (Befund KA25); das Verhalten bleibt bei skulls0 (katze-kampf.js params)
const KA25_BAL=KA25_OFF?{}:{};// Ausgleich je Sorte: kein Ausreißer innerhalb der Klassen gefunden, Haken bleibt für Thomas
const BREEDS=ROH.map(([id,name,bauart,kg0,cm0,len0,skulls0,w,step,extinct,desc])=>{const werte={};STATS.forEach(([k],i)=>werte[k]=w[i]);const skulls=KA25_SKULLS[id]??skulls0;
 return {id,name,bauart,group:BAUART[bauart],kg0,cm0,len0,skulls,skulls0,bal:KA25_BAL[id]??1,werte,step,extinct:!!extinct,desc,built:!!SHAPES_BY[id],shape:SHAPES_BY[id]||null,soll:Math.round(kampfOf(werte)*10)/10};});
const FIRST='barbary';
const breed=id=>BREEDS.find(b=>b.id===id)||BREEDS.find(b=>b.id===FIRST);
const shapeOf=d=>{const B=breed((d?.cat||d)?.breed||d);return B._sh||(B._sh={...SHAPE0,...(B.shape||{})});};
KATZE.BREEDS=BREEDS;KATZE.STATS=STATS;KATZE.KAMPF=KAMPF;KATZE.kampfOf=kampfOf;KATZE.BAUART=BAUART;KATZE.SHAPE0=SHAPE0;KATZE.SHAPE_INFO=SHAPE_INFO;KATZE.breed=breed;KATZE.shapeOf=shapeOf;KATZE.FIRST=FIRST;
KATZE.skullsOf=B=>(typeof B==='string'?breed(B):B).skulls;// seit KA25 nach gemessener Kampfstärke (skulls0: Tabelle aus KA0)
KATZE.BAL=KA25_BAL;KATZE.KA25_SKULLS=KA25_SKULLS;KATZE.KA25_OFF=KA25_OFF;

// ---------------------------------------------------------------- Fell und Köpfe (Sorten tragen sich in dist/katze-koepfe.js ein)
// base Fell · light Bauch und Innenseiten (Katzen sind unten heller) · shade Schatten · dark dunkel · muzzle Schnauze und Kinn · nose Nasenspiegel
// mane Mähne ums Gesicht · maneDark Mähne an Schulter, Brust und Bauch · eye Auge · tuft Schwanzquaste
const COLKEYS=['base','light','shade','dark','muzzle','nose','mane','maneDark','eye','tuft'],FURKEYS=['base','light','shade','dark'];
KATZE.COLKEYS=COLKEYS;
KATZE.COATS={_:[{id:'tawny',name:'Tawny',w:1,base:'#b8975f',light:'#dcc79c',shade:'#927548',dark:'#5c4529',muzzle:'#efe6d2',nose:'#3b2a22',mane:'#8a6a3c',maneDark:'#3a2a1b',eye:'#c9962e',tuft:'#2e2219'}]};
KATZE.HEADS={};
const NAMES=['Nero','Caligula','Brutus','Sulla','Old Hunger','Kitten','Widowmaker','Purr','Mittens','Maneater','Cicero','Tarquin','Scar','Goldie','Butcher','Crassus','Whiskers','Appetite','Sandstorm','Nemea','Commodus','Sweetie','Ribcage','Yawn','Lucullus','Dusk','Patience','Princess','Hannibal','Mercy'];
const hex2=n=>cl(Math.round(n),0,255).toString(16).padStart(2,'0');
const MIX=new Map();
function mix(a,b,t){const key=a+b+t;let v=MIX.get(key);if(v)return v;const pa=parseInt(a.slice(1,7),16),pb=parseInt(b.slice(1,7),16);
 v='#'+hex2(lerp(pa>>16,pb>>16,t))+hex2(lerp(pa>>8&255,pb>>8&255,t))+hex2(lerp(pa&255,pb&255,t));if(MIX.size>4000)MIX.clear();MIX.set(key,v);return v;}
const shadeHex=(h,f)=>'#'+[1,3,5].map(i=>hex2(parseInt(h.slice(i,i+2),16)*f)).join('');
KATZE.mix=mix;

// ---------------------------------------------------------------- Eine Katze würfeln (Verfahren der Hunde: DOG.create)
// Größe und Gewicht: Faktor 0,88–1,12 um die Sortengröße, Gewicht wächst mit der Größe und etwas mit der Kraft-Anlage
function sizeOf(B,groesse,kraftCap,bulk){const f=cl(1+(groesse-50)*.005,.88,1.12);
 return {height:Math.round(B.cm0*f),length:Math.round(B.len0*f),weight:Math.round(B.kg0*Math.pow(f,2.6)*(.94+.12*bulk)*(1+(kraftCap-B.werte.kraft)*.003))};}
function create(breedId=FIRST,seed=(Math.random()*4294967296)>>>0){const B=breed(breedId),r=mulberry(seed),caps={},stats={};
 for(const [k] of STATS){const m=B.werte[k];caps[k]=bern(r,m);stats[k]=Math.min(caps[k],bern(r,m-20));}
 const coats=KATZE.COATS[B.id]||KATZE.COATS._;let tw=coats.reduce((a,c)=>a+(c.w||1),0),x=r()*tw,coat=coats[0];for(const c of coats){x-=(c.w||1);if(x<=0){coat=c;break;}}
 const f=.94+r()*.12,colors={};for(const k of COLKEYS)colors[k]=FURKEYS.includes(k)?shadeHex(coat[k],f):coat[k];if(coat.pat)colors.pat=coat.pat;if(coat.earTip)colors.earTip=coat.earTip;// Musterfarbe (Tiger, KA9), schwarze Ohrspitzen (Kaplöwe, KA18)
 const groesse=bern(r,50,12),bulk=r(),sz=sizeOf(B,groesse,caps.kraft,bulk),mane=.86+r()*.28;
 return {id:'katze-'+seed.toString(36),seed,wv:1,breed:B.id,breedName:B.name,soll:B.soll,name:NAMES[Math.floor(r()*NAMES.length)],sex:'Male',ageYears:4+Math.floor(r()*9),
  groesse,bulk,height:sz.height,length:sz.length,weight:sz.weight,stats,caps,appearance:{coat:coat.id,coatName:coat.name,colors,mane,scarSeed:Math.floor(r()*1e6)},wins:0,losses:0,kills:0,dead:false};}
// Talent wie DOG.talent: 63 ist der Durchschnitt der Sorte
const talent=D=>{const B=breed(D.breed);return Math.round(cl(63+3.5*STATS.reduce((a,[k])=>a+(D.caps[k]-B.werte[k]),0)/STATS.length,1,99));};
// Zeichenmaß: Die Höhe des Widerrists im Stand (in Einheiten, aus der Gestalt) entspricht der Schulterhöhe der Katze.
const smooth=u=>u*u*(3-2*u);
const standH=SH=>26.5*SH.leg+11.9+(8.2+2.55*SH.chest)*SH.bulk+SH.wither;
const szOf=(D,SH)=>D.height/(CM*standH(SH));
KATZE.create=create;KATZE.sizeOf=sizeOf;KATZE.talent=talent;KATZE.szOf=szOf;KATZE.standH=standH;
// Bühnenfigur: eine Katze mit Haltung (wird vom Editor und später von Kampf und Käfig benutzt)
KATZE.actor=(D,mode='stand')=>({id:D.id,cat:D,mode,pose:null,queue:[]});
// ---------------------------------------------------------------- Streifen je Tier (KA9, Regel 5: einmal je Tier erzeugt und gemerkt, nie je Bild neu)
// Echtes Tier: Streifen laufen vom Rücken senkrecht über die Flanke und werden nach unten spitz, an der Hüfte schräg nach hinten, an der Schulter kürzer
// und schmaler; manche gabeln sich oder brechen ab, der Bauch bleibt hell. Eigener Zufall aus der Kennung der Katze (ändert nichts an ihren Werten).
// body: {u Lage vom Becken (0) zur Schulter (1), w Breite, d Länge nach unten (Anteil der Rumpfhöhe), sl Schräge, wv Welle} · leg: Querbinden je Bein · tail: Ringe (Anteil 0…1)
const STRIPES=new Map();
function stripesOf(D){const key=D.breed+'|'+D.seed;let S=STRIPES.get(key);if(S)return S;const SH=shapeOf(D),r=mulberry((D.seed^0x5f3759df)>>>0),body=[];
 const N=Math.max(4,Math.round((SH.patN||12)*(.9+.2*r()))),W=SH.patW||1,Lg=SH.patL||1;
 for(let i=0;i<N;i++){const u=.03+.95*(i+.3+.4*r())/N,sh=u>.8?1-(u-.8)*2.4:1,w=W*(.034+.026*r())*(u>.8?.8:1);
  const d=cl(Lg*(.5+.42*r())*sh+(u<.25?.12:0),.25,.95),sl=u<.35?-.03-.04*r():u>.8?.015*r():(r()-.5)*.03;
  body.push({u,w,d,sl,wv:(r()-.5)*.03});
  if(r()<.28)body.push({u:u+(r()<.5?-1:1)*w*.9,w:w*.55,d:d*(.35+.3*r()),sl:sl+.015,wv:0,dy:d*(.25+.3*r())});// Gabel oder kurzer Zwischenstreif
  if(r()<.22)body.push({u:u+(r()-.5)*.02,w:w*.8,d:.18+.12*r(),sl,wv:0,dy:.62+.12*r()});}// abgebrochenes Stück weiter unten
 const leg=[0,1,2,3].map(k=>[0,1,2,3].map(()=>({f:.15+.75*r(),l:.5+.45*r(),w:1.6+1.2*r()*(k>1?1.3:1)})).sort((a,b)=>a.f-b.f));
 const tail=[];for(let x=.3+.06*r();x<.9;x+=.1+.04*r())tail.push(x);
 const neck=[0,1].map(()=>({f:.25+.5*r(),l:.4+.4*r()}));
 S={body,leg,tail,neck};if(STRIPES.size>400)STRIPES.clear();STRIPES.set(key,S);return S;}
KATZE.stripesOf=stripesOf;
// ---------------------------------------------------------------- Rosetten je Tier (KA10, Leopard; Regel 5: einmal je Tier erzeugt und gemerkt, nie je Bild neu)
// Echtes Tier: Flanke und Rücken voller Rosetten (offene Ringe aus drei bis fünf Flecken, die Mitte etwas dunkler als das Fell, ohne Punkt darin wie beim
// Jaguar), in versetzten Reihen; Rückgrat, Schulter, Hüfte, Hals und Beine mit kleinen Vollflecken, heller Bauch mit wenigen großen Vollflecken; Schwanz oben
// gefleckt, zur Spitze hin Halbringe, Spitze oben schwarz, unten weiß. Beim Schwarzen Panther scheint dasselbe Muster nur dunkel durch (Farbe col.pat).
// ros: {u Lage vom Becken (0) zur Schulter (1), d Tiefe vom Rücken (0) zum Bauch (1), r Größe, n Flecken, rot Drehung, gap Lücke} · solid: Vollflecken
const ROS=new Map();
function rosettesOf(D){const key=D.breed+'|'+D.seed;let S=ROS.get(key);if(S)return S;const SH=shapeOf(D),r=mulberry((D.seed^0x2b6e9d31)>>>0),ros=[],solid=[],Z=SH.patS||1;
 const rows=[.24,.5,.75],per=Math.max(3,Math.round((SH.patN||16)*(.9+.2*r())/rows.length));
 rows.forEach((d0,j)=>{for(let i=0;i<per;i++){const u=.04+.9*(i+.5*(j&1)+.3*r())/per;if(u>.95)continue;
  ros.push({u,d:d0+(r()-.5)*.08+(.5-u)*.04,r:Z*(2.1+.5*r())*(j===2?.85:1),n:3+(r()<.4?1:0),rot:r()*TAU,gap:.55+.2*r()});}});
 // Hüfte und Keule (um die Mitte des Beckens, Anteile von dessen Halbmesser: a nach hinten, b nach oben): Rosetten; Schulter: Vollflecken
 const hip=[[.15,.55],[.6,.25],[.55,-.3],[.1,-.05]].map(([a,b])=>({a:a+(r()-.5)*.15,b:b+(r()-.5)*.15,r:Z*(2.1+.4*r()),n:3+(r()<.4?1:0),rot:r()*TAU,gap:.55+.2*r()}));
 const sho=[[.25,.45],[.55,.1],[.35,-.3],[.65,-.45],[.05,-.55],[.0,.15]].map(([a,b])=>({a:a+(r()-.5)*.15,b:b+(r()-.5)*.15,r:Z*(.9+.4*r())}));
 for(let i=0;i<9;i++)solid.push({u:.03+.92*(i+r())/9,d:.05+.05*r(),r:Z*(.9+.4*r())});// Rückgrat
 for(let i=0;i<4;i++)solid.push({u:.14+.72*(i+r())/4,d:.88+.05*r(),r:Z*(1.2+.5*r())});// Bauch
 const leg=[0,1,2,3].map(()=>Array.from({length:7},(_,i)=>({up:i<3,f:.12+.76*r(),s:(r()-.5)*1.1,r:Z*(.85+.35*r())})));
 const thigh=[0,1].map(()=>[[.18,.32],[.45,-.38],[.72,.12]].map(([f,s])=>({f:f+(r()-.5)*.1,s:s+(r()-.5)*.2,r:Z*(1.9+.4*r()),n:3+(r()<.4?1:0),rot:r()*TAU,gap:.55+.2*r()})));// Keule: Rosetten
 const tail=[];for(let v=.1;v<.58;v+=.11+.06*r())tail.push({v,s:(r()-.5)*.6,r:.6+.25*r()});
 const rings=[];for(let v=.63+.03*r();v<.89;v+=.08+.03*r())rings.push(v);
 const neck=Array.from({length:6},()=>({f:.12+.76*r(),s:.12+.76*r(),r:Z*(.85+.3*r())}));
 S={ros,solid,hip,sho,leg,thigh,tail,rings,neck};
 // KA11 Jaguar: eckigere Rosetten (vier bis fünf kurze Bögen, kleinere Lücken) mit ein bis vier Punkten in der Mitte (dots: [x, y, r] in Anteilen des
 // Halbmessers). Eigener Zufall, damit die Leoparden genau gleich bleiben.
 if(SH.pat==='jaguar'){const q=mulberry((D.seed^0x51ed270b)>>>0),dot=o=>{o.n=4+(q()<.45?1:0);o.gap=.62+.16*q();const m=1+Math.floor(q()*q()*4),d=[];
   for(let i=0;i<m;i++){const an=q()*TAU,rr=m===1?.08*q():.22+.12*q();d.push([Math.cos(an)*rr,Math.sin(an)*rr*.86,.17+.07*q()]);}o.dots=d;};
  ros.forEach(dot);hip.forEach(dot);thigh.forEach(T=>T.forEach(dot));}
 // KA12 Nebelparder: Wolkenflecken (zwei lange Bögen um eine lang gezogene, schräge, dunklere Mitte: ex Streckung, ang Schräge, th dickerer Rand),
 // zwei Streifen im Nacken (Flecken in zwei Linien), Schwanz mit vielen Ringen. Eigener Zufall, die anderen Sorten bleiben gleich.
 if(SH.pat==='cloud'){const q=mulberry((D.seed^0x1f83d9ab)>>>0),cl2=o=>{o.n=2;o.gap=.6+.14*q();o.ex=1.45+.55*q();o.ang=(q()-.5)*.9;o.th=.9;};
  ros.forEach(cl2);hip.forEach(cl2);thigh.forEach(T=>T.forEach(cl2));
  S.neck=[];for(const s0 of [.3,.68])for(let f=.08;f<.92;f+=.12)S.neck.push({f,s:s0+(q()-.5)*.04,r:Z*.62});
  S.tail=S.tail.filter(o=>o.v<.3);S.rings=[];for(let v=.3+.03*q();v<.9;v+=.075+.02*q())S.rings.push(v);}
 // KA14 Gepard: keine Rosetten, dicht gesetzte runde Vollflecken über Rumpf, Hüfte und Keule (bleiben unten am Bauch kleiner), Schwanz zuerst gefleckt, dann
 // vier bis sechs Ringe. Königsgepard: wenige große zusammengeflossene Kleckse und drei breite Streifen über den Rücken. Eigener Zufall.
 if(SH.pat==='spot'||SH.pat==='king'){const q=mulberry((D.seed^0x6c8e9cf5)>>>0),K2=SH.pat==='king';S.ros=[];S.hip=[];S.thigh=[[],[]];S.solid=[];
  const N=SH.patN||60;for(let i=0;i<N;i++){const u=.02+.96*q(),d=.12+.74*Math.sqrt(q());S.solid.push({u,d,r:Z*(K2?1.1+.8*q():.62+.22*q())*(d>.75?.8:1)});}
  if(K2){for(const d0 of [.03,.16,.29])for(let u=.03;u<.97;u+=.05)if(q()<.88)S.solid.push({u,d:d0+(q()-.5)*.02,r:Z*(.72+.18*q())});
   for(let i=0;i<7;i++){const u=.1+.8*q(),d=.42+.3*q();for(let k=0;k<3;k++)S.solid.push({u:u+(q()-.5)*.06,d:d+(q()-.5)*.08,r:Z*(.95+.35*q())});}}
  S.sho=Array.from({length:K2?6:12},()=>({a:(q()-.3)*1.1,b:(q()-.5)*1.4,r:Z*(K2?1+.5*q():.62+.2*q())}));
  S.thigh=[0,1].map(()=>Array.from({length:K2?3:8},()=>({f:.12+.76*q(),s:(q()-.5)*1.5,r:Z*(K2?1.3:.62)*(.85+.3*q()),solid:1})));
  S.leg.forEach(B=>B.forEach(o=>{o.r=Z*(.55+.2*q());}));
  S.tail=S.tail.filter(o=>o.v<.45);S.rings=[];for(let v=.5+.03*q();v<.88;v+=.075+.02*q())S.rings.push(v);
  S.neck=Array.from({length:K2?6:10},()=>({f:.12+.76*q(),s:.12+.76*q(),r:Z*(.55+.2*q())}));}
 // KA15 Serval: Flecken am Rumpf, im Nacken und über die Schulter drei Längsstreifen (Flecken dicht in Linien). Eigener Zufall, die anderen Sorten bleiben gleich.
 if(SH.neckLines){const q=mulberry((D.seed^0x3c6ef372)>>>0);S.neck=[];for(const s0 of [.2,.5,.8])for(let f=.04;f<.96;f+=.085)S.neck.push({f,s:s0+(q()-.5)*.05,r:Z*.5});}
 if(SH.patRing===0){S.rings=[];S.tail=[];}// KA16 Smilodon: blasse Flecken, keine Ringe am Stummelschwanz
 if(ROS.size>400)ROS.clear();ROS.set(key,S);return S;}
KATZE.rosettesOf=rosettesOf;

// ---------------------------------------------------------------- Grundformen im Pixelraster (Wunsch Thomas 27.11.2026: Pixelgrafik wie die Figuren und der Löwe aus 1.0)
// Jede Form wird zeilenweise in ganze Rasterkästchen zerlegt (wie R und bone im Löwen aus 1.0, dist/lion.js), kein weicher Rand, kein Zurücklesen von Bildern.
// GS: Kantenlänge eines Kästchens in Zeichen-Einheiten (KATZE.PX Welt-Einheiten, unabhängig von der Größe der Katze). TM: Drehung und Lage des Kopfes,
// wird auf die Punkte gerechnet statt auf die Zeichenfläche, damit auch der Kopf im selben geraden Raster liegt. Je Form ein Pfad aus Kästchen, ein fill.
KATZE.PX=1;let GS=1,TM=null,TS=1;const XS=[],XD=[];
const txf=(x,y)=>TM[0]*x+TM[2]*y+TM[4],tyf=(x,y)=>TM[1]*x+TM[3]*y+TM[5];
function spansPoly(c,P,n){const g=GS;let y0=1e9,y1=-1e9;for(let i=0;i<n;i++){const y=P[i*2+1];if(y<y0)y0=y;if(y>y1)y1=y;}
 for(let r=Math.round(y0/g),r1=Math.round(y1/g);r<r1;r++){const yc=(r+.5)*g;let m=0;
  for(let i=0,j=n-1;i<n;j=i++){const ay=P[i*2+1],by=P[j*2+1];if((ay>yc)!==(by>yc)){const x=P[i*2]+(yc-ay)/(by-ay)*(P[j*2]-P[i*2]),d=ay>yc?1:-1;let k=m++;while(k>0&&XS[k-1]>x){XS[k]=XS[k-1];XD[k]=XD[k-1];k--;}XS[k]=x;XD[k]=d;}}
  let w=0,st=0;for(let k=0;k<m;k++){if(w===0)st=XS[k];w+=XD[k];if(w===0){const xa=Math.round(st/g),xb=Math.round(XS[k]/g);if(xb>xa)c.rect(xa*g,r*g,(xb-xa)*g,g);}}}}
function spansDisk(c,x,y,r){const g=GS;if(r<g*.62){c.rect(Math.round(x/g-.5)*g,Math.round(y/g-.5)*g,g,g);return;}
 for(let q=Math.round((y-r)/g),q1=Math.round((y+r)/g);q<q1;q++){const dy=(q+.5)*g-y,h2=r*r-dy*dy;if(h2<=0)continue;const hw=Math.sqrt(h2),xa=Math.round((x-hw)/g),xb=Math.round((x+hw)/g);if(xb>xa)c.rect(xa*g,q*g,(xb-xa)*g,g);}}
const PB=[];
function loadPts(pts){const n=pts.length;if(TM)for(let i=0;i<n;i++){const x=pts[i][0],y=pts[i][1];PB[i*2]=txf(x,y);PB[i*2+1]=tyf(x,y);}else for(let i=0;i<n;i++){PB[i*2]=pts[i][0];PB[i*2+1]=pts[i][1];}return n;}
function poly(c,pts,col){c.fillStyle=col;c.beginPath();spansPoly(c,PB,loadPts(pts));c.fill();}
function disk(c,x,y,r,col){c.fillStyle=col;c.beginPath();if(TM)spansDisk(c,txf(x,y),tyf(x,y),r*TS);else spansDisk(c,x,y,r);c.fill();}
// Viele Flecken in einem Pfad und einem fill (KA10, Rosetten): spot(x,y,r) sammelt, spots(c,Farbe) füllt alle gesammelten auf einmal
const SP=[];let SPn=0;
function spots(c,col){if(!SPn)return;c.fillStyle=col;c.beginPath();for(let i=0;i<SPn;i+=3){const x=SP[i],y=SP[i+1],r=SP[i+2];if(TM)spansDisk(c,txf(x,y),tyf(x,y),r*TS);else spansDisk(c,x,y,r);}c.fill();SPn=0;}
const spot=(x,y,r)=>{SP[SPn++]=x;SP[SPn++]=Math.min(y,G-r*.3);SP[SPn++]=r;};
// Rosette (KA10): n Bögen aus dichten kleinen Flecken um die Mitte, dazwischen Lücken (gap Anteil eines Bogens), leicht flach gedrückt
function ring(x,y,o){if(o.ex){cloud(x,y,o);return;}const k=TAU/o.n,len=k*o.gap,st=Math.max(2,Math.round(len*o.r/.8));for(let i=0;i<o.n;i++)for(let j=0;j<=st;j++){const an=o.rot+i*k+len*j/st;spot(x+Math.cos(an)*o.r,y+Math.sin(an)*o.r*.86,o.r*.12+.32);}}
// Wolkenfleck (KA12, Nebelparder): lang gezogener schräger Ring mit dickerem Rand; fillR füllt die Mitte (ohne ex wie bisher ein Fleck)
function cloud(x,y,o){const k=TAU/o.n,len=k*o.gap,rx=o.r*o.ex,ry=o.r*.86,ca=Math.cos(o.ang),sa=Math.sin(o.ang),st=Math.max(3,Math.round(len*rx/.8)),w=o.r*.12*o.th+.3;
 for(let i=0;i<o.n;i++)for(let j=0;j<=st;j++){const an=o.rot+i*k+len*j/st,u=Math.cos(an)*rx,v=Math.sin(an)*ry;spot(x+u*ca-v*sa,y+u*sa+v*ca,w);}}
function fillR(x,y,o,f){if(!o.ex){spot(x,y,o.r*f);return;}const ca=Math.cos(o.ang),sa=Math.sin(o.ang),rx=o.r*o.ex;for(const m of [-.55,0,.55])spot(x+m*rx*ca,y+m*rx*sa,o.r*f*(1-Math.abs(m)*.35));}
// Jaguar (KA11): Punkte in der Mitte der Rosette, im selben fill wie der Ring
const dots=(x,y,o)=>{for(const [dx,dy,r] of o.dots)spot(x+dx*o.r,y+dy*o.r,Math.max(.45,r*o.r));};
function rr(c,x,y,w,h,col){const g=GS;c.fillStyle=col;if(TM){const cx=txf(x+w/2,y+h/2),cy=tyf(x+w/2,y+h/2),W=Math.max(1,Math.round(w*TS/g)),H=Math.max(1,Math.round(h*TS/g));c.fillRect(Math.round(cx/g-W/2)*g,Math.round(cy/g-H/2)*g,W*g,H*g);return;}
 c.fillRect(Math.round(x/g)*g,Math.round(y/g)*g,Math.max(1,Math.round(w/g))*g,Math.max(1,Math.round(h/g))*g);}
// Dünne Linie als Kette von Kästchen (wie bone im Löwen aus 1.0)
function seg(c,x,y,xx,yy,w,col){const g=GS;if(TM){const a=txf(x,y),b=tyf(x,y),d=txf(xx,yy),e=tyf(xx,yy);x=a;y=b;xx=d;yy=e;w*=TS;}
 const s=Math.max(1,Math.round(w/g))*g,n=Math.max(1,Math.ceil(Math.hypot(xx-x,yy-y)/g));c.fillStyle=col;c.beginPath();
 for(let i=0;i<=n;i++)c.rect(Math.round((x+(xx-x)*i/n-s/2)/g)*g,Math.round((y+(yy-y)*i/n-s/2)/g)*g,s,s);c.fill();}
function limb(c,x,y,xx,yy,w1,w2,col){if(TM){const a=txf(x,y),b=tyf(x,y),d=txf(xx,yy),e=tyf(xx,yy);x=a;y=b;xx=d;yy=e;w1*=TS;w2*=TS;}
 const dx=xx-x,dy=yy-y,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;PB[0]=x+nx*w1/2;PB[1]=y+ny*w1/2;PB[2]=xx+nx*w2/2;PB[3]=yy+ny*w2/2;PB[4]=xx-nx*w2/2;PB[5]=yy-ny*w2/2;PB[6]=x-nx*w1/2;PB[7]=y-ny*w1/2;
 c.fillStyle=col;c.beginPath();spansPoly(c,PB,4);spansDisk(c,x,y,w1/2);spansDisk(c,xx,yy,w2/2);c.fill();}
// Gelenk aus zwei Knochen (wie ik in dist/hund.js)
function ik(jx,jy,fx,fy,a,b,dir){let dx=fx-jx,dy=fy-jy,dd=Math.hypot(dx,dy);const mx=a+b-.05;if(dd>mx){fx=jx+dx/dd*mx;fy=jy+dy/dd*mx;dx=fx-jx;dy=fy-jy;dd=mx;}dd=Math.max(dd,Math.abs(a-b)+.1);
 const th=Math.atan2(dy,dx),al=Math.acos(cl((a*a+dd*dd-b*b)/(2*a*dd),-1,1)),an=th+dir*al;return {kx:jx+Math.cos(an)*a,ky:jy+Math.sin(an)*a,fx,fy};}
KATZE.prim={rr,poly,disk,seg,limb,hrand};

// ---------------------------------------------------------------- Haltungen
// Jede Haltung ist ein Satz Zahlen; Übergänge mischen die Zahlen weich. Die Hinterpfoten stehen in allen Haltungen an derselben Stelle
// (Zehen bei A0), nichts rutscht: Beim Hinsetzen und Hinlegen sinkt das Sprunggelenk hinter den Zehen auf den Boden, der Mittelfuß liegt dann flach.
// hx,hy Becken · p Neigung des Rumpfs (0 waagerecht) · bend Buckel der Wirbelsäule · ax,ay Sprunggelenk hinten · wx,wy Handgelenk vorn
// pa Neigung der Vorderpfote · ne Hals (Winkel nach oben) · he Kopf (Winkel nach oben) · sag Bauch sackt durch · ta Richtung des Schwanzansatzes · tc Krümmung des Schwanzes
// KA2: tdx,tdy Hinterzehen versetzt (nur im Sprung) · z ganze Katze gehoben (Flug) · dL Wirbelsäule verkürzt (Anteil) · sc Schulterblätter treten hervor
const MODES=['stand','sit','lie','crouch','side'];
function poseRaw(mode,SH){const lf=SH.leg,L=SH.L,A0=-L/2-3,H0=26.5*lf+11,WX=-L/2+L*Math.cos(.025)+1.2;
 if(mode==='sit'){const hx=A0-12*lf,hy=-9*SH.bulk,target=28*lf+6.2+hy;let p=.7;for(let i=0;i<4;i++)p=Math.asin(cl((target+4.5*Math.cos(p))/L,.2,.98));
  const sx=hx+L*Math.cos(p);return {hx,hy,p,bend:3,ax:A0-10.3*lf,ay:-3.4,wx:sx+.5*Math.cos(p)+4.5*Math.sin(p)+.8,wy:-6.2,pa:-1.3,ne:1.02,he:-.1,sag:1.2,ta:3.02,tc:-.5};}
 if(mode==='lie'){const hx=A0-9*lf,hy=-8.6*SH.bulk,p=.07,sx=hx+L*Math.cos(p);return {hx,hy,p,bend:.5,ax:A0-10.3*lf,ay:-3.4,wx:sx+21*lf,wy:-3,pa:0,ne:.84,he:.02,sag:1.6,ta:3.02,tc:-.5};}
 // Auf der Seite liegen (KA3b, Todeslage): Rumpf flach am Boden, Vorderläufe lang nach vorn, Hinterläufe lang nach hinten, Kopf flach im Sand, Schwanz gestreckt
 if(mode==='side'){const hx=-L/2-1,hy=-6.6*SH.bulk,p=-.02,sx=hx+L*Math.cos(p);return {hx,hy,p,bend:-1,ax:A0-15*lf,ay:-4.2,tdx:-27*lf,tdy:-.2,wx:sx+29*lf,wy:-4.6,pa:.12,ne:.02,he:-.34,sag:-2.4,ta:3.12,tc:-.1};}
 // Ducken (vor dem Sprung, Lauern): Bauch tief, Hinterbeine gefaltet unter dem Körper, Schultern etwas tiefer als das Becken, Kopf flach voraus
 if(mode==='crouch'){const hx=-L/2-2,hy=-(13.5*lf+9.5),p=-.07;return {hx,hy,p,bend:1.2,ax:A0-8.6,ay:-1.7-6.4*lf,wx:hx+L*Math.cos(p)+5,wy:-6.2,pa:-1.3,ne:.06,he:-.02,sag:.6,ta:2.72,tc:.45,sc:.85};}
 // Sprung (nur als Stationen von jumpPose): Absprung, Flug, Vorgreifen, Aufsetzen, Abfangen
 if(mode==='launch'){const hx=-L/2+8,hy=-H0+5,p=.42;return {hx,hy,p,bend:-.6,ax:A0+2,ay:-1.7-10.6*lf,wx:hx+L*Math.cos(p)+12,wy:hy-L*Math.sin(p)+16,pa:-.9,ne:.5,he:-.25,sag:0,ta:2.5,tc:.5,dL:-.03};}
 if(mode==='fly'){const hx=-L/2+2,hy=-H0-2,p=.1;return {hx,hy,p,bend:-1.2,ax:A0-16,ay:-23.7,tdx:-25,tdy:-17,wx:hx+L*Math.cos(p)+27,wy:hy-L*Math.sin(p)+9,pa:-.3,ne:.2,he:-.1,sag:0,ta:3.05,tc:.25,dL:-.05};}
 if(mode==='reach'){const hx=-L/2-1,hy=-H0-4,p=-.22;return {hx,hy,p,bend:1.6,ax:A0-5,ay:-25.7,tdx:-12,tdy:-16,wx:hx+L*Math.cos(p)+15,wy:hy-L*Math.sin(p)+19,pa:-1,ne:.55,he:-.2,sag:0,ta:3.5,tc:-.3,dL:.04};}
 if(mode==='touch')return {hx:-L/2-3,hy:-H0-4,p:-.2,bend:1.8,ax:A0-1,ay:-22.2,tdx:-6,tdy:-11,wx:WX,wy:-6.2,pa:-1.3,ne:.6,he:-.18,sag:0,ta:3.7,tc:-.5,dL:.05};
 if(mode==='absorb')return {hx:-L/2-5,hy:-H0+5,p:-.1,bend:1,ax:A0-4.5,ay:-1.7-9.6*lf,wx:WX,wy:-6.2,pa:-1.3,ne:.5,he:-.12,sag:.4,ta:2.9,tc:.6,dL:.03};
 const hx=-L/2,hy=-H0,p=.025;return {hx,hy,p,bend:0,ax:A0-3.3,ay:-1.7-10.5*lf,wx:hx+L*Math.cos(p)+1.2,wy:-6.2,pa:-1.3,ne:.42,he:-.14,sag:0,ta:1.95,tc:1.75};}
const KEYS=['hx','hy','p','bend','ax','ay','wx','wy','pa','ne','he','sag','ta','tc','tdx','tdy','z','dL','sc'];
// Lange Hinterbeine (KA13, Puma: hind > 1): Becken höher, Rücken fällt zur Schulter ab, Sprunggelenk höher; die Schulterhöhe bleibt. Ohne hind wie bisher.
function poseSet(mode,SH){const P=poseRaw(mode,SH);
 if(SH.hind&&SH.hind!==1&&mode!=='sit'&&mode!=='lie'&&mode!=='side'&&mode!=='crouch'){const e=(SH.hind-1)*29*SH.leg*.92;P.hy-=e;P.p=Math.asin(cl(Math.sin(P.p)-e/SH.L,-.9,.9));if(P.ay!==undefined)P.ay-=(SH.hind-1)*10.5*SH.leg;}for(const k of KEYS)if(P[k]===undefined)P[k]=0;return P;}
const ease=u=>u*u*u*(u*(u*6-15)+10);
// Aktuelle Haltung (gemischt). Schwere Katzen brauchen etwas länger.
function curPose(a,t,SH){const P=a.pose;if(!P||P.mode!==a.mode&&!P.to){const set=poseSet(a.mode,SH);a.pose={mode:a.mode,cur:set,to:null};return set;}
 if(P.to){const u=cl((t-P.t0)/P.dur,0,1),e=ease(u),cur={};for(const k of KEYS)cur[k]=lerp(P.from[k],P.to[k],e);
  const dw=Math.abs(P.to.wx-P.from.wx)+Math.abs(P.to.wy-P.from.wy);if(dw>4)cur.wy-=Math.sin(Math.PI*u)*Math.min(4,dw*.2);// Pfote wird gehoben, nicht geschoben
  P.cur=cur;if(u>=1){P.to=null;P.cur=poseSet(P.mode,SH);if(a.queue.length)setMode(a,a.queue.shift(),t,true);}return P.cur;}
 return P.cur=poseSet(P.mode,SH);}
// Haltung wechseln. Vom Sitzen ins Liegen rutschen die Vorderpfoten vor, alles andere geht direkt.
function setMode(a,mode,t=performance.now()/1000,queued=false){if(!MODES.includes(mode)||a.jump)return;const SH=a.SH||shapeOf(a.cat);if(!queued)a.queue.length=0;
 const from={...curPose(a,t,SH)},was=a.pose?.mode||a.mode;if(mode===was&&!a.pose?.to)return;
 const heavy=cl(a.cat.weight/200,.3,2),dur=KATZE.FLINK&&a.leapWant&&mode==='crouch'?.18+.08*heavy:(mode==='crouch'||was==='crouch'?.5:.75)+.35*heavy;// zum Sprung duckt sie sich blitzschnell (flink)
 a.mode=mode;a.pose={mode,from,to:poseSet(mode,SH),t0:t,dur,cur:from};}
KATZE.MODES=MODES;KATZE.setMode=setMode;KATZE.poseSet=poseSet;
KATZE.snap=(a,mode)=>{a.mode=mode;a.pose=null;a.queue.length=0;a.jump=null;a.v=0;a.gs=0;a.gb=0;a.go=null;a.want=null;a.leapWant=false;a.turn=null;a.turnWant=false;a.tl=0;};
KATZE.moving=a=>!!(a.pose&&a.pose.to)||a.queue.length>0||!!a.jump;

// ---------------------------------------------------------------- Gangarten (KA2; Muster wie GAITS/footCyc in dist/baer.js und dist/hund.js, eigene Katzenwerte)
// off: Versatz je Bein [hinten fern, vorn fern, hinten nah, vorn nah] · duty: Anteil am Boden · stride: Weg der Pfote am Boden · v: Tempo (Einheiten je Sekunde)
// roll: Abrollen (Sprunggelenk bzw. Handgelenk wandert über die stehenden Zehen) · curl: Pfote klappt im Schwung ein · hs, fs: Pfoten greifen weiter vor
// B: Körper im Gang [Becken tiefer, Neigung, Hals, Kopf, Schwanzansatz, Schwanzkrümmung] · bob, pit, nod: Wippen, Nicken · scap: Schulterblätter treten hervor
// Schleichen und Schritt: eine Seite nach der anderen (hinten, dann vorn), die Hinterpfote tritt fast in die Spur der Vorderpfote. Trab: über Kreuz.
// Galopp: erst beide Hinterpfoten, dann beide Vorderpfoten, dann Schwebephase mit gekrümmter Wirbelsäule; beim Abdruck streckt sie sich.
const GAITS={stalk:{name:'Stalk',de:'Schleichen',off:[.5,.22,0,.72],duty:.76,stride:19,lift:3.4,roll:.45,curl:.55,v:15,hs:2,fs:0,B:[9,-.03,-.42,.12,.7,-1.1],bob:.4,pit:.012,nod:.015,scap:1},
 walk:{name:'Walk',de:'Schritt',off:[.5,.25,0,.75],duty:.64,stride:31,lift:3.4,roll:.55,curl:.45,v:50,hs:3,fs:0,B:[1.8,0,-.2,.05,.2,0],bob:.7,pit:.02,nod:.035,scap:.6},
 trot:{name:'Trot',de:'Trab',off:[.5,0,0,.5],duty:.46,stride:28,lift:5,roll:.6,curl:.5,v:125,hs:4,fs:1,B:[2.6,0,-.12,.03,.45,-.6],bob:1.1,pit:.008,nod:.02,scap:.3},
 gallop:{name:'Gallop',de:'Galopp',off:[0,.7,.92,.6],duty:.24,stride:46,lift:9,roll:.7,curl:.6,v:420,hs:7,fs:3,B:[5,0,-.18,.1,.95,-1.3],bob:0,pit:0,nod:0,scap:.2}};
const GK=['stalk','walk','trot','gallop'];
// Sprint (KA3f1): echter Löwe bis rund 60 km/h auf kurzer Strecke, Schritt rund 6 m, kurze Bodenzeit, die Pfoten greifen weit vor und klappen stark ein,
// Hals tief und gerade nach vorn, Schulterblätter treten bei jedem Aufsetzen hervor. 560 Einheiten/s ≈ 45 km/h im Spielmaßstab (vorläufig, KA25).
const GAL0={...GAITS.gallop,B:GAITS.gallop.B.slice()},GAL1={...GAL0,v:560,stride:50,lift:11,duty:.21,roll:.85,curl:.8,hs:8,fs:3,B:[6,0,-.34,-.02,.95,-1.3],scap:1};
KATZE.setSprint=on=>{KATZE.SPRINT=on?1:0;const G=on?GAL1:GAL0;Object.assign(GAITS.gallop,G);GAITS.gallop.B=G.B.slice();};KATZE.setSprint(KATZE.SPRINT);
// Eine Pfote im Takt: sS Schrittweite (0–1), sL Hub (0–1). s: Fortschritt der Standphase
function footCyc(G,c,i,sS,sL,lf){const u=((c+G.off[i])%1+1)%1,st=G.stride*lf*sS;
 if(u<G.duty){const s=u/G.duty,q=s>.72?(s-.72)/.28:0;return {dx:st*(.5-s),up:0,a:-G.roll*q*q*sL,st:true,s};}
 const v=(u-G.duty)/(1-G.duty),w=v*v*(3-2*v),sn=Math.sin(Math.PI*v);return {dx:st*(w-.5),up:G.lift*lf*sL*sn,a:(-G.roll*(1-w)-G.curl*sn)*sL,st:false,s:0};}
// Befehle: go = null | 'stalk' | 'walk' | 'trot' | 'gallop'. Die Katze hält erst an, wechselt die Haltung und läuft dann los.
KATZE.GAITS=GAITS;KATZE.GK=GK;
KATZE.go=(a,kind)=>{a.go=GAITS[kind]?kind:null;a.want=null;a.leapWant=false;};
KATZE.pose=(a,mode)=>{if(MODES.includes(mode)){a.go=null;a.want=mode;a.leapWant=false;}};
// Sprung: hält an, duckt sich, wackelt kurz mit dem Hinterteil, springt aus den Hinterbeinen ab, fliegt gestreckt mit vorgestreckten Pranken, landet auf den Vorderpfoten.
KATZE.leap=a=>{if(a.jump)return;a.go=null;a.want='crouch';a.leapWant=true;};
// Wenden (KA2b): Die Katze bremst, steht auf, dreht sich über die Vorderansicht um die Hochachse und läuft danach in die neue Richtung weiter.
KATZE.turn=a=>{a.turnWant=true;};KATZE.facing=a=>a.facing||1;
// Sprungweite in Einheiten, abgeleitet aus Schnelligkeit, Kraft und Gewicht (kein eigener Wert; vorläufig, wird in KA25 eingemessen)
KATZE.leapRange=D=>cl((95+.5*D.stats.tempo+.45*D.stats.kraft-12*Math.log2(D.weight/100))*(shapeOf(D).leap||1),60,260);// leap je Gestalt (KA12), sonst 1
function startJump(a,t,SH){const D=a.cat,sz=szOf(D,SH),hs=Math.sqrt(cl(D.weight/200,.3,2)),range=Math.min(KATZE.leapRange(D),a.leapDist||1e9)/sz,h=(KATZE.WUCHT?.2:.12)*range,Tf=2*Math.sqrt(2*h*sz/441);// 441 Einheiten/s² = Erdbeschleunigung
 const tw=KATZE.FLINK?.24:.5,t1=tw+(KATZE.FLINK?.17:.2)*hs,t2=t1+Tf,ta=t2+.14,t3=ta+.36*hs,F=[[0,'crouch'],[tw,'crouch'],[t1,'launch'],[t1+.38*Tf,'fly'],[t1+.78*Tf,'reach'],[t2,'touch'],[ta,'absorb'],[t3,'stand']].map(([tt,m])=>({t:tt,P:poseSet(m,SH),m:{}}));
 // Steigungen je Station: null, wo die Richtung wechselt oder ein Wert stehen bleibt (stehende Pfoten bleiben stehen, nichts schwingt über)
 for(const k of KEYS)for(let i=0;i<F.length;i++){if(i===0||i===F.length-1){F[i].m[k]=0;continue;}const d0=(F[i].P[k]-F[i-1].P[k])/(F[i].t-F[i-1].t),d1=(F[i+1].P[k]-F[i].P[k])/(F[i+1].t-F[i].t);F[i].m[k]=d0*d1<=0?0:2*d0*d1/(d0+d1);}
 const vx=(range-2)/(Tf+.3*(t1-tw)+.3*(ta-t2));a.jump={t0:t,d0:a.dist||0,tw,t1,t2,ta,t3,Tf,h,vx,dA:.3*vx*(t1-tw),dB:.3*vx*(ta-t2),range,frames:F};a.mode='crouch';a.pose=null;}
// Weg im Sprung: im Abdruck beschleunigt der Körper über den stehenden Hinterpfoten, im Flug gleiches Tempo, nach dem Aufsetzen läuft er über den stehenden Vorderpfoten aus
function jumpWay(J,u){if(u<=J.tw)return 0;if(u<J.t1){const s=(u-J.tw)/(J.t1-J.tw);return J.dA*s*s;}if(u<J.t2)return J.dA+J.vx*(u-J.t1);const s=cl((u-J.t2)/(J.ta-J.t2),0,1);return J.dA+J.vx*J.Tf+2*J.dB*(s-s*s/2);}
const jumpV=(J,u)=>u<=J.tw||u>=J.ta?0:u<J.t1?.6*J.vx*(u-J.tw)/(J.t1-J.tw):u<J.t2?J.vx:.6*J.vx*(1-(u-J.t2)/(J.ta-J.t2));
function jumpPose(a,t){const J=a.jump,u=cl(t-J.t0,0,J.t3),F=J.frames;let i=0;while(i<F.length-2&&u>=F[i+1].t)i++;
 const A=F[i],B=F[i+1],h=B.t-A.t,s=cl((u-A.t)/h,0,1),s2=s*s,s3=s2*s,h00=2*s3-3*s2+1,h10=s3-2*s2+s,h01=-2*s3+3*s2,h11=s3-s2,cur={};
 for(const k of KEYS)cur[k]=h00*A.P[k]+h10*h*A.m[k]+h01*B.P[k]+h11*h*B.m[k];
 if(u<J.tw){const e=smooth(cl(u/.12,0,1))*smooth(cl((J.tw-u)/.1,0,1)),w=u*TAU*(KATZE.FLINK?8:5.5);cur.hx+=.8*e*Math.sin(w);cur.hy+=.35*e*Math.sin(w+1.3);cur.tc+=.3*e*Math.sin(w*.5);}
 const f=(u-J.t1)/J.Tf;cur.z=f>0&&f<1?4*J.h*f*(1-f):0;
 const hb=u<J.t1?-jumpWay(J,u):-J.dA*(1-smooth(cl(f/.3,0,1))),fb=u<J.t2?J.dB*smooth(cl(f,0,1)):J.dB-(jumpWay(J,u)-J.dA-J.vx*J.Tf);cur.tdx+=hb;cur.ax+=hb;cur.wx+=fb;return cur;}
// Einen Zeitschritt rechnen (einmal je Bild vor dem Zeichnen). Kosten: ein paar Rechnungen, kein Zeichnen.
function step(a,dt,t){dt=cl(dt,0,.05);let bd=1;const D=a.cat,SH=a.SH||shapeOf(D),lf=SH.leg,hs=Math.sqrt(cl(D.weight/200,.3,2)),pc=a.pace||1;let v=a.v||0;const v0=v;
 if(a.jump){const J=a.jump,u=t-J.t0;v=jumpV(J,u);a.gs=0;a.gb=0;a.dist=J.d0+(a.facing||1)*jumpWay(J,u);if(u>=J.t3){a.jump=null;a.mode='stand';a.pose=null;a.want=null;}}
 else{const need=a.turnWant?'stand':a.want||(a.go?'stand':null),busy=KATZE.moving(a);let vT=0;
  if(need&&a.mode!==need){if(v<1&&!busy&&!a.turn){v=0;setMode(a,need,t);}}
  else if(a.turnWant&&!a.turn){if(!busy&&v<20){a.turnWant=false;a.turn={t0:t,dur:(.8+.3*hs)/(a.rate||1),from:a.facing||1};}}// bremst erst (vT bleibt 0), wendet dann
  else if(a.turn){}
  else if(a.leapWant){if(!busy&&v<1){v=0;a.leapWant=false;a.want=null;startJump(a,t,SH);}}
  else{if(a.want)a.want=null;if(a.go&&!busy)vT=GAITS[a.go].v*pc;}
  // rückwärts (KA3b, wie BAER a.back): a.back = 1 lässt den Gang rückwärts laufen, die Pfoten stehen dabei fest; Richtungswechsel nur im Stand
  if(v<1)a.bdir=a.back?-1:1;bd=a.bdir||1;if(bd!==(a.back?-1:1))vT=0;
  // Tempo: Katzen kommen schnell in Fahrt; die Gangart folgt dem Tempo (Schritt, Trab, Galopp), Schleichen nur auf Befehl
  const acc=(KATZE.SPRINT?(380+1.9*Math.max(vT,v)):KATZE.FLINK?(240+1.6*Math.max(vT,v)):(60+1.2*Math.max(vT,v)))/hs*(vT<v?1.4:1);v+=cl(vT-v,-acc*dt,acc*dt);// flink: in gut einer Sekunde im vollen Galopp
  const slow=a.go==='stalk'||!a.go&&a.gk==='stalk';a.gk=v>210*pc?'gallop':v>80*pc?'trot':slow&&v<30*pc?'stalk':'walk';
  const W=a.gw||(a.gw=[0,1,0,0]),ki=GK.indexOf(a.gk);let sum=0,len=0;for(let k=0;k<4;k++){W[k]+=cl((k===ki?1:0)-W[k],-dt*3.2,dt*3.2);sum+=W[k];}
  for(let k=0;k<4;k++){W[k]/=sum;len+=W[k]*GAITS[GK[k]].stride/GAITS[GK[k]].duty;}
  a.gs=smooth(cl(v/10,0,1));a.gb=cl((a.gb||0)+(v>1||vT>0?1:-1)*dt*2.4,0,1);
  // Wenden: ab der Mitte gilt die neue Richtung; die Pfoten treten dabei einmal auf der Stelle um
  if(a.turn){const u=(t-a.turn.t0)/a.turn.dur;a.tl=Math.sin(Math.PI*cl(u,0,1));if(u>=.5)a.facing=-a.turn.from;if(u>=1){a.turn=null;a.tl=0;}}
  a.cyc=(a.cyc||0)+bd*v*dt/(len*lf*Math.max(a.gs,.3))+(a.turn?dt*1.5*a.tl*(1-a.gs):0);}
 a.v=v;if(!a.jump)a.dist=(a.dist||0)+bd*v*dt*(a.facing||1);
 // Mähne und Schwanz: Feder, angeregt vom Auf und Ab des Gangs (q) und vom Anfahren und Bremsen (qx)
 const c=a.cyc||0,gal=a.gw?a.gw[3]:0,tq=a.gs*((1-gal)*.6*Math.sin(2*TAU*c)+gal*2*Math.sin(TAU*(c-.2)));
 const tx=cl(-(v-v0)/Math.max(dt,1e-3)*.01-v*.004,-3.5,3.5),om=13/hs,dm=.5*om;
 a.qv=(a.qv||0)+(om*om*(tq-(a.q||0))-dm*(a.qv||0))*dt;a.q=cl((a.q||0)+a.qv*dt,-4,4);
 a.qxv=(a.qxv||0)+(om*om*(tx-(a.qx||0))-dm*(a.qxv||0))*dt;a.qx=cl((a.qx||0)+a.qxv*dt,-4,4);}
KATZE.step=step;
// Echte Drehung über die Vorderansicht (KA2b, wie BAER.yaw in dist/baer.js): b Drehwinkel des Rumpfs (0 Seite … π/2 von vorn … π andere Seite),
// h Drehwinkel des Kopfes: er führt, dreht zuerst zum Betrachter und kommt zuerst an. l Drehwinkel des Schwanzes: er hängt nach und steuert gegen.
// F: Blickrichtung vor dem Wenden.
const yawOf=(a,t)=>{const u=cl((t-a.turn.t0)/a.turn.dur,0,1),b=Math.PI*smooth(u),w=Math.sin(Math.PI*u);return {F:a.turn.from,b,h:Math.min(Math.PI,b+.7*w),l:Math.max(0,b-.6*w),w};};
KATZE.yaw=(a,t)=>a.turn?yawOf(a,t):null;
// Lage des Kopfes im Bild (x), auch während des Wendens (für Messungen im Editor und in Tests)
KATZE.headX=(a,t,R)=>{const Y=a.turn?yawOf(a,t):null,F=Y?Y.F:(a.facing||1);return F*(Y?Math.cos(Y.b):1)*R.nbx+F*(Y?Math.cos(Y.h):1)*(R.hcx-R.nbx);};

// ---------------------------------------------------------------- Mimik (KA2): Ohren spielen, Zähne zeigen, gähnen, Lippe hochziehen (Flehmen), brüllen, Schwanz peitscht
const EXPR={ears:{de:'Ohren',dur:1.6},snarl:{de:'Zähne zeigen',dur:2.6},yawn:{de:'Gähnen',dur:3.2},flehmen:{de:'Lippe hochziehen',dur:3},roar:{de:'Brüllen',dur:3},lash:{de:'Schwanz peitscht',dur:2.4}};
KATZE.EXPR=EXPR;KATZE.express=(a,kind,t)=>{if(EXPR[kind])a.expr={kind,t0:t,dur:EXPR[kind].dur};};
function faceOf(a,t,ph){const F={mouth:0,lip:0,ear:0,blink:0,nose:0,tongue:0,dne:0,dhe:0,lash:0,claws:0},bt=(t+ph*3)%4.9;if(t>0&&bt>4.76)F.blink=1;
 const J=a.jump;if(J){const u=t-J.t0,fl=smooth(cl((u-J.tw)/.12,0,1))*smooth(cl((J.t2+.1-u)/.2,0,1));F.ear=.6*(1-fl)-.8*fl;F.mouth=.7*fl;F.lip=.95*fl;F.nose=fl;F.claws=fl;return F;}
 const X=a.expr;if(!X)return F;const u=(t-X.t0)/X.dur;if(u>=1||u<0){if(u>=1)a.expr=null;return F;}
 const ramp=X.kind==='yawn'?.36:X.kind==='roar'?.12:.2,e=smooth(cl(u/ramp,0,1))*smooth(cl((1-u)/ramp,0,1));
 if(X.kind==='snarl'){F.lip=e*(.96+.04*Math.sin(t*31));F.mouth=.42*e;F.ear=-e;F.nose=e;F.dne=-.1*e;F.dhe=-.05*e;F.lash=.6*e;}
 else if(X.kind==='yawn'){F.mouth=e;F.tongue=e;F.dhe=.34*e;F.dne=.1*e;F.ear=-.5*e;if(e>.4)F.blink=1;}
 else if(X.kind==='flehmen'){F.lip=.85*e;F.mouth=.16*e;F.nose=e;F.dne=.22*e;F.dhe=.42*e;F.ear=-.3*e;if(e>.6)F.blink=1;}
 // Brüllen (Thomas 01.12.2026: bedrohlicher): Maul weit auf (rund 55°), Lippe ganz hoch, alle Zähne frei, Nase gerunzelt, Ohren angelegt
 else if(X.kind==='roar'){F.mouth=1.22*e*(.95+.05*Math.sin(t*27));F.lip=e;F.nose=e;F.tongue=.3*e;F.dne=.12*e;F.dhe=.26*e;F.ear=-.75*e;}
 else if(X.kind==='lash')F.lash=e;
 else F.ear=Math.sin(u*TAU*2)*e;
 return F;}

// ---------------------------------------------------------------- Überlagerung für Angriffe (KA3a, dist/katze-kampf.js; wie BAER.over)
// a.over: Zahlen, die auf die Haltung addiert werden (Schlüssel wie KEYS), dazu nx,ny,na (nahe Vorderpranke: Versatz und Winkel), fx,fy,fa (ferne Vorderpranke),
// mouth, lip, tongue, claws, lash (mindestens so viel), ear (addiert). Ohne a.over rechnet und zeichnet die Katze genau wie vorher.
function overPose(C,O){const R={};for(const k of KEYS)R[k]=C[k]+(O[k]||0);return R;}
function overFace(F,O){for(const k of ['mouth','lip','tongue','claws','lash'])if(O[k]>F[k])F[k]=O[k];if(O.ear)F.ear=cl(F.ear+O.ear,-1,1);if(O.blink>.5)F.blink=1;else if(O.blink<-.5)F.blink=0;return F;}// blink (KA7, Käfig): 1 Augen zu (Schlaf), -1 starrt ohne Blinzeln
// ---------------------------------------------------------------- Skelett
const FOOT=[0,1,2,3].map(()=>({dx:0,up:0,a:0,st:false,s:0}));
function rig(a,t,SH){const O=a.over,C0=a.jump?jumpPose(a,t):curPose(a,t,SH),C=O?overPose(C0,O):C0,lf=SH.leg,D=a.cat,ph=(D.seed%97)*.13,A0=-SH.L/2-3,z=C.z,air=z>.01;
 const breathe=Math.sin(t*1.3+ph),F=O?overFace(faceOf(a,t,ph),O):faceOf(a,t,ph),gs=a.jump?0:(a.gs||0),gb=a.jump?0:smooth(a.gb||0),c=a.cyc||0,tl=a.jump?0:(a.tl||0),gl=Math.max(gs,.85*tl);
 // Gang: Pfoten im Takt, Rumpf wippt und nickt; im Galopp krümmt und streckt sich die Wirbelsäule
 let dhy=0,dp=0,dbend=0,dne=F.dne,dhe=F.dhe,dL=0,dta=0,dtc=0,hsx=0,fsx=0,sc0=C.sc,sc1=C.sc,mh=O&&O.mus||0,mf=O&&O.mus||0,F4=null,twA=.75*F.lash,twP=t*8.5,twK=2.6;
 if(gs>.002||gb>.002||tl>.002){F4=FOOT;for(const o of F4){o.dx=0;o.up=0;o.a=0;o.st=false;o.s=0;}const W=a.gw||[0,1,0,0];let wm=0,sg=0;
  for(let k=0;k<4;k++){const w=W[k];if(w<.002)continue;const G=GAITS[GK[k]],g=gs*w,b=gb*w,S=G.B,dom=w>wm;if(dom){wm=w;sg=G.scap;}
   for(let i=0;i<4;i++){const f=footCyc(G,c,i,gs,gl,lf),o=F4[i];o.dx+=w*f.dx;o.up+=w*f.up;o.a+=w*f.a;if(dom){o.st=f.st;o.s=f.s;}}
   dhy+=b*S[0];dp+=b*S[1];dne+=b*S[2];dhe+=b*S[3];dta+=b*S[4];dtc+=b*S[5];hsx+=g*G.hs;fsx+=g*G.fs;
   if(k===3){const fl=Math.cos(TAU*(c-.85)),sp=KATZE.SPRINT,cp=Math.cos(TAU*(c-.05));dhy-=g*(sp?3.2:2.4)*Math.cos(TAU*(c-.8));dp+=g*.11*cp;dbend+=g*((sp?3.9:2.4)*fl+.4);dL+=g*((sp?.17:.1)*fl+.02);dne-=g*(sp?.15:.08)*cp;dtc+=g*(sp?.42:.25)*Math.sin(TAU*c);if(sp){dhe-=g*.05*cp;dta+=g*.1*Math.sin(TAU*c+1.2);}}
   else{dhy+=g*G.bob*Math.sin(2*TAU*c+.6);dp+=g*G.pit*Math.sin(2*TAU*c+1.4);dne+=g*G.nod*Math.sin(2*TAU*c+.9);}}
  sc0=Math.max(sc0,gs*sg*(F4[1].st?Math.sin(Math.PI*F4[1].s):0));sc1=Math.max(sc1,gs*sg*(F4[3].st?Math.sin(Math.PI*F4[3].s):0));
  if(twA<.05){twA=gs*.1;twP=2*TAU*c;twK=2;}
  if(KATZE.SPRINT){const ps=i=>F4[i].st?Math.sin(Math.PI*cl(F4[i].s*1.3,0,1)):0,gw=W[3]*gs+.5*W[2]*gs;mh=Math.max(mh,gw*ps(2));mf=Math.max(mf,gw*ps(3));}}// Muskeln arbeiten: Schenkel beim Abdruck, Oberarm beim Aufsetzen
 if(tl>.002){dhy+=1.6*tl;dne-=.14*tl;dhe-=.05*tl;dta+=.5*tl;dtc-=.5*tl;}
 const L=SH.L*(1-C.dL-dL),p=C.p+dp,bend=C.bend+dbend,Tx=Math.cos(p),Ty=-Math.sin(p),Nx=-Math.sin(p),Ny=-Math.cos(p),hd=SH.hind||1,fem=14*lf*hd,tib=15*lf*hd,hum=12.5*lf,rad=16.5*lf,Ty0=Math.abs(Math.sin(C.p)),MC=4.2;
 let hx=C.hx+SH.L*dL*.5,hy=C.hy+breathe*.1+dhy-z;
 // Hinterpfoten stehen fest: reicht das Bein im Übergang nicht, gibt das Becken nach, nicht die Pfote
 if(!F4&&!air&&C.tdy>-.5){const jx=hx+1.5*Tx-3*Nx,jy=hy+1.5*Ty-3*Ny,dx=C.ax-jx,dy=C.ay-jy,d=Math.hypot(dx,dy),mx=fem+tib-.4;if(d>mx){hx+=dx/d*(d-mx);hy+=dy/d*(d-mx);}}
 const sx=hx+L*Tx,sy=hy+L*Ty;
 // Abrollen: Das Gelenk wandert über die stehenden Zehen (Winkel a < 0), im Schwung klappt die Pfote ein. In der Luft folgt die Pfote dem Bein.
 const leg=(front,near)=>{const off=near?0:1,g=F4&&F4[(near?2:0)+(front?1:0)],ga=g?g.a:0;
  if(front){const jx=sx+.5*Tx-4.5*Nx+off*1.3,jy=sy+.5*Ty-4.5*Ny-off*.5;let wx=C.wx-off*(3-5*Ty0),wy=C.wy-off*Ty0*1.2-z,ang=C.pa;if(O){wx+=(near?O.nx:O.fx)||0;wy+=(near?O.ny:O.fy)||0;ang+=(near?O.na:O.fa)||0;}
   if(g){const tx=wx+MC*Math.cos(ang)+g.dx+fsx,ty=wy-MC*Math.sin(ang)-g.up;ang+=ga;wx=tx-MC*Math.cos(ang);wy=ty+MC*Math.sin(ang);}
   const r=ik(jx,jy,wx,wy,hum,rad,1);
   return {front,near,jx,jy,kx:r.kx,ky:Math.min(r.ky,-4.9*SH.legW),fx:r.fx,fy:Math.min(r.fy,-3.2*SH.legW),ang,st:g?g.st:!air,px:r.fx+MC*Math.cos(ang)};}
  const jx=hx+1.5*Tx-3*Nx-off*1.2,jy=hy+1.5*Ty-3*Ny-off*.4;let tx=A0+off*3.2+C.tdx,ty=-1.7+C.tdy-z,mx=C.ax-A0-C.tdx,my=C.ay+1.7-C.tdy,pa=0;
  if(g){tx+=g.dx+hsx;ty-=g.up;const co=Math.cos(-ga),si=Math.sin(-ga),x=mx;mx=x*co-my*si;my=x*si+my*co;pa=ga*1.1;}
  const r=ik(jx,jy,tx+mx,ty+my,fem,tib,-1),free=air||C.tdy<-.5||g&&!g.st;if(free){tx=r.fx-mx;ty=r.fy-my;}
  return {front,near,jx,jy,kx:r.kx,ky:Math.min(r.ky,-5.5*SH.legW),fx:r.fx,fy:Math.min(r.fy,-2.9*SH.legW),tx,ty,pa,st:g?g.st:!free,px:tx};};
 const nbx=sx+3*Tx+2*Nx,nby=sy+3*Ty+2*Ny,nod=breathe*.012,ne=C.ne+nod+dne;
 const hcx=nbx+SH.neck*Math.cos(ne),hcy=nby-SH.neck*Math.sin(ne);
 return {C,p,bend,Tx,Ty,Nx,Ny,hx,hy,sx,sy,L,z,breathe,ph,legs:[leg(false,false),leg(true,false),leg(false,true),leg(true,true)],nbx,nby,hcx,hcy,he:C.he+nod+dhe,face:F,
  ta:C.ta+dta,tc:C.tc+dtc,twA,twP,twK,sc0,sc1,mh,mf,q:a.q||0,qx:a.qx||0,cx:(hx+sx)/2,lie:cl(1-Math.abs(hy+9)/8,0,1)*(1-cl(p*2,0,1))};}
KATZE.rig=(a,t)=>rig(a,t,a.SH||shapeOf(a.cat));

// ---------------------------------------------------------------- Wunden und Blut an der Katze (KA3a): sitzen an der getroffenen Stelle und wandern mit dem Körper
// Stellen: kopf, hals, brust, bauch (Flanke), vl (Vorderpranke), hl (Hinterlauf). Wunde: {part,u,v,size 1–6,kind: claw|bite|cut|stab|blunt,seed}
// Zeichenarbeit: höchstens 20 Wunden je Katze (katze-kampf.js hält die Liste so kurz; hier ist bei 48 Schluss), alle zusammen zwei Füllungen.
function anchor(R,part){const {Tx,Ty,Nx,Ny,hx,hy,sx,sy}=R,l=R.legs;
 if(part==='kopf')return [R.hcx+1.5,R.hcy-1];if(part==='hals')return [(R.nbx+R.hcx)/2,(R.nby+R.hcy)/2+1];
 if(part==='brust')return [sx-4*Tx-5*Nx,sy-4*Ty-5*Ny];if(part==='vl')return [(l[3].jx+l[3].kx)/2,(l[3].jy+l[3].ky)/2+1];
 if(part==='hl')return [(l[2].jx+l[2].kx)/2,(l[2].jy+l[2].ky)/2+1];return [(hx+sx)/2-4*Nx,(hy+sy)/2-4*Ny];}
KATZE.anchor=anchor;
// Kästchen in den laufenden Pfad legen (Rechnung wie rr, aber ohne eigenes Füllen): alle Wunden einer Farbe werden zusammen gefüllt
function wq(c,x,y,w,h){const g=GS;if(TM){const cx=txf(x+w/2,y+h/2),cy=tyf(x+w/2,y+h/2),W=Math.max(1,Math.round(w*TS/g)),H=Math.max(1,Math.round(h*TS/g));c.rect(Math.round(cx/g-W/2)*g,Math.round(cy/g-H/2)*g,W*g,H*g);return;}
 c.rect(Math.round(x/g)*g,Math.round(y/g)*g,Math.max(1,Math.round(w/g))*g,Math.max(1,Math.round(h/g))*g);}
function drawWounds(c,a,R){const W=a.wounds,n0=W.length,A=WA;for(let i=0;i<n0;i++){const q=anchor(R,W[i].part);A[i*2]=q[0]+W[i].u;A[i*2+1]=Math.min(q[1]+W[i].v,-1.2);}
 // zwei Durchgänge, je Farbe ein Pfad: dunkel (Wundränder, Löcher, Prellungen), rot (offenes Fleisch, Rinnsal). Nur Kästchen, Furchen und Schnitte als Treppe.
 for(let pass=0;pass<2;pass++){c.fillStyle=pass?'#8d1c13':'#5d140f';c.beginPath();
  for(let i=0;i<n0;i++){const w=W[i],x=A[i*2],y=A[i*2+1],n=w.size,s=w.seed,k=w.kind;
   if(k==='claw'){for(let f=pass?1:0;f<3;f+=2){const o=(f-1)*1.6;wq(c,x-n*.9+o*.3,y+o-.5,n*.95,.8);wq(c,x+o*.3,y+o+.2,n*.9,.8);}}
   else if(k==='bite'){if(pass)wq(c,x-n*.3,y-.5,n*.6+.6,1);else for(let f=0;f<4;f++)wq(c,x+(f%2?1:-1)*(1+n*.35)+hrand(s+f)-.5,y+(f<2?-1:1)*(.8+n*.2),1.1,1.1+n*.15);}
   else if(k==='blunt'){if(!pass)wq(c,x-n*.5,y-n*.3,n+1,n*.5+.6);}
   else if(k==='stab'){if(pass)wq(c,x-.2,y+.8,.9,n*.7);else wq(c,x-.6,y-.6,1.4+n*.15,1.4+n*.15);}
   else if(pass){if(n>2.5)wq(c,x+n*.3,y+1,.9,n*.6);}
   else{const up=hrand(s)<.5?-1:1;wq(c,x-n*.8,y-.5*up-.5,n*.85,1.1);wq(c,x,y+.5*up-.5,n*.8,1.1);}}
  c.fill();}}
const WA=new Float32Array(96);
// ---------------------------------------------------------------- Zeichner
const G=-.25;// nichts reicht unter den Boden
const gy=y=>Math.min(y,G);
const LT=[1,0,0,1,0,0],TL=[1,0,0,1,0,0];// Lage beim Wenden: Rumpf und Schwanz
function drawCat(c,a,px,py,k,face,opt={}){const D=a.cat,col=D.appearance.colors,SH=a.SH||shapeOf(D),sz=szOf(D,SH),t=opt.time??performance.now()/1000;
 const R=rig(a,t,SH),{Tx,Ty,Nx,Ny,hx,hy,sx,sy,L,C}=R,bk=SH.bulk,lw=SH.legW,pw=SH.paw,lwB=lw,pwB=pw,seed=D.seed%1000,PS=SH.pat==='stripe'&&!opt.noPat?stripesOf(D):null,RS=(SH.pat==='rosette'||SH.pat==='jaguar'||SH.pat==='cloud'||SH.pat==='spot'||SH.pat==='king')&&!opt.noPat?rosettesOf(D):null,pcol=col.pat||'#1b120c';
 // Wenden (KA2b): Ein Punkt (x, Tiefe z zur nahen Seite) liegt im Bild bei x·bc + z·bs; Breiten bleiben, darum wird die Katze von vorn schmal und hoch statt zum Strich.
 // plain: Blick nach rechts ohne Wenden, dann wird wie bisher ohne Umrechnung gezeichnet.
 const Y=a.turn?yawOf(a,t):null,F=Y?Y.F:(a.facing||1),cb=Y?Math.cos(Y.b):1,sb=Y?Math.sin(Y.b):0,ch=Y?Math.cos(Y.h):1,bc=F*cb,bs=-F*sb,fc=F*ch,zw=5.4*bk,plain=!Y&&F===1;
 const base=col.base,light=col.light,shade=col.shade,dark=col.dark,farC=mix(shade,dark,.55),farP=mix(shade,dark,.7),upN=mix(base,light,SH.legL?.[0]??.22),loN=mix(base,light,SH.legL?.[1]??.38),pcN=mix(base,light,SH.legL?.[2]??.6);
 c.save();c.translate(px,py);c.scale(k,k);
 if(!opt.noShadow){c.fillStyle='#1c140c50';c.beginPath();const zs=1-cl(R.z/70,0,.45);c.ellipse(face*bc*(R.cx+4)*sz,1,(L*.5+17+R.lie*8)*sz*(1-cl(R.p,0,1.2)*.3)*zs*Math.max(.4,Math.abs(bc)),(3.6+R.lie)*sz*zs,0,0,TAU);c.fill();}
 c.scale(face*sz,sz);GS=(opt.px||KATZE.PX)/sz;TS=1;
 const lay=z=>{if(plain){TM=null;return;}LT[0]=bc;LT[4]=bs*z;TM=LT;};lay(0);
 // ---- Pfote: runder Ballen, Zehen nach vorn, Krallen eingezogen
 // Säbelzahnkatzen (KA16): foreW macht Vorderbein und Vorderpranke dicker (ohne Angabe 1, dann wie bisher)
 const lwF=lw*(SH.foreW||1);
 function paw(x,y,ang,cc,toe,claw,fw=1){const pw=pwB*fw,lw=lwB*fw,dx=Math.cos(ang),dy=-Math.sin(ang),r=2.7*pw*lw,gp=v=>Math.min(v,-r);
  limb(c,x,gp(y),x+dx*4.8*pw,gp(y+dy*4.8*pw),5.4*pw*lw,4.8*pw*lw,cc);
  if(toe){const ex=x+dx*4.6*pw,ey=gp(y+dy*4.6*pw);seg(c,ex+.9,ey-.6,ex+1.5,ey+1.2,.45,toe);seg(c,ex-.9,ey-.9,ex-.5,ey+1.4,.45,toe);}
  if(claw>.3){const ex=x+dx*5.6*pw,ey=gp(y+dy*5.6*pw),l=2.2*claw*pw;for(let i=-1;i<=1;i++)seg(c,ex-dy*i*1.5,gp(ey+dx*i*1.5),ex-dy*i*1.5+dx*l+dy*l*.5,gp(ey+dx*i*1.5+dy*l+dx*l*.5),.5,'#efe6d2');}}
 // Farbe nach Tiefe: beim Wenden wird das nahe Bein zum fernen, ohne Farbsprung (dq 1 nah … 0 fern)
 function drawLeg(l){const dz=l.near?1:-1,dq=Y?Math.round(cl((dz*cb+1)/2+(l.front?.5:-.3)*sb,0,1)*8)/8:(l.near?1:0);
  const up=dq>=1?upN:dq<=0?farC:mix(farC,upN,dq),lo=dq>=1?loN:dq<=0?farC:mix(farC,loN,dq),pc=dq>=1?pcN:dq<=0?farP:mix(farP,pcN,dq),toe=dq>.5?shade:null;lay(dz*zw);
  if(l.front){const lw=lwF;limb(c,l.jx,Math.min(l.jy,-7.3*lw*bk),l.kx,l.ky,14.5*lw*bk,9.6*lw,up);limb(c,l.kx,l.ky,l.fx,l.fy,8.8*lw,6.2*lw,lo);
   const dx=Math.cos(l.ang),dy=-Math.sin(l.ang),flat=1-Math.abs(dy);// steht die Pfote, zeigt der Mittelfuß nach unten und die Zehen nach vorn
   const fw=SH.foreW||1;if(flat<.5){const bx=l.fx+dx*4.2,by=Math.min(l.fy+dy*4.2,-2.2*pw*lw);limb(c,l.fx,l.fy,bx,by,6*lw,5.2*lw*pw,lo);paw(bx-1.2,by,0,pc,toe,undefined,fw);}
   else paw(l.fx,l.fy+.4,l.ang,pc,toe,l.near?R.face.claws:0,fw);}
  else{// KA26a: liegt die Katze, sticht das Knie des fernen Hinterbeins bei hochbeinigen Sorten (Puma, Gepard, Luchs …) nicht mehr über dem Rücken heraus
   let ky=l.ky;if(KATZE.LIEKNEE&&!Y&&!l.near&&R.lie>.3)ky=Math.max(ky,hy-8.3*bk+5.4*lw-.5);
   limb(c,l.jx,Math.min(l.jy,-9.6*lw*bk),l.kx,ky,19*lw*bk,10.8*lw,up);limb(c,l.kx,ky,l.fx,l.fy,9.8*lw,5.6*lw,lo);
   limb(c,l.fx,l.fy,l.tx,Math.min(l.ty,-2.4*lw),5.4*lw,4.8*lw,lo);paw(l.tx-.6,l.ty,l.pa||0,pc,toe);}
  if(dq>.5&&(l.front?R.mf:R.mh)>.05){const m=l.front?R.mf:R.mh,f0=l.front?.12:.1,f1=l.front?.55:.62,w=(l.front?13:17.5)*lw*bk;// KA3f1: Muskel spannt sich (heller, dicker), dunkle Furche dahinter
   limb(c,lerp(l.jx,l.kx,f0),lerp(l.jy,l.ky,f0),lerp(l.jx,l.kx,f1),lerp(l.jy,l.ky,f1),w*(1+.14*m),w*.7*(1+.1*m),mix(up,light,.28*m));
   if(m>.35)seg(c,lerp(l.jx,l.kx,f1)-2.2,lerp(l.jy,l.ky,f1)+1,lerp(l.jx,l.kx,f0+.1)-3.4,lerp(l.jy,l.ky,f0+.1)+2.5,.9,mix(up,dark,.35*m));}
  if(PS&&dq>.5){const B=PS.leg[(l.front?0:2)+(l.near?0:1)],fr=l.front,w1=(fr?14.5:19)*lw*bk,w2=(fr?9.6:10.8)*lw;// Querbinden: Oberarm/Schenkel, dazu Unterarm/Lauf
   for(let i=0;i<B.length;i++){const s=B[i],up=i<(fr?2:3),ax=up?l.jx:l.kx,ay=up?l.jy:l.ky,bx=up?l.kx:l.fx,by=up?l.ky:l.fy,f=up?s.f*.8+.15:s.f*.7,px=lerp(ax,bx,f),py=lerp(ay,by,f),dx=bx-ax,dy=by-ay,dl=Math.hypot(dx,dy)||1;
    const nx=-dy/dl,ny=dx/dl,tx=dx/dl*s.w*.7,ty=dy/dl*s.w*.7,hw=(up?lerp(w1,w2,f):lerp(w2,(fr?6.2:5.6)*lw,f))/2,a=hw*.95,b=-hw*(s.l*2-1);
    poly(c,[[px+nx*a-tx,gy(py+ny*a-ty)],[px+nx*a+tx,gy(py+ny*a+ty)],[px+nx*b+tx*.3+dx/dl*.6,gy(py+ny*b+ty*.3+dy/dl*.6)]],pcol);}}
  if(RS&&dq>.5){const B=RS.leg[(l.front?0:2)+(l.near?0:1)],fr=l.front,w1=(fr?14.5:19)*lw*bk,w2=(fr?9.6:10.8)*lw,w3=(fr?6.2:5.6)*lw;// Vollflecken an Oberarm/Schenkel und Unterarm/Lauf
   for(const s of B){const ax=s.up?l.jx:l.kx,ay=s.up?l.jy:l.ky,bx=s.up?l.kx:l.fx,by=s.up?l.ky:l.fy,f=s.up?.2+.7*s.f:.08+.75*s.f,dx=bx-ax,dy=by-ay,dl=Math.hypot(dx,dy)||1,hw=(s.up?lerp(w1,w2,f):lerp(w2,w3,f))/2;
    spot(lerp(ax,bx,f)-dy/dl*hw*s.s*.75,lerp(ay,by,f)+dx/dl*hw*s.s*.75,s.r*(s.up?1:.8));}
   if(!fr){const T=RS.thigh[l.near?0:1],dx=l.kx-l.jx,dy=l.ky-l.jy,dl=Math.hypot(dx,dy)||1,P=o=>{const hw=lerp(w1,w2,o.f)/2;return [lerp(l.jx,l.kx,o.f)-dy/dl*hw*o.s,lerp(l.jy,l.ky,o.f)+dx/dl*hw*o.s];};
    spots(c,pcol);for(const o of T){const [x,y]=P(o);if(o.solid)spot(x,y,o.r);else fillR(x,y,o,.7);}if(T.length&&!T[0].solid){spots(c,mix(up,pcol,SH.patMid||.28));for(const o of T){const [x,y]=P(o);ring(x,y,o);if(o.dots)dots(x,y,o);}}}
   spots(c,pcol);}}
 // Reihenfolge nach Tiefe: von der Seite ferne Beine, Rumpf, nahe Beine; von vorn Hinterbeine, Rumpf, Vorderbeine
 const dep=l=>(l.jx-R.cx)*sb+(l.near?zw:-zw)*cb,LS=Y?[...R.legs].sort((p,q)=>dep(p)-dep(q)):R.legs;
 for(const l of LS)if(Y?dep(l)<0:!l.near)drawLeg(l);lay(0);
 // ---- Schwanz: Kette von Gliedern, hängt im Stand und liegt im Sitzen und Liegen am Boden; Spitze pendelt leicht.
 // Beim Wenden hängt er nach (eigener Drehwinkel Y.l): Er zeigt noch in die alte Richtung, während der Rumpf schon dreht, und steuert so gegen.
 {const n=10,len=4.1*SH.tail,w0=3.6*SH.tailW*bk,sway=Math.sin(t*.9+R.ph)*.1+Math.sin(t*2.3+R.ph*2)*.04,up=[],dn=[];let x=hx-Tx*7*bk+Nx*2.2,y=hy-Ty*7*bk+Ny*2.2;
  if(Y){const tc=F*Math.cos(Y.l);TL[0]=Math.abs(tc)<.12?(tc<0?-.12:.12):tc;TL[4]=bc*x-TL[0]*x;TM=TL;}
  for(let i=0;i<=n;i++){const u=i/n,an=R.ta+R.tc*Math.pow(u,1.4)+sway*u*u+R.twA*Math.sin(R.twP-u*R.twK)*u+R.q*.05*u*u,w=lerp(w0,w0*.45,u)/2,ca=Math.cos(an),sa=Math.sin(an);
   if(i){x+=ca*len;y=Math.min(y+sa*len,-w0*.3);}up.push([x+sa*w,gy(y-ca*w)]);dn.push([x-sa*w,gy(y+ca*w)]);}
  poly(c,up.concat(dn.slice().reverse()),base);
  if(PS){const at=(A,v)=>{const f=v*n,i=Math.min(n-1,Math.floor(f)),q=f-i;return [lerp(A[i][0],A[i+1][0],q),lerp(A[i][1],A[i+1][1],q)];};// Ringe, nach hinten breiter
   for(const v of PS.tail){const v1=Math.min(1,v+.035+.02*v);poly(c,[at(up,v),at(up,v1),at(dn,v1),at(dn,v)],pcol);}
   poly(c,[at(up,.93),up[n],dn[n],at(dn,.93)],pcol);}
  if(RS){const at=(A,v)=>{const f=v*n,i=Math.min(n-1,Math.floor(f)),q=f-i;return [lerp(A[i][0],A[i+1][0],q),lerp(A[i][1],A[i+1][1],q)];};// KA10: oben Flecken, dann Halbringe, Spitze oben schwarz, unten weiß
   for(const s of RS.tail){const p=at(up,s.v),q=at(dn,s.v),k=.32+s.s*.3;spot(lerp(p[0],q[0],k),lerp(p[1],q[1],k),s.r*lerp(w0,w0*.45,s.v)*.42);}spots(c,pcol);
   for(const v of RS.rings){const v1=Math.min(1,v+.04),a0=at(up,v),a1=at(up,v1),b0=at(dn,v),b1=at(dn,v1);poly(c,[a0,a1,[lerp(a1[0],b1[0],.62),lerp(a1[1],b1[1],.62)],[lerp(a0[0],b0[0],.62),lerp(a0[1],b0[1],.62)]],pcol);}
   const e0=at(up,.92),e1=at(dn,.92),m0=[lerp(e0[0],e1[0],.55),lerp(e0[1],e1[1],.55)],m1=[lerp(up[n][0],dn[n][0],.55),lerp(up[n][1],dn[n][1],.55)];
   poly(c,[e0,up[n],m1,m0],pcol);poly(c,[m0,m1,dn[n],e1],light);}
  if(SH.stubTip&&SH.tail<=.3)poly(c,up.slice(5).concat(dn.slice(5).reverse()),col.tuft);// KA15 Luchs: Stummelschwanz mit schwarzer Spitze
  if(SH.tail>.3){const tf=SH.tuft??1;disk(c,x,Math.min(y,-1.6),2.4*SH.tailW*tf,col.tuft);disk(c,x-1.2,Math.min(y+.8,-1.4),1.7*SH.tailW*tf,col.tuft);}lay(0);}
 // ---- Rumpf: Wirbelsäule als Bogen vom Becken zur Schulter; tiefer Brustkorb, schmale Taille, Widerrist
 const top=[],bot=[],n=14,mx=(hx+sx)/2+Nx*R.bend*2,my=(hy+sy)/2+Ny*R.bend*2,br=R.breathe*.3;
 for(let i=0;i<=n;i++){const u=i/n,q=1-u,x=q*q*hx+2*u*q*mx+u*u*sx,y=q*q*hy+2*u*q*my+u*u*sy;
  let tx=2*q*(mx-hx)+2*u*(sx-mx),ty=2*q*(my-hy)+2*u*(sy-my);const tl=Math.hypot(tx,ty)||1;tx/=tl;ty/=tl;const nx=ty,ny=-tx;// zeigt zum Rücken
  const su=smooth(u),rt=(8.2+2.6*su*SH.chest)*bk+SH.wither*Math.exp(-Math.pow((u-.9)/.15,2));
  const rb=(7.8+4.2*su*SH.chest-1.3*SH.tuck*Math.sin(Math.PI*cl(u/.62,0,1))+C.sag*Math.sin(Math.PI*u)+br*Math.sin(Math.PI*u))*bk;
  top.push([x+nx*rt,gy(y+ny*rt)]);bot.push([x-nx*rb,gy(y-ny*rb)]);}
 // Runde Masse: nur die Mitte dreht mit, die Rundung bleibt (von vorn ist der Rumpf rund, nicht flach). z: Tiefe zur nahen Seite
 const blob=(x,y,r,cc,z=0)=>{const X=bc*x+bs*z,tm=TM,pts=[];TM=null;for(let i=0;i<16;i++){const an=i/16*TAU;pts.push([X+Math.cos(an)*r,gy(y+Math.sin(an)*r)]);}poly(c,pts,cc);TM=tm;};
 const rH=8.3*bk,rS=(8.6+2.3*SH.chest)*bk;
 blob(hx,hy,rH,base);blob(sx,sy,rS,base);
 if(sb>.02){// von vorn: Becken und Brustkorb als runde Massen mit Tiefe, dazwischen der Rumpf als Walze (der Brustkorb der Katze ist tief und schmal)
  for(const sd of [-1,1]){blob(hx,hy,rH*.92,base,sd*2.2*bk);blob(sx,sy+.6*bk,rS*.94,base,sd*2.6*bk);}
  limb(c,hx,Math.min(hy,-rH),sx,Math.min(sy,-rS),2*rH,2*rS,base);}
 const wide=Math.abs(bc)>.15,strip=Math.abs(bc)>.5;// fast von vorn ist die Seitenfläche nur noch ein Strich: weglassen, die runden Massen tragen die Form
 if(wide)poly(c,[...top,...[...bot].reverse()],base);
 if(strip&&(R.sc0>.05||R.sc1>.05)){const rt0=(8.2+2.6*SH.chest)*bk+SH.wither*.6,sc=(o,s,cc)=>{if(s>.05)blob(sx-(3.5+o)*Tx+Nx*(rt0-3.4+3*s),sy-(3.5+o)*Ty+Ny*(rt0-3.4+3*s),3.6*bk,cc);};sc(3,R.sc0,mix(base,shade,.5));sc(0,R.sc1,mix(base,light,.15));}
 // Hals: Der Kopf führt die Drehung, der Hals schwenkt mit dem Kopfwinkel
 const HX=bc*R.nbx+fc*(R.hcx-R.nbx),SX=bc*sx,nw=(15+5*SH.chest)*bk;TM=null;limb(c,bc*(sx+Tx*1.5),Math.min(sy+Ty*1.5,-nw/2),HX,Math.min(R.hcy,-6.5*SH.headS),nw,13*SH.headS,base);
 if(PS&&Math.abs(bc)>.5){const ax=bc*(sx+Tx*1.5),ay=Math.min(sy+Ty*1.5,-nw/2),bx=HX,by=Math.min(R.hcy,-6.5*SH.headS),dx=bx-ax,dy=by-ay,dl=Math.hypot(dx,dy)||1,nx=dy/dl*(bc<0?-1:1),ny=-dx/dl*(bc<0?-1:1);
  for(const s of PS.neck){const px=lerp(ax,bx,s.f),py=lerp(ay,by,s.f),hw=lerp(nw,13*SH.headS,s.f)/2;// vom Nacken nach unten, schmaler werdend
   poly(c,[[px+nx*hw-dx/dl*.9,gy(py+ny*hw-dy/dl*.9)],[px+nx*hw+dx/dl*.9,gy(py+ny*hw+dy/dl*.9)],[px+nx*hw*(1-2*s.l)+dx/dl*1.6,gy(py+ny*hw*(1-2*s.l)+dy/dl*1.6)]],pcol);}}
 if(RS&&Math.abs(bc)>.5){const ax=bc*(sx+Tx*1.5),ay=Math.min(sy+Ty*1.5,-nw/2),bx=HX,by=Math.min(R.hcy,-6.5*SH.headS),dx=bx-ax,dy=by-ay,dl=Math.hypot(dx,dy)||1,nx=dy/dl*(bc<0?-1:1),ny=-dx/dl*(bc<0?-1:1);
  for(const s of RS.neck){const hw=lerp(nw,13*SH.headS,s.f)/2*.8;spot(lerp(ax,bx,s.f)+nx*hw*(1-2*s.s),lerp(ay,by,s.f)+ny*hw*(1-2*s.s),s.r);}spots(c,pcol);}// KA10: Vollflecken am Hals
 lay(0);
 // heller Bauch (Katzen sind unten heller), dunklerer Rückenstreif
 if(strip){poly(c,bot.slice(1,n).map(([x,y])=>[x+Nx*2.6,gy(y+Ny*2.6)]).concat(bot.slice(1,n).reverse()),light);
  poly(c,top.slice(1,n).concat(top.slice(1,n).reverse().map(([x,y])=>[x-Nx*1.4,y-Ny*1.4])),mix(base,shade,.45));
  // Hautfalte längs am Bauch (Asiatischer Löwe, KA17): hängt vom Ellbogen bis vor die Keule etwas unter dem Bauch, schwingt im Lauf leicht mit
  if(SH.fold>.05){const fd=[],fu=[];for(let i=3;i<=n-3;i++){const q=Math.sin(Math.PI*(i-3)/(n-6)),d=-(.4+2.6*q*SH.fold)-R.q*.3*q;fu.push([bot[i][0]+Nx*1.2,gy(bot[i][1]+Ny*1.2)]);fd.push([bot[i][0]+Nx*d,gy(bot[i][1]+Ny*d)]);}
   poly(c,fu.concat(fd.slice().reverse()),mix(base,shade,.3));poly(c,fd.slice(1,-1).concat(fd.slice(1,-1).reverse().map(([x,y])=>[x+Nx*1.1,y+Ny*1.1])),mix(shade,dark,.35));}
  if(PS){const at=(A,v)=>{const f=cl(v,0,1)*n,i=Math.min(n-1,Math.floor(f)),q=f-i;return [lerp(A[i][0],A[i+1][0],q),lerp(A[i][1],A[i+1][1],q)];},
    P=(v,d)=>{const a=at(top,v),b=at(bot,v);return [lerp(a[0],b[0],d),gy(lerp(a[1],b[1],d))];};
   for(const st of PS.body){const L0=[],R0=[],d0=st.dy||0;for(let k=0;k<=4;k++){const s=k/4,uc=st.u+st.sl*s+st.wv*Math.sin(s*3.1),hw=st.w/2*(1-.82*s)*(st.dy?Math.sin(Math.PI*cl(s*.9+.1,0,1))+.2:1),d=d0+st.d*s;
     L0.push(P(uc-hw,d));R0.push(P(uc+hw,d));}
    poly(c,L0.concat(R0.reverse()),pcol);}}
  if(RS){const at=(A,v)=>{const f=cl(v,0,1)*n,i=Math.min(n-1,Math.floor(f)),q=f-i;return [lerp(A[i][0],A[i+1][0],q),lerp(A[i][1],A[i+1][1],q)];},
    P=(v,d)=>{const a=at(top,v),b=at(bot,v);return [lerp(a[0],b[0],d),lerp(a[1],b[1],d)];},mid=mix(base,pcol,SH.patMid||.28);
   // KA10: Rosetten (Mitte etwas dunkler, dann der Ring aus Flecken mit einer Lücke), dazu Vollflecken an Rückgrat, Schulter, Hüfte und Bauch
   const HP=o=>[hx+(-Tx*o.a+Nx*o.b)*rH,hy+(-Ty*o.a+Ny*o.b)*rH],SP2=o=>[sx+(Tx*o.a+Nx*o.b)*rS,sy+(Ty*o.a+Ny*o.b)*rS];
   for(const o of RS.ros){const [x,y]=P(o.u,o.d);fillR(x,y,o,.7);}for(const o of RS.hip){const [x,y]=HP(o);fillR(x,y,o,.66);}spots(c,mid);
   for(const o of RS.ros){const [x,y]=P(o.u,o.d);ring(x,y,o);if(o.dots)dots(x,y,o);}for(const o of RS.hip){const [x,y]=HP(o);ring(x,y,o);if(o.dots)dots(x,y,o);}
   for(const o of RS.solid){const [x,y]=P(o.u,o.d);spot(x,y,o.r);}for(const o of RS.sho){const [x,y]=SP2(o);spot(x,y,o.r);}spots(c,pcol);}}
 else if(sb>.02){blob(sx,sy+rS*.55,rS*.5,light,-3*bk*cb);// von vorn: helle Brust zwischen den Vorderbeinen
  // KA26a: Fellmuster auch von vorn (vorher verschwanden Streifen und Flecken am Rumpf mitten im Wenden). Fest je Katze (hrand mit seed),
  // Streifen laufen senkrecht um die runden Massen, Flecken verstreut; Becken nur, wo es neben dem Brustkorb zu sehen ist (nichts sticht durch).
  if((PS||RS)&&KATZE.FRONTPAT){const tm=TM;TM=null;const CX=bc*sx,ins=(x,y)=>Math.hypot(x-CX,y-sy)<rS*1.04,lt=sy+rS*.05;
   const mass=(x,y,r,z,k0,hip)=>{const X=bc*x+bs*z,N=PS?Math.round(5+3*bk):Math.round(14+6*bk);
    for(let i=0;i<N;i++){const h=hrand(i*5.7+k0+seed),h2=hrand(i*3.1+k0*1.7+seed),u=(i+.5)/N*2-1+(h-.5)*.25,uu=cl(u,-.95,.95);
     if(PS){const px=X+uu*r,ty=y-r*Math.sqrt(1-uu*uu)*.97,l=r*(.55+.5*h2),w=(1+.6*h)*(1-.35*Math.abs(uu)),sl=uu*1.4,by=ty+l;
      if(hip&&ins(px,ty+l*.3))continue;if(Math.abs(uu)<.38&&by>lt)continue;// helle Brust bleibt frei
      poly(c,[[px-w,gy(ty)],[px+w,gy(ty)],[px+sl+w*.3,gy(by)],[px+sl-w*.3,gy(by)]],pcol);}
     else{const row=i%3,an=row<2?Math.PI*(1.1+.8*((i*.618+h*.15)%1)):h*TAU,rr=r*(row===0?.78:row===1?.5:.3+.5*h2),qx=X+Math.cos(an)*rr,qy=y+Math.sin(an)*rr;if(hip&&ins(qx,qy))continue;if(Math.abs(qx-X)<r*.42&&qy>lt)continue;
      spot(qx,qy,(.75+.6*hrand(i*7.9+k0+seed))*cl(bk,.75,1.15));}}};
   mass(hx,hy,rH,0,11,true);mass(sx,sy,rS,0,23,false);if(RS)spots(c,pcol);TM=tm;}}
 for(const l of LS)if(Y?dep(l)>=0:l.near)drawLeg(l);lay(0);
 // ---- Mähne: zottelige Büschel an Schulter, Brust, Hals und ums Gesicht; fest je Katze, flimmert nicht.
 // Beim Wenden rücken die Büschel mit Rumpf (bc), Hals (mc) und Kopf (fc) zusammen: von vorn steht die Mähne als Kranz ums Gesicht.
 const m=SH.mane*(D.appearance.mane||1);
 if(m>.05){const md=col.maneDark,ml=col.mane,mm=mix(ml,md,.5),hs=SH.headS,mc=(bc+fc)/2,sh=1-Math.abs(ch);TM=null;
  const tuft=(x,y,r,cc,ks)=>{const pts=[],nn=13;for(let i=0;i<nn;i++){const an=i/nn*TAU,j=.8+.34*hrand(i*7.3+ks+seed);pts.push([x+Math.cos(an)*r*j,gy(y+Math.sin(an)*r*j*1.06)]);}poly(c,pts,cc);};
  const mq=R.q*.55,mqx=R.qx*.5;
  // Bauchmähne (Berberlöwe, Kaplöwe): Fransen unter Brust und Bauch
  if(SH.maneBelly>.05&&strip){const zk=[],ob=[];for(let j=7;j<2*n-1;j++){const i=j>>1,u=(j&1)*.5,x=lerp(bot[i][0],bot[i+1][0],u),y=lerp(bot[i][1],bot[i+1][1],u),h=hrand(j*5.1+seed),l=(2.2+3*h)*SH.maneBelly*m*(.45+.55*j/(2*n))+mq*.5*(j&1?1:.4);
    ob.push([bc*x,y-1.6]);zk.push([bc*(x-1.2),gy(y+l*.25)],[bc*(x-.4-h*1.4),gy(y+l)]);}
   if(ob.length)poly(c,ob.concat(zk.reverse()),md);}
  const NX=lerp(SX,HX,.5),ny0=lerp(sy,R.hcy,.5);
  tuft(SX+bc*(-3+mqx*.5),sy-3.5+mq*.4-2.6*Math.max(R.sc0,R.sc1),11.5*m,md,1);tuft(SX+bc*(5.5+mqx*.8),sy+8.5+mq,10.5*m,md,2);tuft(NX+mc*(-1+mqx*.8),ny0+5+mq*.9,11.5*m,md,3);
  tuft(NX+mc*(-2+mqx*.6),ny0-2+mq*.5,12*m,mm,4);
  // opt.noHeadMane (Nahaufnahmen, katze-shots.js): Büschel am Kopf weglassen, dort liegt die Mähne des Nahaufnahme-Kopfs (sonst eckiger Balken vor dem Kopf)
  if(!opt.noHeadMane){tuft(HX+fc*(1+mqx*.5),R.hcy+8.5*hs+mq*.8,7*m*hs,mm,5);
  if(sh>.15)tuft(HX,R.hcy+2.5*hs+mq*.5,(9+5.5*sh)*m*hs,md,7);// von vorn: dunkler äußerer Kranz
  tuft(HX-fc*4*hs,R.hcy+1,11.2*m*hs,ml,6);}
  // einzelne Strähnen
  for(let i=0;i<10;i++){const h=hrand(i*3.3+seed),h2=hrand(i*8.7+seed),x=lerp(SX-bc*10*m,HX-fc*2,h)+mc*mqx*.7,y=lerp(sy-8*m,ny0+12*m,h2)+mq*(.3+.7*h2);seg(c,x,gy(y),x-mc*(1.5+h*1.5),gy(y+2.4+h2*2),.8,i%2?mix(ml,md,.25):md);}}
 // ---- Stoppelmähne (Tsavo-Löwe, KA17): kurze, etwas dunklere Haarstriche an Nacken, Kehle und Schulter, fest je Katze; keine Büschel
 if(SH.stub>.05&&m<=.05){const mc=(bc+fc)/2,sc=mix(col.base,col.dark,.4),sl=mix(col.base,col.mane,.6),NX=lerp(SX,HX,.5),ny0=lerp(sy,R.hcy,.5);
  for(let i=0;i<14;i++){const h=hrand(i*4.1+seed),h2=hrand(i*9.3+seed),x=lerp(SX-bc*4,HX-fc*3,h),y=lerp(ny0-6,ny0+9,h2)+R.q*.3*h2,l=(1.4+h*1.4)*SH.stub;seg(c,x,gy(y),x-mc*l,gy(y+l*.8),.8,i%3?sc:sl);}}
 // ---- Kopf (Zeichner je Sorte): von der Seite, solange der Kopf weniger als 60° zum Betrachter gedreht ist (die Schnauze wird dabei kürzer), sonst von vorn
 {const hs=SH.headS,hy0=Math.min(R.hcy,G-6*hs),o={t,breathe:R.breathe,prim:KATZE.prim,f:R.face,brk:a.sabreBroken||0};TS=hs;// brk: abgebrochene Säbel (KA16)
  if(Math.abs(ch)>=.5){const s=fc<0?-1:1,co=Math.cos(R.he)*hs,si=Math.sin(R.he)*hs;TM=[s*co,-si,s*si,co,HX,hy0];
   (KATZE.HEADS[SH.head]||headPlain)(c,D,Y?{...SH,snout:SH.snout*(.4+1.2*(Math.abs(ch)-.5))}:SH,col,o);}
  else{TM=[hs,0,0,hs,HX,hy0];o.yaw=fc*2;o.pitch=R.he;(KATZE.HEADS_FRONT[SH.head]||headFront)(c,D,SH,col,o);}
  TM=null;TS=1;}
 if(a.wounds&&a.wounds.length){if(a.wounds.length>48)a.wounds.length=48;lay(0);TS=1;drawWounds(c,a,R);TM=null;}
 c.restore();return R;}
function headPlain(c,D,SH,col){disk(c,0,0,7,col.base);poly(c,[[3,-5],[12,-2.5],[12.5,1.5],[6,5],[0,6]],col.base);rr(c,11.4,-2.6,1.6,1.6,col.nose);rr(c,4.4,-3.4,1.2,1.2,'#120c08');}
// Kopf von vorn (Ersatz, wenn die Sorte keinen eigenen hat): o.yaw -1…1 schiebt Schnauze und Augen zur Seite, in die der Kopf schaut
function headFront(c,D,SH,col,o){const mx=(o.yaw||0)*3;disk(c,-5.4,-6,2.5,col.base);disk(c,5.4,-6,2.5,col.base);disk(c,0,0,7.4,col.base);disk(c,mx,3,3.6,col.muzzle||col.light);rr(c,mx-1.3,1,2.6,1.8,col.nose||'#17100c');rr(c,mx*.6-4,-2.8,1.3,1.3,'#120c08');rr(c,mx*.6+2.7,-2.8,1.3,1.3,'#120c08');}
KATZE.HEADS_FRONT={};
KATZE.draw=drawCat;
})();
