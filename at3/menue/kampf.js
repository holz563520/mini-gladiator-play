// WAS DIE DATEI TUT: Menü „Kampf“ des AT3-Master-Editors (wird erst beim Öffnen geladen). M8: vorhandene Kampf-Editoren und -Labore aus 1.0, unverändert verlinkt.
// G9d1: Knopf „Probekampf ansehen“ lädt kampfanschluss.js und menue/kampfprobe.js erst beim Antippen; der Kampf läuft im Kampffenster (kampffenster.html, 1.0 abgeschottet).
// B3a (Bären): Gruppe „Tiere“ verlinkt Bären-Kampf-Editor und Bären-Editor (eigene Seiten, wie die alten Labore).
// KS1 (Könnensstufen): Könnensstufen-Editor in der Gruppe „Bewegung und Treffer“.
// KA1 (Katzen): Katzen-Editor in derselben Gruppe.
// KA3a (Katzen): Katzen-Kampf-Editor in derselben Gruppe.
// ST1 (Stiere und Ochsen): Stier-Editor in derselben Gruppe.
// G9b: Knopf „Kampf-Labor (AT3)“ lädt kampfanschluss.js und menue/kampflabor.js erst beim Antippen; gerechnet wird im Kampfkern (kampfkern.js).
AT3ED.menue('kampf',function(el){
 el.innerHTML='<p>Die Kampfmechanik aus Arena Theory 1.0 zieht hier ein. Blut wird mitgeliefert.</p>'+
  '<p><a class="knopf" href="kampf3d-editor.html" target="_blank" rel="noopener" style="display:inline-block;text-decoration:none">⚔ Kampfeditor 3D<small>Neuester 3D-Stand · Trupps mit Typ, Anzahl, Können, Rüstung · bis 100 gegen 100</small></a></p>'+
  '<p><a class="knopf" href="kampfeditor.html" target="_blank" rel="noopener" style="display:inline-block;text-decoration:none">⚔ Kampfeditor<small>Aufstellung, Waffen, Arena, Kino · ansehen oder 100-mal rechnen</small></a></p>'+
  '<p><button class="knopf" id="kLabor">Kampf-Labor (AT3)<small>Mensch, Hund, Löwe · Seed · Kampf rechnen · Nochmal gleich · Ladezeit</small></button> '+
  '<button class="knopf" id="kProbe">Probekampf ansehen<small>Kampffenster · 1.0 unverändert · gewürfelt wie am Sklavenmarkt · 1–5 je Team</small></button></p><div id="kInhalt"></div>'+
  '<p class="leise">Alte Labore aus 1.0, unverändert. Öffnen sich in einem neuen Tab, der Editor bleibt offen.</p>';
 el.querySelector('#kLabor').onclick=function(){var z=el.querySelector('#kInhalt');z.innerHTML='<p class="leise">Der Sand wird geharkt … die Reste vom letzten Mal liegen noch drin.</p>';
  AT3ED.lade('kampf','kampfanschluss.js').then(function(){return AT3ED.lade('kampf','menue/kampflabor.js')})
   .then(function(){return AT3_KAMPFLABOR.aufbauen(z)}).catch(function(e){z.innerHTML='<p class="witz">Labor eingestürzt: '+String(e.message).replace(/</g,'&lt;')+'</p>'})};
 el.querySelector('#kProbe').onclick=function(){var z=el.querySelector('#kInhalt');z.innerHTML='<p class="leise">Der Sand wird geharkt …</p>';
  AT3ED.lade('kampf','kampfanschluss.js').then(function(){return AT3ED.lade('kampf','menue/kampfprobe.js')})
   .then(function(){return AT3_KAMPFPROBE.aufbauen(z)}).catch(function(e){z.innerHTML='<p class="witz">Probe eingestürzt: '+String(e.message).replace(/</g,'&lt;')+'</p>'})};
 AT3ED.liste(el,[
  {titel:'Bewegung und Treffer',seiten:[
   ['block-editor.html','Block-Editor','Blocken und Paraden im echten 1-gegen-1-Kampf'],
   ['gang-editor.html','Gang-Editor','Gangarten mit echten Figuren'],
   ['koennen-editor.html','Könnensstufen-Editor','Hieb in 10 Könnensstufen mit Varianten und Abweichungen: alle Stufen im Vergleich, zwei groß, echter Kampf mit Nahaufnahmen im Gleichlauf (KS1)'],
   ['koennen-messung.html','Könnensstufen-Messung','KS0: feste Kämpfe 10/20/50 je Seite, Feld, nah und mit Nahaufnahmen; Figurenzeit, Bildzeit, langsame Bilder, Speicher; auch fürs Handy (Ergebnis kopieren)'],
   ['sturz-editor.html','Sturz-Editor','Stürze und Umfallen'],
   ['todes-editor.html','Todes-Editor','Wie gestorben wird, im echten Arenakampf'],
   ['at3/buehne-probe.html','Bühnen-Probe (Theater)','Vorstellungen im Theater des Parks hintereinander, jede Wiederholung in anderer Fassung: Hinrichtung mit fliegendem Kopf, Tragödie, Komödie, Blut und faules Obst (N12i2b)'],
   ['netz-editor.html','Wurfnetz-Editor','Netzwerfer gegen Mensch, Hund oder Löwe']]},
  {titel:'Tiere',seiten:[
   ['stier-editor.html','Stiere und Ochsen (Testdatei)','20 Rassen als Stier und Ochse: Körper, Hörner, Kampf- und Zugwerte, Bewegung, Stall und Pferch, Laute, Messung'],
   ['katze-editor.html','Katzen-Editor','Löwen, Tiger und alle Raubkatzen: Sorten, Körper, Haltungen, Messung (Testdatei KA1)'],
   ['at3/wegplatz-probe.html','Wegelagerer: Karte und Kampf','Links die echte Weltkarte, rechts das Kartenstück fürs Versteck. „Echten Kampf ansehen“ zeigt den Überfall auf der Kampfkarte mit Weg (KF19b): 25 echte Straßenstellen (alle Gelände, Kurve, Kreuzung, Brücken, Furt, Ufer), Tag, Abend, Nacht, Sperrkreise, dazu der echte Überfall mit Karren und Ochsen, ansehen oder nur Ergebnis (WL1, WL7)'],
   ['at3/innenraum-probe.html','Innenräume bei Nacht (Nachtarbeit)','Alle sieben Häuser zum Durchgehen, 15 Raumarten in drei Güten, Baustil Marble; vier Gehörstufen, echte Schläfer, Kerzen, Truhen, derselbe Raum als Kampffeld (NA3, NA6)'],
   ['at3/nachtbuch-probe.html','Das Buch Night Work (Nachtarbeit)','Ziel für die Nacht wählen: vier Reiter, Zielblatt für alle sieben Häuser, Leute, die große Zahl, wer drinnen entscheidet, Losschicken, alle Absagen (NA8)'],
   ['at3/nachthaus-probe.html','Im Haus (Nachtarbeit)','Eine ganze Nacht spielen: Haus, Trupp und Können wählen, Gehör des Hauses, Uhr, Knöpfe mit Prozentzahl, Schloss nah, Schattenriss, Truhen, Flucht; Neuladen geht in jedem Raum (NA10)'],
   ['at3/fangplatz-probe.html','Kampfkarten draußen (Tierfang)','Alle 18 Schauplätze in der neuen Größe 2080 × 1440 (KF0): 13 Gelände und fünf Stadtplätze bei Tag, Abend und Nacht, mit echten Kämpfern, Tieren, Sperrkreisen und der ganzen Karte zum Verschieben; dazu die alte Größe zum Vergleich'],
   ['at3/nachtkampf-probe.html','Nachtkampf (Nachtarbeit)','Alle, die wach sind, im selben Zimmer: Hausleute im Nachthemd mit Bratpfanne und Kerzenständer, Run for it mit Prozentzahl, danach die Gasse mit der Stadtwache; ansehen oder nur Ergebnis (NA11)'],
   ['at3/raubwahl-probe.html','Ziel, Trupp und Karren (Raubzug)','Liste Plunder mit allen 28 Betrieben, dann Trupp und Karren mit Vorschlag; dazu keine Leute, kein Karren, Raubzug läuft schon, Späher (RZ4)'],
   ['at3/betriebplatz-probe.html','Kampfbilder der Betriebe (Raubzug)','Alle 28 Betriebe draußen mit Beutehaufen in drei Füllständen, Wachposten je Bewachung und Karrenplatz, jedes Gelände, Tag, Abend, Nacht; zehn gegen zehn, Sperrkreise, ganze Karte, Aufladen auf demselben Bild (RZ2)'],
   ['at3/raubfernrohr-probe.html','Fernrohr am Betrieb (Raubzug)','Der Trupp im Gebüsch zählt Wachen, Arbeiter und Ware: alle 28 Betriebe mit echten Gegnern, vier Bewachungen, Berüchtigte, Tag und Nacht, 1 bis 10 Mann (RZ3)'],
   ['at3/raubkampf-probe.html','Kampf am Betrieb (Raubzug)','Der Kampf auf dem Kampfbild des Betriebs, ansehen oder nur Ergebnis mit gleichem Ausgang: alle 28 Betriebe, vier Bewachungen, Berüchtigte, 1 bis 10 Mann; ohne Wachen rennen die Arbeiter, und einer holt seinen Hut (RZ5)'],
   ['at3/raubladen-probe.html','Aufladen nach dem Raub (Raubzug)','Haufen antippen oder halten, der Karren füllt sich: alle 28 Betriebe mit ihrer Ware, ein oder zwei Karren, Zieher oder Ochse, Waffen, Tiere, jedes Gelände (RZ6)'],
   ['at3/fernrohr-probe.html','Fernrohr des Suchtrupps (Tierfang)','Anschleichen, Blick durchs Fernrohr, Tierbuch des Rabies und drei Knöpfe: alle 53 Arten, Rudel, 1 bis 10 Mann, jedes Gelände (TF4a)'],
   ['at3/loewe-probe.html','Löwen-Probekampf (AT3)','Gladiatoren gegen Löwen im Kampffenster von AT3: Löwe als neue Katze, zum Vergleich der aus 1.0 (L3b1)'],
   ['loewe-editor.html','Löwen-Editor','Löwe aus 1.0: Gliedmaße abreißen im Kampf mit Nahaufnahme im Gleichlauf, Galerie aller Glieder (L2)'],
   ['katze-kampf.html','Katzen-Kampf-Editor','Raubkatzen gegen Menschen: Ansprung, Prankenhieb, Würgebiss, Mähne als Schutz (Testversion KA3a)'],
   ['stier-kampf.html','Stier-Kampf-Editor','Stiere und Ochsen gegen Menschen: Ziel fassen, Anlauf, Umrammen, Streifen, Verfehlen, Wand, Nachsetzen (Testversion ST3a1)'],
   ['baer-kampf.html','Bären-Kampf-Editor','Bären gegen Menschen, Hunde und andere Bären (Testversion B3a)'],
   ['baer-editor.html','Bären-Editor','Sorten, Körper, Bewegung, Messung']]},
  {titel:'Schädelbruch',seiten:[
   ['schaedelbruch-test.html','Schädelbruch-Testeditor','Animation je Waffe'],
   ['schaedelbruch-kampf-test.html','Schädelbruch-Kampftest','2 gegen 1'],
   ['schaedelbruch-varianten.html','Schädelbruch-Varianten','Entwürfe je Waffe']]},
  {titel:'Kino, Labor und Messung',seiten:[
   ['kino-editor.html','Kino-Editor','Kamerafahrten und Szenen'],
   ['kampf-labor.html','Kampf-Labor','Teams gegeneinander, Kampfparameter, Verteilungen'],
   ['grafik-benchmark.html','Grafik-Benchmark','Hängt der Kampf an der Grafik oder an der Rechnung?']]}
 ]);
 el.insertAdjacentHTML('beforeend','<ul><li>Arena im Spiel (Aufstellung, Gegner, Termin) <span class="leise">(G9d2)</span></li></ul>');
});
