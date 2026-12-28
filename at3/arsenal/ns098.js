// NS098 Obelisk (Turmschild 6+). Vorbild: die Obelisken aus rotem Granit, die Rom aus Ägypten holte (der größte kam 357 n. Chr. mit einem eigens gebauten Ruderschiff in den Circus Maximus): schlanker, nach oben enger werdender Schaft, vergoldete Pyramidenspitze, Marmorsockel. Hier nur eine dünne Steinplatte auf Holz. Die Bildzeichen sind erfunden: Schiff, Auge, Peitsche, Münze, Schädel.
(()=>{
 const w=y=>y<-22||y>22?-1:y<-13?Math.round((y+22)*1.05):y<14?9+Math.floor((y+13)/9):y<16?14:y<21?13:14,
 u=(x,y)=>{x=Math.round(x);y=Math.round(y);return Math.abs(x)<=w(y)},
 D='#2a1210',R=['#a94f40','#c8705a','#7c352c','#5a231f'],G=['#e0a532','#f8d873','#fff6c9','#9c6a1b','#6d4710'],M=['#d9d2c0','#f6f1e2','#a79e8b','#6f6758'],
 // Zeichen, 7 breit: G Gold
 Z=[['...G...','..GG...','.GGG...','...G...','GGGGGGG','.GGGGG.'],['.......','.GGGGG.','G..GG.G','.GGGGG.','..G..G.'],['GGG....','...G...','.GGG.G.','G...GG.','.....G.'],['..GGG..','.G...G.','.G.G.G.','.G...G.','..GGG..'],['..GGG..','.GGGGG.','.G.G.G.','.GGGGG.','..G.G..']];
AT3ARSENALBILD.neu('ns098',{
 satz:'Shipped from Egypt at great cost. Mostly in rowers.',
 umriss:u,
 vorn(z,q){const f=z.farben;
  z.rect(-15,-24,31,48,D);
  // Schaft: gekörnter Granit, Fase links hell, rechts dunkel
  for(let y=-13;y<=13;y++){const n=w(y);for(let x=-n;x<=n;x++){const k=((x+31)*37+(y+40)*61+(x+31)*(y+40)*7)%23;
    z.pix(x,y,x<-n+3?(k<3?'#e6a48c':R[1]):x>n-3?(k<4?D:R[2]):k===0||k===7?R[1]:k===3?R[2]:k===11?'#dc9a84':k===15?R[3]:R[0])}
   z.pix(-n+3,y,'#e6a48c');z.pix(n-3,y,R[3])}
  // Goldspitze: linke Fläche hell, rechte dunkel, scharfer Grat, Glanz
  for(let y=-22;y<=-14;y++){const n=w(y);for(let x=-n;x<=n;x++)z.pix(x,y,x<0?(x+y*.5<-14?G[1]:G[0]):x===0?G[2]:x>n*.6?G[4]:G[3])}
  z.line(-4,-15,-2,-18,G[2]);z.line(-3,-15,-1,-18,G[1]);z.rect(-9,-14,19,1,G[1]);z.rect(1,-14,9,1,G[3]);z.rect(-9,-13,19,1,D);
  // Bildfeld: vertiefte Bahn, Zeichen mit Gold ausgelegt
  z.rect(-5,-12,11,25,R[3]);z.rect(-5,-12,1,25,D);z.rect(-5,-12,11,1,D);z.rect(5,-12,1,25,R[1]);
  [[0,-11],[3,-4],[2,2],[4,8]].forEach(([i,y0])=>Z[i].forEach((r,j)=>{for(let x=0;x<7;x++)if(r[x]==='G'){z.pix(x-2,y0+j+1,D);z.pix(x-3,y0+j,j<2||x<3?G[1]:G[0])}}));
  // abgeplatzte Ecke: unter dem Granit ist Holz
  z.poly([[9,-1],[12,-1],[12,10],[9,8],[7,4]],D);z.poly([[10,0],[13,0],[13,9],[10,7],[8,4]],'#c0905a');z.line(10,1,10,6,'#8a5d35');
  // Sprung im Stein
  z.line(-9,4,-7,6,D);z.line(-7,6,-7,9,D);z.pix(-6,10,D);z.line(-8,4,-6,6,'#e6a48c');
  // Marmorsockel mit Farbband des Hauses und Goldwürfeln unter dem Schaft
  z.rect(-14,14,29,9,M[0]);z.rect(-13,14,27,1,M[1]);z.rect(-13,15,27,1,M[2]);z.rect(-12,16,3,5,M[1]);z.rect(10,16,3,5,M[2]);z.rect(-8,16,17,5,M[3]);z.rect(-7,17,15,3,f.stoff);z.rect(-7,17,15,1,'#ffffff30');for(let x=-6;x<=6;x+=3)z.pix(x,18,G[1]);z.rect(-13,21,27,1,M[1]);z.rect(4,21,10,1,M[2]);
  for(const x of [-9,7]){z.rect(x-1,12,5,3,D);z.rect(x,12,3,2,G[0]);z.pix(x,12,G[2]);z.pix(x+2,13,G[3])}},
 hinten(z,q){const f=z.farben,H=['#91683f','#b78a58','#6a482a'];
  z.rect(-15,-24,31,48,H[0]);
  // Bretter hinter der Platte, der Stein ist nur ein schmaler Streifen am Rand
  for(let y=-13;y<=13;y++){const n=w(y);z.pix(-n+1,y,R[1]);z.pix(n-1,y,R[2]);z.pix(-n+2,y,D);z.pix(n-2,y,D)}
  for(const x of [-4,1,5]){z.rect(x,-14,1,28,H[2]);z.rect(x+1,-14,1,28,H[1])}for(const [x,y] of [[-6,-3],[-1,6],[3,-9],[7,3],[-2,-8]])z.line(x,y,x,y+4,H[2]);
  for(let y=-22;y<=-14;y++){const n=w(y);z.rect(-n,y,2*n+1,1,G[3]);z.rect(-n,y,Math.max(1,n),1,G[0])}z.rect(-9,-14,19,1,G[4]);z.rect(-3,-17,2,2,G[4]);
  // Sockel innen hohl, mit Eisen verkeilt
  z.rect(-14,14,29,9,M[2]);z.rect(-13,14,27,1,M[0]);z.rect(-11,16,23,5,'#3b2a1c');z.rect(-11,17,23,3,H[2]);z.rect(-11,17,23,1,H[0]);for(const x of [-8,0,8]){z.rect(x-1,15,3,7,D);z.rect(x-1,15,2,6,'#7f8c91');z.rect(x-1,15,1,6,'#cdd7d8')}
  // zwei Eisenbänder, Armpolster in Purpur, Griff
  for(const y of [-10,8]){z.rect(-8,y-1,17,4,D);z.rect(-8,y,17,2,'#66737a');z.rect(-8,y,17,1,'#b2bfc2');for(const x of [-6,0,6])z.pix(x,y,'#f2f7f6')}
  z.rect(-7,-5,15,9,D);z.rect(-6,-4,13,7,'#5f2a52');z.rect(-6,-4,13,1,'#96528a');z.rect(-8,-2,17,4,D);z.rect(-8,-2,17,3,f.leder);z.rect(-8,-2,17,1,'#a5794c');z.rect(-2,-3,5,5,D);z.rect(-1,-3,3,5,G[0]);z.rect(-1,-3,1,5,G[2])}
})})();
