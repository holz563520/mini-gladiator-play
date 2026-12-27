// NW115 Crescent of Khorasan (Doppelaxt 5). Vorbild: persische Prunk-Doppelaxt (tabar), Iran, 18. und 19. Jh.: zwei Sicheln aus geflammtem Stahl, deren Spitzen sich nach innen drehen (Worcester Art Museum 2014.287), dazu Goldtauschierung (Christie's, Sar-e Tabar). Frei erfunden: der durchbrochene Hals als Blüte und der türkise Griff.
AT3ARSENALBILD.neu('nw115',{
 satz:'Two moons rise. One head sets.',
 spitze:36,
 flaechen:[[7,6,29,16],[7,-21,29,16]],
 male(z,q){const R='#14181d',M='#8495a0',L='#bccad0',H='#f6fcfb',D='#52626d',G='#dba63e',C='#ffe9a0',B='#83591c',T='#1f6f73',t='#4fb0ab',U='#123f45';
  const P=new Map(),p=(x,y,c)=>P.set(x+','+y,[x,y,c]);
  // Stiel aus Stahl mit goldener Spirale, Griff aus tuerkisem Samt zwischen Goldringen, Knauf als Knospe
  for(let x=-13;x<33;x++)for(let y=-1;y<2;y++)p(x,y,y<0?L:y?D:M);
  for(let x=9;x<16;x++)p(x,(x%3)-1,x%3?G:C);
  for(let x=-9;x<7;x++)for(let y=-1;y<2;y++)p(x,y,(x+y+30)%4===0?G:y<0?t:y?U:T);
  for(const x of[-10,7,29])for(let y=-2;y<3;y++)p(x,y,y<-1?C:y>1?B:G);
  for(let x=-17;x<-12;x++){const h=x===-17?0:x===-13?1:2;for(let y=-h;y<=h;y++)p(x,y,y<-0?C:y>0?B:G)}
  for(let x=31;x<35;x++){const h=x===34?0:x===31?1:2;for(let y=-h;y<=h;y++)p(x,y,y<0?C:y>0?B:G)}
  // zwei Sicheln, Spitzen nach innen; Schneide aussen blank, Goldlinie innen, dazwischen geflammter Stahl
  const W=[4,3,2,2,3,4,5,5,4,3,2,2,3];
  for(const s of[-1,1]){const a=(x,y)=>((x-21)/13)**2+((y-11)/9.6)**2,i=(x,y)=>((x-21)/9.6)**2+((y-8)/8.1)**2;
   for(let y=2;y<22;y++)for(let x=7;x<36;x++){if(a(x,y)>1||i(x,y)<=1||y<4)continue;
    const rand=a(x+Math.sign(x-21),y)>1||a(x,y+1)>1,innen=i(x-Math.sign(x-21),y)<=1||i(x,y-1)<=1;
    p(x,s*y,rand&&y>5?H:innen?(x%3?G:C):(x*2+y*3+(x*y>>3))%5<2?(s<0?L:M):(s<0?M:D))}
   // Hals: Bluete mit Mittelsteg, dazwischen Luft
   W.forEach((w,k)=>{const y=k+2;for(let d=-w;d<=w;d++)if(Math.abs(d)>w-1||d===0||w<4)p(21+d,s*y,d===0&&w>3?G:d<0?(s<0?H:L):d>1?D:M)});
   p(21,s*9,C);p(20,s*9,G);p(22,s*9,G)}
  // Haus: Stahlblock mit Goldrand und Tuerkis
  for(let x=17;x<26;x++)for(let y=-3;y<4;y++)p(x,y,y===-3||x===17?C:y===3||x===25?B:G);
  for(let x=19;x<24;x++)for(let y=-1;y<2;y++)p(x,y,x<21&&y<0?'#c8fff2':y>0?U:'#36b3ad');
  for(const[x,y]of P.values()){z.rect(x-1,y,3,1,R);z.rect(x,y-1,1,3,R)}for(const[x,y,c]of P.values())z.pix(x,y,c)}
});
