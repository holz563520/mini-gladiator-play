// WAS DIE DATEI TUT: Tutorial-Gerüst, Schritt VB7 (VOLLBILD_FAHRPLAN.md, ersetzt SL10): self.L4TUT. Abdunkeln, eine Stelle hervorheben, Sprechblase mit „Skip“, warten, bis der Spieler es tut.
// · Ein Tutorial = ludus/tut/<id>.js (ruft L4TUT.neu) + sprache/tut-<id>-en.json + eine Zeile in LISTE unten. Anleitung mit allen Feldern: VOLLBILD_FAHRPLAN.md, „So baut man ein weiteres Tutorial“.
// · Das Dunkel sind vier Flächen um das Loch. Sie fangen alle Finger ab; nur im Loch kommt das Antippen durch, und nur, wenn der Schritt darauf wartet. So kann niemand daneben etwas auslösen.
// · Startet von selbst, wenn bedingung() erfüllt, das Tutorial neu und das Spielfeld frei ist (keine Karte, kein Fenster, kein Film darüber); sonst über „Explain this place“ auf der Karte (tippen.js).
//   Testbrowser (navigator.webdriver) starten nie von selbst, außer mit ?vb7=1: sonst stünde in jedem alten Test eine Blase im Weg.
// · Stand: AT3SPIELSTAND.tutStand() = Feld l4t, Liste aus '<id>' (fertig oder übersprungen) und '<id>@<schritt>' (angefangen, geht nach dem Laden dort weiter). Fehlt es, ist alles neu.
// · Ohne laufendes Tutorial keine Schleife und nichts je Bild; ein Zeitgeber fragt einmal je Sekunde bedingung(), bis alle gesehen sind. Bühnen für Etagen (tut/medicus.js, tut/totenhalle.js) sind eigenständig.
// · VB8 (tut/erste-schritte.js): Schrittfeld seite = Deckschicht über der ganzen Seite (Gladiatormenü, Kampf wählen, ☰, Fragen des Spiels), leicht = nur eine kleine Blase, das Spiel bleibt bedienbar; Kopffeld kopf = Gesicht
//   der echten Figur in der Blase. Notausschalter der Führung ?vb8=0, Testbrowser starten sie nur mit ?vb8=1.
// Notausschalter ?vb7=0.
(function(root){
'use strict';
var D=root.document,L4=root.L4,Q=root.location&&root.location.search||'';if(!D||!L4||/[?&]vb7=0(?![0-9])/.test(Q))return;
var LISTE=[{id:'erste-schritte',ort:'gate'},{id:'sklavenmarkt',ort:'slave-market'},{id:'beastrium',ort:'beastrium'},
 {id:'schmiede',ort:'forge'},
 {id:'bogner',ort:'bowyer'},
 {id:'keller',ort:'training-cellar'},{id:'truppenplatz',ort:'troop-yard'},
 {id:'medicus-haus',ort:'medicus'},{id:'medicus-betten',ort:'medicus'},
 {id:'tor',ort:'gate'},{id:'huehnerfrau',ort:'chicken-woman'},
 {id:'ludus',ort:'ludus'}];      // weitere Tutorials: hier je eine Zeile, sonst nichts an dieser Datei ändern
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var SELBST=/[?&]vb7=1(?![0-9])/.test(Q)||!(root.navigator&&root.navigator.webdriver);
if(/[?&]vb8=0(?![0-9])/.test(Q)||root.navigator&&root.navigator.webdriver&&!/[?&]vb8=1(?![0-9])/.test(Q))LISTE.shift();      // VB8 steht vorn, damit sie den Skip am Sklavenmarkt mitbekommt
var PECH={};      // SL18: Tutorials, die sich nicht laden ließen (Funkloch): {n: Versuche, ab: nächster Versuch}. Sie halten die anderen nicht auf
var TUT={},LADE={},MEM=[],A=null,RAF=0,UHR=0,WARTET=false,mess={bilder:0,ms:0,max:0};
function ESC(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fuell(s,o){return String(s).replace(/\{(\w+)\}/g,function(m,k){return o&&o[k]!=null?o[k]:m})}
function knopfText(k,ers){var T=root.L4TIPPEN&&root.L4TIPPEN.texte();return T&&T.tutorial&&T.tutorial[k]||ers}
function melde(art,a){try{root.dispatchEvent(new root.CustomEvent('at3:tutorial',{detail:{id:a.t.id,art:art,schritt:a.s&&a.s.name||''}}))}catch(e){}}

// ── Stand ──
function stand(v){var S=root.AT3SPIELSTAND;if(S&&S.tutStand){var r=S.tutStand(v);return Array.isArray(r)?r:[]}if(v)MEM=v;return MEM}
function gesehen(id){return stand().indexOf(id)>=0}
function angefangen(id){var e=stand().filter(function(x){return String(x).indexOf(id+'@')===0})[0];return e?e.slice(id.length+1):''}
function merke(id,schritt){if(gesehen(id))return;stand(stand().filter(function(x){return String(x).indexOf(id+'@')!==0}).concat([schritt?id+'@'+schritt:id]))}

// ── Laden: erst, wenn es gebraucht wird ──
function neu(t){t.schritte.forEach(function(s,i){if(!s.name)s.name=String(i)});TUT[t.id]=t;return t}
function laden(id){if(LADE[id])return LADE[id];var v=V?'?v='+V:'';
 return LADE[id]=Promise.all([TUT[id]||new Promise(function(ok,no){var s=D.createElement('script');s.src=BASIS+'tut/'+id+'.js'+v;s.onload=ok;s.onerror=function(){s.remove();no(new Error(s.src))};D.head.appendChild(s)}),
  root.fetch(BASIS+'../sprache/tut-'+id+'-en.json'+v).then(function(r){if(!r.ok)throw new Error('tut-'+id+'-en.json '+r.status);return r.json()})]).then(function(a){var t=TUT[id];if(!t)throw new Error('tut/'+id+'.js: L4TUT.neu fehlt');t.TX=a[1];return t}).catch(function(e){LADE[id]=null;throw e})}
function fuer(ort){var e=LISTE.filter(function(x){return x.ort===ort})[0];return e?e.id:null}

// ── Karte oben oder die offene Karte unter Tage ──
function K(){return root.L4U&&root.L4U.offen&&root.L4U.offen()?root.L4U.instanz():L4}
function feld(){var k=K(),c=k&&k._cv&&k._cv();return c&&c.parentNode||null}
function kartEl(){var f=feld();return f&&f.querySelector(':scope>.l4karte')}
function karteAuf(id){var e=kartEl();return !!e&&!e.hidden&&(id==null||e.dataset.id===id)}

// ── Stellen: Ort, 'figur:<id>', 'dom:<css>', {x,y,w,h} in Weltpunkten, Liste davon oder Funktion → Rechteck {x,y,w,h}, bild = schon in Bildpunkten ──
function stelle(w){if(typeof w==='function')w=w();if(!w)return null;
 if(Array.isArray(w)){var R=null;w.forEach(function(e){var r=stelle(e);if(!r)return;if(!R)R={x:r.x,y:r.y,w:r.w,h:r.h,bild:r.bild};else{var x=Math.min(R.x,r.x),y=Math.min(R.y,r.y);R={x:x,y:y,w:Math.max(R.x+R.w,r.x+r.w)-x,h:Math.max(R.y+R.h,r.y+r.h)-y,bild:R.bild}}});return R}
 if(typeof w==='object')return w.w!=null?w:{x:w.x-20,y:w.y-20,w:40,h:40};
 if(w.indexOf('dom:')===0){var f=feld(),e=f&&(f.querySelector(w.slice(4))||D.querySelector(w.slice(4))),b=e&&e.getBoundingClientRect(),d=A&&A.s.seite?{x:0,y:0}:f&&f.getBoundingClientRect();return b&&b.width?{x:b.x-d.x,y:b.y-d.y,w:b.width,h:b.height,bild:true}:null}
 if(w.indexOf('figur:')===0){var id=w.slice(6),L=K().figuren(),i;for(i=0;i<L.length;i++)if(L[i].id===id){var g=L[i],hb=Math.max(17,g.tw||0),h=g.hoch||78;return{x:g.x-hb,y:g.fy-h,w:2*hb,h:h+6}}return null}
 var o=K().ortVon&&K().ortVon(w);return o?{x:o.box.x,y:o.box.y,w:o.box.w,h:o.box.h}:null}
function aufBild(r,c,rand){if(!r)return null;if(r.bild)return{x:r.x-4,y:r.y-4,w:r.w+8,h:r.h+8};return{x:(r.x-rand-c.x)*c.z+c.cw/2,y:(r.y-rand-c.y)*c.z+c.ch/2,w:(r.w+2*rand)*c.z,h:(r.h+2*rand)*c.z}}

// ── Deckschicht ──
var DECK=null,TEIL=null;
function stil(){if(D.getElementById('tutCss'))return;var s=D.createElement('style');s.id='tutCss';s.textContent=
 '.tut-deck{position:absolute;inset:0;z-index:7;overflow:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}'+
 '.tut-d{position:absolute;background:rgba(8,5,12,.56);pointer-events:auto;touch-action:none}'+
 '.tut-loch{position:absolute;box-sizing:border-box;border:3px solid #e0b347;background:rgba(255,214,130,.1);pointer-events:auto;touch-action:none}.tut-loch.frei{pointer-events:none;animation:tutPuls 1s steps(4) infinite alternate}'+
 '.tut-marke{position:absolute;box-sizing:border-box;border:4px solid #b8473a;pointer-events:none;animation:tutPuls .8s steps(4) infinite alternate}'+
 '@keyframes tutPuls{to{border-color:#fff3c4}}.tut-deck.hier .tut-loch{outline:4px solid #fff3c4}@media (prefers-reduced-motion:reduce){.tut-loch.frei,.tut-marke{animation:none}}'+
 '.tut-blase{position:absolute;left:0;top:0;box-sizing:border-box;width:max-content;max-width:min(330px,calc(100% - 12px));padding:8px 10px;background:#f3e2b8;color:#2a1a10;border:3px solid #3a2616;font:17px/1.28 "AT3 Text",monospace;pointer-events:auto;touch-action:none}'+
 '.tut-blase b{display:block;font-size:14px;font-weight:400;color:#7a2018;margin-bottom:2px}.tut-blase.laut .tut-t{font-size:20px}.tut-blase .tut-h{display:block;margin-top:5px;font-size:14px;color:#7a2018}'+
 '.tut-kn{display:flex;justify-content:space-between;gap:10px;margin-top:8px}#ludus4 .tut-kn .knopf{min-height:44px;min-width:76px;margin:0}'+
 '.tut-sp{position:absolute;width:0;height:0;border:9px solid transparent;pointer-events:none}.tut-sp.o{border-top-color:#3a2616}.tut-sp.u{border-bottom-color:#3a2616}.tut-sp.l{border-left-color:#3a2616}.tut-sp.r{border-right-color:#3a2616}'+
 '.tut-deck.seite{position:fixed;z-index:9700}.tut-deck.leicht{z-index:44}.tut-deck.leicht>:not(.tut-blase){display:none}.tut-deck .tut-kn .knopf{min-height:44px;min-width:76px;margin:0}'+
 '.tut-kopf{float:left;width:52px;height:52px;margin:0 8px 2px 0;background:#c9a66b;border:2px solid #3a2616;box-sizing:border-box;image-rendering:pixelated}.tut-kn{clear:both}'+
 '.tut-zu>.l4karte{display:none!important}';D.head.appendChild(s)}
function deckArt(){return(A.s.seite?' seite':'')+(A.s.leicht?' leicht':'')}
function deckAn(){var f=A.s.seite?D.body:feld();if(!f)return false;if(DECK&&DECK.parentNode===f)return true;deckAb();stil();
 DECK=D.createElement('div');DECK.className='tut-deck'+deckArt();DECK.dataset.art=deckArt();DECK.setAttribute('role','dialog');DECK.setAttribute('aria-label',A.t.titel||'Tutorial');
 DECK.innerHTML='<div class="tut-d"></div><div class="tut-d"></div><div class="tut-d"></div><div class="tut-d"></div><div class="tut-loch" hidden></div><div class="tut-marke" hidden></div><div class="tut-sp" hidden></div>'+
  '<div class="tut-blase"><canvas class="tut-kopf" width="96" height="96" aria-hidden="true" hidden></canvas><div aria-live="polite"><b></b><span class="tut-t"></span><span class="tut-h" hidden></span></div><div class="tut-kn"><button type="button" class="knopf klein tut-skip"></button><button type="button" class="knopf klein tut-weiter"></button></div></div>';
 var q=function(s){return DECK.querySelector(s)};TEIL={kopf:q('.tut-kopf'),d:[].slice.call(DECK.querySelectorAll('.tut-d')),loch:q('.tut-loch'),marke:q('.tut-marke'),sp:q('.tut-sp'),bl:q('.tut-blase'),wer:q('.tut-blase b'),text:q('.tut-t'),hin:q('.tut-h'),skip:q('.tut-skip'),weiter:q('.tut-weiter'),lage:{}};
 TEIL.skip.textContent=knopfText('skip','Skip');TEIL.skip.onclick=ueberspringen;TEIL.weiter.onclick=function(){if(A&&A.art==='weiter')weiter()};
 // SL18: Der Fingertipp auf ein Gebäude öffnet die Blase, noch ehe der Browser den zugehörigen Klick schickt; lag Skip gerade dort, war das Tutorial weg, bevor man es sah. Ein Klick zählt nur, wenn der Finger auch in der Deckschicht aufgesetzt hat (Tastatur: detail 0)
 var hier=false;DECK.addEventListener('pointerdown',function(){hier=true},true);DECK.addEventListener('click',function(e){var h=hier;hier=false;if(e.detail&&!h){e.stopPropagation();e.preventDefault()}},true);
 // Was im Dunkeln landet, bleibt hier: bei „Next“ blättert es weiter, sonst blinkt die Stelle, auf die es ankommt
 ['pointerdown','pointermove','pointerup','wheel','mousedown','mouseup'].forEach(function(n){DECK.addEventListener(n,function(e){e.stopPropagation()})});
 DECK.addEventListener('wheel',function(e){e.preventDefault()},{passive:false});
 DECK.addEventListener('click',function(e){e.stopPropagation();if(!A||e.target.closest('.tut-blase'))return;if(A.art==='weiter'){if(A.zeit>.6)weiter()}else{DECK.classList.add('hier');setTimeout(function(){if(DECK)DECK.classList.remove('hier')},260)}});
 f.appendChild(DECK);var cs=root.getComputedStyle(DECK);TEIL.rand={o:parseFloat(cs.paddingTop)||0,r:parseFloat(cs.paddingRight)||0,u:parseFloat(cs.paddingBottom)||0,l:parseFloat(cs.paddingLeft)||0};TEIL.neu=true;return true}
// Gesicht des Sprechers: seine echte Figur vom Spielfeld, einmal je Tutorial gemalt; ist er nicht da, bleibt es weg. kopf darf auch eine Funktion sein, die das fertige Bild 96 × 96 liefert (SL15)
function kopfMalen(){var id=A.t.kopf,f,c,g;if(!id||A.s.wer&&A.s.wer!==Object.keys(A.t.TX.namen)[0])return null;if(A.kopf)return A.kopf;if(typeof id==='function')return A.kopf=id()||null;f=L4.figuren().filter(function(x){return x.id===id&&!x.aus&&x.x>0&&x.male})[0];if(!f)return null;
 c=D.createElement('canvas');c.width=c.height=96;g=c.getContext('2d');g.imageSmoothingEnabled=false;g.scale(3.2,3.2);g.translate(15-f.x,55-f.fy);try{f.male(g);if(!g.getImageData(48,30,1,1).data[3])return null}catch(e){return null}return A.kopf=c}      // Bild noch nicht geladen: beim nächsten Schritt wieder
function deckAb(){if(DECK){if(DECK.parentNode){DECK.parentNode.classList.remove('tut-zu');DECK.parentNode.removeChild(DECK)}}DECK=TEIL=null}
function setze(name,e,x,y,w,h){var k=[Math.round(x),Math.round(y),w==null?'':Math.round(w),h==null?'':Math.round(h)].join();if(TEIL.lage[name]===k)return;TEIL.lage[name]=k;e.style.left=Math.round(x)+'px';e.style.top=Math.round(y)+'px';if(w!=null){e.style.width=Math.max(0,Math.round(w))+'px';e.style.height=Math.max(0,Math.round(h))+'px'}}
function zeigen(e,an){if(e.hidden===an)e.hidden=!an}

// ── Freie Fläche neben einer offenen Karte (hochkant liegt sie unten, quer und am PC rechts) ──
function raum(c){var R=TEIL.rand,quer=c.cw>c.ch,vb=!A.s.seite&&D.documentElement.classList.contains('vb'),f={l:6+R.l+(vb&&quer?60:0),o:6+R.o+(vb&&!quer?60:0),r:c.cw-6-R.r,u:c.ch-6-R.u},e=kartEl();      // links oben liegt im Vollbild das Menü ☰
 if(e&&!e.hidden&&A.karte){var b=e.getBoundingClientRect(),d=DECK.getBoundingClientRect();if(b.width){if(b.width<c.cw*.62&&b.height>c.ch*.5)f.r=b.x-d.x-8;else f.u=b.y-d.y-8}}return f}
function blaseSetzen(L,f){var b=TEIL.bl,w=TEIL.bw,h=TEIL.bh,S=12,x,y,seite='';
 if(A.s.leicht){setze('bl',b,(f.l+f.r-w)/2,f.o+56);return}
 if(L){var mx=L.x+L.w/2,my=L.y+L.h/2,P=[['o',mx-w/2,L.y-S-h],['u',mx-w/2,L.y+L.h+S],['l',L.x-S-w,my-h/2],['r',L.x+L.w+S,my-h/2]],best=null,i;
  for(i=0;i<4;i++){var p=P[i],X=Math.max(f.l,Math.min(f.r-w,p[1])),Y=Math.max(f.o,Math.min(f.u-h,p[2])),d=Math.max(0,Math.min(X+w,L.x+L.w)-Math.max(X,L.x))*Math.max(0,Math.min(Y+h,L.y+L.h)-Math.max(Y,L.y));if(!best||d<best.d-1)best={d:d,x:X,y:Y,s:p[0]}}
  x=best.x;y=best.y;seite=best.d>1?'':best.s}
 else{x=(f.l+f.r-w)/2;y=f.u-h-20}
 setze('bl',b,x,y);var sp=TEIL.sp;zeigen(sp,!!seite);
 if(seite){if(sp.className!=='tut-sp '+seite)sp.className='tut-sp '+seite;var sx=Math.max(x+8,Math.min(x+w-26,L.x+L.w/2-9)),sy=Math.max(y+8,Math.min(y+h-26,L.y+L.h/2-9));setze('sp',sp,seite==='l'?x+w-1:seite==='r'?x-17:sx,seite==='o'?y+h-1:seite==='u'?y-17:sy)}}

// ── Schritte ──
function warteArt(w){return w==null||w==='weiter'?'weiter':typeof w==='number'?'ms':typeof w==='function'?'fn':w.slice(0,w.indexOf(':'))}
// Die Karte steht schon, wenn der Finger noch auf ihr liegt (quer, am PC): Der Klick, der zum Antippen des Orts gehört, darf nicht ihren Knopf darunter treffen
function schlucken(){var f=function(e){if(e.target.closest&&e.target.closest('.l4karte')){e.stopPropagation();e.preventDefault()}};D.addEventListener('click',f,true);setTimeout(function(){D.removeEventListener('click',f,true)},250)}
function horche(an){var a=A,w=a.s.warte,wert=typeof w==='string'?w.slice(w.indexOf(':')+1):'',n=null,ziel=root,pr=null;
 if(a.art==='tap'){n='ludus4:tap';pr=function(e){return e.detail&&e.detail.id===wert}}
 else if(a.art==='unten'){n='ludus4u:auf';pr=function(e){var i=e.detail&&e.detail.id,k=root.L4U&&root.L4U.karteVon&&root.L4U.karteVon(wert);return i===wert||!!k&&k.id===i}}
 else if(a.art==='ereignis'){n=wert;pr=function(){return true}}
 else if(a.art==='dom'){n='click';ziel=D;pr=function(e){return !!(e.target.closest&&e.target.closest(wert))}}
 if(!n)return;var f=function(e){if(A===a&&pr(e)){a.getan=true;if(a.art==='tap')schlucken()}};ziel.addEventListener(n,f,true);a.ab=function(){ziel.removeEventListener(n,f,true)}}
function aufhoeren(){if(A.ab){A.ab();A.ab=null}if(A.sperre){A.sperre.sperre(null);A.sperre=null}}
function finde(name){for(var i=0;i<A.t.schritte.length;i++)if(A.t.schritte[i].name===name)return i;return -1}
function weiter(){if(A)geh(A.i+1)}
function geh(i){aufhoeren();var L=A.t.schritte,s;for(;i<L.length;i++){s=L[i];if(i<A.ab_i&&!s.immer)continue;if(s.wenn&&!s.wenn())continue;break}
 if(i>=L.length){fertig('ende');return}
 A.i=i;A.s=s;A.art=warteArt(s.warte);A.zeit=0;A.getan=false;A.karte=!!s.karte||!!s.seite||/^(karte|tap|unten)$/.test(A.art);A.ruh=null;if(s.sicher&&!A.wieder)merke(A.t.id,s.name);
 var frei=s.offen!=null?s.offen:/^(tap|karte|dom|unten|ereignis)$/.test(A.art)&&!!s.hell;A.frei=frei;
 if(!A.karte&&K().karteZu)K().karteZu();if(s.tu)s.tu();if(DECK&&DECK.dataset.art!==deckArt())deckAb();if(!deckAn()){fertig('ende');return}
 DECK.parentNode.classList.toggle('tut-zu',!A.karte);
 if(frei&&!s.seite&&K().sperre){var o=s.sperre||(A.art==='tap'?[s.warte.slice(4)]:null);if(o){A.sperre=K();A.sperre.sperre(typeof o==='function'?o():o)}}
 horche();text();melde('schritt',A);planen()}
function text(){TEIL.neu=false;var ko=kopfMalen();TEIL.kopf.hidden=!ko;if(ko){var kg=TEIL.kopf.getContext('2d');kg.clearRect(0,0,96,96);kg.drawImage(ko,0,0)}var s=A.s,T=A.t.TX,W=A.t.werte?A.t.werte():null,z=fuell(T.zeilen[s.zeige]||'',W),hin=s.hinweis?fuell(T.zeilen[s.hinweis]||'',W):'';TEIL.wer.textContent=T.namen[s.wer||Object.keys(T.namen)[0]]||'';TEIL.text.textContent=z;TEIL.hin.textContent=hin;TEIL.hin.hidden=!hin;
 TEIL.bl.classList.toggle('laut',/[A-Z]{4}/.test(z)&&z===z.toUpperCase());var kn=A.art==='weiter',letzt=!A.t.schritte.slice(A.i+1).some(function(q){return !q.wenn||q.wenn()});TEIL.weiter.hidden=!kn;TEIL.weiter.style.display=kn?'':'none';TEIL.weiter.textContent=letzt?knopfText('fertig','Done'):knopfText('weiter','Next');
 TEIL.lage.bl='';TEIL.bl.style.left=TEIL.bl.style.top='0px';TEIL.bw=TEIL.bl.offsetWidth;TEIL.bh=TEIL.bl.offsetHeight;TEIL.cw=0;TEIL.loch.classList.toggle('frei',A.frei);
 var S=root.AT3SPIEL;if(z&&S&&S.sprich)try{S.sprich(z)}catch(e){}if(kn)try{TEIL.weiter.focus({preventScroll:true})}catch(e){}}

// ── Kamera: läuft weich zur Stelle und bleibt dort, auch wenn der Finger im Loch zieht; folgt Figuren; hält die Stelle in der freien Fläche neben Karte und Blase ──
function kamera(k,c,f,dt){if(!dt)return c;      // erstes Bild: noch keine Zeit vergangen, sonst gälte die Kamera schon als angekommen
 var s=A.s,r=stelle(s.fokus||(s.hell&&!/^dom:/.test(s.hell)?s.hell:null));if(!r||r.bild)return c;var br=f.r-f.l,ho=f.u-f.o,z=Math.min(s.zoom||1.3,br*.94/(r.w+16),Math.max(80,ho-TEIL.bh-30)/(r.h+16));z=Math.max(c.zmin,Math.min(c.zmax,z));
 var mx=(f.l+f.r)/2,my=(f.o+f.u)/2,platz=TEIL.bh+24;my=f.o+platz+(ho-platz)/2;      // oben ist Platz für die Blase
 var x=r.x+r.w/2-(mx-c.cw/2)/z,y=r.y+r.h/2-(my-c.ch/2)/z,R=A.ruh;
 if(R&&Math.abs(R.zx-x)+Math.abs(R.zy-y)<.6&&Math.abs(R.zz-z)<.001&&R.x===c.x&&R.y===c.y&&R.z===c.z)return c;      // angekommen (oder am Kartenrand): nichts neu zeichnen
 var q=A.ruhig?1:Math.min(1,dt*5),nx=c.x+(x-c.x)*q,ny=c.y+(y-c.y)*q,nz=c.z+(z-c.z)*q;if(Math.abs(nx-x)+Math.abs(ny-y)<.5&&Math.abs(nz-z)<.004){nx=x;ny=y;nz=z}
 var n=k.kamera({x:nx,y:ny,z:nz});A.ruh=(nx===x&&ny===y&&nz===z)||Math.abs(n.x-c.x)+Math.abs(n.y-c.y)+Math.abs(n.z-c.z)*200<.02?{zx:x,zy:y,zz:z,x:n.x,y:n.y,z:n.z}:null;return n}

function zurueckGehen(){var s=A.s,zi=typeof s.zurueck==='function'?s.zurueck():s.zurueck;A.ab_i=0;geh(zi?finde(zi):A.i+1)}
function planen(){if(A&&!RAF)RAF=root.requestAnimationFrame(bild)}
function bild(ts){RAF=0;if(!A)return;var k=K(),ganz=A.s.seite;if(!ganz&&(!k||!k.laeuft())){if(A.s.braucht&&!A.s.braucht()){zurueckGehen();return}if(A.art==='fn'&&A.s.warte()){weiter();return}A.letzt=0;setTimeout(planen,250);return}      // Weltkarte offen oder Seite verborgen: warten
 var t0=root.performance.now(),dt=A.letzt?Math.min(.1,(ts-A.letzt)/1000):0;A.letzt=ts;A.zeit+=dt;if(!deckAn()){planen();return}if(TEIL.neu)text();
 var s=A.s;if(s.braucht&&!s.braucht()){zurueckGehen();return}
 if(A.getan||A.art==='ms'&&A.zeit*1000>=s.warte||A.art==='fn'&&s.warte()||A.art==='karte'&&karteAuf(s.warte.slice(6))){weiter();return}
 if(!A.karte&&karteAuf())k.karteZu();
 if(s.leicht)zeigen(TEIL.bl,k.laeuft());
 var c=ganz?{x:0,y:0,z:1,cw:DECK.clientWidth,ch:DECK.clientHeight}:k.kamera();if(TEIL.cw!==c.cw||TEIL.ch!==c.ch){TEIL.cw=c.cw;TEIL.ch=c.ch;TEIL.lage={};A.ruh=null;TEIL.bl.style.left=TEIL.bl.style.top='0px';TEIL.bw=TEIL.bl.offsetWidth;TEIL.bh=TEIL.bl.offsetHeight}
 var f=raum(c);if(!ganz)c=kamera(k,c,f,dt);
 var L=aufBild(stelle(s.hell),c,s.rand==null?4:s.rand);if(L){var x2=Math.min(c.cw,L.x+L.w),y2=Math.min(c.ch,L.y+L.h);L.x=Math.max(0,L.x);L.y=Math.max(0,L.y);L.w=x2-L.x;L.h=y2-L.y;if(L.w<8||L.h<8)L=null}
 var d=TEIL.d,o=L||{x:0,y:c.ch,w:0,h:0};L=L&&{x:Math.round(o.x),y:Math.round(o.y),w:Math.round(o.w),h:Math.round(o.h)};o=L||o;
 setze('d0',d[0],0,0,c.cw,o.y);setze('d1',d[1],0,o.y+o.h,c.cw,c.ch-o.y-o.h);setze('d2',d[2],0,o.y,o.x,o.h);setze('d3',d[3],o.x+o.w,o.y,c.cw-o.x-o.w,o.h);
 zeigen(TEIL.loch,!!L);if(L)setze('loch',TEIL.loch,L.x,L.y,L.w,L.h);
 var m=s.marke?aufBild(stelle(s.marke),c,4):null;zeigen(TEIL.marke,!!m);if(m)setze('marke',TEIL.marke,m.x,m.y,m.w,m.h);
 blaseSetzen(L,f);var ms=root.performance.now()-t0;mess.bilder++;mess.ms+=ms;mess.max=Math.max(mess.max,ms);planen()}

// ── Anfang und Ende ──
function start(t,wieder){if(A)return false;var ab=wieder?'':angefangen(t.id);A={t:t,i:-1,s:null,art:'',wieder:!!wieder,ab_i:0,letzt:0,zeit:0,ruh:null,karte:false,ruhig:!!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches)};
 if(ab)A.ab_i=Math.max(0,finde(ab));if(t.anfang)t.anfang();if(root.AT3VB&&root.AT3VB.karten)root.AT3VB.karten.zu();L4.zeige&&L4.zeige(null);melde('start',A);geh(0);return !!A}
function fertig(art){var a=A;if(!a)return;aufhoeren();merke(a.t.id);var k=K();if(k&&k.karteZu&&(!a.s||!a.s.karte))k.karteZu();deckAb();A=null;if(RAF){root.cancelAnimationFrame(RAF);RAF=0}melde(art,a);zeitgeber()}
function ueberspringen(){fertig('skip')}
function starte(id,wieder){return laden(id).then(function(t){return start(t,wieder)})}

// ── Von selbst: nur, wenn wirklich nur das Spielfeld zu sehen ist ──
function ruhig(){if(A||!L4.laeuft()||root.L4U&&root.L4U.offen&&root.L4U.offen()||karteAuf()||!knopfText('skip'))return false;var c=L4._cv(),r=c.getBoundingClientRect(),V2=root.AT3VB;if(V2&&V2.an&&(V2.ansicht!=='ludus'||V2.blende||V2.karten&&V2.karten.offen().length))return false;
 return[.3,.5,.8].every(function(q){return D.elementFromPoint(r.x+r.width*.5,r.y+r.height*q)===c})}
function frage(){if(A||WARTET||D.hidden)return;var offen=LISTE.filter(function(e){return !gesehen(e.id)&&!(PECH[e.id]&&PECH[e.id].n>4)});if(!offen.length){clearInterval(UHR);UHR=0;return}if(!root.AT3SPIEL)return;
 offen.some(function(e){var t=TUT[e.id],P=PECH[e.id];if(!t||!t.TX){if(P&&Date.now()<P.ab)return false;WARTET=true;laden(e.id).then(function(){WARTET=false},function(x){WARTET=false;P=PECH[e.id]=P||{n:0};P.ab=Date.now()+5000*++P.n;if(root.console)console.warn('VB7:',x)});return true}
  if(t.bedingung&&t.bedingung()&&ruhig()){start(t);return true}return false})}
function zeitgeber(){if(SELBST&&!UHR)UHR=setInterval(frage,1000)}
root.addEventListener('at3:l4t',zeitgeber);

root.L4TUT={neu:neu,starte:starte,laeuft:function(){return A?A.t.id:null},gesehen:gesehen,fuer:fuer,
 erklaere:function(ort){var id=fuer(ort);return id?starte(id,true).catch(function(e){if(root.console)console.warn('VB7:',e);return false}):Promise.resolve(false)},
 weiter:weiter,ueberspringen:ueberspringen,karteAuf:karteAuf,stand:stand,mess:mess,LISTE:LISTE,
 lage:function(){return A?{id:A.t.id,i:A.i,schritt:A.s.name,art:A.art,text:TEIL?TEIL.text.textContent:'',schleife:!!RAF,uhr:!!UHR}:{id:null,schleife:!!RAF,uhr:!!UHR}}};
zeitgeber();
})(typeof self!=='undefined'?self:this);
