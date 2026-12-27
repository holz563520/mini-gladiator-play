// NW134 U'u (Keule 4+). Vorbild: ʻuʻu der Marquesas-Inseln, 18./19. Jh.: Keule aus dunklem, in Schlamm und Öl geschwärztem Eisenholz, der Kopf oben sattelförmig eingezogen, damit man sich darauf stützen kann; die Knöpfe sind kleine Köpfe und stehen so, dass sie zusammen Augen und Nase eines großen Gesichts bilden, ringsum feine Ritzlinien. Am Ende Kokosfaser und Haarbüschel.
// Regel 9: Der Kopf ist 21 breit, weil das Gesicht und der eingezogene Sattel das ganze Stück ausmachen; der Stiel bleibt dafür 5 dick.
AT3ARSENALBILD.neu('nw134',{
 satz:'It has been staring at you since you walked in.',
 spitze:29,
 flaechen:[[11,-11,18,23]],
 male(z,q){const R='#150d09',W='#54301f',V='#7d4c2f',H='#b5794c',X='#351c12',G='#c99263',F='#c4a468',D='#8a6c3a',E='#eed9ac',P='#1f1713';
  // Haarbüschel und Kokosfaser am Stielende
  for(const[a,b]of[[-20,-3],[-21,0],[-21,2],[-19,5]])z.line(-14,0,a,b,P);z.line(-15,1,-20,3,'#4a382e');z.line(-15,-1,-19,-1,'#4a382e');
  // Stiel: rund, poliert, wird zum Kopf hin breiter
  z.poly([[-13,-2],[7,-2],[13,-4],[13,5],[7,3],[-13,3]],R);z.poly([[-12,-1],[7,-1],[13,-3],[13,4],[7,2],[-12,2]],W);z.line(-12,-1,7,-1,H);z.line(-5,0,7,0,V);z.line(-12,1,8,1,X);
  z.rect(-14,-3,6,7,R);z.rect(-13,-2,4,5,F);for(let x=-13;x<-9;x++)z.line(x,2,x+1,-2,x&1?D:E);
  z.rect(5,-2,1,5,G);z.rect(7,-2,1,5,R);
  // Kopf: Wangen schwingen aus, oben der Sattel
  z.poly([[10,-3],[14,-6],[16,-9],[21,-9],[26,-11],[29,-11],[29,-8],[27,-4],[26,0],[26,1],[27,5],[29,9],[29,12],[26,12],[21,10],[16,10],[14,7],[10,4]],R);
  z.poly([[11,-2],[15,-5],[17,-8],[21,-8],[26,-10],[28,-10],[28,-8],[26,-4],[25,0],[25,1],[26,5],[28,9],[28,11],[26,11],[21,9],[17,9],[15,6],[11,3]],W);
  z.line(17,-8,21,-8,H);z.line(22,-8,27,-10,H);z.line(12,-3,15,-6,V);z.line(28,-10,26,-4,G);z.line(26,-4,25,0,V);z.line(25,1,26,5,V);z.line(26,5,28,10,V);z.line(17,8,21,8,X);z.line(22,9,26,10,X);z.line(12,2,15,5,X);
  // Querleiste unter den Augen, steht an den Wangen etwas vor
  z.rect(14,-9,3,19,R);z.rect(15,-8,1,17,V);z.line(15,-8,15,-2,H);for(const y of[-6,6])z.pix(15,y,G);
  // Augen: zwei runde geschnitzte Köpfchen, hell gerieben, darüber eine geritzte Braue, Nase dazwischen
  for(const s of[-1,1]){const y=s*5,x=21;for(let v=-3;v<=3;v++)for(let u=-3;u<=3;u++){const d=u*u+v*v;if(d<=11)z.pix(x+u,y+v,d>5?R:u+v<0?E:G)}
   z.rect(x,y,2,1,R);z.pix(x,y-s,R);z.pix(x+1,y-s,R);z.line(25,y-s*2,25,y+s*2,X)}
  z.rect(18,-1,5,3,R);z.rect(18,0,4,1,G);z.pix(18,-1,H);z.pix(18,1,V);
  // Mund: schmales Band mit Zähnen zum Hals hin
  z.line(12,-2,12,3,R);z.pix(12,-1,E);z.pix(12,1,E);z.pix(12,3,E)}
});
