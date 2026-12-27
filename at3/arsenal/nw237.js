// NW237 Doge's Glaive (Hellebarde 6). Vorbild: Prunkglefen der Leibwachen in Venedig, frühes 18. Jh. (Worcester Art Museum 48785: Stahl und Messing, auf dem geraden Rücken ein durchbrochener Aufsatz mit zwei Löwen, unten am Blatt zwei Seepferde, Samtschaft); ältere Stücke tragen die Wappen venezianischer Familien.
// Frei erfunden: die mandelförmigen Fenster im Blatt, der blaue Samt, der Löwenkopf statt der beiden Löwen. Der Aufsatz ist höher als Regel 9, sonst wäre es eine gewöhnliche Glefe.
AT3ARSENALBILD.neu('nw237',{
 satz:'Venice sinks slowly. You will be quicker.',
 spitze:56,
 flaechen:[[28,-6,28,17]],
 male(z,q){const R='#17131a',M='#a5b4bd',L='#d6e0e3',H='#ffffff',D='#6c7a86',G='#dfa83c',C='#fff0b4',c='#f3c964',g='#9a651f',t='#5f3b14',S='#264a8c',s1='#5f8bd0',s2='#152a55',A='#c4313a';
  const P=new Map(),p=(x,y,c)=>P.set(x+','+y,[x,y,c]);
  // Schaft: blauer Samt mit Goldnaegeln in der Raute, Goldschuh
  for(let x=-20;x<25;x++)for(let y=-1;y<2;y++)p(x,y,y<0?s1:y?s2:S);
  for(let x=-16;x<20;x+=6){p(x,0,C);p(x+3,-1,c);p(x+3,1,G)}
  for(let x=-23;x<-19;x++){const h=x<-22?0:x<-20?1:2;for(let y=-h;y<=h;y++)p(x,y,y<0?C:y?g:G)}
  for(const x of[-9,8])for(let y=-2;y<3;y++)p(x,y,y<-1?C:y>1?g:G);
  // Tuelle: vergoldeter Balusterknauf
  for(let x=20;x<28;x++){const h=[2,3,2,2,2,3,3,2][x-20];for(let y=-h;y<=h;y++)p(x,y,y===-h?C:y<0?c:y<2?G:y===h?t:g)}
  // zwei Seepferde: Hals und Kopf nach hinten gebogen, der Schwanz rollt sich an der Klinge ein
  const SP=[[27,3],[27,4],[26,5],[25,6],[24,7],[23,8],[22,8],[21,7],[20,7],[24,9],[25,8],[26,7],[27,6],[28,5],[28,4],[29,6],[30,7],[23,7],[26,6],[25,7]];
  for(const s of[-1,1]){for(const[x,y]of SP)p(x,s*y,s<0?(y>6?C:c):(y>6?G:g));p(23,s*8,A);p(24,s*10,s<0?C:G);p(21,s*8,s<0?c:g)}
  // Klinge: Stahlrand, Goldgrund
  const o=x=>x<46?-3:-Math.round(3*Math.pow(Math.max(0,(54-x)/8.5),.8)),u=x=>x<33?Math.round(3+(x-28)*.7):x<42?Math.round(6.5+(x-33)/6):Math.round(8*Math.max(0,1-Math.pow((x-41)/13.4,1.9)));
  for(let x=28;x<55;x++)for(let y=o(x);y<=u(x);y++){const e=y===u(x)||y>u(x+1)&&x>42;p(x,y,e?H:y===u(x)-1?L:y===u(x)-2?M:y===o(x)?(x>45?H:L):x>49?L:y<1?G:g)}
  // Aufsatz auf dem Ruecken: zwei Voluten, dazwischen ein Loewenkopf, darueber ein Dorn
  const AU=['......#......','.....###.....','.....###.....','..##.###.##..','.#..#####..#.','.#.#######.#.','..##o###o##..','...###d###...','.#..#####..#.','##.#.###.#.##','.############'];
  AU.forEach((r,j)=>{for(let i=0;i<13;i++){const k=r[i];if(k!=='.')p(31+i,j-14,k==='o'?R:k==='d'?t:j<2?H:i<5?C:i<8?c:G)}});
  // Ranken auf dem Goldgrund
  for(let x=30;x<49;x++)if(x%2)p(x,-2,C);for(let x=31;x<46;x++)if(u(x)>5)p(x,u(x)-3,G);
  // drei mandelfoermige Fenster, durch die man hindurchsieht
  const FE=[[33,1],[39,1.4],[45,1]],loch=[];for(const[X,Y]of FE)for(let x=-3;x<4;x++)for(let y=-3;y<4;y++){const e=Math.abs(x)/2.9+Math.abs(y)/2.1;if(e<=1.05)loch.push([X+x,Math.round(Y)+y]);else if(e<1.7&&P.has((X+x)+','+(Math.round(Y)+y)))p(X+x,Math.round(Y)+y,'#3b2209')}
  for(const[x,y]of P.values()){z.rect(x-1,y,3,1,R);z.rect(x,y-1,1,3,R)}for(const[x,y,c]of P.values())z.pix(x,y,c);
  for(const[x,y]of loch)z.loch(x,y,1,1)}
});
