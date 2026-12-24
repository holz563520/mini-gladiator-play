// NS047 Clipeus (Rundschild 2). Vorbild: runder Schild der römischen Hilfstruppen und Reiter (Reliefs, Beschläge aus Vindonissa und Nijmegen): Bretter, mit rotem Leder bespannt, Messingrand, runder Buckel, Blitzbündel als Zeichen. Das Blitzbündel ist hier aus Messing aufgenietet, seine Spitzen ragen oben und unten über den Rand.
AT3ARSENALBILD.neu('ns047',{
 satz:'Lightning, front and centre. It has struck twice, both times him.',
 umriss:(x,y)=>{const a=Math.abs(x),b=Math.abs(y);return x*x+y*y<=150||b>10&&b<=20&&a<=(21.5-b)*.38},
 vorn(z,q){const f=z.farben,F='#96352b',h='#bb5440',d='#6b221d',K='#421411',G='#d6a545',L='#ffe39a',g='#8c6126',D='#2b1a10';
  z.rect(-15,-23,31,47,G);
  for(let y=-12;y<=12;y++)for(let x=-12;x<=12;x++){const r=x*x+y*y,l=x+y;if(r>150)continue;
   // Messingrand, oben links Licht; darin ein Ring in der Farbe des Hauses
   z.pix(x,y,r>112?(l<-7?L:l>8?g:G):r>88?f.stoff:r>76?d:l<-6?h:l>8?d:F)}
  for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;z.pix(Math.round(Math.cos(a)*11),Math.round(Math.sin(a)*11),i>3?'#fff6d0':'#6e4a1c')}
  // Blitzbündel: Mittelstrahl bis über den Rand, daneben je ein gezackter Strahl
  for(const s of [-1,1]){
   for(const c of [-1,1]){const Z=[[4,3],[5,4],[6,5],[4,6],[5,6],[5,7],[6,8],[7,8]];for(const[x,y]of Z){z.pix(c*x+1,s*y+1,K)}for(const[x,y]of Z)z.pix(c*x,s*y,y>7?'#fff6d0':L)}
   for(let y=4;y<=20;y++){const w=y<17?1:0;if(y<12){z.pix(-w-1,s*y,K);z.pix(w+1,s*y,K)}z.rect(-w,s*y,2*w+1,1,G);z.pix(-w,s*y,L);if(w)z.pix(w,s*y,g)}
   z.pix(0,s*12,'#fff6d0');
  }
  // Buckel
  z.kreis(0,0,4,D);z.kreis(0,0,3,g);z.kreis(0,0,2,G);z.kreis(-1,-1,1,L);z.pix(-1,-2,'#fffbe6');
  // Hiebe im Leder
  z.line(-8,0,-6,1,K);z.line(7,-2,8,-1,K)},
 hinten(z,q){const f=z.farben,W='#a67c4c',V='#c69c69',X='#785532',D='#432d1b',G='#d6a545',g='#8c6126';
  z.rect(-15,-23,31,47,g);
  for(let y=-21;y<=21;y++)if(Math.abs(y)>12)z.pix(0,y,G)
  for(let y=-12;y<=12;y++)for(let x=-12;x<=12;x++){const r=x*x+y*y;if(r>150)continue;z.pix(x,y,r>122?(x+y<-6?G:g):(x+30)%5===1?D:(x+30)%5===2?V:x+y>10?X:W)}
  for(const [x,a,b] of [[-7,-7,-3],[-2,5,10],[4,-10,-5],[8,3,7]])z.line(x,a,x,b,X);
  // umgeschlagene Nieten des Blitzes
  for(const [x,y] of [[0,-9],[0,9],[-5,-7],[5,-7],[-5,7],[5,7]]){z.pix(x,y,G);z.pix(x+1,y+1,D)}
  // Buckelloch, Griffleiste mit Leder
  z.kreis(0,0,4,D);z.kreis(0,0,3,g);z.pix(-1,-2,G);
  z.rect(-11,-1,23,3,X);z.rect(-11,-1,23,1,V);z.rect(-11,1,23,1,D);z.rect(-3,-2,7,5,'#2f2017');z.rect(-3,-1,7,3,f.leder);for(const x of [-2,0,2])z.line(x,-1,x,1,D);for(const x of [-9,-6,6,9])z.pix(x,0,G)}
});
