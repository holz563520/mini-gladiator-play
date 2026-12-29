// WAS DIE DATEI TUT: Die Stadt hinter dem Hunderennen (HR4, HUNDERENNEN_FAHRPLAN.md): self.L4RENNSTADT. Nichts neu gemalt: Häuser, Stände, Gräber und Felder sind die Kampfkarten (kampfkarte/<id>.js),
// gemalt vom Hintergrundkern kampfkarte.js wie vor jedem Kampf; behalten wird davon nur der Streifen über der Strecke (BREIT × HOCH Bildpunkte), das große Bild ist sofort wieder weg.
//  buehne({art, ort, seed, licht}) → Promise auf eine Bühne S (erfüllt, sobald der erste Streifen da ist und die übrigen bestellt sind):
//    S.male(g, cam, W, y0, H, t)   Stadt und Sand; cam = linker Rand in Bildpunkten der Strecke, y0 = oberste sichtbare Zeile, t = Sekunden (Fahnen, Rauch und Flammen der Karten laufen weiter)
//    S.voraus(front)               beim Rennen je Bild: lädt den nächsten Abschnitt nach und gibt den vorigen frei (The Long Way Home: Markt → Dorf → Feld). Nie mehr als zwei Streifen.
//    S.mb(), S.frei(), S.ganz()    Speicher in MB, alles freigeben, wartet auf alle bestellten Streifen des Anfangs
// Schauplatz: große Stadt = Gasse und Markt, ort.klima 'dorf'|'kueste'|'schnee'|'wueste' tauscht die Karten (KLIMA). ort.zeit 'tag'|'abend'|'nacht' nimmt das Licht der Karten; Sand, Leute und Hunde werden mit tint() einmal angepasst.
// Leistung: je Bild höchstens drei Streifen, wenige kleine Bewegtbilder, zwei Sandkacheln. Ist ein Streifen noch nicht da, steht der vorige noch einmal da, nie eine Lücke (Regel 20).
(function(root){
'use strict';
var D=root.document,AT3=(D&&D.currentScript&&D.currentScript.src||'').replace(/rennen\/[^/]*$/,'')||'',V='?v=bb4fd3b1',Q=root.location&&root.location.search||'';
var BREIT=1440,HOCH=660,OBEN=20,SAUM=44,LINKS=250,SEIL=652,LEBEN=300000;      // BREIT ohne den ausgefransten Saum rechts; LEBEN: so viele Bytes darf ein einzelnes bewegtes Teil haben
// Abschnitte je Rennart: jede Liste = Karten, die sich in diesem Teil der Strecke abwechseln. 'gasse:2' = zweite Aufstellung derselben Karte
var PLAN={dash:[['gasse','gasse:2']],mile:[['gasse','markt']],long:[['markt','gasse'],['dorf','hof'],['grasland','hof:2']],weight:[['friedhof','friedhof:2']]};
var KLIMA={dorf:{gasse:'dorf',markt:'hof','gasse:2':'hof'},kueste:{gasse:'strand','gasse:2':'strand:2',grasland:'strand','hof:2':'strand:2'},schnee:{gasse:'schnee','gasse:2':'schnee:2',dorf:'schnee',hof:'schnee:2',grasland:'schnee','hof:2':'schnee:2'},wueste:{gasse:'wueste','gasse:2':'wueste:2',dorf:'wueste',hof:'wueste:2',grasland:'wueste','hof:2':'wueste:2'}};
var BIOM={grasland:13,strand:2,schnee:9,wueste:3},NATUR={dorf:1,hof:1,friedhof:1,grasland:1,strand:1,schnee:1,wueste:1};
function hash(n){n=(n^61)^(n>>>16);n=n+(n<<3);n^=n>>>4;n=Math.imul(n,0x27d4eb2d);n^=n>>>15;return(n>>>0)/4294967296}
function leinwand(w,h){var c=D.createElement('canvas');c.width=w;c.height=h;return c}
function platz(){return root.AT3FANGPLATZ?Promise.resolve():new Promise(function(ok,no){var s=D.createElement('script');s.src=AT3+'fangplatz.js'+V;s.onload=ok;s.onerror=function(){no(new Error('fangplatz.js'))};D.head.appendChild(s)})}
function beschreibung(name,seed,zeit){var F=root.AT3FANGPLATZ,a=name.split(':'),n=+(a[1]||1),s=(Math.imul((seed>>>0)+n*77,7919)>>>0),b=F.ORTE.indexOf(a[0])>=0?F.ort(a[0],0,s):{g:2,biom:BIOM[a[0]]||13,wasser:0,strasse:0,wald:0,fels:0,schnee:a[0]==='schnee'?1:0,seed:s};b.zeit=zeit;return b}
// Licht für alles, was nicht auf der Karte steht: Hunde und Leute bleiben auch nachts gut zu sehen
function tint(b){var L=root.AT3FANGPLATZ.lichtVon(b);return b.zeit==='tag'?null:[0,1,2].map(function(i){return Math.min(1,.3+.7*L[i])})}
function faerbe(c,L){if(!L)return c;var g=c.getContext('2d');g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=1;var h=leinwand(c.width,c.height),q=h.getContext('2d');q.drawImage(c,0,0);q.globalCompositeOperation='multiply';q.fillStyle='rgb('+L.map(function(v){return Math.round(v*255)}).join(',')+')';q.fillRect(0,0,c.width,c.height);q.globalCompositeOperation='destination-in';q.drawImage(c,0,0);g.clearRect(0,0,c.width,c.height);g.globalCompositeOperation='source-over';g.drawImage(h,0,0);g.restore();h.width=1;return c}
// Ein Streifen: Kampfkarte im Hintergrundkern malen, ausschneiden, Kern beenden
function streifen(b,halt){return new Promise(function(ok,no){var w,uhr=0;function weg(){clearTimeout(uhr);if(w){w.terminate();w=null}}
  // Wo rechts abschneiden? In der Gasse an einer Hauskante (dunkle senkrechte Linie), auf dem Markt zwischen zwei Ständen (graues Pflaster), sonst an fester Stelle
  function kante(bild){var a=b.ort,X=BREIT+90,n=2080-SAUM-X;if(a!=='gasse'&&a!=='markt')return LINKS;var c=leinwand(n,80),g=c.getContext('2d',{willReadFrequently:true}),d,x,y,i,best=1e9,wo=LINKS,S=[];g.drawImage(bild,X,a==='gasse'?150:180,n,160,0,0,n,80);d=g.getImageData(0,0,n,80).data;
   for(x=0;x<n;x++){var v=0;for(y=0;y<80;y++){i=(y*n+x)*4;v+=a==='gasse'?d[i]+d[i+1]+d[i+2]:Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2])}S.push(v)}
   for(x=8;x<n-8;x++){v=0;if(a==='gasse')v=S[x]+S[x+1];else for(i=-8;i<=8;i++)v+=S[x+i];if(v<best){best=v;wo=X+x+(a==='gasse'?2:0)-BREIT}}c.width=1;return wo&~1}
  function schneide(bild,leben,W0){var x=Math.max(0,Math.min(kante(bild),W0-BREIT-SAUM));
    return root.createImageBitmap(bild,x,OBEN,BREIT+SAUM,HOCH).then(function(s){if(bild.close)bild.close();
      var L=[];(leben||[]).forEach(function(T){var gut=!T.vorn&&T.bild.width*T.bild.height*4<=LEBEN&&T.x>=x&&T.x+T.b<=x+BREIT&&T.y>=OBEN&&T.y+T.h<=SEIL;if(gut)L.push({x:T.x-x,y:T.y-OBEN,b:T.b,h:T.h,n:T.n,fps:T.fps,pause:T.pause,bild:T.bild});else if(T.bild.close)T.bild.close()});
      return{bild:s,leben:L,natur:!!NATUR[b.ort||Object.keys(BIOM).filter(function(k){return BIOM[k]===b.biom})[0]],seed:b.seed}})}
  try{w=new root.Worker(AT3+'kampfkarte.js'+V)}catch(e){return no(e)}
  halt.push(weg);uhr=setTimeout(function(){weg();no(new Error('Kampfkarte zu langsam'))},40000);var notbild=null;
  w.onerror=function(e){weg();no(new Error(e.message||'kampfkarte.js'))};
  w.onmessage=function(e){var r=e.data;if(r.art==='fehler'){if(!r.ende)return;weg();if(notbild)schneideNot();else no(new Error(r.text));return}
   if(r.art==='ersatz'){notbild=r.bild;if(r.ende){weg();schneideNot()}return}
   weg();if(notbild&&notbild.close)notbild.close();['klein','vorn','vornK'].forEach(function(k){if(r[k]&&r[k].close)r[k].close()});['hoch','kram','leer'].forEach(function(k){(r[k]||[]).forEach(function(x){if(x.bild&&x.bild.close)x.bild.close()})});
   schneide(r.grund,r.leben,2080).then(ok,no)};
  // Ohne neue Karte (?kf=0, Fehler): die alte Machart, 1040 breit, doppelt groß
  function schneideNot(){root.createImageBitmap(notbild,0,0,notbild.width,notbild.height,{resizeWidth:2080,resizeHeight:1440,resizeQuality:'pixelated'}).then(function(g){notbild.close();return schneide(g,[],2080)}).then(ok,no)}
  w.postMessage({b:b,v:V,suche:Q})})}
// Sand auf der Straße: eine Kachel 1024 breit, im Punktraster des Spielfelds (2 × 2), darum in halber Größe gemerkt; samt Pfoten, Stroh, Steinen und den gestreuten Linien der acht Spuren
var SW=512,SH=180;
function sand(L,linien){var c=leinwand(SW,SH),g=c.getContext('2d'),T=['#8d6d45','#a5814f','#b8935c','#c8a469','#d6b67b','#e3c68e'],x,y,i,q,v,w,TAU=Math.PI*2;
 for(y=0;y<SH;y++)for(x=0;x<SW;x++){v=hash(x*7+y*613);w=Math.sin(x/SW*TAU*4+Math.sin(y*.11)*2)+Math.sin(y*.21+x/SW*TAU);var rand=y<9?(9-y)/9:0;if(hash(x*31+y*17)<rand*1.1)continue;g.fillStyle=T[Math.max(0,Math.min(5,Math.floor(2.5+w*.55+(v-.5)*2.2)))];g.fillRect(x,y,1,1)}
 for(i=0;i<230;i++){x=Math.floor(hash(i*91)*(SW-12));y=12+Math.floor(hash(i*17+3)*(SH-18));q=hash(i*5);
  if(q<.5){g.fillStyle='#7d5f3a';[[0,0],[2,-1],[4,0],[2,2]].forEach(function(p){g.fillRect(x+p[0],y+p[1],1,1)})}else if(q<.78){g.fillStyle=q<.65?'#e8cf7a':'#c9a84e';w=3+hash(i)*6;for(v=0;v<w;v++)g.fillRect(x+v,Math.round(y+v*(hash(i*3)-.5)),1,1)}
  else if(q<.95){g.fillStyle='#6d5a48';g.fillRect(x,y,3,2);g.fillStyle='#9a8670';g.fillRect(x,y,2,1)}else{g.fillStyle='#e9dfc4';g.fillRect(x,y,6,1);g.fillRect(x-1,y-1,2,1);g.fillRect(x-1,y+1,2,1);g.fillRect(x+5,y-1,2,1);g.fillRect(x+5,y+1,2,1)}}      // Knochen
 g.fillStyle='rgba(247,240,222,.75)';linien.forEach(function(ly,i){for(q=0;q<73;q++)if(hash(q*13+i*77)>.22)g.fillRect(q*7,ly+(hash(q+i*9)<.3?1:0),Math.min(3+Math.floor(hash(q*3+i)*4),SW-q*7),1)});
 return faerbe(c,L)}

function buehne(o){o=o||{};var ort=o.ort||{},art=PLAN[o.art]?o.art:'mile',zeit=/^(tag|abend|nacht)$/.test(ort.zeit)?ort.zeit:'tag',K=KLIMA[ort.klima]||{},TEILE=PLAN[art].map(function(T){return T.map(function(n){return K[n]||n})}),
  LAENGE=o.pixel||14400,HALT=[],DA={},BEST={},tot=false,SAND=null,KACHEL={},abschnitt=-1,licht=null,fehler=null,letzte=null;
 function hol(n){if(BEST[n]||tot)return BEST[n]||Promise.reject(new Error('weg'));return BEST[n]=streifen(beschreibung(n,o.seed||1,zeit),HALT).then(function(s){if(tot||!BEST[n]){loese(s);return null}DA[n]=s;if(!letzte)letzte=n;return s})}
 function loese(s){if(!s)return;if(s.bild.close)s.bild.close();s.leben.forEach(function(l){if(l.bild.close)l.bild.close()})}
 function lass(n){delete BEST[n];if(DA[n]){loese(DA[n]);delete DA[n];if(letzte===n)letzte=Object.keys(DA)[0]||null}}
 var N=Math.ceil((LAENGE+3200)/BREIT)+1;
 // Welche Karte liegt auf Kachel k? Abschnitt nach der Lage, darin reihum
 function abschnittVon(k){return Math.max(0,Math.min(TEILE.length-1,Math.floor(k/(N-1)*TEILE.length)))}
 function wunsch(k){var a=abschnittVon(k),T=TEILE[a];return T[((k%T.length)+T.length)%T.length]}
 // Einmal gelegt, bleibt eine Kachel, wie sie ist, solange sie zu sehen ist; fehlt der Streifen noch, liegt der letzte noch einmal da
 function kachel(k){var n=KACHEL[k];if(n&&DA[n])return n;n=wunsch(k);if(!DA[n])n=DA[KACHEL[k-1]]?KACHEL[k-1]:letzte;KACHEL[k]=n;return n}
 // Nächster Abschnitt: erst die Karte freigeben, die gerade niemand sieht, dann die neue holen. So liegen nie mehr als zwei Streifen im Speicher; bis die neue da ist, steht die andere noch einmal da
 var K0=0,K1=0;
 function voraus(front){var a=abschnittVon(Math.max(0,Math.floor(front/BREIT)+2)),neu=TEILE[a].filter(function(n){return !BEST[n]})[0],i,da;for(i in KACHEL)if(+i<K0-1)delete KACHEL[i];if(!neu)return;
  da=Object.keys(BEST);if(da.length>=2){var zu={};for(i=K0;i<=K1;i++)if(KACHEL[i])zu[KACHEL[i]]=1;var alt=da.filter(function(n){return DA[n]&&!zu[n]&&TEILE[a].indexOf(n)<0})[0];if(!alt)return;lass(alt)}
  hol(neu).catch(function(e){fehler=e;TEILE[a]=TEILE[a].filter(function(n){return n!==neu});if(!TEILE[a].length)TEILE[a]=[letzte]})}
 function male(g,cam,W,y0,H,t){var k0=Math.floor(cam/BREIT),k1=Math.floor((cam+W-1)/BREIT),k,h=Math.min(HOCH,H+y0)-y0,x,i;K0=k0;K1=k1;
  g.imageSmoothingEnabled=false;
  if(h>0)for(k=k1;k>=k0;k--){var n=kachel(k),s=DA[n];x=k*BREIT-cam;if(!s){g.fillStyle='#4a3c30';g.fillRect(x,0,BREIT,h);continue}
   g.drawImage(s.bild,0,y0,BREIT,h,x,0,BREIT,h);
   // Naht: der Boden der linken Karte franst in die rechte aus, damit keine gerade Kante über das Pflaster läuft
   if(k<k1){var ab=s.natur?0:390;for(i=ab;i<HOCH;i+=6){if(i+6<=y0)continue;var l=Math.floor(hash(i*7+k*131)*hash(i*3+k)*SAUM)&~1;if(l>1)g.drawImage(s.bild,BREIT,i,l,6,x+BREIT,i-y0,l,6)}}
   for(i=0;i<s.leben.length;i++){var T=s.leben[i];if(x+T.x>W||x+T.x+T.b<0||T.y+T.h<y0)continue;var d=T.n/T.fps,p=(t+7+hash(i*9+(s.seed&1023))*7)%(d+T.pause),f=p<d?Math.floor(p*T.fps):0;g.drawImage(T.bild,f*T.b,0,T.b,T.h,x+T.x,T.y-y0,T.b,T.h)}}
  if(SAND)for(x=-(((cam%1024)+1024)%1024);x<W;x+=1024)g.drawImage(SAND,x,SEIL-y0,1024,SH*2)}
 function mb(){var n=SAND?SW*SH*4:0;Object.keys(DA).forEach(function(k){var s=DA[k];n+=s.bild.width*s.bild.height*4;s.leben.forEach(function(l){n+=l.bild.width*l.bild.height*4})});return n/1048576}
 function frei(){tot=true;HALT.forEach(function(f){f()});Object.keys(DA).forEach(lass);BEST={};if(SAND){SAND.width=SAND.height=1;SAND=null}}
 var S={male:male,voraus:voraus,mb:mb,frei:frei,licht:function(){return licht},streifen:function(){return Object.keys(DA)},fehler:function(){return fehler},ganz:function(){return Promise.all(TEILE[0].map(hol)).then(function(){return S})}};
 return platz().then(function(){if(tot)throw new Error('weg');licht=tint(beschreibung(TEILE[0][0],o.seed||1,zeit));SAND=sand(licht,o.linien||[]);return hol(TEILE[0][0])}).then(function(){if(TEILE[0][1])hol(TEILE[0][1]).catch(function(e){fehler=e});return S})}
root.L4RENNSTADT={buehne:buehne,faerbe:faerbe,hash:hash,leinwand:leinwand,BREIT:BREIT,SEIL:SEIL,PLAN:PLAN};
})(typeof self!=='undefined'?self:this);
