// NW168 Otsuchi (Hammer 2+). Vorbild: O-tsuchi, der schwere japanische Holzhammer, mit dem man Tore einschlug: ein runder Klotz quer auf langem Stiel, die Enden mit Eisenringen gegen das Splittern gefasst. Die obere Schlagfläche zeigt die Jahresringe, die untere ist zerfasert. Der Kopf ist absichtlich größer als bei anderen Hämmern, daran erkennt man ihn.
AT3ARSENALBILD.neu('nw168',{
 satz:'Knocks once. The door is usually no longer there for twice.',
 spitze:40,
 flaechen:[[22,-21,18,42]],
 male(z,q){const R='#1c1815',G=new Map,p=(x,y,c)=>{x=Math.round(x);y=Math.round(y);G.set((x+60)*200+y+60,[x,y,c])};
  const rand=()=>{for(const [x,y] of G.values())for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]])if(!G.has((x+a+60)*200+y+e+60))z.pix(x+a,y+e,R);for(const [x,y,c] of G.values())z.pix(x,y,c);G.clear()};
  // Stiel: helle Eiche, an der Faust mit dunkelblauem Band gewickelt, Eisenkappe
  for(let x=-14;x<25;x++){p(x,-1,'#e0bd84');p(x,0,'#b98a52');p(x,1,'#825a32')}
  for(const [x,y] of[[12,0],[13,0],[14,-1],[18,0],[19,0],[20,1]])p(x,y,'#9c7040');
  for(let x=-8;x<9;x++)for(let y=-1;y<2;y++){const k=(x+20)%4;p(x,y,k===1&&y===0?'#d8c69a':k===(y<0?0:2)?'#1d2c44':y<0?'#4d6f95':'#304a6c')}
  for(const x of[-9,9])for(let y=-2;y<3;y++)p(x,y,y<0?'#d8c69a':'#a48a58');
  for(let y=-1;y<2;y++)for(let x=-15;x<-12;x++)p(x,y,y<0?'#c3cdd0':y?'#4d5860':'#87939a');
  rand();
  // Klotz: Walze quer, Bauch in der Mitte, Licht von links oben
  const T=['#e8c48a','#d3a466','#c08c50','#b07c43','#9d6b38','#86582d','#6d4524','#59381e'];
  const E=['#e4ecec','#bcc7cb','#98a4aa','#84919a','#707d86','#59656e','#434e57','#333c44'];
  for(let y=-15;y<=17;y++){const m=Math.round(Math.sqrt(Math.max(0,1-(y-1)*(y-1)/500))*2),l=26-m+1,r=38;
   const ring=(y>=-13&&y<=-10)||(y>=12&&y<=15);const a=ring?l-1:l;for(let x=a;x<=r;x++){let k=Math.floor((x-a)/(r-a+1)*8);if(!ring&&(x*7+Math.floor((y+40)/5)*3)%11===0)k=Math.min(7,k+1);const e=ring&&(y===-10||y===15)?2:0;p(x,y+Math.round(Math.sin((x-a)/(r-a)*Math.PI)*1.6),ring?E[Math.min(7,k+e)]:T[k])}}
  // Trennlinien der Ringe und Nieten
  for(let x=25;x<39;x++){const s=Math.round(Math.sin((x-25)/13*Math.PI)*1.6);p(x,-9+s,'#4a2e18');p(x,11+s,'#4a2e18')}
  for(const [x,y] of[[28,-11],[34,-11],[28,15],[34,15]]){p(x,y,'#eef4f4');p(x+1,y,'#2c343b')}
  // untere Schlagfläche: zerfasert und gestaucht
  for(const [x,n] of[[26,1],[28,2],[29,1],[31,2],[33,1],[34,2],[36,1]])for(let i=0;i<n;i++)p(x,19+i,i?'#e0bd84':'#9d6b38');
  rand();
  // obere Schlagfläche: Ellipse mit Jahresringen und einem Riss
  for(let y=-3;y<=3;y++)for(let x=-6;x<=6;x++){const d=Math.hypot(x/6.4,y/3.3);if(d<=1)p(32+x,-16+y,d>.86?'#8a5c30':d>.66?'#f0d6a2':d>.48?'#c79a5c':d>.24?'#f0d6a2':'#a87440')}
  rand();for(const [x,y] of[[33,-16],[34,-17],[35,-17],[36,-18]])z.pix(x,y,'#4a2e18');
  // Stiel im Klotz: Keil vorn, Hanfseil über Kreuz
  for(let i=0;i<14;i++){const x=25+i;for(const [y,c] of[[-4+Math.round(i*.6),0],[4-Math.round(i*.6),1]]){z.pix(x,y-1,'#efe0b4');z.pix(x,y,i%3?'#c9ae78':'#8a7044');z.pix(x,y+1,'#5a3a20')}}
  z.rect(22,-3,4,7,R);z.rect(23,-2,2,5,'#c9ae78');z.pix(23,-2,'#efe0b4');z.pix(24,0,'#8a7044');z.pix(23,2,'#8a7044');z.line(22,4,20,8,R);z.line(23,4,21,8,'#c9ae78');z.pix(21,9,'#efe0b4')}
});
