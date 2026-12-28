// NS100 The Royal Box (Turmschild, Turnierpreis). Erfunden: die Kaiserloge im Kleinen, einfach aus dem Amphitheater gesägt. Oben der Baldachin mit Fransen, dazwischen der leere Thron, unten die Marmorbrüstung mit goldenem Geländer. Die Purpurvorhänge wehen: Falten wandern, die Säume schlagen über den Rand, ein Tuch hängt über das Geländer.
(()=>{
 const dach=y=>y<-21?1:y<-20?2:y<-13?[4,6,8,10,12,13,14][y+20]:14,
 u=(x,y)=>{x=Math.round(x);y=Math.round(y);const a=Math.abs(x);
  if(y<-23||y>17)return false;
  if(y<=-11)return a<=dach(y);
  if(y<=-9)return a<=14&&(a+1)%5!==0||a<=11;
  return y<=3?a<=11:y<=6?a<=14:y<=14?a<=13:a<=14},
 D='#1f0f12',P=['#5a1846','#842766','#b0428b','#d673b0'],G=['#dca133','#f8d672','#fff5c4','#a06c1c','#66410f'],M=['#dcd6c6','#f8f4e8','#aaa292','#756e62'],
 falte=(i,k,t)=>P[Math.max(0,Math.min(3,Math.floor((Math.sin(i*1.9+k*.7+t)+1)*1.7)))],
 // Vorhänge; r malt ein Kästchen, dieselbe Rechnung für das feste Bild (t = 0) und für die Bewegung
 innen=(r,t)=>{for(const s of [-1,1])for(let k=0;k<3;k++){const o=Math.round(Math.sin(t-k*.9+s)*k*.8);for(let i=0;i<5-(k===1?1:0);i++)r(s*(10-i)-(i>2?s*o:0),k?k*4-10:-8,1,k?4:2,falte(i,k,s*t));if(k===2)for(let i=0;i<5;i++)r(s*(10-i)-(i>2?s*o:0),1,1,1,G[i%2])}
  // Tuch über dem Geländer
  for(let i=0;i<5;i++){const h=Math.round(Math.sin(t+i*.9)*1.2),y=12+h+(i%2);r(6+i,4,1,5,falte(i+3,0,t));r(6+i,9,1,y-9,falte(i+3,1,t));r(6+i,y,1,1,G[i%2?0:1])}},
 // Säume, die seitlich über den Rand schlagen; m = −1 von hinten
 aussen=(r,t,m)=>{for(const s of [-1,1])for(let k=0;k<4;k++){const b=Math.round(Math.sin(t*2-k*.9+s*1.3)*(k+1)*.42);r(m*s*(12+k),-5+k+b,1,6-k,k===3?G[0]:falte(k,s,t))}};
const B={},bild=(i,h)=>{const s=i*2+h;if(B[s])return B[s];const c=typeof document!=='undefined'?Object.assign(document.createElement('canvas'),{width:35,height:30}):new OffscreenCanvas(35,30),g=c.getContext('2d'),r=(x,y,w,n,f)=>{g.fillStyle=f;g.fillRect(x+17,y+12,w,n)},t=i/12*Math.PI*2;
 aussen(r,t,h?-1:1);if(!h)innen(r,t);return B[s]=c};
AT3ARSENALBILD.neu('ns100',{
 satz:'Best view in the arena. Someone else does the dying.',
 umriss:u,
 vorn(z,q){const f=z.farben,r=(x,y,w,h,c)=>z.rect(x,y,w,h,c);
  z.rect(-16,-24,33,44,D);
  // Loge im Schatten, leerer Thron mit Purpurkissen
  z.rect(-11,-9,23,13,'#1a0d1f');z.rect(-5,-8,11,12,'#2b1531');z.rect(-3,-7,7,11,D);z.rect(-2,-6,5,9,G[3]);z.rect(-1,-5,3,6,'#8c1f2c');z.rect(-1,-5,1,6,'#c03a44');z.rect(-2,-7,5,1,G[1]);z.pix(-3,-7,G[0]);z.pix(3,-7,G[3]);z.pix(0,-8,G[2]);z.rect(-3,1,7,2,G[0]);z.rect(-3,1,7,1,G[1]);
  innen(r,0);
  // Baldachin: gestreiftes Zeltdach, Purpur und Gold, Kugel oben
  for(let y=-20;y<=-13;y++){const n=dach(y);for(let x=-n;x<=n;x++){const b=Math.floor((x/(n+.5)+1)*3.5);z.pix(x,y,b%2?(x<0?G[1]:G[0]):x<-n*.4?P[2]:x>n*.4?P[0]:P[1])}}
  z.rect(-1,-22,3,3,G[0]);z.pix(-1,-22,G[2]);z.pix(0,-22,G[1]);z.pix(1,-20,G[3]);
  z.rect(-13,-13,27,1,G[2]);z.rect(1,-13,13,1,G[1]);z.rect(-13,-12,27,1,G[3]);
  // Lambrequin mit Fransen in der Farbe des Hauses
  for(let x=-13;x<=13;x++){const k=(Math.abs(x)+1)%5;z.rect(x,-11,1,k===0?1:2,f.stoff);z.pix(x,-11,k===3?'#ffffff50':f.stoff);z.pix(x,k===0?-10:-9,k===0?D:G[k%2?1:0])}
  // Geländer und Brüstung aus Marmor
  z.rect(-14,3,29,1,D);z.rect(-14,4,29,3,G[0]);z.rect(-13,4,27,1,G[2]);z.rect(3,4,11,1,G[1]);z.rect(-13,6,27,1,G[4]);
  z.rect(-13,7,27,10,M[0]);z.rect(-13,7,27,1,M[3]);z.rect(-12,8,2,7,M[1]);z.rect(11,8,2,7,M[2]);z.line(-9,8,-8,11,M[2]);
  z.rect(-13,14,27,1,M[3]);z.rect(-14,15,29,3,M[0]);z.rect(-13,15,14,1,M[1]);z.rect(-13,16,27,1,M[2]);
  // Feld in der Farbe des Hauses, darauf ein goldener Schädel: das Urteil steht schon fest
  z.rect(-8,7,13,8,G[3]);z.rect(-8,7,13,1,G[1]);z.rect(-8,7,1,8,G[1]);z.rect(-7,8,11,6,D);z.rect(-7,9,11,5,f.stoff);
  z.rect(-4,8,5,5,G[1]);z.rect(-5,9,7,2,G[1]);z.rect(-3,8,3,1,G[2]);z.rect(0,8,1,5,G[0]);z.rect(1,9,1,2,G[0]);z.rect(-4,10,2,1,D);z.rect(-1,10,2,1,D);z.pix(-2,11,D);z.pix(-3,12,D);z.pix(-1,12,D);z.pix(-5,13,G[3]);z.pix(1,13,G[3]);
  // Blutspritzer von unten aus der Arena
  for(const [x,y] of [[-11,12],[-10,11],[-11,13],[-12,9],[-9,13]])z.pix(x,y,'#a3201c');z.rect(-12,11,2,1,'#7d1614');
  // das Tuch hängt vor allem
  for(let i=0;i<5;i++){z.rect(6+i,4,1,8+(i%2),falte(i+3,1,0));z.pix(6+i,12+(i%2),G[i%2?0:1])}},
 hinten(z,q){const f=z.farben,H=['#8a6241','#ab8056','#61422a'];
  z.rect(-16,-24,33,44,H[0]);
  for(let y=-20;y<=-13;y++){const n=dach(y);z.rect(-n,y,2*n+1,1,P[0]);z.rect(-n+1,y,2,1,P[1])}for(const x of [-7,0,7])z.line(x>0?2:x<0?-2:0,-19,x,-13,H[1]);z.rect(-1,-22,3,3,G[3]);z.pix(-1,-22,G[0]);
  z.rect(-13,-13,27,1,G[0]);z.rect(-13,-12,27,4,P[0]);for(let x=-13;x<=13;x+=2)z.pix(x,-9,G[3]);
  // Rückwand der Loge: Bohlen zwischen zwei vergoldeten Pfosten
  z.rect(-11,-8,23,12,H[0]);for(const x of [-6,-1,4]){z.rect(x,-8,1,12,H[2]);z.rect(x+1,-8,1,12,H[1])}z.rect(-10,-8,2,12,G[0]);z.rect(9,-8,2,12,G[3]);
  z.rect(-14,4,29,3,G[3]);z.rect(-13,4,27,1,G[0]);
  z.rect(-14,7,29,10,M[2]);z.rect(-13,7,27,1,M[3]);for(const [x,y] of [[-9,10],[3,9],[-2,11]])z.line(x,y,x+3,y,M[3]);z.rect(-14,15,29,3,M[3]);
  // Sägespuren: hier wurde die Loge aus der Mauer getrennt
  for(let x=-12;x<=12;x+=3)z.line(x,14,x+1,12,M[1]);
  // Purpurpolster, Armriemen, Griff
  z.rect(-8,-5,17,10,D);z.rect(-7,-4,15,8,P[1]);z.rect(-7,-4,15,1,P[3]);z.rect(-7,3,15,1,P[0]);for(const x of [-5,5]){z.pix(x,-2,G[1]);z.pix(x,2,G[1])}
  z.rect(-10,-2,21,4,D);z.rect(-10,-2,21,3,f.leder);z.rect(-10,-2,21,1,'#a5794c');z.rect(-2,-3,5,5,D);z.rect(-1,-3,3,5,G[0]);z.rect(-1,-3,1,5,G[2]);for(const x of [-9,9])z.pix(x,-1,G[2])},
 // zwölf fertige Bilder je Seite, einmal gemalt, danach nur noch eines je Bild aufgelegt
 lebt(ctx,t,p){const i=((Math.floor(t*4.5)%12)+12)%12,b=bild(i,p.hinten?1:0);ctx.imageSmoothingEnabled=false;ctx.drawImage(b,-17.5,-12.5)}
})})();
