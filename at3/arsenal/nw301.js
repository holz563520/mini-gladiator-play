// NW301 Laundry Line (Netz 0). Vorbild: gedrehte Hanfleine und einteilige Holzklammern (ein gespaltenes Stück Weide mit rundem Kopf; belegt erst seit der Neuzeit, hier ein Scherz): in der Eile abgenommen und in weiten Schlingen gerafft, zwei Klammern klemmen noch dran.
(function(){
// Klammer, Kopf nach oben: h hell, w Holz, d dunkel, Punkt = nichts; zwischen den Beinen sieht man die Leine
const KL=['.hw..','hwwd.','hwwd.','.wd..','hwwwd','hwwwd','hwwwd','hw.wd','hw.wd','hw.wd','hw.wd','h...d'].map(r=>r.padEnd(5,'.'));
AT3ARSENALBILD.neu('nw301',{
 satz:'Two pegs still attached. The laundry got away.',
 spitze:30,
 flaechen:[[3,-25,27,44]],
 male(z,q){const R='#2c241b',S='#cdbb92',H='#f1e4bf',D='#8d7a55',F={h:'#f3d39c',w:'#c9985a',d:'#8a5a33'},O='#2b1b10';
  const seil=(P,v)=>{for(const [x,y] of P)z.rect(x-1,y-1,3,3,R);P.forEach(([x,y],i)=>z.pix(x,y,(i+v)%5<2?H:(i+v)%5<4?S:D))};
  // Bahn durch Punkte, Bildpunkt für Bildpunkt, ohne Doppelte
  const bahn=f=>{const P=[];for(let i=0;i<=240;i++){const p=f(i/240).map(Math.round),l=P[P.length-1];if(!l||l[0]!==p[0]||l[1]!==p[1])P.push(p)}return P};
  // loses Ende hinter der Faust, ausgefranst
  seil(bahn(t=>[-3-9*Math.sin(t*2.2)+t*1,1+t*17]),1);z.pix(-10,19,H);z.pix(-8,20,S);z.pix(-12,20,D);z.pix(-9,19,D);
  // Schlingen: alle laufen durch die Faust, jede anders groß und anders geneigt
  const schlinge=(rx,ry,w,v)=>{const c=Math.cos(w),s=Math.sin(w);seil(bahn(t=>{const a=t*Math.PI*2+Math.PI,x=rx+Math.cos(a)*rx,y=Math.sin(a)*ry;return[c*x-s*y,s*x+c*y]}),v)};
  schlinge(8,7,.55,0);schlinge(9,13,-.42,2);schlinge(10.5,9,-.12,4);schlinge(11,15,.12,1);
  // Faust: die Leine zweimal quer herumgewickelt
  z.rect(-3,-5,6,11,R);for(let y=-4;y<5;y+=2){z.line(-2,y+1,2,y,H);z.line(-2,y+2,2,y+1,y%4?S:D)}
  // Klammern: eine steht oben auf der Leine, eine ragt nach vorn
  const klammer=(f)=>{KL.forEach((r,y)=>[...r].forEach((c,x)=>{if(c!=='.'){const [a,b]=f(x,y);z.rect(a-1,b-1,3,3,O)}}));KL.forEach((r,y)=>[...r].forEach((c,x)=>{if(c!=='.'){const [a,b]=f(x,y);z.pix(a,b,F[c])}}))};
  klammer((x,y)=>[7+x,-24+y]);klammer((x,y)=>[28-y,3+x]);
  // die Leine schaut zwischen den Beinen durch
  z.pix(9,-15,S);z.pix(9,-14,H);z.pix(19,5,S);z.pix(20,5,H)}
});
})();
