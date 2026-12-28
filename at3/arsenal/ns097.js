// NS097 Ishtar Blue (Turmschild 6). Vorbild: das blaue Stadttor von Babylon (um 575 v. Chr.): zwei Türme mit Stufenzinnen, dazwischen der Torbogen, tiefblau glasierte Ziegel, Bänder aus weiß-gelben Rosetten. Ohne die Tiere. Der Torbogen ist unten wirklich offen.
(()=>{
 const zinne=(d,y,o)=>d<=(y<o+2?1:y<o+4?2:3)&&y>=o,
 u=(x,y)=>{x=Math.round(x);y=Math.round(y);const a=Math.abs(x);
  if(a<=3&&y>=8&&!(a===3&&y===8))return false;
  return y<=16&&(a>=5&&a<=13&&y>=-17||a<5&&y>=-13)||y<-17&&zinne(Math.abs(a-9),y,-22)||y<-13&&zinne(a,y,-17)&&a<3},
 D='#0d1c3f',B=['#2458ab','#2f6cc4','#1b4488','#4a8be0'],W='#f4efdc',w='#b9bfc6',Y='#f0b93c',y0='#a8741d',C={W,w,Y,y:y0,D},
 male=(z,x,y,Z)=>Z.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(C[r[i]])z.pix(x+i,y+j,C[r[i]])}),
 KL=['.W.W.','WDWDw','.WYW.','WDWDw','.w.w.'],
 GR=['..WWDWW..','.WWWDWWW.','WWDWDWDWW','WWWDYDWWw','DDDYyYDDD','WWWDYDwww','WWDWDwDww','.WWwDwww.','..wwDww..'];
AT3ARSENALBILD.neu('ns097',{
 satz:'Every brick is signed. Not by the man who laid it.',
 umriss:u,
 vorn(z,q){const f=z.farben;
  z.rect(-14,-23,29,40,B[0]);
  // Ziegel im Verband, jeder Turm als Säule mit Licht links und Schatten rechts
  for(let y=-23;y<=16;y++)for(let x=-14;x<=14;x++){const r=Math.floor((y+24)/3),f1=(y+24)%3===2,f2=(x+20+(r%2)*3)%6===0,t=Math.abs(x)>=5?(Math.abs(x)-9)*(x<0?-1:1):x,n=(r*7+Math.floor((x+20+(r%2)*3)/6)*5)%9;
   z.pix(x,y,f1||f2?(t<-1?B[2]:'#16366e'):t<-2?(n<4?B[3]:B[1]):t>2?B[2]:n===2?B[3]:n<5?B[0]:B[1])}
  // Zinnen: goldene Kante, dunkler Schlitz
  for(const s of [-9,9]){z.rect(s-3,-18,7,1,Y);z.rect(s-1,-21,3,1,B[3]);z.rect(s,-20,1,2,D)}z.rect(-2,-14,5,1,Y);
  // Schatten der Türme auf der Mauer dazwischen
  z.rect(-4,-13,1,30,D);z.rect(4,-13,1,30,D);z.rect(-3,-13,1,21,'#00000040');
  // Rosettenbänder über die Türme: weiß-gelbe Streifen, dazwischen Blüten auf dunklem Grund
  for(const s of [-9,9])for(const y of [-15,9]){z.rect(s-4,y-1,9,8,D);z.rect(s-4,y-1,9,1,Y);z.rect(s-4,y+6,9,1,Y);z.rect(s+3,y-1,2,1,y0);z.rect(s+3,y+6,2,1,y0);z.rect(s-4,y,9,6,B[2]);male(z,s-2,y,KL);}
  // Mitte: große Rosette auf dem Feld des Hauses
  z.rect(-7,-7,15,13,D);z.rect(-6,-6,13,11,Y);z.rect(-6,4,13,1,y0);z.rect(6,-6,1,11,y0);z.rect(-5,-5,11,9,f.stoff);male(z,-4,-5,GR);
  // Torbogen: weiße und gelbe Keilsteine
  for(let x=-4;x<=4;x++)z.pix(x,6,x&1?Y:W);z.pix(-5,7,Y);z.pix(5,7,y0);
  // ein Ziegel ist ausgefallen, billig mit Lehm geflickt
  z.rect(8,2,5,3,D);z.rect(8,2,4,2,'#a9774a');z.rect(8,2,4,1,'#cf9c69');z.pix(10,3,'#6b4526')},
 hinten(z,q){const f=z.farben,L='#a87c50',H='#c79a69',S='#7d5836',N='#5c3f26';
  z.rect(-14,-23,29,40,L);
  // Rückseite: ungebrannte Lehmziegel, jeder mit dem Stempel des Königs
  for(let y=-23;y<=16;y++)for(let x=-14;x<=14;x++){const r=Math.floor((y+24)/4),v=(y+24)%4,k=(x+21+(r%2)*4)%8;z.pix(x,y,v===3||k===0?N:v===0?H:k===7?S:v===1&&(k===3||k===5)?S:L)}
  z.rect(-4,-13,1,30,N);z.rect(4,-13,1,30,N);
  // zwei Zedernbalken in Bronzeschuhen halten alles zusammen
  for(const y of [-12,5]){z.rect(-13,y-1,27,5,'#2a1a10');z.rect(-13,y,27,3,'#7a3f2a');z.rect(-13,y,27,1,'#a9603f');for(const x of [-12,9]){z.rect(x,y,4,3,Y);z.rect(x,y+2,4,1,y0);z.pix(x+1,y+1,D)}}
  // blaue Glasur ist über den Rand gelaufen
  for(const [x,y,h] of [[-12,-17,3],[-7,-17,2],[6,-17,4],[11,-17,2],[0,-13,2]]){z.rect(x,y,2,h,B[1]);z.pix(x,y+h,B[2])}
  // Armriemen und Griff
  z.rect(-9,-5,19,7,'#2a1a10');z.rect(-9,-4,19,4,f.leder);z.rect(-9,-4,19,1,'#a5794c');z.rect(-3,-6,7,9,'#2a1a10');z.rect(-2,-5,5,7,Y);z.rect(-2,-5,2,7,'#ffe08a');z.rect(2,-5,1,7,y0);for(const x of [-8,8])z.pix(x,-2,Y)}
})})();
