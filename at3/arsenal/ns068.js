// NS068 Secutor Smooth (Scutum 2+). Vorbild: die Ausrüstung des Secutors, Gegner des Netzkämpfers: Sein Helm war glatt und rund mit nur zwei kleinen Augenlöchern, damit Netz und Dreizack abgleiten. Dieselbe Idee hier als Schild: Umriss frei nach dem Helm mit Kuppel und Nackenschirm, kein Buckel, kein Rand, keine Niete; die Augenlöcher sind nur aufgemalt.
(()=>{const w=y=>y<-7?9.6*Math.sqrt(Math.max(0,1-Math.pow((-7-y)/12.4,2))):y<4?9.6-(y+7)*.12:Math.min(10.6,8.3+(y-4)*.32),drin=(x,y)=>y>=-19&&y<=15.4-x*x*.035&&Math.abs(x)<=w(y);
AT3ARSENALBILD.neu('ns068',{
 satz:'Nothing for the net to grab. It found his foot.',
 umriss:drin,
 vorn(z,q){const rot=z.farben.stoff==='#854b3e',S=['#f4f8f6','#cdd8d9','#a3b1b6','#7f8f96','#5f6f77','#46545c','#8597a0'],F=rot?['#e08a66','#b9503c','#94382e','#6f2824','#531d1c','#8a3a2f']:['#7fb7c4','#3f8093','#2c6476','#204c5b','#173844','#2f6676'];
  // eine einzige gewölbte Fläche: Licht wandert von links oben nach rechts unten, ganz rechts ein schwacher Widerschein
  for(let y=-21;y<=16;y++)for(let x=-11;x<=11;x++){const b=Math.max(1,w(y)),u=x/b,v=(y+3)/19,l=u*.85+v*.45,naht=y>4+1.6*(1-u*u);
   if(naht){z.pix(x,y,u>.8?F[5]:l<-.5?F[0]:l<-.1?F[1]:l<.45?F[2]:l<.85?F[3]:F[4])}
   else{const h=Math.hypot((u+.42)*1.5,(v+.42)*1.15);z.pix(x,y,u>.86?S[6]:h<.16?S[0]:h<.42?S[1]:l<.12?S[2]:l<.5?S[3]:l<.85?S[4]:S[5])}}
  // Lackgrenze: ein Haar breit hell, nichts steht vor
  for(let x=-10;x<=10;x++){const u=x/8.5,y=Math.floor(4+1.6*(1-u*u));z.pix(x,y,x<3?'#e9d9a2':'#a98f55')}
  // feiner Grat wie am Helm, läuft in die Fläche aus
  for(let y=-17;y<=1;y++){z.pix(0,y,S[1]);z.pix(1,y,S[4])}
  // aufgemalte Augenlöcher, klein wie beim Vorbild
  for(const s of [-4,5]){z.kreis(s,-5,1.6,S[5]);z.rect(s-1,-6,2,2,'#1c2226');z.pix(s,-4,S[1])}
  // Schleifspuren vom Dreizack: drei gleichlaufende Kratzer, abgeglitten
  for(const o of [0,2.5,5]){z.line(-7+o*.8,2+o*.2,-5+o*.8,-1+o*.2,S[4])}
  // Öl vom letzten Kampf, ein Tropfen läuft
  z.line(-6,8,-7,11,F[0]);z.pix(-6,10,F[0])},
 hinten(z,q){const f=z.farben,W=['#8d623b','#b4865a','#64442a','#463020'];
  // innen verleimtes Holz, ringsum das umgelegte Blech, so glatt wie vorn
  for(let y=-21;y<=16;y++)for(let x=-11;x<=11;x++){const b=w(y),r=Math.min(b-Math.abs(x),y+20,16.4-x*x*.035-y);z.pix(x,y,r<2.4?(x<-4?'#cdd8d9':x<5?'#7f8f96':'#5f6f77'):(x+12)%4===0?W[2]:(x*3+y*5+200)%13<2?W[1]:x>5?W[2]:W[0])}
  for(const y of [-9,8]){z.rect(-8,y,17,3,W[3]);z.rect(-8,y,17,2,W[1])}
  // Polster und Griff, zwei Riemen für den Unterarm
  z.rect(-5,-4,11,8,W[3]);z.rect(-5,-4,10,7,'#a4835c');z.rect(-5,-4,10,1,'#cfae82');for(const x of [-3,0,3])z.pix(x,0,W[3]);
  for(const x of [-7,5]){z.rect(x,-5,3,10,W[3]);z.rect(x,-5,2,10,f.leder);z.rect(x,-5,1,10,'#b98350')}
  z.rect(-3,-2,7,3,W[3]);z.rect(-3,-2,7,2,'#7f8c92');z.rect(-3,-2,7,1,'#d3dcdd')}
})})();
