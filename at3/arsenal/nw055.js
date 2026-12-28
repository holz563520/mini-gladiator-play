// NW055 Dha (Gladius 5). Vorbilder aus Museen: birmanische Dha (Pitt Rivers Museum, reicher Stil aus Rangun; Royal Ontario Museum 924.55.45, Griff mit Silber beschlagen): einschneidige, sanft gebogene Klinge, die sich zur Spitze hin leicht verbreitert, sehr langer runder Griff ganz in getriebenem Silber, keine Parierstange, hinten eine Lotosknospe. Frei gezeichnet; die Silberranken in der Klinge sind erfunden.
AT3ARSENALBILD.neu('nw055',{
 satz:'No guard for the hand. The smith assumed you would win.',
 spitze:42,
 flaechen:[[8,-3,34,10]],
 male(z,q){const R='#15191f',M='#8d9eaa',L='#c3d1d8',H='#ffffff',D='#4e6070',S='#c9d3d8',W='#f6fbfc',s='#8796a1',k='#4a5763',G='#e0ae48',N='#ffe89c',g='#8f631f',T='#8e2433';
  // Klinge: durchgehender Bogen, Rücken oben, Schneide unten auf der Außenseite
  const S1=[];for(let x=8;x<42;x++){const t=(x-7)/35,c=3.6*Math.sin(Math.PI*t);let a=Math.round(c-1.6),b=Math.round(c+1.7+.9*t);if(x>34)b=Math.min(b,Math.round(5.6-Math.pow((x-34)/7.4,1.7)*5.4));a=Math.min(a,b);if(x>40){a=0;b=0}S1.push([x,a,b])}
  for(const[x,a,b]of S1)if(x<41)z.rect(x,a-1,1,b-a+3,R);
  for(const[x,a,b]of S1)for(let y=a;y<=b;y++)z.pix(x,y,y===b?H:y===a?D:y===a+1?M:L);
  // Silberranken unter dem Rücken, am Fuß dichter
  for(let x=11;x<31;x++){const a=S1[x-8][1];if(x%4===0){z.pix(x,a+1,W);z.pix(x+1,a+2,W)}else if(x%4===2)z.pix(x,a+1,k)}
  // Griff: langer Silberzylinder, hinten leicht nach oben, Bänder aus Golddraht
  const c=x=>x>-7?0:Math.round(-(x+7)*(x+7)*.035);
  for(let x=-16;x<9;x++)z.rect(x,c(x)-2,1,5,R);
  for(let x=-15;x<8;x++){const y=c(x),u=(x+40)%4;z.pix(x,y-1,u===1?W:S);z.pix(x,y,u===3?k:u===1?S:s);z.pix(x,y+1,u===1?s:k)}
  for(const x of[-15,-11,-6,4,7]){const y=c(x);z.pix(x,y-1,N);z.pix(x,y,G);z.pix(x,y+1,g)}
  // Faustfeld: rote Seidenschnur zwischen zwei Goldbändern
  for(let x=-5;x<4;x++){z.pix(x,-1,x%2?'#c24a55':T);z.pix(x,0,x%2?T:'#5a1420');z.pix(x,1,'#5a1420')}
  // Zwinge am Klingenfuß, nur so dick wie der Griff
  z.rect(8,-2,1,5,G);z.pix(8,-2,N);z.pix(8,2,g);
  // Lotosknospe
  const y0=c(-16);z.poly([[-23,y0-1],[-20,y0-3],[-17,y0-3],[-16,y0-2],[-16,y0+3],[-17,y0+4],[-20,y0+3],[-23,y0+1]],R);
  z.rect(-20,y0-2,4,5,S);z.rect(-22,y0-1,2,2,S);z.line(-21,y0-1,-17,y0-2,W);z.line(-21,y0+1,-17,y0+2,k);z.pix(-19,y0,s);z.pix(-18,y0+1,s);z.pix(-17,y0,G);z.pix(-22,y0,G);z.pix(-22,y0-1,N)}
});
