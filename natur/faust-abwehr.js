// WAS DIE DATEI TUT: FS9 (NATUERLICH_FAHRPLAN.md): Abwehr mit bloßen Händen: Doppeldeckung, Unterarm, Wischen, Wegducken, Zurücklehnen, Bauch einziehen, Seitschritt, Rückschritt, Klammern und der Konter aus dem Ducken. Stufe 1 bis 10. Nur Bild, nur im Kampffenster von AT3, seit FS10 für Faustkämpfer eingeschaltet, aus mit ?fs9=0.
// Was geschieht, entscheidet allein der Kampf, hier wird es nur gemalt:
//   geblockt  steht fest, sobald die Faust losfliegt (blockContact.plan): die Arme sind rechtzeitig oben, die Faust landet auf Unterarm oder Faust statt im Gesicht (ziel)
//   vorbei    steht erst im Treffer fest (combatResponses.evade): er taucht ab oder lehnt sich weg, die Faust geht dorthin, wo er eben noch war
//   zu kurz   (whiff) schon beim Losfliegen zu sehen: er lehnt sich gerade so weit zurück
//   Seitschritt und Rückschritt sind die Ausweichschritte des Kampfs (dodgeTimer, jumpTimer), die Füße setzt der Bewegungskern
// Konter: Beginnt sein eigener Schlag, solange er unten ist, bleibt der Körper unten und kommt erst mit der Faust hoch (faust-mitten). Das legt sich über jeden Faustschlag (Rang 10 bis 24), auch über die aus FS6 und FS7.
// Ebenso, wenn er mitten im eigenen Schlag geblockt hat: Die freie Hand deckt, die andere schlägt weiter.
// Getroffen ohne Block gehört FS8 (Rang 30, liegt darüber).
// Liest nur. Kein Kampfzufall, kein Spielstand, keine Merker am Kämpfer.
(()=>{
const M=window.MG,N=M&&M.natur,F=N&&N.faust;if(!F||!N.kern||N.abwehr)return;const{kurve,zug,stelle,zuege}=N.kern;
const kl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)};
const G={t:3,l:3,n:.005,x:0,r:[9,0,0],f:[-9,0,.06],m:[25,-53],o:[18,-61],k:[0,0,.4]},P=o=>Object.assign({},G,o);      // dieselbe Grundhaltung wie in faust-gerade.js

// ══════ Schlüsselbilder [ms, Haltung] ══════ Blöcke: 0 = die Faust kommt an. Ausweichen: 0 = es geht los
const BLOCK={
 // Beide Fäuste vor dem Gesicht, Ellbogen vor der Brust, Kinn weg. Der Schlag schiebt ihn auf das hintere Bein
 doppel:{name:'Doppeldeckung',arm:'h',K:[[-150,G],
  [-55,P({t:5.5,l:1.5,m:[19,-65],o:[15,-68],k:[.02,-1,3],f:[-11,0,.05]})],
  [0,P({t:6.5,l:.5,n:-.01,x:-.5,m:[17,-66],o:[13,-69],k:[.03,-1.5,3.6],f:[-12,0,.04]})],
  [42,P({t:8.5,l:-4.5,n:-.05,x:-3.5,m:[12,-65],o:[8,-68],k:[.02,-1.5,3.8],r:[9,0,-.14],f:[-14,0,0]})],
  [150,P({t:7,l:0,n:-.01,x:-2,m:[17,-65],o:[13,-67],k:[.02,-.6,3],f:[-13,0,.05]})],
  [290,P({t:4.5,l:3.5,n:.008,x:-.5,m:[22,-58],o:[17,-63],k:[0,0,1.2],f:[-10,0,.08]})],[430,G]]},
 // Haken oder Schlag zum Kopf: der vordere Unterarm steht senkrecht neben dem Gesicht, Kopf dahinter, Schulter hoch
 unterarm:{name:'Unterarm außen',arm:'u',K:[[-150,G],
  [-55,P({t:5,l:3,m:[17,-68],o:[17,-61],k:[.03,-1.4,2.6]})],
  [0,P({t:6,l:2.5,n:.01,x:.5,m:[14,-70],o:[16,-61],k:[.05,-2,3.2],s:-2})],
  [45,P({t:7.5,l:-2,n:-.03,x:-2.5,m:[10,-69],o:[13,-61],k:[.08,-2.4,3.4],f:[-13,0,0],s:-3})],
  [150,P({t:6,l:2,n:0,x:-1,m:[17,-66],o:[16,-61],k:[.03,-1,2],s:-1})],
  [280,P({t:4.2,l:3.5,m:[23,-57],o:[17,-61],k:[0,0,.8]})],[410,G]]},
 // Schwinger von oben: Unterarm über den Kopf, tief in die Knie, das Gewicht des Schlags drückt ihn hinunter
 oben:{name:'Unterarm über dem Kopf',arm:'u',K:[[-160,G],
  [-60,P({t:6,l:3,m:[18,-71],o:[17,-61],k:[.02,-1,3]})],
  [0,P({t:7.5,l:2.5,m:[15,-76],o:[16,-61],k:[.04,-1.5,4.4],r:[11,0,0],f:[-11,0,.05]})],
  [55,P({t:13.5,l:1,n:-.01,x:-1.5,m:[13,-73],o:[14,-61],k:[.05,-1.5,5],r:[12,0,0],f:[-13,0,.05]})],
  [170,P({t:10,l:3,x:-.5,m:[17,-71],o:[16,-61],k:[.03,-1,3.4],r:[12,0,0],f:[-12,0,.08]})],
  [320,P({t:5,l:3.5,m:[23,-58],o:[17,-61],k:[0,0,1]})],[460,G]]},
 // Schlag zu Brust oder Bauch: Ellbogen in die Rippen, der Körper rollt sich darüber zusammen
 unten:{name:'Unterarm vor den Rippen',arm:'u',K:[[-150,G],
  [-55,P({t:6,l:5.5,n:.015,m:[21,-49],o:[17,-60],k:[.04,1,1.8]})],
  [0,P({t:7.5,l:6.5,n:.02,x:-1,m:[20,-47],o:[17,-59],k:[.06,1.6,2.6]})],
  [45,P({t:9.5,l:6,n:.01,x:-5,m:[17,-46],o:[15,-58],k:[.1,2.4,3.4],f:[-13,0,.05]})],
  [160,P({t:7,l:5,n:.012,x:-2.5,m:[21,-49],o:[17,-60],k:[.04,1,1.8],f:[-11,0,.1]})],
  [300,P({t:4.2,l:3.6,x:-.5,m:[24,-52],k:[0,.2,.8]})],[430,G]]},
 // Gerade: die vordere Hand wischt die Faust aus der Bahn, der Kopf geht nur eine Handbreit weg
 wischen:{name:'Faust weggewischt',arm:'h',K:[[-140,G],
  [-60,P({t:4,l:2,m:[21,-60],o:[17,-62],k:[.01,-.6,1]})],
  [0,P({t:4.5,l:2.5,m:[27,-66],o:[16,-62],k:[.03,-1.6,1.4],s:2})],
  [55,P({t:5,l:1.5,n:-.01,x:-1,m:[27,-59],o:[15,-62],k:[.04,-2,1.4],s:3})],
  [150,P({t:4.5,l:3,m:[27,-54],o:[17,-61],k:[.01,-.8,.9],s:1})],[270,G]]}};
const WEG={
 ducken:{name:'Wegducken',tief:135,K:[[0,G],
  [38,P({t:9,l:6,n:.03,m:[21,-57],o:[16,-61],k:[-.02,1,2],r:[11,0,0],f:[-10,0,.12]})],
  [85,P({t:16,l:10,n:.06,x:.5,m:[20,-59],o:[16,-62],k:[-.05,1.8,3],r:[14,0,0],f:[-12,0,.24]})],
  [170,P({t:18,l:13,n:.085,x:2.5,m:[21,-58],o:[17,-61],k:[-.08,2.6,2.6],r:[15,0,0],f:[-12,0,.34]})],
  [290,P({t:13,l:10,n:.05,x:3,m:[22,-56],o:[18,-61],k:[-.04,1.4,1.6],r:[14,0,0],f:[-11,0,.24]})],
  [430,P({t:5.5,l:4.5,n:.015,x:1,m:[24,-54],k:[0,.3,.7],r:[11,0,0],f:[-10,0,.1]})],[560,G]]},
 // Unter dem Haken hindurch: erst zurück und hinunter, unten nach vorn, auf der anderen Seite wieder hoch
 rollen:{name:'Unter dem Schlag hindurch',tief:165,K:[[0,G],
  [40,P({t:9.5,l:0,n:-.01,x:-1.5,m:[18,-58],o:[13,-62],k:[.03,-1,2.4],r:[10,0,0],f:[-12,0,.05]})],
  [90,P({t:17,l:2,n:0,x:-1,m:[17,-60],o:[13,-63],k:[.02,-.5,3.4],r:[13,0,0],f:[-13,0,.1]})],
  [185,P({t:18.5,l:13,n:.07,x:4.5,m:[22,-58],o:[18,-61],k:[-.07,2.4,3],r:[15,0,0],f:[-12,0,.4]})],
  [300,P({t:10,l:12,n:.05,x:5,m:[24,-56],o:[19,-61],k:[-.05,1.6,1.2],r:[14,0,0],f:[-11,0,.36]})],
  [450,P({t:4.5,l:5,n:.015,x:1.5,k:[0,.3,.5],r:[11,0,0],f:[-10,0,.12]})],[580,G]]},
 lehnen:{name:'Zurücklehnen',tief:140,K:[[0,G],
  [40,P({t:4,l:-2.5,n:-.05,x:-1,m:[21,-55],o:[14,-61],k:[.03,-1.6,.6],f:[-11,0,.02]})],
  [90,P({t:5.5,l:-8,n:-.125,x:-3.5,m:[17,-55],o:[10,-60],k:[.1,-3,.4],r:[10,0,-.2],f:[-15,0,0]})],
  [175,P({t:6,l:-9,n:-.14,x:-4,m:[17,-54],o:[9,-60],k:[.1,-2.8,.6],r:[10,0,-.26],f:[-15,0,0]})],
  [300,P({t:5.5,l:-1,n:-.04,x:-1.5,m:[22,-54],o:[15,-61],k:[.02,-.6,.8],r:[10,0,-.05],f:[-13,0,.05]})],
  [430,P({t:4.2,l:4.5,n:.015,x:.5,f:[-10,0,.12]})],[560,G]]},
 bauch:{name:'Bauch eingezogen',tief:130,K:[[0,G],
  [40,P({t:4.5,l:5,n:.01,x:-3.5,m:[24,-55],k:[0,.8,.8],f:[-11,0,.03]})],
  [90,P({t:6,l:9,n:.02,x:-9.5,m:[25,-54],o:[20,-60],k:[.05,2,1.4],r:[10,0,-.08],f:[-15,0,0]})],
  [175,P({t:6.5,l:8.5,n:.02,x:-9,m:[25,-54],o:[20,-60],k:[.04,2,1.4],r:[10,0,-.08],f:[-15,0,0]})],
  [300,P({t:5,l:5,n:.012,x:-3.5,k:[0,.6,.8],f:[-12,0,.05]})],[440,G]]},
 seit:{name:'Seitschritt',tief:120,K:[[0,G],
  [55,P({t:8.5,l:4,n:.01,m:[23,-56],o:[17,-62],k:[0,.4,1.8],r:[11,0,0],f:[-12,0,.1]})],
  [140,P({t:7,l:5,n:.02,m:[23,-57],o:[17,-62],k:[-.02,.8,1.6],r:[12,0,0],f:[-12,0,.18]})],
  [240,P({t:9,l:5,n:.02,m:[23,-56],o:[17,-62],k:[-.01,.5,1.6],r:[12,0,0],f:[-12,0,.12]})],
  [330,P({t:5,l:4,n:.01,m:[24,-54],k:[0,.2,.8],r:[10,0,0],f:[-10,0,.1]})],[450,G]]},
 rueck:{name:'Rückschritt',tief:120,K:[[0,G],
  [50,P({t:7.5,l:1,n:-.02,m:[22,-56],o:[15,-62],k:[.02,-.6,1.4],r:[10,0,-.1],f:[-12,0,0]})],
  [130,P({t:4,l:-5.5,n:-.1,x:-1,m:[21,-57],o:[12,-61],k:[.06,-2,.6],r:[10,0,-.24],f:[-14,0,0]})],
  [235,P({t:9,l:-1.5,n:-.035,x:-1,m:[21,-56],o:[14,-62],k:[.02,-.8,1.8],r:[10,0,0],f:[-13,0,.04]})],
  [340,P({t:5,l:3.5,n:.01,m:[24,-54],k:[0,.1,.8],f:[-10,0,.1]})],[470,G]]}};
const ALLE=Object.assign({},BLOCK,WEG);

// ══════ Dieselben Schlüsselbilder für jede Stufe ══════
// Der Tölpel reißt alles zu spät und zu weit hoch, dreht das Gesicht weg und kommt langsam zurück. Die Legende macht nur das Nötigste, der Blick bleibt am Gegner. Im Kontakt sind die Arme bei jedem oben, geblockt ist geblockt
const MERK=new Map();
function forme(id,stufe){const k=id+stufe;let R=MERK.get(k);if(R)return R;const S=ALLE[id],block=!!BLOCK[id],r=F.regler(stufe),D=F.deckung(stufe),D0=Object.assign({},D,{s:0}),off=r.offen,q=1-r.s,letzt=S.K[S.K.length-1][0];R=[];
 S.K.forEach(([ms,p],i)=>{const rand=!i||i===S.K.length-1;let T=ms;if(ms<0)T=ms*zw(.72,1,r.s);else if(ms>(block?42:S.tief))T=ms+(ms-(block?42:S.tief))*(r.zurueck-1)*1.15;if(rand){R.push([T,D0]);return}
  const nach=ms>0,weg=nach?sanft(ms/60):0,koerper=block?(nach?zw(1,zw(1.45,.72,r.s),weg):1):zw(1.14,.94,r.s),o=F.setze(p,D,D,{koerper,hand:1});o.s=(p.s||0)*zw(.6,1,r.s);
  // Tiefer als der Kern Platz hat geht es nicht, die Beine müssen reichen
  o.t=Math.min(o.t,18);const u=ms<0?.5:block?1-sanft((ms-200)/200):Math.sin(Math.PI*kl(ms/letzt,0,1));
  o.k=[o.k[0]+.2*off*u*(id==='ducken'||id==='bauch'?-.6:1),o.k[1]-1.6*off*u,o.k[2]+1.2*off*u];
  if(!block){/* Der Anfänger vergisst dabei die Hände, der Könner nimmt sie mit */o.m=[o.m[0]+4*off*u,o.m[1]+9*off*u];o.o=[o.o[0]-6*off*u,o.o[1]+8*off*u];o.f=[o.f[0]-3*off*u,o.f[1],o.f[2]]}
  else if(nach){o.x-=2.4*q*u;o.f=[o.f[0]-3.5*q*u,o.f[1],o.f[2]]}
  R.push([T,o])});
 MERK.set(k,R);return R}

// ══════ Was ist geschehen? Nur mitlesen ══════
const DA=new WeakMap(),jetzt=()=>M.s.battle?.time||0;let nr=0;
const mensch=a=>a&&a.g&&!a.lion&&!a.rex&&!a.hahn,bloss=a=>{const w=M.weapon(a);return w&&w.id==='fist'&&!M.usableShield?.(a)};
const wuerfel=(a,n)=>{let h=n*374761393>>>0;const s=String(a.id);for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return((h^h>>>15)>>>0)/4294967296};      // eigener Darstellungszufall
const KOPF={head:1,neck:1},stufeVon=a=>N.koennen?N.koennen.von(a,null)?.eigen||6:6;
function welcherBlock(b,art,teil){if(teil&&!KOPF[teil]&&!/^[lr](s|ua|fa|h)$/.test(teil))return'unten';if(art==='overhead')return'oben';const x=wuerfel(b,nr),s=F.regler(stufeVon(b)).s;if(art==='slash')return x<.72?'unterarm':'doppel';return x<zw(.12,.5,s)?'wischen':x<zw(.9,.8,s)?'doppel':'unterarm'}
function welcherWeg(b,art,teil){if(teil&&!KOPF[teil]&&!/^[lr](s|ua|fa|h)$/.test(teil))return'bauch';const x=wuerfel(b,nr),s=F.regler(stufeVon(b)).s;if(art==='slash'||art==='overhead')return x<zw(.25,.6,s)?'rollen':x<zw(.75,.95,s)?'ducken':'lehnen';return x<zw(.4,.7,s)?'ducken':'lehnen'}
const merke=(b,e)=>{e.nr=++nr;e.t=jetzt();e.null=null;DA.set(b,e);return e};
// Die Faust fliegt los: bis = Sekunden bis zum Treffer
function plane(b,a,teil,art,bis,wie){nr++;return merke(b,{block:true,wie:wie||welcherBlock(b,art,teil),von:a,teil,bis})}
function kurz(b,a,teil,art,bis,wie){nr++;return merke(b,{wie:wie||'lehnen',von:a,teil,bis:Math.max(0,bis-.09),luft:true})}
function vorbei(b,a,teil,art,wie){nr++;let p=null;try{p=stelle(b,teil||'head')}catch(e){}return merke(b,{wie:wie||welcherWeg(b,art,teil),von:a,teil,bis:-.03/* der Kampf sagt es erst im Treffer, darum gleich mit Schwung */,pkt:p&&{x:p.x,y:p.y}})}
const schritt=b=>b.dodgeTimer>0?'seit':b.jumpTimer>0?'rueck':null;
{const B=M.blockContact,C=M.combatResponses,recht=(a,b)=>mensch(a)&&mensch(b)&&a!==b&&bloss(b),still=f=>{try{f()}catch(e){console.error('FS9 mitlesen:',e)}},bis=a=>(a.pendingStrike?a.pendingStrike.left:.15)/(M.combatStepRate||1.12);
 if(B&&B.plan){const o=B.plan,f=B.plan=function(a,b,ef){const r=o.apply(this,arguments);still(()=>{if(!recht(a,b)||!ef||['kick','shieldBash','groundFinish'].includes(a.technique))return;const e=DA.get(b);
   if(M.weapon(a).id==='fist'&&B.planned(b)&&ef.blockRoll!=null&&ef.blockRoll<(M.blockChanceNow?.(a,b,ef.w)||0))plane(b,a,ef.partId,a.technique,bis(a));
   else if(!b.down&&Math.hypot(a.x-b.x,a.y-b.y)>ef.range+(b.r||0)+13&&Math.hypot(a.x-b.x,a.y-b.y)<ef.range+(b.r||0)+34&&!(e&&jetzt()-e.t<.4))kurz(b,a,ef.partId,a.technique,bis(a))});return r};f._sf=o._sf}
 if(C&&C.evade){const o=C.evade;C.evade=function(a,b,fern){const r=o.apply(this,arguments);still(()=>{if(fern||!recht(a,b))return;const e=DA.get(b),st=a.pendingStrike?.ef?.partId||N.kern.von(a)?.nun.schlag?.stelle;if(e&&e.block&&e.von===a&&jetzt()-e.t<.35)return;const s=schritt(b),n=vorbei(b,a,st,a.swingKind,s);if(s&&e&&e.wie===s&&jetzt()-e.t<.4){/* der Ausweichschritt läuft schon: nur merken, wo er stand */e.pkt=n.pkt;e.von=a;DA.set(b,e)}});return r}}
 if(C&&C.block){const o=C.block;C.block=function(a,b,fern){const r=o.apply(this,arguments);still(()=>{if(fern||!recht(a,b)||M.weapon(a).id!=='fist')return;const e=DA.get(b);if(!(e&&e.block&&e.von===a&&jetzt()-e.t<.45))plane(b,a,N.kern.von(a)?.nun.schlag?.stelle,a.swingKind,0)});return r}}}

// Was läuft gerade? ms in den Schlüsselbildern, null = nichts. Die Zeit läuft mit der Bilduhr, damit nichts ruckt
function lage(z){const a=z.a,s=schritt(a);let e=DA.get(a);
 if(s&&!(e&&e.wie===s&&(e.null==null||z.t-e.null<.42)))e=merke(a,{wie:s,von:null,bis:0,richtung:s==='seit'?a.dodgeAngle:a.jumpAngle});if(!e)return null;
 const d=jetzt()-e.t;if(d<-.001||d>3){DA.delete(a);return null}if(e.null==null||e.null>z.t+.5||Math.abs(z.t-e.null-d)>.25)e.null=z.t-d;
 const T=z.treffer;if(T&&!T.geblockt&&!T.fern&&T.seit<d-.02&&!s)return null;      // danach getroffen: FS8
 const K=forme(e.wie,z.koennen?z.koennen.eigen:6),ms=(z.t-e.null-e.bis)*1000;return ms<K[K.length-1][0]?{e,K,ms,ende:K[K.length-1][0]}:null}
const haelt=(L,z)=>{let p=kurve(L.K,L.ms);const e=L.e;
 // Beim Seitschritt legt sich der Körper in die Richtung, in die er geht
 if(e.richtung!=null&&e.wie==='seit'){const g=Math.sin(Math.PI*kl(L.ms/300,0,1)),v=Math.cos(e.richtung)*(Math.cos(z.a.a||0)<0?-1:1);p.n+=.11*v*g;p.l+=3*v*g}return p};
const faust=z=>z.w.id==='fist'&&!z.a.surrendered&&!M.usableShield?.(z.a);
const TROTZ=['dodgeTimer','jumpTimer'];
zug('faust-abwehr',{rang:26,weich:.045,lauf:true,ellbogen:true,trotz:TROTZ,ziel:false,platz:true,
 gilt:z=>{if(!faust(z))return false;const L=z.fs9=lage(z);if(!L)return false;const s=z.schlag;if(s&&!schritt(z.a)&&(!s.traf||s.tT>L.e.null+L.e.bis+.01))return false;/* sein eigener Schlag hat das Ausweichen abgelöst */return L.e.nr},
 haltung:z=>F.fussfrei(haelt(z.fs9,z),z.abstand)});

// ══════ Mitten im eigenen Schlag ══════ Konter aus dem Ducken, Deckung mit der freien Hand
const innen=z=>{let b=null,g;for(const q of zuege.values()){const r=q.rang||0;if(r<10||r>24||N.kern.aus[q.id]||b&&(b.rang||0)>=r)continue;const h=q.gilt(z);if(h!==false&&h!=null){b=q;g=h}}return b&&{q:b,g}};
const KONTER=.42;      // so lange nach dem Ausweichen gilt ein eigener Schlag noch als Konter
zug('faust-mitten',{rang:25,weich:.09,lauf:true,ellbogen:true,versatz:z=>z.fs9i&&z.fs9i.q.versatz?z.fs9i.q.versatz(z):null,
 gilt:z=>{const s=z.schlag;if(!faust(z)||!s||s.nach>.3)return false;let L=lage(z);const e=DA.get(z.a);if(!e||e.null==null&&!L)return false;const vor=s.t0-e.null-e.bis;/* Sekunden vom Ausweichen bis zum Beginn des eigenen Schlags */
  if(e.block?!L:vor>KONTER||s.tT<e.null)return false;const I=innen(z);if(!I)return false;z.fs9i=I;z.fs9m={e,L,vor};const k=typeof I.g==='object'?I.g:{key:I.g};return{key:'m'+(k.key??1),links:!!k.links}},
 haltung:z=>{const p=z.fs9i.q.haltung(z);if(!p||p.t===undefined)return p;const{e,L,vor}=z.fs9m,s=z.schlag,o=Object.assign({},p),l=z.koennen?z.koennen.eigen:6,D=F.deckung(l),u=s.traf?1:1-kl(s.bis/s.gesamt,0,1);
  if(e.block){// Die freie Hand (o) geht vor die getroffene Stelle
   if(!L)return p;const ms=L.ms,g=ms<0?sanft((ms+130)/100):1-sanft((ms-90)/170),C=e.wie==='unten'?[17,-50]:e.wie==='oben'?[13,-73]:[15,-67],st=ms<0?0:Math.sin(Math.PI*kl(ms/170,0,1))*zw(1.2,.7,F.regler(l).s);o.o=[zw(p.o[0],C[0],g)-3*st,zw(p.o[1],C[1],g)];o.l=p.l-2.6*st;o.t=p.t+1.6*st+g;o.k=[p.k[0]+.03*g,p.k[1]-1.2*g,p.k[2]+2*g];return o}
  // Konter: der Körper bleibt unten, solange die Faust ausholt, und kommt mit ihr hoch. Der Könner wartet länger, der Anfänger steht schon wieder halb
  const K=forme(e.wie,l),tief=WEG[e.wie].tief,ms=(z.t-e.null-e.bis)*1000,E=kurve(K,vor>0?Math.min(ms,Math.max(tief,vor*1000)):ms),g=(1-sanft((u-zw(.3,.5,F.regler(l).s))/.46))*(vor>0?1:.75);if(!(g>0))return p;
  o.t=Math.min(20,p.t+(E.t-D.t)*g);for(const k of['l','n','x'])o[k]=p[k]+(E[k]-D[k])*g;o.k=p.k.map((v,i)=>v+(E.k[i]-D.k[i])*g);const d=(E.l-D.l)*g;o.m=[p.m[0]+d*.6,p.m[1]];o.o=[p.o[0]+d*.6,p.o[1]];return F.fussfrei(o,z.abstand)}});

// ══════ Klammern ══════ Stehen beide zu nah und hat gerade keiner etwas vor, hängen sie aneinander, Stirn an Stirn, die Arme umeinander. Nur Bild
const ENG=48,PAAR=new Map();let kampf=null;
const frei=a=>!a.down&&!a.g.dead&&!a.surrendered&&!(a.wind>0||a.swing>0||a.fallTimer>0||a.kneeTimer>0||a.stagger>0||a.stun>0||a.dodgeTimer>0||a.jumpTimer>0||a.kickTimer>0||a.netTimer>0||a.grabbedBy||a.rearFinish||a.moveSpeed>16);
function klammert(z){const a=z.a,b=M.s.battle;if(z.abstand>ENG+5||!frei(a)||z.hinten)return null;const g=b.actors.find(x=>x.id===(a.target.id||a.target));if(!g||!mensch(g)||!bloss(g)||!frei(g)||(g.target&&g.target.id||g.target)!==a.id)return null;
 if(kampf!==b){kampf=b;PAAR.clear()}const k=a.id<g.id?a.id+'|'+g.id:g.id+'|'+a.id;let p=PAAR.get(k);if(p&&z.t-p.t>.1)p=null;
 // Beginnt nur, wenn beide noch einen Augenblick Pause haben oder schon einen lang nichts tun, endet mit dem ersten Schlag
 if(!p)PAAR.set(k,p={seit:z.t,ab:null,nr:0});p.t=z.t;if(p.ab==null){if(z.abstand>ENG||!(Math.min(a.cool||0,g.cool||0)>.25||z.t-p.seit>.1))return null;p.ab=z.t;p.nr=++nr}return p}
zug('faust-klammern',{rang:4,weich:.17,lauf:false,ellbogen:true,ziel:false,platz:false,
 gilt:z=>{if(!faust(z)||z.schlag&&(!z.schlag.traf||z.schlag.nach<.16))return false;const p=z.fs9k=klammert(z);return p?p.nr:false},
 haltung:z=>{const p=z.fs9k,l=z.koennen?z.koennen.eigen:6,r=F.regler(l),h=kl(z.abstand/2,14,26),rechts=Math.cos(z.a.a||0)>=0?1:-1,w=z.t-p.ab,c=Math.sin(w*5.2)*rechts,b=Math.sin(w*8.3+(rechts>0?0:1.4));
  // Beide schieben, mal gewinnt der eine, mal der andere. Der Anfänger hängt schwer, der Könner steht breit und drückt mit den Beinen
  return F.fussfrei({t:zw(7,8.5,r.s)+b*.8,l:h-15+c*1.2,n:.03+c*.018,x:c*1.4-1,r:[8,0,0],f:[-15-2*r.s,0,.32+.08*b],m:[h+9+c*.6,-47+b*.8],o:[h+7,-40-b],k:[.16+.05*r.offen,1.5,3.4+b*.4],s:0},z.abstand)}});

// ══════ Wohin geht die Faust des anderen? ══════ Gerufen aus kern.js beim Zielen. g = gemalte Trefferstelle an v, a schlägt
function ziel(v,a,s,g){const e=DA.get(v);if(!e||e.von!==a||jetzt()-e.t>.7)return g;
 if(!e.block)return e.pkt&&s.traf?{x:e.pkt.x,y:e.pkt.y,dick:-1}:g;      // vorbei: durch die Stelle hindurch, an der er eben noch war
 const mitten=N.kern.von(v)?.nun.zug==='faust-mitten',sd=mitten&&v.fsHand!=='l'?'l':'r',S=BLOCK[e.wie],h=stelle(v,sd+'h'),u=stelle(v,sd+'fa');if(!h||!u)return g;const q=mitten||S.arm==='h'?.12:.55;return{x:zw(h.x,u.x,q),y:zw(h.y,u.y,q),dick:3}}
// Auf welchem Arm landet sie? Sagt ebenen.js, dass die Faust über diesem Arm liegt, bis sie wieder weg ist
function teil(a,s){const v=M.s.battle.actors.find(x=>x.id===s.wen),e=v&&DA.get(v);return e&&e.block&&e.von===a&&jetzt()-e.t<.7?(N.kern.von(v)?.nun.zug==='faust-mitten'&&v.fsHand!=='l'?'lfa':'rfa'):null}
N.abwehr={BLOCK,WEG,forme,plane,kurz,vorbei,ziel,teil,lage,von:a=>DA.get(a),vergiss:a=>DA.delete(a),PAAR};
})();
