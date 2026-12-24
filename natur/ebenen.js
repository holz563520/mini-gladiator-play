// WAS DIE DATEI TUT: FS2 (NATUERLICH_FAHRPLAN.md): Drunter und drüber als feste Rechnung, in der Figur und zwischen Figuren im Nahkampf. Nur Bild, nur im Kampffenster mit ?fs=1, aus mit ?fs2=0.
// So geht es: arena.js malt eine Figur nicht mehr auf die Fläche, sondern in den Aufzeichner (Blatt). Der sieht aus wie eine Zeichenfläche und merkt sich jeden Strich bei seinem Körperteil (ctx.teil('kopf')).
// Danach werden die Teile sortiert und erst dann wirklich gemalt. Stehen Figuren nah beieinander, kommen ihre Teile zusammen in eine Reihe.
//  · In der Figur gilt die Liste VORN (Blick zum Betrachter) oder HINTEN (Rückansicht). Hand, Waffe und Schild liegen im selben Teil wie ihr Unterarm.
//    Greift der hintere Arm vor den Körper, wird er am Ellbogen geteilt: Oberarm bleibt in armF, Unterarm und Hand kommen als foreF vor den Rumpf, bleiben aber hinter Gesicht und vorderem Arm.
//  · Zwischen zwei Figuren entscheidet wunsch(): Hände vor dem Körper des Gegners, die schlagende Hand vor allem, wer tief ist mit dem Kopf vor dem Arm des anderen, Liegende unter Stehenden, sonst die Tiefe im Feld.
//  · Gewechselt wird nur, solange sich zwei Teile nicht berühren (GEMERKT). Berührung wird aus den gemalten Strichen gerechnet (beruehrt).
// Für neue Bewegungen (FS3 und später): a.fsHand='l' = die hintere Hand schlägt · a.fsZiel='head'|'chest'|… = wohin, falls pendingStrike fehlt · a.fsSchlag=true = der Schlag läuft, auch ohne a.swing.
// M.natur.eb.pruef: Anschluss für tools/fs-ebenen.cjs, im Spiel leer.
(()=>{
const M=window.MG;if(!M)return;const N=M.natur=M.natur||{};
// ══════ Reihenfolge in der Figur, klein = hinten ══════
const VORN={boden:0,hinten:5,armF:10,beinF:20,guert:25,rumpf:30,beinN:40,rock:45,mantel:46,foreF:47,kopf:50,armN:60,vorn:70};
const HINTEN={boden:0,hinten:5,armF:8,foreF:9,armN:12,beinN:20,guert:25,rumpf:30,beinF:40,rock:45,mantel:47,kopf:50,vorn:70};
const MAL={head:'kopf',neck:'kopf',chest:'rumpf',belly:'rock',ls:'rumpf',rs:'rumpf',lt:'beinF',lsh:'beinF',lf:'beinF',rt:'beinN',rsh:'beinN',rf:'beinN'};
const NAH=14;                                     // so viele Punkte Unterschied in der Tiefe des Felds zählen noch als „auf gleicher Höhe“
const TIEF=57;                                    // Kopf niedriger als das über dem Boden (stehend rund 66): geduckt oder zusammengeklappt

// ══════ Aufzeichner ══════
const EIG=['fillStyle','strokeStyle','lineWidth','globalAlpha','globalCompositeOperation','lineCap','lineJoin','miterLimit','lineDashOffset','font','textAlign','textBaseline','imageSmoothingEnabled','imageSmoothingQuality','filter','shadowColor','shadowBlur','shadowOffsetX','shadowOffsetY'],NE=EIG.length;
const URFORM=new Map(),urform=g=>{const P=Object.getPrototypeOf(g);let U=URFORM.get(P);if(!U)URFORM.set(P,U={rechteck:P.fillRect,setze:P.setTransform,fuelle:P.fill,farbe:Object.getOwnPropertyDescriptor(P,'fillStyle').set});return U};
// Zustand: [a,b,c,d,e,f, Eigenschaften…, Strichelung, Ausschnitt]; wird kopiert, sobald ein Strich ihn benutzt hat
const DASH=6+NE,CLIP=DASH+1;
class Blatt{
 constructor(){this.istEbenen=true;this.leer()}
 leer(){this.echt=null;this.st=null;this.fest=false;this.stapel=[];this.figuren=[];this.F=null;this.T=null;this.pf=null;this.vorMal=null}
 auf(echt){this.leer();this.echt=echt;const m=echt.getTransform(),s=[m.a,m.b,m.c,m.d,m.e,m.f];for(const k of EIG)s.push(echt[k]);s.push(null,null);this.st=s;this.basis=s;this.fest=true}
 figur(a){const F={a,i:this.figuren.length,teile:{},reihe:null,info:null,hoch:null,back:false};this.figuren.push(F);this.F=F;this.teil('boden');return F}
 teil(n){if(this.vorMal){this.st=this.vorMal;this.vorMal=null;this.fest=true}const F=this.F;this.T=F.teile[n]||(F.teile[n]={n,F,op:[],m:null,st:null})}
 // Male, Wunden, Pfeile und Verbände gehen in das Teil, auf dem sie sitzen; an den Armen stimmt es schon (paintArm)
 teilVon(p,m){const n=MAL[p]||(m==='guts'||m==='bruiseHip'?'rock':m==='throat'||m==='mouthBlood'||m==='bruiseHead'?'kopf':null);if(n)this.teil(n);if(n==='kopf'&&this.F.dreh){/* FS3: Wunden drehen sich mit dem Kopf */const[h,w]=this.F.dreh;this.vorMal=this.st;this.translate(h.x,h.y);this.rotate(w);this.translate(-h.x,-h.y)}}
 kopfLage(h,w){this.F.dreh=[{x:h.x,y:h.y},w]}
 get canvas(){return this.echt.canvas}
 z(){if(this.fest){this.st=this.st.slice();this.fest=false}return this.st}
 strich(o){this.fest=true;const T=this.T;if(!T.m)T.m=this.st;T.op.push(o)}
 save(){this.stapel.push(this.st);this.fest=true}
 restore(){if(this.stapel.length){this.st=this.stapel.pop();this.fest=true}}
 translate(x,y){const s=this.z();s[4]+=s[0]*x+s[2]*y;s[5]+=s[1]*x+s[3]*y}
 scale(x,y){const s=this.z();s[0]*=x;s[1]*=x;s[2]*=y;s[3]*=y}
 rotate(w){const c=Math.cos(w),n=Math.sin(w),s=this.z(),a=s[0],b=s[1];s[0]=a*c+s[2]*n;s[1]=b*c+s[3]*n;s[2]=s[2]*c-a*n;s[3]=s[3]*c-b*n}
 transform(a,b,c,d,e,f){const s=this.z(),A=s[0],B=s[1],C=s[2],D=s[3];s[0]=A*a+C*b;s[1]=B*a+D*b;s[2]=A*c+C*d;s[3]=B*c+D*d;s[4]+=A*e+C*f;s[5]+=B*e+D*f}
 setTransform(a,b,c,d,e,f){const s=this.z();if(a===undefined){a=1;b=0;c=0;d=1;e=0;f=0}else if(typeof a==='object'){({a,b,c,d,e,f}=a)}s[0]=a;s[1]=b;s[2]=c;s[3]=d;s[4]=e;s[5]=f}
 resetTransform(){this.setTransform(1,0,0,1,0,0)}
 getTransform(){const s=this.st;return new DOMMatrix([s[0],s[1],s[2],s[3],s[4],s[5]])}
 // Pfad: Liste [Zustand, Befehl, Zahlen …]; der Zustand steht dabei, weil Punkte mit der Lage beim Setzen gelten
 beginPath(){this.pf=[]}
 p(k,x){if(!this.pf)this.pf=[];else if(this.pf.benutzt)this.pf=this.pf.slice();this.fest=true;this.pf.push(this.st,k,x)}
 moveTo(...x){this.p('moveTo',x)}lineTo(...x){this.p('lineTo',x)}rect(...x){this.p('rect',x)}arc(...x){this.p('arc',x)}arcTo(...x){this.p('arcTo',x)}ellipse(...x){this.p('ellipse',x)}
 quadraticCurveTo(...x){this.p('quadraticCurveTo',x)}bezierCurveTo(...x){this.p('bezierCurveTo',x)}roundRect(...x){this.p('roundRect',x)}closePath(){this.p('closePath',[])}
 weg(){const p=this.pf||(this.pf=[]);p.benutzt=true;return p}
 fill(a,b){typeof a==='object'&&a?this.strich([2,this.st,'fill',b?[a,b]:[a]]):this.strich([1,this.st,this.weg(),'fill',a])}
 stroke(a){a?this.strich([2,this.st,'stroke',[a]]):this.strich([1,this.st,this.weg(),'stroke'])}
 clip(a,b){const o=typeof a==='object'&&a,c={vor:this.st[CLIP],st:this.st,p:o?null:this.weg(),q:o?a:null,r:o?b:a};this.fest=true;this.z()[CLIP]=c}
 fillRect(x,y,w,h){this.strich([0,this.st,x,y,w,h])}
 setLineDash(d){this.z()[DASH]=d.length?d.slice():null}getLineDash(){return(this.st[DASH]||[]).slice()}
 // ══════ Wirklich malen: Teile in der Reihenfolge L ══════
 // Direkt über die Urform der Zeichenfläche: arena.js hat der Hauptfläche eigene, langsamere Methoden umgehängt. Lage und Farbe werden nur gesetzt, wenn sie sich ändern
 male(L){const g=this.echt,B=this.basis,U=urform(g),{rechteck,setze,fuelle,farbe}=U;let j=B,cl=null,m=B;g.save();
  const lage=s=>{if(s===m)return;if(s[0]!==m[0]||s[3]!==m[3]||s[4]!==m[4]||s[5]!==m[5]||s[1]!==m[1]||s[2]!==m[2])setze.call(g,s[0],s[1],s[2],s[3],s[4],s[5]);m=s};
  const pfad=p=>{g.beginPath();for(let i=0;i<p.length;i+=3){if(p[i]!==m)lage(p[i]);const x=p[i+2];switch(p[i+1]){case'lineTo':g.lineTo(x[0],x[1]);break;case'moveTo':g.moveTo(x[0],x[1]);break;case'closePath':g.closePath();break;default:g[p[i+1]](...x)}}};
  const schnitt=c=>{if(c.vor)schnitt(c.vor);if(c.p){pfad(c.p);lage(c.st);c.r?g.clip(c.r):g.clip()}else{lage(c.st);c.r?g.clip(c.q,c.r):g.clip(c.q)}};
  const stelle=s=>{if(s===j)return;if(s[CLIP]!==cl){g.restore();g.save();j=m=B;cl=s[CLIP];if(cl)schnitt(cl)}if(s[6]!==j[6])farbe.call(g,s[6]);for(let i=7;i<DASH;i++)if(s[i]!==j[i])g[EIG[i-6]]=s[i];if(s[DASH]!==j[DASH])g.setLineDash(s[DASH]||[]);j=s};
  try{for(const T of L)for(const o of T.op){const s=o[1];if(s!==j)stelle(s);switch(o[0]){case 0:lage(s);rechteck.call(g,o[2],o[3],o[4],o[5]);break;case 1:pfad(o[2]);lage(s);if(o[3]==='fill')o[4]?g.fill(o[4]):fuelle.call(g);else g.stroke();break;default:lage(s);g[o[2]](...o[3])}}}finally{g.restore()}}
}
for(let i=0;i<NE;i++)Object.defineProperty(Blatt.prototype,EIG[i],{get(){return this.st[6+i]},set(v){if(this.st[6+i]!==v)this.z()[6+i]=v}});
for(const k of['drawImage','fillText','strokeText','strokeRect','clearRect'])Blatt.prototype[k]=function(...x){this.strich([2,this.st,k,x])};
for(const k of['createLinearGradient','createRadialGradient','createConicGradient','createPattern','measureText'])Blatt.prototype[k]=function(...x){return this.echt[k](...x)};

// ══════ Kapseln um die Knochen, für die Frage, ob der hintere Unterarm gerade am Rumpf liegt (vor dem Malen) ══════
const K=(a,b,r)=>[a.x,a.y,b.x,b.y,r];
function abstand(a,b){// kleinster Abstand zweier Strecken
 const ux=a[2]-a[0],uy=a[3]-a[1],vx=b[2]-b[0],vy=b[3]-b[1],wx=a[0]-b[0],wy=a[1]-b[1],D=ux*vy-uy*vx;if(Math.abs(D)>1e-9){const s=(vx*wy-vy*wx)/D,t=(ux*wy-uy*wx)/D;if(s>=0&&s<=1&&t>=0&&t<=1)return 0}
 const pd=(px,py,q)=>{const x=q[2]-q[0],y=q[3]-q[1],l=x*x+y*y,k=l?Math.max(0,Math.min(1,((px-q[0])*x+(py-q[1])*y)/l)):0;return Math.hypot(px-q[0]-k*x,py-q[1]-k*y)};
 return Math.min(pd(a[0],a[1],b),pd(a[2],a[3],b),pd(b[0],b[1],a),pd(b[2],b[3],a))}
const trifft=(A,B)=>{if(!A||!B)return false;for(const a of A)for(const b of B)if(abstand(a,b)<a[4]+b[4])return true;return false};
const rumpfKap=(ch,pe)=>[K({x:pe.x,y:-26},{x:ch.x,y:ch.y+3},11.5),K({x:ch.x-6,y:ch.y+1},{x:ch.x+6,y:ch.y+1},6.5)],rockKap=[[-7,-25,7,-25,7]];
const ellbogen=(s,h)=>{const dx=h.x-s.x,dy=h.y-s.y,d=Math.hypot(dx,dy)||1,q=Math.sqrt(Math.max(0,196-d*d/4));return{x:(s.x+h.x)/2-dy/d*q,y:(s.y+h.y)/2+dx/d*q}};

// ══════ Genaue Berührung zweier Teile: aus dem, was wirklich gemalt wird. Jeder Strich ist ein gewölbtes Vieleck auf der Fläche ══════
const huelle5=P=>huelle(P,1);
function huelle(P,immer){// gewölbte Hülle [x,y,x,y,…]
 if(P.length<=8&&!immer)return P;const L=[];for(let i=0;i<P.length;i+=2)L.push([P[i],P[i+1]]);L.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const h=[],lauf=Q=>{const n=h.length;for(const q of Q){while(h.length-n>1){const a=h[h.length-2],b=h[h.length-1];if((b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0])>0)break;h.pop()}h.push(q)}h.pop()};lauf(L);lauf(L.reverse());return h.length>2?h.flat():P}
// Umriss eines Bilds ohne seine durchsichtigen Ecken, einmal je Bild und Ausschnitt gelesen: gewölbte Hülle in Anteilen 0 bis 1
const UMRISS=new WeakMap();let kl=null;
function umriss(b,x,y,w,h){let M1=UMRISS.get(b);if(!M1)UMRISS.set(b,M1=new Map());const k=x+','+y+','+w+','+h;let P=M1.get(k);if(P)return P;P=[0,0,1,0,1,1,0,1];try{const W=Math.max(1,Math.min(48,Math.ceil(w))),H=Math.max(1,Math.min(48,Math.ceil(h)));if(!kl){kl=document.createElement('canvas');kl.width=kl.height=48;kl=kl.getContext('2d',{willReadFrequently:true})}
  kl.clearRect(0,0,48,48);kl.drawImage(b,x,y,w,h,0,0,W,H);const D=kl.getImageData(0,0,W,H).data,Q=[];for(let v=0;v<H;v++){let l=-1,r=-1;for(let u=0;u<W;u++)if(D[(v*W+u)*4+3]>100){if(l<0)l=u;r=u+1}if(l>=0)Q.push(l/W,v/H,r/W,v/H,l/W,(v+1)/H,r/W,(v+1)/H)}P=Q.length?huelle(Q):[]}catch(e){}M1.set(k,P);return P}
function stuecke(T){if(T.st)return T.st;const R=T.st=[];let X0=1e9,Y0=1e9,X1=-1e9,Y1=-1e9;const zu=P=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<P.length;i+=2){const x=P[i],y=P[i+1];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(!(x1>x0)||!(y1>y0))return;if(x0<X0)X0=x0;if(x1>X1)X1=x1;if(y0<Y0)Y0=y0;if(y1>Y1)Y1=y1;R.push({x0,y0,x1,y1,P})},
  eck=(s,x,y,w,h)=>{const a=s[0],b=s[1],c=s[2],d=s[3],e=s[4],f=s[5];zu([a*x+c*y+e,b*x+d*y+f,a*(x+w)+c*y+e,b*(x+w)+d*y+f,a*(x+w)+c*(y+h)+e,b*(x+w)+d*(y+h)+f,a*x+c*(y+h)+e,b*x+d*(y+h)+f])};
 const form=p=>{const P=[];for(let i=0;i<p.length;i+=3){const q=p[i],x=p[i+2];if(x.length===2)P.push(q[0]*x[0]+q[2]*x[1]+q[4],q[1]*x[0]+q[3]*x[1]+q[5])}scheiben(P)},scheiben=P=>{const n=P.length/2;for(let i=0;i<n/2-1;i++){const j=n-1-i;zu(huelle5([P[2*i],P[2*i+1],P[2*i+2],P[2*i+3],P[2*j-2],P[2*j-1],P[2*j],P[2*j+1]]))}};let zuletzt=null;
 for(const o of T.op){const s=o[1],cl=s[CLIP];if(cl&&cl.p&&cl.p.length>=24&&cl.p.every((v,i)=>i%3!==1||v==='lineTo'||v==='moveTo'||v==='closePath')){if(cl!==zuletzt)form(cl.p);zuletzt=cl;continue}/* Brustpanzer: auf den Rumpf beschnitten, also zählt der Rumpf */if(s[9]<.5||typeof s[6]==='string'&&s[6].length===9&&parseInt(s[6].slice(7),16)<128&&o[3]!=='stroke'&&o[0]<2)continue;// Durchscheinendes verdeckt nichts
  if(o[0]===0){eck(s,o[2],o[3],o[4],o[5]);continue}if(o[0]===2){if(o[2]==='drawImage'){const x=o[3],v=x.length>5,[X,Y,W,H]=v?[x[5],x[6],x[7],x[8]]:[x[1],x[2],x[3]??x[0].width,x[4]??x[0].height],U=v?umriss(x[0],x[1],x[2],x[3],x[4]):umriss(x[0],0,0,x[0].width||1,x[0].height||1),Q=[];for(let i=0;i<U.length;i+=2){const a=X+U[i]*W,b=Y+U[i+1]*H;Q.push(s[0]*a+s[2]*b+s[4],s[1]*a+s[3]*b+s[5])}if(Q.length)zu(Q)}else if(o[2]==='strokeRect')eck(s,...o[3]);continue}
  const p=o[2],strich=o[3]==='stroke';let P=[],alt=null;const fertig=()=>{const n=P.length/2;if(n>=8&&n%2===0)scheiben(P);/* Rumpf und Glieder: Umriss hin und zurück, also Scheibe für Scheibe */else if(n>=3)zu(huelle(P));P=[]},dick=s[8]*Math.hypot(s[0],s[1])/2;
  for(let i=0;i<p.length;i+=3){const q=p[i],k=p[i+1],x=p[i+2],pkt=(u,v)=>{const X=q[0]*u+q[2]*v+q[4],Y=q[1]*u+q[3]*v+q[5];if(strich){if(alt){const dx=X-alt[0],dy=Y-alt[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*dick,ny=dx/l*dick,e=s[11]==='butt'?0:1,ex=ny*e,ey=-nx*e;zu([alt[0]+nx-ex,alt[1]+ny-ey,X+nx+ex,Y+ny+ey,X-nx+ex,Y-ny+ey,alt[0]-nx-ex,alt[1]-ny-ey])}alt=[X,Y]}else P.push(X,Y)};
   if(k==='moveTo'){fertig();alt=null;pkt(x[0],x[1])}else if(k==='lineTo')pkt(x[0],x[1]);else if(k==='closePath'){}else if(k==='rect'){fertig();eck(q,...x)}else if(k==='ellipse'||k==='arc'){const rx=x[2],ry=k==='arc'?x[2]:x[3];fertig();for(let w=0;w<8;w++)P.push(...(a=>[q[0]*a[0]+q[2]*a[1]+q[4],q[1]*a[0]+q[3]*a[1]+q[5]])([x[0]+Math.cos(w*.7854)*rx,x[1]+Math.sin(w*.7854)*ry]));fertig()}else for(let j=0;j+1<x.length&&j<6;j+=2)pkt(x[j],x[j+1])}
  fertig()}
 T.box=[X0,Y0,X1,Y1];return R}
const getrennt=(P,Q)=>{for(let i=0,n=P.length;i<n;i+=2){const j=(i+2)%n,nx=P[j+1]-P[i+1],ny=P[i]-P[j];let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(let k=0;k<n;k+=2){const v=P[k]*nx+P[k+1]*ny;if(v<a0)a0=v;if(v>a1)a1=v}for(let k=0;k<Q.length;k+=2){const v=Q[k]*nx+Q[k+1]*ny;if(v<b0)b0=v;if(v>b1)b1=v}if(a1<=b0||b1<=a0)return true}return false};
function beruehrt(S,T){const A=stuecke(S),B=stuecke(T),a=S.box,b=T.box;if(!A.length||!B.length||a[2]<=b[0]||b[2]<=a[0]||a[3]<=b[1]||b[3]<=a[1])return false;
 for(const p of A){if(p.x1<=b[0]||p.x0>=b[2]||p.y1<=b[1]||p.y0>=b[3])continue;for(const q of B)if(p.x1>q.x0&&p.x0<q.x1&&p.y1>q.y0&&p.y0<q.y1&&!getrennt(p.P,q.P)&&!getrennt(q.P,p.P))return true}return false}

// ══════ In der Figur: liegt der hintere Unterarm vor dem Körper? ══════
const ARM=new Map();
Blatt.prototype.arme=function(p){const F=this.F,a=p.a;F.back=p.back;F.w=p.w;F.schild=p.schild;if(p.back)return false;                 // Rückansicht: beide Arme sind vor dem Körper, der Rücken verdeckt sie ganz
 if(p.schild)return false;                                                                                   // der Schild hängt am hinteren Arm, Rumpf und Kopf liegen davor (KS-Schild 2)
 const alt=ARM.get(a.id),w=!!p.greift&&!(!p.w.twoHand&&(p.ellbogen||ellbogen(p.sh,p.off)).x<p.sh.x-1)/* FS5: Zeigt der Ellbogen hinter den Rücken (Aufstützen, Taumeln), bleibt der Arm hinter dem Körper (Regel 3) */;       // nur wer wirklich nach vorn greift; die Lage der Hand allein genügt nicht, sonst ginge der Arm vom Rücken aus durch den Körper (24.12.2026)
 if(!alt||alt.w!==p.w.id||alt.steht!==p.lage){ARM.set(a.id,{v:w,w:p.w.id,steht:p.lage});return w}
 if(alt.v!==w){const el=p.ellbogen||ellbogen(p.sh,p.off),U=[K(el,p.off,4.6)];if(!w&&el.x<p.sh.x-1||!trifft(U,rumpfKap(p.chest,p.pelvis))&&!trifft(U,rockKap))alt.v=w;else if(N.eb.zahl)N.eb.zahl.wartetArm++}
 return alt.v};
// Fertige Haltung: wie hoch steht der Kopf über dem Boden (in Figurenmaß)? kopf = Lage in der Figur, gemessen mit dem Zustand, in dem er gemalt wurde
Blatt.prototype.form=function(kopf){const F=this.F,T=F.teile.kopf,s=this.st,B=this.basis;F.mass1=Math.hypot(s[1],s[3])||1;if(T&&T.m){const m=T.m;F.hoch=(B[1]*F.a.x+B[3]*F.a.y+B[5]-m[1]*kopf.x-m[3]*(kopf.y-1)-m[5])/F.mass1}};

// ══════ Zwischen zwei Figuren ══════
const liegt=a=>!!(a.g&&a.g.dead||a.down||a.state==='fallen'||a.state==='crawl');
const STOSS=new Map();
function info(F){const a=F.a;if(F.ding||F.info)return F.info;const w=F.w||{},H=F.back?HINTEN:VORN,s1=a.pendingStrike,z0=a._hitAim,zt=z0?M.s.battle.time-z0.at:9,za=zt>=0&&zt<.3?z0:null,l=liegt(a);let st=s1;
 // Im Bild des Treffers ist pendingStrike schon weg: kurz merken
 if(s1&&a.swing>0)STOSS.set(a.id,{t:M.s.battle.time,st:s1});else{const q=STOSS.get(a.id);if(q){const v=M.s.battle.time-q.t;if(v>=0&&v<.1&&a.swing>0)st=q.st;else STOSS.delete(a.id)}}const eben=st&&!s1;
 let art=null;if(a.shieldBashTimer>0)art='foreF';else if(a.kickTimer>0)art='beinN';else if(a.fsSchlag||a.swing>0||a.wind>0||a.pierceContact)art=a.fsHand==='l'||w.hand==='l'&&!a.fsHand?'foreF':'armN';
 if(art==='foreF'&&!(F.teile.foreF&&F.teile.foreF.op.length))art='armF';
 const ziel=a.fsZiel||st&&st.ef&&st.ef.partId||za&&za.part||(a.kickTimer>0?'belly':null)/* FS7: der Tritt geht in den Leib */;
 return F.info={H,dran:l?0:eben||za&&zt<.06?9:st&&a.swing>0?3-Math.min(2,a.swing/(a.swingMax||1)):a.fsStoss?2:0,/* wie nah am Treffer */stoss:!l&&!!(a.fsStoss||a.swing>0&&(st||za)),liegt:l,schlag:l?null:art,oben:!ziel||ziel==='head'||ziel==='neck',gegen:st&&(st.target&&st.target.id||st.target)||za&&za.v||a.target&&(a.target.id||a.target)||null,arm:/^[lr](s|ua|fa|h)$/.test(ziel||''),zielArm:/^r(s|ua|fa|h)$/.test(ziel||'')?'armN':/^l(s|ua|fa|h)$/.test(ziel||'')?'armF':null,leib:ziel==='chest'||ziel==='belly',hoch:F.hoch??99,tief:!l&&!F.back&&F.hoch<TIEF}}
const HAND={armN:1,foreF:1};
// stößt a gerade zu und trifft den Kopf oder einen Arm von B?
const trifftKopf=(a,B)=>a.stoss&&(a.oben||a.arm)&&a.gegen===B.a.id;
// +1: Teil p von A liegt über Teil q von B
function wunsch(A,p,B,q){const a=info(A),b=info(B),d=B.ding||A.ding?A.y-B.y:(A.y-B.y)/(A.mass||1),y=d||(A.i-B.i)*1e-6;if(!a||!b)return Math.sign(y);
 if(a.liegt!==b.liegt)return a.liegt?-1:1;
 if(a.liegt||A.back||B.back)return Math.sign(y);
 const gegner=a.gegen===B.a.id||b.gegen===A.a.id;if(!gegner||Math.abs(d)>NAH*2)return Math.sign(y);   // Teil für Teil nur zwischen Gegnern, wer nur danebensteht, liegt nach seiner Tiefe im Feld
 const sp=a.schlag===p,sq=b.schlag===q,hp=!!HAND[p]||sp,hq=!!HAND[q]||sq/* FS6: beide ja oder nein, sonst galten hinterer Schlagarm und vorderer Arm als ungleich und jeder wollte oben liegen */;
 /* FS9: Landet die hintere Faust auf dem deckenden Arm des Gegners, liegt alles, was beim Schläger noch weiter vorn ist, auch über diesem Arm. Sonst steckte die Faust dahinter */
 const frei=(I,J)=>!(J.stoss&&J.dran>=I.dran)/* FS6: außer dieser Arm trifft selbst gerade */;if(a.stoss&&a.gegen===B.a.id&&a.schlag==='armF'&&a.zielArm===q&&KOPF[p]&&(!sq||frei(a,b)))return 1;if(b.stoss&&b.gegen===A.a.id&&b.schlag==='armF'&&b.zielArm===p&&KOPF[q]&&(!sp||frei(b,a)))return-1;
 // Wer tief ist oder gleich einknickt, dessen Kopf und vorderer Arm liegen vor dem anderen. Ein Schlag in Brust oder Bauch klappt den Getroffenen nach vorn: die Faust geht unter dem Kinn hindurch, der Kopf sinkt auf den Arm.
 // Ein Schlag zum Kopf geht über ihn hinweg: dann liegt nur der schlagende Arm davor
 const ka=!!a.schlag&&a.leib&&!(a.schlag==='beinN'&&HAND[p]),kb=!!b.schlag&&b.leib&&!(b.schlag==='beinN'&&HAND[q])/* FS7: beim Tritt gilt das nur für das Bein */,st=trifftKopf(a,B)||trifftKopf(b,A),V=st?0:ka!==kb?(ka?-1:1):a.tief||b.tief?(!b.tief||a.tief&&a.hoch<b.hoch?1:-1):0,vor=n=>n==='kopf'||n==='armN'||n==='vorn';
 if(V>0&&vor(p))return sq&&b.oben?-1:1;if(V<0&&vor(q))return sp&&a.oben?1:-1;
 if(hp!==hq&&(hp||hq))return hp?1:-1;
 /* FS7: Ein tretendes Bein trifft den Leib, die Hände des Getroffenen liegen davor */if(p==='beinN'&&HAND[q])return-1;if(q==='beinN'&&HAND[p])return 1;
 /* FS8: trifft die hintere Faust den vorderen Arm des anderen, liegt auch die ruhende vordere Hand des Schlägers darüber, sonst hielte sie die Faust dahinter fest */{const u=(I,n,m)=>I.stoss&&I.schlag==='armF'&&I.zielArm===m&&m==='armN'&&n==='armN';if(a.gegen===B.a.id&&u(a,p,q)&&(!sq||frei(a,b)))return 1;if(b.gegen===A.a.id&&u(b,q,p)&&(!sp||frei(b,a)))return-1}
 if(hp&&hq){if(sp!==sq)return sp?1:-1;if(sp){/* FS3: schlagen beide zugleich und einer trifft den schlagenden Arm des anderen, liegt seine Hand davor */const za=a.stoss&&a.gegen===B.a.id&&a.zielArm&&(a.zielArm===q||a.zielArm==='armF'&&q==='foreF'),zb=b.stoss&&b.gegen===A.a.id&&b.zielArm&&(b.zielArm===p||b.zielArm==='armF'&&p==='foreF');if(!za!==!zb)return za?1:-1;const e=a.dran-b.dran;if(e)return e>0?1:-1;if(p!==q&&(p==='armF'||q==='armF'))return p==='armF'?-1:1/* FS6: treffen beide zugleich, liegt der hintere Arm unten */}return Math.sign(y)}
 const z=(I,n)=>(n==='kopf'?I.tief?24:12:0)/* ein Kopf, der bis zum anderen reicht, liegt vor dessen Rumpf */+(n==='armF'?-6:n==='beinF'?-3:n==='beinN'?3:0),r=z(a,p)-z(b,q)+d;return Math.sign(r||y)}
let GEMERKT=new Map(),NEU=new Map();const RUECKEN=new Map();
const teileVon=F=>F.reihe||(F.reihe=Object.values(F.teile).filter(T=>T.op.length).sort((s,t)=>(F.back?HINTEN:VORN)[s.n]-(F.back?HINTEN:VORN)[t.n]));
// Alle Teile einer Gruppe in eine Reihe. Zwischen Figuren gelten nur Paare, die sich berühren. In der Figur steht die Folge fest, zwischen Figuren sagt sie wunsch() und danach das Gedächtnis.
// Widersprechen sich drei Paare im Kreis, gibt das leichteste nach: neuer Wunsch 1 (FS20: schlagender hinterer Arm gegen ruhende Hand 0,5), Tiefe zwischen Nichtgegnern 5, zustoßende Hand 8, gemerkt 10, in der Figur 1000 (gibt nie nach)
const KOPF={kopf:1,armN:1,vorn:1};
// FS41: Die Ringseile kommen erst danach dazwischen. So bleibt die Folge der Kämpfer genau dieselbe wie ohne Ring. Jedes Stück Seil liegt über allem, was weiter hinten steht, und unter allem, was weiter vorn steht,
// soweit es sich berührt. Geht beides zugleich nicht, gibt die Hand nach, die zum Gegner hinüberreicht: sie ist dort in dessen Tiefe
function reihe(L){const G=L.filter(F=>F.genau);if(!G.length)return folge(L);const aus=folge(L.filter(F=>!F.genau));
 for(const F of G.sort((a,b)=>a.y-b.y))for(const S of teileVon(F)){const P=[];aus.forEach((T,i)=>{if(T.n!=='boden'&&!T.F.genau&&beruehrt(S,T))P.push([i,T.F.y<F.y,HAND[T.n]?1:20])});
  // Preis der Stelle vor aus[p]: jedes Teil, das dort auf der falschen Seite läge
  let best=0,wert=1e9;const st=[0,...P.map(q=>q[0]),...P.map(q=>q[0]+1)].sort((a,b)=>a-b);if(!P.length)st.push(aus.length);
  for(const p of st){let w=0;for(const[i,unter,g]of P)if(unter?i>=p:i<p)w+=g;if(w<wert||w===wert&&!P.length){wert=w;best=p}}
  while(best<aus.length&&aus[best].n==='boden')best++;aus.splice(best,0,S)}
 return aus}
function folge(L){const Z=N.eb.zahl;for(const F of L)if(!F.ding){F.gedreht=RUECKEN.has(F.a.id)&&RUECKEN.get(F.a.id)!==F.back;RUECKEN.set(F.a.id,F.back)}
 if(L.length===1)return teileVon(L[0]);
 const R=L.map(teileVon),aus=[],alle=[];
 for(const r of R)for(const T of r)if(T.n==='boden')aus.push(T);
 const ord=L.map((F,i)=>i).sort((a,b)=>L[a].y-L[b].y||a-b);for(const i of ord)for(const T of R[i])if(T.n!=='boden'){T.unter=[];T.da=false;alle.push(T)}
 for(const r of R)for(let i=0;i<r.length;i++)if(r[i].n!=='boden')for(let j=i+1;j<r.length;j++)if(!(r[i].n==='foreF'&&r[j].n==='kopf'&&r[i].F.a.fsHand==='l'&&!beruehrt(r[i],r[j]))/* FS20: schlägt die hintere Hand und liegt sie nicht am eigenen Kopf, darf die Klinge des Gegners dazwischen liegen: über dem Kopf, unter der Schlaghand */)r[j].unter.push(r[i],1000,null,0);
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const A=L[i],B=L[j],ia=info(A),ib=info(B),fl=ia&&ib&&ia.liegt!==ib.liegt;for(const S of R[i])for(const T of R[j]){if(S.n==='boden'||T.n==='boden')continue;
   const ding=A.ding||B.ding;if(!ding&&!beruehrt(S,T))continue;let w=wunsch(A,S.n,B,T.n);
   if(!ding){const h=A.a.id<B.a.id,k=h?A.a.id+'|'+B.a.id+'|'+S.n+'|'+T.n:B.a.id+'|'+A.a.id+'|'+T.n+'|'+S.n,v=h?1:-1,g=A.gedreht||B.gedreht?undefined/* wer sich vom Betrachter weg- oder zu ihm hindreht, wird ganz neu gemalt und neu einsortiert */:GEMERKT.get(k);let gw=g!==undefined||fl?10:ia.gegen===B.a.id||ib.gegen===A.a.id?1:5;const sa=ia.stoss&&ia.gegen===B.a.id,sb=ib.stoss&&ib.gegen===A.a.id;if(sa&&ia.schlag===S.n&&w>0||sb&&ib.schlag===T.n&&w<0)gw=Math.max(gw,8);if(g!==undefined&&!fl/* wer hinfällt, kommt sofort nach unten und bleibt dort, bis er sich gelöst hat */&&g*v!==w){
     // Zweite Ausnahme: im Augenblick des Stoßes kommt die schlagende Hand vor die Stelle, die sie trifft. Trifft sie den Kopf, ordnet sich der ganze Kopf neu (er fliegt ohnehin zur Seite)
     if(sa&&(ia.schlag===S.n&&w>0||(ia.oben||ia.arm)&&KOPF[T.n])||sb&&(ib.schlag===T.n&&w<0||(ib.oben||ib.arm)&&KOPF[S.n])){gw=8;if(Z)Z.stoss++}else{if(Z)Z.wartet++;w=g*v}}
    // FS20: schlägt der hintere Arm (Linkshänder), liegt er hinter dem eigenen Körper. Mit der ruhenden Hand des Gegners streitet er sich dann nicht: sonst zöge er den eigenen Kopf mit über dessen Klinge
    if(!(g!==undefined&&gw===10&&(w>0?A:B).w?.id==='fist')/* FS6: lag die hintere Faust schon darüber, bleibt sie es, bis sich die Arme gelöst haben */&&(ia.schlag==='armF'&&S.n==='armF'&&w>0&&T.n==='armN'&&ib.schlag!=='armN'&&ia.zielArm!=='armN'||ib.schlag==='armF'&&T.n==='armF'&&w<0&&S.n==='armN'&&ia.schlag!=='armN'&&ib.zielArm!=='armN'))gw=.5;
    // FS6: Im Stoß einer Faust gibt nach, was sie sonst hinter ihrem Ziel festhielte: das Bein des Getroffenen, das über dem des Schlägers liegt (der hintere Arm liegt hinter dem eigenen Körper), und dessen hinterer Arm über der Schlaghand
    if((A.w?.id==='fist'||B.w?.id==='fist')&&!fl&&(sa||sb))for(const va of[true,false]){if(!(va?sa&&(!sb||ia.dran>=ib.dran):sb&&(!sa||ib.dran>=ia.dran)))continue;/* wer eben trifft */const X=va?ia:ib,Y=va?ib:ia,x=va?S.n:T.n,y=va?T.n:S.n,unten=va?w<0:w>0;if((va?A:B).w?.id==='fist')if(gw===10&&unten&&(X.schlag==='armF'&&x!=='armF'||X.schlag===x&&y==='armF'))gw=6;else if(X.schlag==='armF'&&x==='armF'&&y==='kopf'&&Y.tief&&X.arm&&!unten)gw=.5/* trifft er nur den Arm: der Kopf des Geduckten bleibt vor dem Schläger */}
    NEU.set(k,w*v);(w>0?S:T).unter.push(w>0?T:S,gw,k,w*v);continue}
   (w>0?S:T).unter.push(w>0?T:S,1,null,0)}}
 // Der Reihe nach das Nächste nehmen, unter dem alles schon liegt. Geht nichts mehr, steckt ein Kreis darin: ihn suchen und genau seine leichteste Kante lösen
 for(let rest=alle.length;rest;){let frei=null;for(const T of alle){if(T.da)continue;const U=T.unter;let u=0;while(u<U.length&&(U[u].da||!U[u+1]))u+=4;T.auf=u;if(u>=U.length){frei=T;break}}
  if(frei){frei.da=true;aus.push(frei);rest--;continue}
  let T=alle.find(T=>!T.da);const weg=[];while(!weg.includes(T)){weg.push(T);T=T.unter[T.auf]}let b=null;for(let i=weg.indexOf(T);i<weg.length;i++){const S=weg[i];if(!b||S.unter[S.auf+1]<b.unter[b.auf+1])b=S}
  const U=b.unter,u=b.auf;if(Z){Z.kreis++;if(Z.kreise)Z.kreise.push(weg.slice(weg.indexOf(T)).map(S=>S.F.a.id.slice(-2)+S.n+' muss über '+S.unter[S.auf].F.a.id.slice(-2)+S.unter[S.auf].n+' '+S.unter[S.auf+1]).join(', ')+' → gelöst '+b.F.a.id.slice(-2)+b.n)}U[u+1]=0}
 // Gemerkt wird, was wirklich gemalt wird, nicht was gewünscht war
 aus.forEach((T,i)=>{T.platz=i});for(const T of alle){const U=T.unter;for(let u=0;u<U.length;u+=4)if(U[u+2]&&U[u].platz>T.platz)NEU.set(U[u+2],-U[u+3])}
 return aus}

// ══════ Anschlüsse für arena.js ══════
const LEER=[],holen=()=>LEER.pop()||new Blatt(),zurueck=B=>{B.leer();LEER.push(B)};
// Eine Figur allein (auch in die Zwischenbilder von arena.js)
function einzeln(a,echt,setze,male){const B=holen();B.auf(echt);const F=B.figur(a);F.y=a.y;const zw=a._paintCtx===echt;if(zw)a._paintCtx=B;/* Zwischenbild: gangarten.js erkennt die Fläche daran und rechnet Waffenspitze und Trefferstelle zurück ins Feld */
 setze(B);try{male()}finally{if(zw)a._paintCtx=echt;setze(echt);try{const L=reihe([F]);N.eb.pruef?.(B,L,[F]);B.male(L)}finally{zurueck(B)}}}
const mensch=a=>!a.rex&&!a.hahn&&!a.draggedBy&&!a.grabbedBy&&a.g&&a.g.body;
// Fasst nahe Figuren zusammen. O = Liste der Dinge im Bild {y, x, a, render}. Aufgezeichnet wird jeder an seinem alten Platz in der Reihe (Waffen zielen auf das eben Gemalte), wirklich gemalt beim letzten der Gruppe
function gruppen(O,b,echt,setze){NEU=new Map();if(b.actors.length>60||b.verdictCamera)return void(GEMERKT=NEU);
 const F=O.filter(o=>o.a&&mensch(o.a)&&!(M.battleHidden?.(o.a))),el=new Map(F.map(o=>[o,o])),wurzel=o=>{while(el.get(o)!==o)o=el.get(o);return o},gr=new Map(F.map(o=>[o,1])),P=[];
 const weite=a=>{const w=M.weapon(a);return(['spear','trident','halberd','javelin'].includes(w.id)?84:w.id==='fist'?46:72)*Math.max(1,a.renderScale||1)};
 for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){const p=F[i],q=F[j],dx=Math.abs(p.a.x-q.a.x),dy=Math.abs(p.a.y-q.a.y);if(dy>46||dx>Math.max(weite(p.a),weite(q.a))+34)continue;if(liegt(p.a)&&liegt(q.a))continue;P.push([dx+dy*1.5,p,q])}
 if(!P.length)return void(GEMERKT=NEU);P.sort((s,t)=>s[0]-t[0]);for(const[,p,q]of P){const s=wurzel(p),t=wurzel(q);if(s===t||gr.get(s)+gr.get(t)>8)continue;el.set(t,s);gr.set(s,gr.get(s)+gr.get(t))}
 const G=new Map();for(const o of F){const w=wurzel(o);if(gr.get(w)<2)continue;(G.get(w)||G.set(w,[]).get(w)).push(o)}let offen=G.size;
 for(const L of G.values()){L.sort((s,t)=>s.y-t.y);const y0=L[0].y,y1=L[L.length-1].y;
  // Was dazwischen steht (Hindernis, Hund), kommt als ein Stück mit in die Reihe
  const D=O.filter(o=>!L.includes(o)&&!o.weg&&o.y>y0&&o.y<y1&&(o.x==null||L.some(q=>Math.abs(q.a.x-o.x)<110))&&!(o.a&&F.includes(o)&&gr.get(wurzel(o))>1)),alle=O.filter(o=>L.includes(o)||D.includes(o)).sort((s,t)=>s.y-t.y),FF=[];let B=null;
  alle.forEach((o,i)=>{const mal=o.render;o.weg=1;o.render=()=>{if(!B){B=holen();B.auf(echt)}const f=B.figur(o.a||{id:'ding'+i}),n=B.stapel.length;f.y=o.y;f.mass=((o.a&&o.a.g&&o.a.g.height)||180)/180*1.14;f.ding=!(o.a&&F.includes(o));f.genau=!!o.ring;if(!o.a)B.teil('ding');/* FS41: sonst läge das ganze Ding als „boden“ unter allen */setze(B);
   try{mal()}finally{while(B.stapel.length>n)B.restore();setze(echt);if(Object.values(f.teile).some(T=>T.op.length))FF.push(f);
    if(i===alle.length-1){try{const r=reihe(FF);N.eb.pruef?.(B,r,FF);B.male(r)}finally{zurueck(B);B=null;if(!--offen)GEMERKT=NEU}}}}})}
 if(!offen)GEMERKT=NEU}
// Faust: beide Hände gleich, solange er mit bloßen Händen aufrecht kämpft. R = rect aus arena.js
function faust(R,h,haut,fern){R(h.x-4,h.y-4,8,8,'#22150c');R(h.x-3,h.y-3,6,6,haut);R(h.x-3,h.y-3,6,1,fern?'#d9ac8166':'#eac39a');R(h.x-1,h.y,1,3,'#22150c55');R(h.x+1,h.y,1,3,'#22150c55')}
N.eb={Blatt,einzeln,gruppen,faust,VORN,HINTEN,wunsch,beruehrt,pruef:null,zahl:null,vergiss(){GEMERKT=new Map();NEU=new Map();ARM.clear();RUECKEN.clear();STOSS.clear()},merk:()=>GEMERKT};
})();
