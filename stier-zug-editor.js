'use strict';
// WAS DIE DATEI TUT: Stier-Editor, Reiter Zug (ST5, 07.12.2026): Teststrecke mit Karren für zwei Gespanne nebeneinander (Rasse, Stier/Ochse, einzeln oder Paar am Doppeljoch),
// Ladung, Boden und Steigung wählbar; Anziehen, Zug, Bocken, Rast und „zu schwer“ als echte Bewegung aus stier-zug.js; Tempo, Ermüdung, Rastbedarf, Bocken, Heu und Strecke je Tag.
// Darunter die Karte: dasselbe Gespann fährt mit den Weltbildern der Kartei (ST6: -zug, -gespann, stier-karren) eine Runde auf dem Weg, angeschlossen über STIER.Z.weltBilder.
// Wird erst beim Öffnen des Reiters geladen (Notausschalter ?stierZug=0 blendet den Reiter aus). Bedienung Deutsch, Inhalte der Tiere Englisch.
(()=>{
const S=window.STIER,Z=S.Z,$=id=>document.getElementById(id),el=(t,a={},h='')=>{const e=document.createElement(t);Object.assign(e,a);if(h)e.innerHTML=h;return e;};
const FORM={bull:'Stier',ox:'Ochse'},n1=x=>(+x).toFixed(1).replace('.',','),n2=x=>(+x).toFixed(2).replace('.',',');
const ZE={bahnen:[],pause:false,schritt:0,load:null,welt:null,aus:false,ms:null};S.zugEditor=ZE;
const VOR=[{breed:'lidia',form:'ox',paar:false,seed:11},{breed:'lidia',form:'bull',paar:false,seed:12}];
function bahnNeu(i){const c=VOR[i],Ds=[S.create(c.breed,c.seed*7919+20261207,c.form)];if(c.paar)Ds.push(S.create(c.breed,c.seed*104729+7,c.form));
 const g=Z.gespann(Ds,{...gemeinsam(),seed:c.seed*31+1});ZE.bahnen[i]=g;return g;}
function gemeinsam(){return {ladung:+$('zgLast').value,boden:$('zgBoden').value,steigung:+$('zgHang').value,raffer:+$('zgRaffer').value};}
function setzeAlle(){const o=gemeinsam();ZE.bahnen.forEach(g=>Object.assign(g.o,o));$('zgLastT').textContent=o.ladung+' kg';$('zgHangT').textContent=o.steigung+' %';tabelle();}

ZE.bauen=function(box){const gebaut=S.BREEDS.filter(b=>b.built);box.innerHTML='';
 box.append(el('p',{className:'hinweis'},'Teststrecke (ST5): oben Gespann A, unten Gespann B, am selben Karren (Plaustrum, 220 kg leer), gleiche Ladung, gleicher Boden. „Los“: das Tier legt den Hals tief ins Joch, die Hinterhand schiebt, erst wird die Kette straff, dann reißt der Karren mit einem Ruck an. Im Zug ermüdet es nach Last und Ausdauer und rastet, wenn es nicht mehr kann; je weniger folgsam, desto öfter bockt es (bleibt stur stehen, tritt zurück und schiebt den Karren, schüttelt das Joch). Ein Paar am Doppeljoch zieht mehr als zwei einzelne Tiere, wenn beide ähnlich stark sind. Alle Zahlen sind Vorschläge, eingemessen wird in ST19.'));
 const bahnWahl=i=>{const c=VOR[i],r=el('div',{className:'reihe'}),sel=el('select');gebaut.forEach(b=>sel.append(el('option',{value:b.id,selected:b.id===c.breed},b.name)));
  const form=el('select');for(const f of ['ox','bull'])form.append(el('option',{value:f,selected:f===c.form},FORM[f]));
  const art=el('select');art.append(el('option',{value:'1',selected:!c.paar},'einzeln (Nackenjoch, Gabeldeichsel)'),el('option',{value:'2',selected:c.paar},'Paar (Doppeljoch, Mittendeichsel)'));
  const w=el('button',{},'Tier würfeln');
  const neu=()=>{c.breed=sel.value;c.form=form.value;c.paar=art.value==='2';bahnNeu(i);ZE.welt&&ZE.welt.neu&&ZE.welt.neu();};sel.onchange=neu;form.onchange=neu;art.onchange=neu;w.onclick=()=>{c.seed=Math.floor(Math.random()*1e6);neu();};
  r.append(el('b',{},'Gespann '+'AB'[i]),sel,form,art,w);return r;};
 box.append(bahnWahl(0),bahnWahl(1));
 const r1=el('div',{className:'reihe'});
 r1.append(el('label',{},'Ladung <input type="range" id="zgLast" min="0" max="3000" step="50" value="600"> <span id="zgLastT"></span>'));
 const bo=el('select',{id:'zgBoden'});for(const [k,B] of Object.entries(Z.BODEN))bo.append(el('option',{value:k},B.de));r1.append(el('label',{},'Boden '),bo);
 r1.append(el('label',{},'Steigung <input type="range" id="zgHang" min="0" max="15" step="1" value="0"> <span id="zgHangT"></span>'));
 const ra=el('select',{id:'zgRaffer'});[[1,'Echtzeit'],[60,'1 s = 1 min'],[600,'1 s = 10 min']].forEach(([v,t])=>ra.append(el('option',{value:v,selected:v===60},t)));r1.append(el('label',{},'Zeitraffer für Ermüdung und Bocken '),ra);
 if(Z.ST19&&Z.TEST){const tb=el('button',{id:'zgTest'},'Teststrecke (ST19): 1000 kg, Feldweg, 3 %');tb.onclick=()=>{$('zgLast').value=Z.TEST.ladung;$('zgBoden').value=Z.TEST.boden;$('zgHang').value=Z.TEST.steigung;setzeAlle();};r1.append(tb);}// ST19: Joche gelten für diese Strecke
 box.append(r1);
 const r2=el('div',{className:'reihe'}),K=(t,f)=>{const b=el('button',{},t);b.onclick=f;r2.append(b);return b;};
 K('Los',()=>ZE.bahnen.forEach(Z.los));K('Halt',()=>ZE.bahnen.forEach(Z.halt));
 const ba=el('select',{id:'zgBock'});ba.append(el('option',{value:''},'zufällig'));for(const [k,B] of Object.entries(Z.BOCK))ba.append(el('option',{value:k},B.de));
 K('Bocken',()=>ZE.bahnen.forEach(g=>Z.bocken(g,ba.value||null)));r2.append(ba);K('Rast',()=>ZE.bahnen.forEach(Z.rast));K('Von vorn',()=>{bahnNeu(0);bahnNeu(1);ZE.welt&&ZE.welt.neu&&ZE.welt.neu();});
 box.append(r2);
 box.append(el('canvas',{id:'zgBild',className:'buehne',width:820,height:470}));
 box.append(el('div',{className:'reihe'},'<label>Tempo <input type="range" id="zgTempo" min="0.05" max="1" step="0.05" value="1"> <span id="zgTempoT">1×</span></label><button id="zgPause">Pause</button><button id="zgEinzel">Einzelbild ▶</button><label><input type="checkbox" id="zgNah"> Nahansicht</label><button id="zgMessen">Zeichenzeit messen</button>'));
 box.append(el('div',{className:'spalten'},'<div class="hinweis" id="zgA"></div><div class="hinweis" id="zgB"></div>'));
 box.append(el('h2',{},'Karte: Gespann A mit den Weltbildern der Kartei'),el('div',{className:'reihe'},'<label><input type="checkbox" id="zgAus"> ausgespannt (leerer Karren, Tier steht daneben)</label><select id="zgZoom"><option value="2">2×</option><option value="3" selected>3×</option></select>'),
  el('div',{style:'overflow:auto;max-width:100%'},'<canvas id="zgKarte" class="buehne" width="820" height="420" style="max-width:none"></canvas>'),el('div',{className:'hinweis',id:'zgKarteText'},'Lädt die Kartei …'));
 box.append(el('h2',{},'Zugrechnung aller gebauten Rassen (typisches Tier, Ladung und Boden wie oben)'),el('table',{id:'zgTabelle'}));
 ['zgLast','zgHang'].forEach(id=>$(id).oninput=setzeAlle);['zgBoden','zgRaffer'].forEach(id=>$(id).onchange=setzeAlle);
 $('zgTempo').oninput=()=>$('zgTempoT').textContent=n2($('zgTempo').value).replace(/,?0+$/,'')+'×';
 $('zgPause').onclick=()=>{ZE.pause=!ZE.pause;$('zgPause').textContent=ZE.pause?'Weiter':'Pause';};$('zgEinzel').onclick=()=>{ZE.pause=true;$('zgPause').textContent='Weiter';ZE.schritt=1/30;};
 $('zgAus').onchange=()=>{ZE.aus=$('zgAus').checked;};
 $('zgMessen').onclick=()=>{const cv=$('zgBild'),N=120,t0=performance.now();for(let i=0;i<N;i++){ZE.bahnen.forEach(g=>Z.schritt(g,1/60));zeichne(cv);}ZE.ms=(performance.now()-t0)/N;};
 bahnNeu(0);bahnNeu(1);setzeAlle();karteLaden();};

// ---------------------------------------------------------------- Teststrecke: zwei Bahnen, Kamera läuft mit, der Boden zieht vorbei
const BODENFARBE={strasse:['#a9a08c','#8f8672','#c2b9a2'],feldweg:['#9a835c','#7b6645','#b29a70'],acker:['#6e5236','#553e27','#8a6a46'],schlamm:['#4f3f2c','#3c2f20','#6a5940']};
function bahn(c,g,y0,h,W){const nah=$('zgNah').checked,a=g.acts[0],k=nah?2.2:(g.paar?1.15:1.3),gy=y0+h-(g.paar?44:34),F=BODENFARBE[g.o.boden]||BODENFARBE.strasse,cx=W*(nah?.5:.62);
 c.fillStyle='#d8cdb4';c.fillRect(0,y0,W,h);
 // Hang als Hügel im Hintergrund, so steil wie die Steigung
 if(g.o.steigung>0){c.fillStyle='#b9a984';const s=g.o.steigung/100;c.beginPath();c.moveTo(0,gy-40);for(let x=0;x<=W;x+=20)c.lineTo(x,gy-40-Math.max(0,(x-W*.2))*s*1.6);c.lineTo(W,gy-40);c.fill();}
 c.fillStyle=F[0];c.fillRect(0,gy-30,W,y0+h-gy+30);
 const X=x=>cx+(x-g.x)*k,x0=Math.floor((g.x-cx/k)/19)-1,x1=Math.ceil((g.x+(W-cx)/k)/19)+1;
 for(let i=x0;i<=x1;i++){const r=S.prim.hrand(i*1.7),r2=S.prim.hrand(i*3.1+5);c.fillStyle=r>.5?F[1]:F[2];c.fillRect(Math.round(X(i*19+r*13)),Math.round(gy-26+r2*(y0+h-gy+22)),r>.8?5:3,2);}
 // Spuren der Räder (Schlamm, Acker): Rillen, so weit der Karren gefahren ist
 if(g.o.boden==='schlamm'||g.o.boden==='acker'){c.fillStyle=F[1];const xr=X(g.cs-Z.CART.len/2);c.fillRect(0,Math.round(gy+Z.CART.wid/2*S.DK*k*.9),Math.max(0,Math.round(xr)),2);}
 // Paar: mehr Tiefe im Bild, damit beide Tiere und das Doppeljoch zu sehen sind
 const v=Z.view(cx,gy,k,0,g.paar?.35:S.DK);c.save();Z.drawTeam(c,g,v,g.t);c.restore();
 const C=g.calc;c.fillStyle='#2a2117';c.font='bold 13px sans-serif';c.fillText(g===ZE.bahnen[0]?'A':'B',8,y0+18);
 c.font='12px sans-serif';c.fillText(Z.ZUSTAND[g.zust]+(g.bock?': '+Z.BOCK[g.bock].de:'')+(g.ruck>.3?' · Ruck!':'')+(g.msg?' · '+g.msg:''),26,y0+18);
 // Ermüdung als Balken
 c.fillStyle='#00000030';c.fillRect(W-130,y0+8,120,8);c.fillStyle=g.muede>.8?'#a33':'#7a5';c.fillRect(W-130,y0+8,120*Math.min(1,g.muede),8);c.fillStyle='#2a2117';c.fillText('Ermüdung',W-195,y0+16);
 return C;}
function zeichne(cv){const c=cv.getContext('2d'),W=cv.width,H=cv.height,h=H/2;c.imageSmoothingEnabled=false;ZE.bahnen.forEach((g,i)=>bahn(c,g,i*h,h-2,W));c.fillStyle='#3a2f22';c.fillRect(0,h-2,W,2);}
function text(g,id){const C=g.calc;if(!C)return;const D=g.Ds,namen=D.map(d=>'<b>'+d.name+'</b> ('+S.breed(d.breed).name+', '+FORM[d.form]+', '+d.weight+' kg, Zugkraft '+d.stats.zug+', Folgsamkeit '+d.stats.folg+', Ausdauer '+d.stats.ausdauer+', Trittsicherheit '+d.stats.tritt+', Genügsamkeit '+d.stats.genug+')').join(' + ');
 const zeit=g.t*g.o.raffer/60;
 $(id).innerHTML=namen+'<br>'+(g.paar?'Paar am Doppeljoch':'einzeln im Nackenjoch')+' · <b>'+Z.ZUSTAND[g.zust]+'</b> · jetzt '+n1(Math.abs(g.v)*S.CM*.036)+' km/h, Ziel '+n1(C.kmh)+' km/h (leer '+n1(C.v0)+')'+
  '<br>Widerstand '+C.R+' N · Dauerzug '+C.F+' N · beim Anziehen bis '+C.Fmax+' N · Auslastung '+Math.round(C.e*100)+' %'+(C.zuSchwer?' · <b>zu schwer</b>':'')+
  '<br>Ermüdung '+Math.round(g.muede*100)+' % · Rast nach '+n1(C.Tw)+' h Zug, je Rast '+n1(C.Tr)+' h · bockt etwa '+n1(C.bock)+'× je Stunde · gebockt '+g.bockN+'×, gerastet '+g.rastN+'×'+
  '<br>Je Arbeitstag (8 h): <b>'+n1(C.kmTag)+' km</b>, Rast '+n1(C.rastH)+' h, Heu '+n1(C.heu)+' kg · gefahren '+n2(g.km)+' km in '+Math.floor(zeit)+' min Spielzeit';}
function tabelle(){const T=$('zgTabelle');if(!T)return;const o=gemeinsam();
 T.innerHTML='<tr><th>Rasse</th><th>Form</th><th>Gewicht</th><th>Dauerzug</th><th>km/h</th><th>km/Tag</th><th>Rast h</th><th>Bocken/h</th><th>Heu kg/Tag</th><th>Paar km/h</th><th>Paar km/Tag</th></tr>';
 for(const b of S.BREEDS.filter(x=>x.built))for(const f of ['ox','bull']){const D=S.typical(b.id,f),r=Z.rechne([D],o),p=Z.rechne([D,D],o);
  T.append(el('tr',{},'<td style="text-align:left">'+b.name+'</td><td>'+FORM[f]+'</td><td>'+D.weight+' kg</td><td>'+r.F+' N</td><td>'+(r.zuSchwer?'–':n1(r.kmh))+'</td><td>'+n1(r.kmTag)+'</td><td>'+n1(r.rastH)+'</td><td>'+n1(r.bock)+'</td><td>'+n1(r.heu)+'</td><td>'+(p.zuSchwer?'–':n1(p.kmh))+'</td><td>'+n1(p.kmTag)+'</td>'));}}

// ---------------------------------------------------------------- Karte: Rundweg 6 × 4 Felder, das Gespann A fährt mit den Kartei-Bildern
const lade=src=>new Promise((ok,no)=>{const s=el('script',{src});s.onload=ok;s.onerror=no;document.head.append(s);});
const json=u=>fetch(u,{cache:'no-store'}).then(r=>r.json());
const WEG=[[1,1],[6,1],[6,4],[1,4]];// Ecken, im Uhrzeigersinn: +i (Richtung 1), +j (2), −i (4), −j (3)
async function karteLaden(){try{if(!window.AT3_64)await lade('at3/at3-64.js');const A=window.AT3_64,B='at3/kartei/';
 const kartei=await json(B+'objekte.json'),ids=kartei.objekte.filter(e=>e.id.startsWith('stier-')).map(e=>e.id),obj={};
 await Promise.all(ids.map(async id=>{obj[id]=await json(B+'obj/'+id+'.json')}));
 const gras=A.zuCanvas((await json(B+'obj/boden-gras.json')).bild,A.PALETTE),weg=A.zuCanvas((await json(B+'obj/boden-weg.json')).bild,A.PALETTE);
 const W=ZE.welt={A,obj,gras,weg,kar:{},cache:new Map(),neu:()=>{W.kar={};}};
 W.bild=b=>{let c=W.cache.get(b);if(!c){c=A.zuCanvas(b,A.PALETTE);W.cache.set(b,c);}return c;};
 // Länge eines Felds in Welt-Einheiten: 32 Bildpunkte waagerecht je Feld, Bilder im Maßstab des Arbeiters
 W.feld=32/(Z.WELT.pxProCm*S.CM*Math.SQRT1_2);
 $('zgKarteText').textContent='';}catch(e){$('zgKarteText').textContent='Kartei nicht geladen: '+e.message;}}
function wegOrt(s){const L=[];let sum=0;for(let i=0;i<4;i++){const a=WEG[i],b=WEG[(i+1)%4],l=Math.abs(b[0]-a[0])+Math.abs(b[1]-a[1]);L.push([a,b,l,sum]);sum+=l;}
 s=((s%sum)+sum)%sum;for(const [a,b,l,s0] of L)if(s<=s0+l){const t=(s-s0)/l,di=Math.sign(b[0]-a[0]),dj=Math.sign(b[1]-a[1]);return {i:a[0]+(b[0]-a[0])*t,j:a[1]+(b[1]-a[1])*t,r:di>0?0:dj>0?1:di<0?3:2};}return {i:1,j:1,r:0};}
function karte(){const W=ZE.welt,cv=$('zgKarte');if(!W||!cv)return;const g=ZE.bahnen[0],D=g.Ds[0],Zm=+$('zgZoom').value,c=cv.getContext('2d');c.imageSmoothingEnabled=false;
 const nx=8,ny=6,FW=64,FH=32;const cw=(nx+ny)*FW/2*Zm+20,ch=((nx+ny)*FH/2+70)*Zm;if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch;}c.imageSmoothingEnabled=false;c.fillStyle='#1b1712';c.fillRect(0,0,cv.width,cv.height);
 const ox=ny*FW/2+10/Zm,oy=50,pos=(i,j)=>[ox+(i-j)*FW/2,oy+(i+j)*FH/2],aufWeg=(i,j)=>(j===1||j===4)&&i>=1&&i<=6||(i===1||i===6)&&j>=1&&j<=4;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const [p,q]=pos(i,j);c.drawImage(aufWeg(i,j)?W.weg:W.gras,(p-FW/2)*Zm,q*Zm,FW*Zm,FH*Zm);}
 // Gespann: Weg aus der Zugbewegung (Ort des Karrens), Richtung aus dem Wegstück
 const o=wegOrt(g.x/W.feld+.5),[p,q]=pos(o.i,o.j),key=D.breed+D.form+o.r+(g.paar?2:1);
 if(!W.kar[key]){W.kar[key]=true;W.kar[o.r]=W.kar[o.r]||[];W.kar[o.r][g.paar?1:0]=Z.weltKarren(D.breed,D.form,o.r,g.paar,W.A);}
 const L=Z.weltBilder(g,o.r,W.obj,W.A,W.kar,ZE.aus);
 if(!L){$('zgKarteText').textContent='Für '+S.breed(D.breed).name+' gibt es keine Weltbilder in der Kartei (zu groß für die Art, siehe ST11/ST13). Bitte eine Rasse mit Weltbildern wählen (Spanischer Kampfstier, Camargue, Kangayam, Brahman, Zwergzebu).';return;}
 const ax=p,ay=q+FH/2;ZE.kartePos=[ax*Zm,ay*Zm];for(const it of L){if(it.cv)c.drawImage(it.cv,(ax+it.dx)*Zm,(ay+it.dy)*Zm,it.cv.width*Zm,it.cv.height*Zm);
  else if(it.b){const b=it.b;c.drawImage(W.bild(b),(ax+it.dx-b.ax)*Zm,(ay+it.dy-b.ay)*Zm,b.w*Zm,b.h*Zm);}}
 const was=ZE.aus?'ausgespannt: stier-karren und das Tier im Stand':L.some(x=>x.gespann)?'steht: fertiges Bild -gespann':'fährt: Zugbild -zug ('+((o.r===0||o.r===2)?'Schrittbild aus dem Gang des Tiers':'Richtungsbild, Schrittbilder gibt es nur für Richtung 1 und 3')+') und Karren mit Deichsel';
 $('zgKarteText').textContent='Richtung '+(o.r+1)+' · '+was+(g.paar?' · Paar aus zwei Zugbildern und einem Karren mit Mittendeichsel':'')+' · Karren aus dem Zeichner, Farben auf Palette A gebracht (noch nicht in der Kartei).';}

// ---------------------------------------------------------------- Takt: nur wenn der Reiter offen ist
let last=performance.now();
function takt(){const n=performance.now(),dt=Math.min(.05,(n-last)/1000);last=n;const sec=$('zug');
 if(sec&&sec.classList.contains('on')&&ZE.bahnen.length){let r=ZE.pause?ZE.schritt:dt*(+$('zgTempo').value);ZE.schritt=0;while(r>1e-6){const d=Math.min(r,1/60);ZE.bahnen.forEach(g=>Z.schritt(g,d));r-=d;}
  zeichne($('zgBild'));text(ZE.bahnen[0],'zgA');text(ZE.bahnen[1],'zgB');if(ZE.ms!=null)$('zgB').innerHTML+='<br>Zeichenzeit beider Bahnen: '+n2(ZE.ms)+' ms je Bild (ohne Drosselung)';karte();}
 requestAnimationFrame(takt);}
ZE.start=box=>{ZE.bauen(box);requestAnimationFrame(takt);};
})();
