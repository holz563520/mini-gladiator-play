// WAS DIE DATEI TUT: Kampffeld nach Untergrund für den Tierfang von Arena Theory 3.0 (Schritt TF1, TIERFANG_FAHRPLAN.md). Aus den Bytes eines Kartenstücks wird ein Kampfplatz
// (13 Gelände, Wasser am Rand, Weg, Wald- und Felsdichte, Schnee, Tag/Abend/Nacht), dazu fünf Stadtplätze für die Hunde (Gasse, Markt, Dorf, Hof, Friedhof).
// lesen(p,x,y,uhr) → Beschreibung b (kleines Objekt, speicherbar); ort(art,uhr,seed[,biom]) → dasselbe Format mit b.ort; hindernisse(b), start(b), male(b).
// Gleicher Fundort = gleiches Bild und gleiche Hindernisse; die Tageszeit ändert nur das Licht. Zwischen Trupp und Tier bleibt immer ein freier Weg.
// Einbinden (TF4): await AT3FANGPLATZ.lade(); const M=AT3FANGPLATZ.maler(b), je Bild M.schritt(3) bis true; MG.missionBackdrop=c=>c.drawImage(M.bild,0,0);
//   battle.obstacles=AT3FANGPLATZ.hindernisse(b); MG.drawSprite=AT3FANGPLATZ.zeichner(b). Bär, Rind, Katze und Hund kennen keine Hindernisse: nach jedem Schritt schieb(liste,tier,radius).
// Hohes ist schon im Bild; steht jemand dahinter, malt zeichner(b) genau dieses eine Ding halb durchsichtig darüber (wie in den Missionen von 1.0, outside-art.js).
// Kosten: gerechnet wird in eine eigene kleine Farbtafel (520 × 360 Bildpunkte, doppelt gezeigt) statt mit tausenden Zeichenbefehlen; einmal je Fund, in Häppchen, danach ein Bild.
// Wiederverwendet: Pflanzen und Felsen aus 2.0 (welt-natur.js), Häuser und Farben aus 1.0 (outside-art.js), Aufbau der Stadtplätze nach paintPlace (hundefang.js),
// Nacht wie am Markt, Dichten wie natur.js. Keine Menschen und Tiere im Bild (Regel 22). Notausschalter ?tf1=0 oder ?tf=0 (AUS; TF4 nimmt dann den alten Schauplatz).
(function(root){
'use strict';
var FF=4096,TAU=Math.PI*2;
// ── Größe (KF0, KAMPFKARTEN_FAHRPLAN.md): b.g = 2 → Karte 2080 × 1440 wie die Arena; ohne b.g (alte Aufträge, ?kf=0) wie bisher 1040 × 720 ──
// W, H = Feld in Kampf-Bildpunkten, B, Z = gerechnete Bildpunkte der alten Machart (doppelt gezeigt), HZ = Horizontzeile, feld = Kampffläche [x0,y0,x1,y1], cx, cy = Platzmitte
var GROSS=2,KFAUS=!!(root.location&&/[?&]kf=0(?![0-9])/.test(root.location.search||'')),GR={};
function groesse(b){var g=b&&b.g||1;return GR[g]||(GR[g]={g:g,W:Math.round(1040*g),H:Math.round(720*g),B:Math.round(520*g),Z:Math.round(360*g),HZ:Math.round(48*g),feld:[110*g,190*g,930*g,605*g],cx:520*g,cy:398*g})}
// Zweite Fassung einer Karte (KF1b): jeder zweite Fundort bekommt f = 2 und damit die Datei <name>2.js. Steht in der Beschreibung, damit alte Aufträge und Aufzeichnungen bei ihrer Karte bleiben. Aus: ?kf1b=0
var FASSUNG2={wald:!(root.location&&/[?&]kf1b=0(?![0-9])/.test(root.location.search||''))};
function mitGroesse(b){if(!KFAUS){b.g=GROSS;if(FASSUNG2[name(b)]&&mix(b.seed^0x5f1b)&1)b.f=2}return b}
// Weg für die Überfälle der Wegelagerer (KF19a): b.lauf = {l,q,b}, siehe kampfkarte.js lauf(). Nur wer ihn hier bestellt, bekommt ihn; Tierfang und Betriebe bleiben, wie sie sind. Aus: ?kf19=0 oder ?kf=0 (dann der alte gerade Weg)
// mitWeg(b,{l,q,b}): fehlt l, entscheidet der Fundort. ueberfall(p,x,y,uhr) = lesen() samt Belag, Kreuzung, Brücke oder Furt aus der Wegschicht (1 Pfad, 2 Straße, 3 Brücke, 4 Furt, 5 Steg, 6 Ortsplatz)
var OHNEWEG=KFAUS||!!(root.location&&/[?&]kf19=0(?![0-9])/.test(root.location.search||''));
function mitWeg(b,o){o=o||{};var B=(o.b||b.strasse)===2?2:1;if(OHNEWEG||b.ort||!(b.g>1)){b.strasse=B;return b}b.lauf={l:o.l==null?mix(b.seed^0x19f)%5:o.l,q:o.q|0,b:B};if(b.lauf.q)b.lauf.l&=1;if(b.lauf.q>1)b.wasser=0;b.strasse=0;return b}
function ueberfall(p,x,y,uhr){var b=lesen(p,x,y,uhr),i,j,w,q=0,s=0,nah=1e9,WX=614400,fx=((Math.floor(x)%WX)+WX)%WX&63,fy=Math.floor(y)&63;if(!p||p.length<FF*4)return mitWeg(b);function we(i,j){return i<0||j<0||i>63||j>63?0:p[FF*3+(j<<6|i)]}
 for(j=-6;j<=6;j++)for(i=-6;i<=6;i++){w=we(fx+i,fy+j);if(!w||w===7)continue;var d=i*i+j*j;if(d<nah){nah=d;s=w}if(d<=16&&w>=3&&w<=5&&(!q||w===3))q=w===3?2:3}
 // Kreuzung: Auf einem Ring um das nächste Wegfeld kommen mindestens drei getrennte Wege an
 if(!q&&nah<=16){var R=[],k,n=0;for(k=-5;k<5;k++)R.push([k,-5]);for(k=-5;k<5;k++)R.push([5,k]);for(k=5;k>-5;k--)R.push([k,5]);for(k=5;k>-5;k--)R.push([-5,k]);R=R.map(function(e){w=we(fx+e[0],fy+e[1]);return w===1||w===2||w===6?1:0});for(k=0;k<40;k++)if(R[k]&&!R[(k+39)%40])n++;if(n>=3)q=1}
 return mitWeg(b,{q:q,b:s===2||s===3||s===6?2:1})}
function lauf(b){var K=root.AT3KAMPFKARTE;return b&&b.lauf&&K&&K.lauf?K.lauf(b):null}
// Vor einem Auftrag festlegen, was hier geladen ist (vorher lade(b)): fehlt die Kartendatei, überall die alte Machart; fehlt das Gerüst mit dem Weg, der alte gerade Weg. Kopie, b bleibt
function fest(b){b=JSON.parse(JSON.stringify(b));if(b.g>1&&!karte(b))b.k=0;if(b.lauf&&!lauf(b)){b.strasse=b.lauf.b;delete b.lauf}return b}
function datei(b){return name(b)+(b.f===2&&!b.betrieb?2:'')}      // Betriebe (RZ2) bauen auf der ersten Fassung
// Kampfkarte der Phase KF (kampfkarte/<id>.js); b.k===0: beim Auftrag war sie nicht da, dann bleibt es überall bei der alten
function betrieb(b){var B=root.AT3BETRIEBPLATZ;return b.betrieb&&B&&B.gilt(b)?B:null}      // RZ2: Betrieb mit Haufen, Wachposten und Karrenplatz (betriebplatz.js)
function karte(b){var BP=betrieb(b);if(BP)return BP.karte(b);var K=root.AT3KAMPFKARTE;return b.g>1&&b.k!==0&&K?K.karte(datei(b)):null}
var AUS=!!(root.location&&/[?&](tf|tf1)=0/.test(root.location.search||''));
var BIOME=[2,3,4,5,6,7,8,9,13,14,15,16,17],ORTE=['gasse','markt','dorf','hof','friedhof'];

// ── Zufall ──
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function hs(x,y,s){return mix(Math.imul(x|0,0x27d4eb2d)^Math.imul(y|0,0x165667b1)^Math.imul((s|0)+1,0x9e3779b9))/4294967296}
function wuerfel(seed,k){var s=mix((seed>>>0)^Math.imul(k+1,0x9e3779b9));return function(){s=(s+0x9e3779b9)>>>0;return mix(s)/4294967296}}
function rau(x,y,s){var i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);var a=hs(i,j,s),b=hs(i+1,j,s),c=hs(i,j+1,s),d=hs(i+1,j+1,s);return a+(b-a)*u+(c-a+(a-b-c+d)*u)*v}
function nimm(r,l){return l[Math.floor(r()*l.length)]}

// ── Lesen: Kartenstück-Bytes (Höhe 2 Byte, Biom, Weg je Feld; weltgen.js) ──
function zeit(uhr){var h=(((+uhr||0)%12000+12000)%12000)/500;return h>=19.6||h<6.3?'nacht':h>=17?'abend':'tag'}
var BAUMDICHTE={2:0,3:0,4:18,5:330,6:50,7:40,8:10,9:0,13:5,14:15,15:53,16:190,17:220},FELSDICHTE={2:4,3:15,4:0,5:0,6:0,7:20,8:120,9:5,13:0,14:4,15:20,16:0,17:0};   // Promille der Felder wie natur.js
function istWasser(b){return b===0||b===1||b===10||b===11}
function lesen(p,x,y,uhr){var WX=614400,X=((Math.floor(x)%WX)+WX)%WX,Y=Math.floor(y),fx=X&63,fy=Y&63,aus={biom:13,wasser:0,strasse:0,wald:0,fels:0,schnee:0,zeit:zeit(uhr),seed:mix(Math.imul(X,0x27d4eb2d)^Math.imul(Y,0x165667b1))},i,j,q,d,b;
 if(!p||p.length<FF*4)return mitGroesse(aus);
 function bi(i,j){return p[FF*2+(j<<6|i)]}function ho(i,j){q=(j<<6|i)*2;return p[q]|p[q+1]<<8}
 var best=1e9,hist={},wx=0,wy=0,nah=1e9,weg=0,wn=1e9,bz=0,fz=0,n=0,sn=0,lo=1e9,hi=-1;
 for(j=0;j<64;j++)for(i=0;i<64;i++){b=bi(i,j);if(b===12)b=9;d=(i-fx)*(i-fx)+(j-fy)*(j-fy);
  if(BIOME.indexOf(b)>=0){hist[b]=(hist[b]||0)+1;if(d<best){best=d;aus.biom=b}
   if(d<=64){n++;bz+=BAUMDICHTE[b];fz+=FELSDICHTE[b]}if(d<=144&&b===9)sn++}
  else if(istWasser(b)&&d&&d<=36&&d<nah){nah=d;wx=i-fx;wy=j-fy}
  if(d<=6){var w=p[FF*3+(j<<6|i)];w=w===1||w===4?1:w===2||w===3||w===6?2:0;if(w&&d<wn){wn=d;weg=w}}
  if(d<=8&&!istWasser(b)){var h=ho(i,j);if(h<lo)lo=h;if(h>hi)hi=h}}
 if(nah<1e9)aus.wasser=Math.abs(wx)>Math.abs(wy)?(wx>0?2:4):(wy<0?1:3);          // Seite des Wassers: 0 keins, 1 oben, 2 rechts, 3 unten, 4 links
 aus.strasse=weg;n=n||1;bz/=n;fz/=n;d=hi-lo;
 aus.wald=bz>=189?3:bz>=45?2:bz>=12?1:0;aus.fels=Math.min(3,(fz>=70?3:fz>=30?2:fz>=11?1:0)+(d>=512?2:d>=256?1:0));
 aus.schnee=aus.biom===9||sn>=12&&[5,7,8,13,4].indexOf(aus.biom)>=0?1:0;aus.seed=mix(aus.seed^ho(fx,fy));
 n=mix(aus.seed^0x51ed);if(aus.wald>1&&n%4===0)aus.wald-=n%8===0?2:1;else if(aus.biom===13&&!aus.wald&&n%3===0)aus.wald=1;n=n>>>8;if(aus.fels<3&&n%5===0)aus.fels++;else if(aus.fels>1&&n%5===1)aus.fels--;   // jeder vierte Fund im Wald auf einer Lichtung, sonst sähe ein Wald aus wie der andere
 
 var nb=0,m=0;for(b in hist)if(+b!==aus.biom&&hist[b]>m){m=hist[b];nb=+b}aus.neben=nb;return mitGroesse(aus)}                                   // neben: häufigstes anderes Gelände im Stück (Palmen oder Kiefern am Strand)
function ort(art,uhr,seed,biom){if(ORTE.indexOf(art)<0)art='gasse';return mitGroesse({biom:BIOME.indexOf(biom)>=0?biom:13,wasser:0,strasse:art==='dorf'||art==='hof'?1:0,wald:0,fels:0,schnee:biom===9?1:0,zeit:zeit(uhr),seed:seed>>>0,ort:art})}

// ── Gelände: f vier Bodentöne dunkel → hell, p Flecken, ps Schwelle der Flecken (klein = viele), art = Muster, w Wasser, hz Horizont, fern seine Farben ──
var G={
 2:{f:['#cdb380','#d6be8c','#dfc99a','#e8d5aa'],p:['#c2a672','#cbb07c'],ps:.72,art:'sand',w:['#2f7186','#3f8798'],hz:'meer',fern:['#2f7186','#4a92a2'],weg:['#b89b68','#a98c5a']},
 3:{f:['#c79a5c','#d1a567','#dbb174','#e5bf85'],p:['#bd8c50','#c6965a'],ps:.74,art:'duene',w:['#2f7a78','#419089'],hz:'duene',fern:['#c08e54','#dcae72'],weg:['#b58c56','#a47a48']},
 4:{f:['#948549','#a39455','#b0a162','#beb072'],p:['#a07e50','#ac8a5a'],ps:.63,art:'steppe',w:['#3b6a76','#4c7f88'],hz:'huegel',fern:['#8d8454','#9d9462'],weg:['#a5865a','#93744a']},
 5:{f:['#4c5a31','#58673a','#647443','#72824e'],p:['#6b5636','#7a6440'],ps:.55,art:'laub',w:['#35606a','#47757a'],hz:'wald',fern:['#2d4230','#3c5539'],weg:['#84694a','#73593c']},
 6:{f:['#4f5a3c','#5b6745','#68744f','#77835c'],p:['#474a34','#545640'],ps:.6,art:'moor',w:['#3b5148','#4c6456'],hz:'sumpf',fern:['#4d5c50','#5e6c5c'],weg:['#6b5a42','#5a4a36']},
 7:{f:['#7d7b5c','#8a8868','#979575','#a5a384'],p:['#85684c','#91745a'],ps:.68,art:'steppe',w:['#466a7c','#5b8090'],hz:'berge',fern:['#6f7884','#8b939c'],weg:['#8b7a62','#7a6a54']},
 8:{f:['#74726e','#82807b','#908d87','#9f9b94'],p:['#6a6558','#77735e'],ps:.66,art:'fels',w:['#3f6c80','#558394'],hz:'berge',fern:['#5e6570','#7c838c'],weg:['#94846c','#83745e']},
 9:{f:['#a9b9c9','#b5c4d2','#c1cfdb','#cfdbe5'],p:['#9cadbf','#a7b7c7'],ps:.68,art:'schnee',w:['#7fa9c0','#97bccf'],hz:'berge',fern:['#8a9aae','#aab8c8'],weg:['#8f949a','#7f858c']},
 13:{f:['#64863a','#719445','#7fa250','#90b160'],p:['#83923f','#93a14a'],ps:.62,art:'gras',w:['#3a708a','#4d889e'],hz:'huegel',fern:['#5c7f48','#6e9154'],weg:['#a08254','#8c6f44']},
 14:{f:['#b0803c','#bd8c45','#c99950','#d5a860'],p:['#a8643a','#b47044'],ps:.6,art:'steppe',w:['#5a7468','#6d887a'],hz:'savanne',fern:['#a5723e','#8b5c3a'],weg:['#a8623c','#955330']},
 15:{f:['#a48c60','#b0986c','#bca57a','#c8b38a'],p:['#7f8250','#8c8e5a'],ps:.52,art:'steppe',w:['#2c6f94','#3f88aa'],hz:'huegel',fern:['#8b9068','#a09c74'],weg:['#c3a77a','#ae9266']},
 16:{f:['#355a2f','#416a38','#4e7a43','#5d8b50'],p:['#57452e','#645038'],ps:.6,art:'laub',w:['#3e5c44','#506f52'],hz:'dschungel',fern:['#1c3a22','#2a5030'],weg:['#7a5838','#68482c']},
 17:{f:['#736450','#80705a','#8d7d66','#9b8b73'],p:['#5c5444','#6a604e'],ps:.52,art:'moor',w:['#3f6b66','#527f78'],hz:'dschungel',fern:['#34523a','#446648'],weg:['#8a7558','#786448']}};
var PFLASTER={f:['#77716a','#847e75','#918a80','#9d968b'],p:['#6e6455','#7b705f'],ps:.72,art:'pflaster',w:G[13].w,hz:'haus',fern:['#6f6a5f','#8b8578'],weg:['#8f774c','#7d6640']};
// Pflanzen: T hoch und dicht am Rand, S im Feld als Hindernis (Name, Sperrkreis im Kampf), F Fels und Festes im Feld, U Kleines am Rand, K Flaches auf dem Boden
var PF={
 2:{T:['Kokospalme'],S:[['Kokospalme',13]],F:[['Felsblock',30],['Feldstein',18]],U:['Strandgras','Feldstein','Totholz','Strandgras','Felsblock'],K:['Kiesel','Strandgras','Muschel']},
 3:{T:['Saguaro','Saguaro','Felsnadel'],S:[['Saguaro',15],['Saguaro',15],['Feigenkaktus',20]],F:[['Sandsteinfels',34],['Felsnadel',16]],U:['Feigenkaktus','Agave','Dürrbusch','Gerippe','Sandsteinfels'],K:['Wüstenkiesel','Sandgras','Wüstenblume','Rippenknochen','Kamelschädel']},
 4:{T:['Pappel','Birke'],S:[['Birke',12],['Pappel',12]],F:[['Felsblock',30],['Feldstein',18]],U:['Distelbusch','Haselstrauch','Dürrbusch','Steppengras'],K:['Steppengras','Steppengras','Kiesel']},
 5:{T:['Eiche','Buche','Tanne','Birke','Ahorn','Kiefer','Tanne'],S:[['Eiche',17],['Buche',16],['Birke',12],['Tanne',14],['Baumstumpf',20]],F:[['Moosfels',28],['Baumstumpf',20]],U:['Farn','Busch','Dornbusch','Junge Fichte','Totholz','Pilze'],K:['Laub','Zweige','Moospolster','Buschwindröschen','Farnkeimling','Laub']},
 6:{T:['Toter Baum','Trauerweide','Erle','Sumpfzypresse','Krumme Birke'],S:[['Toter Baum',14],['Krumme Birke',12],['Erle',14],['Sumpfzypresse',17]],F:[['Moosfels',28],['Baumstumpf',20]],U:['Schilf','Rohrkolben','Weidenbusch','Schilf'],K:['Sumpfgras','Sumpfmoos','Torfbrocken','Sumpfdotterblume','Moorknochen']},
 7:{T:['Bergkiefer','Junge Fichte'],S:[['Junge Fichte',14],['Bergkiefer',13]],F:[['Felsblock',30],['Geröllhaufen',24]],U:['Latschen','Tundragras','Geröllhaufen'],K:['Flechten','Tundragras','Geröll','Steinsplitter','Tundragras']},
 8:{T:['Bergkiefer','Graue Felsnadel','Kiefer'],S:[['Bergkiefer',13],['Kiefer',13]],F:[['Felsblock',30],['Felsblock',30],['Graue Felsnadel',17],['Geröllhaufen',24]],U:['Latschen','Felsblock','Geröllhaufen'],K:['Geröll','Flechten','Edelweiß','Enzian','Steinsplitter']},
 9:{T:['Verschneite Tanne'],S:[['Verschneite Tanne',14]],F:[['Eisfels',28]],U:['Eisfels','Verschneite Tanne'],K:['Schneehaufen','Schneehaufen','Steinsplitter']},
 13:{T:['Eiche','Pappel','Apfelbaum'],S:[['Eiche',17],['Apfelbaum',14],['Haselstrauch',22]],F:[['Feldstein',18],['Felsblock',30]],U:['Haselstrauch','Holunder','Blumen','Wiesengras'],K:['Wiesengras','Klee','Mohn','Gänseblümchen','Löwenzahn','Wiesengras']},
 14:{T:['Akazie','Akazie','Baobab'],S:[['Akazie',13],['Baobab',30],['Termitenhügel',18]],F:[['Termitenhügel',18],['Sandsteinfels',34]],U:['Savannengras','Dürrbusch','Savannengras','Termitenhügel'],K:['Savannengras','Savannengras','Sandgras','Rippenknochen']},
 15:{T:['Olive','Zypresse','Olive','Zypresse'],S:[['Olive',18],['Zypresse',13],['Dornbusch',22]],F:[['Felsblock',30],['Säulenstumpf',20]],U:['Dornbusch','Agave','Distelbusch','Tamariske'],K:['Tonscherben','Steppengras','Kiesel','Distel']},
 16:{T:['Urwaldriese','Lianenbaum','Würgefeige','Kokospalme','Bananenstaude','Bambus','Baumfarn'],S:[['Lianenbaum',17],['Baumfarn',12],['Kokospalme',13],['Würgefeige',24]],F:[['Moosfels',28],['Steinkopf',24]],U:['Riesenfarn','Elefantenohr','Helikonie','Bananenstaude','Blütenbusch','Orchideenbusch'],K:['Dschungellaub','Blütenblätter','Wurzeln','Pilzring','Moos am Boden']},
 17:{T:['Mangrove','Mangrove','Mangrove','Kokospalme'],S:[['Mangrove',28],['Mangrove',28]],F:[['Baumstumpf',20]],U:['Schilf','Mangrove','Totholz'],K:['Wurzeln','Torfbrocken','Sumpfgras','Kiesel']}};
var OP={ // Stadtplätze: was sperrt (Name, Kreis), was am Rand und was flach liegt
 gasse:{S:[['Fass',20],['Kiste',24],['Fass',20]],n:3,U:['Fass','Kiste','Sack'],K:['Pfütze','Stroh','Tonscherben','Verlorene Sandale']},
 markt:{S:[['Brunnen',44],['Kiste',24],['Krug',14],['Sack',20]],n:4,U:['Krug','Kiste','Sack','Fass'],K:['Stroh','Tonscherben','Kiesel','Verlorene Sandale']},
 dorf:{S:[['Brunnen',44],['Heuhaufen',28],['Trog',30],['Fass',20]],n:3,U:['Zaun','Busch','Haselstrauch','Heuhaufen'],K:['Wiesengras','Klee','Pfütze','Gänseblümchen','Stroh']},
 hof:{S:[['Heuhaufen',28],['Trog',30],['Heuhaufen',28],['Kiste',24]],n:4,U:['Zaun','Heuhaufen','Zaun','Fass'],K:['Stroh','Stroh','Hufeisen','Pfütze','Wiesengras']},
 friedhof:{S:[['Grabstein',18],['Grabstein',18],['Wegkreuz',14],['Toter Baum',14]],n:6,U:['Grabstein','Zypresse','Dornbusch','Grabstein'],K:['Wiesengras','Laub','Buschwindröschen','Erdhügel']}};
function warm(b){return[3,6,14,15,16,17].indexOf(b.neben)>=0||!b.neben}
function satz(b){if(b.ort){var o=OP[b.ort];return{T:b.ort==='friedhof'?['Zypresse','Toter Baum']:PF[b.biom].T,S:o.S,F:[],U:o.U,K:o.K,n:o.n}}
 var P=PF[b.biom];if(b.biom===2&&!warm(b))return{T:['Kiefer','Bergkiefer'],S:[['Bergkiefer',13]],F:P.F,U:['Totholz','Feldstein','Latschen','Strandgras'],K:P.K};
 if(b.biom===3&&b.wasser)return{T:['Dattelpalme','Dattelpalme','Saguaro'],S:[['Dattelpalme',14]].concat(P.S),F:P.F,U:P.U.concat('Dürrbusch','Schilf'),K:P.K};
 if(b.schnee&&(b.biom===5||b.biom===7))return{T:['Verschneite Tanne','Verschneite Tanne'].concat(P.T),S:P.S,F:P.F,U:P.U,K:P.K};return P}
function pflanzen(biom){var P=PF[biom],s={};P.T.concat(P.U,P.K,P.S.map(function(e){return e[0]}),P.F.map(function(e){return e[0]})).forEach(function(n){s[n]=1});return Object.keys(s).sort()}

// ── Angemeldete Gelände: (self.AT3FANGGELAENDE=self.AT3FANGGELAENDE||{}).wald={boden(g,b,r),dinge(b,r)→[{x,y,r,type,hp,male(g)}],rand(g,b,r)} geht dem eingebauten vor ──
// g = Zeichenfläche 1040 × 720 in Kampf-Bildpunkten (male malt an Ort und Stelle), r = fester Zufall. Wasser, Weg und Licht legt der Kern darüber.
var NAMEN={2:'strand',3:'wueste',4:'steppe',5:'wald',6:'sumpf',7:'tundra',8:'gebirge',9:'schnee',13:'grasland',14:'savanne',15:'busch',16:'regenwald',17:'mangroven'};
function name(b){return b.ort||NAMEN[b.biom]}
function fremd(b){var A=root.AT3FANGGELAENDE;return A&&A[name(b)]||null}
function dinge(b){var A=fremd(b),L=[],F=groesse(b).feld;(A.dinge?A.dinge(b,wuerfel(b.seed,11)):[]).forEach(function(o){if(!(o.hp>0)||!o.r){L.push(o);return}                     // ohne Sperrkreis: nur Zierde
  if(o.x>=F[0]+o.r&&o.x<=F[2]-o.r&&o.y>=F[1]&&o.y<=F[3]&&frei(b,L.filter(function(q){return q.hp>0&&q.r}),o.x,o.y,o.r))L.push(o)});return L}   // was Startplätze oder den freien Weg versperrt, fällt weg

// ── Plan: Startplätze, Hindernisse (Kampf-Bildpunkte), Randbewuchs (gerechnete Größe) ──
function start(b){var m=groesse(b),dx=m.cx-520,dy=m.cy-398,S={trupp:[{x:470,y:410},{x:330,y:370},{x:330,y:450},{x:250,y:330},{x:250,y:410},{x:250,y:490},{x:170,y:300},{x:170,y:370},{x:170,y:450},{x:170,y:520}],tiere:[{x:760,y:400},{x:830,y:330},{x:830,y:470}]};if(dx)S.trupp.concat(S.tiere).forEach(function(p){p.x+=dx;p.y+=dy});return S}   // Aufstellung überall gleich, in der Mitte des Platzes (wie growArena); trupp[0] = Lockvogel, dahinter bis 9 Mann; feste Plätze
function frei(b,L,x,y,r){var cy=groesse(b).cy,WE=lauf(b);if(WE&&(WE.rand(x,y)<r||WE.nass(x,y)>-r))return false;if(y-r<cy+62&&y+r>cy-53)return false;var S=start(b);if(S.trupp.concat(S.tiere).some(function(p){return Math.hypot(p.x-x,p.y-y)<r+48}))return false;     // der Streifen in der Mitte bleibt offen
 return !L.some(function(o){return Math.hypot(o.x-x,o.y-y)<r+o.r+92})}
// Hindernisse einer neuen Karte: was Startplätze oder den freien Weg versperrt, fällt weg. bild = ähnlich großes Ding der alten Machart für das Ersatzbild
function kartendinge(b,K){var m=groesse(b),F=m.feld,L=[],P=satz(b),A=P.S.concat(P.F);K.dinge(b).forEach(function(o,i){if(!(o.hp>0)||!o.r||L.length>=14||o.x<F[0]+o.r||o.x>F[2]-o.r||o.y<F[1]||o.y>F[3]||!frei(b,L,o.x,o.y,o.r))return;
  var e=A.slice().sort(function(a,c){return Math.abs(a[1]-o.r)-Math.abs(c[1]-o.r)})[0],d={x:o.x,y:o.y,r:o.r,type:'sprite',hp:o.hp,sid:L.length,bild:e[0],v:Math.floor(hs(i,3,b.seed)*12),nr:i};if(o.lauf)d.lauf=1;L.push(d)});return L}
function hindernisse(b){var BP=betrieb(b);if(BP)return BP.hindernisse(b);var KA=karte(b),m=groesse(b),q=m.g;if(KA)return kartendinge(b,KA);if(fremd(b))return dinge(b).filter(function(o){return o.hp>0&&o.r}).map(function(o,i){return{x:o.x,y:o.y,r:o.r,type:'sprite',hp:o.hp,sid:i,bild:name(b)+i,v:0}});
 var P=satz(b),r=wuerfel(b.seed,1),L=[],liste=[],i,k,nT,nF,WE=lauf(b);
 if(WE)WE.dinge.forEach(function(o,n){if(frei(b,L,o.x,o.y,o.r))L.push({x:o.x,y:o.y,r:o.r,type:'sprite',hp:o.hp,sid:L.length,bild:o.r>30?'Felsblock':'Wegkreuz',v:0,nr:n,lauf:1})});
 if(b.ort)for(i=0;i<Math.round(P.n*(.25+.75*q));i++){var d=b.ort==='friedhof'&&i>2?P.S[i%2]:P.S[i%P.S.length];liste.push(q>1&&i&&d[0]==='Brunnen'?P.S[1]:d)}      // ein Ort hat einen Brunnen
 else{nT=[0,2,3,5][b.wald|0]+(b.biom===3?2:0);nF=[0,1,2,3][b.fels|0];nT=Math.round(nT*(.25+.75*q));nF=Math.round(nF*(.25+.75*q));for(i=0;i<nT;i++)liste.push(i===0?P.S[0]:nimm(r,P.S));for(i=0;i<nF;i++)liste.push(i===0?P.F[0]:nimm(r,P.F))}
 for(i=0;i<liste.length&&L.length<(q>1?14:8);i++){var e=liste[i],R=e[1],hoch=(masse(e[0])||[0,0,0,40])[3]>48;
  for(k=0;k<40;k++){var unten=hoch?r()<.15:r()<.6,x=Math.round((110*q+30+r()*(820*q-60))/2)*2,y=Math.round((unten?m.cy+100+r()*(207*q-127):190*q+22+r()*(208*q-112))/2)*2,v=Math.floor(r()*12);
   if(x<110*q+2+R||x>930*q-2-R||y>605*q-7||!frei(b,L,x,y,R)||WE&&hoch&&!WE.frei(x,y,R,masse(e[0])[3]*2))continue;L.push({x:x,y:y,r:R,type:'sprite',hp:9999,sid:L.length,bild:e[0],v:v});if(WE)L[L.length-1].nr=-1;break}}
 return L}
// Tiere mit eigenem Kampfkern (Hund, Bär, Rind, Katze) laufen sonst durch Hindernisse: aus dem Sperrkreis hinausschieben
function schieb(liste,a,rad){for(var i=0;i<liste.length;i++){var o=liste[i];if(!(o.hp>0)||!o.r)continue;var dx=a.x-o.x,dy=a.y-o.y,d=Math.hypot(dx,dy),m=o.r+(rad||a.r||12);if(d<m){if(d<.01){dx=1;dy=0;d=1}a.x=o.x+dx/d*m;a.y=o.y+dy/d*m}}return a}
var SELTEN={'Kamelschädel':1,Rippenknochen:1,Moorknochen:1,'Verlorene Sandale':1,Hufeisen:1,Pilzring:1,Mohn:.5};               // Fundstücke bleiben Fundstücke
function wegY(b,x){return 200*(b.g||1)+Math.sin(x*.011+b.seed%7)*6+Math.sin(x*.031+b.seed%5)*2.5}
function plan(b){var P=satz(b),r=wuerfel(b.seed,2),D=[],Fl=[],i,x,y,n,m,M=groesse(b),q=M.g,B=M.B,Z=M.Z,R1=B-65,wald=b.ort?0:b.wald,W=b.wasser,kahl=!b.ort&&wald===0&&[5,16,17].indexOf(b.biom)<0,WE=lauf(b);
 function an(name,x,y,v){var m=masse(name);if(!m)return;if(WE&&!WE.frei(x*2,y*2,m[1]>20?26:12,m[1]>30?m[3]*2:0))return;D.push({bild:name,x:Math.round(x),y:Math.round(y),v:v==null?Math.floor(r()*12):v})}
 var dicht=Math.max(wald,[5,16,17].indexOf(b.biom)>=0?2:0)/3,holz=function(p){return r()<p?nimm(r,P.T):nimm(r,P.U)};
 // hinten: drei Reihen, die vorderste steht knapp vor dem Kampfplatz. Am Wasser oben bleibt der Blick frei.
 if(!b.ort)for(i=0;i<3;i++){n=[17,14,12][i]*q*(kahl?.5:.45+.55*dicht);for(var k=0;k<n;k++){x=(k+r()*.9)*B/n;y=(q>1?[M.HZ+10,190*q/2-46,190*q/2-14][i]+r()*(12*q):[57,70,84][i]+r()*7);if(W===1&&(x>70&&x<B-70||i<2))continue;if(W===2&&x>R1||W===4&&x<65)continue;an(holz(kahl?.22:.42+.5*dicht),x,y)}}
 // Seiten: höchstens bis zum Rand des Kampfplatzes, Weg bleibt frei
 for(i=0;i<2;i++){if(W===(i?2:4))continue;for(y=102*q;y<(W===3?312*q:Z-10);y+=13+r()*(kahl||b.ort?26:20-10*dicht)){if(b.strasse&&Math.abs(y-wegY(b,i?B:0))<26)continue;var name=b.ort?nimm(r,P.U):holz(kahl?.12:.25+.5*dicht);m=masse(name);if(!m)continue;
   var hb=Math.max(m[2],m[0]-m[2]),in_=q>1?r()*Math.max(8,55*q-6-hb):Math.max(-6,47-hb)-r()*12;an(name,i?B-in_:in_,y)}}
 // vorn: nur, was unter dem Kampfplatz bleibt (Oberkante ab Zeile 314), sonst läge es unter den Füßen
 if(W!==3)for(var ze=q>1?0:1;ze<2;ze++)for(x=-4;x<B+6;x+=(b.ort?34:kahl?46:30-13*dicht)*(.6+r()*.8)){if(W===2&&x>R1||W===4&&x<65)continue;name=b.ort?nimm(r,P.U):holz(dicht>.6?.4*dicht:0);m=masse(name);if(!m)continue;y=ze?Math.max(Z-22+r()*16,302*q+12+m[3]):302*q+14+m[3]+r()*14;if(ze||y<Z-26)an(name,x,y)}
 // flach auf dem Boden
 n=(b.ort==='gasse'||b.ort==='markt'?34:b.biom===9?26:58)*q*q;for(i=0;i<n;i++){x=8+r()*(B-16);y=96*q+r()*216*q;name=nimm(r,P.K);if(SELTEN[name]&&r()>.12)name=P.K[0];m=masse(name);if(!m||m[1]>16)continue;if(b.strasse&&Math.abs(y-wegY(b,x))<20||naesse(b,x,y)>-6||WE&&!WE.frei(x*2,y*2,4))continue;Fl.push({bild:name,x:Math.round(x),y:Math.round(y),v:Math.floor(r()*12)})}
 var S=hindernisse(b);S.forEach(function(o){if(!o.neu||b.notbild)D.push(o.lauf?{bild:o.bild,x:o.x/2,y:o.y/2,v:o.v,sid:o.sid,lauf:1}:{bild:o.bild,x:o.x/2,y:o.y/2,v:o.v,sid:o.sid})});
 D.sort(function(a,c){return a.y-c.y||a.x-c.x});Fl.sort(function(a,c){return a.y-c.y||a.x-c.x});return{hoch:D,flach:Fl,sperren:S}}

// ── Farbtafel statt Leinwand: versteht genau die Befehle, die die Zeichner aus 1.0 und 2.0 benutzen. Farbe = 0xAABBGGRR. ──
// Deckkraft 254 heißt „leuchtet“ (Himmel, Fenster, Laternen): vom Licht der Tageszeit ausgenommen, am Ende 255.
var FC={};
function farbe(s){var c=FC[s];if(c!==undefined)return c;var r,g,b,a=255,m;if(s[0]==='#'){if(s.length<6)s='#'+s[1]+s[1]+s[2]+s[2]+s[3]+s[3];r=parseInt(s.slice(1,3),16);g=parseInt(s.slice(3,5),16);b=parseInt(s.slice(5,7),16);if(s.length>7)a=parseInt(s.slice(7,9),16)}
 else{m=(s.match(/[\d.]+/g)||[0,0,0]).map(Number);r=m[0];g=m[1];b=m[2];if(m.length>3)a=Math.round(m[3]*255)}
 c=((a<<24)|(b<<16)|(g<<8)|r)>>>0;return FC[s]=c}
function ueber(u,o,a){var i=255-a;return(0xff000000|((((u>>>16&255)*i+(o>>>16&255)*a)/255|0)<<16)|((((u>>>8&255)*i+(o>>>8&255)*a)/255|0)<<8)|(((u&255)*i+(o&255)*a)/255|0))>>>0}
function setze(T,q,c,a){if(a<=0)return;if(a>=254){T[q]=a===254?((c&0xffffff)|0xfe000000)>>>0:(c|0xff000000)>>>0;return}var u=T[q],ua=u>>>24;if(ua>=254)T[q]=ueber(u,c,a);else if(!ua)T[q]=((c&0xffffff)|(a<<24))>>>0;else{var na=Math.min(253,ua+a-(ua*a/255|0));T[q]=((ueber(u,c,a)&0xffffff)|(na<<24))>>>0}}
var LICHT={'#f2c060':1,'#e8a848':1,'#ffd36a':1};
function tafel(w,h,licht){var T=new Uint32Array(w*h),tx=0,ty=0,sx=1,sy=1,stapel=[],fs='#000',ss='#000',form=null,fz='',fc=0,fd=false,al=1,voll=true;   // fz, fc: letzte Farbe für den kurzen Weg einzelner Bildpunkte

 function reck(x,y,b,h2,s){var c=farbe(s),a=(c>>>24)*g.globalAlpha|0;if(licht&&LICHT[s]&&a===255)a=254;var x0=Math.round(tx+x*sx),y0=Math.round(ty+y*sy),x1=Math.round(tx+(x+b)*sx),y1=Math.round(ty+(y+h2)*sy),t;if(x1<x0){t=x0;x0=x1;x1=t}if(y1<y0){t=y0;y0=y1;y1=t}
  x0=Math.max(0,x0);y0=Math.max(0,y0);x1=Math.min(w,x1);y1=Math.min(h,y1);if(a===255){c=c>>>0;for(var j=y0;j<y1;j++)T.fill(c,j*w+x0,j*w+Math.max(x0,x1))}else for(j=y0;j<y1;j++)for(var i=x0;i<x1;i++)setze(T,j*w+i,c,a)}
 var g={canvas:{width:w,height:h},T:T,w:w,h:h,get globalAlpha(){return al},set globalAlpha(v){al=v;voll=al===1&&sx===1&&sy===1},lineWidth:1,imageSmoothingEnabled:false,get fillStyle(){return fs},set fillStyle(v){if(v)fs=v},get strokeStyle(){return ss},set strokeStyle(v){if(v)ss=v},
  fillRect:function(x,y,b,h2){if(b===1&&h2===1&&voll){if(fs!==fz){fz=fs;fc=farbe(fs);fd=fc>=0xff000000&&!(licht&&LICHT[fs])}if(fd){x=Math.floor(tx+x+.5);y=Math.floor(ty+y+.5);if(x>=0&&y>=0&&x<w&&y<h)T[y*w+x]=fc;return}}reck(x,y,b,h2,fs)},clearRect:function(){T.fill(0)},save:function(){stapel.push([tx,ty,sx,sy,g.globalAlpha,fs,ss,g.lineWidth])},restore:function(){var e=stapel.pop();if(e){tx=e[0];ty=e[1];sx=e[2];sy=e[3];g.globalAlpha=e[4];fs=e[5];ss=e[6];g.lineWidth=e[7]}},
  translate:function(x,y){tx+=x*sx;ty+=y*sy},scale:function(x,y){sx*=x;sy*=y;voll=false},beginPath:function(){form=[]},closePath:function(){},moveTo:function(x,y){if(form)form.push(['p',[[x,y]]])},lineTo:function(x,y){var e=form&&form[form.length-1];if(e&&e[0]==='p')e[1].push([x,y])},
  ellipse:function(x,y,rx,ry,dreh,a0,a1){if(form)form.push(['e',x,y,rx,ry,a0,a1])},arc:function(x,y,r,a0,a1){if(form)form.push(['e',x,y,r,r,a0,a1])},
  fill:function(){(form||[]).forEach(function(e){if(e[0]!=='e')return;for(var j=Math.ceil(e[2]-e[4]);j<e[2]+e[4];j++){var v=(j+.5-e[2])/e[4];if(v*v>=1)continue;var u=e[3]*Math.sqrt(1-v*v),l=Math.round(e[1]-u);reck(l,j,Math.max(1,Math.round(e[1]+u)-l),1,fs)}})},
  stroke:function(){var d=Math.max(1,g.lineWidth|0);function strich(x0,y0,x1,y1){var n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(var i=0;i<=n;i++)reck(Math.round(x0+(x1-x0)*i/n-d/2),Math.round(y0+(y1-y0)*i/n-d/2),d,d,ss)}
   (form||[]).forEach(function(e){if(e[0]==='p')for(var i=1;i<e[1].length;i++)strich(e[1][i-1][0],e[1][i-1][1],e[1][i][0],e[1][i][1]);else{var n=Math.max(8,Math.ceil((e[3]+e[4])*2)),a=e[5]||0,s=((e[6]==null?TAU:e[6])-a)/n;for(i=0;i<n;i++)strich(e[1]+Math.cos(a+i*s)*e[3],e[2]+Math.sin(a+i*s)*e[4],e[1]+Math.cos(a+(i+1)*s)*e[3],e[2]+Math.sin(a+(i+1)*s)*e[4])}})},
  strokeRect:function(x,y,b,h2){var d=Math.max(1,g.lineWidth|0);reck(x,y,b,d,ss);reck(x,y+h2-d,b,d,ss);reck(x,y,d,h2,ss);reck(x+b-d,y,d,h2,ss)},
  getImageData:function(){return{data:new Uint8ClampedArray(T.buffer),width:w,height:h}},putImageData:function(im){T.set(new Uint32Array(im.data.buffer,im.data.byteOffset,w*h))}};return g}
function kopiere(T,s,x,y,m){var B=m.B,Z=m.Z,S=s.T,x0=Math.max(0,-x),x1=Math.min(s.w,B-x),y0=Math.max(0,-y),y1=Math.min(s.h,Z-y);for(var j=y0;j<y1;j++){var q=(y+j)*B+x+x0,p=j*s.w+x0;for(var i=x0;i<x1;i++,q++,p++){var c=S[p];if(c)setze(T,q,c,c>>>24)}}}

// ── Eigene Bilder: was es in 1.0 und 2.0 nicht gibt ([Breite, Höhe, Fuß x, Fuß y, Maler]) ──
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
function oval(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()}
function klumpen(g,cx,cy,rx,ry,c,s){for(var y=-ry;y<=ry;y++)for(var x=-rx;x<=rx;x++){var u=x/rx,v=y/ry,d=u*u+v*v;if(d>1||d>.7&&hs(cx*3+x,cy*5+y,s)>.6)continue;var l=-u*.5-v*.75+(hs(cx+x,cy+y,s+1)-.5)*.7;R(g,cx+x,cy+y,1,1,c[l>.45?3:l>.05?2:l>-.4?1:0])}}
function gras(c,h){return[16,12,8,11,function(g,s,r){for(var i=0;i<9+s;i++){var x=2+r()*12,l=3+r()*h,d=(r()-.5)*4;for(var k=0;k<=l;k++)R(g,x+d*k/l,11-k,1,1,c[k>l*.6?2:i&1?1:0])}}]}
var ST=['#56514a','#746d64','#938b7e','#b4ab9c'],HO=['#3e2a18','#5b3e24','#7a5632','#9a7244'];
var EIGEN={
 Olive:[58,60,29,56,function(g,s,r){oval(g,29,56,18,4,'rgba(12,18,8,.32)');for(var y=22;y<56;y++){var u=(y-22)/34,x=29+Math.sin(y*.22+s)*3,w=4+u*u*5;for(var i=-w;i<w;i++)R(g,x+i,y,1,1,hs(i>>1,y>>1,s)>.75?'#4a4032':i<-w*.3?'#9a8a70':i>w*.4?'#5a4e3e':'#7a6c56')}
  [[17,20,12,8],[40,19,13,9],[28,12,14,9],[22,27,9,6],[37,27,9,6]].forEach(function(e,k){klumpen(g,e[0]+Math.round((r()-.5)*4),e[1],e[2],e[3],['#46543a','#61704a','#7f8e62','#a3ae84'],s*9+k)});for(var i=0;i<9;i++)R(g,9+r()*40,8+r()*20,1,2,'#33331f')}],
 Zypresse:[20,84,10,80,function(g,s,r){oval(g,10,80,8,3,'rgba(12,18,8,.32)');R(g,8,70,4,10,'#5a4630');for(var y=2;y<74;y++){var t=y/72,w=Math.max(1,8*Math.pow(Math.sin(Math.PI*Math.min(1,t*.86+.05)),.75)+(hs(y>>1,s,4)-.5)*2);for(var x=-Math.round(w);x<=w;x++){var k=hs(x+9,y,s);R(g,10+x,y,1,1,x<-w*.35?(k>.4?'#5f8048':'#466a38'):x>w*.4?'#20361f':k>.8?'#466a38':'#31512c')}}}],
 Baobab:[92,88,46,84,function(g,s,r){oval(g,46,84,28,5,'rgba(12,18,8,.32)');for(var y=26;y<84;y++){var u=(y-26)/58,w=11+Math.sin(u*2.6)*7+u*u*u*6;for(var x=-Math.round(w);x<=w;x++){var k=hs(x>>1,y>>2,s);R(g,46+x,y,1,1,k>.88?'#5e4634':x<-w*.4?'#b2927a':x>w*.45?'#6b5140':'#8e705a')}}
  [[-1,34,26],[1,34,24],[-1,18,34],[1,20,34],[0,2,30]].forEach(function(e,k){var x0=46+e[0]*6,y0=30,x1=46+(e[0]||.2)*e[1],y1=40-e[2]+r()*4;for(var i=0;i<=30;i++){var t=i/30,d=Math.max(1,Math.round(5-t*4));R(g,x0+(x1-x0)*t-d/2,y0+(y1-y0)*Math.sqrt(t),d,d,k&1?'#7c6250':'#9a7c66')}klumpen(g,Math.round(x1),Math.round(y1-1),10,4,['#4c5a2c','#69783a','#88964c','#a6b066'],s*7+k)})}],
 Wiesengras:gras(['#4c7030','#5f8a3a','#9aba62'],6),Steppengras:gras(['#857638','#a5954c','#d0c47c'],7),Tundragras:gras(['#6c6a44','#8a8656','#b4ac78'],5),Strandgras:gras(['#8a8a52','#a4a462','#cbc588'],7),
 Savannengras:[26,16,13,15,function(g,s,r){var c=['#8a6a2c','#b48e40','#e0c272'];for(var i=0;i<18+s;i++){var x=3+r()*20,l=6+r()*8,d=(r()-.5)*7;for(var k=0;k<=l;k++)R(g,x+d*k*k/l/l,15-k,1,1,c[k>l*.65?2:i&1?1:0])}}],
 Distel:[10,12,5,11,function(g,s){R(g,5,4,1,7,'#6a7a4a');R(g,3,7,2,1,'#7f8c58');R(g,6,6,2,1,'#7f8c58');R(g,4,2,3,3,'#9a62b0');R(g,4,1,2,1,'#c08ad0')}],
 Fass:[24,30,12,27,function(g,s){oval(g,12,27,11,3,'#00000044');for(var y=4;y<27;y++){var w=Math.round(8+Math.sin((y-4)/23*Math.PI)*2.4);for(var x=-w;x<w;x++)R(g,12+x,y,1,1,y===8||y===9||y===21||y===22?(x<-w*.3?'#8a8678':'#5a574c'):(x+20)%4===0?HO[0]:HO[x<-w*.35?3:x>w*.45?1:2])}oval(g,12,5,8,2.4,HO[1]);oval(g,12,5,6,1.5,s&1?'#5a0e1a':HO[3])}],
 Kiste:[34,44,17,40,function(g,s){oval(g,17,40,16,4,'#00000044');function k(x,y,b,h){R(g,x,y,b,h,HO[0]);R(g,x+1,y+1,b-2,h-2,HO[2]);for(var i=5;i<h-2;i+=5)R(g,x+1,y+i,b-2,1,HO[1]);R(g,x+1,y+1,b-2,1,HO[3]);R(g,x+1,y+1,3,h-2,HO[3]);R(g,x+b-4,y+1,3,h-2,HO[1])}k(3,20,28,20);if(s%3)k(6+s%3*2,6,18,15);else for(var i=0;i<8;i++)R(g,6+i*3,18-(i%3),3,3,i&1?'#c9a84f':'#a88a3a')}],
 Sack:[30,22,15,19,function(g,s){oval(g,15,19,13,3,'#00000044');[[9,13],[21,13],[15,9]].forEach(function(p,k){klumpen(g,p[0],p[1],6,6,['#6e5a3a','#8a724a','#a1875a','#b59c6e'],s*5+k);R(g,p[0]-1,p[1]-8,3,3,'#7a6440')})}],
 Krug:[18,28,9,25,function(g,s){oval(g,9,25,7,2,'#00000044');for(var y=3;y<25;y++){var w=y<6?3:y<9?2:Math.round(2+Math.sin((y-8)/17*Math.PI)*5);for(var x=-w;x<=w;x++)R(g,9+x,y,1,1,x<-w*.3?'#c98256':x>w*.4?'#7a4024':'#a8603a')}R(g,5,3,9,2,'#d89468');R(g,4,13,11,1,'#e8d0a0')}],
 Brunnen:[60,66,30,56,function(g,s){oval(g,30,56,28,8,'#00000044');for(var y=38;y<58;y++){var u=(y-48)/10,w=Math.round(23*Math.sqrt(Math.max(.2,1-Math.max(0,u)*u*.8)));for(var x=-w;x<=w;x++){var f=(y%5===0)||((x+30+(y/5&1)*4)%8===0);R(g,30+x,y,1,1,f?ST[0]:x<-w*.3?ST[3]:x>w*.5?ST[1]:ST[2])}}
  oval(g,30,38,23,7,ST[3]);oval(g,30,38,18,5,'#16202a');R(g,20,38,14,1,'#3e6072');R(g,8,10,4,30,HO[1]);R(g,48,10,4,30,HO[1]);R(g,8,10,1,30,HO[3]);R(g,48,10,1,30,HO[3]);R(g,10,16,40,3,HO[2]);
  for(var i=0;i<9;i++){var b=54-i*5;R(g,30-b/2,12-i,b,2,i&1?'#8a4a34':'#a25a40');R(g,30-b/2,12-i,2,1,'#c07a58')}R(g,29,18,1,14,'#c8b080');R(g,26,31,8,6,HO[1]);R(g,26,31,8,1,ST[2])}],
 Trog:[50,20,25,16,function(g){oval(g,25,16,23,4,'#00000044');R(g,3,4,44,12,ST[0]);R(g,4,5,42,10,ST[1]);R(g,4,4,42,2,ST[3]);R(g,7,6,36,4,'#33505c');R(g,10,6,14,1,'#7fa4b0');R(g,4,13,42,1,ST[0])}],
 Zaun:[48,24,24,21,function(g,s){for(var i=0;i<6;i++){var h=16+(hs(i,s,3)*4|0),x=2+i*8;R(g,x,21-h,4,h,HO[0]);R(g,x,21-h,3,h,HO[2]);R(g,x,21-h,1,h,HO[3])}R(g,0,8,48,3,HO[1]);R(g,0,8,48,1,HO[3]);R(g,0,15,48,3,HO[1]);R(g,0,15,48,1,HO[3])}],
 Grabstein:[22,30,11,26,function(g,s){oval(g,11,26,10,3,'#00000044');var h=16+s%3*3;for(var y=0;y<h;y++){var e=y<5?Math.round(5-Math.sqrt(25-(5-y)*(5-y))):0;for(var x=e;x<14-e;x++)R(g,4+x,26-h+y,1,1,hs(x,y,s)>.9?ST[0]:x<e+2?ST[3]:x>11-e?ST[1]:ST[2])}R(g,8,32-h,6,1,ST[0]);R(g,10,30-h,2,6,ST[0]);for(var i=0;i<6;i++)R(g,3+i*3,25-(i%2),2,2,'#4e6e34')}],
 'Pfütze':[40,12,20,6,function(g){oval(g,20,6,18,5,'#3f4a4c99');oval(g,20,6,15,3.6,'#5a7480');R(g,10,4,9,1,'#a8c4cc');R(g,22,7,7,1,'#88a8b4')}],
 Muschel:[8,6,4,4,function(g,s){R(g,2,2,4,2,s&1?'#e8c8b8':'#f0e6d6');R(g,3,1,2,1,'#fff6ea');R(g,3,3,1,1,'#b08a78')}],
 Stroh:[26,10,13,5,function(g,s,r){for(var i=0;i<16;i++)R(g,2+r()*20,1+r()*7,2+r()*3|0,1,i%3?'#c9a84f':'#a88a3a')}],
 'Erdhügel':[34,14,17,10,function(g,s){klumpen(g,17,7,15,5,['#4a3624','#5e4630','#74583c','#8a6c4c'],s)}]};
var WERK=null;function werkstatt(w){if(w)WERK=w;return WERK||(WERK=root.WeltNatur?{WN:root.WeltNatur,A:root.DebtArt||null}:null)}
function bereit(){return !!(root.WeltNatur&&root.DebtArt)||!!WERK}
// Maße ohne Zeichner (Plan und Hindernisse laufen auch im Kampfkern): [Breite, Höhe, Fuß x, Fuß y]; aus welt-natur.js, tests/at3-tf1-browser.cjs vergleicht
var MASS={Eiche:[66,88,33,84],Tanne:[46,98,23,94],Birke:[42,88,21,84],Busch:[32,26,16,23],Farn:[32,20,16,17],Pilze:[22,14,11,10],Baumstumpf:[28,22,14,18],Moosfels:[38,26,19,21],Totholz:[52,26,26,18],Saguaro:[32,54,16,50],Feigenkaktus:[32,28,16,25],Dattelpalme:[62,90,31,86],'Dürrbusch':[28,20,14,17],Sandsteinfels:[48,38,24,32],Gerippe:[36,18,18,11],'Säulenstumpf':[26,48,13,44],Urwaldriese:[86,128,43,122],Kokospalme:[60,88,20,84],Bananenstaude:[42,48,21,44],Riesenfarn:[44,32,22,28],Bambus:[34,82,17,78],'Blütenbusch':[32,26,16,23],Trauerweide:[70,88,35,84],'Toter Baum':[52,82,26,78],Mangrove:[60,74,30,68],Schilf:[28,32,14,28],Blumen:[26,14,13,7],Feldstein:[24,16,12,12],Apfelbaum:[52,64,26,60],Pappel:[30,88,15,84],Haselstrauch:[36,30,18,27],Holunder:[38,34,19,31],Distelbusch:[24,22,12,19],Heuhaufen:[34,26,17,23],Wegkreuz:[18,32,9,29],Buche:[62,86,31,82],Kiefer:[44,92,22,88],'Junge Fichte':[26,46,13,42],Ahorn:[60,80,30,76],Dornbusch:[34,26,17,23],Agave:[32,22,16,19],Tamariske:[40,40,20,37],Akazie:[64,58,32,54],'Termitenhügel':[24,40,12,37],Felsnadel:[22,54,11,50],'Kamelschädel':[22,12,11,9],'Würgefeige':[70,110,35,106],Baumfarn:[46,58,23,54],Helikonie:[30,40,15,37],Lianenbaum:[56,96,28,92],Elefantenohr:[38,30,19,27],Steinkopf:[30,30,15,27],Orchideenbusch:[30,24,15,21],Erle:[48,70,24,66],Sumpfzypresse:[40,86,20,82],Rohrkolben:[22,34,11,31],'Krumme Birke':[40,70,20,66],Weidenbusch:[36,30,18,27],Felsblock:[44,34,22,30],'Graue Felsnadel':[24,60,12,56],Bergkiefer:[40,56,20,52],Latschen:[36,22,18,19],'Geröllhaufen':[32,18,16,15],'Verschneite Tanne':[46,98,23,94],Eisfels:[40,30,20,26]};
function klein(name){var w=werkstatt();if(!w)return null;var i=w.WN.nr(name);if(i<1)return null;var a=w.WN.ARTEN[i];return[a.w,a.h,a.ax,a.ay]}
function masse(name){return EIGEN[name]||MASS[name]||klein(name)}
// Ein Ding als kleine Farbtafel; v 0–11: sechs Fassungen, je gespiegelt. kappe = Schnee auf allem, was oben liegt.
function ding(name,v,kappe){var m=masse(name),s=v%6,g=tafel(m[0],m[1]),w=werkstatt(),x,y;
 if(EIGEN[name])m[4](g,s,wuerfel(s*131+name.length*7+name.charCodeAt(0),5));
 else{var id=w.WN.nr(name),a=w.WN.ARTEN[id],h=w.WN.h2,S=function(x,y){return h(x|0,y|0,id*31+s*7+3)};a.mal(g,a.neu?s:s%3,S,s)}
 var T=g.T,q;if(kappe&&m[1]>16&&name.indexOf('Verschneit')<0)for(x=0;x<m[0];x++)for(y=0;y<m[1]-4;y++){q=y*m[0]+x;if(T[q]>>>24>=254&&(!y||T[q-m[0]]>>>24<200)&&hs(x>>1,y>>2,s)<.8){var d=1+(hs(x,y,s)*2.4|0);for(var k=0;k<d;k++)if(T[q+k*m[0]]>>>24>=254)T[q+k*m[0]]=k===d-1&&d>1?0xffe0d2c6:0xfffaf4ee;y+=5}}
 if(v>=6){for(y=0;y<m[1];y++)T.subarray(y*m[0],(y+1)*m[0]).reverse();g.ax=m[0]-m[2]}else g.ax=m[2];g.ay=m[3];return g}

// ── Boden, Wasser, Weg: ein Bildpunkt ──
function naesse(b,x,y){var G=groesse(b),g=G.g,n=(rau(x/19,y/19,b.seed^77)-.5)*13+Math.sin(x*.05+y*.07+b.seed%9)*2;return b.wasser===1?84*g-y+n*.5:b.wasser===2?x-(G.B-42*g)+n:b.wasser===3?y-(G.Z-38*g)+n*.6:b.wasser===4?42*g-x+n:-99}      // > 0 = im Wasser
function vor(f){var o={};for(var k in f)o[k]=Array.isArray(f[k])?f[k].map(farbe):f[k];return o}
var GV={},PV=null;function gelaende(b){if(b.ort==='gasse'||b.ort==='markt')return PV||(PV=vor(PFLASTER));return GV[b.biom]||(GV[b.biom]=vor(G[b.biom]))}
var SCHNEE=['#b5c4d2','#c1cfdb','#cfdbe5','#dbe5ec'].map(farbe),GISCHT=farbe('#e4eee8'),NASS=farbe('#2a241c');
function boden(b,g,x,y){var s=b.seed,n=rau(x/27,y/12,s)*.6+rau(x/7,y/4,s+1)*.4,h=hs(x,y,s),k=n*1.7-.35+(h-.5)*.16,i=k<.25?0:k<.5?1:k<.75?2:3,c=g.f[i],m=rau(x/36+50,y/14,s+2)*.8+h*.06+n*.14,a=g.art,t;
 if(m>g.ps)c=g.p[k>.5?1:0];
 if(a==='sand'||a==='duene'){t=Math.sin((y+Math.sin(x*.045+s%6)*3.4+rau(x/30,y/18,s+3)*11)*(a==='duene'?.8:1.15));if(t>.74)c=g.f[Math.min(3,i+1)];else if(t<-.8)c=g.p[1]}
 else if(a==='steppe'){t=Math.abs(rau(x/15,y/8,s+4)-.5);if(t<.011&&m>g.ps-.12)c=ueber(c,NASS,60);else if(h>.965)c=g.f[3]}
 else if(a==='gras'){if(h>.95)c=g.f[3];else if(h<.05)c=g.f[0]}
 else if(a==='laub'){t=hs(x>>1,y,s+5);if(t>.965)c=farbe(['#8a6a34','#9a5e30','#6f7a3a','#a58244'][(h*3.99)|0])}
 else if(a==='moor'){t=rau(x/31+9,y/10,s+6);if(t>.76)c=g.w[(h>.86||Math.sin(y*1.7+x*.05)>.93)?1:0];else if(t>.725)c=g.p[0]}
 else if(a==='fels'){t=Math.abs(rau(x/21,y/11,s+4)-.5);if(t<.014)c=ueber(c,NASS,95);else if(t<.03)c=g.f[3]}
 else if(a==='schnee'){t=rau(x/44,y/9,s+4);if(t>.62&&t<.66)c=g.p[0];if(h>.99)c=farbe('#f2f7fa')}
 else if(a==='pflaster'){var ze=Math.floor(y/7),sp=x+(ze&1)*6+(hs(ze,3,s)*4|0),q=Math.floor(sp/12);if(y%7===6||sp%12===0)c=farbe('#5f594f');else{t=hs(q,ze,s);c=t>.93?g.p[1]:g.f[t<.2?0:t<.55?1:t<.85?2:3];if(y%7===0)c=ueber(c,0xffffffff,26)}}
 if(b.schnee&&b.biom!==9&&a!=='pflaster'){t=rau(x/33+7,y/13,s+8)+h*.08;if(t>.47)c=SCHNEE[i]}
 if(b.strasse&&!b.ort||b.ort==='dorf'||b.ort==='hof'){var br=b.strasse===2?19:12,d=Math.abs(y-wegY(b,x))-br-(rau(x/6,y/5,s+9)-.5)*5;
  if(d<0){t=y-wegY(b,x);c=g.weg?g.weg[h>.72?1:0]:c;if(b.strasse===2){ze=Math.floor((t+40)/6);sp=x+(ze&1)*5;if(hs(Math.floor(sp/10),ze,s)>.3)c=((((t+40)%6)|0)===0||sp%10===0)?ueber(c,NASS,70):ueber(c,0xff9aa2a6,95)}else if(Math.abs(Math.abs(t)-5)<1.2&&h>.25)c=ueber(c,NASS,46)}
  else if(d<2)c=ueber(c,NASS,34)}
 if(b.we&&(d=b.we(x,y))[0]<8){var f=(rau(x/6,y/5,s+9)-.5)*8;if(d[1]>f*.5)c=g.w[Math.sin(y*.9+x*.06)>.55?1:0];else if(d[0]<f)c=ueber(g.weg?g.weg[h>.72?1:0]:c,0xff9aa2a6,b.lauf.b===2&&hs(x>>3,y>>2,s)>.3?95:0);else if(d[0]<f+3)c=ueber(c,NASS,34)}
 if(b.wasser&&!b.ort){d=naesse(b,x,y);if(d>0){var eis=b.schnee;t=Math.sin(y*.9+Math.sin(x*.06+y*.21)*2.2+rau(x/14,y/5,s+3)*5);c=g.w[t>.55?1:0];if(d>11)c=ueber(c,0xff000000,28);if(eis){c=farbe(t>.9?'#c4dfea':i>1?'#8fbccf':'#83b0c5');if(Math.abs(rau(x/24,y/12,s+5)-.5)<.012)c=farbe('#5f8ea6')}else if(d<1.6)c=GISCHT}else if(d>-6)c=ueber(c,NASS,b.schnee?24:58)}
 t=2*(b.HZ||48);if(y<t)c=ueber(c,g.fern[1],Math.round((t-y)/t*160));return c}

// ── Himmel und Ferne ──
var HIM={tag:['#8db4cc','#cfe0e0'],abend:['#5e4a72','#f0a060'],nacht:['#0c1426','#2a3c5c']};
function himmel(b,x,y){var h=HIM[b.zeit],t=Math.min(1,y/groesse(b).HZ),c=ueber(farbe(h[0]),farbe(h[1]),Math.round(t*255)),s=b.seed;if(b.zeit==='nacht'){if(hs(x,y,s+20)>.9965)c=farbe('#d8e2f0');var mx=90+s%340,d=Math.hypot(x-mx,y-14);if(d<7)c=d<6&&Math.hypot(x-mx-3,y-12)<6?c:farbe('#f0ead0')}
 else if(rau(x/46,y/5,s+21)>.68)c=ueber(c,b.zeit==='abend'?0xff8890f0:0xffffffff,b.zeit==='abend'?80:95);return((c&0xffffff)|0xfe000000)>>>0}
function ferne(b,g,x){var s=b.seed,k=b.biom===2||b.wasser===1&&!b.ort?'meer':g.hz,n=rau(x/60,1,s+30),m=rau(x/16,2,s+31),f=rau(x/5,3,s+32);
 if(k==='berge')return[8+Math.abs(1-2*Math.abs(n-.5)*2)*26+m*8+f*3,1];if(k==='huegel')return[5+n*11+m*2,0];if(k==='duene')return[5+n*14,0];if(k==='wald')return[12+n*7+m*5+f*7,0];if(k==='dschungel')return[17+n*11+m*9+f*4,0];
 if(k==='sumpf')return[7+n*7+f*6,0];if(k==='savanne')return[n>.6?4+Math.min(14,(n-.6)*170):3+m*2,0];return[k==='meer'?7:0,2]}

// ── Licht der Tageszeit: dunkle Böden nachts weniger dunkel, damit man jede Figur sieht; zum Rand hin leicht dunkler ──
function lichtVon(b){var L=licht0(b);if(b.ohneLicht)L=[1,1,1,L[3]];L[4]=b.g||1;return L}
function licht0(b){var g=gelaende(b);if(b.zeit==='tag')return[1,1,1,.16];if(b.zeit==='abend')return[1.02,.85,.72,.26];var c=g.f[1],l=.299*(c&255)+.587*(c>>8&255)+.114*(c>>16&255),k=Math.max(.6,Math.min(.92,84/l));return[k*.8,k*.95,k*(l>150?1.1:1.28),.32]}
function belichte(c,x,y,L){if(c>>>24===254)return((c&0xffffff)|0xff000000)>>>0;var g0=L[4]||1,u=(x/g0-260)/300,v=(y/g0-195)/215,d=u*u+v*v,f=d>.55?1-L[3]*Math.min(1,(d-.55)*1.1):1,r=(c&255)*L[0]*f,g=(c>>8&255)*L[1]*f,l=(c>>16&255)*L[2]*f;return(0xff000000|((l>255?255:l|0)<<16)|((g>255?255:g|0)<<8)|(r>255?255:r|0))>>>0}

// ── Stadt: Häuserzeile aus 1.0 ──
function haeuser(b){var M=groesse(b),B=M.B,A=werkstatt().A;if(!A)throw new Error('AT3FANGPLATZ: outside-art.js fehlt');var r=wuerfel(b.seed,7),o=b.ort,L=[],x,w;
 function an(kind,x,w,h){L.push({kind:kind,x:Math.round(x),w:Math.round(w),h:Math.round(h),v:r(),v2:r(),roof:Math.floor(r()*5),wall:Math.floor(r()*4),door:r()<.75?{x:x+w*(.3+r()*.4)}:null,chimney:r()<.5?{x:x+w*.7}:null})}
 if(o==='gasse')for(x=-10;x<B;x+=w){w=110+r()*50;an(nimm(r,['stadthaus','stein','fachwerk','stadthaus']),x,w,92+r()*20)}
 else if(o==='markt'){for(x=-10;x<B;x+=w){w=120+r()*50;an(nimm(r,['kontor','stadthaus','stein']),x,w,88+r()*18)}for(x=24;x<B-60;x+=118+r()*40)an('stand',x,84,64)}
 else if(o==='dorf')for(x=-24;x<B+10;x+=w+6+r()*16){var k=nimm(r,['fachwerk','kate','fachwerk','scheune','kate','baeume']);w=k==='baeume'?60:112+r()*46;an(k,x,w,k==='baeume'?60:62+r()*16)}
 else if(o==='hof'){an('bauernhof',-8,176,70);an('scheune',182,150,70);an('heu',342,66,44);an('stall',414,120,58);if(M.g>1){an('heu',548,66,44);an('scheune',628,150,70);an('stall',792,120,58);an('heu',926,66,44)}}
 else{for(x=-10;x<B;x+=536)an('friedhofsmauer',x,540,40);an('kapelle',180*M.g+r()*60,104,58)}
 var P=A.palette({season:b.schnee?'winter':'sommer',time:b.zeit==='tag'?'mittag':'abend',weather:'klar'},'grasland');var R=[];L.forEach(function(h){var g,x0=h.x-44,br=h.w+88;       // je Haus: eigene schmale Tafel malen, dann einsetzen
  R.push(function(){g=tafel(br,172,b.zeit!=='tag');g.translate(-x0,0);A.building(g,h,P,wuerfel(b.seed^h.x*77,8))},function(T){kopiere(T,g,x0,92*M.g-A.BASE,M);g=null})});return R}

// ── Maler: Liste kleiner Schritte; punkte = fertige Farbtafel 520 × 360, bild = Leinwand 1040 × 720 ──
function maler(b,ohneBild,hier){var K=root.AT3KAMPFKARTE;if(!ohneBild&&!hier&&b.g>1&&K&&K.maler&&!fremd(b))return K.maler(b);if(!ohneBild&&fremd(b))return malerFremd(b);var G0=groesse(b),W=G0.W,H=G0.H,B=G0.B,Z=G0.Z,HZ=G0.HZ,BW=G0.g>1?B:W,BH=G0.g>1?Z:H,T=new Uint32Array(B*Z),g=gelaende(b),L=lichtVon(b),J=[],i=0,dinge={},P=null,bild=null,halb=null;if(!werkstatt())throw new Error('AT3FANGPLATZ: welt-natur.js fehlt, erst lade()');
 function hol(e){var k=e.bild+'|'+e.v;return dinge[k]||(dinge[k]=ding(e.bild,e.v,b.schnee))}
 function streifen(y0,y1,f){for(var y=y0;y<y1;y+=2)(function(y){J.push(function(){for(var j=y;j<Math.min(y1,y+2);j++)for(var x=0;x<B;x++)T[j*B+x]=f(T[j*B+x],x,j)})})(y)}
 var FE=[];for(var x=0;x<B;x+=130)(function(x){J.push(function(){for(var q=x;q<x+130;q++){var fe=ferne(b,g,q);if(G0.g>1)fe[0]*=1+(G0.g-1)*.8;FE.push(fe)}})})(x);
 streifen(0,HZ,function(c,x,y){var f=FE[x],o=HZ-f[0];if(y<o)return himmel(b,x,y);if(f[1]===2&&!f[0])return himmel(b,x,y);var h=hs(x,y,b.seed+40),hoch=f[1]===1&&y-o<4+hs(x>>1,0,b.seed)*5&&f[0]>16;return hoch?farbe(h>.5?'#dde6ec':'#c6d2dc'):f[1]===2?g.w?g.w[Math.sin(y*2.4+x*.03)>.7?1:0]:g.fern[0]:h+(y-o)*.05>.78?g.fern[1]:g.fern[0]});
 var bb=mitHZ(b,HZ),WE=!b.nurBoden&&lauf(b);if(WE)J.push(function(){bb.we=netz(WE,B,Z)});streifen(HZ,Z,function(c,x,y){return boden(bb,g,x,y)});
 if(b.ort)J=J.concat(haeuser(b).map(function(f){return function(){f(T)}}));
 J.push(function(){P=b.nurBoden?{flach:plan(b).flach,hoch:[]}:plan(b);var N=[];P.flach.concat(P.hoch).forEach(function(e){N.push(function(){hol(e)},function(){var s=hol(e);kopiere(T,s,e.x-s.ax,e.y-s.ay,G0)})});
  var a=J.length,y;streifen(0,Z,function(c,x,y){return belichte(c,x,y,L)});var licht=J.splice(a);J=J.concat(N,licht);
  if(!ohneBild)J.push(function(){halb=leinwand(B,24);halb.getContext('2d')},function(){bild=leinwand(BW,BH);bild.getContext('2d',{alpha:false})},function(){bild.getContext('2d').fillRect(0,0,1,1)});
  if(!ohneBild)for(y=0;y<Z;y+=24)(function(y){J.push(function(){M.bild=bild;var im=new ImageData(new Uint8ClampedArray(T.buffer,y*B*4,24*B*4),B,24);halb.getContext('2d').putImageData(im,0,0);var c=bild.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(halb,0,0,B,24,0,y*BH/Z,BW,24*BH/Z)})})(y)});
 var M={punkte:T,bild:null,fertig:false,laengster:0,anteil:function(){return J.length?i/J.length:0},plan:function(){return P},
  schritt:function(ms){var t0=jetzt(),t=t0,u;while(i<J.length){J[i++]();u=jetzt();if(u-t>M.laengster)M.laengster=u-t;t=u;if(t-t0>=(ms==null?3:ms))break}return M.fertig=i>=J.length}};return M}
// Angemeldetes Gelände auf der großen Zeichenfläche: Boden → Wasser und Weg vom Kern → Rand → Dinge von hinten nach vorn → Licht
function malerFremd(b){var A=fremd(b),G0=groesse(b),W=G0.W,H=G0.H,B=G0.B,Z=G0.Z,HZ=G0.HZ,g0=gelaende(b),L=lichtVon(b),c=null,g=null,J=[],i=0,wet=(b.wasser||b.strasse)&&!b.ort;
 J.push(function(){c=leinwand(W,H);g=c.getContext('2d');g.imageSmoothingEnabled=false},function(){A.boden(g,b,wuerfel(b.seed,12))});
 if(wet)for(var y=0;y<Z;y+=3)(function(y){J.push(function(){var T=new Uint32Array(B*3),ohne={};for(var k in b)ohne[k]=b[k];ohne.wasser=0;ohne.strasse=0;if(y>=HZ)for(var j=0;j<3;j++)for(var x=0;x<B;x++){var q=boden(b,g0,x,y+j);if(q!==boden(ohne,g0,x,y+j))T[j*B+x]=q}
   var h=leinwand(B,3);h.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(T.buffer),B,3),0,0);g.drawImage(h,0,0,B,3,0,y*2,W,6)})})(y);
 J.push(function(){if(A.rand)A.rand(g,b,wuerfel(b.seed,13))});dinge(b).slice().sort(function(a,c){return a.y-c.y}).forEach(function(o){J.push(function(){if(o.male)o.male(g)})});
 J.push(function(){licht(g,L);M.bild=c});
 var M={punkte:null,bild:null,fertig:false,laengster:0,anteil:function(){return i/J.length},plan:function(){return null},schritt:function(ms){var t0=jetzt(),t=t0,u;while(i<J.length){J[i++]();u=jetzt();if(u-t>M.laengster)M.laengster=u-t;t=u;if(t-t0>=(ms==null?3:ms))break}return M.fertig=i>=J.length}};return M}
// Abstand zum Weg und Tiefe im Fluss, alle 8 gerechneten Punkte, dazwischen gerade verbunden
function netz(W,B,Z){var n=(B>>3)+2,T=[],i,j;for(j=0;j<(Z>>3)+2;j++)for(i=0;i<n;i++)T.push(W.rand(i*16,j*16)/2,W.nass(i*16,j*16)/2);return function(x,y){var i=x>>3,j=y>>3,u=(x&7)/8,v=(y&7)/8,o=(j*n+i)*2,q=o+2*n;function m(k){return(T[o+k]*(1-u)+T[o+2+k]*u)*(1-v)+(T[q+k]*(1-u)+T[q+2+k]*u)*v}return[m(0),m(1)]}}
function mitHZ(b,h){var o={};for(var k in b)o[k]=b[k];o.HZ=h;return o}
function licht(g,L){var W=g.canvas.width,H=g.canvas.height;if(L[0]===1&&L[2]===1)return;function k(v){return Math.min(255,Math.round(v*255))}g.save();g.globalCompositeOperation='multiply';g.fillStyle='rgb('+k(L[0])+','+k(L[1])+','+k(L[2])+')';g.fillRect(0,0,W,H);g.restore()}
function jetzt(){return root.performance?root.performance.now():Date.now()}
function leinwand(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
function punkte(b){var M=maler(b,true);while(!M.schritt(1e9));return M.punkte}
var BILD=[];function male(b){var k=JSON.stringify(b),i;for(i=0;i<BILD.length;i++)if(BILD[i][0]===k)return BILD[i][1];var M=maler(b);while(!M.schritt(1e9));BILD.unshift([k,M.bild]);BILD.length=Math.min(2,BILD.length);return M.bild}

// ── Im Kampf: steht jemand hinter einem Hindernis, dieses halb durchsichtig darüber. MG.drawSprite=zeichner(b); figuren sonst aus dem laufenden Kampf ──
function zeichner(b){if(fremd(b))return zeichnerFremd(b);var KA=(karte(b)||lauf(b))&&root.AT3KAMPFKARTE.zeichner,neu=KA&&KA(b);var S=hindernisse(b),L=lichtVon(b),C=[];
 return function(ctx,o,figuren){var fertig=neu&&neu(ctx,o,figuren);if(fertig!=null&&neu)return fertig;var e=S[o.sid];if(!e||o.type!=='sprite')return false;var m=masse(e.bild),ax=e.v>=6?m[0]-m[2]:m[2],x=e.x-ax*2,y=e.y-m[3]*2,w=m[0]*2,h=m[1]*2,A=figuren||root.MG&&root.MG.s&&root.MG.s.battle&&root.MG.s.battle.actors||[];
  if(!A.some(function(a){var hoch=a.dog||a.bear||a.stier||a.katze?26:14;return a.y<e.y&&a.x>x-hoch&&a.x<x+w+hoch&&a.y>y+8}))return false;
  if(!C[o.sid]){var s=ding(e.bild,e.v,b.schnee),T=s.T,c=C[o.sid]=leinwand(s.w,s.h),q,i,j;for(j=0;j<s.h;j++)for(i=0;i<s.w;i++){q=j*s.w+i;T[q]=T[q]>>>24>=254?belichte(T[q],x/2+i,y/2+j,L):0}c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(T.buffer),s.w,s.h),0,0)}
  ctx.save();ctx.globalAlpha*=.5;ctx.imageSmoothingEnabled=false;ctx.drawImage(C[o.sid],x,y,w,h);ctx.restore();return true}}

function zeichnerFremd(b){var D=dinge(b).filter(function(o){return o.hp>0&&o.r}),L=lichtVon(b),C=[];       // je Hindernis einmal ein Ausschnitt 300 × 300 um den Fuß
 return function(ctx,o,figuren){var e=D[o.sid];if(!e||!e.male||o.type!=='sprite')return false;var A=figuren||root.MG&&root.MG.s&&root.MG.s.battle&&root.MG.s.battle.actors||[],x=e.x-150,y=e.y-250;
  if(!C[o.sid]){var c=C[o.sid]=leinwand(300,300),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.save();g.translate(-x,-y);e.male(g);g.restore();var d=g.getImageData(0,0,300,300),T=new Uint32Array(d.data.buffer),i,q,x0=300,x1=0,y0=300;
   for(i=0;i<T.length;i++)if(T[i]>>>24>200){q=i%300;if(q<x0)x0=q;if(q>x1)x1=q;q=i/300|0;if(q<y0)y0=q;var u=T[i];T[i]=(0xff000000|(Math.min(255,(u>>>16&255)*L[2])<<16)|(Math.min(255,(u>>>8&255)*L[1])<<8)|Math.min(255,(u&255)*L[0]))>>>0}else T[i]=0;g.putImageData(d,0,0);c.k=[x+x0,x+x1,y+y0]}
  var k=C[o.sid].k;if(!A.some(function(a){return a.y<e.y&&a.x>k[0]-14&&a.x<k[1]+14&&a.y>k[2]+8}))return false;ctx.save();ctx.globalAlpha*=.5;ctx.drawImage(C[o.sid],x,y);ctx.restore();return true}}

// ── Laden: fehlende Zeichner nachholen (im Kampffenster fehlt nur welt-natur.js) ──
// b dazu: auch die Kampfkarte dieses Schauplatzes (kampfkarte.js, kampfkarte/<id>.js)
function lade(b){function hol(f){return new Promise(function(ja,nein){var s=document.createElement('script');s.src=basis+f+'?v=84b1fbbc';s.onload=ja;s.onerror=function(){nein(new Error(f))};document.head.appendChild(s)})}
 var p=Promise.resolve();if(!root.WeltNatur)p=p.then(function(){return hol('welt-natur.js')});if(!root.DebtArt)p=p.then(function(){root.MG=root.MG||{};if(!root.Debt)root.Debt={ART:2,rng32:function(s){return wuerfel(s,0)}};return hol('outside-art.js')});
 if(!KFAUS){if(!root.AT3KAMPFKARTE)p=p.then(function(){return hol('at3/kampfkarte.js').catch(function(){})});if(b)p=p.then(function(){return root.AT3KAMPFKARTE&&b.g>1&&b.k!==0&&root.AT3KAMPFKARTE.lade(datei(b))});
 if(b&&b.betrieb&&b.g>1){if(!root.AT3BETRIEBPLATZ)p=p.then(function(){return hol('at3/betriebplatz.js').catch(function(){})});p=p.then(function(){return root.AT3BETRIEBPLATZ&&root.AT3BETRIEBPLATZ.ladeBild(b)})}}return p}
var basis=(root.document&&root.document.currentScript&&root.document.currentScript.src||'').replace(/at3\/[^/]*$/,'')||'../';
// Für Tests und Werkzeuge ohne Browser: dieselben Zeichner aus den Dateien
function laborZeichner(lies,vm){var w={MG:{},Debt:{ART:2,rng32:function(s){return wuerfel(s,0)}}},c=vm.createContext({window:w,console:console,Math:Math});vm.runInContext(lies('welt-natur.js'),c);vm.runInContext(lies('outside-art.js'),c);return{WN:w.WeltNatur,A:w.DebtArt}}

// Boden in Feldpunkten malen, egal welche Machart (Maler von hier, kampfkarte.js oder wegplatz.js)
function grund(c,M,b){if(M.zeichne)return M.zeichne(c);if(M.bild){var m=groesse(b);c.drawImage(M.bild,0,0,m.W,m.H)}}
// Schauplatz in den Kampf hängen: Hintergrund, halb durchsichtige Bäume, Vordergrund und bewegte Teile. MG = Spielkern, M = maler(b)
function imKampf(MG,M,b){var m=groesse(b),alt=MG.battleOverlay;MG.missionBackdrop=function(c){c.save();c.scale(1040/m.W,720/m.H);grund(c,M,b);c.restore()};MG.drawSprite=zeichner(b);
 // Hohe Kleinigkeiten (KF20) stehen nur für die Dauer des Zeichnens in der Hindernisliste, damit 1.0 sie nach der Tiefe einsortiert; der Kampf rechnet nie mit ihnen
 if(M.davor){var z=MG.drawSprite,un=MG.battleUnderlay,echt=null,wo=null,weg=function(){if(wo)wo.obstacles=echt;wo=echt=null};
  MG.drawSprite=function(c,o){return o.male&&o.sid==null&&o.r===0?o.male(c):z.apply(this,arguments)};
  MG.battleUnderlay=function(c,k){weg();var r=un&&un.apply(this,arguments),L=k&&k.obstacles?M.davor(k.actors):[];if(L.length){wo=k;echt=k.obstacles;k.obstacles=echt.concat(L)}return r}}
 if(M.vorn)MG.battleOverlay=function(c){if(weg)weg();M.vorn(c);return alt&&alt.apply(this,arguments)}}
var FP={AUS:AUS,imKampf:imKampf,W:1040,H:720,GROSS:GROSS,groesse:groesse,grund:grund,wegY:function(b,x){return 2*wegY(b,x/2)},nass:function(b,x,y){var n=2*naesse(b,x/2,y/2),W=lauf(b);return W&&W.fluss?Math.max(n,W.nass(x,y)):n},mitWeg:mitWeg,ueberfall:ueberfall,lauf:lauf,fest:fest,ding:ding,wegfarben:function(b){return G[b.biom]},lichtVon:lichtVon,karte:karte,basis:function(){return basis},BIOME:BIOME,ORTE:ORTE,MASS:MASS,zeit:zeit,lesen:lesen,ort:ort,hindernisse:hindernisse,start:start,schieb:schieb,plan:plan,pflanzen:pflanzen,maler:maler,male:male,punkte:punkte,zeichner:zeichner,lade:lade,name:name,datei:datei,bereit:bereit,werkstatt:werkstatt,laborZeichner:laborZeichner};
root.AT3FANGPLATZ=FP;if(typeof module!=='undefined'&&module.exports)module.exports=FP;
})(typeof self!=='undefined'?self:typeof globalThis!=='undefined'?globalThis:this);
