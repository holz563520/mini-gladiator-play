// NS072 Ishlangu (Scutum 3+). Vorbild: der große Kriegsschild isihlangu der Nguni-Völker im südlichen Afrika, rund 1,2 bis 1,5 m hoch: spitzovale Rinderhaut mit Haar, zwei Reihen waagerechter Schlitze mit durchgezogenen Fellstreifen (amagabelo), innen ein Stock über die ganze Höhe, der oben mit Fell umwickelt übersteht.
// lebt: die Fellquaste oben weht. Sie sitzt auch im Standbild, bewegt werden nur ein paar Haare an ganzen Bildpunkten.
(()=>{const w=y=>9.9*Math.pow(Math.max(0,1-Math.pow(Math.abs(y-2)/17.4,1.9)),.72),QU=[[1,3],[0,4],[-2,4],[-3,4],[-3,3],[-3,2],[-2,2]],quaste=(x,y)=>{const r=QU[Math.round(y)+23];return !!r&&x>=r[0]-.5&&x<=r[1]+.5},
 drin=(x,y)=>quaste(x,y)||y>-17&&y<=22.5&&Math.abs(x)<=1.5||y>=-15&&y<=19&&Math.abs(x)<=w(y);
AT3ARSENALBILD.neu('ns072',{
 satz:'Hide on a stick. Much like the last man who dropped it.',
 umriss:drin,
 vorn(z,q){const rot=z.farben.stoff==='#854b3e',
  A=rot?['#a5502f','#c8744a','#793720']:['#ece4d0','#fdf8ea','#c6b797'],B=rot?['#efe3c8','#fff8e4','#c9b48c']:['#2c2623','#4b413b','#191514'],D='#1b1310',H=['#94683f','#c0925c','#5e3f26'],Q=['#c59a5a','#ecd09a','#7c5830','#3b2718'];
  // Haarkleid: Grundfarbe links hell, rechts im Schatten, große Flecken mit ausgefranstem Rand
  const F=[[-6,-6,4.6,4],[6,-9,3.4,3.6],[7,5,4.4,5.2],[-7,9,3.6,4],[-2,17,3.4,2.4],[1,-13,2,1.6]];
  for(let y=-17;y<=21;y++)for(let x=-11;x<=11;x++){const r=((x*13+y*29+400)%7)*.045,fl=F.some(([a,b,c,d])=>Math.hypot((x-a)/c,(y-b)/d)<.88+r),P=fl?B:A,li=x+(y-2)*.3,haar=(x*5+y*11+300)%9===0;
   z.pix(x,y,li<-6?P[haar?0:1]:li>6?P[haar?0:2]:haar?P[(x+y)&1?1:2]:P[0])}
  // Rand: eingerollte Haut
  for(let y=-15;y<=19;y++){const b=Math.floor(w(y));z.pix(-b+1,y,A[1]);z.pix(b-1,y,rot?'#5d2917':'#9c8b6b')}
  // zwei Reihen Schlitze: Streifen der anderen Farbe, oben hell, unten Schatten im Schlitz
  for(const s of [-1,1])for(let y=-11;y<=15;y+=3){const x=s<0?-5:2;z.rect(x,y+1,4,1,D);z.rect(x,y,4,1,rot?'#fff3d6':(y+11)%6?'#181412':'#181412');z.rect(x+1,y+1,2,1,rot?'#cdb98f':'#57493f');if(!rot){z.pix(x-1,y,'#fdf8ea');z.pix(x+4,y,'#d8cbb0')}}
  // der Stock schaut unten heraus
  z.rect(-1,19,3,5,H[0]);z.rect(-1,19,1,5,H[1]);z.rect(1,19,1,5,H[2]);z.rect(-1,-18,3,3,H[0]);z.rect(-1,-18,1,3,H[1]);
  // Quaste aus Fell, darunter mit Riemen umwickelt
  for(let y=-23;y<=-17;y++)for(let x=-4;x<=4;x++)z.pix(x,y,(x+y&3)===0?Q[2]:x<0?Q[1]:x<2?Q[0]:Q[2]);for(const x of [-2,1])z.pix(x,-19,Q[3]);z.rect(-2,-17,5,1,Q[3]);z.rect(-1,-16,3,1,z.farben.stoff)},
 hinten(z,q){const rot=z.farben.stoff==='#854b3e',W=['#c9a677','#dfc294','#9c794f','#6f5233'],H=['#94683f','#c99a62','#5e3f26'],D='#2b1c12',S=rot?'#efe3c8':'#2c2623',Q=['#c59a5a','#ecd09a','#7c5830','#3b2718'];
  // Fleischseite der Haut mit Falten
  for(let y=-17;y<=21;y++)for(let x=-11;x<=11;x++){const li=x+(y-2)*.3,b=w(y);z.pix(x,y,b-Math.abs(x)<2?W[3]:li<-5?W[1]:li>6?W[2]:(x*7+y*3+200)%19===0?W[2]:W[0])}
  for(const [x,a,b] of [[-7,-3,3],[7,-4,2],[-6,9,13],[6,8,13]])z.line(x,a,x+(x<0?1:-1),b,W[2]);
  // Fellstreifen kommen durch die Schlitze
  for(const s of [-1,1])for(let y=-10;y<=15;y+=3){const x=s<0?-5:3;z.rect(x,y,3,1,S);z.rect(x,y+1,3,1,W[3])}
  // Stock über die ganze Höhe, durch Schlaufen aus Haut gesteckt
  z.rect(-1,-18,4,42,D);z.rect(-1,-18,3,42,H[0]);z.rect(-1,-18,1,42,H[1]);z.rect(1,-18,1,42,H[2]);for(const y of [-7,1,10])z.pix(0,y,H[2]);
  for(const y of [-12,-5,6,14]){z.rect(-3,y+2,8,1,D);z.rect(-3,y,7,2,W[1]);z.rect(-3,y+1,7,1,W[2])}
  // Griff: die Faust fasst den Stock selbst, Leder darum
  z.rect(-1,-2,4,7,D);z.rect(-1,-2,3,7,z.farben.leder);for(let y=-1;y<5;y+=2)z.line(-1,y,1,y,D);z.pix(-1,-2,'#b98350');z.pix(-1,0,'#b98350');z.pix(-1,2,'#b98350');
  for(let y=-23;y<=-17;y++)for(let x=-4;x<=4;x++)z.pix(x,y,(x-y&3)===0?Q[2]:x<0?Q[1]:x<2?Q[0]:Q[2]);z.rect(-2,-17,5,1,Q[3]);z.rect(-1,-16,3,1,z.farben.stoff)},
 // Haare in der Quaste: drei Stellungen, ganze Bildpunkte, bleibt im Umriss
 lebt(ctx,t,pose){const s=Math.round(Math.sin(t*2.6)+.45*Math.sin(t*6.1)),p=(x,y,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x-.5,y-.5,1,h)};const v=pose&&pose.hinten?-1:1;p(v*2,-22+(s>0),1,'#fff0c4');p(v*(1+s),-21,2,'#ecd09a');p(v*(s-1),-20,2,'#fff0c4');p(v*(1-s),-20,2,'#3b2718');p(v*(2-(s<0)),-20,2,'#7c5830')}
})})();
