// NS007 Hungarian Hand (Buckler 2). Vorbild: der „ungrische Schilt“ der Fußkämpfer im Gladiatoria-Fechtbuch, Mitte 15. Jh.: kleine rechteckige Handtartsche, die Oberkante zu beiden Ecken hochgezogen, an der Unterkante ein kurzer Dorn zum Zustoßen; hier aus Stahl, mit getriebenen Kehlen von oben nach unten und Messingrand.
(function(){
// Oberkante je Spalte (Ecken hochgezogen), Dorn unten in der Mitte
const O=x=>-5-Math.round((Math.abs(x)/7)**2.1*5),platte=(x,y,r=0)=>Math.abs(x)<=7-r&&y<=7-r&&y>=O(x)+r,dorn=(x,y)=>y>7&&y<=12&&Math.abs(x)<=(12-y)*.55;
AT3ARSENALBILD.neu('ns007',{
 satz:'Covers one hand. Budget for the other one.',
 umriss:(x,y)=>platte(x,y)||dorn(x,y),
 vorn(z,q){const f=z.farben,M='#8d9aa0',L='#c6d1d4',H='#f6fbfa',D='#566369',X='#2f393e',G='#c2923f',C='#f0d184',S='#7d5722';
  // Kehlen: heller Grat, dahinter Schatten, dann die Rundung; oben heller, unten matter
  for(let x=-7;x<=7;x++)for(let y=O(x);y<=7;y++){const k=(x+9)%3;z.pix(x,y,k===0?(y<-1?H:L):k===1?(y>4?X:D):y<-3?L:M)}
  // Messingrand oben, der Kurve nach, und unten als Leiste; Nägel in den Ecken
  for(let x=-7;x<=7;x++){z.pix(x,O(x)+1,x<0?C:G);z.pix(x,O(x)+2,X);z.pix(x,6,x<0?G:S);z.pix(x,5,x<0?C:G)}
  for(const x of [-6,6])z.pix(x,5,'#fff3cf');
  // Dorn an der Unterkante
  for(let y=8;y<=12;y++)for(let x=-2;x<=2;x++)if(dorn(x,y))z.pix(x,y,x<0?H:x>0?D:L);
  // Faustbuckel, in der Farbe des Hauses unterlegt
  z.kreis(0,0,3,X);z.kreis(0,0,2,f.stoff);z.kreis(0,0,1,M);z.pix(-1,0,L);z.pix(0,-1,L);z.pix(0,0,H);z.pix(1,1,X)},
 hinten(z,q){const f=z.farben,W='#8a5c3b',V='#ab7851',X='#4a2f1e',M='#7d8a90',D='#4c585e',L='#b3bfc3';
  // Lederfutter, die Kehlen drücken sich durch; Stahlrand umgebördelt
  for(let x=-7;x<=7;x++)for(let y=O(x);y<=7;y++){const k=(x+9)%3;z.pix(x,y,platte(x,y,1)?(k===0?X:k===2?V:W):x+y<0?L:D)}
  for(let y=8;y<=12;y++)for(let x=-2;x<=2;x++)if(dorn(x,y))z.pix(x,y,x<0?L:x>0?D:M);
  z.rect(-1,5,3,3,D);z.pix(0,6,L);for(const x of [-5,5]){z.pix(x,-6,L);z.pix(x,5,L)}
  // Höhlung für die Faust, Griff quer, zwei Eisenlaschen
  z.kreis(0,0,3,'#2b1c12');z.kreis(0,0,2,'#20262a');z.rect(-5,-1,11,3,'#33231a');z.rect(-5,-1,11,2,f.leder);for(const x of [-2,0,2])z.pix(x,-1,V);for(const x of [-6,5]){z.rect(x,-2,2,5,D);z.pix(x,-2,L);z.pix(x,1,M)}}
});
})();
