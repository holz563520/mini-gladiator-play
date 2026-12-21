// WAS DIE DATEI TUT: N19 Leiste „My Places“ (Wunsch Thomas 30.11.2026, E36): listet alles Eigene (Arena-Parks, eigene Außenposten, Orte mit Besitz oder Kontrolle)
// und selbst gemerkte Orte und Flecken. Antippen zentriert die Karte (weltkarte.js zeigeAuf, auch am Globus), zweites Antippen öffnet: Park betreten (Karte ganz nah),
// Ort → Stadtkarte und Stadtansicht „The Pecking Order“ (N9b, über spiel.js), Fleck → näher heran. Gemerktes steht im Spielstand (spiel.mp).
// Kosten: nichts je Bild. Die Liste wird nur beim Öffnen und bei Änderung neu gebaut, aus wenigen Einträgen (Parks aus der Gladiatoren-Meldung, Gemerktes ≤ 50),
// unabhängig von der Weltgröße. Läuft im Hauptkern; die einzige Frage an den Bildkern (Name des nächsten Orts beim Merken, Ort per Nummer) läuft dort.
// Weitere Quellen (N18a mehrere Parks und „My Arenas“, eigene Außenposten, Kontrolle in Orten) hängen sich mit quelle(fn) an: fn() → [{a:'park'|'posten'|'ort',…}].
// LB4 (LUDUSBAU_FAHRPLAN.md): der Ludus steht als erster Eintrag (o.ludus von spiel.js, null mit ?park=1), zweites Antippen zeigt das Spielfeld.
// AP9 (ARENAPARK_FAHRPLAN.md): Arenen, in denen eigene Gladiatoren gekämpft haben (Bilanz fa.ruf aus der Gladiatoren-Meldung, höchstens 64), Name und Lage einmal vom Bildkern
// (weltkarte.js arenaInfo); zweites Antippen öffnet die Arenakarte. Nichts im Spielstand. Notausschalter ?ap=0, ?ap9=0.
// Notausschalter ?n19=0 (spiel.js lädt die Datei dann nicht).
(function(){'use strict';
var MAX=50, TX={}, O=null, MERK=[], QUELLEN=[], SEL='', OFFEN=false, knopf=null, leiste=null, info='';
var ATX={'gruppe.arena':'Arenas you have bled in',nochmal:'Tap again to see the arena.'};      // AP9: eigene Texte hier, damit die Sprachdatei unberührt bleibt
function t(k,w){var s=TX[k];if(s==null)s=ATX[k];if(s==null)s=k;if(w)for(var n in w)s=s.replace('{'+n+'}',w[n]);return s}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function K(){return O&&O.karte?O.karte():null}
function sauber(L){var R=[];(Array.isArray(L)?L:[]).forEach(function(e){if(!e||(e.a!=='ort'&&e.a!=='fleck'))return;var x=+e.x,y=+e.y;if(!isFinite(x)||!isFinite(y))return;
 R.push(e.a==='ort'?{a:'ort',k:e.k|0,x:x,y:y,name:String(e.name||'').slice(0,80)}:{a:'fleck',x:x,y:y,name:String(e.name||'').slice(0,80)})});return R.slice(0,MAX)}

var STIL='#mpKnopf[aria-pressed=true]{background:var(--knopf-an);box-shadow:inset 3px 3px 0 var(--tinte2)}'+
 '@media (max-width:700px){#mpKnopf{position:fixed;left:max(8px,env(safe-area-inset-left));bottom:max(8px,env(safe-area-inset-bottom));z-index:41;min-height:48px;box-shadow:inset -3px -3px 0 var(--tinte2),inset 3px 3px 0 var(--knopf-an),0 0 0 3px var(--rand),0 3px 0 var(--nacht)}}'+
 '#mpLeiste{position:fixed;left:0;right:0;bottom:0;z-index:45;display:flex;justify-content:center;padding:0 6px max(6px,env(safe-area-inset-bottom));pointer-events:none}'+
 '#mpLeiste[hidden]{display:none}'+
 '#mpLeiste .mp-box{width:min(520px,100%);max-height:58vh;display:flex;flex-direction:column;pointer-events:auto;padding:8px 10px}'+
 '#mpLeiste h2{font-size:22px}#mpLeiste .mp-unter{margin:0 0 4px;font-size:15px;color:var(--tinte2)}'+
 '#mpLeiste .mp-liste{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;margin:2px 0}'+
 '#mpLeiste .mp-gruppe{margin:6px 0 2px;font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:var(--tinte2);border-bottom:2px solid var(--papier2)}'+
 '#mpLeiste .mp-zeile{display:flex;gap:4px;margin:4px 0}'+
 '#mpLeiste .mp-ort{flex:1;min-width:0;display:flex;gap:8px;align-items:center;text-align:left;font-size:19px;padding:6px 10px}'+
 '#mpLeiste .mp-ort[aria-pressed=true]{background:var(--knopf-an);box-shadow:inset 3px 3px 0 var(--tinte2),0 0 0 2px var(--blut)}'+
 '#mpLeiste .mp-zeichen{flex:0 0 28px;height:28px;display:flex;align-items:center;justify-content:center;color:var(--papier);background:var(--blut);border:2px solid var(--rand);font-size:17px}'+
 '#mpLeiste .mp-text{min-width:0}#mpLeiste .mp-text b{display:block;font-weight:normal;color:var(--blut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
 '#mpLeiste .mp-text small{display:block;font-size:15px;color:var(--tinte2);line-height:1.15}'+
 '#mpLeiste .mp-weg{flex:0 0 48px;background:var(--papier);font-size:20px;padding:0}'+
 '#mpLeiste .mp-leer{font-size:15px;color:var(--tinte2);margin:6px 0}'+
 '#mpLeiste .mp-info{min-height:1.2em;margin:4px 0 0;font-size:15px}'+
 '#mpLeiste .mp-knoepfe{display:flex;gap:6px;justify-content:space-between;margin-top:6px}#mpLeiste .mp-knoepfe .knopf{flex:1}'+
 // Die Kartenmitte (dort steht der Ort nach dem Antippen) bleibt frei: am Handy Leiste niedrig und Karte oben im Bild, am Rechner Leiste links unten
 '@media (max-width:700px){#mpLeiste .mp-box{max-height:44vh}#mpLeiste .mp-unter{display:none}}'+
 '@media (min-width:701px){#mpLeiste{justify-content:flex-start;padding-left:max(14px,env(safe-area-inset-left))}#mpLeiste .mp-box{width:380px}}';

function zeichen(a){return a==='arena'?'◉':a==='ludus'?'★':a==='park'?'⚔':a==='posten'?'⌂':a==='ort'?'♜':'✚'}
function id(e,i){return e.a==='arena'?'arena:'+e.k:e.a==='ludus'?'ludus':e.a==='park'?'park:'+(e.id||i):e.a==='ort'?'ort:'+e.k:e.a==='posten'?'posten:'+(e.id||i):'fleck:'+Math.round(e.x)+','+Math.round(e.y)}
// AP9: Arenen mit eigenen Kämpfen, meiste Kämpfe zuerst. Fehlt Name oder Lage noch, einmal beim Bildkern fragen und dann neu malen
var AP9=typeof location==='undefined'||!/[?&](ap|ap9)=0(&|$)/.test(location.search||''), ARI=new Map(), arSeed=null, arFrage=false, AKL=null;
function arenen(){var S=window.AT3SPIEL,g=S&&S.glad,F=g&&g.fa,k=K(),L=[],fehlt=[];if(!AP9||!F||!F.ruf||!k||!k.arenaInfo)return L;if(arSeed!==g.wseed){arSeed=g.wseed;ARI.clear()}
 for(var s in F.ruf){if(!/^\d+$/.test(s))continue;var R=F.ruf[s]||[0,0],i;if(!((R[0]|0)+(R[1]|0)))continue;i=ARI.get(+s);      // AP6 führt auch Heimatstädte getöteter Gäste, dort ohne Kampf
  if(i===undefined){fehlt.push(+s);continue}if(!i)continue;var kl=AKL&&AKL['ap.klasse.'+i.klasse];
  L.push({a:'arena',k:+s,x:i.x,y:i.y,name:i.name,zeile:(kl?kl+' · ':'')+(R[0]|0)+' won, '+(R[1]|0)+' lost',nochmal:ATX.nochmal,n:(R[0]|0)+(R[1]|0)})}
 if(fehlt.length&&!arFrage){arFrage=true;var sd=arSeed;Promise.all([k.arenaInfo(fehlt),AKL||!O.json?null:O.json('sprache/arenapark-en.json').then(function(d){AKL=d.texte||{}},function(){AKL={}})]).then(function(r){arFrage=false;if(!r[0]||sd!==arSeed)return;
  fehlt.forEach(function(q){ARI.set(q,null)});r[0].forEach(function(e){ARI.set(e.k,e)});if(OFFEN)malen()},function(){arFrage=false})}
 return L.sort(function(a,b){return b.n-a.n||a.k-b.k})}
// Alle Einträge, nur beim Öffnen oder nach einer Änderung (keine Arbeit je Bild)
function eintraege(){var G={ludus:[],park:[],arena:arenen(),posten:[],ort:[],merk:[]},orte={},lu=O.ludus?O.ludus():null;
 if(lu)G.ludus.push({a:'ludus',x:lu.x,y:lu.y,name:t('ludus.name'),zeile:t('ludus.zeile'),nochmal:t('nochmal.ludus'),oeffne:lu.oeffne});
 (O.parks?O.parks():[]).forEach(function(p,i){G.park.push({a:'park',id:p.id||String(i),x:p.x,y:p.y,name:p.name||t('park.name'),zeile:p.zeile||(p.stand?t('park.'+p.stand):''),nochmal:p.nochmal||t('nochmal.park'),oeffne:p.oeffne})});
 QUELLEN.forEach(function(q){var L;try{L=q()||[]}catch(x){L=[]}L.forEach(function(e,i){if(!e||!isFinite(e.x)||!isFinite(e.y))return;var g=e.a==='park'?'park':e.a==='posten'?'posten':e.a==='ort'?'ort':null;if(!g)return;
  if(g==='ort')orte[e.k]=true;G[g].push({a:e.a,id:e.id,k:e.k,x:e.x,y:e.y,name:e.name,zeile:e.zeile||'',nochmal:t('nochmal.'+e.a)})})});
 MERK.forEach(function(e){if(e.a==='ort'&&orte[e.k])return;G.merk.push({a:e.a,k:e.k,x:e.x,y:e.y,name:e.name||(e.a==='ort'?'?':t('fleck.wild')),zeile:e.a==='ort'?t('ort.zeile'):t('fleck.zeile'),nochmal:t(e.a==='ort'?'nochmal.ort':'nochmal.fleck'),merk:true})});
 var R=[];['ludus','park','arena','posten','ort','merk'].forEach(function(g){G[g].forEach(function(e,i){e.id=id(e,i);e.gruppe=g;R.push(e)})});return R}
var LISTE=[];
function malen(){if(!leiste)return;LISTE=eintraege();var h='',g='',besitz=false;
 LISTE.forEach(function(e,i){if(e.gruppe!==g){g=e.gruppe;h+='<div class="mp-gruppe">'+esc(t('gruppe.'+g))+'</div>'}if(g==='posten'||g==='ort')besitz=true;var an=e.id===SEL;
  h+='<div class="mp-zeile"><button class="knopf mp-ort" data-i="'+i+'" aria-pressed="'+an+'"><span class="mp-zeichen" aria-hidden="true">'+zeichen(e.a)+'</span><span class="mp-text"><b>'+esc(e.name)+'</b><small>'+esc(an?e.nochmal:e.zeile)+'</small></span></button>'+
   (e.merk?'<button class="knopf mp-weg" data-w="'+i+'" aria-label="'+esc(t('weg.lang',{name:e.name}))+'" title="'+esc(t('weg'))+'">✕</button>':'')+'</div>'});
 if(!besitz)h+='<p class="mp-leer">'+esc(t('leer.besitz'))+'</p>';
 var L=leiste.querySelector('.mp-liste'),st=L.scrollTop;L.innerHTML=h;L.scrollTop=st;leiste.querySelector('.mp-info').textContent=info;
 [].forEach.call(L.querySelectorAll('[data-i]'),function(b){b.onclick=function(){tipp(LISTE[+b.dataset.i])}});
 [].forEach.call(L.querySelectorAll('[data-w]'),function(b){b.onclick=function(){vergessen(LISTE[+b.dataset.w])}})}
function tipp(e){var k=K();if(!e)return;if(!k){info=t('keinekarte');malen();return}
 if(SEL!==e.id){SEL=e.id;k.zeigeAuf(e.x,e.y);info=t('zentriert',{name:e.name});malen();return}
 SEL='';zu();
 if(e.a==='ludus'){if(e.oeffne)e.oeffne()}
 else if(e.a==='park'){if(e.oeffne)e.oeffne();k.geh(e.x,e.y,0)}      // N18a: weiterer Park wird beim Betreten der aktive (parks-ui.js)
 else if(e.a==='arena'){k.geh(e.x,e.y,1);k.arenaAuf(e.k)}      // AP9
 else if(e.a==='ort'){k.geh(e.x,e.y,4);if(O.stadt)O.stadt(e.k,true)}
 else k.geh(e.x,e.y,1)}
function vergessen(e){if(!e)return;for(var i=0;i<MERK.length;i++){var m=MERK[i];if(m.a===e.a&&(e.a==='ort'?m.k===e.k:m.x===e.x&&m.y===e.y)){MERK.splice(i,1);break}}
 if(SEL===e.id)SEL='';info=t('vergessen',{name:e.name});malen();stadtKnopfNeu()}
function merk(e){var i;if(e.a==='ort'){for(i=0;i<MERK.length;i++)if(MERK[i].a==='ort'&&MERK[i].k===e.k)return t('schon',{name:MERK[i].name})}
 else for(i=0;i<MERK.length;i++)if(MERK[i].a==='fleck'&&Math.abs(MERK[i].x-e.x)<3&&Math.abs(MERK[i].y-e.y)<3)return t('schon',{name:MERK[i].name});
 if(MERK.length>=MAX)return t('voll',{n:MAX});MERK.push(e);return t('gemerkt',{name:e.name})}
// Fleck merken: Mitte der Karte (am Globus die Blickrichtung), Name nach dem nächsten Ort (Bildkern stadtSuche, einmal beim Antippen)
function fleckMerken(){var k=K(),c=k&&k.kamera?k.kamera():null,W=window.AT3KARTE;if(!c||!W){info=t('keinekarte');malen();return}
 var x=c.x,y=c.y;if(c.globus){x=((c.globus.lon/(2*Math.PI))%1+1)%1*W.WX;y=(.5-c.globus.lat/Math.PI)*W.WY}x=Math.floor(x)+.5;y=Math.max(0,Math.min(W.WY-1,Math.floor(y)))+.5;
 var fertig=function(n){var e={a:'fleck',x:x,y:y,name:n};info=merk(e);SEL=id(e);malen()};
 (k.frage?k.frage('stadt',{x:x,y:y,Z:256,T:400,mini:false}):Promise.resolve(null)).then(function(a){var r=a&&a.ort;fertig(r&&r.name?t('fleck.bei',{ort:r.name}):t('fleck.wild'))},function(){fertig(t('fleck.wild'))})}
// Knopf „Remember“ auf der Stadtkarte (spiel.js stadtKarte ruft stadtKarte(el, {k,name,punkt}))
var STADT=null;
function istGemerkt(k){for(var i=0;i<MERK.length;i++)if(MERK[i].a==='ort'&&MERK[i].k===k)return MERK[i];return null}
function stadtKnopfNeu(){var b=document.getElementById('mpStadt');if(!b||!STADT)return;var m=istGemerkt(STADT.k);b.textContent=m?t('stadt.gemerkt'):t('stadt.merken');b.setAttribute('aria-pressed',m?'true':'false')}
function stadtKarte(el,s){if(!el||!s||!s.punkt)return;STADT=s;var b=document.createElement('button');b.id='mpStadt';b.className='knopf klein';b.style.marginLeft='6px';
 var lk=document.getElementById('leuteKnopf');if(lk&&lk.parentNode===el)el.insertBefore(b,lk.nextSibling);else{el.appendChild(document.createElement('br'));el.appendChild(b)}
 b.onclick=function(){var m=istGemerkt(s.k),msg;if(m){MERK.splice(MERK.indexOf(m),1);msg=t('vergessen',{name:m.name})}else msg=merk({a:'ort',k:s.k,x:s.punkt[0]+.5,y:s.punkt[1]+.5,name:s.name});
  info=msg;stadtKnopfNeu();if(OFFEN)malen()};stadtKnopfNeu()}
function auf(){if(!leiste)return;var cv=document.getElementById('weltCv'),r=cv&&cv.getBoundingClientRect();if(r&&(r.top<0||r.top>innerHeight*.2))cv.scrollIntoView({block:'start'});OFFEN=true;leiste.hidden=false;knopf.setAttribute('aria-pressed','true');info='';malen()}
function zu(){if(!leiste)return;OFFEN=false;leiste.hidden=true;knopf.setAttribute('aria-pressed','false')}
function starten(o){O=o;MERK=sauber(o.stand);
 return (o.json?o.json('sprache/meineorte-en.json').then(function(d){TX=d.texte||{}},function(){}):Promise.resolve()).then(function(){
  var st=document.createElement('style');st.id='mpStil';st.textContent=STIL;document.head.appendChild(st);
  knopf=document.createElement('button');knopf.id='mpKnopf';knopf.className='knopf klein';knopf.setAttribute('aria-pressed','false');knopf.setAttribute('aria-controls','mpLeiste');knopf.textContent=t('knopf');
  var vor=document.getElementById('zoomRaus');if(o.kopf){if(vor&&vor.parentNode===o.kopf)o.kopf.insertBefore(knopf,vor);else o.kopf.appendChild(knopf)}else document.body.appendChild(knopf);
  leiste=document.createElement('div');leiste.id='mpLeiste';leiste.hidden=true;leiste.setAttribute('role','dialog');leiste.setAttribute('aria-label',t('titel'));
  leiste.innerHTML='<div class="papier mp-box"><h2>'+esc(t('titel'))+'</h2><p class="mp-unter">'+esc(t('unter'))+'</p><div class="mp-liste"></div><p class="mp-info karte" aria-live="polite"></p>'+
   '<div class="mp-knoepfe"><button class="knopf" id="mpMerken">'+esc(t('merken'))+'</button><button class="knopf" id="mpZu">'+esc(t('zu'))+'</button></div></div>';
  document.body.appendChild(leiste);
  knopf.onclick=function(){if(OFFEN)zu();else auf()};leiste.querySelector('#mpZu').onclick=zu;leiste.querySelector('#mpMerken').onclick=fleckMerken;
  document.addEventListener('keydown',function(ev){if(OFFEN&&ev.key==='Escape')zu()});
  window.AT3MEINEORTE.bereit=true})}
window.AT3MEINEORTE={starten:starten,stand:function(){return MERK.map(function(e){return e.a==='ort'?{a:'ort',k:e.k,x:e.x,y:e.y,name:e.name}:{a:'fleck',x:e.x,y:e.y,name:e.name}})},
 quelle:function(fn){if(typeof fn==='function'){QUELLEN.push(fn);if(OFFEN)malen()}},stadtKarte:stadtKarte,auf:auf,zu:zu,offen:function(){return OFFEN},
 liste:function(){return eintraege()},merke:function(e){var r=merk(sauber([e])[0]||{});stadtKnopfNeu();if(OFFEN)malen();return r},neu:function(){if(OFFEN)malen()},sauber:sauber,bereit:false,MAX:MAX};
})();
