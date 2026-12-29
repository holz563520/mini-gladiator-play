// WAS DIE DATEI TUT: Das Hunderennen im Spiel (HUNDERENNEN_FAHRPLAN.md, Schritt HR7; self.L4RENNTURNIER): Zettel am Spielfeld (am Start, Ergebnis, daheim), Vorstellung des Felds mit Easy oder All out, Zusehen, Tafel mit Vorläufen und Finale, Zeile im Tagesbericht.
// Gerechnet und gebucht wird nur im Weltkern (rennturnier.js, HR2). Reihenfolge, damit Bild und Ergebnis immer dasselbe Rennen sind:
//  1. offen() liefert Feld und Seed, das Feld wird gemerkt (G.F). 2. „Let them run“ schickt hrLauf: Der Lauf ist gebucht, bevor ein Hund losläuft. 3. Die Ansicht rechnet mit Seed, Frische und Tempo aus der Buchung und vergleicht jede
//  Zeit und jeden Platz mit ihr (L4RENNEN.gleich). Stimmt etwas nicht, gibt es kein Bild, nur die Tafel. Abbrechen, Drehen und × ändern darum nie etwas.
//  4. Neu geladen: Ist die Buchung im Spielstand, steht das Ergebnis da und der Lauf lässt sich noch einmal ansehen. Fehlt sie (älterer Spielstand), wird derselbe Lauf mit derselben Wahl (G.T) noch einmal gebucht, bevor man etwas anderes wählen kann.
// Zettel (nicht im Weg, kein Fenster): am Start Watch · Only the final (bei mehreren Runden) · Just the result; × macht ihn zur kleinen Marke. Wer nichts tut, dessen Hund läuft um 20 Uhr mit Quintus' Vorgabe, danach steht das Ergebnis auf dem Zettel.
//  Er versteckt sich, solange ein anderes Fenster offen ist (wie der Tagesbericht, ludus/bericht.js).
// Uhr: Vorstellung, Rennen und Tafel halten sie an (AT3SPIEL.uhrHalt), nur zum Buchen und für die Läufe der anderen geht sie weiter; eine selbst gewählte Pause kommt danach zurück.
// Merkzettel localStorage at3hr7 = {q, m: ''|'alle'|'finale'|'ergebnis', F: {Lauf: Feld zum Ansehen}, T: {Lauf: gewähltes Tempo}, ort, zu, ab, mg, heim} für genau ein Turnier, rund 6 KB. Fehlt er, geht alles außer dem zweiten Ansehen.
// Schnittstelle: meld(stand) · zettel(stand, G) → welcher Zettel (reine Rechnung, Node) · bericht(feld, tag) → Zeile für ludus/bericht.js · offen() · probe(kern) für Tests. Texte sprache/rennturnier-en.json, dazu rennhunde-en.json (Vorstellung, Bilanz, Quintus).
// HR9: vor dem ersten Lauf steht auf dem Zettel ein ruhiger Knopf zum Stand von Lucky Septimus (rennen/wettstand.js, Texte rennwette-en.json); wie die Wette ausging, steht als eine Zeile auf der Tafel. Kein Hinweis, wenn man es lässt.
// Kosten: ohne Turnier nichts; Zettel und Tafel malen acht Bilder je Sekunde ein kleines Bild. Notausschalter ?hr7=0, ?hr=0 (dann läuft alles wie vorher von selbst). ?hr4=0: nur Ergebnisse. Zahlen sind Vorschläge (Regel 11).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,D=root.document,Q=root.location&&root.location.search||'',AUS=/[?&]hr7?=0(?![0-9])/.test(Q),TAG=12000,HR4AUS=/[?&]hr4=0(?![0-9])/.test(Q);
var SRC=D&&D.currentScript&&D.currentScript.src||'',V=(SRC.match(/[?&]v=([^&#]+)/)||[])[1]||'',VV=V?'?v='+V:'',AT3=SRC.replace(/rennen\/[^/]*([?#].*)?$/,'');
var TX=null,TF=null,TW=null,WO=null,S=null,G=leer(''),PROBE=null,O=null,VO=null,SENDET=null,WARTET=[],HALT=false,EIGEN=false,TIPP=false,BILD={},UHR=0,TAKT=0,NICHT='',LAEUFT=false,NAMEN=null;
var JACK=['#c8302a','#2f7fc0','#efe9da','#2a2a2a','#e2781e','#7a3f8a','#2e8a3e','#e6c23a'];

// ══════ Rechnung (auch Node) ══════
function leer(q){return{q:q,m:'',F:{},T:{},ort:null,zu:-1,ab:0,mg:0,heim:0}}
function lauf(S){return S&&S.lauf||null}
// Das Turnier, um das es geht: das laufende, sonst das letzte
function turnier(S,G){var l=lauf(S);if(l)return l;var z=S&&S.letzt;return z&&z.q===G.q?z:null}
function eigene(l,n){return l&&l.tafel?l.tafel.filter(function(x){return(n==null||x.n===n)&&x.bahnen.some(function(b){return b.eigen})}):[]}
function runden(form){return form==='gross'?3:form==='tag'?2:1}
// Läuft der offene Lauf ohne Frage? „Just the result“ immer, „Only the final“ bis zum Finale; schon einmal gestartet: mit derselben Wahl
function selbst(o,G){return !!o&&(G.T[o.n]!=null||G.m==='ergebnis'||G.m==='finale'&&!!o.frage)}
function vorbei(l){return !l||l.st==='heim'}      // erst mit dem Heimweg steht fest, wann sie daheim sind
function morgen(S){var l=lauf(S);return !!l&&l.st==='da'&&!l.fertig&&l.form==='gross'&&l.runde===2&&!S.offen}
// Heute kommt nichts mehr von selbst: fertig, ein Lauf wartet auf eine Antwort, oder das Finale ist erst morgen
function ruht(S,G){var l=lauf(S);return vorbei(l)||morgen(S)||!!S.offen&&!selbst(S.offen,G)}
// Welcher Zettel hängt? wahl (erste Frage) · naechster · rechnet · morgen · ergebnis · heim · ''
function zettel(S,G){var l=lauf(S);
 if(l&&l.q===G.q){if(vorbei(l))return eigene(l).length?(G.ab?'':'ergebnis'):'';if(l.st!=='da')return'';
  if(S.offen&&!selbst(S.offen,G))return G.m||eigene(l).length?'naechster':'wahl';
  if(morgen(S))return G.mg?'':'morgen';return G.m==='ergebnis'||S.offen?'rechnet':''}
 var z=S&&S.letzt;return z&&!l&&z.q===G.q&&!z.aus&&!G.heim&&eigene(z).length?'heim':''}
function gebucht(l,n){return l&&l.tafel?l.tafel.filter(function(x){return x.n===n})[0]||null:null}
function soll(b){return{t:b.bahnen.map(function(x){return x.zeit}),p:b.bahnen.map(function(x){return x.platz})}}
// Feld zum Ansehen: Werte von vor dem Lauf, Frische und Tempo aus der Buchung
function feldAus(f,b){return f.feld.map(function(h,i){var x={};for(var k in h)x[k]=h[k];x.hp=b.bahnen[i].hp;x.tempo=b.bahnen[i].tempo;return x})}
function passt(f,b){return !!f&&!!b&&f.seed===b.seed&&f.feld.length===b.bahnen.length&&f.feld.every(function(h,i){return h.id===b.bahnen[i].id})}
// Klima des Orts für die Bühne: Schnee und Wüste zuerst, dann große Stadt, Küste, sonst Dorf
function klima(r){if(!r)return'';var z=r.zonen&&r.zonen[0]&&r.zonen[0][0];return z>=1&&z<=3?'schnee':z===9?'wueste':r.g>=4?'':r.kueste?'kueste':'dorf'}
var RECHNUNG={leer:leer,zettel:zettel,selbst:selbst,ruht:ruht,morgen:morgen,passt:passt,feldAus:feldAus,soll:soll,klima:klima,gebucht:gebucht};

// ══════ Texte ══════
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fuell(s,w){return String(s).replace(/\{(\w+)\}/g,function(m,k){return w&&w[k]!=null?w[k]:m})}
function t(k,w,n){var v=TX&&TX[k];if(v==null)return k;if(Array.isArray(v))v=v[(n>>>0)%v.length];return fuell(v,w)}
function platz(p){return TX.platz[p-1]||p}
function und(L){return L.length<2?L.join(''):L.slice(0,-1).join(', ')+' '+t('und')+' '+L[L.length-1]}
function rundeName(form,r,l){return form==='einzel'?t('runde.einzel'):r===runden(form)-1?t('runde.finale'):t(r===1?'runde.halb':'runde.vor',{n:l+1})}
function zahl(q){var h=0;for(var i=0;i<q.length;i++)h=h*31+q.charCodeAt(i)>>>0;return h}
// Ein Satz je eigenem Hund: wie weit er gekommen ist
function weit(T,id){var L=(T.tafel||[]).filter(function(x){return x.bahnen.some(function(b){return b.id===id&&b.eigen})}),x=L[L.length-1];if(!x)return null;var b=x.bahnen.filter(function(b){return b.id===id})[0],e=x.runde===runden(T.form)-1;
 var klar=e||T.fertig||T.st!=='da'||(T.tafel||[]).some(function(y){return y.runde>=x.runde&&(y.runde>x.runde||y.bahnen.some(function(b){return b.weiter}))});return{r:x.runde,l:x.lauf,p:b.platz,w:b.weiter,ende:e,klar:klar}}
function satz(T,id,name){var w=weit(T,id);if(!w)return'';var o={name:name,pl:platz(w.p),runde:rundeName(T.form,w.r,w.l).toLowerCase()};return w.ende?t(w.p===1?'satz.sieg':T.form==='einzel'?'satz.rennen':'satz.finale',o):t(!w.klar?'satz.warte':w.w?'satz.weiter':'satz.raus',o)}
// Tagesbericht (R.hr aus ludus/bericht.js): {a: Rennart, g: Gold, d: [[Name, 0 Vorlauf | 1 Halbfinale | 3 letzte Runde | 9 daheim, Platz, weiter]]} → Überschrift und eine Zeile
function bericht(o,tag){if(AUS||!TX||!o)return'';var n=Math.imul(tag+1,7)>>>0,heim=o.d[0][1]===9,s;if(heim)s=t(o.g?'b.heim':'b.heim0',{namen:und(o.d.map(function(e){return e[0]})),g:o.g},n);
 else s=o.d.map(function(e){return t(e[1]===3?(e[2]===1?'b.sieg':'b.ende'):e[3]?'b.weiter':'b.raus',{name:e[0],pl:platz(e[2]),rennen:t('art.'+o.a),runde:t(e[1]===1?'b.halb':'b.vor')},n)}).join(' ');
 return'<h4>'+esc(t('b.titel'))+'</h4><p class="lb2z">'+esc(s)+'</p>'}

if(NODE){module.exports=Object.assign(RECHNUNG,{texte:function(x){TX=x},bericht:bericht,satz:satz});return}

// ══════ Kern, Merkzettel, Uhr ══════
function kern(){if(PROBE)return PROBE;var A=root.AT3SPIEL,k=A&&A.kern&&A.kern();return k&&k.hunderennen?k:null}
function merke(){try{root.localStorage.setItem('at3hr7',JSON.stringify(G))}catch(e){}}
function hole(q){try{var g=JSON.parse(root.localStorage.getItem('at3hr7')||'null');if(g&&g.q===q&&g.F&&g.T)return Object.assign(leer(q),g)}catch(e){}return leer(q)}
function ruhig(){return !!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches)}
function tick(){var k=kern(),z=k&&k.zustand;return z&&z.tick||0}
function tageszeit(){var h=tick()%TAG/TAG*24;return h>=19.5||h<5?'nacht':h>=17?'abend':'tag'}
function schlafe(ms){return new Promise(function(ok){root.setTimeout(ok,ms)})}
function tempo(){var k=kern();return k&&k.zustand&&k.zustand.tempo||0}
function bisTempo(an,ms){var n=0;return(function w(){return !!tempo()===an||n++>ms/50?Promise.resolve():schlafe(50).then(w)})()}
function halt(an){if(an===HALT)return;HALT=an;var A=root.AT3SPIEL;if(A&&A.uhrHalt)A.uhrHalt(an)}
// Uhr geht, bis fn(S) stimmt, dann steht sie wieder. Hatte der Spieler selbst angehalten, läuft sie nur so lange
function weiterBis(fn){if(fn(S))return Promise.resolve(true);var fertig=false;LAEUFT=true;halt(false);
 return new Promise(function(ok){var w={fn:fn,ok:function(){fertig=true;ok(true)}};WARTET.push(w);var n=0;(function frag(){if(fertig)return;var k=kern();if(n===1&&k&&!tempo()){EIGEN=true;k.befehl('tempo',1)}if(n++>60){WARTET=WARTET.filter(function(x){return x!==w});fertig=true;ok(false);return}
   if(k)Promise.resolve(k.hunderennen()).then(meld,function(){});root.setTimeout(frag,500)})()}).then(function(r){return(EIGEN?Promise.resolve(EIGEN=false,kern()&&kern().befehl('tempo',0)).then(function(){return bisTempo(false,1500)}):bisTempo(true,1500)).then(function(){LAEUFT=false;if(O||VO||WO)halt(true);return r})})}

// ══════ Meldungen des Weltkerns ══════
function meld(d){if(AUS||!TX)return;S=d||null;var l=lauf(S),z=S&&S.letzt;
 if(l&&G.q!==l.q){G=hole(l.q);SENDET=null;NICHT=''}else if(!l&&z&&G.q!==z.q){var g=hole(z.q);G=g;if(!Object.keys(g.F).length&&!g.m&&!g.ab)G.heim=1}      // ein altes Turnier von vor dieser Fassung meldet sich nicht nach
 if(l){ortHolen(l);if(SENDET!=null&&gebucht(l,SENDET))SENDET=null;
  var o=S.offen;if(o&&o.q===l.q){var f=G.F[o.n];if(!f||!VO){G.F[o.n]={feld:o.feld.map(function(h){return{id:h.id,name:h.name,rasse:h.rasse,seed:h.seed,besitzer:h.besitzer,eigen:h.eigen,werte:h.werte,macke:h.macke,hp:h.hp,tempo:h.tempo}}),art:o.art,seed:o.seed,e:o.eigene,r:o.runde,l:o.lauf,rat:o.rat,frage:o.frage,z:f&&f.z||tageszeit()};merke()}
   if(SENDET==null&&selbst(o,G))sende(o.n,G.T[o.n]||o.rat)}}
 WARTET=WARTET.filter(function(w){if(!w.fn(S))return true;w.ok();return false});
 if(O)tafelMalen();zettelMalen()}
function sende(n,te){var k=kern(),q=G.q;SENDET=n;k.befehl('hrLauf',{q:q,n:n,tempo:te.slice()});root.setTimeout(function(){if(SENDET===n&&G.q===q){SENDET=null;Promise.resolve(k.hunderennen()).then(meld,function(){})}},5000)}
function ortHolen(l){if(G.ort&&G.ort.k===l.k)return;var N=S.naechster,A=root.AT3SPIEL;G.ort={k:l.k,name:N&&N.tag===l.tag&&N.arena||'',klima:''};var g=G;
 try{var K=A&&A.karte&&A.karte();if(K&&K.frage)K.frage('stadt',{k:l.k}).then(function(a){var r=a&&a.ort;if(r){g.ort.klima=klima(r);if(!g.ort.name)g.ort.name=r.name||'';if(G===g)merke()}},function(){})}catch(e){}}

// ══════ Wette bei Lucky Septimus (HR9) ══════
function wetten(){var l=lauf(S);if(WO||!l||!TW||!S.wett&&!l.wette)return;halt(true);WO=1;zettelMalen();var s=root.L4WETTSTAND?Promise.resolve():new Promise(function(ok,no){var e=D.createElement('script');e.src=AT3+'rennen/wettstand.js'+VV;e.onload=ok;e.onerror=no;D.head.appendChild(e)});
 s.then(function(){hunde();return root.L4WETTSTAND.auf({wett:S.wett,T:l,texte:TW,und:t('und'),art:l.art,seed:zahl(G.q),ort:ortFuer({z:tageszeit()}),grund:grund,hund:function(g,x,y,n){var T=turnier(S,G);if(!T)return;g.setTransform(2,0,0,2,0,0);T.hunde.map(function(h){return BILD[h.id]}).filter(function(b){return b&&b.w}).slice(0,2).forEach(function(b,i){schatten(g,x-i*58,y,b.w*.36);hundBild(g,b,x-i*58,y,false,n+i*3)});g.setTransform(1,0,0,1,0,0)},
  setze:function(gold){var n0=S.meld&&S.meld.n;kern().befehl('hrWette',{q:G.q,gold:gold});var fn=function(S){var T=turnier(S,G);return !!(T&&T.wette)||!!(S&&S.meld&&S.meld.n!==n0)};return weiterBis(fn).then(function(){var T=lauf(S);if(T&&T.wette)root.L4WETTSTAND.neu(null,T);return !!(T&&T.wette)})}})}).catch(function(e){if(root.console)console.warn('HR9:',e&&e.message||e)}).then(function(){WO=null;halt(false);zettelMalen()})}
function wettZeile(T){var w=T&&T.wette,f=function(k,o){return String(TW[k]).replace(/\{(\w)\}/g,function(m,a){return o[a]})};if(!w||!TW)return'';if(w.aus!=null)return w.aus?f(T.sieg?'zeile.sieg':'zeile.zurueck',{a:w.aus,g:w.gold}):f('zeile.weg',{g:w.gold});if(!T.fertig)return'';return T.hunde.some(function(h){return h.platz===1})?f('zeile.sieg0',{a:Math.round(w.gold*w.quote)}):f('zeile.weg',{g:w.gold})}

// ══════ Zettel am Spielfeld ══════
function belegt(){var K=root.AT3VB&&root.AT3VB.karten,U=root.L4U,T=root.L4TUT;try{return !!(O||VO||WO||D.getElementById('hr4')||D.getElementById('hr8')||K&&K.offen&&K.offen().length||U&&U.offen&&U.offen()||T&&T.laeuft&&T.laeuft()||D.querySelector('#ludus4 .l4rahmen > .l4karte:not([hidden])'))}catch(e){return false}}
var ZEIGT='';
function zettelMalen(){if(!TX)return;var art=zettel(S,G),e=D.getElementById('hr7z'),T=turnier(S,G);
 if(art==='ergebnis'&&TIPP&&!belegt()){TIPP=false;tafel();return}
 if(art==='morgen')TIPP=false;
 if(!art||belegt()){if(e)e.hidden=true;return}
 var klein=(art==='wahl'||art==='naechster')&&G.zu===S.offen.n,of=S&&S.offen,ich=(T.hunde||[]).filter(function(h){if(h.raus||h.da===0)return false;var w=art==='morgen'?weit(T,h.id):null;return art==='morgen'?!!(w&&w.w):art==='naechster'?of.eigene.some(function(i){return of.feld[i].id===h.id}):true});if(!ich.length)ich=T.hunde;var namen=und(ich.map(function(h){return h.name})),MZ=ich.length>1,ist=t(MZ?'sind':'ist'),k=art+'|'+G.q+'|'+(S.offen?S.offen.n:'')+'|'+klein+'|'+(T.gold|0)+'|'+(S.wett?1:T.wette?2:0);if(e&&ZEIGT===k){e.hidden=false;return}ZEIGT=k;
 if(!e){stil();e=D.createElement('div');e.id='hr7z';e.setAttribute('role','status');D.body.appendChild(e);e.addEventListener('click',zettelTipp)}e.hidden=false;e.className=klein?'klein':'';
 if(klein){e.innerHTML='<button type="button" class="mk" data-tu="auf" aria-label="'+esc(t('z.auf',{name:namen}))+'"><canvas width="64" height="46"></canvas></button>';hunde();return}
 var o=S&&S.offen,s1,s2='',kn='',R=runden(T.form),n=zahl(G.q);
 if(art==='wahl'){s1=t('z.da',{name:namen,hat:t(MZ?'haben':'hat'),ort:G.ort&&G.ort.name||t('ort')});s2=t(MZ?'z.warten2':'z.warten');kn=(HR4AUS?'':b('ansehen',t(R>1?'k.alle':'k.sehen'),1)+(R>1?b('finale',t('k.finale')):''))+b('ergebnis',t('k.ergebnis'));if(TW&&(S.wett||T.wette))kn+='</div><div class="kn">'+b('wetten',TW[T.wette?'schein':'stand'])}
 else if(art==='naechster'){s1=t(o.frage?'z.weiter':'z.finale',{name:namen,ist:ist,runde:rundeName(T.form,o.runde,o.lauf)});s2=t(MZ?'z.warten2':'z.warten');kn=(HR4AUS?'':b('ansehen',t('k.sehen'),1))+b('ergebnis',t('k.ergebnis'))}
 else if(art==='rechnet')s1=t('z.rechnet',null,n);
 else if(art==='morgen'){s1=t('z.morgen',{name:namen,ist:ist});s2=t('z.morgen2',null,n);root.setTimeout(function(){if(G.q===T.q&&!G.mg){G.mg=1;merke();zettelMalen()}},9000)}
 else if(art==='ergebnis'){s1=T.hunde.map(function(h){return satz(T,h.id,h.name)}).filter(Boolean).join(' ');s2=T.gold?t('z.gold',{g:T.gold}):t('z.kein',null,n);kn=b('tafel',t('k.tafel'),1)}
 else{s1=t(T.gold?'z.heim':'z.heim0',{name:namen,ist:ist,g:T.gold});s2=t(T.sieg?'z.heimSieg':'z.heim2',null,n);if(!G.ab)kn=b('tafel',t('k.tafel'),1);root.setTimeout(function(){if(G.q===T.q&&!G.heim){G.heim=1;merke();zettelMalen()}},14000)}
 e.innerHTML='<div class="ob"><canvas width="132" height="74" aria-hidden="true"></canvas><div class="tx"><b>'+esc(t('art.'+T.art))+'</b><p>'+esc(s1)+'</p>'+(s2?'<small>'+esc(s2)+'</small>':'')+'</div>'+(art==='rechnet'?'':'<button type="button" class="x" data-tu="weg" aria-label="'+esc(t('k.weg'))+'">×</button>')+'</div>'+(kn?'<div class="kn">'+kn+'</div>':'');hunde()}
function b(tu,s,rot){return'<button type="button" class="k'+(rot?' rot':'')+'" data-tu="'+tu+'">'+esc(s)+'</button>'}
function zettelTipp(ev){var x=ev.target.closest('[data-tu]'),tu=x&&x.getAttribute('data-tu'),art=zettel(S,G);if(!tu)return;
 if(tu==='weg'){if(art==='wahl'||art==='naechster')G.zu=S.offen.n;else if(art==='morgen')G.mg=1;else if(art==='heim')G.heim=1;else G.ab=1;merke();zettelMalen()}
 else if(tu==='auf'){G.zu=-1;merke();zettelMalen()}
 else if(tu==='tafel')tafel();
 else if(tu==='wetten')wetten();
 else if(tu==='ergebnis'){G.m='ergebnis';TIPP=true;merke();meld(S)}
 else if(tu==='finale'){G.m='finale';merke();tafel()}
 else if(tu==='ansehen'&&S.offen)vorstellung(S.offen.n)}

// Bilder der eigenen Hunde (der Zeichner aus 1.0 im Hintergrundkern), einmal je Hund
function lader(){return root.L4RENNEN?Promise.resolve():new Promise(function(ok,no){var s=D.createElement('script');s.src=AT3+'rennen/ansicht.js'+VV;s.onload=ok;s.onerror=no;D.head.appendChild(s)})}
function hunde(){var T=turnier(S,G);if(!T)return;T.hunde.forEach(function(h,i){var r=h.rasse?h:hundAus(h.id);if(!r||BILD[h.id])return;BILD[h.id]=1;lader().then(function(){return root.L4RENNEN.hundebild({rasse:r.rasse,seed:r.seed,name:h.name},r.bahn!=null?r.bahn:1)}).then(function(B){BILD[h.id]=B;takt()},function(){delete BILD[h.id]})});if(!TAKT)TAKT=root.setInterval(takt,125);takt()}
function hundAus(id){for(var n in G.F){var F=G.F[n].feld,i=F.findIndex(function(h){return h.id===id});if(i>=0)return{rasse:F[i].rasse,seed:F[i].seed,bahn:i}}return null}
function hundBild(g,B,x,y,laeuft,n,mal){var f=laeuft?B.trab[0]+n%B.trab[1]:B.steh[0]+(n>>1)%B.steh[1];mal=mal||1;g.drawImage(B.bild,(f%6)*B.w,Math.floor(f/6)*B.h,B.w,B.h,Math.round(x-B.ax*mal),Math.round(y-B.ay*mal),B.w*mal,B.h*mal)}
var TN=0;
function takt(){var z=D.getElementById('hr7z'),sicht=z&&!z.hidden;if(!sicht&&!O){if(!z||z.hidden){root.clearInterval(TAKT);TAKT=0}return}if(D.hidden)return;if(!ruhig())TN++;var T=turnier(S,G);if(!T)return;
 if(sicht){var c=z.querySelector('canvas'),g=c&&c.getContext('2d');if(g){g.imageSmoothingEnabled=false;zettelBild(g,c.width,c.height,T)}}
 if(O&&O.buehne)buehne(O.buehne,T)}
function R(g,f,x,y,w,h){g.fillStyle=f;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function hash(n){var x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
// Bretterwand, Seil mit Wimpeln und Sand: gleiches Raster wie die Rennansicht, einmal gemalt
var GRUND={};
function grund(w,h){var k=w+'x'+h;if(GRUND[k])return GRUND[k];var c=D.createElement('canvas'),g=c.getContext('2d'),i,j,y,x,H=['#8a6238','#7c5731','#94693d','#735029'];c.width=w;c.height=h;var bo=h-Math.max(16,Math.round(h*.27));
 for(y=0,i=0;y<bo;y+=11,i++){R(g,H[i%4],0,y,w,11);R(g,'#4a3018',0,y+10,w,1);R(g,'#a97c4c',0,y,w,1);for(j=0;j<w/9;j++){x=hash(i*31+j*7)*w;R(g,hash(j+i)<.5?'#6a4826':'#9d7345',x,y+2+hash(j*3+i)*7,4+hash(j)*12,1)}for(x=(i%2)*46-20;x<w;x+=92){R(g,'#4a3018',x,y,1,10);R(g,'#c9b28a',x+3,y+4,1,1);R(g,'#2a1a0c',x+3,y+5,1,1)}}
 for(i=0;i<4;i++){x=w*hash(i*5+2);y=4+hash(i)*(bo-20);R(g,'#5a3b1f',x,y,5,3);R(g,'#3c2612',x+1,y+1,3,1)}
 R(g,'#24140a',0,bo-1,w,1);R(g,'#d6b67b',0,bo,w,h-bo);for(i=0;i<w*.9;i++){x=hash(i*3)*w;y=bo+hash(i*7+1)*(h-bo);R(g,['#e3c68e','#b8935c','#c9a56c','#a5814f'][i%4],x,y,2+hash(i)*4,1)}R(g,'rgba(60,36,14,.35)',0,bo,w,3);for(i=0;i<5;i++){x=hash(i*17+3)*w;R(g,'#9a7646',x,h-7-hash(i)*5,4,2);R(g,'#9a7646',x+6,h-9-hash(i)*5,3,2)}
 GRUND[k]=c;return c}
function wimpel(g,w,y,n){for(var x=-8,i=0;x<w;x++){var d=Math.round(Math.sin((x+8)%60/60*Math.PI)*4);R(g,'#24140a',x,y+d-1,1,4);R(g,(x+n)%5?'#e3c07a':'#8f6a36',x,y+d,1,2)}for(x=4;x<w;x+=20,i++){d=Math.round(Math.sin((x+8)%60/60*Math.PI)*4)+y+2;var s=n>=0&&(n+i)%4<2?1:0;R(g,'#24140a',x-1,d,11,3);R(g,'#24140a',x+1+s,d+3,7,3);R(g,'#24140a',x+3+s,d+6,4,3);R(g,JACK[i%8],x,d,9,2);R(g,JACK[i%8],x+2+s,d+2,5,3);R(g,JACK[i%8],x+4+s,d+5,2,2);R(g,'rgba(255,255,255,.35)',x,d,9,1)}}
function schatten(g,x,y,b){R(g,'rgba(40,24,10,.32)',x-b,y-2,2*b,3);R(g,'rgba(40,24,10,.32)',x-b+4,y-3,2*b-8,5)}
function laterne(g,x,y,n){var f=n%5;R(g,'#24140a',x-5,y,11,15);R(g,'#6d5a48',x-4,y+1,9,2);R(g,'#7a4a12',x-3,y+4,7,8);R(g,'#f0a53a',x-2,y+5+(f===1?1:0),5,7-(f===1?1:0));R(g,'#ffe9a0',x-1+(f===3?1:0),y+7,2,4);R(g,'#24140a',x-1,y-4,3,4)}
function zettelBild(g,w,h,T){var art=zettel(S,G),B=T.hunde.map(function(x){return BILD[x.id]}).filter(function(x){return x&&x.w});g.clearRect(0,0,w,h);g.drawImage(grund(w,h),0,0);if(w>70)wimpel(g,w,8,ruhig()?-1:TN>>1);
 B.slice(0,2).forEach(function(b,i){var m=w<70?.6:1,x=w/2+(B.length>1?(i?w*.22:-w*.2):0),y=h-(w<70?5:9)+(i?2:0);if(w>70)schatten(g,x,y,b.w*.36);g.imageSmoothingEnabled=false;hundBild(g,b,x,y,art==='heim'&&!ruhig(),TN+i*2,m)});
 if(T.gold&&w>70&&art!=='wahl'){beutel(g,14,h-6)}}
function beutel(g,x,y){R(g,'#24140a',x-8,y-12,17,13);R(g,'#24140a',x-4,y-17,9,6);R(g,'#8f6a36',x-7,y-11,15,11);R(g,'#b98a4c',x-7,y-11,6,8);R(g,'#6b4a2c',x+4,y-8,4,8);R(g,'#c22a30',x-3,y-13,7,2);R(g,'#b98a4c',x-3,y-16,7,3);R(g,'#4a3408',x+8,y-3,6,4);R(g,'#f0cc5a',x+9,y-2,4,2);R(g,'#f0cc5a',x-11,y-1,4,2)}

// ══════ Vorstellung des Felds: unter der lebenden Bühne der Rennansicht ══════
function ortFuer(f){return{name:G.ort&&G.ort.name||'',klima:G.ort&&G.ort.klima||'',zeit:f.z||'tag'}}
function vorstellung(n){var f=G.F[n],l=lauf(S);if(!f||!l||VO)return;TIPP=false;tafelZu(1);halt(true);VO={n:n,f:f,te:f.rat.slice(),bei:-1};zettelMalen();
 var v=VO;Promise.all([lader(),bilanz()]).then(function(){return root.L4RENNEN.zeige({feld:f.feld,art:f.art,seed:f.seed,ort:ortFuer(f),eigene:f.e,runde:l.form==='einzel'?'':rundeName(l.form,f.r,f.l),titel:t('art.'+f.art),
   vor:function(el,a){v.el=el;v.a=a;stil();vorMalen();el.addEventListener('click',vorTipp);reihum(v)}})}).then(function(r){ende(v);if(r&&r.vorher&&!v.fort){halt(false);zettelMalen()}else tafel()},function(e){if(root.console)console.warn('HR7:',e&&e.message||e);ende(v);NICHT=t('kaputt');halt(false);if(selbst(S&&S.offen,G))meld(S);tafel()})}
function ende(v){if(v.uhr)root.clearTimeout(v.uhr);if(VO===v)VO=null}
// Bilanz gegen die Rivalen steht nur im Spielstand (z.hrt.bil, rennfeld.js): einmal je Vorstellung holen
var BIL={};
function bilanz(){var k=kern();if(!k||!k.stand)return Promise.resolve();return Promise.race([Promise.resolve(k.stand({})).then(function(a){var d=a&&(a.daten||a.stand||a);BIL=d&&d.hrt&&d.hrt.bil||{}}).catch(function(){}),schlafe(1500)])}
function rivale(h){var e=BIL[String(h.id).slice(2)]||BIL[h.id];return Array.isArray(e)&&e[0]+e[1]>0?e:null}
function vorSatz(v,i){var h=v.f.feld[i],id=String(h.id),w={lane:i+1,name:h.name,owner:h.besitzer},r=rivale(h),s;if(h.eigen)return t('v.eigen',w,v.f.seed+i);
 if(r&&TF){w.a=r[0];w.b=r[1];var L=TF.ansager.rivale[r[0]>r[1]?'vor':r[0]<r[1]?'hinter':'gleich'];return fuell(L[(v.f.seed+i)%L.length],w)}
 if(id.slice(0,2)==='f:'&&TF&&TF.ansager.vor[id.slice(2)])return fuell(TF.ansager.vor[id.slice(2)],w);return t('v.fremd',w,v.f.seed+i*3)}
function rat(v,i){var h=v.f.feld[i],r=v.f.rat[v.f.e.indexOf(i)],s=v.f.seed+i;if(!v.f.frage){var g=v.f.feld.filter(function(x){return String(x.id).slice(0,2)==='f:'}),x=g[s%Math.max(1,g.length)],q=x&&TF&&TF.quintus.tipp[String(x.id).slice(2)];return q||t('q.finale',null,s)}return t(r?'q.allout':'q.easy',{name:h.name},s)}
function nummer(i){return'<span class="nr" style="background:'+JACK[i]+';color:'+(i===2||i===7?'#1a1a1a':'#fff')+'">'+(i+1)+'</span>'}
function vorMalen(){var v=VO,f=v.f,l=lauf(S),h='<div class="sa" aria-live="polite"><p></p></div><div class="li">'+f.feld.map(function(x,i){return'<button type="button" class="hu'+(x.eigen?' ich':'')+'" data-hu="'+i+'">'+nummer(i)+'<span>'+esc(x.name)+'</span></button>'}).join('')+'</div>';
 f.e.forEach(function(i,j){var x=f.feld[i];h+='<div class="wa">'+(f.frage?'<div class="wh"><b>'+esc(x.name)+'</b><span>'+esc(t('v.frisch',{n:x.hp}))+'</span></div><div class="ww"><button type="button" class="k'+(v.te[j]?'':' an')+'" data-te="'+j+',0" aria-pressed="'+!v.te[j]+'">'+esc(t('v.easy'))+'<small>'+esc(t('v.easy2'))+'</small></button><button type="button" class="k'+(v.te[j]?' an':'')+'" data-te="'+j+',1" aria-pressed="'+!!v.te[j]+'">'+esc(t('v.allout'))+'<small>'+esc(t('v.allout2'))+'</small></button></div>':j?'':'<div class="wh"><b>'+esc(t(l.form==='einzel'?'v.einzel':'v.finale'))+'</b><span>'+esc(t('v.frisch',{n:x.hp}))+'</span></div>')+(f.frage||!j?'<p class="q">'+esc(t('q.sagt'))+' “'+esc(rat(v,i))+'”</p>':'')+'</div>'});
 h+='<div class="lo">'+b('los',t(v.wartet?'v.moment':'v.los'),1)+'</div>';v.el.innerHTML='<div class="vi">'+h.slice(0,h.lastIndexOf('<div class="lo">'))+'</div>'+h.slice(h.lastIndexOf('<div class="lo">'));if(v.wartet)v.el.querySelector('[data-tu]').disabled=true;if(v.bei>=0)zeigeHund(v.bei)}
function zeigeHund(i){var v=VO;if(!v)return;v.bei=i;v.a.zeige(i);v.el.querySelector('.sa p').textContent=vorSatz(v,i);v.el.querySelectorAll('.hu').forEach(function(e,j){e.classList.toggle('dran',j===i)})}
// Der Ansager stellt einen nach dem anderen vor, der eigene Hund zuerst; Antippen springt hin
function reihum(v){var L=v.f.e.concat(v.f.feld.map(function(x,i){return i}).filter(function(i){return v.f.e.indexOf(i)<0})),n=0;v.L=L;(function w(){if(VO!==v||v.wartet)return;zeigeHund(L[n%L.length]);n++;v.uhr=root.setTimeout(w,4200)})();v.spring=function(i){root.clearTimeout(v.uhr);n=L.indexOf(i)+1;zeigeHund(i);v.uhr=root.setTimeout(function(){n=n||0;(function w(){if(VO!==v||v.wartet)return;zeigeHund(L[n%L.length]);n++;v.uhr=root.setTimeout(w,4200)})()},7000)}}
function vorTipp(ev){var v=VO,x=ev.target.closest('button');if(!v||!x||v.wartet)return;var hu=x.getAttribute('data-hu'),te=x.getAttribute('data-te');if(hu!=null)v.spring(+hu);
 else if(te){te=te.split(',');v.te[+te[0]]=+te[1];var y=v.el.querySelector('.vi').scrollTop;vorMalen();v.el.querySelector('.vi').scrollTop=y}
 else if(x.getAttribute('data-tu')==='los'){v.wartet=1;v.fort=1;G.T[v.n]=v.te.slice();if(!G.m||G.m==='ergebnis')G.m='alle';merke();vorMalen();if(SENDET==null&&!gebucht(lauf(S),v.n))sende(v.n,v.te);
  weiterBis(function(S){return !!gebucht(turnier(S,G),v.n)}).then(function(ok){var be=gebucht(turnier(S,G),v.n);if(!ok||!passt(v.f,be))return false;return v.a.los(feldAus(v.f,be),soll(be))}).catch(function(e){if(root.console)console.warn('HR7:',e&&e.message||e);return false}).then(function(ok){if(!ok){NICHT=t('ungleich');v.a.zu()}else if(v.uhr)root.clearTimeout(v.uhr)},function(){NICHT=t('ungleich');v.a.zu()})}}
// Noch einmal ansehen: nur, wenn der Lauf Zahl für Zahl der gebuchte ist
function nochmal(n){var be=gebucht(turnier(S,G),n),f=G.F[n],T=turnier(S,G);if(!be||!passt(f,be)||VO)return;var F=feldAus(f,be),v=VO={n:n,f:f};lader().then(function(){return root.L4RENNEN.rechne(F,f.art,f.seed)}).then(function(r){if(!root.L4RENNEN.gleich(r,soll(be))){NICHT=t('ungleich');delete G.F[n];merke();return null}
  halt(true);tafelZu(1);return root.L4RENNEN.zeige({feld:F,art:f.art,seed:f.seed,lauf:r,ort:ortFuer(f),eigene:f.e,runde:T.form==='einzel'?'':rundeName(T.form,f.r,f.l),titel:t('art.'+f.art)})}).then(function(){ende(v);tafel()},function(){ende(v);NICHT=t('kaputt');tafel()})}

// ══════ Tafel ══════
function tafel(){if(!TX||!turnier(S,G)){halt(false);return}stil();halt(true);if(!O){var e=D.createElement('div');e.id='hr7';e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.tabIndex=-1;D.body.appendChild(e);O={el:e,auf:{},blasen:{},alt:D.activeElement};e.addEventListener('click',tafelTipp);root.addEventListener('keydown',taste,true);e.focus({preventScroll:true})}
 G.zu=-1;zettelMalen();O.k='';tafelMalen();hunde();rest()}
// Die Läufe der anderen: Die Uhr geht, bis heute nichts mehr kommt
function rest(){if(!O||O.rest||ruht(S,G))return;O.rest=1;var o=O;tafelMalen();weiterBis(function(S){return ruht(S,G)}).then(function(){o.rest=0;if(O===o){tafelMalen();if(!ruht(S,G))NICHT=t('hakt')}})}
function tafelZu(still){if(!O)return;var o=O;O=null;leuteWeg();root.removeEventListener('keydown',taste,true);o.el.remove();if(!still){NICHT='';if(vorbei(lauf(S)))G.ab=1;else if(morgen(S))G.mg=1;if(!lauf(S))G.heim=1;merke();if(!LAEUFT)halt(false);if(o.alt&&o.alt.focus)try{o.alt.focus({preventScroll:true})}catch(e){}zettelMalen()}}
function taste(e){if(e.key==='Escape'&&O){e.preventDefault();e.stopPropagation();tafelZu()}}
function karte(T,x){var offen=x.bahnen.some(function(b){return b.eigen})||O.auf[x.n]||x.runde===runden(T.form)-1,L=x.bahnen.map(function(b,i){return Object.assign({bahn:i},b)}).sort(function(a,b){return a.platz-b.platz}),letzte=x.runde===runden(T.form)-1,f=G.F[x.n],sehen=!HR4AUS&&passt(f,x)&&x.bahnen.some(function(b){return b.eigen});
 return'<section class="ka'+(letzte?' fin':'')+'"><div class="kt"><h2>'+esc(rundeName(T.form,x.runde,x.lauf))+'</h2>'+(sehen?'<button type="button" class="k" data-tu="nochmal" data-n="'+x.n+'">'+esc(t('t.nochmal'))+'</button>':offen?'':'<button type="button" class="k" data-tu="alle" data-n="'+x.n+'">'+esc(t('t.alle'))+'</button>')+'</div><ol>'+
  L.filter(function(b){return offen||b.weiter}).map(function(b){return'<li class="'+(b.eigen?'ich ':'')+(b.weiter?'wt':letzte&&b.platz<=3?'wt':'')+'"><span class="pl">'+b.platz+'</span>'+nummer(b.bahn)+'<span class="na">'+esc(b.name)+'</span>'+(b.stolper?'<i class="st" title="'+esc(t('t.stolper'))+'">?!</i>':'')+'<span class="ze">'+b.zeit.toFixed(2)+' s</span><span class="we">'+esc(b.weiter?t('t.weiter'):letzte&&b.platz<=3?t('t.p'+b.platz):'')+'</span></li>'}).join('')+'</ol></section>'}
function tafelMalen(){var T=turnier(S,G);if(!O||!T)return;var l=lauf(S),o=S.offen,wartet=!!O.rest,k=JSON.stringify([T.tafel.length,l&&l.st,o&&o.n,wartet,Object.keys(O.auf),NICHT,T.gold,Object.keys(G.F)]);if(k===O.k)return;O.k=k;
 var in0=O.el.querySelector('.in'),y=in0?in0.scrollTop:0,n=zahl(G.q),kopf=T.hunde.map(function(h){return satz(T,h.id,h.name)}).filter(Boolean),R3=runden(T.form),noch=l&&!vorbei(l),h='',fu;
 kopf=kopf.length?kopf.map(function(s){return'<p class="gr">'+esc(s)+'</p>'}).join(''):'<p class="gr">'+esc(t('t.gleich'))+'</p>';
 var unten=NICHT?NICHT:wartet?t('t.zaehlt',null,n):o&&!selbst(o,G)?t(o.frage?'t.naechster':'t.finale',{name:und(o.eigene.map(function(i){return o.feld[i].name})),runde:rundeName(T.form,o.runde,o.lauf).toLowerCase()}):morgen(S)?t('t.morgen',null,n):!l?t(T.gold?'t.war':'t.war0',{g:T.gold}):T.gold?t('t.gold',{g:T.gold,tag:Math.ceil(l.heim/TAG)}):t('t.leer',{tag:Math.ceil(l.heim/TAG)},n);
 for(var r=R3-1;r>=0;r--)T.tafel.filter(function(x){return x.runde===r}).sort(function(a,b){var e=function(x){return x.bahnen.some(function(b){return b.eigen})?0:1};return e(a)-e(b)||a.lauf-b.lauf}).forEach(function(x){h+=karte(T,x)});
 fu=wartet?'':noch&&o&&!selbst(o,G)?(HR4AUS?'':b('ansehen',t('t.los',{runde:rundeName(T.form,o.runde,o.lauf)}),1))+b('ergebnis',t('k.ergebnis')):b('zu',t('t.fertig'),1);
 var wo=G.ort&&G.ort.name||'';O.el.setAttribute('aria-label',t('art.'+T.art));
 O.el.innerHTML='<div class="bl"><header><h1>'+esc(t('art.'+T.art))+'</h1><span>'+esc(t('t.tag',{n:T.tag}))+' · '+esc(t('t.liga',{n:T.liga}))+'</span><button type="button" class="k x" data-tu="zu" aria-label="'+esc(t('t.fertig'))+'">×</button></header><canvas class="bu7" role="img" aria-label="'+esc(t('t.bild'))+'"></canvas><div class="in"><div class="ks">'+kopf+'<p'+(wartet?' class="wart" role="status"':'')+'>'+esc(unten)+'</p>'+(wettZeile(T)?'<p>'+esc(wettZeile(T))+'</p>':'')+(wo?'<small>'+esc(wo)+'</small>':'')+'</div>'+h+'</div><div class="fu">'+fu+'</div></div>';
 O.el.querySelector('.in').scrollTop=y;var c=O.el.querySelector('.bu7');c.width=c.clientWidth*2;c.height=c.clientHeight*2;O.buehne=c;schilderHolen();takt()}
function tafelTipp(ev){var x=ev.target.closest('[data-tu]');if(!x){if(ev.target.className==='bu7')buehneTipp(ev);return}var tu=x.getAttribute('data-tu'),n=+x.getAttribute('data-n');if(tu==='zu')tafelZu();else if(tu==='alle'){O.auf[n]=1;tafelMalen()}else if(tu==='nochmal')nochmal(n);
 else if(tu==='ansehen'&&S.offen)vorstellung(S.offen.n);else if(tu==='ergebnis'){G.m='ergebnis';merke();O.k='';rest();tafelMalen();if(S.offen&&SENDET==null)meld(S)}}
// Bühne über der Tafel: am Ziel, hinter dem Seil die Zuschauer aus der Rennansicht (rennen/publikum.js: 1.0-Figuren, Schilder, Krähen, Sprüche), davor eigene Hunde, Strichliste, Laterne, Fass, Fliege und die Maus mit dem Wettzettel. Antippen bringt eine Antwort
var LEUTE=null,LADET=0;
function schilderHolen(){if(LEUTE||LADET)return;LADET=1;var q=zahl(G.q);lader().then(function(){return Promise.all([root.L4RENNEN.leute(),root.L4RENNEN.texte()])}).then(function(a){return a[0].laden({seed:q%997,licht:null,texte:a[1].T,zahl:6})}).then(function(P){LADET=0;if(!O){P.frei();return}LEUTE=P;takt()},function(e){LADET=0;if(root.console)console.warn('HR7 crowd:',e&&e.message||e)})}
function leuteWeg(){if(LEUTE){LEUTE.frei();LEUTE=null}}
function lageFuer(c,T){var h=c.height,st=ruhig(),sieg=(T.hunde||[]).some(function(x){return x.platz===1});return{cam:4000+zahl(G.q)%9*46,W:c.width,H:h,y0:652-Math.round(h*.64),t:st?0:TN/8%60,front:0,phase:sieg?2:0,stuerze:[],ziel:4000+c.width/2,sieg:null,still:st,oben:2,seed:zahl(G.q)%997}}
function buehne(c,T){var g=c.getContext('2d'),w=c.width/2,h=c.height/2,n=TN,still=ruhig(),B,i,x,y,bo=h-Math.round(h*.27),E=lageFuer(c,T);g.imageSmoothingEnabled=false;g.setTransform(1,0,0,1,0,0);g.drawImage(grund(w,h),0,0,c.width,c.height);g.setTransform(2,0,0,2,0,0);
 R(g,'rgba(255,214,120,.13)',w*.36-26,14,53,34);R(g,'rgba(255,214,120,.13)',w*.36-16,8,33,48);laterne(g,w*.36,14,still?0:n);
 // Strichliste an der Wand: ein Strich je gelaufenem Lauf, eigene in Blau
 (T.tafel||[]).forEach(function(e,i){var own=e.bahnen.some(function(b){return b.eigen});R(g,own?'#a8dcff':'#f0e2b8',10+i*5,4,2,9);R(g,own?'#a8dcff':'#f0e2b8',11+i*5,11,2,3)});
 g.setTransform(1,0,0,1,0,0);if(LEUTE){LEUTE.hinten(g,E)}else{g.setTransform(2,0,0,2,0,0);wimpel(g,w,Math.round(h*.45),still?-1:n>>1)}g.setTransform(2,0,0,2,0,0);
 // Fass mit Krug, Knochen, Wettzettel
 R(g,'rgba(40,24,10,.32)',w-46,h-8,36,4);R(g,'#24140a',w-40,h-35,26,30);R(g,'#8f5a32',w-39,h-34,24,28);R(g,'#a87040',w-39,h-34,6,28);R(g,'#6b4a2c',w-22,h-34,7,28);R(g,'#4a4038',w-40,h-29,26,3);R(g,'#4a4038',w-40,h-13,26,3);R(g,'#24140a',w-33,h-45,11,11);R(g,'#c9a56c',w-32,h-44,9,9);R(g,'#f7f0de',w-32,h-45,9,3);R(g,'#24140a',w-23,h-42,4,6);
 R(g,'#e9dfc4',26,h-8,12,2);R(g,'#e9dfc4',24,h-10,3,2);R(g,'#e9dfc4',24,h-7,3,2);R(g,'#e9dfc4',37,h-10,3,2);R(g,'#e9dfc4',37,h-7,3,2);for(i=0;i<7;i++){x=50+hash(i*9+zahl(G.q)%50)*(w-120);R(g,'#24140a',x,h-5-hash(i)*12,6,4);R(g,['#f7f0de','#d8b04a','#e6b0a8'][i%3],x+1,h-4-hash(i)*12,4,2)}
 // Maus: alle zwölf Sekunden quer durchs Bild, mit Wettzettel
 var m=n%100;if(!still&&m<44){x=w+10-m*(w+30)/44;R(g,'#24140a',x-1,bo+5,12,7);R(g,'#8f8378',x,bo+6,10,5);R(g,'#8f8378',x-3,bo+7,4,3);R(g,'#d09088',x-4,bo+8,1,1);R(g,'#d09088',x+10,bo+9,6,1);R(g,'#6e645c',x+(m%2?2:4),bo+11,2,1);R(g,'#f7f0de',x-9,bo+6,6,4)}
 B=T.hunde.map(function(x){return BILD[x.id]}).filter(function(x){return x&&x.w});B.slice(0,2).forEach(function(b,i){var X=w*.5+(B.length>1?(i?w*.17:-w*.13):0),y=h-9+(i?3:0);schatten(g,X,y,b.w*.36);hundBild(g,b,X,y,false,n+i*3)});
 if(T.gold)beutel(g,w*.8-14,h-8);
 if(!still){x=w*.5+Math.sin(n*.31)*34+Math.sin(n*.9)*6;y=bo-6+Math.cos(n*.43)*13;R(g,'#1a1a1a',x,y,2,2);R(g,'#cfd6dc',x+(n%2?2:-2),y-1,2,1)}
 if(O&&O.bellt>n&&LEUTE){g.setTransform(1,0,0,1,0,0);var k=O.wort%TX.sprueche.length,bl=O.blasen[k]||(O.blasen[k]=LEUTE.schild(TX.sprueche[k],{f:'#f7f0de',zipfel:1}));LEUTE.ganz(g,bl,Math.min(c.width-bl.width*2-8,c.width*.5+16),4)}g.setTransform(1,0,0,1,0,0)}
function buehneTipp(ev){var c=O.buehne,q=c.getBoundingClientRect(),x=(ev.clientX-q.left)*c.width/q.width,y=(ev.clientY-q.top)*c.height/q.height;if(LEUTE&&y<c.height*.6&&LEUTE.antippen(x,y,lageFuer(c,turnier(S,G)))){takt();return}O.bellt=TN+16;O.wort=(O.wort==null?-1:O.wort)+1;takt()}

// ══════ Aussehen ══════
function stil(){if(D.getElementById('hr7Css'))return;var c=D.createElement('style');c.id='hr7Css';
 var KN='{min-height:46px;padding:4px 9px;font:inherit;font-size:20px;line-height:1;color:#24140a;background:#c09a6c;border:3px solid;border-color:#f6ecd0 #5f3d23 #5f3d23 #f6ecd0;border-radius:0;box-shadow:0 3px 0 #0e0c0b;cursor:pointer;touch-action:manipulation}',ROT='{background:#8e1f2a;color:#fff4d8;border-color:#d8b04a #5d0b07 #5d0b07 #d8b04a}',PAP='background:#d8c499;border:3px solid #412614;box-shadow:inset 0 0 0 3px #b49c6c';
 c.textContent=['#hr7z','#hr7','#hr4 .vo'].map(function(s){return s+'{font:20px/1.1 "AT3 Text",monospace;color:#24140a;-webkit-font-smoothing:none;-webkit-tap-highlight-color:transparent}'+s+' *{box-sizing:border-box;margin:0;letter-spacing:0}'+s+' .k'+KN+s+' .k:active{background:#f6ecd0}'+s+' .k.rot'+ROT+s+' .k.rot:active{background:#5d0b07}'+s+' .k:disabled{opacity:.6}'+s+' button:focus-visible{outline:3px solid #4fa8e8;outline-offset:1px}'+
   s+' .nr{flex:none;width:20px;height:20px;line-height:17px;text-align:center;border:2px solid #24140a;font-size:17px}'}).join('')+
  '#hr7z{position:fixed;z-index:44;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));max-width:480px;margin:0 auto;padding:9px;'+PAP+',0 4px 0 #0e0c0b}#hr7z[hidden]{display:none}#hr7z .ob{display:flex;gap:10px;align-items:flex-start}#hr7z canvas{flex:none;display:block;width:132px;height:74px;border:3px solid #412614;image-rendering:pixelated}#hr7z .tx{flex:1;min-width:0;padding-right:30px}#hr7z b{display:block;color:#8e1f2a;font-size:23px;line-height:1;margin-bottom:3px}#hr7z small{display:block;margin-top:3px;font-size:18px;line-height:1.05;color:#5f3d23}'+
  '#hr7z .x{position:absolute;right:2px;top:2px;width:44px;height:44px;font:inherit;font-size:26px;line-height:1;background:none;border:0;color:#24140a;cursor:pointer}#hr7z .kn{display:flex;gap:7px;margin-top:9px}#hr7z .kn .k{flex:1;min-width:0;padding:4px 5px}'+
  '#hr7z.klein{left:auto;right:8px;width:auto;padding:0;border:0;background:none;box-shadow:none}#hr7z .mk{display:block;padding:3px;background:#1c527c;border:3px solid;border-color:#a8dcff #0e2c44 #0e2c44 #a8dcff;box-shadow:0 3px 0 #0e0c0b;cursor:pointer}#hr7z .mk canvas{width:64px;height:46px;border:0}'+
  '#hr7{position:fixed;inset:0;z-index:56;background:#0e0c0b}#hr7:focus{outline:0}#hr7 .bl{display:flex;flex-direction:column;width:100%;max-width:560px;height:100%;margin:0 auto;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}#hr7 header{flex:none;display:flex;align-items:center;gap:8px;min-height:54px;padding:3px 5px 3px 12px;'+PAP+'}#hr7 h1{flex:1;min-width:0;font-size:24px;line-height:1;font-weight:normal;color:#8e1f2a}#hr7 header span{white-space:nowrap}#hr7 header .x{width:44px;min-height:44px;padding:0;font-size:26px;box-shadow:none}'+
  '#hr7 .bu7{flex:none;display:block;width:100%;height:150px;border:solid #412614;border-width:0 3px;image-rendering:pixelated}#hr7 .in{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:7px 8px;display:flex;flex-direction:column;gap:7px}#hr7 .in>*{flex:none}#hr7 .ks,#hr7 .ka{padding:9px 10px;'+PAP+'}#hr7 .ks{background:#efe0b6}#hr7 .gr{font-size:23px;line-height:1.05;margin-bottom:4px}#hr7 .ks small{display:block;font-size:18px;color:#5f3d23;margin-top:3px}#hr7 .wart{color:#8e1f2a}'+
  '#hr7 .kt{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px}#hr7 h2{font-size:23px;line-height:1;font-weight:normal;color:#8e1f2a}#hr7 .kt .k{min-height:44px;font-size:19px;box-shadow:none}#hr7 .fin{background:#efe0b6;border-color:#8a6416;box-shadow:inset 0 0 0 3px #d8b04a}#hr7 ol{padding:0;list-style:none;margin-top:3px}#hr7 li{display:flex;align-items:center;gap:7px;min-height:30px;padding:2px 6px;border-bottom:1px dotted #5f3d23}#hr7 li .pl{width:11px;flex:none}#hr7 .na{flex:1;min-width:0;line-height:1}#hr7 .st{font-style:normal;color:#8e1f2a}#hr7 .ze{white-space:nowrap}#hr7 .we{flex:none;width:64px;text-align:right;color:#3b5517;white-space:nowrap}#hr7 li.wt{background:#c9cf94}#hr7 .fin li.wt{background:#e6cb74}#hr7 .fin .wt .we{color:#5f3d23}#hr7 li.ich,#hr7 .fin li.ich{background:#1c527c;color:#fff4d8}#hr7 li.ich .we,#hr7 .fin li.ich .we,#hr7 li.ich .st{color:#ffe08a}'+
  '#hr7 .fu{flex:none;display:flex;gap:8px;min-height:62px;padding:6px 8px 10px}#hr7 .fu .k{flex:1}#hr7 .fu .rot{flex:1.3}'+
  '#hr4.vor .re,#hr4.vor .weit,#hr4.vor .mein,#hr4.vor .uhr{display:none}#hr4 .vo{flex:none;display:flex;flex-direction:column;max-height:calc(100% - 256px);background:#17110c}#hr4 .vi{display:flex;flex-direction:column;flex:0 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain}#hr4 .vi>*{flex:none}#hr4 .sa{height:86px;padding:8px 12px 0;overflow:hidden;'+PAP+'}#hr4 .li{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:3px;padding:6px 8px}#hr4 .hu{display:flex;align-items:center;gap:7px;min-width:0;min-height:44px;padding:2px 7px;font:inherit;text-align:left;color:#f0e2b8;background:#3a2818;border:2px solid #5f3d23;border-radius:0;cursor:pointer;touch-action:manipulation}#hr4 .hu span:last-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#hr4 .hu.ich{background:#1c527c;color:#fff4d8;border-color:#4fa8e8}#hr4 .hu.dran{border-color:#f0cc5a}'+
  '#hr4 .wa{margin:0 8px 6px;padding:8px 10px;'+PAP+'}#hr4 .wh{display:flex;justify-content:space-between;gap:8px}#hr4 .wh b{font-weight:normal;color:#8e1f2a;font-size:22px;line-height:1}#hr4 .ww{display:flex;gap:7px;margin:6px 0 7px}#hr4 .ww .k{flex:1;min-height:52px;box-shadow:none}#hr4 .ww small{display:block;font-size:17px;margin-top:2px}#hr4 .ww .k.an{background:#1c527c;color:#fff4d8;border-color:#a8dcff #0e2c44 #0e2c44 #a8dcff}#hr4 .q{color:#412614}#hr4 .lo{flex:none;padding:2px 8px 10px}#hr4 .lo .k{width:100%;min-height:52px;font-size:23px}'+
  '@media (max-height:720px){#hr4 .li{order:2}#hr4 .wa{margin-top:6px}}@media (max-height:720px) and (orientation:portrait){#hr4 .vo{max-height:calc(100% - 251px)}#hr4 .sa{height:80px;padding:7px 10px 0;font-size:19px}#hr7 .bu7{height:122px}}'+
  '@media (orientation:landscape){#hr4.vor{grid-template-columns:minmax(0,1fr) minmax(300px,44%)}#hr4 .vo{grid-area:2/2;max-height:none;min-height:0}#hr4 .vi{flex:1}#hr7 .bl{max-width:760px}}@media (orientation:landscape) and (max-height:560px){#hr7 .bu7{height:80px}#hr7 .fu{min-height:0}#hr7 header{min-height:48px}}';D.head.appendChild(c)}

// ══════ Anschluss ══════
var KERNALT=null,FRAGT=0;
function wache(){var k=!PROBE&&TX&&kern();if(k&&k.zustand&&k.zustand.tick>0&&k!==KERNALT){KERNALT=k;Promise.resolve(k.hunderennen()).then(meld,function(){KERNALT=null})}
 // Um 8 Uhr am zweiten Tag öffnet das Finale, ohne dass der Weltkern sich meldet (nichts ist gebucht): dann nachfragen, höchstens alle zwei Sekunden
 var l=lauf(S);if(k&&l&&morgen(S)&&tick()>=(l.tag+1)*TAG+4000&&Date.now()-FRAGT>2000){FRAGT=Date.now();Promise.resolve(k.hunderennen()).then(meld,function(){})}zettelMalen()}
root.L4RENNTURNIER={AUS:AUS,meld:meld,bericht:bericht,rechnung:RECHNUNG,offen:function(){return{zettel:TX?zettel(S,G):'',tafel:!!O,wartet:!!(O&&O.rest),vor:VO?{n:VO.n,te:VO.te,wartet:!!VO.wartet}:null,wette:!!WO,G:G,S:S,halt:HALT,nicht:NICHT}},tafel:function(){tafel()},zu:function(){tafelZu()},bild:function(){takt()},
 probe:function(k){PROBE=k||null;S=null;G=leer('');KERNALT=null},
 bereit:AUS?Promise.resolve():Promise.all(['rennturnier-en.json','rennhunde-en.json','rennwette-en.json'].map(function(f){return root.fetch(AT3+'sprache/'+f+VV).then(function(r){if(!r.ok)throw new Error(f);return r.json()})})).then(function(a){TX=a[0];TF=a[1];TW=a[2];if(!UHR)UHR=root.setInterval(wache,700)}).catch(function(e){if(root.console)console.warn('HR7 texts:',e)})};
if(!AUS){root.addEventListener('at3:hunderennen',function(e){if(!PROBE)meld(e.detail)});root.addEventListener('resize',function(){if(O){O.k='';tafelMalen()}})}
})(typeof self!=='undefined'?self:this);
