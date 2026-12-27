// NW057 Centurion's Pension (Gladius 6). Vorbild: römischer Gladius der Form Mainz, 1. Jh.: Klinge in der Mitte eingezogen, lange Spitze, geriefter Griff mit Kugelknauf und dickem Heft. Belegt sind geriefte Griffe aus Knochen (Museum Wales) und verzierte Metallscheiden (Mainz, British Museum 1866,0806.1: Bronze, verzinnt und vergoldet). Elfenbein und Silber folgen dem Katalog. Erfunden ist, dass das Mundblech der Scheide samt zwei Ringen auf der Klinge sitzen bleibt, und der Lorbeer darauf.
AT3ARSENALBILD.neu('nw057',{
 satz:'Twenty-five years of service. They let him keep the wrapping.',
 spitze:42,
 flaechen:[[18,-4,24,10]],
 male(z,q){const R='#17161a',H='#fbfefe',L='#c8d3d8',M='#93a1a9',D='#596872',E='#fff6dc',e='#ead9b0',I='#c4a878',i='#86683f',W='#ffffff',Z='#d9e2ea',s='#a3b1c0',d='#66758a',G='#e0aa44',N='#ffeaa4',B='#92621f',S=new Map;
  const p=(x,y,c)=>S.set(x+','+y,[x,y,c]),rand=()=>{for(const[x,y]of S.values())for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<42&&!S.has((x+a)+','+(y+b)))z.pix(x+a,y+b,R);for(const[x,y,c]of S.values())z.pix(x,y,c);S.clear()};
  // Klinge: hinten breit, eingezogen, vor der Spitze wieder breiter, lange Spitze
  for(let x=10;x<42;x++){const o=x<18?3:x<26?2:x<33?3:x<36?2:x<39?1:0,u=x<17?3:x<25?2:x<32?3:x<35?2:x<38?1:0;for(let y=-o;y<=u;y++)p(x,y,o&&y===-o?H:u&&y===u?D:y===0?(x<39?H:L):y<0?L:M)}
  for(let x=21;x<34;x++)p(x,1,D);rand();
  // Mundblech der Scheide: Silber mit goldenem Lorbeer, zwei schmale Bänder, vorn geschweift
  for(let x=11;x<19;x++){const h=x>17?2:4;for(let y=-h;y<=h;y++)p(x,y,x===11||x===16?(y<0?W:y<3?Z:s):y===-h?W:y===h?d:y<1?Z:s)}
  for(const[x,y,c]of[[13,0,G],[14,0,N],[12,-1,G],[13,-2,N],[14,-2,G],[15,-1,G],[12,1,B],[13,2,G],[14,2,B],[15,1,B],[18,0,N],[17,0,G]])p(x,y,c);
  // zwei Ringe zum Anhängen, oben und unten
  for(const k of[-1,1])for(const[x,y]of[[12,5],[12,6],[13,7],[14,7],[15,6],[15,5]])p(x,k*y,x<13?(k<0?W:Z):k<0?Z:s);rand();
  // Griff: Elfenbein, vier Mulden
  for(let x=-8;x<6;x++){const w=((x+8)%4),h=w===0?2:1;for(let y=-h;y<=h;y++)p(x,y,w===0?(y<0?E:y<2?e:I):w===3?(y<0?e:y?i:I):y<0?E:y?I:e)}rand();
  // Knauf: Elfenbeinkugel, silberner Knopf dahinter
  for(let y=-4;y<5;y++)for(let x=-4;x<5;x++){const v=x*x+y*y;if(v<14)p(x-12,y,v>8&&x+y>0?i:x+y<-2?E:x+y<2?e:I)}p(-13,-2,W);p(-11,1,I);p(-17,0,Z);p(-17,-1,W);p(-17,1,s);rand();
  // Heft: halbrundes Elfenbein, davor eine Silberplatte
  for(let x=6;x<9;x++){const h=x<7?3:4;for(let y=-h;y<=h;y++)p(x,y,y<-2?E:y<2?(x<7?E:e):y<4?I:i)}for(let y=-4;y<5;y++)p(9,y,y<-1?W:y<2?Z:s);p(7,0,G);p(7,-1,N);p(7,1,B);rand()}
});
