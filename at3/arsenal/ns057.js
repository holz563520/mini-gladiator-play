// NS057 Sutton Hoo Round (Mittlerer Rundschild 6). Vorbild: der Prunkschild aus dem Schiffsgrab von Sutton Hoo (Suffolk, frühes 7. Jh., British Museum): Lindenholz mit Haut, vergoldeter Raubvogel mit krummem Schnabel, Drache mit Flügelpaaren und Zähnen, Goldfelder am Rand, Tierköpfe mit Granataugen, schwerer Eisenbuckel. Vogel links und Drache rechts stehen hier über den Rand hinaus.
AT3ARSENALBILD.neu('ns057',(()=>{
 const scheibe=(x,y,r=136)=>x*x+y*y<=r,P=(w,r)=>[Math.cos(w)*r,Math.sin(w)*r];
 // Zug aus Kreisen entlang einer Linie: [x, y, Halbmesser] …; liefert, wie weit innen der Punkt liegt (0 = daneben)
 const zug=L=>(x,y)=>{let b=0;for(let i=0;i<L.length-1;i++){const[a,c,r]=L[i],[d,e,s]=L[i+1],u=d-a,v=e-c,t=Math.max(0,Math.min(1,((x-a)*u+(y-c)*v)/(u*u+v*v))),R=r+(s-r)*t,h=1-Math.hypot(x-a-u*t,y-c-v*t)/R;if(h>=0)b=Math.max(b,h+.01)}return b};
 const vogel=[zug([[-7.5,-7,2.8],[-10,-7,3]]),zug([[-11,-7.6,2.4],[-14,-6.6,2.1],[-14.8,-2.6,1.7]]),zug([[-7,-5,2],[-8,2,2.2],[-6,6,1.8]]),zug([[-6.5,5,1.8],[-9.5,9,1.9],[-11,10.8,2.3]])],
  drache=[zug([[5,8,1.2],[7.6,5,1.8],[8.4,0,1.9],[7,-6,1.9],[8,-8.6,2.4]]),zug([[8,-9.4,2.3],[11,-12.6,1.8],[14,-14.4,1.1]]),zug([[9.5,-7.6,1.8],[13,-9,1.4],[15,-10.4,1]]),
   ...[-.1,.3,.7].map(w=>zug([[...P(w,8.8),2],[...P(w+.1,12.4),1.5],[...P(w+.2,15),.8]])),zug([[5,8,1.4],[3,12,1.4],[5.4,14.6,1.1]])];
 const alle=vogel.concat(drache),auf=(x,y)=>alle.some(t=>t(x,y)>0);
 // Goldblech mit Licht oben links; m = −1 spiegelt für die Rückseite
 const blech=(z,m,F)=>{for(let y=-19;y<=19;y++)for(let x=-19;x<=19;x++)for(let i=alle.length-1;i>=0;i--){const h=alle[i](m*x,y);if(h<=0)continue;const l=alle[i](m*(x-1),y-1)<=0,d=alle[i](m*(x+1),y+1)<=0;z.pix(x,y,l?F[0]:d?F[2]:F[1]);break}};
 return{
 satz:'Buried with a king. The king did not need it back.',
 umriss:(x,y)=>scheibe(x,y)||auf(x,y),
 vorn(z,q){const f=z.farben,G='#dca43a',L='#ffe795',W='#fffbe0',g='#96631d',D='#2a130f',R='#c8202c',r='#ff7a6c',I='#87949b',J='#d3dde0',K='#4b565d';
  for(let y=-12;y<=12;y++)for(let x=-12;x<=12;x++){if(!scheibe(x,y))continue;const d=Math.hypot(x,y),l=x+y,w=Math.atan2(y,x);
   // Randfelder aus Goldfolie mit Flechtband, dazwischen Granate; Ring in der Farbe des Hauses; dunkle Haut
   const n=Math.floor((w+Math.PI)*24/Math.PI/2+.5)%4;
   z.pix(x,y,d>9.7?(n===0?R:n===2?(l<0?W:L):l>6?g:G):d>8.7?f.stoff:l<-6?'#6b3530':l>6?'#36161a':'#4f2325')}
  // dunkle Kante unter den Beschlägen
  for(let y=-12;y<=12;y++)for(let x=-12;x<=12;x++)if(scheibe(x,y,118)&&!auf(x,y)&&(auf(x-1,y)||auf(x,y-1)||auf(x+1,y)))z.pix(x,y,D);
  blech(z,1,[L,G,g]);
  // Vogel: Auge aus Granat, Zellwerk im Flügel, Kralle
  z.rect(-11,-8,3,3,D);z.pix(-10,-7,R);z.pix(-10,-8,r);z.pix(-13,-6,g);z.pix(-14,-5,g);for(const[x,y]of[[-7,-3],[-8,0],[-7,3]]){z.pix(x,y,R);z.pix(x,y+1,D)}z.pix(-11,11,D);z.pix(-10,10,g);
  // Drache: Granatauge, Zähne, Granatreihe im Rücken
  z.pix(8,-9,D);z.pix(9,-10,R);z.pix(8,-10,r);z.pix(9,-9,D);z.pix(12,-11,W);z.pix(13,-11,W);z.pix(11,-10,W);for(const[x,y]of[[8,-5],[9,-2],[9,1],[8,4]]){z.pix(x,y,R);z.pix(x-1,y,g)}
  // Eisenbuckel mit Goldflansch, Mitte ein Granat
  z.kreis(0,0,4.6,D);z.kreis(0,0,4,G);for(const[x,y]of[[-3,-3],[0,-4],[-4,0]])z.pix(x,y,W);for(const[x,y]of[[3,3],[0,4],[4,0]])z.pix(x,y,g);z.kreis(0,0,3,K);z.kreis(0,0,2,I);z.pix(-1,-1,J);z.pix(-1,-2,J);z.pix(-2,-1,J);z.pix(0,0,R);z.pix(0,-1,r)},
 hinten(z,q){const f=z.farben,W='#a8804f',V='#c89f6a',X='#7a5733',D='#35200f',G='#dca43a',L='#ffe795',g='#96631d',I='#87949b',J='#d3dde0';
  blech(z,-1,[G,'#b57f2b',g]);
  for(let y=-12;y<=12;y++)for(let x=-12;x<=12;x++){if(!scheibe(x,y))continue;const d=Math.hypot(x,y),l=x+y;z.pix(x,y,d>10.2?(l<-7?L:l>7?g:G):d>9.3?D:(x+40)%5===0?X:l>8?X:(x+40)%5===1?V:W)}
  // umgeschlagene Niete der Beschläge
  for(const[x,y]of[[8,-6],[8,3],[-7,-7],[-8,1],[-6,7]]){z.pix(x,y,L);z.pix(x+1,y+1,D)}
  // Buckelloch, lange Eisenleiste, an beiden Enden ein vergoldeter Tierkopf mit Granatauge
  z.kreis(0,0,4,D);z.kreis(0,0,3,'#1c2226');z.rect(-1,-7,3,15,D);z.rect(-1,-7,2,15,I);z.line(-1,-7,-1,7,J);
  for(const s of [-1,1]){z.rect(-2,s>0?6:-9,5,4,D);z.rect(-2,s>0?6:-8,4,3,G);z.pix(-2,s>0?6:-8,L);z.pix(-1,s*7,'#c8202c');z.pix(1,s*8,g)}
  z.rect(-2,-3,5,7,D);z.rect(-2,-3,4,6,'#6b452b');for(const y of [-2,0,2])z.line(-2,y,1,y,'#3a2316');z.pix(-2,-3,'#93643f')}
}})());
