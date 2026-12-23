// NW124 Knobkerrie (Keule 1). Vorbild: Iwisa der Zulu, 19. Jh.: aus einem Stück Hartholz geschnitzt, große glatt polierte Kugel auf schlankem Stiel; am Hals, in der Mitte und am Ende Wicklungen aus geflochtenem Kupfer- und Messingdraht.
AT3ARSENALBILD.neu('nw124',{
 satz:'One knob. No further instructions.',
 spitze:29,
 flaechen:[[11,-9,18,18]],
 male(z,q){const R='#170d09',D='#3f2015',B='#6b3820',M='#8f512c',H='#c07f49',G='#f3d3a0',C='#c4693a',N='#e8b85c',K='#6d3420';
  const kugel=(cx,cy,r,f)=>{for(let y=-Math.floor(r);y<=r;y++){const w=Math.floor(Math.sqrt(r*r-y*y)+.3);z.rect(cx-w,cy+y,2*w+1,1,f)}};
  // Stiel: schlank und gerade, am Ende ein kleiner Wulst
  z.rect(-17,-2,32,4,R);z.rect(-16,-1,31,2,B);z.rect(-16,-1,31,1,H);z.rect(-18,-3,4,6,R);z.rect(-17,-2,2,4,M);z.rect(-17,-2,2,1,H);z.pix(-17,1,D);
  z.rect(-3,0,4,1,D);z.rect(7,0,3,1,D);
  // Drahtwicklungen, schräg geflochten
  const draht=(x,b)=>{z.rect(x-1,-3,b+2,6,R);for(let i=0;i<b;i++)for(let j=0;j<4;j++)z.pix(x+i,j-2,j===3?K:(i+j)%3===0?N:C)};
  draht(-12,4);draht(2,3);
  // Hals wird zur Kugel hin breiter
  z.poly([[9,-3],[13,-4],[15,-5],[15,5],[13,4],[9,3]],R);for(let i=0;i<4;i++)for(let j=-2-(i>2?1:0);j<=(i>2?2:1);j++)z.pix(10+i,j,j>0?K:(i+j+6)%3===0?N:C);
  // Kugel, poliert, dunkles Kernholz mit heller Ader
  kugel(20,0,8.4,R);kugel(20,0,7.3,D);kugel(20,-1,6.2,B);kugel(19,-2,4.6,M);kugel(18,-3,2.6,H);
  z.rect(16,-5,3,1,G);z.rect(16,-4,2,1,G);z.pix(15,-3,H);
  z.line(23,-5,25,-1,M);z.line(25,0,24,4,B);z.line(15,5,19,6,B);z.pix(21,6,B)}
});
