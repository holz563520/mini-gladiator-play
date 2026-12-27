// NW230 Lochaber Axe (Hellebarde 3). Vorbild: schottische Lochaber-Axt, 16. bis 18. Jh. (Royal Collection RCIN 94950: Blatt 48 × 16 cm, Schaft mit Ziernägeln; Lyon & Turnbull 2009: rückwärts eingerollter Haken): langes, bauchiges Blatt dicht am Schaft, unten spitz angelegt, oben eine Stoßspitze; aus dem Schaftende wächst der Haken, mit dem man Reiter vom Pferd holte. Dazu Schaftfedern, Ziernägel, Dorn am Fuß und ein Griff aus kariertem Wollstoff.
AT3ARSENALBILD.neu('nw230',{
 satz:'The hook gets him off the horse. The rest gets him off the payroll.',
 spitze:57,
 flaechen:[[18,2,39,14],[34,-13,14,12]],
 male(z,q){const R='#171b1f',M='#8797a0',N='#aebbc1',D='#53626b',K='#6c7c86',H='#f3f9f8',W='#6f4526',V='#a06c3c',X='#472a17',O='#1d130d',G='#5d6870',B='#d9b257',C='#8d6a28',T='#7c2f2a',U='#2f5140',Y='#d7b65c';
  // Dorn am Fuß, Zwinge
  z.poly([[-23,0],[-17,-2],[-17,3],[-23,1]],R);z.line(-22,0,-17,0,N);z.line(-20,1,-17,1,D);
  // Schaft: dunkle Eiche, am Fuß zwei Paar Ziernägel
  z.rect(-17,-2,65,5,O);z.rect(-16,-1,63,3,W);z.line(-16,-1,46,-1,V);z.line(-16,1,46,1,X);for(const x of[8,12])z.line(x,0,x+2,0,X);
  z.rect(-17,-2,4,5,R);z.rect(-16,-1,2,3,G);z.line(-16,-1,-15,-1,H);
  for(const x of[-12,-10]){z.pix(x,0,B);z.pix(x,1,C)}
  // Griff: karierter Wollstoff
  z.rect(-9,-2,17,5,O);z.rect(-8,-1,15,3,T);for(let x=-8;x<7;x+=4){z.rect(x,-1,2,3,U);z.pix(x+3,0,Y)}z.line(-8,1,6,1,'#4a1c1a');for(let x=-8;x<7;x+=4)z.rect(x,1,2,1,'#1d3529');
  // Haken: wächst aus dem Schaftende, rollt sich nach hinten ein
  z.poly([[42,-1],[44,-6],[43,-9],[40,-10],[37,-8],[36,-4],[34,-6],[35,-10],[38,-13],[43,-13],[47,-10],[48,-6],[48,-1]],R);
  z.poly([[44,-1],[46,-6],[45,-9],[42,-11],[39,-11],[37,-9],[36,-7],[37,-10],[39,-12],[43,-12],[46,-9],[47,-6],[47,-1]],K);
  z.line(47,-2,47,-7,D);z.line(46,-9,43,-12,N);z.line(43,-12,39,-12,H);z.line(38,-11,36,-9,H);z.pix(35,-8,H);z.pix(35,-7,H);z.line(45,-7,45,-2,N);
  // Blatt, Spalte für Spalte: Rücken folgt dem Schaft mit schmalem Spalt, Schneide bauchig, vorn zur Achse hoch
  const A=18,E=56,o=x=>x<21?3:x<24?4:x<44?5:x<48?4:x<50?2:x<52?1:0,u=x=>{const t=(x-A)/(E-A);return Math.round(3+11.5*Math.pow(Math.sin(Math.PI*Math.pow(t,.92)),.72)-3*t*t*t)};
  for(let x=A;x<=E;x++){const a=x>47&&x<52?o(x)-2:o(x)-1,b=Math.max(u(x),0);z.rect(x,a,1,b-a+2,R)}
  for(let x=A;x<=E;x++){const a=o(x),b=Math.max(u(x),0);if(x>54){z.pix(x,0,H);if(x<56)z.pix(x,1,H);continue}for(let y=a;y<=b;y++)z.pix(x,y,y===b?H:y===b-1&&b-a>3?N:y===b-3&&b-a>6?D:y===a?N:M)}
  z.rect(56,1,1,2,R);
  // Hohlkehle am Rücken, eingeschlagene Punktreihe
  z.line(26,7,43,7,K);for(let x=28;x<43;x+=3)z.pix(x,8,D);
  // zwei Tüllen um den Schaft mit groben Nieten, dazwischen Schaftfeder
  z.line(24,0,41,0,G);z.pix(30,0,H);z.pix(35,0,H);
  for(const x of[23,39]){z.rect(x,-3,6,10,R);z.rect(x+1,-2,4,8,G);z.line(x+1,-2,x+4,-2,H);z.line(x+1,-1,x+1,5,N);z.line(x+4,-1,x+4,5,D);z.pix(x+2,0,B);z.pix(x+3,5,B)}}
});
