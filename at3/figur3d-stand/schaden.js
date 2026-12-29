// WAS DIE DATEI TUT: KD4c2 (KAMPF3D_FAHRPLAN.md): Schadensrechnung: Was macht eine Waffe mit Schild, Rüstung, Haut, Muskel und Knochen? Reine Rechnung ohne Browser, Bild, Uhr und Zufall. Zahlen: schaden-werte.js, Körper: innen.js.
// KD4SCHADEN.treffer(I, ziel, hieb) trifft den Mann mit dem Innenleben I. Danach laufen Blut, Schmerz und Folgen in innen.js weiter.
//   hieb: {waffe, stelle, tempo (m/s), masse (kg, wirksam), nach (Joule Nachdrücken), p, ri, teil | welt:true, quer (Richtung der Schneide), kipp (Grad, Klinge verdreht), schild:{def,q,zustand}, parade:{masse}, mindest (cm, so tief geht ein Pfeil wenigstens, wenn er durch die Rüstung ist)}
//   ziel: {ruestung:{helm:{stoff,q,zustand}, chestplate …, belt}, muskel: 0..100 oder {Körperteil:0..100}, fett}
//   zurück: {weg: Schicht für Schicht mit Energie, wie:'durch'|'abgeglitten'|'aufgehalten'|'stumpf', winkel, stoss (kg·m/s für M.stoss), ab, durchstich, steckt, netz, schildarm, wunden}
// KD4SCHADEN.schwung(waffe, stelle, {kraft, stufe, schnell:0..1}) = Tempo, wirksame Masse, Nachdrücken. Ab KD4d kommt das Tempo aus der Bewegung selbst.
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,P=node?require('./physik.js'):W.KD3PHYSIK,IN=node?require('./innen.js'):W.KD4INNEN,IW=node?require('./innen-werte.js'):W.KD4INNENWERTE,SW=node?require('./schaden-werte.js'):W.KD4SCHADENWERTE,{T,TEIL,qd,qk,cl,lies}=P;
const RAD=Math.PI/180,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},kreuz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// ══════ Schwung ══════
function schwung(waffe,stelle,o={},Q=SW){const w=Q.WAFFEN[waffe],s=w.st[stelle],S=Q.SCHWUNG,z=w.hand-1,kr=S.kraft[0]+S.kraft[1]*(o.kraft??50),st=S.stufe[0]+S.stufe[1]*(o.stufe??5),v=(S.langsam+(1-S.langsam)*(o.schnell??1)),f=Math.sqrt(kr)*st*v;let tempo,masse,nach=0;
 if(s.flug){masse=s.geschoss||w.kilo;tempo=s.geschoss?s.flug*(.9+.1*Math.min(1,kr))*(.75+.25*v)/* Sehne zieht immer gleich, langsam = nicht ganz gespannt */:s.flug*f}
 else if(s.schlag){[masse,tempo]=s.schlag;tempo*=f;nach=(s.nach||0)*kr*v}
 else if(s.nah){masse=S.knauf.masse+w.kilo;tempo=S.knauf.tempo*f*Math.sqrt(2/(1.3+w.kilo))}
 else if(s.art==='stich'){const a=S.stich;masse=a.masse+w.kilo;tempo=Math.sqrt(2*a.arbeit[z]*(s.stoss||1)/masse)*f;nach=a.nach[0]*a.nach[1]*(z+1)*(s.stoss||1)*kr*v}
 else{const R=(S.schulter+s.ab)/100,traeg=w.kilo*((S.schulter+w.sp)/100)**2+w.kilo*(w.laenge/100)**2/14,om=Math.sqrt(2*S.arbeit[z]/(traeg+S.arm[z]))*f;tempo=om*R*Math.sqrt(s.matt||1);masse=(traeg+.12*S.arm[z])/(R*R)}
 return{tempo,masse,nach,joule:.5*masse*tempo*tempo+nach}}
// ══════ Rüstung an dieser Stelle ══════
const luecke=(I,w,R)=>{for(const[q,o,r,name]of R.luecken)for(const v of[1,-1]){const t=T[q]??T[q+(v>0?'L':'R')],p=I.ort(t,w);if(Math.hypot(p[0]-o[0]*v,p[1]-o[1],p[2]-o[2])<r)return name}return null};
function ruestungHier(I,ziel,t,p,w,teil,Q=SW){const R=Q.RUESTUNG,L=[],tr=ziel.ruestung||{},l=luecke(I,w,R),rein=(id,i,dick)=>{const s=R.stoff[i.stoff||'metal'],f=R.guete[cl(i.q??3,0,6)]*(R.zustand[0]+R.zustand[1]*(i.zustand??1))*dick;L.push({id,name:s.name,s,f})};
 if(t===T.becken&&tr.belt&&p[1]>R.guertel.von&&p[1]<R.guertel.bis)rein('belt',tr.belt,R.guertel.dick);
 for(const id in R.teile)if(tr[id]&&R.teile[id].deckt.includes(teil)){if(l)return{L,luecke:l};rein(id,tr[id],R.teile[id].dick)}return{L,luecke:null}}
const gross=teil=>/^(head|neck|chest|belly)$/.test(teil)?teil:/h$/.test(teil)&&!/sh$/.test(teil)?'hand':/^.f$/.test(teil)?'fuss':/^.s$/.test(teil)?'schulter':/ua$|fa$/.test(teil)?'arm':'bein';
// ══════ Treffer ══════
function treffer(I,ziel,h,Q=SW){
 const w=Q.WAFFEN[h.waffe];let s=w.st[h.stelle];const K=I.M.K,KO=Q.KOERPER,WI=Q.WINKEL,weg=[],t0=h.welt?-1:T[h.teil],welt=v=>h.welt?v:qd(lies.q(K,t0),v),ri=norm(welt(h.ri)),von=h.welt?h.p:I.welt(t0,h.p);
 let E=.5*h.masse*h.tempo*h.tempo+(h.nach||0),art=s.art,wie='durch',prall=0,flaeche=s.flaeche||0,tief=s.tief||0;const E0=E,aus={waffe:h.waffe,stelle:h.stelle,joule:E0,weg,ab:null,durchstich:false,steckt:null,netz:!!s.umwickelt,schildarm:0,wunden:[]};
 // Stoß für den Körper: Schwung der Waffe, dazu Nachschieben
 let stoss=h.masse*h.tempo+(h.nach||0)*.35;
 const merk=(schicht,vor,nach,was)=>weg.push({schicht,vor,nach,was});
 if((h.kipp||0)>WI.kipp&&art==='schnitt'){art='stumpf';flaeche=w.st.flach?.flaeche||s.lang*2;s={...s,...(w.st.flach||{}),art};wie='stumpf';merk('Klinge verdreht',E,E,'trifft mit der flachen Seite')}
 if(h.parade){const a=h.masse/(h.masse+h.parade.masse);const v=E;E*=a*a;stoss*=a;merk('Klinge im Weg',v,E,'abgebremst');if(E<4){aus.wie='aufgehalten';aus.stoss=stoss;aus.winkel=0;return aus}}
 // Eine Schicht im Weg. Reicht der Druck, kostet das Eindringen Energie, sonst bleibt nur die Wucht
 const schwelle=(haelt)=>art==='stich'?haelt.stich*Math.pow(s.flaeche/.1,.6):haelt.schnitt*(s.lang/10)/s.schaerfe;
 const alsWucht=(rest)=>{prall=rest;art='stumpf';flaeche=s.art==='stich'?1.5:s.art==='schnitt'?s.lang*.6:flaeche};
 if(art==='stumpf')prall=E*(s.weich||1);
 // 1 Schild
 if(h.schild){const d=Q.SCHILDE[h.schild.def],f=Q.RUESTUNG.guete[h.schild.q??3]/Q.RUESTUNG.guete[3]*(Q.RUESTUNG.zustand[0]+Q.RUESTUNG.zustand[1]*(h.schild.zustand??1)),v=E;let durch=false;if(art!=='stumpf'){const n=schwelle(d)*f;if(E>n){E-=n*WI.dreh+d.dick*2;const L=tief-d.dick-d.abstand;durch=E>2&&L>0;tief=L;if(s.steckt)aus.steckt=s.steckt+' im Schild'}}
  aus.schildarm=Math.max(0,(durch?v-E:v)-d.schluckt*f)*d.arm;stoss*=durch?.5:.8;{const a=Q.SCHILDARM,b=aus.schildarm*Math.pow(KO.knochen.flaeche[0]/a.flaeche,KO.knochen.flaeche[1]);if(b>a.ab){const r=I.treffer({art:'stumpf',teil:h.schild.seite||'unterarmL',p:[0,8,8],ri:[0,0,-1],wucht:b,umkreis:a.umkreis});if(r)aus.wunden=r.wunden}}if(!durch){merk(d.name,v,0,art==='stumpf'?'fängt den Schlag':aus.steckt?'bleibt stecken':'hält auf');aus.wie='aufgehalten';aus.stoss=stoss;aus.winkel=0;return aus}merk(d.name,v,E,'durchstoßen');if(s.steckt)aus.steckt=null}
 // Wo trifft es, und wie schräg?
 const k=I.haut(von,ri);if(!k)return null;const teil=IN.spielTeil(k.t,k.p),f0=q=>Math.min(...I.B.H[k.t].map(x=>IN.haut(q,x))),e=.05,n=norm([0,1,2].map(i=>{const a=k.p.slice(),b=k.p.slice();a[i]+=e;b[i]-=e;return f0(a)-f0(b)})),lr=qd(qk(lies.q(K,k.t)),ri),c=cl(-dot(n,lr),0,1),winkel=Math.acos(c)/RAD;aus.winkel=winkel;aus.teil=teil;
 const schraeg=art==='stumpf'?1-(1-c*c)*WI.stumpf:c*c;{const v=E;E*=schraeg;prall*=schraeg;stoss*=.35+.65*c;if(winkel>15)merk('Auftreffen',v,E,'schräg, '+Math.round(winkel)+' Grad')}
 // 2 Rüstung
 const R=ruestungHier(I,ziel,k.t,k.p,k.welt,teil,Q);aus.luecke=R.luecke;aus.ruestung=R.L.map(q=>q.name);let breit=0;
 /* KD8h1: für das Bild der Spur (ruestung/spuren.js), ändert nichts an der Rechnung: Ort und Richtungen am Teil, die Trefferstelle, je Schicht was das Blech abbekam */aus.ort={t:k.t,p:k.p,ri:lr,kante:h.quer?qd(qk(lies.q(K,k.t)),norm(welt(h.quer))):null};aus.hieb={art:art==='stumpf'?'stumpf':s.art,lang:s.lang,breite:s.breite};aus.blech=[];
 if(R.luecke)merk('Lücke: '+R.luecke,E,E,'keine Rüstung');
 for(const{id,name,s:m,f}of R.L){const nm=id==='belt'?'Gürtel ('+name+')':name,bl={id,stoff:name,joule:art==='stumpf'?prall:E,wie:'wucht',flaeche,delle:m.delle*f};if(s.art==='stich')bl.haelt=m.stich*Math.pow(s.flaeche/.1,.6)*f;/* BF2-14: so viel Joule hält diese Schicht gegen diese Spitze, nur zum Ablesen */aus.blech.push(bl);if(art!=='stumpf'){const v=E,n=schwelle(m)*f;if(winkel>m.gleitet&&E<n*2.2){alsWucht(E*(s.rest??WI.rest[art])*.5);wie='abgeglitten';bl.wie='gleitet';merk(nm,v,prall,'gleitet ab')}else if(E>n){E-=n*WI.dreh;bl.wie='durch';merk(nm,v,E,'durchschlagen');continue}else{alsWucht(E*(s.rest??WI.rest[art]));wie='aufgehalten';bl.wie='haelt';merk(nm,v,prall,'hält auf, nur Wucht bleibt')}}
  const v=prall,dicht=prall/flaeche,beult=m.delle&&dicht>m.delle*f;prall=Math.max(0,prall-m.wucht[0]*f)*(beult?(1+m.wucht[1])/2:m.wucht[1]);breit+=m.breit*(beult?.35:1)*(s.kante??1);merk(nm,v,prall,beult?'verbeult, dämpft weniger':'dämpft')}
 // 3 Haut, Fett, Muskel
 const g=gross(teil),mu=typeof ziel.muskel==='object'?ziel.muskel[teil]??50:ziel.muskel??50,fettCm=(ziel.fett??14)*KO.fett.je*(/chest|belly/.test(g)?1:/head|hand|fuss/.test(g)?0:.33),muCm=KO.muskel.dick[g]*(KO.muskel.waechst[0]+KO.muskel.waechst[1]*mu/100),zaeh=KO.muskel.zaeh[0]+KO.muskel.zaeh[1]*mu/100;let q;
 if(art!=='stumpf'){const v=E,n=schwelle(KO.haut);if(winkel>WI.haut||E<=n){alsWucht(E*WI.rest[art]);if(wie==='durch')wie='abgeglitten';merk('Haut',v,prall,'nur geschürft');if(s.art==='schnitt'||E>1)q={art:'schnitt',tiefe:.3,wucht:0,kante:[0,0,0]}}
  else{E-=n*WI.dreh;merk('Haut',v,E,'durchtrennt');
   // so tief kommt sie: Fett, Muskel, dahinter weiches Gewebe
   const lang=art==='schnitt'?Math.min(s.lang*1.5,{hand:6,fuss:7,arm:9,neck:11,schulter:11,head:12,bein:14}[g]||17):s.breite,je=(art==='schnitt'?KO.muskel.schnitt:KO.muskel.stich)*lang,nu=art==='schnitt'?'schnitt':'stich',E1=E;let cm=0,r=E;for(const[d,kost,nm]of[[fettCm,je*KO.fett[nu],'Fett'],[muCm,je*zaeh,'Muskel'],[1e3,je*KO.innen[nu]/KO.muskel[nu],'']]){const x=Math.min(d,r/kost,tief-cm);cm+=x;r-=x*kost;if(nm==='Muskel')merk('Fett und Muskel',E1,r,r<1?'bleibt darin stecken':'durchdrungen');if(x<d)break;if(r<=0)break}
   if(h.mindest&&R.L.length)cm=Math.max(cm,h.mindest);/* BF2-14: Wer durch die Rüstung ist, steckt nie flacher als einer, der darin hängt */aus.tiefe=cm;
   // Abtrennen: reicht es für Fleisch und Knochen?
   if(art==='schnitt'){const ab=KO.ab,gl=teil==='neck'?'hals':/h$/.test(teil)&&g==='hand'?'hand':g==='fuss'?'fuss':/fa$/.test(teil)?'unterarm':/ua$/.test(teil)?'oberarm':/sh$/.test(teil)?'wade':/t$/.test(teil)?'schenkel':null;if(gl){const kn={hals:'halswirbel',hand:'hand',fuss:'fuss',unterarm:'unterarm',oberarm:'oberarm',wade:'wade',schenkel:'schenkel'}[gl],d=ab[gl],PL=IW.PLAN,fest=(PL.knochen[kn]||PL.knochenS[kn])[4]*(IW.WERTE.bruch.robust[0]+IW.WERTE.bruch.robust[1]*mu)*ab.knochen*IW.WERTE.bruch.spitze/Math.max(.6,s.schaerfe),braucht=Math.PI/4*d*d*KO.muskel.schnitt*zaeh+fest;aus.abBraucht=braucht;if(E1>braucht&&s.lang>d*.8){aus.ab=gl;merk('Knochen',E1,E1-braucht,'abgetrennt')}}}
   const hl=lang/2/KO.punkt,quer=h.quer?norm(welt(h.quer)):norm(kreuz(ri,Math.abs(ri[1])>.8?[1,0,0]:[0,1,0]));q=art==='schnitt'?{art,tiefe:cm/KO.punkt,wucht:E1,kante:quer.map(x=>x*hl)}:{art,tiefe:cm/KO.punkt,breite:s.breite/KO.punkt*1.6,wucht:E1};if(art==='stich'&&s.dreht&&cm>=Q.TOEDLICH.ab)for(const[tn,o,r1,f,name]of Q.TOEDLICH.orte){const p=I.ort(T[tn],k.welt);if(Math.hypot(p[0]-o[0],p[1]-o[1],p[2]-o[2])<r1){q.breite*=f*Math.max(1,2.4/s.breite);aus.gedreht=name;merk(name,r,r,'die Klinge dreht sich in der Wunde')}}aus.fleisch=E1}}
 if(art==='stumpf'&&prall>0){const v=prall,A=flaeche+breit;if(!KO.wucht.nackt.includes(teil))prall*=Math.max(.5,KO.wucht.faengt[0]-KO.wucht.faengt[1]*mu/100-KO.wucht.fett*(ziel.fett??14));merk('Fett und Muskel',v,prall,KO.wucht.nackt.includes(teil)?'kaum etwas über dem Knochen':'federn ab');
  const b=prall*Math.pow(KO.knochen.flaeche[0]/A,KO.knochen.flaeche[1]);aus.wucht=b;aus.flaeche=A;if(!q||b>12)q={art:'stumpf',wucht:b,umkreis:KO.knochen.umkreis[0]+KO.knochen.umkreis[1]*Math.sqrt(Math.min(A,60)),gelenk:KO.gelenk};if(b<3&&q.art==='stumpf')q=null}
 // 4 Knochen, Organe, Adern: innen.js
 aus.wie=s.art==='stumpf'?'stumpf':wie;aus.stoss=stoss;
 if(q){const r=I.treffer({...q,welt:true,p:von,ri});if(r){aus.wunden=aus.wunden.concat(r.wunden);aus.spur=r.spur;aus.durchstich=!!r.spur.durch;if(s.steckt&&aus.wie==='durch'&&!aus.durchstich)aus.steckt=s.steckt}if(aus.ab){aus.wunden=aus.wunden.concat(I.trenne(aus.ab,k.t,k.p))}}
 return aus}
// Eine Zahl zum Vergleichen (0 nichts, 100 tot), nur für Prüftafeln und Tests
function wirkung(I,aus,Q=SW){if(I.tot)return 100;const G=Q.WIRKUNG;let blut=0,frei=1,organ=0;for(const w of I.wunden){blut+=w.rate;frei*=1-Math.min(.9,w.schmerz);if(['lung','heart','liver','spleen','kidney','gut','larynx'].includes(w.kind))organ=Math.max(organ,w.x)}
 const x=[1-Math.exp(-blut*G.blut*2.2),(1-frei)*G.schmerz,organ*G.organ,Math.max(I.lahm[0],I.lahm[1])*G.bein,(1-Math.min(I.arm[0],I.arm[1]))*G.arm,cl(I.ko/G.ko[0],0,1)*G.ko[1],aus?.ab?G.ab:0,cl(((aus?.stoss||0)-G.stoss[0])/G.stoss[1],0,1)*G.stoss[2]];return 100*(1-x.reduce((a,v)=>a*(1-cl(v,0,.98)),1))}
const A={treffer,schwung,wirkung,ruestungHier,WERTE:SW};W.KD4SCHADEN=A;if(node)module.exports=A;
})(typeof self!=='undefined'?self:globalThis);
