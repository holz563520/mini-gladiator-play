// WAS DIE DATEI TUT: KD6i (KAMPF3D_FAHRPLAN.md): Wurfspeer, Wurfaxt und Netz als Formen für den Grafikchip. Vorlage Punkt für Punkt: dist/weapon-art.js (Güte 2), Netz nach dist/natur/wurf.js (inHand) und dist/netz-art.js (flight), so ist es im Kampf zu sehen. Maßstab: Gladius in ../waffen.js.
// y läuft die Waffe entlang, 0 = Hand, z = Dicke, x quer: Das Blatt der Wurfaxt sitzt auf der Seite +x. Gewicht, Schwerpunkt, Griff und Trefferstellen stehen in ../kampf-werte.js.
// Das Netz kennt zwei Lagen und alles dazwischen: Haltung waffe.offen 0 = hängt gerafft aus der Faust (y zeigt nach unten), 1 = aufgespannt, y steht senkrecht auf der Fläche. Phase BF braucht nur diese eine Zahl zu bewegen.
(function(){'use strict';const{K,BREIT,fest,mix,norm,sub,add,kreuz,len,cl}=F3;
const T=name=>({name,gruppe:'waffe',licht:4,kn:K.waffe}),L=(P,e=2)=>P.map(([u,b,d,x=0])=>({c:[x,u,0],r:[b,b,d,d],u,e}));
// Töne aus der gemalten Waffe
const ME='#a3b2ac',toene=n=>({KL:n.stoff('wurf klinge',['#dae1ca',ME,mix(ME,'#617078',.5),'#617078','#4e5b60','#34434a']),EI:n.stoff('wurf eisen',['#617078','#4e5b60','#34434a','#2a363c']),GO:n.stoff('wurf beschlag',['#dae1ca','#a28b62','#7d6a49','#5f5038']),HO:n.stoff('wurf holz',['#b08a55','#694a36','#493628','#302c29']),SN:n.stoff('wurf schnur',['#ad8052','#694a36','#4f3729','#302c29'])});
// Schaft mit Schnurgriff und Endkappe, bei beiden Waffen derselbe wie in 2D
const schaft=(n,{HO,SN,GO},bis)=>{
 n.schlauch(T('schaft'),L([[7.8,1.42,1.42],[(8+bis)/2,1.42,1.42],[bis,1.42,1.42],[bis+.1,.05,.05]]),q=>(q.u+9)%9<.9&&Math.abs(q.s)<.6?[HO,fest(2)]:q.s<-.2&&q.s>-.85?[HO,fest(0)]:[HO,0],10);
 n.schlauch(T('griff'),L([[-9,.05,.05],[-8.9,1.6,1.55],[0,1.65,1.6],[7.9,1.6,1.55],[8,.05,.05]],2.3),q=>[SN,(q.u+30+q.s*(q.v>0?1:-1)*.7)%3<1.2?fest(0):0],10);
 n.schlauch(T('kappe'),L([[-11.6,.05,.05],[-11.5,1.9,1.8],[-10.2,2.2,2.1],[-8.8,2.2,2.1],[-8.7,.05,.05]],2.8),q=>[GO,q.u<-10&&q.s<.1&&q.s>-.6?fest(0):0],12)};
F3.WAFFEN.javelin=B=>{const n=B.n,t=toene(n),{KL,EI,GO}=t;schaft(n,t,21.5);
 // Tülle: dunkles Eisen mit hellem Ring
 n.schlauch(T('tuelle'),L([[20.8,.05,.05],[20.9,2.35,2.1],[25.6,2.35,2],[25.7,.05,.05]],2.6),q=>q.u>21.9&&q.u<24.3?[GO,1]:[EI,1],12);
 // Blatt: gleich breit, dann lang zugespitzt. Obere Kante blank, Rippe in der Mitte, eine Scharte
 n.schlauch(T('klinge'),L([[25.4,2.1,.95],[29,2.1,.95],[32,2.05,.9],[35,1.45,.75],[38,.75,.55],[40,.2,.25]],1.6),q=>{const x=q.s;if(q.u>28.1&&q.u<29.3&&x>.45)return[KL,fest(4)];if(q.u>36.5)return[KL,x<.1?fest(0):0];if(x<-.42)return[KL,q.u<33?fest(0):0];if(Math.abs(x+.02)<.24)return[KL,fest(3)];return[KL,0]},12)};
// Wurfaxt: Zeilen [Ort am Stiel, Innenkante, Schneide], abgelesen am gemalten Blatt mit Bart
const BLATT=[[9.7,5,6.6,.35],[10.3,4.2,7.9,.5],[11.6,4.7,9,.7],[13,4.6,9.6,.85],[14.4,3.2,9.9,1.05],[15.2,.6,10,1.15],[17.2,.6,9.9,1.15],[18.8,.6,9.5,1.15],[19.8,3.2,9,1],[21,4.8,8.3,.75],[22.2,5.8,7.5,.45]],
 kante=(u,k)=>{let i=0;while(i<BLATT.length-2&&BLATT[i+1][0]<u)i++;const a=BLATT[i],b=BLATT[i+1],f=cl((u-a[0])/(b[0]-a[0]),0,1);return a[k]+(b[k]-a[k])*f};
F3.WAFFEN.throwaxe=B=>{const n=B.n,t=toene(n),{KL,EI}=t;schaft(n,t,20.6);
 n.schlauch(T('auge'),L([[14.4,.05,.05],[14.5,2.7,2.1],[17.3,3,2.3],[20,2.7,2.1],[20.1,.05,.05]],2.8),q=>[KL,Math.abs(q.s)>.8?2:q.u>19?1:0],12);
 const R=BLATT.map(([u,a,b,d])=>[u,(b-a)/2,d,(a+b)/2]);R.unshift([R[0][0]-.2,.05,.05,R[0][3]]);R.push([R.at(-1)[0]+.2,.05,.05,R.at(-1)[3]]);
 // Schneide außen blank, darunter der dunklere Schliff, der Hals am Stiel dunkler, eine Scharte
 n.schlauch(T('blatt'),L(R,1.7),q=>{const a=kante(q.u,1),b=kante(q.u,2),x=(a+b)/2+q.s*(b-a)/2;if(Math.abs(q.u-18)<.6&&x>7.2&&x<8.4)return[KL,fest(4)];if(b-x<1.05||q.u<10.7)return[KL,fest(0)];if(b-x<2.05)return[KL,fest(3)];if(x<4.3)return[KL,fest(4)];return[KL,0]},14)};

// ════ Netz ════ wie es im Kampf gemalt wird: Rauten aus vier Ringen, die Faust hält die Mitte, zehn kleine Bleigewichte am Rand. Länge und Ringe aus natur/wurf.js, Weite im Flug aus netz-art.js
const LANG=27,WEIT=22,RINGE=[.28,.52,.76,1],UM=10,wink=i=>(i+.5)/UM*2*Math.PI,
 auf=(u,w)=>[Math.cos(w)*WEIT*u**1.3,6.5*u*u-1.5,Math.sin(w)*WEIT*u**1.3]/* leicht gewölbt, die Gewichte hängen tiefer */,
 zu=(u,w)=>{const o=LANG*u*(.33+.05*Math.sin(3*w+.7));return[Math.cos(w)*o,1+LANG*u*.93+u*u*1.6*Math.abs(Math.sin(w*2.6)),Math.sin(w)*o]};
// Röhre durch die Punkte P (gerafft) und Q (offen); f = Weg von gerafft nach offen, den rechnet der Grafikchip mit dem Beuge-Wert des Knochens
const rohr=(n,name,P,Q,r,S,farbe)=>{const N=P.length,ri=(M,i)=>norm(sub(M[Math.min(N-1,i+1)],M[Math.max(0,i-1)])),kr=(M,i)=>{const E=ri(M,i),h=Math.abs(E[1])<.8?[0,1,0]:[1,0,0],X=norm(kreuz(E,h));return[X,kreuz(E,X)]},rad=i=>typeof r==='function'?r(i):r;
 n.flaeche(T(name),N,S,(i,j)=>{const w=j/S*2*Math.PI,c=Math.cos(w)*rad(i),s=Math.sin(w)*rad(i),v=(M)=>{const[X,Y]=kr(M,i);return add(add([0,0,0],X,c),Y,s)},p=add(P[i],v(P)),q=add(Q[i],v(Q));return{p,n:norm(v(P)),f:sub(q,p)}},P.map((_,i)=>i*4),8,farbe)};
F3.WAFFEN.net=B=>{const n=B.n,SE=n.stoff('netz seil',['#d1ba85','#cbb07a','#a58c5d','#7f6840']),BL=n.stoff('netz blei',['#b9b4a8','#8b867c','#77716a','#4a4740']),S=[];
 for(let i=0;i<UM;i+=2)S.push([[.02,wink(i)],[RINGE[0],wink(i)]]);
 for(let r=0;r<RINGE.length;r++)for(let i=0;i<UM;i++){if(r===RINGE.length-1)S.push([[1,wink(i)],[1,wink(i+1)]]);else if((i+r)%2===0)for(const d of[-1,1])S.push([[RINGE[r],wink(i)],[RINGE[r+1],wink(i+d)]])}
 for(const[a,b]of S){const I=[0,1/3,2/3,1].map(f=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]);rohr(n,'netz',I.map(q=>zu(...q)),I.map(q=>auf(...q)),.52,4,()=>[SE,0])}
 for(let i=0;i<UM;i++){const P=zu(1,wink(i)),Q=auf(1,wink(i)),R=[.05,1.35,1.5,1.35,.05],y=[-1.45,-1.4,0,1.4,1.45];
  n.flaeche(T('blei'),5,8,(j,k)=>{const w=(k+.5)/8*2*Math.PI,v=[Math.cos(w)*R[j],y[j],Math.sin(w)*R[j]];return{p:add(P,v),n:norm(v),f:sub(Q,P)}},y.map(v=>(v+1.45)*2),10,()=>[BL,0])}};
// Wie weit das Netz offen ist, steht im Beuge-Wert seines Knochens (wie der Bizeps beim Oberarm); jede andere Waffe hat dort nichts
const alt=F3.knochen;F3.knochen=(m,P,s)=>{const k=alt(m,P,s);if(P.waffe?.offen)k.D[K.waffe*16+7]=P.waffe.offen;return k};
})();
