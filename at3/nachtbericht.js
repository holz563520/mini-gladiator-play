// WAS DIE DATEI TUT: Nachtarbeit im Tagesbericht (AT3 Schritt NA13, NACHTARBEIT_FAHRPLAN.md; self.AT3NACHTBERICHT): wer, wo, wie laut, wie viele Bewohner, was gelernt, welche Überraschung, dazu die Beute; und wer in der Nachtschule war.
// Angeschlossen an einer Stelle in ludus/bericht.js, Muster aus WL11 (wegbericht.js). Weltkern: sammle(W, h, ab, bis) liest W = z.gla.na: Der letzte Einsatz (letzt, nachtzug.js) kommt am Tag der Heimkehr genau einmal
//   (Kennung q) in das freiwillige Feld na = {e: [Einsatz], p: [Gold, Waren, Stücke] vom Tor nachgekommen}. Einsatz = {q, n Ziel, o Ort, h Hausart, g Grund, t Ziel tot, l lautestes Gehör 0–4 (−1 = nie an der Tür), w [Heimgekehrte], x [eigene Tote],
//   v [Namen der Opfer], z Zahl der Opfer, m [tote Bewohner, alle Bewohner] oder null, u [Überraschungen], b [Gold, Waren, Hehlerwert, liegengeblieben, am Tor, Brief], s [Stücke], c [[Kennung, Locks, Soft Feet, Quiet Hands, Fast Exit] in Zehnteln]}.
//   Zurückgerufene ohne Tote zählen nicht: Ohne Einsatz und ohne Nachgekommenes gibt es kein Feld. baue und schule: ns = [[Kennung, vier Werte in Zehnteln]] aus training.js letzter(z).nacht (NA5).
// Hauptkern: html(H, R, nm) setzt die Abschnitte in den fertigen Bericht, kopf(R) ist die Kopfzeile eines sonst ruhigen Tags. Wer noch nicht im Assessment Center war, zeigt ? statt Zahlen. putz(R) wirft beim Laden Unlesbares weg, der Bericht bleibt.
// Titel der Überraschungen holt der Bericht erst, wenn einer sie braucht (nachtueberraschung-en.json). Es wird nur gelesen. Kosten: nichts je Bild, ein Vergleich alle 100 Ticks. Notausschalter ?na13=0, ?na=0: Bericht wie vorher.
(function(root){
'use strict';
if(root.AT3NACHTBERICHT)return;
var NODE=typeof module!=='undefined'&&!!module.exports,AUS=!!(root.location&&/[?&]na(2|13)?=0(?![0-9])/.test(root.location.search||'')),D=root.document,TX=null,UE=null,LAED=null;
var FK=['s','l','k','f'],MAXE=8,MAXN=6,MAXU=20,MAXS=20,MAXP=160,HAUS=['shack','cottage','tenement','townhouse','domus','villa','palazzo'];
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function zahl(v){return ganz(v,0,1e9)?v:0}
function kurz(s,n){return String(s||'?').slice(0,n||80)}
function liste(L){return Array.isArray(L)?L:[]}
function zehntel(o){return FK.map(function(k){var v=Math.round(Number(o&&o[k])*10);return ganz(v,0,1000)?v:0})}
function lern(o){return Object.keys(o||{}).filter(function(id){return ganz(+id,1,2147483647)}).map(function(id){return[+id].concat(zehntel(o[id]))}).filter(function(e){return e[1]+e[2]+e[3]+e[4]>0})}

// ── Weltkern ──
function eintrag(l){var d=l.daheim,b=l.beute,O=liste(l.opfer),m=l.bewohner,da=m!=null||l.wahlen>0,aus=root.AT3NACHTLERNEN&&root.AT3NACHTLERNEN.AUS;
 return{q:kurz(l.q,40),n:kurz(l.name),o:String(l.ort||'').slice(0,80),h:HAUS.indexOf(l.hausart)>=0?l.hausart:'',g:kurz(l.grund,20),t:l.tot?1:0,l:da?Math.min(4,zahl(l.laut)):-1,
  w:(l.leute?liste(l.leute):Object.keys(l.gelernt||{}).map(Number)).filter(function(i){return ganz(i,1,2147483647)}).slice(0,5),x:liste(l.tote).slice(0,5).map(function(n){return kurz(n)}),
  v:(O.length?O.map(function(e){return String(e.name||'').slice(0,80)}):l.tot?[kurz(l.name)]:[]).filter(Boolean).slice(0,MAXN),z:Math.min(999,O.length||(l.tot?1:0)),m:m&&ganz(m[0],0,999)&&ganz(m[1],1,999)?[m[0],m[1]]:null,
  u:liste(l.ueberraschungen).slice(0,MAXU).map(function(k){return kurz(k,40)}),b:[zahl(d?d.gold:b&&b.gold),d?zahl(d.waren):liste(b&&b.waren).reduce(function(s,e){return s+zahl(e[1])},0),zahl(d&&d.wert),zahl(l.rest),d&&d.rest?1:0,zahl(l.brief)],
  s:d?liste(d.stuecke).slice(0,MAXS).map(function(s){return[String(s.name||'').slice(0,80),kurz(s.def,40)]}):[],c:aus?[]:lern(l.gelernt).slice(0,5)}}
function sammle(W,h,ab,bis){if(AUS)return;var l=W.letzt,m=W.meld,F=h.na;
 if(l&&l.q&&l.tag===h.t&&((l.grund!=='recalled'&&l.grund!=='off')||liste(l.tote).length)&&!(F&&(F.e.length>=MAXE||F.e.some(function(e){return e.q===kurz(l.q,40)}))))(F=h.na||(h.na={e:[],p:[0,0,0]})).e.push(eintrag(l));
 if(m&&m.art==='post'&&m.daheim&&m.tick>=ab&&m.tick<bis){F=h.na||(h.na={e:[],p:[0,0,0]});F.p[0]+=zahl(m.daheim.gold);F.p[1]+=zahl(m.daheim.waren);F.p[2]+=liste(m.daheim.stuecke).length}}
function name(a,R,id){var p=a.per[id];if(!R.N[id])R.N[id]=kurz(p&&p.g&&p.g.name)}
function baue(a,p,R,E){if(AUS)return;if(p.na){R.na=p.na;R.na.e.forEach(function(e){e.w.forEach(function(id){name(a,R,id)});e.c.forEach(function(c){name(a,R,c[0])})})}schule(a,R,E)}
function schule(a,R,E){if(AUS||!E||!E.nacht)return;var L=lern(E.nacht).sort(function(x,y){return x[0]-y[0]}).slice(0,MAXP);if(!L.length)return;R.ns=L;L.forEach(function(c){name(a,R,c[0])})}

// ── Spielstand ──
function text(s,n,leer){return typeof s==='string'&&s.length<=n&&(leer||s.length>0)}
function reihe(L,n,max){return Array.isArray(L)&&L.length===n&&L.every(function(v){return ganz(v,0,max||1e12)})}
function gutLern(L,n){return Array.isArray(L)&&L.length<=n&&L.every(function(c){return reihe(c,5,2147483647)&&c[0]>0})}
function gutEins(e){return !!e&&text(e.q,40)&&text(e.n,80)&&text(e.o,80,1)&&(e.h===''||HAUS.indexOf(e.h)>=0)&&text(e.g,20)&&ganz(e.t,0,1)&&ganz(e.l,-1,4)&&Array.isArray(e.w)&&e.w.length<=5&&e.w.every(function(i){return ganz(i,1,2147483647)})&&
 [[e.x,5,80],[e.v,MAXN,80],[e.u,MAXU,40]].every(function(q){return Array.isArray(q[0])&&q[0].length<=q[1]&&q[0].every(function(s){return text(s,q[2])})})&&ganz(e.z,0,999)&&(e.m===null||reihe(e.m,2,999))&&reihe(e.b,6)&&
 Array.isArray(e.s)&&e.s.length<=MAXS&&e.s.every(function(s){return Array.isArray(s)&&s.length===2&&text(s[0],80,1)&&text(s[1],40)})&&gutLern(e.c,5)}
function putz(R){if(R.na!=null){var F=R.na;if(!F||!Array.isArray(F.e)||!reihe(F.p,3))delete R.na;else{F.e=F.e.filter(gutEins).slice(0,MAXE);if(!F.e.length&&!F.p.some(Boolean))delete R.na}}if(R.ns!=null&&!gutLern(R.ns,MAXP))delete R.ns;return R}

// ── Hauptkern ──
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function t(k,w,i){var s=TX&&TX[k]!=null?TX[k]:k;if(Array.isArray(s))s=s[(i>>>0)%s.length];return String(s).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function viele(k,n){return t(n===1&&TX[k+'.1']!=null?k+'.1':k,{n:n})}
function und(L){return L.length>1?L.slice(0,-1).join(', ')+' '+t('und')+' '+L[L.length-1]:L[0]||''}
function rot(s){return'<span class="na13r">'+s+'</span>'}
function holen(f){var S=holen.s;return root.fetch(S.replace(/[^/?#]*([?#].*)?$/,'')+'sprache/'+f+(holen.v?'?v='+holen.v:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})}
function titel(L){return UE?und(L.map(function(k){var e=UE.ue&&UE.ue[k]||UE.wach&&UE.wach[k];return e&&e.t||k})):viele('ue.n',L.length)}
// Titel noch nicht da: Die Zahl steht schon, der Text kommt nach
function ueber(L){if(!UE&&D&&holen.s&&!LAED)LAED=holen('nachtueberraschung-en.json').then(function(j){UE=j;[].forEach.call(D.querySelectorAll('[data-na13]'),function(e){e.textContent=titel(e.dataset.na13.split(' '))})}).catch(function(e){LAED=null;if(root.console)console.warn('NA13 titles:',e)});
 return'<span data-na13="'+esc(L.join(' '))+'">'+esc(titel(L))+'</span>'}
function verborgen(id){var G=root.AT3SPIEL&&root.AT3SPIEL.glad,p=G&&G.per&&G.per[id];return !!(p&&p.u)}
function gelernt(R,c,nm){var u=verborgen(c[0]);return nm(R,c[0])+'<br>'+FK.map(function(k,i){return c[i+1]?'<span class="na13w">'+esc(t(k))+' <b>+'+(u?'?':(c[i+1]/10).toFixed(1))+'</b></span>':''}).filter(Boolean).join(' ')}
function stueck(s){var n=s[0],B=root.AT3BERICHT&&root.AT3BERICHT.texte();return n||B&&B.stueck&&B.stueck[s[1]]||s[1].replace(/[-_]/g,' ')}
function zeilen(R,e,nm){var Z=[],da=e.l>=0,L,m=e.m,f;Z.push(['ziel',['<b>'+esc(e.n)+'</b> '+esc(t(e.t?'ziel.tot':e.g==='dead'&&e.w.length?'ziel.vorher':'ziel.lebt'))]]);
 if(e.o||e.h)Z.push(['ort',[esc(e.h&&e.o?t('ort',{haus:t('haus.'+e.h),ort:e.o}):e.h?t('haus.'+e.h):e.o)]]);
 Z.push(['wer',[e.w.map(function(id){return nm(R,id)}).concat(e.x.map(function(n){return rot('☠ '+esc(n))})).join(', ')||esc(t('keiner'))]]);if(!da)return Z;
 Z.push(['laut',[e.l>=3?rot(esc(t('laut.'+e.l))):esc(t('laut.'+e.l))]]);
 L=[esc(m?!m[0]?t(m[1]===1?'haus.0.1':'haus.0',{m:m[1]}):m[0]>=m[1]?t(m[1]===1?'haus.alle.1':'haus.alle',{m:m[1]}):t('haus.n',{n:m[0],m:m[1]}):t('haus.zahl',{n:e.z}))];f=m?e.z-m[0]:0;
 if(e.z>1&&e.v.length)L.push('<span class="leise">'+esc(e.v.join(', ')+(e.z>e.v.length?' '+t('mehr',{n:e.z-e.v.length}):''))+'</span>');if(f>0)L.push(esc(viele('fremd',f)));Z.push(['haus',L]);
 if(e.w.length)Z.push(['lern',e.c.length?e.c.map(function(c){return gelernt(R,c,nm)}):[esc(t('lern.0'))]]);Z.push(['ue',[e.u.length?ueber(e.u):esc(t('ue.0'))]]);
 if(e.w.length){L=e.s.map(stueck);if(e.b[0])L.push(t('b.gold',{n:e.b[0]}));if(e.b[1])L.push(viele('b.waren',e.b[1])+(e.b[2]?' '+t('b.wert',{n:e.b[2]}):''));L=[esc(L.length?und(L)+'.':t('b.0'))];if(e.b[4])L.push(esc(t('b.tor')));if(e.b[3])L.push(esc(t('b.rest',{n:e.b[3]})));if(e.b[5])L.push(esc(t('b.brief',{n:e.b[5]})));Z.push(['beute',L])}
 return Z}
function abschnitt(R,nm){var q=Math.imul(R.t+1,7)>>>0,F=R.na,p=F&&F.p,h='',L=[];if(F){h='<h4>'+esc(t('teil'))+'</h4>'+F.e.map(function(e,i){var g=!e.w.length&&e.x.length?'g.tot':TX['g.'+e.g]!=null?'g.'+e.g:'g.sonst';
   return'<p class="lb2z">'+esc(t(g,null,q+i))+'</p><dl class="na13">'+zeilen(R,e,nm).map(function(z){return'<dt>'+esc(t('z.'+z[0]))+'</dt><dd>'+z[1].join('<br>')+'</dd>'}).join('')+'</dl>'}).join('');
  if(p[0])L.push(t('b.gold',{n:p[0]}));if(p[1])L.push(viele('b.waren',p[1]));if(p[2])L.push(viele('stueck',p[2]));if(L.length)h+='<p class="lb2z">'+esc(t('post',{was:und(L)}))+'</p>'}
 if(R.ns){var Y=R.ns.map(function(c){return'<div class="lb2g">'+gelernt(R,c,nm)+'</div>'});h+='<h4>'+esc(t('teil.schule'))+'</h4>'+Y.slice(0,5).join('')+(Y.length>5?'<details><summary>'+esc(t('schule.mehr',{n:Y.length-5}))+'</summary>'+Y.slice(5).join('')+'</details>':'')}
 return h}
// Kopfzeile, wenn sonst nichts los war
function kopf(R){return AUS||!TX?'':t(!R.na?'kopf.schule':!R.na.e.length?'kopf.post':R.na.e.every(function(e){return e.l>=0&&e.l<3})?'kopf':R.na.e.some(function(e){return e.l>=3})?'kopf.laut':'kopf.nichts',null,Math.imul(R.t+1,7))}
function html(H,R,nm){if(AUS||!TX||!R.na&&!R.ns)return H;var i=H.indexOf('</p>');i=i<0?0:i+4;return H.slice(0,i)+abschnitt(R,nm)+H.slice(i)}

if(D&&!AUS&&root.fetch){holen.s=D.currentScript&&D.currentScript.src||'';holen.v=(holen.s.match(/[?&]v=([^&#]+)/)||[])[1]||'';
 holen('nachtbericht-en.json').then(function(j){TX=j}).catch(function(e){if(root.console)console.warn('NA13 texts:',e)});
 var st=D.createElement('style');st.textContent='.na13{display:grid;grid-template-columns:max-content 1fr;gap:1px 12px;margin:2px 0 8px}.na13 dt{color:var(--tinte2)}.na13 dd{margin:0;min-width:0;overflow-wrap:anywhere}.na13 b,.na13w b{color:inherit}.na13r{color:var(--blut)}.na13w{display:inline-block;margin-right:8px}';D.head.appendChild(st)}
var API={AUS:AUS,eintrag:eintrag,sammle:sammle,baue:baue,schule:schule,putz:putz,html:html,kopf:kopf,texte:function(j,u){if(j)TX=j;if(u)UE=u;return TX}};
if(NODE)module.exports=API;root.AT3NACHTBERICHT=API;
})(typeof window!=='undefined'?window:typeof self!=='undefined'?self:this);
