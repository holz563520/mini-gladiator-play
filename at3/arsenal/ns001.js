// NS001 Pot Lid (Buckler 0). Vorbild: gewölbter Blechdeckel eines Kochkessels mit aufgenietetem Griff in der Mitte und zwei Ohren, die über die Kesselhenkel greifen. Unten rechts hat ihn einmal etwas Hartes getroffen, seitdem fehlt ihm dort die Rundung.
(function(){
// Scheibe mit eingedrückter Stelle unten rechts, links und rechts ein Ohr
const S=(x,y)=>x*x+y*y<=56&&(x-7)**2+(y-7)**2>13,O=(x,y)=>{const a=Math.abs(x),b=Math.abs(y+1);return a>=6&&a<=11&&b<=3&&a+b<=13&&!(a>=8&&a<=9&&b<=1)};
const M='#8d8a80',L='#b9b5a6',K='#e4dfcb',D='#5f5c55',T='#37332f',R='#8a5636',B='#6a3f28';
const ohren=z=>{z.rect(-12,-5,25,9,D);for(const x of [-10,7])z.line(x,-3,x+3,-3,L)};
AT3ARSENALBILD.neu('ns001',{
 satz:'The soup is getting cold. So is its owner.',
 umriss:(x,y)=>S(x,y)||O(x,y),
 vorn(z,q){
  z.rect(-12,-9,25,19,M);ohren(z);
  // flacher Rand, Rille, Wölbung: Licht oben links
  for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++){if(!S(x,y))continue;const r=Math.hypot(x,y),l=(-x-y)/(r||1);
   z.pix(x,y,r>5.8?(l>.8?K:l>-.4?L:M):r>4.8?(l>.4?D:l>-.6?T:D):l>1?L:l>-.8?M:D)}
  // Rost und Ruß vom letzten Eintopf
  for(const [x,y] of [[-5,3],[-4,4],[-5,4],[2,-6],[3,-5]])z.pix(x,y,R);z.pix(-3,5,B);
  // die Delle: tiefer Schatten, heller Knick davor
  for(const [x,y] of [[2,4],[3,3],[4,2],[2,5]])z.pix(x,y,T);for(const [x,y] of [[3,4],[4,3],[5,2],[2,6]])z.pix(x,y,K);
  // Griff aus Holz, an beiden Enden vernietet, Schatten darunter
  z.rect(-3,1,8,1,T);z.rect(-3,-1,7,2,'#5b3a20');z.rect(-3,-1,7,1,'#b07a45');z.pix(-1,-1,'#d09a60');z.rect(-4,-1,1,2,K);z.rect(4,-1,1,2,L)},
 hinten(z,q){
  z.rect(-12,-9,25,19,D);ohren(z);
  // hohle Seite: verrußt, Suppenrand, die Delle kommt als Beule durch
  for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++){if(!S(-x,y))continue;const r=Math.hypot(x,y),l=(-x-y)/(r||1);z.pix(x,y,r>5.8?(l>.3?M:D):r>4.8?B:l>.3?T:l>-.7?'#46413b':D)}
  for(const [x,y] of [[-2,4],[-3,3],[-4,2],[-2,5]])z.pix(x,y,M);z.pix(-3,3,L);z.pix(-4,2,L);
  // Strick durch zwei Löcher als Handschlaufe
  z.rect(-5,-1,11,3,'#2c241a');for(let x=-5;x<=5;x++){z.pix(x,-1,x%2?'#c9ad74':'#9c8250');z.pix(x,0,x%2?'#8a7244':'#b89c66')}}
});
})();
