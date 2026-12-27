// NW157 King Scorpion (Streitkolben 6). Vorbild: Prunkkeulenkopf des Königs Skorpion, Hierakonpolis, Ägypten um 3100 v. Chr. (Ashmolean Museum AN1896-1908.E.3632): birnenförmiger Kalkstein in flachem Relief, rund 30 cm dick, etwa fünfmal so groß wie eine echte Keule, nur in Bruchstücken erhalten.
// Hier darum ein übergroßer Kopf mit Bruchkante, Rosette und Skorpion als Königszeichen, darüber die Vogelreihe nur als Kerben. Stiel aus Ebenholz mit Gold und Fayence ist erfunden, Menschen aus dem Relief sind weggelassen.
AT3ARSENALBILD.neu('nw157',{
 satz:'Five thousand years old. Your skull will not keep that long.',
 spitze:37,
 flaechen:[[12,-13,25,27]],
 male(z,q){const R='#2a211a',W='#fff9e6',L='#efe2c0',M='#d8c499',D='#b0976c',S='#7f6845',s='#5b4730',E='#3a2620',e='#6a4534',G='#d8a438',C='#ffe79c',g='#8a5f1e',F='#2f8f96',f='#8fe0dc';
  // Stiel: Ebenholz mit Goldhülsen und Fayenceringen
  z.rect(-13,-2,28,5,R);z.rect(-12,-1,26,3,E);z.line(-12,-1,13,-1,e);
  for(const x of[-9,7]){z.rect(x,-2,4,5,G);z.line(x,-2,x+3,-2,C);z.line(x,2,x+3,2,g);z.rect(x+1,-1,2,3,F);z.pix(x+1,-1,f)}
  for(let x=-4;x<6;x+=3){z.line(x,1,x+2,-1,L);z.pix(x+1,1,S)}
  z.poly([[-17,-1],[-15,-3],[-12,-3],[-12,4],[-15,4],[-17,2]],R);z.rect(-15,-2,3,5,G);z.rect(-16,-1,1,3,G);z.line(-15,-2,-13,-2,C);z.line(-15,2,-13,2,g);
  // Kopf: Birne, das dicke Ende vorn; h = halbe Dicke je Spalte
  const h=x=>{const t=(x-13)/23;return t<0||t>1?-1:t<.62?4.2+7.8*Math.sin(t/.62*Math.PI/2):12*Math.sqrt(Math.max(0,1-Math.pow((t-.62)/.4,2)))},
   // Bruch: oben vorn fehlt ein Stück
   weg=(x,y)=>y<-4&&x+(-y)*.9>36+[0,1,-1,0,1][(x+40)%5],da=(x,y)=>Math.abs(y)<=h(x)&&!weg(x,y);
  for(let y=-14;y<=14;y++)for(let x=12;x<38;x++){if(!da(x,y)){if(da(x+1,y)||da(x-1,y)||da(x,y+1)||da(x,y-1))z.pix(Math.min(x,36),y,R);continue}
   const u=y/(h(x)+.8),l=.55-u*.75-(x-24)*.012;z.pix(x,y,weg(x+1,y-1)||weg(x+2,y-1)?S:l>1?W:l>.62?L:l>.22?M:l>-.05?D:S)}
  // Registerlinien laufen um den Stein, zur Mitte hin gewölbt
  const linie=(x0,b)=>{for(let y=-12;y<=12;y++){const x=x0+Math.round(b*(1-Math.pow(y/(h(x0)+.5),2)));if(da(x,y)&&da(x,y-1)&&da(x,y+1)){z.pix(x,y,S);if(da(x+1,y))z.pix(x+1,y,y<4?W:M)}}};
  linie(16,1);linie(30,1);
  // vorn: eine Reihe Vögel, in dieser Größe nur Kerben
  for(const y of[-4,0,4])if(da(33,y))z.line(33,y,34,y,S);
  // Skorpion von oben, Scheren nach vorn, Schwanz eingerollt; unter jeder Rille eine Lichtkante
  const K=['.###.....##','#..#....#..','#......##..','#..#.#.####','.##########','...#.#.####','.......##..','........#..','.........##'];
  K.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==='#'&&(K[j+1]||'')[i]!=='#')z.pix(18+i,j-1,W)}));K.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==='#')z.pix(18+i,j-2,s)}));
  // Rosette über ihm, vergoldet
  for(const[x,y]of[[0,-1],[1,0],[0,1],[-1,0]])z.pix(23+x,-7+y,y<0||x<0?C:G);z.pix(23,-7,g);for(const[x,y]of[[-1,-1],[1,-1],[-1,1],[1,1]])z.pix(23+x,-7+y,G);
  // Goldkragen und Zapfen an der Spitze
  z.rect(11,-4,3,9,R);z.rect(12,-3,2,7,G);z.line(12,-3,13,-3,C);z.line(12,3,13,3,g);z.rect(35,-1,2,3,G);z.pix(35,-1,C);z.pix(36,0,C)}
});
