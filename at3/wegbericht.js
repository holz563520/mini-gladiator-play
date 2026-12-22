// WAS DIE DATEI TUT: Überfälle der Wegelagerer im Tagesbericht (AT3 Schritt WL11, WEGELAGERER_FAHRPLAN.md; self.AT3WEGBERICHT): Überfälle, Beute, Tote und Alarme des Tages, gleich unter der Kopfzeile.
// Angeschlossen an einer Stelle in ludus/bericht.js. Weltkern: sammle(log, h, ab, bis) zählt die Einträge aus z.gla.wl.log (wegelager.js) mit Tick in [ab, bis), jeden genau einmal, in das freiwillige Feld
//   wl = {k: [[Überfälle, Siege] je Klasse aus KL], b: Beute, t: [eigene Tote], g: tote Gegner, z: Siege mit zugenagelten Kisten, c: [geöffnet, davon voll, Einheiten], d: daheim angekommen, e: vom Rabies-Erlös, v: verloren, a: [Zeugen, Alarme, Märsche, Soldaten am Versteck, leeres Lager]}
//   b, d und v = [Waren, Gold, Stücke, Ochsen, Karren]. Nur Zahlen und höchstens MAXT Namen, wächst nicht mit der Zahl der Überfälle. Losgehen, Lauern und Vorbeiziehen zählen nicht: Ohne Überfall, Beute oder Alarm gibt es kein Feld.
// Hauptkern: html(H, R) setzt den Abschnitt in den fertigen Bericht, kopf(R) ist die Kopfzeile eines sonst ruhigen Tags. putz(R) wirft beim Laden Unlesbares weg, der Bericht bleibt.
// Es wird nur gelesen. Kosten: nichts je Bild, höchstens zwölf Vergleiche alle 100 Ticks. Texte sprache/wegbericht-en.json. Notausschalter ?wl11=0, ?wl=0: Bericht wie vorher.
(function(root){
'use strict';
if(root.AT3WEGBERICHT)return;
var NODE=typeof module!=='undefined'&&!!module.exports,AUS=!!(root.location&&/[?&]wl(3|11)?=0(?![0-9])/.test(root.location.search||'')),D=root.document,TX=null,MAXT=20;
var KL=['wanderer','reiter','karren','karawane','soldaten','versteck'],ST={zeuge:0,sammeln:1,marsch:2,leer:4};      // versteck = Kampf gegen Soldaten am eigenen Lager
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function zahl(v){return ganz(v,0,1e9)?v:0}
function nullen(n){var L=[];while(n--)L.push(0);return L}
function plus(A,B){if(Array.isArray(B))for(var i=0;i<A.length;i++)A[i]+=zahl(B[i])}
function voll(L){return L.some(function(v){return v>0})}

// ── Weltkern ──
function neu(){return{k:KL.map(function(){return[0,0]}),b:nullen(5),t:[],g:0,z:0,c:nullen(3),d:nullen(5),e:0,v:nullen(5),a:nullen(5)}}
function sammle(log,h,ab,bis){if(AUS)return;log.forEach(function(m){if(!(m.tick>=ab&&m.tick<bis))return;var w=m.was,i;
  if(['won','lost','scattered','crates','stored','soldiers'].indexOf(w)<0&&!(w==='alarm'&&ST[m.stufe]!=null)&&!(m.weg&&voll(m.weg)))return;var W=h.wl||(h.wl=neu());
  if(w==='won'||w==='lost'||w==='scattered'){i=m.sold?5:KL.indexOf(m.klasse);if(i<0)i=0;W.k[i][0]++;if(w==='won')W.k[i][1]++;plus(W.b,m.beute);W.g+=zahl(m.gt);W.z+=m.zu?1:0;(m.tote||[]).forEach(function(n){if(W.t.length<MAXT)W.t.push(String(n||'?').slice(0,80))})}
  else if(w==='crates')plus(W.c,[1,m.n>0?1:0,m.n]);
  else if(w==='stored'){plus(W.d,[m.waren,m.gold,m.stuecke,zahl(m.stall)+zahl(m.beast)+zahl(m.rabies),m.karren]);W.e+=zahl(m.erloes)}
  else if(w==='soldiers')W.a[3]++;else if(w==='alarm')W.a[ST[m.stufe]]++;
  if(m.weg)plus(W.v,m.weg)})}
function reihe(L,n){return Array.isArray(L)&&L.length===n&&L.every(function(v){return ganz(v,0,1e12)})}
function gut(W){return !!W&&typeof W==='object'&&Array.isArray(W.k)&&W.k.length===KL.length&&W.k.every(function(e){return reihe(e,2)})&&reihe(W.b,5)&&reihe(W.d,5)&&reihe(W.v,5)&&reihe(W.c,3)&&reihe(W.a,5)&&reihe([W.g,W.z,W.e],3)&&
 Array.isArray(W.t)&&W.t.length<=MAXT&&W.t.every(function(s){return typeof s==='string'&&s.length>0&&s.length<=80})}
function putz(R){if(R&&R.wl!=null&&!gut(R.wl))delete R.wl;return R}

// ── Hauptkern ──
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function t(k,w,i){var s=TX&&TX[k]!=null?TX[k]:k;if(Array.isArray(s))s=s[(i>>>0)%s.length];return String(s).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function viele(k,n,w){w=w||{};w.n=n;return t(n===1?k+'.1':k,w)}
function und(L){return L.length>1?L.slice(0,-1).join(', ')+' '+t('und')+' '+L[L.length-1]:L[0]||''}
function beute(V){return und(['waren','gold','stueck','ochse','karre'].map(function(k,i){return V[i]?viele('b.'+k,V[i]):''}).filter(Boolean))}
function summe(W){return W.k.reduce(function(s,e){return[s[0]+e[0],s[1]+e[1]]},[0,0])}
function zeilen(W){var Z=[],S=summe(W),L=[],A=W.a;
 if(S[0])Z.push(['kampf',['<b>'+esc(viele('kampf',S[0]))+'</b> '+esc(S[1]===S[0]?t(S[0]===1?'sieg.1':'sieg.alle'):S[1]?t('sieg',{n:S[1]}):t(S[0]===1?'sieg.0.1':'sieg.0')),esc(und(W.k.map(function(e,i){return e[0]?viele('k.'+KL[i],e[0]):''}).filter(Boolean)))]]);
 if(S[1]||voll(W.b))L.push(esc(voll(W.b)?beute(W.b):t(W.z?'b.nurKisten':'b.nichts')));if(W.z>W.c[0])L.push(esc(t('kisten.zu')));      // schon geöffnete nicht mehr als zugenagelt melden
 if(W.c[0])L.push(esc(W.c[2]?t('kisten.auf',{n:W.c[2]}):t('kisten.stroh')));if(voll(W.d))L.push(esc(t('daheim',{was:beute(W.d)})+(W.e?' '+t('rabies',{g:W.e}):'')));if(voll(W.v))L.push('<span class="wl11r">'+esc(t('weg',{was:beute(W.v)}))+'</span>');
 if(L.length)Z.push(['beute',L]);
 if(S[0]||W.t.length||W.g)Z.push(['tote',W.t.map(function(n){return'<span class="wl11r">☠ '+esc(n)+'</span>'}).concat(esc(W.g?viele('gegner',W.g):W.t.length?t('gegner.0'):t('tote.0')))]);
 L=['zeuge','alarm','marsch','da','leer'].map(function(k,i){return A[i]?esc(viele('a.'+k,A[i])):''}).filter(Boolean);if(S[0]&&!L.length)L.push(esc(t('a.0')));if(L.length)Z.push(['alarm',L]);return Z}
function abschnitt(R){var W=R.wl,S=summe(W),q=Math.imul(R.t+1,7)>>>0;
 return'<h4>'+esc(t('teil'))+'</h4><p class="lb2z">'+esc(t('satz.'+(W.t.length?'tote':!S[0]?'danach':S[1]?'sieg':'nieder'),null,q))+'</p><dl class="wl11">'+zeilen(W).map(function(z){return'<dt>'+esc(t('z.'+z[0]))+'</dt><dd>'+z[1].join('<br>')+'</dd>'}).join('')+'</dl>'}
// Kopfzeile, wenn sonst nichts los war: „A quiet day“ stimmt an einem Überfalltag nicht
function kopf(R){return AUS||!TX?'':t(summe(R.wl)[1]?'kopf':'kopf.sonst',null,Math.imul(R.t+1,7))}
function html(H,R){if(AUS||!TX||!R.wl)return H;var i=H.indexOf('</p>');i=i<0?0:i+4;return H.slice(0,i)+abschnitt(R)+H.slice(i)}

if(D&&!AUS&&root.fetch){var S=D.currentScript&&D.currentScript.src||'',v=(S.match(/[?&]v=([^&#]+)/)||[])[1]||'';
 root.fetch(S.replace(/[^/?#]*([?#].*)?$/,'')+'sprache/wegbericht-en.json'+(v?'?v='+v:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j}).catch(function(e){if(root.console)console.warn('WL11 texts:',e)});
 var st=D.createElement('style');st.textContent='.wl11{display:grid;grid-template-columns:max-content 1fr;gap:1px 12px;margin:2px 0 8px}.wl11 dt{color:var(--tinte2)}.wl11 dd{margin:0;min-width:0;overflow-wrap:anywhere}.wl11 b{color:inherit}.wl11r{color:var(--blut)}';D.head.appendChild(st)}
var API={AUS:AUS,KL:KL,neu:neu,sammle:sammle,putz:putz,html:html,kopf:kopf,texte:function(j){if(j)TX=j;return TX}};
if(NODE)module.exports=API;root.AT3WEGBERICHT=API;
})(typeof window!=='undefined'?window:typeof self!=='undefined'?self:this);
