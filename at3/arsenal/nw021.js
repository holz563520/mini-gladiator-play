// NW021 Copper Regret (Kurzschwert 0). Vorbild: die Schwerter aus dem Palast von Arslantepe (um 3300–3000 v. Chr.), die ältesten der Welt: Klinge, Schultern, Griff und Knauf flach aus einem Guss Arsenkupfer, Dreiecke im Griff. Dieses ist krumm geschlagen, mit Scharte und Grünspan.
AT3ARSENALBILD.neu('nw021',{
 satz:'The first sword ever made. The second was better.',
 spitze:38,
 flaechen:[[12,-8,26,13]],
 male(z,q){const R='#2a1712',M='#a4502f',L='#c4714a',H='#f3b98f',D='#74331f',X='#481f16',P='#5f9a83',p='#3f6f60';
  // Knauf: flacher Fächer, hinten rund, geht ohne Naht in den Griff über
  z.poly([[-13,-3],[-11,-5],[-8,-5],[-5,-2],[-5,3],[-8,6],[-11,6],[-13,4]],R);z.poly([[-12,-2],[-10,-4],[-8,-4],[-6,-1],[-6,2],[-8,5],[-10,5],[-12,3]],M);z.line(-12,-2,-10,-4,H);z.line(-10,-4,-8,-4,L);z.line(-10,4,-8,4,D);z.pix(-9,0,X);z.pix(-9,1,D);
  // Griff mit zwei eingetieften Dreiecken, darin Grünspan
  z.rect(-6,-2,13,5,R);z.rect(-6,-1,13,3,M);z.rect(-6,-1,13,1,L);z.rect(-6,1,13,1,D);for(const x of [-4,1]){z.pix(x,1,X);z.pix(x+1,0,X);z.pix(x+1,1,P);z.pix(x+2,1,X)}
  // Schultern: schmaler Halbmond, dahinter setzt die Klinge deutlich schmaler an
  z.poly([[5,-2],[7,-6],[10,-7],[11,-5],[11,6],[10,8],[7,7],[5,3]],R);z.poly([[6,-1],[8,-5],[10,-6],[10,7],[8,6],[6,2]],M);z.line(6,-1,8,-5,H);z.line(8,-5,9,-6,H);z.line(8,5,9,6,D);z.pix(8,-3,X);z.pix(8,4,X);z.pix(9,5,P);
  // Klinge: steigt schnurgerade schräg an, knickt einmal und kommt auf die Achse zurück
  const c=x=>x<25?-(x-10)*.24:-3.6+(x-25)*.3,h=x=>x<25?3.3-(x-10)*.05:2.5-(x-25)*.2;
  for(let x=11;x<=37;x++){const m=Math.round(c(x)),b=Math.max(0,Math.round(h(x)));z.rect(x,m-b-1,1,2*b+3,R)}
  for(let x=11;x<=37;x++){const m=Math.round(c(x)),b=Math.max(0,Math.round(h(x)));z.rect(x,m-b,1,2*b+1,M);if(b){z.rect(x,m+1,1,b,D);z.pix(x,m,L);z.pix(x,m-b,H)}else z.pix(x,m,H)}
  // Falte am Knick, eine Scharte unten, Grünspan im Winkel
  z.line(25,-6,25,-2,X);z.pix(24,-5,H);z.loch(18,1,2,2);z.pix(18,0,R);z.pix(19,0,R);z.pix(12,2,P);z.pix(13,2,p);z.pix(26,-1,P)}
});
