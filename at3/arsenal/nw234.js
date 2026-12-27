// NW234 Monk's Spade (Hellebarde 4+). Vorbild: yueya chan („Mondsichelspaten“) wandernder Mönche in China (Horniman Museum 1968.327: Stahl, lange Tülle, Sichel mit hochgebogenen Enden, Messingplättchen zum Klirren): vorn ein glockenförmiger Spaten mit runder Schneide, hinten eine Mondsichel, an den Schultern des Spatens Messingringe.
// Der Spaten ist breiter als ein Drittel seiner Länge (Regel 9), sonst wäre er kein Spaten.
AT3ARSENALBILD.neu('nw234',{
 satz:'Buries the dead. Occasionally in advance.',
 spitze:56,
 flaechen:[[41,-10,15,21]],
 male(z,q){const R='#17191c',M='#8e9ca4',L='#bccace',H='#f4fbfa',D='#53616a',S='#3c4850',G='#d9a844',N='#ffe8a4',g='#8d6424',W='#6a2f22',v='#b9674a',X='#3f1a14';
  // Schaft: rotbraun lackiert, Messingringe, dunkle Schnur an beiden Händen
  z.rect(-12,-2,52,4,R);z.rect(-11,-1,50,2,W);z.line(-11,-1,38,-1,v);for(let x=12;x<36;x+=4)z.pix(x,0,X);
  z.rect(-9,-2,17,5,R);z.rect(-8,-1,15,3,'#3a332c');for(let x=-8;x<7;x+=3){z.line(x,1,x+2,-1,'#7d6f58')}z.line(-9,-1,-9,1,G);z.line(7,-1,7,1,G);
  for(const x of [18,27]){z.rect(x,-2,3,5,R);z.rect(x,-2,2,4,G);z.pix(x,-2,N);z.pix(x+1,1,g)}
  // Mondsichel hinten: Hörner zeigen nach hinten, innen und außen geschliffen
  z.rect(-14,-3,5,7,R);z.rect(-13,-2,3,5,G);z.line(-13,-2,-11,-2,N);z.line(-13,2,-11,2,g);z.line(-11,-1,-11,2,g);
  const ho=[[-13,0,3],[-14,2,3],[-15,4,2],[-16,5,2],[-17,6,2],[-18,6,2],[-19,7,1]];
  for(const s of [-1,1])for(const [x,y,h] of ho)for(let i=-1;i<=h;i++)z.rect(x-1,s*(y+i),3,1,R);
  for(const s of [-1,1])for(const [x,y,h] of ho)for(let i=0;i<h;i++)z.pix(x,s*(y+i),i===h-1?(s<0?H:M):i===0?L:s<0?M:D);
  z.pix(-14,0,L);
  // Tülle: lang, mit Wulst
  z.poly([[31,-2],[40,-3],[42,-4],[42,5],[40,4],[31,3]],R);z.rect(32,-1,9,3,M);z.line(32,-1,41,-1,H);z.line(32,1,41,1,D);z.rect(33,-2,2,5,G);z.pix(33,-2,N);z.pix(34,2,g);z.rect(39,-3,2,7,G);z.pix(39,-3,N);z.pix(40,3,g);z.line(39,-2,39,1,N);
  // Spaten: Schultern steigen an, Seiten schwingen aus, runde Schneide; je Spalte die halbe Breite
  const w=[3,3,3,3,4,4,5,5,6,7,8,9,8,6,2];
  w.forEach((h,i)=>{const x=41+i;z.rect(x,-h-1,1,2*h+3,R)});
  w.forEach((h,i)=>{const x=41+i,n=i>13?-1:w[i+1];for(let y=-h;y<=h;y++){const b=Math.abs(y),vor=i>=11&&b>=n;z.pix(x,y,vor?H:b===h?(y<0?H:D):b===h-1&&y>0?'#74838b':y<-1?L:M)}});
  // Mittelrippe, zwei Löcher, eingelegte Lotosblüte aus Messing
  z.line(41,0,46,0,H);z.line(41,1,46,1,D);
  z.pix(50,0,N);z.pix(49,-1,G);z.pix(49,1,G);z.pix(51,-1,G);z.pix(51,1,G);z.pix(50,-2,g);z.pix(50,2,g);z.pix(52,0,G);z.pix(48,0,g);
  z.line(52,-6,53,-4,M);z.line(52,6,53,4,M);z.pix(46,-3,R);z.pix(46,3,R)},
 // zwei Messingringe in den Löchern: hängen immer nach unten und schlagen beim Gehen und Zuschlagen gegeneinander
 lebt(c,t,p){const a=p.angle||0;for(let i=0;i<2;i++){const w=a+Math.sin(t*5.3+i*1.9)*.3,X=46+Math.round(Math.sin(w)*2.4),Y=(i?3:-3)+Math.round(Math.cos(w)*2.4);
   c.fillStyle='#4a3212';c.fillRect(X-1,Y-2,3,5);c.fillRect(X-2,Y-1,5,3);c.fillStyle='#e6b750';c.fillRect(X-1,Y-1,3,3);c.fillStyle='#4a3212';c.fillRect(X,Y,1,1);c.fillStyle='#fff0b8';c.fillRect(X-1,Y-1,1,1)}}
});
