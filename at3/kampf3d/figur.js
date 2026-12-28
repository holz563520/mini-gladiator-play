// WAS DIE DATEI TUT: baut die Kämpfer der 3D-Probe aus kleinen Würfeln (3 cm) nach den Farben und Formen der Originalfiguren (alte Würfelfigur); figurBauen wählt zwischen ihr und der Originalfigur aus original.js.
// Eine Figur = ein Netz mit 17 Knochen = ein einziger Zeichenbefehl, egal wie viele Würfel.
'use strict';
const U=.03,KN={rumpf:0,becken:1,rockL:2,rockR:3,kopf:4,oaL:5,uaL:6,oaR:7,uaR:8,osL:9,usL:10,osR:11,usR:12,fuL:13,fuR:14,waffe:15,schild:16};
const FARBE={eisen:['#b6dbd9','#8fc0c4','#6b9dab','#4d7889'],leder:['#6b3a2a','#55291f','#41201a','#2e1713'],guert:['#7d6035','#66502d'],gold:['#e6c25e','#b98f38'],creme:['#d9c992','#bfae78'],blau:['#3b6c96','#2d5579'],holz:['#8b5e34','#6f4727','#55351d'],sohle:['#4b2d1d'],band:['#7a5a34']};
const HAUT=[['#f0c9a4','#dcab84','#c08e69'],['#c98e60','#b0764b','#925d39'],['#a8714a','#8f5a37','#744628'],['#7c4e33','#673e28','#52301f']];
const HAAR=['#d9b95c','#3a251a','#241a16','#8b4a24','#9c9488'];
const TEAM=[['#2f8f86','#24716b','#1a5450'],['#b5493d','#93382f','#6e2823']];
function zufall(s){return()=>{s=(s*16807)%2147483647;return(s&0xffff)/65536}}
function Bau(){this.v=new Map();this.b=0}
Bau.prototype={k(b){this.b=b;return this},
 w(x,y,z,c){this.v.set(this.b+'|'+x+'|'+y+'|'+z,c)},weg(x,y,z){this.v.delete(this.b+'|'+x+'|'+y+'|'+z)},
 q(x0,x1,y0,y1,z0,z1,c,rund){const f=typeof c==='function'?c:Array.isArray(c)?(x,y,z)=>c[((x*7+y*13+z*5)%11+11)%11<2&&c.length>1?1:0]:()=>c;for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++){if(rund){const ex=(x===x0||x===x1),ez=(z===z0||z===z1),ey=(y===y0||y===y1);if(ex&&ez||rund>1&&(ex&&ey||ez&&ey))continue}this.w(x,y,z,f(x,y,z))}},
 netz(T){const P=[],N=[],C=[],B=[],I=[],g=new T.Color(),V=this.v,R=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  const E=[[[1,0,0],[1,1,0],[1,1,1],[1,0,1]],[[0,0,1],[0,1,1],[0,1,0],[0,0,0]],[[0,1,1],[1,1,1],[1,1,0],[0,1,0]],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],[[1,0,0],[0,0,0],[0,1,0],[1,1,0]]];
  for(const[s,c]of V){const[b,x,y,z]=s.split('|').map(Number);g.set(c);for(let r=0;r<6;r++){const d=R[r];if(V.has(b+'|'+(x+d[0])+'|'+(y+d[1])+'|'+(z+d[2])))continue;const n=P.length/3;for(const e of E[r]){P.push((x+e[0]-.5)*U,(y+e[1]-.5)*U,(z+e[2]-.5)*U);N.push(...d);C.push(g.r,g.g,g.b);B.push(b,0,0,0)}I.push(n,n+1,n+2,n,n+2,n+3)}}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));G.setAttribute('color',new T.Float32BufferAttribute(C,3));G.setAttribute('skinIndex',new T.Uint16BufferAttribute(B,4));
  const W=new Float32Array(B.length);for(let i=0;i<W.length;i+=4)W[i]=1;G.setAttribute('skinWeight',new T.BufferAttribute(W,4));G.setIndex(I);return G}};
// Schalter der Probeseite: Originalfigur (original.js, aus der Kampffigur des Spiels abgegriffen) oder die alte Würfelfigur darunter. Geht das Abgreifen nicht, bleibt die Würfelfigur.
function figurBauen(T,d,nr,saat){const K=typeof KAMPF3D!=='undefined'&&KAMPF3D;if(K&&K.art==='original'&&K.orig&&typeof MG!=='undefined'){try{return K.orig.figur(T,MG,d,nr,saat)}catch(e){if(!K.fehler){K.fehler=e;console.error(e)}}}return wuerfelBauen(T,d,nr,saat)}
// x = links vom Mann, y = oben, z = vorn
function wuerfelBauen(T,d,nr,saat){const r=zufall(saat*97+nr*131+7);for(let i=0;i<5;i++)r();const B=new Bau(),H=HAUT[[0,2,1,0,3,1,2,0,1,2][(nr*3+saat*7+d.team*5)%10]],haar=HAAR[(nr*7+saat*3+Math.floor(r()*2))%5],TM=TEAM[d.team],F=FARBE,bart=r(),ru=d.ruest;
 const eisen=(x,y,z)=>F.eisen[(y&1)?1:0],haut=(x,y,z)=>H[z<-1?1:0];
 // Kopf
 B.k(KN.kopf);B.q(-2,2,-8,-5,-2,2,H[1]);B.q(-4,4,-5,4,-4,4,haut,1);
 for(const s of[-1,1]){B.w(s*2,0,4,'#f4ead6');B.w(s*3,0,4,'#f4ead6');B.w(s*2,0,5,'#241712');B.w(s*2,1,5,haar);B.w(s*3,1,5,haar);B.w(s*5,-1,0,H[1]);B.w(s*5,0,0,H[1])}
 B.w(0,0,5,H[0]);B.w(0,-1,5,H[1]);B.w(0,-1,6,H[0]);
 if(bart<.7){B.q(-4,4,-6,-3,0,5,haar,1);B.q(-1,1,-3,-3,5,5,'#e9dcc4');if(bart<.3)B.q(-2,2,-10,-6,3,5,haar,1)}else B.q(-1,1,-3,-3,5,5,'#5a2a20');
 if(ru.kopf==='nichts'){B.q(-5,5,2,5,-5,3,haar,1);B.q(-5,5,-2,2,-5,-2,haar,1);if(r()<.35)B.q(-1,1,5,7,-5,4,haar)}
 else{const m=ru.kopf==='platte',a=m?F.eisen[1]:F.leder[0],b=m?F.eisen[2]:F.leder[1];
  B.q(-5,5,2,6,-5,5,(x,y,z)=>m?(Math.abs(x)===5&&z>0?F.eisen[0]:y===2?F.creme[0]:x===0||y===6?F.eisen[1]:F.leder[1]):(y===2?F.guert[0]:x%3===0?b:a),2);B.q(-6,6,2,2,-6,6,m?F.creme[0]:F.guert[1],1);
  B.q(-5,5,-4,1,-5,-2,(x,y)=>m?F.eisen[y&1?2:1]:b,1);for(const s of[-1,1])B.q(s*5,s*5,-4,1,-1,2,(x,y,z)=>m?F.eisen[z>1?0:2]:a);
  if(m){B.q(-3,3,7,7,-3,3,F.eisen[1]);B.q(-1,1,8,9,-3,3,F.blau);const hoch=d.stufe>=8;B.q(-1,1,10,hoch?12:10,-5,hoch?5:4,hoch?(x,y,z)=>z&1?TM[0]:TM[1]:F.creme[0]);if(hoch)B.q(-1,1,5,11,-8,-6,(x,y)=>y&1?TM[0]:TM[1])}}
 // Rumpf
 B.k(KN.rumpf);const fett=r()<.25?1:0;
 for(let y=0;y>=-13;y--){const br=y>-2?6:y>-8?8:y>-11?7:6+fett,ti=y>-2?3:y>-8?5:4+fett;for(let x=-br;x<=br;x++)for(let z=-ti;z<=ti;z++){if(Math.abs(x)===br&&Math.abs(z)===ti)continue;if(Math.abs(x)<br-1&&Math.abs(z)<ti-1)continue;let c;
   if(ru.rumpf==='nichts')c=z===ti&&(y===-6&&Math.abs(x)>0&&Math.abs(x)<6||x===0&&y<-3)?H[2]:z<0?H[1]:H[0];
   else if(ru.rumpf==='leder'){c=y>-3&&Math.abs(x)>2?F.leder[0]:(x+20)%4===0?F.leder[2]:y%4===0?F.guert[1]:F.leder[y&1?0:1];if(z===ti&&(x+20)%4===2&&y%4===-2)c=F.gold[1]}
   else{const st=y%3===0||(x+21)%4===3;c=st?F.leder[1]:(y%3===-1?F.eisen[0]:F.eisen[1]);if(Math.abs(x)>=br-1&&z>0)c=F.eisen[0];if(y<=-11)c=y===-12&&x===0?F.eisen[2]:F.leder[2]}
   B.w(x,y,z,c)}}
 if(ru.rumpf==='nichts')B.q(-5,5,-1,0,-3,3,H[0],1);
 // Becken, Gürtel, Rock
 B.k(KN.becken);B.q(-7,7,2,5,-5,5,(x,y)=>F.guert[y===2||y===5?1:0],1);B.q(-1,1,2,5,6,6,F.gold[0]);B.w(0,3,6,F.gold[1]);B.q(-5,5,-4,1,-3,3,F.leder[3],1);
 for(const s of[1,-1]){B.k(s>0?KN.rockL:KN.rockR);for(let q=0;q<=7;q++)for(let z=-6;z<=6;z++){if(!(q===7||Math.abs(z)===6)||q===7&&Math.abs(z)===6)continue;if(q===0&&s<0)continue;const la=-8-((q*3+z*5+40)%3),fa=((q+z+40)>>1)%2;for(let y=1;y>=la;y--)B.w(s*q,y,z,y===la&&fa?F.gold[1]:fa?TM[y<-5?1:0]:(ru.rumpf==='platte'?F.leder[1]:TM[2]))}}
 // Arme
 for(const s of[1,-1]){const L=s>0;B.k(L?KN.oaL:KN.oaR);B.q(-2,2,-9,1,-3,2,haut,1);if(ru.arm!=='nichts'||ru.rumpf==='platte'){const m=ru.rumpf==='platte';B.q(-3,3,-3,2,-3,3,(x,y)=>m?F.eisen[y&1?1:0]:F.leder[y&1?1:0],2)}
  B.k(L?KN.uaL:KN.uaR);B.q(-2,2,-7,1,-2,2,haut,1);if(ru.arm!=='nichts')B.q(-3,3,-7,-2,-3,3,(x,y)=>y%3===0?F.gold[1]:F.leder[y&1?1:0],1);else B.q(-2,2,-7,-6,-2,2,F.leder[0],1);B.q(-2,2,-11,-8,-2,2,H[0],1);B.q(-2,2,-10,-10,2,2,H[1])}
 // Beine
 for(const s of[1,-1]){const L=s>0;B.k(L?KN.osL:KN.osR);B.q(-3,3,-13,0,-3,3,haut,1);B.k(L?KN.usL:KN.usR);B.q(-2,2,-11,1,-2,2,(x,y,z)=>y===-6||y===-9?F.band[0]:haut(x,y,z),1);B.q(-1,1,-1,1,3,3,H[0]);if(ru.bein!=='nichts')B.q(-3,3,-10,0,1,3,(x,y)=>ru.rumpf==='platte'?F.eisen[y&1?1:0]:F.leder[y&1?1:0],1);
  B.k(L?KN.fuL:KN.fuR);B.q(-2,2,-1,1,-3,5,(x,y,z)=>z===1||z===-2?F.band[0]:H[z>3?0:1],2);B.q(-2,2,-2,-2,-3,6,F.sohle[0])}
 waffeBauen(B.k(KN.waffe),d.waffe);if(d.schild)schildBauen(B.k(KN.schild),d.schild,d.team,r());
 return B.netz(T)}
// Waffe: Griff bei 0, Spitze in +y, Schneide in z
function waffeBauen(B,w){const F=FARBE,E=F.eisen;
 if(w==='gladius'||w==='grossschwert'){const l=w==='gladius'?21:38,g=w==='gladius'?3:9;B.q(0,0,-g,1,0,0,F.holz[0]);B.q(-1,1,-g-1,-g-1,-1,1,F.gold);B.q(-1,1,2,2,-3,3,w==='gladius'?F.leder[0]:F.gold[1]);for(let y=3;y<=l;y++){const b=y>l-3?(y===l?0:1):w==='gladius'?1:2;for(let z=-b;z<=b;z++)B.w(0,y,z,z===0?E[2]:z===b?E[0]:E[1])}}
 else if(w==='axt'){B.q(0,0,-3,24,0,0,F.holz);for(let y=16;y<=24;y++){const b=y<18||y>22?4:6;for(let z=1;z<=b;z++)B.w(0,y,z,z===b?E[0]:z>b-2?E[1]:E[3])}B.q(0,0,18,21,-2,-1,E[3])}
 else if(w==='speer'){B.q(0,0,-20,40,0,0,F.holz);B.q(-1,1,37,39,-1,1,F.leder[0],1);for(let y=40;y<=46;y++){const b=y<42?2:y<45?1:0;for(let z=-b;z<=b;z++)B.w(0,y,z,z?E[0]:E[1])}}
 else if(w==='keule'){B.q(0,0,-3,10,0,0,F.holz[1]);B.q(-1,1,9,23,-1,1,F.holz);B.q(-2,2,15,23,-2,2,F.holz,1);for(const[y,a]of[[16,0],[19,1],[22,0]]){for(const s of[-3,3])a?B.w(s,y,0,E[1]):B.w(0,y,s,E[1])}}
 else if(w==='hammer'){B.q(0,0,-10,30,0,0,F.holz);B.q(-2,2,29,34,-5,5,(x,y,z)=>Math.abs(z)>3?E[1]:E[3],1);B.q(-1,1,35,35,-1,1,E[2])}}
// Schild: Mitte bei 0, Vorderseite +z
function schildBauen(B,s,team,r){const F=FARBE,g=team?['#8c3b38','#742f2d','#5b2422']:['#2f5f8c','#264e74','#1c3b59'],rand='#8fb0a8';
 if(s==='scutum'){for(let x=-9;x<=9;x++)for(let y=-14;y<=14;y++){const z=-Math.round(x*x/22),ra=Math.abs(x)===9||Math.abs(y)===14;if(Math.abs(x)===9&&Math.abs(y)===14)continue;const di=Math.abs(Math.abs(y)-Math.abs(x)*1.4-1)<1;let c=ra?F.eisen[2]:di?F.creme[1]:g[(x*3+y*5+90)%7<2?1:0];B.w(x,y,z,c);B.w(x,y,z-1,ra?F.eisen[3]:F.holz[(x&3)?1:2])}B.q(-2,2,-2,2,1,1,F.eisen[1],1);B.q(-1,1,-1,1,2,2,F.eisen[0])}
 else for(let x=-9;x<=9;x++)for(let y=-9;y<=9;y++){const d=Math.hypot(x,y);if(d>9.4)continue;const z=d>7?-1:0,ra=d>8.3;B.w(x,y,z,ra?F.eisen[2]:(Math.abs(x)<1||Math.abs(y)<1)&&d>3?F.creme[1]:d<2.6?F.eisen[1]:r<.5&&(x>0)===(y>0)?g[2]:g[(x*3+y*5+90)%7<2?1:0]);B.w(x,y,z-1,F.holz[(x&3)?1:2]);if(d<1.8)B.w(x,y,1,F.eisen[0])}}

// ── Knochen aus Massepunkten ──
const _v=[];function hilfen(T){for(let i=0;i<8;i++)_v.push(new T.Vector3());_v.m=new T.Matrix4()}
function rahmen(m,ox,oy,oz,ux,uy,uz,zx,zy,zz){// Ursprung, y-Richtung, ungefähre Vorn-Richtung
 let l=Math.hypot(ux,uy,uz)||1;ux/=l;uy/=l;uz/=l;let xx=uy*zz-uz*zy,xy=uz*zx-ux*zz,xz=ux*zy-uy*zx;l=Math.hypot(xx,xy,xz);if(l<1e-4){xx=1;xy=0;xz=0;l=1}xx/=l;xy/=l;xz/=l;zx=xy*uz-xz*uy;zy=xz*ux-xx*uz;zz=xx*uy-xy*ux;
 const e=m.elements;e[0]=xx;e[1]=xy;e[2]=xz;e[3]=0;e[4]=ux;e[5]=uy;e[6]=uz;e[7]=0;e[8]=zx;e[9]=zy;e[10]=zz;e[11]=0;e[12]=ox;e[13]=oy;e[14]=oz;e[15]=1}
function knochenSetzen(b,p,o,gr){// p: Punkte ab o; Reihenfolge wie in sim.js
 const P=(i,k)=>p[o+i*3+k],D=(a,c)=>[P(a,0)-P(c,0),P(a,1)-P(c,1),P(a,2)-P(c,2)],kreuz=(a,c)=>[a[1]*c[2]-a[2]*c[1],a[2]*c[0]-a[0]*c[2],a[0]*c[1]-a[1]*c[0]],R=(n,i,u,z)=>rahmen(b[n].matrixWorld,P(i,0),P(i,1),P(i,2),u[0],u[1],u[2],z[0],z[1],z[2]);
 const hoch=D(1,0),vo=kreuz(D(4,7),hoch),vh=kreuz(D(10,13),hoch);R(0,1,hoch,vo);R(1,0,hoch,vh);
 const tl=D(10,11),tr=D(13,14),mi=(t)=>{const l=Math.hypot(...t)||1,h=Math.hypot(...hoch)||1;return[hoch[0]/h*.5+t[0]/l*.55,hoch[1]/h*.5+t[1]/l*.55,hoch[2]/h*.5+t[2]/l*.55]};R(2,0,mi(tl),vh);R(3,0,mi(tr),vh);
 const na=D(3,2);let ko=D(2,1);if(p[o+63]>0){ko=[Math.sin(P(2,0)*9),Math.cos(P(2,0)*9),.2]}R(4,2,ko,na);
 R(5,4,D(4,5),vo);R(6,5,D(5,6),vo);R(7,7,D(7,8),vo);R(8,8,D(8,9),vo);
 const kl=[tl[0],tl[1],tl[2]];R(9,10,tl,vh);R(11,13,tr,vh);const sl=D(11,12),sr=D(14,15);R(10,11,sl,vh);R(12,14,sr,vh);
 const st=p[o+60],yaw=p[o+65],fl=st===0||st===4||st===2;for(const[n,i,s]of[[13,12,sl],[14,15,sr]]){if(fl&&P(i,1)<.22)rahmen(b[n].matrixWorld,P(i,0),P(i,1)-.012,P(i,2),0,1,0,Math.sin(yaw+(n===13?.35:-.45)),0,Math.cos(yaw+(n===13?.35:-.45)));else R(n,i,s,vh)}
 const wd=D(16,18);let wz=kreuz(wd,vo);if(Math.hypot(...wz)<.1)wz=[0,1,0];wz=kreuz(wz,wd);if(wz[0]*0+wz[1]>0&&Math.abs(wd[1])<.4)wz=wz.map(x=>-x);R(15,18,wd,wz);
 const sn=D(17,19),nl=Math.hypot(...sn)||1;const n=[sn[0]/nl,sn[1]/nl,sn[2]/nl];let auf=Math.abs(n[1])>.8?[Math.sin(yaw),0,Math.cos(yaw)]:[0,1,0];const dd=auf[0]*n[0]+auf[1]*n[1]+auf[2]*n[2];auf=[auf[0]-n[0]*dd,auf[1]-n[1]*dd,auf[2]-n[2]*dd];R(16,19,auf,n)}
