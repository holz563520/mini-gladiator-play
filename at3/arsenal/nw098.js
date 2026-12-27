// NW098 Sunship Axe (Axt 6+). Vorbild: Prunkäxte der nordischen Bronzezeit, etwa die beiden aus Skogstorp in Schweden und eine aus der Gegend von Vejle in Dänemark: nur eine dünne Bronzehaut über einem Kern aus Ton, mit Goldblech und Bernsteinknöpfen besetzt, langer schmaler Hals, weit ausschwingende Schneide. Sonnenschiff und Sonnenrad sind Bilder derselben Zeit (Goldschiffchen von Nors, Sonnenwagen von Trundholm); das durchbrochene Rad im Nacken und das Schiff auf der Klinge sind für dieses Stück erfunden.
AT3ARSENALBILD.neu('nw098',{
 satz:'The sun rides it by day. By night it needs a wash.',
 spitze:32,
 flaechen:[[8,15,25,13]],
 male(z,q){const R='#24120b',B='#b8672f',b='#d98d4c',L='#f5bd7c',H='#fff0cf',D='#7a3c1b',G='#e8b03a',N='#fff2a8',g='#9a681c',A='#d8541e',a='#ffb45c',W='#5d3a22',V='#94633a';
  // Stiel: dunkle Eiche, goldene Bänder
  z.rect(-16,-2,48,5,R);z.rect(-15,-1,46,3,W);z.line(-15,-1,30,-1,V);z.line(-15,1,30,1,'#3e2414');for(const x of[4,8,12]){z.rect(x,-1,2,3,G);z.line(x,-1,x+1,-1,N);z.line(x,1,x+1,1,g)}
  // Griff: Lederschnur, Knauf mit Bernstein
  z.rect(-9,-1,11,3,'#8c4a2a');for(let x=-9;x<2;x+=2)z.line(x,1,x+1,-1,'#c07a48');z.rect(-19,-3,5,7,R);z.rect(-18,-2,3,5,G);z.line(-18,-2,-16,-2,N);z.line(-18,2,-16,2,g);z.pix(-17,0,A);z.pix(-18,0,a);
  // Klinge: schmaler Hals, dann weit ausschwingend, die Enden biegen sich zum Stiel zurück
  z.poly([[17,3],[25,3],[24,8],[24,13],[26,17],[28,18],[30,16],[29,13],[31,13],[32,16],[32,20],[30,24],[26,27],[21,28],[16,27],[12,24],[10,20],[10,16],[11,13],[13,13],[12,16],[14,18],[16,17],[18,13],[18,8]],R);
  z.poly([[18,3],[24,3],[23,8],[23,13],[25,17],[28,20],[31,18],[31,20],[29,23],[26,26],[21,27],[16,26],[13,23],[11,20],[11,18],[14,20],[17,17],[19,13],[19,8]],B);
  z.line(19,4,20,13,b);z.line(20,13,17,19,b);z.line(20,4,20,8,L);z.line(23,9,23,13,D);z.line(23,13,25,17,D);
  // Schneide: blank geschliffene Bronze
  const s=[[11,14],[11,20],[13,23],[16,26],[21,27],[26,26],[29,23],[31,20],[31,14]];for(let i=1;i<s.length;i++)z.line(...s[i-1],...s[i],i>1&&i<8?H:L);z.line(14,23,17,25,L);z.line(17,25,25,25,L);z.line(25,25,28,23,L);
  // Sonnenschiff: Rumpf mit hohen Steven, Ruderer als Striche, darüber die kleine Sonne
  z.line(16,22,26,22,R);z.pix(15,21,R);z.pix(27,21,R);z.line(14,19,14,20,R);z.line(28,19,28,20,R);for(let x=17;x<26;x+=2)z.pix(x,21,R);z.rect(20,17,3,3,G);z.pix(21,17,N);z.pix(20,18,N);z.pix(21,18,A);z.pix(22,19,g);
  // Rippen am Hals, Goldblech
  z.rect(17,8,8,4,R);z.rect(18,9,6,2,G);z.line(18,9,23,9,N);z.pix(18,10,g);z.pix(23,10,g);
  // Sonnenrad im Nacken: Gold, vier Speichen, dazwischen Luft
  z.rect(19,-5,5,3,R);for(let y=-20;y<=-4;y++)for(let x=13;x<=29;x++){const d=Math.hypot(x-21,y+12),k=Math.abs(x-21)<1||Math.abs(y+12)<1;if(d>8.3)continue;if(d>7.4)z.pix(x,y,R);else if(d>5.2)z.pix(x,y,d>6.4?(x+y<9?N:G):x+y<9?G:g);else if(d>4.4)z.pix(x,y,R);else if(k)z.pix(x,y,x+y<9?N:G);else if(Math.abs(x-21)<2||Math.abs(y+12)<2)z.pix(x,y,R)}
  z.rect(19,-14,5,5,R);z.rect(20,-13,3,3,A);z.pix(20,-13,a);z.pix(21,-13,a);z.pix(20,-12,a);for(const[x,y]of[[21,-18],[15,-12],[27,-12]])z.pix(x,y,A);
  // Haus: Bronze mit Bernsteinknöpfen, Kappe
  z.rect(16,-4,11,8,R);z.rect(17,-3,9,6,b);z.line(17,-3,25,-3,H);z.line(17,2,25,2,D);z.rect(20,-2,3,3,A);z.pix(20,-2,a);z.pix(18,0,G);z.pix(24,0,G);z.pix(18,-1,N);z.pix(24,-1,N);
  z.rect(28,-2,4,5,R);z.rect(28,-1,3,3,G);z.line(28,-1,30,-1,N);z.line(28,1,30,1,g)}
});
