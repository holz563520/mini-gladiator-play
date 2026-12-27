// NW177 Smith King's Hammer (Hammer 6). Der Schmiedekönig ist erfunden. Vorbilder: der Schmiedehammer mit breiter Bahn und schmaler Finne, dazu geschwärzter Stahl mit eingelegtem Silber, wie ihn Reiterhämmer des 16. Jh. zeigen (V&A O97751, Stahl mit Silber und Gold; Worcester 49647, geschwärzt). Hier laufen die Silberadern wie Risse durch Kopf und Stiel, um die Bahn liegt ein Reif mit Zacken wie eine Krone.
AT3ARSENALBILD.neu('nw177',{
 satz:'He made one for himself. Everybody after that got a copy, briefly.',
 spitze:40,
 flaechen:[[20,-19,17,10],[21,8,15,11],[35,-2,5,5]],
 male(z,q){const R='#0b0c11',a='#5a6372',b='#3a414f',k='#262b37',K='#181b24',W='#ffffff',s='#d5dfe8',d='#93a2b3',e='#5f6d80',S=new Map;
  const p=(x,y,c)=>S.set(x+','+y,[x,y,c]),rand=()=>{for(const[x,y]of S.values())for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]])if(x+u<40&&!S.has((x+u)+','+(y+v)))z.pix(x+u,y+v,R);for(const[x,y,c]of S.values())z.pix(x,y,c);S.clear()};
  // Ader: Silberlinie über Eckpunkte, nur wo schon Stahl liegt
  const ader=(P,c)=>{for(let i=1;i<P.length;i++){const[x,y]=P[i-1],[u,v]=P[i],n=Math.max(Math.abs(u-x),Math.abs(v-y));for(let t=0;t<=n;t++){const X=Math.round(x+(u-x)*t/n),Y=Math.round(y+(v-y)*t/n);if(S.has(X+','+Y))p(X,Y,c)}}};
  // Stiel: geschwärzter Stahl, Silberader läuft als Welle, Griff mit schwarzem Leder, silberne Ringe
  for(let x=-19;x<22;x++)for(let y=-1;y<2;y++)p(x,y,x>-11&&x<8?((x+y+30)%3===0?K:y<0?'#4b4152':'#2d2633'):y<0?a:y?K:b);
  ader([[-18,1],[-15,-1],[-12,1]],s);ader([[9,1],[12,-1],[15,1],[18,-1],[21,1]],s);
  for(const x of[-11,8])for(let y=-2;y<3;y++)p(x,y,y<0?W:y?d:s);
  for(let x=-22;x<-18;x++){const h=x<-21?1:2;for(let y=-h;y<=h;y++)p(x,y,y<0?a:y>1?K:b)}p(-20,-1,W);p(-20,0,s);p(-20,1,d);p(-21,0,d);p(-19,0,d);rand();
  // Finne unten: breit am Block, läuft zur stumpfen Schneide aus, leicht zur Hand geneigt
  for(let y=5;y<18;y++){const t=(y-5)/12,l=Math.round(23-t*1.5),r=Math.round(34-t*7);for(let x=l;x<=r;x++)p(x,y,x===l?a:x===r?K:y===17?s:x<l+(r-l)*.45?b:k)}
  ader([[29,5],[27,8],[29,11],[25,14],[26,17]],s);ader([[27,8],[24,10]],d);ader([[29,11],[31,12]],e);rand();
  // Bahn oben: ausgestellt, oben blank geschlagen
  for(let y=-17;y<-4;y++){const w=y<-12?7:y<-10?6:5;for(let x=29-w;x<28+w;x++)p(x,y,y===-17?W:y===-16?d:x===29-w?a:x===27+w?K:x<28?b:k)}
  ader([[24,-15],[27,-13],[25,-11],[28,-9]],s);ader([[27,-13],[30,-14],[32,-12]],d);p(24,-17,s);p(31,-17,d);rand();
  // Reif mit Zacken, wie eine Krone unter der Bahn
  for(let x=22;x<35;x++){const f=(x-22)%4;p(x,-6,x<28?W:s);p(x,-5,d);if(f===0){p(x,-7,s);p(x,-8,x<30?W:s)}else if(f===2)p(x,-7,e)}for(const x of[24,28,32])p(x,-5,'#b8323f');rand();
  // Block um das Auge: acht Kanten, Adern aus der Mitte
  for(let y=-3;y<6;y++)for(let x=21;x<36;x++){if((x<22||x>34)&&(y<-2||y>3))continue;p(x,y,y===-3?a:y===5||x>34?K:x<23?a:y<1?b:k)}
  ader([[28,0],[25,-1],[24,-3]],s);ader([[28,0],[31,-1],[33,-3]],s);ader([[28,0],[29,3],[28,5]],s);ader([[28,0],[25,2],[22,2]],d);ader([[31,-1],[34,2]],d);p(28,0,W);p(27,0,W);p(28,-1,W);p(28,1,s);rand();
  // Kurzer Dorn auf der Achse
  for(let x=36;x<40;x++){const h=x<38?1:0;for(let y=-h;y<=h;y++)p(x,y,y<0||!h?W:y?e:s)}rand()}
});
