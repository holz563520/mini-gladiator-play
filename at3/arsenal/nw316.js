// NW316 Double Weave (Netz 5+). Vorbild: Spiegel- und Doppelnetze der Fischer und Vogelfänger: ein weites, grobes Netz liegt über einem engen, und wer hineinläuft, drückt das enge durch das weite und steckt in einer Tasche. Hier das weite purpurn, das enge meergrün, um eine Achteldrehung gegeneinander versetzt, Knöpfe aus Gold.
AT3ARSENALBILD.neu('nw316',{
 satz:'One net to catch you. One to explain why.',
 spitze:28,
 flaechen:[[-20,-25,49,51]],
 male(z,q){const R='#1c1118',P='#7d3568',H='#c47aa9',D='#4d1d42',Y='#3f9d95',L='#a9ead8',S='#1f5f60',T='#8d5f1c',l='#ffdf8c',G='#e6b448',K='#fff4c6',X=4,n=Math.round;
  const lin=(a,b,f)=>{const m=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))||1;for(let i=0;i<=m;i++)f(n(a[0]+(b[0]-a[0])*i/m),n(a[1]+(b[1]-a[1])*i/m),i)};
  // unten: enges meergrünes Netz, gerade gehängtes Quadrat, Rand leicht nach innen gezogen
  const e=17,b=(t)=>e-2.2*Math.sin((t+e)/(2*e)*Math.PI);
  for(let k=-12;k<=12;k+=4){const w=b(k);lin([X-w,k],[X+w,k],(x,y,i)=>z.pix(x,y,i&2?Y:S));lin([X+k,-w],[X+k,w],(x,y,i)=>z.pix(x,y,i&2?Y:S))}
  for(let v=-12;v<=12;v+=4)for(let u=-12;u<=12;u+=4)z.pix(X+u,v,L);
  const saum=[];for(let t=-e;t<=e;t++){const w=b(t);saum.push([X+t,-w],[X+t,w],[X-w,t],[X+w,t])}
  for(const[x,y]of saum)z.rect(n(x)-1,n(y)-1,3,3,R);saum.forEach(([x,y],i)=>z.pix(x,y,(i>>2)%3?Y:L));
  for(const[a,c]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const x=X+a*e,y=c*e;z.rect(x-2,y-2,5,5,R);z.rect(x-1,y-1,3,3,Y);z.pix(x-1,y-1,L);z.pix(x+1,y+1,S);lin([x+a*3,y+c*3],[x+a*5,y+c*5],(u,v)=>z.pix(u,v,Y))}
  // oben: weites purpurnes Netz, auf der Spitze stehend, dicke Seile mit Rand
  const r=22,o=(u,v)=>[X+(u-v)*r/4,(u+v)*r/4],seil=(p,s)=>{lin(p,s,(x,y)=>z.rect(x-1,y-1,3,3,R))},farbe=(p,s)=>lin(p,s,(x,y,i)=>{z.pix(x,y,i%4<2?H:P);z.pix(x,y+1,D)});
  const B=[];for(const k of[-2,0,2]){B.push([o(k,-2),o(k,2)],[o(-2,k),o(2,k)])}
  B.forEach(([p,s])=>seil(p,s));B.forEach(([p,s])=>farbe(p,s));
  // Goldknöpfe an den Kreuzungen, größere an den vier Spitzen
  for(const u of[-2,0,2])for(const v of[-2,0,2]){const[x,y]=o(u,v).map(n),g=Math.abs(u)===2&&Math.abs(v)===2?2:1;z.rect(x-g-(g>1?0:1),y-g+(g>1?1:0),g>1?5:5,3,R);z.rect(x-1,y-2,3,5,R);z.rect(x-1,y-1,3,3,G);z.pix(x-1,y-1,K);z.pix(x,y-1,l);z.pix(x+1,y+1,T);z.pix(x,y+1,T)}}
});
