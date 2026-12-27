// NW209 Runka (Dreizack 2+). Vorbild: Runka oder Corsesca, Italien, 1. Hälfte 16. Jh. (Wallace Collection, Metropolitan Museum): lange, schmale Mittelklinge mit Grat, daneben zwei kürzere Seitenklingen, die wie ein Halbmond nach außen und vorn schwingen, sechskantige Tülle, Schaft mit rotem Stoff und Nägeln.
AT3ARSENALBILD.neu('nw209',{
 satz:'Holds a man at a distance. The distance is negotiable.',
 spitze:55,
 flaechen:[[27,-17,28,35]],
 male(z,q){const R='#1b1c20',M='#97a4aa',L='#bfcace',H='#f3f8f6',D='#59666d',K='#74828a',W='#7e5733',V='#ad7f4c',X='#50351f',S='#8c2f2a',SH='#bb5145',SD='#571b19',B='#bd9142',G='#f0d488';
  // Schaft: dunkles Holz, hinten eiserner Dorn
  z.poly([[-22,0],[-18,-2],[26,-2],[26,3],[-18,3],[-22,1]],R);z.rect(-17,-1,42,3,W);z.line(-17,-1,25,-1,V);z.line(-17,1,25,1,X);for(const x of [-14,9,15])z.line(x,0,x+3,0,X);
  z.line(-21,0,-18,0,K);z.rect(-18,-1,3,3,K);z.line(-18,-1,-16,-1,L);
  // Griff: roter Stoff mit Messingnägeln in Schraubenlinie
  z.rect(-7,-1,14,3,S);z.line(-7,-1,6,-1,SH);z.line(-7,1,6,1,SD);for(let x=-6;x<7;x+=4){z.pix(x,1,B);z.pix(x+1,0,G);z.pix(x+2,-1,B)}
  // Seitenklingen: wachsen aus dem Fuß der Mitte, schwingen weit nach außen; außen stumpf, innen geschliffen
  for(const s of [-1,1]){const o=s>0?1:0,P=A=>A.map(([x,y])=>[x,y*s+o]),l=(a,b,c,d,f)=>z.line(a,b*s,c,d*s,f);
   z.poly(P([[25,1],[32,1],[32,4],[33,7],[35,10],[39,13],[42,16],[39,17],[34,15],[30,12],[27,8],[26,4]]),R);
   z.poly(P([[26,1],[31,1],[31,4],[32,7],[34,10],[38,13],[40,15],[38,16],[34,14],[31,11],[28,8],[27,4]]),M);
   l(27,4,28,7,s<0?L:D);l(29,8,31,11,s<0?L:D);l(32,12,38,15,s<0?L:D);l(30,3,31,6,H);l(31,7,33,10,H);l(34,11,37,13,H);l(38,14,40,15,H);z.pix(29,6*s,K);z.pix(30,8*s,K)}
  // Mittelklinge: lang, schmal, hoher Grat, unten eine kleine Einschnürung
  z.poly([[25,-2],[29,-2],[32,-4],[36,-4],[46,-3],[52,-2],[55,0],[55,1],[52,3],[46,4],[36,5],[32,5],[29,3],[25,3]],R);
  z.poly([[26,-1],[29,-1],[32,-3],[36,-3],[46,-2],[51,-1],[54,0],[54,1],[51,2],[46,3],[36,4],[32,4],[29,2],[26,2]],M);
  z.line(29,-1,32,-3,H);z.line(33,-3,37,-3,H);z.line(38,-2,46,-2,H);z.line(47,-1,51,-1,H);z.line(32,3,37,3,D);z.line(38,2,46,2,D);z.line(47,1,51,1,D);z.line(27,1,30,1,D);
  z.line(29,0,54,0,H);z.line(33,1,40,1,K);z.line(31,-1,46,-1,L);
  // Ätzung am Fuß: kleiner goldener Rhombus
  z.pix(35,0,G);z.pix(36,-1,B);z.pix(36,1,B);z.pix(37,0,G);z.pix(36,0,'#3b454a');
  // Tülle: sechskantig, zwei Wülste, Messingring
  z.rect(16,-2,9,5,R);z.rect(17,-1,8,3,K);z.line(17,-1,24,-1,H);z.line(17,1,24,1,D);z.pix(18,-1,G);z.pix(18,0,B);z.pix(18,1,B);z.rect(23,-3,4,7,R);z.rect(24,-2,2,5,B);z.line(24,-2,24,1,G)}
});
