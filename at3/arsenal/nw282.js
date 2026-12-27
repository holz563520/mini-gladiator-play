// NW282 Sharpened Horseshoe (Wurfaxt 0+). Vorbild: mittelalterliches Hufeisen mit gewelltem Außenrand, 11. bis 13. Jh. (London Museum, National Museum Wales): beim Lochen der sechs versenkten Nagellöcher beult das Eisen nach außen. Die beiden Schenkel sind zu Spitzen geschliffen, am Bogen ist ein alter Zügel als Griff herumgewickelt, ein krummer Hufnagel steckt noch.
AT3ARSENALBILD.neu('nw282',{
 satz:'Lucky for whoever throws it.',
 spitze:28,
 flaechen:[[15,-12,13,9],[15,4,13,9]],
 male(z,q){const R='#1e1a18',M='#77787a',L='#a2a5a5',H='#e6ebe7',K='#8d9091',D='#494b4e',S='#8f4f2c',T='#69371f',B='#7a3b2a',b='#a85a3c',k='#47211a',n='#c3c7c5';
  // Mittellinie: halber Kreis um 10/0, dann die Schenkel, die zu den Spitzen wieder etwas zusammenlaufen
  const P=[];for(let i=0;i<=20;i++){const a=Math.PI*(1+i/40);P.push([10+10*Math.cos(a),10*Math.sin(a),3])}
  for(let i=1;i<=34;i++){const t=i/34;P.push([10+16.5*t,-10+4*t*t,t<.25?3:3-3.6*(t-.25)/.75])}
  // Beulen am Außenrand über den drei Löchern
  const loch=[[4,-8],[10,-10],[15,-10]],F=[];
  for(let y=-16;y<=0;y++)for(let x=-6;x<=29;x++){let best=99,w=0,aus=0;for(const [u,v,h] of P){const d=Math.hypot(x-u,y-v);if(d-h<best){best=d-h;w=h;aus=Math.hypot(x-10,y)>Math.hypot(u-10,v)?d:-d}}
   if(aus>0)for(const [u,v] of loch)if(Math.hypot(x-u,y-v)<4.6)best-=.8;
   F.push([x,y,best,aus,w])}
  for(const s of[1,-1])for(const [x,y,d] of F)if(d<=1&&x<28)z.pix(x,s*y,R);
  for(const s of[1,-1])for(const [x,y,d,a,w] of F)if(d<=0&&x<28){const r=a/(w||1);
   // Licht von oben: oberer Schenkel außen hell, unterer innen; die Spitzen sind blank geschliffen
   let c=s>0?(r>.55?L:r<-.55?D:M):(r>.55?D:r<-.55?K:M);if(x>17&&(r<-.3||w<1.3))c=H;else if(x>19)c=r>.3?L:K;z.pix(x,s*y,c)}
  for(const s of[1,-1]){z.rect(24,s*-6-1,3,3,R);z.line(22,s*-6,27,s*-6,H);z.line(20,s*-7,23,s*-7,L);
   // versenkte Nagellöcher
   for(const [x,y] of loch){z.rect(x-1,s*y-(s<0?0:0),3,1,D);z.pix(x,s*y,R)}}
  // Rost und Schleifspuren
  for(const [x,y,c] of[[7,-10,S],[8,-9,T],[12,-12,S],[13,-9,S],[2,-6,S],[6,8,S],[7,9,T],[13,10,S],[12,11,T],[2,6,T],[17,-11,S],[17,10,S]])z.pix(x,y,c);
  z.line(20,-9,22,-8,D);z.line(21,8,22,8,D);
  // krummer Hufnagel im unteren Schenkel
  z.line(9,12,9,16,R);z.line(11,12,11,15,R);z.line(10,11,10,15,n);z.line(8,16,10,16,n);z.line(7,17,10,17,R);z.pix(7,16,R);z.pix(11,16,R);z.pix(10,10,H);
  // Griff: alter Zügel um den Bogen, Windung für Windung, ein Ende hängt
  for(let y=-5;y<=5;y++){const m=Math.round(10-Math.sqrt(100-y*y));z.rect(m-4,y,9,1,R)}z.rect(-3,-6,8,1,R);z.rect(-3,6,8,1,R);
  for(let y=-5;y<=5;y++){const m=Math.round(10-Math.sqrt(100-y*y));for(let x=m-3;x<=m+3;x++){const c=(y+(x-m>0?1:0)+30)%3;z.pix(x,y,c===0?k:x<m-1?b:c===1?B:x>m+1?k:b)}}
  z.pix(0,-3,'#d8a24e');z.pix(0,3,'#d8a24e');
  z.line(-3,6,-6,11,R);z.line(-1,7,-4,12,R);z.line(-2,6,-5,11,B);z.pix(-3,8,b);z.pix(-6,12,R);z.pix(-5,12,b)}
});
