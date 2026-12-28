// NS095 Palisade Royal (Turmschild 5). Vorbild: der Pfahlzaun des Marschlagers (Vallum): ungleich lange, zugespitzte Pfähle nebeneinander, mit Querhölzern und Seil verbunden. Hier in der Ausgabe fürs Kaiserzelt: schwarz gebeizt, jede Spitze vergoldet, die Querhölzer enden seitlich selbst als Goldspitzen.
(()=>{
 // fünf Pfähle: [Mitte, oberste Spitze, unterste Spitze]
 const P=[[-10,-18,18],[-5,-21,20],[0,-17,22],[5,-22,19],[10,-19,17]],Q=[-9,8];
 const halb=(p,y)=>{const d=Math.min(y-p[1],p[2]-y);return d<0?-1:d<2?0:d<5?1:2};
 const pfahl=(x,y)=>P.findIndex(p=>Math.abs(x-p[0])<=halb(p,y));
 const quer=(x,y)=>Q.some(q=>Math.abs(y-q)<=(Math.abs(x)<=12?2:Math.abs(x)<=14?1:0)&&Math.abs(x)<=16);
 const D='#1c1311',G=['#c8922f','#f2cc66','#fff2b8','#7d5518'];
AT3ARSENALBILD.neu('ns095',{
 satz:'Keeps the poor out. The rich are already behind it.',
 umriss:(x,y)=>{x=Math.round(x);y=Math.round(y);return pfahl(x,y)>=0||quer(x,y)},
 vorn(z,q){const f=z.farben,H=['#5b3a2c','#845a42','#38221b'],K=['#4a2e25','#6f4937','#2c1a15'];
  z.rect(-18,-25,37,48,D);
  P.forEach((p,i)=>{const C=i%2?K:H,go=p[1]+9,gu=p[2]-6;
   for(let y=p[1];y<=p[2];y++){const h=halb(p,y),gold=y<go||y>gu;for(let d=-h;d<=h;d++){const x=p[0]+d;
     z.pix(x,y,gold?(d<0?G[1]:d>1||d===h&&h?G[3]:G[0]):d===-2?C[1]:d===2?D:d===1?C[2]:C[0])}}
   // Kante der Vergoldung: gezackt, darunter Schatten
   for(let d=-2;d<=1;d++)z.pix(p[0]+d,go+(d&1?1:0),d&1?G[3]:D);
   z.pix(p[0]-1,p[1]+5,G[2]);z.pix(p[0]-1,p[1]+6,G[2]);
   // Maserung und Astloch
   z.line(p[0]-1,-1-i%3,p[0]-1,3,C[1]);if(i%2){z.pix(p[0]-1,4,D);z.pix(p[0]-1,5,C[1])}});
  // Querhölzer mit Goldspitzen, Schatten darunter
  for(const y of Q){z.rect(-12,y+3,25,1,'#120b0a');z.rect(-13,y-2,27,5,D);z.rect(-12,y-1,25,3,H[0]);z.rect(-12,y-1,25,1,'#a37355');z.rect(-12,y+1,25,1,H[2]);
   for(const s of [-1,1]){z.rect(s<0?-14:12,y-1,3,3,G[0]);z.rect(s<0?-14:12,y-1,3,1,G[1]);z.rect(s<0?-14:12,y+1,3,1,G[3]);z.pix(s*15,y,G[1]);z.pix(s*16,y,G[0])}
   // Seil aus Purpur und Gold über jedem zweiten Pfahl gekreuzt, sonst Goldnagel
   for(const x of [-5,5]){z.rect(x-2,y-2,5,5,'#3a1430');for(let i=-2;i<=2;i++){z.pix(x+i,y+i,'#b0468c');z.pix(x+i,y-i,'#d877b0')}z.pix(x,y,G[2])}
   for(const x of [-10,0,10]){z.rect(x,y,2,2,D);z.pix(x,y,G[2]);z.pix(x+1,y,G[0])}}
  // Mitte: Goldkranz um das Hausfeld
  z.kreis(0,-1,6,D);z.kreis(0,-1,5,G[0]);
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2,x=Math.round(Math.cos(a)*5),y=Math.round(Math.sin(a)*5)-1;z.pix(x,y,x+y<-1?G[2]:i%2?G[1]:G[3])}
  z.kreis(0,-1,3,D);z.kreis(0,-1,2,f.stoff);z.pix(-1,-2,'#ffffff90');z.pix(1,1,'#00000060');
  // eine Spitze war schon im Einsatz: Blut läuft von ihr den Pfahl hinab
  z.rect(5,-19,1,3,'#a3201c');z.rect(4,-16,2,4,'#a3201c');z.rect(5,-15,1,4,'#6d1412');z.pix(6,-14,'#7d1614');z.pix(4,-6,'#7d1614')},
 hinten(z,q){const f=z.farben,H=['#8a6243','#ab7f58','#5f402b'];
  z.rect(-18,-25,37,48,D);
  // rohe Rückseite der Pfähle, Gold nur an den Spitzen übergelaufen
  for(const p of P)for(let y=p[1];y<=p[2];y++){const h=halb(p,y),gold=y<p[1]+7||y>p[2]-4;for(let d=-h;d<=h;d++)z.pix(-p[0]+d,y,gold?(d<0?G[1]:d===h&&h?G[3]:G[0]):d===-2?H[1]:d===2?D:(y*3+p[0]+60)%11<3&&d===0?H[2]:H[0])}
  for(const y of Q){z.rect(-13,y-2,27,5,D);z.rect(-12,y-1,25,3,'#6b4830');z.rect(-12,y-1,25,1,H[1]);for(const s of [-1,1]){z.rect(s<0?-14:12,y-1,3,3,G[0]);z.rect(s<0?-14:12,y+1,3,1,G[3]);z.pix(s*15,y,G[1]);z.pix(s*16,y,G[0])}
   for(const x of [-5,5]){z.rect(x-1,y-2,3,5,'#3a1430');z.rect(x-1,y-2,1,5,'#d877b0');z.rect(x+1,y-2,1,5,'#b0468c')}}
  // Purpurpolster, Armriemen und Griff
  z.rect(-7,-5,15,10,D);z.rect(-6,-4,13,8,'#6a2a57');z.rect(-6,-4,13,1,'#a2508a');z.rect(-6,3,13,1,'#43183a');for(const x of [-4,4])z.pix(x,2,G[1]);
  z.rect(-8,-2,17,4,D);z.rect(-8,-2,17,3,f.leder);z.rect(-8,-2,17,1,'#a5794c');z.pix(-7,-1,G[2]);z.pix(7,-1,G[2])}
})})();
