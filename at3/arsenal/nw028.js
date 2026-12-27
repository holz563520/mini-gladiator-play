// NW028 Baselard Long (Kurzschwert 2+). Vorbild: Basler Kurzschwert, Schweiz um 1400: Griff wie ein großes I aus einem Stück Wurzelholz, der hintere Balken länger als der vordere und beide leicht gebogen, mit Messing eingefasst und vernietet; dreieckige Klinge mit scharfem Mittelgrat.
// Regel 9: Der hintere Balken ist 15 lang, weil man den Baselard nur am I erkennt; beide Balken bleiben dafür nur 5 dick.
AT3ARSENALBILD.neu('nw028',{
 satz:'Neutral in every war. Not in any tavern.',
 spitze:38,
 flaechen:[[13,-4,25,9]],
 male(z,q){const R='#1f1a17',W='#7d4a28',V='#aa6f3f',X='#4e2b17',N='#8f5a33',B='#bd8f3c',C='#f2d68c',S='#7e5a22',M='#93a3aa',L='#bccbcf',H='#f2f9f8',D='#5a6a72',K='#3b484f',T='#74868e';
  // Klinge: lang gezogenes Dreieck, oben hell, unten im Schatten, Grat auf der Achse
  z.poly([[10,-4],[17,-4],[32,-2],[38,0],[38,1],[32,3],[17,5],[10,5]],R);
  z.poly([[11,-3],[18,-3],[32,-1],[37,0],[37,1],[11,1]],L);z.poly([[11,0],[37,0],[37,1],[32,2],[18,4],[11,4]],T);
  z.line(12,-3,18,-3,H);z.line(19,-2,29,-1,H);z.line(12,3,18,3,M);z.line(19,2,29,1,M);z.line(13,0,36,0,K);z.line(13,-1,30,-1,M);z.line(30,0,37,0,H);
  // Schmiedemarke und zwei Scharten
  z.pix(16,-2,B);z.pix(17,-1,B);z.pix(18,-2,B);z.pix(26,2,D);z.pix(22,-2,D);
  // Mittelstück des I: schlank, mit drei Messingnieten
  z.rect(-9,-2,18,5,R);z.rect(-9,-1,18,3,W);
  z.line(-8,-1,6,-1,V);z.line(-7,1,6,1,X);z.line(-3,0,3,0,N);
  for(const x of[-5,0,5]){z.pix(x,0,C);z.pix(x,1,S)}
  // Balken: Holzkern, außen ein Messingband, leicht von der Hand weg gebogen
  const balken=(x,h,s)=>{for(let y=-h;y<=h;y++){const b=Math.round(y*y/(h*h)*2)*s,e=Math.abs(y)===h;z.rect(x+b-(e?1:2),y,e?3:5,1,R)}
   for(let y=1-h;y<h;y++){const b=Math.round(y*y/(h*h)*2)*s,a=x+b,u=s>0?1:-1;z.pix(a,y,y<0?V:W);z.pix(a-u,y,y<0?N:X);z.pix(a+u,y,y<-2?C:y<3?B:S)}};
  balken(-11,7,-1);balken(9,6,1);
  // Niete in den Balkenenden
  for(const y of[-4,4]){z.pix(-12,y,C);z.pix(9,y,C)}}
});
