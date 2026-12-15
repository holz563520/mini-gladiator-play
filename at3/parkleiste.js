// WAS DIE DATEI TUT: Parkleiste von Arena Theory 3.0 (Schritt B0, Neuausrichtung: aus der alten „Ludus-Leiste“ wird die Leiste des Arena-Parks).
// Eine Zeile unter der Uhr: Gold der Parkkasse, Mahlzeiten und Wasser in Tagen (Vorrat geteilt durch den Tagesbedarf der Leute: 1 Mahlzeit und 2 Wasser
// je Person und Tag wie ketten.js), Ruhm (wie am Plantisch, SB17) und wie viele Arbeitsstätten fehlen oder stillstehen. Antippen öffnet die Warenliste.
// Dazu die Zustandszeile je Arbeitsstätte („working / short of meat / idle / waiting for hands“) aus ketten.js werkStatus (Meldung ws).
// Briefe zählt die Leiste nicht: in der Neuausrichtung sprechen Parkbericht und Plantisch (Fahrplan B0, als überholt vermerkt).
// Kerne: nur Hauptkern, reine Anzeige aus Meldungen, die ohnehin kommen (waren, bau); höchstens einmal je Sekunde neu geschrieben, keine Zeichenarbeit.
// Notausschalter ?b0=0 (keine Leiste, keine Zustandszeile). Reine Rechnung werte() auch in Node (tests/at3-b0.cjs).
// LB0 (LUDUSBAU_FAHRPLAN.md, Thomas 15.12.2026): die Parkleiste ist vorerst aus (Ludus wie 1.0, kein Vorrat); ?lb=0 zeigt sie wie vorher.
(function(root){
'use strict';
var MAHL=3, WASSER=2, WILD=15;

// Werte aus Gold, Warenmeldung (waren.js meld) und Ruhm. Tage ganzzahlig abgerundet; ohne Leute null (nichts zu essen nötig).
function werte(gold,W,ruhm,rang){var r={gold:gold==null?null:gold|0,ruhm:ruhm==null?null:Math.max(0,Math.round(ruhm)),rang:rang?String(rang):'',leute:0,mahl:null,wasser:null,fehlt:0,still:0,arbeit:0,n:0};
 if(!W||!W.an||!W.start)return r;var K=W.ket,da=W.summe&&W.summe[0]||[];
 r.leute=K&&K.pers?K.pers.length:0;
 if(r.leute>0){r.mahl=Math.floor((da[MAHL]|0)/r.leute);r.wasser=Math.floor((da[WASSER]|0)/(2*r.leute))}
 if(K&&K.ws)K.ws.forEach(function(s){r.n++;var c=s&15;if(c===1)r.arbeit++;else if(c===2)r.fehlt++;else if(c===0)r.still++});
 return r}

// Zustand einer Stätte als Text (t aus der Sprachdatei)
function status(s,t){var c=s&15,w=s>>4;if(c===1)return t('b0.ws.1');if(c===3)return t('b0.ws.3');
 if(c===2)return t('b0.ws.2',{w:w===WILD?t('b0.wild'):t('ware.'+w)});return t('b0.ws.0')}

function tage(n,t){return n==null?'–':t(n===1?'b0.tag1':'b0.tage',{n:n})}
function html(r,t,esc){if(r.gold==null&&!r.leute)return '';var L=[];
 if(r.gold!=null)L.push(esc(t('b0.gold',{g:r.gold.toLocaleString('en')})));
 if(r.leute){var kl=function(n){return n!=null&&n<1?' class="schlecht"':''};
  L.push('<span'+kl(r.mahl)+'>'+esc(t('b0.mahl',{d:tage(r.mahl,t)}))+'</span>');
  L.push('<span'+kl(r.wasser)+'>'+esc(t('b0.wasser',{d:tage(r.wasser,t)}))+'</span>')}
 if(r.ruhm!=null)L.push(esc(t('b0.ruhm',{r:r.ruhm})+(r.rang?' ('+r.rang+')':'')));      // B5: Ruf der Schule
 if(r.n){if(r.fehlt)L.push('<span class="schlecht">'+esc(t('b0.fehlt',{n:r.fehlt}))+'</span>');else if(r.arbeit)L.push(esc(t('b0.arbeit',{n:r.arbeit,m:r.n})));else L.push(esc(t('b0.still')))}
 return L.join(' · ')}

// Anschluss im Spiel: el = <p id="parkLeiste">, quelle() liefert {gold, waren, ruhm}, auf() öffnet die Warenliste
function lb0(){return !(root.location&&/[?&]lb=0/.test(root.location.search||''))}
function neu(o){var el=o.el,letzt=0,aus=!!(root.location&&/[?&]b0=0/.test(root.location.search||''))||lb0();
 if(aus||!el){if(el)el.hidden=true;return{zeigen:function(){},aus:true}}
 el.onclick=function(){if(o.auf)o.auf()};el.style.cursor='pointer';el.title=o.t('b0.tipp');
 function zeigen(jetzt){var n=Date.now();if(!jetzt&&n-letzt<1000)return;letzt=n;var q=o.quelle(),h=html(werte(q.gold,q.waren,q.ruhm,q.rang),o.t,o.esc);
  el.hidden=!h;if(el._h!==h){el._h=h;el.innerHTML=h}}
 return{zeigen:zeigen,aus:false}}

var API={werte:werte,status:status,html:html,neu:neu,lb0:lb0,WILD:WILD};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.AT3PARKLEISTE=API;
})(typeof self!=='undefined'?self:this);
