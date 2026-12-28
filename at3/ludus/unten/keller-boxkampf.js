// WAS DIE DATEI TUT: Boxkampf im Faustkeller (NATUERLICH_FAHRPLAN.md, Schritt FS44): self.L4KBOXKAMPF. Knopf „Clear the ring“ an der Karte des Knuckle Room, darin zwei Leute wählen, gekämpft wird im neuen Boxring (Kampffenster, Auftrag „box“, natur/boxkampf.js).
// · Ein Freundschaftskampf zum Ansehen: Es boxen Kopien. Kein Gold, kein Lernen, keine Verletzung, kein Ruf, kein Befehl an den Weltkern (außer Tempo anhalten, solange das Fenster offen ist). ✕ geht jederzeit.
// · Wer: zuerst, wer laut Schicht im Faustkeller und im Keller ist, dann alle Gesunden, die zu Hause sind. Gegner: ein anderer von ihnen oder ein Fremder in drei Stärken (Stufe 3, 8, 13 aus box-engine.js).
// · Fehlende Boxwerte ergänzt boxkampf.js mit fester Saat je Mann (ownSaat, gegnerSaat): Derselbe Mann boxt immer gleich gut.
// · Kosten: nichts je Bild. Texte sprache/keller-boxkampf-en.json. Notausschalter ?fs44=0 (auch ?fs=0, ?fs41=0, ?fs42=0, ?ug4a=0).
// Schnittstelle: leute() → [{id, name}], auftrag(a, b, seed) → Promise, zeige(a, b, seed) → Promise, offen().
(function(root){
'use strict';
var D=root.document;if(!D||!root.L4KELLER||!root.L4KKRAFT)return;
var SRC=D.currentScript&&D.currentScript.src||'',V=(SRC.match(/[?&]v=([^&#]+)/)||[])[1]||'',AT3=SRC.replace(/ludus\/unten\/[^/]*$/,''),ID='ug-fists',FREMD=[3,8,13],TX=null,OFFEN=false,NR=0;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function kern(){var S=root.AT3SPIEL,k=S&&S.kern&&S.kern();return k&&k.glaDaten?k:null}
function el(){return D.querySelector('#ludus4 .l4u .l4karte')}
// Zuerst der Faustkeller, dann der übrige Keller, dann alle anderen, die zu Hause und gesund sind
function leute(){var W=root.L4KELLER.schicht()||{},G=root.AT3SPIEL&&root.AT3SPIEL.glad||{},per=G.per||{},weg={},da={},L=[],id,p;[G.ang,G.fa].forEach(function(A){(A&&A.zug||[]).forEach(function(z){(z.ids||[]).forEach(function(i){weg[i]=1})})});(G.su&&G.su.trupp&&G.su.trupp.ids||[]).forEach(function(i){weg[i]=1});
 ['fists'].concat(Object.keys(W)).forEach(function(b){(W[b]||[]).forEach(function(e){if(e.id>0&&per[e.id]&&!da[e.id]){da[e.id]=1;L.push({id:e.id,name:e.name})}})});
 for(id in per){p=per[id];if(p&&!da[id]&&!weg[id]&&!p.fuhre&&!p.ruht&&!(p.hp!=null&&p.hp<50))L.push({id:+id,name:p.name})}return L}
function mann(id){var k=kern();return k?k.glaDaten({person:id}).then(function(d){if(!d||!d.g||d.g.dead)throw new Error('gone');return JSON.parse(JSON.stringify(d.g))}):Promise.reject(new Error('no game'))}
// a = Kennung, b = Kennung oder 'g3' (Fremder der Stufe 3)
function auftrag(a,b,seed){var g=/^g(\d+)$/.exec(b),s=seed||Math.floor(Math.random()*1e9)+1;return Promise.all([mann(+a),g?null:mann(+b)]).then(function(r){
 var o={id:'faustkeller-'+s+'-'+(++NR),modus:'box',seed:s,own:r[0],ownSaat:+a+77,wieder:{box:1}/* wird nie gebucht und nie aufgezeichnet, ✕ bleibt */,platz:{klasse:1,stufe:2,stil:'holz',spiele:0,seed:5,box:1}};
 if(g)o.stufe=+g[1];else{o.gegner=r[1];o.gegnerSaat=+b+77}return o})}
function anschluss(){return root.AT3Kampf?Promise.resolve(root.AT3Kampf):new Promise(function(ja,nein){var s=D.createElement('script');s.src=AT3+'kampfanschluss.js'+(V?'?v='+V:'');s.onload=function(){ja(root.AT3Kampf)};s.onerror=function(){s.remove();nein(new Error('kampfanschluss.js'))};D.head.appendChild(s)})}
function zeige(a,b,seed){var k=kern(),tempo=0;if(OFFEN)return Promise.resolve(null);OFFEN=true;
 return Promise.all([auftrag(a,b,seed),anschluss()]).then(function(r){return r[1].fenster(r[0],{basis:AT3,v:V,pause:function(){tempo=k.zustand&&k.zustand.tempo||0;if(tempo)k.befehl('tempo',0)},weiter:function(){if(tempo)k.befehl('tempo',tempo)}})})
 .then(function(r){OFFEN=false;return r},function(e){OFFEN=false;if(/abgebrochen/.test(e&&e.message))return null;throw e})}

// ══════ Karte ══════
function stil(){if(D.getElementById('fs44Stil'))return;var s=D.createElement('style');s.id='fs44Stil';s.textContent='#ludus4 .fs44{margin:6px 0 0}#ludus4 .fs44 .knopf{min-height:44px}#ludus4 .fs44 label{display:block;margin:6px 0 0}#ludus4 .fs44 select{display:block;box-sizing:border-box;width:100%;min-height:44px;margin-top:2px;padding:4px 6px;font:inherit;font-size:20px;color:var(--tinte);background:var(--knopf-an);border:2px solid var(--rand);border-radius:0}#ludus4 .fs44 .reihe{display:flex;gap:6px;margin-top:8px}#ludus4 .fs44 .reihe .knopf{flex:1}';D.head.appendChild(s)}
function knopf(){var k=el();if(!k||k.hidden||k.dataset.id!==ID||!TX||!kern()||k.querySelector('.fs44'))return;stil();var p=D.createElement('p');p.className='fs44';p.innerHTML='<button type="button" class="knopf klein">'+esc(TX.knopf)+'</button>';k.appendChild(p);p.firstChild.onclick=function(e){e.stopPropagation();wahl('')}}
function wahl(meld,A,B){var k=el(),L=leute(),h;if(!k)return;stil();k.className='l4karte';k.dataset.id=ID;h='<button class="l4zu" aria-label="Close">×</button><b>'+esc(TX.titel)+'</b><p class="leise">'+esc(L.length?TX.regel:TX.leer)+'</p>';
 if(!L.length){k.innerHTML=h;return}
 var o=function(v,n,an){return'<option value="'+v+'"'+(String(v)===String(an)?' selected':'')+'>'+esc(n)+'</option>'};if(A==null||!L.some(function(m){return String(m.id)===String(A)}))A=L[0].id;
 function gegen(a,b){var M=L.filter(function(m){return String(m.id)!==String(a)});if(b==null||String(b)===String(a))b=M.length?M[0].id:'g8';return M.map(function(m){return o(m.id,m.name,b)}).join('')+FREMD.map(function(n){return o('g'+n,TX['fremd.'+n],b)}).join('')}
 k.innerHTML=h+'<div class="fs44"><label>'+esc(TX.blau)+'<select data-w="a">'+L.map(function(m){return o(m.id,m.name,A)}).join('')+'</select></label><label>'+esc(TX.rot)+'<select data-w="b">'+gegen(A,B)+'</select></label>'+(meld?'<p role="status">'+esc(meld)+'</p>':'')+'<div class="reihe"><button type="button" class="knopf">'+esc(TX.los)+'</button></div></div>';
 var a=k.querySelector('[data-w=a]'),b=k.querySelector('[data-w=b]'),los=k.querySelector('.reihe .knopf');a.onchange=function(){b.innerHTML=gegen(a.value,b.value)};
 k.querySelector('.fs44').onclick=function(e){e.stopPropagation()};
 los.onclick=function(){var x=a.value,y=b.value;if(OFFEN)return;los.disabled=true;zeige(x,y).then(function(){return''},function(e){if(root.console)console.warn('FS44:',e);return TX.fehler}).then(function(m){if(el()&&!el().hidden&&el().dataset.id===ID&&el().querySelector('.fs44 select'))wahl(m,x,y)})}}
root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{};if(d.karte==='keller'&&d.id===ID)setTimeout(knopf,0)});
root.L4KBOXKAMPF={leute:leute,auftrag:auftrag,zeige:zeige,offen:function(){return OFFEN},
 bereit:root.fetch(AT3+'sprache/keller-boxkampf-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error('keller-boxkampf-en.json '+r.status);return r.json()}).then(function(t){TX=t}).catch(function(e){if(root.console)console.warn('FS44:',e)})};
})(typeof self!=='undefined'?self:this);
