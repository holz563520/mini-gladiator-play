// NW291 Trombash (Wurfaxt 3). Vorbild: Trombash, Wurfholz vom Blauen Nil (Ingessana und Nachbarn, Sudan, 19. Jh.): flach aus einem Stück geschnitzt, schmal am Griff, zum Ende hin breiter und dort abgeknickt, Griff mit flachem Knauf, zweifarbiges, poliertes Holz mit Kerbschnitt. Die Eisenkante außen am Knie ist die Zutat aus dem Katalog.
(()=>{const P=[];for(let i=0;i<=24;i++){const t=i/24;P.push([-17+t*20,2.2-3.4*t+Math.sin(t*3.14)*-.6,1.5+t*.7,0])}
for(let i=1;i<=34;i++){const t=i/34,u=1-t;P.push([u*u*3+2*u*t*24+t*t*26,-1.2*u*u+2*u*t*-4+t*t*19,2.2+t*2.9,t])}
// nächster Punkt der Mittellinie: [Abstand quer (minus = außen), halbe Breite, Weg im Kopf]
const wo=(x,y)=>{let b=1e9,k=0;for(let i=0;i<P.length;i++){const d=(x-P[i][0])**2+(y-P[i][1])**2;if(d<b){b=d;k=i}}const a=P[Math.max(0,k-1)],c=P[Math.min(P.length-1,k+1)],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy),q=((y-P[k][1])*dx-(x-P[k][0])*dy)/l,v=((x-P[k][0])*dx+(y-P[k][1])*dy)/l;return[q,P[k][2],P[k][3],v]};
const F=[];for(let y=-8;y<=25;y++)for(let x=-19;x<=33;x++){const[q,h,t,v]=wo(x,y);
 // Ende schräg gekappt, außen länger als innen
 if(t===1&&v>1.2-q*.45||t===0&&v<-.6)continue;const r=Math.abs(q);if(r<=h+1)F.push([x,y,q,h,t,r>h||t===1&&v>.2-q*.45||t===0&&v<0])}
AT3ARSENALBILD.neu('nw291',{
 satz:'No, it does not come back. Neither did they.',
 spitze:33,
 flaechen:[[14,-5,19,27]],
 male(z,q0){const R='#1b1411',W='#7a3f26',V='#a65f39',S='#54291a',I='#c08a52',i='#dcae74',E='#aab7bc',e='#f0f7f6',d='#5b676d',G='#d6a24a';
  for(const [x,y,q,h,t,rand] of F){let c;if(rand)c=R;
   else if(t>.22&&q<-h+2)c=q<-h+1?e:E;                       // Eisenkante außen
   else if(t>.22&&q<-h+2.9)c=d;
   else if(q>h-1.7)c=t>.15?i:I;                               // helles Splintholz innen
   else c=q<-h*.35?V:q>h*.2?S:W;
   z.pix(x,y,c)}
  // Knauf und Griff: flach verbreitert, Kerben gegen das Rutschen
  z.rect(-20,-1,4,7,R);z.rect(-19,0,2,5,W);z.line(-19,0,-19,3,V);z.pix(-18,4,S);
  for(let x=-14;x<1;x+=3){const y=Math.round(P[Math.round((x+17)*1.2)][1]);z.pix(x,y-1,S);z.pix(x,y,S);z.pix(x+1,y-1,I)}
  // Kerbschnitt am Hals: zwei helle Bänder, dazwischen eine Raute
  for(const x of [4,11])for(let y=-3;y<=1;y++){z.pix(x,y,I);z.pix(x+1,y,R)}
  z.pix(8,-2,i);z.pix(7,-1,i);z.pix(9,-1,i);z.pix(8,0,i);z.pix(8,-1,R);
  // Nieten der Eisenkante, auf dem Blatt eine Reihe Kerben
  for(const [x,y] of [[18,1],[22,6],[25,12],[26,17]]){z.pix(x,y,G);z.pix(x-1,y+1,S)}}
})})();
