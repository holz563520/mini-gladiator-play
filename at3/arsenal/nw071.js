// NW071 Estoc (Langschwert 3). Vorbild: Panzerstecher (Tuck), Deutschland und Steiermark 15./16. Jh.: vierkantige Klinge ohne Schneide, ein langer Stahldorn, der bis in die Nadelspitze zuläuft; langer Griff für anderthalb Hände mit Leder und Draht, Birnenknauf, Parierstange als liegendes S und ein Fingerring vor dem Kreuz.
AT3ARSENALBILD.neu('nw071',{
 satz:'Cannot cut bread. Goes straight through the baker.',
 spitze:50,
 flaechen:[[18,-2,32,5]],
 male(z,q){const R='#1c1f24',M='#93a2aa',H='#f4f9f9',L='#c6d1d5',D='#55626b',T='#3a444c',E='#5a646d',e='#a5b1b8',B='#5b2d25',b='#8a4a38',k='#331a17',G='#d0a450',g='#86632a',O='#8f5a3a';
  // Birnenknauf aus Stahl mit Kehlen und Messingniete
  z.poly([[-19,-1],[-18,-3],[-15,-3],[-12,-2],[-12,2],[-15,3],[-18,3],[-19,1]],R);
  z.rect(-18,-1,6,3,E);z.rect(-17,-2,2,5,E);z.line(-17,-2,-16,-2,e);z.line(-17,-1,-13,-1,e);z.line(-16,1,-13,1,T);z.pix(-17,2,T);z.pix(-15,0,T);z.pix(-19,0,G);
  // Griff: Leder, in der Mitte ein Ring, vorn Drahtwicklung
  z.rect(-12,-2,19,5,R);z.rect(-11,-1,17,3,B);z.line(-11,-1,5,-1,b);z.line(-11,1,5,1,k);
  z.rect(-5,-1,1,3,G);z.pix(-5,1,g);
  for(let x=-10;x<-5;x+=2)z.pix(x,0,k);for(let x=-3;x<6;x+=2){z.line(x,1,x+1,-1,G);z.pix(x,1,g)}
  // dünner Fingerring vor dem Kreuz, dahinter sieht man durch
  z.poly([[10,3],[18,3],[18,7],[16,9],[12,9],[10,7]],R);z.line(16,3,16,6,e);z.line(12,7,15,7,E);z.pix(15,7,e);z.pix(11,6,E);z.loch(11,3,4,3);
  // Klinge: Vierkant, auf der Kante stehend: obere Fläche hell, unten dunkel, dazwischen der Grat; oben und unten springt die Kante versetzt, so läuft sie gleichmäßig zu
  for(let x=10;x<49;x++){const o=x<24?-3:x<42?-2:-1,u=x<31?3:x<46?2:1;z.rect(x,o,1,u-o+1,R);
   for(let y=o+1;y<u;y++)z.pix(x,y,y===0?(x<19?L:H):y<0?(y===o+1?L:M):(y===u-1&&x<31?T:D))}
  z.rect(42,0,8,1,H);
  // Beulen vom letzten Panzer, Schmiedezeichen, Flugrost am Ansatz
  z.pix(27,0,M);z.pix(35,0,M);z.pix(36,1,T);z.rect(20,-1,2,1,T);z.pix(23,-1,T);z.pix(15,2,O);z.pix(16,1,O);z.pix(13,-1,O);
  // Parierstange als schlankes S: oben zur Klinge, unten zum Knauf gebogen
  z.poly([[7,-4],[8,-6],[10,-7],[13,-7],[13,-5],[11,-4],[11,4],[10,6],[8,7],[5,7],[5,5],[7,4]],R);
  z.rect(8,-4,2,9,E);z.line(9,-5,12,-6,E);z.line(9,-5,9,-6,e);z.line(10,-6,12,-6,e);z.line(9,5,6,6,E);z.pix(6,6,T);z.pix(7,6,T);
  z.line(8,-4,8,4,e);z.line(10,-3,10,3,T);z.pix(9,0,G);z.pix(9,1,g)}
});
