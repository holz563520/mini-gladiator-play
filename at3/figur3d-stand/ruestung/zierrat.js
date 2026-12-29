// WAS DIE DATEI TUT: KD8g3 (KAMPF3D_FAHRPLAN.md): Grundlage für Siegeszeichen und Kennzeichen der Berüchtigten an der 3D-Figur: Ankerpunkte an Brust, Bauch, Schulter, Rücken und Kopf, Werkzeug, und fünf fertige Muster (je Anker eins). Laden nach form.js, vor dem ersten F3.baue.
// Der Mann trägt m.zierrat = [{art, v, c:[Farben], id, big}], die Felder kommen unverändert aus relics.js (R.def(id)); big = der Berüchtigte selbst trägt es, id = seine Kennung.
//
// SO KOMMT EIN ZEICHEN DAZU: eigene Datei in ruestung/ (zierrat-….js), darin
//   F3.zierrat('teeth', (A, R) => { … });        Schlüssel = art aus relics.js: gilt für alle, die diese Art tragen
//   F3.zierrat('pet:rat', (A, R) => { … });      art:v = nur diese Ausführung, geht vor
//   F3.zierrat('!zahnlos', (A, R) => { … });     ! + Kennung = Kennzeichen eines Berüchtigten, kommt zu seinem Siegeszeichen dazu
// R = {art, v, c, big}. A = Werkzeug:
//   Anker (Figurenpunkte; w = Winkel, 0 vorn, + zu seiner Linken, 180 hinten; ab = Abstand über Haut oder Blech):
//     A.brust(w, y, ab)     Rumpf, y −54 Hals bis −32 Gurt. Atmet mit, weicht Rüstung, dickem Bauch und Brust aus. Mit w um 180 ist es der Rücken
//     A.ruecken(x, y, ab)   dasselbe hinten, x quer (+ seine Linke) · A.vorn(x, y, ab) vorn
//     A.schulter('R'|'L', ein, ab)   oben auf der Schulter, bleibt beim Rumpf, wenn der Arm sich hebt; ein = so weit zum Hals hin
//     A.bauch(x, y, ab)     vor dem Rock, y −30 Gurt bis −19 Saum. Geht mit dem Rock mit: weicht jedem Schenkel aus und schwingt mit ihm
//     A.kopf(w, y, ab)      Kopf wie in aussehen.js (0 = Mitte, Augen 2, Kinn 10). ab zählt ab dem Haar, mit Helm ab dem Helm. Wer bei A.helm etwas anderes will, baut mit {nur:'helm'} und {nur:'frei'} zwei Fassungen: fliegt der Helm weg, stimmt beides
//   Bauen:
//     A.aufrecht(anker, dreh)   dasselbe, aber gerade wie der Mann (y nach unten, z nach vorn), um dreh Grad gewendet: für alles, was sitzt oder liegt. .punkt([x,y,z], Richtung) gibt daraus einen Anker
//     A.lappen({name, gruppe}, [[Anker…]…], farbe(z,k))   Fläche aus einem Gitter von Ankern: Fell, Schal, Schürze
//     A.draht(name, [Anker…], dicke, farbe, o)   runde Schnur, Kette oder Horn durch die Anker, überall gleich dick zu sehen (dünnste sichere Dicke 0,75). farbe(u 0..1, k 0..1 rundum)
//     A.an(anker, dreh)     Netz, dessen Null im Anker liegt (x quer, y nach unten, z vom Körper weg): .kugel, .schlauch, .flaeche wie in form.js
//     A.fleck(anker, [Zeilen], {Zeichen: Farbe}, {gruppe, kurz, ax, ay, nah})   ganze Punkte wie das Gesicht, nur auf dem Teil mit derselben gruppe
//     A.gemalt(f)           fängt eine 2D-Zeichnung aus relics.js auf → {zeilen, farben, x0, y0} für A.fleck
//     A.koerper(anker, A.gemalt(f), {gruppe, dick})   macht aus so einer Zeichnung ein kleines Ding mit Dicke (Anhänger, Würfel, Schlüssel)
//     A.stoff(farbe, dunkel?, licht?), A.hart(farbe)  Farbreihe für Stoff und Fell, für Metall, Horn und Schnabel
//     A.gruppe()            neue Nummer: Teile mit eigener Nummer bekommen gegeneinander eine dunkle Kante
(function(){'use strict';const{K,add,sub,mal,norm,kreuz,dot,len,lerp,cl,glatt,weich,reihe,sieben,dunkel,mix,fest,lage,RAD,CY}=F3,ART=F3.ZIERRAT={};
F3.zierrat=(name,f)=>{if(ART[name])throw Error('Zeichen doppelt: '+name);ART[name]=f};
F3.zierratFuer=R=>[ART[R.art+':'+R.v]||ART[R.art],R.big&&ART['!'+R.id]].filter(Boolean);
const ACHSEN=(n,oben=[0,-1,0])=>{const Z=norm(n),h=Math.abs(dot(Z,oben))>.93?[0,0,-1]:oben,Y=norm(sub(add([0,0,0],Z,dot(h,Z)),h));return[kreuz(Y,Z),Y,Z]};

F3.zierratZeug=B=>{const{n,m}=B,P=B.stoffe,A={B,m,fest,helm:!!m.helm};let gr=20;A.gruppe=()=>gr++;
 A.stoff=(c,d=dunkel(c,.32),l=.22)=>n.stoff('z'+c+d+l,reihe(c,d,l));A.hart=(c,matt)=>n.stoff('h'+c+matt,sieben(c,matt));
 // ── Rumpf ── dieselbe Form wie rumpf() in form.js, samt Atem und Übergang vom Becken zur Brust
 const dick=y=>P?B.dick*(y>-53?1:.4)+(P.satz?.brust?.(y)||0):0,mass=(y,ab)=>B.mass(y,dick(y)+ab),teil=y=>glatt((-31-y)/11);
 const rumpf=(x,y,z,nor)=>{const a=Math.exp(-(((y+46.5)/5.5)**2)),b=Math.exp(-(((y+36)/5)**2))*(.45+(m.frau?0:Math.min(1,m.S.bel*.28))),q=norm([x,0,z]);return{p:[x,y,z],n:nor,kn:K.becken,k2:K.brust,w:teil(y),f:[q[0]*(a*.62+b*.25),0,q[2]*(z>0?a*1.15+b:a*.4)]}},E=2.25;
 const norR=(x,y,z,s)=>{const[w,V,H]=mass(y,0),d=z>0?V:H,[w1]=mass(y+.6,0),[w0]=mass(y-.6,0);return norm([Math.sign(x)*Math.abs(x/w)**(E-1)/w,-(w1-w0)/1.2*.12,Math.sign(z||1)*Math.abs(z/d)**(E-1)/d])};
 A.brust=(w,y,ab=0)=>{const[W,V,H]=mass(y,ab),s=Math.sin(w*RAD),c=Math.cos(w*RAD),x=Math.sign(s)*Math.abs(s)**(2/E)*W,z=Math.sign(c)*Math.abs(c)**(2/E)*(c>0?V:H);return rumpf(x,y,z,norR(x,y,z))};
 const quer=v=>(x,y,ab=0)=>{const[W,V,H]=mass(y,ab),z=v*(1-Math.min(.999,Math.abs(x/W))**E)**(1/E)*(v>0?V:H);return rumpf(x,y,z,norR(x,y,z))};A.vorn=quer(1);A.ruecken=quer(-1);
 A.breite=y=>mass(y,0)[0];A.frei=(p,nor=[0,-1,0])=>rumpf(...p,nor);/* freier Punkt am Rumpf */
 const kugel=G=>{const F=B['arm'+G];return F.F.k0+(F.PS?(F.PS.dick?.7:.35)+.8+(F.PS.satz?.kappe?.(0)||0):m.nackt&&!P?0:.9)},SX=m.sw*(m.frau?.95:1)-.3;A.kugelBreite=(G,y)=>{const k=kugel(G),d=y-CY-1;return Math.abs(d)<k?SX+Math.sqrt(k*k-d*d):0};/* so weit außen endet die Schulterkugel in Höhe y */
 A.schulter=(G,ein=2,ab=0)=>{const v=G==='R'?-1:1,x=SX-ein,k=kugel(G),y=CY+1-Math.sqrt(Math.max(1,k*k-Math.max(0,ein-2)**2*.6))-ab;return{p:[v*x,y,-.4],n:[0,-1,0],kn:K.brust,k2:K.brust,w:0,f:[0,0,0]}};
 // ── Bauch ── am besonderen Knochen 42 auf dem Rock: Spalte, Zeile und Abstand vom Tuch. chip.js rechnet dazwischen und unter dem Saum weiter (KD8a0-2)
 const{ab:RB0,oben:RA,bis:RB,ST,UM}=B.rock,rockMass=y=>{const f=cl((y+28)/10,0,1),[w,V,H]=B.mass(Math.min(y,-24),B.dick),d=['R','L'].map(G=>{const q=B['bein'+G];return[F3.weich(q.F.V,3)+q.p,F3.weich(q.F.R,3)+q.p]}),h=RB0+(RB-RB0)/3<y?1:0;return[Math.max(w+.5+f*.9,h*(4.9+(d[0][0]+d[0][1])*.47)),Math.max(V+.4+f*.8,h*(d[0][0]+.7)),Math.max(H+.4+f*.6,h*(d[0][1]+.7))]},rockE=2/(m.nackt?.5:.62)/* Rundung wie der Rock in form.js */;
 const alsRock=(p,nor)=>{const[w,V,H]=rockMass(p[1]);const x=p[0]/w,z=p[2]/(p[2]>0?V:H),a=Math.min(.98,Math.abs(x)),fl=(1-a**rockE)**(1/rockE)*Math.sign(z||1);/* Tuch an dieser Stelle */return{p:[F3.rockSpalte(UM,x,fl),(p[1]-RA)/(RB-RA)*(ST-1),(z-fl)*(p[2]>0?V:H)],n:nor}};
 A.bauch=(x,y,ab=0)=>{const[w,V]=rockMass(y),z=V*Math.max(.02,1-Math.min(1,Math.abs(x/w))**rockE)**(1/rockE)+ab;return{p:[x,y,z],n:norm([x/w*.6,0,1]),kn:42,k2:42,w:0,f:[0,0,0]}};
 // ── Kopf ── Schädel wie HB in aussehen.js, dazu Haar oder Helm
 const HB=[-9,-7.8,-6.8,-5.6,-4,0,3,5,6.5,8,9,10.2],HW=[2.6,5.8,6.8,7.3,7.5,7.5,7.45,7.2,6.7,6.1,5.4,3],haar=[.1,.6,.95,.95,.6,.1,1,0,.6,2.05,.5,.6][m.style??1]??.6;
 A.haar=haar;A.schaedel=y=>weich(HW,F3.stelle?F3.stelle(HB,y):(()=>{let i=0;while(i<HB.length-2&&HB[i+1]<y)i++;return i+cl((y-HB[i])/(HB[i+1]-HB[i]),0,1)})());
 A.kopf=(w,y,ab=0,ohneHelm)=>{const r=(A.helm&&!ohneHelm?(y<-7?8.4:y<-3.6?9.2:10):A.schaedel(y)+haar)+ab,s=Math.sin(w*RAD),c=Math.cos(w*RAD);return{p:[s*r,y,c*r],n:[s,0,c],kn:K.kopf,k2:K.kopf,w:0,f:[0,0,0]}};
 // ── Bauen ──
 const ecke=(a,p,nor)=>a.kn===42?alsRock(p,nor):{p,n:nor,f:a.f,k2:a.k2,w:a.w};
 // Kreuz und quer nach außen zeigende Richtung aus den Nachbarn, in echten Maßen (am Rock sind die gespeicherten Punkte Anteile)
 const richt=(G,R,S,rund)=>{const L=G.map((z,i)=>z.map((p,j)=>norm(kreuz(sub(G[Math.min(R-1,i+1)][j],G[Math.max(0,i-1)][j]),sub(z[rund?(j+1)%S:Math.min(S-1,j+1)],z[rund?(j+S-1)%S:Math.max(0,j-1)])))));let s=0;if(rund)G.forEach((z,i)=>{const c=z.reduce((a,p)=>add(a,p,1/S),[0,0,0]);z.forEach((p,j)=>s+=dot(L[i][j],sub(p,c)))});return s<0?L.map(z=>z.map(v=>v.map(c=>-c))):L};
 const netz=(a,R)=>{const N=Object.create(n);N.ort=p=>add(a.p,mal(R,p));N.punkt=(p,nor)=>({...a,p:N.ort(p),n:norm(mal(R,nor))});N.flaeche=(T,Z,S,ort,tv,tw,farbe,rund=true)=>{const Q=[...Array(Z)].map((_,i)=>[...Array(S)].map((_,j)=>N.ort(ort(i,j).p))),L=richt(Q,Z,S,rund);return n.flaeche({licht:0,...T,kn:a.kn},Z,S,(i,j)=>ecke(a,Q[i][j],L[i][j]),tv,tw,farbe,rund)};return N};
 A.an=(a,dreh=[0,0,0])=>netz(a,F3.malM(ACHSEN(a.n),lage(...dreh)));A.aufrecht=(a,dreh=0)=>netz(a,lage(dreh,0,0));
 // Lappen aus einem Gitter von Ankern (Zeilen × Spalten rundum): Fell, Schal, Schürze
 A.lappen=(T,G,farbe,o={})=>{const Z=G.length,S=G[0].length,P=G.map(z=>z.map(a=>a.p)),L=richt(P,Z,S,o.rund!==false),tv=[0];for(let i=1;i<Z;i++)tv.push(tv[i-1]+Math.max(.3,2*Math.max(...P[i].map((p,j)=>len(sub(p,P[i-1][j]))))));return n.flaeche({licht:1,...T,kn:G[0][0].kn},Z,S,(i,j)=>ecke(G[i][j],P[i][j],L[i][j]),tv,o.tw||S*2,farbe,o.rund!==false)};
 A.draht=(name,L,dicke,farbe,o={})=>{const N=o.je||3,S=o.S||7,Z=[],zahl=(L.length-1)*N,hol=(f,t)=>weich(L.map(f),t);for(let i=0;i<=zahl;i++){const t=i/N,k=[0,1,2];Z.push({p:k.map(c=>hol(a=>a.p[c],t)),n:norm(k.map(c=>hol(a=>a.n[c],t))),f:k.map(c=>hol(a=>a.f[c],t)),w:cl(hol(a=>a.w,t),0,1),kn:L[0].kn,k2:L[0].k2})}
  const tv=[0,.05];for(let i=1;i<=zahl;i++)tv.push(tv.at(-1)+Math.max(.1,2*len(sub(Z[i].p,Z[i-1].p))));tv.push(tv.at(-1)+.05);const d=typeof dicke==='function'?dicke:()=>dicke,Q=[];for(let i=-1;i<=zahl+1;i++){const q=Z[cl(i,0,zahl)],a=Z[Math.max(0,Math.min(i,zahl)-1)],b=Z[Math.min(zahl,Math.max(i,0)+1)],E=norm(sub(b.p,a.p)),X=norm(kreuz(E,q.n)),Y=kreuz(X,E),r=i<0||i>zahl?.03:d(i/zahl);Q.push([...Array(S)].map((_,j)=>add(add(q.p,X,Math.cos(j/S*2*Math.PI)*r),Y,Math.sin(j/S*2*Math.PI)*r)))}
  const NN=richt(Q,Q.length,S,true);return n.flaeche({name,licht:0,gruppe:'rumpf',ohneKante:1,...o,kn:L[0].kn},Q.length,S,(i,j)=>ecke(Z[cl(i-1,0,zahl)],Q[i][j],NN[i][j]),tv,o.tw||6,(z,k)=>farbe(cl((z-1)/zahl,0,1),k),true)};
 A.fleck=(a,zeilen,F,{gruppe=1,kurz=.6,ax,ay,nah=.12,dreh}={})=>{const X=ACHSEN(a.n),b=Math.max(...zeilen.map(z=>z.length)),q={};for(const k in F)q[k]=[A.stoff(F[k]),fest(1)];const kn=a.kn===K.kopf?'kopf':a.kn===42?'becken':a.w<.5&&a.kn===K.becken?'becken':'brust';B.zier.push({kn,p:a.p,nor:a.n,x:X[0],muster:n.fleck(zeilen,q),ax:ax??b/2,ay:ay??zeilen.length/2,kurz,gruppe,nah,nurHelm:a.nurHelm})};
 A.gemalt=f=>{const M=new Map();f((x,y,b,h,c)=>{if(!(b>0&&h>0)||c[0]!=='#')return;for(let j=0;j<Math.round(h);j++)for(let i=0;i<Math.round(b);i++)M.set((Math.round(x)+i)+','+(Math.round(y)+j),c)});const L=[...M.keys()].map(k=>k.split(',').map(Number)),xs=L.map(q=>q[0]),ys=L.map(q=>q[1]),x0=Math.min(...xs),y0=Math.min(...ys),F={},Z=[];for(let y=y0;y<=Math.max(...ys);y++){let z='';for(let x=x0;x<=Math.max(...xs);x++){const c=M.get(x+','+y);if(!c){z+='.';continue}let k=Object.keys(F).find(k=>F[k]===c);if(!k)F[k=String.fromCharCode(97+Object.keys(F).length)]=c;z+=k}Z.push(z)}return{zeilen:Z,farben:F,x0,y0}};
 // Kleines Ding aus einem Muster: jede Zeile wird ein Klötzchen, darauf das Muster als ganze Punkte. Löcher bleiben offen, von der Seite hat es Dicke
 A.koerper=(a,G,{name='ding',gruppe=A.gruppe(),dick=1.1,kurz=.8}={})=>{const N=A.an(a),b=Math.max(...G.zeilen.map(z=>z.length)),h=G.zeilen.length;G.zeilen.forEach((z,y)=>{for(const L of z.matchAll(/[^.]+/g)){const f=[...L[0]].sort((p,q)=>L[0].split(q).length-L[0].split(p).length)[0],F=A.stoff(G.farben[f]),w=L[0].length/2,x=L.index+w-b/2,c=y+.5-h/2;N.schlauch({name,gruppe,fein:.6},[[-.52,.02],[-.5,1],[.5,1],[.52,.02]].map(([v,q])=>({c:[x,c+v,0],r:[w*q,w*q,dick*q,.5*q],u:v,e:6})),()=>[F,1],8)}});A.fleck(a,G.zeilen,G.farben,{gruppe,kurz})};
 return A};
(F3.ZUSATZ??=[]).push(B=>{const L=B.m.zierrat;if(!L)return;let A;for(const R of[].concat(L))for(const f of F3.zierratFuer(R))f(A??=F3.zierratZeug(B),R)});

// ══════ Brust: Band mit Anhänger ══════ alle elf Anhänger, gemalt nach charm() in relics.js. Das Band liegt um den Hals, der Anhänger ist ein kleiner Körper davor
F3.halsband=(A,tief=6.2,ab=.45)=>{const y0=CY-3.6/* so hoch liegt es auf der Schulter neben dem Hals */,y=y0+tief,b=A.breite(y0),H=t=>A.vorn(t*b*.86,y-Math.abs(t)**.95*(tief-.6),ab),S=v=>A.brust(v*90,y0-.2,ab*.6),R=(x,h)=>A.ruecken(x*b,y0+h,ab);return{mitte:A.vorn(0,y,ab),ganz:[R(0,2.6),R(-.45,1.6),R(-.85,.3),S(-1),...[-1,-.66,-.33,0,.33,.66,1].map(H),S(1),R(.85,.3),R(.45,1.6),R(0,2.6)]}};
F3.zierrat('pendant',(A,R)=>{const g=A.gruppe(),band=A.stoff(R.c[0]),H=F3.halsband(A,R.big?7.2:6.2);A.draht('halsband',H.ganz,.78,()=>[band,0]);
 const G=A.gemalt(rect=>MG.relics.charm(rect,0,0,1,R.v,R.c,.3/* die Glut leuchtet hell */)),h=G.zeilen.length;A.koerper(A.vorn(0,H.mitte.p[1]+h/2+.3,1.25),G,{name:'anhaenger',gruppe:g})});

// ══════ Bauch: Haken am Gürtel ══════ Lederschlaufe am Gurt, daran der Eisenhaken vor dem Rock
F3.zierrat('belt:hook',(A,R)=>{const g=A.gruppe(),le=A.stoff('#5a3a22'),ei=A.hart(R.c[0]),X=-6;
 A.an(A.bauch(X,-28.4,1.2)).schlauch({name:'schlaufe',gruppe:g},[[-2.6,.05],[-2.5,1.7],[1.9,1.7],[2,.05]].map(([y,r])=>({c:[0,y,0],r:[r,r,.7,.7].map(v=>Math.min(v,r)),u:y,e:4})),q=>[le,q.u>.4?2:q.u<-1.3?3:0],10);
 A.draht('haken',[[0,-27.4],[0,-25],[0,-22.8],[.8,-21.2],[2.4,-20.8],[3.7,-21.8],[3.8,-24.2]].map(([x,y])=>A.bauch(X+x,y,1.5)),u=>u>.93?.6:1,()=>[ei,0],{gruppe:g+1,licht:3,ohneKante:0});A.gruppe()});

// ══════ Schulter: Krähe ══════ sitzt auf seiner rechten Schulter und schaut mit ihm nach vorn. Eigener Umriss: Schwanz, Flügel, Kopf, Schnabel
F3.zierrat('pet:crow',(A,R)=>{const[b,b2,e]=R.c,g=A.gruppe(),k=A.gruppe(),fe=c=>A.stoff(c,dunkel(c,.2),.12),F=fe(b),L=fe(b2),S=A.hart('#6a6a6a',1),N=A.aufrecht(A.schulter('R',0,-1),-36);
 // Leib: schräg nach hinten unten, läuft in den Schwanz aus
 const X=[1,0,0],leib=[[2,-7.4,.3,.2],[2.2,-6.8,1.7,.7],[2.5,-5,1.5,1],[2.9,-3,2.1,1.9],[3.3,-.8,2.6,2.5],[3.9,1.2,2.5,2.6],[5.4,2.5,2.2,2.2],[6.6,2.9,1.7,1.4],[6.9,3,.05,.05]];
 N.schlauch({name:'kraehe',gruppe:g},leib.map(([h,z,r,d])=>({c:[0,-h+1,z],X,Z:norm([0,-1,.35]),r:[r,r,d,d],u:z,e:2.2})),q=>q.u<-3.4&&Math.abs(q.s)>.3&&Math.abs(q.s)<.6?[L,0]:[F,0],12);
 for(const v of[-1,1])N.schlauch({name:'fluegel',gruppe:g,ohneKante:1},[[-6,.05,.05],[-5.6,.4,.7],[-3,.8,1.7],[0,.9,2],[1.8,.7,1.4],[2.2,.05,.05]].map(([z,r,d])=>({c:[v*2.1,-2.7-z*.16,z],X,Z:[0,-1,0],r:[r,r,d,d],u:z,e:2.4})),q=>[L,q.v<-.2?2:0],8);
 N.kugel({name:'kraehenkopf',gruppe:k},[0,-6.7,3.3],[2.1,2,2.1],()=>[F,0],10);
 N.schlauch({name:'schnabel',gruppe:k,licht:3},[[5,.9,.9],[6.6,.8,.7],[8,.3,.3],[8.1,.05,.05]].map(([z,r,d])=>({c:[0,-6.5+(z-5)*.15,z],X,Z:[0,-1,0],r:[r,r,d,d],u:z})),()=>[S,0],8);
 for(const v of[-1,1])A.fleck(N.punkt([v*1.9,-7.1,3.9],[v,0,.45]),['e'],{e},{gruppe:k,kurz:.3,nah:.2})});

// ══════ Rücken: Fell ══════ Bärenfell über beiden Schultern, hängt bis zum Gurt, der Kopf liegt auf seiner rechten Schulter
F3.zierrat('pelt:bear',(A,R)=>{const[f,f2,f3]=R.c,g=A.gruppe(),k=A.gruppe(),D=[A.stoff(f),A.stoff(f2),A.stoff(f3)],vz=CY-5.5,S=36,Z=9,zack=j=>[0,1.6,.5,2.1,.9,1.4][j%6];
 const unten=w=>{const a=Math.abs(w);return a<50?vz+5.4:a<112?vz+6.6:vz+6.6+15.5*glatt((a-112)/26)},SEITE=A.breite(-47);
 // vorn und an den Schultern liegt es auf, hinten fällt es ab dem Schulterblatt gerade hinunter statt der Taille zu folgen
 const ort=(i,j)=>{const w=j/S*360-180,t=i/(Z-1),s=Math.abs(Math.sin(w*RAD)),y=Math.max(vz,vz-.2+(unten(w)+zack(j)-vz)*t),a=A.brust(w,y,1.1+2.6*s*s*glatt(t*3)),k=A.kugelBreite(w<0?'R':'L',y)+.9,q=glatt((s-.68)/.2);/* über die Schulterkugel, sonst schaut der Ärmel durch */if(q>0&&Math.abs(a.p[0])<k)a.p[0]+=(Math.sign(w)*k-a.p[0])*q;if(Math.abs(w)>100&&y>-47){const h=A.brust(w,-47,1.4),f=1-(y+47)*.012;return{...a,p:[h.p[0]*f,y,Math.min(a.p[2],h.p[2]+(y+47)*.12)]}}return a};
 const G=[...Array(Z)].map((_,i)=>[...Array(S)].map((_,j)=>ort(i,j)));
 // Zottel: oben helle Büschel, am Rücken dunkles Fell mit wenigen langen Strähnen, der Saum wieder hell
 A.lappen({name:'fell',gruppe:g},G,(z,a)=>{const j=Math.floor(a*S),b=j>>1,w=Math.abs(a*360-180),t=z/(Z-1),q=(j*11+5)%9;if(w<112||t<.2+(j%4)*.035)return[D[(b+(z>4?1:0))&1],t>.85?2:0];if(t>.8+(j%3)*.05)return[D[0],0];return[D[q<3&&t>.34+q*.13&&t<.58+q*.11?0:2],0]},{tw:S*2});
 // Kopf des Bären, die Schnauze schaut nach vorn außen
 const N=A.aufrecht(A.schulter('R',.6,1.2),-40);N.kugel({name:'baerenkopf',gruppe:k,licht:1},[0,-2.2,0],[4.3,3.5,4],q=>[q.u<-.62?D[1]:D[0],0],14);N.kugel({name:'schnauze',gruppe:k,licht:1,ohneKante:1},[0,-1.2,4],[2,1.6,2.2],()=>[D[1],0],10);
 for(const v of[-1,1]){N.kugel({name:'ohr',gruppe:k,licht:1,ohneKante:1},[v*3.4,-5.2,-.4],[1.6,1.6,1],()=>[D[2],0],8);A.fleck(N.punkt([v*1.8,-3,3.5],[v*.45,0,1]),['g'],{g:'#e0c040'},{gruppe:k,kurz:.3,nah:.2})}
 A.fleck(N.punkt([0,-1.8,6],[0,0,1]),['nn'],{n:'#1a1210'},{gruppe:k,kurz:.5,nah:.1})});

// ══════ Kopf: Stierhörner ══════ ohne Helm auf einem Lederreif, mit Helm sitzen sie am Helm und gehen mit ihm ab
F3.zierrat('horns:bull',(A,R)=>{const[c1,c2,c3]=R.c,H=[A.stoff(c1),A.stoff(c2),A.stoff(c3)],bau=(helm,nur)=>{const o=helm?{gruppe:'helm'}:{gruppe:25,...nur},an=(w,y,ab)=>A.kopf(w,y,ab,!helm),groesse=R.big?1.3:1;
  if(!helm){const le=A.stoff('#5a3a22');A.an({...A.kopf(0,0),p:[0,0,0],n:[0,0,1]}).schlauch({name:'reif',...o,fein:.7},[[-6.6,-2],[-6.5,.35],[-5.2,.6],[-4.3,.5],[-4.2,-2]].map(([y,p])=>{const r=A.schaedel(y)+A.haar+p;return{c:[0,y,0],r:[r,r,r,r],u:y,e:2.2}}),q=>[le,q.u>-5?2:0],24)}
  for(const v of[-1,1]){const w=v*82,y0=helm?-6.4:-6,P=[[-.6,0],[1.4,-.2],[3.3,-1.4],[4.7,-4],[5,-7.2]].map(([ab,h])=>an(w,y0,ab*groesse)).map((a,i)=>({...a,p:add(a.p,[0,[0,-.2,-1.4,-4,-7.2][i]*groesse,0]),n:[0,0,1]}));
   A.draht('horn',P,u=>(2.1-1.75*u**1.3)*(R.big?1.15:1),u=>u<.22?[H[1],u<.1?2:0]:u>.8?[H[2],0]:[H[0],0],{...o,ohneKante:0,S:10})}};
 if(A.helm){bau(true);bau(false,{nur:'frei'})}else bau(false)});
})();
