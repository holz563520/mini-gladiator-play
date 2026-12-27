// NW313 Silk Net (Netz 4). Vorbild für das Material: Rohseide, deren Verarbeitung im jungsteinzeitlichen China begann; für die Machart das runde Wurfnetz mit kleinen Gewichten am Rand. Ein Kampfnetz aus Seide ist erfunden: hauchdünn, fast durchsichtig, bauscht sich wie ein Schleier, als Gewichte hängen Seidenkokons am Saum.
AT3ARSENALBILD.neu('nw313',{
 satz:'You will not see it coming. Then you will not see.',
 spitze:35,
 flaechen:[[-8,-26,44,52]],
 male(z,q){const F=[-14,0],n=Math.round,W='#ffffff',S='#f3ecda',D='#c9bca0',X='#4a3a2a',
   // Saumzipfel und Einzüge dazwischen, im Uhrzeigersinn von oben hinten nach unten hinten
   Z=[[-2,-20],[14,-24],[28,-17],[33,-3],[30,12],[17,22],[1,20]],E=Z.slice(1).map((b,i)=>{const a=Z[i];return[(a[0]+b[0])/2-((a[0]+b[0])/2-F[0])*.13,(a[1]+b[1])/2*.87]}),
   // Faden von der Faust zu einem Punkt, nach außen gewölbt wie Stoff im Wind
   weg=(p,t)=>{const b=Math.sin(t*Math.PI)*.16;return[F[0]+(p[0]-F[0])*t-(p[1])*b*Math.sign(p[1]||1)*.6,F[1]+(p[1]-F[1])*t+p[1]*b]},
   lin=(a,b,f)=>{const m=Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1])))||1;for(let i=0;i<=m;i++)f(n(a[0]+(b[0]-a[0])*i/m),n(a[1]+(b[1]-a[1])*i/m),i)},
   bogen=(a,c,b,f)=>{let o=a;for(let i=1;i<=8;i++){const t=i/8,p=[(1-t)*(1-t)*a[0]+2*t*(1-t)*c[0]+t*t*b[0],(1-t)*(1-t)*a[1]+2*t*(1-t)*c[1]+t*t*b[1]];lin(o,p,f);o=p}};
  // der Schleier: durchscheinende Fläche, zwei Falten etwas dichter
  const rand=[];for(let i=0;i<=8;i++)rand.push(weg(Z[0],i/8));for(let i=0;i<E.length;i++)rand.push(E[i],Z[i+1]);for(let i=8;i>=0;i--)rand.push(weg(Z[6],i/8));z.poly(rand,'#fff8e62e');
  z.poly([F,weg(Z[2],.5),Z[2],E[1],weg(E[1],.5)],'#ffffff30');z.poly([F,weg(Z[5],.5),Z[5],E[3],weg(E[3],.5)],'#ffffff30');
  // Fäden: Zipfel und Einzüge abwechselnd, dann Querbögen, die durchhängen; dunkler Schatten nur am Rand
  const A=[];Z.forEach((p,i)=>{A.push(p);if(E[i])A.push(E[i])});
  const zug=(p,f)=>{let o=F;for(let i=1;i<=10;i++){const w=weg(p,i/10);lin(o,w,f);o=w}};
  for(const p of[Z[0],Z[6]])zug(p,(x,y)=>z.pix(x,y+1,'#5a462fa0'));
  A.forEach((p,i)=>zug(p,(x,y,k)=>z.pix(x,y,i%2?'#e9dfc8':S)));
  for(const t of[.36,.56,.76])for(let i=0;i<A.length-1;i++){const a=weg(A[i],t),b=weg(A[i+1],t);lin(a,b,(x,y,k)=>z.pix(x,y,(i+k)%4?S:W))}
  // Saum: gedrehte Seide, doppelt
  for(let i=0;i<E.length;i++){bogen(Z[i],E[i],Z[i+1],(x,y)=>{z.pix(x+1,y+1,X);z.pix(x+1,y,X)});}
  for(let i=0;i<E.length;i++)bogen(Z[i],E[i],Z[i+1],(x,y,k)=>z.pix(x,y,k%3?W:D));
  // Glanzpunkte an den Kreuzungen
  A.forEach((p,i)=>{if(i%2===0)for(const t of[.56,.76]){const w=weg(p,t);z.pix(n(w[0]),n(w[1]),W)}});
  // Kokons
  for(const[x0,y0]of Z){const x=n(x0),y=n(y0);z.rect(x-2,y-1,5,4,X);z.rect(x-1,y-2,3,6,X);z.rect(x-1,y-1,3,4,S);z.pix(x-1,y-1,W);z.pix(x,y-1,W);z.pix(x-1,y,W);z.pix(x+1,y+2,D);z.pix(x+1,y+1,D);z.pix(x,y+1,D)}
  // Griff: gewickelte Strähne mit Schlaufe
  z.rect(-18,-2,8,5,X);z.rect(-17,-1,6,3,S);for(const x of[-16,-13]){z.line(x,-1,x+1,1,D)}z.line(-17,-1,-12,-1,W);z.line(-18,1,-22,4,X);z.line(-18,0,-22,3,S);z.line(-22,3,-21,8,S);z.line(-21,8,-18,6,D);z.line(-18,6,-16,2,D)}
});
