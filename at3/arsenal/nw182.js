// NW182 Fire-Hardened Pole (Speer 0+). Vorbild: Schöninger Speere (Altsteinzeit, Niedersachsen, 1,84 bis 2,53 m): ein ganzer dünner Fichtenstamm, entrindet und geschabt, die Spitze aus dem harten Wurzelende, darum vorn am dicksten und nach hinten immer dünner; Aststümpfe stehen noch. Die im Feuer geschwärzte Spitze folgt dem Katalog.
AT3ARSENALBILD.neu('nw182',{
 satz:"Mankind's first idea. The second was the funeral.",
 spitze:49,
 flaechen:[[28,-4,21,9]],
 male(z,q){const R='#24170f',W='#c08d55',V='#e3b77c',G='#f3d7a2',S='#8d5f36',D='#6a4427',K='#2b2320',k='#4a3a31',A='#6e5b4c',B='#7d4a26',Y='#8b7a55',y='#b9a676';
  // Stamm: leicht krumm gewachsen; Mitte und halbe Dicke an jeder Stelle, vorn dick, hinten dünn
  const T=[];for(let x=-24;x<49;x++){const c=Math.round(1.2*Math.sin((x+24)/15)*Math.min(1,(46-x)/20<0?0:(46-x)/20)),h=x<-20?0:x<-8?.5:x<15?1:x<27?1.5:x<38?2:x<41?1.5:x<45?1:0;T.push([x,c-Math.floor(h),c+Math.ceil(h)])}
  // Aststümpfe: schräg nach vorn abgeschnitten, mit hellem Kern, ungleich verteilt
  const ast=(x,s,l)=>{const t=T[x+24],y=s<0?t[1]:t[2];z.poly([[x-1,y],[x+4,y],[x+4+l,y+s*(l+1)],[x+l,y+s*(l+1)]],R);for(let i=0;i<=l;i++)z.rect(x+i,y+s*i,2,1,i===l?G:s<0?W:S)};
  for(const[x,o,u]of T)z.rect(x,o-1,1,u-o+3,R);
  ast(-5,-1,2);ast(12,1,3);ast(17,-1,4);ast(25,1,2);
  // Holz: Licht oben, Schatten unten, zur Spitze hin erst braun geröstet, dann schwarz
  for(const[x,o,u]of T){for(let y=o;y<=u;y++){const p=y===o?0:y===u?2:1,heiss=x+((y*7+x*3)%4)-1;z.pix(x,y,heiss>=37?[A,k,K][p]:heiss>=31?[B,'#5b3520',D][p]:[V,W,S][p])}}
  // Maserung und Schabspuren vom Feuerstein, Augen unter den Ästen
  for(const[x,y,l]of[[1,1,5],[8,1,3],[15,0,4],[21,-1,5],[27,0,3]])z.line(x,y,x+l,y,S);for(const[x,y]of[[13,1],[19,-1],[26,1]]){z.rect(x,y,2,1,D);z.pix(x+2,y,G)}
  // Risse und Glanz der gehärteten Spitze, die äußerste Spitze hell geschliffen
  z.line(36,0,40,0,'#15100e');z.pix(39,-1,A);z.line(42,0,46,0,A);z.line(46,0,48,0,'#b6a795');z.pix(35,1,B);z.pix(33,-1,'#a8653a');
  // Griff mit Baststreifen, ein Ende steht ab
  for(let x=-13;x<-3;x++){const t=T[x+24];z.rect(x,t[1]-1,1,t[2]-t[1]+3,R);for(let y=t[1];y<=t[2];y++)z.pix(x,y,(x+y+40)%3?y===t[2]?Y:y_(x,y):D)}
  function y_(x,v){return v===T[x+24][1]?'#d8c796':y}
  z.line(-13,3,-16,6,R);z.line(-13,2,-15,5,y)}
});
