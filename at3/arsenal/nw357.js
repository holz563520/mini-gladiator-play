// NW357 Margrave's Ivory (Armbrust 6). Vorbild: Armbrust des Grafen Ulrich V. von Württemberg, datiert 1460 (Metropolitan Museum 04.3.36): schlanker Schaft, mit geschnitztem Hirschhorn belegt (früher für Elfenbein gehalten), Wappen und Ranken, kräftiger Bogen aus Horn und Sehne unter Birkenrinde, lange Abzugsstange. Der Markgraf, das rote Wappen, die Goldlinien und der goldene Fußbügel sind erfunden.
AT3ARSENALBILD.neu('nw357',{
 satz:'The margrave swears it is ivory. The stag disagrees.',
 spitze:36,
 flaechen:[[10,-7,26,15]],
 male(z,q){const R='#1b130d',N='#fff9e6',I='#efe2bf',U='#cbb387',E='#8f7549',e='#5f4a2c',G='#e0a93a',H='#ffeb9c',g='#8d5b1a',P='#3c2a20',p='#6b4a34',O='#a3764c',S='#b02a2e',K='#d9c391',k='#92774a',B='#8fa0a8';
  const zug=(L,w,c)=>{for(let i=1;i<L.length;i++){const[a,b]=L[i-1],[f,h]=L[i],n=Math.ceil(Math.hypot(f-a,h-b)*2),o=w>>1;for(let t=0;t<=n;t++)z.rect(Math.round(a+(f-a)*t/n)-o,Math.round(b+(h-b)*t/n)-o,w,w,c)}};
  // Fußbügel vorn, vergoldet
  z.poly([[29,-5],[33,-6],[36,-4],[36,5],[33,7],[29,6]],R);z.poly([[30,-4],[33,-5],[35,-3],[35,4],[33,6],[30,5]],G);z.line(30,-4,33,-5,H);z.line(34,-3,34,3,H);z.line(31,5,34,4,g);z.loch(31,-2,2,5);z.rect(30,-3,1,7,R);z.rect(33,-3,1,7,R);z.line(31,-3,32,-3,R);z.line(31,3,32,3,R);
  // Bogen: dick, unter bemalter Birkenrinde, goldene Rauten, Enden aus Bein
  for(const s of[-1,1]){const L=[[25,0],[26,s*7],[25,s*12],[21,s*17],[16,s*21],[12,s*22]];zug(L,7,R);zug(L,5,P);for(let i=1;i<L.length;i++){z.line(L[i-1][0]+2,L[i-1][1],L[i][0]+2,L[i][1],O);z.line(L[i-1][0]+1,L[i-1][1],L[i][0]+1,L[i][1],p)}
   for(const[x,y]of[[26,7],[25,11],[22,15],[18,19]]){z.pix(x-1,s*y,G);z.pix(x+1,s*y,G);z.pix(x,s*y-1,G);z.pix(x,s*y+1,G);z.pix(x,s*y,S)}
   z.poly([[14,s*20],[14,s*24],[11,s*25],[8,s*27],[7,s*25],[9,s*21]],R);z.line(13,s*21,13,s*23,I);z.line(12,s*21,12,s*24,N);z.line(11,s*22,11,s*24,I);z.line(10,s*22,9,s*25,N);z.line(9,s*23,8,s*25,U)}
  // Lange Abzugsstange aus Stahl
  zug([[-3,4],[-6,8],[-12,9],[-18,8]],3,R);z.line(-3,4,-6,8,B);z.line(-6,8,-12,9,B);z.line(-12,9,-18,8,'#e4eef0');
  // Schaft: hinten eine Muschel, lang und schmal, in der Mitte ein flacher Bauch
  const o=x=>x<-16?-3:-2,u=x=>x<-16?4:x<-9?2:x<8?2+Math.sin((x+9)/17*Math.PI)*2.6:2;
  for(let x=-20;x<31;x++)for(let y=-4;y<7;y++){const i=(X,Y)=>X>=-19&&X<30&&Y>=o(X)&&Y<=u(X)&&!(X===-19&&(Y===-3||Y===4));
   if(i(x,y))z.pix(x,y,!i(x,y-1)?N:!i(x,y+1)?E:y>1?U:I);else if(i(x+1,y)||i(x-1,y)||i(x,y+1)||i(x,y-1))z.pix(x,y,R)}
  // Goldlinien der Länge nach und Felderteilung
  z.line(-8,-1,19,-1,G);z.line(-8,0,19,0,e);for(const x of[-15,-9,-3,8,14,19]){z.line(x,-2,x,x>-4&&x<9?3:2,G);z.pix(x,-2,H);z.pix(x,2,g)}
  for(let i=0;i<4;i++){z.line(-18,1,-16-0,-2+i*2,i%2?E:U)}z.pix(-18,1,G);z.pix(-18,0,H);
  // Ranken: helle Blätter auf dunklem Grund, im Bauch das Wappen
  for(const[a,b]of[[-14,-10],[9,13],[15,18]])for(let x=a;x<=b;x++){z.pix(x,1,(x-a)%3===1?N:e);z.pix(x,0,(x-a)%3===0?N:a<0?E:e)}
  for(const[x,y]of[[-2,2],[-1,3],[0,2],[5,3],[6,2],[7,2]])z.pix(x,y,E);z.rect(1,1,4,4,R);z.rect(1,1,3,3,S);z.pix(1,1,G);z.pix(3,1,G);z.pix(2,2,G);z.pix(2,4,S);
  // Nuss
  z.rect(-8,-3,6,6,R);z.rect(-7,-2,4,4,N);z.pix(-5,0,G);z.line(-7,1,-4,1,U);
  // Bindung aus Hanf, davor der Goldreif
  z.rect(20,-5,7,11,R);for(let y=-4;y<5;y++)for(let x=21;x<26;x++)z.pix(x,y,(x+y+20)%3===0?k:(x-y+20)%5===0?N:K);z.rect(27,-3,3,7,R);z.rect(28,-2,1,5,G);z.pix(28,-2,H)}
});
