// NB026 Vault Door (Metall 6++): runde Tresortür mit Drehrad, Riegelbolzen und Angel auf drei Stahlreifen, Hüftplatten mit Goldnieten.
AT3ARSENALBILD.neu('nb026',{
 satz:'What is inside has never been robbed.',
 deckt:true,
 guertel(z,q,back){const f=z.f,p=z.p,C='#9dabb9',H='#f2f8fc',D='#66727f',DD='#434c57',G='#e3b84e',GH='#fff0b0',GD='#94692a';
  p.huefte(z,-25,12,C,H,x=>{for(const y of [-22,-15])for(const a of [1,4]){z.r(x+a,y,1,1,G)}z.r(x,-14,6,1,G);z.r(x+1,-13,4,1,GD)});
  p.reifen(z,3,-34,4,C,H,1);for(const j of [0,1,2])for(const x of [-9-j,8+j])z.r(x,-32+j*4,1,1,G);
  if(back){for(const j of [0,1,2])for(let x=-6;x<8;x+=4)z.r(x,-32+j*4,1,1,D);return}
  // Angel links, Riegel rechts
  z.r(-14,-34,8,10,f.k);z.r(-13,-33,6,3,C);z.r(-13,-33,6,1,H);z.r(-13,-28,6,3,C);z.r(-13,-28,6,1,H);z.r(-12,-30,3,2,DD);z.r(-12,-30,1,2,D);
  for(const y of [-33,-29,-25]){z.r(6,y-1,8,4,f.k);z.r(7,y,6,2,G);z.r(7,y,6,1,GH);z.r(12,y,1,2,GD)}
  // Tür: dicker Rahmen, dunkle Fuge, blankes Blatt
  p.kreis(z,0,-29,8,f.k);p.kreis(z,0,-29,7,C,1);p.kreis(z,0,-29,6,DD);p.kreis(z,0,-29,5,'#c3cfd9',1);
  for(const [x,y] of [[0,-36],[0,-22],[-7,-29],[7,-29],[-5,-34],[5,-34],[-5,-24],[5,-24]])z.r(x,y,1,1,H);
  // Drehrad mit vier Griffen
  p.karte(z,-4,-33,['..hhhgg..','.hoogoog.','hooogooog','hooogooog','hggghgggd','gooogoood','gooogoood','.googood.','..ggddd..'],{h:GH,g:G,d:GD,o:D});
  z.r(-1,-30,3,3,GD);z.r(-1,-30,2,2,G);z.r(-1,-30,1,1,GH)}
});
