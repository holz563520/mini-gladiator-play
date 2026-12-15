'use strict';
// WAS DIE DATEI TUT: GROM IRONEYE, der feste Schmied im Ludus von AT3 (Thomas 15.12.2026), gezeichnet mit den 1.0-Figuren: Aussehen, Gesichtszüge und alle Besonderheiten (Eisenauge, Krallennarben, Klammern, halber Bart mit Zopf, Goldzähne, Ohrstumpf, Stiernacken).
// Einzige Stelle, an der Grom festgelegt ist. Das Merkmal ist appearance.mark==='grom' und wandert mit dem Aussehen in jede Szene; zufällige Gladiatoren bekommen es nie.
// Großaufnahme: face-shots.js ruft earClip/beardClip/mouth/head/neck auf (Vorlage prototypes/grom/grom-gesicht.cjs, pixelgleich). Kleine Figur: arena.js ruft face/back auf.
// Die Verletzung sitzt immer auf SEINER linken Seite: von vorn im Bild rechts, von hinten im Bild links, auch in gespiegelter Zeichnung. Reine Darstellung, keine Werte, kein Zufall.
(()=>{
const M=window.MG;if(!M||M.grom)return;
const LOOK=Object.freeze({skin:'#a9714f',shade:'#6b402f',hair:'#2a2422',style:7,beard:2,cloth:'#43595a',voice:.85,faceSeed:'grom-3',mark:'grom'});
const G=M.grom={NAME:'Grom Ironeye',height:193,weight:128,look:()=>({...LOOK}),is:g=>g?.appearance?.mark==='grom',
 nose:Object.freeze({type:'zickzack',dir:-1,k:.9,bend:-.9}),teeth:Object.freeze({missing:[],gold:[0,1,2,3,4,5,6,7]}),
 // Schwenk in festen Stufen: so lassen sich die festen Teile vorzeichnen und sitzen trotzdem genau auf dem Gesicht
 yaw:v=>Math.round((+v||0)*20)/20};
// ---------- feste Gesichtszüge ----------
{const old=M.faceTraits;if(old){const T=Object.freeze({...old.neutral,iris:'#9fc3cc',brow:2,browLow:true,mouth:'firm',chin:2,cheek:true,ears:1}),ft=g=>g?.appearance?.mark==='grom'?T:old(g);Object.assign(ft,old);ft.neutral=old.neutral;M.faceTraits=ft;}}
// ---------- Großaufnahme ----------
const grid=(S)=>{const {cx,cy,sx,sy,yaw}=S,fx=yaw*5;return {X:(x,f)=>cx+x*sx+(f?fx:0),Y:y=>cy+y*sy};};
// Vom linken Ohr bleibt nur der Stumpf: Ohr und Kopfrand dort nicht zeichnen (q.save macht der Aufrufer)
G.earClip=(q,S)=>{const {X,Y}=grid(S),ex=Math.round(X(26,false)),h=Math.round(8*S.sy);q.beginPath();q.rect(-200,-200,600,600);q.rect(ex+1,Math.round(Y(23)),14,h);q.rect(ex+2,Math.round(Y(35)),14,h);q.clip('evenodd');};
// Bart nur auf seiner rechten Seite
G.beardClip=(q,S)=>{const {X}=grid(S);q.beginPath();q.rect(-200,-200,200+Math.round(X(3,true)),600);q.clip();};
const closed=m=>['line','firm','slack','smirk','wobble'].includes(m);
function fixed(q,S,open){const {X,Y}=grid(S),{sx,sy}=S;
 const R=(x,y,w,h,c,f=true)=>{q.fillStyle=c;q.fillRect(Math.round(X(x,f)),Math.round(Y(y)),Math.max(1,Math.round(w*sx)),Math.max(1,Math.round(h*sy)));};
 const px=(x,y,c)=>{q.fillStyle=c;q.fillRect(x,y,1,1);};
 // Bartkante am Kinn; bei offenem Mund nur der Schnurrbartrand
 if(!open)for(const [x,y,l] of [[3,56,7],[4,57,5],[5,58,3],[3,47,2],[4,47,1]])R(x,y,1,l,'#15110f');
 // Ohrstumpf
 R(26,30,3,1,'#3b2523',false);R(26,35,3,1,'#3b2523',false);R(27,31,2,4,'#8d4a3c',false);
 // drei Krallennarben: dunkler Riss, links helle Wulst, rechts Schatten
 const sc=[[[3,2],[5,7],[7,13],[9,19],[9,23]],[[10,-1],[12,5],[14,12],[15,21]],[[18,5],[19,10],[20,15],[20,21]],[[9,35],[9,39],[7,44]],[[15,35],[16,41],[15,47],[12,54],[10,59]],[[20,34],[20,39],[19,44],[17,49]]];
 sc.forEach((P,n)=>{for(let i=1;i<P.length;i++){const [a,b]=P[i-1],[d,e]=P[i],N=(e-b)*2;for(let k=0;k<N;k++){const u=k/N,x=a+(d-a)*u,y=b+(e-b)*u,f=y>19,mid=n===1||n===4,xx=Math.round(X(x,f)),yy=Math.round(Y(y)),z=(yy*7+n*3)%5;
  if(mid){px(xx-2,yy,z<3?'#d39a7c':'#a8674f');px(xx-1,yy,'#6d2722');px(xx,yy,'#2e0d0e');px(xx+1,yy,z===2?'#2e0d0e':'#6d2722');px(xx+2,yy,z<2?'#b5765c':'#8a4f3c');}
  else{px(xx-1,yy,z<4?'#cf9678':'#a8674f');px(xx,yy,'#4a1a19');px(xx+1,yy,z===1?'#4a1a19':'#7f3a30');px(xx+2,yy,'#8a4f3c');}}}});
 // Eisenauge: gehämmerte Kugel mit Kerbe und Nieten, blinzelt nie, glüht nie
 const mx=Math.round(X(14.5,true)),my=Math.round(Y(28.5)),r=7;
 for(let y=-r-3;y<=r+3;y++)for(let x=-r-3;x<=r+3;x++){const d=Math.hypot(x,y);if(d<=r+2.4&&y>-r)px(mx+x,my+y,d>r+1.4?'#6d372c':'#2a1210');}
 for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=Math.hypot(x,y);if(d>r+.2)continue;const l=(-x-y)/r,ring=d>r-1.1,f=((Math.floor((x+20)/3)*5+Math.floor((y+21)/3)*3)%4-1.5)*.17,v=l+f;
  px(mx+x,my+y,ring?(l>.6?'#6f7a7f':l>-.3?'#343c41':'#15191c'):v>1?'#a3adae':v>.6?'#7f8a8f':v>.15?'#5f6a70':v>-.35?'#475157':v>-.85?'#333b40':'#20262a');}
 px(mx-3,my-4,'#f1f4ee');px(mx-2,my-4,'#cfd7d4');px(mx-4,my-3,'#cfd7d4');
 for(const [a,b] of [[-2,-5],[-1,-4],[-1,-3],[0,-2],[0,-1],[1,0],[1,1],[1,2],[2,3],[2,4]]){px(mx+a+1,my+b,'#14181b');px(mx+a+2,my+b,'#8d989b');}
 for(const [a,b] of [[-7,1],[7,1],[0,7],[-5,5],[5,5]]){px(mx+a,my+b,'#c3ccca');px(mx+a+1,my+b+1,'#0f1214');}
 // drei Eisenklammern über der großen Narbe
 for(const [x,y,k] of [[15,41,0],[14,47.5,1],[11,54,2]]){const xx=Math.round(X(x,true)),yy=Math.round(Y(y));for(let i=-4;i<=4;i++){const o=Math.round(i*k*.22);px(xx+i,yy+o+1,'#1a0d0c');px(xx+i,yy+o,Math.abs(i)===4?'#d5dcd8':'#8b969a');}px(xx-4,yy+1-Math.round(k*.88),'#4d565b');px(xx+4,yy+1+Math.round(k*.88),'#4d565b');}
 // zornige Falten und Braue über dem gesunden Auge
 R(-22,32,11,1,'#6b402f');R(-20,34,8,1,'#8a563d');for(const [x,y,l] of [[-3,15,7],[2,15,7]])R(x,y,1,l,'#5c3427');
 for(let i=0;i<17;i++){const y=20.6+Math.max(0,i-3)*.36;R(-23+i,y,1,4,'#15110f');if(i%4===1)R(-23+i,y,1,1,'#4a4039');}
 // hochgezogene Oberlippe auf der Narbenseite
 if(!open){R(1,49.4,9,4,'#1f0c0d');for(const [tx,ty] of [[1,50],[4,50],[7,49.6]]){R(tx,ty,2,2,'#d9a021');R(tx,ty,1,1,'#fff0a0');R(tx+1,ty+1,1,1,'#a36d12');}R(2,53,7,1,'#8d4a41');R(9,48,2,2,'#4a1a19');}
 // Zopf mit Eisenringen
 {const bx=-5,H='#15110f',M1='#35302c',L='#6e655d';R(bx-4,63,8,3,'#1b1f22',false);R(bx-3,63,6,2,'#7d888d',false);R(bx-3,63,3,1,'#d5dcd8',false);
  const X0=Math.round(X(bx,false)),Y0=Math.round(Y(66)),n=Math.round(Y(82))-Y0;for(let j=0;j<n;j++){const w=4+[0,1,1,0][j%4];for(let x=-w;x<=w;x++){const k=((j+(x<0?x:-x))%4+4)%4,e=Math.abs(x)===w;px(X0+x,Y0+j,e||k===0?H:x===0?H:k===1?(x<0?L:'#4d4640'):M1);}}
  R(bx-3,82,6,3,'#1b1f22',false);R(bx-2,82,4,2,'#7d888d',false);R(bx-2,85,4,4,H,false);R(bx-1,86,1,3,L,false);}
 // Braue über dem Eisenauge, von den Krallen unterbrochen
 for(let i=0;i<17;i++){if([4,5,11,12].includes(i))continue;const y=25-i*.42;R(5+i,y-3,1,3,'#15110f');if(i%3===0)R(5+i,y-3,1,1,'#4a4039');}}
// Feste Teile einmal je Schwenkstufe vorzeichnen (rund 1.500 Punkte), danach ein Kopiervorgang je Bild
const layers=new Map();
function layer(S,open){const key=S.yaw+'|'+(open?1:0)+'|'+S.sx.toFixed(3)+'|'+S.sy.toFixed(3);let c=layers.get(key);if(c!==undefined)return c;c=null;try{c=document.createElement('canvas');c.width=160;c.height=150;const x=c.getContext('2d');if(!x||typeof x.fillRect!=='function')c=null;else{x.imageSmoothingEnabled=false;x.translate(0,30);fixed(x,S,open);}}catch{c=null;}if(layers.size>90)layers.clear();layers.set(key,c);return c;}
// S = {cx,cy,sx,sy,yaw}; mouth = Mundform der Mimik, tk = Sprechöffnung 0–1
G.head=(q,S,mouth,tk)=>{const talk=tk>.06,open=talk||!closed(mouth);
 if(talk){/* Sprechen: Goldzähne oben, auf der Narbenseite bleibt die Lippe hochgezogen */const {X,Y}=grid(S),R=(x,y,w,h,c)=>{q.fillStyle=c;q.fillRect(Math.round(X(x,true)),Math.round(Y(y)),Math.max(1,Math.round(w*S.sx)),Math.max(1,Math.round(h*S.sy)));},wide=Math.round(6+tk*3);
  R(1,48.6,9,3,'#1f0c0d');const n=Math.floor((wide+6)/3);for(let i=0;i<n;i++){const x=-wide+3+i*3,up=x>=1?-.6:0;R(x,50+up,2,2,'#d9a021');R(x,50+up,1,1,'#fff0a0');R(x+1,51+up,1,1,'#a36d12');}}
 /* Bartkante am Kinn unter dem offenen Mund, damit der Bart nicht abgeschnitten wirkt */if(open&&mouth!=='roar'){const {X,Y}=grid(S),y0=talk?Math.max(59,51+Math.max(2,Math.round(1+tk*8))):mouth==='grin'||mouth==='teeth'?59:62;q.fillStyle='#15110f';for(const [x,y,e] of [[3,y0,63],[4,y0,62],[5,y0+1,61]])if(e>y)q.fillRect(Math.round(X(x,true)),Math.round(Y(y)),1,Math.round((e-y)*S.sy));}
 const c=layer(S,open);if(c&&typeof q.drawImage==='function')q.drawImage(c,0,-30);else fixed(q,S,open);};
// Stiernacken hinter dem Kopf (Rumpfkoordinaten)
G.neck=(T,yaw)=>{const c0=80+Math.round(yaw*3);for(let y=58;y<104;y++){const u=(y-58)/34,hw=Math.min(80,19+u*u*46),e=Math.round(hw);let x0=-e,cp=null;for(let x=-e;x<=hw;x++){const c=x<hw?(x/hw<-.55?'#be8661':x/hw>.42?'#6b402f':x/hw>.1?'#8f5c42':'#a9714f'):null;if(c!==cp){if(cp!==null)T.r(c0+x0,y,x-x0,1,cp);x0=x;cp=c;}}if(cp!==null)T.r(c0+x0,y,Math.ceil(hw)-x0,1,cp);}
 for(const [sd,c] of [[-1,'#6b402f'],[1,'#4e2c22']])for(let i=0;i<16;i++)T.r(c0+sd*(15-i*.7),74+i,2,1,c);T.r(c0-34,90,26,1,'#d09a73');T.r(c0+8,90,26,1,'#4e2c22');};
// ---------- Kleine Figur ----------
// +1: seine linke Seite liegt in Figurenkoordinaten bei +x. Vorzeichen der Zeichenfläche statt Blickrichtung, damit auch fremde Spiegelungen stimmen.
function side(ctx,a,back){let d=0;try{const m=ctx?.getTransform?.();if(m)d=m.a*m.d-m.b*m.c;}catch{}if(!d)d=Math.cos(a?.a||0)>=0?1:-1;if(G.spiegel)d=-d;/* Bogen, der später gespiegelt wird (AT3 schmiede.js) */return (d>0?1:-1)*(back?-1:1);}
const INK='#15110f',IRON=['#20262a','#5f6a70','#8d989b','#e4eae6'];
G.face=(rect,h,a,ctx,mood)=>{const s=side(ctx,a,false),x=h.x,y=h.y,r=(dx,dy,w,hh,c)=>rect(s>0?x+dx:x+1-dx-w,y+dy,w,hh,c),sk=LOOK.skin,sh=LOOK.shade,cut='#5e1f1c',lip='#c98a6c';
 const loud=['shout','angry','laugh','pain','fear'].includes(mood);
 // Ohr weg, nur Stumpf
 if(s>0){rect(x+6,y+2,2,5,sk);rect(x+8,y+2,1,5,'#33372b');rect(x+7,y+4,1,2,'#8d4a3c');}else{rect(x-6,y+4,3,4,sk);rect(x-7,y+4,1,2,'#8d4a3c');}
 // halber Bart auf seiner rechten Seite
 r(-7,2,2,8,LOOK.hair);r(-6,8,3,3,LOOK.hair);r(-5,10,7,3,LOOK.hair);r(-4,11,3,1,'#4a4039');if(!loud)r(-4,6,5,1,LOOK.hair);else if(mood==='shout'||mood==='laugh'){r(-4,5,7,1,LOOK.hair);r(-3,6,8,5,'#32100f');r(-2,6,6,2,'#e6b42a');r(-2,6,1,1,'#fff2a0');r(1,6,1,1,'#fff2a0');r(-1,9,4,1,'#ac635a');}else r(-5,6,3,1,LOOK.hair);
 // Krallennarben, die mittlere breit, mit Klammern
 r(1,-6,1,6,cut);r(3,-7,2,7,cut);r(2,-7,1,5,lip);r(6,-5,1,5,cut);r(4,6,2,5,cut);r(6,6,1,3,cut);r(3,9,1,2,lip);
 r(3,7,4,1,'#b9c3c2');r(2,10,4,1,'#b9c3c2');
 // Braue, Eisenauge
 r(-5,0,5,2,INK);r(-1,1,1,1,INK);
 r(1,1,7,5,'#2a1210');r(2,0,5,7,'#2a1210');r(2,1,5,5,IRON[0]);r(2,1,4,4,IRON[1]);r(3,1,2,3,IRON[2]);
 rect(s>0?x+3:x-4,y+1,1,1,IRON[3]);r(5,3,1,2,IRON[0]);
 // Goldzähne unter der hochgezogenen Lippe (offene Münder färbt drawFace)
 if(!loud){r(0,8,4,1,'#1f0c0d');r(1,8,1,1,'#f0c23a');r(3,8,1,1,'#f0c23a');}
 // Zopf mit Eisenringen, hängt vor Hals und Schürze
 {const b=s>0?-3:-1;/* nach links gedreht etwas zur Mitte, sonst verdeckt ihn der vordere Arm */r(b,13,4,1,'#9aa5a8');r(b,14,4,8,LOOK.hair);for(let i=0;i<3;i++)r(b+(i%2)*2,15+i*2,2,1,'#6e655d');r(b,21,4,1,'#9aa5a8');r(b+1,22,2,2,INK);}};
G.back=(rect,h,a,ctx)=>{const s=side(ctx,a,true),x=h.x,y=h.y,r=(dx,dy,w,hh,c)=>rect(s>0?x+dx:x+1-dx-w,y+dy,w,hh,c);
 // heiles Ohr rechts, links Stumpf und Narbenenden über dem Schädel, Nackenfalten, Bartkante nur rechts
 r(-9,0,3,5,LOOK.shade);r(-8,1,1,3,'#8d4a3c');r(7,2,1,2,'#8d4a3c');r(3,-7,2,4,'#5e1f1c');r(6,-6,1,4,'#5e1f1c');r(-7,5,2,4,LOOK.hair);rect(x-4,y+5,9,1,'#4e2c22');rect(x-3,y+7,7,1,'#4e2c22');};
})();
