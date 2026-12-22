// NB014 Vanity Plate (verstärkter Gürtel 4+). Große ovale Spiegelplatte in Goldfassung, zwei kleine an den Hüften, darunter kurze Riemen. Wer genau hinsieht, erkennt im Spiegel einen Schädel.
AT3ARSENALBILD.neu('nb014',{
 satz:'See yourself as your enemies see you. Briefly.',
 deckt:true,
 guertel(z,q,back){const f=z.f,p=z.p,M='#dfeaf2',MD='#8fa6b8';
  const oval=(cx,cy,a,b,c)=>{for(let j=-b;j<=b;j++){const w=Math.round((a+.3)*Math.sqrt(Math.max(0,1-j*j/((b+.45)*(b+.45)))));z.r(cx-w,cy+j,2*w+1,1,typeof c==='function'?c(j):c)}};
  p.riemen(z,back?5:4,-26,8,f.led,f.bes,{ab:back?4:5,niet:f.met});
  p.band(z,-33,7,f.led);z.r(-10,-33,20,1,f.bes);z.r(-10,-27,20,1,f.besd);z.r(-10,-32,20,1,p.hell(f.bes,.3));
  if(back){for(let x=-6;x<=5;x+=4){z.r(x,-31,3,3,f.met);z.r(x,-31,3,1,f.kan);z.r(x,-29,3,1,f.metd)}}
  for(const x of [-10,10]){oval(x,-30,4,4,f.k);oval(x,-30,3,3,j=>j<0?f.besh:f.bes);oval(x,-30,2,2,j=>j<0?M:MD);z.r(x-1,-32,1,2,'#ffffff')}
  if(back)return;
  oval(0,-29,9,7,f.k);oval(0,-29,8,6,j=>j<-2?f.besh:j>3?f.besd:f.bes);oval(0,-29,7,5,p.tief(f.bes,.55));
  // Spiegel: heller Himmel, dunkler Boden, schräger Glanz
  oval(0,-29,6,4,j=>j<-1?'#f2f8fc':j<2?M:j<3?'#b3c5d3':MD);
  for(let j=0;j<5;j++)z.r(-5+Math.max(0,1-j)-(j>2?0:0),-31+j,1,1,'#ffffff');z.r(4,-31,1,3,'#ffffff');z.r(3,-32,1,1,'#ffffff');
  // der Betrachter
  const S='#7f95a6',T='#3f5262';z.r(-2,-32,4,1,S);z.r(-3,-31,6,3,S);z.r(-2,-28,4,2,S);z.r(-2,-30,1,2,T);z.r(1,-30,1,2,T);z.r(-1,-28,1,1,T);z.r(0,-28,1,1,T);z.r(-1,-26,1,1,T);z.r(1,-26,1,1,T);
  for(const [x,y] of [[-8,-29],[8,-29],[0,-35],[0,-23]])z.r(x,y,1,1,'#fff6d0')}
});
