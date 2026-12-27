// NW333 Turkish Flight Bow (Bogen 4). Vorbild: osmanischer Weitschussbogen (Menzil), Verbundbogen aus Horn, Holz und Sehne, die kürzeste Bauart Asiens, nur für die Weite gebaut (ein verzeichneter Schuss ging 908 Gez, rund 599 m; dafür gab es einen Gedenkstein): dünne Arme, steife schräge Enden mit Grat (Kasan), Griff nach vorn gewölbt; Rücken lackiert und mit vergoldeten Blumen bemalt, innen blankes Horn.
// Die Sehne sitzt im Spiel bei jedem Bogen gleich, darum wirkt er winzig durch die dünnen Arme und den schmalen Griff statt durch kürzere Enden.
AT3ARSENALBILD.neu('nw333',{
 satz:'Small bow, long shot. Widows complain from two valleys away.',
 spitze:14,
 flaechen:[[4,-20,10,15],[4,5,10,15]],
 male(z,q){const R='#10151a',B='#14544f',b='#2f8a7c',d='#0b322f',G='#e6b03c',C='#fff0a8',S='#956417',O='#c9843c',o='#f0bd74',r='#c13b34',W='#f3ead2';
  // Arm als Kurve [x, y, halbe Dicke]; jeder Bildpunkt kennt Weg, Seite (außen +) und Abstand
  const P=[[8.6,0,1.5],[8.8,3.4,1.3],[10.6,7,1.3],[12,10.6,1.3],[10.6,14,1.4],[6,17.2,1.1],[0,20.2,.9],[-4,22.2,.8],[-6.4,24.6,.6]],m=new Map();let w=0,ox=8.6,oy=0;
  for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let j=0;j<=14;j++){const t=j/14,f=n=>.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-d[n])*t*t+(3*b[n]-a[n]-3*c[n]+d[n])*t*t*t),x=f(0),y=f(1),u=b[2]+(c[2]-b[2])*t,l=Math.hypot(x-ox,y-oy),nx=l?(y-oy)/l:1,ny=l?-(x-ox)/l:0;w+=l;ox=x;oy=y;
   for(let X=Math.floor(x-3);X<=x+4;X++)for(let Y=Math.floor(y-3);Y<=y+4;Y++){const e=Math.hypot(X-x,Y-y);if(e>u+.2)continue;const n=X+','+Y,k=m.get(n);if(!k||e<k[4])m.set(n,[X,Y,w,((X-x)*nx+(Y-y)*ny)/u,e])}}}
  for(const s of[1,-1]){
   // Ranken und Knospen stehen ein wenig über den Arm hinaus, wie dick aufgetragenes Gold
   for(const[x,y]of m.values())for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])if(!m.has((x+a)+','+(y+c)))z.pix(x+a,s*(y+c),R);
   // Rücken: grüner Lack, Bauch: Horn; die steifen Enden golden mit hellem Grat
   for(const[x,y,g,v]of m.values())z.pix(x,s*y,g>18.6&&g<20?(v>0?C:G):g>=20?(v>.2?(s<0?C:G):v<-.4?S:G):v<-.35?(v<-.7?O:o):v>.5?b:B);
   // vergoldete Nelken: Kelch, drei Blätter, roter Punkt
   for(const[x,y]of[[10,6],[12,11],[8,16]]){z.pix(x,s*y,C);z.pix(x+1,s*y,G);z.pix(x-1,s*y,G);z.pix(x,s*(y+1),G);z.pix(x,s*(y-1),G)}z.pix(12,s*11,r);z.pix(8,s*16,r);
   z.pix(11,s*8,G);z.pix(12,s*9,C);z.pix(11,s*13,G);z.pix(10,s*14,C);
   // Kerbe mit roter Schlaufe
   z.rect(-5,s*22-(s<0?1:0),3,2,W);z.pix(-3,s*22,r)}
  // Griff: schmal, nach vorn gewölbt, Goldrand und Tulpe
  z.poly([[6,-5],[9,-5],[11,-2],[11,3],[9,6],[6,6]],R);z.poly([[7,-4],[9,-4],[10,-1],[10,2],[9,5],[7,5]],d);z.line(9,-3,10,-1,b);z.line(9,3,10,1,B);
  z.rect(7,-4,2,1,C);z.rect(7,4,2,1,G);z.pix(8,-1,C);z.pix(8,0,G);z.pix(9,0,C);z.pix(8,1,G);z.pix(7,2,S);z.pix(7,-2,S)}
});
