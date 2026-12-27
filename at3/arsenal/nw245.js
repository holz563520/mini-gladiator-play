// NW245 Danish War Sword (Zweihänder 1+). Vorbild: dänisches Kriegsschwert (Oakeshott XVIIIe), 15. Jh., Funde im Nationalmuseum Kopenhagen: sehr langer Griff mit Metallringen, birnenförmiger Knauf, zur Klinge geneigte Parierstange, dahinter ein auffällig schmaler ungeschärfter Klingenhals, dann erst die lange Rautenklinge.
AT3ARSENALBILD.neu('nw245',{
 satz:'Mostly handle. The rest is your problem.',
 spitze:57,
 flaechen:[[20,-3,37,7]],
 male(z,q){const R='#20242a',M='#9dabb1',H='#f0f7f6',D='#5b6a73',N='#7d8c94',E='#6d777d',S='#b9c4c6',W='#3f3027',V='#6b5140',X='#271c17',G='#a4acac';
  // Knauf: Birne aus Eisen, hinten dick, Nietknopf
  z.poly([[-26,-1],[-25,-3],[-23,-3],[-20,-2],[-20,3],[-23,4],[-25,4],[-26,2]],R);z.poly([[-25,-1],[-24,-2],[-23,-2],[-20,-1],[-20,2],[-23,3],[-24,3],[-25,2]],E);z.line(-24,-2,-22,-2,S);z.pix(-24,-1,S);z.line(-24,3,-22,2,D);z.pix(-26,0,G);
  // Griff: schlank und sehr lang, dunkles Leder, fünf schmale Eisenringe
  z.rect(-20,-2,31,5,R);z.rect(-20,-1,31,3,W);z.rect(-19,-1,29,1,V);z.rect(-19,1,29,1,X);
  for(const x of [-19,-12,-5,2,9]){z.rect(x,-1,1,3,G);z.pix(x,-1,H);z.pix(x,1,D)}
  // Parierstange: schlank, beide Arme zur Klinge geneigt
  z.poly([[10,-3],[11,-5],[14,-8],[17,-8],[17,-6],[14,-4],[14,5],[17,7],[17,9],[14,9],[11,6],[10,4]],R);
  z.rect(11,-3,2,7,E);z.line(11,-4,14,-7,S);z.line(12,-4,15,-7,E);z.line(11,4,14,7,E);z.line(12,4,15,7,D);z.line(11,-3,11,3,S);z.pix(16,-7,H);z.pix(16,8,D);
  // Klingenhals: kurz, schmal, ungeschärft
  z.rect(13,-2,8,5,R);z.rect(13,-1,8,3,N);z.rect(13,-1,8,1,S);z.rect(13,1,8,1,D);
  // Klinge: springt auf volle Breite, bleibt schmal, läuft spät in die Spitze
  z.rect(20,-3,22,7,R);z.rect(42,-2,8,5,R);z.rect(50,-1,5,3,R);z.pix(55,1,R);z.pix(55,-1,R);
  z.rect(21,-2,21,5,M);z.rect(42,-1,8,3,M);z.pix(20,-1,M);z.pix(20,0,M);z.pix(20,1,M);
  z.rect(21,-2,21,1,H);z.rect(42,-1,8,1,H);z.rect(50,0,7,1,H);z.rect(21,2,21,1,D);z.rect(42,1,8,1,D);
  // Mittelgrat, darunter Schatten
  z.line(20,0,49,0,S);z.line(21,1,41,1,N);
  // Marke des Klingenschmieds: kleines Kreuz im Kreis aus Messing
  z.pix(25,-1,'#d3a548');z.pix(25,1,'#d3a548');z.pix(24,0,'#d3a548');z.pix(26,0,'#d3a548')}
});
