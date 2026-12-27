// NW331 Crab Bow (Bogen 3). Vorbild: nordindischer Krabbenbogen (Kaman), 17.–19. Jh.: Verbundbogen aus Holz, Horn und Sehnen mit breiten, flachen Armen, ohne Sehne rollt er sich wie eine Krabbe nach vorn; ganz mit Lack überzogen, goldene Blüten auf rotem Grund, Griff und Enden abgesetzt. Gespannt bleiben die Enden hier als Scheren nach vorn gebogen.
AT3ARSENALBILD.neu('nw331',{
 satz:'Relaxed, it curls up. Tense, somebody else does.',
 spitze:15,
 flaechen:[[6,-18,10,14],[6,4,10,14]],
 male(z,q){const R='#1c100e',L='#a52c24',V='#dc5b41',S='#6b1a18',G='#d9a441',N='#ffe49a',g='#8f6422',B='#1f5d57',b='#3f9587',d='#123a38',W='#f3e6c4';
  // Arm als Kurve durch Stützpunkte [x, y, halbe Dicke]; jeder Bildpunkt kennt seinen Weg vom Griff (w) und seine Lage quer zum Arm (e)
  const arm=P=>{const m=new Map();let w=0,ox=null,oy=0;for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let j=0;j<=14;j++){const t=j/14,f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t),x=f(0),y=f(1),r=b[2]+(c[2]-b[2])*t;if(ox!==null)w+=Math.hypot(x-ox,y-oy);ox=x;oy=y;
    for(let u=Math.floor(x-3);u<=x+3;u++)for(let v=Math.floor(y-3);v<=y+3;v++){const e=Math.hypot(u-x,v-y);if(e<=r+.2){const k=u+','+v,o=m.get(k);if(!o||e<o[3])m.set(k,[u,v,w,e])}}}}return m};
  const P=[[5,0,1.5],[7,-4,1.7],[10.4,-8,2.2],[11,-13,2.3],[7,-17.6,2.2],[1,-20,1.8],[-3.8,-22.2,1.5],[-4.4,-25.6,1.5],[-1,-29,1.6],[4.6,-29.8,1.3],[8.6,-27.6,.8],[9.2,-25.6,.3]];
  const oben=arm(P),unten=arm(P.map(([x,y,r])=>[x,-y,r])),da=(x,y)=>oben.has(x+','+y)||unten.has(x+','+y);
  for(const m of [oben,unten])for(const [x,y] of m.values())for(const [a,c] of [[1,0],[-1,0],[0,1],[0,-1]])if(!da(x+a,y+c))z.pix(x+a,y+c,R);
  // roter Lack, Goldkante am Rücken, Schatten am Bauch; vor den Scheren ein goldener Ring, die Scheren selbst grün mit Goldspitze
  for(const m of [oben,unten])for(const [x,y,w,e] of m.values()){const o=y<0?-1:1,aus=!da(x+1,y)||!da(x,y+o),inn=!da(x-1,y)||!da(x,y-o),i=Math.floor(w);
   z.pix(x,y,i>=39?(aus?N:G):i>=27?(i===27||i===28?(aus?N:g):aus?b:inn?d:B):i===24?(aus?N:G):aus?G:inn?S:e<.7&&i%6!==1?V:L)}
  // gemalte Blüten auf den Armen: heller Punkt, vier Blätter
  for(const s of [-1,1]){for(const [x,y] of [[10,-9],[10,-14],[5,-18]]){z.pix(x-1,s*-y,N);z.pix(x+1,s*-y,N);z.pix(x,s*-y-1,G);z.pix(x,s*-y+1,G);z.pix(x,s*-y,W)}
   z.pix(-4,s*26,N);z.pix(-1,s*29,N)}
  // Griff: grün mit Goldringen
  z.rect(2,-5,6,11,R);z.rect(3,-4,4,9,B);z.line(6,-4,6,4,b);z.line(3,-4,3,4,d);z.rect(3,-4,4,1,N);z.rect(3,4,4,1,G);z.pix(5,-2,N);z.pix(4,0,G);z.pix(5,0,N);z.pix(6,0,G);z.pix(5,2,N);
  // Sehnenschlaufe in der Kerbe
  for(const y of [-23,22])z.rect(-6,y,3,2,W)}
});
