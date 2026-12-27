// NW092 Saddle Axe (Axt 3+). Vorbild: Reiteraxt aus Deutschland, 16. Jh.: ganz aus Eisen, dünner Stiel mit Scheibe über dem Griff, gerade Schneide mit spitzen Ecken und Dreipass-Durchbruch, im Nacken ein vierkantiger Hammer, seitlich ein langer Federhaken zum Einhängen am Sattel.
AT3ARSENALBILD.neu('nw092',{
 satz:'Hangs from the saddle. The saddle had an owner.',
 spitze:32,
 flaechen:[[13,8,19,13],[19,-15,12,6]],
 male(z,q){const R='#1a2026',M='#83929b',N='#a9b7bd',H='#f1f8f7',D='#4d5b65',E='#5f6d77',G='#c8963e',C='#f1cf80',S='#7b5929',L='#2c3e58',T='#4d6a8e',X='#18243a';
  // Eisenstiel: dünn, hinten Knopf aus Messing
  z.rect(-15,-1,46,4,R);z.rect(-15,-2,46,1,R);z.rect(-14,-1,44,3,E);z.rect(-14,-1,44,1,N);z.rect(-14,1,44,1,D);
  z.poly([[-18,-1],[-17,-3],[-14,-3],[-13,-2],[-13,3],[-14,4],[-17,4],[-18,2]],R);z.rect(-17,-1,3,3,G);z.rect(-16,-2,2,5,G);z.rect(-17,-1,2,1,C);z.pix(-15,2,S);
  // Griff: blaues Leder mit Messingdraht, davor eine Scheibe
  z.rect(-12,-2,19,5,R);z.rect(-12,-1,19,3,L);z.rect(-12,-1,19,1,T);z.rect(-12,1,19,1,X);for(let x=-11;x<6;x+=4){z.pix(x,1,G);z.pix(x+1,0,G);z.pix(x+2,-1,C)}
  z.rect(6,-4,4,9,R);z.rect(7,-3,2,7,G);z.rect(7,-3,1,7,C);z.pix(8,3,S);
  // Federhaken: am Kopf vernietet, läuft zurück, Ende aufgebogen
  z.poly([[20,-3],[19,-6],[11,-6],[10,-8],[8,-8],[8,-6],[10,-3],[17,-3],[17,-1],[20,-1]],R);z.line(18,-2,18,-4,N);z.line(10,-5,18,-5,N);z.line(9,-7,10,-5,H);z.line(11,-4,17,-4,D);
  // Hammer im Nacken: Hals, vierkantiger Kopf
  z.rect(22,-9,6,7,R);z.rect(23,-9,4,6,M);z.rect(23,-9,1,6,N);z.rect(26,-9,1,6,D);
  z.rect(20,-14,10,6,R);z.rect(21,-13,8,4,M);z.rect(21,-13,8,1,H);z.rect(21,-12,1,3,N);z.rect(28,-12,1,3,D);z.rect(21,-10,8,1,D);z.pix(24,-13,N);z.pix(27,-13,N);
  // Klinge: schmaler Hals, dann zwei Zacken, Schneide mit spitzen Ecken
  z.poly([[21,3],[29,3],[28,6],[30,8],[29,10],[32,16],[32,18],[29,20],[23,21],[17,20],[13,18],[13,17],[18,14],[21,10],[20,8],[22,6]],R);
  z.poly([[22,3],[28,3],[27,6],[29,8],[28,10],[31,17],[28,19],[23,20],[18,19],[14,17],[19,14],[22,10],[21,8],[23,6]],M);
  z.line(22,4,22,6,N);z.line(23,7,22,10,N);z.line(22,11,19,14,N);z.line(18,15,15,17,N);z.line(27,4,27,6,D);z.line(28,8,27,10,D);z.line(28,11,30,16,D);
  // Dreipass, ganz durchbrochen
  z.rect(23,12,4,3,R);z.rect(24,11,2,5,R);z.loch(24,13,2,1);z.loch(24,12,1,1);z.pix(22,13,R);z.pix(27,13,R);
  // geschliffene Schneide
  z.line(16,17,20,18,N);z.line(20,18,27,18,N);z.line(27,18,30,17,N);z.line(14,17,18,19,H);z.line(18,19,28,19,H);z.line(28,19,31,17,H);z.pix(31,16,H);
  // Auge mit Messingbändern
  z.rect(20,-3,10,7,R);z.rect(21,-2,8,5,M);z.rect(21,-2,8,1,H);z.rect(21,2,8,1,D);z.rect(22,-2,1,5,G);z.rect(27,-2,1,5,G);z.pix(22,-2,C);z.pix(27,-2,C);z.rect(24,0,2,1,R);z.rect(29,-1,2,3,G);z.pix(29,-1,C)}
});
