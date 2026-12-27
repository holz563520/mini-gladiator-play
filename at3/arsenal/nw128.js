// NW128 Totokia (Keule 2+). Vorbild: i tuki oder totokia, Fidschi, 19. Jh. (Pitt Rivers 1940.7.0358 und 1899.62.686): schlanker Stiel mit hoch gewölbtem Hals, daran hängt der schwere Kopf mit Reihen geschnitzter Stacheln wie eine Pandanusfrucht und läuft in einen kegelförmigen Dorn aus; Griff mit Kokosschnur und Zickzack.
AT3ARSENALBILD.neu('nw128',{
 satz:'Knocks once. Makes its own door.',
 spitze:29,
 flaechen:[[16,-2,13,22]],
 male(z,q){const R='#1b0d08',D='#43200f',K='#6b3419',W='#8d4a25',H='#bd7441',G='#e3a768',S='#c9ab74',s='#8f7443',B='#eadfc2',V='#7a2419';
  // Stiel und Hals: erst gerade, dann in hohem Bogen über den Kopf
  z.poly([[-13,-2],[7,-2],[12,-4],[16,-8],[20,-10],[24,-9],[27,-5],[27,-1],[18,-1],[18,-4],[15,-1],[11,1],[7,2],[-13,2]],R);
  z.poly([[-12,-1],[7,-1],[12,-3],[17,-7],[20,-9],[23,-8],[26,-4],[26,0],[19,0],[19,-5],[16,-3],[11,0],[7,1],[-12,1]],W);
  z.line(3,-1,8,-1,H);z.line(9,-2,12,-3,H);z.line(13,-4,17,-8,G);z.line(18,-8,21,-9,G);z.line(22,-8,25,-5,H);z.line(5,1,8,1,D);z.line(9,1,15,-2,D);z.line(16,-3,19,-5,D);z.line(10,-1,17,-6,K);z.line(20,-6,23,-4,K);
  // Kopf: dicke Frucht, seitlich stehen die Stacheln heraus
  z.poly([[19,-2],[26,-2],[28,1],[28,8],[25,12],[20,12],[17,8],[17,1]],R);z.poly([[19,-1],[26,-1],[27,1],[27,8],[25,11],[20,11],[18,8],[18,1]],K);
  for(const y of [1,4,7]){z.pix(16,y,R);z.pix(28,y,R);z.pix(17,y,H);z.pix(28,y+1,R)}
  // fünf Reihen Stacheln, versetzt: helle Spitze, Schatten darunter
  for(let r=0;r<6;r++){const y=-1+r*2,o=r%2;for(let x=19+o;x<27;x+=2){if(r===5&&(x<21||x>24))continue;z.pix(x,y,x<22?G:H);z.pix(x,y+1,D)}}
  // Kragen und Dorn: glatter Kegel, an der Spitze dunkel von früherer Arbeit
  z.poly([[19,10],[26,10],[25,14],[23,19],[22,19],[20,14]],R);z.line(20,11,25,11,S);z.poly([[21,12],[24,12],[23,16],[22,17]],W);z.line(21,12,22,17,G);z.line(24,12,23,16,D);z.pix(22,18,V);z.pix(23,17,V);
  // Griff: geflochtene Kokosschnur, darüber eine Reihe Zickzack mit Kalk
  z.rect(-9,-2,9,5,R);z.rect(-9,-1,9,3,s);for(let x=-9;x<0;x+=2){z.pix(x,-1,S);z.pix(x+1,0,S);z.pix(x,1,S)}
  for(let x=1;x<7;x+=2){z.pix(x,0,B);z.pix(x+1,x%4===1?-1:1,B)}
  // Ende: flach ausgestellt
  z.rect(-15,-3,4,7,R);z.rect(-14,-2,2,5,W);z.line(-14,-2,-14,2,H);z.line(-12,-1,-12,1,K);z.line(-11,-1,-10,-1,H)}
});
