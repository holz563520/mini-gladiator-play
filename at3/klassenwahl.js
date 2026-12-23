// WAS DIE DATEI TUT: Klassenwahl auf der Karte eines eigenen Gladiators im Ludus (UNTERGRUND_FAHRPLAN.md, Schritt UG5a): Zeile „Class“ mit Knopf, darunter Soldat (Soldier),
// Fernkämpfer (Marksman) und Assassine (Assassin) mit Einschätzung jetzt → möglich wie in 1.0 (Kaserne) und Empfehlung. Antippen schickt den Befehl glaKlasse {pid, klasse} an den
// Weltkern (gladiatoren.js klasse, ausruestung.js ablegen): wie 1.0 setClass ändert sich nur die Klasse, unpassende Ausrüstung geht in die Waffenkammer.
// Wiederverwendet: Einschätzung aus 1.0 barracks.js über den Kampfkern (kampfkern.js KK.karten, wie am Sklavenmarkt), Stil aus spiel.css. Texte sprache/klassenwahl-en.json.
// GM5: im Gladiatormenü (ludus/mann-seiten.js) stehen statt der Zeile drei Kacheln mit seiner Figur in jeder Klasse (kacheln); Befehl, Einschätzung und Undo sind dieselben.
// Geladen von ludus/tippen.js beim ersten Antippen eines Gladiators (Ereignis ludus4:gladiator aus leute.js). Nichts je Bild; gerechnet wird nur beim Aufklappen, im Kampfkern.
// Notausschalter ?ug5a=0 oder ?ug=0 (tippen.js lädt die Datei dann nicht, der Weltkern lehnt ab).
(function(root){
'use strict';
var D=root.document;if(!D)return;
var ROLLEN=['Soldat','Fernkämpfer','Assassine'],FRIST=8000;
var SKRIPT=D.currentScript&&D.currentScript.src||'',V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,'');
var TX=null,laedt=null,stat={offen:0,wechsel:0,schaetzMs:0};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function t(k,w){var o=TX;k.split('.').forEach(function(x){o=o&&o[x]});o=o==null?k:String(o);for(var n in w||{})o=o.split('{'+n+'}').join(w[n]);return o}
function texte(){return laedt||(laedt=root.fetch(BASIS+'sprache/klassenwahl-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){return TX=j},function(e){laedt=null;throw e}))}
function S(){return root.AT3SPIEL||null}
function kern(){var s=S();return s&&s.kern?s.kern():null}
function person(id){var s=S(),G=s&&s.glad;return G&&G.per&&G.per[id]||null}
function quittung(){var s=S();return s&&s.glad&&s.glad.kl||null}
function css(){if(D.getElementById('ug5aCss'))return;var e=D.createElement('style');e.id='ug5aCss';
 e.textContent='#ludus4 .l4karte{max-height:calc(100% - 16px);overflow:auto}#ludus4 .klw{border-top:1px dotted var(--rand);margin-top:6px;padding-top:4px}'+
  '#ludus4 .klw .klwt{margin:4px 0}#ludus4 .klwz{display:flex;justify-content:space-between;align-items:center;gap:8px}#ludus4 .klwa{display:block;width:100%;text-align:left;margin:6px 0;line-height:1.15}'+
  '#ludus4 .klwa[aria-pressed=true]{background:var(--knopf-an);cursor:default;opacity:1}#ludus4 .klwa small{display:block;font-size:16px;color:var(--tinte2)}#ludus4 .klwa small.klwr{color:var(--tinte)}';D.head.appendChild(e)}

// Zeile an die Karte hängen; kommt sie zu spät (andere Karte offen), passiert nichts
function zeile(id,karte){if(!person(id)||!person(id).klasse)return;return texte().then(function(){if(!karte||karte.hidden||!root.L4LEUTE||root.L4LEUTE.mess.karte!==id||karte.dataset.id!==''||karte.querySelector('.klw')||!karte.querySelector('p'))return;
  css();var e=D.createElement('div');e.className='klw';e.dataset.pid=id;karte.appendChild(e);zu(e,id)},function(x){if(root.console)console.warn('UG5a texts:',x)})}
// Aufgeklappt verschwindet der Tätigkeitssatz der Karte (nur diese Absätze; die nächste Karte schreibt ihre eigenen)
function saetze(e,weg){var k=e.parentNode;if(k)[].forEach.call(k.children,function(x){if(x.tagName==='P')x.hidden=weg})}
function name(r){return t('klassen.'+r+'.name')}
function M5(e){var M=root.AT3MANNSEITEN;return M&&M.im(e)?M:null}
function kacheln(e,id,text){var p=person(id),M=M5(e);if(!p){e.remove();return}e.innerHTML='<h5>'+esc(M.t('klasse'))+'</h5><div class="gm5kl" role="radiogroup" aria-label="'+esc(M.t('klasse'))+'">'+ROLLEN.map(function(r){var an=r===p.klasse;
  return'<button type="button" class="knopf" role="radio" data-klw="'+r+'" aria-checked="'+an+'"><canvas data-rolle="'+r+'" width="348" height="240" aria-hidden="true"></canvas>'+esc(name(r))+'<small data-klwr="'+r+'"></small></button>'}).join('')+'</div><p class="leise klwt" role="status">'+esc(text||t('klassen.'+p.klasse+'.text'))+'</p>';
 [].forEach.call(e.querySelectorAll('[data-klw]'),function(b){b.onclick=function(){if(b.getAttribute('aria-checked')!=='true')wechseln(e,id,b.dataset.klw)}});schaetzen(e,id);M.klassenbilder()}
function zu(e,id,text){var p=person(id);if(!p)return;if(M5(e)){kacheln(e,id,text);return}saetze(e,false);e.innerHTML='<div class="klwz"><span>'+esc(t('klasse'))+' <b>'+esc(name(p.klasse))+'</b></span><button class="knopf klein" data-klw="auf">'+esc(t('aendern'))+'</button></div>'+
  (text?'<p class="leise klwt" role="status">'+esc(text)+'</p>':'');e.querySelector('[data-klw]').onclick=function(){auf(e,id)}}
function auf(e,id,text){var p=person(id);if(!p){e.remove();return}if(M5(e)){kacheln(e,id,text);return}stat.offen++;saetze(e,true);var h='<p class="klwt" role="status">'+esc(text||t('frage',{n:String(p.name).split(' ')[0]}))+'</p>';
 ROLLEN.forEach(function(r){var an=r===p.klasse;h+='<button class="knopf klwa" data-klw="'+r+'" aria-pressed="'+an+'"'+(an?' disabled':'')+'>'+(an?'✓ ':'')+esc(name(r))+'<small>'+esc(t('klassen.'+r+'.text'))+'</small><small class="klwr" data-klwr="'+r+'"></small></button>'});
 e.innerHTML=h+'<p class="leise">'+esc(t('hinweis'))+'</p><button class="knopf klein" data-klw="zu">'+esc(t('lassen'))+'</button>';
 [].forEach.call(e.querySelectorAll('[data-klw]'),function(b){b.onclick=function(){if(b.dataset.klw==='zu')zu(e,id);else wechseln(e,id,b.dataset.klw)}});
 if(e.parentNode)e.parentNode.scrollTop=0;schaetzen(e,id)}
// Einschätzung wie 1.0 (Kaserne): volle Daten auf Nachfrage, gerechnet im Kampfkern
// KH2: vor dem Assessment Center (oder nach dem Stuhl) steht hier nur „?“, und nichts wird gerechnet
function bekannt(id){var A=root.AT3ASSESS,p=person(id);return A?A.bekannt(id,'klassen'):!(p&&p.u)}
function schaetzen(e,id){var M=M5(e),wert=function(a,b){return M?M.t('klasseWert',{a:a,b:b}):t('wert',{a:a,b:b})};if(!bekannt(id)){[].forEach.call(e.querySelectorAll('[data-klwr]'),function(z){z.textContent=wert('?','?')});return}
 var K=kern(),s=S();if(!K||!K.glaDaten||!s.lf)return;var t0=root.performance.now();
 K.glaDaten({person:id}).then(function(r){if(!r||!r.g)return null;return s.lf.anschluss().then(function(KA){return KA.karten({lot:[r.g],ohneBild:true},'',s.lf.V)})}).then(function(x){if(!x)return;(x.bilder||[]).forEach(function(b){if(b&&b.close)b.close()});
  var k=x.karten&&x.karten[0];stat.schaetzMs=root.performance.now()-t0;if(!k||!e.isConnected||!bekannt(id))return;k.klassen.forEach(function(c){var z=e.querySelector('[data-klwr="'+c.rolle+'"]');if(z)z.textContent=wert(c.ist,c.pot)+(k.best===c.rolle?M?' ★':' · '+t('beste'):'');if(z&&M&&k.best===c.rolle)z.title=t('beste')})}).catch(function(x){if(root.console)console.warn('UG5a rating:',x)})}
function wechseln(e,id,r){var K=kern();if(!K)return;var q0=(quittung()||{}).n|0,t0=root.performance.now();[].forEach.call(e.querySelectorAll('button'),function(b){b.disabled=true});
 var GM=root.AT3MANN,vor=GM&&GM.vorher(id);K.befehl('glaKlasse',{pid:id,klasse:r});      // GM2: Undo
 (function warte(){if(!e.isConnected)return;var q=quittung();
  if(q&&q.n>q0&&q.id===id){if(q.ok){stat.wechsel++;if(vor)GM.geaendert('klasse',vor);var L=TX.klassen[r].danke;zu(e,id,L[Math.floor(Math.random()*L.length)]+(q.ab?' '+t(q.ab===1?'ab1':'ab',{n:q.ab}):'')+' '+t('neu.'+r))}else auf(e,id,t('nein.'+q.grund));return}
  if(root.performance.now()-t0>FRIST){auf(e,id,t('nein.zeit'));return}root.setTimeout(warte,120)})()}
root.AT3KLASSE={zeile:zeile,stat:stat,texte:function(){return TX}};
})(typeof self!=='undefined'?self:this);
