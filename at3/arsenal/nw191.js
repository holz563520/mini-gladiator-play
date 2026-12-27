// NW191 Snake Spear (Speer 3). Vorbild: der chinesische Schlangenspeer (she mao): lange Klinge in Windungen wie ein kriechender Körper, die Spitze gespalten wie eine Zunge, wie er in alten Romanen und Tempelgarden vorkommt. Schaft hier dunkelgrün lackiert mit Schuppenmuster, unter der Klinge Messingtülle und kurze rote Rosshaarquaste, hinten ein Messingschuh.
AT3ARSENALBILD.neu('nw191',{
 satz:'Goes in crooked. Comes out with company.',
 spitze:49,
 flaechen:[[21,-7,28,15]],
 male(z,q){const R='#1a1c1a',L='#2f5a45',V='#5f9871',S='#1d3b2f',G='#c99a3f',N='#f6da8a',g='#8a6124',T='#a92a22',t='#dd5a45',d='#6e1716',M='#a9b6bb',H='#f6fbfa',K='#76858c',D='#4c5a61';
  // Schaft: grüner Lack mit Schuppen
  z.rect(-20,-2,37,4,R);z.rect(-19,-1,35,2,L);z.line(-19,-1,15,-1,V);for(let x=-16;x<10;x+=3){z.pix(x,-1,L);z.pix(x+1,0,S)}
  // Schuh und zwei Ringe aus Messing
  z.poly([[-23,-1],[-21,-3],[-17,-3],[-17,3],[-21,3],[-23,1]],R);z.rect(-21,-2,3,4,G);z.rect(-21,-2,3,1,N);z.rect(-21,1,3,1,g);
  for(const x of [-6,5]){z.rect(x,-2,2,4,G);z.rect(x,-2,2,1,N);z.rect(x,1,2,1,g)}
  // Klinge: Mittellinie schlängelt sich, zur Spitze hin läuft sie gerade
  const c=x=>Math.round(3.6*Math.sin((x-19)*.36)*Math.min(1,(45-x)/9)),w=x=>x<21?2:x<38?3:2,A=[];
  for(let x=18;x<=42;x++)A.push([x,c(x),w(x)]);
  for(const [x,y,h] of A)z.rect(x-1,y-h,3,2*h+1,R);
  for(const [x,y,h] of A){for(let i=1-h;i<h;i++)z.pix(x,y+i,i===1-h?H:i<0?M:i===h-1?D:K);if(h>2)z.pix(x,y,x%5===0?K:D)}
  // gespaltene Spitze: zwei Zungen, gleich lang, um die Achse
  z.poly([[42,-3],[45,-5],[49,-4],[49,-2],[46,-1],[46,2],[49,3],[49,5],[45,6],[42,4]],R);
  z.line(42,-1,45,-3,H);z.line(42,0,45,-2,M);z.line(45,-3,48,-3,H);z.line(42,1,45,3,K);z.line(42,2,45,4,D);z.line(45,4,48,4,M);z.rect(41,-1,3,3,M);z.pix(43,0,K);z.pix(43,1,K);
  // Quaste vor der Tülle, dann die Tülle selbst
  z.poly([[8,-3],[14,-3],[16,-2],[16,3],[14,5],[12,8],[10,6],[8,8],[7,5],[6,3]],R);z.poly([[9,-2],[14,-2],[15,3],[12,6],[10,4],[8,6],[7,3]],T);z.line(9,-1,8,4,t);z.line(12,-1,12,5,t);z.line(10,0,10,3,d);z.line(14,0,13,3,d);
  z.rect(13,-3,7,6,R);z.rect(14,-2,5,4,G);z.rect(14,-2,5,1,N);z.rect(14,1,5,1,g);z.pix(16,0,T)}
});
