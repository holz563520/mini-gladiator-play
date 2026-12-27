// NS051 Vendel Round (Mittlerer Rundschild 3). Vorbild: Schilde aus den Bootsgräbern von Vendel und Valsgärde (Uppland, 6. bis 8. Jh.): Lindenholz mit Haut bezogen, Rand aus Eisen, schwerer Eisenbuckel, vergoldete Greifvögel als Beschläge mit Augen aus Granat. Hier sitzen zwei Vögel spiegelgleich auf dem Rand, Köpfe und Schwänze ragen darüber hinaus.
(function(){
// alles für die rechte Seite, links gespiegelt (a = |x|)
const scheibe=(x,y,r=11.9)=>x*x+y*y<=r*r,kopf=(a,y,r=3.4)=>(a-9)**2+(y+11)**2<=r*r,
 SB={'-14':[10,12],'-13':[10,14],'-12':[10,15],'-11':[10,15],'-10':[10,15],'-9':[12,15],'-8':[12,15],'-7':[13,14]},schnabel=(a,y)=>{const r=SB[y=Math.round(y)];return !!r&&a>=r[0]-.5&&a<r[1]+.5},
 schwanz=(a,y)=>{const u=(a+y)/1.414,v=(y-a)/1.414;return u>=11&&u<=16.2-(Math.abs(v)>2.4?1.2:0)&&Math.abs(v)<=1.5+(u-11)*.42};
const in_=(x,y)=>{const a=Math.abs(x);return scheibe(x,y)||kopf(a,y)||schnabel(a,y)||schwanz(a,y)};
AT3ARSENALBILD.neu('ns051',{
 satz:'Two birds of prey on the rim. They have seen how this usually ends.',
 umriss:in_,
 vorn(z,q){const f=z.farben,I='#8b979c',J='#c9d3d5',K='#525e64',X='#22282b',G='#d6a13c',L='#ffe49a',g='#8a5a1e',D='#3b2412',R='#d8323a';
  // Haut über Lindenholz, dunkel gegerbt; Eisenrand mit Klammern
  const A='#5d4433',B='#7a5b44',C='#432f23';
  for(let y=-12;y<=12;y++)for(let x=-12;x<=12;x++){if(!scheibe(x,y))continue;const r=Math.hypot(x,y),l=x+y;
   z.pix(x,y,r>10?(l<-6?J:l>7?K:I):r>9?X:l<-7?B:l>7?C:(x*5+y*3+90)%11===0?C:A)}
  for(const[x,y]of[[0,-11],[0,11],[-11,0],[11,0]])z.rect(x-1,y-1,3,3,K);for(const[x,y]of[[0,-11],[0,11],[-11,0],[11,0]])z.pix(x,y,J);
  for(const s of [-1,1]){const p=(a,y,c)=>z.pix(s*a,y,c);
   // Schwanz: drei Federn, unten gefächert
   for(let y=5;y<=17;y++)for(let a=4;a<=17;a++)if(schwanz(a,y)){const v=(y-a)/1.414;p(a,y,Math.abs(v)<.8?L:v<0?G:g)}
   // Leib des Vogels, liegt dem Rand nach: Hals, Flügel mit Federn
   for(let t=-1.0;t<=.62;t+=.02)for(let r=6.4+Math.abs(t+.1)*1.6;r<=9.2;r+=.4){const a=Math.round(Math.cos(t)*r),y=Math.round(Math.sin(t)*r);p(a,y,r>8.8?g:r<7.4+Math.abs(t+.1)*1.6?L:(Math.floor((t+2)*7)%2?G:'#b98230'))}
   // Kopf, Hakenschnabel, Auge aus Granat
   for(let y=-15;y<=-5;y++)for(let a=5;a<=16;a++){if(schnabel(a,y))p(a,y,y<=-12?L:y>=-9?g:G);else if(kopf(a,y))p(a,y,y<-12?L:y>-9?g:G)}
   p(12,-10,g);
   p(9,-12,D);p(10,-12,D);p(9,-11,R);p(10,-11,'#ff9a8c');p(8,-11,D);p(9,-10,D);p(10,-10,D)}
  // Eisenbuckel mit Flansch in der Farbe des Hauses, vergoldete Niete
  z.kreis(0,0,5,X);z.kreis(0,0,4,f.stoff);z.kreis(0,0,3,K);z.kreis(0,0,2,I);z.kreis(-1,-1,1,J);z.pix(-1,-1,'#f8fbfa');z.pix(2,2,X);
  for(const[x,y]of[[-3,-3],[3,-3],[-3,3],[3,3],[0,-4],[0,4]])z.pix(x,y,L)},
 hinten(z,q){const f=z.farben,W='#b08a58',V='#cfab78',X='#7d5b38',D='#3d2716',I='#7f8b90',J='#b8c3c6',g='#8a5a1e',G='#b98230';
  z.rect(-17,-17,35,35,g);
  for(let y=-12;y<=12;y++)for(let x=-12;x<=12;x++){if(!scheibe(x,y))continue;const r=Math.hypot(x,y),l=x+y;z.pix(x,y,r>10.6?(l<-6?J:I):(x+40)%6===2?D:(x+40)%6===3?V:l>9?X:W)}
  // Vögel von hinten: Blech mit Kante, umgeschlagene Niete halten sie am Rand
  for(const s of [-1,1]){for(let y=-15;y<=-6;y++)for(let a=6;a<=16;a++)if((kopf(a,y,2.6)||schnabel(a,y))&&!scheibe(a,y))z.pix(s*a,y,G);
   for(const[a,y]of[[8,-8],[5,-6],[8,7],[5,5]]){z.pix(s*a,y,'#e9c878');z.pix(s*a+1,y+1,D)}}
  for(const[x,a,b]of[[-6,3,7],[1,-9,-6],[6,5,8]])z.line(x,a,x,b,X);
  // Buckelloch, lange Griffleiste aus Eisen, in der Mitte mit Leder umwickelt
  z.kreis(0,0,4,D);z.kreis(0,0,3,'#20262a');z.rect(-1,-10,3,21,D);z.rect(-1,-10,2,21,I);z.line(-1,-10,-1,10,J);
  z.rect(-2,-3,5,7,D);z.rect(-2,-3,4,6,f.leder);for(const y of [-2,0,2])z.line(-2,y,1,y,'#3a261a');for(const y of [-9,-6,6,9])z.pix(0,y,D)}
});
})();
