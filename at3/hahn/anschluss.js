// WAS DIE DATEI TUT: Hähne in Kampfkern und Kampffenster von Arena Theory 3.0 (Schritt HU3, HUEHNER_FAHRPLAN.md), self.AT3HAHNAN. Notausschalter ?hu=0, ?hu3=0.
// Kämpfer für KA.auftrag: {id, name, art:'rooster', herkunft, geburtsort, g:R}, R im Format von CF.createRooster (dazu rasse, skulls). auftrag.tag = Tag der Welt (steht in Wunden,
// Narben und Verlauf). Im Ergebnis hat jede Einheit art 'rooster' ihren geänderten Hahn in g.
// · buchen(): was 1.0 nach einem Kampf am Hahn vermerkt (Wunden, Narben, Erste Hilfe, Erschöpfung +35, Kämpfe, Siege, Getötete, Gelerntes, Verlauf). Läuft im Kampfkern („nur Ergebnis“)
//   und im Kampffenster („ansehen“) mit derselben Regel, je Kampf genau einmal. Die Kampfrechnung selbst bleibt 1.0 (hahn-arena.js).
// · bereit(fenster, haehne) → Promise: lädt rassen.js, zeichner.js und die Gruppendateien der gefragten Rassen und setzt die Haken an fenster.CF. Fehlt eine Datei (die Schritte HU0, HU1 und
//   HU4 entstehen nebenher), zeichnet das Original aus 1.0 weiter. Ohne Hahn wird nichts geladen.
// · vorstellen(R, {ecke, knopf}) → Promise: Nahansicht wie present in huehnerschule.js mit den fünf Vorstellungen aus 1.0 (hahn-closeup.js, beim Laden übersetzt), englisch, mit Rasse, ☠, Spruch.
// · en(text): Schlüsseltexte aus den Hahnendaten (Todesursache, Wunden, Verlauf, Güteklasse) für die Anzeige englisch; die Daten bleiben deutsch wie in 1.0. Erst nach sprache() oder vorstellen().
// Kerne: Kampfkern (nur buchen), Kampffenster und Hauptkern (nur Anzeige). Kosten: nichts je Bild; der Takt der Nahansicht läuft nur, solange sie offen ist.
(function(G){
'use strict';
var D=G.document,AN={VERSION:1},Q=G.location&&G.location.search||'',
 SRC=D&&D.currentScript&&D.currentScript.src||'',HIER=SRC.replace(/[^\/]*$/,''),AT3=HIER.replace(/hahn\/$/,''),V=(SRC.match(/[?&]v=([^&]*)/)||[])[1]||'';
AN.an=!/[?&]hu3?=0(?![0-9])/.test(Q);
function hahn(u){return !!u&&u.kind==='rooster'&&!!u.R}
AN.hatHahn=function(){return [].concat.apply([],arguments).some(function(u){return !!u&&u.kind==='rooster'})};   // Listen von Einheiten

// ---------- Nach dem Kampf (Kampfkern und Kampffenster) ----------
// b: Kampf aus AN.build, out: Ergebnis von 1.0 (AN.outcome). ohneBild: „nur Ergebnis“, dort lässt 1.0 den Abschluss (syncBack final) aus, hier wird er nachgeholt.
AN.buchen=function(M,b,out,o){
 if(!b||!out||b.at3Hahn)return;b.at3Hahn=true;o=o||{};var H=G.HahnArena,CF=G.CF,S=M.s,alt=S.battle,E={};
 out.units.forEach(function(u){E[u.key]=u});
 S.battle=b;try{if(o.ohneBild)b.actors.forEach(function(a){if(a.hahn)H.syncBack(a,true)})}finally{S.battle=alt}
 b.actors.forEach(function(a){if(!a.hahn)return;var R=a.hahn,sieg=a.team===out.winner,u=E[a.unitKey],
   gegen=b.actors.filter(function(x){return x.team!==a.team}).map(function(x){return x.hahn?x.hahn.name:x.dog?x.dog.name:x.g.name}).join(', ');
  R.fights=(R.fights||0)+1;if(sieg)R.wins=(R.wins||0)+1;else R.losses=(R.losses||0)+1;R.kills=(R.kills||0)+(a.kills||0);
  R.learning.unshift({fight:b.id,day:CF.CLOCK.day,gains:a.hs.learning});R.learning=R.learning.slice(0,20);
  if(!R.dead)R.history.unshift({day:CF.CLOCK.day,text:(sieg?'Sieg gegen ':'Niederlage gegen ')+gegen});R.history=R.history.slice(0,100);
  Object.keys(R.body).forEach(function(k){R.body[k].marks.forEach(function(m){m.time=null})});      // Uhrzeit des Geräts, zählt nach dem Kampf nicht (wie CF.Healing)
  if(u&&u.dead){u.cause=R.cause||u.cause;u.killer=R.killer||u.killer}});};
// Kalender der Hähne (CF.CLOCK, eine für alle) für die Dauer eines Kampfs auf den Tag der Welt stellen; gibt die Funktion zum Zurückstellen
AN.tag=function(t){var C=G.CF.CLOCK,alt=C.day;if(t!=null&&t===t)C.day=Math.max(0,t|0);return function(){C.day=alt}};

// ---------- Rassenzeichner laden (Seite mit Bildschirm) ----------
var geholt={};
function hole(url){return geholt[url]||(geholt[url]=new Promise(function(ja,nein){var s=D.createElement('script');s.src=url+'?v='+V;s.onload=function(){ja()};s.onerror=function(){nein(new Error(url+' fehlt'))};D.head.appendChild(s)}))}
function json(url){return geholt[url]||(geholt[url]=fetch(url+'?v='+V).then(function(r){if(!r.ok)throw new Error(url+' '+r.status);return r.json()}))}
function still(e){if(G.console)console.warn('HU3',e&&e.message||e)}
AN.bereit=function(fenster,haehne){
 if(!AN.an)return Promise.resolve(false);var W=fenster||G,Z=/[?&]hu1=0(?![0-9])/.test(Q);
 return hole(HIER+'rassen.js').catch(still).then(function(){return Z?0:hole(HIER+'zeichner.js').catch(still)}).then(function(){return !Z&&/[?&]pk9f=1(?![0-9])/.test(Q)?hole(HIER+'raster.js').catch(still):0/* PK9f: Fassung A, noch ausgeschaltet */}).then(function(){
  var B=G.AT3HAHNBILD,A=G.AT3HAHN;if(Z||!B)return false;if(W.CF)B.haken(W.CF);if(W.CF&&G.AT3HAHNRASTER)G.AT3HAHNRASTER.haken(W.CF);
  var nach=A&&A.nach||{},L={};(haehne||[]).forEach(function(R){var r=R&&R.rasse&&nach[R.rasse];if(r)L[r.grp]=1});
  if(!haehne&&A)A.RASSEN.forEach(function(r){L[r.grp]=1});var grp=Object.keys(L);
  return Promise.all(grp.map(function(g){return Promise.resolve().then(function(){return B.laden(HIER,g)}).catch(still)})).then(function(){return true})})};

// ---------- Sprache ----------
var TX=null,TR=null;
AN.sprache=function(){return (G.AT3KampfEN?Promise.resolve():hole(AT3+'kampf-en.js')).then(function(){return Promise.all([json(AT3+'sprache/kampf-en/begriffe.json'),json(AT3+'sprache/kampf-en/hahn-vorstellung.json')])}).then(function(J){
 if(!TR){TX=J[1];TR=G.AT3KampfEN.begriffe({gruppen:Object.assign({},J[0].gruppen,{Extra:TX.begriffe})})}return AN})};
AN.en=function(t){return TR&&t?TR(String(t)):t==null?'':String(t)};
function t(k,w){var s=TX.t[k];for(var n in w||{})s=s.split('{'+n+'}').join(w[n]);return s}

// ---------- Kampfwert (KW) wie Challenges.kw für Hähne, ohne MG ----------
var P={gamma:1.6,cr:.12,gr:1.5};
AN.kw=function(R){var cl=function(v,a,b){return v<a?a:v>b?b:v},s=Math.max(.05,G.CF.power(R)/20*Math.pow(Math.max(.4,R.weight)/2.6,.35)),e=P.cr*Math.pow(s,P.gr)*cl(R.blood/100,.005,1)*cl(1-R.fatigue/125,.2,1);
 return Math.round(30*Math.pow(Math.max(1e-4,e),1/P.gamma))};

// ---------- Nahansicht ----------
// Güteklassen: Häufigkeit aus quality-odds.js (400.000 Hähne aus 1.0); die Rassen haben dieselben Anteile. „So gut oder besser“ zählt darum nach Klassen, nicht nach dem Rohwert.
var TIERS=[0.00099,0.0087675,0.08925,0.20009,0.39941,0.20137,0.090125,0.008935,0.00106],KLASSE=[0,0,0,1,2,3,4,4,4];
AN.TIERS=TIERS;
function summe(von,bis){var s=0;for(var i=von;i<=bis;i++)s+=TIERS[i-1];return s}
function sterne(q){return q===1?'✖✖':q===2?'✖':q<=7?'★'.repeat(q-2)+'☆'.repeat(7-q):q===8?'★★★★★✦':'★★★★★✦✦'}
function pz(p){return p>=.1?Math.round(p*100)+' %':p>=.01?(p*100).toFixed(1)+' %':(p*100).toFixed(2)+' %'}
function einVon(p){var n=1/p;return n<1.05?t('fastJeder'):'1 in '+(n<9.95?n.toFixed(1):n<100?Math.round(n):Math.round(n/10)*10)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function closeup(){
 var F=geholt.closeup;if(F)return F;
 return geholt.closeup=(G.CF?Promise.resolve():hole(AT3+'../hahn-engine.js')).then(function(){if(G.RoosterCloseup)return;
  return Promise.all([fetch(AT3+'../hahn-closeup.js?v='+V).then(function(r){if(!r.ok)throw new Error('hahn-closeup '+r.status);return r.text()}),json(AT3+'sprache/kampf-en/hahn-closeup.json')]).then(function(x){
   var u=URL.createObjectURL(new Blob([G.AT3KampfEN.uebersetze(x[0],x[1]).src],{type:'text/javascript'}));
   return new Promise(function(ja,nein){var s=D.createElement('script');s.src=u;s.onload=function(){URL.revokeObjectURL(u);ja()};s.onerror=function(){nein(new Error('hahn-closeup'))};D.head.appendChild(s)})})})
  .catch(function(e){delete geholt.closeup;throw e})}
// Stil „Rattenpergament“ wie spiel.css (Palette A, Schrift AT3 Text). Kein Grau aus 1.0 (Thomas 22.12.2026).
var CSS='@font-face{font-family:"AT3 Text";src:url('+AT3+'fonts/at3-text-vt323.woff) format("woff");font-display:swap}'+
'.huv{--papier:#d8c499;--papier2:#b49c6c;--tinte:#24140a;--tinte2:#5f3d23;--blut:#5d0b07;--rand:#412614;--knopf:#c09a6c;--knopf-an:#f6ecd0;--nacht:#0e0c0b;--gut:#3b5517;position:fixed;inset:0;z-index:2147482000;background:var(--nacht);display:flex;justify-content:center;align-items:flex-start;overflow-y:auto;padding:calc(8px + env(safe-area-inset-top)) 8px 0;font:18px/1.2 "AT3 Text",ui-monospace,monospace;color:var(--tinte);-webkit-font-smoothing:none;box-sizing:border-box}'+
'.huv *{box-sizing:border-box}.huv-b{width:min(620px,100%);margin:auto 0;background:var(--papier);border:3px solid var(--rand);box-shadow:inset 0 0 0 3px var(--papier2);padding:12px 12px 0}.huv p{margin:0}.huv b{font-weight:normal;color:var(--blut)}.huv-e{color:var(--tinte2)}'+
'.huv-s{position:relative;margin:6px 0 8px;border:3px solid var(--rand);background:var(--nacht);line-height:0;cursor:pointer}.huv-s canvas{width:100%;height:auto;image-rendering:pixelated;display:block}'+
'.huv-z{position:absolute;left:50%;top:10%;transform:translateX(-50%) scale(.6);background:var(--knopf-an);color:var(--tinte);border:3px solid var(--rand);padding:4px 10px;font-size:24px;opacity:0;transition:.2s;line-height:1.1;white-space:nowrap}.huv-z.da{opacity:1;transform:translateX(-50%) scale(1)}.huv-z.q7,.huv-z.q8,.huv-z.q9{background:var(--blut);color:var(--knopf-an);border-color:var(--nacht)}'+
'.huv-t{opacity:0;transform:translateY(8px);transition:.4s}.huv-t.da{opacity:1;transform:none}.huv h2{margin:0;font:normal 30px/1.05 "AT3 Text",ui-monospace,monospace;color:var(--blut)}'+
'.huv-r{font-size:22px}.huv-r span{color:var(--blut);letter-spacing:.1em;margin-left:8px}.huv .huv-w{margin:0 0 6px;color:var(--tinte2)}.huv-q{font-size:20px}.huv .huv-k{margin:2px 0 6px;color:var(--tinte2)}'+
'.huv-f{border:3px solid var(--rand);background:var(--papier2);padding:6px 8px;margin:6px 0}.huv table{width:100%;border-collapse:collapse;font-size:18px}.huv th{text-align:left;font-weight:normal;padding:2px 4px;white-space:nowrap}.huv thead th{font-size:16px;color:var(--tinte2)}.huv td{padding:2px 4px}'+
'.huv td.v{text-align:right;color:var(--gut)}.huv td.c{text-align:right;color:var(--blut)}.huv .bar{width:42%;position:relative;text-align:center}.huv td.bar{background:linear-gradient(90deg,var(--tinte2),var(--tinte2)) no-repeat center/100% 8px}.huv td.bar i{display:block;height:8px;background:var(--gut)}.huv td.bar em{position:absolute;top:3px;bottom:3px;width:4px;margin-left:-2px;background:var(--blut)}.huv tbody tr{border-top:2px solid var(--papier2)}'+
'.huv-c{display:flex;flex-wrap:wrap;gap:4px;margin-top:8px}.huv-c span{background:var(--papier2);border:2px solid var(--rand);padding:1px 6px}.huv-a{position:sticky;bottom:0;display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin:10px -9px 0;padding:8px 9px calc(12px + env(safe-area-inset-bottom));background:var(--papier);border-top:3px solid var(--papier2)}'+
'.huv button{font:20px/1.1 "AT3 Text",ui-monospace,monospace;min-height:48px;padding:10px 12px;border:0;border-radius:0;background:var(--papier2);color:var(--tinte);cursor:pointer;box-shadow:inset -3px -3px 0 var(--tinte2),inset 3px 3px 0 var(--knopf-an),0 2px 0 var(--nacht)}.huv button.haupt{background:var(--knopf)}.huv button:active{background:var(--knopf-an)}';
function karte(R,o){var q=R.quality,k=KLASSE[q.tier-1],p=[summe(1,3),TIERS[3],TIERS[4],TIERS[5],summe(7,9)][k],besser=summe(q.tier,9),n=1/besser,r=(G.AT3HAHN&&G.AT3HAHN.nach||{})[R.rasse],sk=R.skulls||r&&r.skulls||0,
  band=n<1.25?0:n<2?1:n<5?2:n<20?3:n<100?4:n<1000?5:6,F=TX.fortuna[band],f1=function(v){return (Math.round(v*10)/10).toFixed(1)},pf=R.profile||{};
 return '<div class="huv-b" role="dialog" aria-label="'+esc(R.name)+'"><p class="huv-e">'+esc(o.ecke||t('ecke'))+'</p><div class="huv-s"><canvas width="320" height="200"></canvas><div class="huv-z"></div></div><div class="huv-t"><h2>'+esc(R.name)+'</h2>'+
  (r?'<p class="huv-r">'+esc(r.name)+(sk?'<span aria-label="'+sk+' of 5 skulls">'+'☠'.repeat(sk)+'</span>':'')+'</p>'+(r.text?'<p class="huv-w">“'+esc(r.text)+'”</p>':''):'')+
  '<p class="huv-q">'+sterne(q.tier)+' '+esc(AN.en(q.title))+' · '+t('guete',{q:esc(AN.en(q.label))})+'</p><p class="huv-k">'+t(r?'klasseRasse':'klasse',{k:esc(TX.klassen[k]),p:pz(p),r:r?esc(r.name):''})+'</p>'+
  '<div class="huv-f"><b>'+esc(TX.wurf[band])+'</b> · '+t('besser',{n:einVon(besser)})+'<br><b>Fortuna:</b> “'+esc(F[(R.seed>>>0)%F.length])+'”</div>'+(pf.summary?'<p class="huv-k">'+esc(AN.en(pf.summary))+'</p>':'')+
  '<table><thead><tr><th>'+t('wert')+'</th><th>'+t('ist')+'</th><th class="bar">0 ··· 50 ··· 100</th><th>'+t('soll')+'</th></tr></thead><tbody>'+Object.keys(TX.werte).map(function(s){var g=R.stats[s]!=null?'stats':'moves',v=R[g][s],c=R.caps[g][s];
   return '<tr><th>'+esc(TX.werte[s])+'</th><td class="v">'+f1(v)+'</td><td class="bar"><i style="width:'+Math.min(100,v)+'%"></i><em style="left:'+Math.min(100,c)+'%"></em></td><td class="c">'+Math.round(c)+'</td></tr>'}).join('')+'</tbody></table>'+
  '<p class="huv-c">'+[AN.en(R.appearance.plumageName),R.height+' cm · '+f1(R.weight)+' kg',t('monate',{n:R.ageMonths}),t('kw',{n:AN.kw(R)}),pf.favoriteMove?t('lieber',{m:TX.werte[pf.favoriteMove]}):''].filter(Boolean).map(function(x){return '<span>'+esc(x)+'</span>'}).join('')+'</p></div>'+
  '<div class="huv-a"><button type="button" data-hu="zeig">'+t('zeig')+'</button><button type="button" class="haupt" data-hu="fertig">'+esc(o.knopf||t('knopf'))+'</button></div></div>'}
var offen=null;
AN.vorstellen=function(R,o){
 o=o||{};if(offen)return Promise.reject(new Error('Es wird schon ein Hahn vorgestellt'));offen={};
 return AN.sprache().then(closeup).then(function(){return AN.bereit(G,[R])}).then(function(){return new Promise(function(ja){
  if(!D.getElementById('huvCss')){var st=D.createElement('style');st.id='huvCss';st.textContent=CSS;D.head.appendChild(st)}
  var v=D.createElement('div');v.className='huv';v.innerHTML=karte(R,o);D.body.appendChild(v);
  var CU=G.RoosterCloseup,z=v.querySelector('.huv-z'),tx=v.querySelector('.huv-t'),sz=new CU.CloseupScene(v.querySelector('canvas'));
  CU.setBubble(function(s,tier){if(!s){z.classList.remove('da');return}z.textContent=s;z.className='huv-z da q'+tier});
  function zu(){if(!offen)return;D.removeEventListener('keydown',taste);sz.stop();CU.setBubble(null);v.remove();offen=null;ja()}
  function taste(e){if(e.key==='Escape')zu()}
  offen={v:v,szene:sz,zu:zu};sz.play(R,function(){tx.classList.add('da')});D.addEventListener('keydown',taste);
  v.querySelector('.huv-s').onclick=v.querySelector('[data-hu="zeig"]').onclick=function(){sz.skip()};v.querySelector('[data-hu="fertig"]').onclick=zu;
 })}).catch(function(e){offen=null;throw e})};
AN.offen=function(){return offen};

G.AT3HAHNAN=AN;if(typeof module!=='undefined'&&module.exports)module.exports=AN;
})(typeof self!=='undefined'?self:globalThis);
