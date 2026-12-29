// WAS DIE DATEI TUT: Physik-Probe, Hauptkern: rechnet den heutigen Kampf, verteilt die Figuren auf Zeichenkerne (zeichner.js), setzt das Bild zusammen und misst. Nur Testseite, das Spiel lädt diese Datei nie.
// Rückfallweg: Startet ein Zeichenkern nicht oder meldet er einen Fehler, malt der Hauptkern wie heute.
'use strict';
(function(){
var $=function(i){return document.getElementById(i)},P=PPROBE,V=((document.currentScript||{}).src||'').split('v=')[1]||'',Q=new URLSearchParams(location.search),raf=requestAnimationFrame.bind(window),neu=Q.get('neu')==='1',alleKerne=Math.max(1,(navigator.hardwareConcurrency||2)-1);
var M,S,Z=[],W={kampf:'10,10',kerne:2,art:'rechner'},b,nr=0,takt=0,uhr=0,acc=0,letzt=0,offen=null,bereit=false,menge=0,pause=false,saat=4711,hinweis='',lauf=0,messung=null,rt={};
if(neu)$('neu').value='1';
function lade(L){return L.reduce(function(p,n){return p.then(function(){return new Promise(function(ok,nein){var s=document.createElement('script');s.src='../'+n+'.js?v='+V;s.onload=ok;s.onerror=function(){nein(Error(n+' fehlt'))};document.body.appendChild(s)})})},Promise.resolve())}
var fmt=function(v,d){return v==null||!isFinite(v)?'–':v.toFixed(d==null?1:d).replace('.',',')};
function zaehler(){return{t0:performance.now(),n:0,sim:0,simN:0,send:0,fertig:0,haupt:0,kern:0,kernMax:0,ein:0,raus:0,spiel:0}}
var live=zaehler();
function zaehle(k,v){live[k]+=v;if(messung)messung[k]+=v}
// ── Zeichenkerne ──
function weg(){Z.forEach(function(w){w.terminate()});Z=[];if(offen)offen.L.forEach(function(x){x&&x.close()});offen=null}
function starte(n,art){weg();if(!n)return Promise.resolve();if(typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined'){hinweis='Dieses Gerät kann keine Zeichenkerne, der Hauptkern malt.';return Promise.resolve()}
 var c=$('arenaCanvas').getBoundingClientRect(),q='?w='+Math.max(320,Math.round(c.width))+'&h='+Math.max(300,Math.round(c.height))+'&art='+art+'&neu='+(neu?1:0)+'&v='+V,L=[];
 return Promise.all(Array.from({length:n},function(_,i){return new Promise(function(ok,nein){var w=new Worker('physik-probe/zeichner.js'+q);L.push(w);w.onerror=function(e){nein(Error(e.message||'Zeichenkern startet nicht'))};w.onmessage=function(e){if(e.data.art==='bereit')ok();else if(e.data.art==='fehler')nein(Error(e.data.text))}})})).then(function(){Z=L;Z.forEach(function(w,i){w.onmessage=function(e){antwort(i,e.data)};w.onerror=function(e){rueckfall(e.message)}})}).catch(function(e){L.forEach(function(w){w.terminate()});rueckfall(e.message)})}
function rueckfall(t){console.warn('Zeichenkern:',t);weg();hinweis='Ein Zeichenkern ging nicht, der Hauptkern malt wie heute.';$('stand').textContent=hinweis;if(menge>2000){bereit=false;$('stand').textContent='Ein Zeichenkern ging nicht. 10000 gegen 10000 kann der Hauptkern allein nicht zeigen.'}else if(menge&&bereit)szene()}
var warte=null;
function antwort(i,d){if(d.art==='da'){if(warte&&--warte.n===0){var f=warte.ok;warte=null;f()}return}
 if(d.art==='fehler')return rueckfall(d.text);
 if(d.art!=='bild')return;if(!offen||d.nr!==offen.nr){d.bild.close();return}offen.L[i]=d.bild;offen.mal=Math.max(offen.mal,d.mal+d.ein);offen.summe+=d.mal+d.ein;zaehle('ein',d.ein);zaehle('raus',d.raus);if(--offen.fehlt===0)offen.da=performance.now()}
// ── Szene ──
function szene(){var l=++lauf;bereit=false;if(offen)offen.L.forEach(function(x){x&&x.close()});offen=null;P.fertig=false;
 var m=/^m(\d+)$/.exec(W.kampf);menge=m?+m[1]:0;M.battleHidden=null;Object.assign(M.renderTest,{simpleWounded:false,simplePose:false},rt);
 if(menge)b=Z.length?P.menge(20,0,1):P.menge(menge,0,1);else{var n=W.kampf.split(',');b=P.kampf(+n[0],+n[1],saat)}
 b=S.battle;b.paused=false;if(menge&&Z.length){var f=Math.max(1,Math.ceil(Math.sqrt(menge*2*1.9))*46/1040,Math.ceil(menge*2/Math.ceil(Math.sqrt(menge*2*1.9)))*56/720);b.actors=[];b.width=1040*f;b.height=720*f}
 acc=0;letzt=performance.now();live=zaehler();var c=$('arenaCanvas').getContext('2d');c.setTransform(1,0,0,1,0,0);
 var p=Z.length?new Promise(function(ok){warte={n:Z.length,ok:ok};var k=null;if(!menge){k={};for(var x in b)if(x!=='log'&&typeof b[x]!=='function')k[x]=b[x];k.log=[]}Z.forEach(function(w,i){w.mit=new Map();w.postMessage(menge?{art:'menge',n:menge,teil:i,teile:Z.length,rt:rt}:{art:'kampf',b:k})})}):Promise.resolve();
 return p.then(function(){if(l===lauf){bereit=true;letzt=performance.now();live=zaehler()}})}
function rechne(dt){if(menge||pause)return;acc=Math.min(acc+dt*M.battleTempo,.1);var t=performance.now(),n=0;while(acc>=1/60&&!P.fertig){M.fixedStep(1/60);acc-=1/60;n++}if(n){zaehle('sim',performance.now()-t);zaehle('simN',n);zaehle('spiel',n/60)}M.presentationStep&&M.presentationStep(dt);M.effectsStep&&M.effectsStep(dt*M.battleTempo)}
function schicke(){var t=performance.now();nr++;takt++;offen={nr:nr,L:[],fehlt:Z.length,mal:0,summe:0,t:t,da:0};if(menge)Z.forEach(function(w){w.postMessage({art:'bild',nr:nr,t:uhr})});else{var R=P.rest(b),T=P.streifen(b.actors,Z.length);Z.forEach(function(w,i){w.postMessage({art:'bild',nr:nr,t:uhr,acts:P.schlank(b,takt,T[i],w.mit),rest:R,meine:T[i]})})}var d=performance.now()-t;zaehle('send',d);return d}
function lege(c){if(!offen||!offen.da)return;c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;offen.L.forEach(function(x){c.drawImage(x,0,0)});c.restore()}
function bild(t){raf(bild);if(!bereit||document.hidden){letzt=t;return}
 var dt=Math.min(.1,Math.max(0,(t-letzt)/1000)),t0;
 if(Z.length){if(!offen){letzt=t;rechne(dt);schicke();return}if(!offen.da)return;/* dieses Bild noch nicht fertig, Hauptkern bleibt frei */
  letzt=t;t0=performance.now();M.battleHidden=function(){return true};M.battleUnderlay=lege;P.uhr(uhr+=dt*1000);M.renderBattle();M.battleUnderlay=null;var haupt=performance.now()-t0;zaehle('fertig',offen.da-offen.t);zaehle('kern',offen.summe);zaehle('kernMax',offen.mal);offen.L.forEach(function(x){x.close()});offen=null;if(!P.fertig||menge){rechne(dt);haupt+=schicke()}zaehle('haupt',haupt)}
 else{letzt=t;rechne(dt);M.battleHidden=null;P.uhr(uhr+=dt*1000);if(menge)P.mengeSchritt(b,uhr/1000);t0=performance.now();M.renderBattle();var z=performance.now()-t0;zaehle('fertig',z);zaehle('haupt',z)}
 zaehle('n',1);
 if(P.fertig&&!menge){saat++;szene().catch(function(e){rueckfall(e.message)})}
 if(performance.now()-live.t0>900){zeige(ergebnis(live));live=zaehler()}}
function ergebnis(z){var s=(performance.now()-z.t0)/1000,n=Math.max(1,z.n);return{fps:z.n/s,fertig:z.fertig/n,haupt:z.haupt/n,send:z.send/n,sim:z.simN?z.sim/z.simN:0,kernSumme:z.kern/n,kern:z.kernMax/n,ein:z.ein/n,raus:z.raus/n,tempo:menge?NaN:100*z.spiel/(s*M.battleTempo),bilder:z.n,sek:s}}
function zeige(r){$('werte').innerHTML=[[fmt(r.fps,r.fps<5?2:0),'Bilder pro Sekunde'],[fmt(r.fertig)+' ms','Figurenbild fertig'],[fmt(r.haupt)+' ms','Hauptkern belegt'],[menge?'–':fmt(r.sim,2)+' ms','Kampf je Schritt'],[isFinite(r.tempo)?fmt(r.tempo,0)+' %':'–','Kampftempo'],[Z.length?'1 + '+Z.length:'1','benutzte Kerne (von '+(navigator.hardwareConcurrency||'?')+')']].map(function(x){return'<div><b>'+x[0]+'</b>'+x[1]+'</div>'}).join('')}
// ── Bedienung ──
var kette=Promise.resolve();
function stelle(o){return kette=kette.catch(function(){}).then(function(){var n=o.kerne==='alle'?alleKerne:+(o.kerne==null?W.kerne:o.kerne),a=o.art||W.art;hinweis='';W.kampf=o.kampf||W.kampf;if(W.kampf==='m10000'&&n<2){n=2;$('stand').textContent=hinweis='10000 gegen 10000 stünde auf dem Hauptkern minutenlang still, darum malen hier mindestens 2 Zeichenkerne.'}else if(!messung)$('stand').textContent='';var anders=n!==Z.length||a!==W.art;W.art=a;W.kerne=n;rt=o.rt||{};bereit=false;return(anders?starte(n,a):Promise.resolve()).then(szene)}).catch(function(e){$('stand').textContent='Fehler: '+e.message;throw e})}
$('kampf').onchange=function(){stelle({kampf:this.value})};$('kerne').onchange=function(){stelle({kerne:this.value})};$('art').onchange=function(){stelle({art:this.value})};$('neu').onchange=function(){Q.set('neu',this.value);location.search=Q};
$('nochmal').onclick=function(){stelle({})};$('pause').onclick=function(){pause=!pause;this.textContent=pause?'Weiter':'Pause'};
// ── Messreihe ──
var ERG=[],NAME={'10,10':'10 gegen 10','20,20':'20 gegen 20','50,50':'50 gegen 50','100,100':'100 gegen 100',m1000:'1000 gegen 1000',m10000:'10000 gegen 10000'};
var wart=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
function weg2(r){return r.wunsch&&!r.kerne?'Hauptkern (Rückfall)':r.kerne?r.kerne+' Zeichenkern'+(r.kerne>1?'e':'')+(r.art==='chip'?', Chip':''):'Hauptkern, wie heute'}
function tabelle(){$('tabelle').innerHTML='<tr><th>Kampf</th><th>Zeichnen auf</th><th>Bilder/s</th><th>Figurenbild fertig</th><th>Hauptkern belegt</th><th>Kampf je Schritt</th><th>Tempo</th></tr>'+ERG.map(function(r){return'<tr><td>'+NAME[r.kampf]+'</td><td>'+weg2(r)+'</td><td>'+fmt(r.fps,r.fps<5?2:0)+'</td><td>'+fmt(r.fertig)+' ms</td><td>'+fmt(r.haupt)+' ms</td><td>'+(r.sim?fmt(r.sim,2)+' ms':'–')+'</td><td>'+(isFinite(r.tempo)?fmt(r.tempo,0)+' %':'–')+'</td></tr>'}).join('')}
async function messe(o,sek){await stelle(o);await wart(menge?300:1500);if(menge)for(var i=0;live.n<1&&i<400;i++)await wart(100);messung=zaehler();var t=performance.now();while(performance.now()-t<sek*1000||messung.n<3&&performance.now()-t<45000)await wart(menge?20:100);var r=ergebnis(messung);messung=null;return Object.assign(r,{kampf:W.kampf,kerne:Z.length,wunsch:W.kerne,art:W.art,rt:JSON.stringify(rt)})}
async function reihe(L,sek){var kn=['messen','riesen','nochmal','pause','kampf','kerne','art','neu'],alt={kampf:$('kampf').value,kerne:$('kerne').value,art:$('art').value};kn.forEach(function(k){$(k).disabled=true});ERG=[];pause=false;$('pause').textContent='Pause';
 try{for(var i=0;i<L.length;i++){$('stand').textContent='Messe '+(i+1)+' von '+L.length+': '+NAME[L[i].kampf];saat=4711;ERG.push(await messe(L[i],sek||4));tabelle()}$('stand').textContent='Fertig.';$('kopieren').disabled=false}
 catch(e){$('stand').textContent='Abgebrochen: '+e.message}finally{messung=null;kn.forEach(function(k){$(k).disabled=false});stelle(alt).catch(function(){})}return ERG}
function plan(K){var L=[];['10,10','20,20','50,50','100,100'].forEach(function(k){if(K&&K.indexOf(k)<0)return;L.push({kampf:k,kerne:0,art:'rechner'});[1,2,4].concat(alleKerne>4?[alleKerne]:[]).forEach(function(n){L.push({kampf:k,kerne:n,art:'rechner'})});L.push({kampf:k,kerne:4,art:'chip'})});return L}
function riesig(){var L=[];['m1000','m10000'].forEach(function(k){(k==='m1000'?[0,2,4]:[2,4]).concat(alleKerne>4?[alleKerne]:[]).forEach(function(n){L.push({kampf:k,kerne:n,art:'rechner'})})});return L}
$('messen').onclick=function(){reihe(plan().concat(riesig().filter(function(x){return x.kampf==='m1000'})))};$('riesen').onclick=function(){reihe(riesig())};
$('kopieren').onclick=function(){var t='Physik-Probe Schritt a · Stand b0502c8b · '+(neu?'neue Bewegungen':'Bewegungen wie heute')+'\n'+navigator.userAgent+'\n'+innerWidth+'×'+innerHeight+', Pixeldichte '+devicePixelRatio+', '+(navigator.hardwareConcurrency||'?')+' Kerne\n'+ERG.map(function(r){return NAME[r.kampf]+' | '+weg2(r)+' | '+fmt(r.fps,r.fps<5?2:0)+' Bilder/s | Figurenbild '+fmt(r.fertig)+' ms | Hauptkern '+fmt(r.haupt)+' ms (Schicken '+fmt(r.send)+') | Kern '+fmt(r.kern)+' ms | Kampf '+fmt(r.sim,2)+' ms | Tempo '+fmt(r.tempo,0)+' %'}).join('\n');
 var gut=function(){$('stand').textContent='Kopiert.'},hand=function(){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();var ok=document.execCommand('copy');a.remove();$('stand').textContent=ok?'Kopiert.':'Kopieren ging nicht, bitte die Tabelle abfotografieren.'};try{navigator.clipboard.writeText(t).then(gut,hand)}catch(e){hand()}};
// ── Start ──
$('stand').textContent='Lädt …';var los=P.fange();
lade(P.liste(neu)).then(function(){los();M=MG;S=M.s;P.einrichten();$('stand').textContent='';raf(bild);return stelle({kerne:$('kerne').value})}).catch(function(e){$('stand').textContent='Fehler beim Laden: '+e.message});
// Reiner Zeichentest: derselbe stehende Augenblick wird n-mal gemalt, Kampf und Bildschirm ruhen. So zählt nur das Verteilen.
// einzeln: Die Zeichenkerne malen nacheinander statt gleichzeitig. Der längste Streifen zeigt, was mit genügend freien Kernen möglich wäre.
async function zeichentest(n,einzeln){pause=true;bereit=false;while(offen&&!offen.da)await wart(1);if(offen)offen.L.forEach(function(x){x.close()});offen=null;var z=[],lang=[],c=$('arenaCanvas').getContext('2d',{willReadFrequently:true}),mal=function(v){return v.sort(function(a,b){return a-b})[v.length>>1]};
 for(var i=0;i<n;i++){var t0=performance.now();uhr+=1000/60;if(Z.length&&einzeln){nr++;takt++;var T=P.streifen(b.actors,Z.length),m=0,R=P.rest(b);for(var k=0;k<Z.length;k++){offen={nr:nr,L:[],fehlt:1,mal:0,summe:0,t:0,da:0};Z[k].postMessage(menge?{art:'bild',nr:nr,t:uhr}:{art:'bild',nr:nr,t:uhr,acts:P.schlank(b,takt,T[k],Z[k].mit),rest:R,meine:T[k]});while(!offen.da)await naechste(Z[k]);m=Math.max(m,offen.mal);offen.L.forEach(function(x){x&&x.close()})}offen=null;lang.push(m)}
  else if(Z.length){schicke();while(!offen.da)await naechste(Z[0]);offen.L.forEach(function(x){c.drawImage(x,0,0);x.close()});offen=null}
  else{M.battleHidden=null;P.uhr(uhr);if(menge)P.mengeSchritt(b,uhr/1000);M.renderBattle()}c.getImageData(0,0,1,1);z.push(performance.now()-t0)}
 pause=false;letzt=performance.now();bereit=true;return{bild:mal(z),laengster:lang.length?mal(lang):null}}
function naechste(w){return new Promise(function(r){w.addEventListener('message',function(){r()},{once:true});setTimeout(r,menge?20:2)})}
// Für Prüfbilder und Film: rechnet dt Sekunden weiter und legt denselben Augenblick zweimal auf q, links vom Hauptkern gemalt, rechts von den Zeichenkernen
async function doppel(dt,q,s){bereit=false;while(offen&&!offen.da)await wart(1);if(offen)offen.L.forEach(function(x){x&&x.close()});offen=null;rechne(dt);uhr+=dt*1000*M.battleTempo;schicke();while(!offen.da)await naechste(Z[0]);var c=$('arenaCanvas'),g=q.getContext('2d');g.imageSmoothingEnabled=false;P.uhr(uhr);
 [0,1].forEach(function(i){M.battleHidden=i?function(){return true}:null;M.battleUnderlay=i?lege:null;M.renderBattle();g.drawImage(c,s[0],s[1],s[2],s[3],i*q.width/2,0,q.width/2,q.height)});M.battleUnderlay=null;offen.L.forEach(function(x){x.close()});offen=null}
window.PP={zeichentest:zeichentest,doppel:doppel,stelle:stelle,messe:messe,reihe:reihe,plan:plan,riesig:riesig,get b(){return b},get Z(){return Z.length},get hinweis(){return hinweis},get bereit(){return bereit},get live(){return live}};
})();
