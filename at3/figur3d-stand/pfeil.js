// WAS DIE DATEI TUT: KD6j (KAMPF3D_FAHRPLAN.md): die eine Pfeilrechnung für 3D und (ab KQ1a) das Spiel. Zuggewicht, Pfeilgewicht, Spitze und Kraft entscheiden zusammen, wie schnell, genau und tief. Reine Rechnung ohne Bild, Uhr und Zufall. Zahlen: pfeil-werte.js.
// KDPFEIL.schuss({waffe:'bow'|'crossbow', pfund, gramm, spitze:'duenn'|'normal'|'breit', kraft 0..100, stufe 1..10}) → {tempo m/s, kilo, joule, streuung (1 = passt), daneben (Meter auf einen Meter), zug (Faktor Ziehzeit), spannMs (Armbrust), stelle (schaden-werte.js), empfohlen g, fehl (+ zu schwer, − zu leicht), auszug 0..1, haelt Pfund}
// KDPFEIL.rat({waffe, pfund, kraft, stufe, ruestung:{stoff:'nackt'|'leather'|'medium'|'metal', q}}) → {pfund:{best,von,bis,wahl}, gewicht:{empfohlen,von,bis,best,wahl}, spitze:{best,wahl}, best:{pfund,gramm,spitze,nutzen}}
//   wahl = je Möglichkeit {…, ampel:'gruen'|'gelb'|'rot', de, en}. Ohne pfund gilt der beste Bogen für ihn, ohne ruestung das Mittel über alle vier.
//   KDPFEIL.nutzen(angabe mit ruestung) = Wirkung je Sekunde, danach richtet sich der Rat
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
// ══════ Wie gut ist das? ══════
function wirkung(waffe,spitze,joule,ru){const R=Z.rat,X=R.wirkung,[,flaeche,breite]=Z.spitzen[spitze][waffe],f=Math.pow(flaeche/R.norm[0],R.norm[1]),r=R.ruestung[ru.stoff];if(r===undefined)throw Error('Unbekannte Rüstung: '+ru.stoff);let S=0;
 for(const x of R.winkel){const c2=1-(x*R.rund)**2,win=Math.acos(Math.sqrt(c2))/RAD;let E=joule*c2;
  if(r){const n=r[0]*f*R.guete[cl(ru.q??3,0,6)]*R.dick;if(E<=n||win>r[1]&&E<n*R.doppelt){S+=X.prall*joule;continue}E-=n*R.dreh}
  const n=R.haut*f;if(E<=n)continue;E-=n*R.dreh;
  S+=X.hoechst*Math.pow(breite,X.breite)*(1-Math.exp(-Math.pow(E/X.joule,X.hoch)))}
 return S/R.winkel.length}
const ALLE=Object.keys(Z.rat.ruestung).map(stoff=>({stoff}));
function nutzen(o){const s=schuss(o),R=Z.rat,m=mitVorgabe(o),[fest,mal]=R.zyklus[m.waffe],flug=R.weite/s.tempo,q2=(R.weite*s.daneben*R.streut)**2+(R.laeuft*flug)**2,trifft=1-Math.exp(-R.mann*R.mann/(2*q2)),L=o.ruestung?[o.ruestung]:ALLE;
 return trifft*L.reduce((a,r)=>a+wirkung(m.waffe,m.spitze,s.joule,r),0)/L.length/((fest+mal*s.zug+s.spannMs)/1000)}
// ══════ Rat ══════
const SPITZEN=Object.keys(Z.spitzen),HOLZ={bow:['diesen Bogen','this bow'],crossbow:['diese Armbrust','this crossbow']};
const besser=L=>L.reduce((a,b)=>b.nutzen>a.nutzen?b:a);
function rat(o){const v=mitVorgabe(o),{waffe,kraft,stufe}=v,w=Z.waffen[waffe],R=Z.rat,ru=o.ruestung,bogen=waffe==='bow',N=(pfund,gramm,spitze)=>({pfund,gramm,spitze,nutzen:nutzen({waffe,pfund,gramm,spitze,kraft,stufe,ruestung:ru})});
 const PF=[];for(let p=w.pfund.min;p<=w.pfund.max;p+=w.pfund.schritt)PF.push(p);const /* empfohlen wird nur, was er halten kann und was zum Bogen passt, ganz knapp daneben zählt noch */kann=p=>!bogen||p<=haelt(kraft)+R.knapp.pfund,fehlt=(p,g)=>{const f=schuss({waffe,pfund:p,gramm:g}).fehl;return Math.abs(f)<=R.knapp.fehl?0:f},passt=(p,g)=>!fehlt(p,g),jePfund=p=>besser(w.gewichte.filter(g=>passt(p,g)).flatMap(g=>SPITZEN.map(s=>N(p,g,s)))),LP=PF.map(jePfund),bp=besser(LP.filter(x=>kann(x.pfund))),best=o.pfund==null?bp:jePfund(v.pfund),p=best.pfund;
 const farbe=(a,b)=>a>=R.gruen*b?'gruen':a>=R.gelb*b?'gelb':'rot',gut=['passt','fits'];
 const mitGrund=(x,ampel,[de,en])=>({...x,ampel,de,en});
 const pfund=LP.map(x=>{const f=farbe(x.nutzen,bp.nutzen),k=kann(x.pfund)?0:braucht(x.pfund),a=k&&f==='gruen'?'gelb':f;return mitGrund(x,a,k?['zu stark für ihn, braucht Kraft '+k+', er hat '+Math.round(kraft),'too heavy for him, needs strength '+k+', he has '+Math.round(kraft)]:a==='gruen'?gut:x.pfund<bp.pfund?['zu schwach, er schafft mehr','too weak, he can handle more']:['dauert bei ihm zu lange','takes him too long'])});
 const passend=pfund.filter(x=>x.ampel==='gruen').map(x=>x.pfund),emp=empfohlen(waffe,p),h=HOLZ[waffe];
 const gewicht=w.gewichte.map((g,i)=>{const x=besser(SPITZEN.map(s=>N(p,g,s))),fehl=fehlt(p,g),f=farbe(x.nutzen,best.nutzen),a=fehl&&f==='gruen'?'gelb':f;return mitGrund({...x,name:Z.gewichtNamen[i]},a,fehl>0?['zu schwer für '+h[0],'too heavy for '+h[1]]:fehl<0?['zu leicht für '+h[0],'too light for '+h[1]]:a==='gruen'?gut:g<best.gramm?['schnell, aber zu wenig Wucht','fast, but not enough punch']:['zu langsam','too slow'])});
 const F0=s=>Z.spitzen[s][waffe][1],spitze=SPITZEN.map(s=>{const x=N(p,best.gramm,s),a=farbe(x.nutzen,best.nutzen);return mitGrund({...x,name:Z.spitzen[s].name},a,a==='gruen'?gut:F0(s)>F0(best.spitze)?['kommt nicht gut durch die Rüstung','struggles to get through the armour']:['kommt durch, macht aber zu wenig Schaden','gets through, but does too little damage'])});
 return{pfund:{best:bp.pfund,von:passend.length?passend[0]:bp.pfund,bis:passend.length?passend[passend.length-1]:bp.pfund,wahl:pfund},gewicht:{empfohlen:emp,von:emp*Math.exp(-Z.passt-R.knapp.fehl),bis:emp*Math.exp(Z.passt+R.knapp.fehl),best:best.gramm,wahl:gewicht},spitze:{best:best.spitze,wahl:spitze},best}}
const A={schuss,rat,nutzen,wirkung,haelt,braucht,empfohlen,WERTE:Z};W.KDPFEIL=A;if(node)module.exports=A;
})(typeof self!=='undefined'?self:globalThis);
