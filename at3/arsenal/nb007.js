// NB007 Raven Apron (Leder 6+). Vorbild: Federschurze und Rabenzeichen nordischer Krieger. Zwei Lagen schwarzer Federn mit blauem Schimmer, als Schnalle ein silberner Rabenkopf mit langem Schnabel.
AT3ARSENALBILD.neu('nb007',{
 satz:'The ravens expect it back one day.',
 deckt:true,
 guertel(z,q,back){const f=z.f,A='#1b2030',B='#2b3650',C='#476396',D='#86a9dc',S='#c9d2d8',SH='#f4f8fa',SD='#7d8890';
  // Eine Feder: Kiel hell, Fahne läuft spitz zu
  const feder=(x,y,l,hell)=>{z.r(x-1,y,5,l-1,f.k);z.r(x,y+l-1,3,2,f.k);z.r(x,y,3,l-2,hell?B:A);z.r(x+1,y+l-2,1,2,hell?B:A);z.r(x,y+l-2,2,1,hell?B:A);z.r(x+1,y,1,l-1,hell?C:B);z.r(x,y+l-5,1,3,hell?C:B);z.r(x+1,y+l-3,1,2,hell?D:C)};
  // hinten die langen, davor die kurzen, zur Mitte hin länger, in drei Bahnen
  const U=[[-13,10],[-9,12],[-5,14],[-1,15],[3,14],[7,12],[10,10]],V=[[-11,6],[-7,7],[-3,8],[1,8],[5,7],[9,6]];
  const nr=x=>x<-4?0:x<4?1:2;
  U.forEach(([x,l])=>{z.teil('behang',nr(x),-26);feder(x,-28,l+1,0)});V.forEach(([x,l])=>{z.teil('behang',nr(x),-26);feder(x,-28,l+1,1)});
  // Gurt mit Silberkanten, geprägte Schwingen
  z.teil('band');z.r(-11,-35,22,10,f.k);z.r(-10,-34,20,8,'#17151d');z.r(-10,-34,20,1,S);z.r(-10,-33,20,1,SD);z.r(-10,-27,20,1,S);z.r(-10,-26,20,1,SD);
  for(let x=-8;x<9;x+=5){z.r(x-2,-31,1,1,SD);z.r(x-1,-30,1,1,S);z.r(x,-29,1,1,S);z.r(x+1,-30,1,1,S);z.r(x+2,-31,1,1,SD)}
  if(back)return;
  // Rabenschädel: breite Stirn, dunkle Augenhöhlen mit roter Glut, langer Schnabel über den Rand
  const W=[[-3,6],[-4,8],[-5,10],[-5,10],[-4,8],[-3,6],[-2,4],[-2,4],[-2,4],[-1,3],[-1,2],[-1,2],[0,1]];
  W.forEach(([x,b],i)=>z.r(x-1,-37+i,b+2,3,f.k));
  W.forEach(([x,b],i)=>{const y=-36+i;z.r(x,y,b,1,i>5?SH:S);z.r(x,y,i<5?2:1,1,i>5?S:SH);if(b>1)z.r(x+b-1,y,1,1,SD)});z.r(-1,-36,2,6,SH);
  z.r(-4,-34,3,2,'#0d0b12');z.r(1,-34,3,2,'#0d0b12');z.r(-5,-35,4,1,SD);z.r(1,-35,4,1,SD);z.r(-3,-33,1,1,'#ff5a3c');z.r(2,-33,1,1,'#ff5a3c');z.r(-1,-30,1,1,f.k);z.r(0,-29,1,4,SD)}
});
