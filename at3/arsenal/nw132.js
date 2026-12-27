// NW132 Shark's Smile (Keule 3+). Vorbild: Haifischzahnschwerter aus Kiribati (Gilbertinseln), 19. Jh.: Stab aus Kokospalmenholz, an beiden Kanten Reihen durchbohrter Haifischzähne, mit dünnen Holzleisten und Schnur aus Kokosfasern festgebunden, am Griff ein Büschel Fasern. Hier biegt sich das Holz wie ein Grinsen, die große Zahnreihe sitzt auf der Außenseite.
AT3ARSENALBILD.neu('nw132',{
 satz:'Grins at everyone. Keeps a little of each.',
 spitze:29,
 flaechen:[[8,-8,21,21]],
 male(z,q){const R='#20140d',W='#6b3d22',V='#99603a',H='#c98d58',X='#46260f',S='#d8bd82',s='#9c7c47',Z='#f4efdf',z1='#c9c2aa',z2='#8f8a78',B='#fffdf6';
  // Bogen des Holzes: Mitte sinkt ab, beide Mundwinkel oben
  const m=x=>x<8?0:Math.round(4*Math.sin(Math.PI*Math.min(1,(x-8)/20)));
  // Zähne: breite Dreiecke, hinten steil, vorn schräg, wie beim Tigerhai; erst der Rand, dann das Weiß
  const zahn=(x,y,o,n)=>{for(let i=-1;i<=n;i++)z.rect(x-1,y+o*i,Math.max(2,n-i+2),1,R);z.pix(x-1,y+o*n,R);
   for(let i=0;i<n;i++)for(let j=0;j<n-i;j++)z.pix(x-(i>n-3?1:0)+j,y+o*i,i===0?z2:j===n-i-1&&j?z1:j===0?B:Z)};
  for(const [x,n] of [[8,5],[13,6],[18,6],[22,5]])zahn(x,m(x+2)+2,1,n);
  for(const [x,n] of [[9,5],[14,5],[19,5],[23,4]])zahn(x,m(x+2)-2,-1,n);
  // Griff: runder Stab, mit Kokosschnur umwickelt, Büschel am Ende
  for(const [x,y] of [[-17,4],[-18,2],[-16,6],[-14,5]]){z.line(-13,1,x,y,R);z.line(-13,2,x+1,y+1,R)}z.line(-13,1,-17,3,s);z.line(-13,2,-15,5,S);z.line(-13,1,-16,2,S);
  z.rect(-14,-2,23,5,R);z.rect(-13,-1,22,3,W);z.line(-13,-1,8,-1,V);z.line(-13,1,8,1,X);
  z.rect(-9,-2,14,5,R);z.rect(-8,-1,12,3,s);for(let x=-8;x<4;x+=2){z.pix(x,-1,S);z.pix(x+1,0,S);z.pix(x,1,S)}z.rect(-14,-3,3,7,R);z.rect(-13,-2,1,5,V);
  // Stab, folgt dem Bogen
  for(let x=8;x<29;x++){const c=m(x),h=x>24?1:2;z.rect(x,c-h-1,1,2*h+3,R)}
  for(let x=8;x<28;x++){const c=m(x),h=x>24?1:2;z.rect(x,c-h,1,2*h+1,W);z.pix(x,c-h,H);z.pix(x,c-h+1,V);z.pix(x,c+h,X)}
  // Leisten und Schnur, die jeden Zahn halten: Kreuzstiche
  for(let x=9;x<27;x+=2){const c=m(x);z.pix(x,c-2,S);z.pix(x,c+2,S);z.pix(x+1,m(x+1)+1,s);if(x%4===1){z.pix(x,c,S);z.pix(x+1,m(x+1)-1,S);z.pix(x-1,m(x-1)+1,S)}}
  z.pix(28,0,H);z.pix(28,1,V)}
});
