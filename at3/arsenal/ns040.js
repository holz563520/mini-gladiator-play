// NS040 The Halo (Kleiner Rundschild T, Turnierpreis). Erfunden, ohne Vorbild: eine Scheibe aus weißem Schmelz, um die mit Abstand ein feiner Goldring schwebt; drei Lichter laufen ständig um den Ring (bewegt). Ein Sprung in der Scheibe ist mit Gold geflickt. Durch den Spalt sieht man den Mann dahinter: Kern und Ring sind der Schatten.
{
 const kern=(x,y)=>Math.hypot(x,y)<=10.9,ring=(x,y)=>{const r=Math.hypot(x,y);return r>=13.7&&r<=17.2},
  // Goldpunkte des Rings, die nicht im dunklen Rand liegen, der Reihe nach im Kreis
  P=[];for(let y=-17;y<=17;y++)for(let x=-17;x<=17;x++)if(ring(x,y)&&ring(x-1,y)&&ring(x+1,y)&&ring(x,y-1)&&ring(x,y+1))P.push([x,y,Math.atan2(y,x)]);P.sort((a,b)=>a[2]-b[2]);
 const LICHT=['#fffbe6','#fff0b0','#ffe07c','#f7cd62'],reif=z=>{for(const [x,y] of P)z.pix(x,y,x+y<-6?'#f0c258':x+y<9?'#dca63c':'#b47c26')};
 AT3ARSENALBILD.neu('ns040',{
 satz:'It floats. Everyone who asked how is dead.',
 umriss:(x,y)=>kern(x,y)||ring(x,y),
 vorn(z,q){const W='#ffffff',w='#f1f0ea',a='#dcdcd8',b='#bfc4c8',c='#99a2ab',G='#e6b445',g='#b98128',H='#fff0b0';
  for(let y=-11;y<=11;y++)for(let x=-11;x<=11;x++){const r=Math.hypot(x,y),l=-x-y;if(r>11.4)continue;
   z.pix(x,y,r>9?(l>4?W:l>-5?a:c):r>8?(l>4?b:l>-5?b:w)     // Randwulst und Kehle
    :r>4.6?(l>5?W:l>-2?w:l>-8?a:b)                          // gewölbter Schmelz
    :r>3.7?(l>0?H:g):r>2?(l>1?a:l>-2?w:W):l>0?H:G)}          // Goldreif, Mulde, Goldknopf
  // Sprung, mit Gold geflickt
  for(const [x,y] of [[4,-9],[4,-8],[5,-7],[4,-6],[5,-5],[6,-4],[6,-3],[7,-2],[3,-6],[2,-7]])z.pix(x,y,x>5?g:G);
  // zwei Blutspritzer, die niemand wegzuwischen wagt
  z.pix(-5,6,'#a8322a');z.pix(-4,6,'#a8322a');z.pix(-4,7,'#7c201c');z.pix(-6,3,'#a8322a');
  reif(z)},
 hinten(z,q){const w='#dad9d2',a='#bebfbd',b='#989ea2',c='#767e85',G='#d6a43c',H='#ffe594',g='#96681f',D='#2a1a26',V='#6a3a63',v='#8a5282',f=z.farben;
  for(let y=-11;y<=11;y++)for(let x=-11;x<=11;x++){const r=Math.hypot(x,y),l=-x-y;if(r>11.4)continue;
   z.pix(x,y,r>9?(l>4?w:l>-5?a:b):r>8?(l>0?c:b):l>6?b:l>-4?a:w)}
  // Goldader des Sprungs geht durch
  for(const [x,y] of [[-4,-9],[-4,-8],[-5,-7],[-4,-6],[-5,-5],[-6,-4],[-6,-3],[-7,-2]])z.pix(x,y,G);
  // Samtpolster in Purpur, zwei Riemen mit Goldschnallen
  z.rect(-5,-4,11,9,D);z.rect(-4,-3,9,7,V);z.rect(-4,-3,9,1,v);for(const [x,y] of [[-2,-1],[2,-1],[0,1],[-2,3],[2,3]])z.pix(x,y,'#4c2747');
  for(const x of [-6,5]){z.rect(x-1,-6,4,13,D);z.rect(x,-5,2,11,f.leder);z.rect(x,-5,1,11,'#b98352');z.rect(x-1,2,4,2,G);z.pix(x-1,2,H);z.pix(x,-6,g);z.pix(x,6,g)}
  reif(z)},
 // drei Lichter mit Schweif laufen um den Ring, von hinten gesehen andersherum
 lebt(ctx,t,pose){const n=P.length,o=Math.floor((t||0)*16)%n,d=pose&&pose.hinten?-1:1;
  for(let i=0;i<3;i++)for(let j=3;j>=0;j--){const p=P[(((d*(o+Math.floor(i*n/3)-j*2))%n)+n)%n];ctx.fillStyle=LICHT[j];ctx.fillRect(p[0]-.5,p[1]-.5,1,1)}}
 })
}
