// NW041 Rudis with a Nail (Gladius 0). Vorbild: hölzerne Übungsschwerter der Römer (Funde aus Oberaden und Carlisle), aus einem Stück geschnitzt, in der Form des Gladius mit rundem Knauf und dicker Glocke; eine rudis bekam auch, wer aus der Arena entlassen wurde. Der rostige Nagel ist erfunden: Er steckt schief in der stumpfen Spitze, das gerissene Blatt hält ein Strick.
AT3ARSENALBILD.neu('nw041',{
 satz:'They gave him his freedom. He added a nail and came back.',
 spitze:42,
 flaechen:[[12,-5,30,11]],
 male(z,q){const R='#2b1a10',W='#b98a52',V='#dcb279',D='#7c5229',X='#54351b',S='#c9b586',s='#85704a',E='#8f4a26',H='#c97a45',N='#4a2516',K='#b9a79a';
  // Knauf: runde Holzkugel, eine Seite abgestoßen
  z.poly([[-13,-4],[-9,-4],[-7,-2],[-7,3],[-9,5],[-12,5],[-14,2],[-14,-1]],R);z.poly([[-12,-3],[-9,-3],[-8,-1],[-8,2],[-9,4],[-12,4],[-13,1],[-13,-1]],W);z.line(-12,-3,-10,-3,V);z.line(-13,-1,-13,0,V);z.line(-12,3,-9,3,D);z.pix(-9,1,D);z.pix(-11,0,X);z.pix(-10,1,D);
  // Griff: vom Schweiß dunkel, mit drei Kerben für die Finger
  z.rect(-7,-2,13,5,R);z.rect(-7,-1,13,3,D);z.line(-7,-1,5,-1,W);for(const x of [-4,-1,2]){z.pix(x,1,R);z.pix(x,-1,D)}z.line(-6,1,-5,1,X);
  // Glocke: dickes Querholz, unten ein Stück abgeplatzt
  z.poly([[6,-6],[10,-6],[11,-5],[11,5],[9,4],[8,6],[6,6]],R);z.rect(7,-5,3,9,W);z.rect(7,-5,1,10,V);z.rect(9,-4,1,7,D);z.pix(8,4,'#e2bd85');z.pix(9,3,'#e2bd85');z.pix(8,-3,D);
  // Blatt: gerades Holz mit stumpfer runder Spitze, zwei Kerben vom Üben
  z.poly([[11,-4],[30,-4],[32,-2],[32,3],[30,5],[11,5]],R);
  z.poly([[11,-3],[29,-3],[31,-1],[31,2],[29,4],[11,4]],W);
  // Licht oben, Schatten unten, flacher Mittelgrat
  z.line(11,-3,28,-3,V);z.line(29,-2,30,-1,V);z.line(11,3,28,3,D);z.pix(29,2,D);z.pix(30,1,D);z.line(12,0,24,0,D);z.line(12,-1,24,-1,V);z.pix(13,2,D);z.pix(14,2,D);z.line(26,-2,28,-2,D);
  for(const [x,y] of [[15,-3],[27,3]]){z.rect(x,y,2,1,R);z.pix(x,y<0?-2:2,X)}
  // Riss vom Nagel bis zum Strick, der das Blatt zusammenhält, unten das lose Ende
  z.line(24,1,28,0,X);z.rect(28,-1,3,3,R);z.pix(28,-1,X);
  z.rect(18,-5,5,11,R);z.rect(19,-4,3,9,s);for(let y=-4;y<5;y+=3){z.pix(19,y+1,S);z.pix(20,y,S);z.pix(21,y,S);z.pix(20,y+1,S)}z.line(20,6,19,8,R);z.line(21,6,20,8,S);z.pix(19,9,S);
  // Nagel: lang, geschmiedet, rostig, ragt weit aus der Spitze; sie sitzt auf der Achse
  z.poly([[31,-2],[37,-2],[42,0],[42,1],[37,2],[31,2]],R);z.rect(29,-1,9,2,E);z.line(30,-1,37,-1,'#d99a6c');z.line(38,0,41,0,K);z.pix(33,0,N);z.pix(35,0,N);z.pix(37,-1,K);z.pix(41,0,'#e3dad3');
  // Rost, der ins Holz gelaufen ist
  z.pix(27,-1,E);z.pix(28,2,E);z.pix(29,2,'#7a2a1c');z.pix(29,3,'#7a2a1c')}
});
