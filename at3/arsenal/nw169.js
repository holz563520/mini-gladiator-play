// NW169 Smelter's Ladle (Hammer 2+). Vorbild: Gießkelle der Metallgießer: tiefe Eisenschale mit Ausguss, außen mit Lehm verstrichen, an einer langen Eisenstange mit Holzgriff und Aufhängehaken; hier ist der letzte Guss halb in der Schale erstarrt, die Kante glüht noch (erfunden ist nur der Gebrauch).
// Regel 9: Die Schale ist 17 hoch, weil man die Kelle nur an ihrem Bauch erkennt; Stange und Griff bleiben dünn.
AT3ARSENALBILD.neu('nw169',{
 satz:'Still warm. The last batch was a bell. So is this one.',
 spitze:40,
 flaechen:[[19,-7,21,18]],
 male(z,q){const R='#1c1a1b',M='#626c72',L='#8f9a9f',H='#cbd4d5',D='#3f474c',T='#2c3135',W='#8a5a34',V='#bb8450',X='#59371f',G='#a98a4a',C='#8a7a66',E='#6a5c4c',O='#c4481c',Y='#f08a2a',B='#5a2016';
  // Haken zum Aufhängen am hinteren Ende
  z.poly([[-17,-2],[-19,-2],[-21,-4],[-21,-7],[-19,-9],[-16,-9],[-14,-7],[-14,-5],[-16,-5],[-17,-6],[-18,-6],[-19,-5],[-18,-4],[-13,-4],[-13,-1],[-17,-1]],R);z.line(-20,-4,-20,-6,M);z.line(-19,-8,-16,-8,L);z.pix(-15,-7,L);z.pix(-15,-6,M);z.line(-19,-3,-14,-3,M);z.line(-14,-3,-13,-1,M);
  // Eisenstange
  z.rect(-14,-2,36,5,R);z.rect(-13,-1,34,3,M);z.line(-13,-1,20,-1,H);z.line(-13,1,20,1,D);for(const x of [11,14,17])z.pix(x,0,D);
  // Holzgriff, angekokelt, zwei Ringe
  z.rect(-10,-3,18,7,R);z.rect(-9,-2,16,5,W);z.line(-9,-2,6,-2,V);z.line(-9,2,6,2,X);z.line(-7,0,-3,0,X);z.line(0,1,4,1,X);z.rect(4,-2,3,5,X);z.rect(-10,-2,1,5,G);z.rect(7,-2,1,5,G);
  // Schale: halbe Kugel, Öffnung oben, rechts der Ausguss
  z.poly([[19,-7],[40,-7],[40,-5],[38,-3],[38,2],[36,7],[32,10],[26,10],[22,7],[20,2]],R);
  z.poly([[20,-6],[37,-6],[37,2],[35,6],[32,9],[27,9],[23,6],[21,2]],M);
  z.poly([[31,-4],[37,-4],[37,2],[35,6],[32,9],[27,9],[25,8],[30,6],[33,2]],D);z.line(22,-2,22,2,H);z.line(23,-3,23,4,L);z.line(24,5,26,7,L);z.line(36,2,34,6,T);z.line(33,8,29,8,T);
  // Lehmstrich außen, abgeplatzt
  z.poly([[24,0],[31,-1],[35,1],[33,5],[29,7],[25,4]],C);z.line(25,0,30,0,'#a89a82');z.line(28,6,33,4,E);z.pix(28,2,E);z.pix(29,3,E);z.pix(29,4,E);z.pix(31,1,E);z.pix(27,4,E);
  // Band um den Bauch, zwei Nieten an der Stange
  z.pix(21,-1,H);z.pix(21,1,H);
  // Rand und erstarrter Guss: dunkle Kruste, darunter Glut; eine Zunge läuft am Ausguss herab
  z.line(20,-7,38,-7,B);z.rect(20,-6,19,1,O);z.rect(20,-5,18,1,B);z.pix(39,-6,Y);z.pix(38,-5,O);z.pix(38,-4,O);z.pix(37,-3,O);z.pix(37,-2,B);
  for(const x of [23,24,28,33,34,37])z.pix(x,-6,Y);z.poly([[23,-8],[27,-9],[33,-9],[36,-8],[36,-7],[23,-7]],R);z.line(26,-8,33,-8,'#4a3430');z.pix(29,-8,O);z.pix(30,-8,O)},
 // Glut: atmet langsam auf ganzen Bildpunkten, ein Funke steigt immer nach oben
 lebt(c,t,p){const a=.5+.5*Math.sin(t*2.6);c.fillStyle=a>.66?'#ffd873':a>.33?'#f6a03a':'#d8601f';c.fillRect(23,-6,3,1);c.fillRect(33,-6,3,1);c.fillRect(39,-6,1,1);
  c.fillStyle=a>.5?'#f08a2a':'#a83a18';c.fillRect(28,-6,2,1);c.fillRect(29,-8,2,1);c.fillRect(38,-5,1,2);
  const n=-(p.angle||0),s=Math.sin(n),k=Math.cos(n);for(let i=0;i<2;i++){const f=(t*.7+i*.5)%1,x=(i?25:34),h=-2-f*11,w=Math.round(Math.sin(t*4+i*3));if(f<.85){c.fillStyle=f<.4?'#ffd873':'#e0702a';c.fillRect(Math.round(x+w*k-h*s),Math.round(-7+w*s+h*k),1,1)}}}
});
