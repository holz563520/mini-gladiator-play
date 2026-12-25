// WAS DIE DATEI TUT: Tonfall nur in der Schrift (SPRECHBLASEN_FAHRPLAN.md, SPR7): self.L4TONSCHRIFT. Nahaufnahme und Bossrede haben schon ihren Kasten, dort zittert, bebt oder wiegt sich nur der Satz.
// · an(p, text, {ton}) baut den Satz im Element p neu auf (Wort für Wort derselbe Text) und gibt {s, bis(n), alles()} zurück: bis(n) zeigt die ersten n Zeichen, der Rest steht blass da, nichts bricht um.
//   null = ganz normaler Satz ohne betontes Wort oder ausgeschaltet: Der Aufrufer schreibt wie bisher. Ohne ton schlägt L4TON.fuer(text) nach (SPR2). zeig(p, text, {ton}): dasselbe, Satz sofort ganz da.
// · Farbe des betonten Worts je nach Grund: dunkles Rot auf Pergament, helles auf Dunkel. Schreien ist etwas größer, Flüstern etwas kleiner, aber nie unter 17 Punkten. Fünf Sekunden nach dem letzten Wort steht alles still.
// · „Calm speech“ und „Bewegung reduzieren“: Größe und Farbe bleiben, nichts bewegt sich. Vorleser hören den Satz einmal ganz.
// · Kosten: nichts ohne Satz; sonst 14-mal je Sekunde ein Schub der bewegten Buchstaben, bei normalen Sätzen gar nichts. Kein Spielstand. Notausschalter ?spr7=0, ?spr=0. Test tests/at3-spr7.cjs.
(function(root){
'use strict';
var D=root.document;if(!D||/[?&]spr7?=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var RUHE=5000,TAKT=70,LEISE=.28,L=[],UHR=0,M={ms:0,takte:0,max:0},RM=root.matchMedia?root.matchMedia('(prefers-reduced-motion:reduce)'):{matches:false};
function rnd(s){var v=Math.sin(s*127.1+3.7)*43758.5;return v-Math.floor(v)}
function jetzt(){return root.performance.now()}
function still(){if(RM.matches)return true;if(root.L4BLASE)return root.L4BLASE.ruhig();try{return root.localStorage.getItem('at3-calm-speech')==='1'}catch(e){return false}}
function stil(){if(D.getElementById('tsStil'))return;var s=D.createElement('style');s.id='tsStil';
 s.textContent='.tsw{display:inline-block;white-space:nowrap}.tsw>.tsb{display:inline-block;white-space:pre}.tsschrei{font-size:var(--tsk,1.14em)}.tsem{color:var(--tsf)}.tszorn .tsem{font-size:1.24em;line-height:1}.tsfluester{font-size:var(--tsk,1em)}'+
 '.tsschrei .tsein{animation:tsschlag .15s ease-out}@keyframes tsschlag{from{transform:scale(1.55)}to{transform:scale(1)}}';D.head.appendChild(s)}
function hell(c){var m=/(\d+)[, ]+(\d+)[, ]+(\d+)/.exec(c||'');return !!m&&.3*m[1]+.59*m[2]+.11*m[3]>135}
function an(p,text,o){text=String(text==null?'':text);if(!p||!text.trim())return null;var T=null,ton,w,i;try{T=root.L4TON&&root.L4TON.fuer(text)}catch(e){}ton=o&&o.ton||T&&T.ton||'';w=T?T.wort|0:0;
 var teile=text.split(/(\s+)/),nr=0,W=[];teile.forEach(function(s,i){W.push(s&&!/^\s/.test(s)?++nr:0)});
 if(ton==='zorn'&&!w){var b=0;teile.forEach(function(s,i){if(W[i]&&s.length>b){b=s.length;w=W[i]}})}
 if(!ton&&!w)return null;stil();
 var bew=ton&&ton!=='fluester'&&!still(),px=parseFloat(root.getComputedStyle(p).fontSize)||18,H={s:text,ton:ton,wort:w,p:p,B:[],n:-1,t0:0},r=D.createElement('span'),rest=D.createElement('span'),pos=0;
 r.className='tsatz'+(ton?' ts'+ton:'');r.setAttribute('role','img');r.setAttribute('aria-label',text);rest.className='kommt';r.style.setProperty('--tsf',hell(root.getComputedStyle(p).color)?'#ffb08f':'#8a1c10');if(ton==='zorn')r.style.setProperty('--tsf',hell(root.getComputedStyle(p).color)?'#ff6b4d':'#a01408');
 if(ton==='fluester')r.style.setProperty('--tsk',Math.max(17,px*.9)<px?Math.max(17,px*.9)/px+'em':'1em');
 if(ton==='schrei'&&text.length>60)r.style.setProperty('--tsk','1.05em');      // lange Schreie kaum größer, sonst sprengen sie den Kasten
 // Buchstaben: bewegte stehen einzeln in einem Wort, das nicht umbricht (hinter Bindestrich und Gedankenstrich schon), ruhige sind einfache Zeichen im Fließtext
 teile.forEach(function(s,i){if(!s)return;var em=W[i]&&W[i]===w,beweg=bew&&W[i]&&(ton!=='zorn'||em);(beweg?s.split(/([^-–—]*[-–—]+)/).filter(Boolean):[s]).forEach(function(q){var e=D.createElement('span'),B;e.className=(beweg?'tsw':'')+(em?' tsem':'');
   for(var k=0;k<q.length;k++){B=D.createElement('span');B.className='tsb';B.textContent=q[k];e.appendChild(B);H.B.push({e:B,w:e,b:beweg,i:pos++,erst:!k})}r.appendChild(e)})});
 p.textContent='';p.appendChild(r);p.appendChild(rest);H.r=r;H.N=pos;H.bew=bew;
 H.bis=function(n){n=Math.max(0,Math.min(pos,n|0));if(n===H.n)return;var a=H.n<0?0:Math.min(n,H.n),z=H.n<0?pos:Math.max(n,H.n),i,c;for(i=a;i<z;i++){c=H.B[i];c.e.style.opacity=i<n?'':LEISE;if(ton==='schrei'&&bew&&c.erst)c.w.classList.toggle('tsein',i<n)}
  if(n<H.n||H.n<0)H.t0=0;H.n=n;if(!H.t0&&n>0)H.t0=jetzt();H.voll=n===pos?jetzt():0;if(bew&&n>0)laufen(H)};
 H.alles=function(){H.bis(pos)};H.bis(0);return H}
function laufen(H){if(L.indexOf(H)<0)L.push(H);if(!UHR)UHR=root.setInterval(takt,TAKT)}
function ruhig(H){H.B.forEach(function(c){if(c.b)c.e.style.transform=''})}
function takt(){var t=jetzt(),i;for(i=L.length-1;i>=0;i--){var H=L[i];if(!H.r.isConnected){L.splice(i,1);continue}if(D.hidden||!H.r.offsetParent)continue;
   if(H.ton!=='sterbend'&&H.voll&&t-H.voll>RUHE||still()){ruhig(H);L.splice(i,1);continue}if(schiebe(H,t))L.splice(i,1)}
 if(!L.length){root.clearInterval(UHR);UHR=0}var d=jetzt()-t;M.ms+=d;M.takte++;M.max=Math.max(M.max,d)}
// dieselben Bewegungen wie in sprechblase.js, auf die Schriftgröße der Karte gerechnet; true = fertig
function schiebe(H,t){var ton=H.ton,s=t/1000,alt=t-H.t0,amp=ton==='schrei'&&alt>1500?.4:1,ph=Math.floor(t/(amp<1?140:TAKT)),k=(H.px||(H.px=parseFloat(root.getComputedStyle(H.r).fontSize)||18))/22,i,c,j,x,y,w,q,sink=0,fertig=false;
 if(ton==='schrei'&&H.ph===ph&&H.pn===H.n)return false;H.ph=ph;H.pn=H.n;
 if(ton==='sterbend'){if(!H.voll)return false;sink=t-H.voll-500;if(sink<0)return false;fertig=sink>4200}
 for(i=0;i<H.n;i++){c=H.B[i];if(!c.b)continue;x=y=w=0;j=ph*7+c.i*13;
  if(ton==='schrei'||ton==='zorn'){x=(rnd(j)-.5)*3*amp;y=(rnd(j+1)-.5)*2.8*amp;w=(rnd(j+2)-.5)*.13*amp}else if(ton==='angst'){x=(rnd(j)-.5)*1.7;y=(rnd(j+1)-.5)*1.6}
  else if(ton==='singen')y=Math.sin(s*4.19-c.i*.38)*2.6;else if(ton==='betrunken'){q=s*2.42-c.i*.5;y=Math.sin(q)*2.2;w=Math.sin(q)*.15}
  else if(ton==='sterbend'){var u=c.i/H.N;q=Math.max(0,Math.min(1,(sink-u*1300)/2600));q*=q;y=q*(2+u*4);w=q*(rnd(c.i+1)*.24-.12);c.e.style.opacity=(1-q*u*.3).toFixed(2)}      // blasst nur wenig aus: lesbar bis zuletzt
  c.e.style.transform='translate('+(x*k).toFixed(2)+'px,'+(y*k).toFixed(2)+'px)'+(w?' rotate('+w.toFixed(3)+'rad)':'')}
 return fertig}
function zeig(p,text,o){var H=an(p,text,o);if(H)H.alles();return H}
root.L4TONSCHRIFT={an:an,zeig:zeig,mess:M,laeuft:function(){return L.length}};
})(typeof self!=='undefined'?self:this);
