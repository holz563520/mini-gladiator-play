// NW281 Broken Hatchet (Wurfaxt 0). Vorbild: römisches Arbeitsbeil aus Eisen: Schaftloch, darüber ein kantiger, vom Hämmern breitgeschlagener Nacken, nach unten ausgestellte Schneide; hier rostig, mit einer Scharte in der Schneide, und der Stiel ist gleich hinter der Faust abgebrochen.
AT3ARSENALBILD.neu('nw281',{
 satz:'The other half is still in the last owner.',
 spitze:25,
 flaechen:[[7,5,18,13]],
 male(z,q){const R='#211b18',M='#7f7a74',N='#a39d95',H='#dcdcd4',D='#54504c',F='#9a5630',G='#6f3b22',O='#2a1b12',W='#8b6238',V='#bd9058',X='#5d3f23',Y='#e9cf99',L='#b5a37a',T='#7a6a48';
  // Bruch: drei Splitter, ungleich lang, innen helles frisches Holz
  z.poly([[-3,-2],[-9,-3],[-6,-1],[-12,0],[-6,1],[-8,3],[-3,3]],O);z.line(-13,0,-6,0,O);
  z.line(-7,-2,-3,-1,Y);z.line(-11,0,-3,0,Y);z.line(-6,2,-3,1,Y);z.pix(-5,-1,V);z.pix(-6,0,V);
  // Stummel: grob, mit Riss
  z.rect(-3,-2,16,5,O);z.rect(-3,-1,16,3,W);z.line(-3,-1,12,-1,V);z.line(-3,1,12,1,X);z.line(-4,0,4,0,X);z.pix(7,0,X);
  // Flickschnur hinter dem Kopf, ein Ende steht ab
  z.rect(8,-3,4,7,O);z.line(9,-2,9,2,L);z.line(10,-2,10,2,T);z.line(11,-2,11,2,L);z.pix(8,3,L);z.pix(7,4,L);z.pix(7,5,T);
  // Kopf: kurzer Nacken, oben breitgeschlagen, Schaftloch, die Klinge schwingt zur breiten Schneide aus
  z.poly([[12,-6],[22,-6],[22,-4],[21,-3],[21,4],[22,8],[25,12],[25,14],[23,16],[19,18],[18,16],[16,16],[16,18],[11,17],[7,15],[7,14],[10,11],[12,7],[13,3],[13,-3],[12,-4]],R);
  z.poly([[13,-5],[21,-5],[21,-4],[20,-3],[20,4],[21,8],[24,12],[24,14],[22,15],[19,17],[18,15],[15,15],[15,17],[11,16],[8,15],[8,14],[11,11],[13,7],[14,3],[14,-3],[13,-4]],M);
  z.line(13,-5,20,-5,N);z.line(14,-4,19,-4,D);z.line(14,-3,14,4,N);z.line(19,-3,19,4,D);z.line(20,5,21,9,D);z.line(13,8,11,12,N);
  // Schaftloch mit Holz und schiefem Keil
  z.rect(15,-2,4,5,D);z.rect(16,-1,3,3,W);z.pix(17,0,Y);z.pix(16,-1,V);
  // Rost
  for(const [x,y,c] of [[15,-4,F],[18,-3,G],[16,5,F],[17,6,G],[15,7,F],[18,8,G],[19,10,F],[14,10,G],[16,11,F],[21,11,G],[12,12,F]])z.pix(x,y,c);
  z.line(15,9,17,8,G);
  // Schneide: leicht gerundet, blank gewetzt, eine Scharte
  z.line(10,13,14,14,N);z.line(19,14,23,12,N);z.line(8,14,14,16,H);z.line(16,14,17,14,D);z.line(19,16,22,14,H);z.line(22,14,24,13,H)}
});
