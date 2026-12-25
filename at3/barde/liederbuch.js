// WAS DIE DATEI TUT: Karte, Liederbuch und Topf des Barden (AT3 Schritt BD8, BARDE_FAHRPLAN.md), self.AT3LIEDERBUCH im Hauptkern.
// · Tullius antippen: Karte mit sprechender Großaufnahme (nahaufnahme.js, Aussehen barde/portraet.js), Spruch und den Knöpfen „Sing it again“, „Songbook“, „Shut up“. Singt er gerade, singt er weiter (AT3AUFTRITT.karte).
// · Untertitel: Titel, laufende Zeile groß mit hervorgehobenem Wort, nächste Zeile blass. Quelle ist nur AT3AUFTRITT.lage() (BD5), darum gleich mit und ohne Ton und auch mitten im Lied. Neu gezeichnet wird nur beim
//   Wechsel von Wort oder Zeile. Steht wer in lage() (BD13), kommt der Name davor. Hat eine Zeile sinn (lateinische Lieder), steht die englische Bedeutung klein darunter (BD22).
//   Tullius' Großaufnahme bewegt den Mund nur, wenn er selbst singt.
// · Liederbuch: AT3AUFTRITT.lieder(), höchstens 12, mit Text, Tag und Anlass, jedes noch einmal abspielbar. Der Titel des Kampfs steht nie da (er kann aus 1.0 deutsch sein).
// · „Shut up“: Befehl bardeStill (Weltkern, hält bis zum nächsten Tag, auch nach dem Laden). „Sing it again“ hebt es auf.
// · Topf antippen: Befehl bardeTopf, ganzes Gold in die Kasse. Gemeldet wird erst, was wirklich weg ist. Füllstand im Bild alle 5 s aus dem Weltkern; BD7 kann das übernehmen: AT3LIEDERBUCH.fuellen=false.
// · BD14: Gluttonius und Dormius antippen öffnet dieselbe Karte mit eigenem Kopf, eigenen Sprüchen (sprache/barde-trio-en.json „karte“) und eigener Stimme (AT3GEZAENK.stimme). Dormius wacht erst beim dritten Antippen auf (je höchstens 6 s
//   auseinander), vorher murmelt er. Das Liederbuch hat zwei Reiter: wahre Geschichten (wie BD8, dazu wer sie zuletzt sang) und die eigenen Lieder mit Text, Thema und Sängern, jedes abspielbar. ?bd14=0: alles davon aus.
// Leistung: ohne offene Karte nur die Frage nach dem Topf. Nichts eigenes im Spielstand. Texte: sprache/barde-en.json „karte“. Notausschalter ?bd8=0, ?bd=0 (dann wie BD5: Antippen zeigt einen Spruch).
(function(root){
'use strict';
// ── Reine Rechnung (auch in Node) ──
// Wörter einer Zeile mit ihren Silben [von, bis): Schreibweise des Dichters, Trennung aus teilung
function woerter(z){var W=String(z.text).split(/\s+/).filter(Boolean),T=String(z.teilung||'').split(/\s+/).filter(Boolean),n=z.silben?z.silben.length:0,ab=0,gut=T.length===W.length;
 return W.map(function(w,i){var a=ab;ab=gut?a+T[i].split('-').length:Math.round((i+1)*n/W.length);return{t:w,ab:a,bis:ab}})}
function wortBei(W,s){if(s<0)return-1;for(var i=0;i<W.length;i++)if(s<W[i].bis)return i;return W.length-1}
function fuell(s,o){return String(s).replace(/\{(\w+)\}/g,function(m,k){return o&&o[k]!=null?o[k]:m})}
function gold(h){return String(Math.round(h||0)/100)}
function anlass(m,TX){var s=TX.anlass[m.art]||TX.anlass.stille;return fuell(TX.tag,{t:(m.tag|0)+1})+' · '+s+(m.sieg===0||m.sieg===1||m.sieg===2?', '+TX.sieg[m.sieg]:'')}
function heuteZeile(t,TX){var L=[];if(t&&t.g)L.push(fuell(TX.gold,{g:gold(t.g)}));if(t&&t.sch)L.push(t.sch===1?TX.schimpf1:fuell(TX.schimpf,{n:t.sch}));if(t&&t.sp)L.push(t.sp===1?TX.spucke1:fuell(TX.spucke,{n:t.sp}));
 return L.length?fuell(TX.heute,{l:L.length>1?L.slice(0,-1).join(', ')+TX.und+L[L.length-1]:L[0]}):TX.heuteNichts}
var REIN={woerter:woerter,wortBei:wortBei,anlass:anlass,heuteZeile:heuteZeile,gold:gold};
if(typeof module!=='undefined'&&module.exports){module.exports=REIN;return}

var D=root.document,B=root.L4BARDE,L4=root.L4,SKRIPT=D.currentScript&&D.currentScript.src||'',HIER=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
if(!B||!L4||/[?&]bd8?=0(?![0-9])/.test(root.location.search||''))return;
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var WER='T',TAB='kampf',OHNE14=/[?&]bd14=0(?![0-9])/.test(root.location.search||''),IDS={T:'tullius',G:'gluttonius',D:'dormius'};      // wessen Karte offen ist
var TX=null,AT=null,DAT=null,SICHT='',RAF=0,SEIT=0,M={wechsel:0,bilder:0,ms:0,max:0,topf:0},QUELLE=null;
var SP=null,U={lied:null,zeile:-9,wort:-9,wer:''},PH='',PHT=0,MUND={k:'',t:0,v:0},HOLT=0,LISTE='';
function A(){return root.AT3AUFTRITT||null}
function kern(){var S=root.AT3SPIEL,k=S&&S.kern&&S.kern();return k&&k.leute?k:null}
function kart(){return D.querySelector('#ludus4 .l4karte')}
function offen(){var k=kart();return!!(k&&!k.hidden&&k.dataset.id==='barde')}
function jetzt(){return root.performance.now()}
function zieh(L){if(!Array.isArray(L))return L;var i=Math.floor(Math.random()*L.length);if(i===L._i)i=(i+1)%L.length;L._i=i;return L[i]}
function holen(){var k=kern();HOLT=jetzt();return k?k.leute({frage:'barde'}).then(function(r){if(r&&r.barde){DAT=r.barde;if(API.fuellen)B.fuellung(DAT.topf);if(offen())fuss()}return DAT},function(){return DAT}):Promise.resolve(DAT)}
// Texte des Angetippten: null = Tullius (barde-en.json)
function trio(){var T=root.L4BARDETRIO,x=!OHNE14&&T&&T.texte();return x&&x.G.karte&&x.D.karte?x:null}
function er(){return WER==='T'?null:trio()[WER]}
function wort(k,t){var e=er();return zieh(e?e.karte[k]:t)}
function dabei(){var a=A(),z=a&&a.zustand().auf;return WER==='T'||!!z&&z.band.indexOf(WER)>=0}      // singt er in diesem Lied mit?
function befehl(a,w){var k=kern();if(k&&k.befehl)k.befehl(a,w)}
// Steht die Weltuhr, kommt der Befehl erst später an: bis dahin zählt der Wunsch dieses Tages
var WILL=null;function tagNr(){return DAT&&DAT.tag?DAT.tag.d:0}
function still(){var d=!!(DAT&&DAT.still>0);if(WILL&&(WILL.tag!==tagNr()||WILL.an===d&&jetzt()-WILL.t>500))WILL=null;return WILL?WILL.an:d}
function schweigen(an){WILL={an:an,tag:tagNr(),t:jetzt()};befehl('bardeStill',{an:an?1:0})}

// ── Großaufnahme ──
var NL=null;function nah(){if(root.AT3NAH)return Promise.resolve(root.AT3NAH);return NL||(NL=new Promise(function(ok,nein){var s=D.createElement('script');s.src=HIER+'../nahaufnahme.js'+(V?'?v='+V:'');s.onload=function(){root.AT3NAH?ok(root.AT3NAH):nein(new Error('nahaufnahme.js'))};s.onerror=function(){NL=null;nein(new Error('nahaufnahme.js'))};D.head.appendChild(s)}))}
function quelle(){if(QUELLE)return QUELLE;var S=root.AT3SPIEL,An=S&&(S.anschluss||S.lf&&S.lf.anschluss);if(!An)return null;var v=S.lf&&S.lf.V||V;return function(w){return An().then(function(KA){return KA.nahbild(w,'',v)})}}
// Der Mund folgt dem Gesang (mit Ton aus AT3GESANG, sonst der Silbe), beim Sprechen dem Satz oder der Stimme
function mund(){var a=A(),l=a&&a.lage(),G=root.AT3GESANG,t=jetzt(),N=root.AT3NAH;if(l){if(l.ton&&G){var g=G.lage();return g&&!g.ende?(g.stimmen?g.stimmen[WER]:WER==='T'?g.mund:0):0}
  if(l.gast&&WER==='T'||l.zeile<0||l.silbe<0)return 0;var ws=l.lied.zeilen[l.zeile].wer;if((ws&&ws.length?ws:['T']).indexOf(WER)<0)return 0;var k=l.zeile+'|'+l.silbe;if(k!==MUND.k){MUND.k=k;MUND.t=t;var s=l.lied.zeilen[l.zeile].silben[l.silbe]||'';MUND.v=/[ao]/.test(s)?1:/[eiy]/.test(s)?.55:.35}var u=t-MUND.t;return u<240?MUND.v:u<420?.35:0}
 if(!SP)return 0;var S=root.AT3SPIEL,St=S&&S.stimme&&S.stimme(),L=St&&St.lage&&St.lage();if(L&&L.text===SP.text)return L.mund;return N&&SP.P?N.mund(SP.P,t-SP.t):0}
// Ein durchgehendes Bild je Karte; den Text schreibt diese Datei, der Platzhaltersatz hält nur die schnelle Bildfolge, solange der Mund geht
function portraet(cv){var q=quelle();if(!q)return;nah().then(function(N){if(!offen()||!cv.isConnected)return;var zu='mmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm';
  N.zeige({cv:cv,satz:null,text:zu,g:kopfVon(),p:{zug:11},fehler:function(x){if(root.console)console.warn('BD8 Bild:',x)},
   bild:function(w){w.talk=mund();if(w.talk>0){var z=N.zustand();if(z&&!z.spricht)N.sag()}return q(w)}})}).catch(function(x){if(root.console)console.warn('BD8 Bild:',x)})}

function kopfVon(){if(WER==='T')return{id:'tullius',age:47,ganz:true,scars:[],barde:{ap:B.AUSSEHEN.ap}};var a=root.L4BARDETRIO.AUSSEHEN[WER];return{id:IDS[WER],age:a.age,ganz:true,scars:[],barde:{ap:a.ap,wer:WER}}}

// ── Karte ──
function stil(){if(D.getElementById('bd8Stil'))return;var s=D.createElement('style');s.id='bd8Stil';var K='#ludus4 .l4karte[data-id=barde]';s.textContent=
 K+'{max-width:640px;max-height:calc(100% - 16px);overflow-y:auto;overscroll-behavior:contain;box-sizing:border-box;padding:8px 10px}'+K+'>b{padding-right:40px}'+
 K+' .bd8oben{display:flex;gap:10px;align-items:stretch;margin:6px 0 4px}'+K+' .bd8nah{flex:0 0 46%;display:block;align-self:flex-start;padding:0;border:2px solid #3b2a1e;background:#15110e;cursor:pointer}'+
 K+' .bd8nah canvas{display:block;width:100%;height:auto;image-rendering:pixelated}'+K+' .bd8text{flex:1 1 0;min-width:0;min-height:7.6em;display:flex;flex-direction:column;justify-content:center}'+
 K+' .bd8satz{margin:0;font-style:italic}'+K+' .bd8satz .kommt{opacity:.3}'+K+' .bd8titel{margin:0 0 4px;color:var(--blut)}'+K+' .bd8zeile{margin:0;font-size:25px;line-height:1.15;min-height:2.3em}'+
 K+' .bd8zeile span{color:var(--tinte2);padding:0 1px}'+K+' .bd8zeile .war{color:var(--tinte)}'+K+' .bd8zeile .an{color:var(--papier);background:var(--blut);box-shadow:0 0 0 2px var(--blut)}'+K+' .bd8naechst{margin:4px 0 0;min-height:1.25em;opacity:.55}'+
 K+' .bd8sinn{margin:2px 0 6px;font-size:17px;line-height:1.2;min-height:2.4em;font-style:italic;color:var(--tinte)}'+K+' .bd8wer{color:var(--blut)}'+K+' .bd8fuss{margin:2px 0 6px;font-size:16px}'+K+' .bd8kn{display:flex;gap:8px}'+K+' .bd8kn .knopf{flex:1 1 0;min-height:48px;padding:6px 4px;font-size:18px;line-height:1.05}'+K+' .bd8kn .knopf:disabled{opacity:.55;cursor:default}'+
 K+' .bd8buch{margin:6px 0}'+K+' .bd8buch details{border-bottom:1px dotted var(--rand)}'+K+' .bd8buch summary{cursor:pointer;min-height:44px;padding:5px 0;box-sizing:border-box}'+K+' .bd8buch summary b{color:var(--blut);font-weight:normal}'+
 K+' .bd8buch p{margin:0 0 6px 14px}'+K+' .bd8buch .knopf{margin:0 0 8px 14px}'+K+' .bd8buch p small{opacity:.65}'+K+' .bd8reiter{display:flex;gap:8px;margin:8px 0 2px}'+K+' .bd8reiter .knopf{flex:1 1 0;min-height:46px;padding:5px 4px;line-height:1.05}'+K+' .bd8reiter .knopf[aria-pressed=false]{opacity:.6}@media (max-width:520px){'+K+' .bd8oben{flex-direction:column;gap:6px}'+K+' .bd8nah{flex:none;width:100%;max-width:270px;align-self:center}'+K+' .bd8text{flex:none;min-height:7.4em}}';D.head.appendChild(s)}
function nachklick(e){if(offen()&&Date.now()-SEIT<400){e.stopPropagation();e.preventDefault()}}      // dasselbe Fingertippen schickt noch einen Klick, wie bei Grom
function klick(e){if(!offen())return;var b=e.target&&e.target.closest?e.target.closest('[data-bd8]'):null;if(!b)return;var w=b.dataset.bd8;if(w==='sprich')spruch();else if(w==='nochmal')sing(null);else if(w==='buch')buch();else if(w==='still')ruhe();else if(w==='zurueck')vorn();else if(w==='reiter'){TAB=b.dataset.tab;buch()}else if(w==='dies')sing(b.dataset.eigen?{eigen:b.dataset.eigen}:+b.dataset.nr)}
function oeffne(w){var k=kart();if(!k)return false;w=(w==='G'||w==='D')&&trio()?w:'T';if(!TX){API.bereit.then(function(){if(TX&&!offen())oeffne(w)});return true}stil();
 if(offen()&&SICHT==='vorn'&&WER===w){spruch();return true}WER=w;
 B.blase('');if(root.AT3GEZAENK)root.AT3GEZAENK.still();SEIT=Date.now();if(!k.bd8){k.bd8=1;k.addEventListener('click',nachklick,true);k.addEventListener('click',klick)}if(root.AT3NAH&&root.AT3NAH.zustand())root.AT3NAH.stopp();k.dataset.id='barde';k.hidden=false;if(A())A().karte(true);vorn();holen();return true}
// Dormius: zweimal murmeln, beim dritten Mal steht er da. Singt er gerade selbst, bleibt seine Zeile stehen; gezählt wird trotzdem
var KL=0,KLT=0;
function wecke(vorher){var t=jetzt(),F=root.L4BARDETRIO.D,a=A(),p=a?a.zustand().phase:'pause',l=a&&a.lage(),k,b,x,w;if(!trio())return vorher.call(F);if(offen())return oeffne('D');if(t-KLT>6000)KL=0;KLT=t;if(++KL>2){KL=0;F.blase('');return oeffne('D')}
 if(l&&l.wer&&l.wer.indexOf('D')>=0||p==='stimmen'||p==='hund')return vorher.call(F);if(p==='pause'&&root.AT3GEZAENK)root.AT3GEZAENK.still();
 k=L4.kamera();w=k.cw/k.z;b=Math.max(60,Math.min(118,w-24));x=F.ort.x;F.blase(zieh(trio().D.tippen[KL-1]),KL>1?2400:1900,{breit:b,bei:Math.max(.1,Math.min(.9,Math.max(1-(k.x+w/2-3-x)/(b+14),Math.min(.5,(x-k.x+w/2-3)/(b+14)))))});
 if(!l&&p!=='ruf'){if(KL===2)F.haltung('wecken');else if(F.lage().haltung!=='schlafen')F.haltung('schlafen',0,'angelehnt')}return true}
function vorn(){var k=kart(),a=A(),E=er();SICHT='vorn';k.innerHTML='<button class="l4zu" aria-label="Close">×</button><b>'+ESC((E||B.texte()).name)+'</b><br><span class="leise">'+ESC((E||B.texte()).sub)+'</span>'+
  '<div class="bd8oben"><button type="button" class="bd8nah" data-bd8="sprich" aria-label="'+ESC(E?E.karte.nahText:TX.nahText)+'"><canvas width="320" height="208"></canvas></button><div class="bd8text"></div></div><p class="bd8fuss leise"></p>'+
  '<div class="bd8kn">'+(a?'<button type="button" class="knopf" data-bd8="nochmal"></button><button type="button" class="knopf" data-bd8="buch">'+ESC(TX.buch)+'</button><button type="button" class="knopf" data-bd8="still"></button>':'')+'</div>';
 k.scrollTop=0;U.lied=null;U.zeile=U.wort=-9;SP=null;PH='';LISTE='';fuss();portraet(k.querySelector('canvas'));if(!(a&&a.lage()))spruch();schleife()}
function setz(e,s){if(e&&e.textContent!==s)e.textContent=s}
function fuss(){var k=kart(),a=A(),b;if(!TX||SICHT!=='vorn')return;setz(k.querySelector('.bd8fuss'),DAT&&DAT.tag?fuell(TX.topf,{g:gold(DAT.topf)})+' '+heuteZeile(DAT.tag,TX):'');
 if(!a)return;var z=a.zustand();setz(k.querySelector('[data-bd8=nochmal]'),z.meldung?TX.nochmal:TX.singLos);b=k.querySelector('[data-bd8=still]');setz(b,still()?WER==='T'?TX.stillAn:TX.stillAlle:TX.still);b.disabled=still()}

// ── Spruch und Untertitel ──
function text(){return kart().querySelector('.bd8text')}
function sag(s){var a=A(),e=text();if(!s||!e||a&&a.lage())return;U.lied=null;e.innerHTML='<p class="bd8satz" aria-live="polite">“<span></span><span class="kommt"></span>”</p>';var p=e.firstChild,N=root.AT3NAH;SP={text:s,t:jetzt()+250,n:-1,P:null,a:p.children[0],b:p.children[1]};if(N)SP.P=N.plan(s);else nah().then(function(N){if(SP&&SP.text===s&&!SP.P){SP.P=N.plan(s);SP.t=jetzt()}},function(){});
 SP.a.textContent=s;if((SP.ts=root.L4TONSCHRIFT&&root.L4TONSCHRIFT.an(SP.a,s)))SP.ts.alles();var S=root.AT3SPIEL,G=root.AT3GEZAENK,St;if(WER!=='T'&&G&&S&&S.stimme){if((St=S.stimme())&&St.sag)St.sag(s,{stimme:G.stimme(WER)})}else if(S&&S.sprich)S.sprich(s)}
function spruch(){var a=A();if(a&&a.lage())return;var k=still()?'schweigt':B.lage().nacht?'wach':'spruch';sag(wort(k,TX[k]))}
function tippt(t){if(!SP)return;var V=root.AT3STIMME,L=V&&V.zeichen&&V.lage(),n;      // SPR6: vorgelesen kommt jedes Wort, wenn man es hört
 if(L&&L.worte&&V.gleich(L.text,SP.text)){n=Math.max(SP.n,V.zeichen(L,SP.text));SP.mit=true}else if(SP.mit)n=SP.text.length;else if(!SP.P)return;else n=root.AT3NAH.stelle(SP.P,t-SP.t);if(n===SP.n)return;SP.n=n;if(SP.ts){SP.ts.bis(n);return}SP.a.textContent=SP.text.slice(0,n);SP.b.textContent=SP.text.slice(n)}
function namen(l){return l.wer&&l.wer.length?l.wer.map(function(w){return TX.namen[w]||w}).join(', ')+': ':''}
function untertitel(l){var e=text(),Z=l.lied.zeilen,i,neu=U.lied!==l.lied||!U.e||!U.e.isConnected;if(!e)return;
 if(neu){var S=root.AT3SPIEL,St=S&&S.stimme&&S.stimme();if(St&&St.still)St.still();SP=null;U.lied=l.lied;U.zeile=-9;var S2=Z.some(function(z){return z.sinn});e.innerHTML='<p class="bd8titel"></p><p class="bd8zeile"></p>'+(S2?'<p class="bd8sinn" lang="en"></p>':'')+'<p class="bd8naechst"></p>';U.e=e.children[1];U.m=S2?e.children[2]:null;U.n=e.lastChild;e.firstChild.textContent=l.lied.titel}
 var wer=namen(l);if(U.zeile!==l.zeile||U.wer!==wer){U.zeile=l.zeile;U.wer=wer;U.wort=-1;U.W=l.zeile<0?[]:woerter(Z[l.zeile]);U.e.innerHTML=(wer&&l.zeile>=0?'<i class="bd8wer">'+ESC(wer)+'</i>':'')+U.W.map(function(w){return'<span>'+ESC(w.t)+'</span>'}).join(' ');U.s=U.e.querySelectorAll('span');U.n.textContent=Z[l.zeile+1]?Z[l.zeile+1].text:'';if(U.m)U.m.textContent=l.zeile>=0&&Z[l.zeile].sinn||'';M.wechsel++}
 var w=l.zeile<0?-1:wortBei(U.W,l.silbe);if(w!==U.wort){U.wort=w;for(i=0;i<U.s.length;i++)U.s[i].className=i<w?'war':i===w?'an':'';M.wechsel++}}
// Was er zwischen den Liedern sagt, steht hier statt in der Sprechblase
function zwischen(t){if(t-PHT<200)return;PHT=t;var a=A(),p=a?a.zustand().phase:'';if(p===PH)return;var alt=PH;PH=p;if(p==='stimmen'){if(dabei())sag(wort('stimmen',B.texte().stimmen))}else if(p==='ruf')sag(zieh(B.texte().auftritt.frisch));else if(p==='bogen'){if(dabei())sag(wort('danach',B.texte().auftritt.danach));else spruch()}else if(alt==='singen'&&p==='pause'&&!still()&&!SP)spruch();if(alt)fuss()}
function schleife(){if(!RAF)RAF=root.requestAnimationFrame(bild)}
function bild(){RAF=0;if(!offen()){zu();return}var t=jetzt(),a=A(),l;if(t-HOLT>2000)holen();if(SICHT==='vorn'){l=a&&a.lage();if(l){untertitel(l);PH='singen'}else{zwischen(t);tippt(t)}}else if(SICHT==='buch'&&TAB==='kampf'&&t-PHT>600){PHT=t;liste()}
 t=jetzt()-t;M.bilder++;M.ms+=(t-M.ms)/Math.min(M.bilder,200);if(t>M.max)M.max=t;schleife()}
function zu(){SICHT='';SP=null;if(A())A().karte(false);var N=root.AT3NAH,z=N&&N.zustand();if(z&&(z.id===IDS.T||z.id===IDS.G||z.id===IDS.D))N.stopp()}

// ── Knöpfe ──
function sing(nr){var a=A(),L,doch=still();if(!a)return;if(doch)schweigen(false);if(nr==null&&!a.zustand().meldung){L=a.lieder();if(!L.length){sag(TX.buchLeer);return}nr=L[0].nr}
 if(SICHT!=='vorn')vorn();a.singe(nr==null?undefined:nr);if(doch)sag(wort('dochWieder',TX.dochWieder));PH=doch?'stimmen':'';HOLT=jetzt();fuss()}
function ruhe(){var a=A();if(!a||still())return;a.schweig();schweigen(true);PH='pause';HOLT=jetzt();sag(wort('beleidigt',TX.beleidigt));fuss()}
function buch(){var k=kart(),N=root.AT3NAH,E=eigene(),e;SICHT='buch';SP=null;LISTE='';if(!E.length)TAB='kampf';if(N&&N.zustand())N.stopp();k.innerHTML='<button class="l4zu" aria-label="Close">×</button><b>'+ESC(TX.buchTitel)+'</b><br><span class="leise">'+ESC(TAB==='eigen'?TX.eigenSub:TX.buchSub)+'</span>'+(E.length?'<div class="bd8reiter">'+[['kampf',TX.buchKampf],['eigen',TX.buchEigen]].map(function(r){return'<button type="button" class="knopf" data-bd8="reiter" data-tab="'+r[0]+'" aria-pressed="'+(TAB===r[0])+'">'+ESC(r[1])+'</button>'}).join('')+'</div>':'')+'<div class="bd8buch"></div><div class="bd8kn"><button type="button" class="knopf" data-bd8="zurueck">'+ESC(WER==='T'?TX.zurueck:TX.zurueckAlle)+'</button></div>';k.scrollTop=0;if(TAB==='eigen')eigenListe(E);else liste()}
function eigene(){var a=A();return!OHNE14&&a&&a.eigene?a.eigene():[]}
function leute(W){return(W||[]).map(function(w){return TX.namen[w]||w}).join(', ')}
// Die eigenen Lieder nach Themen; der Text kommt erst beim Aufklappen
function eigenListe(E){var e=kart().querySelector('.bd8buch'),T=Object.keys(TX.themen);E=E.slice().sort(function(a,b){return T.indexOf(a.thema)-T.indexOf(b.thema)});
 e.innerHTML=E.map(function(x){return'<details data-eigen="'+ESC(x.id)+'"><summary><b>'+ESC(x.titel)+'</b><br><span class="leise">'+ESC((TX.themen[x.thema]||x.thema)+' · '+fuell(TX.singt,{l:leute(x.wer)}))+'</span></summary></details>'}).join('');
 e.querySelectorAll('details').forEach(function(d){d.addEventListener('toggle',function(){if(!d.open||d.children.length>1)return;var l=A().eigenesLied(d.dataset.eigen),vor='';if(!l)return;d.insertAdjacentHTML('beforeend','<p>'+l.zeilen.map(function(z){var w=leute(z.wer),s=(w&&w!==vor?'<i class="bd8wer">'+ESC(w)+':</i> ':'')+ESC(z.text)+(z.sinn?'<br><small>'+ESC(z.sinn)+'</small>':'');vor=w;return s}).join('<br>')+'</p><button type="button" class="knopf klein" data-bd8="dies" data-eigen="'+ESC(l.id)+'">'+ESC(TX.dies)+'</button>')})})}
function liste(){var L=A().lieder().slice(0,12),s=L.map(function(x){return x.nr+(x.lied?'+':'-')+(x.wer||'')}).join(),e=kart().querySelector('.bd8buch');if(!e||s===LISTE&&s)return;LISTE=s;var auf={};e.querySelectorAll('details[open]').forEach(function(d){auf[d.dataset.nr]=1});
 var K={};(DAT&&DAT.L||[]).forEach(function(m){K[m.nr]=m});
 e.innerHTML=L.length?L.map(function(x){var m=K[x.nr]||x;return'<details data-nr="'+x.nr+'"'+(auf[x.nr]?' open':'')+'><summary><b>'+ESC(x.lied?x.lied.titel:'…')+'</b><br><span class="leise">'+ESC(anlass(m,TX))+(eigene().length?'<br>'+ESC(x.wer?fuell(TX.sang,{l:leute(x.wer)}):TX.nieGesungen):'')+'</span></summary><p>'+(x.lied?x.lied.zeilen.map(function(z){return ESC(z.text)}).join('<br>')+'</p><button type="button" class="knopf klein" data-bd8="dies" data-nr="'+x.nr+'">'+ESC(TX.dies)+'</button>':ESC(TX.dichtet)+'</p>')+'</details>'}).join(''):'<p class="leise">'+ESC(TX.buchLeer)+'</p>'}

// ── Topf ──
var LEERT=false;
function topfBlase(s){var k=L4.kamera(),w=k.cw/k.z,b=Math.max(60,Math.min(118,w-24)),g=b+14,x=B.topf.x;L4.zeige({x:x,y:B.topf.y-20},s,{ms:3200,breit:b,bei:Math.max(.12,Math.min(.88,Math.max(1-(k.x+w/2-3-x)/g,Math.min(.5,(x-k.x+w/2-3)/g))))})}
function topf(){if(!TX||LEERT)return true;LEERT=true;holen().then(function(d){var vor=d?d.topf:0,g=Math.floor(vor/100),n=0;function aus(s){LEERT=false;topfBlase(s)}
  if(!g)return aus(vor?fuell(TX.zuWenig,{g:gold(vor)}):zieh(TX.topfLeer));befehl('bardeTopf',{});
  (function schau(){setTimeout(function(){holen().then(function(d){if(d&&d.topf<100){M.topf+=g;aus(fuell(zieh(TX.geleert),{g:g}))}else if(++n<12)schau();else aus(TX.spaeter)})},250)})()});return true}
setInterval(function(){if(!API.fuellen||D.hidden||offen()||!L4.laeuft())return;var k=L4.kamera();if(Math.abs(k.x-B.topf.x)<k.cw/2/k.z+20&&Math.abs(k.y-B.topf.y)<k.ch/2/k.z+30)holen()},5000);

var API=root.AT3LIEDERBUCH={oeffne:oeffne,buch:buch,singe:sing,schweig:ruhe,topf:topf,offen:offen,fuellen:true,holen:holen,quelle:function(f){QUELLE=f},mess:M,lage:function(){return{sicht:SICHT,wer:WER,zeile:U.lied?U.zeile:null,wort:U.lied?U.wort:null,spruch:SP&&SP.text,daten:DAT}},_mund:mund,_rein:REIN};
API.bereit=B.bereit.then(function(ok){if(!ok)return false;TX=B.texte().karte;B.tippen=function(){return oeffne('T')};var T=B.topf,R=root.L4BARDETRIO;if(R&&!OHNE14)R.bereit.then(function(ok){if(!ok)return;var d=R.D.tippen;R.G.tippen=function(){return trio()?oeffne('G'):false};R.D.tippen=function(){return wecke(d)}});
 L4.ort({id:'bard-pot',name:TX.topfName,oeffne:null,platzhalter:false,rect:{x:T.x-17,y:T.y-21,w:34,h:27},anker:{x:T.x,y:T.y-20},tuer:{x:T.x-12,y:T.y+12},tippen:topf});
 root.addEventListener('ludus4:tap',function(e){if(e.detail&&e.detail.id==='bard-pot'&&!e.defaultPrevented){e.preventDefault();topf()}});holen();return true});
})(typeof self!=='undefined'?self:this);
