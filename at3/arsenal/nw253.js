// NW253 Two-Hand Kampilan (Zweihänder 4). Vorbild: Kampilan aus dem Süden der Philippinen, 18. und 19. Jh.: einschneidig, am Heft schmal und zur Spitze hin immer breiter, das Ende schräg abgeschnitten, am Rücken davor ein kleiner Dorn, Löcher mit Messing gefüllt, breite Holzparier mit Metallbügel, Knauf wie ein aufgesperrtes Maul, Haar als Schmuck. Schon das Vorbild wird meist mit zwei Händen geführt, rund 1 m lang; hier länger (erfunden).
AT3ARSENALBILD.neu('nw253',{
 satz:'It gets wider the closer it gets to you.',
 spitze:55,
 flaechen:[[12,-10,43,14]],
 male(z,q){const R='#16171b',G=new Map,p=(x,y,c)=>G.set((x+60)*200+y+60,[x,y,c]),H='#f5fafa',L='#c6d1d6',M='#98a6ae',D='#6a7982',T='#46525b',U='#ffe9a0',B='#dba83c',b='#8f5f1c',W='#6a3a22',w='#9a5f38',V='#3d2014';
  const rand=()=>{for(const [x,y] of G.values())for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<55&&!G.has((x+a+60)*200+y+e+60))z.pix(x+a,y+e,R);for(const [x,y,c] of G.values())z.pix(x,y,c);G.clear()};
  // Klinge: Rücken oben (steigt an), Schneide unten, vorn schräg abgeschnitten
  const o=x=>x<44?-Math.round(2+(x-9)*.17):-Math.round(8-(x-44)*.8),u=x=>x<48?2:x<52?1:0;
  for(let x=9;x<55;x++)for(let y=o(x);y<=u(x);y++){const t=y-o(x),n=u(x)-y;p(x,y,n===0?H:t===0?(x>43?H:D):t===1&&x<44?T:n===1?L:x>43&&t<3?L:(x*2+y*5)%23===0?D:t<4?M:'#a9b7be')}
  // Schmiedelinie zwischen weicherem Leib und harter Schneide
  for(let x=14;x<49;x++)p(x,(x%7<3?0:-1),'#dfe8eb');
  // Dorn am Rücken
  for(const [x,y,c] of[[43,-9,L],[44,-9,L],[45,-9,H],[46,-9,L],[47,-9,H],[48,-10,H],[43,-8,M],[44,-8,M]])p(x,y,c);rand();
  // Messing in den Löchern nahe der Spitze
  for(const [x,y] of[[39,-4],[43,-5],[43,-2],[47,-3]]){z.pix(x,y,U);z.pix(x+1,y,B);z.pix(x,y+1,B);z.pix(x+1,y+1,b)}
  // Griff: Hartholz, Rattan an beiden Griffstellen
  for(let x=-12;x<8;x++)for(let y=-1;y<2;y++)p(x,y,y<0?w:y?V:W);for(const a of[-11,0])for(let x=a;x<a+7;x++)for(let y=-1;y<2;y++)p(x,y,(x+y+40)%2?(y<0?'#f0d49a':'#c9a05c'):y>0?'#6b4a22':'#94703a');
  for(const x of[-3,-1])p(x,0,U);rand();
  // Parier: geschnitztes Holz, der Metallbügel davor
  for(let y=-6;y<7;y++)for(let x=7;x<10;x++)if(Math.abs(y)<6||x<9)p(x,y,x===7?w:y%3===0?V:W);rand();for(const y of[-4,4]){z.pix(8,y,U);z.pix(9,y,B)}z.line(9,-2,9,2,B);z.pix(9,-2,U);
  // Knauf: aufgesperrtes Maul, Auge aus Perlmutt
  for(const [x,y,c] of[[-16,-2,w],[-16,-1,W],[-16,0,W],[-16,1,W],[-16,2,V],[-17,-3,w],[-17,-2,W],[-17,-1,W],[-17,0,W],[-17,1,W],[-17,2,V],[-17,3,V],[-18,-4,w],[-18,-3,W],[-18,-2,W],[-18,-1,V],[-18,1,w],[-18,2,W],[-18,3,V],[-19,-5,w],[-19,-4,W],[-19,-3,W],[-19,-2,V],[-19,2,w],[-19,3,W],[-19,4,V],[-20,-6,w],[-20,-5,W],[-20,-4,W],[-20,3,w],[-20,4,V],[-21,-6,w],[-21,-5,V],[-21,3,w],[-21,4,V],[-22,-6,w],[-22,3,w]])p(x+3,y,c);rand();
  z.pix(-15,-3,'#fdfbe8');z.pix(-14,-3,'#9fd0c8');for(const [x,y] of[[-17,-3],[-17,2]])z.pix(x,y,'#fff6d8')},
 // Haarbüschel, hängt im Maul und schwingt
 lebt(c,t,p){const a=p.angle||0,s=Math.sin(t*2.3)*.24,P=[];
  for(let k=-1;k<2;k++)for(let i=1;i<4;i++){const w=a+s*(.6+i*.2)+k*.36,l=i*3+(k?0:1);P.push([Math.round(-15+Math.sin(w)*l),Math.round(Math.cos(w)*l),k,i])}
  c.fillStyle='#120c0b';for(const [x,y] of P)c.fillRect(x-1,y-1,3,3);
  for(const [x,y,k,i] of P){c.fillStyle=i===3?'#c4342c':k<0?'#8a4a34':k?'#3a1f1a':'#5f3026';c.fillRect(x,y-1,1,2)}
  c.fillStyle='#ffe9a0';c.fillRect(-15,0,1,1);c.fillStyle='#dba83c';c.fillRect(-14,0,1,1)}
});
