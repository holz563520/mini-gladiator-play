// NS065 Thureos (Scutum 1+). Vorbild: der große Ovalschild der hellenistischen Heere ab dem 3. Jh. v. Chr., von den Galatern übernommen; der Name kommt vom griechischen Wort für Tür. Holzplanken mit Haut oder Filz bezogen, lange Mittelrippe, darüber ein Spindelbuckel mit Eisenband. Die Mondsicheln in Dreiergruppen nach bemalten Grabstelen.
// Breiter und runder als der Republican Oval (NS063); die Rippe steht oben und unten über wie die Zapfen eines Türblatts in der Angel (Freiheit für den Umriss).
(()=>{const e=(x,y,a,b)=>x*x/(a*a)+y*y/(b*b)<=1,drin=(x,y)=>e(x,y,11.2,15.1)||Math.abs(x)<=2.5&&Math.abs(y)<=18.5,innen=(x,y,n)=>e(x,y,11.2-n,15.1-n);
AT3ARSENALBILD.neu('ns065',{
 satz:'Greek for door. It has been knocked on a lot.',
 umriss:drin,
 vorn(z,q){const rot=z.farben.stoff==='#854b3e',F=rot?['#a23f2f','#c9694c','#6f2822']:['#6b4a86','#8d6cab','#472f5c'],C=['#e3d3a8','#f6ebca','#b9a274','#8f7a50'],L=['#8a5a34','#c99158','#4a2d1a'],E=['#98a5aa','#e2eae9','#56636a'],X='#2a2320';
  for(let y=-19;y<=19;y++)for(let x=-12;x<=12;x++){const li=x+y*.35;
   if(!innen(x,y,2))z.pix(x,y,li<-5?L[1]:li<4?L[0]:L[2]);              // Lederkante
   else if(!innen(x,y,3))z.pix(x,y,li<-6?F[1]:li<5?F[0]:F[2]);       // farbiges Band
   else z.pix(x,y,li<-4?C[1]:li<4?C[0]:C[2])}
  // Fugen der Türplanken drücken sich durch die Haut
  for(const x of [-4,4])for(let y=-12;y<=12;y++)if(innen(x,y,3.4)&&(y*7+x+90)%5)z.pix(x,y,x<0?C[2]:C[3]);
  // Stiche in der Kante
  for(let y=-12;y<=12;y+=3){const b=Math.floor(11.2*Math.sqrt(1-y*y/228))-1;z.pix(-b,y,'#f1d7a2');z.pix(b,y,'#a9784a')}
  for(const x of [-5,-3,3,5]){z.pix(x,-13,'#f1d7a2');z.pix(x,13,'#a9784a')}
  // je Viertel eine kleine Mondsichel, nach außen offen
  for(const s of [-1,1])for(const t of [-1,1])for(const [a,b] of [[5,4],[4,5],[4,6],[4,7],[5,8]])z.pix(s*a,t*b,s<0?F[1]:F[0]);
  // Rippe über die ganze Höhe
  z.rect(-1,-18,3,37,L[2]);z.rect(-1,-18,2,37,L[0]);z.rect(-1,-18,1,37,L[1]);
  // Spindelbuckel aus Holz, davor ein schmales Eisenband mit runden Enden und Nieten
  z.poly([[.5,-12],[4,-4],[5,0],[4,5],[.5,13],[-3,5],[-4,0],[-3,-4]],L[2]);z.poly([[.4,-12],[3,-4],[4,0],[3,4],[.4,12],[-3,4],[-3.6,0],[-3,-4]],L[0]);z.poly([[-.2,-11],[0,11],[-2.4,4],[-3.2,0],[-2.4,-4]],L[1]);z.line(0,-9,0,9,'#e6b67c');
  z.rect(-7,-1,15,4,X);z.rect(-6,-2,13,6,X);z.rect(-7,-1,14,3,E[0]);z.rect(-6,-2,12,5,E[0]);z.rect(-6,-2,12,1,E[1]);z.pix(-7,-1,E[1]);z.rect(-6,2,12,1,E[2]);
  z.rect(-2,-2,2,4,E[1]);z.rect(3,-1,1,3,E[2]);z.rect(-3,-1,1,3,E[2]);z.pix(-1,-1,'#ffffff');for(const x of [-5,5])z.pix(x,0,X)},
 hinten(z,q){const f=z.farben,W=['#8d623b','#b4865a','#64442a'],D='#3a2618',L=['#8a5a34','#c99158','#4a2d1a'];
  // rohe Türplanken, umgeschlagene Lederkante, zwei Türleisten
  for(let y=-19;y<=19;y++)for(let x=-12;x<=12;x++){const p=((x+12)%5);z.pix(x,y,!innen(x,y,2)?(x<-3?L[1]:x<5?L[0]:L[2]):p===2?D:p===3?W[1]:(x*5+y*3+120)%11<2?W[2]:W[0])}
  for(const y of [-10,8]){z.rect(-8,y,17,3,W[2]);z.rect(-8,y,17,2,'#a87a4c');z.rect(-8,y,17,1,'#cfa06c');z.rect(-8,y+3,17,1,D);for(const x of [-6,0,6]){z.pix(x,y+1,'#d8dfde');z.pix(x+1,y+1,D)}}
  // Griffloch in Spindelform, davor der waagerechte Griff
  z.poly([[.5,-6],[4,-2],[4,3],[.5,7],[-3,3],[-3,-2]],D);z.poly([[.5,-5],[3,-2],[3,2],[.5,5],[-2,2],[-2,-2]],'#1d140d');
  z.rect(-7,-1,15,4,D);z.rect(-7,-1,15,2,'#7f8c92');z.rect(-7,-1,15,1,'#d3dcdd');z.rect(-3,-1,7,3,f.leder);z.rect(-3,-1,7,1,'#b98350');for(const x of [-2,0,2])z.pix(x,1,D);for(const x of [-6,6])z.pix(x,0,D)}
})})();
