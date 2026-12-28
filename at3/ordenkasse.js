// WAS DIE DATEI TUT: Das Gold der Mönche in der Halle der Toten (MOENCHE_FAHRPLAN.md, Schritt MO8). AT3ORDENKASSE, im Weltkern, im Hauptkern und in Node.
// Rechnung (Weltkern, einmal je Spieltag, gerufen von totenfans.js gleich nach den Münzen des Tags): An den Gräbern, über die heute gesungen wird (AT3ORDENTEXT.tag(), dieselbe
// Rechnung wie später zu hören, ohne Todestags- und stumme Lieder), kommt ein Aufschlag auf das Opfergeld dieses Tags in die Schale. Drei Tonarten der Predigt:
//   0 Soft Hands +25 %, kein Preis · 1 Open Hands +50 %, der Orden behält ein Zehntel des Aufschlags (gilt, wenn nichts gewählt ist) · 2 Locked Door +100 %, dafür am nächsten Tag
//   ein Viertel weniger Besucher in der ganzen Halle (andrang() → 750 statt 1000 Tausendstel, auch der Deckel sinkt an dem Tag von 120 auf 90).
// Grenzen: nie mehr als MAX (15 Gold) Aufschlag am Tag, gerechnet vor dem Zehnten. Wer nur einen Kampf hatte, bekommt nie einen Aufschlag (Kaufen und Verheizen bleibt ein Verlust).
// Die Tonart wechselt mit Befehl ordenTon {t} und gilt ab der nächsten Predigt (dem nächsten Tageswechsel). Nur ganze Zahlen in Hundertstel Gold, kein Zufall: auf jedem Gerät gleich.
// Spielstand, freiwillig, in der Tagesmarke des Totenbuchs (z.tb.f.o, geprüft von totenfans.js pruefe): o = {t: gewählte Tonart, d: Tag der letzten Predigt, v: Tonart an dem Tag,
//   b: Aufschlag an dem Tag vor dem Zehnten, g: davon in den Schalen, n: Gräber mit Aufschlag, L: [[Tag, b, g, v] … höchstens 8] für den Tagesbericht}. Fehlt o, gilt Open Hands.
// Hauptkern: Karte des Abts mit den drei Tonarten (karte()), bis MO5 über den Knopf am Opferstock auf Etage 1 zu erreichen. Texte sprache/ordenkasse-en.json.
// Kosten: einmal je Spieltag die Besucherliste und der Tagesplan (1.000 Tote wenige ms), sonst nichts. Zahlen sind Vorschläge (Regel 11). Notausschalter ?mo=0, ?mo8=0: exakt die Zahlen von TH8.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&!!module.exports;
function aus(){return /[?&]mo8?=0(?![0-9])/.test(root.location&&root.location.search||'')}
var TON=['soft','open','locked'],PROZENT=[25,50,100],ZEHNT=[0,10,0],MINDER=[1000,1000,750],MAX=1500,MAXL=8,ANFANG=1;
function ganz(v){return typeof v==='number'&&isFinite(v)&&v>0?Math.floor(v):0}
function g0(v){return v===0||ganz(v)===v&&v<1e12}
function TXT(){if(root.AT3ORDENTEXT)return root.AT3ORDENTEXT;if(NODE)return require('./barde/ordentext.js');if(typeof root.importScripts==='function'){try{root.importScripts('barde/ordentext.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3ORDENTEXT||null}
function ton(o){return o&&(o.t===0||o.t===1||o.t===2)?o.t:ANFANG}
function einmal(e){return Array.isArray(e.z)&&e.z[0]<2}
// Besucher morgen in Tausendsteln: nach einem Tag mit verschlossener Tür kommt ein Viertel weniger
function andrang(z,d){var f=z&&z.tb&&z.tb.f,o=f&&f.o;return !aus()&&o&&o.d===d-1&&o.b>0?MINDER[o.v]||1000:1000}
// Die Predigt eines Tags. M = {Grab: Münzen von heute in Hundertstel Gold}, gaeste() = Besucherliste von heute. → Aufschlag in den Schalen (Hundertstel Gold)
function tag(z,d,M,gaeste){var B=z&&z.tb,f=B&&B.f,T=B&&B.t,O=!aus()&&f&&T&&T.length?TXT():null;if(!O)return 0;
 var o=f.o||(f.o={t:ANFANG,L:[]});if(o.d!=null&&o.d>=d)return 0;
 var v=ton(o),plan=O.tag(z.seed>>>0,d,T,gaeste()),weg={},b=0,g=0,n=0,i,a,e,x,k;
 for(i=0;i<plan.length&&b<MAX;i++){a=plan[i];if(a.nr==null||a.sorte==='ernst'||a.sorte==='stumm'||weg[a.nr])continue;weg[a.nr]=1;e=T[a.nr];
  if(!e||einmal(e))continue;x=Math.min(Math.floor(ganz(M[a.nr])*PROZENT[v]/100),MAX-b);if(!x)continue;
  k=Math.floor(x*ZEHNT[v]/100);e.sch=ganz(e.sch)+x-k;b+=x;g+=x-k;n++}
 o.d=d;o.v=v;o.b=b;o.g=g;o.n=n;if(!Array.isArray(o.L))o.L=[];if(b){o.L.push([d,b,g,v]);if(o.L.length>MAXL)o.L.splice(0,o.L.length-MAXL)}
 return g}
var ARTEN={ordenTon:function(w){return !!w&&typeof w==='object'&&(w.t===0||w.t===1||w.t===2)}};
function befehl(z,art,w){var f=z&&z.tb&&z.tb.f;if(aus()||!f||art!=='ordenTon')return 0;(f.o||(f.o={t:ANFANG,L:[]})).t=w.t;return 1}
// Zeile für den Tagesbericht (ludus/bericht.js): [Aufschlag, davon abgeliefert, Tonart] eines Tags in Hundertstel Gold oder null
function fuerBericht(z,t){var o=z&&z.tb&&z.tb.f&&z.tb.f.o,x=o&&Array.isArray(o.L)&&o.L.filter(function(q){return q[0]===t})[0];return x?[x[1],x[2],x[3]]:null}
// Für die Karte (totenfans.js daten() → .toten.fans.orden)
function daten(z,d){var f=z&&z.tb&&z.tb.f,o=f&&f.o||{};if(aus()||!f)return null;var heute=o.d===f.d;return{t:ton(o),tag:f.d,heute:heute?{v:o.v,b:o.b,g:o.g,n:o.n}:null,minder:andrang(z,f.d)<1000,max:MAX}}
// Beim Laden (totenfans.js pruefe): Kaputtes fällt weg, dann gilt wieder Open Hands
function pruefe(o){if(!o||typeof o!=='object'||!(o.t===0||o.t===1||o.t===2))return null;var r={t:o.t,L:(Array.isArray(o.L)?o.L:[]).filter(function(x){return Array.isArray(x)&&x.length===4&&x.every(g0)&&x[3]<3}).slice(-MAXL).map(function(x){return x.slice()})};
 if([o.d,o.v,o.b,o.g,o.n].every(g0)&&o.v<3&&o.b<=MAX&&o.g<=o.b){r.d=o.d;r.v=o.v;r.b=o.b;r.g=o.g;r.n=o.n}return r}

var P={TON:TON,PROZENT:PROZENT,ZEHNT:ZEHNT,MINDER:MINDER,MAX:MAX,ANFANG:ANFANG,ARTEN:ARTEN,aus:aus,ton:ton,andrang:andrang,tag:tag,befehl:befehl,fuerBericht:fuerBericht,daten:daten,pruefe:pruefe};
root.AT3ORDENKASSE=P;if(NODE)module.exports=P;

// ══════ Hauptkern: die Karte des Abts ══════
var D=root.document;if(!D||aus())return;
var TX=null,SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',NR=0,ID='mo-abt',STOCK='th-ding-opferstock';
function t(k,w){var s=TX&&TX[k];if(Array.isArray(s))s=s[(++NR+Math.floor(Date.now()/60000))%s.length];return String(s==null?'':s).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function gold(c){var s=(ganz(c)/100).toFixed(2).replace(/\.?0+$/,'');return s}
function kern(){var S=root.AT3SPIEL,k=S&&S.kern&&S.kern();return k&&k.leute&&k.befehl?k:null}
function kartEl(){return D.querySelector('#ludus4 .l4u .l4karte')}
function hole(){var k=kern();return k?k.leute({frage:'toten',nr:0,fans:1}).then(function(r){return r&&r.toten&&r.toten.fans&&r.toten.fans.orden||null}):Promise.resolve(null)}
function el(tag,cls,text){var e=D.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function stand(o,neu){var L=[],h=o.heute;
 if(!h)L.push(t('stand.nie'));else if(!h.b)L.push(t('stand.leer',{ton:t('ton.'+TON[h.v])}));else L.push(t(h.g<h.b?'stand.zehnt':'stand',{n:h.n,graves:h.n===1?'grave':'graves',b:gold(h.b),g:gold(h.g),ton:t('ton.'+TON[h.v])}));
 if(o.minder)L.push(t('stand.minder'));if(h&&h.b>=o.max)L.push(t('stand.deckel',{max:gold(o.max)}));
 if(neu!=null)L.push(t('gewaehlt.'+TON[neu]));else if(h&&h.v!==o.t)L.push(t('morgen',{ton:t('ton.'+TON[o.t])}));return L}
function fuelle(k,o,neu){var b=k.querySelector('.moTon'),s=k.querySelector('.moStand');if(!b||!s)return;b.textContent='';s.textContent='';
 TON.forEach(function(n,i){var x=el('button','knopf klein moKnopf');x.type='button';x.dataset.mo8=i;x.setAttribute('aria-pressed',o.t===i?'true':'false');x.appendChild(el('b',null,t('ton.'+n)));x.appendChild(el('span',null,t('wirkung.'+n)));
  x.onclick=function(){if(o.t===i)return;var kk=kern();if(!kk)return;kk.befehl('ordenTon',{t:i});o.t=i;fuelle(k,o,i)};b.appendChild(x)});
 stand(o,neu).forEach(function(z){s.appendChild(el('p',null,z))})}
// Die Karte des Abts öffnen. MO5 ruft das beim Antippen des Abts. → Promise<true|false>
function karte(){var k=kartEl();if(!k||!TX||!kern())return Promise.resolve(false);stil();k.classList.remove('thRedet');k.classList.add('thKarte');k.scrollTop=0;k.dataset.id=ID;k.textContent='';
 var zu=el('button','l4zu','×');zu.setAttribute('aria-label','Close');k.appendChild(zu);k.appendChild(el('b',null,t('name')));k.appendChild(D.createElement('br'));k.appendChild(el('span','leise',t('sub')));
 k.appendChild(el('p','l4schild','“'+t('schild')+'”'));k.appendChild(el('p','moFrage',t('frage')));k.appendChild(el('div','moTon'));k.appendChild(el('div','moStand'));k.hidden=false;
 return hole().then(function(o){if(k.dataset.id!==ID)return false;if(!o){k.querySelector('.moStand').appendChild(el('p',null,t('stand.nie')));return false}fuelle(k,o);return true})}
function stil(){if(D.getElementById('moStil')||!D.head)return;var s=el('style');s.id='moStil';
 s.textContent='#ludus4 .moFrage{margin:8px 0 4px}#ludus4 .moTon{display:flex;flex-direction:column;gap:5px}#ludus4 .moTon .moKnopf{display:block;width:100%;text-align:left;font-family:inherit;line-height:1.15;padding:5px 8px;white-space:normal;opacity:.78}'+
  '#ludus4 .moTon .moKnopf b{display:block}#ludus4 .moTon .moKnopf[aria-pressed="true"]{opacity:1;outline:2px solid #e0b040;outline-offset:-2px}#ludus4 .moTon .moKnopf[aria-pressed="true"] b::after{content:" ✓"}#ludus4 .moStand p{margin:5px 0 0}#ludus4 .moZumAbt{margin:6px 0 2px}';D.head.appendChild(s)}
// Bis die drei am Opferstock stehen (MO5): Knopf auf der Karte des Opferstocks, nur auf Etage 1 und nur, wenn schon jemand in der Halle liegt
function amStock(){var H=root.L4TOTE,k=kartEl();if(!H||!k||!TX||k.hidden||k.querySelector('.moZumAbt')||H.etage&&H.etage()!==0||!(H.zahl&&H.zahl()>0)||!kern())return;stil();
 var x=el('button','knopf klein moZumAbt',t('zumAbt'));x.type='button';x.onclick=function(){karte()};k.appendChild(x)}
root.addEventListener('ludus4u:tap',function(ev){var d=ev.detail||{};if(d.karte==='totenhalle'&&d.id===STOCK)setTimeout(amStock,0)});
P.karte=karte;P.texte=function(){return TX};
P.bereit=root.fetch(BASIS+'sprache/ordenkasse-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j;return true}).catch(function(x){if(root.console)console.warn('MO8 texts:',x);return false});
})(typeof self!=='undefined'?self:this);
