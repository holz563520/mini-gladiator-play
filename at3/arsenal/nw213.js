// NW213 Chola Trident (Dreizack 4). Vorbild: Bronzedreizacke der Chola-Zeit aus Tamil Nadu, 11.–12. Jh. (Cleveland 1969.117, Brooklyn 1993.141.1): zwei breit ausladende Außenzinken, die wie eine Lyra zur Mitte zurückschwingen und sie fast berühren, Spitzen wieder nach außen, blattförmige Mitte; alles wächst aus einer offenen Bronzeblüte. Götterfiguren sind weggelassen.
AT3ARSENALBILD.neu('nw213',{
 satz:'Shaped like a lyre. Everyone it touches hits a high note.',
 spitze:52,
 flaechen:[[33,-15,19,31]],
 male(z,q){const R='#1d140d',G='#b9792f',c='#dba04a',C='#fbdf98',S='#7c4a1c',s='#4f2d12',P='#5f8a6c',W='#4a2320',V='#83463a',X='#2c1311',E='#e6d9b8';
  // Schaft: dunkelrotes Edelholz mit Beinringen, hinten eine Bronzeknospe
  z.rect(-15,-2,38,5,R);z.rect(-15,-1,38,3,W);z.line(-15,-1,22,-1,V);z.line(-15,1,22,1,X);for(const x of[-10,9,16]){z.rect(x,-1,2,3,E);z.pix(x+1,1,'#a08d62');z.pix(x+1,0,'#c9b98d')}
  z.poly([[-21,0],[-18,-3],[-15,-3],[-14,-2],[-14,3],[-15,4],[-18,4],[-21,1]],R);z.poly([[-20,0],[-18,-2],[-15,-2],[-15,3],[-18,3],[-20,1]],G);z.line(-18,-2,-16,-2,C);z.line(-19,0,-16,0,c);z.line(-18,2,-16,2,S);
  // Griff: geflochtene Schnur
  z.rect(-7,-2,14,5,R);for(let x=-6;x<6;x++)for(let y=-1;y<2;y++)z.pix(x,y,(x+y+9)%3===0?s:(x-y+9)%3===0?C:c);
  // Außenzinken: Lyra. Weg als Kurve [x, y, halbe Dicke], jeder Punkt kennt seine Seite
  const L=[[28,2,1.4],[31,8.5,1.7],[36,12,2],[41,10.4,1.9],[44.5,7.6,1.5],[47,8.2,1.1],[49,11,.5]],m=new Map();let ox=28,oy=1;
  for(let i=0;i<L.length-1;i++){const a=L[Math.max(0,i-1)],b=L[i],e=L[i+1],d=L[Math.min(L.length-1,i+2)];for(let j=0;j<=14;j++){const t=j/14,f=n=>.5*(2*b[n]+(e[n]-a[n])*t+(2*a[n]-5*b[n]+4*e[n]-d[n])*t*t+(3*b[n]-a[n]-3*e[n]+d[n])*t*t*t),x=f(0),y=f(1),r=b[2]+(e[2]-b[2])*t,l=Math.hypot(x-ox,y-oy)||1,nx=-(y-oy)/l,ny=(x-ox)/l;ox=x;oy=y;
   for(let u=Math.floor(x-3);u<=x+3;u++)for(let v=Math.floor(y-3);v<=y+3;v++){const h=Math.hypot(u-x,v-y);if(h>r+.15)continue;const n=u+','+v,o=m.get(n);if(!o||h<o[3])m.set(n,[u,v,((u-x)*nx+(v-y)*ny)/r,h])}}}
  for(const o of[1,-1]){for(const[x,y]of m.values())for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(!m.has((x+a)+','+(y+b)))z.pix(x+a,o*(y+b),R);
   // Kanten blank geschliffen, in der Rinne sitzt Grünspan
   for(const[x,y,v]of m.values()){const h=o<0?v:-v;z.pix(x,o*y,h>.45?C:h>0?c:h>-.5?G:S)}
   for(const[x,y]of[[32,10],[34,11],[30,7]])z.pix(x,o*y,P)}
  // Mitte: schmaler Hals, blattförmige Klinge mit Grat
  z.poly([[29,-2],[34,-2],[38,-4],[42,-4],[46,-2],[52,0],[52,1],[46,3],[42,5],[38,5],[34,3],[29,3]],R);
  z.poly([[30,-1],[35,-1],[38,-3],[42,-3],[46,-1],[51,0],[51,1],[46,2],[42,4],[38,4],[35,2],[30,2]],c);
  z.poly([[30,1],[50,1],[46,2],[42,4],[38,4],[35,2],[30,2]],G);z.line(35,-1,38,-3,C);z.line(38,-3,41,-3,C);z.line(42,-3,46,-1,C);z.line(47,0,51,0,C);z.line(38,3,41,3,S);z.line(42,3,45,2,S);z.line(31,0,46,0,C);z.line(36,1,44,1,S);z.pix(33,1,P);
  // Blüte: Kelch, daraus je drei Blätter, die äußeren rollen sich zurück
  z.rect(19,-3,5,7,R);z.rect(20,-2,3,5,G);z.line(20,-2,22,-2,C);z.line(20,2,22,2,s);z.line(21,-1,21,1,S);
  for(const o of[1,-1]){const p=(A,f)=>z.poly(A.map(([x,y])=>[x,o<0?1-y:y]),f),l=(a,b,d,e,f)=>z.line(a,o*b,d,o*e,f);
   p([[22,1],[27,1],[29,4],[28,7],[24,8],[21,7],[21,5],[24,5]],R);p([[23,2],[27,2],[28,4],[27,6],[24,7],[22,6],[25,5]],o<0?c:G);l(23,6,26,6,o<0?C:c);l(25,3,27,4,S);z.pix(22,o*6,C);z.pix(24,o*4,P)}
  z.poly([[23,-3],[28,-3],[32,0],[32,1],[28,4],[23,4]],R);z.poly([[23,-2],[28,-2],[31,0],[31,1],[28,3],[23,3]],G);z.line(23,-2,27,-2,C);z.line(28,-1,30,0,C);z.line(24,0,29,0,c);z.line(23,2,28,2,S);z.pix(25,-1,P);z.pix(25,1,s)}
});
