// NS063 Republican Oval (Scutum 1). Vorbild: der Schild von Kasr el-Harit im Fayum (Ägypten, etwa 1,28 × 0,64 m), die Form des republikanischen Scutums: oval, aus drei Lagen Birkenstreifen, mit Filz bezogen, über die ganze Höhe eine Holzrippe mit gerstenkornförmigem Buckel. Eisenkanten oben und unten nach Polybios.
AT3ARSENALBILD.neu('ns063',{
 satz:'It went to Egypt with a soldier. Only one was found.',
 umriss:(x,y)=>x*x/98+y*y/353<=1,
 vorn(z,q){const f=z.farben,rot=f.stoff==='#854b3e',F=rot?['#8f4335','#b0604c','#6b2f26','#4c211c']:['#c9b48a','#e2d2ac','#a58f66','#7c6846'],N='#6f3a26',H='#b98650',L='#deb47a',D='#4a2c1a';
  z.rect(-11,-20,23,41,F[0]);
  // gewölbter Filz: Licht links oben, Schatten rechts unten, Naht am Rand
  for(let y=-19;y<=19;y++)for(let x=-10;x<=10;x++){const r=Math.sqrt(x*x/98+y*y/353),l=-x/9-y/34;if(r>.86)z.pix(x,y,l>.35?F[1]:l>-.5?F[2]:F[3]);else if(l>.62)z.pix(x,y,F[1]);else if(l<-.62)z.pix(x,y,F[2]);if(r>.76&&r<=.86&&(y&1))z.pix(x,y,N)}
  // Eisenkanten oben und unten
  for(const s of [-1,1])for(let x=-6;x<=6;x++)for(let y=15;y<=19;y++)if(x*x/98+y*y/353>.83)z.pix(x,s*y,s<0&&x<2?'#cfd9dc':s<0?'#98a5aa':x<0?'#7f8c92':'#56636a');
  // Rippe über die ganze Höhe, in der Mitte das Gerstenkorn
  z.rect(-1,-16,3,33,D);z.rect(-1,-16,2,33,H);z.rect(-1,-16,1,33,L);
  z.poly([[.5,-9],[4.6,-3],[4.6,4],[.5,10],[-3.6,4],[-3.6,-3]],D);z.poly([[0,-8],[3.6,-3],[3.6,3],[0,8],[-3,3],[-3,-3]],H);z.poly([[0,-7],[0,6],[-2,2],[-2,-3]],L);z.line(0,-7,0,7,'#f2d6a2');z.line(2,-2,2,3,'#8d6034');
  for(const y of [-13,13]){z.rect(-2,y,5,1,'#56636a');z.pix(-1,y,'#cfd9dc')}},
 hinten(z,q){z.rect(-11,-20,23,41,'#9a7048');for(let x=-10;x<=10;x+=3)z.line(x,-19,x,19,'#765231');for(let x=-9;x<=10;x+=6)z.line(x,-18,x,18,'#b78a5c');
  for(let y=-19;y<=19;y++)for(let x=-10;x<=10;x++)if(x*x/98+y*y/353>.84)z.pix(x,y,x+y/2<0?'#b9a47c':'#86724e');
  // Querleisten, hohler Buckel, waagerechter Griff
  for(const y of [-11,10]){z.rect(-8,y,17,2,'#b88b59');z.rect(-8,y+2,17,1,'#4f3520')}
  z.poly([[0,-6],[4,-2],[4,3],[0,7],[-3,3],[-3,-2]],'#2b1b11');z.rect(-7,-1,15,3,'#4a2c1a');z.rect(-7,-1,15,2,'#a9743f');z.line(-5,-1,5,-1,'#d3a165')}
});
