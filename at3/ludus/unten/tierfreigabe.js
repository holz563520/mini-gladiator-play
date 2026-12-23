// WAS DIE DATEI TUT: Freigabe fürs Tiertraining im Beastrium (TIERTRAINING_FAHRPLAN.md, BT5; L4TIERFREIGABE): auf der Tierkarte der Schalter „Send to training“, Gesundheit und Gelerntes als Balken,
// Stand des Tages (heute gegen wen, erholt sich, kein Partner …) und Trainingsbilanz; am Beast Ledger je Sorte ein Knopf. Jeder gesperrte Schalter nennt seinen Grund.
// Nur Anzeige und die Befehle btFrei und btFreiSorte (tiertraining.js, BT2); Daten aus kern.tiertraining() und der Meldung at3:tiertraining, nachgefragt höchstens alle 4 s und nur bei offener Karte.
// Angeschlossen in beastrium.js: block(tier) und sorten(Tiere ohne Käfig) geben HTML, an(karte) verdrahtet. Geladen beim ersten Öffnen des Beastriums. Ohne Daten (abgeschaltet, Probetiere) bleiben die Karten wie vorher.
// BT7: Die Karte eines Hahns (hahn/kaefige.js) hat ein eigenes Fenster: hahn(id) = {an, zu (gesperrt), knopf, satz, tipp()} oder null.
// Doppelt tippen: Nach einem Tipp ist der Schalter gesperrt, bis die Quittung da ist (meld.q); der Befehl nennt den gewünschten Zustand, zweimal dasselbe ändert also nichts.
// Kosten: nichts je Bild. Notausschalter ?bt5=0 (auch ?bt=0, ?bt1=0, ?bt2=0).
(function(root){
'use strict';
var D=root.document;if(!D||root.L4TIERFREIGABE)return;
var AUS=/[?&]bt[125]?=0(?![0-9])/.test(root.location.search||''),SRC=D.currentScript&&D.currentScript.src||'',V=(SRC.match(/[?&]v=([^&#]+)/)||[])[1]||'',BASIS=SRC.replace(/[^/?#]*([?#].*)?$/,'');
var TX=null,DATEN=null,STAND='',ZEIT=0,HOLT=false,WARTET={},MELD={},FOKUS='',NR=0,FRIST=6000,ALLE=['hund','katze','baer','rind','hahn'],KANN=/[?&]bt7=0(?![0-9])/.test(root.location.search||'')?{hund:1,baer:1,rind:1}:{hund:1,baer:1,rind:1,katze:1,hahn:1};      // KANN wie in tiertraining.js
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function t(k,w){return String(TX[k]!=null?TX[k]:k).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function kern(){var S=root.AT3SPIEL,k=S&&S.kern&&S.kern();return k&&k.tiertraining?k:null}
function neu(){if(root.L4BEAST&&root.L4BEAST.karteNeu)root.L4BEAST.karteNeu();if(root.AT3HAHNKAEFIG&&root.AT3HAHNKAEFIG.neu)root.AT3HAHNKAEFIG.neu()}
function setze(d){d=d||null;DATEN=d;ZEIT=Date.now();var m=d&&d.meld;
 for(var k in WARTET){var w=WARTET[k],da=!!m&&m.q===w.q;if(da&&!m.ok){MELD[k]={t:t('fehler.'+(m.grund==='gone'?'gone':'off')),bis:Date.now()+6000};delete WARTET[k]}
  else if(da||w.erfuellt(d))delete WARTET[k];else if(Date.now()-w.zeit>FRIST){MELD[k]={t:t('fehler.spaet'),bis:Date.now()+6000};delete WARTET[k]}}
 var s=JSON.stringify([d,Object.keys(WARTET),Object.keys(MELD)]);if(s===STAND)return;STAND=s;neu()}
function holen(){var k=kern();if(AUS||!TX||HOLT||!k)return;HOLT=true;ZEIT=Date.now();Promise.resolve(k.tiertraining()).then(function(d){HOLT=false;setze(d)},function(){HOLT=false})}
function frisch(){if(Date.now()-ZEIT>4000)holen()}
function nach(id){var L=DATEN&&DATEN.tiere||[];for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null}
function meldung(k){var m=MELD[k];if(!m)return '';if(Date.now()>m.bis){delete MELD[k];return ''}return m.t}
function bereit(n){return n<1?t('bereit.0'):n===1?t('bereit.1'):t('bereit',{n:n})}
// Ein Satz: was heute mit dem Tier ist. Das Paar des Tages geht vor, danach der Grund aus dem Kern
function lage(o){var P=(DATEN.paare||[]).filter(function(p){return p.a===o.id||p.b===o.id})[0],L=[];
 if(P){var i=P.a===o.id?0:1,w={name:P.namen[1-i]};if(P.aus)L.push(t('paar.aus',w));else if(P.st<3){L.push(t('paar.'+P.st,w));if(!o.an&&P.st>0)L.push(t('paar.spaet'));return L.join(' ')}
  else if(P.erg)L.push(t(P.erg.sieger===-1?'paar.remis':P.erg.sieger===i?'paar.sieg':'paar.nieder',w))}
 L.push(o.grund?t('grund.'+o.grund,{bereit:bereit(o.bereitIn)}):bereit(o.bereitIn));return L.join(' ')}
function balken(k,p,text){p=Math.max(0,Math.min(100,Math.round(p)));return '<div class="bt5b"><span>'+esc(t(k))+'</span><span class="bt5r" role="meter" aria-label="'+esc(t(k))+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+p+'"><i class="bt5-'+k+'" style="width:'+p+'%"></i></span><b>'+esc(text)+'</b></div>'}
function merke(){var a=D.activeElement;FOKUS=a&&a.getAttribute&&a.getAttribute('data-bt5')||''}
function block(tier){if(AUS||!TX||!tier||!kern())return '';merke();frisch();var o=nach(tier.id);if(!o)return '';stil();
 var k='t:'+o.id,zu=!KANN[o.sorte],w=WARTET[k],an=!!o.an,m=meldung(k),s=o.stufe,kb=o.kb||[0,0,0];
 return '<div class="bt5"><button type="button" class="knopf klein bt5s" role="switch" aria-checked="'+an+'" aria-describedby="bt5Lage" data-bt5="'+esc(k)+'"'+(zu||w?' disabled':'')+'><span>'+esc(t('schalter'))+'</span><b class="bt5k'+(an?' an':'')+'">'+esc(t(an?'an':'aus'))+'</b></button>'+
  '<p id="bt5Lage" aria-live="polite">'+esc(w?t('moment'):m||(zu?t('grund.soon'):lage(o)))+'</p>'+
  balken('gesund',o.hp,o.hp+'%')+(zu?'':balken('gelernt',s>=6?100:o.gelernt,(s>=6?100:o.gelernt)+'%')+'<p class="leise">'+esc(s>=6?t('gelernt.voll'):t('gelernt.stufe',{s:s.toFixed(1)}))+' '+esc(kb[0]+kb[1]+kb[2]?t('bilanz',{s:kb[0],n:kb[1],u:kb[2]}):t('bilanz.0'))+'</p>')+'</div>'}
function hahn(id){if(AUS||!TX||!KANN.hahn||!kern())return null;frisch();var o=nach(id);if(!o)return null;var k='t:'+id,w=WARTET[k],kb=o.kb||[0,0,0],an=!!o.an;
 return{an:an,zu:!!w,knopf:t('schalter')+': '+t(an?'an':'aus'),satz:(w?t('moment'):meldung(k)||lage(o))+' '+t('gesund')+' '+o.hp+'% · '+t('gelernt')+' '+o.gelernt+'%. '+(kb[0]+kb[1]+kb[2]?t('bilanz',{s:kb[0],n:kb[1],u:kb[2]}):t('bilanz.0')),tipp:function(){tipp(k,an?0:1)}}}
// BT8: Tiere ohne Käfig (mehr große Tiere als große Käfige) schlafen im Gang und haben keine Karte: am Beast Ledger bekommt jedes seinen eigenen Schalter
function gang(ohne){var L=(ohne||[]).map(function(x){return nach(x.id)}).filter(function(o){return o&&KANN[o.sorte]});if(!L.length)return '';
 return '<b class="bt5t">'+esc(t('gang.titel'))+'</b>'+L.map(function(o,i){var k='t:'+o.id,w=WARTET[k],an=!!o.an;return '<div class="bt5z"><span>'+esc(o.name)+'<br><span class="leise" id="bt5-g'+i+'">'+esc((w?t('moment'):meldung(k)||lage(o))+' '+t('gesund')+' '+o.hp+'% · '+t('gelernt')+' '+(o.stufe>=6?100:o.gelernt)+'%')+'</span></span><button type="button" class="knopf klein" role="switch" aria-checked="'+an+'" aria-label="'+esc(o.name+': '+t('schalter'))+'" aria-describedby="bt5-g'+i+'" data-bt5="'+esc(k)+'"'+(w?' disabled':'')+'>'+esc(t(an?'an':'aus'))+'</button></div>'}).join('')}
function sorten(ohne){if(AUS||!TX||!kern())return '';merke();frisch();if(!DATEN)return '';stil();
 return '<div class="bt5"><b class="bt5t">'+esc(t('sorten.titel'))+'</b><p class="leise">'+esc(t('sorten.sub'))+'</p>'+ALLE.map(function(s){var L=DATEN.tiere.filter(function(o){return o.sorte===s}),n=L.length,a=L.filter(function(o){return o.an}).length,k='s:'+s,w=WARTET[k],
   grund=!KANN[s]?t('sorte.soon.'+s):!n?t('sorte.leer'):'',alle=n>0&&a===n;
  return '<div class="bt5z"><span>'+esc(t('sorte.'+s))+'<br><span class="leise" id="bt5-'+s+'">'+esc(w?t('moment'):meldung(k)||grund||t('sorte.zahl',{a:a,n:n}))+'</span></span><button type="button" class="knopf klein" data-bt5="'+k+'" data-an="'+(alle?0:1)+'" aria-describedby="bt5-'+s+'" aria-label="'+esc(t('sorte.'+s)+': '+t(alle?'sorte.keine':'sorte.alle'))+'"'+(grund||w?' disabled':'')+'>'+esc(t(alle?'sorte.keine':'sorte.alle'))+'</button></div>'}).join('')+gang(ohne)+'</div>'}
function tipp(k,an){var K=kern(),id=k.slice(2),q='bt5-'+Date.now().toString(36)+'-'+(++NR);if(!K||WARTET[k])return;delete MELD[k];
 WARTET[k]={q:q,zeit:Date.now(),erfuellt:k.charAt(0)==='t'?function(){var o=nach(id);return !o||o.an===an}:function(d){return !!d&&d.tiere.every(function(o){return o.sorte!==id||o.an===an})}};
 if(k.charAt(0)==='t')K.befehl('btFrei',{q:q,id:id,an:an});else K.befehl('btFreiSorte',{q:q,sorte:id,an:an});
 neu();[700,2500,FRIST+300].forEach(function(ms){root.setTimeout(function(){if(WARTET[k]&&WARTET[k].q===q){HOLT=false;holen()}},ms)})}      // falls die Meldung ausbleibt
function an(karte){if(AUS||!karte)return;[].forEach.call(karte.querySelectorAll('[data-bt5]'),function(b){var k=b.getAttribute('data-bt5');if(k===FOKUS&&!b.disabled)b.focus({preventScroll:true});
  b.onclick=function(){tipp(k,k.charAt(0)==='t'?(b.getAttribute('aria-checked')==='true'?0:1):+b.getAttribute('data-an'))}})}
function stil(){if(D.getElementById('bt5Css'))return;var c=D.createElement('style');c.id='bt5Css';c.textContent='#ludus4 .l4u .l4karte:has(.bt5){max-height:86%;box-sizing:border-box;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain}#ludus4 .l4u .l4karte:has(.bt5)>.l4zu{position:sticky;top:0;right:auto;float:right;z-index:2;margin-right:-32px;min-width:44px;min-height:44px;background:var(--papier)}'+
 '#ludus4 .bt5{margin:6px 0;padding:6px 0;border-top:1px dotted var(--rand);border-bottom:1px dotted var(--rand)}#ludus4 .bt5+.ce5{border-top:0;margin-top:0}#ludus4 .bt5 p{margin:4px 0}#ludus4 .bt5 .knopf{min-height:44px}#ludus4 .bt5 .knopf:disabled{opacity:1;background:var(--papier2)}'+
 '#ludus4 .bt5s{display:flex;width:100%;align-items:center;justify-content:space-between;gap:8px;text-align:left}#ludus4 .bt5k{font-weight:normal;min-width:44px;text-align:center;padding:2px 6px;background:var(--papier);color:var(--tinte2);box-shadow:inset 0 0 0 2px var(--rand)}#ludus4 .bt5k.an{background:var(--gut);color:#f6ecd0}'+
 '#ludus4 .bt5b{display:grid;grid-template-columns:72px 1fr 48px;gap:8px;align-items:center;margin:4px 0}#ludus4 .bt5b b{font-weight:normal;text-align:right}#ludus4 .bt5r{display:block;height:12px;background:var(--papier2);box-shadow:inset 0 0 0 2px var(--rand);padding:2px}#ludus4 .bt5r i{display:block;height:100%}#ludus4 .bt5-gesund{background:var(--blut)}#ludus4 .bt5-gelernt{background:var(--gut)}'+
 '#ludus4 .bt5t{font-weight:normal;color:var(--blut)}#ludus4 .bt5z{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 44px 4px 0}#ludus4 .bt5z>span{min-width:0}#ludus4 .bt5z .knopf{flex:none}';D.head.appendChild(c)}
root.addEventListener('at3:tiertraining',function(e){if(!AUS&&TX&&e.detail)setze(e.detail)});
root.L4TIERFREIGABE={AUS:AUS,block:block,hahn:hahn,sorten:sorten,an:an,holen:holen,daten:function(){return DATEN},
 bereit:AUS?Promise.resolve():root.fetch(BASIS+'../../sprache/tierfreigabe-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j;holen()}).catch(function(e){if(root.console)console.warn('BT5 texts:',e)})};
})(typeof self!=='undefined'?self:this);
