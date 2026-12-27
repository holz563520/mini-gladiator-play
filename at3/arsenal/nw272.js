// NW272 Throwing Harpoon (Wurfspieß 3+). Vorbild: Wurfharpunen aus Westafrika (Horniman 1978.65, Penn Museum 37-22-190A, Pitt Rivers 1953.8.14): eiserne Hülsenspitze mit Widerhaken steckt nur lose auf dem Holzschaft und hängt an einer gedrehten Pflanzenfaserschnur, damit die Beute nicht entkommt; am Schnurende ein kleiner Schwimmer aus Holz.
AT3ARSENALBILD.neu('nw272',{
 satz:'For big fish. Some of them wear sandals.',
 spitze:48,
 flaechen:[[29,-7,19,15]],
 male(z,q){const R='#1d1917',W='#8d6238',V='#bd8d55',X='#5f3f23',M='#8d9a9f',L='#bfcbce',H='#f2f8f7',D='#4f5b62',S='#cdb57f',s='#8a7145',O='#a34a2b';
  // Schaft: grobes Holz mit Astknoten, hinten rund abgegriffen
  z.rect(-21,-1,3,3,R);z.rect(-19,-2,48,5,R);z.rect(-20,0,1,1,W);z.rect(-18,-1,46,3,W);z.line(-18,-1,27,-1,V);z.line(-18,1,27,1,X);
  for(const x of [-13,-12,16,17])z.pix(x,0,X);z.pix(-11,-1,W);z.pix(18,-1,W);z.line(20,0,25,0,X);
  // Griff mit Schnur umwickelt
  z.rect(-7,-2,14,5,R);z.rect(-6,-1,12,3,S);for(let x=-6;x<6;x+=2)z.line(x,1,x+1,-1,s);
  // Schnurbund vor der Faust, von hier hängt die lose Schnur
  z.rect(9,-3,5,7,R);z.rect(10,-2,3,5,S);z.line(11,-2,11,2,s);
  // Hülse der Spitze: steckt über dem Schaft, hinten ein Spalt, um den Hals die Schnur
  z.rect(26,-3,7,7,R);z.rect(27,-2,5,5,M);z.line(27,-2,31,-2,H);z.line(27,2,31,2,D);z.line(27,0,28,0,R);z.rect(32,-2,3,5,R);z.rect(32,-1,2,3,S);z.pix(33,0,s);
  // Eisenhals
  z.rect(34,-1,6,3,R);z.line(34,0,40,0,M);
  // Widerhaken: hinten einer unten, davor einer oben, beide weit abgespreizt nach hinten
  z.poly([[42,1],[37,2],[31,7],[33,7],[36,7],[41,4],[44,2]],R);z.line(40,2,37,3,M);z.line(37,4,34,6,L);z.line(40,3,36,5,H);z.pix(33,6,H);
  z.poly([[46,0],[42,-1],[36,-6],[38,-7],[41,-6],[45,-3],[47,-1]],R);z.line(44,-1,42,-2,M);z.line(42,-3,38,-6,L);z.line(44,-2,40,-5,H);
  // Spitze
  z.poly([[38,-1],[41,-3],[43,-2],[48,0],[48,1],[43,3],[41,3],[38,2]],R);z.line(39,0,47,0,H);z.line(40,-1,44,-1,L);z.line(40,1,44,1,D);z.pix(41,0,M);z.pix(42,0,M);
  // alter Rost am Hals
  z.pix(36,0,O);z.pix(29,1,O)},
 // Schnur: hängt lose zwischen Hülse und Bund durch und pendelt, am kurzen Ende baumelt der Schwimmer. Ganze Bildpunkte, wenige Striche: nur jedes zweite Glied ist hell, das sieht gedreht aus
 lebt(c,t,p){const a=(p.angle||0)+Math.sin(t*2.7)*.2,gx=Math.sin(a),gy=Math.cos(a),P=[],h=Math.abs(gy)>Math.abs(gx);
  for(let i=1;i<9;i++){const s=i/9,k=34*s*(1-s);P.push(Math.round(33-22*s+gx*k),Math.round(1+gy*k))}
  const x=Math.round(11+gx*5),y=Math.round(gy*5),u=Math.round(11+gx*11),v=Math.round(gy*11);P.push(x,y);
  c.fillStyle='#1d1917';for(let i=0;i<P.length;i+=2)c.fillRect(P[i]-1,P[i+1]-1,4,4);if(h)c.fillRect(u-2,v-4,5,9);else c.fillRect(u-4,v-2,9,5);
  c.fillStyle='#d6be88';for(let i=0;i<P.length;i+=2)c.fillRect(P[i],P[i+1],2,2);
  c.fillStyle='#b05a35';if(h)c.fillRect(u-1,v-3,3,7);else c.fillRect(u-3,v-1,7,3)}
});
