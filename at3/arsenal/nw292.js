// NW292 Tiger Star (Wurfaxt 3+). Vorbild: frei nach chinesischen Wurfwaffen (Biao mit rotem Seidentuch am Ende, das den Flug beruhigt); einen so großen Wurfstern belegen die Quellen nicht, er ist die Übertreibung aus dem Katalog. Vier Zacken wie Tigerkrallen, alle in dieselbe Richtung gebogen, geätzte Streifen, in der Mitte ein Tigerkopf aus Messing.
AT3ARSENALBILD.neu('nw292',{
 satz:'Four claws, no tail. The tiger was consulted once.',
 spitze:32,
 flaechen:[[4,-20,28,41]],
 male(z,q){const R='#1a1d21',M='#98a6ae',L='#c9d5d9',H='#f5fbfa',D='#55636b',S='#2c343a',B='#c4872f',G='#f5cf76',T='#74481a',C='#b52f28',CH='#e2634c',CD='#6f1a1b',Y='#59d08a';
  // Drehung um die Nabe (13|0): k Vierteldrehungen
  const X=13,dreh=(u,v,k)=>{for(;k--;)[u,v]=[-v,u];return[X+u,v]},P=(A,k,f)=>z.poly(A.map(([u,v])=>dreh(u,v,k)),f),l=(a,b,c,d,k,f)=>{const s=dreh(a,b,k),e=dreh(c,d,k);z.line(s[0],s[1],e[0],e[1],f)};
  // Seidentuch flattert hinter der Zacke, die in der Hand liegt
  z.poly([[-3,-1],[-8,-3],[-12,-1],[-17,-3],[-16,0],[-18,3],[-13,4],[-9,2],[-3,3]],R);z.poly([[-3,0],[-8,-2],[-12,0],[-16,-2],[-15,0],[-16,2],[-13,3],[-9,1],[-3,2]],C);z.line(-4,0,-8,-1,CH);z.line(-12,0,-15,-1,CH);z.line(-9,1,-13,2,CD);
  // vier Krallen: außen gewölbt und geschliffen, innen hohl; Reihenfolge so, dass jede unter der nächsten beginnt
  for(const k of[2,3,1,0]){
   P([[0,-6],[6,-8],[11,-7],[16,-3],[19,0],[19,1],[13,-1],[9,1],[7,5],[0,5]],k,R);
   P([[1,-5],[6,-7],[11,-6],[15,-3],[18,0],[12,-2],[8,0],[6,4],[1,4]],k,M);
   // Schliff an der Wölbung, Schatten in der Höhlung
   l(5,-7,10,-6,k,H);l(11,-6,15,-3,k,H);l(16,-2,18,0,k,H);l(6,-5,10,-5,k,L);l(12,-3,8,-1,k,D);l(7,0,6,3,k,D);
   // Tigerstreifen, in den Stahl geätzt
   l(7,-6,8,-3,k,S);l(10,-5,11,-3,k,S);l(4,-6,5,-2,k,S)}
  // die Zacke in der Faust: rotes Tuch darumgewickelt
  z.poly([[-5,-1],[-2,-2],[4,-2],[4,4],[-2,3],[-5,2]],R);z.poly([[-4,0],[-2,-1],[3,-1],[3,3],[-2,2],[-4,1]],C);for(let x=-3;x<3;x+=2)z.line(x,2,x+1,-1,x%4?CH:CD);
  // Tigerkopf: Ohren, Stirnstreifen, grüne Augen, Fänge
  z.poly([[8,-7],[11,-7],[12,-6],[15,-6],[16,-7],[19,-7],[19,2],[17,6],[15,7],[12,7],[10,6],[8,2]],R);
  z.rect(9,-6,2,2,B);z.rect(16,-6,2,2,B);z.poly([[9,-5],[18,-5],[18,2],[16,5],[15,6],[12,6],[11,5],[9,2]],B);
  z.line(9,-6,10,-6,G);z.line(16,-6,17,-6,G);z.line(10,-5,16,-5,G);z.line(9,-3,9,1,G);
  z.rect(13,-5,1,3,T);z.pix(11,-4,T);z.pix(15,-4,T);z.pix(9,0,T);z.pix(17,0,T);z.pix(17,-2,T);
  z.rect(10,-2,3,2,R);z.rect(14,-2,3,2,R);z.pix(11,-1,Y);z.pix(15,-1,Y);z.pix(13,0,G);z.rect(12,1,3,1,T);z.rect(11,3,5,2,R);z.pix(11,3,H);z.pix(15,3,H);z.pix(13,4,C);z.pix(12,2,G);z.pix(14,2,G)}
});
