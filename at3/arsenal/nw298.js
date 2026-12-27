// NW298 Sun Wheel (Wurfaxt 6+). Vorbild: Radanhänger und Weiheräder der Bronze- und Eisenzeit in Mitteleuropa, handtellergroß oder kleiner, mit vier, sechs, sieben oder acht Speichen, als Sonnenrad gedeutet. Als Waffe gab es sie nicht: Größe, die sieben geschliffenen Strahlen, die Bernsteinnabe und die Lederwicklung für die Hand sind erfunden.
(()=>{const X=15,S=Math.PI/4,N=[],RAND=[],
 // Abstand zur nächsten der acht Achsen
 quer=(x,y)=>{const a=Math.atan2(y,x),k=Math.round(a/S)*S;return[Math.abs(-x*Math.sin(k)+y*Math.cos(k)),Math.abs(Math.abs(k)-Math.PI)<.1]},
 teil=(x,y)=>{const r=Math.hypot(x,y),[d,hand]=quer(x,y);return r<=4.3?1:r>=10&&r<=13.4?2:r<10?(d<=.8?3:0):r<18.4&&!hand&&d<=(18.6-r)*.6?4:0};
for(let y=-19;y<=19;y++)for(let x=-19;x<=19;x++){const t=teil(x,y);if(t)N.push([x,y,t]);else if(teil(x-1,y)||teil(x+1,y)||teil(x,y-1)||teil(x,y+1))RAND.push([x,y])}
AT3ARSENALBILD.neu('nw298',{
 satz:'Rises in the east. Sets in the third rib.',
 spitze:34,
 flaechen:[[8,-19,26,39]],
 male(z,q){const R='#2a160a',W='#fffbe0',C='#ffe68e',c='#f5c84e',G='#dd9c2c',D='#a8681c',s='#6d3f14',A='#d8641c',a='#ffb04a',k='#8a2f10',P='#7a2320',p='#b8483c',K='#451214';
  for(const[x,y]of RAND)if(X+x<34)z.pix(X+x,y,R);
  for(const[x,y,t]of N){const r=Math.hypot(x,y),l=(-x*.45-y)/(r||1),d=quer(x,y)[0];
   z.pix(X+x,y,t===1?(r>3.2?G:-x-y>2?a:-x-y>-2?A:k):t===2?(r>12.4?(l>.2?W:C):r<10.9?(l>.2?D:c):l>.45?C:l>-.1?c:l>-.6?G:D):t===3?(l>0?c:G):d<.6?W:(l>-.2?C:c))}
  // Rillen im Ring: zwischen den Speichen je zwei Perlen
  for(let i=0;i<8;i++)for(const o of[-.2,.2]){const w=(i+.5)*S+o,x=Math.round(Math.cos(w)*11.7),y=Math.round(Math.sin(w)*11.7);if(X+x>6){z.pix(X+x,y,s);z.pix(X+x,y-1,W)}}
  // Speichenfüße in der Nabe, Glanz im Bernstein
  for(let i=0;i<8;i++)z.pix(X+Math.round(Math.cos(i*S)*4.4),Math.round(Math.sin(i*S)*4.4),i%2?C:W);z.pix(X-1,-1,W);z.pix(X-2,-1,'#ffe0a0');
  // Lederwicklung um den Ring, dort greift die Hand
  for(let y=-5;y<=5;y++)for(let x=-15;x<=-8;x++){const r=Math.hypot(x,y);if(r<9||r>14.6)continue;z.pix(X+x,y,r>13.7||r<10?R:Math.abs(y)===5?c:(y+12)%3===0?K:r>12?p:P)}}
})})();
