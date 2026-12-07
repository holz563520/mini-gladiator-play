// WAS DIE DATEI TUT: Menü „Welt & Bau“ des AT3-Master-Editors (wird erst beim Öffnen geladen). M1: nur Gliederung, Inhalt kommt mit G4, G5.
// W1a: Knopf „Weltansicht“ lädt kernstart.js, at3-64.js und menue/weltansicht.js erst beim Antippen (Welt aus Seed: Erde, Region, Kartenstücke, seit W1b mit Orten, Straßen, Häfen und Seewegen, Messung).
AT3ED.menue('welt',function(el){
 el.innerHTML='<p>Noch keine Stadt. Aber schon eine ganze Erde, auf der man eine hinstellen und wieder abbrennen kann.</p>'+
  '<p><button class="knopf" id="wAnsicht">Weltansicht<small>Welt aus Seed · Erde, Region, Kartenstücke · Biome, Höhe, Flüsse · Orte, Straßen, Häfen, Seewege · Messung</small></button></p>'+
  '<p><button class="knopf" id="wRegeln">Gebäuderegeln<small>Attraktion, Bude, Betriebsgebäude · Fläche, Tor, Theke, Tür · Lieferzugang, Ausbau · Probefläche (N12ca)</small></button></p>'+
  '<p><button class="knopf" id="wWege">Wegklassen und Path sense<small>Ring, Nebenweg, Warteschleife, Dienstweg · Anlegeregeln · Prüfer mit Musterplänen (N12c2)</small></button></p>'+
  '<p><button class="knopf" id="wGrundriss">Parkgrundriss und Standortsuche<small>Ring, Buden außen, Attraktion mit Schleife, Dienstweg · Lagen und Ausrichtungen vergleichen · Alternativen bei Platzmangel (N12d)</small></button></p>'+
  '<p><button class="knopf" id="wMasterplan">Masterplan in Ausbaustufen<small>First Loop bis Grand Circuit · Bereiche und Korridore je Stufe · Erfolgsprüfung, erst grün dann die nächste Stufe (N12d2)</small></button></p>'+
  (/[?&]last=0/.test(location.search)?'':'<p><button class="knopf" id="wLast">Besucher-Lasttest<small>Pixeltest ohne Originalgrafik · Riesenpark aus Grand-Circuit-Parks · 500 bis 50.000 Besucher per Regler · Bilder/s, Zeichen- und Rechenzeit</small></button></p>')+
  (/[?&]n12e0=0/.test(location.search)?'':'<p><button class="knopf" id="wLastOrig">Lasttest mit Originalgrafik<small>Öffnet das Spiel ohne Spielstand mit dem Riesenpark in der echten Kartenansicht · echte Wege, Gebäude, Zoomstufen · Besucherfiguren folgen (N12e0b)</small></button>'+
   ' Park <select id="wLastK"><option value="2">2 × 2</option><option value="3" selected>3 × 3</option><option value="4">4 × 4</option><option value="6">6 × 6</option><option value="8">8 × 8</option></select></p>')+
  '<p><button class="knopf" id="wErfindungen">Erfindungen<small>Was der Baumeister-Erfinder freischaltet · Voraussetzung, Probelauf, Reihenfolge · Prüfer (N12f3)</small></button></p>'+
  '<p><button class="knopf" id="wBaumeister">Baumeister-Erfinder<small>Figur, Vorstellung, Sprüche je Anlass und Stimme · Datenprüfer (N12f2a)</small></button></p>'+
  '<p><button class="knopf" id="wApotheker">Apotheker<small>Lucretius Mendax: Figur, Vorstellung, Sprüche je Anlass · Spracheditor · Datenprüfer (N15f)</small></button></p>'+
  '<ul><li>Geländeprobe <span class="leise">(G4)</span></li><li>Bauvorschau, Raumhülle, Kollision <span class="leise">(G5)</span></li></ul>'+
  '<div id="wInhalt"></div>';
 el.querySelector('#wAnsicht').onclick=function(){var z=el.querySelector('#wInhalt');z.innerHTML='<p class="leise">Die Erde wird geknetet … der Ton ist noch feucht.</p>';
  AT3ED.lade('welt','kernstart.js').then(function(){return AT3ED.lade('welt','at3-64.js')}).then(function(){return AT3ED.lade('welt','menue/weltansicht.js')})
   .then(function(){return AT3_WELTANSICHT.aufbauen(z)}).catch(function(e){z.innerHTML='<p class="witz">Welt verlegt: '+String(e.message).replace(/</g,'&lt;')+'</p>'})};
 // N12ca: Gebäuderegeln (gebaeuderegeln.js und die beiden Datentafeln erst beim Antippen)
 el.querySelector('#wRegeln').onclick=function(){var z=el.querySelector('#wInhalt');z.innerHTML='<p class="leise">Der Bauaufseher sucht seine Regeln … sie lagen unter dem Bier.</p>';
  AT3ED.lade('welt','menue/gebaeuderegeln.js').then(function(){return AT3_GEBAEUDEREGELN.aufbauen(z)}).catch(function(e){z.innerHTML='<p class="witz">Regeln verlegt: '+String(e.message).replace(/</g,'&lt;')+'</p>'})};
 // N12c2a: Wegklassen und Path sense (pfadsinn.js und daten/wegklassen.json erst beim Antippen)
 el.querySelector('#wWege').onclick=function(){var z=el.querySelector('#wInhalt');z.innerHTML='<p class="leise">Der Baumeister rollt seine Wegpläne aus … der Erfinder hat darauf gegessen.</p>';
  AT3ED.lade('welt','menue/pfadsinn.js').then(function(){return AT3_PFADSINN.aufbauen(z)}).catch(function(e){z.innerHTML='<p class="witz">Wegpläne verlegt: '+String(e.message).replace(/</g,'&lt;')+'</p>'})};
 // N12d: Parkgrundriss und Standortsuche (parkgrundriss.js mit Regeln, Path sense und Datentafeln erst beim Antippen)
 el.querySelector('#wGrundriss').onclick=function(){var z=el.querySelector('#wInhalt');z.innerHTML='<p class="leise">Der Baumeister schreitet das Gelände ab … der Erfinder zählt die Schritte falsch.</p>';
  AT3ED.lade('welt','menue/parkgrundriss.js').then(function(){return AT3_PARKGRUNDRISS.aufbauen(z)}).catch(function(e){z.innerHTML='<p class="witz">Grundriss verlegt: '+String(e.message).replace(/</g,'&lt;')+'</p>'})};
 // Lasttest Besucher (Rückmeldung N12d2a): besucherlast.js im eigenen Kern, Menü erst beim Antippen; Notausschalter ?last=0
 var wl=el.querySelector('#wLast');if(wl)wl.onclick=function(){var z=el.querySelector('#wInhalt');z.innerHTML='<p class="leise">Der Baumeister lädt Besucher ein … alle.</p>';
  AT3ED.lade('welt','menue/besucherlast.js').then(function(){return AT3_BESUCHERLAST.aufbauen(z)}).catch(function(e){z.innerHTML='<p class="witz">Lasttest abgesagt: '+String(e.message).replace(/</g,'&lt;')+'</p>'})};
 // N12e0a: Lasttest mit Originalgrafik = das Spiel selbst mit ?nosave&lasttest=K (Riesenpark aus lastpark.js im Weltkern), in einem neuen Tab; Notausschalter ?n12e0=0
 var wo=el.querySelector('#wLastOrig');if(wo)wo.onclick=function(){var k=+el.querySelector('#wLastK').value||3;window.open('index.html?nosave&lasttest='+k,'_blank')};
 // N12d2a: Masterplan in Ausbaustufen (masterplan.js mit Standortsuche und Datentafeln erst beim Antippen)
 el.querySelector('#wMasterplan').onclick=function(){var z=el.querySelector('#wInhalt');z.innerHTML='<p class="leise">Der Baumeister zeichnet vier Stufen … der Erfinder radiert die erste weg.</p>';
  AT3ED.lade('welt','menue/masterplan.js').then(function(){return AT3_MASTERPLAN.aufbauen(z)}).catch(function(e){z.innerHTML='<p class="witz">Masterplan verlegt: '+String(e.message).replace(/</g,'&lt;')+'</p>'})};
 // N12f3: Erfindungen (erfindungen.js und die beiden Datentafeln erst beim Antippen)
 el.querySelector('#wErfindungen').onclick=function(){var z=el.querySelector('#wInhalt');z.innerHTML='<p class="leise">Der Erfinder sucht seine Liste … sie lag unter einem Freiwilligen.</p>';
  AT3ED.lade('welt','menue/erfindungen.js').then(function(){return AT3_ERFINDUNGEN.aufbauen(z)}).catch(function(e){z.innerHTML='<p class="witz">Erfindungen verlegt: '+String(e.message).replace(/</g,'&lt;')+'</p>'})};
 // N12f2a: Baumeister-Erfinder (baumeister.js, Daten und Texte erst beim Antippen)
 el.querySelector('#wBaumeister').onclick=function(){var z=el.querySelector('#wInhalt');z.innerHTML='<p class="leise">Der Baumeister sucht seine Pläne … der Erfinder hat sie als Fidibus benutzt.</p>';
  AT3ED.lade('welt','menue/baumeister.js').then(function(){return AT3_BAUMEISTER_MENUE.aufbauen(z)}).catch(function(e){z.innerHTML='<p class="witz">Baumeister verlegt: '+String(e.message).replace(/</g,'&lt;')+'</p>'})};
 // N15f: Apotheker (apotheker.js mit baumeister.js, Daten und Texte erst beim Antippen)
 var wa=el.querySelector('#wApotheker');if(wa)wa.onclick=function(){var z=el.querySelector('#wInhalt');z.innerHTML='<p class="leise">Der Apotheker sucht seine Etiketten … die meisten sind abgekratzt.</p>';
  AT3ED.lade('welt','menue/apotheker.js').then(function(){return AT3_APOTHEKER_MENUE.aufbauen(z)}).catch(function(e){z.innerHTML='<p class="witz">Apotheker verlegt: '+String(e.message).replace(/</g,'&lt;')+'</p>'})};
});
