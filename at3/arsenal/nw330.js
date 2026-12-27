// NW330 Hunnic Asymmetry (Bogen 3). Vorbild: hunnischer Kompositbogen (Rekonstruktionen nach Funden mit sieben Knochenplatten: je zwei an den steifen Enden, drei am Griff; rund 150 cm): Griff zum Schützen zurückgesetzt, der untere Arm deutlich kürzer, damit er am Pferd vorbeigeht, lange starre Enden aus Knochen, dazwischen Horn und Sehnen mit dunkler Birkenrinde.
AT3ARSENALBILD.neu('nw330',{
 satz:'Short at the bottom for the horse. Long at the top for you.',
 spitze:16,
 flaechen:[[6,-23,10,18],[6,4,9,12]],
 male(z,q){const R='#17100d',K='#4a2f22',V='#8a5a3a',S='#2f1d16',H='#b98a55',B='#d9ccab',W='#f6eed6',N='#9c8c69',X='#5f5139',F='#c9b48a',L='#7b2a24',T='#b14a3c';
  // Arm als Kurve durch Stützpunkte [x, y, halbe Dicke]; jeder Bildpunkt kennt seinen Weg vom Griff
  const arm=P=>{const m=new Map();let w=0,ox=null,oy=0;for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let j=0;j<=14;j++){const t=j/14,f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t),x=f(0),y=f(1),r=b[2]+(c[2]-b[2])*t;if(ox!==null)w+=Math.hypot(x-ox,y-oy);ox=x;oy=y;
    for(let u=Math.floor(x-3);u<=x+3;u++)for(let v=Math.floor(y-3);v<=y+3;v++){const e=Math.hypot(u-x,v-y);if(e<=r+.2){const k=u+','+v,o=m.get(k);if(!o||e<o[3])m.set(k,[u,v,w,e])}}}}return m};
  const oben=arm([[5,0,1.4],[6.6,-5,1.4],[11.4,-9.5,1.6],[13.4,-15,1.7],[11,-20.5,1.5],[5.6,-24.5,1.3],[1,-28,1.3],[-2.6,-32,1.2],[-3.6,-36,1.1],[-1.8,-40,.8]]),unten=arm([[5,0,1.4],[6.6,4,1.4],[11,7,1.6],[11.4,11.4,1.6],[7,15,1.4],[1.4,17.6,1.3],[-3,20.6,1.2],[-3.6,24,.9]]);
  const da=(x,y)=>oben.has(x+','+y)||unten.has(x+','+y);
  for(const m of [oben,unten])for(const [x,y] of m.values())for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(!da(x+a,y+b))z.pix(x+a,y+b,R);
  // Birkenrinde mit hellem Rücken und Horn am Bauch; ab dem Knie Knochenplatten mit eingeritzten Kerben, am Übergang Sehnenwicklung
  for(const [m,knie] of [[oben,29],[unten,18]])for(const [x,y,w] of m.values()){const aus=!da(x+1,y)||(y<0?!da(x,y-1):!da(x,y+1)),inn=!da(x-1,y)||(y<0?!da(x,y+1):!da(x,y-1)),i=Math.floor(w),b=i>=knie-3&&i<knie||i>=7&&i<9;
   z.pix(x,y,b?(i%2?X:F):i>=knie?(aus?W:inn?N:B):aus?V:inn?H:i%5===0?S:K)}
  // Ritzmuster auf den Platten: Kreisaugen und Striche
  for(const [x,y] of [[2,-27],[-1,-31],[-3,-35],[-1,19]])z.pix(x,y,X);
  // Griff: drei Knochenplatten, oben und unten mit rotem Leder abgebunden
  z.rect(3,-5,6,11,R);z.rect(4,-4,4,9,B);z.line(7,-3,7,3,W);z.line(4,-3,4,3,N);z.line(5,-1,6,1,X);z.line(4,-4,7,-4,T);z.line(4,-3,7,-3,L);z.line(4,4,7,4,L);z.line(4,3,7,3,T);
  // Sehnenschlaufen in den Kerben
  z.rect(-5,-36,3,2,F);z.rect(-5,21,3,2,F)},
 // Die Sehne des Spiels endet bei −22; das Stück bis zur oberen Kerbe kommt hier dazu
 lebt(ctx){ctx.strokeStyle='#dccdab';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-4,-35);ctx.lineTo(-4,-22);ctx.stroke()}
});
