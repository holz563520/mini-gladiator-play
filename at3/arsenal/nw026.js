// NW026 Malchus Cut (Kurzschwert 2). Vorbild: kurzer Malchus oder Storta, Italien, 15. und 16. Jh.: Hiebklinge, die nach vorn breit wird, der Rücken endet in einem Dorn und ist davor zur Spitze hin ausgekerbt; S-förmige Parierstange aus Messing, Scheibenknauf, roter Ledergriff.
AT3ARSENALBILD.neu('nw026',{
 satz:'Takes an ear first. Think of it as a warning.',
 spitze:38,
 flaechen:[[12,-8,26,16]],
 male(z,q){const R='#1c2123',M='#96a4a7',L='#bcc8c9',H='#f2f7f6',D='#5d6c71',B='#b98a3c',G='#f2cf7c',T='#6d4c1c',S='#8a3328',SH='#bd5a45',SD='#4e1b16';
  // Griff: rotes Leder mit Drahtwicklung
  z.rect(-9,-2,17,5,R);z.rect(-9,-1,16,3,S);z.rect(-9,-1,16,1,SH);z.rect(-9,1,16,1,SD);for(let x=-7;x<6;x+=3)z.line(x,1,x+1,-1,G);
  // Scheibenknauf
  z.poly([[-15,-5],[-10,-5],[-7,-2],[-7,3],[-10,6],[-15,6],[-18,3],[-18,-2]],R);z.poly([[-15,-4],[-10,-4],[-8,-2],[-8,3],[-10,5],[-15,5],[-17,3],[-17,-2]],B);z.line(-15,-4,-11,-4,G);z.line(-17,-1,-16,-3,G);z.poly([[-14,-2],[-11,-2],[-10,-1],[-10,2],[-11,3],[-14,3],[-15,2],[-15,-1]],T);z.rect(-13,-1,2,3,G);z.line(-14,4,-10,4,T);
  // Parierstange als S: oben nach vorn, unten nach hinten gerollt
  z.poly([[7,-7],[10,-10],[14,-10],[15,-7],[12,-7],[10,-5],[10,6],[8,9],[4,10],[2,8],[4,6],[7,5]],R);z.poly([[8,-6],[10,-9],[13,-9],[13,-8],[11,-8],[9,-6],[9,6],[7,8],[4,9],[4,8],[6,7],[8,5]],B);z.line(8,-6,10,-9,G);z.line(10,-9,12,-9,G);z.line(8,-5,8,4,G);z.pix(5,7,G);
  // Klinge: unten schmal, gerader Rücken, vorgebeugter Dorn, tiefe Kerbe, weit ausladender Bauch
  z.poly([[10,-3],[18,-3],[21,-4],[24,-6],[27,-8],[28,-7],[28,-4],[31,-3],[38,0],[38,1],[35,5],[31,8],[26,8],[20,6],[15,4],[10,4]],R);
  z.poly([[10,-2],[18,-2],[22,-3],[25,-5],[27,-6],[27,-3],[31,-2],[37,0],[37,1],[34,4],[30,7],[26,7],[20,5],[15,3],[10,3]],M);
  z.poly([[10,-2],[18,-2],[22,-3],[25,-5],[26,-5],[25,-2],[21,0],[10,0]],D);
  z.rect(10,-2,9,1,'#75868b');z.line(19,-3,21,-3,'#75868b');z.line(23,-4,25,-5,'#75868b');z.pix(26,-6,H);z.pix(27,-6,H);
  z.line(27,-5,27,-3,H);z.line(28,-3,31,-2,H);z.line(32,-2,36,0,H);
  // Hohlkehle, breiter Schliff, Schneide
  z.rect(11,0,12,1,L);z.poly([[12,3],[16,2],[22,4],[27,5],[33,3],[33,5],[30,7],[26,7],[20,5]],L);
  z.rect(10,2,5,1,H);z.line(15,3,18,4,H);z.line(19,4,24,6,H);z.rect(25,6,6,1,H);z.line(31,6,34,3,H);z.line(35,2,37,1,H)}
});
