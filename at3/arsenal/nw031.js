// NW031 Kopis Junior (Kurzschwert 3). Vorbild: griechische Kopis, 5. bis 4. Jh. v. Chr. (eisernes Stück von 54,6 cm, früher Metropolitan Museum 257585): einschneidig, am Griff innen hohl geschliffen, dann nach vorn gekrümmt mit schwerem Bauch; feine Rillen folgen dem Rücken; der Bronzegriff biegt sich um die Hand und endet in einem Vogelkopf, der Schnabel zeigt nach vorn.
AT3ARSENALBILD.neu('nw031',{
 satz:'The bird has seen everything and recommends the neck.',
 spitze:38,
 flaechen:[[12,-6,26,16]],
 male(z,q){const R='#1b1c1f',M='#93a3ab',N='#b7c5ca',D='#5c6a72',H='#f1f8f7',B='#b27c34',C='#ecc672',S='#6e4818',K='#8b5e26',E='#e9dcb9',U='#b19f76',A='#c23b2b';
  // Klinge, Spalte für Spalte: Rücken steigt erst und fällt dann nach vorn, Schneide erst hohl, dann bauchig
  const A0=8,o=[-3,-3,-4,-4,-4,-5,-5,-5,-5,-5,-5,-4,-4,-4,-4,-3,-3,-3,-2,-2,-2,-2,-1,-1,-1,-1,0,0,0,0],u=[2,1,1,1,1,1,1,1,2,2,3,4,5,6,7,7,8,8,8,8,7,7,6,6,5,4,3,2,1,0];
  o.forEach((a,i)=>z.rect(A0+i,a-1,1,u[i]-a+3-(i>28?1:0),R));
  o.forEach((a,i)=>{const x=A0+i,b=u[i];for(let y=a;y<=b;y++)z.pix(x,y,y===b?H:y===b-1&&i>9?N:y===a?N:M)});
  // zwei Rillen am Rücken, die untere läuft in den Bauch aus
  for(let i=3;i<25;i++)z.pix(A0+i,o[i]+2,D);for(let i=12;i<22;i++)z.pix(A0+i,o[i]+4,D);
  // Griff: Bronze, folgt der Hand, Beinplatten mit Nieten
  z.poly([[-9,-3],[-2,-3],[3,-2],[6,-4],[9,-4],[10,-3],[10,3],[8,4],[6,3],[2,4],[-4,4],[-8,3]],R);
  z.poly([[-9,-2],[-2,-2],[3,-1],[6,-3],[9,-3],[9,2],[8,3],[6,2],[2,3],[-4,3],[-8,2]],B);
  z.line(-8,-2,-2,-2,C);z.line(-1,-2,3,-1,C);z.line(4,-2,6,-3,C);z.line(7,-3,9,-3,C);z.line(-6,3,2,3,S);z.line(9,-2,9,2,K);
  z.rect(-5,-1,10,3,E);z.line(-5,1,4,1,U);for(const x of[-4,0,3])z.pix(x,0,S);z.pix(7,0,S);z.pix(7,-1,C);
  // Vogelkopf: Nacken nach unten gebogen, Auge, langer Schnabel zur Hand hin
  const F={r:R,b:B,c:C,s:S,e:E,u:U,a:A};[
   '......rrrrrr',
   '....rrccccccc',
   '...rccbbbbbbb',
   '..rcbbbbbbbbb',
   '.rcbbbbbbbbbb',
   '.rcbbbbbsssss',
   'rcbbbbbsrrrrr',
   'rcbcccbsr',
   'rcbrrcbbrrr',
   'rcbarcbeeeerr',
   'rcbbbbbeeeeeerr',
   '.rbbbbsuueeeeeer',
   '..rssssruuuueeer',
   '...rrrrr.rrruuer',
   '............rrur',
   '..............r'].forEach((t,j)=>[...t].forEach((k,i)=>{if(F[k])z.pix(i-17,j-3,F[k])}))}
});
