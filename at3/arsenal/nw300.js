// NW300 Return to Sender (Wurfaxt T, Turnierpreis). Erfunden, ohne Vorbild: goldener Wurfring mit vier Axtblättern, alle in dieselbe Richtung geschwungen, in der Mitte eine blaue Emailscheibe mit zwei Pfeilen im Kreis. Die Scheibe dreht sich, und ein Lichtstreif jagt um die Schneiden (bewegt).
(()=>{const X=15,Q=Math.PI/2,N=[],RAND=[],
 // 1 Scheibe, 2 Steg, 3 Ring, 4 Blatt; w = Winkel zur Blattmitte, das Blatt läuft nach außen im Kreis mit
 teil=(x,y)=>{const r=Math.hypot(x,y);if(r<=5.6)return[1,r,0];let a=Math.atan2(y,x)-Q/2;if(r<8.4){const d=Math.abs(((a/Q%1)+1.5)%1-.5)*Q*r;return d<=1?[2,r,0]:0}if(r<=11.3)return[3,r,0];
  const s=r>11?(r-11)*.035-.2:-.2;a=((((a-s)/Q)%1)+1.5)%1-.5;const w=a*Q,b=r<13?.16:.16+Math.pow((r-13)/5,.8)*.36;return r<=18.2&&Math.abs(w)<=b?[4,r,w/b]:0};
for(let y=-20;y<=20;y++)for(let x=-20;x<=20;x++){const t=teil(x,y);if(t)N.push([x,y,t]);else if(teil(x-1,y)||teil(x+1,y)||teil(x,y-1)||teil(x,y+1))RAND.push([x,y])}
const S=34;
AT3ARSENALBILD.neu('nw300',{
 satz:'Address known. Recipient no longer able to refuse.',
 spitze:S,
 flaechen:[[2,-19,31,14],[2,6,31,14],[22,-19,11,39]],
 male(z,q){const R='#1c130c',W='#fffdf0',C='#ffeb9c',c='#f4c64c',G='#d99a2a',D='#9c621b',s='#64390f',H='#f2fbff',L='#bfd2dc',M='#8199a8',T='#4f6473',B='#173e7a',b='#2f6fbd',P='#7a1f2a',p='#c0474a',K='#43101a';
  for(const[x,y]of RAND)z.pix(X+x,y,R);
  for(const[x,y,[t,r,w]]of N){const l=(-x*.45-y)/(r||1);
   z.pix(X+x,y,t===1?(r>4.6?c:l>.35?b:B):t===2?(l>0?c:G):t===3?(r>10.3?(l>.1?C:G):r<9.3?(l>.1?D:c):l>.45?W:l>0?C:l>-.55?c:G):r<13?(l>0?c:D):r>17.1?W:r>16?H:Math.abs(w)>.72?(l>0?H:M):r<14.4?T:l>.1?L:M)}
  // Nieten auf dem Ring über jedem Blatt, dazwischen Kerben
  for(let i=0;i<4;i++){const a=(i+.5)*Q,x=X+Math.round(Math.cos(a)*9.8),y=Math.round(Math.sin(a)*9.8);z.rect(x-1,y-1,3,3,s);z.pix(x,y,'#d8283a');z.pix(x-1,y-1,W)}
  for(const[x,y]of[[25,0],[15,-10],[15,10]]){z.pix(x,y,s);z.pix(x-(y?1:0),y+(y?0:-1),s)}
  // Wicklung für die Hand am Ring, links, wo kein Blatt steht
  for(let y=-4;y<=4;y++)for(let x=-13;x<=-7;x++){const r=Math.hypot(x,y);if(r<7.6||r>12.5)continue;z.pix(X+x,y,r>11.6||r<8.5?R:Math.abs(y)===4?c:(y+12)%3===0?K:r>10?p:P)}},
 lebt(k,t){
  // zwei Pfeile im Kreis auf der Scheibe
  const a=t*2.4,punkt=(w,r,g)=>{k.fillRect(X+Math.round(Math.cos(w)*r),Math.round(Math.sin(w)*r),g||1,g||1)};
  for(const o of[0,Math.PI]){k.fillStyle='#ffeb9c';for(let i=0;i<3;i++)punkt(a+o+i*.36,3.4);k.fillStyle='#fffdf0';punkt(a+o+1.2,3.4,2)}
  // Lichtstreif, der hinter sich verblasst
  const h=t*5.2;k.fillStyle='#ffffff';for(let i=0;i<3;i++)punkt(h-i*.1,18.6,2);k.fillStyle='#ffe08a';for(let i=3;i<7;i++)punkt(h-i*.1,18.6)}
})})();
