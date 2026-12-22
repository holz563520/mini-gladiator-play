// WAS DIE DATEI TUT: Dorfplatz, ein Hahn gegen einen Hahn (AT3 Schritt HU8a, HUEHNER_FAHRPLAN.md), self.AT3HAHNDORF. Läuft im Kampffenster (Modus 'hahn', hahn/arena.js ruft auf); rechne() auch in Node.
// · rechne(CF, A, B, {seed, id, tag}): ganzer Kampf mit der unveränderten FightEngine aus 1.0 (hahn-engine.js), auf Kopien. Gleicher Seed = gleicher Kampf. Lernen mit Faktor 4 wie 1.0 (hs-career.js).
//   Gibt {sieger 0|1, grund tot|ko|flucht|punkte, runden, zeit, einheiten} zurück, je Einheit {key, art, name, team, tot, unten, leben, verlust, kills, g: Hahn nach dem Kampf}.
// · zeigen(A, B, {seed, id, tag, titel, tx}) → Promise {fertig:true} oder {fertig:false} (verlassen, zählt nicht): Moderator, dann FightScene aus 1.0 (hahn-closeup.js) mit Nahaufnahmen und Tempo.
//   Die Szene spielt denselben Seed auf eigenen Kopien, gebucht wird nur, was rechne() ausgerechnet hat. „Ansehen“ und „nur Ergebnis“ sind darum immer derselbe Kampf.
// Stil „Rattenpergament“ (Regel 13), Ablauf wie HS.runFight in huehnerschule.js. Kosten: rechne() unter 1 ms; gezeichnet wird nur, solange der Kampf offen ist.
(function(G){
'use strict';
var DO={VERSION:1},FAKTOR=4;
function kopie(x){return JSON.parse(JSON.stringify(x))}
// FightEngine mit festem Seed, Kampfkennung des Auftrags und Lernfaktor (hs-career.js hat ihn im Kampffenster schon eingebaut, dann nicht doppelt)
function motor(CF,o){var B=CF.FightEngine;return class extends B{constructor(a,b){super(a,b,o.seed>>>0);this.id=o.id||'at3:dorf'}
 learn(f,g,k,n){return super.learn(f,g,k,B.prototype.learn.hs?n:n*FAKTOR)}}}
DO.rechne=function(CF,A,B,o){var F=[kopie(A),kopie(B)],uhr=CF.CLOCK.day;if(o.tag!=null)CF.CLOCK.day=o.tag|0;
 try{var E=new(motor(CF,o))(F[0],F[1]),b,ende=null;
  while((b=E.nextBeat())){if(b.type==='end'){ende=b;break}
   // Wundmale und Narben setzt in 1.0 die Szene beim Treffer (FightScene.impact)
   (b.events||[]).forEach(function(x){var ev=x.ev,D=F[1-x.att];if(!ev||!ev.hit)return;D.body[ev.part].marks.push(Object.assign({},ev.mark,{time:null}));
    if(ev.scar)D.appearance.scarMarks.push({part:ev.part,type:ev.mark.type,u:ev.mark.u,v:ev.mark.v,ang:ev.mark.ang,rake:ev.mark.rake,severity:ev.severity,origin:'kampf'})})}
  return{sieger:ende.winner,grund:ende.reason,runden:E.exchange,zeit:E.exchange*2.2,einheiten:F.map(function(R,i){var h=CF.health(R),P=Object.keys(R.body).map(function(k){return R.body[k]});
   return{key:o.keys?o.keys[i]:String(R.id),art:'rooster',name:R.name,team:i,tot:!!R.dead,unten:!R.dead&&ende.loser===i&&ende.reason==='ko',geflohen:ende.loser===i&&ende.reason==='flucht',leben:Math.round(h),
    verletzt:P.some(function(p){return p.grade>=2}),schwer:P.some(function(p){return p.grade>=3}),verlust:R.dead?1:Math.max(0,Math.min(1,1-h/100)),kills:F[1-i].dead?1:0,ursache:R.cause||'',toeter:R.killer||'',g:R}})}}
 finally{CF.CLOCK.day=uhr}};

// ---------- Anzeige ----------
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
DO.CSS='.hkd .hk-b{max-width:760px}.hkd .hud{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center;margin:6px 0}.hkd .R{text-align:right}.hkd .nm{font-size:20px;line-height:1.05;overflow-wrap:anywhere}.hkd .nm span{color:var(--blut)!important}'+
'.hkd .hpbar{position:relative;height:14px;border:3px solid var(--rand);background:var(--tinte2);margin:3px 0}.hkd .hpbar i,.hkd .hpbar b{position:absolute;top:0;bottom:0;left:0;background:var(--gut)}.hkd .hpbar i{background:var(--knopf-an);transition:width .6s .25s}.hkd .R .hpbar i,.hkd .R .hpbar b{left:auto;right:0}'+
'.hkd .st{font-size:16px;color:var(--tinte2)}.hkd .bl{color:var(--blut)}.hkd .vs{font-size:24px;color:var(--blut)}.hkd .stage{position:relative;border:3px solid var(--rand);background:var(--nacht);line-height:0}.hkd .stage canvas{width:100%;height:auto;image-rendering:pixelated;display:block}'+
'.hkd .shotwrap{position:absolute;inset:0;background:var(--nacht);display:flex;align-items:center;cursor:pointer}.hkd .shotwrap span{position:absolute;right:6px;bottom:4px;font-size:16px;line-height:1.1;color:var(--papier);background:var(--nacht);padding:1px 6px}.hkd .floaters{display:none}'+
'.hkd .parts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0}.hkd .pc{display:inline-block;margin:1px;padding:0 5px;font-size:15px;border:2px solid var(--rand);background:var(--papier2)}.hkd .pc.s1{background:var(--knopf)}.hkd .pc.s2{background:var(--tinte2);color:var(--knopf-an)}.hkd .pc.s3{background:var(--blut);color:var(--knopf-an)}'+
'.hkd .log{list-style:none;margin:6px 0;padding:4px 8px;height:112px;overflow-y:auto;border:3px solid var(--rand);background:var(--papier2);font-size:17px;line-height:1.15}.hkd .log li{padding:1px 0}.hkd .log li.crit{color:var(--blut)}'+
'.hkd .hk-szene:has(.hk-mod){min-height:400px}.hkd .st{min-height:40px}.hkd .hk-mod{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;justify-content:flex-start;line-height:1.15;background:var(--papier);cursor:pointer;text-align:center}.hkd .hk-mod canvas{border-bottom:3px solid var(--rand)}.hkd .hk-mod h3{margin:6px 8px 0;font:normal 26px/1.05 "AT3 Text",ui-monospace,monospace;color:var(--blut)}.hkd .hk-mod p{margin:2px 10px;font-size:18px}.hkd .hk-mod small{font-size:16px;color:var(--tinte2);padding:4px 0 8px}.hkd .hk-szene{position:relative}';
// Der Moderator stellt beide vor (Sätze aus moderator.js); Antippen = weiter
function moderator(platz,A,B,T){return new Promise(function(ja){var Md=G.MG&&G.MG.moderator,ART=G.ArenaArt;if(!Md||!Md.roosterSay){ja();return}
 var K=[[A,1],[B,0]].map(function(x){return{R:x[0],eigen:x[1],say:Md.roosterSay(x[0],!!x[1])}}).concat({say:[Md.beastStart()]}),o=document.createElement('div'),i=0,s=0,raf=0,t0=performance.now();o.className='hk-mod';
 o.innerHTML='<canvas width="320" height="150"></canvas><h3></h3><p class="hk-e"></p><p class="hk-say"></p><small>'+esc(T('modWeiter'))+'</small>';platz.appendChild(o);var g=o.querySelector('canvas').getContext('2d'),raus=false;
 function zeig(){var c=K[i],R=c.R;o.querySelector('h3').textContent=R?R.name:T('gegen',{a:A.name,b:B.name});o.querySelector('.hk-e').textContent=R?T(c.eigen?'modEigen':'modGegner')+' · '+DO.rasse(R)+' · '+T('bilanz',{k:R.fights||0,s:R.wins||0,t:R.kills||0}):T('modStart');o.querySelector('.hk-say').textContent='“'+c.say[s]+'”'}
 function mal(n){if(raus||!o.isConnected)return;raf=requestAnimationFrame(mal);var t=(n-t0)/1000,c=K[i],R=c.R;g.imageSmoothingEnabled=false;try{ART.arena(g,320,150,t,{cheer:1})}catch(e){}g.fillStyle='rgba(14,12,11,.35)';g.fillRect(0,0,320,150);
  if(R)ART.rooster(g,R,{t:t,mood:t%3<1.2?'proud':'focus',w:320,h:150,size:128,x:160,y:146,view:t%5<2.2?'front':'side',face:c.eigen?1:-1});else{ART.rooster(g,A,{t:t,mood:'focus',w:320,h:150,size:100,x:95,y:145,face:1});ART.rooster(g,B,{t:t,mood:'focus',w:320,h:150,size:100,x:225,y:145,face:-1})}}
 o.onclick=function(e){e.stopPropagation();if(s<K[i].say.length-1)s++;else{s=0;i++}if(i>=K.length){raus=true;cancelAnimationFrame(raf);o.remove();ja();return}zeig()};zeig();raf=requestAnimationFrame(mal)})}
DO.rasse=function(R){var r=G.AT3HAHN&&G.AT3HAHN.nach[R.rasse];return r?r.name:'Rooster'};
DO.offen=null;
DO.zeigen=function(A,B,o){var CF=G.CF,CU=G.RoosterCloseup,SX=G.HS&&G.HS.sfx||{play:function(){},stop:function(){}},T=o.tx,X=kopie(A),Y=kopie(B),uhr=CF.CLOCK.day;if(o.tag!=null)CF.CLOCK.day=o.tag|0;var grade=CF.GRADE_LABEL,altG=grade.slice();[0,1,2,3,4,5].forEach(function(i){grade[i]=T('grad'+i)});
 return new Promise(function(ja){var v=document.createElement('div');v.className='hk hkd';
  function bar(s){return'<div class="'+s+'"><div class="nm" id="nm'+s+'"></div><div class="hpbar"><i id="hp'+s+'i"></i><b id="hp'+s+'"></b></div><div class="st" id="st'+s+'"></div></div>'}
  v.innerHTML='<div class="hk-b" id="arena"><p class="hk-e">'+esc(T('platz'))+' · '+esc(o.titel)+'</p><div class="hk-szene"><div class="hud">'+bar('L')+'<div class="vs">VS</div>'+bar('R')+'</div><div class="stage"><canvas id="fightCv" width="320" height="200"></canvas><div class="floaters" id="floaters"></div></div><div id="result" hidden></div>'+
   '<div class="parts"><div class="L" id="partsL"></div><div class="R" id="partsR"></div></div></div><ol class="log" id="log"></ol><div class="hk-a"><button type="button" data-d="raus">'+esc(T('raus'))+'</button><button type="button" data-d="nah">'+esc(T('nahAn'))+'</button><button type="button" data-d="tempo">'+esc(T('tempo',{n:1}))+'</button><button type="button" class="haupt" data-d="ende">'+esc(T('ende'))+'</button></div></div>';
  document.body.appendChild(v);CU.setRoot(v);var fs=new CU.FightScene(v.querySelector('#fightCv')),zu=false;DO.offen=fs;
  var hit=fs.impact,nb=fs.nextBeat;
  fs.impact=function(bt,i){(bt.type==='aerial'?bt.events:[bt.events&&bt.events[i]]).forEach(function(e){var ev=e&&e.ev;if(!ev)return;if(!ev.hit){SX.play('whoosh');return}SX.play(ev.move==='peck'?'peck':'claw',ev.severity||1);setTimeout(function(){if(!zu)SX.play('squawk')},70);if(ev.crit||ev.severity>=3)SX.play('crit')});return hit.call(this,bt,i)};
  fs.nextBeat=function(){var b=nb.call(this);if(b){if(b.type==='aerial'||/^(sprung|flatter|doppel)$/.test(b.variant))SX.play('flap',5);else if(b.type==='end')SX.play(b.reason==='tot'?'death':b.reason==='ko'?'ko':'crowd',1)}return b};
  // Sehr ungleich große Hähne (120 Rassen, in 1.0 gab es das nicht): der Kleine steht immer vorn und springt so hoch, dass er die getroffene Stelle auch erreicht. Nur Bild, der Kampf ist gerechnet.
  var an=fs.animate,re=fs.render,hu=fs.hud;function klein(){var F=fs.F,k=F[0].R.height<F[1].R.height?0:1;return F[k].R.height<.62*F[1-k].R.height?F[k]:null}
  fs.animate=function(b,t){an.call(this,b,t);var K=klein();if(!K||!b.impacts)return;var D=this.F[1-K.side],h=0;(b.events||[]).forEach(function(e,i){if(e.att!==K.side||!e.ev||!e.ev.hit)return;var q=D.frames&&D.frames[e.ev.part],T0=b.impacts[Math.min(i,b.impacts.length-1)],w=Math.max(0,1-Math.abs(t-T0)/.2);
    if(q&&w)h=Math.max(h,(-q.cy*D.s-14*K.s)*Math.sin(w*Math.PI/2))});if(h>(K.z||0)){K.z=h;K.pose.wing=1.1;K.pose.flap=this.time*36}};
  fs.render=function(dt){var K=klein(),y=K&&K.y;if(K)K.y=Math.max(y,this.F[1-K.side].y+2);re.call(this,dt);if(K)K.y=y};
  fs.hud=function(){hu.call(this);['L','R'].forEach(function(x){var e=v.querySelector('#st'+x);e.innerHTML=e.innerHTML.replace(/· 1 wounds/,'· 1 wound')})};
  fs.floater=function(x,y,t,c){if(c==='crow')SX.play('crow')};
  function ende(fertig){if(zu)return;zu=true;SX.stop();fs.endShot();fs.stop();CU.setRoot(null);v.remove();DO.offen=null;CF.CLOCK.day=uhr;altG.forEach(function(x,i){grade[i]=x});ja({fertig:fertig})}
  fs.showResult=function(){setTimeout(function(){ende(true)},900)};
  v.addEventListener('click',function(e){var b=e.target.closest('[data-d]'),k=b&&b.dataset.d;if(k==='raus')ende(false);else if(k==='ende')ende(true);else if(k==='nah'){fs.closeups=!(fs.closeups!==false);if(!fs.closeups){fs.shotQueue=[];fs.endShot()}b.textContent=T(fs.closeups?'nahAn':'nahAus')}
   else if(k==='tempo'){fs.speed=fs.speed===1?2:fs.speed===2?4:1;b.textContent=T('tempo',{n:fs.speed})}});
  SX.play('ambient',true);moderator(v.querySelector('.hk-szene'),X,Y,T).then(function(){if(zu)return;var alt=CF.FightEngine;CF.FightEngine=motor(CF,o);try{fs.start(X,Y)}finally{CF.FightEngine=alt}})})};
G.AT3HAHNDORF=DO;if(typeof module!=='undefined'&&module.exports)module.exports=DO;
})(typeof self!=='undefined'?self:globalThis);
