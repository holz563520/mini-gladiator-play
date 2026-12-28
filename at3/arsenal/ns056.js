// NS056 Gorgon's Cousin (Mittlerer Rundschild 5+). Vorbild: Bronzebeschläge archaischer Schilde aus Olympia (6. Jh. v. Chr.) mit dem Gorgoneion: Glotzaugen, gebleckte Hauer, heraushängende Zunge, Haar aus Schlangen. Hier läuft ein Kranz aus Schlangenleibern um den Rand, sechs Köpfe bäumen sich als Haar darüber auf.
AT3ARSENALBILD.neu('ns056',(()=>{
 const N=8,scheibe=(x,y,r=123)=>x*x+y*y<=r;
 // Schlange k: Hals schlängelt vom Rand nach außen, vorn ein dickerer Kopf. Punkte und Halbmesser
 const S=[];for(let k=0;k<N;k++){if(k===3||k===4)continue;const w=(k+.5)*Math.PI*2/N-Math.PI/2,s=k<N/2?1:-1,c=(r,a)=>[Math.cos(w+a*s)*r,Math.sin(w+a*s)*r];S.push([[...c(10.6,-.2),2],[...c(12.5,-.2),1.8],[...c(14.1,-.1),1.85],[...c(15,.05),1.8],[...c(14.4,.2),2.1],[...c(13.5,.28),1.4]])}
 const inS=(x,y)=>S.some(P=>P.some(([a,b,r])=>(x-a)**2+(y-b)**2<=r*r));
 const kopf=(z,m)=>S.forEach((P,k)=>{const A=k%2?['#7f9a4e','#b9cc7a','#4d6430']:['#4f8a78','#93c9b2','#2c5a4e'];
   for(let y=-20;y<=20;y++)for(let x=-20;x<=20;x++){for(let i=P.length-1;i>=0;i--){const[a,b,r]=P[i],X=x*m;if((X-a)**2+(y-b)**2<=r*r){const l=(x-a*m)+(y-b);z.pix(x,y,m<0?(l<-.6?A[0]:A[2]):l<-.7?A[1]:l>1?A[2]:A[0]);break}}}
   // Auge und Zunge
   if(m>0){const[a,b]=P[4];z.pix(Math.round(a),Math.round(b),k%2?'#d8322a':'#ffd84a')}});
 return{
 satz:"Family resemblance only. Nobody turns to stone, they just stop moving.",
 umriss:(x,y)=>scheibe(x,y)||inS(x,y),
 vorn(z,q){const f=z.farben,G='#d29a3c',L='#f7d684',W='#fff4c8',g='#94621f',D='#3f2410',R='#b8242a',r='#e0554c',Z='#fbf3dc';
  kopf(z,1);
  for(let y=-11;y<=11;y++)for(let x=-11;x<=11;x++){if(!scheibe(x,y))continue;const d=Math.hypot(x,y),l=x+y,w=Math.atan2(y,x);
   // geflochtener Kranz aus Schuppenleibern, innen ein Ring in der Farbe des Hauses, dann das Gesicht
   const t=(Math.floor((w+Math.PI)*8+d*1.1)%4+4)%4;
   z.pix(x,y,d>8.9?(t===0?'#27473c':t===1?'#93c9b2':t===2?'#4f8a78':'#7f9a4e'):d>8?D:l<-6?L:l>6?g:G)}
  // Stirnlocken als Buckelreihe
  for(const x of [-6,-4,-2,0,2,4,6]){const y=Math.round(-7+x*x*.07);z.pix(x,y,f.stoff);z.pix(x,y+1,D)}
  // Brauen, Glotzaugen
  for(const s of [-1,1]){z.line(s*1,-3,s*5,-5,D);z.rect(s>0?2:-5,-3,4,3,D);z.rect(s>0?2:-4,-3,3,2,Z);z.pix(s*3,-3,'#1a1210');z.pix(s*3,-2,'#1a1210');z.pix(s*6,0,W);z.pix(s*5,1,L);z.pix(s*6,1,g)}
  // breite Nase
  z.rect(0,-3,1,3,L);z.rect(-1,0,3,1,L);z.pix(-1,1,D);z.pix(1,1,D);
  // Maul von Ohr zu Ohr, Zähne, vier Hauer, Zunge bis übers Kinn
  z.rect(-5,2,11,3,D);z.pix(-6,2,D);z.pix(6,2,D);for(let x=-4;x<=4;x++)z.pix(x,2,x%2?'#cdbf9a':Z);
  for(const s of [-1,1]){z.pix(s*5,2,Z);z.pix(s*5,3,Z);z.pix(s*3,4,Z);z.pix(s*3,3,Z)}
  z.rect(-1,3,3,4,R);z.rect(-1,3,1,3,r);z.pix(0,7,R);z.pix(0,4,'#7c1418');z.pix(0,5,'#7c1418');
  // Bart in Strichen
  for(const x of [-4,-2,2,4])z.pix(x,6,g)},
 hinten(z,q){const f=z.farben,W='#93663b',V='#b78551',X='#684426',D='#33200f',G='#d29a3c',L='#f7d684',g='#94621f';
  kopf(z,-1);
  for(let y=-11;y<=11;y++)for(let x=-11;x<=11;x++){if(!scheibe(x,y))continue;const d=Math.hypot(x,y),l=x+y;z.pix(x,y,d>9.4?(l<-6?L:l>6?g:G):d>8.6?D:(y+40)%5===1?X:l>7?X:(y+40)%5===2?V:W)}
  // umgeschlagene Enden der Schlangen
  for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4-Math.PI/2;z.pix(Math.round(Math.cos(a)*8),Math.round(Math.sin(a)*8),L)}
  // Armschiene, Griff, dazu ein zugenähter Riss
  z.rect(-3,-8,6,17,D);z.rect(-2,-8,4,16,g);z.rect(-2,-8,1,16,G);z.rect(-3,-4,7,9,D);z.rect(-3,-4,6,8,G);z.rect(-3,-4,6,1,L);z.rect(-2,-2,4,4,'#5a3a26');z.rect(-2,-2,4,1,'#7d5437');
  z.rect(5,-3,3,7,D);z.rect(5,-2,2,5,f.leder)}
}})());
