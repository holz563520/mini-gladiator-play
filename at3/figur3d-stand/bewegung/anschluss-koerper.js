// WAS DIE DATEI TUT: BF2-3b (BEWEGUNG3D_FAHRPLAN.md): Anschluss für Schläge mit dem Körper: Faust links und rechts ('faust-links', 'faust-rechts'), Tritt ('tritt'), Kopfstoß ('kopfstoss'). Nur grob, damit jede Schlagart trifft und richtig rechnet. Die schönen Bewegungen bauen BF22 bis BF25.
// Auslösen: KA.greife('tritt',{ziel:'bauch',seite}) (seite 0 rechts, 1 links). Trefferstelle ist Faust, Sohle oder Stirn, gerechnet wird mit faust, fuss und stirn aus schaden-werte.js.
//
// SO BENUTZT IHR DAS (BF22 bis BF25): Schöne Bewegung in der eigenen Datei als B.zug mit Rang 20 bis 25 und gilt:z=>z.schlag&&z.schlag.art==='tritt'?z.tat.nr:false. Die Zeiten stehen in z.schlag.ms und z.schlag.hit. Das Zielen hier läuft weiter:
//   Faust   Die Hand fährt gerade ins Ziel, aus eurer Haltung kommt der Körper. Wer eigene Handwege will (Haken), meldet eine eigene Schlagart an und lässt fuehrt weg
//   Tritt   Der Fuß läuft von selbst: anziehen, stoßen, zurück, abstellen. Eigener Weg: KD_KOERPER.fuss({…}) mit anderen Zahlen in einer eigenen Schlagart
//   Stirn   Der Rumpf neigt und dreht sich kurz vor dem Treffer so, dass die Stirn ankommt, höchstens um die Zahlen in stirn({…})
// ⭐ WARUM DIE LINKE FAUST DANEBENGING (KA.faust, KD4e1): Der Rumpf blieb bis kurz vor dem Treffer rund 60 Grad nach links weggedreht. Der Arm musste 70 Grad quer vor den Leib, blieb an der Brust hängen, rutschte ab und schwang unten außen herum. Darum gilt für jede Faust: wenig aufdrehen (rund 15 Grad), und die Schulter ist vorn, BEVOR der Arm sich streckt.
(function(W){'use strict';const node=typeof module==='object'&&module.exports,B=node?require('./kern.js'):W.KD_BEWEGUNG,P=node?require('../physik.js'):W.KD3PHYSIK;W.KD_BEWEGUNG=B;
const{T,G,lies,qa,qm,qs,qd,qk,cl}=P,sanft=x=>{x=cl(x,0,1);return x*x*(3-2*x)},zw=(a,b,u)=>a+(b-a)*u,misch=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
// Gespiegelte Haltung: aus der rechten Seite wird die linke
const dreh3=v=>[-v[0],v[1],-v[2]],spiegel=K=>K.map(([ms,h])=>{const o={...h};for(const k of['becken','brust','kopf'])if(h[k])o[k]=dreh3(h[k]);if(h.huefte)o.huefte=[-h.huefte[0],h.huefte[1]];return[ms,o]});
// Das Ziel, wie er es sieht: Bis zur Hälfte des Ausholens folgt er frei, danach lenkt er kaum noch nach, wer dann ausweicht, ist weg
const ziel=z=>{const t=z.tat,KA=z.KA,j=KA.ziel(t.ziel),W=KA.werte.zielt;if(!t.zp||t.ms<t.hit*W.fest)t.zp=j;else t.zp=t.zp.map((c,i)=>c+cl(j[i]-c,-W.lenkt*z.dt,W.lenkt*z.dt));return t.zp.map((c,i)=>c+t.daneben[i])};
// Das Schwert steht im Weg, wenn er mit dem Körper kommt: Er nimmt es zur Seite, Spitze nach oben außen
const SEITE=[-15,3,4],HOCH=qm(qa(0,0,1,-.55),qm(qa(1,0,0,Math.PI/2+1.35),qa(0,1,0,Math.PI/2)));
const beiseite=(z,h)=>{if(!z.M.K.waffe.greift)return;const t=z.tat,u=sanft(t.ms/(t.hit*.5))*(1-sanft((t.ms-t.hit-120)/260));h.handR=misch(h.handR,SEITE,u);h.klinge=qs(h.klinge,HOCH,u)};
// hoeher: Im Strecken sackt der Arm ab, so viele Punkte höher zielt er (gemessen: ohne das lief die linke Faust 6 Punkte unter dem Kopf durch)
const faust=(o={})=>z=>{const t=z.tat;if(!t.hoeher){t.hoeher=1;t.daneben=[t.daneben[0],t.daneben[1]-(o.hoeher??3),t.daneben[2]]}return h=>{beiseite(z,h);/* pol: dorthin zeigt der Ellbogen, solange er schlägt */if(o.pol){const u=sanft(t.ms/(t.hit*.4))*(1-sanft((t.ms-t.hit-150)/200)),k=t.seite?'polL':'polR';h[k]=misch(h[k],o.pol,u)}}};
// ══════ Fuß ══════ Knöchel in der Welt: anheben und anziehen, gerade ins Ziel, wieder anziehen, abstellen
const fuss=o=>{o={ab:.5/* ab diesem Anteil des Ausholens hebt er den Fuß */,knie:[4.4,-10.2]/* angezogen: so weit vor der Hüfte, so hoch der Knöchel */,stoss:.42/* Anteil der Zeit in der Luft bis zum Zustoßen */,durch:3.8/* so weit hinter die Haut */,hoeher:.6/* so viel höher zielt er */,neig:-1.05/* Zehen nach oben, die Sohle zeigt nach vorn */,zurueck:170,ende:320,kraft:5.5e5,haut:4/* so weit steht die Sohle vor dem Knöchel */,...o};
 return(z,F)=>{const t=z.tat,M=z.M,K=M.K,s=t.seite;t.zielFuss=ziel(z);t.zielFuss[1]-=o.hoeher;if(t.gehoben||t.ms<t.hit*o.ab||t.ms>t.hit*.75||!t.los)return h=>beiseite(z,h);
  const von=M.werk.knoechel(s),g0=M.werk.gier(s),ms0=t.ms;let letzt=null;
  t.gehoben=F.tritt(s,()=>{if(z.KA.tat!==t||M.modus!=='steht'||t.ms>t.hit+o.ende)return null;const v=[Math.sin(M.blick),0,Math.cos(M.blick)],l=[v[2],0,-v[0]],be=F.plan?F.plan.be:lies.bezug(K,T.becken),hu=be.map((c,i)=>c+l[i]*(s?4.9:-4.9)),kn=[hu[0]+v[0]*o.knie[0],o.knie[1],hu[2]+v[2]*o.knie[0]];
   // Sohle ans Ziel: Der Knöchel bleibt um den Fuß davor
   const Z=t.zielFuss,r=[Z[0]-hu[0],Z[1]-hu[1],Z[2]-hu[2]],n=Math.hypot(...r)||1,an=Z.map((c,i)=>c-r[i]/n*(o.haut-o.durch));
   const x=(t.ms-ms0)/(t.hit-ms0),hoch=sanft(x/o.stoss),st=t.ms<t.hit?Math.pow(cl((x-o.stoss*.8)/(1-o.stoss*.8),0,1),1.6):1-sanft((t.ms-t.hit-30)/o.zurueck);
   if(t.traf&&letzt==null)letzt=t.ms;const p=misch(misch(von,kn,hoch),an,letzt!=null?st*(1-sanft((t.ms-letzt)/140)):st),ab=sanft((t.ms-t.hit-o.zurueck)/(o.ende-o.zurueck));p[1]=zw(p[1],-5,ab);
   return{p,dreh:zw(g0,M.blick,hoch),neig:o.neig*Math.max(st,hoch*.35)*(1-ab),hoechst:o.kraft}});return h=>beiseite(z,h)}};
// ══════ Stirn ══════ Der Rumpf bringt die Stirn ins Ziel: Neigung und Drehung aus dem Fehler der wirklichen Stirn
const stirn=o=>{o={neigt:.42,dreht:.3,...o};return z=>{const t=z.tat,M=z.M,K=M.K,Z=ziel(z),p=lies.punkt(K,T.kopf,t.A.trifft.ort),be=lies.bezug(K,T.becken),v=[Math.sin(M.blick),Math.cos(M.blick)],l=[v[1],-v[0]],d=[Z[0]-p[0],Z[1]-p[1],Z[2]-p[2]],arm=Math.max(12,be[1]-p[1]),vor=d[0]*v[0]+d[2]*v[1],quer=d[0]*l[0]+d[2]*l[1];
 return h=>{beiseite(z,h);const e=sanft((t.ms/t.hit-.6)/.4)*(1-sanft((t.ms-t.hit)/200));if(!e||t.traf&&(t.nachStirn=(t.nachStirn||0)+z.dt)>.05)return;h.brust=[h.brust[0],h.brust[1]+cl(vor/arm,-o.neigt,o.neigt)*e,h.brust[2]+cl(quer/arm,-o.dreht,o.dreht)*e];const hoch=cl(-d[1]/arm,-.5,.5)*e;h.tief=cl(h.tief-hoch*8,.5,9)}}};
W.KD_KOERPER={faust,fuss,stirn,spiegel,ziel,beiseite};if(node)module.exports=W.KD_KOERPER;

// ══════ Anmelden ══════
// Faust: Wache, wenig aufdrehen, Schulter vor, Treffer, zurück
const FK=[[0,{becken:[0,.03,0],brust:[0,.06,0],kopf:[0,-.05,0],huefte:[0,0],tief:2.4,gewicht:.5}],[130,{becken:[-.1,.02,0],brust:[-.18,.02,0],kopf:[.24,-.04,0],huefte:[0,-2],tief:3,gewicht:.42}],[250,{becken:[.28,.08,0],brust:[.3,.13,0],kopf:[-.5,-.12,0],huefte:[0,4],tief:3,gewicht:.6}],[340,{becken:[.32,.1,0],brust:[.4,.17,0],kopf:[-.62,-.16,0],huefte:[0,6],tief:3.2,gewicht:.66}],[430,{becken:[.28,.08,0],brust:[.3,.13,0],kopf:[-.5,-.12,0],huefte:[0,4],tief:3,gewicht:.6}],[720,{becken:[0,.03,0],brust:[0,.06,0],kopf:[0,-.05,0],huefte:[0,0],tief:2.4,gewicht:.5}]];
const FAUST={ort:[0,15.5,0],waffe:'faust',stelle:'faust',radius:3,hoechst:9.5,weg:true},FZ={kopf:3,brust:1,bauch:1.4};
B.schlagart('faust-rechts',{wie:'faust',trifft:{...FAUST,teil:'unterarmR'},abstand:29,ausfall:13,ziele:FZ,fuehrt:faust(),bahn:[{name:'Faust rechts',hit:340,dauer:720,K:FK}]});
// Links ist die hintere Hand: Hüfte weiter nach vorn, Ellbogen nach außen statt nach hinten
const FL=[[0,{becken:[0,.03,0],brust:[0,.06,0],kopf:[0,-.05,0],huefte:[0,0],tief:2.4,gewicht:.5}],[130,{becken:[.1,.02,0],brust:[.26,.02,0],kopf:[-.32,-.02,0],huefte:[0,-2],tief:3,gewicht:.42}],[267,{becken:[-.19,.08,0],brust:[-.22,.13,0],kopf:[.37,-.13,0],huefte:[0,6.3],tief:3,gewicht:.6}],[330,{becken:[-.21,.1,0],brust:[-.28,.17,0],kopf:[.44,-.16,0],huefte:[0,9],tief:3.2,gewicht:.66}],[420,{becken:[-.19,.08,0],brust:[-.22,.14,0],kopf:[.37,-.13,0],huefte:[0,6.3],tief:3,gewicht:.6}],[710,{becken:[0,.03,0],brust:[0,.06,0],kopf:[0,-.05,0],huefte:[0,0],tief:2.4,gewicht:.5}]];
B.schlagart('faust-links',{wie:'faust',trifft:{...FAUST,teil:'unterarmL'},abstand:27,ausfall:13,ziele:FZ,fuehrt:faust({hoeher:2.2,pol:[.69,.06,.2]}),bahn:[{name:'Faust links',hit:330,dauer:710,K:FL}]});
const TK=[[0,{becken:[0,.03,0],brust:[0,.06,0],kopf:[0,-.05,0],huefte:[0,0],tief:2.4,gewicht:.5}],[330,{becken:[0,.03,0],brust:[0,.1,0],kopf:[0,-.05,0],huefte:[0,0],tief:3.6,gewicht:.5}],[530,{becken:[0,-.1,0],brust:[0,-.06,0],kopf:[0,.06,0],huefte:[0,.6],tief:2.4,gewicht:.5}],[660,{becken:[0,-.16,0],brust:[0,-.1,0],kopf:[0,.13,0],huefte:[0,1.6],tief:1.6,gewicht:.5}],[860,{becken:[0,-.05,0],brust:[0,0,0],kopf:[0,.05,0],huefte:[0,1],tief:2.4,gewicht:.5}],[1120,{becken:[0,.03,0],brust:[0,.06,0],kopf:[0,-.05,0],huefte:[0,0],tief:2.4,gewicht:.5}]];
B.schlagart('tritt',{wie:'koerper',trifft:{teil:'fuss',ort:[0,3,3],waffe:'fuss',stelle:'sohle',radius:3.5,weg:true,hoechst:8,von:.6,bis:90},abstand:(k,s)=>s?31:35,ausfall:6,ziele:{bauch:3,bein:1,brust:.6},fuehrt:fuss({}),bahn:[{name:'Tritt',hit:660,dauer:1120,K:TK}]});
const SK=[[0,{becken:[0,.03,0],brust:[0,.06,0],kopf:[0,-.05,0],huefte:[0,0],tief:2.4,gewicht:.5}],[300,{becken:[0,-.04,0],brust:[0,-.15,0],kopf:[0,-.12,0],huefte:[0,-3],tief:3.2,gewicht:.4}],[600,{becken:[0,.08,0],brust:[0,.25,0],kopf:[0,.07,0],huefte:[0,7.3],tief:2.2,gewicht:.68}],[700,{becken:[0,.06,0],brust:[0,.17,0],kopf:[0,.04,0],huefte:[0,5],tief:2.4,gewicht:.6}],[1020,{becken:[0,.03,0],brust:[0,.06,0],kopf:[0,-.05,0],huefte:[0,0],tief:2.4,gewicht:.5}]];
B.schlagart('kopfstoss',{wie:'koerper',trifft:{teil:'kopf',ort:[0,-3.5,7],waffe:'stirn',stelle:'stirn',radius:3,weg:true,hoechst:7,ab:1.6},abstand:21,ausfall:12,ziele:{kopf:1},fuehrt:stirn({}),bahn:[{name:'Kopfstoß',hit:600,dauer:1020,K:SK}]});
})(typeof self!=='undefined'?self:globalThis);
