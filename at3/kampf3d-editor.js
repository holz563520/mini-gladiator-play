// WAS DIE DATEI TUT: Bedienung des Kampfeditors 3D (kampf3d-editor.html, Thomas 29.12.2026). Je Seite bis zu 8 Trupps und zusammen 100 Leute; je Trupp Typ, Anzahl, Können 1 bis 10, Waffe, Schild, Rüstung, Güte, Helm, Gürtel, Umhang, Wesen, vieles auch „Gemischt“ (jeder Mann etwas anderes).
// Alle Menüs kommen aus der Angebotsliste des neuesten 3D-Stands (figur3d-stand/angebot.json, tools/kampf3d-angebot.cjs), Neues erscheint von selbst. Hier steht mit Absicht keine zweite Liste. Regeln für Trupps: kampf3d-wahl.js. Der Kampf läuft in kampf3d-feld.html als Rahmen, danach ist die Aufstellung noch da.
// Kein Spielstand: gemerkt wird nur die Aufstellung (localStorage at3-kampfeditor3d), der Link trägt sie im Anker.
(function(G){
'use strict';
var D=G.document,V='5b796f83',ORT='figur3d-stand/',X=G.K3DWAHL,MAX=X.MAX,TRUPPS=X.TRUPPS,zahl=X.zahl,$=function(i){return D.getElementById(i)};
var AN=null,MIX={h:'misch',b:'misch',u:'misch',a:'misch',s:'misch'};// AN = Angebotsliste
// Vorlagen: [Name, Blau, Rot], je Trupp [Typ, Anzahl, Können, Rüstung, mehr]
var VORLAGEN=[['1 gegen 1',[['titus',1,5]],[['felix',1,5]]],['3 gegen 3',[['titus',2,5,'leather'],['brutus',1,6]],[['rufus',2,5,'leather'],['varro',1,6]]],['5 gegen 5',[['brutus',2,6],['cassia',3,5,'leather']],[['rufus',3,6],['bullo',2,4,'leather']]],['10 gegen 10',[['titus',6,5,'medium'],['cassia',4,6,'leather']],[['felix',6,5,'medium'],['varro',4,6,'leather']]],['10 gegen 10 gemischt',[['titus',4,5,'misch',MIX],['cassia',3,5,'misch',MIX],['brutus',3,5,'misch',MIX]],[['felix',4,5,'misch',MIX],['varro',3,5,'misch',MIX],['bullo',3,5,'misch',MIX]]],['Legende gegen 10',[['varro',1,10,'metal']],[['milo',5,1],['felix',5,2]]],['20 gegen 20',[['titus',12,5,'medium'],['cassia',8,6]],[['rufus',12,5],['varro',8,6,'metal']]],['50 gegen 50',[['titus',30,4,'medium'],['brutus',20,6]],[['felix',30,4],['varro',20,6,'metal']]],['100 gegen 100',[['titus',40,5,'medium'],['cassia',30,5,'leather'],['brutus',30,6]],[['felix',40,4],['rufus',30,6],['varro',30,5,'metal']]]];
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
function wurf(){return 1+Math.floor(Math.random()*999999)}
function trupp(o){return X.trupp(o,AN)}
function irgend(L){return L[Math.floor(Math.random()*L.length)]}
function summe(s){return s.reduce(function(a,q){return a+q.n},0)}
// Mehr als 100 je Seite: die letzten Trupps schrumpfen
function ordne(o){o=o&&typeof o==='object'?o:{};var s=[0,1].map(function(i){var L=(o.s&&Array.isArray(o.s[i])?o.s[i]:[]).slice(0,TRUPPS).map(trupp),frei=MAX;L=L.filter(function(q){q.n=Math.min(q.n,frei);frei-=q.n;return q.n>0});return L.length?L:[trupp({t:i?'felix':'titus'})]});return{s:s,p:/^(grube|feld)$/.test(o.p)?o.p:'auto',nr:zahl(o.nr,1,999999,wurf())}}
var A;
function lies(){try{var h=G.location.hash.match(/^#a=(.+)$/);if(h)return ordne(JSON.parse(decodeURIComponent(h[1])))}catch(e){}try{return ordne(JSON.parse(G.localStorage.getItem('at3-kampfeditor3d')))}catch(e){return ordne()}}
function anker(){return'#a='+encodeURIComponent(JSON.stringify(A))}
function merke(){try{G.localStorage.setItem('at3-kampfeditor3d',JSON.stringify(A))}catch(e){}}
function wahl(L,da){return L.map(function(q){return'<option value="'+esc(q[0])+'"'+(String(q[0])===String(da)?' selected':'')+'>'+esc(q[1])+'</option>'}).join('')}
function male(){
 [0,1].forEach(function(i){$('seite'+i).innerHTML=A.s[i].map(function(q,j){var w='data-s="'+i+'" data-j="'+j+'"';
  return'<div class="trupp"><label class="breit">Typ<select '+w+' data-f="t">'+wahl(AN.leute.map(function(l){return[l.id,l.name+', '+l.text]}),q.t)+'</select></label>'+
   '<label class="breit">Anzahl<span class="zahl"><button class="knopf" '+w+' data-d="-1" aria-label="Einer weniger">−</button><input '+w+' data-f="n" inputmode="numeric" maxlength="3" value="'+q.n+'" aria-label="Anzahl"><button class="knopf" '+w+' data-d="1" aria-label="Einer mehr">+</button></span><input type="range" min="1" max="'+MAX+'" value="'+q.n+'" '+w+' data-f="n" aria-label="Anzahl schieben"></label>'+
   '<label class="breit">Können <span data-k="'+i+'-'+j+'">'+q.k+'</span> von 10<input type="range" min="1" max="10" value="'+q.k+'" '+w+' data-f="k"></label>'+
   [['a','Waffe'],['s','Schild'],['r','Rüstung'],['g','Güte'],['h','Helm'],['b','Gürtel'],['u','Umhang'],['w','Wesen']].map(function(f){var L=f[0]==='w'?[['zufall','Gemischt']].concat(AN.wesen.map(function(n){return[n,n]})):X.menue[f[0]](AN,q),Q={b:AN.guertel,u:AN.umhang}[f[0]];
    return'<label>'+f[1]+(Q&&X.nurBild(Q)?', nur Aussehen':'')+'<select '+w+' data-f="'+f[0]+'"'+(L.length<2?' disabled':'')+'>'+wahl(L,q[f[0]])+'</select></label>'}).join('')+
   (A.s[i].length>1?'<button class="knopf klein breit weg" '+w+' data-weg="1">Trupp weg</button>':'')+'</div>'}).join('')});
 $('platz').value=A.p;$('nummer').value=A.nr;zeige()}
function zeige(){[0,1].forEach(function(i){$('summe'+i).textContent=summe(A.s[i])+' von '+MAX;if(D.activeElement!==$('zahl'+i))$('zahl'+i).value=summe(A.s[i]);D.querySelector('[data-plus="'+i+'"]').disabled=A.s[i].length>=TRUPPS||summe(A.s[i])>=MAX});
 var n=summe(A.s[0])+summe(A.s[1]);$('hinweis').textContent='Eine Waffe für zwei Hände geht nicht mit Schild. '+(AN.waffe.some(function(e){return e.grob})?'„Noch grob“ heißt: Die Waffe trifft in 3D noch deutlich seltener als der Gladius. ':'')+(AN.nochNicht.length?'Noch nicht dabei: '+AN.nochNicht.map(function(e){return e.name}).join(', ')+'. ':'')+(n>16?'Jeder Mann wird mit echter Physik gerechnet. Bei '+n+' Leuten läuft der Kampf darum wahrscheinlich in Zeitlupe, umso langsamer, je schwächer das Gerät ist. Das Tempo steht oben rechts im Kampf.':'');merke()}
function setze(e){var t=e.target,f=t.dataset.f;if(!f)return;var q=A.s[t.dataset.s][t.dataset.j];
 if(f==='n'){if(t.type!=='range'&&e.type==='input')return;var frei=MAX-summe(A.s[t.dataset.s])+q.n;q.n=Math.min(frei,zahl(t.value,1,MAX,q.n));gleich(t,q.n)}
 else if(f==='k'){q.k=zahl(t.value,1,10,5);D.querySelector('[data-k="'+t.dataset.s+'-'+t.dataset.j+'"]').textContent=q.k}else{var neu={};for(var a in q)neu[a]=q[a];neu[f]=t.value;for(a in neu=trupp(neu))q[a]=neu[a];if(f==='r'||f==='a'){/* andere Rüstung, andere Güten. Andere Waffe, andere Schilde */var z=f==='r'?'g':'s',L=X.menue[z](AN,q),g=D.querySelector('[data-f="'+z+'"][data-s="'+t.dataset.s+'"][data-j="'+t.dataset.j+'"]');g.innerHTML=wahl(L,q[z]);g.disabled=L.length<2}}zeige()}
// Oben: wie viele gegen wie viele
function viele(i,t){A.s[i]=X.groesse(A.s[i],zahl(t.value,1,MAX,summe(A.s[i])));t.value=summe(A.s[i]);male()}
// Alles würfeln: andere Leute, andere Ausrüstung, neue Kampfnummer. Die beiden Zahlen oben bleiben
function wuerfle(){A.s=A.s.map(function(L){var n=summe(L),T=[],k=1+Math.floor(Math.random()*Math.min(3,n));while(T.length<k){var q={t:irgend(AN.leute).id,n:1+Math.floor(Math.random()*4),k:1+Math.floor(Math.random()*10),w:irgend(['zufall'].concat(AN.wesen))};['a','s','r','g','h','b','u'].forEach(function(f){q=trupp(q);q[f]=irgend(X.menue[f](AN,q))[0]});T.push(trupp(q))}return X.groesse(T,n)});A.nr=wurf();male()}
function gleich(t,n){[].forEach.call(D.querySelectorAll('[data-f="n"][data-s="'+t.dataset.s+'"][data-j="'+t.dataset.j+'"]'),function(x){x.value=n})}
function klick(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset;
 if(d.d){var q=A.s[d.s][d.j],frei=MAX-summe(A.s[d.s])+q.n;q.n=Math.max(1,Math.min(frei,q.n+(+d.d)));gleich(b,q.n);zeige();e.preventDefault()}
 else if(d.weg){A.s[d.s].splice(+d.j,1);male()}
 else if(d.plus!==undefined){A.s[d.plus].push(trupp({t:AN.leute[A.s[d.plus].length%AN.leute.length].id,n:Math.min(5,MAX-summe(A.s[d.plus]))}));male()}
 else if(d.vor){var v=VORLAGEN[+d.vor],m=function(L){return L.map(function(q){var o={t:q[0],n:q[1],k:q[2],r:q[3]};for(var a in q[4])o[a]=q[4][a];return o})};A=ordne({s:[m(v[1]),m(v[2])],p:'auto',nr:wurf()});male()}
 else if(b.id==='wuerfeln')wuerfle()
 else if(b.id==='wurf'){A.nr=wurf();$('nummer').value=A.nr;merke()}
 else if(b.id==='link'){var u=G.location.href.replace(/#.*$/,'')+anker();G.navigator.clipboard.writeText(u).then(function(){b.textContent='Kopiert'},function(){G.prompt('Link zu dieser Aufstellung',u)});setTimeout(function(){b.textContent='Link kopieren'},1800)}
 else if(d.ref)zeigeKampf('?referenz='+d.ref+(d.messen?'&messen=1&id='+Date.now():''))
 else if(d.augen)zeigeKampf('?referenz='+d.augen+'&augen=nachher')
 else if(d.blick)zeigeKampf('?referenz='+d.blick+'&blick=0')
 else if(b.id==='los'){merke();zeigeKampf(G.location.search+anker())}}
function zeigeKampf(q){var r=D.createElement('iframe');r.id='kampf';r.title='3D-Kampf';r.allow='screen-wake-lock; clipboard-write';r.src='kampf3d-feld.html'+q;D.body.appendChild(r);r.focus()}
G.addEventListener('message',function(e){if(e.origin!==G.location.origin||!e.data||e.data.at3!=='kampf3d')return;var r=$('kampf');if(e.data.zu&&r){r.remove();$('los').focus()}});
function holen(u,art){return G.fetch(u).then(function(r){if(!r.ok)throw Error(u+' '+r.status);return r[art]()})}
holen(ORT+'stand.json?t='+Date.now(),'json').then(function(s){$('stand').textContent='Stand vom '+new Date(s.datum).toLocaleString('de-DE',{dateStyle:'medium',timeStyle:'short'})+' ('+s.commit+').';
 return holen(ORT+'angebot.json?v='+s.hash,'json')}).then(function(r){
 AN=r;A=lies();
 $('vorlagen').innerHTML=VORLAGEN.map(function(v,i){return'<button class="knopf klein" data-vor="'+i+'">'+v[0]+'</button>'}).join('')+'<button class="knopf klein rotknopf" id="wuerfeln">Alles würfeln</button>';
 $('referenz').innerHTML=Object.keys(G.K3DREF.szenen).map(function(k){var n=esc(G.K3DREF.szenen[k].name);return'<button class="knopf klein" data-ref="'+k+'">'+n+' ansehen</button><button class="knopf klein" data-ref="'+k+'" data-messen="1">'+n+' messen</button>'}).join('')+'<button class="knopf klein" data-blick="duell">Duell: Blick verfolgen</button><button class="knopf klein" data-augen="begegnung">Begegnung: Augen vergleichen</button><button class="knopf klein" data-augen="duell">Duell: Augen vergleichen</button>';male();
 D.addEventListener('input',setze);D.addEventListener('change',function(e){if(/^zahl[01]$/.test(e.target.id))viele(+e.target.id.slice(4),e.target);else if(e.target.id==='platz'){A.p=e.target.value;merke()}else if(e.target.id==='nummer'){A.nr=zahl(e.target.value,1,999999,A.nr);e.target.value=A.nr;merke()}else setze(e)});D.addEventListener('click',klick)
}).catch(function(e){$('stand').textContent='Der 3D-Stand ließ sich nicht laden: '+(e&&e.message||e)});
})(window);
