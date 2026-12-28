// NS016 Pavese Fist (Buckler 5+). Vorbild: italienischer Faustschild des 16. Jh. (Metropolitan Museum: trapezförmige Stahlplatte, in der Mitte ein gewölbter Grat wie bei der großen Pavese, aufgenietete Stäbe fangen die Klinge, Griff in der Höhlung des Grats) und italienische Schilde mit angesetzter Schwertklinge (Laternenschild). Die Klinge sitzt an der Kante zum Gegner, Schneide nach außen, Spitze über dem Rand.
(function(){
// Umriss in ganzen Punkten, weil Nahaufnahmen auch dazwischen fragen. Klinge je Zeile −15 … 10: [innen, außen]
const K=[[7,7],[7,8],[6,8],[6,9],[6,9],[6,10],[6,10],[6,10],[6,10],[6,10],[6,10],[6,10],[6,10],[6,10],[5,10],[5,10],[5,9],[5,9],[5,9],[4,9],[4,8],[4,8],[5,8],[5,7],[6,7],[6,6]];
const platte=(x,y)=>y>=-5&&y<=6&&Math.abs(x)<=6-Math.floor((y+5)/5)&&!(x<-5&&y===-5),klinge=(x,y)=>{const k=K[y+15];return !!k&&x>=k[0]&&x<=k[1]};
const drin=(x,y)=>{x=Math.round(x);y=Math.round(y);return platte(x,y)||klinge(x,y)};
const M='#83939b',L='#bccbd0',H='#f7fcfb',D='#51626b',X='#1f292f',G='#d3a042',C='#ffe59a',S='#805719';
AT3ARSENALBILD.neu('ns016',{
 satz:'One side blocks, one side shaves. Read the manual first.',
 umriss:drin,
 vorn(z,q){const f=z.farben;
  // Klinge: matter Rücken, Hohlkehle, blanke Schneide mit zwei Scharten
  for(let y=-15;y<=10;y++)for(let x=4;x<=10;x++)if(klinge(x,y)){const r=K[y+15][1]-x;z.pix(x,y,r===1?H:r===2?L:r===3?D:M)}
  z.pix(9,-3,D);z.pix(8,4,D);z.pix(7,-13,H);z.pix(7,-12,H);
  // Platte, seitlich leicht gewölbt: links Licht, zur Klinge hin Schatten
  for(let y=-5;y<=6;y++)for(let x=-6;x<=5;x++)if(platte(x,y))z.pix(x,y,x<-4?L:x<-2?(y<0?L:M):x>4?X:x>2?(y<1?M:D):M);
  // Grat der Pavese: Schatten, Rundung, geätztes Goldband mit Wappenraute
  z.rect(-2,-5,1,12,D);z.rect(2,-5,1,12,D);z.rect(-1,-5,3,12,G);z.rect(-1,-5,1,12,C);z.rect(1,-5,1,12,S);for(const y of[-3,4])z.pix(0,y,S);
  z.rect(-1,-1,3,3,f.stoff);z.pix(-1,-1,C);z.pix(1,-1,S);z.pix(-1,1,G);z.pix(1,1,S);
  // Fangstäbe vor der Fläche, werfen Schatten, enden in Nietköpfen
  for(const y of[-3,3]){z.line(-4,y+1,-3,y+1,D);z.line(-4,y,-3,y,H);z.pix(-4,y,C);z.line(3,y+1,4,y+1,X);z.pix(3,y,L);
   // Messinglasche über dem Rücken der Klinge
   const x=4;z.rect(x,y-1,4,3,X);z.rect(x,y-1,3,2,G);z.pix(x,y-1,C);z.pix(x+1,y-1,C);z.pix(x+1,y,S)}},
 hinten(z,q){const f=z.farben,W='#7d4a30',V='#a3674a',R='#5c3622',E='#2c1810';
  for(let y=-15;y<=10;y++)for(let x=4;x<=10;x++)if(klinge(x,y)){const r=K[y+15][1]-x;z.pix(-x,y,r===1?H:r===2?M:r===3?L:D)}
  // Lederfutter mit Stahlrand, Naht aus hellem Garn
  for(let y=-5;y<=6;y++)for(let x=-5;x<=6;x++)if(platte(-x,y)){const c=y===-4||y===5;z.pix(x,y,x>4?D:c?((x+40)%2?'#d9b77d':R):x<-2?V:x>3?R:W)}
  // Höhlung des Grats
  z.rect(-2,-4,5,10,E);z.rect(-1,-4,3,10,'#20282d');z.rect(-1,-4,1,10,'#39454c');
  // Griff quer in der Höhlung, von zwei Stahlbändern gehalten
  z.rect(-4,-1,9,4,E);z.rect(-4,-1,9,3,f.leder);z.line(-4,-1,4,-1,'#c08a56');for(const x of[-1,1])z.line(x,0,x,1,'#4a2e1c');
  for(const x of[-4,3]){z.rect(x,-2,2,5,D);z.rect(x,-2,1,5,L);z.pix(x,-2,H)}
  // vernietete Laschen der Klinge
  for(const y of[-4,4]){z.rect(-7,y-1,4,2,G);z.line(-7,y-1,-5,y-1,C);z.pix(-5,y,S)}}
});
})();
