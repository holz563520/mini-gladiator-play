// WAS DIE DATEI TUT: Der Rahmen des Gladiatormenüs (GLADIATORMENUE_FAHRPLAN.md, Schritt GM2): self.AT3MANN. Wer einen eigenen Mann antippt (leute.js, unten/kaserne.js), sieht statt der langen Karte
// ein Menü: oben ‹ Back und ×, darunter die Bühne (seine echte Figur mit Ausrüstung vor einem echten Raum, ‹ › wechselt den Mann, die Seite bleibt offen), unten fünf Seiten mit Bildzeichen.
// · Vorhandenes hängt unverändert darin: Es meldet dasselbe Ereignis ludus4:gladiator wie die alte Karte. Jede Zeile bekommt nur ihre Seite (SEITE_VON), die anderen blendet der Stil aus. Unbekanntes landet auf Man.
// · Verlauf: Back führt genau dorthin, wo man war (Ergebnis → Talent, Liste der Kaserne, Karte unter Tage, Sprung vom Zeichen der Trophäe); × schließt alles. Die Waffenkammer (#wk4) liegt darüber, danach steht das Menü wieder da.
// · Undo: vorher(pid) merkt den alten Stand, geaendert(art, vorher) bietet acht Sekunden lang das Zurücknehmen an (klassenwahl.js, einteilung.js). Klasse zurück gibt ihm auch seine Stücke wieder.
// · Trophäe (BO2): Zeichen auf der Bühne jeder Seite, Einzelheiten auf Gear. Der Platz oben links auf der Bühne bleibt frei für „1 in …“ (GM4).
// · GM5 (mann-seiten.js, AT3MANNSEITEN): füllt Man, Work und Body; bekommt hier die vollen Daten (daten), jede neue Meldung (blick) und das Ereignis gm:seite {pid, seite}. Fehlt es (?gm5=0), bleibt alles wie in GM2.
// · geaendert(art, vorher, {text, zurueck, alle:{text, tu}}): zurueck() → Promise ersetzt das eingebaute Undo, alle = ein weiterer Knopf („Same for all …“), tu() → Promise {text, zurueck}.
// · Weitere Schritte (GM3 bis GM6): AT3MANN.SEITE_VON ergänzen oder auf ludus4:gladiator hören (detail.karte = Blatt des Mannes, jeder Mann bekommt ein neues).
// · GM3 (mann-gear.js): S.gear = offener Platz auf Gear ('' Waffe, sonst Kachel oder Rüstungsteil 'r:…', das zählt im Verlauf als eigene Ansicht). Ereignisse gm:seite (Seite, Mann oder Platz gewechselt) und gm:blick (neue Meldung).
//   angebot(text, tun): dieselbe Undo-Leiste für andere Seiten, tun() nimmt zurück und liefert ein Versprechen.
// · GM4 (talent.js): Ereignis ludus4:gmperson {id, g, karte} mit den vollen Daten nach jedem Öffnen und jeder Änderung; „1 in …“ auf der Bühne führt zu Talent, dort stehen auch die Ergebnisse.
// · Kosten: geschlossen nichts. Offen nichts je Bild, einmal je Sekunde ein Blick auf seine Meldung. Bühnen gm/<seite>.webp erst beim Öffnen (Werkzeug tools/gm2-buehnen.cjs), Figur einmal je Mann und Änderung im Kampfkern.
//   Deckt das Menü den ganzen Schirm, ruht das Spielfeld darunter. Nichts im Spielstand. Notausschalter ?gm2=0 oder ?gm=0 (alte Karte). Texte ../sprache/gladiatormenue-en.json.
(function(root){
'use strict';
var D=root.document;if(!D||/[?&]gm2?=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VS=V?'?v='+V:'';
var SEITEN=['man','gear','talent','work','body'],UNDO_MS=8000,MAXFIG=3,HOCH=8;
var SEITE_VON=[['.gu3knopf,.bo2k','gear'],['.asz,.nak,.khsSehen','talent'],['.klw,.trn,.ml4g,.td7gl','work'],['.gmkoerper','body']];
var IC={man:'M9 2h6v7H9zM6 10h12v7h-3v5H9v-5H6z',gear:'M4 3h16v10l-3 5-5 3-5-3-3-5zM10 6h4v10h-4z',talent:'M10 2h4v5h7v4h-4v4h2v6h-4v-3h-6v3H5v-6h2v-4H3V7h7z',work:'M3 3h13v6h-4v13H8V9H3zM17 4h4v4h-4z',body:'M4 4h6v2h4V4h6v8h-3v4h-3v4h-4v-4H7v-4H4z'};
var TX=null,P=null,BLATT=null,OFFEN=false,S={pid:0,seite:'man',unter:''},WEG=[],HER=null,HEIM=null,O={},FIG=[],FNR=0,UHR=0,SIG='',GL=null,TIPP=-1e9,RUHT=null,UN=null,UNuhr=0,mess={auf:0,figMs:0,aufMs:0,fehler:''};
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function t(k,w){var o=TX;k.split('.').forEach(function(x){o=o&&o[x]});return String(o==null?k:o).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function M5(){return root.AT3MANNSEITEN||null}
function spiel(){return root.AT3SPIEL||null}
function kern(){var s=spiel();return s&&s.kern?s.kern():null}
function alle(){var s=spiel();return s&&s.glad&&s.glad.per||{}}
function per(id){return alle()[id]||null}
function vor(p){return String(p&&p.name||'He').split(' ')[0]}
function el(q){return P.querySelector(q)}
function warne(x){mess.fehler=String(x&&x.message||x);if(root.console)console.warn('GM2:',x)}
var BEREIT=root.fetch&&SKRIPT?root.fetch(BASIS+'../sprache/gladiatormenue-en.json'+VS).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j;return true}).catch(function(e){warne(e);return false}):Promise.resolve(false);
// Reihenfolge der Rangfolge (GM6, men.js), bis sie da ist nach Namen
function reihe(){var A=alle(),M=root.AT3MEN,Z=M&&M.reihe&&M.reihe(S.pid);if(Z&&Z.length)return Z;return Object.keys(A).filter(function(i){return A[i]}).sort(function(a,b){var x=String(A[a].name),y=String(A[b].name);return x<y?-1:x>y?1:a-b}).map(Number)}
function nachbar(d){var R=reihe(),i=R.indexOf(S.pid);return R.length>1?R[(i+d+R.length)%R.length]:0}

// ══════ Rahmen ══════
function bauen(){if(P)return true;var L=D.getElementById('ludus4');if(!L)return false;stil();P=D.createElement('div');P.id='gm';P.hidden=true;P.tabIndex=-1;P.setAttribute('role','dialog');
 P.innerHTML='<div class="gmkopf"><button type="button" class="knopf" data-gm="back">‹ '+ESC(t('zurueck'))+'</button><b></b><button type="button" class="knopf" data-gm="zu" aria-label="'+ESC(t('zu'))+'">×</button></div>'+
  '<div class="gmbuehne"><div class="gmraum"></div><canvas class="gmfig" aria-hidden="true"></canvas><button type="button" class="knopf gmpf l" data-gm="vor">‹</button><button type="button" class="knopf gmpf r" data-gm="nach">›</button>'+
  '<button type="button" class="gmtro leer" data-gm="trophaee" data-bo2="buehne"></button><span class="gmname"></span></div><div class="gmmitte"><div class="gmunter l4karte" hidden></div></div>'+
  '<div class="gmseiten">'+SEITEN.map(function(s){return '<button type="button" data-gm="seite" data-w="'+s+'"><svg viewBox="0 0 24 24" aria-hidden="true" shape-rendering="crispEdges" fill-rule="evenodd"><path d="'+IC[s]+'"/></svg>'+ESC(t('seiten.'+s))+'</button>'}).join('')+'</div>'+
  '<div class="gmundo" role="status" hidden></div>';
 L.appendChild(P);P.addEventListener('click',function(){TIPP=root.performance.now()},true);P.addEventListener('click',klick);
 D.addEventListener('keydown',function(e){if(e.key==='Escape'&&OFFEN&&!darueber()){e.preventDefault();zurueck()}});root.addEventListener('resize',function(){if(OFFEN)ruhe(true)});
 var K=root.AT3VB&&root.AT3VB.karten;if(K&&K.dazu){K.dazu('#gm',verdraengt);if(K.beobachte)K.beobachte(P)}
 ['ludus4u:zu','ludus4u:auf','ludus4:unten'].forEach(function(n){root.addEventListener(n,function(){if(OFFEN)zu()})});
 var H=D.documentElement,sicht=H.dataset.vbsicht;new MutationObserver(function(){if(H.dataset.vbsicht!==sicht){sicht=H.dataset.vbsicht;if(OFFEN)zu()}}).observe(H,{attributes:true,attributeFilter:['data-vbsicht']});return true}
// Fenster, die aus dem Menü heraus aufgehen und darüber liegen: danach steht man wieder hier
function darueber(){return ['#wk4','#ml4','#td7'].some(function(q){var e=D.querySelector(q);return e&&!e.hidden})}
// Eine andere Karte ist aufgegangen (vollbild-karten.js: höchstens eine)
function verdraengt(){if(OFFEN&&!(darueber()&&root.performance.now()-TIPP<1500))zu()}
function voll(){return !(root.matchMedia&&root.matchMedia('(min-width:900px) and (min-height:560px)').matches)}
function ruhe(an){var v=an&&voll();D.documentElement.classList.toggle('gmvoll',!!v);if(v){if(RUHT)return;var U=root.L4U,I=U&&U.offen&&U.offen()?U.instanz():root.L4;if(I&&I.ruhe&&I.laeuft&&I.laeuft()){RUHT=I;I.ruhe(true)}}
 else if(RUHT){var R=RUHT,U2=root.L4U;RUHT=null;if(R===root.L4&&U2&&U2.offen&&U2.offen())return;R.ruhe(false)}}
// GM8: gear(p) = offener Platz auf Gear je Mann, stueck = Kennung eines Stücks, das dort oben in der Liste steht („Give to …“ im Waffenbrief)
// heim() (GM6) = wohin Back am Ende führt, statt der Karte darunter
// o: satz(pid) = was er gerade tut ('' = Tagesplan), wo(pid) = Ort der offenen Ansicht (Kulisse hinter dem Gesicht), seite. false = Menü nicht bereit, dann zeigt der Aufrufer seine alte Karte
function auf(pid,o){pid=+pid;o=o||{};if(!TX||!kern()||!per(pid)||!bauen())return false;var t0=root.performance.now();
 if(OFFEN)WEG.push(kopie());else{HEIM=o.heim||null;if(!HEIM)herkunft();WEG=[];OFFEN=true;P.hidden=false;ruhe(true);UHR=setInterval(blick,1000);mess.auf++}
 O=o;S={pid:pid,seite:SEITEN.indexOf(o.seite)>=0?o.seite:'man',unter:'',gear:o.gear?o.gear(per(pid)):''};undoWeg();neuerMann();P.focus({preventScroll:true});mess.aufMs=root.performance.now()-t0;return true}
function zu(){if(weg())ruhe(false)}
function weg(){if(!OFFEN)return false;OFFEN=false;P.hidden=true;clearInterval(UHR);undoWeg();WEG=[];HER=null;HEIM=null;FNR++;blattWeg();return true}
function kopie(){return{pid:S.pid,seite:S.seite,unter:S.unter,gear:S.gear||''}}
function tief(){return S.unter||S.seite==='gear'&&String(S.gear||'').indexOf(':')>0}
function gear(w){if(!OFFEN)return;if(w.indexOf(':')>0&&!tief()){geh({seite:'gear',unter:'',gear:w});return}if(w.indexOf(':')<0&&tief()&&WEG.length)WEG.pop();S.gear=w;zeige()}
// Offene Karte, von der man kommt (Namensliste, Raum unter Tage): nur zudecken, Back deckt sie wieder auf
function herkunft(){HER=null;var L=D.querySelectorAll('#ludus4 .l4rahmen>.l4karte');for(var i=L.length-1;i>=0;i--){var e=L[i];if(!e.hidden&&e.offsetParent&&e.dataset.id){HER={e:e,id:e.dataset.id,h:e.innerHTML};e.hidden=true;return}}}
function zurueck(){var w=WEG.pop();if(!w){var h=HER,hm=HEIM;if(hm){weg();hm();return}zu();if(h&&h.e.isConnected&&h.e.hidden&&h.e.innerHTML===h.h){h.e.dataset.id=h.id;h.e.hidden=false}return}
 if(!per(w.pid)){zurueck();return}var mann=w.pid!==S.pid;S=w;if(mann)neuerMann();else zeige()}
function geh(w){WEG.push(kopie());Object.assign(S,w);zeige()}
function klick(e){var b=e.target.closest&&e.target.closest('[data-gm]');if(!b||!P.contains(b))return;var a=b.dataset.gm;
 if(a==='zu')zu();else if(a==='back')zurueck();else if(a==='vor'||a==='nach'){var n=nachbar(a==='vor'?-1:1);if(n){S.pid=n;if(O.gear&&S.seite==='gear')S.gear=O.gear(per(n));neuerMann()}}
 else if(a==='seite'){if(tief()){if(WEG.length)WEG.pop();if(!S.unter)S.gear=S.gear.split(':')[0];S.unter=''}S.seite=b.dataset.w;zeige()}
 else if(a==='trophaee'){if(S.seite!=='gear'||S.unter)geh({seite:'gear',unter:''})}else if(a==='undo')zuruecknehmen();else if(a==='alle')fuerAlle();else if(a==='talent'&&(S.seite!=='talent'||S.unter))geh({seite:'talent',unter:''})}

// ══════ Ein Mann ══════
function blattWeg(){if(BLATT){BLATT.hidden=true;BLATT.remove();BLATT=null}var u=el('.gmunter');u.hidden=true;u.innerHTML=''}
function einsortieren(e){if(e.nodeType!==1||e.dataset.gms)return;var s='man';SEITE_VON.some(function(r){if(e.matches(r[0])||e.querySelector(r[0])){s=r[1];return true}});e.dataset.gms=s}
function satz(id){var s=O.satz&&O.satz(id),L=root.L4LEUTE;return s||L&&L.satz&&L.satz(id)||vor(per(id))+' is around.'}
function neuerMann(){var p=per(S.pid),L=root.L4LEUTE;if(!p){zu();return}blattWeg();GL=spiel().glad;SIG=signatur(p);
 BLATT=D.createElement('div');BLATT.className='gmleib l4karte karte';BLATT.dataset.id='';
 BLATT.innerHTML='<div class="gmzustand" data-gms="man"></div><p data-gms="man">'+ESC(satz(S.pid))+'</p><div class="gmkoerper"><p class="leise">'+ESC(t('body.holt'))+'</p></div>';
 el('.gmmitte').insertBefore(BLATT,el('.gmunter'));[].forEach.call(BLATT.children,einsortieren);
 new MutationObserver(function(R){R.forEach(function(r){[].forEach.call(r.addedNodes,einsortieren)})}).observe(BLATT,{childList:true});
 el('.gmname').textContent=p.name;['vor','nach'].forEach(function(a){var b=el('[data-gm="'+a+'"]'),n=nachbar(a==='vor'?-1:1);b.hidden=!n;if(n)b.setAttribute('aria-label',t(a,{n:per(n).name}))});
 zustand();trophaee();person();if(S.unter&&(p.u===1||S.unter!=='ergebnis'))S.unter='';zeige();
 if(L&&L.mess)L.mess.karte=S.pid;var wo=O.wo,pid=S.pid;root.dispatchEvent(new root.CustomEvent('ludus4:gladiator',{detail:{id:pid,karte:BLATT,gm:true,wo:function(){return wo?wo(pid):''}}}))}      // hier hängen sich alle vorhandenen Zeilen an
function zeige(){P.dataset.seite=S.seite;P.setAttribute('aria-label',per(S.pid).name);var r=el('.gmraum'),b='url("'+BASIS+'gm/'+S.seite+'.webp'+VS+'")';if(r._b!==b){r._b=b;r.style.backgroundImage=b}
 el('.gmkopf b').textContent=S.unter?t(S.unter):t('seiten.'+S.seite);[].forEach.call(P.querySelectorAll('.gmseiten button'),function(k){k.setAttribute('aria-pressed',k.dataset.w===S.seite)});
 var u=el('.gmunter');BLATT.classList.toggle('zu',!!S.unter);if(!S.unter){u.hidden=true;u.innerHTML='';if(BLATT._s!==S.seite)BLATT.scrollTop=0}else if(root.AT3ASSESS&&root.AT3ASSESS.ergebnis)root.AT3ASSESS.ergebnis(S.pid,{el:u});BLATT._s=S.seite;ruf('gm:seite')}
function ruf(n){root.dispatchEvent(new root.CustomEvent(n,{detail:{pid:S.pid,seite:S.seite,unter:S.unter,gear:S.gear||'',stueck:O.stueck||'',karte:BLATT,menue:P}}))}      // GM3
function unter(n){if(!OFFEN||n!=='ergebnis')return false;if(root.AT3TALENT){if(S.seite!=='talent')geh({seite:'talent',unter:''});return true}      // GM4: die Ergebnisse stehen auf Talent
 geh({unter:n});return true}
// Kein <p> hier drin: die vorhandenen Zeilen hängen sich hinter das erste <p> des Blatts
function zustand(){var p=per(S.pid),h=p.hp==null?100:Math.round(p.hp),e=BLATT.querySelector('.gmzustand'),x='<div class="gmbalken'+(h<50?' weh':'')+'"><span>'+ESC(t('gesund'))+'</span><i><u style="width:'+Math.max(0,Math.min(100,h))+'%"></u></i><b>'+h+'%</b></div><div class="leise">'+ESC(p.alter?t('alter',{n:p.alter|0}):t('alterU'))+'</div>';if(e._h!==x){e._h=x;e.innerHTML=x}}
function trophaee(){var T=root.AT3TROPHAEE,b=el('.gmtro');b.dataset.pid=S.pid;b._h=null;b.innerHTML='';b.classList.add('leer');if(T&&T.einzeln)T.einzeln(b)}
// Volle Daten: Figur und Körper
function person(){var pid=S.pid,nr=++FNR,f=FIG.filter(function(x){return x.pid===pid})[0];if(f)male(f);else ersatz(pid);
 kern().glaDaten({person:pid}).then(function(r){if(nr!==FNR||!OFFEN)return null;if(!r||!r.g||!r.g.appearance)throw new Error('no data');if(M5())M5().daten(BLATT,pid,r.g);else koerper(r.g);root.dispatchEvent(new root.CustomEvent('ludus4:gmperson',{detail:{id:pid,g:r.g,karte:BLATT}}));
  var k=JSON.stringify([r.g.enemyGear,r.g.role,r.g.relic,r.g.appearance,Object.keys(r.g.body||{}).map(function(i){return r.g.body[i].missing?1:0})]);if(f&&f.k===k)return null;var t0=root.performance.now();
  return kampf('mannbild',{g:r.g,hoch:HOCH}).then(function(b){mess.figMs=root.performance.now()-t0;b.pid=pid;b.k=k;FIG=FIG.filter(function(x){if(x.pid===pid){x.bild.close();return false}return true});FIG.push(b);while(FIG.length>MAXFIG)FIG.shift().bild.close();if(nr===FNR&&OFFEN)male(b)})}).catch(warne)}
function kampf(art,w){var s=spiel();return s.lf.anschluss().then(function(A){var k=A.starteKern('',V||s.lf.V);return k.bereit.then(function(){return new Promise(function(ok,no){var nr=++A.nr;A.warte[nr]={ok:ok,nein:no};k.w.postMessage({art:art,nr:nr,wunsch:w})})})})}
function male(b){var c=el('.gmfig');c.width=b.w;c.height=b.h;c.getContext('2d').drawImage(b.bild,0,0);c.dataset.pid=b.pid;c.dataset.fertig=1}
// Bis das große Bild da ist: seine kleine Figur vom Spielfeld, gestreckt
function ersatz(pid){var c=el('.gmfig'),b=root.L4LEUTE&&root.L4LEUTE.bild&&root.L4LEUTE.bild(pid);c.width=116*2;c.height=80*2;c.dataset.pid=pid;delete c.dataset.fertig;if(!b||!b.bild)return;var g=c.getContext('2d'),k=(b.k||1)*2;g.imageSmoothingEnabled=false;g.drawImage(b.bild,8*b.cw,0,b.cw,b.ch,48*2-b.ax*k,74*2-b.ay*k,b.cw*k,b.ch*k)}
function koerper(g){var e=BLATT&&BLATT.querySelector('.gmkoerper');if(!e)return;var p=per(S.pid),h='<p>'+ESC(t(p.ruht?'body.ruht':'body.auf',{n:vor(p)}))+'</p>',L=[];
 Object.keys(g.body||{}).forEach(function(i){var b=g.body[i],w=b.missing?'missing':b.fracture?'fracture':b.internal?'internal':b.bleed>0?'bleed':b.hp<40?'wound':b.chronic>0?'chronic':b.hp<100?'leicht':'';if(w)L.push('<div class="gmz"><span>'+ESC(t('body.teile.'+i))+'</span><b class="'+w+'">'+ESC(t('body.'+w))+'</b></div>')});
 h+=L.length?L.join(''):'<p class="leise">'+ESC(t('body.heil'))+'</p>';if(e._h!==h){e._h=h;e.innerHTML=h}}
function signatur(p){return[p.gv,p.hp,p.ruht,p.klasse,p.u,p.talent].join()+JSON.stringify(p.rue||0)}
function blick(){if(!OFFEN)return;var s=spiel(),G=s&&s.glad;if(!G||G===GL)return;GL=G;var p=per(S.pid);if(!p){var n=nachbar(1);if(n){var alt=el('.gmname').textContent;S.pid=n;neuerMann();melde(t('fort',{n:alt.split(' ')[0]}))}else zu();return}
 zustand();if(M5())M5().blick(BLATT,S.pid);var x=signatur(p),w=G.wk&&G.wk.q?G.wk.q.n:0;if(x!==SIG||w!==blick.w){SIG=x;blick.w=w;person()}ruf('gm:blick')}

// ══════ Undo ══════
function vorher(pid){var p=OFFEN&&per(pid),E=root.L4EINTEILUNG,K=kern();if(!p||!K)return null;return{pid:+pid,name:vor(p),klasse:p.klasse,bereiche:E&&E.befehl(p)||[],platz:K.glaDaten({kammer:{was:'mann',pid:+pid}}).catch(function(){return null})}}
function geaendert(art,v,o){if(!OFFEN||!v)return;var p=per(v.pid);o=o||{};UN={art:art,v:v,zurueck:o.zurueck,alle:o.alle};melde(o.text||t('undo.'+art,{n:v.name,k:t('klasse.'+(p&&p.klasse))}),true,o.alle&&o.alle.text)}
function fuerAlle(){var u=UN;if(!u||!u.alle)return;UN=null;melde(t('undo.alleLaeuft'));u.alle.tu().then(function(r){if(!OFFEN)return;UN={art:u.art,v:u.v,zurueck:r.zurueck};melde(r.text,true)},function(x){warne(x);if(OFFEN)melde(t('undo.zeit'))})}
function melde(text,knopf,alle){var e=el('.gmundo');clearTimeout(UNuhr);e.innerHTML='<span>'+ESC(text)+'</span>'+(alle?'<button type="button" class="knopf" data-gm="alle">'+ESC(alle)+'</button>':'')+(knopf?'<button type="button" class="knopf" data-gm="undo">'+ESC(t('undo.knopf'))+'</button>':'');e.hidden=false;UNuhr=setTimeout(undoWeg,knopf?UNDO_MS:4000)}
function undoWeg(){clearTimeout(UNuhr);UN=null;if(P)el('.gmundo').hidden=true}
function warten(lies,alt){var bis=root.performance.now()+8000;return new Promise(function(ok,no){(function w(){var q=lies();if(q&&q.n>alt)return ok(q);if(root.performance.now()>bis)return no(new Error('timeout'));setTimeout(w,80)})()})}
function angebot(text,tun){if(!OFFEN)return;UN={tun:tun};melde(text,!!tun)}      // GM3
function zuruecknehmen(){if(UN&&UN.tun){var T=UN.tun;UN=null;melde(t('undo.laeuft'));T().then(function(){if(OFFEN)melde(t('undo.fertig'))},function(x){warne(x);if(OFFEN)melde(t('undo.zeit'))});return}
 var u=UN,K=kern(),v=u&&u.v,G=function(k){return function(){var g=spiel().glad;return g&&g[k]||null}},n=function(k){var q=G(k)();return q?q.n|0:0},P1;if(!u||!K)return;UN=null;melde(t('undo.laeuft'));
 if(u.zurueck)P1=u.zurueck();
 else if(u.art==='training'){var a=n('tr');K.befehl('glaTraining',{pid:v.pid,bereiche:v.bereiche});P1=warten(G('tr'),a)}
 else{var b=n('kl');K.befehl('glaKlasse',{pid:v.pid,klasse:v.klasse});P1=warten(G('kl'),b).then(function(q){if(!q.ok)throw new Error(q.grund);return v.platz}).then(function(B){      // seine Stücke zurück; was nicht festgehalten war, gehört danach wieder der Automatik
   var L=B&&B.plaetze?B.plaetze.filter(function(x){return x.hat}):[],w0=G('wk')(),c=w0&&w0.q?w0.q.n|0:0,Z=0;L.forEach(function(x){K.befehl('waffeGib',{id:x.hat.id,pid:v.pid});Z++;if(String(x.hat.marke||'').indexOf('f')<0){K.befehl('waffeFest',{id:x.hat.id,pid:0});Z++}});
   return Z?warten(function(){var g=G('wk')();return g&&g.q},c+Z-1):null})}
 P1.then(function(){if(OFFEN){if(S.pid===v.pid)neuerMann();melde(t('undo.fertig'))}},function(x){warne(x);if(OFFEN)melde(t('undo.zeit'))})}

// ══════ Stil (Rattenpergament) ══════
function stil(){if(D.getElementById('gm2Css'))return;var c=D.createElement('style');c.id='gm2Css';c.textContent=
 'html.gmvoll #ludus4{z-index:45}html.gmvoll :is(#vbMenuKnopf,#vbLudusKnopf){visibility:hidden}'+
 '#gm:not([hidden]){--holz:#2a1a10;--gold:#f0c670;position:fixed;inset:0;z-index:9;display:grid;grid-template:auto auto minmax(0,1fr) auto/minmax(0,1fr);background:var(--papier);color:var(--tinte);font-size:20px;line-height:1.2;outline:0;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);background-clip:content-box;background-color:var(--papier)}'+
 '#gm [hidden]{display:none!important}#gm .gmkopf{grid-area:1/1;display:flex;align-items:center;gap:8px;padding:8px;background:var(--holz);border-bottom:3px solid var(--nacht)}#gm .gmkopf b{flex:1;text-align:center;font-weight:normal;font-size:26px;line-height:1;color:var(--gold)}#gm .gmkopf .knopf{flex:none;min-width:52px;min-height:46px;padding:6px 10px;margin:0}#gm .gmkopf [data-gm=back]{min-width:84px}#gm .gmkopf [data-gm=zu]{margin-left:32px;font-size:26px;line-height:1}'+
 '#gm .gmbuehne{grid-area:2/1;position:relative;height:clamp(190px,31dvh,280px);overflow:hidden;border-bottom:4px solid var(--rand);background:var(--nacht)}#gm .gmraum{position:absolute;inset:0;background:center 40%/cover;image-rendering:pixelated}#gm .gmraum::after{content:"";position:absolute;inset:0;background:linear-gradient(#0e0c0b55,transparent 30%,transparent 62%,#0e0c0b99)}'+
 '#gm .gmfig{position:absolute;height:112%;aspect-ratio:116/80;left:50%;bottom:44px;margin-bottom:-4%;transform:translateX(-41.4%);filter:drop-shadow(0 3px 0 #0e0c0b88);pointer-events:none}'+
 '#gm .gmpf{position:absolute;top:50%;margin:-32px 0 0;width:46px;min-width:46px;height:60px;padding:0;font-size:28px;z-index:2}#gm .gmpf.l{left:6px}#gm .gmpf.r{right:6px}'+
 '#gm .gmname{position:absolute;left:50%;bottom:6px;transform:translateX(-50%);max-width:calc(100% - 16px);box-sizing:border-box;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background:#c9992e;border:3px solid #6b4a10;box-shadow:inset 0 2px 0 #f0d078;padding:3px 12px;font-size:22px}'+
 '#gm .gmtro{position:absolute;right:6px;top:6px;z-index:2;display:flex;align-items:center;gap:4px;min-height:50px;padding:1px 8px 1px 3px;font:inherit;font-size:24px;background:#24140ae6;border:3px solid var(--gold);color:#b9d67a;cursor:pointer}#gm .gmtro.leer{display:none}#gm .gmtro b{font-weight:normal}#gm .gmtro .aus{color:#b8a88a;text-decoration:line-through}#gm .gmtro:has(.aus){border-color:#8a7a5c}#gm .gmtro:has(.aus) i{filter:grayscale(1)}#gm .gmnur{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}'+
 '#gm .gmmitte{grid-area:3/1;position:relative;min-height:0;overflow:hidden}#ludus4 #gm .gmmitte>.l4karte{position:absolute;inset:0;left:0;right:0;bottom:0;width:auto;max-width:none;max-height:none;margin:0;border:0;box-shadow:none;background:none;box-sizing:border-box;padding:10px 12px 16px;overflow:hidden auto;overscroll-behavior:contain;overflow-wrap:anywhere}#gm .gmleib.zu{display:none}'+
 SEITEN.map(function(s){return '#gm[data-seite='+s+'] .gmleib>:not([data-gms='+s+']){display:none!important}'}).join('')+
 '#gm .gmleib>:is(.klw,.trn,.asz,.nak,.ml4g,.td7gl){border:3px solid var(--rand);background:#c6ae7c;padding:8px 10px;margin:0 0 10px}#gm .gmleib .knopf{min-height:46px}#gm .gmleib>.trnauf{background:none}#gm .gmleib>p{margin:0 0 10px}'+
 '#gm[data-seite=man] .gmleib:has(>.gs4g){display:grid;grid-template-columns:minmax(0,42fr) minmax(0,58fr);grid-template-rows:auto auto;gap:4px 12px;align-content:start}#gm[data-seite=man] .gmleib:has(>.gs4g)>*{grid-column:1/-1}#gm[data-seite=man] .gmleib>.gs4g{grid-area:1/1/3/2}#gm[data-seite=man] .gmleib>.gs4g~.gmzustand{grid-area:1/2}#gm[data-seite=man] .gmleib>.gs4g~p{grid-area:2/2}#gm .gs4g{max-width:190px;line-height:0}#gm .gs4g canvas{width:100%;height:auto;border:3px solid var(--rand);box-sizing:border-box;margin:0}#gm .gmzustand div.leise{margin:6px 0}#gm .gmbalken{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px}#gm .gmbalken b{font-weight:normal;margin-left:auto}#gm .gmbalken i{order:3;flex:1 0 100%;height:14px;background:var(--papier2);border:2px solid var(--rand);box-sizing:border-box}#gm .gmbalken u{display:block;height:100%;background:var(--gut)}#gm .gmbalken.weh u{background:var(--blut)}'+
 '#gm .gmz{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:2px dotted var(--tinte2)}#gm .gmz b{font-weight:normal;color:var(--blut)}#gm .gmz .leicht{color:var(--gut)}#gm .bo2k{width:100%;margin:0 0 10px}'+
 '#gm .gmunter>.l4zu,#gm .gmunter [data-as=zurueck]{display:none}'+
 '#gm .gmseiten{grid-area:4/1;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));background:var(--holz);border-top:3px solid var(--nacht)}#gm .gmseiten button{font:inherit;font-size:18px;line-height:1.1;min-height:60px;padding:5px 0;background:none;border:0;border-right:2px solid var(--nacht);color:#c0a274;cursor:pointer;touch-action:manipulation}#gm .gmseiten button:last-child{border-right:0}#gm .gmseiten button[aria-pressed=true]{background:var(--blut);color:var(--knopf-an)}#gm .gmseiten svg{display:block;width:28px;height:28px;margin:0 auto 1px;fill:currentColor}'+
 '#gm .gmundo{grid-area:3/1;align-self:end;z-index:3;display:flex;align-items:center;gap:10px;margin:0 8px 8px;padding:8px 10px;background:var(--tinte);color:var(--knopf-an);border:3px solid var(--gold)}#gm .gmundo{flex-wrap:wrap}#gm .gmundo span{flex:1 1 150px}#gm .gmundo .knopf{flex:none;min-height:46px;margin:0}#gm button:focus-visible{outline:3px solid var(--gold);outline-offset:-3px}'+
 // quer am Handy: Bühne links, Seiten als Leiste rechts
 '@media (orientation:landscape) and (max-height:559px){#gm:not([hidden]){grid-template:auto minmax(0,1fr)/minmax(0,42%) minmax(0,1fr) 84px}#gm .gmkopf{grid-area:1/1/2/4;padding:4px 8px}#gm .gmbuehne{grid-area:2/1;height:auto;border-bottom:0;border-right:4px solid var(--rand)}#gm .gmfig{height:100%}#gm .gmmitte{grid-area:2/2}#gm .gmseiten{grid-area:2/3;grid-template:repeat(5,minmax(0,1fr))/1fr;border-top:0;border-left:3px solid var(--nacht)}#gm .gmseiten button{min-height:44px;padding:2px 0;border-right:0;border-bottom:2px solid var(--nacht);font-size:16px}#gm .gmseiten svg{width:24px;height:24px;margin-bottom:0}#gm .gmundo{grid-area:2/2}}'+
 // PC und Tafel: Blatt rechts, das Spielfeld bleibt zu sehen
 '@media (min-width:900px) and (min-height:560px){#gm:not([hidden]){inset:8px 8px 8px auto;width:460px;border:3px solid var(--rand);box-shadow:0 0 0 3px var(--nacht);padding:0}#gm .gmbuehne{height:clamp(220px,34vh,310px)}}';D.head.appendChild(c)}

root.AT3MANN={bereit:BEREIT,auf:auf,zu:zu,zurueck:zurueck,offen:function(){return OFFEN},vonListe:function(){return !OFFEN||!!HEIM},unter:unter,geh:function(w){if(OFFEN)geh(w)},t:t,kampf:kampf,melde:function(s){if(OFFEN)melde(s)},vorher:vorher,geaendert:geaendert,angebot:angebot,gear:gear,SEITE_VON:SEITE_VON,mess:mess,ruhe:ruhe,texte:function(){return TX},lage:function(){return{pid:S.pid,seite:S.seite,unter:S.unter,gear:S.gear||'',weg:WEG.length,reihe:reihe(),undo:!!UN}}};
})(typeof self!=='undefined'?self:this);
