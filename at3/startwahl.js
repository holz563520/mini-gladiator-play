// WAS DIE DATEI TUT: Startplatz-Wahl von Arena Theory 3.0 (Schritt G4c, seit G4d in der echten Kartenansicht). Nach „New world“ (oder bei einem Spielstand ohne
// Kameraort) beginnt die Karte beim ganzen Globus; man zoomt frei mit zwei Fingern (oder − / +) vom Globus über alle Fernstufen bis zur Stufe 1× und zurück, wischt,
// dreht den Globus. Antippen setzt das Kreuz (auf jeder Stufe, auch auf dem Globus): der Bildkern sucht im echten Kartenstück das nächste trockene Feld, die Auskunft
// nennt Biom und den nächsten Ort mit Namen. N3: Biom mit Spruch, Klimazone wenn anders als das Biom, die 5 nächsten Orte mit Art, Entfernung, Richtung und Anschluss. „Surprise me“ wählt einen zufälligen Platz an Land (Zahl aus crypto, kein Spielzufall) und schaut dorthin.
// „Start here“ gibt {x, y} zurück; Speichern macht spiel.js. Unten nur eine schmale Leiste (Rattenpergament), die Karte bleibt frei.
// Kerne: alles Rechnen im Bildkern (weltkarte.frage → bildkern.js → startplatz.js); hier nur Text und Knöpfe, das Kreuz malt die Karte (weltkarte.marke).
// GK43 (nur auf der neuen Weltkarte; aus mit ?gk43=0 oder ?gk=0): großes Kreuz auf jeder Stufe, der Globus steht frei über der Leiste, Antippen setzt immer das Kreuz (Städte, Posten und Arenen öffnen
// solange nichts), „Let the vultures pick“ (früher „Surprise me“) dreht die Kugel hin, bei 1/16 ist Schluss (die alte Karte mit den Feldern, 1/8 und näher, gibt es in der Wahl nicht), die Auskunft nennt den künftigen Landesherrn (k.reichdaten, GK46).
// Texte sprache/gk-wahl-en.json. Kosten: je Bild eine Umrechnung für das Kreuz, sonst nur beim Antippen. Ohne ?gk=1 ist alles wie vorher und die Textdatei wird nicht geladen.
// AP10 (24.12.2026): eine Zeile „so viele Arenen in einer Tagesreise“ (Frage „arena“, was „zahl“, arenakarte.js), erst nach der Auskunft, nur die letzte Anfrage zählt. Aus mit ?ap10=0, ?ap5=0, ?ap=0.
// W1c Runde Welt: Platz und Kreuz laufen über die Naht; Eis: Absage. Englisch (Regel 10). Wiederverwendet: Platzsuche und Texte aus G4c, Karte und Globus aus G4a/G4d.
(function(){
'use strict';
var SRC=(document.currentScript&&document.currentScript.src)||'startwahl.js', ORT=location.search||'', AP10=!/[?&]ap(5|10)?=0(&|$)/.test(ORT), GK43=(/[?&]gk=1(?![0-9])/.test(ORT)||!(/[?&]gk=0(?![0-9])/.test(ORT)||navigator.webdriver))&&!/[?&]gk43=0\b/.test(ORT);
function zahl(){try{return crypto.getRandomValues(new Uint32Array(1))[0]}catch(e){return(Math.random()*4294967296)>>>0}}

// o = {t, karte, name}. Ergebnis: Promise {x, y, bio, ort}
function zeigen(o){var T=o.t, K=o.karte;
 return new Promise(function(fertig){
  var el=document.createElement('div');el.id='at3Wahl';el.setAttribute('role','region');document.body.appendChild(el);
  el.innerHTML='<div class="papier w-leiste"><b>'+T('wahl.titel')+'</b> <span class="leise" id="wUnter"></span><p class="leise w-laedt" id="wLaedt"></p>'+
   '<p id="wInfo" class="w-info" aria-live="polite"></p><div class="w-knoepfe"><button class="knopf" id="wLos" disabled></button><button class="knopf klein weg" id="wZufall"></button></div></div>';
  var $=function(id){return el.querySelector('#'+id)};
  $('wUnter').textContent=T('wahl.unterErde');$('wLos').textContent=T('wahl.los');$('wZufall').textContent=T('wahl.zufall');
  var wahl=null, beschaeftigt=false, nr=0, bereit=false, N=GK43?neueKarte(el,K,T,function(){return wahl}):null;
  window.AT3WAHL={wahl:function(){return wahl},tippe:platzHolen,neu:N,stufe:function(){var k=K.kamera();return k.globus?-1:k.lod}};
  function laedt(x){$('wLaedt').textContent=x||'';$('wLaedt').hidden=!x}
  function info(x,schlecht){var e=$('wInfo');e.textContent=x;e.className='w-info'+(schlecht?' schlecht':'')}
  // N3: Biom mit Spruch, Klimazone (nur wenn sie vom Biom abweicht), bis zu 5 Orte mit Art, Entfernung, Richtung und Anschluss. Nur Text, alles gerechnet im Bildkern.
  function zeile(tag,cls,text){var z=document.createElement(tag);if(cls)z.className=cls;z.textContent=text;return z}
  function ortText(q){return T('wahl.ort',{n:q.name,a:T('wahl.art.'+q.art),d:q.weit,r:T('wahl.ri.'+(q.ri|0)),w:T('wahl.netz.'+(q.netz|0))})}
  function platzZeigen(p){var e=$('wInfo'),b=T('welt.bio.'+p.bio),os=p.orte||(p.ort?[p.ort]:[]);e.textContent='';e.className='w-info';
   e.appendChild(zeile('p','w-bio',T('wahl.biom',{b:b,s:T('wahl.spruch.'+p.bio)})));
   if(p.zoneAnders)e.appendChild(zeile('p','leise',T('wahl.zone',{z:T('wahl.zone.'+p.zone)})));
   if(N)N.herr(e,p);
   if(!os.length)e.appendChild(zeile('p','leise',T('wahl.keinOrt')));
   else{var ul=document.createElement('ul');ul.className='w-orte';os.forEach(function(q){ul.appendChild(zeile('li','',ortText(q)))});if(N)N.orte(e,ul,ortText(os[0]),os.length);else e.appendChild(ul)}
   if(AP10)arenen(e,p);
   if(p.weit>48)e.appendChild(zeile('p','leise',T('wahl.verschoben')))}
  function arenen(e,p){var z=zeile('p','w-arenen','\u00a0');e.appendChild(z);
   K.frage('arena',{was:'zahl',x:p.x,y:p.y}).then(function(a){var q=a&&a.arena;if(!z.isConnected)return;if(!q){z.remove();return}
    z.textContent=T(q.n>1?'wahl.arenen':q.n?'wahl.arenen.1':'wahl.arenen.0',{n:q.n})+(q.n&&q.stufen.length?' '+T(q.stufen.length===5?'wahl.arenen.alle':'wahl.arenen.teil',{s:q.stufen.length}):'')},function(){z.remove()})}
  function platzNehmen(p,schauen){if(!p||!p.ok){wahl=null;K.marke(null);info(T(p&&p.eis?'wahl.eis':'wahl.nass'),true);$('wLos').disabled=true;if(N)N.neu();return}
   wahl=p;K.marke(p.x,p.y);platzZeigen(p);if(schauen&&!(N&&N.zurWelt(p)))K.zeigeAuf(p.x+.5,p.y+.5);$('wLos').disabled=false;if(N)N.neu()}
  // Antippen der Karte (x, y = Feld der Welt): nur die letzte Anfrage zählt
  function platzHolen(x,y){var n=++nr;beschaeftigt=true;info(T('wahl.sucht'));
   return K.frage('platz',{x:x,y:y}).then(function(a){if(n!==nr)return;beschaeftigt=false;if(a.fehlt){info(T('wahl.fehlt'),true);return}platzNehmen(a.platz,false)})}
  laedt(T('wahl.malt'));
  K.wahlStart(platzHolen,function(){bereit=true;if(!N)laedt('')});
  if(N)N.start(platzHolen,function(){return bereit},function(){laedt('')});
  $('wZufall').onclick=function(){var n=++nr;beschaeftigt=true;info(T('wahl.sucht'));
   K.frage('zufall',{r1:zahl(),r2:zahl()}).then(function(a){if(n!==nr)return;beschaeftigt=false;var p=a.platz;if(a.fehlt||!p||!p.ok){info(T('wahl.keinLand'),true);return}platzNehmen(p,true)})};
  $('wLos').onclick=function(){if(!wahl)return;var w=wahl;delete window.AT3WAHL;if(N)N.ende();K.wahlEnde();el.remove();fertig({x:w.x,y:w.y,bio:w.bio,ort:w.ort?w.ort.name:''})}})}

// ── GK43: alles, was nur auf der neuen Weltkarte dazukommt ──
// K.gk() → Anschluss (gk/anschluss.js): sicht = GK zeigt die Karte (Globus bis 1/16), sonst zeichnet weltkarte.js (1/8 und näher). Fällt die Grafik aus, ist K.gk() null und die alte Wahl läuft weiter.
function neueKarte(el,K,T,wahl){
 var F=1024, W=null, tot=false, offen=false, nadel=document.createElement('canvas'), herrPlatz=null, herrDa=false, gemeldet=null, leiste=null, stil=document.createElement('style');
 var cv=document.getElementById('weltCv'), $=function(id){return el.querySelector('#'+id)}, $e=function(id){return document.getElementById(id)};
 function gk(){var G=K.gk&&K.gk();return G&&G.da?G:null}
 function text(k,w){return String(W&&W[k]||'').replace(/\{(\w+)\}/g,function(_,a){return w&&w[a]!=null?w[a]:''})}
 el.classList.add('gk43');
 stil.textContent='#at3Wahl.gk43 .w-leiste{width:min(600px,100%);font-size:16px}#at3Wahl.gk43 .w-info{min-height:0}#at3Wahl.gk43 .w-info p{margin:0 0 4px}#at3Wahl.gk43 .w-orte{font-size:16px;max-height:6.6em}#at3Wahl.gk43 .knopf{min-height:48px;font-size:18px;flex:1 1 auto}'+
  '#at3Wahl.gk43 .w-herr{display:flex;gap:10px;align-items:center;margin:6px 0;padding:6px 8px;border:2px solid var(--rand)}#at3Wahl.gk43 .w-herr[hidden]{display:none}#at3Wahl.gk43 .w-herr canvas{flex:none;width:36px;height:42px;image-rendering:pixelated}#at3Wahl.gk43 .w-herr div{min-width:0}#at3Wahl.gk43 .w-herr b{display:block;font-size:18px;font-weight:400}#at3Wahl.gk43 .w-herr p{margin:0}'+
  '#at3Wahl.gk43 summary{min-height:44px;display:flex;align-items:center;cursor:pointer;text-decoration:underline;text-underline-offset:3px}#at3Wahl.gk43 .gewaehlt #wUnter,#at3Wahl.gk43 .gewaehlt .w-titel{display:none}'+
  '#wNadel{position:fixed;left:0;top:0;width:58px;height:58px;margin:-29px 0 0 -29px;z-index:3;pointer-events:none;image-rendering:pixelated;visibility:hidden}@media(prefers-reduced-motion:no-preference){#wNadel.neu{animation:wNadel .36s steps(5)}}@keyframes wNadel{from{scale:2.4;opacity:.3}}';
 document.head.appendChild(stil);el.querySelector('.w-leiste>b').className='w-titel';
 // Kreuz: vier Arme um eine freie Mitte, damit der Platz selbst zu sehen bleibt. 29 × 29 Punkte, doppelt so groß gezeigt
 nadel.id='wNadel';nadel.width=nadel.height=29;nadel.setAttribute('aria-hidden','true');document.body.appendChild(nadel);
 (function(g){[['#1e120a',1],['#f3e3b9',0]].forEach(function(f){var r=f[1];g.fillStyle=f[0];[[13,2],[13,19]].forEach(function(p){g.fillRect(p[0]-r,p[1]-r,3+2*r,8+2*r);g.fillRect(p[1]-r,p[0]-r,8+2*r,3+2*r)})});
  g.fillStyle='#c22a1e';[[14,3],[14,20]].forEach(function(p){g.fillRect(p[0],p[1],1,6);g.fillRect(p[1],p[0],6,1)});g.fillStyle='#1e120a';g.fillRect(13,13,3,3);g.fillStyle='#c22a1e';g.fillRect(14,14,1,1)})(nadel.getContext('2d'));

 // Wo liegt der Platz im Bild?
 function imBild(p){var G=gk();if(!G||!G.sicht)return null;var q=document.getElementById('gkWelt').getBoundingClientRect(),a=G.k.lage.auf(p.x+.5,p.y+.5);return a.sichtbar?[q.left+a.x,q.top+a.y]:null}

 // Antippen: vor allen anderen (Städte, Posten 110, Besitz 110, Himmel), sonst öffnet der Tipp eine Karte statt das Kreuz zu setzen. Neben der Kugel: nichts
 var setzen=null;function tipp(k,px,py,w){if(tot||!w)return !tot;setzen(Math.floor(w[0]*F),Math.floor(w[1]*F));return true}
 // Der Globus rückt in den freien Teil über der Leiste; auf der Karte bleibt die Mitte, wo sie ist, sonst passte 1/16 nicht auf 1/8
 // Im Flug zählt das Ziel, damit die Mitte beim Ankommen schon stimmt
 var zuGlobus=false, flugZ=0;
 function rand(){var G=gk();if(!G)return[0,0];var e=G.k.bedienung.ziel();return (zuGlobus?0:e?e.z:G.k.lage.k.z)<G.k.lage.rast[0]*.8?[0,hoehe()]:[0,0]}
 // Mit dem Knopf − auf den Globus geflogen: Die Größe galt noch für das ganze Bild, darum am Ende auf den freien Teil nachstellen (nur nach einem Flug, nie nach dem Spreizen)
 function nachstellen(G){var L=G.k.lage,e=G.k.bedienung.ziel();if(e){flugZ=e.z;return}if(!flugZ)return;var z=flugZ,voll=Math.min(G.k.B,G.k.H*.86)/2/L.RAD*.86,soll=L.zGlobus();flugZ=0;
  if(G.sicht&&Math.abs(z/voll-1)<.01&&Math.abs(L.k.z/z-1)<.001&&Math.abs(z/soll-1)>.02)G.k.bedienung.fliege(L.k.x,L.k.y,soll,260)}
 // Größte Höhe seit dem letzten Aufklappen: So wandert der Globus nicht bei jedem Tipp, nur weil ein Ort mehr oder weniger dasteht
 var leisteH=0;function hoehe(){return leisteH=Math.max(leisteH,el.firstChild.offsetHeight+6)}
 function anmelden(G){if(gemeldet!==G){gemeldet=G;window.GK.tipp('startwahl',1000,tipp);leiste=G.k.leiste&&!G.k.leiste.rand?G.k.leiste:null;if(leiste)leiste.rand=rand;var L=G.k.lage;zMaxAlt=[L,L.zMax];L.zMax=function(){return L.rast[8]*1.1};G.k.neu=true}}
 function abmelden(){var L=window.GK&&window.GK.tipps,i=L?L.findIndex(function(q){return q.art==='startwahl'}):-1;if(i>=0)L.splice(i,1);if(leiste&&leiste.rand===rand)delete leiste.rand;if(zMaxAlt)zMaxAlt[0].zMax=zMaxAlt[1];if(gemeldet){gemeldet.k.gewaehlt=false;gemeldet.k.neu=true}}

 // Zufallsplatz: Die Kugel dreht sich hin, von jeder Stufe aus
 function zurWelt(p){var G=gk();if(!G||!G.sicht)return false;zuGlobus=true;G.k.lage.raum();G.api.zeigeAuf(p.x+.5,p.y+.5,0,1500);zuGlobus=false;return true}

 // Zoomgrenze 1/16 (Thomas, 22.12.2026). Spreizen und Tastfeld hält zMax auf, Rad, Doppeltipp und + werden am Anschlag geschluckt, bevor anschluss.js in die alte Karte wechselt
 var zMaxAlt=null, GRENZE=4;
 function amEnde(){var G=gk();return !!(G&&G.sicht&&!K.kamera().globus&&G.k.lage.k.z>=G.k.lage.rast[8]*.97)}
 function halt(e){var plus=e.type==='click';if(plus?!(e.target.closest&&e.target.closest('#zoomRein')):!(e.target.closest&&e.target.closest('#gkWelt')))return;if(e.type==='wheel'&&e.deltaY>=0)return;
  var k=K.kamera();if(plus?gk()&&!k.globus&&k.lod<=GRENZE:amEnde()){e.stopPropagation();e.preventDefault()}}
 ['click','wheel','dblclick'].forEach(function(a){window.addEventListener(a,halt,{capture:true,passive:false})});

 // Landesherr: die unterste Einheit der Zelltafel. Die Tafel reicht drei Zellen ins Wasser, darum hat auch der schmalste Strand einen Herrn
 function herrText(b,p){var G=gk(),R=G&&G.k.reichdaten;b.textContent='';
  herrDa=!!(R&&R.da()&&W);b.hidden=!herrDa&&!(G&&W&&!G.k.o.ohneReiche);if(!herrDa){b.appendChild(document.createElement('div')).textContent=text('loading');return}
  var u=R.zelltafel()[((p.y>>10)*600+(p.x>>10))*4+3]-1,e=u>=0?R.einheit(u):null,box=document.createElement('div'),s=function(t,x,c){var q=document.createElement(t);q.textContent=x;if(c)q.className=c;box.appendChild(q)};
  if(!e){s('b',text('nobody'));s('p',text('nobodySub'),'leise');b.appendChild(box);return}
  try{var w=e.wappen();if(w){var c=document.createElement('canvas');c.width=w.width;c.height=w.height;c.getContext('2d').drawImage(w,0,0);b.appendChild(c)}}catch(x){}
  var o=e.ober>=0?R.einheit(e.ober):null,D=R.worte();s('b',text('landlord',{name:e.herr.name}));s('p',text('holds',{titel:e.herr.titel.charAt(0).toUpperCase()+e.herr.titel.slice(1),land:e.name}));
  s('p',(o?text('answers',{name:o.herr.name,land:o.name}):text('answersNone'))+' '+(D.arena[e.herr.arena]||''),'leise');b.appendChild(box)}

 function bild(){if(tot)return;requestAnimationFrame(bild);var G=gk(),p=wahl();if(G){anmelden(G);nachstellen(G)}
  if(window.AT3VB&&window.AT3VB.blatt&&document.documentElement.classList.contains('vbBlatt'))window.AT3VB.blatt(false);      // Randlos: Der Zoomtext unter der Karte klappte sonst auf und verdeckte − und +
  if(G&&G.k.gewaehlt!==!!p){G.k.gewaehlt=!!p;G.k.neu=true}      // Wolken weichen, sobald ein Platz gewählt ist
  if(herrPlatz&&!herrDa&&W&&G&&G.k.reichdaten.da()&&herrPlatz.b.isConnected)herrText(herrPlatz.b,herrPlatz.p);
  if(G){var kam=K.kamera(),b=$e('zoomRein'),zu=!kam.globus&&kam.lod<=GRENZE;if(!kam.globus&&kam.lod<GRENZE)K.geh(kam.x,kam.y,GRENZE);if(b&&b.disabled!==zu)b.disabled=zu}
  var q=p&&imBild(p);if(q){nadel.style.transform='translate('+Math.round(q[0])+'px,'+Math.round(q[1])+'px)';nadel.style.visibility='visible'}else nadel.style.visibility='hidden'}

 return{zurWelt:zurWelt,imBild:function(){var p=wahl();return p&&imBild(p)},
  start:function(platzHolen,bereit,fertig){var t0=performance.now();setzen=platzHolen;requestAnimationFrame(bild);
   fetch(SRC.replace(/startwahl\.js/,'sprache/gk-wahl-en.json')).then(function(r){return r.json()}).then(function(j){W=j;if(tot)return;$('wUnter').textContent=text('hint');if(herrPlatz&&herrPlatz.b.isConnected)herrText(herrPlatz.b,herrPlatz.p)}).catch(function(e){console.warn('GK43:',e.message)});
   (function f(){if(tot)return;if(bereit()&&(gk()||performance.now()-t0>15000))fertig();else setTimeout(f,100)})()},
  neu:function(){var p=wahl();el.firstChild.classList.toggle('gewaehlt',!!p);if(!p){herrPlatz=null;return}nadel.classList.remove('neu');void nadel.offsetWidth;nadel.classList.add('neu')},
  herr:function(e,p){var b=document.createElement('div');b.className='w-herr';e.appendChild(b);herrPlatz={b:b,p:p};herrText(b,p)},
  orte:function(e,ul,erster,n){if(!W){e.appendChild(ul);return}var d=document.createElement('details'),s=document.createElement('summary');s.textContent=text('nearest',{ort:erster})+(n>1?text('more',{n:n-1}):'');if(n<2){var q=document.createElement('p');q.textContent=s.textContent;e.appendChild(q);return}
   ul.firstChild.remove();d.open=offen;d.ontoggle=function(){if(offen===d.open)return;offen=d.open;leisteH=0};d.append(s,ul);e.appendChild(d)},
  ende:function(){tot=true;abmelden();['click','wheel','dblclick'].forEach(function(a){window.removeEventListener(a,halt,{capture:true})});var b=$e('zoomRein');if(b)b.disabled=false;nadel.remove();stil.remove()}}}

window.AT3STARTWAHL={zeigen:zeigen};
})();
