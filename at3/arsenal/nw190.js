// NW190 Barbed Harpoon (Speer 3). Vorbild: Walfang-Harpune mit zwei festen Widerhaken (Museum Wales; Royal Museums Greenwich TOA0029): Pfeilkopf auf langem dünnem Hals aus weichem Eisen, Tülle dick mit geteertem Hanf umwickelt, daran die Fangleine; grau verwitterter Schaft. Die Leine ist abgerissen, der Rest hängt und schwingt, ihr Ende ist ausgefranst.
AT3ARSENALBILD.neu('nw190',{
 satz:'The rope brings it back. With whoever is on it.',
 spitze:49,
 flaechen:[[31,-9,18,19]],
 male(z,q){const R='#1d1b1a',W='#8b7a66',V='#b9a88e',S='#5e5043',A='#d3c5a8',M='#86939a',L='#b3bfc4',H='#f1f8f7',D='#525e65',X='#353e44',B='#c2a467',C='#e6cf96',N='#7d6236',T='#463725',O='#9a5226';
  // Schaft: Treibholz, grau verwittert, mit Trocknungsrissen und Kerben für jeden Fang
  z.rect(-21,-2,36,4,R);z.rect(-20,-1,35,2,W);z.line(-20,-1,14,-1,V);for(const x of[-18,-8,-1,6])z.line(x,0,x+3,0,S);z.pix(-12,-1,A);z.pix(-4,-1,A);z.pix(3,-1,A);
  for(const x of[-17,-15,-13]){z.pix(x,-1,R);z.pix(x,0,S)}
  // hinten ein Knauf aus Tauwerk, damit die nasse Hand nicht abrutscht; Griff mit geteertem Garn
  z.rect(-22,-3,4,6,R);z.rect(-21,-2,2,4,B);z.pix(-21,-2,C);z.pix(-20,-1,C);z.pix(-20,1,N);
  z.rect(-9,-2,16,5,R);z.rect(-8,-1,14,3,T);for(let x=-8;x<5;x+=3){z.line(x,1,x+1,-1,'#7a6243')}
  // langer dünner Hals aus Eisen, etwas verbogen vom letzten Zug, mit Rost
  z.poly([[20,-2],[28,-2],[36,-1],[42,-1],[42,2],[36,2],[28,1],[20,2]],R);z.line(20,-1,28,-1,L);z.line(29,0,41,0,L);z.line(20,0,28,0,D);z.line(29,1,41,1,D);z.pix(25,-1,O);z.pix(26,0,O);z.pix(31,1,O);
  // Tülle, darüber dicke Hanfwicklung, jede Windung einzeln
  z.poly([[13,-3],[15,-4],[21,-4],[23,-2],[23,2],[21,4],[15,4],[13,3]],R);
  for(let x=14;x<22;x++)for(let y=-3;y<4;y++)if((x>14&&x<21)||Math.abs(y)<3)z.pix(x,y,(x+(y>0?1:0))%3===0?T:y<-1?C:y<2?B:N);
  // Kopf: Pfeil mit zwei langen Widerhaken, die frei nach hinten stehen
  for(const s of[1,-1]){const o=s<0,p=(P,f)=>z.poly(P.map(([x,y])=>[x,s*y]),f),l=(a,b,c,d,f)=>z.line(a,s*b,c,s*d,f);
   p([[48,0],[44,3],[40,5],[35,8],[31,9],[30,8],[33,5],[36,3],[37,0]],R);
   p([[47,0],[44,2],[40,4],[35,7],[32,8],[35,5],[38,3],[39,0]],o?L:M);
   l(46,1,43,2,o?H:L);l(42,3,39,4,o?H:L);l(38,5,35,7,o?H:L);l(34,7,32,8,H);l(39,2,36,4,o?M:D);l(38,1,40,1,o?M:D);l(41,1,43,1,o?L:D)}
  // Grat bis in die Spitze, Schmiedezeichen, etwas Rost in den Achseln
  z.line(37,0,48,0,H);z.line(38,1,42,1,X);z.pix(38,-2,O);z.pix(37,3,O);z.pix(41,-2,D);
  // Knoten, an dem der Rest der Fangleine sitzt
  z.rect(15,2,5,4,R);z.rect(16,3,3,2,B);z.pix(16,3,C)},
 // Rest der Fangleine: hängt immer zur Erde, das Ende schwingt nach; gerechnet auf ganze Bildpunkte
 lebt(c,t,p){const a=p.angle||0,g=t*2.7,P=[];let x=17,y=4;
  // Welle einmal je vier Bildpunkte rechnen, dazwischen gerade weiter
  for(let i=0;i<4;i++){const s=i/4+.1,w=a+Math.sin(g-s*1.5)*(.12+.34*s)+.25*Math.sin(s*5),e=Math.sin(w),d=Math.cos(w);for(let k=0;k<4;k++){P.push(Math.round(x),Math.round(y));x+=e;y+=d}}
  const n=P.length,ex=P[n-2],ey=P[n-1];
  c.fillStyle='#1d1b1a';for(let i=2;i<n;i+=6)c.fillRect(P[i]-1,P[i+1]-1,3,3);
  // Fransen: drei Fäden, die auseinanderstehen
  const w=a+Math.sin(g-1.7)*.4,e=Math.sin(w),d=Math.cos(w);c.fillStyle='#7d6236';for(let k=-1;k<2;k++)c.fillRect(Math.round(ex+e*(k?2:1)+d*k),Math.round(ey+d*(k?2:1)-e*k),1,1);
  // Drehung des Seils: hell, mittel, dunkel im Wechsel
  c.fillStyle='#c2a467';for(let i=2;i<n;i+=6)c.fillRect(P[i],P[i+1],1,1);
  c.fillStyle='#e6cf96';for(let i=0;i<n;i+=6)c.fillRect(P[i],P[i+1],1,1)}
});
