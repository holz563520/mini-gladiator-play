// NW207 Bident (Dreizack 2). Vorbild: der Zweizack, im alten Ägypten Fischspeer der Vornehmen, in Griechenland aus Bronze gefunden, später dem Herrn der Unterwelt in die Hand gemalt: zwei weit gespreizte Zinken mit Lanzenblättern, dazwischen nichts. Der offene Eisenring an der Gabelung hält beide zusammen.
AT3ARSENALBILD.neu('nw207',{
 satz:'Two holes for the price of one funeral.',
 spitze:52,
 flaechen:[[36,-15,16,31]],
 male(z,q){const R='#17191d',M='#7f8b93',H='#eef4f4',L='#b3c0c5',D='#4b565e',W='#5a4636',V='#8a6d52',X='#3a2c22',S='#5d3f70',T='#8f69a3',Q='#3b2549',G='#c08f45',K='#ecc77c',F='#7d4227';
  // Schaft: dunkles Kirschholz, hinten ein eiserner Dorn als Fuß
  z.poly([[-16,0],[-12,-2],[-12,3],[-16,1]],R);z.rect(-15,0,4,1,L);
  z.rect(-12,-2,37,5,R);z.rect(-11,-1,35,3,W);z.line(-11,-1,23,-1,V);z.line(-11,1,23,1,X);z.pix(12,0,X);z.pix(13,0,X);z.pix(17,0,V);
  // Griff: violettes Leinen, zwei Messingbänder
  z.rect(-9,-2,17,5,R);z.rect(-8,-1,15,3,S);z.line(-8,-1,6,-1,T);z.line(-8,1,6,1,Q);for(let x=-6;x<6;x+=3){z.pix(x,0,Q);z.pix(x+1,-1,S)}
  for(const x of [-10,8]){z.rect(x,-2,2,5,R);z.rect(x,-1,1,3,G);z.pix(x,-1,K)}
  // Zinken: aus dem Ring schräg hinaus, vorn je ein langes, schmales Lanzenblatt mit Mittelgrat
  for(const s of [-1,1]){const l=(a,b,c,d,f)=>z.line(a,s*b,c,s*d,f);
   for(const o of [-2,-1,0,1,2])l(30,2+o,35,10+o,R);z.rect(35,s*11-2,4,5,R);
   for(const o of [-1,0,1])l(30,2+o,35,10+o,M);l(30,3,35,11,s<0?L:D);l(30,1,35,9,s<0?D:L);z.rect(35,s*11-1,4,3,M);z.rect(35,s*11-1,4,1,H);z.rect(35,s*11+1,4,1,D);
   for(let x=38;x<52;x++){const h=x<40?1:x<44?2:x<48?1:0;if(x<51)z.rect(x,s*11-h-1,1,2*h+3,R)}
   for(let x=39;x<51;x++){const h=x<40?1:x<44?2:x<48?1:0;if(h){z.rect(x,s*11-h,1,h,L);z.rect(x,s*11+1,1,h,M);z.pix(x,s*11-h,H)}z.pix(x,s*11,x<48?D:H)}
   z.pix(51,s*11,H);z.pix(36,s*11,F)}
  // Tülle mit Messingband, davor der offene Eisenring
  z.rect(18,-3,7,7,R);z.rect(19,-2,6,5,M);z.line(19,-2,24,-2,H);z.line(19,2,24,2,D);z.rect(20,-2,2,5,G);z.rect(20,-2,2,1,K);
  for(let y=-5;y<=5;y++)for(let x=23;x<=33;x++){const r=Math.hypot(x-28,y),l=(-(x-28)-y)/(r||1);if(r>5.3||r<1.2)continue;z.pix(x,y,r>4.4||r<2.1?R:l>.6?H:l>-.3?L:l>-1?M:D)}
  z.loch(27,-1,3,3)}
});
