// NW266 Akontion (Wurfspieß 2). Vorbild: Wurfspeer der griechischen Peltasten, 5.–4. Jh. v. Chr. (Vasenbilder): mannslanger, nur fingerdicker Schaft, kleine schlanke Blattspitze aus Bronze, am Schwerpunkt mit Lederriemen umwickelt, daran die offene Wurfschlinge (Ankyle), in die der Werfer Zeige- und Mittelfinger steckt.
AT3ARSENALBILD.neu('nw266',{
 satz:'Two fingers in the loop. Remember to take them out.',
 spitze:50,
 flaechen:[[34,-4,16,9]],
 male(z,q){const R='#241a12',W='#b48650',V='#e0b87c',X='#7d5730',B='#b9812f',G='#f0cd73',N='#7a4d1c',H='#fff0b8',L='#6b2f22',P='#a8573c';
  // Schaft: fingerdick, hinten eine kleine Bronzekappe
  z.rect(-21,-1,54,3,R);z.line(-20,0,32,0,W);for(const x of [-16,-9,14,21])z.line(x,0,x+2,0,V);for(const x of [-12,-5,18,25])z.line(x,0,x+1,0,X);
  z.pix(-22,0,R);z.pix(-21,0,N);z.pix(-20,0,G);z.pix(-19,0,B);
  // Riemen am Schwerpunkt, vor der Faust
  z.rect(2,-2,11,5,R);z.rect(3,-1,9,3,L);for(let x=3;x<11;x+=2)z.line(x,1,x+1,-1,P);
  // Tülle mit rotem Garn
  z.rect(29,-2,3,5,R);z.rect(30,-1,1,3,'#b8443a');z.rect(31,-2,6,5,R);z.rect(32,-1,5,3,B);z.line(32,-1,36,-1,G);z.line(32,1,36,1,N);
  // Blatt: klein und schlank, Mittelgrat
  const U=[2,3,4,4,4,3,3,3,2,2,2,1,1,0,0];
  U.forEach((u,i)=>z.rect(35+i,-u,1,2*u+1,R));
  U.forEach((u,i)=>{const x=35+i,k=u-1;if(k<0){z.pix(x,0,H);return}for(let y=-k;y<=k;y++)z.pix(x,y,y<0?G:y===k&&k?N:B)});
  z.line(35,0,49,0,H)},
 // Wurfschlinge: hängt immer zur Erde und pendelt, gerechnet auf ganze Bildpunkte
 lebt(c,t,p){const a=(p.angle||0)+Math.sin(t*3.1)*.22,x=Math.sin(a)*13,y=Math.cos(a)*13,qx=Math.cos(a)*4,qy=-Math.sin(a)*4,P=[];
  let u0=99,v0=99;for(let i=0;i<=40;i++){const s=i/40,u=1-s,m=3*u*u*s,n=3*u*s*s,X=Math.round(u*u*u*4+m*(4+x-qx)+n*(10+x+qx)+s*s*s*10),Y=Math.round(u*u*u+s*s*s+m*(1+y-qy)+n*(1+y+qy));if(X!==u0||Y!==v0)P.push(u0=X,v0=Y)}
  c.fillStyle='#241a12';for(let i=0;i<P.length;i+=2)c.fillRect(P[i]-1,P[i+1]-1,3,3);
  c.fillStyle='#a8573c';for(let i=0;i<P.length;i+=2)c.fillRect(P[i],P[i+1],1,1);
  c.fillStyle='#d08a5e';for(let i=0;i<P.length/3;i+=2)c.fillRect(P[i],P[i+1],1,1)}
});
