'use strict';
// WAS DIE DATEI TUT: Editor-Reiter „Weltgrafik“ für echte Tiere (ST6 Stier, 30.11.2026; gebaut für Bär und Katze mit): zeigt die AT3-64-Bilder eines Tiers aus der Kartei
// (Kennungen mit gemeinsamem Anfang, z. B. „stier-“): Kartenansicht in 4 Richtungen, Schritt- und Zugbilder, First Person nah und fern, Karren vorn/hinten,
// dazu einen Probeboden 4 × 4 Felder (Gras, Weg) mit Nachbarn, Farbzahl, Dateigröße, Stand und Ampel der Messung im Prüfstand und eigene Zeichenzeit.
// Erzeugt werden die Bilder mit tools/at3-tier-welt.cjs (Stier: tools/at3-stier.cjs), gemessen und übernommen im Prüfstand des Master-Editors.
// Aufruf: TIER_WELT.reiter(behälter, {praefix:'stier-', basis:'at3/', titel:'Stiere und Ochsen'}). Lädt at3/at3-64.js selbst nach, nur beim ersten Öffnen.
(()=>{
const TW=window.TIER_WELT={};const el=(t,a={},h='')=>{const e=document.createElement(t);Object.assign(e,a);if(h)e.innerHTML=h;return e;};
const lade=src=>new Promise((ok,no)=>{const s=el('script',{src});s.onload=ok;s.onerror=no;document.head.append(s);});
const json=u=>fetch(u,{cache:'no-store'}).then(r=>r.json());
TW.reiter=async function(box,o){const B=o.basis||'at3/';if(!window.AT3_64)await lade(B+'at3-64.js');const S=window.AT3_64,PAL=S.PALETTE;
 box.innerHTML='<p class="hinweis">Lädt die Kartei …</p>';
 const kartei=await json(B+'kartei/objekte.json'),texte=(await json(B+'kartei/text-en.json')).texte,budgets=await json(B+'kartei/budgets.json');
 const ids=kartei.objekte.filter(e=>e.id.startsWith(o.praefix)).map(e=>e.id);const obj={};await Promise.all(ids.map(async id=>{obj[id]=await json(B+'kartei/obj/'+id+'.json')}));
 const hilf={gras:(await json(B+'kartei/obj/boden-gras.json')).bild,weg:(await json(B+'kartei/obj/boden-weg.json')).bild,figur:await json(B+'kartei/obj/figur-arbeiter.json')};
 box.innerHTML='';
 const kopf=el('div',{className:'reihe'}),wahl=el('select'),zoom=el('select'),info=el('div',{className:'hinweis'}),bild=el('canvas',{className:'buehne'}),boden=el('canvas',{className:'buehne'}),mess=el('div',{className:'hinweis'});
 ids.forEach(id=>wahl.append(el('option',{value:id},id+' · '+obj[id].name)));[2,3,4,6].forEach(z=>zoom.append(el('option',{value:z,selected:z===3},z+'×')));
 const knopf=el('button',{},'Zeichenzeit messen');
 kopf.append(el('b',{},o.titel||'Weltgrafik'),wahl,el('span',{},'Zoom'),zoom,knopf);
 box.append(el('p',{className:'hinweis'},'AT3-64-Bilder aus der Kartei, erzeugt aus demselben Zeichner wie in der Arena (Werkzeug '+(o.werkzeug||'tools/at3-tier-welt.cjs')+'). Jede Kartenrichtung ist eine eigene Ansicht, nichts ist gespiegelt. Unten: Probeboden mit Nachbarn (alle Objekte des Tiers, mehrfach, auf Gras und Weg).'),
  kopf,info,bild,el('h2',{},'Probeboden 4 × 4 Felder'),boden,mess);
 const farben=L=>{const n=new Set();L.forEach(b=>b&&b.z&&b.z.forEach(r=>{for(const c of r)if(c!==S.LEER)n.add(c)}));return n.size};
 function ansichten(oo){const L=[[oo.bild,'Karte 1 rechts unten']];for(let r=1;r<4;r++)L.push([S.richtungsBild(oo,r),'Karte '+(r+1)+' '+['','links unten','rechts oben','links oben'][r]]);
  (oo.fp.posen||[]).forEach((p,i)=>{L.push([p.vorn,(oo.id.endsWith('-zug')?'Zug':'Schritt')+' '+(i+1)+' vorn']);L.push([p.hinten,(oo.id.endsWith('-zug')?'Zug':'Schritt')+' '+(i+1)+' hinten'])});
  if(oo.fp.vorn&&oo.fp.vorn.z)L.push([oo.fp.vorn,'FP kommt']);if(oo.fp.hinten&&oo.fp.hinten.z)L.push([oo.fp.hinten,'FP fährt weg']);
  L.push([oo.fp.nah&&oo.fp.nah.z?oo.fp.nah:oo.bild,'FP nah']);L.push([oo.fp.fern,'FP fern']);return L.filter(x=>x[0]&&x[0].z)}
 function zeichne(){const oo=obj[wahl.value],Z=+zoom.value,L=ansichten(oo),c=bild,gc=S.zuCanvas(hilf.gras,PAL);
  const hh=Math.max(...L.map(x=>x[0].h))*Z+16*Z+30;let w=0;L.forEach(x=>{x.x=w;x.w=Math.max(x[0].w*Z,64*Z)+8;w+=x.w});c.width=Math.max(w,400);c.height=hh;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
  x.fillStyle='#1b1712';x.fillRect(0,0,c.width,c.height);
  for(const it of L){const b=it[0],fp=/^FP/.test(it[1]),fx=it.x+(it.w-8)/2,fy=hh-22-(fp?4:16*Z);
   if(fp){x.fillStyle='#6b5a3c';x.fillRect(it.x,fy,it.w-8,hh-22-fy)}else x.drawImage(gc,fx-32*Z,fy-16*Z,64*Z,32*Z);
   x.drawImage(S.zuCanvas(b,PAL),fx-b.ax*Z,fy-b.ay*Z,b.w*Z,b.h*Z);x.fillStyle='#bba98a';x.font='11px sans-serif';x.fillText(it[1]+' · '+b.w+'×'+b.h,it.x,hh-6)}
  const m=oo.messung,am=m?S.bewerte(m,budgets,oo.kat,oo.id).ampel:'–';
  info.innerHTML='<b>'+oo.name+'</b> ('+oo.kat+', Typ '+oo.typ+', Fassung '+oo.version+') · Stand <b>'+oo.status+'</b> · Ampel im Prüfstand <b>'+am+'</b>'+(m?' (Karte '+m.karte.slice(-1)[0].n+' Stück '+m.karte.slice(-1)[0].p95.toFixed(1)+' ms, '+m.datum+')':'')+
   ' · '+farben(L.map(x=>x[0]))+' Farben · Datei '+S.dateiBytes(oo)+' B<br>'+(texte[oo.id+'.info']||'')}
 function probe(){const Z=2,FW=64,FH=32,n=4,c=boden,ox=n*FW/2+10,oy=40;c.width=(n*FW+20)*Z;c.height=(n*FH+70)*Z;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle='#1b1712';x.fillRect(0,0,c.width,c.height);
  const pos=(i,j)=>[ox+(i-j)*FW/2,oy+(i+j)*FH/2],gc=S.zuCanvas(hilf.gras,PAL),wc=S.zuCanvas(hilf.weg,PAL);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const[p,q]=pos(i,j);x.drawImage(j===3?wc:gc,(p-FW/2)*Z,q*Z,FW*Z,FH*Z)}
  const L=ids.filter(id=>!/^(karren|grossgespann)$/.test(obj[id].kat)).slice(0,8),set=[];L.forEach((id,k)=>set.push({i:.4+(k%4)*.9+(k>3?.45:0),j:.4+Math.floor(k/4)*1.2+(k%2)*.3,b:S.richtungsBild(obj[id],k%4)}));
  const kar=ids.filter(id=>/^(karren|grossgespann)$/.test(obj[id].kat));kar.forEach((id,k)=>set.push({i:.6+k*1.3,j:3.5,b:S.richtungsBild(obj[id],k%2?3:0)}));set.push({i:3.6,j:1.6,b:hilf.figur.bild});
  set.sort((a,b)=>(a.i+a.j)-(b.i+b.j)).forEach(s=>{const[p,q]=pos(s.i,s.j),b=s.b;x.drawImage(S.zuCanvas(b,PAL),(p-b.ax)*Z,(q+FH/2-b.ay)*Z,b.w*Z,b.h*Z)})}
 knopf.onclick=()=>{const oo=obj[wahl.value],cv=el('canvas');cv.width=800;cv.height=600;const x=cv.getContext('2d'),L=[0,1,2,3].map(r=>S.zuCanvas(S.richtungsBild(oo,r),PAL));
  const N=500,t0=performance.now();for(let k=0;k<20;k++)for(let i=0;i<N;i++){const b=L[i&3];x.drawImage(b,(i*37)%760,(i*53)%560)}const ms=(performance.now()-t0)/20;
  mess.textContent='Zeichenzeit hier (ohne Drosselung): '+N+' Stück '+ms.toFixed(2)+' ms je Bild. Das zählt nur zur Orientierung; übernommen wird mit der Messung im Prüfstand (4× gedrosselt, Master-Editor → Prüfen).'};
 wahl.onchange=zeichne;zoom.onchange=zeichne;zeichne();probe();};
})();
