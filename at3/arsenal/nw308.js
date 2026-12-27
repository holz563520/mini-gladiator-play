// NW308 Thorn Net (Netz 2+). Vorbild: erfunden nach echten Brombeerranken (kantige, bogige Triebe, rückwärts gekrümmte Stacheln, die nur in eine Richtung loslassen): vier Ranken laufen aus der Faust nach vorn, mit Hanfschnur zu Maschen verknüpft; vorn hängen die Triebe frei, ein paar Blätter und Beeren sind noch dran.
(function(){
// Ranken: [Abstand von der Mitte, Ende, Welle, Drehung der Spitze]
const V=[[-20,21,.4,-1],[-7,27,1.9,-1],[6,28,3.9,1],[19,20,5.4,1]],
 pkt=([o,e,w],x)=>{const t=Math.min(1,Math.max(0,(x+7)/17)),s=t*t*(3-2*t);return[x,Math.round(o*s+1.6*s*Math.sin(x*.4+w)+(x>12?(x-12)*(x-12)*.012:0))]};
AT3ARSENALBILD.neu('nw308',{
 satz:'Struggle all you like. The blackberries need the iron.',
 spitze:32,
 flaechen:[[-3,-26,36,54]],
 male(z,q){const R='#1a1712',G='#4d5a2c',L='#84964a',D='#2f381d',U='#7a4a36',T='#c8543c',H='#f0c9a0',S='#b99a63',SD='#6f5836',B='#3c8038',BH='#74b04c',F='#3a1f45',FH='#8c5fa0';
  // Hanfschnur zuerst: Zickzack zwischen den Ranken, sie liegt darunter
  const strang=(a,b,d)=>{const n=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))||1;for(let i=0;i<=n;i++){const x=Math.round(a[0]+(b[0]-a[0])*i/n),y=Math.round(a[1]+(b[1]-a[1])*i/n);if(d)z.rect(x-1,y,3,1,'#3a2c1c');else z.pix(x,y,(i>>1)%2?'#f0dcae':S)}};
  for(const d of[1,0])for(let k=0;k<3;k++)for(let a=k%2?4:0;a<18;a+=8){const g=a+4;strang(pkt(V[k],a),pkt(V[k+1],g),d);if(a<14)strang(pkt(V[k+1],g),pkt(V[k],a+8),d)}
  // Ranken: dunkler Rand, dann Stacheln, dann der Trieb darüber
  const bahn=v=>{const P=[];for(let x=-7;x<=v[1];x++){const p=pkt(v,x),l=P[P.length-1];if(l)for(let y=l[1];Math.abs(p[1]-y)>1;y+=Math.sign(p[1]-y))P.push([x,y+Math.sign(p[1]-y)]);P.push(p)}
   // die Spitze rollt sich ein
   const [x,y]=P[P.length-1],s=v[3];for(const [a,b] of [[1,1],[2,2],[2,3],[2,4],[1,5],[0,5]])P.push([x+a,y+s*b]);return P};
  const W=V.map(bahn);
  for(const P of W)P.forEach(([x,y],i)=>i<P.length-5?(z.pix(x,y-1,R),z.pix(x,y+2,R),z.pix(x-1,y,R),z.pix(x+1,y+1,R)):z.rect(x-1,y-1,3,3,R));
  // Stacheln: zur Faust zurückgekrümmt, abwechselnd oben und unten
  W.forEach((P,k)=>{let s=k%2?1:-1;for(let i=10+k%2*2;i<P.length-6;i+=6){const [x,y]=P[i],b=s<0?y-1:y+2;z.pix(x+1,b,R);z.pix(x+1,b+s,R);z.pix(x-2,b,R);z.pix(x,b,T);z.pix(x-1,b,U);z.pix(x,b+s,T);z.pix(x-1,b+s,T);z.pix(x-1,b+s*2,H);z.pix(x-2,b+s*2,H);s=-s}});
  W.forEach((P,k)=>P.forEach(([x,y],i)=>{const e=i>=P.length-5;z.pix(x,y,e?BH:i%7<5?L:U);if(!e)z.pix(x,y+1,i%7<5?G:D)}));
  // Knoten aus Hanf, wo die Schnur um die Ranke geht
  V.forEach((v,k)=>{for(const x of [[8,16],[4,12],[0,8,16],[4,12]][k]){const p=pkt(v,x);z.rect(x-1,p[1]-1,3,4,R);z.rect(x,p[1]-1,1,4,'#ead3a0');z.pix(x-1,p[1],S);z.pix(x+1,p[1]+1,SD)}});
  // Blätter und Beeren
  for(const [x,y,s] of [[12,-22,-1],[20,-4,1],[8,21,1]]){z.poly([[x-1,y],[x+2,y+s*3],[x+5,y+s*3],[x+6,y+s],[x+4,y-s],[x+1,y-s]],R);z.rect(x+1,y+(s<0?-2:0),4,3,B);z.line(x+1,y,x+4,y+s,BH);z.pix(x,y,B)}
  for(const [x,y] of [[21,9]]){z.rect(x-1,y-2,4,6,R);z.rect(x-2,y-1,6,4,R);z.rect(x-1,y-1,4,4,F);z.pix(x-1,y-1,FH);z.pix(x+1,y-1,FH);z.pix(x,y,FH);z.pix(x+2,y,FH);z.pix(x-1,y+1,FH);z.pix(x+1,y+1,FH)}
  // Bündel in der Faust: dickes Leder, sonst hält es keiner; hinten schauen die gekappten Triebe heraus
  z.rect(-18,-3,4,3,R);z.rect(-17,1,4,3,R);z.rect(-17,-2,3,1,L);z.rect(-16,2,3,1,G);z.pix(-17,-2,H);z.pix(-16,2,H);
  z.rect(-15,-3,11,7,R);z.rect(-14,-2,9,5,'#7d4a2c');z.line(-14,-2,-6,-2,'#b3754a');z.line(-14,2,-6,2,'#4d2b19');for(const x of[-12,-9,-6])z.line(x,2,x,-2,'#d9b27a')}
});
})();
