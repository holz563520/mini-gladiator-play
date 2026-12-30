// WAS DIE DATEI TUT: KD4c1 (KAMPF3D_FAHRPLAN.md): Bauplan des Innenlebens und ALLE ZAHLEN dazu: Knochen, Organe, Adern, Sehnen, Kreislauf, Schmerz, Folgen. Hier drehen, sonst nirgends. Alle Zahlen sind Vorschläge.
// Orte in Figurenpunkten am Körperteil (Bezugspunkt wie in physik.js: Becken und Brust = Mitte, Kopf = Mitte, Glieder = oberes Gelenk). x zu seiner Linken, y nach unten, z nach vorn. Die Seite steht für LINKS (x außen positiv), rechts wird gespiegelt.
(function(W){'use strict';
const PLAN={
 // Hülle (Haut): Kapseln [von, bis, halbe Breite, halbe Tiefe]. Brust und Becken nehmen die gemessene Statur
 huelle:{kopf:[[0,-1.5,0],[0,1.6,.4],7.4,7.4],hals:[[0,-11,0],[0,-5,0],3.4,3.4],oberarm:[[0,0,0],[0,14,0],3.6,3.8],unterarm:[[0,0,0],[0,16.4,0],2.7,2.9],schenkel:[[0,0,0],[0,15.2,0],4.7,4.9],wade:[[0,0,0],[0,14.6,-.3],3.4,3.7],fuss:[[0,1.2,-2.4],[0,1.6,6.6],2.4,2.4]},
 // Knochen: [Teil, von, bis, Dicke, Bruchfestigkeit (Joule), Name]. s = gibt es rechts und links
 knochen:{
  schaedel:['kopf',[0,-1.4,0],[0,-1.4,0],6.5,75,'Schädel'],kiefer:['kopf',[-3,7.2,3.4],[3,7.2,3.4],1.5,45,'Kiefer'],
  halswirbel:['brust',[0,-10.6,-.9],[0,-6,-1.6],1.2,110,'Halswirbel'],brustwirbel:['brust',[0,-5.2,-3.2],[0,8.8,-3],1.3,190,'Wirbelsäule'],lendenwirbel:['becken',[0,-9.6,-2.6],[0,-2.6,-2.6],1.5,190,'Lendenwirbel'],
  brustbein:['brust',[0,-3.6,5],[0,3.4,5.3],1.1,85,'Brustbein'],becken:['becken',[-4.4,-1.8,-.2],[4.4,-1.8,-.2],2.3,210,'Becken']},
 knochenS:{
  rippen:['brust',null,null,.55,55,'Rippen'],schluesselbein:['brust',[1.4,-4.6,3.6],[8.6,-2.4,1.2],.75,48,'Schlüsselbein'],
  oberarm:['oberarm',[0,.6,0],[0,13.4,0],1.05,110,'Oberarmknochen'],unterarm:['unterarm',[0,.6,0],[0,12.6,0],.95,65,'Unterarmknochen'],hand:['unterarm',[0,13.4,0],[0,16.4,.3],1.3,38,'Handknochen'],
  schenkel:['schenkel',[0,.6,0],[0,14.4,0],1.35,230,'Oberschenkelknochen'],knie:['wade',[0,-.2,1.7],[0,.8,1.8],1.5,80,'Knie'],wade:['wade',[0,1.6,.4],[0,14,.2],1.15,140,'Schienbein'],fuss:['fuss',[0,1.2,-2.4],[0,1.8,6],1.1,60,'Fußknochen']},
 // Brustkorb: Schale um Mitte, halbe Achsen, Dicke. Rippen und Lücken wechseln sich ab: Ein Stich kann dazwischen durchgehen
 korb:{mitte:[0,1.4,0],achse:[8.3,8.4,5.5],dick:.9,abstand:2.2,rippe:1.15,schraeg:.35,vorn:1.6,bogen:[4.6,.6]/* der Rippenbogen vorn: tiefer als das ist nur noch Bauch */},
 // Organe: [Teil, von, bis, Dicke, Name]
 organe:{gehirn:['kopf',[0,-2.6,-.6],[0,-1.2,.6],4.6,'Gehirn'],luftroehre:['brust',[0,-10.4,1.4],[0,-3.8,1.4],.9,'Luftröhre'],herz:['brust',[.9,.6,1.7],[1.9,1.8,2.1],1.9,'Herz'],leber:['brust',[-4.2,7.2,1.2],[.4,6.8,1.9],2.3,'Leber'],milz:['brust',[5,6.6,-1.3],[5.2,7.8,-1.1],1.4,'Milz'],magen:['brust',[3.1,6.8,1.8],[2.7,8.6,2],1.5,'Magen'],darm:['becken',[-3.2,-6.4,1.4],[3.2,-6,1.4],2.9,'Darm']},
 organeS:{lunge:['brust',[4.3,-2.6,-.2],[4.7,3.4,-.2],2.9,'Lunge'],niere:['becken',[3.1,-9.2,-2.6],[3.1,-7.8,-2.6],1.2,'Niere']},
 // KD4c1-3: die großen Adern vor der Wirbelsäule, je ein Stück in Brust und Becken. gleich = dieselbe Ader: Ein Stich an der Grenze zählt nur einmal
 adern:{hauptschlagader:['brust',[.45,-3,-1.05],[.45,9.4,-1.05],.7,'Hauptschlagader'],bauchschlagader:['becken',[.45,-9.2,-.4],[.2,-3.6,-.4],.7,'Bauchschlagader'],hohlvene:['brust',[-1.1,-2.2,-1.2],[-1.1,9.4,-1.2],.6,'Hohlvene'],bauchvene:['becken',[-1.1,-9.2,-.5],[-.9,-3.6,-.5],.6,'Untere Hohlvene']},
 gleich:{bauchschlagader:'hauptschlagader',bauchvene:'hohlvene'},
 // Rückenmark: dünne Linie in der Wirbelsäule. spalt: Zwischen zwei Wirbeln kommt eine Spitze von hinten durch: [Mitte einer Lücke, Abstand der Wirbel, halbe Höhe der Lücke]
 mark:{halsmark:['brust',[0,-10.8,-1.3],[0,-6,-2],.35,'Halsmark'],brustmark:['brust',[0,-5.2,-3.4],[0,8.8,-3.4],.35,'Rückenmark (Brust)'],lendenmark:['becken',[0,-9.6,-3],[0,-2.6,-3],.35,'Rückenmark (Lende)']},
 spalt:{halswirbel:[-9.2,1.2,.2],brustwirbel:[-3.8,1.9,.3],lendenwirbel:[-7.4,1.75,.32]},
 // Adern: getroffen spritzt es. Venen (drosselvene, hohlvene, bauchvene) fließen dunkel, ohne Strahl: wunden/kd9d2.js
 adernS:{halsader:['brust',[2,-11,.9],[1.7,-4.4,1.2],.65,'Halsader'],drosselvene:['brust',[2.4,-10.8,-.1],[2.4,-4.6,.3],.42,'Drosselvene'],pulsader:['unterarm',[-1.3,8.6,1.1],[-1.1,13.2,1.4],.4,'Pulsader'],achselader:['brust',[6.4,-2.4,.8],[9.4,1.4,.2],.65,'Achselader'],armader:['oberarm',[-1.7,3,.6],[-1.2,13.6,1.4],.5,'Armader'],leistenader:['schenkel',[-1.6,-1,2.6],[-2,7,1.6],.7,'Leistenader'],kniekehle:['wade',[0,-2.4,-2],[0,3.4,-1.9],.55,'Ader in der Kniekehle']},
 // Sehnen und Nerven
 sehnenS:{handsehne:['unterarm',[0,10.4,1.7],[0,13.8,1.5],.8,'Handsehnen'],ellbogensehne:['unterarm',[0,-1.2,-2],[0,1.6,-1.8],.9,'Ellbogensehne'],kniesehne:['wade',[0,-2.6,2.6],[0,3.2,2.3],.8,'Kniesehne'],fersensehne:['wade',[0,8.6,-2.2],[0,14.8,-2],.7,'Fersensehne']}};

const WERTE={
 takt:6,                                 // Kreislauf alle 6 Schritte = zehnmal je Sekunde
 // ── Brüche ── Wucht geteilt durch Festigkeit: ab hier angebrochen, gebrochen, zertrümmert
 bruch:{stufen:[1,1.5,2.6],robust:[.75,.005],vorher:.25,/* je Stufe, die er schon gebrochen ist, so viel schwächer */spitze:.55/* eine Klinge braucht nur diesen Anteil der Wucht, um durch den Knochen zu kommen */,rest:.55/* so viel Tiefe bleibt hinter dem Knochen; bei Hieben mehr, wenn mehr Wucht übrig ist (KD4c1-4) */},
 // ── Blut ── Verlust in Prozent je Sekunde bei vollem Druck und ganz durchtrennter Ader; aussen = Anteil, den man sieht; gerinnt = Sekunden, bis die Blutung auf ein Drittel sinkt
 // KD4c1-2: Zielzeiten in der Organtabelle (KAMPF3D_FAHRPLAN.md), geprüft in tests/kd4c1-2.cjs. Die Zeiten folgen aus Blut, Druck und Luft, keine Uhr je Organ
 klein:1.25,                             // Blutung wächst mit Schaden hoch dies: Angeritztes blutet viel weniger als Zerrissenes
 blutung:{halsader:[7.6,1,400],hauptschlagader:[8,.3,600,1.55],bauchschlagader:[8,.3,600,1.55],hohlvene:[2,.3,600,1.3],bauchvene:[2,.3,600,1.3],drosselvene:[1,1,600,.8],pulsader:[.23,1,300,2]/* angeritzt gerinnt sie */,magen:[.13,.3,300],achselader:[2.05,.9,900],armader:[.46,1,700],leistenader:[2.4,.9,1200],kniekehle:[.54,1,700],herz:[10,.3,900,2.2]/* ein kleines Loch blutet in den Herzbeutel statt heraus */,lunge:[.1,.25,240],leber:[.42,.1,600],milz:[.36,.08,600],niere:[.2,.1,900],darm:[.13,.3,300],luftroehre:[.1,.6,120],gehirn:[.4,.6,200],fleisch:[.034,1,40]/* je Punkt Schnittfläche */,stumpf:{hand:[1.2,1,120],unterarm:[1.9,1,160],oberarm:[3,1,220],fuss:[1.3,1,120],wade:[2.4,1,180],schenkel:[5.4,1,300]}/* abgetrennt */,knochen:[.045,.1,120]/* je Bruchstufe, große Knochen mehr */},
 kreislauf:{
  druck:[29,74],                         // Blut in Prozent: darunter kein Druck, darüber voller Druck
  liegt:7,                               // im Liegen reicht weniger
  puls:[64,62,85,24,185],                // ruhig, dazu Anstrengung, Blutmangel, Schmerz, höchstens
  pulsBlutung:.55,                       // so viel stärker blutet es bei schnellstem Puls
  zudruecken:.62,verband:.12,            // was trotz Hand oder Verband noch läuft
  boden:.75,
  herz:.45,                              // so viel Schlagkraft kostet ein ganz zerrissenes Herz
  beutel:.05,                            // Blut im Herzbeutel drückt das Herz ab: Anteil je Sekunde bei ganz offener Herzwand
  genick:.85},                            // wer still liegt, verliert langsamer
 // ── Atem ── Bedarf in Ruhe, dazu beim Gehen (Tempo 44); traege = Sekunden, bis sich die Luft ändert
 atem:{ruhe:.24,gehen:.36,kraft:1.12,traege:[5,7],zug:[14,30]/* Atemzüge je Minute ruhig, dazu bei Luftnot */,rippen:[.8,.5,.34]/* so tief atmet er noch, je Bruchstufe */,kollaps:13,loch:3,/* so weit fällt sie zusammen: 1 - (1 - Schaden) hoch dies *//* Sekunden, bis eine getroffene Lunge zusammenfällt */andere:420,drueckt:.82,/* danach drückt es langsam auf die andere, höchstens so weit (mal Schaden) */stich:.24,/* eine kaputte Lunge sticht: so viel flacher atmet er sofort (nur Ausdauer) */
  rohr:[1.68,.1],/* Luftröhre: so viel enger je Schaden, das bleibt immer offen */vorrat:75,/* Sekunden, die der Sauerstoff im Blut ganz ohne Atem reicht, in Ruhe */spar:.06,kopf:[.4,.85],/* Sauerstoff im Blut: ohne Bewusstsein, satt */denkt:.03,/* Kopf und Herz brauchen bei Anstrengung kaum mehr, die Muskeln schon (luft) */herz:[0,.15]/* so wenig Sauerstoff, dann bleibt das Herz stehen */},
 // ── Schmerz ── je Verletzung; Wille und Erfahrung halten dagegen
 schmerz:{fleisch:.004,bruch:[.22,.42,.6],rippen:1.5,/* tut bei jedem Atemzug weh */organ:.35,ader:.12,sehne:.3,mark:.2,wille:.45,erfahrung:.25,akut:5,/* Sekunden */bleibt:.55,kraft:.35,tempo:.45},
 // ── Bewusstsein ──
 kopf:{ko:[.55,1.7],/* Wucht durch Schädelfestigkeit: benommen, bewusstlos */dauer:15,druck:75,/* Sekunden, bis eine Hirnblutung ihn wieder umwirft (Schädel zertrümmert: halb so lang) */hirn:.8,/* ab diesem Schaden am Gehirn sofort tot */aus:.3,/* ab hier fällt er wie abgeschaltet und wacht nicht mehr auf */stich:20,/* Sekunden bewusstlos bei weniger */blut:[75,3]/* Hirnblutung: mal Schaden hoch */,eil:6/* ein verletztes Gehirn hält Mangel kürzer aus */,oben:-9.4/* so hoch am Hals durchtrennt: sofort tot */},
 wach:{um:.34,auf:.62,versorgt:[.2,.5]},  // darunter bewusstlos, darüber wieder wach; versorgt: Gehirn ohne Blut und Luft, Gehirn satt
 tod:{versorgt:.17,nach:40},             // so wenig Blut und Luft im Gehirn, so viele Sekunden
 // ── Folgen ── Kraft, die bleibt: angebrochen, gebrochen, zertrümmert
 folge:{hals:.5/* angebrochener Halswirbel: Arme schwach und taub */,schenkel:[.6,.12,0],knie:[.5,.2,.08],wade:[.62,.22,.05],fuss:[.8,.55,.4],becken:[.7,.35,.2],oberarm:[.6,.15,.05],unterarm:[.65,.25,.1],hand:[.7,.35,.12],schluesselbein:[.7,.35,.25],rippen:[.9,.75,.62],
  mark:.6,/* angebrochener Wirbel oder angeritztes Rückenmark: Beine schwach */markDurch:.35,/* ab diesem Schaden am Rückenmark gehorcht darunter nichts mehr */pulsader:.35,/* die Hand wird schwach */sehne:{kniesehne:.85,fersensehne:.62,handsehne:.9,ellbogensehne:.85},muskel:.024/* je Punkt Schnittfläche */,muskelMin:.3,schwach:[.2,.72]/* Versorgung: ganz kraftlos, volle Kraft */},
 bein:{traegt:.45,/* darunter knickt das Bein unter seinem Gewicht ein */hoppeln:.55,schief:.2,absacken:3.4,entlasten:.85,hoch:.5,versuche:2,halb:.5/* KD9c2-3: Knochen durch und tiefer als dieser Anteil der Dicke: Das Bein hängt nur noch (wie KD9HAENGT.tief) */},
 // ── Übersetzt in das Spiel ── Art: [Name im Spiel, Gesundheit des Körperteils höchstens, Blutung im Spiel]. Namen und Werte aus gangarten.js und sim.js
 spiel:{scrape:['Schürfwunde',86,.5],cut:['Schnittwunde',72,1],deepcut:['Tiefe Schnittwunde',45,3],stab:['Stichverletzung',66,1],deepstab:['Tiefe Stichverletzung',42,3],sinew:['Sehnenverletzung',36,2],joint:['Gelenkverletzung',60,0],bruise:['Prellung',82,0],concussion:['Gehirnerschütterung',48,0],fracture:['Knochenbruch',45,0],badfracture:['Schwerer Knochenbruch',30,0],shatter:['Trümmerbruch',15,0],skullfracture:['Schädelbruch',20,3],ribs:['Rippenbruch',58,0],ribseries:['Rippenserienfraktur',38,0],sternum:['Brustbeinbruch',45,0],collarbone:['Schlüsselbeinbruch',45,0],pelvis:['Beckenbruch',30,0],neckbreak:['Genickbruch',4,0],larynx:['Kehlkopfbruch',35,1],lung:['Lungendurchstich',28,3],heart:['Herzstich',3,8],liver:['Leberriss',30,4],spleen:['Milzriss',30,4],kidney:['Nierenverletzung',34,4],gut:['Tiefe Bauchwunde',30,4],sever:['Abgetrennt',0,18]}};
const A={PLAN,WERTE};W.KD4INNENWERTE=A;if(typeof module==='object'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:globalThis);
