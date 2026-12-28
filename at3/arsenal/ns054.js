// NS054 Damascus Dish (Rundschild 4+). Vorbild: Stahlschilde aus Persien und Nordindien (Sipar, Dhal, 17. bis 19. Jh.) aus gewässertem Tiegelstahl, mit eingelegtem Silber, vier Buckeln über den Griffnieten und Samtfutter.
// Die Silberwolken laufen hier bis in den Rand: der Umriss ist selbst eine Wolke aus sechs Ballen, wie ein Servierteller, den jemand zu ernst genommen hat.
(function(){
const T=Math.PI/3,
 // sechs Wolkenballen um die Schüssel, abwechselnd groß und klein: [x, y, Halbmesser]
 BALL=[0,1,2,3,4,5].map(i=>{const a=i*T-Math.PI/2,d=i%2?9.3:9.3;return[Math.cos(a)*d,Math.sin(a)*d,i%2?4:6.1]}),
 in_=(x,y)=>Math.hypot(x,y)<=9.6||BALL.some(([a,b,r])=>Math.hypot(x-a,y-b)<=r),
 // Schritte bis zum Rand (1 = Randpunkt)
 rand=(x,y)=>{for(let r=1;r<4;r++)for(const[a,b]of[[r,0],[-r,0],[0,r],[0,-r]])if(!in_(x+a,y+b))return r;return 4};
AT3ARSENALBILD.neu('ns054',{
 satz:'The clouds are silver. The rain is usually yours.',
 umriss:in_,
 vorn(z,q){const f=z.farben,M=['#39434b','#525f68','#75858e','#9babb2'],D='#1f262b',W='#f2f7f6',w9='#b9c8cc',G='#dca63e',L='#ffe69a',g='#8f601e';
  for(let y=-18;y<=18;y++)for(let x=-18;x<=18;x++){if(!in_(x,y))continue;const n=rand(x,y),l=x+y;
   if(n<=2){z.pix(x,y,l<-4?L:l>6?g:G);continue}
   // gewässerter Stahl: Wellen, die nach unten ziehen; die Wölbung hellt oben links auf und dunkelt unten rechts ab
   const v=Math.sin(y*1.25+Math.sin(x*.6+y*.15)*1.7)*.9-l*.075;z.pix(x,y,n===3&&l>2?M[0]:M[v>1.15?3:v>.25?2:v>-.8?1:0])}
  // Silberwolke: in jedem Ballen ein Bogen, dessen eines Ende sich nach innen einrollt; Schatten rechts unten
  for(const n of[0,1])BALL.forEach(([a,b,r],i)=>{const w0=i*T-Math.PI/2,R=r-3,p=(w,e)=>{const x=Math.round(a+Math.cos(w)*e),y=Math.round(b+Math.sin(w)*e);n?z.pix(x,y,x+y<-3?W:x+y<9?'#dbe6e6':w9):z.pix(x+1,y+1,'#2c353c')};
   for(let w=-1.9;w<=1.9;w+=.15)p(w0+w,R);if(i%2===0){for(let w=1.9;w<=4;w+=.2)p(w0+w,R-(w-1.9)*1.1)}});
  // vier Buckel auf Stoffrosetten in der Farbe des Hauses, Halbmond und Knopf in der Mitte
  for(const[x,y]of[[-4,-4],[4,-4],[-4,4],[4,4]]){z.rect(x-1,y-1,4,4,'#2c353c');z.rect(x-1,y-1,3,3,f.stoff);z.pix(x,y,L);z.pix(x-1,y-1,G)}
  z.kreis(0,0,3,D);z.kreis(0,0,2,G);z.pix(-1,-1,L);z.pix(0,-2,L);z.pix(-2,0,L);z.pix(1,1,g);z.pix(2,0,g);z.pix(0,2,g);z.pix(0,0,'#c7302f');z.pix(1,0,'#7e1a20')},
 hinten(z,q){const f=z.farben,S=f.stoff,D='#1f262b',G='#dca63e',g='#8f601e',R='#8e2a2c',H='#b8433e',X='#651c22';
  for(let y=-18;y<=18;y++)for(let x=-18;x<=18;x++){if(!in_(-x,y))continue;const n=rand(-x,y),l=x+y;
   // Stahlkante, Goldborte, gestepptes Samtfutter
   z.pix(x,y,n===1?'#75858e':n===2?(l<0?'#c9d5d8':'#8797a0'):n===3?(l<0?G:g):(x-y+60)%6===0||(x+y+60)%6===0?X:l<-7?H:R)}
  for(let y=-12;y<=12;y+=6)for(let x=-12;x<=12;x+=6)if(in_(-x,y)&&rand(-x,y)>3)z.pix(x,y,G);
  // Handkissen in der Farbe des Hauses, vier Ringe, zwei Griffschlaufen
  z.rect(-5,-5,11,11,D);z.rect(-4,-4,9,9,S);z.rect(-4,-4,9,1,G);z.rect(-4,4,9,1,g);
  for(const x of[-5,4]){z.rect(x-1,-6,4,13,D);z.rect(x,-5,2,11,f.leder);z.rect(x,-5,1,11,'#b07a4c');for(const y of[-6,6]){z.rect(x-1,y-1,4,3,D);z.rect(x,y,2,1,'#c9d5d8')}}}
});
})();
