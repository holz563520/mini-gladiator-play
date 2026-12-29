// WAS DIE DATEI TUT: KD6j (KAMPF3D_FAHRPLAN.md): die eine Pfeilrechnung für 3D und (ab KQ1a) das Spiel. Zuggewicht, Pfeilgewicht, Spitze und Kraft entscheiden zusammen, wie schnell, genau und tief. Reine Rechnung ohne Bild, Uhr und Zufall. Zahlen: pfeil-werte.js.
// KDPFEIL.schuss({waffe:'bow'|'crossbow', pfund, gramm, spitze:'duenn'|'normal'|'breit', kraft 0..100, stufe 1..10}) → {tempo m/s, kilo, joule, streuung (1 = passt), daneben (Meter auf einen Meter), zug (Faktor Ziehzeit), spannMs (Armbrust), stelle (schaden-werte.js), empfohlen g, fehl (+ zu schwer, − zu leicht), auszug 0..1, haelt Pfund}
// KDPFEIL.rat({waffe, pfund, kraft, stufe, ruestung:{stoff:'nackt'|'leather'|'medium'|'metal', q}}) → {pfund:{best,von,bis,wahl}, gewicht:{empfohlen,von,bis,best,wahl}, spitze:{best,wahl}, best:{pfund,gramm,spitze,nutzen}}
//   wahl = je Möglichkeit {…, durch, schraeg, tot2, ampel:'gruen'|'gelb'|'rot', de, en}. durch = Durchschlag bei geradem Treffer, schraeg = bei 28 Grad, tot2 = tot in 2 Minuten, alles Prozent je Treffer. Ohne pfund gilt der beste Bogen für ihn, ohne ruestung das Mittel über alle vier.
//   KDPFEIL.nutzen(angabe mit ruestung) = Folgen je Sekunde (tot, kampfunfähig, Blutverlust, gewichtet), danach richtet sich der Rat
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,Z=node?require('./pfeil-werte.js'):W.KDPFEILWERTE,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),RAD=Math.PI/180;
const haelt=kraft=>{const K=Z.kraftBogen;return Math.round(K.fest+K.dazu*Math.pow(cl(kraft/K.voll,0,1),K.hoch))};
// So viel Kraft braucht er für diesen Bogen
const braucht=pfund=>{for(let k=0;k<=100;k++)if(haelt(k)>=pfund)return k;return 100};
const muehelos=kraft=>{const[a,b,c]=Z.spannen.muehelos;return a+b*kraft/c};
const empfohlen=(waffe,pfund)=>{const w=Z.waffen[waffe];return w.gramm*Math.pow(pfund/w.pfund.normal,Z.empfohlen)};
const mitVorgabe=o=>{const w=Z.waffen[o.waffe];if(!w)throw Error('Keine Schusswaffe: '+o.waffe);const s=o.spitze||'normal';if(!Z.spitzen[s])throw Error('Unbekannte Spitze: '+s);return{waffe:o.waffe,pfund:cl(+(o.pfund??w.pfund.normal),w.pfund.min,w.pfund.max),gramm:Math.max(10,+(o.gramm??w.gramm)),spitze:s,kraft:cl(+(o.kraft??50),0,100),stufe:cl(+(o.stufe??5),1,10)}};
function schuss(o){const{waffe,pfund,gramm,spitze,kraft,stufe}=mitVorgabe(o),w=Z.waffen[waffe],P=w.pfund,n=pfund/P.normal,F=Z.fehl,emp=empfohlen(waffe,pfund),ab=Math.log(gramm/emp),daneben=Math.max(0,Math.abs(ab)-Z.passt),bogen=waffe==='bow',h=bogen?haelt(kraft):null;
 // Energie der Waffe, davon nimmt der Pfeil seinen Anteil mit
 let E=.5*(w.gramm+w.arme)/1000*w.tempo**2*Math.pow(n,Z.energie)*(1-Math.min(F.hoechstens,(ab>0?F.schwer:F.leicht)*daneben)),streuung=1+F.streuung*daneben,auszug=1,zug=1,spannMs=0;
 if(bogen){auszug=Math.min(1,h/pfund);E*=auszug*auszug;streuung*=1+Z.zittern[0]*Math.max(0,pfund-h)/Z.zittern[1];const q=Z.zugZeit,f=(p,k)=>1+q.dazu*(p-P.min)/(P.max-P.min)*(1-Math.min(1,k/q.voll));zug=f(pfund,kraft)/f(P.normal,q.normal)}
 else{const q=Z.spannen,f=(p,k)=>1+q.dazu*Math.pow(p/muehelos(k),q.hoch);spannMs=q.ms*f(pfund,kraft)/f(P.normal,q.normal)}
 const kilo=gramm/1000,tempo=Math.sqrt(2*E/(kilo+w.arme/1000*n));
 return{tempo,kilo,joule:.5*kilo*tempo*tempo,streuung,daneben:(Z.daneben[0]+(Z.daneben[1]-Z.daneben[0])*(stufe-1)/9)*streuung,zug,spannMs,stelle:Z.spitzen[spitze][waffe][0],empfohlen:emp,fehl:Math.sign(ab)*daneben,auszug,haelt:h}}
// ══════ Was richtet er an? ══════
// Leben und Tod hängen nur an den Wunden (Blut, Organe, Gehirn, Genick), nie an Lebenspunkten. Hier steht, wie oft was passiert, angepasst an echte Läufe mit innen.js. KDPFEIL.folgen(waffe, spitze, joule, ruestung) → Anteile 0..1 je Treffer:
//   {durch:[gerade, 28 Grad schräg, 48 Grad schräg], tot10, tot2 (in 10 Sekunden, in 2 Minuten tot), aus (kampfunfähig: bewusstlos, Bein oder Waffenarm aus, in 10 Sekunden), blut (Prozent je Sekunde), wert (nur für die Reihenfolge im Rat)}
const FOLGEN=['tot10','tot2','aus','blut'],TAB={};
// Kurven einmal je Spitze in eine Tabelle (je 2 Joule), damit der Rat schnell bleibt
const tabelle=breite=>TAB[breite]||(TAB[breite]=FOLGEN.map(n=>{const[hoechst,br,joule,hoch]=Z.rat.folgen[n],L=[];for(let i=0;i<=201;i++)L.push(hoechst*Math.pow(breite/2,br)*(1-Math.exp(-Math.pow(i*2/joule,hoch))));return L}));
const ORTE=Z.rat.orte.map(([g,dick,frei,...win])=>({g,dick,frei,win,c2:win.map(w=>Math.cos(w*RAD)**2)}));
function folgen(waffe,spitze,joule,ru){const R=Z.rat,[,flaeche,breite]=Z.spitzen[spitze][waffe],T=tabelle(breite),f=Math.pow(flaeche/R.norm[0],R.norm[1]),r=R.ruestung[ru.stoff];if(r===undefined)throw Error('Unbekannte Rüstung: '+ru.stoff);
 const n0=r?r[0]*f*R.guete[cl(ru.q??3,0,6)]:0,nh=R.haut*f,A={durch:[0,0,0],tot10:0,tot2:0,aus:0,blut:0,wert:0};let G=0;
 for(const o of ORTE){G+=o.g;for(let k=0;k<3;k++){let E=joule*o.c2[k];
  if(r&&!o.frei){const n=n0*o.dick;if(E<=n||o.win[k]>r[1]&&E<n*R.doppelt){A.wert+=o.g*R.prall*joule;continue}E-=n*R.dreh}
  if(E<=nh||o.win[k]>R.hautWinkel)continue;E-=nh*R.dreh;A.durch[k]+=o.g;
  if(r&&o.frei){/* das offene Gesicht: ab dieser Wucht geht er durch den Schädel. Die Spitze aus der festen Regel (gegen Eisen nie breit) gewinnt dadurch nie */const q=R.gesicht,tot=E>(k?q.schraeg:q.gerade)?1:0,A1=[!k&&breite>=q.sofort?tot:0,tot,!k&&breite>=q.sofort?tot:0,q.blut[tot]*breite/2];for(let j=0;j<4;j++){A[FOLGEN[j]]+=A1[j]*o.g;if(R.nie[ru.stoff]!==spitze)A.wert+=A1[j]*o.g*R.gewicht[FOLGEN[j]]}continue}
  const x=Math.min(400,E)/2,i=x|0,u=x-i;for(let j=0;j<4;j++){const v=(T[j][i]*(1-u)+T[j][i+1]*u)*o.g,n=FOLGEN[j];A[n]+=v;A.wert+=v*R.gewicht[n]}}}
 for(let k=0;k<3;k++)A.durch[k]/=G;for(const n of[...FOLGEN,'wert'])A[n]/=3*G;return A}
const ALLE=Object.keys(Z.rat.ruestung).map(stoff=>({stoff})),gegen=o=>o.ruestung?[o.ruestung]:ALLE;
function nutzen(o){const s=schuss(o),R=Z.rat,m=mitVorgabe(o),[fest,mal]=R.zyklus[m.waffe],flug=R.weite/s.tempo,q2=(R.weite*s.daneben*R.streut)**2+(R.laeuft*flug)**2,trifft=1-Math.exp(-R.mann*R.mann/(2*q2)),L=gegen(o);
 return trifft*L.reduce((a,r)=>a+folgen(m.waffe,m.spitze,s.joule,r).wert,0)/L.length/((fest+mal*s.zug+s.spannMs)/1000)}
// Was dabeisteht: Prozent je Treffer
function zeigt(o){const s=schuss(o),L=gegen(o).map(r=>folgen(o.waffe,o.spitze,s.joule,r)),m=f=>Math.round(L.reduce((a,x)=>a+f(x),0)/L.length*100);return{durch:m(x=>x.durch[0]),schraeg:m(x=>x.durch[1]),tot2:m(x=>x.tot2)}}
// ══════ Rat ══════
const SPITZEN=Object.keys(Z.spitzen),HOLZ={bow:['diesen Bogen','this bow'],crossbow:['diese Armbrust','this crossbow']};
const besser=L=>L.reduce((a,b)=>b.nutzen>a.nutzen?b:a);
function rat(o){const v=mitVorgabe(o),{waffe,kraft,stufe}=v,w=Z.waffen[waffe],R=Z.rat,ru=o.ruestung,bogen=waffe==='bow',N=(pfund,gramm,spitze)=>({pfund,gramm,spitze,nutzen:nutzen({waffe,pfund,gramm,spitze,kraft,stufe,ruestung:ru})});
 const PF=[];for(let p=w.pfund.min;p<=w.pfund.max;p+=w.pfund.schritt)PF.push(p);const /* empfohlen wird nur, was er halten kann und was zum Bogen passt, ganz knapp daneben zählt noch */kann=p=>!bogen||p<=haelt(kraft)+R.knapp.pfund,fehlt=(p,g)=>{const f=schuss({waffe,pfund:p,gramm:g}).fehl;return Math.abs(f)<=R.knapp.fehl?0:f},passt=(p,g)=>!fehlt(p,g),jePfund=p=>besser(w.gewichte.filter(g=>passt(p,g)).flatMap(g=>SPITZEN.map(s=>N(p,g,s)))),LP=PF.map(jePfund),bp=besser(LP.filter(x=>kann(x.pfund))),best=o.pfund==null?bp:jePfund(v.pfund),p=best.pfund;
 const farbe=(a,b)=>a>=R.gruen*b?'gruen':a>=R.gelb*b?'gelb':'rot',gut=['passt','fits'];
 const mitGrund=(x,ampel,[de,en])=>({...x,...zeigt({waffe,kraft,stufe,ruestung:ru,pfund:x.pfund,gramm:x.gramm,spitze:x.spitze}),ampel,de,en});
 const pfund=LP.map(x=>{const f=farbe(x.nutzen,bp.nutzen),k=kann(x.pfund)?0:braucht(x.pfund),a=k&&f==='gruen'?'gelb':f;return mitGrund(x,a,k?['zu stark für ihn, braucht Kraft '+k+', er hat '+Math.round(kraft),'too heavy for him, needs strength '+k+', he has '+Math.round(kraft)]:a==='gruen'?gut:x.pfund<bp.pfund?['zu schwach, er schafft mehr','too weak, he can handle more']:['dauert bei ihm zu lange','takes him too long'])});
 const passend=pfund.filter(x=>x.ampel==='gruen').map(x=>x.pfund),emp=empfohlen(waffe,p),h=HOLZ[waffe];
 const gewicht=w.gewichte.map((g,i)=>{const x=besser(SPITZEN.map(s=>N(p,g,s))),fehl=fehlt(p,g),f=farbe(x.nutzen,best.nutzen),a=fehl&&f==='gruen'?'gelb':f;return mitGrund({...x,name:Z.gewichtNamen[i]},a,fehl>0?['zu schwer für '+h[0],'too heavy for '+h[1]]:fehl<0?['zu leicht für '+h[0],'too light for '+h[1]]:a==='gruen'?gut:g<best.gramm?['schnell, aber zu wenig Wucht','fast, but not enough punch']:['zu langsam','too slow'])});
 const F0=s=>Z.spitzen[s][waffe][1],spitze=SPITZEN.map(s=>{const x=N(p,best.gramm,s),a=farbe(x.nutzen,best.nutzen);return mitGrund({...x,name:Z.spitzen[s].name},a,a==='gruen'?gut:F0(s)>F0(best.spitze)?['kommt schlechter durch als eine schmalere','gets through worse than a slimmer head']:['kommt durch, macht aber zu wenig Schaden','gets through, but does too little damage'])});
 return{pfund:{best:bp.pfund,von:passend.length?passend[0]:bp.pfund,bis:passend.length?passend[passend.length-1]:bp.pfund,wahl:pfund},gewicht:{empfohlen:emp,von:emp*Math.exp(-Z.passt-R.knapp.fehl),bis:emp*Math.exp(Z.passt+R.knapp.fehl),best:best.gramm,wahl:gewicht},spitze:{best:best.spitze,wahl:spitze},best}}
const A={schuss,rat,nutzen,folgen,haelt,braucht,empfohlen,WERTE:Z};W.KDPFEIL=A;if(node)module.exports=A;
})(typeof self!=='undefined'?self:globalThis);
