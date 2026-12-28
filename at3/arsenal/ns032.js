// NS032 Dhal (Kleiner Rundschild 3+). Vorbild: indischer Dhal des 18. und 19. Jh. aus roher Nashorn- oder Hirschhaut, bis sie wie Horn durchscheint, gewölbt, der Rand nach außen gebogen und schmal vergoldet, vier Sternbuckel über den Ringen der Griffe, darüber oft ein goldener Halbmond; hinten Samtpolster und Stoffgriffe. Das Tragetuch aus Seide ist oben links geknotet und weht. Weil Licht durch die Haut fällt, sieht man das Polster von vorn als Schatten.
(function(){
const MX=1,rund=(x,y)=>Math.hypot(x-MX,y),
 // Tuch: Knoten und zwei Zipfel als Streckenzüge mit halber Breite
 ab=(x,y,a,b,c,d)=>{const u=c-a,v=d-b,s=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v)));return Math.hypot(x-a-u*s,y-b-v*s)},
 z1=(x,y)=>Math.min(ab(x,y,-6,-9,-9,-12),ab(x,y,-9,-12,-13,-11)-.2),z2=(x,y)=>Math.min(ab(x,y,-6,-8,-11,-5),ab(x,y,-11,-5,-12,0)-.2),
 tuch=(x,y)=>Math.min(z1(x,y),z2(x,y))<=1.5||Math.hypot(x+6,y+8)<=2.6;
function seide(z,s){const R='#b5302c',H='#e2604a',D='#74191c',G='#f0c14f';for(let y=-15;y<=6;y++)for(let x=-20;x<=-3;x++){if(!tuch(x,y))continue;const a=z1(x,y),b=z2(x,y),m=Math.min(a,b);
  z.pix(s*x,y,x<=-13||y>=0&&b<a?G:m<.5?((x-y+60)%5<2?D:R):b<a?(x<-10?H:D):y<-11?H:D)}
 z.rect(s*-6-1,-9,3,3,R);z.pix(s*-6-1,-9,H);z.pix(s*-6,-9,H);z.pix(s*-6+1,-7,D)}
AT3ARSENALBILD.neu('ns032',{
 satz:'So fine you can see the sword coming.',
 umriss:(x,y)=>rund(x,y)<=9.3||tuch(x,y),
 vorn(z,q){const f=z.farben,A='#c9822f',L='#efb04c',H='#ffd986',B='#96551f',D='#673516',G='#e8bc52',g='#fff0a8',k='#8f6322';
  seide(z,1);
  // Horn: dunkel, wo das Licht auftrifft, hell, wo es unten rechts durchscheint
  for(let y=-10;y<=10;y++)for(let x=-9;x<=12;x++){const X=x-MX,r=Math.hypot(X,y),l=X+y,n=Math.sin(x*.9+y*.5)+Math.sin(y*1.1-x*.4);if(r>10)continue;
   z.pix(x,y,r>7.8?(l<-5?g:l>7?k:G):r>7?D:r<5.2&&Math.abs(X)<4&&Math.abs(y)<4?(n>.9?A:B):l>7?H:l>3.5?(n>1.1?H:L):l>-2?(n>1?L:A):l<-8?A:n<-1?D:B)}
  // Glanzlicht auf der Wölbung
  z.line(-3,-5,-1,-6,'#fff6dd');z.pix(-4,-4,H);
  // vier Sternbuckel, kleiner Halbmond oben, Blüte in der Farbe des Hauses
  for(const[x,y]of[[-2,-3],[5,-3],[-2,4],[5,4]]){z.rect(x-1,y-1,3,3,k);for(const[a,b]of[[0,-1],[-1,0],[1,0],[0,1]])z.pix(x+a,y+b,G);z.pix(x,y,g);z.pix(x-1,y-1,g);z.pix(x+1,y+1,D)}
  z.pix(0,-7,G);z.pix(1,-6,G);z.pix(2,-6,G);z.pix(3,-7,G);
  z.rect(1,0,2,2,f.stoff);z.pix(1,-1,G);z.pix(3,1,G);z.pix(0,0,G);z.pix(2,2,G)},
 hinten(z,q){const f=z.farben,A='#b8752e',L='#e3a548',B='#8a4e1e',D='#5a2f15',G='#e8bc52',k='#8f6322',V='#2f6b4c',v='#4b9068',u='#1c4231';
  // innen hohl: das Licht kommt jetzt von vorn durch die Haut
  for(let y=-10;y<=10;y++)for(let x=-12;x<=9;x++){const X=x+MX,r=Math.hypot(X,y),l=X+y,n=Math.sin(x*.9-y*.5)+Math.sin(y*1.1+x*.4);if(r>10)continue;z.pix(x,y,r>7.8?(l<0?k:G):r>7?D:l<-4?B:n>1?L:l>5?L:A)}
  // grünes Samtpolster mit Naht, vier Ringe, zwei Griffe aus rotem Stoff
  z.rect(-6,-5,10,11,u);z.rect(-5,-4,8,9,V);z.line(-5,-4,2,-4,v);z.line(-5,-4,-5,4,v);for(const[x,y]of[[-3,-2],[0,-2],[-3,2],[0,2],[-1,0]])z.pix(x,y,v);
  for(const x of[-5,1]){z.rect(x,-5,3,11,'#5a1616');z.rect(x,-4,2,9,'#b5302c');z.line(x,-4,x,4,'#e2604a');for(const y of[-6,5]){z.rect(x,y,3,2,k);z.pix(x,y,G);z.pix(x+1,y,G)}}
  seide(z,-1)}
});
})();
