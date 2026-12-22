'use strict';
// WAS DIE DATEI TUT: Der getragene Gürtel in den Nahaufnahmen (GUERTEL_FAHRPLAN.md, GU5): M.beltNah. Echte Zeichnung aus guertel-art.js, geglättet vergrößert, mit Leder- und Metallstruktur; Schnitt, Loch, Delle, durchtrennter Gürtel, Krallenspuren und Klang nach Material.
// =====================================================================================================
// · bauch(q, V, kind, k, o)        → malt den Gürtel in die Bauchansicht von injury-shots.js (160 × 100) samt Schaden; liefert {arm}, damit Blutergüsse nicht auf dem Blech landen. Ohne Gürtel null
// · zeilen(kit, mid, hw, y, bis, schnitt) → Funktion (Zeile, put) für den stehenden Mann der Stier-Nahaufnahmen (nah-ruestung.js, stier-shots.js); schnitt = {x} öffnet ihn dort
// · ruecken(B, g)                  → Gürtel von hinten in der Rückenansicht (tier-shots.js)
// · krallen(B, F, r, g)            → Krallenfurchen auf dem Gürtel: Metall nur Kratzer, Leder helle Risskanten
// · klang(g, part, kind, cls, ton) → zusätzlicher Klang in der Nahaufnahme; liefert freiwillig einen zweiten (Schnalle fällt) für kurz danach
// Verschleiß (Riss unter 60 %, fehlender Riemen unter 30 %) kommt fertig aus M.beltArt.teile. Alles einmal vergrößert und gemerkt.
// Reine Darstellung: kein Spielzustand, kein Spielzufall, nichts im Spielstand. Ohne Gürtel und mit ?gu=0 tut die Datei nichts.
(()=>{
const M=window.MG;if(!M||M.beltNah)return;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,out=v=>1-(1-cl(v))*(1-cl(v)),ease=v=>{v=cl(v);return v*v*(3-2*v);};
const hsh=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s);};
const rgb=c=>{const v=parseInt(c.slice(1,7),16);return [v>>16&255,v>>8&255,v&255];},mische=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k],hex=c=>'#'+c.map(v=>Math.round(cl(v,0,255)).toString(16).padStart(2,'0')).join('');
const SW=[0,0,0],WS=[255,255,255],BLUT=[122,23,18],TIEF=[20,12,10];
const von=g=>{if(!g||!M.beltArt||M.beltArt.aus||!M.wornBelt)return null;try{return M.wornBelt(g);}catch{return null;}};
const verschleiss=i=>M.beltArt.stufe(i.maxDurability>0?i.durability/i.maxDurability:1,false);
const alt=g=>{const b=g?.body?.belly;return !!(b?.gutted&&b?.internal);};

// ── Vergrößern: Bildpunkte der Spielfigur dreimal kantenglatt verdoppeln (EPX), dann aufs Ziel abtasten ──
function doppelt(a,w,h){const o=new Int32Array(w*h*4),W=w*2;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,p=a[i],A=y?a[i-w]:p,B=x<w-1?a[i+1]:p,C=x?a[i-1]:p,D=y<h-1?a[i+w]:p,j=y*2*W+x*2;
 o[j]=C===A&&C!==D&&A!==B?A:p;o[j+1]=A===B&&A!==C&&B!==D?B:p;o[j+W]=D===C&&D!==B&&C!==A?C:p;o[j+W+1]=B===D&&B!==A&&D!==C?D:p;}return o;}
const MERK=new Map();
// Ergebnis: Liste Ebenen (hinten nach vorn), je {k, x0, y0, w, h, d: Int32 (−1 leer, sonst RGB), l: Leder?}; Koordinaten in Zielpunkten um Mitte 0, Bandmitte (y −31) = 0
function raster(item,back,S,sx,sy){const key=[item.material,item.q||0,item.modell||'',back?1:0,S,sx.toFixed(2),sy.toFixed(2)].join('|');let R=MERK.get(key);if(R)return R;
 const F=M.beltArt.farben(item),led=[F.led,F.ledh,F.ledd,F.tuch].map(rgb),metL=[F.met,F.kan,F.metd,F.bes,F.besh,F.besd,F.gold].map(rgb),nah=(c,L)=>Math.min(...L.map(v=>Math.abs(v[0]-c[0])+Math.abs(v[1]-c[1])+Math.abs(v[2]-c[2])));
 R=M.beltArt.teile(item,back,S).map(t=>{const w=t.x1-t.x0+2,h=t.y1-t.y0+2;let a=new Int32Array(w*h).fill(-1);for(let i=0;i<t.r.length;i+=5){const c=parseInt(t.r[i+4].slice(1,7),16);for(let y=0;y<t.r[i+3];y++)for(let x=0;x<t.r[i+2];x++)a[(t.r[i+1]-t.y0+1+y)*w+t.r[i]-t.x0+1+x]=c;}
  let W=w,H=h;for(let n=0;n<3;n++){a=doppelt(a,W,H);W*=2;H*=2;}
  const x0=Math.floor((t.x0-1)*sx),y0=Math.floor((t.y0-1+31)*sy),nw=Math.ceil(w*sx)+1,nh=Math.ceil(h*sy)+1,d=new Int32Array(nw*nh).fill(-1),dunkel=rgb(F.k);
  for(let y=0;y<nh;y++)for(let x=0;x<nw;x++){const u=(x0+x+.5)/sx,v=(y0+y+.5)/sy-31,X=Math.floor((u-t.x0+1)*8),Y=Math.floor((v-t.y0+1)*8);if(X<0||Y<0||X>=W||Y>=H)continue;const n=a[Y*W+X];if(n<0)continue;let c=[n>>16&255,n>>8&255,n&255];
   const rand=Math.abs(c[0]-dunkel[0])+Math.abs(c[1]-dunkel[1])+Math.abs(c[2]-dunkel[2])<14;
   if(!rand){const L=nah(c,led)<=nah(c,metL),r=hsh(x*3.7+y*17.3+t.x0);
    if(L)c=mische(c,r<.5?SW:WS,Math.abs(r-.5)*.16+(hsh((x>>2)*1.9+(y>>1)*7.7)<.1?.1:0));/* Narben im Leder */
    else c=mische(c,hsh((x>>1)*5.1+(y>>1)*9.3)<.12?SW:WS,.05+.05*r);/* Hammerspuren */
    const s=u/11;/* rund um den Leib, Licht von links oben */c=s<-.35?mische(c,WS,.1*(1-Math.abs(s+.55)*2)):s>.25?mische(c,SW,cl((s-.25)*.55)):c;if(!L&&Math.abs(s+.42)<.05&&r<.7)c=mische(c,WS,.35);if(s<-.8)c=mische(c,SW,.28);}
   d[y*nw+x]=Math.round(cl(c[0],0,255))<<16|Math.round(cl(c[1],0,255))<<8|Math.round(cl(c[2],0,255));}
  return {k:t.k,x0,y0,w:nw,h:nh,d};});
 if(MERK.size>=12)MERK.delete(MERK.keys().next().value);MERK.set(key,R);return R;}
// ein Bild ohne Bewegung: alle Ebenen übereinander, Schatten des Bandes auf dem Behang
const GANZ=new WeakMap();
function ganz(R){let g=GANZ.get(R);if(g)return g;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const t of R){x0=Math.min(x0,t.x0);y0=Math.min(y0,t.y0);x1=Math.max(x1,t.x0+t.w);y1=Math.max(y1,t.y0+t.h);}const w=x1-x0,h=y1-y0,d=new Int32Array(w*h).fill(-1);
 for(const t of R)for(let y=0;y<t.h;y++)for(let x=0;x<t.w;x++){const c=t.d[y*t.w+x];if(c>=0)d[(t.y0-y0+y)*w+t.x0-x0+x]=c;}
 // Unterkante des Bandes wirft Schatten auf alles, was darunter hängt
 const B=R.find(t=>t.k==='band');if(B)for(let x=0;x<B.w;x++){let u=-1;for(let y=B.h-1;y>=0;y--)if(B.d[y*B.w+x]>=0){u=y;break;}if(u>=0)for(let j=1;j<4;j++){const i=(B.y0-y0+u+j)*w+B.x0-x0+x;if(i<d.length&&d[i]>=0){const c=d[i],f=.55+j*.11;d[i]=(c>>16&255)*f<<16|(c>>8&255)*f<<8|(c&255)*f;}}}
 GANZ.set(R,g={x0,y0,w,h,d});return g;}

// ── Bauchansicht ──
const SX=4.75,SY=4.3,MX=80,MY=56,SCHNITT=['cut','deepcut','gut','scrape'],STICH={stab:4,deepstab:5.5,arrow:4,pierce:6,through:6.5,liver:5,spleen:5,kidney:5},STUMPF={bruise:10,contusion:13,crush:18,pelvis:36,concussion:0};
const SLEN={scrape:[9,1.6],cut:[12,2.6],deepcut:[16,4],gut:[19,5]};
function bauch(q,V,kind,k,o,FW,FH,richtung){const it=von(o.g);if(!it||o.noArmor||kind==='scar'||V.view!=='belly')return null;
 const war=kind!=='gutted'&&alt(o.g),R=ganz(raster(it,false,verschleiss(it)|(war?4:0),SX,SY)),metall=it.material!=='leather',A=V.A,p=k>=0?out(k/.08):0,sd=V.seed||1;
 const img=q.getImageData(0,0,FW,FH),d=img.data,keep=[],F=M.beltArt.farben(it),roh=mische(rgb(F.led),[214,170,120],.55),kante=metall?mische(rgb(F.met),WS,.55):roh,dunkel=TIEF;
 const setz=(x,y,c)=>{if(x<MX-56||x>MX+56||x<0||y<0||x>=FW||y>=FH)return;const i=(y*FW+x)*4;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];keep.push(i);},C=v=>[v>>16&255,v>>8&255,v&255];
 if(kind==='gutted'&&k>=.02){// durchtrennt: beide Enden rutschen auseinander und sinken herab, Schnittkanten blutig
  const f=ease((k-.02)/.45),nach=k>.47?Math.sin((k-.47)*11)*Math.exp(-(k-.47)*5)*2.5:0,zx=8*f,zy=22*f+nach;for(let y=0;y<R.h;y++){const Y=MY+R.y0+y,cut=A.x+(Y-A.y)*.35+(hsh(sd+y*1.7)-.5)*2.2;for(let x=0;x<R.w;x++){const c=R.d[y*R.w+x];if(c<0)continue;const X=MX+R.x0+x,s=X<cut?-1:1,e=Math.abs(X-cut),L=s<0?A.x-(MX-52):MX+52-A.x;/* Weg nur nach Spalte, sonst reißen Zeilen auseinander */const n=cl(1-Math.abs(X-A.x)/Math.max(4,L)),tx=Math.round(X+s*zx*n),ty=Math.round(Y+zy*n*n);let v=C(c);
    if(e<1.6)v=(y+(e|0))%3?kante:mische(kante,SW,.5);if(e<9)v=mische(v,BLUT,cl(k/.6)*(1-e/9)*(.45+.5*hsh(x*3.1+y*5.3)));if(e<.7)v=mische(BLUT,SW,.35);setz(tx,ty,v);}}}
 else{const S=SCHNITT.includes(kind),st=STICH[kind],bl=STUMPF[kind],g=S?richtung(V):{x:1,y:0},sl=SLEN[kind]||[10,3];
  for(let y=0;y<R.h;y++)for(let x=0;x<R.w;x++){const c=R.d[y*R.w+x];if(c<0)continue;const X=MX+R.x0+x,Y=MY+R.y0+y,dx=X-A.x,dy=Y-A.y;let v=C(c);
   if(p>0&&S){const a=dx*g.x+dy*g.y,b=-dx*g.y+dy*g.x,u=a/(sl[0]*p);const br=sl[1]*p*Math.sqrt(Math.max(0,1-u*u)),r=Math.abs(b);
     if(Math.abs(u)<1&&r<br+(metall?0:(hsh(X*2.3+Y)-.5)*1.4))continue;/* offen: darunter Haut und Wunde */
     if(Math.abs(u)<1.05&&r<br+1.4)v=metall?(b<0?kante:mische(rgb(F.metd),SW,.4)):hsh(X*1.7+Y*3.1)<.7?roh:dunkel;else if(Math.abs(u)<1.05&&r<br+2.6)v=mische(v,SW,metall&&b<0?.1:.45);
     else if(metall&&Math.abs(u)<1.7&&r<.8)v=mische(kante,WS,.3);/* Klinge schrammt weiter */else if(metall&&Math.abs(u)<1.7&&b>0&&b<1.8)v=mische(v,SW,.4);}
   else if(p>0&&st){const w=Math.atan2(dy,dx),r=Math.hypot(dx,dy)/(st*p*(1+(metall?.22:.12)*Math.sin(w*(metall?4:7)+sd)));
     if(r<1)continue;if(r<1.3)v=metall?(dx+dy<0?kante:mische(rgb(F.metd),SW,.3)):hsh(X*1.7+Y*3.1)<.65?roh:dunkel;else if(r<1.7)v=mische(v,SW,metall&&dx+dy<0?.05:.35);
     else if(!metall&&r<2.9&&Math.abs(Math.sin(w*2+sd))<.14)v=dunkel;/* eingerissen */}
   else if(p>0&&bl){const j=1+.07*Math.sin(Math.atan2(dy,dx)*5+sd),rx=dx/(bl*1.15*j),ry=dy/(bl*.8*j),r=Math.hypot(rx,ry),l=(rx*.62+ry*.78)/Math.max(.2,r);// Delle: oben links Schatten, unten rechts Licht
     if(metall){if(r<1){const n=Math.sin(Math.PI*Math.min(1,r*1.05));v=l>0?mische(v,WS,.5*l*n*p):mische(v,SW,-.72*l*n*p);v=mische(v,SW,.2*(1-r)*p);if(r<.28)v=mische(v,SW,.2*p);}else if(r<1.16)v=l<0?mische(v,WS,.42*p):mische(v,SW,.42*p);if(bl>=13&&r<1.25&&r>.25&&Math.abs(Math.sin(Math.atan2(dy,dx)*1.5+sd))<.05/Math.max(.3,r))v=dunkel;}
     else if(r<1){v=mische(v,SW,(.18+.3*(1-r))*p);if(Math.abs(Math.sin(r*7+hsh(sd)*2))<.16)v=mische(v,SW,.35);}else if(r<1.15)v=mische(v,l<0?WS:SW,.18*p);}
   setz(X,Y,v);}}
 q.putImageData(img,0,0);
 return {arm:vor=>({restore:q2=>{vor?.restore(q2);const im=q2.getImageData(0,0,FW,FH),e=im.data;for(const i of keep){e[i]=d[i];e[i+1]=d[i+1];e[i+2]=d[i+2];e[i+3]=255;}q2.putImageData(im,0,0);}})};}

// ── Der stehende Mann (Stier): Zeile für Zeile, weil dort die Arme zeilenweise darüberkommen ──
function zeilen(it,mid,hw,y,bis,schnitt){if(!it)return null;const sx=hw/10.4,roh0=raster(it,false,verschleiss(it),sx,3),h0=ganz(roh0),sy=Math.min(3,3*(bis-(y-9))/Math.max(1,h0.h)),R=sy<2.95?ganz(raster(it,false,verschleiss(it),sx,sy)):h0,my=y+4,F=M.beltArt.farben(it),kante=it.material==='leather'?mische(rgb(F.led),[214,170,120],.55):mische(rgb(F.met),WS,.55);
 const Z=new Map(),leg=(x,Y,c)=>{let r=Z.get(Y);if(!r)Z.set(Y,r=[]);r.push(x,hex(c));};
 for(let j=0;j<R.h;j++)for(let i=0;i<R.w;i++){const c=R.d[j*R.w+i];if(c<0)continue;let X=Math.round(mid+R.x0+i),Y=Math.round(my+R.y0+j),v=[c>>16&255,c>>8&255,c&255];
  if(schnitt){const cut=schnitt.x+(Y-my)*.3+(hsh(j*1.7)-.5)*2,s=X<cut?-1:1,e=Math.abs(X-cut),L=s<0?schnitt.x-(mid-hw):mid+hw-schnitt.x,n=cl(1-Math.abs(X-schnitt.x)/Math.max(4,L));if(e<1.6)v=kante;if(e<9)v=mische(v,BLUT,(1-e/9)*(.4+.5*hsh(i*3.1+j*5.3)));X=Math.round(X+s*7*n);Y=Math.round(Y+15*n*n);}
  if(Y<bis)leg(X,Y,v);}
 return (Y,put)=>{const r=Z.get(Y);if(r)for(let i=0;i<r.length;i+=2)put(r[i],Y,r[i+1]);};}

// ── Rücken ──
function ruecken(B,g){const it=von(g);if(!it)return false;const R=ganz(raster(it,true,verschleiss(it),5,2.3));for(let y=0;y<R.h;y++)for(let x=0;x<R.w;x++){const c=R.d[y*R.w+x],Y=92+R.y0+y;if(c>=0&&Y<104&&Math.abs(R.x0+x)<56)B(80+R.x0+x,Y,1,1,hex([c>>16&255,c>>8&255,c&255]));}return true;}
// ── Krallen ── gleiche Bahn wie paintFurrows in tier-shots.js
function krallen(B,F,r,g){const it=von(g);if(!it)return;const R=ganz(raster(it,false,verschleiss(it)|(alt(g)?4:0),SX,SY)),auf=(x,y)=>{x=Math.round(x)-MX-R.x0;y=Math.round(y)-MY-R.y0;return x>=0&&y>=0&&x<R.w&&y<R.h&&R.d[y*R.w+x]>=0;},metall=it.material!=='leather';
 for(const f of F){const n=Math.round(f.l*r);for(let j=0;j<n;j++){const x=f.x0+f.dx*j,y=f.y0+f.dy*j;if(!auf(x,y))continue;const w=Math.sin(j/f.l*Math.PI)*1.9*f.deep+.5;
  if(metall){for(let k=-2;k<=2;k+=.5)B(x+f.px*k,y+f.py*k,1,1,k<-.9?'#f4f2e6':k>.9?'#4a4440':'#1d1a19');}else for(const k of [-w-1,w+1])if(hsh(f.sd+j*1.3+k)<.75)B(x+f.px*k,y+f.py*k,1,1,k<0?'#d9b083':'#2a1a12');}}}

// ── Klang ── Leder klatscht dumpf, Blech schrammt oder bonkt, verstärkt beides leiser; durchtrennt: Leder reißt, Schnalle und Platten klirren kurz danach
const STUMPFK=['bruise','contusion','crush','pelvis','joint','fracture'];
function klang(g,part,kind,cls,ton){if(part!=='belly'||['scar','collapse','death'].includes(kind))return null;const it=von(g);if(!it||!ton)return null;const m=it.material,blech=cls==='blunt'||STUMPFK.includes(kind)?'tr_metallStumpf':'tr_metallKlinge';
 if(m!=='metal')ton('tr_leder',m==='leather'?.9:.65,1);if(m!=='leather')ton(blech,m==='metal'?.85:.45,1);
 if(kind!=='gutted')return null;if(m==='metal')ton('tr_leder',.5,1);return ()=>{ton('tr_metallKlinge',m==='leather'?.22:.5,1.05);};}
M.beltNah={von,bauch,zeilen,ruecken,krallen,klang,reset:()=>MERK.clear(),stats:()=>({bilder:MERK.size})};
})();
