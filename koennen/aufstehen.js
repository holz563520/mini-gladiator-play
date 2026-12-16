'use strict';
// =====================================================================================================
// WAS DIE DATEI TUT: KÖNNENSSTUFEN · Aufstehen (KS8 aus KOENNEN_FAHRPLAN.md) · eigene Datei, damit Bewegungen parallel
// gebaut werden können. Nur diese Datei und die eigenen Tests (tests/koennen-ks8.cjs, tests/koennen-ks8-browser.cjs).
// Geladen im Könnensstufen-Editor und seit KS15 im Spiel (koennen-spiel.js).
//
// Aufstehen aus dem Liegen in 10 Stufen. Bisher (sturz-fx.js, im Spiel geladen): Schlüsselbilder aufstützen,
// aufsetzen bzw. hochdrücken, ein Knie, Hand aufs Knie, hochstemmen, aufrichten; Waffe ab der Hälfte wieder in der Hand.
// Jetzt je Stufe (Stufe 5/6 liegen nahe am bisherigen Ablauf):
//  · Anfänger regen sich spät, kämpfen sich hoch (Kopf zuerst, fallen zurück), stützen sich lange mit beiden Händen ab,
//    hängen den Kopf, drücken sich mit beiden Händen auf dem Knie hoch (Gesäß zuerst, sacken einmal ein), zittern,
//    greifen die Waffe spät und stolpern nach dem Aufrichten einen halben Schritt zurück, Arme zum Gleichgewicht.
//  · Könner rollen sofort in einem Zug hoch (Rumpf kommt mit Schwung, Beine unter den Körper), greifen die Waffe gleich,
//    sind schon im Kniestand in Deckung (Kopf oben, Spitze zum Gegner), stehen gerade auf und sind früh in der Deckung.
// Richtungen (aus dem Sturz, a.fallSide): aus der Rückenlage, aus der Bauchlage.
// Ausführungen: über das Knie · auf die Waffe gestützt · mit Schwung (Rückenlage: zurückrollen und in die Hocke;
//  Bauchlage: Füße unter den Körper springen). Anfänger schaffen den Schwung nicht und landen doch auf dem Knie.
//
// Nur Grafik: Sturz-, Liege- und Aufstehdauer, Halten auf dem Knie (riseHold), Fehlversuche, Kampfzufall unverändert.
// Anschluss ohne arena.js-Änderung über den vorhandenen Ganzkörper-Haken des Sturz-Moduls (M.fallFx.pose: Becken,
// Neigung, Beine, Hände, Kopf, Waffe in der Hand). Ist sturz-fx.js geladen (Spiel), wird nur das Aufstehen ersetzt,
// sonst (Könnensstufen-Editor) stellt diese Datei einen kleinen Ersatz nur fürs Aufstehen bereit, der „bisher“ genau wie
// sturz-fx.js zeichnet. Anfang (Liegen) und Ende (Stehen) sind genau wie bisher.
// Treffer bleibt genau: wird er im Aufstehen getroffen, zeigt das Bild ab dem Treffer bis zum Ende dieses Aufstehens
// genau die bisherige Haltung (Nahaufnahme und Trefferstelle wie bisher).
// Darstellungszufall je Aufstehen: KS.lib.pick (78/15/4/3 wie beim Hieb), nie der Kampfzufall.
// =====================================================================================================
(()=>{
const M=window.MG,KS=M?.skillMoves;if(!KS?.plug)return;const {cl,pick}=KS.lib;
const sm=v=>{v=cl(v,0,1);return v*v*(3-2*v);},mix=(a,b,k)=>a+(b-a)*k,bump=(p,a,b)=>p<=a||p>=b?0:Math.sin((p-a)/(b-a)*Math.PI);
const LIE=1.35,LTX=12,LTY=5,HIP=30,LEG=16,ARM=27,N=17;
const P={blendIn:.2,blendOut:.14,holdRise:.5,tremble:1,sag:1};// wie sturz-fx.js (blendIn/blendOut/holdRise), tremble/sag: Anfänger-Zittern und Einsacken (Vorschlag)
const SUB=['über das Knie','auf die Waffe gestützt','mit Schwung'],DIR=['aus der Rückenlage','aus der Bauchlage'];

// ---------------------------------------------------------------- Rechnen (wie sturz-fx.js)
function xfOf(px,py,t){const s=Math.sin(t),c=Math.cos(t);return {tx:px-HIP*s,ty:py+HIP*c,c,s,t};}
const toW=(X,x,y)=>[X.tx+X.c*x-X.s*y,X.ty+X.s*x+X.c*y];
const toB=(X,x,y)=>{const dx=x-X.tx,dy=y-X.ty;return [X.c*dx+X.s*dy,-X.s*dx+X.c*dy];};
function key(p,Pp,t,o){const X=xfOf(Pp[0],Pp[1],t),pt=v=>v[2]?toW(X,v[0],v[1]):v,fL=pt(o.fL),fR=pt(o.fR),hM=pt(o.hM),hO=pt(o.hO),
  auto=(f,src)=>src[2]||f[1]<-2.5?t:0,fa=o.fa||[auto(fL,o.fL),auto(fR,o.fR)];
 return {p,v:[Pp[0],Pp[1],t,o.l||0,o.h?o.h[0]:0,o.h?o.h[1]:0,fL[0],fL[1],fR[0],fR[1],hM[0],hM[1],hO[0],hO[1],fa[0],fa[1],o.wa??.1]};}
function finish(K){for(let i=0;i<K.length;i++){const k=K[i];k.m=new Array(N).fill(0);if(i===0||i===K.length-1)continue;
  const a=K[i-1],b=K[i+1],h0=k.p-a.p,h1=b.p-k.p;for(let c=0;c<N;c++){const d0=(k.v[c]-a.v[c])/h0,d1=(b.v[c]-k.v[c])/h1;if(d0*d1<=0)continue;const m=(b.v[c]-a.v[c])/(b.p-a.p),lim=3*Math.min(Math.abs(d0),Math.abs(d1));k.m[c]=Math.sign(m)*Math.min(Math.abs(m),lim);}}
 return K;}
function evalClip(K,p,out){let i=0;while(i<K.length-2&&p>K[i+1].p)i++;const a=K[i],b=K[i+1],h=b.p-a.p,u=cl((p-a.p)/h,0,1),u2=u*u,u3=u2*u,h00=2*u3-3*u2+1,h10=u3-2*u2+u,h01=-2*u3+3*u2,h11=u3-u2;
 for(let c=0;c<N;c++)out[c]=h00*a.v[c]+h10*h*a.m[c]+h01*b.v[c]+h11*h*b.m[c];return out;}
function solve(root,tx,ty,bend){const dx=tx-root.x,dy=ty-root.y,d=cl(Math.hypot(dx,dy),.01,LEG*2-.05),a=Math.atan2(dy,dx),th=Math.acos(cl(d/(2*LEG),-1,1));return {x:root.x+Math.cos(a+th*bend)*LEG,y:root.y+Math.sin(a+th*bend)*LEG};}

// ---------------------------------------------------------------- Schlüsselbilder
// Je Richtung drei Anker: Anfänger (Stufe 1), bisher (sturz-fx.js, Stufe ≈ 5,5), Meister (Stufe 10); dazwischen gemischt.
// Jeder Anker hat 8 Bilder mit gleicher Bedeutung: 0 liegt · 1 regt sich · 2 stützt/setzt sich · 3 sitzt vor bzw. Hüfte auf
// die Knie, greift zur Waffe · 4 ein Knie · 5 stemmt sich hoch · 6 fast oben · 7 steht (wie bisher).
const lieP=(lie,t)=>[LTX+HIP*Math.sin(t),LTY-HIP*Math.cos(t)];
const LIE_LIMBS={fL:[-10,0,1],fR:[12,-2,1],hM:[2,-35,1],hO:[-17,-26,1]};
const STAND={fL:[-13,0],fR:[14,0],hM:[16,-42,1],hO:[-9,-40,1],wa:-.6};
const S=(p,P2,t,o)=>({p,P:P2,t,o});
function backSpec(A,lie){const t=-lie,L0=lieP(lie,t),lieK=S(0,L0,t,{...LIE_LIMBS,fa:[t,t]});
 if(A===1)return [lieK,
  S(.13,[L0[0],L0[1]-.4],t+.1,{h:[3,1],fL:[-9,-3,1],fR:[14,-11,1],hM:[11,-31,1],hO:[-15,-31,1]}),
  S(.28,[-16,-5],-.8,{h:[3,1.5],fL:[-2,1],fR:[6,0],hM:[-6,-14],hO:[-40,2]}),
  S(.42,[-13,-7],-.2,{l:2,h:[2,2],fL:[-24,0],fR:[8,0],hM:[-8,-1],hO:[-26,1],wa:.3}),
  S(.54,[-5,-17],.22,{l:3,h:[1,2.5],fL:[-22,-1],fR:[10,0],hM:[17,-17],hO:[-10,-14],wa:.9}),
  S(.68,[-2,-23],.3,{l:3,h:[1,1.5],fL:[-17,0],fR:[11,0],hM:[15,-21],hO:[-8,-22],wa:.7}),
  S(.84,[0,-28],.13,{l:1,fL:[-13,0],fR:[13,0],hM:[17,-40,1],hO:[-8,-39,1],wa:-.3}),
  S(1,[0,-30],0,STAND)];
 if(A===0)return [lieK,
  // kämpft: Kopf hebt sich, Beine strampeln, Hände tasten
  S(.2,[L0[0],L0[1]-.3],t+.07,{h:[4,1.5],fL:[-6,-6,1],fR:[16,-13,1],hM:[9,-30,1],hO:[-17,-30,1]}),
  // schwer hinten aufgestützt, beide Hände weit hinten
  S(.37,[-17,-4.5],-.92,{h:[3.5,2.5],fL:[0,1],fR:[8,0],hM:[-27,0],hO:[-41,2]}),
  // sitzt zusammengesunken, Kopf hängt, Hand tastet nach der Waffe
  S(.5,[-14,-6.5],-.28,{l:1,h:[3,3.5],fL:[-23,0],fR:[7,0],hM:[-11,0],hO:[-27,1],wa:.3}),
  // ein Knie, beide Hände auf dem Knie, Kopf unten
  S(.63,[-6,-15.5],.34,{l:4,h:[2,4],fL:[-22,-1],fR:[10,0],hM:[13,-16],hO:[7,-15],wa:1.2}),
  // drückt sich mit dem Gesäß zuerst hoch, tief gebeugt
  S(.77,[-4,-21.5],.52,{l:4,h:[1.5,3],fL:[-17,0],fR:[11,0],hM:[14,-19],hO:[6,-20],wa:1.1}),
  // oben, aber gebückt: stolpert einen halben Schritt zurück, Arme zum Gleichgewicht
  S(.91,[-3,-28],.2,{l:2,h:[.5,2],fL:[-15,0],fR:[8,-2.5],hM:[19,-31,1],hO:[-20,-37,1],wa:.95}),
  S(1,[0,-30],0,STAND)];
 return [lieK,
  // Rumpf kommt sofort mit Schwung hoch, Beine angezogen
  S(.07,[L0[0]+1,L0[1]-1.5],t+.3,{h:[4,2.5],fL:[-4,-12,1],fR:[6,-15,1],hM:[10,-33,1],hO:[-12,-33,1]}),
  // sitzt auf, Hand schon an der Waffe
  S(.19,[-14,-6],-.42,{l:2,h:[2,1.5],fL:[-6,0],fR:[9,-1],hM:[-12,-1],hO:[-30,1],wa:.2}),
  // rollt aufs Knie, Waffe gefasst
  S(.31,[-9,-12.5],.04,{l:2,h:[1,1],fL:[-23,-.5],fR:[9,0],hM:[14,-31,1],hO:[-16,-1],wa:-.1}),
  // Kniestand in Deckung, Kopf oben
  S(.44,[-5,-17],.06,{l:1,fL:[-22,-1],fR:[10,0],hM:[17,-37,1],hO:[-6,-35,1],wa:-.5}),
  // steht gerade auf, Spitze bleibt beim Gegner
  S(.58,[-3,-24],.08,{l:1,fL:[-17,0],fR:[11,0],hM:[17,-40,1],hO:[-8,-38,1],wa:-.55}),
  S(.73,[-1,-29.6],.02,{fL:[-13,0],fR:[13,0],hM:[16,-42,1],hO:[-9,-40,1],wa:-.6}),
  S(1,[0,-30],0,STAND)];}
function frontSpec(A,lie){const t=lie,L0=lieP(lie,t),lieK=S(0,L0,t,{...LIE_LIMBS,fa:[t,t]});
 if(A===1)return [lieK,
  S(.13,[L0[0]-.3,L0[1]-.4],t-.05,{h:[-2,-1],fL:[-9,-1,1],fR:[10,-3,1],hM:[22,-50,1],hO:[20,-62,1]}),
  S(.28,[38,-7],1.02,{h:[-2.5,-1],fL:[6,0],fR:[12,2],hM:[62,2],hO:[52,1]}),
  S(.42,[25,-14],.78,{h:[-1,0],fL:[4,0],fR:[14,1],hM:[58,1],hO:[42,-8],wa:.3}),
  S(.54,[10,-17],.25,{l:3,h:[1,2.5],fL:[-6,-1],fR:[24,0],hM:[31,-17],hO:[6,-14],wa:.9}),
  S(.68,[5,-23],.3,{l:3,h:[1,1.5],fL:[-8,0],fR:[24,0],hM:[26,-19],hO:[4,-22],wa:.7}),
  S(.84,[1,-28],.13,{l:1,fL:[-12,0],fR:[18,0],hM:[17,-40,1],hO:[-8,-39,1],wa:-.3}),
  S(1,[0,-30],0,STAND)];
 if(A===0)return [lieK,
  S(.2,[L0[0]-.2,L0[1]-.2],t-.02,{h:[-2,-.5],fL:[-9,-1,1],fR:[10,-2,1],hM:[18,-46,1],hO:[16,-58,1]}),
  // schwacher Liegestütz, Bauch hängt durch, Kopf hängt
  S(.37,[37,-5.5],1.08,{h:[-3,1],fL:[6,0],fR:[12,2],hM:[60,2],hO:[50,1]}),
  // auf allen vieren, Kopf hängt
  S(.5,[23,-13.5],.82,{h:[-1,2.5],fL:[4,0],fR:[14,1],hM:[57,1],hO:[43,-1],wa:.3}),
  S(.63,[10,-16],.38,{l:4,h:[1,4],fL:[-6,-1],fR:[24,0],hM:[28,-16],hO:[23,-15],wa:1.2}),
  S(.77,[6,-21.5],.5,{l:4,h:[1,3],fL:[-8,0],fR:[24,0],hM:[28,-19],hO:[22,-20],wa:1.1}),
  S(.91,[1,-28],.2,{l:2,h:[.5,2],fL:[-11,0],fR:[15,-2.5],hM:[19,-31,1],hO:[-20,-37,1],wa:.95}),
  S(1,[0,-30],0,STAND)];
 return [lieK,
  S(.06,[L0[0]-.6,L0[1]-.8],t-.08,{h:[-1,-2],fL:[-9,-1,1],fR:[4,-6,1],hM:[22,-48,1],hO:[20,-60,1]}),
  // drückt sich kraftvoll hoch, zieht den vorderen Fuß durch
  S(.17,[30,-10],.92,{h:[-1.5,-1.5],fL:[5,0],fR:[22,-3],hM:[58,1],hO:[47,0]}),
  // greift die Waffe, kommt aufs Knie
  S(.29,[15,-15],.34,{l:1,fL:[-5,-1],fR:[24,0],hM:[40,-2],hO:[22,-1],wa:.1}),
  S(.43,[9,-17],.08,{l:1,fL:[-6,-1],fR:[24,0],hM:[17,-37,1],hO:[-6,-35,1],wa:-.5}),
  S(.57,[5,-24],.08,{l:1,fL:[-8,0],fR:[22,0],hM:[17,-40,1],hO:[-8,-38,1],wa:-.55}),
  S(.72,[1,-29.6],.02,{fL:[-12,0],fR:[16,0],hM:[16,-42,1],hO:[-9,-40,1],wa:-.6}),
  S(1,[0,-30],0,STAND)];}
// Ausführung „auf die Waffe gestützt“: Klinge senkrecht in den Boden, die Waffenhand drückt sich daran hoch
// (Anfänger lange und mit beiden Händen, Meister nur kurz beim Aufsetzen aufs Knie).
const CRUTCH=[[1,1,1],[1,1,.6],[1,0,0]];// Anteil je Anker (Anfänger, bisher, Meister) in den Bildern 3, 4, 5
function crutch(K,A,dir,BL){const front=dir>0;
 [3,4,5].forEach((i,j)=>{const c=CRUTCH[A][j];if(!(c>0))return;const k=K[i],o={...k.o},X=xfOf(k.P[0],k.P[1],k.t);
  const long=BL>45,hy0=[-24,-28,-31][j],wa=long?Math.asin(-hy0/BL):[1.38,1.45,1.5][j],hy=long?hy0:Math.max(-46,-BL*Math.sin(wa)),hx=(front?[34,31,29]:[5,21,21])[j]+(A===0?-2:0)+(long?6:0);
  const cur=o.hM[2]?toW(X,o.hM[0],o.hM[1]):o.hM;o.hM=[mix(cur[0],hx,c),mix(cur[1],hy,c)];o.wa=mix(o.wa??.1,wa,c);
  if(A===0&&j>0){o.hO=[o.hM[0]-1.5,o.hM[1]-3.5];}// Anfänger: beide Hände auf dem Knauf
  K[i]={...k,o};});
 return K;}
// Ausführung „mit Schwung“
function swing(K,A,dir){const front=dir>0,R=(i,P2,t,o)=>{K[i]={...K[i],P:P2,t,o:{...K[i].o,...o}};};
 if(!front){const t0=K[0].t,L0=K[0].P;
  // rollt zurück, Beine schwingen über den Körper
  K[2]={...K[2],p:A===0?.29:A===1?.22:.12};K[3]={...K[3],p:A===2?.35:A===1?.47:K[3].p};
  R(2,[L0[0]+1.5,L0[1]-2.5],t0-.2,{h:[4,2.5],fL:[18,-28,1],fR:[24,-24,1],hM:[-10,-36,1],hO:[-14,-30,1],l:0,wa:.1});
  if(A===0){// schafft es nicht: plumpst zurück auf den Hintern, Hände hinten, dann übers Knie
   R(3,[-15,-5.5],-.7,{l:0,h:[3,3],fL:[-2,1],fR:[7,0],hM:[-24,0],hO:[-38,2],wa:.3});}
  else{// kommt mit dem Schwung nach vorn in die Hocke, beide Füße unter dem Körper
   R(3,[-6,-11],.55,{l:3,h:[1,1],fL:[-9,0],fR:[5,0],hM:A===2?[13,-30,1]:[8,-1],hO:A===2?[20,-1]:[14,-1],wa:A===2?-.1:.3});
   R(4,[-3,-16],.36,{l:A===2?1:2,h:A===2?[0,0]:[1,1.5],fL:[-9,0],fR:[6,0],hM:A===2?[17,-37,1]:[18,-18],hO:A===2?[-6,-35,1]:[10,-17],wa:A===2?-.5:.8});
   R(5,[-2,-23],A===2?.12:.25,{l:A===2?1:2,h:[0,.5],fL:[-11,0],fR:[8,0],hM:A===2?[17,-40,1]:[16,-24],hO:A===2?[-8,-38,1]:[-4,-24],wa:A===2?-.55:.5});}}
 else{if(A===0){// kleiner Sprung, die Füße kommen nicht durch: doch auf die Knie
   R(3,[22,-14.5],.86,{h:[-1,1.5],fL:[7,-3],fR:[15,-2],hM:[57,1],hO:[44,-1],wa:.3});}
  else{// springt mit beiden Füßen unter den Körper, Hände noch am Boden
   R(3,[17,-15],1.02,{l:1,h:[-1.5,-.5],fL:[11,0],fR:[19,0],hM:[48,1],hO:[40,0],wa:.3});
   R(4,[7,-17],A===2?.42:.55,{l:A===2?1:3,h:A===2?[0,0]:[1,1.5],fL:[3,0],fR:[17,0],hM:A===2?[17,-34,1]:[30,-8],hO:A===2?[-4,-33,1]:[24,-6],wa:A===2?-.4:.6});
   R(5,[4,-23],A===2?.14:.3,{l:A===2?1:2,h:[0,.5],fL:[-4,0],fR:[17,0],hM:A===2?[17,-40,1]:[24,-22],hO:A===2?[-8,-38,1]:[6,-24],wa:A===2?-.55:.5});}}
 return K;}
function specOf(dir,A,sub,lie,BL){let K=(dir>0?frontSpec:backSpec)(A,lie);if(sub===1)K=crutch(K,A,dir,BL);else if(sub===2)K=swing(K,A,dir);return K;}
// Wann die Waffe wieder in der Hand ist (bisher ab der Hälfte)
const HOLD={b:[.52,.5,.24],f:[.52,.5,.31]};
const mixA=(arr,s)=>s<=.5?mix(arr[0],arr[1],s/.5):mix(arr[1],arr[2],(s-.5)/.5);
const clips=new Map();
function clipOf(dir,sub,lv,lie,BL){const id=dir+'|'+sub+'|'+lv+'|'+lie.toFixed(2)+'|'+Math.round(BL/4);let C=clips.get(id);if(C)return C;
 const keyed=A=>specOf(dir,A,sub,lie,BL).map(k=>key(k.p,k.P,k.t,k.o));
 let K;if(lv===0)K=keyed(1);// bisher
 else{const s=(lv-1)/9,A0=keyed(0),A1=keyed(1),A2=keyed(2);K=A1.map((k,i)=>{const a=s<=.5?A0[i]:A1[i],b=s<=.5?A1[i]:A2[i],u=s<=.5?s/.5:(s-.5)/.5;return {p:mix(a.p,b.p,u),v:a.v.map((x,c)=>mix(x,b.v[c],u))};});}
 let hold=lv===0?P.holdRise:mixA(HOLD[dir>0?'f':'b'],(lv-1)/9);
 if(sub===1&&lv!==0)hold=Math.min(hold,K[3].p-.02);// gestützt: Waffe vor dem Aufstützen in der Hand
 C={K:finish(K),hold,lv,s:lv?(lv-1)/9:.5,BL};clips.set(id,C);return C;}

// ---------------------------------------------------------------- Haltung aus dem Ablauf (wie sturz-fx.js clipFx, dazu Zittern/Einsacken)
const LIE_START={lean:null,l:{fx:-10,fy:0,kx:-9,ky:-18.2,ft:0},r:{fx:12,fy:-2,kx:17,ky:-13.2,ft:0},m:{x:2,y:-35},o:{x:-17,y:-26}};
const buf=new Array(N);
function clipFx(a,C,p,time,o){const v=evalClip(C.K,cl(p,0,1),buf).slice();
 // Anfänger: zittern beim Abstützen, sacken beim Hochdrücken einmal ein (Bild 4→5)
 if(C.lv>0&&C.s<.6){const A=Math.pow(1-C.s/.6,1.5),ph=o.ph||0,tr=bump(p,.18,.9)*A*P.tremble,sg=bump(p,(C.K[4].p+C.K[5].p)/2-.02,C.K[5].p+.05)*A*P.sag;
  v[1]+=Math.sin(time*21+ph)*.45*tr+3.2*sg;v[2]+=Math.sin(time*15.5+ph*1.7)*.022*tr+.08*sg;v[5]+=sg*1.2;
  for(const i of [10,12]){v[i]+=Math.sin(time*24+ph+i)*.55*tr;v[i+1]+=Math.sin(time*19+ph*2+i)*.45*tr;}
  v[16]+=Math.sin(time*13+ph)*.06*tr;}
 // Spitze nie in den Boden (Boden bei 0): Klinge zur Waagerechten drehen
 if(o.hold&&C.lv>0){const BL=C.BL||34,ty=v[11]+Math.sin(v[16])*BL;if(ty>.5){const m=cl((.5-v[11])/BL,-1,1),lim=Math.asin(m),c=Math.cos(v[16]);v[16]=c>=0?lim:Math.PI-lim;}}
 // Schaft/Klinge nie durchs Gesicht (Kopf um Brust + (1, −16)): Waffe nach vorn flacher drehen (Speer: auch das hintere Schaftende)
 if(o.hold&&C.lv>0){const X0=xfOf(v[0],v[1],v[2]),hd=toW(X0,v[3]+1+v[4],-66+v[5]),BL=C.BL||34,back=BL>45?26:6,
   hit=A=>{for(let q=-back;q<=BL;q+=2){const x=v[10]+Math.cos(A)*q-hd[0],y=v[11]+Math.sin(A)*q-hd[1];if(x*x+y*y<110)return true;}return false;};
  for(let i=0;i<8&&hit(v[16]);i++)v[16]+=Math.cos(v[16])>=0?-.05:.05;for(let i=0;i<16&&hit(v[16]);i++)v[10]+=.6;}
 const X=xfOf(v[0],v[1],v[2]),w=o.end?sm((p-(1-P.blendOut))/P.blendOut):0,start=o.start||null,sk=start?1-sm(p/P.blendIn):0,b=a.g.body;
 if(o.breath){v[1]+=Math.sin(time*3.4+(a.seed||0))*.7*o.breath;v[5]+=Math.sin(time*3.4+(a.seed||0)-.6)*.8*o.breath;}
 return {T:X,S:false,C:false,w,ks8:true,hx:v[4]*(1-w),hy:v[5]*(1-w),sh:cl(Math.abs(v[2])/1.1,0,1),hold:o.hold,
  lift:l=>mix(X.ty,l,w),tilt:t=>mix(X.t,t,w),tx:x=>mix(X.tx,x,w),
  lean:l=>mix(sk>0&&start.lean!=null?mix(v[3],start.lean,sk):v[3],l,w),
  leg(side,hip,foot,knee,ft){const L=side==='l',f=toB(X,L?v[6]:v[8],L?v[7]:v[9]);let fx=f[0],fy=f[1],dx=fx-hip.x,dy=fy-hip.y,d=Math.hypot(dx,dy);if(d>LEG*2-.6){const s=(LEG*2-.6)/d;fx=hip.x+dx*s;fy=hip.y+dy*s;}
   let kn=solve(hip,fx,fy,-1),kx=kn.x,ky=kn.y,fa=(L?v[14]:v[15])-X.t;
   if(sk>0){const c=start[side];if(c){fx=mix(fx,c.fx,sk);fy=mix(fy,c.fy,sk);kx=mix(kx,c.kx,sk);ky=mix(ky,c.ky,sk);fa=mix(fa,c.ft,sk);}}
   foot.x=mix(fx,foot.x,w);foot.y=mix(fy,foot.y,w);knee.x=mix(kx,knee.x,w);knee.y=mix(ky,knee.y,w);return mix(fa,ft,w);},
  hands(m,o2,wa,sh){const out={m,o:o2,a:wa};
   for(const [side,i,cur,key2] of [['r',10,m,'m'],['l',12,o2,'o']]){if(b[side+'ua']?.fracture||b[side+'fa']?.fracture)continue;const h=toB(X,v[i],v[i+1]);let x=h[0],y=h[1];
    if(sk>0&&start[key2]){x=mix(x,start[key2].x,sk);y=mix(y,start[key2].y,sk);}
    const r=sh[side],dx=x-r.x,dy=y-r.y,d=Math.hypot(dx,dy);if(d>ARM){x=r.x+dx/d*ARM;y=r.y+dy/d*ARM;}out[key2]={x:mix(x,cur.x,w),y:mix(y,cur.y,w)};}
   const want=v[16]-X.t,dd=Math.atan2(Math.sin(wa-want),Math.cos(wa-want));out.a=want+dd*w;return out;}};}

// ---------------------------------------------------------------- welches Aufstehen läuft, welche Stufe
// Klingenlänge (Hand bis Spitze, Figurenmaß) für „auf die Waffe gestützt“; Speer/Dreizack lang, Dolch und Faust kurz
const BLADE={1:62,5:58,3:20,4:30,2:30};const bladeOf=w=>w.id==='fist'?14:BLADE[w.sprite]??34;
function riseP(a){const g=a.g;if(!g||g.dead||a.down||a.rex||a.hahn||a.lion||a.draggedBy||a.grabbedBy||a.splitPiece||g.bisected||a.neckFinishTimer>0||a.finishReaction!==undefined||a.rearFinish||a.state==='crawl'||a.fallFxOff)return null;
 if(!(a.fallTimer>0))return null;const rise=a.riseDuration||1.25;if(!(a.fallTimer<rise||a.state==='rising'))return null;return cl(1-a.fallTimer/rise,0,1);}
function track(a,p){const K=a._ksAufstehen||(a._ksAufstehen={n:0,on:false,cur:null,hit:false,taken:0,lastP:0});
 if(p==null){K.on=false;return null;}
 // neues Aufstehen: vorher nicht im Aufstehen, oder deutlich zurückgesprungen (erneut gestürzt und wieder aufgestanden)
 if(!K.on||p<K.lastP-.3){K.on=true;K.n++;const C=pick(a,K.n+300000,'rise');C.dir=a._ksDir!=null?a._ksDir:(a.fallSide||-1)>0?1:0;K.cur=C;K.hit=false;K.taken=a.taken||0;}
 if((a.taken||0)!==K.taken)K.hit=true;K.lastP=p;return K;}
// eigene Haltung (null = bisher bzw. nicht zuständig)
function ksPose(a,time){const p=riseP(a);const K=track(a,p);if(!K)return null;const w=M.weapon?M.weapon(a):null;
 if(!w||!KS.applies(a,w,'rise')||K.hit)return null;const C=K.cur,lie=a.agony?.lie||LIE;
 const c=clipOf(C.dir,C.sub,C.lv,lie,bladeOf(w));
 return clipFx(a,c,p,time,{end:true,start:LIE_START,hold:p>=c.hold,breath:a.riseHold>0?1:0,ph:C.ph});}
// bisher (genau wie sturz-fx.js), für den Ersatz im Editor
function oldPose(a,time){const p=riseP(a);if(p==null)return null;const dir=(a.fallSide||-1)>0?1:-1,lie=a.agony?.lie||LIE;
 return clipFx(a,clipOf(dir>0?1:0,0,0,lie,34),p,time,{end:true,start:LIE_START,hold:p>=P.holdRise,breath:a.riseHold>0?1:0});}
// zwei Haltungen mischen (Spiel: Beginn des Aufstehens aus der gemerkten Liegehaltung von sturz-fx.js)
function mixFx(A,B,k){if(!A||k>=1)return B;if(k<=0)return A;const T=B.T;
 return {T,S:false,C:false,ks8:true,w:B.w,hx:mix(A.hx,B.hx,k),hy:mix(A.hy,B.hy,k),sh:mix(A.sh,B.sh,k),hold:k<.5?A.hold:B.hold,
  lift:l=>mix(A.lift(l),B.lift(l),k),tilt:t=>mix(A.tilt(t),B.tilt(t),k),tx:x=>mix(A.tx(x),B.tx(x),k),lean:l=>mix(A.lean(l),B.lean(l),k),
  leg(side,hip,foot,knee,ft){const f1={...foot},k1={...knee},a1=A.leg(side,hip,f1,k1,ft),f2={...foot},k2={...knee},a2=B.leg(side,hip,f2,k2,ft);
   foot.x=mix(f1.x,f2.x,k);foot.y=mix(f1.y,f2.y,k);knee.x=mix(k1.x,k2.x,k);knee.y=mix(k1.y,k2.y,k);return mix(a1,a2,k);},
  hands(m,o,wa,sh){const x=A.hands(m,o,wa,sh)||{m,o,a:wa},y=B.hands(m,o,wa,sh)||{m,o,a:wa},d=Math.atan2(Math.sin(y.a-x.a),Math.cos(y.a-x.a));
   return {m:{x:mix(x.m.x,y.m.x,k),y:mix(x.m.y,y.m.y,k)},o:{x:mix(x.o.x,y.o.x,k),y:mix(x.o.y,y.o.y,k)},a:x.a+d*k};}};}

// ---------------------------------------------------------------- Anschluss an den Ganzkörper-Haken (M.fallFx)
function install(){const F=M.fallFx;if(F?._ks8)return;
 if(F&&F.pose){// sturz-fx.js geladen (Spiel): nur das Aufstehen ersetzen
  const orig=F.pose,origBusy=F.busy;F.pose=(a,time)=>{const o=orig(a,time);if(!KS.active||!o||o.S)return o;const mine=ksPose(a,time);if(!mine)return o;const p=riseP(a);return mixFx(o,mine,sm((p||0)/P.blendIn));};
  F.busy=a=>origBusy?origBusy(a):false;F._ks8=true;return;}
 // Könnensstufen-Editor ohne sturz-fx.js: kleiner Ersatz nur fürs Aufstehen; Sturz und Liegen bleiben wie in arena.js
 M.fallFx={_ks8:true,shim:true,active:true,get on(){return KS.active;},P:{...P},
  pose:(a,time)=>{if(!KS.active)return null;return ksPose(a,time)||oldPose(a,time);},
  busy:a=>KS.active&&riseP(a)!=null,onDown(){}};}
install();

// ---------------------------------------------------------------- Treffer im Aufstehen: ab dem Treffer bisher
const R=M.combatResponses;if(R?.impact&&!R._ks8){const base=R.impact;R.impact=function(a,b,...rest){if(b?._ksAufstehen?.on&&riseP(b)!=null)b._ksAufstehen.hit=true;return base.call(this,a,b,...rest);};R._ks8=true;}

// ---------------------------------------------------------------- Eintrag und Könnensstufen-Editor
// Vorführung: liegen (Rest), aufstehen (gleiche Dauer für alle), stehen (Erholung). Standbilder: „Ausholen“ = sich
// abstützen (18 %), „vor dem Treffer“ = Knie/Hocke (45 %), „Treffer“ = hochstemmen (65 %), „Nachschwung“ = aufrichten (88 %).
const RISE=1.5,LIE_T=.6,STAND_T=.7,FREEZE={wind:.18,early:.45,hit:.65,follow:.88};
let only=false;const tk={last:-1e9};
function setRise(a,p,dir,sub){a._ksDir=dir;a._ksSub=sub;a.fallSide=dir?1:-1;a.down=false;a.riseHold=0;a.riseDuration=RISE;a.fallDuration=99;a.wind=0;a.swing=0;a.pendingStrike=null;a.hit=0;a.contactPoint=null;a.block=false;a.dodgeTimer=0;a.guardTime=0;
 if(p<0){a.state='fallen';a.fallTimer=RISE+.4;}else if(p<1){a.state='rising';a.fallTimer=Math.max(1e-4,RISE*(1-p));}else{a.state='idle';a.fallTimer=0;}}
KS.plug('rise',{name:'Aufstehen',SUB,DIR,spear:true,
 // Aufstehtechnik (moves.rise) und Gleichgewicht (stats.balance), halb und halb (Empfehlung ohne Rückfrage)
 skill:a=>((a.g?.moves?.rise||0)+(a.g?.stats?.balance||0))/2,
 editor:{label:'Aufstehen (KS8)',count:'Aufstehen',layout:{dx:96,foe:46},
  params:(T,o)=>{only=!!(o.mode==='fight'&&o.only);},
  setup:o=>{install();tk.last=-1e9;if(o.mode!=='fight')for(const a of o.figs)setRise(a,-1,0,null);},
  drive:c=>{install();const b=c.battle;if(!b)return;
   if(c.mode==='fight'){// nur diese Bewegung: wer steht und nicht gerade kämpft, wird ab und zu umgeworfen (nur im Editor)
    if(!only)return;const t=b.time;if(t-tk.last<3.2)return;const st=b.actors.filter(a=>!a.g.dead&&!a.down&&!(a.fallTimer>0)&&!(a.wind>0)&&!(a.swing>0));if(st.length<2)return;
    const v=st[Math.floor(t/3.2)%st.length];if(M.knockdown?.(v,'Aus dem Gleichgewicht (Editor)',1.6+(Math.floor(t)%3)*.4))tk.last=t;return;}
   const per=LIE_T+RISE+STAND_T;let tc=c.clock%per,loop=Math.floor(c.clock/per);
   if(c.freeze&&FREEZE[c.freeze]!=null)tc=LIE_T+RISE*FREEZE[c.freeze];if(c.at!=null){tc=LIE_T+c.at;loop=0;}
   const dir=c.dir==='cycle'?loop%2:+c.dir,sub=c.sub==='auto'?null:+c.sub,p=(tc-LIE_T)/RISE;
   for(const a of c.figs){a.a=0;setRise(a,p<0?-1:p,dir,sub);}
   for(const f of c.foes){f.wind=0;f.swing=0;f.state='idle';f.pendingStrike=null;f.hit=0;f.contactPoint=null;}},
  current:a=>a._ksAufstehen?.on&&!a._ksAufstehen.hit?a._ksAufstehen.cur:null}});
// für Tests und Bildbogen
KS.rise={P,SUB,DIR,RISE,LIE_T,FREEZE,clipOf,riseP,ksPose,oldPose,install,bladeOf,specOf,
 timing:()=>({rise:RISE,lie:LIE_T,stand:STAND_T,freeze:FREEZE})};
})();
