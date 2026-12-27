// NW265 Weighted Pilum (Wurfspieß 1+). Vorbild: beschwertes Pilum der Prätorianer, 1. Jh. (Cancelleria-Reliefs, Rom): zwischen Schaft und Eisen sitzt eine Kugel, vermutlich Blei, damit der kürzere Spieß härter einschlägt; davor ein kleiner vierkantiger Holzkegel mit Eisenzwinge, dann die dünne Stange mit Pyramidenspitze.
// Regel 9: Die Kugel misst 11, weil man genau an ihr dieses Pilum vom gewöhnlichen unterscheidet; Schaft und Stange bleiben dünn.
AT3ARSENALBILD.neu('nw265',{
 satz:'The lead is for penetration. Also for the bill.',
 spitze:47,
 flaechen:[[26,-3,21,7]],
 male(z,q){const R='#1f1a18',W='#8f5f38',V='#c4925a',X='#5f3d24',M='#a9b4b8',K='#eef4f5',D='#566167',B='#6f7885',L='#98a2ad',S='#4a515e',T='#343946',H='#cfd6db',G='#b98a3e',C='#efcd80',P='#3f4f63',Q='#6f849c';
  // Schaft: Esche, hinten ein stumpfer Bronzeschuh mit Ring
  z.rect(-23,-2,5,5,R);z.rect(-22,-1,4,3,G);z.line(-22,-1,-19,-1,C);z.pix(-22,1,'#7a5724');
  z.rect(-18,-2,28,5,R);z.rect(-18,-1,28,3,W);z.line(-18,-1,9,-1,V);z.line(-18,1,9,1,X);z.pix(-14,0,X);z.pix(-10,0,X);z.pix(-9,0,X);
  // Griff: blaugraues Garn, zwei Bindungen
  z.rect(-7,-2,14,5,R);z.rect(-7,-1,14,3,P);for(let x=-6;x<7;x+=2)z.line(x,1,x+1,-1,Q);z.rect(-7,-1,1,3,C);z.rect(6,-1,1,3,C);
  // vierkantiger Holzkegel vor der Kugel, zur Stange hin schmal, Eisenzwinge
  z.poly([[18,-3],[22,-3],[29,-2],[29,3],[22,4],[18,4]],R);z.poly([[18,-2],[22,-2],[28,-1],[28,2],[22,3],[18,3]],W);z.line(20,-2,26,-1,V);z.line(20,0,27,0,V);z.line(20,2,26,1,X);z.line(20,2,25,2,X);
  z.rect(26,-3,3,7,R);z.rect(27,-2,1,5,M);z.pix(27,-2,K);z.pix(27,2,D);
  // Bleikugel, umgossen, mit Gussnaht, Delle und eingeschlagener Zahl
  const r=[1,3,4,5,5,5,5,5,4,3,1];
  r.forEach((h,i)=>z.rect(9+i,-h,1,2*h+1,R));
  r.forEach((h,i)=>{const x=9+i,k=h-1;if(i===0||i===10)return;for(let y=-k;y<=k;y++){const s=(i-3)*(i-3)+(y+2)*(y+2);z.pix(x,y,s<4?H:s<14?L:s<29?B:s<44?S:T)}});
  z.line(14,-4,14,4,S);z.pix(14,-3,B);z.line(16,-1,17,1,T);z.line(18,-1,17,1,T);z.pix(10,3,T);z.pix(11,3,T);z.pix(11,2,L);
  // dünne Eisenstange
  z.rect(29,-1,12,3,R);z.line(29,0,41,0,M);for(const x of [30,31,36])z.pix(x,0,K);
  // Pyramidenspitze
  z.poly([[38,0],[39,-3],[41,-3],[47,0],[47,1],[41,4],[39,4]],R);z.poly([[39,0],[40,-2],[41,-2],[46,0],[46,1],[41,3],[40,3]],M);z.line(40,-2,45,0,K);z.line(40,2,43,1,D);z.pix(46,0,K)}
});
