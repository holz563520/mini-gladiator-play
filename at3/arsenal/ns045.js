// NS045 Phalangite (Rundschild 1+). Vorbild: Bronzeschilde der makedonischen Pikenträger (Durchmesser rund 65 cm, 4. bis 2. Jh. v. Chr.): Strahlenstern in der Mitte, am Rand Halbbögen. Beim Schild des Pharnakes (Getty, um 185 v. Chr.)
// ist das Blech am Rand in Zacken geschnitten, die um den Holzkern gebogen gehörten. Hier hat sie niemand umgebogen: zwölf Zacken stehen ab, der Rand selbst ist der Stern.
(function(){
const Z=12,W=Math.PI*2/Z,
 // Abstand vom Zackenmittelpunkt im Winkel (−½ … ½) und Rand an dieser Stelle; ein Zacken ist kürzer abgebrochen
 lage=(x,y)=>{const a=Math.atan2(y,x)+Math.PI/2+Math.PI*4,k=Math.round(a/W);return[a/W-k,((k%Z)+Z)%Z]},
 rand=(x,y)=>{const[u,k]=lage(x,y),l=k===4?12.8:15.9;return 10.7+(l-10.7)*(1-Math.abs(u)*2)},
 in_=(x,y)=>Math.hypot(x,y)<=rand(x,y);
AT3ARSENALBILD.neu('ns045',{
 satz:'The edges were meant to be folded in. So was the man behind it.',
 umriss:in_,
 vorn(z,q){const f=z.farben,B='#b5803c',H='#dba956',L='#ffe6a0',S='#83562a',D='#4a2d18',G='#6f9078';
  for(let y=-18;y<=18;y++)for(let x=-18;x<=18;x++){if(!in_(x,y))continue;const r=Math.hypot(x,y),l=x+y,[u,k]=lage(x,y);
   // Zacken: jede mit Grat, die eine Seite im Licht; innen gewölbte Scheibe
   if(r>10.4){const hell=(u<0?1:-1)*(x+-y)>0?1:0;z.pix(x,y,Math.abs(u)<.1?L:hell?H:l>6?S:B)}
   else z.pix(x,y,r>9.6?D:l<-8?H:l>8?S:B)}
  // Halbbögen am Rand, die Öffnung nach außen: helle Bögen auf dunklem Band
  for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8,c=Math.cos(a)*8.4,t=Math.sin(a)*8.4;z.pix(Math.round(c),Math.round(t),L);z.pix(Math.round(c+Math.sin(a)*1.2),Math.round(t-Math.cos(a)*1.2),S);z.pix(Math.round(c-Math.sin(a)*1.2),Math.round(t+Math.cos(a)*1.2),S)}
  // Mittelfeld in der Farbe des Hauses, darauf der Stern mit acht Strahlen
  z.kreis(0,0,6,D);z.kreis(0,0,5,f.stoff);
  for(const[x,y]of[[1,0],[0,1],[-1,0],[0,-1]]){z.rect(Math.min(x*5,x),Math.min(y*5,y),x?5:1,y?5:1,x+y<0?L:H);z.pix(x*1+y*1,y*1+x*1,H);z.pix(x-y,y+x,H)}
  for(const[x,y]of[[-1,-1],[1,-1],[-1,1],[1,1]])z.line(x,y,x*3,y*3,x+y<0?L:H);
  z.kreis(0,0,1,L);z.pix(-1,-1,'#ffffff');z.pix(1,1,S);
  // Beule, Grünspan
  for(const[x,y]of[[-9,4],[-8,5],[-9,5],[3,10],[4,9],[13,3],[12,3]])if(in_(x,y))z.pix(x,y,G)},
 hinten(z,q){const f=z.farben,W1='#a37a4c',V='#c39a68',X='#75522f',D='#352114',M='#8a5f2e',N='#b5803c';
  for(let y=-18;y<=18;y++)for(let x=-18;x<=18;x++){if(!in_(-x,y))continue;const r=Math.hypot(x,y),l=x+y,[u]=lage(-x,y);
   z.pix(x,y,r>10.4?(Math.abs(u)<.1?'#d9a552':l<0?N:M):r>9.6?D:(y+40)%5===0?X:(y+40)%5===1?V:l>9?X:W1)}
  // Nägel im Holzkern, Armschlaufe aus Bronze, Griffschnur am Rand
  for(let i=0;i<8;i++){const a=i*Math.PI/4+.4;z.pix(Math.round(Math.cos(a)*8.3),Math.round(Math.sin(a)*8.3),'#ffe6a0')}
  z.rect(-3,-7,7,15,D);z.rect(-2,-6,5,13,N);z.rect(-2,-6,1,13,'#e8bd6c');z.rect(2,-6,1,13,M);z.rect(-2,-2,5,5,D);z.rect(-2,-1,5,3,f.leder);z.pix(0,-5,D);z.pix(0,5,D);
  // Tragriemen über die Schulter, damit beide Hände für die Pike frei sind
  z.line(-9,-4,-4,-9,D);z.line(-9,-3,-3,-9,f.leder);z.line(-3,-9,4,-9,f.leder);z.line(-3,-8,4,-8,D);z.line(4,-9,9,-3,f.leder);z.line(4,-8,9,-2,D);
  z.line(8,3,6,7,'#d8c49a');z.line(-8,3,-6,7,'#d8c49a')}
});
})();
