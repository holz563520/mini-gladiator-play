// NW035 Iklwa (Kurzschwert 5). Vorbild: iklwa der Zulu, die kurze Stoßwaffe, die Shaka eingeführt haben soll, 19. Jh.: langes, breites Eisenblatt mit Mittelgrat, die Angel im Holzschaft, darüber eine nass aufgezogene Manschette aus Kuhschwanzhaut, am Schaft Drahtwicklung, das Schaftende verdickt, damit die Hand beim Herausziehen nicht abrutscht. Schaft hier kürzer als beim Vorbild (dort rund 75 cm), sonst wäre es ein Speer.
AT3ARSENALBILD.neu('nw035',{
 satz:'Named after the sound it makes on the way out.',
 spitze:38,
 flaechen:[[14,-5,24,11]],
 male(z,q){const R='#17191c',G=new Map,p=(x,y,c)=>G.set((x+60)*200+y+60,[x,y,c]);
  const rand=()=>{for(const [x,y] of G.values())for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<38&&!G.has((x+a+60)*200+y+e+60))z.pix(x+a,y+e,R);for(const [x,y,c] of G.values())z.pix(x,y,c);G.clear()};
  // Blatt: gleich hinter dem Hals am breitesten, dann lang auslaufend; Mittelgrat, oben Licht, unten Schatten, Schneiden blank geschliffen
  const F=[1,1,2,3,4,4,4,4,4,4,3,3,3,3,3,2,2,2,2,1,1,1,0,0];
  F.forEach((h,i)=>{const x=14+i;for(let y=-h;y<=h;y++)p(x,y,h===0?'#eef6f7':i<3?(y<0?'#8e9ba1':'#525e65'):y===-h?'#f4fbfb':y===h?'#cfdade':y===0?'#dfe9ec':y<0?'#93a2a9':'#67757d')});
  for(const [x,y] of[[19,2],[23,1],[24,2],[28,1],[21,-2],[26,-1]])p(x,y,y>0?'#55626a':'#a9b7bd');
  rand();
  // Schaft: dunkles Hartholz, hinten verdickt
  for(let x=-18;x<9;x++){const h=x<-15?2:1;for(let y=-h;y<=h;y++)p(x,y,y===-h?'#a8743f':y===h?'#4c2c18':y===0&&(x%7===0||x%7===-3)?'#5d381e':'#7c4e2a')}
  p(-18,-2,'#c08c54');p(-18,2,'#3c2212');p(-18,0,'#c99a63');p(-18,-1,'#c99a63');p(-18,1,'#a8743f');rand();
  // Drahtwicklung: Messing und Kupfer im Wechsel
  for(const [a,b] of[[-13,-9],[4,8]])for(let x=a;x<b;x++){const m=(x-a)%2;z.pix(x,-1,m?'#ffe6a0':'#e79a6a');z.pix(x,0,m?'#d9a743':'#b4603a');z.pix(x,1,m?'#8e6420':'#6f3420')}
  // Manschette aus Haut, vorn und hinten umgeschlagen, mit Haarrest am Rand
  for(let x=8;x<15;x++){const h=x===8||x===14?1:2;for(let y=-h;y<=h;y++)p(x,y,y===-h?'#e2c69a':y===h?'#7a5a3a':(x+y)%3===0?'#a38158':'#c5a274')}rand();
  z.pix(8,-3,'#f0e2c4');z.pix(10,-4,'#f0e2c4');z.pix(9,4,'#d8c19a');z.pix(11,4,'#f0e2c4')}
});
