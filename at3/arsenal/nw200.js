// NW200 The Emperor's Toothpick (Speer T, Turnierpreis). Ganz erfunden: ein Zahnstocher für einen sehr großen Mund. Überlange, nadeldünne Goldspitze, hinten gedrechselte Rillen und Kugeln wie am Ende eines Zahnstochers, Schaft aus Elfenbein, dazwischen ein Lorbeerkranz.
// Die kleine Fahne sitzt mit einer Seite am Schaft, hängt zur Erde, weht beim waagrechten Stoß nach hinten weg und flattert.
AT3ARSENALBILD.neu('nw200',{
 satz:'He used it once, after dinner. Nobody asks what dinner was.',
 spitze:53,
 flaechen:[[27,-3,26,7]],
 male(z,q){const R='#1f1410',G='#efb935',C='#fff3b0',S='#a06a18',D='#6e430f',I='#f2e6c8',i='#fffaf0',j='#b49f78',P='#6b2a7c',p='#a552b4',X='#3d1549',L='#4f8f3c',l='#9ccf62',r='#c4293a',t='#ff9d9a';
  // Schaft: Elfenbein mit feinen Rillen
  z.rect(-14,-2,32,5,R);z.rect(-13,-1,31,3,I);z.line(-13,-1,17,-1,i);z.line(-13,1,17,1,j);for(const x of[-11,9,12])z.line(x,-1,x,1,j);
  // Griff: purpurne Seide, goldene Kordel
  z.rect(-8,-2,16,5,R);z.rect(-7,-1,14,3,P);z.line(-7,-1,6,-1,p);z.line(-7,1,6,1,X);for(let x=-6;x<7;x+=4){z.pix(x,1,G);z.pix(x+1,0,G);z.pix(x+2,-1,C)}
  // gedrechseltes Ende: drei Kugeln, nach hinten kleiner
  for(const[x,h]of[[-17,3.3],[-22,2.7],[-26,2]]){for(let u=-4;u<=4;u++)for(let v=-4;v<=4;v++){const d=Math.hypot(u,v);if(d<=h+.9)z.pix(x+u,v,d>h?R:u+v<-h*.6?C:u+v>h*.8?S:G)}}
  for(const x of[-20,-24]){z.rect(x,-1,1,3,S);z.pix(x,-1,G)}
  // Nadel: am Fuß fünf dick, wird bis zur Spitze immer dünner; Zierrillen wie gedrechselt
  z.poly([[22,-3],[30,-3],[34,-2],[42,-2],[45,-1],[53,0],[53,1],[45,2],[42,3],[34,3],[30,4],[22,4]],R);
  z.poly([[23,-2],[30,-2],[34,-1],[42,-1],[45,0],[52,0],[52,1],[45,1],[42,2],[34,2],[30,3],[23,3]],G);
  z.line(23,-2,29,-2,C);z.line(30,-1,41,-1,C);z.line(42,0,52,0,C);z.line(23,2,29,2,S);z.line(30,1,41,1,S);z.line(24,0,41,0,G);
  for(const x of[29,32,35]){z.line(x,-1,x,1,D);z.pix(x+1,-1,i)}z.pix(48,0,i);z.pix(52,0,i);
  // Lorbeerkranz um den Fuß der Nadel, vorn ein Rubin
  for(const s of[1,-1]){z.poly([[18,2],[20,5],[24,7],[28,6],[29,5],[26,2]].map(([x,y])=>[x,s<0?1-y:y]),R);
   for(const[x,y,f]of[[19,3,l],[20,3,L],[20,4,l],[21,4,L],[22,5,l],[22,4,L],[23,5,L],[24,6,l],[24,5,L],[25,5,l],[26,5,L],[27,5,l],[23,3,L],[24,4,l],[25,4,L],[26,3,L],[21,3,L],[22,3,l],[25,3,l]])z.pix(x,s*y,f)}
  z.rect(19,-3,5,7,R);z.rect(20,-2,3,5,G);z.line(20,-2,22,-2,C);z.line(20,2,22,2,S);z.rect(21,-1,2,3,r);z.pix(21,-1,t);
  // zwei Goldringe, zwischen denen die Fahne sitzt
  for(const x of[8,16]){z.rect(x,-3,2,7,R);z.rect(x,-2,2,5,G);z.pix(x,-2,C);z.pix(x+1,2,S)}},
 // Fahne: jede Lage (32 Richtungen × 8 Schwünge) wird einmal auf ganze Bildpunkte gemalt und dann nur noch als kleines Bild gesetzt
 lebt(c,t,p){const V=Math.PI*2,a=((Math.round((p.angle||0)/V*32)%32)+32)%32,f=Math.floor(t*11)%8,L=this.lagen||(this.lagen=[]),n=a*8+f,b=L[n]||(L[n]=this.lage(a/32*V,f/8*V));c.drawImage(b.o,b.x,b.y)},
 lage(a,g){const N=14,m=new Map(),gx=Math.sin(a)*.85-.62,gy=Math.cos(a)*.85,seite=gy<0?-1:1,w0=Math.atan2(gx,gy);
  // Mittellinie mit laufender Welle; die Breite nimmt nach außen ab, am Schaft liegt die Fahne längs an
  let x=13,y=seite*2;for(let i=0;i<=N*2;i++){const s=i/(N*2),h=3.4*(1-s*.62),w=w0+Math.sin(g-s*5)*.62*s;
   const k=Math.min(1,s*2.2),nx=(1-k)+k*Math.cos(w),ny=-k*Math.sin(w);
   for(let u=-h;u<=h;u+=.5)m.set(Math.round(x+nx*u)+','+Math.round(y+ny*u),[s,u/h,Math.cos(g-s*5)]);x+=Math.sin(w)*.5;y+=Math.cos(w)*.5}
  const A=[...m.keys()].map(k=>k.split(',').map(Number)),X=Math.min(...A.map(q=>q[0]))-1,Y=Math.min(...A.map(q=>q[1]))-1,b=Math.max(...A.map(q=>q[0]))+2-X,h=Math.max(...A.map(q=>q[1]))+2-Y,
   o=typeof OffscreenCanvas==='function'?new OffscreenCanvas(b,h):Object.assign(document.createElement('canvas'),{width:b,height:h}),c=o.getContext('2d');c.translate(-X,-Y);
  c.fillStyle='#1f1410';for(const[x,y]of A){c.fillRect(x-1,y,3,1);c.fillRect(x,y-1,1,3)}
  for(const[k,[s,u,l]]of m){const[x,y]=k.split(',').map(Number);c.fillStyle=s>.86?'#ffe488':Math.abs(u)>.72?'#efb935':Math.hypot((s-.4)*4,u)<.42?'#ffe488':l>.35?'#a552b4':l<-.5?'#4a1a58':'#7d3390';c.fillRect(x,y,1,1)}
  return{o,x:X,y:Y}}
});
