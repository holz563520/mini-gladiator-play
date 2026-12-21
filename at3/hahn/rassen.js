// WAS DIE DATEI TUT: Die Hühnerrassen und das Würfeln eines Hahns (AT3 Schritt HU0, HUEHNER_FAHRPLAN.md, Werte aus HUEHNER_SORTEN.md). Reine Rechnung für alle Kerne und Node.
// Gewürfelt wird mit den Bausteinen aus 1.0 (hahn-engine.js, CF, nur gelesen): gleiche Würfe in gleicher Reihenfolge, nur die Mittel sind je Rasse verschoben
// (Ist = 20 + 0,4 × (Soll der Rasse − 50), Soll-Quote um (Soll der Rasse − 50) / 99). Eine Rasse mit lauter 50 ergibt die Werte des Hahns aus 1.0 mit demselben Seed.
//  RASSEN, nach[id]   {id, name, de, grp, kg, cm, soll:[8], skulls, sieg:[frisch, reif], text, kleid, lauf, kamm, stufen:[8], mu, sd}
//                     kleid = Gefieder aus CF.PLUMAGES, lauf = Beinfarbe, kamm = nächster Kamm aus 1.0: Grundaussehen, solange der Zeichner die Rasse nicht kennt.
//                     stufen = Grenzen der neun Güteklassen dieser Rasse in 1/160 Punkten (genau ausgerechnet von tools/hu-rassen.cjs, gleich selten wie in 1.0).
//  waehle(seed, {min, max})  Rasse nach den Anteilen je Totenkopf (min, max = Totenköpfe)
//  neu(CF, seed, {rasse, minQuality, maxQuality, tag, source, vendorId})  Hahn im Format von CF.createRooster, dazu rasse und skulls. Hängt nur vom Seed und den
//                     Angaben ab: Name, Alter und Datum kommen aus Seed und Tag, nie aus der Uhr oder aus vorher Gewürfeltem.
//  schlank(R[, CF])   kleine Form für den Spielstand: Seed, Rasse, die gewürfelten Zahlen (überleben ein späteres Einmessen der Rasse) und nur, was sich geändert hat
//  voll(CF, s)        zurück, ohne Verlust · tage(CF, R, n) heilen und altern wie 1.0, ohne die gemeinsame Uhr CF.CLOCK zu verstellen · wert(R) Gold bei Rabies wie 1.0
// Kosten: ein Hahn etwa 0,1 ms, gerechnet nur auf Nachfrage; nichts läuft je Bild oder Tick. Der Datenblock unten ist erzeugt: Tabelle ändern, dann node tools/hu-rassen.cjs.
(function(root){
'use strict';
const NODE=typeof module!=='undefined'&&module.exports;
const AUS=/[?&]hu0?=0\b/.test(root.location&&root.location.search||'');   // reine Rechnung: nichts abzuschalten, nur Auskunft für die anderen Schritte
/*DATEN-ANFANG*/
const DATEN={anteil:[28,28,25,13,6],rassen:[
{"id":"shamo","name":"Shamo","de":"Shamo","grp":"a","kg":5,"cm":76,"soll":[72,78,66,76,60,80,64,74],"skulls":5,"sieg":[93,90],"text":"Stands up straight and looks down on you. He is knee-high. It still works.","kleid":"rotbraun","lauf":"gelb","kamm":"pea","stufen":[7305,7574,7942,8202,8554,8803,9139,9378],"mu":52.341,"sd":2.113},
{"id":"asil","name":"Asil","de":"Asil","grp":"a","kg":2.6,"cm":58,"soll":[46,74,64,74,68,86,60,72],"skulls":5,"sieg":[86,84],"text":"Two thousand years of breeding for one purpose. The purpose is standing in front of you.","kleid":"rotbraun","lauf":"gelb","kamm":"pea","stufen":[6928,7196,7563,7824,8177,8427,8766,9007],"mu":49.984,"sd":2.119},
{"id":"malay","name":"Malay","de":"Malaie","grp":"a","kg":5,"cm":82,"soll":[78,72,70,66,48,72,66,62],"skulls":5,"sieg":[86,86],"text":"Has the face of a tax collector and the legs to catch you.","kleid":"rotbraun","lauf":"gelb","kamm":"rose","stufen":[6774,7043,7412,7675,8030,8283,8627,8871],"mu":49.061,"sd":2.137},
{"id":"thai","name":"Thai Game","de":"Thai-Kämpfer","grp":"a","kg":3.5,"cm":68,"soll":[58,68,62,78,76,68,60,78],"skulls":5,"sieg":[93,87],"text":"Fights with his feet, and finishes politely.","kleid":"schatten","lauf":"schiefer","kamm":"rose","stufen":[6978,7249,7620,7882,8237,8489,8828,9070],"mu":50.352,"sd":2.132},
{"id":"ganoi","name":"Ga Noi","de":"Ga Noi","grp":"a","kg":3.8,"cm":72,"soll":[60,72,74,74,66,78,72,70],"skulls":5,"sieg":[92,88],"text":"Took off his feathers at the neck so you would have nothing to grab.","kleid":"schwarz","lauf":"dunkel","kamm":"pea","stufen":[7245,7514,7881,8142,8493,8743,9082,9323],"mu":51.964,"sd":2.115},
{"id":"oegame","name":"Old English Game","de":"Altenglischer Kämpfer","grp":"b","kg":2.5,"cm":54,"soll":[42,60,56,70,80,62,58,72],"skulls":4,"sieg":[89,78],"text":"Small, quick and convinced he owns the yard, the house and the horse.","kleid":"goldhals","lauf":"weiss","kamm":"single","stufen":[6275,6545,6917,7181,7540,7796,8142,8390],"mu":45.988,"sd":2.157},
{"id":"moderngame","name":"Modern Game","de":"Moderner Kämpfer","grp":"b","kg":3.2,"cm":72,"soll":[50,46,46,54,58,42,44,52],"skulls":3,"sieg":[64,60],"text":"Bred for the show table once the fighting was banned. Nobody told the legs what to do.","kleid":"silberhals","lauf":"dunkel","kamm":"single","stufen":[4694,4958,5330,5599,5970,6237,6600,6861],"mu":36.148,"sd":2.222},
{"id":"indiangame","name":"Indian Game","de":"Indischer Kämpfer (Cornish)","grp":"b","kg":3.6,"cm":50,"soll":[60,80,62,60,40,84,58,54],"skulls":3,"sieg":[64,73],"text":"A brick with a beak. You do not knock him over. You walk around.","kleid":"schwarz","lauf":"gelb","kamm":"pea","stufen":[6251,6520,6892,7157,7515,7769,8112,8357],"mu":45.828,"sd":2.15},
{"id":"sumatra","name":"Sumatra","de":"Sumatra","grp":"b","kg":2.4,"cm":62,"soll":[44,54,56,76,84,58,56,78],"skulls":5,"sieg":[89,81],"text":"Grows three spurs on each leg. One for you, one for your friend, one spare.","kleid":"schwarz","lauf":"dunkel","kamm":"pea","stufen":[6366,6634,7005,7271,7630,7885,8229,8474],"mu":46.548,"sd":2.156},
{"id":"indiogigante","name":"Índio Gigante","de":"Índio Gigante","grp":"b","kg":5.2,"cm":98,"soll":[88,76,66,70,46,70,60,66],"skulls":5,"sieg":[85,85],"text":"Taller than your dwarf. Your dwarf has asked not to be paired with him.","kleid":"feuer","lauf":"gelb","kamm":"pea","stufen":[6901,7169,7536,7797,8148,8398,8736,8977],"mu":49.809,"sd":2.115},
{"id":"brahma","name":"Brahma","de":"Brahma","grp":"c","kg":5.5,"cm":72,"soll":[80,70,58,48,30,76,52,46],"skulls":3,"sieg":[58,70],"text":"Arrives like a feathered cupboard falling down the stairs.","kleid":"weiss","lauf":"gelb","kamm":"pea","stufen":[5707,5969,6334,6596,6954,7211,7559,7808],"mu":42.334,"sd":2.149},
{"id":"cochin","name":"Cochin","de":"Cochin","grp":"c","kg":5,"cm":62,"soll":[74,62,48,38,20,70,44,36],"skulls":1,"sieg":[33,39],"text":"All cushion. Somewhere inside is a rooster, and he is not hurrying.","kleid":"weizen","lauf":"gelb","kamm":"single","stufen":[4742,4995,5348,5604,5957,6212,6563,6816],"mu":36.124,"sd":2.119},
{"id":"jerseygiant","name":"Jersey Giant","de":"Jersey-Riese","grp":"c","kg":5.9,"cm":66,"soll":[86,78,60,52,28,78,54,48],"skulls":3,"sieg":[64,71],"text":"Meant to replace the turkey. The turkey left town by himself.","kleid":"schwarz","lauf":"dunkel","kamm":"single","stufen":[6065,6328,6692,6953,7307,7559,7899,8141],"mu":44.546,"sd":2.124},
{"id":"orpington","name":"Orpington","de":"Orpington","grp":"c","kg":4.4,"cm":56,"soll":[66,58,46,40,28,66,44,40],"skulls":2,"sieg":[39,45],"text":"Friendly, round and warm. The crowd boos whoever hits him, then eats him.","kleid":"weizen","lauf":"weiss","kamm":"single","stufen":[4665,4923,5283,5543,5903,6162,6518,6776],"mu":35.765,"sd":2.155},
{"id":"dongtao","name":"Dong Tao","de":"Drachenhuhn","grp":"c","kg":5.9,"cm":68,"soll":[80,80,58,84,34,82,52,72],"skulls":4,"sieg":[78,84],"text":"Those are his legs. No, he is not standing in a second chicken.","kleid":"rotbraun","lauf":"gelb","kamm":"pea","stufen":[6915,7178,7541,7799,8148,8395,8728,8964],"mu":49.814,"sd":2.095},
{"id":"leghorn","name":"Leghorn","de":"Leghorn (Italiener)","grp":"d","kg":2.7,"cm":56,"soll":[44,42,46,44,74,40,48,46],"skulls":3,"sieg":[71,63],"text":"Runs first and thinks later. Later has not come yet.","kleid":"weiss","lauf":"gelb","kamm":"single","stufen":[4594,4851,5212,5477,5844,6109,6474,6735],"mu":35.378,"sd":2.197},
{"id":"minorca","name":"Minorca","de":"Minorka","grp":"d","kg":3.6,"cm":62,"soll":[54,46,50,46,60,44,50,46],"skulls":3,"sieg":[69,64],"text":"Carries the biggest comb in the ring. Everyone knows where to aim.","kleid":"schwarz","lauf":"schiefer","kamm":"single","stufen":[4750,5015,5387,5657,6029,6296,6659,6919],"mu":36.513,"sd":2.226},
{"id":"rhodered","name":"Rhode Island Red","de":"Rhodeländer","grp":"d","kg":3.9,"cm":58,"soll":[58,58,54,54,46,62,54,54],"skulls":3,"sieg":[66,67],"text":"Works, eats, fights, sleeps. Has never asked what for.","kleid":"feuer","lauf":"gelb","kamm":"single","stufen":[5383,5656,6035,6307,6677,6940,7296,7551],"mu":40.559,"sd":2.217},
{"id":"plymouthrock","name":"Plymouth Rock","de":"Gestreifter Plymouth Rock","grp":"d","kg":4.3,"cm":60,"soll":[62,58,52,48,40,64,52,48],"skulls":3,"sieg":[60,62],"text":"Striped like a convict. The sheep case was never solved.","kleid":"kuckuck","lauf":"gelb","kamm":"single","stufen":[5159,5427,5801,6070,6438,6701,7060,7316],"mu":39.075,"sd":2.207},
{"id":"dorking","name":"Dorking","de":"Dorking","grp":"d","kg":4.6,"cm":54,"soll":[64,52,48,50,30,60,46,48],"skulls":2,"sieg":[44,49],"text":"Came with the legions and has five toes on each foot. He counts them after every fight.","kleid":"silberhals","lauf":"weiss","kamm":"single","stufen":[4792,5055,5424,5691,6057,6320,6677,6934],"mu":36.704,"sd":2.194},
{"id":"polish","name":"Polish","de":"Paduaner (Haubenhuhn)","grp":"e","kg":2.7,"cm":56,"soll":[42,36,40,40,56,36,32,40],"skulls":1,"sieg":[39,37],"text":"Cannot see a thing. Has therefore never been afraid.","kleid":"schwarz","lauf":"schiefer","kamm":"single","stufen":[3722,3971,4321,4577,4934,5195,5556,5820],"mu":29.727,"sd":2.143},
{"id":"houdan","name":"Houdan","de":"Houdan","grp":"e","kg":3.2,"cm":56,"soll":[50,46,46,48,50,48,44,48],"skulls":2,"sieg":[54,51],"text":"Looks as if he was plucked, regretted it and glued it back.","kleid":"kuckuck","lauf":"weiss","kamm":"single","stufen":[4518,4781,5151,5421,5795,6064,6430,6692],"mu":35.046,"sd":2.234},
{"id":"sultan","name":"Sultan","de":"Sultanhuhn","grp":"e","kg":2.7,"cm":50,"soll":[38,32,36,34,40,36,34,32],"skulls":1,"sieg":[16,17],"text":"Used to guard a palace garden. The garden is gone. So is the palace.","kleid":"weiss","lauf":"schiefer","kamm":"single","stufen":[3171,3410,3748,3997,4345,4600,4958,5220],"mu":26.077,"sd":2.09},
{"id":"spitzhauben","name":"Appenzeller Spitzhauben","de":"Appenzeller Spitzhauben","grp":"e","kg":1.8,"cm":50,"soll":[34,38,44,50,82,46,48,50],"skulls":3,"sieg":[69,61],"text":"Lives on cliffs and roosts in trees. You will need a ladder and an apology.","kleid":"weiss","lauf":"schiefer","kamm":"single","stufen":[4718,4975,5337,5600,5963,6225,6583,6840],"mu":36.131,"sd":2.176},
{"id":"faverolles","name":"Faverolles","de":"Lachshuhn","grp":"e","kg":4,"cm":56,"soll":[60,54,48,44,32,60,46,44],"skulls":2,"sieg":[41,43],"text":"Beard of a philosopher, brain of a turnip, weight of an argument.","kleid":"weizen","lauf":"weiss","kamm":"single","stufen":[4648,4910,5277,5543,5909,6172,6532,6791],"mu":35.783,"sd":2.193},
{"id":"onagadori","name":"Onagadori","de":"Onagadori","grp":"f","kg":1.8,"cm":54,"soll":[34,34,42,44,58,38,44,46],"skulls":1,"sieg":[36,34],"text":"His tail enters the arena after him. Usually during the second fight.","kleid":"silberhals","lauf":"weide","kamm":"single","stufen":[3971,4223,4579,4839,5200,5463,5825,6088],"mu":31.376,"sd":2.166},
{"id":"yokohama","name":"Yokohama","de":"Yokohama","grp":"f","kg":2.2,"cm":56,"soll":[40,42,46,56,66,46,46,56],"skulls":2,"sieg":[62,57],"text":"Beautiful from behind, which is where he prefers to attack.","kleid":"weiss","lauf":"gelb","kamm":"rose","stufen":[4789,5052,5420,5686,6054,6318,6680,6940],"mu":36.682,"sd":2.203},
{"id":"sebright","name":"Sebright","de":"Sebright","grp":"f","kg":0.6,"cm":32,"soll":[14,30,42,46,86,34,46,48],"skulls":1,"sieg":[37,29],"text":"Every feather has a black edge. So does his sense of humour.","kleid":"weizen","lauf":"schiefer","kamm":"rose","stufen":[4104,4346,4688,4938,5286,5538,5885,6136],"mu":31.952,"sd":2.082},
{"id":"chabo","name":"Chabo","de":"Chabo","grp":"f","kg":0.6,"cm":30,"soll":[16,28,36,34,48,38,38,34],"skulls":1,"sieg":[5,4],"text":"Mostly tail and comb. The legs are a rumour.","kleid":"weiss","lauf":"gelb","kamm":"single","stufen":[3044,3278,3610,3856,4200,4453,4805,5063],"mu":25.187,"sd":2.065},
{"id":"serama","name":"Serama","de":"Serama","grp":"f","kg":0.5,"cm":22,"soll":[8,24,34,36,70,30,42,40],"skulls":1,"sieg":[15,10],"text":"Weighs less than your sandal. Has challenged the sandal.","kleid":"porzellan","lauf":"gelb","kamm":"single","stufen":[3243,3473,3798,4038,4373,4618,4962,5213],"mu":26.291,"sd":2.011},
{"id":"silkie","name":"Silkie","de":"Seidenhuhn","grp":"g","kg":1.7,"cm":36,"soll":[32,28,32,30,28,42,34,28],"skulls":1,"sieg":[5,5],"text":"Fur instead of feathers and black to the bone. The bone part was checked.","kleid":"weiss","lauf":"dunkel","kamm":"rose","stufen":[2793,3025,3356,3599,3938,4187,4535,4792],"mu":23.561,"sd":2.039},
{"id":"nakedneck","name":"Naked Neck","de":"Nackthalshuhn","grp":"g","kg":3.9,"cm":60,"soll":[58,56,54,54,52,66,56,52],"skulls":4,"sieg":[72,74],"text":"No, he is not ill. Yes, everybody asks. That is why he fights.","kleid":"rotbraun","lauf":"gelb","kamm":"single","stufen":[5498,5772,6152,6425,6794,7057,7411,7665],"mu":41.29,"sd":2.216},
{"id":"cemani","name":"Ayam Cemani","de":"Ayam Cemani","grp":"g","kg":2.5,"cm":60,"soll":[46,52,56,60,72,56,56,60],"skulls":4,"sieg":[77,71],"text":"Black feathers, black comb, black tongue, black meat. The blood is red. We looked.","kleid":"schwarz","lauf":"dunkel","kamm":"single","stufen":[5649,5922,6299,6569,6936,7197,7551,7804],"mu":42.187,"sd":2.202},
{"id":"frizzle","name":"Frizzle","de":"Strupphuhn","grp":"g","kg":3.4,"cm":54,"soll":[52,48,46,46,38,50,44,46],"skulls":2,"sieg":[42,43],"text":"Every feather grows the wrong way. So does his mood.","kleid":"blau","lauf":"schiefer","kamm":"single","stufen":[4380,4640,5007,5275,5646,5914,6279,6542],"mu":34.126,"sd":2.219},
{"id":"araucana","name":"Araucana","de":"Araukaner","grp":"g","kg":2.5,"cm":52,"soll":[42,46,50,48,62,52,52,46],"skulls":2,"sieg":[62,55],"text":"Has no tail. Lost it before anyone could cut it off.","kleid":"goldhals","lauf":"weide","kamm":"pea","stufen":[4780,5045,5417,5687,6058,6324,6688,6947],"mu":36.695,"sd":2.223},
{"id":"redjungle","name":"Red Junglefowl","de":"Bankivahuhn","grp":"h","kg":1.1,"cm":52,"soll":[26,46,52,66,94,58,54,72],"skulls":4,"sieg":[79,65],"text":"Every chicken ever eaten descends from him. He has noticed.","kleid":"feuer","lauf":"schiefer","kamm":"single","stufen":[5842,6103,6464,6722,7073,7323,7662,7904],"mu":43.095,"sd":2.106},
{"id":"greyjungle","name":"Grey Junglefowl","de":"Sonnerathuhn","grp":"h","kg":1,"cm":54,"soll":[26,42,48,62,90,52,52,66],"skulls":3,"sieg":[70,58],"text":"Wears spots of gold on his neck. Fishermen kill for them. So does he.","kleid":"blau","lauf":"gelb","kamm":"single","stufen":[5399,5660,6022,6282,6637,6891,7236,7483],"mu":40.362,"sd":2.13},
{"id":"greenjungle","name":"Green Junglefowl","de":"Gabelschwanzhuhn","grp":"h","kg":0.9,"cm":50,"soll":[24,40,46,60,92,48,48,64],"skulls":2,"sieg":[63,56],"text":"Lives by the sea and shines like a bruise.","kleid":"schwarz","lauf":"weiss","kamm":"single","stufen":[5176,5433,5791,6048,6401,6655,7000,7248],"mu":38.897,"sd":2.118},
{"id":"icelandic","name":"Icelandic","de":"Islandhuhn","grp":"h","kg":2.3,"cm":52,"soll":[40,50,50,52,64,74,50,52],"skulls":3,"sieg":[64,64],"text":"A thousand winters and no doctor. What is left does not die easily.","kleid":"porzellan","lauf":"schiefer","kamm":"single","stufen":[5278,5544,5916,6185,6552,6815,7173,7429],"mu":39.793,"sd":2.204},
{"id":"fayoumi","name":"Fayoumi","de":"Fayoumi","grp":"h","kg":1.8,"cm":50,"soll":[34,44,52,54,88,64,54,54],"skulls":4,"sieg":[78,73],"text":"Bred by the river since the pharaohs. Screams like one being buried.","kleid":"silberhals","lauf":"schiefer","kamm":"single","stufen":[5470,5735,6103,6368,6728,6985,7334,7584],"mu":40.911,"sd":2.161}
]};
/*DATEN-ENDE*/
const RASSEN=DATEN.rassen,nach={};for(const r of RASSEN)nach[r.id]=r;
const STATS=['groesse','kraft','schnabelkraft','klauenstaerke','geschwindigkeit','zaehigkeit'],MOVES=['peck','claw'],WERTE=STATS.concat(MOVES);
const CM=58,LAUF={gelb:['gelb','#d9b545'],schiefer:['schiefergrau','#6c7684'],weide:['weidengrün','#8b9a5b'],weiss:['hell','#ddd5bd'],dunkel:['dunkel','#3e3c44']};
const MASS=[.88,.9,.93,.96,1,1.03,1.07,1.1,1.12];                        // Größe je Güteklasse (1.0: 0,64 bis 1,38)

let merk=null;
function engine(CF){if(CF)return merk=CF;if(merk||root.CF)return merk||root.CF;if(NODE){require('../../hahn-engine.js');return merk=globalThis.CF}return null}
function misch(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}

// ── Rasse wählen ── (eigener Zufall, damit die Rasse nichts über die ersten Würfe desselben Seeds verrät)
function waehle(seed,o){o=o||{};const lo=o.min||1,hi=o.max||5,S=[];let sum=0;
 for(let k=lo;k<=hi;k++){const L=RASSEN.filter(r=>r.skulls===k);if(L.length){S.push([DATEN.anteil[k-1],L]);sum+=DATEN.anteil[k-1]}}
 if(!S.length)return waehle(seed);
 const a=misch((seed>>>0)^0x48554830),b=misch(a^0x9e3779b9);let x=a/4294967296*sum;
 for(const[w,L]of S){x-=w;if(x<0)return L[Math.floor(b/4294967296*L.length)].id}
 const L=S[S.length-1][1];return L[L.length-1].id}

// ── Name ── Listen von CF.generateName ablauschen (nicht herausgegeben): Es bekommt einen Würfel, der sich die Listen merkt und leere Namen zieht.
const NAMEN={};
function listen(CF,t){if(NAMEN[t])return NAMEN[t];const lausch=x=>{const L=[];CF.generateName({chance:()=>false,next:()=>x,int:()=>0,pick:a=>{L.push(a);return''}},t);return L};
 const vor=lausch(.5),hint=lausch(.9);return NAMEN[t]={pre:vor[0],first:vor[1],post:hint[1]}}
function name(CF,rng,tier){let t=tier;if(tier>=3&&tier<=7&&rng.chance(.15))t=CF.clamp(tier+(rng.chance(.5)?-1:1),3,7);
 const L=listen(CF,t),x=rng.next();return x<.38?rng.pick(L.first):x<.66?rng.pick(L.pre)+' '+rng.pick(L.first):rng.pick(L.first)+' '+rng.pick(L.post)}

// ── Aussehen ── wie generateAppearance in hahn-engine.js (nicht herausgegeben), gleiche Reihenfolge der Würfe; Gefieder, Läufe, Kamm und Größe kommen von der Rasse.
const KAMM_FARBE=['#d6b2aa','#e0a69e','#e69c94','#d8625a','#cc2b2b','#c01c22','#94101a','#7a0a14','#5c0610'];
const AUGE=['goofy','goofy','goofy','dull','normal','fierce','evil','evil','demon'],IRIS={goofy:'#2a2420',dull:'#b8a060',normal:'#d89a20',fierce:'#ea6a10',evil:'#ff2a1a',demon:'#ffc933'};
const TON=[[-.5,.08],[-.44,.07],[-.36,.05],[-.17,.02],[0,0],[.06,-.01],[.1,-.03],[.12,-.04],[.14,-.05]];
function aussehen(CF,rng,tier,r,groesse){const i=tier-1,A=CF.adjust;rng.next();
 const pl=CF.PLUMAGES.find(p=>p.key===r.kleid)||CF.PLUMAGES[0],lauf=LAUF[r.lauf]||LAUF.gelb;
 const hj=rng.range(-6,6),lj=rng.range(-.025,.025),tc=h=>A(h,{h:hj,s:TON[i][0],l:TON[i][1]+lj});rng.next();
 const schlapp=rng.next(),auge=AUGE[i],kamm=schlapp<(tier<=2?.95:tier===3?.75:0)?'floppy':r.kamm||'single';
 const comb=pl.comb||A(KAMM_FARBE[i],{h:rng.range(-4,4)});
 const narben=[],nN=tier===9?rng.int(2,4):tier===8?rng.int(1,2):0;
 for(let k=0;k<nN;k++)narben.push({part:rng.pick(['head','comb','neck','breast']),type:'cut',u:rng.range(-.5,.5),v:rng.range(-.5,.5),ang:rng.range(-1.2,-.3),rake:rng.int(1,3),severity:2,origin:'alt'});
 return{plumageKey:pl.key,plumageName:pl.name,pattern:pl.pattern,legKey:LAUF[r.lauf]?r.lauf:'gelb',legName:lauf[0],
  colors:{body:tc(pl.body),hackle:tc(pl.hackle),wing:tc(pl.wing),bar:tc(pl.bar),tail:tc(pl.tail),sheen:tc(pl.sheen),breast:tc(pl.breast),pattern:pl.patternCol?tc(pl.patternCol):null,beak:pl.beak,
   comb,face:pl.face||CF.mix(comb,'#b8343a',.25),leg:lauf[1],iris:IRIS[auge]},
  sizeFactor:Math.round(r.cm/CM*MASS[i]*(1+(groesse-ist(r.soll[0]))*.008)*1000)/1000,
  combType:kamm,combSize:[.7,.75,.8,.9,1,1.06,1.12,1.15,1.2][i]*rng.range(.9,1.1),combSpikes:rng.int(4,6),
  tailLen:[.42,.48,.55,.75,.95,1.15,1.32,1.4,1.5][i]*rng.range(.92,1.08),tailFeathers:[2,3,3,4,4,5,6,6,7][i],spurLen:[0,.1,.2,.6,1,1.5,2.1,2.5,2.9][i],
  posture:[.36,.31,.26,.12,0,-.08,-.15,-.18,-.2][i],hackleLen:[.8,.82,.85,.92,1,1.08,1.15,1.18,1.22][i],eyeStyle:auge,scruffy:[.85,.7,.55,.2,0,0,0,0,0][i],aura:tier>=8,
  scarMarks:narben,markSeed:rng.int(1,1e9)}}

// ── Werte ──
const ist=s=>20+.4*(s-50);
function gruppe(a){const s={},m={};WERTE.forEach((k,j)=>{(j<6?s:m)[k]=a[j]});return{stats:s,moves:m}}
const summe=(I,S)=>I.reduce((n,x)=>n+9*x,0)+S.reduce((n,x)=>n+11*x,0);  // Rohwert aus 1.0 (0,45 Ist + 0,55 Soll) in 1/160 Punkten
function guete(CF,r,I,S,fest){const s=summe(I,S),raw=s/160;let tier=1;for(const c of r.stufen)if(s>=c)tier++;tier=fest||tier;const Q=CF.QUALITY[tier-1],avg=a=>Math.round(a.reduce((x,y)=>x+y,0)/8*10)/10;
 return{tier,key:Q.key,label:Q.label,title:Q.title,rarity:Q.rarity,color:Q.color,score:Math.round((raw-r.mu)/r.sd*100)/100||0,raw:Math.round(raw*100)/100,meanCurrent:avg(I),meanPotential:avg(S)}}
function koerper(CF){const o={};for(const p of CF.BODY_PARTS)o[p[0]]={hp:100,max:100,pain:0,bleed:0,grade:0,chronic:0,missing:false,injury:'',wounds:[],marks:[]};return o}
function gewicht(R,r){const k=r.kg*Math.pow(R.height/r.cm,3),f=k<1.5?100:10;return Math.round(k*f)/f}   // Zwerge auf 10 g genau, sonst wäre jeder Serama gleich schwer
function messen(R,r){R.height=Math.round(CM*R.appearance.sizeFactor*(1+(R.stats.groesse-R.initial.stats.groesse)*.006));R.weight=gewicht(R,r)}

// w = schon gewürfelte Zahlen aus dem Spielstand [Talent, 8 Ist, 8 Soll, Güteklasse]; die Würfe laufen trotzdem, damit Aussehen und Name gleich bleiben
function baue(CF,seed0,r,o,w){const min=o.minQuality||1,max=o.maxQuality||9,viele=min>=8||max<=2?40000:3000;let n=0,seed,id,rng,tal,I,S,q;
 do{seed=(seed0+n*7919)>>>0;id='hahn-'+seed.toString(36);rng=CF.makeRng(seed);tal=CF.bernoulliValue(rng,CF.GEN.talentMean,CF.GEN.talentTrials);
  I=r.soll.map(s=>CF.bernoulliValue(rng,ist(s),CF.GEN.istTrials));
  if(w){tal=w[0];I=w.slice(1,9);S=w.slice(9,17)}
  // personalCap aus 1.0: Quote = Grundquote + Talent × Faktor. Die Rasse verschiebt sie über das Talent, sonst bleibt alles gleich.
  else S=r.soll.map((s,j)=>CF.personalCap({id,potential:tal+(s-50)/99/CF.GEN.capPerTalent},(j<6?'stat:':'move:')+WERTE[j],I[j]));
  q=guete(CF,r,I,S,w&&w[17]);n++}while(!w&&(q.tier<min||q.tier>max)&&n<viele);
 const tag=o.tag||1,a=aussehen(CF,rng,q.tier,r,I[0]),W=gruppe(I);
 const R={schema:'arena-theory.animal/0.3',id,animalClass:'gefluegel',species:'hahn',seed,rasse:r.id,skulls:r.skulls,name:name(CF,rng,q.tier),ageMonths:rng.int(8,30),ageDays:0,height:0,weight:0,
  quality:q,potential:tal,stats:W.stats,moves:W.moves,caps:gruppe(S),initial:gruppe(I),body:koerper(CF),blood:100,fatigue:0,healing:null,scars:[],history:[],
  wins:0,losses:0,kills:0,fights:0,fame:0,dead:false,cause:null,killer:null,down:false,appearance:a,learning:[],
  market:{price:CF.Market.PRICE,value:0,source:o.source||'huehnerhaendlerin',vendorId:o.vendorId||null,ownerId:null,acquiredAt:null,paid:null},
  profile:null,traderLine:r.text,created:tag,createdAt:new Date(tag*864e5).toISOString()};
 for(const s of a.scarMarks)if(!R.scars.some(x=>x.part===s.part))R.scars.push({part:s.part,day:tag,reason:'Alte Narbe'});
 messen(R,r);R.market.value=CF.Market.valueOf(R);R.profile=CF.describe(R);return R}
function neu(CF,seed,o){CF=engine(CF);o=o||{};seed=seed>>>0;return baue(CF,seed,nach[o.rasse]||nach[waehle(seed)],o)}

// ── Spielstand ── d = verschachtelte Änderungen gegen den frisch gewürfelten Hahn, x = Pfade, die es nicht mehr gibt. Listen werden ganz ersetzt.
const istObj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v),kopie=v=>JSON.parse(JSON.stringify(v));
function gleich(a,b){if(a===b)return true;if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
 const A=Object.keys(a),B=Object.keys(b);return A.length===B.length&&A.every(k=>Object.prototype.hasOwnProperty.call(b,k)&&gleich(a[k],b[k]))}
function unterschied(alt,jetzt,pfad,weg){let d=null;for(const k of Object.keys(alt))if(jetzt[k]===undefined&&alt[k]!==undefined)weg.push(pfad.concat(k));
 for(const k of Object.keys(jetzt)){const v=jetzt[k],a=alt[k];if(v===undefined)continue;
  if(istObj(v)&&istObj(a)){const u=unterschied(a,v,pfad.concat(k),weg);if(u)(d=d||{})[k]=u}else if(!gleich(a,v))(d=d||{})[k]=kopie(v)}return d}
function drauf(ziel,d){for(const k of Object.keys(d))if(istObj(d[k])&&istObj(ziel[k]))drauf(ziel[k],d[k]);else ziel[k]=kopie(d[k])}
const zahlen=R=>[R.potential].concat(STATS.map(k=>R.initial.stats[k]),MOVES.map(k=>R.initial.moves[k]),STATS.map(k=>R.caps.stats[k]),MOVES.map(k=>R.caps.moves[k]),R.quality.tier);
function schlank(R,CF){CF=engine(CF);const r=nach[R.rasse];if(!CF||!r)return{v:1,ganz:kopie(R)};          // ohne Rasse oder ohne Engine lieber groß als verloren
 const s={v:1,s:R.seed>>>0,r:r.id,t:R.created||1,w:zahlen(R)},x=[],d=unterschied(baue(CF,s.s,r,{tag:s.t},s.w),R,[],x);if(d)s.d=d;if(x.length)s.x=x;return s}
function voll(CF,s){CF=engine(CF);if(s.ganz)return kopie(s.ganz);const R=baue(CF,s.s>>>0,nach[s.r]||nach[waehle(s.s)],{tag:s.t},s.w);if(s.d)drauf(R,s.d);
 for(const p of s.x||[]){let o=R;for(let i=0;i<p.length-1&&o;i++)o=o[p[i]];if(o)delete o[p[p.length-1]]}return R}

// ── Tage und Wert ──
function tage(CF,R,n){CF=engine(CF);const uhr=CF.CLOCK.day;try{for(let i=0;i<n;i++)CF.Healing.advanceDay([R],0)}finally{CF.CLOCK.day=uhr}
 const r=nach[R.rasse];if(r&&n>0&&!R.dead)R.weight=gewicht(R,r);return R}
function wert(R){let n=0,w=0;for(const k in R.body){const g=/^(head|neck|breast)$/.test(k)?3:1,p=R.body[k];n+=(p.missing?0:p.hp)*g;w+=g}   // roosterValue aus hundefang.js
 return Math.max(1,Math.round(([2,3,5,8,12,18,26,38,55][(R.quality&&R.quality.tier||1)-1]||2)*(.5+.5*(w?n/w:100)/100)+(R.wins||0)*2))}

const A={RASSEN,nach,ANTEIL:DATEN.anteil,WERTE,MASS,ist,waehle,neu,schlank,voll,tage,wert,AUS};
if(NODE)module.exports=A;else root.AT3HAHN=A;
})(typeof self!=='undefined'?self:this);
