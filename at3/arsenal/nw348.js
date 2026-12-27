// NW348 Composite Prod (Armbrust 2+). Vorbild: Armbrust um 1475 im Worcester Art Museum (Objekt 47881): dicker Bogen aus Horn und Sehne, mit Pergament bezogen, das wie Schlangenhaut bemalt ist; schlanker, nach hinten dünner werdender Schaft mit Knochen auf der Oberseite, langer Abzugshebel, Hanfbindung, vorn ein Steigbügel. Der Bogen ist hier in sich gewunden wie das Tier, oben endet er als geschnitzter Schlangenkopf, unten als Rassel (erfunden).
AT3ARSENALBILD.neu('nw348',{
 satz:'The snake is painted on. The bite is included.',
 spitze:35,
 flaechen:[[20,-8,15,17]],
 male(z,q){const R='#171512',G=new Map,p=(x,y,c)=>{x=Math.round(x);y=Math.round(y);G.set((x+60)*200+y+60,[x,y,c])};
  const rand=()=>{for(const [x,y] of G.values())for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]])if(!G.has((x+a+60)*200+y+e+60))z.pix(x+a,y+e,R);for(const [x,y,c] of G.values())z.pix(x,y,c);G.clear()};
  // Bogenarm: Mittellinie als Kurve, innen dick, außen dünn; Rautenmuster entlang des Rückens
  const arm=(s,K)=>{const P=[];for(let i=1;i<K.length-2;i++)for(let k=0;k<14;k++){const t=k/14,f=j=>{const [a,b,c,d]=[K[i-1][j],K[i][j],K[i+1][j],K[i+2][j]];return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)};P.push([f(0),f(1)*s])}
   let l=0;const A=P.map((a,i)=>{const b=P[i-1]||a,c=P[i+1]||a;l+=Math.hypot(a[0]-b[0],a[1]-b[1]);const n=Math.hypot(c[0]-b[0],c[1]-b[1])||1;return[a[0],a[1],(c[0]-b[0])/n,(c[1]-b[1])/n,l]});
   for(let y=-30;y<31;y++)for(let x=2;x<34;x++){let m=99,b=null;for(const a of A){const d=Math.hypot(x-a[0],y-a[1]);if(d<m){m=d;b=a}}const w=3.3-1.7*b[4]/l;if(m>w)continue;
    const v=((x-b[0])*b[3]-(y-b[1])*b[2])*s/w,u=b[4]%6,r=Math.abs(u-3)/3+Math.abs(v)*.9;p(x,y,v*-1>.72?'#efe6c4':v>.72?'#6b6238':r<.42?'#c9a545':r<.8?'#2c2a1c':v>.2?'#97904f':'#beb673')}};
  arm(-1,[[27,-3],[27,2],[24,8],[27,13],[22,19],[14,21],[10,23],[8,24]]);arm(1,[[27,-3],[27,2],[24,8],[27,13],[22,19],[14,21],[10,23],[8,24]]);rand();
  // oben: Schlangenkopf aus Horn mit offenem Maul
  [[8,-27,6],[6,-26,8],[4,-25,10],[3,-24,5],[10,-24,4],[5,-22,8],[6,-21,7]].forEach(([x,y,n],i)=>{for(let k=0;k<n;k++)p(x+k,y,i<2?'#efe6c4':i<5?'#c2b98a':'#8f8757')});p(9,-26,'#1c1a12');p(8,-26,'#d8432f');p(11,-27,'#6b6238');
  rand();z.pix(7,-23,'#8e2a22');z.pix(6,-23,'#8e2a22');z.pix(4,-23,'#f7f3e2');
  // unten: Rassel in Ringen
  [[13,23,3],[10,24,3],[7,25,3],[4,26,2]].forEach(([x,y,n],i)=>{for(let a=0;a<3;a++)for(let b=0;b<n;b++)p(x-a,y-2+b+(i>2?1:0),b?a===2?'#7e6a3e':'#b99b5c':'#efe0b4')});rand();
  // Abzugshebel: lang, unter dem Schaft
  [[-4,4],[-5,5],[-6,6],[-8,7],[-10,8],[-13,8],[-16,8],[-19,9]].forEach(([x,y],i,A)=>{const n=i?A[i-1][0]-x:1;for(let k=0;k<n;k++){p(x+k,y,'#b4c0c5');p(x+k,y+1,'#5d6971')}});rand();
  // Steigbügel
  for(let y=-5;y<6;y++)p(33,y,y<0?'#dfe8ea':'#8b979d');for(const y of[-5,5])for(let x=29;x<34;x++)p(x,y,y<0?'#dfe8ea':'#6d7a81');rand();
  // Schaft: nach hinten dünner, Knochen oben, Nussbaum darunter
  for(let x=-23;x<32;x++){const u=x<-14?1:x<-7?2:x<4?3:2;for(let y=-2;y<=u;y++)p(x,y,y===-2?'#f3ead0':y===-1?(x+30)%9===4?'#8d7a55':'#cdbf98':y===u?'#4a2c17':(x*3+y*5+90)%13===0?'#6b4222':'#8f5c30')}
  for(let y=-2;y<2;y++)p(-24,y,'#cdbf98');for(const x of[12,16,20])for(const [a,b] of[[0,0],[1,-1],[-1,0],[0,1]])if(b<2)p(x+a,b+1,'#efe6c4');
  // Nuss aus Horn
  for(let x=-7;x<-2;x++)for(let y=-3;y<3;y++)p(x,y,y<-1?'#fbf5e2':x<-5?'#e4d8b4':'#a99a70');
  rand();
  // Hanfbindung über dem Bogen, gekreuzt
  for(let i=-5;i<6;i++){for(const x of[26+Math.round(i*.55),26-Math.round(i*.55)]){z.pix(x-1,i,'#5c472a');z.pix(x,i,i%2?'#e4d2a0':'#b79a64');z.pix(x+1,i,'#5c472a')}}
  z.rect(21,-3,2,6,R);z.line(22,-3,22,2,'#d2bb84')}
});
