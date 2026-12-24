// NW087 Epsilon Axe (Axt 2). Vorbild: Epsilon-Axt der Bronzezeit, Syrien und Ägypten, um 2000 v. Chr.: ein breiter, flacher Halbmond aus Bronze, der nur mit drei Zapfen im Stiel sitzt (sieht aus wie der Buchstabe Epsilon), jeder mit Schnur festgebunden. Zwischen den Zapfen sieht man hindurch.
AT3ARSENALBILD.neu('nw087',{
 satz:'Fifth letter of the alphabet. The last one you will read.',
 spitze:32,
 flaechen:[[6,5,26,11]],
 male(z,q){const R='#2a211b',W='#9c7446',V='#c9a265',X='#6b4a2a',M='#b07a35',L='#d9a551',H='#ffe6a2',D='#7c5024',P='#6f8f6c',S='#e2cfa0',Q='#a58a5c',B='#4b5a3a',C='#6d7f4e';
  // Halbmond mit zwei Fenstern: dunkler Rand, Bronze, breite geschliffene Schneide
  const aussen=(x,y,d)=>{const u=(x-19)/(12.6-d),v=(y-2)/(12.9-d);return u*u+v*v<=1},fenster=(x,y,d)=>{const u=(Math.abs(x-19)-5.7)/(4.1+d),v=(y-2)/(6+d);return u*u+v*v<=1};
  for(let y=2;y<=15;y++)for(let x=6;x<=31;x++){if(!aussen(x,y,0)||fenster(x,y,-.4))continue;
   z.pix(x,y,!aussen(x,y,1)||fenster(x,y,.6)?R:!aussen(x,y,2.1)?H:!aussen(x,y,3.1)?L:x<17?M:x<26?'#a06d2e':D)}
  // Grünspan und Kerbreihe auf dem Blatt
  for(const [x,y] of [[13,10],[14,10],[22,11],[23,11],[27,8],[10,6]])z.pix(x,y,P);
  for(const x of [16,18,20,22])z.pix(x,x===16||x===22?8:9,D);
  // Stiel: leicht gebogen am Ende, damit er nicht aus der Hand rutscht
  z.poly([[-15,-2],[-11,-2],[-9,-2],[31,-2],[32,-1],[32,2],[31,3],[-9,3],[-11,5],[-15,5]],R);z.rect(-14,-1,4,5,W);z.rect(-10,-1,41,3,W);z.rect(-14,-1,45,1,V);z.rect(-10,1,41,1,X);z.rect(-14,3,3,1,X);
  // Griff: grün gefärbtes Leinen
  z.rect(-7,-2,13,5,R);z.rect(-7,-1,13,3,B);for(let x=-6;x<5;x+=3)z.line(x,1,x+2,-1,C);
  // drei Schnurbünde über den Zapfen
  for(const x of [7,17,27]){z.rect(x-1,-3,6,7,R);z.rect(x,-2,4,5,S);z.line(x,1,x+3,-2,Q);z.line(x+1,2,x+3,0,Q);z.pix(x,-1,Q)}}
});
