// NW294 Double Chakram (Wurfaxt 4+). Vorbild: frei nach dem Chakram Nordindiens (flacher, goldtauschierter Stahlring), zwei Ringe ineinander sind erfunden: außen ein blau angelassener Ring mit sechs gebogenen Flammenzähnen, innen ein vergoldeter, der auf drei Stiften läuft und sich gegen den äußeren dreht (bewegt).
(()=>{const X=13,W=Math.PI*2,
 // äußerer Rand: Sägezahn, der sanft ansteigt und hart abfällt; an der Hand glatt
 rand=a=>{const n=((a/W)%1+1)%1,p=n*8%1;return n>.375&&n<.625?14.3:14.3+4.2*p*p},
 F=[],drin=(x,y)=>{const r=Math.hypot(x-X,y);return r<=rand(Math.atan2(y-.01,x-X))&&r>=11};
for(let y=-20;y<=20;y++)for(let x=-6;x<=33;x++){const r=Math.hypot(x-X,y);if(drin(x,y))F.push([x,y,r,rand(Math.atan2(y-.01,x-X))-r]);else if(drin(x-1,y)||drin(x+1,y)||drin(x,y-1)||drin(x,y+1))F.push([x,y,0,0])}
AT3ARSENALBILD.neu('nw294',{
 satz:'One ring turns left, one turns right. You just turn pale.',
 spitze:32,
 flaechen:[[8,-20,24,41]],
 male(z,q){const R='#14181f',M='#4f6f92',L='#86aac6',H='#f2fbff',D='#304763',G='#d9a43a',C='#ffe490',B='#7f5719',P='#5b2348',PH='#99477c',PD='#33122a';
  // innerer Ring: Gold, liegt eine Ebene tiefer
  for(let y=-10;y<=10;y++)for(let x=X-10;x<=X+10;x++){const r=Math.hypot(x-X,y);if(r>8.6||r<4.4)continue;const l=(-(x-X)*.5-y)/r;z.pix(x,y,r>7.6||r<5.2?R:l>.45?C:l>-.45?G:B)}
  // äußerer Ring
  for(const[x,y,r,t]of F){if(!r){z.pix(x,y,R);continue}const l=(-(x-X)*.4-y)/r;z.pix(x,y,t<1.1?H:r<12?D:l>.3?L:l>-.5?M:D)}
  // Goldranke auf dem Stahl
  for(let i=0;i<22;i++){const a=i*W/22+.1,x=Math.round(X+Math.cos(a)*12.7),y=Math.round(Math.sin(a)*12.7);if(x>4)z.pix(x,y,i%2?C:G)}
  // drei Stifte halten den inneren Ring
  for(const a of[.55,2.4,4.45]){const x=Math.round(X+Math.cos(a)*9.6),y=Math.round(Math.sin(a)*9.6);z.rect(x-1,y-1,3,3,R);z.pix(x,y,H)}
  // Seidenwicklung für die Finger
  for(let y=-6;y<=6;y++)for(let x=-3;x<=5;x++){const r=Math.hypot(x-X,y);if(r<10||r>15.4)continue;z.pix(x,y,r>14.4||r<11?R:Math.abs(y)===6?G:(y+12)%3===0?PD:r>13?PH:P)}},
 // innerer Ring läuft gegen den Glanz auf dem äußeren
 lebt(c,t){const a=-t*2.6;
  for(let i=0;i<5;i++){const w=a+i*W/5,x=Math.round(X+Math.cos(w)*6.6),y=Math.round(Math.sin(w)*6.6);c.fillStyle='#14181f';c.fillRect(x-1,y-1,3,3);c.fillStyle='#e0453c';c.fillRect(x,y,1,1);c.fillStyle='#ffd0b8';c.fillRect(x-1,y-1,1,1)}
  const g=t*2.1;c.fillStyle='#ffffff';for(const d of[0,.14])if(Math.cos(g+d)>-.6)c.fillRect(Math.round(X+Math.cos(g+d)*13),Math.round(Math.sin(g+d)*13),2,1)}
})})();
