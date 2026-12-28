// NS039 Milan Gala (Kleiner Rundschild 6++). Vorbild: getriebene Prunkschilde aus Mailand, um 1550–1580 (Wien, New York): blauschwarzer Stahl, Gold und Silber eingeschlagen, Rollwerk, in der Mitte ein Kopf, der Rand schräg gestreift. Die Originale sind rund; das Rollwerk rollt sich hier über den Rand hinaus (vier Voluten, Muschel oben, Spitze unten), daran erkennt man ihn als Schatten. Der Kopf ist ein gähnender Festgast, erfunden.
{
 const V=[[-9.4,-8.2,3.7],[9.4,-8.2,3.7],[-9,7.4,3.3],[9,7.4,3.3]],
  mitte=(x,y)=>(x*x)/92+(y*y)/122<=1,
  muschel=(x,y)=>y<-8&&Math.hypot(x,y+9.5)<=4.7+.7*Math.cos(Math.atan2(x,-(y+9.5))*7),
  spitze=(x,y)=>y>7&&y<=15&&Math.abs(x)<=(15.6-y)*.72,
  volute=(x,y)=>{for(let i=0;i<4;i++){const a=V[i],r=Math.hypot(x-a[0],y-a[1]);if(r<=a[2])return[i,r]}return null},
  form=(x,y)=>mitte(x,y)||muschel(x,y)||spitze(x,y)||!!volute(x,y);
 AT3ARSENALBILD.neu('ns039',{
 satz:'Made for a parade. The guests were not told which one.',
 umriss:form,
 vorn(z,q){const H='#fff4bd',G='#e6b445',g='#b98128',K='#6e4a18',S='#33434f',s='#4b6270',N='#1b2630',L='#7f99a6',W='#e3edef';
  for(let y=-17;y<=17;y++)for(let x=-16;x<=16;x++){if(!form(x,y))continue;const l=-x-y,e=Math.sqrt((x*x)/92+(y*y)/122),v=volute(x,y);
   if(v&&(e>.84)){const a=V[v[0]],w=Math.atan2(y-a[1],(x-a[0])*Math.sign(a[0])),q=v[1]+w*.45;   // eingerolltes Blech
    z.pix(x,y,v[1]<1?H:q<1.7?K:q<3.2?(y<a[1]?H:G):g);continue}
   if(muschel(x,y)&&e>.84){const w=Math.atan2(x,-(y+8));z.pix(x,y,Math.cos(w*7)>-.2?(x<=0?H:G):K);continue}
   if(spitze(x,y)&&e>.86){z.pix(x,y,x===0?H:x<0?G:g);continue}
   z.pix(x,y,e>.84?((x-y+60)%4<2?(l>0?H:G):S)          // schräg gestreifter Rand
    :e>.75?N:l>9?L:l>3?s:l>-6?S:N)}
  // eingeschlagene Goldranken links und rechts, Silberpunkte
  for(const m of [-1,1]){for(const [x,y,c] of [[6,-5,G],[7,-4,G],[7,-3,g],[6,-2,G],[7,0,H],[6,2,G],[7,3,G],[6,4,g],[5,6,G],[4,7,g],[4,-7,G],[3,-8,H]])z.pix(m*x,y,m<0&&c===g?G:c);z.pix(m*5,-6,W);z.pix(m*5,5,W);z.pix(m*7,-1,W)}
  // Kopf: vergoldeter Festgast, gähnt mit geschlossenen Augen, Lorbeer im Haar
  z.kreis(0,0,5.2,K);z.poly([[-4,-5],[5,-5],[5,2],[3,6],[-2,6],[-4,2]],G);
  z.rect(-3,-4,3,4,H);z.rect(3,-3,2,6,g);z.line(-4,-5,4,-5,K);for(const x of [-4,-2,2,4])z.pix(x,-6,'#7ba04f');for(const x of [-3,-1,1,3])z.pix(x,-6,'#4d7339');z.pix(0,-6,H);
  z.line(-3,-2,-2,-2,K);z.line(2,-2,3,-2,K);z.pix(-3,-3,g);z.pix(3,-3,K);        // Augen zu, Brauen hoch
  z.rect(0,-2,1,2,H);z.pix(1,-1,g);z.pix(0,0,K);
  z.rect(-1,1,3,4,'#2a120e');z.pix(0,4,'#9a3a30');z.pix(-1,1,g);z.pix(1,1,g);z.pix(0,1,W) // weit offener Mund
 },
 hinten(z,q){const H='#f2d98e',G='#c4953a',g='#8f6423',K='#4d3213',R='#6b1f33',r='#8a3047',d='#47131f',D='#241318',f=z.farben,L='#9fb2bb';
  for(let y=-17;y<=17;y++)for(let x=-16;x<=16;x++){if(!form(-x,y))continue;const l=-x-y,e=Math.sqrt((x*x)/92+(y*y)/122),v=volute(-x,y);
   if(e>.9){z.pix(x,y,v&&v[1]<1.3?K:v&&v[1]<2.4?g:l>4?G:g);continue}
   // Futter aus weinrotem Samt, abgesteppt, Goldborte am Rand
   z.pix(x,y,e>.8?((x+y+60)%2?H:G):(x+y+60)%5===0||(x-y+60)%5===0?d:l>5?r:R)}
  // Armpolster, zwei Riemen mit Goldschnallen
  z.rect(-6,-4,13,9,D);z.rect(-5,-3,11,7,'#a03a52');z.rect(-5,-3,11,1,'#c25c72');for(const x of [-3,0,3])z.pix(x,0,H);
  for(const x of [-6,4]){z.rect(x-1,-6,4,13,D);z.rect(x,-6,2,13,f.leder);z.rect(x,-6,1,13,'#a8754c');z.rect(x-1,3,4,2,G);z.pix(x-1,3,H);z.pix(x,-6,L);z.pix(x,6,L)}}
 })
}
