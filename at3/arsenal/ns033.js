// NS033 Silver Oval (Kleiner Rundschild 4). Vorbild: der flache ovale Schild der römischen Reiter und Hilfstruppen mit rundem, verzinntem Buckel, auf Paradeformat verkleinert. Die Silberschnüre sind Schmuck nach dem Katalog, nicht belegt: gedrehte Kordel um den Rand, zwei Schnüre über Kreuz durch die Mitte, links und rechts zu großen Schlaufen gelegt wie Henkel.
(function(){
const oval=(x,y,r=0)=>(x/(7.8-r))**2+((y+1)/(11.6-r))**2<=1,
 ohr=(x,y)=>{const u=Math.abs(x)-7.4,v=y+1;return u>-3&&(u/5.4)**2+(v/6.1)**2<=1&&(u/2.3)**2+(v/3.3)**2>1};
const W='#f6fbff',M='#c3ced5',S='#8795a0',D='#4c5863';
// Kordel: zwei Drittel hell, jede dritte Windung dunkel, Licht oben links
const kordel=(x,y)=>((x+y+60)%4===0)?S:x+y<1?W:M;
function schlaufen(z){for(let y=-10;y<=6;y++)for(let x=-14;x<=14;x++)if(ohr(x,y)&&!oval(x,y))z.pix(x,y,kordel(x,y))}
AT3ARSENALBILD.neu('ns033',{
 satz:'Worth more than the man behind it. Ask the looters.',
 umriss:(x,y)=>oval(x,y)||ohr(x,y),
 vorn(z,q){const f=z.farben,F='#4a2a63',h='#6d4589',d='#2c1839';
  schlaufen(z);
  // Leder in Purpur, dunkler Schatten innen an der Kordel
  for(let y=-15;y<=11;y++)for(let x=-9;x<=9;x++){if(!oval(x,y))continue;const l=-x-y-1;z.pix(x,y,!oval(x,y,2)?kordel(x,y):!oval(x,y,3)?d:l>5?h:l<-6?d:F)}
  // zwei Schnüre über Kreuz, je mit Schatten darunter
  for(const s of[-1,1])for(let i=-5;i<=5;i++){const y=Math.round(i*1.5)-1;z.pix(i*s,y+1,d)}
  for(const s of[-1,1])for(let i=-10;i<=10;i++){const y=Math.round(i*.75)-1;z.pix(Math.round(i*s*.5),y,i%4===0?S:i<0?W:M)}
  // vier Silbernägel in den Feldern
  for(const[x,y]of[[0,-9],[0,7]])z.pix(x,y,W);
  // runder Silberbuckel auf einem Kranz in der Farbe des Hauses
  z.kreis(0,-1,4,d);z.kreis(0,-1,3.4,f.stoff);z.kreis(0,-1,2.3,S);z.kreis(0,-1,1.6,M);z.rect(-1,-2,2,1,W);z.pix(-1,-1,W);z.pix(1,0,S);z.pix(0,0,S)},
 hinten(z,q){const f=z.farben,B='#86613f',b='#a57f56',X='#553726',T='#2f1f16',F='#4a2a63';
  schlaufen(z);
  for(let y=-15;y<=11;y++)for(let x=-9;x<=9;x++){if(!oval(x,y))continue;const n=((x*5+y*3)%17+17)%17;z.pix(x,y,!oval(x,y,2)?(x+y<1?S:M):!oval(x,y,3)?F:x===-3||x===3?X:x===-2||x===4||n===7?b:B)}
  // die Schnüre der Schlaufen sind hinten durchgezogen und verknotet
  for(const x of[-5,5])for(const y of[-5,3]){z.rect(x-1,y-1,3,3,T);z.pix(x,y,W);z.pix(x-1,y,M);z.pix(x,y+1,S)}
  // Handloch unter dem Buckel, Griffholz mit Lederwicklung davor
  z.kreis(0,-1,3.4,T);z.kreis(0,-1,2.4,S);
  z.rect(-6,-2,13,3,T);z.rect(-6,-2,13,2,f.leder);for(let x=-4;x<=4;x+=2)z.pix(x,-2,'#c39664');z.pix(-6,-2,W);z.pix(6,-2,W)}
});
})();
