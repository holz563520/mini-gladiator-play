// NW118 Storm Pair (Doppelaxt 6+). Vorbild: die Axt von Mammen, Jütland, 10. Jh., Eisen mit eingelegten Ranken und einem Tier aus Silberdraht, und die breite Wikingeraxt mit Silberdraht im Metropolitan Museum, deren Schneide als blankes Band frei bleibt.
// Frei erfunden: zwei Blätter an einem Stiel, wie ein Windrad gegeneinander verdreht, dazu die Tierköpfe, die sie im Maul halten, und die Runenlinie ohne Sinn.
AT3ARSENALBILD.neu('nw118',{
 satz:'Thunder on the left, lightning on the right, silence after.',
 spitze:36,
 flaechen:[[4,8,32,16],[4,-23,32,16]],
 male(z,q){const R='#0e1216',M='#3d4a55',m='#2c3741',L='#5b6b77',S='#dfe9ec',s1='#9fb0b8',K='#ffffff',H='#c3d2d8',W='#4d3324',w='#7a5638',X='#2f1e15',A='#ff9a3c';
  const P=new Map(),p=(x,y,c)=>P.set(x+','+y,[x,y,c]);
  const F=(Q,f)=>{for(let y=0;y<26;y++)for(let x=0;x<42;x++){let n=0;for(let i=0,j=Q.length-1;i<Q.length;j=i++){const a=Q[i],b=Q[j];if((a[1]>y+.5)!==(b[1]>y+.5)&&x+.5<(b[0]-a[0])*(y+.5-a[1])/(b[1]-a[1])+a[0])n^=1}if(n)f(x,y)}};
  // Stiel: Raeucheresche mit einer Runenlinie aus Silber, Griff mit Silberdraht umwickelt
  for(let x=-14;x<34;x++)for(let y=-1;y<2;y++)p(x,y,y<0?w:y?X:W);
  for(let x=-8;x<6;x++)for(let y=-1;y<2;y++)p(x,y,(x+y+30)%3?(y>0?m:M):y<0?S:s1);
  for(const x of[-9,6,14])for(let y=-2;y<3;y++)p(x,y,y<-1?K:y>1?s1:S);
  for(const[x,y]of[[8,-1],[8,0],[8,1],[9,0],[11,-1],[11,0],[11,1],[12,-1],[12,1]])p(x,y,S);
  // Knauf: kleiner Tierkopf, beisst in den Stiel
  for(let x=-19;x<-13;x++){const h=[0,2,3,3,2,2][x+19];for(let y=-h;y<=h;y++)p(x,y,y===-h?S:y>0?s1:H)}p(-16,-1,R);p(-16,1,R);p(-14,0,R);
  // zwei breite Blaetter, um die Stielachse gedreht wie ein Windrad: langer Bart, kurzes Horn
  const B=[[17,8],[24,8],[25,11],[28,12],[31,11],[33,13],[31,18],[26,21],[19,22.5],[12,21],[7,17],[5,12],[9,13],[13,13.5],[16,12]],inB=new Set();F(B,(x,y)=>inB.add(x+','+y));
  // Rankentier aus Silberdraht
  const D=[[19,11],[20,12],[21,13],[21,14],[20,15],[19,15],[18,14],[17,13],[16,14],[15,15],[14,16],[13,16],[12,15],[22,15],[23,16],[24,16],[25,15],[25,14],[26,13],[27,14],[27,15],[22,12],[23,12],[17,16],[18,17],[19,17],[10,14],[11,15],[21,17],[22,18]].map(a=>a+'');
  for(const s of[1,-1]){const t=(x,y,c)=>p(s>0?x:39-x,s*y,c);
   for(const k of inB){const[x,y]=k.split(',').map(Number),au=(i)=>!inB.has((x+(x<13?-i:x>25?i:0))+','+(y+i));t(x,y,y>12&&au(1)?K:y>12&&au(2)?H:y>12&&au(3)?R:D.includes(x+','+y)?(s>0?s1:S):!inB.has(x+','+(y-1))?L:s<0?M:m)}
   // Tierkopf von oben: Ohren am Stiel, Augen, Schnauze teilt sich um das Blatt
   for(let y=2;y<12;y++){const h=[5,5,4,4,5,5,4,4,4,3][y-2];for(let d=-h;d<=h;d++){if(y>8&&Math.abs(d)<h-1)continue;t(20+d,y,Math.abs(d)===h?(d*s<0?K:s1):d*s<0?S:H)}}
   for(const d of[-3,3]){t(20+d,6,A);t(20+d,5,R);t(20+d,2,R)}for(let y=3;y<9;y++)t(20,y,y&1?s1:R);t(18,8,R);t(22,8,R);t(17,9,K);t(23,9,K)}
  // Huelse mit zwei tiefen Rillen
  for(let x=15;x<26;x++)for(let y=-2;y<3;y++)p(x,y,x===17||x===23?R:y<-1?L:y>1?m:M);
  for(const[x,y]of[[19,0],[20,-1],[21,0],[20,1],[15,0],[25,0]])p(x,y,S);
  // Stielende: Silberkappe
  for(let x=31;x<35;x++){const h=x>33?1:2;for(let y=-h;y<=h;y++)p(x,y,y<0?K:y?s1:S)}
  for(const[x,y]of P.values()){z.rect(x-1,y,3,1,R);z.rect(x,y-1,1,3,R)}for(const[x,y,c]of P.values())z.pix(x,y,c)}
});
