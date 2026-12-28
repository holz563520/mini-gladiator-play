// WAS DIE DATEI TUT: Die Punkte der Prüfseite (at3/pruefen.html). Je Punkt: worauf achten, welche Fahrplan-Schritte er abdeckt, womit er startet und wie der Fahrer (start.js) dort hinkommt.
//  id · titel · achte (ein Satz) · schritte (Kennungen aus den Fahrplänen) · halt (was darauf wartet, steht dann ganz oben) · stand 'tag' | 'nacht' | 'leer' (fertiger Probespielstand, ohne = keiner nötig)
//  seite (ohne = at3/index.html) · frage (Zusatz in der Adresse) · vor(daten, kopf) ändert den Probespielstand vor dem Laden · los(H, W, D) fährt an die Stelle · dann (Hinweis im Knopf „Probe“) · selbst (falls es nicht klappt)
// Neuer Punkt: hier eintragen, dann tests/at3-pruefen.cjs. Ist ein Punkt abgenommen, Zeile löschen oder „frei“ setzen. Der Test sucht in allen Fahrplänen, was auf Thomas wartet, und meldet, was hier fehlt.
(function(){
'use strict';
var ohneTutorials=function(d){d.spiel.l4t=['erste-schritte','sklavenmarkt'];if(d.spiel.l4u){delete d.spiel.l4u['kh-intro'];delete d.spiel.l4u['th-intro']}};
var G=[
{name:'Das hält andere Schritte auf',punkte:[
 {id:'odo',titel:'Boss Odo',schritte:['BO0','BO1','BO2','BO3','BO4a','BO4b','BO10'],frei:'Diesen Punkt hast du am 24.12. als Muster für die nächsten Bosse freigegeben. Du kannst ihn hier noch einmal spielen.',stand:'tag',
  achte:'Spiel Odo einmal durch und achte darauf, ob du bei jedem Schritt weißt, was zu tun ist, und ob die Texte lustig sind.',dann:'Antworte auf den Brief, dann such dir im Schuldenbuch einen der drei Wege aus.',selbst:'Missionstafel am Tor, „The Debt Book“, „Send for the next one“.',
  los:function(H,W){return H.bis(function(){return H.kern().zustand.bossquest&&W.AT3SCHULDENBUCH}).then(function(){H.kern().befehl('bqRuf',{q:H.kern().zustand.bossquest.q});return H.bis(function(){return W.AT3SCHULDENBUCH.zustand().karte==='kontakt'},60)})}},
 {id:'blasen',titel:'Neue Sprechblasen',schritte:['SPR1','SPR3b','SPR3c','SPR4a','SPR4b','SPR6','SPR7','SPR8'],halt:'Tutorials, Rufe auf dem Markt, Gespräche, die Keller, das Krankenhaus, Nachtraub und Bossreden haben sie.',seite:'sprechblase-probe.html',
  achte:'Schau, ob du jede Blase gut lesen kannst, ob der Zipfel am Sprecher bleibt und ob es beim Wischen ruckelt.',dann:'Die Vorführung läuft von selbst. ☰ links oben öffnet Tonlagen, Nacht und Kamerafahrt.',selbst:'☰ antippen, dann „Vorführung“.',
  los:function(H,W,D){return H.bis(function(){var l=D.getElementById('laden');return W.L4BLASE&&(!l||!l.getClientRects().length)},120).then(function(){return H.w(600)}).then(function(){D.getElementById('los').click()})}},
 {id:'weltkarte',titel:'Neue Weltkarte',schritte:['GK18','GK19','GK20','GK21','GK22','GK24','GK30b','GK33','GK34','GK40','GK41','GK42','GK43','GK44','GK45','GK46','GK47','GK48','GK49','GK50','GK51','GK52','GK53a','GK53b','GK54','GK55','GK56','GK57'],halt:'Seit 25.12. ist sie überall eingeschaltet. Mit ?gk=0 kommt die alte zurück.',stand:'tag',frage:'gk=1',
  achte:'Wisch und zoome vom Globus bis ins Gras und achte darauf, ob es flüssig läuft, das Handy kühl bleibt und du dich zurechtfindest.',dann:'Tipp auf ein Land, dann „Who rules“. „Find“ sucht Orte.',selbst:'☰, dann die Weltkarte.',
  los:function(H){return H.welt().then(function(){return H.w(2500)})}},
 {id:'crispin',titel:'Boss Crispin',schritte:['BO11'],halt:'Der zweite Boss, gebaut nach dem Muster Odo.',stand:'tag',
  achte:'Rate einmal falsch und einmal richtig und achte darauf, ob das Rätsel Spaß macht und ob dir die Bettler links vom Tor gefallen (antippen!).',dann:'Lies den Brief, dann such dir im Schuldenbuch einen der drei Wege aus.',selbst:'Missionstafel am Tor, „The Debt Book“, „Send for the next one“.',
  vor:function(d){var b=d.kern.bq;b.nr=1;b.id='bettelkoenig';b.fertig=[{id:'zahnlos',tag:0,weg:'straight'}];b.orte=['steppe','quarry']},
  los:function(H,W){return H.bis(function(){return H.kern().zustand.bossquest&&W.AT3SCHULDENBUCH}).then(function(){H.kern().befehl('bqRuf',{q:H.kern().zustand.bossquest.q});return H.bis(function(){return W.AT3SCHULDENBUCH.zustand().karte==='kontakt'},60)})}},
 {id:'berta',titel:'Boss Berta',schritte:['BO12'],halt:'Der dritte Boss, gebaut nach dem Muster Odo.',stand:'tag',
  achte:'Halt den Bierkarren an und kämpf dich durch die Schlägerei und achte darauf, ob die Fäuste Spaß machen, ob Berta danach fair ist und ob die drei Stammgäste sich verschieden anfühlen.',dann:'Lies die Rechnung, dann such dir im Schuldenbuch einen der drei Wege aus. Um 22 Uhr Spielzeit schwankt einer deiner Leute hinter dem Tor (antippen!).',selbst:'Missionstafel am Tor, „The Debt Book“, „Send for the next one“, sobald Odo und Crispin bezahlt sind.',
  // Wie bei Wim: die Leute der Probe sind stark gestellt, hier dazu mit einem einfachen Gladius, sonst wäre das Duell gegen die Äxte nicht zu gewinnen
  vor:function(d){var b=d.kern.bq,P=d.kern.gla.per,i,g,k;for(i=1;i<=10;i++){g=P[i]&&P[i].g;if(!g)continue;for(k in g.stats)g.stats[k]=Math.max(g.stats[k],75);for(k in g.body)g.body[k].strength=g.body[k].agility=g.body[k].robust=70;g.mastery.gladius=70;if(g.enemyGear&&!g.enemyGear.weapon)g.enemyGear.weapon={id:'pruef-w'+i,kind:'weapon',def:'gladius',q:2,durability:120,maxDurability:120,up:{sharp:0,durable:0,balance:0,penetration:0}}}
   b.nr=2;b.id='wirtin';b.fertig=[{id:'zahnlos',tag:0,weg:'straight'},{id:'bettelkoenig',tag:0,weg:'straight'}];b.orte=['steppe','quarry','gasse','markt']},
  los:function(H,W){return H.bis(function(){return H.kern().zustand.bossquest&&W.AT3SCHULDENBUCH}).then(function(){H.kern().befehl('bqRuf',{q:H.kern().zustand.bossquest.q});return H.bis(function(){return W.AT3SCHULDENBUCH.zustand().karte==='kontakt'},60)})}},
 {id:'pell',titel:'Boss Sir Pell',schritte:['BO13'],halt:'Der vierte Boss, gebaut nach dem Muster Odo.',stand:'tag',
  achte:'Spiel ein ganzes Turnier und achte darauf, ob der gemalte Baum lesbar ist und ob drei Kämpfe hintereinander Spaß machen.',dann:'Öffne das Tor, dann such dir im Schuldenbuch einen der drei Wege aus. Der Esel steht auf dem Ziegenhof.',selbst:'Missionstafel am Tor, „The Debt Book“, „Send for the next one“.',
  vor:function(d){var b=d.kern.bq;b.nr=3;b.id='nirgendritter';b.fertig=['zahnlos','bettelkoenig','wirtin'].map(function(id){return{id:id,tag:0,weg:'straight'}});b.orte=['steppe','quarry','gasse','markt','grasland','dorf']},
  los:function(H,W){return H.bis(function(){return H.kern().zustand.bossquest&&W.AT3SCHULDENBUCH}).then(function(){H.kern().befehl('bqRuf',{q:H.kern().zustand.bossquest.q});return H.bis(function(){return W.AT3SCHULDENBUCH.zustand().karte==='kontakt'},60)})}},
 {id:'wim',titel:'Boss Wim',schritte:['BO14'],halt:'Der fünfte Boss. Ab hier wird die Geschichte dunkler.',stand:'tag',
  achte:'Lass den Summenden einmal mitgehen und achte darauf, ob die Nacht unheimlich ist und ob du ihn danach unbedingt zurückhaben willst.',dann:'Lies, was Wim will. Tipp im Schuldenbuch auf das rote Feld und entscheide, wer bleibt. Danach einen der drei Wege.',selbst:'Missionstafel am Tor, „The Debt Book“, „Send for the next one“.',
  // Die ersten vier sind bezahlt; die zehn erfahrenen Leute der Probe sind stark gestellt, denn sie haben keine Waffen
  vor:function(d){var b=d.kern.bq,P=d.kern.gla.per,i,g,k;b.nr=4;b.id='rattenfaenger';b.fertig=['zahnlos','bettelkoenig','wirtin','nirgendritter'].map(function(x){return{id:x,tag:0,weg:'straight'}});b.orte=['steppe','quarry','gasse','markt','grasland','dorf','goat-pen'];
   for(i=1;i<=10;i++){g=P[i]&&P[i].g;if(!g)continue;for(k in g.stats)g.stats[k]=Math.max(g.stats[k],88);for(k in g.body)g.body[k].strength=g.body[k].agility=g.body[k].robust=80}},
  los:function(H,W){return H.bis(function(){return H.kern().zustand.bossquest&&W.AT3SCHULDENBUCH}).then(function(){H.kern().befehl('bqRuf',{q:H.kern().zustand.bossquest.q});return H.bis(function(){return W.AT3SCHULDENBUCH.zustand().karte==='kontakt'},60)})}},
 {id:'nella',titel:'Boss Nella',schritte:['BO15'],halt:'Der sechste Boss, eine nette Dame mit vier Bechern.',stand:'tag',
  achte:'Lass einmal den Falschen trinken und achte darauf, ob du jederzeit siehst, wie lange er noch hat, und ob dir klar ist, wie du ihn rettest.',dann:'Lies die Einladung. „Accept the invitation“ ist das Rätsel. Trinkt er falsch, steht oben immer ein rotes Schild mit seiner Frist.',selbst:'Missionstafel am Tor, „The Debt Book“, „Send for the next one“.',
  // Die ersten fünf sind bezahlt; die zehn erfahrenen Leute der Probe sind stark gestellt, denn sie haben keine Waffen
  vor:function(d){var b=d.kern.bq,P=d.kern.gla.per,i,g,k;b.nr=5;b.id='giftmischerin';b.fertig=['zahnlos','bettelkoenig','wirtin','nirgendritter','rattenfaenger'].map(function(x){return{id:x,tag:0,weg:'straight'}});b.orte=['steppe','quarry','gasse','markt','grasland','dorf','goat-pen','wald','sumpf'];
   for(i=1;i<=10;i++){g=P[i]&&P[i].g;if(!g)continue;for(k in g.stats)g.stats[k]=Math.max(g.stats[k],88);for(k in g.body)g.body[k].strength=g.body[k].agility=g.body[k].robust=80}},
  los:function(H,W){return H.bis(function(){return H.kern().zustand.bossquest&&W.AT3SCHULDENBUCH}).then(function(){H.kern().befehl('bqRuf',{q:H.kern().zustand.bossquest.q});return H.bis(function(){return W.AT3SCHULDENBUCH.zustand().karte==='kontakt'},60)})}},
 {id:'corvo',titel:'Boss Corvo',schritte:['BO16'],halt:'Der siebte Boss: die Wette in drei Runden.',stand:'tag',
  achte:'Verlier die Wette einmal mit einem Mann ohne Siegel und achte darauf, ob die letzte Frage um seine Hand spannend ist und ob du die gestohlene Waffe sicher wiederbekommst.',dann:'Lies den Zettel, dann im Schuldenbuch einen der drei Wege. Zuerst kommen immer die Schmuggler am Strand, danach der Tisch mit Hahn, Hund und Mann. Zum Verlieren: bei Hund und Mann „Retreat“ antippen.',selbst:'Missionstafel am Tor, „The Debt Book“, „Send for the next one“.',
  // Die ersten sechs sind bezahlt; die zehn erfahrenen Leute der Probe sind stark gestellt wie bei Wim
  vor:function(d){var b=d.kern.bq,P=d.kern.gla.per,i,g,k;b.nr=6;b.id='haken';b.fertig=['zahnlos','bettelkoenig','wirtin','nirgendritter','rattenfaenger','giftmischerin'].map(function(x){return{id:x,tag:0,weg:'straight'}});b.orte=['steppe','quarry','gasse','markt','grasland','dorf','goat-pen','arena','wald','sumpf','tin-mine','busch'];
   for(i=1;i<=10;i++){g=P[i]&&P[i].g;if(!g)continue;for(k in g.stats)g.stats[k]=Math.max(g.stats[k],88);for(k in g.body)g.body[k].strength=g.body[k].agility=g.body[k].robust=80}},
  los:function(H,W){return H.bis(function(){return H.kern().zustand.bossquest&&W.AT3SCHULDENBUCH}).then(function(){H.kern().befehl('bqRuf',{q:H.kern().zustand.bossquest.q});return H.bis(function(){return W.AT3SCHULDENBUCH.zustand().karte==='kontakt'},60)})}},
 {id:'harl',titel:'Boss Harl',schritte:['BO17'],halt:'Der achte Boss: Schild, Frist, Hunde und die einsame Jagd.',stand:'tag',
  achte:'Achte darauf, ob du den Mann mit dem Schild unbedingt retten willst, ob die vier Fährten Spaß machen und ob der Kampf der Hunde gut zu sehen ist.',dann:'Lies, was Harl will. Im Schuldenbuch auf das rote Feld tippen zeigt, wer das Schild trägt. Danach einen der vier Wege. Für die einsame Jagd drei Spieltage warten und ihn laufen lassen.',selbst:'Missionstafel am Tor, „The Debt Book“, „Send for the next one“.',
  // Die ersten sieben sind bezahlt; die zehn erfahrenen Leute der Probe sind stark gestellt, denn sie haben keine Waffen
  vor:function(d){var b=d.kern.bq,P=d.kern.gla.per,i,g,k;b.nr=7;b.id='saujaeger';b.fertig=['zahnlos','bettelkoenig','wirtin','nirgendritter','rattenfaenger','giftmischerin','haken'].map(function(x){return{id:x,tag:0,weg:'straight'}});b.orte=['steppe','quarry','gasse','markt','grasland','dorf','goat-pen','wald','sumpf','busch','strand'];
   for(i=1;i<=10;i++){g=P[i]&&P[i].g;if(!g)continue;for(k in g.stats)g.stats[k]=Math.max(g.stats[k],92);for(k in g.body)g.body[k].strength=g.body[k].agility=g.body[k].robust=84}},
  los:function(H,W){return H.bis(function(){return H.kern().zustand.bossquest&&W.AT3SCHULDENBUCH}).then(function(){H.kern().befehl('bqRuf',{q:H.kern().zustand.bossquest.q});return H.bis(function(){return W.AT3SCHULDENBUCH.zustand().karte==='kontakt'},60)})}},
 {id:'gorb',titel:'Boss Gorb',schritte:['BO18'],halt:'Der neunte Boss: Würste, Nachtwachen und drei Tage Frist.',stand:'tag',
  achte:'Achte darauf, ob du jederzeit siehst, wann seine Gesellen kommen und wie lange der Verschwundene noch hat, und ob dir klar ist, wie du ihn rettest.',dann:'Lies die Karte am Korb. Zwei deiner Leute liegen schon verletzt im Medicus. Tippe auf das rote Schild oben und teil Wachen ein, oder lass die Nacht einmal ohne Wachen kommen (in der zweiten Nacht, 22 Uhr). Danach einen der drei Wege, zuerst immer der Rinderhof.',selbst:'Missionstafel am Tor, „The Debt Book“, „Send for the next one“.',
  // Die ersten acht sind bezahlt; die zehn erfahrenen Leute der Probe sind stark gestellt, denn sie haben keine Waffen. Zwei andere liegen mit gebrochenem Bein im Medicus
  vor:function(d){var b=d.kern.bq,P=d.kern.gla.per,i,g,k;b.nr=8;b.id='schlachter';b.fertig=['zahnlos','bettelkoenig','wirtin','nirgendritter','rattenfaenger','giftmischerin','haken','saujaeger'].map(function(x){return{id:x,tag:0,weg:'straight'}});b.orte=['steppe','quarry','gasse','markt','grasland','dorf','goat-pen','wald','sumpf','busch','strand','wald2'];
   for(i=1;i<=10;i++){g=P[i]&&P[i].g;if(!g)continue;for(k in g.stats)g.stats[k]=Math.max(g.stats[k],92);for(k in g.body)g.body[k].strength=g.body[k].agility=g.body[k].robust=84}
   [14,16].forEach(function(i){var p=P[i];if(!p||!p.g)return;p.g.body.lt.hp=20;p.g.body.lt.fracture={days:60,severe:true};p.g.body.chest.hp=35;p.hp=44;p.ruht=1})},
  los:function(H,W){return H.bis(function(){return H.kern().zustand.bossquest&&W.AT3SCHULDENBUCH}).then(function(){H.kern().befehl('bqRuf',{q:H.kern().zustand.bossquest.q});return H.bis(function(){return W.AT3SCHULDENBUCH.zustand().karte==='kontakt'},60)})}},
 {id:'malchus',titel:'Boss Malchus, immer nett gewesen',schritte:['BO19'],halt:'Der zehnte Boss und das Ende der Geschichte, mit weißer Weste.',stand:'tag',
  achte:'Achte darauf, ob der Prozess dir nichts vorwirft, was du nicht getan hast, ob die Zeugen Spaß machen und ob sich das Ende gut anfühlt.',dann:'Lies das Urteil an der Tür. Einer deiner Leute sitzt danach in Malchus’ Zelle. Zuerst immer der Gefangenenzug, dann einer der drei Wege. Nach dem Sieg das letzte Papierstück an die Wand hängen, dann kommt das Ende von selbst.',selbst:'Missionstafel am Tor, „The Debt Book“, „Send for the next one“.',
  // Die ersten neun sind bezahlt, auf den Wegen, die zu diesen Taten passen; die zehn erfahrenen Leute der Probe sind stark gestellt, denn sie haben keine Waffen
  vor:function(d){var b=d.kern.bq,P=d.kern.gla.per,W=['fair','crown','barrel','back','flute','drink','judge','hunt','cellar'],i,g,k;b.nr=9;b.id='scharfrichter';b.fertig=['zahnlos','bettelkoenig','wirtin','nirgendritter','rattenfaenger','giftmischerin','haken','saujaeger','schlachter'].map(function(x,n){return{id:x,tag:0,weg:W[n]}});b.orte=['steppe','quarry','gasse','markt','grasland','dorf','goat-pen','arena','wald','sumpf','busch','strand','pit','wald2','cattle-ranch','friedhof'];
   Object.assign(b.faden,{molar:1,bettler:1,esel:1,gegengift:1,richter:1,horn:1});b.faden.hart=[];
   for(i=1;i<=10;i++){g=P[i]&&P[i].g;if(!g)continue;for(k in g.stats)g.stats[k]=Math.max(g.stats[k],92);for(k in g.body)g.body[k].strength=g.body[k].agility=g.body[k].robust=84}},
  los:function(H,W){return H.bis(function(){return H.kern().zustand.bossquest&&W.AT3SCHULDENBUCH}).then(function(){H.kern().befehl('bqRuf',{q:H.kern().zustand.bossquest.q});return H.bis(function(){return W.AT3SCHULDENBUCH.zustand().karte==='kontakt'},60)})}},
 {id:'malchus-grausam',titel:'Boss Malchus, immer grausam gewesen',schritte:['BO19'],halt:'Derselbe Boss, aber mit einer langen Liste von Taten.',stand:'tag',
  achte:'Achte darauf, ob jeder Anklagepunkt klar ist, ob vier Henkersknechte mehr auf dem Richtplatz stehen und ob das Ende trotzdem gut ist, nur anders.',dann:'Wie beim netten Durchgang. Geh auf „Storm the scaffold“, dann siehst du die Wirkung der Anklage am besten.',selbst:'Missionstafel am Tor, „The Debt Book“, „Send for the next one“.',
  // Die ersten neun sind bezahlt, auf den Wegen, die zu diesen Taten passen; die zehn erfahrenen Leute der Probe sind stark gestellt, denn sie haben keine Waffen
  vor:function(d){var b=d.kern.bq,P=d.kern.gla.per,W=['cruel','straight','regulars','keep','queen','sisters','pickles','mother','guild'],i,g,k;b.nr=9;b.id='scharfrichter';b.fertig=['zahnlos','bettelkoenig','wirtin','nirgendritter','rattenfaenger','giftmischerin','haken','saujaeger','schlachter'].map(function(x,n){return{id:x,tag:0,weg:W[n]}});b.orte=['steppe','quarry','gasse','markt','grasland','dorf','goat-pen','arena','wald','sumpf','busch','strand','pit','wald2','cattle-ranch','friedhof'];
   Object.assign(b.faden,{karren:1,gegengift:1,pickles:1});b.faden.hart=['zahnlos:molar','bettelkoenig:taxmen','bettelkoenig:straight','wirtin:kegg','nirgendritter:keep','rattenfaenger:queen','giftmischerin:rue','giftmischerin:tansy','giftmischerin:wormwood','haken:beach','saujaeger:sow','schlachter:brisket'];
   for(i=1;i<=10;i++){g=P[i]&&P[i].g;if(!g)continue;for(k in g.stats)g.stats[k]=Math.max(g.stats[k],92);for(k in g.body)g.body[k].strength=g.body[k].agility=g.body[k].robust=84}},
  los:function(H,W){return H.bis(function(){return H.kern().zustand.bossquest&&W.AT3SCHULDENBUCH}).then(function(){H.kern().befehl('bqRuf',{q:H.kern().zustand.bossquest.q});return H.bis(function(){return W.AT3SCHULDENBUCH.zustand().karte==='kontakt'},60)})}},
 {id:'stuerze',titel:'Hinfallen mit Gewicht',schritte:['FS11'],frei:'Diesen Punkt hast du am 24.12. schon freigegeben. Du kannst ihn hier noch einmal ansehen.',seite:'pruefen/kampf.html',frage:'kampf=sturz&fs=1',
  achte:'Achte darauf, ob ein Getroffener schwer und natürlich nach hinten fällt: erst langsam, dann schnell, mit nachschlagenden Beinen.',dann:'Nach dem Kampf startet „Neuer Kampf“ den nächsten.'},
 {id:'sturzarten',titel:'Alle Arten zu fallen',schritte:['FS12'],seite:'pruefen/kampf.html',frage:'kampf=sturz&fs=1',
  achte:'Achte darauf, ob jeder anders fällt: aufs Gesicht, auf die Hüfte, in die Knie, mit weggezogenen Beinen oder schlaff, und ob Waffe und Schild für sich fallen und liegen bleiben.',dann:'Nach dem Kampf startet „Neuer Kampf“ den nächsten.'},
 {id:'liegen',titel:'Richtig liegen',schritte:['FS13'],seite:'pruefen/kampf.html',frage:'kampf=sturz&fs=1',
  achte:'Achte darauf, ob jeder anders daliegt, die Beine am Boden sind, Verletzte atmen, sich krümmen und die Wunde halten und Tote ganz still sind.',dann:'Nach dem Kampf startet „Neuer Kampf“ den nächsten.'},
 {id:'aufstehen',titel:'Aufstehen',schritte:['FS14'],seite:'pruefen/kampf.html',frage:'kampf=sturz&fs=1',
  achte:'Achte darauf, ob jeder passend zu seiner Lage hochkommt, das Gewicht sichtbar über die Füße geht, Anfänger ihre Waffe suchen und Veteranen abrollen.',dann:'Nach dem Kampf startet „Neuer Kampf“ den nächsten.'},
 {id:'schwerter',titel:'Neue Schwertschläge',schritte:['FS20'],frei:'Diesen Punkt hast du am 24.12. schon freigegeben. Du kannst ihn hier noch einmal ansehen.',seite:'pruefen/kampf.html',frage:'kampf=schwert&fs=1',
  achte:'Achte darauf, ob Hieb, Stich und Drehschlag Kraft haben, flüssig ineinander übergehen und die Klinge trifft.',dann:'Gladius mit Schild und Langschwert ohne Schild. Mit „Zoom“ kommst du näher heran.'},
 {id:'zweihaender',titel:'Neues Zweihandschwert',schritte:['FS22'],seite:'pruefen/kampf.html',frage:'kampf=zweihand&fs=1',
  achte:'Achte darauf, ob die Klinge in großen Bögen kommt, der ganze Mann mitdreht und beide Hände immer am Griff bleiben.',dann:'Zwei gegen zwei. Wer danebenhaut, wird mitgerissen, Könner lassen die Klinge weiterlaufen. Mit „Zoom“ kommst du näher heran.'},
 {id:'aexte',titel:'Neue Axtschläge',schritte:['FS23'],seite:'pruefen/kampf.html',frage:'kampf=axt&fs=1',
  achte:'Achte darauf, ob der schwere Axtkopf erst ganz zum Schluss umschlägt, tief einschlägt und mit einem Ruck wieder herauskommt.',dann:'Axt mit Rundschild und Doppelaxt. Trifft einer den Schild, hakt er sich manchmal am Rand ein. Mit „Zoom“ kommst du näher heran.'},
 {id:'speere',titel:'Neue Speerstöße',schritte:['FS25'],seite:'pruefen/kampf.html',frage:'kampf=speer&fs=1',
  achte:'Achte darauf, ob der Schaft beim Stich durch die vordere Hand gleitet, die Spitze sofort zurückkommt und mit Schild über den Rand gestochen wird.',dann:'Speer mit Schild und Dreizack mit beiden Händen. Mit „Zoom“ kommst du näher heran.'},
 {id:'hellebarde',titel:'Neue Hellebarde',schritte:['FS26'],seite:'pruefen/kampf.html',frage:'kampf=hellebarde&fs=1',
  achte:'Achte darauf, ob die Hände am Schaft wandern, das Eisen in großen Bögen kommt und der Haken nach dem Bein glaubhaft zieht.',dann:'Zwei gegen zwei, alle mit Hellebarde. Der Haken kommt nur, wenn ein Hieb ein Bein trifft, notfalls „Neuer Kampf“. Mit „Zoom“ kommst du näher heran.'},
 {id:'wucht',titel:'Neue Schläge mit Streitkolben und Hammer',schritte:['FS24'],seite:'pruefen/kampf.html',frage:'kampf=wucht&fs=1',
  achte:'Achte darauf, ob er weit ausholt, der Schlag den anderen zusammendrückt und die Waffe danach zurückprallt. Beim Hammer: beide Hände, erst der Schritt, dann der Schlag.',dann:'Streitkolben mit Rundschild und Hammer mit beiden Händen. Mit „Zoom“ kommst du näher heran.'},
 {id:'schuetzen',titel:'Bogen und Armbrust',schritte:['FS28'],seite:'pruefen/kampf.html',frage:'kampf=schuetzen&fs=1',
  achte:'Achte darauf, ob der Schütze den Pfeil über die Schulter holt, mit dem Rücken zieht und nach dem Schuss kurz nachschaut, und ob der Armbruster mit dem Fuß im Bügel spannt.',dann:'Zwei gegen zwei, Bogen und Armbrust. Mit „Zoom“ kommst du näher heran.'},
 {id:'werfen',titel:'Werfen: Wurfspeer, Wurfaxt, Netz',schritte:['FS29'],seite:'pruefen/kampf.html',frage:'kampf=werfen&fs=1',
  achte:'Achte darauf, ob er anläuft, der Arm peitscht und die Hand danach leer ist, ob das Netz über dem Kopf kreist und ob der Gefangene glaubhaft zappelt.',dann:'Drei gegen drei: Wurfspeer, Netz und Wurfaxt. Geworfen wird vor allem am Anfang, danach „Zoom“ für den Gefangenen.'},
 {id:'parade',titel:'Klinge an Klinge und Ausweichen',schritte:['FS30'],seite:'pruefen/kampf.html',frage:'kampf=parade&fs=1',
  achte:'Achte darauf, ob sich die Waffen beim Blocken wirklich berühren, ob das Kräftemessen Gewicht hat und ob sie glaubhaft abtauchen, sich wegdrehen und zurückspringen.',dann:'Langschwert und Speer ohne Schilde, zwei gegen zwei. Mit „Zoom“ kommst du näher heran.'},
 {id:'schilde',titel:'Neue Schilde',schritte:['FS27'],seite:'pruefen/kampf.html',frage:'kampf=schild&fs=1',
  achte:'Achte darauf, ob ein geblockter Schlag Schild, Arm und Schulter sichtbar zurückdrückt, ob sie sich hinter dem Schild klein machen und ob der Schildstoß Gewicht hat.',dann:'Alle fünf Schilde sind dabei, drei gegen drei. Mit „Zoom“ kommst du näher heran.'},
 {id:'wunden',titel:'Getroffen von Waffen',schritte:['FS31'],seite:'pruefen/kampf.html',frage:'kampf=wunden&fs=1',
  achte:'Achte darauf, ob Schnitt, Stich und Wucht verschieden wirken: wegdrehen, über der Klinge zusammenklappen, zurücktaumeln, den Arm hängen lassen, im Knie einknicken.',dann:'Drei gegen drei mit Klingen, Speer, Kolben und Hammer. Wer eine Hand frei hat, greift bei schweren Wunden hin. Mit „Zoom“ kommst du näher heran.'},
 {id:'abstechen',titel:'Abstechen und letzter Stoß',schritte:['FS32'],seite:'pruefen/kampf.html',frage:'kampf=abstechen&fs=1',
  achte:'Achte darauf, wie er über dem Liegenden steht: Zögert er oder sticht er kalt zu, steht der Fuß richtig auf dem Körper, zieht er die Waffe mit Mühe heraus und macht er sie danach sauber?',dann:'Dafür muss einer am Boden liegen, notfalls „Neuer Kampf“. Am Kampfende kommt das Urteil. Mit „Zoom“ kommst du näher heran.'},
 {id:'faeuste',titel:'Deckung und Kopfschlag',schritte:['FS5'],frei:'Diesen Punkt hast du am 24.12. schon freigegeben. Du kannst ihn hier noch einmal ansehen.',seite:'pruefen/kampf.html',frage:'kampf=faust&fs=1',
  achte:'Achte darauf, ob die Fäuste in der Deckung federn und die gerade Faust mit Gewicht ins Ziel geht und sofort zurückkommt.',dann:'Mit „Zoom“ kommst du näher heran.'},
 {id:'faust-haken',titel:'Haken und Schwinger',schritte:['FS6'],seite:'pruefen/kampf.html',frage:'kampf=faust&fs=1',
  achte:'Achte darauf, ob der Haken kurz aus der Hüfte kommt, der Schwinger das ganze Gewicht mitnimmt und der Mann nachstolpert, wenn er danebenschlägt.',dann:'Danebenschlagen kommt seltener vor, notfalls „Neuer Kampf“. Mit „Zoom“ kommst du näher heran.'},
 {id:'faust-tief',titel:'Brustschlag, Aufwärtshaken, Tritt',schritte:['FS7'],seite:'pruefen/kampf.html',frage:'kampf=faust&fs=1',
  achte:'Achte darauf, ob er vor dem Brustschlag und dem Aufwärtshaken wirklich abtaucht, der Haken von unten ans Kinn geht und beim Tritt die Hüfte nachschiebt.',dann:'Aufwärtshaken und Tritte kommen seltener als Brustschläge, notfalls „Neuer Kampf“. Mit „Zoom“ kommst du näher heran.'},
 {id:'getroffen',titel:'Der Getroffene im Faustkampf',schritte:['FS8'],frei:'Hier wartet nichts auf dich, das Prügeln ist seit FS10 im Spiel eingeschaltet. Sag aber gern, was dich stört.',seite:'pruefen/kampf.html',frage:'kampf=faust&fs=1',
  achte:'Achte auf den, der getroffen wird: Fliegt der Kopf je nach Schlag anders, klappt er bei Körpertreffern zusammen, und taumelt er glaubhaft?',dann:'Mit „Zoom“ kommst du näher heran, mit „Neuer Kampf“ siehst du andere Kämpfer.'},
 {id:'waffen',titel:'Alle Waffen, jetzt im Spiel',schritte:['FS21','FS33'],seite:'pruefen/kampf.html',frage:'kampf=wunden',
  achte:'Achte darauf, ob jede Waffe die Stelle trifft, an der die Wunde entsteht, ob nichts durch etwas hindurchgeht und ob in der Nahaufnahme die kleinen Figuren im selben Augenblick zuschlagen.',dann:'So sieht es jetzt in jedem Kampf mit Waffen aus. Auf dem Handy bitte auch auf Ruckeln achten.'},
 {id:'pruegeln',titel:'Prügeln, jetzt im Spiel',schritte:['FS10'],seite:'pruefen/kampf.html',frage:'kampf=faust',
  achte:'Achte darauf, ob jede Faust wirklich ankommt, ob der Schritt auf den Gegner zu natürlich aussieht und ob die Schläge ineinander übergehen.',dann:'So sieht es jetzt in jedem Kampf ohne Waffe aus. Auf dem Handy bitte auch auf Ruckeln achten.'},
 {id:'ausdruck',titel:'Ausdruck, jetzt im Spiel',schritte:['FS40'],seite:'pruefen/kampf.html',frage:'kampf=kameraden',
  achte:'Achte darauf, ob Drohen, Angst und Jubel zum Kampf passen, nie zu oft kommen und nie mehr als zwei zugleich groß aufspielen. Am Ende jubelt einer, die Kameraden feiern miteinander.',dann:'So sieht es jetzt in jedem Kampf aus. Gib auch einmal mitten im Kampf auf: Einer ergibt sich, die anderen lassen den Kopf hängen.'},
 {id:'fallen-gehen',titel:'Fallen und Gehen, jetzt im Spiel',schritte:['FS15','FS19'],seite:'pruefen/kampf.html',frage:'kampf=sturz',
  achte:'Achte darauf, ob Gehen, Laufen, Schlagen, Hinfallen, Liegen und Aufstehen ohne Ruck ineinander übergehen und ob jeder schwer fällt und gut aufsteht.',dann:'So sieht es jetzt in jedem Kampf aus. Die Schläge mit Waffen sind noch die alten. Auf dem Handy bitte auch auf Ruckeln achten, am besten in einem großen Kampf.'},
 {id:'mut',titel:'Selbstsicher und ängstlich',schritte:['FS34'],halt:'Darauf warten Drohen, Jubeln, Aufgeben und Trösten (FS35 bis FS39).',seite:'pruefen/kampf.html',frage:'kampf=mut&fs=1',
  achte:'Achte darauf, ob du sofort siehst, wer Angst hat und wer sich sicher ist, und ob es umkippt, wenn sich das Blatt wendet.',dann:'Blau sind Neulinge, Rot ist stärker. Mit „Zoom“ kommst du näher heran.'},
 {id:'kameraden',titel:'Kameraden und Verlierer',schritte:['FS39'],seite:'pruefen/kampf.html',frage:'kampf=kameraden&fs=1',
  achte:'Achte nach dem letzten Schlag auf die Sieger: Klopfen sie sich auf die Schulter, stützen sie den Verletzten, knien sie beim eigenen Toten, und liegt der Arm richtig auf dem anderen?',dann:'Das gibt es nur, wenn zwei nah beieinander stehen, notfalls „Neuer Kampf“. Brichst du ab und gibst auf, siehst du den Verlierer mit hängendem Kopf.'},
 {id:'angst',titel:'Angst, Aufgeben, Flucht',schritte:['FS38'],seite:'pruefen/kampf.html',frage:'kampf=mut&fs=1&angst=alle',
  achte:'Blau hat Angst. Achte auf die abwehrende Hand, das Kleinmachen und Stolpern beim Zurückweichen. Brich danach den Kampf ab und gib auf: Lassen sie die Waffen fallen, heben die Hände, fallen auf die Knie und flehen?',dann:'Verlierst du den Kampf, streckt der Liegende beim Urteil den Arm um Gnade hoch. Mit „Zoom“ kommst du näher heran.'},
 {id:'drohen',titel:'Sich bedrohen',schritte:['FS35'],seite:'pruefen/kampf.html',frage:'kampf=drohen&fs=1&droh=alle',
  achte:'Achte darauf, ob du jede Geste sofort verstehst, ob sie bei einem Schlag glatt abbricht und ob der andere passend antwortet.',dann:'Hier drohen sie in jeder Pause, damit du viele siehst. Im Spiel sind es etwa zwei bis fünf je Kampf. Mit „Zoom“ kommst du näher heran.'},
 {id:'kampfschritt',titel:'Gehen und Kampfschritt',schritte:['FS16','FS17'],seite:'pruefen/kampf.html',frage:'kampf=schritt&fs=1',
  achte:'Achte nah am Gegner auf die Füße: kleine Gleitschritte, zur Seite wirklich zur Seite, rückwärts tastet der Fuß, dazu ab und zu ein angetäuschter Schlag und je Waffe eine eigene Haltung.',dann:'Im Kampf sind es oft kurze Stücke, darum mit „Zoom“ nah herangehen. „Neuer Kampf“ bringt andere Kämpfer.'},
 {id:'gangarten',titel:'Gangarten nach Mann und Lage',schritte:['FS18','FS52'],seite:'pruefen/kampf.html',frage:'kampf=gang&fs=1',
  achte:'Achte gleich am Anfang beim Aufeinanderzugehen darauf, ob du den Dicken, den Müden, den Blutenden, den trippelnden Anfänger und den ruhigen Veteranen am Gang erkennst, und ob beim Stehen jeder atmet.',dann:'Mit „Zoom“ kommst du näher heran. „Neuer Kampf“ stellt dieselben sechs mit anderen Gesichtern auf.'},
 {id:'jubel-wahl',titel:'Wer jubelt wie, Arena',schritte:['JB7'],seite:'pruefen/kampf.html',frage:'kampf=sieger',
  achte:'Achte darauf, ob drei Sieger drei verschiedene Dinge tun, ob die Kamera nah bei ihnen bleibt und vor dem Urteil ruhig zurückfährt, und ob nie zweimal hintereinander dasselbe kommt.',dann:'So ist es jetzt im Spiel eingeschaltet. Jeder Gladiator hat zwei Lieblingsjubel, Veteranen nicken eher, Verletzte bleiben leise. Antippen überspringt das Warten.'},
 {id:'jubel-wahl-box',titel:'Wer jubelt wie, Boxring',schritte:['JB7'],seite:'pruefen/kampf.html',frage:'kampf=box',
  achte:'Achte darauf, ob der Jubel zum Kampf passt: nach einem leichten Sieg eher Spott, nach einem knappen eher Aufatmen, und beim nächsten Kampf etwas anderes.',dann:'So ist es jetzt eingeschaltet. „Neuer Kampf“ bringt andere Boxer.'},
 {id:'jubel',titel:'Fünf neue Jubel, Arena',schritte:['JB1'],frei:'Das Muster hast du am 25.12. freigegeben. Du kannst es hier noch einmal ansehen.',seite:'pruefen/kampf.html',frage:'kampf=jubel&jb=1',
  achte:'Achte darauf, ob du die fünf auf den ersten Blick unterscheidest: auslachen und zeigen, Freudensprünge, Daumen über den Hals, alberner Tanz, auf die Knie und brüllen.',dann:'Blau gewinnt schnell. Mit „Neuer Kampf“ kommt der nächste Jubel dran. Antippen überspringt das Warten am Ende.'},
 {id:'jubel-box',titel:'Fünf neue Jubel, Boxring',schritte:['JB1'],frei:'Das Muster hast du am 25.12. freigegeben. Du kannst es hier noch einmal ansehen.',seite:'pruefen/kampf.html',frage:'kampf=box&jb=1',
  achte:'Achte bei denselben fünf Jubeln im Boxring darauf, ob sie auch mit Lederriemen gut aussehen und die Tafel erst danach kommt.',dann:'Auslachen und Drohen brauchen einen am Boden. Endet der Kampf nach Punkten, jubelt er anders.'},
 {id:'jubel-spott',titel:'Zwölf Arten Spott, Arena',schritte:['JB4'],seite:'pruefen/kampf.html',frage:'kampf=jubel&jb=1&jbreihe=spotten',
  achte:'Achte darauf, ob der Sieger neben dem Liegenden steht und nie in ihm, ob du jede Geste sofort verstehst und ob die Rufe komisch genug sind.',dann:'Mit „Neuer Kampf“ kommt die nächste Art dran. Stirbt der Gegner oder steht der Sieger zu ungünstig, zeigt er etwas anderes.'},
 {id:'jubel-spott-box',titel:'Zwölf Arten Spott, Boxring',schritte:['JB4'],seite:'pruefen/kampf.html',frage:'kampf=box&jb=1&jbreihe=spotten',
  achte:'Achte darauf, ob die zwölf Arten auch mit Lederriemen gut aussehen und die Sprechblase auf dem Handy lesbar ist.',dann:'Spott braucht einen am Boden. Endet der Kampf nach Punkten, jubelt er anders.'},
 {id:'jubel-springen',titel:'Springen und Akrobatik, Arena',schritte:['JB2'],seite:'pruefen/kampf.html',frage:'kampf=jubel&jb=1&jbreihe=springen',
  achte:'Achte beim Radschlag, beim Salto und beim Rutschen auf den Knien darauf, ob es nach echter Schwerkraft aussieht und Waffe und Schild richtig liegen.',dann:'Blau gewinnt schnell. Mit „Neuer Kampf“ kommt der nächste Sprung dran.'},
 {id:'jubel-springen-box',titel:'Springen und Akrobatik, Boxring',schritte:['JB2'],seite:'pruefen/kampf.html',frage:'kampf=box&jb=1&jbreihe=springen',
  achte:'Achte darauf, ob der Sieger im Ring bleibt und die Sprünge auch mit Lederriemen gut aussehen.',dann:'Mit „Neuer Kampf“ kommt der nächste Sprung dran.'},
 {id:'tanzen',titel:'Neun neue Tänze, Arena',schritte:['JB3'],seite:'pruefen/kampf.html',frage:'kampf=jubel&jb=1&jbreihe=tanzen',
  achte:'Achte darauf, ob du jeden Tanz erkennst und ob die Füße im Takt sind: Hüftschwung, Stampftanz, Kasatschok, Ententanz, Rückwärtsgleiten, Waffe als Partnerin, Schulterwackeln, im Kreis um den Liegenden, Ritt auf dem Esel.',dann:'Blau gewinnt schnell. Mit „Neuer Kampf“ kommt der nächste Tanz dran. Antippen überspringt das Warten am Ende.'},
 {id:'tanzen-box',titel:'Neun neue Tänze, Boxring',schritte:['JB3'],seite:'pruefen/kampf.html',frage:'kampf=box&jb=1&jbreihe=tanzen&jbstufe=1',
  achte:'Achte im Boxring darauf, ob der Tölpel sichtbar aus dem Takt kommt und stolpert, denn hier tanzt jeder wie Stufe 1.',dann:'Mit „Neuer Kampf“ kommt der nächste Tanz dran. Der Kreis braucht einen am Boden.'},
 {id:'jubel-angeben',titel:'Angeben und Publikum, Arena',schritte:['JB5'],seite:'pruefen/kampf.html',frage:'kampf=jubel&jb=1&jbreihe=angeben',
  achte:'Achte darauf, ob du jede der vierzehn Posen sofort verstehst, ob die hochgeworfene Waffe echt fällt und gefangen wird und ob die leisen (Nicken, Gruß, Schweiß, Aufstützen, Verletzter) auch wirklich leise sind.',dann:'Blau gewinnt schnell. Mit „Neuer Kampf“ kommt die nächste Pose dran. Antippen überspringt das Warten am Ende.'},
 {id:'jubel-angeben-box',titel:'Angeben und Publikum, Boxring',schritte:['JB5'],seite:'pruefen/kampf.html',frage:'kampf=box&jb=1&jbreihe=angeben&jbstufe=2',
  achte:'Achte im Boxring auf das Lehnen an den Seilen, die Ehrenrunde und die Münze, denn hier ist jeder ein Anfänger und lässt sie fallen.',dann:'Mit „Neuer Kampf“ kommt die nächste Pose dran.'},
 {id:'jubel-kurz',titel:'Kurzer Jubel mitten im Kampf, Arena',schritte:['JB6'],seite:'pruefen/kampf.html',frage:'kampf=kurz&jb=1&jbkurz=oft',
  achte:'Achte nach einem starken Treffer oder wenn einer stürzt auf den, der getroffen hat: Reißt er kurz die Waffe hoch, schreit, hüpft oder winkt ab, und ist er sofort wieder im Kampf, wenn ein Schlag kommt?',dann:'Hier kommt es öfter als im Spiel. Mit „Zoom“ näher herangehen, es dauert unter einer Sekunde.'},
 {id:'jubel-kurz-box',titel:'Kurzer Jubel mitten im Kampf, Boxring',schritte:['JB6'],seite:'pruefen/kampf.html',frage:'kampf=box&jb=1&jbkurz=oft',
  achte:'Achte auf den Augenblick nach dem Niederschlag: Erst reißt er kurz die Faust hoch oder hüpft, danach kommt der große Jubel.',dann:'Im Ring folgt Schlag auf Schlag, darum sieht man es fast nur beim Niederschlag. Endet der Kampf nach Punkten, kommt es selten vor.'},
 {id:'boxszenen',titel:'Boxkampf: Einmarsch, Auszählen, Ecke',schritte:['FS43'],halt:'Darauf wartet das Ablösen der alten Boxbilder (FS44).',seite:'pruefen/kampf.html',frage:'kampf=box',
  achte:'Achte auf den Weg durch die Seile, das Anstarren, den Ringrichter beim Zählen, die beiden Männer in den Ecken und ob am Ende der Arm des Siegers hochgeht.',dann:'Nicht jeder versucht aufzustehen, und in die Seile fliegt nur, wer schwer getroffen wird. „Neuer Kampf“ bringt andere Männer und andere Enden.'},
 {id:'boxkampf',titel:'Boxkampf im Ring',schritte:['FS42'],halt:'Darauf wartet das Ablösen der alten Boxbilder (FS44).',seite:'pruefen/kampf.html',frage:'kampf=box',
  achte:'Achte darauf, ob jeder Schlag ankommt, ob Block, Ducken und Zurückweichen zum Schlag passen, ob die Lederriemen gefallen und ob die Seile richtig vor und hinter den Boxern liegen.',dann:'Regeln und Gegner sind die vom alten Boxkampf. „Neuer Kampf“ bringt andere Männer und andere Grade.'},
 {id:'boxring',titel:'Boxring',schritte:['FS41'],frei:'Diesen Punkt hast du am 24.12. schon freigegeben. Du kannst ihn hier noch einmal ansehen.',seite:'pruefen/kampf.html',frage:'kampf=ring&fs=1',
  achte:'Schau, ob die Seile vor und hinter den Boxern richtig liegen und dir Ring, Ecken und Publikum gefallen.',dann:'Den echten Boxkampf darin zeigt der Punkt „Boxkampf im Ring“.'}
]},
{name:'Neues Spiel',punkte:[
 {id:'hauptmenue',titel:'Hauptmenü',schritte:['HM6a','HM6b1','HM6b2','HM6c','HM6d'],stand:'leer',
  achte:'Lass das Menü zwei Minuten laufen und achte auf Lieder, Leute, Kamera und darauf, dass niemand mehr zittert oder hängen bleibt.',dann:'Einmal auf den Platz tippen, dann kommt der Ton.',los:function(H,W,D){return H.da('#hmMenu [data-m=neu]',60)}},
 {id:'neuesspiel',titel:'Neues Spiel bis zum ersten Kampf',schritte:['VB4','VB6','VB7','VB8','VB9'],stand:'leer',
  achte:'Spiel vom Lanista über den Film bis zum ersten Kampf und achte darauf, ob du immer weißt, was als Nächstes kommt.',dann:'Such dir einen Lanista aus. Drehen, schließen und wieder laden ist erlaubt.',selbst:'„New game“ antippen und einen Platz wählen.',
  los:function(H){return H.tipp('#hmMenu [data-m=neu]',60).then(function(){return H.tipp('[data-s="1"]',20)}).then(function(){return H.tipp('[data-x="1"]',20)})}},
 {id:'tutorials',titel:'Erklärungen an jedem Gebäude',schritte:['SL10','SL11','SL12','SL13','SL14','SL15','SL16','SL17','SL18'],stand:'tag',
  achte:'Tipp nacheinander Gebäude an: Es soll immer nur eine Erklärung kommen, gut lesbar und beim zweiten Mal keine mehr.',dann:'Fang mit der Schmiede oben an, dann Bogner, Keller, Beastrium, Medicus, Hühnerfrau und Tor.',vor:ohneTutorials,
  los:function(H){return H.ort('forge')}}
]},
{name:'Kämpfe und Arenen',punkte:[
 {id:'ziele',titel:'Kleine Ziele',schritte:['S6'],stand:'tag',
  achte:'Tipp nacheinander auf alle drei Zettel und achte darauf, ob jeder dich dorthin bringt, wo du ihn erfüllen kannst, und ob dir die Sprüche gefallen.',dann:'Die Zettel hängen ganz oben an der Missionstafel. Ein früher Spielstand hat das meiste schon still erledigt; ganz neu siehst du sie nach der Führung in einem neuen Spiel.',selbst:'Missionstafel links neben dem Tor antippen.',
  vor:ohneTutorials,los:function(H,W){return H.bis(function(){return W.L4ZIELE&&W.L4ZIELE.stand()&&W.L4MISSION}).then(function(){W.L4.fokus('mission-board',1);W.L4MISSION.tafel()})}},
 {id:'buecher',titel:'Lügenbücher',schritte:['I16b'],stand:'tag',
  achte:'Lass ein Buch schreiben und achte darauf, ob du vorher verstehst, was es bewirkt, und ob dir die Titel und Sprüche gefallen.',dann:'Danach tippst du ein paar Leute dieser Stadt an: Etwa jeder Zweite zitiert das Buch.',selbst:'In einer Stadt „Deal with it“, dann „Have a book written“.',
  los:function(H,W){W.L4MISSION.go('visit-town');return H.tipp('#leuteInhalt [data-l="dwi"]',90).then(function(){return H.tipp('#leuteDwi [data-v="buch"]',60)}).then(function(){return H.da('#buPanel [data-bu]',30)})}},
 {id:'stadtruf',titel:'Dein Ruf in den Städten',schritte:['D1'],stand:'tag',
  achte:'Bestich in dieser Stadt jemanden über „Deal with it“ und achte darauf, ob das Wort und die Gründe auf der Stadtkarte zu dem passen, was du getan hast.',dann:'Fenster schließen, dann die Stadt auf der Weltkarte antippen: „Your name here“. Auf der neuen Weltkarte zeigt „Colours“, dann „Your name“ alle Städte, die dich kennen.',selbst:'Auf der Weltkarte eine Stadt antippen.',
  los:function(H,W){W.L4MISSION.go('visit-town');return H.da('#leuteInhalt [data-l="dwi"]',90)}},
 {id:'arenen',titel:'Fremde Arenen und Hausregeln',schritte:['AP8b','AP10','AP12'],stand:'tag',
  achte:'Wähl Mann und Arena und achte darauf, ob du Hausregel, Chance und Preis sofort verstehst.',dann:'„All“ zeigt alle Arenen. Ein Bote mit einer Herausforderung kommt erst nach einigen Spieltagen.',selbst:'Tor antippen, dann „Away Fixture“.',
  los:function(H,W){W.L4MISSION.go('foreign-arena');return H.da('#awF .haupt',60)}},
 {id:'kampf-kaufen',titel:'Kampf kaufen',schritte:['P3'],stand:'tag',
  achte:'Tipp oben rechts auf „Bribe“ und achte darauf, ob du Preis und Chance sofort verstehst und ob dir die drei Angebote gefallen.',dann:'Bei ungeprüften Leuten kennt niemand die Chance, dann gibt es auch kein Angebot. Bezahlt wird erst beim Losschicken.',selbst:'Tor antippen, dann „Away Fixture“, dann „Bribe“.',
  los:function(H,W){W.L4MISSION.go('foreign-arena');return H.da('#awF .best:not([hidden])',60)}},
 {id:'turnier',titel:'Turniere',schritte:['TR3','TR4','TR5','TR6','NG7'],stand:'tag',
  achte:'Schau dir das Schild und die Anmeldung an und achte darauf, ob Gegner, Preis und Gefahr klar und fair wirken.',dann:'Das Turnier ist in zwei Spieltagen. Du kannst dich gleich anmelden.',selbst:'Das Schild am Tor antippen.',
  los:function(H,W){return H.bis(function(){return W.AT3ARENATURNIERUI},60).then(function(){return H.w(1200)}).then(function(){W.AT3ARENATURNIERUI.auf();return H.da('#trF',30)})}},
 {id:'rennen',titel:'Neues Rennen',schritte:['RN4','RN5','RN6','RN7','RN8','RN9','RN10','RN11','RN12'],seite:'pruefen/kampf.html',frage:'kampf=rennen',
  achte:'Sechs gegen sechs: Achte auf rutschende Füße, Waffen, die durch den Körper gehen, und darauf, ob es flüssig bleibt.',dann:'Mit „Zoom“ kommst du näher heran.'},
 {id:'sand',titel:'Sand in der Arena',schritte:['KP8'],seite:'pruefen/kampf.html',frage:'kampf=sand',
  achte:'Schau, ob der Sand mit seinen Spuren und Wellen echt aussieht und die Kämpfer gut zu erkennen bleiben.',dann:'„Neuer Kampf“ zeigt der Reihe nach drei verschiedene Arenen.'},
 {id:'kampfkarten',titel:'Kampfkarten in der Landschaft',schritte:['KF6','KF7','KF8','KF9','KF10','KF11','KF12','KF13','KF14','KF15','KF16','KF17','KF18','KF19b','KF20'],seite:'wegplatz-probe.html',
  achte:'Sieh dir Kämpfe in mehreren Landschaften an und achte darauf, ob jede Karte eigen wirkt und du die Kämpfer gut siehst.',dann:'Nach dem Kampf wählst du eine andere Stelle und Tageszeit und tippst auf „Echten Kampf ansehen“.',los:function(H,W,D){return H.bis(function(){return/Bildkern/.test(D.getElementById('aus').textContent)},60).then(function(){return H.tipp('#ansehen',60)}).then(function(){return H.bis(function(){return D.querySelector('#at3Kampffenster')},60)})}}
]},
{name:'Überfall und Nachtarbeit',punkte:[
 {id:'raetsel',titel:'Rätsel der Bosse',schritte:['BO5'],seite:'raetsel-probe.html',achte:'Löse von jeder Art ein Rätsel und achte darauf, ob du ohne Erklärung verstehst, was zu tun ist.',dann:'Sechs Arten stehen zur Wahl. „Neu“ macht ein neues Rätsel.',los:function(H,W,D){return H.bis(function(){return/Bereit/.test(D.getElementById('aus').textContent)},60).then(function(){return H.tipp('#arten button',20)})}},
 {id:'betriebe',titel:'Überfall auf Betriebe',schritte:['RZ9','RZ17','RZ18','RZ19','RZ20','RZ21','RZ22','RZ23','RZ25','RZ28','RZ29','RZ30','RZ31','RZ32','RZ33','RZ34','RZ35','RZ36','RZ37','RZ38','RZ39'],seite:'betriebplatz-probe.html',
  achte:'Blättere durch die 28 Betriebe und achte darauf, ob jeder Ort sofort zu erkennen ist und die Witze sitzen.',dann:'„Nächster Betrieb“ blättert weiter, „Kampf“ startet einen Überfall.'},
 {id:'wachen',titel:'Bewachung und Siegchance beim Überfall',schritte:['RZ40','NG9','NG6'],stand:'tag',
  achte:'Such dir ein Ziel aus und achte darauf, ob Wachen, Totenköpfe und Siegchance zusammenpassen.',dann:'Tipp ein Ziel an und schau durchs Fernrohr.',selbst:'Tor antippen, dann „Raid an Outpost“.',
  los:function(H,W){W.L4MISSION.go('raid-outpost');return H.w(4000)}},
 {id:'hinterhalt',titel:'Hinterhalt an der Straße',schritte:['WL10','WL11','WL12','WL13'],stand:'tag',
  achte:'Leg eine Bande an eine Straße und achte darauf, ob Auswahl und Weg dorthin verständlich sind.',dann:'Tipp eine Straße an.',selbst:'Tor antippen, dann „Set an Ambush“.',
  los:function(H,W){W.L4MISSION.go('set-ambush');return H.w(4000)}},
 {id:'nacht',titel:'Nachtarbeit im Haus',schritte:['NA9b','NA12','NA13','NA14','NA14b','NA18a','NA18b','NA18c','NA18d'],seite:'nachthaus-probe.html',
  achte:'Spiel einen Einbruch und achte darauf, ob du Gehör, Uhr und Chancen verstehst und ob es spannend ist.',dann:'„Automatik“ zeigt eine Nacht ohne dein Zutun.',selbst:'Haus und Trupp wählen, dann starten.',
  los:function(H,W,D){return H.tipp('#los',60)}}
]},
{name:'Gladiatoren und Waffen',punkte:[
 {id:'maenner',titel:'Gladiatormenüs',schritte:['GM1','GM2','GM3','GM4','GM5','GM6','GM7','GM8','GM9'],stand:'tag',
  achte:'Öffne einen Mann, blättere durch seine Seiten und achte darauf, ob du alles findest und jeder Knopf gut zu treffen ist.',dann:'Tipp einen Mann an. „Numerius“ regelt, was von selbst passiert.',selbst:'☰, dann „The Men“.',
  los:function(H,W){return H.bis(function(){return W.AT3MEN&&W.AT3MEN.da()},60).then(function(){W.AT3MEN.auf()})}},
 {id:'waffenbuch',titel:'Neue Waffen und besondere Stücke',schritte:['NG5','NG6','NG8','WS10'],stand:'tag',
  achte:'Blättere durch das Waffenbuch und achte darauf, ob Namen, Bilder und Seltenheit gefallen und gut lesbar sind.',dann:'Tipp ein Stück an.',selbst:'Waffenkammer unter Tage, Buch auf dem Pult.',
  los:function(H,W){return H.unten('waffenkammer').then(function(){return H.bis(function(){return W.AT3WAFFENLISTE&&W.AT3WAFFENLISTE.bereit()},60)}).then(function(){return H.w(900)}).then(function(){W.AT3WAFFENLISTE.buch()})}},
 {id:'guertel',titel:'Gürtel',schritte:['GU3','GU4','GU5','GU6','GU7','GU8','GU9','GU10'],stand:'tag',
  achte:'Leg einem Mann einen Gürtel an und achte darauf, ob du ihn an der Figur siehst und die Werte verstehst.',dann:'Unter „Gear“ steht der Gürtel als eigenes Feld.',selbst:'☰, „The Men“, einen Mann antippen, „Gear“.',
  los:function(H,W,D){return H.bis(function(){return W.AT3MANN&&W.AT3MEN&&W.AT3MEN.da()},60).then(function(){W.AT3MANN.auf(+Object.keys(W.AT3SPIEL.glad.per)[0]);return H.tipp('#gm [data-gm=seite][data-w=gear]',30)}).then(function(){return H.bis(function(){return[].filter.call(D.querySelectorAll('#gm button'),function(b){return b.textContent.trim()==='Belt'&&b.getClientRects().length})[0]},30)}).then(function(b){b.click()})}}
]},
{name:'Rund um den Ludus',punkte:[
 {id:'kerker',titel:'Gefängnis der Bosse',schritte:['BG1','BG2','BG4','BG5b','BG5c','BG6','BG7','BG8','BG9','BG10'],stand:'tag',
  achte:'Besuch die Zellen, rede mit einem Boss und achte darauf, ob die Sprüche passen und nichts zu klein ist.',dann:'Tipp eine Zelle an. Einen Boss kannst du zu den Barden an den Pfahl schicken.',selbst:'Unter Tage, „The Dungeon“.',los:function(H){return H.unten('kerker')}},
 {id:'medicus',titel:'Krankenhaus',schritte:['KH11'],stand:'tag',achte:'Geh durch die Stockwerke und achte darauf, ob Betten, Behandlung und Preise klar sind und es flüssig läuft.',vor:function(d){(d.spiel.l4u||(d.spiel.l4u={}))['kh-intro']=[['s',10,0,0]]},dann:'Die Knöpfe unten führen in die anderen Stockwerke.',selbst:'Medicus antippen.',los:function(H){return H.unten('krankenhaus')}},
 {id:'markt',titel:'Markt vor dem Tor',schritte:['MF1','MV10','ML6','ML7'],stand:'tag',
  achte:'Wisch und zoome über den Markt und achte darauf, ob es flüssig bleibt und Händler, Maler und Kunden echt wirken.',dann:'Tipp Stände, Staffeleien und Karren an.',los:function(H){return H.blick(860,1700,.6)}},
 {id:'karten',titel:'Karten statt Kästen',schritte:['VB3','VB3a','VB3b','VB3c'],stand:'tag',achte:'Tipp Stände, Gebäude und Leute an und achte darauf, ob jede Karte gut lesbar ist und mit einem Tipp wieder zugeht.',dann:'Im ☰ kommst du auf die Weltkarte, auch dort öffnen sich Karten.',los:function(H,W){return H.ort('market-stall',1)}},
 {id:'diebe',titel:'Taschendiebe und Fundbüro',schritte:['TD5','TD6','TD8'],stand:'tag',
  achte:'Sieh den beiden Dieben fünf Minuten zu und achte darauf, ob Griff, Flucht und Versteck gut zu erkennen sind.',dann:'Tipp das Fundbüro an, um ihre Anweisung zu ändern.',los:function(H){return H.blick(700,1680,1)}},
 {id:'ludus',titel:'Gebäude bei Tag und Nacht',schritte:['GB14'],stand:'nacht',achte:'Schau dir den Hof bei Nacht an und achte auf Lichter, Schilder und Bewegung an den Gebäuden.',dann:'Die Zeit läuft weiter bis zum Morgen. Im ☰ kannst du sie schneller stellen.',los:function(H){return H.blick(800,900,.55)}},
 {id:'bericht',titel:'Missionstafel und kleine Menüfehler',schritte:[],stand:'tag',achte:'Öffne Tafel und Tagesbericht und achte darauf, ob Namen und Bilder vollständig sind.',dann:'Der nächste Tagesbericht kommt um Mitternacht.',los:function(H,W){return H.ort('mission-board').then(function(){W.L4MISSION.tafel('mission-board')})}}
]},
{name:'Tiere',punkte:[
 {id:'huehner',titel:'Hühnerbuch',schritte:['CE6','CE6a','CE6b1','CE6b2','CE6c','CE7'],stand:'tag',achte:'Blättere durch die Hähne und achte darauf, ob Bilder und Fakten gefallen und gut lesbar sind.',dann:'Oben wechselst du zu den anderen Tieren.',selbst:'Tafel vor dem Beastrium antippen, Reiter „The Coop“.',
  los:function(H,W){return H.bis(function(){return W.L4ALBUM},60).then(function(){W.L4ALBUM.auf({});return H.tipp('[data-ce4=klasse][data-id=hahn]',40)})}},
 {id:'training',titel:'Tiertraining in der Sandgrube',schritte:['BT2','BT3','BT4','BT5','BT6','BT7','BT8'],stand:'tag',achte:'Schau einem Übungskampf zu und achte darauf, ob Placida, Tiere und Tafel gut zu erkennen sind.',dann:'„Watch“ zeigt den Kampf groß.',selbst:'Beastrium, dann das Tor am Ende des unteren Gangs.',los:function(H){return H.unten('tiergrube')}},
 {id:'tierfang',titel:'Tiere suchen und fangen',schritte:['TF11','TF13'],stand:'tag',achte:'Schick einen Suchtrupp los und achte darauf, ob der Anfang jetzt leicht genug und die Auswahl klar ist.',dann:'Fang mit Hunden oder Wölfen an. Achtung: Im echten neuen Spiel ist die Suche gerade gesperrt („No kennels yet“), der Fehler ist gemeldet. In dieser Probe geht sie.',selbst:'Tor antippen, dann „Search the Wilds“.',los:function(H,W){return H.bis(function(){return W.AT3SPIEL.glad.zwinger},40).then(function(){W.L4MISSION.go('search-wilds');return H.w(4000)})},
  // Fund 24.12.2026: Auf der festen Startkarte findet zgPlatz (gladiatoren.js) keinen Platz für den Zwinger (zg null, zgv 10), „Search the Wilds“ sagt dort „No kennels yet“. In der Probe steht er darum fest neben dem Startplatz
  vor:function(d){var a=d.kern.gla;if(!a.zg)a.zg=[a.sx-10,a.sy+1]}},
 {id:'hunde',titel:'Neue Hunderassen',schritte:['HD3','HD4','HD5','HD6','HD7','HD8','HD9','HD10'],stand:'tag',achte:'Blättere durch die Hunde und achte darauf, ob du jede Rasse erkennst und sie schön aussieht.',dann:'Neu sind Pyrenäenhund bis Bergamasco, 32 Rassen.',selbst:'Tafel vor dem Beastrium antippen, Hunde.',los:function(H,W){return H.bis(function(){return W.L4ALBUM},60).then(function(){W.L4ALBUM.auf({});return H.tipp('[data-ce4=klasse][data-id=hund]',40)})}},
 {id:'stiere',titel:'Stiere im Kampf',schritte:['ST20b','ST20c'],seite:'../stier-kampf.html',achte:'Achte beim Aufspießen und Umrennen darauf, ob Mann und Stier richtig vor- und hintereinander liegen.',dann:'Rasse und Form wählst du über dem Bild, dann „Neuer Kampf“.',los:function(H,W,D){return H.tipp('#go',60).then(function(){return H.w(500)}).then(function(){var c=D.querySelector('canvas');if(c)c.scrollIntoView({block:'start'})})}}
]},
{name:'Die Barden',punkte:[
 {id:'lieder',titel:'Neue Lieder anhören',schritte:['BD17','BD18','BD18b','BD21','BD25a','BD27'],seite:'barde/probe.html',achte:'Hör in die neuen Lieder hinein und schreib auf, welche zu laut, zu leise oder nicht lustig sind.',dann:'Neu sind Shantys, Tierlieder, Mönche, Dudelsack und Maultrommel, Hip-Hop und der Rübenprophet.',
  los:function(H,W,D){return H.bis(function(){return D.getElementById('seefahrt')},60).then(function(e){return H.w(800).then(function(){e.scrollIntoView();W.scrollBy(0,-70)})})}},
 {id:'barden',titel:'Barden im Spiel',schritte:['BD7','BD9','BD14','BD25b','BD25c','BD26'],stand:'tag',achte:'Lass sie eine Weile nebenbei spielen und achte darauf, ob etwas nervt, sich wiederholt oder ruckelt.',dann:'Tipp die Barden an und schalt „Voice“ im ☰ ein.',los:function(H,W){return H.ort('bard-pot',1.6)}},
 {id:'kellerband',titel:'Kellerband: Gravius Stoker',schritte:['KM2a'],halt:'Die nächsten drei Musiker (KM2b bis KM2d) werden erst nach deiner Freigabe gebaut.',seite:'ludus/unten/keller-band-probe.html',achte:'Schau dir alles der Reihe nach an und achte darauf, ob er neben Silvius besteht und ob eine Marotte langweilt.',dann:'Einzelne Folgen und den schwarzen Umriss wählst du unter dem Bild.',los:function(H,W){return H.bis(function(){return W.KMP&&W.KMP.bereit},60)}}
]},
{name:'Welt',punkte:[
 {id:'staedte',titel:'Große Städte auf der Karte',schritte:['SD5b','SD6','SD7','SD9'],stand:'tag',achte:'Achte darauf, wie lange die Stadt zum Zeichnen braucht, ob etwas leer bleibt und ob das Wischen flüssig ist.',dann:'Tipp ein Haus an, dann „Show home“ oder „Show work“.',
  los:function(H,W){return H.welt().then(function(){W.AT3SPIEL.karte().geh(177396.5,128339.5,0);return H.w(3000)})}},
 {id:'himmel',titel:'Himmel hinter dem Globus',schritte:['HI5'],stand:'nacht',frage:'gk=1',achte:'Bleib eine Weile auf dem Globus und achte darauf, ob Kometen und Sternbilder schön und witzig sind.',dann:'Erscheinungen kommen selten, warte ein paar Minuten.',
  los:function(H,W){return H.welt().then(function(){return H.tipp('[data-f=welt]',60)}).then(function(){return H.w(2500)})}}
]}
];
// Am 25.12.2026 hat Thomas alles bis dahin Gebaute pauschal freigegeben. Kommt bei einem dieser Punkte etwas Neues dazu, das er ansehen soll: Kennung hier streichen und „halt“ oder „achte“ anpassen.
var FREI2512='blasen weltkarte crispin berta pell wim nella corvo harl gorb sturzarten liegen aexte speere schilde faust-haken faust-tief pruegeln mut kampfschritt boxkampf hauptmenue neuesspiel tutorials ziele buecher arenen kampf-kaufen turnier rennen sand kampfkarten raetsel betriebe wachen hinterhalt nacht maenner waffenbuch guertel kerker medicus markt karten diebe ludus bericht huehner training tierfang hunde stiere lieder barden staedte himmel'.split(' ');
G.forEach(function(g){g.punkte.forEach(function(e){if(FREI2512.indexOf(e.id)>=0){delete e.halt;e.frei='Am 25.12. freigegeben. Du kannst es hier noch einmal ansehen.'}})});
var L=[];G.forEach(function(g){g.punkte.forEach(function(e){e.gruppe=g.name;L.push(e)})});
// Wartet, aber ohne etwas zum Anfassen: Entscheidungen auf Papier. Stehen nur als Hinweis unten auf der Seite
var PAPIER=[{schritte:[],text:'Stürze: Soll jeder vom Schlag weg fallen? Dann gehen Kämpfe anders aus als bisher (FS11).'}];
var P={GRUPPEN:G,L:L,PAPIER:PAPIER,finde:function(id){return L.filter(function(e){return e.id===id})[0]}};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else window.AT3PRUEFPUNKTE=P;
})();
