// WAS DIE DATEI TUT: Bedienung des Kampfeditors 3D (kampf3d-editor.html, Thomas 29.12.2026). Je Seite bis zu 8 Trupps und zusammen 100 Leute; je Trupp Typ, Anzahl, Können 1 bis 10, Rüstung, Wesen.
// Typen und Wesen kommen aus dem neuesten 3D-Stand (figur3d-stand/editor-leute.json und verstand-werte.js), neue erscheinen von selbst. Der Kampf läuft in kampf3d-feld.html als Rahmen, danach ist die Aufstellung noch da.
// Kein Spielstand: gemerkt wird nur die Aufstellung (localStorage at3-kampfeditor3d), der Link trägt sie im Anker.
(function(G){
'use strict';
var D=G.document,V='2d8ef870',ORT='figur3d-stand/',MAX=100,TRUPPS=8,$=function(i){return D.getElementById(i)};
var RUEST={keine:'Keine',leather:'Leder',medium:'Verstärkt',metal:'Metall'},TYPEN={},WESEN=[];
var VORLAGEN=[['1 gegen 1',[['titus',1,5]],[['felix',1,5]]],['Legende gegen 10',[['varro',1,10,'metal']],[['milo',5,1],['felix',5,2]]],['5 gegen 5',[['brutus',2,6],['cassia',3,5,'leather']],[['rufus',3,6],['bullo',2,4,'leather']]],['20 gegen 20',[['titus',12,5,'medium'],['cassia',8,6]],[['rufus',12,5],['varro',8,6,'metal']]],['50 gegen 50',[['titus',30,4,'medium'],['brutus',20,6]],[['felix',30,4],['varro',20,6,'metal']]],['100 gegen 100',[['titus',40,5,'medium'],['cassia',30,5,'leather'],['brutus',30,6]],[['felix',40,4],['rufus',30,6],['varro',30,5,'metal']]]];
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
function zahl(x,a,b,s){x=Math.floor(+x);return x>=a&&x<=b?x:s}
function wurf(){return 1+Math.floor(Math.random()*999999)}
function trupp(o){o=o||{};return{t:TYPEN[o.t]?o.t:Object.keys(TYPEN)[0],n:zahl(o.n,1,MAX,1),k:zahl(o.k,1,10,5),r:RUEST[o.r]?o.r:'keine',w:WESEN.indexOf(o.w)>=0?o.w:'zufall'}}
function summe(s){return s.reduce(function(a,q){return a+q.n},0)}
// Mehr als 100 je Seite: die letzten Trupps schrumpfen
function ordne(o){o=o&&typeof o==='object'?o:{};var s=[0,1].map(function(i){var L=(o.s&&Array.isArray(o.s[i])?o.s[i]:[]).slice(0,TRUPPS).map(trupp),frei=MAX;L=L.filter(function(q){q.n=Math.min(q.n,frei);frei-=q.n;return q.n>0});return L.length?L:[trupp({t:i?'felix':'titus'})]});return{s:s,p:/^(grube|feld)$/.test(o.p)?o.p:'auto',nr:zahl(o.nr,1,999999,wurf())}}
var A;
function lies(){try{var h=G.location.hash.match(/^#a=(.+)$/);if(h)return ordne(JSON.parse(decodeURIComponent(h[1])))}catch(e){}try{return ordne(JSON.parse(G.localStorage.getItem('at3-kampfeditor3d')))}catch(e){return ordne()}}
function anker(){return'#a='+encodeURIComponent(JSON.stringify(A))}
function merke(){try{G.localStorage.setItem('at3-kampfeditor3d',JSON.stringify(A))}catch(e){}}
function wahl(L,da){return L.map(function(q){return'<option value="'+esc(q[0])+'"'+(q[0]===da?' selected':'')+'>'+esc(q[1])+'</option>'}).join('')}
function male(){
 [0,1].forEach(function(i){$('seite'+i).innerHTML=A.s[i].map(function(q,j){var w='data-s="'+i+'" data-j="'+j+'"';
  return'<div class="trupp"><label class="breit">Typ<select '+w+' data-f="t">'+wahl(Object.keys(TYPEN).map(function(t){return[t,TYPEN[t].name+', '+TYPEN[t].text]}),q.t)+'</select></label>'+
   '<label class="breit">Anzahl<span class="zahl"><button class="knopf" '+w+' data-d="-1" aria-label="Einer weniger">−</button><input '+w+' data-f="n" inputmode="numeric" maxlength="3" value="'+q.n+'" aria-label="Anzahl"><button class="knopf" '+w+' data-d="1" aria-label="Einer mehr">+</button></span><input type="range" min="1" max="'+MAX+'" value="'+q.n+'" '+w+' data-f="n" aria-label="Anzahl schieben"></label>'+
   '<label class="breit">Können <span data-k="'+i+'-'+j+'">'+q.k+'</span> von 10<input type="range" min="1" max="10" value="'+q.k+'" '+w+' data-f="k"></label>'+
   '<label>Rüstung<select '+w+' data-f="r">'+wahl(Object.keys(RUEST).map(function(r){return[r,RUEST[r]]}),q.r)+'</select></label>'+
   '<label>Wesen<select '+w+' data-f="w">'+wahl([['zufall','Gemischt']].concat(WESEN.map(function(n){return[n,n]})),q.w)+'</select></label>'+
   (A.s[i].length>1?'<button class="knopf klein breit weg" '+w+' data-weg="1">Trupp weg</button>':'')+'</div>'}).join('')});
 $('platz').value=A.p;$('nummer').value=A.nr;zeige()}
function zeige(){[0,1].forEach(function(i){$('summe'+i).textContent=summe(A.s[i])+' von '+MAX;D.querySelector('[data-plus="'+i+'"]').disabled=A.s[i].length>=TRUPPS||summe(A.s[i])>=MAX});
 var n=summe(A.s[0])+summe(A.s[1]);$('hinweis').textContent='Alle kämpfen mit dem Gladius, andere Waffen und Schilde können in 3D noch nicht kämpfen. '+(n>16?'Jeder Mann wird mit echter Physik gerechnet. Bei '+n+' Leuten läuft der Kampf darum wahrscheinlich in Zeitlupe, umso langsamer, je schwächer das Gerät ist. Das Tempo steht oben rechts im Kampf.':'');merke()}
function setze(e){var t=e.target,f=t.dataset.f;if(!f)return;var q=A.s[t.dataset.s][t.dataset.j];
 if(f==='n'){if(t.type!=='range'&&e.type==='input')return;var frei=MAX-summe(A.s[t.dataset.s])+q.n;q.n=Math.min(frei,zahl(t.value,1,MAX,q.n));gleich(t,q.n)}
 else if(f==='k'){q.k=zahl(t.value,1,10,5);D.querySelector('[data-k="'+t.dataset.s+'-'+t.dataset.j+'"]').textContent=q.k}else q[f]=t.value;zeige()}
function gleich(t,n){[].forEach.call(D.querySelectorAll('[data-f="n"][data-s="'+t.dataset.s+'"][data-j="'+t.dataset.j+'"]'),function(x){x.value=n})}
function klick(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset;
 if(d.d){var q=A.s[d.s][d.j],frei=MAX-summe(A.s[d.s])+q.n;q.n=Math.max(1,Math.min(frei,q.n+(+d.d)));gleich(b,q.n);zeige();e.preventDefault()}
 else if(d.weg){A.s[d.s].splice(+d.j,1);male()}
 else if(d.plus!==undefined){A.s[d.plus].push(trupp({t:Object.keys(TYPEN)[A.s[d.plus].length%Object.keys(TYPEN).length],n:Math.min(5,MAX-summe(A.s[d.plus]))}));male()}
 else if(d.vor){var v=VORLAGEN[+d.vor],m=function(L){return L.map(function(q){return{t:q[0],n:q[1],k:q[2],r:q[3]}})};A=ordne({s:[m(v[1]),m(v[2])],p:'auto',nr:wurf()});male()}
 else if(b.id==='wurf'){A.nr=wurf();$('nummer').value=A.nr;merke()}
 else if(b.id==='link'){var u=G.location.href.replace(/#.*$/,'')+anker();G.navigator.clipboard.writeText(u).then(function(){b.textContent='Kopiert'},function(){G.prompt('Link zu dieser Aufstellung',u)});setTimeout(function(){b.textContent='Link kopieren'},1800)}
 else if(b.id==='los'){merke();var r=D.createElement('iframe');r.id='kampf';r.title='3D-Kampf';r.src='kampf3d-feld.html'+G.location.search+anker();D.body.appendChild(r);r.focus()}}
G.addEventListener('message',function(e){if(e.origin!==G.location.origin||!e.data||e.data.at3!=='kampf3d')return;var r=$('kampf');if(e.data.zu&&r){r.remove();$('los').focus()}});
function holen(u,art){return G.fetch(u).then(function(r){if(!r.ok)throw Error(u+' '+r.status);return r[art]()})}
holen(ORT+'stand.json?t='+Date.now(),'json').then(function(s){$('stand').textContent='Stand vom '+new Date(s.datum).toLocaleString('de-DE',{dateStyle:'medium',timeStyle:'short'})+' ('+s.commit+').';
 return Promise.all([holen(ORT+'editor-leute.json?v='+s.hash,'json'),new Promise(function(ok,nein){var x=D.createElement('script');x.src=ORT+'verstand-werte.js?v='+s.hash;x.onload=ok;x.onerror=nein;D.head.appendChild(x)})])}).then(function(r){
 TYPEN=r[0].typen;WESEN=Object.keys(G.KD4VERSTANDWERTE.wesen);A=lies();
 $('vorlagen').innerHTML=VORLAGEN.map(function(v,i){return'<button class="knopf klein" data-vor="'+i+'">'+v[0]+'</button>'}).join('');male();
 D.addEventListener('input',setze);D.addEventListener('change',function(e){if(e.target.id==='platz'){A.p=e.target.value;merke()}else if(e.target.id==='nummer'){A.nr=zahl(e.target.value,1,999999,A.nr);e.target.value=A.nr;merke()}else setze(e)});D.addEventListener('click',klick)
}).catch(function(e){$('stand').textContent='Der 3D-Stand ließ sich nicht laden: '+(e&&e.message||e)});
})(window);
