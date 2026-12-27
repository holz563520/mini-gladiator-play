// NW288 Chakram (Wurfaxt 2+). Vorbild: Chakram, Nordindien, 16.–19. Jh.: flacher Stahlring, nur außen geschliffen, innen glatt, mit Goldranken eingelegt; hier größer als die Vorbilder (12 bis 30 cm), damit man ihn in Spielgröße als Ring erkennt. Die kurze Lederwicklung für die Hand ist erfunden.
AT3ARSENALBILD.neu('nw288',{
 satz:'A wheel with nothing attached. Yet.',
 spitze:26,
 flaechen:[[6,-15,20,31]],
 male(z,q){const R='#1d2228',M='#93a0a7',N='#c1ccd0',H='#f4faf9',D='#59666f',G='#d5a441',C='#f5d98a',L='#5c2a3a',T='#94475a',X='#36161f';
  const cx=11,ro=13.3,ri=9.6;
  for(let y=-15;y<=15;y++)for(let x=cx-15;x<=cx+15;x++){const r=Math.hypot(x-cx,y);if(r>ro+1||r<ri-1)continue;
   if(r>ro||r<ri){z.pix(x,y,R);continue}
   const licht=(-(x-cx)*.35-y)/r;                                   // Licht von oben links
   if(r>ro-1.1)z.pix(x,y,H);                          // Schneide ringsum
   else if(r>ro-2.1)z.pix(x,y,licht>.1?N:M);
   else if(r<ri+1)z.pix(x,y,licht>.1?D:M);
   else z.pix(x,y,licht>.5?N:licht>-.4?M:D)}
  // Goldranke: Punkte und kurze Blätter im gleichen Abstand
  for(let i=0;i<18;i++){const a=i*Math.PI/9+.17,x=cx+Math.cos(a)*10.7,y=Math.sin(a)*10.7;if(x<4)continue;z.pix(Math.round(x),Math.round(y),i%2?C:G);if(i%2===0)z.pix(Math.round(cx+Math.cos(a+.12)*10),Math.round(Math.sin(a+.12)*10),G)}
  // Lederwicklung für die Finger, zwei Bünde
  for(let y=-6;y<=6;y++)for(let x=-4;x<=5;x++){const r=Math.hypot(x-cx,y);if(r<ri-1||r>ro+1)continue;z.pix(x,y,r>ro||r<ri?R:Math.abs(y)===6?G:(y+12)%3===0?X:r>ro-2?T:L)}}
});
