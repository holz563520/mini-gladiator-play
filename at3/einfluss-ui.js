// WAS DIE DATEI TUT: N17a Fenster „Spheres of Influence“ (AT3_WIRTSCHAFT.md 5.7): Knopf „Spheres“ neben „Realms“ (nur in den Fernstufen und am Globus wie dieser),
// je Rangstufe ein Knopf (Empire, Realm, Province, County, Town, You), Liste aller Gebiete der Stufe, sortierbar nach Fläche, Einwohnern, Orten, Reichtum, Truppen.
// Antippen hebt das Gebiet auf der Karte hervor (nur es voll gefärbt, alle anderen nur mit Rand), fährt zum Sitz und zeigt Herrscher, Lehnsherren nach oben
// und Vasallen nach unten (antippbar: springt in deren Stufe). „Visit the seat“ öffnet die Stadtkarte des Sitzes (mit „The Pecking Order“).
// Daten: Liste aus dem Marktkern (weltkarte.einfluss → marktkern.js antwortEinfluss, einmal je Spieltag gerechnet), Färbung im Bildkern (weltkarte.reiche mit ei).
// Kosten: nichts je Bild; je Knopfdruck eine Anfrage (eine Seite zu 40 Einträgen). Stil Rattenpergament, Spiel englisch. Notausschalter ?n17a=0 (spiel.js lädt nichts).
(function(){
'use strict';
var T={},O=null,knopf=null,box=null,AN=false,S=0,SORT='flaeche',SEITE=0,WAHL=0,LETZT=null,NR=0,GROSS=40;
function t(k,w){var s=T[k];if(s==null)return k;if(w)s=s.replace(/\{(\w+)\}/g,function(_,x){return w[x]==null?'':w[x]});return s}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function zahl(n){return String(Math.round(n||0)).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
var STIL='#eiKnopf[aria-pressed=true]{background:var(--knopf-an);box-shadow:inset 3px 3px 0 var(--tinte2)}'+
 '#eiBox{position:fixed;right:max(6px,env(safe-area-inset-right));top:64px;bottom:max(6px,env(safe-area-inset-bottom));z-index:44;width:min(400px,46vw);display:flex;pointer-events:none}'+
 '#eiBox[hidden]{display:none}#eiBox .ei-papier{flex:1;min-width:0;display:flex;flex-direction:column;pointer-events:auto;padding:8px 10px;overflow:hidden}'+
 '#eiBox h2{font-size:22px;margin:0}#eiBox .ei-unter{margin:0 0 6px;font-size:14px;color:var(--tinte2);line-height:1.2}'+
 '#eiBox .ei-stufen{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:4px}#eiBox .ei-stufen .knopf{flex:1 1 30%;min-height:40px;font-size:16px;padding:4px 6px}'+
 '#eiBox .knopf[aria-pressed=true]{background:var(--knopf-an);box-shadow:inset 3px 3px 0 var(--tinte2),0 0 0 2px var(--blut)}'+
 '#eiBox .ei-sort{display:flex;align-items:center;gap:6px;font-size:15px;margin:2px 0}#eiBox select{font:inherit;font-size:16px;min-height:36px;flex:1}'+
 '#eiBox .ei-summe{font-size:14px;color:var(--tinte2);margin:2px 0 4px;border-bottom:2px solid var(--papier2)}'+
 '#eiBox .ei-liste{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch}'+
 '#eiBox .ei-zeile{display:flex;gap:8px;width:100%;text-align:left;align-items:baseline;margin:3px 0;padding:5px 8px;font-size:17px}'+
 '#eiBox .ei-rang{flex:0 0 38px;color:var(--tinte2);font-size:14px}#eiBox .ei-text{min-width:0;flex:1}'+
 '#eiBox .ei-text b{display:block;font-weight:normal;color:var(--blut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
 '#eiBox .ei-text small{display:block;font-size:13px;color:var(--tinte2);line-height:1.15}'+
 '#eiBox .ei-blatt{display:flex;justify-content:space-between;align-items:center;gap:6px;margin:4px 0}#eiBox .ei-blatt .knopf{min-width:48px;min-height:40px}'+
 '#eiBox .ei-wahl{border-bottom:2px solid var(--papier2);margin-bottom:4px;padding-bottom:4px;max-height:45%;overflow-y:auto;font-size:15px;line-height:1.25}'+
 '#eiBox .ei-wahl h3{font-size:18px;margin:0 0 2px;color:var(--blut);font-weight:normal}#eiBox .ei-wahl .ei-k{font-size:15px;padding:3px 8px;margin:2px 2px 0 0;min-height:34px}'+
 '#eiBox .ei-knoepfe{display:flex;gap:6px;margin-top:6px}#eiBox .ei-knoepfe .knopf{flex:1;min-height:44px}'+
 '#eiBox select{background:var(--papier);color:var(--tinte);border:2px solid var(--rand);border-radius:0}'+
 '@media (max-width:700px){#eiBox{left:max(6px,env(safe-area-inset-left));right:max(6px,env(safe-area-inset-right));top:auto;width:auto;height:40vh}#eiBox .ei-papier{padding:5px 7px}#eiBox .ei-unter{display:none}'+
 '#eiBox h2{font-size:18px}#eiBox .ei-stufen .knopf{min-height:34px;font-size:14px;padding:2px 4px}#eiBox select{min-height:32px;font-size:15px}#eiBox .ei-summe{font-size:13px;margin:1px 0 2px}'+
 '#eiBox .ei-papier{overflow-y:auto;-webkit-overflow-scrolling:touch}#eiBox .ei-liste{flex:none;overflow:visible}#eiBox .ei-zeile{font-size:16px;padding:3px 6px}#eiBox .ei-wahl{max-height:none;overflow:visible}#eiBox .ei-knoepfe .knopf{min-height:40px}}';
// Plätze des Spielers für „You“ (aus „My Places“, ohne bloß Gemerktes)
function plaetze(){var M=window.AT3MEINEORTE,L=[];try{L=M&&M.liste?M.liste():[]}catch(x){}
 return L.filter(function(e){return e.gruppe!=='merk'&&(e.a==='park'||e.a==='posten'||e.a==='ort')&&isFinite(e.x)&&isFinite(e.y)}).slice(0,64).map(function(e){return{a:e.a,x:e.x,y:e.y,name:e.name}})}
var PL=[];
function karte(){var K=O.karte();if(!K)return;if(AN)K.reiche(true,{s:S,hl:WAHL,plaetze:S===5?PL:[]});else K.reiche(O.reiche())}
function name(x){if(S===5){var p=PL[x.p];return p?p.name:'?'}if(x.e){var H=window.AT3HERRSCHAFT;return H?H.name(x.e,O.t):x.e.sitzName}return x.name||'?'}
function nameE(e){var H=window.AT3HERRSCHAFT;return H?H.name(e,O.t):e.sitzName}
function orte(n){return t(n===1?'ort.1':'ort.n',{n:zahl(n)})}
function zeile(x){return t('zeile',{fl:zahl(x.fl),leute:zahl(x.leute),orte:orte(x.orte),reich:zahl(x.reich),truppen:zahl(x.truppen)})}
function stufeVon(e){return e.stufe===0?1:Math.min(3,e.stufe+1)}
function laden(){var nr=++NR,K=O.karte(),L=box.querySelector('.ei-liste');if(!K||!K.einfluss){L.innerHTML='<p class="leise">'+esc(t('fehlt'))+'</p>';return Promise.resolve()}
 if(!LETZT)L.innerHTML='<p class="leise">'+esc(t('laedt'))+'</p>';var q={s:S,sort:SORT,seite:SEITE,gross:GROSS,plaetze:S===5?PL:[]};if(WAHL)q.wahl=WAHL;else if(laden.wahlU!=null){q.wahlU=laden.wahlU}laden.wahlU=null;
 return K.einfluss(q).then(function(a){if(nr!==NR)return;var r=a&&a.einfluss;LETZT=r;if(window.AT3SPIEL)window.AT3SPIEL.einfluss=r?{s:r.s,n:r.n,seite:r.seite,sort:r.sort,ms:r.msListe,wahl:r.wahl?r.wahl.id:0,erste:r.E[0]?name(r.E[0]):''}:null;
  if(!r){L.innerHTML='<p class="leise">'+esc(t('fehlt'))+'</p>';return}
  if(r.wahl&&!WAHL){WAHL=r.wahl.id;karte()}malen(r)},function(){if(nr===NR)L.innerHTML='<p class="leise">'+esc(t('fehlt'))+'</p>'})}
function malen(r){var L=box.querySelector('.ei-liste'),h='';
 box.querySelector('.ei-summe').textContent=t('summe',{n:zahl(r.n),stufe:t('stufe.'+S),leute:zahl(r.sum.leute),orte:orte(r.sum.orte)});
 if(!r.E.length)h='<p class="leise">'+esc(t(S===5?'du.leer':'leer'))+'</p>';
 r.E.forEach(function(x,i){h+='<button class="knopf ei-zeile" data-id="'+x.id+'" aria-pressed="'+(x.id===WAHL)+'"><span class="ei-rang">'+esc(t('rang',{n:r.rang0+i+1}))+'</span><span class="ei-text"><b>'+esc(name(x))+'</b><small>'+esc(zeile(x))+'</small></span></button>'});
 if(r.seiten>1)h+='<div class="ei-blatt"><button class="knopf" data-blatt="-1"'+(r.seite<=0?' disabled':'')+'>'+esc(t('zurueck'))+'</button><span>'+esc(t('seite',{s:r.seite+1,n:r.seiten}))+'</span><button class="knopf" data-blatt="1"'+(r.seite>=r.seiten-1?' disabled':'')+'>'+esc(t('vor'))+'</button></div>';
 L.innerHTML=h;var W=box.querySelector('.ei-wahl');W.hidden=!r.wahl;if(r.wahl)W.innerHTML=wahlHtml(r.wahl,r.seed)}
function wahlHtml(w,seed){var h='<h3>'+esc(name(w))+'</h3><p>'+esc(zeile(w))+'</p>';
 if(w.e){var HH=window.AT3HERRSCHER,p=HH&&HH.herrscher?HH.herrscher(seed,w.e):null;if(p&&HH.steckbrief)h+='<p><b>'+esc(t('herrscher'))+':</b> '+esc(HH.steckbrief(p,O.t))+'</p>'}
 if(w.e&&w.e.sitzName)h+='<p>'+esc(t('sitz',{name:w.e.sitzName}))+'</p>';
 if(S===5){var pl=PL[w.p];h+='<p>'+esc(pl?t('du.'+pl.a):'')+'</p>'}
 else if(w.kette&&w.kette.length){h+='<p><b>'+esc(t('oben'))+':</b></p><p>';w.kette.forEach(function(e){h+='<button class="knopf ei-k ei-oben" data-u="'+e.u+'" data-s="'+stufeVon(e)+'">'+esc(nameE(e))+'</button>'});h+='</p>'}
 else if(S<4)h+='<p class="leise">'+esc(t('oben.niemand'))+'</p>';
 if(w.kinder&&w.kinder.length){h+='<p><b>'+esc(t('unten',{n:zahl(w.kinderN)}))+':</b></p><p>';w.kinder.forEach(function(e){h+='<button class="knopf ei-k" data-u="'+e.u+'" data-s="'+stufeVon(e)+'">'+esc(nameE(e))+'</button>'});h+='</p>';
  if(w.kinderN>w.kinder.length)h+='<p class="leise">'+esc(t('unten.mehr',{n:zahl(w.kinderN-w.kinder.length)}))+'</p>'}
 h+='<div class="ei-knoepfe">'+(w.x!=null?'<button class="knopf" data-zeigen="1">'+esc(t('zeigen'))+'</button>':'')+(w.sitz>=0&&O.stadt?'<button class="knopf" data-sitz="'+w.sitz+'">'+esc(t('besuchen'))+'</button>':'')+'</div>';return h}
function oben(){var P=box.querySelector('.ei-papier'),W=box.querySelector('.ei-wahl');if(P.scrollHeight>P.clientHeight)P.scrollTop=Math.max(0,W.offsetTop-P.offsetTop-4);box.querySelector('.ei-liste').scrollTop=0}   // Auswahl steht oben
function zeigen(w){var K=O.karte();if(K&&w&&w.x!=null&&K.zeigeAuf)K.zeigeAuf(w.x,w.y)}
function stufe(s){S=s;SEITE=0;WAHL=0;LETZT=null;if(S===5)PL=plaetze();box.querySelectorAll('[data-stufe]').forEach(function(b){b.setAttribute('aria-pressed',String(+b.dataset.stufe===S))});karte();return laden()}
function klick(ev){var b=ev.target.closest('button');if(!b||!box.contains(b))return;
 if(b.dataset.stufe!=null)return stufe(+b.dataset.stufe);
 if(b.dataset.blatt){SEITE+= +b.dataset.blatt;return laden()}
 if(b.dataset.id){WAHL=+b.dataset.id;karte();return laden().then(function(){if(LETZT&&LETZT.wahl){zeigen(LETZT.wahl);oben()}})}
 if(b.dataset.u!=null){var s2=+b.dataset.s;S=s2;SEITE=0;WAHL=0;LETZT=null;box.querySelectorAll('[data-stufe]').forEach(function(x){x.setAttribute('aria-pressed',String(+x.dataset.stufe===S))});laden.wahlU=+b.dataset.u;
  return laden().then(function(){if(LETZT&&LETZT.wahl){zeigen(LETZT.wahl);karte();oben()}})}
 if(b.dataset.zeigen&&LETZT&&LETZT.wahl)return zeigen(LETZT.wahl);
 if(b.dataset.sitz!=null&&O.stadt){zu();O.stadt(+b.dataset.sitz)}
 if(b.id==='eiZu')zu()}
function auf(){if(AN)return;var cv=document.getElementById('weltCv'),r=cv&&cv.getBoundingClientRect();if(r&&(r.top<0||r.top>innerHeight*.2))cv.scrollIntoView({block:'start'});AN=true;   // Karte nach oben wie „My Places“
 knopf.setAttribute('aria-pressed','true');box.hidden=false;if(S===5)PL=plaetze();karte();laden()}
function zu(){if(!AN)return;AN=false;WAHL=0;knopf.setAttribute('aria-pressed','false');box.hidden=true;karte()}
// o: {karte() → weltkarte-API, t (Sprachdatei des Spiels für reich.*/person.*), json, reiche() → Stand des Knopfs „Realms“, stadt(k) → Stadtkarte, nach (Knopf, hinter den er kommt)}
function starten(o){O=o;return o.json('sprache/einfluss-en.json').then(function(j){T=j.texte||{};
 var st=document.createElement('style');st.id='eiStil';st.textContent=STIL;document.head.appendChild(st);
 knopf=document.createElement('button');knopf.id='eiKnopf';knopf.type='button';knopf.className='knopf klein';knopf.textContent=t('knopf');knopf.setAttribute('aria-pressed','false');knopf.setAttribute('aria-controls','eiBox');
 if(o.nach){o.nach.insertAdjacentElement('afterend',knopf);knopf.hidden=o.nach.hidden;new MutationObserver(function(){knopf.hidden=o.nach.hidden;if(o.nach.hidden&&AN)box.hidden=true;else if(AN)box.hidden=false}).observe(o.nach,{attributes:true,attributeFilter:['hidden']})}
 else document.body.appendChild(knopf);
 box=document.createElement('div');box.id='eiBox';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-label',t('titel'));
 var sh='';for(var i=0;i<6;i++)sh+='<button class="knopf" data-stufe="'+i+'" aria-pressed="'+(i===S)+'">'+esc(t('stufe.'+i))+'</button>';
 box.innerHTML='<div class="papier ei-papier"><h2>'+esc(t('titel'))+'</h2><p class="ei-unter">'+esc(t('unter'))+'</p><div class="ei-stufen">'+sh+'</div>'+
  '<label class="ei-sort">'+esc(t('sort'))+' <select id="eiSort">'+['flaeche','leute','orte','reich','truppen'].map(function(k){return'<option value="'+k+'">'+esc(t('sort.'+k))+'</option>'}).join('')+'</select></label>'+
  '<p class="ei-summe" aria-live="polite"></p><div class="ei-wahl" hidden></div><div class="ei-liste"></div><div class="ei-knoepfe"><button class="knopf" id="eiZu">'+esc(t('zu'))+'</button></div></div>';
 document.body.appendChild(box);box.addEventListener('click',klick);
 box.querySelector('#eiSort').onchange=function(){SORT=this.value;SEITE=0;laden()};
 knopf.onclick=function(){if(AN)zu();else auf()};document.addEventListener('keydown',function(ev){if(AN&&ev.key==='Escape')zu()});
 window.AT3EINFLUSSUI.bereit=true;return true})}
window.AT3EINFLUSSUI={starten:starten,auf:auf,zu:zu,stufe:stufe,an:function(){return AN},wahl:function(id){WAHL=id|0;karte();return laden()},sort:function(s){SORT=s;SEITE=0;return laden()},bereit:false};
})();
