// NS037 Dura Red (Kleiner Rundschild 6). Vorbild: die bemalten Holzschilde aus Dura Europos, um 256 n. Chr. (Yale): Bretter, oval, rot bemalt mit Zierbändern und Kranz um das Buckelloch; drei davon wurden unfertig weggelegt, kurz bevor die Stadt fiel. Darum ist hier unten rechts das Band noch blankes Holz mit Kohlestrichen. Fünf ungleich lange Bretter, daran erkennt man ihn als Schatten.
{
 // Bretter: [von x, bis x, oben, unten]
 const B=[[-8,-6,-6,5],[-5,-3,-12,9],[-2,1,-13,13],[2,5,-10,12],[6,8,-7,6]],
  brett=x=>{x=Math.round(x);return B.findIndex(b=>x>=b[0]&&x<=b[1])},
  innen=(x,y)=>{const i=brett(x);if(i<0)return false;const b=B[i],r=(x*x)/81+(y*y)/190;return y>=b[2]&&y<=b[3]&&r<=1.09},
  oval=(x,y)=>Math.sqrt((x*x)/72+(y*y)/172);
 AT3ARSENALBILD.neu('ns037',{
 satz:'The painter was nearly done. So was the city.',
 umriss:innen,
 vorn(z,q){const R='#b3302a',r='#d4483a',d='#8a211f',N='#5c1517',G='#e0ae4a',g='#ffe79a',K='#8d5f24',W='#f3e6c4',T='#2f6f73',H='#c79a62',h='#a87a47',C='#33241b',E='#8d9aa0',e='#dfe8e8',s='#56646c';
  for(let y=-14;y<=14;y++)for(let x=-9;x<=9;x++){const o=oval(x,y),l=-x-y*.6,i=brett(x),naht=i>0&&Math.round(x)===B[i][0],roh=x>1&&y>4&&o>.72&&x+y>9;let c;
   if(roh)c=naht?h:(x*3+y*5)%7===0?h:H;               // noch nicht bemalt
   else if(o>.86)c=(x+y+60)%3===0?W:T;                // äußeres Band: blaugrün mit weißen Perlen
   else if(o>.74)c=l>0?g:G;                           // schmaler Goldstreifen
   else c=naht?d:l>5?r:l>-6?R:d;                      // rotes Feld
   z.pix(x,y,c)}
  // Kohleskizze auf dem rohen Holz
  z.pix(4,9,C);z.pix(5,8,C);z.pix(6,6,C);z.pix(3,11,C);
  // Rosetten oben und unten, Ranken daneben
  for(const y of [-7,7]){z.pix(0,y,g);for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])z.pix(a,y+b,W);for(const a of [-3,3]){z.pix(a,y,G);z.pix(a+Math.sign(a),y-Math.sign(y),G)}}
  // Kranz um das Buckelloch
  for(let i=0;i<20;i++){const w=i/20*Math.PI*2;z.pix(Math.round(4.3*Math.cos(w)),Math.round(4.3*Math.sin(w)),i%2?'#6f9a45':'#3f6a34')}
  z.pix(0,-4,g);z.pix(0,4,g);
  // Eisenbuckel mit vier Nägeln
  z.kreis(0,0,3,s);z.kreis(0,0,2,E);z.pix(-1,-1,e);z.pix(0,-1,e);z.pix(-1,0,e);z.pix(1,1,s);z.pix(0,2,N);
  // Kerbe im Rot, darunter helles Holz
  z.line(-5,-5,-4,-3,H);z.pix(-5,-4,N)},
 hinten(z,q){const H='#b98a55',h='#a07343',d='#7d5530',D='#432b1a',L='#d3a870',f=z.farben,S='#8d9aa0',e='#dfe8e8',R='#a02c28';
  // blanke Bretter mit Maserung, am Rand ist rote Farbe herumgelaufen
  for(let y=-14;y<=14;y++)for(let x=-9;x<=9;x++){const i=brett(-x),n=i>0&&Math.round(-x)===B[i][0],o=oval(x,y);z.pix(x,y,n?D:o>.9&&(x*5+y*3+90)%7<3?R:(x*4+Math.floor(y/3)+80)%5===0?d:i%2?h:-x-y>9?L:H)}
  // zwei Querleisten, mit Nägeln
  for(const y of [-8,7]){z.rect(-6,y-1,13,4,D);z.rect(-5,y,11,2,'#8a5e35');z.rect(-5,y,11,1,L);for(const x of [-4,0,4])z.pix(x,y,S)}
  // Buckelloch, davor der Griff aus Holz mit Lederwicklung
  z.kreis(0,0,3.6,D);z.kreis(0,0,2.6,'#2a2f33');z.rect(-7,-1,15,3,D);z.rect(-6,-1,13,2,f.leder);z.rect(-6,-1,13,1,'#b98352');z.rect(-7,-1,2,3,S);z.rect(6,-1,2,3,S);z.pix(-7,-1,e);z.pix(6,-1,e);for(const x of [-2,0,2])z.pix(x,0,'#4c2f1b')}
 })
}
