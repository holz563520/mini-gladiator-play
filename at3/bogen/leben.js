// WAS DIE DATEI TUT: Leben auf dem Festplatz der Bogenturniere (BOGENTURNIER_FAHRPLAN.md, BS11): L4BOGEN.leben. Legt sich um jede Bühne (rings, orchard, village, taxman, drop, sieger), ohne deren Dateien zu ändern:
//   leben(A, art) → dieselbe Bühne mit Orontes am Rand, Vito mit den Verbänden von heute, 26 kleinen Szenen, der Hausmarotte der Stadt (zwölf), Publikum, das mitgeht, Dämmerung mit Fackeln und eigenem Spruchvorrat (sprache/bogen-leben-en.json)
//   leben.bereit = Versprechen (Texte und Figurenliste da) · leben.liste(art) alle Szenen · leben.stand(K) für Tests · leben.frei() Bilder freigeben (hängt an L4BOGEN.leuteFrei)
// Eine Regie: Die Szenen kommen in die vorhandene Regie aus buehne.js (W.regie), darum gilt für alle zusammen: höchstens zwei zugleich, keine zweimal in 62 Sekunden, beim Schuss ist Ruhe.
// Wer im Weg steht, wenn geschossen wird, geht zügig ab. Drunter und drüber: Die Leute stehen in der Fußlinie der Bühne (K.leute; bei taxman und drop über X.mann, bei sieger ganz vorn).
// Sprüche: Stapel leben über den ganzen Tag, keiner kommt wieder, bevor alle passenden dran waren; auch die alten Stapel der Bühnen (K.spruch) werden dafür behalten.
// Todestag: 1 = heute ist daheim ein eigener Mann gestorben: alle Witze über Tote schweigen (Feld [Text, 1], bei den alten Sprüchen der Bühnen das Muster TOD), Bestatter, Schweigeminute, Denkmal und Sarg bleiben weg.
//   2 = er ist hier auf dem Platz gestorben: gar kein Witz, nur schlichte Sätze (trauer), Köpfe gesenkt, Kerzen; Hund, Krähe und Wind dürfen bleiben.
// Woher: Ort, Marotte und Tote aus AT3BOGENUI.zustand().D.t, Vitos Treffer aus AT3BOGENUI.meldung().vito, Todestag daheim aus schatzDaten().trauertag. Auf Prüfseiten stattdessen K.vor {macke, vitoN, trauer}.
// Leistung: Bilder je Figur eigene Datei (tools/bs11-figuren.cjs), geladen wird nur, wer heute gebraucht wird, und erst nach dem Öffnen. Nur Bild: kein Spielstand, kein Spielzufall. Notausschalter ?bs11=0 (alles wie BS8), ?bs=0.
(function(root){
'use strict';
const D=root.document,B=root.L4BOGEN,SUCH=root.location&&root.location.search||'';if(!B||B.leben||/[?&]bs11=0(?![0-9])/.test(SUCH))return;
const SRC=D.currentScript&&D.currentScript.src||'',BAS=SRC.replace(/[^/?#]*([?#].*)?$/,''),V=(SRC.match(/[?&]v=([^&#]+)/)||[])[1]||'',MIT=u=>BAS+u+(V?'?v='+V:'');
const W=B.werk,{R,leinwand,schatten,text,schild,pfahl,apfel,pfeil,hs,kl,sanft,halb,zf,zw,eins,warte,O,HZ,GELB,ROT}=W;
const holen=u=>fetch(MIT(u)).then(r=>{if(!r.ok)throw Error(u);return r.json()});
const TAG={spr:{},stapel:{},letzt:{},abend:0,q:'',heim:0,fragt:0};let TX=null,LJ=null,OJ=null;

// ══════ Figuren ══════ je Name ein Bildstreifen, gebaut wie in buehne.js
const ST={};let RUNDE=0,ZEIT=0;
// Im Speicher liegt je Figur nur die gepackte Datei und die Haltung, die gerade gebraucht wird (Grenze 12 MB): Jede Haltung wird bei Bedarf herausgeschnitten und nach sechs Sekunden Ruhe wieder vergessen. Bis sie da ist, steht die Figur in ihrer Ruhehaltung
function streifen(id,P,e){const b=(p,i)=>{const A=P[p]||P.steht||P.fest;return A[((i|0)%A.length+A.length)%A.length]},ruhe=P.steht?'steht':'fest',q=p=>P[p]?p:ruhe;
 return{id,posen:P,hat:p=>!!P[p],n:p=>P[q(p)].length,bild:b,kopf(p,i,li){const z=b(p,i);return{x:li?-z[6]:z[6],y:z[7]}},mal(g,p,i,x,y,li){let h=haltung(e,q(p));if(!h){h=haltung(e,ruhe);p=ruhe;if(!h)return}const A=P[q(p)],k=((i|0)%A.length+A.length)%A.length,z=A[k],im=h[k],X=halb(x),Y=halb(y);if(li){g.save();g.translate(X,Y);g.scale(-1,1);g.drawImage(im,-z[4]/2,-z[5]/2,z[2]/2,z[3]/2);g.restore()}else g.drawImage(im,X-z[4]/2,Y-z[5]/2,z[2]/2,z[3]/2)}}}
function haltung(e,p){const h=e.da[p];if(h){h.t=ZEIT;return h.b}if(e.blob)schneide(e,p);return null}
// Dieselben Bilder einer Haltung nur einmal; das ganze Blatt ist nur während des Schneidens entpackt
function schneide(e,p){return e.laedt[p]||(e.laedt[p]=createImageBitmap(e.blob).then(im=>{if(!e.blob){im.close();return}const M=new Map,b=e.P[p].map(z=>{const k=z[0]+','+z[1];let c=M.get(k);if(!c){c=D.createElement('canvas');c.width=z[2];c.height=z[3];c.getContext('2d').drawImage(im,z[0],z[1],z[2],z[3],0,0,z[2],z[3]);M.set(k,c)}return c});im.close();e.da[p]={b,t:ZEIT,pixel:[...M.values()].reduce((n,c)=>n+c.width*c.height,0)};delete e.laedt[p]},x=>{delete e.laedt[p];console.warn('BS11 '+p+':',x&&x.message||x)}))}
const vergiss=h=>{for(const c of h.b)c.width=c.height=1};
function aufraeumen(){for(const n in ST){const e=ST[n];for(const p in e.da)if(ZEIT-e.da[p].t>6&&p!==e.ruhe){vergiss(e.da[p]);delete e.da[p]}}}
function hol(n){if(ST[n])return ST[n].p;const e=ST[n]={blob:null,f:null,da:{},laedt:{},get pixel(){let n=0;for(const p in this.da)n+=this.da[p].pixel;return n}},r0=RUNDE,vito=/^vito\d$/.test(n);
 return e.p=Promise.resolve(vito?OJ||(OJ=holen('leute/originale.json').catch(x=>{OJ=null;throw x})):LJ).then(J=>fetch(MIT('leute/'+J.bild[n])).then(r=>{if(!r.ok)throw Error(n);return r.blob()}).then(bl=>{if(r0!==RUNDE||ST[n]!==e)return null;const P=Object.assign({},J.figuren[n]);if(vito)P.zaehlt=P.m1;e.P=P;e.blob=bl;e.ruhe=P.steht?'steht':'fest';return schneide(e,e.ruhe).then(()=>ST[n]===e?e.f=streifen(n,P,e):null)})).catch(x=>{if(ST[n]===e)delete ST[n];console.warn('BS11 '+n+':',x&&x.message||x);return null})}
const weg=n=>{const e=ST[n];if(!e)return;for(const p in e.da)vergiss(e.da[p]);e.da={};e.blob=null;delete ST[n]};
function frei(){GESIEBT=null;RUNDE++;for(const n in ST)weg(n)}
// Ding auf dem Platz: vorgezeichnetes Bild, dazu was sich bewegt; steht wie eine Figur in der Fußlinie
function ding(b,h,mal,lebt){const c=leinwand(b,h,mal);return{id:'ding',c,hat:()=>true,n:()=>1,kopf:()=>({x:0,y:-h}),mal(g,p,i,x,y){if(!c.width)return;g.drawImage(c,halb(x-b/2),halb(y-h),b,h);if(lebt)lebt(g,x,y)}}}

// ══════ Lage ══════
const ui=()=>{try{const z=root.AT3BOGENUI&&root.AT3BOGENUI.zustand();return z&&z.D||null}catch(e){return null}};
function lage(K){const d=ui(),t=d&&(d.t||d.plan)||{},v=K.vor||{};let vn=v.vitoN;if(vn==null)try{vn=root.AT3BOGENUI.meldung().vito||0}catch(e){vn=0}
 return{macke:v.macke!=null?v.macke:t.macke!=null?t.macke:-1,ort:t.ort||v.ort||'town',tote:d&&d.t&&d.t.tote||v.tote||[],vito:'vito'+Math.floor(vn%10/2),q:t.q||t.tag||''}}
// Ist heute daheim einer gestorben? Einmal je geöffneter Seite gefragt
function fragHeim(){const z=root.AT3SPIEL,k=z&&z.kern&&z.kern();if(!k||!k.schatzDaten||Date.now()-TAG.fragt<3000)return;TAG.fragt=Date.now();k.schatzDaten().then(d=>{TAG.heim=d&&d.trauertag?1:0},()=>{})}
const trauer=K=>K.still||K.ernst||K.L&&K.L.lage.tote.length||K.vor.trauer===2?2:TAG.heim||K.vor.trauer===1?1:0;
// Alte Sprüche der Bühnen, die von Toten, Särgen oder Verflossenen handeln (tests/at3-bs11.cjs druckt, was das Muster trifft)
const TOD=/\b(dead|die[ds]?|dying|death|kill(?:ed)?|coffin|box|grave|bur(?:y|ied)|next of kin|late husband|husbands?|widow|stiller|stood (?:stiller|very)|in the end|last words?|mourning|ghost|corpse|undertaker|funeral|assistants|victim|branch|posture|it will not last|had them too|for the stain|men spare|spare men|big hat|did this once|bearers?|alive|breathes|one size|like my husbands|optimists|nearly everybody|at a discount|titus|gus|yesterday’s heroes|make a man|used by people)\b/i;
// Was The Orchard aufs Blatt schreibt (Quintus an der Bude), läuft nicht über Sprechblasen: Am Todestag kommen die Witze über Tote aus den Listen der Bühne heraus, danach stehen sie wieder drin
let GESIEBT=null;function siebe(K,an){an=!!an;if(!!GESIEBT===an)return;if(an){GESIEBT=[];for(const g of['quintus','spricht','ruf']){const o=B.T(g);for(const k in o||{})if(Array.isArray(o[k])){const gut=o[k].filter(t=>!TOD.test(t));if(gut.length&&gut.length<o[k].length){GESIEBT.push([o,k,o[k]]);o[k]=gut}}}}else{for(const[o,k,A]of GESIEBT)o[k]=A;GESIEBT=null}delete TAG.spr.orchard;if(K.art==='orchard')K.spruch={}}
const passt=(x,tr)=>!(tr&&Array.isArray(x)&&x[1]);
function zieh(K,k){const A=TX&&TX[k],tr=trauer(K);if(!A)return'';if(tr===2&&k!=='trauer')return'';const gut=A.map((_,i)=>i).filter(i=>passt(A[i],tr));if(!gut.length)return'';let m=TAG.stapel[k]||(TAG.stapel[k]=[]),i=m.findIndex(q=>gut.includes(q));
 if(i<0){m=TAG.stapel[k]=m.concat(gut.map(q=>[zf(),q]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]));i=m.findIndex(q=>gut.includes(q));if(gut.length>1&&m[i]===TAG.letzt[k]){m.push(m.splice(i,1)[0]);i=m.findIndex(q=>gut.includes(q))}}
 const n=m.splice(i,1)[0];TAG.letzt[k]=n;const x=A[n];return(Array.isArray(x)?x[0]:x).split('{ort}').join(K.L.lage.ort).split('{m}').join(String(K.L.lage.tote[0]||'He').split(' ')[0])}
const kopf=a=>{const h=a.f.kopf(a.p||a.ruhe||'steht',a.i||0,a.li);return[a.x+h.x,a.y+h.y-9]};
const sprich=(K,a,k,o)=>{if(!a)return'';const t=zieh(K,k);if(t){K.L.eigen=1;K.sag(a.n||k,t,()=>kopf(a),0,Object.assign({laut:trauer(K)===2?1:0},o));K.L.eigen=0;K.L.gesagt.push([k,t]);if(K.L.gesagt.length>400)K.L.gesagt.shift()}return t};

// ══════ Wo was steht ══════ o Orontes [x, y, Blick links] · v Vito · m Ding der Marotte · f Figur dazu · bahn: Wege quer übers Bild [Fußlinie, links offen, rechts zu bei x] · rund: Blickpunkte, wenn niemand spielt
const WO={
 orchard:{o:[556,199,0],v:null,m:[440,199],f:[478,200],bahn:[[213,1,690],[349,1,0]],rund:[[655,210],[520,190],[600,280],[430,280],[500,190],[300,220]]},
 hoch:{o:[50,216,0],v:[118,214,1],m:[140,262],f:[62,260],bahn:[[279,1,0]],rund:[[100,250],[100,210],[100,300]]},
 quer:{o:[200,64,0],v:[234,64,1],m:null,f:null,bahn:[],rund:[]},
 village:{o:[62,692,0],v:[190,662,1],m:[256,680],f:[278,684],bahn:[[684,1,0]],rund:[[150,680],[202,670],[110,680],[150,560]]},
 taxman:{o:[106,124,1],v:[158,125,1],m:[96,330],f:[122,333],bahn:[[121,1,158],[347,1,0]],rund:[[98,150],[98,310],[150,150],[140,320]]},
 drop:{o:[208,370,1],v:[254,362,1],m:[102,356],f:[76,361],bahn:[[352,1,0]],rund:[[150,108],[150,330],[150,350],[150,200]]},
 sieger:{o:null,v:null,m:null,f:null,bahn:[[243,1,0]],rund:[]}};
const wo=K=>K.art==='rings'?WO[K.lay&&K.lay.n||'hoch']:WO[K.art];
function bahn(K){const s=K.schau();let b=null;for(const q of wo(K).bahn)if(q[0]>s.y+44&&q[0]<s.y+s.h+3&&(!b||q[0]>b[0]))b=q;if(!b)return null;const l=s.x-24,zuR=b[2]&&s.x+s.b+24>b[2],r=zuR?b[2]:s.x+s.b+24;return r-l<110?null:{y:b[0],l,r,zuR,m:(Math.max(l,s.x)+Math.min(r,s.x+s.b))/2}}

// ══════ Leute dieser Datei ══════
function neu(K,n,f,x,y,o){const a=Object.assign({n:'lb_'+n,f,x,y,p:null,i:0,ph:zf()*9,li:false,ruhe:f.hat('steht')?'steht':'fest',lb:n},o);K.L.a[n]=a;if(eigenLeute(K))K.leute[a.n]=a;return a}
const eigenLeute=K=>K.art==='orchard'||K.art==='rings'||K.art==='village';
function fort(K,n){const a=K.L.a[n];delete K.L.a[n];if(a&&K.leute&&K.leute[a.n]===a)delete K.leute[a.n]}
function*gehe(K,a,x,v,p){a.li=x<a.x;a.p=p||'geht';const s=a.x,w=Math.abs(x-s),d=w/v;let u=0;while(u<d){u+=yield;a.x=s+(x-s)*Math.min(1,u/d);a.i=(u*v/6.5|0)%8}a.x=x;a.p=null;a.i=0}
function*pose(a,p,s,tk){if(!a.f.hat(p))return;a.p=p;const n=a.f.n(p);let u=0;while(u<s){u+=yield;a.i=(u/(tk||.35)|0)%n}a.p=null;a.i=0}
function*folge(a,p,tk,mal){const n=a.f.n(p);a.p=p;for(let k=0;k<n*(mal||1);k++){a.i=k%n;yield*warte(tk||.4)}a.p=null;a.i=0}
// Auftritt: kommt von links (oder rechts), spielt, geht weiter. Wird abgebrochen (Schuss), geht er zügig ab
function auftritt(namen,spiel,o){o=o||{};return function*(K){const b=bahn(K),L=K.L;if(!b)return;const F=[];for(const n of namen){const f=ST[n]&&ST[n].f;if(!f||L.a[n])return;F.push(f)}
  const li=!b.zuR&&zf()<.5,A=F.map((f,i)=>neu(K,namen[i],f,(li?b.r+i*34:b.l-i*34),b.y+(o.dy||0),{li}));let fertig=false;
  const ab=(v)=>K.lauf(function*(){const links=A[0].li||b.zuR;yield*alle(A.map((a,i)=>gehe(K,a,links?K.schau().x-26-i*34:K.schau().x+K.schau().b+26+i*34,v,o.gang)));namen.forEach(n=>fort(K,n))});
  try{yield*spiel(K,A,b,li);fertig=true}finally{if(!K.zu)ab(fertig?o.v||34:78);else namen.forEach(n=>fort(K,n))}}}
function*alle(G){const an=G.slice();let dt=0;for(let first=1;an.length;){for(let i=an.length-1;i>=0;i--)if((first?an[i].next():an[i].next(dt)).done)an.splice(i,1);first=0;if(an.length)dt=yield}}
const gaeste=K=>{const L=K.leute||{},s=K.schau();return Object.values(L).filter(a=>a&&a.gast&&!a.weg&&a.x>s.x+6&&a.x<s.x+s.b-6&&a.y-34>s.y&&a.y-34<s.y+s.h)};
const gastPose=(K,a,p,s,tk)=>{if(!a||!a.f.hat(p))return;a.p=p;a.i=0;a.bis=K.t+s;a.takt=tk||0};
const einer=K=>{const G=gaeste(K);return G.length?eins(G):null};
const da=(K,a)=>a&&!a.weg&&K.drin(a.x,a.y-34,-4);
const vito=K=>K.art==='orchard'?K.leute.vitoRand&&!K.leute.vitoRand.weg&&/^vito\d$/.test(K.leute.vitoRand.f.id)?K.leute.vitoRand:null:K.L.a.vito;
const spezPool=K=>({orchard:'gast.orchard',rings:'gast.rings',village:'gast.village',taxman:'gast.taxman',drop:'gast.drop'}[K.art]||'gast');
const noten=(K,x,y,n)=>{for(let i=0;i<(n||1);i++)K.teil({x,y,vx:zw(6,20),vy:zw(-22,-12),g:0,weh:16,leb:zw(1.1,1.7),mal:(g,p)=>{const q=p.x*3|0;R(g,p.x-.5,p.y-6.5,2,7,O);R(g,p.x,p.y-6,1,6,'#f6ecd0');R(g,p.x-2.5,p.y-1.5,4,3,O);R(g,p.x-2,p.y-1,3,2,'#f6ecd0');if(q&1){R(g,p.x+1,p.y-6.5,3,2.5,O);R(g,p.x+1,p.y-6,2.5,1.5,'#f6ecd0')}}})};
const zzz=(K,x,y)=>K.teil({x,y,vx:5,vy:-11,g:0,weh:10,leb:1.7,mal:(g,p)=>{const s=1.5+p.t*1.6;for(const[a,b,w,h]of[[0,0,s*2,1],[0,s*1.6,s*2,1]]){R(g,p.x+a-.5,p.y+b-.5,w+1,h+1,O)}for(let i=0;i<=s*1.6;i+=.5)R(g,p.x+s*2-1-i*1.1,p.y+i,1,.5,'#f6ecd0');R(g,p.x,p.y,s*2,1,'#f6ecd0');R(g,p.x,p.y+s*1.6,s*2,1,'#f6ecd0')}});
const hutMalen=(g,x,y,c)=>{R(g,x-6.5,y-2,13,3,O);R(g,x-6,y-1.5,12,1.5,c);R(g,x-4,y-5,8,3.5,O);R(g,x-3.5,y-4.5,7,3,c);R(g,x-3.5,y-2.5,7,.5,'#3a2616')};
const pasteteMalen=(g,x,y)=>{R(g,x-3,y-4.5,6,4.5,O);R(g,x-2.5,y-4,5,3.5,'#c98a3e');R(g,x-2.5,y-4,5,1,'#e8b862');R(g,x-2,y-1.5,4,1,'#8a5a24')};
const muenzeMalen=(g,x,y)=>{R(g,x-2,y-2,4,4,O);R(g,x-1.5,y-1.5,3,3,'#f0c23e');R(g,x-1.5,y-1.5,1,3,'#fbe7a4')};
const sitz=(K,a)=>Math.max(a.y+6,K.schau().y);

// ══════ Szenen ══════ [Name, Art (nie zwei derselben zugleich), Ablauf, Bedingung, tot = Witz über Tote]
const mitte=K=>K.schau();
const S=(n,art,f,wenn,tot)=>({n,art,f,wenn,tot,ruhig:/^still-/.test(n)});
const oro=K=>da(K,K.L.a.oro)?K.L.a.oro:null,hatBahn=(...n)=>K=>!!bahn(K)&&n.every(q=>ST[q]&&ST[q].f&&!K.L.a[q]);
const quin=K=>K.art==='sieger'?null:da(K,K.leute.quintus)?K.leute.quintus:null;
const paar=K=>{const G=gaeste(K).sort((a,b)=>a.x-b.x);if(G.length<2)return null;const i=Math.floor(zf()*(G.length-1));return[G[i],G[i+1]]};
const EIGEN=[
 S('pasteten','verk',auftritt(['verk'],function*(K,[a],b){yield*gehe(K,a,b.m+zw(-20,10),30);sprich(K,a,'verk');yield*pose(a,'ruft',2.4,.4);const g=einer(K);if(g&&g.p==null)gastPose(K,g,'lacht',1.2);yield*pose(a,'steht',1,.5)}),hatBahn('verk')),
 S('pastete-faellt','verk',auftritt(['verk'],function*(K,[a],b){yield*gehe(K,a,b.m,38);const r=a.li?-1:1;let p={};K.teil(p={x:a.x+r*16,y:a.y-32,vx:r*26,vy:-52,boden:a.y+1,hops:2,leb:9,bleibt:1,mal:(g,q)=>{if(!p.weg)pasteteMalen(g,q.x,q.y)}});p=K.teile[K.teile.length-1];yield*pose(a,'schreck',1.3,.5);a.p='steht';for(let i=0;i<4;i++){a.li=!a.li;yield*warte(.35)}a.li=r<0;yield*gehe(K,a,p.x-r*13,24);yield*pose(a,'bueckt',.8,.4);p.weg=1;p.leb=0;sprich(K,a,'verk.boden');yield*pose(a,'ruft',2.2,.6)}),hatBahn('verk')),
 S('apfel-rollt','verk',auftritt(['verk'],function*(K,[a],b,li){const r=li?-1:1;K.teil({x:a.x+r*46,y:b.y,g:0,vx:r*52,vy:0,leb:7,boden:b.y+99,mal:(g,q)=>{const h=Math.abs(Math.sin(q.t*6))*3;schatten(g,q.x,b.y+1,4,1.2,.25);apfel(g,q.x,b.y-3-h,3);R(g,q.x+Math.cos(q.t*12)*1.5,b.y-3-h+Math.sin(q.t*12)*1.5,.5,.5,'#fff')}});yield*warte(.5);sprich(K,a,'verk.apfel');yield*gehe(K,a,b.m+r*30,56)},{v:56}),hatBahn('verk')),
 S('bestatter-misst','best',auftritt(['best'],function*(K,[a],b){const g=einer(K);yield*gehe(K,a,g?kl(g.x-(a.li?-20:20),b.l+58,b.r-40):b.m,28);sprich(K,a,'best');yield*folge(a,'misst',.6);yield*folge(a,'quer',.6);if(g&&g.p==null){gastPose(K,g,'schreck',2.4);sprich(K,g,'best.opfer')}yield*pose(a,'schreibt',1.9,.25)}),hatBahn('best'),1),
 S('bestatter-karte','best',auftritt(['best'],function*(K,[a],b){yield*gehe(K,a,b.m+zw(-24,24),28);yield*folge(a,'neigt',.55);const r=a.li?-1:1;K.teil({x:a.x+r*12,y:a.y-30,vx:r*12,vy:-16,g:14,weh:18,leb:4,boden:a.y+2,bleibt:1,mal:(g,q)=>{R(g,q.x-3,q.y-2.5,6.5,4.5,O);R(g,q.x-2.5,q.y-2,5.5,3.5,'#e6dcc0');R(g,q.x-1.5,q.y-1,3.5,.5,'#7e2430')}});sprich(K,a,'best.karte');yield*pose(a,'steht',2.4,.5)}),hatBahn('best'),1),
 S('kapelle','musik',auftritt(['mus1','mus2'],function*(K,A,b,li){const r=li?-1:1;let n=0;const spiel=K.lauf(function*(){for(;;){yield*warte(.45);for(const a of A)if(K.L.a[a.lb]===a&&K.drin(a.x,a.y-40,0)&&n++%2===0)noten(K,a.x+r*12,a.y-50)}});try{yield*alle(A.map((a,i)=>gehe(K,a,b.m+r*(16-i*34),30)));const g=einer(K);if(g){gastPose(K,g,'schreck',2);sprich(K,g,'kapelle')}yield*alle(A.map(a=>pose(a,'spielt',2.6,.28)))}finally{K.halt(spiel)}},{v:32}),K=>hatBahn('mus1','mus2')(K)&&K.L.lage.macke!==2),
 S('orontes-frueher','oro',function*(K){const a=oro(K);if(!a)return;sprich(K,a,'oro');yield*pose(a,'redet',3.2,.3)},oro),
 S('orontes-schuetze','oro',function*(K){const a=oro(K);if(!a)return;sprich(K,a,'oro.schuetze');yield*pose(a,'zeigt',2.8,.6)},oro),
 S('orontes-klopft','oro',function*(K){const a=oro(K);if(!a)return;yield*pose(a,'klopft',1.2,.3);sprich(K,a,'oro.klopft');yield*pose(a,'klopft',2,.5)},oro),
 S('orontes-kraehe','oro',function*(K){const a=oro(K);if(!a)return;const s=a.li?1:-1,z=[a.x+s*13,a.y-48],k=K.L.vogel={x:z[0]+s*90,y:z[1]-60,li:s>0,p:0,fl:1};try{let u=0;const x0=k.x,y0=k.y;while(u<1.3){u+=yield;const q=sanft(u/1.3);k.x=x0+(z[0]-x0)*q;k.y=y0+(z[1]-y0)*q}k.fl=0;a.nick=K.t;yield*warte(.9);k.p=1;yield*warte(.4);k.p=0;sprich(K,a,'oro.kraehe');yield*pose(a,'steht',1.4,.5);k.p=2;yield*warte(.5);yield*pose(a,'redet',.9,.2);k.fl=1;k.li=s<0;u=0;while(u<1.2){u+=yield;k.x=z[0]+s*110*u;k.y=z[1]-70*u}}finally{K.L.vogel=null}},oro),
 S('orontes-brezel','oro',function*(K){const a=oro(K);if(!a)return;try{yield*pose(a,'klopft',.7,.35);K.L.brezel=1;yield*pose(a,'steht',.8,.5);sprich(K,a,'oro.brezel');yield*pose(a,'prueft',2.6,.6);yield*pose(a,'klopft',.7,.3);K.spritz(a.x+(a.li?-10:10),a.y-42,4,['#c98a3e','#8a5a24'],20,a.y)}finally{K.L.brezel=0}},oro),
 S('vito-zaehlt','vito',function*(K){const a=vito(K);sprich(K,a,'vito.zaehlt');yield*folge(a,'m1',.5,1)},K=>da(K,vito(K))),
 S('vito-summt','vito',function*(K){const a=vito(K);sprich(K,a,'vito.summt');for(let i=0;i<2;i++){noten(K,a.x+8,a.y-50);yield*folge(a,'m2',.2);noten(K,a.x+6,a.y-52)}},K=>da(K,vito(K))),
 S('vito-wickelt','vito',function*(K){const a=vito(K);sprich(K,a,'vito.wickelt');yield*folge(a,'m3',.34,2)},K=>da(K,vito(K))),
 S('vito-stufe','vito',function*(K){const a=vito(K),i=+a.f.id.slice(4);K.sag(a.n,TX['vito.stufe'][i],()=>kopf(a),0);yield*pose(a,i>2?'schmollt':'froh',2.6,.6)},K=>da(K,vito(K))),
 S('vito-apfel','vito',function*(K){const a=vito(K),h=a.f.kopf('fest',0,a.li),g=einer(K),x0=g?g.x:a.x-70,y0=g?g.y-44:a.y-90,z=[a.x+h.x,a.y+h.y-10];if(g)gastPose(K,g,'jubel',.7,.2);K.teil({x:x0,y:y0,g:0,leb:.7,mal:(c,q)=>{const u=q.t/.7;apfel(c,x0+(z[0]-x0)*u,y0+(z[1]-y0)*u-Math.sin(u*3.14)*26,3)}});yield*warte(.7);K.L.apfel=a;try{yield*pose(a,'duckt',1.3,.2);sprich(K,a,'vito.apfel');yield*pose(a,'fest',1.8,.45)}finally{K.L.apfel=null;K.teil({x:z[0],y:z[1],vx:14,vy:-20,boden:a.y+2,hops:2,leb:3,bleibt:1,mal:(c,q)=>apfel(c,q.x,q.y-2,3)})}yield*pose(a,'froh',.9,.3)},K=>da(K,vito(K))),
 S('hut-tausch','volk',function*(K){const P=paar(K);if(!P)return;const[a,b]=P,c=eins(['#c9a24a','#4f8a80','#a5302a','#6d4f92']);for(let i=0;i<3;i++){const[p,q]=i&1?[b,a]:[a,b],x0=p.x,x1=q.x,y0=p.y-50,y1=q.y-50;gastPose(K,p,'schreck',1);K.teil({x:x0,y:y0,g:0,leb:.8,mal:(g,o)=>{const u=o.t/.8;hutMalen(g,x0+(x1-x0)*u,y0+(y1-y0)*u-Math.sin(u*3.14)*22,c)}});yield*warte(.8);gastPose(K,q,'lacht',.7);if(i===0)sprich(K,q,'gast.hut');yield*warte(.5)}},paar),
 S('wette','volk',function*(K){const P=paar(K);if(!P)return;const[a,b]=P;sprich(K,a,'gast.wette');for(let i=0;i<5;i++){const[p,q]=i&1?[b,a]:[a,b],x0=p.x,x1=q.x,y0=p.y-28,y1=q.y-28;K.teil({x:x0,y:y0,g:0,leb:.55,mal:(g,o)=>{const u=o.t/.55;muenzeMalen(g,x0+(x1-x0)*u,y0+(y1-y0)*u-Math.sin(u*3.14)*16)}});gastPose(K,q,i===4?'schreck':'lacht',.55);yield*warte(.6)}K.teil({x:b.x,y:b.y-28,vx:20,vy:-30,boden:b.y+8,hops:3,leb:3,bleibt:1,mal:(g,q)=>muenzeMalen(g,q.x,q.y-1)});yield*warte(1)},paar),
 S('husten','volk',function*(K){const G=gaeste(K).sort((a,b)=>a.x-b.x).slice(0,4);for(const a of G){gastPose(K,a,'lacht',.45);sprich(K,a,'gast.husten',{s:.9});yield*warte(.65)}},K=>gaeste(K).length>1),
 S('schnarcher','volk',function*(K){const P=paar(K);if(!P)return;const[a,b]=P;let u=0,n=0;gastPose(K,a,'still',3.4);while(u<2.6){u+=yield;if(u>n*.8){n++;zzz(K,a.x+4,a.y-54)}}gastPose(K,b,'schreck',.7);a.x+=1;yield*warte(.1);a.x-=1;gastPose(K,a,'schreck',.9);sprich(K,a,'gast.schlaf');yield*warte(1.8)},paar),
 S('wespe','volk',function*(K){const G=gaeste(K).sort((a,b)=>a.x-b.x);if(!G.length)return;const w=K.L.wespe={x:G[0].x-30,y:G[0].y-56};try{let u=0;for(const a of G.slice(0,5)){const x0=w.x,y0=w.y;u=0;while(u<.7){u+=yield;const q=sanft(u/.7);w.x=x0+(a.x+6-x0)*q;w.y=y0+(a.y-50-y0)*q+Math.sin(u*22)*2.5}gastPose(K,a,'schreck',.8);a.dy=3;K.lauf(function*(){yield*warte(.4);a.dy=0})}sprich(K,G[Math.min(4,G.length-1)],'gast.wespe');u=0;while(u<1){u+=yield;w.x+=1.6;w.y-=1.1}}finally{K.L.wespe=null;for(const a of G)a.dy=0}},K=>gaeste(K).length>0),
 S('windstoss','wind',function*(K){const s=K.schau(),li=zf()<.5;for(let i=0;i<8;i++){K.teil({x:li?s.x+s.b+6:s.x-6,y:s.y+zw(.2,.8)*s.h,vx:(li?-1:1)*zw(70,110),vy:zw(-14,4),g:7,weh:40,leb:3.2,boden:1e9,mal:(g,q)=>{const k=Math.sin(q.t*9+i)>0;R(g,q.x-.5,q.y-.5,k?6:4,k?5:3,O);R(g,q.x,q.y,k?5:3,k?4:2,'#f0e6cc');if(k)R(g,q.x+1,q.y+1,3,.5,'#8a7a5a')}});yield*warte(.13)}const a=einer(K);if(a){gastPose(K,a,'schreck',1.4);sprich(K,a,'gast.wind')}yield*warte(1.4)}),
 S('irrlaeufer','pfeil',function*(K){const b=bahn(K),x=b.m+zw(-40,40),y=b.y+4,s=K.schau();let u=0;const f={x:0,y:0};K.L.irr=f;try{while(u<.5){u+=yield;const q=Math.min(1,u/.5);f.x=x-60*(1-q);f.y=s.y-10+(y-s.y+10)*q;f.a=1.2;f.z=0}K.spritz(x,y,6,['#d8b77c','#bd9759'],30,y+2);const G=gaeste(K);for(const a of G)if(a.p==null&&zf()<.7)gastPose(K,a,'schreck',.9);K.L.eigen=1;K.sag('fern',zieh(K,'fern.pfeil'),K.cx+s.b-14,s.y+40,{s:1.7});K.L.eigen=0;u=0;while(u<4){u+=yield;f.z=u<.7?Math.sin(u*60)*.15*(1-u/.7):0}}finally{K.L.irr=null}},bahn),
 S('quintus-platz','quintus',function*(K){const a=quin(K);sprich(K,a,'quintus.platz');yield*pose(a,'breit',2.2,.4);yield*pose(a,'zeigt',1.4,.5)},quin),
 S('quintus-warm','quintus',function*(K){const a=quin(K);yield*pose(a,'dreht',1.1,.25);sprich(K,a,'quintus.warm');yield*pose(a,'redet',2.6,.35)},quin),
 S('quintus-geld','quintus',function*(K){const a=quin(K);K.teil({x:a.x+8,y:a.y-26,vx:14,vy:-24,boden:a.y+3,hops:3,leb:4.4,bleibt:1,mal:(g,q)=>muenzeMalen(g,q.x,q.y-1)});yield*pose(a,'zeigt',.9,.4);sprich(K,a,'quintus.geld');yield*pose(a,'reibt',2.6,.18)},quin),
 S('sprechchor','volk',function*(K){const G=gaeste(K);sprich(K,eins(G),'gast.chor');for(let r=0;r<4;r++){for(const a of G)gastPose(K,a,'jubel',.42,.21);yield*warte(.62)}},K=>gaeste(K).length>1),
 S('gerede-fest','rede',function*(K){const a=einer(K);sprich(K,a,'gast');gastPose(K,a,'lacht',1.3);yield*warte(2.8)},einer),
 S('gerede-kunst','rede',function*(K){const a=einer(K);sprich(K,a,spezPool(K));gastPose(K,a,'lacht',1.1);yield*warte(2.8)},einer),
 S('fackeln-an','fackel',auftritt(['helf'],function*(K,[a],b){yield*gehe(K,a,b.m-12,30,'fackel');sprich(K,a,'abend.fackel');a.p='reckt';let u=0;while(u<2.2){const dt=yield;u+=dt;a.i=(u*3|0)&1;if(zf()<dt*9)K.teil({x:a.x+(a.li?-14:14),y:a.y-56,vx:zw(-10,10),vy:zw(-26,-8),g:-6,leb:.9,f:eins(['#f8d060','#e88a2a','#fff6d0']),b:1,h:1})}},{gang:'fackel',v:30}),K=>K.stunde>=18&&hatBahn('helf')(K)),
 S('motten','abend',function*(K){const a=einer(K);sprich(K,a,'abend.gast');if(a)gastPose(K,a,'lacht',1);yield*warte(3)},K=>K.stunde>=18.3&&einer(K)),
 S('still-kerze','still',function*(K){const G=gaeste(K);sprich(K,(K.L.kerzen===0&&quin(K))||eins(G.concat(vito(K)||[],oro(K)||[]))||{n:'c',f:K.crier&&K.crier.f,x:80,y:207,ruhe:'still'},'trauer',{s:4});K.L.kerzen=Math.min(7,(K.L.kerzen||0)+2);yield*warte(7)},K=>trauer(K)===2&&!K.ernst&&K.art!=='sieger')];

// ══════ Zwölf Hausmarotten ══════ was: Ding und Figur auf dem Platz · immer(K, dt): was dauernd läuft · szenen
const wer=(K,n)=>K.L.a[n],nahe=K=>{const m=K.L.a.ding||K.L.a.buerg||K.L.a.mus1||K.L.a.koch;return m&&K.drin(m.x,m.y-20,8)};
const sprichGast=(K,k)=>{const a=einer(K);if(a){sprich(K,a,k);if(a.p==null)gastPose(K,a,'lacht',1.2)}return a};
const M=(n,szenen,o)=>Object.assign({n,szenen},o);
const kiste=(g,x,y,b,h)=>{R(g,x-.5,y-h-.5,b+1,h+1,O);for(let k=0;k<b;k+=5){R(g,x+k,y-h,Math.min(4.5,b-k),h,HZ[1+(k/5&1)]);R(g,x+k,y-h,.5,h,HZ[0])}R(g,x,y-h,b,1,HZ[0]);R(g,x,y-1.5,b,1,HZ[3])};
const MACKEN=[
 M('schlaeft',[S('m-weckt','marotte',function*(K){const b=wer(K,'buerg'),a=einer(K);K.L.wach=0;if(a){gastPose(K,a,'jubel',.9,.2);sprich(K,a,'macke.0',{s:2})}yield*warte(1);for(const g of gaeste(K))gastPose(K,g,'still',2.2);if(b){b.p='wach';b.i=0;K.wackel=.15;sprich(K,b,'macke.0.buerg');yield*warte(2.2);b.p=null}},K=>wer(K,'buerg')||einer(K))],
  {leute:[['buerg',{ruhe:'schlaeft'}]],ding:()=>ding(56,34,g=>{pfahl(g,27,34,14);schild(g,['SHHH.','HE IS LAW'],28,2)}),immer(K){const b=wer(K,'buerg');if(b&&!b.p&&K.t>(K.L.zz||0)){K.L.zz=K.t+1.1;zzz(K,b.x+5,b.y-52)}}}),
 M('pokal',[S('m-pokal','marotte',function*(K){const b=wer(K,'buerg');if(b&&zf()<.6){sprichGast(K,'macke.1');yield*warte(1.6);K.L.faellt=K.t;K.teil({x:b.x-6,y:b.y-20,vx:-10,vy:-26,boden:b.y+2,hops:3,leb:2.4,bleibt:1,mal:(g,q)=>pokalMalen(g,q.x,q.y)});yield*pose(b,'zeigt',1.2,.6);sprich(K,b,'macke.1.buerg');yield*pose(b,'zeigt',1.2,.6);K.L.faellt=0;yield*pose(b,'winkt',1.4,.3)}else{sprichGast(K,'macke.1');yield*warte(2.6)}},einer)],
  {leute:[['buerg',{}]],ding:()=>ding(38,40,g=>{pfahl(g,18,40,14);R(g,3,3,32,27,O);R(g,3.5,3.5,31,26,'#e6d6a6');text(g,'MISSING',19.5,4,'#7e2430');pokalMalen(g,19,21);text(g,'1 CUP',19.5,21,'#2a1a0e');for(let i=0;i<5;i++)R(g,5+hs(i,3)*24,6+hs(i,4)*20,3,.5,'#c7b485')}),drauf(K,g){const b=wer(K,'buerg');if(b&&!K.L.faellt){const s=b.li?-1:1,x=b.x-s*9,y=b.y-22;R(g,x-2.5,y-3,3,6,O);R(g,x-2,y-2.5,2,5,'#f0c23e');R(g,x-1.5,y-1.5,1.5,3,'#6d2f7a');if((K.t%2.4)<.25){R(g,x-3,y-5,1,5,'#fff');R(g,x-5,y-3,5,1,'#fff')}}}}),
 M('ein-lied',[S('m-lied','marotte',function*(K){sprichGast(K,'macke.2');yield*warte(2.4);const a=wer(K,'mus2');if(a){K.L.stumm2=1;try{yield*warte(1.1);sprich(K,a,'macke.2.kapelle');yield*warte(1.6)}finally{K.L.stumm2=0}}},einer)],
  {leute:[['mus1',{}],['mus2',{dx:-30}]],ding:()=>ding(72,38,g=>{pfahl(g,35,38,18);schild(g,['TODAY: SONG','ENCORE: SONG'],36,2)}),immer(K){for(const n of['mus1','mus2']){const a=wer(K,n);if(!a)continue;a.ruhe=K.L.stumm2?'steht':'spielt';if(!K.L.stumm2&&K.t>(a.note||0)){a.note=K.t+zw(.7,1.2);noten(K,a.x+12,a.y-48)}}}}),
 M('kurzsichtig',[S('m-richter','marotte',function*(K){const r=K.leute.richter;if(da(K,r)){sprich(K,r,'macke.3.frage');yield*pose(r,'hebt',2,.4)}else sprichGast(K,'macke.3.vito');yield*warte(.6);const v=vito(K);if(da(K,v)){sprich(K,v,'macke.3.vito');yield*pose(v,'froh',2.4,.5)}},K=>da(K,K.leute.richter)||einer(K))],
  {ding:()=>ding(64,40,g=>{pfahl(g,31,40,14);schild(g,['JUDGE: THAT','WAY'],32,2,{g:'#a5342a',hell:'#d8604c',dunkel:'#7a201a',f:'#f6dcb0'});for(let i=0;i<14;i++)R(g,18+i*1.6,26,2,2,O);for(let i=0;i<4;i++)R(g,39+i,23.5+i,1.5,7-i*2,O)})}),
 M('schweigeminute',[S('m-stille','marotte',function*(K){const G=gaeste(K);K.L.sand=K.t;for(const a of G)gastPose(K,a,'still',3.6);const q=quin(K);if(q){q.p='still';q.i=0}yield*warte(3);if(q)q.p=null;sprichGast(K,zf()<.5?'macke.4.bricht':'macke.4');yield*warte(2.2)},einer,1)],
  {tot:1,ding:K=>ding(64,48,g=>{kiste(g,20,48,24,10);for(let i=0;i<20;i++){const b=i<10?9-i*.8:1+(i-10)*.8;R(g,32-b-.5,12+i,b*2+1,1,O);R(g,32-b,12+i,b*2,1,'#a8c4c0')}R(g,21,9.5,22,3,O);R(g,21.5,10,21,2,HZ[0]);R(g,21,32,22,3,O);R(g,21.5,32.5,21,2,HZ[1]);schild(g,'ONE MINUTE',32,35)},(g,x,y)=>{const u=K.L.sand?Math.min(1,(K.t-K.L.sand)/3):(K.t%12)/12,o=Math.round((1-u)*8),un=Math.round(u*8);for(let i=0;i<o;i++){const b=7.5-(8-o+i)*.8;R(g,x-b,y-35+(8-o)+i,b*2,1,'#e2c56a')}for(let i=0;i<un;i++){const b=8-i*.8;R(g,x-b,y-17-i,b*2,1,'#e2c56a')}R(g,x,y-27,.5,10-un,'#e2c56a')})}),
 M('suppe',[S('m-suppe','marotte',function*(K){const k=wer(K,'koch');sprichGast(K,'macke.5');yield*warte(1.4);if(k){k.p='kostet';k.i=0;yield*warte(.8);k.i=1;sprich(K,k,'macke.5.koch');yield*warte(1);k.i=2;yield*warte(1.2);k.p=null}},K=>wer(K,'koch')||einer(K))],
  {leute:[['koch',{ruhe:'ruehrt'}]],ding:K=>ding(60,46,g=>{g.translate(7,0);schatten(g,24,44,14,3);for(let i=0;i<3;i++){R(g,12+i*9,41+(i&1),10,3,O);R(g,12.5+i*9,41.5+(i&1),9,2,HZ[2])}R(g,10,20,28,20,O);R(g,11,21,26,18,'#3f4246');R(g,11,21,5,18,'#6b6e72');R(g,32,21,5,18,'#2a2c2f');R(g,8,18,32,4,O);R(g,9,18.5,30,2.5,'#8a8d92');R(g,12,19,24,1.5,'#7f9c3a');schild(g,'1ST PRIZE',23,2,{g:'#d8b04a',hell:'#f6dc86',dunkel:'#a88030'})},(g,x,y)=>{for(let i=0;i<4;i++){const u=(K.t*.7+i*.27)%1,r=1+u*1.8;R(g,x-8+i*5-r/2,y-27-u*2-r/2,r,r,u>.85?'#d8e88a':'#a5c24a')}for(let i=0;i<4;i++){const u=(K.t*.3+i/4)%1;g.globalAlpha=.55*(1-u);R(g,x-4+i*3+Math.sin(u*7+i)*4,y-30-u*24,2+u*4,1.5+u*2,'#c8d89a')}g.globalAlpha=1;const f=Math.sin(K.t*13);R(g,x-6,y-5,3,3,'#e88a2a');R(g,x+f,y-6,3,4,'#f8d060');R(g,x+6,y-4.5,3,2.5,'#c8501e');const b=Math.sin(K.t*.9)*5;R(g,x+3+b,y-28.5,4,2,O);R(g,x+3.5+b,y-28,3,1,'#c98a6a')})}),
 M('denkmal',[S('m-denkmal','marotte',function*(K){K.L.aufsatz=K.t;try{sprichGast(K,'macke.6');yield*warte(4)}finally{K.L.aufsatz=0}},K=>!!wer(K,'ding')&&einer(K),1)],
  {tot:1,bild:'statue',ding:K=>{const f=ST.statue.f;return ding(70,64,g=>{g.translate(12,0);kiste(g,9,64,28,11);R(g,8.5,53,29,2.5,'#cfccb8');R(g,9,55,28,8.5,'#a9a693');for(let i=0;i<16;i++)R(g,10+hs(i,1)*25,56+hs(i,2)*6,2,.5,i&1?'#8d8a7a':'#c0bdab');schild(g,'OUR FOUNDER',23,53);haltung(ST.statue,'steht')&&f.mal(g,'steht',0,21,53,false)},(g,x,y)=>{const u=K.L.aufsatz?K.t-K.L.aufsatz:-1,hx=x+2,hy=y-54;if(u>.3){const v=Math.min(1,(u-.3)/.5),b=v<1?-Math.sin(v*3.14)*14:0;apfel(g,hx-30*(1-v),hy+(1-v)*20+b,4);if(v===1){R(g,hx-2,hy-1,1,1,O);R(g,hx+1,hy-1,1,1,O);R(g,hx-1.5,hy+1.5,3,.5,O)}}else{const f=B.figur('kraehe');if(f)f.mal(g,'b',(K.t*.6|0)%5?0:1,hx,hy+4,(K.t/5|0)&1)}})}}),
 M('vettern',[S('m-vettern','marotte',function*(K){const G=gaeste(K).sort((a,b)=>a.x-b.x).slice(0,5);for(const a of G){gastPose(K,a,'jubel',.6,.3);sprich(K,a,'macke.7',{s:1.5});yield*warte(.9)}yield*warte(.6)},K=>gaeste(K).length>1)],
  {ding:()=>ding(64,44,g=>{g.translate(9,0);pfahl(g,21,44,14);schild(g,['FAMILY DAY.','AS USUAL.'],23,18);for(let i=0;i<4;i++){const x=5+i*10,c=['#b23c2a','#d8b04a','#3f6f9a','#5f8f42'][i];R(g,x-.5,3.5,8,9,O);R(g,x,4,7,8,'#e6d6a6');R(g,x+1.5,5,4,4,HAUT[i]);R(g,x+1.5,5,4,1,c);R(g,x+1,9,5,2.5,c);if(i<3)R(g,x+7.5,8,2.5,.5,O)}})}),
 M('glocke',[S('m-glocke','marotte',function*(K){const h=wer(K,'helf');if(h)yield*folge(h,'zieht',.32,3);K.L.dong=K.t+1.6;if(h&&zf()<.6)sprich(K,h,'macke.8.laeuter');else sprichGast(K,'macke.8');yield*warte(1.6);K.wackel=.35;K.sag('dong','DONG.',()=>{const d=wer(K,'ding');return d?[d.x,d.y-44]:[K.cx+60,K.cy+30]},0,{s:1.3});for(const a of gaeste(K))if(zf()<.6)gastPose(K,a,'schreck',.9);yield*warte(1.6)},K=>wer(K,'ding')||einer(K))],
  {leute:[['helf',{}]],ding:K=>ding(56,60,g=>{g.translate(8,0);pfahl(g,6,60,50,3);pfahl(g,31,60,50,3);R(g,3,8,34,4.5,O);R(g,3.5,8.5,33,3.5,HZ[0]);for(let i=0;i<9;i++)R(g,1+i*4.2,3+Math.abs(i-4)*1.1,5,5,O);for(let i=0;i<9;i++)R(g,1.5+i*4.2,3.5+Math.abs(i-4)*1.1,4,4,i&1?'#a5342a':'#8a2a20');schild(g,'NOON-ISH',20,44)},(g,x,y)=>{const d=K.L.dong,u=d&&K.t>d?K.t-d:9,w=u<2?Math.sin(u*9)*5*(1-u/2):Math.sin(K.t*1.1)*.5;for(let j=0;j<14;j++){const b=2.5+(j>9?5:j*.45),s=w*j/14;R(g,x-b+s-.5,y-47+j,b*2+1,1,O)}for(let j=0;j<13;j++){const b=2.5+(j>9?5:j*.45),s=w*j/14;R(g,x-b+s,y-46.5+j,b*2,1,j%5===4?'#8a6420':'#c9982c');R(g,x-b+s,y-46.5+j,1.5,1,'#f0cc5a')}R(g,x-1+w*1.3,y-33,2.5,3,O);if(u<1)for(let i=0;i<2;i++){const r=10+u*20+i*6;R(g,x-r,y-42,1,5,'#fff6d0');R(g,x+r,y-42,1,5,'#fff6d0')}})}),
 M('hutverbot',[S('m-hut','marotte',function*(K){const h=wer(K,'helf'),a=einer(K);if(h){sprich(K,h,'macke.9.helfer');h.p='hakt';h.i=0;yield*warte(.7);h.i=1}if(a){const x0=a.x,y0=a.y-50,z=wer(K,'ding'),x1=z?z.x:x0+60,y1=z?z.y-40:y0-60;gastPose(K,a,'schreck',2);K.teil({x:x0,y:y0,g:0,leb:1.1,mal:(g,o)=>{const u=o.t/1.1;hutMalen(g,x0+(x1-x0)*u,y0+(y1-y0)*u-Math.sin(u*3.14)*30,'#c9a24a')}});yield*warte(1.1);K.L.huete=Math.min(4,(K.L.huete||0)+1);sprich(K,a,'macke.9')}yield*warte(1.8);if(h)h.p=null},einer)],
  {leute:[['helf',{}]],ding:K=>ding(56,60,g=>{g.translate(8,0);pfahl(g,18,60,54,3);schild(g,'NO HATS',20,44,{g:'#a5342a',hell:'#d8604c',dunkel:'#7a201a',f:'#f6dcb0'});[['#4f8a80',10],['#a5302a',18],['#c9a24a',26],['#6d4f92',34],['#5d7a3a',41]].forEach((q,i)=>{hutMalen(g,20+(i&1?5:-5),q[1],q[0]);pfeil(g,20+(i&1?5:-5),q[1]-3,i&1?2.9:.2,9,{st:1,f:i&1?ROT:GELB})})},(g,x,y)=>{for(let i=0;i<(K.L.huete||0);i++)hutMalen(g,x+(i&1?1:-1),y-55-i*4,['#c9a24a','#4f8a80','#a5302a','#c9a24a'][i])})}),
 M('bestatter',[S('m-goenner','marotte',function*(K){const b=wer(K,'best');sprichGast(K,'macke.10');yield*warte(1.8);if(b){sprich(K,b,'macke.10.best');yield*folge(b,'neigt',.6,2)}},K=>wer(K,'best')||einer(K),1)],
  {tot:1,leute:[['best',{}]],ding:()=>ding(48,54,g=>{pfahl(g,3,54,48,3);pfahl(g,42,54,48,3);R(g,5,5,38,24,O);for(let j=0;j<23;j++)R(g,5.5,5.5+j,37,1,j%7===6?'#1b1720':'#2b2533');R(g,5.5,5.5,37,1,'#d8b04a');R(g,5.5,27.5,37,1,'#d8b04a');text(g,'MORTIS',24.5,7,'#f3dfa8');text(g,'& SONS',24.5,14,'#f3dfa8');text(g,'WE WAIT.',24.5,21,'#c9a0a0');for(let i=0;i<9;i++)R(g,6+i*4.2,29,3,2+(i&1)*2,'#d8b04a')})}),
 M('regen',[S('m-regen','marotte',function*(K){sprichGast(K,'macke.11');yield*warte(3)},einer)],
  {ding:K=>ding(56,34,g=>{g.translate(11,0);schatten(g,17,32,11,2.5);R(g,7,12,20,21,O);R(g,7.5,12.5,19,20,'#6f4826');R(g,7.5,12.5,4,20,'#8a5e34');R(g,22,12.5,4.5,20,'#523418');R(g,7.5,17,19,1.5,'#55585e');R(g,7.5,27,19,1.5,'#55585e');R(g,7,11,20,3,O);R(g,8,11.5,18,2,'#6d94a8');schild(g,'DRY WELL',17,18)},(g,x,y)=>{for(let i=0;i<4;i++){const u=(K.t*1.6+i*.25)%1;R(g,x-9.5+i*6,y-21+u*20,1,3,'#9cc4dc')}}),regen:1})];
const HAUT=['#dba57e','#b98560','#e6c3a2','#c98a5e'];
function pokalMalen(g,x,y){R(g,x-5,y-12,10,7,O);R(g,x-4.5,y-11.5,9,6,'#e8bd48');R(g,x-4.5,y-11.5,2.5,6,'#fbe7a4');R(g,x-7,y-11,2.5,5,O);R(g,x-6.5,y-10.5,1,3.5,'#f0c23e');R(g,x+4.5,y-11,2.5,5,O);R(g,x+5.5,y-10.5,1,3.5,'#b98a20');R(g,x-1.5,y-5.5,3,4,O);R(g,x-1,y-5.5,2,3.5,'#c9982c');R(g,x-4,y-2.5,8,2.5,O);R(g,x-3.5,y-2,7,1.5,'#c9982c')}
const macke=K=>{const m=MACKEN[K.L.lage.macke];return m&&!(trauer(K)&&m.tot)&&trauer(K)<2?m:null};

// ══════ Regie ══════ die vorhandene, mit den Szenen von hier dazu
const RUHIG=/^(kraehe|hund|apfel-faellt|stroh$|wind$|still-)/,TOTALT=/^(sarg-auf|quintus-misst|traeger-redet|witwe-winkt)$/;
const erlaubt=(K,d)=>{const t=trauer(K);return t===2?RUHIG.test(d.n):!(t&&(d.tot||TOTALT.test(d.n)))};
const mitWenn=(d,K)=>({n:d.n,art:d.art,get x(){return K.schau().x+K.schau().b/2},get y(){return K.schau().y+K.schau().h/2},f:function*(k){/* seit der Auswahl kann der Blick gewandert sein */if(!d.wenn||d.wenn(k))yield*d.f(k)},wenn:k=>erlaubt(k,d)&&!!k.L&&(!d.wenn||!!d.wenn(k))});
function szenen(K){const m=MACKEN[K.L.lage.macke];return EIGEN.concat(m?m.szenen:[]).map(d=>mitWenn(d,K))}
const regie0=W.regie;W.regie=(K,DEFS,o)=>{if(!K.L)return regie0(K,DEFS,o);return regie0(K,DEFS.map(d=>Object.assign({},d,{wenn:k=>erlaubt(k,d)&&(!d.wenn||d.wenn(k))})).concat(szenen(K)),o)};

// ══════ Aufbau und Takt ══════
function start(K){const L=K.L,P=wo(K),t=trauer(K);L.kerzen=0;const N=K.art==='sieger'?[]:['orontes'],m=macke(K);if(m){for(const q of m.leute||[])N.push(q[0]);if(m.bild)N.push(m.bild)}if(K.art!=='sieger')N.push(L.lage.vito);
 for(const n in ST)if(!N.includes(n))weg(n);      // was die letzte Bühne brauchte und diese nicht
 // Einer nach dem anderen, damit kein Bild hängt
 [...new Set(N)].reduce((p,n)=>p.then(()=>K.zu?null:hol(n)),Promise.resolve()).then(()=>{if(!K.zu){L.da=1;L.lay=null;L.standig=N}})}
// Wer vorbeikommt, wechselt: Immer nur eine Truppe liegt im Speicher, die nächste kommt, wenn die alte vom Platz ist (Grenze 12 MB)
const TRUPPEN=[['verk'],['mus1','mus2'],['best'],['helf']];
function truppe(K){const L=K.L;if(!L.da||L.holt||K.t<(L.wechsel||0)||!wo(K).bahn.length)return;const alt=L.truppe||[];if(alt.some(n=>L.a[n]&&!L.standig.includes(n)))return;
 const t=trauer(K);if(t===2)return;let T=null;for(let k=0;k<4&&!T;k++){L.ti=((L.ti==null?(K.stunde>=18?2:TAG.ti||0):L.ti)+1)%4;const q=TRUPPEN[L.ti];if(q[0]==='best'&&t||q[0]==='helf'&&K.stunde<18)continue;T=q}
 if(!T)return;TAG.ti=L.ti;for(const n of alt)if(!T.includes(n)&&!L.standig.includes(n))weg(n);L.truppe=T;L.holt=1;T.reduce((p,n)=>p.then(()=>K.zu?null:hol(n)),Promise.resolve()).then(()=>{L.holt=0;L.wechsel=K.t+zw(15,20)})}
function stelle(K){const L=K.L,P=wo(K),m=macke(K);if(!L.da||!K.leute||K.art==='rings'&&!K.lay)return;const lay=(K.lay&&K.lay.n||'-')+(m?m.n:'')+trauer(K);
 if(L.lay===lay)return;L.lay=lay;for(const n of['oro','vito','ding','buerg','koch'])fort(K,n);if(L.lage.macke===2){fort(K,'mus1');fort(K,'mus2')}if(L.lage.macke===8||L.lage.macke===9)fort(K,'helf');if(L.lage.macke===10)fort(K,'best');if(L.dg){L.dg.c.width=1;L.dg=null}
 if(P.o&&ST.orontes&&ST.orontes.f)neu(K,'oro',ST.orontes.f,P.o[0],P.o[1],{li:!!P.o[2]});const vf=ST[L.lage.vito]&&ST[L.lage.vito].f;if(vf){if(P.v)neu(K,'vito',vf,P.v[0],P.v[1],{li:!!P.v[2]});if(K.art==='orchard'&&K.leute.vitoRand)K.leute.vitoRand.f=vf}
 if(m&&P.m){if(m.ding&&(!m.bild||ST[m.bild]&&ST[m.bild].f)){L.dg=m.ding(K);neu(K,'ding',L.dg,P.m[0],P.m[1],{breit:13})}for(const q of m.leute||[]){const f=ST[q[0]]&&ST[q[0]].f;if(f)neu(K,q[0],f,P.f[0]+(q[1].dx||0),P.f[1],Object.assign({li:P.f[0]>P.m[0]&&K.art==='village'},q[1]))}}}
// Schützen dieser Bühne: Zieht einer, hält der Platz die Luft an; lässt er los, geht er mit
const schuetzen=K=>K.art==='orchard'?[K.leute.nero]:K.art==='taxman'?K.sch||[]:K.art==='drop'?K.mann||[]:K.leute.s&&!K.leute.s.weg?[K.leute.s]:[];
function volk(K,dt){if(K.art==='sieger'||!K.leute)return;const L=K.L,zieht=schuetzen(K).some(a=>a&&/^(zieht|haelt|zielt)$/.test(a.p||'')),G=[];for(const n in K.leute){const a=K.leute[n];if(a.gast&&!a.weg)G.push(a)}
 L.zug=kl((L.zug||0)+(zieht?dt*2.4:-dt*7),0,1);if(L.zog&&!zieht)L.los=K.t;L.zog=zieht;const u=L.los!=null?K.t-L.los:9;
 for(const a of G)if(a.p==null&&!a.hupf&&!L.wespe){const v=u-a.x%40/160;a.dy=u<.7&&v>0&&v<.35?-Math.sin(v/.35*3.14)*3.5:L.zug*2;a.geduckt=1}else if(a.geduckt){a.geduckt=0;if(!a.hupf)a.dy=0}
 let j=0,l=0,s=0;for(const a of G){if(a.p==='jubel')j++;else if(a.p==='lacht')l++;else if(a.p==='schreck')s++}const q=G.length*.6,was=j>q?'treffer':l>q?'daneben':s>q?'schreck':'';
 if(was&&was!==L.volk&&(K.gespannt||u<4)&&K.t-(L.rief||-9)>3){L.rief=K.t;const V=gaeste(K);if(V.length){const a=eins(V);sprich(K,a,'volk.'+was,{s:1.5});if(was==='treffer')for(const b of V.slice(0,3)){const x=b.x,y=b.y-52,c=eins(['#c9a24a','#4f8a80','#a5302a','#6d4f92']);K.teil({x,y,vx:zw(-9,9),vy:zw(-70,-46),g:120,leb:1.05,boden:1e9,mal:(g,o)=>hutMalen(g,o.x,o.y,c)})}}}L.volk=was}
// Rundblick: Spielt niemand und schiebt keiner selbst, wandert der Blick langsam über den Platz
function rundblick(K,dt){const L=K.L,P=wo(K).rund,v=K.vor;if(!P.length||v.runde||v.vito||v.traeger||K.gespannt||trauer(K)===2||K.vonHand>K.t){L.von=null;L.bis=K.t+5;return}if(L.bis==null)L.bis=K.t+7;const b=K.welt;if(K.W/K.cam.z>=b.b&&K.schau().h>=b.h)return;
 if(L.von){const u=(K.t-L.t0)/L.d;const q=sanft(u);K.sieh(L.von[0]+(L.nach[0]-L.von[0])*q,L.von[1]+(L.nach[1]-L.von[1])*q,2,true);if(u>=1){L.fest=L.nach;L.von=null;L.bis=K.t+zw(7,10)}}
 else if(K.t>L.bis){L.pi=((L.pi||0)+1)%P.length;L.nach=P[L.pi];L.von=[K.cam.x,K.cam.y];L.t0=K.t;L.d=kl(Math.hypot(L.nach[0]-L.von[0],L.nach[1]-L.von[1])/34,1.5,6)}
 else if(L.fest)K.sieh(L.fest[0]+Math.sin(K.t*.3)*5,L.fest[1],2,true)}
function takt(K,dt){const L=K.L;if(!L)return;ZEIT+=dt;if(ZEIT-(L.fegt||0)>1){L.fegt=ZEIT;aufraeumen()}if(K.leute)stelle(K);truppe(K);if(eigenLeute(K)&&K.leute)for(const n in L.a){const a=L.a[n];if(K.leute[a.n]!==a)K.leute[a.n]=a}
 const t=trauer(K);if(!!t!==!!GESIEBT)siebe(K,t);if(t===2){if(!K.stumm)K.stumm=true;for(const n in L.a){const a=L.a[n];if(!a.p&&a.f.hat('still'))a.ruhe='still'}for(const n in K.leute||{}){const a=K.leute[n];if(a.gast&&a.f.hat('still')&&!K.gespannt&&!a.p)a.ruhe='still'}}
 // Abend: Es dämmert, während man zusieht, dann brennen die Fackeln
 if(K.stunde>=18.3&&K.stunde<19.7){K.stunde=Math.min(19.7,K.stunde+dt*.03);TAG.abend=K.stunde}
 const m=macke(K);if(m&&m.immer&&!K.gespannt)m.immer(K,dt);if(!t||t===1)volk(K,dt);if(L.regie)L.regie(dt);rundblick(K,dt)}

// ══════ Malen ══════
function mann(K,g,a){if(!K.drin(a.x,a.y-30,74))return;const p=a.p||a.ruhe,n=a.f.n(p);let i=a.i;if(!a.p){const t=(K.t+a.ph)*(p==='ruehrt'||p==='spielt'?3.2:1.6);i=n>2?[0,1,2,3,2,1][(t|0)%6]%n:(t|0)%n}schatten(g,a.x,a.y+1,a.breit||11,3);a.f.mal(g,p,i,a.x,a.y+(a.dy||0),a.li)}
let PATCH=false;function hook(){const X=B.bs7;if(PATCH||!X||!X.mann)return;PATCH=true;const m0=X.mann;X.mann=(K,g,a)=>{const q=K.L&&K.L.reihe;if(q)while(q.length&&q[0].y<a.y)mann(K,g,q.shift());m0(K,g,a)}}
function vorMal(K){const L=K.L;if(!L||eigenLeute(K))return;L.reihe=Object.values(L.a).sort((a,b)=>a.y-b.y)}
function nachMal(K,g){const L=K.L;if(!L)return;if(L.reihe){for(const a of L.reihe)mann(K,g,a);L.reihe=null}const m=macke(K),t=trauer(K);
 const o=L.a.oro;if(o){const s=o.li?-1:1,x=o.x+s*11,y=o.y-45.5;if(L.brezel){const w=Math.sin(K.t*5)*1;R(g,x-3+w,y,7,6.5,O);R(g,x-2.5+w,y+.5,6,5.5,'#c98a3e');R(g,x-1.5+w,y+1.5,1.5,1.5,O);R(g,x+1+w,y+1.5,1.5,1.5,O);R(g,x-.5+w,y+3.5,1.5,1.5,O);R(g,x-2+w,y+.5,4,.5,'#e8b862')}
  if(L.vogel){const k=L.vogel,f=B.figur('kraehe');f.mal(g,'b',k.fl?3+((K.t*11|0)%3):k.p,k.x,k.y,k.li)}}
 if(L.apfel){const a=L.apfel,h=a.f.kopf(a.p||a.ruhe,a.i,a.li);apfel(g,a.x+h.x,a.y+h.y-11,3)}
 if(L.wespe){const w=L.wespe;R(g,w.x-1.5,w.y-1,4,2.5,O);R(g,w.x-1,w.y-.5,1,1.5,'#f0c23e');R(g,w.x+1,w.y-.5,1,1.5,'#f0c23e');R(g,w.x-.5,w.y-2.5+((K.t*30|0)&1),2,1,'#fff')}
 if(L.irr)pfeil(g,L.irr.x,L.irr.y,L.irr.a+(L.irr.z||0),17,{st:L.irr.z!=null&&0,f:GELB});
 if(m&&m.drauf)m.drauf(K,g);if(m&&m.regen)regen(K,g);
 if(t===2&&L.kerzen){const s=K.schau();for(let i=0;i<L.kerzen;i++){const x=s.x+s.b/2-30+i*10+hs(i,3)*4,y=s.y+s.h-6-hs(i,5)*6,w=Math.sin(K.t*8+i)*.5;R(g,x-2,y-7,4,8,O);R(g,x-1.5,y-6.5,3,7,'#efe2b0');R(g,x-1+w*.4,y-10,2,3,'#f8d060');R(g,x-.5+w,y-11.5,1,2,'#fff6d0')}}
 const h=L.a.helf;if(h&&/^(fackel|reckt)$/.test(h.p||'')){const s=h.li?-1:1,x=h.x+s*(h.p==='reckt'?11:12),y=h.y-(h.p==='reckt'?51:36),w=Math.sin(K.t*11);R(g,x-2.5,y-4,5,4.5,'#c8501e');R(g,x-1.5+w*.6,y-7,3.5,4,'#e88a2a');R(g,x-1,y-4,2.5,3.5,'#f8d060');R(g,x-.5+w,y-9,1.5,3,'#e88a2a')}}
// Regen: höchstens 110 Striche im Bild, Ringe am Boden; alles aus der Uhr gerechnet, keine losen Teile
function regen(K,g){const s=K.aus,n=Math.min(110,Math.round(s.b*s.h/420));g.fillStyle='rgba(206,226,240,.8)';for(let i=0;i<n;i++){const v=1.5+hs(i,1),u=(K.t*v+hs(i,2))%1,x=s.x+((hs(i,3)+Math.floor(K.t*v+hs(i,2))*.37)%1)*s.b,y=s.y+u*(s.h+20)-10;g.fillRect(halb(x-u*6),halb(y),.5,6);g.fillRect(halb(x-u*6)-.5,halb(y+5),.5,3)}
 for(let i=0;i<9;i++){const q=K.t*.9+hs(i,7),u=q%1,k=Math.floor(q),x=s.x+hs(i,k&255)*s.b,y=s.y+(.35+.6*hs(k&255,i))*s.h,r=1+u*4;g.fillStyle='rgba(215,232,240,'+(.6*(1-u)).toFixed(2)+')';g.fillRect(halb(x-r),halb(y),halb(r*.6),.5);g.fillRect(halb(x+r*.4),halb(y),halb(r*.6),.5);g.fillRect(halb(x-r*.5),halb(y-1),halb(r),.5);g.fillRect(halb(x-r*.5),halb(y+1),halb(r),.5)}}
// Nach dem Licht: Glühwürmchen und Motten leuchten im Dunkeln
function nach(K,g){if(!K.L||!W.dunkel(K.stunde))return;const s=K.schau();for(let i=0;i<9;i++){const x=s.x+((hs(i,11)+K.t*.008*(1+hs(i,12)))%1)*s.b+Math.sin(K.t*.7+i*2)*9,y=s.y+(.25+.7*hs(i,13))*s.h+Math.sin(K.t*1.1+i)*7,a=Math.sin(K.t*2+i*1.7);if(a>0){R(g,x-.5,y-.5,2,2,'rgba(216,240,120,'+(a*.35).toFixed(2)+')');R(g,x,y,1,1,'#f2ffb0')}}
 let n=0;for(const q of K.licht){if(n>2||q.an&&!q.an()||!K.drin(q.x,q.y,0))continue;n++;for(let i=0;i<3;i++){const a=K.t*(2.2+i*.7)+i*2+q.x;R(g,q.x+Math.cos(a)*(7+i*3),q.y+4+Math.sin(a*1.3)*6,1.5,1,(K.t*14+i|0)&1?'#efe6cf':'#b9ab86')}}}

// ══════ Antippen ══════
const POOL={oro:'oro',vito:'vito.zaehlt',verk:'verk',best:'best',mus1:'macke.2.kapelle',mus2:'macke.2.kapelle',koch:'macke.5.koch'};
function tipp(K,x,y){const L=K.L;if(!L||K.gespannt)return false;const t=trauer(K);let a=null;for(const n in L.a){const q=L.a[n];if(Math.abs(x-q.x)<14&&y<q.y+3&&y>q.y-60&&(!a||q.y>a.y))a=q}
 if(!a&&K.art==='sieger'){const Q=K.leute.concat(K.sieger||[],[K.quin,K.crier]).filter(q=>q&&Math.abs(x-q.x)<14&&y<q.y+3&&y>q.y-60).sort((p,q)=>q.y-p.y)[0];if(!Q)return false;sprich(K,Q,t===2?'trauer':Q===K.quin?'quintus.warm':Q===K.crier?'ausrufer':Q.gast?'gast':'sieger');return true}
 if(!a){if(t!==2||!K.leute||Array.isArray(K.leute))return false;for(const n in K.leute){const q=K.leute[n];if(!q.weg&&Math.abs(x-q.x)<14&&y<q.y+3&&y>q.y-60)a=q}if(!a)return false;sprich(K,a,'trauer');return true}
 const m=L.lage.macke,k=t===2?'trauer':a.lb==='ding'?'macke.'+m:a.lb==='buerg'?'macke.'+m+'.buerg':a.lb==='helf'?(m===8?'macke.8.laeuter':m===9?'macke.9.helfer':'abend.fackel'):POOL[a.lb]||'gast';sprich(K,a,k);return true}

// ══════ Die Hülle um eine Bühne ══════
const HUELLE=new Map;
function leben(A,art){if(!A||!TX||!LJ)return A;if(HUELLE.has(A))return HUELLE.get(A);hook();
 const H=Object.assign({},A,{
  bau(K){K.L={a:{},standig:[],lage:lage(K),gesagt:[],reihe:null};fragHeim();const q=String(K.L.lage.q);if(q!==TAG.q){TAG.q=q;TAG.abend=0}
   const sag0=K.sag;K.sag=(wer,t,x,y,o)=>{const L=K.L;if(t&&!L.eigen){const s=trauer(K);if(s&&!(o&&o.laut)&&TOD.test(t))return;if(s===2&&!(K.art==='sieger'))return}return sag0(wer,t,x,y,o)};
   A.bau(K);hook();siebe(K,trauer(K));const s=TAG.spr[art];if(K.spruch){if(s)K.spruch=s;else TAG.spr[art]=K.spruch}if(TAG.abend>K.stunde&&K.stunde>=18.3)K.stunde=TAG.abend;
   if(art==='sieger')K.L.regie=W.regie(K,[],{erst:3});
   const h={get x(){const a=K.L.a.helf;return a?a.x+(a.li?-12:12):0},get y(){const a=K.L.a.helf;return a?a.y-40:0},r:96,an:()=>!!(K.L.a.helf&&/^(fackel|reckt)$/.test(K.L.a.helf.p||''))},licht=()=>{if(K.licht&&!K.licht.includes(h))K.licht.push(h)};licht();K.L.licht=licht;start(K)},
  takt(K,dt){if(A.takt)A.takt(K,dt);if(K.L.licht)K.L.licht();takt(K,dt)},
  mal(K,g){vorMal(K);A.mal(K,g);nachMal(K,g)},
  nach(K,g){if(A.nach)A.nach(K,g);nach(K,g)},
  sperre(K){return A.sperre?A.sperre(K):[]},
  tipp(K,x,y){if(tipp(K,x,y))return;const t=trauer(K);if(!A.tipp||t===2)return;const z=K.blasen.length?K.blasen[K.blasen.length-1]:0,n=K.szenenZahl;A.tipp(K,x,y);if(t===1&&!K.gespannt&&n===K.szenenZahl&&(K.blasen.length?K.blasen[K.blasen.length-1]:0)===z){K.L.eigen=1;K.sag('tipp','Not today.',x,y-4);K.L.eigen=0}},
  frei(K){if(K.L&&K.L.dg)K.L.dg.c.width=1;if(A.frei)A.frei(K)}});HUELLE.set(A,H);return H}
leben.bereit=Promise.all([holen('../sprache/bogen-leben-en.json'),holen('leute/leben.json')]).then(r=>{TX=r[0];LJ=r[1]}).catch(e=>{console.warn('BS11:',e&&e.message||e)});
leben.frei=frei;leben.hol=hol;leben.TRUPPEN=TRUPPEN;leben.EIGEN=EIGEN;leben.MACKEN=MACKEN;leben.TOD=TOD;leben.zieh=zieh;leben.tag=TAG;leben.trauer=trauer;leben.bilder=ST;
leben.stand=K=>({an:K.szenenAn?K.szenenAn():[],leute:Object.keys(K.L.a),gesagt:K.L.gesagt.slice(),trauer:trauer(K),macke:K.L.lage.macke});
const frei0=B.leuteFrei,stand0=B.stand;B.leuteFrei=()=>{frei0();frei()};B.stand=()=>{const s=stand0();s.pixel+=Object.values(ST).reduce((n,e)=>n+e.pixel,0);return s};
B.leben=leben;
})(typeof self!=='undefined'?self:this);
