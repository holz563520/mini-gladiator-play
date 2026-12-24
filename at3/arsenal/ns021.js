// NS021 Barrel Top (Kleiner Rundschild 0). Vorbild: Fassboden, wie ihn Küfer seit der Römerzeit bauen: ein Kreis aus stumpf gestoßenen Brettern, nur mit Holzdübeln verbunden, der Rand für die Nut im Fass flach abgeschrägt, dazu eingebrannter Stempel (auf römischen Fässern belegt) und Zapfloch mit Spund. Hier sind die Bretter verrutscht, das äußerste fehlt, zwei Dübel stehen heraus.
AT3ARSENALBILD.neu('ns021',{
 satz:'The barrel died of thirst. So did the owner.',
 umriss:(x,y)=>{const v=x<-6?2:x<-1?0:x<4?-1:1;return x<=7&&x*x+(y-v)*(y-v)<=110||x>7&&x<=11&&(y>=-6&&y<=-4||y>=3&&y<=5)},
 vorn(z,q){const f=z.farben,W='#a97b4b',H='#d2a56e',L='#e3bd88',X='#83592f',D='#3b2414',S='#5c3a20',V='#6e2030',v='#8f3044',P='#e6cf9c',B=[W,'#b98a56','#a07244','#8f6338'];
  z.rect(-12,-14,24,29,D);
  const v0=[2,0,-1,1],x0=[-11,-6,-1,4],x1=[-7,-2,3,7];
  for(let i=0;i<4;i++)for(let x=x0[i];x<=x1[i];x++)for(let y=-13;y<=13;y++){const r=Math.hypot(x,y-v0[i]);if(r>11.1)continue;
   // abgeschrägter Rand: oben links hell, unten rechts dunkel
   const l=x+y;z.pix(x,y,r>8.5?(l<-2?L:l>8?S:X):x===x0[i]?H:x===x1[i]?(i<3?D:X):B[i])}
  // Maserung und ein Ast
  for(const [x,a,b,c] of [[-8,3,6,X],[-4,2,6,X],[2,5,7,X],[5,2,5,S],[-5,-1,3,L]])z.line(x,a,x,b,c);z.rect(-9,-1,2,2,S);z.pix(-9,-1,D);
  // eingebrannter Stempel oben: ein Winkel und ein Strich
  for(const [x,y] of [[-5,-4],[-4,-5],[-3,-6],[-2,-5],[1,-7],[1,-6],[1,-5],[1,-4]])z.pix(x,y,D);
  // zwei Holzdübel, wo das letzte Brett war
  for(const y of [-5,4]){z.rect(6,y-1,6,3,D);z.rect(7,y,4,1,P);z.pix(10,y,'#fff3cf')}
  // Zapfloch mit Spund: Lappen in der Farbe des Hauses darum, Wein ist herausgelaufen
  z.line(0,4,0,11,V);z.line(1,4,1,9,v);z.line(-1,5,-1,8,V);z.pix(0,11,v);
  z.kreis(0,1,3,D);for(const [x,y] of [[-1,-1],[0,-1],[1,-1],[-2,0],[-2,1],[-2,2],[2,0],[2,1],[2,2],[-1,3],[0,3],[1,3]])z.pix(x,y,f.stoff);z.rect(-1,0,3,3,P);z.pix(-1,0,'#fff3cf');z.pix(1,2,X);z.pix(0,2,H);z.pix(1,1,H)},
 hinten(z,q){const f=z.farben,W='#8d6741',H='#a98051',X='#6b4a2b',D='#33200f',S='#4c3019',V='#57202b',P='#d8c090',B=['#7f5b38',W,'#96704a','#876139'];
  z.rect(-12,-14,24,29,D);
  // gespiegelt: das fehlende Brett ist links; innen vom Wein dunkel
  const v0=[1,-1,0,2],x0=[-7,-3,2,7],x1=[-4,1,6,11];
  for(let i=0;i<4;i++)for(let x=x0[i];x<=x1[i];x++)for(let y=-13;y<=13;y++){const r=Math.hypot(x,y-v0[i]);if(r>11.1)continue;const l=x+y;z.pix(x,y,r>8.5?(l<-2?H:S):x===x0[i]?H:x===x1[i]&&i<3?D:B[i])}
  for(const [x,a,b] of [[-5,-7,-2],[-1,3,7],[4,-8,-5],[8,3,6]])z.line(x,a,x,b,X);
  for(let y=6;y<13;y++)for(let x=-9;x<=10;x++)if((x*5+y*3)%7<2&&Math.hypot(x,y)<9)z.pix(x,y,V);
  for(const y of [-5,4]){z.rect(-11,y-1,6,3,D);z.rect(-10,y,4,1,P)}
  // Spund steht innen vor, zwei Nagelleisten und ein Strick als Griff
  z.rect(-1,0,3,3,D);z.rect(-1,0,2,2,P);
  for(const y of [-6,6]){z.rect(-6,y-1,14,3,D);z.rect(-6,y-1,14,2,H);for(const x of [-4,1,6])z.pix(x,y,f.kante)}
  z.rect(3,-4,3,9,D);z.rect(3,-4,2,9,'#c9ad78');for(let y=-4;y<5;y+=2)z.pix(4,y,'#8a6f45')}
});
