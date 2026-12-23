// WAS DIE DATEI TUT: Waffenkammer zum Durchsehen und Ausmisten (WAFFENKAMMER_FAHRPLAN.md, Schritt WK4): self.AT3WAFFENLISTE. Ein Blatt über dem ganzen Bildschirm:
// Übersicht (sechs Räume, 29 Regale, Vitrinen) → Liste eines Regals (Sortierung, Filter) → Waffenbrief (waffenbrief.js). Öffnet sich an der Armoury (tippen.js, auch ohne
// Hinabsteigen) und unten beim Antippen eines Regals oder einer Vitrine (Ereignis ludus4u:tap).
// · Liste: Seiten zu 60 Zeilen aus waffenkammer.js (glaDaten kammer), gezeichnet werden nur sichtbare Zeilen (fester Vorrat an Zeilen, feste Höhe ZH), darum kosten 10.000 Stücke
//   so viel wie 100. Waffenbilder aus dem Kampfkern (KK.waffenbild), gleiche Stücke einmal, kommen nach, bis dahin ein leerer Haken.
// · Clear out: Antippen hängt einen roten Zettel an (M: Kennung → 1, 2 = bewusst vom Mann genommen). Sammelknöpfe holen ihre Auswahl vom Weltkern (auswahl, lässt Geschütztes aus).
//   Zahl und Gold unten rechnet immer der Weltkern (summe); Abschicken geht nur, wenn diese Zahl zu genau den jetzigen Zetteln gehört. Gibt die Automatik ein markiertes Stück
//   inzwischen aus, fällt der Zettel ab. Geschütztes und Getragenes nur einzeln mit Nachfrage. Zettel liegen nur im Speicher, nicht im Spielstand.
// · Für die Wand unten (WK3): marken() → [Kennungen], markiere(id), ausmisten() (Modus an?), Ereignis at3:wkmarken bei jeder Änderung.
// · Ausrüstungspuppe (GU3, ausruesten.js): mann(pid) öffnet sie als weitere Ansicht im selben Blatt.
// · Kosten: geschlossen nichts. Offen steht das Spielfeld still (L4.ruhe wie unter Tage), alle 0,5 s ein Blick, ob sich die Kammer geändert hat.
// · NG8 (arsenalbuch.js): Arsenal-Stücke zeigen Namen und Seltenheit, dazu Ehrenplatz und Verzeichnis (Ansicht 'buch'). ?ng8=0 aus.
// Nichts im Spielstand. Notausschalter ?wk=0 und ?wk4=0 (Armoury wie vorher). Texte sprache/waffenbrief-en.json. Werkzeug tools/wk-liste.cjs.
(function(root){
'use strict';
var D=root.document,Q=root.location&&root.location.search||'';
if(!D||/[?&](wk|wk0|wk4|ws|ws0)=0(?![0-9])/.test(Q))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var ZH=78,SEITE=60,BESTE=10,STAND_AUS=/[?&]wk1=0(?![0-9])/.test(Q),TX=null,PROBE=null;
var RAEUME=['blades','axes','polearms','bows','shields','armour'],SORT=['stark','kills','neu','zustand','preis'],FILTER=['alle','frei','getragen','beute'];
var jetzt=function(){return root.performance.now()};
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function t(k,w){var s=TX&&TX[k]!=null?TX[k]:'';return w?String(s).replace(/\{(\w+)\}/g,function(m,n){return w[n]!=null?w[n]:m}):s}
function tz(k,n,w){return t(n===1?k+'1':k,Object.assign({n:zahl(n)},w||{}))}
function zahl(n){return String(Math.round(n||0)).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
function lade(p){return root.fetch(BASIS+'../'+p+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(p+' '+r.status);return r.json()})}
var BEREIT=root.fetch&&SKRIPT?lade('sprache/waffenbrief-en.json').then(function(j){TX=j;return true}).catch(function(e){if(root.console)console.warn('WK4 texts:',e);return false}):Promise.resolve(false);

// ── Verbindung zum Weltkern ──
function kern(){if(PROBE)return PROBE.kern;var S=root.AT3SPIEL;return S&&S.kern?S.kern():null}
function glad(){return PROBE?PROBE.glad():root.AT3SPIEL&&AT3SPIEL.glad||null}
function bereit(){var G=glad();return !!(TX&&kern()&&G&&G.wk)}
function frage(w){var K=kern();return K&&K.glaDaten?K.glaDaten({kammer:w}):Promise.resolve(null)}
function quittung(art){var K=kern(),G=glad();return art==='standHin'?K&&K.zustand&&K.zustand.waffenstand&&K.zustand.waffenstand.q||null:G&&G.wk&&G.wk.q||null}
// Befehl schicken und auf seine Quittung warten: {ok, grund, stk, gold}
function tu(art,w){var K=kern(),q=quittung(art),n=q?q.n:0,bis=jetzt()+8000;if(!K)return Promise.resolve({ok:0,grund:'zeit'});K.befehl(art,w);
 return new Promise(function(ok){(function wart(){var r=quittung(art);if(r&&r.n!==n&&r.art===art)return ok(r);if(jetzt()>bis)return ok({ok:0,grund:'zeit'});setTimeout(wart,40)})()})}

// ── Namen ──
function grundName(s){var n=(TX.guete[s.q|0]||'')+' '+(TX.stueck[s.def]||s.def);return n.charAt(0).toUpperCase()+n.slice(1)}
function BU(){var b=root.AT3ARSENALBUCH;return b&&b.an()?b:null}      // NG8
function name(s){return s.name?'“'+s.name+'”':s.ng?s.ng[0]:grundName(s)}
function unter(s){var b=s.ng&&BU();return b?(s.name?s.ng[0]+' · ':'')+b.unter(s):grundName(s)}
function wer(s){return s.wer||t('zeile.jemand')}

// ══════ Waffenbilder (Kampfkern) ══════
var WB={},WBn=0,WBoffen={},WBuhr=0,WBlauf=false,MESS={zeile:0,zeilenMs:0,zeilenMax:0,seiten:0,bilder:0,fehler:''},KAp=null;
function anschluss(){if(KAp)return KAp;var S=root.AT3SPIEL,A=S&&(S.anschluss||S.lf&&S.lf.anschluss);if(A)return KAp=A().then(function(k){return{k:k,b:''}});
 if(root.AT3Kampf)return KAp=Promise.resolve({k:root.AT3Kampf,b:BASIS+'../'});if(!PROBE)return Promise.reject(new Error('no game'));
 return KAp=new Promise(function(ok,no){var s=D.createElement('script');s.src=BASIS+'../kampfanschluss.js'+(V?'?v='+V:'');s.onload=function(){ok({k:root.AT3Kampf,b:BASIS+'../'})};s.onerror=function(){KAp=null;no(new Error('kampfanschluss.js'))};D.head.appendChild(s)})}
function kampf(art,wunsch){return anschluss().then(function(a){var k=a.k.starteKern(a.b,V);return k.bereit.then(function(){return new Promise(function(ok,no){var nr=++a.k.nr;a.k.warte[nr]={ok:ok,nein:no};k.w.postMessage({art:art,nr:nr,wunsch:wunsch})})})})}
function bildFrage(L,hoch){return kampf('waffenbild',{stuecke:L.map(function(s){return{kind:s.kind,def:s.def,q:s.q|0,mat:s.mat||'metal',zustand:s.zustand/100,stufe:s.stufe|0,modell:s.modell}}),hoch:hoch})}
function wbKey(s){return[s.kind,s.def,s.q|0,s.mat||'metal',s.zustand>=60?0:s.zustand>=25?1:2,Math.min(5,s.stufe|0)].join('|')+(s.modell?'|'+s.modell:'')}      // wie KK.waffenSchluessel
function wbHole(s,hoch){var k=wbKey(s)+'@'+hoch;if(WB[k]!==undefined)return WB[k];if(!WBoffen[k]){WBoffen[k]={s:s,h:hoch};if(!WBuhr)WBuhr=setTimeout(wbLos,70)}return null}
function wbLos(){WBuhr=0;if(WBlauf)return;var K=Object.keys(WBoffen);if(!K.length)return;var h=WBoffen[K[K.length-1]].h;K=K.filter(function(k){return WBoffen[k].h===h}).slice(-24);      // zuletzt Gesehenes zuerst
 var L=K.map(function(k){return WBoffen[k].s});WBlauf=true;if(WBn>360){WB={};WBn=0}
 bildFrage(L,h).then(function(r){L.forEach(function(s,i){var q=r.teile[wbKey(s)],c=null;if(q){c=D.createElement('canvas');c.width=q.w;c.height=q.h;c.getContext('2d').drawImage(r.bild,q.x,q.y,q.w,q.h,0,0,q.w,q.h)}WB[K[i]]=c;WBn++;MESS.bilder++});if(r.bild&&r.bild.close)r.bild.close()},
  function(e){MESS.fehler=String(e&&e.message||e);K.forEach(function(k){WB[k]=null})}).then(function(){K.forEach(function(k){delete WBoffen[k]});WBlauf=false;bilderDa();if(Object.keys(WBoffen).length&&!WBuhr)WBuhr=setTimeout(wbLos,0)})}
// Bild eines Stücks in eine Leinwand: Waffen schräg (Zeile) oder liegend (Brief), Schild und Rüstung aufrecht. Getragenes nur als Umriss
function malen(cv,s,hoch,liegend){var g=cv.getContext('2d'),b=s&&wbHole(s,hoch),W=cv.width,H=cv.height;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);if(!s)return false;
 if(!b){g.fillStyle='rgba(65,38,20,.35)';g.fillRect(W/2-2,H*.18,4,H*.16);g.fillRect(W/2-2,H*.32,10,4);return false}      // leerer Haken
 var a=s.kind!=='weapon'?0:liegend?-Math.PI/2:-Math.PI/4,co=Math.abs(Math.cos(a)),si=Math.abs(Math.sin(a)),bw=b.width*co+b.height*si,bh=b.width*si+b.height*co,k=Math.min((W-6)/bw,(H-6)/bh);
 if(k>1)k=Math.max(1,Math.floor(k*2)/2);g.imageSmoothingEnabled=k<1;g.translate(W/2,H/2);g.rotate(a);g.scale(k,k);g.drawImage(b,-b.width/2,-b.height/2);return true}

// ══════ Zettel ══════
var M=new Map(),MV=0,SUM={v:-1,n:0,gold:0},SUMuhr=0,MISTEN=false,SENDET=false;
function geaendert(){MV++;summeHolen();try{root.dispatchEvent(new root.CustomEvent('at3:wkmarken',{detail:{n:M.size,an:MISTEN}}))}catch(x){}zeilenNeu();fuss()}
function setze(id,v){if(v)M.set(id,v);else M.delete(id);geaendert()}
function summeHolen(){clearTimeout(SUMuhr);if(!M.size){SUM={v:MV,n:0,gold:0};return}SUMuhr=setTimeout(function(){summeJetzt()},60)}
// Nachzählen; was inzwischen fort, vergeben oder unterwegs ist, verliert seinen Zettel (mit Meldung)
function summeJetzt(){var v=MV,ids=Array.from(M.keys()),an=ids.filter(function(id){return M.get(id)===2});return frage({was:'summe',ids:ids,an:an}).then(function(r){if(!r||v!==MV)return;
  var ab=r.fort.concat(r.vergeben,r.weg);if(ab.length){ab.forEach(function(id){M.delete(id)});var m=[];if(r.vergeben.length)m.push(tz('weg.vergeben',r.vergeben.length));if(r.weg.length)m.push(tz('weg.unterwegs',r.weg.length));if(m.length)melde(m.join(' '));MV++;
   try{root.dispatchEvent(new root.CustomEvent('at3:wkmarken',{detail:{n:M.size,an:MISTEN}}))}catch(x){}zeilenNeu()}
  SUM={v:MV,n:r.n,gold:r.gold};fuss()},function(){})}
// Einzeln antippen. Geschütztes und Getragenes: erst fragen
function markiere(s){if(typeof s==='string'){var id0=s;return frage({was:'brief',id:id0}).then(function(b){return b?markiere(b):false})}
 var id=s.id;if(M.has(id)){setze(id,0);return Promise.resolve(false)}if(s.unver||s.ng&&s.ng[1]==='T'){melde(t('nein.prize'));return Promise.resolve(false)}      // NG7
 if(!s.pid&&String(s.marke||'').indexOf('s')<0){setze(id,1);return Promise.resolve(true)}
 return(s.story!==undefined||s.listenpreis!=null?Promise.resolve(s):frage({was:'brief',id:id})).then(function(b){if(!b)return false;if(b.pid&&b.weg){melde(t('unterwegs',{wer:wer(b)}));return false}
  return fragen(warnung(b),t(b.pid?'frage.jaAb':'frage.ja')).then(function(ja){if(ja&&!M.has(id))setze(id,b.pid?2:1);return ja})})}
function warnung(b){var m=String(b.marke||''),L=[];if(b.kills>=1&&m.indexOf('s')>=0)L.push(tz('frage.kills',b.kills));else if(b.src==='boss')L.push(t('frage.boss'));else if(b.ruhe)L.push(t('frage.ruhe'));else if(b.fest)L.push(t('frage.fest'));else if(m.indexOf('s')>=0&&b.ng&&b.q===6&&BU())L.push(BU().t('frage',{name:b.ng[0]}));if(b.pid)L.push(t('frage.traegt',{wer:wer(b)}));return L}
function sammeln(art,id){var w={was:'auswahl',art:art};if(art==='schwaecher')w.id=id;if(art==='beste'){w.regal=S.regal;w.n=BESTE}if(art==='beute'&&S.sicht==='liste')w.regal=S.regal;
 return frage(w).then(function(r){if(!r||!r.n){melde(t('nichts.'+art));return 0}var n=0;r.ids.forEach(function(x){if(!M.has(x)){M.set(x,1);n++}});melde('');geaendert();return n})}
function senden(){if(SENDET||!M.size||SUM.v!==MV)return Promise.resolve(null);var ids=Array.from(M.keys()),n=ids.length;SENDET=true;fuss();
 return tu('standHin',{ids:ids}).then(function(q){SENDET=false;if(q.ok){M.clear();melde(tz('gesendet',q.stk,{g:zahl(q.gold)})+(q.stk<n?' '+t('gesendet.teil',{r:zahl(n-q.stk)}):''))}else melde(t('nein.'+q.grund)||t('nein.zeit'));geaendert();frisch();return q})}

// ══════ Das Blatt ══════
var P=null,S={sicht:'regale',regal:'gladius',sort:'stark',filter:'alle',id:''},OFFEN=false,MELD='',MELDuhr=0,UHR=0,LETZT=null,LETZTs=null,RUHT=null,FR=null,VONunten=false;
function el(k){return P&&P.querySelector(k)}
function bauen(){if(P)return;stil();P=D.createElement('div');P.id='wk4';P.hidden=true;P.setAttribute('role','dialog');P.setAttribute('aria-label',t('titel'));
 P.innerHTML='<div class="wk4blatt"><div class="wk4kopf"><button class="wk4ic" data-wk4="zurueck" aria-label="'+ESC(t('zurueck'))+'">‹</button><div class="wk4tit"><b></b><span></span></div><button class="wk4ic" data-wk4="zu" aria-label="'+ESC(t('zu'))+'">×</button></div>'+
  '<div class="wk4wahl" hidden></div><p class="wk4meld" role="status" hidden></p><div class="wk4leib" data-s="regale"></div><div class="wk4leib wk4rolle" data-s="liste" hidden><div class="wk4hoch"></div></div><div class="wk4leib" data-s="brief" hidden></div><div class="wk4leib" data-s="mann" hidden></div><div class="wk4leib" data-s="buch" hidden></div><div class="wk4fuss"></div><div class="wk4frage" hidden></div></div>';
 D.body.appendChild(P);P.addEventListener('click',klick);P.addEventListener('change',function(e){if(e.target.dataset&&e.target.dataset.wk4==='sort'){S.sort=e.target.value;listeNeu(true)}});
 el('.wk4rolle').addEventListener('scroll',function(){if(!RAF)RAF=root.requestAnimationFrame(zeichne)},{passive:true});
 root.addEventListener('resize',function(){if(OFFEN&&S.sicht==='liste')zeilenBauen()});
 D.addEventListener('keydown',function(e){if(OFFEN&&e.key==='Escape'){e.preventDefault();if(FR)FR(false);else zurueck()}})}
function melde(m){MELD=m||'';clearTimeout(MELDuhr);var e=el('.wk4meld');if(!e)return;e.textContent=MELD;e.hidden=!MELD;if(MELD)MELDuhr=setTimeout(function(){melde('')},9000)}
// Nachfrage im Blatt: true, wenn bestätigt
function fragen(L,ja){return new Promise(function(ok){if(FR)FR(false);var e=el('.wk4frage');e.innerHTML='<div class="wk4box">'+L.map(function(z){return '<p>'+ESC(z)+'</p>'}).join('')+'<p class="wk4kn"><button class="knopf" data-wk4="nein">'+ESC(t('frage.nein'))+'</button><button class="knopf wk4rot" data-wk4="ja">'+ESC(ja)+'</button></p></div>';e.hidden=false;
  FR=function(v){FR=null;e.hidden=true;e.innerHTML='';ok(v)}})}
function ruhe(an){if(an&&D.documentElement.classList.contains('vb3c'))return;var U=root.L4U,I=U&&U.offen&&U.offen()?U.instanz():root.L4;if(an){if(I&&I.ruhe){RUHT=I;I.ruhe(true)}}else if(RUHT){var R=RUHT;RUHT=null;if(R===root.L4&&U&&U.offen&&U.offen())return;R.ruhe(false)}}
function auf(){if(!bereit())return false;bauen();if(!OFFEN){OFFEN=true;P.hidden=false;D.documentElement.classList.add('wk4offen');ruhe(true);LETZT=glad();LETZTs=standZ();UHR=setInterval(blick,500)}return true}
function zu(){if(!OFFEN)return false;if(FR)FR(false);OFFEN=false;P.hidden=true;D.documentElement.classList.remove('wk4offen');clearInterval(UHR);melde('');MISTEN=MISTEN&&M.size>0;SEITEN={};ruhe(false);return true}
function standZ(){var K=kern(),w=K&&K.zustand&&K.zustand.waffenstand;return w?w.z:0}
function blick(){if(!OFFEN||SENDET)return;var G=glad(),z=standZ();if(G===LETZT&&z===LETZTs)return;LETZT=G;LETZTs=z;frisch()}
// Die Kammer hat sich geändert: Sichtbares neu holen, Altes bleibt stehen, bis das Neue da ist
function frisch(){if(!OFFEN)return;if(S.sicht==='regale')uebersicht();else if(S.sicht==='liste')listeNeu(false);else if(S.sicht==='mann')AT3AUSRUESTEN.frisch();else if(S.sicht==='buch'){if(BU())BU().frisch()}else if(root.AT3WAFFENBRIEF)AT3WAFFENBRIEF.frisch();if(M.size&&!SENDET)summeJetzt()}
function sicht(s){S.sicht=s;P.querySelectorAll('.wk4leib').forEach(function(e){e.hidden=e.dataset.s!==s});el('.wk4wahl').hidden=s!=='liste';el('[data-wk4="zurueck"]').style.visibility=s==='regale'?'hidden':'';fuss()}
function titel(a,b){el('.wk4tit b').textContent=a;el('.wk4tit span').textContent=b||''}
function zurueck(){melde('');if(S.sicht==='brief'&&root.AT3WAFFENBRIEF&&AT3WAFFENBRIEF.zurueck())return;if(S.sicht==='buch'&&BU()&&BU().zurueck())return;if(S.sicht==='mann'&&AT3AUSRUESTEN.zurueck())return;if(S.sicht==='brief'&&S.von==='mann'){sicht('mann');AT3AUSRUESTEN.frisch();return}if(S.sicht==='brief'&&S.von==='liste'){sicht('liste');listeKopf();listeNeu(false)}else if(S.sicht==='regale'||VONunten&&S.sicht!=='regale')zu();else{sicht('regale');uebersicht()}}

// ── Fußleiste: Knopf Clear out, im Modus Sammelknöpfe, Summe, Abschicken ──
function fuss(){var e=el('.wk4fuss');if(!e)return;if(STAND_AUS||S.sicht==='brief'||S.sicht==='mann'||S.sicht==='buch'){e.hidden=true;return}e.hidden=false;
 var h;if(!MISTEN)h='<button class="knopf wk4breit" data-wk4="misten">'+ESC(t('misten'))+(M.size?' ('+zahl(M.size)+')':'')+'</button>';
 else{var da=SUM.v===MV,n=M.size;h='<div class="wk4sam">'+(S.sicht==='liste'?'<button class="knopf klein" data-wk4="beste">'+ESC(t('misten.beste'))+'</button>':'')+'<button class="knopf klein" data-wk4="beute">'+ESC(t('misten.beute'))+'</button><button class="knopf klein" data-wk4="keins"'+(n?'':' disabled')+'>'+ESC(t('misten.keins'))+'</button></div>'+
   '<p class="wk4sum">'+ESC(!n?t('misten.hilfe'):!da?t('summe.zaehlt'):tz('summe',SUM.n,{g:zahl(SUM.gold)}))+'</p><div class="wk4sam"><button class="knopf wk4rot wk4breit" data-wk4="senden"'+(n&&da&&!SENDET?'':' disabled')+'>'+ESC(SENDET?t('sendet'):n&&da?t('senden',{n:zahl(SUM.n)}):t('senden0'))+'</button><button class="knopf" data-wk4="fertig">'+ESC(t('misten.fertig'))+'</button></div>'}
 if(e._h!==h){e._h=h;e.innerHTML=h;if(S.sicht==='liste'&&OFFEN)zeilenBauen()}}

// ══════ Übersicht ══════
function uebersicht(){var e=el('.wk4leib[data-s="regale"]');if(!e.innerHTML){titel(t('titel'),'');e.innerHTML='<p class="leise">'+ESC(t('laedt'))+'</p>'}
 return frage({was:'uebersicht'}).then(function(u){if(S.sicht!=='regale')return;if(!u){titel(t('titel'),'');e.innerHTML='<p class="leise">'+ESC(t('keine'))+'</p>';return}
  titel(t('titel'),u.n?tz('kopf',u.n,{g:zahl(u.n-u.frei)}):t('kopf0'));var h=MEN8()?'<p><button class="knopf wk4breit" data-wk4="leute">'+ESC(t('leute.knopf'))+'</button><span class="leise">'+ESC(t('leute.text'))+'</span></p>':root.AT3AUSRUESTEN?'<p><button class="knopf wk4breit" data-wk4="mann">'+ESC(t('puppe.alle'))+'</button></p>':'';if(BU())h+=BU().ehreHtml(u);
  RAEUME.forEach(function(r){var R=TX.raum[r];h+='<h3>'+ESC(R[0])+'<small>'+ESC(R[1])+'</small></h3><div class="wk4gitter">';
   u.regale.forEach(function(q){if(q.raum!==r)return;var b=q.wand[0],sub=!q.n?t('regal.leer'):[b?t('regal.sub',{p:b.power}):'',q.getragen?t('regal.aus',{g:zahl(q.getragen)}):''].filter(Boolean).join(' · ');
    h+='<button class="wk4r'+(q.n?'':' leer')+'" data-wk4="regal" data-id="'+q.id+'"><b>'+ESC(TX.regal[q.id])+'</b><i>'+zahl(q.n)+'</i><span>'+ESC(sub)+'</span></button>'});h+='</div>'});
  h+='<h3>'+ESC(TX.raum.names[0])+'<small>'+ESC(TX.raum.names[1])+'</small></h3>';
  if(!u.vitrinen.length)h+='<p class="leise">'+ESC(t('vitrine.leer'))+'</p>';else{h+='<div class="wk4vit">';u.vitrinen.forEach(function(s){h+='<button class="wk4r" data-wk4="brief" data-st="'+(s.stufe|0)+'" data-id="'+ESC(s.id)+'"><b>'+ESC(name(s))+'</b><i>'+ESC(tz('zeile.kills',s.kills))+'</i><span>'+ESC([TX.stufen[s.stufe]||t('marke.boss'),s.name||s.ng?unter(s):''].filter(Boolean).join(' · '))+'</span></button>'});h+='</div>'}
  if(e._h!==h){var y=e.scrollTop;e._h=h;e.innerHTML=h;e.scrollTop=y}if(BU())BU().ehreBild()})}

// ══════ Liste: nur sichtbare Zeilen ══════
var SEITEN={},VER=0,GES=0,HOLT=0,RAF=0,POOL=[],SCHL='';
function listeKopf(){titel(TX.regal[S.regal],GES?tz('liste.zahl',GES):'');var h='<label><span>'+ESC(t('sort.titel'))+'</span><select data-wk4="sort">'+SORT.map(function(s){return '<option value="'+s+'"'+(s===S.sort?' selected':'')+'>'+ESC(TX.sort[s])+'</option>'}).join('')+'</select></label><div class="wk4fil">'+
  FILTER.map(function(f){return '<button class="knopf klein" data-wk4="filter" data-id="'+f+'" aria-pressed="'+(f===S.filter)+'">'+ESC(TX.filter[f])+'</button>'}).join('')+'</div>';var e=el('.wk4wahl');if(e._h!==h||D.activeElement!==e.querySelector('select'))e.innerHTML=h;e._h=h}
// ganz: anderes Regal, Sortierung oder Filter (von oben); sonst nur auffrischen
function listeNeu(ganz){VER++;if(ganz){SEITEN={};GES=0;POOL.forEach(function(z){z.nr=-1;z.el.style.display='none'});el('.wk4rolle').scrollTop=0;leer('');}listeKopf();zeichne();if(ganz)holSeite(0)}
function leer(m){var e=el('.wk4leer');if(!m){if(e)e.remove();return}if(!e){e=D.createElement('p');e.className='leise wk4leer';el('.wk4rolle').appendChild(e)}e.textContent=m}
function holSeite(k){var p=SEITEN[k];if(p&&(p.v===VER||p.holt===VER))return;if(HOLT>=2)return;if(!p)p=SEITEN[k]={v:-1,z:null};p.holt=VER;HOLT++;MESS.seiten++;var v=VER,schl=S.regal+S.sort+S.filter;
 frage({was:'seite',regal:S.regal,sort:S.sort,filter:S.filter,ab:k*SEITE,n:SEITE}).then(function(r){HOLT--;if(!r||schl!==S.regal+S.sort+S.filter){anstossen();return}
  if(v===VER){p.z=r.zeilen;p.v=v}else p.holt=-1;if(v===VER&&r.gesamt!==GES){GES=r.gesamt;el('.wk4hoch').style.height=GES*ZH+'px';listeKopf()}if(v===VER)leer(GES?'':TX['liste.leer'][S.filter]);SEITEN[k]=p;
  var K=Object.keys(SEITEN);if(K.length>14){var m=Math.floor(el('.wk4rolle').scrollTop/ZH/SEITE);K.sort(function(a,b){return Math.abs(b-m)-Math.abs(a-m)}).slice(0,K.length-14).forEach(function(x){delete SEITEN[x]})}
  zeilenNeu()},function(){HOLT--;p.holt=-1;anstossen()})}
function anstossen(){if(OFFEN&&S.sicht==='liste'&&!RAF)RAF=root.requestAnimationFrame(zeichne)}
function zeilenBauen(){var R=el('.wk4rolle'),n=Math.ceil(R.clientHeight/ZH)+3,H=el('.wk4hoch');if(POOL.length<n)while(POOL.length<n)POOL.push(zeileBauen(H));else while(POOL.length>n)H.removeChild(POOL.pop().el);POOL.forEach(function(z){z.nr=-1});zeichne()}
function zeileBauen(H){var e=D.createElement('div');e.className='wk4z';e.innerHTML='<button class="wk4zb" data-wk4="zeile"><canvas width="112" height="128"></canvas><span class="wk4tx"><b></b><span></span><em></em></span><u></u></button><button class="wk4ab" data-wk4="ab" aria-label="'+ESC(t('ab.lang'))+'">'+ESC(t('ab'))+'</button>';H.appendChild(e);
 var T=e.querySelector('.wk4tx');return{el:e,b:e.querySelector('.wk4zb'),cv:e.querySelector('canvas'),n:T.children[0],w:T.children[1],m:T.children[2],u:e.querySelector('u'),ab:e.querySelector('.wk4ab'),nr:-1,k:'',s:null,bild:''}}
function zeilenNeu(){if(OFFEN&&S.sicht==='liste')zeichne()}
function zeichne(){if(RAF){root.cancelAnimationFrame(RAF);RAF=0}if(!OFFEN||S.sicht!=='liste')return;if(!POOL.length){zeilenBauen();return}var t0=jetzt(),R=el('.wk4rolle'),a=Math.max(0,Math.floor(R.scrollTop/ZH)-1),n=POOL.length,i;
 for(i=0;i<n;i++){var nr=a+i,z=POOL[nr%n];if(nr>=GES){if(z.nr!==-1||z.el.style.display!=='none'){z.nr=-1;z.k='';z.s=null;z.el.style.display='none'}continue}
  var p=SEITEN[Math.floor(nr/SEITE)],s=p&&p.z&&p.z[nr%SEITE]||null;if(!p||p.v!==VER)holSeite(Math.floor(nr/SEITE));zeileSetzen(z,nr,s)}
 var ms=jetzt()-t0;MESS.zeile++;MESS.zeilenMs+=ms;if(ms>MESS.zeilenMax)MESS.zeilenMax=ms}
function zeileSetzen(z,nr,s){if(z.nr!==nr){z.nr=nr;z.el.style.transform='translateY('+nr*ZH+'px)';z.el.style.display=''}
 var an=s&&M.has(s.id),k=s?[s.id,s.power,s.zustand,s.kills,s.pid,s.wer,s.marke,s.gold,s.name,an?1:0,MISTEN?1:0].join('|'):'-'+(MISTEN?1:0);if(z.k!==k){z.k=k;z.s=s;
  z.el.classList.toggle('an',!!an);z.el.classList.toggle('misten',MISTEN&&!!s);z.b.disabled=!s;
  if(!s){z.n.textContent='…';z.w.textContent='';z.m.textContent='';z.u.textContent='';z.cv.style.visibility='hidden';z.bild='';return}
  z.b.dataset.id=z.ab.dataset.id=s.id;z.cv.style.visibility='';z.n.textContent=name(s);z.w.textContent=t('zeile.werte',{p:s.power,z:s.zustand})+(s.kills?' · '+tz('zeile.kills',s.kills):'');
  z.m.textContent=merk(s);z.m.className=s.pid?'weg':'';z.u.textContent=an?t('zettel'):t('zeile.gold',{g:zahl(s.gold)});if(MISTEN)z.b.setAttribute('aria-pressed',String(!!an));else z.b.removeAttribute('aria-pressed')}
 if(s){var b=wbKey(s);if(z.bild!==b){z.bild=malen(z.cv,s,1.5)?b:''}z.cv.style.opacity=s.pid?.45:1}}
function merk(s){var m=String(s.marke||''),L=[];if(s.pid)L.push(t('zeile.bei',{wer:wer(s)}));if(s.name||s.ng)L.push(unter(s));if(m.indexOf('f')>=0)L.push(t('marke.f'));if(m.indexOf('r')>=0)L.push(t('marke.r'));if(m.indexOf('v')>=0)L.push(t('marke.v'));if(s.src==='loot')L.push(t('marke.beute'));if(s.src==='boss')L.push(t('marke.boss'));if(s.mat)L.push(TX.mat[s.mat]||s.mat);return L.join(' · ')}
function bilderDa(){try{root.dispatchEvent(new root.CustomEvent('at3:waffenbilder'))}catch(x){}zeilenNeu();if(OFFEN&&S.sicht==='brief'&&root.AT3WAFFENBRIEF)AT3WAFFENBRIEF.bild();if(OFFEN&&BU())S.sicht==='regale'?BU().ehreBild():S.sicht==='buch'&&BU().bild();if(OFFEN&&S.sicht==='mann')AT3AUSRUESTEN.bild()}

// ── Antippen ──
function klick(e){if(e.target===P){zu();return}var b=e.target.closest?e.target.closest('[data-wk4]'):null;if(!b||b.disabled||b.tagName==='SELECT')return;var a=b.dataset.wk4,id=b.dataset.id;
 if(FR){if(a==='ja')FR(true);else if(a==='nein')FR(false);return}
 if(a==='zu')zu();else if(a==='zurueck')zurueck();else if(a==='regal')regal(id);else if(a==='brief')brief(id);else if(a==='mann')mann(0,1);else if(a==='leute')leute();else if(a.indexOf('mann')===0&&root.AT3AUSRUESTEN)AT3AUSRUESTEN.klick(a,b);else if(a.indexOf('ng8')===0){if(BU())BU().klick(a,b)}
 else if(a==='filter'){S.filter=id;listeNeu(true)}else if(a==='misten'){MISTEN=true;melde('');geaendert()}else if(a==='fertig'){MISTEN=false;geaendert()}
 else if(a==='keins'){M.clear();geaendert()}else if(a==='beste'||a==='beute')sammeln(a);else if(a==='ab')sammeln('schwaecher',id);else if(a==='senden')senden();
 else if(a==='zeile'){var z=POOL.filter(function(x){return x.s&&x.s.id===id})[0];if(MISTEN&&z)markiere(z.s);else brief(id)}
 else if(root.AT3WAFFENBRIEF)AT3WAFFENBRIEF.klick(a,b)}

// ── Öffnen ──
function zeige(){VONunten=false;if(!auf())return false;sicht('regale');uebersicht();return true}
function regal(id,o){if(!TX||!TX.regal[id]||!auf())return false;VONunten=!!(o&&o.unten);if(S.regal!==id){S.regal=id;S.filter='alle'}if(o&&o.sort)S.sort=o.sort;S.von='';sicht('liste');zeilenBauen();listeNeu(true);return true}
function brief(id,o){if(!root.AT3WAFFENBRIEF||!auf())return false;if(S.sicht!=='brief'){S.von=S.sicht;if(o&&o.unten){VONunten=true;S.von=''}}S.id=id;sicht('brief');AT3WAFFENBRIEF.oeffne(id);return true}
// GU3: Ausrüstungspuppe. Aus der Übersicht führt Zurück dorthin, von der Gladiatorkarte aus schließt es das Blatt
function mann(pid,ausListe){if(!root.AT3AUSRUESTEN||!auf())return false;VONunten=!ausListe;S.von='';melde('');sicht('mann');AT3AUSRUESTEN.auf(pid);return true}
// GM8: Einkleiden geht nur noch im Gladiatormenü. Ohne Stück: The Men, jeder Mann geht auf Gear auf, Back führt in die Übersicht. Mit Stück (Waffenbrief, „Give to …“): nur wer es tragen darf, Back führt in den Brief
function MEN8(){var M=root.AT3MEN;return root.AT3GM8&&root.AT3MANNGEAR&&M&&M.da()?M:null}
function leute(b,L){var M=MEN8();if(!M)return false;zu();
 return M.auf({seite:'gear',heim:function(){if(b)brief(b.id);else zeige()},gear:b?function(p){var x=gemein.platz(b),f=p&&p.klasse==='Fernkämpfer';return b.kind==='armor'?x==='belt'?'b':'r:'+x:x==='shield'?'z':(x==='weapon')===f?'w':'z'}:null,
  wahl:b?{id:b.id,name:name(b),leute:L,text:function(q){return q.er?t('geben.er'):q.weg?t('geben.weg'):q.k!=null?t('geben.koennen',{k:q.k}):''}}:null})}
function buch(){if(!BU()||!auf())return false;melde('');sicht('buch');BU().oeffne();return true}      // NG8: Verzeichnis
// Unter Tage: Regal oder Vitrine antippen. Nur wenn dort schon echte Stücke hängen, führt die Vitrine in den Waffenbrief (Musterstück: Karte wie bisher)
root.addEventListener('ludus4u:tap',function(e){var id=e.detail&&e.detail.id||'',m=/^wk-(regal|vitrine)-(.+)$/.exec(id);if(!m||e.defaultPrevented||!bereit())return;
 if(m[1]==='regal'){if(regal(m[2],{unten:true}))e.preventDefault();return}var d=root.L4KAMMER&&L4KAMMER.daten(),s=d&&!d.muster&&d.vitrinen[+m[2]];if(s&&brief(s.id,{unten:true}))e.preventDefault()});

function stil(){if(D.getElementById('wk4Css'))return;var c=D.createElement('style');c.id='wk4Css';c.textContent=
 'html.wk4offen{overflow:hidden}#wk4{position:fixed;inset:0;z-index:55;background:rgba(14,12,11,.82);display:flex;justify-content:center;color:var(--tinte);font-size:20px;line-height:1.15}#wk4[hidden],#wk4 [hidden]{display:none!important}'+
 '#wk4 .wk4blatt{position:relative;display:flex;flex-direction:column;width:100%;max-width:640px;height:100%;box-sizing:border-box;background:var(--papier);border:3px solid var(--rand);box-shadow:inset 0 0 0 3px var(--papier2);padding:max(6px,env(safe-area-inset-top)) 8px max(8px,env(safe-area-inset-bottom))}'+
 '#wk4 button,#wk4 select{font-family:inherit;touch-action:manipulation}#wk4 p{margin:6px 0}#wk4 .wk4kopf{display:flex;align-items:center;gap:4px;border-bottom:2px solid var(--rand);flex:none}#wk4 .wk4ic{font-size:34px;line-height:1;width:48px;height:48px;background:none;border:0;color:var(--tinte);cursor:pointer;flex:none}'+
 '#wk4 .wk4tit{flex:1;min-width:0;text-align:center}#wk4 .wk4tit b{display:block;font-weight:normal;font-size:26px;color:var(--blut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#wk4 .wk4tit span{display:block;font-size:18px;color:var(--tinte2)}'+
 '#wk4 .wk4leib{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:0 2px}#wk4 .wk4meld{flex:none;background:var(--knopf-an);border:2px solid var(--rand);padding:6px 8px;margin:6px 0 0}'+
 '#wk4 h3{font-weight:normal;font-size:22px;color:var(--blut);margin:12px 0 4px;border-bottom:1px dotted var(--rand)}#wk4 h3 small{display:block;font-size:17px;color:var(--tinte2);font-style:italic}#wk4 .wk4gitter{display:grid;grid-template-columns:1fr 1fr;gap:6px}#wk4 .wk4vit{display:grid;gap:6px;padding-bottom:8px}#wk4 .wk4vit .wk4r[data-st="5"]{order:-1;background:#f3e2a6;border-color:#a87a1e;box-shadow:inset 0 0 0 2px #e0b23c}#wk4 .wk4vit .wk4r[data-st="5"] b:before{content:"\\2605  ";color:#a87a1e}#wk4 .wk4vit .wk4r[data-st="4"]{border-left:6px solid #8e6a22}#wk4 .wk4vit .wk4r[data-st="3"]{border-left:6px solid #7d1f1a}'+
 '#wk4 .wk4r{display:grid;grid-template-columns:1fr auto;text-align:left;background:var(--knopf);border:0;box-shadow:inset -3px -3px 0 var(--tinte2),inset 3px 3px 0 var(--knopf-an);padding:8px 10px;min-height:58px;color:var(--tinte);font-size:20px;line-height:1.1;cursor:pointer}#wk4 .wk4r b{font-weight:normal}#wk4 .wk4r i{font-style:normal}#wk4 .wk4r span{grid-column:1/3;font-size:17px;color:var(--tinte2)}#wk4 .wk4r.leer{background:var(--papier2);opacity:.75}'+
 '#wk4 .wk4wahl{flex:none;padding:6px 0;border-bottom:1px dotted var(--rand)}#wk4 .wk4wahl label{display:flex;align-items:center;gap:8px}#wk4 select{flex:1;font-size:20px;min-height:44px;background:var(--knopf-an);color:var(--tinte);border:2px solid var(--rand);border-radius:0;padding:4px 8px}#wk4 .wk4fil{display:flex;gap:5px;margin-top:6px}#wk4 .wk4fil .knopf{flex:1;min-height:44px;padding:6px 2px}#wk4 [aria-pressed=true].knopf{background:var(--knopf-an);box-shadow:inset 3px 3px 0 var(--tinte2)}'+
 '#wk4 .wk4rolle{position:relative}#wk4 .wk4hoch{position:relative;overflow:hidden}#wk4 .wk4leer{padding:16px 8px;text-align:center}#wk4 .wk4z{position:absolute;left:0;right:0;top:0;height:'+ZH+'px;display:flex;box-sizing:border-box;border-bottom:1px dotted var(--rand);contain:strict}'+
 '#wk4 .wk4zb{position:relative;flex:1;min-width:0;display:flex;align-items:center;gap:8px;text-align:left;background:none;border:0;padding:0 4px;color:var(--tinte);font-size:20px;line-height:1.1;cursor:pointer}#wk4 .wk4zb:disabled{color:var(--tinte2)}#wk4 .wk4z canvas{width:56px;height:64px;flex:none}'+
 '#wk4 .wk4tx{flex:1;min-width:0}#wk4 .wk4tx>*{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:normal;font-style:normal}#wk4 .wk4tx span{font-size:18px}#wk4 .wk4tx em{font-size:17px;color:var(--tinte2)}#wk4 .wk4tx em.weg{color:var(--blut)}#wk4 .wk4z u{text-decoration:none;flex:none;font-size:18px;min-width:44px;text-align:right}'+
 '#wk4 .wk4z.an{background:rgba(93,11,7,.13)}#wk4 .wk4z.an u{background:var(--blut);color:#f6ecd0;padding:5px 8px 5px 14px;text-align:center;transform:rotate(-5deg);clip-path:polygon(9px 0,100% 0,100% 100%,9px 100%,0 50%)}#wk4 .wk4ab{display:none;width:66px;flex:none;margin:8px 0 8px 4px;background:var(--papier2);border:1px solid var(--rand);color:var(--tinte);font-size:17px;line-height:1;cursor:pointer}#wk4 .wk4z.misten .wk4ab{display:block}'+
 '#wk4 .wk4fuss{flex:none;border-top:2px solid var(--rand);padding-top:8px}#wk4 .wk4breit{width:100%;flex:1}#wk4 .wk4sam{display:flex;gap:6px;flex-wrap:wrap}#wk4 .wk4sam .klein{flex:1 1 auto;min-height:44px;padding:6px 4px;font-size:18px}#wk4 .wk4sum{text-align:center;font-size:22px;margin:7px 0}#wk4 .wk4rot{background:var(--blut);color:#f6ecd0}#wk4 .wk4rot:disabled{opacity:.45}'+
 '#wk4 .wk4frage{position:absolute;inset:0;background:rgba(14,12,11,.6);display:flex;align-items:center;justify-content:center;padding:12px;z-index:2}#wk4 .wk4box{background:var(--papier);border:3px solid var(--rand);box-shadow:inset 0 0 0 3px var(--papier2);padding:12px 14px;max-width:420px;font-size:22px}#wk4 .wk4kn{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px!important}#wk4 .wk4kn .knopf{flex:1 1 auto}';
 D.head.appendChild(c)}

var gemein;
root.AT3WAFFENLISTE={leute:leute,menue:MEN8,bereit:bereit,laden:BEREIT,zeige:zeige,regal:regal,brief:brief,mann:mann,buch:buch,zu:zu,zurueck:zurueck,offen:function(){return OFFEN},lage:function(){return{sicht:S.sicht,regal:S.regal,sort:S.sort,filter:S.filter,id:S.id,gesamt:GES,misten:MISTEN,summe:SUM.v===MV?{n:SUM.n,gold:SUM.gold}:null,meld:MELD}},
 marken:function(){return Array.from(M.keys())},markiere:markiere,ausmisten:function(an){if(an!=null&&!!an!==MISTEN){MISTEN=!!an;geaendert()}return MISTEN},mess:MESS,probe:function(o){PROBE=o||null;KAp=null},
 _:gemein={t:t,tz:tz,zahl:zahl,ESC:ESC,tx:function(){return TX},name:name,grundName:grundName,unter:unter,wer:wer,frage:frage,tu:tu,fragen:fragen,melde:melde,titel:titel,malen:malen,el:el,warnung:warnung,zurueck:zurueck,ab:function(id){if(M.has(id))setze(id,0)},standAus:STAND_AUS,lade:lade,basis:BASIS,v:V,glad:glad,platz:function(s){return s.kind==='armor'?s.def:s.kind==='shield'?'shield':/^(javelin|throwaxe|net|bow|crossbow)$/.test(s.def)?'weapon':'secondary'},kern:kern,kampf:kampf,eine:function(x){return (Math.round(x*10)/10).toFixed(1).replace(/\.0$/,'')}}};
})(typeof self!=='undefined'?self:this);
