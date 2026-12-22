'use strict';
// WAS DIE DATEI TUT: GEMEINSAME RÜSTUNG FÜR NAHAUFNAHMEN (ST7e1, Regel 13 im STIER_FAHRPLAN.md): liest alle Rüstungsteile, Schild und Waffe eines Gladiators aus seinen Gegenständen und malt sie im Raster der Nahaufnahmen.
// =====================================================================================================
// · Für alle Tiere gedacht (Stier jetzt, Bär und Katze später): kennt kein Tier, keine Bühne und keine Leinwand. Gemalt wird über eine Rückruffunktion put(x, y, '#rrggbb')
//   in Rasterpunkten; Maßstab fest 2,05 Rasterpunkte je cm wie das Gesicht des Spiels (M.faceShot), damit Teile aus verschiedenen Nahaufnahmen zusammenpassen.
// · Teile (aus M.armorDefs des Spiels): Helm (malt M.faceShot), Brustpanzer, Schulterpanzer links/rechts, Armschienen links/rechts (als Manica: Schienen vom Oberarm bis zum
//   Handgelenk), Beinschienen links/rechts (Oberschenkelschutz, Kniebuckel, Schiene am Schienbein), dazu Gürtel und Schurz in den Farben des Brustpanzers, Schild und Waffe.
//   Material und Farbe je Teil aus M.itemLook (Metall: Bänder mit Lichtkante; Leder: gewickelte Riemen, Nähte, Nieten ab Stufe 3; verstärkt: Leder mit Metallschienen).
// · Bausteine (alle rein, ohne Zustand außer dem Farbspeicher):
//   kit(g, fresh)              → {chest, helm, sh:[rechts,links], arm:[rechts,links], leg:[rechts,links], belt, skirt, shield, weapon}; i = 0 seine rechte, 1 seine linke Seite
//   at(kit, teil)              → Rüstungsteil an einer Körperstelle des Spiels ('chest','belly','ls','rs','lua','rfa','lt','rsh' …) oder null
//   ramp(teil)                 → 6 Töne dunkel … hell (Kante, Schatten, Mitte, Grund, Licht, Glanz)
//   px(teil, ti, u, s, x, y)   → Farbe eines Bildpunkts auf einem runden Glied unter dem Teil (ti Lichtstufe 0–5, u quer −1…1, s Rasterpunkte längs des Glieds)
//   pauldron(put, cx, y0, w, sd, teil)      → Schulterpanzer als drei überlappende Schienen (sd −1 Bildseite links, +1 rechts)
//   belt(put, mid, hw, y, kit, seed, rows)  → Gürtel mit Beschlägen; skirt(...) Schurz mit Riemen (Baltea) ab Zeile y
//   weapon(put, H, ang, kit, opt)           → Waffe in der Faust H = [x, y], Klinge in Richtung ang (Bogenmaß); opt.len kürzt
//   shield(put, H, kit, face)               → Schild an der Faust, face 0 … 1 (0 = Kante, 1 = ganz von vorn)
//   ST7e2: knee(put, c, r, teil) Kniebuckel; foot(put, A, dir, len, w, töne) Fuß mit Sandale; shieldFlat(put, c, kit, flach) Schild flach am Boden;
//   nackt(g, 'waffen'|'alles') derselbe Mann ohne Waffen bzw. ohne alles (Grundlage der getrennten Ebenen in dist/stier-ebenen.js)
// · Nur Darstellung, ändert keinen Kampfwert und keinen Spielstand. Notausschalter: ?nahRuestung=0 (dann malen die Nahaufnahmen wie vor ST7e).
// =====================================================================================================
(()=>{
const M=window.MG;
let off=false;try{off=new URLSearchParams(location.search).get('nahRuestung')==='0';}catch{}
const PXCM=2.05,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const hx=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:null;
const mix=(a,b,k)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=p(hx(a)||'#808080'),y=p(hx(b)||'#808080');return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('');};
const hsh=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s);};
// Ein Teil: Material, Grundfarbe, Platten, Kante, Besatz, Nieten, Stufe. Leder des Spiels steht in itemLook(…).metal (leatherLooks), verstärkt in .leather mit Platten .metal
function piece(i,haut=null){if(!i)return null;const NG=i.modell&&M.modellRuestung?.(i)||null;/* NG3: Arsenal-Satz */let lk={};try{lk=M.itemLook(i)||{};}catch{}const mat=i.material==='leather'?'leather':i.material==='medium'?'medium':'metal',q=i.q||0;
 const base=hx(NG?.grund(i,haut))||hx(mat==='medium'?lk.leather:lk.metal)||(mat==='metal'?'#9aa3a8':'#7b5a38');
 return {id:i.def||i.id,mat,q,base,plate:hx(lk.metal)||'#9aa3a8',edge:hx(lk.edge)||mix(base,'#ffffff',.35),trim:hx(lk.trim)||mix(base,'#000000',.4),dark:hx(lk.dark)||mix(base,'#000000',.5),stud:hx(lk.stud)||hx(lk.edge)||'#c9d2d6',cloth:hx(lk.cloth),...(NG?{ng:NG,stueck:i}:null)};}
const SLOT={helm:'helm',chestplate:'chest',leftshoulder:['sh',1],rightshoulder:['sh',0],leftarm:['arm',1],rightarm:['arm',0],leftleg:['leg',1],rightleg:['leg',0]};
const KC=new WeakMap();
function kit(g,fresh=false){if(!g)return null;const c=KC.get(g);if(!fresh&&c&&c.when>performance.now()-500)return c.k;// kurz gemerkt: die Ausrüstung ändert sich mitten in einer Nahaufnahme nicht
 const k={helm:null,chest:null,sh:[null,null],arm:[null,null],leg:[null,null],shield:null,weapon:null,belt:null,skirt:null};let gu=null;
 if(!off){let items=[];try{items=M.armorItems(g)||[];}catch{}
  if(M.beltNah)gu=M.beltNah.von(g);
  for(const i of items){const sl=i.def||i.id,s=Object.hasOwn(SLOT,sl)?SLOT[sl]:null;if(!s)continue;const p=piece(i,g.appearance?.skin);if(!p)continue;if(Array.isArray(s))k[s[0]][s[1]]=p;else k[s]=p;}
  try{const sh=M.gear?.(g,'shield');if(sh){let lk={};try{lk=M.itemLook(sh)||{};}catch{}k.shield={def:sh.def||'roundshield',wood:hx(lk.wood)||'#7b5a38',metal:hx(lk.metal)||'#9aa3a8',edge:hx(lk.edge)||'#c9d2d6',trim:hx(lk.trim)||'#59432f',cloth:hx(lk.cloth)||'#695c46'};if(sh.modell)k.shield.stueck=sh;}}catch{}
  try{const w=M.gear?.(g,'secondary')||M.gear?.(g,'weapon');if(w){let lk={};try{lk=M.itemLook(w)||{};}catch{}k.weapon={def:w.def||'gladius',metal:hx(lk.metal)||'#a9b2b6',edge:hx(lk.edge)||'#e6ecee',trim:hx(lk.trim)||'#59432f'};if(w.modell)k.weapon.stueck=w;}}catch{}}
 // Gürtel und Schurz aus dem Gegenstand: Farben des Brustpanzers (Besatz, Nieten, Stoff), sonst Tunika in der Farbe der Figur
 const A=g.appearance||{},ch=k.chest;
 k.belt={col:ch?(ch.mat==='metal'?ch.trim:ch.dark):'#3a2a22',stud:ch?ch.stud:'#8c7861',plates:!!ch&&ch.mat!=='leather',straps:!!ch&&ch.q>=1};
 k.skirt={col:hx(ch?.cloth)||hx(A.cloth)||'#665748'};
 if(gu){k.belt.stueck=gu;k.gurt=piece(gu,A.skin);}/* GU5: der getragene Gürtel (guertel-nah.js); ohne ihn der vom Brustpanzer abgeleitete */
 KC.set(g,{k,when:performance.now()});return k;}
// Körperstelle des Spiels → Teil
function at(k,part){if(!k)return null;const p=String(part||'');
 if(p==='chest'||p==='belly'||p==='back'||p==='groin')return p==='groin'?null:k.chest||(p==='belly'&&k.gurt||null);
 if(p==='head'||p==='neck')return k.helm;if(p==='ls')return k.sh[1];if(p==='rs')return k.sh[0];
 if(/^l(ua|fa|h)$/.test(p))return k.arm[1];if(/^r(ua|fa|h)$/.test(p))return k.arm[0];if(/^l(t|sh|f)$/.test(p))return k.leg[1];if(/^r(t|sh|f)$/.test(p))return k.leg[0];return null;}
function ramp(t){if(t.rp)return t.rp;const b=t.base,m=t.mat==='metal';return t.rp=[mix(b,'#000000',.62),mix(b,'#000000',.38),mix(b,'#000000',.17),b,mix(b,'#ffffff',m?.22:.12),m?mix(t.edge,'#ffffff',.25):mix(b,'#ffffff',.26)];}
function plates(t){return t.pp||(t.pp=ramp({base:t.plate,edge:t.edge,mat:'metal'}));}
// Bildpunkt auf einem runden Glied unter dem Teil. Metall (Manica): Schienen alle 7 Rasterpunkte (3,4 cm), oben je eine Lichtkante, unten eine Schattenfuge, Glanzstreif.
// Leder: gewickelte Riemen schräg mit Naht, Nieten ab Stufe 3. Verstärkt: Leder mit drei Metallschienen längs und Nieten.
function px(t,ti,u,s,x,y){const R=ramp(t);ti=cl(Math.round(ti),0,5);if(ti===0)return R[0];if(t.ng){const c=t.ng.textur(t.stueck,u,s);return c?mix(c,ti<3?'#000000':'#ffffff',[0,.34,.16,0,.1,.2][ti]):R[ti];}
 if(t.mat==='metal'){const m=((s%7)+7)%7;if(m<1)return R[1];if(m<2)return R[Math.min(5,ti+1)];if(u>-.62&&u<-.4&&ti>=3)return R[5];return R[ti];}
 if(t.mat==='leather'){const w=((s+u*5)%9+9)%9;if(w<1)return R[Math.max(1,ti-2)];if(t.q>=3&&Math.abs(u)<.18&&((s%18)+18)%18>=8&&((s%18)+18)%18<10)return t.stud;return R[ti];}
 const P=plates(t);for(const c of [-.48,0,.48])if(Math.abs(u-c)<.13){if(((s%11)+11)%11<1.2)return t.stud;return P[Math.min(5,ti+(Math.abs(u-c)<.05?1:0))];}
 return R[ti];}
// Schulterpanzer: drei überlappende, gewölbte Schienen über dem Schultermuskel (Licht von links oben), die oberste mit Besatz; w halbe Breite in Rasterpunkten
function pauldron(put,cx,y0,w,sd,t){if(!t)return;if(t.ng){t.ng.schulterNah(put,t.stueck,cx,y0,w,sd);return;}const R=ramp(t),L=t.mat==='medium'?plates(t):R;
 for(let j=2;j>=0;j--){const top=y0+j*6,hw=w*(1.04+.07*j),h=9;
  for(let y=Math.floor(top-4);y<=top+h;y++)for(let x=Math.floor(cx-hw);x<=Math.ceil(cx+hw);x++){const u=(x-cx)/hw,arc=top-4*(1-u*u);if(y<arc||Math.abs(u)>1)continue;
   const n=Math.sqrt(Math.max(0,1-u*u)),lv=.5+.5*(-.6*u+.78*n),dy=(y-arc)/(top+h-arc+1e-6);let ti=Math.round(lv*4.6+.2-dy*1.2);
   let c=(Math.abs(u)>.92||y>=top+h)?L[0]:y<arc+1.2?(j===0?t.edge:L[Math.min(5,ti+1)]):L[cl(ti,1,5)];
   if(t.mat==='leather'&&j===0&&y>=top+h-1)c=t.trim;if(t.q>=2&&Math.abs(x-cx-sd*hw*.55)<1.2&&Math.abs(y-(top+3))<1.2)c=t.stud;put(x,y,c);}}}
// Gürtel (rows Zeilen ab y) mit Beschlägen, Schnalle in der Mitte; mid, hw: Mitte und halbe Breite der Hüfte
// GU5: Zeilenmaler des getragenen Gürtels für Männer, deren Arme zeilenweise darüberkommen; null ohne Gürtel
const guertel=(mid,hw,y,k,bis,schnitt)=>k?.belt?.stueck?M.beltNah?.zeilen(k.belt.stueck,mid,hw,y,bis,schnitt)||null:null;
function belt(put,mid,hw,y,k,seed=0,rows=8){const b=k?.belt||{col:'#3a2a22',stud:'#8c7861'};if(b.stueck)return;/* GU5: malt guertel() */const R=[mix(b.col,'#000000',.45),b.col,mix(b.col,'#ffffff',.14)];
 for(let r=0;r<rows;r++)for(let x=Math.round(mid-hw);x<=Math.round(mid+hw);x++){const u=(x-mid)/hw;let c=r===0||r===rows-1?R[0]:u<-.6?R[2]:R[1];
  if(b.plates&&r>0&&r<rows-1){const m=((x-mid)%12+12)%12;if(m>=2&&m<10){c=r===1?mix(b.stud,'#ffffff',.25):r===rows-2?mix(b.stud,'#000000',.35):b.stud;if(m===5&&r===rows>>1)c=mix(b.stud,'#000000',.5);}}
  if(Math.abs(x-mid)<4&&r>0&&r<rows-1)c=r===1||Math.abs(x-mid)<1?'#e0c27a':'#b89a5a';if(Math.abs(u)>.97)c=R[0];put(x,y+r,c);}}
// Schurz ab Zeile y bis y+h (unten ausgefranst), darüber Riemen mit Nieten (Baltea), wenn der Brustpanzer welche hat
function skirt(put,mid,hw,y,h,k,seed=0){const col=k?.skirt?.col||'#665748',b=k?.belt;if(b?.stueck){y-=8;h+=8;}/* GU5: Stoff auch hinter dem Gürtel, sonst klafft der Schnitt schwarz */
 for(let x=Math.round(mid-hw);x<=Math.round(mid+hw);x++){const u=(x-mid)/hw,l=h-Math.round(hsh(seed+x*.37)*5);for(let j=0;j<l;j++){let c=Math.abs(u)>.92?mix(col,'#000000',.4):u>.3||(x-mid)%17===0?mix(col,'#000000',.22):u<-.5?mix(col,'#ffffff',.1):col;if(j===l-1)c=mix(col,'#000000',.45);put(x,y+j,c);}}
 if(!b?.straps||b.stueck)return;/* GU5: der echte Gürtel bringt seine Riemen mit */const n=7,sp=hw*1.1/n;for(let i=0;i<n;i++){const sx=Math.round(mid-hw*.55+i*sp),L=Math.round(h*.72+hsh(seed+i)*6);
  for(let j=0;j<L;j++)for(let d=-2;d<=2;d++){let c=Math.abs(d)===2?mix(b.col,'#000000',.4):d<0?mix(b.col,'#ffffff',.12):b.col;if(j%9===4&&Math.abs(d)<2)c=d<0?mix(b.stud,'#ffffff',.3):b.stud;if(j>=L-4&&Math.abs(d)<2)c=j===L-1?mix(b.stud,'#000000',.4):b.stud;put(sx+d,y+j,c);}}}
// Waffe: Griff in der Faust (Knauf hinter der Faust), Parierstange, Klinge bzw. Schaft mit Kopf in Richtung ang. Maße in cm × 2,05 (Gladius 50 cm Klinge, Speer 2 m)
const WF={dagger:['blade',22,2.2],short:['blade',42,2.8],gladius:['blade',50,3],long:['blade',75,2.6],greatsword:['blade',100,3.2],axe:['axe',58,0],doubleaxe:['axe2',80,0],throwaxe:['axe',40,0],
 club:['club',60,0],mace:['mace',62,0],hammer:['hammer',75,0],spear:['pole',200,0],trident:['tri',180,0],halberd:['hal',210,0],javelin:['pole',160,0],net:['net',0,0],bow:['bow',110,0],crossbow:['xbow',70,0]};
function weapon(put,H,ang,k,opt={}){const w=k?.weapon;if(!w)return;const f=WF[w.def]||WF.gladius,dx=Math.cos(ang),dy=Math.sin(ang),nx=-dy,ny=dx,S=PXCM,L=Math.min(f[1]*S,opt.len??1e9);if(w.stueck&&M.modellBild?.(w.stueck)&&window.AT3ARSENALBILD?.faust(put,H,ang,w.stueck,f[0]==='blade'?L+8:L||30))return;/* NG2 */
 const M2=[mix(w.metal,'#000000',.55),mix(w.metal,'#000000',.25),w.metal,mix(w.metal,'#ffffff',.25),w.edge],wood=['#2f2015','#4a3322','#6a4a30','#8a6642'],grip=[mix(w.trim,'#000000',.5),w.trim,mix(w.trim,'#ffffff',.2)];
 const dot=(s,q,c)=>put(Math.round(H[0]+dx*s+nx*q),Math.round(H[1]+dy*s+ny*q),c);
 const bar=(s0,s1,hw,pal,ridge=false,o=0)=>{for(let s=s0;s<=s1;s+=.5)for(let q=-hw;q<=hw;q+=.5){const u=q/Math.max(.5,hw),i=Math.abs(u)>.8?0:ridge&&Math.abs(u)<.2?pal.length-1:u<0?pal.length-2:1;dot(s,q+o,pal[cl(i,0,pal.length-1)]);}};
 if(f[0]==='net'){for(let s=-6;s<30;s+=1)for(let q=-10;q<=10;q+=1)if(((s+q)%5+5)%5===0||((s-q)%5+5)%5===0)dot(s,q+Math.sin(s*.3)*3,'#b8a98a');return;}
 if(f[0]==='bow'||f[0]==='xbow'){bar(-6,6,1.5,wood);for(let a=-1;a<=1;a+=.02){const s=Math.sin(a*1.3)*12,q=a*L/2;dot(s,q,wood[2]);dot(s+.5,q,wood[1]);}return;}
 const pole=['pole','tri','hal','hammer','axe','axe2','club','mace'].includes(f[0]);
 if(!pole){bar(-11,-8,2.6,M2);bar(-8,6,2,grip);bar(6,8,7,M2);// Knauf, Griff, Parierstange
  const tip=L*.12;for(let s=8;s<=8+L;s+=.5){const hw=(f[2]*S/2)*(s>8+L-tip?(8+L-s)/tip:1);for(let q=-hw;q<=hw;q+=.5){const u=q/Math.max(.5,hw);dot(s,q,Math.abs(u)>.85?M2[0]:Math.abs(u)<.15?M2[4]:u<0?M2[3]:M2[2]);}}return;}
 const shaft=L*(f[0]==='pole'||f[0]==='tri'||f[0]==='hal'?.86:.82);bar(-14,shaft,1.6,wood);
 if(f[0]==='pole'){for(let s=shaft;s<=L;s+=.5){const hw=4.5*(1-(s-shaft)/(L-shaft));for(let q=-hw;q<=hw;q+=.5)dot(s,q,Math.abs(q)<.6?M2[4]:q<0?M2[3]:M2[1]);}return;}
 if(f[0]==='tri'){bar(shaft,shaft+2,9,M2);for(const q of [-8,0,8])bar(shaft+2,L,1,M2,false,q);return;}
 if(f[0]==='club'){for(let s=shaft*.4;s<=L;s+=.5){const hw=2+5*(s-shaft*.4)/(L-shaft*.4);for(let q=-hw;q<=hw;q+=.5)dot(s,q,wood[Math.abs(q)>hw-1?0:q<0?3:2]);}return;}
 if(f[0]==='mace'){bar(shaft,L,7,M2);for(let i=0;i<5;i++)bar(shaft+i*2.5,shaft+i*2.5+1,9,M2);return;}
 if(f[0]==='hammer'){for(let s=shaft;s<=L;s+=.5)for(let q=-14;q<=10;q+=.5)dot(s,q,Math.abs(q)>12||s<shaft+1||s>L-1?M2[0]:q<-4?M2[3]:M2[2]);return;}
 const two=f[0]==='axe2'||f[0]==='hal';for(let s=shaft-12;s<=shaft+4;s+=.5){const r=(s-(shaft-12))/16;for(let q=0;q<=6+14*Math.sin(r*Math.PI);q+=.5){dot(s,q,q>3+14*Math.sin(r*Math.PI)?M2[4]:M2[2]);if(two)dot(s,-q,q>3+14*Math.sin(r*Math.PI)?M2[4]:M2[1]);}}
 if(f[0]==='hal')bar(shaft+4,L,1.2,M2);}
// Schild an der Faust, von der Seite getragen: face 0 Kante … 1 von vorn. Form nach Art (Buckler … Turmschild), Holz mit Brettfugen, Metallrand, Buckel
const SH={buckler:{r:15},smallshield:{r:25},roundshield:{r:34},scutum:{w:66,h:108},tower:{w:75,h:122}};
function shield(put,H,k,face=.4){const s=k?.shield;if(!s)return;const f=SH[s.def]||SH.roundshield,S=PXCM,fw=cl(face,.12,1),NG=s.stueck&&M.modellSchild?.(s.stueck);if(NG){/* NG3: Arsenal-Schild, gleiche Größe wie der Grundschild derselben Art */const hh=(f.r||f.h/2)*S;NG.raster(s.stueck,put,H[0],H[1]+(f.r?0:hh*.15),hh/({buckler:8,smallshield:10,roundshield:13,scutum:14,tower:18}[s.def]||13),fw);return;}const wood=[mix(s.wood,'#000000',.45),mix(s.wood,'#000000',.2),s.wood,mix(s.wood,'#ffffff',.12)];
 const hw=(f.r||f.w/2)*S*fw,hh=(f.r||f.h/2)*S,cy=H[1]+(f.r?0:hh*.15);
 for(let y=Math.floor(cy-hh);y<=cy+hh;y++){const v=(y-cy)/hh,row=f.r?Math.sqrt(Math.max(0,1-v*v)):Math.min(1,(1-Math.abs(v))*6)*.12+.88;if(row<=0)continue;
  for(let x=Math.floor(H[0]-hw*row);x<=H[0]+hw*row;x++){const u=(x-H[0])/(hw*row||1),edge=Math.abs(u)>1-3/(hw*row+1)||Math.abs(v)>1-3/hh,lit=u<-.3&&v<.3;
   let c=edge?(lit?s.edge:s.metal):((Math.round((x-H[0])/fw)%14+14)%14===0?wood[0]:lit?wood[3]:u>.5?wood[1]:wood[2]);
   if(!f.r&&!edge&&Math.abs(v)<.06)c=s.metal;put(x,y,c);}}
 const br=Math.max(4,hh*.2);for(let y=-br;y<=br;y++){const w=Math.sqrt(br*br-y*y)*fw;for(let x=-w;x<=w;x++)put(Math.round(H[0]+x),Math.round(cy+y),x+y<-br*.3?s.edge:x+y>br*.4?mix(s.metal,'#000000',.3):s.metal);}}
// ST7e2 Kniebuckel: gewölbte runde Platte mit Rand (Leder: gepolsterte Kappe), c = [x, y], r Halbmesser
function knee(put,c,r,t){if(!t)return;const R=t.mat==='medium'?plates(t):ramp(t);for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const q=Math.hypot(x,y)/r;if(q>1)continue;const n=Math.sqrt(1-q*q),lv=.5+.5*(-.6*x/r-.32*y/r+.74*n);
 put(Math.round(c[0]+x),Math.round(c[1]+y),q>.88?R[0]:q>.72?t.trim:R[cl(Math.round(lv*5),1,5)]);}}
// ST7e2 Fuß mit Sandale, von vorn bzw. oben gesehen: Knöchel A, Richtung dir (Bogenmaß, Knöchel → Zehen), Länge und halbe Breite in Rasterpunkten, T sechs Hauttöne dunkel … hell
function foot(put,A,dir,len,w,T){const dx=Math.cos(dir),dy=Math.sin(dir);for(let s=-3;s<=len;s+=.5)for(let q=-w;q<=w;q+=.5){const k=cl(s/len),hw=w*(.72+.28*Math.sin(Math.PI*Math.min(1,k*.8+.15)));if(Math.abs(q)>hw)continue;
  const u=q/hw,tip=s>len-1.5,toe=s>len-6&&Math.abs(((q+w)%(w*2/5))-.2)<.5;let c=T[Math.abs(u)>.86||tip?0:toe?1:u<-.2?4:u>.5?2:3];
  if(Math.abs(u)>.9)c='#2f2015';if([.15,.42,.66].some(z=>Math.abs(k-z)<.07)||Math.abs(u)<.1&&k<.7)c=u<0?'#7a5636':'#59402a';put(Math.round(A[0]+dx*s-dy*q),Math.round(A[1]+dy*s+dx*q),c);}}
// ST7e2 Schild flach am Boden (Blick schräg von oben): Mitte c, längs der Waagerechten, flach Verkürzung in die Tiefe (0,5 = Blick 30° über dem Boden)
function shieldFlat(put,c,k,flach=.55){const s=k?.shield;if(!s)return;const W=260,m=[];shield((x,y,col)=>{x=Math.round(x)+W;y=Math.round(y)+W;if(x>=0&&y>=0&&x<2*W&&y<2*W)m[y*2*W+x]=col;},[0,0],k,1);
 let y0=1e9,y1=-1e9,x0=1e9,x1=-1e9;m.forEach((v,i)=>{const x=i%(2*W)-W,y=((i/(2*W))|0)-W;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;});
 const hw=(x1-x0)/2,hh=(y1-y0)/2,my=(y0+y1)/2,mx=(x0+x1)/2,H=Math.round(hw*flach);for(let y=-H-3;y<=H;y++)for(let x=-Math.ceil(hh);x<=hh;x++){// um 90° gedreht: die hohe Seite liegt waagerecht
  const at=yy=>Math.abs(yy)>H?null:m[(Math.round(my+x)+W)*2*W+Math.round(mx+yy/flach)+W];const col=at(y);if(col){put(Math.round(c[0]+x),Math.round(c[1]+y),col);}else{const e2=at(y-3)||at(y-2)||at(y-1);if(e2)put(Math.round(c[0]+x),Math.round(c[1]+y),mix(s.metal,'#000000',.55));}}}
// ST7e2 Gladiator ohne Ausrüstung (nur fürs Malen): 'waffen' ohne Schild und Waffe, 'alles' auch ohne Rüstung; das Original bleibt unverändert. So entstehen die Ebenen Rüstung und Waffen.
// Unter einem Helm malt das Gesicht des Spiels (face-shots.js) den Kopf auf 78 % verkleinert. Damit der Kopf ohne Helm genau darunter passt, bekommt der Zwilling einen Platzhalter, der nur
// beim Verkleinern als Helm gilt und beim Malen des Helms fehlt (Reihenfolge der Abfragen in face-shots.js: erst Größe, dann Helm; so bleibt die Datei des Spiels unverändert).
const platzhalter=()=>{let n=0;return Object.defineProperty({def:'__proto__',id:'ohneHelm'},'helm',{get:()=>n++%2===0});};
function nackt(g,was='alles'){if(!g)return g;let items=[];try{items=M.armorItems(g)||[];}catch{}const helm=items.some(i=>i.def==='helm'),armor=was==='alles'?(helm?{helm:platzhalter()}:{}):Object.fromEntries(items.map((i,k)=>[k,i]));
 return {...g,enemyGear:{weapon:null,secondary:null,shield:null,armor}};}
window.NAH_RUESTUNG={PXCM,off,kit,at,ramp,px,pauldron,belt,guertel,skirt,weapon,shield,knee,foot,shieldFlat,nackt,WF,mix};
})();
