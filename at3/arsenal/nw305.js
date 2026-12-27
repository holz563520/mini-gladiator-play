// NW305 Bird Snare (Netz 1+). Vorbild: Dohnen der Vogelsteller: Laufschlingen aus gedrehtem Rosshaar an einem Zweig, mit roten Vogelbeeren als Köder. Hier sind fünf große Schlingen an einem Griffseil gebündelt, jede mit eigenem Laufknoten; Federn der letzten Kundschaft hängen noch darin.
AT3ARSENALBILD.neu('nw305',{
 satz:'It has held sparrows, thrushes and one tax collector.',
 spitze:36,
 flaechen:[[6,-27,31,55]],
 male(z,q){const R='#241b14',S='#c4a877',H='#ead9ae',D='#7d6440',B='#6b4a2c',b='#98703f',G=new Map,p=(x,y,c)=>{x=Math.round(x);y=Math.round(y);G.set((x+60)*200+y+60,[x,y,c])};
  const rand=()=>{for(const [x,y] of G.values())for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]])if(!G.has((x+a+60)*200+y+e+60))z.pix(x+a,y+e,R);for(const [x,y,c] of G.values())z.pix(x,y,c);G.clear()};
  const zug=(P,f)=>{let n=0;for(let i=1;i<P.length;i++){const [a,c]=P[i-1],[e,g]=P[i],m=Math.max(1,Math.ceil(Math.max(Math.abs(e-a),Math.abs(g-c))));for(let k=0;k<m;k++)p(a+(e-a)*k/m,c+(g-c)*k/m,f(n++))}};
  const haar=n=>n%5<2?H:n%5<4?S:D;
  // Schlinge: schmaler Hals, dann eine schiefe Tropfenform; s zieht den Bauch zur Seite
  const schlinge=(w,l,br,s)=>{const c=Math.cos(w),d=Math.sin(w),P=[];for(let i=0;i<=28;i++){const t=i/28*Math.PI*2,u=(1-Math.cos(t))/2,v=Math.sin(t)*br*Math.pow(u,.6)+s*u*u,r=5+l*u;P.push([8+c*r-d*v,d*r+c*v])}zug([[8,0],P[0]],haar);zug(P,haar);
   // Laufknoten
   const x=Math.round(8+c*7),y=Math.round(d*7);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)p(x+i,y+j,i+j<0?H:i+j?D:S);rand()};
  schlinge(-1.38,20,7,-3);schlinge(1.36,20,7.5,3);schlinge(-.62,19,7,2);schlinge(.7,18,7,-2);schlinge(.03,18,6,1);
  // Federn: Kiel, helle und dunkle Fahne, eine Kerbe
  const feder=(x,y,w,n,h,m,k)=>{const c=Math.cos(w),d=Math.sin(w);for(let i=3;i<n;i++)for(let j=i>n-3?0:-1;j<=(i>n-2?0:i>n-4||i<5?1:2);j+=.5)if(!(j>1&&i===7))p(x+c*i-d*j,y+d*i+c*j,i>n-5?k:j<0?h:m);for(let i=0;i<n-2;i++)p(x+c*i,y+d*i,'#f4efe2');rand()};
  feder(12,-15,-2.6,14,'#d8dcd6','#a4aca9','#3b4448');feder(20,-13,-1.1,13,'#b8794a','#7b4526','#3d2417');feder(24,8,.5,12,'#d8dcd6','#a4aca9','#3b4448');feder(11,13,2.5,13,'#6d8494','#3d4c5a','#1f2a33');
  // Vogelbeeren am Bund
  for(const [x,y] of[[9,6],[12,7],[10,9]]){for(let i=0;i<2;i++)for(let j=0;j<2;j++)p(x+i,y+j,i+j?'#a32a22':'#ea6a4c')}rand();
  // Griffseil in der Faust, vorn der Bund, hinten lose Enden
  zug([[-9,0],[-13,2],[-16,1],[-19,4]],haar);zug([[-9,1],[-12,4],[-14,8]],haar);rand();
  for(let x=-9;x<8;x++)for(let y=-1;y<2;y++)p(x,y,(x+y+20)%4===0?D:y<0?H:y?b:S);for(const x of[-9,6,7])for(let y=-2;y<3;y++)p(x,y,y<0?b:B);rand()}
});
