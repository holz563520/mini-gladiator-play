// NW332 Penobscot (Bogen 3+). Vorbild: Doppelbogen der Penobscot, Maine, bekannt durch Frank Loring (Big Thunder), um 1900: auf dem Rücken des großen Holzbogens sitzt am Griff ein zweiter, kleiner Bogen; von seinen Enden laufen zwei eigene Sehnen zu den Enden des großen und spannen ihn vor, sodass er kräftiger schießt.
AT3ARSENALBILD.neu('nw332',{
 satz:'A bow with a smaller bow. Management, but useful.',
 spitze:18,
 flaechen:[[4,-20,14,15],[4,5,14,15]],
 male(z,q){const R='#21160f',W='#a8683a',V='#d99d5e',S='#6a3d20',A='#c9a468',C='#f0d9a0',D='#8a6738',L='#4e2a22',l='#8d4a36',F='#e9dcbd',T='#b23a2c',B='#2d5f74';
  // ein Arm als Kurve durch Stützpunkte [x, y, halbe Dicke]
  const arm=(P,m)=>{let w=0,ox=null,oy=0;for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let j=0;j<=14;j++){const t=j/14,f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t),x=f(0),y=f(1),r=b[2]+(c[2]-b[2])*t;if(ox!==null)w+=Math.hypot(x-ox,y-oy);ox=x;oy=y;
    for(let u=Math.floor(x-3);u<=x+3;u++)for(let v=Math.floor(y-3);v<=y+3;v++){const e=Math.hypot(u-x,v-y);if(e<=r+.2){const k=u+','+v,o=m.get(k);if(!o||e<o[3])m.set(k,[u,v,w,e])}}}}};
  const gross=new Map(),klein=new Map();
  for(const s of [-1,1]){arm([[6,0,1.6],[7,s*5,1.6],[6.6,s*10,1.5],[3.6,s*16,1.4],[-1.4,s*21,1.1],[-5,s*24.5,.9],[-7,s*27,.7]],gross);
   arm([[10.4,0,1.3],[11,s*5,1.3],[12.6,s*10,1.1],[15,s*14,.9],[16.2,s*16.4,.6]],klein)}
  // zweite Sehnen: vom Ende des kleinen Bogens zum Ende des großen, liegen hinter dem Holz
  for(const s of [-1,1]){z.line(15,s*15,-3,s*23,F);z.pix(6,s*19,D);z.pix(0,s*22,D)}
  const male=(m,h,g,d)=>{const da=(x,y)=>m.has(x+','+y);for(const [x,y] of m.values())for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(!da(x+a,y+b))z.pix(x+a,y+b,R);for(const [x,y] of m.values())z.pix(x,y,!da(x+1,y)?h:!da(x-1,y)?d:g)};
  male(gross,V,W,S);male(klein,C,A,D);
  // Maserung und gemalte Bänder: rot und blau auf dem großen, Kerben am kleinen
  for(const s of [-1,1]){for(const [y,f] of [[10,T],[12,B]])for(let x=2;x<10;x++)if(gross.has(x+','+s*y))z.pix(x,s*y,f);z.pix(5,s*14,S);z.pix(1,s*18,S);
   for(let x=9;x<16;x++)if(klein.has(x+','+s*8))z.pix(x,s*8,T);
   // Schlaufen an beiden Enden
   z.rect(-5,s*23-1,3,2,F);z.rect(14,s*15-1,2,2,F)}
  // Griff: beide Bogen mit Rohhaut zusammengebunden, zwei Schnürungen
  z.rect(3,-4,10,9,R);z.rect(4,-3,8,7,L);for(let y=-3;y<=3;y+=2)z.line(4,y,11,y,l);z.line(8,-2,8,2,'#371c17');z.rect(4,-3,8,1,F);z.rect(4,3,8,1,F);z.pix(6,-3,D);z.pix(10,-3,D);z.pix(6,3,D);z.pix(10,3,D)}
});
