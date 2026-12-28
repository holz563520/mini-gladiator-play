// WAS DIE DATEI TUT: zeichnet die Massenschlacht der 3D-Probe. Alle Männer liegen als Punkte in einem Zahlenbild auf dem Grafikchip,
// der daraus die Haltung jedes Einzelnen selbst berechnet. So braucht ein ganzes Heer nur etwa zehn Zeichenbefehle.
// Wer nah vor der Kamera steht, bekommt die volle Würfelfigur aus figur.js (höchstens NAH Stück).
'use strict';
function Schlacht(T,sz,H){
 const NAH=26,ZB=20;let n=0,leute=[],A=null,B=null,texA=null,texB=null,farb=null,netze=[],nah=new Map(),frei=[],gruppe=null,lauf=0,arb=[],abs=[],feld=null,offen=0,schr=2,acc=0,akt=null,puffer=[],zeit=0,ms=0,stand=[0,0],fertig=-1,sim0=0,echt=0,tempoIst=1,mm=[];
 const U_=.03;
 // Kasten: Knochen, Maße in Würfeln, Farbfach (0 Haut 1 Haar 2 Helm 3 Rumpf 4 Mannschaft 5 Leder 6 Eisen 7 Holz)
 function netz(K,inst){const P=[],N=[],D=[],L=[],I=[];for(const[k,x0,x1,y0,y1,z0,z1,f,m]of K){const lo=[x0-.5,y0-.5,z0-.5],hi=[x1+.5,y1+.5,z1+.5];for(let a=0;a<3;a++)for(const s of[0,1]){const b=(a+1)%3,c=(a+2)%3,o=P.length/3;for(const[u,v]of[[0,0],[1,0],[1,1],[0,1]]){const p=[0,0,0];p[a]=s?hi[a]:lo[a];p[b]=(s?u:1-u)?hi[b]:lo[b];p[c]=v?hi[c]:lo[c];P.push(p[0]*U_,p[1]*U_,p[2]*U_);L.push(...p);N.push(a===0?(s?1:-1):0,a===1?(s?1:-1):0,a===2?(s?1:-1):0);D.push(k,f,m||0)}I.push(o,o+1,o+2,o,o+2,o+3)}}
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('lage',new T.Float32BufferAttribute(L,3));g.setAttribute('art',new T.Float32BufferAttribute(D,3));g.setIndex(I);const r=new T.InstancedBufferAttribute(new Float32Array(inst),1);r.setUsage(T.DynamicDrawUsage);g.setAttribute('reihe',r);g.instanceCount=0;return g}
 const beide=(a,b,...r)=>[[a,...r],[b,...r]];
 const KOERPER=[[0,-7,7,-7,0,-4,4,3,1],[0,-6,6,-13,-8,-4,4,3,1],[1,-7,7,1,5,-5,5,5],[1,-1,1,2,5,6,6,8],...beide(2,3,0,7,-9,1,-6,6,4,2).map((k,i)=>i?[3,-7,0,-9,1,-6,6,4,2]:k),
  [4,-4,4,-6,2,-4,4,0],[4,-5,5,2,6,-5,5,2],[4,-5,5,-4,1,-5,-2,2],[4,-1,1,7,10,-4,4,9],[4,-4,4,-6,-3,4,5,1],[4,-3,-2,0,0,5,5,10],[4,2,3,0,0,5,5,10],...beide(5,7,-3,3,-3,2,-3,3,3,1),...beide(5,7,-2,2,-9,-3,-2,2,0),...beide(6,8,-2,2,-11,1,-2,2,0),
  ...beide(9,11,-3,3,-13,0,-3,3,0),...beide(10,12,-2,2,-12,1,-2,2,0,3),...beide(13,14,-2,2,-2,1,-3,6,5)];
 const WA={gladius:[[15,0,0,3,21,-2,2,6],[15,-1,1,2,2,-3,3,8],[15,0,0,-4,1,0,0,7]],grossschwert:[[15,0,0,3,38,-2,2,6],[15,-1,1,2,2,-5,5,8],[15,0,0,-9,1,0,0,7]],axt:[[15,0,0,-3,24,0,0,7],[15,0,0,16,24,1,6,6]],speer:[[15,0,0,-20,40,0,0,7],[15,0,0,40,46,-1,1,6]],keule:[[15,0,0,-3,10,0,0,7],[15,-2,2,11,23,-2,2,7]],hammer:[[15,0,0,-10,30,0,0,7],[15,-2,2,29,34,-5,5,6]]};
 const SCH={scutum:[[16,-9,9,-14,14,-1,0,4,4],[16,-2,2,-2,2,1,2,6]],rund:[[16,-9,9,-5,5,-1,0,4,4],[16,-5,5,-9,-6,-1,0,4],[16,-5,5,6,9,-1,0,4],[16,-2,2,-2,2,1,1,6]]};
 const HOL=`uniform sampler2D ta,tb;uniform float u;vec3 P(int i){int r=int(reihe);return mix(texelFetch(ta,ivec2(i,r),0).xyz,texelFetch(tb,ivec2(i,r),0).xyz,u);}float X(int i){return texelFetch(tb,ivec2(i,int(reihe)),0).w;}`;
 const mat=new T.ShaderMaterial({uniforms:{ta:{value:null},tb:{value:null},tf:{value:null},u:{value:0}},
  vertexShader:`attribute vec3 lage,art;attribute float reihe;uniform sampler2D tf;varying vec3 vL,vF,vN,vA;${HOL}
  mat3 rahmen(vec3 o,vec3 z){vec3 y=normalize(o+vec3(1e-5,0.,0.)),x=cross(y,z);float l=length(x);x=l<1e-4?vec3(1.,0.,0.):x/l;return mat3(x,y,cross(x,y));}
  void main(){int k=int(art.x+.5);vec3 b=P(0),br=P(1),ho=br-b,o,y,z;float st=X(0),yaw=X(5);vec3 vo=cross(P(4)-P(7),ho),vh=cross(P(10)-P(13),ho);
  if(k==0){o=br;y=ho;z=vo;}else if(k==1){o=b;y=ho;z=vh;}
  else if(k==2||k==3){vec3 t=k==2?P(10)-P(11):P(13)-P(14);o=b;y=normalize(ho)*.5+normalize(t)*.55;z=vh;}
  else if(k==4){o=P(2);y=o-br;if(X(3)>.5)y=vec3(sin(o.x*9.),cos(o.x*9.),.2);z=P(3)-o;}
  else if(k==5){o=P(4);y=o-P(5);z=vo;}else if(k==6){o=P(5);y=o-P(6);z=vo;}else if(k==7){o=P(7);y=o-P(8);z=vo;}else if(k==8){o=P(8);y=o-P(9);z=vo;}
  else if(k==9){o=P(10);y=o-P(11);z=vh;}else if(k==10){o=P(11);y=o-P(12);z=vh;}else if(k==11){o=P(13);y=o-P(14);z=vh;}else if(k==12){o=P(14);y=o-P(15);z=vh;}
  else if(k==13||k==14){int i=k==13?12:15;o=P(i);float w=yaw+(k==13?.35:-.45);if((st<.5||st==2.||st==4.)&&o.y<.22){y=vec3(0.,1.,0.);z=vec3(sin(w),0.,cos(w));}else{y=P(i-1)-o;z=vh;}}
  else if(k==15){o=P(18);y=P(16)-o;z=cross(y,vo);if(length(z)<.1)z=vec3(0.,1.,0.);z=cross(z,y);}
  else{o=P(19);z=normalize(P(17)-o);vec3 a=abs(z.y)>.8?vec3(sin(yaw),0.,cos(yaw)):vec3(0.,1.,0.);y=a-z*dot(a,z);}
  mat3 R=rahmen(y,z);vN=R*normal;vL=lage;vA=normal;int f=int(art.y+.5);vec4 q=texelFetch(tf,ivec2(f,int(reihe)),0);vF=q.rgb;float m=art.z;vec3 p=position;if(q.a<.5)p*=0.;
  gl_Position=projectionMatrix*viewMatrix*vec4(o+R*p,1.);vMu=m;}`.replace('varying vec3 vL,vF,vN,vA;','varying vec3 vL,vF,vN,vA;varying float vMu;'),
  fragmentShader:`varying vec3 vL,vF,vN,vA;varying float vMu;float h(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5);}
  void main(){vec3 w=floor(vL-vA*.5+.5),n=normalize(vN);float fw=max(fwidth(vL.x),max(fwidth(vL.y),fwidth(vL.z))),fein=1.-smoothstep(.7,2.,fw);vec3 c=vF;c*=1.+(h(w)-.5)*.16*fein;
  if(vMu>.5&&vMu<1.5){c*=(mod(w.y,3.)<.5||mod(w.x+20.,4.)<.5)?mix(.82,.55,fein):1.1;}else if(vMu>1.5&&vMu<2.5){c*=mod(floor((w.x+w.z+40.)*.5),2.)<.5?mix(.8,.5,fein):1.1;}
  else if(vMu>2.5&&vMu<3.5){if(abs(w.y+6.)<.5||abs(w.y+9.)<.5)c*=mix(.9,.55,fein);}else if(vMu>3.5){if(abs(abs(w.y)-abs(w.x)*1.4-1.)<1.)c=mix(c,vec3(.75,.68,.47),fein);}
  float l=max(dot(n,normalize(vec3(-5.,11.,4.))),0.);c*=mix(vec3(.49,.44,.37),vec3(.684,.67,.64),n.y*.5+.5)+vec3(.46,.44,.40)*l;gl_FragColor=vec4(c,1.);}`});
 const matS=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:mat.uniforms,vertexShader:`attribute float reihe;uniform sampler2D tf;varying vec2 q;varying vec4 c;${HOL}void main(){vec3 b=P(0);float t=X(0);q=position.xy;float s=t>4.5||t==1.?.62:.42;c=vec4(texelFetch(tf,ivec2(4,int(reihe)),0).rgb*1.5,t<2.5?1.:0.);gl_Position=projectionMatrix*viewMatrix*vec4(b.x+q.x*s+.06,.012,b.z+q.y*s-.05,1.);}`,
  fragmentShader:`varying vec2 q;varying vec4 c;void main(){float d=length(q);if(d>1.)discard;gl_FragColor=d>.84&&c.a>.5?vec4(c.rgb,1.):vec4(.10,.06,.03,.38);}`});
 // Blut am Boden: Ringspeicher aus flachen Vierecken
 const FL=5000,fl=new Float32Array(FL*4);let fi=0,fmax=0,fneu=false;const gF=new T.InstancedBufferGeometry();gF.setAttribute('position',new T.Float32BufferAttribute([-1,0,-1,-1,0,1,1,0,1,1,0,-1],3));gF.setIndex([0,1,2,0,2,3]);const aF=new T.InstancedBufferAttribute(fl,4);aF.setUsage(T.DynamicDrawUsage);gF.setAttribute('ort',aF);gF.instanceCount=0;
 const mF=new T.ShaderMaterial({vertexShader:'attribute vec4 ort;varying float w;void main(){w=ort.w;gl_Position=projectionMatrix*viewMatrix*vec4(ort.x+position.x*ort.z,.006,ort.y+position.z*ort.z,1.);}',fragmentShader:'varying float w;void main(){gl_FragColor=vec4(mix(vec3(.40,.07,.05),vec3(.55,.12,.09),w),1.);}'});
 function fleck(x,z,g){const o=fi*4;fl[o]=Math.round(x/.05)*.05;fl[o+1]=Math.round(z/.05)*.05;fl[o+2]=g;fl[o+3]=Math.random();fi=(fi+1)%FL;fmax=Math.min(FL,fmax+1);fneu=true}
 function ende(){lauf++;for(const w of arb)w.terminate();arb=[];for(const[,f]of nah)weg(f);nah.clear();if(gruppe){sz.remove(gruppe);gruppe.traverse(o=>{o.geometry&&o.geometry.dispose()})}gruppe=null;for(const t of[texA,texB,farb])t&&t.dispose();texA=texB=farb=null;n=0;H.wand&&sz.remove(H.wand);H.wand=null}
 function weg(f){sz.remove(f.m);f.m.geometry.dispose();f.m.skeleton.dispose()}
 function start(zahl,saat,r){ende();const L=SIM3D.schlacht(zahl,saat),id=lauf;feld=L;leute=L.leute;n=leute.length;fi=fmax=0;gF.instanceCount=0;acc=0;akt=null;puffer=[];zeit=0;fertig=-1;offen=0;stand=[zahl,zahl];sim0=0;echt=0;ms=0;mm=[];
  const daten=()=>{const t=new T.DataTexture(new Float32Array(ZB*4*n),ZB,n,T.RGBAFormat,T.FloatType);t.needsUpdate=true;return t};texA=daten();texB=daten();A=texA.image.data;B=texB.image.data;
  // Farben je Mann
  const F=new Uint8Array(12*4*n),c=new T.Color();leute.forEach((d,i)=>{const h=HAUT[[0,2,1,0,3,1,2,0,1,2][(i*3+saat*7+d.team*5)%10]],m=d.ruest,set=(k,x,a=255)=>{c.set(x);const o=(i*12+k)*4;F[o]=c.r*255;F[o+1]=c.g*255;F[o+2]=c.b*255;F[o+3]=a},ha=HAAR[(i*7+saat*3+(i>>3))%5];
   set(0,h[0]);set(1,ha,i%10<7?255:0);set(2,m.kopf==='nichts'?ha:m.kopf==='platte'?FARBE.eisen[1]:FARBE.leder[0]);set(3,m.rumpf==='platte'?FARBE.eisen[1]:FARBE.leder[0]);set(4,TEAM[d.team][0]);set(5,FARBE.guert[1]);set(6,FARBE.eisen[1]);set(7,FARBE.holz[0]);set(8,FARBE.gold[0]);set(9,d.stufe>=8?TEAM[d.team][0]:FARBE.creme[0],m.kopf==='platte'?255:0);set(10,'#1e130e')});
  farb=new T.DataTexture(F,12,n,T.RGBAFormat,T.UnsignedByteType);farb.needsUpdate=true;mat.uniforms.ta.value=texA;mat.uniforms.tb.value=texB;mat.uniforms.tf.value=farb;
  gruppe=new T.Group();netze=[];const dazu=(K,wer)=>{const z=wer?leute.filter(wer).length:n;if(!z)return;const g=netz(K,z),m=new T.Mesh(g,mat);m.frustumCulled=false;gruppe.add(m);netze.push({g,a:g.attributes.reihe,wer:wer?leute.map(wer):null})};
  dazu(KOERPER);for(const w in WA)dazu(WA[w],d=>d.waffe===w);for(const s in SCH)dazu(SCH[s],d=>d.schild===s);
  const gs=new T.InstancedBufferGeometry();gs.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));gs.setIndex([0,2,1,0,3,2]);const rs=new T.InstancedBufferAttribute(new Float32Array(n),1);rs.setUsage(T.DynamicDrawUsage);gs.setAttribute('reihe',rs);const ms_=new T.Mesh(gs,matS);ms_.frustumCulled=false;ms_.renderOrder=2;gruppe.add(ms_);netze.push({g:gs,a:rs,wer:null,alle:1});
  const mf=new T.Mesh(gF,mF);mf.frustumCulled=false;mf.renderOrder=1;gruppe.add(mf);sz.add(gruppe);wand();
  // Abschnitte auf die Kerne verteilen (einer bleibt fürs Bild, einer für das Gerät)
  const W=Math.max(1,Math.min(L.L.length,8,(navigator.hardwareConcurrency||4)-2));abs=L.L.map((l,k)=>({k,w:k%W,da:[l.leute.length/2,l.leute.length/2],m:l.z0+(l.z1-l.z0)/2,leer:false}));
  for(let w=0;w<W;w++){const q=new Worker((typeof KAMPF3D!=='undefined'&&KAMPF3D.sim)||'sim.js');arb.push(q);q.onmessage=e=>post(e.data,id);q.onerror=()=>H.fehler&&H.fehler();q.postMessage({t:'ab',id,seed:saat,r,L:abs.filter(a=>a.w===w).map(a=>({k:a.k,leute:L.L[a.k].leute,g:{z0:L.L[a.k].z0,z1:L.L[a.k].z1,hx:L.hx,hz:L.hz}}))})}
  holen(1)}
 function wand(){const hx=feld.hx+1,hz=feld.hz+1,g=new T.BoxGeometry(1,1,1),o=new T.Object3D(),c=new T.Color(),z=zufall(77),P=[];for(let x=-hx;x<=hx;x+=1)P.push([x,-hz],[x,hz]);for(let y=-hz;y<=hz;y+=1)P.push([-hx,y],[hx,y]);const W=new T.InstancedMesh(g,new T.MeshLambertMaterial(),P.length*2);let k=0;for(const[x,y]of P)for(let r=0;r<2;r++){o.position.set(x+(z()-.5)*.08,.22+r*.42,y+(z()-.5)*.08);o.scale.set(.96,.42,.96);o.updateMatrix();W.setMatrixAt(k,o.matrix);c.set(r?['#a08158','#b08f63'][k%2]:['#7c5e40','#8a6a48','#6d5238'][Math.floor(z()*3)]);W.setColorAt(k++,c)}W.frustumCulled=false;sz.add(W);H.wand=W}
 function holen(k){offen=arb.length;schr=k;akt=[];for(const q of arb)q.postMessage({t:'abtakt',n:k,id:lauf})}
 function post(d,id){if(id!==lauf)return;if(d.t==='abbild'){akt.push(d);if(--offen===0){puffer.push({T:akt,n:schr});akt=null}}
  else if(d.t==='abweg'){const z=abs[d.nach];arb[z.w].postMessage({t:'abrein',k:z.k,L:d.L});z.wartet=0}}
 // Fertige Abschnitte schicken ihre Überlebenden zum nächsten Gegner
 function ordnen(){for(const a of abs){if(a.wartet>0){a.wartet--;continue}const t=a.da[0]&&!a.da[1]?0:a.da[1]&&!a.da[0]?1:-1;if(t<0)continue;let b=null,bd=1e9;for(const q of abs)if(q!==a&&q.da[1-t]&&!(q.wartet>0)){const e=Math.abs(q.m-a.m)+(q.da[t]?0:4);if(e<bd){bd=e;b=q}}
   if(b){if(!b.da[t]&&b.k<a.k&&b.da[1-t]<a.da[t])continue;b.wartet=40;a.wartet=40;arb[a.w].postMessage({t:'abraus',k:a.k,nach:b.k,id:lauf});a.da=[0,0]}}}
 const FR=[];let ziel=new Float32Array(68*(NAH+4));
 function bild(dt,tempo,cam,mitte,breite,hoehe,cy,cp){if(!n)return;acc+=dt*60*tempo;const teil=puffer.length&&(!sim0||acc>=schrAkt)?puffer.shift():null;
  if(teil){acc=sim0?Math.min(acc-schrAkt,3):0;schrAkt=teil.n;A.set(B);const g=[0,0];let mx=0;for(const d of teil.T){for(let i=0;i<d.m;i++)B.set(d.a.subarray(i*80,i*80+80),d.ids[i]*80);for(const[k,a,b]of d.R){if(!(abs[k].wartet>0&&a+b===0))abs[k].da=[a,b]}mx=Math.max(mx,d.ms);H.ev(d.ev)}
   if(!sim0)A.set(B);sim0++;for(const a of abs){g[0]+=a.da[0];g[1]+=a.da[1]}ms+=(mx-ms)*.08;texA.needsUpdate=texB.needsUpdate=true;zeit+=teil.n/60;
   if(fertig<0&&!abs.some(a=>a.wartet>0))stand=g;ordnen();if(fertig<0&&!abs.some(a=>a.wartet>0)&&(!g[0]||!g[1])){fertig=g[0]?0:g[1]?1:2;for(const q of arb)q.postMessage({t:'abjubel',team:fertig})}}
  if(offen===0&&puffer.length<1&&tempo>0&&!akt)holen(tempo<.5?1:2);
  mat.uniforms.u.value=Math.min(1,acc/schrAkt);
  mm.push([dt,teil?teil.n/60:0]);if(mm.length>90)mm.shift();let e=0,s=0;for(const[a,b]of mm){e+=a;s+=b}tempoIst=tempo>0?Math.min(1,s/Math.max(.001,e)/tempo):1;
  // Wer ist im Bild, wer nah genug für die volle Figur?
  const rx=Math.cos(cy),rz=-Math.sin(cy),vx=Math.sin(cy),vz=Math.cos(cy),sp=Math.sin(cp),hb=breite/2+1.2,hh=hoehe/2+1.6,sicht=[];const pruef=(i)=>{const o=i*80,x=B[o]-mitte.x,z=B[o+2]-mitte.z;return Math.abs(x*rx+z*rz)<hb&&Math.abs((x*vx+z*vz)*sp)<hh};
  for(let i=0;i<n;i++)if(pruef(i))sicht.push(i);
  const voll=sicht.length<=NAH||breite<11;let nahL=[];if(voll){nahL=sicht.map(i=>[(B[i*80]-mitte.x)**2+(B[i*80+2]-mitte.z)**2+(B[i*80+3]>4?4:0),i]).sort((a,b)=>a[0]-b[0]).slice(0,NAH).map(q=>q[1])}
  const will=new Set(nahL);for(const[i,f]of nah)if(!will.has(i)&&(nah.size>NAH-2||!voll)){weg(f);nah.delete(i)}let neu=0;for(const i of nahL)if(!nah.has(i)&&neu<1&&nah.size<NAH){neu++;const d=leute[i],kn=[];for(let k=0;k<17;k++){const b=new T.Bone();b.matrixAutoUpdate=false;kn.push(b)}const m=new T.SkinnedMesh(figurBauen(T,d,i,3),H.matF),inv=[];for(let k=0;k<17;k++)inv.push(new T.Matrix4());m.bind(new T.Skeleton(kn,inv),new T.Matrix4());m.frustumCulled=false;sz.add(m);nah.set(i,{m,kn})}
  const u=mat.uniforms.u.value;for(const[i,f]of nah){f.m.visible=will.has(i);if(!f.m.visible)continue;const o=i*80;for(let k=0;k<20;k++)for(let c=0;c<3;c++)ziel[k*3+c]=A[o+k*4+c]+(B[o+k*4+c]-A[o+k*4+c])*u;for(let k=0;k<8;k++)ziel[60+k]=B[o+k*4+3];knochenSetzen(f.kn,ziel,0,1);f.m.skeleton.update()}
  for(const q of netze){let k=0;const a=q.a.array;for(const i of sicht)if((!q.wer||q.wer[i])&&(q.alle||!(nah.has(i)&&will.has(i))))a[k++]=i;q.g.instanceCount=k;q.a.needsUpdate=true}
  if(fneu){aF.needsUpdate=true;gF.instanceCount=fmax;fneu=false}
  H.sicht=sicht.length}
 let schrAkt=1;
 return{start,ende,bild,fleck,get an(){return n>0},get stand(){return stand},get zeit(){return zeit},get fertig(){return fertig},get ms(){return ms},get kerne(){return arb.length},get tempo(){return tempoIst},get feld(){return feld},get bereit(){return puffer.length>0},get B(){return B},get da(){return sim0>0}}}
