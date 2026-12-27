// NW175 Gilded Lucerne (Hammer 5). Vorbild: Luzerner Hammer, Schweiz, 15. bis 17. Jh. (Met 25918): vier gespreizte Zinken als Schlagseite, gegenüber ein langer Schnabel, vorn ein Stoßdorn, Eisenbänder am Stiel. Dass Leibgarden Stangenwaffen als Prunkstücke trugen, ist belegt (V&A O97761, Hellebarde der Garde von Salzburg). Erfunden sind an diesem Hammer die Vergoldung, der blaue Samt am Stiel und die Seidenquaste, die frei schwingt.
AT3ARSENALBILD.neu('nw175',{
 satz:'Polished every morning. Used once, on the man who polished it.',
 spitze:40,
 flaechen:[[16,-18,20,11],[20,6,11,13],[35,-2,5,5]],
 male(z,q){const R='#17151c',H='#fbfefe',L='#c4cfd6',M='#8b9aa5',D='#54636f',N='#fff0a8',G='#e6ad3a',g='#c4872a',B='#875618',V='#2c4a8c',v='#4a70bd',K='#1a2c58',S=new Map;
  const p=(x,y,c)=>S.set(x+','+y,[x,y,c]),rand=()=>{for(const[x,y]of S.values())for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<40&&!S.has((x+a)+','+(y+b)))z.pix(x+a,y+b,R);for(const[x,y,c]of S.values())z.pix(x,y,c);S.clear()};
  // gebogener Dorn von a über b nach e, Dicke r0 bis r1, links hell, rechts dunkel
  const dorn=(a,b,e,r0,r1,F)=>{for(let i=0;i<=40;i++){const t=i/40,u=1-t,x=u*u*a[0]+2*u*t*b[0]+t*t*e[0],y=u*u*a[1]+2*u*t*b[1]+t*t*e[1],r=r0+(r1-r0)*t,l=Math.round(x-r),k=Math.round(x+r);for(let X=l;X<=k;X++)p(X,Math.round(y),t>.93?F[0]:X===l?F[0]:X===k?F[3]:X-l<(k-l)/2?F[1]:F[2])}};
  // Stiel: Samt mit goldenen Nägeln, hinten goldener Schuh
  for(let x=-19;x<22;x++)for(let y=-1;y<2;y++)p(x,y,x<-16?(y<0?N:y?B:G):y<0?v:y?K:V);for(let x=-14;x<11;x+=4){p(x,0,N);p(x+1,0,B)}
  for(let y=-2;y<3;y++){p(-17,y,y<0?N:y?B:G);p(10,y,y<0?N:y?B:G);p(16,y,y<0?N:y?B:G)}
  for(let x=17;x<22;x++){p(x,-1,H);p(x,0,x%3?M:G);p(x,1,D)}rand();
  // Schnabel nach unten, leicht zur Hand gebogen, Grat vergoldet
  dorn([26,3],[27,10],[21,18],3,0,[H,L,M,D]);for(let y=4;y<11;y++)p(26,y,y%2?G:N);rand();
  // vier Zinken, gespreizt, vergoldet
  for(const[a,b,e]of[[[22,-6],[21,-11],[17,-16]],[[31,-6],[32,-11],[35,-16]]])dorn(a,b,e,1.4,0,[N,G,g,B]);rand();
  for(const[a,b,e]of[[[25,-6],[25,-11],[23,-18]],[[28,-6],[28,-11],[29,-18]]])dorn(a,b,e,1.4,0,[N,G,g,B]);rand();
  // Block mit Kehle, blauem Schild und Seitendorn
  for(let y=-6;y<4;y++)for(let x=21;x<33;x++){if(y>-5&&y<-3&&(x<23||x>30))continue;p(x,y,y===-6?H:y===3?D:x===21?L:x===32?D:y<0?L:M)}
  for(let y=-2;y<3;y++)for(let x=24;x<30;x++)if(!(y===2&&(x<26||x>27)))p(x,y,x===24||x===29||y===-2||y===2?(y<0?N:G):y<1?'#4f7fd6':'#e9f1f6');rand();
  // Stoßdorn auf der Achse
  for(let x=33;x<40;x++){const h=x<35?2:x<38?1:0;for(let y=-h;y<=h;y++)p(x,y,x<35?(y<0?N:y<1?G:B):y<0||!h?H:y?D:L)}rand()},
 // Quaste an kurzer Kordel vor dem Kopf: hängt immer nach unten
 lebt(c,t,p){const a=p.angle||0,k=Math.cos(a),n=Math.sin(a),s=Math.sin(t*2.5)*(p.sieg?2:1),f=(h,b,l,o)=>{const w=s*h*h/60,x=13+w*k+h*n,y=-w*n+h*k;c.fillStyle=o;c.fillRect(Math.round(x-(b-1)/2),Math.round(y-(l-1)/2),b,l)};
  f(4,3,5,'#17151c');f(7,5,5,'#17151c');f(10,5,5,'#17151c');f(12,5,3,'#17151c');f(3,1,3,'#e6ad3a');f(6,3,3,'#fff0a8');f(8,3,2,'#c98a2a');f(10,3,3,'#c9343f');f(12,3,1,'#7d1826');f(10,1,3,'#f08a80')}
});
