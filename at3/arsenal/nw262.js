// NW262 Bent Fence Post (Wurfspieß 0+). Vorbild: Zaunlatten aus gespaltenem Kastanienholz: flach, vom Wetter grau, krumm verzogen; das untere Ende faul und voller Erde. Vorn mit dem Beil angespitzt, das Holz ist dort noch hell; ein abgebrochenes Stück der Querlatte hängt noch an seinen zwei Nägeln, für die Hand ist die Latte schmaler geschnitzt.
AT3ARSENALBILD.neu('nw262',{
 satz:'Good fences make good neighbours. This one made fewer.',
 spitze:46,
 flaechen:[[29,-4,17,9]],
 male(z,q){const R='#211b17',W='#9b9182',V='#c4bba9',S='#6f665b',D='#4a423a',N='#e4bf83',G='#f8e3b4',n='#b1834a',E='#4b3524',e='#33241a',M='#6f8240',O='#a4552c',o='#d9814a',T='#a33d2f',t='#cf6650',K='#e8e2d2';
  // Latte: gebogen verzogen; je Stelle obere und untere Kante. In der Hand (x um 0) schmal, die Spitze endet auf der Achse
  const L=[];for(let x=-21;x<46;x++){const u=(x-23)/23,c=x<0?-x*.32:-3.7*(1-u*u),h=x<34?(x>-7&&x<6?1:2):Math.max(0,2-(x-33)/5);L.push([x,Math.round(c-h),Math.round(c+h)])}
  const an=x=>L[x+21];
  for(const[x,a,b]of L)z.rect(x,a-1,1,b-a+3,R);
  for(const[x,a,b]of L)for(let y=a;y<=b;y++){const s=y===a?0:y===b?2:1,f=x+(y-a)*2;
   z.pix(x,y,x<-16+(y*3&1)?(s?e:E):x<-12?[S,E,D][s]:f>=33?[G,N,n][s]:[V,W,S][s])}
  // Maserung läuft mit der Biegung, zwei Trockenrisse, Reste von Kalkfarbe, Moos am faulen Ende
  for(const[x,l,d]of[[8,6,2],[17,5,3],[25,5,2],[-11,3,2]])for(let i=0;i<l;i++){const k=an(x+i);z.pix(x+i,k[1]+d,D)}
  for(const x of[9,10,11,24,25,30])z.pix(x,an(x)[1]+1,K);for(const x of[-15,-14,-12])z.pix(x,an(x)[1],M);z.pix(-18,an(-18)[2]+1,E);
  // Beilhiebe an der Spitze: zwei Facetten
  z.line(36,an(36)[2],38,an(38)[1],n);z.line(40,an(40)[2],41,an(41)[1],n);z.line(42,0,45,0,G);
  // Griff: Lappen vom Hemd des Vorbesitzers
  for(let x=-6;x<5;x++){const k=an(x);for(let y=k[1];y<=k[2];y++)z.pix(x,y,(x+y+30)%3?(y===k[1]?t:T):'#6d251d')}z.line(-7,4,-9,8,R);z.line(-6,4,-8,8,T);z.pix(-9,8,t);
  // Rest der Querlatte: liegt über der Latte, unten in langen Splittern abgebrochen
  z.poly([[17,-8],[22,-8],[21,5],[20,9],[19,6],[17,10],[16,5]],R);z.poly([[18,-7],[21,-7],[20,5],[18,6],[17,5]],W);z.line(18,-7,17,5,V);z.line(20,-6,20,4,S);z.line(17,6,17,8,N);z.line(20,5,20,7,N);z.pix(18,6,n);z.line(19,-1,19,3,D);
  // zwei Nägel, rostig, mit Rostfahnen im Holz
  for(const[x,y]of[[18,-5],[19,-2]]){z.rect(x,y,2,2,O);z.pix(x,y,o);z.pix(x+1,y+2,O)}}
});
