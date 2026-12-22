// NB002 Net-Mender (Leder 1+). Vorbild: Wurfnetz des Retiarius, unten mit Bleikugeln beschwert. Ein Rest davon hängt an einem geflochtenen Gurt, die Maschen sind offen.
AT3ARSENALBILD.neu('nb002',{
 satz:'Still smells of the last thing it caught.',
 deckt:true,
 guertel(z,q,back){const f=z.f,N='#dccb98',K='#fff3c9',X='#a9814d',H='#d0a86c',T='#5a3d22';
  // Netz in drei Bahnen: offene Rauten, an jedem unteren Knoten ein rundes Blei; eine Masche mit rotem Garn geflickt
  [[-10,-4],[-3,3],[4,10]].forEach(([a,b],i)=>{z.teil('behang',i,-27);
   const netz=(d,t)=>{for(let y=-3;y<12;y++)for(let x=a;x<=b;x++){const p=(x+y+60)%6===0,m=(x-y+60)%6===0;if(p||m)t(x,-26+y+d,p&&m)}};
   netz(1,(x,y)=>z.r(x,y,1,1,'#574529'));netz(0,(x,y,k)=>z.r(x,y,1,1,k?K:!back&&i===2&&y>-23&&y<-17?'#d0523f':N));
   const x=[-6,0,6][i];z.r(x-1,-17,3,6,f.k);z.r(x-2,-16,5,4,f.k);z.r(x-1,-16,3,4,'#8d999f');z.r(x-1,-16,2,1,'#dfe7ea');z.r(x-1,-15,1,2,'#b6c1c6');z.r(x+1,-15,1,3,'#5d676c')});
  // Zopf: zwei gegenläufige Strangreihen, Fischgrät
  z.teil('band');z.r(-11,-33,22,8,f.k);z.r(-10,-32,20,6,X);
  for(let x=-10;x<10;x++)for(let y=0;y<6;y++){const u=((back?-x:x)+40+(y<3?y:5-y))%4;if(u===0)z.r(x,-32+y,1,1,T);else if(u===1)z.r(x,-32+y,1,1,H)}
  z.r(-10,-32,20,1,H);for(let x=-9;x<10;x+=4)z.r(x,-32,1,1,T);z.r(-10,-27,20,1,'#7c5a33');
  if(back)return;
  // Netznadel aus Knochen steckt im Zopf, noch mit rotem Faden
  z.r(-9,-31,13,3,T);z.r(-9,-31,12,1,'#fff8de');z.r(-9,-30,13,1,'#d9cba0');z.r(3,-31,1,1,'#fff8de');z.r(-8,-30,2,1,T);z.r(-3,-32,4,5,T);z.r(-3,-32,1,4,'#e0705a');z.r(-2,-32,2,4,'#c8503f');z.r(-1,-28,1,2,'#c8503f')}
});
