// WAS DIE DATEI TUT: Ablauf einer Suche im Spiel (AT3 Schritt TF8, TIERFANG_FAHRPLAN.md), self.AT3SUCHLAUF: Fund → Meldung → Fernrohr → Kampf → Buchung → Heimkehr.
// spiel.js lädt die Datei mit dem ersten Suchtrupp und reicht jede Meldung at3:suche weiter: meld(m, o). o = {kern, anschluss(), json, skript, V, esc, info, sprich}.
// Fund (Stand 3): Ist nichts anderes offen, kommt der Kasten „Rabies has found something“ mit drei Knöpfen; nach WARTE ms geht das Fernrohr von selbst auf (Antippen des Kastens hält das an).
//   Läuft gerade ein Kampf, eine Frage, die First Person oder ein anderes Fenster, oder hat der Spieler „Not now“ gewählt, hängt nur ein Zettel oben am Bild; die Weltuhr läuft, der Fund wartet einen Tag.
// Fernrohr und Kampf: fangkampf.js (TF4a, TF4b) im Kampffenster, „Just the result“ im Kampfkern, ohne Fernrohr. Die Weltuhr steht vom Kasten bis zum Ende.
// Gebucht wird erst nach dem Kampf: suchWahl 'angriff' und suchErgebnis zusammen (suchtrupp.js bucht genau einmal, samt Halle der Toten). Wer mittendrin neu lädt, findet den Fund wartend vor.
//   Weil ein Stand aus der angehaltenen Zeit mit stehender Uhr lüde, merkt sich der Browser (localStorage at3-suchlauf) das Tempo und stellt es danach wieder her.
// Heimkehr: Kasten mit Tieren, ihrem Platz und den Toten, Knopf ins Beastrium. Nach „Turn back“ nur eine Zeile. Der Tagesbericht (ludus/bericht.js, Felder su und sd) liest z.gla.su selbst.
// Kosten: nichts je Bild oder Tick; ein Blick alle 500 ms nur, solange ein Fund oder eine Heimkehr wartet. Fernrohr, Kampf und Tierkatalog laden erst mit dem ersten Fund.
// Nichts im Spielstand. Notausschalter ?tf8=0, ?tf=0 (auch ?tf3=0, ?tf3a=0): Der Fund verfällt nach einem Tag wie vor TF8.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports;if(!NODE&&root.AT3SUCHLAUF)return;
var AUS=/[?&]tf(8|3a?)?=0(?![0-9])/.test(root.location&&root.location.search||''),NETZ=!/[?&]tf(13)?=0(?![0-9])/.test(root.location&&root.location.search||'');      // NETZ (TF13): Rabies gibt jedem Suchtrupp ein Netz mit
var FUND=3,WARTE=8000,BLICK=500,TAG=12000,MERK='at3-suchlauf';
function kopie(x){return JSON.parse(JSON.stringify(x))}

// ── Reine Rechnung (auch in Node, tests/at3-tf8.cjs) ──
function FT(){return root.AT3FANGTIER||(NODE?require('./fangtier.js'):null)}
function schluessel(t){return t.q+':'+t.fund.ids.join(',')}
// Fund aus kern.suche() → Wunsch an AT3Kampf.fangtier. A = {Kennung: Art aus tiere.json oder tierkatalog.json}
function wunsch(klasse,t,A){var s=A[t.kennung];if(!s)throw new Error('species '+t.kennung);var w=FT().vonTier(klasse,s,t,t.seed);return{klasse:w.klasse,sorte:w.sorte,seed:w.seed,stufe:w.stufe}}
// Kämpfer + Welttier: Kennung 'w<Nummer>' führt zurück in die Welt, der Rest ist fürs Tierbuch
function tier(k,t){var r=Object.assign({},k,{id:'w'+t.id});['kennung','skulls','w','hp','alter','weib'].forEach(function(n){if(t[n]!=null)r[n]=t[n]});return r}
// Kader → Kämpfer, der Lockvogel zuerst (Herkunft wie angriffzug.js trupp)
function mannschaft(d){var L=d.kader.slice().sort(function(a,b){return(b.pid===d.bait?1:0)-(a.pid===d.bait?1:0)});
 return L.map(function(k){var h=k.her&&k.her.name&&k.her.ortId!=null?k.her:{art:'schule',ortId:0,name:'The Ludus'},b=k.geb&&k.geb.name&&k.geb.ortId!=null?k.geb:{ortId:h.ortId,name:h.name};
  return{id:String(k.g.id),name:k.g.name,art:'human',herkunft:{art:h.art||'stadt',ortId:h.ortId,name:h.name},geburtsort:b,g:k.g}})}
// Alles für fangkampf.js auftrag(): d = kern.suche(), L = Kämpfer aus AT3Kampf.fangtier. Gleicher Fund = gleicher Kampf
function kampfwunsch(d,L,P){return{id:'suche-'+schluessel(d),trupp:mannschaft(d),tiere:L.map(function(k,i){return tier(k,d.fund.tiere[i])}),platz:P,titel:'Search party',netz:NETZ}}
// Kampfergebnis (fangkampf.js) → Befehl suchErgebnis. Bewusstlos und gefangen ist kein Kill
function befehl(q,erg,KA){var U={},nach={};erg.einheiten.forEach(function(u){U[u.key]=u});erg.ausgang.tiere.forEach(function(t){nach[t.key]=t});
 var kill=Object.assign({},erg,{einheiten:erg.einheiten.map(function(u){return u.tot&&nach[u.key]&&nach[u.key].a!=='tot'?Object.assign({},u,{tot:false}):u})});
 return{q:q,ausgang:erg.ausgang.a,tiere:erg.ausgang.tiere.map(function(t){var u=U[t.key]||{};return{id:+String(t.key).slice(1),ausgang:t.a,hp:t.a==='tot'?0:Math.max(1,Math.min(100,Math.round(+u.leben||0)))}}),wk:{kills:KA.kills(kill)},
  einheiten:erg.einheiten.filter(function(u){return u.team===0}).map(function(u){var d=KA.tod(erg,u);return{key:String(u.key),g:u.g||null,tot:!!u.tot,unten:!!u.unten,leben:+u.leben||0,verletzt:!!u.verletzt,schwer:!!u.schwer,verletzungen:u.verletzungen||[],ursache:u.ursache||'',toeter:d.toeter,waffe:d.waffe,taten:u.taten}})}}
// Was gehört jetzt auf den Schirm? {trupp, frei (nichts anderes offen), spaeter, fertig (Schlüssel eines Funds), heim}
function lage(o){var t=o.trupp;if(o.heim)return o.frei?'heim':'';if(!t||t.st!==FUND||!t.fund)return'';var k=schluessel(t);if(o.fertig===k)return'';return o.frei&&o.spaeter!==k?'kasten':'zettel'}
// Tempo nach dem Neuladen: nur, wenn dieselbe Suche die Uhr angehalten hatte und sie noch steht
function uhrDanach(m,t,tempo){return m&&t&&m.q===t.q&&!tempo&&m.tempo>=1&&m.tempo<=10?m.tempo|0:0}

// ── Oberfläche ──
var TX=null,FK={},LAD=null,ART=null,O=null,M=null,U={offen:'',spaeter:'',fertig:'',heim:null,kennt:null,uhr:0,auto:0,halt:false,soll:0,ab:0,name:''};
function D(){return root.document}
function el(id){return D().getElementById(id)}
function tx(k,w){var s=TX&&TX[k];if(typeof s!=='string')return k;for(var n in w||{})s=s.split('{'+n+'}').join(w[n]);return s}
function laden(){return LAD||(LAD=Promise.all([O.json('sprache/suchlauf-en.json'),O.json('sprache/fangkampf-en.json'),O.json('sprache/fangbrett-en.json').catch(function(){return{}})]).then(function(a){TX=a[0];FK=a[1];TX.bio=a[2];stil()},function(e){LAD=null;throw e}))}
function arten(){return ART||(ART=Promise.all([O.json('daten/tiere.json'),O.json('daten/tierkatalog.json')]).then(function(a){var R={};a.forEach(function(j){j.arten.forEach(function(s){R[s.id]=s})});return R}).catch(function(e){ART=null;throw e}))}
function bio(b){var B=TX.bio||{};return B['bio.'+b]||B['bio.x']||'The wilds'}
function koepfe(n){return'☠'.repeat(n|0)}
function zeit(t){var h=Math.floor(Math.max(0,t)/(TAG/24));return h<1?tx('std0'):h===1?tx('std1'):tx('std',{n:h})}
function rest(t){return zeit(t.frist-O.kern.zustand.tick)}
function was(t,name){var n=t.fund.ids.length;return tx(n>1?'fund.was':'fund.was1',{n:n,tier:name,s:koepfe(t.fund.skulls)})}
function stil(){if(el('tf8Css'))return;var s=D().createElement('style');s.id='tf8Css';
 s.textContent='#sucheKasten .arena-frage-box{box-sizing:border-box;max-height:100%;overflow-y:auto}#sucheKasten p{margin:6px 0}#sucheKasten .knopf{display:block;width:100%;min-height:48px;margin:8px 0 0}#sucheKasten .was{font-size:22px}'+
  '#sucheKasten ul{list-style:none;margin:8px 0;padding:0;text-align:left}#sucheKasten li{display:flex;justify-content:space-between;gap:12px;padding:4px 0;border-top:2px dotted var(--papier2)}#sucheKasten li span:last-child{text-align:right}#sucheKasten li.tot{color:var(--blut)}'+
  '#sucheKasten .lauf{height:6px;margin-top:8px;border:1px solid var(--rand);overflow:hidden}#sucheKasten .lauf i{display:block;height:100%;background:var(--blut);transform-origin:0 0;animation:tf8lauf '+WARTE+'ms linear forwards}@keyframes tf8lauf{to{transform:scaleX(0)}}'+
  '#sucheZettel{position:fixed;z-index:44;top:calc(max(8px,env(safe-area-inset-top)) + 56px);left:50%;transform:translateX(-50%);width:max-content;max-width:calc(100% - 16px);min-height:44px;font-size:18px;line-height:1.1}';D().head.appendChild(s)}

// Ist gerade nichts anderes offen? Fragen und Kämpfe der Arena, First Person, dazu jedes Fenster, das fest über der Bildmitte liegt
function fremdeFrage(){return[].some.call(D().querySelectorAll('.arena-frage'),function(e){return e.id!=='sucheKasten'})}
function frei(){var S=root.AT3SPIEL,K=root.AT3Kampf;if(D().hidden||K&&K.offen||S&&S.fp&&S.fp()||fremdeFrage())return false;
 var e=D().elementFromPoint(root.innerWidth/2,root.innerHeight/2);for(;e&&e!==D().body;e=e.parentElement){var c=root.getComputedStyle(e);if(c.position==='fixed'&&+c.zIndex>=45)return false}return true}
// Weltuhr: ein Halt vom Kasten bis zum Ende (AT3SPIEL.uhrHalt zählt mit und sichert danach)
// Nach dem Weiterlaufen meldet der Weltkern das Tempo erst einen Takt später. Vorher darf kein neuer Halt kommen, sonst merkt sich die Uhr Tempo 0 und bleibt stehen
function laeuftWieder(v){U.soll=v;U.ab=Date.now()}
function bereit(){if(U.soll&&(root.AT3SPIEL.tempo()||Date.now()-U.ab>3000))U.soll=0;return !U.soll}
function halt(an){if(U.halt===an)return;U.halt=an;var S=root.AT3SPIEL;if(an){var v=U.tempo=S.tempo();try{if(v&&M&&M.trupp)root.localStorage.setItem(MERK,JSON.stringify({q:M.trupp.q,tempo:v}))}catch(e){}S.uhrHalt(true)}
 else{S.uhrHalt(false);laeuftWieder(U.tempo);try{root.localStorage.removeItem(MERK)}catch(e){}}}
function nachLaden(t){var m=null;try{m=JSON.parse(root.localStorage.getItem(MERK)||'null')}catch(e){}var v=uhrDanach(m,t,root.AT3SPIEL.tempo());if(!m||m.q!==t.q)return;try{root.localStorage.removeItem(MERK)}catch(e){}if(v){O.kern.befehl('tempo',v);laeuftWieder(v)}}

function zettel(t){var z=el('sucheZettel');if(!t){if(z)z.remove();return}if(!z){z=D().createElement('button');z.type='button';z.id='sucheZettel';z.className='knopf';z.onclick=function auf(){if(!bereit()){setTimeout(auf,100);return}if(!U.offen&&!(root.AT3Kampf&&root.AT3Kampf.offen)&&!fremdeFrage())kasten(false)};D().body.appendChild(z)}
 var s=tx('zettel',{tier:U.name||'Something',s:koepfe(t.fund.skulls),zeit:rest(t)});if(z.textContent!==s)z.textContent=s}
function box(html){zu();var d=D().createElement('div');d.id='sucheKasten';d.className='arena-frage';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.innerHTML='<div class="arena-frage-box">'+html+'</div>';D().body.appendChild(d);zettel(null);return d}
function zu(){clearTimeout(U.auto);U.auto=0;var d=el('sucheKasten');if(d)d.remove()}
function knopf(k,text){return'<button type="button" class="knopf" data-tf8="'+k+'">'+O.esc(text)+'</button>'}
function klick(d,f){d.onclick=function(ev){var b=ev.target.closest&&ev.target.closest('[data-tf8]');f(b&&!b.disabled?b.dataset.tf8:'')}}
function ende(){zu();U.offen='';halt(false);blick()}
function lahm(d,text){clearTimeout(U.auto);d.onclick=null;d.querySelector('.arena-frage-box').innerHTML='<b>'+O.esc(tx('fund'))+'</b><p>'+O.esc(text)+'</p>'}

// Der Fund mit allem, was Tierbuch und Kampf brauchen, frisch aus dem Weltkern (die Uhr steht schon)
function holen(){return O.kern.suche({stueck:1}).then(function(d){return d&&d.st===FUND&&d.fund&&d.fund.tiere&&d.kader&&d.kader.length?d:null})}
function kasten(selbst){U.offen='kasten';halt(true);return laden().then(holen).then(function(d){if(U.offen!=='kasten')return;if(!d){O.info(tx('weg'));ende();return}
  var e=O.esc,k=schluessel(d);U.name=d.fund.tiere[0].name;
  return O.skript('fangplatz.js','AT3FANGPLATZ').then(function(){var P=platz(d);if(U.offen!=='kasten')return;
   var x=box('<b>'+e(tx('fund'))+'</b><p class="was">'+e(was(d,U.name))+'</p><p class="leise">'+e(tx('fund.wo',{bio:bio(P.biom),n:d.kader.length,zeit:rest(d)}))+'</p>'+knopf('rohr',tx('schauen'))+(selbst?'<div class="lauf" title="'+e(tx('von selbst'))+'"><i></i></div>':'')+knopf('nur',tx('nur'))+knopf('spaeter',tx('spaeter')));
   klick(x,function(w){if(w==='rohr')rohr(d,P);else if(w==='nur')nur(d,P);else if(w==='spaeter'){U.spaeter=k;ende()}else{clearTimeout(U.auto);var l=x.querySelector('.lauf');if(l)l.remove()}});
   O.sprich(tx('fund')+'. '+was(d,U.name));if(selbst)U.auto=setTimeout(function(){if(U.offen==='kasten')rohr(d,P)},WARTE);warteBlick()})}).catch(function(x){fehler(x)})}
function platz(d){var f=d.fund.tiere[0];return root.AT3FANGPLATZ.lesen(d.stueck,f.x,f.y,O.kern.zustand.tick)}
function fehler(x){var m=x&&x.message||String(x);if(M&&M.trupp&&M.trupp.fund)U.spaeter=schluessel(M.trupp);if(m!=='closed'&&m!=='abgebrochen'){console.warn('TF8',x);if(O)O.info(TX?tx('fehler',{e:(typeof AT3KLAR==='function'?AT3KLAR(m):m)}):(typeof AT3KLAR==='function'?AT3KLAR(m):m))}ende()}
// Auftrag für Fernrohr und Kampf: gleicher Fund = gleicher Kampf
function auftrag(d,P){var KA;return O.anschluss().then(function(k){KA=k;return O.skript('fangtier.js','AT3FANGTIER')}).then(function(){return O.skript('fangkampf.js','AT3FANGKAMPF')}).then(function(){return Promise.all([arten(),O.skript('kampfkarte.js','AT3KAMPFKARTE').then(function(){return root.AT3KAMPFKARTE.lade(root.AT3FANGPLATZ.datei(P))}).catch(function(e){console.warn('TF8 Kampfkarte',e)})])})
 .then(function(a){var T=d.fund.tiere;return KA.fangtier(T.map(function(t){return wunsch(d.klasse,t,a[0])}),'',O.V)}).then(function(L){return root.AT3FANGKAMPF.auftrag(kampfwunsch(d,L,P))})}
function buche(d,erg){var q=d.q;U.fertig=schluessel(d);O.kern.befehl('suchWahl',{q:q,wahl:erg.wahl});if(erg.wahl==='angriff')O.kern.befehl('suchErgebnis',befehl(q,erg,root.AT3Kampf));var s=tx(erg.wahl==='angriff'?'gekaempft':erg.wahl);O.info(s);return s}
function rohr(d,P){U.offen='rohr';lahm(el('sucheKasten'),tx('laedt'));return auftrag(d,P).then(function(a){var p=root.AT3FANGKAMPF.oeffne(a,{v:O.V});zu();return p}).then(function(erg){buche(d,erg);ende()}).catch(function(x){fehler(x)})}
function nur(d,P){U.offen='nur';var x=el('sucheKasten');lahm(x,tx('rechnet'));return auftrag(d,P).then(function(a){return root.AT3FANGKAMPF.nur(a,O.V)}).then(function(erg){buche(d,erg);U.offen='bild';ergebnis(d,erg)}).catch(function(e){fehler(e)})}
// Tafel wie am Ende des angesehenen Kampfs, gleiche Texte (fangkampf-en.json)
function ergebnis(d,erg){var e=O.esc,Z=FK.a[erg.ausgang.a],h=d.fund.tiere[0].seed%Z[1].length,nach={},L=[],S={};d.fund.tiere.forEach(function(t){S['w'+t.id]=t});erg.ausgang.tiere.forEach(function(t){nach[t.key]=t});
 erg.einheiten.forEach(function(u){if(u.team!==1)return;var t=nach[u.key]||{},s=S[u.key]||{};L.push('<li class="tot"><span>'+e(u.name+' '+koepfe(s.skulls))+'</span><span>'+e(FK.tier[t.ko?'ko':t.a]||'')+'</span></li>')});
 erg.einheiten.forEach(function(u){if(u.team!==0)return;var z=u.tot?'tot':u.unten?'unten':u.schwer?'schwer':u.verletzt?'verletzt':'heil';L.push('<li'+(u.tot?' class="tot"':'')+'><span>'+e(u.name+(String(d.bait)===String((d.kader.filter(function(k){return String(k.g.id)===u.key})[0]||{}).pid)?' ('+FK.mann.lock+')':''))+'</span><span>'+e(FK.mann[z])+'</span></li>')});
 var x=box('<b>'+e(Z[0])+'</b><p>'+e(Z[1][h])+'</p><ul>'+L.join('')+'</ul>'+knopf('zu',tx('zurueck')));klick(x,function(w){if(w)ende()});O.sprich(Z[0]+'. '+Z[1][h])}

// ── Heimkehr ──
function heim(l){U.offen='heim';halt(true);return laden().then(function(){if(U.offen!=='heim')return;var e=O.esc,F=l.fang||[],T=l.tote||[],g=l.leer?'dead':l.grund,kopf=tx(l.leer?'daheim.tot':F.length?'daheim.fang':'daheim.leer'),kaefig=F.some(function(f){return f.wo==='beastrium'||f.wo==='zwinger'})&&root.L4&&root.L4U&&el('ludus4');
  var x=box('<b>'+e(kopf)+'</b><p>'+e(tx('grund.'+g))+'</p><ul>'+F.map(function(f){return'<li><span>'+e(f.name+' '+koepfe(f.skulls))+'</span><span>'+e(tx('wo.'+f.wo,{g:f.gold|0}))+'</span></li>'}).join('')+T.map(function(n){return'<li class="tot"><span>'+e(tx('tot',{name:n}))+'</span></li>'}).join('')+'</ul>'+
   (l.heim?'<p class="leise">'+e(tx(l.heim===1?'alle1':'alle',{n:l.heim}))+'</p>':'')+(kaefig?knopf('besuch',tx('besuchen')):'')+knopf('zu',tx('gut')));
  U.heim=null;klick(x,function(w){if(!w)return;ende();if(w==='besuch')besuch()});O.sprich(kopf);O.info(kopf);warteBlick()}).catch(function(x){U.heim=null;fehler(x)})}
function besuch(){el('ludus4').scrollIntoView({block:'start'});setTimeout(function(){if(root.L4.unten)root.L4.unten('beastrium')},400)}

// ── Takt: nur solange etwas wartet ──
function warteBlick(){clearTimeout(U.uhr);U.uhr=setTimeout(blick,BLICK)}
function blick(){clearTimeout(U.uhr);U.uhr=0;if(!O)return;var t=M&&M.trupp,w=U.offen;
 if(w){if(w==='kasten'&&el('sucheKasten')&&(!t||t.st!==FUND)){ende();return}      // inzwischen zurückgerufen
  if((w==='kasten'||w==='heim')&&el('sucheKasten')){if(fremdeFrage()){if(w==='kasten'&&t&&t.fund)U.spaeter=schluessel(t);else if(w==='heim'&&M.letzt)U.heim=M.letzt;ende();return}warteBlick()}return}
 if(!bereit()){warteBlick();return}
 var L=lage({trupp:t,frei:frei(),spaeter:U.spaeter,fertig:U.fertig,heim:U.heim});
 if(L==='zettel')laden().then(function(){if(!U.offen&&M.trupp&&M.trupp.fund)return U.name?0:O.kern.suche().then(function(d){U.name=d&&d.fund&&d.fund.tiere?d.fund.tiere[0].name:''})}).then(function(){if(!U.offen&&M.trupp&&M.trupp.st===FUND)zettel(M.trupp)},function(){});else zettel(null);
 if(L==='kasten'){kasten(true);return}if(L==='heim'){heim(U.heim);return}
 if(U.heim||t&&t.st===FUND&&U.fertig!==schluessel(t))warteBlick()}
// Jede Meldung des Weltkerns
function meld(m,o){if(AUS)return;O=o;var alt=M,t=m&&m.trupp;M=m||{};
 if(!alt&&t)nachLaden(t);
 if(t){U.kennt=t.q;if(!t.fund||!alt||!alt.trupp||!alt.trupp.fund||schluessel(alt.trupp)!==schluessel(t))U.name=''}
 else if(m&&m.letzt&&U.kennt===m.letzt.q){U.kennt=null;if(m.letzt.grund!=='recalled'||(m.letzt.tote||[]).length||(m.letzt.fang||[]).length)U.heim=m.letzt}
 blick()}

var S={AUS:AUS,WARTE:WARTE,schluessel:schluessel,wunsch:wunsch,tier:tier,mannschaft:mannschaft,kampfwunsch:kampfwunsch,befehl:befehl,lage:lage,uhrDanach:uhrDanach,meld:meld,frei:frei,_ui:U};
if(NODE)module.exports=S;else root.AT3SUCHLAUF=S;
})(typeof self!=='undefined'?self:globalThis);
