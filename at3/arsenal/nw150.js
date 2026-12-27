// NW150 Gothic Flange (Streitkolben 3). Vorbild: gotischer Kolben, Deutschland um 1500 (Christie's 5164333, Cleveland 1916.1589): ganz aus Stahl, sieben schmale Blätter, eingezogen wie Kirchenfenster und zu langen Spitzen ausgeschmiedet, das Kleeblatt darin ist in dieser Größe nur ein dunkler Fleck, hohe Kappe; der Stiel ist wie ein Seil gedreht, zwei Scheiben schützen die Hand.
AT3ARSENALBILD.neu('nw150',{
 satz:'It makes seven good points at once.',
 spitze:37,
 flaechen:[[15,-14,20,29]],
 male(z,q){const R='#191d23',M='#85929c',L='#b5c2ca',H='#f4fbfc',D='#55626c',T='#333d47',G='#c4933e',C='#f2d684',S='#7f5822',B='#3b2b2b',E='#6d4f48',K='#211718';
  // Stiel: vierkantiger Stahl, wie ein Seil gedreht, der Rand geht im Takt auf und ab
  z.rect(1,-2,14,5,R);for(let x=1;x<14;x++)for(let y=-1;y<2;y++)z.pix(x,y,[H,L,D,T][(x+y+8)%4]);for(let x=3;x<14;x+=4){z.pix(x,-2,M);z.pix(x+2,2,D)}
  // Griff: schwarzes Leder mit Messingdraht zwischen zwei kleinen Scheiben, hinten ein gedrehter Kegel
  z.rect(-11,-2,11,5,R);z.rect(-10,-1,9,3,B);z.line(-10,-1,-2,-1,E);z.line(-10,1,-2,1,K);for(let x=-10;x<-2;x+=3){z.pix(x,1,S);z.pix(x+1,0,G);z.pix(x+2,-1,C)}
  z.rect(-13,-4,3,9,R);z.rect(-12,-3,1,7,M);z.pix(-12,-3,H);z.pix(-12,-2,L);z.pix(-12,3,D);
  z.rect(-1,-4,3,9,R);z.rect(0,-3,1,7,M);z.pix(0,-3,H);z.pix(0,-2,L);z.pix(0,3,D);
  z.poly([[-13,-3],[-16,-2],[-18,0],[-18,1],[-16,3],[-13,3]],R);z.poly([[-13,-2],[-15,-1],[-17,0],[-15,2],[-13,2]],G);z.line(-16,-1,-14,-2,C);z.line(-15,2,-14,1,S);
  // je Spalte die halbe Höhe: äußere Blätter hohl eingezogen, eine lange Spitze, vorn und hinten ein kleiner Dorn; davor die schrägen mittleren
  const A=[3,5,7,6,5,5,6,6,7,8,10,13,14,11,8,6,6,7,8,8,4],I=[2,2,2,3,3,3,3,3,4,4,5,6,7,5,4,3,3,2,2,3,2],mn=(T,i)=>Math.min(T[i-1]||0,T[i],T[i+1]||0);
  A.forEach((h,i)=>z.rect(14+i,-h,1,2*h+1,R));
  for(let i=1;i<20;i++){const x=14+i,h=mn(A,i)-(i===12?-1:0),v=i<12;if(h<2)continue;
   z.rect(x,-h,1,h,v?L:M);z.rect(x,1,1,h,v?M:D);z.pix(x,-h,v||i===19?H:L);z.pix(x,h,v?L:M);
   const k=I[i];z.pix(x,-k-1,T);z.pix(x,k+1,T);z.rect(x,-k,1,k,v?M:D);z.rect(x,1,1,k,v?D:T);z.pix(x,-k,v?H:L);z.pix(x,k,v?M:D)}
  // die Spitzen blitzen, unter ihnen der dunkle Fleck des Kleeblatts
  for(const s of[1,-1]){z.line(26,11*s,26,13*s,H);z.pix(25,10*s,H);z.pix(25,s*9,R);z.pix(27,s*9,R);z.pix(26,s*10,R);z.pix(26,s*9,T)}
  // vorderstes Blatt: nur die Schneide, mit seiner Spitze genau auf uns zu
  z.rect(16,-1,17,3,R);z.line(17,-1,32,-1,L);z.line(17,0,32,0,H);z.line(17,1,32,1,D);z.rect(24,-1,2,3,'#ffffff');z.pix(23,1,L);z.pix(26,1,M);
  // Ring am Hals, hohe Kappe vorn
  z.rect(13,-3,4,7,R);z.rect(14,-2,2,5,G);z.rect(14,-2,2,1,C);z.rect(14,2,2,1,S);
  z.poly([[32,-3],[34,-3],[36,-1],[36,1],[34,3],[32,3]],R);z.rect(33,-2,2,5,G);z.rect(33,-2,1,2,C);z.rect(33,2,2,1,S);z.rect(35,-1,1,3,G);z.pix(35,-1,C);z.pix(36,0,C)}
});
