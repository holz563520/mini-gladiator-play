// NW073 Flammard (Langschwert 4). Vorbild: deutsche Rapiere um 1600 (Met 27439 und 22370, Wallace Collection, Hefte aus Sachsen) mit geflammter Klinge, wie sie sonst Bidenhänder tragen: schmale Klinge in feinen, gleichmäßigen Wellen, glatte Fehlschärfe, geschwärztes Bügelgefäß aus zwei Seitenringen, S-förmiger Parierstange und Handbügel, ovaler Knauf, Griff mit Draht.
// Regel 9: Das Gefäß ist 21 hoch, weil man das Rapier an seinen Ringen erkennt; alle Stäbe sind nur 1 bis 2 dünn und dazwischen ist Luft.
AT3ARSENALBILD.neu('nw073',{
 satz:'Every wave is a separate apology you will not get.',
 spitze:50,
 flaechen:[[17,-5,33,11]],
 male(z,q){const R='#14161c',S='#4a5263',L='#8b96aa',G='#d3a34a',N='#fbe3a0',B='#8a6226',M='#a7b4bd',H='#f7fcfc',D='#5f6f7a',K='#86959f',W='#5a2330',V='#a3505c';
  const bahn=(P,c,o)=>{for(let i=1;i<P.length;i++)z.line(P[i-1][0]+(o?o[0]:0),P[i-1][1]+(o?o[1]:0),P[i][0]+(o?o[0]:0),P[i][1]+(o?o[1]:0),c)},
   stab=(P,c)=>{for(const o of [[1,0],[-1,0],[0,1],[0,-1]])bahn(P,R,o);bahn(P,c)};
  // hinterer Seitenring (von der Klinge verdeckt), Handbügel vom Gefäß zum Knauf
  stab([[9,-3],[11,-7],[14,-8],[16,-6],[17,-3]],S);z.pix(12,-8,L);z.pix(13,-8,L);z.pix(14,-8,G);
  stab([[9,4],[8,7],[5,9],[0,10],[-6,9],[-11,6],[-13,3]],S);z.line(6,9,0,10,L);z.pix(-2,10,G);z.pix(-3,10,N);z.pix(-4,9,G);
  // vorderer Ring, größer, mit Goldknoten in der Mitte, Verbindung zum Bügel
  stab([[9,4],[11,8],[14,10],[17,8],[18,4]],S);z.line(12,9,14,10,L);z.rect(14,9,2,2,G);z.pix(14,9,N);stab([[12,8],[8,8]],S);
  // Parierstange als liegendes S
  stab([[9,-2],[9,-6],[8,-9],[6,-11]],S);stab([[9,3],[9,5]],S);z.line(9,-3,9,-7,L);z.rect(5,-12,2,2,G);z.pix(5,-12,N);
  // Knauf: oval, facettiert, mit Nietknopf
  z.poly([[-18,-1],[-16,-3],[-12,-3],[-10,-2],[-10,3],[-12,4],[-16,4],[-18,2]],R);z.rect(-16,-2,5,5,S);z.rect(-17,-1,1,3,G);z.line(-16,-2,-12,-2,L);z.line(-15,0,-13,0,G);z.pix(-14,0,N);z.line(-15,2,-12,2,'#2b303c');
  // Griff: rotes Leder unter Golddraht
  z.rect(-10,-2,18,5,R);z.rect(-9,-1,16,3,W);z.line(-9,-1,6,-1,V);for(let x=-9;x<6;x+=3){z.pix(x,1,B);z.pix(x+1,0,G);z.pix(x+2,-1,N)}
  // Fehlschärfe und Mitte des Gefäßes
  z.rect(7,-3,4,7,R);z.rect(8,-2,2,5,S);z.pix(8,-2,L);z.pix(8,0,G);z.pix(9,0,N);
  z.rect(10,-2,8,5,R);z.rect(11,-1,7,3,K);z.line(11,-1,17,-1,H);z.line(11,1,17,1,D);z.pix(13,0,B);z.pix(15,0,B);
  // Klinge: feine Wellen, beide Schneiden laufen parallel; vorn wird sie schmal und endet auf der Achse
  const m=x=>x>47?0:Math.sin((x-17)*Math.PI*2/8.5)*(x<30?1.6:1.6-(x-30)*.045),w=x=>x<30?2.1:Math.max(.4,2.1-(x-30)*.09),o=[],u=[];
  for(let x=17;x<50;x++){o[x]=x>48?0:Math.round(m(x)-w(x));u[x]=x>48?0:Math.round(m(x)+w(x))}
  for(let x=17;x<50;x++)if(x<49)z.rect(x,o[x]-1,1,u[x]-o[x]+3,R);
  for(let x=17;x<50;x++)for(let y=o[x];y<=u[x];y++)z.pix(x,y,x>47||y===o[x]?H:y===u[x]?(Math.sin((x-17)*Math.PI*2/8.5)>.2?H:K):y===Math.round(m(x))?D:M);
  // Glut der Ätzung am Klingenansatz: kleine Goldflammen
  for(const x of [18,21,25])z.pix(x,Math.round(m(x)),G);z.pix(19,Math.round(m(19)),N);z.pix(22,Math.round(m(22)),N)}
});
