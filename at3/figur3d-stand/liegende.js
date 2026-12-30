// WAS DIE DATEI TUT: BF2-21 (BEWEGUNG3D_FAHRPLAN.md): Liegende sind feste Körper, lebend, bewusstlos oder tot. Niemand steht oder läuft durch sie hindurch, man kann auf ihnen stehen, und wer auf sie fällt, bleibt auf ihnen liegen. Gerufen von kampf.js (D.schritt). Ohne Liegende in der Nähe rechnet hier nichts, der Kampf bleibt bitgleich.
// Ein Liegender besteht aus Strecken mit Dicke (staebe): Kopf, Brust, Becken, Oberarme, Unterarme mit Hand, Schenkel, Waden, Füße. Je Bild wird gesucht, wer wem nahe ist (vor), in jedem kleinen Schritt halten die Strecken einander auf (klein). Dazu bekommen die Füße der Stehenden einen freien Platz oder Halt oben auf dem Körper (fuesse).
// KA.liegt(von,nach,breite) → {liegende:[{nr,t (0 bis 1 auf dem Weg),hoch (Punkte über dem Boden),teil,p}], frei:[x,z] | null}: Wer liegt auf dem Weg, wie hoch, und wo ist beim Ziel der nächste freie Boden. Für BF2-22, BF29c und KD4e2-5
// KA.darfDrauf=true: Seine Schritte dürfen auf einem Liegenden landen. Der Fuß bekommt dort Halt, K.anker[s].auf sagt, auf wem. Ohne das bleibt er davor stehen oder geht herum.
// Schlafende: D.ruhe (Map nr → q) sind Reglose, die nicht mehr gerechnet werden. Sie bleiben Hindernis. Mit q.aufrecht (hat sich stehend ergeben) nur für Fallende und Liegende. Wird einer geschoben oder fällt jemand auf ihn, ruft L.wecke(q) (setzt schlacht.js).
// Andere Rechenkerne: D.ferne (Map nr → {nr,S:Float32Array je Strecke [ax,ay,az,bx,by,bz,r]}) sind Liegende, die ein anderer Kern rechnet. Schubst sie hier jemand, steht es in L.schub = [[nr,teil,px,py,pz,jx,jy,jz],…], der andere Kern bekommt es über L.stoss.
(function(W){'use strict';
const P=typeof module==='object'&&module.exports?require('./physik.js'):W.KD3PHYSIK,{T,TEIL,MITTE,hyp3}=P;
const WERTE={nah:80,/* so weit sucht er, Becken zu Becken */such:7,/* Strecken, die näher sind, werden in jedem kleinen Schritt geprüft */raus:70,/* so schnell geht alte Tiefe heraus, Punkte je Sekunde */reibung:.8,traege:.15,duldet:.25,/* so tief dürfen zwei Strecken ruhig ineinander liegen, sonst zittert es */weckt:.7,/* Tiefe, ab der ein Schlafender aufwacht */weckTempo:45,
 fuss:{r:2.5,hinten:-1.5,vorn:7,luft:.5,mind:1.6,/* kürzere Schritte fallen aus, wenn ein Körper im Weg ist *//* Abstand der Sohle vom Körper */stufe:16,/* so hoch kann ein Fuß stehen */sinkt:.2,/* so weit gibt der Körper unter der Sohle nach */hebt:90,senkt:70,weicht:60},/* Punkte je Sekunde */
 becken:{r:4,schiebt:.25,seit:26}};// so nah kommt der Plan des Beckens an einen Liegenden, danach geht er seitlich herum
const cl=(v,a,b)=>v<a?a:v>b?b:v,BODEN=3;
// ── Strecken ── [Teil, von, bis, Dicke] vom Schwerpunkt des Teils aus, Maße wie K.paare in physik.js
function staebe(K){/* abgetrennte Glieder zählen nicht: strecken() */if(K._staebe)return K._staebe;const r=K.mann.rumpf||{b:10,t:6.5,bb:9,bt:6.5},L=[],s=(i,a,b,d)=>L.push([i,a.map((v,c)=>v-MITTE[i][c]),b.map((v,c)=>v-MITTE[i][c]),d]);
 for(const v of[-1,1]){s(1,[v*(r.b-r.t),0,.4],[v*(r.b-r.t),10,.4],r.t);s(0,[v*Math.max(1.5,r.bb-r.bt),-9,.4],[v*Math.max(1.5,r.bb-r.bt),2,.4],r.bt)}s(2,[0,-2,0],[0,1.6,0],6.6);
 for(const n of['R','L']){s(T['oberarm'+n],[0,1,0],[0,14,0],2.6);s(T['unterarm'+n],[0,1,0],[0,16,0],2.5);s(T['schenkel'+n],[0,4,0],[0,15,0],3.4);s(T['wade'+n],[0,1,0],[0,14.6,0],2.7);s(T['fuss'+n],[0,1,-1.5],[0,1,6],2.5)}return K._staebe=L}
const FUSS=[T.fussR,T.fussL],BEIN=new Set(['schenkelR','wadeR','fussR','schenkelL','wadeL','fussL'].map(n=>T[n])),STEHT=new Set([...BEIN,T.unterarmR,T.unterarmL]);
const welt=(K,i,v,o,n)=>{const k=4*i,j=3*i,x=K.Q[k],y=K.Q[k+1],z=K.Q[k+2],w=K.Q[k+3],a=2*(y*v[2]-z*v[1]),b=2*(z*v[0]-x*v[2]),c=2*(x*v[1]-y*v[0]);o[n]=K.X[j]+v[0]+w*a+y*c-z*b;o[n+1]=K.X[j+1]+v[1]+w*b+z*a-x*c;o[n+2]=K.X[j+2]+v[2]+w*c+x*b-y*a};
const strecken=(K,ab)=>{const L=staebe(K),o=new Float64Array(L.length*7);L.forEach((s,n)=>{welt(K,s[0],s[1],o,7*n);welt(K,s[0],s[2],o,7*n+3);o[7*n+6]=ab&&ab(s[0])?-99:s[3]});return o};
// I⁻¹·v in Weltachsen
const dreht=(K,i,x,y,z,o)=>{const k=4*i,a=K.Q[k],b=K.Q[k+1],c=K.Q[k+2],w=K.Q[k+3],I=K.ii[i];let p=2*(c*y-b*z),q=2*(a*z-c*x),r=2*(b*x-a*y);const u=(x+w*p-b*r+c*q)*I[0],v=(y+w*q-c*p+a*r)*I[1],t=(z+w*r-a*q+b*p)*I[2];p=2*(b*t-c*v);q=2*(c*u-a*t);r=2*(a*v-b*u);o[0]=u+w*p+b*r-c*q;o[1]=v+w*q+c*p-a*r;o[2]=t+w*r+a*q-b*p};
const _a=[0,0,0],_c=[0,0,0],_n=new Float64Array(6);
// nächste Punkte zweier Strecken (Felder A ab a, B ab b) → Abstand, s und t in _st
const _st=[0,0],_A=new Float64Array(6),_B=new Float64Array(6);
function abstand(A,a,B,b){const u0=A[a+3]-A[a],u1=A[a+4]-A[a+1],u2=A[a+5]-A[a+2],v0=B[b+3]-B[b],v1=B[b+4]-B[b+1],v2=B[b+5]-B[b+2],c0=A[a]-B[b],c1=A[a+1]-B[b+1],c2=A[a+2]-B[b+2],aa=u0*u0+u1*u1+u2*u2,D=v0*v0+v1*v1+v2*v2,E=u0*v0+u1*v1+u2*v2,C=u0*c0+u1*c1+u2*c2,F=v0*c0+v1*c1+v2*c2,N=aa*D-E*E;let s=N>1e-6?cl((E*F-C*D)/N,0,1):.5,t=(E*s+F)/D;if(t<0){t=0;s=cl(-C/aa,0,1)}else if(t>1){t=1;s=cl((E-C)/aa,0,1)}_st[0]=s;_st[1]=t;return hyp3(c0+u0*s-v0*t,c1+u1*s-v1*t,c2+u2*s-v2*t)}

function Liegende(D,o={}){const WL=WERTE,LG={schub:[],paare:0,wecke:null,WERTE:WL};let P1=[],GRUND=[];const alt=new Map();D.ruhe=D.ruhe||new Map();const lage=q=>strecken(q.M.K,o.abgetrennt&&q.I.ab.length?t=>o.abgetrennt(q.I,t):null);LG.lage=lage;D.ferne=D.ferne||new Map();
 // Wer am Boden liegt, gerade aufschlägt oder noch nicht wieder auf den Beinen ist
 const unten=q=>{const m=q.M.modus;return m==='liegt'||(m==='faellt'||m==='stehtAuf')&&q.M.K.X[1]>-15||m==='faellt'&&q.M.seit>.3/* hängt im Fallen an anderen */};LG.unten=unten;
 const steht=q=>!unten(q)&&q.M.modus!=='faellt';
 // ── Je Bild ── wer ist wem nahe
 LG.vor=()=>{LG.schub.length=0;P1=[];GRUND=[];const LE=D.leute,U=[];for(const q of LE)if(unten(q))U.push(q);if(!U.length&&!D.ruhe.size&&!D.ferne.size){if(alt.size)alt.clear();for(const q of LE)if(q.KA.fu.K_hoch)ablegen(q);return}
  for(const q of U)GRUND.push({q,x:q.M.K.X[0],z:q.M.K.X[2],S:lage(q)});
  for(const q of D.ruhe.values())GRUND.push({q,ruht:true,auf:q.aufrecht,x:q.M.K.X[0],z:q.M.K.X[2],S:q.liegtS||(q.liegtS=lage(q))});
  for(const f of D.ferne.values())GRUND.push({fern:f,x:(f.S[7]+f.S[10])/2,z:(f.S[9]+f.S[12])/2,S:f.S});
  const behalten=new Set();
  for(const q of LE){const x=q.M.K.X[0],z=q.M.K.X[2],st=steht(q),nah=GRUND.filter(g=>g.q!==q&&!(st&&g.auf)&&Math.abs(g.x-x)<WL.nah&&Math.abs(g.z-z)<WL.nah);q.grund=nah;if(!nah.length){if(q.KA.fu.K_hoch)ablegen(q);continue}
   if(st)fuesse(q,nah);const K=q.M.K,SA=lage(q),A=staebe(K),uq=unten(q);
   for(const g of nah){if(g.q&&!g.ruht&&uq&&g.q.nr<q.nr)continue;/* zwei Liegende nur einmal */const C=g.q?staebe(g.q.M.K):null,nC=g.S.length/7;
    for(let i=0;i<A.length;i++){if(st&&!STEHT.has(A[i][0]))continue;for(let j=0;j<nC;j++){const w=SA[7*i+6]+g.S[7*j+6];if(abstand(SA,7*i,g.S,7*j)>w+WL.such)continue;const k=q.nr+'/'+i+'/'+(g.q?g.q.nr:'f'+g.fern.nr)+'/'+j;behalten.add(k);let c=alt.get(k);if(!c)alt.set(k,c={tief:null});c.q=q;c.K=K;c.a=A[i];c.g=g;c.C=g.q?g.q.M.K:null;c.c=C?C[j]:null;c.j=j;c.w=w;c.st=st;P1.push(c)}}}}
  for(const k of alt.keys())if(!behalten.has(k))alt.delete(k);LG.paare=P1.length};
 // ── Je kleinem Schritt ── aufhalten, Reibung, Schub weitergeben
 LG.klein=h=>{for(const c of P1){const K=c.K,i=c.a[0],g=c.g,ruht=!c.C||g.ruht&&!g.wach;welt(K,i,c.a[1],_A,0);welt(K,i,c.a[2],_A,3);let B=_B,b=0,j=-1;if(ruht){B=g.S;b=7*c.j}else{j=c.c[0];welt(c.C,j,c.c[1],_B,0);welt(c.C,j,c.c[2],_B,3)}
   const l=abstand(_A,0,B,b),z=c.w-l;if(z<=0||l<1e-6){c.tief=0;continue}const s=_st[0],t=_st[1],X=K.X,a3=3*i;if(c.st&&(i===9||i===8)&&K.anker[0]&&K.anker[0].steigt||c.st&&(i===12||i===11)&&K.anker[1]&&K.anker[1].steigt)continue;/* der Fuß steigt gerade auf ihn */if(c.st&&(i===9||i===12)){const A=K.anker[i===9?0:1];if(z<.8&&A&&A.auf&&(A.auf===g||A.auf.q&&A.auf.q===g.q)&&(_A[1]+(_A[4]-_A[1])*s<B[b+1]+(B[b+4]-B[b+1])*t-l*.7))continue}/* und wer oben steht, drückt nur mit seinem Gewicht (lasten) */
   const pa0=_A[0]+(_A[3]-_A[0])*s,pa1=_A[1]+(_A[4]-_A[1])*s,pa2=_A[2]+(_A[5]-_A[2])*s,pc0=B[b]+(B[b+3]-B[b])*t,pc1=B[b+1]+(B[b+4]-B[b+1])*t,pc2=B[b+2]+(B[b+5]-B[b+2])*t,n0=(pa0-pc0)/l,n1=(pa1-pc1)/l,n2=(pa2-pc2)/l;
   // Hebel und Gewicht beider Seiten. Ein Fuß, der steht, weicht nicht: Seinen Platz sucht fuesse(). Ein schwingender Fuß weicht, sonst schleudert er den Liegenden weg
   const fu=i===9?0:i===12?1:-1,fest=c.st&&fu>=0&&K.anker[fu]&&!(K.anker[fu].sinkt>.05),ra0=pa0-X[a3],ra1=pa1-X[a3+1],ra2=pa2-X[a3+2];let wa=0;if(!fest){dreht(K,i,ra1*n2-ra2*n1,ra2*n0-ra0*n2,ra0*n1-ra1*n0,_a);wa=(K.im[i]+(ra1*n2-ra2*n1)*_a[0]+(ra2*n0-ra0*n2)*_a[1]+(ra0*n1-ra1*n0)*_a[2])}
   let wc=0,rc0=0,rc1=0,rc2=0;const C=c.C,c3=3*j;if(!ruht){rc0=pc0-C.X[c3];rc1=pc1-C.X[c3+1];rc2=pc2-C.X[c3+2];dreht(C,j,rc1*n2-rc2*n1,rc2*n0-rc0*n2,rc0*n1-rc1*n0,_c);wc=C.im[j]+(rc1*n2-rc2*n1)*_c[0]+(rc2*n0-rc0*n2)*_c[1]+(rc0*n1-rc1*n0)*_c[2];if(c.st&&!fest){/* Wer steht, gibt mit dem Bein eher nach, als einen ganzen Mann vor sich herzuschieben */wc*=WL.traege;_c[0]*=WL.traege;_c[1]*=WL.traege;_c[2]*=WL.traege}}
   // Tempo an der Berührung
   const V=K.V,O=K.O;let v0=V[a3]+O[a3+1]*ra2-O[a3+2]*ra1,v1=V[a3+1]+O[a3+2]*ra0-O[a3]*ra2,v2=V[a3+2]+O[a3]*ra1-O[a3+1]*ra0;if(!ruht){v0-=C.V[c3]+C.O[c3+1]*rc2-C.O[c3+2]*rc1;v1-=C.V[c3+1]+C.O[c3+2]*rc0-C.O[c3]*rc2;v2-=C.V[c3+2]+C.O[c3]*rc1-C.O[c3+1]*rc0}const vn=v0*n0+v1*n1+v2*n2;
   if(ruht&&(z>WL.weckt||vn<-WL.weckTempo)&&!(fest&&vn>=-WL.weckTempo)){if(g.q){if(LG.wecke&&!g.wach){g.wach=true;LG.wecke(g.q);c.tief=z;continue}}else if(vn<0&&LG.schub.length<60){const J=-vn/((wa||K.im[i])+.06)*.8;LG.schub.push([g.fern.nr,c.j,pc0,pc1,pc2,-n0*J,-n1*J,-n2*J])}}
   const W0=wa+wc;if(W0<1e-9){c.tief=z;continue}
   // Ort: Was neu eindringt, wird ganz aufgehalten, alte Tiefe geht langsam heraus (wie Glied gegen Leib in physik.js)
   const a0=c.tief===null?z:c.tief,neu=Math.max(0,z-Math.max(a0,WL.duldet)),p=Math.min(z,neu+Math.max(0,Math.min(z,a0)-WL.duldet>0?WL.raus*h:0))/W0;c.tief=z-p*W0;
   if(p>0){if(wa){const m=K.im[i]*p;X[a3]+=n0*m;X[a3+1]+=n1*m;X[a3+2]+=n2*m;rolle(K,i,_a,p)}if(wc){const m=C.im[j]*p*(c.st&&!fest?WL.traege:1);C.X[c3]-=n0*m;C.X[c3+1]-=n1*m;C.X[c3+2]-=n2*m;rolle(C,j,_c,-p)}}
   if(vn<0){const J=-vn/W0,tr=c.st&&!fest?WL.traege:1;impuls(K,i,ra0,ra1,ra2,n0*J,n1*J,n2*J,wa);if(wc)impuls(C,j,rc0,rc1,rc2,-n0*J*tr,-n1*J*tr,-n2*J*tr,wc);
    const t0=v0-vn*n0,t1=v1-vn*n1,t2=v2-vn*n2,lt=hyp3(t0,t1,t2);if(lt>.5){const f=Math.min(WL.reibung*J,lt/(W0*1.6))/lt;impuls(K,i,ra0,ra1,ra2,-t0*f,-t1*f,-t2*f,wa);if(wc)impuls(C,j,rc0,rc1,rc2,t0*f*tr,t1*f*tr,t2*f*tr,wc)}}}
  // Das Gewicht dessen, der auf ihm steht
  for(const L of last){const C=L.C,r=[L.p[0]-C.X[3*L.j],L.p[1]-C.X[3*L.j+1],L.p[2]-C.X[3*L.j+2]];impuls(C,L.j,r[0],r[1],r[2],0,L.F*h,0,1)}};
 const rolle=(K,i,r,f)=>{const k=4*i,Q=K.Q,a=Q[k],b=Q[k+1],c=Q[k+2],d=Q[k+3],x=r[0]*f,y=r[1]*f,z=r[2]*f,e=a+.5*(x*d+y*c-z*b),g=b+.5*(y*d+z*a-x*c),m=c+.5*(z*d+x*b-y*a),w=d-.5*(x*a+y*b+z*c),l=Math.sqrt(e*e+g*g+m*m+w*w)||1;Q[k]=e/l;Q[k+1]=g/l;Q[k+2]=m/l;Q[k+3]=w/l},_i=[0,0,0];
 const impuls=(K,i,r0,r1,r2,j0,j1,j2,w)=>{if(!w)return;const k=3*i;K.V[k]+=j0*K.im[i];K.V[k+1]+=j1*K.im[i];K.V[k+2]+=j2*K.im[i];dreht(K,i,r1*j2-r2*j1,r2*j0-r0*j2,r0*j1-r1*j0,_i);K.O[k]+=_i[0];K.O[k+1]+=_i[1];K.O[k+2]+=_i[2]};
 // Schubs von einem anderen Rechenkern
 LG.stoss=(q,[,j,px,py,pz,a,b,c])=>{const K=q.M.K,i=staebe(K)[j][0];impuls(K,i,px-K.X[3*i],py-K.X[3*i+1],pz-K.X[3*i+2],a,b,c,1)};

 // ══════ Füße und Becken der Stehenden ══════
 let last=[];const SOHLE=[WL.fuss.hinten,(WL.fuss.hinten+WL.fuss.vorn)/2,WL.fuss.vorn-2.5];
 // Abstand eines Fußes (Knöchel x,z, Richtung w) von allen Strecken: tief = wie weit er waagrecht drinsteckt, ri = kürzester Weg hinaus, hoch = Oberkante des Körpers unter ihm (y, nach oben kleiner)
 const _f=new Float64Array(6),_g=new Float64Array(6);
 function platz(nah,x,z,w,y=0,rand=0){const si=Math.sin(w),co=Math.cos(w),R={tief:-1e9,ri:null,hoch:0,g:null,j:0,p:null};_f[0]=x+si*WL.fuss.hinten;_f[2]=z+co*WL.fuss.hinten;_f[3]=x+si*(WL.fuss.vorn-2.5);_f[5]=z+co*(WL.fuss.vorn-2.5);_f[1]=_f[4]=0;
  for(const g of nah){const S=g.S;for(let j=0;j<S.length;j+=7){const r=S[j+6];/* hängt es höher als ein Fuß, stört es ihn nicht */if(Math.max(S[j+1],S[j+4])+r<BODEN+y-7)continue;_g[0]=S[j];_g[2]=S[j+2];_g[3]=S[j+3];_g[5]=S[j+5];_g[1]=_g[4]=0;let lang=Math.abs(S[j+3]-S[j])+Math.abs(S[j+5]-S[j+2]);if(lang<.05){_g[3]+=.05}
    const l=abstand(_f,0,_g,0),t=_st[1],s=_st[0],q=WL.fuss.r+r+rand-l;if(q<=0)continue;if(q>R.tief){const dx=_f[0]+(_f[3]-_f[0])*s-_g[0]-(_g[3]-_g[0])*t,dz=_f[2]+(_f[5]-_f[2])*s-_g[2]-(_g[5]-_g[2])*t,n=Math.hypot(dx,dz);let ri;if(n>.05)ri=[dx/n,dz/n];else{const a=_g[3]-_g[0],b=_g[5]-_g[2],m=Math.hypot(a,b)||1;ri=[-b/m,a/m]}R.tief=q;R.ri=ri}
    // Oberkante dort, wo die Sohle ist
    for(const v of SOHLE){const px=x+si*v,pz=z+co*v,a=_g[3]-_g[0],b=_g[5]-_g[2],u=cl(((px-_g[0])*a+(pz-_g[2])*b)/(a*a+b*b||1),0,1),d=Math.max(0,Math.hypot(px-_g[0]-a*u,pz-_g[2]-b*u)-1.2)/* der Fuß ist breiter als eine Linie */;if(d>=r)continue;const o=S[j+1]+(S[j+4]-S[j+1])*u-Math.sqrt(r*r-d*d);if(o-BODEN<R.hoch){R.hoch=o-BODEN;R.g=g;R.j=j/7;R.p=[px,o,pz]}}}}
  return R}
 LG.platz=platz;
 // nächster freier Platz für einen Fuß: ein paar Mal hinausschieben, sonst rundherum suchen
 function frei(nah,x,z,w,weit=30){let a=x,b=z;for(let n=0;n<5;n++){const p=platz(nah,a,b,w,0,WL.fuss.luft);if(!p.ri)return[a,b];a+=p.ri[0]*(p.tief+.05);b+=p.ri[1]*(p.tief+.05)}for(let r=4;r<=weit;r+=4)for(let k=0;k<12;k++){const c=k*Math.PI/6,u=x+Math.sin(c)*r,v=z+Math.cos(c)*r;if(!platz(nah,u,v,w,0,WL.fuss.luft).ri)return[u,v]}return null}
 LG.frei=frei;
 // Ein Schwung geht nur so weit, wie er nicht in einen Körper läuft (noch kein Übersteigen: BF2-22)
 function bisDahin(nah,von,zu,w){const d=[zu[0]-von[0],zu[2]-von[2]],l=Math.hypot(d[0],d[1]);if(l<.3)return zu;const n=Math.ceil(l/1.5);let t0=platz(nah,von[0],von[2],w,0,WL.fuss.luft).tief,ok=0;for(let i=1;i<=n;i++){const f=i/n,p=platz(nah,von[0]+d[0]*f,von[2]+d[1]*f,w,0,WL.fuss.luft);if(p.ri&&p.tief>Math.max(0,t0)+.02)break;t0=Math.max(-1,p.tief);ok=f}if(ok===1)return zu;const e=[von[0]+d[0]*ok,0,von[2]+d[1]*ok],r=1-ok;/* am Körper entlang rutschen */const p=platz(nah,von[0]+d[0]*Math.min(1,ok+1/n),von[2]+d[1]*Math.min(1,ok+1/n),w,0,WL.fuss.luft);if(p.ri){const q=[d[0]*r,d[1]*r],m=q[0]*p.ri[0]+q[1]*p.ri[1],s=[e[0]+q[0]-p.ri[0]*m,0,e[2]+q[1]-p.ri[1]*m];if(!platz(nah,s[0],s[2],w,0,WL.fuss.luft).ri)return s}return e}
 const ablegen=q=>{const fu=q.KA.fu;fu.K_hoch=0;for(let s=0;s<2;s++){const A=q.M.K.anker[s];if(A&&A.ort[1]<0)setz(A,A.ort[0],Math.min(0,A.ort[1]+WL.fuss.senkt/60),A.ort[2]);if(A&&A.ort[1]<0)fu.K_hoch=1}};
 // Anker an einen anderen Ort: alles, was von ihm abhängt, geht mit
 const setz=(A,x,y,z)=>{const d=[x-A.ort[0],y-A.ort[1],z-A.ort[2]];A.ort=[x,y,z];for(const n of A.sinkt>0?['ende']/* er senkt sich noch: p folgt von selbst */:['p','ende'])if(A[n])A[n]=A[n].map((v,c)=>v+d[c])};
 function fuesse(q,nah){const K=q.M.K,fu=q.KA.fu,dt=1/60,F=WL.fuss;let hoch=0;
  for(let s=0;s<2;s++){let L=fu.da&&fu.luft[s],A=K.anker[s];const drauf0=q.KA.darfDrauf;
   if(L&&!A){/* in der Luft: Landeplatz und Weg */if(L.tritt||L.kreis||L.rennt&&!L.zu)continue;const w=L.g1??0,von=q.M.werk.knoechel(s);if(!L.rennt&&!drauf0){const zu=bisDahin(nah,von,L.zu,w),vA=q.vorAnker&&q.vorAnker[s];if(vA&&L.t<=dt*1.5&&Math.hypot(zu[0]-von[0],zu[2]-von[2])<WL.fuss.mind){/* kein Platz für diesen Schritt: Der Fuß bleibt stehen, statt auf der Stelle zu tippeln, und der Körper rückt ein wenig weg */const p=platz(nah,L.zu[0],L.zu[2],w,0,WL.fuss.luft);K.anker[s]=vA;K.fuehre[s]=null;fu.luft[s]=null;if(p.ri){fu.r[0]+=p.ri[0]*.35;fu.r[1]+=p.ri[1]*.35}continue}L.zu=zu}const B=K.fuehre[s];if(B&&B.p){/* kommt er trotzdem über einen Körper, geht er darüber und nicht hindurch */let p=platz(nah,B.ort[0],B.ort[2],B.dreh,B.ort[1]);if(drauf0&&!L.rennt){/* erst heben, dann hinüber: Solange die Sohle noch nicht über dem nächsten Stück Weg ist, wartet der Fuß */const dx=L.zu[0]-B.ort[0],dz=L.zu[2]-B.ort[2],m=Math.hypot(dx,dz)||1;let h=p.hoch;for(const v of[2,4,6,9]){const g=Math.min(1,v/m),e=platz(nah,B.ort[0]+dx*g,B.ort[2]+dz*g,w,-F.stufe);if(e.hoch<h&&e.hoch>-F.stufe)h=e.hoch}if(h<p.hoch)p={...p,hoch:h};if(von[1]>h+1.2&&h<-2&&(L.haengt=(L.haengt||0)+dt)<.6)L.t=Math.max(0,L.t-dt*1.02)}else if(p.ri&&von[1]>p.hoch*.6){/* neben dem Körper bleiben */const x=p.ri[0]*p.tief,z=p.ri[1]*p.tief;B.p=[B.p[0]+x,B.p[1],B.p[2]+z];B.ort=[B.ort[0]+x,B.ort[1],B.ort[2]+z];p=platz(nah,B.ort[0],B.ort[2],B.dreh,B.ort[1])}if(p.hoch<0&&p.hoch>-F.stufe){const y=p.hoch-F.luft-B.ort[1];if(y<0){const da=von[1]-B.ort[1],h=Math.max(y,Math.min(0,da)-F.hebt*dt);B.p=[B.p[0],B.p[1]+h,B.p[2]];B.ort=[B.ort[0],B.ort[1]+h,B.ort[2]];B.gegen=false}}}continue}
   if(!A)continue;
   const p=platz(nah,A.ort[0],A.ort[2],A.dreh,A.ort[1]),trittAuf=p.hoch<-1.2&&p.hoch>-F.stufe,drauf=A.ort[1]<-.01;
   if(trittAuf&&(drauf||-p.hoch<p.tief*1.6||von0(q,s)[1]<p.hoch*.6)){/* Halt auf Brust, Rücken oder Bein */{/* schräg gehaltener Fuß: Zehen oder Ferse stecken noch drin, also ein wenig höher */const S1=staebe(K)[s?14:9];welt(K,S1[0],S1[1],_A,0);welt(K,S1[0],S1[2],_A,3);let t=0;for(const g of nah)for(let j=0;j<g.S.length;j+=7)t=Math.max(t,S1[3]+g.S[j+6]-abstand(_A,0,g.S,j));A.mehr=cl((A.mehr||0)+(t>.6?Math.min(1.5,t):-.1),0,3)}
    const y=Math.max(-F.stufe,Math.min(0,p.hoch+F.sinkt-A.mehr)),d=!drauf&&von0(q,s)[1]<y+3?y/* von oben aufgesetzt */-A.ort[1]:cl(y-A.ort[1],-F.hebt*dt,F.senkt*dt);let x=A.ort[0],z=A.ort[2];const g=p.g;/* er haftet: Rutscht der Körper unter ihm, geht der Fuß mit */if(g.q&&!g.ruht){const i=staebe(g.q.M.K)[p.j][0],V=g.q.M.K.V;x+=cl(V[3*i]*dt,-.5,.5)*.9;z+=cl(V[3*i+2]*dt,-.5,.5)*.9}setz(A,x,A.ort[1]+d,z);hoch=1;A.auf=g;A.steigt=A.ort[1]>y+.6}
   else{A.auf=null;A.steigt=false;if(drauf){setz(A,A.ort[0],Math.min(0,A.ort[1]+F.senkt*dt),A.ort[2]);hoch=1}
    if(p.ri&&p.tief>.3&&A.ort[1]>-1.5){/* steht im Rand eines Körpers: hinaus */const m=Math.min(p.tief,F.weicht*dt);setz(A,A.ort[0]+p.ri[0]*m,A.ort[1],A.ort[2]+p.ri[1]*m)}}}
  fu.K_hoch=hoch;q.vorAnker=[K.anker[0],K.anker[1]];
  // Der Plan des Beckens bleibt vor dem Liegenden stehen und geht an ihm entlang, statt ihn zu schieben
  if(fu.da&&!hoch&&!q.KA.wirbel){const r=fu.r;let bt=0,bn=null;for(const g of nah)for(let j=0;j<g.S.length;j+=7){const S=g.S;if(S[j+6]<3.3&&Math.max(S[j+1],S[j+4])>BODEN-9)continue;/* Arme und Waden halten nur die Füße auf */const a=S[j+3]-S[j],b=S[j+5]-S[j+2],t=cl(((r[0]-S[j])*a+(r[1]-S[j+2])*b)/(a*a+b*b||1),0,1),dx=r[0]-S[j]-a*t,dz=r[1]-S[j+2]-b*t,l=Math.hypot(dx,dz)||1,e=S[j+6]+WL.becken.r-l;if(e>bt){bt=e;bn=[dx/l,dz/l,g]}}
   if(bn){const m=Math.min(bt*WL.becken.schiebt,1);r[0]+=bn[0]*m;r[1]+=bn[1]*m;const v=fu.v[0]*bn[0]+fu.v[1]*bn[1];if(v<0){fu.v[0]-=bn[0]*v;fu.v[1]-=bn[1]*v}
    const zu=[fu.ziel[0]-r[0],fu.ziel[1]-r[1]],n=Math.hypot(zu[0],zu[1]);if(n>8&&(zu[0]*bn[0]+zu[1]*bn[1])/n<-.5){/* das Ziel liegt dahinter: um das nähere Ende herum */const X=bn[2].S,qr=[-bn[1],bn[0]];let ps=0;for(let j=0;j<X.length;j+=7)ps+=((X[j]+X[j+3])/2-r[0])*qr[0]+((X[j+2]+X[j+5])/2-r[1])*qr[1];const se=q.umS&&q.umZ>D.zeit?q.umS:ps>0?-1:1;q.umS=se;q.umZ=D.zeit+1.2;fu.r[0]+=qr[0]*se*WL.becken.seit*dt;fu.r[1]+=qr[1]*se*WL.becken.seit*dt}}}}
 const von0=(q,s)=>q.M.werk.knoechel(s);
 // Nach dem Wollen aller: Gewicht der Stehenden auf dem, auf dem sie stehen
 LG.lasten=()=>{last=[];for(const q of D.leute){if(!q.grund||!q.grund.length||!steht(q))continue;const K=q.M.K,n=(K.anker[0]?1:0)+(K.anker[1]?1:0);for(let s=0;s<2;s++){const A=K.anker[s];if(!A||!A.auf||A.ort[1]>-.5)continue;const p=platz([A.auf],A.ort[0],A.ort[2],A.dreh,A.ort[1]);if(!p.g||!p.g.q||p.g.ruht)continue;const C=p.g.q.M.K;const j=staebe(C)[p.j][0];last.push({C,j,p:p.p.map((v,k)=>C.X[3*j+k]+(v-C.X[3*j+k])*.5),F:K.gesamt*K.WE.welt.schwere/n})}}};
 // ══════ Abfrage für die nächsten Schritte ══════
 LG.liegt=(q,von,nach,breite=6)=>{const R=[],x=von[0],z=von[von.length-1],dx=nach[0]-x,dz=nach[nach.length-1]-z;_f[0]=x;_f[1]=0;_f[2]=z;_f[3]=x+dx+(Math.abs(dx)+Math.abs(dz)<.05?.05:0);_f[4]=0;_f[5]=z+dz;const G1=[];
  const alle=[];for(const p of D.leute)if(p!==q&&unten(p))alle.push([p.nr,lage(p),p]);for(const p of D.ruhe.values())if(!p.aufrecht)alle.push([p.nr,p.liegtS||(p.liegtS=lage(p)),p]);for(const f of D.ferne.values())alle.push([f.nr,f.S,null]);
  for(const[nr,S,p]of alle){let b=null;for(let j=0;j<S.length;j+=7){_g[0]=S[j];_g[1]=0;_g[2]=S[j+2];_g[3]=S[j+3]+.01;_g[4]=0;_g[5]=S[j+5];if(abstand(_f,0,_g,0)>S[j+6]+breite)continue;const t=_st[0],hoch=BODEN-Math.min(S[j+1],S[j+4])+S[j+6];if(!b)b={nr,t,bis:t,hoch,teil:'',p:null,q:p};b.bis=Math.max(b.bis,t);if(t<b.t)b.t=t;if(!b.p||hoch>b.hoch-1e-9){b.hoch=Math.max(b.hoch,hoch);b.teil=TEIL[STABTEIL[j/7]];b.p=[_g[0]+(_g[3]-_g[0])*_st[1],BODEN-hoch,_g[2]+(_g[5]-_g[2])*_st[1]]}}if(b)R.push(b);G1.push({S})}
  R.sort((a,b)=>a.t-b.t);return{liegende:R,frei:frei(G1,nach[0],nach[nach.length-1],Math.atan2(dx,dz),60)}};
 return LG}
const STABTEIL=[1,0,1,0,2,...['R','L'].flatMap(n=>['oberarm','unterarm','schenkel','wade','fuss'].map(t=>T[t+n]))];
const API={Liegende,staebe,strecken,abstand,WERTE,STABTEIL};W.KD4LIEGENDE=API;if(typeof module==='object'&&module.exports)module.exports=API;
})(typeof self!=='undefined'?self:globalThis);
