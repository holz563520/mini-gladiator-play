// NW259 Rib of the Colossus (Zweihänder 6++). Erfunden: eine versteinerte Riesenrippe als Klinge, die Innenseite geschliffen, Risse mit Gold vergossen, in Goldschellen gefasst, der Rippenkopf als Knauf. Angeregt davon, dass man in der Antike große versteinerte Knochen für Reste von Riesen und Helden hielt; Kaiser Augustus stellte laut Sueton solche „Gigantenknochen“ in seiner Villa auf Capri aus. Eine Waffe daraus ist nicht bekannt.
AT3ARSENALBILD.neu('nw259',{
 satz:'The giant had twenty-four of these. He only missed one.',
 spitze:55,
 flaechen:[[14,-12,41,16]],
 male(z,q){const R='#1a140f',G=new Map,p=(x,y,c)=>G.set((x+60)*200+y+60,[x,y,c]),U='#fff2ac',B='#ecb43a',b='#b07a20',S='#744a14',K=['#fbf3dc','#e2d3ad','#bfa982','#94806a','#6c5c52'];
  const rand=()=>{for(const [x,y] of G.values())for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<55&&!G.has((x+a+60)*200+y+e+60))z.pix(x+a,y+e,R);for(const [x,y,c] of G.values())z.pix(x,y,c);G.clear()};
  // Rippe: ein Bogen nach oben, der auf der Achse endet; Rücken oben, Schneide innen
  const m=x=>-6.5*Math.sin(Math.PI*Math.pow((x-8)/46.5,.9)),w=x=>x<14?2.6:x<40?3.1:x<47?2.5:x<51?1.7:x<53?1:.2,o=x=>Math.round(m(x)-w(x)),u=x=>Math.max(o(x),Math.round(m(x)+w(x)));
  const f=(x,y)=>{const v=Math.sin(x*12.9+y*78.2)*43758.5;return v-Math.floor(v)};
  for(let x=9;x<55;x++)for(let y=o(x);y<=u(x);y++){const t=y-o(x),n=u(x)-y;p(x,y,n===0?'#fffdf2':n===1&&w(x)>1.5?'#f3e8c8':t===0?K[1]:t===1?K[0]:t===2?(f(x,y)<.25?K[3]:K[1]):t===3?(f(x,y)<.3?K[4]:K[2]):f(x,y)<.35?K[4]:K[3])}
  // Poren am Rücken, Längsrisse mit Gold vergossen
  for(const x of[13,19,26,37,43])p(x,o(x)+1,K[4]);
  const riss=(x0,n,d)=>{for(let i=0;i<n;i++){const x=x0+i;p(x,o(x)+d+(i%4>1?1:0),i%3?B:U)}};riss(15,8,2);riss(27,7,3);riss(39,7,2);for(const [x,d] of[[18,1],[30,2],[42,1]])p(x,o(x)+d,B);rand();
  // Goldschellen um die Rippe, mit Niet
  for(const x of[24,36])for(let y=o(x)-1;y<=u(x);y++)for(let k=0;k<2;k++)z.pix(x+k,y,y===o(x)-1?U:y<o(x)+2?(k?B:U):y===u(x)?S:k?b:B);for(const x of[24,36]){z.pix(x-1,o(x)-1,R);z.pix(x+2,o(x)-1,R);z.pix(x,o(x)-2,R);z.pix(x+1,o(x)-2,R);z.pix(x,o(x)+2,'#d8402c')}
  // Griff: dunkles Leder, Goldschnur
  for(let x=-14;x<7;x++)for(let y=-1;y<2;y++)p(x,y,(x-y+40)%5===0?(y<0?U:y?b:B):y<0?'#7a3a2c':y?'#35150f':'#542318');rand();
  // Fassung: Goldhülse mit Krallen, die in den Knochen greifen
  for(let x=6;x<11;x++)for(let y=-4;y<5;y++)if(x<9||y===-4||y===-1||y===2)p(x,y-(x>8?1:0),x===6||y===-4?U:y<0?B:y<3?b:S);p(11,-5,U);p(12,-5,B);p(11,-2,B);p(11,1,b);p(7,-5,U);p(7,5,S);p(6,-5,U);p(6,5,b);rand();
  z.rect(7,-1,1,3,'#d8402c');z.pix(7,-1,'#ffb39c');z.pix(7,1,'#861d18');
  // Knauf: Rippenkopf mit zwei Gelenkhöckern, Goldring davor
  for(let y=-2;y<3;y++)p(-15,y,y<0?U:y<1?B:b);
  for(const [x,y,c] of[[-16,-2,1],[-16,-1,1],[-16,0,2],[-16,1,3],[-16,2,3],[-17,-3,0],[-17,-2,0],[-17,-1,1],[-17,0,2],[-17,1,2],[-17,2,3],[-17,3,4],[-18,-4,0],[-18,-3,0],[-18,-2,1],[-18,-1,2],[-18,0,4],[-18,1,1],[-18,2,2],[-18,3,3],[-19,-4,0],[-19,-3,1],[-19,-2,2],[-19,-1,3],[-19,1,1],[-19,2,2],[-19,3,4],[-20,-3,1],[-20,-2,2],[-20,2,3]])p(x,y,K[c]);rand()}
});
