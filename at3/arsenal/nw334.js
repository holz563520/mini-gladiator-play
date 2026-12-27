// NW334 Manchu Bow (Bogen 4+). Vorbild: Mandschu-Bogen der Qing-Zeit, 17.–19. Jh.: schwerer Verbundbogen aus Horn, Bambus und Sehne, viel größer als andere Hornbogen; lange, steife Holzohren weisen nach vorn, an ihrem Knie sitzen hohe Sehnenbrücken aus Bein, auf denen die Sehne aufliegt. Rücken mit Birkenrinde beklebt, Griff aus Kork.
AT3ARSENALBILD.neu('nw334',{
 satz:'Big ears. Hears you beg from two hundred paces.',
 spitze:14,
 flaechen:[[5,-18,10,14],[5,4,10,14]],
 male(z,q){const R='#17110e',L='#b98a52',V='#e2ba7c',S='#6f4a28',N='#2e2a2c',n='#5d565a',O='#c9a873',o='#f0dcae',u='#8a6a40',K='#efe7d2',k='#b7a988',A='#a32f24',a='#d9583f',G='#d8a844',F='#c2ab84',W='#eadfc2';
  const lin=(P,f)=>{for(let i=1;i<P.length;i++){const[a0,b0]=P[i-1],[a1,b1]=P[i],m=Math.ceil(Math.hypot(a1-a0,b1-b0)*2);for(let j=0;j<=m;j++)f(a0+(a1-a0)*j/m,b0+(b1-b0)*j/m)}};
  const arm=[[5,0],[7,4],[10,8],[11.5,12],[10,16],[6,19],[1,21]],ohr=[[0,21],[2,24],[6,28],[11,31]];
  for(const s of[-1,1]){const r=(x,y,w,h,c)=>z.rect(Math.round(x),s>0?Math.round(y):-Math.round(y)-h+1,w,h,c),p=(x,y,c)=>z.pix(Math.round(x),s*Math.round(y),c);
   // Sehne läuft von der Brücke am Ohr entlang bis zur Kerbe
   z.line(-4,s*23,0,s*27,W);z.line(0,s*27,9,s*32,W);
   // Umriss
   lin(ohr,(x,y)=>r(x-1,y-1,4,3,R));lin(arm,(x,y)=>r(x-2,y-2,5,5,R));
   // Arm: Horn am Bauch, Rinde am Rücken
   lin(arm,(x,y)=>r(x-1,y-1,3,3,L));lin(arm,(x,y)=>p(x-1,y-(y>15?1:0),N));lin(arm.slice(0,6),(x,y)=>p(x+1,y+(y>13?1:0),V));
   // schwarze Rindenstreifen und roter Faden quer über den Arm
   for(const[y,x0,x1,c]of[[7,8,11,N],[10,10,13,A],[12,10,13,N],[14,10,13,A]])z.line(x0,s*y,x1-1,s*y,c);z.pix(12,s*10,a);z.pix(12,s*14,a);
   // Ohr: helles Holz, steif, an der Spitze Bein mit Kerbe
   lin(ohr,(x,y)=>r(x,y,2,1,O));lin(ohr,(x,y)=>p(x+1,y,o));lin(ohr.slice(1),(x,y)=>p(x,y,u));
   r(10,29,4,4,R);r(11,30,2,2,K);p(9,32,W);p(10,32,W);
   for(const[x,y]of[[4,26],[7,28]]){p(x,y,A);p(x+1,y,a);p(x,y+1,A)}
   // Knie: rote Wicklung, darauf die Brücke als hoher Beinklotz
   r(-1,19,5,4,R);r(0,20,3,2,A);p(2,20,a);p(1,20,a);
   r(-5,20,5,5,R);r(-4,21,3,3,K);z.line(-2,s*21,-2,s*23,k);p(-4,22,G)}
  // Griff: Kork, mit rotem Rand
  z.rect(2,-5,6,11,R);z.rect(3,-4,4,9,F);z.line(3,-4,3,4,u);z.line(6,-3,6,3,o);for(const[x,y]of[[5,-2],[5,1],[4,0],[5,3]])z.pix(x,y,u);z.rect(3,-4,4,1,A);z.rect(3,4,4,1,A);z.pix(6,-4,a);z.pix(6,4,a)}
});
