// NW192 Spetum (Speer 3+). Vorbild: italienische Korseke in der Form „Fledermaus“, Venedig um 1500 bis 1530 (Cleveland 1916.1802 und Verwandte): langes Mittelblatt mit Grat, am Fuß zwei Flügel, die nach hinten zum Schaft zurückgebogen sind, Hinterkante in Zacken wie eine Fledermaushaut; Schaft mit Samt und Messingnägeln, unter dem Eisen eine Fransenkrause.
AT3ARSENALBILD.neu('nw192',{
 satz:'Goes in politely. Comes out with company.',
 spitze:49,
 flaechen:[[15,-17,34,35]],
 male(z,q){const R='#191a20',G=new Map,p=(x,y,c)=>{x=Math.round(x);y=Math.round(y);G.set((x+60)*200+y+60,[x,y,c])},H='#f4fafb',L='#c6d3d9',M='#93a4ae',D='#5d6e7a',T='#3d4a55',U='#ffe9a8',B='#dba93f',b='#96681f';
  const rand=()=>{for(const [x,y] of G.values())for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<48&&!G.has((x+a+60)*200+y+e+60))z.pix(x+a,y+e,R);for(const [x,y,c] of G.values())z.pix(x,y,c);G.clear()};
  // Schaft: Eisenschuh, blauer Samt mit Messingnägeln, an der Faust Goldschnur
  for(let x=-14;x<20;x++)for(let y=-1;y<2;y++)p(x,y,y<0?'#4d649c':y?'#1d2747':'#33457a');
  for(let x=10;x<17;x+=3)p(x,0,U);for(let x=-7;x<8;x++)for(let y=-1;y<2;y++)if((x+y+20)%3===0)p(x,y,y<0?U:y?b:B);
  for(const x of[-8,8])for(let y=-1;y<2;y++)p(x,y,y<0?U:y?b:B);
  [0,1,1,1,1].forEach((h,i)=>{for(let y=-h;y<=h;y++)p(-19+i,y,y<0?H:y?D:L)});rand();
  // Fransenkrause
  for(let x=15;x<20;x++){const h=[4,4,3,3,2][x-15];for(let y=-h;y<=h;y++)p(x,y,(y+10)%2?(y<0?'#d9574b':'#a8352f'):(y<0?'#a8352f':'#741f1e'))}
  for(let y=-3;y<4;y++)p(20,y,y<0?U:y>1?b:B);rand();
  // Flügel: Vorderkante geschliffen, Hinterkante mit zwei Zacken
  const F=[[33,1],[32,6],[29,11],[25,14.5],[20,16],[15.5,16.4],[19.5,13.5],[21.5,11.2],[19,9],[23,8.6],[25,7],[23,5],[26,4],[26,1]];
  const in_=(x,y)=>{let r=false;for(let i=0,j=F.length-1;i<F.length;j=i++){const [a,b]=F[i],[c,d]=F[j];if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
  for(const s of[-1,1])for(let y=1;y<17;y++)for(let x=14;x<34;x++)if(in_(x+.01,y+.01)||(y===16&&x===16)){const v=!in_(x+1,y)||!in_(x,y+1),w=!in_(x+2,y)||!in_(x+1,y+1),h=!in_(x-1,y);p(x,s*y,v?(s<0?H:L):w?(s<0?L:M):h?(s<0?D:T):s<0?M:D)}
  // Rippen der Flügel
  for(const s of[-1,1])for(const [x,y] of[[28,5],[27,6],[26,8],[25,10],[23,12]])p(x,s*y,s<0?L:M);
  rand();
  // Tülle mit vergoldetem Knauf
  for(let x=21;x<29;x++)for(let y=-2;y<3;y++)p(x,y,y===-2?H:y<0?L:y===0?M:y===1?D:T);for(const x of[22,27])for(let y=-2;y<3;y++)p(x,y,y<0?U:y>1?b:B);
  // Mittelblatt: Raute im Querschnitt, Grat, geätzte Ranke in Gold
  const K=[2,2,3,3,3,3,3,3,2,2,2,2,2,1,1,1,1,0,0,0];K.forEach((h,i)=>{for(let y=-h;y<=h;y++)p(29+i,y,h===0?H:y===-h?H:y<0?L:y===0?(i<16?T:H):y===h?M:D)});
  for(const [x,y] of[[31,0],[32,-1],[33,0],[34,1],[35,0],[36,-1],[37,0]])p(x,y,B);p(32,1,b);p(34,-1,U);p(36,1,b);
  rand()}
});
