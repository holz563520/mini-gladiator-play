// NS008 Sword Catcher (Buckler 2+). Vorbild: italienischer Faustschild des 16. Jh. (Targhetta da Pugno, Metropolitan Museum 24897): erhabene Eisenringe auf der Fläche, in denen sich die gegnerische Klinge fängt und bricht, in der Mitte ein Haken für den Gürtel. Hier steht der äußere Ring frei auf drei Stegen und ist zum Gegner hin offen, mit aufgebogenen Enden.
(function(){
const P=Math.PI,GAP=-.75,HALB=.52;// Öffnung rechts oben
const wd=(a,b)=>{let d=a-b;while(d>P)d-=2*P;while(d<-P)d+=2*P;return d};
const teller=(x,y)=>x*x+y*y<=30;
const ring=(x,y)=>{const r=Math.hypot(x,y),d=Math.abs(wd(Math.atan2(y,x),GAP));return d>HALB&&r>7.1&&r<=(d<HALB+.26?11.6:9.75)};
const STEG=[P,1.75,-1.95],steg=(x,y)=>STEG.some(a=>{const l=x*Math.cos(a)+y*Math.sin(a);return l>4&&l<9&&Math.abs(y*Math.cos(a)-x*Math.sin(a))<=1.5});
const M='#8b999f',L='#b9c7cb',H='#f4faf9',D='#4d5a61',X='#20272b',G='#c8963e',g='#8a5f25';
AT3ARSENALBILD.neu('ns008',{
 satz:'It collects tips. Mostly from swords.',
 umriss:(x,y)=>teller(x,y)||ring(x,y)||steg(x,y),
 vorn(z,q){
  for(let y=-13;y<=13;y++)for(let x=-13;x<=14;x++){const r=Math.hypot(x,y),l=(-x-y)/(r||1);
   if(ring(x,y))z.pix(x,y,l>1.1?H:l>.1?L:l>-1.2?M:D);
   else if(steg(x,y)&&!teller(x,y))z.pix(x,y,D);
   // Teller: innerer Ring erhaben, dazwischen ein dunkles Tal
   if(teller(x,y))z.pix(x,y,r>3.4?(l>1?H:l>-.3?L:M):r>2.3?X:M);}
  // Scharten, wo Klingen hängen geblieben sind
  for(const[x,y]of[[-3,-8],[-8,2],[2,8],[8,3]])z.pix(x,y,X);
  // Messingnieten, wo die Stege sitzen
  for(const a of STEG){const x=Math.round(Math.cos(a)*8.2),y=Math.round(Math.sin(a)*8.2);z.pix(x,y,G);z.pix(x+1,y+1,X)}
  // Mitte mit Gürtelhaken
  z.rect(-1,-1,3,3,M);z.pix(-1,-1,H);z.pix(0,-1,L);z.pix(1,1,D);z.pix(0,0,G);z.pix(1,0,G);z.pix(1,-1,'#ffe2a0');z.pix(0,1,g)},
 hinten(z,q){const f=z.farben;
  for(let y=-13;y<=13;y++)for(let x=-14;x<=13;x++){const r=Math.hypot(x,y),l=(-x-y)/(r||1);
   if(steg(-x,y))z.pix(x,y,M);
   if(ring(-x,y))z.pix(x,y,l>.6?L:l>-.6?M:D);
   if(teller(x,y))z.pix(x,y,r>4.3?(l>.3?M:D):l>.2?'#6d4a30':'#553722')}
  // Holzgriff, mit Leder umwickelt, über den Teller hinaus an zwei Laschen
  z.rect(-5,-2,11,4,X);z.rect(-4,-1,9,2,'#93663d');z.line(-4,-1,4,-1,'#bd8b54');for(const x of[-2,0,2])z.line(x,-1,x,0,f.leder);for(const x of[-4,4]){z.pix(x,-1,L);z.pix(x,0,D)}}
});
})();
