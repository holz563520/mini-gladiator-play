// WAS DIE DATEI TUT: Spielfeld 4.0: Grom Ironeye, der feste Schmied (Thomas 15.12.2026). Er gehört von Anfang an zum Ludus: kein Einstellen, kein Gold, nichts im Spielstand.
// Antippen: Er legt die Arbeit kurz weg, die Karte zeigt seine sprechende Großaufnahme (nahaufnahme.js, gezeichnet im Kampfkern mit dem 1.0-Gesicht) und einen Spruch, nie zweimal
// hintereinander denselben. Großaufnahme antippen oder „Say that again“ = neuer Spruch. Das Schmiedegebäude daneben öffnet wie bisher seine eigene Karte.
// Figur auf dem Feld: schmiede.js mit grom-schmied.png (tools/at3-grom-bogen.cjs). Aussehen nur in dist/grom.js. Eigener Zufall, nur Darstellung.
// Leistung: je Bild nichts; die Großaufnahme lädt erst beim ersten Antippen, höchstens eine, stoppt mit der Karte. Notausschalter ?grom=0 (alter Schmied ohne Namen).
(function(root){
'use strict';
var L4=root.L4;if(!L4||!L4.schmiede||!L4.schmiede.grom)return;
var D=root.document,SKRIPT=D&&D.currentScript&&D.currentScript.src||'',V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var TX={name:'Grom Ironeye',sub:'Master Smith. Came with the building.',mehr:'Anything else?',zeilen:[
 'Go on, stare. The bear did too.',
 'The eye? Forged it myself. Only rusts when I cry. So, never.',
 'The teeth are gold. The old ones are still in the arena.',
 'No, it doesn’t hurt. You hurt.',
 'The bear kept my left ear. He doesn’t listen to me either.',
 'Shaving costs me half. The bear did the rest.',
 'The Medicus wanted to stitch it. I had staples left.',
 'I’ll turn a blind eye. I only have the one for it.',
 'When I smile, the Lanista counts my teeth.',
 'My last apprentice found the eye funny. He was young. He stayed that way.',
 'In winter the eye freezes. Then I hit it with the hammer. I could do yours too.',
 'A secret? Hot iron smells like bear. That’s why I love this job.',
 'Stand on my left. I can’t see you there. Better for both of us.',
 'Others wear their scars with pride. I wear mine with staples. Holds better.']};
var ESC=function(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var LETZT=-1;try{LETZT=+(root.localStorage.getItem('at3-grom')||-1)}catch(e){}
function spruch(){var n=TX.zeilen.length,i=Math.floor(Math.random()*(LETZT>=0&&LETZT<n?n-1:n));if(LETZT>=0&&LETZT<n&&i>=LETZT)i++;LETZT=i;try{root.localStorage.setItem('at3-grom',String(i))}catch(e){}return TX.zeilen[i]}
function kartEl(){return D&&D.querySelector('#ludus4 .l4karte')}
var offen=function(){var k=kartEl();return!!(k&&!k.hidden&&k.dataset.id==='grom')};
var NL=null;function nahLaden(){if(root.AT3NAH)return Promise.resolve(root.AT3NAH);return NL||(NL=new Promise(function(ok,nein){var s=D.createElement('script');s.src=SKRIPT.replace(/[^/?#]*([?#].*)?$/,'')+'../nahaufnahme.js'+(V?'?v='+V:'');
  s.onload=function(){root.AT3NAH?ok(root.AT3NAH):nein(new Error('nahaufnahme.js'))};s.onerror=function(){NL=null;nein(new Error('nahaufnahme.js'))};D.head.appendChild(s)}))}
// Quelle der Bilder: Kampfkern des Spiels; die Probeseite der Werkzeuge hat keinen, dort bleibt der Schattenriss und der Satz ist trotzdem lesbar
var QUELLE=null;function quelle(){if(QUELLE)return QUELLE;var S=root.AT3SPIEL,A=S&&(S.anschluss||S.lf&&S.lf.anschluss);if(!A)return null;var v=S.lf&&S.lf.V||V;return function(w){return A().then(function(KA){return KA.nahbild(w,'',v)})}}
function stil(){if(D.getElementById('gromStil'))return;var s=D.createElement('style');s.id='gromStil';s.textContent='#ludus4 .l4karte .gromNah{display:block;width:100%;max-width:340px;margin:6px 0 4px;padding:0;border:2px solid #3b2a1e;background:#15110e;cursor:pointer}'+
 '#ludus4 .l4karte .gromNah canvas{display:block;width:100%;height:auto;image-rendering:pixelated}#ludus4 .l4karte .gromSatz{margin:4px 0 8px;min-height:2.6em;max-width:340px;font-style:italic}#ludus4 .l4karte .gromSatz .kommt{opacity:.35}';D.head.appendChild(s)}
var WACHT=0;function zu(){clearInterval(WACHT);WACHT=0;L4.schmiede.grom.halt(false);if(root.AT3NAH){var z=root.AT3NAH.zustand();if(z&&z.id==='grom')root.AT3NAH.stopp()}}
function rede(){var k=kartEl();if(!offen())return;var z=root.AT3NAH&&root.AT3NAH.zustand();if(z)root.AT3NAH.stopp();      // alte Rede erst beenden, sie schreibt sonst noch in den Satz
 var text=spruch(),p=k.querySelector('.gromSatz'),cv=k.querySelector('canvas');p.textContent='“'+text+'”';API.satz=text;
 var S=root.AT3SPIEL,q=quelle();if(S&&S.sprich)S.sprich(text);if(!q)return;
 nahLaden().then(function(N){if(!offen()||API.satz!==text)return;p.textContent='';
  N.zeige({cv:cv,satz:p,text:text,g:{id:'grom',grom:true},p:{zug:2},fehler:function(x){if(root.console)console.warn('Grom:',x);if(offen())p.textContent='“'+text+'”'},
   bild:function(w){var St=S&&S.stimme&&S.stimme(),L=St&&St.lage&&St.lage();if(L&&L.text===text)w.talk=L.mund;return q(w)}})}).catch(function(x){if(root.console)console.warn('Grom:',x)})}
function oeffne(){var k=kartEl();if(!k)return false;stil();k.innerHTML='<button class="l4zu" aria-label="Close">×</button><b>'+ESC(TX.name)+'</b><br><span class="leise">'+ESC(TX.sub)+'</span>'+
  '<button type="button" class="gromNah" aria-label="Talk to Grom"><canvas width="320" height="208"></canvas></button><p class="gromSatz" aria-live="polite"></p><button type="button" class="knopf klein gromMehr">'+ESC(TX.mehr)+'</button>';
 k.hidden=false;k.dataset.id='grom';k.querySelector('.gromNah').onclick=rede;k.querySelector('.gromMehr').onclick=rede;L4.schmiede.grom.halt(true);clearInterval(WACHT);WACHT=setInterval(function(){if(!offen())zu()},250);rede();return true}
L4.schmiede.grom.tippen=oeffne;
var API=root.L4GROM={TX:TX,oeffne:oeffne,spruch:spruch,satz:'',quelle:function(f){QUELLE=f}};
})(typeof self!=='undefined'?self:this);
