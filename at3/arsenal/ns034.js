// NS034 Kalkan (Kleiner Rundschild 4+). Vorbild: osmanischer Kalkan, 16. und 17. Jh.: Weidenruten oder Rohr zu Ringen gelegt, mit bunter Seide umwickelt und zu Mustern verbunden, in der Mitte ein gerippter Stahlbuckel mit Goldauflage, Rand mit geformten Eisenplättchen beschlagen, innen rot gefüttert. Das federnde Geflecht fing Pfeile ab: Zwei stecken noch drin, hinten schauen ihre Spitzen heraus.
(function(){
const PF=[[4,-4,.55,-.835,12.5],[-5,-2,-.8,-.6,11]],
 // Rand aus zehn Bögen
 rund=(x,y)=>Math.hypot(x,y)<=9+.75*Math.abs(Math.cos(Math.atan2(y,x)*5)),
 lage=(p,x,y)=>{const a=x-p[0],b=y-p[1];return[a*p[2]+b*p[3],Math.abs(a*p[3]-b*p[2]),p[4]]},
 pfeil=(x,y)=>PF.some(p=>{const[u,v,l]=lage(p,x,y);return u>=0&&u<=l&&v<=(u>l-5.5?2.3:1.25)});
// Schaft mit Befiederung; s = Spiegelung, ab = erst ab diesem Abstand vom Einstich
function male(z,s,rot,ab){for(let y=-18;y<=4;y++)for(let x=-16;x<=16;x++)PF.forEach((p,i)=>{const[u,v,l]=lage(p,x,y);if(u<ab||u>l||v>(u>l-5.5?2.3:1.25))return;if(ab<3&&u<l-5.5&&v>.75)return;
 z.pix(s*x,y,v<=.6?(u>l-1.4?'#3a2417':'#d9b27c'):u>l-5.5?(Math.round(u)%3?(i?'#f1ecdf':rot):(i?'#a89a80':'#8e2a24')):'#7c5a36')})}
AT3ARSENALBILD.neu('ns034',{
 satz:'Catches arrows in silk. The third one was faster.',
 umriss:(x,y)=>rund(x,y)||pfeil(x,y),
 vorn(z,q){const f=z.farben,C='#efe0b8',c='#cdb888',R='#b8332e',r='#7d1f22',B='#2f7f86',b='#1f5660',T='#1d2c33',W='#f4fbfb',M='#aebcc2',S='#6e7f88',G='#e6b84a',g='#fff0a6',k='#8e6524';
  male(z,1,'#d8473a',6);
  // Ringe aus umwickelten Ruten: außen Eisenplättchen, dann ein roter Seidenring, einer aus Türkis und Creme im Wechsel, dann ein Band in der Farbe des Hauses
  for(let y=-10;y<=10;y++)for(let x=-10;x<=10;x++){const e=Math.hypot(x,y),l=-x-y,a=((Math.atan2(y,x)/(Math.PI*2)*10)%1+1)%1,m=Math.abs(a-.5)*2;if(!rund(x,y))continue;
   z.pix(x,y,e>8?(l>5?W:l<-6?S:M):e>7.1?T:e>5.7?(l<-5?r:l>8?'#d8544a':R):e>4.2?(m>.5?(l<-4?c:C):(l<-4?b:B)):f.stoff)}
  for(let i=0;i<10;i++){const w=(i+.5)/10*Math.PI*2;z.pix(Math.round(8.2*Math.cos(w)),Math.round(8.2*Math.sin(w)),G)}
  // Stahlbuckel mit Goldrand und Rippen, Spitze in der Mitte
  z.kreis(0,0,3.3,k);z.kreis(0,0,2.6,M);for(const[x,y]of[[-1,-2],[-2,-1],[-1,-1],[0,-2]])z.pix(x,y,W);for(const[x,y]of[[1,2],[2,1],[2,0],[1,1],[0,2]])z.pix(x,y,S);z.pix(0,0,g);z.pix(-1,0,G);z.pix(0,-1,G);
  for(const[x,y]of[[0,-3],[-3,0],[3,0],[0,3]])z.pix(x,y,G);
  // die Pfeile stecken davor, am Einstich gerissene Seide
  for(const[x,y]of[[3,-4],[3,-3],[4,-3],[5,-3],[6,-4],[6,-5],[7,-6],[-4,-1],[-5,-1],[-6,-1],[-7,-2],[-4,-2]])z.pix(x,y,T);
  male(z,1,'#d8473a',0)},
 hinten(z,q){const f=z.farben,R='#a22f2c',H='#c24d42',D='#661b1d',M='#93a2a9',S='#5e6e76',W='#eef6f6',G='#e6b84a',k='#7a5a2a',T='#2a1512';
  male(z,-1,'#d8473a',6);
  for(let y=-10;y<=10;y++)for(let x=-10;x<=10;x++){if(!rund(-x,y))continue;const e=Math.hypot(x,y),l=-x-y;z.pix(x,y,e>8?(l>0?S:M):e>7?k:((x*2+y+40)%5===0&&(y+40)%2===0)?G:l>5?D:l<-4?H:R)}
  // vier Eisenringe, zwei Lederriemen, Polster für den Handrücken
  z.rect(-2,-3,5,7,T);z.rect(-2,-3,4,6,'#d2b98a');z.line(-2,-3,1,-3,'#efdcb2');
  for(const x of[-5,3]){z.rect(x,-5,3,11,T);z.rect(x,-5,2,10,f.leder);z.line(x,-4,x,3,'#a97c4e');for(const y of[-6,5]){z.rect(x,y,2,1,W);z.pix(x+1,y,M)}}
  // durchgeschlagene Pfeilspitzen, eine davon blutig
  for(const[x,y,c]of[[-4,-4,W],[-5,-3,M],[-4,-3,S],[-3,-5,T],[-5,-2,'#8e1512'],[4,-1,W],[5,0,M],[4,0,S],[3,-2,T],[5,1,'#8e1512'],[5,2,'#8e1512']])z.pix(x,y,c)}
});
})();
