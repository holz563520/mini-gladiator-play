// NS030 Longship Lid (Kleiner Rundschild 3). Vorbild: die 64 Rundschilde am Schiff von Gokstad, um 900: stumpf gestoßene, nach außen dünnere Bretter, gelb oder schwarz bemalt, eiserner Buckel über dem Handloch, Rand mit Rohhaut vernäht, an der Bordwand aufgehängt. Klein nach dem Katalog; gelb und schwarz sind hier auf einem Schild. Die Seilschlaufe von der Reling hängt noch dran, eine Axt hat oben rechts ein Stück herausgebissen, unten links fehlen Brettenden.
AT3ARSENALBILD.neu('ns030',{
 satz:'One of thirty-two. The other thirty-one also sank.',
 umriss:(x,y)=>{const r=x*x+y*y,s=Math.hypot(x+2,y+11);
  if(y<-8&&s<=4.3&&s>=1.2)return true;
  if(r>108)return false;
  if(x>2&&y<0&&Math.abs(x+y+1)<(x-3)*.42)return false;
  return !(x<-4&&y>(x<-7?4:6))},
 vorn(z,q){const f=z.farben,G='#d9a531',g='#f0c65a',h='#a87820',S='#453f42',s='#625a5c',t='#2a2629',R='#b89468',r='#dcbd8c',d='#7a5a38',H='#9b6f42',I='#7f8b90',i='#b9c4c6',w='#eef4f2',k='#4a555b';
  z.rect(-13,-19,27,33,d);
  // Bretter mit vier geschwungenen Feldern, Licht oben links
  for(let y=-12;y<=12;y++)for(let x=-12;x<=12;x++){const e=Math.hypot(x,y),a=Math.atan2(y,x)+e*.07,gelb=Math.floor(a/(Math.PI/2)+8)%2===0,l=-x-y,n=((x*5+y*11)%13+13)%13,fuge=x===-8||x===-4||x===4||x===8;
   z.pix(x,y,gelb?(fuge?h:n===0?H:l>7||n===5?g:l<-9?'#bd8b26':G):(fuge?t:n===3?'#6a5a48':l>6||n===7?s:S))}
  // Rohhautrand, vernäht
  for(let y=-12;y<=12;y++)for(let x=-12;x<=12;x++){const e=Math.hypot(x,y);if(e>8.1)z.pix(x,y,(x-y+24)%6===0?'#94714a':-x-y>4?r:R)}
  // Axtbiss: helles, frisches Holz; abgebrochene Brettenden
  for(const [x,y] of [[3,-4],[4,-5],[4,-3],[5,-3],[5,-7],[6,-4],[6,-8],[7,-4]])z.pix(x,y,'#e8c795');
  z.rect(-9,3,2,1,'#e8c795');z.rect(-7,5,3,1,'#e8c795');
  // drei Klammern in der Farbe des Hauses
  z.rect(8,2,2,3,f.stoff);z.rect(1,8,3,2,f.stoff);z.rect(-9,-3,2,3,f.stoff);
  // Buckel: Flansch mit Nieten, Kuppel
  z.kreis(0,0,3.4,k);z.kreis(0,0,2.6,I);z.rect(-2,-2,3,3,i);z.pix(-1,-2,w);z.pix(-2,-1,w);z.pix(-1,-1,w);z.rect(1,2,2,1,'#5c686e');z.pix(2,1,'#5c686e');
  for(const [x,y] of [[-3,-3],[3,-3],[-3,3],[3,3]])z.pix(x,y,i);
  // Seilschlaufe
  for(let y=-16;y<-8;y++)for(let x=-7;x<=3;x++){const e=Math.hypot(x+2,y+11);if(e<=4.6)z.pix(x,y,(x-y+40)%3===0?'#8a6a3e':x<-2?'#e6cf9a':'#c7a86c')}},
 hinten(z,q){const f=z.farben,W='#8f6a45',H='#ab835a',D='#6b4c31',T='#432e1f';
  z.rect(-13,-19,27,33,D);
  for(let y=-12;y<=12;y++)for(let x=-12;x<=12;x++){const n=((x*7+y*3)%17+17)%17,e=Math.hypot(x,y);z.pix(x,y,e>8.2?((x+y+24)%4===0?'#5e4429':'#a5835b'):x===-8||x===-4||x===4||x===8?T:n===0?D:n===6||x===-7||x===-3||x===5?H:W)}
  // Handloch unter dem Buckel, Griffleiste quer über alle Bretter
  z.kreis(0,0,4,T);z.kreis(0,0,3,'#39444a');z.rect(-2,-3,4,1,'#6b777c');
  z.rect(-9,-1,19,3,f.leder);z.rect(-9,-1,19,1,'#b88c5c');z.rect(-9,1,19,1,'#4a3322');for(const x of [-8,-5,5,8])z.pix(x,0,'#c3ccce');
  for(let y=-16;y<-8;y++)for(let x=-3;x<=7;x++){const e=Math.hypot(x-2,y+11);if(e<=4.6)z.pix(x,y,(x-y+40)%3===0?'#7c5e37':'#b39460')}}
});
