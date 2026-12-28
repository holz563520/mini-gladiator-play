// NS029 Nguni Child (Kleiner Rundschild 2+). Vorbild: kleiner Fellschild (ihawu) der Nguni-Völker im Süden Afrikas: spitzes Oval aus Rinderhaut mit dem Fell nach außen, in der Mitte zwei Reihen Schlitze mit durchgeflochtenen Hautstreifen, dahinter ein herausnehmbarer Stock, der oben und unten übersteht, oben mit einem Büschel Fell umwickelt.
(function(){
const fell=(x,y)=>Math.abs(y)<=12&&Math.abs(x)<=8.3*(1-Math.pow(Math.abs(y)/13,2.5)),
 stock=(x,y)=>Math.abs(x)<=1&&y>0&&y<=17||Math.abs(x)<=(y<-17?1:y<-15||y>-12?2:3)&&y>=-18&&y<0,
 // Flecken der Kuh: dunkel auf Weiß, fest vorgegeben
 fleck=(x,y)=>Math.hypot((x+5)*1.1,(y+5)*.72)<3.9||Math.hypot((x-6)*.9,(y-1)*.6)<3.4||Math.hypot(x+4,(y-7)*.8)<2.6||Math.hypot((x-3),(y+10)*.9)<2;
AT3ARSENALBILD.neu('ns029',{
 satz:'Cut from the bravest cow. She was not that brave.',
 umriss:(x,y)=>fell(x,y)||stock(x,y),
 vorn(z,q){const f=z.farben,W='#efe3cc',w='#fffaf0',s='#c9b592',B='#6e3b22',b='#925230',K='#40211a',H='#a87848',h='#d0a26a',P='#d8a24e',p='#f4cf83',k='#5a3420';
  for(let y=-15;y<=15;y++)for(let x=-9;x<=9;x++){if(!fell(x,y))continue;const n=((x*7+y*5)%13+13)%13,l=-x-y*.6;
   // Haare: kurze senkrechte Striche im Fell, Licht links oben
   z.pix(x,y,fleck(x,y)?(n<2?b:l<-6?K:l>6?b:B):(n<2?s:l<-7?s:l>5?w:W))}
  // Stock unten, oben das Büschel aus getüpfeltem Fell
  z.rect(-1,12,3,6,k);z.line(0,12,0,16,h);z.pix(0,16,H);
  z.rect(-3,-18,7,7,k);for(const[x,y,c]of[[0,-19,p],[-1,-18,p],[0,-18,P],[1,-18,P],[-2,-17,p],[-1,-17,P],[0,-17,k],[1,-17,P],[2,-17,H],[-2,-16,P],[-1,-16,k],[0,-16,p],[1,-16,P],[2,-16,k],[-2,-15,p],[-1,-15,P],[0,-15,P],[1,-15,k],[2,-15,H],[-1,-14,p],[0,-14,P],[1,-14,H]])z.pix(x,y+2,c);
  // zwei Reihen Schlitze mit durchgeflochtenen Streifen, abwechselnd dunkel und in der Farbe des Hauses; dazwischen drückt sich der Stock durch
  for(let y=-9;y<=9;y++){const an=((y+9)%4)<2;z.pix(0,y,y<0?w:s);
   for(const d of[-1,1]){if(an){z.pix(d*2,y,K);if(Math.abs(y)<9)z.pix(d*3,y,K)}else if(Math.abs(y)<9){z.pix(d*2,y,f.stoff);z.pix(d*3,y,f.stoff)}}}},
 hinten(z,q){const f=z.farben,W='#c8a274',V='#e2c597',X='#94704a',D='#5a3a24',H='#a87848',h='#d9ad75',P='#d8a24e',p='#f4cf83',k='#4a2b1b';
  // rohe Innenseite der Haut, Fleischfalten, am Rand schaut das Fell hervor
  for(let y=-15;y<=15;y++)for(let x=-9;x<=9;x++){if(!fell(x,y))continue;const n=((x*5+y*9)%17+17)%17,r=!fell(x<0?x-1.4:x+1.4,y);z.pix(x,y,r?(fleck(-x,y)?'#6e3b22':'#efe3cc'):n<2?X:x+y*.5<-4?V:x+y*.5>6?X:W)}
  for(let y=-9;y<=9;y+=3){z.rect(-4,y,3,1,'#40211a');z.rect(2,y,3,1,'#40211a')}
  // der Stock in ganzer Länge, von Riemen gehalten, in der Mitte die Griffschlaufe
  z.rect(-3,-18,7,7,k);for(const[x,y,c]of[[0,-19,p],[-1,-18,p],[0,-18,P],[1,-18,P],[-2,-17,p],[-1,-17,k],[0,-17,P],[1,-17,P],[2,-17,H],[-2,-16,P],[-1,-16,P],[0,-16,p],[1,-16,k],[2,-16,P],[-2,-15,p],[-1,-15,k],[0,-15,P],[1,-15,P],[2,-15,H],[-1,-14,p],[0,-14,P],[1,-14,H]])z.pix(x,y+2,c);
  z.rect(-1,-11,3,29,k);z.rect(-1,-11,2,23,H);z.line(-1,-11,-1,11,h);z.line(0,12,0,16,h);
  for(const y of[-8,7]){z.rect(-2,y,5,2,f.leder);z.pix(-2,y,V)}
  z.rect(-3,-3,7,7,k);z.rect(-2,-3,5,6,f.leder);for(let y=-2;y<3;y+=2)z.line(-2,y,2,y,'#b88c5c')}
});
})();
