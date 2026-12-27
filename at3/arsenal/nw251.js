// NW251 Zhanmadao (Zweihänder 3). Vorbild: „Pferdehacker“ der Song-Zeit, 1072 in den kaiserlichen Werkstätten bestellt: gerade, einschneidige Klinge, vorn steil abgeschrägt, dicker Rücken, gefaltetes Eisen mit eingesetzter Stahlschneide (Muster wie ein Schildkrötenpanzer), kleine Eisenscheibe als Parier, langer Griff in rotem und gelbem Leder, großer offener Ring als Knauf mit blauem Band.
AT3ARSENALBILD.neu('nw251',{
 satz:'Made for chopping horses. Riders are included.',
 spitze:55,
 flaechen:[[14,-5,41,9]],
 male(z,q){const R='#191d22',M='#8f9ca4',L='#b9c6cb',H='#f6fbf8',D='#5b6871',S='#75838c',E='#4b555d',F='#a3afb4',B='#8f2f26',V='#c0503c',Y='#d9a441',y='#96692a',O='#22100d',C='#2f5f94',c='#5f95c9';
  // Klinge: gerader dicker Rücken oben, Schneide unten, Ort steil abgeschrägt
  z.poly([[8,-5],[47,-5],[49,-4],[55,1],[55,2],[53,3],[8,3]],R);z.poly([[8,-4],[47,-4],[54,1],[53,2],[8,2]],M);
  z.line(8,-4,47,-4,F);z.line(8,-3,47,-3,D);z.line(48,-3,53,1,H);z.line(47,-3,51,1,L);
  // gefalteter Leib: Wabenmuster, darunter die Härtelinie und die helle Stahlschneide
  for(let x=11;x<46;x+=6){z.pix(x,-2,S);z.pix(x+1,-2,S);z.pix(x+2,-1,S);z.pix(x-1,-1,S);z.pix(x+3,-2,L);z.pix(x+4,-2,L)}
  for(let x=9;x<50;x++)z.pix(x,(x>>1)%3===0?0:1,L);z.line(9,2,53,2,H);z.line(54,1,54,1,H);
  // Scharte und Stempel der Werkstatt
  z.loch(37,3,2,1);z.pix(37,2,R);z.pix(38,2,R);z.rect(12,-1,3,1,Y);z.pix(13,-2,Y);z.pix(13,0,Y);
  // Messingzwinge
  z.rect(8,-4,3,7,y);z.line(8,-4,8,2,Y);z.pix(9,-4,Y);
  // Griff: rotes Leder, gelb überkreuzt
  z.rect(-15,-2,21,5,O);z.rect(-15,-1,21,3,B);z.line(-15,-1,5,-1,V);
  for(let x=-14;x<4;x+=4){z.pix(x,-1,Y);z.pix(x+1,0,Y);z.pix(x+2,1,Y);z.pix(x+2,-1,y);z.pix(x,1,y)}
  z.rect(-15,-2,2,5,R);z.rect(-15,-1,1,3,F);z.rect(-14,-1,1,3,E);
  // offener Ring als Knauf, blaues Band darum
  z.poly([[-23,-2],[-21,-4],[-18,-4],[-15,-1],[-15,2],[-18,5],[-21,5],[-23,3]],R);
  z.line(-20,-3,-18,-3,F);z.line(-21,-2,-22,-1,F);z.line(-22,-1,-22,2,F);z.line(-21,3,-20,4,E);z.line(-20,4,-18,4,E);z.line(-17,-2,-16,-1,F);z.line(-17,3,-16,2,E);
  z.loch(-20,-1,3,4);z.loch(-19,-1,2,4);
  z.rect(-21,2,3,4,R);z.rect(-20,3,2,2,C);z.pix(-20,3,c);z.line(-20,5,-21,8,R);z.line(-19,5,-19,9,R);z.line(-20,6,-20,8,C);z.pix(-20,6,c);z.pix(-18,6,R);
  // Eisenscheibe als Parier, von der Seite
  z.rect(5,-5,3,11,R);z.rect(6,-4,1,9,E);z.rect(6,-4,1,3,F);z.pix(6,0,Y)}
});
