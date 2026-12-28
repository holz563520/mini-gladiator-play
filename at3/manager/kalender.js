// WAS DIE DATEI TUT: Musterstück What's On (AT3 Schritt MA1, MANAGER_FAHRPLAN.md): Kalender mit 30 Tagen, Liste und Turniertag. Nur Anzeige, rechnet und befiehlt nichts. window.AT3KALENDER. Im Spiel seit MA4, geladen und gefüttert von ludus/kalender.js.
//  zeige(ziel, daten, o) → {monat(), turnier(id), neu(daten), seite(), weg(), blatt}      ziel = Element mit position:relative, die Seite füllt es ganz
//  daten = {tag, liste:[Termin], briefe:[Termin], plaene:[aus AT3EINSATZ.liste], rat:{id: {ids, chance} | {grund, key}}, vorschau:{id: {plan: AT3EINSATZ.plan(…), wann: AT3KAMPFRAT.wann(…)}}}
//   Termin, plan und wann genau wie in der Schnittstelle des Fahrplans. liste darf mit der ersten Zeile des Blatts beginnen (von(tag)), vergangene Tage werden abgedunkelt.
//  o = {texte (sprache/manager-en.json, Feld texte), wurzel ('../' = Ordner at3/ von der Seite aus), v (Versionskennung), wer(id) → {name, bild() → Element mit dem echten Gesicht}, arena(termin|null) → Element mit dem echten Arenabild (null = irgendeine),
//       tu(was, wert), nurLesen (Turniertag ohne Ja: Wer darf hin, Termine, Sprung statt Plan; Texte dazu sprache/manager-kalender-en.json), sprung(termin) → {key, geht} oder null (roter Knopf zur vorhandenen Turnierseite), ohneRat (kein Knopf zum Tageszettel), spaeter(f) (freiwillig: die Zeilen unter dem nächsten Termin kommen beim ersten Aufbau gleich danach, damit die Seite sofort steht)}      was: 'zurueck' | 'zu' | 'tagesrat' | 'tag' (Kennung) | 'brief' | 'nein' | 'ja' ({termin, ids, ersatz}) | 'sprung' (Kennung)
// neu(daten) zeichnet dieselbe Seite mit neuen Zahlen (Tageswechsel, Aushang), Rollstand und Tastaturziel bleiben; ist der offene Turniertag vorbei oder weg, erscheint das Blatt.
// Das Blatt beginnt mit der Sechserreihe, in der heute liegt: so sind immer mindestens 25 Tage voraus zu sehen, und die Gladiatoren stehen immer ganz rechts (Tage 6, 12, 18, 24, 30).
// Kosten: Aufbau einmal je Seite, danach keine Uhr, keine Bewegung, kein Zeichnen. Zeichen (Bogen, Knochen, Krallen, Brief, Nadel) 13 × 13 Bildpunkte wie kampfwahl/schwerter.png, einmal gerechnet und gemerkt.
(function(root){
'use strict';
var D=root.document, TAGE=30, SPALTEN=6, TAG=12000;
function el(n,k,t){var e=D.createElement(n);if(k)e.className=k;if(t!=null)e.textContent=t;return e}
function dazu(e){for(var i=1;i<arguments.length;i++)if(arguments[i])e.appendChild(arguments[i]);return e}
function zahl(n){return Math.round(n).toLocaleString('en-US')}
function prozent(x){return '~'+Math.max(1,Math.min(99,Math.round(x*100)))+' %'}
function satz(o,k,w,tag){var s=o.texte[k];if(s==null)return k;if(Array.isArray(s))s=s[(((tag||0)%s.length)+s.length)%s.length];return s.replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function kurz(n){return String(n).split(' ')[0]}
function von(tag){return tag-(((tag-1)%SPALTEN)+SPALTEN)%SPALTEN}

// ── Zeichen im Punktraster: Füllung 11 × 11, der dunkle Umriss entsteht von selbst ──
var FARBEN={w:'#a8763a',h:'#d8a050',s:'#e8dcc0',r:'#a3242c',R:'#6a1016',k:'#c8ccd0',b:'#f6ecd0',d:'#cdb98c',c:'#c22a30',e:'#7a1018'};
var MUSTER={
 archer:'ww.........|swww.......|s..ww......|s...hw.....|s....hw....|rrrrrrrrrkk|s....hw....|s...hw.....|s..ww......|swww.......|ww.........',
 race:'...........|...........|.bb.....bb.|bbbb...bbbb|bbbbbbbbbbb|.bbbbbbbbd.|bbbdddddbbb|bbbd...bbbd|.dd.....dd.|...........|...........',
 beast:'..c...c...c|..c...c...c|.cc..cc..cc|.cc..cc..cc|.cc..cc..cc|.ce..ce..ce|.ce..ce..ce|cc..cc..cc.|ce..ce..ce.|e...e...e..|e...e...e..',
 brief:'...........|...........|bbbbbbbbbbb|bdbbbbbbbdb|bbdbbbbbdbb|bbbdrrrdbbb|bbbbrRrbbbb|bbbdrrrdbbb|bbdbbbbbdbb|dddddddddd.|...........',
 nadel:'...........|...rrrrr...|..rbrrrrr..|..rrrrrrR..|..rrrrrRR..|...rrrRR...|.....k.....|.....k.....|.....k.....|...........|...........'};
var ZEI={};
function zeichenBild(n){if(ZEI[n])return ZEI[n];var c=el('canvas'),g=c.getContext('2d'),L=MUSTER[n].split('|'),x,y,da=function(a,b){return L[b]&&L[b][a]&&L[b][a]!=='.'};c.width=c.height=13;
 for(y=-1;y<12;y++)for(x=-1;x<12;x++){if(da(x,y))g.fillStyle=FARBEN[L[y][x]];else if(da(x-1,y)||da(x+1,y)||da(x,y-1)||da(x,y+1))g.fillStyle='#24140a';else continue;g.fillRect(x+1,y+1,1,1)}return ZEI[n]=c.toDataURL()}
function pfad(o,f){return o.wurzel+f+(o.v?'?v='+o.v:'')}
function bild(src,b,h,k){var i=el('img',k);i.src=src;i.width=b;i.height=h;i.alt='';return i}
function zeichen(o,art,s){return bild(art==='gladiator'?pfad(o,'kampfwahl/schwerter.png'):zeichenBild(art),s||26,s||26,'mq-z')}
function toten(o,n){var e=el('span','mq-toten');e.setAttribute('role','img');e.setAttribute('aria-label','Danger '+(n||'unknown')+' of 5');for(var i=1;i<=5;i++)e.appendChild(n?bild(pfad(o,'kampfwahl/schaedel'+(i<=n?'':'-leer')+'.png'),16.5,15,i<=n?'':'leer'):el('b','','?'));return e}
function gold(o,n,s){var e=el('span','mq-gold');e.setAttribute('aria-label',satz(o,'gold',{n:zahl(n)}));return dazu(e,bild(pfad(o,'kampfwahl/muenze.png'),s||18,s||18),el('b','',zahl(n)))}
function weg(o,t){if(t<TAG)return satz(o,'weg.stunden',{n:Math.max(1,Math.round(t/TAG*24))});var h=Math.round(t/TAG*2)/2;return h===1?satz(o,'weg.tag'):satz(o,'weg.tage',{n:Math.floor(h)+(h%1?'½':'')})}
function knopf(k,t,f){var b=el('button',k,t);b.type='button';b.onclick=f;return b}
function gesicht(o,id,k){var w=o.wer(id),f=el('div','mq-kopf '+(k||'blau'));return dazu(f,w.bild(),el('span','',kurz(w.name)))}
function kopf(o,t,r,zur){var k=el('div','mq-leiste'),b=knopf('mq-k','‹ '+satz(o,'zurueck'),zur),x=knopf('mq-k schmal','×',function(){o.tu('zu')});x.setAttribute('aria-label',satz(o,'zu'));return dazu(k,b,el('h1',t.length>18?'lang':'',t),el('span','r',r),x)}
// Quintus: n = Brustbild im Streifen quintus.png (0 redet, 1 poliert die Zähne, 2 Anführungszeichen, 3 spickt, 4 offene Hand, 5 ernst, 6 zwinkert, 7 weiß Rat)
function quintus(o,n){var e=el('div','mq-q');e.setAttribute('role','img');e.setAttribute('aria-label',satz(o,'quintus'));var i=el('i');i.style.backgroundImage='url('+pfad(o,'manager/quintus.png')+')';i.style.backgroundPosition=-84*n+'px 0';return dazu(e,i)}
function sagt(o,n,t,klein,rechts){var p=el('div','mq-pap mq-sagt'),d=el('div','t');dazu(d,el('p','s','“'+t+'”'),klein?el('p','k',klein):null);return dazu(p,quintus(o,n),d,rechts)}

// termine-liste.js nennt die Bogenschützen 'archery', Bild und Stil hier heißen 'archer'
function artig(L){return(L||[]).map(function(t){return t.art==='archery'?Object.assign({},t,{art:'archer'}):t})}
function daten(d){return Object.assign({},d,{liste:artig(d.liste),briefe:artig(d.briefe)})}
function wieviele(o,t){return satz(o,'les.wer.'+(t.min===t.max?t.max===1?'1':'n':'bis')+(t.art==='race'?'.race':t.art==='beast'?'.beast':''),{n:t.max})}

// ── Vorspann je Termin: was Quintus dazu weiß ──
function rechts(o,d,t){var R=d.rat&&d.rat[t.id],e=el('div','mq-re');
 if(t.einlass)dazu(e,el('span','blass',satz(o,t.einlass)));
 else if(R&&R.chance)dazu(e,toten(o,R.chance.unbekannt?0:R.chance.skulls));
 else if(o.nurLesen&&!R)dazu(e,el('span','blass',wieviele(o,t)));
 else dazu(e,el('span','blass',satz(o,'fuss.keiner'+(t.art==='gladiator'?'':'.'+t.art))));
 return dazu(e,gold(o,t.preis))}
function zeile(o,d,t,auf){var b=knopf('mq-eintrag',null,auf),a=el('div','mq-marke '+t.art),m=el('div','m');dazu(a,zeichen(o,t.art),el('span','',satz(o,'tag',{n:t.tag})));
 dazu(m,el('b','',satz(o,t.name)),el('span','ort',t.arena),el('span','blass',weg(o,t.weg)+' · '+satz(o,'stand.'+t.fest)));return dazu(b,a,m,rechts(o,d,t))}
function naechster(o,d,t,auf){var b=knopf('mq-pap mq-naechst',null,auf),n=t.tag-d.tag,l=el('div','bild'),m=el('div','m'),u=el('div','u');
 dazu(l,o.arena(t),dazu(el('div','mq-marke '+t.art),zeichen(o,t.art),el('span','',satz(o,'tag',{n:t.tag}))));
 dazu(m,el('span','blass',satz(o,n<2?'kal.naechstes.'+Math.max(0,n):'kal.naechstes',{n:n})),el('b','',satz(o,t.name)),el('span','ort',t.arena),el('span','blass',weg(o,t.weg)+' · '+satz(o,'stand.'+t.fest)),dazu(u,rechts(o,d,t)));return dazu(b,l,m)}

function monat(S){S.seite='';var o=S.o,d=S.d,T=d.tag,a=von(T),B=S.blatt,R=el('div','mq-rolle zwei'),L=(d.liste||[]).filter(function(t){return t.tag>=a&&t.tag<a+TAGE}),K=L.filter(function(t){return t.tag>=T}),P=(d.plaene||[])[0],je={},br={},NACH=[],i;
 B.textContent='';B.className='mq mq-kal';dazu(B,kopf(o,satz(o,'kal.titel'),satz(o,'tag',{n:T}),function(){o.tu('zurueck')}),R);
 L.forEach(function(t){je[t.tag]=t});(d.briefe||[]).forEach(function(t){br[t.tag]=t});
 var links=el('div','mq-sp'),re=el('div','mq-sp'),wer=P&&P.ids&&P.ids[0],n=K.length,k=P?'kal.plan':!n?'kal.leer':n===1?'kal.einer':n<=6?'kal.wenige':'kal.viele';
 dazu(links,sagt(o,P?6:!n?3:n>6?2:0,satz(o,k,{name:wer&&kurz(o.wer(wer).name)},T),P?satz(o,'kal.gemerkt',{name:kurz(o.wer(wer).name),tag:P.tag}):null,wer?gesicht(o,wer,'blau klein'):null));
 // Blatt
 var G=el('div','mq-monat');
 for(i=0;i<TAGE;i++)(function(tag){var t=je[tag],b=br[tag],alt=tag<T,z=(t||b)&&!alt?knopf('mq-tag',null,function(){t?turnier(S,t.id):o.tu('brief',b.id)}):el('div','mq-tag');
  z.style.gridArea=((i/SPALTEN|0)+1)+' / '+(i%SPALTEN+1);if(alt)z.className+=' alt';if(tag===T)z.className+=' heute';if(t)z.className+=' '+t.art+(t.fest||alt?'':' blei');
  dazu(z,el('b','',tag));if(t)dazu(z,zeichen(o,t.art));if(b&&!alt)dazu(z,bild(zeichenBild('brief'),26,26,'mq-z br'));if(tag===T)dazu(z,el('span','jetzt',satz(o,'heute')));
  if(P&&P.tag===tag)dazu(z,bild(zeichenBild('nadel'),26,26,'nadel'));
  z.setAttribute('aria-label','Day '+tag+(tag===T?', today':'')+(t?': '+satz(o,t.name)+', '+satz(o,'stand.'+t.fest):'')+(b?', '+satz(o,'kal.brief',{n:tag}):''));G.appendChild(z)})(a+i);
 // Bänder der gemerkten Pläne: je Abschnitt und Reihe ein Stück, das über die Fugen läuft
 (d.plaene||[]).slice(0,1).forEach(function(p){(p.teile||[]).forEach(function(q){for(var s=Math.max(q.von,a);s<=q.bis&&s<a+TAGE;){var r=(s-a)/SPALTEN|0,e=Math.min(q.bis,a+r*SPALTEN+SPALTEN-1),b=el('div','mq-band '+q.art,satz(o,'band.'+q.art));
   b.style.gridArea=(r+1)+' / '+((s-a)%SPALTEN+1)+' / auto / span '+(e-s+1);if(s>q.von)b.className+=' weiter';if(e<q.bis)b.className+=' folgt';G.appendChild(b);s=e+1}})});
 dazu(links,G);
 if(n){var A=[],g=el('div','mq-legende');L.forEach(function(t){if(A.indexOf(t.art)<0)A.push(t.art)});['gladiator','archer','race','beast'].filter(function(x){return A.indexOf(x)>=0}).forEach(function(x){dazu(g,dazu(el('span'),dazu(el('i',x),zeichen(o,x,13)),D.createTextNode(satz(o,'art.'+x))))});dazu(links,g);
  if(K.some(function(t){return !t.fest}))dazu(links,el('p','mq-hinweis',satz(o,'kal.strich')))}
 // Liste
 function brief(b){return dazu(knopf('mq-eintrag brief',null,function(){o.tu('brief',b.id)}),dazu(el('div','mq-marke'),bild(zeichenBild('brief'),26,26,'mq-z'),el('span','',satz(o,'tag',{n:b.los}))),dazu(el('div','m'),el('b','',satz(o,b.name)),el('span','ort',b.arena),el('span','blass',satz(o,'kal.brief',{n:b.los}))),rechts(o,d,b))}
 K.concat(d.briefe||[]).sort(function(x,y){return x.tag-y.tag}).forEach(function(t,i){var auf=function(){turnier(S,t.id)};function rein(){dazu(re,(d.briefe||[]).indexOf(t)>=0?brief(t):t===K[0]?naechster(o,d,t,auf):zeile(o,d,t,auf))}if(i&&S.erst&&o.spaeter)NACH.push(rein);else rein()});if(NACH.length)o.spaeter(function(){NACH.forEach(function(f){f()})});S.erst=false;
 if(!n)dazu(re,dazu(el('div','mq-pap mq-nichts'),dazu(el('div','bild'),o.arena(null)),el('b','',satz(o,'kal.nichts')),el('p','',satz(o,o.ohneRat?'les.nichts':'kal.nichts.satz')),o.ohneRat?null:knopf('mq-k rot',satz(o,'kal.heute'),function(){o.tu('tagesrat')})));
 dazu(R,links,re);if(S.roll){R.scrollTop=S.roll;S.roll=0}}

// ── Ein Turniertag ──
function schritt(o,art,q,t,s){var r=el('div','mq-schritt'),c=el('span','mq-chip '+art,q.von===q.bis?q.von:q.von+' – '+q.bis);return dazu(r,c,dazu(el('div'),el('b','',t),el('span','blass',s)))}
function chance(o,t,c,kl,rat){var e=el('div','mq-chance '+kl);dazu(e,el('span','',t));if(!c||c.unbekannt)return dazu(e,el('b','',satz(o,'nichtwissen')),toten(o,0));
 dazu(e,dazu(el('div','g'),el('b','',prozent(c.sieg)),D.createTextNode(' '+satz(o,'tt.sieg'))),dazu(el('div','z'),toten(o,c.skulls),rat?el('i','',rat):null),el('span','tod',c.tod==null?satz(o,'gefahr.offen'):satz(o,'tt.tod',{n:prozent(c.tod)})));return e}
// Nur zum Lesen (MA4): wer hin darf, wie schwer, welche Tage zählen. Keine Chance, keine Namen: die stehen auf der Turnierseite
function kasten(o,t,k,w){var e=el('div','mq-chance');if(t.fest)e.style.borderStyle='solid';return dazu(e,el('span','',satz(o,k)),dazu(el('div','g'),el('b','',w)))}
// Ohne genug Kämpfe oder ohne Schützen hängt nie ein Schild, also wird auch keines versprochen (nur die Einladung kann noch kommen)
function lesen(o,d,t,f,re){var nie=t.einlass&&!/einladung$/.test(t.einlass),leer=/nobody$/.test(t.einlass||''),spaet=t.los<d.tag,da=t.tag<=d.tag,q=el('div','mq-pap mq-ablauf'),lage=leer?'niemand':t.einlass?'einlass':da?'heute':spaet?'spaet':t.fest?'tinte':'blei',a=t.art==='gladiator'?'':'.'+t.art,bis=t.tag+t.tage-1;
 dazu(f,dazu(el('div','mq-zwei'),kasten(o,t,'les.wer',wieviele(o,t)),kasten(o,t,'les.stufe',satz(o,'les.stufe.n',{n:t.stufe}))));if(t.einlass)dazu(f,dazu(el('div','mq-warum'),el('b','',satz(o,leer?'tt.grund.nomen':'tt.grund.einlass')),el('span','',satz(o,t.einlass))));
 dazu(q,el('h2','',satz(o,'les.tage')));if(!t.fest&&!nie&&t.ansage>d.tag)dazu(q,schritt(o,'home',{von:t.ansage,bis:t.ansage},satz(o,'les.schild'),satz(o,'les.schild.satz')));
 dazu(q,schritt(o,'road',{von:t.los,bis:t.los},satz(o,spaet?'les.los.vorbei':'les.los'),satz(o,'les.los.satz',{weg:weg(o,t.weg)})),schritt(o,'fight',{von:t.tag,bis:bis},satz(o,'les.kampf'+a),satz(o,'les.kampf'+a+'.satz')));
 dazu(re,q,sagt(o,{einlass:4,niemand:3,heute:1,spaet:5,tinte:0,blei:7}[lage],satz(o,'les.spruch.'+lage,null,d.tag+t.tag)))}
function turnier(S,id){var o=S.o,d=S.d,t=(d.liste||[]).concat(d.briefe||[]).filter(function(x){return x.id===id})[0];if(!t)return false;
 if(!S.seite){var alt=S.blatt.querySelector('.mq-rolle');S.roll=alt?alt.scrollTop:0}S.seite=id;
 var V=(d.vorschau||{})[id]||{},p=V.plan,ja=!!(p&&p.ok),w=V.wann,B=S.blatt,R=el('div','mq-rolle zwei'),li=el('div','mq-sp'),re=el('div','mq-sp'),ids=ja?p.ids:[],N=ids.map(function(i){return kurz(o.wer(i).name)}),namen=N.length>1?N.slice(0,-1).join(', ')+' and '+N[N.length-1]:N[0];
 B.textContent='';B.className='mq mq-tt';dazu(B,kopf(o,satz(o,t.name),satz(o,'tag',{n:t.tag}),function(){monat(S)}),R);o.tu('tag',id);
 var b=el('div','mq-buehne'),l=el('div','leute n'+ids.length);dazu(b,o.arena(t));ids.forEach(function(i){dazu(l,gesicht(o,i))});dazu(b,l,dazu(el('div','mq-preis'),gold(o,t.preis,24)),el('span','mq-stand '+(t.fest?'tinte':'blei'),satz(o,'stand.lang.'+t.fest)));
 var f=el('div','mq-pap mq-fakt'),regel=/\.name\./.test(t.name)?t.name.replace('.name.','.regel.'):'les.regel.'+t.name;dazu(f,el('h2','',t.arena),el('p','blass',o.texte[regel]?satz(o,regel):weg(o,t.weg)));
 if(ja){var c=p.chance||{unbekannt:1},h=c.heute,gl=!h||c.unbekannt||Math.abs(c.sieg-h.sieg)<.05,x=el('div','mq-zwei'+(gl?' eins':''));if(gl)dazu(x,chance(o,satz(o,'tt.jetzt'),c,'gut'));else dazu(x,chance(o,satz(o,'tt.heute'),h,''),chance(o,satz(o,'tt.danach'),c,'gut',satz(o,'tt.rat')));dazu(f,x);if(gl&&!c.unbekannt)dazu(f,el('p','blass',satz(o,'tt.gleich')))}
 else if(o.nurLesen)lesen(o,d,t,f,re);
 else dazu(f,dazu(el('div','mq-warum'),el('b','',satz(o,p&&o.texte['tt.grund.'+p.grund]?'tt.grund.'+p.grund:'tt.grund')),t.einlass?el('span','',satz(o,t.einlass)):null));
 dazu(li,b,f);
 if(ja){var q=el('div','mq-pap mq-ablauf');dazu(q,el('h2','',satz(o,'tt.wenn')));p.teile.forEach(function(s){var n=s.bis-s.von+1;dazu(q,schritt(o,s.art,s,satz(o,'tt.'+s.art),satz(o,'tt.'+s.art+'.satz'+(s.art==='train'&&n===1?'.1':''),{n:n,weg:weg(o,t.weg)})))});
  var E=(p.ersatz||[])[0],z=el('div','mq-ersatz'),s=satz(o,E?'tt.ersatz':'tt.ohne',{name:namen,b:'\u0001'}).split('\u0001'),v=el('p','',s[0]);if(E)dazu(v,el('b','',kurz(o.wer(E).name)),D.createTextNode(s[1]));dazu(q,dazu(z,E?dazu(el('div','mq-mini'),o.wer(E).bild()):null,v));dazu(re,q)}
 var rat=!ja?'nein':w&&w.rat||'now';if(ja||!o.nurLesen)dazu(re,sagt(o,{nein:4,wait:6,now:1,skip:5}[rat],satz(o,'tt.spruch.'+rat,{name:namen},d.tag+t.tag)));
 dazu(R,li,re);var F=el('div','mq-fuss');if(!ja||o.nurLesen)dazu(F,knopf('mq-k','‹ '+satz(o,'kal.titel'),function(){monat(S)}));
 var sp=o.nurLesen&&o.sprung&&o.sprung(t);if(sp){var kn=knopf('mq-k rot',satz(o,sp.key),function(){o.tu('sprung',id)});kn.disabled=!sp.geht;if(!sp.geht)kn.style.opacity='.5';dazu(F,kn)}
 if(ja&&!o.nurLesen) dazu(F,knopf('mq-k',satz(o,'tt.nein'),function(){o.tu('nein',id);monat(S)}),knopf('mq-k rot',satz(o,ids.length>1?'tt.ja.n':'tt.ja'),function(){o.tu('ja',{termin:id,ids:ids,ersatz:p.ersatz})}));dazu(B,F);return true}

// Neue Zahlen auf dieselbe Seite: gleicher Turniertag (Kennung bleibt, auch wenn der Ort wechselt), gleicher Rollstand, Tastaturziel an derselben Stelle
function neu(S,n){var B=S.blatt,R=B.querySelector('.mq-rolle'),y=R?R.scrollTop:0,A=D.activeElement,i=A&&B.contains(A)?[].indexOf.call(B.querySelectorAll('button'),A):-1,id=S.seite,roll=S.roll,t;S.d=daten(n);
 t=id&&S.d.liste.concat(S.d.briefe).filter(function(x){return x.id===id&&x.tag+x.tage-1>=S.d.tag})[0];if(t)turnier(S,id);else{S.roll=0;monat(S)}
 if(!id||t){B.querySelector('.mq-rolle').scrollTop=y;S.roll=t?roll:0}if(i>=0){var K=B.querySelectorAll('button'),k=K[Math.min(i,K.length-1)];if(k)k.focus({preventScroll:true})}}

function zeige(ziel,d,o){var B=el('section','mq');B.setAttribute('role','dialog');B.setAttribute('aria-label',satz(o,'kal.titel'));ziel.appendChild(B);var S={o:o,d:daten(d),blatt:B,seite:'',roll:0,erst:true};monat(S);
 return{blatt:B,monat:function(){monat(S)},turnier:function(id){return turnier(S,id)},seite:function(){return S.seite},neu:function(n){neu(S,n)},weg:function(){B.remove();S.d=S.o=null}}}
root.AT3KALENDER={zeige:zeige,von:von,TAGE:TAGE};
})(window);
