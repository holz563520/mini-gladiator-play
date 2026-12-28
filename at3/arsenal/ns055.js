// NS055 Lakonian Lambda (Mittlerer Rundschild 5). Vorbild: der spartanische Schild mit dem Λ für Lakedaimon. Einziger Beleg ist eine Komödienzeile des Eupolis über die „blitzenden Lambdas“; Xenophon nennt nur blank polierte Bronze. Darum ist das Zeichen hier ein poliertes Bronzeblech, aufgenietet auf Rot, so groß, dass Spitze und Füße über den Rand ragen.
AT3ARSENALBILD.neu('ns055',(()=>{
 const scheibe=(x,y,r=152)=>x*x+y*y<=r;
 // Abstand von der Mittellinie eines Schenkels (a = |x|), waagrecht gemessen; unten ein kleiner Fuß
 const quer=(a,y)=>a-(y+15)*.35,bein=(a,y)=>y>=-16.5&&y<=16.5&&Math.abs(quer(a,y))<=(y>14.4?3.1:2.1);
 return{
 satz:'L for Lakonia. Also for the last thing he saw.',
 umriss:(x,y)=>scheibe(x,y)||bein(Math.abs(x),y),
 vorn(z,q){const f=z.farben,R='#a3241f',H='#cf4636',S='#741512',T='#4a0d0c',G='#d9a441',L='#ffe9a6',W='#fffdf0',g='#94611f',D='#5b3510';
  for(let y=-13;y<=13;y++)for(let x=-13;x<=13;x++){if(!scheibe(x,y))continue;const r=Math.hypot(x,y),l=x+y;
   // Bronzerand, Ring in der Farbe des Hauses, gewölbtes Rot mit Licht oben links
   z.pix(x,y,r>10.3?(l<-8?L:l>8?g:G):r>9.3?f.stoff:r>8.6?T:l<-6?H:l>6?S:R)}
  for(let y=-18;y<=17;y++)for(let x=-18;x<=18;x++){const a=Math.abs(x);
   // Schlagschatten des Blechs auf dem Rot, rechts unten
   if(!bein(a,y)){if(scheibe(x,y,96)&&bein(Math.abs(x-1),y-1))z.pix(x,y,T);continue}
   const d=quer(a,y)*(x<0?-1:1),glanz=((x-y*2)%19+19)%19;
   z.pix(x,y,y>14.4?(y>15.4?g:G):d<-.7?L:d>.8?g:glanz<2?W:G)}
  // Naht in der Spitze, Niete
  z.pix(0,-13,L);z.pix(0,-14,L);z.pix(0,-9,g);
  for(const s of [-1,1])for(const y of [-7,2,11])z.pix(s*Math.round((y+15)*.35),y,D);
  // eine Schramme im Rot
  z.line(-1,4,2,6,H)},
 hinten(z,q){const f=z.farben,W='#9a6b3d',V='#bd8a55',X='#6d4727',D='#38210f',G='#d9a441',L='#ffe9a6',g='#94611f',N='#d8c08a';
  // Füße und Spitze des Blechs schauen hinter dem Rand hervor, von hinten matt
  for(let y=-18;y<=17;y++)for(let x=-18;x<=18;x++)if(bein(Math.abs(x),y))z.pix(x,y,y>14.4?g:quer(Math.abs(x),y)*(x<0?-1:1)<-1?G:'#b07a2c');
  // Schale aus Holzleisten, Rand aus Bronze
  for(let y=-13;y<=13;y++)for(let x=-13;x<=13;x++){if(!scheibe(x,y))continue;const r=Math.hypot(x,y),l=x+y;z.pix(x,y,r>10.3?(l<-8?L:l>8?g:G):r>9.6?D:(x+40)%4===1?X:l>7?X:l<-8&&r>7?X:(x+40)%4===2?V:W)}
  // Schnur rundum, an Ringen gehalten
  for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4,b=a+Math.PI/8;z.pix(Math.round(Math.cos(a)*8.6),Math.round(Math.sin(a)*8.6),L);z.pix(Math.round(Math.cos(b)*7.6),Math.round(Math.sin(b)*7.6),N);for(const c of [a+.2,a+.55])z.pix(Math.round(Math.cos(c)*8),Math.round(Math.sin(c)*8),N)}
  // Armschiene aus Bronze in der Mitte, Lederfutter, Handgriff am Rand
  z.rect(-3,-9,6,19,D);z.rect(-2,-9,4,18,g);z.rect(-2,-9,1,18,G);z.rect(-3,-4,7,9,D);z.rect(-3,-4,6,8,G);z.rect(-3,-4,6,1,L);z.rect(-2,-2,4,4,'#5a3a26');z.rect(-2,-2,4,1,'#7d5437');z.rect(-3,3,6,1,g);
  z.rect(6,-4,3,9,D);z.rect(6,-3,2,7,f.leder);z.pix(6,-4,L);z.pix(6,4,L)}
}})());
