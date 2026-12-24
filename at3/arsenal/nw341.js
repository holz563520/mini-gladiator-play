// NW341 Plank and Spring (Armbrust 0). Vorbild: Bastelarmbrust aus Resten: ungehobeltes Brett, hinten abgesplittert, darauf mit Strick gebunden eine Blattfeder vom Wagen: drei Lagen Stahl, jede kürzer als die nächste, das Hauptblatt endet in gerollten Augen, dort sitzt die Sehne; Abzug ist ein krummer Nagel. (Blattfedern am Wagen sind jünger als Rom, darum als Bastelei gemeint, nicht als Fund.)
AT3ARSENALBILD.neu('nw341',{
 satz:'Somewhere, a cart is limping.',
 spitze:31,
 flaechen:[[22,-5,9,11]],
 male(z,q){const R='#241a13',W='#a58058',V='#c9a679',H='#e4c89c',X='#735436',D='#54391f',S='#5a5f62',L='#8d9496',G='#c8cfce',O='#9a4f28',P='#c4753d',N='#d6c190',U='#94794a';
  const rund=(p,w,c)=>{for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[e,f]=p[i],n=Math.ceil(Math.hypot(e-a,f-b)*2),h=w>>1;for(let k=0;k<=n;k++)z.rect(Math.round(a+(e-a)*k/n)-h,Math.round(b+(f-b)*k/n)-h,w,w,c)}};
  // Blattfeder: drei Lagen als Treppe, die kürzeste vorn
  for(const s of [-1,1]){const p=[[18,0],[18,s*7],[16,s*13],[13,s*18],[10,s*21]];
   const l2=[[22,0],[22,s*7],[21,s*13]],l3=[[26,0],[26,s*8]];
   rund(l3,4,R);rund(l2,4,R);rund(p,4,R);
   rund(l3,2,S);rund(l2,2,S);rund(p,2,S);
   for(const [l,c] of [[l3,L],[l2,L],[p,L]])for(let i=1;i<l.length;i++)z.line(l[i-1][0],l[i-1][1],l[i][0],l[i][1],c);
   z.line(18,s*7,16,s*13,G);z.pix(26,s*8,G);z.pix(21,s*13,G);
   // Fuge zwischen den Lagen und Rost
   z.line(20,s*6,20,s*9,R);z.line(24,s*5,24,s*9,R);z.pix(18,s*11,O);z.pix(17,s*12,P);z.pix(26,s*6,O);z.pix(14,s*17,O);z.pix(22,s*9,P);
   // gerolltes Auge am Ende
   z.rect(7,s*22-2,6,5,R);z.rect(8,s*22-1,4,3,L);z.line(8,s*22-1,11,s*22-1,G);z.rect(9,s*22,2,1,R);z.pix(8,s*22+1,O)}
  // Brett: krumm gesägt, hinten abgesplittert
  z.poly([[-22,-5],[-17,-4],[-19,-3],[-14,-5],[4,-5],[5,-4],[31,-4],[31,4],[12,4],[11,5],[-13,5],[-17,6],[-15,3],[-23,3],[-18,1],[-24,-1],[-18,-2]],R);
  z.poly([[-17,-3],[-13,-4],[4,-4],[5,-3],[30,-3],[30,3],[11,3],[10,4],[-13,4],[-14,2],[-17,2],[-16,0]],W);
  z.line(-21,-1,-15,-1,V);z.line(-20,2,-14,2,X);z.line(-20,-4,-17,-4,V);
  z.line(-13,-4,4,-4,H);z.line(5,-3,29,-3,H);z.line(-13,4,10,4,X);z.line(11,3,29,3,X);z.line(29,-2,29,2,V);
  // Maserung, Astloch, Riss
  z.line(-12,-2,-3,-2,V);z.line(-14,1,-7,1,X);z.line(6,2,14,2,X);z.line(-1,3,6,3,X);z.rect(-5,1,3,2,D);z.pix(-4,1,X);z.line(24,1,29,1,D);
  // Pfeilrinne, mit dem Messer gekratzt
  z.line(-1,0,28,0,D);z.line(1,-1,27,-1,V);z.pix(8,0,X);z.pix(15,0,X);
  // Strick über Kreuz: hält die Feder auf dem Brett
  for(const [a,b] of [[16,21],[21,16]])for(const o of [0,1]){z.line(a+o,-5,b+o,5,o?U:N)}
  z.rect(15,-6,8,2,R);z.rect(15,5,8,2,R);z.line(16,-5,21,-5,N);z.line(16,5,21,5,U);z.line(22,6,24,9,R);z.line(21,6,23,9,U);
  // zwei Nägel als Halt für die Sehne, krummer Nagel als Abzug
  for(const y of [-3,2]){z.rect(-7,y-1,3,3,R);z.pix(-6,y,G)}
  z.line(-9,5,-9,8,R);z.line(-7,5,-7,8,R);z.line(-9,9,-12,10,R);z.line(-8,4,-8,8,L);z.line(-8,8,-11,9,L);z.pix(-8,5,O)}
});
