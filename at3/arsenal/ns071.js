// NS071 Heater of the Old School (Scutum 3). Vorbild: früher Dreieckschild um 1200, wie der des Arnold von Brienz (gest. 1225) aus Kloster Seedorf (Landesmuseum Zürich): Oberkante noch gebogen wie beim Mandelschild, Seiten laufen im Bogen zur Spitze, kein Buckel, Leder auf Holz mit Kerben aus echten Kämpfen; innen Polster, Armriemen und Tragriemen. Bemalung: heraldisches Feh, also Eichhörnchenfell in Glocken.
(()=>{const BR=12,drin=(x,y)=>{const a=Math.abs(x);if(y<-14||y>18||y<-14+(a*a-8)/36)return false;return y<=-6?a<=BR:a<=BR*(1-Math.pow((y+6)/25,1.75))+.2};
const rand=(x,y)=>{for(let n=1;n<4;n++)if(!drin(x-n,y)||!drin(x+n,y)||!drin(x,y-n)||!drin(x,y+n))return n;return 4};
// Glocken des Fehs: halbe Breite je Zeile, acht Punkte Abstand, jede Reihe um eine halbe Glocke versetzt
const HALB=[0,1,1,2,2,3],feh=(x,y)=>{const v=y+60,r=Math.floor(v/6),i=v%6,u=((x+(r&1?4:0)+84)%8)-4;return{i,u,blau:Math.abs(u)<=HALB[i],rand:Math.abs(u)===HALB[i]}};
AT3ARSENALBILD.neu('ns071',{
 satz:'Forty squirrels died for this pattern. It has outlived better men.',
 umriss:drin,
 vorn(z,q){const rot=z.farben.stoff==='#854b3e',F=rot?['#a13a30','#c9624c','#74251f']:['#3b5f8f','#6488b4','#263f66'],W='#e6e2d2',w='#c9c5b4',v='#9f9c90',L='#74452a',H='#b67a48',D='#442716',N='#e8d9a0',X='#2b1c12',h='#c59a63';
  // Fell: Licht links oben, Schatten zur rechten Seite, der Schild ist um den Körper gebogen
  for(let y=-16;y<=20;y++)for(let x=-13;x<=13;x++){const g=feh(x,y),s=x<-7?-1:x>6?1:0;
   if(g.blau)z.pix(x,y,g.i===5?F[2]:g.rand&&g.u<0||s<0&&g.u===0?F[1]:s>0&&g.rand?F[2]:F[0]);
   else z.pix(x,y,g.i===0?(s>0?v:w):s>0?w:g.i===5?w:W)}
  // Lederkante mit Nägeln
  for(let y=-16;y<=20;y++)for(let x=-13;x<=13;x++){const r=rand(x,y);if(r===2)z.pix(x,y,(x*2+y+90)%7===0?N:x+y*.4<-4?H:x+y*.4<6?L:D);else if(r===3&&x>1)z.pix(x,y,feh(x,y).blau?F[2]:v)}
  // Hiebe: zwei Kerben bis aufs Holz, eine davon mit Riemen geflickt
  z.line(-7,5,-2,1,X);z.line(-7,4,-3,1,h);z.pix(-5,3,'#e9c995');
  z.line(4,-10,7,-4,X);z.line(5,-10,8,-4,h);for(const [x,y] of[[4,-8],[5,-6]]){z.line(x-1,y,x+3,y,L);z.pix(x-1,y,N)}
  // Kerbe in der Oberkante, wo ein Schwert steckengeblieben ist
  z.rect(-5,-14,2,4,X);z.pix(-5,-11,h);z.pix(-3,-12,h)},
 hinten(z,q){const f=z.farben,W='#8f6540',V='#b1835a',D='#694628',X='#3d2717',L='#7a4a2b',H='#b67a48',P='#b9a47c',p='#8d7a58',h='#dccaa2',N='#dfe6e4';
  for(let y=-16;y<=20;y++)for(let x=-13;x<=13;x++)z.pix(x,y,(x+30)%6===2?X:x<-6?D:x>5?V:W);
  for(const [x,y] of[[-6,8],[1,13],[5,4],[-9,-3],[9,-6],[-2,9]])z.line(x,y,x,y+3,D);
  for(let y=-16;y<=20;y++)for(let x=-13;x<=13;x++)if(rand(x,y)===2)z.pix(x,y,(x*2+y+90)%7===0?N:x+y*.4<4?H:L);
  // Rückseite der beiden Hiebe
  z.line(-7,-9,-5,-5,X);z.line(3,3,6,5,X);
  // Tragriemen in weitem Bogen, mit Schnalle
  for(const o of[1,0])for(let i=0;i<=36;i++){const t=i/36,x=-8+16*t,y=-9+19*Math.sin(t*Math.PI);if(o)z.rect(x-1,y-1,3,4,X);else z.rect(x,y,1,2,t<.5?H:L)}
  z.rect(-7,3,3,4,X);z.rect(-6,4,2,2,'#d8c27a');
  // Polster aus Leinen, abgesteppt; quer der Unterarm: drei Riemen
  z.rect(-6,-8,13,11,X);z.rect(-5,-7,11,9,P);z.line(-5,-7,5,-7,h);z.line(-5,-7,-5,1,h);z.line(-5,1,5,1,p);z.line(5,-6,5,1,p);
  for(let y=-5;y<1;y+=2)for(let x=-3;x<5;x+=2)z.pix(x+(y&2?1:0),y,p);
  for(const x of[-9,-1,7]){z.rect(x-1,-9,4,13,X);z.rect(x,-8,2,11,f.leder);z.line(x,-7,x,1,V);for(const y of[-8,2]){z.rect(x,y,2,1,N)}}}
})})();
