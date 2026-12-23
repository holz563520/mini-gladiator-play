// NW204 Leister (Dreizack 1). Vorbild: Fischspeer des hohen Nordens (Kakivak): in der Mitte ein gerader Eisendorn, außen zwei federnde Arme aus Knochen, die sich um den Fisch spreizen, an ihren Enden Eisenhaken nach innen; alles mit Rohhautriemen an einen Schaft aus Treibholz gebunden.
AT3ARSENALBILD.neu('nw204',{
 satz:'Opens for the salmon. Closes on the salmon. You are the salmon.',
 spitze:52,
 flaechen:[[28,-14,24,29]],
 male(z,q){const R='#211c1a',W='#857767',V='#b3a48d',X='#574c42',M='#87949a',H='#ecf3f3',D='#4c585f',B='#d8c9a2',E='#f6edcf',N='#a08c62',S='#7a6640',L='#a5713f',P='#d3a468',K='#643f22',F='#8c4a2a';
  // Schaft: graues Treibholz, leicht verzogen, hinten rund
  z.rect(-15,-1,1,3,R);z.rect(-14,-2,34,5,R);z.rect(-14,-1,34,3,W);z.line(-13,-1,18,-1,V);z.line(-13,1,18,1,X);z.line(9,0,14,0,X);z.pix(-11,0,X);z.pix(-10,0,X);z.pix(16,0,V);
  // Griff: zwei Riemenwicklungen
  z.rect(-8,-2,15,5,R);for(let x=-7;x<6;x++)for(let y=-1;y<2;y++)z.pix(x,y,(x+y+9)%3===0?K:y<0?P:L);
  // Knochenarme: unten dick, bauchig nach außen, vorn wieder herein
  const y=x=>3+9.4*Math.sin((x-15)/31*Math.PI*.74),d=x=>x<24?2:x<38?1.5:1;
  for(const s of [-1,1]){
   for(let x=15;x<=46;x++){const a=Math.round(y(x)-d(x))-1,b=Math.round(y(x)+d(x))+1;z.rect(x-(x===15?1:0),s>0?a:-b,x===46?2:1,b-a+1,R)}
   for(let x=15;x<=46;x++){const a=Math.round(y(x)-d(x)),b=Math.round(y(x)+d(x));for(let j=a;j<=b;j++)z.pix(x,s*j,(s<0?j===b:j===a)?E:(s<0?j===a:j===b)?N:B)}
   for(const x of [27,33,39])z.pix(x,s*Math.round(y(x)),S);
   // Eisenhaken: am Armende durchgesteckt, zeigt nach innen und zurück
   z.poly([[46,7*s],[47,8*s],[47,10*s],[44,10*s],[38,4*s],[38,3*s],[40,3*s]],R);z.line(45,8*s,40,4*s,M);z.line(45,9*s,42,6*s,D);z.pix(39,3*s,H);z.pix(40,4*s,H);z.pix(45,11*s,F)}
  // Eisendorn in der Mitte: vierkantig, schlank ausgeschmiedet
  z.poly([[22,-2],[42,-2],[50,-1],[52,0],[52,1],[50,2],[42,3],[22,3]],R);z.rect(23,-1,20,3,M);z.line(23,-1,42,-1,H);z.line(23,1,42,1,D);z.rect(43,0,5,1,M);z.line(43,-1,46,-1,H);z.line(43,1,46,1,D);z.line(44,0,50,0,H);z.pix(51,0,H);z.pix(30,0,F);z.pix(34,1,F);
  // Bindung aus Rohhaut über Schaft und Armansätze
  z.rect(15,-6,9,13,R);for(let x=16;x<23;x++)for(let j=-5;j<6;j++)z.pix(x,j,(x*2+j+12)%5===0?K:j<-2?P:j>2?K:L);z.rect(16,-5,7,1,P);
  z.line(20,6,18,9,R);z.line(21,6,19,9,P)}
});
