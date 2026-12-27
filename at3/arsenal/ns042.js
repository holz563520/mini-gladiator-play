// NS042 Tavern Table (Rundschild 0+). Vorbild: der einfachste römische Tisch, rund auf drei schrägen Beinen (Cilliba; so in Schenken und auf Trinkszenen). Platte aus drei Brettern, voll Becherränder, eingeritzter Zeche und Kerzenwachs; die drei Beine stehen noch schräg über den Rand hinaus, eines ist abgebrochen.
AT3ARSENALBILD.neu('ns042',(()=>{
 const D='#2a1a10',BEIN=[[Math.PI/2,20],[Math.PI*1.17,20],[-Math.PI*.17,17]].map(([a,l])=>[Math.cos(a),Math.sin(a),l]);
 // Platte: rund, rechts unten mit dem Beil eine Kerbe herausgehauen
 const platte=(x,y)=>x*x+y*y<=146&&!(x+y>14&&Math.abs(x-y-1)<(x+y-14)*.9);
 // Bein k: [Weg vom Mittelpunkt, quer] oder null; unten ein dickerer Fuß, das dritte splittrig abgebrochen
 const bein=(x,y,k)=>{const [c,s,l]=BEIN[k],d=x*c+y*s,q=y*c-x*s,e=k===2?l-Math.abs((Math.round(q)+9)%3-1)*1.6:l;return d>=5&&d<=e&&Math.abs(q)<=(k<2&&d>l-3?3.4:2.4)?[d,q]:null};
 const einBein=(x,y)=>bein(x,y,0)||bein(x,y,1)||bein(x,y,2);
 const beine=(z,s)=>{for(let y=-21;y<=21;y++)for(let x=-21;x<=21;x++)for(let k=0;k<3;k++){const b=bein(s*x,y,k);if(!b)continue;const [d,q]=b,l=BEIN[k][2],h=k===0?-s*q:k===1?q:-q;
   // hell auf der oberen linken Kante, dunkel gegenüber; Ring und Fuß gedrechselt, Bruch hell
   z.pix(x,y,k===2&&d>l-2?'#e8c997':k<2&&d>l-4&&d<l-2?D:(k?q:q*s)<-1.3&&k===1||h>1.2?'#c08a55':h<-1.2?'#5e3d23':'#94643b')}};
 return{
 satz:'Four rounds paid. The fifth one is coming at you.',
 umriss:(x,y)=>platte(x,y)||!!einBein(x,y),
 vorn(z,q){const A=['#c99c64','#e2bd86','#a87a48'],B=['#bd8e57','#d6ae76','#9b6e40'],F='#7a5230',W='#5e2430',w='#8a4a48',H='#f3dcae';
  beine(z,1);
  // Schatten der Platte auf den Beinen
  for(let y=-14;y<=14;y++)for(let x=-14;x<=14;x++)if(!platte(x,y)&&x*x+y*y<186&&einBein(x,y))z.pix(x,y,'#3f2716');
  // drei breite Bretter, helle blank gewischte Fläche, dicke Kante: oben links Licht, unten rechts Schatten
  for(let y=-13;y<=13;y++)for(let x=-13;x<=13;x++){if(!platte(x,y))continue;const b=y<-4?0:y<5?1:2,C=b%2?A:B,r=Math.hypot(x,y),l=x+y;
   z.pix(x,y,r>11.2?(l<-7?H:l>5?'#6b4526':C[2]):y===-4||y===5?F:y===-3||y===6?C[1]:C[0])}
  // wenige Maserzüge
  z.line(-8,-8,-4,-8,B[2]);z.line(3,-10,6,-10,B[2]);z.line(-10,3,-7,3,A[2]);z.line(4,8,6,8,B[2]);z.line(7,-1,10,-1,A[2]);
  // frische Hiebkerbe
  z.pix(7,6,H);z.pix(8,6,H);z.pix(7,7,H);
  // drei Becherränder, weinrot eingetrocknet: zwei ganze, die sich schneiden, einer nur halb
  const ring=(cx,cy,r,c,auf)=>{for(let i=0;i<40;i++){const a=i/40*Math.PI*2;if(auf&&auf(a))continue;z.pix(Math.round(cx+Math.cos(a)*r),Math.round(cy+Math.sin(a)*r),c)}};
  ring(-5,0,3.6,W);ring(-1,5,4.4,W);ring(6,-1,3,w,a=>a>.9&&a<4);
  // letzter Schluck im Rand, ein Tropfen läuft weg
  z.line(-1,9,-1,11,W);z.pix(-2,9,w);z.pix(0,9,w);z.pix(-5,3,w);
  // eingeritzte Zeche: vier Striche, einer quer
  for(const x of [1,3,5,7])z.line(x,-9,x,-7,F);z.line(0,-7,8,-9,'#4a2d18');
  // Kerzenstummel, festgeklebt
  z.rect(-10,-8,4,5,D);z.rect(-9,-7,2,3,'#f6efd8');z.pix(-8,-5,'#cfc3a0');z.pix(-9,-8,'#e8a13a')},
 hinten(z,q){const f=z.farben,C=['#6f4a2b','#865c38','#523520'];
  // Unterseite: roh und dunkel, zwei Querleisten, darauf die Beine in ihren Zapfen
  for(let y=-13;y<=13;y++)for(let x=-13;x<=13;x++){if(!platte(-x,y))continue;const v=y+Math.floor((13-x)*.08),i=(v+13)%6,r=Math.hypot(x,y);z.pix(x,y,r>11.3?(x+y<-7?'#a87546':D):i===0?D:i===1?C[1]:(x*7+v*5+200)%13<2?C[2]:C[0])}
  for(const x of [-7,6]){z.rect(x-1,-8,4,17,D);z.rect(x,-7,2,15,'#93663d');z.rect(x,-7,1,15,'#b5824f')}
  // Umriss der Beine dunkel absetzen, dann Holz
  for(let y=-14;y<=14;y++)for(let x=-14;x<=14;x++)if(platte(-x,y)&&!einBein(-x,y)&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>einBein(-x-a,y+b)))z.pix(x,y,D);
  beine(z,-1);
  // ein angetrockneter Klumpen, den jemand unter den Tisch geklebt hat
  z.rect(2,-10,3,3,D);z.pix(3,-9,'#c7a7a0');z.pix(2,-9,'#a87f78');z.pix(3,-8,'#a87f78');
  // Griff: Gürtel quer über beide Leisten genagelt, in der Mitte die Faustschlaufe
  z.rect(-9,-2,19,5,D);z.rect(-8,-1,17,3,f.leder);z.rect(-8,-1,17,1,'#a8754c');z.rect(-3,-2,7,5,D);z.rect(-2,-1,5,3,'#c9b284');for(const x of [-1,1])z.line(x,-1,x,1,'#8d7548');
  for(const x of [-7,7]){z.pix(x,0,'#d5dada')}}
}})());
