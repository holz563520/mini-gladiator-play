// NW151 Bludgeon Lantern (Streitkolben 3). Vorbilder: indischer Stahlkolben mit hohlem Kopf, in dem kleine Kugeln klappern (Harvard Art Museums 215478), und osmanischer Kolben mit durchbrochenem Kopf (Metropolitan Museum 24565); hier als Käfig aus geschmiedeten Stäben zwischen zwei Messingtellern, wie eine Laterne, hinten der Tragring. Die Messingkugel darin ist lose: Sie rollt immer nach unten und klappert.
AT3ARSENALBILD.neu('nw151',{
 satz:'It gives no light. It puts out other people\'s.',
 spitze:37,
 flaechen:[[14,-16,21,33]],
 male(z,q){const R='#17191c',M='#77848d',L='#aab7be',H='#eff6f6',D='#46525a',T='#2f383f',B='#c08d38',C='#f0d17d',S='#79541d',G='#35513f',V='#6c8f70',K='#1d3026';
  const rund=(p,w,c)=>{for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[e,f]=p[i],n=Math.ceil(Math.hypot(e-a,f-b)*2),h=w>>1;for(let k=0;k<=n;k++)z.rect(Math.round(a+(e-a)*k/n)-h,Math.round(b+(f-b)*k/n)-h,w,w,c)}};
  // Tragring hinten
  z.poly([[-14,-1],[-15,-4],[-18,-4],[-20,-2],[-20,2],[-18,4],[-15,4],[-14,2]],R);z.loch(-17,-2,2,5);z.line(-18,-3,-16,-3,H);z.line(-19,-1,-19,1,L);z.line(-18,3,-16,3,D);
  // Stiel: Eisen, sechskantig; Griff: grünes Leder zwischen Messingringen
  z.rect(-14,-2,30,5,R);z.rect(6,-1,9,3,M);z.line(6,-1,14,-1,H);z.line(6,1,14,1,D);
  z.rect(-11,-1,15,3,G);z.line(-11,1,3,1,K);for(let x=-10;x<3;x+=4){z.line(x,1,x+2,-1,V)}
  for(const x of[-14,4]){z.rect(x,-3,3,7,R);z.rect(x+1,-2,1,5,B);z.pix(x+1,-2,C);z.pix(x+1,2,S)}
  // hintere Stäbe, dunkel, man sieht sie durch den Käfig
  for(const s of[-1,1]){z.rect(18,s*5,2,1,T);z.rect(20,s*7,10,1,T);z.rect(30,s*5,2,1,T)}
  // äußere Stäbe: bauchig wie ein Vogelkäfig, in der Mitte ein Knoten mit Dorn
  const O=[4,6,8,9,10,11,12,12,13,13,13,13,12,12,11,10,9,8,6,4];
  for(const s of[-1,1]){z.poly([[21,s*12],[24,s*16+(s<0?0:1)],[26,s*16+(s<0?0:1)],[29,s*12]],R);
   O.forEach((h,i)=>{const x=15+i,k=Math.min(O[i-1]??h,O[i+1]??h),d=Math.max(3,h-k+3);z.rect(x,s<0?-h:h-d+1,1,d,R)});
   O.forEach((h,i)=>{if(!i||i>18)return;const x=15+i,k=Math.min(O[i-1],O[i+1]),d=Math.max(1,h-k);for(let y=0;y<d;y++)z.pix(x,s*(h-1-y),s<0?(i<11?H:L):(i<11?L:M))});
   z.rect(23,s<0?-13:10,5,4,R);z.rect(24,s<0?-13:11,3,2,s<0?L:M);z.pix(24,s<0?-13:11,H);z.rect(25,s<0?-15:13,1,2,s<0?H:L)}
  // vorderer Stab, gedreht, genau in der Mitte
  z.rect(16,-2,17,4,R);z.rect(16,-1,17,2,M);for(let x=17;x<32;x+=3){z.pix(x,-1,H);z.pix(x+1,-1,L);z.pix(x+1,0,D);z.pix(x+2,0,T)}
  // Messingteller hinten und vorn, Kappe mit Dorn
  z.poly([[13,-4],[15,-6],[18,-6],[18,6],[15,6],[13,4]],R);z.rect(15,-5,2,10,B);z.rect(14,-3,1,6,S);z.line(15,-5,15,2,C);z.line(16,3,16,4,S);
  z.poly([[31,-6],[33,-6],[35,-4],[35,4],[33,6],[31,6]],R);z.rect(32,-5,2,10,B);z.line(32,-5,32,2,C);z.line(33,2,33,4,S);z.rect(34,-3,1,6,S);
  z.poly([[34,-3],[36,-2],[37,0],[37,1],[36,3],[34,3]],R);z.rect(34,-2,2,4,L);z.pix(34,-2,H);z.line(35,0,36,0,H);z.pix(35,1,M)},
 // Kugel: liegt dort, wo unten ist, hüpft und klappert, immer neben dem mittleren Stab; die Reihen hinter dem vorderen Stab bleiben frei
 lebt(c,t,p){const a=p.angle||0,Y=Math.cos(a)*5,e=Math.sin(t*1.9),w=e*e*e*e,k=1-w*Math.abs(Math.sin(t*11))*.8,x=Math.round(25+Math.sin(a)*3*k+w*Math.sin(t*7)*2),v0=Y*k+w*Math.sin(t*5)*4,y=Math.round(Math.abs(v0)<4?(v0<0?-4:4):v0);
  const W=[1,3,3,4,4,4,3,3,1];
  for(let i=-4;i<5;i++){const v=y+i;if(v>=-2&&v<2)continue;const h=W[i+4];c.fillStyle='#17191c';c.fillRect(x-h,v,2*h+1,1);if(i>-4&&i<4){c.fillStyle=i<-1?'#ffd98a':i<2?'#d9902f':'#94541c';c.fillRect(x-h+1,v,2*h-1,1)}}
  if(y-2<-2||y-2>1){c.fillStyle='#fff6d8';c.fillRect(x-1,y-2,2,1)}}
});
