// NW216 Moonfork (Dreizack 5+). Vorbilder: der Halbmond des chinesischen Mondspatens (yue ya chan) und die Corsesca, Italien um 1520 (Cleveland 1916.1535), hier frei verbunden: statt der Seitenzinken ein großer, innen und außen geschliffener Halbmond aus gebläutem Stahl mit Silberkanten, durch seine Mitte stößt eine schlanke zweischneidige Klinge; Mondstein am Hals, Schaft aus nachtblauem Lack mit Sternen aus Silberstiften.
AT3ARSENALBILD.neu('nw216',{
 satz:'Full moon, half moon, no pulse.',
 spitze:52,
 flaechen:[[24,-14,28,29]],
 male(z,q){const R='#12151f',W='#24375e',V='#3f5d92',X='#182440',N='#e9f1f7',S='#aab8c6',T='#5f6d7e',M='#39527c',L='#6485b3',D='#22334f',H='#f6fcff',K='#8697a8',G='#d6a94c',C='#fbe6a4',g='#8a6426',O='#cfe6f5';
  // Schaft: Lack, Silberstifte wie Sterne
  z.rect(-20,-2,43,5,R);z.rect(-19,-1,41,3,W);z.line(-19,-1,21,-1,V);z.line(-19,1,21,1,X);for(const [x,y] of [[-15,0],[-12,-1],[-10,1],[10,0],[13,1],[15,-1],[17,0]])z.pix(x,y,N);
  // Griff mit Silberdraht zwischen zwei Goldringen, hinten eine Silberkappe
  z.rect(-7,-2,14,5,R);z.rect(-7,-1,14,3,'#4a5568');for(let x=-6;x<6;x+=2)z.line(x,1,x+1,-1,S);for(const x of [-8,7]){z.rect(x-1,-3,3,7,R);z.line(x,-2,x,2,G);z.pix(x,-2,C);z.pix(x,2,g)}
  z.poly([[-23,-1],[-21,-3],[-18,-3],[-18,4],[-21,4],[-23,2]],R);z.rect(-21,-2,2,5,S);z.line(-21,-2,-20,-2,H);z.line(-21,2,-20,2,T);z.rect(-22,-1,1,3,K);
  // Halbmond: äußerer Kreis minus innerer Kreis, Rand aus den Nachbarn
  const da=(x,y)=>(x-37)**2+y*y<=156&&(x-41.5)**2+y*y>=121&&x<=45,P=[];for(let x=23;x<47;x++)for(let y=-13;y<14;y++)if(da(x,y))P.push([x,y]);
  for(const [x,y] of P)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(!da(x+a,y+b))z.pix(x+a,y+b,R);
  for(const [x,y] of P){const aus=(x-37)**2+y*y>128,inn=(x-41.5)**2+y*y<146;z.pix(x,y,aus?(y<3?H:S):inn?(y>-3?N:S):y<-2?L:y>5?D:M)}
  // geätzte Mondphasen auf dem Blatt
  for(const s of [-1,1]){z.pix(28,s*6,G);z.pix(28,s*7,C);z.pix(31,s*9,G)}
  // Mittelklinge: schlankes Blatt mit Grat, wächst aus dem Halbmond
  const u=[2,2,2,3,3,4,4,3,3,3,3,3,2,2,2,2,2,1,1,1,0];
  u.forEach((h,i)=>z.rect(31+i,-h,1,2*h+1,R));
  u.forEach((h,i)=>{const x=31+i,k=h-1;for(let y=-k;y<=k;y++)z.pix(x,y,y===-k?H:y===k?S:y<0?'#a9b8c4':T)});z.line(32,0,51,0,H);z.line(34,1,43,1,T);
  // Hals: Silbertülle mit Goldringen, Mondstein in der Mitte des Halbmonds
  z.poly([[19,-3],[24,-3],[26,-4],[31,-4],[33,-2],[33,3],[31,5],[26,5],[24,4],[19,4]],R);z.rect(20,-2,5,5,S);z.line(20,-2,24,-2,H);z.line(20,2,24,2,T);z.line(20,-2,20,2,G);z.line(24,-2,24,2,G);z.pix(20,-2,C);z.pix(24,-2,C);
  z.poly([[26,-3],[31,-3],[32,-2],[32,2],[31,4],[26,4]],G);z.line(26,-3,30,-3,C);z.line(26,3,30,3,g);z.rect(27,-2,4,5,g);z.rect(27,-1,4,3,O);z.rect(28,-2,2,5,O);z.pix(28,-1,H);z.pix(29,1,'#8fb4d6');z.pix(30,1,'#8fb4d6');z.pix(29,2,'#8fb4d6')}
});
