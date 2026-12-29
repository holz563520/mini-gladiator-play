// WAS DIE DATEI TUT: KD8b0 (KAMPF3D_FAHRPLAN.md): Grundlage für alle Helme der 3D-Figur und das fertige Muster Metall, Güte 4, nach der freigegebenen Helmskizze (screenshots/koepfe/helmskizze/helm.png).
// Der Helm ist ein eigenes Stück: aufgesetzt, abgenommen (P.helmAb: true, das Haar kommt zum Vorschein) oder allein im Raum (P.nurHelm: {ort, R}, gleicher Mann, kein zweites Netz auf dem Grafikchip).
//
// SO KOMMT EIN HELM DAZU (KD8b1 bis KD8e): eigene Datei in ruestung/, darin
//   F3.HELME.leather0 = {auge: 1, ohren: true, bau(B, H) { … }};
// Schlüssel: Stoff + Güte (leather, medium, metal und 0 bis 6), fürs Arsenal die Nummer (nr001). auge: wie weit das Auge von der Seite zur Schläfe rücken darf (0 bis 1). ohren: true, wenn der Helm sie frei lässt.
// H = Werkzeug (unten): H.f Farben · H.ringe, H.klappen, H.nacken, H.band, H.busch · H.innen(y) = so weit muss jede Schale mindestens um den Kopf liegen. Der Test tests/kd8b0.cjs prüft jeden eingetragenen Helm von selbst.
// Maße am Kopf wie in aussehen.js: 0 = Kopfmitte, y nach unten (Augen 2, Mund 8, Kinn 10), z nach vorn, Winkel w von vorn 0 bis hinten 180 Grad.
(function(){'use strict';const{K,sieben,fest,norm,kreuz,cl,glatt,add,sub}=F3,HE=F3.HELME??={};
F3.helmForm=it=>it?HE[it.nr]||HE[it.material+(it.q||0)]||null:null;
// Welche Dreiecke gemalt werden. Reihenfolge im Netz: nur ohne Helm (Haar, Ohren) · der Mann · nur mit Helm (Strähnen am Rand) · Helm
F3.helmSpanne=(q,P)=>{const s=q.sp;return!s?[0,q.n]:P.nurHelm?[s[2],q.n]:P.helmAb?[0,s[1]]:s[2]<q.n?[s[0],q.n]:[0,q.n]};
// Helm allein: alle Knochen liegen auf einer Stelle. ort = Mitte des Helms, R = Achsenkreuz [X,Y,Z] wie F3.lage(dreh,neig,kipp)
{const kn=F3.knochen,STEHT={};F3.knochen=(m,P,sicht)=>{const N=P.nurHelm;if(!N)return kn(m,P,sicht);const k=kn(m,STEHT,sicht),g=m.gross||1,o0=k.ort([0,0,0]),dir=v=>sub(k.ort(v),o0).map(c=>c/g),R=(N.R||F3.lage()).map(dir),o=k.ort(N.ort),D=new Float32Array(k.D.length);for(let i=0;i<D.length;i+=16)D.set([...R[0],0,...R[1],0,...R[2],0,...o,1],i);
 const VR={...k.VR,gesicht:R,kopf:R,blick:0},VO={...k.VO,gesicht:o,kopf:o};return{...k,D,VR,VO,A:{brust:N.ort,kopf:N.ort}/* Schatten */,flecken:F3.flecken(m,P,VR,VO)}}}

// ════ Werkzeug ════
F3.helmZeug=B=>{const{n,m}=B,it=m.helm,X=MG.itemLook({kind:'armor',def:'helm',...it}),weich=it.material==='leather',halb=it.material==='medium',H={X,q:it.q||0};
 H.f={kuppel:n.stoff('kuppel',sieben(halb?X.leather:X.metal,weich||halb)),zier:n.stoff('zierrat',sieben(X.trim)),busch:n.stoff('busch',sieben(X.cloth))};H.f.eisen=halb?n.stoff('eisen',sieben(X.metal)):H.f.kuppel;
 const T=(name,o)=>({name,gruppe:'helm',licht:3,kn:K.kopf,...o});H.T=T;H.fest=fest;
 // halbe Weite, die eine Schale in Höhe y mindestens braucht, damit Schädel und Haaransatz darunter bleiben
 H.innen=y=>y<-9.6?0:y<-8?Math.sqrt(Math.max(0,1-((y+3)/6.8)**2))*8.2+.6:8.1;
 // L = [[y, halbe Weite, z-Versatz, Tiefe hinten]]
 H.ringe=(name,L,farbe,o={},S=30)=>n.schlauch(T(name,o),L.map(([y,r,z=0,h=r*1.02])=>({c:[0,y,-.2+z],r:[r,r,r,h],u:y,e:o.e||2.1})),farbe,S);
 // Wangenklappen: von = Vorderkante in Grad je Höhe [[y, w]], hinten bis 'bis'. Besatz folgt der Kante
 H.klappen=(L,{von,bis=102,saum=1.35,unten,stoff=H.f.eisen,besatz=H.f.zier,mal,o={}})=>{const kante=y=>{let i=0;while(i<von.length-2&&von[i+1][0]<y)i++;const[a,b]=von[i],[c,d]=von[i+1];return b+(d-b)*cl((y-a)/(c-a),0,1)},R=y=>{let i=0;while(i<L.length-2&&L[i+1][0]<y)i++;const a=L[i],b=L[i+1];return a[1]+(b[1]-a[1])*cl((y-a[0])/(b[0]-a[0]),0,1)};
  /* Futter: die ferne Klappe sieht man von innen */H.ringe('futter',L.map(([y,q])=>[y,q-.45]),p=>{const w=Math.abs(p.w);return w<kante(p.u)+3||w>bis?null:[stoff,fest(4)]},{ohneKante:1,fein:.5},20);
  return H.ringe('klappe',L,p=>{const w=Math.abs(p.w),y=p.u,k=kante(y);if(w<k||w>bis)return null;/* Abstand zur Kante in Punkten, auch schräg */const st=(kante(y+.5)-kante(y-.5))/57.3*R(y),d=(w-k)/57.3*R(y)/Math.hypot(1,st);if(besatz!=null&&(d<saum||unten!=null&&y>unten&&w<bis-6))return[besatz,d<saum*.5?3:0];return mal?.(p,w,y,d)||[stoff,0]},o,36)};
 // Helmbusch: Bahn P (vier Punkte y,z), hängt an kopfBusch und schwingt. Strähnen enden ungleich lang
 H.busch=(P,{r0=2,r1=3.8,r2=2.9,flach=.95,enden=[1,.87,.95,.83,.98,.88,.93],S=22,vor=.24,rueck=.24,seit=.3}={})=>{const bz=t=>{const u=1-t;return[0,1].map(i=>u*u*u*P[0][i]+3*u*u*t*P[1][i]+3*u*t*t*P[2][i]+t*t*t*P[3][i])},N=26,L=[];
  for(let i=0;i<=N;i++){const t=i/N,a=bz(t),b=bz(Math.min(1,t+.01)),c=bz(Math.max(0,t-.01)),E=norm([0,b[0]-c[0],b[1]-c[1]]),r=t<.3?r0+(r1-r0)*glatt(t/.3):r1+(r2-r1)*(t-.3)/.7,f=i===0||i===N?.02:1;L.push({c:[0,a[0],a[1]],X:[1,0,0],Z:kreuz([1,0,0],E),r:[r*flach*f,r*flach*f,r*f,r*f],u:t,e:2.2})}
  B.haengtAn(L,{kn2:'kopfBusch',an:[0,...P[0]],art:'busch',schwer:0,vor,rueck,seit:[seit,seit]});
  // Strähnen: dunkle Furche dazwischen, jede mit eigenem Ton und eigenem Ende, das spitz ausläuft
  const ST=enden.length;n.schlauch(T('busch'),L,p=>{const a=((p.w+180+Math.sin(p.u*6)*4)/360*ST+ST)%ST,k=a|0,f=a-k;if(p.u>enden[k]-Math.abs(f-.5)*.07)return null;return[H.f.busch,f<.36&&p.u>.12&&p.u<.9?2:k%3===1&&p.u<.6?3:0]},S);
  // dunkler Kern: zwischen den Strähnen schaut man nicht in einen hellen Schlauch
  n.schlauch(T('buschkern',{ohneKante:1,fein:.15}),L.map(k=>({...k,r:k.r.map(v=>Math.max(.02,v*.62*cl((1.02-k.u)*4,0,1)))})),()=>[H.f.busch,fest(5)],10)};
 return H};

// ════ Muster: Metall, Güte 4 ════
HE.metal4={auge:.85,bau(B,H){const{n}=B,{kuppel:KU,zier:GO,busch:BU}=H.f;
 // Kuppel: Mittelgrat aus Messing vorn, zwei Kerben als Gebrauchsspur (vorn links von ihm, hinten rechts)
 H.ringe('kuppel',[[-12.5,.05],[-12.3,2.6],[-11.6,4.8],[-10.5,6.6],[-9,7.9],[-7.2,8.7],[-5,9.1],[-3,9.2],[-1,9.1]],p=>{const x=p.s*9;if(p.v>0&&Math.abs(x)<1.5)return[GO,x>.5?1:x<-.5?3:0];
  for(const[w,y]of[[46,-7.2],[-152,-6.4]]){const a=(p.w-w)/57.3*8.6,b=p.u-y-a*.45;if(Math.abs(a)<1.9&&Math.abs(b)<.5)return[KU,fest(5)];if(Math.abs(a+.3)<1.2&&b>=.5&&b<1.1)return[KU,fest(1)]}return[KU,0]});
 // Nacken: zwei gerollte Stufen, dann weit ausgestellt mit Messingrand, der nach unten umgelegt ist
 const nk=y=>95,NA=[[-1.2,8.9],[1.2,9],[1.7,8.5],[2.2,8.5],[2.8,9],[4.4,9],[4.9,8.5],[5.6,8.7,-.2],[6.6,9.6,-.6],[7.6,10.7,-1],[8.4,11.4,-1.3],[9.7,11.5,-1.3]];H.ringe('nacken',NA,p=>{const w=Math.abs(p.w),y=p.u;if(w<nk(y))return null;if(y>8.3)return[GO,y>9.3?2:0];return[KU,y>1.2&&y<2.5||y>4.4&&y<5.5?2:0]},{},36);
 // Futter: von vorn sieht man unter dem Rand hinein
 H.ringe('futter',NA.slice(6).map(([y,r,z])=>[y,r-.5,z]),p=>Math.abs(p.w)<nk(p.u)+2||p.u>9.2?null:[KU,fest(4)],{ohneKante:1,fein:.5},20);
 // Wangenklappen: am Auge weit zurückgeschnitten, darunter bis an den Mundwinkel
 H.klappen([[-1.2,9.1],[1.5,9],[3.5,8.9],[5.5,8.7],[7.5,8.6],[9.3,8.3],[10.4,7.9]],{von:[[-1.2,66],[3.4,66],[5.2,52],[7.4,45],[9,50],[10.4,78]],bis:112,mal:(p,w,y)=>Math.hypot((w-88)/57.3*9,y-1.2)<.9?[GO,fest(1)]:null});
 // Stirnband mit Spitze, darauf der Stein, davor der Nasenbügel
 H.ringe('band',[[-3.7,.05],[-3.6,9.6],[-2.4,10],[-.4,10],[0,.05]],p=>{const w=Math.abs(p.w);if(p.u>-.34)return[KU,fest(6)];/* hohl, wenn er allein liegt */if(p.u<-1.6&&p.u>-2.7&&w>30&&Math.abs(w%36-18)<2.4)return[GO,fest(1)];return[GO,p.u>-1.2?2:0]},{heb:1});
 n.schlauch(H.T('spitze',{heb:1}),[[-6.4,.05],[-6.3,.7],[-4.4,2.4],[-2.6,3.9],[-.6,3.4],[.8,1.7],[.9,.05]].map(([y,b])=>({c:[0,y,8.7],r:[b,b,b<.1?.05:1.9,.4],u:y,e:2.4})),p=>[GO,p.u>-.6?2:0],16);
 n.schlauch(H.T('buegel',{kn:K.gesicht}),[[-.4,8.9],[1.6,9.5],[4.2,9.9],[4.9,9.7]].map(([y,z],i)=>({c:[0,y,z],r:i>2?[.05,.05,.05,.05]:[1,1,.7,.7],u:y,e:4})),p=>[GO,p.s>0?1:3],10);
 B.stein=n.fleck(['.ddd.','dhHHd','dHHkd','.dkd.'],{d:[GO,fest(6)],h:[BU,fest(0)],H:[BU,fest(2)],k:[BU,fest(4)]});B.steinAn={y:-2.6,z:10.6,ax:2.5,ay:2};
 // Tülle und Rosshaarbusch
 H.ringe('tuelle',[[-11.6,2.6],[-12.6,1.7],[-14,1.7],[-14.2,2.5],[-15.3,2.5],[-15.5,.05]].map(([y,r])=>[y,r,1]),p=>[GO,p.u>-13.9&&p.u<-12.4?2:0],{},14);
 H.busch([[-14.8,.8],[-28.5,-1],[-26,-20],[6.5,-17.5]]);
}};
})();
