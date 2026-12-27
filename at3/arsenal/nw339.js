// NW339 Horn of Parthia (Bogen 6++). Vorbild: der parthische Hornbogen, wie ihn der Fund von Yrzi (Baghouz am Euphrat, rund 2000 Jahre alt) zeigt: Verbundbogen aus Holz, Horn, Sehne und Knochen mit tief geschwungenen Armen und langen, steifen Enden (Siyah), in deren Kerbe die Sehne liegt.
// Erfunden: der ganze Bogen aus weißem Horn mit Wachstumsringen wie beim Steinbock, die Goldbänder und die spitz auslaufenden Hörner an den Enden.
AT3ARSENALBILD.neu('nw339',{
 satz:'Best used while leaving. Turn round, smile, let go.',
 spitze:20,
 flaechen:[[5,-20,16,16],[5,5,16,16]],
 male(z,q){const R='#1a1416',B='#ddd5c4',W='#fffdf4',H='#f0eadb',N='#b3a68f',D='#85775f',G='#e4ab35',C='#fff0a0',S='#96601a',r='#8f1f33',t='#d2506a',K='#2a1820';
  // Arm als Kurve [x, y, halbe Dicke]: am Griff weit hinten, tief nach vorn geschwungen, dann das lange steife Ende als Horn
  const P=[[4.4,0,1.6],[7,4,2],[12,6.4,2.6],[16.2,9.6,2.9],[15.6,14,2.7],[10,17.4,2.2],[3,19.6,1.8],[-3.6,21.8,1.7],[-6,25.4,1.7],[-4.6,29.6,1.4],[-.6,33,1],[4.4,34.6,.5]],m=new Map();let w=0,ox=4.4,oy=0;
  for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let j=0;j<=14;j++){const t=j/14,f=n=>.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-d[n])*t*t+(3*b[n]-a[n]-3*c[n]+d[n])*t*t*t),x=f(0),y=f(1),u=b[2]+(c[2]-b[2])*t,l=Math.hypot(x-ox,y-oy),nx=l?(y-oy)/l:1,ny=l?-(x-ox)/l:0;w+=l;ox=x;oy=y;
   for(let X=Math.floor(x-4);X<=x+4;X++)for(let Y=Math.floor(y-4);Y<=y+4;Y++){const e=Math.hypot(X-x,Y-y);if(e>u+.2)continue;const n=X+','+Y,k=m.get(n);if(!k||e<k[4])m.set(n,[X,Y,w,((X-x)*nx+(Y-y)*ny)/u,e])}}}
  // Goldbänder: Weg vom Griff
  const band=g=>g>=7.6&&g<10.6||g>=20.6&&g<23.8||g>=33&&g<35.8;
  for(const s of[1,-1]){const o=s<0;
   for(const[x,y]of m.values())for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])if(!m.has((x+a)+','+(y+c)))z.pix(x+a,s*(y+c),R);
   // Horn: außen blendend weiß, innen warm und dunkel; Wachstumsringe quer, am spitzen Ende glatt
   for(const[x,y,g,v]of m.values()){const n=Math.floor(g*.62)%3===0&&g<40;let f=v>.55?W:v>-.1?(n?B:H):v>-.6?(n?N:B):n?D:N;if(g>47)f=v>0?'#6d5a4a':'#46362f';if(band(g))f=v>.5?G:v>.05?'#ffd45e':v>-.5?G:S;z.pix(x,s*y,f)}
   // Rubin auf dem mittleren Band, Sehnenschlaufe in der Kerbe
   z.pix(15,s*13,r);z.pix(16,s*13,t);z.rect(-5,o?-23:22,3,2,'#c9545f');z.pix(-3,s*22,'#ffe0c0')}
  // Griff: dunkelrotes Leder, von Golddraht gehalten
  z.rect(2,-5,6,11,R);z.rect(3,-4,4,9,K);for(let y=-3;y<=3;y+=2)z.line(3,y+1,6,y,r);z.line(6,-3,6,3,t);z.rect(3,-4,4,1,C);z.rect(3,4,4,1,G);z.pix(3,4,S);z.pix(4,0,G);z.pix(5,0,C)}
});
