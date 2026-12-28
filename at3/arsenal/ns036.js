// NS036 Mirror of Urartu (Kleiner Rundschild 5+). Vorbild: bronzene Weihschilde aus Urartu, 8.–7. Jh. v. Chr. (Toprakkale, Karmir Blur): getrieben, in Ringe geteilt, eingeritzte Kreise und Knospen, innen drei Henkel zum Aufhängen. Die Ringe mit Löwen und Stieren der Originale fehlen hier mit Absicht. Der Fächer aus fünf Lotosknospen auf dem Rand ist für das Spiel erfunden, daran erkennt man ihn als Schatten.
{
 // Knospe im Fächer: [Nummer, 0 Fuß … 1 Spitze, −1 … 1 quer] oder null
 const CY=3,knospe=(x,y)=>{for(let i=0;i<5;i++){const w=-Math.PI/2+(i-2)*.47,c=Math.cos(w),s=Math.sin(w),u=x*c+(y-CY)*s,v=-x*s+(y-CY)*c,L=[6.2,7.4,8.6,7.4,6.2][i],t=(u-7.6)/L;if(t<0||t>1)continue;
  const b=t<.28?1.1:t<.55?1.1+(t-.28)*6.2:2.8*(1-t)/.45+.35;if(Math.abs(v)<=b)return[i,t,v/b]}return null};
 AT3ARSENALBILD.neu('ns036',{
 satz:'A king looked into it once. It has been dented since.',
 umriss:(x,y)=>Math.hypot(x,y-CY)<=8.6||!!knospe(x,y),
 vorn(z,q){const H='#fff3c4',L='#f0c678',M='#cf9448',S='#a56a30',D='#6f4120',N='#472a18',P='#5f9a86';
  for(let y=-16;y<=14;y++)for(let x=-12;x<=12;x++){const v=y-CY,r=Math.hypot(x,v),l=-x-v,k=r>8.6?knospe(x,y):null;
   if(r>8.6){if(k)z.pix(x,y,k[1]<.28?D:k[1]<.4?S:Math.abs(k[2])<.3?H:k[2]<0?L:M);continue}
   z.pix(x,y,r>7.2?(l>6?H:l>0?L:l>-7?M:S)      // Randwulst
    :r>6.3?D                                      // geritzter Kreis
    :r>4.2?(l>4?L:l>-3?M:S)                     // Knospenring
    :r>3.3?D
    :Math.abs(x-v)<=1?H:l>1?L:l>-3?M:S)}            // blanker Spiegel mit einem Lichtstreifen
  // zwölf geritzte Knospen im Ring
  for(let i=0;i<12;i++){const w=i*Math.PI/6;z.pix(Math.round(5.2*Math.cos(w)),Math.round(5.2*Math.sin(w))+CY,i%2?N:H)}
  // Beule vom König und Grünspan in den Rillen
  z.pix(3,5,S);z.pix(2,6,S);z.pix(3,6,N);z.pix(4,5,L);
  for(const [x,y] of [[-7,5],[-6,7],[5,9],[7,1],[-3,-3]])z.pix(x,y,P)},
 hinten(z,q){const f=z.farben,L='#d59c54',M='#a9703a',S='#7f4f27',D='#4d2e19',N='#2e1c12',P='#4f8573',H='#f3d08c';
  for(let y=-16;y<=14;y++)for(let x=-12;x<=12;x++){const v=y-CY,r=Math.hypot(x,v),l=-x-v,k=r>8.6?knospe(-x,y):null;
   if(r>8.6){if(k)z.pix(x,y,k[1]<.28?D:Math.abs(k[2])<.3?S:M);continue}
   // hohl getrieben: Licht liegt unten rechts, die Ringe drücken sich durch
   z.pix(x,y,r>7.4?(l>0?M:L):r>6.5?D:r>4.6?(l>3?S:l>-4?M:L):r>3.7?S:M)}
  for(const [x,y] of [[6,8],[5,-2],[-6,9],[-7,2],[2,11]])z.pix(x,y,P);
  // drei Henkel: zwei klein am Rand zum Aufhängen, einer groß für die Faust
  for(const a of [-6,5]){z.rect(a-1,-3,3,4,N);z.rect(a,-3,1,4,H);z.pix(a,-3,L)}
  z.rect(-6,1,13,5,N);z.rect(-5,2,11,3,f.leder);z.rect(-5,2,11,1,'#b98352');for(const x of [-3,-1,1,3])z.pix(x,4,'#4c2f1b');z.rect(-6,1,2,5,L);z.rect(5,1,2,5,L);z.pix(-6,1,H);z.pix(5,1,H)}
 })
}
