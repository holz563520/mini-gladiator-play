// NW232 Guandao (Hellebarde 3+). Vorbild: chinesisches Schwertlanzenblatt (Yanyuedao, „liegender Mond“), Song- bis Qing-Zeit: schweres, bauchiges Blatt, am Rücken ein Zacken zum Abfangen von Klingen, das Blatt kommt aus dem Maul eines Drachen aus Messing, hinten ein Gegengewicht mit Spitze. Die rote Quaste hängt am Drachenhals und schwingt; die Rosshaare sollen Blut vom Stiel halten.
AT3ARSENALBILD.neu('nw232',{
 satz:'The dragon does not bite. It just holds the thing that does.',
 spitze:57,
 flaechen:[[29,-9,28,20]],
 male(z,q){const R='#16181a',M='#8f9da3',L='#bcc9cc',H='#f4fbf8',D='#5d6a71',X='#39454b',W='#8c2f2a',V='#c2553f',S='#561a1b',G='#cc9b40',g='#f6dc92',o='#835b21',K='#4a3212',N='#22282c',n='#46525a';
  // Stiel: rot lackiert, hinten Gegengewicht mit Spitze
  z.rect(-17,-2,38,5,R);z.rect(-16,-1,36,3,W);z.line(-16,-1,19,-1,V);z.line(-16,1,19,1,S);
  z.poly([[-26,0],[-23,-2],[-21,-3],[-17,-3],[-17,4],[-21,4],[-23,3]],R);z.rect(-21,-2,3,5,M);z.line(-24,0,-21,0,L);z.line(-21,-2,-19,-2,H);z.line(-21,2,-19,2,X);z.rect(-17,-2,2,5,G);z.pix(-17,-2,g);z.pix(-16,-2,g);z.pix(-17,2,o);z.pix(-16,2,o);
  // Griff: schwarze Schnur, mit Messingringen
  z.rect(-10,-2,19,5,R);z.rect(-9,-1,17,3,N);for(let x=-9;x<7;x+=3){z.line(x,1,x+2,-1,n)}z.rect(-11,-2,2,5,G);z.pix(-11,-2,g);z.pix(-10,2,o);z.rect(8,-2,2,5,G);z.pix(8,-2,g);z.pix(9,2,o);
  // Blatt: Rücken oben mit Zacken, Bauch unten, Spitze auf der Achse
  z.poly([[27,-3],[34,-4],[38,-5],[39,-9],[41,-9],[44,-6],[50,-4],[54,-2],[57,0],[57,1],[55,4],[51,8],[46,10],[41,10],[35,7],[30,4],[27,3]],R);
  z.poly([[28,-2],[34,-3],[39,-4],[40,-8],[43,-5],[50,-3],[54,-1],[56,0],[54,4],[50,7],[45,9],[41,9],[35,6],[30,3],[28,2]],M);
  z.poly([[28,-2],[34,-3],[39,-4],[40,-8],[43,-5],[50,-3],[54,-1],[52,0],[44,-2],[35,-1],[28,0]],L);
  // Schliff und helle Schneide
  z.line(30,2,35,5,L);z.line(35,5,41,7,L);z.line(41,7,46,7,L);z.line(46,7,51,5,L);z.line(51,5,54,2,L);
  z.line(29,3,35,6,H);z.line(35,6,41,9,H);z.line(41,9,46,9,H);z.line(46,9,51,7,H);z.line(51,7,54,4,H);z.line(54,4,56,1,H);z.pix(56,0,H);z.pix(55,1,H);
  z.line(31,1,37,4,D);z.line(37,4,45,5,D);z.line(45,5,50,3,D);z.pix(40,-7,H);z.pix(40,-6,H);z.line(41,-5,42,-5,H);z.line(44,-4,50,-3,H);
  // eingelegte Wolke auf dem Blatt
  z.line(35,0,38,0,G);z.pix(38,1,G);z.pix(37,2,G);z.pix(39,-1,g);z.line(40,-1,42,-1,G);z.pix(43,0,G);z.pix(42,1,o);z.pix(44,1,g);
  // Drachenkopf: Hals, Mähne, aufgerissenes Maul um den Blattansatz
  z.poly([[17,-3],[20,-4],[21,-7],[24,-5],[28,-5],[32,-4],[33,-2],[29,-2],[28,0],[29,3],[33,3],[32,5],[27,6],[22,5],[17,4]],R);
  z.poly([[18,-2],[21,-3],[22,-5],[24,-4],[28,-4],[31,-3],[28,-2],[27,0],[28,3],[31,4],[27,5],[22,4],[18,3]],G);
  z.line(18,-2,21,-2,g);z.line(22,-5,24,-3,g);z.line(25,-4,30,-3,g);z.line(18,2,22,3,o);z.line(23,4,27,4,o);z.line(28,4,30,4,g);z.line(20,0,20,1,o);z.line(22,-1,22,1,o);
  z.rect(25,-2,2,2,K);z.pix(25,-2,'#e4472f');z.pix(29,-2,H);z.pix(29,3,H);z.pix(24,1,o);z.pix(25,2,o);
  // Ring für die Quaste
  z.rect(19,4,3,3,R);z.pix(20,5,g)},
 // Quaste: hängt immer nach unten, Knoten und drei Strähnen, die nacheinander schwingen
 lebt(c,t,p){const a=p.angle||0,s=Math.sin(t*2.6)*.22,P=[];
  for(let k=-1;k<2;k++){const w=a+s+k*.33+Math.sin(t*2.6-1)*.1,e=Math.sin(w),d=Math.cos(w);P.push(Math.round(20+e*3),Math.round(5+d*3),Math.round(20+e*6),Math.round(5+d*6),Math.round(20+e*9),Math.round(5+d*9))}
  c.fillStyle='#2b0f10';for(let i=0;i<18;i+=2)c.fillRect(P[i]-1,P[i+1]-1,3,3);
  c.fillStyle='#b32a26';for(let i=0;i<18;i+=2)c.fillRect(P[i]-(i%6?0:1),P[i+1]-1,2,2);
  c.fillStyle='#e8694a';c.fillRect(P[2],P[3],1,1);c.fillRect(P[8],P[9],1,1);c.fillRect(P[14],P[15],1,1);
  c.fillStyle='#f6dc92';c.fillRect(20,5,1,1)}
});
