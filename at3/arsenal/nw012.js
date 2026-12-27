// NW012 Swordbreaker (Dolch 3+). Vorbild: Klingenbrecher, Italien um 1600 (Wallace Collection, Met): schwerer Linkhanddolch, dessen Rücken in tiefe Zähne geschlitzt ist; die gefangene Klinge wird zwischen zwei Zähnen verdreht. Gerade Schneide unten, Parierstange mit Ring, Griff mit Drahtwicklung, Birnenknauf.
// Regel 9: Die Klinge ist samt Zähnen 11 hoch, weil der Kamm das ganze Erkennungszeichen ist; das eigentliche Blatt darunter bleibt 5 hoch.
AT3ARSENALBILD.neu('nw012',{
 satz:'A comb for swords. They come out shorter.',
 spitze:28,
 flaechen:[[10,-8,18,12]],
 male(z,q){const R='#191b1e',M='#8e9ca3',L='#bccace',H='#f3f9f8',D='#55636b',T='#353f46',G='#b98d42',C='#f0d58c',S='#74561f',W='#5b2a2c',V='#8a4442',X='#371a1d',N='#cfc7ae';
  // Knauf: kleine Birne aus Eisen mit Messingknopf
  z.poly([[-14,-2],[-12,-4],[-9,-3],[-7,-2],[-7,3],[-9,4],[-12,5],[-14,3]],R);z.rect(-13,-2,2,5,M);z.rect(-11,-3,2,7,M);z.rect(-9,-1,2,3,D);z.pix(-12,-2,H);z.pix(-11,-3,L);z.pix(-10,-3,L);z.rect(-12,2,3,1,D);z.pix(-10,3,T);z.pix(-14,0,C);z.pix(-15,0,S);
  // Griff: weinrotes Leder, Silberdraht im Zickzack
  z.rect(-7,-2,13,5,R);z.rect(-7,-1,12,3,W);z.line(-7,-1,4,-1,V);z.line(-7,1,4,1,X);for(let x=-6;x<4;x+=3){z.pix(x,1,N);z.pix(x+1,0,N);z.pix(x+2,-1,H)}
  // Blatt: ein schmaler Streifen auf der Achse, Schneide unten
  z.poly([[8,-2],[23,-2],[28,0],[28,1],[23,4],[8,4]],R);z.rect(9,-1,14,4,M);z.poly([[22,-1],[26,0],[27,1],[22,3]],M);z.line(9,0,23,0,D);z.line(10,1,23,1,L);z.line(9,2,23,2,H);z.line(24,2,27,0,H);
  // Zähne: fünf Zinken, dazwischen ist wirklich Luft; heller Rücken, dunkle Fangkante
  for(let i=0;i<5;i++){const x=9+i*3+(i>2?1:0),h=i===4?5:7;z.rect(x,-h,2,h,R);z.line(x,-h,x,0,i===4?L:H);z.line(x+1,1-h,x+1,-1,D);z.pix(x,0,M)}
  // Parierstange: dünn, Enden zur Klinge gebogen, darüber der Seitenring
  z.rect(5,-6,4,13,R);z.rect(7,-7,4,3,R);z.rect(7,5,4,3,R);z.rect(6,-5,2,11,M);z.line(6,-5,6,5,L);z.line(7,-4,7,5,D);z.rect(8,-6,2,1,L);z.rect(7,-6,1,1,H);z.rect(8,6,2,1,M);z.rect(7,6,1,1,L);
  z.rect(5,-2,4,5,R);z.rect(6,-1,2,3,G);z.pix(6,-1,C);z.pix(7,1,S)}
});
