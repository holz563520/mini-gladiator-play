// NW250 Spadone (Zweihänder 3). Vorbild: italienische Zweihänder des 16. Jh. (Mailand, Cleveland): lange Parierarme, die sich zur Klinge neigen und in Schnecken enden, auf jeder Seite ein Ring an der Parier, mit Leder umwickelte Fehlschärfe, davor zwei Haken als zweite kleine Parier; langer Griff mit Wulst in der Mitte. Die Parier ist breiter als 14 Punkte, weil man den Spadone gerade an Ringen und Schnecken erkennt; die Arme bleiben dafür dünn.
AT3ARSENALBILD.neu('nw250',{
 satz:'Two crossguards. The first one only delays you.',
 spitze:57,
 flaechen:[[22,-3,35,7]],
 male(z,q){const R='#1a2024',M='#a3b0b6',L='#c6d1d4',H='#f5fbf9',D='#66747c',S='#83919a',E='#5b666d',F='#b4bfc3',N='#353d43',G='#c9a04c',g='#7f5c26',B='#6b2f27',V='#9c4f3d',X='#3a1814',O='#1f100d';
  // Klinge: lang, bleibt breit und läuft erst vorn zu, Mittelgrat
  z.poly([[15,-4],[46,-4],[52,-2],[56,0],[52,2],[46,4],[15,4]],R);z.poly([[15,-3],[46,-3],[51,-1],[55,0],[51,1],[46,3],[15,3]],M);
  z.line(17,-3,46,-3,H);z.line(47,-2,50,-2,H);z.line(51,-1,54,-1,H);z.line(17,-1,47,-1,L);z.line(17,3,46,3,S);z.line(47,2,50,2,S);z.line(17,1,47,1,S);
  z.line(16,0,50,0,D);z.line(51,0,56,0,H);
  // Schmiedemarke und zwei Scharten
  z.pix(25,-1,G);z.pix(25,1,G);z.pix(24,0,G);z.pix(26,0,G);z.pix(25,0,g);z.pix(36,4,M);z.pix(36,3,R);z.pix(43,-3,R);
  // zweite kleine Parier: zwei dünne Haken, die nach vorn zeigen
  for(const s of[-1,1]){z.poly([[14,3*s],[15,6*s],[17,8*s],[21,8*s],[19,6*s],[18,3*s]],R);z.line(15,3*s,16,6*s,s<0?F:M);z.line(16,3*s,17,6*s,M);z.line(17,7*s,20,7*s,s<0?H:F)}
  // kurze Fehlschärfe, mit Leder umwickelt
  z.rect(7,-3,9,7,O);z.rect(8,-2,7,5,B);for(let x=8;x<14;x+=3){z.line(x,2,x+1,-2,V);z.line(x+2,2,x+2,-1,X)}z.line(15,-3,15,3,G);z.pix(15,2,g);z.pix(15,3,g);
  // Griff mit Wulst in der Mitte
  z.poly([[-15,-2],[-7,-2],[-5,-3],[-3,-2],[6,-2],[6,2],[-3,2],[-5,3],[-7,2],[-15,2]],O);z.rect(-15,-1,21,3,B);for(let x=-14;x<5;x+=3){z.line(x,1,x+1,-1,V);z.pix(x+2,1,X)}
  z.line(-5,-2,-5,2,G);z.pix(-5,2,g);z.pix(-6,-1,G);z.pix(-4,-1,G);
  // facettierter Knauf mit Nietkopf
  z.poly([[-21,-1],[-19,-4],[-16,-3],[-14,-1],[-14,1],[-16,3],[-19,4],[-21,1]],R);z.poly([[-20,-1],[-19,-3],[-16,-2],[-15,0],[-16,2],[-19,3],[-20,1]],E);z.line(-19,-3,-17,-2,F);z.line(-19,-1,-16,-1,M);z.line(-19,2,-16,2,N);z.pix(-22,0,G);z.pix(-21,0,G);
  // Parier: dünne Arme, neigen sich zur Klinge, enden in Schnecken; davor je ein offener Ring
  for(const s of[-1,1]){const T=(a,x,y)=>a.forEach((r,j)=>[...r].forEach((c,i)=>{if(c!==' ')z.pix(x+i,s*(y+j),{R,E,F:s<0?F:S,H:s<0?H:F,N}[c])}));
   T([' RRR ','RFFFR','RR RF','RR RF','RFFFR',' RRR '],7,3);
   T(['RFR   ','RFR   ','RFR   ','RFR   ','RFER  ',' RFR  ',' RFERRR','  RFFFHR','   RRRFR','    RFFR','     RR '],5,2)}
  z.rect(5,-3,4,7,R);z.rect(6,-3,2,7,E);z.line(6,-3,6,3,F);z.pix(6,0,G);z.pix(7,0,g)}
});
