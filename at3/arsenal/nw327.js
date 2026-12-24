// NW327 Scythian Bow (Bogen 2). Vorbild: skythischer Hornbogen (Fund aus Yanghai, um 600 v. Chr.; Goldvase von Kul-Oba): kurz, in Form eines doppelten S: Griff zum Schützen hin zurückgesetzt, beide Arme weit nach vorn gewölbt, die starren Enden aus Horn eingerollt. Horn innen, Sehnen außen, mit Sehnenfaden umwickelt.
AT3ARSENALBILD.neu('nw327',{
 satz:'Curved like a lip. Kisses from ninety paces.',
 spitze:17,
 flaechen:[[8,-17,9,14],[8,4,9,14]],
 male(z,q){const R='#1c120d',H='#a9743c',V='#e8bd78',S='#5f3a20',W='#e9ddbd',N='#a99872',B='#3a2c26',G='#f1e2bd',D='#b9a06e',L='#8f2f24',T='#cf5a43',X='#5a1b16';
  // Arm als Kurve durch Stützpunkte [x, y, halbe Dicke]; jeder Bildpunkt kennt seinen Weg vom Griff (für die Wicklungen)
  const arm=P=>{const m=new Map();let w=0,ox=null,oy=0;for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let j=0;j<=14;j++){const t=j/14,f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t),x=f(0),y=f(1),r=b[2]+(c[2]-b[2])*t;if(ox!==null)w+=Math.hypot(x-ox,y-oy);ox=x;oy=y;
    for(let u=Math.floor(x-3);u<=x+3;u++)for(let v=Math.floor(y-3);v<=y+3;v++){const e=Math.hypot(u-x,v-y);if(e<=r+.2){const k=u+','+v,o=m.get(k);if(!o||e<o[3])m.set(k,[u,v,w,e])}}}}return m};
  const P=[[6,0,1.4],[7.4,-4,1.4],[12.4,-7.4,1.6],[14.4,-11.5,1.7],[11.4,-15.6,1.5],[5,-18,1.2],[-1.5,-19.8,1.1],[-5,-21.8,1.1],[-3.8,-24.7,.9],[.4,-25,.7],[3,-23.6,.4]];
  const oben=arm(P),unten=arm(P.map(([x,y,r])=>[x,-y,r])),da=(x,y)=>oben.has(x+','+y)||unten.has(x+','+y);
  for(const m of [oben,unten])for(const [x,y] of m.values())for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(!da(x+a,y+b))z.pix(x+a,y+b,R);
  // Horn mit hellem Rücken, Wicklungen aus Sehnenfaden an den Biegungen, ab der Kerbe polierte Hornspitzen
  for(const m of [oben,unten])for(const [x,y,w] of m.values()){const aus=y<0?!da(x,y-1)||!da(x+1,y):!da(x+1,y),inn=!da(x-1,y)||(y<0?!da(x,y+1):!da(x,y-1)),i=Math.floor(w),band=i>=8&&i<=10||i>=18&&i<=20||i>=27&&i<=28;
   z.pix(x,y,i>=33?(aus?G:inn?S:D):band?(i%2?N:W):aus?V:inn?S:H)}
  // Griff: rotes Leder, mit dunklem Riemen geschnürt
  z.rect(3,-5,6,11,R);z.rect(4,-4,4,9,L);z.line(7,-4,7,4,T);z.line(4,-4,4,4,X);for(let y=-3;y<5;y+=3)z.line(4,y,7,y-1,B);
  // Sehnenschlaufe in der Kerbe
  for(const y of [-23,22])z.rect(-6,y,3,2,W)}
});
