// NW127 Mere (Keule 2). Vorbild: mere pounamu der Maori, Neuseeland: aus einem Stück grünem Nephrit geschliffen, flach wie ein großer Tropfen, vorn breit gerundet und rundum scharf, der Griff ohne Absatz, hinten ein Wulst mit Querrillen und Bohrloch, darin eine geflochtene Flachsschlaufe. Blatt breiter als ein Drittel seiner Länge, weil man den Mere genau an diesem Tropfen erkennt.
AT3ARSENALBILD.neu('nw127',{
 satz:'A family heirloom. It has met other families.',
 spitze:29,
 flaechen:[[7,-7,22,15]],
 male(z,q){const R='#0c1f19',D='#1d4c38',M='#2f7a56',L='#4fa577',H='#8fd6a4',G='#d8f7da',S='#143a2c',F='#c9ae74',K='#7c6237',X='#3a2c17';
  // Schlaufe aus geflochtenem Flachs, hängt hinter dem Wulst
  z.poly([[-13,2],[-10,2],[-9,6],[-9,11],[-11,14],[-14,14],[-16,11],[-16,6]],X);z.poly([[-13,4],[-11,4],[-11,10],[-12,12],[-13,12],[-14,10],[-14,6]],X);
  z.line(-13,3,-15,6,F);z.line(-15,6,-15,11,F);z.line(-14,13,-11,13,F);z.line(-10,11,-10,6,F);z.line(-10,6,-11,3,F);for(const[x,y]of[[-15,7],[-15,9],[-15,11],[-13,13],[-10,11],[-10,9],[-10,7]])z.pix(x,y,K);
  z.loch(-13,6,2,5);
  // Umriss: Wulst, schmaler Griff, dann ein langer Tropfen, der vorn rund endet
  const o=x=>x<-14?3:x<-10?4:x<-8?3:x<1?2:x<5?3:x<9?4:x<13?5:x<18?6:x<25?7:x<27?6:x<28?4:2;
  for(let x=-15;x<29;x++){const h=o(x);z.rect(x,-h,1,2*h+1,R)}
  // flaches Blatt: ebene Fläche, ringsum eine schmale geschliffene Fase
  for(let x=-14;x<28;x++){const h=o(x)-1;z.rect(x,-h,1,2*h+1,M);z.pix(x,-h,x>4?H:L);z.pix(x,h,D)}
  z.line(25,-5,26,-4,G);z.line(27,-3,27,1,G);z.line(27,2,27,3,H);z.line(25,5,26,5,L);z.line(18,-6,24,-6,G);
  // Politur: ein schräger Glanz quer über die Fläche, dazu eine Ader und zwei Wolken
  z.poly([[12,-4],[15,-5],[11,3],[8,3]],L);z.line(17,-5,13,3,L);z.line(13,-3,11,1,H);
  z.line(17,3,20,1,D);z.line(20,1,23,1,D);z.line(23,1,25,-1,D);z.pix(19,-3,D);z.pix(20,-3,D);z.pix(5,1,D);
  // Griff poliert, Wulst mit drei Rillen und Bohrloch
  z.line(-7,0,-1,0,L);z.line(-7,1,3,1,D);
  for(const x of[-13,-11,-9])z.rect(x,1-o(x),1,2*o(x)-1,S);z.rect(-12,0,2,2,R);z.pix(-12,2,F)}
});
