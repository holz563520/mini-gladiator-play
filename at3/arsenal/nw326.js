// NW326 Yumi (Bogen 2). Vorbild: Shigeto-Yumi, Japan (Royal Collection RCIN 79906, 213 cm; Pitt Rivers): Bambus und Holz verleimt, schwarz lackiert, in regelmäßigen Abständen mit hellem und rotem Rattan umwickelt; der Griff aus Hirschleder sitzt ein Drittel von unten, der obere Arm ist darum fast doppelt so lang wie der untere, die Spitzen schwingen leicht nach vorn.
AT3ARSENALBILD.neu('nw326',{
 satz:'Two thirds of it is above your hand. The rest is manners.',
 spitze:12,
 flaechen:[[2,-29,10,22],[2,6,10,12]],
 male(z,q){const R='#14100f',S='#3a302e',G='#75635b',K='#251e1d',H='#ead9ac',N='#b89c68',T='#b8392c',D='#7a221c',L='#cfae80',V='#ecd4a8',X='#93724a';
  // ein Arm als Kurve durch Stützpunkte [x, y, halbe Dicke]; jeder Bildpunkt kennt seinen Weg vom Griff (für die Wicklungen)
  const arm=P=>{const m=new Map();let w=0,ox=null,oy=0;for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let j=0;j<=14;j++){const t=j/14,f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t),x=f(0),y=f(1),r=b[2]+(c[2]-b[2])*t;if(ox!==null)w+=Math.hypot(x-ox,y-oy);ox=x;oy=y;
    for(let u=Math.floor(x-2);u<=x+2;u++)for(let v=Math.floor(y-2);v<=y+2;v++){const e=Math.hypot(u-x,v-y);if(e<=r+.2){const k=u+','+v,o=m.get(k);if(!o||e<o[3])m.set(k,[u,v,w,e])}}}}return m};
  const oben=arm([[7,0,1.3],[8.6,-6,1.3],[9.2,-12,1.3],[7.8,-19,1.2],[4.4,-26,1.1],[.2,-31.5,.9],[-3.2,-35.5,.7],[-3,-38.5,.4]]),unten=arm([[7,0,1.3],[8.4,5,1.3],[7.6,11,1.2],[4.2,16.5,1],[-.6,20.4,.8],[-3.8,23,.6],[-3.4,25.4,.7]]);
  const da=(x,y)=>oben.has(x+','+y)||unten.has(x+','+y);
  for(const m of [oben,unten])for(const [x,y] of m.values())for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(!da(x+a,y+b))z.pix(x+a,y+b,R);
  // schwarzer Lack mit einem Lichtstreif am Rücken; helle Rattanbänder in ruhigen Abständen, zwei rote dicht am Griff
  for(const m of [oben,unten])for(const [x,y,w] of m.values()){const vorn=!da(x+1,y),i=Math.floor(w),a=y<0?-y:y,rot=a===7||a===9,hell=a>10&&i%6===2;z.pix(x,y,rot?(vorn?T:D):hell?(vorn?H:N):vorn?G:da(x-1,y)?S:K)}
  // Griff: Hirschleder, oben und unten rot abgebunden
  z.rect(5,-5,6,11,R);z.rect(6,-4,4,9,L);z.line(9,-4,9,4,V);z.line(6,-4,6,4,X);for(let y=-3;y<4;y+=2)z.pix(7,y,X);z.line(6,-4,9,-4,T);z.line(6,4,9,4,D);
  // Kerben mit Sehnenschlaufe
  z.rect(-5,-36,3,2,H);z.rect(-5,21,3,2,H)},
 // Die Sehne des Spiels endet bei −22; das letzte Stück bis zur oberen Kerbe kommt hier dazu
 lebt(ctx){ctx.strokeStyle='#dccdab';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-4,-35);ctx.lineTo(-4,-22);ctx.stroke()}
});
