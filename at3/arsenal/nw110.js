// NW110 Executioner's Twin (Doppelaxt 3). Vorbild: deutsche Richtbeile, 16.–19. Jh. (Klinge im Stadtmuseum Hagen: Schneide 27 cm): Blatt mit langer, schnurgerader, deutlich abgesetzter Schneide, der Bart zur Hand hin weit ausgezogen, Loch zum Aufhängen; hier erfunden als Zwilling mit zwei Blättern. Schwarzes Schmiedeeisen, nur die Schneiden sind blank, eine Strichliste ist eingeritzt.
AT3ARSENALBILD.neu('nw110',{
 satz:'The scratches are not decoration. They are bookkeeping.',
 spitze:36,
 flaechen:[[10,13,26,7],[10,-19,26,7]],
 male(z,q){const R='#131416',M='#41474c',L='#68727a',D='#2b2f33',H='#f0f5f4',B='#aab5b9',W='#a87f4e',V='#cda670',X='#755331',K='#2a2422',k='#574a44',T='#8b969c';
  // Stiel: helle Esche, schwarzes Leder für die Hand, Eisenkappe
  z.poly([[-17,-3],[-13,-3],[-13,-2],[34,-2],[34,3],[-13,3],[-13,4],[-17,4]],R);z.rect(-16,-2,3,5,M);z.rect(-16,-2,3,1,L);
  z.rect(-12,-1,45,3,W);z.rect(-12,-1,45,1,V);z.rect(-12,1,45,1,X);z.pix(9,0,X);z.pix(10,0,X);z.pix(-10,0,X);
  z.rect(-7,-1,13,3,K);for(let x=-6;x<6;x+=3)z.line(x,1,x+1,-1,k);
  for(const s of[1,-1]){const o=s<0,r=(x,y,b,h,f)=>z.rect(x,o?-y-h+1:y,b,h,f);
   // Blatt Reihe für Reihe [Reihe, von, bis]: schmaler Hals, vorn fast gerade, hinten zieht der Bart zur Hand; eckige Ecken
   const P=[[3,24,28],[4,24,28],[5,24,28],[6,24,28],[7,24,28],[8,23,28],[9,22,29],[10,20,30],[11,18,31],[12,15,32],[13,12,33],[14,11,34],[15,11,34],[16,11,34],[17,11,34],[18,11,34]];
   for(const[y,a,b]of P){r(a-1,y,b-a+3,1,R);r(a,y-1,b-a+1,3,R)}
   for(const[y,a,b]of P){r(a,y,b-a+1,1,M);if(y<16){z.pix(a,s*y,L);z.pix(b,s*y,D)}}
   r(10,19,26,1,R);r(15,12,3,1,L);r(12,13,3,1,L);r(26,4,1,6,L);
   // abgesetzte Schneide: Kante, Fase, blanker Stahl
   r(11,16,24,1,D);r(11,17,24,1,B);r(11,18,24,1,H);
   // Loch zum Aufhängen
   r(17,12,4,4,D);z.loch(18,o?-14:13,2,2);
   // Strichliste: oben vier, unten fünf mit Querstrich
   if(!o)r(23,13,8,1,L);for(let x=24;x<31;x+=2)r(x,12,1,3,T)}
  // Haus und Federn am Stiel mit Nieten
  z.rect(13,-2,9,5,R);z.rect(14,-1,8,3,M);z.rect(14,-1,8,1,L);z.pix(15,0,T);z.pix(18,0,T);
  z.rect(21,-3,11,7,R);z.rect(22,-2,9,5,M);z.rect(22,-2,9,1,L);z.rect(22,2,9,1,D);z.rect(30,-1,1,4,D);z.rect(25,0,3,1,D)}
});
