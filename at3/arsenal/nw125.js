// NW125 Nail Garden (Keule 1+). Vorbild: genagelte Bauernkeule der Hussitenkriege, 15. Jh.: gedrechselter Eschenkopf in Tonnenform, von zwei Eisenbändern gehalten, ringsum mit geschmiedeten Vierkantnägeln beschlagen, die kreuz und quer stehen; ein paar sind krumm, einer fehlt; Griff mit Hanfschnur umwickelt.
AT3ARSENALBILD.neu('nw125',{
 satz:'Planted in spring. Watered in every village since.',
 spitze:29,
 flaechen:[[7,-13,22,27]],
 male(z,q){const R='#211914',W='#9a6c3f',V='#c4935a',G='#deb57c',X='#6b4628',N='#4a2f1c',E='#515a60',L='#8b979d',H='#eaf2f1',D='#333a40',S='#b9a273',SD='#7d6a45',B='#8a4a2c';
  // Nägel ringsum: dunkler Umriss, heller Schaft, blanke Spitze; sie stecken im Holz und kommen darum zuerst
  const n=(x,y,a,b,u,v)=>{z.line(x-1,y,a-1,b,R);z.line(x+1,y,a+1,b,R);z.line(a,b,u,v,R);z.pix(u,v+Math.sign(v-y),R);z.line(x,y,a,b,L);z.pix(u,v,H);z.pix(a,b,H)};
  n(10,-5,9,-9,8,-10);n(14,-6,14,-11,14,-12);n(18,-6,19,-10,21,-11);n(22,-5,24,-9,25,-10);
  n(9,5,7,9,6,9);n(13,6,13,10,13,11);n(17,6,18,11,18,12);n(22,5,23,8,25,8);
  // nach vorn: drei Nägel, der mittlere ist der längste
  z.poly([[23,-2],[26,-2],[29,0],[29,1],[26,2],[23,2]],R);z.line(24,0,28,0,H);z.line(24,-1,26,-1,L);
  z.line(24,-5,28,-6,R);z.line(24,-3,28,-5,R);z.line(24,-4,27,-5,L);z.pix(27,-5,H);
  z.line(24,3,27,5,R);z.line(23,5,27,6,R);z.line(23,4,27,5,L);z.pix(27,5,H);
  // Stiel: Esche, hinten verdickt
  z.poly([[-18,-3],[-15,-3],[-13,-2],[8,-2],[8,3],[-13,3],[-15,4],[-18,4]],R);z.rect(-17,-2,3,5,W);z.rect(-14,-1,22,3,W);z.rect(-17,-2,3,1,V);z.line(-14,-1,7,-1,V);z.line(-14,1,7,1,X);
  // Hanfschnur um den Griff
  z.rect(-9,-2,15,5,R);z.rect(-9,-1,15,3,S);for(let x=-8;x<6;x+=2)z.line(x,1,x+1,-1,SD);z.line(5,2,7,5,S);z.pix(7,6,SD);
  // Kopf: Tonne, an beiden Enden eingezogen
  const o=[3,4,5,6,6,7,7,7,7,7,7,7,7,6,6,5,4,3];
  o.forEach((h,i)=>z.rect(7+i,-h,1,2*h+1,R));
  o.forEach((h,i)=>{if(!i||i>16)return;h--;const x=7+i;z.rect(x,-h,1,2*h+1,W);z.rect(x,-h,1,2,V);z.rect(x,h-1,1,2,X);z.pix(x,h,N);if(h>4)z.pix(x,1-h,G)});
  // Maserung und Riss
  z.line(12,-2,19,-2,X);z.line(13,2,18,2,X);z.line(15,0,20,1,N);z.pix(14,0,N);
  // Eisenbänder
  for(const x of[10,21]){const h=x<15?5:5;z.rect(x-1,-h-1,1,2*h+3,R);z.rect(x,-h,2,2*h+1,E);z.rect(x,-h,2,3,L);z.pix(x,-h+1,H);z.rect(x,h-2,2,3,D);z.rect(x+2,-h-1,1,2*h+3,R)}
  // Nägel, die auf uns zeigen: Kopf mit Schlagschatten; ein leeres Loch mit Rostfahne
  for(const[x,y]of[[14,-4],[18,-4],[16,-1],[14,3],[19,3]]){z.rect(x,y,3,3,N);z.rect(x,y,2,2,L);z.pix(x,y,H)}
  z.pix(19,-1,R);z.pix(19,0,B);z.pix(19,1,B)}
});
