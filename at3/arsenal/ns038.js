// NS038 Celestial Disc (Kleiner Rundschild 6+). Vorbild: bronzezeitliche Himmelsscheibe, um 1600 v. Chr. (Fund von Nebra): grün angelaufene Bronze, Sterne, Mond und Horizontbögen aus Goldblech, Löcher am Rand, eine ausgebrochene Stelle. Der Himmel ist hier ein eigener: Die Sterne bilden ein Schwert, daneben hängt der Mond. Die beiden Goldbögen stehen über den Rand hinaus, der linke ist abgebrochen; das und der Ausbruch oben links geben den Schatten.
{
 const RR=11.2,bogen=(x,y)=>{const r=Math.hypot(x,y);if(r<10.2||r>13.6)return false;const w=Math.atan2(y,Math.abs(x));return x>0?Math.abs(w)<.74:w>-.2&&w<.74},
  aus=(x,y)=>Math.hypot(x+7,y+10.5)<4.3||Math.hypot(x+3.4,y+12)<1.8,
  form=(x,y)=>!aus(x,y)&&(Math.hypot(x,y)<=RR||bogen(x,y)),koernung=(x,y)=>((x*7+y*13+x*y)%17+17)%17;
 AT3ARSENALBILD.neu('ns038',{
 satz:'Shows the night sky. Often the last thing people see.',
 umriss:form,
 vorn(z,q){const H='#fff2b0',G='#e9b948',g='#c08a2c',K='#7a5218',A='#2f6b5e',a='#3f8573',d='#214c47',N='#163632',P='#62a78f',B='#9a6a3a';
  for(let y=-14;y<=14;y++)for(let x=-14;x<=14;x++){if(!form(x,y))continue;const r=Math.hypot(x,y),l=-x-y,k=koernung(x,y);
   if(bogen(x,y)){z.pix(x,y,r<11.1?K:l>3?H:l>-6?G:g);continue}
   z.pix(x,y,r>10?(l>5?P:l>-6?a:d):k===0?(l>0?a:d):l>8?a:l>-8?A:d)}
  // Löcher am Rand, wo das Blech einmal angenäht war
  for(const [x,y] of [[-4,9],[0,10],[4,9]])z.pix(x,y,N);
  // blanke Bronze an der Bruchkante
  for(let y=-12;y<=-5;y++)for(let x=-12;x<=0;x++)if(form(x,y)&&aus(x-1,y-1))z.pix(x,y,B);
  // Mond
  for(let y=-9;y<=3;y++)for(let x=0;x<=9;x++)if(Math.hypot(x-3.5,y+3)<=4.7&&Math.hypot(x-1.7,y+4)>3.9)z.pix(x,y,y<-3?H:y<0||x>5?G:g);
  // Sternbild Schwert, mit geritzten Linien verbunden: Klinge, Parierstange, Knauf
  z.line(-3,-7,-3,7,P);z.line(-7,2,2,2,P);
  for(const [x,y] of [[-4,-8],[-4,-4],[-4,-1],[-8,2],[-4,2],[1,2],[-4,6]]){z.rect(x,y,2,2,G);z.pix(x,y,H);z.pix(x+2,y+1,N);z.pix(x+1,y+2,N)}
  // einzelne kleine Sterne
  for(const [x,y] of [[3,-5],[-8,-2],[5,4],[7,6],[0,-9],[-8,6]])z.pix(x,y,H);
  // frischer Hieb: durch den Grünspan bis auf die Bronze
  z.line(1,9,4,6,B);z.pix(2,8,'#d59c54')},
 hinten(z,q){const H='#ffe594',G='#d6a43c',g='#9b6d22',A='#376f60',a='#4a8a76',d='#275249',N='#173833',B='#7e5632',b='#a4743f',D='#2c1c12',f=z.farben;
  for(let y=-14;y<=14;y++)for(let x=-14;x<=14;x++){if(!form(-x,y))continue;const r=Math.hypot(x,y),l=-x-y,k=koernung(-x,y);
   if(bogen(-x,y)){z.pix(x,y,r<11.1?N:l>0?G:g);continue}
   // Rückseite: unten Grünspan, oben noch braune Bronze
   z.pix(x,y,r>10?(l>0?a:d):y+Math.sin(x*.7)*1.6<-3?(k<3?A:l>5?b:B):k===0?a:k===9?d:A)}
  // umgebogene Goldlaschen der Bögen
  for(const [x,y] of [[-9,-4],[-10,0],[-9,4],[9,3]]){z.pix(x,y,H);z.pix(x+(x<0?1:-1),y,G)}
  // Tragbrett aus Eiche mit Faustgriff, vier Goldnieten
  z.rect(-7,-3,15,7,D);z.rect(-6,-2,13,5,'#8a6238');z.rect(-6,-2,13,1,'#b58a55');z.line(-6,1,6,1,'#6c4826');z.rect(-3,-4,7,9,D);z.rect(-2,-3,5,7,f.leder);z.rect(-2,-3,1,7,'#b98352');for(const y of [-2,0,2])z.line(-1,y,2,y,'#54341f');
  for(const [x,y] of [[-5,-1],[5,-1],[-5,2],[5,2]])z.pix(x,y,H)}
 })
}
