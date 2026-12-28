// NS080 The Eviction Notice (Scutum T). Erfunden, Vorbild: Marmortüren römischer Grabbauten und Paläste mit Giebel, Kassetten und bronzenen Löwenköpfen mit Ring im Maul (2. bis 3. Jh.). Angenagelt: der Räumungsbescheid mit rotem Siegel. Der goldene Ring schlägt bei jedem Block zweimal an (lebt), im Sieg klopft er weiter.
(()=>{const drin=(x,y)=>{const a=Math.abs(x);if(y<-20||y>17)return false;
 if(y<-13)return a<=(y+20)*1.75+1.2;          // Giebel
 if(y<-11)return a<=12;                       // Gebälk
 return y<15?a<=10:y<16?a<=11:a<=12};         // Türblatt, zwei Stufen
const P='#5a2436',p='#7c3a4b',o='#3a1522',X='#231a1c',G='#f0bf4e',H='#fff2b8',g='#b57d28',m='#6f4a18';
// Ring im Bild x −3…3: hängend, halb gehoben, ganz gehoben (von vorn gesehen verkürzt, dafür näher)
const RING=[['G.....g','H.....g','H.....g','G.....g','.G...g.','..Ggg..'],['H.....g','H.....g','.G...g.','..HGg..'],['HH...Gg','.HHHGg.']];
const mal=(pix,n,dy)=>RING[n].forEach((r,j)=>{for(let i=0;i<7;i++){const c=r[i];if(c!=='.')pix(i-3,j-1+dy,c==='H'?H:c==='G'?G:g)}});
const KOPF=['.gGg.','GHHGg','GmHmg','gGGgg','.gmg.'];
const kopf=pix=>KOPF.forEach((r,j)=>{for(let i=0;i<5;i++){const c=r[i];if(c!=='.')pix(i-2,j-6,c==='H'?H:c==='G'?G:c==='m'?m:g)}});
let start=-9,flash=0;
AT3ARSENALBILD.neu('ns080',{
 satz:'Knock, knock. You have until the end of this fight to leave.',
 umriss:drin,
 vorn(z,q){const rot=z.farben.stoff==='#854b3e',F=rot?['#8d3129','#b8503f','#5a1d1b']:['#25606c','#438f98','#163e49'],W='#e9e6dc',l='#fdfcf4',w='#c9c7be',d='#a09f9b',D='#706f72',a='#b4bcc4';
  // Marmor: links Licht, rechts Schatten, graue Adern
  for(let y=-20;y<=17;y++)for(let x=-12;x<=12;x++)z.pix(x,y,x<-7?l:x<5?W:x<8?w:d);
  for(const [x,y,u,v] of [[-9,-6,-7,2],[7,-8,9,-1],[-8,6,-9,12],[8,5,7,11],[3,-15,6,-14],[-6,-15,-3,-17]])z.line(x,y,u,v,x<0?a:D);
  // Giebel mit Goldleiste, Gebälk mit Zahnschnitt
  for(let y=-19;y<-13;y++){const b=Math.floor((y+20)*1.75+1.2)-1;for(const s of [-1,1]){z.pix(s*b,y,s<0?H:g);z.pix(s*(b-1),y,s<0?G:g)}}
  for(let y=-16;y<=-14;y++)for(let x=-6;x<=6;x++)if(Math.abs(x)<=(y+18)*1.6)z.pix(x,y,x<-2?F[1]:x<3?F[0]:F[2]);
  z.pix(0,-15,H);z.pix(-1,-15,G);z.pix(1,-15,g);z.pix(0,-16,G);z.pix(0,-14,g);
  for(let x=-11;x<=11;x++){z.pix(x,-13,x<0?l:W);z.pix(x,-12,x&1?D:w)}
  // Pfeiler links und rechts, gekehlt
  for(let y=-11;y<15;y++){z.pix(-7,y,d);z.pix(-6,y,X);z.pix(6,y,X);z.pix(7,y,W);z.pix(9,y,D)}
  for(const s of [-1,1])for(const y of [-10,13]){z.rect(s*8-1,y,3,1,s<0?G:g)}
  // Türblatt mit zwei farbigen Kassetten oben
  z.rect(-5,-11,11,1,X);
  for(const o0 of [-5,1])for(let y=-10;y<=-8;y++)for(let x=0;x<5;x++)z.pix(o0+x,y,y===-10?F[2]:x===0?F[2]:x<3?F[1]:F[0]);
  z.line(-5,-7,5,-7,d);
  // Porphyrscheibe, darauf Löwenkopf und Ring
  z.kreis(0,-1,5,X);z.kreis(0,-1,4,P);z.line(-3,-3,-3,0,p);z.pix(-2,-4,p);z.pix(3,1,o);z.pix(2,2,o);
  mal((x,y)=>z.pix(x+1,y+1,o),0,0);mal(z.pix,0,0);kopf(z.pix);
  // Räumungsbescheid: Papyrus, schief angenagelt, Schrift und rotes Siegel
  z.rect(-3,7,8,8,D);for(let y=6;y<=13;y++)for(let x=-4;x<=3;x++)z.pix(x+(y>10?1:0),y,y===13&&x===-4?W:x<-2?'#f3dfa6':x<3?'#e2c684':'#c09f5e');
  z.line(-2,8,2,8,'#5d4426');z.line(-2,10,1,10,'#5d4426');z.line(-1,12,0,12,'#5d4426');z.pix(-4,6,X);z.pix(3,6,X);
  z.rect(2,11,2,2,'#c02a22');z.pix(2,11,'#ee6a50');z.pix(3,13,'#7a1512');
  // Stufen
  z.line(-10,15,10,15,l);z.line(-11,16,11,16,w);z.line(5,16,11,16,d)},
 hinten(z,q){const f=z.farben,W='#cfccc2',l='#eceade',w='#aeaca6',d='#86858a',D='#626167',b='#8d6238',B='#ad8050',k='#5d3f22';
  for(let y=-20;y<=17;y++)for(let x=-12;x<=12;x++)z.pix(x,y,x<-7?d:x<-3?w:x<8?W:l);
  // grob gespitzter Stein
  for(let y=-18;y<=16;y+=2)for(let x=-11;x<=11;x+=3)z.pix(x+(y&2?1:0),y,x<0?D:w);
  z.line(-11,-12,11,-12,D);z.line(-10,15,10,15,D);
  // Holzkreuz mit Goldklammern hält die Platte
  for(const x of [-6,5]){z.rect(x-1,-11,4,26,X);z.rect(x,-11,2,25,b);z.line(x,-11,x,13,B)}
  for(const y of [-9,10]){z.rect(-9,y-1,19,5,X);z.rect(-9,y,19,3,b);z.line(-9,y,9,y,B);z.line(-9,y+2,9,y+2,k);for(const x of [-8,-5,5,8]){z.pix(x,y+1,H);z.pix(x+1,y+1,g)}}
  // Polster, zwei Riemen, Griff
  z.rect(-5,-5,11,12,X);z.rect(-4,-4,9,10,P);z.line(-4,-4,4,-4,p);z.line(-4,5,4,5,o);
  for(const y of [-3,3]){z.rect(-8,y-1,17,4,X);z.rect(-8,y,17,2,f.leder);z.line(-8,y,-4,y,B);z.pix(-7,y,H);z.pix(7,y,G)}},
 // Klopfer: heben, schlagen, nachfedern, schlagen. In Ruhe wird nichts gemalt.
 lebt(ctx,t,pose){if(pose.hinten)return;const M=globalThis.MG,A=M&&M.s&&M.s.battle&&M.s.battle.actors;if(!A)return;
  let v=0,sieg=false;for(const a of A)if(a.blockFlash>0||a.state==='celebrate'){const s=M.usableShield(a);if(s&&s.modell==='ns080'){v=Math.max(v,a.blockFlash||0);sieg=sieg||a.state==='celebrate'}}
  if(v>flash+.05)start=t-Math.max(0,.3-v);flash=v; // jeder neue Block beginnt von vorn
  let u=t-start;if(!(u>=0&&u<.46)){if(!sieg)return;u=t%1.3}if(u>=.46)return;
  const n=u<.05?1:u<.13?2:u<.21?0:u<.27?1:u<.33?2:u<.37?1:0,zu=n===0&&(u<.21||u>=.37),pix=(x,y,c)=>{ctx.fillStyle=c;ctx.fillRect(x-.5,y-.5,1,1)};
  // Scheibe neu, damit der hängende Ring verschwindet
  for(let y=-1;y<=5;y++)for(let x=-4;x<=4;x++)if(Math.hypot(x,y+1)<=4.3||y===4&&Math.abs(x)<=2)pix(x,y,Math.hypot(x,y+1)>4.3?X:x===-3&&y<1?p:x+y>3?o:P);
  if(n)mal((x,y)=>pix(x+1,y+3,o),n,0);mal(pix,n,n===2?-1:0);kopf(pix);
  if(zu){for(const [x,y] of [[0,6],[-2,6],[2,6],[-5,5],[5,5],[-6,3],[6,3],[-4,7],[4,7]])pix(x,y,x&1?G:H)}}
})})();
