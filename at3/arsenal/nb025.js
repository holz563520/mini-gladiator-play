// NB025 Laurel Hold (Metall 6+): zwei goldene Lorbeerzweige umschließen die Hüfte, vorn rot gebunden, darunter ein weißer Faltenschurz mit Purpursaum.
AT3ARSENALBILD.neu('nb025',{
 satz:'Rest on it, once.',
 deckt:true,
 guertel(z,q,back){const f=z.f,p=z.p,W='#f6f0de',S='#cfc4a6',T='#a5987a',P='#8e2f3c',PH='#b8475a',G='#e3b84e',H='#fff0b0',D='#94692a';
  const bahn=(nr,x0,x1,l)=>{z.teil('behang',nr,-26);z.r(x0-1,-29,x1-x0+2,l+3,f.k);for(let x=x0;x<x1;x++){const v=(x+20)%4,c=[W,W,S,T][v],n=v===3?-1:0;z.r(x,-28,1,l+n+1,c);z.r(x,-28+l-2+n,1,2,v>1?P:PH);z.r(x,-28+l-3+n,1,1,G)}};
  bahn(0,-10,-4,13);bahn(2,4,10,13);bahn(1,-4,4,15);
  z.teil('band');p.band(z,-33,6,D,{hell:G,dunkel:'#6b4a1c'});
  // Blätter: paarweise schräg vom Zweig weg, nach außen zeigend
  const blatt=(x,s,o)=>p.karte(z,s>0?x:x-4,o?-37:-30,(o?['..hhh','.hggg','hgggd','ggdd.']:['ggdd.','hgggd','.hggg','..hhh']).map(r=>s>0?r:[...r].reverse().join('')),{h:H,g:G,d:D},f.k);
  for(const s of [1,-1])for(const x of [9,5,1])for(const o of [0,1])blatt(s>0?x:-x-1,s,o);
  z.r(-11,-32,22,2,f.k);z.r(-11,-32,22,1,G);z.r(-11,-31,22,1,D);for(let x=-10;x<11;x+=4){z.r(x,-32,2,2,'#7a2230');z.r(x,-32,1,1,PH)}
  if(back)return;
  p.scheibe(z,0,-31,3,G,'#c0392f')}
});
