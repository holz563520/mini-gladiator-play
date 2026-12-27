// NW299 Raven's Invoice (Wurfaxt 6++). Erfunden, eine Flügelaxt ist nicht belegt. Angelehnt nur an die Rolle des Raben als Bote in der nordischen Dichtung und an das Rabenbanner der Wikinger (9. bis 11. Jh.), dessen Aussehen niemand kennt: ein Flügel aus schwarzem Stahl, fünf Schwungfedern mit Silberkielen, am Stiel ein Zettel mit rotem Siegel, die Rechnung.
AT3ARSENALBILD.neu('nw299',{
 satz:'Itemised: one throat, one funeral, delivery included.',
 spitze:33,
 flaechen:[[22,4,11,23],[6,13,16,15]],
 male(z,q){const R='#07090d',E='#1c222c',e='#323d4d',b='#53688a',W='#ffffff',H='#e8f1f6',L='#b3c3cf',M='#7f909d',D='#4d5a66',P='#ecdcae',p='#b79a63',r='#b3202a',o='#ef6a62',V='#2b2040',v='#57437d';
  // Stiel: Mooreiche, Silberringe, Griff mit violettem Leder
  z.rect(-14,-2,36,5,R);z.rect(-13,-1,34,3,'#2a2422');z.line(-13,-1,20,-1,'#5b4d45');
  z.rect(-8,-1,12,3,V);for(let x=-8;x<3;x+=3){z.line(x,1,x+2,-1,v);z.pix(x+1,0,M)}
  for(const x of[-10,4]){z.rect(x-1,-2,4,5,R);z.rect(x,-2,2,5,L);z.pix(x,-2,W);z.line(x,2,x+1,2,D)}
  // Knauf: drei Silberkrallen um eine schwarze Perle
  z.poly([[-20,-1],[-18,-4],[-13,-4],[-13,5],[-18,5],[-20,2]],R);z.rect(-18,-1,4,3,E);z.pix(-17,-1,b);z.line(-14,-3,-18,-3,H);z.pix(-19,-2,L);z.line(-14,4,-18,4,M);z.pix(-19,3,M);z.line(-14,0,-16,0,L);
  // Federn: Fuß, Richtung, Länge, halbe Breite; jede liegt über der nächsten
  const feder=(X,Y,g,l,w,F)=>{const a=g*Math.PI/180,co=Math.cos(a),si=Math.sin(a),f=(x,y)=>{const u=(x-X)*co+(y-Y)*si,t=u/l,c=(x-X)*-si+(y-Y)*co+t*t*1.6;return u>=0&&t<=1&&Math.abs(c)<=w*Math.min(1,(1-t)*3.2)+.15?[t,c]:0};
   for(let y=-8;y<=36;y++)for(let x=-4;x<=33;x++){const k=f(x,y);if(!k){if(f(x+1,y)||f(x-1,y)||f(x,y+1)||f(x,y-1))z.pix(Math.min(x,32),y,R);continue}z.pix(x,y,Math.abs(k[1])<.5?F[0]:k[0]>.86?F[1]:k[1]>0?F[2]:F[3])}};
  // Schwungfedern: hängen vom Flügelbug zur Hand hin, die äußeren am längsten; die nahe am Stiel liegen obenauf
  for(const[X,Y,g,l]of[[27,18,155,20],[28,15,161,21],[27,12,167,18],[26,9,173,14],[25,6,178,9]])feder(X,Y,g,l,2.2,[L,W,E,e]);
  // Deckfedern: kurz, blankes Silber
  for(const[X,Y,g,l]of[[28,18,155,9],[29,15,163,9.5],[28,11.5,171,8.5],[27,8,178,7]])feder(X,Y,g,l,1.7,[W,H,M,L]);
  // Flügelbug: schwarzer Stahl als Schneide, vom Stiel im Bogen zur Spitze
  z.poly([[16,-3],[19,-5],[25,-5],[30,-2],[33,4],[33,12],[32,17],[29,22],[25,26],[26,21],[28,16],[28,11],[26,7],[22,4],[17,3]],R);
  z.poly([[17,-2],[20,-4],[25,-4],[29,-1],[32,5],[32,12],[31,17],[28,21],[27,22],[28,19],[29,16],[29,11],[27,6],[23,3],[18,2]],E);
  z.line(20,-4,25,-4,b);z.line(25,-4,29,-1,b);z.line(29,-1,31,4,H);z.line(31,5,31,12,W);z.line(31,13,30,17,W);z.line(30,18,27,22,H);z.line(28,1,30,6,b);z.line(30,7,30,11,b);z.line(30,12,29,16,b);z.line(18,-1,24,-1,e);
  // Dorn im Nacken, drei Silbernieten
  z.poly([[19,-4],[17,-11],[22,-8],[25,-4]],R);z.poly([[20,-5],[18,-10],[21,-7],[23,-4]],e);z.line(18,-10,20,-5,L);
  for(const[x,y]of[[20,0],[23,0],[26,2]]){z.rect(x,y,2,2,L);z.pix(x,y,W);z.pix(x+1,y+1,D)}
  // die Rechnung: Zettel an einer Schnur, mit Siegel
  z.line(7,2,7,5,p);z.poly([[3,5],[10,5],[10,13],[8,12],[6,14],[3,13]],R);z.poly([[4,6],[9,6],[9,12],[8,11],[6,12],[4,12]],P);z.line(5,7,7,7,p);z.line(5,9,7,9,p);z.rect(7,10,3,3,r);z.pix(7,10,o)}
});
