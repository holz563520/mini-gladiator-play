// WAS DIE DATEI TUT: Maler am Markt (AT3 Schritt ML4, MALER_FAHRPLAN.md): self.L4MALERKARTE. Staffelei antippen → Karte: Gladiator nach Potenzial aussuchen, Pinsel geben, tauschen, wegnehmen. Leinwand antippen → Großansicht.
// · Karte (die gemeinsame .l4karte des Spielfelds): leere Staffelei = Liste aus KERN.malerDaten() (bestes Potenzial oben, Ungeprüfte unten); besetzte = Maler, Können, Bilder von heute, laufendes Bild, Knöpfe.
// · Großansicht über dem ganzen Bildschirm: Reiter On the easel, Unsold, Sold Works; blättern, wischen, Miniaturen. Halbfertige Bilder wachsen live weiter und wandern beim letzten Strich an den Zaun oder ins Album.
// · Antippen: tippen.js fragt treffer(x, y, bisheriger Treffer). Die Leinwand zählt erst einzeln, wenn sie auf dem Schirm mindestens 44 Punkte breit ist, sonst öffnet sich die Karte mit dem Knopf See the painting.
// · Maler, Leinwand und Zaun auf dem Feld führt ML5 (maler-kunden.js), auch das Urteil des Kunden kommt von dort (L4MALERKUNDEN.satz). Nur mit ?ml5=0 übernimmt feld(): Haltung, wachsende Leinwand, Zaun aus at3:maler.
// zeile(id, karte) = Zeile Painting auf der Gladiatorkarte (gerufen von tippen.js).
// Gerechnet wird im Weltkern (maler.js), gemalt im Hintergrundkern (malbild.js). Geschlossen kostet es nichts. Bilder werden nie gespeichert, höchstens 6 große und 40 kleine bleiben im Speicher.
// Nichts Eigenes im Spielstand. Texte sprache/maler-en.json, Abschnitt ml4. Notausschalter ?ml4=0 (auch ?ml=0, ?ml1=0, ?ml3=0).
(function(root){
'use strict';
var L4=root.L4,D=root.document,LOC=root.location&&root.location.search||'';
if(!L4||!D||root.L4MALERKARTE||/[?&]ml[134]?=0(?![0-9])/.test(LOC))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VQ=V?'?v='+V:'';
var TAG=12000,FRIST=6000,DANACH=500,BW=160,BH=208,MINDEST=44,M=null,TX=null,T1=null;
var stat={karten:0,gross:0,bilder:0,ms:0,max:0,feldMax:0,fehler:''};
function ESC(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fuell(s,o){return String(s).replace(/\{(\w+)\}/g,function(m,k){return o&&o[k]!=null?o[k]:m})}
function t(k,o){var v=TX;k.split('.').forEach(function(q){v=v&&v[q]});return v==null?'':fuell(v,o)}
function vor(n){return String(n||'?').split(' ')[0]}
function jetzt(){return root.performance.now()}
function kern(){var S=root.AT3SPIEL;return S&&S.kern?S.kern():null}
function meldung(){var K=kern();return K&&K.zustand&&K.zustand.maler||null}
function tick(){var K=kern();return K&&K.zustand?K.zustand.tick|0:0}
function fort(a){return Math.max(0,Math.min(1,(tick()-a.von)/Math.max(1,a.bis-a.von)))}
function daten(){var K=kern();return K&&K.malerDaten?K.malerDaten():Promise.resolve(null)}
function warne(e){stat.fehler=String(e&&e.message||e);if(root.console)console.warn('ML4:',e)}

// ══════ Gemälde aus dem Hintergrundkern ══════
var MERK=new Map(),ZAHL={0:0,1:0},GRENZE=[40,6];      // fertige Bilder: 0 klein, 1 groß
function gemaelde(b,gross,f){f=f==null?1:f;var key=gross+':'+b.nr+':'+b.seed,m=f>=1&&MERK.get(key);if(m){MERK.delete(key);MERK.set(key,m);return Promise.resolve(m)}
 return root.L4MARKT.werk.frage('malbild',{bild:b,gross:gross,fort:f}).then(function(r){if(!r||!r.img)return null;stat.bilder++;stat.ms=r.ms;if(r.ms>stat.max)stat.max=r.ms;
  if(f>=1&&!MERK.has(key)){MERK.set(key,r);if(++ZAHL[gross]>GRENZE[gross])MERK.forEach(function(x,k){if(ZAHL[gross]>GRENZE[gross]&&k!==key&&k.charAt(0)===String(gross)){MERK.delete(k);ZAHL[gross]--}})}return r}).catch(function(e){warne(e);return null})}
function lege(cv,r){if(!cv||!r||!r.img)return;if(cv.width!==r.w)cv.width=r.w;if(cv.height!==r.h)cv.height=r.h;var g=cv.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(r.img,0,0)}
// Wachsendes Bild auf einer Leinwand der Karte oder der Großansicht: gefragt wird nur nach dem nächsten Fünfzigstel, eine Anfrage zugleich
function wachse(cv,a,dann){if(!cv||cv._fragt)return;var s=Math.floor(fort(a)*50),key=a.bild.nr+':'+s;if(cv._stand===key)return;cv._fragt=true;gemaelde(a.bild,1,s/50).then(function(r){cv._fragt=false;if(!r||!cv.isConnected)return;cv._stand=key;lege(cv,r);if(dann)dann(r)})}
function wurf(b,n){var h=(b.seed^Math.imul(b.nr,2654435761))>>>0;h=Math.imul(h^h>>>15,2246822519)>>>0;return((h^h>>>13)>>>0)%n}
function stufe(k){return Math.max(0,Math.min(10,Math.floor(k/10)))}
function kunden(){return root.L4MALERKUNDEN||null}
// Steht der Kunde gerade noch davor? Dann verrät die Großansicht den Ausgang nicht
function steht(nr,bild){var P5=kunden()&&kunden().plaetze&&kunden().plaetze();return !!P5&&P5.some(function(p,i){return p&&p.s&&(bild?p.s.b.nr===bild:i===nr)&&/^(kommt|bestellt|malt|sieht|zahlt)$/.test(p.s.st)})}
function urteil(b){var x=kunden()&&kunden().satz&&kunden().satz(b);if(x)return x.indexOf('“')<0?'“'+x+'”':x;var L=b.preis>0?TX.urteil[stufe(b.guete)]:TX.unverkauft;return L[wurf(b,L.length)]}

// ══════ Die Karte ══════
var K0={nr:-1,art:''},NR=0,KLICK=null,UHR=0,SAMMLER=null,WARTE=null;
function kartEl(){return D.querySelector('#ludus4 .l4rahmen > .l4karte')||D.querySelector('#ludus4 .l4karte')}
function offen(){var e=kartEl();return !!e&&!e.hidden&&e.dataset.id==='ml4'}
function kopf(nr,sub){return '<button class="l4zu" aria-label="'+ESC(t('zu'))+'">×</button><div class="ml4k"><b>'+ESC(t('titel'))+'</b><br><span class="leise">'+ESC(TX.staffelei[nr])+(sub?' · '+ESC(sub):'')+'</span></div>'}
function balken(k,p){return '<span class="ml4b" role="img" aria-label="'+ESC(t('balken',{k:k,p:p}))+'"><i style="width:'+k+'%"></i><u style="left:'+Math.min(99,p)+'%"></u></span>'}
function koennen(q,b){return b?'<span class="ml4w">'+ESC(t('wert',{k:q.k,p:q.p}))+'</span>'+balken(q.k,q.p):'<span class="ml4w">'+ESC(t('wertU'))+'</span>'}
function mann(l){return '<div class="ml4z'+(l.grund?' ml4zu':'')+'"><canvas width="72" height="90" data-gesicht="'+l.pid+'"></canvas><div><b>'+ESC(l.name)+'</b>'+koennen(l,l.bekannt)+
 (l.grund?'<small>'+ESC(T1.grund[l.grund]||T1.grund.gone)+'</small>':(l.bekannt?'':'<small>'+ESC(t('geheim'))+'</small>')+(l.haende?'':'<small>'+ESC(t('mund'))+'</small>'))+'</div>'+
 (l.grund?'':'<button type="button" class="knopf klein" data-ml4="gib" data-pid="'+l.pid+'">'+ESC(t('gib'))+'</button>')+'</div>'}
function listeHtml(d,nr,tausch){var s=d.S[nr],L=d.leute.filter(function(l){return l.pid!==s.pid});return kopf(nr)+(K0.meld?'<p class="ml4m" role="status">'+ESC(K0.meld)+'</p>':'')+
 '<h4>'+ESC(tausch?t('waehlenTausch',{n:vor(s.name)}):t('waehlen'))+'</h4><p class="leise">'+ESC(tausch&&s.auf?t('tauschWarnung',{n:s.auf.bild.kunde.name}):tausch?t('regel'):TX.frei[nr]+' '+t('regel'))+'</p>'+
 (tausch?'<p><button type="button" class="knopf klein" data-ml4="zurueck">'+ESC(t('zurueck'))+'</button></p>':'')+(L.length?'<div class="ml4l">'+L.map(mann).join('')+'</div>':'<p>'+ESC(t('leer'))+'</p>')+(tausch?'':sammlung(d))}
function sammlung(d){return '<p class="ml4r">'+['zaun','alb'].map(function(a){return '<button type="button" class="knopf klein" data-ml4="gross" data-reiter="'+a+'">'+ESC(t('reiter.'+a))+' ('+d[a].length+')</button>'}).join('')+'</p>'}
function heute(d,pid){var g=d.tag.d;return d.alb.filter(function(b){return b.maler.pid===pid&&b.tag===g&&!b.halb}).length+d.zaun.filter(function(b){return b.maler.pid===pid&&b.tag===g}).length}
function malerHtml(d,nr){var s=d.S[nr],l=d.leute.filter(function(x){return x.pid===s.pid})[0]||{bekannt:1},a=s.auf,n=heute(d,s.pid),b=a&&a.bild;
 return kopf(nr,s.name)+(K0.meld?'<p class="ml4m" role="status">'+ESC(K0.meld)+'</p>':'')+
 '<div class="ml4z ml4wer"><canvas width="72" height="90" data-gesicht="'+s.pid+'"></canvas><div>'+koennen(s,l.bekannt)+(l.bekannt?'<span>'+ESC(T1.stufe[s.stufe])+'</span>':'<small>'+ESC(t('geheim'))+'</small>')+'<small>'+ESC(t('kleid',{k:T1.kleid[s.kleid]}))+'</small><small>'+ESC(t(n>1?'heute':n?'heute1':'heute0',{n:n}))+'</small></div></div>'+
 (a?'<div class="ml4a"><button type="button" class="ml4v" data-ml4="gross" data-reiter="jetzt" data-bild="'+b.nr+'" aria-label="'+ESC(t('ansehen'))+'"><canvas class="ml4klein" width="'+BW+'" height="'+BH+'"></canvas></button><div><span>'+ESC(t('malt',{n:b.wen.name,w:T1.wunsch[b.wunsch]||b.wunsch}))+'</span><small>'+ESC(t('fuer',{n:b.kunde.name}))+'</small><small class="ml4p">'+ESC(t('prozent',{p:Math.floor(fort(a)*100)}))+'</small><button type="button" class="knopf klein" data-ml4="gross" data-reiter="jetzt" data-bild="'+b.nr+'">'+ESC(t('ansehen'))+'</button></div></div>'
  :'<p>'+ESC(t(s.ruht?'ruht':steht(nr)||FELD[nr].art==='fertig'?'fertigt':'uebt'))+'</p>')+
 (K0.frage?'<p class="ml4m">'+ESC(t('wegWarnung',{n:b?b.kunde.name:''}))+'</p><p class="ml4r"><button type="button" class="knopf klein" data-ml4="wegJa">'+ESC(t('sicher'))+'</button><button type="button" class="knopf klein" data-ml4="zurueck">'+ESC(t('zurueck'))+'</button></p>'
  :'<p class="ml4r"><button type="button" class="knopf klein" data-ml4="weg">'+ESC(t('weg'))+'</button><button type="button" class="knopf klein" data-ml4="tausch">'+ESC(t('tausch'))+'</button></p>')+sammlung(d)}
// Karte zeigen. o: {tausch, frage, meld, still (gleiche Karte auffrischen: Platz im Text und Kamera bleiben)}
function karte(nr,o){var e=kartEl();if(!e||!TX)return Promise.resolve(false);o=o||{};klickAn(e);var lauf=++NR,still=o.still&&offen()&&K0.nr===nr;K0={nr:nr,tausch:!!o.tausch,frage:!!o.frage,meld:o.meld||'',html:still?K0.html:''};
 if(!still&&!offen()){e.innerHTML=kopf(nr)+'<p class="leise">'+ESC(t('laedt'))+'</p>';e.dataset.id='ml4';e.hidden=false;e.scrollTop=0}
 return daten().then(function(d){if(lauf!==NR||!offen())return false;if(!d){e.innerHTML=kopf(nr)+'<p>'+ESC(T1.grund.closed)+'</p>';return false}K0.d=d;var s=d.S[nr];if(!s.pid)K0.tausch=K0.frage=false;if(!s.auf)K0.frage=false;
  var h=!s.pid||K0.tausch?listeHtml(d,nr,K0.tausch):malerHtml(d,nr);if(h!==K0.html){var roll=still?e.scrollTop:0;K0.html=h;e.innerHTML=h;e.scrollTop=roll;gesichter(e)}
  if(!still){stat.karten++;schau(nr)}lebe();return true}).catch(function(x){warne(x);return false})}
// Kamera: beide Plätze stehen über der Karte frei im Bild, bei starkem Zoom nur die eigene Staffelei
function schau(nr){var e=kartEl(),cv=L4._cv&&L4._cv(),s=M.plaetze[nr].staffelei;if(!cv||!e)return;var c=L4.kamera(),r=cv.getBoundingClientRect(),q=e.getBoundingClientRect(),frei=q.width>r.width*.7?Math.max(90,q.top-r.top):r.height,z=Math.max(1.9,Math.min(c.z,3));L4.fokus({x:c.cw/z>=176?974:s.x+(nr?6:-6),y:s.y-36+(c.ch/2-frei/2)/z},z)}
function lebe(){clearInterval(UHR);if(!offen()&&!G.an)return;UHR=setInterval(leben,400);leben()}
function leben(){var e=kartEl(),an=offen();if(!an&&!G.an){clearInterval(UHR);UHR=0;return}if(G.an){grossLeben();return}
 var s=K0.d&&K0.d.S[K0.nr],a=s&&s.auf;if(!a)return;var p=e.querySelector('.ml4p'),x=t('prozent',{p:Math.floor(fort(a)*100)});if(p&&p.textContent!==x)p.textContent=x;wachse(e.querySelector('.ml4klein'),a)}
// Gesichter aus GS4: nur sichtbare Zeilen, gemerkt; bis dahin ein Schattenriss
var GL=null;function gesichtLaden(){if(root.AT3GESICHT)return Promise.resolve(root.AT3GESICHT);return GL||(GL=new Promise(function(ok,no){var s=D.createElement('script');s.src=BASIS+'../gesicht.js'+VQ;s.onload=function(){ok(root.AT3GESICHT)};s.onerror=function(){GL=null;s.remove();no(new Error('gesicht.js'))};D.head.appendChild(s)}))}
function gesichter(e){var lauf=NR,C=[].slice.call(e.querySelectorAll('[data-gesicht]')),K=kern(),S=root.AT3SPIEL;if(!C.length||!K||!K.glaDaten)return;gesichtLaden().then(function(X){if(!X||X.AUS)return;if(SAMMLER)SAMMLER.zu();
 var sa=SAMMLER=X.sammler({ka:function(){return(S.anschluss||S.lf.anschluss)()},v:V,still:offen});C.forEach(function(cv){var r=X.riss();cv.getContext('2d').drawImage(r,0,0,cv.width,cv.height)});
 return C.reduce(function(p,cv){return p.then(function(){if(lauf!==NR&&!cv.isConnected)return;return K.glaDaten({person:+cv.dataset.gesicht}).then(function(r){if(r&&r.g&&cv.isConnected&&sa===SAMMLER)sa.dazu([{cv:cv,g:r.g,key:X.stempel(r.g)}])})})},Promise.resolve())}).catch(warne)}

// ── Pinsel geben, tauschen, wegnehmen: erst die Quittung des Weltkerns zählt ──
function befehl(art,nr,pid,name){var K=kern(),e=kartEl(),m=meldung(),n0=m&&m.q?m.q.n:0;if(!K||WARTE)return;[].forEach.call(e.querySelectorAll('[data-ml4]'),function(b){b.disabled=true});
 WARTE={art:art,nr:nr,pid:pid,n0:n0,name:name,uhr:setTimeout(function(){antwort({ok:0,grund:'zeit'})},FRIST)};K.befehl(art,art==='malerHin'?{platz:nr,pid:pid}:{platz:nr})}
function antwort(q){var w=WARTE;if(!w)return;clearTimeout(w.uhr);WARTE=null;if(!offen())return;K0.html='';karte(w.nr,{still:q.ok?0:1,tausch:!q.ok&&K0.tausch,meld:q.ok?t(w.art==='malerHin'?'danke':'fort',{n:vor(w.name)}):q.grund==='zeit'?t('zeit'):T1.grund[q.grund]||T1.grund.gone})}
function klickAn(e){if(KLICK===e)return;KLICK=e;e.addEventListener('click',function(ev){var b=ev.target&&ev.target.closest?ev.target.closest('[data-ml4]'):null;if(!b||b.disabled||e.dataset.id!=='ml4')return;var k=b.dataset.ml4,nr=K0.nr,s=K0.d&&K0.d.S[nr];
 if(k==='gib'){var l=K0.d.leute.filter(function(x){return x.pid===+b.dataset.pid})[0];befehl('malerHin',nr,+b.dataset.pid,l&&l.name)}
 else if(k==='weg'&&s.auf)karte(nr,{still:1,frage:1}).then(function(){var j=e.querySelector('[data-ml4="wegJa"]');if(j&&j.scrollIntoView)j.scrollIntoView({block:'nearest'})});
 else if(k==='weg'||k==='wegJa')befehl('malerWeg',nr,0,s.name);
 else if(k==='tausch'){K0.html='';karte(nr,{tausch:1})}else if(k==='zurueck'){K0.html='';karte(nr)}
 else if(k==='gross')zeige({reiter:b.dataset.reiter,bild:+b.dataset.bild||0})})}

// ══════ Großansicht ══════
var G={an:false,reiter:'jetzt',bild:0,d:null,lauf:0,vorher:null},P=null;
function gEl(q){return P&&P.querySelector(q)}
function bauen(){if(P)return;P=D.createElement('div');P.id='ml4';P.hidden=true;P.setAttribute('role','dialog');P.setAttribute('aria-modal','true');P.setAttribute('aria-label',t('titel'));
 P.innerHTML='<div class="ml4blatt"><div class="ml4kopf"><b>'+ESC(t('titel'))+'</b><button type="button" class="ml4x" data-g="zu" aria-label="'+ESC(t('zu'))+'">×</button></div><div class="ml4reiter" role="tablist"></div><div class="ml4leib"></div><div class="ml4fuss"><button type="button" class="knopf klein" data-g="vor">'+ESC(t('vor'))+'</button><span></span><button type="button" class="knopf klein" data-g="nach">'+ESC(t('nach'))+'</button></div></div>';
 D.body.appendChild(P);P.addEventListener('click',function(ev){if(ev.target===P){zu();return}var b=ev.target.closest('[data-g]');if(!b||b.disabled)return;var k=b.dataset.g;if(k==='zu')zu();else if(k==='vor')blaettern(-1);else if(k==='nach')blaettern(1);else if(k==='reiter'){G.reiter=b.dataset.k;G.bild=0;zeichne()}else if(k==='bild'){G.bild=+b.dataset.k;zeichne()}});
 D.addEventListener('keydown',function(e){if(!G.an)return;if(e.key==='Escape'){e.preventDefault();zu()}else if(e.key==='ArrowLeft')blaettern(-1);else if(e.key==='ArrowRight')blaettern(1);
  else if(e.key==='Tab'){var F=[].filter.call(P.querySelectorAll('button'),function(b){return !b.disabled}),i=F.indexOf(D.activeElement);e.preventDefault();F[(i+(e.shiftKey?-1:1)+F.length)%F.length].focus()}});
 var x0=null,y0=0,L=gEl('.ml4leib');L.addEventListener('pointerdown',function(e){x0=e.target.closest('.ml4gross')?e.clientX:null;y0=e.clientY});L.addEventListener('pointerup',function(e){if(x0==null)return;var dx=e.clientX-x0,dy=e.clientY-y0;x0=null;if(Math.abs(dx)>40&&Math.abs(dx)>2*Math.abs(dy))blaettern(dx<0?1:-1)});
 root.addEventListener('resize',function(){if(G.an)masse()})}
function liste(k){var d=G.d;if(!d)return[];if(k==='jetzt')return d.S.filter(function(s){return s.auf}).map(function(s){return s.auf.bild});return k==='zaun'?d.zaun.slice().reverse():d.alb}
function auftrag(nr){var s=G.d&&G.d.S.filter(function(s){return s.auf&&s.auf.bild.nr===nr})[0];return s?s.auf:null}
function zeige(o){if(!TX)return false;bauen();o=o||{};G.reiter=o.reiter||'jetzt';G.bild=o.bild||0;if(!G.an){G.vorher=D.activeElement;G.an=true;P.hidden=false;D.documentElement.classList.add('ml4offen');if(L4.ruhe&&!D.documentElement.classList.contains('vb3c'))L4.ruhe(true);stat.gross++}
 G.d=null;gEl('.ml4leib').innerHTML='<p class="leise">'+ESC(t('laedt'))+'</p>';gEl('[data-g="zu"]').focus({preventScroll:true});return hole()}
function hole(){var lauf=++G.lauf;return daten().then(function(d){if(lauf!==G.lauf||!G.an||!d)return false;var alt=G.bild;G.d=d;
  // Fertig geworden, während man zusah: dem Bild an den Zaun oder ins Album folgen
  if(alt&&!liste(G.reiter).some(function(b){return b.nr===alt}))['alb','zaun','jetzt'].some(function(k){if(liste(k).some(function(b){return b.nr===alt})){G.reiter=k;return true}return false});
  zeichne(alt);return true}).catch(function(e){warne(e);return false})}
function zu(){if(!G.an)return false;G.an=false;G.lauf++;P.hidden=true;G.d=null;gEl('.ml4leib').innerHTML='';D.documentElement.classList.remove('ml4offen');if(L4.ruhe&&!(root.L4U&&root.L4U.offen&&root.L4U.offen()))L4.ruhe(false);if(G.vorher&&G.vorher.isConnected)G.vorher.focus({preventScroll:true});G.vorher=null;if(offen())karte(K0.nr,{still:1,tausch:K0.tausch});return true}
function blaettern(n){var L=liste(G.reiter),i=L.map(function(b){return b.nr}).indexOf(G.bild)+n;if(i<0||i>=L.length)return false;G.bild=L[i].nr;zeichne();return true}
function zeileT(k,v){return v?'<tr><th>'+ESC(t('z.'+k))+'</th><td>'+ESC(v)+'</td></tr>':''}
function preis(b,k){return k==='jetzt'?t('offen'):steht(0,b.nr)?t('gerade'):k==='zaun'?t('jetztHalb',{s:b.schild,g:Math.max(1,Math.round(b.schild/2))}):t(b.halb?'halb':'gold',{g:b.preis})}
function zeichne(alt){var L=liste(G.reiter),b=L.filter(function(x){return x.nr===G.bild})[0],k=G.reiter,leib=gEl('.ml4leib'),weg=alt&&!b;if(!b&&L.length)b=L[0];G.bild=b?b.nr:0;var i=L.indexOf(b),a=b&&k==='jetzt'?auftrag(b.nr):null;
 gEl('.ml4reiter').innerHTML=['jetzt','zaun','alb'].map(function(q){return '<button type="button" class="knopf klein" role="tab" data-g="reiter" data-k="'+q+'" aria-selected="'+(q===k)+'">'+ESC(t('reiter.'+q))+' <small>('+liste(q).length+')</small></button>'}).join('');
 var F=P.querySelectorAll('.ml4fuss button');F[0].disabled=i<=0;F[1].disabled=i<0||i>=L.length-1;gEl('.ml4fuss span').textContent=b?t('von',{i:i+1,n:L.length}):'';
 if(!b){leib.innerHTML=(weg?'<p>'+ESC(t('verloren'))+'</p>':'')+'<p class="ml4n">'+ESC(t('nichts.'+k))+'</p>';lebe();return}
 var st=T1.stufe[stufe(b.guete)],fa=b.fall?T1.fall[String(b.fall)]:'';if(b.klein)st=t('skizze',{s:st});if(fa&&!a)st+=' · '+fa;
 leib.innerHTML=(weg?'<p>'+ESC(t('verloren'))+'</p>':'')+'<canvas class="ml4gross" width="'+BW+'" height="'+BH+'" role="img"></canvas>'+
  (L.length>1?'<div class="ml4mini">'+L.map(function(x){return '<button type="button" data-g="bild" data-k="'+x.nr+'" aria-label="'+ESC(x.wen.name)+'"'+(x===b?' aria-current="true"':'')+'><canvas width="20" height="26"></canvas></button>'}).join('')+'</div>':'')+'<h3 class="ml4t">…</h3>'+(a?'<p class="ml4f"><span class="ml4b"><i></i></span><span class="ml4p"></span></p>':'')+
  '<p class="ml4u">'+ESC(a?TX.wartet[wurf(b,TX.wartet.length)]:urteil(b))+'</p>'+
  '<table>'+zeileT('wen',b.wen.tot>=0?t('gefallen',{n:b.wen.name}):b.wen.name)+zeileT('wunsch',T1.wunsch[b.wunsch]||b.wunsch)+zeileT('guete',st)+zeileT('maler',t('malerK',{n:b.maler.name,k:Math.max(1,Math.floor(b.maler.k/10))}))+zeileT('kunde',b.kunde&&b.kunde.name)+zeileT('preis',preis(b,k))+zeileT('tag',String(b.tag+1))+'</table>';
 leib.scrollTop=0;masse();var cv=gEl('.ml4gross'),nr=b.nr;function da(r){var h=gEl('.ml4t');if(!r||!cv.isConnected||!h)return;h.textContent=r.titel;cv.setAttribute('aria-label',t('bild',{t:r.titel}))}
 if(a){G.da=da;grossLeben()}else gemaelde(b,1).then(function(r){if(r&&cv.isConnected&&G.bild===nr){lege(cv,r);da(r)}});
 // Miniaturen nacheinander, erst nach dem großen Bild
 var mini=[].slice.call(leib.querySelectorAll('.ml4mini canvas'));mini.reduce(function(p,c,j){return p.then(function(){if(!c.isConnected)return;var x=auftrag(L[j].nr);return gemaelde(L[j],0,x?Math.floor(fort(x)*25)/25:1).then(function(r){if(c.isConnected)lege(c,r)})})},Promise.resolve());
 var akt=leib.querySelector('[aria-current]');if(akt){var sp=akt.parentNode;sp.scrollLeft=akt.offsetLeft-sp.offsetLeft-sp.clientWidth/2+22}lebe()}
// Größe: volle Gerätepunkte je Bildpunkt, damit die Pixel gleich groß bleiben; Titel und Urteil passen darunter
function masse(){var c=gEl('.ml4gross'),l=gEl('.ml4leib');if(!c||!l)return;var d=root.devicePixelRatio||1,m=Math.max(1,Math.floor(Math.min((l.clientWidth-4)/BW,Math.max(BH,l.clientHeight-120)/BH,3)*d));c.style.width=BW*m/d+'px';c.style.height=BH*m/d+'px'}
function grossLeben(){if(!G.d||G.reiter!=='jetzt')return;var a=auftrag(G.bild);if(!a)return;wachse(gEl('.ml4gross'),a,G.da);var f=Math.floor(fort(a)*100),i=gEl('.ml4f i'),p=gEl('.ml4f .ml4p');if(i)i.style.width=f+'%';if(p)p.textContent=t('prozent',{p:f})}

// ══════ Antippen auf dem Feld ══════
var ZAUN={x0:922,x1:1060,y0:1688,y1:1734};
// Bisheriger Treffer hin: null = es bleibt dabei, sonst {figur:{id, tippen}}. Figuren haben breite Tippflächen: davor gewinnt nur, wer wirklich in der Mitte getroffen ist; der Zuschlag für den Daumen gilt nur, wo sonst keine Figur ist
function treffer(x,y,hin){if(!M||!TX)return null;var z=L4.kamera().z,f=hin&&hin.figur,i,s,m=meldung(),rand=22/z;
 for(i=0;i<2;i++){s=M.plaetze[i].staffelei;var lw,dx=Math.abs(x-s.x),genau=dx<=20&&y>=s.y-56&&y<=s.y+4;lw=24*z>=MINDEST&&dx<=12&&y>=s.y-51&&y<=s.y-19;
  if(f&&(!genau||/^ml3-maler/.test(f.id)&&!lw||f.fy>s.y&&Math.abs(x-f.x)<=9))continue;
  if(lw&&m&&m.S[i].auf)return ziel('ml4-leinwand-'+i,(function(b){return function(){zeige({reiter:'jetzt',bild:b})}})(m.S[i].auf.bild.nr));
  if(genau||dx<=Math.min(44,Math.max(22,rand))&&Math.abs(y-s.y+26)<=Math.max(30,rand))return ziel('ml4-staffelei-'+i,(function(i){return function(){karte(i)}})(i))}
 if(!f&&m&&m.zaun.length&&x>=ZAUN.x0&&x<=ZAUN.x1&&y>=ZAUN.y0&&y<=ZAUN.y1)return ziel('ml4-zaun',function(){zeige({reiter:'zaun'})});return null}
function ziel(id,f){return{figur:{id:id,tippen:f}}}

// ══════ Nur mit ?ml5=0: das Feld folgt den echten Aufträgen (sonst macht das ML5 mit den Kunden) ══════
var FELD=[{art:'',nr:0,bis:0,letzt:null},{art:'',nr:0,bis:0,letzt:null}],ZK='';
function sichtbar(){if(!L4.laeuft||!L4.laeuft())return false;var c=L4.kamera(),w=c.cw/2/c.z,h=c.ch/2/c.z;return c.x+w>870&&c.x-w<1080&&c.y+h>1680&&c.y-h<1820}
var ALLEIN=/[?&]ml5=0(?![0-9])/.test(LOC);
function feld(){var m=meldung(),t0=jetzt();if(!ALLEIN||!m||!M||!M.mess.bereit)return;var zk=m.zaun.map(function(b){return b.nr}).join();if(zk!==ZK){ZK=zk;M.zaun(m.zaun)}
 m.S.forEach(function(s,i){var F=FELD[i],a=s.auf,art,T=tick();if(a){F.nr=a.bild.nr;F.bis=a.bis;F.letzt=a.bild;F.pid=s.pid}
  if(!s.pid){F.art='';F.letzt=null;return}var frisch=F.letzt&&F.pid===s.pid&&T>=F.bis&&T<F.bis+DANACH;
  art=s.ruht?'ruht':a?(fort(a)<.06?'messen':'malen'):frisch?'fertig':'uebt';
  if(art!==F.art||a&&F.bild!==a.bild.nr){if(!M.haltung(i,{ruht:'warten',messen:'messen',malen:'malen',fertig:'zeigen',uebt:'ueben'}[art]))return;if(art==='uebt'||art==='ruht'||art==='messen')M.leinwand(i,null);F.art=art;F.bild=a?a.bild.nr:0}
  if(sichtbar())if(a)M.malt(i,a.bild,Math.max(.02,fort(a)));else if(art==='fertig')M.malt(i,F.letzt,1)});var ms=jetzt()-t0;if(ms>stat.feldMax)stat.feldMax=ms}
function beiMeldung(e){var m=e.detail,q=m&&m.q;feld();if(WARTE&&q&&q.n!==WARTE.n0&&q.platz===WARTE.nr&&q.art===WARTE.art){antwort(q);return}if(G.an)hole();else if(offen()&&!WARTE)karte(K0.nr,{still:1,tausch:K0.tausch,frage:K0.frage,meld:K0.meld})}

// ══════ Zeile Painting auf der Gladiatorkarte ══════
function zeile(id,e){if(!TX||!M||!e)return Promise.resolve(false);return daten().then(function(d){var l=d&&d.leute.filter(function(x){return x.pid===+id})[0];
 if(!l||e.hidden||!root.L4LEUTE||root.L4LEUTE.mess.karte!==id||e.dataset.id!==''||e.querySelector('.ml4g')||!e.querySelector('p'))return false;var nr=d.S[0].pid===l.pid?0:d.S[1].pid===l.pid?1:-1,x=D.createElement('div');x.className='ml4g';
 x.innerHTML='<div><span>'+(l.bekannt?ESC(t('wert',{k:l.k,p:l.p}))+'<br><span class="leise">'+ESC(T1.stufe[stufe(l.k)]):ESC(t('wertU'))+'<br><span class="leise">'+ESC(t('geheim')))+'</span></span>'+(nr>=0?'<button type="button" class="knopf klein">'+ESC(t('karteHin'))+'</button>':'')+'</div>'+(l.bekannt?balken(l.k,l.p):'');
 e.appendChild(x);if(nr>=0)x.querySelector('button').onclick=function(){karte(nr)};return true}).catch(function(x){warne(x);return false})}

function stil(){var c=D.createElement('style');c.id='ml4Css';c.textContent=
 '#ludus4 .l4karte[data-id="ml4"]{max-height:calc(100% - 170px);overflow:auto;box-sizing:border-box;padding:8px 10px;overscroll-behavior:contain;line-height:1.15}#ludus4 .l4karte[data-id="ml4"] .l4zu{min-width:44px;min-height:44px}#ludus4 .l4karte[data-id="ml4"]>p{margin:5px 0}.ml4k{padding-right:44px}.l4karte[data-id="ml4"] h4{margin:8px 0 2px;font:inherit;color:var(--blut);border-bottom:1px dotted var(--rand)}.ml4m{color:var(--blut)}'+
 '.ml4z{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px dotted var(--rand)}.ml4z>canvas{flex:none;width:48px;height:60px;border:2px solid #3b2a1e;background:#202d2f;box-sizing:border-box}.ml4z>div,.ml4a>div{flex:1;min-width:0}.ml4z b,.ml4z span,.ml4z small,.ml4a span,.ml4a small{display:block;line-height:1.05}.ml4z b{font-weight:normal;overflow-wrap:anywhere}.ml4z small,.ml4a small{color:var(--tinte2);font-size:17px}'+
 '#ludus4 .ml4z .knopf{flex:none;width:92px;min-height:48px;padding:4px;line-height:1}.ml4zu>canvas,.ml4zu b,.ml4zu .ml4w,.ml4zu .ml4b{opacity:.55}.ml4wer{border-bottom:0}.ml4wer>canvas{width:72px;height:90px}'+
 '.ml4b{position:relative;display:block!important;height:8px;margin:3px 0;border:1px solid var(--rand);background:var(--papier2);max-width:230px}.ml4b i{position:absolute;left:0;top:0;bottom:0;background:var(--blut)}.ml4b u{position:absolute;top:-3px;bottom:-3px;width:3px;margin-left:-1px;background:var(--tinte)}'+
 '.ml4a{display:flex;gap:10px;align-items:center;margin:6px 0}.ml4v{flex:none;padding:0;border:2px solid #3b2a1e;background:#cdb888;line-height:0;cursor:pointer}.ml4klein{width:80px;height:104px;image-rendering:pixelated}#ludus4 .ml4a .knopf{margin-top:5px;min-height:44px}#ludus4 .ml4r{display:flex;gap:6px}#ludus4 .ml4r .knopf{flex:1 1 50%;min-height:46px;padding:4px 6px;line-height:1}'+
 '#ludus4 .ml4g{border-top:1px dotted var(--rand);margin-top:6px;padding-top:4px}.ml4g>div{display:flex;justify-content:space-between;align-items:center;gap:8px}#ludus4 .trnauf .ml4g{display:none}'+
 'html.ml4offen{overflow:hidden}#ml4{position:fixed;inset:0;z-index:55;background:rgba(14,12,11,.82);display:flex;justify-content:center;color:var(--tinte);font-size:20px;line-height:1.1}#ml4[hidden]{display:none}#ml4 button{font-family:inherit;touch-action:manipulation}.ml4blatt{display:flex;flex-direction:column;width:100%;max-width:560px;height:100%;box-sizing:border-box;background:var(--papier);border:3px solid var(--rand);box-shadow:inset 0 0 0 3px var(--papier2);padding:max(6px,env(safe-area-inset-top)) 8px max(8px,env(safe-area-inset-bottom))}'+
 '.ml4kopf{display:flex;align-items:center;flex:none}.ml4kopf b{flex:1;font-weight:normal;font-size:25px;color:var(--blut);padding-left:4px}.ml4x{width:48px;height:48px;font-size:34px;line-height:1;background:none;border:0;color:var(--tinte);cursor:pointer}.ml4reiter{display:flex;gap:4px;flex:none}#ml4 .ml4reiter .knopf{flex:1 1 auto;min-height:46px;padding:4px;font-size:18px;line-height:1}#ml4 [aria-selected=true]{background:var(--knopf-an);box-shadow:inset 3px 3px 0 var(--tinte2)}'+
 '.ml4leib{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:8px 0}.ml4gross{display:block;margin:0 auto;image-rendering:pixelated;background:#cdb888;box-shadow:0 0 0 2px #3b2a1e;touch-action:pan-y;-webkit-user-select:none;user-select:none}.ml4t{margin:9px 0 3px;font:inherit;font-size:24px;text-align:center;color:var(--blut)}.ml4u{margin:3px 6px 6px;text-align:center;font-style:italic}.ml4n{text-align:center;margin:40px 20px}.ml4f{display:flex;gap:8px;align-items:center;margin:2px 6px}.ml4f .ml4b{flex:1;max-width:none}'+
 '#ml4 table{width:100%;border-collapse:collapse}#ml4 th{text-align:left;font-weight:normal;color:var(--tinte2);padding:1px 10px 1px 2px;width:30%;vertical-align:top}#ml4 td{padding:1px 0}.ml4mini{display:flex;gap:5px;overflow-x:auto;padding:8px 2px 0}.ml4mini button{flex:none;width:46px;height:58px;padding:0;border:3px solid var(--rand);background:#cdb888;cursor:pointer}.ml4mini [aria-current]{border-color:var(--blut);box-shadow:0 3px 0 var(--blut)}.ml4mini canvas{display:block;width:40px;height:52px;image-rendering:pixelated}'+
 '.ml4fuss{display:flex;align-items:center;justify-content:space-between;flex:none;border-top:2px solid var(--rand);padding-top:6px}#ml4 .ml4fuss .knopf{min-height:46px;min-width:104px}#ml4 .knopf[disabled],#ludus4 .l4karte[data-id="ml4"] .knopf[disabled]{opacity:.45;cursor:default}';D.head.appendChild(c)}

// ── Anmelden, sobald die Staffeleien stehen (tippen.js lädt diese Datei früher als ludus/maler.js) ──
function start(){M=root.L4MALER;return Promise.all([M.bereit,root.fetch(BASIS+'../sprache/maler-en.json'+VQ).then(function(r){if(!r.ok)throw new Error('maler-en.json '+r.status);return r.json()})]).then(function(r){if(!r[0]||!root.L4MARKT||!root.L4MARKT.werk){M=null;return false}
 T1=r[1].ml1;stil();M.tippen=function(nr){karte(nr);return true};TX=r[1].ml4;root.addEventListener('at3:maler',beiMeldung);if(ALLEIN){setInterval(feld,1500);feld()}return true}).catch(function(e){M=null;warne(e);return false})}
var API=root.L4MALERKARTE={karte:karte,zeige:zeige,zu:zu,treffer:treffer,zeile:zeile,feld:feld,urteil:urteil,blaettern:blaettern,mess:stat,offen:offen,ansicht:function(){return{an:G.an,reiter:G.reiter,bild:G.bild}},lage:function(nr){return Object.assign({},FELD[nr])}};
API.bereit=new Promise(function(ok){var n=0;(function warte(){if(root.L4MALER&&root.L4MALER.bereit){start().then(ok);return}if(++n>600){ok(false);return}setTimeout(warte,500)})()});
})(typeof self!=='undefined'?self:this);
