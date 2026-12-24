// NW187 Yari (Speer 2). Vorbild: Sankaku-Yari der Edo-Zeit (Worcester 2014.245.1, Mitsuhiro-Klingen): langer gerader Dorn mit dreikantigem Querschnitt und spitzer Schulter, in der flachen Seite eine rot lackierte Rinne, kantiger schmaler Hals, Kupferzwinge, darunter schwarz umwickelter Schaft mit Messingringen, sonst roter Lack, hinten ein runder Eisenschuh.
AT3ARSENALBILD.neu('nw187',{
 satz:'Three edges, no opinions, straight to the point.',
 spitze:49,
 flaechen:[[22,-4,27,9]],
 male(z,q){const R='#1d1413',L='#a92a22',V='#e0614a',S='#6e1716',B='#2b2624',U='#5c5450',G='#c99a3f',N='#f6da8a',C='#b8683a',M='#a9b6bb',H='#f6fbfa',K='#76858c',D='#4c5a61';
  // Schaft: roter Lack, glatt, mit langem Glanz
  z.rect(-19,-2,26,4,R);z.rect(-18,-1,25,2,L);z.line(-18,-1,6,-1,V);z.line(-9,-1,-3,-1,'#ffa48c');for(const x of [-15,-14,-6,2,3])z.pix(x,0,S);
  // Schuh: eisern, rund
  z.poly([[-22,-1],[-21,-3],[-17,-3],[-17,3],[-21,3],[-22,1]],R);z.rect(-21,-2,3,4,K);z.rect(-21,-2,3,1,H);z.rect(-21,1,3,1,D);z.rect(-18,-2,1,4,G);z.pix(-18,-2,N);
  // Wicklung aus schwarzem Lackfaden zwischen zwei Messingringen
  z.rect(5,-3,12,6,R);z.rect(6,-2,10,4,B);for(let x=8;x<14;x+=2){z.rect(x,-2,1,4,U);z.pix(x,-2,'#8d827b')}
  for(const x of [5,14]){z.rect(x,-2,2,4,G);z.rect(x,-2,2,1,N);z.rect(x,1,2,1,'#8a6124')}
  // Hals: Kupferzwinge, dann schmaler, kantiger Stahl
  z.rect(16,-2,7,4,R);z.rect(16,-1,2,2,C);z.rect(16,-1,2,1,'#eaa06c');z.rect(18,-1,4,2,K);z.rect(18,-1,4,1,H);
  // Klinge: scharfe Schulter, lang und fast gleich breit, erst ganz vorn spitz
  const HW=[2,4,4,4,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,2,2,2,2,1,1,0];
  HW.forEach((h,i)=>z.rect(22+i,-h,1,2*h+1,R));
  HW.forEach((h,i)=>{const x=22+i,k=h-1;if(k<0){z.pix(x,0,H);return}for(let y=-k;y<=k;y++)z.pix(x,y,y===-k?H:y<0?M:y===k?D:K)});
  // rot lackierte Rinne in der flachen Seite, davor läuft der Grat aus
  z.line(25,0,39,0,'#c23a2c');z.line(25,1,37,1,S);z.line(40,0,48,0,H)}
});
