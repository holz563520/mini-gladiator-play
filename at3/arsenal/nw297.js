// NW297 Viking Coin (Wurfaxt 6). Vorbild: die Axt aus dem Grab von Mammen, Jütland, 10. Jh. (Dänisches Nationalmuseum): dünnes, breit ausschwingendes Eisenblatt, ganz mit Silberdraht eingelegt, darauf ein verschlungener Tiervogel. Hier trägt auch der Nacken Silber.
// Erfunden: die gelochte Silbermünze als Knauf, die silbernen Bänder um den auffallend dünnen Stiel und dass man so etwas wirft.
AT3ARSENALBILD.neu('nw297',{
 satz:'Payment in silver. Change will not be given.',
 spitze:33,
 flaechen:[[6,14,27,11]],
 male(z,q){const R='#14171c',E='#2b333d',e='#46525e',W='#ffffff',H='#edf4f7',L='#c4d0d8',M='#93a3ae',D='#5a6974',O='#1f130d',B='#6a4027',b='#a3693f';
  // dünner Stiel aus Apfelholz mit Silberbändern
  z.rect(-13,-1,43,3,O);z.rect(-12,0,41,1,B);z.line(-12,-1,28,-1,b);
  for(const x of[-9,-6,5,8,11]){z.rect(x,-1,1,3,L);z.pix(x,-1,W);z.pix(x,1,D)}
  // Griff: feiner Silberdraht, an der Hand etwas dicker
  z.rect(-5,-2,10,5,R);for(let x=-4;x<4;x++){z.pix(x,-1,x%2?H:M);z.pix(x,0,x%2?M:D);z.pix(x,1,x%2?L:D)}
  // Münze als Knauf: gelocht, mit Kreuzkerben am Rand
  for(let y=-5;y<=5;y++)for(let x=-5;x<=5;x++){const d=x*x+y*y;if(d<22)z.pix(-16+x,y,d>13?R:d>8?(-x-y>1?W:-x-y>-3?L:M):d>3?D:-x-y>0?H:L)}z.loch(-17,0,1,1);
  // Nacken: Silberknopf, Auge mit spitzen Lappen
  z.poly([[17,-4],[19,-7],[24,-7],[26,-4],[27,-2],[29,0],[29,2],[26,3],[17,3],[14,2],[14,0],[16,-2]],R);z.rect(19,-6,5,2,L);z.line(19,-6,23,-6,W);
  z.poly([[17,-3],[25,-3],[26,-1],[28,1],[25,2],[18,2],[15,1],[17,-1]],E);z.line(17,-3,25,-3,H);z.line(16,0,26,0,L);z.pix(19,-2,L);z.pix(21,-2,W);z.pix(23,-2,L);z.pix(20,1,M);z.pix(22,1,M);z.pix(24,1,M);
  // Blatt: schmaler Hals, dann nach beiden Seiten weit ausgeschwungen
  const vorn=y=>24.5+8.5*Math.pow(Math.max(0,(y-4)/13),2.1),hinten=y=>17.5-11.5*Math.pow(Math.max(0,(y-4)/13),1.9),unten=x=>22.6-Math.pow((x-20)/13.5,2)*5,da=(x,y)=>y>=3&&y<=unten(x)&&x<=Math.min(32.4,y>17?33:vorn(y))&&x>=Math.max(6.6,y>17?6:hinten(y));
  for(let y=2;y<=25;y++)for(let x=5;x<=33;x++){if(!da(x,y)){if(y>2&&(da(x+1,y)||da(x-1,y)||da(x,y+1)||da(x,y-1)))z.pix(Math.min(x,32),y,R);continue}
   const s=unten(x)-y;z.pix(x,y,s<1?W:s<2?H:s<3?L:s<4?M:!da(x-1,y)?M:!da(x+1,y)?D:x+y<27?e:E)}
  // Tiervogel aus Silberdraht: zwei Hüftspiralen, dazwischen steigt der Hals zum Kopf mit Auge und Schnabel auf
  const V=['......##....','.....#.##...','.....####...','......#.....','......##....','.......#....','.###..#..###','#...##.##...','#.#.#..#.#.#','#..##..##..#','.##......##.'];
  V.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==='#')z.pix(14+i,6+j,j<6?H:j<9?W:L)}));
  for(const[x,y]of[[12,16],[28,16]])z.pix(x,y,L)}
});
