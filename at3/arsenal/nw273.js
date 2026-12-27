// NW273 Uchi-ne (Wurfspeer 4). Vorbild: Uchi-ne, Japan, Edo-Zeit (Metropolitan Museum 36.25.2029, 46 cm): kurzer, dicker Wurfpfeil mit flacher dreieckiger Klinge wie von einem Speer, hinten eine große und eine kleine Feder, am Ende eine Schnur, mit der man ihn zurückholt oder schwingt. Rote Lackierung und Goldringe sind erfunden; die Schnur ist hier um den Schaft gewickelt.
AT3ARSENALBILD.neu('nw273',{
 satz:'An arrow that lost its bow and never missed it.',
 spitze:38,
 flaechen:[[21,-6,17,13]],
 male(z,q){const R='#17100f',C='#a8231f',c='#e8604a',d='#611214',M='#b3c1c7',L='#e2ecee',H='#ffffff',D='#5c6c75',G='#d9a441',N='#ffe7a0',F='#f3ecdc',f='#c8b89a',B='#5a3a26',S='#2c4f86',s='#6f9fd8';
  // Schaft: kurz und dick, roter Lack
  z.rect(-20,-2,42,5,R);z.rect(-19,-1,41,3,C);z.line(-19,-1,21,-1,c);z.line(-19,1,21,1,d);
  // Federn: oben die große, unten die kleine, vom Adler mit dunklen Binden; Kiel am Schaft
  z.poly([[-21,-9],[-12,-9],[-5,-2],[-18,-2]],R);z.poly([[-19,-8],[-12,-8],[-7,-2],[-17,-2]],F);z.line(-17,-3,-9,-3,f);
  for(const x of[-18,-14,-11]){z.line(x,-8+Math.max(0,x+11),x+3,-3,B);z.line(x+1,-8+Math.max(0,x+12),x+4,-3,B)}
  z.poly([[-20,7],[-14,7],[-7,3],[-18,3]],R);z.poly([[-18,6],[-14,6],[-9,3],[-17,3]],F);z.line(-16,5,-14,3,B);z.line(-12,5,-11,3,B);
  // Goldringe vor und hinter den Federn, Kerbe
  z.rect(-19,-1,2,3,G);z.pix(-19,-1,N);z.rect(-5,-2,2,5,G);z.line(-5,-2,-4,-2,N);z.line(-5,2,-4,2,'#8a5c1c');
  // Schnur: blaue Seide, vor der Hand in engen Lagen aufgewickelt, das Ende mit Knoten
  z.rect(6,-3,10,7,R);z.rect(7,-2,8,5,S);for(let x=7;x<15;x+=2)z.line(x,2,x+1,-2,s);z.rect(14,3,3,3,R);z.pix(15,4,s);z.pix(15,3,S);
  // Zwinge
  z.rect(17,-3,6,7,R);z.rect(18,-2,4,5,G);z.line(18,-2,21,-2,N);z.line(18,2,21,2,'#8a5c1c');z.pix(20,0,C);
  // Klinge: langes flaches Dreieck, hinten am breitesten
  z.rect(22,-1,3,3,M);z.poly([[23,-2],[25,-6],[28,-6],[38,0],[38,1],[28,7],[25,7],[23,3]],R);
  z.poly([[24,-2],[26,-5],[28,-5],[37,0],[37,1],[28,6],[26,6],[24,3]],M);z.poly([[24,-2],[26,-5],[28,-5],[37,0],[24,0]],L);
  z.line(26,-5,28,-5,H);z.line(28,-5,36,0,H);z.line(28,5,36,1,D);z.line(26,5,28,5,D);z.line(24,0,36,0,D);z.line(27,-2,30,-1,H);z.line(27,2,31,2,'#8b9ba3')}
});
