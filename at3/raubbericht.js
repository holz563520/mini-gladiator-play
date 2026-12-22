// WAS DIE DATEI TUT: Raubzug im Tagesbericht (AT3 Schritt RZ9, RAUBZUG_FAHRPLAN.md; self.AT3RAUBBERICHT): je heimgekehrtem Raubzug vier Zeilen, Where, Who, What, Gold, gleich unter der Kopfzeile des Berichts.
// Angeschlossen an einer Stelle in ludus/bericht.js. Weltkern: sammle(a, h) merkt am laufenden Tag jede Heimkehr aus z.gla.rz.letzt (raubzug.js) → h.rb; baue(a, p, R) legt sie in den Bericht:
//   R.rb = [{q, o: Betrieb, g: Grund, s: 1 gewonnen, w: [Heimgekehrte], n: Zahl der Heimgekehrten, t: [Tote], v: [[Ware, Menge, Gold]] verkauft, l: [[Ware, Menge]] ins Lagerhaus, x: Wert davon am eigenen Stand (−1 = unbekannt),
//   k: Waffen, f: weggelaufene Tiere, e: Gold, m: Name der Stadt}], höchstens MAX je Tag · R.ru = [Betrieb, Tag] = noch unterwegs. Beide Felder sind freiwillig, alte Stände und Berichte laden unverändert.
// Hauptkern: html(H, R) setzt den Abschnitt in den fertigen Bericht, kopf(R) ist die Kopfzeile eines sonst ruhigen Tags. putz(R) wirft beim Laden Unlesbares weg, der Bericht bleibt.
// Es wird nur gelesen. Kosten: nichts je Bild, ein Vergleich alle 100 Ticks. Texte sprache/raubbericht-en.json. Notausschalter ?rz9=0, ?rz=0: Bericht wie vorher.
(function(root){
'use strict';
if(root.AT3RAUBBERICHT)return;
var NODE=typeof module!=='undefined'&&!!module.exports,AUS=!!(root.location&&/[?&]rz9?=0(?![0-9])/.test(root.location.search||'')),D=root.document,TX=null,TAG=12000,MAX=4,MANN=10,WAR=8;
var GR=['loaded','sold','no_market','blocked','empty','beaten','dead','left','recalled','off'];
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length>0&&s.length<=n}
function kurz(s){return String(s==null||s===''?'?':s).slice(0,80)}
function zahl(v){return ganz(v,0,1e9)?v:0}
function liste(L){return Array.isArray(L)?L:[]}

// ── Weltkern ──
function eintrag(l){return{q:kurz(l.q).slice(0,40),o:kurz(l.name),g:GR.indexOf(l.grund)>=0?l.grund:'off',s:l.sieg?1:0,w:liste(l.wer).slice(0,MANN).map(kurz),n:zahl(l.heim),t:liste(l.tote).slice(0,MANN).map(kurz),
 v:liste(l.verkauft).filter(function(e){return e[1]>0}).slice(0,WAR).map(function(e){return[kurz(e[0]).slice(0,40),zahl(e[1]),zahl(e[2])]}),l:liste(l.waren).filter(function(e){return e[1]>0}).slice(0,WAR).map(function(e){return[kurz(e[0]).slice(0,40),zahl(e[1])]}),
 x:ganz(l.wert,0,1e9)?l.wert:-1,k:zahl(l.stuecke),f:zahl(l.lief),e:zahl(l.gold),m:txt(l.ort,80)?l.ort:''}}
function sammle(a,h){var l=!AUS&&a.rz&&a.rz.letzt;if(!l||l.tag!==h.t)return;var L=h.rb||[],q=kurz(l.q).slice(0,40);if(L.length<MAX&&!L.some(function(e){return e.q===q})){L.push(eintrag(l));h.rb=L}}
function baue(a,p,R){if(AUS)return;if(p.rb&&p.rb.length)R.rb=p.rb;var b=a.rz&&a.rz.b,d=b?p.t-Math.floor(b.los/TAG)+1:0;if(d>0)R.ru=[kurz(b.ziel&&b.ziel.name),d]}
function namen(L){return Array.isArray(L)&&L.length<=MANN&&L.every(function(s){return txt(s,80)})}
function mengen(L,n){return Array.isArray(L)&&L.length<=WAR&&L.every(function(e){return Array.isArray(e)&&e.length===n&&txt(e[0],40)&&e.slice(1).every(function(v){return ganz(v,0,1e9)})})}
function gut(e){return !!e&&txt(e.q,40)&&txt(e.o,80)&&GR.indexOf(e.g)>=0&&namen(e.w)&&namen(e.t)&&mengen(e.v,3)&&mengen(e.l,2)&&ganz(e.x,-1,1e9)&&['s','n','k','f','e'].every(function(k){return ganz(e[k],0,1e9)})&&typeof e.m==='string'&&e.m.length<=80}
function putz(R){if(!R||typeof R!=='object')return R;if(R.rb!=null){R.rb=liste(R.rb).filter(gut).slice(0,MAX);if(!R.rb.length)delete R.rb}if(R.ru!=null&&!(Array.isArray(R.ru)&&R.ru.length===2&&txt(R.ru[0],80)&&ganz(R.ru[1],1,1e6)))delete R.ru;return R}

// ── Hauptkern ──
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function t(k,w,i){var s=TX&&TX[k]!=null?TX[k]:k;if(Array.isArray(s))s=s[(i>>>0)%s.length];return String(s).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function ware(w){return TX&&TX.waren&&TX.waren[w]||w.replace(/[-_]+/g,' ')}
function und(L){return L.length>1?L.slice(0,-1).join(', ')+' '+t('und')+' '+L[L.length-1]:L[0]||''}
function mannZahl(n){return t(n===1?'mann':'mann.n',{n:n})}
function zeilen(e){var Z=[],was=e.v.concat(e.l).reduce(function(L,x){var y=L.filter(function(q){return q[0]===x[0]})[0];if(y)y[1]+=x[1];else L.push([x[0],x[1]]);return L},[]).map(function(x){return x[1]+' '+ware(x[0])}),gold=[];
 if(e.k)was.push(t(e.k===1?'waffe':'waffen',{n:e.k}));
 Z.push(['wo',esc(e.o)]);
 Z.push(['wer',[esc(e.w.length?und(e.w):e.n?mannZahl(e.n):t('niemand'))].concat(e.t.map(function(n){return'<span class="rz9t">☠ '+esc(n)+'</span>'})).join('<br>')]);
 Z.push(['was',esc(was.length?und(was):t('nichts'))+(e.f?'<br>'+esc(t(e.f===1?'lief1':'lief',{n:e.f})):'')]);
 gold.push('<b>'+esc(t('gold',{g:e.e}))+'</b>'+(e.e&&e.m?' '+esc(t('gold.ort',{ort:e.m})):''));if(e.l.length)gold.push(esc(t(e.x>=0?'gold.lager':'gold.lager0',{g:e.x})));
 Z.push(['gold',gold.join('<br>')]);return Z}
function abschnitt(R){var q=Math.imul(R.t+1,7)>>>0;return'<h4>'+esc(t('teil'))+'</h4>'+liste(R.rb).map(function(e,i){return'<p class="lb2z">'+esc(t('satz.'+(e.t.length&&e.s?'tote':e.g),{n:e.t.length},q+i))+'</p><dl class="rz9">'+zeilen(e).map(function(z){return'<dt>'+esc(t('z.'+z[0]))+'</dt><dd>'+z[1]+'</dd>'}).join('')+'</dl>'}).join('')+
 (R.ru?'<p class="lb2z">'+esc(t(R.ru[1]===1?'fort1':'fort',{o:R.ru[0],n:R.ru[1]},q))+'</p>':'')}
// Kopfzeile, wenn sonst nichts los war: „A quiet day“ stimmt an einem Raubtag nicht
function kopf(R){return AUS||!TX?'':t('kopf',null,Math.imul(R.t+1,7))}
function html(H,R){if(AUS||!TX||!R.rb&&!R.ru)return H;var i=H.indexOf('</p>');i=i<0?0:i+4;return H.slice(0,i)+abschnitt(R)+H.slice(i)}

if(D&&!AUS&&root.fetch){var S=D.currentScript&&D.currentScript.src||'',v=(S.match(/[?&]v=([^&#]+)/)||[])[1]||'';
 root.fetch(S.replace(/[^/?#]*([?#].*)?$/,'')+'sprache/raubbericht-en.json'+(v?'?v='+v:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j}).catch(function(e){if(root.console)console.warn('RZ9 texts:',e)});
 var st=D.createElement('style');st.textContent='.rz9{display:grid;grid-template-columns:max-content 1fr;gap:1px 12px;margin:2px 0 8px}.rz9 dt{color:var(--tinte2)}.rz9 dd{margin:0;min-width:0;overflow-wrap:anywhere}.rz9 b{color:inherit}.rz9t{color:var(--blut)}';D.head.appendChild(st)}
var API={AUS:AUS,GR:GR,sammle:sammle,baue:baue,putz:putz,html:html,kopf:kopf,eintrag:eintrag,texte:function(j){if(j)TX=j;return TX}};
if(NODE)module.exports=API;root.AT3RAUBBERICHT=API;
})(typeof window!=='undefined'?window:typeof self!=='undefined'?self:this);
