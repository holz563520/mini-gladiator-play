// WAS DIE DATEI TUT: KF02 (KOPF3D_FAHRPLAN.md): verfolgt bei EINEM ausgewählten Mann den Blick vom Ziel bis zum Bildpunkt und sagt, an welcher Stelle er verloren geht. Nur Diagnose: Sie liest mit und ändert nichts, der Kampf bleibt bitgleich (tests/kopf3d-blick.cjs).
// Lädt erst, wenn jemand sie einschaltet (kampf3d-feld.html?blick=<nr>, Knopf „Blick“ in den Referenzkämpfen, tools/kopf3d-blick.cjs). Aus = keine Datei, kein Haken, keine Aufzeichnung.
// const B=KD4BLICK(S.leute) in schlacht.js · B.waehle(nr | null) · B.lies(q,f) nach jedem Schritt → reine Zahlen im Feld L.blick:
//   stufen  [Name, Winkel g, Neigung n (Grad, Welt, 0 = zum Betrachter, + = seine Linke / nach unten), daneben (Grad bis zum Kopf des Gegners)] in der Reihenfolge, in der gerechnet wird:
//           koerperSoll (FU.blick) → koerper (M.blick) → haltung (P3.kopf in kampf.js) → bewegung (angemeldete Bewegung, KE.waehle) → treffer (nachgeben.js) → hals (Grenze in muskeln.js, FU.plan) → kopf (wirklich erreicht, physik.js)
//   auge    {soll, wunsch, muster, will: woher das Augenziel kommt, lid, sichtbar}. soll = Muster, das zum Gegner zeigte, gemessen an der erreichten Kopfhaltung
//   miene   {leben: aus mieneVon, bild: nach zeigt() in schlacht.js, grund}  · verloren {an, grad, warum} · ueber = letzte Stufe, die den Kopf um mehr als 2 Grad verstellt hat
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,P=node?require('./physik.js'):W.KD3PHYSIK,KE=node?require('./bewegung/kern.js'):W.KD_BEWEGUNG,{lies,qd,qk,qm,qa,T,ein}=P,GR=180/Math.PI;
// Grenzen der Anzeige, keine Werte des Kampfs. auge = so weit neben dem Kopf können die Augen noch hinzeigen (Vorschlag, KF05 legt es fest). x, oben, unten = Schwellen aus leben.js (blick im BILD). weg = ab dieser Kopfdrehung zur Kamera ist kein Auge mehr zu sehen (ausgemessen: tools/kopf3d-blick.cjs augen)
const GRENZE={auge:30,x:.13,unten:.13,oben:-.17,ueber:2,weg:128,seit:6};
const AUGEN=new Set(['focused','angry','shout','fear','tired']);// Mienen mit offenen Augen (aussehen.js, miene())
const zuWinkel=v=>[Math.atan2(v[0],v[2])*GR,Math.atan2(v[1],Math.hypot(v[0],v[2]))*GR],dreh3=h=>qm(qm(qa(0,1,0,h[0]),qa(1,0,0,-h[1])),qa(0,0,1,h[2]))/* wie gier, neig, kipp in kampf.js */,rund=x=>Math.round(x*10)/10;
const zwischen=(a,b)=>Math.acos(Math.max(-1,Math.min(1,(a[0]*b[0]+a[1]*b[1]+a[2]*b[2])/(Math.hypot(...a)*Math.hypot(...b)||1))))*GR;
const NAME={koerperSoll:'Der Körper soll woandershin',koerper:'Der Körper dreht nach',haltung:'Grundhaltung (kampf.js)',bewegung:'Bewegung',treffer:'Treffer gibt nach',hals:'Halsgrenze',kopf:'Physik',augen:'Augen',lid:'Lid zu',miene:'Miene ohne Augen',kamera:'Gesicht abgewandt'};
function Spur(leute){let nr=null,an=null,X={};
 // Mithören: KE.waehle und N.haltung werden nur für diesen einen Mann eingepackt, solange die Diagnose läuft. Abgeschrieben wird vor dem Aufruf, zurück geht genau dasselbe Ergebnis
 const kopie=R=>({becken:R.becken.slice(),brust:R.brust.slice(),kopf:R.kopf.slice()});let altW=null,altN=null;
 const aus=()=>{if(!an)return;KE.waehle=altW;an.KA.fu.nach.haltung=altN;an=null;X={}},
 ein1=q=>{aus();an=q;altW=KE.waehle;altN=q.KA.fu.nach.haltung;KE.waehle=function(KA,z,grund,...r){if(KA!==q.KA)return altW.call(this,KA,z,grund,...r);const g=kopie(grund),R=altW.call(this,KA,z,grund,...r);X={g,b:kopie(R),blick:q.M.blick,zug:KA.zug?KA.zug.id:''};return R};
  q.KA.fu.nach.haltung=function(R,...r){const o=altN.call(this,R,...r);if(X.g)X.t=kopie(o);return o}};
 return{waehle(n){nr=n;if(n==null||an&&an.nr!==n)aus()},get nr(){return nr},
  lies(q,f){if(an!==q){ein1(q);/* ab dem nächsten Schritt ist der Weg vollständig */}const M=q.M,KA=q.KA,K=M.K,FU=KA.fu,I=q.I,L=M.leben,x=X;X={};
   const h=lies.bezug(K,T.kopf),g=KA.gegner,wen=g?[...leute.values()].find(r=>r.M===g):null,zi=g?lies.bezug(g.K,T.kopf):null,dir=zi&&[zi[0]-h[0],zi[1]-h[1],zi[2]-h[2]],St=[];
   const stufe=(n,v)=>{const[a,b]=zuWinkel(v);St.push([n,rund(a),rund(b),dir?rund(zwischen(v,dir)):null])},flach=w=>{/* der Körper steht aufrecht: Höhe zählt für ihn nicht */const v=[Math.sin(w),dir?dir[1]/(Math.hypot(dir[0],dir[2])||1):0,Math.cos(w)];return v};
   const plan=!!x.g&&M.modus==='steht'&&FU.da&&!!FU.plan,ganz=R=>qd(qm(qa(0,1,0,x.blick),qm(qm(dreh3(R.becken),dreh3(R.brust)),dreh3(R.kopf))),[0,0,1]);
   if(plan){stufe('koerperSoll',flach(FU.blick));stufe('koerper',flach(M.blick));stufe('haltung',ganz(x.g));stufe('bewegung',ganz(x.b));stufe('treffer',ganz(x.t||x.b));stufe('hals',qd(FU.plan.qh,[0,0,1]))}const imRest=!!FU.rest;
   const Q=lies.q(K,T.kopf),vK=qd(Q,[0,0,1]);stufe('kopf',vK);
   // Augen: was sie müssten, gemessen am wirklichen Kopf, und was sie zeigen
   const au=L&&L.auge||[0,0],zl=L&&L.ziel||[0,0],muster=(a,b)=>[a>GRENZE.x?1:a<-GRENZE.x?-1:0,b>GRENZE.unten?1:b<GRENZE.oben?-1:0],lo=dir&&qd(qk(Q),dir),rest=lo&&zuWinkel(lo),soll=rest&&muster(rest[0]/GR,rest[1]/GR),zeigt=f.L.leben.blick,lid=f.L.leben.lid,mi=f.L.miene,da=AUGEN.has(mi);
   const will=!L||I.tot||M.ohne?'':L.z.schau?'Vorgabe schau':L.sieht?'Gegner':L.ding&&/^(umsehen|wunde|wischen)$/.test(L.ding.n)?L.ding.n:'Zufall';
   // Kamera: 30 Grad von oben, wie form.js
   const kam=Math.atan2(vK[0],vK[2]*Math.cos(Math.PI/6)-vK[1]*Math.sin(Math.PI/6))*GR,gesicht=Math.abs(kam)<=GRENZE.weg,daneben=St.at(-1)[3];
   // Wer hat den Kopf zuletzt verstellt, und wo ging am meisten verloren?
   let ueber='',ab=null;for(let i=3;i<St.length;i++)if(Math.hypot(ein((St[i][1]-St[i-1][1])/GR)*GR*Math.cos(St[i][2]/GR),St[i][2]-St[i-1][2])>GRENZE.ueber)ueber=St[i][0];
   const wach=!I.tot&&!M.ohne;let v=null;if(!wach)v={an:'',warum:I.tot?'tot':'bewusstlos'};else if(!dir)v={an:'',warum:'kein Gegner'};
   else if(daneben>GRENZE.auge){if(plan){let m=-1;St.forEach((s,i)=>{const d=s[3]-(i?St[i-1][3]:0);if(d>m){m=d;ab=s}});v={an:ab[0],grad:rund(m),warum:(ab[0]==='hals'&&imRest?'Übergang aus Sturz oder Stoß':NAME[ab[0]])+(ab[0]==='bewegung'?' '+(x.zug||'Übergang zur Wache'):'')}}else v={an:'kopf',grad:daneben,warum:M.modus==='steht'?'Stand ohne Kampfplan':'Körper am Boden oder im Fall ('+M.modus+')'}}
   else if(!gesicht)v={an:'kamera',grad:0,warum:NAME.kamera};else if(!da)v={an:'miene',grad:0,warum:NAME.miene+' ('+mi+')'};else if(lid===2)v={an:'lid',grad:0,warum:NAME.lid};
   else if(soll[0]!==zeigt[0]||soll[1]!==zeigt[1])v=will==='Gegner'?{an:'augen',grad:rund(Math.max(...[0,1].map(c=>soll[c]===zeigt[c]?0:Math.abs(rest[c]-zeigt[c]*15)))),warum:'Augen ziehen nach'}:{an:'augen',grad:rund(zwischen([Math.sin(zl[0]),Math.tan(zl[1]),Math.cos(zl[0])],[Math.sin(rest[0]/GR),Math.tan(rest[1]/GR),Math.cos(rest[0]/GR)])),warum:NAME.augen+' folgen: '+(will||'nichts')};
   const t=KA.tat,qu=FU.da?FU.v[0]*Math.cos(M.blick)-FU.v[1]*Math.sin(M.blick):0,vo=FU.da?FU.v[0]*Math.sin(M.blick)+FU.v[1]*Math.cos(M.blick):0;
   const vA=z=>qd(Q,qd(qm(qa(0,1,0,z[0]*.35),qa(1,0,0,z[1]*.3)),[0,0,1])).map(a=>Math.round(a*1e3)/1e3),vor=f.L.leben.blickVor;
   return{nr:q.nr,takt:M.nr,modus:M.modus,wen:wen?wen.nr:null,woher:KA.blickZu!=null?'eigene Richtung (blickZu)':KA.geht&&KA.geht.blick!=null?'Befehl':g?'Gegner':'bleibt',tut:t?t.art+(t.wie?' '+t.wie:t.weg?' '+t.weg:''):Math.abs(qu)>GRENZE.seit&&Math.abs(qu)>Math.abs(vo)?'Seitwärtsschritt':Math.abs(vo)>GRENZE.seit?'Schritt':'steht',quer:rund(qu),zug:x.zug||'',plan,
    ziel:dir&&zuWinkel(dir).map(rund),stufen:St,ueber,auge:{soll,wunsch:will==='Gegner'&&rest?rest.map(rund):[rund(zl[0]*GR),rund(zl[1]*GR)],rest:rest&&rest.map(rund),muster:zeigt.slice(),will,lid,sichtbar:gesicht&&da&&lid<2,kamera:rund(kam)},
    miene:{leben:f.miene0,bild:mi,grund:mi===f.miene0?'mieneVon':KA.benommen>.2&&mi==='pain'?'zeigt: benommen':'zeigt: Schlag'},verloren:v,
    /* für die Linien im Bild */ort:h.map(rund),zielOrt:zi&&zi.map(rund),vK:vK.map(a=>Math.round(a*1e3)/1e3),vA:vA(zeigt),/* KF04: dasselbe für die Augen von vorher */...(vor&&{vor:{muster:vor.slice(),vA:vA(vor),verloren:v&&v.an!=='augen'?v:soll&&(soll[0]!==vor[0]||soll[1]!==vor[1])?{an:'augen',warum:'Augen folgen dem Zufall'}:null}})}}}}
Spur.GRENZE=GRENZE;Spur.NAME=NAME;W.KD4BLICK=Spur;if(node)module.exports=Spur;
})(typeof self!=='undefined'?self:globalThis);
