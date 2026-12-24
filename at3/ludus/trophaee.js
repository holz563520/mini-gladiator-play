// WAS DIE DATEI TUT: Trophäen der Berüchtigten sehen und anlegen (Schritt BO2, BOSSE_FAHRPLAN.md): self.AT3TROPHAEE im Spiel, self.AT3TROPHAEEKERN im Kampfkern. Der Bonus ist überall dieselbe Zahl, mit der gekämpft wird.
// Sechs Stellen: 1. Karte beim Fund (#boT, „Give it to …“, der beste Träger vorgeschlagen)  2. Platz „Special item“ auf der Ausrüstungspuppe (ausruesten.js ruft platz, wahl, klick)
//  3. Gladiatorkarte (Ereignis ludus4:gladiator; Karte auf der Weltkarte über ausruestung-ui.js)  4. Gesichter bei „Kampf wählen“ (kampfwahl.js ruft marke, warnung) und im Kampffenster neben jedem Gesicht
//  5. überall: führt der Träger die falsche Waffe, ist der Bonus grau und es steht dabei, warum  6. Schuldenbuch: malt schuldenbuch.js (BO3) selbst, gleiche Namen und Zahlen (tests/at3-bo2.cjs vergleicht).
// Woher die Zahl kommt: Bonus aus trophaeen.js (glaDaten {trophaeen:1}), im Kampffenster aus dem laufenden Kampf selbst (MG.mastery minus gespeicherte Führung). Hier wird nur zusammengezählt, was der Kampf auch zusammenzählt.
// Passt die Waffe? Wie kampfchance.js: sie steckt in enemyGear.weapon oder .secondary. Ungeprüfte (Fragezeichen) zeigen ihre Führung nicht, nur den Bonus.
// Bilder: trophaeen.webp (90 Kästen zu 72 × 72, Reihenfolge wie art in den Texten, gebacken aus dist/relics.js von tools/bo2-trophaeen.cjs). Texte sprache/trophaeen-en.json.
// Kampfkern: Nahaufnahme und Standbild malen das Stück am Träger mit den unveränderten 1.0-Zeichnungen (relics.js, relic-masks.js), erst beim ersten Träger geladen (nahaufnahme.js ruft an(M, g)).
// Nichts im Spielstand, kein Spielzufall. Kosten: eine kleine Frage je Gladiatorenmeldung, sonst nichts; nichts je Bild, im Kampffenster ein Blick alle 0,7 s. Notausschalter ?bo2=0, ?bo1=0, ?bo=0.
(function(root){
'use strict';
// ══════ Kampfkern ══════
if(typeof root.importScripts==='function'){
 var DA=false,v=((root.location.search||'').match(/[?&]v=([^&]*)/)||[])[1]||'';
 var laden=function(M){if(DA)return;DA=true;var deko=M.figureDecor,B;root.importScripts('../relics.js?v='+v,'../relic-masks.js?v='+v,'ludus/trophaee-bild.js?v='+v);B=root.AT3TROPHAEEBILD;
  if(deko)M.figureDecor=deko;else delete M.figureDecor;      // die kleinen Figuren auf dem Feld bleiben, wie sie sind
  M.relics.typeOf=function(id){return B[id]?{relic:B[id]}:null}};
 // legt das Stück über das Gesicht von g und gibt zurück, was nach dem Malen aufräumt
 root.AT3TROPHAEEKERN={an:function(M,g){try{laden(M)}catch(e){return function(){}}var R=M.relics;R.unregisterFace(g);R.registerFace(g);return function(){R.unregisterFace(g)}}};return}

var D=root.document,Q=root.location&&root.location.search||'';
if(!D||/[?&](bo|bo1|bo2)=0(?![0-9])/.test(Q))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var TX=null,NR={},L=null,MELD=null,LAUF=null,NOCH=false,KENNT=null,NEU=[],LEUTE={},NACH=[];
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function t(k,w){var s=TX&&TX.texte[k]!=null?TX.texte[k]:k;return String(s).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function kern(){var S=root.AT3SPIEL;return S&&S.kern?S.kern():null}
function per(pid){var G=root.AT3SPIEL&&root.AT3SPIEL.glad;return G&&G.per&&G.per[pid]||null}
var BEREIT=root.fetch?root.fetch(BASIS+'../sprache/trophaeen-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j;Object.keys(j.art).forEach(function(k,i){NR[k]=i});stil(D);neu()}).catch(function(e){if(root.console)console.warn('BO2 texts:',e)}):Promise.resolve();

// ── Kleine Rechnung ──
function kurz(n){var W=String(n||'?').split(' ');return/^(The|Sir|Doctor|Brother|Baron)$/.test(W[0])&&W[1]?W[0]==='The'?W[1]:W[0]+' '+W[1]:W[0]}
function zahl(v){return String(Math.round(v*10)/10)}
function waffe(w){return TX.waffe[w]||w}
function ein(w){var s=waffe(w).toLowerCase();return(/^[aeiou]/.test(s)?'an ':'a ')+s}
function fuehrt(g,w){var e=g&&g.enemyGear||{};return [e.weapon,e.secondary].some(function(i){return !!i&&i.def===w})}
function geprueft(pid,w){var p=per(pid),A=root.AT3ASSESS;return !p||!p.u||!!(A&&A.kennt&&A.kennt(p.u,'weapons:'+w))}
function eintrag(id){return(L||[]).filter(function(e){return e.id===id})[0]||null}
function von(pid){pid=+pid;return pid&&(L||[]).filter(function(e){return e.pid===pid})[0]||null}
function name(e){return TX.art[e.art][0]}
function grund(w){return t('grund',{ein:ein(w)})}
// Führung des Mannes mit dieser Waffe: „Club 41 +2 = 43“
function summe(g,pid,e){var an=geprueft(pid,e.w),a=+(g.mastery&&g.mastery[e.w])||0;return '<span class="bo2s">'+ESC(t('summe',{w:waffe(e.w),a:an?zahl(a):'?'}))+' <b class="bo2gut">+'+e.bonus+'</b>'+(an?' = '+zahl(a+e.bonus):'')+'</span>'}

// ── Bausteine ──
function bild(art,px){var i=NR[art]|0;return '<i class="bo2b" aria-hidden="true" style="width:'+px+'px;height:'+px+'px;background-image:url('+BASIS+'trophaeen.webp'+(V?'?v='+V:'')+');background-position:'+i%10/9*100+'% '+Math.floor(i/10)/8*100+'%"></i>'}
function schaedel(e){return '<u class="bo2t" aria-label="'+e.stufe+'">'+'☠'.repeat(e.stufe)+'</u>'}
function plus(e,ja){return '<em class="'+(ja?'bo2gut':'bo2grau')+'">'+ESC(t('bonus',{n:e.bonus,w:waffe(e.w)}))+'</em>'}
// Kasten wie im Fahrplan: Bild, Name, Totenköpfe, Bonus. g = wer es trägt oder tragen soll (fehlt er, ist der Bonus nur eine Angabe)
function kasten(e,g,pid,px,unter){var ja=!g||fuehrt(g,e.w);return bild(e.art,px||64)+'<span class="bo2x"><b>'+ESC(name(e))+'</b> '+schaedel(e)+plus(e,ja)+(g?ja?summe(g,pid,e):'<small class="bo2warum">'+ESC(grund(e.w))+'</small>':'')+(unter?'<small>'+ESC(unter)+'</small>':'')+'</span>'}
function mann(pid,frisch){if(!frisch&&LEUTE[pid])return Promise.resolve(LEUTE[pid]);var K=kern();return K?K.glaDaten({person:+pid}).then(function(r){if(r&&r.g)LEUTE[pid]=r.g;else delete LEUTE[pid];return r&&r.g||null}):Promise.resolve(null)}

// ── Elemente, die sich selbst füllen: data-bo2 = platz | karte | welt, dazu data-pid ──
var ART={
 platz:function(e,g,pid){if(e&&g)return kasten(e,g,pid,64,t('von',{wer:kurz(e.von)}));var f=L.filter(function(x){return !x.pid}).length;return '<span class="bo2x"><b>'+ESC(f?t('frei',{n:f}):t('leer'))+'</b><small>'+ESC(t(f?'frei.satz':'leer.satz'))+'</small></span>'},
 karte:function(e,g,pid){return e&&g?kasten(e,g,pid,52):''},
 buehne:function(e,g,pid){return e&&g?bild(e.art,44)+'<b class="'+(fuehrt(g,e.w)?'':'aus')+'">+'+e.bonus+'</b><span class="gmnur">'+ESC(name(e)+', '+t('bonus',{n:e.bonus,w:waffe(e.w)})+(fuehrt(g,e.w)?'':', '+grund(e.w)))+'</span>':''},      // GM2: Bühne im Gladiatormenü
 welt:function(e,g,pid){return e&&g?'<br>'+ESC(name(e))+' '+plus(e,fuehrt(g,e.w))+(fuehrt(g,e.w)?'. '+summe(g,pid,e):' <span class="bo2warum">'+ESC(grund(e.w))+'</span>'):''}};
function fuellen(x,frisch){if(!TX)return;var a=x.dataset.bo2;if(!L||!ART[a])return;var pid=+x.dataset.pid,e=von(pid);
 if(!e){setze(x,ART[a](null,null,pid));return}var alt=LEUTE[pid];if(alt)setze(x,ART[a](e,alt,pid));if(alt&&!frisch)return;mann(pid,true).then(function(g){if(x.isConnected)setze(x,ART[a](von(pid),g,pid))},function(){})}
function setze(x,h){if(x._h===h)return;x._h=h;x.innerHTML=h;x.classList.toggle('leer',!h)}
function alle(frisch){[].forEach.call(D.querySelectorAll('[data-bo2]'),function(x){fuellen(x,frisch)})}

// ── Daten: eine Frage je Gladiatorenmeldung ──
function neu(){if(!TX||!kern())return Promise.resolve();if(LAUF){NOCH=true;return LAUF}
 return LAUF=kern().glaDaten({trophaeen:1}).then(function(r){LAUF=null;if(r){var erst=!KENNT;MELD=r.meld;L=r.L;if(erst)KENNT={};L.forEach(function(e){if(!KENNT[e.id]){KENNT[e.id]=1;if(!erst)NEU.push(e.id)}});alle(true);if(BLATT)fundMalen();if(NEU.length)warte()}if(NOCH){NOCH=false;return neu()}},function(){LAUF=null})}
// Anlegen (pid 0 = ablegen) und auf die Antwort des Weltkerns warten: '' = erledigt, sonst gone, nobody, away, zeit
function gib(id,pid){var K=kern(),alt=MELD?JSON.stringify(MELD):'',bis=Date.now()+8000;if(!K)return Promise.resolve('zeit');K.befehl('troGib',{id:id,pid:+pid||0});
 return new Promise(function(ok){(function wart(){K.glaDaten({trophaeen:1}).then(function(r){var m=r&&r.meld;if(m&&m.id===id&&m.pid===(+pid||0)&&JSON.stringify(m)!==alt){neu().then(function(){ok(m.grund)});return}if(Date.now()>bis)ok('zeit');else setTimeout(wart,60)},function(){ok('zeit')})})()})}
function antwort(gr,pid,wer){return gr?t('nein.'+gr):t(pid?'ok.an':'ok.ab',{wer:kurz(wer)})}

// ══════ 2. Ausrüstungspuppe: Platz und Auswahl (ausruesten.js) ══════
function platz(pid){return '<button class="gu3platz bo2platz'+(von(pid)?' voll':'')+'" data-wk4="mannplatz" data-id="special"><i>'+ESC(t('platz'))+'</i><div class="bo2z" data-bo2="platz" data-pid="'+(+pid)+'"></div></button>'}
function wahl(e,B,wartet){var y=e.scrollTop,pid=B.pid,g=LEUTE[pid];if(!g){mann(pid).then(function(x){if(x&&e.isConnected&&root.AT3AUSRUESTEN.lage().platz==='special'&&root.AT3AUSRUESTEN.lage().pid===pid)wahl(e,B,wartet)},function(){});return}
 var hat=von(pid),R=(L||[]).filter(function(x){return x!==hat}).sort(function(a,b){return(fuehrt(g,b.w)?1:0)-(fuehrt(g,a.w)?1:0)||(a.pid?1:0)-(b.pid?1:0)||b.bonus-a.bonus||NR[a.art]-NR[b.art]}),h='';
 function knopf(id,p,text,aus,rot){return '<button class="knopf'+(rot?' wk4rot':'')+'" data-wk4="manntro" data-id="'+ESC(id)+'" data-p="'+p+'"'+(aus||wartet?' disabled':'')+'>'+ESC(text)+'</button>'}
 if(B.weg)h+='<p class="wk4schild">'+ESC(t('weg',{wer:B.name}))+'</p>';
 h+='<h3>'+ESC(t('jetzt'))+'</h3>'+(hat?'<div class="gu3z bo2z">'+kasten(hat,g,pid,64,TX.art[hat.art][1])+knopf(hat.id,0,t('ab'),B.weg,1)+'</div>':'<p class="leise">'+ESC(t('keins',{wer:kurz(B.name)}))+'</p>');
 h+='<h3>'+ESC(t('auswahl'))+(R.length?' ('+R.length+')':'')+'</h3><p class="leise">'+ESC(R.length?t('hilfe'):t('leer.satz'))+'</p>';
 R.forEach(function(x){var p=x.pid&&per(x.pid);h+='<div class="gu3z bo2z">'+kasten(x,g,pid,64,(p?t('bei',{wer:kurz(p.name)}):t('von',{wer:kurz(x.von)}))+'. '+TX.art[x.art][1])+knopf(x.id,pid,t(p?'tausch':'an'),B.weg||x.fest)+'</div>'});
 e.innerHTML=h;e.scrollTop=y}

// ══════ 3. Gladiatorkarte: antippen führt auf die Puppe ══════
root.addEventListener('ludus4:gladiator',function(ev){var d=ev.detail||{},e=d.karte;if(!e||!d.id||!TX||e.querySelector('.bo2k')||!von(d.id))return;var b=D.createElement('button');b.type='button';b.className='bo2k bo2z leer';b.dataset.bo2='karte';b.dataset.pid=d.id;
 b.onclick=function(){var W=root.AT3WAFFENLISTE;if(W&&root.AT3AUSRUESTEN&&W.mann(+d.id))root.AT3AUSRUESTEN.special()};var q=e.querySelector('p');if(q)q.after(b);else e.appendChild(b);fuellen(b)});
function zeile(gl){var G=root.AT3SPIEL&&root.AT3SPIEL.glad,id;if(!TX||!L||!L.length||!G||!gl)return'';for(id in G.per)if(G.per[id]===gl){if(!von(id))return'';setTimeout(function(){alle(false)},0);return '<span class="leise" data-bo2="welt" data-pid="'+id+'"></span>'}return''}

// ══════ 4. Gesichter vor dem Kampf und im Kampf ══════
function marke(g,plusZahl){var r=g&&g.relic;if(!TX||!r||g.notorious||NR[r.type]==null)return null;var ja=fuehrt(g,r.w),n=plusZahl==null?r.n:+zahl(plusZahl),x=D.createElement('span');x.className='bo2m'+(ja?'':' aus');x.innerHTML=bild(r.type,22)+'<b>+'+n+'</b>';x.setAttribute('role','img');x.setAttribute('aria-label',TX.art[r.type][0]+', '+t('bonus',{n:n,w:waffe(r.w)})+(ja?'':', '+grund(r.w)));return x}
function warnung(g){var r=g&&g.relic;return TX&&r&&!g.notorious&&r.w&&!fuehrt(g,r.w)?t('name',{wer:kurz(g.name),grund:'+'+r.n+' '+grund(r.w)}):''}
var KU=0;
root.addEventListener('message',function(e){if(e.origin!==root.location.origin||!e.data||!e.data.kf||KU||!TX)return;var K=root.AT3Kampf;if(!K||!K.offen||!K.offen.rahmen||e.source!==K.offen.rahmen.contentWindow)return;var F=K.offen;
 KU=root.setInterval(function(){if(!root.AT3Kampf||root.AT3Kampf.offen!==F){clearInterval(KU);KU=0;return}try{imKampf(F.rahmen.contentWindow)}catch(x){}},700)});
function imKampf(W){var M=W.MG,b=M&&M.s&&M.s.battle,d=W.document;if(!b||!b.actors)return 0;var n=0;b.actors.forEach(function(a){var g=a.g,r=a.team===0&&g&&g.relic,c=r&&!g.notorious&&d.getElementById('bhc-'+a.id);if(!c)return;n++;if(c.querySelector('.bo2m'))return;stil(d);
  var x=marke(g,M.mastery(g,r.w)-((g.mastery||{})[r.w]||0));if(!x)return;if(!fuehrt(g,r.w)){var s=d.createElement('small');s.className='bo2wg';s.textContent=grund(r.w);x.appendChild(s)}c.appendChild(x)});return n}

// ══════ 1. Karte beim Fund ══════
var BLATT=null,FI=0,FL=null,FW=0,FALLE=false,FMELD='',FWART=false,UHR=0;
function frei(){if(D.hidden||BLATT)return false;if(root.L4KERKERLEUTE&&root.L4KERKERLEUTE.kommt())return false;      // BG10: erst sieht man ihn gefesselt heimkommen
 if(D.querySelector('.arena-frage,#at3Kampffenster,#awF,#trF'))return false;var VB=root.AT3VB&&root.AT3VB.karten;if(VB&&VB.liste)return !VB.liste().length;return ![].some.call(D.querySelectorAll('#ludus4 .l4karte,#wk4'),function(e){return !e.hidden&&e.offsetParent})}
// Nie mitten hinein: erst wenn keine Karte, keine Frage und kein Kampf offen ist
function warte(){if(UHR||BLATT||!NEU.length)return;UHR=root.setInterval(function(){if(!NEU.length||BLATT){clearInterval(UHR);UHR=0;return}if(frei()){clearInterval(UHR);UHR=0;fund(NEU.splice(0))}},800)}
function fund(ids){BLATT=D.getElementById('boT');if(!BLATT){BLATT=D.createElement('div');BLATT.id='boT';BLATT.setAttribute('role','dialog');BLATT.hidden=true;D.body.appendChild(BLATT);BLATT.addEventListener('click',fundKlick);var VB=root.AT3VB&&root.AT3VB.karten;if(VB&&VB.dazu)VB.dazu('#boT',fundZu);if(VB&&VB.beobachte)VB.beobachte(BLATT)}
 BLATT.setAttribute('aria-label',t('fund'));BLATT._ids=ids;FI=0;BLATT.hidden=false;zeigeFund()}
function fundZu(){if(!BLATT)return;BLATT.hidden=true;BLATT.innerHTML='';BLATT=null;FL=null;if(NEU.length)warte()}
function zeigeFund(){FL=null;FW=0;FALLE=false;FMELD='';fundMalen();var B=BLATT,id=B._ids[FI];kandidaten(eintrag(id)).then(function(k){if(BLATT!==B||B._ids[FI]!==id)return;FL=k;FW=k.length?k[0].pid:0;fundMalen()}).catch(function(e){if(root.console)console.warn('BO2:',e)})}
// Der beste Träger: führt die Waffe schon, ist da, trägt noch nichts Besonderes, kann es am besten. Ungeprüfte kommen dahinter und verraten nichts
function kandidaten(e){var K=kern(),G=root.AT3SPIEL&&root.AT3SPIEL.glad;if(!e||!K||!G)return Promise.resolve([]);return K.glaDaten({waffen:1}).then(function(W){var F={};(W||[]).forEach(function(s){if(s.pid&&s.def===e.w&&s.kind==='weapon')F[s.pid]=1});var ids=Object.keys(G.per).map(Number);
 return Promise.all(ids.map(function(pid){return Promise.all([F[pid]?mann(pid,true):null,ids.length<=30||F[pid]?K.glaDaten({kammer:{was:'mann',pid:pid}}):null]).then(function(r){return{pid:pid,name:G.per[pid].name,g:r[0],ja:!!(r[0]&&fuehrt(r[0],e.w)),weg:!!(r[1]&&r[1].weg),hat:von(pid)?1:0,kann:geprueft(pid,e.w)?1:0,m:r[0]&&r[0].mastery?+r[0].mastery[e.w]||0:0}})}))}).then(function(k){
  return k.sort(function(a,b){return a.weg-b.weg||b.ja-a.ja||a.hat-b.hat||b.kann-a.kann||(a.kann&&b.kann?b.m-a.m:0)||a.pid-b.pid})})}
function traegt(k,e){return k.ja?summe(k.g,k.pid,e):'<span class="bo2warum">'+ESC(grund(e.w))+'</span>'}
function fundMalen(){if(!BLATT)return;var ids=BLATT._ids,e=eintrag(ids[FI]),h;if(!e){fundZu();return}var k=(FL||[]).filter(function(x){return x.pid===FW})[0],n=ids.length,ja=!k||k.ja;
 h='<div class="bo2f"><div class="bo2kopf"><b>'+ESC(t('fund'))+'</b>'+(n>1?'<span>'+ESC(t('fund.n',{i:FI+1,n:n}))+'</span>':'')+'<button type="button" data-f="zu" aria-label="'+ESC(t('zu'))+'">×</button></div><div class="bo2leib">'+
  '<div class="bo2gross">'+bild(e.art,144)+'<h2>'+ESC(name(e))+'</h2>'+schaedel(e)+plus(e,ja)+(k?'<p>'+ESC(kurz(k.name))+': '+traegt(k,e)+'</p>':'')+'<p class="leise">'+ESC(t('von',{wer:kurz(e.von)}))+(e.ort?'':'. '+ESC(t('fund.wo')))+'</p><p>'+ESC(TX.art[e.art][1])+'</p></div>'+
  (FMELD?'<p class="bo2meld" role="status">'+ESC(FMELD)+'</p>':'');
 if(e.pid){}else if(!FL)h+='<p class="leise">'+ESC(t('laedt'))+'</p>';else if(!FL.length)h+='<p>'+ESC(t('fund.niemand'))+'</p>';
 else if(FALLE)h+=FL.map(function(x){return '<div class="bo2r"><span><b>'+ESC(x.name)+'</b><small>'+(x.weg?ESC(t('weg',{wer:kurz(x.name)})):traegt(x,e))+'</small></span><button type="button" class="knopf" data-f="gib" data-id="'+x.pid+'"'+(x.weg||FWART?' disabled':'')+'>'+ESC(t('geb'))+'</button></div>'}).join('')+'<button type="button" class="knopf" data-f="wen">'+ESC(t('fund.zurueck'))+'</button>';
 else h+='<button type="button" class="knopf bo2haupt" data-f="gib" data-id="'+k.pid+'"'+(k.weg||FWART?' disabled':'')+'>'+ESC(t('fund.gib',{wer:kurz(k.name)}))+'</button>'+(k.weg?'<p class="leise">'+ESC(t('weg',{wer:kurz(k.name)}))+'</p>':'')+'<div class="bo2zwei">'+(FL.length>1?'<button type="button" class="knopf" data-f="wen">'+ESC(t('fund.andere'))+'</button>':'')+'<button type="button" class="knopf" data-f="zu">'+ESC(t('fund.lager'))+'</button></div>';
 if(e.pid&&n<2)h+='<button type="button" class="knopf" data-f="zu">'+ESC(t('zu'))+'</button>';
 if(n>1)h+='<div class="bo2zwei"><button type="button" class="knopf" data-f="vor">‹ '+ESC(t('vor'))+'</button><button type="button" class="knopf" data-f="nach">'+ESC(t('nach'))+' ›</button></div>';
 if(BLATT._h!==h||!BLATT.firstChild){var y=BLATT.querySelector('.bo2leib');y=y?y.scrollTop:0;BLATT._h=h;BLATT.innerHTML=h+'</div></div>';BLATT.querySelector('.bo2leib').scrollTop=y}}
function fundKlick(ev){var b=ev.target.closest?ev.target.closest('[data-f]'):null;if(!b||b.disabled||!BLATT)return;var a=b.dataset.f,B=BLATT,n=B._ids.length;
 if(a==='zu')fundZu();else if(a==='wen'){FALLE=!FALLE;fundMalen()}else if(a==='vor'||a==='nach'){FI=(FI+(a==='vor'?n-1:1))%n;zeigeFund()}
 else if(a==='gib'&&!FWART){var pid=+b.dataset.id,id=B._ids[FI],p=per(pid);FWART=true;fundMalen();gib(id,pid).then(function(gr){FWART=false;if(BLATT!==B)return;FMELD=antwort(gr,pid,p&&p.name);if(!gr){FW=pid;FALLE=false}fundMalen()})}}

// ══════ Aussehen ══════
function stil(d){if(d.getElementById('bo2Css'))return;var c=d.createElement('style');c.id='bo2Css';c.textContent=
 '.bo2b{display:inline-block;flex:none;background-size:1000% 900%;background-repeat:no-repeat;image-rendering:pixelated}.bo2m .bo2b{image-rendering:auto}.bo2gut{color:var(--gut,#3c5a1e)!important}.bo2grau{color:#7b7264}.bo2t{text-decoration:none;color:var(--blut);letter-spacing:-1px;white-space:nowrap}.bo2warum{color:#6b6152;font-style:italic}'+
 '.bo2z{display:flex;align-items:center;gap:10px;text-align:left;font-size:20px;line-height:1.1;color:var(--tinte)}.bo2z.leer:empty{display:none}.bo2z .bo2b,.bo2gross .bo2b{background-color:#2a1d22;box-shadow:0 0 0 2px var(--rand)}.bo2x{flex:1;min-width:0;overflow-wrap:anywhere}.bo2x>b{font-weight:normal;font-size:22px}.bo2x em,.bo2x .bo2s,.bo2x small{display:block;font-style:normal}.bo2x em{font-size:22px}.bo2x small{font-size:17px;color:var(--tinte2)}.bo2x small.bo2warum{font-size:18px;color:#6b6152;font-style:italic}'+
 '#wk4 .bo2platz{grid-column:1/4;grid-row:6;align-items:stretch;padding:6px 8px;min-height:88px}#wk4 .bo2platz *{white-space:normal}#wk4 .bo2platz .bo2z{width:100%;box-sizing:border-box;overflow:visible;padding:2px}#wk4 .bo2platz i:not(.bo2b){margin-bottom:4px}#wk4 .bo2platz b{font-weight:normal}#wk4 .bo2platz .bo2b{max-width:none}#wk4 .gu3z.bo2z{padding:8px 2px}'+
 '#ludus4 .bo2k{width:100%;min-height:60px;box-sizing:border-box;padding:6px 8px;margin:6px 0;background:var(--knopf-an);border:2px solid var(--rand);font-family:inherit;cursor:pointer;touch-action:manipulation}#ludus4 .bo2k.leer{display:none}'+
 '.bo2m{position:absolute;left:0;top:0;z-index:2;display:flex!important;align-items:center;gap:2px;width:auto!important;height:auto!important;padding:1px 4px 1px 1px;background:#1b120d!important;border:2px solid #7fb548;color:#b6e67c;font-size:20px!important;line-height:20px!important;white-space:nowrap;pointer-events:none}.bo2m b{font-weight:normal!important;flex:none;overflow:visible!important}.bo2m.aus{border-color:#8b8378;color:#bdb5a8}.bo2m.aus .bo2b{filter:grayscale(1)}'+
 '.bo2ort{position:relative}#awF .bo2ort .bo2m{overflow:visible}#awF .bo2wn{position:absolute;left:12px;right:12px;display:flex;flex-direction:column;align-items:flex-start;gap:4px;pointer-events:none}#awF .bo2wn span{background:#1b120d;border:2px solid #8b8378;color:#d8d0c0;font-size:20px;line-height:22px;padding:2px 8px}#awF .n2 .bo2m,#awF .n3 .bo2m{padding-right:2px}#awF .n2 .bo2m .bo2b,#awF .n3 .bo2m .bo2b{width:16px!important;height:16px!important}#awF .n2 .bo2m b,#awF .n3 .bo2m b{font-size:16px;line-height:16px}'+
 '.bh-chip .bo2m{position:static;grid-column:2;justify-self:start;max-width:100%;box-sizing:border-box;margin-top:2px;font-size:12px!important;line-height:14px!important;padding:0 4px 0 0;border-width:1px;white-space:normal}.bh-chip .bo2m .bo2b{width:16px!important;height:16px!important}.bh-chip .bo2m b{font-size:12px!important}.bh-chip .bo2wg{font-size:10px!important;line-height:11px!important;min-height:0!important;white-space:normal!important;color:#cfc7b8!important}.bh-teams.many .bh-chip .bo2m{grid-column:1;justify-self:center}'+
 '#boT{position:fixed;inset:0;z-index:55;display:flex;align-items:center;justify-content:center;padding:8px;box-sizing:border-box;pointer-events:none;color:var(--tinte);font-size:20px;line-height:1.15}#boT[hidden],html.vbFrage #boT{display:none}#boT .bo2f{pointer-events:auto;display:flex;flex-direction:column;width:100%;max-width:420px;max-height:100%;box-sizing:border-box;background:var(--papier);border:3px solid var(--rand);box-shadow:inset 0 0 0 3px var(--papier2),0 3px 0 var(--nacht);padding:6px 10px 10px}'+
 '#boT .bo2kopf{flex:none;display:flex;align-items:center;gap:8px;border-bottom:2px solid var(--rand);color:var(--blut);font-size:26px}#boT .bo2kopf b{flex:1;font-weight:normal}#boT .bo2kopf span{font-size:18px;color:var(--tinte2)}#boT .bo2kopf button{width:48px;height:48px;font:inherit;font-size:34px;line-height:1;background:none;border:0;color:var(--tinte);cursor:pointer}#boT .bo2leib{overflow-y:auto;overscroll-behavior:contain;min-height:0}'+
 '#boT .bo2gross{text-align:center;padding-top:10px}#boT h2{font-size:30px;line-height:1.05;margin:8px 0 0}#boT .bo2gross em{display:block;font-style:normal;font-size:30px}#boT p{margin:6px 0}#boT .knopf{width:100%;margin:6px 0 0;min-height:48px}#boT .knopf:disabled{opacity:.55}#boT .bo2haupt{min-height:62px;font-size:26px;background:var(--blut);color:#f6e7c4}#boT .bo2zwei{display:flex;gap:6px}#boT .bo2meld{background:var(--knopf-an);border:2px solid var(--rand);padding:6px 8px}'+
 '#boT .bo2r{display:flex;align-items:center;gap:8px;border-bottom:1px dotted var(--rand);padding:6px 0}#boT .bo2r>span{flex:1;min-width:0}#boT .bo2r b{font-weight:normal}#boT .bo2r small{display:block;font-size:18px}#boT .bo2r .knopf{width:auto;min-width:84px;margin:0}'+
 '@media (orientation:landscape) and (max-height:560px){#boT{justify-content:flex-end}#boT .bo2kopf button{height:44px}#boT .bo2gross{text-align:left;font-size:18px;overflow:hidden}#boT .bo2gross>.bo2b{width:96px!important;height:96px!important;float:left;margin:2px 12px 4px 2px}#boT h2{font-size:24px;margin:0}#boT .bo2gross em{font-size:22px}#boT .bo2gross p{margin:2px 0}#boT .bo2haupt{min-height:48px}}';(d.head||d.documentElement).appendChild(c)}
root.AT3TROPHAEE={einzeln:fuellen,bereit:BEREIT,an:function(){return !!TX&&!!L},neu:neu,liste:function(){return L},von:von,platz:platz,fuellen:alle,wahl:wahl,gib:gib,antwort:antwort,zeile:zeile,marke:marke,warnung:warnung,kandidaten:kandidaten,imKampf:imKampf,fund:function(ids){NEU=NEU.concat(ids);warte()},texte:function(){return TX}};
})(typeof self!=='undefined'?self:this);
