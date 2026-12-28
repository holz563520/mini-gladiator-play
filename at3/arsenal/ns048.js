// NS048 Mongol Willow (Rundschild 2+). Vorbild: Flechtschilde der Mongolen und frühen Türken (Khalkha, Kalkan): Weidenruten in einer Spirale um die Mitte gelegt und mit bunten Fäden zusammengenäht, so dass ein Muster entsteht, in der Mitte ein Eisenbuckel.
// Hier ist die letzte Runde nie zu Ende genäht: Die Spirale steht als Schnecke über, die Rutenenden spreizen sich oben rechts ab.
(function(){
const T=Math.PI*2,A0=-.95,
 // Winkel ab dem Ende der Spirale (0 … 1), im Uhrzeigersinn wachsend
 lauf=(x,y)=>{const a=(Math.atan2(y,x)-A0)/T;return a-Math.floor(a)},
 rand=t=>9.9+6.2*t,
 // abstehende Enden der äußersten zwei Ruten: gerade weiter, wo die Spirale aufhört
 ende=(x,y)=>{const c=Math.cos(A0),s=Math.sin(A0),u=-x*s+y*c,v=x*c+y*s;return u>=-1&&(u<=6.5&&Math.abs(v-14.6-u*.2)<=1.9||u<=5&&Math.abs(v-11+u*.25)<=1.7)?[u,v]:null},
 in_=(x,y)=>Math.hypot(x,y)<=rand(lauf(x,y))||!!ende(x,y);
function flechten(z,s,farbe){for(let y=-18;y<=18;y++)for(let x=-19;x<=19;x++){const X=s*x;if(!in_(X,y))continue;const r=Math.hypot(X,y),t=lauf(X,y),g=rand(t),e=r>g?ende(X,y):null;
  if(e){const d=e[0]>(e[1]>12.6?4.4:2.6);z.pix(x,y,d?'#f1dfb2':(e[1]>12.6?e[1]-14.6-e[0]*.2:e[1]-11+e[0]*.25)<-.2?'#a07c48':'#e0c288');continue}
  // Rute k von außen, Lage p quer dazu: Licht, Mitte, Naht
  const w=g-r,k=Math.floor(w/3),p=w-k*3,l=x+y;z.pix(x,y,farbe(k,p,t,r,l,x,y))}}
AT3ARSENALBILD.neu('ns048',{
 satz:'A basket with ambitions. It once held apricots.',
 umriss:in_,
 vorn(z,q){const f=z.farben,D='#33201a',N=[['#e25a44','#b8322a','#7d1f20'],['#f4cf6c','#d9a136','#9a6a20'],['#4fa3a0','#2b7577','#1c4c52'],['#efe0ba','#cdb282','#94784c']];
  flechten(z,1,(k,p,t,r,l)=>{
   // Muster aus Fäden: außen Rot mit hellen Nähten, dann Gelb mit roten Spitzen, dann Blaugrün
   const b=Math.abs((t*6)%1-.5)*2,c=k===0?(b<.8?0:3):k===1?(b<.35?0:1):k===2?2:3;
   return p>=2.15?D:N[c][p<1?(l<8?0:1):(l>9?2:1)]});
  // Buckel auf rundem Filz in der Farbe des Hauses
  z.kreis(0,0,5,D);z.kreis(0,0,4,f.stoff);z.kreis(0,0,3,'#22282b');z.kreis(0,0,2,'#8b979c');z.kreis(-1,-1,1,'#d3dcdd');z.pix(-1,-1,'#ffffff');z.pix(1,2,'#525e64');z.pix(2,1,'#525e64');
  for(const[x,y]of[[-3,-3],[3,-3],[-3,3],[3,3]])z.pix(x,y,'#f4cf6c')},
 hinten(z,q){const f=z.farben,D='#3a2716';
  flechten(z,-1,(k,p,t,r,l,x,y)=>p>=2.15?D:(k<2&&p<1&&(t*(k?8:12))%1<.3)?(k?'#1c4c52':'#9c2c28'):p<1?(l>8?'#a88452':'#d8b981'):(l>8?'#7f6038':'#a88452'));
  // zwei Weidenstäbe über Kreuz, Armkissen, zwei Riemen
  z.line(-9,-6,9,6,D);z.line(-9,-7,9,5,'#c9a566');z.line(-9,6,9,-6,D);z.line(-9,5,9,-7,'#a88452');
  z.rect(-4,-4,9,9,D);z.rect(-3,-3,7,7,'#8f2c26');z.rect(-3,-3,7,1,'#c24a3a');z.rect(-3,-3,1,7,'#c24a3a');
  z.rect(-6,-3,13,2,f.leder);z.rect(-6,-1,13,1,D);z.rect(-6,1,13,2,f.leder);z.rect(-6,3,13,1,D);for(const y of[-3,1])for(const x of[-6,6])z.pix(x,y,'#d5dada')}
});
})();
