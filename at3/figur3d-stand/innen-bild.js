// WAS DIE DATEI TUT: KD4c1: macht das Innenleben sichtbar. KD4BLUT: Blut, blaue Flecken und Blässe auf der Haut der 3D-Figur (eigenes Tonbild, gleiches Netz). Der Röntgenblick steht seit KD4c1-6 in roentgen.js.
(function(){'use strict';const{lies,T,TEIL,qd}=KD3PHYSIK,TB=F3.TB,K=F3.K,mix=F3.mix,cl=F3.cl,hash=(a,b=0)=>{let h=Math.imul(a*374761393+b*668265263|0,1274126177);h^=h>>>13;h=Math.imul(h,1274126177);return((h^h>>>16)>>>0)/4294967296};
// ══════ Haut ══════ wo auf dem Mann liegt jeder Punkt des Tonbilds? Einmal je Mann. raum: 'r' Rumpf und Hals (ruhende Figur), 'k' Kopf, sonst Nummer des Körperteils
const ORT=new WeakMap(),teilVon={[K.kopf]:'k',[K.gesicht]:'k'};for(const s of['R','L'])for(const[a,b]of[['oberarm','oberarm'],['unterarm','unterarm'],['hand','unterarm'],['schenkel','schenkel'],['wade','wade'],['fuss','fuss']])teilVon[K[a+s]]=T[b+s];
function orte(m){let R=ORT.get(m);if(R)return R;R=[];const da=new Uint8Array(TB*TB),{V,I,tb}=m.netz,Z=F3.BREIT,P=i=>{const a=V[i*Z+11];let p=[V[i*Z],V[i*Z+1],V[i*Z+2]],r;if(a===40)return null;if(a===K.becken||a===K.brust)r='r';else if(a===K.hals){r='r';p=[p[0],F3.CY-3-p[1],p[2]-.6]}else{r=teilVon[a];if(r==null)return null;if(a===K.handR||a===K.handL)p[1]+=14}return{r,p,u:V[i*Z+6],v:V[i*Z+7]}};
 for(let i=0;i<I.length;i+=3){const a=P(I[i]),b=P(I[i+1]),c=P(I[i+2]);if(!a||!b||!c)continue;const x0=Math.floor(Math.min(a.u,b.u,c.u)),x1=Math.ceil(Math.max(a.u,b.u,c.u)),y0=Math.floor(Math.min(a.v,b.v,c.v)),y1=Math.ceil(Math.max(a.v,b.v,c.v)),d=(b.v-c.v)*(a.u-c.u)+(c.u-b.u)*(a.v-c.v);if(Math.abs(d)<1e-6)continue;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const q=y*TB+x;if(x<0||y<0||x>=TB||y>=TB||da[q]||!tb[q*4+3])continue;const s=((b.v-c.v)*(x+.5-c.u)+(c.u-b.u)*(y+.5-c.v))/d,t=((c.v-a.v)*(x+.5-c.u)+(a.u-c.u)*(y+.5-c.v))/d,w=1-s-t;if(s<-.02||t<-.02||w<-.02)continue;da[q]=1;R.push({q,r:a.r,x,y,p:[0,1,2].map(k=>a.p[k]*s+b.p[k]*t+c.p[k]*w)})}}
 ORT.set(m,R);return R}
const raum=(t,p)=>t===T.kopf?['k',p]:t===T.brust?['r',[p[0],p[1]+F3.CY,p[2]]]:t===T.becken?['r',[p[0],p[1]-30,p[2]]]:[t,p];
// Farben: Haut in fünf Stufen Blässe, dazu Blut, offene Wunde, blauer Fleck
const FARB=new WeakMap();function farben(m,blass){let F=FARB.get(m);if(!F)FARB.set(m,F={});if(F[blass])return F[blass];const H=m.B.HA-1,f=blass/4,neu=m.netz.farben.map((r,i)=>i===H?r.map((c,j)=>mix(c,['#dcd8c4','#c3c0ae','#a6a698','#878a82','#6f736f','#5d615f'][Math.min(j,5)],f*.6)):r);neu.push(['#b5352a','#96251e','#7d1c19','#651616','#521214','#420f12'],['#5a1014','#4a0d12','#3d0b10','#330a0e','#2b090d','#24080b'],['#8a5f78','#745069','#614360','#4f3852','#443147','#3a2b3e'].map(c=>mix(c,m.skin,.22)));return F[blass]=neu}
const STAND=new Map();
// wunden = I.spuren (Ort am Teil, Art, Kante), je Wunde menge = wie viel Blut außen schon geflossen ist
window.KD4BLUT=(m,name,blass,stufen,spuren)=>{const NA=m.narben,G0=NA?m.vorlage:m,PZ=G0.B.spur&&F3.ruestStoff?F3.ruestStoff(G0):null/* KD8h1: Blech und Leder bekommen keinen blauen Fleck, Risse und Löcher bleiben unter dem Blut zu sehen */,key=name+blass+'/'+stufen.join()+(NA?'#'+NA.nr+'.'+NA.stand:'');let q=STAND.get(key);if(q)return q;const F=farben(G0,blass),n=F.length,BL=n-2,WU=n-1,FL=n,tb=m.netz.tb.slice(),R=orte(G0);
 spuren.forEach((s,i)=>{const st=stufen[i]||0,ka=s.kante,PT=ka?[-1,-.6,-.2,.2,.6,1].map(f=>s.p.map((v,k)=>v+ka[k]*f)):[s.p],lang=s.art==='stumpf'?(st>1?st*1.3:0):st<1?0:1.6+st*3.1,quellen=PT.map(p=>raum(s.t,p));
  // das Blut läuft am Bein weiter nach unten
  const t0=s.t,folgt=[];if(/^schenkel/.test(TEIL[t0]))folgt.push([t0+1,-15.2,0]);
  for(const o of R){let f=0;if(PZ&&PZ[G0.netz.tb[o.q*4]]&&(s.art==='stumpf'||NA&&m.netz.maske[o.q]>2))continue;for(let j=0;j<quellen.length;j++){const[r,p]=quellen[j];let d0=1e9,dx,dy,dz;if(o.r===r){dx=o.p[0]-p[0];dy=o.p[1]-p[1];dz=o.p[2]-p[2];d0=Math.hypot(dx,dy,dz)}else{const g=folgt.find(g=>g[0]===o.r);if(!g)continue;dx=o.p[0]-p[0];dy=o.p[1]-g[1]-p[1];dz=o.p[2]-p[2];d0=Math.hypot(dx,dy,dz)}
    const h=hash(o.x,o.y);if(s.art==='stumpf'){if(d0<(4.4+st*.3)*(.72+.45*h)&&!f)f=FL;if(st>1&&d0<1.7+st*.25*h)f=BL}else{const kern=s.art==='schnitt'?1.05:1.25;if(d0<kern){f=WU;break}if(d0<kern+.6+st*.35*(.4+h)&&f!==WU)f=BL}
    // Rinnsale: ungleich lang, werden nach unten schmaler
    const l=lang*(.55+.6*hash(j*7+i,3)),b=(1.15+st*.12)*(1-.45*cl(dy/(l||1),0,1));if(l&&dy>0&&dy<l&&Math.abs(dx+Math.sin(dy*.9+j)*.35)<b&&Math.abs(dz)<3.4&&f!==WU)f=BL}
   if(f){tb[o.q*4]=f;tb[o.q*4+1]=f===BL&&hash(o.x*3,o.y)>.8?1:0}}});
 q={...m,vorlage:m,netz:{...m.netz,tb,farben:F}};STAND.set(key,q);q.blutKey=key;return q};KD4BLUT.raus=q=>STAND.delete(q.blutKey);// große Kämpfe: altes Blutbild vergessen, dazu C.vergiss (chip.js)

})();
