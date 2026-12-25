'use strict';
// WAS DIE DATEI TUT: Fehlermeldungen auf Englisch. Innere Meldungen (throw new Error('… fehlt')) sind für die Programmierung deutsch; zeigt das Spiel eine davon an, geht sie
// vorher durch AT3KLAR(text): bekannte Wendungen werden übersetzt, der Rest wird durch einen englischen Satz ersetzt, Dateinamen bleiben stehen. Der volle Wortlaut steht in der Konsole.
// Englische Meldungen und Kennungen bleiben, wie sie sind. Geladen in index.html und kampffenster.html; Prüfung: tests/at3-nur-englisch.cjs. Rechnet nur, wenn etwas schiefging.
(function(G){
// ganze Wendungen, längste zuerst
var W={'Kampfkern beendet':'the fight clerk went home','Kampfkern ausgefallen':'the fight clerk collapsed','konnte nicht geladen werden':'refused to load','ist nicht geladen':'is not loaded','nicht geladen':'not loaded','nicht gefunden':'not found','antwortet nicht':'does not answer','unbekanntes Format':'unknown format','unbekannte Frage':'unknown question',
 'kein Platz':'no room','kein Bild':'no picture','kein Kampf':'no fight','kein Ort':'no town','kein Park':'no park','kein Gast':'no guest','kein Blatt':'no picture sheet','keine Welt':'no world','keine Person':'nobody there','keine Hunde':'no dogs',
 'fehlen':'are missing','fehlt':'is missing','unvollständig':'incomplete','unlesbar':'unreadable','veraltet':'out of date','Welt':'world','Weg':'roads','Karren':'carts','Personen':'people','Reisen':'travels','Kampf':'fight','Karte':'map','Bild':'picture','Texte':'texts','Zeit':'time'};
var RE=new RegExp('(^|[^A-Za-zÄÖÜäöüß])('+Object.keys(W).sort(function(a,b){return b.length-a.length}).join('|')+')(?![A-Za-zÄÖÜäöüß])','g');
var DE=/[äöüÄÖÜß„]|(^|[^A-Za-z])(der|das|den|dem|des|und|oder|ist|sind|nicht|kein|keine|mit|ohne|ein|eine|auf|aus|bei|nach|von|vom|zum|zur|im|wird|noch|schon|nur|erst|zu|unbekannt\w*|falsch\w*|leer|braucht|passt|steht|gibt|hat|gerade|erlaubt|doppelt|ausgefallen|beendet|abgebrochen|Kennung|Fehler|Datei|Daten|Auftrag|Gruppe|Abbruch|Stelle|Rolle|fuhren|Kampfkern|Kernseite|Siedlungsart|Baustil|Biom)(?![A-Za-z])/i;
var ERSATZ='the rest of the note is in Germanic, and the clerk who could read it was eaten';
function klar(t){t=String(t==null?'':t&&t.message||t);var a=t.replace(RE,function(x,v,w){return v+W[w]});
 if(DE.test(a)){var d=(t.match(/[\w\-\/]+\.(?:js|json|webp|png|mp3)\b/g)||[]).slice(0,2).join(', ');a=(d?d+': ':'')+ERSATZ}
 if(a!==t&&G.console&&G.console.info)G.console.info('AT3KLAR:',t);return a}
klar.WORTE=W;klar.ERSATZ=ERSATZ;klar.deutsch=function(t){return DE.test(t)};
G.AT3KLAR=klar;if(typeof module!=='undefined'&&module.exports)module.exports=klar;
})(typeof window!=='undefined'?window:globalThis);
