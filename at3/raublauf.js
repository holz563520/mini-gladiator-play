// WAS DIE DATEI TUT: Der ganze Raubzug als ein Ablauf (AT3 Schritt RZ8, RAUBZUG_FAHRPLAN.md), self.AT3RAUBLAUF: Ankunft → Fernrohr → Kampf → Aufladen → Verkauf → Heimkehr. Ziel und Aufbruch macht raubwahl.js (RZ4).
// spiel.js lädt die Datei beim Start (mit ihr ist Plunder an) und reicht jede Meldung at3:raubzug weiter: meld(m, o). o = {kern, seed, json, skript, V, esc, info, sprich}.
// Wartet der Trupp (Stand 2 am Fernrohr, 4 im Kampf, 5 beim Aufladen), kommt ein Kasten mit einem großen Knopf. Läuft gerade etwas anderes (Kampf, Frage, First Person, Fenster) oder hat der Spieler
//   „Not now“ gewählt, hängt nur ein Zettel oben am Bild; die Weltuhr läuft, der Trupp wartet ohne Frist. Im offenen Kasten und in der Bühne steht sie.
// Die Bühne: ein einziges Kampffenster für Fernrohr, Kampf und Aufladen, denn nur dort gibt es die Figuren aus 1.0 und so bleibt alles im selben Bild. Dieselbe Datei läuft darin als start(a, K)
//   (kampffenster.js, Modus „raubzug“) und fragt nach jedem Schritt die Regie der Spielseite: wahl, gekaempft, geladen → was kommt als Nächstes, null = Fenster zu.
// Gebucht wird jeder Schritt sofort im Weltkern (rzWahl, rzErgebnis, rzLaden, genau einmal). Neu geladen geht es in genau diesem Stand weiter: gleicher Seed, gleiche Gegner, gleicher Kampf.
// Ziel, Bewachung und Gegner rechnet betriebe.js (RZ0) aus dem Tag der Ankunft und dem letzten Raub beim Aufbruch (ziel.raubt), darum nach dem Neuladen gleich; dieselbe Liste geht an Fernrohr und Kampf.
// Ein gefallener Vorarbeiter bleibt tot: Er wird beim Ort eingetragen (Befehl dwi ohne Preis), der nächste Raub findet ihn nicht mehr.
// Kosten: nichts je Bild oder Tick; ein Blick alle 500 ms nur, solange etwas wartet. Alles andere lädt erst mit dem ersten Trupp.
// Im Browser gemerkt (localStorage at3-raublauf): das Tempo, falls mitten in der angehaltenen Zeit neu geladen wird. Nichts im Spielstand. Notausschalter ?rz8=0, ?rz=0 (auch ?rz1=0, ?rz3=0, ?rz5=0):
//   nicht geladen, Missionstafel und Karte wie vor RZ4; wer draußen wartet, wartet weiter.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports;if(!NODE&&root.AT3RAUBLAUF)return;
var DA=2,NACHT=3,KAMPF=4,LAEDT=5,STADT=6,HEIM=7,TAG=12000,ABEND=11000,BLICK=500,MERK='at3-raublauf';
function kopie(x){return JSON.parse(JSON.stringify(x))}

// ══════ Reine Rechnung (auch in Node, tests/at3-rz8.cjs) ══════
function wartet(r){return !!r&&(r.st===DA||r.st===KAMPF||r.st===LAEDT)}
function schluessel(r){return r.q+':'+r.st+':'+(r.nacht?1:0)}
// Was gehört jetzt auf den Schirm? {r, frei (nichts anderes offen), spaeter (Schlüssel), heim}
function lage(o){if(o.heim)return o.frei?'heim':'';if(!wartet(o.r))return'';return o.frei&&o.spaeter!==schluessel(o.r)?'kasten':'zettel'}
// Tempo nach dem Neuladen: nur, wenn derselbe Raubzug die Uhr angehalten hatte und sie noch steht
function uhrDanach(m,r,tempo){return m&&r&&m.q===r.q&&!tempo&&m.tempo>=1&&m.tempo<=10?m.tempo|0:0}
function bisNacht(tick){var u=tick%TAG;return u<ABEND?ABEND-u:0}
function posten(z){var m=/^a(\d+)\.(\d+)$/.exec(z.id)||[0,0,0],P=z.posten||{};return{id:P.id||z.typ||z.id,nr:P.nr!=null?P.nr:+m[2],zelle:P.zelle!=null?P.zelle:+m[1],arb:P.arb!=null?P.arb:Math.max(0,(z.arbeiter||1)-1),hof:!!P.hof,x:z.x,y:z.y,name:z.name}}
// Das volle Ziel am Tag der Ankunft. Vorrat ist immer der des Weltkerns
function ziel(B,seed,R,auffall,gefallen){var z=R.ziel,V={},T=B.ziel(seed,posten(z),z.k,z.ort||{name:'?'},{name:z.name,tag:Math.floor(R.an/TAG),nacht:!!(R.st===KAMPF&&R.kampf?R.kampf.nacht:R.nacht),raub:z.raubt==null?null:z.raubt,auffall:auffall,gefallen:gefallen});
 if(!T)return Object.assign(kopie(z),{typ:z.typ||'',stufe:0,n:0,boss:false,helfer:false,arbeiter:z.arbeiter||0,tag:Math.floor(R.an/TAG),nacht:!!R.nacht,posten:posten(z)});
 z.waren.concat(z.tiere||[]).forEach(function(e){V[e.w]=e});['waren','tiere'].forEach(function(f){T[f]=(z[f]||[]).map(function(e){var r=Object.assign({},e);if(f==='tiere')r.platz=10;return r})});T.schl=z.schl||T.schl;return T}
// Zieher auf die Karren verteilt wie im Weltkern (raubzug.js plaetze): Gesunde der Reihe nach, höchstens vier je Karren ohne Ochsen
function gespanne(R,O){var L=(R.kader||[]).filter(function(k){return !k.ruht});return R.karren.map(function(k){if(k.zieher.art==='ochse'){var o=(O||[]).filter(function(x){return k.zieher.ids.indexOf(x.nr)>=0})[0]||{};return{nr:k.nr,platz:k.platz,zieher:[],ochse:{name:o.name||'The ox',last:k.platz,sorte:o.rasse||'maremmana',seed:+k.zieher.ids[0]||1}}}
 return{nr:k.nr,platz:k.platz,zieher:L.splice(0,4).map(function(e){return{id:e.pid,name:e.g.name,hp:Math.max(50,e.hp),g:e.g}})}})}
// Zeilen der Heimkehr: [Text, Wert, rot]. n(w) = Name der Ware
function abrechnung(l,n,t){var Z=[],g=0;(l.verkauft||[]).forEach(function(e){if(e[1])Z.push([t('z.verkauft',{n:e[1],was:n(e[0])}),t('z.gold',{g:e[2]})]);g+=e[2]});(l.waren||[]).forEach(function(e){Z.push([t('z.verkauft',{n:e[1],was:n(e[0])}),t('z.lager')])});
 if(l.stuecke)Z.push([t('z.waffen'),t('z.kammer',{n:l.stuecke})]);if(l.lief)Z.push([t('z.lief'),String(l.lief)]);if((l.verkauft||[]).length>1&&g)Z.push([t('z.summe'),t('z.gold',{g:g})]);(l.tote||[]).forEach(function(x){Z.push([t('z.tot',{name:x}),'☠',1])});return Z}
function titel(l){return l.grund==='dead'||!l.heim?'heim.tot':l.grund==='beaten'?'heim.geschlagen':(l.verkauft||[]).length?'heim.gold':(l.waren||[]).length||l.stuecke?'heim.ware':'heim.leer'}
// Der gefallene Vorarbeiter beim Ort: Befehl dwi ohne Preis und ohne andere Folgen
function todBefehl(R,nr){return{k:R.ziel.k,h:'angreifen',a:'',q:'rz8:'+R.q.slice(0,34),ziel:{art:'aussenposten',id:R.ziel.id},preis:0,per:[],gef:[],ein:[],ger:[],bez:[],kon:[],pat:[],tot:nr}}

// ══════ Spielseite ══════
var TX=null,LAD=null,WAR=null,O=null,M=null,CACHE=null,U={offen:'',spaeter:'',heim:null,kennt:null,uhr:0,halt:false,soll:0,ab:0,tempo:0,frisch:1},REGIE=null,BNR=0;
function D(){return root.document}
function el(id){return D().getElementById(id)}
function tx(k,w,nr){var s=TX&&TX[k];if(s==null)return k;if(Array.isArray(s))s=s[(nr>>>0)%s.length];return String(s).replace(/\{(\w+)\}/g,function(_,n){return w&&w[n]!=null?w[n]:''})}
function laden(){return LAD||(LAD=Promise.all([O.json('sprache/raublauf-en.json'),O.json('daten/waren.json')]).then(function(a){TX=a[0];WAR={};a[1].waren.forEach(function(w){WAR[w.id]=w.name});stil()},function(e){LAD=null;throw e}))}
function stil(){if(el('rz8Css'))return;var s=D().createElement('style');s.id='rz8Css';
 s.textContent='#raubKasten .arena-frage-box{box-sizing:border-box;max-height:100%;overflow-y:auto}#raubKasten p{margin:6px 0}#raubKasten .was{font-size:23px;line-height:1.05}#raubKasten .knopf{display:block;width:100%;min-height:48px;margin:8px 0 0}#raubKasten .knopf small{display:block;font-size:.8em;opacity:.85}#raubKasten .haupt{min-height:62px;font-size:25px;line-height:1;background:var(--blut);color:#f6ecd0}'+
  '#raubKasten ul{list-style:none;margin:8px 0;padding:0;text-align:left}#raubKasten li{display:flex;justify-content:space-between;gap:12px;padding:4px 0;border-top:2px dotted var(--papier2)}#raubKasten li span:last-child{text-align:right}#raubKasten li.tot{color:var(--blut)}'+
  '#raubZettel{position:fixed;z-index:44;top:calc(max(8px,env(safe-area-inset-top)) + 106px);left:50%;transform:translateX(-50%);width:max-content;max-width:calc(100% - 16px);min-height:44px;font-size:18px;line-height:1.1}';D().head.appendChild(s)}

// Ist gerade nichts anderes offen? (wie suchlauf.js TF8)
function fremdeFrage(){return[].some.call(D().querySelectorAll('.arena-frage'),function(e){return e.id!=='raubKasten'})}
function frei(){var S=root.AT3SPIEL,K=root.AT3Kampf;if(D().hidden||K&&K.offen||S&&S.fp&&S.fp()||fremdeFrage())return false;
 var e=D().elementFromPoint(root.innerWidth/2,root.innerHeight/2);for(;e&&e!==D().body;e=e.parentElement){var c=root.getComputedStyle(e);if(c.position==='fixed'&&+c.zIndex>=45)return false}return true}
// Weltuhr: ein Halt vom Kasten bis zum Ende; danach erst wieder halten, wenn der Weltkern das alte Tempo gemeldet hat (wie suchlauf.js)
function laeuftWieder(v){U.soll=v;U.ab=Date.now()}
function bereit(){if(U.soll&&(root.AT3SPIEL.tempo()||Date.now()-U.ab>3000))U.soll=0;return !U.soll}
function halt(an){if(U.halt===an)return;U.halt=an;var S=root.AT3SPIEL;if(an){var v=U.tempo=S.tempo();try{if(v&&M&&M.q)root.localStorage.setItem(MERK,JSON.stringify({q:M.q,tempo:v}))}catch(e){}S.uhrHalt(true)}
 else{S.uhrHalt(false);laeuftWieder(U.tempo);try{root.localStorage.removeItem(MERK)}catch(e){}}}
function nachLaden(r){var m=null;try{m=JSON.parse(root.localStorage.getItem(MERK)||'null')}catch(e){}if(!m||!r||m.q!==r.q)return;var v=uhrDanach(m,r,root.AT3SPIEL.tempo());try{root.localStorage.removeItem(MERK)}catch(e){}if(v){O.kern.befehl('tempo',v);laeuftWieder(v)}}
function kurz(n){return String(n||'').split(',')[0]}      // „…, Harvest Pending Since Last Year“ steht nur einmal, im Kasten der Ankunft
function sag(s){O.info(s);O.sprich(s)}

function zettel(r){var z=el('raubZettel');if(!r){if(z)z.remove();return}if(!z){z=D().createElement('button');z.type='button';z.id='raubZettel';z.className='knopf';z.onclick=function(){oeffne()};D().body.appendChild(z)}
 var s=tx('zettel.'+r.st,{name:kurz(r.ziel.name)});if(z.textContent!==s)z.textContent=s}
// Zettel, Missionstafel oder Karte angetippt: wartet der Trupp, geht sein Kasten auf → wahr
function oeffne(){if(!wartet(M))return false;if(!bereit()){root.setTimeout(oeffne,100);return true}if(!U.offen&&!(root.AT3Kampf&&root.AT3Kampf.offen)&&!fremdeFrage()){U.spaeter='';kasten()}return true}
function box(html){zu();var d=D().createElement('div');d.id='raubKasten';d.className='arena-frage';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.innerHTML='<div class="arena-frage-box">'+html+'</div>';D().body.appendChild(d);zettel(null);return d}
function zu(){var d=el('raubKasten');if(d)d.remove()}
function knopf(k,text,klein,haupt){return'<button type="button" class="knopf'+(haupt?' haupt':'')+'" data-rz8="'+k+'">'+O.esc(text)+(klein?'<small>'+O.esc(klein)+'</small>':'')+'</button>'}
function klick(d,f){d.onclick=function(ev){var b=ev.target.closest&&ev.target.closest('[data-rz8]');if(b){d.onclick=null;f(b.dataset.rz8)}}}
function ende(){zu();REGIE=null;U.offen='';halt(false);blick()}
function lahm(text){var d=el('raubKasten');if(!d)d=box('');d.onclick=null;d.querySelector('.arena-frage-box').innerHTML='<b>'+O.esc(M&&M.ziel&&M.ziel.name||'')+'</b><p>'+O.esc(text)+'</p>'}
function fehler(x){var m=x&&x.message||String(x);if(wartet(M))U.spaeter=schluessel(M);if(m!=='closed'&&m!=='abgebrochen'){console.warn('RZ8',x);O.info(TX?tx('fehler',{e:(typeof AT3KLAR==='function'?AT3KLAR(m):m)}):(typeof AT3KLAR==='function'?AT3KLAR(m):m))}ende()}

function kasten(){U.offen='kasten';halt(true);var r=M,k=schluessel(r);return laden().then(function(){if(U.offen!=='kasten')return;if(!wartet(M)||schluessel(M)!==k){ende();return}
  var n=r.ids.length,H,kopf,leise;if(r.st===DA){kopf=tx(r.nacht?'nacht':'da');leise=r.nacht?tx('nacht.leise',{n:n}):n===1?tx('da.einer'):tx(r.karren.length>1?'da.leise.2':'da.leise',{n:n});H=knopf('rohr',tx('rohr'),tx('rohr.klein'),1)+knopf('blind',tx('blind'))}
  else if(r.st===KAMPF){kopf=tx('kampf');leise=tx('kampf.leise',{n:n});H=knopf('rohr',tx('ansehen'),tx('ansehen.klein'),1)+knopf('nur',tx('nur'))}
  else{kopf=tx('beute');leise=tx('beute.leise');H=knopf('rohr',tx('laden'),tx('laden.klein'),1)}
  var x=box('<b>'+O.esc(kopf)+'</b><p class="was">'+O.esc(r.ziel.name)+'</p><p class="leise">'+O.esc(leise)+'</p>'+H+knopf('spaeter',tx('spaeter')));
  klick(x,function(w){if(w==='rohr')buehne();else if(w==='spaeter'){U.spaeter=k;ende()}else nur(w==='blind')});O.sprich(kopf+'. '+r.ziel.name);warteBlick()}).catch(fehler)}

// ── Alles, was ein Schritt braucht, frisch aus dem Weltkern (die Uhr steht) ──
function skripte(L){return L.reduce(function(p,e){return p.then(function(){return O.skript(e[0],e[1])})},Promise.resolve())}
function werkzeug(){return skripte([['kampfanschluss.js','AT3Kampf'],['raubkampf.js','AT3RAUBKAMPF']]).then(function(){return root.AT3RAUBKAMPF.lade(true)}).then(function(){return skripte([['nachtregeln.js','AT3NACHTREGELN'],['beute.js','AT3BEUTE'],['raubmarkt.js','AT3RAUBMARKT']])}).then(function(){return Promise.all([O.json('daten/handlungen.json'),O.json('daten/angriffziel.json')])})}
// Bis der Weltkern im Stand st ist (oder einen neuen meldet): f(R) wahr
function bis(f,n){n=n||0;return O.kern.raubzug().then(function(R){if(f(R))return R;if(n>120)throw new Error('no answer');return new Promise(function(ja){root.setTimeout(ja,50)}).then(function(){return bis(f,n+1)})})}
function stand(){var W;return werkzeug().then(function(a){W=a;return O.kern.raubzug({stueck:1})}).then(function(R){if(!wartet(R)||!R.kader||!R.kader.length)return null;if(!R.stueck)throw new Error('no map');
  return (CACHE&&CACHE.q===R.q?Promise.resolve(CACHE.tot):O.kern.leute?O.kern.leute({frage:'ziel',k:R.ziel.k,dwi:1}).then(function(r){return r&&r.ort&&r.ort.dwi&&r.ort.dwi.tot||{}},function(){return{}}):Promise.resolve({})).then(function(tot){
   var B=root.AT3BETRIEBE,F=root.AT3RAUBFERNROHR,X={R:R,H:W[0],C:W[1],tot:tot,tick:O.kern.zustand.tick},K=schluessel(R).replace(':4:',':2:');
   if(CACHE&&CACHE.key===K){X.T=CACHE.T;X.auf=CACHE.auf;X.gegner=CACHE.gegner}
   else{var T0=ziel(B,O.seed,R,false);X.auf=F.auffallen({seed:O.seed,q:R.los,ziel:T0,trupp:R.kader.map(function(k){return{g:k.g}})});X.T=X.auf?ziel(B,O.seed,R,true):T0;if(R.st!==LAEDT){X.gegner=X.T.stufe?B.gegner(X.T,O.seed,{H:X.H,C:X.C,tot:tot}):[];CACHE={key:K,q:R.q,tot:tot,T:X.T,auf:X.auf,gegner:X.gegner}}}
   ['waren','tiere'].forEach(function(f){X.T[f].forEach(function(e){var n=R.ziel[f].filter(function(y){return y.w===e.w})[0];if(n)e.jetzt=n.jetzt})});
   X.platz=root.AT3FANGPLATZ.lesen(R.stueck,R.ziel.x,R.ziel.y,X.tick);return X})})}
// Datensatz für die Bühne: {st, …}, null = nichts mehr zu tun
function szene(X){if(!X)return null;var R=X.R;if(R.st===DA)return{st:DA,o:{platz:X.platz,ziel:X.T,gegner:X.gegner,trupp:R.kader.map(function(k){return{g:k.g,hp:k.hp}}),auffall:X.auf,seed:O.seed,bisNacht:bisNacht(X.tick),H:X.H,C:X.C}};
 if(R.st===KAMPF)return kampfauftrag(X).then(function(a){return{st:KAMPF,a:a}});
 return Promise.all([root.AT3RAUBMARKT.orte(R),R.karren.some(function(k){return k.zieher.art==='ochse'})&&O.kern.ochsen?O.kern.ochsen().then(function(o){return o&&o.tiere},function(){return[]}):[]]).then(function(a){return{st:LAEDT,o:{platz:X.platz,ziel:X.T,stuecke:R.stuecke||[],karren:gespanne(R,a[1]),orte:a[0],kennung:R.q}}})}
function kampfauftrag(X){return root.AT3RAUBKAMPF.vonZug(X.R,{platz:X.platz,ziel:X.T,welt:O.seed,gegner:X.gegner,H:X.H,C:X.C,tot:X.tot}).then(function(a){X.a=a;return a})}
function angriff(q){O.kern.befehl('rzWahl',{q:q,wahl:'angriff'});return bis(function(R){return !R||R.q!==q||R.st!==DA}).then(stand)}
function buche(X,erg){erg=kopie(erg);var A=root.AT3RAUBKAMPF,R=X.R,q=R.q,tot=A.tote(X.a,erg);O.kern.befehl('rzErgebnis',A.befehl(X.a,erg,{q:q,k:R.kampf.k,tag:Math.floor(X.tick/TAG)}));if(tot.length)O.kern.befehl('dwi',todBefehl(R,tot));CACHE=null;return bis(function(N){return !N||N.q!==q||N.st!==KAMPF})}

// ── Bühne ──
function buehne(){U.offen='buehne';lahm(tx(M.st===KAMPF?'laedt.kampf':M.st===LAEDT?'laedt.beute':'laedt'));var X=null,id='raubzug:'+M.q+':'+(++BNR);
 function weiter(){return stand().then(function(x){X=x;return szene(x)})}
 return weiter().then(function(s){if(!s){ende();return}var los=s;
  REGIE={laedt:TX,start:function(){var r=los;los=null;return Promise.resolve(r)},
   wahl:function(w){var q=X.R.q;if(w==='angriff')return angriff(q).then(function(x){X=x;return szene(x)});O.kern.befehl('rzWahl',{q:q,wahl:w});sag(tx(w==='nacht'?'wartet.nacht':'geht.heim'));return bis(function(R){return !R||R.q!==q||R.st!==DA}).then(function(){return null})},
   gekaempft:function(erg){return buche(X,erg).then(function(){return weiter()})},
   geladen:function(w){return laedtAuf(X.R,w).then(function(g){return g?weiter().then(function(s){if(s)s.satz=g;return s}):null})}};
  var p=root.AT3Kampf.fenster({id:id,modus:'raubzug',spec:{raub:1},trupp:X.R.kader.map(function(k){return k.g}),gegner:(X.gegner||[]).map(function(e){return e.kaempfer&&e.kaempfer.g})},{basis:'',v:O.V});zu();
  return p.then(function(r){return O.kern.raubzug().then(function(R){if(r.zurueck&&wartet(R))U.spaeter=schluessel(R);ende()})})}).catch(fehler)}
// rzLaden → '' = unterwegs, sonst der Satz, warum nicht
function laedtAuf(R,w){var q=R.q,l=kopie(w);O.kern.befehl('rzLaden',{q:q,l:l.l,stuecke:l.stuecke||[],tiere:l.tiere||[],nach:l.nach});return bis(function(N){return !N||N.q!==q||N.st!==LAEDT||N.meld&&N.meld.art==='rzLaden'&&!N.meld.ok&&N.n>R.n}).then(function(N){
  if(N&&N.q===q&&N.st===LAEDT){var g='lehnt.'+N.meld.grund;return tx(TX[g]!=null?g:'lehnt')}var o=(R.orte||[]).filter(function(e){return e.k===l.nach})[0],leer=!l.l.length&&!(l.stuecke||[]).length&&!(l.tiere||[]).length;sag(N&&N.st===STADT&&o?tx('faehrt.stadt',{ort:o.name}):tx(leer?'leer.heim':'faehrt.heim'));if(o)U.ort=o.name;return''})}

// ── Nur Ergebnis: Kampfkern, dann Tafel mit dem Knopf zum Aufladen ──
function nur(blind){U.offen='nur';lahm(tx('rechnet'));var X;return (blind?werkzeug().then(function(){return angriff(M.q)}):stand()).then(function(x){X=x;if(!x||x.R.st!==KAMPF)throw new Error('no fight');return kampfauftrag(x)}).then(function(a){return root.AT3RAUBKAMPF.nur(a,O.V)}).then(function(erg){return buche(X,erg).then(function(R){tafel(X,erg,R)})}).catch(fehler)}
function tafel(X,erg,R){U.offen='tafel';var e=O.esc,A=TX['aus.'+erg.ausgang]||TX['aus.verloren'],n={t:0,u:0,s:0},L=[],laden=R&&R.q===X.R.q&&R.st===LAEDT;erg.einheiten.forEach(function(u){if(u.team===1){n[u.tot?'t':u.unten?'u':'s']++;return}var z=u.tot?'tot':u.unten?'unten':u.schwer?'schwer':u.verletzt?'verletzt':'heil';L.push('<li'+(u.tot?' class="tot"':'')+'><span>'+e(u.name)+'</span><span>'+e(tx('mann.'+z))+'</span></li>')});
 if(n.t+n.u+n.s)L.push('<li><span>'+e(tx('wachen'))+'</span><span>'+e(tx('wachen.zahl',n))+'</span></li>');
 var d=box('<b>'+e(A[0])+'</b><p>'+e(A[1][X.R.kampf.k%A[1].length])+'</p><ul>'+L.join('')+'</ul>'+(laden?knopf('rohr',tx('laden'),tx('laden.klein'),1)+knopf('spaeter',tx('spaeter')):knopf('zu',tx('zurueck'),'',1)));
 klick(d,function(w){if(w==='rohr'){M=R;buehne()}else{if(w==='spaeter')U.spaeter=schluessel(R);ende()}});O.sprich(A[0])}

// ── Heimkehr ──
function heim(l){U.offen='heim';halt(true);return laden().then(function(){if(U.offen!=='heim')return;var e=O.esc,Z=abrechnung(l,function(w){return WAR[w]||w},tx),k=tx(titel(l)),d=box('<b>'+e(k)+'</b><p>'+e(tx('g.'+l.grund,{name:kurz(l.name),ort:U.ort||'the town'}))+'</p>'+(Z.length?'<ul>'+Z.map(function(z){return'<li'+(z[2]?' class="tot"':'')+'><span>'+e(z[0])+'</span><span>'+e(z[1])+'</span></li>'}).join('')+'</ul>':'')+
   '<p class="leise">'+e([l.heim?tx(l.heim===1?'alle1':'alle',{n:l.heim}):'',(l.waren||[]).length?tx('heim.stand'):''].filter(Boolean).join(' '))+'</p>'+knopf('zu',tx('gut'),'',1));U.heim=null;klick(d,ende);sag(k);warteBlick()}).catch(function(x){U.heim=null;fehler(x)})}

// ── Takt: nur solange etwas wartet ──
function warteBlick(){root.clearTimeout(U.uhr);U.uhr=root.setTimeout(blick,BLICK)}
function blick(){root.clearTimeout(U.uhr);U.uhr=0;if(!O)return;var w=U.offen,r=M;
 if(w){if((w==='kasten'||w==='heim')&&el('raubKasten')){if(w==='kasten'&&!wartet(r)){ende();return}if(fremdeFrage()){if(w==='kasten')U.spaeter=schluessel(r);else U.heim=M&&M.letzt;ende();return}warteBlick()}return}
 if(!bereit()){warteBlick();return}var L=lage({r:r,frei:frei(),spaeter:U.spaeter,heim:U.heim});
 if(L==='zettel')laden().then(function(){if(!U.offen&&wartet(M))zettel(M)},function(){});else zettel(null);
 if(L==='kasten'){kasten();return}if(L==='heim'){heim(U.heim);return}if(U.heim||wartet(r))warteBlick()}
// Jede Meldung des Weltkerns
function meld(m,o){O=o;var alt=M;M=m||null;if(!m)return;if(U.frisch){U.frisch=0;nachLaden(m)}
 if(m.st){U.kennt=m.q;if(alt&&alt.q===m.q&&alt.st===STADT&&m.st===HEIM&&m.grund!=='blocked')laden().then(function(){var w={ort:U.ort||'town',g:m.gold};sag(tx(m.gold?'verkauft':'unverkauft',w))},function(){})}
 else if(m.letzt&&U.kennt===m.letzt.q){U.kennt=null;var l=m.letzt;if(l.grund!=='recalled'||(l.tote||[]).length)U.heim=l}
 if(alt&&alt.spaeher&&!m.spaeher){var G=root.AT3SPIEL&&root.AT3SPIEL.glad,p=G&&G.per&&G.per[alt.spaeher.ids[0]];if(p)laden().then(function(){sag(tx('spaeher',{wer:p.name}))},function(){})}
 blick()}

// ══════ Im Kampffenster (kampffenster.js, Modus raubzug): eine Bühne für alle drei Bilder ══════
function start(a,K){var P=root.parent&&root.parent.AT3RAUBLAUF,R=P&&P.regie(),boot=D().getElementById('kfBoot'),em=boot&&boot.querySelector('em'),B={st:0};S._buehne=B;if(!R)return Promise.reject(new Error('no raid'));
 function warten(k){if(boot){boot.style.display='';if(em&&k)em.textContent=R.laedt[k]}}
 function weg(){if(boot)boot.style.display='none'}
 function fertig(zurueck){warten();K.melde({art:'ergebnis',ergebnis:{auftrag:a.id,zurueck:zurueck?1:0}})}
 function schritt(s){if(!s){fertig(false);return}B.st=s.st;
  if(s.st===DA)return K.hole('raubfernrohr').then(function(){var p=root.AT3RAUBFERNROHR.zeige(kopie(s.o));weg();return p}).then(function(w){if(!w){fertig(true);return}warten(w==='angriff'?'laedt.kampf':'laedt');return R.wahl(w).then(schritt)});
  if(s.st===KAMPF)return K.hole('raubkampf').then(function(){return new Promise(function(ja,nein){var X=Object.assign({},K,{melde:function(m){if(m.art==='ergebnis')ja(m.ergebnis)}});warten('laedt.kampf');root.AT3RAUBKAMPF.start(kopie(s.a),X).catch(nein)})}).then(function(erg){wieder();warten(erg.ausgang==='sieg'||erg.ausgang==='leer'?'laedt.beute':'laedt');return R.gekaempft(erg)}).then(function(n){raeumen();return schritt(n)});
  var b=null;return K.hole('fangplatz').then(function(){return K.hole('betriebplatz')}).then(function(){b=root.AT3BETRIEBPLATZ.mach(kopie(s.o.platz),kopie(s.o.ziel));return root.AT3BETRIEBPLATZ.lade(b)}).then(function(){return K.hole('raubladen')}).then(function(){var p=root.AT3RAUBLADEN.zeige(Object.assign({},s.o,{platz:b,ziel:kopie(s.o.ziel),karren:kopie(s.o.karren)}));weg();if(s.satz)hinweis(s.satz);return p}).then(function(w){if(!w){fertig(true);return}warten('laedt.beute');return R.geladen(w).then(schritt)})}
 // raubkampf.js nimmt den Ladeschirm weg, sobald gekämpft wird: für den Rest des Ablaufs wieder hinstellen
 function wieder(){if(boot&&!boot.isConnected)D().body.appendChild(boot)}
 function raeumen(){['rkTafel','rkSzene','rkFrage'].forEach(function(i){var e=D().getElementById(i);if(e)e.remove()});if(root.MG&&root.MG.s)root.MG.s.battle=null}
 function hinweis(t){var n=0;(function setz(){var e=D().querySelector('#rlF .satz');if(e)e.textContent=t;else if(++n<100)root.setTimeout(setz,50)})()}
 K.melde({art:'laeuft'});warten('laedt');return R.start().then(schritt)}

var S={lage:lage,schluessel:schluessel,wartet:wartet,uhrDanach:uhrDanach,bisNacht:bisNacht,posten:posten,ziel:ziel,gespanne:gespanne,abrechnung:abrechnung,titel:titel,todBefehl:todBefehl,meld:meld,oeffne:oeffne,regie:function(){return REGIE},start:start,_ui:U};
if(NODE)module.exports=S;else root.AT3RAUBLAUF=S;
})(typeof self!=='undefined'?self:globalThis);
