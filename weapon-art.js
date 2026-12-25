/* ARENA THEORY weapon renderer. Cached pixel art; no gameplay RNG or save writes. */
(()=>{'use strict';const M=window.MG,cache=new Map(),MAX_CACHE=384,MAX_BYTES=4*1024*1024,supported=new Set(M.weaponDefs.map(w=>w.id));let hits=0,misses=0,cachePixels=0;const TAU=Math.PI*2;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const lengths={dagger:16,short:26,gladius:30,long:38,greatsword:43};
// Quality changes materials and ornament, never the blade's thickness.
const bladeWidths={dagger:1,short:2,gladius:2,long:2,greatsword:2};
const pole=['spear','trident','halberd','javelin'],axes=['axe','doubleaxe','throwaxe'],blunts=['club','mace','hammer'];
const seed=s=>[...s].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,17);
const noise=(x,y,k)=>{let v=Math.imul(x+139,k+73)^Math.imul(y+631,2246822519);v=Math.imul(v^(v>>>13),1274126177);return ((v^(v>>>16))>>>0)/4294967295};
function sprite(item,blood,age){const mo=item.modell&&M.modellBild?.(item)||null/* NG2: Zeichnung eines Arsenal-Stücks (at3/arsenalbild.js), sonst die Grundwaffe */,q=clamp(item.q||0,0,6),id=item.def,practice=!!item.trainingWood,b=practice?0:Math.round(clamp(blood,0,1)*12),dry=practice?false:age>.65,stage=practice?0:item.story?.stage||0,key=[id,q,b,dry,stage,practice?'wood':'metal'].join(':')+(mo?':'+item.modell:'');if(cache.has(key)){const v=cache.get(key);cache.delete(key);cache.set(key,v);hits++;return v;}misses++;
 const c=document.createElement('canvas');c.width=112;c.height=88;const g=c.getContext('2d');g.imageSmoothingEnabled=false;let minX=112,minY=88,maxX=-1,maxY=-1;const ox=29,oy=43,look=M.itemLook(item),mask=new Set(),metal=look.metal,edge=look.edge,dark='#34434a',mid='#617078',gold=q>=4?look.trim:'#a28b62',wood=q===0?'#776044':'#694a36';
 const woodColors=new Map(),alle=mo?new Set():null;let axeEdge=10;
 const woodTone=color=>{if(woodColors.has(color))return woodColors.get(color);const n=parseInt(color.slice(1,7),16),l=((n>>16)*.3+((n>>8)&255)*.59+(n&255)*.11),v=['#39291d','#604127','#895d32','#b5864e','#dbb477'][Math.min(4,Math.floor(l/52))];woodColors.set(color,v);return v;};
 const pix=(x,y,color,hit=false)=>{if(practice)color=woodTone(color);x=Math.round(x);y=Math.round(y);g.fillStyle=color;g.fillRect(x+ox,y+oy,1,1);minX=Math.min(minX,x+ox);minY=Math.min(minY,y+oy);maxX=Math.max(maxX,x+ox);maxY=Math.max(maxY,y+oy);if(hit)mask.add(x+','+y);if(alle)alle.add(x+','+y)};
 const rect=(x,y,w,h,color,hit=false)=>{for(let yy=Math.ceil(y);yy<y+h;yy++)for(let xx=Math.ceil(x);xx<x+w;xx++)pix(xx,yy,color,hit)};
 const poly=(pts,color,hit=false)=>{const ys=pts.map(p=>p[1]),xs=pts.map(p=>p[0]);for(let y=Math.floor(Math.min(...ys));y<=Math.max(...ys);y++)for(let x=Math.floor(Math.min(...xs));x<=Math.max(...xs);x++){let inside=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],z=pts[j];if((a[1]>y+.5)!==(z[1]>y+.5)&&x+.5<(z[0]-a[0])*(y+.5-a[1])/(z[1]-a[1])+a[0])inside=!inside}if(inside)pix(x,y,color,hit)}};
 const line=(x0,y0,x1,y1,color,hit=false)=>{const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)));for(let i=0;i<=n;i++)pix(x0+(x1-x0)*i/(n||1),y0+(y1-y0)*i/(n||1),color,hit)};
 function grip(x0,x1){rect(x0,-2,x1-x0,5,'#302c29');rect(x0,-1,x1-x0,3,wood);for(let x=x0;x<x1;x+=3){line(x,-1,x+2,1,q===0?'#b29363':'#ad8052')}rect(x0-2,-2,3,5,gold);pix(x0-1,-1,edge)}
 function shaft(n){rect(-12,-2,n+14,4,'#302c29');rect(-12,-1,n+14,2,wood);line(-10,-1,n,-1,'#b08a55');for(let x=-9;x<n-10;x+=9)pix(x,0,'#493628');grip(-9,8)}
 // Bögen und Armbrüste (Wunsch Thomas 3.11.): jede Güteklasse hat ihre eigene Gestalt, passend zum Namen (Astbogen … Diana – Mondbogen,
 // Holzarmbrust … Scorpio). Sehnen-Ansatz bleibt bei allen Stufen gleich (Bogen −4/±22, Armbrust 11/±22), damit Spannen und Zielen unverändert bleiben.
 function rangedArt(){const mir=(pts,s)=>pts.map(([x,y])=>[x,y*s]);
  const stamp=(pts,w0,w1,color)=>{const seg=[];let tot=0;for(let i=1;i<pts.length;i++){const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);seg.push(d);tot+=d}let acc=0;
   for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x1,y1]=pts[i],n=Math.max(1,Math.ceil(seg[i-1]*2));for(let k=0;k<=n;k++){const u=k/n,f=(acc+seg[i-1]*u)/(tot||1),w=Math.max(1,Math.round(w0+(w1-w0)*f)),h=Math.floor(w/2);rect(Math.round(x0+(x1-x0)*u)-h,Math.round(y0+(y1-y0)*u)-h,w,w,color)}acc+=seg[i-1]}};
  const limb=(pts,w0,w1,out,fill,hi)=>{for(const s of [-1,1]){const p=mir(pts,s);stamp(p,w0,w1,out);stamp(p,Math.max(1,w0-2),Math.max(1,w1-2),fill);if(hi&&w0>=4)for(let i=1;i<Math.min(p.length,4);i++)line(p[i-1][0],p[i-1][1],p[i][0],p[i][1],hi)}};
  const bar=(pts,w,out,fill,hi)=>{stamp(pts,w,w,out);stamp(pts,w-2,w-2,fill);if(hi)line(pts[0][0]+1,pts[0][1]-Math.floor(w/2)+1,pts[pts.length-1][0]-1,pts[pts.length-1][1]-Math.floor(w/2)+1,hi)};
  const grip=(fill,wrap,rim='#2c211a')=>{rect(3,-4,6,8,rim);rect(4,-3,4,6,fill);for(let y=-3;y<=2;y+=2)line(4,y,7,y+1,wrap)};
  const both=f=>{for(const s of [-1,1])f(s)};
  if(id==='bow'){
   if(q===0){/* Astbogen: krummer Ast mit Knorren, Schnurwicklung, ein Zweig mit Blatt */limb([[6,3],[7,8],[6,12],[7,16],[3,21],[-4,22]],3,2,'#2f2219','#6b4b2e');both(s=>{pix(7,s*12,'#3b2a1d');pix(6,s*17,'#8a6a45')});line(7,-9,11,-12,'#4a3523');pix(12,-13,'#78963f');pix(11,-13,'#5f7a33');pix(12,-12,'#4f6a2a');grip('#6b4b2e','#b7a072','#2f2219');}
   else if(q===1){/* Jagdbogen: schlichter heller Holzbogen, Ledergriff */limb([[6,4],[8,9],[8,15],[4,20],[-4,22]],3,2,'#4a3423','#c49a62');grip('#6b4a30','#8e6a44');}
   else if(q===2){/* Soldatenbogen: kräftiger, dunkleres Holz, Hornspitzen, rotes Leder */limb([[6,4],[9,9],[9,15],[4,20],[-4,22]],4,2,'#3a2618','#8a5a35','#a87444');both(s=>{rect(-5,s*22-1,3,3,'#3a2618');pix(-4,s*22,'#e3d2a8');pix(-5,s*22,'#e3d2a8')});grip('#6e3226','#c9b07a');}
   else if(q===3){/* Veteranenbogen: Reflexbogen mit zurückgebogenen Spitzen, Sehnenbänder, Kerben */limb([[6,4],[9,9],[9,15],[3,20],[-4,22],[-4,25],[-1,27]],4,2,'#2e2018','#6b4a30','#8a6440');both(s=>{for(const y of [9,16])line(7,s*y,10,s*y,'#cbb88f')});pix(9,-12,'#a88a60');pix(8,13,'#a88a60');grip('#3e2b20','#9a8459');}
   else if(q===4){/* Adlerbogen: Kompositbogen (Hornbauch, dunkler Rücken), Goldschwingen, Feder am Griff */const P=[[6,4],[10,9],[10,15],[4,20],[-4,22],[-4,25],[-1,27]];limb(P,5,2,'#21160f','#3b2a22');both(s=>{stamp(mir(P.slice(0,5).map(([x,y])=>[x-1,y]),s),2,1,'#d9c9a0');line(8,s*5,11,s*8,look.trim)});grip('#3b2a22',look.trim,'#21160f');line(5,5,3,10,'#efe6d0');pix(4,7,'#8a6a45');pix(3,11,'#3b2a22');}
   else if(q===5){/* Meisterbogen: rot lackierter Kompositbogen mit steifen Knochen-Enden, Goldbänder, Edelstein */limb([[6,4],[10,8],[11,14],[7,19],[1,21]],4,2,'#2a1414','#7a2a22','#a5463a');both(s=>{stamp(mir([[1,21],[-4,22],[-8,25]],s),3,2,'#2a1414');line(0,s*21,-7,s*25,'#e8dcc0');for(const [x,y] of [[8,6],[11,13],[7,19]])line(x-2,s*y,x+2,s*y,'#e0b860')});grip('#3a1612','#e0b860');rect(5,-1,2,2,look.gem||'#c66e4c');pix(5,-1,'#ffe0a0');}
   else{/* Diana – Mondbogen: silberne Mondsichel mit Hörnern, Sternfunken, Mondstein */limb([[7,4],[11,9],[11,15],[6,20],[-4,22],[-7,25],[-6,28]],5,1,'#4a5266','#d8dde6','#ffffff');both(s=>{line(14,s*9,14,s*15,'#9fd6ff');pix(13,s*7,'#9fd6ff');pix(13,s*17,'#9fd6ff');pix(10,s*12,'#f4d37a');pix(7,s*19,'#f4d37a');pix(-6,s*27,'#f4d37a')});grip('#2b3a6b','#c9d2e0','#1b2440');rect(5,-2,3,4,'#bfe8ff');pix(5,-2,'#ffffff');pix(7,1,'#7fb6e0');}
  }else{const stir=c=>{line(22,-5,27,-5,c);line(27,-5,27,5,c);line(22,5,27,5,c)},trig=c=>{rect(1,3,2,5,c);pix(1,4,metal)};
   if(q===0){/* Holzarmbrust: grober Holzklotz, Astbogen mit Strick festgebunden */bar([[-14,2],[-4,0],[22,0]],6,'#2f2219','#6b4b2e');pix(-6,1,'#3b2a1d');pix(8,0,'#8a6a45');limb([[17,0],[18,8],[16,15],[11,22]],4,2,'#2f2219','#7a5a38');for(const x of [14,18])line(x,-4,x+1,4,'#b7a072');line(2,3,1,7,'#5a4128');}
   else if(q===1){/* Leichte Armbrust: schlanker heller Schaft, dünner Holzbogen */bar([[-13,1],[-4,0],[22,0]],5,'#4a3423','#a77b4a','#c9a06a');limb([[17,0],[18,9],[15,16],[11,22]],3,2,'#3a2a1d','#b48a55');trig('#617078');pix(10,-2,'#d9cfb8');}
   else if(q===2){/* Wacharmbrust: kräftiger Schaft, Hornbogen, eiserner Spannbügel vorn */bar([[-13,1],[-4,0],[22,0]],6,'#3a2618','#8a5a35','#a87444');bar([[-15,2],[-9,2]],7,'#3a2618','#8a5a35');limb([[17,0],[19,8],[16,16],[11,22]],4,2,'#2e2018','#d9c9a0','#efe2bf');stir(dark);trig(dark);}
   else if(q===3){/* Veteranenarmbrust: Stahlbogen, Eisenbänder, Kratzer */bar([[-13,1],[-4,0],[22,0]],6,'#2e2018','#6b4a30','#8a6440');bar([[-15,2],[-9,2]],7,'#2e2018','#6b4a30');for(const x of [-8,4,14]){rect(x,-3,2,6,mid);line(x,-3,x,2,edge)}limb([[17,0],[19,7],[17,15],[11,22]],3,2,dark,metal);both(s=>line(17,s*1,19,s*7,edge));stir(dark);trig(dark);pix(-3,-1,'#a88a60');pix(9,1,'#a88a60');}
   else if(q===4){/* Adlerschütze: dunkles Hartholz mit Knochen-Einlage, Goldbeschläge, Adlerkopf vorn */bar([[-13,1],[-4,0],[22,0]],6,'#1d120c','#4a2e20','#6a4430');bar([[-15,2],[-9,2]],7,'#1d120c','#4a2e20');for(let x=-10;x<18;x+=4)line(x,0,x+2,0,'#e6dcc0');rect(-2,-3,4,6,look.trim);pix(-1,-2,'#fff0bc');limb([[17,0],[20,7],[17,15],[11,22]],4,2,dark,metal,edge);both(s=>rect(10,s*22-1,3,3,look.trim));rect(23,-3,3,5,look.trim);pix(26,-2,look.trim);pix(27,-1,'#f4d37a');pix(24,-2,'#1d120c');trig(dark);}
   else if(q===5){/* Meisterarmbrust: lackierter Schaft mit Wangenstück, Goldbänder, gebläuter Stahlbogen, Edelstein */bar([[-16,3],[-6,1],[24,0]],6,'#2a1010','#7a2a22','#a5463a');bar([[-15,-2],[-8,-2]],4,'#2a1010','#7a2a22');for(const x of [-10,0,12,20])rect(x,-3,1,6,'#e0b860');rect(-4,-1,2,2,look.gem||'#c66e4c');pix(-4,-1,'#ffe0a0');limb([[18,0],[21,6],[19,14],[12,22]],4,2,dark,'#8fb3c9','#dfeff8');stir('#e0b860');trig(dark);}
   else{/* Scorpio – Präzision Roms: schwarzer Schaft mit Goldfiligran, Skorpionschwanz als Kolben, Scheren als Bogen, roter Stein */bar([[-13,1],[-4,0],[22,0]],6,'#141114','#2a2328','#4a3f48');for(const x of [-10,-4,2,8,14,20]){pix(x,-1,'#f4d37a');pix(x+1,0,'#f4d37a')}const T=[[-13,1],[-17,-2],[-18,-7],[-15,-11],[-11,-10]];stamp(T,4,2,'#141114');stamp(T,2,1,'#7b1f24');poly([[-12,-13],[-7,-10],[-12,-8]],'#f4d37a');pix(-10,-10,'#fff0bc');limb([[17,0],[20,7],[18,15],[12,21],[10,24],[13,26]],4,2,'#1a0d0f','#7b1f24','#b23a3f');both(s=>{pix(13,s*26,'#f4d37a');pix(18,s*8,'#f4d37a')});line(23,-4,27,-2,'#f4d37a');line(23,4,27,2,'#f4d37a');rect(2,-2,3,3,'#c8321f');pix(2,-2,'#ffb0a0');trig('#f4d37a');}
  }}
 if(mo){try{mo.male({pix,rect,poly,line,grip,shaft,loch(x,y,w,h){g.clearRect(Math.round(x)+ox,Math.round(y)+oy,w,h);for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++)alle.delete((Math.round(x)+xx)+','+(Math.round(y)+yy))},farben:{metall:metal,kante:edge,dunkel:dark,mittel:mid,gold,holz:wood,stoff:look.cloth,stein:look.gem||'#c66e4c'}},q);if(maxX<0)throw Error('leeres Bild');}
  catch(e){mo.kaputt=true;console.warn('NG2 '+item.modell,e);return sprite(item,blood,age);}
  mask.clear();for(const p of alle){const [x,y]=p.split(',').map(Number);if(mo.flaechen.some(([a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h))mask.add(p);}alle.clear();axeEdge=Math.max(4,...[...mask].map(p=>Math.abs(+p.split(',')[1])))-3;
 }else if(lengths[id]){const n=lengths[id],t=bladeWidths[id],end=12+n;
 grip(id==='greatsword'?-14:-7,7);rect(6,-(id==='greatsword'?9:5),3,id==='greatsword'?19:11,dark);rect(7,-(id==='greatsword'?9:5),1,id==='greatsword'?19:11,gold);
 poly([[9,-t],[end-6,-t],[end,0],[end-6,t+1],[9,t+1]],dark,true);poly([[10,-t+1],[end-6,-t+1],[end-1,0],[end-6,t],[10,t]],metal,true);
 line(10,-t+1,end-7,-t+1,edge,true);line(12,0,end-4,0,mid,true);line(end-7,-t+1,end-1,0,edge,true);line(10,t,end-7,t,'#4e5b60',true);
 if(id==='gladius'){poly([[14,-t+1],[20,-t],[26,-t+1],[26,0],[14,0]],metal,true);line(19,-t,21,-t,edge,true)}
 if(q>=3)for(let x=15;x<end-8;x+=6){pix(x,-1,gold,true);pix(x+1,0,gold,true)}
 if(q>=5){rect(5,-2,4,5,gold);rect(6,-1,2,2,look.gem||'#c66e4c');pix(6,-1,'#ffe0a0')}
 }else if(pole.includes(id)){const n=id==='javelin'?30:id==='halberd'?47:40;shaft(n-4);rect(n-9,-3,5,6,dark);rect(n-8,-2,3,4,gold);
 poly([[n-5,-3],[n+2,-3],[n+11,0],[n+2,3],[n-5,3]],dark,true);poly([[n-4,-2],[n+2,-2],[n+10,0],[n+2,2],[n-4,2]],metal,true);line(n-3,-2,n+3,-1,edge,true);line(n-3,0,n+8,0,mid,true);
 if(id==='trident'){poly([[n-1,-9],[n+2,-9],[n+2,9],[n-1,9]],dark,true);rect(n,-8,2,16,metal,true);for(const y of [-9,7]){poly([[n,y],[n+9,y],[n+12,y+1],[n+9,y+3],[n,y+3]],dark,true);line(n+1,y+1,n+10,y+1,edge,true)}}
 if(id==='halberd'){poly([[n-9,-3],[n-12,-10],[n-18,-13],[n-18,-7],[n-15,0],[n-18,7],[n-18,12],[n-12,10],[n-9,4]],dark,true);poly([[n-10,-3],[n-13,-9],[n-17,-11],[n-16,-5],[n-13,0],[n-16,6],[n-17,10],[n-13,9],[n-10,3]],metal,true);line(n-17,-10,n-14,-1,edge,true);line(n-14,1,n-17,9,edge,true);poly([[n-9,-2],[n-2,-9],[n,-9],[n-5,-1]],metal,true)}
 }else if(axes.includes(id)){
 // Axt: Klinge seitlich am Stiel (Schneide parallel zum Stiel, leicht gebogen), schmaler Hals am Auge, kleiner Nacken.
 // Axt und Wurfaxt mit Bart (Schneide zieht zum Griff hin), Doppelaxt mit zwei gleichen Blättern oben und unten.
 const dbl=id==='doubleaxe',thr=id==='throwaxe',n=thr?17:dbl?28:26,h=thr?7:(dbl?9:10)+Math.floor(q/3);axeEdge=h;shaft(n+(thr?1:3));
 const mirror=(pts,sign)=>pts.map(([x,y])=>[x,y*sign]);
 const blade=sign=>{const out=dbl?[[n-3,2],[n+3,2],[n+5,5],[n+8,h-1],[n+8,h+1],[n+5,h+3],[n,h+4],[n-5,h+3],[n-8,h+1],[n-8,h-1],[n-5,5]]
   :[[n-3,2],[n+3,2],[n+4,4],[n+6,h-2],[n+6,h],[n+4,h+2],[n,h+3],[n-4,h+3],[n-8,h+1],[n-(thr?8:10),h-2],[n-(thr?7:9),h-4],[n-5,6]];
  const inner=dbl?[[n-2,3],[n+2,3],[n+4,6],[n+7,h-1],[n+7,h+1],[n+4,h+2],[n,h+3],[n-4,h+2],[n-7,h+1],[n-7,h-1],[n-4,6]]
   :[[n-2,3],[n+2,3],[n+3,5],[n+5,h-2],[n+5,h],[n+3,h+1],[n,h+2],[n-4,h+2],[n-7,h],[n-(thr?7:9),h-2],[n-(thr?6:8),h-4],[n-4,6]];
  poly(mirror(out,sign),dark,true);poly(mirror(inner,sign),metal,true);
  // Schneide: helle Kante außen, darunter ein dunklerer Schliff; Hals etwas dunkler
  const e=dbl?[[n+7,h],[n+4,h+2],[n,h+3],[n-4,h+2],[n-7,h]]:[[n+5,h-1],[n+3,h+1],[n,h+2],[n-4,h+2],[n-7,h],[n-(thr?7:9),h-2]];
  for(let i=1;i<e.length;i++)line(e[i-1][0],e[i-1][1]*sign,e[i][0],e[i][1]*sign,edge,true);
  for(let i=1;i<e.length;i++)line(e[i-1][0]+(e[i-1][0]>n?-1:1),(e[i-1][1]-1)*sign,e[i][0]+(e[i][0]>n?-1:e[i][0]<n?1:0),(e[i][1]-1)*sign,mid,true);
  line(n-2,4*sign,n+2,4*sign,'#4e5b60',true);};
 blade(1);if(dbl)blade(-1);
 // Auge um den Stiel, Keil und kleiner Nacken
 rect(n-3,-3,7,6,dark);rect(n-2,-2,5,4,metal);pix(n,-1,gold);pix(n,0,gold);
 if(!dbl){rect(n-2,-4,5,1,dark);pix(n,-4,mid);}
 if(q>=4){line(n-2,-3,n+2,-3,gold);if(dbl)line(n-2,2,n+2,2,gold);}
 }else if(blunts.includes(id)){shaft(id==='hammer'?27:22);if(id==='club'){poly([[9,-3],[12,-6],[23,-8],[28,-4],[29,3],[24,7],[12,5]],'#352c26',true);poly([[10,-2],[13,-5],[23,-6],[26,-3],[27,2],[23,5],[12,4]],'#93653e',true);line(13,-4,23,-5,'#c09a63',true);for(const x of [13,21]){rect(x,-5,3,11,dark,true);rect(x,-4,1,9,metal,true);pix(x+1,-3,edge,true)}}else if(id==='mace'){/* Streitkolben (Wunsch Thomas 26.10.): kleiner eiserner Kern mit spitzen Schlagblättern, die deutlich abstehen (je Seite drei: schräg nach hinten, gerade, schräg nach vorn), Kragen, Eisenschienen am Stiel, Spitze vorn */
 for(const y of [-2,1]){line(9,y,17,y,dark);pix(11,y,metal);pix(14,y,metal)}rect(16,-3,3,7,dark);rect(17,-3,1,7,gold);pix(17,-2,edge);
 for(const sg of [-1,1])for(const [bx,tx,ty,w] of [[21,17,9,3.6],[25,25,11,4.2],[29,33,9,3.6]]){const P=(x,y)=>[x,y*sg];
  poly([P(bx-w,3),P(tx,ty),P(bx+w,3)],dark,true);poly([P(bx-w+1,4),P(tx,ty-1),P(bx+w-1,4)],metal,true);line(bx,4*sg,tx,(ty-1)*sg,sg<0?edge:mid,true);}
 poly([[19,-4],[22,-5],[28,-5],[31,-4],[32,0],[31,4],[28,5],[22,5],[19,4],[18,0]],dark,true);poly([[20,-3],[22,-4],[28,-4],[30,-3],[31,0],[30,3],[28,4],[22,4],[20,3],[19,0]],metal,true);
 line(21,-3,29,-3,edge,true);pix(22,-2,'#ffffff',true);line(21,2,29,2,'#4e5b60',true);line(20,0,30,0,mid,true);
 poly([[31,-2],[37,0],[31,2]],dark,true);line(32,-1,36,0,edge,true);
 if(q>=4){line(22,-5,28,-5,gold);line(22,5,28,5,gold)}}else{/* Kriegshammer (Wunsch Thomas 27.10.): langer schlanker Stiel mit Eisenschienen, kleiner Kopf – oben eine flache, leicht
   ausgestellte Schlagfläche (mit Zähnen ab Güte 2), unten ein nach hinten gebogener Dorn (Rabenschnabel), vorn eine kurze Stoßspitze */
 for(const y of [-2,1]){line(15,y,27,y,dark);pix(18,y,metal);pix(22,y,metal);pix(26,y,metal)}
 poly([[27,-4],[26,-9],[24,-12],[35,-12],[33,-9],[32,-4]],dark,true);poly([[28,-4],[27,-9],[25,-11],[34,-11],[32,-9],[31,-4]],metal,true);
 line(25,-11,34,-11,edge,true);line(28,-9,28,-5,edge,true);line(31,-9,31,-5,'#4e5b60',true);
 if(q>=2)for(const x of [25,28,31,34])pix(x,-12,edge,true);
 poly([[27,4],[32,4],[31,8],[29,13],[26,18],[24,18],[26,12],[27,8]],dark,true);poly([[28,4],[31,4],[30,8],[28,12],[25,17],[27,11],[28,8]],metal,true);line(28,5,26,15,edge,true);pix(25,17,edge,true);
 rect(26,-4,7,8,dark,true);rect(27,-3,5,6,metal,true);line(27,-3,31,-3,edge,true);pix(28,-2,'#ffffff',true);line(27,2,31,2,'#4e5b60',true);
 poly([[32,-2],[40,0],[32,2]],dark,true);line(33,-1,39,0,edge,true);line(33,1,38,0,mid,true);
 rect(25,-3,1,7,q>=3?gold:dark);if(q>=5){rect(28,-1,3,3,gold,true);pix(29,0,look.gem||'#c66e4c',true)}}
 }else if(id==='bow'||id==='crossbow'){rangedArt();
 }else if(id==='net'){const n=13+Math.floor(q/2);poly([[-n,-n],[n-1,-n+1],[n,n],[-n+1,n-1]],'#554c39');for(let y=-n;y<n;y+=5)for(let x=-n;x<n;x+=5){g.clearRect(x+1+ox,y+1+oy,4,4);pix(x,y,'#d1ba85');pix(x+1,y,'#887448')}for(const [x,y]of [[-n,-n],[n,-n],[n,n],[-n,n]]){rect(x-2,y-2,5,5,dark);rect(x-1,y-1,3,3,metal);pix(x-1,y-1,edge)}
 }
 // Material wear and ornamental progression, confined to existing contact surfaces.
 const k=seed(id);for(const p of mask){const [x,y]=p.split(',').map(Number),v=noise(x,y,k);if(q===0&&v<.10)pix(x,y,'#775039');else if(q<=2&&v<.035)pix(x,y,dark)}
 if(stage>0){rect(0,-3,3,7,'#d6b767');pix(1,-2,stage===2?'#9edbcc':'#bc6f55')}
 const wetPoints=[];if(b>0&&mask.size){const points=[...mask].map(p=>p.split(',').map(Number)),xs=points.map(p=>p[0]),min=Math.min(...xs),max=Math.max(...xs),level=b/12;
 for(const [x,y]of points){const u=(x-min)/Math.max(1,max-min),n=noise(Math.floor(x/3),Math.floor(y/2),k),fine=noise(x,y,k+37),edgeBias=(Math.sin(x*.37+k)*.5+.5)*.16;
 // Swords keep a readable metal edge and a patchy stain near the tip.
 const ax=axes.includes(id)?clamp((Math.abs(y)-3)/Math.max(1,axeEdge),0,1):0,pr=axes.includes(id)?ax:id==='hammer'?mo?clamp((Math.abs(y)-3)/Math.max(1,axeEdge),0,1):clamp(Math.max((-y-5)/6,(y-4)/12,(x-32)/7),0,1):u;
 // Dezent: Blut nur an Spitze bzw. Schneide, nie geschlossen. Stufe 1 = ein paar Spritzer, volle Stufe = etwa ein Drittel der
 // Schneidenzone gesprenkelt, dazu einzelne Tropfenspuren. Schwerter weniger als Äxte und Hämmer.
 const reach=lengths[id]?.3:id==='hammer'?.62:.42,band=pr>1-level*reach+edgeBias*.5,dens=fine>.62-level*.22,streak=n<level*.06&&pr>.35&&fine>.55;
 if(!(band&&dens||streak))continue;
 wetPoints.push([x,y]);const colors=dry?['#3b2224','#4f2427','#62292b']:['#4a1b21','#6e1d26','#8e232e'];const ix=fine>.85?2:fine>.5?1:0;pix(x,y,colors[ix]);if(!dry&&fine>.985&&level>.6)pix(x,y,'#b8454a');
 }
 }
 const points=[...mask].map(p=>p.split(',').map(Number)),maxContactX=points.length?Math.max(...points.map(p=>p[0])):0;
 const image=document.createElement('canvas');image.width=Math.max(1,maxX-minX+1);image.height=Math.max(1,maxY-minY+1);
 image.getContext('2d').drawImage(c,minX,minY,image.width,image.height,0,0,image.width,image.height);
 const result={canvas:image,ox:ox-minX,oy:oy-minY,dripPoints:axes.includes(id)||mo&&id==='hammer'?wetPoints.filter(p=>Math.abs(p[1])>=axeEdge):id==='hammer'?wetPoints.filter(p=>p[1]>=12||p[1]<=-10||p[0]>=36):wetPoints.filter(p=>p[0]>maxContactX-12),def:id};if(mo)result.modell=mo;
 cache.set(key,result);cachePixels+=image.width*image.height;
 while(cache.size>MAX_CACHE||cachePixels*4>MAX_BYTES){const first=cache.keys().next().value,old=cache.get(first);cachePixels-=old.canvas.width*old.canvas.height;cache.delete(first);}return result;
}
function draw(ctx,item,opt={}){const blood=item.trainingWood?0:clamp(opt.blood??item.blood??0,0,1),angle=opt.angle||0,scale=opt.scale??1,x=opt.x||0,y=opt.y||0,t=opt.time||0,s=sprite(item,blood,opt.age||0);
/* FS24 (natur/wucht.js, nur Kampffenster von AT3): Hammer umgedreht gehalten, die Schlagfläche geht beim Schlag voraus */const kehr=M.hammerKehrt&&item.def==='hammer'?-1:1;
ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale*kehr);ctx.imageSmoothingEnabled=false;ctx.drawImage(s.canvas,-s.ox,-s.oy);
if(item.def==='bow'||item.def==='crossbow'){const bow=item.def==='bow',pose=opt.pose||{},nock=bow?-4-18*(pose.tension||0):12-17*(pose.tension??1),ax=bow?-4:11;ctx.strokeStyle='#dccdab';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(ax,-22);ctx.lineTo(nock,0);ctx.lineTo(ax,22);ctx.stroke();if(pose.loaded){ctx.fillStyle='#ac9069';ctx.fillRect(nock,-1,34,2);ctx.fillStyle='#d7e1cc';ctx.fillRect(nock+31,-2,5,4)}}if(s.modell?.lebt){try{ctx.save();s.modell.lebt(ctx,opt.time??M.s?.battle?.time??0,{...opt.pose,angle});}catch(e){s.modell.lebt=null;console.warn('NG2 '+item.modell,e);}finally{ctx.restore();}}ctx.restore();
if(opt.drips===false||blood<.5||(opt.age||0)>.65||!s.dripPoints.length||['javelin','throwaxe'].includes(item.def))return;
// Pick the actual lowest blood-bearing point after rotation, so gravity stays vertical.
const eligible=kehr<0?s.dripPoints.map(p=>[p[0],-p[1]]):s.dripPoints,cs=Math.cos(angle),sn=Math.sin(angle);let tip=eligible[0];if(!tip)return;for(const p of eligible)if(p[0]*sn+p[1]*cs>tip[0]*sn+tip[1]*cs)tip=p;if(!tip)return;
const tx=x+(tip[0]*cs-tip[1]*sn)*scale,ty=y+(tip[0]*sn+tip[1]*cs)*scale,period=3.8-blood*1.7,phase=(t+seed(item.def)%23*.13)%period;
if(phase<.65){const sz=(.45+phase)*scale;ctx.fillStyle='#8c2430';ctx.fillRect(Math.round(tx),Math.round(ty),Math.max(1,scale*.7),Math.max(1,sz));}
for(let i=0;i<2;i++){const age=phase-.65-i*.13;if(age<0||age>.7)continue;const dy=(6*age+72*age*age)*scale;ctx.fillStyle=i?'#691e28':'#ae3039';ctx.fillRect(Math.round(tx+i*.7*scale),Math.round(ty+dy),Math.max(1,scale*.7),Math.max(1,scale*(1+age*2.2)));}
}
function dripPoint(item,blood,angle){const points=sprite(item,blood,0).dripPoints;if(!points.length)return null;const cs=Math.cos(angle),sn=Math.sin(angle);let tip=points[0];for(const p of points)if(p[0]*sn+p[1]*cs>tip[0]*sn+tip[1]*cs)tip=p;return tip;}
M.weaponArt={clear(){cache.clear();cachePixels=0;},draw,sprite,dripPoint,supports:id=>supported.has(id),cacheStats:()=>({entries:cache.size,max:MAX_CACHE,pixels:cachePixels,bytes:cachePixels*4,hits,misses})};})();

