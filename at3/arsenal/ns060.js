// NS060 The Whole Arena (Mittlerer Rundschild, Turnierpreis). Erfunden: das Colosseum von oben als Goldrelief. Grundriss nach dem Vorbild: Ellipse, außen Pfeiler und Bögen, vier Haupttore auf den Achsen, Ränge in drei Gürteln mit Treppen, Podium, Sand mit Falltüren. Bewegt: Auf den Rängen blitzt es, und ein Lichtschein läuft wie Jubel rundum.
AT3ARSENALBILD.neu('ns060',(()=>{
 const A=14.6,B=19.6,TAU=Math.PI*2,e=(x,y)=>Math.hypot(x/A,y/B),par=(x,y)=>Math.atan2(y/B,x/A)/TAU+1;
 const tor=(x,y)=>Math.abs(x)<=3.5&&Math.abs(y)<=21.5||Math.abs(y)<=3.5&&Math.abs(x)<=16.5;
 // Pfeiler: 24 Bögen, zwischen den Pfeilern springt die Mauer einen Bildpunkt zurück
 const mauer=(x,y)=>{const u=par(x,y)*24;return e(x,y)<=(u-Math.floor(u)<.42?.945:1)};
 // Plätze auf den Rängen, auf denen es blitzt
 const P=[];for(let y=-17;y<=17;y++)for(let x=-13;x<=13;x++){const k=e(x,y);if(k>.5&&k<.84&&(x*7+y*3+200)%4===0)P.push([x,y])}
 return{
 satz:'Fifty thousand seats. All of them wanted him dead.',
 umriss:(x,y)=>mauer(x,y)||tor(x,y),
 vorn(z,q){const f=z.farben,G='#dca53a',L='#ffe390',W='#fffbe0',g='#9c681f',D='#4a2c12',S='#e8cf98';
  for(let y=-22;y<=22;y++)for(let x=-17;x<=17;x++){if(!mauer(x,y)&&!tor(x,y))continue;const k=e(x,y),l=x*1.2+y,u=par(x,y);let c;
   const treppe=Math.abs(u*16-Math.round(u*16))*k*6.2<.42;
   if(k>.86)c=l<-9?L:l>9?g:G;                           // Außenmauer
   else if(k>.80)c=D;                                   // Umgang
   else if(k>.69)c=treppe?D:l<0?G:g;                    // drei Gürtel, nach innen tiefer; Licht fällt auf die Seite gegenüber
   else if(k>.64)c=f.stoff;                             // Sonnentuch in der Farbe des Hauses
   else if(k>.53)c=treppe?D:l<0?g:G;
   else if(k>.45)c=l<0?'#7a4f1a':L;
   else if(k>.38)c=D;                                   // Podium
   else c=l<-3?'#cda766':S;                             // Sand
   z.pix(x,y,c)}
  // Bögen in der Mauer
  for(let i=0;i<24;i++){const w=(i+.71)/24*TAU;z.pix(Math.round(Math.cos(w)*A*.9),Math.round(Math.sin(w)*B*.9),D)}
  // vier Tore mit dunkler Durchfahrt
  for(const s of [-1,1]){z.rect(-3,s>0?17:-21,7,5,G);z.rect(-3,s>0?17:-21,1,5,L);z.rect(3,s>0?17:-21,1,5,g);z.rect(-1,s>0?17:-20,3,4,D);z.pix(0,s*20,f.stoff);
   z.rect(s>0?12:-16,-3,5,7,G);z.rect(s>0?12:-16,-3,5,1,L);z.rect(s>0?12:-16,3,5,1,g);z.rect(s>0?12:-15,-1,4,3,D);z.pix(s*15,0,f.stoff)}
  // Sand: zwei Falltüren, und was vom letzten Kampf blieb
  z.rect(-1,-4,3,2,'#6d4a24');z.pix(0,-4,D);z.rect(-1,4,2,2,'#6d4a24');z.pix(1,0,'#a3201c');z.pix(2,1,'#a3201c');z.pix(2,0,'#c93a30');z.pix(3,2,'#a3201c')},
 hinten(z,q){const f=z.farben,G='#dca53a',L='#ffe390',g='#9c681f',D='#33200f',X='#5f2028',W='#80303a',V='#a04a50';
  for(let y=-22;y<=22;y++)for(let x=-17;x<=17;x++){if(!mauer(-x,y)&&!tor(x,y))continue;const k=e(x,y),l=x*1.2+y;
   // Rahmen aus Gold, Polster aus rotem Samt, in Rauten gesteppt
   const n=((x+y+60)%6===0||(x-y+60)%6===0);z.pix(x,y,k>.86||tor(x,y)&&k>.84?(l<-9?L:l>9?g:G):k>.8?D:n?X:l<-8?V:l>10?X:W)}
  for(let y=-12;y<=12;y+=6)for(let x=-6;x<=6;x+=6)if(e(x,y)<.75)z.pix(x,y,L);
  // Armschiene, Griff
  z.rect(-3,-12,6,25,D);z.rect(-2,-12,4,24,g);z.rect(-2,-12,1,24,G);z.rect(-4,-5,8,10,D);z.rect(-4,-5,7,9,G);z.rect(-4,-5,7,1,L);z.rect(-3,-3,5,5,'#5a3a26');z.rect(-3,-3,5,1,'#7d5437');z.rect(-4,3,7,1,g);
  z.rect(6,-4,3,9,D);z.rect(6,-3,2,7,f.leder);z.pix(6,-4,L);z.pix(6,4,L)},
 lebt(ctx,t,pose){if(pose.hinten)return;
  // ungedreht in Größe 1 liegt das Bild auf ganzen Bildpunkten, sonst um einen halben versetzt
  const m=ctx.getTransform?ctx.getTransform():{a:2,b:0},o=Math.abs(m.a)===1&&!m.b?0:.5,punkt=(x,y,b=1,h=1)=>ctx.fillRect(x-o,y-o,b,h);
  // Lichtschein läuft einmal in rund vier Sekunden über den obersten Gürtel
  const w=t*1.6;ctx.fillStyle='#ffedaa';for(let i=0;i<6;i++){const a=w-i*.09;punkt(Math.round(Math.cos(a)*A*.75),Math.round(Math.sin(a)*B*.75))}
  // vier Blitze, jeder leuchtet kurz und springt dann auf einen anderen Platz
  ctx.fillStyle='#ffffff';for(let k=0;k<4;k++){const s=t*2.6+k*.25,n=Math.floor(s),h=s-n;if(h>.55)continue;const p=P[(n*37+k*53)%P.length];if(h<.2){punkt(p[0]-1,p[1],3,1);punkt(p[0],p[1]-1,1,3)}else punkt(p[0],p[1])}}
}})());
