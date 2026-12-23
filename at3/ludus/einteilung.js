// WAS DIE DATEI TUT: Selbst einteilen (UNTERGRUND_FAHRPLAN.md, Schritt UG5b, self.L4EINTEILUNG): Zeile „Training“ auf der Karte eines eigenen Gladiators (Auto nach Klasse oder ein bis zwei
// Bereiche des Trainingsgeländes) und „Assign someone“ auf der Karte eines Bereichs unter Tage. Schickt den Befehl glaTraining {pid, bereiche} an den Weltkern (gladiatoren.js), leer = Auto.
// Er gilt ab dem nächsten Abschnitt (45 Spielminuten). Verteilung, Anzeige unten und Lernen rechnen mit demselben Feld tb (kellerplan.js befehlFuer); hier wird nichts verteilt.
// · zeile(id, karte): von tippen.js (Ereignis ludus4:gladiator), steht unter der Klassenwahl aus UG5a. · bereich(kennung, karte, ortId): von unten/keller.js beim Antippen einer offenen Halle.
// · Vom Bereich aus: wer Auto hat, bekommt nur diesen Bereich; wer einen Befehl hat, bekommt ihn dazu; bei zwei Befehlen fällt der ältere weg. Noch einmal antippen nimmt ihn wieder heraus.
// · Bereiche, die es noch nicht gibt (L4KPLAN.ZU), sind nicht wählbar und gehen von selbst auf, sobald sie gebaut sind. „Voll“ heißt: so viele Befehle wie Plätze, dann wird abgewechselt.
// · NA5: darunter die vier Übungsbereiche der Nachtschule (L4KPLAN.NACHT), gleiche Bedienung, gleiche Befehle; wer dort ausgelernt hat (60), bekommt es gesagt. bereich('nlocks', …) geht für die Karte aus NA4.
// · GM5: im Gladiatormenü (mann-seiten.js) stehen alle offenen Bereiche als Knöpfe (chips): Antippen gilt sofort, höchstens zwei, danach Undo und „Same for all“ für alle Männer dieser Klasse.
// Texte ../sprache/einteilung-en.json. Geladen erst beim ersten Antippen, nichts je Bild. Notausschalter ?ug5b=0 oder ?ug=0 (nicht geladen, gespeicherte Befehle ruhen).
(function(root){
'use strict';
var D=root.document;if(!D)return;
var FRIST=8000,SKRIPT=D.currentScript&&D.currentScript.src||'',V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,'');
var ORDNUNG=['pit','dummies','range','strength','wall','fists','course','beam','benches'],NACHTB=['nlocks','nfloor','nbeds','nroof'],TX=null,laedt=null,stat={befehle:0,listeMs:0};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function t(k,w){var o=TX;k.split('.').forEach(function(x){o=o&&o[x]});if(Array.isArray(o))o=o[Math.floor(Math.random()*o.length)];o=o==null?k:String(o);for(var n in w||{})o=o.split('{'+n+'}').join(w[n]);return o}
function texte(){return laedt||(laedt=root.fetch(BASIS+'../sprache/einteilung-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){return TX=j},function(e){laedt=null;throw e}))}
function S(){return root.AT3SPIEL||null}
function kern(){var s=S();return s&&s.kern?s.kern():null}
function alle(){var s=S(),G=s&&s.glad;return G&&G.per||{}}
function person(id){return alle()[id]||null}
function KP(){return root.L4KPLAN||null}
function vor(p){return String(p.name).split(' ')[0]}
function klasse(p){var k=TX.klassen[p.klasse];return k||TX.klassen.Soldat}
function jetzt(){var q=root.L4LEUTE&&root.L4LEUTE.quelle?root.L4LEUTE.quelle():null;return q?Math.floor(q.uhr/45):null}
// Neuester Befehl (auch wenn er erst ab dem nächsten Abschnitt gilt): Liste oder null = Auto
function befehl(p){var K=KP();return p&&p.tb&&K?K.befehlFuer(p.tb,1e9):null}
function kommt(p){var n=jetzt();return !!(p.tb&&p.tb.ab!=null&&n!=null&&p.tb.ab>n)}
function orte(L){return L.map(function(b){return t('ort.'+b)}).join(', ')}
function zahl(b,ohne){var n=0,P=alle(),id;for(id in P)if(+id!==ohne){var L=befehl(P[id]);if(L&&L.indexOf(b)>=0)n++}return n}
function nacht(b){return !!(KP().NACHT&&KP().NACHT[b])}      // NA5
function platzZahl(b){return(KP().BEREICHE[b]||KP().NACHT[b]).plaetze}
// NA5: Kann die Schule ihn dort noch etwas lehren? (Stand vom Tagesanfang; vor dem Assessment Center verrät die Karte nichts)
function fertig(p,b){var N=KP().NACHT,m=p.ks&&p.ks[0]&&p.ks[0][5];return !!(nacht(b)&&!p.u&&m!=null&&!(m&1<<N[b].i))}
function voll(b,ohne){return zahl(b,ohne)>=platzZahl(b)}
function zu(b){return !!KP().ZU[b]}
// Spruch zur Wahl: Bänke, unpassend zur Klasse, sonst ein gewöhnlicher
function spruch(p,L){var K=KP(),pr=K.PROGRAMM[p.klasse]||K.PROGRAMM.Soldat,i;if(!L.length)return t('spruch.auto');if(L.indexOf('benches')>=0)return t('spruch.benches');
 for(i=L.length-1;i>=0;i--)if(nacht(L[i])){if(fertig(p,L[i]))return t('nacht.ausgelernt');return t(p.klasse==='Assassine'?'nacht.passt':'nacht.fremd')}
 for(i=L.length-1;i>=0;i--)if(!pr[L[i]])return t('fremd.'+(K.PROGRAMM[p.klasse]?p.klasse:'Soldat')+'.'+L[i]);return t('spruch.passt')}
function zustand(p){return p.ruht?t('wartet.ruht'):p.hp<50?t('wartet.hp'):''}
function css(){if(D.getElementById('ug5bCss'))return;var e=D.createElement('style');e.id='ug5bCss';
 e.textContent='#ludus4 .l4karte{max-height:calc(100% - 16px);overflow:auto}#ludus4 .trn{border-top:1px dotted var(--rand);margin-top:6px;padding-top:4px}#ludus4 .trn p{margin:4px 0}'+
  '#ludus4 .trnz{display:flex;justify-content:space-between;align-items:center;gap:8px}#ludus4 .trnz .knopf,#ludus4 .trnf .knopf{flex:none}'+
  '#ludus4 .trnw{display:flex;gap:8px;align-items:baseline;width:100%;text-align:left;font:inherit;background:none;border:0;border-bottom:1px dotted var(--rand);color:var(--tinte);padding:8px 2px;min-height:44px;line-height:1.1;cursor:pointer;touch-action:manipulation}'+
  '#ludus4 .trnw[aria-checked=true],#ludus4 .trnw[aria-pressed=true]{background:var(--papier2)}#ludus4 .trnw:disabled{opacity:.55;cursor:default}#ludus4 .trnw i{flex:none;font-style:normal;width:1.5em;text-align:center}'+
  '#ludus4 .trnw span{flex:1;min-width:0}#ludus4 .trnw small{display:block;font-size:16px;color:var(--tinte2)}#ludus4 .trnb{margin-left:14px}#ludus4 .trnk{margin:12px 0 2px}#ludus4 .trnk small{display:block;font-size:16px;color:var(--tinte2);line-height:1.1}#ludus4 .trnl{max-height:38vh;overflow:auto;margin:4px 0}'+
  '#ludus4 .trnf{position:sticky;bottom:-8px;display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;background:var(--papier);padding:6px 0 8px}#ludus4 .trnf p{flex:1 0 100%}#ludus4 .l4karte.trnauf>p,#ludus4 .l4karte.trnauf>.klw,#ludus4 .l4karte.trnauf>.nak{display:none}';D.head.appendChild(e)}

// Befehl schicken und auf die Quittung warten (wie klassenwahl.js); dann(q) mit q.ok, q.grund
function schicken(id,L,dann,lebt){var K=kern();if(!K){dann({ok:0,grund:'zeit'});return}var s=S(),n0=s.glad&&s.glad.tr?s.glad.tr.n|0:0,t0=root.performance.now();K.befehl('glaTraining',{pid:id,bereiche:L});
 (function warte(){if(!lebt())return;var q=s.glad&&s.glad.tr;if(q&&q.n>n0&&q.id===id){if(q.ok)stat.befehle++;dann(q);return}
  if(root.performance.now()-t0>FRIST){dann({ok:0,grund:'zeit'});return}root.setTimeout(warte,100)})()}

// ── Karte des Gladiators ──
function zeile(id,karte){if(!person(id)||!KP())return;return texte().then(function(){
  if(!karte||karte.hidden||!root.L4LEUTE||root.L4LEUTE.mess.karte!==id||karte.dataset.id!==''||karte.querySelector('.trn')||!karte.querySelector('p'))return;
  css();karte.classList.remove('trnauf');var e=D.createElement('div');e.className='trn';e.dataset.pid=id;karte.appendChild(e);kurz(e,id)})}
function offen(e,an){if(e.parentNode){e.parentNode.classList.toggle('trnauf',an);e.parentNode.scrollTop=an?0:e.parentNode.scrollHeight}}
function M5(e){var M=root.AT3MANNSEITEN;return M&&M.im(e)?M:null}
// GM5: Knöpfe statt Liste
function chips(e,id,text){var p=person(id),M=M5(e),K=KP();if(!p){e.remove();return}var L=befehl(p)||[],w=L.length?zustand(p):'',an=function(k,a,s){return'<button type="button" class="knopf" role="checkbox" data-trn="'+k+'" aria-checked="'+a+'">'+esc(s)+'</button>'};
 e.innerHTML='<h5>'+esc(M.t('training'))+'</h5><div class="gm5ch">'+an('auto',!L.length,M.t('orte.auto'))+ORDNUNG.filter(function(b){return !zu(b)||L.indexOf(b)>=0}).map(function(b){return an(b,L.indexOf(b)>=0,M.t('orte.'+b))}).join('')+'</div>'+
  (K.NACHT&&!zu('nlocks')?'<p class="gm5nacht">'+esc(t('nacht.kopf'))+'</p><div class="gm5ch">'+NACHTB.map(function(b){return an(b,L.indexOf(b)>=0,M.t('orte.'+b))}).join('')+'</div>':'')+
  '<p class="leise" role="status">'+esc(text||(L.length?L.map(function(b){return t('ort.'+b)+': '+t('bringt.'+b)+(fertig(p,b)?' '+t('nacht.fertig'):voll(b,id)?' '+t('voll'):'')+'.'}).join(' '):t('programm.'+(K.PROGRAMM[p.klasse]?p.klasse:'Soldat')))+(w?' '+w:''))+'</p>';
 [].forEach.call(e.querySelectorAll('[data-trn]'),function(x){x.onclick=function(){var k=x.dataset.trn,B=L.slice(),i=B.indexOf(k),GM=root.AT3MANN,v=GM.vorher(id);if(k==='auto'){if(!L.length)return;B=[]}else if(i>=0)B.splice(i,1);else{if(B.length>1)B.shift();B.push(k)}
  [].forEach.call(e.querySelectorAll('button'),function(b){b.disabled=true});
  schicken(id,B,function(q){if(q.ok)GM.geaendert('training',v,{alle:gleich(id,B,v)});chips(e,id,q.ok?'':t('nein.'+q.grund))},function(){return e.isConnected})}})}
// „Same for all“: derselbe Befehl für alle anderen dieser Klasse, die etwas anderes tun. Undo gibt jedem seinen alten Befehl zurück
function gleich(id,B,v){var M=root.AT3MANNSEITEN,P=alle(),r=P[id].klasse,s=B.slice().sort().join(),L=Object.keys(P).filter(function(i){return +i!==+id&&P[i].klasse===r&&(befehl(P[i])||[]).slice().sort().join()!==s}).map(function(i){return{pid:+i,B:befehl(P[i])||[]}}),w={n:L.length+1,k:M.t('mehrzahl.'+r)};if(!L.length)return null;
 return{text:M.t('alle',w),tu:function(){return viele(L.map(function(x){return{pid:x.pid,B:B}})).then(function(){return{text:M.t('alleDanke',w),zurueck:function(){return viele(L.concat({pid:+id,B:v.bereiche}))}}})}}}
function viele(L){var K=kern(),s=S(),n0=s.glad&&s.glad.tr?s.glad.tr.n|0:0,bis=root.performance.now()+FRIST;L.forEach(function(x){K.befehl('glaTraining',{pid:x.pid,bereiche:x.B})});
 return new Promise(function(ok,no){(function warte(){var q=s.glad&&s.glad.tr;if(q&&q.n>=n0+L.length){stat.befehle+=L.length;return ok(q)}if(root.performance.now()>bis)return no(new Error('timeout'));root.setTimeout(warte,100)})()})}
function kurz(e,id,text){if(M5(e)){chips(e,id,text);return}var p=person(id);if(!p){offen(e,false);e.remove();return}var L=befehl(p),w=L?zustand(p):'';
 e.innerHTML='<div class="trnz"><span>'+esc(t('training'))+' <b>'+esc(L?orte(L):t('auto',{k:klasse(p).name}))+'</b></span><button class="knopf klein" data-trn="auf">'+esc(t('aendern'))+'</button></div>'+
  (text||w?'<p class="leise" role="status">'+esc([text,w].filter(Boolean).join(' '))+'</p>':'');e.querySelector('[data-trn]').onclick=function(){auf(e,id)}}
function auf(e,id,text,W){var p=person(id);if(!p){kurz(e,id);return}var K=KP(),auto,L;W=W||{auto:!befehl(p),L:(befehl(p)||[]).slice()};auto=W.auto;L=W.L;
 var h='<div role="radiogroup" aria-label="'+esc(t('training'))+'">'+knopf('radio',auto,'auto',t('wahl.auto'),t('programm.'+(K.PROGRAMM[p.klasse]?p.klasse:'Soldat'))+(p.klasse==='Assassine'&&K.NACHT&&!zu('nlocks')?' '+t('nacht.auto'):''))+knopf('radio',!auto,'mein',t('wahl.mein'),'')+'</div><div class="trnb" role="group" aria-label="'+esc(t('wahl.mein'))+'">';
 ORDNUNG.forEach(function(b){var an=!auto&&L.indexOf(b)>=0,z=zu(b);h+=knopf('checkbox',an,b,t('ort.'+b)+(z?' '+t('zu'):voll(b,id)?' '+t('voll'):''),t('bringt.'+b),z&&!an)});
 if(K.NACHT&&!zu('nlocks')){h+='<p class="trnk"><b>'+esc(t('nacht.kopf'))+'</b><small>'+esc(t('nacht.regel',{n:60}))+'</small></p>';NACHTB.forEach(function(b){h+=knopf('checkbox',!auto&&L.indexOf(b)>=0,b,t('ort.'+b)+(fertig(p,b)?' '+t('nacht.fertig'):voll(b,id)?' '+t('voll'):''),t('bringt.'+b))})}
 h+='</div><div class="trnf"><p class="leise" role="status">'+esc(text||(auto?t('spruch.auto'):L.length?spruch(p,L):t('spruch.leer')))+'</p><button class="knopf klein" data-trn="zu">'+esc(t('lassen'))+'</button><button class="knopf klein" data-trn="los"'+(auto||L.length?'':' disabled')+'>'+esc(t('geben'))+'</button></div>';
 var st=e.parentNode?e.parentNode.scrollTop:0,war=!!e.querySelector('.trnb');e.innerHTML=h;offen(e,true);if(war&&e.parentNode)e.parentNode.scrollTop=st;
 [].forEach.call(e.querySelectorAll('[data-trn]'),function(x){x.onclick=function(){var k=x.dataset.trn;
  if(k==='zu'){offen(e,false);kurz(e,id);return}if(k==='los'){geben();return}
  if(k==='auto')W.auto=true;else if(k==='mein')W.auto=false;else{if(W.auto){W.auto=false;W.L=[]}var i=W.L.indexOf(k);if(i>=0)W.L.splice(i,1);else{if(W.L.length>1)W.L.shift();W.L.push(k)}}
  auf(e,id,'',W);var f=e.querySelector('[data-trn="'+k+'"]');if(f)f.focus({preventScroll:true})}});
 function geben(){var B=W.auto?[]:W.L.slice(),GM=root.AT3MANN,vor=GM&&GM.vorher(id);      // GM2: Undo
  [].forEach.call(e.querySelectorAll('button'),function(b){b.disabled=true});
  schicken(id,B,function(q){if(!q.ok){auf(e,id,t('nein.'+q.grund),W);return}if(vor)GM.geaendert('training',vor);offen(e,false);kurz(e,id,t(B.length?'danke':'dankeAuto')+' '+t('ab'))},function(){return e.isConnected})}}
function knopf(rolle,an,k,text,klein,aus){return'<button class="trnw" role="'+rolle+'" aria-checked="'+an+'" data-trn="'+k+'"'+(aus?' disabled':'')+'><i aria-hidden="true">'+(rolle==='radio'?an?'(•)':'( )':an?'[x]':'[ ]')+'</i><span>'+esc(text)+(klein?'<small>'+esc(klein)+'</small>':'')+'</span></button>'}

// ── Karte eines Bereichs unter Tage ──
function bereich(b,karte,ortId){if(!karte||!KP()||!KP().BEREICHE[b]&&!nacht(b)||zu(b)||!Object.keys(alle()).length)return;return texte().then(function(){
  if(karte.hidden||!karte.isConnected||karte.dataset.id!==ortId||karte.querySelector('.trn'))return;css();karte.classList.remove('trnauf');var e=D.createElement('div');e.className='trn';e.dataset.bereich=b;karte.appendChild(e);bKurz(e,b)})}
function bKurz(e,b,text){var n=zahl(b),m=platzZahl(b);e.innerHTML='<div class="trnz"><span>'+esc(n?t(n>m?'befohlen.mehr':'befohlen.n',{n:n,m:m}):t('befohlen.0'))+'</span><button class="knopf klein" data-trn="auf">'+esc(t('zuteilen'))+'</button></div>'+(text?'<p class="leise" role="status">'+esc(text)+'</p>':'');
 e.querySelector('[data-trn]').onclick=function(){bAuf(e,b)}}
function bAuf(e,b,text){var t0=root.performance.now(),K=KP(),P=alle(),L=Object.keys(P).map(function(id){var p=P[id],B=befehl(p);return{id:+id,p:p,B:B,da:!!(B&&B.indexOf(b)>=0),passt:nacht(b)?p.klasse==='Assassine':!!(K.PROGRAMM[p.klasse]||K.PROGRAMM.Soldat)[b]}});
 var O=e._ordnung;L.sort(function(x,y){return O?(O.indexOf(x.id)-O.indexOf(y.id)):(y.da-x.da)||(!!x.B-!!y.B)||(y.passt-x.passt)||(x.p.name<y.p.name?-1:x.p.name>y.p.name?1:x.id-y.id)});e._ordnung=L.map(function(x){return x.id});      // bleibt stehen, solange die Liste offen ist
 var alt=e.querySelector('.trnl'),st=alt?alt.scrollTop:0;
 e.innerHTML='<p>'+esc(t('bringt.'+b))+'</p><p class="leise" role="status">'+esc(text||t('wer')+(voll(b)?' '+t('abwechseln'):''))+'</p><div class="trnl">'+L.map(function(x){return'<button class="trnw" aria-pressed="'+x.da+'" data-pid="'+x.id+'"><i aria-hidden="true">'+(x.da?'[x]':'[ ]')+'</i><span>'+esc(x.p.name)+' · '+esc(klasse(x.p).name)+
   '<small>'+esc((x.B?orte(x.B):t('auto0'))+(x.p.ruht||x.p.hp<50?' · '+t('verletzt',{n:Math.round(x.p.hp)}):''))+'</small></span></button>'}).join('')+'</div><div class="trnf"><button class="knopf klein" data-trn="zu">'+esc(t('fertig'))+'</button></div>';
 offen(e,true);e.querySelector('.trnl').scrollTop=st;stat.listeMs=root.performance.now()-t0;
 e.querySelector('[data-trn="zu"]').onclick=function(){offen(e,false);e._ordnung=null;bKurz(e,b)};
 [].forEach.call(e.querySelectorAll('[data-pid]'),function(x){x.onclick=function(){var id=+x.dataset.pid,p=person(id);if(!p){bAuf(e,b,t('nein.gone'));return}var B=(befehl(p)||[]).slice(),i=B.indexOf(b),weg=i>=0;
  if(weg)B.splice(i,1);else{if(B.length>1)B.shift();B.push(b)}[].forEach.call(e.querySelectorAll('button'),function(y){y.disabled=true});
  schicken(id,B,function(q){var w=zustand(p);bAuf(e,b,!q.ok?t('nein.'+q.grund):vor(p)+': '+(B.length?orte(B):t('auto',{k:klasse(p).name}))+'. '+(weg?t('entlassen'):spruch(p,[b]))+(w&&!weg?' '+w:''))},function(){return e.isConnected})}})}

root.L4EINTEILUNG={zeile:zeile,bereich:bereich,befehl:befehl,kommt:kommt,stat:stat,texte:function(){return TX}};
})(typeof self!=='undefined'?self:this);
