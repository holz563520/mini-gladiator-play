// NW052 Kora (Gladius 3+). Vorbild: Kora aus Nepal, 18.–19. Jh.: schwere Klinge, die sich nach vorn biegt, scharf nur an der Innenseite, am Ende weit ausgestellt und mit zwei Bögen ausgeschnitten; ganz eisernes Heft mit je einer Scheibe vor und hinter der Faust. Statt des üblichen Augenzeichens ein schlichter Ring aus Messing.
AT3ARSENALBILD.neu('nw052',{
 satz:'Ends in two curves. Necks end in one.',
 spitze:42,
 flaechen:[[14,-10,28,22]],
 male(z,q){const R='#1c2127',M='#8f9ca4',N='#b3bfc4',H='#f3f9f8',D='#54616a',K='#6d7a83',G='#cf9b42',C='#f3d288',S='#85602a',W='#3a3f46',V='#69717a',L='#7b2f2b',T='#b0503f';
  // Knauf: kleine Kuppel auf einer Scheibe
  z.poly([[-15,-1],[-13,-2],[-11,-2],[-11,3],[-13,3],[-15,2]],R);z.rect(-14,-1,3,3,G);z.pix(-14,-1,C);z.pix(-13,-1,C);
  z.rect(-12,-5,4,11,R);z.rect(-11,-4,2,9,V);z.rect(-11,-4,1,9,N);z.pix(-10,4,W);z.pix(-10,3,W);
  // Griff: Eisenrohr mit rotem Stoffband
  z.rect(-9,-2,16,5,R);z.rect(-8,-1,15,3,L);for(let x=-7;x<6;x+=3){z.line(x,1,x+2,-1,T)}
  // Scheibe vor der Faust, Tülle zur Klinge
  z.rect(6,-5,4,11,R);z.rect(7,-4,2,9,V);z.rect(7,-4,1,9,N);z.pix(8,4,W);z.pix(8,3,W);z.rect(10,-3,3,6,R);z.rect(10,-2,3,4,G);z.rect(10,-2,3,1,C);z.rect(10,1,3,1,S);
  // Klinge: Rücken in großem Bogen, vorn weit ausgestellt, Ende mit zwei Bögen
  z.poly([[12,-3],[18,-7],[25,-9],[31,-9],[36,-6],[39,-2],[42,0],[42,1],[39,2],[38,4],[38,7],[35,7],[33,8],[31,11],[29,12],[27,10],[28,5],[27,1],[24,-1],[18,0],[13,2]],R);
  z.poly([[13,-2],[18,-6],[25,-8],[31,-8],[35,-5],[38,-1],[41,0],[38,1],[37,4],[36,6],[34,6],[32,7],[30,10],[29,11],[28,9],[29,5],[28,0],[24,-2],[18,-1],[13,1]],M);
  // Rücken im Licht, zwei schmale Kehlungen, geschliffene Innenkante
  z.line(13,-2,18,-6,N);z.line(18,-6,25,-8,N);z.line(25,-8,31,-8,N);z.line(31,-8,35,-5,N);z.line(35,-5,39,-1,N);
  z.line(15,-2,19,-4,D);z.line(19,-4,25,-6,D);z.line(25,-6,30,-5,D);z.line(30,-5,33,-2,D);z.line(16,-2,20,-3,K);z.line(20,-3,25,-5,K);z.line(25,-5,29,-4,K);
  z.line(14,1,18,-1,H);z.line(18,-1,24,-2,H);z.line(24,-2,28,0,H);z.line(28,0,29,5,H);z.line(29,5,28,9,H);z.pix(29,10,H);
  // ausgeschnittenes Ende: blanke Kante, Kerbe in der Mitte
  z.line(40,0,38,1,H);z.line(38,1,37,4,H);z.line(36,6,34,6,H);z.line(34,6,32,7,H);z.line(32,7,30,10,H);
  // Messingring auf dem Blatt
  for(const [x,y] of [[32,1],[33,0],[34,1],[33,2]])z.pix(x,y,G);z.pix(33,1,D);z.pix(33,0,C)}
});
