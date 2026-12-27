// NW338 Tower Guard (Bogen 6+). Vorbild für die Oberfläche: ostasiatische Lackkunst, schwarzer Lack mit eingelegten Blüten und Ranken aus Perlmutt (Korea: Najeon Chilgi; Japan: Raden, dort auch an Köchern), dazu schwarz lackierte Bogen mit Bastbändern.
// Erfunden: der Bogen selbst. Auf seinem Rücken stehen Zinnen wie auf einer Wehrmauer, die Enden sind kleine Wachtürme mit Spitzdach, der Griff ist das Tor.
AT3ARSENALBILD.neu('nw338',{
 satz:'Nobody passes the tower. Several people are still lying there.',
 spitze:16,
 flaechen:[[4,-21,13,16],[4,5,13,17]],
 male(z,q){const R='#07070b',K='#1c1b26',k='#34334a',h='#5d5c7e',W='#f4fbf6',T='#a9e6dc',V='#dcb8ea',L='#b9d0fa',r='#a52a2c',t='#e2604e',G='#d6a53f',C='#ffeaa6',S='#86601f';
  // Arm als Kurve [x, y, halbe Dicke]: fast gerade wie eine Mauer, dann steil nach innen
  const P=[[6,0,1.6],[8,4,1.6],[10,8,1.6],[11,12,1.6],[9.6,16,1.6],[5.8,19,1.5],[0,21.4,1.4],[-4,22.6,1.2]],m=new Map();let w=0,ox=6,oy=0;
  for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let j=0;j<=14;j++){const t=j/14,f=n=>.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-d[n])*t*t+(3*b[n]-a[n]-3*c[n]+d[n])*t*t*t),x=f(0),y=f(1),u=b[2]+(c[2]-b[2])*t,l=Math.hypot(x-ox,y-oy),nx=l?(y-oy)/l:1,ny=l?-(x-ox)/l:0;w+=l;ox=x;oy=y;
   for(let X=Math.floor(x-4);X<=x+4;X++)for(let Y=Math.floor(y-4);Y<=y+4;Y++){const e=Math.hypot(X-x,Y-y);if(e>u+.2)continue;const n=X+','+Y,k=m.get(n);if(!k||e<k[4])m.set(n,[X,Y,w,((X-x)*nx+(Y-y)*ny)/u,e])}}}
  // Zinnen: je drei breit, zwei hoch, außen auf dem Rücken [x, y]
  const Z=[[12,5],[14,10],[14,15],[8,21]];
  for(const s of[1,-1]){const o=s<0;
   for(const[x,y]of Z)z.rect(x-2,s*y-2,5,5,R);
   for(const[x,y]of m.values())for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])if(!m.has((x+a)+','+(y+c)))z.pix(x+a,s*(y+c),R);
   for(const[x,y]of Z){z.rect(x-1,s*y-1,3,3,K);if(x>8)z.line(x+1,s*y-1,x+1,s*y+1,h);z.line(x,s*y-1,x+1,s*y-1,h);z.pix(x,s*y,k)}
   // schwarzer Lack: schmaler Glanz außen, Goldstaub innen
   for(const[x,y,g,v]of m.values())z.pix(x,s*y,v>.62?h:v>.15?k:v<-.7&&Math.floor(g)%3===0?S:K);
   // Perlmutt: Blüten aus vier Splittern, dazwischen Ranken; jeder Splitter schillert anders
   for(const[x,y]of[[9,7],[11,13],[5,19]]){z.pix(x,s*y,C);z.pix(x+1,s*y,T);z.pix(x-1,s*y,V);z.pix(x,s*(y+1),L);z.pix(x,s*(y-1),W)}
   for(const[x,y,f]of[[10,10,W],[11,10,T],[11,16,V],[9,16,W],[8,18,L],[2,20,T],[1,21,W],[7,4,L]])z.pix(x,s*y,f);
   // Wachturm am Ende: Schaft, Fensterschlitz, rotes Spitzdach mit Goldknauf
   const p=(P,f)=>z.poly(P.map(([x,y])=>[x,o?1-y:y]),f);
   p([[-8,20],[-2,20],[-2,27],[0,27],[0,28],[-3,32],[-4,35],[-5,35],[-6,32],[-9,28],[-9,27],[-8,27]],R);
   p([[-7,21],[-3,21],[-3,27],[-7,27]],K);z.line(-3,s*24,-3,s*26,h);z.line(-6,s*24,-6,s*26,k);z.pix(-5,s*25,C);z.pix(-5,s*24,G);
   p([[-8,27],[-1,27],[-4,32],[-5,32]],r);z.line(-2,s*28,-3,s*30,t);z.line(-8,s*27,-2,s*27,o?G:S);z.pix(-5,s*32,G);z.pix(-4,s*32,C);z.pix(-5,s*33,C);
   z.rect(-5,o?-23:22,3,2,'#efe3c4')}
  // Griff: das Tor. Rote Seide, Goldrahmen, ein Rundbogen aus Perlmutt
  z.rect(2,-6,8,13,R);z.rect(3,-5,6,11,r);z.line(8,-5,8,5,t);z.rect(3,-5,6,1,G);z.rect(3,5,6,1,G);z.line(6,-5,8,-5,C);for(let y=-3;y<5;y+=2)z.line(3,y,4,y,'#6d171d');
  z.poly([[5,-3],[9,-3],[9,4],[5,4],[4,2],[4,-1]],R);z.line(5,-2,8,-2,W);z.line(4,-1,4,1,T);z.line(5,2,8,2,V);z.rect(6,-1,3,3,K);z.pix(7,0,L)}
});
