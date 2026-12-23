// NW184 Dory (Speer 1). Vorbild: Stoßspeer der griechischen Hopliten, 6.–4. Jh. v. Chr.: breites eisernes Lorbeerblatt mit Mittelgrat an langer Tülle, Eschenschaft mit Lederwicklung, hinten der Sauroter („Echsentöter“): langer vierkantiger Bronzestachel mit Ringkragen.
AT3ARSENALBILD.neu('nw184',{
 satz:'The back end is for whoever is still complaining.',
 spitze:52,
 flaechen:[[28,-7,24,15]],
 male(z,q){const R='#241d18',W='#a8763f',V='#dcb070',S='#714b27',M='#9ba7ab',H='#f1f7f6',D='#566369',K='#788589',B='#b9812f',G='#f0cd73',N='#7a4d1c',L='#4d2a20',P='#8d5a3c',T='#b8443a';
  // Schaft: helle Esche
  z.rect(-13,-2,37,4,R);z.rect(-13,-1,37,2,W);z.line(-13,-1,23,-1,V);for(const x of [10,15])z.line(x,0,x+3,0,S);
  // Sauroter: Tülle, Ringkragen, dann der lange Vierkant
  z.poly([[-23,0],[-19,-2],[-15,-3],[-14,-3],[-14,3],[-15,3],[-19,2],[-23,1]],R);
  for(let x=-22;x<-14;x++){const h=x<-20?0:x<-17?1:2;for(let y=-h;y<=h;y++)z.pix(x,y,y<0?G:y===0?B:N)}z.line(-20,0,-15,0,G);
  z.rect(-15,-4,4,8,R);z.rect(-14,-3,2,6,B);z.rect(-14,-3,2,2,G);z.rect(-14,2,2,1,N);
  z.rect(-11,-3,5,6,R);z.rect(-11,-2,4,4,B);z.rect(-11,-2,4,1,G);z.rect(-11,1,4,1,N);
  // Griff: dunkles Leder, kreuzweise gebunden, rote Enden
  z.rect(-7,-3,15,6,R);z.rect(-6,-2,13,4,L);for(let x=-5;x<6;x+=3){z.line(x,1,x+2,-2,P)}z.rect(-7,-2,1,4,T);z.rect(7,-2,1,4,T);
  // Tülle mit Niet
  z.poly([[19,-3],[24,-3],[29,-2],[29,2],[24,3],[19,3]],R);z.rect(20,-2,4,4,K);z.rect(24,-1,6,2,K);z.line(20,-2,23,-2,H);z.line(24,-1,29,-1,M);z.line(20,1,23,1,D);z.pix(22,0,G);
  // Blatt: breit wie Lorbeer, größte Breite hinten, gerade auf der Achse endend
  const HW=[2,3,4,5,6,6,6,6,6,6,5,5,5,4,4,4,3,3,3,2,2,1,1,0];
  HW.forEach((h,i)=>{const x=28+i;z.rect(x,-h,1,2*h+1,R)});
  HW.forEach((h,i)=>{const x=28+i,k=h-1;if(k<0){z.pix(x,0,H);return}for(let y=-k;y<=k;y++)z.pix(x,y,y===-k?H:y<0?M:y===k?D:K)});
  z.line(28,0,50,0,H);z.line(30,1,45,1,D)}
});
