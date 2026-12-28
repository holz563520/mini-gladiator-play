// WAS DIE DATEI TUT: Spielfeld 4.0: Grom Ironeye, der feste Schmied (Thomas 15.12.2026). Er gehört von Anfang an zum Ludus: kein Einstellen, kein Gold, nichts im Spielstand.
// Antippen: Er legt die Arbeit kurz weg, die Karte zeigt seine sprechende Großaufnahme (nahaufnahme.js, gezeichnet im Kampfkern mit dem 1.0-Gesicht) und einen Spruch, nie zweimal
// hintereinander denselben. Großaufnahme antippen oder „Say that again“ = neuer Spruch. Das Schmiedegebäude daneben öffnet wie bisher seine eigene Karte.
// Figur auf dem Feld: schmiede.js mit grom-schmied.png (tools/at3-grom-bogen.cjs). Aussehen nur in dist/grom.js. Eigener Zufall, nur Darstellung.
// Rückblende (AUFTRAG.md Teil 2): Beim allerersten Antippen läuft einmal je Spielstand grom-intro.html als Vollbild (wie Grom sein Auge verlor), danach geht es in den Ludus zurück auf seine Karte.
// Dort zeigt „How did you lose the eye?“ sie wieder. Merker spiel.l4gi (spielstand.js rueckblende); der Rahmen lädt erst beim Start und wird danach entladen. Notausschalter ?gromintro=0.
// Leistung: je Bild nichts; die Großaufnahme lädt erst beim ersten Antippen, höchstens eine, stoppt mit der Karte. Notausschalter ?grom=0 (alter Schmied ohne Namen).
(function(root){
'use strict';
var L4=root.L4;if(!L4||!L4.schmiede||!L4.schmiede.grom)return;
var D=root.document,SKRIPT=D&&D.currentScript&&D.currentScript.src||'',V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var TX={name:'Grom Ironeye',sub:'Master Smith. Came with the building.',mehr:'Anything else?',auge:'How did you lose the eye?',zeilen:[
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
// ── Rückblende ──
// Der Film bringt sein eigenes Lied mit: läuft im Spiel gerade Musik (audio/video der Seite), schweigt sie so lange und läuft danach weiter
function musikPause(){var L=[];try{L=Array.prototype.filter.call(D.querySelectorAll('audio,video'),function(m){return!m.paused&&!m.ended&&!m.muted})}catch(e){}L.forEach(function(m){try{m.pause()}catch(e){}});return function(){L.forEach(function(m){try{var p=m.play();if(p&&p.catch)p.catch(function(){})}catch(e){}})}}
var FILM=null,FILMAUS=/[?&]gromintro=0\b/.test(root.location&&root.location.search||'');
function gesehen(v){var S=root.AT3SPIELSTAND;return S&&S.rueckblende?S.rueckblende(v):true}      // Probeseite der Werkzeuge ohne Spielstand: nie von selbst
function film(){if(FILM||FILMAUS)return Promise.resolve(false);return new Promise(function(ok){var h=D.createElement('div'),f=D.createElement('iframe'),vor=D.activeElement,musikWeiter=musikPause();
 h.id='gromFilm';h.style.cssText='position:fixed;inset:0;z-index:2147483000;background:#0b0706';f.title='Flashback: how Grom lost his eye';f.allow='autoplay';f.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;display:block';
 f.src=SKRIPT.replace(/[^/?#]*([?#].*)?$/,'')+'../grom-intro.html?v='+encodeURIComponent(V)+(/[?&]arm1=0(?![0-9])/.test(location.search)?'&arm1=0':'')+(/[?&]ok=0(?![0-9])/.test(location.search)?'&ok=0':'')+(/[?&]ok2=0(?![0-9])/.test(location.search)?'&ok2=0':'')+(/[?&]pk0d=0(?![0-9])/.test(location.search)?'&pk0d=0':'');
 function ende(da){if(!FILM)return;FILM=null;root.removeEventListener('message',hoer);try{f.src='about:blank'}catch(e){}h.remove();try{if(ton)ton.close()}catch(e){}musikWeiter();if(L4.ruhe)L4.ruhe(false);uhr(false);try{if(vor&&vor.focus)vor.focus({preventScroll:true})}catch(e){}ok(da)}
 function hoer(e){var d=e.data;if(e.source!==f.contentWindow||!d||!d.gi)return;if(d.art==='bereit')gesehen(true);else if(d.art==='ende'){gesehen(true);ende(true)}}
 f.onload=function(){try{if(!f.contentWindow.GI){if(root.console)console.warn('Grom: grom-intro.html');ende(false)}else f.contentWindow.focus()}catch(e){ende(false)}};
 var AC=root.AudioContext||root.webkitAudioContext,ton=null;try{ton=AC?new AC():null;if(ton&&ton.state==='suspended')ton.resume()}catch(e){}      // direkt im Antippen, sonst bleibt das Handy stumm
 FILM={rahmen:f,ende:ende,ton:ton};root.addEventListener('message',hoer);zu();var St=root.AT3SPIEL&&root.AT3SPIEL.stimme&&root.AT3SPIEL.stimme();if(St&&St.still)St.still();
 h.appendChild(f);D.body.appendChild(h);if(L4.ruhe)L4.ruhe(true);uhr(true)})}      // der Ludus ruht darunter, die Weltuhr steht wie beim Ansehen eines Kampfs
function uhr(halt){var S=root.AT3SPIEL;if(S&&S.uhrHalt)S.uhrHalt(halt)}
function antippen(){if(FILM)return true;if(FILMAUS||gesehen())return oeffne();film().then(oeffne);return true}
// Dasselbe Fingertippen, das die Karte öffnet, schickt danach noch einen Klick; er landet auf der neuen Karte und träfe dort Knöpfe. Darum zählen Klicks erst 400 ms nach dem Öffnen.
var SEIT=0;function nachklick(e){if(offen()&&Date.now()-SEIT<400){e.stopPropagation();e.preventDefault()}}
function oeffne(){var k=kartEl();if(!k)return false;stil();SEIT=Date.now();if(!k.gromNachklick){k.gromNachklick=1;k.addEventListener('click',nachklick,true)}k.innerHTML='<button class="l4zu" aria-label="Close">×</button><b>'+ESC(TX.name)+'</b><br><span class="leise">'+ESC(TX.sub)+'</span>'+
  '<button type="button" class="gromNah" aria-label="Talk to Grom"><canvas width="320" height="208"></canvas></button><p class="gromSatz" aria-live="polite"></p><button type="button" class="knopf klein gromMehr">'+ESC(TX.mehr)+'</button>'+(FILMAUS?'':' <button type="button" class="knopf klein gromAuge">'+ESC(TX.auge)+'</button>');
 k.hidden=false;k.dataset.id='grom';k.querySelector('.gromNah').onclick=rede;k.querySelector('.gromMehr').onclick=rede;var au=k.querySelector('.gromAuge');if(au)au.onclick=function(){film().then(oeffne)};L4.schmiede.grom.halt(true);clearInterval(WACHT);WACHT=setInterval(function(){if(!offen())zu()},250);rede();return true}
L4.schmiede.grom.tippen=antippen;
var API=root.L4GROM={TX:TX,oeffne:oeffne,antippen:antippen,film:film,filmLaeuft:function(){return FILM},gesehen:gesehen,spruch:spruch,satz:'',quelle:function(f){QUELLE=f}};
})(typeof self!=='undefined'?self:this);
