// NW252 Nodachi Saw (Zweihänder 3+). Vorbilder: japanisches Feldschwert (Nodachi) und die Klingen mit Sägerücken des 17. Jh., mit denen Pioniere auch Pfähle sägten: lange, kaum gebogene Klinge, unten scharf, oben große Sägezähne, die zur Hand hin zeigen und beim Zurückziehen reißen; Griff mit schwarzem Rochen und rotem Band, eckiges Stichblatt aus Eisen.
AT3ARSENALBILD.neu('nw252',{
 satz:'It cuts on the way in. It saws on the way out.',
 spitze:55,
 flaechen:[[12,-8,43,16]],
 male(z,q){const R='#17181d',M='#8d9aa3',L='#b9c6cc',H='#f5faf8',D='#4c5963',K='#6c7a84',B='#b98d42',G='#f0d083',N='#8e2a2c',NH='#c65a50',ND='#521518',W='#2c2a30',O='#7d4a34';
  // Mittellinie: ein sehr flacher Bogen, Spitze auf der Achse
  const y0=x=>x<10?Math.round(x*.06):Math.round(.6+2*Math.sin(Math.PI*(x-10)/45)-.6*(x-10)/45);
  // Sägezähne auf dem Rücken: steile Kante hinten, lange Flanke vorn
  const Z=[];for(let x=16;x<46;x+=5)Z.push(x);
  for(const x of Z){const y=y0(x+1);z.poly([[x-2,y-1],[x-2,y-7],[x,y-7],[x+5,y-2],[x+5,y]],R)}
  // Klinge
  const o=x=>x<46?-2:x<50?-1:0,u=x=>x<47?3:x<51?2:x<53?1:0;
  for(let x=10;x<55;x++){const y=y0(x);z.rect(x,y+o(x)-1,1,u(x)-o(x)+(x>53?2:3),R)}
  for(const x of Z){const y=y0(x+1);z.poly([[x-1,y-1],[x-1,y-6],[x,y-6],[x+4,y-2],[x+4,y]],M);z.line(x-1,y-6,x-1,y-3,H);z.line(x,y-5,x+3,y-2,L)}
  for(let x=10;x<54;x++){const y=y0(x),a=o(x),b=u(x);for(let i=a;i<=b;i++)z.pix(x,y+i,i===b?H:i===b-1?(x%7<4?H:L):i===b-2?L:i===a?(x>45?H:K):M)}
  // Kehle, dunkel, mit eingelegtem Messingdraht am Anfang; Rost und ein Rest in den Zahnlücken
  for(let x=14;x<42;x++)z.pix(x,y0(x),x<20?(x%2?G:B):D);
  for(const x of [24,34,39])z.pix(x-3,y0(x)-3,O);z.pix(20,y0(20)-2,O);z.pix(30,y0(30)-2,O);
  z.line(47,y0(47)-1,48,y0(48)+2,K);z.pix(54,0,H);
  // Griff: lang, schwarzer Grund, rotes Band in Rauten
  z.rect(-19,-2,28,5,R);z.rect(-19,-1,27,3,N);for(let x=-18;x<7;x+=5){z.rect(x,0,3,1,W);z.pix(x+1,-1,W);z.pix(x+1,1,W);z.pix(x+1,0,G);z.line(x+3,-1,x+4,-1,NH);z.line(x+3,1,x+4,1,ND)}
  z.rect(-21,-3,4,7,R);z.rect(-20,-2,2,5,D);z.line(-20,-2,-19,-2,L);z.pix(-20,1,B);
  // Bandende hängt aus der Kappe
  z.poly([[-20,3],[-17,3],[-18,6],[-17,9],[-20,10],[-21,6]],R);z.line(-19,3,-20,6,NH);z.line(-20,6,-19,8,N);z.line(-18,4,-19,6,N);
  // Stichblatt: eckig, Eisen, Messingrand; davor die Zwinge
  z.rect(10,-3,3,7,R);z.rect(11,-2,2,5,B);z.line(11,-2,12,-2,G);
  z.rect(7,-6,4,13,R);z.rect(8,-5,2,11,K);z.line(8,-5,8,5,L);z.pix(8,-5,G);z.pix(9,-5,B);z.pix(8,5,B);z.pix(9,5,B);z.pix(9,-3,R);z.pix(9,3,R)}
});
