// NS086 Egyptian Arch (Turmschild 2). Vorbild: ägyptischer Kampfschild des Neuen Reichs (Reliefs, Schilde aus dem Grab des Tutanchamun, Modellschild aus Assiut): oben rund wie ein Torbogen, nach unten schmaler, unten gerade, Rinderfell auf Holz, Rand mit rot gefärbter Rohhaut verstärkt, Metallscheibe im oberen Drittel.
AT3ARSENALBILD.neu('ns086',{
 satz:'Guaranteed for the afterlife. Not a day before.',
 umriss:(x,y)=>{const a=Math.abs(x);return y>=-9&&y<=19&&a<=13.6-(y+9)*.215||y<-9&&y>=-22&&a<=13.6*Math.sqrt(Math.max(0,1-Math.pow((y+9)/13.6,2)))},
 vorn(z,q){const f=z.farben,W='#efe4cb',w='#d3c09b',s='#a8906c',B='#33272a',b='#1d1517',h='#5d4a49',R='#a8402c',r='#6f2519',H='#d9694a',N='#f8efd8',G='#cf9a45',g='#7d5522',L='#ffe3a0',D='#2a1a12';
  const rand=y=>Math.floor(y>=-9?13.6-(y+9)*.215:13.6*Math.sqrt(Math.max(0,1-Math.pow((y+9)/13.6,2))));
  z.rect(-14,-23,29,44,W);
  for(let y=-22;y<=19;y++){const k=rand(y);z.rect(k-6,y,3,1,w);z.rect(k-3,y,3,1,s)}
  // schwarzbuntes Fell: wenige große Flecken
  const F=[[[-13,-8],[-9,-14],[-6,-11],[-5,-5],[-7,0],[-12,1]],[[4,-1],[8,-4],[12,-2],[12,6],[8,9],[5,6],[2,4]],[[-6,6],[-2,4],[1,8],[0,13],[-4,16],[-9,14],[-9,9]],[[4,13],[7,12],[9,15],[8,20],[3,20]]];
  for(const P of F){z.poly(P.map(([x,y])=>[x+1,y+1]),b);z.poly(P,B)}
  for(const [x,y] of [[-9,-10],[-8,-6],[-10,-3],[6,0],[9,3],[6,4],[-5,8],[-3,11],[-6,12],[5,15]]){z.line(x,y,x,y+1,h)}
  for(const [x,y] of [[-3,1],[-2,2],[1,5],[-4,-1],[2,11],[-7,3],[2,-3],[10,10]])z.pix(x,y,B);
  for(const [x,y] of [[-2,-3],[0,2],[2,8],[-7,17],[1,16],[-3,-8],[4,-6]]){z.pix(x,y,N);z.pix(x,y+1,N)}
  // Rohhautrand, rot gefärbt, mit hellen Riemenstichen
  for(let y=-22;y<=19;y++){const k=rand(y),v=y>-22?rand(y-1):-1,i=Math.min(k-1,y<-9?v:k-1);for(const c of [-1,1])for(let x=Math.max(0,Math.min(k-2,i-1));x<=k;x++)z.pix(c*x,y,c<0?(x===k?H:R):(x===k?r:R));if((y+30)%4===0){z.pix(-k+1,y,N);z.pix(k-1,y,w)}}
  for(let x=-8;x<=8;x++){z.pix(x,17,D);z.pix(x,18,x%4?R:N);z.pix(x,19,r)}
  // Bronzescheibe im Bogen, gewölbt, mit Nietenkranz
  z.kreis(0,-11,6,D);z.kreis(0,-11,5,g);z.kreis(0,-11,4,G);z.kreis(0,-11,2,g);z.rect(-1,-12,3,3,G);z.rect(-1,-12,2,2,L);
  z.line(-3,-13,-2,-14,L);z.line(-4,-11,-4,-12,L);z.pix(-1,-15,L);z.pix(3,-9,g);z.pix(2,-8,g);
  for(const [x,y] of [[-4,-14],[4,-14],[-4,-8],[4,-8]])z.pix(x,y,'#fff3c8')},
 hinten(z,q){const f=z.farben,W='#b98f5c',V='#d6b27e',X='#8f6a3f',D='#3f2817',H='#7c5230',h='#a9784a',R='#8c3626';
  const rand=y=>Math.floor(y>=-9?13.6-(y+9)*.215:13.6*Math.sqrt(Math.max(0,1-Math.pow((y+9)/13.6,2))));
  z.rect(-14,-23,29,44,W);
  // Bretter des Kerns
  for(const x of [-9,-4,5,10])z.line(x,-22,x,20,X);for(const x of [-8,-3,6])z.line(x,-20,x,18,V);
  for(const [x,y] of [[-6,-8],[2,10],[8,3],[-11,2],[1,-15]])z.line(x,y,x,y+4,X);
  // umgeschlagene Rohhaut mit Stichen
  for(let y=-22;y<=19;y++){const k=rand(y),v=y>-22?rand(y-1):-1,i=y<-9?Math.min(k-2,v-1):k-2;for(const c of [-1,1])for(let x=Math.max(0,i);x<=k;x++)z.pix(c*x,y,y%3||x>k-1?R:V)}
  for(let x=-8;x<=8;x++){z.pix(x,18,R);z.pix(x,19,R);if(x%3===0)z.pix(x,18,V)}
  // Nietenden der Scheibe
  for(const [x,y] of [[-4,-14],[4,-14],[-4,-8],[4,-8]]){z.rect(x-1,y,3,2,D);z.pix(x,y,'#d9a95a')}
  // zwei Querleisten, dazwischen der senkrechte Griff
  for(const y of [-5,7]){z.rect(-10,y,21,3,H);z.line(-10,y,10,y,h);z.line(-10,y+3,10,y+3,D);z.pix(-8,y+1,V);z.pix(8,y+1,V)}
  z.rect(-2,-5,5,15,D);z.rect(-1,-5,3,14,f.leder);for(let y=-3;y<8;y+=2)z.line(-1,y,1,y,D);
  // Tragriemen
  z.line(-9,-4,-5,8,D);z.line(-8,-4,-4,8,f.leder)}
});
