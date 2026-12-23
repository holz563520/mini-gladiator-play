// NW343 Gastraphetes (Armbrust 1). Vorbild: griechischer Bauchspanner nach Heron von Alexandria: hinten der hohle Bügel für den Bauch, lange Lade mit Zahnleisten an beiden Seiten, darin der helle Schieber, der vorn weit übersteht; Abzug aus Bronze, Kompositbogen mit zurückgebogenen Enden.
AT3ARSENALBILD.neu('nw343',{
 satz:'Loaded by leaning on it. Dinner helps.',
 spitze:37,
 flaechen:[[24,-3,13,7]],
 male(z,q){const R='#2a1c13',W='#8a5a34',V='#b98249',X='#5f3b21',S='#d6b176',H='#f0d6a0',D='#a07c48',B='#c08a3c',G='#f0c978',K='#7b5320',N='#3b2a22',O='#dcc79a',U='#8e6a44';
  const rund=(p,w,c)=>{for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[e,f]=p[i],n=Math.ceil(Math.hypot(e-a,f-b)*2),h=w>>1;for(let k=0;k<=n;k++)z.rect(Math.round(a+(e-a)*k/n)-h,Math.round(b+(f-b)*k/n)-h,w,w,c)}};
  // Kompositbogen: dunkler Rücken, Hornbauch, steife Enden nach vorn gebogen
  for(const s of [-1,1]){const p=[[17,s*2],[21,s*7],[19,s*13],[13,s*18],[11,s*22],[13,s*25],[16,s*26]];rund(p,4,R);rund(p.slice(0,5),2,N);for(let i=1;i<5;i++)z.line(p[i-1][0]-1,p[i-1][1],p[i][0]-1,p[i][1],O);z.line(11,s*22,13,s*25,U);z.line(13,s*25,16,s*26,H);
   z.rect(18,s*10-1,4,2,B);z.rect(10,s*22-1,3,2,G)}
  // Bauchbügel: Sichel, hohl nach hinten
  const b=[[-18,-9],[-15,-6],[-14,-3],[-13,0],[-14,3],[-15,6],[-18,9]];rund(b,5,R);rund(b,3,W);for(let i=1;i<4;i++)z.line(b[i-1][0]+1,b[i-1][1]-1,b[i][0]+1,b[i][1]-1,V);for(let i=4;i<7;i++)z.line(b[i-1][0]-1,b[i-1][1]+1,b[i][0]-1,b[i][1]+1,X);
  // Lade mit Zahnleisten
  z.rect(-14,-4,40,9,R);z.rect(-14,-3,39,7,W);z.line(-13,-3,24,-3,V);z.line(-13,3,24,3,X);
  for(let x=-3;x<15;x+=4)for(const s of [-1,1]){z.rect(x,s<0?-5:4,2,2,R);z.pix(x,s<0?-4:4,B);z.pix(x+1,s<0?-4:4,K)}
  // Schieber mit Pfeilrinne, steht vorn über
  z.rect(-9,-2,46,5,R);z.rect(-8,-1,44,3,S);z.line(-8,-1,35,-1,H);z.line(-8,1,35,1,D);z.line(-3,0,34,0,'#7a5a34');z.rect(34,-1,2,3,B);z.pix(34,-1,G);
  // Bogenband am Rahmen
  for(const x of [16,20]){z.rect(x,-4,2,3,B);z.rect(x,2,2,3,B);z.pix(x,-4,G)}
  // Bronzeschloss: Klaue und Sperrklinken, Abzug nach unten
  z.rect(-11,-4,7,9,R);z.rect(-10,-3,5,7,B);z.line(-10,-3,-6,-3,G);z.line(-10,3,-6,3,K);z.rect(-8,-1,2,3,R);z.pix(-8,-1,G);
  z.line(-8,5,-10,9,R);z.line(-7,5,-9,9,B);z.line(-6,5,-8,9,R);z.pix(-9,10,R)}
});
