// NS015 Persian Steel (Buckler 5). Vorbild: persischer Sipar und indopersischer Dhal, 17. bis 19. Jh.: gewölbter Stahl, Goldranken in den aufgerauten Stahl gehämmert (Koftgari), vier Buckel über den Nieten der Griffringe, innen Samtfutter, Kissen und Riemen. Umriss nach den Medaillons dieser Verzierung: vier zugespitzte Bögen, in jedem ein Knopf, dazwischen tiefe Kehlen.
(function(){
// halbe Breite des Bogens je Abstand von der Mitte (gerundet, weil Nahaufnahmen auch zwischen den Punkten fragen)
const B=[5,5,5,5,5,4,4,3,3,1,0],drin=(x,y)=>{x=Math.round(Math.abs(x));y=Math.round(Math.abs(y));const a=Math.max(x,y),b=Math.min(x,y);return a<=10&&b<=B[a]};
const rand=(x,y)=>!drin(x-1,y)||!drin(x+1,y)||!drin(x,y-1)||!drin(x,y+1);
const G='#d9a53a',C='#ffe08a',W='#fffbe0',S='#8a5c1c',V4=[[0,-1],[-1,0],[1,0],[0,1]];
AT3ARSENALBILD.neu('ns015',{
 satz:'Four bosses, and not one of them does any work.',
 umriss:drin,
 vorn(z,q){const f=z.farben,A='#536977',B='#718f9c',H='#a9c5cd',D='#394b56',X='#1d272e';
  // gebläuter Wasserstahl: wolkige Bänder, oben links hell, unten rechts matt
  for(let y=-10;y<=10;y++)for(let x=-10;x<=10;x++)if(drin(x,y)){const l=x+y,m=(x*x+y*3+x*y+90)%5;z.pix(x,y,l<-5?H:l>5?D:m<2?B:A)}
  for(const[a,b]of V4){const p=(u,v,c)=>z.pix(a*u-b*v,b*u+a*v,c),hell=a+b<0;
   // Spitze und Saum in Gold, dem Bogen nach
   p(9,0,hell?W:C);p(8,0,G);p(8,1,hell?C:S);p(8,-1,hell?C:S);p(7,2,hell?C:S);p(7,-2,hell?C:S);
   // Knopf auf dunklem Fuß, Glanz links oben
   const x=a*5,y=b*5;z.rect(x-2,y-1,5,3,X);z.rect(x-1,y-2,3,5,X);z.rect(x-1,y-1,3,3,G);z.pix(x-1,y-1,W);z.pix(x,y-1,C);z.pix(x-1,y,C);z.pix(x+1,y+1,S);z.pix(x,y+1,S);z.pix(x+1,y,S)}
  // Ranken in den vier Kehlen: Stiel, eingerollte Enden
  for(const a of[-1,1])for(const b of[-1,1]){const c=a+b<0?C:a+b>0?S:G;z.pix(a*2,b*2,c);z.pix(a*3,b*3,c);z.pix(a*4,b*3,c);z.pix(a*3,b*4,c)}
  // Rosette, in der Farbe des Hauses unterlegt
  z.rect(-1,-1,3,3,S);z.pix(0,-1,C);z.pix(-1,0,C);z.pix(1,0,G);z.pix(0,1,G);z.pix(0,0,f.stoff)},
 hinten(z,q){const f=z.farben,V='#8f2f36',H='#bb5150',D='#5d1c26',X='#33101a';
  // roter Samt, oben hell, unten abgewetzt; Goldborte am Rand
  for(let y=-10;y<=10;y++)for(let x=-10;x<=10;x++)if(drin(x,y)){const b=!rand(x,y)&&(rand(x-1,y)||rand(x+1,y)||rand(x,y-1)||rand(x,y+1));z.pix(x,y,b?((x+y+40)%2?G:S):x+y<-5?H:(x*3+y*5+90)%7===0?H:x+y>5?D:V)}
  // Kissen für die Knöchel, gesteppt
  z.rect(-3,-3,7,7,X);z.rect(-3,-3,6,6,V);z.line(-3,-3,2,-3,H);z.line(-3,-3,-3,2,H);
  // zwei Riemen von Ring zu Ring, der senkrechte läuft unter dem Griff durch
  z.rect(-1,-6,3,13,X);z.rect(-1,-6,2,13,f.leder);z.line(-1,-6,-1,6,'#b57f4c');
  z.rect(-6,-1,13,3,X);z.rect(-6,-1,13,2,f.leder);z.line(-6,-1,6,-1,'#c99561');for(const x of[-2,0,2])z.pix(x,0,'#e2bb85');
  // Eisenringe unter den vier Knöpfen
  for(const[a,b]of V4){const x=a*7,y=b*7;z.rect(x-1,y-1,3,3,'#59686f');z.pix(x-1,y-1,'#e8f0f0');z.pix(x,y-1,'#b9c6ca');z.pix(x-1,y,'#b9c6ca');z.pix(x,y,X)}}
});
})();
