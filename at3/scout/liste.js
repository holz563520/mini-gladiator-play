// WAS DIE DATEI TUT: TS9 (TALENTSCOUT_FAHRPLAN.md): „Do all of it“, Fabians Liste mit einem Ja. AT3SCOUTUI.liste = die Seite, AT3SCOUTUI.umsetzer = der Ablauf dahinter (fragen, abwählen, schicken, warten, Undo). Braucht scout/kader.js; eingebunden von ludus/scout.js.
// · Alles ist vorgewählt außer Käufen. Eingriffe stehen nie auf der Liste (die haben eine eigene Rückfrage, TS10). Jede Zeile, die nicht geht, nennt ihren Grund; ein Schloss des Spielers führt beim Antippen an seine Stelle.
// · Gerechnet, geprüft und ausgeführt wird im Weltkern (scouttun.js): Vorschau kern().scoutTun({was:'liste'}), Ja mit dem Befehl tsTun, Ergebnis aus {was:'stand'}.erg. Diese Seite glaubt nichts selbst und ändert nichts selbst.
// · Drei Abschnitte: Now (läuft sofort) · Later, by itself (Bett, Reise, Quintus: kommt von selbst) · I leave this alone (Schloss, schon vorgemerkt). Danach Käufe mit Name und Preis, nie vorgewählt.
// · Nach dem Ja steht dieselbe Liste mit dem Ergebnis je Zeile da, dazu acht Sekunden Undo in einer Leiste, die auch auf den anderen Seiten Fabians stehen bleibt. Käufe bleiben.
//  AT3SCOUTUI.liste(el, D, o) → {weg(), fuss()}; D = {stand:'wahl'|'laeuft'|'fertig', fuer: Mann oder 0, name, leute:[{m, Z:[Zeile]}], kauf:[{i, name, g, preis}], preis, gold, ab:{}, an:{}, satz, rest}; Zeile wie in scouttun.js, dazu k (Schlüssel), steht 1 = wartet schon, erg nach dem Ja.
//  AT3SCOUTUI.umsetzer(h) → {auf(id, gilt() = noch gewollt), frisch(), da(), pid(), dazu(m), zahl() = [machbar, bleibt liegen], ab(e), zu(), wieder()}; h = {kern, glad, blick, opt, setze, rolle, zeile, wach, leiste, da, heim}, siehe ludus/scout.js.
// Kosten: nichts je Bild, geschlossen nichts. Eine Vorschau für 30 Männer 9 ms im Weltkern (Node). Höchstens 40 Zeilen je Ja (Grenze des Befehls), der Rest bleibt als „more“ stehen. Nichts im Spielstand. Notausschalter ?ts9=0.
(function(root){
'use strict';
var U=root.AT3SCOUTUI,H=U._,el=H.el,dazu=H.dazu,satz=H.satz,ORD={klasse:0,waffe:1,training:2,zeichen:3,kauf:4},MAX=40,UNDO_S=8,TAGE=10,ZIEL=30;
var BILD={locked:'zu',goal:'goal',bed:'bed',away:'away',later:'uhr',steht:'uhr'},STELLE={klasse:'klasse',waffe:'gear',training:'training',zeichen:'talent'};
function key(r){return r.id+'|'+r.art+'|'+JSON.stringify(r.nach)}
function kann(z){return !z.steht&&(z.geht||z.wartet)}
function gewaehlt(D,z){return kann(z)&&!D.ab[z.k]}

// ── Werte in Worten ──
function wert(o,art,v){if(art==='klasse')return H.klasse(o,v);if(art==='waffe')return H.waffe(o,v);if(art==='zeichen')return v?satz(o,'zeichen.'+v):satz(o,'wert.keins');if(art==='lieb')return satz(o,'wert.ja');
 return v&&v.length?v.map(function(b){var k='bereich.'+b;return o.T[k]||b}).join(', '):satz(o,'wert.auto')}
// Der Grund, immer mit dem Tag, wenn es einen gibt. bis ohne festes Ende setzt der Umsetzer auf heute + Höchstzeit
function grund(o,D,z,r){var g=z.steht?'steht':r||z.grund,offen=z.bis==null||z.bis===D.tag+(g==='goal'?ZIEL:TAGE),k='grund.'+g;
 if(g==='locked'){if(D.gesagt)k+='2';D.gesagt=1}else if(offen&&(g==='goal'||g==='bed'||g==='later'))k+='offen';if(o.T[k]==null)k='grund.failed';return satz(o,k,{tag:z.bis})}

// ══════ Die Seite ══════
function liste(z,D,o){var fertig=D.stand==='fertig',alle=[],n=0;D.leute.forEach(function(e){e.Z.forEach(function(x){alle.push(x);if(kann(x))n++})});D.gesagt=0;
 var P=H.seite(z,o,fertig?satz(o,alle.some(function(x){return x.erg==='ok'})||D.kauf.length?'fertig.titel':'fertig.vermerkt'):D.fuer?satz(o,'liste.mann',{n:H.vor(D.name)}):satz(o,'liste.titel'),fertig||!n?'':n===1?satz(o,'liste.eins'):satz(o,'liste.zahl',{n:n})),R=P.rolle,box=el('div','ts-tun'),gebaut=0,SPAET=[];
 function art(){if(fertig){var ok=alle.filter(function(x){return x.erg==='ok'}).length;return ok===alle.length?'fertig':ok?'teil':alle.some(function(x){return x.warteNun})?'weg':'teil'}
  if(!alle.length)return'leer';if(alle.some(function(x){return x.geht&&!x.steht}))return'liste';return n?'weg':alle.some(function(x){return x.grund==='locked'})?'zu':'weg'}
 R.appendChild(H.sagt(P,o,art(),fertig?D.satz:satz(o,!alle.length?'liste.leer':n?'liste.hilfe':alle.some(function(x){return x.grund==='locked'})?'liste.hilfezu':'liste.hilfesteht')));
 function zeile(m,x){var status=fertig?x.erg==='ok'?'ok':x.warteNun?'warte':'nicht':kann(x)?(x.geht?'jetzt':'warte'):'nicht',tipp=!fertig&&kann(x),sprung=!fertig&&x.grund==='locked'&&STELLE[x.art],b=el(tipp||sprung?'button':'div','tun '+status),k=el('span','kasten'),t=el('span','c'),v=el('span','v');
  if(tipp){b.type='button';b.setAttribute('role','checkbox');b.dataset.k=x.k;b.setAttribute('aria-checked',!D.ab[x.k]);k.appendChild(H.zeichen('haken','#fff4d8'));b.onclick=function(){o.los('ab',x)}}
  else{k.className='kasten bild';k.appendChild(H.zeichen(status==='ok'?'haken':BILD[x.steht?'steht':fertig?x.erg:x.grund]||'nein',status==='ok'?'#3b5517':status==='warte'?'#8a5a12':'#5b5148'));if(sprung){b.type='button';b.onclick=function(){o.los('sprung',{id:m.id,seite:sprung})}}}
  if(x.art==='training')dazu(v,el('b','',wert(o,x.art,x.nach)));else dazu(v,el('s','',wert(o,x.art,x.von)),document.createTextNode(' › '),el('b','',wert(o,x.art,x.nach)));
  dazu(t,el('span','a',satz(o,'art.'+x.art)),v);if(status==='warte'||status==='nicht')t.appendChild(el('span','g',grund(o,D,x,fertig?x.erg:null)));
  dazu(b,k,t);if(sprung)b.appendChild(el('b','hin','›'));return b}
 function mann(e,Z){var c=el('div','ts-pap ts-tunmann'),k=el('div','kopf'),s=el('b','ts-schild',satz(o,'gr.'+e.m.gr));s.style.backgroundColor=H.FARBE[e.m.gr];dazu(k,P.gesicht(e.m.id,H.FARBE[e.m.gr]),el('b','n',H.vor(e.m.name)),s);c.appendChild(k);Z.forEach(function(x){c.appendChild(zeile(e.m,x))});return c}
 function teil(titel,wahl){var L=D.leute.map(function(e){return[e,e.Z.filter(wahl)]}).filter(function(x){return x[1].length}),t;if(!L.length)return;t=el('p','ts-trenner',titel);box.appendChild(t);L.forEach(function(x){if(D.ganz||gebaut++<6){box.appendChild(mann(x[0],x[1]));return}var p=box.appendChild(el('div','ts-pap ts-tunmann'));p.style.height=52+46*x[1].length+'px';SPAET.push(function(){box.replaceChild(mann(x[0],x[1]),p)})})}
 if(fertig){teil(satz(o,'fertig.nicht'),function(x){return x.erg!=='ok'&&!x.warteNun});teil(satz(o,'fertig.jetzt'),function(x){return x.erg==='ok'});if(alle.some(function(x){return x.erg==='ok'&&x.art==='waffe'}))box.appendChild(el('p','ts-hinweis',satz(o,'fertig.waffe')));teil(satz(o,'liste.spaeter'),function(x){return x.erg!=='ok'&&x.warteNun})}
 else{teil(satz(o,'liste.jetzt'),function(x){return x.geht&&!x.steht});teil(satz(o,'liste.spaeter'),function(x){return !x.geht&&kann(x)});teil(satz(o,'liste.nicht'),function(x){return !kann(x)})}
 if(D.kauf.length)kaufen();R.appendChild(box);
 if(alle.length<4&&D.leute.length<3){R.classList.add('ts-voll');R.appendChild(H.fabian(P,o,1))}
 function reicht(){return Math.floor(D.gold/D.preis)-D.kauf.filter(function(c){return D.an[c.k]}).length}
 function kaufen(){var c=el('div','ts-pap ts-tunmann kauf');box.appendChild(el('p','ts-trenner',satz(o,'liste.kauf')));c.appendChild(el('p','k',satz(o,'liste.kaufu',{gold:D.preis})));
  D.kauf.forEach(function(q){var geht=!fertig&&(D.an[q.k]||reicht()>0),b=el(geht?'button':'div','tun '+(fertig?q.erg==='ok'?'ok':'nicht':geht?'jetzt':'nicht')),k=el('span','kasten'),t=el('span','c');
   if(geht){b.type='button';b.setAttribute('role','checkbox');b.dataset.k=q.k;b.setAttribute('aria-checked',!!D.an[q.k]);k.appendChild(H.zeichen('haken','#fff4d8'));b.onclick=function(){o.los('an',q)}}else{k.className='kasten bild';k.appendChild(H.zeichen(q.erg==='ok'?'haken':'nein',q.erg==='ok'?'#3b5517':'#5b5148'))}
   dazu(t,el('b','n',H.vor(q.name)),el('span','a',satz(o,'wort.good')));if(!fertig&&!geht)t.appendChild(el('span','g',satz(o,'grund.gold',{gold:D.preis,n:Math.max(0,D.gold)})));if(fertig&&q.erg!=='ok')t.appendChild(el('span','g',satz(o,'grund.kauf')));
   dazu(b,k,P.gesicht(0,'#5b5148','',{g:q.g}),t,el('b','preis',fertig&&q.erg==='ok'?satz(o,'fertig.gekauft'):D.preis+' g'));c.appendChild(b)});box.appendChild(c)}
 // Fuß: nennt immer genau, was der Knopf tut. Beim Antippen wird nur er und der Kasten neu gemalt
 function fuss(){var W=alle.filter(function(x){return gewaehlt(D,x)}),jetzt=W.filter(function(x){return x.geht}).length,kf=D.kauf.filter(function(c){return D.an[c.k]}).length,a,b,t,lauf=D.stand==='laeuft';P.fuss.textContent='';
  if(fertig){if(D.rest)P.fuss.appendChild(H.knopf(o,satz(o,'fertig.rest',{n:D.rest}),function(){o.los('nochmal')}));P.fuss.appendChild(H.knopf(o,D.fuer?satz(o,'fertig.mann',{n:H.vor(D.name)}):satz(o,'fertig.kader'),function(){o.los('zurueck')},'rot'));return}
  [].forEach.call(box.querySelectorAll('[role=checkbox]'),function(e){var k=e.dataset.k;e.setAttribute('aria-checked',e.closest('.kauf')?!!D.an[k]:!D.ab[k]);e.disabled=lauf});
  if(n>1){a=H.knopf(o,satz(o,W.length?'liste.keine':'liste.alle'),function(){o.los('alleab',W.length?1:0)});a.disabled=lauf;P.fuss.appendChild(a)}
  t=lauf?satz(o,'liste.laeuft'):W.length||kf?satz(o,jetzt||kf||!W.length?'liste.tu':'liste.warte',{n:Math.min(MAX,W.length+kf)})+(kf?satz(o,'liste.gold',{gold:kf*D.preis}):''):satz(o,n?'liste.nichts':alle.length?'liste.gesperrt':'knopf.nichts');
  b=H.knopf(o,t,function(){o.los('ja')},'rot');b.dataset.id='ja';b.disabled=lauf||!W.length&&!kf;P.fuss.appendChild(b)}
 fuss();P.male();
 // Was unter dem Bildrand liegt, entsteht ein Bild später: so steht die Seite schneller
 if(SPAET.length)root.requestAnimationFrame(function(){root.setTimeout(function(){if(!P.lebt())return;SPAET.forEach(function(f){f()});fuss();P.male()},0)});
 return{weg:P.weg,fuss:fuss}}

// ══════ Der Ablauf ══════
function umsetzer(h){var D=null,S=null,NR=0,LETZT=null,UN=null,UNR=0,ZAHL=null,VOR={},mess={listeMs:0,jaMs:0,undoMs:0};
 function vergessen(){ZAHL=null;VOR={}}
 function T(k,w){return satz(h.opt(),k,w)}
 function frage(o){return h.kern().scoutTun(o)}
 function warteAuf(ms){return new Promise(function(ok){root.setTimeout(ok,ms)})}
 // Vorschau: Fabians Vorschläge (oder nur die für einen Mann), dazu was schon wartet
 function hole(id,nur){return Promise.all([frage({was:'liste',wahl:nur||(id?{ids:[id]}:null)}),frage({was:'stand'})]).then(function(r){var W=r[1]&&r[1].warte||[],M={};W.forEach(function(x){M[key(x)]=1});
  return(r[0]||[]).filter(function(x){return nur||['same','gone','bad'].indexOf(x.grund)<0}).map(function(x){x.k=key(x);if(M[x.k]){x.steht=1;x.geht=0}return x})})}
 function gruppiere(Z,B){var L=[];B.leute.forEach(function(m){var q=Z.filter(function(x){return x.id===m.id});if(q.length)L.push({m:m,Z:q})});return L}
 // Käufe: nur, wenn Fabian Leute braucht, nur wer für ihn gut aussieht, höchstens so viele, wie fehlen
 function markt(B,id){var m=B.markt,G=h.glad(),L=[],lot;if(id||!m||!m.platz||!G||G.heute!==m.heute||!m.b||!(m.b.neu>0))return Promise.resolve([]);lot=G.lot||[];
  m.kand.forEach(function(k,i){if(k&&k.wort==='good'&&lot[i]&&L.length<m.b.neu)L.push({i:i,tag:m.heute,name:lot[i].name,k:'kauf|'+m.heute+'|'+i+'|'+lot[i].name})});
  return Promise.all(L.map(function(c){var alt=D&&D.kauf.filter(function(q){return q.k===c.k&&q.g})[0];if(alt){c.g=alt.g;return c}return h.kern().glaDaten({i:c.i}).then(function(r){c.g=r&&r.g||null;return c})})).then(function(L){return L.filter(function(c){return c.g})})}
 function zeige(){h.setze(function(b){return S=liste(b,D,h.opt())})}
 function lade(id,merk,gilt){var nr=++NR,t0=root.performance.now(),B=h.blick();return Promise.all([hole(id),markt(B,id)]).then(function(r){if(nr!==NR||!(gilt||h.da)())return null;mess.listeMs=root.performance.now()-t0;return baue(id,r[0],r[1],merk)})}
 function baue(id,Z,kauf,merk){var B=h.blick(),G=h.glad(),wer=B.leute.filter(function(m){return m.id===id})[0],N={stand:'wahl',fuer:id,name:wer?wer.name:'',tag:B.tag,leute:gruppiere(Z,B),kauf:kauf,preis:G&&G.preis||100,gold:G?G.gold|0:0,ab:merk?merk.ab:{},an:merk?merk.an:{}};
   if(!kauf.length)N.an={};return N}
 function bild(d){return JSON.stringify([d.tag,d.leute.map(function(e){return[e.m.id,e.m.gr,e.Z]}),d.kauf.map(function(c){return c.k}),d.gold<d.preis*(d.kauf.length+1)?d.gold:1])}
 // Die Übersicht und die Seite des Manns haben dieselbe Liste schon geholt (vergessen(), sobald sich im Spiel etwas ändert): sofort zeigen, dann nachfragen. Der Weltkern prüft beim Ja ohnehin alles noch einmal
 function auf(id,gilt){id=id|0;if(VOR[id]&&D==null){NR++;D=baue(id,VOR[id],[],null);h.wach(id);zeige();frisch();return Promise.resolve(true)}
  return lade(id|0,null,gilt).then(function(d){if(!d)return false;D=d;h.wach(id|0);zeige();return true})}
 // Offene Seite: neu fragen, Abgewähltes bleibt abgewählt, gemalt wird nur bei anderem Inhalt. Beim Ausführen und beim Ergebnis steht sie fest
 function frisch(){if(!D||D.stand!=='wahl')return Promise.resolve();return lade(D.fuer,D).then(function(d){if(!d||!D||D.stand!=='wahl'||bild(d)===bild(D))return;D=d;zeichneNeu()})}
 function zeichneNeu(){var y=h.rolle()?h.rolle().scrollTop:0;D.ganz=1;zeige();h.rolle().scrollTop=y}
 // Ohne die neue Klasse passt vielleicht seine Waffe nicht mehr: der Weltkern sagt es
 function klasseNeu(id){var e=D.leute.filter(function(x){return x.m.id===id})[0],nr=NR,d=D;if(!e)return;var nur=e.Z.filter(function(x){return !(x.art==='klasse'&&D.ab[x.k])}).map(function(x){return{id:x.id,art:x.art,nach:x.nach}});if(!nur.length)return;
  hole(id,nur).then(function(Z){if(nr!==NR||D!==d||D.stand!=='wahl')return;var anders=0;e.Z=e.Z.map(function(x){var n=Z.filter(function(y){return y.k===x.k})[0];if(!n)return x;if(n.geht!==x.geht||n.grund!==x.grund)anders=1;return n});if(anders)zeichneNeu()})}
 function schalte(x){if(D.stand!=='wahl')return;if(D.ab[x.k])delete D.ab[x.k];else D.ab[x.k]=1;S.fuss();if(x.art==='klasse')klasseNeu(x.id)}
 function kaufe(q){if(D.stand!=='wahl')return;if(D.an[q.k])delete D.an[q.k];else D.an[q.k]=1;if(D.kauf.length>1&&D.gold<D.preis*D.kauf.length)zeichneNeu();else S.fuss()}
 function alleab(weg){D.leute.forEach(function(e){e.Z.forEach(function(x){if(kann(x)){if(weg)D.ab[x.k]=1;else delete D.ab[x.k]}})});S.fuss()}

 // ── Ja ── Käufe zuerst in die 40 (der Spieler hat sie einzeln angetippt), Reihenfolge wie im Umsetzer
 function ja(){if(!D||D.stand!=='wahl')return Promise.resolve();var d=D,W=[],K=d.kauf.filter(function(c){return d.an[c.k]}),t0=root.performance.now(),q='f'+Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36),L,n=0,gesagt=0;
  d.leute.forEach(function(e){e.Z.forEach(function(x){if(gewaehlt(d,x))W.push(x)})});if(!W.length&&!K.length)return Promise.resolve();
  // Klasse und Waffe eines Manns nie auf zwei Ja verteilen: ganze Männer, solange Platz ist
  L=[];d.leute.forEach(function(e){var Z=e.Z.filter(function(x){return W.indexOf(x)>=0});if(Z.length&&L.length+Z.length<=MAX-K.length)L=L.concat(Z)});var rest=W.length-L.length;
  L=L.map(function(x,i){return[x,i]}).sort(function(a,b){return ORD[a[0].art]-ORD[b[0].art]||a[1]-b[1]}).map(function(a){return a[0]});
  NR++;undoWeg();d.stand='laeuft';S.fuss();h.kern().befehl('tsTun',{q:q,zeilen:L.map(function(x){return{id:x.id,art:x.art,nach:x.nach}}).concat(K.map(function(c){return{id:0,art:'kauf',nach:{i:c.i,tag:c.tag}}}))});
  return(function schau(){return frage({was:'stand'}).then(function(s){var E=s&&s.erg&&s.erg.q===q?s.erg:null;if(E)return E;if(++n>45&&!gesagt){gesagt=1;h.zeile(T('pause'))}if(n>400)return null;return warteAuf(n<10?40:140).then(schau)})})().then(function(E){
   vergessen();if(!E){if(D===d){d.stand='wahl';h.zeile(T('undo.zeit'));if(h.da())S.fuss()}return}
   var ok=0,sp=0,nein=0,gek=0;E.Z.forEach(function(e,i){var x=i<L.length?L[i]:K[i-L.length];x.erg=e[2];x.bis=e[3];if(e[2]==='ok'){ok++;if(i>=L.length)gek++}else if(e[3]!=null){x.warteNun=1;sp++}else nein++});
   mess.jaMs=root.performance.now()-t0;LETZT={q:q,Z:L.filter(function(x){return x.erg==='ok'||x.warteNun}),gek:gek};if(LETZT.Z.length)undoAn(ok-gek,sp);
   if(D!==d||!h.da())return;
   D={stand:'fertig',fuer:d.fuer,name:d.name,tag:E.tag,ab:{},an:{},preis:d.preis,gold:d.gold,rest:rest,satz:[ok?T('fertig.sok',{n:ok}):'',sp?T('fertig.ssp',{n:sp}):'',nein?T('fertig.snein',{n:nein}):''].filter(Boolean).join(', ')+'.',leute:d.leute.map(function(e){return{m:e.m,Z:e.Z.filter(function(x){return L.indexOf(x)>=0})}}).filter(function(e){return e.Z.length}),kauf:K};zeige()})}

 // ── Undo ── acht Sekunden, auf jeder Seite Fabians
 function undoAn(ok,sp){var bis=root.performance.now()+UNDO_S*1000,nr=++UNR,text=[ok?T(ok===1?'undo.satz1':'undo.satz',{n:ok}):'',sp?T(sp===1?'undo.spaeter1':'undo.spaeter',{n:sp}):''].filter(Boolean).join(' ');UN=LETZT;
  (function tick(){if(nr!==UNR)return;var s=Math.ceil((bis-root.performance.now())/1000);if(s<=0){undoWeg();return}h.leiste(text,T('undo.knopf',{n:s}),undo);root.setTimeout(tick,250)})()}
 function undoWeg(){UNR++;UN=null;h.leiste('')}
 function undo(){var u=UN,n=0,t0=root.performance.now(),d=D;if(!u)return Promise.resolve();undoWeg();h.kern().befehl('tsZurueck',{q:u.q});
  return(function schau(){return frage({was:'stand'}).then(function(s){if(s&&(!s.undo||s.undo.q!==u.q))return 1;if(++n>60)return 0;return warteAuf(n<10?40:120).then(schau)})})().then(function(da){if(!da){h.zeile(T('undo.zeit'));return}
   // Was jetzt nicht wieder vorgeschlagen werden könnte (steht noch so da), wurde nicht zurückgenommen
   return frage({was:'liste',wahl:u.Z.map(function(x){return{id:x.id,art:x.art,nach:x.nach}})}).then(function(Z){var a=u.Z.length-Z.filter(function(x){return x.grund==='same'&&u.Z.some(function(y){return key(y)===key(x)&&y.erg==='ok'})}).length;mess.undoMs=root.performance.now()-t0;vergessen();
    h.zeile((a===u.Z.length?T('undo.fertig'):a?T('undo.teil',{a:a,b:u.Z.length}):T('undo.zuspaet'))+(u.gek?' '+T('undo.kauf'):''));h.neuerStand();if(D&&D===d&&D.stand==='fertig'&&h.da())return auf(D.fuer)})})}

 // ── Seite eines Manns: gibt es etwas zu tun, und was ist von Fabian ──
 function dazuM(m){if(!m)return Promise.resolve(m);return Promise.all([hole(m.id),frage({was:'fabian'})]).then(function(r){var e=(r[1]||[]).filter(function(x){return x.pid===m.id})[0];m.tun=r[0].filter(kann);VOR[m.id]=r[0];m.eigen=e?e.L:[];return m},function(){return m})}
 function zurueck1(id,x){var K=h.kern(),n=0,da=function(L){return(L||[]).some(function(e){return e.pid===id&&e.L.some(function(y){return y.k===x.k})})};
  if(x.k==='waffe')K.befehl('waffeArt',{pid:id,def:x.x,an:0});else if(x.k==='training')K.befehl('glaTraining',{pid:id,bereiche:[]});else if(x.k==='zeichen')K.befehl('glaSorte',{pid:id,sorte:''});else return Promise.resolve();
  return(function schau(){return frage({was:'fabian'}).then(function(L){if(!da(L))return 1;if(++n>60)return 0;return warteAuf(n<10?40:120).then(schau)})})().then(function(ok){vergessen();h.zeile(T(ok?'mann.zurueckfertig':'undo.zeit'));h.neuerStand()})}
 return{auf:auf,frisch:frisch,wieder:function(){if(D){D.ganz=1;zeige()}},da:function(){return !!D},pid:function(){return D?D.fuer:0},stand:function(){return D?D.stand:''},daten:function(){return D},dazu:dazuM,zurueck1:zurueck1,mess:mess,
  zahl:function(){return ZAHL!=null?Promise.resolve(ZAHL):hole(0).then(function(Z){var k=Z.filter(kann).length;VOR[0]=Z;return ZAHL=[k,Z.length-k]})},neuerTag:vergessen,ende:function(){NR++;D=null;S=null},undo:undo,undoDa:function(){return !!UN},
  los:function(was,w){if(!D)return false;if(was==='ab')schalte(w);else if(was==='an')kaufe(w);else if(was==='alleab')alleab(w);else if(was==='ja')ja().catch(h.warne);else if(was==='nochmal')auf(D.fuer).catch(h.warne);else return false;return true}}}
U.liste=liste;U.umsetzer=umsetzer;H.wertWort=wert;
})(self);
