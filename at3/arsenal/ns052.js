// NS052 Cherokee Cane (Rundschild 3+). Vorbild: die doppelt geköperten Körbe und Matten der Cherokee aus gespaltenem Flussrohr, naturgelb, mit Walnuss braun und rot gefärbt, Zickzack und Rauten; Schilde aus geflochtenem Rohr sind für den Südosten Nordamerikas überliefert (Holmes 1896).
// Auf der Spitze getragen, darum eine Raute. An den unteren Kanten hängen vier Federn und schwingen; in der Mitte eine geschliffene Muschelscheibe.
(function(){
const FED=[[-10,4,8],[-4,10,9],[4,10,9],[10,4,8]],
 raute=(x,y)=>Math.abs(x)/14.1+Math.abs(y)/15<=1,
 feder=(x,y)=>FED.some(([a,b,l])=>y>=b&&y<b+l+(x===a?1:0)&&Math.abs(x-a)<=(y<b+2?1:2)),
 in_=(x,y)=>raute(x,y)||feder(x,y);
// eine Feder ab der Bindung: weiß, dunkle Spitze, Kiel; dx = Ausschlag unten
function male1(r,a,b,l,dx,hell){r(a-1,b+2,3,2,hell?'#f4ecd8':'#cfc4aa');const o=a+dx;r(o-1,b+4,3,l-6,hell?'#f4ecd8':'#cfc4aa');r(o-1,b+l-2,3,2,'#2a2526');r(o,b+l,1,1,'#2a2526');r(a,b+2,1,2,'#a8946c');r(o,b+4,1,l-4,'#a8946c');r(o+1,b+5,1,1,'#b9ab8c')}
AT3ARSENALBILD.neu('ns052',{
 satz:'Woven tight enough to carry water. So far it carried blood.',
 umriss:in_,
 vorn(z,q){const f=z.farben,G=['#f0d490','#d9b565','#a98341'],R=['#cc5638','#9f3524','#6c2119'],W=['#7a5236','#553521','#352016'];
  z.rect(-16,-20,33,41,'#cfc4aa');
  for(const[a,b,l]of FED)male1(z.rect,a,b,l,0,true);
  for(let y=-17;y<=17;y++)for(let x=-16;x<=16;x++){if(!raute(x,y))continue;const m=Math.abs(x)/14.1+Math.abs(y)/15,l=x+y;
   if(m>.88){z.pix(x,y,l<-3?'#c98f55':l>4?'#6a4123':'#95623a');continue}
   if(m>.81){z.pix(x,y,W[2]);continue}
   // Zickzackbänder, je drei Punkte hoch; Köper: jeder dritte Halm liegt unten und ist dunkler
   const v=y+Math.abs((x+36)%8-4)+40,b=Math.floor(v/3)%4,C=b===1?R:b===3?W:G,k=(x+y+60)%3;z.pix(x,y,C[k===0?(l>8?2:0):k===1?1:(l<-8?1:2)])}
  // Rand mit Riemen umwickelt
  for(let i=1;i<=5;i++)for(const[s,t]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const x=s*Math.round(i*2.35),y=t*Math.round(15*(1-Math.abs(x)/14.1)-1);z.pix(x,y,W[2])}
  // Muschelscheibe auf Leder
  z.kreis(0,0,4,W[2]);z.kreis(0,0,3,'#cdbfa6');z.kreis(0,0,2,'#f3ebdc');z.pix(-1,-1,'#ffffff');z.pix(0,0,W[1]);z.pix(-2,0,R[1]);z.pix(2,0,R[1]);z.pix(0,-2,R[1]);z.pix(0,2,R[1]);
  // Bindung der Federn in der Farbe des Hauses
  for(const[a,b]of FED){z.rect(a-1,b-1,3,3,W[2]);z.rect(a-1,b,3,1,f.stoff);z.pix(a,b-1,'#e8c56a')}},
 hinten(z,q){const f=z.farben,D='#3b2515',G=['#dcbc7c','#bd9853','#8f6d36'];
  z.rect(-16,-20,33,41,'#cfc4aa');for(const[a,b,l]of FED)male1(z.rect,a,b,l,0,false);
  for(let y=-17;y<=17;y++)for(let x=-16;x<=16;x++){if(!raute(x,y))continue;const m=Math.abs(x)/14.1+Math.abs(y)/15,l=x+y;
   z.pix(x,y,m>.88?(l<0?'#a5703f':'#6a4123'):m>.81?D:G[(((Math.floor((x+60)/3)+Math.floor((y+60)/3))%2?x:y)+60)%3])}
  // zwei Stäbe als Kreuz, Griff in der Mitte umwickelt, Knoten der Federn
  z.rect(-12,-1,25,3,D);z.rect(-12,-1,25,2,'#96683c');z.rect(-1,-13,3,27,D);z.rect(-1,-13,2,27,'#96683c');z.line(-1,-13,-1,13,'#c08f58');z.rect(-3,-4,7,9,D);z.rect(-2,-3,5,7,f.leder);for(const y of[-2,0,2])z.line(-2,y,2,y,'#3a261a');
  for(const[a,b]of FED){z.rect(a-1,b-1,3,2,D);z.pix(a,b-1,f.stoff)}},
 lebt(ctx,t,pose){const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  for(let i=0;i<4;i++){const F=FED[i],s=Math.sin(t*3.1+i*1.7)+.5*Math.sin(t*7.3+i*2.9),dx=s>.75?1:s<-.75?-1:0;if(dx)male1(r,F[0],F[1],F[2],dx,!pose.hinten)}}
});
})();
