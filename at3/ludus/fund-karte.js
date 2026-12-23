// WAS DIE DATEI TUT: Bedienung des Fundbüros (AT3 Schritt TD7, TASCHENDIEB_FAHRPLAN.md): self.L4FUNDKARTE. Fundbüro antippen → Dieb einstellen, Anweisung geben, entlassen; Regal, Sammelbuch „Lost Property“ und letzte Griffe ansehen.
// · Karte (die gemeinsame .l4karte des Spielfelds): niemand da = gleich die Liste aus KERN.diebeDaten() (flinkste Finger oben, Ungeprüfte unten), also zwei Tipps bis zum ersten Dieb und drei bis zum zweiten. Sonst beide Plätze
//   mit Gesicht, Können, Verkleidung und den drei Anweisungen, jede mit Chance und Prügelgefahr. Die Prozente rechnet der Weltkern (diebe.js aussicht) mit derselben Formel wie den Griff; Ungeprüfte zeigen Fragezeichen.
// · Großansicht über dem ganzen Bildschirm, drei Reiter: Shelf (zwölf Fächer), Lost Property (alle 40 Gegenstände), Pockets (gebuchte Griffe, neueste oben). Was unten steht, gehört zum angetippten Fach.
//   Verraten wird nichts: Ein Griff, der erst noch kommt (b: 0), und ein Besitzer, der noch kommt (lt), stehen nirgends.
// · Antippen: tippen.js fragt treffer(x, y, bisheriger Treffer). Das Regal zählt erst einzeln, wenn seine Bretter auf dem Schirm hoch genug für einen Daumen sind (44 Punkte), sonst öffnet sich die Karte.
// zeile(id, karte) = Zeile Light Fingers auf der Gladiatorkarte (gerufen von tippen.js).
// Bilder der Gegenstände: L4FUND.malDing (TD3), je einmal gemalt und gemerkt (40 × 12 × 12 Punkte). Geschlossen kostet es nichts. Nichts im Spielstand.
// Texte sprache/diebe-en.json, Abschnitt td7 (dazu td0, td1). Test tests/at3-td7.cjs. Notausschalter ?td7=0 (auch ?td=0, ?td0=0, ?td1=0, ?td3=0).
(function(root){
'use strict';
var L4=root.L4,D=root.document,LOC=root.location&&root.location.search||'';
if(!L4||!D||root.L4FUNDKARTE||/[?&]td[0137]?=0(?![0-9])/.test(LOC))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VQ=V?'?v='+V:'';
var TAG=12000,FRIST=6000,MINDEST=44,FACH=12,WIE=['easy','anyone','big'],REITER=['regal','alb','griffe'],F=null,TX=null,T0=null,T1=null,FERTIG=false;
var stat={karten:0,gross:0,fehler:''};
function ESC(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fuell(s,o){return String(s).replace(/\{(\w+)\}/g,function(m,k){return o&&o[k]!=null?o[k]:m})}
function t(k,o){var v=TX;k.split('.').forEach(function(q){v=v&&v[q]});return v==null?'':fuell(v,o)}
function vor(n){return String(n||'?').split(' ')[0]}
function kern(){var S=root.AT3SPIEL;return S&&S.kern?S.kern():null}
function meldung(){var K=kern();return K&&K.zustand&&K.zustand.diebe||null}
function heute(){var K=kern();return Math.floor((K&&K.zustand?K.zustand.tick|0:0)/TAG)}
function daten(){var K=kern();return K&&K.diebeDaten?K.diebeDaten():Promise.resolve(null)}
function warne(e){stat.fehler=String(e&&e.message||e);if(root.console)console.warn('TD7:',e)}
function hat(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function alle(){return Object.keys(T0.dinge)}
function pct(v){return v>0&&v<.5?t('unter1'):t('prozent',{p:Math.round(v)})}

// ══════ Bilder der Gegenstände: 12 × 12 Punkte, hart vergrößert ══════
var MERK={};
function dingBild(id){if(MERK[id])return MERK[id];var c=D.createElement('canvas');c.width=c.height=12;F.malDing(c.getContext('2d'),id,6,11);return MERK[id]=c}
function dingLeer(id,klasse){return '<canvas class="td7d'+(klasse?' '+klasse:'')+'" width="12" height="12" data-ding="'+ESC(id)+'"></canvas>'}
function dingeMalen(e){[].forEach.call(e.querySelectorAll('canvas[data-ding]'),function(c){var g=c.getContext('2d');g.drawImage(dingBild(c.dataset.ding),0,0);if(c.classList.contains('td7u')){g.globalCompositeOperation='source-in';g.fillStyle='#8f7a55';g.fillRect(0,0,12,12)}})}

// ══════ Die Karte ══════
var K0={wahl:-1,html:'',meld:'',d:null},NR=0,KLICK=null,SAMMLER=null,WARTE=null;
function kartEl(){return D.querySelector('#ludus4 .l4rahmen > .l4karte')||D.querySelector('#ludus4 .l4karte')}
function offen(){var e=kartEl();return !!e&&!e.hidden&&e.dataset.id==='td7'}
function kopf(){return '<button class="l4zu" aria-label="'+ESC(t('zu'))+'">×</button><div class="td7k"><b>'+ESC(t('titel'))+'</b><br>'+(K0.meld?'<span class="td7m" role="status">'+ESC(K0.meld):'<span class="leise">'+ESC(t('unter')))+'</span></div>'}
function gesicht(pid){return '<canvas width="72" height="90" data-gesicht="'+pid+'"></canvas>'}
function mann(l){return '<div class="td7z'+(l.grund?' td7zu':'')+'">'+gesicht(l.pid)+'<div><b>'+ESC(l.name)+'</b><span class="td7w">'+ESC(l.bekannt?t('wert',{k:l.k}):t('wertU'))+'</span><small>'+
 ESC(l.grund?T1.grund[l.grund]||T1.grund.gone:l.bekannt?t('geschick',{n:l.geschick}):t('geheim'))+'</small></div>'+(l.grund?'':'<button type="button" class="knopf klein" data-td7="gib" data-pid="'+l.pid+'">'+ESC(t('gib'))+'</button>')+'</div>'}
function fuss(d){var n={regal:d.R.length,alb:Object.keys(d.alb).length+'/'+alle().length,griffe:gebucht(d).length};
 return '<p class="td7r">'+REITER.map(function(r){return '<button type="button" class="knopf klein" data-td7="gross" data-reiter="'+r+'">'+ESC(t('reiter.'+r))+'<br><small>'+n[r]+'</small></button>'}).join('')+'</p>'}
function listeHtml(d,nr){var belegt=d.P.some(function(s){return s.pid}),L=d.leute.filter(function(l){return l.grund!=='stealing'});
 return kopf()+'<div class="td7kopf"><h4>'+ESC(t('waehlen'))+'</h4>'+(belegt?'<button type="button" class="knopf klein" data-td7="zurueck">'+ESC(t('zurueck'))+'</button>':'')+'</div><p class="leise">'+ESC(t('regel'))+'</p>'+
 (L.length?'<div class="td7l">'+L.map(mann).join('')+'</div>':'<p>'+ESC(t('leer'))+'</p>')+fuss(d)}
function platzHtml(d,s,i){if(!s.pid)return '<div class="td7p"><div class="td7z"><div><b>'+ESC(TX.platz[i])+'</b><small>'+ESC(t('frei'))+'</small></div><button type="button" class="knopf klein" data-td7="suche" data-platz="'+i+'">'+ESC(t('suche'))+'</button></div></div>';
 var l=d.leute.filter(function(x){return x.pid===s.pid})[0]||{bekannt:0};
 return '<div class="td7p"><div class="td7z">'+gesicht(s.pid)+'<div><b>'+ESC(s.name)+'</b><span class="td7w">'+ESC(l.bekannt?t('wert',{k:s.k}):t('wertU'))+'</span><small>'+ESC(s.ruht?t('ruht'):(l.bekannt?T0.stufe[s.stufe]+' · ':'')+t('heute',{n:s.n,m:Math.max(d.griffe,s.n)}))+'</small></div>'+
  '<button type="button" class="knopf klein" data-td7="weg" data-platz="'+i+'">'+ESC(t('weg'))+'</button></div>'+
  '<div class="td7a" role="radiogroup" aria-label="'+ESC(t('auftrag',{n:vor(s.name)}))+'">'+WIE.map(function(w){var a=s.aus&&s.aus[w];return '<button type="button" class="knopf klein" role="radio" aria-checked="'+(s.wie===w)+'" data-td7="wie" data-wie="'+w+'" data-platz="'+i+'"><b>'+ESC(T0.wie[w][0])+'</b><span>'+ESC((a?pct(a[0]):t('unbek'))+' '+t('klappt'))+'</span><span class="td7g">'+ESC((a?pct(a[1]):t('unbek'))+' '+t('pruegel'))+'</span></button>'}).join('')+'</div>'+(voll(d)?'':'<small class="td7i">'+ESC(T0.wie[s.wie][1])+'</small>')+'</div>'}
function voll(d){return d.P.every(function(s){return s.pid})}      // zwei Diebe: ohne die Erklärzeilen passt alles ohne Schieben auf 390 × 844
function plaetzeHtml(d){var P=d.P.slice().sort(function(a,b){return !a.pid-!b.pid||a.platz-b.platz});return kopf()+P.map(function(s){return platzHtml(d,s,s.platz)}).join('')+(voll(d)?'':'<p class="leise td7h">'+ESC(t('hinweis'))+'</p>')+fuss(d)}
// Karte zeigen. o: {wahl: Platz (Liste dafür), meld, still (gleiche Karte auffrischen: Platz im Text und Kamera bleiben)}
function karte(o){var e=kartEl();if(!e||!TX)return Promise.resolve(false);o=o||{};klickAn(e);var lauf=++NR,still=o.still&&offen();K0={wahl:o.wahl==null?-1:o.wahl,meld:o.meld||'',html:still?K0.html:'',d:still?K0.d:null};
 if(!still&&!offen()){e.innerHTML=kopf()+'<p class="leise">'+ESC(t('laedt'))+'</p>';e.dataset.id='td7';e.hidden=false;e.scrollTop=0}
 return daten().then(function(d){if(lauf!==NR||!offen())return false;if(!d){e.innerHTML=kopf()+'<p>'+ESC(T1.grund.closed)+'</p>';return false}K0.d=d;
  var leer=d.P.every(function(s){return !s.pid});if(leer)K0.wahl=K0.wahl<0?0:K0.wahl;else if(K0.wahl>=0&&d.P[K0.wahl].pid)K0.wahl=-1;
  var h=K0.wahl>=0?listeHtml(d,K0.wahl):plaetzeHtml(d);if(h!==K0.html){var roll=still?e.scrollTop:0,da=D.activeElement&&e.contains(D.activeElement)?wer(D.activeElement):'';K0.html=h;e.innerHTML=h;e.scrollTop=roll;if(da){var b=e.querySelector(da);if(b)b.focus({preventScroll:true})}gesichter(e)}
  if(!still){stat.karten++;schau()}return true}).catch(function(x){warne(x);return false})}
function wer(b){var a=b.dataset||{};return a.td7?'[data-td7="'+a.td7+'"]'+['wie','platz','pid','reiter'].map(function(k){return a[k]!=null?'[data-'+k+'="'+a[k]+'"]':''}).join(''):''}
// Kamera: der Verschlag steht über der Karte frei im Bild
function schau(){var e=kartEl(),cv=L4._cv&&L4._cv();if(!cv||!e||!L4.kamera)return;var c=L4.kamera(),r=cv.getBoundingClientRect(),q=e.getBoundingClientRect(),frei=q.width>r.width*.7?Math.max(80,q.top-r.top):r.height,z=Math.max(1.6,Math.min(c.z,3,frei/70));L4.fokus({x:643,y:1668+(c.ch/2-frei/2)/z},z)}
// Gesichter aus GS4: nacheinander, bis dahin ein Schattenriss
var GL=null;function gesichtLaden(){if(root.AT3GESICHT)return Promise.resolve(root.AT3GESICHT);return GL||(GL=new Promise(function(ok,no){var s=D.createElement('script');s.src=BASIS+'../gesicht.js'+VQ;s.onload=function(){ok(root.AT3GESICHT)};s.onerror=function(){GL=null;s.remove();no(new Error('gesicht.js'))};D.head.appendChild(s)}))}
function gesichter(e){var lauf=NR,C=[].slice.call(e.querySelectorAll('[data-gesicht]')),K=kern(),S=root.AT3SPIEL;if(!C.length||!K||!K.glaDaten)return;gesichtLaden().then(function(X){if(!X||X.AUS)return;if(SAMMLER)SAMMLER.zu();
 var sa=SAMMLER=X.sammler({ka:function(){return(S.anschluss||S.lf.anschluss)()},v:V,still:offen});C.forEach(function(cv){var r=X.riss();cv.getContext('2d').drawImage(r,0,0,cv.width,cv.height)});
 return C.reduce(function(p,cv){return p.then(function(){if(lauf!==NR&&!cv.isConnected)return;return K.glaDaten({person:+cv.dataset.gesicht}).then(function(r){if(r&&r.g&&cv.isConnected&&sa===SAMMLER)sa.dazu([{cv:cv,g:r.g,key:X.stempel(r.g)}])})})},Promise.resolve())}).catch(warne)}

// ── Einstellen, anweisen, entlassen: erst die Quittung des Weltkerns zählt ──
function befehl(art,w,name){var K=kern(),e=kartEl(),m=meldung();if(!K||WARTE)return;[].forEach.call(e.querySelectorAll('[data-td7]'),function(b){b.disabled=true});
 WARTE={art:art,platz:w.platz,n0:m&&m.q?m.q.n:0,name:name,uhr:setTimeout(function(){antwort({ok:0,grund:'zeit'})},FRIST)};K.befehl(art,w)}
function antwort(q){var w=WARTE;if(!w)return;clearTimeout(w.uhr);WARTE=null;if(!offen())return;K0.html='';karte({still:q.ok&&w.art==='diebWie'?1:0,wahl:!q.ok&&w.art==='diebHin'?w.platz:-1,meld:q.ok?t({diebHin:'danke',diebWeg:'fort',diebWie:'neu'}[w.art],{n:vor(w.name)}):q.grund==='zeit'?t('zeit'):T1.grund[q.grund]||T1.grund.gone})}
function klickAn(e){if(KLICK===e)return;KLICK=e;e.addEventListener('click',function(ev){var b=ev.target&&ev.target.closest?ev.target.closest('[data-td7]'):null;if(!b||b.disabled||e.dataset.id!=='td7'||!K0.d)return;var k=b.dataset.td7,nr=+b.dataset.platz||0,s=K0.d.P[nr];
 if(k==='gib'){var l=K0.d.leute.filter(function(x){return x.pid===+b.dataset.pid})[0];befehl('diebHin',{platz:K0.wahl,pid:+b.dataset.pid},l&&l.name)}
 else if(k==='wie'){if(s.wie!==b.dataset.wie)befehl('diebWie',{platz:nr,wie:b.dataset.wie},s.name)}
 else if(k==='weg')befehl('diebWeg',{platz:nr},s.name);
 else if(k==='suche'||k==='zurueck'){K0.html='';e.scrollTop=0;karte(k==='suche'?{wahl:nr}:{})}
 else if(k==='gross')zeige({reiter:b.dataset.reiter})})}

// ══════ Großansicht: Regal, Sammelbuch, Griffe ══════
var G={an:false,reiter:'regal',wahl:'',d:null,lauf:0,html:'',vorher:null},P=null;
function gEl(q){return P&&P.querySelector(q)}
function gebucht(d){return d.G.filter(function(g){return g.b}).reverse()}
function bauen(){if(P)return;P=D.createElement('div');P.id='td7';P.hidden=true;P.setAttribute('role','dialog');P.setAttribute('aria-modal','true');P.setAttribute('aria-label',t('titel'));
 P.innerHTML='<div class="td7blatt"><div class="td7oben"><b>'+ESC(t('titel'))+'</b><button type="button" class="td7x" data-g="zu" aria-label="'+ESC(t('zu'))+'">×</button></div><div class="td7reiter" role="tablist"></div><div class="td7leib"></div><div class="td7info" role="status"></div></div>';
 D.body.appendChild(P);P.addEventListener('click',function(ev){if(ev.target===P){zu();return}var b=ev.target.closest('[data-g]');if(!b)return;var k=b.dataset.g;if(k==='zu')zu();else if(k==='reiter'){G.reiter=b.dataset.k;G.wahl='';G.html='';zeichne();gEl('[data-k="'+G.reiter+'"]').focus({preventScroll:true})}else if(k==='wahl'){G.wahl=b.dataset.k;wahl()}});
 D.addEventListener('keydown',function(e){if(!G.an)return;if(e.key==='Escape'){e.preventDefault();zu()}else if(e.key==='Tab'){var B=[].slice.call(P.querySelectorAll('button')),i=B.indexOf(D.activeElement);e.preventDefault();B[(i+(e.shiftKey?-1:1)+B.length)%B.length].focus()}})}
function zeige(o){if(!TX)return Promise.resolve(false);bauen();o=o||{};G.reiter=REITER.indexOf(o.reiter)>=0?o.reiter:'regal';G.wahl=o.wahl||'';G.html='';if(!G.an){G.vorher=D.activeElement;G.an=true;P.hidden=false;D.documentElement.classList.add('td7offen');if(L4.ruhe&&!D.documentElement.classList.contains('vb3c'))L4.ruhe(true);stat.gross++}
 G.d=null;gEl('.td7leib').innerHTML='<p class="leise">'+ESC(t('laedt'))+'</p>';gEl('.td7info').innerHTML='';gEl('[data-g="zu"]').focus({preventScroll:true});return hole()}
function hole(){var lauf=++G.lauf;return daten().then(function(d){if(lauf!==G.lauf||!G.an)return false;if(!d){gEl('.td7leib').innerHTML='<p>'+ESC(T1.grund.closed)+'</p>';return false}G.d=d;zeichne();return true}).catch(function(e){warne(e);return false})}
function zu(){if(!G.an)return false;G.an=false;G.lauf++;P.hidden=true;G.d=null;G.html='';gEl('.td7leib').innerHTML='';D.documentElement.classList.remove('td7offen');if(L4.ruhe&&!(root.L4U&&root.L4U.offen&&root.L4U.offen()))L4.ruhe(false);if(G.vorher&&G.vorher.isConnected)G.vorher.focus({preventScroll:true});G.vorher=null;if(offen())karte({still:1,wahl:K0.wahl});return true}
function regalHtml(d){var h='<div class="td7f td7f4">';for(var i=0;i<FACH;i++){var r=d.R[i];h+='<button type="button" data-g="wahl" data-k="'+(r?r.nr:'leer'+i)+'" aria-label="'+ESC(r?T0.dinge[r.ding][0]:t('regal.fach'))+'">'+(r?dingLeer(r.ding):'')+'</button>'}return h+'</div>'}
function albHtml(d){var n=Object.keys(d.alb).length,A=alle();return '<div class="td7b" role="img" aria-label="'+ESC(t('alb.kopf',{n:n,m:A.length}))+'"><i style="width:'+n/A.length*100+'%"></i></div><div class="td7f td7f5">'+A.map(function(id){var da=hat(d.alb,id);return '<button type="button" class="'+(da?'':'td7fehlt')+'" data-g="wahl" data-k="'+id+'" aria-label="'+ESC(da?T0.dinge[id][0]:t('alb.offen'))+'">'+dingLeer(id,da?'':'td7u')+(da?'<i>✓</i>':'')+'</button>'}).join('')+'</div>'}
function bekannt(d,pid){var l=d.leute.filter(function(x){return x.pid===pid})[0];return l||null}
function griffeHtml(d){var L=gebucht(d);if(!L.length)return '<p class="td7n">'+ESC(t('griffe.leer'))+'</p>';return '<div class="td7q">'+L.map(function(g){var l=bekannt(d,g.pid);
 return '<div class="td7e td7e-'+g.was+'"><span class="td7s">'+(g.ding?dingLeer(g.ding):'')+'</span><div><b>'+ESC(g.name)+'</b><span>'+ESC(t('griffe.zeile',{d:l?vor(l.name):t('griffe.ehemals'),w:T0.was[g.was]}))+(g.ding?' <em>'+ESC(T0.dinge[g.ding][0])+'</em>':'')+'</span><small>'+
  ESC([T0.wie[g.wie][0]].concat(l&&l.bekannt?t('griffe.chance',{p:g.chance}):[],g.lage?T0.lage[g.lage]:[],g.tage?t(g.tage===1?'griffe.bett1':'griffe.bett',{n:g.tage}):[]).join(' · '))+'</small></div><strong>'+(g.gold?ESC(t('griffe.gold',{g:g.gold}))+'<i class="td7au"></i>':'')+'</strong></div>'}).join('')+'</div>'}
function zeichne(){var d=G.d;if(!d)return;var n={regal:d.R.length,alb:Object.keys(d.alb).length,griffe:gebucht(d).length},r=G.reiter;
 var reiter=REITER.map(function(q){return '<button type="button" class="knopf klein" role="tab" data-g="reiter" data-k="'+q+'" aria-selected="'+(q===r)+'">'+ESC(t('reiter.'+q))+' <small>('+n[q]+')</small></button>'}).join(''),leib=gEl('.td7leib'),h=r==='regal'?regalHtml(d):r==='alb'?albHtml(d):griffeHtml(d);
 if(h+reiter!==G.html){var roll=G.html?leib.scrollTop:0;G.html=h+reiter;gEl('.td7reiter').innerHTML=reiter;leib.innerHTML=h;leib.scrollTop=roll;dingeMalen(leib)}wahl()}
// Unten steht, was angetippt ist. Fort (verkauft, abgeholt): wieder der Hinweis
function wahl(){var d=G.d,k=G.wahl,h='',e=gEl('.td7info');if(!d)return;[].forEach.call(P.querySelectorAll('.td7f button'),function(b){b.setAttribute('aria-pressed',b.dataset.k===k)});
 function text(id,titel,zeile,L){return (id?dingLeer(id,titel===t('alb.offen')?'td7u':''):'')+'<div><b>'+ESC(titel)+'</b>'+(zeile?'<em>'+ESC(zeile)+'</em>':'')+L.map(function(x){return '<small>'+ESC(x)+'</small>'}).join('')+'</div>'}
 if(G.reiter==='regal'){var r=d.R.filter(function(x){return String(x.nr)===k})[0];h=r?text(r.ding,T0.dinge[r.ding][0],T0.dinge[r.ding][1],[t('regal.von',{n:r.name,d:r.tag+1}),t(r.tag<heute()?'regal.heute':'regal.morgen',{g:r.wert})]):text('',t('regal.kopf',{n:d.R.length}),'',[t(d.R.length?'regal.tippen':'regal.leer')])}
 else if(G.reiter==='alb'){var A=alle(),n=Object.keys(d.alb).length,i=A.indexOf(k),a=i>=0&&hat(d.alb,k)?d.alb[k]:null;h=a?text(k,T0.dinge[k][0],T0.dinge[k][1],[t('alb.von',{n:a[0],d:a[1]+1})]):i>=0?text(k,t('alb.offen'),'',[t('alb.nr',{n:i+1}),t('alb.offenZ')]):text('',t('alb.kopf',{n:n,m:A.length}),'',[t(n===A.length?'alb.voll':'alb.tippen')])}
 else{var T=d.tag.d===heute()?d.tag:{ok:0,n:0,gold:0};h=text('',t('griffe.kopf',{ok:T.ok,n:T.n,g:T.gold}),'',[])}
 e.classList.toggle('td7kurz',G.reiter==='griffe');e.innerHTML=h;dingeMalen(e)}

// ══════ Antippen auf dem Feld ══════
var BUDE={x0:604,x1:682,y0:1604,y1:1722},REGAL={x0:609,x1:677,y0:1639,y1:1668};
// Bisheriger Treffer hin: null = es bleibt dabei, sonst {figur:{id, tippen}}. Wer vor der Theke steht, gewinnt nur, wenn er in der Mitte getroffen ist; der Zuschlag für den Daumen gilt nur, wo sonst nichts ist
function treffer(x,y,hin){if(!FERTIG)return null;var z=L4.kamera().z,f=hin&&hin.figur,eigen=f&&f.id==='td3-tipp',genau=x>=BUDE.x0&&x<=BUDE.x1&&y>=BUDE.y0&&y<=BUDE.y1,r=Math.min(26,22/z);
 if(f&&!eigen&&(!genau||/^td3-tipp/.test(f.id)||f.fy>1704&&Math.abs(x-f.x)<=9))return null;
 if(!genau&&!eigen&&(hin||x<BUDE.x0-r||x>BUDE.x1+r||y<BUDE.y0-r||y>BUDE.y1+r))return null;
 if(x>=REGAL.x0&&x<=REGAL.x1&&y>=REGAL.y0&&y<=REGAL.y1&&(REGAL.y1-REGAL.y0)*z>=MINDEST*1.5)return{figur:{id:'td7-regal',tippen:function(){zeige({reiter:'regal'})}}};
 return{figur:{id:'td7-fundbuero',tippen:function(){if(eigen)f.tippen(f);karte()}}}}
function beiMeldung(e){var m=e.detail,q=m&&m.q;if(WARTE&&q&&q.n!==WARTE.n0&&q.platz===WARTE.platz&&q.art===WARTE.art){antwort(q);return}if(G.an)hole();else if(offen()&&!WARTE)karte({still:1,wahl:K0.wahl,meld:K0.meld})}

// ══════ Zeile Light Fingers auf der Gladiatorkarte ══════
function zeile(id,e){if(!FERTIG||!e)return Promise.resolve(false);return daten().then(function(d){var l=d&&d.leute.filter(function(x){return x.pid===+id})[0];
 if(!l||e.hidden||!root.L4LEUTE||root.L4LEUTE.mess.karte!==id||e.dataset.id!==''||e.querySelector('.td7gl')||!e.querySelector('p'))return false;var s=d.P.filter(function(p){return p.pid===l.pid})[0],x=D.createElement('div');x.className='td7gl';
 x.innerHTML='<span>'+ESC(l.bekannt?t('wert',{k:l.k}):t('wertU'))+'<br><span class="leise">'+ESC(s?t('dieb'):l.bekannt?t('geschick',{n:l.geschick}):t('geheim'))+'</span></span>'+(s?'<button type="button" class="knopf klein">'+ESC(t('karteHin'))+'</button>':'');
 e.appendChild(x);if(s)x.querySelector('button').onclick=function(){karte()};return true}).catch(function(x){warne(x);return false})}

function stil(){var c=D.createElement('style'),K='#ludus4 .l4karte[data-id="td7"]';c.id='td7Css';c.textContent=
 K+'{max-height:calc(100% - 136px);overflow:auto;box-sizing:border-box;padding:6px 10px 0;overscroll-behavior:contain;line-height:1.1}'+K+' .l4zu{position:sticky;float:right;top:-6px;right:0;z-index:1;min-width:44px;min-height:44px;margin:-6px -8px 0 0;background:var(--papier)}'+K+'>p{margin:4px 0}.td7k{padding:2px 44px 4px 0}.td7m{color:var(--blut)}'+
 '.td7kopf{display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:1px dotted var(--rand)}.td7kopf h4{margin:6px 0 2px;font:inherit;color:var(--blut)}#ludus4 .td7kopf .knopf{min-height:44px;flex:none}'+
 '.td7z{display:flex;align-items:center;gap:8px;padding:5px 0}.td7l .td7z{border-bottom:1px dotted var(--rand)}.td7z>canvas{flex:none;width:48px;height:60px;border:2px solid #3b2a1e;background:#202d2f;box-sizing:border-box}.td7z>div{flex:1;min-width:0}.td7z b,.td7z span,.td7z small{display:block;line-height:1.05}.td7z b{font-weight:normal;overflow-wrap:anywhere}.td7z small,.td7i{color:var(--tinte2);font-size:17px}'+
 '#ludus4 .td7z .knopf{flex:none;width:92px;min-height:48px;padding:4px;line-height:1}.td7zu>canvas,.td7zu b,.td7zu .td7w{opacity:.55}'+
 '.td7p{border-top:1px dotted var(--rand);padding:0 0 5px}.td7a{display:flex;gap:5px}#ludus4 .td7a .knopf{flex:1 1 0;min-width:0;min-height:62px;padding:4px 2px;font-size:17px;line-height:1}.td7a b,.td7a span{display:block;font-weight:normal;white-space:nowrap}.td7a b{font-size:18px;margin-bottom:3px}.td7g{color:var(--blut)}#ludus4 .td7a [aria-checked=true]{background:var(--knopf-an);box-shadow:inset 3px 3px 0 var(--tinte2)}#ludus4 .td7a [aria-checked=true] b{text-decoration:underline}.td7i{display:block;margin-top:4px;line-height:1.05}#ludus4 .td7h{font-size:16px;line-height:1.05}'+
 '#ludus4 .td7r{position:sticky;bottom:0;display:flex;gap:5px;margin:4px -10px 0;padding:6px 10px 8px;background:var(--papier);border-top:2px solid var(--rand)}#ludus4 .td7r .knopf{flex:1 1 auto;min-height:48px;padding:3px 2px;font-size:18px;line-height:1;white-space:nowrap}.td7r small{font-size:16px}'+K+' .knopf[disabled]{opacity:.45;cursor:default}'+
 '#ludus4 .td7gl{display:flex;justify-content:space-between;align-items:center;gap:8px;border-top:1px dotted var(--rand);margin-top:6px;padding-top:4px}#ludus4 .td7gl .knopf{flex:none;min-height:44px}#ludus4 .trnauf .td7gl{display:none}'+
 'html.td7offen{overflow:hidden}#td7{position:fixed;inset:0;z-index:55;background:rgba(14,12,11,.82);display:flex;justify-content:center;color:var(--tinte);font-size:20px;line-height:1.1}#td7[hidden]{display:none}#td7 button{font-family:inherit;touch-action:manipulation}.td7blatt{display:flex;flex-direction:column;width:100%;max-width:560px;height:100%;box-sizing:border-box;background:var(--papier);border:3px solid var(--rand);box-shadow:inset 0 0 0 3px var(--papier2);padding:max(6px,env(safe-area-inset-top)) 8px max(8px,env(safe-area-inset-bottom))}'+
 '.td7oben{display:flex;align-items:center;flex:none}.td7oben b{flex:1;font-weight:normal;font-size:25px;color:var(--blut);padding-left:4px}.td7x{width:48px;height:48px;font-size:34px;line-height:1;background:none;border:0;color:var(--tinte);cursor:pointer}.td7reiter{display:flex;gap:4px;flex:none}#td7 .td7reiter .knopf{flex:1 1 auto;min-height:48px;padding:4px;font-size:18px;line-height:1}#td7 [aria-selected=true]{background:var(--knopf-an);box-shadow:inset 3px 3px 0 var(--tinte2)}'+
 '.td7leib{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:8px 2px}.td7n{text-align:center;margin:40px 20px}.td7d{image-rendering:pixelated;display:block}'+
 '.td7f{display:grid;gap:6px}.td7f4{grid-template-columns:repeat(3,1fr)}.td7f5{grid-template-columns:repeat(5,1fr)}.td7f button{position:relative;aspect-ratio:1;min-width:0;padding:0;border:0;border-bottom:7px solid #8c6740;background:#2b1c10;box-shadow:inset 0 5px 0 #1a100a;display:flex;align-items:flex-end;justify-content:center;cursor:pointer}.td7f4 .td7d{width:96px;height:96px}.td7f5 .td7d{width:48px;height:48px;margin-bottom:4px}'+
 '#td7 .td7f .td7fehlt{background:var(--papier2);box-shadow:none;border-bottom-color:var(--rand)}.td7fehlt .td7d{opacity:.55}.td7f button>i{position:absolute;right:3px;top:3px;font-style:normal;font-size:18px;color:#e8b83c}.td7f [aria-pressed=true]{outline:3px solid var(--blut);outline-offset:0}.td7b{height:10px;border:1px solid var(--rand);background:var(--papier2);margin:0 0 8px}.td7b i{display:block;height:100%;background:var(--blut)}'+
 '.td7info{flex:none;display:flex;align-items:center;gap:10px;min-height:118px;box-sizing:border-box;border-top:2px solid var(--rand);padding:8px 4px 0}.td7info.td7kurz{min-height:44px}.td7info .td7d{flex:none;width:72px;height:72px;background:#2b1c10}.td7info .td7u{background:var(--papier2)}.td7info>div{flex:1;min-width:0}.td7info b,.td7info em,.td7info small{display:block}.td7info b{font-weight:normal;font-size:23px;color:var(--blut)}.td7info small{font-size:18px;color:var(--tinte2);margin-top:3px}'+
 '.td7e{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px dotted var(--rand)}.td7s{flex:none;width:40px;height:40px;background:#2b1c10}.td7s .td7d{width:36px;height:36px;margin:2px}.td7e>div{flex:1;min-width:0}.td7e b,.td7e div>span,.td7e small{display:block;line-height:1.08;overflow-wrap:anywhere}.td7e b{font-weight:normal}.td7e small{color:var(--tinte2);font-size:17px}.td7e strong{flex:none;font-weight:normal;font-size:23px;min-width:44px;text-align:right}.td7e-erwischt div>span,.td7e-entwischt div>span{color:var(--blut)}.td7e-leer .td7s,.td7e-entwischt .td7s,.td7e-erwischt .td7s{background:var(--papier2)}.td7au{display:inline-block;width:12px;height:12px;margin-left:4px;background:#e8b83c;border:2px solid #7a5512;box-sizing:border-box;border-radius:50%}';D.head.appendChild(c)}

// ── Anmelden, sobald das Fundbüro steht (tippen.js lädt diese Datei früher als ludus/fundbuero.js) ──
function start(){F=root.L4FUND;return Promise.all([F.bereit,root.fetch(BASIS+'../sprache/diebe-en.json'+VQ).then(function(r){if(!r.ok)throw new Error('diebe-en.json '+r.status);return r.json()})]).then(function(r){if(!r[0])return false;
 T0=r[1].td0;T1=r[1].td1;TX=r[1].td7;stil();root.addEventListener('at3:diebe',beiMeldung);return FERTIG=true}).catch(function(e){warne(e);return false})}
var API=root.L4FUNDKARTE={karte:karte,zeige:zeige,zu:zu,treffer:treffer,zeile:zeile,offen:offen,mess:stat,ansicht:function(){return{an:G.an,reiter:G.reiter,wahl:G.wahl}}};
API.bereit=new Promise(function(ok){var n=0;(function warte(){if(root.L4FUND&&root.L4FUND.bereit){start().then(ok);return}if(++n>600){ok(false);return}setTimeout(warte,500)})()});
})(typeof self!=='undefined'?self:this);
