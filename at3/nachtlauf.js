// WAS DIE DATEI TUT: Die ganze Nachtarbeit als ein Ablauf (AT3 Schritt NA12, NACHTARBEIT_FAHRPLAN.md), self.AT3NACHTLAUF: Ziel → Weg → Haus → Kampf oder Flucht → Heimkehr. Zwei Teile in einer Datei:
// 1. Weltkern (nachtzug.js lädt sie bei der ersten Heimkehr): raeume(z, W) räumt ein, was der Trupp am Tor abliefert (W.depot): Gold → Kasse · Waren → Lagerhaus als Beute zum Hehlerwert (Fenced Goods) ·
//    gekaufte Stücke → Waffenkammer, und zwar genau das Stück, das der Käufer mitnahm (aufgehoben in waffenstand.js): gleiche Kennung, Zustand, Verbesserungen, Träger, Kills, Name. Bei Verkäufen aus der Zeit vor
//    NA12 gibt es nur Sorte, Güte und Name, daraus wird ein gebrauchtes Stück. Antwort null oder {gold, waren, wert, stuecke:[{id, def, kind, q, name, kills}], rest}; rest 1 = am Tor liegt noch etwas.
//    Nichts doppelt, nichts verloren: Alles liegt immer an genau einer Stelle, jeder Posten wird im selben Zug gebucht und vom Tor genommen. Ohne Platz (volle Kammer, volles Lager) bleibt er am Tor.
// 2. Spielseite: spiel.js lädt sie beim Start (mit ihr ist „Send someone tonight“ im Stadtprofil an) und reicht jede Meldung at3:nacht weiter: meld(m, o). o = {kern, karte(), json, skript, V, esc, info, sprich}.
//    Losgeschickt: Die Karte folgt dem Trupp (nachtweg.js NA9). An der Tür (Stand 3, 4): Die Weltuhr hält an, „Im Haus“ öffnet sich samt Szene von selbst (nachthaus.js NA10, NA17, NA9b). Bei They decide läuft die Uhr
//    weiter, weil der Weltkern entscheidet; zugesehen wird, wenn man dem Trupp folgt, sonst sagt es ein Zettel. Kampf (Stand 5, 6): ein Kasten, ansehen oder nur Ergebnis (nachtkampf.js NA11), danach das Hinausgehen.
//    Heimkehr: eine Tafel, was wohin kam; ein geholtes Stück geht mit einem Knopf wieder an den Marktstand.
//    Läuft gerade etwas anderes (Kampf, Frage, First Person, Fenster, Stadtansicht) oder hat der Spieler „Not now“ gewählt, hängt nur ein Zettel oben am Bild und die Weltuhr läuft: an der Tür warten sie drei Stunden, im Kampf einen Tag.
// Neu laden: Alles folgt aus dem Spielstand (z.gla.na). Im Haus derselbe Raum und dieselben Würfe, im Kampf gleicher Seed, gleiche Gegner, gleicher Ausgang; gebucht wird jeder Schritt sofort im Weltkern, genau einmal.
// Im Browser gemerkt (localStorage at3-nachtlauf): das Tempo, falls mitten in der angehaltenen Zeit neu geladen wird.
// Wiederverwendet: Ablauf, Uhrhalt und Zettel wie RZ8 und WL10, Einräumen wie WL9 (wegheim.js), Lagerhaus LB3, Waffenkammer WS0, Marktstand WK1.
// Kosten: nichts je Bild oder Tick; ein Blick alle 500 ms nur, solange etwas wartet. Haus und Kampf laden erst, wenn sie gebraucht werden. Notausschalter ?na12=0, ?na=0: nicht geladen, kein Knopf, die Beute bleibt am Tor.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',GEH={};if(!NODE&&root.AT3NACHTLAUF)return;
var AUS=/[?&]na(12)?=0(?![0-9])/.test(Q);
var TUER=3,HAUS=4,KAMPF=5,GASSE=6,HEIM=7,BLICK=500,MERK='at3-nachtlauf';
var HEHLER=25,GEBRAUCHT=.75;      // Vorschläge (Regel 11): Hehlerwert in Prozent wie bei Überfällen; Zustand eines Stücks, das vor NA12 verkauft wurde
function kopie(x){return JSON.parse(JSON.stringify(x))}

// ══════ 1. Weltkern: einräumen ══════
function mod(g,f){if(root[g])return root[g];if(NODE)return require('./'+f);if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
var PREIS=null;
function preise(){if(PREIS)return PREIS;var d;if(NODE)d=require('./daten/waren.json');else{var x=new XMLHttpRequest();x.open('GET','daten/waren.json'+Q,false);x.send();d=JSON.parse(x.responseText)}PREIS={};d.waren.forEach(function(w){PREIS[w.id]=[w.name,+w.preis||1]});return PREIS}
// Verkauft, bevor es wv.auf gab: aus dem, was das Protokoll noch weiß
function ersatz(d){var mx=100+(d.q|0)*10,s={id:d.id,kind:d.kind,def:d.def,q:d.q|0,durability:Math.round(mx*GEBRAUCHT),maxDurability:mx,up:{sharp:0,durable:0,balance:0,penetration:0},src:'old',forgedDay:Math.max(0,d.tag|0)};
 if(d.kind==='armor')s.material='leather';if(d.name)s.story={acquired:s.forgedDay,owners:[],owner:null,fights:0,wins:0,kills:0,stage:0,name:String(d.name).slice(0,80),events:[]};return s}
function raeume(z,W){var v=W&&W.depot;if(AUS||!v||!z.gla||!z.gla.platz)return null;var R={gold:0,waren:0,wert:0,stuecke:[],rest:0},L=mod('AT3LAGER','lagerhaus.js'),WF=mod('AT3WAFFEN','waffen.js'),ST=mod('AT3STAND','waffenstand.js'),B=mod('AT3BAU','bau.js');
 if(v.gold&&(z.bau||B)){if(!z.bau)z.bau=B.neu();z.bau.gold+=v.gold;z.bau.zaehler=(z.bau.zaehler|0)+1;R.gold=v.gold;v.gold=0}
 if(v.waren.length&&L){var P=null;try{P=preise()}catch(e){if(root.console)console.warn('Night work goods:',e)}
  if(P)v.waren=v.waren.filter(function(e){var p=P[e[0]]||[L.huebsch(e[0]),1],g=Math.round(e[1]*p[1]*HEHLER/100);if(!L.beuteRein(z,e[0],String(p[0]).slice(0,40),e[1],g,{art:'n',ort:''}))return true;R.waren+=e[1];R.wert+=g;return false})}
 if(v.stuecke.length&&z.wk&&WF&&!WF.AUS)v.stuecke=v.stuecke.filter(function(d){if(z.wk.teile.length>=WF.MAX)return true;var s=ST&&ST.aufgehoben(z,d.id)||ersatz(d),id=WF.rein(z,s);if(!id)return true;if(ST)ST.vergiss(z,d.id);var h=s.story||{};
  R.stuecke.push({id:id,def:s.def,kind:s.kind,q:s.q,name:h.name||'',kills:h.kills|0});return false});
 if(!v.gold&&!v.waren.length&&!v.stuecke.length)W.depot=null;else R.rest=1;
 return R.gold||R.waren||R.stuecke.length||!W.depot?R:null}

// ══════ 2. Spielseite, reine Rechnung (auch in Node, tests/at3-na12.cjs) ══════
function imHaus(r){return !!r&&(r.st===TUER||r.st===HAUS)&&!!r.N}
function imKampf(r){return !!r&&(r.st===KAMPF||r.st===GASSE)&&!!r.kampf}
function wartet(r){return imHaus(r)||imKampf(r)}
function schluessel(r){return r.q+(imKampf(r)?':k'+r.kampf.i:':h')}
// Was gehört jetzt auf den Schirm? {r, frei (nichts anderes offen), spaeter (Schlüssel), heim, folgt (die Karte folgt dem Trupp)}
function lage(o){var r=o.r;if(o.heim)return o.frei?'heim':'';if(!wartet(r))return'';if(!o.frei||o.spaeter===schluessel(r)||imHaus(r)&&r.wie&&!o.folgt)return'zettel';return imHaus(r)?'haus':'kasten'}
// Tempo nach dem Neuladen: nur, wenn derselbe Einsatz die Uhr angehalten hatte und sie noch steht
function uhrDanach(m,r,tempo){return m&&r&&m.q===r.q&&!tempo&&m.tempo>=1&&m.tempo<=10?m.tempo|0:0}
function gross(s){s=String(s||'');return s.charAt(0).toUpperCase()+s.slice(1)}
function stueckName(s,n){return s.name||gross(n(s.def))}
function titel(l){var d=l.daheim;return !l.heim?'heim.tot':d&&d.stuecke.length?'heim.stueck':l.grund==='beaten'?'heim.geschlagen':d&&(d.gold||d.waren)?'heim.beute':'heim.leer'}
// Zeilen der Heimkehr: [Text, Wert, rot]. n(def) = Name der Sorte
function abrechnung(l,n,t){var Z=[],d=l.daheim;if(d){d.stuecke.forEach(function(s){Z.push([stueckName(s,n)+(s.kills?' '+t('z.kills',{n:s.kills}):''),t('z.kammer')])});if(d.gold)Z.push([t('z.gold'),t('z.kasse',{n:d.gold})]);if(d.waren)Z.push([t('z.waren',{n:d.waren}),t('z.lager',{n:d.wert})]);if(d.rest)Z.push([t('z.voll'),t('z.tor')])}
 if(l.rest)Z.push([t('z.rest'),String(l.rest)]);if(l.brief)Z.push([t('z.brief'),t('z.kasse',{n:l.brief})]);
 (l.opfer||[]).slice(0,4).forEach(function(o){Z.push([o.name||t('z.jemand'),t('z.opfer')])});if((l.opfer||[]).length>4)Z.push([t('z.mehr'),String(l.opfer.length-4)]);
 (l.tote||[]).forEach(function(x){Z.push([t('z.tot',{name:x}),'☠',1])});return Z}

// ══════ Spielseite ══════
var TX=null,KT=null,LAD=null,NAMEN=null,O=null,M=null,U={offen:'',spaeter:'',heim:null,kennt:null,uhr:0,halt:false,soll:0,ab:0,tempo:0,frisch:1,seit:0,da:false,post:0};
function D(){return root.document}
function el(id){return D().getElementById(id)}
function fuell(s,w,nr){if(Array.isArray(s))s=s[(nr>>>0)%s.length];return String(s).replace(/\{(\w+)\}/g,function(_,n){return w&&w[n]!=null?w[n]:''})}
function tx(k,w,nr){return TX&&TX[k]!=null?fuell(TX[k],w,nr):k}
function sorte(d){return NAMEN&&NAMEN[d]||d}
function laden(){return LAD||(LAD=Promise.all([O.json('sprache/nachtlauf-en.json'),O.json('sprache/nachtkampf-en.json'),O.json('sprache/kunden-en.json').catch(function(){return{}})]).then(function(a){TX=a[0];KT=a[1];NAMEN=a[2].stueck||{};stil()},function(e){LAD=null;throw e}))}
function stil(){if(el('na12Css'))return;var s=D().createElement('style');s.id='na12Css';
 s.textContent='#nachtKasten .arena-frage-box{box-sizing:border-box;max-height:100%;overflow-y:auto}#nachtKasten p{margin:6px 0}#nachtKasten .was{font-size:23px;line-height:1.05}#nachtKasten .knopf{display:block;width:100%;min-height:48px;margin:8px 0 0}#nachtKasten .knopf small{display:block;font-size:.8em;opacity:.85}#nachtKasten .haupt{min-height:62px;font-size:25px;line-height:1;background:var(--blut);color:#f6ecd0}'+
  '#nachtKasten ul{list-style:none;margin:8px 0;padding:0;text-align:left}#nachtKasten li{display:flex;justify-content:space-between;gap:12px;padding:4px 0;border-top:2px dotted var(--papier2)}#nachtKasten li span:last-child{text-align:right}#nachtKasten li.tot{color:var(--blut)}'+
  '#nachtZettel{position:fixed;z-index:44;top:calc(max(8px,env(safe-area-inset-top)) + 206px);left:50%;transform:translateX(-50%);width:max-content;max-width:calc(100% - 16px);min-height:44px;font-size:18px;line-height:1.1}';D().head.appendChild(s)}

// Ist gerade nichts anderes offen? (wie raublauf.js)
function fremdeFrage(){return[].some.call(D().querySelectorAll('.arena-frage'),function(e){return e.id!=='nachtKasten'})}
function frei(){var S=root.AT3SPIEL,K=root.AT3Kampf;if(D().hidden||K&&K.offen||S&&S.fp&&S.fp()||fremdeFrage())return false;
 var e=D().elementFromPoint(root.innerWidth/2,root.innerHeight/2);for(;e&&e!==D().body;e=e.parentElement){var c=root.getComputedStyle(e);if(c.position==='fixed'&&+c.zIndex>=45)return false}return true}
// Weltuhr: ein Halt vom Öffnen bis zum Ende; danach erst wieder halten, wenn der Weltkern das alte Tempo gemeldet hat (wie raublauf.js)
function laeuftWieder(v){U.soll=v;U.ab=Date.now()}
function bereit(){if(U.soll&&(root.AT3SPIEL.tempo()||Date.now()-U.ab>3000))U.soll=0;return !U.soll}
function halt(an){if(U.halt===an)return;U.halt=an;var S=root.AT3SPIEL;if(an){var v=U.tempo=S.tempo();try{if(v&&M&&M.q)root.localStorage.setItem(MERK,JSON.stringify({q:M.q,tempo:v}))}catch(e){}S.uhrHalt(true)}
 else{S.uhrHalt(false);laeuftWieder(U.tempo);try{root.localStorage.removeItem(MERK)}catch(e){}}}
function nachLaden(r){var m=null;try{m=JSON.parse(root.localStorage.getItem(MERK)||'null')}catch(e){}if(!m||!r||m.q!==(r.q||r.letzt&&r.letzt.q))return;var v=uhrDanach(m,{q:m.q},root.AT3SPIEL.tempo());try{root.localStorage.removeItem(MERK)}catch(e){}if(v){O.kern.befehl('tempo',v);laeuftWieder(v)}}
function sag(s){O.info(s);O.sprich(s)}
function weg(){var K=O.karte&&O.karte();return K&&K.nachtweg?K.nachtweg():null}
function folgt(){var w=weg();return !!(w&&w.folgt())}
// Gerade losgeschickt: Stadtansicht zu, die Karte folgt dem Trupp. nachtweg.js lädt erst mit dem ersten Trupp, darum kurz warten
function folge(q,n){if(!M||M.q!==q||M.st>2||n>60)return;var w=weg();if(w&&w.trupp()&&w.trupp().q===q){if(root.AT3STADTANSICHT)root.AT3STADTANSICHT.zu();w.folgen(true)}else root.setTimeout(function(){folge(q,n+1)},200)}

function zettel(r){var z=el('nachtZettel');if(!r){if(z)z.remove();return}if(!z){z=D().createElement('button');z.type='button';z.id='nachtZettel';z.className='knopf';z.onclick=function(){oeffne()};D().body.appendChild(z)}
 var s=tx(imKampf(r)?'zettel.kampf':r.wie?'zettel.auto':'zettel.tuer',{name:r.name});if(z.textContent!==s)z.textContent=s}
// Zettel angetippt: wartet der Trupp, geht es weiter → wahr
function oeffne(){if(!wartet(M))return false;if(!bereit()){root.setTimeout(oeffne,100);return true}if(!U.offen&&!(root.AT3Kampf&&root.AT3Kampf.offen)&&!fremdeFrage()){U.spaeter='';if(imHaus(M))haus();else kasten()}return true}
function box(html){zu();var d=D().createElement('div');d.id='nachtKasten';d.className='arena-frage';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.innerHTML='<div class="arena-frage-box">'+html+'</div>';D().body.appendChild(d);zettel(null);return d}
function zu(){var d=el('nachtKasten');if(d)d.remove()}
function knopf(k,text,klein,haupt){return'<button type="button" class="knopf'+(haupt?' haupt':'')+'" data-na12="'+k+'">'+O.esc(text)+(klein?'<small>'+O.esc(klein)+'</small>':'')+'</button>'}
function klick(d,f){d.onclick=function(ev){var b=ev.target.closest&&ev.target.closest('[data-na12]');if(b){d.onclick=null;f(b.dataset.na12)}}}
function liste(L){return L.length?'<ul>'+L.map(function(z){return'<li'+(z[2]?' class="tot"':'')+'><span>'+O.esc(z[0])+'</span><span>'+O.esc(z[1])+'</span></li>'}).join('')+'</ul>':''}
function ende(){zu();U.offen='';if(root.AT3NACHTHAUS)root.AT3NACHTHAUS.loesen();halt(false);blick()}
function lahm(text){var d=el('nachtKasten')||box('');d.onclick=null;d.querySelector('.arena-frage-box').innerHTML='<b>'+O.esc(M&&M.name||'')+'</b><p>'+O.esc(text)+'</p>'}
function fehler(x){var m=x&&x.message||String(x);if(wartet(M))U.spaeter=schluessel(M);if(m!=='closed'&&m!=='abgebrochen'){console.warn('NA12',x);O.info(TX?tx('fehler',{e:(typeof AT3KLAR==='function'?AT3KLAR(m):m)}):(typeof AT3KLAR==='function'?AT3KLAR(m):m))}ende()}
function bis(f,n){n=n||0;return O.kern.nacht().then(function(R){if(f(R))return R;if(n>160)throw new Error('no answer');return new Promise(function(ja){root.setTimeout(ja,50)}).then(function(){return bis(f,n+1)})})}

// ── Im Haus: nachthaus.js spielt alles, hier nur Uhr und Übergang. Regeln zuerst: Bei der Automatik meldet der Weltkern schon Züge, während das Haus noch lädt ──
function haus(){U.offen='haus';U.seit=Date.now();U.da=false;var q=M.q;if(!M.wie)halt(true);zettel(null);
 return laden().then(function(){return O.skript('nachtregeln.js','AT3NACHTREGELN')}).then(function(){return O.skript('nachthaus.js','AT3NACHTHAUS')}).then(function(){if(U.offen!=='haus')return;var N=root.AT3NACHTHAUS;
  return N.verbinde(O.kern,{fertig:function(){if(U.offen!=='haus')return;N.loesen();U.offen='danach';bis(function(R){return !R||R.q!==q||!imHaus(R)}).then(function(R){M=R;if(imKampf(R))kasten();else ende()}).catch(fehler)}})}).then(function(an){if(an===false)throw new Error('off');warteBlick()}).catch(fehler)}

// ── Kampf ──
function kasten(){U.offen='kasten';halt(true);var r=M,k=schluessel(r);return laden().then(function(){if(U.offen!=='kasten')return;if(!imKampf(M)||schluessel(M)!==k){ende();return}var g=r.st===GASSE,n=r.kampf.gegner.length,w={name:r.name,ort:r.ort,n:n,m:r.ids.length};
  klick(box('<b>'+O.esc(tx(g?'gasse':'kampf'))+'</b><p class="was">'+O.esc(tx('zahl',w))+'</p><p class="leise">'+O.esc(tx(g?'gasse.leise':'kampf.leise',w,r.kampf.seed))+'</p>'+knopf('sehen',tx('ansehen'),tx(g?'ansehen.gasse':'ansehen.klein'),1)+knopf('nur',tx('nur'))+knopf('spaeter',tx('spaeter'))),function(b){if(b==='spaeter'){U.spaeter=k;ende()}else kampf(b==='sehen')});
  O.sprich(tx(g?'gasse':'kampf'));warteBlick()}).catch(fehler)}
function kampf(sehen){U.offen='kampf';lahm(tx(sehen?'laedt':'rechnet'));var K,a,q=M.q,i=M.kampf.i;
 return O.skript('nachtkampf.js','AT3NACHTKAMPF').then(function(){K=root.AT3NACHTKAMPF;return K.vonKern(O.kern)}).then(function(x){a=x;if(!sehen)return K.nur(a,O.V);var p=K.oeffne(a,{v:O.V});zu();return p}).then(function(erg){
  O.kern.befehl('naErgebnis',K.befehl(a,erg));return bis(function(R){return !R||R.q!==q||!imKampf(R)||R.kampf.i!==i}).then(function(R){M=R;if(!sehen){if(!R||!R.st)U.heim=U.kennt=null;tafel(a,erg);return}      // alle tot: steht schon auf dieser Tafel
   return abgang(R,erg).then(ende)})}).catch(fehler)}
// Nach dem angesehenen Kampf sieht man sie aus dem Haus kommen. Nur Schmuck: Geht etwas schief, geht es ohne weiter
function abgang(R,erg){if(!R||R.st!==HEIM||!R.N||!R.ids.length)return Promise.resolve();
 return O.skript('nachthaus.js','AT3NACHTHAUS').then(function(){return Promise.all(R.ids.map(function(id){return O.kern.glaDaten({person:id}).then(function(r){return{id:id,g:r&&r.g,name:r&&r.g&&r.g.name}})}))}).then(function(L){
  var p=root.AT3NACHTHAUS.abgang({q:R.q+':ab',haus:R.haus,N:R.N,wie:'',leute:L.filter(function(m){return m.g}),laut:erg.ausgang==='entwischt'?1:0});return Promise.race([p,new Promise(function(ja){root.setTimeout(ja,14000)})])}).then(function(){root.AT3NACHTHAUS.schliessen()}).catch(function(e){console.warn('NA12',e)})}
function tafel(a,erg){U.offen='tafel';var A=KT.aus[erg.ausgang]||KT.aus.verloren,n={tot:0,unten:0,steht:0},L=[],vb=erg.ausgang==='verloren'||erg.ausgang==='entwischt';erg.einheiten.forEach(function(u){if(u.team===1){n[u.tot?'tot':u.unten?'unten':'steht']++;return}L.push([u.name,KT.mann[u.tot?'tot':u.unten?(vb?'zurueck':'unten'):u.schwer?'schwer':u.verletzt?'verletzt':'heil'],u.tot||u.unten&&vb])});L.push([tx('andere'),fuell(KT.zaehl,n)]);
 klick(box('<b>'+O.esc(A[0])+'</b><p>'+O.esc(fuell(A[1],{},erg.einheiten.length))+'</p>'+liste(L)+knopf('zu',tx('zurueck'),'',1)),ende);O.sprich(A[0]);warteBlick()}

// ── Heimkehr ──
function heim(l){U.offen='heim';halt(true);return laden().then(function(){if(U.offen!=='heim')return;var S=l.daheim&&l.daheim.stuecke||[],k=titel(l),nr=l.wahlen+l.laut;
  U.heim=null;klick(box('<b>'+O.esc(tx(k))+'</b><p>'+O.esc(tx(l.heim?'g.'+l.grund:'g.tot',{name:l.name,ort:l.ort||'the town'},nr))+'</p>'+(k==='heim.stueck'?'<p class="leise">'+O.esc(tx(l.tot?'stueck.tot':'stueck.leise',{name:l.name},nr))+'</p>':'')+liste(abrechnung(l,sorte,tx))+
   (S.length?knopf('stand',tx(S.length>1?'stand.n':'stand'),tx('stand.klein'),1):'')+knopf('zu',tx('gut'),'',!S.length)),function(w){if(w==='stand'){O.kern.befehl('standHin',{ids:S.map(function(s){return s.id})});sag(tx('stand.da',{was:S.map(function(s){return stueckName(s,sorte)}).join(', ')}))}ende()});O.sprich(tx(k));warteBlick()}).catch(function(x){U.heim=null;fehler(x)})}

// ── Takt: nur solange etwas wartet ──
function warteBlick(){root.clearTimeout(U.uhr);U.uhr=root.setTimeout(blick,BLICK)}
function blick(){root.clearTimeout(U.uhr);U.uhr=0;if(!O)return;var w=U.offen,r=M;
 if(w==='haus'){var N=root.AT3NACHTHAUS,da=!!(N&&N.probe.da);if(da)U.da=true;      // geschlossen, ohne dass die Nacht zu Ende ist, oder nie aufgegangen: Zettel statt stehender Uhr
  if(!da&&(U.da||Date.now()-U.seit>30000)){if(imHaus(r))U.spaeter=schluessel(r);ende();return}warteBlick();return}
 if(w){if(w==='kasten'&&el('nachtKasten')){if(!imKampf(r)){ende();return}if(fremdeFrage()){U.spaeter=schluessel(r);ende();return}warteBlick()}return}
 if(!bereit()){warteBlick();return}var L=lage({r:r,frei:frei(),spaeter:U.spaeter,heim:U.heim,folgt:folgt()});
 if(L==='zettel')laden().then(function(){if(!U.offen&&wartet(M))zettel(M)},function(){});else zettel(null);
 if(L==='haus'){haus();return}if(L==='kasten'){kasten();return}if(L==='heim'){heim(U.heim);return}if(U.heim||wartet(r))warteBlick()}
// Jede Meldung des Weltkerns
function meld(m,o){O=o;var alt=M,p=m&&m.meld;M=m||null;if(!m)return;if(U.frisch){U.frisch=0;nachLaden(m)}
 if(m.st){U.kennt=m.q;if(m.st===1&&(!alt||alt.q!==m.q)&&p&&p.art==='naLos'&&p.ok&&p.q===m.q)folge(m.q,0)}      // meld steht nicht im Spielstand: nach dem Neuladen springt die Karte nicht
 else if(m.letzt&&U.kennt===m.letzt.q){U.kennt=null;var l=m.letzt;if(l.grund!=='recalled'||(l.tote||[]).length)U.heim=l}
 if(p&&p.art==='post'&&p.daheim&&p.tick!==U.post){U.post=p.tick;laden().then(function(){var d=p.daheim;if(d.gold)sag(tx('post.gold',{n:d.gold}));else sag(tx('post'))},function(){})}
 blick()}

var S={get AUS(){return AUS},schalter:function(v){AUS=!!v},HEHLER:HEHLER,raeume:raeume,ersatz:ersatz,lage:lage,schluessel:schluessel,wartet:wartet,uhrDanach:uhrDanach,abrechnung:abrechnung,titel:titel,meld:meld,oeffne:oeffne,_ui:U};
if(NODE)module.exports=S;else root.AT3NACHTLAUF=S;
})(typeof self!=='undefined'?self:globalThis);
