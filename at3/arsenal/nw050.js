// NW050 Falx Minor (Gladius 3). Vorbild: einhändige Falx der Daker, Eisen, um 100 n. Chr. (Trajanssäule, Funde aus Grădiștea de Munte): schmale Klinge, zur Spitze hin nach unten gebogen, scharf nur an der Innenseite, Rille am Rücken; Holzgriff länger als die Klinge, keine Parierstange, nur Eisenzwinge und Schnurwicklung.
AT3ARSENALBILD.neu('nw050',{
 satz:'Sharp on the inside, like the people who swing it.',
 spitze:42,
 flaechen:[[16,-11,26,13]],
 male(z,q){const R='#23211f',M='#8e979b',H='#e2ebea',L='#bcc7ca',D='#5c666b',W='#8a5f38',V='#b58550',X='#5e3d22',T='#c9b07c',U='#8d7446',I='#6b757a';
  // Griff: langer Eschenstab, hinten leicht verdickt, damit er nicht aus der Hand rutscht
  z.poly([[-20,-3],[-17,-3],[-15,-2],[11,-2],[11,3],[-15,3],[-17,4],[-20,4]],R);z.poly([[-19,-2],[-17,-2],[-15,-1],[11,-1],[11,2],[-15,2],[-17,3],[-19,3]],W);
  z.line(-18,-2,-16,-1,V);z.line(-15,-1,8,-1,V);z.line(-15,1,8,1,X);z.line(-19,2,-17,2,X);z.line(-13,0,-10,0,X);z.pix(-18,0,V);
  // Schnurwicklung vor der Zwinge, schräg gelegt
  z.rect(1,-2,7,5,R);z.rect(1,-1,7,3,U);for(let x=1;x<8;x+=3){z.line(x,1,x+1,1,T);z.line(x,0,x+1,0,T);z.line(x,-1,x+1,-1,'#e6d3a0')}z.pix(3,1,X);z.pix(6,1,X)
  // Klinge: steigt an, biegt sich nach unten zur Spitze
  z.poly([[10,-3],[14,-4],[20,-7],[26,-10],[31,-11],[35,-10],[39,-7],[41,-4],[42,-1],[42,1],[41,2],[40,0],[38,-2],[35,-4],[31,-5],[27,-4],[21,-1],[15,3],[10,3]],R);
  z.poly([[10,-2],[14,-3],[20,-6],[26,-9],[31,-10],[35,-9],[38,-7],[40,-4],[41,0],[40,0],[39,-3],[36,-5],[31,-6],[27,-5],[21,-2],[15,2],[10,2]],H);z.pix(41,0,R);
  z.poly([[10,-2],[14,-3],[20,-6],[26,-9],[31,-10],[35,-9],[38,-7],[40,-4],[40,-3],[39,-4],[36,-6],[31,-7],[27,-6],[21,-3],[15,1],[10,2]],M);
  // Rücken im Licht, Rille darunter, Rost am Ansatz
  z.line(14,-3,20,-6,L);z.line(20,-6,26,-9,L);z.line(26,-9,30,-10,L);z.line(31,-10,34,-10,L);
  z.line(14,-1,20,-4,D);z.line(20,-4,26,-7,D);z.line(27,-8,34,-8,D);z.line(35,-8,37,-6,D);z.pix(12,1,'#7a5a44');z.pix(13,0,'#7a5a44');z.pix(12,0,D);
  // Zwinge aus Eisen mit Niet
  z.rect(8,-3,4,7,R);z.rect(9,-2,2,5,I);z.line(9,-2,10,-2,L);z.pix(9,0,H)}
});
