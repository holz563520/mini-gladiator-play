// WAS DIE DATEI TUT: KO12 (KOMITEE_FAHRPLAN.md): der große Globus für die Vorträge des Komitees, self.L4KOGLOBUS. Zeigt eine Tafel der Art 'karte' auf der echten Weltkarte: erst die Kugel, dann alle Orte mit ihren Fäden,
// dann fährt er auf den gezeigten Ort zu, bis die Häuser zu sehen sind. „Look closer“ macht ihn groß: ziehen, spreizen, Orte antippen, + und − bis zu einzelnen Häusern, Ständen und Bäumen (in Städten bis 1/2, draußen bis 1/1, wie die Weltkarte).
// Gezeichnet wird von der vorhandenen Globuskarte (gk/) im eigenen Rahmen komitee/globus.html; hier liegen nur Ablauf und Bedienung. Immer höchstens ein Globus zur selben Zeit, beim Schließen ist alles frei.
// · da() → geht er auf diesem Gerät (WebGL2, mehr als 2 GB, Welt bekannt)? · tafel(el, d, {t, zeig, ersatz()}) → {ziel, dauer, halt, art}, wie L4KOTAFEL.zeige. Klappt etwas nicht, zeichnet ersatz() die flache Karte aus KO5
// · seite({orte, wege, zeig, titel, zu()}) = Globus allein als ganze Seite (der Globus im Saal) → {schliesse(), lage()} · welt(fn) = Welt aus anderer Quelle (Prüfseite), sonst AT3SPIEL.karte().gkWelt()
// Ein Ort darf außer k (Erdzelle) auch x und y (Felder der Welt) nennen, dann steht die Nadel genau dort. Notausschalter ?ko12=0: Vorträge zeigen die flache Karte, der Globus im Saal fehlt.
(function(){'use strict';
var AUS=/[?&]ko12=0(?![0-9])/.test(location.search),S=document.currentScript&&document.currentScript.src||'',BASIS=S.replace(/[^/?#]*([?#].*)?$/,''),Q=(S.match(/[?&]v=[^&#]+/)||[''])[0].replace(/^&/,'?'),QUELLE=null,JETZT=null,NAH=7,GANZ=9;
var TEXT={'ko.g.laden':'Dusting off the globe\u2026','ko.g.nah':'Look closer','ko.g.zu':'\u2039 Back','ko.g.alle':'All','ko.g.welt':'World','ko.g.titel':'The Globe','ko.g.hilfe':'Drag to turn, pinch to zoom.','ko.g.aus':'The globe is stuck. Quintus blames the world.','ko.g.ludus':'Your ludus','ko.g.nordpol':'North Pole'};
function el(t,k,s){var e=document.createElement(t);if(k)e.className=k;if(s!=null)e.textContent=s;return e}
function ruhig(){try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}}
function quelle(){try{if(QUELLE)return QUELLE();var K=window.AT3SPIEL&&AT3SPIEL.karte&&AT3SPIEL.karte();return K&&K.gkWelt?K.gkWelt():null}catch(e){return null}}
var gl=null;function grafik(){if(gl==null)try{var c=document.createElement('canvas'),g=c.getContext('webgl2');gl=!!g;var x=g&&g.getExtension('WEBGL_lose_context');if(x)x.loseContext()}catch(e){gl=false}return gl}
function da(){return !AUS&&!(navigator.deviceMemory<=2)&&!!quelle()&&grafik()}
// Ein Globus im Element: lädt den Rahmen, ruft bereit(kog) oder fehl()
function rahmen(kasten,o,bereit,fehl){if(JETZT)JETZT();var f=el('iframe','ko-g-rahmen'),tot=false,q=quelle(),K=null;f.title='Globe';f.setAttribute('scrolling','no');
 function aus(){if(tot)return;tot=true;if(JETZT===aus)JETZT=null;clearTimeout(frist);try{if(K)K.aus()}catch(e){}f.remove()}JETZT=aus;
 function kaputt(e){if(tot)return;if(e&&window.console)console.warn('KO12:',e.message||e);aus();fehl()}var frist=setTimeout(function(){kaputt('zu langsam')},30000);
 f.onload=function(){if(tot)return;K=f.contentWindow&&f.contentWindow.KOG;if(!K){kaputt('globus.html');return}K.start({seed:q.seed,erde:q.erde,welt:q.welt,ludus:q.ludus,objekte:q.objekte||function(){var A=window.AT3SPIEL,d=A&&A.geladen&&A.geladen();return d&&d.objekte||null},orte:o.orte,wege:o.wege,zeig:o.zeig,still:ruhig(),beiOrt:o.beiOrt,ausfall:kaputt,frist:28000}).then(function(){if(tot)return;clearTimeout(frist);f.classList.add('da');bereit(K)},kaputt)};
 f.src=BASIS+'globus.html'+(Q?Q+'&':'?')+'gk=0';kasten.appendChild(f);return aus}
function orteVon(d,t){return(d.orte||[]).slice(0,8).map(function(o){var ok=typeof o.k==='number'&&o.k===Math.floor(o.k)&&o.k>=0&&o.k<180000;return ok?{k:o.k,name:t(o.name),fest:isFinite(o.x)&&isFinite(o.y)&&o.x!=null&&o.y!=null?[o.x/1024,o.y/1024]:null}:null})}
// Bedienung über dem Globus, wenn er groß ist: Kopf, Orte als Knöpfe, + und −
function leiste(o,t){var k=el('div','ko-g-leiste'),kopf=el('div','ko-kopf'),bz=el('button','ko-k',t('ko.g.zu')),z=el('div','ko-g-zoom'),fu=el('div','ko-g-orte'),satz=el('p','ko-g-satz'),B=[];kopf.appendChild(bz);kopf.appendChild(el('h1',null,o.titel));k.appendChild(kopf);bz.onclick=o.zu;
 [['+',1,'Zoom in'],['\u2212',-1,'Zoom out']].forEach(function(a){var b=el('button','ko-k schmal',a[0]);b.setAttribute('aria-label',a[2]);b.onclick=function(){o.zoom(a[1])};z.appendChild(b)});k.appendChild(z);
 if(o.satz){satz.textContent=o.satz;fu.appendChild(satz)}var r=el('div','ko-g-reihe');fu.appendChild(r);function knopf(s,f,an){var b=el('button','ko-k',s);b.onclick=function(){f()};if(an!=null){b.setAttribute('aria-pressed','false');B[an]=b}r.appendChild(b)}
 knopf(t('ko.g.welt'),o.welt);if(o.orte.filter(Boolean).length>1)knopf(t('ko.g.alle'),o.alle);o.orte.forEach(function(q,i){if(q)knopf(q.name,function(){o.ort(i)},i)});k.appendChild(fu);
 return{el:k,an:function(i){B.forEach(function(b,j){if(b)b.setAttribute('aria-pressed',j===i?'true':'false')});if(B[i]&&B[i].scrollIntoView)B[i].scrollIntoView({block:'nearest',inline:'center'})}}}
// Ein Ort angetippt: erst über die Stadt, beim zweiten Mal bis zwischen die Häuser
function hin(K,j){var l=K.lage();if(l.zeigt===j&&l.nah==null&&l.stufe>=GANZ-1){K.nah(j,1).catch(function(){});return}K.ort(j,GANZ-1)}
function texter(t){return function(k,p){var s=t&&t(k,p);return s==null||s===k?TEXT[k]!=null?TEXT[k]:s==null?k:s:s}}
// Die Liste für den Rahmen hat keine Lücken; i ist die Nummer im Vortrag, N[i] die im Rahmen
function dicht(O,W){var N=[],L=[];O.forEach(function(q,i){if(q){N[i]=L.length;L.push(q)}});return{N:N,L:L,W:(W||[]).filter(function(w){return N[w[0]]!=null&&N[w[1]]!=null&&w[0]!==w[1]}).map(function(w){return[N[w[0]],N[w[1]]]})}}
function tafel(platz,d,opt){var t=texter(opt.t),O=orteVon(d,t),D=dicht(O,d.wege),zeig=Math.max(0,Math.min(O.length-1,opt.zeig|0)),uhren=[],aus=null,tot=false,K=null,gross=false,L=null,ers=null;if(!D.L.length)return null;if(!O[zeig])zeig=null;
 platz.textContent='';var ko=el('div','ko-globus'),h=el('b','ko-g-titel',t(d.titel)),feld=el('div','ko-g-feld'),warte=el('span','ko-g-warte',t('ko.g.laden'));feld.appendChild(warte);ko.appendChild(h);ko.appendChild(feld);platz.appendChild(ko);
 var raum=platz.parentNode,nah=el('button','ko-g-nah');nah.appendChild(el('span',null,t('ko.g.nah')));nah.hidden=true;nah.style.left=platz.offsetLeft+'px';nah.style.top=platz.offsetTop+'px';nah.style.width=platz.offsetWidth+'px';nah.style.height=platz.offsetHeight+'px';raum.appendChild(nah);
 function spaeter(f,ms){uhren.push(setTimeout(function(){if(!tot&&K&&!gross)f()},ms))}function still(){uhren.forEach(clearTimeout);uhren=[]}
 function ort(i,st,ms){if(O[i])K.ort(D.N[i],st,ms)}
 // Ablauf: Kugel, alle Orte, der gezeigte Ort in zwei Schritten bis an die Häuser
 function ablauf(){if(ruhig()){if(zeig!=null)ort(zeig,NAH);else K.alle();return}spaeter(function(){K.alle(1500)},900);if(zeig!=null){spaeter(function(){ort(zeig,4,1700)},D.L.length>1?4300:2600);spaeter(function(){ort(zeig,NAH,1900)},D.L.length>1?6700:4900);spaeter(function(){dicht2()},D.L.length>1?9300:7500)}}
 // Letztes Stück: die Häuser selbst bei 1/4. Geräte mit wenig Speicher bleiben beim Globus
 function dicht2(){if(navigator.deviceMemory<4)return;ort(zeig,GANZ,900);spaeter(function(){K.nah(D.N[zeig],2).catch(function(){})},950)}
 function taste(e){if(e.key==='Escape'&&gross){e.stopPropagation();klein()}}
 function klein(){if(!gross)return;gross=false;removeEventListener('keydown',taste,true);platz.classList.remove('gross');if(L)L.el.remove();L=null;nah.hidden=false;setTimeout(function(){if(!tot&&K&&zeig!=null){ort(zeig,NAH,900);if(!ruhig())spaeter(dicht2,2600)}},120)}
 nah.onclick=function(ev){ev.stopPropagation();if(!K||gross)return;gross=true;still();nah.hidden=true;platz.classList.add('gross');addEventListener('keydown',taste,true);
  L=leiste({titel:t(d.titel),orte:O,zu:klein,zoom:function(n){K.zoom(n)},welt:function(){L.an(-1);K.welt()},alle:function(){L.an(-1);K.alle()},ort:function(i){hin(K,D.N[i]);L.an(i)}},t);platz.appendChild(L.el);if(zeig!=null)L.an(zeig);setTimeout(function(){if(!tot&&K&&gross&&zeig!=null)ort(zeig,GANZ-1,1400)},150)};
 aus=rahmen(feld,{orte:D.L,wege:D.W,zeig:zeig==null?null:D.N[zeig],beiOrt:function(j){if(!gross)return;var i=D.N.indexOf(j);L.an(i);hin(K,j)}},function(k){K=k;warte.remove();nah.hidden=false;ablauf()},function(){if(tot)return;klein();still();K=null;nah.remove();platz.textContent='';if(opt.ersatz)ers=opt.ersatz()});
 return{ziel:zeig==null?null:[platz.clientWidth/2-14||98,24+((platz.clientHeight||204)-24)/2+6,0],dauer:0,art:'karte',globus:true,lage:function(){return K?Object.assign({gross:gross},K.lage()):null},halt:function(){if(tot)return;tot=true;still();removeEventListener('keydown',taste,true);platz.classList.remove('gross');nah.remove();if(aus)aus();if(ers&&ers.halt)ers.halt();if(platz.contains(ko))platz.textContent=''}}}
function seite(opt){opt=opt||{};var t=texter(opt.t),O=orteVon({orte:opt.orte},t),D=dicht(O,opt.wege),ko=el('div','ko ko-globusseite'),feld=el('div','ko-g-feld'),warte=el('span','ko-g-warte',t('ko.g.laden')),K=null,zuDa=false,aus=null;feld.appendChild(warte);ko.appendChild(feld);
 function zu(){if(zuDa)return;zuDa=true;removeEventListener('keydown',taste,true);if(aus)aus();ko.remove();if(opt.zu)opt.zu()}function taste(e){if(e.key==='Escape'){e.stopPropagation();zu()}}addEventListener('keydown',taste,true);
 var LO={titel:opt.titel||t('ko.g.titel'),satz:opt.satz||'',orte:O,zu:zu,zoom:function(n){if(K)K.zoom(n)},welt:function(){if(K){L.an(-1);K.welt()}},alle:function(){if(K){L.an(-1);K.alle()}},ort:function(i){if(K){L.an(i);hin(K,D.N[i])}}},L=leiste(LO,t);ko.appendChild(L.el);document.body.appendChild(ko);
 // Ohne eigene Orte: dein Ludus und die nächsten großen Städte
 function staedte(){O=K.staedte(6).map(function(q){q.name=q.ludus?t('ko.g.ludus'):q.name;return q});D=dicht(O,[]);K.setze(O);var alt=L.el;L=leiste(Object.assign({},LO,{orte:O}),t);alt.replaceWith(L.el)}
 aus=rahmen(feld,{orte:D.L,wege:D.W,zeig:null,beiOrt:function(j){var i=D.N.indexOf(j);L.an(i);hin(K,j)}},function(k){K=k;warte.remove();if(!D.L.length)staedte()},function(){if(!zuDa)warte.textContent=t('ko.g.aus');if(!warte.parentNode)feld.appendChild(warte)});
 return{schliesse:zu,lage:function(){return K?K.lage():null}}}
self.L4KOGLOBUS={da:da,tafel:tafel,seite:seite,welt:function(f){QUELLE=f},quelle:quelle,TEXT:TEXT,offen:function(){return !!JETZT}}})();
