// NW307 Tar Net (Netz 2). Vorbild: Hanfnetze der Fischer, zum Schutz vor Fäulnis in heißen Kiefernteer getaucht und davon schwarz, schwer und steif. Hier war es zu viel: Der Teer zieht die Maschen zu runden Löchern zusammen, einige sind ganz verklebt, am Rand hängen Klumpen und erstarrte Fäden.
(function(){
// Maschen auf Wabenplätzen: [x, y, Lochgröße]; 0 = mit Teer verklebt. Der Rand folgt den Maschen, darum ausgebuchtet statt gerade.
const L=[[0,-13,2.5],[8,-14,2.8],[-4,-7,2.0],[3,-7,2.8],[11,-8,0],[18,-8,2.6],[0,0,2.2],[8,-1,2.9],[14,-1,2.8],[21,-1,2.3],[-4,7,2.2],[4,6,0],[11,6,2.9],[18,6,2.5],[1,13,2.7],[8,13,2.8],[14,13,0]],
 // erstarrte Fäden, vom Wurf nach außen gezogen: [x, y, Länge]
 T=[[10,-17,5],[20,-11,4],[24,-2,5],[21,8,4],[17,16,7],[7,17,5],[-1,17,8],[-2,-16,4]];
AT3ARSENALBILD.neu('nw307',{
 satz:'Sticks to the skin. Then it leaves, with the skin.',
 spitze:31,
 flaechen:[[-8,-22,40,49]],
 male(z,q){const R='#120e0c',B='#2d2420',M='#46382f',H='#77675a',G='#c2c6c8',W='#8c683c',V='#c69a5c';
  const kreis=(x,y,r,c)=>{for(let j=Math.floor(y-r);j<=y+r+1;j++)for(let i=Math.floor(x-r);i<=x+r+1;i++)if(Math.hypot(i-x,j-y)<=r+.3)z.pix(i,j,c)};
  const auf=(x,y)=>{let d=99;for(const c of L){const e=Math.hypot(x-c[0],y-c[1])-(c[2]?4.4:4.7);if(e<d)d=e}return d},loch=(x,y)=>{let d=99;for(const c of L)if(c[2]){const e=Math.hypot(x-c[0],y-c[1])-c[2];if(e<d)d=e}return d};
  for(let y=-20;y<=19;y++)for(let x=-10;x<=28;x++){const a=auf(x,y),i=loch(x,y);if(a>0||i<0)continue;
   // zäher Strang: am Rand schwarz, auf dem Rücken ein stumpfer Glanz von links oben
   const o=auf(x-1,y-1)>0,l=loch(x-1,y-1)<0,u=auf(x+1,y+1)>0||loch(x+1,y+1)<0;z.pix(x,y,o?H:l?M:u?R:B)}
  // Klumpen: verklebte Maschen und Knoten, rund mit Glanzpunkt
  for(const [x,y,r] of [[11,-8,3],[4,6,3],[14,13,3],[4,-3,1.4],[11,3,1.4],[17,3,1.4],[14,-4,1.4],[0,-10,1.4]]){kreis(x,y,r,R);kreis(x-.4,y-.4,r-1,B);if(r>2){z.line(x-2,y-2,x,y-3,H);z.pix(x-2,y-1,H);z.pix(x-1,y-2,G);z.pix(x+1,y+1,M)}else z.pix(x,y-1,H)}
  // hier schaut noch der Hanf heraus
  for(const [x,y] of [[-6,-4],[7,-10],[17,-12],[-7,4],[7,10],[21,3],[11,9]]){z.pix(x,y,V);z.pix(x+1,y,W);z.pix(x+1,y+1,W)}
  // Fäden mit Tropfen
  for(const [x,y,n] of T){const a=Math.atan2(y,x+10),c=Math.cos(a),d=Math.sin(a);z.line(x-c*2,y-d*2,x+c*n,y+d*n,R);z.line(x-c*3,y-d*3+1,x+c,y+d+1,R);const u=Math.round(x+c*n),v=Math.round(y+d*n);z.rect(u-1,v-1,3,3,R);z.pix(u-1,v-1,H);z.pix(u,v,B)}
  // Zugseil in der Faust: sauberer Hanf, damit die Hand wieder loskommt
  z.rect(-15,-2,11,5,'#2b2118');z.rect(-14,-1,9,3,W);for(let x=-14;x<-5;x+=3){z.pix(x,1,'#5e4426');z.line(x,0,x+1,-1,V)}z.rect(-17,-3,3,7,'#2b2118');z.rect(-16,-2,2,5,W);z.pix(-16,-2,V);z.line(-19,-3,-17,-1,W);z.line(-20,2,-17,1,W);z.line(-18,5,-16,3,W);z.rect(-6,-3,3,7,R);z.pix(-5,-2,H)}
});
})();
