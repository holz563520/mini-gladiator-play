// WAS DIE DATEI TUT: Bedienung der Probeseite figur3d-probe.html (3D-Musterfigur, Schritt a: Kopf und Gesicht). Malt nur, wenn sich etwas ändert.
(function(){
'use strict';
var M=window.MG,F=window.AT3FIGUR3D,$=function(i){return document.getElementById(i)},W=104,H=122,MI=[['ruhig','Ruhig'],['wuetend','Wütend'],['angst','Angst'],['schmerz','Schmerz'],['schrei','Schrei'],['bewusstlos','Bewusstlos'],['tot','Tot']],
 SI=[['Vorn',0],['Halb seitlich',.7],['Seite',Math.PI/2],['Halb hinten',2.4],['Hinten',Math.PI],['Andere Seite',-Math.PI/2]];
var Z,L=[],s={mann:0,miene:'ruhig',gier:0,nick:0,zoom:1,leben:true,kreis:false},schmutz=true,letzt='',zu=false,bx=0,by=0,lid=2,blick=1.5,zeit=0,alt0=0,altC=document.createElement('canvas');
function knopf(o,t,an,f){var b=document.createElement('button');b.type='button';b.textContent=t;b.setAttribute('aria-pressed',!!an);b.onclick=function(){f(b)};o.appendChild(b);return b}
function gruppe(id,liste,start,f){var o=$(id),B=liste.map(function(l,i){return knopf(o,l,i===start,function(b){B.forEach(function(x){x.setAttribute('aria-pressed',x===b)});f(i);schmutz=true})});return B}
function mann(i){if(!L[i]){var g=F.maenner.mann(M,i),K=F.kopf.bauen(M,g);L[i]={g:g,K:K,N:Z.netz(K.netz),T:null}}return L[i]}
function winkel(a){return Math.atan2(Math.sin(a),Math.cos(a))}
// Original: dreht sich nur so weit, wie es die Nahaufnahme kann
function original(m,x,c){var yaw=Math.max(-.9,Math.min(.9,winkel(s.gier)*1.1));if(!altC.width||altC.width!==320){altC.width=320;altC.height=208}
 var kopf=F.kopf.vorn(M,m.g,m.K,{miene:s.miene,zu:zu,bx:bx,by:by,t:zeit,yaw:yaw}),k=c.width/W*s.zoom;x.clearRect(0,0,c.width,c.height);x.imageSmoothingEnabled=false;x.drawImage(kopf.canvas,c.width/2-80*k,c.height*.54-70*k,160*k,144*k);
 $('altText').textContent=Math.abs(winkel(s.gier))>.95?'Original, Nahaufnahme (weiter kann sie nicht drehen)':'Original, Nahaufnahme'}
function lage(m,o){return Object.assign({netz:m.N,bild:m.T,gier:s.gier,nick:s.nick,maul:F.kopf.MIENEN[s.miene].maul||0,roll:0},o)}
function male(){var m=mann(s.mann),key=[s.mann,s.miene,zu,bx,by,s.miene==='angst'?Math.floor(zeit*8):0].join();
 if(key!==letzt){m.T=Z.bild(F.kopf.bilder(M,m.K,{miene:s.miene,zu:zu,bx:bx,by:by,t:zeit}),m.T||undefined);letzt=key}
 original(m,$('alt').getContext('2d'),$('alt'));
 // 3D im Originalraster malen, dann ganzzahlig vergrößern: gleiche Punktgröße wie links
 var c=$('neu'),x=c.getContext('2d'),w=Math.ceil(W/s.zoom),h=Math.ceil(H/s.zoom),k=c.width/W*s.zoom;Z.groesse(W,H);Z.male([lage(m,{x:W/2,y:H*.54})]);x.clearRect(0,0,c.width,c.height);x.imageSmoothingEnabled=false;x.drawImage(Z.c,c.width/2-W/2*k,c.height*.54-H*.54*k,W*k,H*k);
 klein(m)}
// Kampfgröße: beide Köpfe gleich hoch, 4 Bildpunkte je Einheit der Kampffigur
var KL={};function klein(m){var c=$('klein'),x=c.getContext('2d'),kk=s.mann+s.miene;x.clearRect(0,0,c.width,c.height);x.imageSmoothingEnabled=false;[0,1].forEach(function(h){var q=KL[kk+h]||(KL[kk+h]=F.maenner.arenaKopf(M,m.g,s.miene,{k:8,hinten:!!h}));x.drawImage(q,h*400+20,-34,q.width*.5,q.height*.5);
  Z.groesse(W,H);Z.male([lage(m,{x:W/2,y:H*.54,gier:h?Math.PI:0,nick:0})]);x.drawImage(Z.c,h*400+225,46,W*1.15,H*1.15)})}
function bild(t){requestAnimationFrame(bild);t/=1000;var d=Math.min(.1,t-alt0);alt0=t;zeit+=d;var tot=s.miene==='bewusstlos'||s.miene==='tot',z0=zu,b0=bx,y0=by;
 if(s.leben&&!tot){lid-=d;if(lid<0){zu=!zu;lid=zu?.12:1.6+Math.random()*3.2}blick-=d;if(blick<0){bx=[-1,-.5,0,0,0,.5,1][Math.floor(Math.random()*7)];by=Math.random()<.2?-1:Math.random()<.2?1:0;blick=.5+Math.random()*2}}else{zu=false;bx=by=0}
 if(s.kreis){s.gier=winkel(s.gier+d*.7);schmutz=true}if(z0!==zu||b0!==bx||y0!==by)schmutz=true;if(s.miene==='angst'&&Math.floor(zeit*8)!==Math.floor((zeit-d)*8))schmutz=true;if(schmutz){schmutz=false;male()}}
function ziehen(c){var an=null;c.addEventListener('pointerdown',function(e){an=[e.clientX,e.clientY,s.gier,s.nick];c.setPointerCapture(e.pointerId);if(s.kreis)$('kreis').click()});c.addEventListener('pointermove',function(e){if(!an)return;s.gier=winkel(an[2]+(e.clientX-an[0])*.011);s.nick=Math.max(-.6,Math.min(.6,an[3]-(e.clientY-an[1])*.006));SB.forEach(function(b){b.setAttribute('aria-pressed',false)});schmutz=true});['pointerup','pointercancel'].forEach(function(n){c.addEventListener(n,function(){an=null})})}
var SB=[];
try{if(!M||!M.faceShot||!M.renderLudusActors)throw new Error('Die Originaldateien des Spiels wurden nicht geladen.');Z=new F.Zeichner(document.createElement('canvas'));
 gruppe('maenner',F.maenner.MUSTER.map(function(m){return m.name}),0,function(i){s.mann=i});gruppe('mienen',MI.map(function(m){return m[1]}),0,function(i){s.miene=MI[i][0];zu=false});SB=gruppe('sicht',SI.map(function(m){return m[0]}),0,function(i){s.gier=SI[i][1];s.nick=0;if(s.kreis)$('kreis').click()});
 [['leben','leben'],['kreis','kreis']].forEach(function(a){$(a[0]).onclick=function(){s[a[1]]=!s[a[1]];this.setAttribute('aria-pressed',s[a[1]]);schmutz=true}});$('zoom').oninput=function(){s.zoom=+this.value;schmutz=true};ziehen($('neu'));ziehen($('alt'));
 F.probe={s:s,setze:function(o){Object.assign(s,o);s.leben=false;zu=!!o.zu;bx=o.bx||0;by=o.by||0;male()}};requestAnimationFrame(bild)}
catch(e){$('meldung').textContent='Die 3D-Ansicht startet hier nicht: '+e.message;console.error(e)}
})();
