// NW102 Barn Door Hinge (Doppelaxt 0+). Vorbild: geschmiedete Langbänder von Scheunentoren, Mittelalter bis 18. Jh.: Querband mit eingerollten Enden, Hals mit gelochten Nagellöchern, Gewerbe aus drei Hülsen mit durchgestecktem Stift. Hier zwei ungleiche Bänder Rücken an Rücken, die Querbänder zur Schneide geschliffen, mit krummen Nägeln auf eine Torlatte mit Farbresten geschlagen; unten ist eine Rolle abgebrochen.
AT3ARSENALBILD.neu('nw102',{
 satz:'Stolen from a barn. The barn has been open ever since.',
 spitze:36,
 flaechen:[[13,-20,23,6],[13,14,23,6]],
 male(z,q){const R='#1c1816',M='#5b5f63',L='#858b8e',H='#aeb5b6',E='#e6ece8',D='#3b3e42',S='#8c4a29',T='#623019',W='#8a6b49',WH='#b1905f',WD='#5b432c',F='#7d3229',f='#a4493a',N='#767b7d',n='#c2c8c6';
  // Torlatte: kantig, vorn und hinten abgesägt, rote Farbe blättert ab
  z.rect(-16,-2,51,5,R);z.rect(-15,-1,49,3,W);z.line(-15,-1,33,-1,WH);z.line(-15,1,33,1,WD);z.line(-13,0,-10,0,WD);z.line(9,0,14,0,WD);
  z.rect(-15,-1,1,3,'#cfae78');for(const [x,w] of[[7,4],[12,2],[33,1]]){z.rect(x,-1,w,2,F);z.pix(x,-1,f)}z.pix(10,1,F);z.pix(-12,-1,F);z.pix(-11,-1,f);
  // Griff: Sackleinen mit Schnur
  z.rect(-9,-3,14,7,R);z.rect(-8,-2,12,5,'#8f7c5a');z.line(-8,-2,3,-2,'#b7a37a');z.line(-8,2,3,2,'#655638');for(let x=-7;x<3;x+=4){z.line(x,2,x+2,-2,'#4c3f2a')}
  // Hals der Bänder: am Gewerbe breit, nach außen schmaler
  const hals=s=>{z.poly([[19,0],[19,s*4],[21,s*9],[21,s*16],[28,s*16],[28,s*9],[30,s*4],[30,0]],R);z.poly([[20,0],[20,s*4],[22,s*9],[22,s*15],[27,s*15],[27,s*9],[29,s*4],[29,0]],M);z.line(20,s*4,22,s*9,s<0?L:M);z.line(22,s*9,22,s*14,s<0?L:M);z.line(28,s*4,26,s*9,D);z.line(26,s*9,26,s*14,D)};
  hals(-1);hals(1);
  // Querband oben: Schneide leicht gewölbt, beide Enden zu Rollen gebogen
  z.poly([[12,-15],[13,-18],[18,-20],[24,-21],[31,-20],[35,-18],[36,-15],[33,-14],[16,-14]],R);
  z.poly([[13,-15],[14,-17],[18,-19],[24,-20],[31,-19],[34,-17],[35,-15]],M);z.line(14,-17,18,-19,E);z.line(18,-19,30,-19,E);z.line(30,-19,34,-17,E);z.line(16,-17,32,-17,L);z.line(15,-15,33,-15,D);z.pix(22,-19,H);z.pix(27,-19,D);
  const rolle=(x,y,s,o)=>{// kleine Schnecke, innen frei
   z.rect(x-3,y-3,7,7,R);z.pix(x-3,y+(s<0?3:-3),R);z.rect(x-2,y-2,5,5,M);z.line(x-2,y-2,x+2,y-2,L);z.line(x-2,y+2,x+2,y+2,D);z.rect(x-1,y-1,3,3,R);z.loch(x-1,y-1,2,2);z.pix(x+o,y,M)};
  rolle(14,-12,-1,1);rolle(32,-12,-1,-1);
  // Querband unten: flacher, schief, vorn mit Rolle, hinten abgebrochen
  z.poly([[14,13],[33,14],[36,15],[35,18],[30,20],[22,20],[15,18],[13,16]],R);
  z.poly([[15,14],[33,15],[35,15],[34,17],[30,19],[22,19],[16,17],[14,15]],M);z.line(15,17,22,18,E);z.line(22,18,30,18,E);z.line(30,18,34,16,E);z.line(16,14,32,15,L);z.line(18,16,31,16,D);z.pix(25,18,D);z.pix(19,17,H);
  z.pix(13,14,T);z.pix(14,14,S);z.pix(14,15,S);
  rolle(32,12,1,-1);
  // Gewerbe: drei Hülsen um die Latte, der Stift schaut vorn heraus
  z.rect(17,-3,15,7,R);for(const [x,w] of[[18,4],[23,3],[27,4]]){z.rect(x,-2,w,5,M);z.rect(x,-2,w,1,L);z.rect(x,-1,w,1,H);z.rect(x,2,w,1,D)}z.rect(32,-1,3,3,R);z.rect(32,0,2,1,H)
  // Nagellöcher und Nägel, alle krumm
  for(const [x,y] of[[24,-12],[24,-7],[24,7],[24,12]]){z.rect(x-1,y-1,3,2,R);z.pix(x,y-1,n);z.pix(x+1,y,N)}
  z.line(22,8,17,9,R);z.line(22,6,18,7,R);z.line(23,7,18,8,N);z.line(17,8,17,6,N);z.line(16,8,16,6,R);z.pix(17,5,R);z.pix(17,6,n);
  z.line(9,-3,9,-6,R);z.line(10,-2,10,-5,N);z.line(10,-6,12,-6,N);z.line(9,-7,12,-7,R);z.line(11,-5,12,-5,R);
  // Rost läuft aus den Löchern
  z.line(23,-10,23,-9,S);z.pix(24,-5,S);z.pix(23,-4,T);z.pix(21,-16,S);z.pix(30,-17,S);z.pix(29,-17,T);z.line(25,9,25,10,S);z.pix(20,15,S);z.pix(28,16,S);z.pix(19,1,S);z.pix(28,1,S);z.pix(29,1,T);z.pix(24,0,S);z.pix(15,-10,S);z.pix(33,13,S)}
});
