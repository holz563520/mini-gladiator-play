// NW287 Nzappa Zap (Wurfaxt 2). Vorbild: Axt der Nsapo und Songye, Kongo, spätes 19. Jh. (Brooklyn Museum 22.579, Smithsonian 72-4-33): Fächerklinge aus Eisen, die nur an geschmiedeten Stäben hängt, dazwischen Luft; zwei Stäbe tragen getriebene Gesichter, der mittlere ist gedreht und verknotet; Holzgriff ganz mit Kupferblech beschlagen, hinten ausgestellt, vorn mit rundem Kopf.
AT3ARSENALBILD.neu('nw287',{
 satz:'The faces are smiling. They have seen where it goes.',
 spitze:30,
 flaechen:[[2,12,28,10]],
 male(z,q){const R='#1d2023',M='#76838a',L='#a5b2b7',H='#eef5f3',D='#4a565d',O='#3a1a0e',K='#b5633a',V='#eaa06c',X='#7d3d22',N='#d9824f';
  // Stäbe unter dem Griff: außen gespreizt mit Gesichtern, in der Mitte gedreht
  for(const [a,b,s] of [[13,8,1],[19,24,-1]]){z.line(a-1,3,b-1,7,R);z.line(a,3,b,7,M);z.line(a+1,3,b+1,7,R);z.rect(b-1,12,3,3,R);z.rect(b,12,1,3,M)}
  z.rect(15,3,3,12,R);for(let y=3;y<15;y++)z.pix(16,y,y%3?L:D);
  z.rect(14,6,5,4,R);z.rect(15,7,3,2,L);z.pix(15,7,H);z.pix(17,8,D);
  // die Gesichter: Stirn, Augen, Nase, Mund
  for(const x of [6,22]){z.rect(x,5,5,8,R);z.rect(x-1,6,7,5,R);z.rect(x,6,5,5,L);z.rect(x+1,11,3,1,M);z.line(x,6,x+4,6,H);z.pix(x+1,8,R);z.pix(x+3,8,R);z.pix(x+2,8,H);z.pix(x+2,9,M);z.line(x+1,10,x+3,10,R);z.pix(x+4,9,D);z.pix(x+4,10,D)}
  // Klinge: breiter, flacher Fächer mit spitzen Ecken
  z.poly([[2,12],[6,14],[27,14],[30,12],[30,14],[27,18],[22,21],[16,22],[10,21],[5,18],[2,14]],R);
  z.poly([[3,13],[7,15],[26,15],[29,13],[29,14],[26,17],[21,20],[16,21],[11,20],[6,17],[3,14]],H);
  z.poly([[4,14],[8,15],[25,15],[28,14],[25,16],[21,18],[16,19],[11,18],[7,16]],M);
  z.line(8,15,25,15,L);for(let x=10;x<24;x+=3)z.pix(x,17,D);
  // Griff: Kupferblech über Holz, hinten ausgestellt
  z.poly([[-14,-4],[-12,-4],[-9,-2],[23,-2],[23,3],[-9,3],[-12,5],[-14,5]],O);
  z.poly([[-13,-3],[-12,-3],[-9,-1],[23,-1],[23,2],[-9,2],[-12,4],[-13,4]],K);
  z.line(-13,-3,-13,2,N);z.line(-12,-3,-10,-2,V);z.line(-9,-1,22,-1,V);z.line(-9,1,22,1,X);z.pix(-12,3,X);z.pix(-11,2,X);
  // Kupferband siebenmal um die Mitte, Nägel im Blech
  for(let x=-6;x<7;x+=2){z.pix(x,-1,O);z.pix(x,0,O);z.pix(x+1,1,O)}
  for(const x of [-9,9,12])z.pix(x,0,V);
  // Haus, in dem die Stäbe sitzen
  z.rect(12,-2,9,6,R);z.rect(13,-1,7,4,M);z.line(13,-1,19,-1,H);z.line(13,2,19,2,D);z.pix(14,1,R);z.pix(18,1,R);
  // runder Kopf
  z.poly([[21,-2],[23,-4],[26,-4],[28,-2],[28,3],[26,5],[23,5],[21,3]],O);z.poly([[22,-1],[24,-3],[26,-3],[27,-1],[27,2],[25,4],[24,4],[22,2]],K);z.line(23,-2,25,-3,V);z.pix(23,-1,V);z.pix(24,-1,'#ffd9b4');z.line(24,3,25,3,X);z.line(26,0,26,2,X)}
});
