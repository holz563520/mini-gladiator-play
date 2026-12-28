// WAS DIE DATEI TUT: The Men (GLADIATORMENUE_FAHRPLAN.md, Schritt GM6): self.AT3MEN. Eine Seite für alle Männer: oben die Siegertreppe mit den Ersten der Rangfolge (echte Figuren vor dem leeren Blood Ring),
// darunter „Needs you“ (höchstens drei echte Entscheidungen), „Who picks first?“ (Talent, Fight value, Both mit Faktoren), ab zwölf Männern ein Filter, dann alle Männer in der Reihenfolge, in der sie zugreifen.
// · Gerechnet wird im Weltkern (rangfolge.js): Auskunft glaDaten({rang:1}), Befehle rangArt und rangLieb (▲). Die Seite zeigt nur.
// · Needs you: fehlendes Glied und schlecht verheilte Stelle (führen auf seine Seite Body, gefragt wird nur, was dort als echte Frage steht: AT3MANNSEITEN.fragen), neuer Mann, für den 1.0 eine andere Klasse empfiehlt (führt auf seine Seite Work). „Later“ stellt eine Frage
//   zehn Spieltage zurück, nur in diesem Browser. Wer liegt, unterwegs oder ungeprüft ist, fragt nicht.
// · Antippen eines Mannes öffnet sein Menü (mann.js); Back führt hierher zurück, an dieselbe Stelle der Liste. ‹ › dort folgt dieser Reihenfolge samt Filter: reihe(pid).
// · Wege hierher: Karte an Barracks und Ludus (tippen.js) und Knopf im Menü ☰.
// · Kosten: geschlossen nichts. Offen nichts je Bild: Zeilen außerhalb des Bilds rechnet der Browser nicht (content-visibility), Gesichter (AT3GESICHT.sammler) und Waffen (waffenbild) kommen erst für sichtbare
//   Zeilen aus dem Kampfkern und bleiben gemerkt. Einmal je Sekunde ein Blick, ob sich etwas geändert hat. Am Handy ruht das Spielfeld darunter.
// · Gleicher Vorname unter den Ersten drei: der Nachname steht darunter, die Stufen werden dafür etwas höher (.gleich). Der Dritte steht gespiegelt, so zeigt seine Waffe zur Mitte statt aus dem Bild, und liegt vorn: Kein Gesicht wird von einer Waffe verdeckt.
// · GM8: auf({heim, seite, gear, wahl}): Seite, auf der ein Mann aufgeht. wahl = {id, name, leute, text(q)} „Give to …“ aus dem Waffenbrief: nur wer das Stück tragen darf, Antippen öffnet Gear mit dem Stück oben.
// Nichts im Spielstand. Notausschalter ?gm6=0, ?gm=0 (Namensliste wie vorher). Texte ../sprache/the-men-en.json. Bühne gm/men.webp (tools/gm2-buehnen.cjs men).
(function(root){
'use strict';
var D=root.document,MA=root.AT3MANN;if(!D||!MA||/[?&]gm[26]?=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VS=V?'?v='+V:'';
var AB=12,HOECHSTENS=3,HOCH=4,SPAETER=10,LAGER='at3-gm6-later',ROLLEN=['Soldat','Fernkämpfer','Assassine'],FILTER=['alle'].concat(ROLLEN,['verletzt','neu']);
var TX=null,P=null,LI=null,ROLL=null,OFFEN=false,HEIM=null,R=null,RNR=0,FI='alle',Z=new Map(),IO=null,SAM=null,AB1=null,ODDS=null,GL=null,UHR=0,UNuhr=0,UN=null,WILL=[],LAEUFT=0,WB=new Map(),FIG=new Map(),KLASSE=new Map(),mess={auf:0,aufMs:0,listeMs:0,bilder:0,fehler:''};
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function t(k,w){var o=TX;k.split('.').forEach(function(x){o=o&&o[x]});return String(o==null?k:o).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function spiel(){return root.AT3SPIEL||null}
function kern(){var s=spiel();return s&&s.kern?s.kern():null}
function alle(){var s=spiel();return s&&s.glad&&s.glad.per||{}}
function per(id){return alle()[id]||null}
function vor(p){return String(p&&p.name||'He').split(' ')[0]}
function el(q){return P.querySelector(q)}
function warne(x){mess.fehler=String(x&&x.message||x);if(root.console)console.warn('GM6:',x)}
// Gesichter: gesicht.js ist meist noch nicht da (nahaufnahme.js holt sie erst mit dem ersten lebenden Gesicht)
var GES=null;function gesichter(){if(root.AT3GESICHT)return Promise.resolve();return GES||(GES=new Promise(function(ok){var s=D.createElement('script');s.src=BASIS+'../gesicht.js'+VS;s.onload=function(){ok()};s.onerror=function(){GES=null;ok()};D.head.appendChild(s)}))}
var BEREIT=root.fetch&&SKRIPT?Promise.all([MA.bereit,root.fetch(BASIS+'../sprache/the-men-en.json'+VS).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})]).then(function(r){TX=r[1];menueKnopf();return r[0]}).catch(function(e){warne(e);return false}):Promise.resolve(false);
function da(){return !!(TX&&MA.texte()&&kern()&&D.getElementById('ludus4'))}

// ══════ Rangfolge ══════
// Ohne Auskunft (?gm1=0) stehen die Männer nach Namen da, dann fehlen auch die Knöpfe zur Rangfolge
function ersatz(){var A=alle();return{leute:Object.keys(A).filter(function(i){return A[i]}).sort(function(a,b){var x=String(A[a].name),y=String(A[b].name);return x<y?-1:x>y?1:a-b}).map(function(i,n){return{pid:+i,platz:n+1,talent:A[i].u?null:A[i].talent,unb:A[i].u?1:0}})}}
function holen(){var K=kern(),nr=++RNR;if(!K)return Promise.resolve(null);return K.glaDaten({rang:1}).then(function(r){if(nr===RNR)R=r||Object.assign(ersatz(),{ohne:1});return R}).catch(function(x){warne(x);return R})}
function leute(){return R?R.leute.filter(function(l){return per(l.pid)}):[]}
function passt(l){var p=per(l.pid);return FI==='alle'||(FI==='verletzt'?(p.hp==null?100:p.hp)<70||!!p.ruht:FI==='neu'?!!l.unb:p.klasse===FI)}
function sichtbar(){var L=leute(),W=HEIM&&HEIM.wahl;if(W)return W.leute.map(function(q){return L.filter(function(l){return l.pid===q.pid})[0]}).filter(Boolean);return FI==='alle'||L.length<AB?L:L.filter(passt)}
// Für ‹ › im Menü des Mannes: gefiltert, solange man aus der gefilterten Liste kommt, sonst alle
function reihe(pid){if(!R){holen();return null}var L=leute(),A=alle(),ids=L.map(function(l){return l.pid}),h={};if(HEIM&&P&&MA.vonListe()){var F=sichtbar().map(function(l){return l.pid});if(F.indexOf(pid)>=0)return F}
 ids.forEach(function(i){h[i]=1});for(var i in A)if(A[i]&&!h[i])ids.push(+i);return ids}

// ══════ Rahmen ══════
function bauen(){if(P)return true;var L=D.getElementById('ludus4');if(!L)return false;stil();P=D.createElement('div');P.id='gmm';P.hidden=true;P.tabIndex=-1;P.setAttribute('role','dialog');P.setAttribute('aria-label',t('titel'));
 P.innerHTML='<div class="gmmkopf"><button type="button" class="knopf" data-gmm="back">‹ '+ESC(t('zurueck'))+'</button><b>'+ESC(t('titel'))+'</b><button type="button" class="knopf" data-gmm="zu" aria-label="'+ESC(t('zu'))+'">×</button></div>'+
  '<div class="gmmroll"><div class="gmmbuehne">'+[2,3,1].map(function(n){return '<button type="button" class="gmmpod p'+n+'" data-gmm="mann" hidden><canvas width="464" height="320" aria-hidden="true"></canvas><span><b>'+n+'</b><i></i></span></button>'}).join('')+'</div>'+
  '<div class="gmmleib"><div class="gmmwahl" role="status" hidden></div><div class="gmmfab" hidden></div><div class="gmmnot" hidden></div><div class="gmmrang" hidden></div><div class="gmmfilter" hidden></div><div class="gmmliste"></div></div></div><div class="gmmundo" role="status" hidden></div>';
 el('.gmmbuehne').style.backgroundImage='url("'+BASIS+'gm/men.webp'+VS+'")';ROLL=el('.gmmroll');LI=el('.gmmliste');L.appendChild(P);P.addEventListener('click',klick);
 D.addEventListener('keydown',function(e){if(e.key==='Escape'&&OFFEN&&!e.defaultPrevented){e.preventDefault();zurueck()}});root.addEventListener('resize',function(){if(OFFEN)MA.ruhe(true)});
 var K=root.AT3VB&&root.AT3VB.karten;if(K&&K.dazu){K.dazu('#gmm',function(){if(OFFEN)zu()});if(K.beobachte)K.beobachte(P)}
 root.addEventListener('ludus4:unten',function(){if(OFFEN)zu()});
 var H=D.documentElement,sicht=H.dataset.vbsicht;new MutationObserver(function(){if(H.dataset.vbsicht!==sicht){sicht=H.dataset.vbsicht;if(OFFEN)zu()}}).observe(H,{attributes:true,attributeFilter:['data-vbsicht']});
 IO=new root.IntersectionObserver(function(E){E.forEach(function(e){var r=Z.get(+e.target.dataset.pid);if(!r)return;r.da=e.isIntersecting;if(r.da){tut(r);bilder(r)}})},{root:ROLL,rootMargin:'350px 0px'});return true}
// GM8: Bildknopf neben Numerius (Kasten #gmEin); ohne ihn (?gm7=0, ?gm8=0) der Textknopf wie vorher
function menueBild(zu){var m=D.querySelector('#vbMenu .kopf'),k=D.getElementById('gmEin');if(!root.AT3GM8||!root.AT3NUMERIUSSEITE||!m)return false;if(!k){k=D.createElement('div');k.id='gmEin';m.parentNode.insertBefore(k,m.nextSibling)}
 if(k.querySelector('[data-gmm]'))return true;var b=D.createElement('button');b.type='button';b.className='gmBild';b.dataset.gmm='menue';b.style.backgroundImage='linear-gradient(#0e0c0b22 25%,#0e0c0bdd 62%),url("'+BASIS+'gm/men.webp'+VS+'")';b.innerHTML='<b>'+ESC(t('knopf'))+'</b><small>'+ESC(t('menue'))+'</small>';b.onclick=zu;k.insertBefore(b,k.firstChild);return true}
function menueKnopf(){if(menueBild(ausMenue))return;var m=D.querySelector('#vbMenu .vbKnoepfe');if(!m||m.querySelector('[data-gmm]'))return;var b=D.createElement('button');b.type='button';b.className='knopf klein';b.dataset.gmm='menue';b.textContent=t('knopf');m.insertBefore(b,m.firstChild);b.onclick=ausMenue}
function ausMenue(){var VB=root.AT3VB;if(VB&&VB.menue)VB.menue(false);if(VB&&VB.ansicht!=='ludus'&&VB.zeige)VB.zeige('ludus');var U=root.L4U;if(U&&U.offen&&U.offen())U.zu({sofort:true});if(MA.offen())MA.zu();root.setTimeout(function(){auf()},0)}
function knopf(n,attr){return '<p><button type="button" class="knopf gmmauf" '+attr+' style="min-height:48px;width:100%;font-size:22px">'+ESC(t('knopf'))+' <span class="leise" style="font-size:18px">· '+ESC(t(n===1?'zahl1':'zahl',{n:n}))+'</span></button></p>'}
// o.heim() = wohin Back führt (Karte an Barracks oder Ludus)
function auf(o){if(!da()||!bauen())return false;var t0=root.performance.now(),neu=!OFFEN;HEIM={fn:o&&o.heim||null,seite:o&&o.seite||'',gear:o&&o.gear||null,wahl:o&&o.wahl||null};P.classList.toggle('waehlt',!!HEIM.wahl);if(neu){FI='alle';mess.auf++}zeige();if(neu)ROLL.scrollTop=0;if(R)alles();holen().then(function(){if(OFFEN)alles();mess.listeMs=root.performance.now()-t0});seltenheit();mess.aufMs=root.performance.now()-t0;return true}
function zeige(){var K=root.AT3VB&&root.AT3VB.karten;if(K&&K.zu)K.zu();[].forEach.call(D.querySelectorAll('#ludus4 .l4rahmen>.l4karte'),function(e){e.hidden=true});OFFEN=true;P.hidden=false;MA.ruhe(true);clearInterval(UHR);UHR=setInterval(blick,1000);GL=spiel().glad;P.focus({preventScroll:true})}
function verdecke(){OFFEN=false;P.hidden=true;clearInterval(UHR);undoWeg();WILL=[];if(SAM){SAM.zu();SAM=null}}
function zu(){if(!OFFEN)return;verdecke();HEIM=null;MA.ruhe(false)}
function zurueck(){var h=HEIM&&HEIM.fn;zu();if(h)h()}
// Zum Mann und genau hierher zurück
function mann(pid,seite){if(!per(pid))return;var y=ROLL.scrollTop,h=HEIM;verdecke();if(!MA.auf(pid,{seite:seite||h&&h.seite,gear:!seite&&h&&h.gear||null,stueck:h&&h.wahl&&h.wahl.id||'',satz:function(i){return root.L4LEUTE&&root.L4LEUTE.satz?root.L4LEUTE.satz(i):''},heim:function(){HEIM=h;MED.clear();zeige();ROLL.scrollTop=y;alles();ROLL.scrollTop=y;holen().then(function(){if(OFFEN)alles()})}})){zeige();ROLL.scrollTop=y}}
function klick(e){var b=e.target.closest&&e.target.closest('[data-gmm]');if(!b||!P.contains(b))return;var a=b.dataset.gmm,w=b.dataset.w;
 if(a==='zu')zu();else if(a==='fabian')zuFabian();else if(a==='back')zurueck();else if(a==='mann')mann(+b.dataset.pid);else if(a==='lieb')lieb(+b.dataset.pid,b.getAttribute('aria-pressed')==='true'?0:1,true);
 else if(a==='art')befehl('rangArt',{m:w});else if(a==='fak'){var k=w[0],n=(R[k]|0)+(w[1]==='+'?1:-1),o={};if(n<1||n>5)return;o[k]=n;befehl('rangArt',o)}
 else if(a==='filter'){FI=w;liste();filter();var y=ROLL.scrollTop+el('.gmmfilter').getBoundingClientRect().top-ROLL.getBoundingClientRect().top-8;if(ROLL.scrollTop>y)ROLL.scrollTop=y}
 else if(a==='frage')frage(b);else if(a==='spaeter')spaeter(b.dataset.k);else if(a==='undo'&&UN){var u=UN;undoWeg();lieb(u.pid,u.an?0:1,false)}}
function blick(){var s=spiel(),G=s&&s.glad;if(!OFFEN)return;if(G!==GL){GL=G;holen().then(function(){if(OFFEN)alles()})}else Z.forEach(function(r){if(r.da)tut(r)})}

// ══════ Befehle ══════ gezeigt wird erst, was der Weltkern bestätigt
function stand(){return R&&JSON.stringify([R.m,R.x,R.y,R.leute.map(function(l){return l.lieb?l.pid:0})])}
function befehl(art,w){var K=kern(),alt=stand(),bis=root.performance.now()+4000;if(!K||!R||R.ohne)return Promise.resolve(false);K.befehl(art,w);
 return new Promise(function(ok){(function warte(){holen().then(function(){if(!OFFEN)return ok(false);if(stand()!==alt){alles();return ok(true)}if(root.performance.now()>bis){melde(t('rang.nein'));return ok(false)}root.setTimeout(warte,90)})})()})}
function lieb(pid,an,sagen){var p=per(pid);if(!p)return;befehl('rangLieb',{pid:pid,an:an}).then(function(ok){if(!ok||!sagen)return;UN={pid:pid,an:an};melde(t(an?'rang.an':'rang.aus',{n:vor(p)}),true)})}
function melde(x,kn){var e=el('.gmmundo');clearTimeout(UNuhr);e.innerHTML='<span>'+ESC(x)+'</span>'+(kn?'<button type="button" class="knopf" data-gmm="undo">'+ESC(t('rang.undo'))+'</button>':'');e.hidden=false;UNuhr=setTimeout(undoWeg,kn?8000:4000)}
function undoWeg(){clearTimeout(UNuhr);UN=null;if(P)el('.gmmundo').hidden=true}

// ══════ Inhalt ══════
function setze(e,h){if(e._h!==h){e._h=h;e.innerHTML=h}}
function alles(){var w=el('.gmmwahl'),W=HEIM&&HEIM.wahl;w.hidden=!W;if(W)setze(w,'<b>'+ESC(t('wahl',{s:W.name}))+'</b><small>'+ESC(t('wahlText'))+'</small>');fabian();treppe();rang();filter();liste();fragen()}
// TS5: Knopf Ask Fabian (scout.js), Back führt genau hierher zurück
function fabian(){var F=root.AT3SCOUTSEITE,e=el('.gmmfab');e.hidden=!(F&&F.da())||!!(HEIM&&HEIM.wahl);if(!e.hidden)setze(e,F.knopf('data-gmm="fabian"'))}
function zuFabian(){var y=ROLL.scrollTop,h=HEIM;function her(){HEIM=h;zeige();alles();ROLL.scrollTop=y}verdecke();if(!root.AT3SCOUTSEITE.auf({heim:her}))her()}
function treppe(){var L=leute(),N=L.slice(0,3).map(function(l){return vor(per(l.pid))}),oft=function(v){return N.filter(function(x){return x===v}).length>1};el('.gmmbuehne').classList.toggle('gleich',N.some(oft));
 [1,2,3].forEach(function(n){var b=el('.gmmpod.p'+n),l=L[n-1],p=l&&per(l.pid);b.hidden=!p;if(!p)return;if(+b.dataset.pid!==l.pid){b.dataset.pid=l.pid;b._k='';b.querySelector('canvas').getContext('2d').clearRect(0,0,464,320)}setze(b.querySelector('i'),ESC(vor(p))+(oft(vor(p))?'<br>'+ESC(String(p.name).slice(vor(p).length+1)):''));b.setAttribute('aria-label',t('platz',{p:n,n:p.name}));figur(b,l.pid)})}
function rang(){var e=el('.gmmrang');e.hidden=!R||!!R.ohne;if(e.hidden)return;
 var h='<h5>'+ESC(t('rang.titel'))+'</h5><div class="gmmdrei">'+['talent','kampf','beide'].map(function(m){return '<button type="button" class="knopf" data-gmm="art" data-w="'+m+'" aria-pressed="'+(R.m===m)+'">'+ESC(t('rang.'+m))+'</button>'}).join('')+'</div>';
 if(R.m==='beide')h+=[['x','talent'],['y','kampf']].map(function(f){var n=t('rang.'+f[1]),v=R[f[0]];return '<div class="gmmfak"><span>'+ESC(n)+'</span><button type="button" class="knopf" data-gmm="fak" data-w="'+f[0]+'-" aria-label="'+ESC(t('rang.weniger',{w:n}))+'"'+(v<=1?' disabled':'')+'>−</button><b>×'+v+'</b><button type="button" class="knopf" data-gmm="fak" data-w="'+f[0]+'+" aria-label="'+ESC(t('rang.mehr',{w:n}))+'"'+(v>=5?' disabled':'')+'>+</button></div>'}).join('');
 setze(e,h+'<p>'+ESC(t('rang.satz'))+'</p>')}
function filter(){var e=el('.gmmfilter'),L=leute(),alt=FI;e.hidden=L.length<AB||!!(HEIM&&HEIM.wahl);if(e.hidden){FI='alle';return}
 var N={};FILTER.forEach(function(f){FI=f;N[f]=L.filter(passt).length});FI=alt;
 setze(e,FILTER.filter(function(f){return f==='alle'||f===FI||N[f]&&N[f]<L.length}).map(function(f){return '<button type="button" class="knopf" data-gmm="filter" data-w="'+f+'" aria-pressed="'+(f===FI)+'">'+ESC(t('filter.'+f))+' '+N[f]+'</button>'}).join(''))}
function pidWahl(pid){return HEIM.wahl.leute.filter(function(q){return q.pid===pid})[0]}
function neueZeile(pid){var e=D.createElement('div'),r={pid:pid,e:e,da:false};e.className='gmmz';e.dataset.pid=pid;
 e.innerHTML='<b class="nr"></b><button type="button" class="gmmm" data-gmm="mann" data-pid="'+pid+'"><span class="ges" aria-hidden="true"><canvas width="8" height="8"></canvas></span><span class="tx"><b></b><small class="kl"></small><span class="bk" role="img"><i></i></span><small class="tu"></small></span><span class="wa" aria-hidden="true"></span></button><button type="button" class="knopf gmml" data-gmm="lieb" data-pid="'+pid+'">▲</button>';
 r.nr=e.firstChild;r.name=e.querySelector('.tx b');r.kl=e.querySelector('.kl');r.bk=e.querySelector('.bk');r.tu=e.querySelector('.tu');r.ges=e.querySelector('.ges');r.wa=e.querySelector('.wa');r.l=e.querySelector('.gmml');Z.set(pid,r);return r}
function text(e,s){if(e.textContent!==s)e.textContent=s}
function liste(){var L=sichtbar(),dr={},n=null;Z.forEach(function(r,pid){if(!per(pid)){IO.unobserve(r.e);r.e.remove();Z.delete(pid)}});
 L.forEach(function(l){dr[l.pid]=1;var r=Z.get(l.pid),p=per(l.pid),h=p.hp==null?100:Math.max(0,Math.min(100,Math.round(p.hp)));if(!r){r=neueZeile(l.pid);IO.observe(r.e)}r.l0=l;
  text(r.nr,String(l.platz));text(r.name,p.name);text(r.kl,t('klasse.'+p.klasse)+' · '+(HEIM&&HEIM.wahl&&HEIM.wahl.text(pidWahl(l.pid))||selten(l)));if(r.h!==h){r.h=h;r.bk.firstChild.style.width=h+'%';r.bk.classList.toggle('weh',h<50);r.bk.setAttribute('aria-label',t('gesund',{h:h}))}
  r.l.hidden=!!R.ohne;r.l.setAttribute('aria-pressed',!!l.lieb);if(r.ln!==p.name){r.ln=p.name;r.l.setAttribute('aria-label',t('rang.lieb',{n:p.name}))}});
 Z.forEach(function(r,pid){if(!dr[pid]&&r.e.parentNode){r.e.remove();r.da=false}});
 // nur verschieben, was nicht schon richtig steht
 n=LI.firstChild;L.forEach(function(l){var e=Z.get(l.pid).e;if(e===n)n=n.nextSibling;else LI.insertBefore(e,n)});if(n&&n.className==='leise')n.remove();if(!L.length)LI.innerHTML='<p class="leise">'+ESC(t('keine'))+'</p>';
 Z.forEach(function(r){if(r.da){tut(r);bilder(r)}})}
function tut(r){var p=per(r.pid),l=r.l0,L=root.L4LEUTE,s='';if(!p)return;if(p.ruht||p.bett)s=t('tut.bett');else if(l&&l.weg)s=t('tut.weg');else{s=L&&L.satz&&L.satz(r.pid)||'';s=s.replace(/^\S+\s+(is\s+)?/,'');s=s?s[0].toUpperCase()+s.slice(1):t('tut.da')}text(r.tu,s)}
// „1 in …“: Verteilung aus 1.0 (buy-odds.js, einmal aus dem Kampfkern), Wortlaut wie beim Kauf (oddsText)
function selten(l){var o=spiel().kandidat;return l.talent==null?t('ungeprueft'):ODDS&&o?o.odds({atLeast:ODDS[l.talent],better:0}).ein.replace(/\.0$/,''):'1 in …'}
function seltenheit(){if(ODDS||!spiel().kandidat)return;Promise.all([root.AT3TALENT?root.AT3TALENT.tafel():MA.kampf('seltenheit',{}),spiel().kandidat.laden()]).then(function(r){ODDS=r[0].mann;if(OFFEN&&R)liste()}).catch(warne)}

// ══════ Bilder ══════ volle Daten nur für sichtbare Zeilen, höchstens zwei Anfragen zugleich, die neuesten zuerst
function marke(pid){var p=per(pid);return p?(p.gv|0)+'|'+JSON.stringify(p.rue||0):''}
function person(pid){return kern().glaDaten({person:pid}).then(function(r){if(!r||!r.g)throw new Error('no data '+pid);return r.g})}
function bilder(r){if(r.k===marke(r.pid)||WILL.indexOf(r)>=0)return;WILL.push(r);pumpe()}
function pumpe(){while(LAEUFT<2&&WILL.length){var r=WILL.pop();if(!r.da||!OFFEN)continue;LAEUFT++;(function(r,k){Promise.all([person(r.pid),gesichter()]).then(function(x){var g=x[0];if(!OFFEN)return;r.k=k;gesicht(r,g);return waffe(r,g)}).catch(warne).then(function(){LAEUFT--;pumpe()})})(r,marke(r.pid))}}
function gesicht(r,g){var G=root.AT3GESICHT,s=spiel(),k;if(!G||!G.sammler)return;k=G.stempel(g);if(r.gk===k)return;
 function da(b){r.gk=k;mess.bilder++;return alsBild('g|'+k,b.width,b.height,function(g){g.drawImage(b,0,0)}).then(function(u){if(r.gk===k)r.ges.style.backgroundImage=u})}
 if(BI.has('g|'+k)||G.merk.has(k))return da(G.merk.get(k)||{width:1,height:1});r.k='';      // leer, bis das Bild da ist: bricht der Sammler beim Zudecken ab, wird beim nächsten Mal neu gefragt
 if(!SAM)SAM=G.sammler({ka:function(){return s.lf.anschluss()},v:V||s.lf.V,hoch:1.14,still:function(){return OFFEN}});if(r.wartet===k&&r.sam===SAM)return;r.wartet=k;r.sam=SAM;SAM.dazu([{cv:r.ges.firstChild,key:k,g:g,spaet:true,bild:function(b){r.wartet='';r.k=marke(r.pid);da(b)}}])}
// Fertige Bilder als Hintergrund statt als Leinwand: jede Leinwand wäre beim Rollen eine eigene Ebene (gemessen: halbe Rechenzeit je Bild ohne sie). Gleiche Waffen teilen sich ein Bild.
var BI=new Map(),BC=null;
function alsBild(k,w,h,male){if(BI.has(k))return BI.get(k);var c=BC||(BC=D.createElement('canvas'));c.width=w;c.height=h;male(c.getContext('2d'));var p=new Promise(function(ok){c.toBlob(function(b){ok('url("'+root.URL.createObjectURL(b)+'")')})});BI.set(k,p);
 if(BI.size>400){var a=BI.keys().next().value;BI.get(a).then(function(u){root.URL.revokeObjectURL(u.slice(5,-2))});BI.delete(a)}return p}
function stueck(g){var e=g.enemyGear||{},x=g.role==='Fernkämpfer'?e.weapon||e.secondary:e.secondary||e.weapon;return x?{kind:x.kind||'weapon',def:x.def,q:x.q|0,mat:x.material||'metal',zustand:x.maxDurability?x.durability/x.maxDurability:1,stufe:0,modell:x.modell}:null}
function waffe(r,g){var s=stueck(g),k=s?[s.def,s.q,s.mat,s.zustand>=.6?0:s.zustand>=.25?1:2,s.modell||''].join('|'):'';if(r.wk===k)return;function zeig(b){r.wk=k;if(!b){r.wa.style.backgroundImage='';return}var W=148,H=112;alsBild('w|'+k,W,H,function(c){c.translate(W/2,H/2);c.rotate(-Math.PI/2);var m=Math.min((W-12)/b.height,(H-12)/b.width,2.4);c.imageSmoothingEnabled=false;c.scale(m,m);c.drawImage(b,-b.width/2,-b.height/2)}).then(function(u){if(r.wk===k)r.wa.style.backgroundImage=u})}
 if(!s||WB.has(k))return zeig(s&&WB.get(k));
 return MA.kampf('waffenbild',{stuecke:[s],hoch:2}).then(function(x){var q=x.teile[Object.keys(x.teile)[0]],c=null;if(q){c=D.createElement('canvas');c.width=q.w;c.height=q.h;c.getContext('2d').drawImage(x.bild,q.x,q.y,q.w,q.h,0,0,q.w,q.h)}if(x.bild.close)x.bild.close();WB.set(k,c);if(WB.size>150)WB.delete(WB.keys().next().value);zeig(c)})}
function figur(b,pid){var k=pid+'|'+marke(pid);if(b._k===k)return;b._k=k;function male(x){if(b._k!==k)return;var c=b.querySelector('canvas'),g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.drawImage(x,0,0);c.dataset.fertig=pid}
 if(FIG.has(k))return male(FIG.get(k));person(pid).then(function(g){return MA.kampf('mannbild',{g:g,hoch:HOCH})}).then(function(x){FIG.set(k,x.bild);if(FIG.size>6){var a=FIG.keys().next().value;FIG.get(a).close();FIG.delete(a)}male(x.bild)}).catch(function(x){if(b._k===k)b._k='';warne(x)})}

function ohneBild(){var n=0,b=ROLL&&ROLL.getBoundingClientRect();if(OFFEN)Z.forEach(function(r){if(!r.da||r.gk)return;var q=r.e.getBoundingClientRect();if(q.bottom>b.top&&q.top<b.bottom)n++});return n}

// ══════ Needs you ══════
function merk(){try{return JSON.parse(root.localStorage.getItem(LAGER)||'{}')||{}}catch(x){return{}}}
function heute(){var G=spiel().glad;return G&&G.heute|0}
function schl(l,art,x){return[(spiel().glad.wseed||0),l.pid,art,x].join('.')}
function spaeter(k){var M=merk(),h=heute(),i;for(i in M)if(M[i]<=h||M[i]>h+SPAETER)delete M[i];M[k]=h+SPAETER;try{root.localStorage.setItem(LAGER,JSON.stringify(M))}catch(x){}SPAET[k]=1;fragen()}
var SPAET={};
// Empfohlene Klasse wie auf der Karte und am Markt (1.0 barracks.js), nur für frisch Geprüfte und einmal je Datenstand
function klasse(l){var k=l.pid+'|'+per(l.pid).gv,s=spiel();if(KLASSE.has(k))return KLASSE.get(k);KLASSE.set(k,'');person(l.pid).then(function(g){return s.lf.anschluss().then(function(KA){return KA.karten({lot:[g],ohneBild:true},'',V||s.lf.V)})}).then(function(x){KLASSE.set(k,x.karten[0]&&x.karten[0].best||'');if(OFFEN)fragen()}).catch(function(x){warne(x)});return ''}
// Medicus: der Weltkern nennt, wer in Frage kommt, was wirklich zu entscheiden ist, sagt GM5 (Chancen, Spender, Leave it). Einer nach dem anderen, und nur, bis drei Fragen da sind
var MED=new Map(),MEDL=false;
function medicus(l){var M=root.AT3MANNSEITEN,k=l.pid+'|'+marke(l.pid);if(!M||!M.fragen)return[l.fehlt?{art:'annaehen',stelle:l.fehlt}:{art:'operation',stelle:l.narbe}];if(MED.has(k))return MED.get(k);if(MEDL)return null;MEDL=true;
 M.fragen(l.pid).catch(function(x){warne(x);return[]}).then(function(F){MED.set(k,F);MEDL=false;if(OFFEN)fragen()});return null}
function anliegen(){var L=leute().filter(function(l){var p=per(l.pid);return !l.unb&&!l.weg&&!p.ruht&&!p.bett}),M=merk(),h=heute(),A=[],viele=leute().length>1;function dazu(l,art,x,s){var k=schl(l,art,x),b=M[k];if(!SPAET[k]&&!(b>h&&b<=h+SPAETER)&&!A.some(function(a){return a.pid===l.pid}))A.push({pid:l.pid,art:art,k:k,s:s})}
 var T=MA.texte().body.teile;function teil(x){return String(T[x]||x).toLowerCase()}
 function med(l){var F=A.length<HOECHSTENS&&medicus(l),f=F&&F[0];if(f)dazu(l,f.art,f.stelle,t('braucht.'+f.art,{n:vor(per(l.pid)),t:teil(f.stelle)}))}
 L.forEach(function(l){if(l.fehlt&&viele)med(l)});
 L.forEach(function(l){if(l.neu&&A.length<HOECHSTENS){var b=klasse(l);if(b&&b!==per(l.pid).klasse)dazu(l,'klasse',b,t('braucht.klasse',{n:vor(per(l.pid)),k:t('art.'+b)}))}});
 L.forEach(function(l){if(l.narbe&&!l.fehlt)med(l)});return A.slice(0,HOECHSTENS)}
function fragen(){var e=el('.gmmnot'),A=R&&!(HEIM&&HEIM.wahl)?anliegen():[];e.hidden=!A.length;setze(e,A.length?'<h5>'+ESC(t('braucht.titel'))+'</h5>'+A.map(function(a){return '<div><button type="button" class="f" data-gmm="frage" data-art="'+a.art+'" data-pid="'+a.pid+'"><span>'+ESC(a.s)+'</span><b aria-hidden="true">›</b></button><button type="button" class="s" data-gmm="spaeter" data-k="'+ESC(a.k)+'" aria-label="'+ESC(t('braucht.spaeterVon',{n:vor(per(a.pid))}))+'">'+ESC(t('braucht.spaeter'))+'</button></div>'}).join(''):'')}
// Genau an die Stelle: die Frage des Medicus mit ihren Chancen steht auf Body (GM5), die Klasse auf Work
function frage(b){mann(+b.dataset.pid,b.dataset.art==='klasse'?'work':'body')}

// ══════ Stil (Rattenpergament) ══════
function stil(){if(D.getElementById('gm6Css'))return;var c=D.createElement('style');c.id='gm6Css';c.textContent=
 'html.gmvoll #ludus4{z-index:45}html.gmvoll :is(#vbMenuKnopf,#vbLudusKnopf){visibility:hidden}'+
 '#gmm:not([hidden]){--holz:#2a1a10;--gold:#f0c670;position:fixed;inset:0;z-index:9;display:grid;grid-template:auto minmax(0,1fr)/minmax(0,1fr);background:var(--papier);color:var(--tinte);font-size:20px;line-height:1.2;outline:0;box-sizing:border-box;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}#gmm [hidden]{display:none!important}#gmm button{touch-action:manipulation;cursor:pointer}'+
 '#gmm .gmmkopf{grid-area:1/1;display:flex;align-items:center;gap:8px;padding:8px;background:var(--holz);border-bottom:3px solid var(--nacht)}#gmm .gmmkopf b{flex:1;text-align:center;font-weight:normal;font-size:26px;line-height:1;color:var(--gold)}#gmm .gmmkopf .knopf{flex:none;min-width:52px;min-height:46px;padding:6px 10px;margin:0}#gmm .gmmkopf [data-gmm=back]{min-width:84px}#gmm .gmmkopf [data-gmm=zu]{margin-left:32px;font-size:26px;line-height:1}'+
 '#gmm .gmmroll{grid-area:2/1;min-height:0;background:var(--papier);overflow:hidden auto;overflow-anchor:none;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}'+
 '#gmm .gmmbuehne{position:relative;height:clamp(200px,27dvh,250px);overflow:hidden;background:var(--nacht) center 40%/cover;image-rendering:pixelated;border-bottom:4px solid var(--rand)}#gmm .gmmbuehne::before{content:"";position:absolute;inset:0;background:linear-gradient(#0e0c0b55,transparent 30%,transparent 65%,#0e0c0b88)}'+
 '#gmm .gmmpod{position:absolute;bottom:0;width:31%;padding:0;border:0;background:none;font:inherit;color:#24140a;transform:translateX(-50%)}#gmm .p1{left:50%;--h:68px}#gmm .p2{left:17.5%;--h:58px}#gmm .p3{left:82.5%;--h:50px}#gmm .gmmpod canvas{position:absolute;left:50%;bottom:calc(var(--h) - 12px);height:132px;aspect-ratio:116/80;transform:translateX(-41.4%);filter:drop-shadow(0 3px 0 #0e0c0b88);pointer-events:none}'+
 '#gmm .gmmpod span{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;height:var(--h);box-sizing:border-box;background:#c9992e;border:3px solid #6b4a10;border-bottom:0;box-shadow:inset 0 3px 0 #f0d078,inset 0 -8px 0 #a87a20}#gmm .gmmpod span::before{content:"";position:absolute;inset:-3px -6px auto;height:7px;background:#e2b84c;border:3px solid #6b4a10;box-sizing:content-box;margin-top:-3px}#gmm .gmmpod b{font-weight:normal;font-size:26px;line-height:.8;margin-top:10px;z-index:1}#gmm .p3 b,#gmm .p2 b{line-height:.7;font-size:23px;margin-top:9px}#gmm .gmmpod i{font-style:normal;font-size:18px;line-height:1;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;z-index:1;text-align:center}#gmm .p3{z-index:1}#gmm .gmmpod.p3 canvas{transform:translateX(-58.6%) scaleX(-1)}#gmm .gleich .gmmpod i{line-height:.85}#gmm .gleich .p1{--h:80px}#gmm .gleich .p2{--h:72px}#gmm .gleich .p3{--h:66px}'+
 '#gmm .gmmleib{padding:10px 12px 20px}#gmm h5{margin:0 0 4px;font:inherit;font-size:23px;line-height:1}'+
 '#gmm.waehlt :is(.gmmrang,.gmmbuehne,.gmml){display:none!important}#gmm .gmmwahl{border:3px solid var(--rand);background:var(--knopf-an);padding:9px 10px;margin:0 0 10px}#gmm .gmmwahl b{display:block;font-weight:normal;font-size:24px;line-height:1.1;color:var(--blut)}#gmm .gmmwahl small{display:block;font-size:18px;color:var(--tinte2)}'+
 '#gmm .gmmnot{background:var(--blut);color:var(--knopf-an);border:3px solid #2c0402;padding:9px 10px 2px;margin:0 0 10px}#gmm .gmmnot>div{display:flex;align-items:stretch;border-top:2px dotted #a5492f}#gmm .gmmnot button{font:inherit;color:inherit;background:none;border:0;min-height:50px;padding:6px 0;text-align:left}#gmm .gmmnot .f{flex:1;display:flex;align-items:center;gap:8px}#gmm .gmmnot .f span{flex:1}#gmm .gmmnot .f b{font-weight:normal;font-size:28px}#gmm .gmmnot .s{flex:none;min-width:56px;margin-left:10px;padding-left:10px;border-left:2px dotted #a5492f;color:#e9b79a;font-size:18px}'+
 '#gmm .gmmrang{border:3px solid var(--rand);background:#c6ae7c;padding:9px;margin:0 0 10px}#gmm .gmmrang h5{color:var(--blut)}#gmm .gmmrang p{margin:6px 0 0;color:var(--tinte2)}#gmm .gmmdrei{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:8px 0 6px}#gmm .gmmdrei .knopf{min-height:46px;margin:0;padding:6px 2px}#gmm .knopf[aria-pressed=true]{background:var(--knopf-an)}#gmm .gmmfak{display:flex;align-items:center;gap:8px;margin:5px 0}#gmm .gmmfak span{flex:1}#gmm .gmmfak .knopf{flex:none;width:48px;min-height:46px;margin:0;padding:0;font-size:24px}#gmm .gmmfak b{font-weight:normal;font-size:25px;width:34px;text-align:center;color:var(--blut)}'+
 '#gmm .gmmfilter{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 6px}#gmm .gmmfilter .knopf{min-height:44px;margin:0;padding:5px 10px}'+
 '#gmm .gmmz{display:flex;align-items:center;gap:6px;height:100px;box-sizing:border-box;border-bottom:2px dotted var(--tinte2);content-visibility:auto;contain-intrinsic-size:auto 100px}#gmm .gmmz .nr{flex:none;width:26px;text-align:center;font-weight:normal;font-size:27px;color:var(--blut)}#gmm .gmmz:nth-child(n+100) .nr{font-size:21px}'+
 '#gmm .gmmm{flex:1;min-width:0;height:100%;display:flex;align-items:center;gap:7px;font:inherit;color:inherit;text-align:left;background:none;border:0;padding:0}#gmm .ges{flex:none;width:58px;height:66px;box-sizing:border-box;border:3px solid var(--rand);image-rendering:pixelated;background:#1c1712 center/100% 100%}#gmm .ges canvas{display:block;width:100%;height:100%;visibility:hidden}#gmm .wa{flex:none;width:66px;height:50px;box-sizing:border-box;border:2px solid var(--rand);background:#182327 center/100% 100%}#gmm .tx{flex:1;min-width:0;display:block}#gmm .tx>*{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#gmm .tx b{font-weight:normal;color:var(--blut);font-size:21px;line-height:1.1}#gmm .tx small{font-size:17px;line-height:1.15;color:var(--tinte2)}#gmm .bk{height:12px;margin:3px 0;box-sizing:border-box;background:var(--papier2);border:2px solid var(--rand)}#gmm .bk i{display:block;height:100%;background:var(--gut)}#gmm .bk.weh i{background:var(--blut)}#gmm .gmml{flex:none;width:44px;min-width:44px;min-height:50px;margin:0;padding:0}#gmm .gmml[aria-pressed=true]{background:#c9992e;color:var(--blut)}'+
 '#gmm .gmmundo{grid-area:2/1;align-self:end;z-index:3;display:flex;align-items:center;gap:10px;margin:0 8px 8px;padding:8px 10px;background:var(--tinte);color:var(--knopf-an);border:3px solid var(--gold)}#gmm .gmmundo span{flex:1}#gmm .gmmundo .knopf{flex:none;min-height:46px;margin:0}#gmm button:focus-visible{outline:3px solid var(--gold);outline-offset:-3px}'+
 // quer am Handy: Treppe links fest, alles andere rollt rechts
 '@media (orientation:landscape) and (max-height:559px){#gmm .gmmkopf{padding:4px 8px}#gmm .gmmroll{padding-left:42%}#gmm.waehlt .gmmroll{padding-left:0}#gmm .gmmbuehne{position:fixed;left:env(safe-area-inset-left);bottom:env(safe-area-inset-bottom);top:calc(57px + env(safe-area-inset-top));width:42%;box-sizing:border-box;height:auto;border-bottom:0;border-right:4px solid var(--rand)}#gmm .gmmpod canvas{height:150px}#gmm .p1{--h:86px}#gmm .p2{--h:66px}#gmm .p3{--h:58px}#gmm .gleich .p1{--h:98px}#gmm .gleich .p2{--h:80px}#gmm .gleich .p3{--h:72px}}'+
 '@media (min-width:900px) and (min-height:560px){#gmm:not([hidden]){inset:8px 8px 8px auto;width:460px;border:3px solid var(--rand);box-shadow:0 0 0 3px var(--nacht);padding:0}#gmm .gmmbuehne{height:clamp(220px,28vh,270px)}#gmm .gmmpod canvas{height:150px}#gmm .p1{--h:76px}#gmm .p2{--h:64px}#gmm .p3{--h:56px}#gmm .gleich .p1{--h:88px}#gmm .gleich .p2{--h:78px}#gmm .gleich .p3{--h:70px}}';D.head.appendChild(c)}

root.AT3MEN={bereit:BEREIT,da:da,auf:auf,zu:zu,zurueck:zurueck,offen:function(){return OFFEN},reihe:reihe,knopf:knopf,mess:mess,lage:function(){return{filter:FI,rang:R,fragen:R&&da()?anliegen():[],zeilen:LI?LI.children.length:0,warten:WILL.length+LAEUFT+ohneBild()}}};
})(typeof self!=='undefined'?self:this);
