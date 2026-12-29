// WAS DIE DATEI TUT: KD4c2 (KAMPF3D_FAHRPLAN.md): ALLE ZAHLEN der Schadensrechnung: Waffen mit Trefferstellen, Schilde, Rüstung, Lücken, Haut, Fett, Muskel, Winkel, Schwung. Hier drehen, sonst nirgends. Alle Zahlen sind Vorschläge.
// Maße wie im echten Leben: Gewicht in Kilo, Länge in Zentimetern ab der Hand, Fläche in Quadratzentimetern, Energie in Joule (1 Joule = ein 100-Gramm-Apfel, einen Meter hochgehoben), Tempo in Metern je Sekunde.
// Das Gewicht hier ist das echte der Waffe. Das Gewicht in weaponDefs (Spiel) ist Traglast und bleibt, wie es ist.
(function(W){'use strict';
// Trefferstellen. ab = Abstand von der Hand (cm)
const spitze=(name,ab,flaeche,breite,tief,x)=>({name,art:'stich',ab,flaeche/* der Spitze, cm² */,breite/* der Wunde, cm */,tief/* so weit geht sie höchstens hinein, cm */,...x});
const schneide=(name,ab,lang,schaerfe,tief,x)=>({name,art:'schnitt',ab,lang/* so viel Schneide liegt an, cm */,schaerfe/* 1 = scharfes Schwert */,tief,...x});
const stumpf=(name,ab,flaeche,x)=>({name,art:'stumpf',ab,flaeche,...x});
// matt = Fehltreffer mit dem Stiel oder Schaft: nur dieser Anteil der Energie kommt an
const klinge=(kilo,sp,L,x)=>({kilo,sp,hand:1,...x,laenge:L});

const WAFFEN={
 dagger:   {...klinge(.35,8,25),       st:{spitze:spitze('Spitze',25,.1,2.4,19,{dreht:1}),schneide:schneide('Schneide',17,6,.95,4),flach:stumpf('flache Seite',17,12),knauf:stumpf('Knauf',-6,3,{nah:1})}},
 short:    {...klinge(.7,14,42),       st:{spitze:spitze('Spitze',42,.17,3.4,34,{dreht:1,rest:.6}),schneide:schneide('Schneide',32,9,1,8,{rest:1,kante:.3}),flach:stumpf('flache Seite',32,18),knauf:stumpf('Knauf',-7,4,{nah:1})}},
 gladius:  {...klinge(.95,17,50),      st:{spitze:spitze('Spitze',50,.2,4.4,42,{dreht:1,rest:.6}),schneide:schneide('Schneide',38,10,1,10,{rest:1,kante:.3}),flach:stumpf('flache Seite',38,22),knauf:stumpf('Knauf',-8,4.5,{nah:1})}},
 long:     {...klinge(1.25,20,76),     st:{spitze:spitze('Spitze',76,.24,4,55,{stoss:.9,dreht:1,rest:.6}),schneide:schneide('Schneide',58,12,1,12,{rest:1,kante:.3}),flach:stumpf('flache Seite',58,24),knauf:stumpf('Knauf',-9,4.5,{nah:1})}},
 greatsword:{...klinge(2.3,30,108,{hand:2}),st:{spitze:spitze('Spitze',108,.32,4.6,60,{stoss:.85,dreht:1,rest:.6}),schneide:schneide('Schneide',84,14,.95,16,{rest:1,kante:.3}),flach:stumpf('flache Seite',84,28),knauf:stumpf('Knauf',-14,6,{nah:1})}},
 axe:      {kilo:1.2,sp:40,hand:1,laenge:56,st:{schneide:schneide('Schneide',51,8.5,.8,9),ruecken:stumpf('Rücken des Beils',50,8),stiel:stumpf('Stiel',28,14,{matt:.4})}},
 doubleaxe:{kilo:2.5,sp:58,hand:2,laenge:88,st:{schneide:schneide('Schneide',80,13,.75,14),kopf:stumpf('Stirn der Axt, gestoßen',86,9,{matt:.5})/* BF2-3c */,stiel:stumpf('Stiel',42,18,{matt:.4})}},
 club:     {kilo:1.5,sp:36,hand:1,laenge:62,st:{kopf:stumpf('dickes Ende',50,14),stiel:stumpf('Stiel',24,14,{matt:.4})}},
 mace:     {kilo:1.7,sp:43,hand:1,laenge:56,st:{kopf:stumpf('Kopf mit Rippen',51,3),stiel:stumpf('Stiel',28,12,{matt:.4})}},
 hammer:   {kilo:2.4,sp:62,hand:2,laenge:86,st:{kopf:stumpf('Hammerkopf',78,12),stiel:stumpf('Stiel',45,18,{matt:.4})}},
 spear:    {kilo:1.5,sp:35,hand:1,laenge:130,st:{spitze:spitze('Spitze',130,.2,4,30,{stoss:1.25/* zweite Hand schiebt mit */}),schneide:schneide('Kante des Blatts',122,5,.6,3),schaft:stumpf('Schaft',70,16,{matt:.4})}},
 trident:  {kilo:2,sp:45,hand:1,laenge:120,st:{spitze:spitze('drei Zinken',120,.36,6,20,{stoss:1.3}),schaft:stumpf('Schaft',65,16,{matt:.4})}},
 halberd:  {kilo:2.4,sp:70,hand:2,laenge:140,st:{schneide:schneide('Beilblatt',118,12,.75,12),spitze:spitze('Spitze',140,.24,3.4,26),schaft:stumpf('Schaft',70,16,{matt:.4})}},
 javelin:  {kilo:.95,sp:20,hand:1,laenge:95,st:{wurf:spitze('Spitze, geworfen',95,.15,2.4,55,{flug:16.5,steckt:'Speer'}),spitze:spitze('Spitze, gestoßen',95,.15,2.4,40),schaft:stumpf('Schaft',55,12,{matt:.4})}},
 throwaxe: {kilo:.75,sp:26,hand:1,laenge:36,st:{wurf:schneide('Schneide, geworfen',33,6.5,.85,7,{flug:14.5,steckt:'Axt'}),schneide:schneide('Schneide, geschlagen',33,6.5,.85,7)}},
 bow:      {kilo:.8,sp:0,hand:2,laenge:70,st:{pfeil:spitze('Pfeil',0,.06,2,60,{flug:43,geschoss:.062,steckt:'Pfeil'}),/* KD6j: dünn = viel Durchschlag, wenig Wunde, breit umgekehrt. sorte = nur auf ausdrückliche Wahl, Zahlen wie in pfeil-werte.js */'pfeil-duenn':spitze('Pfeil, dünne Spitze',0,.045,1.4,60,{flug:43,geschoss:.062,steckt:'Pfeil',sorte:'duenn'}),'pfeil-breit':spitze('Pfeil, breite Spitze',0,.16,4,60,{flug:43,geschoss:.062,steckt:'Pfeil',sorte:'breit'}),holz:stumpf('Bogenholz',50,14,{matt:.4})}},
 crossbow: {kilo:3.2,sp:28,hand:2,laenge:55,st:{bolzen:spitze('Bolzen',0,.085,1.7,32,{flug:47,geschoss:.08,steckt:'Bolzen'}),'bolzen-duenn':spitze('Bolzen, dünne Spitze',0,.064,1.2,32,{flug:47,geschoss:.08,steckt:'Bolzen',sorte:'duenn'}),'bolzen-breit':spitze('Bolzen, breite Spitze',0,.227,3.4,32,{flug:47,geschoss:.08,steckt:'Bolzen',sorte:'breit'}),schaft:stumpf('Schaft der Armbrust',45,20,{matt:.4})}},
 net:      {kilo:2,sp:80,hand:1,laenge:150,st:{wurf:stumpf('Netz mit Bleikugeln',150,400,{flug:8,umwickelt:1,weich:.35})}},
 // ohne Waffe
 faust:    {kilo:0,sp:0,hand:1,laenge:0,st:{faust:stumpf('Knöchel der Faust',0,11,{schlag:[2.1,8.2]/* bewegte Masse und Tempo bei Kraft 50 */,weich:.8/* die Hand gibt nach */})}},
 /* BF2-3b */fuss:{kilo:0,sp:0,hand:1,laenge:0,st:{sohle:stumpf('Fußsohle',0,45,{schlag:[7,6.2]/* das Bein und ein Teil des Beckens */,nach:14,weich:.75})}},
 stirn:{kilo:0,sp:0,hand:1,laenge:0,st:{stirn:stumpf('Stirn',0,14,{schlag:[5,4.6]/* Kopf und Hals, die Schultern schieben mit */,weich:.85})}},
 // Schildstoß: der ganze Mann schiebt, das Schild ist nur die Fläche
 buckler:    {kilo:1.2,sp:0,hand:1,laenge:0,schild:1,st:{buckel:stumpf('Schildbuckel',0,16,{schlag:[4.2,6],nach:12,weich:.7}),rand:stumpf('Schildrand',0,4,{schlag:[2,7]}),flaeche:stumpf('Schildfläche',0,45,{schlag:[4.2,5.6],nach:12,weich:.55})}},
 smallshield:{kilo:2.4,sp:0,hand:1,laenge:0,schild:1,st:{buckel:stumpf('Schildbuckel',0,26,{schlag:[6.5,5.1],nach:18,weich:.6}),rand:stumpf('Schildrand',0,5,{schlag:[3,6]}),flaeche:stumpf('Schildfläche',0,75,{schlag:[6.5,4.8],nach:18,weich:.5})}},
 roundshield:{kilo:4,sp:0,hand:1,laenge:0,schild:1,st:{buckel:stumpf('Schildbuckel',0,32,{schlag:[9.5,4.4],nach:26,weich:.55}),rand:stumpf('Schildrand',0,6,{schlag:[4.4,5.3]}),flaeche:stumpf('Schildfläche',0,110,{schlag:[9.5,4.1],nach:26,weich:.45})}},
 scutum:     {kilo:6.8,sp:0,hand:1,laenge:0,schild:1,st:{buckel:stumpf('Schildbuckel',0,45,{schlag:[15,3.6],nach:36,weich:.5}),rand:stumpf('Schildrand',0,7,{schlag:[7,4.3]}),flaeche:stumpf('Schildfläche',0,130,{schlag:[15,3.4],nach:36,weich:.42})}},
 tower:      {kilo:10,sp:0,hand:1,laenge:0,schild:1,st:{buckel:stumpf('Schildbuckel',0,90,{schlag:[20,3],nach:44,weich:.45}),rand:stumpf('Schildrand',0,9,{schlag:[10,3.4]}),flaeche:stumpf('Schildfläche',0,170,{schlag:[20,2.9],nach:44,weich:.38})}}};

// Je Stoff drei Widerstände. stich, schnitt: so viel Joule hält er gegen die Normspitze (0,1 cm²) und die Normschneide (10 cm, scharf) auf.
// wucht: [schluckt so viel Joule, davon kommt dieser Anteil durch] · breit: auf so viel cm² verteilt er den Schlag · delle: ab so viel Joule je cm² beult er ein und verteilt schlechter · gleitet: ab diesem Winkel rutscht die Waffe ab
const RUESTUNG={
 stoff:{
  leather:{name:'Leder',stich:18,schnitt:38,wucht:[8,.9],breit:3,delle:0,gleitet:62},
  medium: {name:'Verstärkt',stich:36,schnitt:82,wucht:[15,.82],breit:10,delle:16,gleitet:50},
  metal:  {name:'Metall',stich:92,schnitt:300,wucht:[24,.75],breit:24,delle:22,gleitet:38}},
 guete:[.66,.8,.9,1,1.12,1.25,1.4],   // Güte 0 bis 6, die Zahlen oben gelten für Güte 3. Im Spiel wächst der eine Schutzwert auf das Vierfache, hier wäre dann nichts mehr zu durchdringen
 zustand:[.55,.45],                       // wie im Spiel: ganz kaputt schützt noch gut halb
 // die acht Teile aus armorDefs und ihre Körperteile, dick = Dicke gegenüber dem Brustpanzer
 teile:{helm:{deckt:['head','neck'],dick:1.15},chestplate:{deckt:['chest','belly'],dick:1},leftarm:{deckt:['lua','lfa','lh'],dick:.8},rightarm:{deckt:['rua','rfa','rh'],dick:.8},leftleg:{deckt:['lt','lsh','lf'],dick:.88},rightleg:{deckt:['rt','rsh','rf'],dick:.88},leftshoulder:{deckt:['ls'],dick:1.05},rightshoulder:{deckt:['rs'],dick:1.05}},
 // Gürtel: ein Streifen unten am Bauch (Höhe am Becken), zusätzlich zum Brustpanzer
 guertel:{von:-5,bis:-1.4,dick:.45},
 // Lücken zwischen den Teilen: [Teil, Ort, Halbmesser, Name], Orte wie in innen-werte.js, Seite links, rechts gespiegelt
 luecken:[['brust',[0,-6.6,3.2],1.9,'Kehle'],['brust',[8,.4,3.6],1.7,'Achsel'],['schenkel',[-2.7,1.2,4.4],1.8,'Leiste'],['unterarm',[1.6,1.6,2.6],1.7,'Ellbogenbeuge'],['wade',[2,2,-3.6],1.9,'Kniekehle'],['kopf',[0,2.2,7.4],2.4,'Gesicht']]};

// Schild im Weg. dick = Stärke des Holzes in cm, abstand = so weit ist der Körper dahinter, arm = Anteil der Wucht, der in den Schildarm geht
const SCHILDARM={flaeche:55,umkreis:2.2,ab:20};   // auf so viel cm² verteilt, so weit wirkt es (Figurenpunkte), ab so viel Joule spürt es der Knochen
const SCHILDE={
 buckler:    {name:'Buckler',stich:95,schnitt:330,schluckt:14,dick:.3,abstand:28,arm:.75},
 smallshield:{name:'Kleiner Rundschild',stich:56,schnitt:120,schluckt:20,dick:.9,abstand:18,arm:.62},
 roundshield:{name:'Mittlerer Rundschild',stich:68,schnitt:150,schluckt:28,dick:1.1,abstand:18,arm:.5},
 scutum:     {name:'Scutum',stich:80,schnitt:175,schluckt:40,dick:1.2,abstand:16,arm:.38},
 tower:      {name:'Schwerer Turmschild',stich:105,schnitt:230,schluckt:52,dick:1.6,abstand:16,arm:.28}};

// Wunsch von Thomas, 28.12.2026: Ein Dolchstich in Kehle oder Gesicht ist tödlich. Wer dort mit einer Klinge (dreht:1) tief genug hineinkommt, dreht sie herum: Die Wunde wird innen so viel breiter und erreicht, was dahinter liegt
const TOEDLICH={ab:4/* cm tief */,orte:[['brust',[0,-6.6,3.2],2.6,2.5,'Kehle'],['kopf',[0,2.2,7.4],3.4,2.9,'Gesicht']]};/* [Teil, Ort, Halbmesser, so viel breiter, Name] */

// Körper. Muskel 0 bis 100 = Mittel aus Kraft und Robustheit des Körperteils
const KOERPER={
 haut:{stich:2.2,schnitt:5},                             // Joule gegen Normspitze und Normschneide
 fett:{je:.09,stich:.55,schnitt:.6},                     // cm je Fettpunkt am Rumpf (Arme und Beine ein Drittel); Widerstand gegenüber Muskel
 // Muskel: dick = cm bei Muskel 50, wächst mit Training [Anteil fest, Anteil je 100] · stich = Joule je cm Tiefe und cm Wundbreite · schnitt = Joule je cm² Schnittfläche
 muskel:{dick:{head:.4,neck:2,chest:2.6,belly:2.4,arm:3,bein:5.5,hand:.6,fuss:.6,schulter:3.4},waechst:[.55,.9],zaeh:[.7,.6],stich:.85,schnitt:1.1},
 innen:{stich:.45,schnitt:.8},                           // hinter dem Muskel: weiches Gewebe
 wucht:{faengt:[1.04,.4],fett:.003,nackt:['head','lh','rh','lf','rf']/* dort liegt nichts über dem Knochen */},
 knochen:{flaeche:[6,.17]/* Bezugsfläche, Wirkung: kleine Fläche bricht leichter */,umkreis:[2.1,.32]/* so weit wirkt der Schlag, wächst mit der Wurzel der Fläche */},
 // abtrennen: Durchmesser in cm. Durch ist es, wenn die Energie für Fleisch und Knochen reicht
 ab:{hand:5.4,unterarm:7,oberarm:9.6,fuss:7,wade:10,schenkel:16,hals:11,knochen:.8},
 punkt:2.36,                                             // so viel cm ist ein Figurenpunkt
 gelenk:38};                                             // ab so viel Joule auf ein Gelenk: Gelenkverletzung

// Auftreffen
const WINKEL={
 haut:78,                                                // auf nackter Haut gleitet sie erst ab hier ab
 kipp:38,                                                // Klinge so weit verdreht: Sie trifft mit der flachen Seite
 stumpf:.55,                                             // so viel verliert ein Hammer weniger durch Schräge als eine Klinge
 rest:{stich:.35,schnitt:.6,stumpf:1},                   // prallt sie ab: dieser Anteil wirkt noch als Wucht. Schwerter haben an der Trefferstelle einen eigenen Wert (rest), und unter ihrer schmalen Kante verteilt die Rüstung den Schlag schlechter (kante), Wunsch von Thomas, 28.12.2026: Auch wo sie nicht durchkommen, prellen und brechen sie
 dreh:.85};                                              // was das Durchdringen einer Schicht an Energie kostet (Anteil der Schwelle)

// Schwung: wie schnell ein Mann eine Waffe bekommt. Die Arbeit seiner Muskeln teilt sich auf Arm und Waffe auf, darum sind schwere Waffen langsam und wuchtig
const SCHWUNG={
 arbeit:[175,290],                                       // Joule für einen vollen Hieb, eine Hand und zwei Hände, bei Kraft 50 und Stufe 5
 arm:[.72,1.15],                                         // Trägheit von Arm und Schulter
 schulter:52,                                            // cm von der Schulter bis zur Hand
 stich:{arbeit:[50,82],masse:1.7,nach:[130,.09]/* Nachdrücken: Newton und Meter */},
 knauf:{masse:1.3,tempo:7.4},
 kraft:[.6,.008],                                        // wie in werte.js
 stufe:[.84,.032],                                       // Könnerstufe 1 bis 10
 langsam:.6,                                             // halbherziger Schlag
 takt:.45};                                              // Sekunden, die zu jedem Schlag dazukommen (nur für „Wirkung je Zeit“)

// So wird aus Verletzungen die eine Zahl der Prüftafel: 0 = nichts, 100 = sofort tot. Nur zum Vergleichen, der Kampf benutzt sie nicht
const WIRKUNG={blut:.16,schmerz:.55,organ:.5,bein:.45,arm:.35,ko:[10,.8],ab:.7,stoss:[14,60,.3]};
// ══════ Gezogener Schnitt (BF2-23, Wunsch von Thomas, 29.12.2026) ══════ Klinge ansetzen und hin und her ziehen. Hier zählt kein Tempo, nur Druck (Newton) mal gezogener Weg (cm) mal Schärfe
const SCHNITT={
 // zieht = Schärfe beim Ziehen · hub = so viel cm rutscht je Zug über dieselbe Stelle · druck = so viel vom Druck kommt an (lange Klingen haben einen schlechten Hebel) · abstand = Becken zu Becken (Figurenpunkte), platz = näher dran geht es nicht; ohne abstand kann er sie im Kampf nicht ansetzen (Waffen für zwei Hände, Speer). Was hier fehlt, schneidet gezogen gar nicht
 waffen:{dagger:{zieht:1,hub:14,druck:1,abstand:32},short:{zieht:.92,hub:17,druck:.78,abstand:33},gladius:{zieht:.9,hub:18,druck:.7,abstand:33},long:{zieht:.85,hub:20,druck:.52,abstand:38,platz:34},greatsword:{zieht:.7,hub:20,druck:.42},
  axe:{zieht:.4,hub:6,druck:.6,abstand:33},throwaxe:{zieht:.42,hub:5,druck:.65,abstand:32},doubleaxe:{zieht:.35,hub:8,druck:.5},halberd:{zieht:.35,hub:8,druck:.4},spear:{zieht:.3,hub:6,druck:.35}},
 druck:[34,.52],                         // Newton: fest, je Kraftpunkt (Kraft 50 = 60 N, rund sechs Kilo)
 leer:4,ritzt:.15,                       // so viel Druck geht verloren, bevor die Haut überhaupt nachgibt; bloßes Aufdrücken wirkt wie so viel cm Zug
 zaeh:{haut:420,fett:75,muskel:135,innen:95,sehne:430,ader:170,luftroehre:330,organ:80}, // Newton mal cm Zug je cm² Schnittfläche
 haut:.2,anliegt:1.4,                    // Dicke der Haut; so viel cm Schneide liegen mindestens an
 rund:{neck:8,hand:5.5,arm:6.8,bein:10,fuss:5.5,schulter:9,head:15,chest:18,belly:18}, // Halbmesser in cm: Je dicker das Glied, desto mehr Schneide liegt an und desto weniger Druck bleibt je cm
 ruestung:{leather:7000,medium:70000,metal:0}, // Newton mal cm, bis die Schicht durch ist (Güte 3). 0 = nie. Kettengeflecht zählt als Metall
 luecken:[['unterarm',[0,12.3,0],3.7,'Handgelenk'],['brust',[0,-8.4,0],4.4,'Hals']], // hier findet die angesetzte Klinge zusätzlich offene Haut (Schläge kennen diese beiden nicht)
 ort:1.5,tief:9,                         // so nah (Figurenpunkte) ist es noch derselbe Schnitt; tiefer als so viel cm kommt keine
 schmerz:[.07,.012]};                    // langsames Schneiden tut weh: fest, je Punkt Länge in der Haut
const A={SCHNITT,TOEDLICH,WAFFEN,RUESTUNG,SCHILDE,SCHILDARM,KOERPER,WINKEL,SCHWUNG,WIRKUNG};W.KD4SCHADENWERTE=A;if(typeof module==='object'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:globalThis);
