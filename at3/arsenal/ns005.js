// NS005 Wooden Coaster (Buckler 1+). Vorbild: der Boden eines Weinfasses, drei verdübelte Bretter mit abgeschrägtem Rand und Spundloch; das aufgenagelte Eisenkreuz folgt den eisenbeschlagenen Holzbucklern des 15. und 16. Jh. aus Norwegen (Nationalmuseum Kopenhagen). Dass die Bänder über den Rand stehen, ist erfunden: Der Schmied hat für ein größeres Fass gemessen.
(function(){
// Kreuzbänder, Brettscheibe, rechts unten ist ein Stück ausgebrochen
const band=(x,y)=>{const a=Math.max(Math.abs(x),Math.abs(y)),b=Math.min(Math.abs(x),Math.abs(y));return a<=9&&b<=2};
const holz=(x,y)=>x*x+y*y<=61&&!(x>=4&&y>=4&&x+y>=9);
AT3ARSENALBILD.neu('ns005',{
 satz:'The barrel was empty. So was the budget.',
 umriss:(x,y)=>band(x,y)||holz(x,y),
 vorn(z,q){const H='#f0c98d',h='#d3a263',F='#b98549',d='#8f6032',X='#4a2c17',L='#a9b5b9',M='#6d7a80',D='#454f55',K='#f6fbfa',W='#6b2434';
  // drei Bretter, Fugen dunkel, abgeschrägter Rand: links oben hell, rechts unten dunkel
  for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++){const r=Math.hypot(x,y),l=-x-y;z.pix(x,y,r>6.5?(l>3?H:l<-4?d:h):x===-5||x===5?X:x===-4||x===6?h:F)}
  z.pix(-3,-4,d);z.pix(-3,-5,d);z.pix(3,-5,d);z.pix(4,-3,d);
  // Spundloch, daraus der letzte Rest Wein
  z.rect(-4,3,2,2,'#1c0f0a');z.pix(-3,5,W);z.pix(-3,6,W);z.pix(-4,5,h);
  // frischer Bruch
  z.pix(3,5,H);z.pix(4,4,H);z.pix(3,6,H);z.pix(5,3,H);z.pix(6,2,H);
  // Eisenkreuz: Schatten, Bänder mit heller Oberkante, Nägel
  for(let i=-8;i<=8;i++)z.pix(i,2,X)
  for(let i=-10;i<=10;i++)for(let b=-1;b<=1;b++)z.pix(b,i,b<0?L:b?D:M);
  for(let i=-10;i<=10;i++)for(let b=-1;b<=1;b++)z.pix(i,b,b<0?L:b?D:M);
  for(const[x,y]of[[-8,0],[8,0],[0,-8],[0,8],[-5,0],[5,0],[0,-5],[0,5]]){z.pix(x,y,K);z.pix(x+1,y+1,'#2f3a40')}
  // grober Nagelkopf in der Mitte, eine Rostnase
  z.rect(-2,-2,5,5,D);z.rect(-2,-2,4,4,M);z.rect(-1,-1,2,2,L);z.pix(-1,-1,K);z.pix(1,7,'#9a5a34')},
 hinten(z,q){const f=z.farben,h='#a87c4c',F='#8c6237',d='#684526',X='#38210f',M='#7f8c92',D='#4e5a60',L='#b9c5c8';
  // die Bandenden schauen hinter dem Holz hervor und sind umgeschlagen
  for(let i=7;i<=10;i++)for(let b=-2;b<=2;b++)for(const s of[-1,1]){z.pix(b,s*i,b<0?L:b>1?D:M);z.pix(s*i,b,b<0?L:b>1?D:M)}
  for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++)if(holz(-x,y)){const r=Math.hypot(x,y);z.pix(x,y,r>6.9?X:x===-5||x===5?X:x===-4||x===6?h:(x*5+y*3+90)%11<1?d:F)}
  // Spundloch, durchgeschlagene und umgebogene Nagelspitzen
  z.rect(3,3,3,3,X);z.pix(4,4,'#d8c08c');
  for(const[x,y]of[[-6,-1],[6,1],[1,-6],[-1,6]]){z.pix(x,y,L);z.pix(x+1,y,D)}
  // Griff: ein Stück Fassdaube, mit Strick umwickelt
  z.rect(-6,-2,13,5,X);z.rect(-6,-1,13,3,'#94683a');z.rect(-6,-1,13,1,'#c4935a');z.rect(-2,-2,5,5,X);z.rect(-2,-1,5,3,'#c9b284');for(const x of[-1,1])z.line(x,-1,x,1,'#8d7548');for(const x of[-5,5])z.pix(x,0,L)}
});
})();
