// WAS DIE DATEI TUT: Kampfeditor 3D (KE1): rechnet mit der Angebotsliste (figur3d-stand/angebot.json). Prüft Trupps, baut die Menüs und verteilt gemischte Ausrüstung. Gebraucht von kampf3d-editor.js, kampf3d-feld.js und dem Test, darum ohne Seite und ohne fremden Zufall.
// Trupp: {t Typ, n Anzahl, k Können, w Wesen, r Rüstung: keine | misch | Stoff | Modell, g Güte 0 bis 6 | misch, h Helm: wie (die Rüstung) | keiner | misch | Kennung, b Gürtel und u Umhang: keiner | misch | Kennung, a Waffe: misch | Kennung, s Schild: keiner | misch | Kennung}
// Waffe und Schild (KE2): Eine Waffe für zwei Hände geht nie mit Schild. Ist der Schild fest gewählt, mischt „Gemischt“ nur Waffen für eine Hand. Sind beide gemischt, geht der Mann mit der großen Waffe ohne Schild
// Alte Links haben nur t, n, k, r, w: Sie bekommen Güte 3, den Helm zur Rüstung und den Gladius ohne Schild, genau wie früher.
// Gemischt: Die Stücke liegen wie Karten in einem Stapel. Erst wenn alle verteilt sind, wird neu gemischt, und zwei Männer bekommen nur dann dasselbe, wenn es nicht anders geht. Gleiche Kampfnummer, gleiche Verteilung.
(function(W){'use strict';
const MAX=100,TRUPPS=8,zahl=(x,a,b,s)=>{x=Math.floor(+x);return x>=a&&x<=b?x:s},hat=(L,id)=>L.some(e=>e.id===id);
const gruppe=e=>e.modell||e.stoff,gueten=(A,r)=>A.ruestung.filter(e=>gruppe(e)===r),zweihand=(A,id)=>A.waffe.some(e=>e.id===id&&e.haende===2);
function trupp(o,A){o=o||{};const r=o.r==='misch'||gueten(A,o.r).length?o.r:'keine',G=gueten(A,r),g=o.g==='misch'&&G.length>1?'misch':G.length?(G.find(e=>e.q===+(o.g??3))||G.find(e=>e.q===3)||G[0]).q:3,eins=(v,L,sonst)=>v==='keiner'||v==='misch'||hat(L,v)?v:sonst,a=o.a==='misch'||hat(A.waffe,o.a)?o.a:'gladius';
 return{t:hat(A.leute,o.t)?o.t:A.leute[0].id,n:zahl(o.n,1,MAX,1),k:zahl(o.k,1,10,5),r,g,h:eins(o.h,A.helm,'wie'),b:eins(o.b,A.guertel,'keiner'),u:eins(o.u,A.umhang,'keiner'),w:A.wesen.includes(o.w)?o.w:'zufall',a,s:zweihand(A,a)?'keiner':eins(o.s,A.schild,'keiner')}}
const gemischt=q=>[q.r,q.g,q.h,q.b,q.u,q.a,q.s].includes('misch');
// Menüs: [[Kennung, Text]]. Zählt nichts davon im Kampf, steht „nur Aussehen“ über dem Menü, sonst am einzelnen Stück
const nurBild=L=>L.length>0&&L.every(e=>!e.werte),text=(e,L)=>e.name+(e.werte||nurBild(L)?'':' (nur Aussehen)');
const menue={r:A=>[['keine','Keine'],['misch','Gemischt'],...[...new Set(A.ruestung.map(gruppe))].map(id=>[id,A.stoffe[id]||text(gueten(A,id)[0],A.ruestung)])],
 g:(A,q)=>{if(q.r==='keine')return[[q.g,'–']];if(q.r==='misch')return[[q.g,'Gemischt']];const G=gueten(A,q.r);return[...(G.length>1?[['misch','Gemischt']]:[]),...G.map(e=>[e.q,e.q+' '+(A.guete[e.q]||'')])]},
 h:A=>[['wie','Wie Rüstung'],['keiner','Keiner'],['misch','Gemischt'],...A.helm.map(e=>[e.id,text(e,A.helm)])],
 b:A=>[['keiner','Einfach'],['misch','Gemischt'],...A.guertel.map(e=>[e.id,text(e,A.guertel)])],
 u:A=>[['keiner','Keiner'],['misch','Gemischt'],...A.umhang.map(e=>[e.id,text(e,A.umhang)])],
 a:A=>[['misch','Gemischt'],...A.waffe.map(e=>[e.id,e.name+(e.haende===2?', zwei Hände':'')+(e.grob?' (noch grob)':'')])],
 s:(A,q)=>zweihand(A,q.a)?[['keiner','Keiner, beide Hände voll']]:[['keiner','Keiner'],['misch','Gemischt'],...A.schild.map(e=>[e.id,e.name])]};
// ══════ Zufall ══════ eigene Reihe je Trupp und Fach, damit der übrige Kampf nichts davon merkt
const wuerfel=(...S)=>{let s=2166136261;for(const c of S.join('/'))s=Math.imul(s^c.charCodeAt(0),16777619);return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const stapel=(L,w)=>{const da=[],neu=()=>{const N=L.slice();for(let i=N.length-1;i>0;i--){const j=Math.floor(w()*(i+1));[N[i],N[j]]=[N[j],N[i]]}da.push(...N)};return ok=>{if(!da.length)neu();let i=da.findIndex(ok);if(i<0&&da.length<=L.length){/* passt nichts mehr, liegt schon der nächste Stapel darunter */neu();i=da.findIndex(ok)}return da.splice(i<0?0:i,1)[0]}};
// Was die ersten n Männer eines Trupps tragen: [{r,h,b,u,a,s}], je Fach ein Eintrag der Liste oder null. fach = Seite und Platz des Trupps
function stuecke(A,q,nr,fach,n=q.n){const G=gueten(A,q.r),K=(f,L)=>stapel([null,...L],wuerfel(nr,fach,f)),je={r:q.r==='misch'?K('r',A.ruestung):q.g==='misch'?stapel(G,wuerfel(nr,fach,'g')):null,h:q.h==='misch'?K('h',A.helm):null,b:q.b==='misch'?K('b',A.guertel):null,u:q.u==='misch'?K('u',A.umhang):null,a:q.a==='misch'?stapel(A.waffe.filter(e=>q.s==='keiner'||q.s==='misch'||e.haende!==2),wuerfel(nr,fach,'a')):null,s:q.s==='misch'?K('s',A.schild):null};
 const fest={r:G.find(e=>e.q===q.g)||null,h:A.helm.find(e=>e.id===q.h)||null,b:A.guertel.find(e=>e.id===q.b)||null,u:A.umhang.find(e=>e.id===q.u)||null,a:A.waffe.find(e=>e.id===q.a)||null,s:A.schild.find(e=>e.id===q.s)||null},schon=new Set(),aus=[];
 for(let i=0;i<n;i++){const m={};let k='';for(const f of['r','h','b','u','a','s']){m[f]=f==='s'&&m.a&&m.a.haende===2?null:je[f]?je[f](e=>!schon.has(k+(e?e.id:'')+'|')):fest[f];k+=(m[f]?m[f].id:'')+'|';schon.add(k)}/* der Helm zur Rüstung: gleicher Stoff, gleiche Güte */if(q.h==='wie')m.h=m.r;aus.push(m)}return aus}
// Für den Rechenkern: Teil → {stoff, q}. teile = die acht Teile aus schaden-werte.js
const schutz=(m,teile)=>{const o={},von=e=>({stoff:e.stoff,q:e.q});for(const n of teile){const e=n==='helm'?m.h:m.r;if(e&&e.werte)o[n]=von(e)}if(m.b&&m.b.werte)o.belt=von(m.b);return o};
// Für den Rechenkern: Waffe und Schild. Gladius ohne Schild gibt nichts dazu, dann rechnet er Zeichen für Zeichen wie früher
const haende=m=>({...(m.a&&m.a.id!=='gladius'?{waffe:m.a.id}:{}),...(m.s?{schild:m.s.id}:{})});
// Für den Zeichner (F3.baue)
const stueckBild=e=>e?{material:e.stoff,q:e.q,...(e.modell?{modell:e.modell,nr:e.modell}:{})}:null;
// Eine Seite auf genau z Leute bringen: Die Trupps wachsen und schrumpfen im gleichen Verhältnis, jeder behält mindestens einen Mann. Sind es mehr Trupps als Leute, fallen die letzten weg
function groesse(L,z){z=zahl(z,1,MAX,1);L=L.slice(0,z);const s=L.reduce((a,q)=>a+q.n,0),W=L.map(q=>q.n/s*z),N=W.map(v=>Math.max(1,Math.floor(v)));let d=z-N.reduce((a,b)=>a+b,0);
 while(d){let b=-1;for(let i=0;i<N.length;i++){if(d<0&&N[i]<2)continue;if(b<0||(d>0?W[i]-N[i]>W[b]-N[b]:W[i]-N[i]<W[b]-N[b]))b=i}N[b]+=Math.sign(d);d-=Math.sign(d)}return L.map((q,i)=>({...q,n:N[i]}))}
const A={MAX,TRUPPS,zahl,trupp,gemischt,gueten,gruppe,menue,nurBild,wuerfel,stuecke,schutz,haende,zweihand,bild:stueckBild,groesse};W.K3DWAHL=A;if(typeof module==='object'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:globalThis);
