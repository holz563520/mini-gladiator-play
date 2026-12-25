// WAS DIE DATEI TUT: Der ganze Überfall der Wegelagerer als ein Ablauf (AT3 Schritt WL10, WEGELAGERER_FAHRPLAN.md), self.AT3WEGLAUF: jemand kommt → Fernrohr → Kampf → Beute und Zeugen → Versteck → Alarm → Umzug.
// spiel.js lädt die Datei mit der ersten Bande und reicht jede Meldung at3:wegelager weiter: meld(m, o). o = {kern, anschluss(), json, skript, V, esc, info, sprich}.
// Kommt jemand (Stand 3) oder wartet ein Kampf (Stand 4), geht ein Kasten mit einem großen Knopf auf. Läuft etwas anderes (Kampf, Frage, First Person, Fenster, Straßenwahl) oder hat der Spieler „Not now“ gewählt,
//   hängt nur ein Zettel oben am Bild und die Weltuhr läuft: Reisende ziehen dann nach 600 Ticks weiter. Im offenen Kasten und in der Bühne steht sie. Sind Soldaten zum Versteck unterwegs, sagt es ein Zettel mit Restzeit.
// Die Bühne: ein einziges Kampffenster für Fernrohr und Kampf (Modus „wegelager“, start(a, K) läuft darin und fragt nach jedem Schritt die Regie der Spielseite), damit 1.0 nur einmal lädt.
// Nichts doppelt, nichts verloren: Beim Angriff geht die Ladung, wie das Fernrohr sie sah, im selben Befehl in den Spielstand (kampf.ladung). Kennt der Marktkern sie noch nicht (er legt sie erst am Ende des Abfahrtstags
//   fest, das trifft die meisten), sind die Kisten zugenagelt: Ochsen und Karren gibt es gleich, die Ware kommt ins Versteck, sobald sie feststeht. Weggenommen wird sie im Marktkern (raub), damit sie am Ziel fehlt.
//   Der Eintrag dazu steht im Spielstand (offen, wegelager.js) und wird erst danach abgehakt; Wegnehmen schadet beim zweiten Mal nicht. Verliert die Bande, kommt die Ware auch am Ziel nicht an.
//   Neu geladen am Fernrohr: dieselbe Gruppe wartet. Neu geladen im Kampf: gleicher Seed, gleiche Gegner, gleicher Platz, gleiche Tageszeit, gleicher Ausgang.
// Kosten: nichts je Bild oder Tick; ein Blick alle 500 ms nur, solange etwas wartet oder Soldaten unterwegs sind. Fernrohr, Kampf und Beute laden erst mit dem ersten Fund.
// Im Browser gemerkt (localStorage at3-weglauf): das Tempo, falls mitten in der angehaltenen Zeit neu geladen wird. Im Spielstand nur kampf.ladung, kampf.ri und offen (wegelager.js), alle freiwillig.
// Wiederverwendet: Ablauf, Uhrhalt und Zettel wie TF8 und RZ8, Fernrohr WL5, Kampf WL7 und KF19b, Beute WL2, Versteck WL8, Straßenwahl WL6. Notausschalter ?wl10=0, ?wl=0: nicht geladen, Funde ziehen weiter.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports;if(!NODE&&root.AT3WEGLAUF)return;
var LAUERT=2,FUND=3,KAMPF=4,HEIMWEG=6,BLICK=500,MERK='at3-weglauf',NAH=1500;
function kopie(x){return JSON.parse(JSON.stringify(x))}

// ══════ Reine Rechnung (auch in Node, tests/at3-wl10.cjs) ══════
function wartet(r){return !!r&&(r.st===FUND&&!!r.fund||r.st===KAMPF&&!!r.kampf)}
function schluessel(r){return r.q+':'+r.st+':'+(r.st===FUND?r.fund.soldaten+'.'+r.fund.kenn+'.'+r.fund.t:r.kampf.k)}
// Was gehört jetzt auf den Schirm? {r, frei (nichts anderes offen), spaeter (Schlüssel), heim, alarm (Soldaten unterwegs zum Versteck)}
function lage(o){if(o.heim)return o.frei?'heim':'';if(wartet(o.r))return o.frei&&o.spaeter!==schluessel(o.r)?'kasten':'zettel';return o.r&&o.r.st===LAUERT&&o.alarm?'alarm':''}
// Tempo nach dem Neuladen: nur, wenn dieselbe Bande die Uhr angehalten hatte und sie noch steht
function uhrDanach(m,r,tempo){return m&&r&&m.q===r.q&&!tempo&&m.tempo>=1&&m.tempo<=10?m.tempo|0:0}
// Antwort „ladung“ des Marktkerns (ein Eintrag) ↔ [[Ware, Name, Menge, Wert]] im Spielstand
function ladungFest(e){return e&&e.st===0&&Array.isArray(e.waren)?e.waren.filter(function(w){return w.m>0}).slice(0,64).map(function(w){return[String(w.id).slice(0,40),String(w.name||w.id).slice(0,80),+w.m,Math.max(0,+w.wert||0)]}):[]}
function ladungFrei(L){return L?{waren:L.map(function(e){return{id:e[0],name:e[1],m:e[2],wert:e[3]}})}:null}
// Kader → Seite „blau“ (Herkunft wie suchlauf.js)
function mannschaft(kader){return kader.map(function(k){var h=k.her&&k.her.name&&k.her.ortId!=null?k.her:{art:'schule',ortId:0,name:'The Ludus'},b=k.geb&&k.geb.name&&k.geb.ortId!=null?k.geb:{ortId:h.ortId,name:h.name};
 return{kaempfer:{id:String(k.g.id),name:k.g.name,art:'human',herkunft:{art:h.art||'stadt',ortId:h.ortId,name:h.name},geburtsort:b,g:k.g},reihe:'front'}})}
// Kampfergebnis → Befehl wlErgebnis (gebucht wird im Weltkern, genau einmal je k). WB = wegbeute.js
function befehl(R,erg,KA,WB){var g=R.gruppe,s=erg.sieger;return{q:R.q,k:R.kampf.k,sieger:s===0||s===1?s:2,beute:WB.beute(g,ladungFrei(R.kampf.ladung),erg),zeugen:WB.zeugen(g,erg),wk:{kills:KA.kills(erg)},
  einheiten:erg.einheiten.filter(function(u){return u.team===0}).map(function(u){var d=KA.tod(erg,u);return{key:String(u.key),g:u.g||null,tot:!!u.tot,unten:!!u.unten,leben:+u.leben||0,verletzt:!!u.verletzt,schwer:!!u.schwer,verletzungen:u.verletzungen||[],ursache:u.ursache||'',toeter:d.toeter,waffe:d.waffe,taten:u.taten}})}}
function auftragId(R){return'wl:'+R.q+':'+R.kampf.k}
// Zeilen [Text, Wert]: was der Überfall gebracht hat
function beuteZeilen(b,t){var Z=[];if(b.ochsen.length)Z.push([t(b.ochsen.length>1?'b.ochsen':'b.ochse'),b.ochsen.length>1?String(b.ochsen.length):b.ochsen[0].name]);if(b.karren)Z.push([t(b.karren>1?'b.karren.n':'b.karren'),String(b.karren)]);
 b.waren.slice().sort(function(p,q){return q[3]-p[3]}).slice(0,4).forEach(function(e){Z.push([e[1],String(e[2])])});if(b.waren.length>4)Z.push([t('b.mehr'),String(b.waren.slice().sort(function(p,q){return q[3]-p[3]}).slice(4).reduce(function(s,e){return s+e[2]},0))]);
 if(b.stuecke.length)Z.push([t('b.stuecke'),String(b.stuecke.length)]);if(b.gold)Z.push([t('b.gold'),String(b.gold)]);return Z}
// Zeilen der Einträge „stored“ (wegheim.js): was daheim angekommen ist
function daheim(e,t){var Z=[];if(e.stall)Z.push([t(e.stall>1?'b.ochsen':'b.ochse'),t('d.stall',{n:e.stall})]);if(e.beast)Z.push([t(e.beast>1?'b.ochsen':'b.ochse'),t('d.beast',{n:e.beast})]);if(e.rabies)Z.push([t(e.rabies>1?'b.ochsen':'b.ochse'),t('d.rabies',{n:e.rabies,g:e.erloes})]);
 if(e.waren)Z.push([t('d.waren'),t('d.stand',{n:e.waren})]);if(e.karren)Z.push([t(e.karren>1?'b.karren.n':'b.karren'),t('d.stand',{n:e.karren})]);if(e.stuecke)Z.push([t('b.stuecke'),t('d.kammer',{n:e.stuecke})]);if(e.gold)Z.push([t('b.gold'),t('d.kasse',{n:e.gold})]);return Z}
// WL13: Rabies sagt, warum er für geraubte Ochsen so wenig zahlt (leer, wenn er keine gekauft hat)
function rabiesSagt(e){return e&&e.rabies?tx('rabies.sagt',{g:e.erloes},Math.floor(e.tick/500)):''}
function neueNotizen(alt,neu){var S={};(alt&&alt.log||[]).forEach(function(e){S[JSON.stringify(e)]=1});return(neu.log||[]).filter(function(e){return !S[JSON.stringify(e)]})}
// Kommt gerade jemand mit Schwertern zu diesem Versteck? Zeuge, Sammeln, Marsch (Stufe 0 bis 3)
function gefahr(W,r,tick){if(!W||!r||r.st<LAUERT||r.st>=HEIMWEG)return null;var a=W.modell(r,{tick:tick,nah:NAH}).alarm;return a&&a.st<4?a:null}

// ══════ Spielseite ══════
var TX=null,LAD=null,O=null,M=null,REGIE=null,BNR=0,U={offen:'',spaeter:'',weg:'',heim:null,kennt:null,uhr:0,halt:false,soll:0,ab:0,tempo:0,frisch:1};
function D(){return root.document}
function el(id){return D().getElementById(id)}
function tx(k,w,nr){var s=TX&&TX[k];if(s==null)return k;if(Array.isArray(s))s=s[(nr>>>0)%s.length];return String(s).replace(/\{(\w+)\}/g,function(_,n){return w&&w[n]!=null?w[n]:''})}
function laden(){return LAD||(LAD=O.json('sprache/weglauf-en.json').then(function(j){TX=j;stil();return O.skript('wegversteck.js','AT3WEGVERSTECK').catch(function(){})},function(e){LAD=null;throw e}))}
function stil(){if(el('wl10Css'))return;var s=D().createElement('style');s.id='wl10Css';
 s.textContent='#wegKasten .arena-frage-box{box-sizing:border-box;max-height:100%;overflow-y:auto}#wegKasten p{margin:6px 0}#wegKasten .was{font-size:23px;line-height:1.05}#wegKasten .warn{color:var(--blut)}#wegKasten .knopf{display:block;width:100%;min-height:48px;margin:8px 0 0}#wegKasten .knopf small{display:block;font-size:.8em;opacity:.85}#wegKasten .haupt{min-height:62px;font-size:25px;line-height:1;background:var(--blut);color:#f6ecd0}'+
  '#wegKasten ul{list-style:none;margin:8px 0;padding:0;text-align:left}#wegKasten li{display:flex;justify-content:space-between;gap:12px;padding:4px 0;border-top:2px dotted var(--papier2)}#wegKasten li span:last-child{text-align:right}#wegKasten li.tot{color:var(--blut)}'+
  '#wegZettel{position:fixed;z-index:44;top:calc(max(8px,env(safe-area-inset-top)) + 156px);left:50%;transform:translateX(-50%);width:max-content;max-width:calc(100% - 16px);min-height:44px;font-size:18px;line-height:1.1}#wegZettel.rot{background:var(--blut);color:#f6ecd0}';D().head.appendChild(s)}

// Ist gerade nichts anderes offen? (wie suchlauf.js und raublauf.js; dazu die Straßenwahl und das Fenster des Verstecks)
function fremdeFrage(){return[].some.call(D().querySelectorAll('.arena-frage'),function(e){return e.id!=='wegKasten'})}
function waehlt(){var K=root.AT3WEGKARTE,V=root.AT3WEGVERSTECK;return !!(K&&K.zustand&&K.zustand().an||V&&V.offen())}
function frei(){var S=root.AT3SPIEL,K=root.AT3Kampf;if(D().hidden||K&&K.offen||S&&S.fp&&S.fp()||fremdeFrage()||waehlt())return false;
 var e=D().elementFromPoint(root.innerWidth/2,root.innerHeight/2);for(;e&&e!==D().body;e=e.parentElement){var c=root.getComputedStyle(e);if(c.position==='fixed'&&+c.zIndex>=45)return false}return true}
// Weltuhr: ein Halt vom Kasten bis zum Ende; danach erst wieder halten, wenn der Weltkern das alte Tempo gemeldet hat (wie suchlauf.js)
function laeuftWieder(v){U.soll=v;U.ab=Date.now()}
function bereit(){if(U.soll&&(root.AT3SPIEL.tempo()||Date.now()-U.ab>3000))U.soll=0;return !U.soll}
function halt(an){if(U.halt===an)return;U.halt=an;var S=root.AT3SPIEL;if(an){var v=U.tempo=S.tempo();try{if(v&&M&&M.q)root.localStorage.setItem(MERK,JSON.stringify({q:M.q,tempo:v}))}catch(e){}S.uhrHalt(true)}
 else{S.uhrHalt(false);laeuftWieder(U.tempo);try{root.localStorage.removeItem(MERK)}catch(e){}}}
function nachLaden(r){var m=null;try{m=JSON.parse(root.localStorage.getItem(MERK)||'null')}catch(e){}if(!m||!r||m.q!==r.q)return;var v=uhrDanach(m,r,root.AT3SPIEL.tempo());try{root.localStorage.removeItem(MERK)}catch(e){}if(v){O.kern.befehl('tempo',v);laeuftWieder(v)}}
function sag(s){O.info(s);O.sprich(s)}
function tick(){return O.kern.zustand.tick}
function wer(f){return tx('wer.'+(f.soldaten?'lager':f.klasse)+(f.n===1?'.1':''),{n:f.n})}

function zettel(r,a){var z=el('wegZettel');if(!r){if(z)z.remove();return}if(!z){z=D().createElement('button');z.type='button';z.id='wegZettel';z.onclick=function(){if(wartet(M))oeffne();else warnung()};D().body.appendChild(z)}
 var s=a?tx('zettel.alarm',{z:zeit(a.rest)}):r.st===FUND?tx(r.fund.soldaten?'zettel.lager':'zettel.3',{wer:wer(r.fund),z:zeit(r.frist-tick())}):tx('zettel.4'),k='knopf'+(a||r.st===FUND&&r.fund.soldaten?' rot':'');if(z.className!==k)z.className=k;if(z.textContent!==s)z.textContent=s}
function zeit(tk){var V=root.AT3WEGVERSTECK;return V&&V.uhrzeit?V.uhrzeit(tk):Math.ceil(Math.max(0,tk)/500)+' h'}
function echt(tk){var V=root.AT3WEGVERSTECK,v=root.AT3SPIEL.tempo()||U.tempo;return V&&V.echt?V.echt(tk,v||1):''}
// Zettel, Knopf der Karte oder Versteck angetippt: wartet jemand, geht sein Kasten auf → wahr
function oeffne(){if(!wartet(M))return false;if(U.offen)return true;if(!bereit()){root.setTimeout(oeffne,100);return true}if(!(root.AT3Kampf&&root.AT3Kampf.offen)&&!fremdeFrage()){U.spaeter='';kasten()}return true}
function warnung(){if(U.offen||!bereit()||root.AT3Kampf&&root.AT3Kampf.offen||fremdeFrage())return;var a=gefahr(root.AT3WEGVERSTECK,M,tick());if(!a)return;U.offen='alarm';halt(true);
 klick(box('<b>'+O.esc(tx('alarm'))+'</b>'+alarmText(a)+knoepfe(true,!!M.versteck)+knopf('zu',tx('bleiben'))),danach)}
function box(html){zu();var d=D().createElement('div');d.id='wegKasten';d.className='arena-frage';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.innerHTML='<div class="arena-frage-box">'+html+'</div>';D().body.appendChild(d);zettel(null);return d}
function zu(){var d=el('wegKasten');if(d)d.remove()}
function knopf(k,text,klein,haupt){return'<button type="button" class="knopf'+(haupt?' haupt':'')+'" data-wl10="'+k+'">'+O.esc(text)+(klein?'<small>'+O.esc(klein)+'</small>':'')+'</button>'}
function klick(d,f){d.onclick=function(ev){var b=ev.target.closest&&ev.target.closest('[data-wl10]');if(b){d.onclick=null;f(b.dataset.wl10)}}}
function ende(){zu();REGIE=null;U.offen='';halt(false);blick()}
function lahm(text){var d=el('wegKasten')||box('');d.onclick=null;d.querySelector('.arena-frage-box').innerHTML='<b>'+O.esc(tx('titel'))+'</b><p>'+O.esc(text)+'</p>'}
function fehler(x){var m=x&&x.message||String(x);if(wartet(M))U.spaeter=schluessel(M);if(m!=='closed'&&m!=='abgebrochen'){console.warn('WL10',x);O.info(TX?tx('fehler',{e:(typeof AT3KLAR==='function'?AT3KLAR(m):m)}):(typeof AT3KLAR==='function'?AT3KLAR(m):m))}ende()}
// Nach dem Kampf und bei Alarm: wohin jetzt?
function alarmText(a){return'<p class="warn">'+O.esc(tx(a.n===1?'alarm.text.1':'alarm.text',{n:a.n,z:zeit(a.rest)})+' '+tx('alarm.echt',{z:echt(a.rest)}))+'</p>'}
function knoepfe(alarm,beute){return(alarm?knopf('umzug',tx('umzug'),tx('umzug.klein'),1):'')+(beute?knopf('lager',tx('lager'),tx('lager.klein'),!alarm):'')}
function danach(w){ende();if(w==='umzug'){var K=root.AT3WEGKARTE;if(!(K&&K.platzieren&&K.platzieren({umzug:1})))versteck()}else if(w==='lager')versteck()}
function versteck(){O.skript('wegversteck.js','AT3WEGVERSTECK').then(function(){var V=root.AT3WEGVERSTECK;V.zeige({kern:O.kern,umzug:function(){var K=root.AT3WEGKARTE;return !!(K&&K.platzieren&&K.platzieren({umzug:1}))}})},function(e){console.warn('WL10',e)})}

function kasten(){U.offen='kasten';halt(true);var r=M,k=schluessel(r);return laden().then(function(){if(U.offen!=='kasten')return;if(!wartet(M)||schluessel(M)!==k){ende();return}
  var f=r.fund,s=r.st===FUND&&f.soldaten,H;if(r.st===KAMPF)H='<b>'+O.esc(tx('kampf'))+'</b><p class="was">'+O.esc(wer({klasse:r.kampf.klasse,soldaten:r.kampf.soldaten,n:0}))+'</p><p class="leise">'+O.esc(tx('kampf.leise'))+'</p>'+knopf('rohr',tx('ansehen'),tx('ansehen.klein'),1)+knopf('nur',tx('nur'));
  else H='<b>'+O.esc(tx(s?'lager.da':'da'))+'</b><p class="was">'+O.esc(wer(f))+'</p><p class="leise">'+O.esc(tx(s?'lager.leise':'leise.'+f.klasse))+'</p>'+knopf('rohr',tx('rohr'),tx(s?'rohr.klein.s':'rohr.klein'),1)+knopf('blind',tx(s?'blind.s':'blind'))+knopf(s?'flucht':'weiter',tx(s?'flucht':'weiter'),s?tx('flucht.klein'):'');
  klick(box(H+knopf('spaeter',tx('spaeter'))),function(w){if(w==='rohr')buehne();else if(w==='spaeter'){U.spaeter=k;ende()}else if(w==='weiter'||w==='flucht'){lahm('…');waehle(r.q,w).then(ende,fehler)}else nur(w==='blind')});O.sprich(tx(r.st===KAMPF?'kampf':s?'lager.da':'da'));warteBlick()}).catch(fehler)}

// ── Alles, was ein Schritt braucht, frisch aus dem Weltkern (die Uhr steht) ──
function skripte(L){return L.reduce(function(p,e){return p.then(function(){return O.skript(e[0],e[1])})},Promise.resolve())}
function werkzeug(){return O.anschluss().then(function(){return skripte([['fangplatz.js','AT3FANGPLATZ'],['wegkampf.js','AT3WEGKAMPF'],['beute.js','AT3BEUTE'],['wegbeute.js','AT3WEGBEUTE']])}).then(function(){return root.AT3WEGBEUTE.laden()})}
function pause(ms){return new Promise(function(ja){root.setTimeout(ja,ms)})}
function mitFrist(p,ms){return Promise.race([Promise.resolve(p).catch(function(){return null}),pause(ms).then(function(){return null})])}
function bis(f,n){n=n||0;return O.kern.wegelager().then(function(R){if(f(R))return R;if(n>160)throw new Error('no answer');return pause(50).then(function(){return bis(f,n+1)})})}
function markt(){return root.AT3SPIEL&&root.AT3SPIEL.karte&&root.AT3SPIEL.karte()}
// Ladung einer Reise im Marktkern: {st, waren, …} · null = er weiß es noch nicht (erst am Ende des Abfahrtstags). Was dort schon angekommen ist, kann niemand mehr erbeuten
function ladungSehen(schl){var K=markt();if(!K||!K.ladung)return Promise.resolve(null);return mitFrist(K.ladung(schl),20000).then(function(a){var e=a&&a.ladung&&a.ladung[0]||null;return e&&e.st===0&&e.an<a.tag?{st:1,waren:[]}:e})}
function ladungVon(g){return !g.wagen?Promise.resolve(null):g.schl?ladungSehen(g.schl):Promise.resolve({st:1,waren:[]})}
// Offene Ladungen (wegelager.js offen): unbekannte entscheiden, entschiedene im Marktkern wegnehmen, dann abhaken. Eine zur Zeit; jede Antwort des Weltkerns stößt die nächste an
var KI={laeuft:false,tag:{},uhr:0};
function kisten(){root.clearTimeout(KI.uhr);var L=(M&&M.offen||[]).filter(function(o){return o.da||o.sieg>=0}),t=O?Math.floor(tick()/12000):0;if(!L.length||KI.laeuft)return;var o=L.filter(function(o){return KI.tag[o.k+'.'+o.da]!==t})[0];
 if(!o){KI.uhr=root.setTimeout(kisten,3000);return}KI.laeuft=true;
 ladungSehen(o.schl).then(function(e){if(!e){KI.tag[o.k+'.'+o.da]=t;return}if(!o.da){O.kern.befehl('wlKisten',{k:o.k,waren:ladungFest(e)});return pause(300)}
  return (e.st===0?mitFrist(markt().raub(o.schl),20000):Promise.resolve(1)).then(function(r){if(!r){KI.tag[o.k+'.'+o.da]=t;return}O.kern.befehl('wlKisten',{k:o.k,ab:1});return pause(300)})})
 .catch(function(x){console.warn('WL10 market',x);KI.tag[o.k+'.'+o.da]=t}).then(function(){KI.laeuft=false;KI.uhr=root.setTimeout(kisten,300)})}
// Stand für Fernrohr oder Kampf; null = niemand wartet mehr. Die Gruppe braucht manchmal einen Moment (Leute des Orts laden)
function stand(n){n=n||0;return werkzeug().then(function(){return O.kern.wegelager({stueck:1})}).then(function(R){if(!wartet(R))return null;if(!R.gruppe&&R.keinZiel){O.kern.befehl('wlWahl',{q:R.q,wahl:'weiter'});U.weg=R.keinZiel;return null}if(!R.gruppe||!R.stueck){if(n>40)throw new Error('the bushes are too thick');return pause(250).then(function(){return stand(n+1)})}
  var X={R:R,tick:R.kampf?R.kampf.tick:tick()},W=root.AT3WEGBEUTE;X.gegner=W.kaempfer(R.gruppe,R.kampf?R.kampf.seed:0);X.platz=root.AT3FANGPLATZ.ueberfall(R.stueck,R.x,R.y,X.tick);
  return (R.kampf?Promise.resolve():ladungVon(R.gruppe).then(function(e){X.ladung=e})).then(function(){return root.AT3FANGPLATZ.lade(X.platz)}).catch(function(e){console.warn('WL10 map',e)}).then(function(){return X})})}
// Datensatz für die Bühne: {st, …}, null = nichts mehr zu tun
function szene(X){if(!X)return null;var R=X.R,g=R.gruppe;if(R.st===KAMPF)return{st:KAMPF,a:auftrag(X)};
 return{st:FUND,o:{platz:X.platz,gruppe:g,kaempfer:X.gegner,ladung:X.ladung||null,bande:R.kader.map(function(k){return{g:k.g,hp:k.hp}}),grund:R.fund.soldaten?'soldaten':'fund',richtung:R.richtung,orte:g.heimName?{heim:g.heimName,nach:g.nachName}:null}}}
function auftrag(X){var R=X.R;return X.a=root.AT3WEGKAMPF.auftrag({id:auftragId(R),seed:R.kampf.seed,bande:mannschaft(R.kader),gruppe:R.gruppe,gegner:X.gegner,platz:X.platz,uhr:X.tick,richtung:R.richtung,titel:R.kampf.soldaten?'Hideout fight':'Ambush'}),/[?&]ankunft=0(?![0-9])/.test(root.location&&root.location.search||'')||(X.a.ankunft=1)/* wie kampfanschluss.js: auch im Kampfarchiv dieselbe Regel */,X.a}
// Wahl buchen: Antwort ist die Meldung des Weltkerns. Rückgabe '' oder der Grund der Absage
function waehle(q,w,ladung){var n0;return O.kern.wegelager().then(function(R){if(!R||R.q!==q||R.st!==FUND)return'gone';n0=R.n;var b={q:q,wahl:w};if(w==='angriff')b.ladung=ladung||null;O.kern.befehl('wlWahl',b);return bis(function(N){return !N||N.q!==q||N.n!==n0}).then(function(N){if(w!=='angriff')sag(tx(w==='flucht'?'lauft':'zieht'));return N&&N.st===FUND&&N.meld&&!N.meld.ok?N.meld.grund:w==='angriff'&&(!N||N.st!==KAMPF)?'gone':''})})}
function angriff(X,n){return waehle(X.R.q,'angriff',X.ladung?ladungFest(X.ladung):null).then(function(g){if(g==='not_ready'&&(n|0)<20)return pause(250).then(function(){return angriff(X,(n|0)+1)});if(g){sag(tx(TX['nein.'+g]?'nein.'+g:'nein'));return null}return stand()})}
function buche(X,erg,angesehen){erg=kopie(erg);var R=X.R,k=R.kampf.k,w=befehl(R,erg,root.AT3Kampf,root.AT3WEGBEUTE);X.beute=w.beute;X.zeugen=w.zeugen;X.erg=erg;if(angesehen&&root.AT3Kampf.merker)try{root.AT3Kampf.merker('fenster',X.a,erg)}catch(e){console.warn('TH5',e)}
 O.kern.befehl('wlErgebnis',w);return bis(function(N){return !N||N.q!==R.q||N.st!==KAMPF||!N.kampf||N.kampf.k!==k}).then(function(N){X.danach=N;return N})}

function vorbei(){var g=U.weg;U.weg='';sag(tx(g==='child'?'nein.child':'nein.gone'));ende()}

// ── Bühne: ein Kampffenster für Fernrohr und Kampf ──
function buehne(){U.offen='buehne';lahm(tx(M.st===KAMPF?'laedt.kampf':'laedt'));var X=null,id='weg:'+M.q+':'+(++BNR),R0;
 return stand().then(function(x){X=x;var s=szene(x);if(!s){vorbei();return}R0=X.R;
  REGIE={laedt:TX,start:function(){return Promise.resolve(s)},
   wahl:function(w){return w==='angriff'?angriff(X).then(function(x){if(x)X=x;return szene(x)}):waehle(R0.q,w).then(function(){return null})},
   gekaempft:function(erg){return buche(X,erg,true).then(function(){return null})}};
  var p=root.AT3Kampf.fenster({id:id,modus:'wegelager',spec:{raub:1},trupp:R0.kader.map(function(k){return k.g}),gegner:X.gegner.map(function(e){return e.kaempfer.g})},{basis:'',v:O.V});zu();
  return p.then(function(){if(X.erg)tafel(X);else{if(wartet(M))U.spaeter=schluessel(M);ende()}})}).catch(fehler)}
// Nur Ergebnis: derselbe Auftrag im Kampfkern
function nur(blind){U.offen='nur';lahm(tx('rechnet'));var X;return stand().then(function(x){return blind&&x&&x.R.st===FUND?angriff(x):x}).then(function(x){X=x;if(!x){if(U.weg)vorbei();else ende();return}if(x.R.st!==KAMPF){ende();return}return root.AT3Kampf.rechne(auftrag(x),'',O.V).then(function(erg){return buche(X,erg)}).then(function(){tafel(X)})}).catch(fehler)}
// Tafel danach: Leute, Beute, Zeugen, Alarm und wohin jetzt
function tafel(X){U.offen='tafel';var e=O.esc,erg=X.erg,N=X.danach,R=X.R,sieg=erg.sieger===0&&!!N&&(N.siege|0)>(R.siege|0),alle=!N||!N.st,A=TX['aus.'+(alle?'tot':sieg?'sieg':R.kampf.soldaten?'lager':'verloren')],L=[],zs=X.zeugen,z=(+zs.sofort||0)+(+zs.spaeter||0),a=gefahr(root.AT3WEGVERSTECK,N,tick());
 var heil=0,viele=erg.einheiten.filter(function(u){return u.team===0}).length>4;      // am Handy muss Move camp ohne Rollen zu sehen sein: Unverletzte einer großen Bande in einer Zeile
 erg.einheiten.forEach(function(u){if(u.team!==0)return;var m=u.tot?'tot':u.unten?'unten':u.schwer?'schwer':u.verletzt?'verletzt':'heil';if(m==='heil'&&viele){heil++;return}L.push('<li'+(u.tot?' class="tot"':'')+'><span>'+e(u.name)+'</span><span>'+e(tx('mann.'+m))+'</span></li>')});if(heil)L.push('<li><span>'+e(tx(L.length?'mann.rest':'mann.alle',{n:heil}))+'</span><span>'+e(tx('mann.heil'))+'</span></li>');
 var B=sieg?beuteZeilen(X.beute,tx):[],hat=!!(N&&N.versteck&&(N.versteck.last||N.versteck.gold||N.versteck.ochsen.length||N.versteck.karren)),zuge=!!R.gruppe.wagen&&!!R.gruppe.schl&&!R.kampf.ladung;B.forEach(function(z){L.push('<li><span>'+e(z[0])+'</span><span>'+e(z[1])+'</span></li>')});
 var H='<b>'+e(A[0])+'</b><p>'+e(A[1][R.kampf.k%A[1].length])+'</p>'+(L.length?'<ul>'+L.join('')+'</ul>':'')+(sieg&&zuge?'<p>'+e(tx('kisten'))+'</p>':'')+(sieg&&B.length?'<p class="leise">'+e(tx('imlager'))+'</p>':'')+(alle?'':'<p class="leise">'+e(tx(z>1?'zeugen':z?'zeuge':'zeugen0',{n:z}))+'</p>')+(a?alarmText(a):'');
 if(alle)U.heim=null,U.kennt=null;klick(box(H+(alle||N.st>=HEIMWEG?'':knoepfe(!!a,sieg||hat))+knopf('zu',tx('zurueck'),'',alle||N.st>=HEIMWEG||!a&&!sieg&&!hat)),danach);O.sprich(A[0])}

// ── Heimkehr der Bande ──
function heim(l){U.offen='heim';halt(true);return laden().then(function(){if(U.offen!=='heim')return;var e=O.esc,L=[],RS='',E=(M&&M.log||[]).filter(function(x){return x.was==='end'}).pop(),g=TX['g.'+l.grund]?l.grund:'off';
  (M&&M.log||[]).forEach(function(x){if(x.was==='stored'&&E&&x.tick===E.tick)daheim(x,tx).forEach(function(z){L.push('<li><span>'+e(z[0])+'</span><span>'+e(z[1])+'</span></li>')});if(x.was==='stored'&&E&&x.tick===E.tick)RS=rabiesSagt(x)||RS});(l.tote||[]).forEach(function(n){L.push('<li class="tot"><span>'+e(tx('tot',{name:n}))+'</span><span>☠</span></li>')});
  var k=tx('heim.'+g);U.heim=null;klick(box('<b>'+e(k)+'</b><p>'+e(tx('g.'+g))+'</p>'+(L.length?'<ul>'+L.join('')+'</ul>':'')+(RS?'<p><i>'+e(RS)+'</i></p>':'')+'<p class="leise">'+e(tx(l.kaempfe===1?'bilanz.1':'bilanz',{k:l.kaempfe,s:l.siege})+(l.heim?' '+tx(l.heim===1?'alle1':'alle',{n:l.heim}):''))+'</p>'+knopf('zu',tx('gut'),'',1)),ende);sag(k);warteBlick()}).catch(function(x){U.heim=null;fehler(x)})}

// ── Takt: nur solange etwas wartet oder Soldaten unterwegs sind ──
function warteBlick(){root.clearTimeout(U.uhr);U.uhr=root.setTimeout(blick,BLICK)}
function blick(){root.clearTimeout(U.uhr);U.uhr=0;if(!O)return;var w=U.offen,r=M;
 if(w){if((w==='kasten'||w==='heim'||w==='alarm')&&el('wegKasten')){if(w==='kasten'&&!wartet(r)){ende();return}if(fremdeFrage()){if(w==='kasten')U.spaeter=schluessel(r);else if(w==='heim')U.heim=M&&M.letzt;ende();return}warteBlick()}return}
 if(!bereit()){warteBlick();return}
 var al=!!(r&&r.st===LAUERT&&(r.alarm||[]).length);if((al||wartet(r)||U.heim)&&!TX){laden().then(warteBlick,function(){});return}
 var a=al?gefahr(root.AT3WEGVERSTECK,r,tick()):null,L=lage({r:r,frei:frei(),spaeter:U.spaeter,heim:U.heim,alarm:!!a});
 if(L==='zettel')zettel(r);else if(L==='alarm'&&!waehlt())zettel(r,a);else zettel(null);
 if(L==='kasten'){kasten();return}if(L==='heim'){heim(U.heim);return}if(U.heim||al||wartet(r))warteBlick()}
// Jede Meldung des Weltkerns
function meld(m,o){O=o;var alt=M;M=m||null;if(!m)return;if(U.frisch){U.frisch=0;nachLaden(m)}
 if(m.st){U.kennt=m.q}
 else if(m.letzt&&U.kennt===m.letzt.q){U.kennt=null;U.heim=m.letzt}
 // Träger daheim: ein Satz, was angekommen ist
 if(alt)neueNotizen(alt,m).forEach(function(e){if(e.was==='crates')laden().then(function(){sag(tx(!e.n?'kisten.leer':e.daheim?'kisten.daheim':'kisten.auf',{n:e.n,was:e.name}))},function(){});if(!m.st)return;if(e.was==='stored')laden().then(function(){var Z=daheim(e,tx);if(Z.length)sag(tx('traeger',{was:Z.map(function(z){return z[0]+': '+z[1]}).join(' · ')})+(e.rabies?' '+rabiesSagt(e):''))},function(){})});
 kisten();blick()}

// ══════ Im Kampffenster (kampffenster.js, Modus wegelager) ══════
function start(a,K){var P=root.parent&&root.parent.AT3WEGLAUF,R=P&&P.regie(),boot=D().getElementById('kfBoot'),em=boot&&boot.querySelector('em');if(!R)return Promise.reject(new Error('no ambush'));
 function warten(k){if(boot){if(!boot.isConnected)D().body.appendChild(boot);boot.style.display='';if(em&&k)em.textContent=R.laedt[k]}}
 function fertig(){warten('laedt.fertig');K.melde({art:'ergebnis',ergebnis:{auftrag:a.id}})}
 function schritt(s){if(!s){fertig();return}
  if(s.st===FUND)return K.hole('fangplatz').then(function(){return K.hole('wegfernrohr')}).then(function(){var p=root.AT3WEGFERNROHR.zeige(kopie(s.o));if(boot)boot.style.display='none';return p}).then(function(w){warten(w==='angriff'?'laedt.kampf':'laedt.fertig');return R.wahl(w).then(schritt)});
  warten('laedt.kampf');return K.kampf(kopie(s.a)).then(function(erg){return R.gekaempft(erg).then(schritt)})}
 K.melde({art:'laeuft'});warten('laedt');return R.start().then(schritt)}

var S={lage:lage,schluessel:schluessel,wartet:wartet,uhrDanach:uhrDanach,ladungFest:ladungFest,ladungFrei:ladungFrei,mannschaft:mannschaft,befehl:befehl,auftragId:auftragId,beuteZeilen:beuteZeilen,daheim:daheim,neueNotizen:neueNotizen,gefahr:gefahr,meld:meld,oeffne:oeffne,regie:function(){return REGIE},start:start,_ui:U};
if(NODE)module.exports=S;else root.AT3WEGLAUF=S;
})(typeof self!=='undefined'?self:globalThis);
