// WAS DIE DATEI TUT: Die Seite „Numerius“ (GLADIATORMENUE_FAHRPLAN.md, Schritt GM7): self.AT3NUMERIUSSEITE. Alle Automatikschalter an einem Ort und alles, was der Spieler gesperrt hat, einzeln, je Mann oder ganz zu lösen.
// · Oben die Bühne: Numerius (echte 1.0-Figur, dieselbe wie im Gewölbe: L4KLEBEN.numerius) hinter seinem Pult (gm/numerius.webp, tools/gm2-buehnen.cjs); einmal gemalt, das Pult liegt über ihm.
// · Schalter: Weapons and armour (darunter Talent first), Selling leftovers, Grom's forge. Was sich nicht abschalten lässt (Training nach Klasse, Medicus, Ausbessern), steht ohne Schalter darunter.
// · Locked by you: je Mann sein Gesicht (öffnet ihn im Gladiatormenü auf der passenden Seite, Back führt hierher zurück), seine Schlösser als Knöpfe und Unlock. Nach dem Lösen acht Sekunden Undo.
// · Set by Fabian (TS9): was der Talentscout eingestellt hat (Waffe, Training, Zeichen, Klasse), eigener Kasten mit „Fabian“ davor, einzeln oder je Mann zu lösen, Undo gibt es ihm zurück (tsTun). Fabians Schlösser stehen nicht unter „Locked by you“,
//   und „Unlock all“ löst nur die eigenen. Ohne Talentscout oder mit ?ts9=0 alles wie vorher.
// · Öffnen: Menü ☰ (Bildknopf im Kasten #gmEin, den auch The Men benutzen kann) oder Numerius in der Waffenkammer antippen (waffen-leben.js). AT3NUMERIUSSEITE.auf().
// · Gerechnet wird im Weltkern (numerius-kern.js). Kosten: geschlossen nichts; offen nichts je Bild, eine Anfrage beim Öffnen und je neuer Meldung (höchstens eine je Sekunde), Gesichter nur für sichtbare Zeilen.
//   Am Handy ganzer Schirm, das Spielfeld darunter ruht; am PC ein Blatt rechts. Nichts im Spielstand. Notausschalter ?gm7=0, ?gm=0. Texte ../sprache/numerius-en.json.
(function(root){
'use strict';
var D=root.document;if(!D||/[?&]gm7?=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VS=V?'?v='+V:'',UNDO_MS=8000,MAXG=120;
var FX=null,FAUS=/[?&]ts[69]?=0(?![0-9])/.test(root.location.search||''),TX=null,OT=null,P=null,OFFEN=false,DAT=null,GL=null,NR=0,UHR=0,UN=null,UNuhr=0,WARTE=false,RUHT=null,TIPP=-1e9,GES=new Map(),SEHEN=null,HEIM=null,HER=null,mess={ms:0,fragen:0,fehler:''};
var IC={zu:'M7 2h10v8h3v12H4V10h3zM10 5v5h4V5z',waffen:'M4 3h16v10l-3 5-5 3-5-3-3-5zM10 6h4v10h-4z',tw:'M10 2h4v5h7v4h-4v4h2v6h-4v-3h-6v3H5v-6h2v-4H3V7h7z',verkauf:'M8 3h8v3h-2v2h3v3h2v9H5v-9h2V8h3V6H8zM11 11v2h-2v3h4v1H9v2h2v1h2v-1h2v-3h-4v-1h4v-2h-2v-1z',feuer:'M11 2h3v4h3v4h2v9h-3v3H8v-3H5v-8h3V8h3zM11 13v3h-1v3h4v-3h-1v-3z',training:'M3 3h13v6h-4v13H8V9H3zM17 4h4v4h-4z',medicus:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',flicken:'M4 4h11v3h5v4h-5v2H4zM8 14h4v8H8z',hut:'M8 6h8v7h6v3h-4v2H6v-2H2v-3h6zM8 10h8v2H8zM15 2h3v4h-3z'};
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function t(k,w){var a=k.split('.'),o=TX[a[0]];if(a.length>1&&o)o=o[a.slice(1).join('.')];return String(o==null?k:o).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function W(){return root.AT3WAFFENLISTE}
function _(){return W()._}
function spiel(){return root.AT3SPIEL||null}
function kern(){var s=spiel();return s&&s.kern?s.kern():null}
function MANN(){var m=root.AT3MANN;return m&&m.offen()?m:null}
function vor(n){return String(n||'?').split(' ')[0]}
function el(q){return P.querySelector(q)}
function ic(n){return '<svg viewBox="0 0 24 24" aria-hidden="true" shape-rendering="crispEdges" fill-rule="evenodd"><path d="'+IC[n]+'"/></svg>'}
function warne(x){mess.fehler=String(x&&x.message||x);if(root.console)console.warn('GM7:',x)}
function lade(n){return root.fetch(BASIS+'../sprache/'+n+'-en.json'+VS).then(function(r){if(!r.ok)throw new Error(n+' '+r.status);return r.json()})}
var BEREIT=root.fetch&&SKRIPT?Promise.all([lade('numerius'),lade('einteilung'),FAUS?null:Promise.all([lade('scout'),lade('scout-liste')]).catch(function(e){warne(e);return null})]).then(function(r){TX=r[0];if(r[2])FX=Object.assign({},r[2][0].texte,r[2][1].texte);OT=r[1].ort||{};einbauen();return true}).catch(function(e){warne(e);return false}):Promise.resolve(false);

// ══════ Rahmen ══════
function bauen(){if(P)return true;var L=D.getElementById('ludus4');if(!L)return false;stil();P=D.createElement('div');P.id='gm7';P.hidden=true;P.tabIndex=-1;P.setAttribute('role','dialog');P.setAttribute('aria-label',t('titel'));
 P.innerHTML='<div class="g7kopf"><button type="button" class="knopf" data-g7="back">‹ '+ESC(t('zurueck'))+'</button><b>'+ESC(t('titel'))+'</b><button type="button" class="knopf" data-g7="zu" aria-label="'+ESC(t('zu'))+'">×</button></div>'+
  '<div class="g7buehne"><canvas width="780" height="520" aria-hidden="true"></canvas><span>'+ESC(t('amt'))+'</span></div><div class="g7leib"></div><div class="g7undo" role="status" hidden></div>';
 L.appendChild(P);P.addEventListener('click',function(){TIPP=root.performance.now()},true);P.addEventListener('click',klick);
 D.addEventListener('click',function(e){if(OFFEN&&e.target.closest&&e.target.closest('#gm [data-gm=zu]'))zu()},true);      // × im Mann darüber schließt alles
 D.addEventListener('keydown',function(e){if(e.key==='Escape'&&OFFEN&&!e.defaultPrevented&&!MANN()){e.preventDefault();zurueck()}});root.addEventListener('resize',function(){if(OFFEN&&!MANN())ruhe(true)});
 var K=root.AT3VB&&root.AT3VB.karten;if(K&&K.dazu){K.dazu('#gm7',function(){if(OFFEN&&!(root.performance.now()-TIPP<1500)&&!MANN())zu()});if(K.beobachte)K.beobachte(P)}
 var H=D.documentElement,sicht=H.dataset.vbsicht;new MutationObserver(function(){if(H.dataset.vbsicht!==sicht){sicht=H.dataset.vbsicht;if(OFFEN)zu()}}).observe(H,{attributes:true,attributeFilter:['data-vbsicht']});
 root.addEventListener('at3:schmied',function(){if(OFFEN)hole()});return true}
function voll(){return !(root.matchMedia&&root.matchMedia('(min-width:900px) and (min-height:560px)').matches)}
function ruhe(an){var v=an&&voll();D.documentElement.classList.toggle('gm7voll',!!v);var U=root.L4U,unten=U&&U.offen&&U.offen(),I=unten?U.instanz():root.L4;if(v){if(I&&I.ruhe&&I.laeuft&&I.laeuft()){RUHT=I;I.ruhe(true)}}else if(RUHT){var R=RUHT;RUHT=null;if(!(R===root.L4&&unten))R.ruhe(false)}}
function auf(o){if(OFFEN)return true;if(!TX||!kern()||!W()||!W().bereit()||!bauen())return false;var B=root.AT3VB;if(B&&B.menue)B.menue(false);
 HEIM=o&&o.heim||null;HER=D.activeElement;OFFEN=true;P.hidden=false;ruhe(true);undoWeg();DAT=null;el('.g7leib')._h='';el('.g7leib').innerHTML='<p class="leise">'+ESC(t('laedt'))+'</p>';el('.g7leib').scrollTop=0;GL=spiel().glad;UHR=setInterval(blick,1000);buehne();hole();P.focus({preventScroll:true});return true}
function zu(){if(!OFFEN)return;OFFEN=false;HEIM=null;P.hidden=true;clearInterval(UHR);NR++;undoWeg();ruhe(false);if(HER&&HER.isConnected&&HER.offsetParent)HER.focus({preventScroll:true});HER=null}
function zurueck(){var h=HEIM;zu();if(h)h()}      // GM8: heim() = wohin Back führt (Groms Laden)
function blick(){if(!OFFEN)return;if(MANN())return;if(voll())ruhe(true);var g=spiel()&&spiel().glad;if(g!==GL&&!WARTE){GL=g;hole()}}      // der Mann darüber gibt das Spielfeld beim Schließen frei: wieder ruhen
function klick(e){var b=e.target.closest&&e.target.closest('[data-g7]');if(!b||b.disabled)return;var a=b.dataset.g7,m=DAT&&b.dataset.pid?DAT.leute.filter(function(l){return l.pid===+b.dataset.pid})[0]:null,F=DAT&&b.dataset.pid?fabs().filter(function(l){return l.pid===+b.dataset.pid})[0]:null;
 if(a==='zu')return zu();if(a==='back')return zurueck();if(a==='undo')return zuruecknehmen();if(WARTE||!DAT)return;
 if(a==='mann'&&m){var s=m.L[0].k==='tr'?'work':m.L[0].k==='art'?'talent':'gear';if(root.AT3MANN&&m.pid)root.AT3MANN.auf(m.pid,{seite:s})}
 else if(a==='fmann'&&F){if(root.AT3MANN)root.AT3MANN.auf(F.pid,{seite:F.L[0].k==='waffe'?'gear':F.L[0].k==='zeichen'?'talent':'work'})}
 else if(a==='feins'&&F)fabLos([[F,F.L.filter(function(x){return x.k===b.dataset.i})[0]]],fx('num.eins'));else if(a==='flos'&&F)fabLos(F.L.filter(loesbar).map(function(x){return[F,x]}),fx('num.mann',{n:vor(F.name)}))
 else if(a==='waffen'||a==='verkauf')schalte('numerius',{tu:'schalter',k:a,an:DAT[a]?0:1});else if(a==='tw')schalte('rangArt',{tw:DAT.tw?0:1});
 else if(a==='feuer'){WARTE=true;var alt=DAT.feuer,n=0;kern().befehl('schmiedFeuer',{an:alt?0:1});(function w(){setTimeout(function(){hole().then(function(){if(DAT&&DAT.feuer!==alt||++n>25)fertig();else w()})},120)})()}
 else if(a==='eins'&&m){var x=m.L[+b.dataset.i];los({tu:'los',pid:m.pid,k:x.k,x:x.x},[roh1(m,x)],t('ok.eins',{n:vor(m.name)}))}
 else if(a==='los'&&m&&m.L.some(vonF))einzeln([m],t('ok.mann',{n:vor(m.name)}));else if(a==='alles'&&DAT.leute.some(function(l){return l.L.some(vonF)}))einzeln(DAT.leute,t('ok.alle'))
 else if(a==='los'&&m)los({tu:'los',pid:m.pid},[m.roh],t('ok.mann',{n:vor(m.name)}));else if(a==='alles')los({tu:'los',pid:0},DAT.leute.map(function(l){return l.roh}),t('ok.alle'))}
// ── Fabian (TS9) ──
function fx(k,w){return String(FX[k]==null?k:FX[k]).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function vonF(x){return !!FX&&x.von==='fabian'}
function loesbar(x){return x.k!=='klasse'&&x.k!=='lieb'}
function fabs(){return FX&&DAT&&DAT.fabian||[]}
function warteBis(da,frag){var n=0;return(function schau(){return(frag?frag():_().frage({was:'numerius'}).then(function(r){return !!r&&da(r)})).then(function(r){if(r)return 1;if(++n>60)return 0;return new Promise(function(ok){setTimeout(ok,n<10?40:120)}).then(schau)})})()}
// Lösen wie der Spieler: über die vorhandenen Befehle, danach gehört die Stelle niemandem mehr. Undo gibt sie Fabian zurück
function fabLos(L,text){L=L.filter(function(e){return e[1]});if(!L.length)return;WARTE=true;zeichne();var K=kern();L.forEach(function(e){var p=e[0].pid,x=e[1];if(x.k==='waffe')K.befehl('waffeArt',{pid:p,def:x.x,an:0});else if(x.k==='training')K.befehl('glaTraining',{pid:p,bereiche:[]});else K.befehl('glaSorte',{pid:p,sorte:''})});
 warteBis(function(r){return !L.some(function(e){return(r.fabian||[]).some(function(m){return m.pid===e[0].pid&&m.L.some(function(y){return y.k===e[1].k})})})}).then(function(ok){if(!ok)melde(t('zeit'));else{UN={fab:L.map(function(e){return{id:e[0].pid,art:e[1].k,nach:e[1].x}})};melde(text,true)}return hole()}).then(fertig,fertig)}
// Nur die eigenen Schlösser, wenn Fabian auch welche hat: eins nach dem anderen, damit seine stehen bleiben
function einzeln(leute,text){var J=[],Z=[];leute.forEach(function(m){var L=m.L.filter(function(x){return !vonF(x)});L.forEach(function(x){J.push({tu:'los',pid:m.pid,k:x.k,x:x.x})});if(L.length)Z.push(L.map(function(x){return roh1(m,x)}).reduce(function(a,r){return{pid:a.pid,fest:(a.fest||[]).concat(r.fest||[]),leer:(a.leer||[]).concat(r.leer||[]),art:Object.assign({},a.art,r.art),tr:r.tr||a.tr||[]}},{pid:m.pid}))});
 WARTE=true;zeichne();J.reduce(function(p,w){return p.then(function(){return _().tu('numerius',w)})},Promise.resolve()).then(function(){UN=Z;melde(text,true);return hole()}).then(fertig,fertig)}
function fabWort(x){return x.k==='waffe'?t('nur',{w:ware(x.x)}):x.k==='training'?x.x.map(function(b){return OT[b]||b}).join(', '):x.k==='zeichen'?fx('art.zeichen')+': '+fx('zeichen.'+x.x):x.k==='klasse'?fx('num.klasse',{k:fx('klasse.'+x.x)}):fx('art.lieb')}
function fabMann(m){var n=vor(m.name),L=m.L.some(loesbar);return '<div class="g7m"><button type="button" class="g7g" data-g7="fmann" data-pid="'+m.pid+'" aria-label="'+ESC(t('oeffne',{n:m.name}))+'"><canvas width="80" height="100" data-pid="'+m.pid+'"></canvas></button><div><b>'+ESC(m.name)+'</b></div>'+
 (L?'<button type="button" class="knopf g7l" data-g7="flos" data-pid="'+m.pid+'" aria-label="'+ESC(t('losVon',{n:n}))+'">'+ESC(t('los'))+'</button>':'<span></span>')+'<div class="g7c fab">'+m.L.map(function(x){var w=fx('num.wer',{s:fabWort(x)});return loesbar(x)?'<button type="button" data-g7="feins" data-pid="'+m.pid+'" data-i="'+x.k+'" aria-label="'+ESC(t('losEins',{s:w}))+'">'+ic('hut')+'<span>'+ESC(w)+'</span></button>':'<button type="button" data-g7="fmann" data-pid="'+m.pid+'">'+ic('hut')+'<span>'+ESC(w)+'</span></button>'}).join('')+'</div></div>'}
// Nur das eine Schloss, für Undo
function roh1(m,x){var r={pid:m.pid};if(x.k==='stueck')r.fest=[x.x];else if(x.k==='leer')r.leer=[x.x];else if(x.k==='art'){r.art={};r.art[x.x]=x.def}else if(x.k==='tr')r.tr=x.b;else{r.fest=m.roh.fest.filter(function(id){return !m.L.some(function(y){return y.k==='stueck'&&y.x===id})});r.leer=m.roh.leer.filter(function(p){return !m.L.some(function(y){return y.k==='leer'&&y.x===p})})}return r}
function fertig(){WARTE=false;if(OFFEN)zeichne()}
function schalte(art,w){WARTE=true;zeichne();return _().tu(art,w).then(function(q){if(!q.ok)melde(t('zeit'));return hole()}).then(fertig,fertig)}
function los(w,Z,text){WARTE=true;zeichne();return _().tu('numerius',w).then(function(q){if(!q.ok&&q.grund!=='none'){melde(t('zeit'));return hole()}UN=Z;melde(text,true);return hole()}).then(fertig,fertig)}

// ══════ Undo ══════
function melde(x,knopf){if(!OFFEN)return;var e=el('.g7undo');clearTimeout(UNuhr);e.innerHTML='<span>'+ESC(x)+'</span>'+(knopf?'<button type="button" class="knopf" data-g7="undo">'+ESC(t('undo'))+'</button>':'');e.hidden=false;UNuhr=setTimeout(undoWeg,knopf?UNDO_MS:4000)}
function undoWeg(){clearTimeout(UNuhr);UN=null;if(P)el('.g7undo').hidden=true}
function zuruecknehmen(){var L=UN;if(!L||WARTE)return;UN=null;WARTE=true;melde(t('undoLaeuft'));if(L.fab){var schon=false,q='n'+Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36);kern().befehl('tsTun',{q:q,zeilen:L.fab.slice(0,40)});warteBis(null,function(){return kern().scoutTun({was:'stand'}).then(function(s){schon=s&&s.erg&&s.erg.q===q&&s.erg.Z.every(function(e){return e[2]==='same'});return !!(s&&s.erg&&s.erg.q===q)})}).then(function(ok){melde(schon?fx('num.schon'):t(ok?'undoFertig':'zeit'));return hole()}).then(fertig,fertig);return}_().tu('numerius',{tu:'setz',L:L}).then(function(q){melde(t(q.ok?'undoFertig':'zeit'));return hole()}).then(fertig,fertig)}

// ══════ Inhalt ══════
function hole(){if(!OFFEN)return Promise.resolve();var nr=++NR,t0=root.performance.now();mess.fragen++;return _().frage({was:'numerius'}).then(function(r){if(nr!==NR||!OFFEN)return;if(!r)throw new Error('no data');DAT=r;zeichne();mess.ms=root.performance.now()-t0}).catch(warne)}
function schalter(k,an,text,ja,nein,unter){return '<button type="button" class="g7s'+(unter?' unter':'')+'" role="switch" data-g7="'+k+'" aria-checked="'+!!an+'">'+ic(k)+'<span><b>'+ESC(t(k+'.name'))+'</b><small>'+ESC(text)+'</small></span><em><i></i>'+ESC(an?ja:nein)+'</em></button>'}
function fest(k,text){return '<div class="g7f">'+ic(k)+'<span><b>'+ESC(t('immer.'+k))+'</b><small>'+ESC(text)+'</small></span></div>'}
function zahl(k,n){return t(k+(n===1?'.1':n?'.n':'.0'),{n:_().zahl(n)})}
function ware(d){return _().tx().stueck[d]||d}
function wort(x){return x.k==='stueck'?_().name(x.s):x.k==='art'?t('nur',{w:ware(x.def)}):x.k==='leer'?t('nackt',{p:t('platz.'+x.p)}):x.k==='ruest'?x.n===9?t('ruest9'):t('ruest',{n:x.n}):x.b.map(function(b){return OT[b]||b}).join(', ')}
function zeichne(){if(!OFFEN||!DAT)return;var d=DAT,eigen=d.leute.filter(function(m){return m.L.some(function(x){return !vonF(x)})}),h='<p>'+ESC(t('satz'))+'</p>';
 h+=schalter('waffen',d.waffen,t('waffen.'+d.waffen),t('an'),t('aus'));if(d.waffen)h+=schalter('tw',d.tw,t('tw.'+d.tw),t('ein'),t('nicht'),1);
 if(d.verkauf!=null)h+=schalter('verkauf',d.verkauf,d.verkauf||!d.rest?t('verkauf.'+d.verkauf):zahl('verkauf.0',d.rest),t('an'),t('aus'));
 if(d.feuer!=null)h+=schalter('feuer',d.feuer,t('feuer.'+d.feuer),t('feuer.an'),t('feuer.aus'));
 h+='<div class="g7k zu"><h3>'+ESC(t('zuKopf'))+'</h3>';
 if(!eigen.length)h+='<p class="leise">'+ESC(t('leer'))+'</p>';else{h+='<p class="leise">'+ESC(t('zuHilfe'))+'</p>'+eigen.map(mann).join('')+'<button type="button" class="knopf g7a" data-g7="alles">'+ESC(eigen.length&&fabs().length?fx('num.alles'):t('alles'))+'</button>'}
 if(fabs().length)h+='</div><div class="g7k"><h3>'+ESC(fx('num.kopf'))+'</h3><p class="leise">'+ESC(fx('num.hilfe'))+'</p>'+fabs().map(fabMann).join('');
 h+='</div><div class="g7k"><h3>'+ESC(t('immer.kopf'))+'</h3>'+fest('training',zahl('immer.training',d.orders))+fest('medicus',t('immer.medicus.t'))+fest('flicken',t('immer.flicken.t'))+'</div>';
 var e=el('.g7leib');if(e._h!==h){var y=e.scrollTop,A=D.activeElement,f=A&&e.contains(A)?[A.dataset.g7,A.dataset.pid||'',A.dataset.i||'']:null;e._h=h;e.innerHTML=h;e.scrollTop=y;gesichter();
  if(f)[].some.call(e.querySelectorAll('[data-g7="'+f[0]+'"]'),function(b){if((b.dataset.pid||'')===f[1]&&(b.dataset.i||'')===f[2]){b.focus({preventScroll:true});return true}})}
 P.classList.toggle('wartet',WARTE)}
function mann(m){var n=vor(m.name);return '<div class="g7m"><button type="button" class="g7g" data-g7="mann" data-pid="'+m.pid+'" aria-label="'+ESC(t('oeffne',{n:m.name}))+'"><canvas width="80" height="100" data-pid="'+m.pid+'"></canvas></button><div><b>'+ESC(m.name)+'</b>'+(m.weg?'<small>'+ESC(t('fort'))+'</small>':'')+
  '</div><button type="button" class="knopf g7l" data-g7="los" data-pid="'+m.pid+'" aria-label="'+ESC(t('losVon',{n:n}))+'">'+ESC(t('los'))+'</button><div class="g7c">'+m.L.map(function(x,i){if(vonF(x))return '';var w=wort(x);return '<button type="button" data-g7="eins" data-pid="'+m.pid+'" data-i="'+i+'" aria-label="'+ESC(t('losEins',{s:w}))+'">'+ic('zu')+'<span>'+ESC(w)+'</span></button>'}).join('')+'</div></div>'}

// Gesichter wie am Sklavenmarkt (1.0-Porträt aus dem Kampfkern), einmal je Mann, nur für sichtbare Zeilen, eins nach dem anderen
var REIHE=[],LAEUFT=false;
function gesichter(){if(SEHEN)SEHEN.disconnect();SEHEN=root.IntersectionObserver?new IntersectionObserver(function(L){L.forEach(function(e){if(e.isIntersecting){SEHEN.unobserve(e.target);wunsch(e.target)}})},{root:el('.g7leib'),rootMargin:'120px'}):null;
 [].forEach.call(P.querySelectorAll('.g7g canvas'),function(c){var b=GES.get(+c.dataset.pid);if(b)malG(c,b);else if(SEHEN)SEHEN.observe(c);else wunsch(c)})}
function malG(c,b){c.getContext('2d').drawImage(b,0,0);c.dataset.da=1}
function wunsch(c){REIHE.push(c);if(!LAEUFT)naechstes()}
function naechstes(){var c;do c=REIHE.pop();while(c&&!c.isConnected);if(!c||!OFFEN){LAEUFT=false;REIHE=[];return}LAEUFT=true;var pid=+c.dataset.pid,b=GES.get(pid);if(b){malG(c,b);return naechstes()}
 kern().glaDaten({person:pid}).then(function(r){if(!r||!r.g)return null;return spiel().lf.anschluss().then(function(K){return K.karten({lot:[r.g]},'',V||spiel().lf.V)}).then(function(e){var b=e&&e.bilder&&e.bilder[0];if(!b)return;GES.set(pid,b);if(GES.size>MAXG){var k=GES.keys().next().value;if(GES.get(k).close)GES.get(k).close();GES.delete(k)}[].forEach.call(P.querySelectorAll('.g7g canvas[data-pid="'+pid+'"]'),function(x){malG(x,b)})})}).catch(warne).then(naechstes)}

// ══════ Bühne: Raum, er, davor sein Pult ══════
var PULT=[[[223,287],[258,287],[258,243],[390,243],[390,262],[418,262],[418,234],[499,234],[499,212],[515,212],[515,287],[540,287],[540,327],[223,327]],[[249,326],[271,326],[271,454],[249,454]],[[487,326],[509,326],[509,454],[487,454]]],FIGUR=null,RAUM=null;
function malB(){if(!RAUM)return;var c=el('.g7buehne canvas'),g=c.getContext('2d');g.drawImage(RAUM,0,0);if(!FIGUR)return;var k=6.5/FIGUR.hoch;g.imageSmoothingEnabled=false;g.fillStyle='#0e0c0b66';g.fillRect(306,436,150,12);g.drawImage(FIGUR.bild,372-FIGUR.ax*k,444-FIGUR.ay*k,FIGUR.w*k,FIGUR.h*k);
 g.save();g.beginPath();PULT.forEach(function(L){L.forEach(function(p,i){g[i?'lineTo':'moveTo'](p[0],p[1])});g.closePath()});g.clip();g.drawImage(RAUM,0,0);g.restore();c.dataset.fertig=1}
function buehne(){if(!RAUM){var b=new Image();b.onload=function(){RAUM=b;malB()};b.onerror=function(){warne('stage')};b.src=BASIS+'gm/numerius.webp'+VS}
 if(!FIGUR&&root.L4KLEBEN&&root.L4KLEBEN.numerius)_().kampf('mannbild',{g:root.L4KLEBEN.numerius(),hoch:8}).then(function(f){FIGUR=f;malB()}).catch(warne)}

// ══════ Eingang im Menü ☰ ══════
function einbauen(){var m=D.querySelector('#vbMenu .kopf');if(!m||D.getElementById('gm7Knopf'))return;stil();var k=D.getElementById('gmEin');if(!k){k=D.createElement('div');k.id='gmEin';m.parentNode.insertBefore(k,m.nextSibling)}
 var b=D.createElement('button');b.type='button';b.id='gm7Knopf';b.className='gmBild';b.style.backgroundImage='url("'+BASIS+'gm/numerius.webp'+VS+'")';b.innerHTML='<b>'+ESC(t('titel'))+'</b><small>'+ESC(t('menue'))+'</small>';b.onclick=function(){auf()};k.appendChild(b)}

// ══════ Stil (Rattenpergament) ══════
function stil(){if(D.getElementById('gm7Css'))return;var c=D.createElement('style');c.id='gm7Css';c.textContent=
 '#gmEin{display:grid;gap:6px;margin:8px 0}.gmBild{display:block;width:100%;min-height:76px;box-sizing:border-box;padding:30px 10px 6px;text-align:left;font:inherit;color:#f6ecd0;background:#24140a 0 52%/160% auto;border:3px solid var(--rand);box-shadow:inset 0 -46px 30px -14px #0e0c0bdd;cursor:pointer;image-rendering:pixelated;text-shadow:0 2px 0 #0e0c0b}.gmBild b{font-weight:normal;font-size:24px;line-height:1;color:#f0c670;margin-right:10px}.gmBild small{font-size:18px}'+
 'html.gm7voll #ludus4{z-index:45}html.gm7voll :is(#vbMenuKnopf,#vbLudusKnopf){visibility:hidden}'+
 '#gm7:not([hidden]){--holz:#2a1a10;--gold:#f0c670;position:fixed;inset:0;z-index:8;display:grid;grid-template:auto auto minmax(0,1fr)/minmax(0,1fr);background:var(--papier);color:var(--tinte);font-size:20px;line-height:1.2;outline:0;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}#gm7 [hidden]{display:none!important}'+
 '#gm7 .g7kopf{grid-area:1/1;display:flex;align-items:center;gap:8px;padding:8px;background:var(--holz);border-bottom:3px solid var(--nacht)}#gm7 .g7kopf b{flex:1;text-align:center;font-weight:normal;font-size:26px;line-height:1;color:var(--gold)}#gm7 .g7kopf .knopf{flex:none;min-width:52px;min-height:46px;padding:6px 10px;margin:0}#gm7 .g7kopf [data-g7=back]{min-width:84px}#gm7 .g7kopf [data-g7=zu]{margin-left:32px;font-size:26px;line-height:1}'+
 '#gm7 .g7buehne{grid-area:2/1;position:relative;height:clamp(170px,27dvh,250px);overflow:hidden;border-bottom:4px solid var(--rand);background:var(--nacht)}#gm7 .g7buehne canvas{display:block;width:100%;height:100%;object-fit:cover;object-position:center 66%}#gm7 .g7buehne span{position:absolute;left:50%;bottom:6px;transform:translateX(-50%);white-space:nowrap;background:#c9992e;border:3px solid #6b4a10;box-shadow:inset 0 2px 0 #f0d078;padding:3px 12px;font-size:22px}'+
 '#gm7 .g7leib{grid-area:3/1;min-height:0;overflow:hidden auto;overscroll-behavior:contain;padding:10px 12px 20px;overflow-wrap:anywhere}#gm7 .g7leib p{margin:0 0 6px}#gm7 small{display:block;font-size:18px;line-height:1.1;color:var(--tinte2)}#gm7 b{font-weight:normal}#gm7 svg{flex:none;width:28px;height:28px;fill:currentColor}'+
 '#gm7 .g7s{display:flex;width:100%;align-items:center;gap:10px;min-height:64px;padding:8px 0;text-align:left;font:inherit;line-height:1.1;background:none;border:0;border-bottom:2px dotted var(--tinte2);color:inherit;cursor:pointer;touch-action:manipulation}#gm7 .g7s>span,#gm7 .g7f>span{flex:1;min-width:0}#gm7 .g7s b{display:block;font-size:22px}#gm7 .g7s.unter{padding-left:38px}#gm7 .g7s.unter svg{width:22px;height:22px}#gm7 .g7s>svg{color:var(--tinte2)}#gm7 .g7s[aria-checked=true]>svg{color:var(--blut)}'+
 '#gm7 .g7s em{flex:none;width:98px;font-style:normal;text-align:center;font-size:19px;color:var(--tinte2)}#gm7 .g7s[aria-checked=true] em{color:var(--blut)}#gm7 .g7s i{display:block;position:relative;width:54px;height:24px;margin:0 auto 3px;box-sizing:border-box;background:var(--papier2);border:3px solid var(--rand)}#gm7 .g7s i::after{content:"";position:absolute;left:1px;top:1px;width:20px;height:16px;background:var(--tinte2)}#gm7 .g7s[aria-checked=true] i{background:var(--blut)}#gm7 .g7s[aria-checked=true] i::after{left:auto;right:1px;background:var(--gold)}'+
 '#gm7 .g7k{border:3px solid var(--rand);background:#c6ae7c;padding:8px 10px;margin:14px 0 0}#gm7 .g7k h3{margin:0 0 4px;font-weight:normal;font-size:24px;line-height:1.1;color:var(--blut)}'+
 '#gm7 .g7m{display:grid;grid-template-columns:50px minmax(0,1fr) auto;gap:6px 10px;align-items:center;padding:8px 0;border-top:2px dotted var(--tinte2);content-visibility:auto;contain-intrinsic-size:auto 128px}#gm7 .g7m>div>b{font-size:22px}#gm7 .g7g{padding:0;width:50px;height:60px;border:3px solid var(--rand);background:#202d2f;cursor:pointer;overflow:hidden}#gm7 .g7g canvas{display:block;width:100%;height:100%;object-fit:cover;object-position:top;image-rendering:pixelated}#gm7 .g7l{min-height:46px;min-width:84px;margin:0}'+
 '#gm7 .g7c{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px}#gm7 .g7c button{display:flex;align-items:center;gap:6px;min-height:44px;max-width:100%;box-sizing:border-box;padding:4px 10px 4px 6px;font:inherit;font-size:19px;line-height:1.05;text-align:left;background:var(--knopf-an);border:2px solid var(--rand);color:var(--tinte);cursor:pointer;touch-action:manipulation}#gm7 .g7c svg{width:22px;height:22px;color:var(--blut)}#gm7 .g7c.fab button{background:#d9c08a;border-style:dashed}#gm7 .g7c.fab svg{color:#5a4a1c}#gm7 .g7a{width:100%;min-height:50px;margin:8px 0 0}'+
 '#gm7 .g7f{display:flex;align-items:center;gap:10px;padding:7px 0;border-top:2px dotted var(--tinte2)}#gm7 .g7f svg{color:var(--tinte2)}#gm7.wartet :is(.g7s,.g7l,.g7c,.g7a){opacity:.6}'+
 '#gm7 .g7undo{grid-area:3/1;align-self:end;z-index:3;display:flex;align-items:center;gap:10px;margin:0 8px 8px;padding:8px 10px;background:var(--tinte);color:var(--knopf-an);border:3px solid var(--gold)}#gm7 .g7undo span{flex:1}#gm7 .g7undo .knopf{flex:none;min-height:46px;margin:0}#gm7 button:focus-visible{outline:3px solid var(--gold);outline-offset:-3px}'+
 '@media (orientation:landscape) and (max-height:559px){#gm7:not([hidden]){grid-template:auto minmax(0,1fr)/minmax(0,38%) minmax(0,1fr)}#gm7 .g7kopf{grid-area:1/1/2/3;padding:4px 8px}#gm7 .g7buehne{grid-area:2/1;height:auto;border-bottom:0;border-right:4px solid var(--rand)}#gm7 .g7leib,#gm7 .g7undo{grid-area:2/2}}'+
 '@media (min-width:900px) and (min-height:560px){#gm7:not([hidden]){inset:8px 8px 8px auto;width:460px;border:3px solid var(--rand);box-shadow:0 0 0 3px var(--nacht);padding:0}}';D.head.appendChild(c)}

root.AT3NUMERIUSSEITE={bereit:BEREIT,auf:auf,zu:zu,offen:function(){return OFFEN},mess:mess,lage:function(){return{dat:DAT,wartet:WARTE,undo:!!UN,gesichter:GES.size,buehne:!!(P&&el('.g7buehne canvas').dataset.fertig)}}};
})(typeof self!=='undefined'?self:this);
