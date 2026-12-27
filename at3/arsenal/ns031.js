// NS031 Rotella (Kleiner Rundschild 3). Vorbild: stählerne Rundschilde aus Norditalien, um 1550–1600 (New York, Cleveland): leicht gewölbt, blank poliert, am Rand ein geätztes Band mit Ranken, Kordelrand, Messingnieten, in der Mitte ein kleiner gedrehter Dorn. Innen Stofffutter mit Armpolster und zwei Riemen; die Franse des Futters schaut unten heraus, daran erkennt man ihn als Schatten.
AT3ARSENALBILD.neu('ns031',{
 satz:'Polished every morning. A fine last mirror.',
 umriss:(x,y)=>{const X=Math.round(x),a=Math.abs(X);if(Math.hypot(x,y+3)<=9.4)return true;
  // Franse: vier dicke Zotteln nur unten, verschieden lang
  if(y<0||a>7)return false;return X%4===0?y<=7.4:y<=[9.4,11.4,11.4,8.4][Math.floor((X+7)/4)]},
 vorn(z,q){const f=z.farben,M='#a9b7bd',L='#c9d4d8',H='#f8fdfb',S='#84949c',D='#596971',A='#343e46',G='#d6a84a',g='#fbe08c',K='#8a6428';
  // Franse in der Farbe des Hauses, goldener Knoten oben, helle Spitzen
  z.rect(-13,2,27,13,f.stoff);for(let i=0;i<4;i++){const x=(-6+4*i)*1,u=[9,11,11,8][i];z.rect(x-1,3,3,11,f.stoff);z.line(x,8,x,u-2,'#e2c27a');z.pix(x,7,G);z.pix(x,u-1,G)}for(const x of [-4,0,4])z.line(x,3,x,8,'#2c1d1a');
  // blanker Stahl: ruhiger Verlauf, ein breiter Spiegelstreifen
  for(let y=-13;y<=7;y++)for(let x=-10;x<=10;x++){const v=y+3,e=Math.hypot(x,v),d=x-v,l=-x-v;if(e>9.9)continue;let c;
   if(e<=5.6)c=d>=0&&d<=2?H:d===3||d===-1?L:l<-4?S:l>4?L:M;
   else if(e<=7.9)c=A;
   else c=l>5?g:l<-7?K:G;
   z.pix(x,y,c)}
  // geätzte Ranke: acht goldene Bögen, abwechselnd innen und außen, dazwischen je ein Blatt
  for(let i=0;i<16;i++){const w=i/16*Math.PI*2+.2,r=i%2?6.3:7.4;z.pix(Math.round(r*Math.cos(w)),Math.round(r*Math.sin(w))-3,i%2?G:g)}
  // Kordel: Kerben im Rand
  for(let i=0;i<20;i++){const w=i/20*Math.PI*2;z.pix(Math.round(8.9*Math.cos(w)),Math.round(8.9*Math.sin(w))-3,K)}
  // gedrehter Dorn auf Rosette
  z.kreis(0,-3,1.6,K);z.pix(-1,-4,g);z.pix(0,-4,G);z.pix(-1,-3,G);z.pix(0,-3,H);z.pix(1,-2,D);
  // Schramme
  z.line(-4,-1,-2,0,D)},
 hinten(z,q){const f=z.farben,B='#7a2f2b',V='#9c4640',X='#4e1c1b',G='#d6a84a',S='#7e8e96',L='#b7c4c9',D='#3a2016';
  z.rect(-13,2,27,13,f.stoff);for(let i=0;i<4;i++){const x=(-6+4*i)*-1,u=[9,11,11,8][i];z.rect(x-1,3,3,11,f.stoff);z.line(x,8,x,u-2,'#e2c27a');z.pix(x,7,G);z.pix(x,u-1,G)}for(const x of [-4,0,4])z.line(x,3,x,8,'#2c1d1a');
  // Futter aus rotem Tuch, gesteppt, mit Messingnieten am Stahlrand
  for(let y=-13;y<=7;y++)for(let x=-10;x<=10;x++){const v=y+3,e=Math.hypot(x,v);if(e>9.9)continue;z.pix(x,y,e>8.3?(x+v<0?'#6b7b83':'#93a3ab'):e>7?X:(x+v+40)%4===0||(x-v+40)%4===0?X:x+v<-3?B:x+v>5?V:B)}
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2+.3;z.pix(Math.round(7.4*Math.cos(a)),Math.round(7.4*Math.sin(a))-3,G)}
  // Armpolster, Armriemen mit Schnalle und Griffriemen
  z.rect(-5,-6,11,6,D);z.rect(-4,-5,9,4,'#c9a26a');z.line(-4,-5,4,-5,'#e2c490');for(const x of [-2,1])z.line(x,-4,x,-2,'#9b7443');
  z.rect(-5,-8,3,10,D);z.rect(-5,-8,2,10,f.leder);z.rect(-6,0,4,2,G);z.pix(-5,0,D);
  z.rect(3,-7,3,9,D);z.rect(3,-7,2,9,'#8f5b34');for(const y of [-8,2]){z.pix(4,y,L);z.pix(-4,y,L)}}
});
