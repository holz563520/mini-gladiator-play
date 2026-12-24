// WAS DIE DATEI TUT: Kampf der Nachtarbeit im Zimmer und in der Gasse (AT3 Schritt NA11, NACHTARBEIT_FAHRPLAN.md), self.AT3NACHTKAMPF. Notausschalter ?na11=0, ?na=0 (an = false, oeffne und nur lehnen mit „off“ ab).
// Auf der Spielseite (lädt fehlende Dateien selbst, zeigt vorher nichts):
//   vonKern(kern) → Promise<Auftrag> aus kern.nacht() (nachtzug.js, Stand 5 oder 6) und kern.leute({frage:'person'}) · auftrag({nacht: Antwort von kern.nacht(), leute:{nr: Person}, raum}) → Promise<Auftrag>
//     ohne raum gilt raum(haus, i): dasselbe Zimmer, das nachthaus.js (NA10) zeigt; mit raum = {art, stil, stand, seed} ein anderes.
//   oeffne(auftrag, {v, pause, weiter}) → Kampf ansehen · nur(auftrag, v) → „nur Ergebnis“ im Kampfkern: dieselben Hindernisse, Plätze, Regeln und Würfe, also derselbe Ausgang wie angesehen, solange niemand Run for it drückt.
//     Ergebnis wie KA.rechne, dazu ausgang: sieg | entwischt | gasse (Flucht misslungen, Gasse gewonnen) | verloren, lauf (Kampfsekunde von Run for it oder null), gasse 0|1.
//   befehl(auftrag, erg) → Daten für kern.befehl('naErgebnis', …), genau einmal gebucht in nachtzug.js.
// Regeln: Alle, die wach sind, stehen im selben Raum: Wer hier schläft, vor seinem Bett, die anderen kommen durch den Durchgang. Hausleute kämpfen im Nachthemd mit dem, was da ist. Tür eingetreten (N.z.ue): Hausleute
//   brauchen gut zwei Sekunden, bis sie stehen. Run for it: chance(a, wer steht) = Rechnung aus nachtregeln.js (der Langsamste, der noch steht; Glocke −15), ein einziger Versuch, der Wurf hängt nur am Kampf und nicht an
//   der Uhr. Wer am Boden liegt, bleibt zurück. Misslingt es, geht es mit denselben Wunden in der Gasse gegen die Stadtwache weiter (ohne Garnison gegen alle aus dem Haus, die noch stehen); dort gibt es keine Flucht mehr.
//   Wer vom Dach stürzte (NA0 „sturz“), beginnt in der Gasse am Boden mit wehen Beinen. Kein Urteil der Menge: Wer unten liegt, lebt.
// Niemand bleibt an Möbeln hängen: gleiten(b) gibt den Kämpfern aus 1.0, die nur geradeaus laufen, hier eine Wegsuche um alles herum, was im Weg steht. Auch enge Ecken und Buchten fremder Raumpläne (NA6) halten niemanden fest.
// NA16: Wer in dieser Nacht schon tot ist (N.z.tote) oder aus dem Spiel (z.fort: Sandsack, weggelaufen), steht nicht im Zimmer, auch wenn ihn jemand mitschickt; wer hier wach war, kämpft von Anfang an im Raum mit.
// Läuft auch im Kampfkern (kampfkern.js KK.nacht → rechne) und im Kampffenster (kampffenster.js, Modus „nacht“ → start). Beide rechnen mit fester Mitschrift (kampfmitschrift.js). Arena und Tierfang laden nichts davon.
// Kosten: ohne Aufruf nichts, nichts je Tick, nichts je Weltgröße. Zahlen in Z sind Vorschläge (Regel 11). Wiederverwendet: 1.0-Kampf, innenraum.js, fangplatz.js (Gasse), angriff.js, stadtfigur.js, nachtregeln.js.
(function(G){
'use strict';
var D=G.document,Q=G.location&&G.location.search||'',A={VERSION:1,an:!/[?&]na(11)?=0(?![0-9])/.test(Q)};
var Z={wege:1,ueberrascht:2.2,jeMann:.12,sturzLiegt:2.4,sturzBein:25,muede:18};
var TX=null,HJ=null,BASIS=(D&&D.currentScript&&D.currentScript.src||'').replace(/[^/]*$/,''),V=((D&&D.currentScript&&D.currentScript.src||'').match(/[?&]v=([^&#]+)/)||[])[1]||'7dc08a66';
function kopie(x){return JSON.parse(JSON.stringify(x))}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function hash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fuell(s,o){return String(s).replace(/\{(\w+)\}/g,function(m,k){return o[k]==null?m:o[k]})}

// ══════ Spielseite: Auftrag ══════
var LADT={};
var NODE=typeof module!=='undefined'&&!!module.exports&&!D;
function hol(f,name){if(NODE&&!G[name])G[name]=require('./'+f);if(G[name])return Promise.resolve();return LADT[f]||(LADT[f]=new Promise(function(ja,nein){var s=D.createElement('script');s.src=BASIS+f+'?v='+V;s.onload=ja;s.onerror=function(){delete LADT[f];nein(new Error(f+' fehlt'))};D.head.appendChild(s)}))}
function json(f){if(NODE)return Promise.resolve(require('./'+f));return fetch(BASIS+f+'?v='+V).then(function(r){if(!r.ok)throw new Error(f+' fehlt');return r.json()})}
function lade(stil){return Promise.all([hol('kampfanschluss.js','AT3Kampf'),hol('innenraum.js','AT3INNEN'),hol('fangplatz.js','AT3FANGPLATZ'),hol('stadtfigur.js','AT3STADTFIGUR'),hol('angriff.js','AT3ANGRIFF'),hol('nachtregeln.js','AT3NACHTREGELN'),
  HJ||json('daten/handlungen.json').then(function(x){HJ=x}),TX||json('sprache/nachtkampf-en.json').then(function(x){TX=x})]).then(function(){if(NODE){require('./innen/moebel.js');require('./innen/raeume.js');require('./innen/stil-marble.js');return}return G.AT3INNEN.lade(stil)})}
A.lade=lade;
// Genau das Zimmer, das nachthaus.js (NA10, zeig) zeigt: gleicher Seed, gleiche Güte. Nach lade() aufrufen
A.raum=function(h,i){var I=G.AT3INNEN,r=h.raeume[i=Math.max(0,Math.min(h.raeume.length-1,i|0))];return{art:r.art,stil:h.stil||'marble',stand:I&&I.raumVon?I.raumVon(h,i).stand:h.stand==null?3:h.stand|0,seed:mix((h.k|0)*7919+(h.q|0)*31+(i+2))%100000+1,truhen:Math.min(3,r.truhen|0)}};
// Was im Haus herumliegt: [Kennung (Text und Bild), Waffe aus 1.0, deren Werte gelten]
var RAT=[['pan','club'],['poker','mace'],['candlestick','mace'],['knife','dagger'],['rollingpin','club'],['broom','club'],['stool','club'],['fist','']];
function stueck(kind,def,q,id,mat){var o={id:id,kind:kind,def:def,q:q,durability:100+q*10,maxDurability:100+q*10,up:{sharp:0,durable:0,balance:0,penetration:0}};if(kind==='armor')o.material=mat;return o}
function nachthemd(k,i,h0,ziel){var g=k.g,n=RAT.length,r=RAT[(h0+i)%n],h=hash(g.id);if(ziel&&(!r[1]||r[0]==='broom'))r=RAT[2];g.enemyGear={weapon:r[1]?Object.assign(stueck('weapon',r[1],0,g.id+':w'),{hausrat:r[0],hausname:TX.rat[r[0]]}):null,secondary:null,shield:null,armor:{}};
 g.tuch=['#e9e2cf','#dcd8d0','#e4d3c2','#cfd6d8','#e6ddb8'][h%5];g.nachthemd=1;if(ziel||h%5<2)g.schlafmuetze=['#5f7f9f','#8f8a5a','#7a5f8a','#a58a5c'][h>>>4&3];k.waffe=r[1]}
function gegner(R,e,i,leute,ort,h0){var nr=e.nr,h=R.haus,p=leute&&leute[nr]||{},s=nr==null?'g'+i:String(nr);if(p.alter<18)return null;
 var wache=e.art==='wache',st=e.art==='stadtwache',q=Object.assign({alter:30,stand:wache||st?2:e.art==='ziel'?h.stand||3:2},p,{id:R.k+'.'+s,k:R.k,nr:nr==null?900000+i:nr,name:p.name||h.namen&&h.namen[nr]||(st?TX.namen.stadtwache:wache?TX.namen.wache:TX.namen.haus)});
 delete q.wache;delete q.zweig;if(wache)q.wache=true;if(st)q.zweig='military';
 var k=G.AT3ANGRIFF.kaempfer(HJ,{},q,ort);k.id='r:'+R.k+'.'+s;delete k.g.talent;if(!wache&&!st)nachthemd(k,i,h0,e.art==='ziel');if(st){k.g.tuch='#34506f';k.g.enemyGear.armor.helm=stueck('armor','helm',1,k.g.id+':h','medium')}      // die Wache erkennt man am Helm
 k.nart=e.art;k.nr=nr;return k}
function eigene(L){return L.map(function(k){var h=k.her&&k.her.name&&k.her.ortId!=null?k.her:{art:'schule',ortId:0,name:'The Ludus'},b=k.geb&&k.geb.name&&k.geb.ortId!=null?k.geb:{ortId:h.ortId,name:h.name};
 return{id:String(k.g.id),name:k.g.name,art:'human',herkunft:{art:h.art||'stadt',ortId:h.ortId,name:h.name},geburtsort:b,g:k.g}})}
// Startplätze der Gasse: Trupp links, Wache rechts, nie in einem Hindernis, die Mitte des Bildes ist immer frei
// Gasse in der kleinen Größe (1040 × 720, ohne b.g, KF0): darauf sind die Startplätze gerechnet
function gassenplatz(H,nT,nG){var K=[],T=[],W=[],x,y;for(y=250;y<=580;y+=10)for(x=130;x<=910;x+=10)if(H.every(function(h){return Math.hypot(h.x-x,h.y-y)>=h.r+20}))K.push([x,y]);
 function setz(L,wx,wy,ab){var bd=1e9,b=null;K.forEach(function(p){var d=Math.hypot(p[0]-wx,p[1]-wy);if(d<bd&&!T.concat(W).some(function(q){return Math.hypot(q.x-p[0],q.y-p[1])<ab})){bd=d;b=p}});if(b)L.push({x:b[0],y:b[1],a:L===T?0:Math.PI});return !!b}
 function reihe(L,n,x0,dx){for(var i=0;i<n;i++){var sp=Math.floor(i/4),r=i%4,m=Math.min(4,n-sp*4);setz(L,x0+dx*sp,402+(r-(m-1)/2)*62,46)||setz(L,x0+dx*sp,402,38)}}
 reihe(T,nT,330,-62);reihe(W,nG,700,62);return{team:T,gegner:W}}
A._gassenplatz=gassenplatz;
// Ist der Trupp vom Dach gefallen? Nur das Dach hat genau diese Prozentzahl (nachtregeln.js: Glocke −15 am Boden, −5 übers Dach)
function gestuerzt(N){var z=N&&N.z,l=N&&N.p&&N.p[N.p.length-1],W,f={};if(!z||z.aus!=='gestellt'||z.vb||z.g<4||!l||l[1]!=='f')return null;W=G.AT3NACHTREGELN.wege(Object.assign({},N,{z:Object.assign({},z,{aus:'',ort:''})}));W.forEach(function(w){f[w.id]=w.p});return f.dach!=null&&f.dach===l[2]&&f.dach!==f.flucht?l[0]:null}
A.auftrag=function(o){var R=o.nacht,K=R&&R.kampf;if(!A.an)return Promise.reject(new Error('off'));if(!K||!R.haus||!R.kader||!R.kader.length)return Promise.reject(new Error('no fight'));
 return lade(o.raum&&o.raum.stil||R.haus.stil||'marble').then(function(){var ri=Object.assign(A.raum(R.haus,K.raum),o.raum||{}),I=G.AT3INNEN,F=G.AT3FANGPLATZ,NR=G.AT3NACHTREGELN,h=R.haus,ort={id:R.k,name:R.ort||'?'},h0=mix(K.seed)%RAT.length,RM=h.raeume[Math.min(K.raum,h.raeume.length-1)],hier=RM.schlaefer||[],wach=(RM.wach||[]).map(function(w){return w.nr}),raum=K.ort==='raum',Z=R.N&&R.N.z,fehlt=Z&&Z.tote?Z.tote.concat(raum?Z.fort:[]):[];
  var L=K.gegner.filter(function(e){return e.nr==null||fehlt.indexOf(e.nr)<0}).map(function(e,i){return{e:e,i:i,v:hier.indexOf(e.nr)>=0||e.art==='ziel'&&h.ziel===K.raum?0:wach.indexOf(e.nr)>=0?.5:e.art==='haus'||e.art==='ziel'?1:2}});if(raum)L.sort(function(a,b){return a.v-b.v||a.i-b.i});      // wer hier schläft, zuerst: Platz vor dem eigenen Bett
  var rot=L.map(function(x){return gegner(R,x.e,x.i,o.leute,ort,h0)}).filter(Boolean),da={},rot2=[];if(!rot.length)throw new Error('nobody');rot.forEach(function(k){da[k.nr]=1});
  if(raum)(h.stadt||[]).slice(0,h.stadtwache|0).forEach(function(nr,i){if(da[nr]||fehlt.indexOf(nr)>=0)return;var k=gegner(R,{art:'stadtwache',nr:nr},20+i,o.leute,ort,h0);if(k)rot2.push(k)});
  var blau=eigene(R.kader),b=I.baue(Object.assign({kampf:1,stufe:3},ri)),g=F.ort('gasse',1000,mix((h.k|0)*7919+(h.q|0)+1)),gh=(delete g.g,F.hindernisse(g)),d=NR.D(),alarm=R.N&&R.N.z.g>=4,w={};
  R.kader.forEach(function(k){var m=R.N&&R.N.t.filter(function(t){return t.id===k.pid})[0];w[String(k.g.id)]=m?m.w.f:NR.werte(k.g).f});
  var a=G.AT3Kampf.auftrag('na:'+R.q+':'+K.i,K.seed,{blau:blau.map(function(k){return{kaempfer:k,reihe:'front'}}),rot:rot.map(function(k){return{kaempfer:k,reihe:'front'}})},fuell(TX.titel,{name:h.name||R.name||'?'})),st=gestuerzt(R.N),
   sk=st!=null&&R.kader.filter(function(k){return k.pid===st})[0];
  a.modus='nacht';a.spec.nacht=1;
  a.nacht={q:R.q,i:K.i,ort:raum?'raum':'gasse',ue:raum&&R.N&&R.N.z.ue?1:0,sturz:sk?String(sk.g.id):'',raum:ri,gasse:g,gegner:{raum:TX.gegner.raum,gasse:TX.gegner.gasse},
   feld:{raum:Object.assign({h:I.hindernisse(b)},I.start(b,{team:blau.length,gegner:rot.length})),gasse:{h:gh}},
   rot2:rot2.map(function(k){return{kind:'human',key:k.id,row:'front',g:k.g}}),nr:rot.concat(rot2).reduce(function(m,k){if(k.nr!=null)m[k.id]=k.nr;return m},{}),art:rot.concat(rot2).reduce(function(m,k){m[k.id]=k.nart;return m},{}),
   flucht:{grund:d.chance.grund,je:d.chance.jePunkt,min:d.chance.min,max:d.chance.max,s:(h.gasse||0)+(h.wachsam?d.schwerer.wachsam:0),alarm:alarm?d.plus.alarm:0,w:w}};
  return kopie(a)})};
A.vonKern=function(kern){return kern.nacht().then(function(R){if(!R||!R.kampf)throw new Error('no fight');var N={};R.kampf.gegner.forEach(function(e){if(e.nr!=null)N[e.nr]=1});(R.haus.stadt||[]).forEach(function(n){N[n]=1});var P={};
 return Promise.all(Object.keys(N).map(function(n){return kern.leute({frage:'person',dwi:1,k:R.k,nr:+n}).then(function(x){if(x&&x.person)P[n]=x.person},function(){})})).then(function(){return A.auftrag({nacht:R,leute:P})})})};
A.oeffne=function(a,o){if(!A.an)return Promise.reject(new Error('off'));return G.AT3Kampf.fenster(a,{basis:o&&o.basis||'',v:o&&o.v||V,pause:o&&o.pause,weiter:o&&o.weiter})};
A.nur=function(a,v,basis){if(!A.an)return Promise.reject(new Error('off'));return G.AT3Kampf.rechne(a,basis||'',v||V)};
A.befehl=function(a,e){var KA=G.AT3Kampf,tote=[];e.einheiten.forEach(function(u){if(u.team===1&&u.tot&&a.nacht.nr[u.key]!=null)tote.push(a.nacht.nr[u.key])});
 var w={q:a.nacht.q,i:a.nacht.i,sieger:e.sieger,tote:tote.slice(0,24),wk:{kills:KA.kills(e)},einheiten:e.einheiten.filter(function(u){return u.team===0}).map(function(u){return{key:String(u.key),g:u.g||null,tot:u.tot,unten:u.unten,leben:u.leben,verletzt:u.verletzt,schwer:u.schwer,
  verletzungen:u.verletzungen,ursache:u.ursache,toeter:String(u.toeter||'').slice(0,80),waffe:KA.tod(e,u).waffe,taten:u.taten}})};if(e.ausgang==='entwischt'||e.ausgang==='gasse')w.flucht=1;return w};

// ══════ Kampf (Kampfkern und Kampffenster) ══════
function steht(a){return !a.g.dead&&!a.down&&!a.surrendered}
function lebt(b,t){return b.actors.filter(function(a){return a.team===t&&steht(a)})}
// Chance von Run for it für alle, die noch stehen (Kennungen). Gleiche Rechnung wie nachtregeln.js probe(„flucht“)
A.chance=function(a,keys){var F=a.nacht.flucht,w=null,wer='',c;keys.forEach(function(k){var v=F.w[k]==null?10:F.w[k];if(w===null||v<w){w=v;wer=k}});if(w===null)return{p:0,wer:'',grund:[]};c=Math.round(F.grund+(w-F.s)*F.je+F.alarm);
 return{p:Math.max(F.min,Math.min(F.max,c)),wer:wer,grund:[['grund',F.grund],['schwer',F.s],['koennen',w]].concat(F.alarm?[['alarm',F.alarm]]:[])}};
A.wurf=function(a){return mix((a.seed>>>0)^0x52554e21)/4294967296*100};

// ── Um Möbel herum ──
// Steht ein Möbel zwischen einem Mann und seinem Gegner, sucht er den kürzesten Weg außen herum: Raster 10 über dem Feld, Entfernung zum Gegner wie eine Welle von dort aus, gemerkt je Gegner für 0,4 s, also von allen
// geteilt, die ihn jagen. Solange die Sicht versperrt ist, ersetzt dieser Weg den Schritt aus 1.0 (der liefe geradeaus dagegen). Rund 0,1 ms je Welle, ohne Möbel im Weg nichts.
var ZE=10,NX=104,NY=72,RAD=14;
function rand(H,x,y,r,plus){var L=[],i,o,dx,dy,m,d;for(i=0;i<H.length;i++){o=H[i];if(!(o.hp>0))continue;dx=x-o.x;dy=y-o.y;m=o.r+r+plus;if(dx>=m||dx<=-m||dy>=m||dy<=-m)continue;d=Math.hypot(dx,dy);if(d<m)L.push({o:o,d:d||.01,x:d?dx/d:0,y:d?dy/d:1})}return L}
function versperrt(H,ax,ay,zx,zy,r){var dx=zx-ax,dy=zy-ay,l=Math.hypot(dx,dy)||1,i,o,u,q;dx/=l;dy/=l;for(i=0;i<H.length;i++){o=H[i];if(!(o.hp>0))continue;u=(o.x-ax)*dx+(o.y-ay)*dy;if(u<=0||u>=l)continue;q=Math.abs((o.x-ax)*dy-(o.y-ay)*dx);if(q<o.r+r)return true}return false}
function raster(b){if(b.nkR)return b.nkR;var R=new Uint8Array(NX*NY),i,x,y;for(i=0;i<R.length;i++){x=(i%NX+.5)*ZE;y=((i/NX|0)+.5)*ZE;if(x<78+RAD||x>962-RAD||y<132+RAD||y>640-RAD||rand(b.obstacles,x,y,RAD,0).length)R[i]=1}Object.defineProperty(b,'nkR',{value:R,enumerable:false});Object.defineProperty(b,'nkW',{value:{},enumerable:false});return R}
function zelle(R,x,y){var cx=Math.max(0,Math.min(NX-1,Math.floor(x/ZE))),cy=Math.max(0,Math.min(NY-1,Math.floor(y/ZE))),bd=1e9,bi=-1,k,i,j,d;if(!R[cy*NX+cx])return cy*NX+cx;for(k=1;k<6&&bi<0;k++)for(j=-k;j<=k;j++)for(i=-k;i<=k;i++){if(cx+i<0||cx+i>=NX||cy+j<0||cy+j>=NY||R[(cy+j)*NX+cx+i])continue;d=Math.hypot((cx+i+.5)*ZE-x,(cy+j+.5)*ZE-y);if(d<bd){bd=d;bi=(cy+j)*NX+cx+i}}return bi}
function welle(b,t){var R=raster(b),w=b.nkW[t.id],s,L,E,n,c,e,k,V=[1,-1,NX,-NX];if(w&&b.time-w.t<.4&&w.t<=b.time)return w.E;E=w?w.E.fill(0):new Uint16Array(NX*NY);b.nkW[t.id]={t:b.time,E:E};s=zelle(R,t.x,t.y);if(s<0)return E;L=[s];E[s]=1;for(n=0;n<L.length;n++){c=L[n];for(k=0;k<4;k++){e=c+V[k];if(!R[e]&&!E[e]){E[e]=E[c]+1;L.push(e)}}}return E}
// Nächster Punkt auf dem Weg: so weit voraus, wie freie Bahn ist
function wegpunkt(b,a,t){var R=raster(b),E=welle(b,t),c=zelle(R,a.x,a.y),p=null,n,i,j,e,g,x,y;if(c<0||!E[c])return null;p={x:(c%NX+.5)*ZE,y:((c/NX|0)+.5)*ZE};
 for(n=0;n<18;n++){g=c;for(j=-1;j<=1;j++)for(i=-1;i<=1;i++){e=c+j*NX+i;if(R[e]||!E[e]||i&&j&&(R[c+i]||R[c+j*NX]))continue;if(E[e]<E[g])g=e}if(g===c)break;c=g;x=(c%NX+.5)*ZE;y=((c/NX|0)+.5)*ZE;if(n&&versperrt(b.obstacles,a.x,a.y,x,y,a.r-.5))break;p={x:x,y:y}}return p}
function frei(a){return steht(a)&&!(a.fallTimer>0)&&!(a.kneeTimer>0)&&!(a.stun>0)&&!(a.stagger>0)&&!a.grabbedBy&&!a.rearFinish&&!(a.netTimer>0)&&!a.finishPush&&!a.finishSlide&&!(a.wind>0)&&!(a.swing>0)&&!a.pendingStrike&&!(a.dodgeTimer>0)&&!(a.jumpTimer>0)&&!(a.kickTimer>0)&&!(a.shieldBashTimer>0)&&!(a.reloadTimer>0)&&!a.aid&&a.state!=='rising'&&a.state!=='bandage'&&a.state!=='backstep'}
function merkeOrt(b){b.actors.forEach(function(a){a._nx=a.x;a._ny=a.y})}
function gleiten(b,dt){if(!Z.wege)return;var H=b.obstacles;b.actors.forEach(function(a){if(!steht(a)||a.fallTimer>0)return;var r=a.r,t,bd,d,p,v,i;
  if(frei(a)&&!(a.retreat>0)){t=b.actors.find(function(x){return x.id===a.target&&x.team!==a.team&&steht(x)});if(!t){bd=1e9;b.actors.forEach(function(x){if(x.team===a.team||!steht(x))return;d=Math.hypot(x.x-a.x,x.y-a.y);if(d<bd){bd=d;t=x}})}
   if(t&&Math.hypot(t.x-a.x,t.y-a.y)>(a.ammo>0?155:58)&&versperrt(H,a._nx,a._ny,t.x,t.y,r-1)){
    a.x=a._nx;a.y=a._ny;p=wegpunkt(b,a,t);if(p){d=Math.hypot(p.x-a.x,p.y-a.y);if(d>.5){v=Math.min(d,dt*Math.max(56,Math.min(110,a.moveSpeed||0)));a.a=Math.atan2(p.y-a.y,p.x-a.x);a.x+=(p.x-a.x)/d*v;a.y+=(p.y-a.y)/d*v}}}}
  // Zum Schluss heraus aus jedem Möbel und im Raum bleiben (wie sim.js move)
  if(rand(H,a.x,a.y,r,0).length){for(i=0;i<3;i++)rand(H,a.x,a.y,r,0).forEach(function(c){var m=c.o.r+r-Math.hypot(a.x-c.o.x,a.y-c.o.y);if(m>0){a.x+=c.x*m;a.y+=c.y*m}});a.x=Math.max(78+r,Math.min(962-r,a.x));a.y=Math.max(132+r,Math.min(640-r,a.y))}})}
A._gleiten=gleiten;

// ── Bauen ──
var LEER=function(){},drin=false,gehuellt=false;
function eckig(f){var M=G.MG,alt=M.missionBackdrop;if(typeof alt!=='function')M.missionBackdrop=LEER;try{return f()}finally{if(M.missionBackdrop===LEER)M.missionBackdrop=alt}}      // 1.0: ohne Schauplatz wäre das Feld ein Oval
function huelle(){if(gehuellt)return;gehuellt=true;var M=G.MG,innen=M.fixedStep;['itemTitle','itemName'].forEach(function(n){var f=M[n];if(typeof f==='function')M[n]=function(i){return i&&i.hausname?i.hausname:f.apply(this,arguments)}});      // die Bratpfanne heißt auch in der Krankenakte so
 M.fixedStep=function(dt){var b=M.s.battle,s=this,w=arguments;if(!b||!b.nacht||drin)return innen.apply(s,w);if(b.paused||b.ende)return;
  drin=true;try{return eckig(function(){merkeOrt(b);var r=innen.apply(s,w);gleiten(b,dt);aus(b);return r})}finally{drin=false}}}
// arena-core.js hält 1,1 s nach dem letzten Gegner das Urteil der Menge: kurz vorher ist hier Schluss
function aus(b){if(b.endAt==null||b.time-b.endAt<1)return;var L=[lebt(b,0).length,lebt(b,1).length],w=L[0]&&!L[1]?0:L[1]&&!L[0]?1:-1;if(L[0]&&L[1]){var p=[0,1].map(function(t){return lebt(b,t).reduce(function(s,a){return s+G.MG.health(a.g)*(a.g.weight||80)},0)});w=p[0]>=p[1]?0:1}
 b.ende={winner:w,at:b.time,timeout:!!(L[0]&&L[1])}}
// X = Lauf {a, runde 0|1, ort, b, teile:[Ergebnis je Runde], lauf}
function neu(a){return{a:a,runde:0,ort:a.nacht.ort,b:null,teile:[],lauf:null,blau:kopie(a.spec.blue),rot:kopie(a.spec.red)}}
function bau(X){var M=G.MG,a=X.a,MS=G.AT3MITSCHRIFT,seed=X.runde?mix((a.seed>>>0)^0x6a55e)||1:a.seed>>>0||1,feld=a.nacht.feld[X.ort],P=feld.team?feld:gassenplatz(feld.h,X.blau.length,X.rot.length),i={0:0,1:0},b;huelle();
 X.blau.forEach(function(u){u.g.enemy=false});X.blau.concat(X.rot).forEach(function(u){var g=u.g;if(!g.appearance&&M.ensureIdentity)M.ensureIdentity(g);if(g.tuch){g.appearance.cloth=g.tuch;delete g.tuch}});
 var f=function(){return eckig(function(){return G.AN.build({blue:X.blau,red:X.rot,title:a.titel,small:true})})};
 b=MS?MS.bau(M,seed,f):(M.s.rng=seed,f());
 b.nacht=1;b.lesson=true;b.opponent=a.nacht.gegner[X.ort];b.runde=X.runde;b.ort=X.ort;b.league=0;b.obstacles=feld.h.map(function(o,n){return Object.assign({},o,{sid:o.sid==null?n:o.sid})});
 b.actors.forEach(function(x){var p=P[x.team?'gegner':'team'][i[x.team]++];if(p){x.x=p.x;x.y=p.y;x.a=p.a;x._px=p.x;x._py=p.y}
  if(!x.team)return;var art=a.nacht.art[x.unitKey];if(a.nacht.ue&&!X.runde&&(art==='haus'||art==='ziel'))x.stun=Z.ueberrascht+i[1]*Z.jeMann});
 if(a.nacht.sturz&&X.ort==='gasse')b.actors.forEach(function(x){if(x.unitKey!==a.nacht.sturz)return;['lsh','rsh'].forEach(function(k){var p=x.g.body[k];if(p&&!p.missing)p.hp=Math.max(5,p.hp-Z.sturzBein)});x.stun=Z.sturzLiegt;x.kneeTimer=Z.sturzLiegt});
 if(MS)MS.start(M,b,{seed:seed,stoss:true,kern:true});X.b=b;return b}
// Ergebnis einer Runde in der Form von kampfkern.js; Kampfkennung ohne Uhrzeit
function runde(X,w){var M=G.MG,b=X.b,id=X.a.id,o=G.AN.outcome(b,w),A1={};b.actors.forEach(function(a){A1[a.unitKey]=a});
 var ersetze=function(x){return JSON.parse(JSON.stringify(x).split(JSON.stringify(b.id)).join(JSON.stringify('at3:'+id)))};
 var e={sieger:w,zeit:Math.round((b.time-b.startTime)*10)/10,zeitAus:!!(b.ende&&b.ende.timeout),einheiten:o.units.map(function(u){return{key:u.key,art:u.kind,name:u.name,team:u.team,tot:!!u.dead,unten:!!u.down,leben:u.health,verletzt:!!u.injured,schwer:!!u.severe,
  verletzungen:u.injuries||[],kills:u.kills||0,ursache:u.cause||'',toeter:u.killer||'',verlust:u.loss,g:A1[u.key].g}})};
 if(G.AT3TOETER)G.AT3TOETER.eintragen(M,b,e.einheiten);if(G.AT3CHRONIK)G.AT3CHRONIK.eintragen(M,b,e.einheiten);
 e.einheiten.forEach(function(u){u._a=A1[u.key];u.g=ersetze(u.g)});
 // Was nur das Kampffenster an die Figur schreibt (Stimme, Vergleichswerte des Berichts), bleibt dort: angesehen = nur Ergebnis
 var vor={};a0(X).forEach(function(u){vor[u.key]=u.g});e.einheiten.forEach(function(u){var g=vor[u.key];if(!g)return;['stimmlage','startVals'].forEach(function(k){if(g[k]===undefined)delete u.g[k]});
  // Wem im Kampf die Waffe aus der Hand fiel, der hebt sie danach wieder auf (wie 1.0 nach einer Mission)
  if(g.enemyGear&&u.g.enemyGear)['weapon','secondary','shield'].forEach(function(k){if(g.enemyGear[k]&&!u.g.enemyGear[k])u.g.enemyGear[k]=kopie(g.enemyGear[k])})});X.teile.push(e);return e}
function a0(X){return X.a.spec.blue.concat(X.a.spec.red,X.a.nacht?X.a.nacht.rot2:[])}
// Run for it → {gut, p}. Danach steht entweder das Ergebnis fest oder die nächste Runde ist gebaut (X.runde 1)
function laufen(X){if(X.runde||X.ort!=='raum'||X.lauf!=null||X.b.ende)return null;var a=X.a,b=X.b,da=lebt(b,0),c=A.chance(a,da.map(function(x){return x.unitKey})),gut=A.wurf(a)<c.p;if(!da.length)return null;X.lauf=b.time-b.startTime;X.p=c.p;
 b.ende={winner:-1,at:b.time,timeout:false};var weg={},e;da.forEach(function(x){weg[x.unitKey]=1});e=runde(X,-1);X.zurueck=e.einheiten.filter(function(u){return u.team===0&&!u.tot&&!weg[u.key]}).map(function(u){return u.key});
 if(gut){X.fertig='entwischt';return{gut:true,p:c.p}}
 var alle=e.einheiten.filter(function(u){return u.team===1&&steht(u._a)}),nach=alle.filter(function(u){return a.nacht.art[u.key]==='stadtwache'}).map(einheit);nach=nach.concat(kopie(a.nacht.rot2));if(!nach.length)nach=alle.map(einheit);
 if(!nach.length){X.fertig='entwischt';return{gut:true,p:c.p}}
 X.blau=e.einheiten.filter(function(u){return u.team===0&&weg[u.key]}).map(einheit);X.rot=nach.slice(0,12);X.runde=1;X.ort='gasse';return{gut:false,p:c.p}}
function einheit(u){return{kind:'human',key:u.key,row:'front',g:kopie(u.g)}}
// Buchung nach dem Kampf wie 1.0 finish(): Siege, Moral, Erschöpfung, Blutungen gestillt, gelerntes Talent; ohne Ruhm, denn niemand darf davon wissen
function buchen(X,sieg){var M=G.MG,cl=M.clamp;X.teile.forEach(function(e,n){e.einheiten.forEach(function(u){var x=u._a,g=u.g;if(u.team||u.tot||!g)return;if(n<X.teile.length-1&&X.teile[n+1].einheiten.some(function(v){return v.key===u.key}))return;
  if(sieg)g.wins=(g.wins|0)+1;else g.losses=(g.losses|0)+1;try{M.applyLearningBonus(Object.assign({},x,{g:g}))}catch(err){}
  g.fatigue=cl((+g.fatigue||0)+Z.muede+X.b.time/18,0,100);if(g.stats&&g.stats.morale!=null)g.stats.morale=cl(g.stats.morale+(sieg?6:-5),10,g.caps&&g.caps.stats&&g.caps.stats.morale||100);
  for(var k in g.body){var p=g.body[k];p.bleed=0;p.grade=M.injuryGrade(p)}})})}
function ergebnis(X){var a=X.a,l=X.teile[X.teile.length-1],U={},R=[],zeit=0,aus,gassig=X.runde===1;
 aus=X.fertig||(l.sieger===0?(gassig?'gasse':'sieg'):'verloren');buchen(X,aus==='sieg'||aus==='gasse');
 X.teile.forEach(function(e){zeit+=e.zeit;e.einheiten.forEach(function(u){var v=U[u.key],k;if(!v){v=U[u.key]={};R.push(v)}for(k in u)if(k!=='_a')v[k]=k==='kills'?(v.kills||0)+u.kills:k==='taten'?(v.taten||[]).concat(u.taten||[]):u[k]})});
 // Aus der Gasse trägt der Trupp seine Liegenden heim; wer im Zimmer lag, bleibt dort
 if(aus==='gasse')R.forEach(function(u){if(u.team===0&&u.unten&&!u.tot&&X.zurueck.indexOf(u.key)<0){u.unten=false;u.schwer=true}});
 return{auftrag:a.id,seed:a.seed>>>0,nacht:1,sieger:aus==='sieg'?0:aus==='verloren'?(l.sieger===-1?-1:1):-1,zeit:Math.round(zeit*10)/10,zeitAus:l.zeitAus,haengt:false,ausgang:aus,lauf:X.lauf,p:X.p==null?null:X.p,gasse:gassig||a.nacht.ort==='gasse'?1:0,zurueck:X.zurueck||[],einheiten:R}}
// Ganzer Kampf ohne Bild. a.lauf = in dieser Kampfsekunde Run for it (zum Nachrechnen eines angesehenen Kampfs)
A.rechne=function(a){var M=G.MG,S=M.s,X=neu(kopie(a)),b,dt=1/60,n,max=300*60;
 try{for(;;){M.stains=[];M.limbs=[];M.swings=[];M.floaters=[];M.shake=0;(M.shots||[]).forEach(function(p){p.active=false});b=bau(X);S.battle=b;n=0;
   while(!b.ende&&n++<max){if(a.lauf!=null&&X.lauf==null&&b.time-b.startTime>=a.lauf-1e-6&&laufen(X))break;M.fixedStep(dt);if(A.spion)A.spion(b)}
   if(X.fertig)break;if(X.runde&&b.ort==='raum')continue;runde(X,b.ende?b.ende.winner:-1);break}
  return ergebnis(X)}finally{S.battle=null;S.records=[];S.inventory=[]}};

// ══════ Kampffenster ══════
var F=null;      // laufendes Fenster {a, K, X, erg, raum, t}
function bildlauf(f){return new Promise(function(ja,nein){(function t(){try{if(f())return ja()}catch(e){return nein(e)}G.requestAnimationFrame(t)})()})}
var CSS='@font-face{font-family:"AT3 Text";src:url(fonts/at3-text-vt323.woff) format("woff");font-display:swap}'+
'.nk{--papier:#d8c499;--papier2:#b49c6c;--tinte:#24140a;--tinte2:#5f3d23;--blut:#5d0b07;--rand:#412614;--knopf:#c09a6c;--knopf-an:#f6ecd0;position:fixed;inset:0;z-index:9700;display:flex;align-items:center;justify-content:center;background:rgba(10,9,16,.6);padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom));font:20px/1.15 "AT3 Text",ui-monospace,monospace;color:var(--tinte)}'+
'.nk.dunkel{background:#0c0b12}.nk>div{box-sizing:border-box;width:min(460px,100%);max-height:100%;overflow-y:auto;background:var(--papier);border:3px solid var(--rand);box-shadow:inset 0 0 0 3px var(--papier2),0 8px 0 rgba(0,0,0,.4);padding:14px 16px}'+
'.nk h2{margin:0;font:normal 34px/1 "AT3 Text",ui-monospace,monospace;color:var(--blut)}.nk p{margin:6px 0 10px}.nk ul{list-style:none;margin:0 0 6px;padding:0}.nk li{display:flex;justify-content:space-between;gap:12px;padding:3px 0;border-top:2px dotted var(--papier2)}.nk li span:last-child{text-align:right;color:var(--tinte2)}.nk li b{font-weight:normal}.nk li.t b{color:var(--blut)}.nk li .x{color:var(--blut)!important}'+
'.nk button{display:block;width:100%;min-height:50px;margin-top:10px;font:22px/1.1 "AT3 Text",ui-monospace,monospace;color:var(--tinte);background:var(--knopf);border:3px solid var(--rand);box-shadow:inset 0 0 0 2px var(--knopf-an);cursor:pointer}.nk button:active{background:var(--knopf-an)}.nk button b{font-weight:normal;font-size:28px}'+
'body.at3-nacht.nk-lauf #battleView .fight-controls{flex-wrap:wrap}@media(orientation:landscape) and (max-height:500px){body.at3-nacht #battleView [data-action=surrender]{min-height:36px}}'+
'body.at3-nacht #bhud.has-mod{grid-template-rows:auto auto minmax(0,1fr) auto}body.at3-nacht .bh-teams.many{grid-template-columns:2fr 3fr}body.at3-nacht #kinoFilm .kf-bar{margin:0;border:0;border-radius:0}'+
'body.at3-nacht .mg-gold,body.at3-nacht .bh-mod{display:none!important}body.at3-nacht #battleView [data-action=profilemenu],body.at3-nacht:not(.nk-lauf) #battleView [data-action=surrender]{display:none!important}'+
'body.at3-nacht #battleView [data-action=surrender]{order:-1;grid-column:1/-1;flex:1 0 100%!important;width:100%;min-height:46px;font-size:0!important;background:#8c1a10!important;box-shadow:inset 0 0 0 2px #f6ecd0!important}body.at3-nacht #battleView [data-action=surrender] *{display:none}body.at3-nacht #battleView [data-action=surrender]::after{content:var(--nk);color:#f6ecd0;font:24px/1 "AT3 Text",ui-monospace,monospace;white-space:nowrap}';
function schrift(p){return p==null?'':p+' %'}
// Kampfgeräusche und Schreie rechnet 1.0 in eigenen Kernen. Der Rahmen liegt einen Ordner tiefer, dort fehlen deren Dateien, und dann rechnet 1.0 alles im Bild (Hänger bis 2 s auf dem Handy). Hier, nur im Nachtkampf, zeigt
// der Name auf den richtigen Ordner (wie vorgeschichte.js).
function tonkerne(){var W=G.Worker;if(!W||W.nk)return;G.Worker=function(u,o){return new W(/^(kampfsound|schrei)-worker\.js/.test(u)?'../'+u:u,o)};G.Worker.prototype=W.prototype;G.Worker.nk=1}
// K wie bei fangkampf.js: {v, hole, melde, vor}
A.start=function(a,K){tonkerne();var boot=D.getElementById('kfBoot'),em=boot&&boot.querySelector('em');F={a:a,K:K,X:null,erg:null,gesendet:false,felder:{}};
 return Promise.all([fetch('sprache/nachtkampf-en.json?v='+K.v).then(function(r){return r.json()}),K.vor(a)]).then(function(x){TX=x[0];if(em)em.textContent=TX.laedt[a.nacht.ort];return feld(a.nacht.ort)}).then(function(){
  umhuelle();F.X=neu(a);los();if(boot)boot.remove();K.melde({art:'laeuft'})})};
// Schauplatz einmal vorzeichnen: {zeige(ctx), sprite, frei()}
function feld(ort){if(F.felder[ort])return Promise.resolve(F.felder[ort]);var K=F.K,N=F.a.nacht,m,b;
 if(ort==='raum')return K.hole('innenraum').then(function(){return G.AT3INNEN.lade(N.raum.stil)}).then(function(){var I=G.AT3INNEN,t=0;b=I.baue(Object.assign({kampf:1,stufe:3},N.raum));m=I.maler(b);return bildlauf(function(){return m.schritt(4)}).then(function(){
   return F.felder.raum={zeige:function(c){var n=performance.now();I.leben(b,Math.min(.1,t?(n-t)/1000:0));t=n;I.hintergrund(b,c)},sprite:I.zeichner(b),frei:function(){I.frei(b)}}})});
 return K.hole('fangplatz').then(function(){return G.AT3FANGPLATZ.lade()}).then(function(){var P=G.AT3FANGPLATZ;m=P.maler(N.gasse);return bildlauf(function(){return m.schritt(4)}).then(function(){return F.felder.gasse={zeige:function(c){c.drawImage(m.bild,0,0)},sprite:P.zeichner(N.gasse),frei:function(){m.bild.width=m.bild.height=0}}})})}
function los(){var M=G.MG,S=M.s,X=F.X,f=F.felder[X.ort],b;S.battle=null;if(!X.runde)try{M.ui.click('nav:home')}catch(e){console.warn(e)}
 M.stains=[];M.limbs=[];M.swings=[];M.floaters=[];M.shake=0;[].concat(M.fx||[],M.shots||[]).forEach(function(p){p.active=false});if(G.AT3TOETER)G.AT3TOETER.an(M);if(G.AT3CHRONIK)G.AT3CHRONIK.an(M);
 S.options.speed=1;M.missionBackdrop=function(c){if(M.nkBild&&S.battle&&S.battle.nacht)M.nkBild(S.battle);f.zeige(c)};M.drawSprite=f.sprite;b=bau(X);S.roster=X.blau.map(function(u){u.g.enemy=false;return u.g});S.battle=b;if(!F.t0)F.t0=performance.now();
 M.ui.render();knopf()}
// Der Knopf „Surrender“ aus 1.0 wird zu Run for it mit der Zahl, die gerade gilt (Schrift aus --nk). Nicht in der Gasse
function knopf(){var X=F.X,b=X.b,B=D.body,da=lebt(b,0),an=X.ort==='raum'&&!X.runde&&X.lauf==null&&!b.ende&&!F.erg&&da.length>0&&lebt(b,1).length>0,t;if(B.classList.contains('nk-lauf')!==an)B.classList.toggle('nk-lauf',an);if(!an)return;
 t=JSON.stringify(TX.lauf+' '+schrift(A.chance(F.a,da.map(function(x){return x.unitKey})).p));if(F.nk!==t){F.nk=t;B.style.setProperty('--nk',t)}}
// Ein Griff ins Leere wäre teuer: einmal nachfragen, der Kampf steht so lange. Hier steht auch, woraus die Zahl kommt und wer zurückbleibt.
function frage(){var X=F.X,b=X.b;if(b.ende||F.erg||X.ort!=='raum'||X.lauf!=null||!lebt(b,0).length||D.getElementById('nkFrage'))return;var da=lebt(b,0),c=A.chance(F.a,da.map(function(x){return x.unitKey})),liegt=b.actors.filter(function(x){return x.team===0&&!x.g.dead&&!steht(x)}).map(function(x){return x.g.name}),pause=b.paused,v=D.createElement('div'),
  name=(b.actors.filter(function(x){return x.unitKey===c.wer})[0]||{g:{}}).g.name;b.paused=true;v.className='nk';v.id='nkFrage';
 v.innerHTML='<div role="dialog" aria-labelledby="nkF"><h2 id="nkF">'+esc(TX.lauf)+'</h2><p>'+esc(TX.laufText)+'</p><ul>'+c.grund.map(function(g){return'<li><b>'+esc(fuell(TX.grund[g[0]],{name:name}))+'</b><span>'+g[1]+'</span></li>'}).join('')+'</ul>'+
  (liegt.length?'<p style="color:var(--blut)">'+esc(fuell(liegt.length>1?TX.bleiben:TX.bleibt,{namen:liegt.join(', ')}))+'</p>':'')+'<button type="button" data-n="1">'+esc(TX.lauf)+' <b>'+schrift(c.p)+'</b></button><button type="button" data-n="0">'+esc(TX.kaempfen)+'</button></div>';
 D.body.appendChild(v);v.onclick=function(e){var t=e.target.closest&&e.target.closest('[data-n]');if(!t)return;v.remove();b.paused=pause;if(t.dataset.n==='1')lauf()}}
function lauf(){var X=F.X,r=laufen(X);if(!r)return;knopf();try{G.MG.injuryShots.skip()}catch(e){}if(r.gut){fertig();return}
 var v=D.createElement('div');v.className='nk dunkel';v.id='nkGasse';v.innerHTML='<div role="dialog" aria-labelledby="nkG"><h2 id="nkG">'+esc(TX.gasse.titel)+'</h2><p>'+esc(TX.gasse.text[hash(F.a.id)%TX.gasse.text.length])+'</p><button type="button" disabled>…</button></div>';D.body.appendChild(v);
 feld('gasse').then(function(){var k=v.querySelector('button');k.disabled=false;k.textContent=TX.gasse.knopf;k.onclick=function(){v.remove();los();if(F.felder.raum){F.felder.raum.frei();delete F.felder.raum}}}).catch(function(e){console.error(e);F.K.melde({art:'abbruch',text:String(e&&e.message||e)})})}
A._lauf=lauf;
// Einmal je Fenster: kein Publikum, kein Moderator, Nachthemden, Hausrat, Ende
function umhuelle(){var M=G.MG,S=M.s,st=D.createElement('style');st.textContent=CSS;D.head.appendChild(st);D.body.classList.add('at3-nacht');function nacht(){return S.battle&&S.battle.nacht}
 var seite=M.ui.getPage;M.ui.getPage=function(){return nacht()?'outside':seite.apply(this,arguments)};      // audio.js: im Schlafzimmer gibt es keine Ränge
 var sp=M.speakLine;M.speakLine=function(t,wer){return nacht()&&wer==='moderator'?undefined:sp.apply(this,arguments)};
 [[M,'sound'],[M.audioEngine,'sound']].forEach(function(p){var o=p[0],f=o&&o[p[1]];if(typeof f==='function')try{o[p[1]]=function(k){return nacht()&&/^(crowd|jubel|laugh|boo|win|applause)$/.test(k)?undefined:f.apply(this,arguments)}}catch(e){}});
 var hud=M.updateBattleHUD;M.updateBattleHUD=function(){var b0=S.battle,b;if(b0&&b0.nacht)b0.log.slice(0,6).forEach(function(l){if(/crowd/i.test(l.text))l.text=l.text.replace(/[^.!?]*\bcrowd\b[^.!?]*[.!?]/gi,'').trim()||l.text});
  var r=hud.apply(this,arguments);b=S.battle;if(b&&b.nacht){if(b.actors.length>7){var tm=D.querySelector('#bhud .bh-teams');if(tm&&!tm.classList.contains('many'))tm.classList.add('many')}knopf();if(b.ende&&!F.erg&&b===F.X.b&&b.runde===F.X.runde&&F.X.teile.length<=F.X.runde)fertig()}return r};
 D.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-action="surrender"],[data-action="profilemenu"]');if(!t||!nacht())return;e.preventDefault();e.stopImmediatePropagation();if(t.dataset.action==='surrender')frage()},true);M.surrender=function(){frage()};
 kleider(M);sparen(M)}
function fertig(){if(F.erg)return;var X=F.X;if(!X.fertig)runde(X,X.b.ende.winner);var e=F.erg=ergebnis(X);e.angesehen=true;e.dauerMs=Math.round(performance.now()-F.t0);knopf();
 var t0=performance.now(),still=0;setTimeout(function warte(){var I=G.MG.injuryShots,l=I&&(I.arena||(I.pending||[]).length);still=l?0:still+1;if(still<3&&performance.now()-t0<12000)return setTimeout(warte,250);tafel()},X.fertig?100:900)}
function tafel(){var e=F.erg,a=F.a,T=TX.aus[e.ausgang],L=[],n={tot:0,unten:0,steht:0},v=D.createElement('div');
 e.einheiten.forEach(function(u){if(u.team!==0)return;var z=u.tot?'tot':e.ausgang!=='sieg'&&u.unten?'zurueck':u.unten?'unten':u.schwer?'schwer':u.verletzt?'verletzt':'heil';L.push('<li><b>'+esc(u.name)+'</b><span'+(z==='tot'||z==='zurueck'?' class="x"':'')+'>'+esc(TX.mann[z])+'</span></li>')});
 e.einheiten.forEach(function(u){if(u.team===1)n[u.tot?'tot':u.unten?'unten':'steht']++});L.push('<li class="t"><b>'+esc(TX.gegner.alle)+'</b><span>'+esc(fuell(TX.zaehl,n))+'</span></li>');
 v.className='nk';v.id='nkTafel';v.innerHTML='<div role="dialog" aria-labelledby="nkT"><h2 id="nkT">'+esc(T[0])+'</h2><p>'+esc(T[1][hash(a.id)%T[1].length])+' <small>('+esc(fuell(TX.dauer,{s:Math.round(e.zeit)}))+')</small></p><ul>'+L.join('')+'</ul><button type="button">'+esc(TX.welt)+'</button></div>';
 D.body.appendChild(v);v.querySelector('button').onclick=function(){if(F.gesendet)return;F.gesendet=true;F.K.melde({art:'ergebnis',ergebnis:e})}}
A.stand=function(){return F};
// ── Leistung: 17 Figuren in einem Zimmer ──
// 1.0 malt jede Figur, die gerade schlägt, stürmt oder stolpert, in jedem Bild neu; im Zimmer tun das alle zugleich. Wird die Zeit knapp (Figuren über KNAPP ms je Bild), bekommt jedes Bild nur noch FRIST ms für neue
// Haltungen: zuerst, wessen Bild am ältesten ist, Schlagende zählen dreifach; die übrigen zeigen ihr letztes Bild an ihrem neuen Platz. Ist Luft da, malt 1.0 wie immer. Anschluss M.skillFrames aus arena.js (im
// Kampffenster unbenutzt), nur Anzeige, gleiche Würfe. MG.skillFrames.on=false schaltet es ab.
var KNAPP=11,FRIST=14,FAST={attack:1,charge:1,kick:1,shieldbash:1,dodge:1,stagger:1};
function sparen(M){if(M.skillFrames)return;var E=new Map(),kosten=0,teuer=false,rest=0,dran={},bid=null,luft=0,gemalt=0;
 M.nkBild=function(b){var n=performance.now(),L;if(bid!==b.id){E.forEach(function(e){if(e.bmp)e.bmp.close()});E.clear();bid=b.id;kosten=0;teuer=false}
  // Kosten eines Bilds, als würden alle neu gemalt: Summe der gemerkten Malzeiten
  kosten=0;L=[];b.actors.forEach(function(a){var e=E.get(a.id);if(e&&!e.liegt){kosten+=e.ms;L.push(e)}});if(kosten>KNAPP){teuer=true;luft=0}else if(kosten<KNAPP*.6&&++luft>90)teuer=false;
  rest=FRIST;dran={};if(teuer){L.sort(function(x,y){return(n-y.at)*y.g-(n-x.at)*x.g});L.forEach(function(e,i){if(!i||rest>=e.ms){dran[e.id]=1;rest-=e.ms}})}};
 var S=M.skillFrames={on:true,stand:function(){return{teuer:teuer,kosten:kosten,n:E.size,gemalt:gemalt}},draw:function(a,ctx,time,live){var b=M.s.battle,e=E.get(a.id),n,m,s;if(!b||!b.nacht&&!b.raub)return false;if(!e){e={id:a.id,ms:0,at:0,g:1,bmp:null,liegt:false};E.set(a.id,e)}
   e.liegt=!!(a.down||a.g.dead);e.g=a.swing>0||a.wind>0||FAST[a.state]?3:1;
   m=ctx.getTransform();s=m.a;if(e.liegt||b.cinematic||b.verdictCamera||M.kinoCam&&M.kinoCam.on||ctx.globalAlpha!==1||m.b||m.c||!(s>0)||s>1.6||a.fallTimer>0||a.grabbedBy||a.rearFinish||a.lift||a.splitPiece||typeof OffscreenCanvas==='undefined'){n=performance.now();live(ctx,a);takte(e,performance.now()-n);e.key='';return true}
   var key=(a.team+(Math.cos(a.a||0)>=0?'r':'l')+(Math.sin(a.a||0)<-.42?'h':'v')+(a.kneeTimer>0?'k':''));
   if(!teuer){n=performance.now();live(ctx,a);takte(e,performance.now()-n);e.at=n;e.key='';return true}
   n=performance.now();var alt=!!e.bmp&&(e.key!==key||Math.abs(s/e.s-1)>.05);if(alt)e.g=8;if(!e.bmp||dran[a.id]||alt&&(n-e.at>160||Math.abs(s/e.s-1)>.2)||n-e.at>600)male(a,e,s,live,key,n);
   else if(e.tip){a.weaponTipX=a.x+e.tip[0];a.weaponTipY=a.y+e.tip[1];a.contactPoint=e.contact;a.reach=e.reach}
   ctx.drawImage(e.bmp,Math.round((a.x-e.x)*s)/s+e.x-e.ax/e.s,Math.round((a.y-e.y)*s)/s+e.y-e.ay/e.s,e.bmp.width/e.s,e.bmp.height/e.s);return true}};
 function takte(e,ms){e.ms=e.ms?e.ms+(ms-e.ms)*.2:ms}
 var c=null;function male(a,e,s,live,key,n){gemalt++;var g=a.g,k=Math.max(1,(g.height||180)/180)*(g.statureWide||1),bx=110*k,top=125*k,un=40*k,w=Math.ceil(2*bx*s)+3,h=Math.ceil((top+un)*s)+3,q;if(!c)c=new OffscreenCanvas(w,h);if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  q=c.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,w,h);q.imageSmoothingEnabled=false;e.ax=Math.floor(bx*s)+1+(s*a.x-Math.floor(s*a.x));e.ay=Math.floor(top*s)+1+(s*a.y-Math.floor(s*a.y));q.setTransform(s,0,0,s,e.ax-s*a.x,e.ay-s*a.y);
  live(q,a);if(e.bmp)e.bmp.close();e.bmp=c.transferToImageBitmap();e.s=s;e.x=a.x;e.y=a.y;e.key=key;e.at=n;e.tip=a.weaponTipX!==undefined?[a.weaponTipX-a.x,a.weaponTipY-a.y]:null;e.contact=a.contactPoint;e.reach=a.reach;takte(e,performance.now()-n)}}

// ── Nachthemd, Schlafmütze, Hausrat ── gezeichnet in Figurenkoordinaten (Hüfte 0/−30, Fuß 0/0), nur in diesem Rahmen; das Hemd liegt über Beinen und Gürtel und unter Armen und Waffe
function hell(c,f){var n=parseInt(c.slice(1),16);return'rgb('+[n>>16,n>>8&255,n&255].map(function(v){return Math.max(0,Math.min(255,Math.round(v*f)))}).join()+')'}
function hemd(c,a){var g=a.g,f=g.appearance&&g.appearance.cloth||'#e9e2cf',w=a.moveSpeed>5&&!a.down?Math.sin(a.phase||0)*3:0,i,y,b,d=hell(f,.74),R=function(x,y,w,h,s){c.fillStyle=s;c.fillRect(x,y,w,h)};
 if(g.body.belly.missing||g.body.chest.missing)return;for(i=0;i<8;i++){y=-32+i*3;b=9+i*.7;R(-b+w*i/8-1,y,b*2+2,3,'#3a332c');R(-b+w*i/8,y,b*2,3,f)}
 R(-9+w*.4,-24,1,14,d);R(-3+w*.6,-20,1,11,d);R(4+w*.6,-25,1,16,d);R(8+w*.5,-18,1,9,d);R(-15+w,-9,30,1,d);R(-8,-32,16,1,hell(f,.88));
 var bl=Math.max(0,100-Math.min(g.body.belly.hp,g.body.chest.hp,g.body.lt.missing?0:g.body.lt.hp,g.body.rt.missing?0:g.body.rt.hp));if(bl>25){R(-5,-30,5,6,'#8e2b26');R(-3,-25,4,5,'#a5352d')}if(bl>50){R(1,-24,6,7,'#8e2b26');R(-8+w,-14,4,4,'#a5352d')}}
function muetze(P,f){var h=P.head,s=P.back?1:-1,d=hell(f,.66),i,T=[[-9,-13,18,4],[-8,-16,16,3],[-6,-19,14,3],[-3,-22,12,3],[1,-25,10,3],[6,-26,8,3],[11,-24,5,4],[13,-20,4,5],[14,-15,3,4]],R=function(a,y,w,q,c){P.rect(h.x+(s<0?-a-w:a),h.y+y,w,q,c)};
 for(i=0;i<T.length;i++)R(T[i][0]-1,T[i][1]-1,T[i][2]+2,T[i][3]+1,'#2b2620');for(i=0;i<T.length;i++){R(T[i][0],T[i][1],T[i][2],T[i][3],f);R(T[i][0]+T[i][2]-2,T[i][1],2,T[i][3],d)}R(-10,-10,20,4,'#2b2620');R(-9,-10,18,3,'#d9ceb4');R(12,-12,6,6,'#2b2620');R(13,-11,4,4,'#d9ceb4')}
function kleider(M){var wer=null,c=null,W0=M.layerWho,T0=M.layerTap,F0=M.figureDecor;
 M.layerWho=function(a,ctx){if(W0)W0.apply(this,arguments);wer=a&&a.g&&a.g.nachthemd&&!a.unarmored?a:null;c=ctx};
 M.layerTap=function(n){if(T0)T0.apply(this,arguments);if(n==='head'&&wer){var a=wer;wer=null;if(a.splitPiece!=='upper')hemd(c,a)}};
 M.figureDecor=function(a,P){if(F0)F0.apply(this,arguments);if(P.layer==='front'&&a&&a.g&&a.g.schlafmuetze&&!a.g.body.head.missing&&!P.armored&&!P.portrait)muetze(P,a.g.schlafmuetze)};
 var WA=M.weaponArt;if(WA){var d0=WA.draw,s0=WA.sprite,p0=WA.dripPoint;
  WA.sprite=function(it,blut){return it&&it.hausrat?ratBild(it.hausrat,blut):s0.apply(this,arguments)};
  WA.dripPoint=function(it){return it&&it.hausrat?[24,0]:p0.apply(this,arguments)};
  WA.draw=function(ctx,it,o){if(!it||!it.hausrat)return d0.apply(this,arguments);o=o||{};var s=ratBild(it.hausrat,o.blood==null?it.blood||0:o.blood),k=o.scale==null?1:o.scale;ctx.save();ctx.translate(o.x||0,o.y||0);ctx.rotate(o.angle||0);ctx.scale(k,k);ctx.imageSmoothingEnabled=false;ctx.drawImage(s.canvas,-s.ox,-s.oy);ctx.restore()}}
}
// Griff liegt bei 0/0, das schwere Ende rechts (wie weapon-art.js)
var RB={},RM={
 pan:function(R){R(-7,-2,17,4,'#2c2622');R(-6,-1,15,2,'#6d4a2c');R(-6,-1,15,1,'#93683f');R(10,-9,18,18,'#1c1e22');R(8,-6,22,12,'#1c1e22');R(11,-8,16,16,'#3a3f47');R(9,-5,20,10,'#3a3f47');R(13,-6,12,12,'#252930');R(12,-7,9,1,'#7d8794');R(10,-5,1,6,'#69727e');R(17,-2,5,4,'#e8d9a0');R(18,-1,2,2,'#e0a02e')},
 poker:function(R){R(-7,-2,12,4,'#241f1c');R(-6,-1,10,2,'#8b6a3c');R(4,-1,27,3,'#1f2124');R(4,-1,26,1,'#767d86');R(25,-7,4,7,'#1f2124');R(26,-6,2,6,'#59606a');R(28,-1,5,2,'#d0552a');R(31,-1,2,2,'#ffb25a')},
 candlestick:function(R){R(-8,-5,4,10,'#4a3413');R(-7,-4,3,8,'#c9993f');R(-4,-2,22,4,'#4a3413');R(-4,-1,22,2,'#c9993f');R(-3,-1,20,1,'#f0cf7a');R(4,-3,3,6,'#e2b85a');R(12,-3,3,6,'#e2b85a');R(18,-6,4,12,'#4a3413');R(19,-5,2,10,'#d9ab4c');R(22,-2,9,4,'#efe6cc');R(22,1,7,1,'#c9bd9a');R(31,-1,2,2,'#2a211a')},
 knife:function(R){R(-6,-2,11,4,'#241a14');R(-5,-1,9,2,'#7a4c2a');R(5,-3,17,6,'#2e353a');R(5,-2,16,4,'#aeb9bd');R(5,-2,16,1,'#e6eef0');R(21,-1,3,2,'#aeb9bd')},
 rollingpin:function(R){R(-8,-1,40,3,'#3a2818');R(-7,-1,6,2,'#a5794a');R(25,-1,6,2,'#a5794a');R(-1,-4,26,9,'#3a2818');R(0,-3,24,7,'#c79a62');R(0,-3,24,2,'#e3bd85');R(0,3,24,1,'#94683a');R(6,-2,2,2,'#f3ead6');R(15,0,3,2,'#f3ead6')},
 broom:function(R){R(-12,-1,34,3,'#36261a');R(-11,-1,32,2,'#94703f');R(20,-5,4,10,'#6c2f22');for(var i=-6;i<=6;i+=2)R(24,i-(i>0?0:1),11-(i*i)%5,2,i%4?'#c9a254':'#a98039')},
 stool:function(R){R(-6,-2,24,4,'#2f2118');R(-5,-1,22,2,'#8a6238');R(17,-10,8,21,'#2f2118');R(18,-9,6,19,'#a8794a');R(18,-9,2,19,'#c99a62');R(25,-8,9,3,'#8a6238');R(25,6,7,3,'#8a6238')}};
function ratBild(n,blut){var s=blut>.66?2:blut>.2?1:0,k=n+s,b=RB[k],c,g;if(b)return b;c=D.createElement('canvas');c.width=60;c.height=30;g=c.getContext('2d');g.translate(16,15);(RM[n]||RM.pan)(function(x,y,w,h,f){g.fillStyle=f;g.fillRect(x,y,w,h)});
 if(s){g.globalCompositeOperation='source-atop';g.fillStyle='#8f2a26';g.fillRect(20,-9,5,12);g.fillRect(27,-3,5,8);if(s>1){g.fillStyle='#a8352d';g.fillRect(14,-4,9,9);g.fillRect(24,2,8,5)}}
 return RB[k]={canvas:c,ox:16,oy:15,dripPoints:[[24,0]],def:'club'}}
A._ratBild=ratBild;A.RAT=RAT;A.Z=Z;

// Dieselben Bausteine benutzt der Raubzug (raubkampf.js, RZ5): Kampfschluss, Ergebnis und Buchung einer Runde, Sparmaler, Tonkerne
A.teile={eckig:eckig,lebt:lebt,aus:aus,runde:runde,buchen:buchen,sparen:sparen,tonkerne:tonkerne};
G.AT3NACHTKAMPF=A;if(typeof module!=='undefined'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:globalThis);
