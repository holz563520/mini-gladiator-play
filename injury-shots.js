'use strict';
// NAHAUFNAHMEN VON VERLETZUNGEN (eigenes Modul, lässt sich ersatzlos entfernen: aus der Skriptliste in boot.js streichen)
// Verwendet im Medikus-Kapitel (medic.js) und im Arenakampf (Abschnitt „Arenakampf“ am Ende, Einstellung S.options.closeups).
// Jede Körperstelle hat eine eigene Ansicht, jede Verletzungsart eine eigene Darstellung; beides wird zusammengesetzt.
// Gezeichnet wird wie in den vorhandenen Nahaufnahmen (Attentat, Löwe): kleines Pixelbild (160 × 100), ganzzahlig vergrößert.
// Haut, Schatten, Haar, Frisur und Bart kommen vom jeweiligen Gladiator (g.appearance), das Porträt aus M.renderPortrait.
// Reine Darstellung: liest nur, ändert keinen Spielzustand.
(()=>{
const M=window.MG;if(!M)return;
const FW=160,FH=100,HIT=.55,LEN=3.1,HEADX={sumo:1.35,dwarf:1.15,giant:1.06};
const mix=(a,b,k)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),x=p(a),y=p(b);return '#'+x.map((v,i)=>Math.max(0,Math.min(255,Math.round(v+(y[i]-v)*k))).toString(16).padStart(2,'0')).join('');};
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=v=>{v=cl(v);return v*v*(3-2*v);},out=v=>1-(1-cl(v))*(1-cl(v));
const BLOOD='#a8372f',DARK='#6b2420',WET='#c9584a';
// ---------- Welche Verletzung an welcher Stelle vorkommt (nach woundType/hit/destroyedInjury in sim.js) ----------
const LIMBS=['ls','rs','lua','rua','lfa','rfa','lh','rh','lt','rt','lsh','rsh','lf','rf'],SINEW=['lh','rh','lf','rf','lfa','rfa','lsh','rsh'],JOINT=['lh','rh','lf','rf','ls','rs'];
const KINDS=[
 ['Schürfwunde','scrape',()=>true],['Schnittwunde','cut',()=>true],['Tiefe Schnittwunde','deepcut',()=>true],
 ['Stichverletzung','stab',()=>true],['Tiefe Stichverletzung','deepstab',()=>true],['Pfeil steckt','arrow',()=>true],
 ['Sehnenverletzung','sinew',p=>SINEW.includes(p)],['Tiefe Bauchwunde','gut',p=>p==='belly'],['Durchstochen','pierce',()=>true],
 ['Bluterguss','bruise',()=>true],['Prellung','contusion',()=>true],['Muskelquetschung','crush',p=>p!=='head'],
 ['Gehirnerschütterung','concussion',p=>p==='head'],['Schädelbruch','skullfracture',p=>p==='head'],['Gelenkverletzung','joint',p=>JOINT.includes(p)],
 ['Knochenbruch','fracture',p=>LIMBS.includes(p)],['Schwerer Knochenbruch','badfracture',p=>LIMBS.includes(p)],['Trümmerbruch','shatter',p=>LIMBS.includes(p)],['Zertrümmert','pulp',p=>LIMBS.includes(p)],
 ['Abgetrennt','sever',p=>LIMBS.includes(p)||p==='head'||p==='neck'],['Dauerhafte Einschränkung','scar',()=>true],['Blutverlust','collapse',()=>true]];
/* Im Spiel: „Ausgeweidet“ (Darm tritt aus) nur noch über die Sonderattacke Ausweiden am unteren Bauch; innere Verletzungen und tiefe Bauchwunden
   zeigen einen tiefen Schnitt bzw. Stich (vorher kam das Ausweiden bei jedem schweren Bauch- und sogar Brusttreffer, Wunsch Thomas 10.11.) */
const NEW_KIND={'Ausgeweidet':'gutted','Herzstich':'heart','Lungendurchstich':'lung','Rippenbruch':'ribs','Rippenserienfraktur':'ribseries','Brustbeinbruch':'sternum','Leberriss':'liver','Milzriss':'spleen','Nierenverletzung':'kidney','Beckenbruch':'pelvis','Genickbruch':'neckbreak','Kehlkopfbruch':'larynx','Schlüsselbeinbruch':'collarbone'};
const kindOf=name=>({'Durchbohrt':'pierce',/* Abstechen am Boden (gangarten.js), wurde als Schnitt gezeigt */'Tiefe Stichwunde':'deepstab','Kritische Bauchverletzung':'deepcut','Schwere innere Verletzung':'deepstab','Tiefe Bauchwunde':'deepcut','Amputation':'sever','Tödliche Schnittwunde':'deepcut'})[name]||NEW_KIND[name]||KINDS.find(k=>k[0]===name)?.[1]||'cut';
// Anatomische Zeile der neuen Verletzungen (gleiche Rechnung wie V.seed, damit Rippe/Seite/Wirbel zum Bild passen)
const ROMN=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
function anat(kind,part,g){const sd=[...(part+kind+(g?.id||g?.name||''))].reduce((n,c)=>(n*31+c.charCodeAt(0))%9973,7),side=sd%2?'links':'rechts',lat=sd%2?'sinistra':'dextra',n=3+sd%6;
 return {ribs:`${n}. Rippe ${side} gebrochen · Costa ${ROMN[n]} ${lat}`,ribseries:`${n}. bis ${n+2}. Rippe ${side} gebrochen · Costae ${ROMN[n]}–${ROMN[n+2]} ${lat}`,sternum:'Brustbein quer gebrochen · Corpus sterni',lung:`Lunge ${side} angestochen, fällt zusammen · Pneumothorax`,heart:'Herz durchstochen · Ventriculus sinister cordis',
  liver:'Leber eingerissen · Ruptura hepatis',spleen:'Milz geplatzt · Ruptura lienis',kidney:`Niere ${side} durchstochen · Ren ${sd%2?'sinister':'dexter'}`,gutted:'Bauchdecke aufgeschlitzt, Darm tritt aus · Prolapsus intestini',pelvis:'Becken gebrochen · Fractura ossis ilii',
  neckbreak:`${3+sd%3}. Halswirbel gebrochen (C${3+sd%3}) · Vertebra cervicalis ${ROMN[3+sd%3]}`,larynx:'Kehlkopf zertrümmert · Cartilago thyroidea',collarbone:`Schlüsselbein ${part==='ls'?'links':'rechts'} gebrochen · Clavicula ${part==='ls'?'sinistra':'dextra'}`}[kind]||null;}
const injuriesFor=part=>KINDS.filter(k=>k[2](part)).map(k=>k[0]);
const BLUNT=['club','mace','hammer'],weaponClass=wid=>BLUNT.includes(wid)?'blunt':['bow','crossbow'].includes(wid)?'arrow':['spear','trident','javelin','halberd'].includes(wid)?'spear':'blade';
// ---------- Zeichenwerkzeug auf dem kleinen Bild ----------
// Leistung: Röhren, Scheiben und Füße bestehen aus Hunderten Einzelpixeln. Gleiche Aufrufe (gleiche Lage, gleiche Farben) werden einmal in ein
// kleines Bild gezeichnet und danach nur kopiert. Pixelgleich, weil nur bei deckenden Farben, voller Deckkraft und ganzzahliger Verschiebung.
const SPR=new Map();let sprOff=false;
const deck=c=>typeof c==='string'&&c.length===7&&c[0]==='#';
function sprite(q,key,C,draw,direct){if(sprOff||typeof document==='undefined'||typeof q.getTransform!=='function')return direct();
 const m=q.getTransform();if(q.globalAlpha!==1||q.globalCompositeOperation!=='source-over'||m.a!==1||m.b!==0||m.c!==0||m.d!==1||m.e!==Math.round(m.e)||m.f!==Math.round(m.f)||(q.filter&&q.filter!=='none')||q.shadowBlur||q.shadowOffsetX||q.shadowOffsetY||!deck(C.line)||!deck(C.light)||!deck(C.shade)||!deck(C.skin))return direct();
 let s=SPR.get(key);
 if(s===undefined){const rec=[];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  draw((x,y,w,h,c)=>{x=Math.round(x);y=Math.round(y);w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));rec.push(x,y,w,h,c);if(x<x0)x0=x;if(y<y0)y0=y;if(x+w>x1)x1=x+w;if(y+h>y1)y1=y+h;});
  if(!rec.length||x1-x0>400||y1-y0>400)s=null;else{const cv=document.createElement('canvas');cv.width=x1-x0;cv.height=y1-y0;const g=cv.getContext('2d');for(let i=0;i<rec.length;i+=5){g.fillStyle=rec[i+4];g.fillRect(rec[i]-x0,rec[i+1]-y0,rec[i+2],rec[i+3]);}s={c:cv,x:x0,y:y0,last:rec[rec.length-1]};}
  /* Leistung: voll → nur die ältesten verwerfen statt alles (sonst baut die nächste Nahaufnahme jedes Teil neu) */if(SPR.size>1200){let n=SPR.size-900;for(const k of SPR.keys()){SPR.delete(k);if(--n<=0)break;}}SPR.set(key,s);}
 if(!s)return direct();q.drawImage(s.c,s.x,s.y);q.fillStyle=s.last;}
const tubePx=(r,x0,y0,x1,y1,w0,w1,C)=>{const dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len,n=Math.ceil(len*1.4);for(let i=0;i<=n;i++){const u=i/n,cx=x0+dx*u,cy=y0+dy*u,w=w0+(w1-w0)*u,h=w/2;for(let j=-Math.ceil(h);j<=Math.ceil(h);j++){const a=Math.abs(j);if(a>h+.2)continue;const side=ny>=0?j:-j,col=a>h-1?C.line:side<-h*.45?C.light:side>h*.3?C.shade:C.skin;r(cx+nx*j,cy+ny*j,1.3,1.3,col);}}};
const discPx=(r,x,y,rad,C)=>{for(let j=-rad;j<=rad;j++){const hw=Math.sqrt(Math.max(0,rad*rad-j*j));for(let i=-Math.ceil(hw);i<=Math.ceil(hw);i++){const d=Math.hypot(i,j);r(x+i,y+j,1,1,d>rad-1?C.line:j<-rad*.4?C.light:j>rad*.35||i>rad*.5?C.shade:C.skin);}}};
const ckey=C=>C.line+C.light+C.shade+C.skin;
function tools(q){const r=(x,y,w,h,c)=>{q.fillStyle=c;q.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
 // Körperröhre zwischen zwei Punkten: Lichtkante oben, Schatten unten, dunkle Kontur
 const tube=(x0,y0,x1,y1,w0,w1,C)=>sprite(q,'T'+x0+','+y0+','+x1+','+y1+','+w0+','+w1+ckey(C),C,R=>tubePx(R,x0,y0,x1,y1,w0,w1,C),()=>tubePx(r,x0,y0,x1,y1,w0,w1,C));
 const disc=(x,y,rad,C)=>sprite(q,'D'+x+','+y+','+rad+ckey(C),C,R=>discPx(R,x,y,rad,C),()=>discPx(r,x,y,rad,C));
 const memo=(key,C,body)=>sprite(q,key+ckey(C),C,R=>body({r:R}),()=>body({r}));
 const oval=(x,y,rx,ry,c,a=1)=>{q.globalAlpha=a;q.fillStyle=c;for(let j=-Math.ceil(ry);j<=Math.ceil(ry);j++){const hw=rx*Math.sqrt(Math.max(0,1-(j*j)/(ry*ry)));if(hw>=.5)q.fillRect(Math.round(x-hw),Math.round(y+j),Math.round(hw*2),1);}q.globalAlpha=1;};
 const line=(x0,y0,x1,y1,c,w=1)=>{const n=Math.ceil(Math.hypot(x1-x0,y1-y0));for(let i=0;i<=n;i++)r(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,w,w,c);};
 // Leistung: eine Pixelzeile mit Farbe je Pixel; direkt benachbarte Pixel gleicher Farbe werden als ein Rechteck gezeichnet (Bild identisch zu Einzelpixeln über r)
 const seq=(xf,y,from,to,col)=>{const run={n:0,x:0,y:0,c:null},flush=()=>{if(run.n){q.fillStyle=run.c;q.fillRect(run.x,run.y,run.n,1);run.n=0;}};for(let i=from;i<to;i++){const c=col(i),rx=Math.round(xf(i)),ry=Math.round(y);if(run.n&&c===run.c&&ry===run.y&&rx===run.x+run.n){run.n++;continue;}flush();run.x=rx;run.y=ry;run.c=c;run.n=1;}flush();};
 return {r,tube,disc,oval,line,seq,memo};}
// Gedrehte Teile (hängende Hand, fallendes Glied, sinkender Kopf) erst gerade zeichnen, dann als Pixelbild drehen: bleibt scharf
let scratch=null;
function turned(q,cx,cy,ang,dx,dy,draw){if(!ang&&!dx&&!dy){draw(tools(q),q);return;}if(!scratch){scratch=document.createElement('canvas');scratch.width=FW*2;scratch.height=FH*2;}const s=scratch.getContext('2d');s.setTransform(1,0,0,1,0,0);s.clearRect(0,0,FW*2,FH*2);s.translate(FW/2,FH/2);draw(tools(s),s);q.save();q.imageSmoothingEnabled=false;q.translate(Math.round(cx+dx),Math.round(cy+dy));q.rotate(ang);q.drawImage(scratch,-Math.round(cx)-FW/2,-Math.round(cy)-FH/2);q.restore();}
const palette=g=>{const A=g?.appearance||{},skin=A.skin||'#c19169',shade=A.shade||'#875e43';return {stature:g?.stature||null,skin,shade,light:mix(skin,'#fff2dc',.22),line:mix(shade,'#1a0f0a',.55),hair:A.hair||'#443025',style:(A.style??0)%6,beard:(A.beard??0)%4,cloth:'#665748',belt:'#3a2a22'};};
// ---------- Hintergrund: Sand des Hofs im Gegenlicht ----------
function backdrop(q,T,t){/* Wunsch Thomas 06.11.: Hintergrund immer schwarz – er liegt manchmal oder ist auf Abenteuer, Hof-Sand passt dann nicht */T.r(0,0,FW,FH,'#000');return;const gr=q.createRadialGradient(46,26,4,80,50,110);gr.addColorStop(0,'rgba(232,182,110,.55)');gr.addColorStop(.6,'rgba(150,110,64,.25)');gr.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=gr;q.fillRect(0,0,FW,FH);for(let i=0;i<7;i++){const k=(t*.25+i/7)%1;T.r(8+i*23+Math.sin(t*.8+i)*4,FH-6-k*80,1,1,'#e8c890');}}
// ---------- Ansichten je Körperstelle: zeichnen die Stelle und liefern den Wundpunkt mit Richtung ----------
// Glied als Kette von Punkten; Bruch knickt ab dem Wundpunkt, Abtrennung zeichnet nur bis dorthin (Rest fällt).
function limb(q,T,C,pts,o,part){const brk=o.bend||0,A=o.A,cut=o.cut;let P=pts.map(p=>({...p}));
 // Wundpunkt als zusätzlichen Kettenpunkt einfügen
 const i0=o.seg,a=P[i0],b=P[i0+1],u=o.u??.5,mid={x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,w:a.w+(b.w-a.w)*u};P.splice(i0+1,0,mid);
 const rot=(p,c,th)=>{const dx=p.x-c.x,dy=p.y-c.y,cs=Math.cos(th),sn=Math.sin(th);return {...p,x:c.x+dx*cs-dy*sn,y:c.y+dx*sn+dy*cs};};
 if(brk)for(let i=i0+2;i<P.length;i++)P[i]=rot(P[i],mid,brk);
 if(o.crumple){const k=o.crumple,q1={x:a.x+(mid.x-a.x)*.55,y:a.y+(mid.y-a.y)*.55,w:(a.w+mid.w)/2};P.splice(i0+1,0,q1);for(let i=i0+2;i<P.length;i++)P[i]=rot(P[i],q1,-k*.55);const m2=P[i0+2];for(let i=i0+3;i<P.length;i++)P[i]=rot(P[i],m2,k*.5);}
 const mi=P.indexOf(mid)>=0?P.indexOf(mid):i0+1,end=cut?mi:P.length-1,seg=(i,TT=T)=>TT.tube(P[i].x,P[i].y,P[i+1].x,P[i+1].y,P[i].w,P[i+1].w,C);
 for(let i=0;i<end;i++){seg(i);if(i>0&&(i!==mi||brk||o.crumple))T.disc(P[i].x,P[i].y,P[i].w/2-.5,C);}
 const dir={x:b.x-a.x,y:b.y-a.y},dl=Math.hypot(dir.x,dir.y)||1;dir.x/=dl;dir.y/=dl;
 return {P,mid:P[mi],mi,dir,w:mid.w,rest:(dx,dy,ang)=>turned(q,P[mi].x,P[mi].y,ang,dx,dy,TT=>{for(let i=mi;i<P.length-1;i++){seg(i,TT);if(i>mi)TT.disc(P[i].x,P[i].y,P[i].w/2-.5,C);}o.tail?.(TT);/* Schnittfläche am abgetrennten Stück */TT.oval(P[mi].x,P[mi].y,2.5,P[mi].w/2-1,DARK);TT.oval(P[mi].x,P[mi].y,1.5,P[mi].w/2-3,BLOOD);})};}
function handShape(T,C,x,y,o={}){const limp=o.limp||0;/* Handrücken, Daumen, vier Finger; „limp“ lässt die Finger kraftlos hängen */
 T.tube(x-2,y,x+30,y+1,28,26,C);T.disc(x+30,y+1,13,C);T.tube(x+6,y-12,x+22,y-27+limp*10,8,6,C);
 for(let i=0;i<4;i++){const fy=y-10+i*7.2,len=i===0||i===3?24:29,bx=x+40,k1=limp*(.5+i*.08)+(o.splay||0)*Math.sin(i*2.3+1)*.55,mx=bx+Math.cos(k1)*len*.5,my=fy+Math.sin(k1)*len*.5,ex=mx+Math.cos(k1*2.1)*len*.5,ey=my+Math.sin(k1*2.1)*len*.5;T.tube(bx-6,fy,mx,my,6.5,6,C);T.tube(mx,my,ex,ey,6,5,C);T.r(ex-1,ey-2,2,3,mix(C.light,'#ffffff',.3));T.r(bx-1,fy-3,1,6,C.shade);}}
function footShape(T,C,x,y){/* Fuß mit Sandale: Ferse links, Zehen rechts */
 T.memo('F'+x+','+y,C,P=>{for(let i=0;i<=62;i++){const top=i<14?y-2:y+ (i-14)*.2+2,h=y+20-top;for(let j=0;j<h;j++)P.r(x-8+i,top+j,1,1,j<1?C.line:j<3?C.light:j>h-5?C.shade:C.skin);}});
 for(let n=0;n<5;n++){T.r(x+53+n*.6,y+9+n*2.1,4-n*.3,3,C.light);T.r(x+56+n*.6,y+9+n*2.1,1,3,C.line);}
 T.r(x-10,y+20,70,3,'#3a2a1c');T.r(x-10,y+23,70,1,'#1f150d');T.tube(x+6,y+19,x+22,y+2,3,3,{skin:'#6c5437',light:'#8a6c48',shade:'#4a3824',line:'#2a1f14'});T.tube(x+30,y+20,x+38,y+5,3,3,{skin:'#6c5437',light:'#8a6c48',shade:'#4a3824',line:'#2a1f14'});T.r(x-6,y-2,18,3,'#6c5437');}
/* Kopf in der Qualität der Todes-Großaufnahme (face-shots.js, mit Helm), wenn vorhanden; sonst der einfache Kopf */
let curHead=null;function fxCall(q,T,V,k,C,kind){if(kind==='skullfracture'&&V.newHead){
 /* 8.11. (Wunsch Thomas: Schädelbruch saß über dem Kopf): Scheitel des gezeichneten Kopfes messen und die Wunde (gezeichnet für den alten Kopf,
    Scheitel bei y≈21,8) genau dorthin versetzen; die Varianten (schaedelbruch.js) beschneiden auf die echte Kopffläche (C.headMap). */
 let dy=0;const MK=V.mask;if(MK){let top=FH;for(let x=74;x<=86;x++)for(let y=0;y<FH;y++)if(MK[y*FW+x]){if(y<top)top=y;break;}if(top<FH)dy=top-(HEAD_OY+(21.8-18)*HEAD_SC)+7;C.headMap={mask:MK,dy,sc:HEAD_SC,oy:HEAD_OY};}
 q.save();q.translate(80,HEAD_OY+dy);q.scale(HEAD_SC,HEAD_SC);q.translate(-80,-18);EFFECT[kind](tools(q),V,k,C);q.restore();return;}EFFECT[kind]?.(T,V,k,C);}
const HEAD_SC=.98,HEAD_OY=13;
function prettyHead(q,T,C,cx,top,R,o={},main){const g=curHead;if(!g||!M.faceShot?.paintHead)return headShape(q,T,C,cx,top,R,o);const sc=main?HEAD_SC:R/26*1.02,arm={};try{for(const it of M.armorItems?.(g)||[])arm[M.definition(it)?.id||it.def]=it;}catch{}
 q.save();q.translate(cx,main?HEAD_OY:top-6*sc);q.scale(sc,sc);q.translate(-80,0);M.faceShot.paintHead(q,g,{armor:arm,mood:o.mood||'calm',pale:o.pale||0,hurt:o.mood==='pain'?.6:0,yaw:0},Math.max(0,o.t||0));q.restore();}
function headShape(q,T,C,cx,top,R,o={}){const sc=R/26,half=y=>{const u=(y-28)/34;let hw=R*Math.sqrt(Math.max(0,1-u*u));if(y>48)hw-=(y-48)*.28*sc;return Math.max(0,hw);},Y=v=>top+Math.round(v*sc),pale=o.pale||0,skin=mix(C.skin,'#c9c4b0',pale*.6),shade=mix(C.shade,'#8a8778',pale*.6),light=mix(C.light,'#e6e2d0',pale*.5),bald=C.style===2,dark=mix(shade,'#2a160e',.35),lip=mix(shade,'#8a2a24',.45);
 if(C.style===3){T.r(cx-R-3,Y(6),6,Math.round(46*sc),C.hair);T.r(cx+R-3,Y(6),6,Math.round(44*sc),mix(C.hair,'#000000',.25));}
 for(let y=-6;y<64;y++){const hw=half(y);if(hw<1)continue;for(let x=Math.floor(-hw);x<Math.ceil(hw);x++){const s=(x+.5)/hw;let col=skin;if(!bald&&y<(C.style===4?5:9)+Math.abs(s)*4)col=s>.4?mix(C.hair,'#000000',.25):C.hair;else if(s>.45)col=shade;else if(s<-.4)col=light;if(C.beard===2&&y>44)col=s>.4?mix(C.hair,'#000000',.25):C.hair;if(C.beard===3&&Math.abs(s)<.34&&y>50)col=C.hair;if(C.beard===1&&y>54&&Math.abs(s)<.5)col=mix(skin,C.hair,.45);T.r(cx+x,top+Math.round(y*sc),1,Math.ceil(sc),col);}}
 if(C.style===5)T.r(cx-3,top-Math.round(11*sc),6,Math.round(8*sc),C.hair);if(C.style===1)T.r(cx-R+2,top-Math.round(8*sc),R*2-4,3,C.hair);
 for(const sd of [-1,1])T.r(cx+sd*(half(28)+1)-(sd<0?3:0),Y(22),3,Math.round(12*sc),sd<0?skin:shade);
 const ex=Math.round(R*.42),ew=Math.round(R*.42),ey=Y(23),mood=o.mood||'calm',t=o.t||0;
 for(const sd of [-1,1]){const x0=cx+sd*ex-Math.round(ew/2);
  if(mood==='out'){T.r(x0,ey+2,ew,1,dark);T.r(x0,ey+3,ew,1,shade);}
  else if(mood==='pain'){for(let i=0;i<ew;i++){const inner=sd<0?i/(ew-1):1-i/(ew-1);T.r(x0+i,ey+1+Math.round((1-inner)*2),1,2,dark);}for(let i=0;i<ew+2;i++){const inner=sd<0?i/(ew+1):1-i/(ew+1);T.r(x0-1+i,ey-5+Math.round(inner*3),1,2,C.hair);}}
  else{const open=mood==='shock'?6:4;T.r(x0,ey-1,ew,open+2,dark);T.r(x0+1,ey,ew-2,open,'#efe6d6');const dz=mood==='dizzy'?Math.round(Math.sin(t*7+sd*1.7)*2.5):0,dy=mood==='dizzy'?Math.round(Math.cos(t*7+sd*1.7)*1.5):0;T.r(x0+Math.round(ew/2)-1+dz,ey+1+dy,3,3,'#2a1810');for(let i=0;i<ew+2;i++)T.r(x0-1+i,ey-5-(mood==='shock'?2:0),1,2,C.hair);}}
 T.r(cx-1,Y(27),3,Math.round(12*sc),shade);T.r(cx-3,Y(38),7,3,shade);
 const mw=Math.round(R*.62),mx=cx-Math.round(mw/2),my=Y(46);
 if(mood==='pain'||mood==='shock'){const mh=mood==='shock'?8:6;T.r(mx,my,mw,mh,'#2a0806');T.r(mx+1,my,mw-2,2,'#e6dcc6');T.r(mx+1,my+mh-2,mw-2,2,'#d6ccb6');T.r(mx+2,my+2,mw-4,mh-4,'#5a1410');}
 else if(mood==='out'){T.r(mx+2,my+2,mw-4,2,lip);T.r(mx+mw-5,my+4,2,3,'#d9e6f0');}
 else if(mood==='dizzy'){for(let i=0;i<mw;i++)T.r(mx+i,my+2+Math.round(Math.sin(i*.9+t*6)*1.4),1,2,lip);}
 else T.r(mx+1,my+2,mw-2,2,lip);
 if(o.blood>0){const n=Math.round(o.blood*9*sc);T.r(mx+mw-4,my+3,2,n,BLOOD);T.r(mx+mw-4,my+3+n,2,1,DARK);}}
function torso(q,T,C,ox,oy,o={}){/* Rumpf von vorn: Hals, Schultern, Brust, Bauch, Lendentuch, hängende Oberarme */
 const X=x=>80+ox+x,Y=y=>oy+y,row=(y,hw)=>T.seq(X,Y(y),-Math.ceil(hw),Math.ceil(hw),x=>{const s=x/hw;return Math.abs(s)>.96?C.line:s>.5?C.shade:s<-.55?C.light:C.skin;});
 T.tube(X(-70),Y(30),X(-79),Y(104),24,21,C);T.tube(X(70),Y(30),X(79),Y(104),24,21,{...C,skin:C.shade,light:C.skin});
 for(let y=o.cutNeck?9:-14;y<16;y++)row(y,10);/* der Hals reicht bis unter das Kinn; eine Lücke gibt es nur, wenn der Kopf abgetrennt ist */for(let y=12;y<26;y++)row(y,22+(y-12)*3.6);T.disc(X(-66),Y(28),13,C);T.disc(X(66),Y(28),13,{...C,skin:C.shade,light:C.skin});
 for(let y=24;y<62;y++)row(y,63-(y-24)*.28);for(let y=62;y<108;y++)row(y,52-Math.sin((y-62)/46*Math.PI)*6);
 // Schlüsselbeine, Brustmuskeln, Bauch
 T.line(X(-44),Y(22),X(-8),Y(26),C.light);T.line(X(8),Y(26),X(44),Y(22),C.shade);
 for(let i=-30;i<=30;i++){const y=46+Math.round((1-(i*i)/900)*-0)+Math.round(Math.abs(i)<3?-2:0);if(Math.abs(i)>3){T.r(X(i+(i<0?-18:18)*0),Y(52-Math.round(Math.cos(i/30*Math.PI/2)*4)),1,1,C.shade);}}
 T.r(X(-1),Y(30),1,26,C.shade);T.r(X(-34),Y(44),2,2,mix(C.shade,'#6b2420',.4));T.r(X(32),Y(44),2,2,mix(C.shade,'#6b2420',.5));
 T.r(X(-1),Y(62),1,40,C.shade);for(const y of [70,81,92]){T.r(X(-16),Y(y),14,1,C.shade);T.r(X(2),Y(y),14,1,C.shade);}T.r(X(-1),Y(97),3,3,mix(C.shade,'#000000',.3));
 for(const s of [-1,1])for(let n=0;n<3;n++)T.r(X(s*(40+n*2))-(s>0?6:0),Y(63+n*5),6,1,C.shade);
 {const dark=mix(C.cloth,'#000000',.25);for(let y=108;y<130;y++)T.seq(X,Y(y),-50,50,x=>y<112?C.belt:x>24?dark:C.cloth);}
 if(o.cutNeck){T.oval(X(0),Y(9),10,3,DARK);T.oval(X(0),Y(9),7,2,BLOOD);T.r(X(-1),Y(8),3,2,'#efe6d0');}
 if(o.head){const f=o.off||{dx:0,dy:0,ang:0};turned(q,X(0),Y(-30),f.ang,f.dx,f.dy,(TT,qq)=>{if(o.cutNeck){TT.r(X(-9),Y(-4),18,10,C.skin);TT.r(X(4),Y(-4),5,10,C.shade);TT.oval(X(0),Y(6),9,2.5,DARK);TT.oval(X(0),Y(6),6,1.5,BLOOD);}prettyHead(qq,TT,C,X(0),Y(-62),23,o.head);});}}
// Ansichten: jede liefert {A:Wundpunkt, dir, w, limbInfo?}
const VIEW={
 head:(q,T,C,o)=>{/* Besondere Gladiatoren (4.11.): Kopf breiter (Sumo, Kleinwuchs) */const hx=HEADX[C.stature]||1;T.tube(40,104,120,104,36*hx,36*hx,C);T.r(80-10*hx,78,20*hx,20,C.shade);T.r(80-8*hx,78,14*hx,18,C.skin);const dy=o.sink||0;if(hx!==1){q.save();q.translate(80,0);q.scale(hx,1);q.translate(-80,0);}turned(q,80,60,o.tilt||0,0,dy,(TT,qq)=>prettyHead(qq,TT,C,80,10,27,o.face,true));if(hx!==1)q.restore();return curHead?{A:{x:87,y:58+dy},dir:{x:.3,y:.95},w:18,flat:true,newHead:true}:{A:{x:93,y:26+dy},dir:{x:.3,y:.95},w:20,flat:true};},
 neck:(q,T,C,o)=>{torso(q,T,C,0,46,{head:o.face,cutNeck:o.cut,off:o.off});return o.cut?{A:{x:80,y:54},dir:{x:0,y:-1},w:20,flat:true}:{A:{x:88,y:54},dir:{x:.25,y:.97},w:16,flat:true};},
 chest:(q,T,C,o)=>{torso(q,T,C,0,6,{head:o.face});return {A:{x:98,y:50},dir:{x:.96,y:.28},w:34,flat:true};},
 belly:(q,T,C,o)=>{torso(q,T,C,0,-36,{});return {A:{x:88,y:52},dir:{x:.97,y:.24},w:34,flat:true};},
 shoulder:(q,T,C,o)=>{torso(q,T,C,62,18,{head:o.face});return {A:{x:76,y:45},dir:{x:.6,y:.8},w:24,flat:true};},
 upperarm:(q,T,C,o)=>{T.r(0,0,34,100,C.shade);T.r(0,0,30,100,C.skin);T.r(0,0,3,100,C.light);const L=limb(q,T,C,[{x:30,y:20,w:34},{x:106,y:60,w:27},{x:154,y:104,w:23}],{...o,seg:0},'ua');T.disc(30,20,18,C);return L;},
 forearm:(q,T,C,o)=>{const L=limb(q,T,C,[{x:-12,y:6,w:30},{x:30,y:32,w:27},{x:112,y:60,w:19},{x:122,y:63,w:19}],{...o,seg:1,tail:TT=>handShape(TT,C,112,60,{limp:o.limp})},'fa');if(!o.cut){const e=L.P[L.P.length-1],p=L.P[L.P.length-2];turned(q,e.x,e.y,Math.atan2(e.y-p.y,e.x-p.x)-Math.atan2(3,10),0,0,TT=>handShape(TT,C,e.x-10,e.y-3,{limp:o.limp}));}return L;},
 hand:(q,T,C,o)=>{const cut=o.cut;T.tube(-6,52,50,52,24,21,C);const A={x:50,y:52},tw=(o.bend||0)*1.15-(o.crumple||0)*.3,rt=(x,y)=>({x:50+(x-50)*Math.cos(tw)-(y-52)*Math.sin(tw),y:52+(x-50)*Math.sin(tw)+(y-52)*Math.cos(tw)});if(!cut)turned(q,50,52,tw,0,0,TT=>handShape(TT,C,52,52,{limp:o.limp,splay:o.crumple}));if(tw)T.disc(50,52,11,C);return {A:o.wrist?A:rt(74,52),dir:{x:1,y:.05},w:24,flat:!o.wrist,P:null,hand:true,rest:(dx,dy,ang)=>{turned(q,52,52,ang,dx,dy,TT=>{handShape(TT,C,52,52,{limp:1});TT.oval(51,52,2.5,10,DARK);});}};},
 thigh:(q,T,C,o)=>{for(let y=0;y<34;y++)for(let x=0;x<54-y;x++)T.r(x,y,1,1,y<5?C.belt:C.cloth);const L=limb(q,T,C,[{x:26,y:20,w:44},{x:108,y:60,w:33},{x:156,y:106,w:28}],{...o,seg:0},'t');for(let y=0;y<30;y++)for(let x=0;x<46-y*1.2;x++)T.r(x,y,1,1,y<5?C.belt:x>30-y?mix(C.cloth,'#000000',.2):C.cloth);return L;},
 shin:(q,T,C,o)=>{const L=limb(q,T,C,[{x:-10,y:2,w:36},{x:28,y:26,w:31},{x:112,y:62,w:19},{x:120,y:65,w:19}],{...o,seg:1,tail:TT=>footShape(TT,C,118,56)},'sh');if(!o.cut){const e=L.P[L.P.length-1],p=L.P[L.P.length-2];turned(q,e.x,e.y,Math.atan2(e.y-p.y,e.x-p.x)-Math.atan2(3,8),0,0,TT=>footShape(TT,C,e.x-2,e.y-9));}return L;},
 foot:(q,T,C,o)=>{T.r(0,80,FW,20,'#8a6c44');T.r(0,80,FW,1,'#b08e5c');T.tube(58,-8,66,52,24,18,C);const tw=(o.bend||0)*.8-(o.crumple||0)*.25,rt=(x,y)=>({x:66+(x-66)*Math.cos(tw)-(y-54)*Math.sin(tw),y:54+(x-66)*Math.sin(tw)+(y-54)*Math.cos(tw)}),A=rt(92,62);if(!o.cut)turned(q,66,54,tw,0,0,TT=>footShape(TT,C,62,56));return {A:o.wrist?{x:66,y:54}:A,dir:{x:.98,y:.2},w:20,flat:!o.wrist,foot:true,rest:(dx,dy,ang)=>{turned(q,62,56,ang,dx,dy,TT=>{footShape(TT,C,62,56);TT.oval(60,58,2.5,8,DARK);});}};}};
const viewOf=part=>({head:'head',neck:'neck',chest:'chest',belly:'belly',ls:'shoulder',rs:'shoulder',lua:'upperarm',rua:'upperarm',lfa:'forearm',rfa:'forearm',lh:'hand',rh:'hand',lt:'thigh',rt:'thigh',lsh:'shin',rsh:'shin',lf:'foot',rf:'foot'})[part]||'chest';
// ---------- Verletzungen: was nach dem Treffer an der Stelle zu sehen ist (k = Sekunden seit dem Treffer) ----------
function drip(T,x,y,len,w=1,c=BLOOD){T.r(x,y,w,len,c);T.r(x-.5,y+len-1,w+1,2,DARK);}
const rnd=(i,s)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5453;return v-Math.floor(v);};
function flow(T,V,k,n,max){/* Blut läuft aus der Wunde: Rinnsale starten an der unteren Wundlippe, werden schmaler, enden in einem Tropfen mit Glanzpunkt */const s=V.seed||0,edge=V.flat?999:Math.max(5,(V.w/2-1)/Math.max(.35,Math.abs(V.dir.x))),lip=V.lip;
 for(let i=0;i<n;i++){const st=lip&&lip.length?lip[Math.floor(rnd(i+11,s)*lip.length)]:{x:V.A.x+(rnd(i,s)-.5)*Math.min(12,3+n*1.6),y:V.A.y+1},sp=.6+rnd(i+9,s)*.9,want=max*(.4+rnd(i+5,s)*.7),len=cl((k-.12-rnd(i+3,s)*.4)*max*sp,0,want),run=Math.min(len,edge),ph=rnd(i+7,s)*6,amp=.4+rnd(i+2,s)*1.1,wide=rnd(i+4,s)>.7?2:1;if(len<=0||run<=0)continue;
  const x0=st.x,y0=st.y+1;let x=x0;for(let j=0;j<run;j++){x=x0+Math.sin(j*.19+ph)*amp*Math.min(1,j/8);const w=j<run*.3?wide:1;T.r(x,y0+j,w,1,j%9===4?'#b02a20':BLOOD);if(w>1)T.r(x+w-1,y0+j,1,1,'#7a1712');else if(j%3===0)T.r(x+1,y0+j,1,1,'rgba(90,15,11,.55)');}
  /* Tropfen am Ende */T.r(x-.5,y0+run-1,wide+1,2,'#7a1712');T.r(x,y0+run+1,wide,1,'#5a0f0b');T.r(x-.5,y0+run-1,1,1,'#e07a68');
  if(len>run){const per=.55+rnd(i+6,s)*.5,u=((k+ph)%per)/per;T.r(x,y0+run+2+u*u*46,1,2+Math.round(u*2),BLOOD);}}}
function patch(T,V,k,size,cols,grow=.5){const p=out(k/grow),rx=size*(V.flat?1:.95)*p,ry=size*.62*p;if(p<=0)return;T.oval(V.A.x,V.A.y,rx,ry,cols[0],.55);T.oval(V.A.x+1,V.A.y,rx*.68,ry*.68,cols[1],.6);if(cols[2])T.oval(V.A.x+1,V.A.y+1,rx*.36,ry*.38,cols[2],.65);}
function gashDir(V){if(V.gdir)return V.gdir;const nx=-V.dir.y,ny=V.dir.x,c=.7,sn=.7;let gx=(V.dir.x*c+nx*sn)*.7+nx*.25,gy=(V.dir.y*c+ny*sn)*.7+ny*.25;const L=Math.hypot(gx,gy)||1;return {x:gx/L,y:gy/L};}
function gash(T,V,k,len,w){len=Math.min(len,V.gashMax??len);/* Schnitt: aufgeworfene Hautlippen, roter Rand, dunkles Inneres; füllt sich mit Blut, das über die untere Lippe läuft */const C=V.C||{},p=out(k/.12),g=gashDir(V),n={x:-g.y,y:g.x},fill=out((k-.15)/.9),skL=C.light||'#e0b48c',skS=C.shade||'#875e43',lip=[];if(n.y<0){n.x=-n.x;n.y=-n.y;}
 const half=len/2,step=.5;for(let i=-half;i<=half;i+=step){if(Math.abs(i)>half*p)continue;const u=1-Math.abs(i)/half,ww=Math.max(.6,w*Math.pow(u,.6)),cx=V.A.x+g.x*i*1.05,cy=V.A.y+g.y*i*1.05,P=(o,c)=>T.r(cx+n.x*o,cy+n.y*o,1,1,c);
  P(-ww/2-1.6,skL);P(ww/2+1.6,mix(skS,'#000000',.25));P(-ww/2-.8,'#c8564a');P(ww/2+.8,'#9a2a22');
  for(let o=-ww/2;o<=ww/2;o+=.5){const d=Math.abs(o)/(ww/2+.01);P(o,d>.7?'#8f1d16':ww>2.2&&d<.35?(fill>.5?'#5a0c09':'#2a0807'):'#6e1410');}
  if(((i*7)|0)%5===0&&ww>1.5)P(-ww/2+.5,fill>.3?'#e0806c':'#d06a5a');if(Math.abs(i)<half*.85&&((i*2)|0)%3===0)lip.push({x:cx+n.x*(ww/2+1),y:cy+n.y*(ww/2+1)});}
 V.lip=lip;}
function hole(T,V,k,rad){/* Einstich: Blutergussring, zerrissener Hautrand, dunkle Öffnung, Glanz oben links */const C=V.C||{};T.oval(V.A.x,V.A.y,rad+3.5,rad+2.5,'#7a3a4a',.35);T.oval(V.A.x,V.A.y,rad+1.8,rad+1.3,C.shade||'#875e43');T.oval(V.A.x,V.A.y,rad+1,rad*.85+.8,'#a8372f');T.oval(V.A.x,V.A.y,rad,rad*.85,'#5a0c09');T.oval(V.A.x+.4,V.A.y+.4,rad*.6,rad*.5,'#1a0505');T.r(V.A.x-rad*.6,V.A.y-rad*.6,1,1,'#e8907c');
 V.lip=[];for(let i=0;i<5;i++)V.lip.push({x:V.A.x-rad*.6+i*rad*.3,y:V.A.y+rad*.7});}
function spurt(T,V,k,n,force,seed=0){for(let i=0;i<n;i++){const u=((k*1.6+i/n+seed)%1),a=-1.9+((i*53)%20)/14,d=u*force,x=V.A.x+Math.cos(a)*d,y=V.A.y+Math.sin(a)*d+u*u*force*.9;T.r(x,y,i%3?1:2,i%3?1:2,i%2?BLOOD:WET);}}
function crack(T,V,k){if(k>.5)return;const a=1-k/.5;T.r(0,0,0,0,'#fff');let x=V.A.x-7,y=V.A.y-9;for(const [dx,dy] of [[5,4],[-3,5],[6,4],[-2,5],[5,4]]){for(let i=0;i<5;i++)T.r(x+dx*i/5,y+dy*i/5,1.5,1.5,a>.5?'#fffbe8':'#f4d37a');x+=dx;y+=dy;}}
function shards(T,V,n,spread,C){for(let i=0;i<n;i++){const a=i*2.4,d=3+((i*31)%spread),x=V.A.x+Math.cos(a)*d,y=V.A.y+Math.sin(a)*d*.6;T.r(x-1,y-1,4,3,C.light);T.r(x,y-1,2,1,'#efe6d0');T.r(x+2,y+1,1,1,C.line);}}
/* Rüstung an der getroffenen Stelle (Wunsch Thomas 06.11.): die Haut der Ansicht wird zum Rüstungsteil umgefärbt (Licht und Schatten bleiben),
   mit Material-Muster (Leder: Nähte, Riemen · verstärkt: Leder mit Metallschienen · Metall: Platten, Nieten); der Treffer reißt ein passendes Loch. */
function armorAt(g,part){try{const it=(M.armorItems?.(g)||[]).find(i=>i.def!=='belt'&&M.definition(i)?.parts?.includes(part));/* GU5: der Gürtel liegt darüber und malt sich selbst (guertel-nah.js) */if(!it)return null;return {mat:['leather','medium','metal'].includes(it.material)?it.material:'metal',q:it.q|0};}catch{return null;}}
const hx2=c=>{c=String(c||'');if(!/^#[0-9a-f]{6}$/i.test(c))return -1;return parseInt(c.slice(1),16);},rgb=c=>{const v=hx2(c);return [v>>16&255,v>>8&255,v&255];};
const BLUNT_K=['bruise','contusion','crush','fracture','badfracture','shatter','pulp','joint','concussion'];
function dressArmor(q,C,V,o,kind,k){const part=o.part;if(part==='head'||part==='neck'||kind==='scar'||o.noArmor)return null;const H=o.armor===undefined?armorAt(o.g,part):o.armor;if(!H)return;const L=helmLook(H),view=viewOf(part);
 const base=H.mat==='medium'?(L.leather||L.metal):L.metal,pal={hi:rgb(mix(base,'#ffffff',H.mat==='metal'?.32:.18)),base:rgb(base),lo:rgb(mix(base,'#000000',.32)),line:rgb(mix(base,'#000000',.55)),edge:rgb(L.edge||mix(base,'#ffffff',.4)),stud:rgb(L.stud||'#c9c2a8'),trim:rgb(L.trim||mix(base,'#000000',.4)),metal:rgb(H.mat==='medium'?L.metal:base),metalHi:rgb(mix(L.metal,'#ffffff',.35)),/* Nieten: nicht mehr als grelle helle Quadrate */studM:rgb(mix(base,L.stud||'#c9c2a8',.45))};
 const role=new Map([[hx2(C.light),'hi'],[hx2(C.skin),'base'],[hx2(C.shade),'lo'],[hx2(C.line),'line']]);role.delete(-1);
 const img=q.getImageData(0,0,FW,FH),d=img.data,A=V.A,ax=V.dir||{x:1,y:0},al=Math.hypot(ax.x,ax.y)||1,ux=ax.x/al,uy=ax.y/al;
 // Bereich je Ansicht: Arm/Bein als Band um die Wunde, Rumpf ganz, Schulter und Fuß rund um die Wunde, Hand nur am Handgelenk
 const limbV=['upperarm','forearm','thigh','shin'].includes(view),half=view==='thigh'?30:view==='upperarm'?27:24;
 const inside=(x,y)=>{const dx=x-A.x,dy=y-A.y;if(limbV)return Math.abs(dx*ux+dy*uy)<=half;if(view==='shoulder')return dx*dx+dy*dy<30*30;if(view==='hand')return x<46;if(view==='foot')return true;if(view==='chest')return y>12;return true;};
 // Loch durch die Rüstung (ab dem Treffer), Größe und Form nach Verletzungsart
 const p=k>=0?out(k/.08):0,cutK=['cut','deepcut','sinew','gut','scrape'].includes(kind),blunt=BLUNT_K.includes(kind),R=({scrape:3,cut:4,deepcut:6,stab:3,deepstab:4.5,arrow:3,sinew:5,gut:8,pierce:5,bruise:7,contusion:9,crush:12,fracture:9,badfracture:11,shatter:13,pulp:15,joint:9})[kind]||6;
 const g=cutK?gashDir(V):{x:1,y:0},gl=({scrape:9,cut:10,deepcut:15,sinew:12,gut:17})[kind]||0,seed=V.seed||1;
 const noHole=['sever','collapse','death','scar','concussion'].includes(kind),keep=[];const holeF=(x,y)=>{if(p<=0||noHole)return 9;const dx=x-A.x,dy=y-A.y;let r;if(cutK){const a=dx*g.x+dy*g.y,b=-dx*g.y+dy*g.x;r=Math.hypot(a/Math.max(1,gl*p),b/Math.max(1.5,R*.55*p));}else{const ang=Math.atan2(dy,dx),j=1+.28*Math.sin(ang*5+seed)+.16*Math.sin(ang*9+seed*2);r=Math.hypot(dx,dy)/Math.max(.5,R*p*j);}return r;};
 for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){const i=(y*FW+x)*4;const v=(d[i]<<16)|(d[i+1]<<8)|d[i+2],ro=role.get(v);if(!ro||!inside(x,y))continue;const h=holeF(x,y);if(h<1)continue;
  const dx=x-A.x,dy=y-A.y,s=limbV?dx*ux+dy*uy:y,c=limbV?-dx*uy+dy*ux:x;let col=pal[ro]||pal.base;
  if(H.mat==='metal'){const m=((Math.round(s)%9)+9)%9;if(m===0)col=pal.line;else if(m===1&&ro!=='lo')col=pal.hi;if(m===4&&((Math.round(c)%12)+12)%12===0)col=pal.studM;}
  else if(H.mat==='medium'){const m=((Math.round(s)%10)+10)%10;if(m>=6&&m<=8)col=m===6?pal.metalHi:ro==='lo'?pal.line:pal.metal;else if(m===9)col=pal.line;if(m===7&&((Math.round(c)%10)+10)%10===0)col=pal.stud;}
  else{const m=((Math.round(s)%14)+14)%14;if(m<3)col=m===1?pal.trim:pal.line;else if(((Math.round(c)+Math.round(s))%4===0)&&m===5)col=pal.edge;}
  if(limbV&&Math.abs(s)>half-2)col=Math.abs(s)>half-1?pal.line:pal.edge;
  // Rand des Lochs: Metall aufgebogen und blank, Leder ausgefranst
  /* Thomas 10.11.: der breite, fast weiße Rand wirkte vergrößert wie ein heller Kasten – jetzt schmal, oben nur eine Lichtkante */if(h<1.18){col=H.mat==='leather'?((x+y)%2?pal.line:pal.trim):(dy<0&&h<1.08?pal.hi:pal.line);if(blunt&&H.mat!=='leather'&&h<1.08)col=pal.hi;}
  else if(blunt&&H.mat!=='leather'&&h<1.6&&p>0)col=dx+dy<0?pal.hi:pal.lo;
  d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];keep.push(i);}
 q.putImageData(img,0,0);
 /* stumpfe Treffer: Bluterguss und Schwellung nur in der offenen Stelle, nicht auf der Rüstung */return {restore:q2=>{const im=q2.getImageData(0,0,FW,FH),e=im.data;for(const i of keep){e[i]=d[i];e[i+1]=d[i+1];e[i+2]=d[i+2];e[i+3]=255;}q2.putImageData(im,0,0);}};}
/* aufgerissene Haut: zerfetzter Rand, darunter rohes Fleisch */
function tear(T,V,rx,ry,C){if(rx<1)return;const s=V.seed||0;for(let a=0;a<6.283;a+=.12){const j=1+.35*Math.sin(a*5+s)+.2*Math.sin(a*11+s*2),x=V.A.x+Math.cos(a)*rx*j,y=V.A.y+Math.sin(a)*ry*j;T.r(x,y,2,2,a<3.14?(C.light||'#e0b48c'):(C.shade||'#875e43'));T.r(V.A.x+Math.cos(a)*rx*j*.85,V.A.y+Math.sin(a)*ry*j*.85,1,1,'#c8564a');}
 T.oval(V.A.x,V.A.y,rx*.82,ry*.82,'#7a1712');T.oval(V.A.x+.5,V.A.y+.5,rx*.55,ry*.55,'#4a0a08');}
/* rohes Muskelfleisch mit Fasern entlang der Gliedmaße */
function meat(T,V,rx,ry){if(rx<1)return;const ux=V.dir?.x??1,uy=V.dir?.y??0,s=V.seed||0;for(let i=0;i<rx*ry*1.4;i++){const a=rnd(i,s)*6.283,r=Math.sqrt(rnd(i+3,s)),x=V.A.x+Math.cos(a)*rx*r,y=V.A.y+Math.sin(a)*ry*r,L=2+rnd(i+5,s)*4;for(let j=0;j<L;j++)T.r(x+ux*j,y+uy*j,1,1,j%3===0?'#c45a4a':i%4===0?'#5a0c09':'#a8372f');}}
/* Knochenende: Schaft aus der Wunde, gezackte Bruchkante, Mark, blutverschmiert */
function bone(T,V,len,w,ang,C,n=0){if(len<1)return;if(V.deferred){V.deferred.push(()=>bone(T,{...V,deferred:null},len,w,ang,C,n));return;}const s=(V.seed||0)+n*17,base=Math.atan2(V.dir?.y??0,V.dir?.x??1),a=base+ang,cx=Math.cos(a),cy=Math.sin(a),nx=-cy,ny=cx,x0=V.A.x+(rnd(n,s)-.5)*3,y0=V.A.y+(rnd(n+1,s)-.5)*3;
 for(let i=0;i<len;i++){const ww=w*(1-.2*i/len);T.r(x0+cx*i+nx*(ww/2+1),y0+cy*i+ny*(ww/2+1),1,1,'#3a0c0a');for(let o=-ww/2;o<=ww/2;o+=.5){const c=o<-ww/4?'#f6efd8':o>ww/4?'#b5a684':'#e6dcc0';T.r(x0+cx*i+nx*o,y0+cy*i+ny*o,1,1,i<len*.2?(o>0?'#7a1712':'#a8372f'):c);}if(i>len*.2&&i<len*.6&&i%5===2)T.r(x0+cx*i+nx*ww/4,y0+cy*i+ny*ww/4,1,1,'#a8372f');}
 const ex=x0+cx*len,ey=y0+cy*len;for(let o=-w/2;o<=w/2;o+=.5){const j=Math.round((rnd(o*7,s)-.3)*3);T.r(ex+cx*j+nx*o,ey+cy*j+ny*o,1,1,'#efe6d0');}T.r(ex-cx*.5,ey-cy*.5,Math.max(1,w*.5),1,'#8a2a20');T.r(ex+nx*w*.3,ey+ny*w*.3,1,1,'#ffffff');}
/* Pumpen: Blut quillt im Herzschlag aus der Wunde, bei starken Wunden spritzt es in Bögen; wird langsam schwächer */
const PUMP={gutted:.8,scrape:.12,cut:.3,deepcut:.75,stab:.35,deepstab:.8,arrow:.45,sinew:.6,gut:.9,pierce:.85,fracture:.35,badfracture:.75,shatter:.9,pulp:1,sever:.6,skullfracture:.4};
const beatOf=k=>{const r=1.25,b=k*r;return {n:Math.floor(b),u:(b%1)/r};};
function pump(T,V,k,kind){const S=PUMP[kind]||0;if(!S||k<.05||!V?.A)return;const {n,u}=beatOf(k),fade=Math.max(.35,1-k/9),P=Math.exp(-u*7)*S*fade,s=V.seed||0;
 /* Quellen */T.oval(V.A.x,V.A.y+1,1+2.5*S+3*P,.8+1.6*S+2*P,'#8f1d16');T.oval(V.A.x-.5,V.A.y+.5,.6+1.5*P+S,.5+P,'#b02a20');if(P>.15)T.r(V.A.x-1,V.A.y-1,1,1,'#e8907c');
 /* Stoß: Tropfen fliegen im Bogen nach außen */if(S>=.3){const m=Math.round(4+S*16),up=-Math.PI/2;for(let i=0;i<m;i++){const t=u-(i%4)*.02;if(t<0||t>.75)continue;const a=up+(rnd(i+n*7,s)-.5)*2.2*(.5+S*.5),v=(18+rnd(i+2,s)*34)*S*fade,x=V.A.x+Math.cos(a)*v*t*1.6,y=V.A.y+Math.sin(a)*v*t*1.6+t*t*60;T.r(x,y,i%3?1:2,i%3?1:2,i%2?'#a8372f':'#c43a2c');}}}
/* Blut auf der Linse: Spritzer beim Treffer und bei starken Herzschlägen, laufen langsam herunter */
const LENS={through:.8,heart:.85,lung:.5,ribs:.3,ribseries:.55,sternum:.4,liver:.6,spleen:.5,kidney:.5,gutted:1,pelvis:.45,neckbreak:.5,larynx:.45,collarbone:.35,scrape:0,cut:.25,deepcut:.55,stab:.25,deepstab:.55,arrow:.35,sinew:.45,gut:.8,pierce:.7,fracture:.35,badfracture:.7,shatter:.85,pulp:1,sever:.9,skullfracture:.7,crush:.15};
let lensC=null;
function lensShot(g,w,h,o,k,kind){const A=LENS[kind]||0;if(!A||k<0||o.noLens)return;const seed=[...String((o.g?.id||'')+o.part+kind)].reduce((n,c)=>(n*31+c.charCodeAt(0))%9973,7),L=[];
 const add=(born,amt,i)=>{const cx=.1+rnd(i,seed)*.8,cy=.08+rnd(i+1,seed)*.55,r0=(.014+amt*.03)*(.6+rnd(i+2,seed)*.8),blobs=[],tiny=[],drips=[];const nb=2+Math.floor(rnd(i+3,seed)*3+amt*3);for(let j=0;j<nb;j++){const a=rnd(i*13+j,seed)*6.283,d=j?r0*(.5+rnd(i+j*5,seed)*1.2):0;blobs.push([cx+Math.cos(a)*d,cy+Math.sin(a)*d*.8,r0*(j?.3+rnd(i+j*3,seed)*.5:1)]);}
  for(let j=0;j<8+amt*22;j++){const a=rnd(i*7+j,seed)*6.283,d=r0*(1.4+rnd(i+j*9,seed)*5);tiny.push([cx+Math.cos(a)*d,cy+Math.sin(a)*d*.85,r0*(.08+rnd(i+j*11,seed)*.18)]);}
  for(let j=0;j<1+Math.floor(amt*3*rnd(i+8,seed));j++){const b=blobs[j%blobs.length];drips.push([b[0]+(rnd(i+j*4,seed)-.5)*b[2],b[1],b[2]*(.22+rnd(i+j*6,seed)*.25),.05+rnd(i+j*2,seed)*.3*amt,.012+rnd(i+j,seed)*.03]);}L.push({born,blobs,tiny,drips});};
 const n0=1+Math.round(A*2.5);for(let i=0;i<n0;i++)add(i*.03,A*(.6+rnd(i+40,seed)*.5),i*10);
 const S=PUMP[kind]||0;if(S>=.5){const nb=Math.floor(k*1.25);for(let b=1;b<=nb;b++)if(rnd(b+70,seed)<S*.55)add(b/1.25,A*.45,100+b*10);}
 const div=Math.max(2,Math.round(Math.min(w,h)/200)),W=Math.round(w/div),H=Math.round(h/div);if(!lensC)lensC=document.createElement('canvas');if(lensC.width!==W||lensC.height!==H){lensC.width=W;lensC.height=H;}const q=lensC.getContext('2d');q.clearRect(0,0,W,H);const D=Math.min(W,H);
 for(const sp of L){const age=k-sp.born;if(age<0)continue;const gr=cl(age/.08);for(const d of sp.drips){const Lh=Math.min(d[3],age*d[4])*H;q.globalAlpha=.85;q.fillStyle='#6d0f0c';q.fillRect(Math.round(d[0]*W-d[2]*D/2),Math.round(d[1]*H),Math.max(1,Math.round(d[2]*D)),Math.round(Lh));q.beginPath();q.fillStyle='#7a120e';q.arc(d[0]*W,d[1]*H+Lh,Math.max(1,d[2]*D*.75),0,6.283);q.fill();}
  q.globalAlpha=.8;q.fillStyle='#7d130f';for(const t of sp.tiny){q.beginPath();q.arc(t[0]*W,t[1]*H,Math.max(.7,t[2]*D*gr),0,6.283);q.fill();}
  for(const b of sp.blobs){const r=b[2]*D*gr;q.globalAlpha=.75;q.fillStyle='#5e0b09';q.beginPath();q.ellipse(b[0]*W,b[1]*H,r*1.1,r*.85,b[0]*9,0,6.283);q.fill();q.globalAlpha=.7;q.fillStyle='#8a1712';q.beginPath();q.ellipse(b[0]*W-r*.12,b[1]*H-r*.1,r*.8,r*.6,b[1]*7,0,6.283);q.fill();q.globalAlpha=.5;q.fillStyle='#d8705e';q.beginPath();q.arc(b[0]*W-r*.38,b[1]*H-r*.38,Math.max(.6,r*.16),0,6.283);q.fill();}}
 q.globalAlpha=1;g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;const fresh=cl(1-k/1.1)*A;if(fresh>0){g.globalAlpha=fresh*.2;g.fillStyle='#5a0000';g.fillRect(0,0,w,h);g.globalAlpha=1;}g.drawImage(lensC,0,0,w,h);g.restore();}
function stars(T,x,y,t,n=4,rad=22){for(let i=0;i<n;i++){const a=t*4+i*Math.PI*2/n,sx=x+Math.cos(a)*rad,sy=y+Math.sin(a)*rad*.3;if(Math.sin(a)>-.3){T.r(sx-2,sy,5,1,'#f4d37a');T.r(sx,sy-2,1,5,'#f4d37a');T.r(sx,sy,1,1,'#ffffff');}}}
// Heilung des Schädelbruchs (Vorschlag; Regeln legt Thomas fest): Tage im Krankenhaus bis zur vollständigen Ausheilung
const SKULL_DAYS=20,SKULL_STAGES=[['fresh','Frischer Bruch',0,0,'Notversorgung: Blutung stillen, Splitter entfernen'],['bandage','Kopfverband',1,3,'Bettruhe, Verband wird täglich gewechselt'],['patch','Wundauflage',4,7,'Wunde wird genäht und abgedeckt'],['scab','Wundschorf mit Fäden',8,13,'Verband ab, Knochen wächst langsam zusammen'],['scar','Vernarbung',14,19,'Haut schließt sich, Knochen festigt sich'],['plate','Ausgeheilt – Metallplatte',20,20,'Schädel mit Metallplatte versorgt, dauerhaft sichtbar']];
const skullStage=d=>{const x=SKULL_STAGES.find(v=>d>=v[2]&&d<=v[3])||SKULL_STAGES[5];return {id:x[0],name:x[1],from:x[2],to:x[3],text:x[4]};};
// Durchstich (Gang-Editor, gangarten.js – im Spiel noch nicht ausgelöst): die Waffe kommt von links, tritt am Körperrand ein,
// ist im Körper verdeckt (Körpermaske), die Spitze tritt am anderen Rand aus, hält zitternd, wird herausgerissen.
// Waffen im Durchstich, maßstabsgetreu in Zentimetern (vom Spitzenende gemessen); Farben aus der Güte (itemLook).
// pierce: wie weit die Waffe höchstens eindringen kann (Parierstange, Querholz oder Beil halten sie auf); Infinity = Schaft geht mit durch.
const WCM={
 spear:{pierce:Infinity,parts:[['head',0,25,3.2],['socket',25,30,2.4],['shaft',30,400,2.6]]},
 javelin:{pierce:Infinity,parts:[['head',0,12,2],['socket',12,15,1.9],['shaft',15,400,2]]},
 trident:{pierce:21,prongs:[-6.5,0,6.5],parts:[['prong',0,20,1.4],['bar',20,23,17],['socket',23,27,2.6],['shaft',27,400,2.6]]},
 halberd:{pierce:17,parts:[['spike',0,18,2.2],['axe',18,34,3],['shaft',34,400,2.6]]},
 dagger:{pierce:23,parts:[['blade',0,24,3.4],['guard',24,26,8],['grip',26,36,2.4],['pommel',36,39,3.4]]},
 short:{pierce:40,parts:[['blade',0,42,4.6],['guard',42,44,9],['grip',44,55,2.8],['pommel',55,59,4]]},
 gladius:{pierce:48,parts:[['blade',0,50,5.4],['guard',50,53,10],['grip',53,64,3],['pommel',64,69,5]]},
 long:{pierce:80,fuller:true,parts:[['blade',0,82,4.6],['guard',82,85,18],['grip',85,102,2.8],['pommel',102,106,4.2]]},
 greatsword:{pierce:108,fuller:true,parts:[['blade',0,110,5.6],['guard',110,114,26],['grip',114,140,3.2],['pommel',140,145,5.2]]},
 rapier:{pierce:90,parts:[['blade',0,92,2.2],['guard',92,95,14],['grip',95,108,2.6],['pommel',108,111,4]]},
 /* Geschosse: fliegen herein und bleiben stecken (kein Herausreißen); Pfeil und Bolzen gehen nur durch Glieder und Hals */
 bow:{pierce:30,proj:true,parts:[['head',0,4,1.6],['shaft',4,50,.9],['fletch',50,62,2.6],['nock',62,64,1]]},
 crossbow:{pierce:26,proj:true,parts:[['head',0,3,1.9],['shaft',3,26,1.3],['fletch',26,34,2.4]]},
 throwaxe:{pierce:6,proj:true,parts:[['spike',0,6,2.2],['axe',6,20,3],['shaft',20,52,2.2]]}};
const PXCM={head:2.4,neck:2.6,chest:2.2,belly:2.2,shoulder:2.4,upperarm:2.8,forearm:3,hand:3.4,thigh:2.4,shin:2.8,foot:3.2};
const NGK={dagger:1.2,short:1.4,gladius:1.45,long:1.9,greatsword:2.3,throwaxe:1.05};/* cm je Bildpunkt der Waffe */
function throughFx(T,V,k,C){const MK=V.mask,inside=(x,y)=>{x=Math.round(x);y=Math.round(y);return !!MK&&x>=0&&y>=0&&x<FW&&y<FH&&MK[y*FW+x]===1;};
 const vw=V.view,A0=V.A0||(V.A0={x:V.A.x,y:V.A.y});let u=vw==='head'?{x:1,y:-.1}:vw==='neck'?{x:1,y:.03}:['chest','belly'].includes(vw)?{x:1,y:.18}:Math.abs(V.dir.y)>.35?{x:1,y:.15}:{x:-V.dir.y,y:V.dir.x};if(u.x<0)u={x:-u.x,y:-u.y};const ul=Math.hypot(u.x,u.y);u={x:u.x/ul,y:u.y/ul};if(V.U)u=V.U;let nx=-u.y,ny=u.x;
 const tubeV=['upperarm','forearm','thigh','shin'].includes(vw)&&V.P?.length>1,front=['chest','belly','head','hand','foot','shoulder'].includes(vw)||tubeV;
 /* Rumpf, Kopf, Hand, Fuß, Schulter: Eintritt vorn an der Wunde, Austritt am Rand; Arme und Beine: quer durch die Gliedröhre
    (Breite aus der Ansicht, unabhängig vom Körper dahinter); Hals: von Rand zu Rand */
 if(!V.E&&tubeV){let best=null;for(let i=1;i<V.P.length;i++){const p0=V.P[i-1],p1=V.P[i],dx=p1.x-p0.x,dy=p1.y-p0.y,L2=dx*dx+dy*dy||1,t=cl(((A0.x-p0.x)*dx+(A0.y-p0.y)*dy)/L2),cx=p0.x+dx*t,cy=p0.y+dy*t,dd=Math.hypot(A0.x-cx,A0.y-cy);if(!best||dd<best.dd)best={dd,w:(p0.w||24)+((p1.w||24)-(p0.w||24))*t,dir:{x:dx/Math.sqrt(L2),y:dy/Math.sqrt(L2)},c:{x:cx,y:cy}};}
  /* Stoßrichtung quer zur Gliedachse, leicht schräg (15°) – nie längs am Glied entlang */
  {const d=best.dir;let p={x:-d.y,y:d.x};if(Math.abs(p.x)<.3?p.y<0:p.x<0)p={x:-p.x,y:-p.y};const r=.26*(p.x*d.x+p.y*d.y>=0?1:Math.sign(d.x)||1),c=Math.cos(r),sN=Math.sin(r);u={x:p.x*c-p.y*sN,y:p.x*sN+p.y*c};if(u.x<-.05){u={x:-u.x,y:-u.y};}V.U=u;nx=-u.y;ny=u.x;}
  const sn=Math.max(.35,Math.abs(u.x*best.dir.y-u.y*best.dir.x)),h=best.w/2/sn;V.E={x:best.c.x-u.x*h,y:best.c.y-u.y*h};V.X={x:best.c.x+u.x*h,y:best.c.y+u.y*h};}
 if(!V.E){let a=0,b=0;if(!front)while(a<120&&inside(A0.x-u.x*a,A0.y-u.y*a))a++;else a=1;while(b<120&&inside(A0.x+u.x*b,A0.y+u.y*b))b++;V.E={x:A0.x-u.x*(a-1),y:A0.y-u.y*(a-1)};V.X={x:A0.x+u.x*(b-1),y:A0.y+u.y*(b-1)};}
 /* von hinten: Eintritt an der abgewandten Seite (verdeckt), Austritt vorn an der Wunde */if(C.fromBack&&front&&!tubeV&&!V.swapped){V.swapped=true;const e=V.E;V.E=V.X;V.X=e;}if(V.swapped){u={x:-u.x,y:-u.y};nx=-u.y;ny=u.x;}
 const E=V.E,X=V.X,span=Math.hypot(X.x-E.x,X.y-E.y),wid=WCM[C.wid]?C.wid:'gladius',W=WCM[wid],S=PXCM[vw]||2.4,look=M.itemLook?.({kind:'weapon',q:C.wq??2})||{metal:'#a3b2ac',edge:'#dae1ca',trim:'#a4844e'};
 const maxPen=W.pierce*S,proj=!!(W.proj||C.thrown),exit=wid!=='halberd'&&maxPen>span+3&&!(W.proj&&['chest','belly','head'].includes(vw)),/* Hellebarde: nur der Stachel dringt ein, nie hinten heraus */pen=exit?Math.min(span+Math.min(30,maxPen-span),maxPen):Math.min(maxPen,span-2),bone=!['belly','neck'].includes(vw);
 // Zeitplan: anfliegen (k<0), hineinstoßen (0–0,16), halten und zittern, herausreißen (1,45–1,72)
 const tipD=proj?(k<0?-260*cl(-k/.2):k<.05?pen*out_(k/.05):pen+Math.sin(k*40)*Math.exp(-k*5)*1.2):k<0?-150*cl(-k/.3):k<.16?pen*out_(k/.16):k<1.45?pen+Math.sin(k*46)*.5:k<1.72?pen-(pen+170)*cl((k-1.45)/.27)**2:-999,through=exit&&k>=0&&tipD>span+1,inT=k>=0&&(proj||k<1.72);
 const hidden=(x,y,along)=>inT&&(front?along>0&&along<span:inside(x,y));
 // Wunden, Blut im Bild
 if(k>=0){const keep={x:V.A.x,y:V.A.y},lip0=V.lip;V.A={x:E.x,y:E.y};hole(T,V,k,2.4+(wid==='trident'?2:0));flow(T,V,k,4,24);
  if(exit&&(through||k>1.72)){V.A={x:X.x,y:X.y};hole(T,V,k,3.4);T.r(X.x+1,X.y-3,2,1,'#e8907c');flow(T,V,k,6,36);}
  V.A=front&&exit?{x:(E.x+X.x+u.x*14)/2,y:(E.y+X.y)/2}:keep;V.lip=lip0;
  // Austritt: Blut und (bei Knochen) Splitter fliegen in Stoßrichtung weiter, fallen mit der Schwerkraft
  const tEx=exit?.16*cl(span/Math.max(1,pen)):99;if(k>tEx){const kk=k-tEx;for(let i=0;i<26;i++){const sp=40+((i*37)%50),a=(((i*53)%21)/21-.5)*.9,vx=(u.x*Math.cos(a)-u.y*Math.sin(a))*sp,vy=(u.y*Math.cos(a)+u.x*Math.sin(a))*sp,life=.5+((i*13)%9)/12;if(kk>life)continue;T.r(X.x+vx*kk,X.y+vy*kk+70*kk*kk,i%5?2:1,i%5?2:1,i%3?'#a8372f':'#c9584a');}
   if(bone&&kk<.9)for(let i=0;i<8;i++){const sp=30+((i*41)%30),a=(((i*29)%17)/17-.5)*1.2;T.r(X.x+(u.x*Math.cos(a)-u.y*Math.sin(a))*sp*kk,X.y+(u.y*Math.cos(a)+u.x*Math.sin(a))*sp*kk+60*kk*kk,i%2?2:1,1,'#efe6cc');}}
  // Herausreißen: Schwall aus beiden Wunden, nach vorn bzw. hinten
  if(!proj&&k>1.5&&k<2.6){const kk=k-1.5;for(let i=0;i<22;i++){const sp=30+((i*31)%60),a=(((i*47)%19)/19-.5)*1.1,life=.4+((i*11)%9)/10;if(kk>life)continue;const dx=-(u.x*Math.cos(a)-u.y*Math.sin(a))*sp,dy=-(u.y*Math.cos(a)+u.x*Math.sin(a))*sp;T.r(E.x+dx*kk,E.y+dy*kk+80*kk*kk,2,2,i%3?'#a8372f':'#7a1a14');if(exit&&i%2)T.r(X.x-dx*kk*.6,X.y-dy*kk*.6+80*kk*kk,2,1,'#a8372f');}}}
 if(tipD<-160)return;
 // Waffe zeichnen: Querschnitt für Querschnitt von der Spitze nach hinten, im Körper verdeckt
 const tx=E.x+u.x*tipD,ty=E.y+u.y*tipD,bloodTo=Math.max(0,Math.min(tipD,pen)),wet=k>=0;
 const dot=(x,y,c,along)=>{if(!hidden(x,y,along))T.r(x,y,1,1,c);};
 const total=Math.min(Math.max(...W.parts.map(p=>p[2]))*S,260);
 const NG=(!W.proj||wid==='throwaxe')&&C.stueck&&M.modellBild?.(C.stueck)&&window.AT3ARSENALBILD?.raster(C.stueck,{x:tx,y:ty,ang:Math.atan2(u.y,u.x),k:S*(NGK[wid]||1.5),durch:Math.max(0,tipD),schaft:W.pierce===Infinity||wid==='trident'||wid==='halberd'?260:0,blut:k>.16?.8:0},(x,y,c,h)=>dot(x,y,c,tipD-h));/* NG2: Arsenal-Stück */
 for(let d=NG?total:0;d<total;d+=.7){const cm=d/S,part=W.parts.find(p=>cm>=p[1]&&cm<p[2]);if(!part)break;const [kind,from,to,wcm0]=part,wcm=kind==='bar'||kind==='guard'?wcm0*.8:wcm0*.62,x=tx-u.x*d,y=ty-u.y*d,along=tipD-d;let half=wcm*S/2,c=look.metal,ce=look.edge;
  if(kind==='head'){const f=(cm-from)/(to-from);half=Math.max(.6,(f<.65?f/.65:1-(f-.65)/.35*.55)*wcm*S/2);}
  else if(kind==='blade'&&cm<6)half=Math.max(.5,cm/6*wcm*S/2);
  else if(kind==='spike'){half=Math.max(.5,(cm/18)*wcm*S/2);}
  else if(kind==='shaft'){c=W.proj&&wid!=='throwaxe'?(d%6<1?'#6a4a28':'#8a6a3c'):d%5<1?'#5a3c22':'#7a5232';ce=W.proj?'#c49a58':'#9a6e44';}
  else if(kind==='fletch'){const f=(cm-from)/(to-from);half=wcm*S/2*(f<.2?f/.2:1);c=Math.floor(d/2)%2?'#f0ead8':'#cfc6b0';ce=wid==='bow'?'#b8423a':'#4a3a2a';}
  else if(kind==='nock'){c='#3a2a1c';ce=c;}
  else if(kind==='grip'){c=(Math.floor(d/2)%2)?'#4a3424':'#6e5230';ce=c;}
  else if(kind==='guard'||kind==='pommel'||kind==='socket'||kind==='bar'){c=look.trim;ce=mix(look.trim,'#ffffff',.3);}
  const blood=wet&&along>-1&&along<bloodTo+.5&&['blade','head','prong','spike'].includes(kind)&&(along<pen-1||!exit||k>.16);
  if(W.prongs&&kind==='prong'){for(const o of W.prongs){const ox=nx*o*S,oy=ny*o*S;for(let w=-half;w<=half;w+=.8){const px=x+ox+nx*w,py=y+oy+ny*w;dot(px,py,blood?(w>0?'#9d2f2a':'#c9584a'):Math.abs(w)>half-.9?ce:c,along);}if(cm<4)dot(x+ox-nx*2-u.x*1,y+oy-ny*2,c,along);}continue;}
  if(kind==='axe'){// Hellebarde: Beil nach einer Seite, Haken zur anderen
   const f=(cm-from)/(to-from),blade=Math.sin(f*Math.PI)*6*S,hook=f>.3&&f<.7?2.4*S:0;for(let w=-hook;w<=blade;w+=.8)dot(x+nx*w,y+ny*w,w>blade-1.2?look.edge:w<-hook+1.2&&hook?look.edge:c,along);continue;}
  for(let w=-half;w<=half;w+=.8){const px=x+nx*w,py=y+ny*w,edge=Math.abs(w)>half-1,fuller=W.fuller&&kind==='blade'&&Math.abs(w)<.8&&cm>8;let col=edge?ce:fuller?mix(c,'#000000',.35):c;if(kind==='blade'&&w<-half+1.6)col=mix(col,'#ffffff',.25);if(blood&&(Math.floor(d*.9+w*1.7)%3===0||Math.abs(w)<half*.45))col=(Math.floor(d+w)%2)?'#9d2f2a':'#b8463a';dot(px,py,col,along);}}
 // Blut tropft von der ausgetretenen Spitze
 if(through&&k<1.45){const n=Math.floor(k*6);for(let i=0;i<Math.min(n,6);i++){const t2=(k*1.4+i/6)%1;T.r(tx-u.x*3+(i%2),ty+2+t2*30,1,2,'#8f1d16');}}
 // Tempolinien beim Anflug
 if(k<0&&k>-.3)for(let i=0;i<6;i++){const o=(i-2.5)*4,x=tx-u.x*70+nx*o,y=ty-u.y*70+ny*o;for(let j=0;j<34;j+=2)T.r(x-u.x*j,y-u.y*j,1,1,'#ffffff22');}}
// ---------- Innere Verletzungen (Gang-Editor, Vorschlag – im Spiel noch nicht ausgelöst) ----------
// Über der Stelle öffnet sich ein anatomisches Fenster (Haut reißt kreisförmig auf, Rand glimmt): darin Knochen und Organe,
// an denen die Verletzung abläuft. Alles pixelweise innerhalb der Körpermaske.
const TAU=Math.PI*2,BONE='#efe6cc',BONE_S='#c9bd9a',BONE_D='#6b5a44',MARROW='#b8423a';
function cutaway(T,V,k,R,ry){const A=V.A,MK=V.mask,o=out(cl((k+.02)/.3)),r=R*o,rr=(ry||R)*o;
 const inW=(x,y)=>{const dx=(x-A.x)/Math.max(1,r),dy=(y-A.y)/Math.max(1,rr);const X=Math.round(x),Y=Math.round(y);return dx*dx+dy*dy<=1&&X>=0&&Y>=0&&X<FW&&Y<FH&&(!MK||MK[Y*FW+X]);};
 for(let y=Math.floor(A.y-rr);y<=A.y+rr;y++)for(let x=Math.floor(A.x-r);x<=A.x+r;x++)if(inW(x,y)){const d=Math.hypot((x-A.x)/r,(y-A.y)/rr);T.r(x,y,1,1,d>.86?'#4a1210':d>.6?'#2e0b0a':'#240807');}
 return {inW,r,ry:rr,A,ok:r>2};}
function rim(T,W,k){if(!W.ok)return;const n=64;for(let i=0;i<n;i++){const a=i/n*TAU,j=1+((i*37)%5)*.04,x=W.A.x+Math.cos(a)*W.r*j,y=W.A.y+Math.sin(a)*W.ry*j;if(!W.inW(W.A.x+Math.cos(a)*W.r*.9,W.A.y+Math.sin(a)*W.ry*.9))continue;T.r(x,y,1,1,i%3?'#a8372f':'#e8907c');}
 if(k<.6){const g=1-k/.6;for(let i=0;i<n;i+=2){const a=i/n*TAU;T.r(W.A.x+Math.cos(a)*(W.r+1),W.A.y+Math.sin(a)*(W.ry+1),1,1,g>.5?'#ffd27a':'#c98a3a');}}}
function px(T,W,x,y,c,w=1,h=1){if(W.inW(x,y))T.r(x,y,w,h,c);}
function ribBand(T,W,y0,slope,curve,brk,gap,drop,crackK){// eine Rippe als gebogenes Band; brk: Bruchstelle (x), gap: Spalt, drop: Versatz
 for(let x=Math.floor(W.A.x-W.r);x<=W.A.x+W.r;x++){const dx=x-W.A.x,yc=y0+dx*slope+dx*dx*curve,after=brk!=null&&x>brk,off=after?drop:0;if(brk!=null&&Math.abs(x-brk)<gap/2)continue;
  for(let t=0;t<4;t++){const y=Math.round(yc+t+off);px(T,W,x,y,t===0?'#fbf5e6':t===3?BONE_D:t===2?BONE_S:BONE);}}
 if(brk!=null&&crackK>0){for(let i=0;i<5;i++){px(T,W,brk-gap/2-1,y0+(brk-W.A.x)*slope+i-1,i%2?MARROW:'#fbf5e6');px(T,W,brk+gap/2+1,y0+(brk-W.A.x)*slope+i-1+drop,i%2?MARROW:'#fbf5e6');}}}
function splinters(T,W,x,y,k,n,seed,spread=1){for(let i=0;i<n;i++){const a=((i*53+seed)%20)/20*TAU,v=(8+((i*31+seed)%10))*spread,u=cl(k/.5),X=x+Math.cos(a)*v*u,Y=y+Math.sin(a)*v*u+u*u*6;px(T,W,X,Y,i%3?BONE:'#fbf5e6',i%4?1:2,1);}}
function bleedIn(T,W,x,y,k,amt,seed){const n=Math.round(amt*cl(k/1.2)*40);for(let i=0;i<n;i++){const a=((i*71+seed)%40)/40*TAU,d=((i*17+seed)%13)*cl(k/1.2)*amt*.8,yy=y+Math.sin(a)*d*.6+cl(k-.3)*((i*13)%7);px(T,W,x+Math.cos(a)*d,yy,i%3?'#8f1d16':'#b02a20',2,2);}}
function poolUp(T,W,k,from,amt){const lvl=W.A.y+W.ry-cl((k-from)/2)*W.ry*2*amt;for(let y=Math.floor(lvl);y<=W.A.y+W.ry;y++)for(let x=Math.floor(W.A.x-W.r);x<=W.A.x+W.r;x++)px(T,W,x,y,(x+y)%5?'#6b0f0b':'#8f1d16');}
const sideOf=V=>(V.seed||0)%2?'links':'rechts';
const INNER={
 ribs:(T,V,k)=>{const W=cutaway(T,V,k,24,20);if(!W.ok)return;const c=W.A.y-2;for(let y=W.A.y-W.ry;y<W.A.y+W.ry;y+=2)for(let x=W.A.x-W.r;x<W.A.x+W.r;x+=3)px(T,W,x+((y*7)%3),y,'#8a3a3a');
  const crack=cl((k-.05)/.25),gap=2+crack*3;for(let i=-2;i<=2;i++)ribBand(T,W,c+i*8,.18,.004,i===0?W.A.x+2:null,gap,i===0?crack*3:0,crack);
  if(crack>0)splinters(T,W,W.A.x+2,c,k,10,V.seed||1);bleedIn(T,W,W.A.x+2,c+2,k,.8,V.seed||1);rim(T,W,k);},
 ribseries:(T,V,k)=>{const W=cutaway(T,V,k,26,22);if(!W.ok)return;const c=W.A.y-6;for(let y=W.A.y-W.ry;y<W.A.y+W.ry;y+=2)for(let x=W.A.x-W.r;x<W.A.x+W.r;x+=3)px(T,W,x+((y*7)%3),y,'#7a3030');
  for(let i=-2;i<=3;i++){const ci=i>=-1&&i<=1?cl((k-(.05+(i+1)*.22))/.2):0;ribBand(T,W,c+i*8,.15,.003,ci>0?W.A.x+(i*3):null,2+ci*4,ci*(4+i),ci);if(ci>0&&ci<1)splinters(T,W,W.A.x+i*3,c+i*8,k-(.05+(i+1)*.22),6,(V.seed||1)+i,.8);}
  bleedIn(T,W,W.A.x,c+6,k,1.1,V.seed||2);rim(T,W,k);},
 sternum:(T,V,k)=>{const W=cutaway(T,V,k,18,26);if(!W.ok)return;const crack=cl((k-.05)/.25),cy=W.A.y;
  for(let i=-3;i<=3;i++)for(const s of [-1,1])for(let x=0;x<16;x++){const X=W.A.x+s*(5+x),Y=W.A.y+i*8+x*.3;px(T,W,X,Y,BONE_S,1,2);}
  for(let y=Math.floor(W.A.y-W.ry);y<=W.A.y+W.ry;y++){const off=y>cy?crack*3:0;for(let x=-4;x<=4;x++)if(!(Math.abs(y-cy)<1+crack*2))px(T,W,W.A.x+x+off*.4,y+off,x===-4?'#fbf5e6':x===4?BONE_D:BONE);}
  if(crack>0)splinters(T,W,W.A.x,cy,k,12,V.seed||3);bleedIn(T,W,W.A.x,cy+3,k,.7,V.seed||3);rim(T,W,k);},
 lung:(T,V,k)=>{const W=cutaway(T,V,k,25,21);if(!W.ok)return;const col=cl((k-.35)/1.6),sz=1-col*.45,c=W.A.y;
  for(let y=Math.floor(W.A.y-W.ry);y<=W.A.y+W.ry;y++)for(let x=Math.floor(W.A.x-W.r);x<=W.A.x+W.r;x++){const dx=(x-W.A.x+4)/(W.r*.9*sz),dy=(y-W.A.y)/(W.ry*.95*sz);if(dx*dx+dy*dy<1){const sh=dx*.6-dy*.5;px(T,W,x,y,(x*3+y*5)%7===0?'#c97a7a':sh>.2?'#e8a8a8':sh<-.3?'#b06060':'#d98a8a');}}
  const crack=cl((k-.05)/.2);for(let i=-2;i<=2;i++)ribBand(T,W,c+i*8,.16,.004,i===0?W.A.x+4:null,2+crack*2,i===0?crack*5:0,crack);
  if(k>.2){for(let i=0;i<14;i++){const u=((k*1.3+i/14)%1),x=W.A.x+6+((i*29)%12)-6,y=c+4-u*16;px(T,W,x,y,u<.5?'#f6e6e6':'#e8b0b0',(i%3?1:2),(i%3?1:2));}bleedIn(T,W,W.A.x+4,c+6,k,1,V.seed||4);}rim(T,W,k);},
 heart:(T,V,k)=>{const W=cutaway(T,V,k,24,22);if(!W.ok)return;const rate=k<.15?7.5:Math.max(1.2,7.5-(k-.15)*2.6),ph=k*rate,beat=Math.max(0,Math.sin(ph))**6,dead=k>2.6,s=(1+(dead?0:beat*.12))*(1-cl((k-1.6)/1.5)*.12),cx=W.A.x-2,cy=W.A.y+1;
  for(let y=Math.floor(W.A.y-W.ry);y<=W.A.y+W.ry;y++)for(let x=Math.floor(W.A.x-W.r);x<=W.A.x+W.r;x++){const X=(x-cx)/(13*s),Y=(y-cy)/(13*s),hh=(X*X+Y*Y-1)**3-X*X*(-Y)**3;if(hh<=0){const sh=-X*.5-Y*.4,pale=cl((k-1.2)/1.6)*.4;px(T,W,x,y,mix(sh>.3?'#d0584a':sh<-.3?'#7a1a14':'#a8302a','#5a4a48',pale));}}
  for(let i=0;i<6;i++)px(T,W,cx+4+i,cy-11-i*1.5,'#7a2a6a',2,1);for(let i=0;i<5;i++)px(T,W,cx-6-i,cy-10-i,'#c03a30',2,1);
  if(k>.08){/* die Waffe selbst zeichnet weaponFx (Stich von oben links) */
   if(!dead&&beat>.4)for(let i=0;i<10;i++){const a=-1.4+(i%5)*.35,d=beat*(6+i);px(T,W,cx+3+Math.cos(a)*d,cy+Math.sin(a)*d,'#d33a2c',2,2);}bleedIn(T,W,cx,cy+6,k,1.2,V.seed||5);poolUp(T,W,k,.6,.35);}rim(T,W,k);},
 liver:(T,V,k)=>{const W=cutaway(T,V,k,26,19);if(!W.ok)return;const tear=cl((k-.05)/.5);
  for(let y=Math.floor(W.A.y-W.ry);y<=W.A.y+W.ry;y++)for(let x=Math.floor(W.A.x-W.r);x<=W.A.x+W.r;x++){const dx=(x-W.A.x-3)/(W.r*.95),dy=(y-W.A.y+2+dx*5)/(W.ry*.75);if(dx*dx+dy*dy<1){const sh=-dx*.3-dy*.6;px(T,W,x,y,(x*7+y*3)%11===0?'#8e2c24':sh>.3?'#8e2c24':sh<-.4?'#4a120e':'#6b1f1a');}}
  for(let i=0;i<22*tear;i++){const x=W.A.x-10+i,y=W.A.y-6+i*.5+((i*7)%3)-1;px(T,W,x,y,'#1a0505',1,2);px(T,W,x,y+2,'#b02a20');}
  bleedIn(T,W,W.A.x,W.A.y+4,k,1.4,V.seed||6);poolUp(T,W,k,.5,.6);rim(T,W,k);},
 spleen:(T,V,k)=>{const W=cutaway(T,V,k,20,18);if(!W.ok)return;const burst=cl((k-.05)/.25);
  for(let y=Math.floor(W.A.y-W.ry);y<=W.A.y+W.ry;y++)for(let x=Math.floor(W.A.x-W.r);x<=W.A.x+W.r;x++){const dx=(x-W.A.x)/(11+burst*2),dy=(y-W.A.y-dx*4)/7;if(dx*dx+dy*dy<1&&!(burst>.3&&Math.abs(dx*3-dy)<.3*burst))px(T,W,x,y,dy<-.4?'#9a3a4a':'#7a2a3a');}
  if(burst>0)for(let i=0;i<24;i++){const a=i/24*TAU,d=burst*(10+((i*13)%8)),x=W.A.x+Math.cos(a)*d,y=W.A.y+Math.sin(a)*d*.7+cl(k-.3)*6;px(T,W,x,y,'#b02a20',2,2);}
  poolUp(T,W,k,.4,.55);rim(T,W,k);},
 kidney:(T,V,k)=>{const W=cutaway(T,V,k,20,20);if(!W.ok)return;
  for(let y=Math.floor(W.A.y-W.ry);y<=W.A.y+W.ry;y++)for(let x=Math.floor(W.A.x-W.r);x<=W.A.x+W.r;x++){const dx=(x-W.A.x)/8,dy=(y-W.A.y)/13,notch=(x-W.A.x+9)**2+(y-W.A.y)**2<20;if(dx*dx+dy*dy<1&&!notch)px(T,W,x,y,dx>.4?'#a84a3a':'#8a3a30');}
  for(let i=0;i<4;i++)px(T,W,W.A.x-6-i,W.A.y+i*2-3,'#e0c070',1,1);
  if(k>.05){bleedIn(T,W,W.A.x,W.A.y,k,1,V.seed||7);poolUp(T,W,k,.6,.45);}rim(T,W,k);},
 gutted:(T,V,k)=>{const A=V.A,open=out(cl((k-.02)/.35)),w=30,h=3+open*7,MK=V.mask,inM=(x,y)=>{x=Math.round(x);y=Math.round(y);return !MK||x>=0&&y>=0&&x<FW&&y<FH&&MK[y*FW+x];};
  for(let x=-w;x<=w;x++){const hh=h*Math.sqrt(1-(x/w)**2);for(let y=-hh;y<=hh;y++)if(inM(A.x+x,A.y+y))T.r(A.x+x,A.y+y,1,1,Math.abs(y)>hh-1.5?'#c9584a':'#3a0a08');}
  const slide=cl((k-.35)/1.6);for(let i=0;i<9;i++){const lx=A.x-22+i*5.5,ly=A.y+Math.sin(i*1.7)*2+slide*(10+((i*7)%9))*(i%3?1:.6),rr=3.2+((i*5)%3)*.6;if(k<.3)continue;
   for(let y=-rr;y<=rr;y++)for(let x=-rr;x<=rr;x++)if(x*x+y*y<=rr*rr){const sh=-x*.3-y*.5;T.r(lx+x,ly+y,1,1,sh>1?'#f2c4c4':sh<-1?'#b86a6a':'#e0a0a0');}T.r(lx-1,ly-rr+1,2,1,'#fbe0e0');}
  for(let i=0;i<14;i++){const x=A.x-26+i*4,len=cl((k-.2-i*.03)/1.2)*20;if(len>0)T.r(x,A.y+h,1,len,'#8f1d16');}},
 pelvis:(T,V,k)=>{const W=cutaway(T,V,k,28,18);if(!W.ok)return;const crack=cl((k-.05)/.25),cy=W.A.y+2;
  for(const s of [-1,1])for(let a=0;a<28;a++){const t=a/27,x=W.A.x+s*(4+t*22),y=cy-8+Math.sin(t*Math.PI)*-7+t*12,brk=s===1&&Math.abs(t-.5)<.05+crack*.04;if(brk)continue;const dy=s===1&&t>.5?crack*3:0;for(let j=0;j<5-t*2;j++)px(T,W,x,y+j+dy,j===0?'#fbf5e6':j>=3?BONE_S:BONE);}
  for(let x=-5;x<=5;x++)for(let j=0;j<4;j++)px(T,W,W.A.x+x,cy+6+j,j===0?'#fbf5e6':BONE);
  if(crack>0)splinters(T,W,W.A.x+15,cy-2,k,10,V.seed||8);bleedIn(T,W,W.A.x+12,cy+2,k,1,V.seed||8);rim(T,W,k);},
 neckbreak:(T,V,k)=>{const W=cutaway(T,V,k,11,28);if(!W.ok)return;const hit=cl((k-.03)/.15),n=7,top=W.A.y-W.ry+2,hgt=(W.ry*2-4)/n,bad=2+((V.seed||0)%3);// C1..C7, gebrochen C3–C5
  for(let y=Math.floor(W.A.y-W.ry);y<=W.A.y+W.ry;y++)px(T,W,W.A.x+3+(y>top+hgt*(bad+.5)?hit*4:0),y,'#e8d28a',1,1);// Rückenmark
  for(let i=0;i<n;i++){const y0=top+i*hgt,sh=i===bad?hit*5:i>bad?hit*3:0,tilt=i===bad?hit*.25:0;for(let y=0;y<hgt-1.5;y++)for(let x=-6;x<=6;x++){const X=W.A.x+x+sh+(y-hgt/2)*tilt,Y=y0+y;if(i===bad&&hit>.3&&Math.abs(x+y-3)<1)continue;px(T,W,X,Y,x===-6?'#fbf5e6':x>=5?BONE_D:(y===0?'#fbf5e6':BONE));}
   for(let x=-5;x<=5;x++)px(T,W,W.A.x+x+sh,y0+hgt-1.5,i===bad||i===bad-1?(hit>.2?'#b02a20':'#b0a080'):'#b0a080',1,1);}
  if(hit>0){splinters(T,W,W.A.x+2,top+hgt*bad+2,k,12,V.seed||9,.7);bleedIn(T,W,W.A.x+6,top+hgt*bad+3,k,.8,V.seed||9);}
  // Beschriftung der Wirbel am Rand
  rim(T,W,k);},
 larynx:(T,V,k)=>{const W=cutaway(T,V,k,13,22);if(!W.ok)return;const crush=cl((k-.05)/.2);
  for(let i=0;i<6;i++){const y=W.A.y+4+i*3;for(let x=-5;x<=5;x++)px(T,W,W.A.x+x,y,'#d8c8b8',1,2);}
  for(let y=-10;y<=3;y++){const half=8-Math.abs(y+3)*.4,dent=y>-8&&y<0?crush*4*(1-Math.abs(y+4)/4):0;for(let x=-half;x<=half;x++){const X=W.A.x+x,Y=W.A.y-6+y+(Math.abs(x)<3?dent:0);px(T,W,X,Y,x<-half+1.5?'#fbf5e6':x>half-1.5?'#a89888':'#e8d8c8');}}
  if(crush>0){for(let i=0;i<6;i++)px(T,W,W.A.x-3+i,W.A.y-8+i*.6+crush*3,'#6b2420');splinters(T,W,W.A.x,W.A.y-6,k,8,V.seed||10,.6);bleedIn(T,W,W.A.x,W.A.y,k,.7,V.seed||10);}
  if(k>.4)for(let i=0;i<8;i++){const u=((k*1.1+i/8)%1);px(T,W,W.A.x-2+((i*5)%5),W.A.y+14-u*20,'#f6e6e6');}rim(T,W,k);},
 collarbone:(T,V,k)=>{const W=cutaway(T,V,k,24,12);if(!W.ok)return;const crack=cl((k-.05)/.2),bx=W.A.x+2;
  for(let x=Math.floor(W.A.x-W.r);x<=W.A.x+W.r;x++){const after=x>bx,dy=after?-crack*4:0;if(Math.abs(x-bx)<1+crack*2)continue;const yc=W.A.y-2+Math.sin((x-W.A.x)/W.r*Math.PI)*-2+dy;for(let t=0;t<4;t++)px(T,W,x,yc+t,t===0?'#fbf5e6':t===3?BONE_D:BONE);}
  if(crack>0)splinters(T,W,bx,W.A.y,k,10,V.seed||11);bleedIn(T,W,bx,W.A.y+3,k,.8,V.seed||11);rim(T,W,k);}};
function out_(v){v=cl(v);return 1-(1-v)*(1-v);}

const EFFECT={
 through:Object.assign((T,V,k,C)=>throughFx(T,V,k,C),{pre:true,ownWeapon:true}),
 ...INNER,
 scrape:(T,V,k)=>{for(let i=0;i<5;i++){const p=out((k-i*.02)/.1),x=V.A.x-8+i*4,y=V.A.y-5+i*1.2;for(let j=0;j<9*p;j++)T.r(x+j*.5,y+j,1,1,j%3?WET:'#d98a78');}},
 cut:(T,V,k)=>{gash(T,V,k,16,2);flow(T,V,k,2,9);},
 deepcut:(T,V,k)=>{gash(T,V,k,26,5);flow(T,V,k,6,24);if(k>.2&&k<1.4)spurt(T,V,k,5,10);},
 stab:(T,V,k)=>{hole(T,V,k,2);flow(T,V,k,1,9);},
 deepstab:(T,V,k)=>{hole(T,V,k,3.5);flow(T,V,k,4,22);spurt(T,V,k,7,13+Math.sin(k*9)*3);},
 arrow:(T,V,k)=>{hole(T,V,k,2);flow(T,V,k,2,12);},
 sinew:(T,V,k)=>{gash(T,V,k,20,4);flow(T,V,k,4,18);const p=out(k/.3),nx=-V.dir.y,ny=V.dir.x;for(const s of [-1,1]){const bx=V.A.x+nx*s*3,by=V.A.y+ny*s*3;for(let i=0;i<6;i++)T.r(bx+V.dir.x*s*(2+i*p)+Math.sin(i*1.3)*1.2,by+V.dir.y*s*(2+i*p),1.5,1.5,i<4?'#f1e8d2':'#d6ccb2');}},
 gut:(T,V,k)=>{patch(T,V,k,24,['#5a2a3a','#3a1620','#2a0c10'],.8);gash(T,V,k,30,6);flow(T,V,k,8,30);spurt(T,V,k,6,9);},
 pierce:(T,V,k)=>{hole(T,V,k,4);flow(T,V,k,5,24);spurt(T,V,k,8,14);},
 bruise:(T,V,k)=>patch(T,V,k,11,['#8a6a8a','#6b4a7a'],.7),
 contusion:(T,V,k)=>patch(T,V,k,16,['#8a5a78','#6b3a66','#4a2a52'],.8),
 crush:(T,V,k,C)=>{patch(T,V,k,23,['#7a4a70','#4a2a52','#2e1838'],.9);const p=out(k/.6);T.oval(V.A.x-3,V.A.y-4,9*p,3*p,C.light,.5);for(let i=0;i<4;i++)T.r(V.A.x-12+i*8,V.A.y+9+(i%2)*2,5,1,'#3a1f3a');},
 concussion:(T,V,k)=>{patch(T,V,k,10,['#8a5a78','#6b3a66'],.5);stars(T,80,10,k);},
 joint:(T,V,k)=>{patch(T,V,k,14,['#b0504a','#8a3a4a','#5a2a44'],.6);if(k<.45)for(let i=0;i<8;i++){const a=i*Math.PI/4,d=10+k*26;T.r(V.A.x+Math.cos(a)*d,V.A.y+Math.sin(a)*d*.7,2,2,'#fff2c8');}T.oval(V.A.x,V.A.y,5,3,'#d98a78',.35);},
  /* Brüche (Wunsch Thomas 06.11.: viel brutaler): Knochen stößt durch die Haut, Splitter, offenes Fleisch, Blut pumpt */
  fracture:(T,V,k,C)=>{patch(T,V,k,17,['#6a3a5a','#4a2244','#2e1430'],.7);crack(T,V,k);const p=out((k-.02)/.12);if(p>0){tear(T,V,p*7,p*4,C);bone(T,V,p*7,3,-.5,C);}flow(T,V,k,3,16);},
  badfracture:(T,V,k,C)=>{patch(T,V,k,21,['#6a3050','#3e1a38','#24102a'],.8);crack(T,V,k);const p=out((k-.02)/.1);if(p>0){tear(T,V,p*11,p*6,C);bone(T,V,p*20,5,-.95,C);bone(T,V,p*10,4,2.2,C,1);}flow(T,V,k,6,26);},
  shatter:(T,V,k,C)=>{patch(T,V,k,26,['#5e2848','#3a1634','#200c22'],.9);crack(T,V,k);const p=out((k-.02)/.1);if(p>0){tear(T,V,p*13,p*8,C);meat(T,V,p*9,p*5);bone(T,V,p*16,4.5,-.9,C);for(let i=0;i<4;i++)bone(T,V,p*(6+(i*5)%8),2+(i%2),-.2+i*1.5,C,i+2);shards(T,V,5,16,C);}flow(T,V,k,7,28);},
  pulp:(T,V,k,C)=>{patch(T,V,k,32,['#4e1e3a','#2e0e26','#1a0612'],.9);const p=out((k-.02)/.1);if(p>0){tear(T,V,p*17,p*11,C);meat(T,V,p*14,p*9);bone(T,V,p*14,4.5,-1,C);bone(T,V,p*11,4,2.1,C,1);for(let i=0;i<5;i++)bone(T,V,p*(4+(i*7)%8),1.5+(i%2),-.4+i*1.3,C,i+5);shards(T,V,8,20,C);T.oval(V.A.x,V.A.y,p*4,p*3,'#1a0505');}flow(T,V,k,9,32);},
 sever:(T,V,k)=>{/* Stumpf: Schnittfläche, pulsierende Blutung */const nx=-V.dir.y,ny=V.dir.x,h=V.w/2-1;for(let j=-h;j<=h;j++){T.r(V.A.x+nx*j-1,V.A.y+ny*j-1,4,2,Math.abs(j)>h-2?DARK:BLOOD);}T.r(V.A.x-1,V.A.y-1,3,3,'#efe6d0');const up=V.dir.y<-.9,pulse=.6+.4*Math.sin(k*8);for(let i=0;i<(up?30:16);i++){const u=((k*1.4+i/16)%1),a=Math.atan2(V.dir.y,V.dir.x)+(((i*29)%16)/16-.5)*(up?.7:.9),d=u*(up?54:30)*pulse;T.r(V.A.x+Math.cos(a)*d,V.A.y+Math.sin(a)*d+u*u*26,i%3?1:2,i%3?1:2,i%2?BLOOD:WET);}flow(T,V,k,5,26);},
 scar:(T,V,k)=>{const p=out(k/.5),nx=-V.dir.y,ny=V.dir.x;for(let i=-9;i<=9;i++){if(Math.abs(i)>9*p)continue;const x=V.A.x+V.dir.x*i*.3+nx*i,y=V.A.y+V.dir.y*i*.3+ny*i;T.r(x,y,2,1.5,'#e3b6a8');if(i%4===0){T.r(x-3*V.dir.x,y-3*V.dir.y,1,1,'#b08a80');T.r(x+3*V.dir.x,y+3*V.dir.y,1,1,'#b08a80');}}},
 skullfracture:(T,V,k,C)=>{
  // Schädelbruch: Kopfhaut reißt auf, Schädeldecke bricht ein, Knochenplatten und Splitter stehen offen im Blut
  const H=C.helm,sz=H?(H.mat==='leather'?.9:H.mat==='medium'?.76:.62)-H.q*.012:1,cx=80,cy=37,op=out(k/.16)*sz,lift=out((k-.04)/.38)*sz,sett=out((k-.3)/.7),pulse=.5+.5*Math.sin(k*9);
  const poly=(pts,col)=>{let y0=1e9,y1=-1e9;for(const p of pts){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);}for(let y=Math.floor(y0);y<=Math.ceil(y1);y++){const xs=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))xs.push(a[0]+(y-a[1])/(b[1]-a[1])*(b[0]-a[0]));}xs.sort((m,n)=>m-n);for(let i=0;i+1<xs.length;i+=2)T.r(xs[i],y,xs[i+1]-xs[i]+1,1,col);}};
  const ring=(sx,sy,r)=>[[-1,.1],[-.82,-.62],[-.4,-.95],[.05,-.7],[.45,-1.0],[.9,-.55],[1.02,.15],[.78,.78],[.3,.95],[-.1,.7],[-.55,.98],[-.95,.62]].map(([a,b],i)=>[cx+a*sx*r*(1+((i*7)%3)*.05),cy+b*sy*r]);
  // Aufprall: Risse laufen sternförmig vom Treffpunkt über die Kopfhaut
  if(k<.45){const a=1-k/.45;for(let i=0;i<9;i++){const ang=i*.7+.2,len=(10+((i*5)%9))*out(k/.1);for(let d=4;d<len;d++)if(!(op>.7&&d<9))T.r(cx+Math.cos(ang)*d*1.45,cy+Math.sin(ang)*d*.8,1,1,a>.4?'#2a1214':'#5a2024');}}
  if(op<=0)return;
  // geronnenes Blut im Haar um die Wunde
  T.oval(cx,cy+2,19*op,10*op,'#5a1d1a',.75);T.oval(cx-2,cy+3,14*op,7*op,'#7c2a25',.6);
  // aufgeplatzte Kopfhaut: wulstiger Rand, nach außen gerollte Lappen
  if(H){const lk=helmLook(H);poly(ring(1,1,16.5*op),mix(H.mat==='medium'?lk.leather:lk.metal,'#000000',.35));poly(ring(1,1,15*op),lk.edge);poly(ring(1,1,13.6*op),H.mat==='medium'?lk.leather:lk.metal);poly(ring(1,1,12.4*op),'#a8372f');}else{poly(ring(1,1,15*op),'#a8372f');poly(ring(1,1,13.2*op),'#d8806e');}poly(ring(1,1,11.8*op),'#6b2420');
  // dunkle Höhle (eingedrückte Stelle)
  poly(ring(1,.92,10.4*op).map(p=>[p[0]+.6,p[1]+.6]),'#2a0b0c');
  // eingedrückte Knochenplatte, durch den Schlag nach unten gesunken
  const dp=sett*2.5,plate=[[cx-8,cy-3+dp],[cx-3,cy-6+dp],[cx+4,cy-5+dp],[cx+9,cy-1+dp],[cx+7,cy+4+dp],[cx+1,cy+6+dp],[cx-6,cy+4+dp]];
  poly(plate.map(p=>[cx+(p[0]-cx)*op,cy+(p[1]-cy)*op]),'#b9ab8c');poly(plate.map(p=>[cx+(p[0]-cx)*.82*op,cy-1+(p[1]-cy)*.78*op]),'#e6dcc0');poly(plate.map(p=>[cx-2+(p[0]-cx)*.45*op,cy-2+(p[1]-cy)*.4*op]),'#f6efd8');
  // Bruchlinien in der Platte
  for(const [a,b,c,d] of [[-5,-4,-1,0],[-1,0,-3,4],[-1,0,5,2],[5,2,7,-2],[0,-5,2,-1]])T.line(cx+a*op,cy+b*op+dp,cx+c*op,cy+d*op+dp,'#8d7f62',1);
  // aufgestellte Knochensplitter am Rand: ragen aus der Wunde, an der Basis blutig
  const sp=[[-12,-1,-17,-9,-8,-6],[-4,-6,-5,-17,3,-8],[7,-5,14,-14,12,-2],[11,3,19,0,13,7],[-10,4,-17,7,-9,9]];
  sp.forEach(([x0,y0,x1,y1,x2,y2],i)=>{const l=lift*(i%2?.85:1),f=(a,b,c)=>[cx+(a+(b-a)*0)*op,cy+c*op],tip={x:cx+x1*l*1,y:cy+y1*l},b1={x:cx+x0*op,y:cy+y0*op},b2={x:cx+x2*op,y:cy+y2*op};/* C.shardScale (schaedelbruch.js): Splitter ragen nur minimal heraus */if(C.shardScale!=null){const bx=(b1.x+b2.x)/2,by=(b1.y+b2.y)/2;tip.x=bx+(tip.x-bx)*C.shardScale;tip.y=by+(tip.y-by)*C.shardScale;}
   poly([[b1.x,b1.y],[tip.x,tip.y],[b2.x,b2.y]],'#9a8c6c');poly([[b1.x+1,b1.y],[tip.x+(b1.x-tip.x)*.12,tip.y+(b1.y-tip.y)*.12],[b2.x-.5,b2.y]],'#e6dcc0');T.r(tip.x,tip.y,1,1,'#fffbe8');
   T.oval((b1.x+b2.x)/2,(b1.y+b2.y)/2,3,1.6,'#a8372f',.85);});
  // Blut quillt aus den Fugen, pulsierend
  T.oval(cx,cy+5,8*op,2.2+pulse*.8,'#a8372f',.95);T.oval(cx+1,cy+4.4,5*op,1.2,'#d6685a',.8);for(const sx of [-8,6])T.oval(cx+sx,cy+3,2.2,1.4+pulse*.6,'#c9584a',.9);
  // fliegende Splitter und Spritzer beim Aufprall
  if(k<.75)for(let i=0;i<12;i++){const u=k/.75,a=-2.9+i*.5,d=u*(14+(i*13)%22),x=cx+Math.cos(a)*d*1.3,y=cy-3+Math.sin(a)*d*.9+u*u*30;T.r(x,y,i%3?1:2,i%3?1:2,i%4===0?'#f1e8d2':i%2?'#c9584a':'#a8372f');}
  // Herzschlag: kurze Spritzer aus der Wunde, solange die Blutung anhält
  if(k>.7){const bt=(k*1.15)%1;if(bt<.4){const u=bt/.4;for(let i=0;i<7;i++){const dir=(i-3)*.8,px=cx+dir*u*11,py=cy-3-Math.sin(u*Math.PI)*(12+i%3*3)+u*u*16;T.r(px,py,i%2?2:1,i%2?2:1,i%3?'#a8372f':'#c9584a');}}}
  // Blut läuft über Stirn und Schläfen
  const run=cl((k-.1)/1.1);
  if(run>0){/* geschwungene Rinnsale, oben breiter, unten schmal, Tropfen mit Glanz */for(const [x0,len,w,c,ph] of [[-10,34,2,'#a8372f',0],[-3,26,2,'#9a2e26',1.7],[5,40,2,'#a8372f',3.1],[11,22,1,'#8a2e28',4.2],[-14,18,1,'#8a2e28',5.3]]){const y0=cy+5,L=Math.round(len*run);let x=cx+x0;for(let j=0;j<L;j++){x=cx+x0+Math.sin(j*.21+ph)*1.3*Math.min(1,j/6);const ww=j<L*.4?w:1;T.r(x,y0+j,ww,1,c);if(ww>1)T.r(x+ww-1,y0+j,1,1,'#7a1712');else if(j%4===0)T.r(x,y0+j,1,1,'#b8473a');}T.r(x-.5,y0+L-1,2,2,'#6b2420');T.r(x-.5,y0+L-1,1,1,'#e07a68');if(run>.6)T.r(x,y0+L+3+Math.sin(k*8+x0)*1,1,2,'#a8372f');}}
 },

 skullheal:(T,V,k,C)=>{
  // Heilungsverlauf des Schädelbruchs im Krankenhaus (Tag 0–20). Kopf ohne Helm; Tag 20: ausgeheilt, Metallplatte statt Narbe.
  const d=cl(C.healDay??0,0,SKULL_DAYS),cx=82,cy=18,poly=(pts,col)=>{let y0=1e9,y1=-1e9;for(const p of pts){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);}for(let y=Math.floor(y0);y<=Math.ceil(y1);y++){const xs=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))xs.push(a[0]+(y-a[1])/(b[1]-a[1])*(b[0]-a[0]));}xs.sort((m,n)=>m-n);for(let i=0;i+1<xs.length;i+=2)T.r(xs[i],y,xs[i+1]-xs[i]+1,1,col);}};
  const st=skullStage(d);
  if(st.id==='fresh'){const e=EFFECT.skullfracture;e(T,V,3,C);return;}
  if(st.id==='bandage'){const soak=1-cl((d-1)/2);T.oval(80,16,26,10,'#8a8470');T.oval(80,15,25,9,'#d8d0b6');for(let i=-24;i<=24;i+=4)T.line(80+i,8,80+i+6,23,'#b9b098',1);T.oval(80,14,22,3,'#e8e2cc',.7);
   T.oval(cx,cy-1,(5+7*soak),(3+4*soak),d<2?'#a8372f':'#7c2a25');T.oval(cx+1,cy-1,(2+4*soak),(1.5+2*soak),d<2?'#c9584a':'#8a3a30');if(d<2)T.r(cx+2,cy+4+Math.sin(k*4)*0,1,3+soak*5,'#a8372f');T.r(98,22,6,3,'#c9c1a8');T.r(99,23,4,5,'#b9b098');return;}
  if(st.id==='patch'){T.oval(cx,cy,14,8,'#8a8470');T.oval(cx,cy-.5,13,7,'#d8d0b6');for(let i=-12;i<=12;i+=4)T.line(cx+i,cy-6,cx+i+3,cy+6,'#b9b098',1);T.oval(cx+1,cy,4,2.5,'#6b2420',.85);T.oval(cx,cy-1,2,1.2,'#8a3a30');return;}
  if(st.id==='scab'){T.oval(cx,cy,13,7,'#c97a6c',.85);T.oval(cx,cy,10,5,'#6b2420');T.oval(cx-1,cy-1,7,3,'#4a1a18');for(let i=-7;i<=7;i+=3){T.r(cx+i,cy-4,1,8,'#1a1210');T.r(cx+i-1,cy-4,3,1,'#1a1210');T.r(cx+i-1,cy+3,3,1,'#1a1210');}return;}
  if(st.id==='scar'){const fade=cl((d-14)/5);T.oval(cx,cy,11,6,mix('#c97a6c','#d9a590',fade));T.oval(cx,cy,8,4,mix('#e29a88','#d9a590',fade));for(let i=-6;i<=6;i++)T.r(cx+i,cy+Math.sin(i*.9)*1.2,1,2,mix('#b4584c','#c98a7a',fade));T.oval(cx-2,cy-2,4,1.5,'#f0c8b6',.5);return;}
  // ausgeheilt: Metallplatte auf kahler, vernarbter Stelle
  T.oval(cx,cy,14,8,'#d9a590');T.oval(cx,cy,12,6.5,'#e0b09c');
  poly([[cx-10,cy-2],[cx-5,cy-6],[cx+5,cy-6],[cx+10,cy-2],[cx+9,cy+4],[cx+3,cy+7],[cx-6,cy+6],[cx-10,cy+3]],'#4a5358');
  poly([[cx-9,cy-2],[cx-5,cy-5],[cx+4,cy-5],[cx+9,cy-2],[cx+8,cy+3],[cx+3,cy+6],[cx-5,cy+5],[cx-9,cy+3]],'#aeb8bd');
  poly([[cx-8,cy-2],[cx-4,cy-4],[cx+2,cy-4],[cx+3,cy-1],[cx-6,cy+1]],'#e8eef0');
  for(const [rx,ry] of [[-6,-2],[6,-2],[-4,4],[5,3]]){T.r(cx+rx,cy+ry,2,2,'#6f7a80');T.r(cx+rx,cy+ry,1,1,'#dfe6e8');}
  T.r(cx-1,cy-5,2,11,'#8d989d');},
 collapse:()=>{},death:()=>{}};
// Einstellungen der Ansicht je Verletzung: Knick, Zerknittern, Abtrennen, schlaffe Finger, Gesichtsausdruck
function viewOptions(kind,part,k,o){const v={face:{mood:k<0?'calm':'pain',t:k}},hit=out(k/.12),wob=k>0?Math.sin(k*30)*Math.exp(-k*6)*.12:0;
 if(kind==='fracture')v.bend=-(.3*hit+wob);if(kind==='badfracture')v.bend=-(.52*hit+wob);if(kind==='shatter'||kind==='pulp'){v.crumple=(kind==='pulp'?1.25:1)*hit+wob;}
 if(kind==='sever'&&k>=0)v.cut=true;if(kind==='sinew'&&k>0)v.limp=out(k/.5);
 if(kind==='sinew'||kind==='joint'){if(['lh','rh','lf','rf'].includes(part))v.wrist=true;}
 if(kind==='skullheal'){v.face={mood:(o.day|0)>0?'calm':'pain',t:k};if((o.day|0)===0)v.sink=18;}
 if(kind==='skullfracture'){v.sink=18;v.face={mood:k<0?'calm':k<.25?'shock':'pain',t:k};}
 if(kind==='concussion')v.face={mood:k<0?'calm':k<.25?'shock':'dizzy',t:k};
 if(kind==='death'){/* drei Arten zu fallen; bei wichtigen Kämpfern langsamer */const slow=o.dramatic?1.7:1,p=ease((k-.5*slow)/(1.5*slow)),way=o.variant||0;v.face={mood:k<.3*slow?'shock':k<.6*slow?'pain':'out',pale:cl(k/(1.6*slow)),t:k,blood:way===2?cl((k-.3)/1.2):0};v.sink=p*(way===2?40:34);v.tilt=p*(way===1?-.7:way===2?-.26:.6);}
 if(kind==='collapse'){const p=ease((k-.2)/1.5);v.face={mood:k<.5?'shock':'out',pale:cl(k/1.2),t:k};v.sink=p*46;v.tilt=p*.5;}
 if(['head','neck'].includes(part)&&kind==='sever'&&k>=0){v.off={dx:k*34,dy:-k*74+k*k*118,ang:k*2.4};v.face={mood:k<.5?'shock':'out',pale:cl(k/1.5),t:k};}
 if(kind==='joint'&&['ls','rs'].includes(part))v.u=.02;return v;}
// ---------- Waffe im Anflug (vor dem Treffer) und im Kontakt ----------
function weaponFx(q,T,V,cls,wid,t,kind,stueck){const k=t-HIT,A=V.A;if(cls==='none')return;
 if(cls==='throwaxe'){/* Wurfaxt: fliegt sich drehend herein und bleibt mit dem Blatt in der Wunde stecken, Stiel ragt heraus */
  if(stueck&&M.modellBild?.(stueck)&&window.AT3ARSENALBILD?.wurf?.(T,V,stueck,k))return;/* Arsenal-Stück: Ring, Stern oder Wurfmesser statt der gemalten Axt */
  const fly=k<0?cl(-k/.22,0,1):0,rot=k<0?-0.7-fly*9:-0.7+Math.sin(k*30)*Math.exp(-k*6)*.18,cx=A.x-fly*110,cy=A.y-fly*70,co=Math.cos(rot),si=Math.sin(rot),P=(u,v)=>({x:cx+co*u-si*v,y:cy+si*u+co*v});
  for(let u=4;u<40;u++){const p=P(-u,0);T.r(p.x-1.5,p.y-1.5,3.5,3.5,u%6<1?'#4a3220':'#6e5230');}const e=P(-40,0);T.r(e.x-2,e.y-2,4,4,'#3a2a1c');
  for(let u=-3;u<=5;u++)for(let v=-7;v<=7;v++){if(k>=0&&u<1)continue;/* Blatt steckt im Körper */const w=Math.abs(v)<=4+u*.6;if(!w)continue;const p=P(u,v);T.r(p.x,p.y,1.4,1.4,u>3?'#eef2e2':Math.abs(v)>5?'#dfe4d2':'#8f9a95');}
  if(k>=0)for(let v=-6;v<=6;v++){const p=P(1,v);T.r(p.x,p.y,1.5,1.5,'#6a1610');}return;}
 if(cls==='arrow'){/* Pfeil oder Bolzen: schießt herein, bleibt zitternd stecken */const L=wid==='crossbow'?30:44,ang=-2.55,wob=k>0?Math.sin(k*38)*Math.exp(-k*4)*1.6:0,fly=k<0?cl(-k/.14):0,bx=A.x+Math.cos(ang)*(4-fly*150),by=A.y+Math.sin(ang)*(4-fly*150),ex=bx+Math.cos(ang)*L,ey=by+Math.sin(ang)*L+wob;if(k<-.14)return;
  T.line(bx,by,ex,ey,'#4a3620',3);T.line(bx,by,ex,ey,'#8a6a3c',2);T.line(bx,by-1,ex,ey-1,'#c49a58',1);for(let i=0;i<9;i++){const u=1-i*.04,fx=bx+(ex-bx)*u,fy=by+(ey-by)*u;T.r(fx-4,fy-5,3,3,'#f0ead8');T.r(fx+2,fy+3,3,3,'#cfc6b0');T.r(fx-2,fy-3,2,2,'#b8423a');}T.r(ex-1,ey-1,3,3,'#a33a2c');if(k<0){T.r(bx+Math.cos(ang)*-5,by+Math.sin(ang)*-5,3,3,'#dfe4d2');}return;}
 if(k>.5)return;const a=1-cl((k-.25)/.25);q.globalAlpha=a;
 if(stueck&&M.modellBild?.(stueck)&&window.AT3ARSENALBILD?.treffer(q,T,V,cls,stueck,k)){q.globalAlpha=1;return;}/* NG2 */
 if(cls==='blunt'){/* Kopf der Waffe fällt von oben auf die Stelle und prallt zurück */const p=k<0?cl(1+k/.3):1-cl(k/.3)*.8,hx=A.x+26-p*22,hy=A.y-70+p*62,hw=wid==='hammer'?26:wid==='mace'?18:15,hh=wid==='hammer'?18:wid==='mace'?16:26;
  T.line(hx+hw/2,hy+hh/2,hx+60,hy-58,'#5a4128',4);T.line(hx+hw/2,hy+hh/2,hx+60,hy-58,'#8b6b45',2);
  if(wid==='club'){for(let j=0;j<hh;j++){const w=hw-Math.abs(j-hh/2)*.5;T.r(hx+(hw-w)/2,hy+j,w,1,j<3?'#a8845a':j>hh-4?'#4d3620':'#7b5a38');}T.r(hx+3,hy+5,3,2,'#3a2a1c');T.r(hx+9,hy+14,3,2,'#3a2a1c');}
  else if(wid==='hammer'){/* Kriegshammer: flache Schlagfläche unten trifft, Dorn zeigt nach oben, kleiner Kopf */const cx=hx+hw/2;
   T.r(cx-5,hy+2,10,9,'#3f4642');T.r(cx-4,hy+3,8,7,'#7d8687');T.r(cx-7,hy+11,14,7,'#3f4642');T.r(cx-6,hy+12,12,5,'#8d9693');T.r(cx-6,hy+12,12,2,'#c2c9bf');T.r(cx-7,hy+17,14,1,'#2e3431');
   for(let i=0;i<12;i++){const w=Math.max(1,6-Math.floor(i/2));T.r(cx-w/2-i*.35,hy+2-i,w,1,i%3?'#7d8687':'#c2c9bf');}}
  else{T.r(hx,hy,hw,hh,'#3f4642');T.r(hx+1,hy+1,hw-2,hh-2,'#7d8687');T.r(hx+1,hy+1,hw-2,3,'#c2c9bf');T.r(hx+1,hy+hh-5,hw-2,4,'#515a55');if(wid==='mace')for(let i=0;i<4;i++){T.r(hx-3,hy+2+i*4,4,2,'#9aa39b');T.r(hx+hw-1,hy+2+i*4,4,2,'#5f6863');}}}
 else if(cls==='stab'){/* Klingenstich (Dolch, Kurzschwert, Gladius, Schwert): Spitze dringt schräg ein, Klinge mit Parierstange und Griff, wird wieder herausgezogen */
  const ang=-2.5,co=Math.cos(ang),si=Math.sin(ang),dep=k<0?-cl(-k/.25)*60:k<.18?9:9-(k-.18)/.3*80,tx=A.x-co*dep,ty=A.y-si*dep,Lb={dagger:26,short:36,gladius:40,long:50,greatsword:58,rapier:52}[wid]||36,W0=wid==='dagger'?4:wid==='gladius'?6:5;
  for(let i=0;i<Lb;i++){if(i<dep)continue;const w=i<5?1+i*(W0-1)/5:W0,x=tx+co*i,y=ty+si*i;for(let j=-w/2;j<=w/2;j+=.8){const px=x-si*j,py=y+co*j;T.r(px,py,1,1,Math.abs(j)>w/2-1?'#eef2e2':i%7===0?'#dfe4d2':'#b9c3b6');}if(k>=0&&i<dep+14&&i>dep)T.r(x-si*.5,y+co*.5,1,1,'#a8372f');}
  const gx=tx+co*Lb,gy=ty+si*Lb,GW=wid==='dagger'?8:wid==='gladius'?10:wid==='greatsword'||wid==='long'?15:12;for(let j=-GW;j<=GW;j+=.7){T.r(gx-si*j-1,gy+co*j-1,3,3,'#7a5f34');T.r(gx-si*j,gy+co*j,2,2,Math.abs(j)>GW-1.5?'#d9bd7a':'#a4844e');}for(let i=3;i<17;i++)T.r(gx+co*i-2,gy+si*i-2,4,4,i%3?'#5a3c22':'#7a5232');T.r(gx+co*18-3,gy+si*18-3,6,6,'#a4844e');T.r(gx+co*18-2,gy+si*18-2,2,2,'#e2c98a');}
 else if(cls==='spear'){/* Spitze stößt schräg hinein und wird wieder herausgezogen */const ang=-2.5,dep=k<0?-cl(-k/.25)*60:k<.18?6:6-(k-.18)/.3*70,tx=A.x+Math.cos(ang)*-dep,ty=A.y+Math.sin(ang)*-dep,sx=tx+Math.cos(ang)*120,sy=ty+Math.sin(ang)*120;
  T.line(tx+Math.cos(ang)*14,ty+Math.sin(ang)*14,sx,sy,'#5a4128',4);T.line(tx+Math.cos(ang)*14,ty+Math.sin(ang)*14-1,sx,sy-1,'#9a7848',1);for(let i=0;i<16;i++){const w=i<3?1+i:i<10?5:Math.max(1,5-(i-10));if(kind==='pierce'||i>(dep>0?dep:0)/1)T.r(tx+Math.cos(ang)*i-w/2,ty+Math.sin(ang)*i-w/2,w,w,i%2?'#dfe4d2':'#aab4aa');}
  if(kind==='pierce'&&k>=0&&k<.3)for(let i=0;i<12;i++){T.r(A.x+Math.cos(ang+Math.PI)*(i+3),A.y+Math.sin(ang+Math.PI)*(i+3),Math.max(1,4-i*.3),Math.max(1,4-i*.3),i%2?'#c9584a':'#dfe4d2');}}
 else{/* Klinge zieht quer über die Stelle; im Kontakt eine helle Schnittspur */const p=k<0?cl(1+k/.22):1,nx=-V.dir.y,ny=V.dir.x,sw=(p-.5)*70,ux=V.dir.x*.7+nx*.7,uy=V.dir.y*.7+ny*.7,bx=A.x+ux*sw,by=A.y+uy*sw,ang=-2.2;
  if(k<.2&&(wid==='axe'||wid==='doubleaxe')){/* Axt/Doppelaxt groß: dicker Stiel mit Lederwicklung, geschmiedeter Kopf mit Tülle, Blätter mit Fase und blanker, gebogener Schneide;
     die (vordere) Schneide trifft die Stelle und gräbt sich kurz ein */const two=wid==='doubleaxe',dx=Math.cos(ang),dy=Math.sin(ang),px=-dy,py=dx,R=two?23:27,HM=two?15:17,bite=k>=0?Math.min(4,k*60):0,
   H={x:bx+px*(R-bite),y:by+py*(R-bite)},P=(j,u)=>({x:H.x-px*j+dx*u,y:H.y-py*j+dy*u}),dot=(pt,w,c)=>T.r(pt.x-w/2,pt.y-w/2,w,w,c);
   // Stiel (geht aus dem Bild), Wicklung am Griff, Holzmaserung
   for(let u=6;u<150;u+=1){const a=P(0,u);dot(a,7,'#2e2015');dot(a,5,u>70&&u<104?(u%4<2?'#5a3b22':'#7a5232'):'#6e5230');T.r(a.x-px*1.5-.5,a.y-py*1.5-.5,1,1,u%9<5?'#9a7a4c':'#7e6038');}
   // Blätter: Halbhöhe wächst zur Schneide, Schneide bogenförmig; Doppelaxt zwei Blätter, Axt ein Blatt und ein Hammerrücken
   for(const sd of two?[1,-1]:[1]){for(let j=3;j<=R+.01;j+=.6){const f=j/R,h=4.5+Math.pow(f,1.8)*(HM-4.5);for(let u=-h;u<=h;u+=.6){const e=R-(two?5.5:3.2)*(u/HM)*(u/HM);if(j>e)continue;const pt=P(j*sd,u),rim=e-j,out=h-Math.abs(u);
      const c=out<1.1?'#2f3634':rim<1.2?'#ffffff':rim<3.2?'#e6ebdc':rim<4.4?'#9aa59f':(u<-h*.35&&out>1.1)?'#b9c3bc':j<7?'#6b7572':'#8e9893';T.r(pt.x-.6,pt.y-.6,1.3,1.3,c);}}
     for(let u=-HM+3;u<=HM-3;u+=1){const e=R-(two?5.5:3.2)*(u/HM)*(u/HM),pt=P((e-4.6)*sd,u);T.r(pt.x-.5,pt.y-.5,1,1,'#7b8682');}}
   if(!two)for(let j=-3;j>=-9;j-=.6)for(let u=-5;u<=5;u+=.6){const pt=P(j,u),c=Math.abs(u)>4.2||j<-8.4?'#2f3634':j<-7.4?'#c2c9bf':'#6b7572';T.r(pt.x-.6,pt.y-.6,1.3,1.3,c);}
   // Tülle um den Stiel mit Nieten
   for(let j=-4;j<=4;j+=.6)for(let u=-7;u<=7;u+=.6){const pt=P(j,u),c=Math.abs(j)>3.4||Math.abs(u)>6.4?'#262c2a':u<-3?'#9aa59f':'#59625f';T.r(pt.x-.6,pt.y-.6,1.3,1.3,c);}
   dot(P(0,-3.5),2,'#dfe4d2');dot(P(0,3.5),2,'#dfe4d2');
   if(k>=0){q.globalAlpha=Math.max(0,1-k/.2);for(let u=-HM+2;u<=HM-2;u+=1.5){const pt=P(-(R-bite+.5),u);dot(pt,2,'#8a1c14');}q.globalAlpha=a;}}
  else if(k<.12){const L=wid==='dagger'?34:wid==='throwaxe'?30:56;for(let i=0;i<L;i++){const w=Math.max(1,(wid==='axe'||wid==='doubleaxe'||wid==='throwaxe')?(i<12?10-i*.3:3):4-i/L*3);T.r(bx+Math.cos(ang)*i-w/2,by+Math.sin(ang)*i-w/2,w+1,w+1,i%5===0?'#f4f6ea':'#c2cbc0');}T.line(bx+Math.cos(ang)*((wid==='dagger'?34:56)),by+Math.sin(ang)*((wid==='dagger'?34:56)),bx+Math.cos(ang)*((wid==='dagger'?34:56)+16),by+Math.sin(ang)*((wid==='dagger'?34:56)+16),'#6e5230',4);}
  if(k>=0&&k<.16){q.globalAlpha=1-k/.16;T.line(A.x-ux*30,A.y-uy*30,A.x+ux*30,A.y+uy*30,'#fffbe8',2);}}
 q.globalAlpha=1;}
// ---------- Ein Bild der Nahaufnahme ----------
const buffers=new WeakMap();
// ---------- Helm in der Nahaufnahme (Aussehen wie im Spiel: Material Leder/Verstärkt/Metall, Qualität 0–6) ----------
const LOOK={leather:[{metal:'#927653',edge:'#b39770',trim:'#5a4630',dark:'#5a4630',stud:'#77664c',cloth:'#695c46'},{metal:'#805936',edge:'#b18c59',trim:'#4e3727',dark:'#4e3727',stud:'#9a8a68',cloth:'#685646'},{metal:'#77492c',edge:'#b98550',trim:'#3d2a1e',dark:'#3d2a1e',stud:'#b89a62',cloth:'#456c65'},{metal:'#6a3d27',edge:'#b0784a',trim:'#c9a55a',dark:'#2f211a',stud:'#c9a55a',cloth:'#395e76'},{metal:'#5a2c22',edge:'#a35c40',trim:'#d8b45e',dark:'#261a17',stud:'#dbdccb',cloth:'#704754'},{metal:'#33292c',edge:'#6d5a58',trim:'#d9b65c',dark:'#17151a',stud:'#ecd184',cloth:'#446c78'},{metal:'#5a1c27',edge:'#a8444a',trim:'#f0cf74',dark:'#26101a',stud:'#fff0bc',gem:'#5fd0c0',cloth:'#703d68'}],
 metal:[{metal:'#8c7861',edge:'#b29d79',trim:'#59432f',cloth:'#695c46'},{metal:'#8d9892',edge:'#c2c5b0',trim:'#5d4834',cloth:'#685646'},{metal:'#a3b2ac',edge:'#dae1ca',trim:'#a4844e',cloth:'#456c65'},{metal:'#6e9699',edge:'#b7d6cc',trim:'#cbb782',cloth:'#395e76'},{metal:'#b9c0cb',edge:'#edf0db',trim:'#d9aa54',cloth:'#704754'},{metal:'#dec591',edge:'#fff0bc',trim:'#855a39',cloth:'#446c78'},{metal:'#e9d693',edge:'#fff4d3',trim:'#c06d45',cloth:'#703d68'}]};
const MEDL=['#6f5a43','#6b4a30','#5f3d27','#553423','#4a2a20','#352626','#42202a'],DARKL=['#5a4630','#4e3727','#3d2a1e','#2f211a','#261a17','#17151a','#26101a'];
function helmLook(h){const q=cl(h.q|0,0,6);if(h.mat==='leather')return LOOK.leather[q];const p={...LOOK.metal[q]};if(h.mat==='medium'){p.leather=MEDL[q];p.dark=DARKL[q];}return p;}
function helmClose(T,h,k,cx=80,top=28){const q=cl(h.q|0,0,6),p=helmLook(h),soft=h.mat==='leather',mixed=h.mat==='medium',dome=mixed?p.leather:p.metal,shadeC=mix(dome,'#000000',.32),hit=k>0?out(k/.15):0,R=28;
 for(let yy=-10;yy<=15;yy++){const u=(yy-15)/25,hw=Math.round((R+1)*Math.sqrt(Math.max(0,1-u*u)));if(hw<1)continue;for(let x=-hw;x<=hw;x++){const s=x/hw;let c=dome;if(s<-.4)c=mix(dome,p.edge,.55);else if(s>.45)c=shadeC;if(yy<-6)c=mix(c,p.edge,.25);
   // Eindellung: Schatten oben links, Licht unten rechts am Rand der Delle
   const dd=Math.hypot((x)/(14),(yy+top-37)/(8));if(hit&&dd<1.05&&dd>.78)c=x<0?mix(c,'#000000',.4*hit):mix(c,p.edge,.45*hit);else if(hit&&dd<=.78)c=mix(c,'#000000',.22*hit);
   T.r(cx+x,top+yy,1,1,c);}}
 // Stirnband und Beschläge
 T.r(cx-R,top+12,R*2+1,4,soft&&q<5?p.dark:p.trim);T.r(cx-R,top+12,R*2+1,1,p.edge);if(q>=1)for(let n=-R+3;n<R;n+=6)T.r(cx+n,top+13,2,2,soft?(p.stud||p.edge):p.edge);
 if(q===0&&!mixed)for(let n=-16;n<17;n+=8)T.r(cx+n,top-1,1,9,p.cloth);
 if(mixed){T.r(cx-14,top-9,29,3,p.metal);T.r(cx-14,top-9,29,1,p.edge);T.r(cx-1,top-9,3,22,p.metal);}
 if(soft){if(q>=2)for(let n=-14;n<15;n+=4)T.r(cx+n,top+8,1,1,p.edge);if(q>=4)T.r(cx,top-9,3,22,p.dark);if(q===6)T.r(cx-1,top+13,3,3,p.gem);}
 // Wangenklappen über den Ohren
 if(q>=1)for(const sd of [-1,1]){const x0=cx+sd*(R-4)-(sd<0?1:2);T.r(x0,top+16,5,20,mixed?p.metal:dome);T.r(x0+(sd<0?0:4),top+16,1,20,sd<0?p.edge:shadeC);T.r(x0,top+35,5,2,p.trim);}
 // Nasenschiene bei Metall
 if(!soft&&!mixed&&q>=2){T.r(cx-1,top+16,3,17,dome);T.r(cx-1,top+16,1,17,p.edge);}
 // Kamm und Zier
 if(q>=3){T.r(cx-2,top-17,5,8,p.cloth);T.r(cx-6,top-16,13,3,p.trim);}
 if(q>=5){T.r(cx-R+1,top-3,4,6,p.trim);T.r(cx+R-4,top-3,4,6,p.trim);}
 if(q===6){T.r(cx,top-24,3,8,p.edge);T.r(cx,top+6,3,3,soft?p.gem:'#c06d45');}}
function helmOf(g){try{const it=M.armorItems?.(g)?.find(i=>M.definition(i)?.parts?.includes('head'));return it?{mat:['leather','medium','metal'].includes(it.material)?it.material:'metal',q:it.q|0}:null;}catch{return null;}}

/* Wunde AUF den Körper (8.11., Wunsch Thomas: Schädelbruch schwebte über dem Kopf, tiefer Schnitt über dem Fuß).
   Nach dem Zeichnen der Ansicht: Körperfläche = nicht schwarze Bildpunkte (Hintergrund ist schwarz; Boden der Fußansicht ausgenommen).
   Der Wundpunkt rückt an die nächste Stelle, an der die Wunde mit ihrem Radius ganz auf dem Körper liegt; Schnitte drehen sich bei Bedarf
   entlang des Körperteils und werden notfalls kürzer. Blut darf weiterhin herunterlaufen und spritzen. */
const FIT_R={through:6,ribs:10,ribseries:12,sternum:8,lung:12,heart:12,liver:12,spleen:10,kidney:10,gutted:8,pelvis:12,neckbreak:6,larynx:7,collarbone:8,scrape:4,cut:3,deepcut:4,stab:4,deepstab:5,arrow:3,sinew:4,gut:6,pierce:5,bruise:7,contusion:8,crush:9,concussion:6,skullfracture:17,skullheal:11,joint:7,fracture:6,badfracture:7,shatter:8,pulp:9,scar:3};
const FIT_HALF={cut:8,deepcut:13,sinew:10,gut:15,scar:7,scrape:6};
function fitWound(q,V,kind,view,noMove){if(!V.A||!(kind in FIT_R))return;let img;try{img=q.getImageData(0,0,FW,FH);}catch{return;}const d=img.data,N=FW*FH,D=new Float32Array(N);
 const MK=new Uint8Array(N);for(let i=0;i<N;i++){const r=d[i*4],g=d[i*4+1],b=d[i*4+2];let on=r+g+b>24;if(on&&view==='foot'&&((r===138&&g===108&&b===68)||(r===176&&g===142&&b===92)))on=false;D[i]=on?1e4:0;MK[i]=on?1:0;}V.mask=MK;V.under=img;if(noMove)return;
 // Abstand zur Körperkante (Chamfer, zwei Durchläufe)
 for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){const i=y*FW+x;if(!D[i])continue;let v=D[i];if(x>0)v=Math.min(v,D[i-1]+1);if(y>0)v=Math.min(v,D[i-FW]+1);if(x>0&&y>0)v=Math.min(v,D[i-FW-1]+1.4);if(x<FW-1&&y>0)v=Math.min(v,D[i-FW+1]+1.4);if(x===0||y===0||x===FW-1)v=Math.min(v,1);D[i]=v;}
 for(let y=FH-1;y>=0;y--)for(let x=FW-1;x>=0;x--){const i=y*FW+x;if(!D[i])continue;let v=D[i];if(x<FW-1)v=Math.min(v,D[i+1]+1);if(y<FH-1)v=Math.min(v,D[i+FW]+1);if(x<FW-1&&y<FH-1)v=Math.min(v,D[i+FW+1]+1.4);if(x>0&&y<FH-1)v=Math.min(v,D[i+FW-1]+1.4);if(y===FH-1)v=Math.min(v,1);D[i]=v;}
 const at=(x,y)=>{x=Math.round(x);y=Math.round(y);return x<0||y<0||x>=FW||y>=FH?0:D[y*FW+x];},R=FIT_R[kind],half=FIT_HALF[kind]||0,g0=half?gashDir(V):null;
 const gashFit=(x,y,h)=>{if(!half)return {ok:true};const a0=Math.atan2(g0.y,g0.x);for(let s=0;s<=9;s++)for(const sg of s?[1,-1]:[1]){const a=a0+sg*s*Math.PI/18,gx=Math.cos(a),gy=Math.sin(a);let ok=true;for(let u=-1;u<=1.001;u+=.25)if(at(x+gx*h*u*1.05,y+gy*h*u*1.05)<(Math.abs(u)>.9?1.5:2.5)){ok=false;break;}if(ok)return {ok:true,g:s?{x:gx,y:gy}:null};}return {ok:false};};
 const A=V.A,cands=[];for(let dy=-30;dy<=30;dy++)for(let dx=-30;dx<=30;dx++){const r2=dx*dx+dy*dy;if(r2>900)continue;const x=Math.round(A.x)+dx,y=Math.round(A.y)+dy,v=at(x,y);if(v>=R)cands.push([r2,x,y]);}cands.sort((p,q)=>p[0]-q[0]);
 for(const sc of [1,.8,.6])for(const [,x,y] of cands){const G=gashFit(x,y,half*sc);if(G.ok){V.A={x,y};if(G.g)V.gdir=G.g;if(sc<1)V.gashMax=2*half*sc;return;}}
 // Nichts passt ganz: dorthin, wo am meisten Körper um die Wunde ist
 let best=null;for(let dy=-30;dy<=30;dy++)for(let dx=-30;dx<=30;dx++){const x=Math.round(A.x)+dx,y=Math.round(A.y)+dy,v=at(x,y);if(v>0&&(!best||v>best[0]))best=[v,x,y];}if(best&&at(A.x,A.y)<best[0]){V.A={x:best[1],y:best[2]};if(half)V.gashMax=Math.max(6,2*best[0]);}}

/* Blutergüsse und Prellungen (violett) enden an der Körperkante: außerhalb des Körpers wieder Hintergrund. Blut (rot) und Knochen (hell) bleiben. */
function clipBruise(q,V){const MK=V.mask,U=V.under;if(!MK||!U)return;let img;try{img=q.getImageData(0,0,FW,FH);}catch{return;}const d=img.data,u=U.data;let ch=false;
 for(let i=0;i<MK.length;i++){if(MK[i])continue;const j=i*4,r=d[j],g=d[j+1],b=d[j+2];if(b>g+12&&r>g+4&&r<200&&!(r>150&&g<70&&b<90)){d[j]=u[j];d[j+1]=u[j+1];d[j+2]=u[j+2];ch=true;}}if(ch)q.putImageData(img,0,0);}
function paint(g,w,h,o,t){const kind0=o.kind||kindOf(o.injury);
 if((kind0==='death'||(kind0==='collapse'&&o.fall))&&M.faceShot){/* Wer fällt: Großaufnahme des Kämpfers mit Rüstung (face-shots.js), Augen schließen sich, der Kopf sinkt */const k=t-HIT,dead=kind0==='death',slow=o.dramatic?1.7:1,p=ease((k-.5*slow)/(1.5*slow)),way=o.variant||0;
  M.faceShot.paint(g,w,h,(M.deathFx?.shot||(x=>x))({black:true,g:o.g,team:o.team,mood:k<0?'determined':k<.3*slow?'shock':k<.65*slow&&dead?'pain':'out',pale:dead?cl(k/(1.6*slow)):0,blood:dead&&way===2?cl((k-.3)/1.2):0,sink:p*(dead?30:18),tilt:p*(way===1?-.5:way===2?-.2:.45)*(dead?1:.6),dark:dead?cl((k-(o.dramatic?2.4:1.5))/(o.dramatic?2.4:1.4))*(o.dramatic?.6:.42):0,yaw:(o.team===1?-1:1)*(.55-.5*cl(t/(o.dramatic?5:3))),zoom:1+.12*cl(k/2)},o,k,t,dead),t);M.deathFx?.shotDone?.(g,w,h,o,k,t,kind0);
  if(k>=0&&k<.09){g.globalAlpha=.7*(1-k/.09);g.fillStyle='#fff6dc';g.fillRect(0,0,w,h);g.globalAlpha=1;}
  if(o.dramatic){const bar=Math.round(h*.07);g.fillStyle='#050302';g.fillRect(0,0,w,bar);const rv=g.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.max(w,h)*.7);rv.addColorStop(0,o.team===0?'rgba(10,60,120,0)':'rgba(120,0,0,0)');rv.addColorStop(1,(o.team===0?'rgba(20,90,170,':'rgba(140,10,6,')+(.25+.12*Math.sin(t*5)).toFixed(3)+')');g.fillStyle=rv;g.fillRect(0,0,w,h);}
  caption(g,w,h,{...o,noFace:true},t,kind0);return;}
 let b=buffers.get(g.canvas);if(!b){b=document.createElement('canvas');b.width=FW;b.height=FH;buffers.set(g.canvas,b);}const q=b.getContext('2d');q.imageSmoothingEnabled=false;q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,FW,FH);
 const LH=o.lastHit,T=tools(q),C=palette(o.g),kind=o.kind||kindOf(o.injury),k=t-HIT,STABK=['stab','deepstab','pierce','heart','lung','liver','spleen','kidney','gut'],cls=o.cls||(LH&&LH.tech==='thrust'&&STABK.includes(kind)&&['dagger','short','gladius','long','greatsword','rapier'].includes(o.wid||LH.wid)?'stab':null)||(kind==='skullfracture'&&M.skullVariants?.ownWeapon(o.wid)?'none':weaponClass(o.wid)),right=LH?LH.ax>LH.bx:o.part[0]==='r'&&o.part!=='r';/* mit Gangarten: Waffe kommt von der Seite, von der der Angreifer in der Arena kam */
 curHead=kind==='skullheal'||o.simpleHead?null:o.g||null;backdrop(q,T,t);const view=kind==='sever'&&o.part==='head'?'neck':viewOf(o.part),V=VIEW[view](q,T,C,viewOptions(kind,o.part,k,o));V.A=V.mid?{x:V.mid.x,y:V.mid.y}:V.A;if(kind==='gutted'&&view==='belly')V.A={x:V.A.x,y:V.A.y+7};/* Ausgeweidet nur im unteren Bauch (Wunsch Thomas 10.11.) */V.seed=[...(o.part+kind+(o.g?.id||o.g?.name||''))].reduce((n,c)=>(n*31+c.charCodeAt(0))%9973,7);V.view=view;if(o.throat&&!V.gdir)V.gdir={x:.99,y:.12};if(LH&&!V.gdir&&o.gdir!==false)V.gdir=LH.tech==='overhead'||LH.tech==='groundFinish'?{x:.34,y:.94}:LH.tech==='slash'?{x:.96,y:.28}:null;if(o.gdir&&!V.gdir)V.gdir=o.gdir;if(LH?.back&&kind==='through')o={...o,fromBack:true};/* Kehlschnitt: quer über den Hals */if(kind==='through'||EFFECT[kind]?.ownWeapon){C.wid=o.wid;C.wq=o.wq;C.stueck=o.stueck;C.thrown=!!o.thrown;C.fromBack=!!o.fromBack;}
 if(kind==='sever'&&k>=0&&V.rest&&o.part!=='head'&&o.part!=='neck'){const fall=k*k*70;V.rest(V.dir.x*(4+k*22),V.dir.y*4+fall,k*1.4);}
 if(kind==='skullheal'){V.A=(o.day|0)>0?{x:82,y:20}:{x:80,y:38};C.healDay=o.day;}if(kind==='skullfracture')V.A={x:80,y:38};V.C=C;if(kind!=='sever'&&!o.noFit)fitWound(q,V,kind,view,kind==='skullfracture'&&V.newHead);try{V.arm=dressArmor(q,C,V,o,kind,k);}catch(e){V.arm=null;}if(view==='belly'&&M.beltNah){/* GU5: getragener Gürtel samt Schnitt, Delle oder durchtrennt */try{const gu=M.beltNah.bauch(q,V,kind,k,o,FW,FH,gashDir);if(gu)V.arm=gu.arm(V.arm);}catch(e){}}
 if(kind==='skullfracture'){C.wid=o.wid;C.noWeapon=!!o.noWeapon;C.helm=o.helm===undefined?helmOf(o.g):o.helm;if(C.helm&&!V.newHead)helmClose(T,C.helm,k);}
 /* Effekte mit .pre zeichnen auch vor dem Treffer (eigene, zur Wunde passende Waffenbahn; Schädelbruch-Varianten) */if(k<0&&EFFECT[kind]?.pre)fxCall(q,T,V,k,C,kind);
 if(k>=0){V.deferred=V.arm?[]:null;fxCall(q,T,V,k,C,kind);if(V.arm&&BLUNT_K.includes(kind))V.arm.restore(q);/* Knochen ragen auch über die Rüstung */for(const f of V.deferred||[])f();V.deferred=null;pump(T,V,k,kind);M.deathFx?.gore?.(T,V,k,C,kind,o,t);if(!o.noFit)clipBruise(q,V);if(kind==='collapse'||kind==='death'){for(let i=0;i<5;i++){const u=(t*.9+i/5)%1;T.r(60+i*9,70+u*26,1,2,BLOOD);}T.oval(80,97,cl(k/2)*46,cl(k/2)*4,DARK);T.oval(82,97,cl(k/2)*30,cl(k/2)*2.4,BLOOD);}}
 if(kind==='death'&&k>0){q.globalAlpha=cl((k-(o.dramatic?2.2:1.3))/(o.dramatic?2.4:1.4))*(o.dramatic?.55:.38);T.r(0,0,FW,FH,'#050302');q.globalAlpha=1;}
 if(kind!=='collapse'&&kind!=='scar'&&kind!=='death'&&kind!=='skullheal'&&!EFFECT[kind]?.ownWeapon)weaponFx(q,T,V,kind==='arrow'?'arrow':cls,o.wid,t,kind,o.stueck);
 if(k>=0&&k<.09){q.globalAlpha=.75*(1-k/.09);T.r(0,0,FW,FH,'#fff6dc');q.globalAlpha=1;}
 // Ausgabe: ganzzahlig vergrößert, rechte Körperseite gespiegelt, kurzes Zittern beim Treffer, langsamer Zug ins Bild
 const near=kind==='collapse'||kind==='death'?0:kind==='sever'&&['head','neck'].includes(o.part)?.16:kind==='sever'||['head','neck'].includes(o.part)?.2:({thigh:.14,upperarm:.28,chest:.36,belly:.36,shoulder:.36})[view]??.48,pin=k<0?0:out(k/.22),zoom=1+.04*ease(t/LEN)+near*pin+(k>0?.06*k/LEN:0),s=Math.max(w/FW,h/FH)*zoom,shake=k>=0&&k<.3?(1-k/.3)*5:0,dw=Math.round(FW*s),dh=Math.round(FH*s),pf=near?pin:0;let dx=Math.round(w/2-(FW/2+(V.A.x-FW/2)*pf)*s),dy=Math.round((h/2-FH/2*s)*(1-pf)+(h*.36-V.A.y*s)*pf);dx=Math.max(w-dw,Math.min(0,dx))+Math.round((Math.random()-.5)*shake*s*.4);dy=Math.max(h-dh,Math.min(0,dy))+Math.round((Math.random()-.5)*shake*s*.3);
 g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.fillStyle='#120c09';g.fillRect(0,0,w,h);g.save();if(right){g.translate(w,0);g.scale(-1,1);}g.drawImage(b,dx,dy,dw,dh);g.restore();
 const vg=g.createRadialGradient(w/2,h/2,Math.min(w,h)*.3,w/2,h/2,Math.max(w,h)*.72);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.6)');g.fillStyle=vg;g.fillRect(0,0,w,h);
 if(o.dramatic){/* Kinobalken und roter Rand */const bar=Math.round(h*.07);g.fillStyle='#050302';g.fillRect(0,0,w,bar);const rv=g.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.max(w,h)*.7);rv.addColorStop(0,o.team===0?'rgba(10,60,120,0)':'rgba(120,0,0,0)');rv.addColorStop(1,(o.team===0?'rgba(20,90,170,':'rgba(140,10,6,')+(.25+.12*Math.sin(t*5)).toFixed(3)+')');g.fillStyle=rv;g.fillRect(0,0,w,h);}
 lensShot(g,w,h,o,k,kind);M.deathFx?.shotDone?.(g,w,h,o,k,t,kind);caption(g,w,h,o,t,kind);}
// Beschriftung wie eine Einblendung im Kampf: Porträt und Name des Getroffenen, wer womit, die Verletzung groß
const faces=new WeakMap();
function caption(g,w,h,o,t,kind){const k=t-HIT,u=Math.min(w/660,h/420)*(o.textScale||1);let f=faces.get(o.g);if(!f&&o.g&&!o.noFace){f=document.createElement('canvas');try{M.renderPortrait(f,o.g,{unarmored:true});}catch{}faces.set(o.g,f);}
 const pw=o.noFace?-Math.round(12*u):Math.round(72*u),ph=Math.round(90*u),px=Math.round(10*u),py=Math.round(10*u);if(!o.noFace){g.fillStyle='#17201c';g.fillRect(px-3,py-3,pw+6,ph+6);g.fillStyle='#e0b565';g.fillRect(px-2,py-2,pw+4,ph+4);if(f?.width)g.drawImage(f,px,py,pw,ph);}
 g.textAlign='left';g.textBaseline='top';g.font=`bold ${Math.round(25*u)}px 'Courier Prime',monospace`;const name=String(o.g?.name||'').toUpperCase();g.fillStyle='#17201c';g.fillText(name,px+pw+12*u+2,py+2);g.fillStyle='#efe0b3';g.fillText(name,px+pw+12*u,py);
 g.font=`bold ${Math.round(19*u)}px 'Courier Prime',monospace`;g.fillStyle='#17201c';g.fillText(M.partName(o.part),px+pw+12*u+2,py+31*u+2);g.fillStyle='#e0b565';g.fillText(M.partName(o.part),px+pw+12*u,py+31*u);
 /* Rahmen in Teamfarbe: eigenes Team blau, Gegner rot (ohne Team, z. B. Galerie: wie bisher rote Linie) */const tc=o.team===0?'#4aa6e0':o.team===1?'#e0524a':null,rim=()=>{if(!tc)return;const bw=Math.max(3,Math.round(4*u));g.globalAlpha=1;g.fillStyle=tc;g.fillRect(0,0,w,bw);g.fillRect(0,h-bw,w,bw);g.fillRect(0,0,bw,h);g.fillRect(w-bw,0,bw,h);};
 if(k<0){rim();return;}const a=cl(k/.18),bh=Math.round(124*u),by=h-bh;g.globalAlpha=a*.86;g.fillStyle='#0d0a08';g.fillRect(0,by,w,bh);g.globalAlpha=a;g.fillStyle=tc||'#a3231d';g.fillRect(0,by,w,Math.max(2,Math.round(3*u)));
 g.textAlign='center';const fit=(txt,px,bold)=>{let z=Math.round(px*u);do{g.font=`${bold?'bold ':''}${z}px 'Courier Prime',monospace`;}while(g.measureText(txt).width>w-40*u&&--z>8);return z;};const l1=o.line1||((o.attacker||'')+(o.weaponName?' · '+o.weaponName:''));fit(l1,21);g.fillStyle='#d9cfb0';g.fillText(l1,w/2,by+11*u);
 const big=(o.title||o.injury||'').toUpperCase(),size=fit(big,44,true),pop=1+.25*(1-cl(k/.22));g.font=`bold ${Math.round(size*pop)}px 'Courier Prime',monospace`;g.fillStyle='#17201c';g.fillText(big,w/2+2,by+38*u+2);g.fillStyle=o.color||'#f4d37a';g.fillText(big,w/2,by+38*u);
 fit(o.line3||'',20);g.fillStyle='#efe0b3';g.fillText(o.line3||'',w/2,by+90*u);g.globalAlpha=1;rim();
 if(o.waiting&&Math.sin(t*0+performance.now()/260)>-.2){/* wartet auf Antippen */g.textAlign='right';g.font=`bold ${Math.round(17*u)}px 'Courier Prime',monospace`;g.fillStyle='#17201c';g.fillText('TIPPEN ▸',w-12*u+2,by-26*u+2);g.fillStyle='#f4d37a';g.fillText('TIPPEN ▸',w-12*u,by-26*u);}}
// ---------- Abspielen: in eine vorhandene Leinwand (Film) oder als eigene Einblendung (Galerie, später Arena) ----------
function sound(kind,cls){const s=M.sound;if(!s)return;if(kind==='sever')s('sever');else if(['fracture','badfracture','shatter','pulp'].includes(kind)){s('heavy');s('fall');}else if(cls==='blunt'||['bruise','contusion','crush','joint','concussion'].includes(kind))s('hit');else if(kind==='collapse')s('fall');else if(['stab','deepstab','arrow','pierce'].includes(kind))s('stick');else if(kind!=='scar')s('slash');}
// Gleichlauf mit dem Treffer der Figuren (Gangarten): Seite des Angreifers, Hieb/Stich/Überkopf, von hinten
function lastHitOf(o){if(o.lastHit!==undefined)return o.lastHit;const b=M.s?.battle,a=b?.actors?.find(x=>x.g===o.g),h=a?._lastHit;if(!h||!M.gait?.active)return null;if((b.time||0)-h.t>4||(o.part&&h.part&&h.part!==o.part&&!(o.part==='head'&&h.part==='neck')))return null;return h;}
/* NG2: das Arsenal-Stück des Angreifers, nur wenn er eins trägt */
function stueckVon(o){const a=o.byName&&M.s?.battle?.actors?.find(x=>x.g!==o.g&&x.g?.name===o.byName);if(!a)return null;for(const i of [M.weapon?.(a)?.item,M.gear?.(a.g,'weapon'),M.gear?.(a.g,'secondary')])if(i?.modell&&i.def===o.wid)return i;return null;}
function start(o){o={...o};if(o.stueck===undefined&&M.modellBild)o.stueck=stueckVon(o);if(o.lastHit===undefined)o.lastHit=lastHitOf(o);if(o.line3===undefined){const an=anat(o.kind||kindOf(o.injury),o.part,o.g);if(an)o.line3=an;}const end=o.len||LEN,shot={o:{...o,kind:o.kind||kindOf(o.injury)},t:o.from||0,hit:false,done:false,step(dt){this.t+=dt;if(!this.hit&&this.t>=HIT){this.hit=true;if(!this.o.mute)sound(this.o.kind,this.o.cls||weaponClass(this.o.wid));if(!this.o.mute&&M.beltNah)this.klirr=M.beltNah.klang(this.o.g,this.o.part,this.o.kind,this.o.cls||weaponClass(this.o.wid),M.hitContact?.ton);/* GU5 */if(!this.o.mute&&this.o.g?.appearance&&!['scar'].includes(this.o.kind))M.voice?.('pain',(M.voicePitch?.(this.o?.g)??1),true);}if(this.klirr&&this.t>=HIT+.4){this.klirr();this.klirr=null;}if(this.t>=end){if(this.o.hold&&!this.released){this.t=end-.001;this.o.waiting=true;return true;}this.done=true;}return !this.done;},paint(g,w,h){paint(g,w,h,this.o,this.t);},skip(){if(this.t<HIT)this.t=HIT;else{this.released=true;this.done=true;}}};return shot;}
let live=null;
function play(o,onDone){stop();const v=document.createElement('div');v.className='injury-shot';v.innerHTML='<canvas width="660" height="420"></canvas>';document.body.appendChild(v);const c=v.firstChild,g=c.getContext('2d'),shot=start(o);let last=performance.now();live={v,shot};v.addEventListener('click',()=>shot.skip());
 const frame=now=>{if(!live||live.shot!==shot)return;const dt=Math.min(.05,(now-last)/1000);last=now;if(!shot.step(dt)){stop();onDone?.();return;}shot.paint(g,c.width,c.height);requestAnimationFrame(frame);};requestAnimationFrame(frame);return shot;}
function stop(){live?.v.remove();live=null;}
// Später in der Arena nur für Treffer mit Folgen: Dauerschaden, Bruch, Abtrennung, schwere Stufe oder Zusammenbruch durch Blutverlust
const relevant=(p,down)=>!!(p?.missing||p?.chronic>0||p?.fracture||M.injuryGrade(p)>=3||down);
// =====================================================================================================
// ARENAKAMPF: kurze Nahaufnahme bei Verletzungen mit Folgen. Reine Darstellung: liest nur mit, würfelt nicht,
// ändert keinen Kampfwert. Der Kampf hält für die Dauer der Einblendung an (Antippen überspringt).
// Auslöser: Bruch, Trümmerbruch, Abtrennung, Sehnen- und Bauchverletzung, Durchstich, Dauerschaden,
// jede Wunde ab Grad 3 sowie Zusammenbruch durch Blutverlust. Je Kämpfer, Stelle und Art nur einmal pro Kampf.
// =====================================================================================================
const S=M.s,MODES=[['all','Alle Kämpfer'],['own','Nur eigene Gladiatoren'],['key','Nur wichtige (Anführer, deine drei Stärksten)'],['off','Aus']],GRADE=['Kratzer','Leicht','Mittel','Schwer','Kritisch','Verloren'];
const mode=()=>MODES.some(m=>m[0]===S.options?.closeups)?S.options.closeups:'all';
const RANK={sever:9,skullfracture:9,heart:9,neckbreak:9,gutted:8,pulp:8,shatter:8,badfracture:7,ribseries:7,lung:7,pelvis:7,fracture:6,gut:6,sternum:6,liver:6,spleen:6,kidney:6,larynx:6,ribs:5,collarbone:5,pierce:7,through:8,sinew:5},NOTED=['Schädelbruch','Abgetrennt','Trümmerbruch','Zertrümmert','Durchstochen',...Object.keys(NEW_KIND)];
/* Thomas 11.11.: Anflug der Waffe länger und in Zeitlupe (die Aufnahme beginnt 0,4 s vor dem Treffer statt 0,25 s), nach dem Treffer bleibt der Kampf kurz stehen (HIT_HOLD) */
const GAP=3,SHOT_FROM=.15,SHOT_LEN=2.8,THRU_LEN=3.5,HIT_HOLD=.3;/* Thomas 10.11.: Nahaufnahmen etwas länger, Durchstich ganz (Eintritt, Austritt, Herausreißen) */
/* Waffen, mit denen ein Stich ganz durchgeht (gangarten.js PIERCE_BASE): Durchstochen/Durchbohrt zeigt dann die filmische Durchstich-Aufnahme */
const THRU_W=['spear','trident','javelin','rapier','dagger','gladius','short','long','greatsword','halberd'];
/* Zeitlupe in der Nahaufnahme um den Treffer: Zeitfaktor je Aufnahmezeit t (HIT = Treffer) */
const slowmo=s=>{if(s.o.live)return 1;const k=s.t-HIT;if(k<-.34)return 1;if(k<.05)return .35;if(k<(s.o.kind==='through'?1.1:.7))return .45;return 1;};
// Erweiterungen für das Kampf-HUD (Testfassung): eigene Zeichenfläche, Stufe „alle Verletzungen“, Testschlachten
const cfg={host:null,onShot:null,busy:null,benchmark:true,textScale:1,fallShots:false,important:null,fallText:null,confirm:false};let falls=[];/* Thomas 11.11.: drei Stufen – Standard (nur besondere Verletzungen, Pfeile nur Kopf/Hals/Niederstrecken), Nur schwere (wie bisher), Alle.
   Standard ist bei jedem neuen Kampf automatisch gesetzt; die Wahl gilt nur für den laufenden Kampf. */
let stageSel='standard';const STAGES=['standard','severe','all'],stage=()=>stageSel,setStage=v=>{stageSel=STAGES.includes(v)?v:'standard';},level=()=>stageSel==='all'?'all':'severe';
// Antippen zum Fortsetzen und eigene Bilder für Niedergänge gibt es nur zusammen mit der Info-Tafel (dort ist Platz dafür)
const tap=()=>cfg.confirm&&!!cfg.host?.(),fallsOn=()=>cfg.fallShots&&!!cfg.host?.();
let pend=[],seen=new Set(),seenBattle=null,arena=null,gap=0,keyIds=null,must=[];
const watching=()=>{const b=S.battle;return typeof document!=='undefined'&&!!b&&(cfg.benchmark||(!b.benchmark&&!M.benchmarkActive))&&!b.result&&!b.finale&&!b.cinematic&&!b.paused&&document.getElementById('battleView')?.hidden===false;};
/* Hundebiss am Boden (Thomas 10.11.): der Hund beißt immer wieder zu – jede Verletzungsart je Opfer nur einmal zeigen, egal an welcher Stelle.
   Laufen die Hunde-Nahaufnahmen (hund-shots.js, Arena mit Hund, Hundefang), zeigen nur diese den Biss, damit er nicht doppelt erscheint. */
const DOGW=['Ansprung','Verbeißen','Biss','Beinbiss','Kehlbiss'];let dogSkip=null;
function dogGround(g,attacker,weapon){const b=S.battle;if(!b?.hasDogs||!attacker||!DOGW.includes(weapon))return false;if(!b.actors.some(a=>a.dog&&a.g.name===attacker))return false;const v=b.actors.find(a=>a.g===g);if(!v||!(v.fallTimer>0||v.down||v.draggedBy||v.kneeTimer>0))return false;return window.DOG?.shots?.live?'skip':true;}
const spot=e=>e.dogGround?'dog':e.part;
function note(g,part,injury,attacker,weapon,extra){const b=S.battle;if(!b||(!cfg.benchmark&&(b.benchmark||M.benchmarkActive))||!g?.body?.[part]||g.id==='rex')return;
 const dg=dogGround(g,attacker,weapon);if(dg==='skip'){dogSkip={g,part,t:b.time};return;}if(!attacker&&dogSkip&&dogSkip.g===g&&dogSkip.part===part&&dogSkip.t===b.time)return;
 let e=pend.find(x=>x.g===g&&x.part===part&&!x.collapse);if(!e){e={g,part,injury:null,attacker:null,weapon:null,time:b.time};pend.push(e);if(pend.length>24)pend.shift();}if(dg)e.dogGround=true;
 if(injury&&(!e.injury||(RANK[kindOf(injury)]||0)>=(RANK[kindOf(e.injury)]||0)))e.injury=injury;if(attacker)e.attacker=attacker;if(weapon)e.weapon=weapon;if(extra)Object.assign(e,extra);}
const wrap=(name,fn)=>{const base=M[name];if(typeof base!=='function')return;M[name]=function(){const r=base.apply(this,arguments);try{fn(...arguments);}catch{}return r;};};
wrap('recordWound',(g,id,injury,attacker,weapon)=>note(g,id,injury,attacker,weapon));
wrap('noteInjury',(g,id,injury,attacker,weapon)=>{if(NOTED.includes(injury))note(g,id,injury,attacker,weapon);});
wrap('addScar',(g,id,text)=>{if(text==='Dauerhafte Einschränkung')note(g,id,null,null,null,{lasting:true});});
function wanted(g){const b=S.battle,m=mode(),act=b.actors.find(a=>a.g===g);if(!act)return false;if(m==='all')return true;if(m==='own')return act.team===0;
 if(!keyIds){keyIds=new Set(Object.values(b.leaders||{}));for(const a of b.actors.filter(a=>a.team===0).sort((x,y)=>M.power(y.g)-M.power(x.g)).slice(0,3))keyIds.add(a.id);}return keyIds.has(act.id);}
const scoreOf=e=>{const p=e.g.body[e.part],k=e.collapse?'collapse':kindOf(e.injury||p.injury||'Schnittwunde');return e.collapse?5.5:(p.missing?9:RANK[k]||0)+(e.lasting?4:0)+(M.injuryGrade(p)>=3?3:0);};
/* Thomas 10.11.: „Geht zu Boden“ zeigte nur das Gesicht ohne Grund – jetzt die Verletzung, die ihn niedergestreckt hat:
   die schwerste gerade gemeldete Wunde, sonst die schwerste Wunde am Körper (ab Grad 2 oder besondere Art). */
function causeOf(f){const g=f.g;let best=null,top=-1;for(const e of pend){if(e.g!==g||e.collapse)continue;const sc=scoreOf(e);if(sc>top){top=sc;best=e;}}
 if(!best){for(const [part,p] of Object.entries(g.body||{})){if(!p?.injury)continue;const r=(RANK[kindOf(p.injury)]||0)+M.injuryGrade(p)*1.5+(p.missing?6:0);if(r<3)continue;if(r>top){top=r;best={g,part,injury:p.injury,attacker:f.a?.lastAttacker||null,weapon:null,time:S.battle.time,guess:true};}}}
 return best?{...best,a:f.a}:null;}
/* ---- Thomas 11.11.: Durchstich und andere große Momente gehen nicht mehr verloren und kommen sicher im Gleichlauf.
   „Groß“ = Durchstich mit Stichwaffe, Abgetrennt, Schädelbruch, Herzstich, Genickbruch, Ausgeweidet, Zertrümmert (Rang ≥ 8).
   Passiert so etwas (oder ein Niedergang/Tod), während eine andere Nahaufnahme läuft, bleibt der Kampf in diesem Augenblick stehen (holdNow, fixedStep),
   die laufende Aufnahme wird nach ihrem Treffer zügig beendet, dann kommt der große Moment – ohne dass Kampfzeit vergangen ist. */
const isArrowE=e=>['bow','crossbow'].includes(weaponId(e.weapon));
const kOf=e=>{const p=e.g.body[e.part];return kindOf(e.injury||p.injury||'Schnittwunde');};
const keyE=e=>e.g.id+'|'+spot(e)+'|'+kOf(e)+(e.lasting?'|L':'');
function bigE(e){if(e.collapse||e.g.dead||e.dogGround)return false;const p=e.g.body[e.part];if(!p)return false;const k=kOf(e),r=k==='pierce'?(THRU_W.includes(weaponId(e.weapon))?8:0):(RANK[k]||0);
 if(!(p.missing||r>=8))return false;if(stageSel==='standard'&&isArrowE(e)&&!p.missing&&!['head','neck'].includes(e.part))return false;return !seen.has(keyE(e))&&wanted(e.g);}
function fallDue(b){for(const a of b.actors){if(a.rex)continue;const id=a.g.id;if(a.g.dead?!seen.has(id+'|death'):a.down&&!seen.has(id+'|collapse'))return true;}return false;}
function holdNow(){if(!arena||arena.live)return false;const b=S.battle;if(!b||b.id!==arena.battle||mode()==='off')return false;try{return pend.some(bigE)||fallDue(b);}catch{return false;}}
/* Pfeil-Sprüche (Standard): „fängt Pfeile“ (Hand) und „Zielscheibe“ je ein einziges Mal im ganzen Spiel (im Spielstand gemerkt) */
const jokes=()=>S.options.arrowJokes||(S.options.arrowJokes={});
function pick(dt,busy){const b=S.battle;if(seenBattle!==b.id){seenBattle=b.id;seen=new Set();pend=[];falls=[];must=[];keyIds=null;gap=1.5;stageSel='standard';}gap-=dt;
 if(fallsOn()){/* jeder, der fällt oder zu Boden geht; der Tod geht allem anderen vor */for(const a of b.actors){if(a.rex)continue;const id=a.g.id;if(a.g.dead&&!seen.has(id+'|death')){seen.add(id+'|death');seen.add(id+'|collapse');falls=falls.filter(f=>f.g!==a.g);falls.push({g:a.g,a,death:true});}else if(a.down&&!a.g.dead&&!seen.has(id+'|collapse')){seen.add(id+'|collapse');falls.push({g:a.g,a,collapse:true,reason:a.reason});}}
  const f=falls.find(e=>e.death)||falls[0];if(f){const imp=!!cfg.important?.(f.g,f.a),live=!tap()&&!f.death&&!imp&&!!cfg.host?.();if(!(live&&busy)){falls=falls.filter(x=>x!==f);{const cause=causeOf(f);pend=pend.filter(e=>e.g!==f.g);return {e:{...f,part:'head'},k:f.death?'death':'collapse',inj:'',key:'',live,dramatic:!!f.death&&imp,fall:true,cause};}}}}
 else{/* jeder, der kampfunfähig wird oder stirbt, bekommt seinen schwarzen Witz; diese Warteschlange verfällt nicht (Thomas 26.10.) */for(const a of b.actors){if(a.rex)continue;const id=a.g.id;if(a.g.dead&&!seen.has(id+'|death')){seen.add(id+'|death');seen.add(id+'|collapse');must=must.filter(f=>f.g!==a.g);must.push({g:a.g,a,death:true});}else if(a.down&&!a.g.dead&&!seen.has(id+'|collapse')){seen.add(id+'|collapse');must.push({g:a.g,a,collapse:true,reason:a.reason});}}
  const f=must.find(e=>e.death)||must[0];if(f){must=must.filter(x=>x!==f);const cause=causeOf(f);pend=pend.filter(e=>e.g!==f.g);return {e:{...f,part:f.death?'head':'chest'},k:f.death?'death':'collapse',inj:'',key:'',live:false,fall:true,cause};}}
 if(!pend.length)return null;
 {/* großer Moment: sofort, auch in der Pause nach einer Nahaufnahme; die übrigen bleiben liegen (der Kampf steht so lange) */const h=pend.find(bigE);if(h){const k=kOf(h),p=h.g.body[h.part];seen.add(keyE(h));pend=pend.filter(e=>e!==h&&(bigE(e)||b.time-e.time<.6));return {e:h,k,inj:h.injury||p.injury||'Schnittwunde',key:'',live:false};}}
 if(level()==='all'){/* schwere halten den Kampf an; leichte laufen nebenher in der Tafel, solange sie frei ist */pend=pend.filter(e=>!e.g.dead&&wanted(e.g));const make=(e,live)=>{const p=e.g.body[e.part],inj=e.injury||p.injury||'Schnittwunde';return {e,k:e.collapse?'collapse':kindOf(inj),inj,key:'',live};};
  const keyOf=e=>{const p=e.g.body[e.part];return e.g.id+'|'+spot(e)+'|'+(e.collapse?'collapse':kindOf(e.injury||p.injury||''))+(e.lasting?'|L':'');};
  /* anhalten höchstens alle GAP Sekunden und je Kämpfer, Stelle und Art einmal; alles andere läuft nebenher */const hard=gap>0?null:pend.find(e=>scoreOf(e)>=3&&!seen.has(keyOf(e)));if(hard){seen.add(keyOf(hard));pend=pend.filter(e=>e!==hard);return make(hard,false);}pend=pend.filter(e=>!e.dogGround||!seen.has(keyOf(e)));if(tap()){/* jede gezeigte Verletzung hält an und wartet auf Antippen; leichte der Reihe nach */const one=gap>0?null:pend.shift();if(one?.dogGround)seen.add(keyOf(one));return one?make(one,false):null;}const soft=busy||!cfg.host?.()||cfg.busy?.()?null:pend[pend.length-1];pend=[];if(soft?.dogGround)seen.add(keyOf(soft));return soft?make(soft,true):null;}
 if(gap>0){/* nur, was sich noch im Gleichlauf zeigen lässt (Wiederholung reicht 0,8 s zurück) */pend=pend.filter(e=>b.time-e.time<.6);return null;}
 let best=null,top=-1;for(const e of pend){if(e.g.dead)continue;const p=e.g.body[e.part],inj=e.injury||p.injury||'Schnittwunde',k=e.collapse?'collapse':kindOf(inj),score=e.collapse?5.5:(p.missing?9:RANK[k]||0)+(e.lasting?4:0)+(M.injuryGrade(p)>=3?3:0),key=e.g.id+'|'+spot(e)+'|'+k+(e.lasting?'|L':'');if(score<3||seen.has(key)||!wanted(e.g))continue;let joke=null;
  if(stageSel==='standard'&&!p.missing){/* Standard: Pfeile nur in Kopf und Hals (Niederstrecken und Tod kommen über die eigene Reihe), dazu die beiden Sprüche je einmal im Spiel;
     sonst nur besondere Verletzungen (Durchstich, Brüche, Organe, Sehne, Dauerschaden) – keine gewöhnlichen tiefen Stich-/Schnittwunden, Quetschungen */
   if(isArrowE(e)){if(!['head','neck'].includes(e.part)){const J=jokes();joke=['lh','rh'].includes(e.part)&&!J.hand?'hand':!J.target?'target':null;if(!joke)continue;}}
   else if(!(e.lasting||(RANK[k]||0)>=5))continue;}
  if(score>top){top=score;best={e,k,inj,key,joke};}}
 pend=[];if(!best)return null;seen.add(best.key);if(best.joke){jokes()[best.joke]=true;M.persist?.();}return best;}
// Waffe aus dem Namen im Kampfbericht (Titel je Qualitätsstufe). Unbekannt (Pranken, Tritt, Schildstoß): keine Waffe im Bild.
let titles=null;
function weaponId(name){if(!name)return null;if(!titles){titles={};for(const d of M.weaponDefs||[]){titles[d.name]=d.id;for(let q=0;q<=6;q++)titles[M.itemTitle({kind:'weapon',def:d.id,q})]=d.id;}}return titles[name]||null;}
// ---------- Arena-Moderator: kommentiert nur schwere Verletzungen und Tode, mit schwarzem Humor ----------
// Der Kampf steht still, bis er ausgeredet hat (siehe presentationStep). Leichte Treffer bleiben stumm.
const pickL=a=>a[Math.floor(Math.random()*a.length)],firstN=n=>String(n||'').split(' ')[0];
function partWords(id){const n=M.partName?.(id)||'Körperteil',masc=/^(Linker|Rechter)\b/.test(n)||['Kopf','Hals','Bauch'].includes(n),adj=/^(Linke|Linker|Rechte|Rechter)\b/.test(n);
 if(!adj)return {nom:(masc?'der ':'die ')+n,acc:(masc?'den ':'die ')+n};const [a,...rest]=n.split(' '),base=a.toLowerCase().replace(/r$/,''),noun=rest.join(' ');
 return masc?{nom:'der '+base+' '+noun,acc:'den '+base+'n '+noun}:{nom:'die '+base+' '+noun,acc:'die '+base+' '+noun};}
const MOD_LINES={
 missing:['{V} verliert {acc}. Fundsachen bitte beim Medicus abholen!','{A} nimmt {V} {acc} ab. Ganz ohne Quittung.','Und weg ist {nom}! {V} wird ab heute anders winken.','{Nom} von {V} fliegt in die dritte Reihe. Wer fängt, darf behalten!'],
 death:['{V} ist tot. Der Totengräber reibt sich schon die Hände.','Und das war es für {V}. {A} spart dem Ludus die Verpflegung.','Ruhe in Frieden, {V}. Oder in Stücken, je nachdem.','{V} verlässt die Arena. Waagerecht.'],
 bone:['Man hört den Knochen bis in die letzte Reihe. Herrlich!','Knack! {Nom} von {V} hat jetzt ein Gelenk mehr.'],
 arrow:['{V} sammelt Pfeile. Leider mit dem Körper.','Volltreffer! {V} ist jetzt offiziell eine Zielscheibe.'],
 severe:['{Nom} von {V} sieht jetzt aus wie Hackfleisch vom Markt.','Das gibt eine schöne Narbe, {V}. Falls du lange genug lebst.','{A} verteilt Geschenke. {V} bekommt eine Wunde, die bleibt.']};
const ADV_LINES={
 death:['{V} ist tot. Die Krähen bedanken sich für das Abendessen.','Das war es für {V}. Wer erbt die Stiefel?','{V} bleibt hier liegen. Ruhiges Plätzchen, viel Grün, keine Nachbarn.','{A} schickt {V} zu den Ahnen. Ohne Rückfahrkarte.','{V} ist tot. Wenigstens muss er nicht mehr laufen.'],
 collapse:['{V} liegt im Dreck. Passt farblich.','{V} geht zu Boden. Die Ameisen freuen sich über Besuch.','{V} hält ein Nickerchen. Mitten im Gemetzel.','{A} hat {V} flachgelegt. Der Boden ist weich, zum Glück.','{V} ist kampfunfähig. Er nennt es taktisches Liegen.']};
MOD_LINES.collapse=['{V} macht ein Nickerchen. Mitten im Kampf. Respekt.','{V} liegt. {A} sucht schon den nächsten Kunden.','{V} ist kampfunfähig. Der Sand hat gewonnen.','Und {V} küsst den Sand. Hoffentlich schmeckt er.','{V} geht zu Boden. Wer wettet, dass er liegen bleibt?','{A} hat {V} schlafen gelegt. Gute Nacht!'];
const advMode=()=>!!S.battle?.mission;
function modLine(k,e,g,p,gr,by,kind){const sev=k==='collapse'?'collapse':k==='death'?'death':p?.missing?'missing':p?.fracture?'bone':kind==='arrow'&&gr>=3?'arrow':gr>=3?'severe':null;if(!sev)return null;
 const w=partWords(e.part),cap=t=>t.charAt(0).toUpperCase()+t.slice(1);return pickL((advMode()&&ADV_LINES[sev])||MOD_LINES[sev]).replace(/\{V\}/g,firstN(g.name)).replace(/\{A\}/g,firstN(by)||'Der Gegner').replace(/\{nom\}/g,w.nom).replace(/\{Nom\}/g,cap(w.nom)).replace(/\{acc\}/g,w.acc);}
/* Thomas 10.11.: auch „† … fällt“ zeigt die tödliche Verletzung (z. B. Herzstich) statt nur das Gesicht; ohne erkennbare Ursache wie bisher */
function arenaShot(x){if(x.fall&&x.cause&&(x.k==='death'||x.k==='collapse'&&x.e.reason!=='Blutverlust')){const c=x.cause,p=c.g.body[c.part],inj=c.injury||p?.injury||'Schnittwunde';seen.add(c.g.id+'|'+spot(c)+'|'+kindOf(inj));return arenaShot({e:c,k:kindOf(inj),inj,key:'',live:false,down:x.k==='death'?'death':x.e.reason||'Kampfunfähig',dead:x.k==='death',dramatic:x.dramatic,killer:x.k==='death'?(c.g.killer&&c.g.killer!=='Unbekannt'?c.g.killer:''):''});}
 const {e,k,inj}=x,g=e.g,p=g.body[e.part],gr=M.injuryGrade(p),by=e.a?(S.battle.actors.find(q=>q.id===e.a.lastAttackerId)?.g.name||e.a.lastAttacker||''):'';let o;
 if(k==='death'){const killer=g.killer&&g.killer!=='Unbekannt'?g.killer:'';o={g,team:e.a?.team,byName:killer||by||'',part:'head',kind:'death',cls:'none',variant:Math.floor(Math.random()*3),dramatic:!!x.dramatic,line1:killer?killer+' tötet '+g.name:g.name+' stirbt',title:'† '+g.name+' fällt',line3:g.cause||'',color:'#f29b83',...(cfg.fallText?.(x)||{})};}
 else if(k==='collapse'&&x.fall&&e.reason!=='Blutverlust')o={g,team:e.a?.team,fall:true,variant:Math.floor(Math.random()*3),part:'chest',kind:'collapse',line1:(by&&by!==g.name?by+' streckt '+g.name+' nieder':g.name+' geht zu Boden'),title:'Kampfunfähig',line3:e.reason||'',color:'#f29b83',...(cfg.fallText?.(x)||{})};
 else if(k==='collapse')o={g,part:'chest',kind:'collapse',line1:g.name+' verliert zu viel Blut',title:'Geht blutend zu Boden',line3:'Blut '+Math.round(g.blood)+' % · kampfunfähig'+(by?' · zuletzt getroffen von '+by:''),color:'#f29b83',team:e.a?.team,fall:!!x.fall,variant:1};
 else{/* Schädelbruch: die Waffe merkt sim.js am Kopf (skullBy); Namen eigener Waffen (z. B. mit Geschichte) kennt weaponId nicht */const wid=(k==='skullfracture'&&p.skullBy)||weaponId(e.weapon),kind=['bow','crossbow'].includes(wid)&&['stab','deepstab'].includes(k)?'arrow':k==='pierce'&&THRU_W.includes(wid)?'through':k,
   cons=p.missing?'für immer verloren':p.fracture?.crushed?'Dauerschaden: heilt nie ganz':p.fracture?'Bruch: mindestens '+Math.ceil(p.fracture.days/(M.HEAL_SPEED||1))+' Tage':e.lasting||p.chronic>0?'Dauerschaden':p.bleed>0?'blutet weiter':'';
  o={g,team:e.a?.team,/* Verletzung gerade eben passiert (nicht erst später als Grund eines Niedergangs gezeigt) */fresh:e.time!=null&&S.battle.time-e.time<.15,byName:e.attacker||by||'',part:e.part,kind,wid,cls:wid?undefined:'none',line1:(x.killer||e.attacker||'Ein Gegner')+(e.weapon?' ('+e.weapon+')':'')+(x.dead?' tötet '+g.name+':':x.down?' streckt '+g.name+' nieder:':' fügt '+g.name+' zu:'),dead:!!x.dead,title:inj,line3:[x.dead?'† '+(g.cause||'gefallen'):x.down?'Geht zu Boden':'',p.missing||x.dead?'':'Grad '+gr+' ('+GRADE[gr]+')',kind==='arrow'?'der Pfeil bleibt stecken':'',x.dead?'':cons].filter(Boolean).join(' · '),color:gr>=3||p.missing||x.down?'#f29b83':'#f4d37a'};if(x.dead)o.byName=x.killer||o.byName;}
 /* schwere Verletzung: immer anhalten (auch bei schnellem Spiel), bis der Moderator ausgeredet hat */const L=M.speakLine?(x.joke==='hand'?firstN(g.name)+' fängt Pfeile. Leider mit der Hand.':x.joke==='target'?'Volltreffer! '+firstN(g.name)+' ist jetzt offiziell eine Zielscheibe.':modLine(x.dead?'death':k,e,g,p,gr,by,o.kind)):null;if(L)x.live=false;
 let after=null;if(!x.live&&L){const adv=advMode(),txt=adv&&k==='death'?(o.line1||'')+'. '+L:L;M.speakLine(txt,adv?'erzaehler':'moderator',null,{vol:1.05,keep:true});M.modSayNow?.(L);if(adv)after=k==='death'?'laugh':null;else M.audioEngine?.sound?.(k==='collapse'?pickL(['laugh','ooh']):'jubel');}
 const shot=start({...o,textScale:cfg.host?.()?cfg.textScale:1,from:SHOT_FROM,len:k==='death'?(x.dramatic?5.5:3.6):x.live?1.5:o.kind==='through'?THRU_LEN+(x.dead?.4:0):x.dead?(x.dramatic?4.6:3.6):SHOT_LEN,hold:tap()&&!x.live,mute:true}),host=cfg.host?.();
 if(host){cfg.onShot?.(true,o,!!x.live);arena={v:null,shot,c:host,g:host.getContext('2d'),battle:S.battle.id,live:!!x.live,after};}
 else{const v=document.createElement('div');v.className='injury-shot injury-shot-arena';v.innerHTML='<canvas width="660" height="420"></canvas>';document.body.appendChild(v);v.addEventListener('click',()=>{shot.done=true;shot.skipped=true;M.speakStop?.();});arena={v,shot,c:v.firstChild,g:v.firstChild.getContext('2d'),battle:S.battle.id,after};}replayFor(x,o);if(!x.live)gap=tap()?1.2:L?1.5:GAP;}
/* Treffer der kleinen Figuren im Gleichlauf: Schläger und Getroffener spielen die letzten PRE s vor dem Treffer nach, der Treffer fällt auf HIT der Nahaufnahme */
/* ganze Attacke: Ausholen (0,2 s) und Schwung bis zum Treffer */const PRE=.4;function wallToHit(){let t=SHOT_FROM,w=0;const s={t,o:{}};while(s.t<HIT&&w<5){const r=slowmo(s);s.t+=1/240*r;w+=1/240;}return w;}
function replayFor(x,o){try{if(x.live||!M.kinoReplay)return;const e=x.e,at=e?.time;if(at==null)return;const b=S.battle,v=b.actors.find(q=>q.g===o.g);if(!v)return;const n=o.byName||e.attacker,att=n?b.actors.find(q=>q!==v&&q.g.name===n):null;
 const sh=arena?.shot;M.kinoReplay.start([v.id,att?.id].filter(Boolean),at-PRE,at,wallToHit()*1000,o.part,sh?()=>arena&&arena.shot===sh&&!sh.skipped?sh.t-HIT:null:null,HIT-SHOT_FROM,/* Zeitpunkt bekannt: Treffer höchstens 0,35 s davor suchen; nur geschätzt (schwerste Wunde am Körper): im ganzen Mitschnitt */e.guess?9:.35);}catch(err){}}
function endArena(){arena?.v?.remove();const hosted=arena&&!arena.v;arena=null;if(hosted)cfg.onShot?.(false);}
/* Leistung: Steht die Nahaufnahme still (fertig, wartet auf Moderator oder Antippen), ist jedes Bild gleich – dann nicht neu zeichnen.
   Großaufnahmen der Gesichter (Tod, Zusammenbruch) bewegen Mund und Augen nach der Uhr und werden immer gezeichnet. */
function paintShot(A){/* Leistung (06.11.): läuft die Nahaufnahme neben dem Kampf her, reichen 30 Bilder je Sekunde */if(A.live){const now=performance.now();if(now-(A.paintAt||0)<30)return;A.paintAt=now;}const s=A.shot,k=s.o.kind,face=k==='death'||(k==='collapse'&&s.o.fall),blink=s.o.waiting?Math.sin(performance.now()/260)>-.2:null,key=face?null:s.t+'|'+A.c.width+'x'+A.c.height+'|'+blink;
 if(key!==null&&key===A.painted)return;A.painted=key;s.paint(A.g,A.c.width,A.c.height);}
if(typeof M.fixedStep==='function'&&typeof M.presentationStep==='function'){
 const fixed=M.fixedStep,present=M.presentationStep,effects=M.effectsStep;
 /* Durchstich im Gleichlauf (Thomas 10.11.): Während der Durchstich-Nahaufnahme läuft der Kampf genau so weit, wie die Nahaufnahme ist –
    Eindringen, Halten und Herausreißen der kleinen Figuren fallen mit der Nahaufnahme zusammen (Haltezeit 0 → Treffer, Ende → Herausreißen bei k≈1,5). */
 const thruSync=()=>{const o=arena.shot.o;if(o.kind!=='through')return null;const b=S.battle,v=b?.actors.find(x=>x.g===o.g);if(!v)return null;const at=b.actors.find(x=>x.pierceContact?.through&&x.pierceContact.target===v.id);if(!at)return null;
  /* Thomas 11.11.: genau wie die Nahaufnahme – hinein bis k 0,16 (Spitze tritt hinten aus), stecken bis 1,45, heraus bis ~1,95. Vorher zog die kleine Figur schon ab k 0,7 heraus, während die Nahaufnahme die Waffe noch im Körper zeigte. */
  const f=at.pierceContact,prog=1-f.left/(f.len||.9),k=arena.shot.t-HIT,want=k<0?0:k<.16?.03+.24*k/.16:k<1.45?.27+.2*(k-.16)/1.29:Math.min(1,.47+.53*(k-1.45)/.5);return prog<want;};
 /* ---- Thomas 11.11. mittags: Durchstich der kleinen Figuren hängt jetzt an der Uhr der Nahaufnahme (nur Zeichnung, kinoPierceApply):
    Treffer → Waffe dringt ein, bei k 0,16 schaut die Spitze hinten heraus (wie in der Nahaufnahme), steckt bis 1,45, wird bis 1,95 herausgerissen.
    Der Kampf steht in dieser Zeit ganz. Bisher lief das über die Haltezeit im Kampf – die brach oft sofort ab (Abstand über 100 bei Speer/Dreizack,
    Treffer eines Dritten) oder blieb stehen, dann sah man den Durchstich gar nicht. Bricht der Halt im Kampf ab oder gab es ihn nie, wird er nur fürs Bild nachgestellt.
    Nach dem Herausreißen wird die noch laufende Haltezeit im Kampf nicht noch einmal gezeichnet (kinoDone). Keine Regel, kein Würfel geändert. */
 const THRU_END=1.95,thruP=k=>k<.16?.25*k/.16:k<1.45?.25+.25*(k-.16)/1.29:Math.min(1,.5+.5*(k-1.45)/(THRU_END-1.45));
 M.kinoPierceApply=function(b){if(!b)return null;const saved=[];
  for(const a of b.actors){const f=a.pierceContact;if(f&&f.kinoDone){saved.push([a,0,f]);a.pierceContact=null;}}
  if(arena&&!arena.live&&arena.battle===b.id&&arena.shot.o.kind==='through'&&!M.kinoReplay?.active){const s=arena.shot,k=s.t-HIT;if(k>=0){const v=b.actors.find(x=>x.g===s.o.g),A=s.o.byName?b.actors.find(x=>x!==v&&x.g.name===s.o.byName):null;
    if(v&&A&&!A.g.dead&&!A.down&&!(A.fallTimer>0)&&!saved.some(x=>x[0]===A)){const f=A.pierceContact;
     if(k>=THRU_END){if(f&&f.through&&f.target===v.id){f.kinoDone=true;saved.push([A,0,f]);A.pierceContact=null;}}
     else if(f&&f.through&&f.target===v.id){saved.push([A,1,f,f.left]);f.left=(f.len||.9)*(1-thruP(k));}
     else if(!f&&s.o.fresh){/* auch wenn der Getroffene durch den Stich fällt oder stirbt: der Kampf steht im Trefferaugenblick, er steht also noch */if(s.ghost===undefined){const w=M.weapon?.(A),TH=w&&!w.ammo?M.gait?.throughOf?.(w.id):null;s.ghost=TH?{target:v.id,part:s.o.part,left:.9,len:.9,weaponId:w.item?.id,through:true,exit:TH.exit,depthMul:TH.depth,t:0,ghost:true}:null;}
      if(s.ghost){s.ghost.left=.9*(1-thruP(k));saved.push([A,2,null,A.swing,A.wind]);A.pierceContact=s.ghost;A.swing=0;A.wind=0;}}}}}
  return saved.length?()=>{for(const x of saved){const a=x[0];if(x[1]===1)x[2].left=x[3];else{a.pierceContact=x[2];if(x[1]===2){a.swing=x[3];a.wind=x[4];}}}}:null;};
 M.fixedStep=function(dt){if(arena&&!arena.live){/* Wiederholung des Treffers läuft (arena.js): Kampf steht */if(M.kinoReplay?.active)return;/* großer Moment wartet: Kampf steht, bis er an der Reihe ist */if(holdNow())return;/* Treffer: die Waffe bleibt kurz auf der Stelle stehen, während die Nahaufnahme den Einschlag zeigt (Durchstich läuft über thruSync weiter) */{const s=arena.shot,k=s.t-HIT;if(k>=0&&k<HIT_HOLD&&s.o.kind!=='through'&&s.o.kind!=='death'&&s.o.kind!=='collapse')return;}/* Durchstich: Kampf steht, bis die Waffe wieder heraus ist */{const s=arena.shot;if(s.o.kind==='through'&&s.o.fresh&&s.t>=HIT&&s.t-HIT<THRU_END)return;}/* Kino-Moment (kino-kamera.js): statt Stillstand Zeitlupe, jeder n-te Schritt */const ks=M.kinoCam?.slow;if(ks){/* Thomas 11.11.: echte Zeitlupe – ks Kampfsekunden je echter Sekunde, unabhängig von Spieltempo und Geschwindigkeitsstufe. Vorher lief nur jeder n-te Schritt: bei 4-facher Geschwindigkeit schlugen die Figuren während der Nahaufnahme munter weiter. */const now=performance.now(),el=Math.min(.1,Math.max(0,(now-(arena.paceAt||now))/1000));arena.paceAt=now;arena.pace=Math.min(.05,(arena.pace||0)+el*ks);if(arena.pace<dt)return;arena.pace-=dt;return fixed.apply(this,arguments);}/* mit Bestätigung: erst kurz Zeitlupe, dann Stillstand */if(arena.shot.o.hold&&arena.shot.t-SHOT_FROM<.45&&!arena.shot.o.waiting){arena.slow=(arena.slow||0)+1;if(arena.slow%6)return;}else return;}return fixed.apply(this,arguments);};
 if(typeof effects==='function')M.effectsStep=function(dt){if(arena&&!arena.live){const ks=M.kinoCam?.slow;if(ks)return effects.call(this,dt*ks);return;}return effects.apply(this,arguments);};
 M.presentationStep=function(dt){if(arena){/* großer Moment wartet: laufende Aufnahme nach ihrem Treffer zügig beenden (Durchstich erst nach dem Herausreißen) */if(!arena.live&&!arena.shot.done&&holdNow()){const s=arena.shot,k=s.t-HIT;if(k>=(s.o.kind==='through'?2:s.o.kind==='death'?1.6:.9))s.done=true;}const fin=!S.battle||S.battle.id!==arena.battle||arena.shot.skipped||((arena.shot.done||!arena.shot.step(dt*slowmo(arena.shot)))&&(arena.live||!M.speechHold?.()));
  if(fin&&arena.after&&!arena.shot.skipped&&S.battle?.id===arena.battle){/* nach dem Tod im Abenteuer: erst ausreden, dann Gelächter */M.audioEngine?.sound?.(arena.after);arena.after=null;arena.tail=1.3;paintShot(arena);}
  else if(fin&&arena.tail>0&&!arena.shot.skipped&&S.battle?.id===arena.battle){arena.tail-=dt;paintShot(arena);}
  else if(fin)endArena();else paintShot(arena);if(arena&&!arena.live)return;}
  const r=present.apply(this,arguments);try{if(mode()!=='off'&&watching()){const x=pick(dt,!!arena);if(x){if(arena)endArena();arenaShot(x);}}else if(pend.length)pend=[];}catch(err){pend=[];}return r;};}
// Zeile für die Einstellungsseite und ihre Auswahl
M.injuryOptions=()=>`<div class="list-row"><span>Nahaufnahmen bei Verletzungen<br><small>Der Kampf hält dafür kurz an. Antippen überspringt.</small></span><select class="select" id="closeups">${MODES.map(([k,n])=>`<option value="${k}"${k===mode()?' selected':''}>${n}</option>`).join('')}</select></div>`;
{const change=M.schoolChange;M.schoolChange=ev=>{if(ev?.target?.id==='closeups'){S.options.closeups=ev.target.value;M.persist?.();return true;}return change?.(ev);};}
M.injuryShots={/* nur für Vorschauseiten (schaedelbruch-varianten.html) */spriteCache:on=>{sprOff=!on;SPR.clear();},effects:EFFECT,/* Wunde im Stil der Nahaufnahmen auf eine andere Fläche malen (Todes-Großaufnahme, todes-fx.js) */woundOn:(q,kind,A,dir,w,k,g,seed=0)=>{const f=EFFECT[kind];if(!f)return;const C=palette(g);if(kind==='skullfracture'){C.helm=helmOf(g);}f(tools(q),{A,dir:dir||{x:0,y:1},w:w||16,flat:true,seed,C},k,C);},helmLook,skullStage,SKULL_STAGES,SKULL_DAYS,start,play,stop,paint,kinds:KINDS,anat,kindOf,injuriesFor,viewOf,weaponClass,relevant,HIT,LEN,modes:MODES,mode,level,stage,setStage,get holding(){return holdNow();},config:cfg,skip:()=>{if(arena){arena.shot.done=true;arena.shot.skipped=true;M.speakStop?.();/* Antippen: aktuelle Nahaufnahme weg, aufgestaute verwerfen, kurz Ruhe (Thomas 18.10.) */pend=[];falls=[];gap=Math.max(gap,2.5);}},get arena(){return arena;},get pending(){return pend;},/* Kampf steht ganz still (nicht in der kurzen Zeitlupe am Anfang): arena.js zeichnet dann ein Standbild */get frozen(){return !!arena&&!arena.live&&!M.kinoCam?.slow&&!(arena.shot.o.hold&&arena.shot.t-SHOT_FROM<.45&&!arena.shot.o.waiting);}};
})();
