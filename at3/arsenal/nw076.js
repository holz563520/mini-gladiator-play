// NW076 Mughal Talwar (Langschwert 5+). Vorbild: Talwar der Mogulzeit, 17. und 18. Jh.: einschneidiger, gleichmäßig gebogener Säbel aus gewässertem Stahl, Ganzmetallgriff aus Silber mit bauchiger Mitte, flacher Scheibenknauf mit Dorn und Öse, kurze Parierstange mit Knöpfen, dünner Handbügel, Goldeinlage an der Klingenwurzel.
// Regel 9: Knaufscheibe 13 hoch, weil man den Talwar genau an ihr erkennt; sie bleibt dafür nur 4 dick.
AT3ARSENALBILD.neu('nw076',{
 satz:'Watered steel. The red water is yours.',
 spitze:50,
 flaechen:[[13,-3,37,13]],
 male(z,q){const R='#171b20',M='#7d8e99',L='#a9b9c1',D='#53636e',H='#f5fcfb',S='#c3ccd2',SH='#ffffff',SD='#77848e',SX='#4b5660',G='#dba63c',C='#ffe698',B='#7d5819',E='#d23a44',EH='#ff9c98',T='#2f8f86',K='#7e1f2c';
  // Klinge, Spalte für Spalte: Mittellinie im Bogen, die Spitze kehrt auf die Achse zurück
  const m=x=>{const s=(x-7)/43;return 4.6*4*s*(1-s)},o=x=>Math.round(m(x)-(x<41?2.7:2.7*(50-x)/9)),u=x=>Math.round(m(x)+(x<34?2.4:x<41?3.1:3.1*(50-x)/9));
  for(let x=10;x<50;x++){const a=o(x),b=u(x);if(x>47){z.rect(x,-1,1,x>48?2:3,R);continue}z.rect(x,a-1,1,b-a+3,R)}
  for(let x=10;x<48;x++){const a=o(x),b=u(x);for(let y=a;y<=b;y++){const w=Math.sin(x*.95+(y-a)*1.7+Math.sin(x*.31)*2);
    z.pix(x,y,y===b?H:y===a?(x>39?H:D):y===a+1&&x<38?SX:w>.35?L:w>-.45?M:D)}}
  z.pix(48,0,H);z.pix(49,0,H);
  // Handbügel: dünn, von der unteren Parierstange im Schwung zum Knauf
  z.poly([[8,7],[6,10],[0,11],[-7,10],[-11,6],[-10,5],[-6,8],[0,9],[5,8],[7,5]],R);z.line(7,7,5,9,S);z.line(5,9,0,10,SH);z.line(0,10,-6,9,S);z.line(-6,9,-9,6,SD);z.pix(-10,6,G);
  // Griff aus Silber: in der Mitte bauchig, zu beiden Enden schlank
  const g=[2,2,2,3,3,3,3,3,3,3,3,3,2,2,2,2];g.forEach((h,i)=>z.rect(-9+i,-h,1,2*h+1,R));g.forEach((h,i)=>{const x=-9+i;h--;z.rect(x,-h,1,2*h+1,S);z.pix(x,-h,SH);z.pix(x,h,SD)});
  // Blüten aus Gold, in der Mitte ein Rubin
  for(const x of[-7,4]){z.pix(x,0,E);z.pix(x-1,0,G);z.pix(x+1,0,G);z.pix(x,-1,C);z.pix(x,1,B)}z.line(-4,1,-3,-1,G);z.line(2,1,1,-1,G);z.rect(-2,-1,3,3,G);z.rect(-1,-1,1,3,C);z.pix(-1,0,E);z.pix(0,0,EH);
  // Knaufscheibe von der Kante, dahinter Kuppel, Dorn und Öse mit Seidenschnur
  z.poly([[-13,-3],[-16,-1],[-19,0],[-19,1],[-16,3],[-13,4]],R);z.rect(-15,-1,3,3,G);z.line(-15,-1,-13,-1,C);z.line(-15,1,-13,1,B);z.line(-18,0,-16,0,G);z.pix(-17,0,C);
  z.poly([[-12,-7],[-9,-7],[-8,-6],[-8,7],[-9,8],[-12,8],[-13,7],[-13,-6]],R);z.rect(-12,-6,3,13,S);z.line(-12,-6,-12,5,SH);z.line(-10,-5,-10,6,SD);z.line(-12,6,-10,6,SX);for(const y of[-4,-1,2,5]){z.pix(-11,y,G);z.pix(-11,y-1,C)}
  z.line(-17,2,-18,6,K);z.line(-18,6,-17,9,E);z.rect(-19,9,3,2,G);z.rect(-19,11,1,3,E);z.rect(-17,11,1,3,E);z.pix(-18,11,K);z.pix(-18,12,E);
  // Parierstange mit Knöpfen, Zungen auf Klinge und Griff
  z.poly([[6,-5],[7,-8],[10,-8],[11,-5],[10,-3],[14,-1],[16,1],[16,2],[14,4],[10,4],[11,6],[10,8],[7,8],[6,6],[7,3],[7,-3]],R);z.rect(8,-4,2,9,S);z.line(8,-4,8,4,SH);z.rect(7,-7,3,3,S);z.pix(7,-7,SH);z.pix(9,-5,SD);z.rect(7,5,3,3,S);z.pix(7,5,SH);z.pix(9,7,SD);
  z.poly([[10,-2],[13,-1],[15,1],[15,2],[13,3],[10,3]],G);z.line(10,-2,13,-1,C);z.line(10,2,13,2,B);z.pix(11,0,E);z.pix(12,0,EH);
  // Goldeinlage: kleine Kartusche und Ranke unter dem Rücken
  for(const[x,y]of[[18,1],[20,2],[22,2],[24,3],[26,3]]){z.pix(x,y,C);z.pix(x+1,y,G)}z.pix(17,2,G)}
});
