// WAS DIE DATEI TUT: Spielfeld 4.0 (SPIELFELD_FAHRPLAN.md, Schritt SF5): die eigenen Gladiatoren laufen natürlich über das Spielfeld (self.L4LEUTE, Hauptkern).
// · Wer: die Gladiatoren aus gladiatoren.js (Übersicht AT3SPIEL.glad.per: Name, hp, ruht, Alter, Talent, Datenstand gv, Ausrüstung rue).
// · Aussehen: Bildstreifen mit der echten 1.0-Figur samt Ausrüstung aus dem Kampfkern (kampfkern.js KK.ludusbild: gehen 8, stehen, sitzen, umschauen 2, trainieren 4,
//   je 2 Richtungen), je Gladiator ein Bild als ImageBitmap, neu nur bei geändertem Datenstand oder geänderter Ausrüstung; volle Daten nur auf Nachfrage (glaDaten person).
//   Bis das Bild da ist, steht ein einfaches Ersatzbild (AT3-Regel 20). Gefragt wird nur, solange das Feld sichtbar ist (L4.laeuft).
// · Was: Tagesplan aus plan.js (L4PLAN.alle, nur bei neuem Abschnitt von 45 Spielminuten): drinnen (schlafen, Medicus, Trainingskeller) = zur Tür gehen und verschwinden,
//   sonst Platz (Bank, Olivenbaum, Schmied zuschauen, Sparren als Paar, Reden als Paar) oder schlendern von Wegknoten zu Wegknoten.
// · Wie: Wege über das Wegnetz (L4.weg), Ecken abgerundet, unnötige erste/letzte Knoten weggelassen, wenn die Abkürzung frei ist; jede Figur hat ihre eigene Spur im Weg
//   und schlingert leicht (Welle aus Kennung und Weg), weicht Entgegenkommenden und Stehenden seitlich aus; Gangart, Tempo, Wippen und Pausen (stehen, umschauen, staunen)
//   aus gang.js (BW0). Tempo wie die 1.0-Figuren (nur Darstellung), die Spielzeit läuft wie in AT3. Paare beim Reden: englische Sprüche mit schwarzem Humor in Sprechblasen
//   (L4BLASE aus sprechblase.js, SPR3c; ohne sie vorgezeichnete Blasen als L4.leben 'oben', 4 Bilder je Sekunde).
//   SF5 Nachtrag Gespräche (14.12.2026): 150 Gespräche aus gespraeche.js, je nach Lage (Sparren, Bank, Olivenbaum, Schmied, verletzt, nachts) aus plan.js, 6 Blasen.
// · Antippen: Namenskarte mit Name, Zustand und dem, was er gerade tut.
// · Kosten (Regel 5, 13): je Bild je Figur ein drawImage aus dem Streifen, Lage auf ganze Punkte; Rechnen nur Zahlen, keine Objekte je Bild (Wege nur bei neuem Ziel).
//   Eigene Schleife nur, solange das Feld läuft; versteckte Seite = Stillstand, danach springen alle an ihr Ziel.
// UG0 (UNTERGRUND_FAHRPLAN.md): Speicher für 100 Gladiatoren. Grundstreifen nur noch 12 Spalten und auf den bemalten Kasten zugeschnitten; Sparren ist ein eigener Streifen und
//   nur geladen, solange jemand sparrt. Reicht GR.grund nicht für alle in voller Größe, behalten die zur Bildmitte nächsten (sichtbare zuerst) die volle, die übrigen die halbe
//   Größe (b.k = 2); verkleinert wird hier (ein drawImage), vergrößert zeichnet der Kampfkern neu. Das Bildobjekt b eines Gladiators bleibt dasselbe, nur sein Inhalt wechselt.
//   Für das Trainingsgelände: L4LEUTE.uebung(id, uebung, dir) → Übungsstreifen {bild, cw, ch, ax, ay, k, n, treffer, dauer} oder null, solange er lädt oder GR.uebung erreicht ist
//   (bei jedem Takt fragen, wer 20 s nicht fragt, wird freigegeben); uebungFrei(id); nahe([ids]) = wer unten der Bildmitte am nächsten ist (etwa 2× je Sekunde melden, oben steht
//   die eigene Schleife dann still); male(g, b, col, row, x, y) zeichnet jeden Streifen im richtigen Maßstab; speicher(). Notausschalter ?ug0=0 (oder ?ug=0): Streifen wie vorher.
// UG7: L4LEUTE.glocke = die Drillglocke im Trainingsgelände (geläutet wird in unten/keller-tafel.js): laeuten() ruft alle mit Gesundheit ab 50 in den Trainingskeller, für einen Abschnitt
//   (45 Spielminuten, mindestens 90 echte Sekunden, sonst käme bei normalem Tempo kaum jemand an), aus() schickt sie zurück; nr() = laufende Nummer des Rufs oder 0, slot() = Abschnitt des Läutens,
//   ruft(z) = gilt der Ruf für diesen Zustand. Nur Anzeige: plan.js und das Lernen im Weltkern bleiben unverändert, nichts wird gespeichert.
// Notausschalter ?sf5=0. Für Werkzeuge: L4LEUTE.probe({n, seed, hp(i), g(g, i) ändert die Figur}) (würfelt n 1.0-Gladiatoren im Kampfkern, Uhr aus der Echtzeit oder L4LEUTE.uhr(fn)), L4LEUTE.liste(), L4LEUTE.mess.
// UG8: L4LEUTE.andrang = wie viele Gladiatoren höchstens gleichzeitig zu sehen sind (oben und im Trainingsgelände je für sich): STUFEN[0], und wenn das Bild länger ruckelt, stufenweise weniger;
//   nach längerer Ruhe vorsichtig wieder mehr. Wer zu viel ist, wird nur nicht gezeichnet: Tagesplan, Training und Bericht laufen für alle weiter. Oben verschwinden zuerst die fernsten,
//   Paare bleiben zusammen. Notausschalter ?ug8=0 (oder ?ug=0): alle zu sehen.
(function(root){
'use strict';
var L4=root.L4,D=root.document;if(!L4||!D)return;
var SUCHE=root.location&&root.location.search||'';if(/[?&]sf5=0\b/.test(SUCHE))return;
var VOR=root.L4PLAN&&root.L4PLAN.PLAETZE.bankVor||14,MASS=L4.MASS,TEMPO=46,SCHRITT=4.2,BW=36,BH=96,SITZ=17,LB={CW:68,CH:92,AX:34,AY:86};
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var jetzt=function(){return root.performance.now()};
var UG0=!/[?&](ug|ug0)=0\b/.test(SUCHE),SPR3C=!/[?&]spr(3c)?=0(?![0-9])/.test(SUCHE),MB=1048576,GR={ganz:45*MB,grund:(/[?&]fs(46)?=0(?![0-9])/.test(SUCHE)?31:27)*MB/* FS46: die Übungsstreifen haben mehr Bilder */,uebung:44,frei:8,ruhe:20000};
var HIER={schlafen:'is asleep. Allegedly.',medicus:'is with the Medicus. Pray for the Medicus.',keller:'is training in the cellar.',sparren:'is sparring in the yard.',
 schmied:'is watching the smith. Taking notes on what not to touch.',sitzen:'is sitting on a bench, saving his strength for something.',olive:'is loitering under the olive tree.',
 reden:'is chatting. Morale is a rumour.',schlendern:'is strolling about, as if he had somewhere to be.',malen:'is at his easel by the market. Do not look at it yet.'};
var HIN={schlafen:'is heading to bed.',medicus:'is on his way to the Medicus.',keller:'is heading down to the cellar.',sparren:'is off to spar.',schmied:'is going to watch the smith.',
 sitzen:'is looking for a bench.',olive:'is drifting towards the olive tree.',reden:'is off to gossip.',malen:'is off to the market with a brush. Unarmed, technically.',schlendern:'is strolling about, as if he had somewhere to be.'};
// Gespräche: aus gespraeche.js (self.L4GESPRAECHE, 150 Stück, Auswahl nach Lage über das Feld wo aus plan.js), sonst diese alten 22 als Rückfall
// (eigene Texte, schwarzer Humor wie village-life.js in 1.0, englisch)
var SPRUCH=[['The Medicus says I’ll live.','He told the last three that too.'],['Who gets your bunk if you die?','Already sold it. Twice.'],
 ['The sign says “Rooms available”.','Always. Wonder why.'],['I’m saving up to buy my freedom.','On no wages? Bold strategy.'],
 ['They gave me a wooden sword.','Lucky. I got the splinters.'],['The gravedigger smiled at me.','He measures us while we sleep.'],
 ['Does the crowd love us?','They love the blood. We’re the packaging.'],['My shield has a hole in it.','Call it ventilation.'],
 ['Tomorrow I fight for glory!','Tomorrow you fight for the rent.'],['The armoury got a new lock.','For the swords. We don’t rate a lock.'],
 ['I named my sword.','Name your grave. It’ll last longer.'],['The new one cried all night.','He’ll stop. One way or another.'],
 ['Where did Marcus go?','Hall of the Dead. Quiet neighbours.'],['I have a plan to escape.','The gate’s open. It’s the world that bites.'],
 ['Days without deaths: zero.','They should buy a bigger board.'],['Training makes us stronger.','Training makes us sore. Fighting makes us dead.'],
 ['The chicken woman winked at me.','She winks at anything with a pulse.'],['Stew again.','Don’t ask what it was. Or who.'],
 ['I feel lucky today.','Feelings don’t block swords.'],['My last owner said I had promise.','And then he sold you. Cheap.'],
 ['Is it true the lion is fed on Fridays?','Only if someone volunteers.'],['I prayed to every god last night.','And? Any of them got a shield?']];

// ── Zustand ──
var probeAlt=null,F=new Map(),FA=[],SA=[],SEEDV=0,tReden=0,stempel=0,liste=[],quelleAlt=null,slotAlt=-1,tPlan=-1,tLetzt=0,raf=0,uhrT=0,bereit=false,probeQ=null,uhrFn=null,laedt=false,KAp=null,netzK=null;
var cache=new Map();      // id → {key, b}
var M={update:0,figuren:0,n:0,bilder:0,anfragen:0,ms:0,fehler:''};
var ERSATZ=null;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var streu=function(a,b,c){return root.L4PLAN?root.L4PLAN.streu(a,b,c):((a*73856093)^(b*19349663)^(c*83492791))>>>0};
function frei(x,y){return L4.gehkarte.wert(x,y)!==2}
function linieFrei(ax,ay,bx,by){var d=Math.hypot(bx-ax,by-ay),n=Math.max(1,Math.ceil(d/2.5));for(var i=0;i<=n;i++)if(!frei(ax+(bx-ax)*i/n,ay+(by-ay)*i/n))return false;return true}

// Ersatzbild: schlichte Gestalt in Tunika, bis der Kampfkern das echte Bild schickt
function ersatz(){var c=L4._leinwand(16,50),g=c.getContext('2d'),R=function(x,y,w,h,f){g.fillStyle=f;g.fillRect(x,y,w,h)};
 R(4,46,8,3,'rgba(0,0,0,.25)');R(5,30,2,16,'#7a5a3a');R(9,30,2,16,'#7a5a3a');R(4,14,8,17,'#6f8a86');R(4,28,8,3,'#4f625f');R(2,15,2,11,'#a07850');R(12,15,2,11,'#a07850');
 R(5,4,6,9,'#b58a5e');R(5,3,6,3,'#4a3424');R(6,8,1,1,'#2a1a10');R(9,8,1,1,'#2a1a10');return c}

// ── Figur anlegen ──
function neueFigur(id,e){var f={id:id,name:e.name||('Gladiator '+id),z:e.z,x:0,y:0,fy:0,dir:0,mode:'neu',sicht:false,px:null,py:null,cum:null,L:0,d:0,j:0,abschnitt:0,
  lane:((streu(id,5,9)%15)-7),welle:(streu(id,6,9)%628)/100,seite:0,seitZiel:0,schritt:0,pauseBis:0,pauseArt:0,col:8,row:0,lift:0,bob:0,b:null,l:null,planKey:'',n:0,ort:null,tx:0,ty:0,ga:0};
 f.fig={id:'sf5-'+id,x:0,y:0,fy:0,bw:BW,bh:BH,
  male:function(g){if(f.mal&&f.mal(g))return;var b=f.b,x=f.fig.x,y=f.fig.fy-f.lift+f.bob,c=f.col;
   if(b&&c>=b.n){var u=UE.get(f.id);if(u&&u.b&&u.u==='sparren'){b=u.b;c-=12}else c=8}      // UG0: Sparren hat einen eigenen Streifen
   if(b&&b.bild)malen(g,b,c,f.row,x,y);else g.drawImage(ERSATZ,x-8,y-49)},
  tippen:function(){karte(f)}};
 if(SPR3C)Object.defineProperty(f.fig,'kopf',{get:function(){return scheitel(f)+(f.lift||0)-(f.bob||0)}});      // Kopfhöhe über fig.fy, für die Sprechblase
 return f}
// SPR3c: Scheitel über dem Fuß, einmal je Bildstreifen und Haltung (stehen, sitzen, sparren) aus dem Bild gelesen: Die Gladiatoren sind 140 bis 215 cm groß, L4.MASS träfe nur den mittleren
var SM=null;function scheitel(f){var b=f.b,c=f.col,h=c===9?9:c>11?12:8,u=h===12&&UE.get(f.id);if(b&&c>=b.n)if(u&&u.b&&u.u==='sparren'){b=u.b;c=0}else c=h=8;else c=h;if(!b||!b.bild)return 47;
 if(b.smBild!==b.bild){b.smBild=b.bild;b.sm={}}if(b.sm[h])return b.sm[h];var y=0,x,n,k=b.k||1,w=Math.max(3,Math.round(7/k)),r=0;
 try{if(!SM)SM=L4._leinwand(LB.CW,LB.CH);SM.width=w*2;SM.height=b.ch;var g=SM.getContext('2d',{willReadFrequently:true});g.drawImage(b.bild,c*b.cw+Math.round(b.ax)-w,0,w*2,b.ch,0,0,w*2,b.ch);var d=g.getImageData(0,0,w*2,b.ch).data;
  for(;y<b.ch&&!r;y++){for(n=0,x=0;x<w*2;x++)if(d[(y*w*2+x)*4+3]>120)n++;if(n>=3)r=(b.ay-y)*k}}catch(e){}
 return b.sm[h]=r>24&&r<72?Math.round(r):MASS}
// FS46: ein Schlag je zwei Sekunden, Bild für Bild wie im Kampffenster (Streifen 'sparren' aus natur/buehne.js). Der andere blockt, taucht ab oder steckt ein, beide lesen dieselbe Uhr
function sparr46(b,q,an,runde){var D=b.dauer,z=(q-.4)*1000,i,h=0;if(z<0)return 0;if(an){for(i=0;i<D.length;i++){z-=D[i];if(z<0)return i}return 0}
 for(i=0;i<b.treffer;i++)h+=D[i];z-=h;if(z<0||z>420)return 0;return b.mehr[['block','getroffen','block','duck'][runde&3]][z<110?0:1]}
function malen(g,b,c,r,x,y){var k=b.k||1;g.drawImage(b.bild,c*b.cw,r*b.ch,b.cw,b.ch,x-b.ax*k,y-b.ay*k,b.cw*k,b.ch*k)}
// Ein- und Ausblenden ohne L4.figur/L4.entferne (die malen das ganze Feld neu): die Figur bleibt angemeldet und wird nur weit außerhalb geparkt, dort zeichnet der Kern nichts
function zeigen(f,an){if(!f.an){f.an=true;f.fig.x=f.fig.y=f.fig.fy=-9999;L4.figur(f.fig)}f.will=an;an=an&&!f.zuviel;if(an===f.sicht)return;f.sicht=an;
 if(an){f.fig.x=Math.round(f.x);f.fig.y=f.fig.fy=Math.round(f.fy)-(f.vor|0)}else{f.fig.x=f.fig.y=f.fig.fy=-9999}}

// ── Wege ──
function glatt(P){var n=P.length,i;
 if(n>=3&&linieFrei(P[0].x,P[0].y,P[2].x,P[2].y))P.splice(1,1);n=P.length;      // nicht erst zum nächsten Knoten zurück, wenn die Abkürzung frei ist
 if(n>=3&&linieFrei(P[n-3].x,P[n-3].y,P[n-1].x,P[n-1].y))P.splice(n-2,1);n=P.length;
 if(n<3)return P;var o=[P[0]];
 for(i=1;i<n-1;i++){var a=P[i-1],b=P[i],c=P[i+1],la=Math.hypot(b.x-a.x,b.y-a.y)||1,lc=Math.hypot(c.x-b.x,c.y-b.y)||1,r=Math.min(14,la*.4,lc*.4);
  var p1={x:b.x-(b.x-a.x)/la*r,y:b.y-(b.y-a.y)/la*r},p2={x:b.x+(c.x-b.x)/lc*r,y:b.y+(c.y-b.y)/lc*r};if(linieFrei(p1.x,p1.y,p2.x,p2.y)){o.push(p1);o.push(p2)}else o.push(b)}      // Ecke nur abrunden, wo frei
 o.push(P[n-1]);return o}
// nächster Wegknoten, zu dem der gerade Weg frei ist (L4.weg nimmt den nächsten überhaupt, der kann hinter einer Bank liegen)
function knotenFrei(x,y){var K=L4.netz().knoten,best=null,bd=1e18;for(var i=0;i<K.length;i++){var k=K[i],d=(k.x-x)*(k.x-x)+(k.y-y)*(k.y-y);if(d<bd&&linieFrei(k.x,k.y,x,y)){bd=d;best=k}}return best}
function route(f,tx,ty){var a={x:f.x,y:f.fy},b={x:tx,y:ty},P;
 if(Math.hypot(tx-a.x,ty-a.y)<140&&linieFrei(a.x,a.y,tx,ty))P=[a,b];
 else{var ka=knotenFrei(a.x,a.y),kb=knotenFrei(tx,ty),m=ka&&kb?L4.weg({x:ka.x,y:ka.y},{x:kb.x,y:kb.y}):null;P=m?[a].concat(m,[b]):L4.weg(a,b)||[a,b]}
 P=glatt(P);
 var px=[],py=[],cum=[0];for(var i=0;i<P.length;i++){if(i&&Math.abs(P[i].x-px[px.length-1])+Math.abs(P[i].y-py[py.length-1])<.5)continue;px.push(P[i].x);py.push(P[i].y);
  if(px.length>1)cum.push(cum[cum.length-1]+Math.hypot(px[px.length-1]-px[px.length-2],py[py.length-1]-py[py.length-2]))}
 f.px=px;f.py=py;f.cum=cum;f.L=cum[cum.length-1];f.d=0;f.j=0;f.tx=tx;f.ty=ty;f.mode=f.L<1?'da':'weg';f.vor=0;f.lift=0;f.fig.bh=BH}
function knotenZiel(f,seed){if(!netzK){netzK=L4.netz().knoten.filter(function(k){return k.y<1250&&k.y>130&&k.x>70&&k.x<1530&&frei(k.x,k.y)})}
 if(!netzK.length)return{x:f.x,y:f.fy};var k=netzK[streu(seed,f.id,1000+(f.n++))%netzK.length];return{x:k.x,y:k.y}}

// ── Plan anwenden ──
function zielVon(f,l,seed){if(l.drinnen){var o=L4.ortVon(l.ziel);return o?{x:o.tuer.x,y:o.tuer.y,ort:l.ziel}:{x:f.x,y:f.fy,ort:l.ziel}}
 if(l.platz)return{x:l.platz[0],y:l.platz[1]};return knotenZiel(f,seed)}
function ziehe(f,l,seed,sofort){f.l=l;f.ga=l.ga|0;var z=zielVon(f,l,seed);
 if(sofort||f.mode==='neu'){f.x=z.x;f.fy=z.y;f.mode=l.drinnen?'drinnen':'da';f.ort=z.ort||null;f.tx=z.x;f.ty=z.y;zeigen(f,!l.drinnen);ausrichten(f);if(l.tat==='schlendern'&&!l.drinnen)ankommen(f);return}
 if(f.mode==='drinnen'){if(l.drinnen&&z.ort===f.ort)return;var o=L4.ortVon(f.ort);if(o){f.x=o.tuer.x;f.fy=o.tuer.y}f.ort=null;f.zuviel=(M.n|0)>=AND.max();zeigen(f,true)}
 route(f,z.x,z.y);f.ort=z.ort||null;if(f.mode==='da')ankommen(f)}
// Sitzen: Fußpunkt bankVor vor der Bank (dort ist frei), gezeichnet und sortiert knapp vor ihrer Fußlinie, die Hüfte auf der Sitzfläche (SITZ über dem Boden)
function ausrichten(f){var l=f.l;if(!l)return;f.row=l.seite==null?f.row:l.seite;var s=l.tat==='sitzen'&&f.mode==='da';f.vor=s?VOR-3:0;f.lift=s?Math.max(0,SITZ+3-(f.b?f.b.sitz||10:10)):0;f.fig.bh=BH+f.lift}
function ankommen(f){f.x=f.tx;f.fy=f.ty;f.lift=0;f.vor=0;f.fig.bh=BH;f.bob=0;var l=f.l;
 if(l&&l.drinnen){f.mode='drinnen';zeigen(f,false);return}
 if(l&&l.tat==='schlendern'){var p=root.AT3GANG?root.AT3GANG.pauseWahl(SEED(),f.id,5000+f.n,l.gm|0,2):{pz:1,dauer:40};f.pauseArt=p.pz||1;f.pauseBis=uhrT+Math.min(4,Math.max(1,(p.dauer||40)/20));
  var z=knotenZiel(f,SEED());route(f,z.x,z.y);return}
 f.mode='da';ausrichten(f)}
function SEED(){return SEEDV}

// ── Quelle: Spiel (AT3SPIEL.glad) oder Probe ──
function quelle(){if(probeQ)return{seed:probeQ.seed,per:probeQ.per,uhr:uhrFn?uhrFn():Math.floor(jetzt()/1000*20*1440/12000)};
 var S=root.AT3SPIEL,G=S&&S.glad;if(!G||!G.per)return null;var tk=S.tick!=null?S.tick:(G.heute|0)*12000;
 return{seed:G.wseed|0,per:G.per,uhr:uhrFn?uhrFn():root.L4PLAN?root.L4PLAN.uhrVonTick(tk):0}}
function schluessel(e){return (e.gv|0)+'|'+JSON.stringify(e.rue||null)}
// MV5 (MARKT_FAHRPLAN.md): Wer einen Karren zieht oder vor dem Tor zu sehen ist, steht nicht auch noch im Hof
// TD4 (TASCHENDIEB_FAHRPLAN.md): Wer als Taschendieb herumläuft, ist hier nicht noch einmal zu sehen; wer entlassen wurde, geht von dort weiter, wo er zuletzt stand
var karrAlt=0;function KARR(e,n){var P=root.L4KARREN,T=root.L4DIEBE;return !!T&&T.zeigt(n)||!!P&&(!!e.fuhre||P.hat(n))}
function abgleichen(q){var neu=false,da={},id;
 for(id in q.per){var e=q.per[id],n=+id;if(KARR(e,n))continue;da[n]=1;var f=F.get(n);if(!f){f=neueFigur(n,{name:e.name,z:e});F.set(n,f);neu=true;var ub=root.L4DIEBE&&root.L4DIEBE.uebergabe(n);if(ub){f.x=ub.x;f.fy=ub.y;f.mode='da';zeigen(f,true)}}else{f.z=e;f.name=e.name||f.name}
  var c=cache.get(n);if(c&&c.key===schluessel(e)){if(f.b!==c.b){f.b=c.b;ausrichten(f)}}}
 F.forEach(function(f,n){if(!da[n]){L4.entferne(f.fig.id);F.delete(n);uebungFrei(n);uebungFrei(n,1);uebungFrei(n,2);var c=cache.get(n);if(c){zu(c.b.bild);c.b.bild=null;cache.delete(n)}neu=true}});
 if(neu){liste=[];FA=[];F.forEach(function(f){liste.push({id:f.id,z:f.z});FA.push(f)})}else for(var i=0;i<liste.length;i++){var g=F.get(liste[i].id);if(g)liste[i].z=g.z}
 return neu}

// ── Bilder aus dem Kampfkern ──
function KA(){if(KAp)return KAp;if(probeQ){KAp=root.AT3Kampf?Promise.resolve(root.AT3Kampf):new Promise(function(ok,no){var s=D.createElement('script');s.src=BASIS+'../kampfanschluss.js'+(V?'?v='+V:'');
  s.onload=function(){ok(root.AT3Kampf)};s.onerror=function(){KAp=null;no(new Error('kampfanschluss.js'))};D.head.appendChild(s)})}
 else{var S=root.AT3SPIEL,A=S&&(S.anschluss||S.lf&&S.lf.anschluss);if(!A)return Promise.reject(new Error('no game'));KAp=A()}return KAp}
function frage(art,wunsch){return KA().then(function(K){var k=K.starteKern(probeQ?BASIS+'../':'',V);return k.bereit.then(function(){return new Promise(function(ok,no){var nr=++K.nr;K.warte[nr]={ok:ok,nein:no};k.w.postMessage({art:art,nr:nr,wunsch:wunsch})})})})}
function daten(ids){if(probeQ)return Promise.resolve(ids.map(function(id){return{id:id,g:probeQ.g[id]}}));var S=root.AT3SPIEL,K=S&&S.kern&&S.kern();if(!K||!K.glaDaten)return Promise.resolve([]);
 return Promise.all(ids.map(function(id){return K.glaDaten({person:id}).then(function(r){return r&&r.g?{id:id,g:r.g}:null},function(){return null})}))}
function zu(bild){if(bild&&bild.close)try{bild.close()}catch(x){}}
// Neues Bild eintragen: das Objekt b bleibt (wer es hält, sieht immer das gültige Bild), das alte Bild wird freigegeben
function eintragen(id,key,neu){var c=cache.get(id);if(c){var alt=c.b.bild;Object.assign(c.b,neu);c.key=key;if(alt!==neu.bild)zu(alt)}else{c={key:key,b:neu};cache.set(id,c)}
 var f=F.get(id);if(f){f.b=c.b;ausrichten(f)}}
// Reihenfolge nach Nähe zur Bildmitte (unten: wie von nahe() gemeldet), dann so viele in voller Größe, wie in GR.grund passen, wenn alle übrigen die halbe bekommen
var NAH=null,REIHE=[];
function stufen(){var i,f,c=L4.kamera?L4.kamera():{x:0,y:0},unten=NAH&&jetzt()-NAH.t<4000?NAH.ix:null,n=0,s=0;REIHE.length=0;
 F.forEach(function(f,id){var d;if(unten)d=unten[id]==null?1e6+id:unten[id];else d=f.sicht?Math.hypot(f.x-c.x,f.fy-c.y):1e6+id;
  if(f.b&&f.b.bild&&f.b.k===1)d=unten?d-3:d*.85;f.rang=d;REIHE.push(f);if(f.b&&f.b.bytes){s+=f.b.bytes*f.b.k*f.b.k;n++}});
 REIHE.sort(function(a,b){return a.rang-b.rang});var mittel=n?s/n:330000,rest=0,summe=0;
 for(i=0;i<REIHE.length;i++){f=REIHE[i];f.gross=f.b&&f.b.bytes?f.b.bytes*f.b.k*f.b.k:mittel;rest+=f.gross/4}
 for(i=0;i<REIHE.length;i++){f=REIHE[i];rest-=f.gross/4;f.voll=summe+f.gross+rest<=GR.grund;summe+=f.voll?f.gross:f.gross/4}}
function halbieren(b){var w=b.bild.width/2,h=b.bild.height/2,c=root.OffscreenCanvas?new root.OffscreenCanvas(w,h):L4._leinwand(w,h),g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 g.drawImage(b.bild,0,0,w*2,h*2,0,0,w,h);var alt=b.bild;b.bild=c.transferToImageBitmap?c.transferToImageBitmap():c;b.cw/=2;b.ch/=2;b.ax/=2;b.ay/=2;b.k=2;b.bytes/=4;zu(alt);M.halbiert=(M.halbiert|0)+1}
function laden(q){if(laedt)return;var fehlt=[],halb=false;
 if(UG0){stufen();var i,f,e,c,z=0,hoch=[];
  for(i=REIHE.length-1;i>=0&&z<4;i--){f=REIHE[i];if(!f.voll&&f.b&&f.b.bild&&f.b.k===1&&f.b.n===12){halbieren(f.b);z++}}      // zuerst Platz schaffen
  for(i=0;i<REIHE.length;i++){f=REIHE[i];e=q.per[f.id];if(!e)continue;c=cache.get(f.id);if(!c||c.key!==schluessel(e))fehlt.push(f);else if(f.voll&&f.b&&f.b.k===2)hoch.push(f)}
  if(!fehlt.length)fehlt=z?[]:hoch;if(!fehlt.length)return;halb=!fehlt[0].voll;fehlt=fehlt.filter(function(f){return f.voll===!halb}).map(function(f){return f.id})}
 else{F.forEach(function(f,n){var e=q.per[n];if(!e)return;var c=cache.get(n);if(!c||c.key!==schluessel(e))fehlt.push(n)});if(!fehlt.length)return}
 fehlt=fehlt.slice(0,4);var keys={};fehlt.forEach(function(n){keys[n]=schluessel(q.per[n])});laedt=true;M.anfragen++;var t0=jetzt();
 daten(fehlt).then(function(gs){gs=gs.filter(Boolean);if(!gs.length)throw new Error('no data');return frage('ludusbild',UG0?{gs:gs,schmal:1,halb:halb?1:0}:{gs:gs})}).then(function(r){M.ms=Math.round(r.ms||0);
  (r.bilder||[]).forEach(function(b){if(!b)return;if(!F.has(b.id)){zu(b.bild);return}if(!b.k){b.k=1;b.bytes=b.bild.width*b.bild.height*4}eintragen(b.id,keys[b.id],b);M.bilder++});laedt=false;M.warte=Math.round(jetzt()-t0)},
  function(e){M.fehler=String(e&&e.message||e);setTimeout(function(){laedt=false},4000)})}

// ── Übungsstreifen (UG0): nur geladen, solange jemand übt ──
var UE=new Map(),ueLaeuft=false,ueUhr=0;      // id → {u, dir, key, b, t (zuletzt gefragt), holt}
function ueZahl(){var n=0;UE.forEach(function(e){if(e.u!=='sparren')n++});return n}
function ueOffen(){var n=1;UE.forEach(function(e){if(!e.b&&e.u!=='sparren')n++});return n}      // bestellt, aber noch nicht da
function uebungFrei(id,fach){if(fach)id=id+'/'+fach;var e=UE.get(id);if(!e)return;UE.delete(id);if(e.b){zu(e.b.bild);e.b.bild=null}}
// UG3c: fach 1 und 2 = zwei eigene Streifen je Gladiator (einer läuft, der nächste lädt im Voraus). Der zweite kommt nur, solange Zahl und Speicher reichen, sonst false
function uebung(id,u,dir,fach){if(!UG0||!u)return null;var pid=+id;id=fach?pid+'/'+fach:pid;dir=u==='sparren'?0:dir?1:0;var e=UE.get(id),q=probeQ?probeQ.per:root.AT3SPIEL&&root.AT3SPIEL.glad&&root.AT3SPIEL.glad.per,per=q&&q[pid],t=jetzt();if(!per)return null;
 if(!e||e.u!==u||e.dir!==dir){if(fach&&UE.has(pid+'/'+(3-fach))&&(ueZahl()-(e?1:0)>=GR.uebung-GR.frei||speicher().summe+ueOffen()*1.2/* FS46: mehr Bilder je Schlag */*MB>GR.ganz-2.5*MB)){uebungFrei(id);return false}
  if(u!=='sparren'&&(!e||e.u==='sparren')&&ueZahl()>=GR.uebung){ueRaeumen(t);if(ueZahl()>=GR.uebung)return null}
  uebungFrei(id);e={pid:pid,u:u,dir:dir,key:'',b:null,t:t,holt:0};UE.set(id,e)}
 e.t=t;if(per!==e.per){e.per=per;e.soll=schluessel(per)}if(e.key!==e.soll&&!e.holt)ueAnstoss();return e.b}
function ueAnstoss(){if(!ueLaeuft&&!ueUhr)ueUhr=setTimeout(ueHolen,0)}
function ueRaeumen(t){UE.forEach(function(e,id){if(t-e.t>GR.ruhe)uebungFrei(id)})}
function ueHolen(){ueUhr=0;if(ueLaeuft)return;ueRaeumen(jetzt());var L=[];UE.forEach(function(e,id){if(L.length<2/* FS46: kleinere Aufträge, damit ein Kampf nicht lange wartet */&&e.key!==e.soll)L.push({id:id,e:e,soll:e.soll})});if(!L.length)return;
 ueLaeuft=true;L.forEach(function(x){x.e.holt=1});
 function fertig(warte){ueLaeuft=false;L.forEach(function(x){x.e.holt=0});if(warte)ueUhr=setTimeout(ueHolen,warte);else ueAnstoss()}
 daten(L.map(function(x){return x.e.pid})).then(function(gs){var A=[];L.forEach(function(x){var g=gs.filter(function(y){return y&&y.id===x.e.pid})[0];if(g)A.push({id:x.id,g:g.g,uebung:x.e.u,dir:x.e.dir})});
  if(!A.length)throw new Error('no data');return frage('uebungsbild',{gs:A})}).then(function(r){M.ueMs=Math.round(r.ms||0);if(r.fehler)M.fehler=r.fehler;
   L.forEach(function(x){var b=(r.bilder||[]).filter(function(y){return y&&y.id===x.id})[0];if(!b){x.e.key=x.soll;return}if(UE.get(x.id)!==x.e){zu(b.bild);return}      // inzwischen freigegeben oder andere Übung
    var alt=x.e.b&&x.e.b.bild;if(x.e.b)Object.assign(x.e.b,b);else x.e.b=b;zu(alt);x.e.key=x.soll});fertig(0)},function(e){M.fehler=String(e&&e.message||e);fertig(4000)})}
function sparrer(){for(var i=0;i<FA.length;i++){var f=FA[i],e;if(f.l&&f.l.tat==='sparren'&&!f.zuviel)uebung(f.id,'sparren');else if((e=UE.get(f.id))&&e.u==='sparren')uebungFrei(f.id)}}
function speicher(){var a={grund:0,uebung:0,voll:0,halb:0,uebungen:0,n:F.size};cache.forEach(function(c){if(!c.b.bild)return;a.grund+=c.b.bytes;if(c.b.k===2)a.halb++;else a.voll++});
 UE.forEach(function(e){if(e.b){a.uebung+=e.b.bytes;a.uebungen++}});a.summe=a.grund+a.uebung;return a}
if(root.addEventListener)root.addEventListener('ludus4u:zu',function(){UE.forEach(function(e,id){if(e.u!=='sparren')uebungFrei(id)});NAH=null});

// ── Gespräche (Paare beim Reden) und Sprechblasen ──
var gespr=new Map(),BL=[];
var NBL=6;
function blasenAnlegen(){for(var i=0;i<NBL;i++)(function(i){var B={i:i,c:L4._leinwand(320,96),rect:{x:0,y:0,w:10,h:10},start:-1,ende:-1};BL.push(B);
 L4.leben({id:'sf5-blase-'+i,rect:B.rect,fps:4,ebene:'oben',male:function(g,tq){if(tq>=B.start&&tq<B.ende)g.drawImage(B.c,0,0,B.w2,B.h2,B.rect.x,B.rect.y,B.rect.w,B.rect.h)}})})(i)}
function blase(f,text,t,dauer){var B=null;if(!BL.length)blasenAnlegen();for(var i=0;i<BL.length;i++)if(BL[i].ende<=t-.6){B=BL[i];break}if(!B)return false;
 var NB=root.L4TIPPEN&&L4TIPPEN.blasen?L4TIPPEN.blasen():[];if(NB.some(function(b){var r=b.rect;return b.neu&&f.x+78>r.x&&f.x-78<r.x+r.w&&f.fy-MASS-6>r.y&&f.fy-MASS-52<r.y+r.h}))return false;      // SPR3b: nicht unter eine neue Blase, gleich noch einmal
 var g=B.c.getContext('2d'),S=2;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,B.c.width,B.c.height);g.font=(9*S)+'px "AT3 Text",monospace';
 var w=text.split(' '),zl=[''],mx=0;for(var k=0;k<w.length;k++){var v=zl[zl.length-1]?zl[zl.length-1]+' '+w[k]:w[k];if(g.measureText(v).width>140*S&&zl[zl.length-1])zl.push(w[k]);else zl[zl.length-1]=v}
 zl=zl.slice(0,3);for(k=0;k<zl.length;k++)mx=Math.max(mx,g.measureText(zl[k]).width);
 var bw=Math.ceil(mx/S)+10,bh=zl.length*10+8,W=bw*S,H=(bh+5)*S;B.w2=W;B.h2=H;
 g.fillStyle='#3a2616';g.fillRect(S,0,W-2*S,bh*S);g.fillRect(0,S,W,bh*S-2*S);g.fillStyle='#f3e2b8';g.fillRect(2*S,S,W-4*S,bh*S-2*S);g.fillRect(S,2*S,W-2*S,bh*S-4*S);
 var tx=Math.round(bw/2)*S;g.fillStyle='#3a2616';g.fillRect(tx-3*S,bh*S-S,6*S,2*S);g.fillRect(tx-2*S,bh*S+S,4*S,2*S);g.fillRect(tx-S,bh*S+3*S,2*S,2*S);g.fillStyle='#f3e2b8';g.fillRect(tx-2*S,bh*S-2*S,4*S,2*S);g.fillRect(tx-S,bh*S,2*S,2*S);
 g.fillStyle='#2a1a10';g.textBaseline='top';g.textAlign='left';for(k=0;k<zl.length;k++)g.fillText(zl[k],5*S,(4+k*10)*S);
 var x=Math.round(f.x-bw/2),y=Math.round(f.fy-MASS-12-bh);B.rect.x=Math.max(2,Math.min(L4.W-bw-2,x));B.rect.y=Math.max(2,y);B.rect.w=bw;B.rect.h=bh+5;
 // nicht über eine sichtbare Blase legen: so lange über die überschnittene schieben, bis frei (höchstens 6 Versuche, Blasen nah beieinander stapeln sich)
 for(var v=0;v<6;v++){var hit=null;for(k=0;k<BL.length;k++){var O=BL[k];if(O===B||O.ende<=t)continue;var r=O.rect;
   if(B.rect.x<r.x+r.w+2&&B.rect.x+B.rect.w+2>r.x&&B.rect.y<r.y+r.h+1&&B.rect.y+B.rect.h+1>r.y){hit=r;break}}
  if(!hit)break;B.rect.y=hit.y-B.rect.h-1}
 if(B.rect.y<2)B.rect.y=2;
 B.start=Math.ceil(t*4)/4;B.ende=B.start+Math.round(dauer*4)/4;return true}
// Wer redet: Paare mit gp/gs aus plan.js (Sparren, Reden, Nachbarn auf Bank, am Olivenbaum, beim Schmied), beide angekommen. Je Paar abwechselnd ein Gespräch
// aus dem Topf seiner Lage (wo) und eins aus 'alle'; je Topf ein Zähler für das ganze Feld, die Reihenfolge rechnet gespraeche.js aus Seed, Topf und Zähler.
// So sagen auch zwei Paare nebeneinander nie dasselbe, und keins kommt doppelt, bevor alle des Topfs dran waren. Zeilen im Wechsel, Dauer nach Länge.
var zaehl={},ALT=null;
function topfGS(){if(root.L4GESPRAECHE)return root.L4GESPRAECHE;if(!ALT){var A=SPRUCH.map(function(z){return{wo:'alle',t:'alt',z:z}});ALT={LISTE:A,topf:function(w){return w==='alle'?A.map(function(x,i){return i}):[]},
 nimm:function(seed,w,k){return A[(streu(seed,7,Math.floor(k/A.length))+k)%A.length]}}}return ALT}
function naechstes(seed,G){var GS=topfGS(),w=G.wo&&G.wo!=='alle'&&!(G.k&1)&&GS.topf(G.wo).length?G.wo:'alle',c=zaehl[w]|0;zaehl[w]=c+1;G.k++;G.pool=w;return GS.nimm(seed,w,c)}
function dauer(s){return Math.min(4.6,Math.max(2.6,1.8+s.length*.06))}
// SPR3c (SPRECHBLASEN_FAHRPLAN.md): Die Paare reden mit L4BLASE (sprechblase.js), der Zipfel hängt an der Figur, auch wenn das Paar mitten im Satz auseinandergeht. Stehzeit = Erscheinen + Lesezeit, erst dann antwortet der andere.
// War für einen Satz kein Platz (Blasen verdecken einander nie), wird er nachgeholt, nicht übersprungen: Sonst stünde die Pointe ohne ihre Vorlage da. Im Tutorial schweigen alle. Notausschalter ?spr3c=0, ?spr=0 (dann blase() oben)
var RUFE=[],SATZ={};
function sagNeu(f,s,ms){RUFE=RUFE.filter(function(h){return h.lebt});if(RUFE.length>=NBL)return null;var h=root.L4BLASE.sag('figur:'+f.fig.id,s,{ms:Math.max(ms,SATZ[s]||(SATZ[s]=root.L4BLASE.mass(s).dauer)),wo:L4,ruf:true,geduld:3000});if(h){h.wer=f;RUFE.push(h)}return h}
function redet(G){return RUFE.some(function(h){return h.lebt&&(h.wer===G.a||h.wer===G.b)})}
function imBild(f){var c=L4.kamera(),y=f.fy-MASS-c.y;return Math.abs(f.x-c.x)<c.cw/2/c.z&&Math.abs(y)<c.ch/2/c.z}
function nachholen(G,t){var o=G.offen;if(!o)return;if(o.h.da){G.offen=null;G.vers=0;return}if(t<o.t+1.5)return;if(!imBild(o.f)){o.t=t-1;return}      // außerhalb des Bilds läuft das Gespräch einfach weiter
 o.h.zu();G.offen=null;if(++G.vers>4){G.vers=0;G.g=null;G.next=t+7;return}G.g=o.g;G.z=o.z;G.next=t+.8}
function reden(t,seed){var N=SPR3C&&root.L4BLASE,T=root.L4TUT;if(N&&T&&T.still&&T.still())return;stempel++;
 for(var i=0;i<FA.length;i++){var f=FA[i],l=f.l;if(!l||!l.gp||l.gs!==0||f.mode!=='da')continue;var p=F.get(l.gp);if(!p||p.mode!=='da'||!p.l||p.l.gp!==f.id||f.zuviel||p.zuviel)continue;
  var k=l.gk+':'+(l.wo||''),G=gespr.get(k);if(!G){G={a:f,b:p,wo:l.wo||'alle',next:t+1+(streu(seed,f.id,l.slot)%30)/10,z:0,g:null,k:0,n:0,vers:0,offen:null};gespr.set(k,G)}
  G.st=stempel;if(N)nachholen(G,t);if(t<G.next||N&&redet(G))continue;      // SPR3c: erst ausreden lassen, auch wenn sich das Paar gerade erst wieder gefunden hat
  if(!G.g){G.g=naechstes(seed,G);G.z=0}var s=G.g.z[G.z],w=G.z&1?G.b:G.a,d=dauer(s),h=N?sagNeu(w,s,d*1000):null;if(N&&h){G.offen={h:h,f:w,t:t,g:G.g,z:G.z};d=h.dauer/1000+.05}
  if(N?!h:!blase(w,s,t,d)){G.next=t+.5;continue}
  G.letzt={t:t,text:s,wer:(G.z&1?G.b:G.a).id,pool:G.pool};
  if(G.z+1<G.g.z.length){G.z++;G.next=t+d+.2}else{G.n++;G.g=null;G.next=t+d+7+(streu(seed,f.id,G.n)%80)/10}}
 if(gespr.size)gespr.forEach(function(G,k){if(G.st!==stempel)gespr.delete(k)})}

// ── UG8 Andrang: wie viele sind zu sehen? ──
var AND={aus:/[?&](ug|ug8)=0\b/.test(SUCHE),STUFEN:[60,40,24,16],stufe:0,LANGSAM:20,FLOTT:26,RUHE:120,warte:120,gut:0,schlecht:0,
 max:function(){return AND.aus?1e9:AND.STUFEN[AND.stufe]},
 // je Bild gerufen (wo = 'oben' oder 'unten'): zählt Bilder in Fenstern von 4 s. Nach dem Wechsel, nach einer Lücke und beim Vorzeichnen zählt nichts
 bild:function(wo,t){if(AND.aus)return;if(wo!==AND.wo||t-AND.zuletzt>1||!(t>=AND.zuletzt)){AND.wo=wo;AND.ab=t+4;AND.n=0;AND.schlecht=0}AND.zuletzt=t;if(t<AND.ab)return;AND.n++;if(t-AND.ab>=4){var fps=AND.n/(t-AND.ab);AND.ab=t;AND.n=0;AND.urteil(fps,4)}},
 urteil:function(fps,s){AND.fps=fps;if(fps<AND.LANGSAM){AND.gut=0;if(++AND.schlecht>=2&&AND.stufe<AND.STUFEN.length-1){AND.stufe++;AND.schlecht=0;AND.warte*=2}}      // jedes Mal doppelt so lange warten, bevor wieder mehr gezeigt werden: kein Hin und Her
  else{AND.schlecht=0;AND.gut=fps>=AND.FLOTT?AND.gut+s:0;if(AND.stufe&&AND.gut>=AND.warte/2){AND.stufe--;AND.gut=0}}}};
// Oben: wer draußen ist und nicht mehr hineinpasst, wird ausgeblendet. Wer schon zu sehen ist, bleibt es zuerst; mitten im Bild taucht niemand aus dem Nichts auf
function andrang(alleNeu){var max=AND.max(),G={},A=[],n=0,i,f,c=L4.kamera?L4.kamera():{x:0,y:0,z:1,cw:1,ch:1},hw=c.cw/c.z/2+40,hh=c.ch/c.z/2+90;
 for(i=0;i<FA.length;i++)if(FA[i].will)n++;M.draussen=n;if(n<=max&&!M.zuviel)return;
 for(i=0;i<FA.length;i++){f=FA[i];if(!f.will){f.zuviel=false;continue}var l=f.l||{},k=l.paar||(l.gp?Math.min(f.id,l.gp)+'+'+Math.max(f.id,l.gp):'e'+f.id),g=G[k],d=Math.hypot(f.x-c.x,f.fy-c.y);if(!g){g=G[k]={L:[],r:1e9,bild:false};A.push(g)}g.L.push(f);g.r=Math.min(g.r,d+(f.sicht?0:1e5));if(Math.abs(f.x-c.x)<hw&&Math.abs(f.fy-c.y)<hh)g.bild=true}
 A.sort(function(a,b){return a.r-b.r||a.L[0].id-b.L[0].id});n=0;M.zuviel=0;
 A.forEach(function(g){var da=g.L.some(function(f){return f.sicht}),an=n+g.L.length<=max&&(da||alleNeu||!g.bild);if(an)n+=g.L.length;else M.zuviel+=g.L.length;g.L.forEach(function(f){f.zuviel=!an;zeigen(f,true)})})}

// ── Bewegung je Bild ──
function schritt(f,dt,t,seed){var AZ=root.L4AUSZUG;if(AZ&&AZ.fuehrt&&AZ.fuehrt(f))return;      // SL9a: Wer am Beutekarren zieht oder schiebt, bekommt Platz und Bild (f.mal) von auszug.js
 var l=f.l,G=root.AT3GANG&&root.AT3GANG.GANG[f.ga]||{tempo:100,wipp:0,schl:0};
 if(f.mode==='weg'){
  if(t<f.pauseBis){f.col=f.pauseArt===2||f.pauseArt===4?(Math.floor(t/.9+f.id)&1?10:11):8;f.bob=0;return}
  var v=TEMPO*G.tempo/100;f.d+=v*dt;f.schritt+=v*dt;
  if(f.d>=f.L){ankommen(f);if(f.mode!=='weg'){f.col=8;return}}
  var j=f.j;while(j<f.cum.length-2&&f.cum[j+1]<f.d)j++;
  if(j!==f.j){f.j=j;f.abschnitt++;if(j>0&&j<f.cum.length-2&&root.AT3GANG){var p=root.AT3GANG.pauseWahl(seed,f.id,f.abschnitt+f.n*31,l?l.gm|0:0,2);
    if(p.pz&&f.L-f.d>60&&f.d>40){f.pauseArt=p.pz;f.pauseBis=t+Math.min(4,Math.max(.8,p.dauer/40))}}}
  var sl=Math.max(.001,f.cum[j+1]-f.cum[j]),k=(f.d-f.cum[j])/sl,dx=(f.px[j+1]-f.px[j])/sl,dy=(f.py[j+1]-f.py[j])/sl,
   ein=Math.min(1,f.d/16,(f.L-f.d)/24),off=(f.lane+Math.sin(f.d/70+f.welle)*(2+G.schl*2))*Math.max(0,ein)+f.seite;
  var nx=f.px[j]+(f.px[j+1]-f.px[j])*k-dy*off,ny=f.py[j]+(f.py[j+1]-f.py[j])*k+dx*off;
  if(frei(nx,ny)){f.x=nx;f.fy=ny}else{f.x=f.px[j]+(f.px[j+1]-f.px[j])*k;f.fy=f.py[j]+(f.py[j+1]-f.py[j])*k}
  if(dx>.25)f.row=0;else if(dx<-.25)f.row=1;
  var fr=Math.floor(f.schritt/SCHRITT)&7;f.col=fr;f.bob=G.wipp&&(fr&2)?-Math.ceil(G.wipp/2):0;f.lift=0;return}
 if(f.mode!=='da'||!l)return;f.bob=0;
 if(l.tat==='sitzen'){f.col=9;return}
 if(l.tat==='sparren'){var ph0=t+(l.paar?l.paar.length:0)*.37,ph=ph0%4,an=(ph<2)===(l.seite===0),q=ph%2,u46=UE.get(f.id);if(u46&&u46.b&&u46.b.fs46){f.col=12+sparr46(u46.b,q,an,Math.floor(ph0/2));return}f.col=an?(q<.5?12:q<.8?13:q<1.1?14:q<1.4?15:12):12;return}
 var h=Math.floor(t/2.3+f.id*.61);f.col=streu(f.id,h,3)%5===0?(h&1?10:11):8;
 if(l.tat==='reden'||l.tat==='olive'||l.tat==='schmied')f.row=l.seite|0}
function ausweichen(dt){var A=SA,i;A.length=0;for(i=0;i<FA.length;i++)if(FA[i].sicht)A.push(FA[i]);
 for(i=0;i<A.length;i++){var f=A[i];if(f.mode!=='weg'){f.seite=0;continue}var j=f.j,sl=Math.max(.001,f.cum[j+1]-f.cum[j]),dx=(f.px[j+1]-f.px[j])/sl,dy=(f.py[j+1]-f.py[j])/sl,z=0;
  for(var k=0;k<A.length;k++){if(k===i)continue;var o=A[k],ox=o.x-f.x,oy=o.fy-f.fy,dd=ox*ox+oy*oy;if(dd>26*26)continue;var vor=ox*dx+oy*dy;if(vor<=0)continue;
   z=(ox*dy-oy*dx)>0?9:-9}      // der andere liegt links → nach rechts ausweichen und umgekehrt
  f.seitZiel=z;f.seite+=(z-f.seite)*Math.min(1,dt*5)}}

// ── Karte beim Antippen ──
function satz(id){var f=F.get(+id);return f?String(f.name).split(' ')[0]+' '+tun(f):''}
function tun(f){var l=f.l;if(!l)return 'is around.';if(l.tat==='schmied'&&f.z&&f.z.hilft)return f.mode==='weg'?'is on his way to the forge. Grom is waiting. Grom hates waiting.':'is helping Grom at the forge. Still has both eyebrows.';return (f.mode==='weg'?HIN:HIER)[l.tat]||'is around.'}
function karte(f){var GM=root.AT3MANN;if(GM&&GM.auf(f.id,{satz:satz})||root.AT3GM8&&root.AT3GM8.warte(function(){karte(f)}))return;var el=D.querySelector('#ludus4 .l4karte');if(!el)return;      // GM2: das Gladiatormenü (mann.js); mit ?gm=0 die alte Karte
 var z=f.z||{},hp=z.hp==null?100:z.hp,vn=String(f.name).split(' ')[0];
 el.innerHTML='<button class="l4zu" aria-label="Close">×</button><b>'+esc(f.name)+'</b><br><span class="leise">'+(z.alter?'Age '+(z.alter|0)+' · ':'')+'Health '+Math.round(hp)+'%'+(z.ruht?' · bedridden':'')+'</span>'+
  '<p>'+esc(vn)+' '+esc(tun(f))+'</p>';el.hidden=false;el.dataset.id='';M.karte=f.id;
 if(root.dispatchEvent)root.dispatchEvent(new CustomEvent('ludus4:gladiator',{detail:{id:f.id,karte:el}}))}   // UG5a: andere Schritte hängen Zeilen an (tippen.js)

// ── Schleife ──
function update(ts){var t=ts/1000,t0=jetzt(),dt=Math.min(.1,Math.max(0,t-tLetzt)),lang=t-tLetzt>5;tLetzt=t;uhrT=t;var seed=SEEDV;
 if(t-tPlan>.5||lang){var q=quelle();if(!q){M.update=0;return}seed=SEEDV=q.seed|0;tPlan=t;var kn=(root.L4KARREN?L4KARREN.stempel():0)+(root.L4DIEBE?L4DIEBE.stempel()*1e6:0),neu=q.per!==quelleAlt||kn!==karrAlt?abgleichen(q):false;quelleAlt=q.per;karrAlt=kn;var slot=Math.floor(q.uhr/45),ruf=rufNr(),AZ=root.L4AUSZUG,az=AZ?AZ.stempel():0;      // SL9 (auszug.js): Fortgezogene, Ausziehende und Heimkehrer folgen nicht dem Tagesplan
  if(neu||slot!==slotAlt||ruf!==rufAlt||az!==azAlt||lang){slotAlt=slot;rufAlt=ruf;azAlt=az;var R=root.L4PLAN.alle(seed,liste,q.uhr);if(ruf)rufen(R);if(AZ)AZ.plan(R,liste,q.uhr);
   F.forEach(function(f,n){var l=R[n];if(!l)return;var key=l.tat+'|'+(l.ziel||'')+'|'+(l.platz?l.platz.join(','):'')+'|'+(l.paar||'');
    if(key!==f.planKey||f.mode==='neu'||lang){var schlendernWeiter=!lang&&f.l&&f.l.tat==='schlendern'&&l.tat==='schlendern'&&f.mode==='weg';f.planKey=key;if(schlendernWeiter){f.l=l;return}ziehe(f,l,seed,lang||f.mode==='neu')}else{f.l.slot=l.slot;f.l.gp=l.gp;f.l.gs=l.gs;f.l.gk=l.gk;f.l.wo=l.wo;if(l.seite!=null&&l.seite!==f.l.seite){f.l.seite=l.seite;if(f.mode==='da')ausrichten(f)}}})}
  andrang(neu||lang);if(UG0)sparrer();if(L4.laeuft())laden(q)}
 if(!FA.length){M.update=0;return}
 ausweichen(dt);var n=0;for(var i=0;i<FA.length;i++){var f=FA[i];if(!f.sicht){if(f.zuviel&&f.will)schritt(f,dt,t,seed);continue}schritt(f,dt,t,seed);if(!f.sicht)continue;f.fig.x=Math.round(f.x);f.fig.y=f.fig.fy=Math.round(f.fy)-(f.vor|0);n++}
 if(t-tReden>.25){tReden=t;reden(t,seed)}var d=jetzt()-t0;M.update=M.update*.95+d*.05;M.n=n;M.je=n?M.update/n:0}
function schleife(ts){raf=0;if(!L4.laeuft||!L4.laeuft()){setTimeout(wecken,400);return}AND.bild('oben',ts/1000);try{update(ts)}catch(e){M.fehler=String(e&&e.stack||e).slice(0,400);M.fehlerZahl=(M.fehlerZahl|0)+1}raf=root.requestAnimationFrame(schleife)}
function wecken(){if(raf)return;if(!root.L4PLAN||!L4.laeuft||!L4.laeuft()){setTimeout(wecken,400);return}if(!bereit)start();raf=root.requestAnimationFrame(schleife)}
function start(){bereit=true;ERSATZ=ersatz();tLetzt=-1e9;
 if(!root.AT3GANG&&!D.getElementById('l4Gang')){var s=D.createElement('script');s.id='l4Gang';s.src=BASIS+'../gang.js'+(V?'?v='+V:'');D.head.appendChild(s)}}
setTimeout(wecken,0);

// ── Drillglocke (UG7) ──
var RUF={nr:0,an:false,uhr:0,t:0,seed:0},RUF_DAUER=45,RUF_MIN=90000,rufAlt=0,azAlt=0;
function rufNr(){if(!RUF.an)return 0;var q=quelle(),um=q?q.uhr-RUF.uhr:-1;if(!q||(q.seed|0)!==RUF.seed||um<0||um>=RUF_DAUER&&jetzt()-RUF.t>=GLOCKE.MIN)RUF.an=false;return RUF.an?RUF.nr:0}
function ruft(z){return !(z&&(z.ruht||z.hilft||z.malt||z.stiehlt||z.hp!=null&&z.hp<50))}
var GLOCKE={DAUER:RUF_DAUER,MIN:RUF_MIN,nr:rufNr,ruft:ruft,slot:function(){return Math.floor(RUF.uhr/45)},aus:function(){RUF.an=false},
 laeuten:function(){var q=quelle(),n=0,id;if(!q||rufNr())return 0;for(id in q.per)if(ruft(q.per[id]))n++;if(n){RUF.nr++;RUF.an=true;RUF.uhr=q.uhr;RUF.t=jetzt();RUF.seed=q.seed|0}return n}};
function rufen(R){for(var i=0;i<liste.length;i++){var l=R[liste[i].id];if(l&&l.tat!=='keller'&&ruft(liste[i].z))R[liste[i].id]={tat:'keller',ziel:'training-cellar',drinnen:true,ga:l.ga,pz:l.pz,gm:l.gm,bis:l.bis,slot:l.slot,ruf:true}}}

// ── Für Werkzeuge und Tests ──
var WOP={s:'',per:null,R:{}};
root.L4LEUTE={mess:M,LB:LB,SPRUCH:SPRUCH,
 probe:function(o){o=o||{};var n=Math.max(1,Math.min(100,o.n||20)),seed=o.seed||4711;probeQ={seed:seed,per:{},g:{}};KAp=null;
  return KA().then(function(K){return K.wuerfle({seed:seed,n:Math.min(64,n)},BASIS+'../',V).then(function(a){return n>64?K.wuerfle({seed:seed+1,n:n-64},BASIS+'../',V).then(function(b){return a.concat(b)}):a})}).then(function(gs){var per={};
   gs.forEach(function(g,i){var id=i+1,hp=o.hp?o.hp(i):100;if(o.g)o.g(g,i);probeQ.g[id]=g;per[id]={name:g.name,alter:g.age|0,talent:Math.round(g.potential||60),hp:hp,ruht:hp<20?1:0,gv:0,rue:null}});
   probeQ.per=per;quelleAlt=null;tPlan=-1;return gs.length})},
 uhr:function(fn){uhrFn=fn;slotAlt=-1;tPlan=-1},
 spielweg:function(){probeAlt=probeQ;probeQ=null;KAp=null;quelleAlt=null;tPlan=-1},probeWieder:function(){probeQ=probeAlt;KAp=null;quelleAlt=null;tPlan=-1;tLetzt=-1e9},
 sofort:function(){tLetzt=-1e9;tPlan=-1},
 liste:function(){var a=[];F.forEach(function(f){a.push({id:f.id,name:f.name,x:Math.round(f.x),fy:Math.round(f.fy),xf:f.x,fyf:f.fy,mode:f.mode,sicht:f.sicht,zuviel:!!f.zuviel,tat:f.l&&f.l.tat,platz:f.l&&f.l.platz,col:f.col,row:f.row,bild:!!f.b,lift:f.lift,figId:f.fig.id,
  weg:f.px?f.px.map(function(x,i){return[Math.round(x),Math.round(f.py[i])]}):null})});return a},
 karte:function(id){var f=F.get(id);if(f)karte(f)},satz:satz,
 // GS5 (kulisse.js): was tut er gerade? {tat, weg} (weg = unterwegs dorthin). Steht die Schleife hier (Ansicht unten, Feld nicht zu sehen), direkt aus dem Tagesplan, einmal je Abschnitt
 wo:function(id){var f=F.get(id),q,s;if(f&&f.l&&jetzt()/1000-tLetzt<2)return{tat:f.l.tat,weg:f.mode==='weg'};q=quelle();if(!q||!root.L4PLAN)return null;s=Math.floor(q.uhr/45)+'|'+rufNr();
  if(WOP.s!==s||WOP.per!==q.per){WOP.s=s;WOP.per=q.per;var L=Object.keys(q.per).map(function(i){return{id:+i,z:q.per[i]}});WOP.R=root.L4PLAN.alle(q.seed|0,L,q.uhr);if(rufNr())L.forEach(function(e){if(WOP.R[e.id]&&ruft(e.z))WOP.R[e.id]={tat:'keller'}})}
  return WOP.R[id]?{tat:WOP.R[id].tat,weg:false}:null},
 bild:function(id){var f=F.get(id);return f?f.b:null},quelle:quelle,glocke:GLOCKE,andrang:AND,      // quelle: UG3a (unten läuft die Uhr weiter, während diese Schleife steht)
 uebung:uebung,uebungFrei:uebungFrei,male:malen,speicher:speicher,GRENZE:GR,ug0:UG0,
 nahe:function(ids){var ix={},q=quelle();(ids||[]).forEach(function(id,i){ix[id]=i});NAH={ix:ix,t:jetzt()};if(q&&UG0)laden(q)},
 gespraeche:function(){var a=[];gespr.forEach(function(G,k){a.push({paar:k,a:G.a.id,b:G.b.id,wo:G.wo,pool:G.pool,zeile:G.z,n:G.n,letzt:G.letzt||null})});return{paare:a,zaehl:JSON.parse(JSON.stringify(zaehl)),quelle:root.L4GESPRAECHE?'gespraeche.js':'alt'}},
 blasen:function(){return BL.map(function(B){return{x:B.rect.x,y:B.rect.y,w:B.rect.w,h:B.rect.h,start:B.start,ende:B.ende}})},rufe:function(){return RUFE.filter(function(h){return h.lebt})},redend:function(){var a=[];for(var i=0;i<BL.length;i++)if(BL[i].ende>uhrT&&BL[i].start<=uhrT+.1)a.push(BL[i].rect);return a}};      // redend: SPR3b
if(!root.L4AUSZUG&&!/[?&]sl9=0(?![0-9])/.test(SUCHE)){var s9=D.createElement('script');s9.src=BASIS+'auszug.js'+(V?'?v='+V:'');D.head.appendChild(s9)}      // SL9
})(typeof self!=='undefined'?self:this);
