// WAS DIE DATEI TUT: Bedienung und Vorführung der Probeseite sprechblase-probe.html (SPRECHBLASEN_FAHRPLAN.md SPR1). Lädt das echte Spielfeld ohne Weltkern, stellt fünf gewürfelte 1.0-Gladiatoren in den Hof
// und lässt sie über L4BLASE.sag reden. self.SPR1 = {bereit, fig, sag, los, stopp, takt, kamera} für tests/at3-spr1.cjs und tools/spr1-film.cjs.
(function(){'use strict';
var $=function(i){return document.getElementById(i)},SRC=document.currentScript.src,V=(SRC.match(/[?&]v=([^&#]+)/)||[])[1]||'';
function skript(u){return new Promise(function(ok,no){var s=document.createElement('script');s.src=u+(V?'?v='+V:'');s.onload=ok;s.onerror=function(){no(new Error(u))};document.head.appendChild(s)})}
var TX={normal:'Finest judge of men in the empire. Ask anyone I *pay*.',schrei:'HEY THERE! MAKE WAY FOR QUALITY!',zorn:'You sold me a *corpse*, Gaius.',angst:'Th-there is a *lion* in the cellar.',fluester:'Nobody mentions the fever.',singen:'♪ Haul the rope, bury the crew ♪',betrunken:'I can fight aaall of you. Both of you.',sterbend:'Tell my wife... I hid the gold... in...'};
var NAME={normal:'Normal',schrei:'Schreien',zorn:'Zorn',angst:'Angst',fluester:'Flüstern',singen:'Singen',betrunken:'Betrunken',sterbend:'Sterbend'};
var LANG='They gave me a wooden sword and a speech about honour. The sword broke first. The honour lasted until lunch, and lunch was the horse I rode in on. Tomorrow they promised me a shield, or at least a door.';
// Fünf Leute: a geht, b und c stehen eng, d am Rand, e fällt um
var ORT={a:[470,600,0],b:[628,672,0],c:[668,676,1],d:[868,640,1],e:[520,706,0]},FIG={},SP={},zeit=0,letzt=0,geht=true,faellt=-1,fahrt=null,plan=null,pt=0,pi=0;
function figur(k,b){var o=ORT[k],f=FIG[k]={id:'spr1-'+k,x:o[0],y:o[1],fy:o[1],bw:k==='e'?66:36,bh:96,row:o[2],col:8,wx:o[0],weg:0,dreh:0,kopf:scheitel(b),
  male:function(g){if(!f.dreh)L4LEUTE.male(g,b,f.col,f.row,f.x,f.fy);else{g.save();g.translate(f.x,f.fy);g.rotate(f.dreh);L4LEUTE.male(g,b,8,f.row,0,0);g.restore()}
   if(window.SPR1&&SPR1.marke){var h=kopf(f);g.fillStyle='#ff00ff';g.fillRect(h.x-1,h.y-1,2,2)}}};L4.figur(f)}
// Kopfhöhe dieses Mannes aus seinem Bild (stehend), damit der Zipfel bei Kleinen nicht in der Luft endet
function scheitel(b){var g=b.bild.getContext('2d'),d=g.getImageData(8*b.cw,0,b.cw,b.ch).data;for(var i=3;i<d.length;i+=4)if(d[i]>120)return b.ay*(b.k||1)-Math.floor(i/4/b.cw)*(b.k||1);return L4.MASS}
function kopf(f){return f.dreh?{x:f.x+Math.sin(f.dreh)*f.kopf,y:f.fy-Math.cos(f.dreh)*f.kopf}:{x:f.x,y:f.fy-f.kopf}}
function wer(k){return k==='e'?function(){return kopf(FIG.e)}:'figur:spr1-'+k}
function sag(k,ton,text,o){o=Object.assign({ton:ton},o||{});return SP[k]=L4BLASE.sag(WER[k]||(WER[k]=wer(k)),text||TX[ton],o)}var WER={};
// Einer geht hin und her (46 Weltpunkte je Sekunde wie leute.js), Lage auf ganze Weltpunkte wie im Spiel
function takt(dt){zeit+=dt;var f=FIG.a;if(geht){f.weg+=46*dt;var L=340,p=f.weg%(2*L),hin=p<L;f.wx=ORT.a[0]+(hin?p:2*L-p);f.x=Math.round(f.wx);f.fy=f.y=Math.round(ORT.a[1]+Math.sin(p/L*Math.PI)*22);f.row=hin?0:1;f.col=Math.floor(f.weg/4.2)&7}else f.col=8;
 if(faellt>=0){faellt+=dt;var u=Math.min(1,faellt/.7);FIG.e.dreh=-1.5*u*u}else FIG.e.dreh=0;
 if(plan){pt+=dt;while(plan&&pi<plan.length&&plan[pi][0]<=pt)plan[pi++][1]();if(plan&&plan.kam)L4.kamera(plan.kam(pt));if(plan&&pt>plan.ende)stopp()}else if(fahrt!=null){fahrt+=dt;L4.kamera(kamera(fahrt))}}
// Wischen in Schwüngen, dazu Zoomen
function kamera(t){return{x:660+150*Math.sin(t*.9)+40*Math.sin(t*2.3),y:620+90*Math.sin(t*.63+1),z:.95+.45*Math.sin(t*.5)}}
var glatt=function(u){u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
function strecke(P){return function(t){for(var i=1;i<P.length;i++)if(t<P[i][0]){var a=P[i-1],b=P[i],u=glatt((t-a[0])/(b[0]-a[0]));return{x:a[1]+(b[1]-a[1])*u,y:a[2]+(b[2]-a[2])*u,z:a[3]*Math.pow(b[3]/a[3],u)}}a=P[P.length-1];return{x:a[1],y:a[2],z:a[3]}}}
function nacht(an){L4GEB.probe(an?22.5:12);L4.neuZeichnen();$('nacht').setAttribute('aria-pressed',!!an)}
function los(){L4BLASE.allesZu();faellt=-1;FIG.a.weg=0;nacht(false);tafel(false);pt=pi=0;fahrtSetzen(false);plan=[
  [.4,function(){sag('a','normal')}],[5.2,function(){sag('b','schrei')}],[6.6,function(){sag('c','angst')}],[11,function(){sag('d','zorn')}],[12.4,function(){sag('a','normal','My shield has a hole in it. Call it ventilation.')}],
  [17,function(){nacht(true)}],[17.4,function(){sag('c','fluester')}],[18.8,function(){sag('a','singen')}],[21,function(){sag('b','betrunken')}],[26,function(){sag('e','sterbend')}],[28.6,function(){faellt=0}]];
 plan.kam=strecke([[0,560,560,1.15],[1.2,560,560,1.15],[4.6,690,580,1.15],[6,650,610,1.1],[8,640,620,1.5],[10,660,610,.8],[11.4,730,600,1.1],[13,690,600,1.1],[14.2,640,600,1.1],[16,700,590,.75],[18,650,610,1.1],[22,600,610,1.2],[25,560,630,.9],[27,540,640,1.3],[34,540,640,1.3]]);plan.ende=34}
function stopp(){plan=null;faellt=-1;L4BLASE.allesZu()}
function fahrtSetzen(an){fahrt=an?0:null;$('fahrt').setAttribute('aria-pressed',!!an)}
function tafel(an){$('tafel').hidden=!an;$('vbMenuKnopf').setAttribute('aria-expanded',!!an)}
function lauf(ts){if(!SPR1.hand){takt(letzt?Math.min(.1,(ts-letzt)/1000):0);letzt=ts}requestAnimationFrame(lauf)}
window.SPR1={bereit:false,fig:FIG,wer:WER,sag:sag,los:los,stopp:stopp,takt:takt,kamera:kamera,kopf:kopf,nacht:nacht,tafel:tafel,marke:false,hand:false,TX:TX,LANG:LANG,geht:function(an){geht=an}};
['kern','vorzeichner','orte','karrenbau','boden','markt','karrenplatz','ochsen','grund','gebaeude','haeuser-ost','haeuser-west','medicushaus','gelaende','plan','leute','leben','nacht','sprechblase'].reduce(function(p,n){return p.then(function(){return skript('ludus/'+n+'.js')}).then(function(){return n==='gebaeude'&&window.L4GEB?L4GEB.laden(skript):null})},Promise.resolve()).then(function(){
 var W=L4LEUTE.probe({n:5,seed:23});L4GEB.probe(12);L4.start({fokus:{x:650,y:600},zoom:1});return W}).then(function(){
 return new Promise(function(ok,no){var n=0;(function f(){var B=[1,2,3,4,5].map(function(i){var b=L4LEUTE.bild(i);return b&&b.bild?b:null});if(B.every(Boolean))return ok(B);if(++n>600)return no(new Error('Figuren fehlen'));setTimeout(f,100)})()})}).then(function(B){
 // eigene Kopie der Streifen: die echten Leute der Probe gehen danach wieder
 Object.keys(ORT).forEach(function(k,i){var b=Object.assign({},B[i]),c=document.createElement('canvas');c.width=b.bild.width;c.height=b.bild.height;c.getContext('2d').drawImage(b.bild,0,0);b.bild=c;figur(k,b)});L4LEUTE.spielweg();L4LEUTE.sofort();
 $('laden').hidden=true;SPR1.bereit=true;requestAnimationFrame(lauf);if(!window.L4BLASE){$('mess').textContent='Abgeschaltet (?spr=0).';tafel(true);return}
 var wahl=['b','a','c','d','a','b'],wn=0;Object.keys(TX).forEach(function(t){var b=document.createElement('button');b.className='knopf';b.textContent=NAME[t];b.onclick=function(){if(plan)stopp();if(t==='sterbend'){faellt=-1;sag('e',t);setTimeout(function(){faellt=0},2600)}else sag(wahl[wn++%wahl.length],t)};$('toene').appendChild(b)});
 $('vbMenuKnopf').onclick=function(){tafel($('tafel').hidden)};$('los').onclick=los;$('stopp').onclick=stopp;$('nacht').onclick=function(){nacht(this.getAttribute('aria-pressed')!=='true')};$('fahrt').onclick=function(){if(plan)stopp();fahrtSetzen(fahrt==null)};
 $('ruhig').onclick=function(){L4BLASE.ruhig(!L4BLASE.ruhig());this.setAttribute('aria-pressed',L4BLASE.ruhig())};$('ruhig').setAttribute('aria-pressed',L4BLASE.ruhig());$('lang').onclick=function(){if(plan)stopp();sag('a','normal',LANG)};
 var M=L4BLASE.mess,m0=0,n0=0;setInterval(function(){if($('tafel').hidden){m0=M.ms;n0=M.bilder;return}var n=M.bilder-n0;$('mess').textContent='Blasen: '+M.blasen+' · '+(n>0?((M.ms-m0)/n).toFixed(2):'0.00')+' ms je Bild · '+(L4BLASE.speicher()/1048576).toFixed(1)+' MB';m0=M.ms;n0=M.bilder},1000);
 if(!/[?&]still\b/.test(location.search))los()}).catch(function(e){$('laden').hidden=false;$('laden').textContent='Fehler: '+e.message})
})();
