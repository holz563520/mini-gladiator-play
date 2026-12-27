// NW319 Night Net (Netz 6++). Vorbild für das Muster: altägyptische Perlennetze aus blauer Fayence in Rautenmaschen, die man über Mumien legte; Blau galt als Farbe der Wiedergeburt und der Himmelsgöttin. Als Wurfnetz erfunden: nachtblau, zum Halbmond gespannt, die Knoten aus Silber wie Sterne, drei davon funkeln.
(function(){
const n=Math.round,X=6,A=[X,0,25],I=[X-8.5,0,18.5];      // äußerer und innerer Kreis des Halbmonds
const drin=(x,y)=>Math.hypot(x-A[0],y)<=A[2]&&Math.hypot(x-I[0],y)>=I[2],KN=[];
// Knoten auf Bögen um die Mitte: Rautenmaschen, nach den Hörnern hin enger
const P=(u,v)=>{const w=v*1.93,a=A[2],c=Math.cos(w),s=Math.sin(w),d=A[0]-I[0],i=-d*c+Math.sqrt(Math.max(0,I[2]*I[2]-d*d*s*s)),r=i+(a-i)*u;return[X+c*r,s*r]};
for(let j=-8;j<=8;j++)for(let k=0;k<=4;k++)if(!((j+k)&1))KN.push([k,j,...P(k/4,j/8)]);
const HELL=[[4,2],[2,-4],[2,4]].map(([k,j])=>KN.find(p=>p[0]===k&&p[1]===j)||KN[0]).map(p=>[n(p[2]),n(p[3])]);
AT3ARSENALBILD.neu('nw319',{
 satz:'Under it, everyone looks up. Nobody looks back.',
 spitze:33,
 flaechen:[[-14,-28,48,57]],
 male(z,q){const R='#080c1c',N='#1d2f6e',V='#3d5cb4',H='#7f9ee6',S='#dfe8f2',W='#ffffff',M='#8d9db4',D='#4b566e',
   lin=(a,b,f)=>{const m=Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1])))||1;for(let i=0;i<=m;i++)f(n(a[0]+(b[0]-a[0])*i/m),n(a[1]+(b[1]-a[1])*i/m),i)},
   rand=u=>Array.from({length:49},(_,i)=>P(u,-1+i/24)),weg=(L,f)=>{for(let i=1;i<L.length;i++)lin(L[i-1],L[i],f)};
  // Nachthimmel zwischen den Maschen: durchscheinend dunkel
  z.poly(rand(1).concat(rand(0).reverse()),'#0d164066');
  // Halteleinen von der Faust zu den Hörnern und zur Mitte
  for(const p of[P(.5,-1),P(.5,1),P(0,-.45),P(0,.45)]){lin([-9,0],p,(x,y)=>z.pix(x,y+1,R));lin([-9,0],p,(x,y,i)=>z.pix(x,y,i%4===0?S:V))}
  // Rautenmaschen
  const da={};for(const p of KN)da[p[0]+','+p[1]]=p;for(const[k,j,x,y]of KN)for(const d of[-1,1]){const p=da[(k+1)+','+(j+d)];if(p)lin([x,y],[p[2],p[3]],(a,b,i)=>z.pix(a,b,d<0?V:N))}
  // Randseile
  for(const u of[0,1])weg(rand(u),(x,y)=>z.rect(x-1,y-1,3,3,R));for(const u of[0,1])weg(rand(u),(x,y,i)=>z.pix(x,y,i%2?V:H));
  // Sterne: Silberknoten, am Außenrand größer als Gewichte
  for(const[k,j,a,b]of KN){const x=n(a),y=n(b);if(Math.abs(j)>7)continue;if(k===4){z.rect(x-1,y-2,3,5,R);z.rect(x-2,y-1,5,3,R);z.rect(x-1,y-1,3,3,M);z.pix(x-1,y-1,W);z.pix(x,y-1,S);z.pix(x-1,y,S);z.pix(x+1,y+1,D)}else if(k===2){z.pix(x,y,W);for(const[c,d]of[[1,0],[-1,0],[0,1],[0,-1]])z.pix(x+c,y+d,M)}else if(k)z.pix(x,y,S)}
  // Hornspitzen: Silberkappen
  for(const s of[-1,1]){const[a,b]=P(.5,s).map(n);z.rect(a-3,b-2,6,5,R);z.rect(a-2,b-1,4,3,M);z.line(a-2,b-1,a,b-1,W);z.pix(a+1,b+1,D)}
  // Griff: blaues Leder mit Silber, Schlaufe
  z.rect(-19,-2,10,5,R);z.rect(-18,-1,8,3,'#24346f');z.line(-18,-1,-11,-1,V);for(const x of[-17,-14])z.line(x,1,x+2,-1,S);z.rect(-11,-3,3,7,R);z.rect(-10,-2,1,5,S);z.pix(-10,2,D);z.rect(-21,-3,3,7,R);z.rect(-20,-2,1,5,S);z.pix(-20,2,D)},
 // drei Sterne funkeln abwechselnd: Strahlenkreuz wächst und vergeht
 lebt(c,t){const i=Math.floor(t*1.6)%3,f=t*1.6%1,p=HELL[(i+3)%3],l=f<.25||f>.75?1:2;c.fillStyle='#ffffff';c.fillRect(p[0]-l,p[1],2*l+1,1);c.fillRect(p[0],p[1]-l,1,2*l+1)}
});
})();
