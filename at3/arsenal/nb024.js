// NB024 Midnight Hoops (Metall 5+): vier Reifen aus geschwärztem Stahl mit rohen Kanten; ein Bruch vorn ist mit Gold gelötet.
AT3ARSENALBILD.neu('nb024',{
 satz:'Forged in the dark. The smith apologised.',
 deckt:true,
 guertel(z,q,back){const f=z.f,p=z.p,C='#363a46',H='#8a94a8',M='#535a6a',D='#20222a',G=['#ffe9a0','#e3b84e','#a9782c'];
  const roh=[0,1,0,0,1,1,0,1,0,0,0,1,0,1,1,0,0,1,0,1,0,0,1,0,0,1];
  [-12,6].forEach((x0,i)=>{z.teil('platte',i,-23);p.karte(z,x0,-23,['CCCCCD','HCMCCD','HCMCDD','HCMCCD','HCMDCD','HCMCCD','HCCCDD','GGGgGg','.HCHD.','..H.C.'],{C,H,M,D,G:G[1],g:G[2]},f.k)});
  z.teil('band');
  for(let i=3;i>=0;i--){const w=10+Math.min(i,2),y=-36+i*4;z.r(-w-1,y-(i?0:1),2*w+2,6,f.k);for(let x=-w;x<w;x++){const r=roh[(x+w+i*5)%26];z.r(x,y,1,4+r,C);z.r(x,y+3+r,1,1,D);const l=(x+w+i*7)%9;if(l)z.r(x,y+(l===8?1:0),1,1,x<-3?H:'#6b7488')}
   z.r(-w+2,y+2,5,1,M);z.r(w-7,y+1,5,1,D)}
  for(let i=0;i<4;i++)for(const x of [-8-i,7+i]){z.r(x,-34+i*4,1,1,G[1])}
  if(back){for(let i=0;i<4;i++)z.r(-4,-35+i*4,1,2,D);return}
  // Goldnaht: läuft im Zickzack durch alle vier Reifen, mit Ästen
  const N=[0,0,1,2,1,1,0,-1,-1,0,1,1,2,1,0,0];N.forEach((x,j)=>{z.r(x-2,-36+j,5,1,D)});N.forEach((x,j)=>{z.r(x-1,-36+j,2,1,G[1]);z.r(x-1,-36+j,1,1,G[0]);z.r(x+1,-36+j,1,1,G[2])});
  for(const [x,y] of [[3,-32],[4,-33],[5,-33],[6,-34],[-3,-28],[-4,-27],[-5,-27],[-6,-26],[3,-24],[4,-24],[5,-23],[6,-23],[7,-22]])z.r(x,y-1,1,1,G[1])}
});
