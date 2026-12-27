// NW240 Border Dispute (Hellebarde T, Turnierpreis). Frei erfunden, ohne Vorbild: Das Blatt ist eine durchbrochene Landkarte aus Gold, die Küste ist die Schneide, die Stege sind Grenzen, ein Land ist blau, das umstrittene rot. Der Schaft ist gestreift wie ein Schlagbaum, am Haken hängt ein ausgerissener Grenzstein und schwingt.
AT3ARSENALBILD.neu('nw240',{
 satz:'The border is wherever this lands.',
 spitze:57,
 flaechen:[[20,6,28,17],[42,-5,15,11]],
 male(z,q){const R='#1c1208',G='#dca337',C='#fff0b0',c='#f2c55c',g='#96631c',t='#5a3910',M='#a9b8c1',L='#dbe5e8',H='#ffffff',D='#6b7a85',W='#ece4d2',w='#b9ab90',S='#a3222a',s='#d9504a',v='#5f1016',B='#2f62ab',b='#6fa3e0',I='#3a4048';
  const P=new Map(),p=(x,y,c)=>P.set(x+','+y,[x,y,c]);
  const F=Q=>{const T=new Set();for(let y=0;y<26;y++)for(let x=14;x<60;x++){let n=0;for(let i=0,j=Q.length-1;i<Q.length;j=i++){const a=Q[i],e=Q[j];if((a[1]>y+.5)!==(e[1]>y+.5)&&x+.5<(e[0]-a[0])*(y+.5-a[1])/(e[1]-a[1])+a[0])n^=1}if(n)T.add(x+','+y)}return T};
  // Schaft: rot und weiss gestreift wie ein Schlagbaum, Griff schwarzes Leder
  for(let x=-19;x<25;x++)for(let y=-1;y<2;y++){const r=(((x+y)%8)+8)%8<4;p(x,y,r?(y<0?s:y?v:S):(y<0?H:y?w:W))}
  for(let x=-9;x<8;x++)for(let y=-1;y<2;y++)p(x,y,(x-y+30)%4===0?c:y<0?'#5d6672':I);
  for(const x of[-10,8,20])for(let y=-2;y<3;y++)p(x,y,y<-1?C:y>1?g:G);
  for(let x=-22;x<-18;x++){const h=x<-21?0:x<-19?1:2;for(let y=-h;y<=h;y++)p(x,y,y<0?C:y?g:G)}
  // Landkarte: Kueste, Grenzen als Stege, dazwischen Luft
  const K=F([[25,2],[42,2],[43,6],[47,8],[45,12],[48,16],[43,18],[41,22],[35,20.5],[31,23],[27,19.5],[21,20],[22,15],[19,11],[24,9]]);
  const O=[[27,14],[33,17],[41,17],[36,10],[43,10],[28,7]];
  for(const e of K){const[x,y]=e.split(',').map(Number),n=[[0,1],[1,0],[-1,0],[0,-1]].some(([a,d])=>!K.has((x+a)+','+(y+d)));
   const l=O.map(([a,d],i)=>[Math.hypot(x-a,y-d),i]).sort((a,d)=>a[0]-d[0]),k=l[0][1],rand=l[1][0]-l[0][0]<1.15;
   if(n&&y>8)p(x,y,!K.has(x+','+(y+1))||!K.has((x+1)+','+y)?H:C);else if(n||rand||y<4)p(x,y,x+y<40?c:x+y<52?G:g);
   else if(k===1)p(x,y,(x+y)%3?S:s);else if(k===4)p(x,y,(x*2+y)%5?B:b)}
  p(33,16,C);p(43,10,H);
  // Haken: Goldbogen mit Stahlspitze, traegt den Stein
  const HK=F([[27,2],[37,2],[36,6],[34,9],[34,13],[31,17],[25,19],[29,15],[30,11],[28,7]]);
  for(const e of HK){const[x,y]=e.split(',').map(Number);p(x,-y,y>13?H:y>11?L:!HK.has((x-1)+','+y)?C:!HK.has((x+1)+','+y)?g:c)}
  for(const[x,y]of[[27,-14],[26,-13],[26,-12],[27,-11],[28,-11]])p(x,y,D);
  // Tuelle, davor Goldring, dann die Stossspitze aus Stahl
  for(let x=24;x<42;x++)for(let y=-2;y<3;y++)p(x,y,y<-1?C:y<1?c:y<2?G:t);for(let x=26;x<40;x+=3){p(x,0,t);p(x+1,0,C)}
  for(let x=40;x<43;x++)for(let y=-3;y<4;y++)p(x,y,y<-1?C:y>1?g:x===41?t:G);p(41,0,S);p(41,-1,s);
  for(let x=43;x<56;x++){const n=x<46?x-41:Math.max(0,Math.round(4.4*(1-(x-45)/11)));for(let y=-n;y<=n;y++)p(x,y,Math.abs(y)===n?(y<0?H:L):y===0?H:y<0?L:x<50?D:M)}
  for(const[x,y]of P.values()){z.rect(x-1,y,3,1,R);z.rect(x,y-1,1,3,R)}for(const[x,y,c]of P.values())z.pix(x,y,c)},
 // der Grenzstein: hängt an drei Kettengliedern immer nach unten, pendelt träge, mit Erde am Fuß
 lebt(c,t,p){c.translate(26,-13);c.rotate(-(p.angle||0)+Math.sin(t*3.1)*.22);const r=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
  r(-1,0,2,5,'#1c1a18');r(0,0,1,4,'#c9d3d6');r(-4,5,9,10,'#1c1a18');r(-3,5,7,9,'#8d8f8a');r(-3,5,3,8,'#b9bbb2');r(3,6,1,8,'#63655f');r(-1,7,3,1,'#a3222a');r(0,8,1,3,'#a3222a');r(-3,13,7,1,'#6b4a2a')}
});
