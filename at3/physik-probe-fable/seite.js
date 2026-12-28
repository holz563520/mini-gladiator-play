// WAS DIE DATEI TUT: Physik-Probe (Fable-Vergleich), Schritt a: Hauptkern der Testseite at3/physik-probe-fable.html. Stellt echte Kämpfer aus den Spieldaten auf
// (M.makeGladiator, echte Waffen, Schilde, Rüstungen), zeichnet sie entweder selbst mit dem alten Zeichner (wie heute, zugleich der Rückfallweg) oder verteilt sie auf
// Zeichenkerne (zeichenkern.js) und setzt deren Bilder zusammen. Misst Bilder je Sekunde, Zeichenzeit, längsten Kern, Zusammensetzen. window.PP für tools/physik-probe-fable-messen.cjs.
// Das Spiel lädt diese Datei nie. Nichts wird gespeichert.
'use strict';
(()=>{
const M=window.MG,$=id=>document.getElementById(id),V=((document.currentScript&&document.currentScript.src||'').match(/[?&]v=([^&]+)/)||[])[1]||'';
const FELD=8,KERNE=navigator.hardwareConcurrency||4,ALLE=Math.max(1,KERNE-2);      // ein Kern bleibt für Bedienung und Bild, einer für den Kampf (ab Schritt b)
const ZUSTAND=['idle','move','guard','attack'],cv=$('pp'),cx=cv.getContext('2d');
let groesse=10,kerne=0,art='streifen',einfach=false,pause=false,lupe=1,uhr=0,letzt=0,ausfall='';

// ── Echte Kämpfer aus den Spieldaten: 40 verschiedene, fester Zufall, alle Nahkampfwaffen, Schilde und Rüstungen reihum ──
const leute=(()=>{const zufall=Math.random;let s=20261227;Math.random=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 try{const waffen=M.weaponDefs.filter(d=>!d.ammo),einhand=/^(dagger|short|gladius|long|axe|club|mace|spear)$/,schilde=['roundshield','scutum',null,'smallshield','buckler','tower'],ruest=['leather','metal','none'],aus=[];
  for(let i=0;i<40;i++){const g=M.makeGladiator(i%5,true),w=waffen[i%waffen.length],haupt=M.makeItem('weapon',w.id,2),sh=einhand.test(w.id)?schilde[i%schilde.length]:null,r=ruest[i%ruest.length];
   haupt.blood=0;g.id='pp-'+i;g.dead=false;g.role='Soldat';g.enemyGear={weapon:null,secondary:haupt,shield:sh?M.makeItem('shield',sh,2):null,armor:{}};
   if(r!=='none')for(const d of M.armorDefs)if((i+d.id.length)%3)g.enemyGear.armor[d.id]=M.makeItem('armor',d.id,2,r);
   aus.push(g)}return aus}finally{Math.random=zufall}})();

// ── Aufstellung: zwei Haufen, die sich gegenüberstehen. Je mehr Kämpfer, desto kleiner die Figur (wie beim Herauszoomen) ──
let S=1,n=0,ort=new Float32Array(0),reihe=new Int32Array(0);
function aufstellen(){const W=cv.width,H=cv.height,je=groesse,bw=W*.47,bh=H*.78,oben=H*.2,smax=.9*W/1040,e=Math.sqrt(bw*bh/je);S=Math.min(smax,e/78);
 const ab=Math.min(e,96*S),zeilen=Math.max(1,Math.min(je,Math.floor(bh/ab))),spalten=Math.ceil(je/zeilen),y0=oben+(bh-zeilen*ab)/2;n=je*2;ort=new Float32Array(n*2);
 for(let i=0;i<n;i++){const t=i%2,k=i>>1,sp=Math.floor(k/zeilen),ze=k%zeilen;
  ort[i*2]=Math.round(W/2+(t?1:-1)*(ab*.55+sp*ab));ort[i*2+1]=Math.round(y0+(ze+.8)*ab)}
 reihe=Int32Array.from({length:n},(x,i)=>i).sort((a,b)=>ort[a*2+1]-ort[b*2+1]||a-b)}      // von hinten nach vorn: was weiter unten steht, liegt darüber
// Die Werte je Figur für den Augenblick t: [Kämpfer, x, y, Blick, Zustand, Schrittphase, Schlag, Team]
function werte(von,bis,t){const f=new Float32Array((bis-von)*FELD);for(let q=von;q<bis;q++){const i=reihe[q],j=(q-von)*FELD,u=(t*.25+i*.137)%1,z=u<.3?0:u<.6?1:u<.72?2:3;
  f[j]=i>>1;f[j+1]=ort[i*2];f[j+2]=ort[i*2+1];f[j+3]=i%2?Math.PI:0;f[j+4]=z;f[j+5]=t*8+i;f[j+6]=z===3?(u-.72)/.28:0;f[j+7]=i%2}return f}
function grund(){const W=cv.width,H=cv.height;cx.setTransform(1,0,0,1,0,0);cx.fillStyle='#b59a6a';cx.fillRect(0,0,W,H);cx.fillStyle='#a78b5c';for(let i=0;i<14;i++)cx.fillRect((i*197)%W,H*.2+((i*113)%Math.round(H*.75)),Math.round(W*.05),Math.max(2,Math.round(H*.006)));cx.fillStyle='#5b4632';cx.fillRect(0,0,W,Math.round(H*.12))}

// ── Wie heute: der Hauptkern zeichnet jede Figur selbst (zugleich der Rückfallweg) ──
const akteure=[],eins=[null];
function akteur(i){return akteure[i]||(akteure[i]={g:null,team:0,ammo:0,energy:100,index:i,baseX:0,baseY:0,down:false,fallSide:-1,id:'pp-'+i,cool:0,x:0,y:0,z:0,a:0,state:'idle',moveSpeed:0,phase:0,swingKind:'slash',swing:0,closeCombat:true})}
function selbst(t){const t0=performance.now();grund();const f=werte(0,n,t),s=S/.6;cx.imageSmoothingEnabled=false;
 for(let i=0;i<n;i++){const j=i*FELD,a=akteur(i);a.g=leute[f[j]%leute.length];a.a=f[j+3];a.state=ZUSTAND[f[j+4]];a.moveSpeed=f[j+4]===1?40:0;a.phase=f[j+5];a.swing=f[j+6];a.team=f[j+7];a.x=0;a.y=0;
  cx.setTransform(s,0,0,s,f[j+1],f[j+2]);if(einfach){cx.scale(.6,.6);M.renderSimpleFigure(cx,a)}else{eins[0]=a;M.renderLudusActors(cx,eins)}}
 cx.setTransform(1,0,0,1,0,0);const ms=performance.now()-t0;zaehle({zeichnen:ms,laengster:ms,setzen:0,umlauf:0})}

// ── Zeichenkerne ──
const helfer=[],DIREKT=typeof cv.transferControlToOffscreen==='function',ARTNAME={streifen:'Streifen',ebene:'Ebenen',direkt:'Direkt',haupt:'Hauptkern'};let nr=0,offen=0,teile=[],fertig=null,gesendet=0;
function kern(i){if(helfer[i])return helfer[i];const h=helfer[i]={w:null,bereit:false,ladeMs:0};
 try{h.w=new Worker('physik-probe-fable/zeichenkern.js?v='+V);}catch(e){rueckfall('Zeichenkern lässt sich nicht starten');return h}
 h.w.onerror=e=>rueckfall('Zeichenkern '+(i+1)+': '+(e.message||'Fehler'));
 h.w.onmessage=e=>{const d=e.data;if(d.t==='bereit'){h.ladeMs=d.ms;h.w.postMessage({t:'leute',gs:leute})}else if(d.t==='leute'){h.bereit=true;schichten()}else if(d.t==='flaeche'){}else if(d.t==='fehler')rueckfall('Zeichenkern '+(i+1)+': '+d.text);else if(d.t==='bild')bild(i,d)};
 if(DIREKT){const c=h.schicht=document.createElement('canvas');c.className='schicht';c.style.display='none';cv.parentNode.insertBefore(c,$('meter'));const off=c.transferControlToOffscreen();h.w.postMessage({t:'flaeche',canvas:off},[off])}
 h.w.postMessage({t:'lade'});return h}
function schichten(){const k=zahl();helfer.forEach((h,i)=>{if(h.schicht)h.schicht.style.display=art==='direkt'&&i<k&&h.bereit?'block':'none'})}
function rueckfall(text){ausfall=text;kerne=0;$('kerne').value='0';offen=0;if(fertig)fertig.forEach(x=>x.bild&&x.bild.close());fertig=null;$('fehler').textContent=text+'. Der Hauptkern zeichnet wie heute.'}
function zahl(){return kerne==='alle'?ALLE:+kerne}
function alleBereit(){const k=zahl();let ok=true;for(let i=0;i<k;i++)if(!kern(i).bereit)ok=false;return ok}
function wirklich(){if(art==='direkt')return DIREKT?'direkt':'ebene';if(art==='ebene')return 'ebene';const k=zahl(),m=Math.ceil(n/k),cw=Math.ceil(200*S),ch=Math.ceil(150*S);return m*cw*ch>16e6||m>400?'ebene':'streifen'}      // zu viele Zellen: nur als Ebene
function sende(t){const k=Math.min(zahl(),n),A=wirklich(),W=cv.width,H=cv.height;nr++;offen=k;teile=[];gesendet=performance.now();
 for(let c=0;c<k;c++){const von=Math.floor(c*n/k),bis=Math.floor((c+1)*n/k),m=bis-von,f=werte(von,bis,t),T={von,bis,art:A,bild:null,ms:0};
  if(A==='streifen'){T.cw=Math.ceil(200*S);T.ch=Math.ceil(150*S);T.ax=T.cw>>1;T.ay=Math.round(T.ch*.78);T.spalten=Math.max(1,Math.ceil(Math.sqrt(m*T.ch/T.cw)));T.W=T.spalten*T.cw;T.H=Math.ceil(m/T.spalten)*T.ch}else{T.W=W;T.H=H}
  teile.push(T);helfer[c].w.postMessage({t:'bild',nr,f,art:A,einfach,s:S,W:T.W,H:T.H,spalten:T.spalten,cw:T.cw,ch:T.ch,ax:T.ax,ay:T.ay},[f.buffer])}}
function bild(c,d){if(d.nr!==nr||!teile[c]){d.bild&&d.bild.close();return}teile[c].bild=d.bild;teile[c].ms=d.ms;if(--offen===0){if(fertig)fertig.forEach(x=>x.bild&&x.bild.close());fertig=teile;fertig.umlauf=performance.now()-gesendet;teile=[];
  if(fertig[0].art==='direkt'){let sum=0,max=0;for(const T of fertig){sum+=T.ms;max=Math.max(max,T.ms)}zaehle({zeichnen:sum,laengster:max,setzen:0,umlauf:fertig.umlauf});fertig=null;grund();if(!pause)sende(uhr)}}}      // direkt: nichts zusammenzusetzen, gleich das nächste Bild; der Zeichenkern wartet selbst auf sein Bildsignal
function setze(){const t0=performance.now();grund();cx.imageSmoothingEnabled=false;let sum=0,max=0;
 for(const T of fertig){sum+=T.ms;max=Math.max(max,T.ms);if(T.art==='direkt'){}else if(T.art==='ebene')cx.drawImage(T.bild,0,0);else for(let q=T.von;q<T.bis;q++){const i=reihe[q],z=q-T.von;cx.drawImage(T.bild,(z%T.spalten)*T.cw,Math.floor(z/T.spalten)*T.ch,T.cw,T.ch,ort[i*2]-T.ax,ort[i*2+1]-T.ay,T.cw,T.ch)}T.bild&&T.bild.close();T.bild=null}
 zaehle({zeichnen:sum,laengster:max,setzen:performance.now()-t0,umlauf:fertig.umlauf});fertig=null}

// ── Messen und Anzeige ──
let fenster={t0:0,bilder:0,zeichnen:0,laengster:0,setzen:0,umlauf:0},stand={fps:0,zeichnen:0,laengster:0,setzen:0,umlauf:0},mess=null;
function zaehle(x){fenster.bilder++;for(const k of['zeichnen','laengster','setzen','umlauf'])fenster[k]+=x[k];if(mess){mess.bilder++;for(const k of['zeichnen','laengster','setzen','umlauf'])mess[k]+=x[k]}}
function anzeige(jetzt){if(jetzt-fenster.t0<1000)return;const b=Math.max(1,fenster.bilder),r=x=>(x/b).toFixed(1);stand={fps:fenster.bilder*1000/(jetzt-fenster.t0),zeichnen:fenster.zeichnen/b,laengster:fenster.laengster/b,setzen:fenster.setzen/b,umlauf:fenster.umlauf/b};
 const k=zahl();$('meter').innerHTML='<b>'+stand.fps.toFixed(stand.fps<10?1:0)+'</b> Bilder/s · '+n+' Figuren ('+(einfach?'einfach':'voll')+')<br>Zeichnen <b>'+r(fenster.zeichnen)+'</b> ms'+(k?' · längster Kern <b>'+r(fenster.laengster)+'</b> ms · Setzen <b>'+r(fenster.setzen)+'</b> ms':'')+
  '<br>Kerne: '+(k?'1 Hauptkern + <b>'+k+'</b> Zeichenkern'+(k>1?'e':'')+' ('+ARTNAME[wirklich()]+')':'<b>1</b> (Hauptkern zeichnet, wie heute)')+' · Gerät hat '+KERNE+'<br>Kampf: kommt mit Schritt b · Kampftempo –';
 fenster={t0:jetzt,bilder:0,zeichnen:0,laengster:0,setzen:0,umlauf:0}}
function bildlauf(jetzt){requestAnimationFrame(bildlauf);const dt=Math.min(.1,(jetzt-letzt)/1000||0);letzt=jetzt;if(!pause)uhr+=dt*lupe;
 if(cv.width!==groesseW()){passe();}
 if(zahl()===0){if(!pause||!fenster.bilder)selbst(uhr)}
 else if(!alleBereit()){if(!fenster.bilder){grund();cx.fillStyle='#2a1710';cx.font=Math.round(cv.width/40)+'px "AT3 Text",monospace';cx.fillText('Zeichenkerne laden die Figuren …',cv.width*.05,cv.height*.5)}}
 else{if(fertig)setze();if(offen===0&&!fertig&&!pause)sende(uhr)}
 anzeige(jetzt)}
function groesseW(){const d=Math.min(window.devicePixelRatio||1,3);return Math.max(320,Math.round(cv.clientWidth*d))}
function passe(){cv.width=groesseW();cv.height=Math.round(cv.width*720/1040);aufstellen();nr++;offen=0;teile=[]}
function neu(){schichten();nr++;offen=0;teile=[];if(fertig){fertig.forEach(x=>x.bild&&x.bild.close());fertig=null}aufstellen();fenster={t0:performance.now(),bilder:0,zeichnen:0,laengster:0,setzen:0,umlauf:0}}
function stelle(o){if(o.groesse!=null){groesse=+o.groesse;$('groesse').value=String(groesse)}if(o.kerne!=null){kerne=o.kerne==='alle'?'alle':+o.kerne;$('kerne').value=String(o.kerne)}if(o.art){art=o.art;$('art').value=art}if(o.einfach!=null){einfach=!!o.einfach;$('figuren').value=einfach?'einfach':'voll'}neu()}

// Eine Messung: einstellen, anlaufen lassen, dann mindestens 2 Bilder und höchstens 20 Sekunden messen
async function messe(o,anlauf=800,dauer=3000){ausfall='';stelle(o);pause=false;lupe=1;const warte=ms=>new Promise(r=>setTimeout(r,ms)),t00=performance.now();
 while(zahl()&&!alleBereit()&&performance.now()-t00<60000)await warte(50);await warte(anlauf);
 const m=mess={bilder:0,zeichnen:0,laengster:0,setzen:0,umlauf:0},t0=performance.now();
 while(performance.now()-t0<dauer||(m.bilder<2&&performance.now()-t0<20000))await warte(50);mess=null;const ms=performance.now()-t0,b=Math.max(1,m.bilder),k=zahl();
 return {jeSeite:groesse,figuren:n,voll:!einfach,kerne:ausfall?0:k,art:k&&!ausfall?wirklich():'haupt',bilderJeS:+(m.bilder*1000/ms).toFixed(m.bilder*1000/ms<10?2:1),zeichnenMs:+(m.zeichnen/b).toFixed(2),laengsterMs:+(m.laengster/b).toFixed(2),setzenMs:+(m.setzen/b).toFixed(2),umlaufMs:+(m.umlauf/b).toFixed(1),bilder:m.bilder,ausfall}}
const ergebnisse=[];
function tafel(){const kopf='<tr><th>je Seite</th><th>Figuren</th><th>Zeichnen auf</th><th>Bilder/s</th><th>Zeichnen (alle Kerne)</th><th>längster Kern</th><th>Setzen</th><th>Umlauf</th></tr>';
 $('res').innerHTML=kopf+ergebnisse.map(e=>'<tr><td class="l">'+e.jeSeite+'</td><td>'+(e.voll?'voll':'einfach')+'</td><td>'+(e.kerne?e.kerne+' Kern'+(e.kerne>1?'e':'')+', '+ARTNAME[e.art]:'Hauptkern (heute)')+(e.ausfall?' ⚠':'')+'</td><td class="'+(e.bilderJeS>=50?'ok':e.bilderJeS>=28?'mid':'bad')+'">'+e.bilderJeS+'</td><td>'+e.zeichnenMs+' ms</td><td>'+e.laengsterMs+' ms</td><td>'+e.setzenMs+' ms</td><td>'+(e.umlaufMs||'–')+' ms</td></tr>').join('')}
function geraet(){return 'Gerät: '+screen.width+'×'+screen.height+', Pixeldichte '+(window.devicePixelRatio||1).toFixed(2)+', '+KERNE+' Kerne, Bühne '+cv.width+'×'+cv.height+' · '+navigator.userAgent}
function text(){return 'PHYSIK-PROBE (FABLE), Schritt a, Stand '+(V||'?')+'\n'+geraet()+'\nje Seite | Figuren | Zeichnen auf | Bilder/s | Zeichnen ms | längster Kern ms | Setzen ms | Umlauf ms\n'+ergebnisse.map(e=>[e.jeSeite,e.voll?'voll':'einfach',e.kerne?e.kerne+' Kerne '+e.art:'Hauptkern',e.bilderJeS,e.zeichnenMs,e.laengsterMs,e.setzenMs,e.umlaufMs||0].join(' | ')+(e.ausfall?' | AUSFALL: '+e.ausfall:'')).join('\n')}
let laeuft=false;
async function folge(liste){if(laeuft)return;laeuft=true;$('reihe').disabled=$('gross').disabled=true;const vorher={groesse,kerne,art,einfach};
 for(let i=0;i<liste.length;i++){const o=liste[i];$('lauf').textContent='Messung '+(i+1)+' von '+liste.length+': '+o.groesse+' gegen '+o.groesse+', '+(o.einfach?'einfach':'voll')+', '+(o.kerne?o.kerne+' Zeichenkerne ('+o.art+')':'Hauptkern')+' …';
  const lahm=ergebnisse.find(e=>e.voll===!o.einfach&&e.kerne===(o.kerne==='alle'?ALLE:o.kerne)&&e.jeSeite<o.groesse&&e.jeSeite>=100&&e.bilderJeS<.4&&(e.art===o.art||!o.kerne));
  if(lahm){ergebnisse.push({jeSeite:o.groesse,figuren:o.groesse*2,voll:!o.einfach,kerne:o.kerne==='alle'?ALLE:o.kerne,art:o.art,bilderJeS:0,zeichnenMs:'ausgelassen',laengsterMs:'–',setzenMs:'–',umlaufMs:0,ausfall:'schon '+lahm.jeSeite+' je Seite unter 0,4 Bildern/s'});tafel();continue}
  ergebnisse.push(await messe(o));tafel()}
 stelle(vorher);$('lauf').textContent='Fertig. „Ergebnis kopieren“ drücken und in den Chat einfügen.';$('kopie').disabled=false;$('reihe').disabled=$('gross').disabled=false;laeuft=false;return ergebnisse}
const KLISTE=()=>[1,2,4,ALLE].filter((k,i,a)=>a.indexOf(k)===i);
function reiheKlein(){const L=[{groesse:10,kerne:0,art:'streifen',einfach:false}];for(const k of KLISTE())for(const a of['streifen','ebene'].concat(DIREKT?['direkt']:[]))L.push({groesse:10,kerne:k,art:a,einfach:false});return folge(L)}
function reiheGross(){const L=[];for(const g of[100,1000,10000])for(const ef of[false,true]){L.push({groesse:g,kerne:0,art:'ebene',einfach:ef});for(const k of KLISTE().filter(k=>k>1||KLISTE().length<3))for(const a of['ebene'].concat(DIREKT?['direkt']:[]))L.push({groesse:g,kerne:k,art:a,einfach:ef})}return folge(L)}

$('groesse').onchange=e=>stelle({groesse:e.target.value});$('figuren').onchange=e=>stelle({einfach:e.target.value==='einfach'});$('kerne').onchange=e=>{ausfall='';$('fehler').textContent='';stelle({kerne:e.target.value})};$('art').onchange=e=>stelle({art:e.target.value});
$('pause').onclick=e=>{pause=!pause;e.target.classList.toggle('on',pause);e.target.textContent=pause?'▶ Weiter':'⏸ Pause'};$('lupe').onclick=e=>{lupe=lupe===1?.2:1;e.target.classList.toggle('on',lupe!==1)};$('nochmal').onclick=()=>{uhr=0;neu()};
$('reihe').onclick=reiheKlein;$('gross').onclick=reiheGross;
$('kopie').onclick=async()=>{const t=text();try{await navigator.clipboard.writeText(t);$('lauf').textContent='Kopiert.'}catch(e){const a=document.createElement('textarea');a.value=t;a.style.cssText='width:100%;height:160px';$('lauf').after(a);a.select()}};
window.PP={messe,reiheKlein,reiheGross,ergebnisse,text,stelle,get stand(){return stand},get kerne(){return KERNE},leute};
passe();requestAnimationFrame(bildlauf);
})();
