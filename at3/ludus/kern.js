// WAS DIE DATEI TUT: Spielfeld 4.0 (SPIELFELD_FAHRPLAN.md, Schritt SF0): Grundgerüst self.L4 im Hauptkern. Feste Schnittstelle für SF1–SF9: Orte, vorgezeichnete Bilder,
// Bewegtes, Figuren, Gehkarte, Wegnetz, Fokus/Anker/Abgang, Ereignis „ludus4:tap“, Zeitanteile L4.mess. Seit SF9 Startansicht von AT3 (spiel.js lädt es immer), mit ?ludus4=0 bleibt AT3 wie vorher.
// · Welt 1600 × 1600 Weltpunkte, Ursprung oben links. Maßstab L4.MASS = 52: so hoch ist eine 1.0-Figur auf dem 1.0-Spielfeld (Faktor 0,6) vom Fuß bis zum Scheitel,
//   gemessen am 14.12.2026 mit tools/sf-ueberlappung.cjs mass (Mittelwert über 80 zufällige Gladiatoren 165–195 cm, Spanne 47–61; der Fahrplan hatte rund 70 geschätzt).
// · Zeichnen (Regel 5, 13): Boden in Kacheln 512 × 512 (ein Bildpunkt je Weltpunkt), einmal vorgezeichnet in Streifen zu 64 Zeilen, höchstens 4 ms Vorzeichnen je Bild,
//   Sichtbares zuerst, bis dahin Ersatzfarbe statt Lücke. Je Bild nur drawImage der sichtbaren Teile, Lagen auf ganze Gerätepunkte gerundet, keine Objekte je Bild,
//   keine Schatten/Filter/Verläufe, kein Auslesen von Pixeln. Zoomen und Verschieben zeichnen nichts neu. Verborgene Seite oder Feld außer Sicht = Stillstand.
// · Ebenen (Regel 6): 'boden' (in die Kacheln gebacken), 'hinten' (unter allem), 'sortiert' (Bilder, Figuren und sortiertes Leben nach der Fußlinie fy),
//   'vorn' (immer über allen Figuren), danach Leben mit ebene 'oben' (Rauch, Vögel, Funken über Dächern). Gebäude: hinterer Teil 'sortiert' mit fy = Fuß der Rückwand,
//   vorderer Teil (Vordach, Säulen, Dachkante) 'sortiert' mit fy = vordere Fußlinie; 'vorn' nur für Dinge, vor denen niemand stehen kann (Südmauer, Torbogen).
// · Sperrflächen: L4.ort mit Platzhalter sperrt die Grundfläche plus halbe Figurenbreite an den Seiten (RAND), damit nichts seitlich in ein Haus ragt.
// · Werkzeuge: L4._render (Ausschnitt in eine beliebige Leinwand, auch nur bestimmte Kennungen), L4._allesVorzeichnen, L4._ordnung (tools/sf-ueberlappung.cjs, sf-messung.cjs).
// Notausschalter: mit ?ludus4=0 wird die Datei nicht geladen. Messanzeige mit ?sf=mess.
// · SL0 (SPIELFELD2_FAHRPLAN.md): Fabrik L4.neu({w, h, ev, karte, farben, streifen}) liefert eine weitere Instanz mit derselben Schnittstelle und Zeichenschleife (Karten unter Tage,
//   ludus/unten/kern.js). L4 selbst ist unverändert die erste Instanz. Neu je Instanz: start({el}) baut nur Rahmen und Leinwand in el, ruhe(true|false) = Stillstand
//   (wie verborgene Seite), ende() hält an und gibt alle selbst vorgezeichneten Bilder frei, _cv() die Leinwand; Ereignisse heißen <ev>:tap / <ev>:unten mit {id, karte}.
(function(root){
'use strict';
var SKRIPT=root.document&&root.document.currentScript&&root.document.currentScript.src||'';
function machen(o0){o0=o0||{};
var W=o0.w||1600,H=o0.h||1600,EV=o0.ev||'ludus4',KACHEL=o0.kachel||512,STREIFEN=o0.streifen||64,ZELLE=8,MASS=52,RAND=16,ARBEIT_MS=4,FIG_FPS=30;
var GW=Math.ceil(W/ZELLE),GH=Math.ceil(H/ZELLE),KX=Math.ceil(W/KACHEL),KY=Math.ceil(H/KACHEL),AUSSEN=o0.farben&&o0.farben[0]||'#5f6b3a',ERSATZ=o0.farben&&o0.farben[1]||'#7a8546';
var jetzt=root.performance&&root.performance.now?function(){return root.performance.now()}:function(){return Date.now()};
var L4={W:W,H:H,MASS:MASS,KACHEL:KACHEL,ZELLE:ZELLE,RAND:RAND};

// ── Bestand ──
var ortEcht={},orte=[],ortMap={},bilder=[],bildMap={},lebenL=[],figuren=[],idMap={},maler=[],bodenBilder=[];
var hintenL=[],sortL=[],vornL=[],obenL=[];
var kacheln=[];for(var ki=0;ki<KX*KY;ki++)kacheln.push({i:ki,x:(ki%KX)*KACHEL,y:Math.floor(ki/KX)*KACHEL,c:null,fertig:0,offen:0});
var schlange=[];          // Vorzeichnen: {art:'k',k,s} Kachelstreifen oder {art:'b',b} Bild
var gk=new Uint8Array(GW*GH);
var netz={knoten:[],map:{},nach:{}};

function leinwand(w,h){var c=root.document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c}
// GB13: Bodenkacheln sind immer ganz gefüllt, also ohne Durchsicht anlegen: Chrome kopiert sie dann beim Zeichnen, statt jeden Punkt zu mischen (Notausschalter ?gb13=0, ?gb13o=0)
var DICHT=!/[?&]gb13o?=0\b/.test(root.location&&root.location.search||'');function kachelLeinwand(){var c=leinwand(KACHEL,KACHEL);if(DICHT)c.getContext('2d',{alpha:false});return c}
L4._leinwand=leinwand;
// MF1 (MARKT_FAHRPLAN.md, „Marktplatz wieder flüssig“): ein Feld aus einem großen Bildbogen zeichnen, Angaben wie bei drawImage. Chrome hält je Bild jeden angefassten Bogen GANZ fest, auch wenn nur
// ein Feld gebraucht wird; über rund 32 MB verschiedener Quellen rastert es mitten im Bild (15 bis 27 ms bei CPU 4×). Darum liegt das gezeigte Feld in einer kleinen Leinwand (höchstens 10 je Bogen, reihum: ein Schrittzyklus hat 8).
// Nur für fertig gemalte Bögen. Kleine Bögen gehen direkt. Notausschalter ?mf1=0
var MF1=!/[?&]mf1=0\b/.test(root.location&&root.location.search||''),ZN=10,zellen=new WeakMap();
L4.zelle=function(g,b,sx,sy,sw,sh,dx,dy,dw,dh){if(!MF1||b.width*b.height<65536||sx%1||sy%1||sw%1||sh%1||sw*sh*4>b.width*b.height)return g.drawImage(b,sx,sy,sw,sh,dx,dy,dw,dh);
 var a=zellen.get(b),i,z=null;if(!a)zellen.set(b,a={n:0,l:[]});for(i=0;i<a.l.length;i++)if(a.l[i].x===sx&&a.l[i].y===sy&&a.l[i].c.width===sw&&a.l[i].c.height===sh){z=a.l[i];break}
 if(!z){z=a.l[a.n];if(!z){z=a.l[a.n]={c:leinwand(sw,sh)};L4.mess.zellen=(L4.mess.zellen||0)+sw*sh*4}a.n=(a.n+1)%ZN;z.x=sx;z.y=sy;var c=z.c;if(c.width!==sw||c.height!==sh){c.width=sw;c.height=sh}var k=c.getContext('2d');k.clearRect(0,0,sw,sh);k.drawImage(b,sx,sy,sw,sh,0,0,sw,sh)}
 g.drawImage(z.c,0,0,sw,sh,dx,dy,dw,dh)};
function flach(p){if(!p)return null;if(typeof p[0]==='number')return p.slice();var o=[];for(var i=0;i<p.length;i++)o.push(p[i][0]!=null?p[i][0]:p[i].x,p[i][1]!=null?p[i][1]:p[i].y);return o}
function drin(p,x,y){var c=false;for(var i=0,j=p.length-2;i<p.length;j=i,i+=2){var xi=p[i],yi=p[i+1],xj=p[j],yj=p[j+1];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
function box(p){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(var i=0;i<p.length;i+=2){x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);y0=Math.min(y0,p[i+1]);y1=Math.max(y1,p[i+1])}return{x:x0,y:y0,w:x1-x0,h:y1-y0}}
function rectPoly(r){return[r.x,r.y,r.x+r.w,r.y,r.x+r.w,r.y+r.h,r.x,r.y+r.h]}

// ── Gehkarte: Raster 8 × 8, 0 frei, 1 Weg (bevorzugt), 2 gesperrt ──
L4.gehkarte={zelle:ZELLE,b:GW,h:GH,d:gk,
 wert:function(x,y){var cx=Math.floor(x/ZELLE),cy=Math.floor(y/ZELLE);return cx<0||cy<0||cx>=GW||cy>=GH?2:gk[cy*GW+cx]},
 setze:function(f,v){var p=Array.isArray(f)?flach(f):rectPoly(f),b=box(p),n=0;
  for(var cy=Math.max(0,Math.floor(b.y/ZELLE));cy<=Math.min(GH-1,Math.floor((b.y+b.h)/ZELLE));cy++)for(var cx=Math.max(0,Math.floor(b.x/ZELLE));cx<=Math.min(GW-1,Math.floor((b.x+b.w)/ZELLE));cx++)
   if(drin(p,cx*ZELLE+ZELLE/2,cy*ZELLE+ZELLE/2)){gk[cy*GW+cx]=v;n++}return n},
 leeren:function(){gk.fill(0)}};

// ── Orte ──
L4.ort=function(o){if(!o||!o.id)throw new Error('L4.ort: id fehlt');
 if(o.rect&&!o.poly)o.poly=rectPoly(o.rect);o.poly=flach(o.poly);var b=o.box=box(o.poly);
 if(!o.rect)o.rect=b;if(!o.tuer)o.tuer={x:Math.round(o.rect.x+o.rect.w/2),y:o.rect.y+o.rect.h+6};if(!o.anker)o.anker={x:Math.round(b.x+b.w/2),y:b.y};
 if(ortMap[o.id])orte.splice(orte.indexOf(ortMap[o.id]),1);ortMap[o.id]=o;orte.push(o);
 orte.sort(function(a,c){return (c.flach?0:1)-(a.flach?0:1)||(c.rect.y+c.rect.h)-(a.rect.y+a.rect.h)});   // Antippen: Vorderstes zuerst, Flächen zuletzt
 if(!o.flach&&o.platzhalter!==false&&!ortEcht[o.id])platzhalter(o);
 neu();return o};
L4.orte=function(){return orte};
L4.ortVon=function(id){return ortMap[id]||null};

// Platzhalter (bis SF2/SF3 echte Gebäude melden): Block mit Vorderwand und Dach, Tür, Namensbrett. Höhe o.h in Figurenhöhen (Regel 9).
function platzhalter(o){var r=o.rect,px=Math.round((o.h||2.4)*MASS),fy=r.y+r.h,tief=Math.max(16,Math.min(r.h-px,r.h)),fl=Math.max(0,r.h-px);
 o.fuss={x:r.x,y:fy-tief,w:r.w,h:tief};
 var sp=o.sperre===false?null:{x:r.x-RAND,y:fy-tief-ZELLE,w:r.w+2*RAND,h:tief+ZELLE+4};   // bis 4 Punkte vor die Fußlinie: niemand steht knapp hinter der Vorderkante seitlich am Haus
 if(sp){L4.gehkarte.setze(sp,2);
  if(o.durchgang){var dw=Math.round(MASS*1.4);L4.gehkarte.setze({x:o.tuer.x-dw/2,y:fy-tief-ZELLE-8,w:dw,h:tief+ZELLE+16},0)}}
 L4.bild({id:'ph-'+o.id,x:r.x,y:r.y,w:r.w,h:r.h,fy:fy,ebene:'sortiert',platzhalter:true,fuss:o.fuss,sperre:sp,male:function(g){phMalen(g,o,px,fl)}})}
function phMalen(g,o,px,fl){var r=o.rect,w=r.w,h=r.h,f=o.farbe||['#b9a27a','#9c4a32','#6e5a3e'];
 if(fl>0){g.fillStyle=f[1];g.fillRect(0,0,w,fl);g.fillStyle='rgba(0,0,0,.18)';for(var y=4;y<fl;y+=7)g.fillRect(0,y,w,2);
  g.fillStyle='#5b2a1c';for(var x=0;x<w;x+=9)g.fillRect(x,fl-3+(x/9&1)*2,7,3)}   // ausgefranste Traufe (Regel 23)
 g.fillStyle=f[0];g.fillRect(0,fl,w,h-fl);g.fillStyle='rgba(0,0,0,.12)';for(var yy=fl+6;yy<h;yy+=11)g.fillRect(0,yy,w,1);
 g.fillStyle=f[2];g.fillRect(0,h-3,w,3);g.fillRect(0,fl,2,h-fl);g.fillRect(w-2,fl,2,h-fl);
 if(!o.offen){var tb=Math.round(MASS*.8),th=Math.min(h-fl-2,Math.round(MASS*1.4)),tx=Math.round(o.tuer.x-r.x-tb/2);g.fillStyle='#3a2616';g.fillRect(tx,h-th,tb,th);g.fillStyle='#24160c';g.fillRect(tx+3,h-th+3,tb-6,th-3)}
 var nm=o.name||o.id,bw=Math.min(w-8,Math.max(60,nm.length*8+14)),by=Math.max(2,fl+4),bx=Math.round((w-bw)/2);
 g.fillStyle='#5a3a1e';g.fillRect(bx,by,bw,18);g.fillStyle='#8a6338';g.fillRect(bx+2,by+2,bw-4,14);
 g.fillStyle='#f3e2b8';g.font='12px "AT3 Text",monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(nm,Math.round(w/2),by+10,bw-6)}

// ── Bilder ──
L4.bild=function(b){if(!b||!b.id)throw new Error('L4.bild: id fehlt');
 if(b.img){if(b.w==null)b.w=b.img.width;if(b.h==null)b.h=b.img.height}
 if(b.fy==null)b.fy=b.y+b.h;b.ebene=b.ebene||'sortiert';b._a='b';
 L4.entferne(b.id);if(b.ort&&!/^ph-/.test(b.id)){ortEcht[b.ort]=1;var ph=bildMap['ph-'+b.ort];if(ph){if(ph.sperre)L4.gehkarte.setze(ph.sperre,0);L4.entferne(ph.id)}}   // echtes Gebäude ersetzt den Platzhalter samt Sperrfläche (danach eigene Sperrflächen setzen)
 idMap[b.id]=b;bildMap[b.id]=b;bilder.push(b);
 if(b.ebene==='boden'){bodenBilder.push(b);kachelnNeu(b)}
 else{(b.ebene==='hinten'?hintenL:b.ebene==='vorn'?vornL:sortL).push(b);if(!b.img&&b.male)schlange.push({art:'b',b:b})}
 neu();return b};
L4.leben=function(l){if(!l||!l.id||!l.rect)throw new Error('L4.leben: id und rect nötig');L4.entferne(l.id);l._a='l';l.fps=l.fps||10;l.ebene=l.ebene||'oben';
 if(l.ebene==='sortiert'&&l.fy==null)l.fy=l.rect.y+l.rect.h;idMap[l.id]=l;lebenL.push(l);(l.ebene==='sortiert'?sortL:obenL).push(l);neu();return l};
L4.figur=function(f){if(!f||!f.id)throw new Error('L4.figur: id fehlt');L4.entferne(f.id);f._a='f';if(f.fy==null)f.fy=f.y;idMap[f.id]=f;figuren.push(f);sortL.push(f);neu();return f};
L4.entferne=function(id){var o=idMap[id];if(!o)return false;delete idMap[id];
 [bilder,lebenL,figuren,hintenL,sortL,vornL,obenL,bodenBilder].forEach(function(a){var i=a.indexOf(o);if(i>=0)a.splice(i,1)});
 for(var i=schlange.length-1;i>=0;i--)if(schlange[i].b===o)schlange.splice(i,1);
 if(o._a==='b'){delete bildMap[id];if(o.ebene==='boden')kachelnNeu(o)}
 for(var m=maler.length-1;m>=0;m--)if(maler[m].id===id){maler.splice(m,1);kachelnNeu(null)}
 neu();return true};

// ── Boden: Maler (SF1) und gebackene Bilder ──
L4.bodenMaler=function(m){if(!m||!m.id||!m.male)throw new Error('L4.bodenMaler: id und male nötig');L4.entferne(m.id);m.z=m.z||0;idMap[m.id]=m;m._a='m';maler.push(m);maler.sort(function(a,b){return a.z-b.z});kachelnNeu(null);return m};
// Spielstart schneller (25.12.2026): Kommt oder geht ein Bodenbild, nur die Streifen neu malen, die es berührt (vorher immer die ganze Kachel, beim Laden ein Dutzend Mal, so lange stand dort nur die Ersatzfarbe).
// Wartende oder angefangene Streifen bleiben, wie sie sind: Bodenbilder kommen erst ganz zum Schluss darauf. Aus mit ?schnell=0
var SCHNELL=!/[?&]schnell=0(?![0-9])/.test(root.location&&root.location.search||'');
function streifenNeu(b){for(var i=0;i<kacheln.length;i++){var k=kacheln[i];if(b.x>=k.x+KACHEL||b.x+b.w<=k.x||b.y>=k.y+KACHEL||b.y+b.h<=k.y)continue;
  for(var st=0;st<KACHEL/STREIFEN;st++){if(b.y>=k.y+(st+1)*STREIFEN||b.y+b.h<=k.y+st*STREIFEN)continue;k.fertig&=~(1<<st);if(!schlange.some(function(a){return a.k===k&&a.s===st}))schlange.push({art:'k',k:k,s:st})}}neu()}
function kachelnNeu(b){if(b&&SCHNELL)return streifenNeu(b);for(var i=0;i<kacheln.length;i++){var k=kacheln[i];if(b&&(b.x>=k.x+KACHEL||b.x+b.w<=k.x||b.y>=k.y+KACHEL||b.y+b.h<=k.y))continue;
  for(var s=schlange.length-1;s>=0;s--)if(schlange[s].k===k){if(schlange[s].arb)schlange[s].arb.weiter(1/0);schlange.splice(s,1)}k.fertig=0;for(var st=0;st<KACHEL/STREIFEN;st++)schlange.push({art:'k',k:k,s:st})}neu()}
function streifenMalen(k,s){if(!k.c)k.c=kachelLeinwand();var g=k.c.getContext('2d'),y0=k.y+s*STREIFEN;
 g.save();g.beginPath();g.rect(0,s*STREIFEN,KACHEL,STREIFEN);g.clip();g.translate(-k.x,-k.y);g.imageSmoothingEnabled=false;
 g.fillStyle=ERSATZ;g.fillRect(k.x,y0,KACHEL,STREIFEN);
 for(var i=0;i<maler.length;i++){g.save();ganz(maler[i].male(g,k.x,y0,KACHEL,STREIFEN));g.restore()}
 for(var j=0;j<bodenBilder.length;j++){var b=bodenBilder[j];if(b.y>=y0+STREIFEN||b.y+b.h<=y0||b.x>=k.x+KACHEL||b.x+b.w<=k.x)continue;if(!b.img&&b.male)bildBacken(b);if(b.img)g.drawImage(b.img,b.x,b.y)}
 g.restore();k.fertig|=1<<s}
function bildBacken(b){var c=leinwand(b.w,b.h),g=c.getContext('2d');g.imageSmoothingEnabled=false;ganz(b.male(g));b.img=c;b._eigen=1}
// GB14 (GEBAEUDE_FAHRPLAN.md): Ein Malauftrag darf mitten drin Pause machen: L4.arbeit(f) → A, A.weiter(bis) malt höchstens bis zur Uhrzeit bis, true = fertig, A.wert = Rückgabe von f. f darf ein Generator sein
// (yield = hier darf eine Pause liegen). Ohne ludus/vorzeichner.js oder mit ?gb14=0 läuft jeder Auftrag am Stück wie vorher. L4.baue(Liste, ms): Aufträge der Reihe nach, höchstens ms am Stück (Markt, Stände, Leben …)
function ganz(r){if(r&&typeof r.next==='function'){var q;while(!(q=r.next()).done);return q.value}return r}
L4.arbeit=function(f){var A={wert:undefined,weiter:function(){A.wert=ganz(f(function(g){return g}));return true}};return A};
L4.baue=function(L,ms){var bis=jetzt()+ms,n=0,d=0,t,A;while(L.length&&(!n||jetzt()+d<bis)){A=L._arb||(L._arb=machen.erste.arbeit(L[0]));t=jetzt();try{if(!A.weiter(bis))break}catch(x){L._arb=null;L.shift();throw x}L._arb=null;L.shift();n++;d=jetzt()-t}return n};
function bildStueck(a,bis){var b=a.b;if(!a.arb){a.c=leinwand(b.w,b.h);a.arb=machen.erste.arbeit(function(S){var g=S(a.c.getContext('2d'));g.imageSmoothingEnabled=false;return b.male(g)})}
 if(!a.arb.weiter(bis))return false;a.arb=null;b.img=a.c;b._eigen=1;return true}
// GL1 (GEBAEUDE_FAHRPLAN.md): L4.stueck = {Maler: Zeilen je Häppchen} (gesetzt von grund.js; ohne die Datei bleibt es bei ganzen Streifen). Ein Streifen entsteht dann Maler für Maler in kleinen Stücken
// und erscheint erst, wenn er ganz fertig ist. m.stueck: eigene Stückhöhe, m.vor(): Vorarbeit in Häppchen, bis sie true meldet; gibt m.male false zurück, ist das Stück noch nicht fertig und kommt noch einmal dran. Gibt true zurück, wenn der Streifen fertig ist.
var letztesStueck=0;
function streifenStueck(a,bis){var k=a.k,oben=a.s*STREIFEN,m,g,sh,i,b;if(!k.c)k.c=kachelLeinwand();g=k.c.getContext('2d');if(a.m==null){a.m=0;a.z=0;g.fillStyle=ERSATZ;g.fillRect(0,oben,KACHEL,STREIFEN)}m=maler[a.m];
 if(m&&m.vor&&!m.vorFertig){m.vorFertig=!!m.vor();return false}
 sh=m?m.stueck||L4.stueck[m.id]||STREIFEN:STREIFEN;
 if(m){if(!a.arb)a.arb=machen.erste.arbeit(function*(S){var q=S(g),r;q.save();q.beginPath();q.rect(0,oben+a.z,KACHEL,sh);q.clip();q.translate(-k.x,-k.y);q.imageSmoothingEnabled=false;r=(m.schritte||m.male)(q,k.x,k.y+oben+a.z,KACHEL,sh);if(r&&r.next)r=yield* r;q.restore();return r});
  if(!a.arb.weiter(bis))return false;i=a.arb.wert;a.arb=null;if(i===false)return false;a.z+=sh;if(a.z>=STREIFEN){a.z=0;a.m++}return false}
 g.save();g.beginPath();g.rect(0,oben+a.z,KACHEL,sh);g.clip();g.translate(-k.x,-k.y);g.imageSmoothingEnabled=false;
 for(i=0;i<bodenBilder.length;i++){b=bodenBilder[i];if(b.y>=k.y+oben+STREIFEN||b.y+b.h<=k.y+oben||b.x>=k.x+KACHEL||b.x+b.w<=k.x)continue;if(!b.img&&b.male)bildBacken(b);if(b.img)g.drawImage(b.img,b.x,b.y)}
 g.restore();k.fertig|=1<<a.s;return true}
function aufgabe(a,bis){if(a.art==='k'){if(L4.stueck)return streifenStueck(a,bis);streifenMalen(a.k,a.s)}else if(!a.b.img)return bildStueck(a,bis);return true}
function aufgabeSichtbar(a,v){var x,y,w,h;if(a.art==='k'){x=a.k.x;y=a.k.y+a.s*STREIFEN;w=KACHEL;h=STREIFEN}else{x=a.b.x;y=a.b.y;w=a.b.w;h=a.b.h}return !(x>v[2]||x+w<v[0]||y>v[3]||y+h<v[1])}
// SF9: zählt nur Häppchen im Bildausschnitt; liegt das fertige Häppchen außer Sicht, braucht das Bild kein Neumalen (vorher: ganzes Bild nach jedem Häppchen)
function arbeiten(ms,v){if(!schlange.length)return 0;letztesStueck=Math.min(letztesStueck,ms*.75);/* nach einem größeren Zeitanteil (Eile, Film) passte sonst nie mehr ein Stück hinein und der Rest blieb liegen */var t0=jetzt(),n=0;
 while(schlange.length&&jetzt()-t0+(L4.stueck?letztesStueck:0)<ms){var w=schlange[0].arb?0:-1;if(v&&w<0)for(var i=0;i<schlange.length;i++)if(aufgabeSichtbar(schlange[i],v)){w=i;break}var a=schlange.splice(w<0?0:w,1)[0],t1=jetzt(),voll=aufgabe(a,t0+ms*.5);letztesStueck=Math.min(ms*.75,jetzt()-t1);if(!voll){schlange.unshift(a);continue}if(!v||aufgabeSichtbar(a,v))n++}
 return n}
L4._allesVorzeichnen=function(){while(schlange.length){var a=schlange.shift();if(!aufgabe(a,1/0))schlange.unshift(a)}};
L4._offen=function(){return schlange.length};
L4._offenSicht=function(){var n=0;for(var i=0;i<schlange.length;i++)if(aufgabeSichtbar(schlange[i],V))n++;return n};      // HM6a: noch nicht Vorgezeichnetes im letzten Bildausschnitt

// ── Wegnetz: kleines Knotennetz, Suche nur darauf (SF1 ersetzt das vorläufige Netz aus orte.js) ──
L4.wegnetz=function(n){netz={knoten:[],map:{},nach:{}};(n.knoten||[]).forEach(function(k){var o={id:k.id,x:k.x,y:k.y};netz.knoten.push(o);netz.map[k.id]=o;netz.nach[k.id]=[]});
 (n.kanten||[]).forEach(function(e){var a=netz.map[e[0]],b=netz.map[e[1]];if(!a||!b)return;var d=Math.hypot(a.x-b.x,a.y-b.y)*(e[2]||1);netz.nach[a.id].push([b.id,d]);netz.nach[b.id].push([a.id,d])});return netz};
L4.netz=function(){return netz};
function punkt(p){if(typeof p==='string'){var o=ortMap[p]||netz.map[p];if(!o)return null;return o.tuer?{x:o.tuer.x,y:o.tuer.y}:{x:o.x,y:o.y}}return p&&p.x!=null?{x:p.x,y:p.y}:null}
function naechster(p){var best=null,bd=1e18;for(var i=0;i<netz.knoten.length;i++){var k=netz.knoten[i],d=(k.x-p.x)*(k.x-p.x)+(k.y-p.y)*(k.y-p.y);if(d<bd){bd=d;best=k}}return best}
L4.weg=function(von,nach){var a=punkt(von),b=punkt(nach);if(!a||!b)return null;var ka=naechster(a),kb=naechster(b);if(!ka||!kb)return[a,b];
 var g={},f={},vor={},offen=[ka.id],zu={};g[ka.id]=0;f[ka.id]=Math.hypot(ka.x-kb.x,ka.y-kb.y);
 while(offen.length){var bi=0;for(var i=1;i<offen.length;i++)if(f[offen[i]]<f[offen[bi]])bi=i;var c=offen.splice(bi,1)[0];if(c===kb.id)break;zu[c]=1;
  var nb=netz.nach[c];for(var j=0;j<nb.length;j++){var n=nb[j][0];if(zu[n])continue;var gn=g[c]+nb[j][1];if(g[n]==null||gn<g[n]){g[n]=gn;vor[n]=c;var kn=netz.map[n];f[n]=gn+Math.hypot(kn.x-kb.x,kn.y-kb.y);if(offen.indexOf(n)<0)offen.push(n)}}}
 if(g[kb.id]==null)return null;var p=[],c2=kb.id;while(c2){var k2=netz.map[c2];p.unshift({x:k2.x,y:k2.y});c2=vor[c2]}p.unshift(a);p.push(b);return p};

// ── Kamera, Leinwand, Eingabe ──
var cv=null,g0=null,rahmen=null,kartEl=null,messEl=null,opt={},cam={x:W/2,y:H/2,z:1},cw=0,ch=0,dpr=1,gestartet=false,sichtbar=true,ruhend=false,beob=[],messUhr=0,raf=0,uhr=0,dreck=true,letzt=0,zmin=.2,zmax=3;
var M={flaeche:0,boden:0,bilder:0,leben:0,figuren:0,arbeit:0,gesamt:0,max:0,bilderZahl:0,n:0,figurenZahl:0,lebenZahl:0};
var RING=120,ring={flaeche:new Float32Array(RING),boden:new Float32Array(RING),bilder:new Float32Array(RING),leben:new Float32Array(RING),figuren:new Float32Array(RING),arbeit:new Float32Array(RING),gesamt:new Float32Array(RING)},ri=0,rn=0;
L4.mess=M;
var randFrei=false;L4._randFrei=function(an){randFrei=!!an};      // HM6c: Die Kamera darf über den Kartenrand hinaus (unter dem Menü liegt nur ein Teil des Bildschirms frei)
function grenzen(){if(!cw)return;zmin=Math.min(cw/W,ch/H)*.95;cam.z=Math.max(zmin,Math.min(zmax,cam.z));if(randFrei)return;var vw=cw/cam.z,vh=ch/cam.z;
 cam.x=vw>=W?W/2:Math.max(vw/2,Math.min(W-vw/2,cam.x));cam.y=vh>=H?H/2:Math.max(vh/2,Math.min(H-vh/2,cam.y))}
function neu(){dreck=true;planen()}
L4.neuZeichnen=neu;
// UG8: neuStelle(id oder {x, y, w, h}): nur diese Stelle neu malen (eine Tafel bekommt eine neue Zahl), nicht die ganze Karte
var stellen=[];L4.neuStelle=function(r){if(typeof r==='string'){r=idMap[r];if(r&&r.rect)r=r.rect}if(!UG8||!r||r.w==null||stellen.length>60)return neu();stellen.push({x:r.x,y:r.y,w:r.w,h:r.h});planen()};
function laeuft(){return gestartet&&sichtbar&&!ruhend&&!(root.document&&root.document.hidden)}
function planen(){if(!raf&&laeuft()&&root.requestAnimationFrame)raf=root.requestAnimationFrame(bild)}
// VB2: Zeichenauflösung im Vollbild. In Ruhe volle Schärfe (Pixeldichte bis 2, wie vorher). Solange sich die Kamera bewegt (Wischen, Zoomen), höchstens FLAECHE_BEW Bildpunkte, nie unter Pixeldichte 1:
// dann muss jedes Bild ganz neu gemalt werden, und die Fläche entscheidet. RUHE_AB ms nach der letzten Bewegung wieder scharf. Ein einzelner Sprung (fokus) bleibt scharf. Notausschalter ?vb2=0
var FLAECHE_BEW=740000,RUHE_AB=160,flink=false,bewT=-1e9,bewX=0,bewY=0,bewZ=0,bewUhr=0;
function dichte(){var d=Math.min(2,root.devicePixelRatio||1);return flink?Math.min(d,Math.max(1,Math.sqrt(FLAECHE_BEW/(cw*ch)))):d}
function flinkSetzen(an){flink=an;dpr=dichte();var bw=Math.round(cw*dpr),bh=Math.round(ch*dpr);if(cv.width!==bw||cv.height!==bh){cv.width=bw;cv.height=bh}dreck=true}
function scharf(){bewUhr=0;if(!flink||!cv)return;var r=bewT+RUHE_AB-jetzt();if(r>0){bewUhr=setTimeout(scharf,r+5);return}flinkSetzen(false);planen()}
function bewegung(){if(cam.x===bewX&&cam.y===bewY&&cam.z===bewZ)return;var t=jetzt();if(!flink&&t-bewT<RUHE_AB)flinkSetzen(true);bewT=t;bewX=cam.x;bewY=cam.y;bewZ=cam.z;if(flink&&!bewUhr)bewUhr=setTimeout(scharf,RUHE_AB+5)}
function groesse(){if(!cv)return;var r=cv.getBoundingClientRect();cw=Math.max(1,Math.round(r.width));ch=Math.max(1,Math.round(r.height));dpr=dichte();
 var bw=Math.round(cw*dpr),bh=Math.round(ch*dpr);if(cv.width!==bw||cv.height!==bh){cv.width=bw;cv.height=bh}grenzen();neu()}
L4.kamera=function(c){if(c){if(c.x!=null)cam.x=c.x;if(c.y!=null)cam.y=c.y;if(c.z!=null)cam.z=c.z;grenzen();neu()}return{x:cam.x,y:cam.y,z:cam.z,zmin:zmin,zmax:zmax,cw:cw,ch:ch,dpr:Math.min(2,root.devicePixelRatio||1)}};   // VB2: dpr = Dichte in Ruhe, damit beim Wischen kein Haus seine Fassung wechselt
// Spielstart schneller (25.12.2026): Solange nach dem Start im Bildausschnitt noch Stücke fehlen und niemand das Feld berührt hat, darf das Vorzeichnen je Bild EILE_MS dauern, bei langsamen Bildern bis zur Hälfte des Abstands, höchstens EILE_BIS (sonst ARBEIT_MS), sonst steht
// das Feld auf langsamen Geräten eine halbe Minute lückenhaft da. Danach nie wieder. Nur das Spielfeld selbst, nicht unter Tage. Aus mit ?schnell=0
var EILE_MS=24,EILE_BIS=150,EILE_MAX=20000,eileAb=0,eileAn=EV==='ludus4'&&SCHNELL;
function lueckeImBild(){var v=[cam.x-cw/2/cam.z,cam.y-ch/2/cam.z,cam.x+cw/2/cam.z,cam.y+ch/2/cam.z];return schlange.some(function(a){return aufgabeSichtbar(a,v)})}
L4.eile=function(){if(!eileAn||!eileAb)return false;if(jetzt()-eileAb>EILE_MAX||!lueckeImBild()&&!(L4._eileNoch&&L4._eileNoch()))eileAn=false;return eileAn};      // _eileNoch: Häuser und Gelände, die im Bild noch fehlen (gebaeude.js, gelaende.js)
L4._zmax=function(z){if(z>0){zmax=z;grenzen()}return zmax};      // HM6c: Das Hauptmenü fährt durch eine Tür und braucht dafür kurz mehr Zoom
L4.welt=function(sx,sy){return{x:cam.x+(sx-cw/2)/cam.z,y:cam.y+(sy-ch/2)/cam.z}};
function zoomUm(z,sx,sy){var p=L4.welt(sx,sy);cam.z=Math.max(zmin,Math.min(zmax,z));cam.x=p.x-(sx-cw/2)/cam.z;cam.y=p.y-(sy-ch/2)/cam.z;grenzen();neu()}
L4.zoom=function(f){zoomUm(cam.z*f,cw/2,ch/2)};
L4.fokus=function(z,zoom){var p=typeof z==='string'?(ortMap[z]?{x:ortMap[z].box.x+ortMap[z].box.w/2,y:ortMap[z].box.y+ortMap[z].box.h/2}:null):z;if(!p)return false;
 cam.x=p.x;cam.y=p.y;if(zoom)cam.z=zoom;grenzen();neu();return true};
L4.anker=function(id){var o=ortMap[id];return o?{x:o.anker.x,y:o.anker.y}:null};
L4.unten=function(id){var o=ortMap[id];if(!o||!o.unten)return false;var e=ereignis('ludus4:unten',id);if(!e.defaultPrevented)karte(id,true);return true};
function ereignis(n,id){var e,dt={id:id};if(o0.karte)dt.karte=o0.karte;n=EV+n.slice(n.indexOf(':'));try{e=new root.CustomEvent(n,{detail:dt,cancelable:true})}catch(x){e={type:n,detail:dt,defaultPrevented:false}}if(root.dispatchEvent)root.dispatchEvent(e);return e}

// Antippen: erst Figuren (vorderste zuerst), dann Orte (vorderste zuerst, Flächen zuletzt)
L4.treffer=function(x,y){var best=null;for(var i=0;i<figuren.length;i++){var f=figuren[i];if(!f.tippen)continue;var bw=f.tw||f.bw||MASS*.3,bh=f.th||f.bh||MASS*1.1;      /* tw/th: kleinere Antippfläche als die Malfläche (Schmied mit langem Werkzeug) */
  if(x>=f.x-bw&&x<=f.x+bw&&y>=f.fy-bh&&y<=f.fy+4&&(!best||f.fy>best.fy))best=f}
 if(best)return{figur:best};for(var j=0;j<orte.length;j++)if(drin(orte[j].poly,x,y))return{ort:orte[j]};return null};
function tippen(sx,sy){var p=L4.welt(sx,sy),t=L4.treffer(p.x,p.y);if(!t){karteZu();return null}
 if(t.figur){t.figur.tippen(t.figur);return t.figur.id}var id=t.ort.id,e=ereignis('ludus4:tap',id);if(!e.defaultPrevented)karte(id);return id}
L4.tippe=tippen;

var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function karte(id,unten){var o=ortMap[id];if(!o||!kartEl)return;var h='<button class="l4zu" aria-label="Close">×</button><b>'+ESC(o.name)+'</b>'+(o.sub?'<br><span class="leise">'+ESC(o.sub)+'</span>':'')+
  (o.sign?'<p class="l4schild">“'+ESC(o.sign)+'”</p>':'')+(o.tafel?'<p class="l4tafel">'+ESC(o.tafel)+'</p>':'')+
  (unten?'<p class="leise">The way down is still boarded up. Someone will dig, eventually.</p>':o.unten?'<p><button class="knopf klein l4unten">Go down</button></p>':'')+
  (o.oeffne==='welt'&&opt.oeffneWelt?'<p><button class="knopf klein l4welt">To the world map</button></p>':'');
 kartEl.innerHTML=h;kartEl.hidden=false;kartEl.dataset.id=id}
function karteZu(){if(kartEl&&!kartEl.hidden){kartEl.hidden=true;kartEl.dataset.id=''}}
L4.karte=karte;L4.karteZu=karteZu;

function eingabe(){var zg={},n=0,st=null,pinch=null;
 function lokal(e){var r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
 cv.addEventListener('pointerdown',function(e){eileAn=false;try{cv.setPointerCapture(e.pointerId)}catch(x){}var p=lokal(e);zg[e.pointerId]=p;n++;
  if(n===1)st={x:p[0],y:p[1],t:jetzt(),cx:cam.x,cy:cam.y,weit:0};
  else if(n===2){var a=[],k;for(k in zg)a.push(zg[k]);var mx=(a[0][0]+a[1][0])/2,my=(a[0][1]+a[1][1])/2;pinch={d:Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])||1,z:cam.z,p:L4.welt(mx,my)};if(st)st.weit=99}});
 cv.addEventListener('pointermove',function(e){if(!zg[e.pointerId])return;var p=lokal(e);zg[e.pointerId]=p;
  if(n===1&&st){var dx=p[0]-st.x,dy=p[1]-st.y;st.weit=Math.max(st.weit,Math.hypot(dx,dy));if(st.weit>6){cam.x=st.cx-dx/cam.z;cam.y=st.cy-dy/cam.z;grenzen();neu()}}
  else if(n===2&&pinch){var a=[],k;for(k in zg)a.push(zg[k]);var mx=(a[0][0]+a[1][0])/2,my=(a[0][1]+a[1][1])/2,d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);
   cam.z=Math.max(zmin,Math.min(zmax,pinch.z*d/pinch.d));cam.x=pinch.p.x-(mx-cw/2)/cam.z;cam.y=pinch.p.y-(my-ch/2)/cam.z;grenzen();neu()}});
 function hoch(e){if(!zg[e.pointerId])return;var p=zg[e.pointerId];delete zg[e.pointerId];n=Math.max(0,n-1);
  if(n===0&&st&&st.weit<=6&&jetzt()-st.t<600&&e.type==='pointerup')tippen(p[0],p[1]);
  if(n<2)pinch=null;if(n===1){var k;for(k in zg){st={x:zg[k][0],y:zg[k][1],t:0,cx:cam.x,cy:cam.y,weit:99}}}if(n===0)st=null}
 cv.addEventListener('pointerup',hoch);cv.addEventListener('pointercancel',hoch);
 cv.addEventListener('wheel',function(e){e.preventDefault();var p=lokal(e);zoomUm(cam.z*Math.exp(-e.deltaY*.0015),p[0],p[1])},{passive:false})}

// ── Zeichnen ──
function sortieren(a){for(var i=1;i<a.length;i++){var o=a[i],j=i-1;while(j>=0&&a[j].fy>o.fy){a[j+1]=a[j];j--}a[j+1]=o}}   // fast sortiert: Einfügen, keine Objekte
var V=[0,0,0,0];
function render(g,c,bw,bh,d,t,m,nur,ohneBoden,kl,kn){var s=c.z*d,ox=Math.round(bw/2-c.x*s),oy=Math.round(bh/2-c.y*s),i,o,t0,t1,z=0,an=0;
 V[0]=-ox/s;V[1]=-oy/s;V[2]=(bw-ox)/s;V[3]=(bh-oy)/s;
 g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
 if(kn){var bx0=1e9,by0=1e9,bx1=-1e9,by1=-1e9;g.save();g.beginPath();   // nur geänderte Flächen: alle Ebenen in derselben Folge, aber nur dort gerastert
  for(i=0;i<kn;i++){var q=i*4;g.rect(kl[q],kl[q+1],kl[q+2]-kl[q],kl[q+3]-kl[q+1]);bx0=Math.min(bx0,kl[q]);by0=Math.min(by0,kl[q+1]);bx1=Math.max(bx1,kl[q+2]);by1=Math.max(by1,kl[q+3])}
  g.clip();V[0]=(bx0-ox)/s;V[1]=(by0-oy)/s;V[2]=(bx1-ox)/s;V[3]=(by1-oy)/s}
 t0=jetzt();
 if(!ohneBoden){g.fillStyle=AUSSEN;g.fillRect(0,0,bw,bh);
  for(i=0;i<kacheln.length;i++){var k=kacheln[i];if(k.x>V[2]||k.x+KACHEL<V[0]||k.y>V[3]||k.y+KACHEL<V[1])continue;
   var x0=Math.round(ox+k.x*s),y0=Math.round(oy+k.y*s),x1=Math.round(ox+(k.x+KACHEL)*s),y1=Math.round(oy+(k.y+KACHEL)*s),voll=(1<<(KACHEL/STREIFEN))-1;
   if(k.fertig===voll)g.drawImage(k.c,x0,y0,x1-x0,y1-y0);
   else for(var st=0;st<KACHEL/STREIFEN;st++){var sy0=Math.round(oy+(k.y+st*STREIFEN)*s),sy1=Math.round(oy+(k.y+(st+1)*STREIFEN)*s);
    if(k.fertig&(1<<st))g.drawImage(k.c,0,st*STREIFEN,KACHEL,STREIFEN,x0,sy0,x1-x0,sy1-sy0);else{g.fillStyle=ERSATZ;g.fillRect(x0,sy0,x1-x0,sy1-sy0)}}}}
 t1=jetzt();if(m)m.b=t1-t0;
 var tb=0,tf=0,tl=0;
 for(i=0;i<hintenL.length;i++){o=hintenL[i];if((!nur||nur.has(o.id))&&bildZ(g,o,s,ox,oy))z++}
 sortieren(sortL);var t2=jetzt(),ta;tb+=t2-t1;
 for(i=0;i<sortL.length;i++){o=sortL[i];if(nur&&!nur.has(o.id))continue;      // MF1: die Uhr nur lesen, wenn wirklich gezeichnet wurde (auf dem Marktplatz fällt der größte Teil von über 500 Dingen weg, zwei Uhrzeiten je Ding kosteten mehr als das Aussortieren)
  if(o._a==='b'){if(bildZ(g,o,s,ox,oy)){z++;ta=jetzt();tb+=ta-t2;t2=ta}}else if(o._a==='f'){if(figZ(g,o,s,ox,oy,t)){an++;ta=jetzt();tf+=ta-t2;t2=ta}}else if(lebZ(g,o,s,ox,oy,t)){an++;ta=jetzt();tl+=ta-t2;t2=ta}}
 var t3=jetzt();tl+=t3-t2;for(i=0;i<vornL.length;i++){o=vornL[i];if((!nur||nur.has(o.id))&&bildZ(g,o,s,ox,oy))z++}var t4=jetzt();tb+=t4-t3;
 // GB14: abends und nachts die Dunkelheit (ludus/nacht.js) über alles, danach nur noch, was selbst leuchtet oder gelesen wird
 var na=L4.nachtbild&&!nur?L4.nachtbild(!kn):null;
 for(i=0;i<obenL.length;i++){o=obenL[i];if(na&&na.hell(o))continue;if((!nur||nur.has(o.id))&&lebZ(g,o,s,ox,oy,t))an++}
 if(na){if(!kn)na.schwenk(ox,oy,s);nachtZ(g,na,s,ox,oy,bw,bh);for(i=0;i<obenL.length;i++){o=obenL[i];if(na.hell(o)&&lebZ(g,o,s,ox,oy,t))an++}}tl+=jetzt()-t4;
 g.setTransform(1,0,0,1,0,0);if(kn)g.restore();
 if(m){m.bi=tb;m.f=tf;m.l=tl;m.z=z;m.an=an}return an}
function nachtZ(g,na,s,ox,oy,bw,bh){var x0=Math.round(ox),y0=Math.round(oy),x1=Math.round(ox+W*s),y1=Math.round(oy+H*s);
 // Weich gestreckt wird das Nachtbild nur dort, wo ein Licht hineinscheint; der Rest ist eine einzige Farbe und wird gefüllt (ohne Grafikkarte ein Drittel der Kosten). Beim Wischen hart gestreckt (na.weich), das kostet fast nichts
 var fx=(x1-x0)/na.w,fy=(y1-y0)/na.h,L=na.felder,i,l,a,b,c,d;g.fillStyle=na.farbe;g.imageSmoothingEnabled=na.weich;
 for(i=0;i<L.length;i++){l=L[i];a=Math.max(0,x0+Math.round(l[0]*fx));b=Math.max(0,y0+Math.round(l[1]*fy));c=Math.min(bw,x0+Math.round(l[2]*fx));d=Math.min(bh,y0+Math.round(l[3]*fy));
  if(c<=a||d<=b||(a-ox)/s>V[2]||(c-ox)/s<V[0]||(b-oy)/s>V[3]||(d-oy)/s<V[1])continue;
  if(l[4]){g.save();g.beginPath();g.rect(a,b,c-a,d-b);g.clip();g.drawImage(na.c,x0,y0,x1-x0,y1-y0);g.restore()}else g.fillRect(a,b,c-a,d-b)}
 g.imageSmoothingEnabled=false;      // rund um die Karte dieselbe Farbe
 if(y0>0)g.fillRect(0,0,bw,y0);if(y1<bh)g.fillRect(0,y1,bw,bh-y1);if(x0>0)g.fillRect(0,Math.max(0,y0),x0,Math.min(bh,y1)-Math.max(0,y0));if(x1<bw)g.fillRect(x1,Math.max(0,y0),bw-x1,Math.min(bh,y1)-Math.max(0,y0))}
function bildZ(g,b,s,ox,oy){if(b.x>V[2]||b.x+b.w<V[0]||b.y>V[3]||b.y+b.h<V[1])return false;if(rAn&&!beruehrt(ox+b.x*s,oy+b.y*s,ox+(b.x+b.w)*s,oy+(b.y+b.h)*s))return false;
 var x0=Math.round(ox+b.x*s),y0=Math.round(oy+b.y*s),x1=Math.round(ox+(b.x+b.w)*s),y1=Math.round(oy+(b.y+b.h)*s);
 if(b.img){if(b.zuschnitt&&b._zi!==b.img)zuschnitt(b);var q=b._zq;if(q&&b._zi===b.img){if(q[2]>0){var kx=(x1-x0)/b.w,ky=(y1-y0)/b.h;g.drawImage(b.img,q[0],q[1],q[2],q[3],x0+q[0]*kx,y0+q[1]*ky,q[2]*kx,q[3]*ky)}}else g.drawImage(b.img,x0,y0,x1-x0,y1-y0)}else if(b.fuss){g.fillStyle='rgba(90,70,40,.55)';var fx0=Math.round(ox+b.fuss.x*s),fy0=Math.round(oy+b.fuss.y*s);g.fillRect(fx0,fy0,Math.round(ox+(b.fuss.x+b.fuss.w)*s)-fx0,Math.round(oy+(b.fuss.y+b.fuss.h)*s)-fy0)}   // Ersatzbild bis vorgezeichnet
 return true}
function figZ(g,f,s,ox,oy,t){var bw=f.bw||MASS*.6,bh=f.bh||MASS*1.5;if(f.x+bw<V[0]||f.x-bw>V[2]||f.fy-bh>V[3]||f.fy+(f.unten||10)<V[1])return false;if(rAn&&!beruehrt(ox+(f.x-bw)*s,oy+(f.fy-bh)*s,ox+(f.x+bw)*s,oy+(f.fy+(f.unten||10))*s))return false;
 g.setTransform(s,0,0,s,ox,oy);f.male(g,t);g.setTransform(1,0,0,1,0,0);return true}
function lebZ(g,l,s,ox,oy,t){var r=l.rect;if(r.x>V[2]||r.x+r.w<V[0]||r.y>V[3]||r.y+r.h<V[1])return false;if(rAn&&!beruehrt(ox+r.x*s,oy+r.y*s,ox+(r.x+r.w)*s,oy+(r.y+r.h)*s))return false;
 g.setTransform(s,0,0,s,ox,oy);l.male(g,Math.floor(t*l.fps)/l.fps);g.setTransform(1,0,0,1,0,0);return true}

// GB13: b.zuschnitt = festes Bild, das sich nicht mehr ändert: nur sein deckender Ausschnitt wird gezeichnet (einmal gesucht, höchstens ein großes Bild je Bild). Gleiche Abbildung wie vorher,
// nur ohne die durchsichtigen Ränder (Häuser hatten bis 73 % Rand). Notausschalter ?gb13=0, ?gb13z=0
var ZUSCHNITT=!/[?&]gb13z?=0\b/.test(root.location&&root.location.search||''),zsBild=-1;
function zuschnitt(b){if(!ZUSCHNITT||zsBild===L4.mess.n&&b.img.width*b.img.height>40000)return;zsBild=L4.mess.n;var c=b.img,w=c.width,h=c.height,d;b._zi=c;b._zq=null;
 try{d=c.getContext('2d').getImageData(0,0,w,h).data}catch(x){return}var x0=w,y0=h,x1=-1,y1=-1,x,y,i;
 for(y=0;y<h;y++){i=y*w*4+3;for(x=0;x<w;x++,i+=4)if(d[i]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;y1=y}}
 if(x1<0){b._zq=[0,0,0,0];return}if((x1-x0+1)*(y1-y0+1)<w*h*.95)b._zq=[x0,y0,x1-x0+1,y1-y0+1]}
// Für Werkzeuge: Ausschnitt in eine eigene Leinwand, optional nur bestimmte Kennungen, ohne Boden.
L4._render=function(g,o){var c=o.cam||cam;return render(g,{x:c.x,y:c.y,z:c.z},o.bw||g.canvas.width,o.bh||g.canvas.height,o.dpr||1,o.t||0,null,o.nur?new Set(o.nur):null,!!o.ohneBoden)};
L4.ausschnitt=L4._render;      // SPR1: klein gemaltes Stück Feld fürs Milchglas, ohne den Verwalter der Häuser (gebaeude.js ersetzt _render)
L4._ordnung=function(){sortieren(sortL);return{hinten:hintenL.map(function(o){return o.id}),sortiert:sortL.map(function(o){return o.id}),vorn:vornL.map(function(o){return o.id}),oben:obenL.map(function(o){return o.id})}};
L4.bilder=function(){return bilder};L4.figuren=function(){return figuren};L4.lebendes=function(){return lebenL};
L4.speicher=function(){var b=0;kacheln.forEach(function(k){if(k.c)b+=KACHEL*KACHEL*4});bilder.forEach(function(o){if(o.img)b+=(o.img.width||o.w)*(o.img.height||o.h)*4});return b};   // Bytes aller vorgezeichneten Bilder (Regel 5: höchstens 48 MB)

var mi={b:0,bi:0,f:0,l:0,z:0,an:0};
// Geänderte Flächen (Gerätepunkte): Bewegt sich nur Bewegtes, wird nur um Figuren (alte und neue Lage) und um Leben mit neuem Einzelbild neu gemalt.
// Vertrag: eine Figur malt nur in ihrem Kasten (x ± bw, fy − bh … fy + 10, oder f.unten statt 10), ein Leben nur in seinem rect. Ganz neu: Zoomen, Verschieben, Vorzeichnen, neue Dinge.
// UG8 (UNTERGRUND_FAHRPLAN.md): Raster der geänderten Stellen, Kästchen RZ × RZ Gerätepunkte. Überlappende Kästen zählen nur einmal, der Beschnitt besteht aus wenigen Rechtecken ohne
// Überlappung, und gezeichnet wird nur, was ein geändertes Kästchen berührt (vorher: alles im umschließenden Rechteck, ab 160 Kästen die ganze Karte). Notausschalter ?ug8=0 (auch ?ug=0): wie vorher.
// Weit herausgezoomt (Maßstab unter BAND_S Gerätepunkten je Weltpunkt, viele Figuren) malt jedes Bild nur eines von BAENDER waagrechten Bändern, der Rest bleibt vorgemerkt (rP): Sonst fasst ein Bild
// alle Figurenstreifen auf einmal an, Chromes Zeichenpuffer läuft mitten im Bild über und rastert sofort (gemessen 15 bis 20 ms). Bewegung dort also mit 30 / BAENDER Bildern je Sekunde.
// (TH10: ab 12 Figuren; eine Karte mit vielem Bewegtem, aber wenigen Figuren setzt die Schwelle selbst: L4.neu({bandAb}).)
var UG8=!/[?&]ug8?=0\b/.test(root.location&&root.location.search||''),RZ=16,RVOLL=.75,BAND_S=.7,BAND_N=o0.bandAb==null?12:o0.bandAb,BAENDER=3,band=0,bandB=1,rP=null,rOffen=0,rB=0,rH=0,rD=null,rAn=false,rK=null;
// VB2 (VOLLBILD_FAHRPLAN.md): Im Vollbild ist mehr Karte zu sehen. Fasst ein Bild mehr als rund 32 MB verschiedene Quellbilder an, läuft derselbe Zeichenpuffer über (gemessen: unabhängig von der
// Zeichenauflösung, 585 × 1266 so teuer wie 780 × 1688). Darum zählt die Leinwand mit, was sie anfasst (VBB, Bytes), und teilt ab BYTE_MAX in zwei bis drei Bänder, eines je Bildschirmbild
// statt alle in jedem zweiten: jede Stelle bewegt sich weiter mit rund 30 (drei Bänder: 20) Bildern je Sekunde, die Schärfe bleibt. Nur im Vollbild, Notausschalter ?vb2=0
var VBB=!!(UG8&&root.AT3VB&&root.AT3VB.an&&!/[?&]vb2=0\b/.test(root.location.search)),BYTE_MAX=24*1048576,byteB=0,byteNr=0,byteR=[0,0,0],bandZ=1;
function zaehlen(g){var o=g.drawImage,k='_vb'+(machen.nr=(machen.nr|0)+1);g.drawImage=function(im){if(im[k]!==byteNr){im[k]=byteNr;byteB+=im.width*im.height*4}return o.apply(g,arguments)}}
function bandWahl(voll){if(!VBB||voll||!byteB)return;byteR[bandZ>1?band%bandZ:0]=byteB;var s=0;for(var i=0;i<bandZ;i++){if(!byteR[i])return;s+=byteR[i]}   // erst entscheiden, wenn jedes Band einmal gemalt ist
 var z=s>BYTE_MAX*2?3:s>BYTE_MAX||bandZ>1&&s>BYTE_MAX*.8?2:1;if(z!==bandZ){bandZ=z;byteR[0]=byteR[1]=byteR[2]=0}}
function raster(a,n,bw,bh){var b=Math.ceil(bw/RZ),h=Math.ceil(bh/RZ),i,x,y,z=0;if(!rD||b!==rB||h!==rH){rB=b;rH=h;rD=new Uint8Array(b*h);rP=new Uint8Array(b*h);rK=new Float64Array(b*h*4)}
 for(i=0;i<n*4;i+=4){var x0=a[i]/RZ|0,x1=Math.min(b-1,(a[i+2]-.01)/RZ|0),y1=Math.min(h-1,(a[i+3]-.01)/RZ|0);for(y=a[i+1]/RZ|0;y<=y1;y++)for(x=x0;x<=x1;x++)rP[y*b+x]=1}
 var B=cam.z*dpr<BAND_S&&figuren.length>=BAND_N?BAENDER:bandZ,v=0,e=h;bandB=B;if(B>1){band=(band+1)%B;   // geteilt wird die sichtbare Karte, nicht die Leinwand (hochkant liegt sie nur in der Mitte)
  var ms=H*cam.z*dpr,mo=bh/2-cam.y*cam.z*dpr,ko=Math.max(0,Math.floor(mo/RZ)),ku=Math.min(h,Math.ceil((mo+ms)/RZ));v=band?ko+Math.floor((ku-ko)*band/B):0;e=band<B-1?ko+Math.floor((ku-ko)*(band+1)/B):h}
 rD.fill(0);rOffen=0;for(y=0;y<h;y++)for(x=0,i=y*b;x<b;x++,i++)if(rP[i]){if(y>=v&&y<e){rD[i]=1;rP[i]=0;z++}else rOffen++}
 return z/rD.length}
function rasterKaesten(bw,bh){var n=0,vor=0,x,y;for(y=0;y<rH;y++){var zA=n;for(x=0;x<rB;x++){if(!rD[y*rB+x])continue;var x0=x;while(x<rB&&rD[y*rB+x])x++;
   var l=x0*RZ,r=Math.min(bw,x*RZ),o=y*RZ,u=Math.min(bh,o+RZ),da=false;
   for(var j=vor;j<zA;j++){var q=j*4;if(rK[q]===l&&rK[q+2]===r&&rK[q+3]===o){rK[q+3]=u;da=true;break}}   // gleich breit wie die Zeile darüber: zusammenfassen
   if(!da){q=n*4;rK[q]=l;rK[q+1]=o;rK[q+2]=r;rK[q+3]=u;n++}}
  if(y%8===7)vor=n}return n}
function beruehrt(x0,y0,x1,y1){var a=Math.max(0,(x0-1)/RZ|0),b=Math.min(rB-1,(x1+1)/RZ|0),y=Math.max(0,(y0-1)/RZ|0),e=Math.min(rH-1,(y1+1)/RZ|0);
 for(;y<=e;y++)for(var x=a,q=y*rB;x<=b;x++)if(rD[q+x])return true;return false}
var KMAX=UG8?1024:160,altK=new Float64Array(KMAX*4),neuK=new Float64Array(KMAX*4),alleK=new Float64Array(KMAX*8),altN=0;
function kasten(a,n,x0,y0,x1,y1,bw,bh){if(n>=KMAX||x1<0||y1<0||x0>bw||y0>bh)return n;var q=n*4;a[q]=Math.max(0,Math.floor(x0)-2);a[q+1]=Math.max(0,Math.floor(y0)-2);a[q+2]=Math.min(bw,Math.ceil(x1)+2);a[q+3]=Math.min(bh,Math.ceil(y1)+2);return n+1}
// MF1: Eine Figur darf sagen, dass sie aussieht wie eben: f.gleich() = Kennung ihres Bilds (null = sie bewegt sich). Gleiche Kennung an gleicher Stelle: ihre Umgebung wird nicht neu gemalt.
// Ohne gleich() gilt sie wie bisher in jedem Bild als geändert. wach = sie ist zu sehen, der Takt läuft weiter (sonst liefen Fahnen und Laternen neben lauter Stehenden langsamer)
var wach=false,figN=0;      // figN = Kästen der Figuren: nur sie werden im nächsten Bild am alten Platz noch einmal gemalt. Versetztes Leben merkt sich seinen alten Platz selbst (UG8), vorher wurde jede geänderte Stelle doppelt gemalt
function ruht(f,fw,fh,fu,voll){var k=f.gleich(),r=f._r||(f._r={k:null,x:0,y:0,w:0,h:0,u:0}),g=k!==null&&k===r.k&&f.x===r.x&&f.fy===r.y&&fw===r.w&&fh===r.h&&fu===r.u;if(g)return!voll;
 r.alt=r.k!==null;r.ax=r.x;r.ay=r.y;r.aw=r.w;r.ah=r.h;r.au=r.u;r.k=k;r.x=f.x;r.y=f.fy;r.w=fw;r.h=fh;r.u=fu;return false}
function sammeln(t,voll){wach=false;var bw=cv.width,bh=cv.height,s=cam.z*dpr,ox=Math.round(bw/2-cam.x*s),oy=Math.round(bh/2-cam.y*s),n=0,i;
 for(i=0;i<figuren.length;i++){var f=figuren[i],fw=f.bw||MASS*.6,fh=f.bh||MASS*1.5;
  if(MF1&&UG8&&f.gleich){if(ruht(f,fw,fh,f.unten||10,voll)){if(!wach&&ox+(f.x+fw)*s>0&&ox+(f.x-fw)*s<bw&&oy+(f.fy+10)*s>0&&oy+(f.fy-fh)*s<bh)wach=true;continue}
   var q=f._r;if(q.alt&&!voll){q.alt=false;n=kasten(neuK,n,ox+(q.ax-q.aw)*s,oy+(q.ay-q.ah)*s,ox+(q.ax+q.aw)*s,oy+(q.ay+q.au)*s,bw,bh)}}
  n=kasten(neuK,n,ox+(f.x-fw)*s,oy+(f.fy-fh)*s,ox+(f.x+fw)*s,oy+(f.fy+(f.unten||10))*s,bw,bh)}
 figN=n;
 for(i=0;i<lebenL.length;i++){var l=lebenL[i],fi=Math.floor(t*l.fps),r=l.rect,w=UG8&&(l._x!==r.x||l._y!==r.y||l._w!==r.w||l._h!==r.h);if(!voll&&l._fi===fi&&!w)continue;l._fi=fi;
  if(w){if(!voll&&l._w)n=kasten(neuK,n,ox+l._x*s,oy+l._y*s,ox+(l._x+l._w)*s,oy+(l._y+l._h)*s,bw,bh);l._x=r.x;l._y=r.y;l._w=r.w;l._h=r.h}   // versetzt (Sprechblase, rollender Kopf): auch der alte Platz
  n=kasten(neuK,n,ox+r.x*s,oy+r.y*s,ox+(r.x+r.w)*s,oy+(r.y+r.h)*s,bw,bh)}
 for(i=0;i<stellen.length;i++){r=stellen[i];n=kasten(neuK,n,ox+r.x*s,oy+r.y*s,ox+(r.x+r.w)*s,oy+(r.y+r.h)*s,bw,bh)}stellen.length=0;
 return n}
// VB6 (ankunft.js): Liegt der Film ganz über dem Feld, wird nichts gemalt, was niemand sieht: nur vorzeichnen, höchstens zu.ms am Stück alle zu.alle ms. L4.verdeckt(null) = wieder normal
var zu=null,zuUhr=0;L4.verdeckt=function(o){zu=o||null;clearTimeout(zuUhr);zuUhr=0;neu()};
function verdecktBild(){arbeiten(zu.ms,[cam.x-cw/2/cam.z,cam.y-ch/2/cam.z,cam.x+cw/2/cam.z,cam.y+ch/2/cam.z]);dreck=true;if(!zuUhr)zuUhr=setTimeout(function(){zuUhr=0;planen()},schlange.length?zu.alle:200)}
function bild(ts){raf=0;if(!laeuft())return;if(zu){if(!zuUhr)verdecktBild();return}var an=figuren.length+lebenL.length>0;
 if(!dreck&&!schlange.length&&!stellen.length){if(!an)return;if(ts-letzt<1000/((VBB&&bandB===bandZ&&bandZ>1?FIG_FPS*2:FIG_FPS)+1)){planen();return}}
 if(VBB)bewegung();var abstand=ts-letzt;letzt=ts;var t=ts/1000,t0=jetzt(),vw=[cam.x-cw/2/cam.z,cam.y-ch/2/cam.z,cam.x+cw/2/cam.z,cam.y+ch/2/cam.z];
 var na=arbeiten(eileAn&&L4.eile()&&lueckeImBild()?Math.max(EILE_MS,Math.min(EILE_BIS,abstand*.5)):ARBEIT_MS,vw),t1=jetzt();if(na)dreck=true;
 var voll=dreck,nn=sammeln(t,voll),kn=0,fl=1,sichtAn;
 if(!voll){var a=0,i;for(i=0;i<altN*4;i++)alleK[i]=altK[i];for(i=0;i<nn*4;i++)alleK[altN*4+i]=neuK[i];kn=altN+nn;
  if(UG8){fl=kn||rOffen?raster(alleK,kn,cv.width,cv.height):0;if(fl>RVOLL||nn>=KMAX){voll=true;fl=1}else if(fl)kn=rasterKaesten(cv.width,cv.height);else kn=0}
  else{for(i=0;i<kn;i++)a+=(alleK[i*4+2]-alleK[i*4])*(alleK[i*4+3]-alleK[i*4+1]);fl=a/(cv.width*cv.height);if(fl>.5||kn>=KMAX){voll=true;fl=1}}}
 if(voll&&rOffen){rP.fill(0);rOffen=0}
 if(voll||kn){rAn=UG8&&!voll;byteNr++;byteB=0;try{sichtAn=render(g0,cam,cv.width,cv.height,dpr,t,mi,null,false,voll?null:UG8?rK:alleK,voll?0:kn)}finally{rAn=false}bandWahl(voll)}
 else{sichtAn=0;mi.b=mi.bi=mi.f=mi.l=0}
 var na2=MF1&&UG8?figN:nn;for(var k=0;k<na2*4;k++)altK[k]=neuK[k];altN=na2;
 var t2=jetzt();dreck=false;mi.fl=voll?1:fl;messen(mi,t1-t0,t2-t1);
 if(schlange.length||sichtAn||nn||rOffen||wach)planen();else if(an){clearTimeout(uhr);uhr=setTimeout(planen,200)}
 if(L4.nachBild)L4.nachBild(ts,gemalt())}      // SPR1: wer über dem Feld zeichnet (sprechblase.js), bekommt genau die gemalte Kamera, im selben Bild
var GM={ox:0,oy:0,s:1,dpr:1,cw:0,ch:0};function gemalt(){GM.dpr=dpr;GM.s=cam.z*dpr;GM.ox=Math.round(cv.width/2-cam.x*GM.s);GM.oy=Math.round(cv.height/2-cam.y*GM.s);GM.cw=cw;GM.ch=ch;return GM}
L4.ausstehend=function(){return !!raf&&dreck};      // SPR1: das Feld malt gleich neu
function messen(m,arb,ges){ring.flaeche[ri]=m.fl;ring.boden[ri]=m.b;ring.bilder[ri]=m.bi;ring.leben[ri]=m.l;ring.figuren[ri]=m.f;ring.arbeit[ri]=arb;ring.gesamt[ri]=ges;ri=(ri+1)%RING;rn=Math.min(RING,rn+1);
 var k;for(k in ring){var a=ring[k],s=0;for(var i=0;i<rn;i++)s+=a[i];M[k]=s/rn}M.max=Math.max(M.max,ges);M.n++;M.bilderZahl=m.z;M.figurenZahl=figuren.length;M.lebenZahl=lebenL.length;M.letzt=ges;M.baender=bandZ;M.quellMB=byteB/1048576}
L4.messNeu=function(){rn=0;ri=0;M.max=0;M.n=0};
function messAnzeige(){if(!messEl)return;messEl.hidden=false;messUhr=setInterval(function(){if(!laeuft())return;
 messEl.textContent='frame '+M.gesamt.toFixed(2)+' ms (max '+M.max.toFixed(1)+') · ground '+M.boden.toFixed(2)+' · images '+M.bilder.toFixed(2)+' ('+M.bilderZahl+') · life '+M.leben.toFixed(2)+' · figures '+M.figuren.toFixed(2)+' · redrawn '+Math.round(M.flaeche*100)+'% · prebake '+M.arbeit.toFixed(2)+' · '+(L4.speicher()/1048576).toFixed(1)+' MB'},500)}

// ── Start: Abschnitt vor opts.vor (sonst ans Ende von main), CSS aus demselben Ordner; mit opts.el (SL0) nur Rahmen und Leinwand darin ──
L4.start=function(o){if(gestartet)return L4;opt=o||{};var d=root.document,basis=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),v=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
 if(!d.getElementById('l4Css')){var l=d.createElement('link');l.id='l4Css';l.rel='stylesheet';l.href=basis+'ludus.css'+(v?'?v='+v:'');d.head.appendChild(l)}
 var sec;if(opt.el){sec=d.createElement('div');sec.className='l4rahmen '+(opt.klasse||'');sec.innerHTML='<canvas class="pixel l4cv" aria-label="'+ESC(opt.titel||'Map')+'"></canvas><div class="l4karte karte" hidden></div><div class="l4mess" hidden></div>';opt.el.appendChild(sec)}else{
 sec=d.createElement('section');sec.className='papier';sec.id='ludus4';
 sec.innerHTML='<div class="kopf"><h2>'+ESC(opt.titel||'Your Ludus')+'</h2><span class="uhrKnoepfe"><button class="knopf klein" id="l4Raus" aria-label="Zoom out">−</button><button class="knopf klein" id="l4Rein" aria-label="Zoom in">+</button></span></div>'+
  '<div class="l4rahmen"><canvas id="l4Cv" class="pixel" aria-label="Your ludus"></canvas><div class="l4karte karte" hidden></div><div class="l4mess" hidden></div></div>';
 if(opt.vor&&opt.vor.parentNode)opt.vor.parentNode.insertBefore(sec,opt.vor);else(d.querySelector('main')||d.body).appendChild(sec);
 sec.querySelector('#l4Raus').onclick=function(){L4.zoom(1/1.4)};sec.querySelector('#l4Rein').onclick=function(){L4.zoom(1.4)}}
 rahmen=sec;cv=sec.querySelector('canvas');g0=cv.getContext('2d',{alpha:false});if(VBB)zaehlen(g0);kartEl=sec.querySelector('.l4karte');messEl=sec.querySelector('.l4mess');
 kartEl.addEventListener('click',function(e){var b=e.target;if(b.classList.contains('l4zu'))karteZu();else if(b.classList.contains('l4welt')&&opt.oeffneWelt){karteZu();opt.oeffneWelt()}else if(b.classList.contains('l4unten'))L4.unten(kartEl.dataset.id)});
 eingabe();
 if(root.ResizeObserver){var ro=new root.ResizeObserver(groesse);ro.observe(cv);beob.push(ro)}else root.addEventListener('resize',groesse);
 if(root.IntersectionObserver){var io=new root.IntersectionObserver(function(es){sichtbar=es[es.length-1].isIntersecting;if(sichtbar)neu()});io.observe(cv);beob.push(io)}
 d.addEventListener('visibilitychange',sichtWechsel);
 gestartet=true;eileAb=jetzt();if(opt.zmax>0)zmax=opt.zmax;groesse();cam.z=opt.zoom||Math.max(zmin,Math.min(zmax,.55));if(opt.fokus)L4.fokus(opt.fokus);else{grenzen()}
 if(/[?&]sf=mess\b/.test(root.location&&root.location.search||''))messAnzeige();
 neu();return L4};
function sichtWechsel(){if(!root.document.hidden)neu()}
L4.laeuft=laeuft;
// SL0: Stillstand (wie verborgene Seite: nichts gerechnet, nichts gezeichnet; Teile mit eigener Schleife fragen L4.laeuft), Ende mit Freigabe, Leinwand für Eingaben
L4.ruhe=function(an){ruhend=!!an;if(!ruhend)neu();return ruhend};
L4._cv=function(){return cv};
L4.ende=function(){gestartet=false;if(raf&&root.cancelAnimationFrame)root.cancelAnimationFrame(raf);raf=0;clearTimeout(uhr);clearTimeout(bewUhr);bewUhr=0;flink=false;clearInterval(messUhr);
 beob.forEach(function(b){b.disconnect()});beob=[];if(root.document)root.document.removeEventListener('visibilitychange',sichtWechsel);
 kacheln.forEach(function(k){if(k.c){k.c.width=k.c.height=0;k.c=null}k.fertig=0});
 bilder.forEach(function(b){if(b._eigen&&b.img){b.img.width=b.img.height=0;b.img=null}});schlange.length=0;
 if(cv){cv.width=cv.height=0}if(rahmen&&rahmen.parentNode&&opt.el)rahmen.parentNode.removeChild(rahmen);cv=g0=rahmen=kartEl=messEl=null;return true};
return L4}
// MV0 (MARKT_FAHRPLAN.md): Das Feld reicht bis y 2048 (Markt vor dem Tor). Vier Kachelreihen gab es vorher schon, der Boden braucht nicht mehr Speicher. Notausschalter ?mv=0, ?mv0=0: 1600 wie vorher
var MV=!/[?&]mv0?=0\b/.test(root.location&&root.location.search||'');
var L4=root.L4=machen.erste=machen({h:MV?2048:1600});L4.MV=MV;
L4.neu=function(o){return machen(o||{})};   // SL0: weitere Instanz (Karten unter Tage); L4 bleibt die erste
})(typeof self!=='undefined'?self:this);
