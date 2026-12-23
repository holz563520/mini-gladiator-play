// NW284 Tomahawk (Wurfaxt 1). Vorbild: Handels-Tomahawk, Nordamerika, 18. Jh.: kleiner geschmiedeter Kopf mit rundem Schaftloch, schmaler, langer Klingenhals mit Kerbe am Ansatz, erst an der Schneide ausgestellt; kerzengerader Eschenstiel, der vorn aus dem Auge herausschaut.
AT3ARSENALBILD.neu('nw284',{
 satz:'Perfectly balanced. The man holding it is not.',
 spitze:29,
 flaechen:[[13,9,16,12]],
 male(z,q){const R='#1d2428',M='#87949a',N='#abb8bc',H='#eaf1ef',D='#525f66',S='#c0cbcc',O='#2a1b12',W='#c39a66',V='#e6c792',X='#8f683d',L='#7a3b2a',T='#a65a40';
  // Stiel: gerade, überall gleich dünn, steht vorn über
  z.rect(-17,-2,44,4,O);z.rect(-16,-1,42,2,W);z.line(-16,-1,25,-1,V);for(const x of [-13,-2,8,12])z.line(x,0,x+3,0,X);z.line(25,-1,25,0,X);
  // Lederband an der Hand, ein Ende hängt
  z.rect(-9,-2,9,4,O);z.rect(-8,-1,7,2,L);for(let x=-8;x<-1;x+=2)z.pix(x,-1,T);z.line(-9,2,-10,4,L);z.pix(-10,5,T);
  // rundes Auge um den Stiel
  z.poly([[16,-3],[18,-5],[22,-5],[24,-3],[24,3],[22,5],[18,5],[16,3]],R);z.poly([[17,-3],[18,-4],[22,-4],[23,-3],[23,3],[22,4],[18,4],[17,3]],M);z.line(18,-4,21,-4,H);z.line(17,-3,17,2,N);z.line(22,-2,22,3,D);
  // schmaler Hals, Kerbe hinten, Schneide weit ausgestellt
  z.poly([[17,4],[23,4],[23,8],[24,13],[26,17],[29,19],[29,20],[25,21],[17,21],[12,19],[12,18],[15,16],[17,12],[17,9],[15,8],[15,7],[17,6]],R);
  z.poly([[18,3],[22,3],[22,9],[23,14],[25,17],[28,19],[24,20],[17,20],[13,18],[16,16],[18,12],[18,8],[16,7],[18,6]],M);
  z.line(18,8,18,12,N);z.line(17,14,16,16,N);z.line(21,5,21,10,D);z.line(22,11,23,15,D);z.line(18,5,21,5,D);z.pix(19,9,N);z.pix(20,13,D);
  // Schneide: matter Schliff, davor blanke Kante
  z.line(15,17,18,18,S);z.line(18,18,24,18,S);z.line(24,18,26,18,S);z.line(13,18,17,19,H);z.line(17,19,24,19,H);z.line(24,19,28,19,H)}
});
