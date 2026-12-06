'use strict';
// =====================================================================================================
// ARENA THEORY · BÄREN-EDITOR (dist/baer-editor.html): Sorten ansehen, Körper, Haltungen, Gangarten und Mimik prüfen, Zeichenzeit messen.
// Bedienung Deutsch, Inhalte der Bären Englisch. Lädt nur die Bärendateien, nicht das Spiel. Wächst mit jedem Schritt in BAER_FAHRPLAN.md.
// =====================================================================================================
(()=>{
const B=window.BAER,$=id=>document.getElementById(id),el=(t,a={},h='')=>{const e=document.createElement(t);Object.assign(e,a);if(h)e.innerHTML=h;return e;};
const now=()=>performance.now()/1000,skulls=n=>'☠'.repeat(n);
const HALTUNG={stand:'Stand',sit:'Sitzen',lie:'Liegen',rear:'Aufgerichtet'};
const GANG={walk:'Passgang',run:'Galopp',up:'Aufrecht gehen'};
// T: Uhr des Editors (läuft im Reiter Bewegung langsamer oder steht), rate: Zeitlupe
const ED={tab:'sorten',breed:'brown',bear:null,actor:null,shape:null,face:1,T:0,rate:1,pause:false,prints:[],jump:0};window.BAER_ED=ED;

// ---------------------------------------------------------------- Reiter
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{ED.tab=b.dataset.tab;document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x===b));
 document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id===ED.tab));});

// ---------------------------------------------------------------- Reiter Sorten
function sorten(){const L=$('liste');L.innerHTML='';const echt=$('massstab').checked;
 for(const [k,name] of Object.entries(B.BAUART)){const list=B.BREEDS.filter(x=>x.bauart===k);L.append(el('h2',{},k+' · '+name+' ('+list.length+')'));const g=el('div',{className:'kacheln'});
  for(const X of list){const d=el('div',{className:'kachel'+(X.built?'':' leer')+(X.id===ED.pick?' on':'')});
   if(X.built)d.append(B.mini(X.id,'side',128,echt?.42:0));else d.append(el('div',{style:'height:84px;display:grid;place-items:center;color:#a8977a;font-size:12px'},'kommt in Schritt '+X.step));
   d.append(el('b',{},X.name),el('span',{},'<span class="kopf">'+skulls(X.skulls)+'</span> · '+X.kg0+' kg'));d.onclick=()=>{ED.pick=X.id;sorten();detail(X);};g.append(d);}
  L.append(g);}}
function detail(X){const D=$('detail');D.innerHTML='';const box=el('div',{className:'detail'});
 if(X.built){box.append(B.mini(X.id,'side',260),B.mini(X.id,'head',120));}
 const t=el('div',{},'<p><b>'+X.name+'</b> <span class="kopf">'+skulls(X.skulls)+'</span> · '+X.group+'</p><p><i>'+X.desc+'</i></p><p>Schulterhöhe '+X.cm0+' cm · aufgerichtet '+X.up0+' cm · '+X.kg0+' kg · Kampf-Soll '+X.soll+'</p><p>'+
  B.STATS.map(([k,de])=>de+' '+X.werte[k]).join(' · ')+'</p>'+(X.built?'':'<p class="hinweis">Noch nicht gebaut: kommt in Schritt '+X.step+'.</p>'));
 box.append(t);if(X.built){const b=el('button',{},'Im Reiter Körper ansehen');b.onclick=()=>{$('sorte').value=X.id;neu(X.id);document.querySelector('nav button[data-tab=koerper]').click();};t.append(b);}
 D.append(box);}
$('massstab').onchange=sorten;

// ---------------------------------------------------------------- Reiter Körper
function neu(id,seed){ED.breed=id;ED.bear=B.create(id,seed);ED.actor=B.actor(ED.bear,ED.actor?.mode||'stand');ED.shape={...B.shapeOf(id)};ED.actor.SH=ED.shape;ED.actor.pace=+$('bwTempo').value;ED.prints.length=0;ED.jump=0;ED.prevR=null;gestalt();fell();werte();verteilung();ausgabe();}
function steckbrief(){const D=ED.bear,X=B.breed(D.breed);$('steckbrief').innerHTML='<b>'+D.name+'</b> · '+X.name+' · '+D.sex+', '+D.ageYears+' years · Schulterhöhe '+D.height+' cm, aufgerichtet '+D.upright+' cm, '+D.weight+' kg · Fell: '+D.appearance.coatName+' · Talent T'+B.talent(D)+' · Kennzahl '+D.seed;}
function werte(){const D=ED.bear,X=B.breed(D.breed),W=$('werte');W.innerHTML='';
 for(const [k,de] of B.STATS){const r=el('div',{className:'balken'});r.append(el('span',{},de),el('div',{},'<i style="width:'+D.caps[k]+'%"></i><b style="width:'+D.stats[k]+'%"></b><u style="left:'+X.werte[k]+'%"></u>'),el('span',{},D.stats[k]+' / '+D.caps[k]));W.append(r);}
 W.append(el('div',{className:'hinweis'},'Kampf-Ist '+B.kampfOf(D.stats).toFixed(1)+' · Kampf-Anlage '+B.kampfOf(D.caps).toFixed(1)+' · Kampf-Soll der Sorte '+X.soll));steckbrief();}
function verteilung(){const cv=$('verteilung'),c=cv.getContext('2d'),X=B.breed(ED.breed),N=1000,ist=new Array(100).fill(0),anl=new Array(100).fill(0);let si=0,sa=0,gw=0;
 for(let i=0;i<N;i++){const D=B.create(X.id,i*7919+13),a=B.kampfOf(D.stats),b=B.kampfOf(D.caps);ist[Math.min(99,Math.round(a))]++;anl[Math.min(99,Math.round(b))]++;si+=a;sa+=b;gw+=D.weight;}
 const mx=Math.max(...ist,...anl),W=cv.width,H=cv.height;c.clearRect(0,0,W,H);
 for(let v=0;v<100;v++){const x=v/100*W,w=W/100;c.fillStyle='#7d6a45';c.fillRect(x,H-14-anl[v]/mx*(H-22),w-.5,anl[v]/mx*(H-22));c.fillStyle='#d2a550c0';c.fillRect(x,H-14-ist[v]/mx*(H-22),w-.5,ist[v]/mx*(H-22));}
 c.fillStyle='#e9dcc0';c.fillRect(X.soll/100*W,0,1.5,H-14);c.font='11px Georgia';c.fillStyle='#a8977a';for(let v=0;v<=100;v+=20)c.fillText(v,Math.min(W-16,v/100*W+1),H-2);
 $('verteilungText').textContent='Gold: Istwert (Mittel '+(si/N).toFixed(1)+') · hell: Anlage (Mittel '+(sa/N).toFixed(1)+') · Strich: Sortenwert '+X.soll+' · mittleres Gewicht '+Math.round(gw/N)+' kg';}
function gestalt(){const G=$('gestalt');G.innerHTML='';for(const [k,de,lo,hi,st] of B.SHAPE_INFO){const l=el('label'),r=el('input',{type:'range',min:lo,max:hi,step:st,value:ED.shape[k]}),o=el('span',{},String(ED.shape[k]));
  r.oninput=()=>{ED.shape[k]=+r.value;o.textContent=r.value;const m=ED.actor.mode;B.snap(ED.actor,m);ausgabe();};l.append(el('span',{},de),r,o);G.append(l);}}
function fell(){const F=$('fell');F.innerHTML='';const col=ED.bear.appearance.colors;
 for(const [k,de] of [['base','Fell'],['light','hell'],['shade','Schatten'],['dark','dunkel'],['muzzle','Schnauze'],['claw','Krallen'],...(col.head?[['head','Kopf']]:[]),...(col.patch?[['patch','Schulterfleck']]:[]),...(col.belly?[['belly','Bauch']]:[]),...(col.collar?[['collar','Halsstreif']]:[])]){const l=el('label',{style:'font-size:13px'}),i=el('input',{type:'color',value:col[k]});i.oninput=()=>{col[k]=i.value;ausgabe();};l.append(i,' '+de);F.append(l);}}
function ausgabe(){const S0=B.shapeOf(ED.breed),d={};for(const [k] of B.SHAPE_INFO)if(ED.shape[k]!==S0[k])d[k]=ED.shape[k];$('ausgabe').value=ED.breed+' shape:'+JSON.stringify(d)+' colors:'+JSON.stringify(ED.bear.appearance.colors);}
// Maßstabsfiguren als Schattenrisse (echte Figuren kommen mit dem Kampf in B3): Höhe in cm
function schatten(c,x,gy,k,art){c.save();c.translate(x,gy);c.scale(k/B.CM,k/B.CM);c.fillStyle='#5e524090';const R=(a,b,w,h)=>c.fillRect(a,-b-h,w,h),K=(a,b,r)=>{c.beginPath();c.arc(a,-b,r,0,7);c.fill();};
 if(art==='mensch'){K(0,168,12);R(-17,92,34,64);R(-16,0,14,94);R(2,0,14,94);R(-27,88,9,64);R(18,88,9,64);}
 else if(art==='hund'){R(-36,40,70,30);R(-34,0,10,44);R(22,0,10,44);R(26,62,24,22);R(46,64,16,11);R(-48,60,14,6);}
 else{R(-80,66,140,50);R(-76,0,18,72);R(38,0,18,72);K(72,112,30);R(86,92,30,24);R(-112,92,34,8);R(-116,50,8,46);}
 c.restore();}
function buehne(){const cv=$('buehne'),c=cv.getContext('2d'),W=cv.width,H=cv.height,gy=H-46,ver=$('vergleich').checked,big=Math.max(1,(ED.actor.bear.upright||0)/270),k=Math.min((H-90)/(240/B.CM),ver?W/(585/B.CM):99)/big,cm=k/B.CM,t=ED.T;c.imageSmoothingEnabled=false;// big (B15): sehr große Bären (ab 270 cm aufgerichtet) ganz zeigen
 c.fillStyle='#cdbb96';c.fillRect(0,0,W,H);c.fillStyle='#8a7350';c.fillRect(0,gy,W,H-gy);
 // Höhenlinien alle 50 cm
 c.font='11px Georgia';for(let h=50;h<=450;h+=50){const y=gy-h*cm;if(y<8)break;c.fillStyle='#b3a07a';c.fillRect(0,y,W,1);c.fillStyle='#7c6b4c';c.fillText(h+' cm',4,y-2);}
 const bx=ver?470*cm:W*.5;
 if(ver){schatten(c,62*cm,gy,k,'mensch');schatten(c,150*cm,gy,k,'hund');schatten(c,290*cm,gy,k,'loewe');c.fillStyle='#5a4c36';c.fillText('Mensch 180 cm',62*cm-36,gy+16);c.fillText('Hund 75 cm',150*cm-28,gy+16);c.fillText('Löwe 120 cm',290*cm-30,gy+16);}
 B.draw(c,ED.actor,bx,gy,k,ED.face,{time:t});
 document.querySelectorAll('#haltungen button').forEach(b=>b.classList.toggle('on',b.dataset.m===ED.actor.mode));}
for(const m of B.MODES){const b=el('button',{},HALTUNG[m]);b.dataset.m=m;b.onclick=()=>B.pose(ED.actor,m);$('haltungen').append(b);}
B.BREEDS.filter(x=>x.built).forEach(x=>$('sorte').append(el('option',{value:x.id},x.name)));
$('sorte').onchange=()=>neu($('sorte').value);
$('wuerfeln').onclick=()=>neu(ED.breed);
$('wenden').onchange=()=>ED.face=$('wenden').checked?-1:1;
$('zurueck').onclick=()=>{ED.shape={...B.shapeOf(ED.breed)};ED.actor.SH=ED.shape;B.snap(ED.actor,ED.actor.mode);gestalt();ausgabe();};

// ---------------------------------------------------------------- Reiter Messung
// Zeichenzeit je Bär: viele Bilder auf eine unsichtbare Fläche, Mittelwert
// mode: Haltung oder Gangart (walk, run, up); im Gang wird der Takt je Bild weitergedreht
function messe(mode,k,n=300){const cv=document.createElement('canvas');cv.width=400;cv.height=300;const c=cv.getContext('2d'),gang=B.GAITS[mode],a=B.actor(B.typical(ED.breed),gang?(mode==='up'?'rear':'stand'):mode);
 if(gang){a.gs=1;a.gk=mode==='up'?'up':'quad';a.mix=mode==='run'?1:0;a.q=1;a.qx=-1;}B.draw(c,a,200,280,k,1,{time:0});
 const t0=performance.now();for(let i=0;i<n;i++){if(gang)a.cyc=i*.037;B.draw(c,a,200,280,k,1,{time:i*.05});}return (performance.now()-t0)/n;}
B.messe=messe;
$('messen').onclick=()=>{const T=$('messTabelle');T.innerHTML='<tr><th>Haltung</th><th>Kampfgröße (Zoom 1)</th><th>Nahansicht (Zoom 4)</th></tr>';
 for(const m of [...B.MODES,...Object.keys(GANG)])T.append(el('tr',{},'<td style="text-align:left">'+(HALTUNG[m]||GANG[m])+'</td><td>'+messe(m,1).toFixed(3)+' ms</td><td>'+messe(m,4).toFixed(3)+' ms</td>'));
 const t0=performance.now();B.miniClear();B.mini(ED.breed,'side',128);const t1=performance.now();for(let i=0;i<1000;i++)B.mini(ED.breed,'side',128);const t2=performance.now();
 T.append(el('tr',{},'<td style="text-align:left">Miniatur</td><td>erstes Mal '+(t1-t0).toFixed(2)+' ms</td><td>danach '+((t2-t1)/1000).toFixed(4)+' ms</td>'));sorten();};
const HERDE=[];let hz=0,hn=0,hl=0;
function herde(){if(ED.tab==='messung'&&$('herde').checked){const cv=$('herdeBild'),c=cv.getContext('2d'),t=now();c.imageSmoothingEnabled=false;
  if(!HERDE.length)for(let i=0;i<40;i++){const a=B.actor(B.create('brown',i+1),B.MODES[i%4]);a.x=40+(i%10)*80;a.y=90+Math.floor(i/10)*66;a.next=t+1+i*.3;HERDE.push(a);}
  const t0=performance.now();c.fillStyle='#cdbb96';c.fillRect(0,0,cv.width,cv.height);for(const a of HERDE){if(t>a.next){B.setMode(a,B.MODES[Math.floor(Math.random()*4)],t);a.next=t+3+Math.random()*4;}B.draw(c,a,a.x,a.y,.62,1,{time:t});}
  hz+=performance.now()-t0;hn++;if(t-hl>1){$('herdeText').textContent='40 Bären: '+(hz/hn).toFixed(2)+' ms je Bild, '+(hz/hn/40).toFixed(3)+' ms je Bär';hz=0;hn=0;hl=t;}}
 requestAnimationFrame(herde);}

// ---------------------------------------------------------------- Reiter Bewegung
// Der Bär bleibt in der Bildmitte, der Boden zieht durch (ED.actor.dist). Abdrücke: Stelle, an der ein Fuß aufgesetzt hat.
function bewegung(){const cv=$('bwBild'),c=cv.getContext('2d'),W=cv.width,H=cv.height,gy=H-52,a=ED.actor,sz=a.P.sz,k=Math.min((H-80)/(245/B.CM),2.4),cm=k/B.CM,t=ED.T,cx=W*.5,welt=(a.dist||0)*sz;c.imageSmoothingEnabled=false;
 c.fillStyle='#cdbb96';c.fillRect(0,0,W,H);c.fillStyle='#8a7350';c.fillRect(0,gy,W,H-gy);
 if($('bwLinien').checked){c.font='11px Georgia';for(let h=50;h<=250;h+=50){const y=gy-h*cm;if(y<8)break;c.fillStyle='#b3a07a';c.fillRect(0,y,W,1);c.fillStyle='#7c6b4c';c.fillText(h+' cm',4,y-2);}}
 // Bodenmarken alle 50 cm, jede zweite beschriftet (Meter)
 const m50=50/B.CM,i0=Math.floor((welt-cx/k)/m50),i1=Math.ceil((welt+cx/k)/m50);c.font='11px Georgia';
 for(let i=i0;i<=i1;i++){const x=cx+(i*m50-welt)*k;c.fillStyle='#6f5b3d';c.fillRect(Math.round(x),gy,i%2?1:2,i%2?6:11);if(i%2===0){c.fillStyle='#5a4c36';c.fillText((i/2)+' m',x+4,gy+22);}}
 const R=B.draw(c,a,cx,gy,k,1,{time:t});
 // Abdrücke merken, sobald ein Fuß aufsetzt
 const f=B.turnScale(a,t);if(ED.prevR&&(a.gs||0)>.5&&!a.turn)R.legs.forEach((l,i)=>{if(l.st&&!ED.prevR.legs[i].st){ED.prints.push({x:welt+f*l.px*sz,front:l.front});if(ED.prints.length>40)ED.prints.shift();}});
 if($('bwSpur').checked)for(const p of ED.prints){const x=cx+(p.x-welt)*k;if(x>-20&&x<W+20){c.fillStyle=p.front?'#3d2f1d':'#54412a';c.fillRect(Math.round(x-5*k*sz),gy+2,Math.round(5*k*sz),3);}}
 // größter Sprung des Kopfes je Bild (auf 1/60 s gerechnet)
 if(ED.prevR&&ED.dtLast>0){const d=Math.hypot(R.hcx*f-ED.prevR.hcx*ED.prevF,R.hcy-ED.prevR.hcy)*sz*B.CM/(ED.dtLast*60);if(d>ED.jump)ED.jump=d;}
 if(ED.dtLast>0||!ED.prevR){ED.prevR=R;ED.prevF=f;}
 const v=(a.v||0)*sz*B.CM/100,gang=a.gs>.05?(a.gk==='up'?GANG.up:(a.mix||0)>.5?GANG.run:GANG.walk):HALTUNG[a.mode];
 $('bwText').textContent=gang+' · Tempo '+v.toFixed(1)+' m/s ('+(v*3.6).toFixed(1)+' km/h) · Blick nach '+(B.facing(a)>0?'rechts':'links')+' · größter Sprung des Kopfes je Bild seit dem letzten Befehl: '+ED.jump.toFixed(1)+' cm · Zeit '+t.toFixed(2)+' s'+(ED.pause?' · PAUSE':'');
 document.querySelectorAll('#bwHaltung button').forEach(b=>b.classList.toggle('on',!a.go&&b.dataset.m===a.mode&&!(a.gs>.05)));
 document.querySelectorAll('#bwGang button[data-g]').forEach(b=>b.classList.toggle('on',a.go===b.dataset.g));}
const befehl=fn=>()=>{fn();ED.jump=0;};
for(const m of B.MODES){const b=el('button',{},HALTUNG[m]);b.dataset.m=m;b.onclick=befehl(()=>B.pose(ED.actor,m));$('bwHaltung').append(b);}
for(const g of Object.keys(GANG)){const b=el('button',{},GANG[g]);b.dataset.g=g;b.onclick=befehl(()=>B.go(ED.actor,g));$('bwGang').append(b);}
{const b=el('button',{id:'bwHalt'},'Anhalten');b.onclick=befehl(()=>B.go(ED.actor,null));const w=el('button',{id:'bwWenden'},'Wenden');w.onclick=befehl(()=>B.turn(ED.actor));$('bwGang').append(b,w);}
for(const [x,o] of Object.entries(B.EXPR)){const b=el('button',{},o.de);b.dataset.x=x;b.onclick=befehl(()=>B.express(ED.actor,x,ED.T));$('bwMimik').append(b);}
for(const [r,name] of [[1,'1×'],[.5,'½'],[.25,'¼'],[.125,'⅛']]){const b=el('button',{className:r===1?'on':''},name);b.dataset.r=r;b.onclick=()=>{ED.rate=r;document.querySelectorAll('#bwZeit button').forEach(x=>x.classList.toggle('on',x===b));};$('bwZeit').append(b);}
$('bwPause').onclick=()=>{ED.pause=!ED.pause;$('bwPause').classList.toggle('on',ED.pause);$('bwPause').textContent=ED.pause?'Weiter':'Pause';};
// Einzelbild: genau 1/60 Sekunde weiter (hält dabei an)
$('bwBildVor').onclick=()=>{if(!ED.pause)$('bwPause').onclick();vor(1/60);};
$('bwTempo').oninput=()=>{ED.actor.pace=+$('bwTempo').value;$('bwTempoText').textContent=$('bwTempo').value;};
function vor(dt){ED.T+=dt;ED.dtLast=dt;B.step(ED.actor,dt,ED.T);}
// ---------------------------------------------------------------- Reiter Käfig (B7, dist/baer-zwinger.js)
const KG={ziel:0,rate:1,pause:false,ms:0,n:0};ED.kg=KG;
function kgNeu(){const Z=B.zwinger,L=[0,1].map(i=>{const v=$('kgSorte'+i).value;return v?B.create(v,(Math.random()*4294967296)>>>0):null;});Z.setBears(L);}
for(const i of [0,1]){const S=$('kgSorte'+i);S.append(el('option',{value:''},'leer'));B.BREEDS.filter(x=>x.built).forEach(x=>S.append(el('option',{value:x.id},x.name)));S.value='brown';S.onchange=kgNeu;
 $('kgZiel'+i).onclick=()=>{KG.ziel=i;$('kgZiel0').classList.toggle('on',i===0);$('kgZiel1').classList.toggle('on',i===1);};}
$('kgWuerfeln').onclick=kgNeu;$('kgAuto').onchange=()=>{B.zwinger.auto=$('kgAuto').checked;};
for(const [k,o] of Object.entries(B.zwinger.ACTS)){const b=el('button',{},o.de);b.dataset.k=k;b.onclick=()=>B.zwinger.trigger(KG.ziel,k);$('kgVerhalten').append(b);}
for(const [r,name] of [[1,'1×'],[.5,'½'],[.25,'¼']]){const b=el('button',{className:r===1?'on':''},name);b.onclick=()=>{KG.rate=r;document.querySelectorAll('#kgZeit button').forEach(x=>x.classList.toggle('on',x===b));};$('kgZeit').append(b);}
$('kgPause').onclick=()=>{KG.pause=!KG.pause;$('kgPause').classList.toggle('on',KG.pause);$('kgPause').textContent=KG.pause?'Weiter':'Pause';};
$('kgBildVor').onclick=()=>{if(!KG.pause)$('kgPause').onclick();B.zwinger.step(1/60);};
function kaefig(real){const Z=B.zwinger;if(!Z.cages.length)kgNeu();if(!KG.pause)Z.step(real*KG.rate);const t0=performance.now();Z.draw($('kgBild'));const ms=performance.now()-t0;KG.ms=KG.n?KG.ms*.95+ms*.05:ms;KG.n++;
 const info=Z.cages.map((c,i)=>c?('Käfig '+(i+1)+': '+(Z.ACTS[c.act]?.de||'steht')+(c.cur?(c.cur.main?' (Hauptteil)':c.cur.walk!=null?' (geht hin)':c.cur.pose?' (Haltung)':c.cur.roll!=null?' (rollt)':c.cur.face!=null?' (wendet)':' (Vorbereitung)'):'')+(c.pending?' → '+Z.ACTS[c.pending].de:'')):'Käfig '+(i+1)+': leer');
 $('kgText').textContent=info.join(' · ')+' · Zeichnen '+KG.ms.toFixed(2)+' ms je Bild'+(Z.aus?' · Notausschalter ?baerKaefig=0 aktiv':'')+(KG.pause?' · PAUSE':'');}
// ---------------------------------------------------------------- Reiter Laute (B8, dist/baer-sound.js)
const LS={bear:null,last:'',ms:0};ED.ls=LS;
function lsNeu(){const id=$('lsSorte').value;LS.bear=B.create(id,(Math.random()*4294967296)>>>0);$('lsKg').value=LS.bear.weight;lsInfo();}
function lsInfo(){const A=B.audio,D=LS.bear;if(!A||!D)return;const X=B.breed(D.breed),P=B.soundOf(X.id);$('lsKgT').textContent=D.weight+' kg';
 $('lsText').innerHTML=(A.aus?'<b>Notausschalter ?baerLaut=0 aktiv: alle Bärenlaute stumm.</b> ':'')+'<b>'+D.name+'</b> · '+X.name+' ('+X.group+') · '+D.weight+' kg (Sorte '+X.kg0+' kg) · Tonhöhe Sorte ×'+P.pitch.toFixed(2)+(LS.last?' · zuletzt: '+LS.last+', '+LS.ms.toFixed(1)+' ms zum Erzeugen':'');
 const T=$('lsPaket');T.innerHTML='<tr><th>Wert</th><th>Paket</th><th>Braunbär</th></tr>';for(const k of Object.keys(A.PACK0)){const v=P[k],v0=A.PACK0[k],f=x=>Array.isArray(x)?x.join(' / '):x;T.insertAdjacentHTML('beforeend','<tr><td>'+k+'</td><td'+(f(v)!==f(v0)?' style="color:var(--gold)"':'')+'>'+f(v)+'</td><td>'+f(v0)+'</td></tr>');}}
function lsSpiel(k){const A=B.audio;if(!A||!LS.bear)return 0;const t=performance.now(),d=A.playFor(k,LS.bear,1);LS.ms=performance.now()-t;LS.last=A.KINDS[k];A.count++;lsInfo();return d;}
if(B.audio){B.BREEDS.forEach(x=>$('lsSorte').append(el('option',{value:x.id},x.name+(x.built?'':' (Körper noch nicht gebaut)'))));$('lsSorte').value='brown';$('lsSorte').onchange=lsNeu;$('lsWuerfeln').onclick=lsNeu;
 $('lsAn').checked=B.audio.on;$('lsAn').onchange=()=>{B.audio.on=$('lsAn').checked;};$('lsVol').oninput=()=>B.audio.setVol(+$('lsVol').value);
 $('lsKg').oninput=()=>{LS.bear.weight=+$('lsKg').value;lsInfo();};
 for(const [k,de] of Object.entries(B.audio.KINDS)){const b=el('button',{},de);b.onclick=()=>{if(B.audio.on)lsSpiel(k);};$('lsKnoepfe').append(b);}
 $('lsAlle').onclick=async()=>{for(const k of Object.keys(B.audio.KINDS)){if(!B.audio.on||ED.tab!=='laute')break;const d=lsSpiel(k);await new Promise(ok=>setTimeout(ok,(d+.5)*1000));}};
 lsNeu();}else document.getElementById('laute').insertAdjacentHTML('afterbegin','<p><b>baer-sound.js fehlt.</b></p>');
let lsBuf=null;
function laute(){const an=B.audio?.analyser,cv=$('lsWelle'),c=cv.getContext('2d'),W=cv.width,H=cv.height;c.fillStyle='#120d0a';c.fillRect(0,0,W,H);c.strokeStyle='#4a3a2a';c.beginPath();c.moveTo(0,H/2);c.lineTo(W,H/2);c.stroke();
 if(!an){c.fillStyle='#a8977a';c.font='14px Georgia';c.fillText('Wellenbild erscheint mit dem ersten Laut.',14,24);return;}
 lsBuf=lsBuf||new Float32Array(an.fftSize);an.getFloatTimeDomainData(lsBuf);c.strokeStyle='#d2a550';c.lineWidth=2;c.beginPath();for(let i=0;i<lsBuf.length;i++){const x=i/(lsBuf.length-1)*W,y=H/2-lsBuf[i]*H*1.6;i?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}
// Ein Takt für alle Reiter: Uhr weiterdrehen, Bär rechnen, den sichtbaren Reiter zeichnen
let last=performance.now();
function bild(){const n=performance.now(),real=Math.min(.05,(n-last)/1000);last=n;const bw=ED.tab==='bewegung';
 if(bw&&ED.pause)ED.dtLast=0;else vor(real*(bw?ED.rate:1));
 if(bw)bewegung();else if(ED.tab==='koerper')buehne();
 if(ED.tab==='kaefig')kaefig(real);
 if(ED.tab==='laute')laute();
 requestAnimationFrame(bild);}
ED.vor=vor;

neu('brown',20261127);sorten();ED.pick='brown';sorten();detail(B.breed('brown'));bild();herde();
})();
