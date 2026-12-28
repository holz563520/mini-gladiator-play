// WAS DIE DATEI TUT: PK4 (KOERPER_FAHRPLAN.md): Wunden, Narben, Verbände, Schienen, Stümpfe, Blut und steckende Pfeile auf dem neuen Körper, nur mit ?pk=1. MG.koerperWunden, vor maler.js laden.
// So geht es: Jede Wunde ist eine Punktliste im Raster der Figur. Sie nennt die Lage (Arm, Bein, Rumpf, Rock), auf der sie sitzt; maler.js malt jeden Punkt nur dort, wo diese Lage zu sehen ist (Feld.male).
// Darum hängt nie etwas neben dem Körper, und was darüber liegt (Arm, Bein, Umhang), verdeckt die Wunde von selbst. Der Ort wird am gemalten Knochen gemessen: Die Wunde wandert mit dem Gelenk.
// Heilstufen (stufe, bruchStufe, stumpfStufe): frisch am Tag des Kampfs · Schorf · Narbe; Bruch: frisch · Schiene · Verband; Stumpf: blutig · 14 Tage Verband · verheilt.
// Pfeile sind eigene kleine Teile mit Umriss, Richtung aus FS58 (natur/treffer.js). Nur Bild: liest den Kämpfer, ändert nichts an ihm, verbraucht keinen Zufall.
(()=>{'use strict';const M=window.MG,T=M&&M.figurTeile;if(!T)return;
const R=Math.round,cl=(v,a,b)=>v<a?a:v>b?b:v,RAD=Math.PI/180,FB=160;/* Breite des Felds in maler.js */
// ══════ Farben ══════ wenige klare Flächen, dieselben Töne wie die Wunden am runden Kopf (KR4)
const C={tief:'#2a0b0c',dunkel:'#5a1a18',rot:'#8f2a22',hell:'#b8402f',fleisch:'#b0564a',rand:'#cc8e75',knochen:'#e6dcc0',knochenS:'#b9ab8c',schorf:'#5b2a21',schorfH:'#7a3d2e',hi:'#f0e4c3',li:'#d8cdaa',lo:'#b9ab88',sa:'#a89a76',fleck:'#965346',fleckH:'#b2705b',holz:'#8a6238',holzS:'#5f4126',kohle:'#17110e',glut:'#d35b2e'};
const STUMPFTAGE=14/* so lange trägt der Stumpf einen Verband, wie HEAL_DAYS in gangarten.js */,HEIL=.3/* Rüstung mit mehr als 30 % Haltbarkeit ist heil, darunter zeigt PK3a einen Riss */;
const streu=(s,n)=>{let h=2166136261^n;s=String(s);for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return((h^h>>>15)>>>0)/4294967296};

// ══════ Heilstufen ══════
// Ausgeheilt ist ein Teil, wenn es seine eigene Grenze erreicht: bleibender Schaden (chronic) senkt sie. arena.js fragt fest nach 90, darum blieb dort eine Wunde nach „Zertrümmert“ (höchstens 82) für immer offen
const grenze=p=>Math.min(90,100-(p.chronic||0)),offen=p=>p.hp<grenze(p)-.01&&!!p.wounds?.length;
const frisch=(p,w)=>{const b=M.s?.battle;return p.bleed>0||!w||w.day==null||w.day>=(M.s?.day??0)||!!b&&w.fight===b.id};
// Bruch: Anteil der Heilzeit, der noch fehlt. data.js kürzt lange Brüche auf 60, darum zählt höchstens 60 als Ganzes
function bruchStufe(p){const f=p.fracture;if(!f)return null;const g=Math.min(60,f.total||(f.severe?42:21)),q=(f.days??g)/g;return q>=1?'frisch':q>.25?'schiene':'verband'}
function stumpfStufe(a,g,id){const p=g.body[id],s=g.scars?.find(s=>s.part===id&&/amputation/i.test(s.reason||'')),tag=s?.day??p?.wounds?.[0]?.day,d=tag==null?null:(M.s?.day??0)-tag;if(g.stump==='blood')return'blut';if(d!=null&&d>=STUMPFTAGE)return'heil';return g.stump||a.dressings?.[id]||d>0?'verband':'blut'}
// Art der Wunde aus dem Namen der Verletzung oder aus dem Treffer (hit-contact.js)
const art=t=>{t=String(t||'').toLowerCase();return/brand|verbrann|verbrüh|glut/.test(t)?'brand':/biss/.test(t)?'biss':/stich|durchstoch|pfeil/.test(t)?'stich':/schürf/.test(t)?'schuerf':/prell|stump|quetsch|erschütter|bluterguss|gelenk/.test(t)?'prellung':/zertr|trümmer/.test(t)?'krater':'schnitt'};
const TREFFER={schnitt:'schnitt',kerbe:'kerbe',hack:'hack',stich:'stich',loch:'stich',dreiloch:'dreiloch',prellung:'prellung',quetsch:'prellung',krater:'krater'};

// ══════ Muster ══════ s quer, u längs, gemessen von der Mitte der Wunde; w Winkel der Klinge, g Größe .7..2. Rückgabe Farbe oder nichts. H = Hauttöne des Manns
const quer=(s,u,w)=>{const c=Math.cos(w),n=Math.sin(w);return[s*c+u*n,-s*n+u*c]};
const MUSTER={
 schnitt(s,u,w,g){const[l,d]=quer(s,u,w),h=2+g*1.1,a=Math.abs(l);return a>h+.6?0:d>=-.5&&d<.5?a<h-.6?C.tief:C.rot:d>=.5&&d<1.5&&a<h-.4?C.hell:d<-.5&&d>=-1.5&&a<h-1.6?C.rand:0},
 kerbe(s,u,w,g){const[l,d]=quer(s,u,w),h=2.4+g*1.2,a=Math.abs(l);if(a>h+.6)return 0;if(Math.abs(d)<1)return a<h-1?(g>1.4&&a<1&&d<0?C.knochen:C.tief):C.rot;return Math.abs(d)<2&&a<h-.8?(d<0?C.fleisch:C.rot):0},
 hack(s,u,w,g){const[l,d]=quer(s,u,w),h=2.6+g,q=Math.abs(l)/h+Math.abs(d)/2.6;return q<.5?(g>1.4&&Math.abs(l)<1&&Math.abs(d)<1?C.knochen:C.tief):q<1.05?(d<0?C.fleisch:C.rot):0},
 stich(s,u,w,g){const q=Math.max(Math.abs(s-.5),Math.abs(u-.5));return q<1?C.tief:q<2&&Math.abs(s-.5)+Math.abs(u-.5)<2.6?(u<0?C.rand:C.rot):0},
 dreiloch(s,u){for(const k of[-3,0,3])if(Math.abs(s-k)<1){if(u>=0&&u<2)return C.tief;if(u>=-1&&u<0)return C.rand;if(u>=2&&u<3)return C.rot}return 0},
 biss(s,u){for(const k of[-2,1])for(const j of[-2,2])if(s>=k&&s<k+2&&u>=j-1&&u<j+1)return u<j?C.tief:C.rot;return 0},
 schuerf(s,u,w){const[l,d]=quer(s,u,.35);return Math.abs(l)<3.4&&Math.abs(d)<2.6?((R(d)+9)%2?C.fleisch:0):0},
 prellung(s,u,w,g,H){const r=2.2+g*.7,q=(s*s+u*u*.7)/(r*r);return q<.35?H.blau2:q<=1.05?H.blau:0},
 krater(s,u,w,g,H){const r=2.4+g*.6,q=(s*s+u*u*.8)/(r*r);if(q<.45)return s>-1.2&&s<.9&&u>-2.2&&u<1.4?(s<0?C.knochen:C.knochenS):C.tief;return q<.8?C.rot:q<=1.25?H.blau:0},
 brand(s,u,w,g){const r=3.4+g*.5+(s>0?.6:-.3)*(u>0?1:-1),q=Math.hypot(s,u*.85);if(q>r)return 0;if(q>r-1.1)return'#5a2f26';return s>=-1&&s<1&&u>=-2&&u<0?'#e39a78':'#b04a36'},
 // Alles, was heilt
 schorf(s,u,w,g){const[l,d]=quer(s,u,w),h=2+g*1.1;return Math.abs(l)<h&&d>=-.5&&d<1.5?(d<.5?C.schorf:Math.abs(l)<h-1?C.schorfH:0):0},
 altblau(s,u,w,g,H){const r=2+g*.6;return(s*s+u*u*.7)/(r*r)<=1?H.gelb:0},
 narbe(s,u,w,g,H){const[l,d]=quer(s,u,w);return Math.abs(l)<3.2?(d>=-.5&&d<.5?H.narbe:d>=.5&&d<1.5&&Math.abs(l)<2.4?H.narbeS:0):0},
 // Bluterguss am Bruch: der Knochen steht unter der Haut heraus
 bruch(s,u,w,g,H){const q=(s*s)/9+(u*u)/12;return q>1.05?0:u>=-1&&u<0&&s>=-1&&s<2?H.licht:u>=0&&u<2&&s>=-1&&s<2?H.blau2:H.blau}};
const HEILT={prellung:'altblau',krater:'altblau',bruch:'altblau'};
// Verband: u längs. halb = halbe Breite des Verbands
const binde=(s,u,halb)=>u<-halb||u>halb?0:u<-halb+1?C.hi:u>halb-1?C.sa:(R(u-s*.45)+60)%4===0?C.lo:C.li;

// ══════ Pfeile ══════ ein Teil je Art, Länge und Richtung (alle 2 Grad), Spitze bei 0,0 im Fleisch
const PFEIL=new Map(),PFARBEN={1:C.rot,2:'#b08a50',3:'#efe7d0',4:'#b5402f',5:'#3a2a1a',6:'#8a6236',7:'#a5713f',8:'#6e4526',9:'#9aa39b',10:'#dfe4d2',11:'#7a5232'};let PPAL=null;
const palette=()=>PPAL||(PPAL=Uint32Array.from({length:256},(_,i)=>PFARBEN[i]?T.zahl(PFARBEN[i]):0));
function ausPunkten(P){const da=new Set(P.keys()),rd=new Set();let x0=99,y0=199,x1=-99,y1=-199;const off=new Int32Array(P.size),nr=new Uint8Array(P.size);let k=0;for(const[i,f]of P){off[k]=i;nr[k++]=f;for(const d of[-1,1,-FB,FB])if(!da.has(i+d))rd.add(i+d)}for(const i of rd){const y=Math.floor((i+FB/2)/FB),x=i-y*FB;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}return{off,nr,rand:Int32Array.from(rd),falte:null,x0,y0,x1,y1,huelle:null,zuletzt:1,bytes:0}}
function pfeilTeil(bolzen,L,w){const g=((R(w/RAD/2)*2)%360+360)%360,k=(bolzen?'b':'p')+R(L)+','+g;let q=PFEIL.get(k);if(q)return q;L=R(L);const c=Math.cos(g*RAD),n=Math.sin(g*RAD),P=new Map(),set=(t,s,f)=>P.set(R(t*n+s*c)*FB+R(t*c-s*n),f),F=bolzen?3.5:5,V=bolzen?1.3:1.9;
 for(let t=L-F;t<=L;t+=.5)for(let s=.7;s<=V*(t<L-F+1.5?.6:1);s+=.5){set(t,-s,bolzen?7:3);set(t,s,bolzen?8:4)}for(let t=0;t<=L;t+=.5)set(t,0,t<1.5?1:t>L-1?5:bolzen?6:2);
 q=ausPunkten(P);if(PFEIL.size>400)PFEIL.clear();PFEIL.set(k,q);return q}
const STECKT={neck:[1,.5,3],chest:[-3,3,11],belly:[-2.5,2.5,9],s:[2,1.5],ua:[1,2.5],fa:[1,2.5],h:[1,.5],t:[1.5,4],sh:[1,3.5],f:[1,.3]};/* STUCK_AT in arena.js */

// ══════ Wunden eines Manns in einem Bild ══════ Z = Zeichner aus maler.js
const GEMERKT=new WeakMap(),HAUT=new Map(),ZAHL=new Map(),FERN=new Map();/* fertige Farbzahlen, vorn und am hinteren Glied */const farbzahl=(c,f)=>{const K=f?FERN:ZAHL;let v=K.get(c);if(v===undefined){if(K.size>2000)K.clear();K.set(c,v=T.zahl(f?T.dunkel(c,.2):c))}return v};
class Wunden{
 constructor(Z,armor){this.Z=Z;this.a=Z.a;this.g=Z.g;this.armor=armor||[];this.G={}/* gemalte Glieder: {p, q, L} */;this.rumpf=null;this.rock=null;this.H=null;this.unten=null}
 // Hauttöne für Prellung und Narbe
 get haut(){if(this.H)return this.H;const s=this.Z.skin,d=this.Z.shade,q=HAUT.get(s+d);if(q)return this.H=q;const H=this.H={blau:T.misch(s,'#5a2c55',.5),blau2:T.misch(s,'#43203f',.74),gelb:T.misch(s,'#7d7a35',.38),narbe:T.misch(s,'#ffe3d4',.5),narbeS:T.misch(s,d,.75),licht:T.misch(s,'#fff0d0',.22),haut:s,schatten:d};if(HAUT.size>400)HAUT.clear();HAUT.set(s+d,H);return H}
 // Wohin fließt Blut? Nach unten im Bild, auch wenn er liegt: acht Richtungen in der Figur
 get schwer(){if(this.unten)return this.unten;const c=this.Z.ctx(),m=c.istEbenen?{b:c.st[1],d:c.st[3]}:c.getTransform(),w=R(Math.atan2(m.d,m.b)/(Math.PI/4))*Math.PI/4;return this.unten=[Math.cos(w),Math.sin(w)]}
 glied(id,p,q,L,fern){this.G[id]={p,q,L,fern}}
 deckt(id){for(const i of this.armor)if(i.def!=='helm'&&i.def!=='belt'&&M.definition(i)?.parts?.includes(id))return i.modell&&M.modellRuestung?.(i)?.haut?.(i)?null/* Arsenal-Satz, der dort Haut zeigt */:i;return null}
 // Ist an der Stelle Körper dieser Lagen?
 drin(LL,x,y){for(const L of LL){if(!L)continue;const K=L.stk;for(let s=0;s<K.length;s+=4){const q=K[s];if(!q.menge)q.menge=new Set(q.off);const u=x-K[s+1],v=y-K[s+2];if(u>=q.x0&&u<=q.x1&&(!L.zeilen||y>=L.zeilen[0]&&y<=L.zeilen[1])&&q.menge.has(v*FB+u))return true}}return false}
 // Nächster Punkt auf dem Körper, höchstens weit Punkte entfernt
 auf(LL,x,y,weit=9){x=R(x);y=R(y);if(this.drin(LL,x,y))return[x,y];for(let r=1;r<=weit;r++){let b=null,bd=1e9;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;const d=i*i+j*j;if(d<bd&&this.drin(LL,x+i,y+j)){bd=d;b=[x+i,y+j]}}if(b)return b}return null}
 // Lagen, auf denen ein Teil sitzt
 lagen(id){return/^(chest|belly|neck)$/.test(id)?[this.rumpf,this.rock]:[this.G[id]?.L]}
 // Punktliste ablegen: P = [x, y, Farbe, …]
 lege(LL,P,fern){if(P.length)this.zeige(LL,this.packe(P,fern,0,0),0,0)}
 packe(P,fern,dx,dy){const n=P.length/3,x=new Int16Array(n),y=new Int16Array(n),c=new Uint32Array(n);for(let i=0,k=0;i<n;i++,k+=3){x[i]=P[k]-dx;y[i]=P[k+1]-dy;c[i]=farbzahl(P[k+2],fern)}return{x,y,c}}
 zeige(LL,q,dx,dy){for(const L of LL)if(L)this.Z.in(L.teil||'rumpf',()=>this.Z.lege({stk:[],male:{x:q.x,y:q.y,c:q.c,dx,dy,auf:L}}))}
 // Muster um den Punkt (cx, cy); ux, uy = Richtung des Glieds
 muster(P,cx,cy,ux,uy,r,f){cx=R(cx);cy=R(cy);for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const c=f(x*uy-y*ux,x*ux+y*uy);if(c)P.push(cx+x,cy+y,c)}}
 // Blutspur: oben zwei Punkte breit, läuft aus. Ein heller Tropfen wandert mit, solange er lebt und blutet
 spur(P,x,y,n,lebt,i=0){const[gx,gy]=this.schwer,sx=Math.abs(gx)>.5&&Math.abs(gy)>.5?1:R(Math.abs(gy)),sy=sx?0:1,t=lebt?Math.floor((this.Z.zeit*5+i*3+(this.a.seed||0))%(n+3)):-9;x=R(x);y=R(y);for(let k=1;k<=n;k++){const X=x+R(gx*k),Y=y+R(gy*k);P.push(X,Y,k===t||k===t+1?C.hell:C.rot);if(k<n*.55)P.push(X+sx,Y+sy,C.rot)}}
 // Mitte und Richtung eines Teils
 ort(id){const Z=this.Z,B=Z.brustM;if(id==='chest')return{x:B.x+1,y:B.y+7,ux:0,uy:1,l:12,b:5};if(id==='belly')return{x:B.px+(B.x-B.px)*.3,y:-36,ux:0,uy:1,l:5,b:5};if(id==='neck')return{x:B.x+(B.hx-B.x)*.5,y:B.y-6,ux:0,uy:1,l:3,b:2};
  const G=this.G[id];if(!G)return null;const dx=G.q.x-G.p.x,dy=G.q.y-G.p.y,l=Math.hypot(dx,dy),k=id.slice(1);if(l<1)return{x:G.p.x,y:G.p.y,ux:0,uy:1,l:k==='f'?2:3,b:2,fern:G.fern};return{x:(G.p.x+G.q.x)/2,y:(G.p.y+G.q.y)/2,ux:dx/l,uy:dy/l,l,b:2,fern:G.fern,G}}

 // ── Ein Körperteil ── gibt true zurück, wenn hier alles gemalt ist (dann malt arena.js nichts mehr)
 teil(id){if(id==='chest'){this.schnitte();this.eins('neck');this.kehle()}else if(id==='neck')return true;this.eins(id);return true}
 eins(id){const a=this.a,g=this.g,p=g.body[id];if(!p||p.missing||a._sfNoMarks)return;/* heil: sofort weiter */const T0=this.treffer(id);if(!T0&&!(p.bleed>0)&&!p.fracture&&!p.internal&&!a.bloodMarks?.[id]&&!a.dressings?.[id]&&!a.embedded?.length&&!(p.wounds?.length&&offen(p))&&!this.narbeZuSehen(id))return;const LL=this.lagen(id);if(!LL.some(Boolean))return;const O=this.ort(id);if(!O)return;
  const pfeile=a.embedded?.length?a.embedded.filter(v=>v.part===id):null,it=this.deckt(id),P=[];if(a.charred){if(pfeile?.length)this.pfeile(id,O,LL,pfeile,false);return}
  if(it&&!(it.maxDurability>0&&it.durability/it.maxDurability<HEIL)){/* heile Rüstung: die Wunde sieht man nicht. Beulen, Kratzer und Blut auf ihr malt maler.js (PK3a, stempeln) */}
  else{/* Die fertige Punktliste bleibt gemerkt, bis sich Wunde, Lage des Glieds oder der Tropfen ändern; sonst wird sie nur verschoben */const blut=a.bloodMarks?.[id],verb=a.dressings?.[id];{const G=O.G,B=this.Z.brustM,ox=G?G.p.x:id.length===2?O.x:B.x,oy=G?G.p.y:id.length===2?O.y:B.y,sw=this.schwer,w=p.wounds?.[0],f=p.fracture;
    // Kennung als eine Zahl: ändert sie sich, wird neu gerechnet
    let key=17;const z=v=>{key=Math.imul(key^(v|0),16777619)^key>>>15},r=id.length===2?0:1;if(G){z(G.q.x-ox);z(G.q.y-oy)}else if(r){z(B.px-ox);z(B.hx-ox)}z((O.fern?1:0)+(blut?2:0)+(verb?4:0)+(it?8:0)+(p.internal?16:0)+(f?32:0)+(f?.crushed?64:0)+(g.dead?128:0)+(this.Z.nackt?256:0)+(this.Z.back?512:0)+(verb&&this.Z.zeigtRuecken()?1024:0));z(p.hp*4);z(p.chronic||0);z((p.bleed||0)*2);z(p.deepStabs||0);if(f)z(f.days*8);if(w){z(w.type.length*256+w.type.charCodeAt(0));z(w.type.charCodeAt(1));z(w.day)}if(T0){z(T0.length);z(T0[T0.length-1].ang*1e6)}z(g.scars?.length||0);z(sw[0]*2);z(sw[1]*2);if(p.bleed>0&&!g.dead)z(this.Z.zeit*5+(a.seed||0));z(M.s?.day);z(M.s?.battle?1:0);
    let K=GEMERKT.get(g);if(!K)GEMERKT.set(g,K={});let q=K[id];if(!q||q.key!==key||q.H!==this.haut){this.haut1(P,id,p,O,!!it&&(it.durability>0||!G)/* vom zerbrochenen Schutz an Arm und Bein bleibt nur Haut */);q=K[id]=this.packe(P,O.fern,ox,oy);q.key=key;q.H=this.haut}
    if(q.x.length){M.layerTap?.('wound');this.zeige(LL,q,ox,oy);M.layerTap?.()}}}
  if(pfeile?.length){M.layerTap?.('arrow');this.pfeile(id,O,LL,pfeile,!it);M.layerTap?.()}}
 treffer(id){let L=this.tr;if(L===undefined){const H=M.hitContact,b=M.s?.battle;L=H?.active&&b&&H.marksOf?.(this.g)||null;this.tr=L=L&&L.bid===b.id?L:null}return L&&L[id]?.length?L[id]:null}
 // riss: die Rüstung ist aufgerissen, die Wunde schaut nur durch das Loch
 haut1(P,id,p,O,riss){const a=this.a,g=this.g,H=this.haut,k=id.slice(1),rumpf=/^(chest|belly|neck)$/.test(id),verb=!!a.dressings?.[id],br=bruchStufe(p),W=offen(p)?p.wounds:null,T0=this.treffer(id),lebt=!g.dead,stoff=!this.Z.nackt&&/^(chest|belly|.s|.t|.f)$/.test(id);
  if(verb||br&&br!=='frisch'){this.verband(P,id,O,br==='schiene'&&!rumpf&&!/^(s|h|f)$/.test(k),p);return}
  const male=(kind,m={})=>{const w=m.ang??(streu(g.id+id,3)-.5)*1.6+.5,gr=cl(m.size??(p.hp<40?1.7:1.1),.7,2),au=(m.u??(streu(g.id+id,2)-.5)*.4)*Math.min(12,O.l),av=(m.v??(streu(g.id+id,1)-.5)*.4)*O.b*(rumpf?2:1),X=O.x+O.ux*au+O.uy*av,Y=O.y+O.uy*au-O.ux*av,f=MUSTER[kind];if(!f)return null;
   if(riss)this.muster(P,X,Y,O.ux,O.uy,5,(s,u)=>{/* länglicher Riss mit Zacken in Richtung der Wunde, darin Haut und Wunde */const[l,d]=quer(s,u,w),q=Math.abs(l)/4.6+Math.abs(d)/2.7+((R(l)+20)%3===0?.14:0);return q<.8?f(s,u,w,gr,H)||H.schatten:q<1.08?'#1d1b18':0});else this.muster(P,X,Y,O.ux,O.uy,6,(s,u)=>f(s,u,w,gr,H));return[X,Y]};
  const blutet=p.bleed>0,fl=!!a.bloodMarks?.[id];let z=null,stumpf=true;
  if(fl&&!T0){/* Spritzer: zwei Flecken */const v=streu(g.id+id,5);this.muster(P,O.x+(rumpf?-3:0),O.y-1,0,1,3,(s,u)=>s*s/5+u*u/3<1?C.dunkel:0);this.muster(P,O.x+(rumpf?2:1),O.y+2+v*2,0,1,2,(s,u)=>s*s+u*u<2.3?C.rot:0)}
  if(br==='frisch')z=male(p.fracture.crushed||p.fracture.severe&&p.hp<35?'krater':stoff?'':'bruch',{size:1.5,u:0,v:0})||z,stumpf=!(p.fracture.crushed||p.fracture.severe&&p.hp<35);
  if(T0)for(const m of T0){const kind=TREFFER[m.kind]||'schnitt',q=male(kind,m);if(kind!=='prellung'){z=q;stumpf=false}else z=z||q}
  else if(W&&!br){const w=W[0],n=art(w.type),neu=frisch(p,w);if(neu){z=male(n);stumpf=n==='prellung'}else male(HEILT[n]||(stoff?'':'schorf'))}
  if(!W&&!br&&!T0&&!blutet&&!fl&&!p.internal&&!riss&&this.narbeZuSehen(id))male('narbe',{u:/ua$/.test(id)&&this.Z.tuch?.55:undefined});
  if(p.internal&&!T0&&!stoff&&!br)male('prellung',{size:2});
  if(p.deepStabs>0&&blutet&&!T0&&art(W?.[0]?.type)!=='stich')z=male('stich',{u:.3,v:.3})||z,stumpf=false;
  if(blutet||z&&!stumpf){const s=z||[O.x,O.y],n=blutet?Math.min(rumpf?11:9,3+R(p.bleed*.7)):3;this.spur(P,s[0],s[1]+(z?1:0),n,blutet&&lebt);if(blutet&&p.deepStabs>1)this.spur(P,s[0]-2,s[1],R(n*.6),lebt,2);if(!z)P.push(R(s[0]),R(s[1]),C.tief,R(s[0])+1,R(s[1]),C.tief)}}
 // Kleidung verdeckt Narben, auch der kurze Ärmel
 narbeZuSehen(id){if(!this.g.scars?.length||!this.g.scars.some(s=>s.part===id&&!/amputation/i.test(s.reason||'')))return false;return this.Z.nackt||!(/^(chest|belly|.t|.f)$/.test(id)||/^.s$/.test(id)&&this.Z.tuch)}
 // ── Verband und Schiene ──
 verband(P,id,O,schiene,p){const nass=p.bleed>0||frisch(p,p.wounds?.[0])&&p.wounds?.length&&p.hp<60,k=id.slice(1),fleck=(x,y)=>{if(nass)this.muster(P,x,y,O.ux,O.uy,2,(s,u)=>s>=-1&&s<2&&u>=-1&&u<1?(s<1&&u<0?C.fleckH:C.fleck):0)};
  if(id==='chest'){const y0=R(O.y);for(let y=-3;y<=3;y++)for(let x=-16;x<=16;x++)P.push(R(O.x)+x,y0+y,binde(x,y,3));/* Gurt über die Schulter */for(let i=0;i<=9;i++)for(let j=0;j<3;j++)P.push(R(O.x)-9+i+(this.Z.zeigtRuecken()?9:0),y0-12+i+j,j===0?C.hi:j===2?C.sa:C.li);fleck(O.x+1,O.y);return}
  if(id==='belly'){for(let y=-3;y<=2;y++)for(let x=-16;x<=16;x++)P.push(R(O.x)+x,R(O.y)+y,binde(x,y+.5,2.5));fleck(O.x+1,O.y);return}
  if(id==='neck'){for(let y=-1;y<=2;y++)for(let x=-6;x<=6;x++)P.push(R(O.x)+x,R(O.y)+y,y<0?C.hi:y>1?C.sa:C.li);fleck(O.x,O.y);return}
  if(k==='s'){this.muster(P,O.x,O.y,0,1,6,(s,u)=>s*s+(u-1)*(u-1)<31?binde(s,u,5):0);fleck(O.x,O.y+1);return}
  if(k==='h'||k==='f'){this.muster(P,O.x,O.y,O.ux,O.uy,6,(s,u)=>k==='f'?(u>-4&&u<1.5?((R(s)+30)%4===0?C.lo:u<-2?C.hi:C.li):0):binde(s,u,3));fleck(O.x,O.y);return}
  const h=schiene?Math.min(7,O.l/2-1):4;if(schiene){/* zwei Hölzer außen am Glied, drei Bänder darum */this.muster(P,O.x,O.y,O.ux,O.uy,9,(s,u)=>{if(Math.abs(s)>6||Math.abs(u)>h)return 0;const b=Math.min(Math.abs(u),Math.abs(u-h+1.5),Math.abs(u+h-1.5));if(b<1)return u-Math.floor(u)<.5?C.li:C.hi;return Math.abs(s)>=1.5?(s<0?C.holzS:C.holz):0})}
  else this.muster(P,O.x,O.y,O.ux,O.uy,8,(s,u)=>Math.abs(s)>6.5?0:binde(s,u,h));fleck(O.x,O.y)}
 // ── Stümpfe ── am Ende des Glieds, das noch da ist. weg = Teil, das fehlt
 stumpf(id,weg){const G=this.G[id];if(!G||this.a._sfNoMarks||this.a.charred)return;const st=stumpfStufe(this.a,this.g,weg),dx=G.q.x-G.p.x,dy=G.q.y-G.p.y,l=Math.hypot(dx,dy)||1,H=this.haut,P=[];M.layerTap?.('wound');
  this.muster(P,G.q.x,G.q.y,dx/l,dy/l,9,(s,u)=>{if(Math.abs(s)>7)return 0;if(st==='verband')return u<-5||u>5?0:u<-4?C.hi:u>=0&&s>-1.5&&s<1.5?(u<1?C.fleck:C.fleckH):(R(u-s*.5)+60)%3===0?C.lo:C.li;if(st==='heil')return u<0?0:Math.abs(s)<1?H.narbeS:u<1?H.narbe:0;
   if(u<-1)return u>-2-2*(((R(s)+20)*7)%3)&&u>-6?C.rot:0;return u<0?C.dunkel:Math.abs(s)<1.1?u<2?C.knochen:C.knochenS:C.fleisch});this.lege([G.L],P,G.fern);M.layerTap?.()}
 // Was am Rumpf fehlt: Arm ab der Schulter, Bein ab der Hüfte, Kopf, der ganze Unterleib
 schnitte(){const a=this.a,b=this.g.body,Z=this.Z,B=Z.brustM,LL=[this.rumpf,this.rock],P=[];if(a._sfNoMarks)return;const H=this.haut;
  for(const s of['l','r']){const w=b[s+'s'].missing?s+'s':b[s+'ua'].missing?s+'ua':null,r=Z.F.wurzel?.[s];if(w&&r&&a.splitPiece!=='lower'){const st=stumpfStufe(a,this.g,w),c=this.auf(LL,r.x,r.y+2,12);if(c){const v=r.x<B.x?1:-1,y=R(r.y)+3;let x=c[0];while(this.drin(LL,x-v,y))x-=v;x+=v;/* sitzt am Rand, wo der Arm ansetzte */this.muster(P,x,y,0,1,6,(q,u)=>{const e=q*q+u*u*.8;if(st==='verband')return e<27?(R(u-q*v*.5)+60)%3===0?C.lo:q*v<-3?C.hi:C.li:0;if(st==='heil')return e<14?Math.abs(u-q*v*.4)<.8?H.narbeS:H.narbe:0;return e<2.2?C.knochen:e<10?C.fleisch:e<18?C.dunkel:0});if(st==='blut')this.spur(P,x,y+4,9,!this.g.dead);else if(st==='verband')P.push(x,y,C.fleck,x-1,y,C.fleck,x,y+1,C.fleckH,x-1,y+1,C.fleck)}}
   if(b[s+'t'].missing&&a.splitPiece!=='upper'){const st=stumpfStufe(a,this.g,s+'t'),x=B.px+(s==='l'?-5:5);/* unter dem Rock: nur, was durch den Stoff kommt */if(st==='blut')this.muster(P,x,-21,0,1,6,(q,u)=>q*q/14+u*u/16<1?u>0?C.rot:C.dunkel:0);else if(st==='verband'&&Z.nackt)this.muster(P,x,-22,0,1,5,(q,u)=>q*q+u*u<20?binde(q,u,4):0)}}
  if(b.head.missing&&a.splitPiece!=='lower'){const y=b.neck.missing?R(B.y)-6:null,x=R(b.neck.missing?B.x:B.hx),o=y??R(B.hy+7);for(let i=-7;i<=7;i++)for(let j=0;j<3;j++)if(j<2||(i+20)%3)P.push(x+i,o+j,j===0?Math.abs(i+.5)<1?C.knochen:C.fleisch:j===1?C.dunkel:C.rot);this.spur(P,x-2,o+2,7,false);this.spur(P,x+1,o+2,10,false)}
  if(a.splitPiece){/* Zerteilt: oben und unten dieselbe Schnittfläche, Wirbel in der Mitte */const ob=a.splitPiece==='upper',y=ob?-29:-28,v=ob?-1:1,m=R(B.px);for(let x=-18;x<=18;x++){P.push(m+x,y,Math.abs(x+.5)<2?C.knochen:C.fleisch,m+x,y+v,Math.abs(x+.5)<2?C.knochenS:C.dunkel);const n=((x+40)*7)%5;for(let i=2;i<2+n;i++)P.push(m+x,y+v*i,C.rot)}
   if(ob)for(const[x,h]of[[-5,2],[3,3]])for(let j=0;j<2;j++)for(let i=0;i<h;i++)P.push(m+x+i,y-j,j?'#c97a7a':'#e0a0a0')}
  if(P.length){M.layerTap?.('wound');this.lege(LL,P);M.layerTap?.()}}
 // Kehlschnitt: am Hals unter dem Kinn wie krKehle (KR4), das Blut läuft über den Hals auf die Brust. Der Kopf kommt später darüber
 kehle(){const a=this.a;if(!a.throatCut||this.Z.back||this.g.body.neck.missing||a._sfNoMarks||a.splitPiece==='lower')return;const X=R(this.Z.brustM.hx),Y=R(this.Z.brustM.hy),P=[];for(let x=-5;x<=5;x++)P.push(X+x,Y+10,C.tief,X+x,Y+11,C.dunkel,X+x,Y+12,C.hell);this.spur(P,X-2,Y+12,6,false);this.spur(P,X+1,Y+12,10,!this.g.dead);this.lege([this.rumpf,this.rock],P)}
 // Schnittfläche eines abgetrennten Glieds: oberste drei Zeilen
 schnittFlaeche(L,y){const P=[];let l=99,r=-99;for(let x=-12;x<=12;x++)if(this.drin([L],x,y+1)){l=Math.min(l,x);r=Math.max(r,x)}const m=l+r>>1;for(let x=-12;x<=12;x++){const k=x===m||x===m+1;P.push(x,y,k?C.knochen:C.fleisch,x,y+1,k?C.knochenS:C.fleisch,x,y+2,C.dunkel);if((x+20)*7%3===0)P.push(x,y+3,C.rot,x,y+4,C.rot)}this.lege([L],P)}
 // ── Pfeile ── Ort und Richtung wie stuckArrow in arena.js, nur im Raster
 pfeile(id,O,LL,L,loch){const Z=this.Z,a=this.a,back=Z.back,G=O.G,w0=G?Math.atan2(O.uy,O.ux)-Math.PI/2:0,c0=Math.cos(w0),n0=Math.sin(w0),c=Z.ctx(),m=c.istEbenen?{a:c.st[0],b:c.st[1],c:c.st[2],d:c.st[3]}:c.getTransform(),blick=a._blick4||{getTransform:()=>({a:m.a*c0+m.c*n0,b:m.b*c0+m.d*n0,c:m.c*c0-m.a*n0,d:m.d*c0-m.b*n0})};
  for(const v of L){const S=STECKT[id]||STECKT[id.slice(1)],R58=M.natur?.wunde?.pfeil?.(blick,a,v,back)||null,cv=Math.cos(v.von??Math.PI),front=cv<=0,dir=R58?R58.dir:front?1:-1,qu=R58?R58.quer:1-Math.abs(cv),weg=!!S[2]&&(R58?R58.weg:qu<.65&&front===back),bolzen=v.kind==='crossbow'||v.kind==='bolt',k=(v.offset||0)/4,len=(bolzen?10:S[0]<0?20.5:18)*(1-.35*qu)-(weg?bolzen?3:5:0),e=R58?R58.w-(v.angle||0)*.25:-.16-(v.angle||0)*.55+qu*.3;
   let dx=dir*Math.cos(e),dy=Math.sin(e),x=weg?0:dir*(S[0]-(bolzen&&S[0]<0?3:0))*(1-qu),y=k*S[1]-(id==='chest'?2:0);[dx,dy]=[dx*c0-dy*n0,dx*n0+dy*c0];[x,y]=[O.x+x*c0-y*n0,O.y+x*n0+y*c0];
   M.koerperWunden.probe?.push({id,dir,e,dx,dy});/* nur tests/pk4.cjs */let s=this.auf(LL,x,y,12);if(!s)continue;if(weg)for(let i=1;i<24;i++){const X=R(x+dx*i),Y=R(y+dy*i);if(this.drin(LL,X,Y))s=[X,Y];else if(i>3)break}
   if(!weg&&loch){const P=[];this.muster(P,s[0],s[1],0,1,2,(q,u)=>q>=-1&&q<2&&u>=-1&&u<2?C.rot:0);this.spur(P,s[0],s[1]+1,3+R(Math.abs(k)*3),false);this.lege(LL,P,O.fern)}
   const tl=LL[1]&&LL[1].teil||LL[0]?.teil||'rumpf';this.Z.in(tl,()=>this.Z.lege({stk:[pfeilTeil(bolzen,len,Math.atan2(dy,dx)),s[0],s[1],palette()],dunkel:true,pfeil:true}))}}
 // ── Stift für die Male aus gangarten.js ── (Durchstich, Schnitte, Würgemale, Gedärm): sammelt, was ein Mal malt, und legt es im Ganzen ab. Läge es neben dem Körper, rückt es auf das Teil
 stift(id,m){const LL=id&&!/^(chest|belly|neck|head)$/.test(id)?[this.G[id]?.L]:[this.rumpf,this.rock],P=[],W=this;let erst=null;let alt=false;const r=(x,y,w,h,c)=>{x=R(x);y=R(y);if(!erst){erst=[x+w/2,y+h/2];alt=W.Z.ctx().globalAlpha===.8/* Schorf */;}for(let j=0;j<h;j++)for(let i=0;i<w;i++)P.push(x+i,y+j,c)};
  r.fertig=()=>{if(!P.length||!LL.some(Boolean)||W.a._sfNoMarks)return;const s=W.auf(LL,erst[0],erst[1],14);if(!s)return;const dx=s[0]-R(erst[0]),dy=s[1]-R(erst[1]),f=W.G[id]?.fern;if(dx||dy)for(let k=0;k<P.length;k+=3){P[k]+=dx;P[k+1]+=dy}
   if(m==='shaft'){/* steckendes Geschoss: ragt heraus, darum ein eigenes Teil mit Umriss */const N=new Map(),F=[],pal=new Uint32Array(256);let n=0;for(let k=0;k<P.length;k+=3){let i=F.indexOf(P[k+2]);if(i<0){i=F.push(P[k+2])-1;pal[i+1]=T.zahl(P[k+2])}N.set((P[k+1]-s[1])*FB+P[k]-s[0],i+1);n++}const L=LL[1]||LL[0];W.Z.in(L.teil||'rumpf',()=>W.Z.lege({stk:[ausPunkten(N),s[0],s[1],pal],dunkel:true,pfeil:true}));return}
   /* Stich, Schnitt und Prellung im selben Muster wie die Wunden oben, der Rest wie gemalt */const heil=P[2]==='#e6b8a8',k=heil?'narbe':/^stab/.test(m)?alt?'schorf':'stich':m==='cut'?alt?'schorf':'schnitt':/^bruise(Chest|Belly|Hip|Shoulder)?$/.test(m)?'prellung':null;
   if(k){const O=W.ort(id)||W.ort('chest'),N=[];W.muster(N,s[0],s[1],O.ux,O.uy,6,(q,u)=>MUSTER[k](q,u,m==='cut'?0:.5,1.5,W.haut));if(k==='stich'||k==='schnitt')W.spur(N,s[0],s[1]+1,7,!W.g.dead);W.lege(LL,N,f);return}
   W.lege(LL,P,f)};return r}
}
M.koerperWunden={fuer:(Z,armor)=>new Wunden(Z,armor),Wunden,MUSTER,FARBEN:C,HEIL,STUMPFTAGE,bruchStufe,stumpfStufe,offen,frisch,art,pfeilTeil,probe:null};
})();
