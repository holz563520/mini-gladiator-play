// WAS DIE DATEI TUT: Baukasten für Innenräume bei Nacht (self.AT3INNEN, Arena Theory 3.0, Schritt NA3, NACHTARBEIT_FAHRPLAN.md). Ein Raum ist 520 × 360 Weltpunkte, Rückwand oben, Vorderwand weggelassen;
// derselbe Raum ist doppelt gezeigt das Kampffeld (1040 × 720). Möbel stehen in innen/moebel.js, Farben und Muster je Baustil in innen/stil-<name>.js (stilAnmelden), Raumpläne hier (raumAnmelden), die elf Raumarten aus NA6 in innen/raeume.js (lade() holt sie mit; dort auch raumVon(haus, i) für die sieben Häuser).
// · b=baue({art, stil, stand, seed, stufe, kampf:0|1[, truhen]}): kleine reine Daten. M=maler(b), je Bild M.schritt(3) bis true, dann M.bild (immer 1040 × 720).
// · Ansicht: leben(b, dt, stufe) rechnet Uhr und Gehörstufe (0 schlafen, 1 einer dreht sich um, 2 einer sitzt und eine Kerze geht an, 3 alle stehen), zeichne(b, g, {figuren}) malt das ganze Bild in b.w × b.h:
//   Grundbild, Kerzenschein (flackert), Bewegtes, Schläfer und fremde Figuren {x, fy, male(g)} in der richtigen Reihenfolge (was davor steht, wird als Ausschnitt noch einmal darübergelegt).
// · Kampf: hintergrund(b, g) statt drawImage(M.bild), battle.obstacles=hindernisse(b), MG.drawSprite=zeichner(b), Plätze start(b, {team, gegner}). Möbel an der Wand liegen hinter einer glatten Kante, freistehende sind je ein Kreis:
//   die Kämpfer aus 1.0 haben keine Wegsuche und blieben sonst in Nischen hängen.
// · plaetze(b): tuer, weiter, betten (immer fünf: erst echte Betten, dann Matten, die nur daliegen, wenn jemand darauf schläft), truhen (drei), kerze, fenster ({x, y, w, h} in der Rückwand, NA18b), offen (Hof und Garten). belege(b, [Bildstreifen|null, …]) legt echte Figuren
//   (KK.ludusbild aus kampfkern.js) in die Betten (dritter Wert 1 = wer schon liegt, bleibt); tot(b, i), tief(b, i, 0|1) (wacht nicht auf), kerze(b, 0|1), truhe(b, i, auf), toene(b, bild, x, fy) (fremde Figur ins Licht des Raums), witze(b), frei(b), speicher(b).
// · Licht: wird einmal je Raum gerechnet, nicht je Bild. Mond durchs Fenster oder über dem Hof, Lampen und Kerzen mit echten Schatten der Möbel; Kerzen, die ausgehen können, liegen als eigene Schicht darüber.
// · Kosten: Vorzeichnen in Häppchen; danach je Bild rund zehn drawImage. Nichts wird gespeichert, nichts hängt an der Weltgröße. Menschen und Tiere sind nie gemalt (Regel 22).
// Notausschalter ?na3=0 oder ?na=0 (AUS; wer einbindet, fragt AT3INNEN.AUS). Zahlen sind Vorschläge (Regel 11). Probeseite innenraum-probe.html, Werkzeug tools/na-raum.cjs.
(function(root){
'use strict';
var W=520,H=360,WF=108,X0=10,X1=510,UN=346,Q=4,D=root.document,AUS=!!(root.location&&/[?&]na3?=0(?![0-9])/.test(root.location.search||''));
var ART={VORN:0,OBEN:1,BODEN:2,LICHT:3,WAND:4,SCHNITT:5};                    // Flächenart je Bildpunkt fürs Licht
function hs(a,b,c){var x=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)+Math.imul(c|0,1274126177)|0;x=Math.imul(x^(x>>>13),1274126177);x^=x>>>16;return (x>>>0)/4294967296}
function jetzt(){return root.performance?root.performance.now():Date.now()}
function leinwand(w,h){var c;if(D&&D.createElement){c=D.createElement('canvas');c.width=w;c.height=h}else c=new root.OffscreenCanvas(w,h);return c}
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
var SH={};function shade(c,f){var k=c+f.toFixed(2),v=SH[k];if(v)return v;var n=parseInt(c.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;function q(a){return Math.max(0,Math.min(255,Math.round(a*f)))}return SH[k]='#'+((1<<24)|(q(r)<<16)|(q(g)<<8)|q(b)).toString(16).slice(1)}
function oval(g,cx,cy,rx,ry,c){g.fillStyle=c;for(var y=-Math.ceil(ry);y<=ry;y++){var t=1-(y*y)/(ry*ry);if(t<=0)continue;var w=Math.round(rx*Math.sqrt(t));if(w>0)g.fillRect(Math.round(cx)-w,Math.round(cy)+y,w*2,1)}}
function linie(g,x0,y0,x1,y1,c,b){var n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));g.fillStyle=c;b=b||1;for(var i=0;i<=n;i++)g.fillRect(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),b,b)}
function text(g,s,x,y,px,c,al,dreh){g.save();g.translate(x,y);if(dreh)g.rotate(dreh);g.font=px+'px "AT3 Text",monospace';g.textAlign=al||'center';g.textBaseline='middle';g.fillStyle=c;g.fillText(s,0,0);g.restore()}
function schild(g,s,x,y,w,h,o){o=o||{};R(g,x,y,w,h,'#24160c');R(g,x+1,y+1,w-2,h-2,o.grund||'#a47a46');R(g,x+1,y+1,w-2,1,shade(o.grund||'#a47a46',1.25));R(g,x+1,y+h-2,w-2,1,shade(o.grund||'#a47a46',.7));text(g,s,x+w/2,y+h/2+.5,o.px||8,o.c||'#24160c')}
function zettel(g,s,x,y,w,h,o){o=o||{};var f=o.grund||'#e8dcb8',Zl=[].concat(s),i;R(g,x+1,y+1,w,h,'rgba(0,0,0,.35)');R(g,x,y,w,h,f);R(g,x,y,w,1,'#fff6d8');R(g,x+w-3,y+h-3,3,3,shade(f,.75));for(i=0;i<Zl.length;i++)text(g,Zl[i],o.al==='left'?x+3:x+w/2,y+(h/(Zl.length))*(i+.5)+.5,o.px||7,o.c||'#3a2416',o.al)}
var Z={hs:hs,R:R,shade:shade,oval:oval,linie:linie,text:text,schild:schild,zettel:zettel,W:W,H:H,WF:WF,X0:X0,X1:X1,UN:UN};

// ══════ Stile, Möbel, Räume anmelden ══════
var STILE={},MOEBEL={},BEWEGT={},RAEUME={};
var VERWANDT={'style-10':['mudbrick','marble'],'mudbrick':['style-10','style-11','marble'],'step-pyramid':['mudbrick','style-12','marble'],'style-12':['fieldstone','step-pyramid','marble'],'pagoda':['stilts','palisade','marble'],
 'fieldstone':['palisade','style-12','marble'],'palisade':['style-09','fieldstone','marble'],'style-09':['palisade','fieldstone','marble'],'stilts':['pagoda','style-11','marble'],'style-11':['mudbrick','tents','marble'],'tents':['style-11','stilts','marble']};
function stilAnmelden(name,o){var s={name:name};for(var k in o)s[k]=o[k];STILE[name]=s;return s}
function ersatz(name){var L=VERWANDT[name]||[];for(var i=0;i<L.length;i++)if(STILE[L[i]])return STILE[L[i]];for(var k in STILE)return STILE.marble||STILE[k];return null}
function stil(name){var s=STILE[name],e;if(!s)return ersatz(name);if(name==='marble')return s;e=ersatz(name);if(!e||e===s)return s;var z={};for(var k in e)z[k]=e[k];for(k in s)if(s[k]!=null)z[k]=k==='eigen'?misch(z.eigen,s.eigen):s[k];return z}
function misch(a,b){var z={},k;for(k in a)z[k]=a[k];for(k in b)z[k]=b[k];return z}
function guete(stand){return stand>=5?2:stand>=3?1:0}

// ══════ Raumpläne ══════ plan(b, q) → {front, teile:[[art, x (links), fy (Fußlinie) oder y bei Wandsachen, o]], bewegt:[[art, x, y, fy, o]], betten, truhen, tuer, weiter, kerze, licht, mond, amb, witze, boden, wand}
function raumAnmelden(art,plan){RAEUME[art]=plan}
var ERSATZRAUM={stube:'schreibzimmer',kammer:'schlafzimmer',treppe:'vorhalle',flur:'vorhalle',laden:'vorhalle',garten:'hof',halle:'vorhalle',gesinde:'schlafzimmer',wachstube:'vorhalle',galerie:'vorhalle',schatzkammer:'schreibzimmer'};
function mw(o){var s={};for(var k in o)s[k]=o[k];return s}
var WARM=[1.34,.88,.44],LAMPE=[1.18,.80,.42],GLUT=[1.3,.60,.28],MOND=[.32,.48,.78];

raumAnmelden('vorhalle',function(b,q){return{front:160,wand:'rot',boden:'mosaik',emblem:'WE COME',amb:[.43,.42,.52],
 tuer:{x:30,w:62,art:'haustuer'},weiter:{x:440,w:40,art:'bogen'},fenster:[{x:212,w:42,h0:44,h1:86,rund:1}],
 mond:{fenster:1,mx:.42,my:1.75,f:MOND},
 licht:[{x:149,y:128,h:62,r:150,f:LAMPE},{x:409,y:150,h:58,r:170,f:WARM,k:'kerze'},{x:20,y:262,h:44,r:120,f:LAMPE,k:'alarm'}],
 teile:[['schluesselbrett',98,52,{}],['ahnen',272,24,{}],['waffenstaender',102,150,{}],['liege',186,156,{q:Math.min(1,q),decke:1}],['bank',282,152,{}],['kandelaber',400,152,{q:q,kerze:1}],
  ['saeule',142,232,{r:13}],['saeule',366,232,{r:13}],['amphore',16,196,{v:1}],['pflanze',478,196,{v:1}],['kandelaber',11,268,{q:q,klein:1}],['schuhe',60,122,{}],['helmsuppe',252,164,{}],
  ['amphore',22,342,{v:2}],['amphore',42,346,{v:3}],['bruestung',398,346,{}]],
 bewegt:[['haengelampe',138,0,118,{}],['kerzen',398,86,152.2,{q:q}],['fenstertuch',206,18,109,{farbe:0}],['staub',236,150,400,{}],['bogentuch',440,38,109,{}]],
 betten:[{x:190,y:156,liege:'bett',blick:1},{x:286,y:152,liege:'bank',blick:-1},{x:150,y:330,liege:'matte',blick:1},{x:232,y:334,liege:'matte',blick:-1},{x:314,y:330,liege:'matte',blick:1}],
 truhen:[{x:482,y:262},{x:96,y:334},{x:482,y:312}],kerze:[409,92],
 witze:[{id:'welcome',x:260,y:246,text:'The mosaic says WE COME. The L fell out years ago. Nobody complained.'},{id:'spare-key',x:106,y:64,text:'Five bolts on the door. The spare key hangs next to it, labelled.'},{id:'ancestors',x:330,y:54,text:'The ancestors, each with his cause of death. OLD AGE looks away. It was not old age.'},{id:'helmet-soup',x:260,y:158,text:'The night watchman eats soup out of his helmet.'},{id:'weapons-here',x:118,y:126,text:'Guests leave their weapons here. Nobody has ever come back for them.'}]}});

raumAnmelden('hof',function(b,q){return{front:186,wand:'hof',boden:'platten',offen:1,amb:[.31,.34,.48],
 tuer:{x:52,w:38,art:'bogen'},weiter:{x:430,w:38,art:'innentuer'},fenster:[],
 mond:{offen:1,mx:-.55,my:.62,f:[.27,.39,.62]},
 licht:[{x:156,y:128,h:44,r:185,f:WARM},{x:364,y:128,h:44,r:185,f:WARM},{x:474,y:178,h:22,r:165,f:WARM,k:'kerze'},{x:22,y:178,h:30,r:120,f:LAMPE,k:'alarm'}],
 teile:[['dachsaeule',30,124,{}],['dachsaeule',122,124,{}],['dachsaeule',204,124,{}],['dachsaeule',300,124,{}],['dachsaeule',382,124,{}],['dachsaeule',474,124,{}],
  ['liege',114,150,{q:0,matte:1}],['liege',338,150,{q:0,matte:1}],['becken',185,182,{}],['beckenschild',344,184,{}],['fuesse',78,176,{}],['hocker',464,184,{kerze:1}],['hocker',14,184,{}],
  ['sonnenuhr',104,250,{r:13}],['baumtopf',396,256,{r:15}],['pflanze',14,344,{v:0}],['pflanze',478,344,{v:2}],['amphore',60,346,{v:1}],['kiste',428,346,{}]],
 bewegt:[['laterne',146,58,126,{}],['laterne',354,58,126,{}],['waesche',214,44,125,{}],['wasser',195,144,182.2,{}],['kerze1',472,150,184.2,{}],['sterne',10,0,1,{}]],
 betten:[{x:118,y:150,liege:'matte1',blick:1},{x:342,y:150,liege:'matte1',blick:-1},{x:140,y:330,liege:'matte',blick:1},{x:232,y:334,liege:'matte',blick:-1},{x:324,y:330,liege:'matte',blick:1}],
 truhen:[{x:36,y:262},{x:482,y:250},{x:120,y:338}],kerze:[474,155],
 witze:[{id:'sundial',x:120,y:226,text:'The sundial. A note says it is closed at night. Assassins must ask somebody.'},{id:'one-sandal',x:286,y:160,text:'NO DROWNING. One sandal floats in the basin. The rope goes down.'},{id:'partner',x:96,y:150,text:'Statue of the business partner. Only the feet are left. The business is doing well.'},{id:'love-pants',x:250,y:70,text:'The laundry. Nobody in this house will admit to the hearts.'}]}});

raumAnmelden('schlafzimmer',function(b,q){return{front:166,wand:'blau',boden:'sektil',amb:[.39,.42,.58],
 tuer:{x:26,w:38,art:'innentuer'},weiter:{x:452,w:38,art:'innentuer'},fenster:[{x:292,w:46,h0:36,h1:90,rund:1}],
 mond:{fenster:1,mx:-.30,my:1.55,f:[.33,.50,.80]},
 licht:[{x:262,y:158,h:32,r:180,f:WARM,k:'kerze'},{x:446,y:150,h:30,r:150,f:LAMPE,k:'alarm'},{x:78,y:134,h:58,r:110,f:LAMPE}],
 teile:[['teppich',178,206,{q:q}],['stickbild',84,30,{}],['klingelzug',122,16,{}],['himmelbett',136,157,{q:q}],['himmelvorn',136,161,{q:q}],['nachttisch',250,160,{q:q,vorkoster:1}],['bett',350,158,{q:Math.max(0,q-1)+1}],['nachttisch',432,154,{q:q,klein:1}],
  ['fremdschuhe',216,161,{}],['waschtisch',86,152,{q:q}],['spiegel',18,206,{q:q}],['kleiderstuhl',470,214,{}],['hocker2',122,232,{r:12}],['paravent',14,344,{}],['nachttopf',70,342,{}],['pflanze',476,344,{v:1}]],
 bewegt:[['wandlampe',70,38,109,{}],['fenstertuch',284,14,109,{farbe:1,gross:1}],['kerze1',260,127,160.8,{}],['kerze1',444,123,154.2,{k:'alarm'}],['dolch',174,75,161.5,{}],['staub',250,170,400,{}]],
 betten:[{x:146,y:158,liege:'himmelbett',blick:1},{x:355,y:158,liege:'bett',blick:-1},{x:150,y:332,liege:'matte',blick:1},{x:232,y:336,liege:'matte',blick:-1},{x:314,y:332,liege:'matte',blick:1}],
 truhen:[{x:310,y:148},{x:392,y:334},{x:118,y:334}],kerze:[262,129],
 witze:[{id:'dagger-hair',x:176,y:92,text:'A dagger hangs over the pillow by one hair. He says it helps him think. It is tested every spring.'},{id:'foreign-boots',x:224,y:158,text:'Boots stick out from under the bed. They are not his size.'},{id:'taster',x:258,y:146,text:'The night cup. TASTED BY No. 9.'},{id:'sleep-light',x:99,y:42,text:'Embroidered by his wife: SLEEP LIGHT. He took it as a kindness.'},{id:'bell',x:122,y:50,text:'The bell rope to the guards. It has been cut. There is a note: SHOUT.'}]}});

raumAnmelden('schreibzimmer',function(b,q){return{front:170,wand:'gruen',boden:'schach',amb:[.44,.45,.57],
 tuer:{x:26,w:38,art:'innentuer'},weiter:{x:458,w:34,art:'eisentuer'},fenster:[{x:172,w:36,h0:42,h1:90,rund:0}],
 mond:{fenster:1,mx:.35,my:1.7,f:[.33,.50,.80]},
 licht:[{x:244,y:158,h:42,r:185,f:WARM,k:'kerze'},{x:432,y:232,h:20,r:130,f:GLUT},{x:20,y:196,h:44,r:120,f:LAMPE,k:'alarm'},{x:334,y:122,h:60,r:95,f:LAMPE}],
 teile:[['schuldrolle',284,176,{}],['tintenspur',112,176,{}],['regal',80,140,{q:q}],['testament',222,34,{}],['fachregal',360,30,{}],['schreibtisch',208,166,{q:q}],['bueste',306,160,{}],['liege',364,156,{q:Math.min(1,q),decke:2}],
  ['kohlebecken',420,242,{r:14}],['kandelaber',11,202,{q:q,klein:1}],['waage',128,252,{r:12}],['stuhl',236,190,{hinten:1}],['kiste',18,346,{papier:1}],['papierkorb',70,344,{}],['rollenfass',474,342,{}]],
 bewegt:[['fenstertuch',166,16,109,{farbe:2}],['kerze1',242,117,166.2,{}],['glut',423,214,242.2,{}],['wandlampe',326,36,109,{}],['staub',206,160,400,{}]],
 betten:[{x:368,y:156,liege:'bett',blick:-1},{x:150,y:330,liege:'matte',blick:1},{x:232,y:334,liege:'matte',blick:-1},{x:314,y:330,liege:'matte',blick:1},{x:396,y:334,liege:'matte',blick:-1}],
 truhen:[{x:156,y:160},{x:482,y:262},{x:122,y:336}],kerze:[244,119],
 witze:[{id:'debt-scroll',x:276,y:196,text:'WHO I OWE runs from the desk across the floor. WHO OWES ME fits on a thumbnail.'},{id:'big-bust',x:322,y:128,text:'His own bust. Too big for the stand. The stand has filed a complaint.'},{id:'ink-feet',x:118,y:180,text:'Bare ink footprints walk to the shelf and stop there.'},{id:'taxes',x:434,y:216,text:'Something labelled TAXES keeps the room warm.'},{id:'will',x:240,y:52,text:'The will, draft 14. Most names have been crossed out. Some by themselves.'}]}});

// ══════ Raum bauen ══════
var RT=typeof WeakMap==='function'?new WeakMap():null;function lauf(b){var r=RT.get(b);if(!r){r={t:0,ofen:[],leute:[],truhe:[0,0,0],wach:0,aus:{},frei:false};RT.set(b,r)}return r}
function plan(b){var r=lauf(b);if(r.plan)return r.plan;var art=RAEUME[b.art]?b.art:ERSATZRAUM[b.art]&&RAEUME[ERSATZRAUM[b.art]]?ERSATZRAUM[b.art]:'vorhalle';return r.plan=RAEUME[art](b,guete(b.stand))}
function baue(o){o=o||{};var k=o.kampf?1:0;return{art:o.art||'vorhalle',stil:o.stil||'marble',stand:o.stand==null?6:o.stand|0,seed:(o.seed|0)||1,stufe:Math.max(0,Math.min(3,o.stufe|0)),kampf:k,kerze:1,truhen:o.truhen==null?(o.art==='schlafzimmer'||o.art==='schreibzimmer'?1:0):Math.max(0,Math.min(3,o.truhen|0)),w:W*(1+k),h:H*(1+k),mass:1+k}}
function plaetze(b){var P=plan(b),m=b.mass;return{tuer:[(P.tuer.x+P.tuer.w/2)*m,(WF+6)*m],weiter:[(P.weiter.x+P.weiter.w/2)*m,(WF+6)*m],betten:P.betten.map(function(e){return{x:(e.x+30)*m,y:e.y*m,liege:e.liege,blick:e.blick}}),truhen:P.truhen.map(function(e){return{x:e.x*m,y:e.y*m}}),kerze:[P.kerze[0]*m,P.kerze[1]*m],fenster:(P.fenster||[]).map(function(f){return{x:f.x*m,y:(WF-f.h1)*m,w:f.w*m,h:(f.h1-f.h0)*m,rund:f.rund}}),offen:P.offen?1:0}}
function witze(b){var m=b.mass;return plan(b).witze.map(function(w){return{id:w.id,x:w.x*m,y:w.y*m,text:w.text}})}
function teilDef(b,art){var S=stil(b.stil);return S&&S.eigen&&S.eigen[art]||MOEBEL[art]}
// stehende Teile in Zeichenreihenfolge, mit Kasten für Schatten und Ausschnitt
function stehend(b){var r=lauf(b);if(r.st)return r.st;var P=plan(b),L=[];P.teile.forEach(function(t,i){var d=teilDef(b,t[0]);if(!d||d.wand||d.flach)return;var o=mw(t[3]);o.seed=b.seed*13+i;L.push({art:t[0],d:d,x:t[1],fy:t[2],w:d.w,h:d.h,o:o,kasten:[t[1]+(d.rand||2),t[2]-(d.tief||8),t[1]+d.w-(d.rand||2),t[2],d.hoch==null?d.h:d.hoch],r:o.r||0})});
 L.sort(function(a,c){return a.fy-c.fy||a.x-c.x});return r.st=L}

// ── Kampf ── immer in Kampfpunkten (1040 × 720)
function hindernisse(b){var P=plan(b),L=[],g=220,x;for(x=85;x<=955;x+=43.5)L.push({x:x,y:P.front*2-g,r:g,type:'none',hp:9999});
 stehend(b).forEach(function(t,i){var mx=(t.x+t.w/2)*2;if(t.r)L.push({x:mx,y:t.fy*2-8,r:t.r*2,type:'sprite',hp:9999,sid:i,bild:t.art,v:0});else if(t.fy>P.front+60&&t.x+t.w>44&&t.x<476)L.push({x:mx,y:t.fy*2+30,r:4,type:'sprite',hp:9999,sid:i,bild:t.art,v:0})});return L}
function schieb(liste,a,rad){for(var i=0;i<liste.length;i++){var o=liste[i];if(!(o.hp>0)||!o.r)continue;var dx=a.x-o.x,dy=a.y-o.y,m=o.r+(rad||a.r||12);if(dx>=m||dx<=-m||dy>=m||dy<=-m)continue;var d=Math.hypot(dx,dy);if(d<m){if(d<.01){dx=1;dy=0;d=1}a.x=o.x+dx/d*m;a.y=o.y+dy/d*m}}return a}
function zahl(v,s){return v==null?s:Array.isArray(v)?v.length:v|0}
// Trupp an der Tür, durch die er kam; jeder Bewohner vor seinem Bett, die übrigen beim Durchgang
function start(b,o){o=o||{};var nT=zahl(o.team,5),nG=zahl(o.gegner,5),P=plan(b),S=hindernisse(b),K=[],x,y,F=P.front*2;
 for(y=F+24;y<=600;y+=10)for(x=130;x<=910;x+=10)if(S.every(function(h){return Math.hypot(h.x-x,h.y-y)>=h.r+18}))K.push([x,y]);
 var tx=(P.tuer.x+P.tuer.w/2)*2,T=[],G=[];function setz(L,wx,wy,ab,fern){var bd=1e9,bp=null;K.forEach(function(p){var d=Math.hypot(p[0]-wx,(p[1]-wy)*1.15);if(d>=bd)return;if(T.concat(G).some(function(q){return Math.hypot(q.x-p[0],q.y-p[1])<ab})||fern&&T.some(function(q){return Math.hypot(q.x-p[0],q.y-p[1])<fern}))return;bd=d;bp=p});if(bp)L.push({x:bp[0],y:bp[1],a:0});return !!bp}
 for(var i=0;i<nT;i++)setz(T,tx+(i%2)*56,F+40+i*46,50,0)||setz(T,tx,F+60,40,0);
 for(i=0;i<nG;i++){var e=P.betten[i],wx=e&&e.liege!=='matte'?(e.x+30)*2:640+(i*97)%220,wy=e&&e.liege!=='matte'?F+40:F+60+(i*61)%200;setz(G,wx,wy,52,150)||setz(G,wx,wy,44,130)||setz(G,wx,wy,38,112)}
 function mitte(L){return{x:L.reduce(function(s,p){return s+p.x},0)/(L.length||1),y:L.reduce(function(s,p){return s+p.y},0)/(L.length||1)}}var mt=mitte(T),mg=mitte(G);T.forEach(function(p){p.a=Math.atan2(mg.y-p.y,mg.x-p.x)});G.forEach(function(p){p.a=Math.atan2(mt.y-p.y,mt.x-p.x)});return{team:T,gegner:G}}

// ══════ Licht ══════ Weltpunkte (x, y Boden, h Höhe); in die Tiefe zählt jeder Punkt 1,3-fach, weil der Boden schräg gesehen wird
var TIEF=1.3,BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function verdeckt(K,ax,ay,ah,bx,by,bh){for(var i=0;i<K.length;i++){var k=K[i];if(bx>k[0]&&bx<k[2]&&by>k[1]&&by<k[3]||ax>k[0]&&ax<k[2]&&ay>k[1]&&ay<k[3])continue;var t0=0,t1=1,d=bx-ax,u,v,s;
  if(Math.abs(d)<1e-6){if(ax<=k[0]||ax>=k[2])continue}else{u=(k[0]-ax)/d;v=(k[2]-ax)/d;if(u>v){s=u;u=v;v=s}if(u>t0)t0=u;if(v<t1)t1=v}
  d=by-ay;if(Math.abs(d)<1e-6){if(ay<=k[1]||ay>=k[3])continue}else{u=(k[1]-ay)/d;v=(k[3]-ay)/d;if(u>v){s=u;u=v;v=s}if(u>t0)t0=u;if(v<t1)t1=v}
  if(t0<t1&&Math.min(ah+(bh-ah)*t0,ah+(bh-ah)*t1)<k[4])return true}return false}
function lichtwerk(b){var P=plan(b),K=stehend(b).filter(function(t){return !t.d.durch}).map(function(t){return t.kasten}),Lt=P.licht,GB=W/Q+2,GH=Math.ceil((UN-WF)/Q)+3,WH=Math.ceil(WF/Q)+2,A=P.amb,mo=P.mond,F=P.fenster||[],LW={},J=[];
 // Sichtraster je Lampe: Boden und Wand; Mond über dem Hof ebenso
 var V=Lt.map(function(){return{b:new Uint8Array(GB*GH),w:new Uint8Array(GB*WH)}}),MV=mo&&mo.offen?{b:new Uint8Array(GB*GH),w:new Uint8Array(GB*WH)}:null;
 function mondFrei(x,y,h){var o=130;if(y<WF+15&&h<66){var hd=(WF+15-y)/mo.my;if(h+hd>66||mo.my<=0)return false}return !verdeckt(K,x+mo.mx*o,y+mo.my*o,h+o,x,y,h)}
 function zeile(l,v,j,wand){for(var i=0;i<GB;i++){var x=i*Q,y=wand?WF+1:WF+j*Q,h=wand?j*Q:0,s=l?!verdeckt(K,l.x,l.y,l.h,x,y,h):mondFrei(x,y,h);(wand?v.w:v.b)[j*GB+i]=s?255:0}}
 Lt.concat(MV?[null]:[]).forEach(function(l,n){var v=l?V[n]:MV;for(var j=0;j<GH;j+=6)(function(j){J.push(function(){for(var i=j;i<Math.min(GH,j+6);i++)zeile(l,v,i,false)})})(j);for(j=0;j<WH;j+=6)(function(j){J.push(function(){for(var i=j;i<Math.min(WH,j+6);i++)zeile(l,v,i,true)})})(j)});
 function sicht(a,x,u,n){var i=x/Q|0,j=u/Q|0;if(j>n-2)j=n-2;if(j<0)j=0;var fx=x/Q-i,fy=u/Q-j,q=j*GB+i;return((a[q]*(1-fx)+a[q+1]*fx)*(1-fy)+(a[q+GB]*(1-fx)+a[q+GB+1]*fx)*fy)/255}
 // Mondfleck: Rückweg zum Fenster in der Rückwand, Sprossen und runder Bogen werfen Schatten
 function fleck(x,y,h){var hw=h+(y-WF)/mo.my;if(hw<30||hw>100)return 0;var xw=x-mo.mx*(y-WF)/mo.my;for(var i=0;i<F.length;i++){var f=F[i];if(xw<=f.x||xw>=f.x+f.w||hw<=f.h0||hw>=f.h1)continue;var m=f.x+f.w/2;if(f.rund){var ro=f.w/2,dy=hw-(f.h1-ro);if(dy>0&&dy*dy+(xw-m)*(xw-m)>ro*ro)continue}
   if(Math.abs(xw-m)<1.3||Math.abs(hw-(f.h0+f.h1)/2)<1.6)return .25;if(verdeckt(K,xw,WF,hw,x,y,h))return .1;var ra=Math.min(xw-f.x,f.x+f.w-xw,hw-f.h0);return ra<1.5?.6:1}return 0}
 LW.r=LW.g=LW.b=0;LW.k=[0,0,0];LW.q=[0,0,0];
 // Licht an einem Punkt: fest → r, g, b; löschbare Kerzen → k (mit: null keine, 'kerze', 'alle' beide zusammen); 'schicht' trennt sie: k Kerze, q Alarmkerze
 LW.an=function(x,y,h,art,mit){var ao=1,r,g,l,bl,i;if(art===ART.WAND){ao=.80+.20*Math.min(1,h/20);if(h>92)ao*=1-(h-92)*.03}else if(art===ART.BODEN){ao=1-.42*Math.exp(-(y-WF)/8);if(y>UN-26)ao*=1-(y-UN+26)*.012}
  l=Math.min(x-X0,X1-x);if(l<22)ao*=.72+.28*Math.max(0,l)/22;var oben=art===ART.OBEN?1.12:art===ART.VORN?.90:1;r=A[0]*ao*oben;g=A[1]*ao*oben;bl=A[2]*ao*oben;
  if(mo){var m=0;if(mo.offen){m=(art===ART.WAND?sicht(MV.w,x,h,WH):sicht(MV.b,x,Math.max(0,y+(art===ART.BODEN?0:2)-WF),GH))*(art===ART.WAND?.55:art===ART.VORN?.62:.86)}else if(art!==ART.WAND&&y>WF+20)m=fleck(x,y,h)*(art===ART.VORN?.62:1.15);if(m>0){r+=mo.f[0]*m;g+=mo.f[1]*m;bl+=mo.f[2]*m}}
  var k0=0,k1=0,k2=0,q0=0,q1=0,q2=0;for(i=0;i<Lt.length;i++){l=Lt[i];if(l.k&&l.k!==mit&&mit!=='alle'&&mit!=='schicht')continue;var dx=x-l.x,dy=(y-l.y)*TIEF,dh=h-l.h,d=Math.sqrt(dx*dx+dy*dy+dh*dh);if(d>=l.r)continue;var a=1-d/l.r;a=a*a*(1.25-.25*a)*1.35;var c=art===ART.WAND?(l.y-WF)*TIEF:art===ART.VORN?dy<0?-dy:-dy*.35:-dh;c=.42+.58*Math.max(0,Math.min(1,c/(d+6)*1.25));if(art===ART.VORN&&dy>4)c*=.62;
    var v=art===ART.WAND?sicht(V[i].w,x,h,WH):sicht(V[i].b,x,Math.max(0,y+(art===ART.BODEN?0:3)-WF),GH);if(art===ART.VORN||art===ART.OBEN)v=.35+.65*v;a*=c*(.06+.94*v);if(l.k==='alarm'&&mit==='schicht'){q0+=l.f[0]*a;q1+=l.f[1]*a;q2+=l.f[2]*a}else if(l.k){k0+=l.f[0]*a;k1+=l.f[1]*a;k2+=l.f[2]*a}else{r+=l.f[0]*a;g+=l.f[1]*a;bl+=l.f[2]*a}}
  LW.r=r;LW.g=g;LW.b=bl;LW.k[0]=k0;LW.k[1]=k1;LW.k[2]=k2;LW.q[0]=q0;LW.q[1]=q1;LW.q[2]=q2};
 LW.schritte=J;return LW}
// Stufen mit feinem Raster statt glatter Verläufe: bleibt Pixelbild
function stufig(m,x,y){return Math.floor(m*26+BAY[(y&3)*4+(x&3)]/16)/26}

// ══════ Maler ══════
function maler(b){var r=lauf(b),J=[],i=0,P=plan(b),S=stil(b.stil),q=guete(b.stand),ST=stehend(b),wk,g,tmp,tg,band,LW=lichtwerk(b),FY=new Uint16Array(W*H),AR=new Uint8Array(W*H),WE=new Uint8Array(W*H),bild,bg,off=[0,0,1];r.frei=false;
 function marke(art){return function(x,y,w,h){x=Math.round(x+off[0]);y=Math.round(y+off[1]);for(var j=Math.max(0,y);j<Math.min(H,y+h);j++)for(var k=Math.max(0,x);k<Math.min(W,x+w);k++)if(off[2]||AR[j*W+k]<=1&&WE[j*W+k]===off[3])AR[j*W+k]=art}}
 var w=mw(Z);w.b=b;w.q=q;w.seed=b.seed;w.P=P;w.licht=marke(ART.LICHT);w.oben=marke(ART.OBEN);w.stil=S;
 function neu(c,wm){var x=c.getContext('2d',wm?{willReadFrequently:true}:undefined);x.imageSmoothingEnabled=false;return x}
 J.push(function(){wk=leinwand(W*2,H*2);g=neu(wk,true);g.scale(2,2);R(g,0,0,1,1,'#000')},function(){tmp=leinwand(440,400);tg=neu(tmp,true)},function(){band=leinwand(W*2,2);neu(band)},function(){bild=leinwand(W*2,H*2);bg=bild.getContext('2d',{alpha:false});bg.imageSmoothingEnabled=false;bg.fillRect(0,0,1,1)});for(var gz=0;gz<H;gz+=90)(function(y0){J.push(function(){for(var y=y0;y<y0+90;y++)for(var x=0,o=y*W;x<W;x++,o++){if(x<X0||x>=X1||y>=UN){AR[o]=ART.SCHNITT;FY[o]=y}else if(y<WF){AR[o]=ART.WAND;FY[o]=WF}else{AR[o]=ART.BODEN;FY[o]=y}}})})(gz);
 function gleich(){g.getImageData(0,0,1,1)}      // Befehle sofort ausführen: sonst staut der Browser sie und erledigt sie irgendwann alle auf einmal
 (S.boden(w)||[]).concat(S.wand(w)||[]).forEach(function(f){J.push(function(){f(g);gleich()})});
 J.push(function(){(S.tuer||function(){})(g,w,P.tuer,'tuer');gleich()},function(){(S.tuer||function(){})(g,w,P.weiter,'weiter');gleich()});(P.fenster||[]).forEach(function(f){J.push(function(){S.fenster(g,w,f);gleich()})});
 P.teile.forEach(function(t,n){var d=teilDef(b,t[0]);if(!d||!d.wand&&!d.flach)return;for(var k=0;k<(d.schritte||1);k++)(function(k){J.push(function(){var o=mw(t[3]);o.seed=b.seed*13+n;o.schritt=k;off=[t[1],t[2],1];g.save();g.translate(t[1],t[2]);d.male(g,o,w);g.restore();off=[0,0,1];gleich()})})(k)});
 // Weicher Schatten am Boden rund um jedes Möbel, dann das Möbel selbst: eigener Kasten, daraus Fußlinie und Fläche je Bildpunkt
 ST.forEach(function(t,n){var merk=[];for(var z=0;z<(t.d.schritte||1);z++)(function(z){J.push(function(){var k=t.kasten,a,y0=t.y0=Math.round(t.fy-t.h);if(!z){for(a=3;a>0;a--)R(g,Math.max(X0,k[0]-a),k[3]-Math.min(8,k[3]-k[1])+2-a+3,Math.min(X1,k[2]+a)-Math.max(X0,k[0]-a),Math.min(8,k[3]-k[1])+a-2,'rgba(8,6,14,.22)');tg.setTransform(1,0,0,1,0,0);tg.clearRect(0,0,t.w*2+8,t.h*2+8);tg.setTransform(2,0,0,2,0,0)}
   off=[t.x,y0,0,n+1];t.o.schritt=z;w.oben=function(x,y,ww,h){merk.push([x,y,ww,h,ART.OBEN])};w.licht=function(x,y,ww,h){merk.push([x,y,ww,h,ART.LICHT])};t.d.male(tg,t.o,w);tg.getImageData(0,0,1,1);w.oben=marke(ART.OBEN);w.licht=marke(ART.LICHT)})})(z);
  // große Möbel zeilenweise in Stücken (rund 5000 Weltpunkte je Häppchen)
  for(var yb=0,sb=Math.max(8,Math.ceil(5000/t.w));yb<t.h;yb+=sb)(function(yb){J.push(function(){var y0=t.y0,hb=Math.min(sb,t.h-yb),im=tg.getImageData(0,yb*2,t.w*2,hb*2).data,x,y,o;for(y=yb;y<yb+hb;y++){if(y0+y<0||y0+y>=H)continue;for(x=0;x<t.w;x++){if(t.x+x<0||t.x+x>=W||im[((y-yb)*2*t.w*2+x*2)*4+3]<140)continue;o=(y0+y)*W+t.x+x;WE[o]=n+1;FY[o]=Math.round(t.fy);AR[o]=ART.VORN}}})})(yb);
  J.push(function(){var y0=t.y0;off=[t.x,y0,0,n+1];
   merk.forEach(function(m){marke(m[4])(m[0],m[1],m[2],m[3])});g.drawImage(tmp,0,0,t.w*2,t.h*2,t.x,y0,t.w,t.h);off=[0,0,1];gleich()})});
 J.push(function(){(S.schnitt||function(){})(g,w)});
 LW.schritte.forEach(function(f){J.push(f)});
 // Kerzenschichten: nur der Kasten, den ihr Licht erreicht
 var SCH=b.kampf?[]:P.licht.filter(function(l){return l.k}).map(function(l){var x0=Math.max(0,l.x-l.r),y0=Math.max(0,Math.round(l.y-l.r)),x1=Math.min(W,l.x+l.r),y1=Math.min(H,Math.round(l.y+l.r/TIEF)+4);return{k:l.k,x:x0,y:y0,w:x1-x0,h:y1-y0}});r.schicht=SCH;
 SCH.forEach(function(s){J.push(function(){s.c=leinwand(s.w,s.h);s.g=s.c.getContext('2d')})});
 function streifen(y0,n){var im=g.getImageData(0,y0*2,W*2,n*2),d=im.data,x,y,o,a,m,s,L,h,ar,pr,pg,pb,k,q0,z,KD=SCH.map(function(s){return y0+n>s.y&&y0<s.y+s.h?s.g.createImageData(s.w,n):null}),alle=b.kampf?'alle':'schicht';
  for(y=y0;y<y0+n;y++)for(x=0,o=y*W;x<W;x++,o++){ar=AR[o];z=((y-y0)*2*W*2+x*2)*4;if(ar===ART.LICHT)continue;if(ar===ART.SCHNITT)continue;h=ar===ART.BODEN?0:Math.max(0,FY[o]-y);LW.an(x+.5,FY[o],h,ar,alle);
   if(b.kampf){LW.r+=LW.k[0];LW.g+=LW.k[1];LW.b+=LW.k[2]}
   m=Math.max(LW.r,LW.g,LW.b);s=stufig(m,x,y)/m;pr=LW.r*s;pg=LW.g*s;pb=LW.b*s;
   for(k=0;k<SCH.length;k++){s=SCH[k];if(!KD[k]||x<s.x||x>=s.x+s.w||y<s.y||y>=s.y+s.h)continue;L=s.k==='alarm'?LW.q:LW.k;m=Math.max(L[0],L[1],L[2]);if(m<.02)continue;m=stufig(m,x,y)/m;q0=((y-y0)*s.w+x-s.x)*4;a=KD[k].data;a[q0]=d[z]*L[0]*m;a[q0+1]=d[z+1]*L[1]*m;a[q0+2]=d[z+2]*L[2]*m;a[q0+3]=255}
   for(k=0;k<4;k++){a=z+(k&1)*4+(k>>1)*W*8;d[a]=d[a]*pr;d[a+1]=d[a+1]*pg;d[a+2]=d[a+2]*pb}}
  band.getContext('2d').putImageData(im,0,0);bg.drawImage(band,0,0,W*2,n*2,0,y0*2,W*2,n*2);SCH.forEach(function(s,k){if(KD[k])s.g.putImageData(KD[k],0,y0-s.y)})}
 for(var y=0;y<H;y++)(function(y){J.push(function(){streifen(y,1)})})(y);
 // Bewegtes: Bildstreifen, Zeile 0 mit Kerze, Zeile 1 ohne
 r.bew=[];P.bewegt.forEach(function(t,n){var d=(S.eigen&&S.eigen[t[0]])||BEWEGT[t[0]];if(!d)return;var o=mw(t[4]);o.seed=b.seed*17+n;var e={d:d,x:t[1],y:t[2],fy:t[3],o:o,z:n,k:o.k};if(d.lauf){r.bew.push(e);return}
  var fm=e.m=d.fein?2:1;/* fein: doppelt so fein gemalt, für Schrift auf bewegten Schildern */J.push(function(){e.c=leinwand(d.w*d.n*fm,d.h*2*fm);r.bew.push(e)},function(){e.g=neu(e.c,true);e.g.getImageData(0,0,1,1)},function(){R(e.g,0,0,1,1,'#000');e.g.clearRect(0,0,1,1);e.g.getImageData(0,0,1,1)});for(var f=0;f<d.n;f++)(function(f){[0,1].forEach(function(v){for(var tl=0;tl<(d.teile||1);tl++)(function(tl){J.push(function(){o.teil=tl;e.g.save();e.g.scale(fm,fm);e.g.beginPath();e.g.rect(f*d.w,v*d.h,d.w,d.h);e.g.clip();e.g.translate(f*d.w,v*d.h);d.male(e.g,f,o,w);e.g.restore();e.g.getImageData(0,0,1,1)})})(tl);
   if(!d.hell)for(var y=0,sy=fm>1?5:12;y<d.h;y+=sy)(function(y){J.push(function(){schattiere(LW,e.g,f*d.w*fm,(v*d.h+y)*fm,d.w*fm,Math.min(sy,d.h-y)*fm,e.x,e.y+y,Math.min(e.fy,H),d.art==null?ART.VORN:d.art,b.kampf?'alle':v?null:'kerze',false,fm)})})(y)})})(f)});
 for(var tn=0;tn<b.truhen;tn++)(function(tn){[0,1,2].forEach(function(f){J.push(function(){truheBacken(b,LW,w,tn,f)})})})(tn);
 J.push(function(){wk.width=wk.height=tmp.width=tmp.height=band.width=band.height=0;r.bild=bild;r.LW=LW;r.WE=WE;M.bild=bild;r.w=w});
 var M={bild:null,fertig:false,laengster:0,ort:0,anteil:function(){return i/J.length},schritt:function(ms){var t0=jetzt(),t=t0,u;while(i<J.length){J[i++]();u=jetzt();if(u-t>M.laengster){M.laengster=u-t;M.ort=i-1}t=u;if(t-t0>=(ms==null?3:ms))break}return M.fertig=i>=J.length}};return M}
// Bildpunkte einer kleinen Zeichnung (x0, y0 Weltpunkt ihrer linken oberen Ecke) ins Licht des Raums setzen
function schattiere(LW,g,cx,cy,w,h,x0,y0,fy,art,mit,figur,fm){fm=fm||1;var im=g.getImageData(cx,cy,w,h),d=im.data,x,y,o,m,s;for(y=0;y<h;y++)for(x=0;x<w;x++){o=(y*w+x)*4;if(!d[o+3])continue;LW.an(Math.max(0,Math.min(W-1,x0+x/fm+.5)),Math.min(UN-1,fy),Math.max(0,fy-y0-y/fm),art,mit);var r=LW.r+LW.k[0],gr=LW.g+LW.k[1],b=LW.b+LW.k[2];m=Math.max(r,gr,b);s=(figur?Math.max(.74,Math.min(1.06,m)):stufig(m,x0+x|0,y0+y|0))/m;d[o]*=r*s;d[o+1]*=gr*s;d[o+2]*=b*s}g.putImageData(im,cx,cy)}

// ══════ Truhen und Schläfer ══════
function truheBacken(b,LW,w,i,f){var r=lauf(b),p=plan(b).truhen[i],d=teilDef(b,'truhe');if(!p||!d)return;r.tc=r.tc||[];var e=r.tc[i];if(!e){e=r.tc[i]={c:leinwand(d.w*3,d.h),x:Math.round(p.x-d.w/2),y:Math.round(p.y-d.h),fy:p.y,d:d};e.g=e.c.getContext('2d',{willReadFrequently:true})}
 e.g.save();e.g.beginPath();e.g.rect(f*d.w,0,d.w,d.h);e.g.clip();e.g.translate(f*d.w,0);var o={auf:f,q:w.q,seed:b.seed+i,zettel:b.art==='schreibzimmer'&&!i};var ob=w.oben,li=w.licht;w.oben=w.licht=function(){};d.male(e.g,o,w);w.oben=ob;w.licht=li;e.g.restore();schattiere(LW,e.g,f*d.w,0,d.w,d.h,e.x,e.y,e.fy,ART.VORN,b.kampf?'alle':'kerze')}
var SW=61,SH2=30,LINNEN='#e4dcc6';
var DECKEN=[[['#7a6a4a','#94835f','#584b32'],['#6b4a3a','#85604a','#4d3428'],['#66705a','#7f8a70','#4a5240']],[['#8a4a3a','#a86452','#64342a'],['#4a6a7a','#628698','#344c58'],['#8a7a3a','#a8965a','#62562a']],[['#6a2f62','#8a4a80','#4a1f46'],['#8e2f2c','#b04a3e','#66201f'],['#2f5a6a','#487c8c','#20404c']]];
// Kopf und Schultern der echten Figur, Augen zu (Vorgehen aus ludus/unten/kaserne.js SL4)
function kopfBild(s){var c=leinwand(24,44),g=c.getContext('2d',{willReadFrequently:true}),k=s.k||1;g.imageSmoothingEnabled=false;g.drawImage(s.bild,8*s.cw,0,s.cw,s.ch,12-s.ax*k,72-s.ay*k,s.cw*k,s.ch*k);
 var q=g.getImageData(0,0,24,44),d=q.data,x,y,o,top=0,haut={},best=0,hf=null;such:for(y=0;y<44;y++)for(x=6;x<18;x++)if(d[(y*24+x)*4+3]>60){top=y;break such}
 for(y=top;y<Math.min(44,top+14);y++)for(x=5;x<19;x++){o=(y*24+x)*4;if(d[o+3]<200||d[o]-d[o+2]<30||d[o]<d[o+1])continue;var key=(d[o]>>4)+','+(d[o+1]>>4)+','+(d[o+2]>>4);haut[key]=(haut[key]|0)+1;if(haut[key]>best){best=haut[key];hf=[d[o],d[o+1],d[o+2]]}}
 if(hf)[[7,11],[13,17]].forEach(function(h){var wert=-1,ex=0,ey=0,v;for(y=top+6;y<=Math.min(40,top+10);y++)for(x=h[0];x<h[1];x++){o=(y*24+x)*4;if(d[o+3]<200)continue;v=Math.min(d[o],d[o+1],d[o+2])-(Math.max(d[o],d[o+1],d[o+2])-Math.min(d[o],d[o+1],d[o+2]))*.8;if(v>wert){wert=v;ex=x;ey=y}}
  if(wert<0)return;for(y=ey-1;y<=ey+1;y++)for(x=ex-1;x<=ex+1;x++){o=(y*24+x)*4;if(d[o+3]<200)continue;v=y===ey+1?.42:y===ey-1?.9:1;d[o]=hf[0]*v;d[o+1]=hf[1]*v;d[o+2]=hf[2]*v}});g.putImageData(q,0,0);return{c:c,top:top,haut:hf}}
// Decke von x0 bis 57; an = 0 aus, 1 ein (Atmen); auf = zurückgeschlagen
function decke(g,f,q,x0,n,s,wulst){for(var x=x0;x<58;x++){var u=(x-x0)/(58-x0),ob=Math.round(8+3*u-(u>.80&&u<.95?4:0)-(wulst?Math.max(0,1-Math.abs(u-.38)*5)*3:0)+(hs(x>>2,s,13)>.7?1:0))-(n&&u<.5?1:0);if(x>55)ob+=2;R(g,x,ob,1,25-ob,f[0]);R(g,x,ob,1,2,f[1]);R(g,x,21,1,4,f[2]);if((x+s)%8===0)R(g,x,ob+3,1,14-(ob>>1),f[2]);if((x+s)%8===1)R(g,x,ob+3,1,12-(ob>>1),f[1]);R(g,x,25,1,1+(q&&x%3===0?1:0),q>1?'#d9b45a':f[2])}
 if(q>1)for(x=x0+5;x<56;x+=7){R(g,x,13,2,2,'#d9b45a');R(g,x-1,14,4,1,'#d9b45a')}else if(!q&&hs(s,4,12)>.3){R(g,36,13,7,5,shade(f[1],1.15));R(g,35,13,1,1,'#d8d2c4');R(g,42,17,1,1,'#d8d2c4')}
 R(g,x0-1,6-n,4,19+n,q?LINNEN:f[1]);R(g,x0+2,7-n,1,18+n,q?'#b9b096':f[2])}
function schlaeferBacken(b,i){var r=lauf(b),s=r.leute[i];if(!s||r.frei)return;var e=plan(b).betten[i],q=e.q!=null?e.q:e.liege==='matte'||e.liege==='matte1'?0:guete(b.stand),n=b.seed*7+i*3,f=DECKEN[q][Math.floor(hs(n,3,12)*3)],ko=s.streifen?kopfBild(s.streifen):null,c=leinwand(SW*5,SH2*2),g=c.getContext('2d',{willReadFrequently:true}),T=[];g.imageSmoothingEnabled=false;s.haut=ko&&ko.haut?'rgb('+ko.haut.join(',')+')':'#b98d62';
 for(var v0=0;v0<10;v0++)(function(v,k){T.push(function(){if(r.leute[i]!==s)return;g.save();g.beginPath();g.rect(k*SW,v*SH2,SW,SH2);g.clip();g.translate(k*SW,v*SH2);if(e.blick<0){g.translate(SW,0);g.scale(-1,1)}
  if(e.liege==='matte'){R(g,0,24,60,3,'rgba(0,0,0,.35)');R(g,0,9,59,16,'#5a4a30');R(g,1,8,57,15,'#a08c5c');for(var m=0;m<14;m++)R(g,2+Math.floor(hs(m,1,n)*52),9+Math.floor(hs(m,2,n)*13),4,1,m&1?'#b8a470':'#7f6d44');R(g,2,9,15,14,'#8d8468')}
  if(ko){g.save();g.beginPath();g.rect(1,2,26,24);g.clip();var dr=k===2||k===3;g.translate(3,dr?2:26);if(dr){g.scale(1,-1);g.translate(0,-0)}g.rotate(-Math.PI/2);g.drawImage(ko.c,0,ko.top,24,24,0,0,24,24);g.restore()}
  else{R(g,4,9,13,12,'#4a3424');R(g,6,10,10,10,'#b58a5e')}
  decke(g,f,q,k===2||k===3?21:19,k&1,n+(k>1?5:0),k===2||k===3);if(k===4){R(g,24,20,4,6,shade(f[0],.8))}g.restore();
  schattiere(r.LW,g,k*SW,v*SH2,SW,SH2,e.x,e.y-(e.liege==='matte'?26:39),e.y,ART.OBEN,b.kampf?'alle':v?null:'kerze',true)})})(v0/5|0,v0%5);
 T.push(function(){if(r.leute[i]!==s){c.width=0;return}s.c=c;s.f=f;s.q=q});r.ofen=T.concat(r.ofen)}
function aufBacken(b,i){var r=lauf(b),s=r.leute[i];if(!s||!s.streifen||r.frei||s.a)return;var e=plan(b).betten[i],t=s.streifen,k=t.k||1,cw=Math.ceil(t.cw*k),ch=Math.ceil(t.ch*k),c=leinwand(cw*3,ch*2),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;[10,11,8].forEach(function(col,n){[0,1].forEach(function(z){g.drawImage(t.bild,col*t.cw,z*t.ch,t.cw,t.ch,n*cw,z*ch,cw,ch)})});
 var T=[];for(var n=0;n<6;n++)for(var y=0;y<ch;y+=24)(function(n,y){T.push(function(){if(r.leute[i]===s)schattiere(r.LW,g,(n%3)*cw,(n/3|0)*ch+y,cw,Math.min(24,ch-y),e.x+30-t.ax*k,e.y-t.ay*k+6+y,e.y+6,ART.OBEN,'alle',true)})})(n,y);
 T.push(function(){if(r.leute[i]===s)s.a={c:c,cw:cw,ch:ch,ax:t.ax*k,ay:t.ay*k};else c.width=0});r.ofen=T.concat(r.ofen)}
// Echte Figuren in die Betten: L[i] = Bildstreifen {bild, cw, ch, ax, ay, k} aus KK.ludusbild oder null (leer); true = jemand ohne Bild (Ersatz, bis es da ist)
function belege(b,L,halt){var r=lauf(b);(L||[]).slice(0,5).forEach(function(s,i){var a=r.leute[i];if(halt&&a&&s&&a.streifen===(s===true?null:s))return;if(!s){if(a&&a.c)a.c.width=0;if(a&&a.a)a.a.c.width=0;r.leute[i]=null;return}r.leute[i]={streifen:s===true?null:s,tot:0,c:null};r.ofen.push(function(){schlaeferBacken(b,i)},function(){aufBacken(b,i)})});var n=[],w;r.leute.forEach(function(s,i){if(s)n.push(i)});w=Math.floor(hs(b.seed,8,3)*n.length);if(halt)for(var j=0;j<n.length&&(r.leute[n[w]].tot||r.leute[n[w]].tief);j++)w=(w+1)%n.length;r.wach=n.length?n[w]:0;return n.length}
function tot(b,i){var s=lauf(b).leute[i];if(s)s.tot=1;return !!s}
// NA17: schläft bis zum Morgen (Sandsack), dreht sich nicht um und steht nicht auf
function tief(b,i,an){var s=lauf(b).leute[i];if(s)s.tief=an?1:0}
function kerze(b,an){b.kerze=an?1:0}
function truhe(b,i,auf){var r=lauf(b);if(r.truhe[i]==null)return false;r.truhe[i]=auf?2:0;return true}
// Fremde Figur (Streifen oder Bild) einmal ins Licht an ihrer Stelle setzen → neue Leinwand gleicher Größe
function toene(b,bild,x,fy){var r=lauf(b),c=leinwand(bild.width,bild.height),g=c.getContext('2d');if(!r.LW){g.drawImage(bild,0,0);return c}r.LW.an(Math.max(X0,Math.min(X1,x/b.mass)),Math.max(WF+1,Math.min(UN-1,fy/b.mass)),24,ART.OBEN,b.kerze||b.kampf?'alle':null);var u=[r.LW.r+r.LW.k[0],r.LW.g+r.LW.k[1],r.LW.b+r.LW.k[2]],mx=Math.max(u[0],u[1],u[2]),f=Math.max(.74,Math.min(1,mx))/mx;u=u.map(function(v){return Math.round(255*v*f)});g.fillStyle='rgb('+u+')';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='multiply';g.drawImage(bild,0,0);g.globalCompositeOperation='destination-in';g.drawImage(bild,0,0);return c}

// ══════ Leben und Zeichnen ══════
function leben(b,dt,stufe){var r=lauf(b);r.t+=dt||0;if(stufe!=null&&stufe!==b.stufe){b.stufe=Math.max(0,Math.min(3,stufe|0));r.seit=r.t}if(!r.bild)return true;var t0=jetzt();while(r.ofen.length&&jetzt()-t0<2)r.ofen.shift()();
 r.truheZ=r.truheZ||[0,0,0];for(var i=0;i<3;i++){var z=r.truhe[i]-r.truheZ[i];r.truheZ[i]+=Math.max(-dt*7,Math.min(dt*7,z))}
 r.alarm=(r.alarm||0)+((b.stufe>=2?1:0)-(r.alarm||0))*Math.min(1,(dt||0)*7);r.kz=r.kz==null?b.kerze:r.kz+(b.kerze-r.kz)*Math.min(1,(dt||0)*(b.kerze?6:16));return true}
function flacker(t,s){return .90+.06*Math.sin(t*7.3+s)+.04*Math.sin(t*17.1+s*2.3)}
// Sichtbare Bildpunkte eines Möbels als eigener Ausschnitt, mit dem Kerzenlicht, das gerade gilt
function ausschnitt(b,n){var r=lauf(b),t=stehend(b)[n],k=b.kampf?1:(r.kz>.5?1:0)+(r.alarm>.5?2:0),a=r.aus[n];if(a&&a.k===k)return a;if(!a){a=r.aus[n]={c:leinwand(t.w*2,t.h*2)};var y,x,o,m=leinwand(t.w,t.h),mg=m.getContext('2d'),im=mg.createImageData(t.w,t.h);for(y=0;y<t.h;y++)for(x=0;x<t.w;x++){if(t.y0+y<0||t.y0+y>=H||t.x+x<0||t.x+x>=W)continue;o=(t.y0+y)*W+t.x+x;if(r.WE[o]===n+1)im.data[(y*t.w+x)*4+3]=255}mg.putImageData(im,0,0);a.m=m}
 a.k=k;var g=a.c.getContext('2d');g.imageSmoothingEnabled=false;g.globalCompositeOperation='source-over';g.globalAlpha=1;g.drawImage(r.bild,t.x*2,t.y0*2,t.w*2,t.h*2,0,0,t.w*2,t.h*2);g.globalCompositeOperation='lighter';(r.schicht||[]).forEach(function(s){if(s.k==='kerze'?!(k&1):!(k&2))return;g.globalAlpha=.92;g.drawImage(s.c,(s.x-t.x)*2,(s.y-t.y0)*2,s.w*2,s.h*2)});
 g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.drawImage(a.m,0,0,t.w*2,t.h*2);return a}
function zett(g,x,y,gr,c){R(g,x,y,gr,1,c);R(g,x+gr-2,y+1,1,1,c);for(var i=1;i<gr-1;i++)R(g,x+gr-1-i,y+i,1,1,c);R(g,x,y+gr-1,gr,1,c)}
function schlaeferMalen(b,g,i,s){var r=lauf(b),e=plan(b).betten[i],t=r.t,st=b.stufe,wach=i===r.wach&&!s.tot&&!s.tief,z=b.kampf||r.kz>.5?0:1,oy=e.liege==='matte'?26:39,y=e.y-oy;if(b.kampf)return;
 if(s.c&&!(st===3&&!s.tot&&!s.tief)){var k=s.tot?4:(wach&&st===1?2:0)+(Math.floor(t*.75+i*.31)&1),dx=wach&&st===1&&r.t-(r.seit||0)<.5?Math.round(Math.sin(r.t*30)):0;
  if(wach&&st===2&&s.a){// sitzt im Bett: Oberkörper der echten Figur, Decke über den Beinen
   var a=s.a,seite=Math.floor(t*.8)&1,oh=Math.round(a.ay-24),bx=e.x+(e.blick>0?16:45);g.drawImage(s.c,0+(e.blick>0?22:0),z*SH2,SW-22,SH2,e.x+(e.blick>0?22:0),y,SW-22,SH2);g.drawImage(a.c,seite*a.cw,(e.blick>0?0:1)*a.ch,a.cw,oh,Math.round(bx-a.ax),y+14-oh,a.cw,oh);R(g,bx-9,y+12,20,11,s.f[0]);R(g,bx-9,y+12,20,2,s.f[1]);R(g,bx-9,y+21,20,2,s.f[2]);if(b.stufe===2&&t%2.4<1.2)frage(g,bx+2,y-7)}
  else g.drawImage(s.c,k*SW,z*SH2,SW,SH2,e.x+dx,y,SW,SH2);
  if(s.tot){var hx=e.x+(e.blick>0?25:32),u=Math.min(1,(s.zeit=(s.zeit||0)+.02));R(g,hx,y+22,3,Math.round(3+u*8),s.haut);R(g,hx-1,y+24+Math.round(u*8),5,3,s.haut);R(g,hx+2,y+22,1,Math.round(3+u*8),'rgba(20,10,30,.35)')}
  else if(!(wach&&st>0)){var u2=(t*.42+i*.37)%2.6;if(u2<2){g.globalAlpha=Math.min(1,(2-u2)*1.6);zett(g,e.x+(e.blick>0?14:42)+Math.round(Math.sin(u2*3)*2+u2*4),y-3-Math.round(u2*8),4+Math.round(u2*1.2),'#e8ecf6');g.globalAlpha=1}}}
 else if(st===3&&s.a){var a2=s.a,ba=r.t-(r.seit||0),hp=ba<.35?Math.round(Math.sin(ba/.35*Math.PI)*6):0,xx=e.x+30,yy=e.y+8;if(e.liege!=='matte'){R(g,e.x+20,y+10,32,12,s.f[0]);R(g,e.x+22,y+8,24,4,s.f[1]);R(g,e.x+34,y+16,20,10,s.f[2])}R(g,xx-9,yy-2,18,3,'rgba(6,4,12,.4)');g.drawImage(a2.c,(Math.floor(r.t*1.6+i*.4)%3)*a2.cw,(xx>260?1:0)*a2.ch,a2.cw,a2.ch,Math.round(xx-a2.ax),Math.round(yy-a2.ay-hp),a2.cw,a2.ch);if(ba<1.6)ruf(g,xx,yy-60-hp)}}
function frage(g,x,y){R(g,x-1,y-12,5,1,'#ffe9a8');R(g,x+4,y-11,1,3,'#ffe9a8');R(g,x+2,y-8,2,1,'#ffe9a8');R(g,x+1,y-7,1,2,'#ffe9a8');R(g,x+1,y-3,1,1,'#ffe9a8')}
function ruf(g,x,y){R(g,x-1,y-10,3,7,'#ff8a5a');R(g,x-1,y-1,3,2,'#ff8a5a');R(g,x,y-10,1,6,'#ffd9a8')}
function schichten(b,g){var r=lauf(b);if(b.kampf)return;g.save();g.globalCompositeOperation='lighter';(r.schicht||[]).forEach(function(s,n){var a=(s.k==='kerze'?r.kz==null?b.kerze:r.kz:r.alarm||0)*flacker(Math.floor(r.t*12)/12,n*2+b.seed%7);if(a>.02){g.globalAlpha=Math.min(1,a);g.drawImage(s.c,s.x,s.y,s.w,s.h)}});g.restore()}
function anBewegt(b,e){var r=lauf(b);return e.k==='alarm'?r.alarm>.5||b.kampf:e.d.kerze&&!e.o.fest?(b.kampf||(r.kz==null?1:r.kz)>.4):true}
function bewegtMalen(b,g,e){var r=lauf(b),d=e.d;if(!anBewegt(b,e))return;if(d.lauf){d.lauf(g,e,r.t,b,Z);return}var f=d.folge?d.folge(r.t,e.o,b):Math.floor(r.t*(d.fps||8)+e.z*1.7)%d.n;var fm=e.m||1;g.drawImage(e.c,f*d.w*fm,(b.kampf||(r.kz==null?1:r.kz)>.5?0:1)*d.h*fm,d.w*fm,d.h*fm,e.x,e.y,d.w,d.h)}
// Ganzes Bild der Ansicht. figuren: [{x, fy, w, h, male(g)}] in Punkten von b (w, h = ungefährer Kasten über dem Fuß, Vorgabe 36 × 60)
function zeichne(b,g,o){var r=lauf(b);if(!r.bild)return false;o=o||{};g.save();g.imageSmoothingEnabled=false;if(b.kampf)g.scale(2,2);g.drawImage(r.bild,0,0,W,H);schichten(b,g);var L=[],P=plan(b),ST=stehend(b),F=[],m=b.mass,i;
 r.bew.forEach(function(e){L.push([e.fy,function(){bewegtMalen(b,g,e)}])});
 (r.tc||[]).forEach(function(e,i){if(e){L.push([e.fy,function(){g.drawImage(e.c,Math.round((r.truheZ||[0,0,0])[i])*e.d.w,0,e.d.w,e.d.h,e.x,e.y,e.d.w,e.d.h)}]);F.push([e.fy,e.x,e.y,e.d.w,e.d.h])}});
 r.leute.forEach(function(s,i){if(!s)return;var e=P.betten[i],st=b.stufe===3&&!s.tot&&!s.tief&&!b.kampf;L.push([e.y+(st?8:.3),function(){schlaeferMalen(b,g,i,s)}]);F.push([e.y+(st?8:.3),e.x-2,e.y-(st||b.stufe===2?64:42),64,st||b.stufe===2?72:44])});
 (o.figuren||[]).forEach(function(f){var x=f.x/m,y=f.fy/m,w=(f.w||36*m)/m,h=(f.h||60*m)/m;F.push([y,x-w/2,y-h,w,h+2]);L.push([y,function(){g.save();if(b.kampf)g.scale(.5,.5);f.male(g);g.restore()}])});
 for(i=0;i<ST.length;i++){var t=ST[i];if(F.some(function(f){return f[0]<t.fy&&f[1]<t.x+t.w&&f[1]+f[3]>t.x&&f[2]<t.fy&&f[2]+f[4]>t.fy-t.h}))(function(i,t){L.push([t.fy-.01,function(){g.drawImage(ausschnitt(b,i).c,t.x,t.y0,t.w,t.h)}])})(i,t)}
 L.sort(function(a,c){return a[0]-c[0]});for(i=0;i<L.length;i++)L[i][1]();g.restore();return true}
// Kampf: Grundbild und alles Bewegte an Wand und Möbeln (in 1040 × 720); die Kämpfer malt 1.0 darüber
function hintergrund(b,g){var r=lauf(b);if(!r.bild)return false;g.save();g.imageSmoothingEnabled=false;g.drawImage(r.bild,0,0);g.scale(2,2);r.bew.forEach(function(e){if(e.fy<300)bewegtMalen(b,g,e)});(r.tc||[]).forEach(function(e,i){if(e)g.drawImage(e.c,0,0,e.d.w,e.d.h,e.x,e.y,e.d.w,e.d.h)});g.restore();return true}
function zeichner(b){return function(ctx,o,figuren){var t=stehend(b)[o.sid],r=lauf(b);if(!t||o.type!=='sprite'||!r.bild)return false;var x=t.x*2,y=t.y0*2,w=t.w*2,h=t.h*2,A=figuren||root.MG&&root.MG.s&&root.MG.s.battle&&root.MG.s.battle.actors||[];if(!A.some(function(a){return a.y<t.fy*2-4&&a.x>x-16&&a.x<x+w+16&&a.y>y+8}))return false;ctx.save();ctx.globalAlpha*=.6;ctx.imageSmoothingEnabled=false;ctx.drawImage(ausschnitt(b,o.sid).c,x,y,w,h);ctx.restore();return true}}

function alleBilder(r){var L=[r.bild];(r.schicht||[]).forEach(function(s){L.push(s.c)});(r.bew||[]).forEach(function(e){L.push(e.c)});(r.tc||[]).forEach(function(e){L.push(e&&e.c)});r.leute.forEach(function(s){if(s){L.push(s.c);L.push(s.a&&s.a.c)}});for(var k in r.aus){L.push(r.aus[k].c);L.push(r.aus[k].m)}return L.filter(Boolean)}
function speicher(b){return alleBilder(lauf(b)).reduce(function(s,c){return s+c.width*c.height*4},0)+(lauf(b).WE?W*H:0)}
function frei(b){var r=lauf(b);alleBilder(r).forEach(function(c){c.width=c.height=0});r.bild=null;r.schicht=[];r.bew=[];r.tc=[];r.leute=[];r.aus={};r.WE=null;r.LW=null;r.ofen=[];r.frei=true}
// ── Laden: Möbel, Stil und Schrift nachholen ──
var BASIS=(D&&D.currentScript&&D.currentScript.src||'').replace(/[^/]*$/,''),V=((D&&D.currentScript&&D.currentScript.src||'').match(/[?&]v=([^&#]+)/)||[])[1]||'2de0a4f4',DATEI={marble:'stil-marble.js','style-10':'stil-whitewash.js',mudbrick:'stil-mudbrick.js','step-pyramid':'stil-step-pyramid.js',fieldstone:'stil-fieldstone.js',palisade:'stil-palisade.js','style-09':'stil-style-09.js',
 pagoda:'stil-pagoda.js','style-12':'stil-style-12.js',stilts:'stil-stilts.js','style-11':'stil-style-11.js',tents:'stil-tents.js'},LADT={};
function hol(f){return LADT[f]||(LADT[f]=new Promise(function(ja,nein){var s=D.createElement('script');s.src=BASIS+f+'?v='+V;s.onload=ja;s.onerror=function(){delete LADT[f];nein(new Error(f+' fehlt'))};D.head.appendChild(s)}))}
function lade(name){var L=[MOEBEL.truhe?null:hol('innen/moebel.js')];if(!STILE.marble)L.push(hol('innen/stil-marble.js'));if(!RAEUME.stube)L.push((MOEBEL.truhe?Promise.resolve():L[0]).then(function(){return hol('innen/raeume.js')}));if(name&&DATEI[name]&&!STILE[name]&&name!=='marble')L.push(hol('innen/'+DATEI[name]));
 if(root.FontFace&&D.fonts&&!LADT.schrift){LADT.schrift=new root.FontFace('AT3 Text','url('+BASIS+'fonts/at3-text-vt323.woff)').load().then(function(f){D.fonts.add(f)}).catch(function(){});}L.push(LADT.schrift);return Promise.all(L)}

var I={AUS:AUS,W:W,H:H,WF:WF,ART:ART,werk:Z,arten:function(){return Object.keys(RAEUME)},guete:guete,stil:stil,stilAnmelden:stilAnmelden,stilAbmelden:function(n){if(n!=='marble')delete STILE[n]},stilDatei:function(n,f){DATEI[n]=f},moebelAnmelden:function(o){for(var k in o)MOEBEL[k]=o[k]},bewegtAnmelden:function(o){for(var k in o)BEWEGT[k]=o[k]},moebel:MOEBEL,raumAnmelden:raumAnmelden,
 baue:baue,maler:maler,plaetze:plaetze,hindernisse:hindernisse,schieb:schieb,zeichner:zeichner,start:start,leben:leben,zeichne:zeichne,hintergrund:hintergrund,belege:belege,tot:tot,tief:tief,kopf:kopfBild,kerze:kerze,truhe:truhe,toene:toene,witze:witze,frei:frei,speicher:speicher,lade:lade,_teile:stehend};
root.AT3INNEN=I;if(typeof module!=='undefined'&&module.exports)module.exports=I;
})(typeof self!=='undefined'?self:typeof globalThis!=='undefined'?globalThis:this);
