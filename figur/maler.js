// WAS DIE DATEI TUT: PK2b (KOERPER_FAHRPLAN.md): zeigt den neuen Körper im Spiel, nur mit ?pk=1. Hält die Teile aus figur/teile.js gemerkt (Teilespeicher) und setzt sie je Figur in einem kleinen Feld zusammen, das einmal vergrößert ins Bild kommt. MG.koerperNeu.
// Weg eines Bilds: arena.js rechnet die Haltung wie immer → fuer(a, …) gibt den Zeichner dieser Figur oder null (dann malt arena.js wie bisher) → Gelenke auf ganze Punkte → jedes Stück (Oberarm, Unterarm mit Hand, Schenkel, Wade mit Fuß,
// Rumpf, Hüfte mit Rock, Umhang) aus dem Speicher holen oder einmal malen → als Lage ablegen. Mit Kampfebenen (natur/ebenen.js) merkt sich der Aufzeichner die Lage und setzt sie erst in der richtigen Reihenfolge zusammen, sonst sofort.
// Umriss: Jede Lage kennt ihren Rand. Außen wird er dunkel, über einem anderen Teil desselben Manns nur ein dunklerer Ton (wie figurTeile.zusammensetzen).
// Die Haltung wird nur gelesen. Hier stehen auch die Regeln, wer noch den alten Körper trägt: jede Rüstung und jeder Gürtel (PK3a bis PK3c), Grom, Händler, Lanista, Schmied, Zerteilte, Verkohlte, die Körperansicht (PK4, PK5).
// Notaus: ohne ?pk=1 wird die Datei nicht geladen. MG.koerperNeu.aus=true schaltet zum Vergleichen ab. Zahlen: MG.koerperNeu.stand()
(()=>{'use strict';const M=window.MG,T=M&&M.figurTeile;if(!T)return;
const FB=160,FH=172,FX=80,FY=134,NF=FB*FH,OXY=T.OY*T.B+T.OX,UM=T.zahl('#33372b'),cl=(v,a,b)=>v<a?a:v>b?b:v,glatt=u=>{u=cl(u,0,1);return u*u*(3-2*u)},R=Math.round;
// ══════ Teilespeicher ══════ Grenzen aus dem Fahrplan: höchstens 2 neue Teile je Figur und Bild (dazu höchstens 2 je Bild über alle, wenn es etwas fast Gleiches schon gibt), höchstens 24 MB, das am längsten nicht benutzte Teil fliegt
// Gemerkt wird nur die Form mit Farbnummern, die Farben stehen in der Palette des Manns: Alle, die etwa gleich gebaut sind, teilen sich dieselben Teile, gleich welche Haut und Tunika
let GRENZE=24e6;const NEU=2,NEUALLE=2,speicher=new Map(),S={gemalt:0,geholt:0,nachbar:0,bytes:0,ms:0,raus:0,vorrat:0};let uhr=0,neuBild=0;
function aufraeumen(){const L=[...speicher.entries()].sort((a,b)=>a[1].zuletzt-b[1].zuletzt);for(const[k,q]of L){if(S.bytes<GRENZE*.8)break;speicher.delete(k);q.zuletzt=0;S.bytes-=q.bytes;S.raus++}}
// Aus einer Lage von teile.js ein Stück mit Stellen gegen seinen Bezugspunkt (rx, ry). rand(x,y) = false lässt einen Randpunkt weg, falte = Punkte, die über dem Oberarm dunkel werden
function stueck(L,rx,ry,rand,falte){const P=L.punkte,n=P.length,off=new Int32Array(n),nr=new Uint8Array(n),ro=[],fk=[];let x0=99,y0=199,x1=-99,y1=-199;
 for(let k=0;k<n;k++){const i=P[k],x=i%T.B-T.OX-rx,y=(i/T.B|0)-T.OY-ry;off[k]=y*FB+x;nr[k]=L.nr[k];if(falte&&falte(x,y))fk.push(k);if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 for(const i of L.rand){const x=i%T.B-T.OX-rx,y=(i/T.B|0)-T.OY-ry;if(rand&&!rand(x,y))continue;ro.push(y*FB+x);if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 return{off,nr,rand:Int32Array.from(ro),falte:fk.length?Uint16Array.from(fk):null,x0,y0,x1,y1,huelle:null,zuletzt:0,bytes:n*5+ro.length*4+fk.length*2+260}}
// Hals vom Kopf (hx, hy gegen die Brust) bis zwischen die Schultern, wie in rumpf() von teile.js
function hals(hx,hy){const P=[],ob=hy+7;for(let y=ob;y<=-3;y++){const x=R(hx*(1-(y-ob)/Math.max(1,-3-ob)));for(let i=-3;i<3;i++)P.push([x+i,y,T.HAUT+(i<-1||y<ob+5?T.SCHATTEN:0)])}const da=new Set(P.map(p=>p[1]*FB+p[0])),rd=new Set();for(const k of da)for(const d of[-1,1,-FB,FB])if(!da.has(k+d))rd.add(k+d);return{off:Int32Array.from(P,p=>p[1]*FB+p[0]),nr:Uint8Array.from(P,p=>p[2]),rand:Int32Array.from(rd),falte:null,x0:-14,y0:ob-1,x1:16,y1:0,huelle:null,zuletzt:0,bytes:900}}
const LEER={off:new Int32Array(0),nr:new Uint8Array(0),rand:new Int32Array(0),falte:null,x0:0,y0:0,x1:0,y1:0,huelle:[],zuletzt:0,bytes:200};
// holt ein Stück. nachbarn() sucht eines, das fast genauso aussieht: nur wenn in diesem Bild schon genug Neues gemalt wurde
function hole(K,key,male,nachbarn){let q=speicher.get(key);if(q){q.zuletzt=uhr;S.geholt++;return q}
 if(K.sparen&&!hart&&(K.neu>=NEU||neuBild>=NEUALLE)){q=nachbarn?.();if(q){q.zuletzt=uhr;S.nachbar++;return q}}
 const t=performance.now();q=male()||{...LEER};q.zuletzt=uhr;speicher.set(key,q);S.bytes+=q.bytes;S.gemalt++;K.neu++;neuBild++;S.ms+=performance.now()-t;if(S.bytes>GRENZE)aufraeumen();return q}
// ── Paletten ── Farbnummer → Farbe, je Aussehen und Ton einmal. Dieselben Farben wie in teile.js (arm, beinMalen, rumpf, umhangLage); der Test vergleicht sie
const PAL=new Map(),ST=T.STOFF,TON=T.TON;function palette(key,f){let p=PAL.get(key);if(!p){if(PAL.size>3000)PAL.clear();const F=[];f(F);p=new Uint32Array(256);for(let i=0;i<256;i++)if(F[i])p[i]=T.zahl(F[i]);PAL.set(key,p)}return p}
const hautTon=(skin,shade,nah,far)=>{const f=.5-.5*nah,h=T.misch(skin,shade,f);return far?[h,T.dunkel(h,.2)]:[h,shade]};
const PALETTE={arm:(skin,shade,tuch,nah,far)=>F=>{T.hautFarben(F,...hautTon(skin,shade,nah,far),.28);F[ST.BAND*16]=T.KLEID.armband;if(tuch){T.tuchFarben(F,T.dunkel(tuch,(.5-.5*nah)*.36));F[T.TUCH+T.TIEF]=T.dunkel(T.dunkel(tuch,.36),.27)}},
 bein:(skin,shade,nah,far)=>F=>{T.hautFarben(F,...hautTon(skin,shade,nah,far),.2);F[ST.SCHUH*16+TON.TIEF]=T.KLEID.sohle;F[ST.BAND*16]=T.KLEID.riemen},
 rumpf:(skin,shade,cloth,nackt,mt)=>F=>{const K=T.KLEID;T.hautFarben(F,skin,shade,.28);T.tuchFarben(F,cloth);const r=nackt?K.lende[0]:cloth;F[ST.ROCK*16]=r;F[ST.ROCK*16+TON.SCHATTEN]=nackt?K.lende[1]:T.dunkel(r,.28);[F[ST.GURT*16],F[ST.GURT*16+TON.SCHATTEN]]=nackt?K.lende:K.gurt;[F[ST.GURT*16+TON.ZIER],F[ST.GURT*16+TON.SAUM]]=K.schnalle;if(mt)F[ST.UMHANG*16+TON.SAUM]=mt.trim},
 umhang:mt=>F=>{F[ST.UMHANG*16]=mt.color;F[ST.UMHANG*16+TON.SCHATTEN]=T.dunkel(mt.color,.27);F[ST.UMHANG*16+TON.SAUM]=mt.trim}};
// Dasselbe Stück wie im letzten Bild? Dann ohne Schlüssel. L = Merkzettel des Manns, n = Platz
function gleich(L,n,a,l,x){const m=L[n];if(m&&m.a===a&&m.l===l&&m.x===x&&m.q.zuletzt){m.q.zuletzt=uhr;S.geholt++;return m.q}return null}
const merke=(L,n,a,l,x,q)=>{L[n]={a,l,x,q};return q};
// Gewölbte Hülle eines Stücks samt Umriss für die Frage, ob sich zwei Figuren berühren (natur/ebenen.js)
function huelle(q){if(q.huelle)return q.huelle;const L=new Map();for(const W of[q.off,q.rand])for(const i of W){const y=Math.floor((i+FB/2)/FB),x=i-y*FB,z=L.get(y);if(!z)L.set(y,[x,x+1]);else{if(x<z[0])z[0]=x;if(x+1>z[1])z[1]=x+1}}const P=[];for(const[y,[l,r]]of L)P.push([l,y],[l,y+1],[r,y],[r,y+1]);P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const h=[],lauf=Q=>{const n=h.length;for(const p of Q){while(h.length-n>1){const a=h[h.length-2],b=h[h.length-1];if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>0)break;h.pop()}h.push(p)}h.pop()};if(P.length){lauf(P);lauf(P.reverse())}
 /* Ecken, die weniger als einen halben Punkt ausmachen, fallen weg */for(let k=0;k<h.length&&h.length>6;){const a=h[(k+h.length-1)%h.length],b=h[k],c=h[(k+1)%h.length],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1;if(Math.abs((c[0]-a[0])*(b[1]-a[1])-(c[1]-a[1])*(b[0]-a[0]))/l<.8)h.splice(k,1);else k++}return q.huelle=h.flat()}

// ══════ Feld einer Figur ══════ px was noch nicht im Bild ist, farbe die Körperfarbe darunter (0 = nichts, 1 = Umriss), st = welche Lage zuletzt hier malte
// wie T.kante, nur schneller gerundet
const kante=n=>{const r=n&255,g=n>>8&255,b=n>>16&255;return r>b*1.2?(255<<24|(b*.56+.5|0)<<16|(g*.6+.5|0)<<8|(r*.64+.5|0))>>>0:(255<<24|(b*.56+.5|0)<<16|(g*.56+.5|0)<<8|(r*.56+.5|0))>>>0};
let stempel=0,hart=false;/* hart: nur für die Ebenenprüfung (tools/fs-ebenen.cjs), jeder Rand dunkel, kein Tuch über Hautstreifen, keine Nachbarn aus dem Speicher, damit ein Teil allein genauso aussieht wie im ganzen Bild */const POOL=[];
// Zeichenflächen im Kreis: Wird eine Fläche gleich nach dem Kopieren wieder beschrieben, muss der Browser sie ganz sichern (gemessen 49 statt 14 µs). Darum ist jede erst nach 160 anderen wieder dran
const RING=[[64,64,[]],[96,96,[]],[FB,FH,[]]],PLATZ=[0,0,0],blatt=(w,h)=>{const g=w<=64&&h<=64?0:w<=96&&h<=96?1:2,R=RING[g],n=PLATZ[g]=(PLATZ[g]+1)%(g===2?24:160);if(!R[2][n]){const c=new OffscreenCanvas(R[0],R[1]);R[2][n]={c,x:c.getContext('2d',{willReadFrequently:true})}}return R[2][n]};
class Feld{constructor(){this.I=new ImageData(FB,FH);this.px=new Uint32Array(this.I.data.buffer);this.farbe=new Uint32Array(NF);this.fernDa=false;this.fern=new Uint8Array(NF);this.st=new Uint32Array(NF);this.a=[FB,FH,-1,-1];this.g=[FB,FH,-1,-1];this.arme=[]}
 // eine Lage: {stk:[Stück, x, y, Palette, …], dunkel: ihr Rand ist auch innen dunkel, bis: nur bis zu dieser Zeile und über dem hinteren Arm, fern: hinterer Arm, streifen: Zeilen des Rumpfs}
 legen(L){const nr=++stempel,{px,farbe,st,fern,a,g}=this,K=L.stk;let fx=null;
  for(let s=0;s<K.length;s+=4){const q=K[s],b=(K[s+2]+FY)*FB+K[s+1]+FX,x0=K[s+1]+FX+q.x0,x1=K[s+1]+FX+q.x1,y0=K[s+2]+FY+q.y0,y1=K[s+2]+FY+q.y1;if(x0<0||y0<0||x1>=FB||y1>=FH)continue;if(x0<a[0])a[0]=x0;if(x1>a[2])a[2]=x1;if(y0<a[1])a[1]=y0;if(y1>a[3])a[3]=y1;
   const o=q.off,c=q.nr,p=K[s+3],n=o.length;if(L.falte&&q.falte)for(const k of q.falte)if(st[b+o[k]]===nr)(fx||(fx=[])).push(b+o[k],p[T.HAUT+T.SCHATTEN]);for(let k=0;k<n;k++){const i=b+o[k];st[i]=nr;farbe[i]=px[i]=p[c[k]]}if(L.fern)this.fernDa=true;if(L.fern)for(let k=0;k<n;k++)fern[b+o[k]]=1}
  if(fx)for(let k=0;k<fx.length;k+=2)farbe[fx[k]]=px[fx[k]]=fx[k+1];
  const bis=L.bis!=null?(L.bis+FY)*FB:-1;for(let s=0;s<K.length;s+=4){const q=K[s],b=(K[s+2]+FY)*FB+K[s+1]+FX;if(K[s+1]+FX+q.x0<0||K[s+2]+FY+q.y0<0||K[s+1]+FX+q.x1>=FB||K[s+2]+FY+q.y1>=FH)continue;const o=q.rand;for(let k=0;k<o.length;k++){const i=b+o[k];if(st[i]===nr)continue;if(farbe[i]>1)px[i]=hart||L.dunkel||bis>=0&&(i<bis||fern[i])?UM:kante(farbe[i]);else{farbe[i]=1;px[i]=UM}}}
  if(L.fern&&L.tuch&&!hart)this.arme.push(nr,L);if(L.streifen){for(let k=0;k<this.arme.length;k+=2)this.schmal(this.arme[k],this.arme[k+1]);this.arme.length=0}
  if(a[0]<g[0])g[0]=a[0];if(a[1]<g[1])g[1]=a[1];if(a[2]>g[2])g[2]=a[2];if(a[3]>g[3])g[3]=a[3]}
 // PK0d: Schaut neben dem Rumpf vom hinteren Arm nur ein schmales Stück Haut hervor (nirgends drei Zeilen oder Spalten hintereinander je drei Punkte), wird es Tuch. Was schon im Bild ist, bleibt
 schmal(nr,L){const{st,px,farbe}=this,offen=new Set(),K=L.stk,tief=(-28+FY)*FB,a=this.a;for(let s=0;s<K.length;s+=4){const q=K[s],b=(K[s+2]+FY)*FB+K[s+1]+FX;for(let k=0;k<q.off.length;k++)if(q.nr[k]<T.HAUT+16){const i=b+q.off[k];if(i<tief&&st[i]===nr&&px[i]===farbe[i]&&px[i])offen.add(i)}}
  while(offen.size){const S=new Set(),Q=[offen.values().next().value];offen.delete(Q[0]);while(Q.length){const i=Q.pop();S.add(i);for(const d of[-1,1,-FB,FB,-FB-1,-FB+1,FB-1,FB+1])if(offen.delete(i+d))Q.push(i+d)}let gut=S.size>60;if(!gut)for(const d of[1,FB]){const Z=new Set();for(const i of S)if(S.has(i+d)&&S.has(i+2*d))Z.add(d===1?i/FB|0:i%FB);for(const k of Z)if(Z.has(k+1)&&Z.has(k+2))gut=true}if(!gut)for(const i of S)farbe[i]=px[i]=L.tuch}}
 // ins Bild: nur der geänderte Kasten
 zeigen(ctx,k){const a=this.a;if(a[2]<0)return;const w=a[2]-a[0]+1,h=a[3]-a[1]+1;const c=blatt(w,h);c.x.putImageData(this.I,-a[0],-a[1],a[0],a[1],w,h);if(k===undefined){const m=ctx.getTransform();k=Math.hypot(m.a,m.b)}k=k<1.2;const sm=ctx.imageSmoothingEnabled;if(sm!==k)ctx.imageSmoothingEnabled=k;if(k)ctx.imageSmoothingQuality='medium';ctx.drawImage(c.c,0,0,w,h,a[0]-FX,a[1]-FY,w,h);if(sm!==k)ctx.imageSmoothingEnabled=sm;
  for(let y=a[1];y<=a[3];y++)this.px.fill(0,y*FB+a[0],y*FB+a[2]+1);a[0]=FB;a[1]=FH;a[2]=a[3]=-1;this.arme.length=0}
 leer(){const g=this.g,a=this.a;for(let y=g[1];y<=g[3];y++){const p=y*FB+g[0],q=y*FB+g[2]+1;this.farbe.fill(0,p,q);if(this.fernDa)this.fern.fill(0,p,q);if(a[2]>=0)this.px.fill(0,p,q)}this.fernDa=false;a[0]=g[0]=FB;a[1]=g[1]=FH;a[2]=a[3]=g[2]=g[3]=-1;this.arme.length=0}}
const feld=()=>POOL.pop()||new Feld(),weg=F=>{F.leer();POOL.push(F)};

// Knochen in festen Richtungen: 48 Winkel, im Bild kürzere in Stufen von zwei Punkten. So kommen dieselben Teile immer wieder
const RI=48,CS=Array.from({length:RI},(_,a)=>[Math.cos(a/RI*2*Math.PI),Math.sin(a/RI*2*Math.PI)]),strich=(dx,dy,voll)=>{const a=(R(Math.atan2(dy,dx)/(2*Math.PI)*RI)+RI)%RI,d=Math.hypot(dx,dy),l=Math.abs(d-voll)<1.8?voll:Math.max(2,R(d/2)*2);return{a,l,x:CS[a][0]*l,y:CS[a][1]*l}};
const NAHE=[[1,0,0],[-1,0,0],[0,2,0],[0,-2,0],[0,0,8],[0,0,-8],[2,0,0],[-2,0,0],[1,0,8],[-1,0,8],[1,0,-8],[-1,0,-8],[1,2,0],[-1,2,0],[1,-2,0],[-1,-2,0],[3,0,0],[-3,0,0]];/* Winkel, Länge, Bauweise */
const nachbar=(v,f)=>{for(const n of NAHE){const q=speicher.get(f((v.a+n[0]+RI)%RI,v.l+n[1],n[2]));if(q)return q}},erstes=L=>{for(const k of L){const q=speicher.get(k);if(q)return q}};

// ══════ Ein Stück malen ══════ C = Bauweise {mk, mkArm, thin, nackt, tuch}. Die Farben hier sind gleich, es zählen nur die Farbnummern
const FARBE={skin:'#d3a27a',skinShade:'#7a4c33',cloth:'#55938e'},IDENT=x=>x,maler=(C,t)=>{const F=T.figur({g:{appearance:{skin:FARBE.skin,shade:FARBE.skinShade}},unarmored:C.nackt},M);F.th=F.th0=t;F.wartet=false;F.einmal=true;F.gelenke.huefteL=F.gelenke.huefteR={z:0};return F},vek=(a,l)=>({x:CS[a][0]*l,y:CS[a][1]*l});
const bein=(C,far,links,o)=>{const F=maler(C,45);F.beinMalen({a:F.a,side:'l',mk:C.mk,thin:C.thin,...FARBE,far,links,fx:IDENT,fi:IDENT,tilt:0,pivot:0,...o});return stueck(F.lagen[0],0,-30)};
const MALE={schenkel:(C,far,links,a,l)=>{const v=vek(a,l);return bein(C,far,links,{hip:{x:0,y:-30},knee:{x:v.x,y:v.y-30},foot:{x:0,y:0},unten:false,fuss:false})},
 wade:(C,far,links,a,l)=>{const v=vek(a,l);return bein(C,far,links,{hip:{x:0,y:-46},knee:{x:0,y:-30},foot:{x:v.x,y:v.y-30},oben:false,unten:true,fuss:false})},
 fuss:(C,far,links,tilt,fx,fi)=>bein(C,far,links,{hip:{x:0,y:-62},knee:{x:0,y:-46},foot:{x:0,y:-30},tilt,fx,fi,oben:false,unten:false,fuss:true}),
 // t = Winkel des Rumpfs, nur für die Seite der Armbeuge
 oberarm:(C,far,t,flex,a,l)=>{const v=vek(a,l),F=maler(C,t);F.arm({a:F.a,stueck:true,side:'r',far,mk:C.mkArm,thin:C.thin,flex,...FARBE,tuch:C.tuch?FARBE.cloth:null,root:{x:0,y:-50},elbow:{x:v.x,y:v.y-50},target:{x:v.x,y:v.y-49},oben:true,unten:false});return stueck(F.lagen[0],0,-50)},
 unterarm:(C,far,t,hand,a,l)=>{const v=vek(a,l),F=maler(C,t);F.arm({a:F.a,stueck:true,side:'r',far,mk:C.mkArm,thin:C.thin,flex:.35,...FARBE,tuch:null,root:{x:0,y:-64},elbow:{x:0,y:-50},target:{x:v.x,y:v.y-50},oben:false,unten:true,hand});return stueck(F.lagen[0],0,-50,null,(x,y)=>{const u=((x+.5)*v.x+(y+.5)*v.y)/l,q=Math.abs((x+.5)*v.y-(y+.5)*v.x)/l;return u>1.5&&u<l-2&&q>1.6+.5*C.mkArm})}};
const rumpfTeil=(C,S,frau,mt,t,x,y,heb,k,nur)=>{const F=maler(C,t),g=T.FORM.schnitt;if(k&&k.length){const b=x=>({hip:{x:cl(x,-6,6),y:-30},knee:{x:cl(x,-6,6)+(x-cl(x,-6,6))*1.33,y:-14},d:C.thin});F.beinM={l:b(k[0]),r:b(k[1])}}
 F.Q={itemLook:M.itemLook,mantle:()=>mt,grom:null,armorItems:()=>[]};F.rumpf({a:F.a,g:{sex:frau?'female':'male'},S,chest:{x,y},pelvis:{x:0,y:-30},head:{x,y:y-15},...FARBE,hals:false,it:null,heb,nur});return stueck(F.lagen[0],0,0,nur==='oben'?(x,y)=>y<=g:(x,y)=>y>=g)};
MALE.rumpf=(C,S,frau,mt,t,x,y,heb)=>rumpfTeil(C,S,frau,mt,t,x,y,heb,null,'oben');MALE.rock=(C,S,frau,mt,t,k)=>rumpfTeil(C,S,frau,mt,t,0,-50,{r:0,l:0},k,'unten');const SCHL_R=(kR,W,L,C,a,b)=>'r'+kR+W+','+L+','+C+','+a+b,SCHL_S=(kR,W,q)=>'s'+kR+W+','+q.join(',');
// Schlüssel: Bauweise, hinten oder vorn, Art, Winkel, Länge
const SCHL={schenkel:(kB,far,links,a,l)=>'b'+kB+(far?'f':'n')+(links?'l':'r')+'o'+a+','+l,wade:(kB,far,links,a,l)=>'b'+kB+(far?'f':'n')+(links?'l':'r')+'u'+a+','+l,oberarm:(kA,far,tuch,bg,fl,a,l)=>'a'+kA+(far?'f':'n')+(tuch?'t':'')+bg+','+fl+'o'+a+','+l,unterarm:(kA,far,bg,hand,a,l)=>'a'+kA+(far?'f':'n')+bg+(hand?'h':'u')+a+','+l};
// ── Vorrat ── Was eine Bauweise fast immer braucht, entsteht in den Pausen zwischen den Bildern (requestIdleCallback), nicht erst mitten im Schlag. Ohne Pause (schwaches Handy) bleibt es bei den Grenzen oben
const VORRAT=[],GEPLANT=new Set();let laeuft=false;
function arbeite(d){laeuft=false;while(VORRAT.length&&d.timeRemaining()>1.5){const[k,f]=VORRAT.shift();if(speicher.has(k))continue;const t=performance.now(),q=f();q.zuletzt=uhr;speicher.set(k,q);S.bytes+=q.bytes;S.vorrat++;S.ms+=performance.now()-t}if(VORRAT.length)weiter()}
function weiter(){if(laeuft||typeof requestIdleCallback!=='function')return;laeuft=true;requestIdleCallback(arbeite)}
function planRumpf({C,kR,S:s,mt,frau}){if(GEPLANT.has(kR)||S.bytes>GRENZE*.6)return;GEPLANT.add(kR);const L=(k,f)=>{if(!speicher.has(k))VORRAT.push([k,f])};for(const t of[45,60])for(const x of[2,4,0,6,8,-2])for(const y of[-50,-48])for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])L(SCHL_R(kR,t,x,y,a,b),()=>MALE.rumpf(C,s,frau,mt,t,x,y,{r:a,l:b}));if(!C.nackt)for(const l of[-9,-12,-6,-15])for(const r of[9,12,6,15])L(SCHL_S(kR,45,[l,r]),()=>MALE.rock(C,s,frau,mt,45,[l,r]));weiter()}
function planen(W){const{C,kA,kB}=W,k=kA+'|'+kB+'|'+C.tuch;planRumpf(W);if(GEPLANT.has(k)||S.bytes>GRENZE*.6)return;GEPLANT.add(k);const L=(k,f)=>{if(!speicher.has(k))VORRAT.push([k,f])};
 for(let i=0;i<RI;i++){const a=(12+(i&1?-(i+1>>1):i>>1)+RI)%RI;/* von hängend nach außen */for(const far of[true,false]){for(let fl=0;fl<=FL;fl++)L(SCHL.oberarm(kA,far,C.tuch,4,fl,a,14),()=>MALE.oberarm(C,far,45,fl/FL,a,14));L(SCHL.unterarm(kA,far,4,true,a,14),()=>MALE.unterarm(C,far,45,true,a,14));if(i<30){L(SCHL.schenkel(kB,far,false,a,16),()=>MALE.schenkel(C,far,false,a,16));L(SCHL.wade(kB,far,false,a,16),()=>MALE.wade(C,far,false,a,16))}}}
 weiter()}

// Was an einem Mann gleich bleibt: Bauweise, Schlüssel, Paletten. Neu nur, wenn sich Haut, Kleid, Kraft oder Speck ändern
const MANN=new WeakMap();function mann(a,g,p){const nackt=!!a.unarmored,mt=!nackt&&M.mantle(g)||null,kraft=g.armStrength??g.stats?.strength??40,speck=g.fat??16,k=p.skin+p.shade+p.cloth+(nackt?'u':'')+kraft+','+speck+(mt?mt.color+mt.trim+mt.length:'')+(M.pk0dAus?1:0);let m=MANN.get(g);if(m&&m.k===k)return m.w;
 const[mk0,dick]=p.build(g),S=p.statur(R(kraft/15)*15,12+R((speck-12)/7)*7)/* in groben Stufen, damit sich viele Männer die Teile teilen */,st=(v,n)=>R(v*n)/n,mk=st(mk0,3),mkArm=st(mk0+(S.armMk||0),3),thin=st(dick,4),tuch=!nackt&&!M.pk0dAus,z=(R(thin*4)-2)*2+(nackt?1:0),look=p.skin+p.shade+p.cloth+(nackt?'u':'')+(mt?mt.color+mt.trim:''),skin=p.skin,shade=p.shade,cloth=p.cloth,P={};
 const pal=(art,nah,far)=>P[art+nah+far]||=palette(art+look+nah+far,art==='a'?PALETTE.arm(skin,shade,tuch?cloth:null,nah/4,far):art==='b'?PALETTE.bein(skin,shade,nah/4,far):PALETTE.rumpf(skin,shade,cloth,nackt,mt));
 /* Bauweise als Zahl: Kraft mal 8, Dicke, bloß */const w={zustand:{},letzte:[]/* zuletzt benutzte Stücke */,skin,shade,cloth,S,mk,mkArm,thin,nackt,tuch,mt,frau:g.sex==='female',look,pal,kB:R(mk*3)*8+10+z,kA:R(mkArm*3)*8+10+z,kR:S.nr+(nackt?'u':'')+(g.sex==='female'?'f':'')+(mt?'m':'')+',',C:{mk,mkArm,thin,nackt,tuch}};MANN.set(g,{k,w});return w}
// ══════ Zeichner einer Figur ══════
const WINKEL=15/* Grad: so grob dreht der gemerkte Rumpf */,FL=2/* Stufen der Armbeugung: gestreckt, halb, ganz gebeugt */;
class Zeichner{
 constructor(a,g,p){this.a=a;this.g=g;this.back=p.back;this.E=p.ebenen;this.ctx=p.ctx;this.nk=!!p.ebenen;this.zeit=p.time||0;this.sparen=!p.portrait&&!!p.ebenen;this.neu=0;this.F=T.figur(a,M);if(!this.F||a.koerperDreh==null){const t=p.back?180:!this.nk&&Math.sin(a.a||0)>.8?0:45;this.F.th=this.F.th0=t}
  Object.assign(this,mann(a,g,p));if(this.sparen)planen(this);
  this.B={};this.offen=true;this.rumpfDa=false;this.feld=null}
 // Eine Lage ablegen: im Aufzeichner nur gemerkt, sonst gleich ins Bild
 lege(L){if(this.E){this.E.koerper(L);return}const F=this.feld||(this.feld=feld());F.legen(L);F.zeigen(this.ctx())}
 ende(){this.beineZu();if(this.feld){weg(this.feld);this.feld=null}}
 in(teil,f){const E=this.E;if(!E)return f();const v=E.T.n;E.teil(teil);try{f()}finally{E.teil(v)}}
 get th(){return this.F.th}thGrob(){const t=this.F.th;return t>45&&t<90?Math.min(88,45+Math.ceil((t-45)/WINKEL-.01)*WINKEL):R(t/3)*3}
 // Figur mit festem Winkel, nur um ein Stück zu malen
 maler(t){const F=T.figur(this.a,M);F.th=F.th0=t;F.wartet=false;F.einmal=true;return F}
 // ── Beine ── warten aufeinander: im Kampfstand tauschen sie die Plätze, der vordere Fuß bleibt vorn. nach(hip,knee,foot) malt danach Wunden und Stümpfe
 bein(o){this.B[o.side]=o}
 beineZu(){if(!this.offen)return;this.offen=false;const B=this.B,F=this.F,L=[];if(this.nk){const tausch=B.l&&B.r&&!(this.a.kickTimer>0||this.a.postKickPose>0)&&!this.back;for(const s of['l','r'])if(B[s]){const o=B[s],p=tausch?B[s==='l'?'r':'l']:o;L.push([s,o,p.hip,p.knee,p.foot,p.tilt,p.pivot,false,x=>x,x=>x,0])}}
  else{const alt=F.beinMalen;F.beinMalen=o=>{L.push([o.side,B[o.side],o.hip,o.knee,o.foot,o.tilt,o.pivot,o.links,o.fx,o.fi,R((o.fx(1)-o.fx(0))*8)+20])};F.wartet=true;for(const s of['l','r'])if(B[s])F.bein({...B[s],skin:this.skin,skinShade:this.shade,mk:this.mk,thin:this.thin});F.spuelen();F.beinMalen=alt}
  const rechtsFern=F.rFern();for(const q of L){const[s,o,hip,knee,foot]=q,fern=F.fern(s);F.beinM[s]={hip,knee,d:this.thin};this.in(fern?'beinF':'beinN',()=>{this.glied2(s,fern,q);o.nach?.(hip,knee,foot)})}}
 glied2(s,far,[,o,hip,knee,foot,tilt=0,pivot=0,links,fx,fi,fk]){const u=strich(foot.x-knee.x,foot.y-knee.y,16),kx=o.unten?R(foot.x-u.x):R(knee.x),ky=o.unten?R(foot.y-u.y):R(knee.y),v=strich(kx-hip.x,ky-hip.y,16),nah=R(this.F.nah(s)*4),pal=this.pal('b',nah,far),stk=[],C=this.C,kB=this.kB,L=this.letzte,x=(far?1:0)+(links?2:0),I=s==='l'?0:1;
  stk.push(gleich(L,I,v.a,v.l,x)||merke(L,I,v.a,v.l,x,hole(this,SCHL.schenkel(kB,far,links,v.a,v.l),()=>MALE.schenkel(C,far,links,v.a,v.l),()=>nachbar(v,(a,l,d)=>SCHL.schenkel(kB+d,far,links,a,l)))),R(kx-v.x),R(ky-v.y),pal);
  if(o.unten)stk.push(gleich(L,2+I,u.a,u.l,x)||merke(L,2+I,u.a,u.l,x,hole(this,SCHL.wade(kB,far,links,u.a,u.l),()=>MALE.wade(C,far,links,u.a,u.l),()=>nachbar(u,(a,l,d)=>SCHL.wade(kB+d,far,links,a,l)))),kx,ky,pal);
  if(o.fuss){/* gedreht um den Ballen oder die Ferse: das ist nur eine andere Stelle */const t=R(tilt*8),w=t/8,drei=w=>'z'+(this.nackt?'u':'')+(far?'f':'n')+(links?'l':'r')+w+','+fk;stk.push(hole(this,drei(t),()=>MALE.fuss(C,far,links,w,fx,fi),()=>erstes([drei(t-1),drei(t+1),drei(t-2),drei(t+2)])),R(foot.x+pivot-pivot*Math.cos(w)),R(foot.y-pivot*Math.sin(w)),pal)}
  this.lege({stk})}
 // ── Umhang ──
 mantel(o){if(!M.mantle(this.g))return;this.um=o;if(!this.E&&!this.back)this.umhang(false);if(this.back)this.umhang(true)}
 umhang(ueber){const o=this.um,mt=M.mantle(this.g),a=this.a;if(!o)return;const sp=Math.max(0,a.gaitSpeed??a.moveSpeed??0)/Math.max(.3,a.renderScale||1),run=R(cl(sp/150,0,1.2)*5)/5,ph=((R((o.time*(2.1+run*6.5)+(a.seed||0))/(2*Math.PI)*14)%14)+14)%14,cx=R(o.chest.x),cy=R(o.chest.y),t=this.thGrob(),key='m'+mt.length+(ueber?'v':'h')+','+this.S.nr+','+t+','+run+','+ph+','+cx;
  const q=hole(this,key,()=>{const F=this.maler(t);F.um={g:this.g,a:{gaitSpeed:run*150,seed:ph/14*2*Math.PI},chest:{x:cx,y:-50},time:0,S:this.S};F.umhangLage(ueber);return F.lagen[0]?stueck(F.lagen[0],0,-50):null},()=>erstes([1,-1,2,-2].map(d=>key.replace(/,\d+,(-?\d+)$/,(m,c)=>','+(ph+d+14)%14+','+c))));if(q.off.length)this.lege({stk:[q,0,cy,palette('m'+mt.color+mt.trim,PALETTE.umhang(mt))],dunkel:ueber})}
 // ── Schultern und Hände ──
 schulter(side,alt,chest){const F=this.F,q=this.sch||={},v=q[side];if(v&&v.t===F.th&&v.x===alt.x&&v.y===alt.y&&v.c===chest.x)return{x:v.p.x,y:v.p.y};const p=F.schulter(side,alt,chest);q[side]={t:F.th,x:alt.x,y:alt.y,c:chest.x,p};return{x:p.x,y:p.y}}
 zeigtRuecken(){return this.F.zeigtRuecken()}rFern(){return this.F.rFern()}waffeHinten(){return this.F.waffeHinten()}lang(){return this.nk?1:this.F.lang}
 haende(o){this.beineZu();if(this.nk)this.roh={main:{...o.main},off:{...o.off}};return this.nk?this.haendeNK(o):this.F.haende(o)}
 // Mit natürlichen Bewegungen (natur/) stehen die Hände schon richtig: Der Maler liest sie nur. Nur eine Hand, die locker unten hängt, geht mit ihrer Schulter mit, stufenlos. Reicht der Arm nicht, dreht sich die Schulter vor
 haendeNK(o){const F=this.F,{chest,s0,gait0,beide,schild,winkel}=o,main={...o.main},off={...o.off},wo=()=>[F.schulter('r',s0('r'),chest),F.schulter('l',s0('l'),chest)];let[r,l]=wo();
  if(!beide&&!this.back){const frei=(h,g)=>glatt((h.y-chest.y-14)/8)*(1-glatt(Math.hypot(h.x-g.x,h.y-g.y)/14)),[km,ko]=this.locker(frei(main,gait0.m),schild?0:frei(off,gait0.o)),r0=s0('r'),l0=s0('l');main.x+=(r.x-r0.x+1.5)*km;off.x+=(l.x-l0.x+1)*ko;const q=ko*glatt((off.y-l.y-19)/4)*(1-cl((this.a.moveSpeed||0)/14,0,1));off.x+=(l.x+1.6-off.x)*q;off.y+=(l.y+26.7-off.y)*q;
   const weit=()=>Math.hypot(main.x-r.x,main.y-r.y)>27.6||Math.hypot(off.x-l.x,off.y-l.y)>27.9;let t=45;while(t<88&&weit()){F.th=t=Math.min(88,t+4);[r,l]=wo()}}
  F.hand={main:{...main},off:{...off}};F.wurzel={r,l};return{main,off,winkel}}
 // Im Schlag, Block und Stoß bleibt die Hand genau, wo die Bewegung sie hat; danach wird sie über ein Zehntel Sekunde wieder locker
 locker(m,o){const a=this.a,Z=this.zustand,t=this.zeit,fest=a.swing>0||a.wind>0||a.block||a.guardTime>0||a.shieldBashTimer>0||a.kickTimer>0||a.blockFlash>0||a.pierceContact||a.practiceResponse||/parade|block|schlag|stoss|prall|kraft|konter|knien|taumel/.test(M.natur?.kern?.von?.(a)?.nun?.zug||'');let d=t-(Z.t??-9);Z.t=t;if(d<0||d>.4)d=1;const ziel=fest?0:1,s=d*(fest?16:8),v=a.swing>0?0:Z.v===undefined?ziel:Z.v+Math.max(-s,Math.min(s,ziel-Z.v));Z.v=v;return[m*v,o*v]}
 // ── Arm ── oben Schulter und Oberarm, unten Unterarm mit Hand. Der Ellbogen kommt nur aus figurTeile.ellbogen
 ellbogen(side,root,target,elbow){const e=T.ellbogen({root,target,seite:side,winkel:this.F.th,elbow,umdrehen:this.a.umdrehen});this.F.armGelenke(side,root,e,target);return e}
 arm({side,root,elbow:e,target,oben,unten,hand,flex}){const F=this.F,t=F.th,far=F.fern(side)||this.back||this.E&&this.E.T.n==='armF'||!this.E&&!this.rumpfDa,u=strich(target.x-e.x,target.y-e.y,14),ex=unten?R(target.x-u.x):R(e.x),ey=unten?R(target.y-u.y):R(e.y),rx=R(root.x),ry=R(root.y),v=strich(ex-root.x,ey-root.y,14),fl=R(flex*FL),bg=R(T.beuge(side,t,this.a.umdrehen)*4),nah=R(F.nah(side)*4),tg=side==='r'?this.thGrob():(540-this.thGrob())%360/* gleiche Beuge wie links */,pal=this.pal('a',nah,far),stk=[],C=this.C,kA=this.kA,L=this.letzte,x=((bg+4)*4+fl)*4+(far?1:0)+(hand?2:0),I=side==='l'?4:5;
  if(oben)stk.push(gleich(L,I,v.a,v.l,x)||merke(L,I,v.a,v.l,x,hole(this,SCHL.oberarm(kA,far,this.tuch,bg,fl,v.a,v.l),()=>MALE.oberarm(C,far,bg===4?45:tg,fl/FL,v.a,v.l),()=>nachbar(v,(a,l,d)=>SCHL.oberarm(kA+d,far,this.tuch,bg,fl,a,l))||nachbar(v,(a,l,d)=>SCHL.oberarm(kA+d,far,this.tuch,bg,1,a,l)))),rx,ry,pal);
  if(unten)stk.push(gleich(L,2+I,u.a,u.l,x)||merke(L,2+I,u.a,u.l,x,hole(this,SCHL.unterarm(kA,far,bg,hand,u.a,u.l),()=>MALE.unterarm(C,far,bg===4?45:tg,hand,u.a,u.l),()=>nachbar(u,(a,l,d)=>SCHL.unterarm(kA+d,far,bg,hand,a,l)))),ex,ey,pal);
  if(stk.length)this.lege({stk,fern:far,falte:oben&&unten&&fl>0,tuch:this.tuch&&far&&!this.rumpfDa?tuchTief(this.cloth):0})}
 faust(p){const F=this.F,h=F.hand,s=h&&Math.hypot(p.x-h.off.x,p.y-h.off.y)<Math.hypot(p.x-h.main.x,p.y-h.main.y)?'l':'r',far=F.fern(s),nah=R(F.nah(s)*4);if(far&&F.zeigtRuecken())return;this.lege({stk:[hole(this,'h'+(far?'f':'n'),()=>{const G=this.maler(this.F.th);G.hand=h;G.faust({x:0,y:-50});return G.lagen[0]?stueck(G.lagen[0],0,-50):null}),R(p.x),R(p.y),this.pal('a',nah,far)],fern:far})}
 // ── Rumpf ── oben Hals, Brust, Bauch; unten Hüfte, Gurt und Rock. Im Kampf liegt das vordere Bein dazwischen
 rumpf(o){const F=this.F,t=this.thGrob(),sx=R(o.chest.x-o.pelvis.x),sy=R(o.chest.y),lean=R(sx/2)*2,cy=R(sy/2)*2/* grob gemerkt, der Rest nur verschoben: höchstens einen Punkt */,px=R(o.pelvis.x),hx=cl(R(o.head.x-o.chest.x),-10,12),hy=cl(R(o.head.y)-sy,-20,-8),heb={r:R(F.gehoben('r')),l:R(F.gehoben('l'))},eins=(L=lean,C=cy,a=heb.r,b=heb.l,W=t)=>SCHL_R(this.kR,W,L,C,a,b);
  this.rumpfDa=true;const pal=this.pal('r',0,false);if(this.um&&this.E&&!this.back)this.in('hinten',()=>this.umhang(false));
  // Rock: so breit, dass beide Schenkel darunter bleiben. Der Schlüssel ist, wie weit sie in der untersten Zeile ausschlagen
  const w=y=>{let l=0,r=0;for(const s in F.beinM){const b=F.beinM[s],f=(y-b.hip.y)/((b.knee.y-b.hip.y)||1);if(f>=0&&f<=1){const x=b.hip.x+(b.knee.x-b.hip.x)*f-px;if(x<l)l=x;if(x>r)r=x}}return[Math.max(-15,Math.floor(l/3)*3),Math.min(15,Math.ceil(r/3)*3)]},k=this.nackt?[]:w(-18),t15=t>45&&t<90?R((t-45)/21.5)*21.5+45:t,zwei=(q=k,W=t15)=>SCHL_S(this.kR,W,q);
  const C=this.C,wb=this.frau,male=nur=>nur==='oben'?MALE.rumpf(C,this.S,wb,this.mt,t,lean,cy,heb):MALE.rock(C,this.S,wb,this.mt,t15,k);
  this.lege({stk:[...(o.hals?[hole(this,'n'+hx+','+hy,()=>hals(hx,hy),()=>null),px+sx,sy,pal]:[]),hole(this,eins(),()=>male('oben'),()=>erstes([eins(lean,cy,1,1),eins(lean,cy,0,0),eins(lean,cy,0,1),eins(lean,cy,1,0),eins(lean+2),eins(lean-2),eins(lean,cy+2),eins(lean,cy-2),eins(lean,cy,heb.r,heb.l,t-WINKEL),eins(lean,cy,heb.r,heb.l,t+WINKEL),eins(lean+2,cy+2),eins(lean-2,cy+2),eins(lean+2,cy-2),eins(lean-2,cy-2),eins(lean,cy,1-heb.r,heb.l,t-WINKEL),eins(lean,cy,heb.r,1-heb.l,t+WINKEL)])),px+sx-lean,sy-cy,pal],bis:-28,streifen:true});
  this.rockTeil=()=>this.lege({stk:[hole(this,zwei(),()=>male('unten'),()=>erstes([...k.flatMap((v,i)=>[3,-3].map(d=>zwei(k.map((z,j)=>j===i?z+d:z)))),zwei(k,t15-21.5),zwei(k,t15+21.5)])),px,0,pal],bis:-28})}
 rock(){this.rockTeil?.();this.rockTeil=null;if(this.um&&!this.back)this.in('mantel',()=>this.umhang(true))}
}
const TT=new Map(),tuchTief=c=>{let v=TT.get(c);if(v===undefined)TT.set(c,v=T.zahl(T.dunkel(T.dunkel(c,.36),.27)));return v};/* Ärmelsaum des hinteren Arms */
M.koerperNeu={aus:false,
 // Wer trägt schon den neuen Körper? Alles andere malt arena.js wie bisher
 passt(a,armor){const g=a.g;return!this.aus&&!a.rex&&!a.trader&&!a.lanista&&!a.bodyView&&!a.forgeWorker&&!g.bisected&&!a.splitPiece&&!a.charred&&!M.grom?.is(g)&&!g.body.belly.missing&&!g.body.chest.missing&&armor.every(i=>i.def==='helm')},
 fuer(a,p){uhr++;return this.passt(a,p.armor)?new Zeichner(a,a.g,p):null},
 // Für natur/ebenen.js: Feld holen und zurückgeben, Hülle und Kasten einer Lage
 feld,weg,huelle,
 schluessel:()=>[...speicher.keys()],bild(){neuBild=0},/* nur für tests/pk2b.cjs */grenze(n){GRENZE=n},hart(j){hart=j},farben:(art,...q)=>{const F=[];PALETTE[art](...q)(F);return Uint32Array.from({length:256},(_,i)=>F[i]?T.zahl(F[i]):0)},stand:()=>({...S,teile:speicher.size,MB:+(S.bytes/1e6).toFixed(2),felder:POOL.length}),leeren(){speicher.clear();S.bytes=0;for(const k in S)S[k]=0}};
})();
