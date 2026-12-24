// WAS DIE DATEI TUT: FS4 (NATUERLICH_FAHRPLAN.md): Prüfseite natur-editor.html für Könnerstufe und Selbstsicherheit, zwei Kämpfer nebeneinander, je zwei Regler. Echte Figuren (sim.js, arena.js, dist/natur/), isolierte Kopie, kein Speichern, nicht im Spiel.
// Oben stehen PROBEN, damit man die beiden Zahlen sieht: vier Faustschläge und ihre Antworten aus Skizze 2 (tools/fs-skizze/posen.js) und eine einfache Ausstrahlung. Die richtigen Bewegungen bauen FS5 bis FS10, die richtige Haltung FS34 (dist/natur/haltung.js).
// Ohne die Seite (EINBAU=dist/natur-editor.js in tools/fs-pruef.cjs, fs-ebenen.cjs) melden sich nur die Proben an, im echten Kampf. Für Aufnahmen: window.NED (setz, zeit).
(()=>{
const M=window.MG,N=M.natur,K=N.kern,KO=N.koennen,MU=N.mut,kl=(x,a,b)=>x<a?a:x>b?b:x,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)},P=o=>Object.assign({},K.RUHE,o),G=K.RUHE;
// ══════ Proben: Schlüsselbilder aus Skizze 2 ══════
const ATT={
 slash:{hit:300,K:[[0,G],[170,P({t:6,l:-4,n:-.05,m:[1,-52],o:[17,-60],r:[10,0,0],f:[-10,0,0],k:[.03,-1,0]})],[245,P({t:5,l:4,n:.02,m:[25,-46],o:[13,-60],f:[-10,0,.25],k:[.02,0,0]})],[300,P({t:3,l:8,n:.05,m:[37,-61],o:[10,-57],r:[13,0,0],f:[-9,0,.5],k:[-.03,-1,0]})],[470,P({t:4,l:8,n:.05,m:[21,-70],o:[8,-54],r:[13,0,0],f:[-9,0,.4],x:1})],[680,P({l:5,n:.02,m:[16,-59],o:[13,-54],r:[11,0,0],x:1})],[900,G]]},
 overhead:{hit:470,K:[[0,G],[180,P({t:4,l:-5,n:-.06,m:[-8,-46],o:[22,-56],r:[8,0,0],f:[-12,0,0],k:[0,-1,0]})],[320,P({t:6,l:-9,n:-.1,m:[-17,-63],o:[25,-58],r:[12,-4,-.25],f:[-12,0,0],k:[.06,-2,0],x:-1})],[400,P({t:4,l:2,n:-.01,m:[-1,-79],o:[14,-54],r:[17,-2,-.15],f:[-12,0,.3],k:[.02,0,0],x:3})],[470,P({t:4,l:11,n:.08,m:[37,-64],o:[-4,-50],r:[17,0,0],f:[-11,0,.6],k:[-.05,-1,0],x:1})],[660,P({t:8,l:15,n:.14,m:[22,-36],o:[-14,-54],r:[18,0,0],f:[-8,-2,.7],k:[.02,2,1],x:6})],[850,P({t:6,l:9,n:.06,m:[13,-40],o:[4,-52],r:[15,0,0],f:[-6,-1,.3],k:[-.02,1,0],x:5})],[1250,G]]},
 thrust:{hit:230,K:[[0,G],[130,P({t:4,l:-2,n:-.03,m:[7,-57],o:[19,-58],r:[9,0,0],f:[-11,0,.1],k:[.02,-1,0]})],[230,P({t:3,l:8,n:.05,m:[40,-66],o:[9,-57],r:[16,0,0],f:[-11,0,.55],k:[-.03,-1,0]})],[400,P({t:3,l:5,n:.03,m:[19,-58],o:[12,-55],r:[14,0,0],f:[-10,0,.2],x:1})],[560,P({l:4,x:1})],[760,G]]},
 spin:{hit:330,K:[[0,G],[140,P({t:9,l:7,n:.05,m:[6,-43],o:[18,-62],r:[12,0,0],f:[-10,0,.1],k:[-.03,1,1],x:1})],[240,P({t:12,l:4,n:.03,m:[-8,-38],o:[20,-62],r:[15,0,0],f:[-12,0,.2],k:[-.05,1,2],x:1})],[330,P({t:9,l:10,n:.08,m:[38,-45],o:[12,-60],r:[17,0,0],f:[-12,0,.6],k:[-.08,-1,0],x:1})],[560,P({t:7,l:9,n:.05,m:[20,-49],o:[14,-57],r:[15,0,0],f:[-10,0,.3],x:2})],[780,P({t:4,l:4,x:1})],[1000,G]]}};
const OPF={
 kopf:[[0,G],[55,P({l:-4,n:-.08,k:[-.42,-5,0],m:[15,-50],o:[8,-50],x:-1})],[150,P({t:4,l:-9,n:-.15,k:[-.3,-4,1],m:[20,-44],o:[-10,-52],r:[12,-2,-.15],f:[-13,0,0],x:-3})],[300,P({t:7,l:-3,n:-.04,k:[.12,0,2],m:[18,-41],o:[-7,-45],r:[8,0,0],f:[-15,0,.1],x:-4})],[600,P({t:4,l:4,k:[.05,1,1],m:[16,-52],o:[11,-50],x:-3})],[950,P({x:-2})]],
 leib:[[0,G],[60,P({t:4,l:6,n:.05,k:[.12,2,2],m:[20,-46],o:[14,-46],r:[9,0,0],f:[-10,0,.1],x:-2})],[170,P({t:8,l:12,n:.13,k:[.2,3,3],m:[14,-39],o:[9,-38],r:[7,-2,0],f:[-13,-1,.3],x:-5})],[360,P({t:10,l:11,n:.11,k:[.16,2,3],m:[10,-37],o:[6,-36],r:[6,0,0],f:[-14,0,.35],x:-6})],[750,P({t:7,l:8,n:.06,k:[.1,1,2],m:[11,-39],o:[7,-38],x:-5})],[1250,P({x:-2})]]};
// ══════ Probe der Ausstrahlung aus der Selbstsicherheit ══════
const wuerfel=(n,s)=>{const x=Math.sin(n*127.1+s*311.7)*43758.5453;return x-Math.floor(x)},zu=(p,z,w)=>[p[0]+(z[0]-p[0])*w,p[1]+(z[1]-p[1])*w];
function ausstrahlung(p,mut,t,s,w=1){if(N.kern.ausdruck)return p;/* FS34: die richtige Haltung (natur/haltung.js) legt der Kern darüber */const a=MU.angst(mut)*w,c=MU.sicher(mut)*w;if(!a&&!c)return p;const o=Object.assign({},p);
 if(a){// ängstlich: weicht im Stand zurück, Kopf zwischen den Schultern, Hände weit vorgestreckt, zittert, der Blick springt
  const u=t*1.9+s,i=Math.floor(u),b0=wuerfel(i-1,s)-.5,b1=wuerfel(i,s)-.5,blick=b0+(b1-b0)*sanft((u-i)*7),zi=Math.sin(t*61+s)*a,zj=Math.sin(t*53+s*2)*a;
  o.t+=4*a;o.l-=8*a;o.x-=4*a;o.n-=.025*a;o.k=[o.k[0]+.34*blick*a,o.k[1]+1.5*a,o.k[2]+4*a+zi*.25];o.m=zu(o.m,[23,-62],.7*a);o.o=zu(o.o,[18,-59],.7*a);o.m[0]+=zi*.8;o.m[1]+=zj*.9;o.o[0]+=zj*.8;o.o[1]-=zi*.9}
 if(c){// selbstsicher: aufrecht, Brust heraus, Hände locker unten, langsamer Blick
  o.t-=(o.t-.3)*.7*c;o.l-=(o.l-1)*.7*c;o.n-=.03*c;o.k=[o.k[0]-.05*c+Math.sin(t*.8+s)*.05*c,o.k[1]+.5*c,o.k[2]-1.6*c];o.m=zu(o.m,[17,-41],.75*c);o.o=zu(o.o,[4,-39],.75*c)}
 return o}
// ══════ Anmelden ══════
const PUPPE=new WeakMap(),faust=z=>z.w.id==='fist',mut=z=>z.mut,imSchlag=(s,A)=>{const u=K.schlagzeit(s,A.hit)/A.hit;return u<1?1-sanft(u*1.6):sanft((u-1.35)/1.2)};
const schlagVon=z=>{const p=PUPPE.get(z.a);return p?p.schlag:z.schlag},stufeVon=z=>{const p=PUPPE.get(z.a);return p&&p.schlag?KO.von(z.a,p.schlag).stufe:z.koennen.stufe},trefferVon=z=>{const p=PUPPE.get(z.a);return p?p.treffer:z.treffer};
K.zug('fs4-stand',{rang:0,weich:.22,lauf:true,gilt:z=>faust(z)&&!z.a.surrendered&&(PUPPE.has(z.a)||z.a.target!=null)?1:false,haltung:z=>{const s=z.wurf(1)*6;return ausstrahlung(KO.stand(z.t,z.koennen.eigen,s),mut(z),z.t,s)}});
K.zug('fs4-schlag',{ausdruck:false,rang:20,weich:.12,lauf:true,gilt:z=>{const s=schlagVon(z),A=s&&ATT[s.art];if(!faust(z)||!A)return false;const F=KO.forme(A.K,{hit:A.hit,stufe:stufeVon(z)});return s.nach*1000>KO.ende(F)-A.hit?false:s.nr},
 haltung:z=>{const s=schlagVon(z),A=ATT[s.art],p=K.kurve(KO.forme(A.K,{hit:A.hit,stufe:stufeVon(z)}),K.schlagzeit(s,A.hit));return ausstrahlung(p,mut(z),z.t,z.wurf(1)*6,imSchlag(s,A))}});
const wohin=t=>['head','neck'].includes(t.stelle)?OPF.kopf:OPF.leib;
K.zug('fs4-getroffen',{ausdruck:false,rang:30,weich:.06,trotz:['stagger'],gilt:z=>{const t=trefferVon(z),s=schlagVon(z);if(!faust(z)||!t||t.geblockt||t.fern||s&&!s.traf&&t.seit>.12)return false;return t.seit*1000<KO.ende(KO.forme(wohin(t),{stufe:z.koennen.eigen,art:'getroffen'}))*.85?t.nr:false},
 haltung:z=>{const t=trefferVon(z);return ausstrahlung(K.kurve(KO.forme(wohin(t),{stufe:z.koennen.eigen,art:'getroffen'}),t.seit*1000),mut(z),z.t,z.wurf(1)*6,sanft(t.seit/.9))}});
const $=id=>document.getElementById(id);if(!$('natBuehne'))return;

// ══════ Die Seite ══════
const S=M.s,W={modus:'puppe',zug:'wechsel',blick:'rechts',tempo:1,L:{stufe:1,mut:50},R:{stufe:10,mut:50}},NAMEN=KO.NAMEN,FOLGE=['thrust','slash','spin','overhead'],TITEL={stand:'Stehen',thrust:'Kopfschlag',slash:'Haken',spin:'Brustschlag',overhead:'Schwinger',kopf:'Getroffen am Kopf',leib:'Getroffen in den Bauch'};
const WINKEL={rechts:0,links:Math.PI,vorn:Math.PI/2,hinten:-Math.PI/2},ABST=96,RUH=1,PER=2.35,mutWort=m=>m<20?'Todesangst':m<40?'ängstlich':m<=60?'gefasst':m<=80?'selbstsicher':'unerschütterlich';
M.skillMoves.active=true;if(M.gait)M.gait.active=true;M.benchmarkTimeLimit=1e9;let figs=[],uhr=0,letzt=performance.now(),halt=false,beiSeite=null,neuKampf=0;
const setzStufe=(g,l)=>{const v=(l-.5)*10;for(const o of[g.moves,g.mastery])for(const k in o||{})o[k]=v;for(const k of['strength','stamina','agility','reflex','precision','block','balance','toughness','experience'])if(k in g.stats)g.stats[k]=v};
function los(){if(S.battle)try{M.endBenchmark(-1,'Prüfseite')}catch(e){}const kampf=W.modus==='kampf',err=M.startBenchmark({count:1,count0:kampf?1:2,count1:1,role0:'Soldat',role1:'Soldat',weapon0:'gladius',weapon1:'gladius',shield0:'none',shield1:'none',armor0:'none',armor1:'none',quality0:1,quality1:1,seed:kampf?W.seed??Math.floor(Math.random()*1e6):4242});
 if(err){$('meldung').textContent='Fehler: '+err;return}const b=S.battle;M.benchmarkFinale=false;S.options.closeups='off';uhr=0;b.particles=[];
 for(const a of b.actors)for(const k of['equipment','enemyGear'])if(a.g[k])Object.assign(a.g[k],{weapon:null,secondary:null,shield:null,armor:{}});
 // Immer dieselben zwei Leute gleicher Größe: verschieden sind nur die Zahlen
 const L=kampf?b.actors:b.actors.filter(a=>a.team===0);L.forEach((a,i)=>{Object.assign(a.g.appearance,i?{skin:'#b98555',shade:'#7d5637',hair:'#d9bd6e',style:1,beard:2}:{skin:'#d3a078',shade:'#96684a',hair:'#5b4130',style:2,beard:0});a.g.height=180;a.g.weight=84;a.seed=i*3});
 const A=M.arenaSize(),F=M.roundField?.()?M.fieldGeom():{cx:A.width/2,cy:A.height/2},cx=F.cx,cy=F.cy;beiSeite=null;
 if(kampf){figs=L.map((a,i)=>{setzStufe(a.g,W[i?'R':'L'].stufe);const n=M.createCombatActor(a.g,a.team,0);n.id=a.id;n.seed=a.seed;n.cool=a.cool;n.x=cx+(i?48:-48);n.y=cy;n.a=i?Math.PI:0;b.actors[b.actors.indexOf(a)]=n;return n});
  M.battleCamera=(bb,w,h,BW,BH)=>{const[p,q]=figs,z=kl(Math.min(BW/(Math.abs(p.x-q.x)+150),BH/(Math.abs(p.y-q.y)+130)),1.5,6);return{zoom:z,x:kl((p.x+q.x)/2,BW/z/2,BW-BW/z/2),y:kl((p.y+q.y)/2-22,BH/z/2,BH-BH/z/2)}}}
 else{figs=L;figs.forEach((a,i)=>{Object.assign(a,{x:cx+(i-.5)*ABST,y:cy,puppet:{hold:true},gaitOff:true,state:'idle',cool:9,moveSpeed:0,energy:100});PUPPE.set(a,{schlag:null,treffer:null,n:-1})});
  beiSeite=b.actors.find(a=>a.team===1);Object.assign(beiSeite,{x:-900,y:-900,puppet:{hold:true},gaitOff:true,moveSpeed:0});
  M.battleCamera=(bb,w,h,BW,BH)=>({zoom:Math.min(BW/(ABST+112),BH/118),x:cx+(W.blick==='links'?-9:W.blick==='rechts'?9:0),y:cy-33})}
 M.focus?.(null);regler()}
const reihe=()=>W.zug==='wechsel'?FOLGE:W.zug==='getroffen'?['kopf','leib']:[W.zug];
// Beide im selben Takt: Pause, Bewegung, Pause
function fuehre(){const b=S.battle;if(!b||W.modus!=='puppe')return;const n=Math.floor(uhr/PER),t=uhr-n*PER-RUH,R=reihe(),was=R[n%R.length];
 figs.forEach((a,i)=>{const q=W[i?'R':'L'],p=PUPPE.get(a);a._ksLevel=q.stufe;a._ksDev=!!W.abweichen;MU.fest(a,q.mut);a.a=WINKEL[W.blick];a.state='idle';a.x=S.battle&&figs[i].x;a.wind=a.swing=a.hit=0;a.contactPoint=null;a.pendingStrike=null;a.retreat=q.mut<28?1:0;a.shoutTimer=0;a.facePain=0;p.schlag=p.treffer=null;p.was='stand';
  const A=ATT[was];if(A){const H=A.hit/1000,d=t+H;if(d>=0){p.schlag={art:was,nr:n+1,bis:Math.max(0,-t),nach:Math.max(0,t),gesamt:H,traf:t>=0};p.was=was;if(t>-.09&&t<.2)a.shoutTimer=1}}
  else if(OPF[was]&&t>=0){p.treffer={seit:t,stelle:was==='kopf'?'head':'belly',nr:n+1};p.was=was;if(t<.9)a.facePain=1}})}
const lab=$('schild'),lx=lab.getContext('2d');
function beschrifte(){const c=$('arenaCanvas'),V=M.arenaView;if(!V||!S.battle)return;if(lab.width!==c.width||lab.height!==c.height){lab.width=c.width;lab.height=c.height}lx.clearRect(0,0,lab.width,lab.height);const g=Math.max(12,Math.round(lab.width/38));lx.textAlign='center';
 figs.forEach((a,i)=>{const m=MU.von(a),l=W.modus==='puppe'?W[i?'R':'L'].stufe:KO.eigen(a),kampf=W.modus==='kampf',x=kampf?lab.width*(i?.77:.23):kl((a.x-V.cx)*V.scale+V.width/2,g*6,lab.width-g*6),y=kampf?g*2.6:Math.max(g*2.4,(a.y-V.cy)*V.scale+V.height/2-88*V.scale),s=(t,dy,f,gr)=>{lx.font=`700 ${gr}px "Courier Prime",monospace`;lx.fillStyle='#000b';lx.fillText(t,x+1.5,y+dy+1.5);lx.fillStyle=f;lx.fillText(t,x,y+dy)};
  s((kampf?(i?'Rechts: ':'Links: '):'')+NAMEN[l]+' · Stufe '+l,-g*1.15,'#ffe0a0',g);s(mutWort(m)+' · '+Math.round(m),0,m<40?'#f0a58c':m>60?'#b9e0a2':'#eae4cd',g*.86)});
 const was=W.modus==='puppe'?TITEL[PUPPE.get(figs[0])?.was]||'':'';if($('was').textContent!==was)$('was').textContent=was}
const TEIL={erfahrung:'Erfahrung',moral:'Moral',gegner:'gegen den Gegner',ueberzahl:'Überzahl',wunden:'Wunden',blut:'Blutverlust',puste:'Erschöpfung',gefallen:'Gefallene Kameraden'};let zuletzt=0;
function rechnung(){if(W.modus!=='kampf'||performance.now()-zuletzt<250)return;zuletzt=performance.now();const T=figs.map(a=>MU.teile(a)),z=v=>(v=Math.round(v))?(v>0?'+':'−')+Math.abs(v):'0';$('rechnung').innerHTML='<tr><th></th><th>links</th><th>rechts</th></tr><tr><td>Mitte</td><td>50</td><td>50</td></tr>'+Object.keys(TEIL).map(k=>`<tr><td>${TEIL[k]}</td>${T.map(t=>`<td>${z(t[k])}</td>`).join('')}</tr>`).join('')+`<tr><td>Ziel</td>${T.map(t=>`<td>${t.summe.toFixed(0)}</td>`).join('')}</tr><tr><td>gezeigt (träge)</td>${figs.map(a=>`<td><b>${MU.von(a).toFixed(0)}</b></td>`).join('')}</tr>`}
// ══════ Bedienung ══════
function regler(){const p=W.modus==='puppe';for(const s of['L','R']){$('st'+s).value=W[s].stufe;$('mu'+s).value=W[s].mut;$('st'+s+'w').textContent=W[s].stufe+' · '+NAMEN[W[s].stufe];$('mu'+s+'w').textContent=p?W[s].mut+' · '+mutWort(W[s].mut):'wird gerechnet';$('mu'+s).disabled=!p}
 $('nurPuppe').hidden=!p;$('nurKampf').hidden=p;$('mPuppe').classList.toggle('an',p);$('mKampf').classList.toggle('an',!p);$('zug').value=W.zug;$('blick').value=W.blick}
for(const s of['L','R']){$('st'+s).oninput=()=>{W[s].stufe=+$('st'+s).value;regler()};$('st'+s).onchange=()=>{if(W.modus==='kampf')los()};$('mu'+s).oninput=()=>{W[s].mut=+$('mu'+s).value;regler()}}
const VOR={koennen:[1,50,10,50],mut:[6,5,6,95],beides:[2,95,9,10]};document.querySelectorAll('[data-vor]').forEach(k=>k.onclick=()=>{const v=VOR[k.dataset.vor];Object.assign(W.L,{stufe:v[0],mut:v[1]});Object.assign(W.R,{stufe:v[2],mut:v[3]});if(W.modus==='kampf'){W.modus='puppe';los()}else regler()});
$('mPuppe').onclick=()=>{W.modus='puppe';los()};$('mKampf').onclick=()=>{W.modus='kampf';los()};$('neu').onclick=()=>los();$('zug').onchange=()=>{W.zug=$('zug').value;uhr=0};$('blick').onchange=()=>{W.blick=$('blick').value};$('abw').onchange=()=>{W.abweichen=$('abw').checked};
$('tempo').onchange=()=>{W.tempo=+$('tempo').value};$('halt').onclick=()=>{halt=!halt;$('halt').textContent=halt?'Weiter':'Anhalten';if(S.battle)S.battle.paused=halt};
// Die Uhr der Vorführung und die Kampfuhr laufen gleich schnell (Bilduhr der Figuren kommt aus dem Kampf)
function bild(){const t=performance.now(),dt=Math.min(.1,(t-letzt)/1000);letzt=t;S.options.speed=W.tempo;if(!halt)uhr+=dt*W.tempo;fuehre();if(W.modus==='kampf'){const b=S.battle;rechnung();if(b&&(b.result||b.finale)&&!neuKampf){neuKampf=t+3500}if(neuKampf&&t>neuKampf){neuKampf=0;los()}}beschrifte();requestAnimationFrame(bild)}
window.NED={W,setz(o){for(const k in o)typeof o[k]==='object'?Object.assign(W[k],o[k]):W[k]=o[k];regler()},los,PER,RUH,get uhr(){return uhr},set uhr(v){uhr=v},get figs(){return figs}};
los();requestAnimationFrame(bild);
})();
