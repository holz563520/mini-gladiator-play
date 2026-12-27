// NW133 Kanabo (Keule 4). Vorbild: Kanabo oder Konsaibo der Samurai, Japan, Mittelalter bis Edo-Zeit: achtkantige Keule aus Eiche, die vom Griff an gleichmäßig dicker wird, in geraden Reihen mit runden Eisenwarzen beschlagen, das Ende stumpf und mit Eisen gefasst, hinten eine Eisenkappe mit Ring; hier dunkel gelackt, Griff mit roter Schnur.
AT3ARSENALBILD.neu('nw133',{
 satz:'Favoured by demons. They find swords too subtle.',
 spitze:29,
 flaechen:[[8,-9,21,19]],
 male(z,q){const R='#15110f',W='#6e4128',V='#9a6340',P='#c48a5c',X='#452617',Y='#2e1910',M='#6f7a83',L='#aab6bd',H='#eef5f6',D='#3a424a',S='#a52c26',T='#d8604a',Q='#6b1c1a',G='#d2a24a',N='#f8df98';
  // Ring hinten, lose in der Kappe
  z.poly([[-23,-2],[-21,-4],[-17,-4],[-15,-2],[-15,3],[-17,5],[-21,5],[-23,3]],R);z.line(-21,-3,-18,-3,L);z.line(-22,-2,-22,2,M);z.line(-21,4,-18,4,D);z.line(-22,3,-21,4,M);z.loch(-20,-2,3,5);
  // Kappe und Griff: rote Schnur, kreuzweise, kleine Rauten bleiben frei
  z.rect(-17,-3,5,7,R);z.rect(-16,-2,3,5,M);z.line(-16,-2,-14,-2,H);z.line(-16,2,-14,2,D);
  z.rect(-12,-2,17,5,R);z.rect(-12,-1,16,3,S);z.line(-12,-1,3,-1,T);z.line(-12,1,3,1,Q);for(let x=-11;x<3;x+=4){z.pix(x,0,Y);z.pix(x+1,0,P);z.pix(x+2,-1,Q);z.pix(x+2,1,T)}
  // Bund aus Messing vor der Keule
  z.rect(3,-3,4,7,R);z.rect(4,-2,2,5,G);z.pix(4,-2,N);z.pix(5,-2,N);z.line(4,2,5,2,'#8a6224');
  // Keule: gleichmäßig dicker, drei sichtbare Flächen des Achtkants (oben hell, Mitte, unten dunkel)
  const h=x=>Math.round(2.6+(x-6)*.155);
  for(let x=6;x<29;x++)z.rect(x,-h(x)-1,1,2*h(x)+3,R);
  for(let x=7;x<26;x++){const a=h(x),k=Math.max(1,Math.round(a*.45));for(let y=-a;y<=a;y++)z.pix(x,y,y===-a?P:y<-k?V:y===-k?'#b0764c':y<=k?W:y===a?Y:X)}
  // Maserung
  z.line(8,1,11,1,X);z.line(15,1,18,1,X);z.line(21,-1,23,-1,V);
  // Endkappe: Eisen, flach, mit Nieten
  z.rect(24,-7,5,15,R);z.rect(25,-6,3,13,M);z.line(25,-6,25,6,L);z.line(25,-6,27,-6,H);z.line(27,-5,27,6,D);z.line(25,6,27,6,D);for(const y of [-3,0,3])z.pix(26,y,H);
  // Eisenwarzen: Mittelreihe groß und rund, Randreihen stehen über den Umriss hinaus
  for(const x of [9,14,19]){z.rect(x-1,-1,4,3,R);z.rect(x,-2,2,5,R);z.rect(x,-1,2,3,M);z.pix(x,-1,H);z.pix(x+1,-1,L);z.pix(x+1,1,D)}
  for(const x of [11,16,21])for(const s of [-1,1]){const y=s*(h(x)+1);z.rect(x-1,s<0?y-2:y-1,4,4,R);z.rect(x,s<0?y-1:y-1,2,3,M);z.pix(x,s<0?y-1:y-1,H);z.pix(x+1,s<0?y-1:y-1,L);z.pix(x+1,y+1,D);z.pix(x,y+1,s<0?M:D)}}
});
