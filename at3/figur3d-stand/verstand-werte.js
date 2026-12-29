// WAS DIE DATEI TUT: KD4e1 (KAMPF3D_FAHRPLAN.md): ALLE ZAHLEN des Kampfverstands zum Verstellen: wie oft er denkt, wie sehr er sich irrt, was er von Schlägen und Abwehr hält, Mut, und was die elf Eigenschaften aus 1.0 ändern. Alle Zahlen sind Vorschläge.
// Paare gelten für [Stufe 1, Stufe 10]. Die Rechnung steht in verstand.js.
(function(W){'use strict';
const V={
 takt:[.34,.11],                 // so oft überlegt er neu (Sekunden)
 irrt:[.62,.07],                 // so weit liegt seine Einschätzung daneben (Punkte)
 verliest:[.42,.04],             // so oft hält er einen Schlag für einen anderen
 merkt:[.55,.93],                // so viel behält er je Schlag im Kopf, den er gesehen hat
 ahnt:{ab:.42,flinker:.62},      // macht der andere dauernd dasselbe, reagiert er so viel schneller
 durchschaut:[0,.6],             // so oft erkennt er eine Finte
 lauertWach:.7,                 // wer ruhig steht und schaut, statt selbst zu fuchteln, sieht den Schlag so viel früher (mal Können)
 // Was eine Abwehr gegen einen Schlag bringt (0 nichts, 1 sicher), gemessen in tests/kd4e1.cjs
 hilft:{slash:{block:.72,rueck:.75,seit:.2,tauchen:.1,lehnen:.15},thrust:{block:.85,rueck:.6,seit:.3,bauch:.15},overhead:{block:.85,rueck:.82,seit:.25,lehnen:.15},spin:{block:.75,rueck:.85,seit:.2,tauchen:.05},faust:{rueck:.8,lehnen:.5,seit:.3},boden:{}},
 gibtNach:[12,32],springtWeg:[28,42], // so weit tritt er beim Block und beim Zurückspringen aus der Bahn: Der Könner weiß, wie lang die fremde Klinge ist
 immerWeg:.14,                  // so viel weniger gern springt er noch einmal zurück, wenn er es eben schon tat: sonst weichen zwei Könner einander ewig aus
 brauchtWeg:.3,                  // so viele Sekunden braucht er, um wegzukommen; bleibt weniger, taugt es entsprechend weniger
 stopp:{ab:90,slash:.9,overhead:1.15,spin:.85}, // statt abzuwehren in den Angriff hineinstechen: ab dieser Entfernung, Wert je Schlag
 blockBringt:.1,                // nach einem Block steht der andere offen, das ist etwas wert
 kenntAbwehr:[.15,1],            // so gut weiß er, welche Abwehr passt. Der Tölpel nimmt irgendeine
 // Wie gut trifft welcher Schlag welche Stelle, und was bringt sie
 trifft:{slash:{brust:1,armL:.9,armR:.7,hals:.6,kopf:.45,bauch:.6,beinL:.5,beinR:.45},thrust:{brust:1,bauch:1,hals:.6,kopf:.5,armR:.45,armL:.4,beinL:.4,beinR:.4},overhead:{kopf:.95,hals:.75,armL:.7,armR:.55},spin:{brust:.85,armL:.8,hals:.6,kopf:.5,armR:.5}},
 stelle:{kopf:1.15,hals:1.35,brust:1,bauch:1.1,armR:1.45,armL:.7,beinL:.75,beinR:.75},
 wucht:{slash:.78,thrust:1.4,overhead:1.5,spin:1.15},
 dauert:{slash:.12,thrust:.05,overhead:.34,spin:.2}, // so gefährlich ist es, dabei selbst getroffen zu werden
 lernt:1.1,                      // so stark zählt, was gegen diesen Mann schon geklappt hat
 eilig:{slash:.2,thrust:0,overhead:1.2,spin:.35},
 wunde:.55,nackt:.8,             // so viel lieber schlägt er auf eine Wunde, so viel zählt fehlende Rüstung
 lauert:{geduld:[0,.05],langweilt:[.5,.55]}, // wie gern er wartet, und wie schnell ihm das zu dumm wird (je Sekunde)
 loest:[1,1.9],                 // so flink geht er nach einem Schlagabtausch wieder auf Abstand
 weiter:[3,5],weitGenug:36,      // so viel weiter weg lauert er; ist ein Schlag noch weiter weg, lässt er ihn vorbeigehen
 springt:26,                     // steht der andere offen, greift er auch von weiter weg an
 offen:.85,                      // so viel ist eine Lücke wert
 kontert:{pause:.05,oft:[.15,.95],ab:150,nach:20,weit:16}, // Antwort aus der Abwehr: wie oft, frühestens (ms), so weit nach dem fremden Schlag, bis zu welcher Entfernung
 konter:1.15,                    // Tempo, wenn er in eine Lücke schlägt
 pause:[650,170],                // ms nach einem eigenen Schlag
 atem:{ab:.55,bis:.3,wert:2.6,weg:34}, // ab wann er Luft holen will, bis wohin er sich erholt, so weit geht er dafür zurück
 finte:{ab:.3,wert:1},          // erst ab diesem Können
 mut:{grund:71,koennen:7,blut:.85,schmerz:26,lahm:16,arm:12,nackt:16,traf:5,bekam:5,luft:10,vergleich:.7,lang:[50,.4]/* ab so vielen Sekunden Kampf zehrt jede weitere am Mut */,gibtAuf:4,flieht:22,angst:46},
 patzer:[.15,0],                  // so oft macht der Tölpel etwas Dummes statt des Richtigen
 lassZeit:6,                     // so viele Sekunden lässt der Mutige dem anderen, sein Schwert aufzuheben
 reicht:14,                      // nach so vielen Sekunden Kampf wird der Geduldige ungeduldig mit Liegenden
 setztNach:{eile:1.9,ab:26,pause:[.9,.12]}, // Gegner am Boden: Tempo hin, ab welcher Entfernung er zustößt, Pause zwischen zwei Stichen (Sekunden)
 // Mit dem ganzen Körper (KD4e1-3), wenn das Schwert weg ist. ab, bis: aus dieser Entfernung passt es (Punkte, Becken zu Becken) · streng: so viele Punkte daneben kosten eine ganze Note · dauert: so gefährlich ist es, wenn der andere gerade kann · ziele: Gewicht je Stelle
 koerper:{
  'faust-rechts':{wert:1,ab:22,bis:40,streng:14,dauert:.1,luecke:0,ziele:{kopf:3,brust:1,bauch:1.4}},
  'faust-links':{wert:1,ab:22,bis:39,streng:14,dauert:.1,luecke:0,ziele:{kopf:3,brust:1,bauch:1.4}},
  tritt:{wert:1.15,ab:38,bis:50,streng:9,dauert:.75,luecke:.3,ziele:{bauch:3,beinL:1,brust:.6}},
  kopfstoss:{wert:1.2,ab:0,bis:31,streng:9,dauert:.45,luecke:.3,ziele:{kopf:1}}},
 koerperAbstand:32,koerperWeit:52,koerperAb:[.2,.1], // so nah geht er heran, ab hier schlägt er, so gut muss die beste Möglichkeit sein
 koerperGleich:.22,koerperEilt:1.2,koerperLernt:1.3, // luecke: so viel mehr wert, wenn der andere nicht wegkann · Lernt: so stark zählt, was gegen diesen Mann schon getroffen hat; so viel weniger gern dasselbe noch einmal; so sehr scheut er Langsames, wenn der andere schon ausholt
 tritt:{nah:58,oft:[.06,.8],pause:7,ab:.3,nackt:.7}, // mit Schwert: näher als das, so oft je Überlegung, danach so viele Sekunden nicht mehr. Der Könner wartet, bis der andere eher nicht wegkann (ab, 0 bis 1) oder ohne Schwert auf ihn losgeht (das zählt nackt), der Tölpel tritt einfach
 // Eigenschaften aus 1.0 (data.js). Jede Zahl wird dazugezählt: angriff, vorsicht, geduld, mut, atem, finte, irrt, gnade (über 0 verschont er), hart (Schmerz zählt weniger), steht (gibt später auf), dranbleiben (Serien), boden (schlägt auf Liegende)
 wesen:{
  Mutig:{mut:20,angriff:.1,gnade:.5,steht:8,boden:-.6},
  Feige:{mut:-20,vorsicht:.35,angriff:-.12,geduld:.12,flucht:1,boden:.3,abstand:9},
  Aggressiv:{angriff:.32,geduld:-.22,vorsicht:-.15,dranbleiben:.3,boden:.4,gnade:-.2},
  Diszipliniert:{atem:.5,geduld:.12,irrt:-.12,vorsicht:.12,gnade:.2},
  Loyal:{steht:14,mut:6,gnade:.4},
  Berserker:{angriff:.55,geduld:-.5,vorsicht:-.75,atem:-1,mut:26,wut:1,steht:30,dranbleiben:.45,boden:.7,gnade:-.7,finte:-1},
  Taktiker:{finte:.4,irrt:-.15,geduld:.12,liest:.25,boden:.25},
  Teamspieler:{gnade:.35,vorsicht:.05},
  'Blutrünstig':{angriff:.15,gnade:-1.2,boden:.9,hals:.5},
  Gelassen:{irrt:-.18,mut:9,geduld:.16,atem:.2,gnade:.3},
  'Zäh':{hart:.55,steht:12,mut:6}}};
W.KD4VERSTANDWERTE=V;if(typeof module==='object'&&module.exports)module.exports=V;
})(typeof self!=='undefined'?self:globalThis);
