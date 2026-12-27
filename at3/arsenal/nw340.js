// NW340 The Critic (Bogen T, Turnierpreis). Ganz erfunden: eine Lyra als Bogen, auf die Seite gelegt. Vorn sitzt der Klangkörper mit Schildkrötenpanzer, zwei geschwungene Arme mit eingerollten Enden tragen die Sehne, das Querjoch ist der Griff. Dazwischen drei Ziersaiten, mit denen nicht geschossen wird.
// Gleich nach dem Schuss, solange auch die Sehne nachschwingt und noch kein neuer Pfeil aufliegt, zittern die drei Ziersaiten; sonst schweigen sie.
AT3ARSENALBILD.neu('nw340',{
 satz:'One note, one star, one funeral.',
 spitze:24,
 flaechen:[[3,-22,22,16],[3,7,22,16],[17,-6,8,13]],
 male(z,q){const R='#1a1012',G='#e6ae38',C='#fff2ad',N='#c4862a',S='#8a5719',W='#f6ecd2',w='#cdb995',B='#7a3f22',b='#b8703a',o='#e6a765',D='#46221a',r='#8f1d3c',t='#d64f72';
  // Arm als Kurve [x, y, halbe Dicke]: vom Klangkörper hinaus, zur Sehne zurück, am Ende zur Schnecke eingerollt
  const P=[[19,3,1.7],[18.4,8,1.9],[16,13,2.2],[11,17,2.2],[4,19.4,1.9],[-3,21.4,1.7],[-7.4,24.4,1.5],[-7.6,28.8,1.4],[-3.6,31,1.2],[-.6,28.6,1],[-2.6,26.6,.7]],m=new Map();let g0=0,ox=19,oy=3;
  for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let j=0;j<=14;j++){const t=j/14,f=n=>.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-d[n])*t*t+(3*b[n]-a[n]-3*c[n]+d[n])*t*t*t),x=f(0),y=f(1),u=b[2]+(c[2]-b[2])*t,l=Math.hypot(x-ox,y-oy),nx=l?(y-oy)/l:1,ny=l?-(x-ox)/l:0;g0+=l;ox=x;oy=y;
   for(let X=Math.floor(x-4);X<=x+4;X++)for(let Y=Math.floor(y-4);Y<=y+4;Y++){const e=Math.hypot(X-x,Y-y);if(e>u+.2)continue;const n=X+','+Y,k=m.get(n);if(!k||e<k[4])m.set(n,[X,Y,g0,-((X-x)*nx+(Y-y)*ny)/u,e])}}}
  // Querjoch: Stab aus Elfenbein zwischen den Armen, liegt hinter ihnen
  z.rect(3,-18,5,37,R);z.rect(4,-18,3,37,W);z.line(4,-18,4,18,w);z.line(6,-18,6,18,'#fffdf0');
  for(const s of[1,-1]){const O=s<0;
   for(const[x,y]of m.values())for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])if(!m.has((x+a)+','+(y+c)))z.pix(x+a,s*(y+c),R);
   // Gold: oben Glanz, unten Schatten; eine schwarze Zierlinie läuft mit
   for(const[x,y,g,v]of m.values()){const h=O?-v:v;let f=v<-.55||v>.55?((v<0)===O?C:S):h>.1?N:G;if(g>8&&g<24&&Math.abs(v)<.3&&Math.floor(g)%4<2)f=D;z.pix(x,s*y,f)}
   // Goldring, wo das Joch auf den Arm trifft, mit Rubin; Kerbe für die Sehne
   z.rect(3,s*18-1,5,4,R);z.rect(4,s*18-1,3,3,G);z.pix(5,s*18,r);z.pix(5,s*18-1,t);z.pix(4,s*18-1,C);
   z.rect(-5,O?-23:22,3,2,'#efe3c4');
   // Wirbel am Joch
   z.rect(3,s*11-1,5,3,R);z.rect(4,s*11,3,1,N);z.pix(4,s*11,C)}
  // Klangkörper: halbrunder Schildkrötenpanzer nach vorn, flache Decke nach hinten
  const in_=(x,y,d)=>x>=15-d&&Math.hypot((x-15)*.78,y)<=6.6+d;
  for(let x=13;x<=25;x++)for(let y=-8;y<=8;y++)if(in_(x,y,.95)&&x>=14)z.pix(x,y,R);
  for(let x=15;x<=23;x++)for(let y=-6;y<=6;y++)if(in_(x,y,0)){const u=x-15,e=Math.hypot(u*.78,y),k=(Math.abs(y)===2&&u>1)||(u===5&&Math.abs(y)>2)||(u===4&&Math.abs(y)<2);z.pix(x,y,u<1?W:u<2?w:k?D:e>5.8?(y<0?o:B):y<-1?o:y>2?B:b)}
  // Steg, an dem die Ziersaiten enden
  z.rect(14,-5,2,11,R);z.rect(14,-5,1,11,G);z.pix(14,-5,C);
  // Griff: purpurnes Leder mit Goldfaden
  z.rect(2,-6,7,13,R);z.rect(3,-5,5,11,r);z.line(7,-5,7,5,t);z.line(3,-5,3,5,'#54102a');for(let y=-3;y<5;y+=3){z.line(3,y+1,7,y-1,G)}z.rect(3,-5,5,1,C);z.rect(3,5,5,1,G)},
 // Ziersaiten: drei Stücke je Saite, das mittlere schlägt um einen Bildpunkt aus
 lebt(c,t,p){const an=!!p.tension&&!p.loaded&&p.tension<.4;
  c.fillStyle='#fff6d0';for(let i=0;i<3;i++){const y=(i-1)*4,d=an?Math.round(Math.sin(t*41+i*2.1)*1.4):0;if(!d)c.fillRect(8,y,6,1);else{c.fillRect(8,y,1,1);c.fillRect(9,y+d,4,1);c.fillRect(13,y,1,1)}}}
});
