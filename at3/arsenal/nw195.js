// NW195 Hoko (Speer 5). Vorbild: Hoko, die alten japanischen Speere vor dem Yari (Yayoi- bis Heian-Zeit): Blatt mit Tülle statt Angel, daran an einer oder beiden Seiten ein sichelförmiges Horn, das nach außen und etwas nach vorn steht und den Gegner auf Abstand hält; Prunkstücke lagen als Weihgaben bereit, eines im Met Museum mit Seidenresten.
// Erfunden: das lange Seidenband mit zwei Enden, die Schnürung und der Goldbeschlag. Das Band hängt immer zur Erde und schwingt.
AT3ARSENALBILD.neu('nw195',{
 satz:'The hook holds him still. The ribbon is for the ceremony after.',
 spitze:51,
 flaechen:[[29,-3,22,7],[25,-16,15,14]],
 male(z,q){const R='#14141c',M='#93a5ad',N='#c5d3d6',H='#f8fefb',D='#566771',W='#26232d',V='#5b5468',X='#17151c',G='#d5a23e',C='#ffe6a0',S='#83591f',r='#b5352f',t='#e97b5c',F='#eadfc3',f='#a8977a';
  // Schaft: schwarzer Lack, mit weißem Bast in Abständen geschnürt; hinten ein goldener Schuh
  z.rect(-20,-2,40,5,R);z.rect(-19,-1,39,3,W);z.line(-19,-1,19,-1,V);z.line(-19,1,19,1,X);
  for(const x of[-15,-11,9,13]){z.rect(x,-1,2,3,F);z.line(x,1,x+1,1,f)}
  z.rect(-24,-2,6,5,R);z.rect(-23,-1,4,3,G);z.line(-23,-1,-20,-1,C);z.line(-23,1,-20,1,S);z.pix(-21,0,R);
  // Griff: rote Seidenschnur, schräg gelegt
  z.rect(-7,-2,14,5,R);z.rect(-6,-1,12,3,r);for(let x=-6;x<6;x+=3){z.pix(x,1,'#741d22');z.pix(x+1,0,t);z.pix(x+2,-1,t)}
  // Sichelhorn: wächst oben aus der Tülle, biegt sich hinaus und mit der Spitze nach vorn
  z.poly([[24,-2],[25,-7],[27,-11],[30,-14],[34,-16],[39,-17],[40,-16],[36,-13],[33,-10],[31,-6],[31,-2]],R);
  z.poly([[25,-2],[26,-7],[28,-11],[31,-13],[34,-15],[39,-16],[35,-13],[32,-10],[30,-6],[30,-2]],M);
  z.line(26,-6,28,-10,D);z.line(28,-11,31,-13,D);z.line(32,-14,36,-15,D);z.line(29,-4,30,-7,H);z.line(30,-8,32,-10,H);z.line(33,-12,36,-14,H);z.line(27,-6,29,-10,N);z.line(30,-11,33,-13,N);z.pix(38,-16,H);
  // gerades, langes Blatt: am Fuß eingezogen, dann gleich breit, Spitze auf der Achse
  z.poly([[27,-2],[30,-2],[33,-3],[43,-3],[47,-2],[51,0],[51,1],[47,3],[43,4],[33,4],[30,3],[27,3]],R);
  z.poly([[27,-1],[31,-1],[33,-2],[43,-2],[47,-1],[50,0],[50,1],[47,2],[43,3],[33,3],[31,2],[27,2]],M);
  z.line(33,-2,42,-2,H);z.line(43,-1,46,-1,H);z.line(33,-1,42,-1,N);z.line(33,2,42,2,D);z.line(43,1,46,1,D);z.line(29,0,45,0,D);z.line(31,1,42,1,M);z.line(46,0,50,0,H);z.pix(36,-1,H);z.pix(37,-1,H);
  // Tülle: Goldblech, Wulst vorn und hinten, Ranken graviert, Niet
  z.rect(17,-3,12,7,R);z.rect(18,-2,10,5,G);z.line(18,-2,27,-2,C);z.line(18,2,27,2,S);for(const x of[18,26]){z.rect(x,-3,2,7,G);z.pix(x,-3,C);z.pix(x+1,-3,C);z.pix(x,-1,C);z.line(x,3,x+1,3,S)}
  for(const[x,y]of[[21,1],[22,0],[23,-1],[24,0],[25,1]])z.pix(x,y,S);z.pix(23,1,r);
  // Öse, an der das Band sitzt
  z.rect(21,3,4,4,R);z.rect(22,4,2,2,C);z.pix(23,5,S)},
 // Seidenband: zwei Enden, jedes schwingt für sich, hängt immer zur Erde. Jede Lage (32 Richtungen × 8 Schwünge) wird einmal auf ganze Bildpunkte gemalt und dann nur noch als kleines Bild gesetzt
 lebt(c,t,p){const V=Math.PI*2,a=((Math.round((p.angle||0)/V*32)%32)+32)%32,f=Math.floor(t*5)%8,L=this.lagen||(this.lagen=[]),n=a*8+f;b=L[n]||(L[n]=this.lage(a/32*V,f/8*V));c.drawImage(b.o,b.x,b.y)},
 lage(a,g){const T=[];
  for(const k of[0,1]){let x=20,y=20;const P=[],n=k?16:13;for(let i=0;i<n;i++){const s=i/n,b=a+(k?-.12:.3)*(1-s*.5)+Math.sin(g-s*3+(k?0:.9))*(.12+.5*s);x+=Math.sin(b);y+=Math.cos(b);P.push([Math.round(x),Math.round(y),i,n])}T.push(P)}
  const A=T.flat(),X=Math.min(...A.map(q=>q[0]))-2,Y=Math.min(...A.map(q=>q[1]))-2,w=Math.max(...A.map(q=>q[0]))+3-X,h=Math.max(...A.map(q=>q[1]))+3-Y,o=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):Object.assign(document.createElement('canvas'),{width:w,height:h}),c=o.getContext('2d');c.translate(-X,-Y);
  c.fillStyle='#14141c';for(const P of T)for(const[x,y]of P)c.fillRect(x-2,y-2,5,5);
  T.forEach((P,k)=>{c.fillStyle=k?'#c23a34':'#8c2229';for(const[x,y]of P)c.fillRect(x-1,y-1,3,3);c.fillStyle=k?'#f0906a':'#b8403a';for(const[x,y,i]of P)if(i%5<3)c.fillRect(x-1,y-1,1,1);
   c.fillStyle='#ffe6a0';for(const[x,y,i,n]of P)if(i===n-1||i===n-4)c.fillRect(x-1,y,3,1)});return{o,x:X+3,y:Y-15}}
});
