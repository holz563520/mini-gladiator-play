// WAS DIE DATEI TUT: Das Tierturnier im Spiel (TIERTURNIER_FAHRPLAN.md, Schritt TK12; self.L4TIERSPIEL): Zettel am Spielfeld (im Ring, Nacht, Ergebnis, daheim), eine Seite mit Gegner und Handtuchwahl vor jeder Runde, Zusehen, Turnierbaum oder drei Gänge, Zeile im Tagesbericht.
// Gerechnet und gebucht wird nur im Weltkern (tierturnier.js, TK10). Damit Bild und Ergebnis immer derselbe Kampf sind:
//  1. stand().offen.auftrag ist genau der Wunsch, den der Weltkern rechnen wird. Mit dem Antippen wird die Wahl gemerkt (G.T[n] = Handtuch und Kennung des Auftrags), dann erst geht es los.
//  2. Beim Zusehen rechnet ein eigener Kampfkern denselben Auftrag. Stimmt das Kampffenster nicht Zahl für Zahl damit überein, wird nichts gezeigt (L4TIERRING, ende 'ungleich'), es gibt nur das Ergebnis.
//  3. „Towel now“ ist die einzige Ausnahme: Die Sekunde wird gemerkt und mit tkKampf {halt} geschickt, der Weltkern rechnet den Kampf bis dorthin noch einmal.
//  4. Gebucht wird, sobald der Kampf entschieden ist, oder beim Abbrechen („Just the result“, ×), immer mit der gemerkten Wahl. Danach wird das Gesehene mit der Buchung verglichen.
//  5. Mitten im Kampf neu geladen: Steht der Kampf im Spielstand noch offen, wird er mit der gemerkten Wahl von selbst gebucht. Neu wählen, weil es schlecht ausging, geht also nicht. Ist er schon gebucht, steht das Ergebnis da. „Watch again“ zeigt ihn noch einmal.
// Vor jeder Runde nur eine Frage, das Handtuch. „No towel“ ist nie vorgewählt, zeigt die Todesgefahr als Zahl (tierwaage.js, geschätzt mit ~) und fragt einmal nach. Rinder werden nicht gefragt, Hähne nur mit oder ohne, im Dinner Theatre fehlt, was das Haus nicht erlaubt (offen.ab).
// Zettel (nicht im Weg, kein Fenster): Watch · Just the result; × macht ihn zur kleinen Marke. Wer nichts tut, dessen Tier fährt um Mitternacht heim, ohne Strafe (Regel aus TK10). Er versteckt sich, solange ein anderes Fenster offen ist.
// Uhr: Seite und Kampf halten sie an (AT3SPIEL.uhrHalt), nur zum Buchen geht sie kurz weiter; eine selbst gewählte Pause kommt danach zurück.
// Stirbt ein eigenes Tier: nur nüchterne Sätze, leere Bühne mit einer Kerze, kein Publikum, bis der Karren daheim ist.
// Merkzettel localStorage at3tk12 = {q, m: ''|'sehen'|'ergebnis', T: {n: {t: Handtuch, h: Sekunde|null, s: Kennung}}, E: [Ergebnisse], L: letzter Kampf zum Wiederansehen, ort, zu, ab, na, heim} für genau ein Turnier, unter 10 KB. Fehlt er, geht alles außer dem zweiten Ansehen und der Liste.
// Schnittstelle: meld(stand) · zettel(stand, G) → welcher Zettel (reine Rechnung, Node) · bericht(feld, tag) → Zeile für ludus/bericht.js · offen() · seite() · probe(kern) für Tests. Texte sprache/tierturnier-en.json, dazu tierfremd-en.json (Besitzer, Quintus).
// Wiederverwendet: tierring/ansicht.js (TK1), Tierbilder aus dem Malkern von tierring/rat.js (TK13), Publikum aus rennen/publikum.js (HR4), Köpfe der Männer aus dem Kampfkern (nahbild), Quintus' Bildbogen, Ablauf mit Zettel und Uhr wie rennen/turnier-ui.js (HR7).
// Kosten: ohne Turnier nichts; Zettel und Seite malen acht Bilder je Sekunde ein kleines Bild. Notausschalter ?tk12=0, ?tk=0 (das Tier wartet bis Mitternacht und fährt heim). ?tk1=0: nur Ergebnisse. Zahlen sind Vorschläge (Regel 11).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,D=root.document,Q=root.location&&root.location.search||'',AUS=/[?&]tk(12)?=0(?![0-9])/.test(Q),TAG=12000,BLIND=/[?&]tk1=0(?![0-9])/.test(Q);
var SRC=D&&D.currentScript&&D.currentScript.src||'',V=(SRC.match(/[?&]v=([^&#]+)/)||[])[1]||'',VV=V?'?v='+V:'',AT3=SRC.replace(/tierring\/[^/]*([?#].*)?$/,'');
var TX=null,TF=null,S=null,G=leer(''),PROBE=null,O=null,VO=null,SENDET=null,WARTET=[],HALT=false,EIGEN=false,TIPP=false,UHR=0,TAKT=0,TN=0,NICHT='',LAEUFT=0,BU={};
var TUCH=[45,35,15,0],FAIR=35;

// ══════ Rechnung (auch Node) ══════
function leer(q){return{q:q,m:'',T:{},E:[],L:null,ort:null,zu:-1,ab:0,na:0,heim:0}}
function lauf(S){return S&&S.lauf||null}
// Das Turnier, um das es geht: das laufende, sonst das letzte
function turnier(S,G){var l=lauf(S);if(l)return l;var z=S&&S.letzt;return z&&z.q===G.q?z:null}
function text32(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
// Kennung eines Auftrags ohne Handtuch und Wurf: Daran erkennt die Seite nach dem Laden, dass es noch derselbe Kampf ist
function kennung(a){var x={};for(var k in a)if(k!=='tuch'&&k!=='halt')x[k]=a[k];return text32(JSON.stringify(x))}
function gewaehlt(S,G){var o=S&&S.offen,w=o&&G.T[o.n];return w&&w.s===kennung(o.auftrag)?w:null}
function gekaempft(T){return (T.ringe||[]).some(function(R){return R.plaetze.some(function(p){return p.eigen&&p.kaempfe>0})})||!T.ringe&&(T.tiere||[]).some(function(x){return x.kaempfe>0})}
// Welcher Zettel hängt? wahl (erste Frage) · naechster · rechnet · nacht · ergebnis · kein · heim · ''
function zettel(S,G){var l=lauf(S);
 if(l&&l.q===G.q){if(l.st==='heim')return G.ab||l.bis<=0?'':gekaempft(l)?'ergebnis':'kein';if(l.st==='nacht')return G.na?'':'nacht';if(l.st!=='da'||!S.offen)return'';
  return S.offen.rechnet||gewaehlt(S,G)?'rechnet':G.m||gekaempft(l)?'naechster':'wahl'}
 var z=S&&S.letzt;return z&&!l&&z.q===G.q&&!z.aus&&!G.heim&&gekaempft(z)?'heim':''}
function tote(T){return T?(T.tote||[]).map(function(x){return x.name}):[]}
// Welche Handtücher gibt es vor diesem Kampf? [] = keine Frage (Rinder)
function tuecher(sorte,ab){return sorte==='rind'?[]:sorte==='hahn'?[FAIR,0]:TUCH.filter(function(t){return t>=(ab||0)})}
// Vorgabe: die letzte Wahl für dieses Tier, nie No towel, sonst Fair
function vorgabe(L,alt){return alt>0&&L.indexOf(alt)>=0?alt:L.indexOf(FAIR)>=0?FAIR:L.length?L[0]:FAIR}
// Aussicht in genau diesem Kampf, mit dem echten Gegner: {sieg, tod} 0–1 oder null. W = AT3TIERWAAGE, M = AT3TIERMANN
function aussicht(W,M,o,ring,l,kg,tuch){var a=o.auftrag,A=a.a,B=a.b,r;if(!W||W.AUS)return null;if(a.form==='mann'){var g=gaengeVon(M,ring.sorte,kg,l.stufe);g=g&&g[o.runde];if(!g)return null;r=W._leiter(ring.sorte,[g,g,g],A.stufe-W.GEGNER[l.stufe],A.hp,tuch);return r?{sieg:r.runden[0],tod:r.tod/(1+r.runden[0]+r.runden[1])}:null}
 var d=A.stufe-B.stufe;return{sieg:W._sieg(ring.sorte,d,A.hp,B.hp,tuch),tod:W._tod(ring.sorte,d,A.hp,B.hp,tuch)}}
function gaengeVon(M,s,kg,st){try{return M&&kg?M.gaenge(s,kg,st):null}catch(e){return null}}      // ohne Tabelle (Netz weg) fehlen nur die Zahlen
function rundeName(l,ring,r){if(l.form==='dinner')return TX['gang.'+r]||'';if(l.form==='bite')return TX['runde.bite'];var n=(ring&&ring.baum[r]||[]).length,k=n>8?16:n>4?8:n>2?4:2;return TX['runde.'+k]}
var RECHNUNG={leer:leer,zettel:zettel,gewaehlt:gewaehlt,kennung:kennung,tuecher:tuecher,vorgabe:vorgabe,aussicht:aussicht,rundeName:function(l,g,r){return rundeName(l,g,r)}};

// ══════ Texte ══════
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fuell(s,w){return String(s).replace(/\{(\w+)\}/g,function(m,k){return w&&w[k]!=null?w[k]:m})}
function t(k,w,n){var v=TX&&TX[k];if(v==null)return k;if(Array.isArray(v))v=v[(n>>>0)%v.length];return fuell(v,w)}
function und(L){return L.length<2?L.join(''):L.slice(0,-1).join(', ')+' '+t('und')+' '+L[L.length-1]}
function pro(x){return Math.max(1,Math.min(99,Math.round(x*100)))}
// Tagesbericht (R.tk aus ludus/bericht.js): {f: Form, g: Gold, d: [[Name, Siege, 0 aus | 1 alles gewonnen | 2 morgen weiter | 3 tot | 9 daheim]]} → Überschrift und eine Zeile
function bericht(o,tag){if(AUS||!TX||!o)return'';var n=Math.imul(tag+1,7)>>>0,F=t('form.'+o.f),L=o.d.filter(function(e){return e[2]===9}),s,tot=o.d.filter(function(e){return e[2]===3});
 if(o.h){var da=L.map(function(e){return e[0]});s=(tot.length?t('b.heimtot',{namen:und(tot.map(function(e){return e[0]}))})+' ':'')+(da.length?t(o.g?'b.heim':'b.heim0',{namen:und(da),g:o.g},tot.length?0:n):'')}
 else s=o.d.map(function(e){var w={name:e[0],form:F,n:e[1]};return e[2]===3?t('b.tot',w):e[2]===1?t('b.sieg',w,n):e[2]===2?t('b.weiter',w):t(e[1]>1?'b.raus':e[1]?'b.raus1':'b.raus0',w,n)}).join(' ');
 return'<h4>'+esc(t('b.titel'))+'</h4><p class="lb2z">'+esc(s.trim())+'</p>'}
// Ein Kampf in Worten: Überschrift und wie es ausging. e aus G.E
function kampfSatz(e){var w={name:e.nm,geg:e.g,gang:t('gang.'+e.r).toLowerCase(),z:Math.round(e.z)},a;if(e.tot)return[t('tot.satz',{name:e.nm}),''];
 a=e.s<0?t(e.m?'e.uhr':'e.remis',w):e.m?t(e.s===0?'e.siegmann':'e.niedermann',w):e.zwei?t('e.beide',e.s===0?w:{name:e.g,geg:e.nm}):t(e.s===0?'e.sieg':'e.nieder',w);
 return[a,e.btot&&!e.m?t('e.tot',w):t('e.'+(e.h!=null?'wurf':e.ende==='tot'?'aufgabe':e.ende),w),t('e.hp',{name:e.nm,hp:e.hp})]}

if(NODE){module.exports=Object.assign(RECHNUNG,{texte:function(x){TX=x},bericht:bericht,kampfSatz:kampfSatz});return}

// ══════ Kern, Merkzettel, Uhr (wie rennen/turnier-ui.js) ══════
function kern(){if(PROBE)return PROBE;var A=root.AT3SPIEL,k=A&&A.kern&&A.kern();return k&&k.tierturnier?k:null}
function merke(){try{root.localStorage.setItem('at3tk12',JSON.stringify(G))}catch(e){}}
function hole(q){try{var g=JSON.parse(root.localStorage.getItem('at3tk12')||'null');if(g&&g.q===q&&g.T&&Array.isArray(g.E))return Object.assign(leer(q),g)}catch(e){}return leer(q)}
function ruhig(){return !!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches)}
function tick(){var k=kern(),z=k&&k.zustand;return z&&z.tick||0}
function schlafe(ms){return new Promise(function(ok){root.setTimeout(ok,ms)})}
function tempo(){var k=kern();return k&&k.zustand&&k.zustand.tempo||0}
function bisTempo(an,ms){var n=0;return(function w(){return !!tempo()===an||n++>ms/50?Promise.resolve():schlafe(50).then(w)})()}
function halt(an){if(an===HALT)return;HALT=an;var A=root.AT3SPIEL;if(A&&A.uhrHalt)A.uhrHalt(an)}
// Uhr geht, bis fn(S) stimmt, dann steht sie wieder. Hatte der Spieler selbst angehalten, läuft sie nur so lange
function weiterBis(fn){if(fn(S))return Promise.resolve(true);var fertig=false;LAEUFT++;halt(false);
 return new Promise(function(ok){var w={fn:fn,ok:function(){fertig=true;ok(true)}};WARTET.push(w);var n=0;(function frag(){if(fertig)return;var k=kern();if(n===1&&k&&!tempo()){EIGEN=true;k.befehl('tempo',1)}if(n++>80){WARTET=WARTET.filter(function(x){return x!==w});fertig=true;ok(false);return}
   if(k)Promise.resolve(k.tierturnier()).then(meld,function(){});root.setTimeout(frag,500)})()}).then(function(r){return(EIGEN?Promise.resolve(EIGEN=false,kern()&&kern().befehl('tempo',0)).then(function(){return bisTempo(false,1500)}):bisTempo(true,1500)).then(function(){LAEUFT--;if((O||VO)&&!LAEUFT)halt(true);return r})})}

// ══════ Meldungen des Weltkerns ══════
function meld(d){if(AUS||!TX)return;S=d||null;var l=lauf(S),z=S&&S.letzt;
 if(l&&G.q!==l.q){G=hole(l.q);SENDET=null;NICHT='';BU={};BILDFREI()}else if(!l&&z&&G.q!==z.q){G=hole(z.q);if(!G.E.length&&!G.m&&!G.ab)G.heim=1}      // ein altes Turnier von vor dieser Fassung meldet sich nicht nach
 if(l){ortHolen(l);buchung();
  // Gewählt, aber nicht gebucht (neu geladen mitten im Kampf): derselbe Kampf mit derselben Wahl, bevor man etwas anderes tun kann
  var o=S.offen,w=gewaehlt(S,G);if(w&&!o.rechnet&&SENDET!==o.n&&!(VO&&VO.n===o.n&&!VO.fertig)&&!BU[o.n])buche(o.n).then(function(){if(!O&&!VO&&!LAEUFT)halt(false);zettelMalen()})}
 WARTET=WARTET.filter(function(w){if(!w.fn(S))return true;w.ok();return false});
 if(O)seiteMalen();zettelMalen()}
// Ein gebuchter Kampf wird einmal in die Liste geschrieben
function buchung(){var k=S.kampf,l=lauf(S);if(!k||!l||G.E.some(function(e){return e.n===k.n})||!k.a)return;var R=l.ringe[k.ring],P=R&&R.plaetze.filter(function(p){return p.eigen&&p.id===k.a.id})[0],w=G.T[k.n];if(!P)return;
 G.E.push({n:k.n,ring:k.ring,r:k.runde,id:k.a.id,nm:P.name,g:k.b.name||'',m:k.b.maenner?k.b.maenner.length:0,mt:k.b.maenner?k.b.maenner.filter(function(m){return m.tot}).length:0,s:k.sieger,ende:k.ende,z:k.zeit,hp:k.a.hp,tot:k.a.tot?1:0,btot:k.b.tot?1:0,zwei:k.b.id?1:0,h:w&&w.h!=null?w.h:null,t:k.tuch&&k.tuch[0]});merke()}
function istGebucht(n){return function(S){return G.E.some(function(e){return e.n===n})||!S||!S.offen&&!S.lauf}}
// Bucht den Kampf n mit der gemerkten Wahl, je n nur einmal zugleich → true, wenn er im Buch steht
function buche(n){if(BU[n])return BU[n];var w=G.T[n],k=kern(),q=G.q;if(!w||!k)return Promise.resolve(false);if(istGebucht(n)(S))return Promise.resolve(true);SENDET=n;var M0=S.meld&&S.meld.n;
 k.befehl('tkKampf',{q:q,n:n,tuch:w.t,halt:w.h});
 return BU[n]=weiterBis(function(S){return istGebucht(n)(S)||!!(S&&S.meld&&S.meld.n!==M0&&S.meld.grund==='error')}).then(function(ok){SENDET=null;delete BU[n];if(istGebucht(n)(S))return true;delete G.T[n];merke();NICHT=t(ok?'fehl.kern':'fehl.hakt');return false})}
function ortHolen(l){if(G.ort&&G.ort.k===l.k)return;var N=S.naechster,A=root.AT3SPIEL;G.ort={k:l.k,name:N&&N.tag===l.tag&&N.arena||'',gr:0,stil:''};var g=G;
 try{var K=A&&A.karte&&A.karte();if(!K||!K.frage)return;K.frage('stadt',{k:l.k}).then(function(a){var r=a&&a.ort;if(r){g.ort.gr=r.g|0;if(!g.ort.name)g.ort.name=r.name||'';if(G===g)merke()}},function(){});
  K.frage('arena',{was:'platz',k:l.k}).then(function(a){a=a&&(a.arena||a);if(a&&a.stil){g.ort.stil=a.stil;if(G===g)merke()}},function(){})}catch(e){}}
// Dieselbe Arena wie bei den Gladiatoren (fremdarena-ui.js platzVon: Größe des Orts und Stufe), ohne Karte nach der Stufe
function arena(l){var o=G.ort||{},gr=o.gr>=4?Math.max(1,Math.min(4,o.gr-3)):[1,1,2,3,4][l.stufe-1]||1,A=root.AT3SPIEL,ws=A&&A.glad&&A.glad.wseed>>>0||1;return{klasse:gr,stufe:l.stufe,stil:o.stil||'stein',spiele:1,seed:(ws^Math.imul((l.k|0)+1,0x9e3779b1))>>>0}}

// ══════ Zettel am Spielfeld ══════
function belegt(){var K=root.AT3VB&&root.AT3VB.karten,U=root.L4U,T=root.L4TUT,H=D.getElementById('hr7z');try{return !!(O||VO||['hr4','hr7','hr8','tk13','tkRing'].some(function(i){return D.getElementById(i)})||H&&!H.hidden&&!H.classList.contains('klein')||K&&K.offen&&K.offen().length||U&&U.offen&&U.offen()||T&&T.laeuft&&T.laeuft()||D.querySelector('#ludus4 .l4rahmen > .l4karte:not([hidden])'))}catch(e){return false}}
var ZEIGT='';
function b(tu,s,rot,mehr){return'<button type="button" class="k'+(rot?' rot':'')+'" data-tu="'+tu+'"'+(mehr||'')+'>'+esc(s)+'</button>'}
function ort(){return G.ort&&G.ort.name||t('ort')}
function lebende(T){return(T.tiere||[]).filter(function(x){return !x.tot})}
function dran(){var o=S&&S.offen,l=lauf(S);return o&&l?l.tiere.filter(function(x){return x.id===o.auftrag.a.key||x.id===o.auftrag.b.key}):[]}
function zettelMalen(){if(!TX)return;var art=zettel(S,G),e=D.getElementById('tk12z'),T=turnier(S,G);
 if(!art||belegt()){if(e)e.hidden=true;return}
 var klein=(art==='wahl'||art==='naechster')&&G.zu===S.offen.n,L=art==='wahl'||art==='naechster'?dran():lebende(T),X=tote(T),MZ=L.length>1,name=und(L.map(function(h){return h.name})),w={name:name,ist:t(MZ?'sind':'ist'),hat:t(MZ?'haben':'hat'),ort:ort(),g:T.gold|0},k=[art,G.q,S.offen?S.offen.n:'',klein,T.gold|0,G.ort&&G.ort.name].join('|');
 if(e&&ZEIGT===k){e.hidden=false;return}ZEIGT=k;if(!e){stil();e=D.createElement('div');e.id='tk12z';e.setAttribute('role','status');D.body.appendChild(e);e.addEventListener('click',zettelTipp)}e.hidden=false;e.className=klein?'klein':'';
 if(klein){e.innerHTML='<button type="button" class="mk" data-tu="auf" aria-label="'+esc(t('z.auf',w))+'"><canvas width="64" height="46"></canvas></button>';bilder();return}
 var s1='',s2='',kn='',n=text32(G.q),l=lauf(S);
 if(art==='wahl'){s1=t('z.da',w);s2=t('z.da2',w,n);kn=(BLIND?'':b('sehen',t('k.sehen'),1))+b('ergebnis',t('k.ergebnis'),BLIND)}
 else if(art==='naechster'){w.runde=rundeName(l,l.ringe[S.offen.ring],S.offen.runde);s1=t('z.weiter',w);s2=t('z.weiter2');kn=b('seite',t('k.weiter'),1)}
 else if(art==='rechnet')s1=t('z.rechnet');
 else if(art==='nacht'){s1=t(X.length?'tot.weiter':'z.nacht',w);s2=X.length?'':t('z.nacht2');kn=b('seite',t('k.seite'),1)}
 else if(X.length){s1=X.map(function(x){return t(art==='heim'?'tot.war':'tot.satz',{name:x,ort:ort()})}).join(' ');s2=T.gold?t('tot.gold',w):'';kn=b('seite',t('k.seite'))}
 else if(art==='ergebnis'){s1=schlussSatz(T);s2=T.gold?t('z.goldweg',w):'';kn=b('seite',t('k.seite'),1)}
 else if(art==='kein')s1=t('z.kein',w);
 else{s1=t(T.gold?'z.heim':'z.heim0',w);s2=t('z.heim2',null,n)}
 if(art==='heim'||art==='kein')root.setTimeout(function(){if(G.q===T.q&&zettel(S,G)===art){G[art==='heim'?'heim':'ab']=1;merke();zettelMalen()}},16000);
 e.innerHTML='<div class="ob"><canvas width="132" height="74" aria-hidden="true"></canvas><div class="tx"><b>'+esc(t('form.'+T.form))+'</b><p>'+esc(s1)+'</p>'+(s2?'<small>'+esc(s2)+'</small>':'')+'</div>'+(art==='rechnet'?'':'<button type="button" class="x" data-tu="weg" aria-label="'+esc(t('k.weg'))+'">×</button>')+'</div>'+(kn?'<div class="kn">'+kn+'</div>':'');bilder()}
function zettelTipp(ev){var x=ev.target.closest('[data-tu]'),tu=x&&x.getAttribute('data-tu'),art=zettel(S,G);if(!tu)return;
 if(tu==='weg'){if(art==='wahl'||art==='naechster')G.zu=S.offen.n;else if(art==='nacht')G.na=1;else if(art==='heim')G.heim=1;else G.ab=1;merke();zettelMalen()}
 else if(tu==='auf'){G.zu=-1;merke();zettelMalen()}
 else{if(tu==='sehen'||tu==='ergebnis'){G.m=tu;merke()}seite()}}
// Wie weit das Turnier ging, in einem Satz je Tier (für die, die leben)
function schlussSatz(T){var l=T.ringe?T:null;return lebende(T).map(function(x){var E=G.E.filter(function(e){return e.id===x.id||e.zwei&&e.g===x.name}),e=E[E.length-1],R=l&&l.ringe.filter(function(r){return r.plaetze.some(function(p){return p.eigen&&p.id===x.id})})[0],p=R&&R.plaetze.map(function(q,i){return[q,i]}).filter(function(a){return a[0].eigen&&a[0].id===x.id})[0],sieg=l?!!p&&R.sieger===p[1]:x.platz===1;
  if(sieg&&T.form!=='bite')return t(T.form==='dinner'?'e.dinner':'e.ganz',{name:x.name})+(x.titel?' '+t('e.ehre',{name:x.name,titel:x.titel}):'');if(p&&p[0].auf||!l&&e&&e.s===0&&T.form!=='bite')return t('e.genug',{name:x.name});return e?kampfSatz(e.id===x.id?e:Object.assign({},e))[0]:''}).filter(function(s,i,L){return s&&L.indexOf(s)===i}).join(' ')}

// ══════ Tierbilder: der Malkern von The Beast Fair (rat.js, Zeichner aus 1.0): sechs Bilder gehen, eins steht ══════
var BILD={},MAL=null,RASSE=null,BW=176,BH=124,RAND={};      // Zelle des Malkerns, auf der Bühne Punkt für Punkt gezeigt
function BILDFREI(){RAND={};for(var k in BILD)if(BILD[k]&&BILD[k].close)BILD[k].close();BILD={}}
function schluessel(x){return x.klasse+'|'+x.rasse+'|'+x.seed}
function skript(n,da){return da()?Promise.resolve():new Promise(function(ok,no){var s=D.createElement('script');s.src=AT3+n+VV;s.onload=ok;s.onerror=function(){no(new Error(n))};D.head.appendChild(s)})}
// Fremde Tiere nennt der Auftrag mit der Kennung aus dem Tierkatalog, der Zeichner will die Rasse: Tabelle steht in fangtier/<Klasse>.js
function rassen(){return RASSE||(RASSE=Promise.all([['wolf','wolf'],['baer','baer'],['rind','rind'],['katze','katze']].map(function(d){return skript('fangtier/'+d[0]+'.js',function(){return !!(root.AT3FANGART&&root.AT3FANGART[d[1]])}).catch(function(){})})))}
function rasse(x){if(x.rasse)return x.rasse;var A=root.AT3FANGART&&root.AT3FANGART[x.klasse==='streuner'||x.klasse==='wildhund'?'hund':x.klasse],s=A&&A.sorten;return s&&Object.prototype.hasOwnProperty.call(s,x.sorte)?s[x.sorte]:x.sorte}
function bildVon(x){if(!x||!x.klasse)return null;return BILD[schluessel({klasse:x.klasse,rasse:rasse(x),seed:x.seed})]}
function will(x){if(!x||!x.klasse||!root.OffscreenCanvas)return;var r=rasse(x),k=schluessel({klasse:x.klasse,rasse:r,seed:x.seed});if(BILD[k])return;BILD[k]=1;
 if(!MAL)try{MAL=new root.Worker(AT3+'tierring/rat.js'+VV);MAL.n=0;MAL.onmessage=function(e){var d=e.data;if(d.erg){BILD[d.nr]=d.erg;fertigBild()}else if(root.console)console.warn('TK12 picture:',d.fehler);if(MAL&&--MAL.n<=0){MAL.terminate();MAL=null}};MAL.onerror=function(){if(MAL)MAL.terminate();MAL=null}}catch(e){return}
 MAL.n++;MAL.postMessage({tun:'bild',nr:k,klasse:x.klasse,rasse:r,seed:x.seed,weib:0,w:BW,h:BH})}
function fertigBild(){if(O)kachelnMalen();takt()}
function alleTiere(){var T=turnier(S,G),L=[];if(!T)return L;(T.tiere||[]).forEach(function(x){if(x.klasse)L.push(x)});(T.ringe||[]).forEach(function(R){R.plaetze.forEach(function(p){if(!p.eigen&&p.klasse)L.push(p)})});
 if(T.tiere&&!T.ringe&&G.L&&G.L.a)L.push(tierAus(G.L.a.a));return L}
function tierAus(a){return a&&a.klasse?{klasse:a.klasse,sorte:a.sorte,seed:a.seed}:null}
function bilder(){rassen().then(function(){alleTiere().forEach(will);takt()});if(!TAKT)TAKT=root.setInterval(takt,125);takt()}
// Stehbild ohne leeren Rand, einmal je Tier zugeschnitten: für Kacheln und Kästen
function knappBild(k){var B=BILD[k];if(!B||B===1)return null;if(RAND[k])return RAND[k];var c=D.createElement('canvas');c.width=BW;c.height=BH;c.getContext('2d').drawImage(B,6*BW,0,BW,BH,0,0,BW,BH);return RAND[k]=zuschnitt(c)}
function einpassen(g,k,w,h,li,rand){var c=knappBild(k);if(!c)return false;var m=Math.min((w-2*rand)/c.width,(h-2*rand)/c.height,2),a=Math.round(c.width*m),b=Math.round(c.height*m),x=Math.round((w-a)/2),y=h-rand-b;g.imageSmoothingEnabled=false;g.clearRect(0,0,w,h);if(li){g.save();g.translate(w,0);g.scale(-1,1);g.drawImage(c,w-x-a,y,a,b);g.restore()}else g.drawImage(c,x,y,a,b);return true}
function mal(g,B,f,x,y,w,h,li){g.imageSmoothingEnabled=false;if(li){g.save();g.translate(x+w,y);g.scale(-1,1);g.drawImage(B,f*BW,0,BW,BH,0,0,w,h);g.restore()}else g.drawImage(B,f*BW,0,BW,BH,x,y,w,h)}

// ══════ Bühne: der Stall unter der Arena ══════ gleiches Raster wie die Marktstände (2 Bildpunkte je Weltpunkt); Leute aus rennen/publikum.js
function R(g,f,x,y,w,h){g.fillStyle=f;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function hash(n){var x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
var GRUND={},DK='#24140a';
function grund(w,h,art){var k=w+'x'+h+art;if(GRUND[k])return GRUND[k];var c=D.createElement('canvas'),g=c.getContext('2d'),i,j,x,y,z,bo=h-Math.max(17,Math.round(h*.3)),St=['#6f675c','#7b7265','#666055','#837a6b'],Mo=['#5d6b3c','#6c7a45','#4e5b33'];c.width=w;c.height=h;
 R(g,'#3b352e',0,0,w,bo);for(y=0,i=0;y<bo;y+=9,i++)for(x=-(i%2)*8-Math.floor(hash(i)*4),j=0;x<w;j++){z=13+Math.floor(hash(i*13+j)*6);R(g,St[Math.floor(hash(i*7+j*3)*4)],x+1,y+1,z-1,8);R(g,'#958b7a',x+1,y+1,z-1,1);R(g,'#4d473d',x+1,y+8,z-1,1);if(hash(i+j*11)>.55)R(g,'#5a5348',x+3+hash(j)*7,y+3+hash(i)*3,3,1);if(hash(i*3+j*5)>.86)R(g,Mo[(i+j)%3],x+1,y+6,5+hash(j)*5,2);x+=z}
 R(g,'rgba(20,12,6,.28)',0,0,w,5);for(i=0;i<4;i++){x=w*hash(i*5+1);R(g,'rgba(110,34,22,.45)',x,bo-13-hash(i)*12,2,7);R(g,'rgba(110,34,22,.45)',x+4,bo-15-hash(i)*12,2,8);R(g,'rgba(110,34,22,.45)',x+8,bo-12-hash(i)*12,2,6)}
 R(g,DK,0,bo-1,w,1);R(g,'#b08f5a',0,bo,w,h-bo);for(i=0;i<w*1.1;i++){x=hash(i*3+2)*w;y=bo+hash(i*7+4)*(h-bo);R(g,['#c4a26a','#9a7a48','#b8965e','#8a6c3e'][i%4],x,y,2+hash(i)*4,1)}R(g,'rgba(40,24,10,.4)',0,bo,w,3);
 for(i=0;i<w/5;i++){x=hash(i*11+1)*w;y=bo+4+hash(i*17)*(h-bo-6);R(g,i%3?'#d8b95c':'#b8963c',x,y,5+hash(i)*5,1);R(g,'#8f7230',x+2,y+1,4,1)}      // Stroh
 for(i=0;i<3;i++){x=(i+.6)*w/3+hash(i*9)*20;y=h-6-hash(i)*5;R(g,DK,x-1,y-1,11,4);R(g,'#e9dfc4',x,y,9,2);R(g,'#e9dfc4',x-1,y-1,2,2);R(g,'#e9dfc4',x+8,y+1,2,2)}
 return GRUND[k]=c}
function schatten(g,x,y,b){R(g,'rgba(40,24,10,.34)',x-b,y-2,2*b,3);R(g,'rgba(40,24,10,.34)',x-b+4,y-3,2*b-8,5)}
function fackel(g,x,y,n){var f=n%4;R(g,DK,x-3,y+7,7,12);R(g,'#5f3d23',x-1,y+8,3,10);R(g,'#8a8f95',x-2,y+9,5,2);R(g,DK,x-4,y-1+(f===1?1:0),9,9);R(g,'#c8401c',x-3,y+(f===1?1:0),7,8);R(g,'#f0a53a',x-2,y+2+(f===2?1:0),5,6);R(g,'#ffe9a0',x-1+(f===3?1:0),y+4,3,4);R(g,'#c8401c',x-1+(f===2?1:0),y-4+(f&1),2,4)}
function eimer(g,x,y,n){R(g,DK,x-8,y-13,17,14);R(g,'#8f5a32',x-7,y-12,15,12);R(g,'#a87040',x-7,y-12,4,12);R(g,'#6b4a2c',x+4,y-12,4,12);R(g,'#8a8f95',x-7,y-9,15,1);R(g,'#8a8f95',x-7,y-3,15,1);R(g,'#5f8fb0',x-6,y-13,13,2);R(g,'#a8d0e0',x-6+n%8,y-13,3,1)}
// Haken mit Handtuch: hängt je nach Wahl hoch, mittig oder fast am Boden; ohne Handtuch bleibt nur der leere Nagel
function haken(g,x,bo,tu,n){R(g,DK,x-3,bo-40,7,50);R(g,'#7c5731',x-2,bo-39,5,48);R(g,'#a97c4c',x-2,bo-39,1,48);[45,35,15].forEach(function(v,i){var y=bo-36+i*13;R(g,DK,x+3,y,4,2);R(g,'#d8b04a',x-2,y,2,1)});if(!(tu>0))return;var y=bo-35+(tu>=45?0:tu>=25?1:2)*13,s=Math.round(Math.sin(n*.5)*1);R(g,DK,x+1,y-1,13,16);R(g,'#f0e8d0',x+2,y,11,14);R(g,'#cfc2a0',x+9,y,2,14);R(g,'#2f7fc0',x+2,y+9,11,1);R(g,'#2f7fc0',x+2,y+11,11,1);R(g,DK,x+3+s,y+14,9,2);R(g,'#f0e8d0',x+4+s,y+13,7,2)}
function gitter(g,x,y,w,h,vorn){var i;if(!vorn){R(g,'#17110c',x,y,w,h);for(i=0;i<w;i+=5)R(g,i%2?'#2a2018':'#221a13',x+i,y+3,3,h-6);R(g,'#b8963c',x+2,y+h-5,w-4,4);for(i=0;i<w/4;i++)R(g,i%2?'#d8b95c':'#8f7230',x+3+hash(i)*(w-9),y+h-6+hash(i*3)*4,5,1);return}
 for(i=0;i<=w;i+=9){R(g,DK,x+i-2,y-1,4,h+2);R(g,'#7f858c',x+i-1,y,2,h);R(g,'#b9bfc6',x+i-1,y,1,h);if(i%27===9)R(g,'#8a4a22',x+i-1,y+9+hash(i)*(h-20),2,5)}[y-4,y+h-1].forEach(function(q){R(g,DK,x-3,q-1,w+7,7);R(g,'#5b6168',x-2,q,w+5,5);R(g,'#8f969e',x-2,q,w+5,1)});for(i=4;i<w;i+=18)R(g,'#c9ced4',x+i,y-3,1,1)}
function tisch(g,x,y,w){R(g,'rgba(40,24,10,.34)',x-2,y-1,w+4,5);[x+4,x+w-8].forEach(function(q){R(g,DK,q-1,y-20,6,21);R(g,'#7c5731',q,y-20,4,20)});R(g,DK,x-1,y-30,w+2,18);R(g,'#e9dfc4',x,y-29,w,16);for(var i=0;i<w;i+=8)R(g,'#cbbd98',x+i,y-22,3,9);R(g,'#8e1f2a',x,y-16,w,2);R(g,'#fff8e4',x,y-29,w,2);
 [.2,.5,.8].forEach(function(p,j){var q=x+w*p;R(g,DK,q-9,y-33,19,4);R(g,'#b9bfc6',q-8,y-33,17,3);if(j===1){R(g,DK,q-7,y-41,15,9);R(g,'#d8dde2',q-6,y-40,13,8);R(g,'#f6f8fa',q-4,y-39,3,4);R(g,'#d8b04a',q-1,y-43,3,3)}else{R(g,'#8a8f95',q-12,y-32,1,6);R(g,'#8a8f95',q+11,y-32,1,6)}})}
// Tier auf der Bühne: die Zelle Punkt für Punkt (zwei Bildpunkte je Weltpunkt), Fußpunkt x, y
function tierBild(g,B,f,x,y,li){mal(g,B,f,Math.round(x-BW/4),Math.round(y-BH/2+3),BW/2,BH/2,li)}
function mondfenster(g,x,y,n){var i;x=Math.round(x);R(g,DK,x-1,y-1,32,30);R(g,'#8a8073',x,y,30,28);R(g,'#1a2340',x+3,y+3,24,22);R(g,'#e9e4c8',x+14,y+6,8,8);R(g,'#cfc7a0',x+16,y+11,3,2);R(g,'#1a2340',x+12,y+5,5,6);[[6,8],[9,17],[22,19]].forEach(function(p,j){if((n+j*9)%26>3)R(g,'#f6f0d0',x+p[0],y+p[1],1,1)});for(i=0;i<3;i++){R(g,DK,x+7+i*7,y+2,3,24);R(g,'#6d737a',x+8+i*7,y+2,1,24)}for(i=0;i<6;i++)R(g,'rgba(190,205,240,.07)',x-2-i*7,y+30+i*7,34,7)}
function kerze(g,x,y,n){var f=n%5;R(g,'rgba(255,214,120,.10)',x-26,y-34,53,34);R(g,'rgba(255,214,120,.12)',x-14,y-28,29,26);R(g,DK,x-8,y-3,17,5);R(g,'#6d5a48',x-7,y-2,15,3);R(g,DK,x-3,y-14,7,12);R(g,'#f0e8d0',x-2,y-13,5,11);R(g,'#cfc2a0',x+1,y-13,2,11);R(g,'#f0a53a',x-1,y-19+(f===2?1:0),3,5);R(g,'#ffe9a0',x,y-18+(f===4?1:0),1,3)}
function ratte(g,x,y,n){R(g,DK,x-1,y-6,12,7);R(g,'#8f8378',x,y-5,10,5);R(g,'#8f8378',x-3,y-4,4,3);R(g,'#d09088',x-4,y-3,1,1);R(g,'#d09088',x+10,y-2,6,1);R(g,'#6e645c',x+(n%2?2:4),y,2,1);R(g,'#e9dfc4',x-9,y-4,6,2);R(g,'#e9dfc4',x-10,y-5,2,4)}
function beutel(g,x,y){R(g,DK,x-8,y-12,17,13);R(g,DK,x-4,y-17,9,6);R(g,'#8f6a36',x-7,y-11,15,11);R(g,'#b98a4c',x-7,y-11,6,8);R(g,'#6b4a2c',x+4,y-8,4,8);R(g,'#c22a30',x-3,y-13,7,2);R(g,'#b98a4c',x-3,y-16,7,3);R(g,'#4a3408',x+8,y-3,6,4);R(g,'#f0cc5a',x+9,y-2,4,2);R(g,'#f0cc5a',x-11,y-1,4,2)}
function gangBild(n,i){var p=(n+i*23)%88;return p<26?p%6:6}      // steht, scharrt, steht
function zettelBild(g,w,h,T){var B=(T.tiere||[]).filter(function(x){return !x.tot}).map(bildVon).filter(function(x){return x&&x!==1}),n=ruhig()?0:TN,k=w<70,tot=tote(T).length;g.clearRect(0,0,w,h);g.drawImage(grund(w,h,''),0,0);if(!B.length&&G.L&&!tot){var x0=bildVon(tierAus(G.L.a.a));if(x0&&x0!==1)B=[x0]}
 if(!k&&!tot){fackel(g,14,14,n);fackel(g,w-15,14,n+2)}if(tot&&!k)kerze(g,B.length?w-20:w/2,h-8,n);
 B.slice(0,2).forEach(function(b0,i){var x=w/2+(B.length>1?(i?w*.24:-w*.24):0),y=h-(k?2:5)+(i?1:0);if(!k)schatten(g,x,y-1,28);tierBild(g,b0,ruhig()?6:gangBild(n,i),x,y,i>0)});if(T.gold&&!k&&!tot)beutel(g,16,h-5)}
// Leute hinter dem Seil: Bögen und Zeichnung aus der Rennansicht, eigene Schilder und Sprüche
var LEUTE=null,LADET=0;
function leuteHolen(){if(LEUTE||LADET)return;LADET=1;var q=text32(G.q);skript('rennen/ansicht.js',function(){return !!root.L4RENNEN}).then(function(){return root.L4RENNEN.leute()}).then(function(X){return X.laden({seed:q%997,licht:null,texte:{schilder:root.innerHeight<=720?TX.schilderKurz:TX.schilder,seil:TX.seil,ziel:TX.ziel,sprueche:TX.sprueche},zahl:7})}).then(function(P){LADET=0;if(!O){P.frei();return}LEUTE=P;P.tk=[P.schild([TX.tafeln.kaefig],{}),P.schild(TX.tafeln.tisch,{}),P.schild([TX.tafeln.nagel],{})];takt()},function(e){LADET=0;if(root.console)console.warn('TK12 crowd:',e&&e.message||e)})}
function leuteWeg(){if(LEUTE){LEUTE.frei();LEUTE=null}}
function lageFuer(c){var E=G.E[G.E.length-1];return{cam:4000+text32(G.q)%9*46,W:c.width,H:c.height,y0:652-Math.round(c.height*.63),t:ruhig()?0:TN/8%60,front:0,phase:E&&E.s===0&&!E.zwei?2:0,stuerze:[],ziel:4000+c.width/2,sieg:null,still:ruhig(),oben:2,seed:text32(G.q)%997}}
function buehne(c,T){var g=c.getContext('2d'),w=c.width/2,h=c.height/2,n=ruhig()?0:TN,l=T.ringe?T:null,o=l&&S.offen,bo=h-Math.max(17,Math.round(h*.3)),X=tote(T).length,nacht=l&&l.st==='nacht',i;g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.drawImage(grund(w,h,''),0,0,c.width,c.height);
 var ich=o?dran():lebende(T),A=ich.map(bildVon).filter(function(x){return x&&x!==1}),a=o&&o.auftrag;if(!ich.some(function(x){return x.klasse})&&G.L&&!X){var x0=bildVon(tierAus(G.L.a.a));if(x0&&x0!==1)A=[x0]}
 if(X){g.setTransform(2,0,0,2,0,0);R(g,'rgba(10,6,4,.35)',0,0,w,h);kerze(g,w/2,h-7,n);if(A[0]&&o){schatten(g,w*.2,h-5,28);tierBild(g,A[0],6,w*.2,h-4)}g.setTransform(1,0,0,1,0,0);return}
 g.setTransform(2,0,0,2,0,0);if(nacht)mondfenster(g,w*.62,7,n);fackel(g,9,9,n);fackel(g,w-10,9,n+2);
 if(LEUTE&&!nacht){g.setTransform(1,0,0,1,0,0);LEUTE.hinten(g,lageFuer(c));g.setTransform(2,0,0,2,0,0)}
 var m=A.length>1&&(!o||a.b.key===(ich[1]&&ich[1].id))?2:1,rechts=o&&m===1,mann=o&&a.form==='mann',kw=80,kh=Math.min(52,h-18),kx=w-kw-5,ky=h-kh-7,ganz=function(q,x,y){if(!LEUTE)return;g.setTransform(1,0,0,1,0,0);LEUTE.ganz(g,LEUTE.tk[q],x*2-LEUTE.tk[q].width,y*2);g.setTransform(2,0,0,2,0,0)};
 if(rechts&&!mann){var F=l.ringe[o.ring],p=F&&F.plaetze[F.b],B=p&&bildVon(p);R(g,'rgba(40,24,10,.34)',kx-5,h-6,kw+10,5);gitter(g,kx,ky,kw,kh,0);if(B&&B!==1)tierBild(g,B,ruhig()?6:gangBild(n,3),kx+kw/2,h-8,1);gitter(g,kx,ky,kw,kh,1);ganz(0,kx+kw/2,ky-15)}
 if(mann){tisch(g,w-88,h-5,78);ganz(1,w-49,h-32)}
 A.slice(0,2).forEach(function(b0,j){var x=rechts?w*.22:A.length>1?(j?w*.77:w*.24):w*.34;schatten(g,x,h-5,28);tierBild(g,b0,ruhig()||nacht?6:gangBild(n,j),x,h-4,j>0)});
 if(o&&a.sorte!=='rind')haken(g,Math.round(w*(rechts?.47:.5)),bo+7,O&&O.wahl&&O.wahl[0]!=null?O.wahl[0]:FAIR,n);else eimer(g,w*.55,h-6,n>>2);if(T.gold)beutel(g,w*(rechts?.52:.66),h-4);
 if(!ruhig()){i=n%112;if(i<46)ratte(g,w+10-i*(w+34)/46,bo+6,n);var fx=w*.45+Math.sin(n*.31)*30+Math.sin(n*.9)*6,fy=bo-12+Math.cos(n*.43)*13;R(g,'#1a1a1a',fx,fy,2,2);R(g,'#cfd6dc',fx+(n%2?2:-2),fy-1,2,1)}
 if(nacht){R(g,'rgba(12,16,40,.4)',0,0,w,h);R(g,'rgba(255,190,90,.10)',0,0,46,60);R(g,'rgba(255,190,90,.12)',0,0,28,42);R(g,'rgba(255,190,90,.10)',w-46,0,46,60);R(g,'rgba(255,190,90,.12)',w-28,0,28,42);fackel(g,9,9,n);fackel(g,w-10,9,n+2);for(i=0;i<3;i++){var zz=(n/5+i*3)%9,za=1-zz/9,zx=w*.34+30+zz*1.6,zy=h-44-zz*2.2;R(g,'rgba(247,240,222,'+za+')',zx,zy,5,1);R(g,'rgba(247,240,222,'+za+')',zx+2,zy+1,1,1);R(g,'rgba(247,240,222,'+za+')',zx,zy+2,5,1)}}
 g.setTransform(1,0,0,1,0,0)}
function takt(){var z=D.getElementById('tk12z'),sicht=z&&!z.hidden;if(!sicht&&!O){if(TAKT){root.clearInterval(TAKT);TAKT=0}return}if(D.hidden)return;if(!ruhig())TN++;var T=turnier(S,G);if(!T)return;
 if(sicht){var c=z.querySelector('canvas'),g=c&&c.getContext('2d');if(g){g.imageSmoothingEnabled=false;zettelBild(g,c.width,c.height,T)}}
 if(O&&O.buehne)buehne(O.buehne,T);if(O)kopfMalen()}

// ══════ Die Seite: was war, wer kommt, wann fliegt das Handtuch ══════
function seite(){if(!TX||!turnier(S,G))return;stil();halt(true);if(!O){var e=D.createElement('div');e.id='tk12';e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.tabIndex=-1;D.body.appendChild(e);O={el:e,k:'',wahl:null,wn:-1,sicher:0,wort:'',alt:D.activeElement};e.addEventListener('click',seiteTipp);root.addEventListener('keydown',taste,true);e.focus({preventScroll:true})}
 G.zu=-1;O.k='';zettelMalen();kopfLaden();waage();seiteMalen();bilder();if(!tote(turnier(S,G)).length)leuteHolen()}
function seiteZu(still){if(!O)return;var o=O;O=null;leuteWeg();root.removeEventListener('keydown',taste,true);o.el.remove();if(still)return;NICHT='';var l=lauf(S);if(l&&l.st==='heim')G.ab=1;else if(l&&l.st==='nacht')G.na=1;if(!l)G.heim=1;merke();if(!LAEUFT)halt(false);if(o.alt&&o.alt.focus)try{o.alt.focus({preventScroll:true})}catch(e){}zettelMalen()}
function taste(e){if(e.key==='Escape'&&O&&!VO){e.preventDefault();e.stopPropagation();seiteZu()}}
// Waage und Gänge: einmal laden, sobald die Seite aufgeht
var WL=0;function waage(){if(WL)return;WL=1;Promise.all([skript('tierwaage.js',function(){return !!root.AT3TIERWAAGE}),skript('tierring/mann.js',function(){return !!root.AT3TIERMANN})]).then(function(){if(O){O.k='';seiteMalen()}},function(){WL=0})}
// Quintus: Kopf aus dem Bildbogen des Komitees (wie rat.js)
var KOPF=null;function kopfLaden(){if(KOPF)return;Promise.all([root.fetch(AT3+'komitee/synergus.json'+VV).then(function(r){return r.json()}),new Promise(function(ok,no){var i=new root.Image();i.onload=function(){ok(i)};i.onerror=no;i.src=AT3+'komitee/synergus.png'+VV})]).then(function(r){KOPF={j:r[0],img:r[1]};kopfMalen()}).catch(function(){})}
function kopfMalen(){var q=O&&O.el.querySelector('.qu canvas');if(!q||!KOPF)return;var still=ruhig()||tote(turnier(S,G)).length,n=TN,j=KOPF.j,redet=!still&&n-O.seit<28,fo=j.folgen[redet?'reden':n%96>84&&!still?'zaehne':'stehen'],b0=j.b[fo.b[still?0:n%fo.b.length]],ge=b0[10]||[0,-88],z=2,g=q.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#3a2616';g.fillRect(0,0,112,112);g.drawImage(KOPF.img,b0[0],b0[1],b0[2],b0[3],Math.round(-(b0[4]+ge[0]-28+4)*z),Math.round(-(b0[5]+ge[1]-28-2)*z),b0[2]*z,b0[3]*z)}
function besitzer(p){var id=String(p&&p.id||'').match(/^[a-z]+/),e=id&&TF&&TF.gegner[id[0]];return e||null}
function quintus(o,T){var n=text32(G.q)+G.E.length*3,E=G.E[G.E.length-1],F=TF&&TF.quintus,w,s=o&&o.auftrag.sorte,L;if(!F)return'';
 if(o){w={name:dran().map(function(x){return x.name})[0]||''};if(O.wahl&&O.wahl.indexOf(0)>=0)L=F.ohnetuch;else if(s!=='hund'&&o.auftrag.a.hp<65&&G.E.length)return t(T.form==='dinner'?'q.nimm':'q.matt',w,n);else L=E&&E.s===0&&n%2?F.sieg:F[s]}
 else if(E){w={name:E.nm};L=E.s===0?F.sieg:F.niederlage}return L&&L.length?fuell(L[n%L.length],w):''}
function tierBox(x,ich,mehr){return'<div class="ti'+(ich?' ich':'')+'"><canvas width="320" height="112" data-bild="'+esc(x.klasse?schluessel({klasse:x.klasse,rasse:rasse(x),seed:x.seed}):'')+'"'+(ich?'':' data-li="1"')+'></canvas><b>'+esc(x.name)+'</b><small>'+esc((x.kg?t('t.kg',{n:x.kg>=10?Math.round(x.kg):x.kg})+' · ':'')+t('t.hp',{n:x.hp}))+'</small>'+(mehr?'<small class="be">'+esc(mehr)+'</small>':'')+'</div>'}
function wahlFuer(o){var a=o.auftrag,l=lauf(S),zwei=l.ids.indexOf(a.b&&a.b.key)>=0,L=tuecher(a.sorte,o.ab);if(O.wn!==o.n){O.wn=o.n;O.sicher=0;O.wahl=(zwei?[a.a.key,a.b.key]:[a.a.key]).map(function(id,i){return vorgabe(L,l.tuch&&l.tuch[id])})}return{L:L,zwei:zwei}}
function fragen(o,l){var a=o.auftrag,R0=l.ringe[o.ring],w=wahlFuer(o),ich=R0.plaetze[R0.a],geg=R0.plaetze[R0.b],T1=l.tiere.filter(function(x){return x.id===a.a.key})[0]||{},A=Object.assign({},T1,{hp:a.a.hp}),mann=a.form==='mann',h='<section class="fr"><h2>'+esc(rundeName(l,R0,o.runde))+'</h2><div class="pa">'+tierBox(A,1);
 if(mann)h+='<div class="ti"><div class="ma n'+a.b.length+'">'+a.b.map(function(v,i){return'<button type="button" data-mann="'+i+'" aria-label="'+esc(t('t.mann'))+'"><canvas width="248" height="208"></canvas></button>'}).join('')+'</div><b class="mn">'+esc(t('t.viele',{n:a.b.length,maenner:t(a.b.length>1?'t.maenner':'t.mann')}))+'</b></div>';
 else if(w.zwei)h+=tierBox(Object.assign({},l.tiere.filter(function(x){return x.id===a.b.key})[0]||{},{hp:a.b.hp}),1);else{var be=besitzer(geg);h+=tierBox({name:geg.name,klasse:geg.klasse,sorte:geg.sorte,seed:geg.seed,kg:geg.kg,hp:a.b.hp},0,geg.besitzer+(be?'. '+be.satz:''))}
 h+='</div>';
 if(!w.L.length)h+='<p class="hr">'+esc(t('h.rind'))+'</p>';else{h+='<h3>'+esc(t('h.frage'))+'</h3>';(w.zwei?[0,1]:[0]).forEach(function(s){var id=s?a.b.key:a.a.key,x=l.tiere.filter(function(y){return y.id===id})[0]||{};if(w.zwei)h+='<p class="we">'+esc(x.name)+'</p>';
   h+='<div class="hw n'+w.L.length+'" role="radiogroup">'+w.L.map(function(tu){var u=s?Object.assign({},o,{auftrag:Object.assign({},a,{a:a.b,b:a.a})}):o,c=aussicht(root.AT3TIERWAAGE,root.AT3TIERMANN,u,R0,l,x.kg,tu),tod=c?c.tod:null,hahn=a.sorte==='hahn'&&tu,an=O.wahl[s]===tu;
    return'<button type="button" class="k'+(an?' an':'')+(tu?'':' ohne')+'" role="radio" aria-checked="'+an+'" data-hw="'+s+','+tu+'"><b>'+esc(hahn?t('h.hahn'):t('h.'+tu))+(tu&&!hahn?' <i>'+esc(t('h.unter',{n:tu}))+'</i>':'')+'</b><small>'+esc(hahn?t('h.hahnt'):t('h.'+tu+'t'))+'</small>'+(tod==null?'':'<small class="to">'+esc(tod>=.01?t('h.tod',{p:pro(tod)}):t(mann||tu===15?'h.tod0':'h.sicher'))+'</small>')+'</button>'}).join('')+'</div>'});
  if(o.ab)h+='<p class="hr">'+esc(t('h.haus',{n:o.ab}))+'</p>'}
 var c0=w.zwei?null:aussicht(root.AT3TIERWAAGE,root.AT3TIERMANN,o,R0,l,ich.kg,O.wahl[0]);if(c0)h+='<p class="au">'+esc(t('h.sieg',{p:pro(c0.sieg)}))+'</p>';return h+'</section>'}
// Baum: oben das Finale, unten die erste Runde. Antippen nennt Namen und Besitzer
function baum(R0,i,l){var P=R0.plaetze,B=R0.baum,h='',r,n=P.length,Z=[],k;if(l.form==='bite')return'';for(k=n,r=0;k>1;k=Math.ceil(k/2),r++)Z.push([r,k]);
 Z.reverse().forEach(function(z){var L=B[z[0]]||[],fest=!!B[z[0]],reihe=[],j;for(j=0;j<z[1];j++)reihe.push(L[j]==null?-1:L[j]);var naechst=B[z[0]+1];h+='<p>'+esc(rundeName(l,{baum:[Array(z[1]).fill(0)]},0))+'</p>';for(j=0;j<reihe.length;j+=8)h+='<div class="re">'+reihe.slice(j,j+8).map(function(q,m){if(q<0)return'<span class="le"></span>';var p=P[q],raus=p.raus===z[0]+1||naechst&&naechst.indexOf(q)<0,jetzt=l.st==='da'&&!R0.zu&&R0.runde===z[0]&&(q===R0.a||q===R0.b);
   return'<button type="button" class="'+(p.eigen?'ich ':'')+(raus?'raus ':'')+(jetzt&&!p.eigen?'geg ':'')+(m%2?'':'li')+'" data-kachel="'+i+','+q+'" aria-label="'+esc(p.name)+'">'+(p.eigen&&p.tot?'':'<canvas width="76" height="76" data-bild="'+esc(bildSchl(p,l))+'"></canvas>')+'</button>'}).join('')+'</div>'});return'<section class="ba"><h2>'+esc(t('t.baum'))+'</h2>'+h+'<p class="wo" aria-live="polite">'+esc(O.ba===i&&O.wort||'')+'</p></section>'}
function bildSchl(p,l){var x=p.eigen?l.tiere.filter(function(y){return y.id===p.id})[0]:p;return x&&x.klasse?schluessel({klasse:x.klasse,rasse:rasse(x),seed:x.seed}):''}
function gaenge(R0,l){var M=root.AT3TIERMANN,T1=l.tiere.filter(function(x){return x.id===R0.plaetze[0].id})[0],Gg=T1?gaengeVon(M,R0.sorte,T1.kg,l.stufe):null,p=preise(R0,l),e=R0.siege;return[0,1,2].map(function(i){var n=Gg&&Gg[i]?Gg[i].maenner.length:0,st=i<e?'da':i===R0.runde&&!R0.zu?'jetzt':R0.zu?'aus':'offen',g=p?p[i]:'';return{name:t('gang.'+i),st:st,text:st==='da'?t('t.gangda',{g:g}):st==='aus'&&i===e&&G.E.some(function(x){return x.r===i&&x.s!==0})?t('t.gangaus'):n?t('t.gang',{n:n,maenner:t(n>1?'t.maenner':'t.mann'),g:g}):''}})}
// Preis je Gang: 1, 2, 3 mal der Grundpreis der Arena; er steht im Termin (naechster), sonst aus dem Gold des Rings
function preise(R0,l){var N=S.naechster,r=N&&N.tag===l.tag?N.ringe.filter(function(x){return x.sorte===R0.sorte})[0]:null,f=r&&r.formen.filter(function(x){return x.form===l.form})[0];if(f){G.pr=G.pr||{};G.pr[R0.sorte]=f.preis;return f.preis}return G.pr&&G.pr[R0.sorte]||null}
function menue(R0,l){return'<section class="ba"><h2>'+esc(t('t.gaenge'))+'</h2><div class="ga">'+gaenge(R0,l).map(function(g){return'<span class="'+g.st+'"><b>'+esc(g.name)+'</b><i>'+esc(g.text)+'</i></span>'}).join('')+'</div></section>'}
function seiteMalen(){var T=turnier(S,G);if(!O||!T)return;var l=lauf(S),o=l&&l.st==='da'?S.offen:null,wartet=!!(O.wartet||S.offen&&(S.offen.rechnet||gewaehlt(S,G))),X=tote(T);if(o&&!wartet)wahlFuer(o);
 var k=JSON.stringify([l&&l.st,o&&o.n,wartet,NICHT,T.gold,G.E.length,O.wahl,O.sicher,O.wort,G.ort&&G.ort.name,!!root.AT3TIERWAAGE,!!root.AT3TIERMANN,T.tiere.map(function(x){return x.hp})]);if(k===O.k)return;O.k=k;
 var in0=O.el.querySelector('.in'),y=in0?in0.scrollTop:0,neu=O.zn!==G.E.length+'|'+(o?o.n:'')+(l&&l.st),h='',fu='',n=text32(G.q)+G.E.length,E=G.E[G.E.length-1],kopf=[],L=lebende(T),w={name:und((o?dran():L).map(function(x){return x.name})),ist:t((o?dran():L).length>1?'sind':'ist'),ort:ort()};O.zn=G.E.length+'|'+(o?o.n:'')+(l&&l.st);if(neu)O.seit=TN;
 // Was war
 if(X.length){X.forEach(function(x){kopf.push('<p class="gr">'+esc(t('tot.satz',{name:x}))+'</p>')});if(l&&l.st==='heim')kopf.push('<p>'+esc(t('tot.heim',{tag:Math.ceil(l.heim/TAG)}))+'</p>');if(T.gold)kopf.push('<p>'+esc(t(l?'tot.gold':'t.war',{g:T.gold}))+'</p>');if(o)kopf.push('<p>'+esc(t('tot.weiter',w))+'</p>')}
 else{var schluss=!l||l.st==='heim',gross=schluss?schlussSatz(T):'',a=E?kampfSatz(E):null;if(gross&&(!a||gross.indexOf(a[0])<0))kopf.push('<p class="gr">'+esc(gross)+'</p>');if(a)kopf.push('<p class="'+(kopf.length?'':'gr')+'">'+esc(a[0])+'</p><p>'+esc(a[1]+(o?T.gold?' '+t('t.gold',{g:T.gold}):'':' '+a[2])+(o&&l.form==='dinner'&&T.gold?' '+t('t.halb'):''))+'</p>');else if(o)kopf.push('<p class="gr">'+esc(t('t.da',w))+'</p>');
  if(l&&l.st==='nacht')kopf.push('<p>'+esc(t('t.nacht'))+'</p>');if(schluss||l.st==='nacht'&&T.gold)kopf.push('<p>'+esc(!l?t(T.gold?'t.war':'t.war0',{g:T.gold}):l.st==='heim'?t(T.gold?'t.goldheim':'t.leer',{g:T.gold,tag:Math.ceil(l.heim/TAG)}):t('t.gold',{g:T.gold}))+'</p>')}
 if(NICHT)kopf.push('<p class="fe">'+esc(NICHT)+'</p>');if(wartet)kopf=['<p class="gr wart" role="status">'+esc(t('t.laeuft',null,n))+'</p>'];
 var kn='';if(!wartet){if(E&&!X.length&&G.L&&G.L.n===E.n&&!BLIND)kn+=b('nochmal',t('k.nochmal'));if(o&&(G.E.length||X.length))dran().forEach(function(x,i,A){if(G.E.some(function(e){return e.id===x.id||e.g===x.name})||X.length)kn+=b('genug',l.form==='dinner'&&T.gold?t('k.gold',{g:T.gold}):t('k.genug')+(A.length>1?': '+x.name:''),0,' data-id="'+esc(x.id)+'"')})}
 h+='<section class="ks">'+kopf.join('')+(kn?'<div class="kk">'+kn+'</div>':'')+'</section>';
 // Wer kommt, und die eine Frage
 if(o&&!wartet)h+=fragen(o,l);
 var q=X.length?t('tot.quintus'):quintus(o,T);if(q&&!wartet)h+='<section class="qu"><canvas width="112" height="112" aria-hidden="true"></canvas><p>'+esc(t('q.sagt'))+' “'+esc(q)+'”</p></section>';
 if(l)l.ringe.forEach(function(R0,i){if(R0.plaetze.length)h+=l.form==='dinner'?menue(R0,l):baum(R0,i,l)});
 if(o&&!wartet){var m=G.m||'sehen',ohne=O.sicher;if(ohne){var c=aussicht(root.AT3TIERWAAGE,root.AT3TIERMANN,ohneWer(o),l.ringe[o.ring],l,ohneKg(o,l),0);fu='<div class="si" role="alertdialog"><p>'+esc((c?t('h.sicherfrage',{p:pro(c.tod),name:ohneName(o,l)})+' ':'')+t('h.sicherfrage2',{name:ohneName(o,l)}))+'</p><div>'+b('doch',t('k.doch'))+b('ja',t('k.ohne'),1)+'</div></div>'}
  else fu=BLIND?b('los-ergebnis',t('k.ergebnis'),1):m==='sehen'?b('los-ergebnis',t('k.ergebnis'))+b('los-sehen',t('k.sehen'),1):b('los-sehen',t('k.sehen'))+b('los-ergebnis',t('k.ergebnis'),1)}
 else fu=wartet?'':b('zu',t('k.fertig'),1);
 O.el.setAttribute('aria-label',t('form.'+T.form));
 O.el.innerHTML='<div class="bl"><header><h1>'+esc(t('form.'+T.form))+'</h1><span>'+esc(t('t.tag',{n:T.tag}))+' · '+esc(t('t.stufe',{n:T.stufe}))+'</span><button type="button" class="k x" data-tu="zu" aria-label="'+esc(t('k.fertig'))+'">×</button></header><canvas class="bu12" role="img" aria-label="'+esc(t('t.bild'))+'"></canvas><div class="in">'+h+'</div><div class="fu">'+fu+'</div></div>';
 O.el.querySelector('.in').scrollTop=neu?0:y;var c1=O.el.querySelector('.bu12');c1.width=c1.clientWidth*2;c1.height=c1.clientHeight*2;O.buehne=c1;kachelnMalen();if(o&&o.auftrag.form==='mann')koepfe(o);takt()}
function ohneWer(o){var a=o.auftrag;return O.wahl[0]===0?o:Object.assign({},o,{auftrag:Object.assign({},a,{a:a.b,b:a.a})})}
function ohneTier(o,l){var id=O.wahl[0]===0?o.auftrag.a.key:o.auftrag.b.key;return l.tiere.filter(function(x){return x.id===id})[0]||{}}
function ohneName(o,l){return ohneTier(o,l).name||''}function ohneKg(o,l){return ohneTier(o,l).kg}
function kachelnMalen(){if(!O)return;[].forEach.call(O.el.querySelectorAll('canvas[data-bild]'),function(c){var k=c.getAttribute('data-bild');if(c._b||!BILD[k]||BILD[k]===1)return;c._b=einpassen(c.getContext('2d'),k,c.width,c.height,c.hasAttribute('data-li'),4)})}
// Die Männer des Gangs: echte Gesichter (nahbild im Kampfkern), einmal je Gang; bis sie da sind, steht der Umriss
var MANN={};
function koepfe(o){var a=o.auftrag,key=o.n+'|'+G.q;if(MANN.key!==key)O.mn=null;if(MANN.key===key){MANN.L.forEach(malKopf);return}MANN={key:key,L:[]};var M=MANN;
 Promise.all([['AT3HERRSCHER','herrscher.js'],['AT3STADTFIGUR','stadtfigur.js'],['AT3FREMDARENAUI','fremdarena-ui.js'],['AT3ARENASTUFE','arenastufe.js'],['AT3GESICHT','gesicht.js'],['AT3Kampf','kampfanschluss.js'],['AT3TIERMANN','tierring/mann.js']].map(function(d){return skript(d[1],function(){return !!root[d[0]]})}))
 .then(function(){return root.AT3FREMDARENAUI.laden(function(f){return root.fetch(AT3+f+VV).then(function(r){return r.json()})})}).then(function(){return a.b.reduce(function(p,v,i){return p.then(function(){if(MANN!==M||!O)return;var K=root.AT3TIERMANN.mann(v),kn=root.AT3GESICHT.knapp(K.g,Object.keys(K.g.enemyGear&&K.g.enemyGear.armor||{}).map(function(k){return K.g.enemyGear.armor[k]}));M.L[i]={i:i,name:K.name};malKopf(M.L[i]);
   return root.AT3Kampf.nahbild({id:'tk12',g:kn,gs4:1,t:0,yaw:0,eng:1,ku:kn.ku,mood:'calm'},AT3,V).then(function(r){if(!r||!r.bild)return;var c=D.createElement('canvas');c.width=248;c.height=208;c.getContext('2d').drawImage(r.bild,36,0,248,208,0,0,248,208);r.bild.close();M.L[i].c=c;malKopf(M.L[i])})})},Promise.resolve())}).catch(function(e){if(root.console)console.warn('TK12 faces:',e)})}
function malKopf(m){var e=O&&m&&O.el.querySelector('[data-mann="'+m.i+'"]');if(!e)return;var c=e.querySelector('canvas');if(m.c)c.getContext('2d').drawImage(m.c,0,0);e.setAttribute('aria-label',m.name);e.title=m.name;if(O.mn===m.i||S.offen&&S.offen.auftrag.b.length===1){var q=O.el.querySelector('.mn');if(q)q.textContent=m.name}}
function seiteTipp(ev){var x=ev.target.closest('[data-tu],[data-hw],[data-kachel],[data-mann]'),l=lauf(S),o=S&&S.offen;if(!x){if(ev.target.className==='bu12')buehneTipp(ev);return}
 var tu=x.getAttribute('data-tu'),hw=x.getAttribute('data-hw'),ka=x.getAttribute('data-kachel');
 if(x.hasAttribute('data-mann')){O.mn=+x.getAttribute('data-mann');malKopf(MANN.L&&MANN.L[O.mn])}
 else if(hw){hw=hw.split(',');O.wahl[+hw[0]]=+hw[1];O.sicher=0;seiteMalen()}
 else if(ka&&l){ka=ka.split(',');var p=l.ringe[+ka[0]].plaetze[+ka[1]],be=p.eigen?null:besitzer(p);O.ba=+ka[0];O.wort=p.eigen&&p.tot?t('t.kacheltot',{name:p.name}):t(p.eigen?'t.kachelich':'t.kachel',{name:p.name,kg:p.kg>=10?Math.round(p.kg):p.kg,besitzer:p.besitzer})+(p.raus?' '+t('t.raus'):be?' '+be.macke:'');seiteMalen()}
 else if(tu==='zu')seiteZu();else if(tu==='nochmal')nochmal();else if(tu==='genug')genug(x.getAttribute('data-id'));
 else if(tu==='doch'){O.wahl=O.wahl.map(function(v){return v||FAIR});O.sicher=0;seiteMalen()}
 else if(tu==='ja')los(O.sicher);
 else if(tu&&tu.slice(0,4)==='los-'&&o){var m=tu.slice(4);if(O.wahl.indexOf(0)>=0&&tuecher(o.auftrag.sorte,o.ab).length){O.sicher=m;seiteMalen()}else los(m)}}
function buehneTipp(ev){var c=O.buehne,q=c.getBoundingClientRect(),x=(ev.clientX-q.left)*c.width/q.width,y=(ev.clientY-q.top)*c.height/q.height;if(LEUTE&&!tote(turnier(S,G)).length){LEUTE.antippen(x,Math.min(y,c.height*.5),lageFuer(c));takt()}}
function genug(id){var k=kern(),l=lauf(S);if(!k||!l||O.wartet)return;O.wartet=1;NICHT='';var st=JSON.stringify([l.st,S.offen&&S.offen.n]),o=O;seiteMalen();k.befehl('tkGenug',{q:G.q,id:id});weiterBis(function(S){var l=lauf(S);return !l||JSON.stringify([l.st,S.offen&&S.offen.n])!==st}).then(function(){o.wartet=0;if(O===o){O.k='';seiteMalen()}})}

// ══════ In den Ring ══════
function los(m){var o=S.offen,l=lauf(S);if(!o||VO||O&&O.wartet)return;var a=JSON.parse(JSON.stringify(o.auftrag)),w=O.wahl.slice(),zwei=w.length>1,T=zwei?w:w[0];a.halt=null;a.tuch=a.form==='mann'?[w[0]]:[w[0],zwei?w[1]:a.tuch[1]];
 if(a.sorte==='rind'){T=null;a.tuch=o.auftrag.tuch}      // Rinder: nichts gewählt, nichts geändert
 G.T[o.n]={t:T,h:null,s:kennung(o.auftrag)};if(!BLIND)G.m=m;NICHT='';O.sicher=0;var P=paket(o,l,a);G.L=P;merke();
 if(m!=='sehen'||BLIND){O.k='';seiteMalen();buche(o.n).then(nachher);return}
 zeige(P,o.n)}
// Alles, was die Ansicht braucht, als Daten: So lässt sich der letzte Kampf auch nach dem Neuladen noch einmal ansehen
function paket(o,l,a){var R0=l.ringe[o.ring],A=R0.plaetze[R0.a],B=R0.plaetze[R0.b],mann=a.form==='mann',r=rundeName(l,R0,o.runde);return{n:o.n,a:a,titel:t('form.'+l.form),runde:mann?'':r,namen:[A.name,mann?t('gang.'+o.runde):B.name],besitzer:mann?null:[null,B.eigen?null:B.besitzer],kg:mann?[A.kg]:[A.kg,B.kg],arena:arena(l),ring:o.ring}}
// Baum für die Ansicht: oben die laufende Runde, darunter die davor; im Dinner Theatre die drei Gänge
function baumFuer(P){var l=lauf(S),R0=l&&l.ringe[P.ring];if(!R0||l.form==='bite')return null;if(l.form==='dinner')return{gaenge:gaenge(R0,l)};if(R0.zu||l.st!=='da')return null;
 var r=R0.runde,cache={},pl=R0.plaetze.map(function(p,i){return{name:p.name,ich:p.eigen?1:0,get bild(){return cache[i]||(cache[i]=knappBild(bildSchl(p,l)))}}});
 return{plaetze:pl,reihen:r?[R0.baum[r],R0.baum[r-1]]:[[],R0.baum[0].length>8?halbe(R0):R0.baum[0]],jetzt:[R0.a,R0.b]}}
function halbe(R0){var L=R0.baum[0],i=L.indexOf(R0.a);return i<8?L.slice(0,8):L.slice(8)}
function zuschnitt(c){var g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height).data,x0=c.width,x1=-1,y0=c.height,y1=-1,x,y;for(y=0;y<c.height;y++)for(x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>60){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x1<0)return c;var o=D.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(c,-x0,-y0);return o}
function ansicht(){return skript('tierring/ansicht.js',function(){return !!root.L4TIERRING})}
function zeige(P,n){var v=VO={n:n,fertig:false},gesehen=null,bm=baumFuer(P);zettelMalen();halt(true);if(O)O.el.classList.add('hinten');
 ansicht().then(function(){var X=root.L4TIERRING;return X.zeige({auftrag:P.a,arena:P.arena,namen:P.namen,titel:P.titel,runde:P.runde,besitzer:P.besitzer,kg:P.kg,baum:bm,soll:X.rechne(P.a),
   sofort:function(r){gesehen=r;v.fertig=true;if(r.halt!=null&&G.T[n]){G.T[n].h=r.halt;P.a.halt=r.halt;G.L=P;merke()}buche(n)}})}).then(function(r){if(r.ende==='ungleich')NICHT=t('fehl.ungleich')},function(e){if(root.console)console.warn('TK12:',e&&e.message||e);NICHT=t('fehl.bild')})
 .then(function(){v.fertig=true;if(VO===v)VO=null;if(O){O.el.classList.remove('hinten');O.k='';seiteMalen()}else seite();return buche(n)}).then(function(ok){if(ok&&gesehen&&gesehen.erg&&!gleich(n,gesehen.erg)){if(root.console)console.warn('TK12: gebucht anders als gesehen',JSON.stringify(gesehen.erg).slice(0,400));NICHT=t('fehl.ungleich')}nachher()})}
// Das Gesehene gegen das Buch: Sieger, Ende, Zeit, Gesundheit und Tod
function gleich(n,r){var e=G.E.filter(function(x){return x.n===n})[0];return !!e&&e.s===r.sieger&&e.ende===r.ende&&e.z===Math.round(r.zeit*10)/10&&e.hp===Math.round(r.a.hp)&&e.tot===(r.a.tot?1:0)}
function nachher(){if(!O&&!VO)seite();if(O){O.k='';if(tote(turnier(S,G)).length)leuteWeg();seiteMalen();bilder()}}
function nochmal(){var P=G.L,E=P&&G.E.filter(function(e){return e.n===P.n})[0];if(!E||VO)return;var v=VO={n:P.n,fertig:true};O.el.classList.add('hinten');ansicht().then(function(){var X=root.L4TIERRING,soll=X.rechne(P.a).then(function(r){if(!gleich(P.n,r))throw new Error('nicht der gebuchte Kampf');return r});return X.zeige({auftrag:P.a,arena:P.arena,namen:P.namen,titel:P.titel,runde:P.runde,besitzer:P.besitzer,kg:P.kg,soll:soll})})
 .then(function(r){if(r.ende==='ungleich')NICHT=t('fehl.ungleich')},function(e){if(root.console)console.warn('TK12:',e&&e.message||e);NICHT=t('fehl.bild')}).then(function(){if(VO===v)VO=null;if(O){O.el.classList.remove('hinten');O.k='';seiteMalen()}})}

// ══════ Aussehen ══════
function stil(){if(D.getElementById('tk12Css'))return;var c=D.createElement('style');c.id='tk12Css';
 var KN='{min-height:46px;padding:4px 9px;font:inherit;font-size:20px;line-height:1;color:#24140a;background:#c09a6c;border:3px solid;border-color:#f6ecd0 #5f3d23 #5f3d23 #f6ecd0;border-radius:0;box-shadow:0 3px 0 #0e0c0b;cursor:pointer;touch-action:manipulation}',ROT='{background:#8e1f2a;color:#fff4d8;border-color:#d8b04a #5d0b07 #5d0b07 #d8b04a}',PAP='background:#d8c499;border:3px solid #412614;box-shadow:inset 0 0 0 3px #b49c6c';
 c.textContent=['#tk12z','#tk12'].map(function(s){return s+'{font:20px/1.1 "AT3 Text",monospace;color:#24140a;-webkit-font-smoothing:none;-webkit-tap-highlight-color:transparent}'+s+' *{box-sizing:border-box;margin:0;letter-spacing:0}'+s+' button{font:inherit;color:inherit}'+s+' .k'+KN+s+' .k:active{background:#f6ecd0}'+s+' .k.rot'+ROT+s+' .k.rot:active{background:#5d0b07}'+s+' button:focus-visible{outline:3px solid #4fa8e8;outline-offset:1px}'}).join('')+
  '#tk12z{position:fixed;z-index:44;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));max-width:480px;margin:0 auto;padding:9px;'+PAP+',0 4px 0 #0e0c0b}#tk12z[hidden]{display:none}#tk12z .ob{display:flex;gap:10px;align-items:flex-start}#tk12z canvas{flex:none;display:block;width:132px;height:74px;border:3px solid #412614;image-rendering:pixelated}#tk12z .tx{flex:1;min-width:0;padding-right:30px}#tk12z b{display:block;color:#8e1f2a;font-size:23px;font-weight:normal;line-height:1;margin-bottom:3px}#tk12z small{display:block;margin-top:3px;font-size:18px;line-height:1.05;color:#5f3d23}'+
  '#tk12z .x{position:absolute;right:2px;top:2px;width:44px;height:44px;font:inherit;font-size:26px;line-height:1;background:none;border:0;color:#24140a;cursor:pointer}#tk12z .kn{display:flex;gap:7px;margin-top:9px}#tk12z .kn .k{flex:1;min-width:0;padding:4px 5px}#tk12z.klein{left:auto;right:8px;width:auto;padding:0;border:0;background:none;box-shadow:none}#tk12z .mk{display:block;padding:3px;background:#8e1f2a;border:3px solid;border-color:#d8b04a #5d0b07 #5d0b07 #d8b04a;box-shadow:0 3px 0 #0e0c0b;cursor:pointer}#tk12z .mk canvas{width:64px;height:46px;border:0}'+
  '#tk12{position:fixed;inset:0;z-index:56;background:#0e0c0b}#tk12.hinten{visibility:hidden}#tk12:focus{outline:0}#tk12 .bl{display:flex;flex-direction:column;width:100%;max-width:560px;height:100%;margin:0 auto;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}#tk12 header{flex:none;display:flex;align-items:center;gap:8px;min-height:54px;padding:3px 5px 3px 12px;'+PAP+'}#tk12 h1{flex:1;min-width:0;font-size:24px;line-height:1;font-weight:normal;color:#8e1f2a}#tk12 header span{white-space:nowrap}#tk12 header .x{width:44px;min-height:44px;padding:0;font-size:26px;box-shadow:none}'+
  '#tk12 .bu12{flex:none;display:block;width:100%;height:156px;border:solid #412614;border-width:0 3px;image-rendering:pixelated}#tk12 .in{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;padding:7px 8px;display:flex;flex-direction:column;gap:7px}#tk12 section{flex:none;padding:9px 10px;'+PAP+'}#tk12 .ks{background:#efe0b6}#tk12 .gr{font-size:23px;line-height:1.05;margin-bottom:3px}#tk12 .ks p+p{margin-top:2px}#tk12 .wart,#tk12 .fe{color:#8e1f2a}#tk12 .kk{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}#tk12 .kk .k{flex:1;min-height:44px;box-shadow:none}'+
  '#tk12 h2{font-size:23px;line-height:1;font-weight:normal;color:#8e1f2a}#tk12 h3{font-size:21px;line-height:1;font-weight:normal;margin:8px 0 5px}#tk12 .pa{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:6px}#tk12 .ti canvas{display:block;width:100%;height:60px;object-fit:contain;background:#c79f62;border:3px solid #8e1f2a;image-rendering:pixelated}#tk12 .ti.ich canvas{border-color:#2f7fc0}#tk12 .ti b{display:block;font-weight:normal;font-size:21px;line-height:1;margin-top:4px;overflow-wrap:anywhere}#tk12 small{font-size:18px;line-height:1.05;color:#5f3d23}#tk12 .ti small{display:block;margin-top:2px}'+
  '#tk12 .ma{display:flex;gap:4px;height:60px}#tk12 .ma button{flex:1 1 0;min-width:0;max-width:72px;height:60px;padding:0;background:#1c1712;border:3px solid #8e1f2a;border-radius:0;cursor:pointer;overflow:hidden;touch-action:manipulation}#tk12 .ma canvas{height:54px;width:100%;object-fit:cover;border:0;background:none;pointer-events:none;image-rendering:auto}'+
  '#tk12 .hw{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}#tk12 .hw .k{min-height:58px;text-align:left;box-shadow:none;padding:4px 8px}#tk12 .hw b{display:block;font-weight:normal;font-size:21px}#tk12 .hw b i{font-style:normal;font-size:17px;color:#5f3d23}#tk12 .hw small{display:block;font-size:17px}#tk12 .hw .an{background:#1c527c;color:#fff4d8;border-color:#a8dcff #0e2c44 #0e2c44 #a8dcff}#tk12 .hw .an small,#tk12 .hw .an i{color:#cfe6f6}#tk12 .hw .ohne .to{font-size:20px;color:#8e1f2a}#tk12 .hw .an.ohne{background:#8e1f2a;border-color:#d8b04a #5d0b07 #5d0b07 #d8b04a}#tk12 .hw .an.ohne small{color:#fff4d8}#tk12 .we{margin:5px 0 4px;color:#1c527c}#tk12 .hr{margin-top:7px;color:#5f3d23}#tk12 .au{display:inline-block;margin-top:8px;padding:2px 8px;border:2px dashed #5f3d23}'+
  '#tk12 .qu{display:flex;align-items:center;gap:10px}#tk12 .qu canvas{flex:none;width:56px;height:56px;box-shadow:0 0 0 3px #b49c6c;image-rendering:pixelated}'+
  '#tk12 .ba>p{margin-top:5px;font-size:18px;color:#5f3d23}#tk12 .re{display:flex;justify-content:center;gap:3px;margin-top:3px}#tk12 .re+.re{margin-top:4px}#tk12 .re>*{position:relative;flex:0 1 44px;min-width:0;height:44px;padding:0;background:#c8a469;border:3px solid #5f3d23;border-radius:0;cursor:pointer;touch-action:manipulation}#tk12 .re canvas{display:block;width:100%;height:100%;object-fit:contain;image-rendering:pixelated;pointer-events:none}#tk12 .re .li:not(:first-child){margin-left:5px}#tk12 .re .le{border-style:dashed;background:none;cursor:default}#tk12 .re .ich{border-color:#2f7fc0;background:#a9c4d4}#tk12 .re .geg{border-color:#8e1f2a}#tk12 .re .raus{background:#bfae8a;border-color:#9a8a6c}#tk12 .re .raus canvas{opacity:.4}#tk12 .re .raus::after{content:"×";position:absolute;inset:0;font:30px/36px "AT3 Text",monospace;color:#8e1f2a;pointer-events:none}#tk12 .wo{min-height:42px;color:#24140a!important}'+
  '#tk12 .ga{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin-top:6px}#tk12 .ga span{padding:6px 5px;background:#c8a469;border:3px solid #5f3d23;text-align:center}#tk12 .ga b,#tk12 .ga i{display:block;font-weight:normal;font-style:normal;line-height:1}#tk12 .ga i{font-size:17px;margin-top:4px}#tk12 .ga .jetzt{background:#f6ecd0;border-color:#8e1f2a}#tk12 .ga .da{background:#c9cf94;border-color:#3b5517}#tk12 .ga .aus{background:#bfae8a;border-color:#9a8a6c}'+
  '#tk12 .fu{flex:none;display:flex;gap:8px;min-height:62px;padding:6px 8px 10px}#tk12 .fu>.k{flex:1}#tk12 .fu>.rot{flex:1.3}#tk12 .si{flex:1;padding:9px 10px;background:#efe0b6;border:3px solid #8e1f2a}#tk12 .si>div{display:flex;gap:8px;margin-top:8px}#tk12 .si .k{flex:1;min-height:50px}'+
  '@media (max-height:720px) and (orientation:portrait){#tk12 .bu12{height:112px}#tk12 .fr{order:-1}}@media (orientation:landscape){#tk12 .bl{max-width:760px}}@media (orientation:landscape) and (max-height:560px){#tk12 .bu12{height:84px}#tk12 .fr{order:-1;display:grid;grid-template-columns:minmax(0,42fr) minmax(0,58fr);column-gap:12px;align-items:start}#tk12 .fr>*{grid-column:2}#tk12 .fr>h2,#tk12 .fr>.pa{grid-column:1}#tk12 .fr>h2{grid-row:1}#tk12 .fr>h3{grid-row:1;margin:0}#tk12 .fr>.pa{grid-row:2/span 7}#tk12 .fu{min-height:0}#tk12 header{min-height:48px}}';D.head.appendChild(c)}

// ══════ Anschluss ══════
var KERNALT=null;
function wache(){var k=!PROBE&&TX&&kern();if(k&&k.zustand&&k.zustand.tick>0&&k!==KERNALT){KERNALT=k;Promise.resolve(k.tierturnier()).then(meld,function(){KERNALT=null})}zettelMalen()}
root.L4TIERSPIEL={AUS:AUS,meld:meld,bericht:bericht,rechnung:RECHNUNG,seite:function(){seite()},zu:function(){seiteZu()},bild:function(){takt()},offen:function(){return{zettel:TX?zettel(S,G):'',seite:!!O,wartet:!!(O&&O.wartet)||!!Object.keys(BU).length,vor:VO?VO.n:null,wahl:O&&O.wahl,sicher:O&&O.sicher||0,G:G,S:S,halt:HALT,nicht:NICHT,bilder:Object.keys(BILD).filter(function(k){return BILD[k]!==1}).length,leute:!!LEUTE}},
 probe:function(k){PROBE=k||null;S=null;G=leer('');KERNALT=null},
 bereit:AUS?Promise.resolve():Promise.all(['tierturnier-en.json','tierfremd-en.json'].map(function(f){return root.fetch(AT3+'sprache/'+f+VV).then(function(r){if(!r.ok)throw new Error(f);return r.json()})})).then(function(a){TX=a[0];TF=a[1];if(!UHR)UHR=root.setInterval(wache,700)}).catch(function(e){if(root.console)console.warn('TK12 texts:',e)})};
if(!AUS){root.addEventListener('at3:tierturnier',function(e){if(!PROBE)meld(e.detail)});root.addEventListener('resize',function(){if(O){O.k='';seiteMalen()}})}
})(typeof self!=='undefined'?self:this);
