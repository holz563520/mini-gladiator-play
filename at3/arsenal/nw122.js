// NW122 Femur (Keule 0+). Vorbild: Oberschenkelknochen eines Ochsen oder Auerochsen: runder, kräftiger Schaft, am Knie zwei dicke Gelenkrollen mit tiefer Kerbe dazwischen (hier der Schlagkopf), an der Hüfte die runde Gelenkkugel auf schrägem Hals und daneben der eckige Rollhügel. Benagt, gesprungen und schlecht abgeputzt, der Griff mit einem Streifen Rohhaut umwickelt.
AT3ARSENALBILD.neu('nw122',{
 satz:'Previous owner weighed two tons and also lost.',
 spitze:29,
 flaechen:[[15,-10,14,21]],
 male(z,q){const R='#241a12',B='#d3c199',H='#f1e6c6',W='#fffbea',S='#a88f66',D='#7b6242',F='#8f2f28',f='#c65a48',L='#7a4a2c',l='#a87344',k='#4b2c1a',
   kreis=(x,y,r,c)=>{for(let v=-r;v<=r;v++){const w=Math.floor(Math.sqrt((r+.3)*(r+.3)-v*v));z.rect(x-w,y+v,2*w+1,1,c)}};
  // Schaft: in der Mitte schlank, zu beiden Enden weiter
  z.poly([[-12,-3],[-6,-3],[2,-3],[9,-3],[15,-6],[19,-7],[19,8],[15,6],[9,3],[2,3],[-6,3],[-12,4]],R);
  z.poly([[-12,-2],[-6,-2],[2,-2],[10,-2],[16,-5],[19,-6],[19,7],[16,5],[10,2],[2,2],[-6,2],[-12,3]],B);
  z.line(2,-2,10,-2,H);z.line(10,-2,16,-5,H);z.line(3,-1,11,-1,W);z.line(2,1,10,1,S);z.line(11,2,16,4,S);z.line(3,0,13,0,B);
  // Hüftende hinten: Gelenkkugel auf dem Hals nach oben, Rollhügel nach unten
  z.poly([[-13,-1],[-16,-3],[-13,-6],[-10,-3]],R);kreis(-15,-5,3,R);kreis(-15,-5,2,B);z.rect(-16,-7,2,1,W);z.pix(-17,-6,W);z.pix(-16,-6,H);z.line(-14,-3,-13,-4,S);z.pix(-15,-4,D);z.line(-13,-2,-12,-3,B);
  z.poly([[-17,0],[-12,-1],[-10,3],[-12,6],[-16,5]],R);z.poly([[-16,1],[-12,0],[-11,3],[-12,5],[-15,4]],B);z.line(-15,1,-13,1,H);z.line(-15,4,-12,4,S);z.pix(-14,3,D);
  // Rohhaut um den Griff, ein Ende steht ab
  z.rect(-9,-4,11,8,R);z.rect(-8,-3,9,6,L);for(let x=-8;x<1;x+=3){z.line(x,2,x+2,-3,l);z.line(x+1,2,x+2,0,k)}z.line(-1,3,1,6,R);z.line(0,3,2,6,R);z.line(0,3,1,5,l);
  // Knieende: zwei Gelenkrollen, dazwischen die Kerbe
  kreis(23,-5,5,R);kreis(23,5,5,R);z.rect(17,-4,7,9,R);
  kreis(23,-5,4,B);kreis(23,5,4,B);z.rect(17,-4,5,9,B);
  z.line(21,-9,24,-9,H);z.rect(20,-8,4,2,H);z.rect(20,-8,2,1,W);z.pix(19,-6,W);z.line(26,-6,26,-3,S);z.line(23,-2,25,-2,S);z.line(27,-6,27,-4,D);
  z.rect(20,2,4,2,H);z.pix(20,2,W);z.pix(21,2,W);z.line(26,4,26,7,S);z.line(20,8,25,8,S);z.line(21,9,24,9,D);z.line(27,4,27,6,D);
  z.rect(24,-1,5,2,R);z.line(21,0,24,0,D);z.pix(20,0,S);
  // Bissspuren, Sprung im Schaft, eingetrocknete Fleischreste
  for(const [x,y] of [[13,-3],[15,-4],[17,-5]]){z.pix(x,y,D);z.pix(x,y+1,S)}
  z.line(5,-2,7,0,D);z.line(7,0,11,1,D);z.pix(9,0,S);
  z.rect(16,2,3,2,F);z.pix(16,2,f);z.pix(18,4,F);z.pix(15,3,F);z.pix(24,-7,F);z.pix(25,-6,F);z.pix(-12,2,F);z.pix(-13,3,F)}
});
