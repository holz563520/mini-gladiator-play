// WAS DIE DATEI TUT: Kampf mit wilden Tieren ansehen (AT3 Schritt TF4b, TIERFANG_FAHRPLAN.md), self.AT3FANGKAMPF. Notausschalter ?tf4b=0, ?tf4=0, ?tf=0 (an = false, oeffne lehnt mit „off“ ab).
// Auf der Spielseite (braucht kampfanschluss.js, fangplatz.js, fangtier.js):
//   auftrag({id, seed, trupp:[Kämpfer, der erste ist der Lockvogel], tiere:[Kämpfer aus AT3Kampf.fangtier, wahlweise mit skulls und kennung, w, hp, alter, weib aus kern.suche() fürs Tierbuch], platz: Beschreibung aus fangplatz.js, titel, rabies, fernrohr:false = ohne, netz:true = Leihnetz von Rabies (TF13)}) → Kampfauftrag
//   oeffne(auftrag, {v, pause, weiter}) → Promise {auftrag, wahl:'angriff'|'weiter'|'heim'}; bei 'angriff' dazu alles wie KA.rechne und ausgang (fangtier.js ausgang: {a, tiere:[{key, a, ko}]}), rueckzug.
//   nur(auftrag, v) → dasselbe ohne Bild („nur Ergebnis“, Kampfkern). Der Lockvogel kämpft unbewaffnet, seine Ausrüstung steht im Ergebnis wieder bei ihm. Gebucht wird hier nichts (TF8, TF9). Schließt jemand das Fernrohr von außen, lehnt oeffne mit „closed“ ab.
// Im Kampffenster (kampffenster.js, Modus 'fang'): start(auftrag, K). Erst Platz und Tier laden, dann das Fernrohr (fernrohr.js TF4a; fehlt es, gleich Kampf), Nahaufnahmen und Platzbild laden derweil,
//   dann der Kampf auf dem Platz des Funds mit fangtier.js, zuletzt eine Tafel mit dem Ausgang. „Surrender“ aus 1.0 pfeift den Trupp zurück (Rückzug: nichts gefangen, zählt als 'zeit').
// Nahaufnahmen von Bär, Rind und Katze: Bilder der Kampf-Editoren im Kinobild (tier-kino.js, loewe-shots.js), nur schwere Treffer, dazwischen mindestens 4 s Kampfzeit; tödliche immer.
// Kein Publikum und kein Moderator in der Wildnis. Kerne: gezeichnet und gerechnet wird nur im Kampffenster, das Platzbild in Häppchen. Ohne Aufruf wird nichts geladen, nichts je Tick.
(function(G){
'use strict';
var D=G.document,Q=G.location&&G.location.search||'',A={VERSION:1,an:!/[?&]tf(4b?)?=0(?![0-9])/.test(Q)};
function kopie(x){return JSON.parse(JSON.stringify(x))}
function hash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var STUMPF=['club','mace','hammer'],LEER={weapon:null,secondary:null,shield:null,armor:{}};
function waffe(g,slot){var i=g&&g.enemyGear?g.enemyGear[slot]:null;return i&&(i.def||i.id||i)||null}
// Netz und stumpfe Waffen wie hundfang.js (der Lockvogel zählt nicht)
function bewaffnung(men){return{stumpf:!men.length||men.some(function(g){var w=waffe(g,'secondary')||waffe(g,'weapon');return !w||STUMPF.indexOf(w)>=0}),net:men.some(function(g){return waffe(g,'weapon')==='net'||waffe(g,'secondary')==='net'})}}

// ---------- Spielseite ----------
A.auftrag=function(o){var T=o.trupp||[],W=o.tiere||[],platz=kopie(o.platz);if(platz.g>1&&!G.AT3FANGPLATZ.karte(platz))platz.k=0;      // Kartendatei hier nicht geladen (FP.lade(platz)): Hindernisse der alten Machart, dann überall auch deren Bild
 if(!T.length||T.length>10)throw new Error('fangkampf: 1 bis 10 Mann, nicht '+T.length);if(!W.length||W.length>3)throw new Error('fangkampf: 1 bis 3 Tiere, nicht '+W.length);
 var b=bewaffnung(T.slice(1).map(function(k){return k.g}));if(o.netz)b.net=true;      // TF13: Leihnetz von Rabies, zählt nur beim Fangen, nicht als Waffe
 var blau=T.map(function(k,i){if(i)return{kaempfer:k,reihe:'front'};var c=Object.assign({},k,{g:kopie(k.g)});c.g.enemyGear=kopie(LEER);c.g.hfBait=true;return{kaempfer:c,reihe:'front'}}),
  a=G.AT3Kampf.auftrag(o.id,o.seed==null?hash(o.id):o.seed,{blau:blau,rot:W.map(function(k){return{kaempfer:k,reihe:'front'}})},o.titel||'The wilds',{hindernisse:G.AT3FANGPLATZ.hindernisse(platz),g:platz.g});
 a.modus='fang';a.platz=platz;a.fang={net:b.net,stumpf:b.stumpf,q:a.id};a.lock={key:String(T[0].id),gear:T[0].g.enemyGear?kopie(T[0].g.enemyGear):null};
 a.tiere=W.map(function(k){var t={id:k.id,name:k.name,art:k.art,klasse:k.klasse,sorte:k.sorte,skulls:k.skulls||0};['kennung','w','hp','alter','weib'].forEach(function(n){if(k[n]!=null)t[n]=k[n]});return t});if(o.rabies)a.rabies=o.rabies;if(o.fernrohr===false)a.ohneFernrohr=1;return a};
A.oeffne=function(a,o){if(!A.an)return Promise.reject(new Error('off'));return G.AT3Kampf.fenster(a,{basis:'',v:o&&o.v||'',pause:o&&o.pause,weiter:o&&o.weiter})};
A.nur=function(a,v){if(!A.an)return Promise.reject(new Error('off'));return G.AT3Kampf.rechne(a,'',v||'').then(function(e){return fertig(a,e)})};
// Ausgang dazu, Lockvogel bekommt seine Ausrüstung zurück
function fertig(a,e){e.wahl='angriff';e.ausgang=G.AT3FANGTIER.ausgang(e,a.fang);e.einheiten.forEach(function(u){if(!a.lock||u.key!==a.lock.key||!u.g)return;delete u.g.hfBait;if(a.lock.gear)u.g.enemyGear=kopie(a.lock.gear);else delete u.g.enemyGear});return e}
A.fertig=fertig;

// ---------- Kampffenster ----------
var CSS='@font-face{font-family:"AT3 Text";src:url(fonts/at3-text-vt323.woff) format("woff");font-display:swap}'+
'.fk{--papier:#d8c499;--papier2:#b49c6c;--tinte:#24140a;--tinte2:#5f3d23;--blut:#5d0b07;--rand:#412614;--knopf:#c09a6c;--knopf-an:#f6ecd0;position:fixed;inset:0;z-index:9700;display:flex;align-items:center;justify-content:center;background:rgba(14,12,11,.55);padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom));font:20px/1.15 "AT3 Text",ui-monospace,monospace;color:var(--tinte)}'+
'.fk>div{box-sizing:border-box;width:min(460px,100%);max-height:100%;overflow-y:auto;background:var(--papier);border:3px solid var(--rand);box-shadow:inset 0 0 0 3px var(--papier2),0 8px 0 rgba(0,0,0,.4);padding:14px 16px}'+
'.fk h2{margin:0;font:normal 34px/1 "AT3 Text",ui-monospace,monospace;color:var(--blut)}.fk p{margin:6px 0 10px}.fk ul{list-style:none;margin:0;padding:0}.fk li{display:flex;justify-content:space-between;gap:12px;padding:3px 0;border-top:2px dotted var(--papier2)}.fk li span:last-child{text-align:right;color:var(--tinte2)}.fk li.t b{font-weight:normal;color:var(--blut)}.fk li b{font-weight:normal}.fk li .x{color:var(--blut)!important}'+
'body.at3-fang #bhud.has-mod{grid-template-rows:auto auto minmax(0,1fr) auto}body.at3-fang .bh-teams.many{grid-template-columns:3fr 1fr}'+      // ohne Zeile des Moderators; großer Trupp: kleine Karten, alle zugleich zu sehen
'body.at3-fang #kinoFilm .kf-bar{margin:0;border:0;border-radius:0}'+      // sonst rutscht der Balken 8 Punkte hoch und verdeckt die Unterzeile
'body.at3-fang .mg-gold,body.at3-fang .bh-mod{display:none!important}body.at3-fang #battleView [data-action=profilemenu]{display:none!important}body.at3-fang #battleView [data-action=surrender]{font-size:0!important}body.at3-fang #battleView [data-action=surrender]::after{content:"RETREAT";font-size:12px}'+
'.fk button{display:block;width:100%;min-height:48px;margin-top:12px;font:22px/1.1 "AT3 Text",ui-monospace,monospace;color:var(--tinte);background:var(--knopf);border:3px solid var(--rand);box-shadow:inset 0 0 0 2px var(--knopf-an);cursor:pointer}.fk button:active{background:var(--knopf-an)}';
var X=null;      // laufender Auftrag im Fenster
function bildlauf(f){return new Promise(function(ja,nein){(function t(){try{if(f())return ja()}catch(e){return nein(e)}G.requestAnimationFrame(t)})()})}
function laut(d){return/-sound$/.test(d)}      // vor dem Fernrohr geladen: es brüllt schon dort, und keine Datei soll zweimal laufen
function nacheinander(L,f){return L.reduce(function(p,n){return p.then(function(){return f(n)})},Promise.resolve())}
// K: {v, hole(Datei ohne .js, relativ zu at3/), melde, vor(auftrag) → vor dem Kampf (Töter, Chronik, Mitschrift, Ungeprüfte)}
A.start=function(a,K){var M=G.MG,hole=K.hole,boot=D.getElementById('kfBoot'),malt,bilder,da={},TX,FP,FT,art;X={a:a,K:K,erg:null,gesendet:false};
 var em=boot&&boot.querySelector('em');
 return Promise.all([fetch('sprache/fangkampf-en.json?v='+K.v).then(function(r){return r.json()}),hole('fangplatz'),hole('fangtier')]).then(function(x){TX=X.TX=x[0];if(em)em.textContent=TX.laedt;FP=G.AT3FANGPLATZ;FT=G.AT3FANGTIER;
   if(FP.AUS||FT.AUS)throw new Error('switched off');var n=FT.artVon(a.spec);return Promise.all([hole('fangtier/'+FT.DATEI[n]),FP.lade(a.platz)]).then(function(){art=G.AT3FANGART[n];return nacheinander(art.dateien.kern.concat(art.dateien.bild.filter(laut)),function(d){return hole('../'+d)})})})
 .then(function(){var maler=FP.maler(a.platz);malt=bildlauf(function(){return maler.schritt(3)}).then(function(){X.maler=maler;return maler.bild});
   // Bilder und Laute: fehlt eines, läuft der Kampf ohne Nahaufnahmen
   bilder=nacheinander(art.dateien.bild.filter(function(d){return !laut(d)}),function(d){return G[{'tier-shots':'TIER_SHOTS','loewe-shots':'LOEWE_SHOTS'}[d]]?null:hole('../'+d)}).catch(function(e){console.warn('TF4b',e)});malt.catch(function(){});
   if(a.ohneFernrohr)return'angriff';
   return hole('fernrohr').then(function(){var F=G.AT3FERNROHR;if(!F)return'angriff';if(boot)boot.style.display='none';
     // Das Tier im Glas ist genau der Kämpfer. Ohne Kennung der Art die erste Art, die diese Rasse hat; den Namen der Art kennt das Buch
     var arten=art.sorten||{},R=a.spec.red.map(function(u,i){var t=a.tiere&&a.tiere[i]||{},e={id:u.key,klasse:t.klasse,skulls:t.skulls,kaempfer:{klasse:t.klasse,art:u.kind,name:u.D.name,g:kopie(u.D)}};['w','hp','alter','weib'].forEach(function(n){if(t[n]!=null)e[n]=t[n]});
       e.kennung=t.kennung||Object.keys(arten).filter(function(k){return arten[k]===u.D.breed})[0]||'';if(!e.kennung)e.name=u.D.breedName||u.D.name;return e}),
      T=a.spec.blue.map(function(u,i){return{pid:u.key,lock:i===0,g:kopie(u.g)}});
     return Promise.resolve(F.zeige({platz:a.platz,tiere:R,trupp:T,rabies:a.rabies||null}))},function(){return'angriff'}).catch(function(e){console.warn('TF4b Fernrohr',e);return'angriff'})})
 .then(function(w){if(w!=='angriff'&&w!=='weiter'&&w!=='heim'){X.gesendet=true;K.melde({art:'abbruch',text:'closed'});return}      // von außen geschlossen: nichts entschieden
   if(w==='weiter'||w==='heim'){X.gesendet=true;K.melde({art:'ergebnis',ergebnis:{auftrag:a.id,wahl:w}});return}
   if(boot)boot.style.display='';return Promise.all([malt,bilder,K.vor(a)]).then(function(x){kampf(a,x[0])})})};

// Großes Feld (b.view = 2): arena.js rückt den Blick dann für die Ränge nach oben. Draußen gibt es keine: dieselbe Liga ohne Arenabild
function liga(M,b){if(!(b.view>1))return 0;if(!M.leagues[-1])M.leagues[-1]=Object.assign({},M.leagues[0],{arena:5});return -1}
function kampf(a,bild){var M=G.MG,S=M.s,FT=G.AT3FANGTIER,FP=G.AT3FANGPLATZ,TX=X.TX,spec=kopie(a.spec),b;
 S.roster=spec.blue.filter(function(u){return u.kind==='human'}).map(function(u){u.g.enemy=false;return u.g});
 S.battle=null;try{M.ui.click('nav:home')}catch(e){console.warn(e)}
 M.stains=[];M.limbs=[];M.swings=[];M.floaters=[];M.shake=0;[].concat(M.fx||[],M.shots||[]).forEach(function(p){p.active=false});
 if(G.AT3TOETER)G.AT3TOETER.an(M);if(G.AT3CHRONIK)G.AT3CHRONIK.an(M);
 umhuelle(M,S);nahaufnahmen(M,S);
 S.options.speed=1;FP.imKampf(M,X.maler,a.platz);
 b=FT.bau(spec,a.seed>>>0);b.league=liga(M,b);b.opponent=TX.gegner;b.lesson=true;      // lesson: der Moderator schweigt
 b.obstacles.forEach(function(o,i){o.sid=i});      // zeichner() sucht Hindernisse nach ihrer Nummer
 schluss(M,S,b);
 S.battle=X.b=b;X.t0=performance.now();var boot=D.getElementById('kfBoot');if(boot)boot.remove();M.ui.render();X.K.melde({art:'laeuft'})}

// Einmal je Fenster: Kopfbild und Zustand der Tiere in der Kampftafel, kein Publikum, Rückzug statt Aufgabe
function umhuelle(M,S){var st=D.createElement('style');st.textContent=CSS;D.head.appendChild(st);D.body.classList.add('at3-fang');
 var seite=M.ui.getPage;M.ui.getPage=function(){return S.battle&&S.battle.wild?'outside':seite.apply(this,arguments)};      // audio.js: draußen gibt es keine Ränge
 var dr=M.drawRex;M.drawRex=function(c,a){var W=a&&(a.bear?G.BAER:a.stier?G.STIER:a.katze?G.KATZE:null);if(!W||!W.mini||a.x!==0||a.y!==0||a.mode!=='threaten')return dr.apply(this,arguments);
  c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;c.drawImage(W.mini(a.bear||a.stier||a.katze,'head',80),0,10);c.restore()};
 var hud=M.updateBattleHUD;M.updateBattleHUD=function(){var b0=S.battle;if(b0&&b0.wild)b0.log.slice(0,6).forEach(function(l){if(/crowd/i.test(l.text))l.text=l.text.replace(/[^.!?]*\bcrowd\b[^.!?]*[.!?]/gi,'').trim()||l.text});      // Sätze über die Menge gehören in die Arena
  var r=hud.apply(this,arguments),b=S.battle,an=S.options.sound!==false;if(G.BAER&&G.BAER.audio&&!G.BAER.audio.aus)G.BAER.audio.on=an;if(G.KATZE&&G.KATZE.K)G.KATZE.K.OPT.laut=an?1:0;if(b&&b.wild&&b.actors.length>7){var tm=D.querySelector('#bhud .bh-teams');if(tm&&!tm.classList.contains('many'))tm.classList.add('many')}
  if(b&&b.wild)b.actors.forEach(function(a){if(!a.rex||a.g.dead||!(a.aufgabe||a.submit))return;var e=D.getElementById('bhs-'+a.id);if(e&&e.textContent!==X.TX.genug)e.textContent=X.TX.genug});return r};
 // Auf den Rängen sitzt niemand: Moderator und Menge schweigen
 var sp=M.speakLine;M.speakLine=function(t,wer){return S.battle&&S.battle.wild&&wer==='moderator'?undefined:sp.apply(this,arguments)};
 [[M,'sound'],[M.audioEngine,'sound']].forEach(function(p){var o=p[0],f=o&&o[p[1]];if(typeof f==='function')try{o[p[1]]=function(k){return S.battle&&S.battle.wild&&/^(crowd|jubel|laugh|boo|win|applause)$/.test(k)?undefined:f.apply(this,arguments)}}catch(e){}});
 D.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-action="surrender"],[data-action="profilemenu"]');if(!t||!X||!X.b)return;e.preventDefault();e.stopImmediatePropagation();if(t.dataset.action==='surrender')frage(M,S)},true);
 M.surrender=rueckruf}
// „Call them off“: einmal nachfragen, der Kampf steht solange
function frage(M,S){var b=X.b,T=X.TX;if(b.ende||X.erg||D.getElementById('fkFrage'))return;var pause=b.paused,v=D.createElement('div');b.paused=true;v.className='fk';v.id='fkFrage';
 v.innerHTML='<div role="dialog" aria-labelledby="fkF"><h2 id="fkF">'+esc(T.rueckruf)+'?</h2><p>'+esc(T.rueckfrage)+'</p><button type="button" data-f="1">'+esc(T.rueckruf)+'</button><button type="button" data-f="0">'+esc(T.bleiben)+'</button></div>';
 D.body.appendChild(v);v.onclick=function(e){var k=e.target.dataset&&e.target.dataset.f;if(!k)return;v.remove();b.paused=pause;if(k==='1')rueckruf()}}
function rueckruf(){var b=X&&X.b;if(!b||b.ende||X.erg)return;b.ende={winner:-1,at:b.time,timeout:false};X.rueckzug=true;ende(b)}
A.rueckruf=rueckruf;

// Sobald der Kampf entschieden ist, steht das Ergebnis fest wie im Kampfkern: ab da läuft keine Kampfzeit mehr
function schluss(M,S,b){var innen=M.fixedStep;M.fixedStep=function(){if(S.battle!==b)return innen.apply(this,arguments);if(X.erg)return;var r=innen.apply(this,arguments);if(b.ende)ende(b);return r}}
function ende(b){if(X.erg)return;var M=G.MG,a=X.a,e;e=G.AT3FANGTIER.ergebnis(b,a.id);e.seed=a.seed>>>0;
 if(G.AT3TOETER)G.AT3TOETER.eintragen(M,b,e.einheiten);if(G.AT3CHRONIK)G.AT3CHRONIK.eintragen(M,b,e.einheiten);
 e.angesehen=true;e.dauerMs=Math.round(performance.now()-X.t0);if(X.rueckzug)e.rueckzug=true;X.erg=fertig(a,e);
 // Erst laufende Nahaufnahmen zu Ende zeigen, dann die Tafel
 var t0=performance.now(),still=0;setTimeout(function warte(){var T=G.TIER_SHOTS,I=M.injuryShots,laeuft=T&&T.active||I&&(I.arena||(I.pending||[]).length);still=laeuft?0:still+1;if(still<4&&performance.now()-t0<20000)return setTimeout(warte,250);tafel()},900)}
function tafel(){var e=X.erg,a=X.a,T=X.TX,k=X.rueckzug?'rueckzug':e.ausgang.a,Z=T.a[k],h=hash(a.id),L=[],nach={},v=D.createElement('div');e.ausgang.tiere.forEach(function(t){nach[t.key]=t});
 e.einheiten.forEach(function(u){if(u.team!==1)return;var t=nach[u.key]||{};L.push('<li class="t"><b>'+esc(u.name)+' '+'☠'.repeat(((a.tiere||[]).filter(function(x){return x.id===u.key})[0]||{}).skulls||0)+'</b><span>'+esc(T.tier[t.ko?'ko':t.a])+'</span></li>')});
 e.einheiten.forEach(function(u){if(u.team!==0)return;var z=u.tot?'tot':u.unten?'unten':u.schwer?'schwer':u.verletzt?'verletzt':'heil';L.push('<li><b>'+esc(u.name)+(a.lock&&u.key===a.lock.key?' ('+esc(T.mann.lock)+')':'')+'</b><span'+(u.tot?' class="x"':'')+'>'+esc(T.mann[z])+'</span></li>')});
 v.className='fk';v.id='fkTafel';v.innerHTML='<div role="dialog" aria-labelledby="fkT"><h2 id="fkT">'+esc(Z[0])+'</h2><p>'+esc(Z[1][h%Z[1].length])+' <small>('+esc(T.dauer.replace('{s}',Math.round(e.zeit)))+')</small></p><ul>'+L.join('')+'</ul><button type="button">'+esc(T.welt)+'</button></div>';
 D.body.appendChild(v);v.querySelector('button').onclick=function(){if(X.gesendet)return;X.gesendet=true;X.K.melde({art:'ergebnis',ergebnis:e})}}
A.stand=function(){return X};

// ---------- Nahaufnahmen: Auswahl wie loewe-katze.js und die Kampf-Editoren ----------
// MIN = Schwelle (Schaden am Menschen, Gewebepunkte am Tier), IMMER = ohne Schwelle und Pause, OHNE = liefe gleichzeitig mit der Arena, das Kinobild hält sie an
var MIN={claw:35,slam:35,bite:20,pin:35,legclaw:30,combo:30,rake:20,grip:15,napehold:15,choke:15,sabre:0,hurt:2.2,catHurt:2.2,bullHurt:2.2},PAUSE=4,
 IMMER={tear:1,flay:1,nape:1,crush:1,death:1,catDeath:1,bullDeath:1},OHNE={drag:1,boden:1,catDrag:1,catBoden:1,catIntro:1,groundGore:1,hornSnap:1,wallPin:1};
function nahaufnahmen(M,S){var T=G.TIER_SHOTS,L=G.LOEWE_SHOTS;if(!T||!L||!T.ready||!T.ready())return;var da={},zuletzt=-99;
 function los(tier,V,kind,stelle,o,spiel){var b=S.battle,m=M.injuryShots.mode?M.injuryShots.mode():'all',immer=o.kill||IMMER[kind],key=tier.id+'|'+(V?V.id:'')+'|'+kind+'|'+stelle;
  if(!b||!b.wild||X.erg||OHNE[kind]||m==='off'||m!=='all'&&!(V&&V.team===0)||!L.ready())return false;
  if(!immer&&(T.active||b.time-zuletzt<PAUSE||da[key]||MIN[kind]&&(o.dmg||0)<MIN[kind]))return false;
  if(/death/i.test(kind)&&[T.cur].concat(T.q).some(function(e){return e&&e.kill&&e.fk===tier.id}))return false;      // das Sterben ist schon im Bild
  var e;try{e=T.play(spiel)}catch(err){console.warn('TF4b Nahaufnahme',err);return false}
  if(!e)return false;da[key]=1;zuletzt=b.time;e.lion=true;e.battle=b.id;if(e.title)e.titleCut=e.titleHold=e.title;      // so passt loewe-shots.js die Zeilen ins Bild ein
  e.fk=tier.id;A.bilder=(A.bilder||0)+1;(A.arten=A.arten||{})[kind]=1;return true}
 function mensch(V){return !!(V&&V.g&&!V.rex)}
 var B=G.BAER&&G.BAER.K,C=G.KATZE&&G.KATZE.K,R=G.STIER&&G.STIER.K;
 if(B)B.shot=function(kind,t,V,glied,o){o=o||{};if(kind==='death')return los(t,V,kind,'',o,{kind:kind,bear:t,attacker:V,cause:o.cause});if(!mensch(V))return false;
  if(kind==='hurt')return los(t,V,kind,o.cls+glied,o,Object.assign({kind:kind,victim:t,attacker:V,part:glied},o));
  return los(t,V,kind,kind==='claw'?T.zoneOf(glied,o.back):kind==='bite'||kind==='pin'?T.biteZone(glied):'',o,Object.assign({kind:kind,limb:kind==='nape'?'neck':glied,victim:V,beast:T.bear(t)},o))};
 if(C)C.shot=function(kind,t,V,glied,o){o=o||{};if(kind==='catDeath')return los(t,V,kind,'',o,{kind:kind,cat:t,attacker:V,who:o.who,cause:o.cause});if(!mensch(V))return false;
  if(kind==='catHurt')return los(t,V,kind,o.cls+glied,o,Object.assign({kind:kind,victim:t,attacker:V,part:glied},o));
  return los(t,V,kind,kind==='claw'?T.zoneOf(glied,o.back):kind==='bite'||kind==='pin'?T.biteZone(glied):'',o,Object.assign({kind:kind,limb:kind==='flay'?'bite':glied,victim:V,beast:T.cat(t),toss:false},o))};
 if(R)R.shot=function(kind,t,V,o){o=o||{};if(kind==='bullDeath')return los(t,V,kind,'',o,Object.assign({kind:kind,bull:t,attacker:V},o));if(!mensch(V))return false;
  if(kind==='bullHurt')return los(t,V,kind,o.how||o.cls+o.part,o.how?Object.assign({},o,{dmg:99}):o,Object.assign({kind:kind,victim:t,attacker:V},o));
  return los(t,V,kind,'',o,Object.assign({kind:kind,victim:V,bull:t},o))}}

G.AT3FANGKAMPF=A;if(typeof module!=='undefined'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:globalThis);
