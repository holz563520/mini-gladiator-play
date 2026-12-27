// NW078 Joyeuse Pawned (Langschwert 6+). Angelehnt an das Krönungsschwert der französischen Könige im Louvre, das man Joyeuse nennt: aus Teilen verschiedener Zeit zusammengesetzt, schwerer goldener Knauf, Goldgriff mit Rautennetz, Parierstange aus zwei geflügelten Fabelwesen, breite Klinge, die gleichmäßig schmaler wird. Erfunden: Das Schwert war im Pfandhaus. Die Steine sind bis auf einen herausgebrochen, am Knauf hängt noch der Pfandzettel und pendelt.
// Regel 9: Die Parierstange ist mit den Flügeln 19 lang, weil man das Schwert an ihnen erkennt; der Stab selbst bleibt 3 dick.
AT3ARSENALBILD.neu('nw078',{
 satz:'Crowned kings for centuries. Still under two years\' rent.',
 spitze:50,
 flaechen:[[14,-5,36,11]],
 male(z,q){const R='#1d1712',G=new Map,p=(x,y,c)=>G.set((x+60)*200+y+60,[x,y,c]),H='#f8fcfc',L='#d0dade',M='#a5b2b9',D='#6a7982',T='#4b5962',B='#e3aa35',N='#fff0a6',b='#a36d1c',k='#5c390d',C='#3f6fe0';
  const rand=()=>{for(const [x,y] of G.values())for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<50&&!G.has((x+a+60)*200+y+e+60))z.pix(x+a,y+e,R);for(const [x,y,c] of G.values())z.pix(x,y,c);G.clear()};
  // Klinge: breit am Heft, wird gleichmäßig schmaler, lange Hohlkehle
  for(let x=11;x<50;x++){const h=x<21?3:x<36?2:x<46?1:0,u=x<29?3:x<42?2:x<48?1:0;for(let y=-h;y<=u;y++)p(x,y,y===-h?H:y===u?D:y<0?L:M);if(x>11&&x<34){p(x,0,T);p(x,1,L)}}rand();
  // Griff: Gold mit Rautennetz, in den Rauten leere Stifte
  for(let x=-8;x<7;x++)for(let y=-1;y<2;y++){const n=(x+8)%4;p(x,y,y===0?(n===0?N:n===2?k:B):n===2?(y<0?N:B):y<0?B:b)}rand();
  // Knauf: schwere Kappe, oben gewölbt, zwei Hälften mit Naht
  [[-15,2],[-14,3],[-13,4],[-12,4],[-11,4],[-10,3]].forEach(([x,h])=>{for(let y=-h;y<=h;y++)p(x,y,y===0?k:y===-h||x===-15?(y>1?B:N):y>=h-1?b:B)});
  for(const y of[-2,2]){p(-13,y,k);p(-12,y,k);p(-12,y-1,N)}p(-9,-2,N);for(let y=-1;y<2;y++)p(-9,y,b);p(-9,2,b);rand();
  // Parierstange: zwei geflügelte Fabelwesen, Rücken an Rücken; Hälse nach außen, Köpfe zum Griff gedreht, Flügel zur Klinge gespreizt
  for(const s of[-1,1]){const o=s<0;
   for(let a=0;a<8;a++){p(8,s*a,o?N:B);p(9,s*a,a%2?B:b)}
   p(7,s*7,o?N:B);p(7,s*8,B);p(8,s*8,o?N:b);p(6,s*8,o?N:B);p(5,s*7,b);p(6,s*7,B);
   for(const [x,a,c] of[[10,3,B],[11,3,b],[10,4,B],[11,4,N],[12,4,b],[10,5,b],[11,5,B],[12,5,B],[13,5,N],[14,5,b],[10,6,B],[11,6,N],[12,6,B],[13,6,B],[14,6,B],[15,6,N],[12,7,b],[13,7,B],[14,7,B],[15,7,b],[10,7,b]])p(x,s*a,c)}
  for(let y=-2;y<3;y++)p(10,y,y<0?N:y>1?b:B);p(7,0,B);p(8,0,k);p(9,0,k);rand();
  // Augen: links noch ein blauer Stein, rechts nur das Loch
  z.pix(7,-7,C);z.pix(7,7,k)},
 // Pfandzettel an einem Faden, hängt immer nach unten
 lebt(c,t,p){const a=p.angle||0,k=Math.cos(a),n=Math.sin(a),s=Math.sin(t*2.2)*1.6,f=(w,h,b,l,o)=>{const x=-12+w*k+h*n,y=-w*n+h*k;c.fillStyle=o;c.fillRect(Math.round(x-(b-1)/2),Math.round(y-(l-1)/2),b,l)};
  f(s*.4,5,1,1,'#3a2a1c');f(s*.6,6,1,1,'#3a2a1c');f(s,9,7,7,'#2a1d12');f(s,9,5,5,'#eadcb8');f(s,8,3,1,'#6d5a40');f(s,10,3,1,'#b02a26')}
});
