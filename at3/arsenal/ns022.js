// NS022 Wicker Plate (Kleiner Rundschild 0+). Vorbild: runde Weidenschilde der Antike und Übungsschilde aus Flechtwerk (Vegetius nennt sie für Rekruten): Ruten waagrecht über und unter senkrechte Speichen geflochten, der Rand umgeschlagen und mit Bast gebunden. Dieser hier hat ein Loch, durch das man hindurchsieht, und drei Speichen hat niemand abgeschnitten.
(()=>{const RX=10.2,RY=10.2,e=(x,y)=>Math.hypot(x/RX,y/RY),
loch=(x,y)=>{const a=x-3,b=y-2;return a*a+b*b<=6&&!(a===-2&&b===-1)},
stab=[[-.5,-.866,14.6],[.34,-.94,13.4],[.94,.34,14.2]],
da=(x,y)=>!loch(x,y)&&(e(x,y)<=1||stab.some(([a,b,n])=>{const l=x*a+y*b;return l>8&&l<=n&&Math.abs(x*b-y*a)<=1.55}));
const N='#f8e8b8',H='#e6c983',L='#cda65c',M='#a98142',D='#7a5a2e',T='#46301a';
// Flechtwerk: Reihen aus Ruten, jede zweite um eine halbe Masche versetzt; darum ein fester Rand mit Bast
const flechte=(z,s)=>{for(let y=-11;y<=11;y++)for(let x=-11;x<=11;x++){const r=e(x,y),l=(-x*s-y)/(r*10||1);
  if(r>.8){z.pix(x,y,l>.7?N:l>-.1?H:l>-.8?L:M);continue}if(r>.7){z.pix(x,y,T);continue}
  const k=Math.floor((y+12)/3),v=(y+12)%3,u=(x+13+k%2*3)%6;
  z.pix(x,y,v===2?D:u===5?T:v===0?(u<4?H:L):u===4||u===0?D:l<-.5?M:L)}
 for(let i=0;i<10;i++){const w=(i+.5)/5*Math.PI;z.pix(Math.round(Math.cos(w)*8.4),Math.round(Math.sin(w)*8.4),D);z.pix(Math.round(Math.cos(w)*9.3),Math.round(Math.sin(w)*9.3),D)}},
 ruten=(z,s)=>{for(const [a,b,n] of stab)for(let y=-15;y<=15;y++)for(let x=-15;x<=15;x++){const l=x*s*a+y*b,k=(x*s*b-y*a);if(l>7&&l<=n+1&&Math.abs(k)<=2.2)z.pix(x,y,l>n-2?N:Math.abs(k)<.8?(s>0?H:L):M)}};
AT3ARSENALBILD.neu('ns022',{
 satz:'You can see the spear through the hole. It can see you too.',
 umriss:(x,y)=>da(Math.round(x),Math.round(y)),
 vorn(z,q){z.rect(-16,-16,32,32,L);ruten(z,1);flechte(z,1);
  // helle Splitter an der Bruchkante des Lochs, eine Rute hängt noch hinein
  for(const [x,y] of [[0,0],[1,-1],[6,1],[0,4],[5,5]])z.pix(x,y,N);},
 hinten(z,q){z.rect(-16,-16,32,32,M);ruten(z,-1);flechte(z,-1);
  // zwei Ruten tragen den Griff aus gedrehtem Bast
  z.rect(-5,-7,3,14,T);z.rect(5,-7,3,14,T);z.rect(-5,-7,2,14,L);z.rect(5,-7,2,14,L);
  z.rect(-6,-3,14,4,T);z.rect(-6,-3,14,2,H);for(let x=-5;x<8;x+=2)z.pix(x,-2,D)}
})})();
