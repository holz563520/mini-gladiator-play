// WAS DIE DATEI TUT: N18a Zweiter Park, Hauptkern-Teil (AT3_NEUAUSRICHTUNG.md 3.1). Freigabe erst spät: erster Park voll ausgebaut (Stufe 4 „Grand Circuit“ ganz fertig
// und Arena als Great Amphitheatre), Ruhm ab 100 (jeder weitere Park +10, höchstens 150) und Kontrollstufe 2 in einem Ort; vorher kein Knopf und kein Hinweis.
// Dann steht in der Leiste „My Places“ der Knopf „Lease a new site“: Bauplatz ist die Kartenmitte (wie „Mark this spot“), nächster Ort aus dem Bildkern, Prüfung,
// Handgeld, Pacht, Verwalter und Startbudget aus dem Weltkern (parks.js), Unterschrift schickt parkGruenden. Alle Parks stehen in der Gruppe „Arena Parks“
// (spiel.js mpParks), zweites Antippen schaltet um (parkWechsel) und fährt hin. spiel.js fragt aktiv() für den Komplettbau-Auftrag des aktiven Parks.
// Kontrollstufen gibt es im Spiel noch nicht (W 6.1): kontrolle(fn) / kontrolleOrt(fn) hängen sie später an, bis dahin 0. Zum Ausprobieren ?n18frei=1.
// Kosten: nichts je Bild. Die Liste (höchstens 8 Einträge) holt eine Frage beim Weltkern, beim Start, nach Befehlen und beim Öffnen der Leiste (höchstens alle 2 s).
// N18c1: ab zwei Parks Knopf „Move gold“ in „My Places“: von, nach, Betrag, Befehl parkGold. Notausschalter ?n18c1=0 (kein Knopf).
// N18c2a: ab zwei Parks Knopf „Send gladiators“: aus welchem Park, wer (bis zu 8), wohin, Befehl parkReise; Züge unterwegs mit Ankunft. Notausschalter ?n18c2=0 (kein Knopf).
// N18c3: ab zwei Parks Knopf „Send animals & goods“: aus welchem Park, gefangene Tiere und Hunde (zusammen bis maxt), sechs Waren in Stufen (zusammen bis maxw),
// wohin, Befehl parkFracht; Karren unterwegs mit Ankunft, Parkzeile zeigt Tiere und Waren vor Ort. Notausschalter ?n18c3=0 (kein Knopf).
// N18c4: ab zwei Parks Knöpfe „Hold a tournament“ und „Send on tour“ aus parkturnier-ui.js (lädt nach, nutzt den Dialog hier über PT). Notausschalter ?n18c4=0.
// LB4 (LUDUSBAU_FAHRPLAN.md): Park-Bau stillgelegt (bauAus von spiel.js): kein „Lease a new site“; vorhandene Parks, Umschalten, Gold, Reisen und Fracht bleiben. ?park=1 wie vorher.
// Notausschalter ?n18a=0 (spiel.js lädt die Datei dann nicht, der Weltkern lehnt die Befehle ab).
(function(){'use strict';
var TX={}, O=null, L=null, HOL=0, LAEUFT=false, KON=function(){return 0}, KONORT=function(){return 0}, FREI=/[?&]n18frei=1/.test(location.search), DLG=null, PLATZ=null, BUD=0, LETZT='';
var RUHM0=100, RUHM_JE=10, RUHM_MAX=150, VOLL=4;
function t(k,w){var s=TX[k];if(s==null)s=k;if(w)for(var n in w)s=s.replace('{'+n+'}',w[n]);return s}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function zahl(n){return String(Math.max(0,Math.round(n||0))).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
function M(){return window.AT3MEINEORTE}
function K(){return O&&O.karte?O.karte():null}
function verw(vn){var V=TX.verwalter;return Array.isArray(V)&&vn>=0?V[vn%V.length]:''}
function parkName(p){return p.name||(p.id===0?t('park.erster'):t('park.neu',{ort:p.ort||'?'}))}

// ── Liste vom Weltkern ──
function holen(dann){if(LAEUFT||!O.kern()||!O.kern().leute)return;LAEUFT=true;HOL=Date.now();
 O.kern().leute({frage:'parks'}).then(function(d){LAEUFT=false;var r=d&&d.parks;if(!r||r.aus)return;var s=JSON.stringify(r);L=r;if(r.n.length>1)kampfStart();if(s!==LETZT){LETZT=s;if(M()&&M().neu)M().neu();knopfNeu()}if(dann)dann(r)},function(){LAEUFT=false})}
// N18b2: sobald es einen zweiten Park gibt, Kämpfe ruhender Gruben rechnen lassen (parkkampf.js: eine kleine Frage alle 2 s, höchstens ein Kampf zugleich). Notausschalter ?n18b2=0
var KSTART=/[?&]n18b2=0|[?&]n18b=0|[?&]n12k1c=0/.test(location.search);
function kampfStart(){if(KSTART||!O.skript||!O.anschluss)return;KSTART=true;Promise.all([O.skript('kampfgrube-betrieb.js','AT3KAMPFGRUBEBETRIEB'),O.skript('parkkampf.js','AT3PARKKAMPF')]).then(function(){
  window.AT3PARKKAMPF.hauptkern({frage:function(){return O.kern().leute({frage:'parkkampf'}).then(function(d){return d&&d.kampf})},befehl:function(a,w){return O.kern().befehl(a,w)},anschluss:O.anschluss,v:O.v})},function(e){KSTART=false;console.warn('Parks:',e)})}
function aktiv(){if(!L||L.n.length<2)return null;for(var i=0;i<L.n.length;i++)if(L.n[i].akt)return L.n[i];return null}
// Einträge für „Arena Parks“ (nur wenn es mehr als einen gibt; sonst bleibt spiel.js beim bisherigen Eintrag)
function parks(){if(Date.now()-HOL>2000)holen();if(!L||L.n.length<2)return null;
 return L.n.map(function(p){var z=p.akt?t('zeile.hier',{gold:zahl(p.gold)}):p.vn<0?t('zeile.eigen',{gold:zahl(p.gold)}):t('zeile.ruht',{gold:zahl(p.gold),pacht:zahl(p.pacht+p.lohn),verw:verw(p.vn)});
  if(p.rueck)z+=t('zeile.rueck',{gold:zahl(p.rueck)});if(p.stufe)z+=t('zeile.stufe',{n:p.stufe});
  var gb=L.gr&&L.gr.bei&&L.gr.bei[p.id];if(gb&&gb.length)z+=t('zeile.glad',{n:gb.length});      // N18c2a
  var fb=L.fr&&!L.fr.aus&&L.fr.bei&&L.fr.bei[p.id];if(fb){var fn=(fb.t||[]).length+(fb.h||[]).length,fm=summe(fb.w);if(fn||fm)z+=t('zeile.fracht',{n:fn,m:zahl(fm)})}      // N18c3
  return{id:'p'+p.id,x:p.x+.5,y:p.y+.5,name:parkName(p),zeile:z,nochmal:p.akt?'':t('nochmal'),oeffne:function(){wechsel(p.id)}}})}
function wechsel(id){var a=aktiv();if(a&&a.id===id)return;O.kern().befehl('parkWechsel',{id:id});setTimeout(function(){holen()},400)}

// ── Freigabe (Plan 3.1): erster Park voll ausgebaut, Ruhm, Kontrollstufe 2 ──
function vollAusgebaut(){var a=aktiv();if(a&&a.id!==0)return false;var k=O.komplett(),g=O.glad(),A=g&&g.arena;
 return!!(k&&k.stufe>=VOLL&&k.bauten&&k.bauten.length&&k.bauten.every(function(b){return b.fertig})&&A&&A.gross)}
function frei(){if(O&&O.bauAus)return false;var n=L?Math.max(1,L.n.length):1,max=L?L.max:8;if(n>=max)return false;if(FREI)return true;
 var voll=n>1||vollAusgebaut();return voll&&(O.ruhm()|0)>=Math.min(RUHM_MAX,RUHM0+RUHM_JE*(n-1))&&(KON()|0)>=2}
var KNOPF=null;
function knopfNeu(){var box=document.querySelector('#mpLeiste .mp-knoepfe');if(!box)return;
 if(!KNOPF){KNOPF=document.createElement('button');KNOPF.id='prkNeu';KNOPF.className='knopf';KNOPF.textContent=t('knopf');KNOPF.onclick=oeffnen;var zu=box.querySelector('#mpZu');box.insertBefore(KNOPF,zu||null)}
 KNOPF.hidden=!frei();
 if(!GAUS&&!GKNOPF){GKNOPF=document.createElement('button');GKNOPF.id='prkGold';GKNOPF.className='knopf';GKNOPF.textContent=t('gold.knopf');GKNOPF.onclick=goldAuf;box.insertBefore(GKNOPF,KNOPF)}
 if(GKNOPF)GKNOPF.hidden=!L||L.n.length<2;
 if(!RAUS&&!RKNOPF){RKNOPF=document.createElement('button');RKNOPF.id='prkReise';RKNOPF.className='knopf';RKNOPF.textContent=t('reise.knopf');RKNOPF.onclick=reiseAuf;box.insertBefore(RKNOPF,GKNOPF||KNOPF)}
 if(RKNOPF)RKNOPF.hidden=!L||L.n.length<2||!L.gr||!!L.gr.aus;
 if(!FAUS&&!FKNOPF){FKNOPF=document.createElement('button');FKNOPF.id='prkFracht';FKNOPF.className='knopf';FKNOPF.textContent=t('fracht.knopf');FKNOPF.onclick=frachtAuf;box.insertBefore(FKNOPF,RKNOPF||GKNOPF||KNOPF)}      // N18c3
 if(FKNOPF)FKNOPF.hidden=!L||L.n.length<2||!L.fr||!!L.fr.aus;
 ptKnoepfe(box)}
// N18c4: Turniere und Gastspiele zwischen den Parks (parkturnier-ui.js, erst geladen, wenn es zwei Parks und das Kurzbild tu gibt; Dialog #prkDlg mitbenutzt). Notausschalter ?n18c4=0
var PTAUS=/[?&]n18c4=0|[?&]n18a=0/.test(location.search), PTLAD=false, PT={box:function(){dlgDa();DLG.hidden=false;return DLG.querySelector('.prk-box')},zu:function(){zu()},holen:function(f){LAEUFT=false;holen(f)},
 liste:function(){return L},parkName:parkName,kern:function(){return O.kern()},json:function(f){return O.json(f)},glad:function(){return O.glad()}};
function ptKnoepfe(box){if(PTAUS)return;var U=window.AT3PARKTURNIERUI;if(U)return U.knoepfe(box,L,PT);
 if(!PTLAD&&O.skript&&O.json&&L&&L.n.length>1&&L.tu&&!L.tu.aus){PTLAD=true;O.skript('parkturnier-ui.js','AT3PARKTURNIERUI').then(function(){knopfNeu()},function(e){PTLAD=false;console.warn('Parks:',e)})}}

// ── Dialog: Bauplatz = Kartenmitte ──
var STIL='#prkDlg{position:fixed;left:0;right:0;bottom:0;z-index:46;display:flex;justify-content:center;padding:0 6px max(6px,env(safe-area-inset-bottom));pointer-events:none}'+
 '#prkDlg[hidden]{display:none}#prkDlg .prk-box{width:min(520px,100%);max-height:70vh;overflow-y:auto;pointer-events:auto;padding:8px 12px}'+
 '#prkDlg h2{font-size:22px;margin:0 0 2px}#prkDlg p{margin:4px 0;font-size:17px}#prkDlg .prk-brief{font-style:italic}#prkDlg .prk-unter{font-size:15px;color:var(--tinte2)}'+
 '#prkDlg .prk-grund{color:var(--blut,#8a1c1c);font-weight:bold}#prkDlg .prk-bud{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}#prkDlg .prk-bud .knopf{min-width:72px}#prkDlg .prk-bud .knopf[aria-pressed=true]{background:var(--tinte,#2a1a10);color:var(--papier,#d8c49a)}'+
 '#prkDlg .prk-knoepfe{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end;margin-top:6px}#prkDlg .knopf{min-height:44px}';
function mitte(){var k=K(),c=k&&k.kamera?k.kamera():null,W=window.AT3KARTE;if(!c||!W)return null;var x=c.x,y=c.y;
 if(c.globus){x=((c.globus.lon/(2*Math.PI))%1+1)%1*W.WX;y=(.5-c.globus.lat/Math.PI)*W.WY}return[Math.floor(x),Math.max(0,Math.min(W.WY-1,Math.floor(y)))]}
function dlgDa(){if(M()&&M().zu)M().zu();if(!DLG){var st=document.createElement('style');st.textContent=STIL;document.head.appendChild(st);
  DLG=document.createElement('div');DLG.id='prkDlg';DLG.setAttribute('role','dialog');DLG.setAttribute('aria-label',t('titel'));DLG.innerHTML='<div class="papier prk-box"></div>';document.body.appendChild(DLG)}}
function oeffnen(){if(O&&O.bauAus)return;dlgDa();DLG.hidden=false;pruefen()}
function zu(){if(DLG)DLG.hidden=true}
// ── N18c1: Gold von Kasse zu Kasse ──
var GAUS=/[?&]n18c1=0/.test(location.search), GKNOPF=null, GV=0, GN=1, GB=0, BETRAG=[100,1000,5000,20000];
function goldAuf(){dlgDa();DLG.hidden=false;var a=aktiv();GV=a?a.id:0;GN=-1;GB=0;DLG.querySelector('.prk-box').innerHTML='<p>'+esc(t('gold.zaehlt'))+'</p>';LAEUFT=false;holen(function(){goldMalen('')})}
function goldMalen(meld){var box=DLG.querySelector('.prk-box'),N=L.n,v=N[GV]||N[0];GV=v.id;if(GN===GV||!N[GN])GN=N[GV===0?1:0].id;
 var B=BETRAG.filter(function(b){return b<v.gold});if(v.gold>0)B.push(v.gold);if(B.indexOf(GB)<0)GB=B[0]||0;
 function reihe(k,id,ohne){return'<div class="prk-bud">'+N.filter(function(p){return p.id!==ohne}).map(function(p){return'<button class="knopf klein" data-'+k+'="'+p.id+'" aria-pressed="'+(p.id===id)+'">'+esc(parkName(p)+' · '+zahl(p.gold))+'</button>'}).join('')+'</div>'}
 box.innerHTML='<h2>'+esc(t('gold.titel'))+'</h2><p class="prk-brief">'+esc(t('gold.brief'))+'</p>'+(meld?'<p>'+esc(meld)+'</p>':'')+'<p>'+esc(t('gold.von'))+'</p>'+reihe('v',GV,-1)+'<p>'+esc(t('gold.nach'))+'</p>'+reihe('n',GN,GV)+
  (N[GN].rueck?'<p class="prk-unter">'+esc(t('gold.rueck',{gold:zahl(N[GN].rueck)}))+'</p>':'')+
  (B.length?'<p>'+esc(t('gold.betrag'))+'</p><div class="prk-bud">'+B.map(function(b){return'<button class="knopf klein" data-g="'+b+'" aria-pressed="'+(b===GB)+'">'+esc(b===v.gold?t('gold.alles',{gold:zahl(b)}):zahl(b))+'</button>'}).join('')+'</div>':'<p class="prk-grund">'+esc(t('gold.leer'))+'</p>')+
  '<div class="prk-knoepfe">'+(GB?'<button class="knopf" id="prkSchick">'+esc(t('gold.ja'))+'</button>':'')+'<button class="knopf" id="prkZu">'+esc(t('zu'))+'</button></div>';
 [].forEach.call(box.querySelectorAll('[data-v],[data-n],[data-g]'),function(b){b.onclick=function(){if(b.dataset.v)GV=+b.dataset.v;else if(b.dataset.n)GN=+b.dataset.n;else GB=+b.dataset.g;goldMalen('')}});
 box.querySelector('#prkZu').onclick=zu;if(GB)box.querySelector('#prkSchick').onclick=function(){this.disabled=true;var w={von:GV,nach:GN,gold:GB};O.kern().befehl('parkGold',w);
  setTimeout(function(){LAEUFT=false;holen(function(r){goldMalen(r.meld==='moved'?t('gold.fertig',{gold:zahl(w.gold),name:parkName(r.n[w.nach])}):t('gold.knapp'))})},500)}}
// ── N18c2a: Gladiatoren zwischen den Parks ──
var RAUS=/[?&]n18c2=0|[?&]n18a=0/.test(location.search), RKNOPF=null, RV=0, RN=-1, RW=[];
function reiseAuf(){dlgDa();DLG.hidden=false;var a=aktiv();RV=a?a.id:0;RN=-1;RW=[];DLG.querySelector('.prk-box').innerHTML='<p>'+esc(t('reise.zaehlt'))+'</p>';LAEUFT=false;holen(function(){reiseMalen('')})}
function leuteVon(id){var R=L.gr||{};if(id!==0)return(R.bei&&R.bei[id]||[]).filter(function(e){return!e.ruht});var G=O.glad(),P=G&&G.per||{};
 return(R.frei||[]).map(function(pid){var p=P[pid];return p?{id:pid,name:p.name,hp:p.hp==null?100:p.hp}:null}).filter(Boolean)}
function reiseMalen(meld){var box=DLG.querySelector('.prk-box'),N=L.n,R=L.gr||{},v=N[RV]||N[0];RV=v.id;if(RN===RV||!N[RN])RN=N[RV===0?1:0].id;
 var V=leuteVon(RV),mx=R.maxt||8;RW=RW.filter(function(id){return V.some(function(e){return e.id===id})});
 function reihe(k,id,ohne){return'<div class="prk-bud">'+N.filter(function(p){return p.id!==ohne}).map(function(p){var n=p.id===0?null:(R.bei&&R.bei[p.id]||[]).length;
  return'<button class="knopf klein" data-'+k+'="'+p.id+'" aria-pressed="'+(p.id===id)+'">'+esc(parkName(p)+(n!=null?' · '+n:''))+'</button>'}).join('')+'</div>'}
 var h='<h2>'+esc(t('reise.titel'))+'</h2><p class="prk-brief">'+esc(t('reise.brief'))+'</p>'+(meld?'<p>'+esc(meld)+'</p>':'')+'<p>'+esc(t('reise.von'))+'</p>'+reihe('v',RV,-1);
 h+='<p>'+esc(t('reise.wer',{n:mx}))+'</p>';
 if(V.length)h+='<div class="prk-bud">'+V.map(function(e){return'<button class="knopf klein" data-w="'+e.id+'" aria-pressed="'+(RW.indexOf(e.id)>=0)+'">'+esc(e.name+(e.hp<100?' ('+e.hp+'%)':''))+'</button>'}).join('')+'</div>';
 else h+='<p class="prk-grund">'+esc(t(RV===0?'reise.leer0':'reise.leer'))+'</p>';
 h+='<p>'+esc(t('reise.nach'))+'</p>'+reihe('n',RN,RV);
 if(R.zug&&R.zug.length){h+='<p>'+esc(t('reise.unterwegs'))+'</p>';
  R.zug.forEach(function(z){var std=Math.max(0,Math.round((z.an-(L.tick!=null?L.tick:z.ab))/500));h+='<p class="prk-unter">'+esc(t('reise.zug',{n:z.L.length,von:parkName(N[z.von]),nach:parkName(N[z.nach]),h:std,namen:z.L.map(function(e){return e.name}).join(', ')}))+'</p>'})}
 h+='<div class="prk-knoepfe">'+(RW.length?'<button class="knopf" id="prkSchick">'+esc(t('reise.ja',{n:RW.length}))+'</button>':'')+'<button class="knopf" id="prkZu">'+esc(t('zu'))+'</button></div>';
 box.innerHTML=h;
 [].forEach.call(box.querySelectorAll('[data-v],[data-n],[data-w]'),function(b){b.onclick=function(){if(b.dataset.v){RV=+b.dataset.v;RW=[]}else if(b.dataset.n)RN=+b.dataset.n;
  else{var id=+b.dataset.w,i=RW.indexOf(id);if(i>=0)RW.splice(i,1);else if(RW.length<mx)RW.push(id)}reiseMalen('')}});
 box.querySelector('#prkZu').onclick=zu;if(RW.length)box.querySelector('#prkSchick').onclick=function(){this.disabled=true;var w={von:RV,nach:RN,ids:RW.slice()};O.kern().befehl('parkReise',w);RW=[];
  setTimeout(function(){LAEUFT=false;holen(function(r){var m=r.gr&&r.gr.meld;reiseMalen(m==='sent'?t('reise.fertig',{n:w.ids.length,name:parkName(r.n[w.nach])}):t('reise.grund.'+(m||'nobody')))})},500)}}
// ── N18c3: Tiere, Hunde und Waren zwischen den Parks (Befehl parkFracht, Weltkern parkfracht.js) ──
var FAUS=/[?&]n18c3=0|[?&]n18a=0/.test(location.search), FKNOPF=null, FV=0, FN=-1, FT=[], FH=[], FW=[0,0,0,0,0,0], STUFEN=[0,10,50,100];
function frachtAuf(){dlgDa();DLG.hidden=false;var a=aktiv();FV=a?a.id:0;FN=-1;FT=[];FH=[];FW=[0,0,0,0,0,0];DLG.querySelector('.prk-box').innerHTML='<p>'+esc(t('fracht.zaehlt'))+'</p>';LAEUFT=false;holen(function(){frachtMalen('')})}
// Startmeute aus dem Seed (Zwinger ohne Spielstand), wie spiel.js zwListe und hundfang.js zwTupel
function startMeute(){var DW=window.AT3DWI,H=DW&&DW._ui&&DW._ui.H,G=O.glad();if(!DW||!DW.zwinger||!H||!H.hunde||!H.hunde.spiel||!G||!G.wseed)return{h:[],start:null};
 var Z=DW.zwinger(null,H.hunde.spiel,G.wseed);return{h:Z.map(function(d){return{id:d.id,name:d.name}}),start:Z.map(function(d){return[String(d.id).slice(0,24),String(d.name).slice(0,40),d.seed>>>0||1,Math.max(0,Math.min(6,d.stufe|0)),d.hatz|0,d.biss|0]})}}
function frachtVon(id){var F=L.fr||{},w0=[0,0,0,0,0,0];if(id!==0){var b=F.bei&&F.bei[id]||{};return{t:b.t||[],h:b.h||[],w:b.w||w0,grund:'',start:null}}
 var f=F.frei||{},h=f.h,st=null;if(h===null){var s=startMeute();h=s.h;st=s.start}return{t:f.t||[],h:h||[],w:f.w||w0,grund:f.grund||'',start:st}}
function summe(a){var s=0;(a||[]).forEach(function(x){s+=x|0});return s}
function frachtMalen(meld){var box=DLG.querySelector('.prk-box'),N=L.n,F=L.fr||{},v=N[FV]||N[0];FV=v.id;if(FN===FV||!N[FN])FN=N[FV===0?1:0].id;
 var V=frachtVon(FV),mxt=F.maxt||8,mxw=F.maxw||500,WN=TX.waren||[];
 FT=FT.filter(function(id){return V.t.some(function(e){return e.id===id})});FH=FH.filter(function(id){return V.h.some(function(e){return e.id===id})});
 for(var i=0;i<6;i++)FW[i]=Math.max(0,Math.min(FW[i]|0,V.w[i]|0));
 function reihe(k,id,ohne){return'<div class="prk-bud">'+N.filter(function(p){return p.id!==ohne}).map(function(p){return'<button class="knopf klein" data-'+k+'="'+p.id+'" aria-pressed="'+(p.id===id)+'">'+esc(parkName(p))+'</button>'}).join('')+'</div>'}
 var h='<h2>'+esc(t('fracht.titel'))+'</h2><p class="prk-brief">'+esc(t('fracht.brief'))+'</p>'+(meld?'<p>'+esc(meld)+'</p>':'')+'<p>'+esc(t('fracht.von'))+'</p>'+reihe('v',FV,-1);
 h+='<p>'+esc(t('fracht.tiere',{n:mxt}))+'</p>';
 if(V.t.length||V.h.length)h+='<div class="prk-bud">'+V.t.map(function(e){var a=TX['tier.'+e.art];return'<button class="knopf klein" data-ft="'+esc(e.id)+'" aria-pressed="'+(FT.indexOf(e.id)>=0)+'">'+esc(e.name+(a?' · '+a:''))+'</button>'}).join('')+
  V.h.map(function(e){return'<button class="knopf klein" data-fh="'+esc(e.id)+'" aria-pressed="'+(FH.indexOf(e.id)>=0)+'">'+esc(e.name+' · '+t('fracht.hund'))+'</button>'}).join('')+'</div>';
 else h+='<p class="prk-grund">'+esc(t('fracht.tiere.leer'))+'</p>';
 if(V.grund)h+='<p class="prk-unter">'+esc(t('fracht.grund.'+V.grund))+'</p>';
 var da=V.w.some(function(x){return x>0}),sw=summe(FW);h+='<p>'+esc(t('fracht.waren',{n:zahl(mxw)}))+'</p>';
 if(!da)h+='<p class="prk-grund">'+esc(t('fracht.waren.leer'))+'</p>';
 else for(i=0;i<6;i++){var hat=V.w[i]|0;if(!hat)continue;var cap=Math.min(hat,Math.max(0,mxw-(sw-FW[i]))),S=STUFEN.filter(function(s){return s===0||s<cap});if(cap>0)S.push(cap);
  h+='<p class="prk-unter">'+esc(t('fracht.ware',{ware:WN[i]||'?',n:zahl(hat)}))+'</p><div class="prk-bud">'+S.map(function(s,j){var last=cap>0&&j===S.length-1;
   return'<button class="knopf klein" data-fw="'+i+':'+s+'" aria-pressed="'+(FW[i]===s)+'">'+esc(last?t(cap===hat?'fracht.alles':'fracht.max',{n:zahl(s)}):zahl(s))+'</button>'}).join('')+'</div>'}
 h+='<p>'+esc(t('fracht.nach'))+'</p>'+reihe('n',FN,FV);
 if(F.zug&&F.zug.length){h+='<p>'+esc(t('fracht.unterwegs'))+'</p>';
  F.zug.forEach(function(z){var std=Math.max(0,Math.round((z.an-(L.tick!=null?L.tick:z.ab))/500)),T=(z.t||[]).concat(z.h||[]),was=[];
   if(T.length)was.push(t('fracht.was.t',{n:T.length}));if(summe(z.w))was.push(t('fracht.was.w',{n:zahl(summe(z.w))}));
   h+='<p class="prk-unter">'+esc(t('fracht.zug',{was:was.join(', '),von:parkName(N[z.von]||{id:-1}),nach:parkName(N[z.nach]||{id:-1}),h:std})+(T.length?': '+T.map(function(e){return e.name}).join(', '):''))+'</p>'})}
 var ok=FT.length||FH.length||summe(FW)>0;
 h+='<div class="prk-knoepfe">'+(ok?'<button class="knopf" id="prkSchick">'+esc(t('fracht.ja'))+'</button>':'')+'<button class="knopf" id="prkZu">'+esc(t('zu'))+'</button></div>';
 box.innerHTML=h;
 [].forEach.call(box.querySelectorAll('[data-v],[data-n],[data-ft],[data-fh],[data-fw]'),function(b){b.onclick=function(){var d=b.dataset,A,id,k;
  if(d.v){FV=+d.v;FT=[];FH=[];FW=[0,0,0,0,0,0]}else if(d.n)FN=+d.n;
  else if(d.fw){k=d.fw.split(':');FW[+k[0]]=+k[1]}
  else{A=d.ft!=null?FT:FH;id=d.ft!=null?d.ft:d.fh;k=A.indexOf(id);if(k>=0)A.splice(k,1);else if(FT.length+FH.length<mxt)A.push(id)}frachtMalen('')}});
 box.querySelector('#prkZu').onclick=zu;if(ok)box.querySelector('#prkSchick').onclick=function(){this.disabled=true;
  var w={von:FV,nach:FN,tiere:FT.slice(),hunde:FH.slice(),w:FW.slice(),start:FV===0&&FH.length?V.start:null};O.kern().befehl('parkFracht',w);FT=[];FH=[];FW=[0,0,0,0,0,0];
  setTimeout(function(){LAEUFT=false;holen(function(r){var m=r.fr&&r.fr.meld;frachtMalen(m==='sent'?t('fracht.fertig',{name:parkName(r.n[w.nach])}):t('fracht.grund.'+(m||'invalid')))})},500)}}
function pruefen(){var m=mitte(),box=DLG.querySelector('.prk-box');PLATZ=null;
 box.innerHTML='<h2>'+esc(t('titel'))+'</h2><p class="prk-brief">'+esc(t('brief'))+'</p><p>'+esc(t('pruefe'))+'</p>';
 if(!m){malen(null,null,{ok:false,grund:'no_world'});return}var k=K();
 var ortQ=k&&k.frage?k.frage('stadt',{x:m[0]+.5,y:m[1]+.5,Z:256,T:400,mini:false}).then(function(a){return a&&a.ort||null},function(){return null}):Promise.resolve(null);
 Promise.all([ortQ,O.kern().leute({frage:'parks',platz:{x:m[0],y:m[1]}})]).then(function(x){var r=x[1]&&x[1].parks;if(r&&!r.aus)L=r;malen(m,x[0],r&&r.pruef||{ok:false,grund:r&&r.aus?'aus':'no_world'})},function(){malen(m,null,{ok:false,grund:'no_world'})})}
function malen(m,ort,p){var box=DLG.querySelector('.prk-box'),gold=L&&L.gold!=null?L.gold:O.gold(),h='<h2>'+esc(t('titel'))+'</h2><p class="prk-brief">'+esc(t('brief'))+'</p><p class="prk-unter">'+esc(t('unter'))+'</p>';
 var on=ort&&ort.name?ort.name:'',kon=ort&&ort.k!=null&&(KONORT(ort.k)|0)>=1?1:0;
 h+='<p>'+esc(on?t('ort',{ort:on}):t('ort.keins'))+'</p>';
 if(!p.ok){h+='<p class="prk-grund">'+esc(t('grund.'+p.grund,{n:L?L.max:8}))+'</p>'}
 else{var hg=p.handgeld,pa=L.pacht[kon];
  if(on)h+='<p>'+esc(t('herr',{ort:on}))+'</p>';
  h+='<p>'+esc(t('handgeld',{gold:zahl(hg)}))+'</p><p>'+esc(t(kon?'pacht.billig':'pacht',{gold:zahl(pa)}))+'</p><p>'+esc(t('lohn',{gold:zahl(L.lohn)}))+'</p>';
  h+='<p>'+esc(t('kasse',{gold:zahl(gold)}))+'</p><p>'+esc(t('budget'))+'</p><div class="prk-bud">';
  var B=L.budgets.filter(function(b){return hg+b<=gold});if(B.indexOf(BUD)<0)BUD=B.length?B[B.length>1?1:0]:0;
  B.forEach(function(b){h+='<button class="knopf klein" data-b="'+b+'" aria-pressed="'+(b===BUD)+'">'+esc(t('budget.n',{gold:zahl(b)}))+'</button>'});h+='</div>';
  if(!B.length)h+='<p class="prk-grund">'+esc(t('grund.no_gold'))+'</p>';else PLATZ={x:m[0],y:m[1],kon:kon,ort:on.slice(0,60),name:t('park.neu',{ort:on||'?'}).slice(0,60)}}
 h+='<div class="prk-knoepfe">'+(PLATZ?'<button class="knopf" id="prkJa">'+esc(t('unterschreiben'))+'</button>':'')+'<button class="knopf" id="prkNochmal">'+esc(t('anders'))+'</button><button class="knopf" id="prkZu">'+esc(t('zu'))+'</button></div>';
 box.innerHTML=h;
 [].forEach.call(box.querySelectorAll('[data-b]'),function(b){b.onclick=function(){BUD=+b.dataset.b;[].forEach.call(box.querySelectorAll('[data-b]'),function(c){c.setAttribute('aria-pressed',String(c===b))})}});
 box.querySelector('#prkZu').onclick=zu;box.querySelector('#prkNochmal').onclick=pruefen;if(PLATZ)box.querySelector('#prkJa').onclick=gruenden}
function gruenden(){var P=PLATZ;if(!P)return;var p0=O.park0();var w={x:P.x,y:P.y,budget:BUD,kon:P.kon,ort:P.ort,name:P.name};if(p0){w.x0=Math.floor(p0.x);w.y0=Math.floor(p0.y)}
 O.kern().befehl('parkGruenden',w);var box=DLG.querySelector('.prk-box');box.innerHTML='<p>'+esc(t('pruefe'))+'</p>';
 setTimeout(function(){holen(function(r){var a=null;r.n.forEach(function(p){if(p.akt)a=p});
  if(r.meld==='founded'&&a&&a.x===P.x&&a.y===P.y){box.innerHTML='<h2>'+esc(t('titel'))+'</h2><p>'+esc(t('gegruendet',{name:P.name}))+'</p><div class="prk-knoepfe"><button class="knopf" id="prkZu">'+esc(t('zu'))+'</button></div>';
   box.querySelector('#prkZu').onclick=zu;var k=K();if(k)k.geh(P.x+.5,P.y+.5,1)}
  else malen([P.x,P.y],{name:P.ort},{ok:false,grund:r.meld||'invalid'})})},500)}

function starten(o){O=o;if(o.kontrolle)KON=o.kontrolle;
 return(o.json?o.json('sprache/parks-en.json').then(function(d){TX=d.texte||{}},function(){}):Promise.resolve()).then(function(){
  if(M())M().quelle(function(){knopfNeu();return[]});holen();window.AT3PARKSUI.bereit=true})}
window.AT3PARKSUI={starten:starten,parks:parks,aktiv:aktiv,holen:holen,frei:frei,oeffnen:oeffnen,goldAuf:goldAuf,reiseAuf:reiseAuf,frachtAuf:frachtAuf,liste:function(){return L},kern:function(){return O&&O.kern()},      // kern: für Tests (Frage, Befehl, Gold)
 
 kontrolle:function(fn){if(typeof fn==='function')KON=fn},kontrolleOrt:function(fn){if(typeof fn==='function')KONORT=fn},bereit:false};
})();
