// WAS DIE DATEI TUT: BF2-3d (BEWEGUNG3D_FAHRPLAN.md): Anschluss für Schilde (KD6g) und Sand im 3D-Duell. Der Schild hängt mit seinem Gewicht am linken Arm und zeigt nach vorn, 'shieldBash' stößt mit Buckel, Kante oder Fläche, 'sand' wirft mit der freien Hand Körner, die wirklich fliegen und kurz blenden. Nur der Anschluss mit groben Proben: schön machen es BF25c, BF25d und BF37. Zahlen des Stoßes: schaden-werte.js, Maße der Schilde: kampf-werte.js.
// Schild geben: KD4DUELL([{…, schild:'scutum'},…]) oder schild:{def,q,zustand}, später KD_BEWEGUNG.schild.an(D.leute[i],'buckler') und .ab(D.leute[i]). Mit einer Waffe für zwei Hände geht es nicht (gibt false zurück).
// KA.greife('shieldBash',{form,ziel}): form 0 Buckel, 1 Kante (oberer Rand voran), 2 Fläche · KA.greife('sand') alle 7 Sekunden, wie im Spiel. Wer links einen Schild trägt, kann erst werfen, wenn die rechte Hand leer ist.
// Eigene Bewegung dazu: B.zug('…',{rang:20 bis 25, gilt:z=>z.schlag&&z.schlag.art==='shieldBash'?z.tat.nr:false, haltung:z=>{z.KA.schild.soll=[drehen,neigen,kippen]; …}}). soll ist die Lage des Schilds gegen „zeigt nach vorn“ (Bogenmaß), in jedem Bild neu setzen. Neigen: minus = oberer Rand voran. SCHILD.zielHand(z) sagt, wo die Hand im Treffer sein muss.
// KA.schild = {def,q,zustand,Q Lage in der Welt} · KA.blind = Sekunden, die er noch schlecht sieht, KA.wischt = so lange tut er gar nichts · Ereignisse: {was:'sandwurf',wer,auf,koerner:[[Ort,Tempo],…]} und {was:'geblendet',wer,auf,sekunden}
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,B=node?require('./kern.js'):W.KD_BEWEGUNG,P=node?require('../physik.js'):W.KD3PHYSIK,SW=node?require('../schaden-werte.js'):W.KD4SCHADENWERTE,WE=node?require('../kampf-werte.js'):W.KD4KAMPFWERTE;W.KD_BEWEGUNG=B;
const{T,lies,qm,qk,qd,qa,qs,cl}=P,zw=(a,b,u)=>a+(b-a)*u,sanft=x=>{x=cl(x,0,1);return x*x*(3-2*x)},add=(a,b,f=1)=>[a[0]+b[0]*f,a[1]+b[1]*f,a[2]+b[2]*f],sub=(a,b)=>add(a,b,-1),mix=(a,b,u)=>a.map((v,i)=>zw(v,b[i],u)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],DT=1/60;
// ══════ Zahlen ══════ Punkte, Bogenmaß, Sekunden
const Z={vorn:1.5,buckel:2.7/* so weit steht der Buckel vor */,
 schiebt:[14,90]/* je Punkt Eindringen so schnell, höchstens (Punkte je Sekunde) */,stark:[1.3,.4],haelt:[3,2]/* so viel fester trägt und bremst der Schildarm: fest und je Kilo. Ohne das sackt er 14 Punkte ab und pendelt */,
 traegt:[5,-3,15]/* hier hält er ihn */,laedt:[9,0,8]/* hierher zieht er ihn zurück */,
 stoss:[{name:'Schildstoß mit dem Buckel',stelle:'buckel',radius:2.2,soll:[0,0,0]},{name:'Schildstoß mit der Kante',stelle:'rand',radius:1.6,soll:[0,-1.15,0]},{name:'Schildstoß mit der Fläche',stelle:'flaeche',radius:1.8,soll:[0,-.06,0]}],hit:320,laden:140,dauer:700,hand:21/* so weit vor dem Becken ist die Hand im Treffer */,durch:3,
 sand:{hit:340,los:45/* so viel später ist die Hand wirklich oben */,greift:170,dauer:760,abstand:58,koerner:22/* wie im Spiel */,tempo:330,fall:415/* 9,81 m/s² */,zielt:[.46,.3]/* so weit wirft er je Punkt Entfernung daneben */,streut:[.19,.1],pause:7,braucht:[3,6]/* so viele Körner müssen ins Gesicht, der Flinke kneift die Augen zu */,puste:.8},
 blind:[1.5,2.1]/* Sekunden, wie im Spiel nach Können des Werfers */,wischt:1.5,daneben:3/* so viel schlechter zielt er danach noch */};
// ══════ Tragen ══════
const HAND=[0,14,0],hand=(K,s=1)=>lies.punkt(K,s?T.unterarmL:T.unterarmR,HAND);
function an(er,s){const K=er.M.K,KA=er.KA,o=typeof s==='string'?{def:s}:s,w=WE.schild[o.def];if(!w)throw Error('Schild '+o.def+' steht nicht in kampf-werte.js');if(KA.klinge.griff&&KA.klinge.griff.haende===2&&K.waffe.greift)return false;if(KA.schild)ab(er);
 // Gewicht am linken Unterarm, in der Faust (6 Punkte vor dessen Mitte). traeg steht in kg·cm², die Rechnung hat Punkte (2,36 cm)
 const i=T.unterarmL,alt={m:K.masse[i],I:K.I[i]},setz=(m,I)=>{K.masse=K.masse.slice();K.gesamt+=m-K.masse[i];K.masse[i]=m;K.im=K.im.slice();K.im[i]=1/m;K.I=K.I.slice();K.I[i]=I;K.ii=K.ii.slice();K.ii[i]=I.map(v=>1/v)};setz(alt.m+w.kilo,alt.I.map((v,c)=>v+w.traeg[c]/2.36/2.36+(c===1?0:w.kilo*36)));
 const q=qa(0,1,0,er.M.blick);KA.schild={stark:Z.stark[0]+Z.stark[1]*w.kilo,haelt:Z.haelt[0]+Z.haelt[1]*w.kilo,q:2,zustand:1,...o,w,soll:[0,0,0],lage:[0,0,0],druck:0,Q:q,QA:q,rel:null,fest:1,zurueck:()=>setz(alt.m,alt.I)};return true}
function ab(er){const S=er.KA.schild;if(!S)return;S.zurueck();er.KA.schild=null}
// Stelle am Schild (Achsen aus waffen/schilde.js) → Ort und Tempo in der Welt
const vonHand=(S,o,Q=S.Q)=>qd(Q,sub(o,S.w.griff));
function punkt(KA,o){const K=KA.M.K,S=KA.schild,h=hand(K),i=T.unterarmL,r=sub(h,lies.ort(K,i)),a=vonHand(S,o),b=vonHand(S,o,S.QA),w=K.O,j=3*i;return[add(h,a),[K.V[j]+w[j+1]*r[2]-w[j+2]*r[1]+(a[0]-b[0])/DT,K.V[j+1]+w[j+2]*r[0]-w[j]*r[2]+(a[1]-b[1])/DT,K.V[j+2]+w[j]*r[1]-w[j+1]*r[0]+(a[2]-b[2])/DT]]}
const stellen=(S,was)=>{const[a,b]=S.w.halb;return was==='buckel'?[[0,0,Z.vorn+Z.buckel]]:was==='rand'?[[0,-b,0],[-a*.4,-b*.92,0],[a*.4,-b*.92,0]]:[-.5,0,.5].flatMap(x=>[-.5,0,.5].map(y=>[x*a,y*b,Z.vorn-.6]))};
// Fliegt etwas von p nach n durch den Schild?
function faengt(KA,p,n){const S=KA.schild;if(!S)return false;const h=hand(KA.M.K),l=x=>add(qd(qk(S.Q),sub(x,h)),S.w.griff),a=l(p),b=l(n);if(!(a[2]>=0&&b[2]<0))return false;const q=mix(a,b,a[2]/(a[2]-b[2])),[x,y]=S.w.halb;return S.w.halb[0]===S.w.halb[1]?Math.hypot(q[0],q[1])<x:Math.abs(q[0])<x&&Math.abs(q[1])<y}
function lageSchritt(q){const S=q.KA.schild,K=q.M.K;S.QA=S.Q;const f=lies.q(K,T.unterarmL);if(q.M.modus==='steht'){S.lage=mix(S.lage,S.soll,1-Math.exp(-34*DT));const[g,n,k]=S.lage,z=qm(qa(0,1,0,q.M.blick+g),qm(qa(1,0,0,n),qa(0,0,1,k)));S.fest=Math.min(1,S.fest+DT*2.5);S.Q=S.fest<1?qs(S.Q,z,.18):z;S.rel=qm(qk(f),S.Q)}else{/* fällt oder liegt: Der Schild hängt fest am Unterarm */if(!S.rel)S.rel=qm(qk(f),S.Q);S.Q=qm(f,S.rel);S.fest=0}S.soll=[0,0,0]}
// Der Schild ist fest: Wer davorsteht, wird weggeschoben, und der eigene Arm gibt nach. Weich, in jedem Bild einmal
const LEIB=[[0,8],[1,7.5],[2,7]];
function schiebt(q){const S=q.KA.schild,g=q.KA.gegner;let tief=0;if(g&&q.M.modus==='steht'){const K=q.M.K,C=g.K,h=hand(K),n=qd(S.Q,[0,0,1]),[a,b]=S.w.halb;for(const[i,r]of LEIB){const p=lies.ort(C,i),l=add(qd(qk(S.Q),sub(p,h)),S.w.griff),d=r+.5-l[2];if(d<=0||d>r+12||Math.abs(l[0])>a+r*.5||Math.abs(l[1])>b+r*.5)continue;tief=Math.max(tief,d);const j=3*i,u=T.unterarmL*3,v=n[0]*(C.V[j]-K.V[u])+n[1]*(C.V[j+1]-K.V[u+1])+n[2]*(C.V[j+2]-K.V[u+2]),dv=Math.max(0,Math.min(Z.schiebt[1],d*Z.schiebt[0])-v);for(const c of[0,2]){C.V[j+c]+=n[c]*dv*.35;K.V[u+c]-=n[c]*dv*.65;K.V[3*T.oberarmL+c]-=n[c]*dv*.4}}}
 S.druck+=((tief>0?Math.min(14,S.druck+tief*.6):0)-S.druck)*(tief>0?.6:.06);S.tief=tief}
B.zug('schild-tragen',{rang:4,weich:.25,gilt:z=>!!z.KA.schild&&!z.tat,haltung:(z,g)=>({handL:[Z.traegt[0],Z.traegt[1]+(g.handL[1]-4)*.15+Math.max(0,z.KA.schild.w.halb[1]-10)*.55/* über einen hohen Schild muss er noch schauen können */,Math.max(8,Z.traegt[2]-z.KA.schild.druck)],polL:[.8,.55,-.3]})});
// ══════ Schildstoß ══════
const inM=(z,v)=>qd(qk(qa(0,1,0,z.M.blick)),v);
// Dort muss die Hand sein (von der Mitte der Brust aus, Achsen des Mannes), damit die Trefferstelle das Ziel erreicht
function zielHand(z){const t=z.tat,S=z.KA.schild,F=Z.stoss[t.i%Z.stoss.length],q=qm(qa(1,0,0,F.soll[1]),qa(0,0,1,F.soll[2])),o=vonHand(S,stellen(S,F.stelle)[F.stelle==='flaeche'?4:0],q),p=add(inM(z,sub(add(z.KA.ziel(t.ziel),t.daneben),lies.bezug(z.M.K,T.brust))),[0,0,Z.durch]);return sub(p,o)}
B.schlagart('shieldBash',{wie:'koerper',trifft:{teil:'unterarmL',ort:HAND,waffe:'scutum',stelle:'buckel'}/* Waffe und Stelle setzt beginnt nach dem Schild, den er trägt */,abstand:28,ausfall:14,ziele:{kopf:1,hals:.6,brust:2},kann:KA=>!!KA.schild&&KA.M.leben.puste<.95,bahn:Z.stoss.map(s=>({name:s.name,hit:Z.hit,dauer:Z.dauer})),
 beginnt:(KA,t)=>{const S=KA.schild,F=Z.stoss[t.i%Z.stoss.length],s=SW.WAFFEN[S.def].st[F.stelle],L=stellen(S,F.stelle),q=qa(1,0,0,F.soll[1]),weit=vonHand(S,L[F.stelle==='flaeche'?4:0],q)[2];t.stelle=F.stelle;t.abstand=Z.hand+weit*.85;
  t.zst={i:T.unterarmL,ort:HAND,waffe:S.def,stelle:F.stelle,radius:F.radius,masse:s.schlag[0],hoechst:s.schlag[1],nach:s.nach||0,ab:1.1,stoss:.35,von:.5,bis:130,punkte:KA=>KA.schild?L.map(o=>punkt(KA,o)):[]}}});
B.zug('schild-stoss',{rang:19,weich:.08,gilt:z=>z.schlag&&z.schlag.art==='shieldBash'&&z.KA.schild?z.tat.nr:false,haltung:z=>{const t=z.tat,ms=t.ms,F=Z.stoss[t.i%Z.stoss.length];if(t.traf&&t.sitzt==null){/* er sitzt: Die Hand bleibt, wo sie ist, statt durch den anderen hindurchzugehen */t.sitzt=ms;t.halt=inM(z,sub(hand(z.M.K),lies.bezug(z.M.K,T.brust)))}
 const la=sanft(ms/Z.laden),vo=sanft((ms-Z.laden)/(t.hit-Z.laden)),zu=sanft((ms-(t.sitzt!=null?t.sitzt+30:t.hit+90))/220),p=(1-zu)*vo;if(t.sitzt==null)t.vorn=zielHand(z);
 const h=mix(mix(Z.traegt,Z.laedt,la),t.sitzt!=null?t.halt:t.vorn,vo);z.KA.schild.soll=F.soll.map(v=>v*sanft(ms/(t.hit*.8))*(1-zu));
 const dr=z.KA.schild.druck;h[2]=Math.max(7,h[2]-dr);return{tief:2+3*la*(1-zu),huefte:[0,-2*la+6*p],becken:[.14*la*(1-zu)-.34*p,.04+.05*p,0],brust:[.3*la*(1-zu)-.72*p,.04+.16*p,0],kopf:[-.4*la*(1-zu)+.98*p,-.12*p,0],handL:mix(h,[Z.traegt[0],Z.traegt[1],Math.max(8,Z.traegt[2]-dr)],zu),polL:[.8,.5,-.3]}}});
// ══════ Sand ══════
const gesicht=K=>lies.punkt(K,T.kopf,[0,-1,7]);
B.schlagart('sand',{wie:'koerper',trifft:{teil:'unterarm',ort:HAND,waffe:'faust',stelle:'faust',radius:-99/* Die Hand selbst trifft nie, das tun die Körner */},abstand:Z.sand.abstand,ausfall:0,ziele:{kopf:1},bahn:[{name:'Sandwurf',hit:Z.sand.hit,dauer:Z.sand.dauer}],
 kann:(KA,s)=>!(s===1&&(KA.schild||KA.klinge.griff&&KA.klinge.griff.haende===2&&KA.M.K.waffe.greift))&&!(KA.M.zeit<KA.sandAb)&&KA.M.leben.puste<Z.sand.puste&&KA.weite()<Z.sand.abstand+16,beginnt:KA=>{KA.sandAb=KA.M.zeit+Z.sand.pause}});
B.zug('sandwurf',{rang:19,weich:.1,gilt:z=>z.schlag&&z.schlag.art==='sand'?z.tat.nr:false,haltung:(z,g)=>{const t=z.tat,s=t.seite,v=s?1:-1,ab1=sanft(t.ms/Z.sand.greift),auf=sanft((t.ms-Z.sand.greift)/(t.hit-Z.sand.greift)),zu=sanft((t.ms-t.hit-120)/280),n=s?'handL':'handR',b=ab1*(1-auf);
 const h=mix(mix(g[n],[v*9,19,11],ab1),[v*2,-13,24],auf);return{tief:1.5+6.5*b,huefte:[0,-4*b+3*auf*(1-zu)],becken:[0,.05+.2*b,0],brust:[v*(.25*b-.5*auf*(1-zu)),.06+.55*b+.08*auf*(1-zu),0],kopf:[-v*(.2*b-.4*auf*(1-zu)),-.5*b,0],[n]:mix(h,g[n],zu)}}});
function wirf(D,q,melde){const t=q.KA.tat,g=q.KA.gegner,c=g&&g.kampf&&g.kampf.er;t.leer=true;if(!c)return;const w=q.KA.wurf,r=()=>w()+w()+w()-1.5,A=Z.sand,p=hand(q.M.K,t.seite),fehl=zw(A.zielt[0],A.zielt[1],q.KA.u),d0=sub(gesicht(g.K),p),d=d0.map((x,i)=>x+r()*fehl*Math.hypot(...d0)*(i===1?.7:1)),l=Math.hypot(...d),zeit=l/A.tempo,v0=d.map((x,i)=>x/zeit-(i===1?A.fall*zeit/2:0)),st=zw(A.streut[0],A.streut[1],q.KA.u)*A.tempo,KO=[];for(let i=0;i<A.koerner;i++){const f=.85+.3*w();KO.push([p.slice(),v0.map(x=>x*f+r()*st)])}
 (D.sand||(D.sand=[])).push({von:q,auf:c,KO,seit:0,drin:0});melde({was:'sandwurf',wer:q.nr,auf:c.nr,p,koerner:KO.map(([a,b])=>[a.slice(),b.slice()])})}
function fliegt(S,melde){S.seit+=DT;const c=S.auf,K=c.M.K,k=lies.ort(K,T.kopf),qi=qk(lies.q(K,T.kopf));S.KO=S.KO.filter(o=>{const[p,v]=o,n=add(p,v,DT);v[1]+=Z.sand.fall*DT;if(faengt(c.KA,p,n))return false;/* Kopf als Kugel: Nur was von vorn auf Augenhöhe ankommt, blendet */const e=sub(n,p),x=cl(dot(sub(k,p),e)/(dot(e,e)||1),0,1),b=add(p,e,x),l=qd(qi,sub(b,k));if(Math.hypot(...l)<7.5){if(l[2]>2.5&&Math.abs(l[1]+1)<5.5)S.drin++;return false}o[0]=n;return n[1]<0});
 if(!S.fertig&&S.drin>=zw(Z.sand.braucht[0],Z.sand.braucht[1],c.KA.u)&&c.KA.lebt()){S.fertig=true;const s=zw(Z.blind[0],Z.blind[1],S.von.KA.u),A=c.KA;A.blind=Math.max(A.blind||0,s);A.wischt=Math.max(A.wischt||0,Math.min(Z.wischt,s));A.benommen=Math.max(A.benommen,A.wischt);/* Wie im Spiel: Schlag und Deckung sind dahin */if(A.tat&&(A.tat.art==='block'||A.tat.art==='schlag'&&A.tat.ms<A.tat.hit))A.tat=null;melde({was:'geblendet',wer:S.von.nr,auf:c.nr,p:gesicht(K),sekunden:s})}
 return S.KO.length>0&&S.seit<1}
B.zug('sand-wischen',{rang:12,weich:.12,gilt:z=>z.KA.wischt>0&&!z.tat?'wischt':false,haltung:(z,g)=>{const K=z.M.K,w=Math.sin(z.seit*17),o={kopf:[.12*w,-.38,0],brust:[g.brust[0],g.brust[1]+.12,g.brust[2]]};if(z.KA.schild)o.handL=[4,-9,14];else o.handL=add(inM(z,sub(lies.punkt(K,T.kopf,[1.6,-1,9]),lies.bezug(K,T.brust))),[1.6*w,0,0]);return o}});
// ══════ In jedem Bild ══════ gerufen am Ende von D.schritt
(B.jeSchritt||(B.jeSchritt=[])).push((D,melde)=>{for(const q of D.leute){const A=q.KA,t=A.tat;if(A.schild){if(q.I.ab.some(x=>x==='lh'||x==='lfa'||x==='lua'))ab(q);else{lageSchritt(q);schiebt(q)}}
  if(t&&t.schlag==='sand'&&!t.leer&&t.ms>=t.hit+Z.sand.los)wirf(D,q,melde);
  if(A.blind>0){if(t&&t.art==='schlag'&&!t.trueb){t.trueb=true;t.daneben=t.daneben.map(v=>v*Z.daneben)}A.blind-=DT;A.wischt=Math.max(0,(A.wischt||0)-DT)}}
 if(D.sand&&D.sand.length)D.sand=D.sand.filter(S=>fliegt(S,melde))});
// Für das Bild (P.schild der 3D-Figur): Achsen des Schilds in der Welt
const bild=KA=>KA.schild?{R:P.Rq(KA.schild.Q)}:undefined;
const API={Z,an,ab,punkt,stellen,faengt,zielHand,bild};B.schild=API;if(node)module.exports=API;
})(typeof self!=='undefined'?self:globalThis);
