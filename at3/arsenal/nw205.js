// NW205 Military Fork (Dreizack 1+). Vorbild: Sturm- oder Kriegsgabel, 15. Jh., aus der Heugabel entstanden: zwei lange, schlanke Zinken mit Vierkantquerschnitt auf schmaler Schulter, am Hals ein rückwärts gekrümmter Haken zum Herunterreißen von Reitern und Leitern, Tülle mit Schaftfedern.
AT3ARSENALBILD.neu('nw205',{
 satz:'It pitched hay for years. You are heavier, but not by much.',
 spitze:52,
 flaechen:[[25,-9,27,19],[14,4,14,14]],
 male(z,q){const R='#221d19',W='#a4764a',V='#cf9f68',S='#7a5232',N='#573820',M='#8f9ca2',L='#bcc8cb',H='#f1f7f5',D='#58656c',X='#3b454b',B='#7d4a30';
  // Schaft: alter Heugabelstiel, von Händen blank gerieben
  z.rect(-21,-2,45,5,R);z.rect(-20,-1,43,3,W);z.line(-20,-1,22,-1,V);z.line(-20,1,22,1,S);for(const x of[-17,-9,4,9])z.line(x,0,x+3,0,S);z.pix(-13,0,N);z.pix(-12,0,N);
  // geflickte Stelle: Eisendraht um einen Riss
  z.line(-6,0,2,0,N);for(const x of[-5,-3,-1,1])z.line(x,-1,x,1,x%4?L:M);
  // Haken: wächst unten aus dem Hals, schwingt zurück zur Hand und endet spitz
  z.poly([[23,2],[28,2],[28,8],[26,13],[22,16],[17,17],[14,15],[14,14],[18,14],[21,12],[23,8]],R);
  z.poly([[24,2],[27,2],[27,8],[25,12],[21,15],[17,16],[15,15],[19,15],[22,12],[24,8]],M);
  z.line(24,4,24,8,H);z.line(24,8,22,12,H);z.line(22,12,19,14,H);z.line(26,4,26,9,D);z.line(26,9,24,13,D);z.pix(15,14,H);z.pix(16,15,L);
  // Schaftfedern mit Nieten und Tülle
  z.rect(10,-3,13,7,R);z.rect(11,-2,12,1,M);z.rect(11,2,12,1,D);z.rect(11,-1,12,3,W);z.line(11,-1,22,-1,V);z.line(11,1,22,1,S);z.pix(13,-2,H);z.pix(18,-2,H);z.pix(13,2,X);z.pix(18,2,X);
  z.poly([[19,-3],[25,-4],[29,-3],[29,4],[25,5],[19,4]],R);z.rect(20,-2,8,5,M);z.line(20,-2,27,-2,H);z.line(20,2,27,2,D);z.rect(22,-3,2,7,L);z.rect(22,2,2,2,X);
  // zwei Zinken: schmale Schulter, dann lang und schlank, oben hell, unten im Schatten
  for(const s of[-1,1]){const p=(P,f)=>z.poly(P.map(([x,y])=>[x,s<0?-y+1:y]),f),l=(a,b,c,d,f)=>z.line(a,s*b,c,s*d,f);
   p([[27,0],[32,2],[36,4],[44,4],[52,6],[52,7],[44,9],[36,9],[31,7],[27,4]],R);
   p([[27,1],[32,3],[36,5],[44,5],[51,6],[51,7],[44,8],[36,8],[32,6],[27,3]],s<0?L:M);
   l(28,2,34,6,s<0?H:L);l(34,6,50,6,s<0?H:L);if(s>0)z.line(35,7,47,7,D)}
  z.rect(27,-1,3,3,M);z.pix(29,0,X);z.pix(30,0,R);
  // Rost in der Kehle
  z.pix(31,-2,B);z.pix(31,2,B);z.pix(25,10,B)}
});
