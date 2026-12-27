// NW111 Hittite Hand (Doppelaxt 3). Vorbild: bronzene Schaftlochäxte Anatoliens und Nordwestirans, 2. Jt. v. Chr. (Harvard Art Museums, Worcester 1950.4): die Tülle fasst den Stiel wie eine Hand, am Nacken stehen vier gegossene Finger mit Nägeln ab, gegenüber ein schmales, zur Schneide stark geschweiftes Blatt; vorn auf der Tülle ein zweites, kleines Halbmondblatt. Bronze mit grüner Patina in den Fugen.
AT3ARSENALBILD.neu('nw111',{
 satz:'Reaches out to people. Four fingers at a time.',
 spitze:36,
 flaechen:[[14,8,22,13],[31,-6,5,13],[14,-19,22,9]],
 male(z,q){const R='#24170e',W='#6d4a2c',V='#9a6e42',X='#432b18',B='#b57a38',H='#ffe6a6',L='#dba65a',D='#7a4a20',K='#4e2e15',P='#5f9a80',p='#3c6d5b',S='#efe2b8',T='#2f5f6b',t='#5b98a3';
  // Stiel: dunkles Hartholz, hinten Bronzeschuh, Wicklung aus blauem Wollband
  z.poly([[-17,-3],[-13,-3],[-12,-2],[33,-2],[33,3],[-12,3],[-13,4],[-17,4]],R);z.rect(-12,-1,45,3,W);z.rect(-12,-1,45,1,V);z.rect(-12,1,45,1,X);
  z.rect(-16,-2,3,5,B);z.rect(-16,-2,3,1,H);z.rect(-16,2,3,1,D);z.pix(-17,0,L);
  z.rect(-8,-2,13,5,R);for(let x=-7;x<4;x++)for(let y=-1;y<2;y++)z.pix(x,y,(x+y+20)%3===0?t:(x+y+20)%3===1?T:'#1f434d');z.rect(-8,-1,1,3,S);z.rect(4,-1,1,3,S);
  z.pix(9,0,X);z.pix(10,0,X);z.pix(13,1,V);
  // Blatt unten: schmaler Hals, zur Schneide weit geschweift
  z.poly([[21,3],[29,3],[29,9],[31,13],[36,17],[33,20],[27,22],[22,22],[16,20],[13,17],[18,13],[21,9]],R);
  z.poly([[22,3],[28,3],[28,9],[30,14],[34,17],[32,19],[27,21],[22,21],[17,19],[15,17],[19,14],[22,9]],H);
  z.poly([[22,3],[28,3],[28,9],[30,14],[33,17],[27,19],[22,19],[16,17],[19,14],[22,9]],B);
  z.line(22,4,22,9,L);z.line(21,10,18,15,L);z.line(23,5,23,10,L);z.line(27,4,27,9,D);z.line(28,10,30,14,D);z.line(18,17,31,17,D);z.line(25,6,25,14,D);z.line(24,6,24,14,L);
  z.rect(23,12,1,3,P);z.pix(26,11,P);z.pix(26,12,p);z.pix(29,15,p);z.pix(20,15,P);z.loch(20,20,2,1);z.pix(20,20,R);z.pix(20,19,R);
  // zweites Blatt vorn: kleiner Halbmond
  z.poly([[30,-3],[33,-7],[35,-6],[36,-3],[36,4],[35,7],[33,8],[30,4]],R);z.poly([[30,-2],[33,-5],[34,-5],[35,-3],[35,4],[34,6],[33,6],[30,3]],B);z.line(34,-5,34,5,H);z.line(35,-3,35,3,H);z.line(33,-4,33,4,L);z.line(32,-2,32,3,D);
  // Handrücken und vier Finger mit Knöcheln und Nägeln
  z.poly([[19,-3],[18,-8],[20,-10],[29,-10],[31,-8],[30,-3]],R);z.poly([[20,-3],[19,-7],[21,-9],[28,-9],[30,-7],[29,-3]],B);z.line(20,-7,20,-3,L);z.line(29,-7,28,-3,D);
  const F=[[19,-8,16,-12,14,-16],[22,-9,20,-14,20,-18],[26,-9,26,-14,26,-19],[29,-8,32,-12,33,-16]];
  for(const n of[2,1])for(const[a,b,c,d,e,f]of F)for(const[x0,y0,x1,y1]of[[a,b,c,d],[c,d,e,f]]){const k=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let i=0;i<=k;i++){const x=Math.round(x0+(x1-x0)*i/k),y=Math.round(y0+(y1-y0)*i/k);if(n===2)z.rect(x-1,y-1,4,3,R);else{z.pix(x,y,L);z.pix(x+1,y,B)}}}
  for(const[a,b,c,d,e,f]of F){z.pix(c,d,H);z.pix(c+1,d,D);z.pix(c+1,d+1,p);z.rect(e,f,2,2,S);z.pix(e+1,f+1,L);z.pix(a+1,b,D)}
  for(const x of[21,24,27]){z.pix(x,-8,K);z.pix(x,-7,p)}
  // Tülle: Daumen und Handballen umfassen den Stiel
  z.rect(17,-4,15,9,R);z.rect(18,-3,13,7,B);z.rect(18,-3,13,1,H);z.rect(18,3,13,1,D);z.line(18,-2,18,2,L);z.line(30,-2,30,2,D);
  z.poly([[20,3],[21,0],[25,-1],[28,0],[28,2],[24,2],[22,4]],R);z.line(21,2,22,1,L);z.line(23,0,26,0,L);z.line(23,1,26,1,B);z.pix(27,0,S);z.pix(27,1,S);z.pix(19,1,P);z.pix(19,2,p);z.pix(29,-1,p)}
});
