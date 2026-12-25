// WAS DIE DATEI TUT: Anschlussvorschlag im Spiel (Schritt N12gb, Teil gba; Fahrplan Regel 20). Ist die Anlage zu, weil Schlange, Weg vom Tor oder Straße am Häuschen
// fehlen (no_queue_to_gate, no_path_from_gate, house_not_at_street), holt diese Datei im Weltkern den kürzesten Anschluss (anschlussplan.js, Anfrage „anschluss“) und
// zeigt ihn als Geistervorschau im AT3-64-Punktmuster (weltkarte.js geist wie N12fa: Queue Path rot, normaler Weg sandfarben) mit Teilen und Kosten. Erst
// „Confirm & build“ schickt anBauen {sig} (der Weltkern rechnet neu; hat sich die Welt geändert, kommt der neue Plan zum erneuten Bestätigen), „Cancel“ verwirft.
// Ausgelöst nach dem Setzen eines Häuschens (spiel.js arenaMeld) und über den Knopf „Suggest connection“ auf der Arenakarte.
// SB10: auch für Gebäude mit Tür (Lupanar, ziel 'lup'): normaler Weg von der Wand bis ans Wegnetz, Knopf auf der Lupanar-Karte, nach dem Setzen still.
// N12gbbbb: auch für versetzte Buden und Betriebsgebäude (ziel 'kb:<id>'), nach dem Versetzen gleich offen, wenn Theke bzw. Tür keinen Weg haben.
// Kerne: Hauptkern zeigt nur (beim Antippen bzw. nach dem Setzen), gerechnet wird im Weltkern; je Bild nur der Geist (< 1 ms). Notausschalter ?n12gb=0.
(function(root){
'use strict';
var O=null,T=null,L=null,S={offen:false,d:null,nr:-1,still:false,ziel:null},AUS=/[?&]n12gb=0/.test(root.location&&root.location.search||'');
var GRUENDE={no_queue_to_gate:1,no_path_from_gate:1,house_not_at_street:1};
var SB7=!/[?&]sb7=0/.test(root.location&&root.location.search||'');
function t(k,w){var s=(T&&T[k])||k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function tk(k){var z=S.ziel&&/^kb:/.test(S.ziel)?'kb':S.ziel;return z&&T&&T[k+'.'+z]?k+'.'+z:k}   // N12gbbbb: 'kb:<id>' = Bude/Betriebsgebäude, ein Text für alle   // SB10: eigener Text je Gebäude mit Tür, sonst der der Anlage
function esc(s){return O.esc(String(s))}
function laden(o){O=o;if(AUS)return Promise.resolve(null);return L||(L=o.json('sprache/anschluss-en.json').then(function(x){T=x;return API},function(e){L=null;throw e}))}
function zu(){S.offen=false;var K=O.karte();if(K&&K.geist)K.geist(null);if(O.ist()==='anschluss'){O.angetippt(null);O.el().textContent=''}}
function geist(d){var K=O.karte();if(!K||!K.geist)return;var W=[];d.teile.forEach(function(p){for(var i=0;i<p.felder.length;i+=2)W.push(p.felder[i],p.felder[i+1],p.b)});
 var B=(d.haus||[]).map(function(h){return{art:h.art==='ein'?'arena-eingang':'arena-ausgang',x:h.x,y:h.y,r:h.seite&1,X0:h.x,Y0:h.y,w:1,h:1}});      // SB7: versetztes Häuschen als Geist
 K.geist({wege:W,bauten:B,ok:!!d.gruen,an:function(){return S.offen&&O.ist()==='anschluss'}});
 var p=d.teile[0];if(p&&p.alle.length){var i=(p.alle.length>>2)*2;K.geh(p.alle[i],p.alle[i+1])}}
// zeigen(still): still = nach dem Setzen eines Häuschens (dann nur bei einem Vorschlag die Karte öffnen, Fehler schweigen)
// SB7: nach dem Setzen auch „kein Platz“ (fehlt) gleich zeigen, statt zu schweigen; versetzte Häuschen zählen als Vorschlag
function zeigen(still,notiz,ziel){var K=O.kern();if(!K||!K.anschluss)return;S.still=!!still;S.ziel=ziel||null;   // SB10: ziel 'lup' = Gebäude mit Tür
 if(!still){S.offen=true;O.angetippt('anschluss');O.el().innerHTML='<b>'+esc(t('titel'))+'</b><br><span class="leise">'+esc(t('plant'))+'</span>'}
 K.anschluss(S.ziel?{ziel:S.ziel}:undefined).then(function(d){if(!d||d.aus)return;if(S.still&&(d.fehler||(!d.neu&&!(d.haus&&d.haus.length)&&!(SB7&&d.fehlt&&d.fehlt.length))))return;if(S.still){S.offen=true;O.angetippt('anschluss')}
  if(!S.offen||O.ist()!=='anschluss')return;karte(d,notiz)})}
function karte(d,notiz){var el=O.el();S.d=d;
 if(d.fehler||(!d.neu&&!(d.haus&&d.haus.length)&&!(d.fehlt&&d.fehlt.length))){   // SB10: fehlt etwas, den Grund zeigen statt „nichts zu bauen“
var K=O.karte();if(K&&K.geist)K.geist(null);var tx=d.fehler?(T['f.'+d.fehler]?t(tk('f.'+d.fehler)):t('f.sonst',{g:(typeof AT3KLAR==='function'?AT3KLAR(d.fehler):d.fehler)})):t('f.nothing');el.innerHTML='<b>'+esc(t('titel'))+'</b><br>'+esc(tx)+
  '<br><button class="knopf klein" id="asvZu">'+esc(t('abbrechen'))+'</button>';el.querySelector('#asvZu').onclick=zu;return}
 geist(d);var kann=d.gruen&&d.kosten<=d.gold,h='<b>'+esc(t('titel'))+'</b>'+(notiz?'<br><span class="schlecht">'+esc(notiz)+'</span>':'');
 d.teile.forEach(function(p){if(p.felder.length)h+='<br>'+esc(t('teil.'+p.zweck,{n:p.felder.length>>1}))});
 (d.haus||[]).forEach(function(q){h+='<br>'+esc(t('haus.'+q.art))});      // SB7
 if(d.baeume)h+='<br>'+esc(t('baeume',{n:d.baeume,k:d.baeume*(d.roden||1)}));
 d.fehlt.forEach(function(z){h+='<br><span class="schlecht">'+esc(t('fehlt.'+z))+'</span>'});
 h+='<br><span class="leise">'+esc(t('geist'))+'</span><br><b>'+esc(t('preis',{k:d.kosten|0,n:d.neu|0,g:d.gold|0}))+'</b><br><span class="leise">'+esc(t(d.auto?'auto':'eigen'))+'</span>';
 if(!d.gruen)h+='<br><span class="schlecht">'+esc(t(tk('nicht.gruen'),{g:(d.nach||[]).concat(d.bad?[d.bad]:[]).join(', ')}))+'</span>';
 else if(!kann)h+='<br><span class="schlecht">'+esc(t('nein.no_gold'))+'</span>';
 h+='<br><button class="knopf" id="asvBauen"'+(kann?'':' disabled')+'>'+esc(t('bauen'))+'</button> <button class="knopf klein" id="asvZu">'+esc(t('abbrechen'))+'</button>';
 el.innerHTML=h;el.querySelector('#asvZu').onclick=zu;
 el.querySelector('#asvBauen').onclick=function(){this.disabled=true;S.nr=O.kern().befehl('anBauen',d.ziel?{sig:d.sig,ziel:d.ziel}:{sig:d.sig});S.offen=false;var K=O.karte();if(K&&K.geist)K.geist(null);
  el.innerHTML=esc(t('gebaut',{n:d.neu|0,k:d.kosten|0}));var sp=O.sag&&O.sag('angenommen');if(sp)O.info(sp.wer+': '+sp.text)}}
// Ergebnis von anBauen aus den Bau-Meldungen (spiel.js beiBau)
function meld(M){if(S.nr<0||!M)return;for(var i=0;i<M.length;i++){var m=M[i];if(m.nr!==S.nr||!m.an)continue;S.nr=-1;
  if(m.ok){O.info(t('gebaut',{n:m.felder|0,k:m.kosten|0}));O.sprich(t('gebaut',{n:m.felder|0,k:m.kosten|0}))}
  else if(m.grund==='changed'){S.offen=true;O.angetippt('anschluss');zeigen(false,t('neu'),S.ziel)}
  else O.info(m.grund==='no_gold'?t('nein.no_gold'):(T['f.'+m.grund]?t('f.'+m.grund):t('f.sonst',{g:m.grund})))}}
// Nach dem Setzen eines Häuschens: Anlage zu aus einem der drei Gründe → Vorschlag zeigen
function nachHaus(A){if(A&&!A.offen&&GRUENDE[A.grund])zeigen(true)}
function knopf(A){return A&&!A.offen&&GRUENDE[A.grund]?'<br><button class="knopf klein" id="asvKnopf">'+esc(t('knopf'))+'</button>':''}
function binden(el){var b=el&&el.querySelector('#asvKnopf');if(b)b.onclick=function(){zeigen(false)}}
// SB10: Gebäude mit Tür (Lupanar): nach dem Setzen still vorschlagen, Knopf auf der Karte, solange es zu ist
function nachTuer(ziel,m){if(m&&m.stufe&&!m.offen)zeigen(true,null,ziel)}
function knopfTuer(m){return m&&m.stufe&&!m.offen?'<br><button class="knopf klein" id="asvTuer">'+esc(t('knopf'))+'</button>':''}
function bindenTuer(el,ziel){var b=el&&el.querySelector('#asvTuer');if(b)b.onclick=function(){zeigen(false,null,ziel)}}
// N12gbbbb: nach dem Versetzen einer Bude bzw. eines Betriebsgebäudes ohne Weg an Theke/Tür den Vorschlag öffnen (ziel 'kb:<id>'). Notausschalter ?n12gbbbb=0.
function nachKb(id){if(/[?&]n12gbbbb=0/.test(root.location&&root.location.search||'')||typeof id!=='string')return;zeigen(false,null,'kb:'+id)}      // gleich offen: der Hinweis steht schon in der Bauzeile, darum auch den Grund zeigen, wenn kein Weg passt
var API={nachKb:nachKb,nachTuer:nachTuer,knopfTuer:knopfTuer,bindenTuer:bindenTuer,zeigen:zeigen,zu:zu,meld:meld,nachHaus:nachHaus,knopf:knopf,binden:binden,GRUENDE:GRUENDE,zustand:function(){return{offen:S.offen,nr:S.nr,d:S.d,ziel:S.ziel}}};
root.AT3ANSCHLUSSVOR={laden:laden};
})(typeof self!=='undefined'?self:this);
