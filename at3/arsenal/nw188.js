// NW188 Assegai (Speer 2+). Vorbild: Speere der Nguni-Völker, südliches Afrika, 19. Jh.: langes, schmales Eisenblatt mit erhabener Mittelrippe, das in einen dünnen Eisenhals ausläuft; der Hals ist in einen fingerdünnen Holzschaft eingebrannt und mit nasser Kuhhaut umwickelt, die beim Trocknen schrumpft. Hinten wird der Schaft wieder dicker, damit er ausgewogen fliegt.
AT3ARSENALBILD.neu('nw188',{
 satz:'Light enough to carry two. Most people only need one.',
 spitze:50,
 flaechen:[[25,-4,25,9]],
 male(z,q){const R='#1f1712',W='#6d3f25',V='#a5683d',S='#472716',M='#8d9aa0',L='#b9c5c9',H='#f1f7f6',D='#4f5d64',F='#e4d5b4',B='#5b3a24',C='#a98c62';
  // Schaft: dunkles Hartholz, nur drei Bildpunkte dünn, hinten kolbenförmig verdickt
  z.poly([[-24,-2],[-19,-2],[-14,-1],[21,-1],[21,2],[-14,2],[-19,3],[-24,3]],R);
  z.poly([[-23,-1],[-19,-1],[-15,0],[-15,1],[-19,2],[-23,2]],W);z.line(-15,0,20,0,W);z.line(-23,-1,-19,-1,V);z.line(-23,1,-19,1,S);
  for(const x of [-13,-8,6,12])z.line(x,0,x+2,0,V);
  // Griff: geflochtenes Gras
  z.rect(-5,-2,10,5,R);z.rect(-4,-1,8,3,C);for(let x=-4;x<4;x+=2){z.pix(x,-1,F);z.pix(x+1,0,F);z.pix(x,1,B)}
  // Hülle aus Kuhhaut mit Haar: helles Fell, dunkle Flecken, vorn und hinten geschnürt
  z.rect(10,-2,10,5,R);z.rect(11,-1,8,3,F);z.pix(12,-1,B);z.pix(13,-1,B);z.pix(13,0,B);z.pix(16,1,B);z.pix(17,1,B);z.pix(17,0,B);z.line(11,1,14,1,C);z.line(10,-1,10,1,C);z.line(19,-1,19,1,C);
  // Eisenhals
  z.rect(20,-1,8,3,R);z.line(20,0,28,0,L);z.pix(22,0,H);
  // Blatt: größte Breite im hinteren Drittel, dann lang und gleichmäßig zur Spitze
  const u=[1,2,3,4,4,4,4,3,3,3,3,3,2,2,2,2,2,1,1,1,1,1,0,0];
  u.forEach((h,i)=>z.rect(26+i,-h,1,2*h+1,R));z.rect(26+u.length-1,0,1,1,H);
  u.forEach((h,i)=>{const x=26+i,k=h-1;for(let y=-k;y<=k;y++)z.pix(x,y,y===-k?H:y<0?M:y===k?L:D)});
  // Mittelrippe: Licht oben, Schatten darunter
  z.line(27,0,49,0,H);z.line(29,1,42,1,D);z.pix(33,-1,D);z.pix(31,1,'#7d5a44')}
});
