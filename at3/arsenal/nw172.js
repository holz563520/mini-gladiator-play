// NW172 Bell Clapper (Hammer 3+). Vorbild: geschmiedeter Klöppel einer Kirchenglocke, England, 15.–17. Jh.: oben ein Bügel mit Lederriemen (baldrick), an dem er in der Glocke hing, kantiger Schaft, der zum Ballen hin dicker wird, dicke Kugel mit blank geschlagener Stelle, darunter ein kurzer Zapfen (flight).
AT3ARSENALBILD.neu('nw172',{
 satz:'Rings once for you. Nobody is coming.',
 spitze:38,
 flaechen:[[19,-9,19,19]],
 male(z,q){const R='#15181b',K='#3a4146',M='#59636a',N='#7a868c',L='#a3afb3',H='#dfe8e6',D='#262c30',r='#7a4427',o='#a4623a',Z='#6b3b22',z2='#9a5c36',X='#3a1f12',B='#c79a52',b='#8a6430';
  // Bügel: offener Ring, darin der Rest vom Lederriemen
  z.poly([[-24,-1],[-22,-4],[-18,-5],[-14,-3],[-12,-2],[-12,2],[-14,3],[-18,5],[-22,4],[-24,1]],R);z.poly([[-23,-1],[-21,-3],[-18,-4],[-14,-2],[-14,2],[-18,4],[-21,3],[-23,1]],M);z.line(-22,-2,-18,-4,L);z.line(-18,-4,-15,-3,N);z.line(-22,2,-18,3,K);
  z.loch(-20,-1,4,3);z.line(-20,-2,-17,-2,R);z.line(-20,2,-17,2,R);z.line(-16,-1,-16,1,R);z.line(-21,-1,-21,1,R);
  z.poly([[-21,1],[-16,1],[-17,7],[-18,12],[-21,12],[-22,7]],X);z.poly([[-20,1],[-17,1],[-18,7],[-19,11],[-20,11],[-21,7]],Z);z.line(-20,2,-20,9,z2);z.pix(-19,5,B);z.pix(-19,8,B);
  // Schaft: achtkantig geschmiedet, wird zum Ballen hin dicker
  z.poly([[-13,-2],[8,-2],[20,-4],[20,4],[8,2],[-13,2]],R);z.poly([[-13,-1],[8,-1],[20,-3],[20,3],[8,1],[-13,1]],M);z.line(-12,-1,8,-1,N);z.line(9,-1,20,-3,L);z.line(9,1,19,2,K);z.line(10,0,19,-1,N);
  z.pix(12,1,r);z.pix(13,1,o);z.pix(16,-1,r);z.pix(17,2,r);z.pix(10,0,o);
  // Griff: Glockenseil, stramm gewickelt, mit losem Ende
  z.rect(-9,-2,16,5,R);z.rect(-8,-1,14,3,b);for(let x=-8;x<6;x+=3){z.line(x,1,x+2,-1,B);z.pix(x+2,1,'#5e4220')}z.line(5,2,7,5,b);z.line(6,2,8,5,B);z.pix(8,6,B);z.pix(6,6,b);
  // Zapfen unter der Kugel
  z.poly([[30,-3],[36,-3],[38,-2],[38,3],[36,4],[30,4]],R);z.rect(31,-2,6,5,M);z.line(31,-2,36,-2,L);z.line(31,2,36,2,D);z.line(35,-1,35,1,K);
  // Kugel, rund gehämmert: Schichten vom Rand zum Licht
  const k=(cx,cy,ra,f)=>{for(let y=-ra;y<=ra;y++){const w=Math.floor(Math.sqrt((ra+.4)*(ra+.4)-y*y));z.rect(cx-w,cy+y,2*w+1,1,f)}};
  k(26,0,8,R);k(26,0,7,D);k(26,-1,6,K);k(25,-1,5,M);k(24,-2,3,N);k(24,-3,1,L);z.pix(23,-4,H);z.pix(24,-4,H);
  // blank geschlagene Stelle, wo er jahrhundertelang die Glocke traf, daneben Grünspan
  z.line(23,6,29,6,L);z.line(24,7,28,7,H);z.pix(22,5,N);z.pix(30,5,N);z.pix(31,4,'#4f8a74');z.pix(30,6,'#4f8a74');
  // Rost in den Hammermarken
  z.pix(28,-4,r);z.pix(30,-1,r);z.pix(29,1,o);z.pix(21,2,r);z.pix(27,3,r)}
});
