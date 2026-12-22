// NW063 Spatha (Langschwert 1). Vorbild: Reiterschwert, 2.–4. Jh.: lange Klinge mit gleichlaufenden Schneiden, zwei Hohlkehlen und kurzer Spitze; Heft ganz aus Bein: eiförmiger Knauf, gerillter Griff, halbmondförmiges Stichblatt.
AT3ARSENALBILD.neu('nw063',{
 satz:'Made for horsemen. Horse not included.',
 spitze:50,
 flaechen:[[13,-3,37,7]],
 male(z,q){const R='#2b2724',M='#a9b4b6',H='#eef5f4',D='#66747a',K='#7f8d92',B='#e6d9b4',C='#fffaea',S='#b39c6c',T='#86704a',G='#b8863c';
  // Knauf: Ei aus Bein, quer zur Klinge, hinten der Bronzeniet
  z.rect(-16,-1,2,3,G);z.poly([[-13,-5],[-10,-5],[-8,-3],[-8,4],[-10,6],[-13,6],[-15,4],[-15,-3]],R);z.poly([[-13,-4],[-10,-4],[-9,-3],[-9,4],[-10,5],[-13,5],[-14,4],[-14,-3]],B);
  z.line(-13,-4,-11,-4,C);z.line(-14,-3,-14,0,C);z.line(-13,4,-11,4,S);z.line(-10,-2,-10,3,S);
  // Griff: Bein, schräg gerillt
  z.rect(-8,-2,14,5,R);z.rect(-8,-1,14,3,B);for(let x=-7;x<6;x+=3){z.line(x,-1,x+1,1,T);z.pix(x+1,-1,C)}
  // Stichblatt: Halbmond, die flache Seite zur Klinge, zwei Ritzlinien
  z.poly([[5,-3],[7,-6],[10,-8],[13,-8],[13,9],[10,9],[7,7],[5,4]],R);z.poly([[6,-3],[8,-6],[10,-7],[12,-7],[12,8],[10,8],[8,7],[6,4]],B);
  z.line(6,-2,8,-5,C);z.line(8,-5,10,-7,C);z.line(8,5,10,7,S);z.line(10,-5,10,6,S);z.line(11,-7,11,7,C);
  // Klinge: Schneiden gleichlaufend, kurze Spitze
  z.poly([[13,-3],[43,-3],[47,-2],[50,0],[50,1],[47,3],[43,4],[13,4]],R);z.poly([[13,-2],[43,-2],[47,-1],[49,0],[49,1],[47,2],[43,3],[13,3]],M);
  z.line(13,-2,43,-2,H);z.line(44,-1,49,0,H);z.line(13,2,43,2,D);z.line(44,1,47,1,D);
  // zwei Hohlkehlen, dazwischen der Steg
  z.line(13,-1,38,-1,K);z.line(13,1,38,1,K);z.line(13,0,42,0,H);
  // Schmiedezeichen
  z.rect(16,-1,1,3,G);z.rect(18,-1,1,3,G)}
});
