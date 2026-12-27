// NW220 Retirement Plan (Dreizack T, Turnierpreis). Erfunden: Prunkgabel des letzten Netzkämpfers. Belegt ist nur der Rahmen: Der Retiarius kämpfte mit Netz und Dreizack wie ein Fischer. Hier sind die Zinken drei springende goldene Hornhechte mit stählernen Schnäbeln, am Schaft hängt ein kleines Netz aus Goldfäden und schwingt.
(function(){
// Goldnetz: hängt an 13/1, 48 Richtungen, jede erst beim ersten Zeigen gemalt (im Kampf ein kleines Bild je Figur)
const N=48,TAU=Math.PI*2,BILD=[],AX=13,AY=1,B=20;
function stellung(i){const b=typeof OffscreenCanvas==='function'?new OffscreenCanvas(2*B+1,2*B+1):Object.assign(document.createElement('canvas'),{width:2*B+1,height:2*B+1}),c=b.getContext('2d'),w=i/N*TAU,co=Math.cos(w),si=Math.sin(w),
  P=(u,v)=>[Math.round(u*co+v*si)+B,Math.round(-u*si+v*co)+B],pix=(x,y,f,g=1)=>{c.fillStyle=f;c.fillRect(x,y,g,g)},lin=(p,q,f,g)=>{const n=Math.max(Math.abs(q[0]-p[0]),Math.abs(q[1]-p[1]))||1;for(let k=0;k<=n;k++)pix(Math.round(p[0]+(q[0]-p[0])*k/n)-(g>1?1:0),Math.round(p[1]+(q[1]-p[1])*k/n)-(g>1?1:0),f,g)};
  // Knoten in Reihen, nach unten breiter; Saum in Zacken
  const K=[[0],[-3,3],[-5.5,0,5.5],[-7.5,-2.6,2.6,7.5]],T=[0,5.5,10.5,15],kn=K.map((r,j)=>r.map(u=>P(u,T[j]))),S=[];for(let j=0;j<3;j++)K[j].forEach((_,n)=>{S.push([kn[j][n],kn[j+1][n]],[kn[j][n],kn[j+1][n+1]])});
  [[0,0,1,0],[1,0,2,0],[2,0,3,0],[0,0,1,1],[1,1,2,2],[2,2,3,3]].forEach(([j,a,l,b])=>lin(kn[j][a],kn[l][b],'#2a1a0a',3));S.forEach((s,n)=>lin(s[0],s[1],n%2?'#d8a83e':'#ffe28c'));kn.forEach((r,j)=>r.forEach(p=>{if(j===3){c.fillStyle='#2a1a0a';c.fillRect(p[0]-2,p[1]-1,5,3);c.fillRect(p[0]-1,p[1]-2,3,5);pix(p[0]-1,p[1]-1,'#c4892c',3);pix(p[0]-1,p[1]-1,'#fff3bd',2)}else pix(p[0],p[1],'#fff3bd')}));
  // nur den bemalten Teil aufheben, spart Zeichenzeit
  const r=kn.flat(),x0=Math.max(0,Math.min(...r.map(p=>p[0]))-2),y0=Math.max(0,Math.min(...r.map(p=>p[1]))-2),x1=Math.max(...r.map(p=>p[0]))+3,y1=Math.max(...r.map(p=>p[1]))+3,e=typeof OffscreenCanvas==='function'?new OffscreenCanvas(x1-x0,y1-y0):Object.assign(document.createElement('canvas'),{width:x1-x0,height:y1-y0});e.getContext('2d').drawImage(b,-x0,-y0);return{b:e,x:x0+AX-B,y:y0+AY-B}}
AT3ARSENALBILD.neu('nw220',{
 satz:'Awarded for a lifetime of service. The lifetime was short.',
 spitze:52,
 flaechen:[[31,-19,21,39]],
 male(z,q){const R='#23150a',S='#8a5a1c',G='#c98d2e',c='#ecbd54',C='#fff0b4',O='#1a0f10',W='#6a1f2e',V='#a5404f',X='#3f111b',E='#eef6f8',M='#a9b9c2',D='#5a6b76';
  // Schaft: purpurroter Lack, spiralig mit Goldband umwunden; hinten ein Holzschwert-Knauf in Gold gefasst
  z.rect(-15,-2,38,5,O);z.rect(-15,-1,38,3,W);z.line(-15,-1,21,-1,V);z.line(-15,1,21,1,X);for(const x of[-13,9,17]){z.pix(x,1,G);z.pix(x+1,0,c);z.pix(x+2,-1,C)}
  z.poly([[-23,0],[-20,-3],[-16,-3],[-15,-2],[-15,3],[-16,4],[-20,4],[-23,1]],R);z.poly([[-22,0],[-20,-2],[-16,-2],[-16,3],[-20,3],[-22,1]],G);z.line(-19,-2,-17,-2,C);z.line(-19,2,-17,2,S);z.rect(-20,-1,3,3,'#2f8f86');z.pix(-20,-1,'#c5f5e8');z.pix(-18,1,'#175049');
  // Griff: Goldschnur
  z.rect(-8,-2,16,5,O);for(let x=-7;x<7;x++)for(let y=-1;y<2;y++)z.pix(x,y,(x+y+9)%3===0?S:(x-y+9)%3===0?C:G);for(const x of[-9,7]){z.rect(x,-2,2,5,S);z.rect(x,-1,2,2,c);z.pix(x,-1,C)}
  // geschwungene Halter aus dem Wellenkranz zu den äußeren Fischen
  for(const s of[-1,1]){const Y=y=>s<0?-y:y;for(const[a,b]of[[3,R],[1,G]])for(const[x,y]of[[26,3],[27,5],[28,7],[29,8],[30,9]])z.rect(x-(a>1?1:0),Y(y)-(a>1?1:0),a,a,b);z.pix(27,Y(5),C)}
  // Fisch: Mittellinie [x, y, halbe Dicke] vom Schwanz zum Maul, dann Schnabel aus Stahl bis zur Spitze
  const k=(x,y)=>x+','+y,fisch=(P,fl,spitz,auge)=>{const m=new Map(),tupf=(cx,cy,r,a)=>{for(let x=Math.floor(cx-4);x<=cx+4;x++)for(let y=Math.floor(cy-4);y<=cy+4;y++)if(x<52&&Math.hypot(x-cx,y-cy)<=r+.2)m.set(k(x,y),[x,y,a])};
   for(const[x,y]of fl)m.set(k(x,y),[x,y,2]);
   const zug=(L,a)=>{for(let i=0;i<L.length-1;i++)for(let j=0;j<=12;j++){const t=j/12;tupf(L[i][0]+(L[i+1][0]-L[i][0])*t,L[i][1]+(L[i+1][1]-L[i][1])*t,L[i][2]+(L[i+1][2]-L[i][2])*t,a)}};zug(spitz,1);zug(P,0);
   for(const[x,y]of m.values())for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<52&&!m.has(k(x+a,y+b)))z.pix(x+a,y+b,R);
   for(const[x,y,a]of m.values()){const o=!m.has(k(x,y-1)),u=!m.has(k(x,y+1));z.pix(x,y,a===1?(o?E:u?D:M):a===2?((x+y)%2?c:S):o?C:u?S:(x+(y&1)*2+80)%4===0?S:y<P[1][1]?c:G)}
   const[ax,ay]=auge;z.rect(ax-1,ay-1,3,3,C);z.pix(ax,ay,'#1b1008');z.line(ax-3,ay-1,ax-3,ay+2,S)};
  const bogen=s=>[[[31,s*9.5,1],[34,s*11.6,2.3],[38,s*12.3,2.6],[42,s*12.4,1.6]],
   [[29,s*11],[28,s*12],[28,s*13],[29,s*12],[30,s*11],[30,s*10],[36,s*16],[37,s*16],[36,s*15],[37,s*15],[38,s*15],[35,s*15]],[[41,s*12.4,1.2],[45,s*13,.8],[49,s*14.4,.2]]];
  for(const s of[-1,1]){const[P,F,Z]=bogen(s);fisch(P,F,Z,[40,s*12])}
  fisch([[31,0,1.4],[34,0,2.6],[39,0,3.2],[43,0,2.3],[45,0,1.4]],[[29,-3],[28,-4],[29,-4],[30,-3],[30,-2],[29,3],[28,4],[29,4],[30,3],[30,2],[36,-4],[37,-5],[38,-5],[37,-4],[38,-4],[39,-4],[36,4],[37,4],[38,4],[37,5]],[[44,0,1.3],[48,0,.8],[51,0,.2]],[42,-1]);
  // Hals: Wellenkranz, aus dem die Fische springen
  z.poly([[19,-3],[23,-3],[26,-5],[29,-4],[31,-2],[31,3],[29,5],[26,6],[23,4],[19,4]],R);z.poly([[20,-2],[23,-2],[26,-4],[28,-3],[30,-1],[30,2],[28,4],[26,5],[23,3],[20,3]],'#2f8f86');z.line(24,-2,26,-4,'#c5f5e8');z.line(27,-3,29,-2,'#c5f5e8');z.line(25,0,29,0,'#7fd0bf');z.line(24,2,28,2,'#175049');z.line(26,4,28,3,'#175049');z.rect(20,-2,3,5,G);z.line(20,-2,22,-2,C);z.line(20,2,22,2,S);z.line(21,-1,21,1,c);
  // Öse für das Goldnetz
  z.rect(AX-2,-3,5,7,R);z.rect(AX-1,-2,3,5,G);z.line(AX-1,-2,AX+1,-2,C);z.line(AX-1,2,AX+1,2,S)},
 lebt(c,t,pose){const w=(pose.angle||0)+Math.sin(t*2.6)*.24,i=((Math.round(w/TAU*N)%N)+N)%N;c.imageSmoothingEnabled=false;const s=BILD[i]||(BILD[i]=stellung(i));c.drawImage(s.b,s.x,s.y)}
});
})();
