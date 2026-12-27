// NW077 Seven-Branched Sword (Langschwert 6). Vorbild: Siebenarmiges Schwert im Isonokami-Schrein (Tenri, Japan), wohl spätes 4. Jh., Geschenk aus dem koreanischen Baekje: Eisen, 74,9 cm, schmale Klinge mit sechs versetzten Seitenzweigen, die sich nach vorn biegen, Inschrift in Gold eingelegt. Vom Original blieb nur die Angel; Griff, Ringknauf und Zwinge sind erfunden, die Inschrift ist nur angedeutet.
// Regel 9: Mit den Zweigen ist die Klinge 17 hoch, weil man das Schwert genau an ihnen erkennt; Klinge und Zweige bleiben dünn.
AT3ARSENALBILD.neu('nw077',{
 satz:'Seven points. You will only remember the first.',
 spitze:50,
 flaechen:[[12,-8,38,17]],
 male(z,q){const R='#12161c',G=new Map,p=(x,y,c)=>G.set((x+60)*200+y+60,[x,y,c]),H='#eef6f8',L='#a9bcc6',M='#71858f',D='#46565f',T='#2f3c45',B='#e8b440',N='#fff0a6',b='#94641e',V='#3a1a20',v='#6d2b31',k='#200d12';
  const rand=()=>{for(const [x,y] of G.values())for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<50&&!G.has((x+a+60)*200+y+e+60))z.pix(x+a,y+e,R);for(const [x,y,c] of G.values())z.pix(x,y,c);G.clear()};
  // sechs Zweige, links und rechts versetzt: Bogen aus der Klinge, dann nach vorn in eine Spitze
  for(const [x0,s] of[[13,1],[18,-1],[23,1],[28,-1],[33,1],[38,-1]]){
   for(const [dx,y,c] of[[0,2,M],[1,2,M],[2,2,D],[0,3,L],[1,3,M],[2,3,D],[1,4,L],[2,4,M],[3,4,D],[1,5,L],[2,5,M],[3,5,M],[4,5,D],[2,6,H],[3,6,L],[4,6,M],[5,6,H],[6,6,H],[5,5,D]])p(x0+dx,s*y,s<0&&c===D?M:s>0&&c===H&&dx<4?L:c);
   p(x0+7,s*6,H);p(x0+3,s*4,s<0?D:T)}
  // Klinge: schmal, Grat in der Mitte
  for(let x=11;x<50;x++){const h=x<44?2:x<48?1:0;for(let y=-h;y<=h;y++)p(x,y,h===0?H:y===-h?H:y===h?D:y===0?(x<45?T:L):y<0?L:M)}rand();
  // Inschrift in Gold: kurze Zeichen auf dem Grat
  for(let x=14;x<43;x+=3){p(x,0,N);p(x+1,0,B);z.pix(x,0,N);z.pix(x+1,0,B);if(x%2)z.pix(x,1,b);else z.pix(x+1,-1,B)}G.clear();
  // Griff: dunkler Lack mit rotem Band und Goldnieten
  for(let x=-8;x<8;x++)for(let y=-1;y<2;y++)p(x,y,(x+y+20)%5<2?(y<0?'#a8443f':y?V:v):y<0?'#4a3038':y?k:V);for(const x of[-5,0,5])p(x,0,N);rand();
  // Zwinge und schmales Stichblatt aus Gold
  for(let y=-4;y<5;y++)for(let x=8;x<10;x++)p(x,y,x===8?(y<3?N:B):y>2?b:B);for(let y=-2;y<3;y++)p(10,y,y<0?N:y>1?b:B);rand();
  // Ringknauf aus Gold, offen
  for(const [x,y,c] of[[-9,-1,N],[-9,0,B],[-9,1,b],[-10,-3,N],[-11,-4,N],[-12,-4,N],[-13,-4,N],[-14,-3,N],[-15,-2,N],[-15,-1,N],[-15,0,B],[-15,1,B],[-15,2,B],[-14,3,b],[-13,4,b],[-12,4,b],[-11,4,b],[-10,3,b],[-10,-2,B],[-10,2,b],[-11,-3,B],[-13,-3,B],[-12,-3,B],[-14,-2,B],[-14,2,b],[-13,3,b],[-12,3,b],[-11,3,b],[-10,-1,B],[-10,0,B],[-10,1,b]])p(x,y,c);rand();
  z.loch(-13,-1,2,3)}
});
