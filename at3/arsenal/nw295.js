// NW295 Falcon's Beak (Wurfaxt 5). Vorbild: frei nach den Vogelkopfmessern der Kota und Fang (Gabun, 19. Jh., Eisenklinge als Vogelkopf mit Schnabel). Der Falke, das Auge aus Messing, die Nackenfedern als Dornen und die Schäftung als Axt sind erfunden: Hält man den Stiel aufrecht, schaut der Falke nach vorn, und der Schnabel hackt.
AT3ARSENALBILD.neu('nw295',{
 satz:'It only ever looks at one man at a time.',
 spitze:32,
 flaechen:[[11,12,21,13],[24,-4,8,17]],
 male(z,q){const R='#14181d',M='#6f828f',L='#a9bcc6',H='#f7fdfe',D='#465663',B='#33475a',b='#567089',T='#1f2c39',G='#d9a23a',C='#fff0a4',c='#f2c65c',g='#8a5b1b',K='#3a2119',k='#6d4030',e='#efe6cf';
  // Stiel: dunkles Holz, Messinghülsen, Griff mit heller Rohhaut
  z.rect(-14,-2,32,5,R);z.rect(-13,-1,30,3,K);z.line(-13,-1,16,-1,k);
  for(let x=-8;x<4;x+=3){z.line(x,1,x+2,-1,e);z.pix(x+1,1,'#8d7a60')}
  for(const x of[-10,4]){z.rect(x-1,-2,4,5,R);z.rect(x,-2,2,5,G);z.pix(x,-2,C);z.pix(x+1,-2,c);z.line(x,2,x+1,2,g)}
  // Knauf: Kralle aus Messing um eine Kugel
  z.poly([[-19,-1],[-17,-3],[-13,-3],[-13,4],[-17,4],[-19,2]],R);z.rect(-17,-2,3,5,G);z.line(-17,-2,-15,-2,C);z.line(-17,2,-15,2,g);z.rect(-18,-1,2,3,R);z.pix(-17,0,'#b8322a');
  // Nackenfedern: drei Dornen nach hinten
  for(const[a,b2,x,y]of[[25,-3,19,-11],[20,-2,14,-10],[15,-2,8,-8]]){z.poly([[a+3,b2],[a+1,b2-4],[x,y],[a-3,b2-1],[a-3,b2+2]],R);z.poly([[a+2,b2],[a,b2-3],[x+2,y+1],[a-2,b2-1],[a-2,b2+1]],B);z.line(a,b2-3,x+2,y+1,L)}
  // Kopf: Scheitel vorn (rechts), Blick nach unten, Schnabel zur Hand hin gekrümmt
  z.poly([[11,-3],[24,-6],[29,-4],[32,0],[32,5],[30,10],[27,14],[27,18],[24,22],[19,25],[14,25],[11,22],[15,21],[17,19],[16,16],[17,13],[13,10],[11,5]],R);
  z.poly([[12,-2],[24,-5],[28,-3],[31,1],[31,5],[29,9],[26,13],[19,13],[14,9],[12,4]],M);
  // dunkle Haube
  z.poly([[17,-3],[24,-5],[28,-3],[31,1],[31,5],[29,9],[27,12],[24,12],[23,6],[20,2],[13,1],[12,-2]],B);z.line(17,-3,24,-4,b);z.line(24,-4,28,-2,b);z.line(20,0,25,1,b);z.line(15,-1,19,0,b);
  // geschliffener Scheitel
  z.line(28,-3,31,1,H);z.line(31,1,31,4,H);z.line(31,5,28,11,H);z.line(27,-3,30,1,L);
  // helle Wange mit Federkerben, dunkler Bartstreif
  z.poly([[13,2],[19,3],[21,6],[20,12],[17,12],[14,8]],L);for(const[x,y]of[[14,4],[17,4],[15,7],[19,6]]){z.pix(x,y,D);z.pix(x-1,y+1,D)}z.poly([[21,9],[23,11],[21,13],[16,12],[17,11]],T);
  // Schnabel: Wachshaut aus Messing, darunter blanker Stahl, Spitze unten
  z.poly([[19,13],[27,12],[27,15],[20,15]],R);z.poly([[19,13],[26,12],[26,14],[20,15]],G);z.line(21,13,26,12,C);z.pix(24,14,R);
  z.poly([[19,15],[26,15],[26,18],[23,21],[19,24],[14,24],[12,23],[16,21],[18,19],[18,17]],M);z.line(26,15,26,18,H);z.line(26,18,23,21,H);z.line(23,21,19,24,H);z.line(19,24,14,24,H);z.line(25,15,24,19,L);z.line(23,20,17,23,L);z.line(19,16,19,19,D);z.line(18,20,14,23,D);z.pix(12,23,H);
  // Auge
  z.rect(23,5,6,6,R);z.rect(24,5,4,6,G);z.rect(23,6,6,4,G);z.line(24,5,27,5,C);z.pix(23,6,C);z.line(24,10,27,10,g);z.pix(28,9,g);z.rect(25,7,2,2,R);z.pix(26,7,H)}
});
