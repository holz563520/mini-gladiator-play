// NW089 Hooked Bardiche Cut (Axt 2+). Vorbild: Berdysch der Strelitzen, Russland, 16./17. Jh., auf Axtlänge gekürzt: lange sichelförmige Klinge, in der Mitte mit einer Tülle auf dem Stiel, unten mit einem Lappen an den Stiel genietet, oben frei als Spitze über das Stielende hinaus; Lochreihe am Rücken.
AT3ARSENALBILD.neu('nw089',{
 satz:'Two men used to carry one. Budget cuts.',
 spitze:32,
 flaechen:[[2,4,30,14],[24,-5,8,10]],
 male(z,q){const R='#1c2126',M='#8b989e',N='#adbabf',H='#eef6f4',D='#57646b',S='#c6d2d4',X='#272e34',O='#24160e',W='#7d5230',V='#a97846',K='#54351e',L='#7b2b24',T='#a9483a',B='#c69a52';
  // Stiel: dunkles Birkenholz, endet kurz hinter der Tülle
  z.rect(-15,-2,38,5,O);z.rect(-14,-1,36,3,W);z.line(-14,-1,21,-1,V);z.line(-13,1,21,1,K);z.line(1,0,5,0,K);z.line(8,0,12,0,K);
  // Griff: rotes Tuch, wie die Röcke der Schützen, mit Messingnägeln
  z.rect(-9,-2,9,5,O);z.rect(-8,-1,7,3,L);z.line(-8,-1,-2,-1,T);for(let x=-7;x<0;x+=3)z.pix(x,0,B);
  z.rect(-17,-3,3,7,O);z.rect(-16,-2,1,5,D);z.pix(-16,-2,N);
  // Klinge: Sichel, vorn eine lange Spitze, hinten ein Haken zum Stiel zurück
  z.poly([[32,-5],[32,3],[30,9],[25,14],[19,17],[12,17],[6,14],[3,9],[2,3],[5,3],[7,7],[11,10],[17,11],[22,8],[26,3],[29,-2]],R);
  z.poly([[31,-3],[31,3],[29,8],[24,13],[19,16],[12,16],[7,13],[4,9],[3,4],[4,4],[6,8],[10,11],[17,12],[23,9],[27,3],[29,0]],M);
  // Schneide in zwei Tönen über den ganzen Bogen
  const s=[[30,-2],[30,3],[28,8],[24,13],[19,16],[12,16],[7,13],[4,9]];for(let i=1;i<s.length;i++){const[a,b]=s[i-1],[c,d]=s[i];if(i>1)z.line(a-(a>15?1:-1),b-1,c-(c>15?1:-1),d-1,S);z.line(a,b,c,d,H)}
  z.line(23,9,27,3,D);z.line(17,12,22,10,D);z.line(10,11,16,12,D);
  // Lochreihe am Rücken
  for(const[x,y]of[[10,13],[13,14],[16,14],[19,14],[22,12],[25,9]])z.pix(x,y,X);
  // Tülle: Kragen um den Stiel, Hals zur Klinge
  z.rect(13,-4,8,8,R);z.rect(14,-3,6,6,N);z.line(14,-3,19,-3,H);z.line(14,2,19,2,D);z.line(19,-2,19,2,D);z.poly([[14,3],[20,3],[21,11],[13,11]],R);z.poly([[15,3],[19,3],[20,11],[14,11]],M);z.line(15,3,15,10,N);z.line(19,4,19,9,D);z.pix(17,0,X);z.pix(17,-1,B);
  // unterer Lappen: umfasst den Stiel, zwei Nieten
  z.rect(0,-3,7,7,R);z.rect(1,-2,5,5,M);z.line(1,-2,5,-2,H);z.line(1,2,5,2,D);z.pix(2,0,B);z.pix(4,0,B);z.rect(3,3,2,2,M)}
});
