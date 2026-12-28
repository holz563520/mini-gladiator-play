// WAS DIE DATEI TUT: TS1 (TALENTSCOUT_FAHRPLAN.md): Fabians Kaderübersicht „Who’s Worth It“ (AT3SCOUTUI.kader) und der gemeinsame Baukasten der vier Seiten (AT3SCOUTUI._): Kopfleiste, Fabian, Gesicht, Balken, Zeichen, Sätze, Sprüche.
// Im Spiel seit TS5 (ludus/scout.js), dazu die Prüfseite scout/probe.html. mann.js, bedarf.js und messer.js brauchen diese Datei zuerst.
//  AT3SCOUTUI.kader(el, blick, o) → {weg(), auf(gr)}; blick = AT3SCOUT.blick(z) aus talentscout.js. Zeigt nur an, rechnet nichts, speichert nichts, erfindet keine Zahl (null bleibt ein Fragezeichen).
//  o = {T Texte (sprache/scout-en.json), S Sprüche (sprache/scout-sprueche-en.json), basis Ordner von at3 mit / am Ende, v Fassung, tag, still 1 = heute ist ein eigener Mann gestorben (keine Witze über Tote),
//   gesagt {} vom Aufrufer aufgehoben (kein Spruch zweimal), sammler() → AT3GESICHT.sammler, nahbild(w) → KA.nahbild, person(id) → {g (1.0-Mann), alter, cm, kg, talent}, los(was, wert), messer 1 = es gibt einen Arztplan
//   Für das Spiel (TS5): lesen 1 = nur zum Lesen (keine Knöpfe zum Umsetzen; auf der Seite eines Manns stehen dafür die Sprünge ins Gladiatormenü), bedarf 0 = kein Knopf „Who we need“, tun 1 = trotzdem umsetzen (TS9): Do all of it, dazu etwas([n, m]) = so viele Zeilen der Liste gehen und so viele bleiben liegen,
//   hole(id) → Promise von person, wenn person(id) noch nichts weiß: gefragt wird erst, wenn die Zeile zu sehen ist, höchstens zwei zugleich · offen {} aufgeklappte Gruppen und fest {} gezeigter Spruch, vom Aufrufer aufgehoben (Tageswechsel bei offener Seite)}
//  los: 'zurueck' · 'zu' · 'mann' id · 'bedarf' · 'messer' [id] · 'alles' blick · 'tun' {id, hilft:[Maßnahme]} · 'lass' id · 'markt' · 'kauf' Platz · 'schnitt' Vorschlag · 'keiner' · 'sprung' {id, seite:'talent'|'gear'|'klasse'|'training'|'body'}
// Gesichter: nur Nahaufnahmen aus gesicht.js (Standbild in Listen, lebend auf der Seite eines Manns). Fabian: scout/fabian.png, Ausschnitt seines freigegebenen Bogens (tools/ts1-fabian.cjs).
// Kosten: Nach dem Aufbau bewegt sich nur Fabian (ein Bildwechsel je 140 bis 250 ms über background-position, kein Zeichnen); unsichtbar, bei „Bewegung reduzieren“ und nach weg() steht alles still.
(function(root){
'use strict';
var FAB={w:132,h:140,s:9,x:68,y:136,saal:560,f:{stehen:[5,[0,1,1,0,2,3]],reden:[7,[4,5,6,7,8,9]],klappe:[5,[10,11,12,13,14,15]],daumen:[4,[16,17,18,19,20,21]],kerben:[6,[22,23,24,25,26,27]],schnalzen:[7,[28,29,30,31,32,33,34]]}};
var ORD=['push','re','keep','spend','offen'],FARBE={push:'#8a6a12',re:'#2f6a94',keep:'#4d6a2a',spend:'#7b2020',offen:'#5b5148'},VIELE=14,WENIG=6;
var TOT=/bury|buried|grave|dead|\bdie|coffin|funeral|future behind|while he is warm|stand in front/;

function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function dazu(e){for(var i=1;i<arguments.length;i++)if(arguments[i])e.appendChild(arguments[i]);return e}
function satz(o,k,w){var t=o.T[k];if(t==null)return k;return t.replace(/\{(\w+)\}/g,function(_,n){return w&&w[n]!=null?w[n]:''})}
function vor(n){return String(n||'').split(' ')[0]}
function ein(x){return(/^[aeiou]/i.test(x)?'an ':'a ')+x}
function waffe(o,d){return satz(o,'waffe.'+(d||'leer'))}
function mitWaffe(o,d){return d?ein(waffe(o,d)):waffe(o,d)}
function klasse(o,k){return satz(o,'klasse.'+k)}
function zahl(x){return x>0?'+'+x:x<0?'−'+Math.abs(x):'0'}
function pz(x){var p=x*100;return p>0&&p<1?'<1':String(Math.round(p))}
function knopf(o,t,f,c){var b=el('button','ts-k'+(c?' '+c:''),t);b.type='button';b.onclick=f;return b}

// ── kleine Zeichen im Punktraster (2 Bildpunkte je Punkt), einmal gemalt ──
var BILD={auf:['....#....','...###...','..#####..','.#######.'],ab:['.#######.','..#####..','...###...','....#....'],gleich:['.........','.#######.','.#######.','.........'],
 bed:['#........','#........','#.##.....','#.#######','#########','#.......#'],away:['..###....','..###....','..###....','..####...','..######.','..######.'],goal:['.######..','.#######.','.######..','.#.......','.#.......','.#.......'],
 lieb:['.##.##.','#######','#######','.#####.','..###..','...#...'],zu:['..###..','.#...#.','.#...#.','#######','###.###','###.###','#######'],
 haken:['.........##','........##.','.......##..','##....##...','.##..##....','..####.....','...##......'],nein:['##...##','.##.##.','..###..','.##.##.','##...##'],uhr:['#######','.#...#.','..###..','...#...','..###..','.#####.','#######']},GEMALT={};
function zeichen(n,f){var k=n+f;if(!GEMALT[k]){var B=BILD[n],c=el('canvas'),x;c.width=B[0].length;c.height=B.length;x=c.getContext('2d');x.fillStyle=f;B.forEach(function(z,j){for(var i=0;i<z.length;i++)if(z[i]==='#')x.fillRect(i,j,1,1)});GEMALT[k]=[c.toDataURL(),c.width*2,c.height*2]}
 var g=GEMALT[k],i=el('img');i.src=g[0];i.width=g[1];i.height=g[2];i.alt='';return i}
function trend(t){var e=el('span','ts-trend'),a=t==null?'–':t>=2?'auf auf':t>=1.2?'auf':t>.4?'gleich':'ab';if(a==='–'){e.textContent=a;return e}a.split(' ').forEach(function(n){e.appendChild(zeichen(n,n==='auf'?'#3b5517':n==='ab'?'#8e1f2a':'#5f3d23'))});return e}

// ── Balken: voll = heute, gestreift = was noch in ihm steckt, Strich = Obergrenze ──
function balken(ist,pot,f,c){var e=el('span','ts-balken'+(c?' '+c:'')),r=el('i','rest'),h=el('i','ist'),s=el('i','strich');r.style.width=pot+'%';h.style.width=ist+'%';h.style.backgroundColor=f;s.style.left=pot+'%';return dazu(e,r,h,s)}

// ── Seite: Kopfleiste, Rolle, Fuß; räumt am Ende alles auf ──
function seite(z,o,titel,rechts){var e=el('section','ts'),k=el('header','ts-leiste'),rolle=el('div','ts-rolle'),blatt=el('div','ts-blatt'),fuss=el('footer','ts-fuss'),L=[],lebt=true,S=null,IO=null,W=[],laeuft=0;
 dazu(k,knopf(o,satz(o,'knopf.zurueck'),function(){o.los('zurueck')}),el('h1',titel.length>15?'lang':'',titel));
 if(rechts)k.appendChild(typeof rechts==='string'?el('span','r',rechts):rechts);
 var x=knopf(o,'×',function(){o.los('zu')},'schmal');x.setAttribute('aria-label',satz(o,'knopf.zu'));k.appendChild(x);dazu(e,k,dazu(rolle,blatt),fuss);z.appendChild(e);
 var P={el:e,rolle:blatt,fuss:fuss,lebt:function(){return lebt&&e.isConnected},ende:function(f){L.push(f)},
  gesicht:function(id,f,c,p){var cv=el('canvas','ts-ges'+(c?' '+c:''));cv.width=72;cv.height=90;if(f)cv.style.borderColor=f;p=p||o.person(id);if(!p||!p.g){if(o.hole)P.F.push({cv:cv,id:id});return cv}P.G.push({cv:cv,key:root.AT3GESICHT.stempel(p.g),g:p.g});return cv},G:[],F:[],
  male:function(){var g=P.G,f=P.F;P.G=[];P.F=[];if(f.length)spaet(f);if(!g.length)return Promise.resolve();S=S||o.sammler(P.lebt);return S.dazu(g)},
  weg:function(){if(!lebt)return;lebt=false;L.forEach(function(f){f()});if(IO)IO.disconnect();W=[];if(S)S.zu();e.remove()}};
 // Wer noch nicht bekannt ist: erst fragen, wenn seine Zeile zu sehen ist, die neuesten zuerst; was wieder aus dem Bild rollt, wartet
 function spaet(f){if(!root.IntersectionObserver){f.forEach(function(x){x.da=1;W.push(x)});return pumpe()}
  if(!IO)IO=new root.IntersectionObserver(function(E){E.reverse().forEach(function(q){var x=q.target._ts;if(!x)return;x.da=q.isIntersecting;if(x.da&&!x.q){x.q=1;W.push(x)}});pumpe()},{root:rolle,rootMargin:'40px 0px'});
  f.forEach(function(x){x.cv._ts=x;IO.observe(x.cv)})}
 function pumpe(){while(lebt&&laeuft<2&&W.length){var x=W.pop();if(!x.cv.isConnected)continue;if(!x.da){x.q=0;continue}laeuft++;hol(x)}}
 function hol(x){o.hole(x.id).then(function(p){if(!lebt||!x.cv.isConnected||!p||!p.g)return;if(IO)IO.unobserve(x.cv);S=S||o.sammler(P.lebt);S.dazu([{cv:x.cv,key:root.AT3GESICHT.stempel(p.g),g:p.g}])},function(){}).then(function(){laeuft--;pumpe()})}
 return P}

// ── Fabian: klein im Rahmen oder ganz im Strategieraum ──
function ruhig(){return !!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches)}
function fabian(P,o,gross){var url='url('+o.basis+'scout/fabian.png'+(o.v?'?v='+o.v:'')+')',w=el('div',gross?'ts-saal':'ts-fab'),b=el('i','raum'),f=el('i','mann'),uhr=0,folge='reden',i=0,runden=2,da=true,letzte='',io;
 b.style.backgroundImage=f.style.backgroundImage=url;dazu(w,b,f);w.setAttribute('aria-hidden','true');
 function zeig(n){f.style.backgroundPosition=-(n%FAB.s)*FAB.w+'px '+-(n/FAB.s|0)*FAB.h+'px'}
 function weiter(){clearTimeout(uhr);if(!P.lebt()||!da||document.hidden)return;var F=FAB.f[folge];zeig(F[1][i]);
  if(++i>=F[1].length){i=0;if(--runden<=0){if(folge==='stehen'){var M=['klappe','daumen','kerben','schnalzen'].filter(function(x){return x!==letzte});folge=letzte=M[Math.random()*M.length|0];runden=1}else{folge='stehen';runden=2+(Math.random()*2|0)}}}
  uhr=setTimeout(weiter,1000/F[0])}
 zeig(0);if(!ruhig()){var sicht=function(){weiter()};document.addEventListener('visibilitychange',sicht);if(root.IntersectionObserver){io=new root.IntersectionObserver(function(E){da=E[E.length-1].isIntersecting;weiter()});io.observe(w)}uhr=setTimeout(weiter,30);
  P.ende(function(){clearTimeout(uhr);document.removeEventListener('visibilitychange',sicht);if(io)io.disconnect()})}
 return w}

// Ein Spruch zum Anlass; keiner wieder, bevor alle passenden dran waren. An einem Todestag nichts über Tote.
function spruch(o,art){var fest=o.fest;if(fest&&fest[art]&&!(o.still&&(TOT.test(fest[art])||art==='spend')))return fest[art];var s=neuerSpruch(o,art);if(fest)fest[art]=s;return s}
function neuerSpruch(o,art){var L=(o.S[art]||[]).slice(),G=o.gesagt||(o.gesagt={}),W,s;if(o.still){if(/^(spend|stuhl|op|tausch)$/.test(art))return'';L=L.filter(function(x){return !TOT.test(x)})}if(!L.length)return'';
 W=L.filter(function(x){return !G[x]});if(!W.length){L.forEach(function(x){delete G[x]});W=L}s=W[(o.zuf?o.zuf():Math.random())*W.length|0];G[s]=1;return s}
function sagt(P,o,art,klein){var e=el('div','ts-pap ts-sagt'),t=el('div','t'),s=spruch(o,art);if(s)t.appendChild(el('p','s','“'+s+'”'));if(klein)t.appendChild(typeof klein==='string'?el('p','k',klein):klein);return dazu(e,fabian(P,o),t)}

// ── Sätze aus talentscout.js: nennen immer die Zahl, die entschieden hat ──
function grund(o,m){var k=m.satz[0],w=m.satz[1]||{};
 if(k==='push.grenze')return satz(o,!w.name?'push.allein':w.abstand<1?'push.gleich':w.abstand<=3?'push.nah':'push.fern',{pot:w.pot,luft:w.luft,name:vor(w.name),abstand:w.abstand});
 if(k==='re.waffe')return satz(o,k,{a:w.a,b:w.b,w:mitWaffe(o,w.w),v:waffe(o,w.v)});
 if(k==='re.klasse')return satz(o,k,{a:w.a,b:w.b,k:ein(klasse(o,w.k)),w:mitWaffe(o,w.w)});
 if(k==='keep.lieb')return satz(o,'keep.'+(w.weil||'lieb'),w);
 return satz(o,k,w)}
// Zustände: verletzt, unterwegs, gebunden, Liebling, gesperrt. [Zeichen, Farbe, Text, Tage]
function zustaende(o,m,tag){var L=[],n=m.bis!=null?Math.max(1,m.bis-tag):0;if(m.lage)L.push([m.lage,'#fff4d8',satz(o,'lage.'+m.lage+(n&&m.lage!=='away'?'bis':''),{n:n}),m.lage==='bed'&&n?n:0]);if(m.lieb)L.push(['lieb','#f0c46a',satz(o,'lage.lieb'),0]);
 if(m.zu.length)L.push(['zu','#fff4d8',satz(o,'lage.zu',{was:m.zu.map(function(x){return satz(o,'zu.'+x)}).join(', ')}),0]);return L}
function marken(o,m,tag){var L=zustaende(o,m,tag);if(!L.length)return null;var e=el('span','ts-marken');L.slice(0,2).forEach(function(x){var b=el('b');dazu(b,zeichen(x[0],x[1]));if(x[3])b.appendChild(document.createTextNode(x[3]));e.appendChild(b)});return e}

// ══════ Who’s Worth It ══════
function kader(z,B,o){var n=B.leute.length,P=seite(z,o,satz(o,'kader.titel'),n===1?satz(o,'kader.eins'):satz(o,'kader.zahl',{n:n})),offen=o.offen||{},gr={},R=P.rolle,gepr=n-B.zahl.offen,liste=el('div','ts-liste');
 ORD.forEach(function(k){gr[k]=B.leute.filter(function(m){return m.gr===k})});
 R.appendChild(sagt(P,o,!n||!gepr?'offen':n<WENIG?'wenige':'kader',satz(o,!n?'kader.niemand':gepr?'kader.legende':'kader.offen')));
 function zeile(m){var b=el('button','ts-mann'),f=FARBE[m.gr],g=el('span','g'),t=el('span','n'),u=el('span','u');b.type='button';b.dataset.id=m.id;b.onclick=function(){o.los('mann',m.id)};
  dazu(g,P.gesicht(m.id,f),marken(o,m,B.tag));dazu(t,el('b','',vor(m.name)),u);dazu(b,g,t);
  if(m.gr==='offen'){u.textContent=satz(o,'kader.medicus');b.appendChild(el('span','weiss',satz(o,'kader.weiss')));return b}
  if(m.gr==='re'&&(m.neu.klasse||m.neu.waffe))dazu(u,el('s','',m.neu.klasse?klasse(o,m.klasse):waffe(o,m.waffe)),document.createTextNode(' › '),el('b','',m.neu.klasse?klasse(o,m.neu.klasse):waffe(o,m.neu.waffe)));
  else u.textContent=klasse(o,m.best)+(m.best===m.klasse?' · '+waffe(o,m.bestWaffe):'');      // bestWaffe gilt in TS2 für seine heutige Klasse: Ist er für eine andere geboren, stünde sonst „Assassin · trident“ da
  var w=el('span','w'),q=el('span','q');dazu(q,el('b','',m.ist),el('span','',m.pot));dazu(w,q,balken(m.ist,m.pot,f));
  b.setAttribute('aria-label',vor(m.name)+', '+satz(o,'gr.'+m.gr)+', '+u.textContent+', '+m.ist+' / '+m.pot);return dazu(b,w,trend(m.trend))}
 function klapp(k,L){var b=el('button','ts-klapp'),t=el('span','t'),r=el('span','r'),p=L.map(function(m){return m.pot});b.type='button';b.onclick=function(){offen[k]=1;male()};
  dazu(t,el('b','',satz(o,'kader.klapp',{n:L.length,a:Math.min.apply(null,p),b:Math.max.apply(null,p)})),el('span','auf',satz(o,'kader.auf')+' ›'));L.forEach(function(m){r.appendChild(P.gesicht(m.id,FARBE[k]))});return dazu(b,t,r)}
 function male(){liste.textContent='';ORD.forEach(function(k){var L=gr[k];if(!L.length)return;var e=el('div','ts-gruppe '+k+(L.length===1?' eins':'')),s=el('div','schild'),i=el('div','m'),zu=n>VIELE&&(k==='keep'||k==='spend')&&L.length>1;s.style.backgroundColor=FARBE[k];s.appendChild(el('b','',satz(o,'gr.'+k)));
   if(zu&&!offen[k])i.appendChild(klapp(k,L));else{L.forEach(function(m){i.appendChild(zeile(m))});if(zu){var c=el('button','ts-klapp zu',satz(o,'kader.zu'));c.type='button';c.onclick=function(){offen[k]=0;male()};i.appendChild(c)}}
   dazu(e,s,i);liste.appendChild(e)});P.male()}
 R.appendChild(liste);male();
 if(gepr&&gepr<WENIG)R.appendChild(el('p','ts-hinweis',satz(o,'kader.wenige')));
 if(n<8){R.classList.add('ts-voll');R.appendChild(fabian(P,o,1))}      // kleine Schule: unten bleibt Platz, dort steht er ganz
 if(o.bedarf!==0)P.fuss.appendChild(knopf(o,satz(o,'knopf.bedarf'),function(){o.los('bedarf')}));if(o.messer)P.fuss.appendChild(knopf(o,satz(o,'knopf.messer'),function(){o.los('messer')}));
 if(o.lesen&&!o.tun){if(!P.fuss.firstChild)P.fuss.remove();return{weg:P.weg,auf:function(k){offen[k]=1;male()}}}
 var etwas=gepr>0,a=knopf(o,satz(o,etwas?'knopf.alles':'knopf.nichts'),function(){o.los('alles',B)},'rot');a.disabled=!etwas;a.dataset.id='alles';P.fuss.appendChild(a);
 return{weg:P.weg,etwas:function(n){a.disabled=!n[0]&&!n[1];a.textContent=satz(o,n[0]?'knopf.alles':n[1]?'liste.grau':'knopf.nichts');a.classList.toggle('rot',!!n[0]||!n[1])},auf:function(k){offen[k]=1;male()}}}

var A=root.AT3SCOUTUI=root.AT3SCOUTUI||{};A.kader=kader;
A._={el:el,dazu:dazu,satz:satz,vor:vor,ein:ein,waffe:waffe,mitWaffe:mitWaffe,klasse:klasse,zahl:zahl,pz:pz,knopf:knopf,zeichen:zeichen,trend:trend,balken:balken,seite:seite,fabian:fabian,ruhig:ruhig,spruch:spruch,sagt:sagt,grund:grund,zustaende:zustaende,marken:marken,FARBE:FARBE,FAB:FAB};
})(self);
