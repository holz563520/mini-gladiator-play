// NW198 Pharaoh's Horizon (Speer 6+). Vorbild: Ägypten, Neues Reich: Speere mit Bronzespitze waren die Waffe des Fußvolks, Prunkwaffen der Könige trugen Gold und farbige Einlagen. Der Umriss ist das ägyptische Schriftzeichen für den Horizont: die Sonnenscheibe zwischen zwei Hügeln, aus der hier das Blatt wächst.
// Erfunden: die Verbindung dieses Zeichens mit einem Speer, das blaue Glas in Goldstegen auf dem Blatt und die Goldhülse; ein solches Stück ist nicht erhalten.
AT3ARSENALBILD.neu('nw198',{
 satz:'The sun goes down here. So does everyone in front of it.',
 spitze:49,
 flaechen:[[29,-5,20,11]],
 male(z,q){const R='#17131d',G='#e9b43a',C='#fff0a4',S='#956316',B='#1f57b8',b='#4f9bea',d='#12306f',T='#3fc0b4',r='#c2412c',t='#ff9a62',M='#c9894a',H='#ffe2ad',D='#7e4a24',W='#3a2430',V='#6b4657',X='#241520';
  // Schaft: Ebenholz, alle paar Finger ein Ring aus Gold und blauem Glas
  z.rect(-20,-2,38,5,R);z.rect(-19,-1,36,3,W);z.line(-19,-1,16,-1,V);z.line(-19,1,16,1,X);
  for(const x of[-16,-11,9]){z.rect(x,-1,3,3,G);z.line(x+1,-1,x+1,1,B);z.pix(x+1,-1,b);z.pix(x,-1,C);z.pix(x,1,S);z.pix(x+2,1,S)}
  // Schuh: Lotosknospe in Gold mit blauen Blättern
  z.poly([[-27,0],[-24,-3],[-19,-3],[-19,4],[-24,4],[-27,1]],R);z.poly([[-26,0],[-24,-2],[-20,-2],[-20,3],[-24,3],[-26,1]],G);z.line(-24,-2,-21,-2,C);z.line(-24,2,-21,2,S);z.line(-25,0,-21,0,B);z.pix(-22,-1,b);z.pix(-22,1,d);
  // Griff: Goldblech, geriefelt
  z.rect(-7,-2,14,5,R);z.rect(-6,-1,12,3,G);for(let x=-6;x<6;x+=2){z.pix(x,-1,C);z.pix(x,0,S);z.pix(x,1,S)}
  // Goldhülse mit Federmuster aus Glas
  z.rect(12,-3,9,7,R);z.rect(13,-2,7,5,G);z.line(13,-2,19,-2,C);z.line(13,2,19,2,S);for(const x of[14,17]){z.line(x,-1,x,1,B);z.pix(x,-1,b);z.pix(x+1,0,T)}
  // zwei Hügel: gewölbt, zum Gegner hin offen, außen Gold, innen blaues Glas mit Stegen
  for(const s of[1,-1]){const o=s<0,Y=y=>o?1-y:y,p=(P,f)=>z.poly(P.map(([x,y])=>[x,Y(y)]),f),l=(a,b,c,e,f)=>z.line(a,s*b,c,s*e,f);
   p([[18,2],[18,14],[22,14],[27,13],[30,11],[31,9],[30,7],[27,6],[25,4],[25,2]],R);
   p([[19,2],[19,13],[22,13],[27,12],[29,10],[30,9],[29,8],[26,7],[24,5],[24,2]],G);
   p([[20,5],[20,12],[22,12],[26,11],[28,9],[25,8],[23,6],[22,5]],B);
   l(19,3,19,12,o?C:G);l(20,12,22,12,o?C:S);l(23,12,27,11,o?C:S);l(28,10,29,9,o?C:S);
   l(20,8,23,8,G);l(23,9,23,11,G);l(26,9,26,10,G);z.pix(21,s*6,b);z.pix(21,s*10,b);z.pix(24,s*9,b);z.pix(27,s*9,T);z.pix(21,s*11,d);z.pix(25,s*10,d);z.pix(22,s*7,d)}
  // Blatt: schmales Dreieck aus Bronze, Goldrand, in der Mitte blaues Glas zwischen Goldstegen
  z.poly([[29,-5],[33,-5],[42,-3],[49,0],[49,1],[42,4],[33,6],[29,6]],R);
  z.poly([[29,-4],[33,-4],[42,-2],[48,0],[48,1],[42,3],[33,5],[29,5]],M);
  z.line(30,-4,33,-4,H);z.line(34,-3,38,-3,H);z.line(39,-2,43,-2,H);z.line(44,-1,46,-1,H);z.line(30,4,33,4,D);z.line(34,3,38,3,D);z.line(39,2,43,2,D);z.line(33,-2,38,-2,H);z.line(33,2,38,2,D);
  z.rect(31,-1,12,3,G);for(const x of[32,35,38]){z.rect(x,-1,2,3,B);z.line(x,-1,x+1,-1,b);z.pix(x+1,1,d)}z.pix(41,0,r);z.pix(42,0,t);z.line(43,0,48,0,H);
  // Sonne: Karneol in Gold, liegt vor Hügeln und Blatt
  for(let x=20;x<=33;x++)for(let y=-6;y<=6;y++){const e=Math.hypot(x-26.4,y);if(e<=5.4)z.pix(x,y,e>4.5?R:e>3.3?(x+y<25?C:x+y>28?S:G):x+y<25?t:x+y>28?'#8a2620':r)}z.pix(25,-2,'#ffe0c0');z.pix(24,-1,'#ffc9a0')}
});
