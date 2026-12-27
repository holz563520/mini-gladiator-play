// NW048 Dimachaerus Edge (Gladius 2+). Vorbild: gerades Kurzschwert des Dimachaerus, der ohne Schild mit zwei Klingen kämpfte (Grabstein des Diodoros aus Amisos, Bronzestatuetten): schmal und leicht, eine lange Kehlung, Beingriff. Der eiserne Handbügel ist erfunden (kein Fund belegt ihn): Wer keinen Schild hat, will wenigstens seine Finger behalten.
// Der Bügel steht tiefer als eine Parierstange (Regel 9): genau an ihm erkennt man das Stück, dafür ist er nur 3 Bildpunkte dick.
AT3ARSENALBILD.neu('nw048',{
 satz:'One of a pair. The other one is still in somebody.',
 spitze:42,
 flaechen:[[11,-2,31,5]],
 male(z,q){const R='#1f2022',M='#9fabae',L='#c9d3d3',H='#f4f9f7',D='#566469',E='#5d666b',EH='#a9b4b8',ED='#363d42',K='#d9caa2',KH='#f7eed3',KD='#927c56',X='#5f4b2d',C='#8f2f28',CH='#c4564a';
  // Handbügel: Eisenband vom Knauf unter den Fingern hindurch zum Heft, mit einem Buckel in der Mitte
  const b=[[-11,3],[-10,6],[-7,8],[-3,9],[2,9],[6,8],[9,5]];for(let i=1;i<b.length;i++){const [x,y]=b[i-1],[u,v]=b[i],n=Math.max(Math.abs(u-x),Math.abs(v-y));for(let k=0;k<=n;k++)z.rect(Math.round(x+(u-x)*k/n)-1,Math.round(y+(v-y)*k/n)-1,3,3,R)}
  for(let i=1;i<b.length;i++)z.line(b[i-1][0],b[i-1][1],b[i][0],b[i][1],i<3||i>5?E:EH);
  z.rect(-2,8,3,4,R);z.rect(-2,9,2,2,EH);z.pix(-1,10,E);
  // Knauf: flache Eisenkugel mit Nietkopf
  z.poly([[-14,-1],[-12,-4],[-9,-4],[-7,-2],[-7,3],[-9,5],[-12,5],[-14,2]],R);z.poly([[-13,-1],[-12,-3],[-9,-3],[-8,-1],[-8,2],[-9,4],[-12,4],[-13,2]],E);z.line(-12,-2,-10,-3,EH);z.pix(-12,-1,EH);z.line(-12,3,-9,3,ED);z.pix(-14,0,EH);
  // Beingriff mit vier Fingerrillen, vorn ein roter Lederring
  z.rect(-7,-2,14,5,R);z.rect(-7,-1,13,3,K);z.line(-7,-1,5,-1,KH);z.line(-7,1,5,1,KD);for(const x of [-5,-2,1])z.line(x,-1,x,1,X);z.rect(4,-1,2,3,C);z.pix(4,-1,CH);z.pix(5,-1,CH);
  // Heft: knappes Eisenstück, geht unten in den Bügel über
  z.poly([[7,-5],[11,-5],[12,-3],[12,4],[10,7],[7,6]],R);z.poly([[8,-4],[10,-4],[11,-3],[11,3],[9,6],[8,5]],E);z.line(8,-4,8,5,EH);z.line(10,-2,10,3,ED);
  // Klinge: nur fünf Bildpunkte breit samt Rand, Schneiden gleichlaufend, lange Spitze
  z.poly([[11,-2],[34,-2],[42,0],[42,1],[34,3],[11,3]],R);
  z.rect(12,-1,24,3,M);z.rect(36,0,6,1,M);z.line(12,-1,35,-1,H);z.line(36,0,41,0,H);z.line(12,1,35,1,L);
  // eine lange dunkle Kehlung, vorn geteilt: der Grat der Spitze
  z.line(13,0,30,0,D);z.line(31,0,35,0,M);z.pix(12,2,R);
  // Strich an der Klinge: die Schwester trägt zwei
  z.pix(15,-1,C);z.pix(15,0,C);z.pix(15,1,C)}
});
