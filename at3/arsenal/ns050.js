// NS050 Dipylon (Mittlerer Rundschild 3). Vorbild: der „Dipylon-Schild“ der attischen Vasen um 750 v. Chr., an beiden Seiten tief eingeschnitten. Ob es ihn je gab, ist umstritten; bemalt wie die Vasen.
AT3ARSENALBILD.neu('ns050',{
 satz:'Known only from vases. The vases lost.',
 umriss:(x,y)=>x*x/196+y*y/306<=1&&(Math.abs(x)-15)**2+y*y>81,
 vorn(z,q){const f=z.farben,T='#c98b4e',H='#e6b87a',D='#3a221a';
  z.rect(-16,-20,33,41,T);
  // Licht oben links, Schatten unten rechts, in festen Stufen
  z.poly([[-14,-9],[-9,-17],[0,-20],[6,-19],[-4,-15],[-10,-7]],H);z.poly([[14,9],[9,17],[0,20],[-6,19],[4,16],[11,8]],'#a86c38');
  for(const s of [-1,1]){
   // Zackenband am Rand, darunter Streifen in der Farbe des Hauses, Rautenreihe zur Mitte
   for(let x=-12;x<=12;x++){const u=Math.abs(x),k=Math.round(15-u*u*.05);z.pix(x,s*k,D);if((x+12)%4<2)z.pix(x,s*(k-1),D)}
   z.rect(-13,s>0?9:-12,27,4,D);z.rect(-13,s>0?10:-11,27,2,f.stoff);
   for(let x=-9;x<=9;x+=6){z.rect(x-1,s*6,3,1,D);z.pix(x,s*6-1,D);z.pix(x,s*6+1,D)}}
  // Mittelsteg mit Buckel
  z.rect(-1,-8,3,17,D);z.rect(0,-8,1,17,H);z.kreis(0,0,4,D);z.kreis(0,0,3,f.metall);z.pix(-1,-2,f.kante);z.pix(-2,-1,f.kante);z.pix(-1,-1,'#ffffff');z.pix(1,2,f.dunkel);z.pix(2,1,f.dunkel)},
 hinten(z,q){const f=z.farben;z.rect(-16,-20,33,41,'#7d5b3b');for(let x=-15;x<=15;x+=4)z.line(x,-20,x,20,'#5c4029');for(let x=-14;x<=15;x+=8)z.line(x,-19,x,19,'#94704a');
  // Querleisten, Armriemen, Griff
  for(const y of [-12,10]){z.rect(-14,y,29,2,'#a07a50');z.rect(-14,y+2,29,1,'#46301f');for(const x of [-9,0,9])z.pix(x,y,f.kante)}
  z.rect(-5,-6,11,3,'#3f2c1f');z.rect(-5,-6,11,2,f.leder);z.rect(-5,3,11,3,'#3f2c1f');z.rect(-5,3,11,2,f.leder);z.rect(-1,-3,3,6,f.dunkel);z.rect(0,-3,1,6,f.kante)}
});
