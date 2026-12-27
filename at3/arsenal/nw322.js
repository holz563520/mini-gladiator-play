// NW322 Door Bow (Bogen 0+). Vorbild: Notbogen aus gebündelten Stöcken, in der Mitte mit Sehne oder Schnur zusammengebunden. Hier sind es nur zwei Latten aus einer Tür: sie kreuzen sich am Griff, die Enden stehen vorn über; an der einen hängt noch grüne Farbe und das halbe Scharnier, in der anderen steckt ein krummer Nagel.
AT3ARSENALBILD.neu('nw322',{
 satz:'It used to keep people out. Now it keeps them down.',
 spitze:17,
 flaechen:[[2,-20,15,15],[2,6,15,13]],
 male(z,q){const R='#20160f',W='#8a6238',V='#bb8f58',X='#573a20',A='#6f5236',AH='#97744e',AD='#46311f',F='#5f8263',FH='#8fae87',FD='#3d5a45',S='#ddcda4',SD='#9a8460',O='#8f4a26',OH='#c4733a',E='#59463c',N='#aab4b6';
  // Latte: gerade Stücke durch die Punkte, vier dick, sägerauh; malt Rand, dann Holz (hell, mittel, dunkel quer zur Latte)
  const latte=(P,b,f)=>{for(const rand of [1,0])for(let i=1;i<P.length;i++){const [x0,y0]=P[i-1],[x1,y1]=P[i],l=Math.hypot(x1-x0,y1-y0),nx=(y1-y0)/l,ny=-(x1-x0)/l,n=Math.ceil(l*2);
    for(let k=0;k<=n;k++){const x=x0+(x1-x0)*k/n,y=y0+(y1-y0)*k/n;if(rand)z.rect(Math.round(x-b)-1,Math.round(y-b)-1,2*b+3,2*b+3,R);else for(let u=-b;u<=b;u+=.5){const s=Math.abs(y1-y0)>0&&y1<y0?-1:1;f(Math.round(x+nx*u*s),Math.round(y+ny*u*s),u,y)}}}};
  // untere Latte liegt hinten: graubraun, mit Riss, ihr Ende steht oben vor dem Griff über
  latte([[-5,24],[1,17],[6,8],[8,0],[16,-10]],1,(x,y,u,w)=>z.pix(x,y,u>.4?AH:u<-.4?AD:A));
  z.line(3,13,5,9,AD);z.pix(1,17,AD);z.pix(6,6,AH);z.pix(12,-5,AD);z.pix(14,-9,AD);z.line(15,-11,17,-9,AH);
  // krummer Nagel
  z.line(4,15,9,16,R);z.line(4,14,9,15,R);z.line(4,13,8,14,R);z.pix(5,14,N);z.pix(6,14,N);z.pix(7,14,N);z.pix(8,15,N);z.pix(9,16,R);z.pix(10,15,R);z.pix(9,15,N);
  // obere Latte liegt vorn: alte grüne Türfarbe, stellenweise abgeplatzt
  latte([[-5,-24],[0,-17],[5,-8],[8,0],[16,11]],1,(x,y,u,w)=>{const h=((x*5+y*3)%11+11)%11,ab=w>4||h<3||w<-20;z.pix(x,y,ab?(u>.4?V:u<-.4?X:W):u>.4?FH:u<-.4?FD:F)});
  z.line(15,12,17,10,V);z.pix(13,7,X);
  // halbes Scharnier: rostiges Band quer über die Latte, vorn die leere Öse
  z.poly([[-4,-20],[0,-20],[6,-20],[9,-19],[9,-15],[6,-15],[0,-15],[-4,-16]],R);z.rect(-3,-19,9,3,O);z.line(-3,-19,4,-19,OH);z.rect(5,-19,3,3,E);z.pix(6,-18,R);z.pix(7,-19,OH);z.pix(-2,-18,R);z.pix(2,-18,R);
  // Griff: viele Lagen Sehne über Kreuz, hält beide Latten, ein Ende hängt lose
  z.poly([[4,-6],[11,-6],[12,-4],[12,5],[11,6],[5,6],[4,4]],R);z.rect(5,-5,6,10,SD);
  for(let y=-5;y<4;y+=2)z.line(5,y+1,10,y,S);z.line(5,-3,10,3,S);z.line(6,-3,10,2,'#f2e6c4');z.line(5,4,10,4,X);
  z.line(5,6,3,9,R);z.line(4,6,2,9,SD);z.pix(2,10,S);
  // Kerben: die Sehne ist mehrfach um die Enden geknotet
  for(const y of [-23,21]){z.rect(-6,y,5,3,R);z.rect(-5,y,4,2,S);z.pix(-4,y+1,SD);z.pix(-2,y,SD)}}
});
