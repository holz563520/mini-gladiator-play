// NW141 Turnip on a Stick (Streitkolben 0). Vorbild: die einfachste geschäftete Steinkeule der Steinzeit: ein frischer Ast wird gespalten, ein faustgroßer Stein dazwischengeklemmt, Spalt und Stein mit Bast verschnürt. Der Stein hat die Form einer Rübe, am Ast sitzen noch Rinde, ein Aststummel und ein letztes Blatt.
AT3ARSENALBILD.neu('nw141',{
 satz:'Not a vegetable. Dentists recommend it anyway.',
 spitze:37,
 flaechen:[[19,-11,18,23]],
 male(z,q){const R='#1f1712',W='#6f4f36',V='#96704b',H='#bd9668',X='#48311f',I='#d9b980',S='#8b8a80',L='#b1b0a3',G='#d3d2c2',D='#64635c',K='#474741',B='#c9ab6c',C='#8a6c3a',E='#5f7a34',F='#8fae52';
  const rund=(p,w,c)=>{for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[e,f]=p[i],n=Math.ceil(Math.hypot(e-a,f-b)*2),h=w>>1;for(let k=0;k<=n;k++)z.rect(Math.round(a+(e-a)*k/n)-h,Math.round(b+(f-b)*k/n)-h,w,w,c)}};
  // letztes Blatt am Aststummel
  z.line(2,-3,0,-6,R);z.line(5,-3,3,-6,R);z.line(3,-3,1,-6,V);z.line(4,-3,2,-6,V);z.poly([[1,-6],[-1,-6],[-5,-8],[-6,-11],[-3,-11],[1,-9],[3,-7]],R);z.poly([[0,-7],[-4,-8],[-5,-10],[-3,-10],[0,-8]],E);z.line(-4,-10,0,-7,F);z.pix(1,-7,V);z.pix(1,-6,V);z.pix(2,-6,V);
  // Ast: krumm, mit Rinde und Knoten
  z.poly([[-15,-2],[-9,-3],[-2,-2],[5,-3],[14,-3],[14,3],[6,3],[-1,3],[-8,2],[-15,3]],R);z.poly([[-14,-1],[-9,-2],[-2,-1],[5,-2],[14,-2],[14,2],[6,2],[-1,2],[-8,1],[-14,2]],W);
  z.line(-13,-1,-9,-2,V);z.line(-8,-2,-2,-1,V);z.line(-1,-1,5,-2,V);z.line(6,-2,12,-2,H);z.line(-12,1,-8,1,X);z.line(-1,2,5,2,X);z.line(-6,0,-3,0,X);z.line(2,0,5,0,X);
  z.rect(-15,-1,2,3,I);z.pix(-15,1,C);z.rect(-2,2,4,3,R);z.rect(-1,2,2,2,V);z.pix(0,3,I);
  // Stein: breite Rübe, vorn das Schwänzchen
  z.poly([[19,-5],[21,-8],[25,-8],[29,-7],[32,-5],[33,-2],[37,0],[37,1],[33,3],[32,5],[29,7],[25,8],[21,8],[19,5]],R);
  z.poly([[20,-4],[22,-7],[25,-7],[28,-6],[31,-4],[32,-1],[36,0],[32,2],[31,4],[28,6],[25,7],[22,6],[20,4]],S);
  z.poly([[21,-4],[22,-6],[25,-7],[28,-6],[30,-3],[27,-2],[23,-3]],L);z.line(25,-6,28,-6,G);z.line(28,-5,30,-3,G);z.pix(26,-5,G);z.pix(27,-4,G);z.pix(33,0,L);z.pix(34,0,L);
  z.poly([[21,3],[25,5],[30,3],[28,6],[25,7],[22,6]],D);z.line(24,1,27,2,K);z.line(27,2,28,4,K);z.pix(22,0,D);z.pix(30,0,D);z.pix(25,-4,D);z.pix(29,-1,K);
  // die zwei Hälften des gespaltenen Asts klemmen den Stein, Enden zersplittert
  for(const s of[-1,1]){const p=[[12,0],[16,s*4],[20,s*7],[25,s*9],[31,s*9]];rund(p,4,R);rund(p,2,W);z.line(16,s*4-1,20,s*7-1,s<0?H:V);z.line(20,s*7-1,25,s*9-1,s<0?H:V);z.line(25,s*9-1,31,s*9-1,s<0?H:V);z.line(17,s*3,20,s*6,I);
   z.line(32,s*9,34,s*11,R);z.pix(32,s*9,I);z.pix(32,s*10,I);z.pix(33,s*10,I)}
  // Bast: Wicklung unter dem Spalt, eine Schlinge um den Stein, loses Ende
  z.rect(10,-4,6,9,R);for(let x=11;x<15;x++)z.line(x,-3,x,3,x&1?B:C);z.pix(11,-3,I);z.pix(13,-3,I);
  for(let y=-8;y<9;y++){const x=22+(Math.abs(y)<4?1:0);z.pix(x,y,B);z.pix(x+1,y,C)}z.pix(23,-2,I);z.pix(23,2,I);z.pix(22,-6,I);
  z.line(11,4,9,8,C);z.line(12,4,10,9,B)}
});
