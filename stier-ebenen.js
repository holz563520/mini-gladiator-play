'use strict';
// WAS DIE DATEI TUT: STIER-NAHAUFNAHMEN WIEDERVERWENDEN (ST7e2, Regel 13): zerlegt jede Nahaufnahme mit Mann in getrennte, benannte Ebenen, benennt die Schlüsselhaltungen und packt ganze Bildfolgen als ZIP (z. B. für First Person in AT3).
// =====================================================================================================
// · Ebenen (Reihenfolge von hinten nach vorn, alle gleich groß, durchsichtig, 2,05 Rasterpunkte je cm, ohne Beben, Einblendung und Vergrößerung):
//   boden · stierkopf-fern (fernes Horn) · hinterhand (nur Zerstampfen) · schild-boden · mann (nackt, ohne Arme) · arme · ruestung · waffen (Schild und Waffe in der Hand) · schild · spuren ·
//   waffe-boden · vorderhand · stierkopf · hinterhand (Ausschlagen) · teilchen. Welche eine Nahaufnahme hat, steht in EB[art].
// · Rüstung, Waffen und Spuren entstehen aus dem Vergleich zweier Bilder: derselbe Augenblick mit und ohne das Teil (NAH_RUESTUNG.nackt). So passt jede Ebene auf den Bildpunkt und die
//   Zeichner bleiben, wie sie sind. Übereinandergelegt ergeben die Ebenen genau das Bild (Test stier-st7e2).
// · T.EBENEN: FAELLE (Beispiele), keys(e) → [[Name, Sekunde] …], keyAt(e), zerlege(e) → {name: Leinwand}, stapel(L) → ein Bild, folge(e, opt) → {boegen, json}, zip(Dateien) → Blob.
// Nur Werkzeug für den Kampf-Editor, im Kampf ohne Wirkung und ohne Kosten.
// =====================================================================================================
(()=>{
const M=window.MG,T=window.TIER_SHOTS,NR=window.NAH_RUESTUNG;if(!M||!T?.STIER_LIB||!NR)return;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const KOPF=['stierkopf-fern','mann','arme','ruestung','waffen','schild','spuren','stierkopf','teilchen'];
const EB={stamp:['boden','schild-boden','hinterhand','mann','arme','ruestung','spuren','waffe-boden','vorderhand','teilchen'],ram:KOPF,impale:KOPF.filter(n=>n!=='schild'),
 hook:KOPF.filter(n=>n!=='schild'),gut:KOPF.filter(n=>n!=='schild'),swing:KOPF.filter(n=>n!=='schild'),kick:['mann','arme','ruestung','waffen','spuren','hinterhand','teilchen']};
// Name der Ebene hier → Name der Maske in den Zeichnern
const MASKE={'schild-boden':'schild','waffe-boden':'waffe'},NAH=k=>['hook','gut','swing','kick','stamp'].includes(k);/* Arten mit beweglichen Armen als eigener Maske */
// ---------------------------------------------------------------- Schlüsselhaltungen (Sekunden seit Beginn der Nahaufnahme)
function keys(e){const I=.75,k=e.kind;let L=[];
 if(k==='stamp'){const i=T.STAMP.imp;L=[['ruhe',.05],['abwehr',i-.5],['ducken',i-.03],['aufprall',i+.02],['weggeschlagen',i+.2],...(e.kill?[['risse',i+T.STAMP.s1+.1],['zerquetscht',i+T.STAMP.s2+.05],['platt',i+T.STAMP.s2+.5],['schlaff',i+T.STAMP.s2+1.2]]:[['druck',i+.7],['ablassen',i+T.STAMP.lift+.3],['benommen',i+2.35]])];}
 else if(k==='ram'){const R=T.RAM;L=[['angst',.1],['anlauf',R.imp-.2],['aufprall',R.imp+.02],['knickt-ein',R.imp+R.knick],...(e.shield==='knee'?[['in-den-knien',R.imp+.6]]:e.shield==='push'?[['geschoben',R.imp+.5]]:[['fliegt',R.imp+.4]])];}
 else if(k==='impale'){const t=e.T;L=[['angst',.1],['horn-kommt',t.t1-.15],['trifft',t.t1+.02],['drin',t.t2],['hochgehoben',t.t3],['geschuettelt',t.t3+.4],['ruck',t.t5-.02],['fliegt',t.t5+.2]];}
 else if(k==='hook'){const H=T.HOOK,a=I+H.pen,b=a+H.up;L=[['angst',.1],['horn-kommt',I-.15],['trifft',I+.02],['drin',a],['oben',b],['heraus',b+H.out],['haelt-sich',b+H.out+.5],['ende',e.len-.4]];}
 else if(k==='gut'){const G=T.GUT,a=I+G.pen,b=a+G.rip;L=[['angst',.1],['horn-kommt',I-.15],['hakt-ein',a],['reisst',a+G.rip/2],['offen',b],['greift-zu',b+G.out+.4],['ende',e.len-.5]];}
 else if(k==='swing')L=[['angst',.1],['ausholen',.45],['schwenk',I-.08],['trifft',I+.02],['wirbelt',I+.25],[e.fall||e.kill?'faellt':'faengt-sich',I+.8]];
 else if(k==='kick')L=[['angst',.1],['bein-angezogen',.58],['schnellt',I-.05],['trifft',I+.02],['krumm',I+.2],[e.fall||e.kill?'sitzt':'haelt-sich',I+.9]];
 return L.map(([n,t])=>[n,+Math.min(t,e.len-.02).toFixed(3)]);}
const keyAt=e=>{let n='';for(const [k,t] of keys(e))if(e.t>=t-1e-6)n=k;return n||keys(e)[0]?.[0]||'';};
// ---------------------------------------------------------------- Zerlegen
const aus=mk(8,8);
function raster(e,namen){const was=[e.nur,e.roh];e.nur=new Set(namen.map(n=>MASKE[n]||n));e.roh=true;T.paint(aus,e);const r=e.raster;[e.nur,e.roh]=was;const c=mk(r.width,r.height);c.getContext('2d',{willReadFrequently:true}).drawImage(r,0,0);return c;}
// Bildpunkte, die mit dem Teil anders sind als ohne
function unterschied(mit,ohne){const w=mit.width,h=mit.height,c=mk(w,h),q=c.getContext('2d'),A=mit.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h),B=ohne.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h),a=new Uint32Array(A.data.buffer),b=new Uint32Array(B.data.buffer);
 for(let i=0;i<a.length;i++)if(a[i]===b[i])a[i]=0;q.putImageData(A,0,0);return c;}
// Wo das Teil darüber durchsichtig oder halb durchsichtig ist (Haar, das unter dem Helm verschwindet; weiche Ränder), fällt der Bildpunkt darunter weg, sonst schiene er durch
function frei(c,mit,ohne){const w=c.width,h=c.height,q=c.getContext('2d',{willReadFrequently:true}),C=q.getImageData(0,0,w,h),o=new Uint32Array(C.data.buffer),a=new Uint32Array(mit.getContext('2d').getImageData(0,0,w,h).data.buffer),b=new Uint32Array(ohne.getContext('2d').getImageData(0,0,w,h).data.buffer);
 for(let i=0;i<o.length;i++)if(a[i]!==b[i]&&a[i]>>>24<255)o[i]=0;q.putImageData(C,0,0);}
// Zwillinge desselben Augenblicks: ohne Waffen, ohne alles, ohne alles und ohne Arme (die Leinwand des Rumpfs merkt sich jeder selbst)
function zwillinge(e){const Z=e._zw||(e._zw={ohneWaffen:{},nackt:{},rumpf:{}});for(const [n,was,arme] of [['ohneWaffen','waffen',1],['nackt','alles',1],['rumpf','alles',0]]){const z=Z[n],g=z.g||NR.nackt(e.g,was),b=z.bodyCv||null,l=z.legCv||null,lk=z.legKey,ac=z.armCv||null,ak=z.armKey;
  Object.assign(z,e,{g,bodyCv:b,legCv:l,legKey:lk,armCv:ac,armKey:ak,kit:e.kit?NR.kit(g):null,armor:was==='alles'?null:e.armor,noArms:e.noArms||!arme,waffeHaltung:!!e.kit?.weapon,_zw:null});}return Z;}
function zerlege(e){const N=EB[e.kind];if(!N)return null;const has=n=>N.includes(n),R={},nah=NAH(e.kind),MA=['mann','arme'];
 const voll=raster(e,MA);const Z=zwillinge(e),oW=raster(Z.ohneWaffen,MA),nk=raster(Z.nackt,MA);
 R.mann=nah?raster(Z.nackt,['mann']):raster(Z.rumpf,['mann']);R.arme=unterschied(nk,R.mann);
 R.ruestung=unterschied(oW,nk);if(has('waffen'))R.waffen=unterschied(voll,oW);
 frei(R.mann,voll,nk);frei(R.arme,voll,nk);frei(R.ruestung,voll,oW);
 for(const n of N)if(!R[n]&&n!=='spuren')R[n]=raster(e,[n]);
 // Spuren: alles darunter mit und ohne
 const unter=N.slice(0,N.indexOf('spuren')).filter(n=>!['ruestung','waffen'].includes(n));R.spuren=unterschied(raster(e,[...unter,'spuren']),raster(e,unter));
 const O={};for(const n of N)O[n]=R[n];return O;}
function stapel(L){const n=Object.values(L),c=mk(n[0].width,n[0].height),q=c.getContext('2d');for(const x of n)q.drawImage(x,0,0);return c;}
const gesamt=e=>raster(e,EB[e.kind].filter(n=>!['ruestung','waffen'].includes(n)));
// ---------------------------------------------------------------- Bildfolge: je Ebene ein Bogen (cols Bilder je Zeile), dazu die Beschreibung
async function folge(e,{fps=15,nurKeys=false,cols=8,fort=null}={}){const K=keys(e),zeiten=nurKeys?K.map(k=>k[1]):Array.from({length:Math.max(1,Math.floor((e.len-.02)*fps))},(_,i)=>i/fps),n=zeiten.length,N=EB[e.kind];let bg=null,w=0,h=0;const mann=[],DT=1/60;let i=0;
 const nimm=()=>{const L=zerlege(e);if(!bg){w=L.mann.width;h=L.mann.height;bg=Object.fromEntries(N.map(x=>[x,mk(w*Math.min(cols,n),h*Math.ceil(n/cols))]));}for(const x of N)bg[x].getContext('2d').drawImage(L[x],(i%cols)*w,((i/cols)|0)*h);
  const m=e.state?e.state(e).man:e.kind==='ram'?T.ramProbe(e).man:null;mann.push({t:+e.t.toFixed(3),haltung:keyAt(e),...(m?{mann:Object.fromEntries(Object.entries(m).map(([k,v])=>[k,+(+v).toFixed(3)]))}:{}),...(e.camR?{kamera:e.camR}:{})});};
 while(i<n){if(e.t>=zeiten[i]-DT/2||zeiten[i]<=0){nimm();i++;fort?.(i,n);await new Promise(r=>setTimeout(r,0));continue;}if(!T.stepEntry(e,DT))break;}
 const next=t=>{let b=0;for(let j=0;j<mann.length;j++)if(Math.abs(mann[j].t-t)<Math.abs(mann[b].t-t))b=j;return b;};
 return {boegen:bg,json:{art:e.kind,stier:e.D?.breedName||null,rasterpunkteJeCm:NR.PXCM,breite:w,hoehe:h,bilder:mann.length,bilderJeZeile:cols,bilderJeSekunde:nurKeys?null:fps,ebenenVonHintenNachVorn:N,schluesselhaltungen:K.map(([name,t])=>({name,t,bild:next(t)})),
  hinweis:'Alle Ebenen gleich gross und deckungsgleich; mann.x/y in Einheiten zu 2 Rasterpunkten, rot im Bogenmass, kamera in Rasterpunkten nach unten.',folge:mann}};}
// ---------------------------------------------------------------- ZIP ohne Verdichtung (PNG ist schon gepackt)
const CRC=(()=>{const t=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xEDB88320^c>>>1:c>>>1;t[i]=c>>>0;}return b=>{let c=~0;for(let i=0;i<b.length;i++)c=t[(c^b[i])&255]^c>>>8;return ~c>>>0;};})();
function zip(F){const enc=new TextEncoder(),out=[],dir=[];let off=0;for(const [name,data] of F){const nb=enc.encode(name),c=CRC(data),head=(sig,x)=>{const b=new Uint8Array((x?46:30)+nb.length),v=new DataView(b.buffer);let p=0;const u2=n=>{v.setUint16(p,n,true);p+=2;},u4=n=>{v.setUint32(p,n,true);p+=4;};
   u4(sig);if(x)u2(20);u2(20);u2(0x800);u2(0);u2(0);u2(0x21);u4(c);u4(data.length);u4(data.length);u2(nb.length);u2(0);if(x){u2(0);u2(0);u2(0);u4(0);u4(off);}b.set(nb,p);return b;};
  const l=head(0x04034b50);dir.push(head(0x02014b50,1));out.push(l,data);off+=l.length+data.length;}
 const ds=dir.reduce((a,b)=>a+b.length,0),e=new Uint8Array(22),v=new DataView(e.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,F.length,true);v.setUint16(10,F.length,true);v.setUint32(12,ds,true);v.setUint32(16,off,true);return new Blob([...out,...dir,e],{type:'application/zip'});}
const png=c=>new Promise(ok=>c.toBlob(async b=>ok(new Uint8Array(await b.arrayBuffer())),'image/png'));
async function packe(R){const F=[['bildfolge.json',new TextEncoder().encode(JSON.stringify(R.json,null,1))]];let i=1;for(const n of R.json.ebenenVonHintenNachVorn)F.push([String(i++).padStart(2,'0')+'-'+n+'.png',await png(R.boegen[n])]);return zip(F);}
const FAELLE=[['Kopf zerstampfen: zerquetscht',{kind:'stamp',kill:true}],['Kopf zerstampfen: Helm hält',{kind:'stamp'}],['Umrammen: Brust',{kind:'ram',part:'chest'}],['Umrammen: Schild, in die Knie',{kind:'ram',shield:'knee'}],['Aufspießen: Bauch',{kind:'impale',spot:'belly',lead:'r',toss:'toss'}],['Aufspießen: Oberschenkel',{kind:'impale',spot:'thigh',lead:'l',toss:'fling'}],
 ['Hornstoß von unten: Bauch',{kind:'hook',part:'belly',lead:'r'}],['Bauch aufgeschlitzt: kniet',{kind:'gut',lead:'r',out:'drag'}],['Hornschwenk: Schulter',{kind:'swing',part:'ls',lead:'r'}],['Ausschlagen: Bauch',{kind:'kick',part:'belly'}]];
T.EBENEN={EB,FAELLE,keys,keyAt,zerlege,stapel,gesamt,folge,packe,zip};
})();
