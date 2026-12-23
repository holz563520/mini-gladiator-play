// NS044 Viking Lime (Rundschild 1). Vorbild: Rundschild der Wikinger, etwa 80 bis 95 cm: sieben dünne Bretter Lindenholz nebeneinander, in zwei Farben geteilt, runder Eisenbuckel über dem Griffloch, hinten eine lange Griffleiste, Rand mit Rohhaut vernäht. Dünn und leicht, darum hier schon mit Axtkerben.
AT3ARSENALBILD.neu('ns044',{
 satz:'Seven thin boards. Six and a half, since Tuesday.',
 // größer als der Grundschild, dafür fehlen ein Brettende unten links und zwei Kerben
 umriss:(x,y)=>x*x+y*y<=198&&!(x>=-10&&x<=-6&&y>4+(x&1))&&!(y<-5&&x>=5&&x<=8-Math.floor((y+14)/3)*.6&&y<-6)&&!(x>10&&y>=2&&y<=5&&x-11>=Math.abs(y-3.5)),
 vorn(z,q){const f=z.farben,C='#e3d0a0',c='#c4a973',K='#f6e8c2',W='#b98f57',w='#8d6739',D='#5d4125',R='#d8c193',N='#6d5230',E='#8d979c',H='#d5dcdc',S='#525c62',X='#2f373c';
  z.rect(-15,-15,31,31,C);
  // geviertelt: oben links und unten rechts Ochsenblut, sonst heller Kalk; um den Buckel die Farbe des Hauses
  z.rect(-15,-15,16,16,'#9c3d2c');z.rect(1,1,15,15,'#84301f');
  // sieben Bretter: Fugen dunkel, daneben wenig Licht, blankes Holz nur, wo die Farbe abgeplatzt ist
  for(const x of [-11,-7,-3,2,6,10])z.line(x,-15,x,15,D);
  for(const [x,a,b] of [[-6,-9,-5],[-10,-4,-1],[-2,-11,-8]])z.line(x,a,x,b,'#bd5a42');
  for(const [x,a,b] of [[-5,-11,-9],[4,8,10],[8,2,3],[-9,-6,-5]])z.line(x,a,x,b,W);
  for(const [x,a,b] of [[-4,6,10],[5,-3,-1],[9,-7,-4],[0,8,11]])z.line(x,a,x,b,c);
  z.kreis(0,0,6,f.stoff);
  // Rohhautrand mit groben Stichen, links oben Licht
  for(let y=-15;y<=15;y++)for(let x=-15;x<=15;x++){const r=x*x+y*y;if(r>138)z.pix(x,y,x+y<-6?R:x+y>8?N:'#b0925f')}
  for(let i=0;i<16;i++){const a=i*Math.PI/8+.2;z.pix(Math.cos(a)*12.2,Math.sin(a)*12.2,D)}
  // frisches Holz in den Bruchstellen, ein Riss läuft weiter
  z.rect(-10,2,5,3,W);z.pix(-8,1,W);z.pix(-9,4,K);z.pix(-7,4,K);z.line(-8,-1,-8,2,D);
  z.line(5,-6,7,-6,W);z.line(5,-5,6,-5,K);z.line(5,-4,4,-1,D);z.rect(9,3,2,2,W);z.pix(8,3,D);
  // Eisenbuckel mit Flansch und vier Nieten
  z.kreis(0,0,5,X);z.kreis(0,0,4,S);z.kreis(0,0,3,E);z.kreis(-1,-1,1,H);z.pix(-1,-2,'#f4f8f6');z.pix(2,2,S);z.pix(1,2,S);z.pix(2,1,S);
  for(const [x,y] of [[-3,-3],[3,-3],[-3,3],[3,3]])z.pix(x,y,H)},
 hinten(z,q){const f=z.farben,W='#b08a56',V='#cda873',X='#7c5a33',D='#4e361f',R='#d8c193',N='#8a7045',M='#8d979c',S='#454e54';
  z.rect(-15,-15,31,31,W);
  for(const x of [-10,-6,-2,3,7,11]){z.line(x,-15,x,15,D);z.line(x+1,-14,x+1,14,V)}
  for(const [x,a,b] of [[-8,-8,-3],[-4,5,11],[5,-10,-6],[9,2,7],[0,8,13],[-12,-2,3]])z.line(x,a,x,b,X);
  for(let y=-15;y<=15;y++)for(let x=-15;x<=15;x++){const r=x*x+y*y;if(r>146)z.pix(x,y,x+y<-4?R:N)}
  // Griffloch, darüber die lange Leiste quer über alle Bretter, in der Mitte mit Leder umwickelt
  z.kreis(0,0,4,D);z.kreis(0,0,3,S);z.pix(-1,-2,M);
  z.rect(-13,-1,27,3,X);z.rect(-13,-1,27,1,V);z.rect(-13,1,27,1,D);
  z.rect(-3,-2,7,5,'#33231a');z.rect(-3,-1,7,3,f.leder);for(let x=-2;x<4;x+=2)z.line(x,-1,x,1,D);
  for(const x of [-11,-6,6,11])z.pix(x,0,M)}
});
