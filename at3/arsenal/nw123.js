// NW123 Shillelagh (Keule 1). Vorbild: irischer Knüppel aus Schlehdorn: schwarz geräucherte, blanke Rinde mit Stummeln gestutzter Dornen, als Kopf der knollige Wurzelstock, am Griff eine Lederschlaufe.
AT3ARSENALBILD.neu('nw123',{
 satz:'A walking stick. For walking over people.',
 spitze:29,
 flaechen:[[15,-12,14,19]],
 male(z,q){const R='#120d0c',B='#3a2722',M='#573a2e',H='#8d6a55',G='#d9bda2',X='#241715',W='#c08a55',V='#e6bd84',S='#8a5c36',L='#a8743f',K='#5f3d20';
  // Lederschlaufe hängt hinten unter dem Griff
  z.line(-11,2,-14,5,K);z.line(-14,5,-14,9,K);z.line(-13,10,-10,10,K);z.line(-9,9,-8,3,K);z.line(-12,3,-13,5,L);z.line(-13,6,-13,9,L);z.line(-12,9,-10,9,L);z.line(-10,8,-9,3,L);
  // Stock: leicht krumm, zum Kopf hin dicker, Dornstummel oben und unten
  z.poly([[-13,-2],[-3,-3],[5,-2],[12,-3],[19,-3],[19,3],[12,2],[5,3],[-3,2],[-13,3]],R);
  z.poly([[-12,-1],[-3,-2],[5,-1],[12,-2],[19,-2],[19,2],[12,1],[5,2],[-3,1],[-12,2]],B);
  z.line(-11,-1,-3,-2,H);z.line(-2,-2,5,-1,M);z.line(6,-1,14,-2,H);z.line(-11,1,5,1,X);
  for(const [x,s] of [[2,-1],[10,-1],[6,1],[13,1]]){const y=s<0?-5:2;z.rect(x-1,y+(s<0?1:0),4,3,R);z.rect(x,s<0?y:y+3,3,1,R);z.rect(x,s<0?y+1:y,2,3,M);z.pix(x+(s<0?0:1),s<0?y+1:y+2,W)}
  // hinten abgesägt: helles Holz mit Jahresring; Griff mit Lederband
  z.rect(-14,-2,2,5,R);z.rect(-14,-1,2,3,W);z.pix(-14,0,S);z.pix(-13,-1,V);
  z.rect(-10,-2,3,5,R);z.rect(-10,-1,3,3,L);z.pix(-9,-1,V);z.pix(-8,1,K);
  // Wurzelstock: schiefer Knollen aus drei Buckeln
  z.poly([[15,-3],[15,-8],[17,-11],[21,-12],[24,-11],[26,-8],[28,-6],[29,-3],[29,1],[27,4],[24,5],[21,7],[18,6],[16,3]],R);
  z.poly([[16,-3],[16,-8],[18,-10],[21,-11],[24,-10],[25,-7],[27,-5],[28,-3],[28,1],[26,3],[23,4],[21,6],[18,5],[17,2]],B);
  z.poly([[17,-7],[18,-9],[21,-10],[23,-9],[23,-6],[20,-4],[17,-5]],M);z.line(18,-8,21,-9,H);z.pix(19,-8,G);z.pix(20,-8,G);
  z.poly([[23,-4],[26,-4],[27,-1],[26,1],[23,0]],M);z.line(24,-4,26,-3,H);z.pix(25,-3,G);
  z.poly([[18,1],[21,0],[22,2],[21,5],[19,4]],M);z.line(19,1,20,1,H);z.pix(20,2,G);
  z.line(17,-3,21,-3,X);z.line(22,-3,22,0,X);z.line(23,2,26,2,X);z.line(18,0,20,-1,X);
  // abgeschnittene Wurzelenden, helles Holz
  z.rect(24,-9,2,3,S);z.pix(24,-9,V);z.rect(23,3,2,1,S);z.pix(23,3,W);z.rect(16,-7,1,2,S)}
});
