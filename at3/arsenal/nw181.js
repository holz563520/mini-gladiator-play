// NW181 Sharpened Broom (Speer 0). Vorbild: gebundener Reisigbesen mit Haselstiel: Birkenreiser rund um den Stiel, mit zwei Weidenruten festgeschnürt; vorn mit dem Messer angespitzt, das helle Holz und die Schnitzkerben sind noch frisch.
// Regel 9: Die Borsten sind 17 breit, weil man den Besen nur an ihnen erkennt; der Stiel bleibt dafür dünn.
AT3ARSENALBILD.neu('nw181',{
 satz:'Swept the arena for years. Now it makes the mess.',
 spitze:49,
 flaechen:[[34,-2,15,5]],
 male(z,q){const R='#281d14',W='#8f6a40',V='#bb9159',S='#66482a',N='#e6cb92',NH='#fbeec6',ND='#b08b55',B='#a27a38',BH='#d2a856',BD='#6a4a22',Y='#c9b071',YD='#86703c';
  // Reiser: jede Rute einzeln, ungleich lang, nach hinten gespreizt
  const E=[[-17,-8],[-19,-6],[-18,-5],[-20,-3],[-19,-1],[-21,1],[-20,3],[-22,5],[-20,6],[-21,8]];
  z.poly([[-6,-3],[-9,-4],[-13,-6],[-16,-8],[-19,9],[-14,7],[-9,5],[-6,4]],R);
  for(const [x,y] of E){z.line(-8,y*.35-1,x,y-1,R);z.line(-8,y*.35+1,x,y+1,R)}
  E.forEach(([x,y],i)=>{z.line(-8,y*.35,x,y,[B,BH,BD][i%3])});
  z.line(-11,-2,-17,-4,BH);z.line(-11,0,-18,0,B);z.line(-12,2,-18,4,BD);z.line(-13,1,-19,2,BH);z.line(-12,-1,-17,-2,BD);
  // Haselstiel: dünn, zwei Astnarben
  z.rect(-6,-2,44,4,R);z.rect(-6,-1,44,2,W);z.line(-6,-1,36,-1,V);for(const x of [-2,11,19,30])z.line(x,0,x+3,0,S);
  for(const [x,y] of [[14,-3],[26,2]])z.rect(x,y,3,1,R);z.pix(15,-2,V);z.pix(27,1,S);
  // zwei Bindungen aus Weidenrute
  z.rect(-13,-5,2,11,YD);z.line(-12,-5,-12,4,Y);z.rect(-9,-4,3,9,R);z.rect(-8,-3,2,7,Y);z.line(-7,-2,-7,3,YD);z.pix(-6,3,Y);z.pix(-5,4,YD);
  // angespitztes Ende: frisches Holz, Kerben vom Messer
  z.poly([[34,-2],[39,-2],[45,-1],[49,0],[49,1],[45,2],[39,3],[34,3]],R);
  z.poly([[35,-1],[39,-1],[45,0],[49,0],[49,1],[44,1],[39,2],[35,2]],N);z.line(35,-1,40,-1,NH);z.line(41,0,48,0,NH);z.line(36,1,40,1,ND);z.pix(38,0,ND);z.pix(42,1,ND);z.pix(35,0,W);z.pix(34,-1,W);z.pix(34,1,S)}
});
