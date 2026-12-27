// NW321 Fence Slat Bow (Bogen 0). Vorbild: flacher Notbogen aus einem einzigen Brett, hier eine Zaunlatte: oben noch die Lattenspitze, abblätternde weiße Farbe, ein Rest vom Querriegel mit zwei Nägeln hängt noch dran. Die untere Kerbe für die Darmsaite ist zu tief gesägt, die Latte reißt dort schon ein und ist mit einem Lumpen geflickt.
AT3ARSENALBILD.neu('nw321',{
 satz:'One notch too deep. The fence misses it. So will the target.',
 spitze:17,
 flaechen:[[-1,-20,12,16],[-1,5,18,14]],
 male(z,q){const R='#231a13',W='#8d6d49',V='#b8946a',X='#5c4329',F='#cfcab8',FH='#efeadb',FD='#99937f',G='#d9c48f',GD='#94794a',L='#7c3b32',LH='#a9594a',LD='#4d231f',N='#a9b2b2',O='#8f4a26';
  // Brett: Mittellinie mit Halbbreite, erst der dunkle Rand, dann Farbe und blankes Holz
  const P=[[-5,-23,1],[0,-17,1],[5,-9,1],[8,0,1],[7,9,1],[3,16,1],[-2,21,1],[-5,24,1]];
  const zug=(f)=>{for(let i=1;i<P.length;i++){const [x0,y0,a]=P[i-1],[x1,y1,b]=P[i],l=Math.hypot(x1-x0,y1-y0),nx=(y1-y0)/l,ny=-(x1-x0)/l,n=Math.ceil(l*2);for(let k=0;k<=n;k++){const t=k/n;f(x0+(x1-x0)*t,y0+(y1-y0)*t,a+(b-a)*t,nx,ny)}}};
  // Rest vom Querriegel liegt hinter der Latte, vorn abgebrochen
  z.poly([[0,9],[12,7],[17,9],[14,10],[17,12],[13,14],[0,15]],R);z.poly([[1,10],[12,8],[15,9],[12,10],[14,12],[12,13],[1,14]],W);z.line(2,10,12,8,V);z.line(3,13,12,12,X);z.pix(13,9,V);
  zug((x,y,b)=>z.rect(Math.round(x-b)-1,Math.round(y-b)-1,Math.round(2*b)+3,Math.round(2*b)+3,R));
  zug((x,y,b,nx,ny)=>{for(let u=-b;u<=b;u+=.5){const px=Math.round(x+nx*u),py=Math.round(y+ny*u),ab=((px*7+py*3)%13+13)%13<4||Math.abs(y)<7||y>17;z.pix(px,py,ab?(u>.4?V:u<-.4?X:W):u>.4?FH:u<-.4?FD:F)}});
  // Lattenspitze: breiter als der Rest, oben spitz zugesägt wie am Zaun
  z.poly([[-10,-28],[-5,-27],[0,-22],[0,-18],[-5,-17],[-9,-21]],R);z.poly([[-9,-27],[-5,-26],[-1,-22],[-1,-19],[-4,-18],[-8,-22]],F);z.line(-8,-26,-5,-26,FH);z.line(-4,-25,-1,-22,FH);z.line(-8,-23,-5,-19,FD);z.pix(-5,-23,W);z.pix(-4,-22,W);z.pix(-5,-22,V);
  // Astloch
  z.pix(3,-12,R);z.pix(6,-6,X);
  // zwei Nägel im Riegel, Rostfahnen
  for(const[x,y]of[[5,10],[4,13]]){z.pix(x,y,N);z.pix(x,y+1,O)}
  // die zu tiefe Kerbe: Sägeschnitt durch die halbe Latte, Riss läuft weiter, Splitter steht ab
  z.poly([[-7,20],[-2,20],[1,21],[-2,22],[-6,22]],R);z.line(0,21,3,17,R);z.line(2,21,5,20,R);z.pix(3,20,V);z.pix(4,20,V);
  // Lumpen als Schiene um den Riss
  z.poly([[0,15],[5,18],[3,21],[-2,18]],R);z.poly([[1,16],[4,18],[2,20],[-1,18]],L);z.line(1,16,4,18,LH);z.line(0,19,2,20,LD);z.line(5,20,8,22,R);z.line(5,19,7,21,LH);
  // Griff: Schnur, schief gewickelt
  z.rect(4,-5,9,11,R);z.rect(5,-4,7,9,GD);for(let y=-4;y<5;y+=2)z.line(5,y+1,11,y,G);z.line(5,4,11,4,X);
  // Darmsaite: dicker Knoten an beiden Enden
  z.rect(-6,-24,5,4,R);z.rect(-5,-23,3,2,G);z.pix(-3,-22,GD);z.rect(-6,20,4,4,R);z.rect(-5,21,2,2,G);z.line(-6,24,-8,27,GD)}
});
