// WAS DIE DATEI TUT: „Besucher-Lasttest“ im AT3-Master-Editor (Menü Welt & Bau; erst beim Antippen geladen). Riesenpark aus K × K Grand-Circuit-Parks
// (Masterplan Stufe 4 auf dem Probegelände „weit“, gerechnet im Weltkern), 500 bis 50.000 Besucher per Regler, gerechnet im eigenen Hintergrundkern
// (besucherlast.js, 10 Schritte/s, Positionen übertragen statt kopiert). Gezeichnet wird je Bild in einen einzigen Pixelpuffer: Hintergrund einmal je
// Ansicht vorgezeichnet (Regel 20: beim Bild keine neue Arbeit dafür), Besucher als kleine Pixelpunkte, beim Hineinzoomen als kleine Figurenpunkte,
// nur die sichtbaren, zwischen den Schritten geglättet. Angezeigt: Bilder je Sekunde, Zeichenzeit je Bild, Rechenzeit je Schritt im Kern, sichtbare Besucher.
// Nur Test, kein Spielstand. Bedienung deutsch (Regel 10). Zum Messen am Handy oder mit gedrosselter CPU (Entwicklertools) öffnen.
(function(){
'use strict';
var FARBE={0:[86,112,58],1:[205,185,138],2:[201,134,42],3:[154,138,106]},BAU={attraktion:[106,42,26],bude:[160,80,42],tuer:[58,58,58]};
var KLEID=[[150,40,30],[40,70,140],[60,110,50],[170,140,40],[110,60,120],[200,200,190],[90,70,50],[40,40,40]];
function rgba(c){return(255<<24)|(c[2]<<16)|(c[1]<<8)|c[0]}
window.AT3_BESUCHERLAST={aufbauen:function(el){
 return Promise.all(['gebaeuderegeln.js','pfadsinn.js','parkgrundriss.js','masterplan.js','besucherlast.js','daten/parkgrundriss.json','daten/gebaeuderegeln.json','daten/gebaeude.json','daten/wegklassen.json','daten/masterplan.json']
  .map(function(f){return AT3ED.lade('welt',f)})).then(function(x){
  var PG=window.AT3PARK,MP=window.AT3MASTER,BL=window.AT3LAST,C={P:x[5],R:x[6],KAT:x[7].gebaeude,W:x[8],M:x[9]};
  el.innerHTML='<h3>Besucher-Lasttest</h3><p class="leise">Riesenpark aus mehreren Grand-Circuit-Parks (Masterplan Stufe 4) mit Straßen dazwischen. Die Besucher laufen in einem eigenen Hintergrundkern, '+
   'gezeichnet wird nur, was sichtbar ist, in einen einzigen Bildpuffer. Regler hochziehen und auf die Zahlen achten: unter 16 ms Zeichenzeit je Bild bleibt es flüssig (60 Bilder/s), unter 33 ms noch spielbar. '+
   'Ehrlich gemessen am Handy oder mit gedrosselter CPU. Nur Test mit Pixelpunkten statt der Originalgrafik; die Fassung mit echter Kartenansicht, Gebäuden und Besucherfiguren ist Schritt N12e0, die echten Parkbesucher kommen mit N12e.</p>'+
   '<div class="wZeile">Besucher <input id="blN" type="range" min="500" max="50000" step="500" value="3000" style="width:14em"> <b id="blZahl">3000</b>'+
   ' · Park <select id="blK"><option value="2">2 × 2</option><option value="3" selected>3 × 3</option><option value="4">4 × 4</option><option value="6">6 × 6</option><option value="8">8 × 8</option></select>'+
   ' · Zoom <button class="knopf" id="blAus">−</button> <button class="knopf" id="blEin">+</button></div>'+
   '<canvas id="blBild" class="pixel" style="width:100%;max-width:720px;touch-action:none;border:3px solid var(--rand);image-rendering:pixelated;cursor:grab"></canvas>'+
   '<p id="blWerte" class="leise">Der Baumeister zählt die Köpfe …</p>';
  var cv=el.querySelector('#blBild'),werte=el.querySelector('#blWerte'),rg=el.querySelector('#blN'),zahl=el.querySelector('#blZahl'),kSel=el.querySelector('#blK');
  var VW=Math.max(240,Math.min(720,el.clientWidth||360)),VH=Math.round(VW*0.62);cv.width=VW;cv.height=VH;
  var c=cv.getContext('2d'),img=c.createImageData(VW,VH),buf=new Uint32Array(img.data.buffer),bg=null,G=null,base=null,vx=0,vy=0,s=2,
   kern=null,alt=null,neu=null,tNeu=0,typ=null,n=0,kernMs=0,takte=0,bilder=0,zeichen=0,t1=performance.now(),lauft=true,frei=[0,0,0],sicht=0,stand={};
  var KL=KLEID.map(rgba),KOPF=rgba([224,184,140]);
  function park(K,fertig){werte.textContent='Der Baumeister zeichnet '+(K*K)+' Parks …';
   var wk=new Worker('weltkern.js'+location.search),M=MP.muster('weit');
   wk.onmessage=function(m){if(m.data.art!=='masterplan')return;wk.terminate();var e=m.data.erg||MP.rechnen(M,C),v=e&&e.stufen&&e.stufen[3]&&e.stufen[3].vorschlag;
    if(!v){werte.textContent='Kein Grand Circuit gefunden.';return}fertig(BL.gelaende(v,K,PG))};
   wk.postMessage({art:'masterplan',id:1,auftrag:{w:M.w,h:M.h,g:M.g,erd:M.erd}})}
  function grund(){base=document.createElement('canvas');base.width=G.w;base.height=G.h;var bc=base.getContext('2d'),bi=bc.createImageData(G.w,G.h),b32=new Uint32Array(bi.data.buffer),i;
   for(i=0;i<G.w*G.h;i++)b32[i]=rgba(FARBE[G.lauf[i]]||FARBE[0]);
   G.bauten.forEach(function(r){var f=rgba(BAU[r.art]||BAU.tuer);for(var y=r.y;y<r.y+r.h;y++)for(var x=r.x;x<r.x+r.w;x++)if(x>=0&&y>=0&&x<G.w&&y<G.h)b32[y*G.w+x]=f});
   bc.putImageData(bi,0,0)}
  function ansicht(){vx=Math.max(0,Math.min(Math.max(0,G.w-VW/s),vx));vy=Math.max(0,Math.min(Math.max(0,G.h-VH/s),vy));
   var t=document.createElement('canvas');t.width=VW;t.height=VH;var tc=t.getContext('2d');tc.fillStyle='#2a2418';tc.fillRect(0,0,VW,VH);tc.imageSmoothingEnabled=false;
   tc.drawImage(base,-vx*s,-vy*s,G.w*s,G.h*s);bg=new Uint32Array(tc.getImageData(0,0,VW,VH).data.buffer)}
  function rect(x,y,w,h,f){if(x<0){w+=x;x=0}if(y<0){h+=y;y=0}if(x+w>VW)w=VW-x;if(y+h>VH)h=VH-y;for(var j=0;j<h;j++){var o=(y+j)*VW+x;for(var i=0;i<w;i++)buf[o+i]=f}}
  function bild(){if(!lauft)return;requestAnimationFrame(bild);if(!bg||!neu)return;var t0=performance.now();buf.set(bg);
   var A=alt&&alt.length===neu.length?alt:neu,fr=Math.min(1,(t0-tNeu)/100),N=neu.length>>1,k=s/16,sv=0,i;
   var fh=s>=16?9:s>=8?5:s>=4?3:0,fw=s>=16?5:s>=8?3:1;
   for(i=0;i<N;i++){var X=A[2*i]+(neu[2*i]-A[2*i])*fr,Y=A[2*i+1]+(neu[2*i+1]-A[2*i+1])*fr,px=(X*k-vx*s)|0,py=(Y*k-vy*s)|0;
    if(px<-6||py<-10||px>=VW+6||py>=VH+2)continue;sv++;var f=KL[typ?typ[i]&7:0];
    if(s<=1){if(px>=0&&py>=0&&px<VW&&py<VH)buf[py*VW+px]=f}else if(s===2)rect(px-1,py-1,2,2,f);
    else{rect(px-(fw>>1),py-fh,fw,fh,f);var kh=Math.max(1,fh/3|0);rect(px-(fw>>1),py-fh-kh,fw,kh,KOPF)}}
   c.putImageData(img,0,0);zeichen+=performance.now()-t0;bilder++;sicht=sv;
   if(t0-t1>=1000){var fps=bilder*1000/(t0-t1),zm=zeichen/Math.max(1,bilder);stand={fps:fps,zeichenMs:zm,kernMs:kernMs,takte:takte,n:n,sichtbar:sv,park:G.w+' × '+G.h};
    werte.innerHTML='<b>'+fps.toFixed(0)+' Bilder/s</b> · Zeichnen '+zm.toFixed(1)+' ms je Bild · Kern '+kernMs.toFixed(1)+' ms je Schritt ('+takte+' Schritte/s) · '+n+' Besucher, '+sv+' sichtbar · Park '+G.w+' × '+G.h+' Felder · '+
     (zm<16?'flüssig. Der Baumeister fordert mehr Besucher.':zm<33?'noch spielbar. Der Erfinder nennt es „gemütlich“.':'zäh. Die Besucher bemerken es nicht, du schon.');
    window.AT3_BESUCHERLAST.stand=stand;bilder=0;zeichen=0;takte=0;t1=t0}}
  function start(){if(kern)kern.terminate();kern=new Worker('besucherlast.js'+location.search);alt=neu=null;
   kern.onmessage=function(m){var d=m.data;if(d.art==='typ')typ=d.typ;else if(d.art==='pos'){alt=neu;neu=d.xy;tNeu=performance.now();n=d.n;kernMs=kernMs*0.8+d.ms*0.2;takte++}};
   kern.postMessage({art:'start',w:G.w,h:G.h,lauf:G.lauf,n:+rg.value,seed:7})}
  function laden(){park(+kSel.value,function(g){G=g;grund();vx=G.w/2-VW/s/2;vy=G.h/2-VH/s/2;ansicht();start()})}
  rg.oninput=function(){zahl.textContent=rg.value;if(kern)kern.postMessage({art:'anzahl',n:+rg.value})};
  kSel.onchange=laden;
  function zoom(f){if(!G)return;var mx=vx+VW/s/2,my=vy+VH/s/2;s=Math.max(1,Math.min(16,s*f));vx=mx-VW/s/2;vy=my-VH/s/2;ansicht()}
  el.querySelector('#blEin').onclick=function(){zoom(2)};el.querySelector('#blAus').onclick=function(){zoom(.5)};
  var zug=null;cv.onpointerdown=function(e){zug=[e.clientX,e.clientY,vx,vy];cv.setPointerCapture(e.pointerId)};
  cv.onpointermove=function(e){if(!zug||!G)return;var q=VW/cv.getBoundingClientRect().width;vx=zug[2]-(e.clientX-zug[0])*q/s;vy=zug[3]-(e.clientY-zug[1])*q/s;ansicht()};
  cv.onpointerup=cv.onpointercancel=function(){zug=null};
  // Aufräumen, sobald das Menü verlassen wird (kein Kern läuft weiter)
  var wach=setInterval(function(){if(!document.body.contains(cv)){lauft=false;clearInterval(wach);if(kern)kern.terminate()}},1000);
  window.AT3_BESUCHERLAST.zoom=zoom;laden();requestAnimationFrame(bild)})}};
})();
