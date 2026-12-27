// NW069 Schiavona (Langschwert 2+). Vorbild: Schiavona, Korbschwert der dalmatinischen Garde von Venedig, 16. und 17. Jh.: gerade, zweischneidige Klinge mit zwei schmalen Hohlkehlen, vor den Fingern ein Korb aus schräg gestellten Eisenspangen in zwei Reihen, Knauf aus Messing in Form eines eckigen Katzenkopfs.
// Regel 9: Der Korb reicht 12 Bildpunkte unter den Griff, weil man die Schiavona genau daran erkennt; er ist durchbrochen, damit er leicht bleibt.
AT3ARSENALBILD.neu('nw069',{
 satz:'A cage for the hand. The rest of him gets out.',
 spitze:50,
 flaechen:[[14,-3,36,7]],
 male(z,q){const R='#1f2125',M='#a6b2b7',L='#ccd6d9',H='#f3f9f8',D='#5d6b72',K='#7d8b91',I='#87949a',J='#d3dde0',X='#454f56',B='#b8862f',C='#f6d987',T='#75501c',W='#4b2b2a',V='#824a40';
  // Klinge: Schneiden fast gleichlaufend, kurze Spitze, ein Schliff heller Fase
  z.poly([[12,-3],[40,-3],[46,-1],[50,0],[50,1],[46,2],[40,4],[12,4]],R);z.poly([[12,-2],[40,-2],[46,0],[49,0],[49,1],[46,1],[40,3],[12,3]],M);
  z.line(13,-2,40,-2,H);z.line(41,-1,45,-1,H);z.line(46,0,48,0,H);z.line(13,2,40,2,D);z.line(41,1,46,1,D);
  z.line(15,-1,32,-1,D);z.line(15,1,32,1,K);z.line(13,0,44,0,L);
  // Wolfsmarke aus Messing, zwei Scharten
  z.pix(35,0,B);z.pix(36,0,B);z.pix(37,1,B);z.pix(37,-1,B);z.pix(28,-3,R);z.pix(28,-2,K);z.pix(22,3,R);z.pix(22,2,K);
  // Griff: dunkles Leder mit Messingdraht
  z.rect(-9,-2,19,5,R);z.rect(-9,-1,18,3,W);for(let x=-8;x<8;x+=3){z.line(x,1,x+2,-1,V);z.pix(x+2,1,B)}
  // Korb: Rand als Band, dahinter zwei Reihen Spangen, erst schräg vor, dann schräg zurück; dazwischen Luft
  for(let x=-10;x<=13;x++){const u=(x-2)/12.2,k=Math.round(12.6*Math.sqrt(Math.max(0,1-u*u*u*u)));
   for(let y=3;y<=k;y++){const n=k-y,mitte=y===7;let f=null;
    if(n===0||x===-10||x===13)f=R;else if(n===1)f=J;else if(n===2)f=I;else if(mitte)f=K;
    else{const d=y<7?((x-y)%5+5)%5:((x+y)%5+5)%5;f=d===0?J:d===1?I:d===2?R:null}
    if(f)z.pix(x,y,f)}}
  // Bügel läuft vorn am Knauf aus
  z.poly([[-12,2],[-8,2],[-7,5],[-9,7],[-11,5]],R);z.line(-10,3,-9,5,J);z.line(-9,3,-8,5,I);
  // Parierstange: gerade, schlank, oben ein kleiner Haken nach hinten
  z.poly([[8,-6],[11,-8],[14,-6],[14,4],[9,4],[9,-4]],R);z.rect(10,-6,3,10,I);z.line(10,-6,10,3,J);z.line(12,-5,12,3,X);z.line(9,-6,11,-7,J);
  // Katzenkopf: eckig, zwei Ohren nach hinten, in der Mitte der Buckel
  z.poly([[-18,-5],[-15,-4],[-12,-4],[-9,-3],[-9,4],[-12,5],[-15,5],[-18,6],[-17,3],[-17,-2]],R);z.poly([[-17,-4],[-15,-3],[-12,-3],[-10,-2],[-10,3],[-12,4],[-15,4],[-17,5],[-16,2],[-16,-1]],B);
  z.pix(-17,-4,C);z.line(-16,-3,-12,-3,C);z.line(-16,-2,-16,1,C);z.line(-15,4,-11,3,T);z.pix(-17,4,T);z.rect(-14,-1,3,3,T);z.rect(-14,-1,2,2,C)}
});
