// NW315 Bell Net (Netz 5). Vorbild für die Glöckchen: kleine Bronzeglocken der Römerzeit, die an Tieren, an Türen und im Windspiel (Tintinnabulum) hingen und Unheil abwehren sollten. Glocken an einem Kampfnetz sind erfunden: sechseckiges Netz aus Dreiecksmaschen in Tannengrün, Schellen an den Knoten, sechs größere Glocken an den Ecken schwingen und klingeln.
(function(){
const n=Math.round,X=6,ECK=[0,1,2,3,4,5].map(i=>{const a=(i*60+30)*Math.PI/180;return[n(X+Math.cos(a)*21),n(Math.sin(a)*21)]}),N=24,TAU=Math.PI*2,BILD=[];
// Glocke hängt in Richtung w, 24 Stellungen, jede erst beim ersten Zeigen gemalt
function glocke(i){const b=typeof OffscreenCanvas==='function'?new OffscreenCanvas(19,19):Object.assign(document.createElement('canvas'),{width:19,height:19}),c=b.getContext('2d'),w=i/N*TAU,co=Math.cos(w),si=Math.sin(w),
  art=(x,y)=>{const u=x*co-y*si,v=x*si+y*co;return v>-.6&&v<6.4&&Math.abs(u)<=(v<1.2?.8:v<3?1.7:v<4.8?2.1:3)?1:v>=6.4&&v<8&&Math.abs(u)<1?2:0},p=(x,y,f)=>{c.fillStyle=f;c.fillRect(x+9,y+9,1,1)};
  for(let y=-9;y<10;y++)for(let x=-9;x<10;x++){const a=art(x,y);if(!a){if(art(x+1,y)||art(x-1,y)||art(x,y+1)||art(x,y-1))p(x,y,'#24160a');continue}const u=x*co-y*si,v=x*si+y*co;p(x,y,a===2?'#5b6a72':v>4.8?(u<0?'#ffe79a':'#b9822c'):u<-.6?'#fff2bd':u>.9?'#8d5c1e':'#dda63f')}return b}
AT3ARSENALBILD.neu('nw315',{
 satz:'The last thing they hear is quite pretty, really.',
 spitze:28,
 flaechen:[[-17,-25,46,51]],
 male(z,q){const R='#15201a',G='#2f7a56',H='#8ed6a2',D='#1c4a38',B='#dda63f',C='#fff2bd',b='#7d5019',
   lin=(a,c,f)=>{const m=Math.max(Math.abs(c[0]-a[0]),Math.abs(c[1]-a[1]))||1;for(let i=0;i<=m;i++)f(n(a[0]+(c[0]-a[0])*i/m),n(a[1]+(c[1]-a[1])*i/m),i)},
   P=(i,j)=>[X+(i-j)*7*.866,(i+j)*7*.5],drin=(i,j)=>Math.max(Math.abs(i),Math.abs(j),Math.abs(i-j))<=3;
  // P: Dreiecksgitter, spannt genau das Sechseck auf
  const K=[];for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(drin(i,j))K.push([i,j]);
  for(const[i,j]of K)for(const[a,c]of[[1,0],[0,1],[1,1]])if(drin(i+a,j+c))lin(P(i,j),P(i+a,j+c),(x,y,k)=>z.pix(x,y,a&&c?H:a?G:'#4fa277'));
  // Randseil, dick und gedreht
  const rand=ECK.map((e,i)=>[e,ECK[(i+1)%6]]);rand.forEach(s=>lin(s[0],s[1],(x,y)=>z.rect(x-1,y-1,3,3,R)));rand.forEach(s=>lin(s[0],s[1],(x,y,k)=>z.pix(x,y,k%4<2?H:G)));
  // Schellen an den Knoten
  for(const[i,j]of K){const m=Math.max(Math.abs(i),Math.abs(j),Math.abs(i-j));if(m===3&&(i===0||j===0||i===j))continue;const[x,y]=P(i,j).map(n);if((i+j+9)%3&&m<3)continue;z.rect(x-1,y-2,3,5,R);z.rect(x-2,y-1,5,3,R);z.rect(x-1,y-1,3,3,B);z.pix(x-1,y-1,C);z.pix(x,y-1,C);z.pix(x+1,y+1,b);z.pix(x,y+1,R)}
  // Zugleine zur Faust und Griff aus grünem Leder
  z.line(-13,-2,-7,-1,R);z.line(-14,1,-7,2,R);z.line(-14,0,-7,1,H);z.line(-14,-1,-7,0,G);z.rect(-19,-2,7,5,R);z.rect(-18,-1,5,3,'#5b3524');z.line(-18,-1,-14,-1,'#96603f');z.rect(-16,-1,1,3,B);
  // Ösen an den Ecken
  for(const[x,y]of ECK){z.rect(x-2,y-2,5,5,R);z.rect(x-1,y-1,3,3,b);z.pix(x-1,y-1,C);z.pix(x,y-1,B)}},
 lebt(c,t,pose){const a=pose.angle||0,W=t*(pose.sieg?9:5);c.imageSmoothingEnabled=false;for(let i=0;i<6;i++){const w=a+Math.sin(W+i*1.9)*.45,s=((n(w/TAU*N)%N)+N)%N;c.drawImage(BILD[s]||(BILD[s]=glocke(s)),ECK[i][0]-9,ECK[i][1]-9)}}
});
})();
