// NW337 Tutankhamun's Reflex (Bogen 6). Vorbild: die Verbundbogen aus dem Grab des Tutanchamun, vor allem Carters Nr. 48h: ganz mit Goldblech überzogen und farbig eingelegt. An einem anderen Bogen des Grabs bilden geschnitzte Gefangene die Kerben für die Sehne; die sind hier weggelassen.
// Erfunden: an ihrer Stelle offene Lotosblüten an den Enden, und die Glasringe in Blau, Rot und Grün rund um die Arme.
AT3ARSENALBILD.neu('nw337',{
 satz:'Buried with a boy king. He was not finished with it either.',
 spitze:15,
 flaechen:[[4,-20,12,15],[4,5,12,15]],
 male(z,q){const R='#1c1210',G='#e8b23a',N='#f7d873',C='#fff6c4',S='#a36c18',D='#6f450f',B='#2156b0',b='#5fa8f0',r='#b7352b',t='#f0785c',T='#2f9a83',l='#83dcc0',W='#f6ead0';
  // Arm als Kurve [x, y, halbe Dicke]
  const P=[[5.4,0,1.7],[7,4,1.8],[10.4,7.6,2.1],[12.6,11.6,2.1],[10.6,15.8,2],[5.4,18.8,1.7],[0,20.8,1.4],[-4,22.4,1.2],[-5,24.6,1.1]],m=new Map();let w=0,ox=5.4,oy=0;
  for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let j=0;j<=14;j++){const t=j/14,f=n=>.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-d[n])*t*t+(3*b[n]-a[n]-3*c[n]+d[n])*t*t*t),x=f(0),y=f(1),u=b[2]+(c[2]-b[2])*t,l=Math.hypot(x-ox,y-oy),nx=l?(y-oy)/l:1,ny=l?-(x-ox)/l:0;w+=l;ox=x;oy=y;
   for(let X=Math.floor(x-4);X<=x+4;X++)for(let Y=Math.floor(y-4);Y<=y+4;Y++){const e=Math.hypot(X-x,Y-y);if(e>u+.2)continue;const n=X+','+Y,k=m.get(n);if(!k||e<k[4])m.set(n,[X,Y,w,((X-x)*nx+(Y-y)*ny)/u,e])}}}
  // Glasringe: Weg vom Griff → Farbe (dunkel, hell)
  const ring=g=>g>=9&&g<11?[B,b]:g>=12&&g<13.4?[r,t]:g>=19&&g<21?[B,b]:g>=27&&g<28.4?[T,l]:null;
  for(const s of[1,-1]){const o=s<0;
   for(const[x,y]of m.values())for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])if(!m.has((x+a)+','+(y+c)))z.pix(x+a,s*(y+c),R);
   // Goldblech: außen Glanz, innen Schatten, gepunztes Muster
   for(const[x,y,g,v]of m.values()){const k=ring(g);z.pix(x,s*y,k?(v>.35?k[1]:k[0]):v>.6?(o?C:N):v<-.55?S:v>.1?N:Math.floor(g)%2?G:'#cf9427')}
   // Lotosblüte: Kelch, drei spitze Blätter, das mittlere weiß, die äußeren blau, dazwischen Gold
   const p=(P,f)=>z.poly(P.map(([x,y])=>[x,o?1-y:y]),f),l2=(a,b2,c,d,f)=>z.line(a,s*b2,c,s*d,f);
   p([[-6,23],[-1,23],[1,26],[4,29],[4,31],[1,32],[-2,32],[-3,34],[-4,34],[-5,32],[-8,32],[-11,31],[-11,29],[-8,26]],R);
   p([[-5,24],[-2,24],[0,27],[0,31],[-7,31],[-7,27]],G);
   for(const[x,y,f]of[[1,28,b],[2,29,b],[3,30,b],[1,29,B],[2,30,B],[0,27,b],[0,28,B],[1,30,B],[-8,28,B],[-9,29,B],[-10,30,b],[-8,29,B],[-9,30,B],[-7,27,b],[-7,28,B],[-8,30,B]])z.pix(x,s*y,f);
   for(const[x,y,f]of[[-4,33,W],[-5,31,W],[-4,31,W],[-3,31,W],[-4,32,W],[-5,30,W],[-4,30,C],[-3,30,W],[-4,29,C],[-5,29,W],[-3,29,W],[-4,28,r],[-5,27,T],[-4,27,T],[-3,27,T],[-5,26,l],[-4,26,T],[-3,26,l],[-4,25,l]])z.pix(x,s*y,f);
   l2(-1,28,-1,30,S);l2(-7,29,-7,30,S);l2(-5,24,-3,24,o?C:N);
   // Kerbe mit Sehnenschlaufe
   z.rect(-5,o?-23:22,3,2,W)}
  // Griff: Rinde und Gold in schmalen Streifen, vorn ein blauer Stein
  z.rect(2,-5,7,11,R);z.rect(3,-4,5,9,'#7d2f22');for(let y=-4;y<=4;y+=2){z.line(3,y,7,y,G);z.pix(7,y,C);z.pix(3,y,S)}z.rect(5,-1,3,3,R);z.rect(6,-1,2,3,B);z.pix(7,-1,b);z.pix(6,-1,b)}
});
