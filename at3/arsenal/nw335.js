// NW335 Steel Bow (Bogen 5). Vorbild: nordindische Stahlbogen (Kaman), 18.–19. Jh. (Fitzwilliam Museum; Met und Auktionsstücke): ganz aus Stahl, zwei flache Arme mit Grat, in der Mitte der Arme am breitesten, kurze rechteckige Enden mit Kerbe für die Sehne; mit Ranken in Silber und Gold überzogen, manche am Griff zum Auseinanderschrauben.
// Erfunden: die zwei Kugelmuttern am Griff sind größer als an den Vorbildern, damit man die Verschraubung in Spielgröße sieht.
AT3ARSENALBILD.neu('nw335',{
 satz:'It never warps, never rots and never forgives your shoulder.',
 spitze:17,
 flaechen:[[4,-21,14,15],[4,6,14,16]],
 male(z,q){const R='#0f131b',M='#2b3850',N='#40536f',L='#8aa2c0',H='#f2f8ff',D='#26314a',A='#dfe6ee',a='#9fb0c2',G='#d9a43c',C='#ffe69a';
  // Arm als Kurve [x, y, halbe Breite]; schmal am Griff, in der Mitte am breitesten
  const P=[[5,0,1.3],[6.4,4,1.4],[10,7,2.2],[13,11,3],[12,15.4,2.9],[7,19,2],[1,21,1.4],[-4,22.4,1.2]],m=new Map();let w=0,ox=5,oy=0;
  for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let j=0;j<=14;j++){const t=j/14,f=n=>.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-d[n])*t*t+(3*b[n]-a[n]-3*c[n]+d[n])*t*t*t),x=f(0),y=f(1),u=b[2]+(c[2]-b[2])*t,l=Math.hypot(x-ox,y-oy),nx=l?(y-oy)/l:1,ny=l?-(x-ox)/l:0;w+=l;ox=x;oy=y;
   for(let X=Math.floor(x-4);X<=x+5;X++)for(let Y=Math.floor(y-4);Y<=y+5;Y++){const e=Math.hypot(X-x,Y-y);if(e>u+.2)continue;const n=X+','+Y,k=m.get(n);if(!k||e<k[4])m.set(n,[X,Y,w,(X-x)*nx+(Y-y)*ny,e,u])}}}
  for(const s of[1,-1]){
   for(const[x,y]of m.values())for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])if(!m.has((x+a)+','+(y+c)))z.pix(x+a,s*(y+c),R);
   // zwei Flächen am Grat gebrochen: außen hell, innen dunkel; Silberrand außen, darauf eine gewellte Silberranke
   for(const[x,y,g,v,e,u]of m.values()){const i=v/u,W=Math.sin(g*.95)*1.25;let f=v>0?N:M;
    if(g>6&&g<27){if(i>.74)f=s<0?H:L;else if(Math.abs(v-W)<.62)f=A}else if(i<-.6)f=D;else if(i>.6)f=L;
    if(g>=27&&g<29.2||g>4&&g<6)f=v>0?C:G;z.pix(x,s*y,f)}
   // kurzes, rechteckiges Ende mit Kerbe, darin die Sehnenschlaufe
   const o=s<0,y=v=>o?-v:v;z.poly([[-8,20],[-3,20],[-2,23],[-4,26],[-8,26]].map(([x,v])=>[x,o?1-v:v]),R);for(const[x,v,f]of[[-7,21,L],[-6,21,H],[-5,21,L],[-7,22,N],[-6,22,N],[-7,23,M],[-6,23,N],[-5,23,L],[-7,24,M],[-6,24,N],[-5,24,N]])z.pix(x,y(v),f);z.rect(-5,o?-22:22,3,1,'#efe3c4');z.pix(-7,y(25),R)
  }
  // Griff: glattes Stahlrohr mit zwei Kugelmuttern, dazwischen Goldranken
  z.rect(2,-5,7,11,R);z.rect(3,-4,5,9,N);z.line(3,-4,3,4,M);z.line(6,-4,6,4,H);z.line(7,-4,7,4,L);for(const[x,y]of[[4,-2],[5,-1],[4,0],[5,1],[4,2]])z.pix(x,y,G);z.pix(5,-3,C);z.pix(5,3,C);
  for(const s of[-1,1])for(let u=-4;u<=4;u++)for(let v=-3;v<=3;v++){const d=Math.hypot(u*.85,v);if(d<=3)z.pix(6+u,s*6+v,d>2.2?R:u+v<-1?H:v>1?M:u===0?G:L)}}
});
