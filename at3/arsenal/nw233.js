// NW233 Glaive of the Guard (Hellebarde 4). Vorbild: Kusen der fürstlichen Leibwachen um 1577–1600 (Met 22899 für Rudolf II., Met 21955 für Bourbon del Monte): langes Messerblatt mit bauchiger Schneide, zu zwei Dritteln mit Bandwerk auf schwarzem Grund geätzt und vergoldet, zwei Dornen am Fuß, Samtschaft mit Nägeln. Statt des Fangdorns am Rücken sitzt hier eine Mondsichel (erfunden).
AT3ARSENALBILD.neu('nw233',{
 satz:'Etched by a master. Read by whoever is standing in front.',
 spitze:57,
 flaechen:[[29,-3,28,13],[29,-17,16,11]],
 male(z,q){const R='#17181d',M='#a3afb5',N='#c8d3d6',D='#5c6a72',H='#f7fcfb',K='#25232d',G='#d5a13c',C='#ffe59b',S='#8b5c1f',W='#22553f',V='#4a9070',X='#12342a',E='#7c8a92';
  // Schaft: grüner Samt in Rauten vernagelt, hinten ein vergoldeter Schuh
  z.rect(-19,-2,38,5,R);z.rect(-18,-1,36,3,W);z.line(-18,-1,17,-1,V);z.line(-18,1,17,1,X);for(let x=-15;x<9;x+=6){z.pix(x,-1,C);z.pix(x+3,1,G)}
  z.poly([[-23,0],[-20,-3],[-17,-3],[-17,4],[-20,4],[-23,1]],R);z.rect(-20,-2,3,5,G);z.line(-20,-2,-18,-2,C);z.line(-20,2,-18,2,S);z.rect(-22,0,2,1,G);
  // Schaftfedern aus Stahl mit Nieten
  z.line(10,0,19,0,E);z.pix(12,0,H);z.pix(16,0,H);
  // Mondsichel am Rücken: Hörner nach außen, auf einem kurzen Hals; f = in der Sichel
  const da=(x,y)=>(Math.hypot(x-37,y+9.2)<=6.7&&Math.hypot(x-37,y+12.4)>5.3)||(Math.abs(x-37)<1.6&&y>-5&&y<-1);
  for(let y=-18;y<0;y++)for(let x=28;x<47;x++)if(!da(x,y)&&(da(x+1,y)||da(x-1,y)||da(x,y+1)||da(x,y-1)))z.pix(x,y,R);
  for(let y=-17;y<0;y++)for(let x=29;x<46;x++)if(da(x,y)){const a=Math.hypot(x-37,y+12.4)<6.4&&y<-3,b=Math.hypot(x-37,y+9.2)>5.6;z.pix(x,y,Math.abs(x-37)<1.6&&y>-7?(x<37?C:x>37?S:G):a?H:b?(x<37?N:D):M)}
  // Tülle mit Wulst
  z.poly([[17,-3],[24,-3],[28,-2],[28,3],[24,4],[17,4]],R);z.rect(18,-2,6,5,E);z.rect(24,-1,4,3,E);z.line(18,-2,23,-2,H);z.line(18,2,23,2,D);z.line(18,0,27,0,N);z.rect(18,-2,2,5,G);z.line(18,-2,19,-2,C);z.line(18,2,19,2,S);z.rect(24,-3,2,7,G);z.line(24,-3,25,-3,C);z.line(24,3,25,3,S);
  // zwei gedrehte Dornen am Fuß
  for(const v of[-1,1]){z.poly([[26,2],[30,2],[29,5],[25,8],[24,8],[25,5]].map(([x,y])=>[x,v<0?1-y:y]),R);z.line(28,v*3,26,v*6,v<0?C:G);z.line(27,v*3,26,v*5,S);z.pix(25,v*7,H)}
  // Blatt, Spalte für Spalte: Rücken gerade, vorn auch geschliffen; Schneide mit vollem Bauch
  const U=[3,3,4,4,5,5,6,6,7,7,7,8,8,8,9,9,9,9,9,8,8,7,7,6,5,4,3,1,0],o=x=>x<49?-3:x<53?-2:x<56?-1:0;
  U.forEach((u,i)=>{const x=28+i;z.rect(x,o(x),1,u-o(x)+1,R)});
  U.forEach((u,i)=>{const x=28+i,t=o(x)+1;if(x>54){z.pix(x,0,H);return}
   for(let y=t;y<u;y++){const a=x>29&&x<47-(y%2?1:0)&&y>t&&y<u-2;z.pix(x,y,y===u-1?H:y===u-2&&u>3?N:y===t?(x>45?H:N):a?K:M)}});
  // Bandwerk: ein Goldband schlingt sich um eine Mittelleiste, dazwischen Punkte
  for(let x=31;x<46;x++){const u=U[x-28],h=(u-3)/2,k=Math.sin((x-31)*.85),y=Math.round(1+(h-1.6)*.55+k*Math.min(2,h*.65)),w=Math.round(1+(h-1.6)*.55-k*Math.min(2,h*.65));z.pix(x,w,S);z.pix(x,y,k>0?G:C)}
  for(const[x,y]of[[33,1],[37,2],[40,2],[44,2]])z.pix(x,y,C);
  // Grat zur Spitze
  z.line(48,0,54,0,D);z.line(48,1,52,1,N);
  // eine Scharte, auch Paradestücke fallen mal um
  z.pix(50,6,R)}
});
