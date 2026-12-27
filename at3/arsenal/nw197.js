// NW197 Apulian Bronze (Speer 6). Vorbild: gegossene Lanzenspitzen aus Bronze mit Blatt, kräftiger Mittelrippe und Tülle, dazu ein Schuh am hinteren Ende, wie sie aus Gräbern der Antike erhalten sind.
// Erfunden: der goldene Rand, die Taille im Blatt und die zwei eingerollten Schnecken an der Tülle; sie sind den Henkeln der großen apulischen Volutenkratere aus Unteritalien nachempfunden, nicht einem Fund.
AT3ARSENALBILD.neu('nw197',{
 satz:'Made for a rich man\'s grave. It keeps supplying the men.',
 spitze:49,
 flaechen:[[25,-7,24,15]],
 male(z,q){const R='#1d1310',M='#a75f2d',N='#cf8a47',H='#ffe0a6',D='#70391d',P='#4d8a70',p='#8fc6a2',G='#efbf3f',C='#fff2ae',S='#9a6a1c',W='#4a2a20',V='#7d4c33',X='#2f1a15';
  // Schaft: dunkles Holz, zwei Goldreifen
  z.rect(-16,-2,32,5,R);z.rect(-15,-1,31,3,W);z.line(-15,-1,15,-1,V);z.line(-15,1,15,1,X);for(const x of[-10,10])z.rect(x,-1,2,3,G),z.line(x,1,x+1,1,S),z.line(x,-1,x+1,-1,C);
  // Schuh: vierkantiger Bronzedorn, damit man ihn in den Boden rammen kann
  z.poly([[-28,0],[-22,-3],[-18,-3],[-18,-4],[-15,-4],[-15,5],[-18,5],[-18,4],[-22,4],[-28,1]],R);z.poly([[-27,0],[-22,-2],[-18,-2],[-18,3],[-22,3],[-27,1]],M);z.line(-26,0,-19,0,H);z.line(-22,-2,-19,-2,N);z.line(-22,2,-19,2,D);z.rect(-18,-3,2,7,G);z.line(-18,-3,-17,-3,C);z.line(-18,3,-17,3,S);
  // Griff: helles Leder, gekreuzt gebunden
  z.rect(-7,-2,14,5,R);z.rect(-6,-1,12,3,'#d9bf8c');for(let x=-6;x<6;x+=4){z.pix(x,-1,'#8d6a3e');z.pix(x+1,0,'#8d6a3e');z.pix(x+2,1,'#8d6a3e');z.pix(x+3,0,'#b2905a')}
  // Tülle: kantig, mit grüner Patina in den Rillen
  z.rect(14,-3,14,7,R);z.rect(15,-2,12,5,M);z.line(15,-2,26,-2,H);z.line(15,-1,26,-1,N);z.line(15,2,26,2,D);for(const x of[17,20]){z.line(x,-1,x,2,P);z.pix(x,-2,p)}z.rect(14,-3,2,7,G);z.line(14,-3,15,-3,C);z.line(14,3,15,3,S);
  // Schnecken: rollen sich beiderseits aus der Tülle nach hinten ein
  for(const s of[1,-1]){const o=s<0,k=(P,f)=>{for(const[x,y]of P)z.pix(x,s*y,f)};
   for(let x=16;x<=25;x++)for(let y=2;y<=11;y++){const d=Math.hypot(x-20.4,y-7);if(d<=4.6)z.pix(x,s*y,d>3.6?R:d>2.5?(o?C:G):d>1.5?R:G)}
   z.poly([[22,2],[27,2],[26,5],[24,8],[23,8],[23,5]].map(([x,y])=>[x,o?1-y:y]),R);k([[25,3],[24,4],[24,5],[24,6]],o?C:G);k([[23,3],[24,3],[25,2],[24,2]],G);k([[20,7]],C);k([[22,9],[21,10],[20,10]],o?G:S)}
  // Blatt: breite Schulter, Taille, dann lang auslaufend; außen Gold, innen Bronze
  z.poly([[25,-3],[28,-6],[31,-7],[34,-6],[37,-4],[40,-4],[44,-3],[49,0],[49,1],[44,4],[40,5],[37,5],[34,7],[31,8],[28,7],[25,4]],R);
  z.poly([[26,-3],[28,-5],[31,-6],[34,-5],[37,-3],[40,-3],[44,-2],[48,0],[48,1],[44,3],[40,4],[37,4],[34,6],[31,7],[28,6],[26,4]],G);
  z.line(28,-5,30,-6,C);z.line(31,-6,33,-5,C);z.line(34,-5,36,-4,C);z.line(37,-3,43,-3,C);z.line(44,-2,47,-1,C);z.line(28,5,30,6,S);z.line(31,6,33,5,S);z.line(37,3,42,3,S);
  z.poly([[27,-2],[29,-4],[31,-5],[33,-4],[36,-2],[43,-1],[45,0],[45,1],[43,2],[36,3],[33,5],[31,6],[29,5],[27,3]],M);
  z.line(29,-4,31,-4,N);z.line(30,-3,34,-3,N);z.line(29,-2,37,-2,N);z.line(28,3,33,3,D);z.line(30,4,32,4,D);z.line(29,2,39,2,D);
  // Mittelrippe, rund erhaben, bis in die Spitze; daneben etwas Patina
  z.rect(26,-1,16,3,N);z.line(26,-1,41,-1,H);z.line(26,1,41,1,D);z.line(26,0,44,0,N);z.line(42,0,47,0,C);z.pix(48,0,C);for(const[x,y]of[[29,3],[31,4],[34,2],[30,-3]])z.pix(x,y,P);z.pix(32,4,p)}
});
