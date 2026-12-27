// NW193 Partisan (Speer 4). Vorbild: Partisanen der Leibgarden, 16.–17. Jh. (Worcester 48700/48701 der Garde des Fürsten Lodron, Met 25089): langes dreieckiges Blatt mit Grat, am Fuß zwei nach vorn gebogene, zugespitzte Flügel mit Zacke; untere Hälfte geschwärzt und mit vergoldeten Ranken geätzt; Schaft mit rotem Samt, Ziernägeln und Quaste.
// Regel 9: Das Blatt ist am Fuß breiter als ein Drittel seiner Länge, samt Flügeln 21: Genau dieses Dreieck mit Flügeln ist die Partisane.
AT3ARSENALBILD.neu('nw193',{
 satz:'For guards who are paid to look expensive. The point is extra.',
 spitze:49,
 flaechen:[[29,-6,20,13]],
 male(z,q){const R='#1a1719',M='#9fabb0',L='#c9d4d6',H='#f6fbfa',D='#5a676e',K='#2c2a33',G='#d6a23e',C='#ffe49a',S='#8a5b1e',W='#8c2233',V='#c4465a',X='#541220';
  // Schaft: roter Samt, mit Messingnägeln beschlagen, hinten ein Bronzeschuh
  z.rect(-18,-2,36,5,R);z.rect(-17,-1,34,3,W);z.line(-17,-1,16,-1,V);z.line(-17,1,16,1,X);for(let x=-14;x<17;x+=5){z.pix(x,0,C);z.pix(x+1,0,S)}
  z.poly([[-22,0],[-19,-3],[-16,-3],[-16,4],[-19,4],[-22,1]],R);z.rect(-19,-2,3,5,G);z.line(-19,-2,-17,-2,C);z.line(-19,2,-17,2,S);z.rect(-21,0,2,1,G);
  // Quaste: Kordelbund, Fransen in Rot und Gold liegen eng am Schaft
  z.rect(9,-4,4,9,R);z.rect(10,-3,2,7,G);z.line(10,-3,11,-3,C);z.line(10,3,11,3,S);z.pix(10,0,S);z.pix(11,1,S);z.pix(10,-2,S);
  z.poly([[10,-4],[5,-6],[1,-5],[1,-2],[9,-2]],R);z.poly([[10,4],[9,3],[1,3],[1,6],[5,7]],R);
  for(const s of[-1,1])for(let x=2;x<10;x++){const a=x>7?3:x>4?4:x%2?4:5;for(let y=3;y<=a;y++)z.pix(x,s*y,(x+y)%3===0?G:s<0?V:W)}
  // achteckige Tülle mit Wulst
  z.poly([[14,-3],[22,-3],[26,-2],[26,3],[22,4],[14,4]],R);z.rect(15,-2,8,5,M);z.rect(23,-1,3,3,M);z.line(15,-2,22,-2,H);z.line(15,0,24,0,L);z.line(15,2,22,2,D);z.rect(15,-2,1,5,G);z.pix(15,-2,C);z.rect(20,-3,2,7,G);z.line(20,-3,21,-3,C);z.line(20,3,21,3,S);
  // Flügel: wachsen aus dem Blattfuß, hinten eine kleine Zacke, vorn ein Horn
  for(const s of[1,-1]){const o=s<0,p=(P,f)=>z.poly(P.map(([x,y])=>[x,o?1-y:y]),f),l=(a,b,c,d,f)=>z.line(a,s*b,c,s*d,f);
   p([[23,2],[28,2],[28,5],[30,8],[34,10],[34,11],[29,11],[25,9],[21,8],[21,7],[24,6]],R);
   p([[24,3],[28,3],[28,6],[30,9],[32,10],[29,10],[26,8],[23,7],[25,6]],K);
   l(26,8,29,10,o?C:G);l(29,10,32,10,o?C:G);l(28,6,30,8,o?G:S);l(23,7,25,7,G);z.pix(33,s*10,H);z.pix(27,s*7,G);z.pix(26,s*5,G);z.pix(27,s*4,S)}
  // Blatt: langes Dreieck, Spitze auf der Achse
  z.poly([[26,-3],[28,-6],[32,-6],[43,-2],[49,0],[49,1],[43,3],[32,7],[28,7],[26,4]],R);
  z.poly([[27,-3],[29,-5],[32,-5],[43,-1],[48,0],[48,1],[43,2],[32,6],[29,6],[27,4]],M);
  z.poly([[27,1],[48,1],[43,2],[32,6],[29,6],[27,4]],D);
  // geätzter Fuß: schwarzer Grund, goldene Ranke, gezackter Rand zum blanken Stahl
  for(let x=27;x<37;x++)for(let y=-4;y<=4;y++){const w=x<29?x-25:Math.round(4.6-(x-31)*.36),e=36-Math.abs(y)%2*2;if(Math.abs(y)<=Math.min(4,w-0)&&x<e&&Math.abs(y)<Math.min(5,w+0))z.pix(x,y,K)}
  for(const[x,y]of[[28,-2],[29,-3],[30,-3],[31,-2],[31,-1],[30,-1],[33,-2],[34,-1]])z.pix(x,y,C);for(const[x,y]of[[28,2],[29,3],[30,3],[31,2],[31,1],[30,1],[33,2],[34,1]])z.pix(x,y,G);
  // Schneiden und durchgehender Grat
  z.line(29,-5,32,-5,H);z.line(33,-4,42,-1,H);z.line(43,-1,47,0,H);z.line(29,5,32,5,L);z.line(33,4,42,2,L);z.line(43,1,47,1,L);z.line(27,0,48,0,L);z.line(27,0,34,0,G);z.line(38,1,42,1,M);z.pix(48,0,H)}
});
