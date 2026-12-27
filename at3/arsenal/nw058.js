// NW058 Ivory Eagle (Gladius 6+). Vorbild: Schwerter mit Adlerkopf am Griff, wie sie die Tetrarchen aus Porphyr in Venedig tragen (um 300 n. Chr.) und wie ein Bronzegriff des 4. Jh. erhalten ist (Met 468605). Erfunden sind der zweite Adler, Rücken an Rücken mit dem ersten, das Elfenbein und die Einlage aus rotem Porphyr in der Klinge.
// Regel 9: Der Knauf ist 21 breit, weil die beiden Adlerköpfe das Erkennungszeichen sind; jeder Kopf für sich misst nur 9 × 5.
AT3ARSENALBILD.neu('nw058',{
 satz:'Two eagles, one sword. Neither will look at what you did.',
 spitze:42,
 flaechen:[[12,-3,30,8]],
 male(z,q){const R='#17151b',H='#fbfefe',L='#c9d4da',M='#92a0aa',D='#566570',E='#fff8e2',e='#ecdcb6',I='#c5aa7b',i='#8a6c44',N='#ffeaa0',G='#e0a93d',B='#93621f',P='#8e2f4a',Q='#b9546c',S=new Map;
  const p=(x,y,c)=>S.set(x+','+y,[x,y,c]),rand=()=>{for(const[x,y]of S.values())for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<42&&!S.has((x+a)+','+(y+b)))z.pix(x+a,y+b,R);for(const[x,y,c]of S.values())z.pix(x,y,c);S.clear()};
  // Klinge: gerade, vorn etwas schmaler, Porphyr zwischen zwei Goldlinien, davor eine Kehlung
  for(let x=10;x<42;x++){const o=x<30?2:x<38?2-(x>34):x<40?1:0,u=x<27?3:x<34?2:x<38?1:0;for(let y=-o;y<=u;y++)p(x,y,o&&y===-o?H:u&&y===u?D:y===0&&x>22&&x<36?D:y===1&&x>22&&x<36?H:y<1?L:M)}
  for(let x=11;x<21;x++){p(x,-1,x%3?G:N);p(x,2,x%3?B:G);p(x,0,x%4?P:Q);p(x,1,x%4===2?Q:P)}p(21,0,N);p(21,1,G);p(22,0,G);rand();
  // Griff: Elfenbein, geriefelt, vorn und hinten ein Goldring
  for(let x=-8;x<6;x++){const g=x===-8||x===5,h=g?2:1;for(let y=-h;y<=h;y++)p(x,y,g?(y<0?N:y<1?G:B):(x+8)%3===0?(y<1?I:i):y<0?E:y?I:e)}rand();
  // zwei Adler: gemeinsamer Hals, Rücken an Rücken, Schnäbel zur Klinge
  for(const s of[-1,1]){const t=s<0?E:e,m=s<0?e:I,k=s<0?I:i,K=['  kmm','  kmtm','  kmtm','  kmtt','  kmtttm','  kmttttm','   mttttt','    mtttt','     mtt'];
   K.forEach((z0,r)=>[...z0].forEach((c,n)=>{if(c!==' ')p(-15+n,s*(r+1),c==='t'?t:c==='m'?m:k)}));
   for(const n of[2,4])p(-11,s*n,k);p(-12,s*3,k);p(-12,s*5,k);p(-9,s*7,'#1a1216');p(-10,s*7,G);p(-9,s*8,k);p(-8,s*8,m);
   for(const[x,y,c]of[[-7,8,G],[-6,8,N],[-7,7,G],[-6,7,G],[-5,7,G],[-7,6,B],[-5,6,G],[-5,5,B]])p(x,s*y,s<0?c:c===N?G:c)}
  for(let x=-13;x<-9;x++)p(x,0,x<-11?I:e);p(-9,0,e);rand();
  // Heft: schlanke Goldstange, Enden als Knospen
  for(let y=-6;y<7;y++){p(7,y,y<0?N:G);p(8,y,y<0?G:B);if(Math.abs(y)>4){p(9,y,y<0?N:G)}}p(9,0,G);p(7,0,P);p(8,0,P);p(7,-1,Q);rand()}
});
