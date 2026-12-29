// WAS DIE DATEI TUT: BF8d (BEWEGUNG3D_FAHRPLAN.md): Kurve laufen mit dem Gladius, weit und eng, nach links und rechts, auch als Slalom. Erst schaut der Kopf dorthin, wohin er will, dann lehnt er sich hinein, die Füße setzen außen neben dem Leib auf und der äußere drückt ihn herum. Enge Kurven läuft er langsamer. Vorlage: dist/at3/kampflauf/richtung.js (Kurvenlage, RN8). Vorabfassung vor BF4.
// Der Lauf selbst (Beine, Arme, Klinge, Federn) kommt aus laufen/bf8b.js, hier steht nur, was die Kurve dazugibt. Füße und Flugphase führt der Kern (F.rennt, BF2-13).
// Aufruf: KA.kurve={ziel:[x,z], radius? Punkte (Vorgabe SCHRAUBEN.radius, 42 = ein Meter), tempo? Punkte je Sekunde}, null = auslaufen. Er läuft im Bogen, bis er auf das Ziel zuläuft, dann geradeaus weiter. Von selbst passiert nichts, im normalen Kampf ruft das niemand (das macht erst BF8). Solange KA.kurve gilt, setzt diese Datei KA.laufe selbst.
// Vorzeichen: w und lage sind positiv in der Linkskurve.
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,B=node?require('../kern.js'):W.KD_BEWEGUNG,P=node?require('../../physik.js'):W.KD3PHYSIK,{cl,ein,RAD}=P;W.KD_BEWEGUNG=B;if(node)require('./bf8b.js');
// ══════ SCHRAUBEN ══════ Dreier gelten für [Stufe 1, Stufe 5, Stufe 10], dazwischen wird gemischt. Winkel im Bogenmaß, Maße in Figurenpunkten. Alles Vorschläge
const SCHRAUBEN={
 tempo:107,                  // wie im Lauf geradeaus (BF8b, gleich schnell wie in 2D)
 radius:85,                  // so eng läuft er, wenn der Aufruf nichts sagt
 haelt:[.24,.28,.32],       // so viel Seitenkraft traut er sich zu (Anteil der Schwere): daraus folgt, wie langsam er in engen Kurven wird
 langsamst:52,               // darunter bremst er nie
 bremst:[110,130,150],       // so schnell wird er langsamer (Punkte je s²)
 beschleunigt:[60,75,95],    // … und danach wieder schneller
 lenkt:3.6,                  // so stark lenkt er auf das Ziel zu (je s)
 lenktWeich:[.1,.115,.134],           // Sekunden: so weich setzt die Drehung ein und aus (zweimal hintereinander, darum kommt sie nach dem Kopf)
 schwere:415,                // Punkte je s², für die Schräglage
 lehnt:[1,1.3,1.4],          // Schräglage gegen die, die die Physik verlangt. Über 1, weil der Körper nur gut die Hälfte davon wirklich annimmt. Der Tölpel lehnt sich zu wenig hinein
 lehntHoechst:.5,            // weiter lehnt er sich nie
 imBecken:[.191,.157,.527],                // so viel der Schräglage sitzt im Becken, der Rest in der Brust
 kurz:[.165,.17,.24],            // in der Kurve macht er kürzere, schnellere Schritte: Anteil weniger bei einer Drehung von 2 im Bogenmaß je s
 aussen:[4,4,5.528],                   // so weit setzt der äußere Fuß weiter außen auf (Punkte je Bogenmaß Schräglage)
 innen:[11.223,9,12],                   // … und der innere rückt so weit unter den Leib, zur Kurve hinaus. Ginge der äußere weiter hinaus, verdrehte sich das hintere Bein
 frueher:[.065,.129,.18],                // so viel eher (Anteil eines Doppelschritts) rückt er sie, damit der hintere Fuß nicht mit hinausschwingt
 fussVoran:[.012,.001,.022],              // Sekunden: so weit schaut der Körper der Bahn voraus, damit der Fuß schon vorgedreht aufsetzt und im Stand nicht mitdreht
 tiefer:[0,0,0],                   // schräg steht das Becken tiefer (Punkte je Bogenmaß)
 beine:{rollt:[.564,.303,-.002],breit:[2.228,.904,.75],federt:[.1,.123,.036],steigt:[.036,.042,-.12],vorn:[.01,.042,-.06]}, // so ändert sich der Beinlauf aus BF8b bei rund 14 Grad Schräglage (Namen wie in F.rennt)
 kopfVoran:[.4,.614,.4],      // so viel vom Winkel zum Ziel schaut der Kopf schon hin
 kopfHoechst:[.4,.5,.55],    // weiter dreht er ihn nie
 kopfWeich:.07,              // Sekunden
 kopfGerade:[.85,.525,.666],    // so viel der Schräglage gleicht der Kopf aus: die Augen bleiben waagrecht
 brustVoran:[.18,.239,.306],             // so weit dreht die Brust der Kurve voraus (Anteil des Winkels, um den der Kopf vorausschaut)
 druck:[.028,.023,.023],      // so viel mehr lehnt er sich, während der äußere Fuß drückt
 waffeHebt:[0,8,0],          // so viel höher trägt er die Waffenhand (Punkte je Bogenmaß Schräglage), sonst streift der Unterarm den Schenkel
 eigen:{lage:.1,kopf:.15},    // N13: so verschieden sind Schräglage und Vorausschauen von Mann zu Mann
 weich:.3};                  // Sekunden zum Überblenden am Anfang und Ende
const MITTE=4/9,zw=(a,b,u)=>a+(b-a)*u,st=(L,u)=>Array.isArray(L)?u<MITTE?zw(L[0],L[1],u/MITTE):zw(L[1],L[2],(u-MITTE)/(1-MITTE)):L,P2=Math.PI*2,zieht=(a,b,dt,t)=>a+(b-a)*(1-Math.exp(-dt/t));
const lauf=()=>B.zuege.get('laufen');
// ══════ Lenken ══════ einmal je Bild: Winkel zum Ziel, Drehung, Tempo, Schräglage
function lenke(z){const Z=SCHRAUBEN,{KA,F,u,dt,M}=z,q=KA.kurve;let S=KA.bf8d;if(!S||M.zeit-S.zeit>.05)S=KA.bf8d={zeit:M.zeit,ri:M.blick,w1:0,w:0,lage:0,kopf:0,tempo:q&&q.tempo||Z.tempo,eigenL:1+(z.wurf()*2-1)*Z.eigen.lage,eigenK:1+(z.wurf()*2-1)*Z.eigen.kopf};if(S.zeit===M.zeit&&S.da)return S;S.zeit=M.zeit;S.da=true;const X=M.K.X;
 const lw=st(Z.lenktWeich,u);let soll=0,fehlt=0,voll=q&&q.tempo||Z.tempo,vmax=voll;
 if(q){fehlt=ein(Math.atan2(q.ziel[0]-X[0],q.ziel[1]-X[2])-S.ri);const R=q.radius||Z.radius,eng=Math.max(Z.langsamst,Math.sqrt(st(Z.haelt,u)*Z.schwere*R)),da=cl((Math.abs(fehlt)-.12)/.35,0,1);vmax=zw(voll,Math.min(voll,eng),da);soll=cl((fehlt-S.w*lw*2)*Z.lenkt,-S.tempo/R,S.tempo/R)}
 S.tempo+=cl(vmax-S.tempo,-st(Z.bremst,u)*dt,st(Z.beschleunigt,u)*dt);
 S.w1=zieht(S.w1,soll,dt,lw);S.w=zieht(S.w,S.w1,dt,lw);S.ri=ein(S.ri+S.w*dt);
 S.kopf=zieht(S.kopf,cl(fehlt*st(Z.kopfVoran,u)*S.eigenK,-st(Z.kopfHoechst,u),st(Z.kopfHoechst,u)),dt,Z.kopfWeich);
 S.lage=cl(Math.atan(S.w*(F.renntGerade?S.tempo:0)/Z.schwere)*st(Z.lehnt,u)*S.eigenL,-Z.lehntHoechst,Z.lehntHoechst);S.fehlt=fehlt;return S}
// ══════ Haltung ══════ die des Laufs, dazu die Schräglage
function haltung(z,g){const Z=SCHRAUBEN,{F,u}=z,S=lenke(z),h=lauf().haltung(z,g),r=F.renntGerade,ph=r?r.phase:0;
 /* der äußere Fuß drückt: in der Linkskurve der rechte (phase 0 bis .5) */const d=S.lage/Z.lehntHoechst*st(Z.druck,u)*Math.sin(P2*ph)*Math.sign(S.lage||1),L=S.lage+d,b=L*st(Z.imBecken,u),o=L-b,br=S.kopf*st(Z.brustVoran,u);
 h.becken=[h.becken[0],h.becken[1],h.becken[2]+b];h.brust=[h.brust[0]+br,h.brust[1],h.brust[2]+o];h.kopf=[h.kopf[0]+S.kopf-br,h.kopf[1],h.kopf[2]-L*st(Z.kopfGerade,u)];
 h.handR=[h.handR[0],h.handR[1]-Math.abs(S.lage)*st(Z.waffeHebt,u),h.handR[2]];return h}
function weg(z,F){const Z=SCHRAUBEN,q=z.KA.kurve,S=lenke(z);if(!q){z.KA.laufe=null;return}const X=z.M.K.X,r=F.renntGerade;z.KA.laufe={ziel:[X[0]+Math.sin(S.ri)*500,X[2]+Math.cos(S.ri)*500],tempo:S.tempo,kurve:true};lauf().weg(z,F);
 /* Der Körper folgt der weichen Bahn. Der Kern dreht den Blick selbst zu seiner Laufrichtung, die in der Luft stehen bleibt, höchstens um 30 je s² mal Bild: Sein Zug wird vorher abgezogen, sonst ruckt der Mann bei jedem Abheben und Aufsetzen um ein halbes Grad */
 if(r){const m=30*z.dt;if(S.kern==null)S.kern=z.M.blick;if(!r.fliegt)S.kern=ein(S.kern+cl(ein(S.ri-S.kern),-3.6*z.dt,3.6*z.dt));z.M.blick=ein(S.ri+S.w*st(Z.fussVoran,z.u));F.dreht=ein(S.kern-z.M.blick)>0?-m:m}
 /* Beide Füße rücken nach außen. Der Kern kennt nur den Abstand von der Mitte, gleich für beide: Er schwingt darum im Takt, breiter beim äußeren, schmaler (auch über die Mitte) beim inneren */
 if(F.rennt){const f=1-st(Z.kurz,z.u)*Math.min(1,Math.abs(S.w1)/2);F.rennt.takt*=f;F.rennt.flug*=f;F.rennt.weite*=f;const o=S.lage,c=Math.cos(P2*((r?r.phase:0)+st(Z.frueher,z.u)));F.rennt.breit+=o*c*st(o*c<0?Z.innen:Z.aussen,z.u);F.rennt.tiefer+=Math.abs(S.lage)*st(Z.tiefer,z.u);for(const n in Z.beine)F.rennt[n]+=st(Z.beine[n],z.u)*Math.abs(S.lage)*4}}
const gilt=z=>{const KA=z.KA,L=lauf();if(!L)return false;if(!KA.kurve){if(KA.laufe&&KA.laufe.kurve)KA.laufe=null;if(!KA.bf8d)return false;if(z.M.zeit-KA.bf8d.zeit>.05||!z.F.renntGerade){KA.bf8d=null;return false}}
 else if(!KA.laufe)KA.laufe={ziel:KA.kurve.ziel,kurve:true};if(L.gilt(z))return 1;if(KA.laufe&&KA.laufe.kurve)KA.laufe=null;KA.bf8d=null;return false};
B.zug('kurve',{rang:9.3,weich:SCHRAUBEN.weich,gilt,haltung,weg});
// ══════ Prüfstand ══════ Er läuft sich ungesehen geradeaus ein, dann kommt die Kurve, danach wieder geradeaus. Der Gegner steht weit weg und tut nichts. PLAN: [ab Sekunde, Richtung in Grad gegen den Anfang, positiv = links]
const FALL={kurveWeitL:['Weite Kurve nach links',110,[[.35,120]]],kurveWeitR:['Weite Kurve nach rechts',110,[[.35,-120]]],kurveEngL:['Enge Kurve nach links',55,[[.35,150]]],kurveEngR:['Enge Kurve nach rechts',55,[[.35,-150]]],kurveSlalom:['Slalom',65,[[.2,48],[.85,-48],[1.65,48],[2.45,-48]]]},DAUER=3.2;
const PRUEF={};for(const n in FALL){const[titel,radius,plan]=FALL[n];PRUEF[n]={schritt:'BF8d',titel,art:'geht',dauer:DAUER,
 /* 2D läuft dieselbe Bahn im Maßstab 1,14, die Drehung setzt ebenso weich ein. In der Mitte des Bilds beginnt sie */
 zwei:{bahn:n,fern:1,skript:`(()=>{const EIN=48,R=${radius*1.14},PL=${JSON.stringify(plan)},L=[];let x=-60,y=0,r=0,w1=0,w=0,v=122;for(let i=-EIN;i<${DAUER*60+4};i++){const t=i/60;let z=0;for(const[a,b]of PL)if(t>=a)z=-b*Math.PI/180;const f=z-r,eng=Math.min(122,Math.sqrt(.28*415*1.14*R)),d=Math.max(0,Math.min(1,(Math.abs(f)-.12)/.35)),vm=122+(eng-122)*d;v+=Math.max(-2.5,Math.min(1.4,vm-v));const s=Math.max(-v/R,Math.min(v/R,(f-w*.22)*3.6)),k=1-Math.exp(-1/60/.11);w1+=(s-w1)*k;w+=(w1-w)*k;r+=w/60;x+=Math.cos(r)*v/60;y+=Math.sin(r)*v/60;L.push([x-(-60),y,r])}BF2D.BAHN['${n}']=t=>{const q=L[Math.max(0,Math.min(L.length-1,Math.round(t*60)))];return[q[0]-120,q[1],'move',1,0,'lauf']};let da=0;return(R,A)=>{const o=(R.o.w||0)*Math.PI/180,q=L[Math.max(0,Math.min(L.length-1,Math.round(R.t*60)))];A.a=o+q[2];if(!da){da=1;for(let i=0;i<EIN;i++)R.takt()}}})()`},
 drei:(Q,o)=>{const q=Q.duell(o,{d:900,vor:o.vor??330}),[A,H]=q.leute,w=(o.w||0)*RAD,s0=q.schritt;let i=-40;H.M.K.wand=null;A.M.K.wand=null;A.KA.steh=H.KA.steh=1;return{leute:[A],schritt:()=>{const t=i++/60,b=A.M.K.X;let r=0;for(const[a,g]of plan)if(t>=a)r=g;const c=w-r*RAD;A.KA.kurve={ziel:[b[0]+Math.cos(c)*2000,b[2]+Math.sin(c)*2000],radius:o.radius||radius,tempo:o.tempo};s0()}}}}}
const API={SCHRAUBEN,FALL,pruef:PRUEF};if(node)module.exports=API;else if(W.BFPRUEF)W.BFPRUEF.dazu(PRUEF);
})(typeof self!=='undefined'?self:globalThis);
