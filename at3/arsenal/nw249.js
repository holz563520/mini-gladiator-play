// NW249 Flamberge (Zweihänder 2+). Vorbild: geflammter Bidenhänder der Landsknechte, 2. Hälfte 16. Jh.: Klinge in großen Wellen, davor die lederbezogene Fehlschärfe mit zwei spitzen Parierhaken, lange Parierstange mit eingerollten Enden, Griff in zwei Farben. Die Parierstange ist länger als der Richtwert, weil sie beim Bidenhänder das Kennzeichen ist, bleibt aber dünn.
AT3ARSENALBILD.neu('nw249',{
 satz:'Wavy, so the surgeon gets seasick too.',
 spitze:55,
 flaechen:[[20,-7,35,15]],
 male(z,q){const R='#1c1e22',G=new Map,p=(x,y,c)=>{x=Math.round(x);y=Math.round(y);G.set((x+60)*200+y+60,[x,y,c])},H='#f2f8f8',L='#c3ced2',M='#97a5ab',D='#64727a',T='#434f57';
  const rand=()=>{for(const [x,y] of G.values())for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<54&&!G.has((x+a+60)*200+y+e+60))z.pix(x+a,y+e,R);for(const [x,y,c] of G.values())z.pix(x,y,c);G.clear()};
  // Klinge: beide Schneiden laufen in derselben Welle, zur Spitze enger und flacher
  for(let x=19;x<55;x++){const f=Math.min(1,(55-x)/7),w=(x-19)/11*Math.PI*2,m=Math.round(Math.sin(w)*1.9*f),h=x>52?0:x>49?1:x>45?2:3;
   for(let y=-h;y<=h;y++)p(x,m+y,h===0||y===-h?H:y===h?(x%11<5?L:M):y===0&&x<44?T:y===1&&x<44?D:y<0?L:M)}
  // Parierhaken: spitz, nach vorn geneigt
  for(const s of[-1,1])[[18,3,3],[19,4,3],[20,5,2],[21,6,2],[22,7,1]].forEach(([x,y,n])=>{for(let k=0;k<n;k++)p(x+k,s*y,s<0?(k?L:H):k?M:D)});
  rand();
  // Fehlschärfe: schwarzes Leder mit Stahlnieten
  for(let x=9;x<19;x++)for(let y=-2;y<3;y++)p(x,y,y===-2?'#6a5648':y===2?'#2a201b':'#45362d');for(const x of[11,14,17]){p(x,0,H);p(x+1,1,'#1c1613')}rand();
  // Griff: gelbe und rote Stoffbahnen in Wickeln, Messingdraht dazwischen
  for(let x=-14;x<6;x++)for(let y=-1;y<2;y++){const k=((x-y+40)%8);p(x,y,k===0||k===4?'#6d4a1c':k<4?(y<0?'#d2574a':y?'#7e2420':'#ab3a32'):(y<0?'#f2d487':y?'#a67a30':'#d3a84c'))}
  for(let y=-2;y<3;y++){p(-4,y,y<0?'#f2d487':'#b98a3a');p(-3,y,'#7d5a22')}rand();
  // Knauf: birnenförmig, facettiert
  [1,2,2,2,1].forEach((h,i)=>{for(let y=-h;y<=h;y++)p(-19+i,y,y===-h?H:y<0?L:y<h?M:T)});p(-20,0,L);rand();
  // Parierstange mit eingerollten Enden, Seitenring als Oval um die Fehlschärfe
  for(let y=-8;y<9;y++)for(let x=6;x<8;x++)p(x,y,x===6?L:D);
  for(const s of[-1,1]){for(const [x,y] of[[5,9],[4,9],[3,8],[3,7],[4,6],[7,9],[8,10],[9,10],[10,9],[10,8]])p(x,s*y,s<0?L:M)}
  p(6,-8,H);p(6,-4,H);for(const [x,y] of[[5,-1],[5,0],[5,1]])p(x,y,L);rand();
  for(let i=0;i<24;i++){const a=i/24*Math.PI*2,x=Math.round(9.5+Math.cos(a)*3),y=Math.round(Math.sin(a)*4);if(x>8){z.pix(x+1,y,R)}}
  for(let i=0;i<24;i++){const a=i/24*Math.PI*2,x=Math.round(9.5+Math.cos(a)*3),y=Math.round(Math.sin(a)*4);if(x>8)z.pix(x,y,y<0?H:M)}}
});
