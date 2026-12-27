// NW271 Jarid (Wurfspieß 3). Vorbild: osmanischer Reiterspieß des 17. Jh., 80 bis 90 cm kurz, zu dritt im Köcher am Sattel: schlanke vierkantige Stahlspitze auf rundem Sockel, Schaft mit Samt und Silberhülsen, hinten ein flaches, blattförmiges Endstück als Griff zum Herausziehen, hier noch mit dem abgerissenen Köcherband.
AT3ARSENALBILD.neu('nw271',{
 satz:'Sold in sets of three. The third is for the witness.',
 spitze:38,
 flaechen:[[21,-3,17,7]],
 male(z,q){const R='#1c1a1d',M='#8f9ca2',L='#b9c5c9',H='#f3f8f8',D='#4d5a62',S='#a9b0b2',s='#666f75',G='#e6b94e',g='#9a7029',U='#fff0b6',V='#8e2434',v='#bb4450',x0='#571522',T='#2f8f86',t='#1d5c5a',u='#6fc4b4';
  // Köcherband: am Hals des Endstücks verknotet, zwei Enden flattern nach hinten unten, das längere mit Quaste
  const band=(P,b)=>{for(let i=1;i<P.length;i++)for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1],[0,2],[1,1],[-1,1]])z.line(P[i-1][0]+dx,P[i-1][1]+dy,P[i][0]+dx,P[i][1]+dy,R);
   for(let i=1;i<P.length;i++){z.line(P[i-1][0],P[i-1][1]+1,P[i][0],P[i][1]+1,t);z.line(P[i-1][0],P[i-1][1],P[i][0],P[i][1],b)}};
  band([[-9,2],[-7,6],[-10,9],[-9,12]],T);band([[-10,2],[-13,5],[-13,9],[-16,11]],u);
  z.poly([[-18,9],[-14,9],[-15,13],[-17,17],[-21,16],[-20,11]],R);z.line(-17,10,-16,11,G);z.line(-17,12,-19,15,V);z.line(-16,12,-17,15,V);z.line(-18,12,-19,14,v);
  // Endstück: flaches Blatt mit durchbrochenem Rand, vergoldet, innen Silber mit Ranke
  const E=[0,1,2,3,3,3,2,2,1,1];E.forEach((o,i)=>z.rect(-22+i,-o-1,1,2*o+3,R));z.rect(-23,-1,1,3,R);
  E.forEach((o,i)=>{for(let y=-o;y<=o;y++)z.pix(-22+i,y,Math.abs(y)===o?(y<0?G:g):y<0?H:y?s:S)});z.pix(-22,0,U);z.pix(-19,0,R);z.pix(-18,-1,s);z.pix(-17,1,H);z.pix(-16,0,s);
  // Schaft: Samt zwischen Silberhülsen, an der Faust kreuzweise mit Goldfaden umwickelt
  z.rect(-13,-2,33,5,R);z.rect(-12,-1,31,3,V);z.line(-12,-1,18,-1,v);z.line(-12,1,18,1,x0);
  for(let x=-7;x<7;x+=4){z.pix(x,-1,G);z.pix(x+1,0,g);z.pix(x+2,1,G);z.pix(x+3,0,G)}
  // Silberhülsen: glatt, nur die Endringe stehen vor
  for(const [x,b] of [[-13,5],[8,10]]){z.rect(x-1,-2,b+2,5,R);z.rect(x,-1,b,3,S);z.line(x,-1,x+b-1,-1,H);z.line(x,1,x+b-1,1,s);for(let i=2;i<b-1;i+=3){z.pix(x+i,0,g);z.pix(x+i+1,-1,G);z.pix(x+i+1,1,G)}for(const e of [x,x+b-1]){z.line(e,-2,e,2,S);z.pix(e,-2,H);z.pix(e,2,s)}}
  // Knoten des Bands
  z.rect(-11,-3,4,7,R);z.rect(-10,-2,2,5,T);z.pix(-10,-2,u);z.pix(-9,2,t);
  // runder Sockel, dann die vierkantige Spitze: Grat in der Mitte, oben hell, unten dunkel
  z.rect(19,-3,4,7,R);z.rect(19,-2,3,5,G);z.line(19,-2,21,-2,U);z.line(19,2,21,2,g);
  const B=[1,1,2,2,2,2,2,2,1,1,1,1,0,0,0,0];
  B.forEach((o,i)=>{if(i<15)z.rect(22+i,-o-1,1,2*o+3,R)});
  B.forEach((o,i)=>{for(let y=-o;y<=o;y++)z.pix(22+i,y,y<0?(y===-o?H:L):y===0?(i<11?D:H):y===o?M:D)});
  for(let x=24;x<31;x++)z.pix(x,-1,L)}
});
