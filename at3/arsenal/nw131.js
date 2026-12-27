// NW131 Leangle (Keule 3). Vorbild: leangle der Dja Dja Wurrung, Victoria, Australien, 19. Jh. (British Museum Oc.1192, 67,5 × 24 cm; Museums Victoria): aus einem jungen Baum samt Wurzel geschnitzt, langer gerader Stiel, der Kopf knickt fast im rechten Winkel ab und läuft spitz aus, Ecke außen rund, Kopf flach; Griff mit umlaufenden Rillen, darüber Fischgrätmuster. Der Haken schlägt um einen Schild herum.
AT3ARSENALBILD.neu('nw131',{
 satz:'Knocks politely around the corner of your shield.',
 spitze:29,
 flaechen:[[17,-5,12,23]],
 male(z,q){const R='#1c0f0a',K='#6e3a22',W='#95532f',H='#c47c48',G='#e9b27c',D='#4a2415',O='#a8432a',B='#ead9b4',b='#b59f78';
  // Umriss: Stiel, runder Ellbogen, spitzer Haken nach vorn
  z.poly([[-13,-2],[8,-2],[15,-3],[20,-5],[25,-5],[29,-1],[29,5],[28,10],[25,15],[19,19],[17,18],[18,14],[19,9],[18,5],[14,3],[8,2],[-13,2]],R);
  z.poly([[-12,-1],[8,-1],[15,-2],[20,-4],[25,-4],[28,0],[28,5],[27,10],[24,14],[19,17],[18,17],[20,13],[20,8],[19,4],[14,2],[8,1],[-12,1]],W);
  // Licht oben und auf der Außenkante, Schatten in der Innenecke
  z.line(1,-1,8,-1,H);z.line(9,-1,15,-2,H);z.line(16,-3,20,-4,G);z.line(20,-4,24,-3,G);z.line(25,-2,27,0,H);z.line(27,1,27,5,H);z.line(26,8,25,11,H);z.line(24,13,20,16,H);
  z.line(1,1,8,1,D);z.line(9,1,14,2,D);z.line(15,2,18,4,D);z.line(19,5,20,8,D);z.line(20,9,19,14,D);z.pix(18,17,G);z.pix(19,16,G);
  // Maserung folgt der Wurzel um die Ecke
  z.line(5,0,14,0,K);z.line(15,0,20,0,K);z.line(21,1,23,4,K);z.line(23,5,23,9,K);z.line(22,10,21,13,K);z.line(17,-2,22,-2,K);
  // Kopf: eine Doppellinie aus Pfeifenton und Ocker läuft um die Ecke, darunter ein Querband
  z.line(20,-1,24,3,B);z.line(24,3,24,8,B);z.line(21,-2,25,2,O);z.line(25,3,25,8,O);for(const[x,y]of[[21,0],[23,2],[24,5],[24,7]])z.pix(x,y,b);
  z.line(21,10,25,10,O);z.line(21,11,25,11,B);z.pix(21,11,b);
  // eine alte Scharte an der Spitze
  z.pix(23,14,R);
  // Fischgrätmuster über dem Griff
  for(let x=2;x<9;x+=3){z.pix(x,-1,B);z.pix(x+1,0,B);z.pix(x,1,b)}
  // Griff: umlaufende Rillen, am Ende ein dicker Wulst gegen Abrutschen
  for(let x=-12;x<1;x+=2){z.line(x,-1,x,1,D);z.pix(x+1,-1,H)}z.rect(-7,-1,2,3,O);z.pix(-7,-1,'#cf6a44');
  z.poly([[-16,-1],[-15,-3],[-13,-3],[-12,-2],[-12,2],[-13,3],[-15,3],[-16,1]],R);z.rect(-15,-2,3,5,K);z.line(-15,-2,-13,-2,H);z.pix(-15,-1,H);z.line(-14,2,-13,2,D)}
});
