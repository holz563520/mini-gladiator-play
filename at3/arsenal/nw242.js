// NW242 Sawmill (Zweihänder 0+). Vorbild: Zwei-Mann-Säge, wie sie schon die Römer kannten: langes Eisenblatt, Zähne abwechselnd nach links und rechts geschränkt, an jedem Ende ein aufrechter Holzgriff. Hier vorn schräg abgebrochen, der eine aufrechte Griff ist jetzt die Parierstange, dahinter steckt eine lange Stange in der Tülle; Zähne krumm, einer fehlt.
AT3ARSENALBILD.neu('nw242',{
 satz:'A tool for two men. Only one of them enjoys it.',
 spitze:55,
 flaechen:[[16,-6,39,15]],
 male(z,q){const R='#1c1a19',W='#8f6238',H='#c4945a',V='#a97a48',D='#623f22',I='#e2be88',M='#7d888b',L='#a4afb0',G='#dfe6e3',K='#525c60',T='#363e42',O='#84452a',U='#b56c3b',B='#c5aa6d',C='#84693d',S='#ead6a4';
  // Zähne: gleichmäßige Dreiecke mit steiler Vorderkante; zwei sind verbogen, einer ist nur noch ein Stumpf
  const Z=[[16,20,7],[21,25,7],[26,33,6],[31,35,7],[41,42,8],[46,50,5]];
  Z.forEach(([m,x,y])=>z.poly([[m-1,2],[m+6,2],[x+1,y+1],[x,y+1]],R));
  // Blatt: gerader Rücken, vorn schräg abgebrochen
  z.poly([[14,-5],[45,-5],[50,-3],[55,0],[55,1],[51,3],[14,3]],R);
  z.poly([[15,-4],[44,-4],[49,-2],[53,0],[54,0],[50,2],[15,2]],M);
  Z.forEach(([m,x,y],i)=>{const f=i&1;z.poly([[m,2],[m+4,2],[x,y]],f?'#69767a':L);z.line(m+4,2,x,y,f?L:'#f6faf6')});
  // Licht am Rücken, Walzspuren, dunkler Streifen über den Zähnen
  z.line(15,-4,44,-4,G);z.line(18,-3,44,-3,L);z.line(45,-3,49,-2,G);z.line(50,-1,52,0,G);z.line(50,0,54,0,G);z.line(16,1,48,1,K);
  // abgebrochener Zahn: nur ein Stumpf
  z.rect(36,2,4,2,R);z.rect(36,2,3,1,L);z.pix(38,2,G);z.pix(36,2,O);
  // Rost in Flecken, eingetrocknetes Harz, noch ein paar Späne zwischen den Zähnen
  z.rect(19,-2,3,2,O);z.pix(20,-2,U);z.pix(22,-1,O);z.rect(36,-2,4,1,O);z.pix(37,-1,U);z.pix(38,-2,U);z.pix(47,0,O);
  z.pix(21,4,S);z.pix(26,4,B);z.pix(26,3,S);
  // Riss, der irgendwann den Rest kostet
  z.line(31,-4,32,-2,T);z.pix(32,-1,T);z.pix(33,0,T);
  // Stange: lang genug für beide Hände, mit Kappe aus Seil
  z.poly([[-20,-2],[13,-2],[13,3],[-20,3],[-21,2],[-21,-1]],R);z.rect(-20,-1,33,3,W);z.line(-20,-1,12,-1,H);z.line(-20,1,12,1,D);z.rect(-20,-1,1,3,I);z.line(-15,0,-12,0,D);z.line(2,0,5,0,D);
  for(const [x,b] of[[-10,8],[5,4]])for(let i=0;i<b;i++){z.line(x+i,1,x+i,-1,i&1?C:B);if(!(i&1))z.pix(x+i,-1,S)}
  z.line(-3,2,-4,6,R);z.line(-2,3,-3,6,R);z.line(-3,3,-4,5,B);
  // aufrechter Sägegriff als Parierstange, Tülle aus Blech mit zwei Nieten
  z.poly([[11,-7],[14,-7],[15,-6],[15,6],[14,7],[11,7],[10,6],[10,-6]],R);z.rect(11,-6,4,13,V);z.line(11,-6,11,5,H);z.line(14,-5,14,6,D);z.line(12,-6,13,-6,I);z.pix(12,-3,D);z.pix(12,4,D);z.pix(13,5,D);
  z.rect(9,-2,9,5,R);z.rect(10,-1,7,3,K);z.line(10,-1,16,-1,L);z.line(10,1,16,1,T);z.pix(11,0,G);z.pix(15,0,G)}
});
