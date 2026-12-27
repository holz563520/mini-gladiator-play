// NW016 Scissor Katar (Dolch 5+). Vorbild: Scherenkatar (jamdhar sehlicaneh, „mit drei Klingen“), Nordindien, 18. und 19. Jh.: Drückt die Faust die Querstege zusammen, klappt die Klinge auf und gibt eine dritte frei. Hier geschwärzter Stahl mit Goldauflage, Stege mit rotem Samt. Die Außenklingen öffnen sich, sobald die Waffe waagrecht auf den Gegner zeigt, und im Jubel schnappen sie auf und zu.
// Regel 9: Das Heft ist breiter als der Richtwert, weil die Faust zwischen den Schienen steckt; Schienen und Stege bleiben dünn.
(function(){
const R='#14161c',H='#f7fbfc',L='#c5d0d7',M='#8d9ba7',D='#55636f',U='#fff0b0',G='#e2b146',B='#90621f';
// Außenklingen in sechs Öffnungen vorgezeichnet (ein Bild je Stufe, das hält die Zeichenzeit klein), Drehpunkt (10, ±3)
// Erst beim ersten Zeichnen, denn tools/arsenal-index.cjs liest die Datei ohne Browser.
let STUFEN=null;const vorzeichnen=()=>[3,10,17,24,31,37].map(g=>{const w=g*Math.PI/180,c=Math.cos(w),d=Math.sin(w),F=new Map;
 for(const s of[-1,1]){for(let y=-2;y<17;y++)for(let x=7;x<30;x++){const u=(x-10)*c+(y-2)*d,v=-(x-10)*d+(y-2)*c,b=u<3?3.2:3.2*(16.5-u)/13.5;if(u<-1.5||u>16.5||v<-.6||v>b)continue;
   F.set(x+','+s*y,u>14?H:v>b-1.05?(s<0?H:L):v<.45?(s<0?D:M):u<6&&u>1&&v>1?(Math.round(u)%2?G:B):s<0?L:M)}}
 const O=new Set;for(const k of F.keys()){const[x,y]=k.split(',').map(Number);for(const[a,e]of[[1,0],[-1,0],[0,1],[0,-1]])if(!F.has((x+a)+','+(y+e)))O.add((x+a)+','+(y+e))}
 const k=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(28,42):Object.assign(document.createElement('canvas'),{width:28,height:42}),m=k.getContext('2d'),t=(o,f)=>{const[x,y]=o.split(',').map(Number);m.fillStyle=f;m.fillRect(x-4,y+21,1,1)};
 for(const o of O)t(o,R);for(const[o,f]of F)t(o,f);t('10,-3',U);t('10,3',U);return k});
AT3ARSENALBILD.neu('nw016',{
 satz:'One goes in. Three have a look around.',
 spitze:28,
 flaechen:[[14,-3,14,7]],
 male(z,q){const S=new Map,p=(x,y,c)=>S.set((x+60)*200+y+60,[x,y,c]),K='#2b323d',k='#465160';
  const rand=()=>{for(const [x,y] of S.values())for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<28&&!S.has((x+a+60)*200+y+e+60))z.pix(x+a,y+e,R);for(const [x,y,c] of S.values())z.pix(x,y,c);S.clear()};
  // Mittelklinge: schmal, rautenförmig, Goldader am Grat
  for(let x=9;x<28;x++){const h=x<19?2:x<25?1:0;for(let y=-h;y<=h;y++)p(x,y,h===0||y===-h?H:y===h?D:y===0?(x<20?(x%3?G:U):L):y<0?L:M)}rand();
  // Schienen: schwarzer Stahl, Goldranke, hinten in Knospen auslaufend
  for(const s of[-1,1]){for(let x=-13;x<10;x++){p(x,s*6,(x+20)%4===0?U:(x+20)%4===2?B:s<0?k:K);p(x,s*7,s<0?((x+20)%4===2?G:'#7c8a9a'):K)}for(const [x,y,c] of[[-14,6,G],[-14,7,U],[-15,7,G],[-15,8,B],[-14,8,G],[-13,8,B]])p(x,s*y,c)}rand();
  // Querstege: roter Samt zwischen Goldringen, dazwischen die Druckfeder
  for(const x of[-4,1]){for(let y=-5;y<6;y++)for(let i=0;i<2;i++)p(x+i,y,Math.abs(y)>3?(i?B:G):Math.abs(y)===3?U:i?'#8a2230':'#cf4852')}
  for(const y of[-2,0,2]){p(-2,y,'#aeb9c1');p(-1,y,'#aeb9c1');p(0,y,'#aeb9c1')}rand();
  // Bügel mit den Drehzapfen und einem Rubin
  for(let y=-7;y<8;y++)for(let x=8;x<11;x++)if(x<10||Math.abs(y)<5)p(x,y,x===8?(y<0?'#7c8a9a':k):Math.abs(y)>4?B:y<0?G:B);for(const s of[-1,1]){p(9,s*3,U);p(10,s*3,G)}p(9,0,'#ff8a78');p(10,0,'#b3202c');p(9,1,'#b3202c');p(9,-1,U);rand()},
 lebt(c,t,p){const s=Math.abs(Math.sin(p.angle||0)),o=p.sieg?(Math.sin(t*7)>0?1:0):Math.max(0,Math.min(1,(.42-s)/.2));STUFEN=STUFEN||vorzeichnen();c.imageSmoothingEnabled=false;c.drawImage(STUFEN[Math.round(o*5)],4,-21)}
});
})();
