// NW320 Tax Net (Netz T, Turnierpreis). Erfunden. Belegt ist nur der Anlass: Sueton erzählt, dass Nero mit einem goldenen Netz an purpurnen und scharlachroten Schnüren fischte. Hier hat sich das Netz zum Geldbeutel gebauscht: Goldfäden, purpurne Zugschnur, und am Rand hängen als Gewichte echte Münzen, die beim Schwingen umschlagen und klimpern.
(function(){
const n=Math.round,X=11,RX=21,RY=20,TAU=Math.PI*2,BILD=[],
 ORT=[-104,-70,-38,-8,22,54,88].map((g,i)=>{const a=g*Math.PI/180,r=i%2?1.02:1.06;return[n(X+Math.cos(a)*RX*r),n(Math.sin(a)*RY*r)]});
// Münze in vier Lagen: voll, halb gekippt, auf der Kante, halb zurück; Gold und Silber im Wechsel
function muenze(i){const l=i%4,ag=i>3,b=typeof OffscreenCanvas==='function'?new OffscreenCanvas(11,11):Object.assign(document.createElement('canvas'),{width:11,height:11}),c=b.getContext('2d'),h=[3.6,2.3,.6,2.3][l],F=ag?['#fdffff','#c3cfd6','#7a8a95']:['#fff6c0','#eab944','#9a641c'],
  art=(x,y)=>Math.hypot(x/h,y/3.6)<=1.06,p=(x,y,f)=>{c.fillStyle=f;c.fillRect(x+5,y+5,1,1)};
  for(let y=-5;y<6;y++)for(let x=-5;x<6;x++){if(!art(x,y)){if(art(x+1,y)||art(x-1,y)||art(x,y+1)||art(x,y-1))p(x,y,'#23130a');continue}p(x,y,x+y<-2?F[0]:x+y>2?F[2]:F[1])}
  // Kaiserkopf als kleines Relief
  if(l===0)for(const[x,y]of[[0,-2],[1,-2],[0,-1],[1,-1],[0,0],[-1,1],[0,1],[1,1]])p(x,y,F[2]);else if(l!==2)for(const[x,y]of[[0,-1],[0,0],[0,1]])p(x,y,F[2]);return b}
AT3ARSENALBILD.neu('nw320',{
 satz:'Everybody gets caught. The rich ones get a receipt.',
 spitze:35,
 flaechen:[[-13,-26,50,53]],
 male(z,q){const R='#23130a',S='#8f5b1b',G='#c98f2e',c='#eebf52',C='#fff3bb',P='#7a2a6e',p='#c066ae',D='#45143f',K='#b52a34',
   lin=(a,b,f)=>{const m=Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1])))||1;for(let i=0;i<=m;i++)f(n(a[0]+(b[0]-a[0])*i/m),n(a[1]+(b[1]-a[1])*i/m),i)},weg=(L,f)=>{for(let i=1;i<L.length;i++)lin(L[i-1],L[i],f)},
   // Beutel: u vom Hals bis zum Boden, v von oben nach unten
   B=(u,v)=>{const a=Math.PI*(1-u),h=Math.max(Math.sin(a),u<.5?.17:0);return[X+Math.cos(a)*RX,v*RY*h]},seite=v=>Array.from({length:25},(_,i)=>B(i/24,v));
  // Rautenmaschen, wie um eine Kugel gelegt
  const J=6,U=[.1,.22,.34,.46,.58,.7,.82,.93],V=j=>Math.sin(j/J*Math.PI/2);
  for(let k=0;k<U.length-1;k++)for(let j=-J;j<=J;j++){if((j+k)&1)continue;const a=B(U[k],V(j));for(const d of[-1,1])if(Math.abs(j+d)<=J)lin(a,B(U[k+1],V(j+d)),(x,y)=>z.pix(x,y,d<0?c:S))}
  for(let k=1;k<U.length-1;k++)for(let j=-J+1;j<J;j++)if(!((j+k)&1)){const[x,y]=B(U[k],V(j)).map(n);z.pix(x,y,C);if(k>1)z.pix(x,y+1,G)}
  // Randseil
  for(const v of[-1,1])weg(seite(v),(x,y)=>z.rect(x-1,y-1,3,3,R));for(const v of[-1,1])weg(seite(v),(x,y,i)=>z.pix(x,y,v<0?(i%3?c:C):i%3?G:S));
  // Hals: gerafft, Krause dahinter, purpurne Zugschnur mit zwei Enden
  z.poly([[-18,-7],[-15,-6],[-11,-4],[-8,-5],[-8,6],[-11,5],[-15,7],[-18,8],[-17,4],[-19,1],[-17,-3]],R);z.poly([[-17,-6],[-15,-5],[-11,-3],[-9,-3],[-9,4],[-11,4],[-15,6],[-17,7],[-16,4],[-18,1],[-16,-3]],G);
  z.line(-17,-6,-12,-3,C);z.line(-17,-1,-12,-1,c);z.line(-17,1,-12,1,S);z.line(-16,3,-12,2,c);z.line(-16,5,-12,3,S);
  z.rect(-12,-5,4,11,R);z.rect(-11,-4,2,9,P);z.line(-11,-4,-11,3,p);z.line(-10,3,-10,4,D);z.pix(-10,-1,K);z.pix(-10,1,K);
  for(const[a,b]of[[[-11,5],[-14,11]],[[-10,5],[-8,12]]]){lin(a,b,(x,y)=>z.rect(x-1,y,3,2,R));lin(a,b,(x,y)=>z.pix(x,y,p));z.rect(b[0]-1,b[1],3,4,R);z.pix(b[0],b[1]+1,C);z.pix(b[0],b[1]+2,K)}
  // ein paar Münzen liegen schon drin
  for(const[x,y]of[[12,-5],[20,4],[8,7]]){z.rect(x-2,y-1,5,3,R);z.rect(x-1,y-2,3,5,R);z.rect(x-1,y-1,3,3,c);z.pix(x-1,y-1,C);z.pix(x,y,S);z.pix(x+1,y+1,S)}},
 lebt(c,t,pose){const w=t*(pose.sieg?7:4);c.imageSmoothingEnabled=false;for(let i=0;i<7;i++){const s=Math.sin(w+i*2.1),k=(s>.2?0:s>-.35?1:s>-.75?2:3)+(i%3===1?4:0);c.drawImage(BILD[k]||(BILD[k]=muenze(k)),ORT[i][0]-5,ORT[i][1]-5)}}
});
})();
