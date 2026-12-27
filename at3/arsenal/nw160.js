// NW160 The Sceptre of Second Place (Streitkolben T, Turnierpreis). Erfunden, ohne Vorbild: ein silbernes Zepter, die Schlagblätter sind aus zerschnittenen goldenen Siegerkränzen (die Schnittkanten sieht man), vorn eine leere Krallenfassung, in der nur noch ein roter Splitter des Steins steckt; am Kragen zwei Striche für den zweiten Platz.
AT3ARSENALBILD.neu('nw160',{
 satz:'The stone went to the winner. You may hit him with the rest.',
 spitze:37,
 flaechen:[[9,-17,28,35]],
 male(z,q){const R='#191a20',W='#ffffff',H='#eef4f6',L='#c3ced4',M='#8b99a3',D='#56636d',S='#333d46',G='#d6a233',C='#fff0a6',c='#efc658',g='#8f611f',s='#5a3a14',P='#54245c',p='#8b4a90',k='#2f1436',r='#c8202e';
  // abgerissenes Kranzband hinter dem Knauf
  z.poly([[-14,1],[-16,5],[-20,8],[-18,9],[-20,13],[-16,11],[-13,12],[-13,7],[-11,2]],R);z.poly([[-14,3],[-15,6],[-18,8],[-17,10],[-18,11],[-15,10],[-14,10],[-14,6],[-12,3]],P);z.line(-14,4,-16,8,p);z.line(-14,6,-15,9,k);
  // Stiel: Silber mit Purpurleder und Golddraht
  z.rect(-13,-2,33,5,R);z.rect(-12,-1,31,3,M);z.line(-12,-1,18,-1,H);z.line(-12,1,18,1,D);
  z.rect(-9,-1,12,3,P);z.line(-9,-1,2,-1,p);z.line(-9,1,2,1,k);for(let x=-8;x<3;x+=3){z.pix(x,1,G);z.pix(x+1,0,c);z.pix(x+2,-1,C)}
  z.rect(-11,-2,2,5,G);z.rect(3,-2,2,5,G);z.pix(-11,-2,C);z.pix(3,-2,C);z.pix(-10,2,g);z.pix(4,2,g);
  // Knauf: silberne Knospe
  z.poly([[-18,-1],[-16,-3],[-14,-4],[-12,-3],[-12,4],[-14,5],[-16,4],[-18,2]],R);z.rect(-15,-3,2,7,M);z.rect(-17,-1,2,3,L);z.line(-15,-3,-14,-3,W);z.pix(-16,-1,W);z.line(-15,3,-14,3,S);z.pix(-16,2,D);
  // ein Lorbeerblatt: Fuß bei (X|Y), Richtung a, Länge l, Breite b, schnitt = hier hat die Schere durchgeschnitten
  const blatt=(X,Y,a,l,b,schnitt)=>{const co=Math.cos(a),si=Math.sin(a),E=schnitt||l,f=(x,y)=>{const u=(x-X)*co+(y-Y)*si,v=-(x-X)*si+(y-Y)*co;return u>=0&&u<=E-(schnitt?v*.35:0)&&Math.abs(v)<=b*Math.pow(Math.sin(Math.PI*Math.min(1,.06+u/l*.94)),.8)+.25?[u,v]:null};
   for(let y=-16;y<=16;y++)for(let x=5;x<37;x++){const q=f(x,y);if(!q){if(f(x+1,y)||f(x-1,y)||f(x,y+1)||f(x,y-1))z.pix(x,y,R);continue}
    const o=si<0?-q[1]:q[1],hell=(x-X)*.1-(y-Y)*.09;z.pix(x,y,schnitt&&q[0]>E-1.2-q[1]*.35?W:Math.abs(q[1])<.55?g:(q[1]<0?hell>.2?C:c:hell>.9?c:hell>-.2?G:g))}};
  // drei Paare, das hinterste zuerst; je Seite ein Blatt ist abgeschnitten
  blatt(16,-1,-1.8,14,3.4);blatt(16,1,1.8,14,3.4,9.5);
  blatt(19,-1,-1.4,15,3.5,11);blatt(19,1,1.4,15,3.5);
  blatt(22,-1,-.88,13,3.1);blatt(22,1,.88,13,3.1);
  // Silberkern mit Kragen, darauf II
  z.rect(13,-4,8,9,R);z.rect(14,-3,6,7,M);z.line(14,-3,19,-3,W);z.line(14,-2,19,-2,L);z.line(14,3,19,3,S);z.line(16,-1,16,1,R);z.line(18,-1,18,1,R);
  z.rect(20,-3,11,7,R);z.rect(20,-2,10,5,M);z.line(20,-2,29,-2,H);z.line(20,-1,29,-1,L);z.line(20,2,29,2,S);for(const x of[22,25,28]){z.pix(x,0,G);z.pix(x+1,0,c)}
  // leere Fassung: vier Krallen um ein dunkles Loch, ein Splitter ist geblieben
  z.poly([[28,-4],[31,-4],[33,-6],[36,-6],[37,-5],[37,-1],[35,-1],[34,-2],[34,3],[35,2],[37,2],[37,6],[36,7],[33,7],[31,5],[28,5]],R);
  z.rect(29,-3,3,7,L);z.line(29,-3,31,-3,W);z.line(29,3,31,3,D);z.line(31,-3,33,-5,H);z.line(33,-5,35,-5,W);z.line(35,-4,35,-2,L);z.line(31,4,33,6,M);z.line(33,6,35,6,L);z.line(35,3,35,5,M);
  z.rect(32,-2,1,5,k);z.pix(32,1,r);z.pix(32,2,r);z.pix(33,2,'#ff8a80')}
});
