// NS010 Adarga Mini (Buckler 3). Vorbild: Adarga der maurischen und spanischen leichten Reiter, 14. bis 16. Jh.: zwei sich überlappende Ovale aus mehreren verleimten, vernähten Lagen Haut, mit geprägtem Zierrat und vergoldeten Beschlägen; hier auf Faustgröße geschrumpft.
(function(){
// zwei Ovale, oben leicht auseinander geneigt; e = Abstand zum Rand (1 = Rand)
const e=(x,y,s,r=0)=>{const u=x-s*(4.2-y*.15);return (u/(4.1-r))**2+(y/(8.6-r))**2},in_=(x,y,r=0)=>e(x,y,-1,r)<=1||e(x,y,1,r)<=1||Math.abs(x)<=2-r&&y>=-2+r&&y<=6-r;
AT3ARSENALBILD.neu('ns010',{
 satz:'Two hides, stitched together. Neither animal was consulted.',
 umriss:(x,y)=>in_(x,y),
 vorn(z,q){const f=z.farben,F='#b98149',h='#dba76a',H='#f3cd92',d='#8a5730',X='#4c2a17',G='#d9a93f',L='#ffe9a6',g='#8d6120';
  for(let y=-10;y<=10;y++)for(let x=-11;x<=11;x++){if(!in_(x,y))continue;const s=x<=0?-1:1,u=x-s*(4.2-y*.15),l=u*.9+y*.45;
   // jedes Oval für sich gewölbt: links oben Licht, rechts unten Schatten; Naht am Rand
   z.pix(x,y,!in_(x,y,1.5)?((x+y)&1?h:d):l<-3.6?H:l<-1?h:l>3?d:F)}
  // Falz in der Mitte, mit Riemen in der Farbe des Hauses über Kreuz vernäht
  for(let y=-2;y<=5;y++){z.pix(0,y,X);z.pix(-1,y,y&1?d:f.stoff);z.pix(1,y,y&1?f.stoff:d)}
  // je Oval ein vergoldeter Buckel, darüber und darunter ein geprägter Halbmond, eine Niete am oberen Ende
  for(const s of [-1,1]){const c=s*4;for(const y of [-3,3]){const v=y<0?-1:1;z.rect(c-1,y+v,3,1,X);z.pix(c-2,y,X);z.pix(c+2,y,X)}
   z.rect(c-1,-1,3,3,G);z.pix(c-1,-1,'#fff6d0');z.pix(c,-1,L);z.pix(c-1,0,L);z.pix(c+1,1,g);z.pix(c,1,g);z.pix(c+1,0,g);z.pix(s*5,-6,G)}},
 hinten(z,q){const f=z.farben,W='#c9a578',V='#e3c69c',X='#8b6440',D='#3e2516',G='#d9a93f';
  // rohe Hautseite, Naht am Rand, Falz in der Mitte
  for(let y=-10;y<=10;y++)for(let x=-11;x<=11;x++){if(!in_(-x,y))continue;const s=x<=0?-1:1,u=x-s*(4.2-y*.15);z.pix(x,y,!in_(-x,y,1.5)?((x+y)&1?W:X):u+y*.4<-2?V:u+y*.4>3?X:W)}
  for(let y=-6;y<=6;y++)z.pix(0,y,D);
  for(const[x,y]of[[-6,-5],[5,-6],[-4,5],[6,4]])z.pix(x,y,X);
  // Faustpolster in der Farbe des Hauses, zwei Lederschlaufen als Griff
  z.rect(-4,-2,9,6,D);z.rect(-3,-2,7,5,f.stoff);z.rect(-6,-1,13,1,f.leder);z.rect(-6,1,13,1,f.leder);z.rect(-6,2,13,1,D);for(const x of [-6,6])for(const y of [-1,1])z.pix(x,y,G)}
});
})();
