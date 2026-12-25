// WAS DIE DATEI TUT: Das Ende von „The Ten Creditors“, Seite 1 (AT3 Schritt BO19, BOSSE_FAHRPLAN.md; window.AT3SCHLUSS): die zehn Papierstücke rücken zusammen, unten rechts steht „Page 1 of 9.“, dann Clawbacks letzter Brief, dann die Abrechnung.
// Geladen von ludus/schuldenbuch.js, sobald alle zehn bezahlt sind (daten.ende) und das Papier an der Wand hängt, später auf Knopfdruck im Buch noch einmal. zeige(d, SB, x, fertig) malt in eine eigene Seite (#sbE), x = Texte schluss.
//  Alles, was dort steht, folgt aus dem Spielstand: je Boss eine Zeile zu dem Weg, auf dem er besiegt wurde (daten.fertig), Ton des Briefs und des Schlusses nach der Zahl der harten Taten (daten.faden.hart): 0 rein, 1 bis 4 wenig, ab 5 hart.
// Kosten: geschlossen nichts. Offen: eine Leinwand 300 × 200, die Stücke rücken einmal in höchstens 22 kurzen Bildern zusammen (nicht bei „weniger Bewegung“), danach steht alles. Nichts im Spielstand. Notausschalter ?bo19=0, ?bo=0.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,D=root.document,P={};
// ══ Rechnung (auch in Node) ══
function ton(d){var n=d&&d.faden&&d.faden.hart?d.faden.hart.length:0;return n>4?'hart':n?'wenig':'rein'}
function zeilen(d,x){return d.fertig.map(function(f){return{id:f.id,text:f.weg==='kerker'?x.kerker:x.wege[f.id]&&x.wege[f.id][f.weg]||''}}).filter(function(e){return e.text})}
P.ton=ton;P.zeilen=zeilen;if(NODE){module.exports=P;return}
var W=300,H=200,E=null;
var CSS="#sbE{position:fixed;inset:0;z-index:9660;display:flex;justify-content:center;background:#0b0810f2;--p:#d8c499;--p2:#b49c6c;--i:#24140a;--i2:#5f3d23;--b:#5d0b07;--r:#412614;color:var(--i);font:22px/1.08 'AT3 Text',ui-monospace,monospace;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}#sbE *{box-sizing:border-box}#sbE p,#sbE h1,#sbE h2{margin:0;font-weight:normal}#sbE:focus{outline:0}#sbE button:focus-visible{outline:3px solid #f2c14e;outline-offset:-3px}"+
 "#sbE .bl{width:100%;max-width:600px;height:100%;display:flex;flex-direction:column;background:var(--p);box-shadow:inset 0 0 0 4px var(--r)}#sbE h1{flex:none;background:#1c1610;color:#f0c777;border-bottom:3px solid var(--r);text-align:center;font-size:27px;line-height:1;padding:max(14px,env(safe-area-inset-top)) 8px 13px}#sbE .ro{flex:1 1 0;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:12px;padding:12px 14px}#sbE .ro>*{flex:none}"+
 "#sbE .wd{background:#2a1b10;border:3px solid var(--r);padding:8px}#sbE canvas{display:block;width:100%;height:auto;image-rendering:pixelated}#sbE .lu{align-self:center;background:#f3e6bf;border:4px solid #1c1610;border-radius:50%;width:216px;height:216px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:40px;line-height:.95;color:var(--b);box-shadow:0 0 0 4px #c49a3c,0 6px 0 4px #0b081055;padding:18px}"+
 "#sbE .mi{text-align:center}#sbE .pa{background:#ead9ad;border:1px solid #b79f6c;box-shadow:0 4px 0 #b49c6c;padding:18px;display:flex;flex-direction:column;gap:13px;font-size:23px}#sbE .pa .von{font-size:19px;color:var(--i2);border-bottom:1px dotted var(--i2);padding-bottom:9px}#sbE .pa .e{color:var(--b);font-size:27px}#sbE .pa .n{font-size:28px;color:var(--b)}#sbE .pa .ps{font-size:21px;color:var(--i2)}"+
 "#sbE h2{font-size:38px;line-height:.95;color:var(--b);text-align:center}#sbE .li{background:#ead9ad;border:2px solid #b79f6c;padding:9px 12px}#sbE .li small{display:block;font-size:18px;color:var(--i2);border-bottom:1px dotted var(--i2);padding-bottom:4px;margin-bottom:5px}#sbE .li div{padding:4px 0;font-size:19px;line-height:1}#sbE .li b{display:block;font-weight:normal;font-size:21px;color:var(--b)}"+
 "#sbE .fu{flex:none;border-top:3px solid var(--r);padding:10px 14px max(14px,env(safe-area-inset-bottom))}#sbE button{display:block;width:100%;min-height:58px;font:inherit;font-size:28px;line-height:1;color:#fff3d2;background:#8f1a10;border:3px solid #f2c14e;outline:2px solid #2a1710;border-radius:0;cursor:pointer;touch-action:manipulation}"+
 "@media (max-height:760px) and (orientation:portrait){#sbE{font-size:20px}#sbE .ro{gap:8px;padding:9px 12px}#sbE .lu{width:124px;height:124px;font-size:26px;padding:8px}}"+
 "@media (orientation:landscape) and (max-height:560px){#sbE .bl{max-width:none}#sbE h1{padding:8px;font-size:23px}#sbE .ro.zw{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-content:start}#sbE .ro.zw .wd{grid-row:1/9}#sbE .lu{width:150px;height:150px;font-size:29px;justify-self:center}#sbE button{min-height:46px;font-size:24px}#sbE .fu{padding:6px 14px}}";
function el(n,c,t){var e=D.createElement(n);if(c)e.className=c;if(t!=null)e.textContent=t;if(n==='button')e.type='button';return e}
function dazu(e){for(var i=1;i<arguments.length;i++)if(arguments[i])e.appendChild(arguments[i]);return e}
function rausch(a,b){var v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)}
// Der ganze Schein, einmal gemalt. Darauf liegen die Risse; x0, y0 = Ecke des Papiers
function schein(x){var c=el('canvas'),g,i,X,Y;c.width=W;c.height=H;g=c.getContext('2d');g.fillStyle='#ead9ad';g.fillRect(0,0,W,H);for(i=0;i<900;i++){g.fillStyle=i%3?'#dcca9a':'#f0e2bb';g.fillRect(rausch(i,1)*W|0,rausch(i,2)*H|0,1+(i%4===0),1)}
 // Fettfleck von Gorb, Wein von Berta, Bissspur von Odo
 g.fillStyle='rgba(160,110,50,.22)';g.beginPath();g.ellipse(238,58,22,15,.3,0,7);g.fill();g.strokeStyle='rgba(122,26,18,.35)';g.lineWidth=2;g.beginPath();g.arc(48,150,17,.4,6);g.stroke();
 g.textAlign='center';g.fillStyle='#5d0b07';g.font="27px 'AT3 Text',monospace";g.fillText(x.kopf,W/2,34);g.fillStyle='#b79f6c';g.fillRect(40,42,W-80,1);g.fillStyle='#24140a';g.font="21px 'AT3 Text',monospace";x.text.forEach(function(s,i){g.fillText(s,W/2,68+i*22)});
 g.textAlign='left';g.font="17px 'AT3 Text',monospace";g.fillStyle='#5f3d23';g.fillText(x.unter,22,170);g.fillRect(22,175,120,1);
 for(X=-9;X<=9;X++)for(Y=-9;Y<=9;Y++)if(X*X+Y*Y<82){g.fillStyle=X*X+Y*Y>60?'#6a0f08':X+Y<-5?'#b3261a':'#8e1a0e';g.fillRect(178+X,164+Y,1,1)}g.fillStyle='#5a0a05';g.fillRect(174,160,2,9);g.fillRect(178,159,2,11);g.fillRect(182,160,2,9);
 // ganz klein, unten rechts: dieselbe Schrift, auf 11 Punkte
 g.textAlign='right';g.font="11px 'AT3 Text',monospace";g.fillStyle='#24140a';g.fillText(x.klein,W-9,H-7);
 g.clearRect(0,0,5,4);g.clearRect(0,4,3,3);g.clearRect(7,0,4,2);return c}
function riss(k,q){return Math.round((rausch(k*7+(q>>2),k)*2-1)*2.6+Math.sin(q*.2+k)*2.4)}
// Stück i als eigene Leinwand mit seinem Platz
function stueck(S,i){var sp=i%5,ze=i/5|0,pw=W/5,ph=H/2,c=el('canvas'),g,B,q,x,y,R=8;c.width=pw+2*R;c.height=ph+2*R;g=c.getContext('2d');g.drawImage(S,-(sp*pw-R),-(ze*ph-R));B=g.getImageData(0,0,c.width,c.height);q=B.data;
 function drin(x,y){var X=x-R+sp*pw,Y=y-R+ze*ph;return X>=(sp?sp*pw+riss(sp,Y):0)&&X<(sp<4?(sp+1)*pw+riss(sp+1,Y):W)&&Y>=(ze?ph+riss(40,X):0)&&Y<(ze?H:ph+riss(40,X))}
 for(y=0;y<c.height;y++)for(x=0;x<c.width;x++){var o=(y*c.width+x)*4;if(!drin(x,y)){q[o+3]=0;continue}if(q[o+3]&&(sp&&!drin(x-1,y)||ze&&!drin(x,y-1))){q[o]=160;q[o+1]=134;q[o+2]=88}else if(q[o+3]&&(sp<4&&!drin(x+1,y)||!ze&&!drin(x,y+1))){q[o]=250;q[o+1]=240;q[o+2]=208}}g.putImageData(B,0,0);return{c:c,x:sp*pw-R,y:ze*ph-R,dx:(sp-2)*7,dy:ze?9:-9}}
function papier(cv,x){var g=cv.getContext('2d'),S=schein(x),T=[],i,n=0,ruhig=root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches;for(i=0;i<10;i++)T.push(stueck(S,i));S.width=S.height=0;
 function mal(k){g.fillStyle='#2a1b10';g.fillRect(0,0,cv.width,cv.height);T.forEach(function(t){g.drawImage(t.c,Math.round(t.x+18+t.dx*k),Math.round(t.y+14+t.dy*k))})}
 function ende(){mal(0);T.forEach(function(t){t.c.width=t.c.height=0});cv.dataset.fertig='1'}
 if(ruhig)return ende();mal(1);root.setTimeout(function z(){if(!cv.isConnected)return;if(++n>=22)return ende();var u=n/22;mal(Math.pow(1-u,3));root.setTimeout(z,40)},500)}
P.zu=function(){if(!E)return;var X=E;E=null;D.removeEventListener('keydown',X.taste,true);[].forEach.call(X.F.querySelectorAll('canvas'),function(c){c.width=c.height=0});X.F.remove();X.fertig()};
P.offen=function(){return E?E.seite:''};
P.zeige=function(d,SB,x,O,fertig){if(E)return;if(!D.getElementById('sbECss')){var s=el('style');s.id='sbECss';s.textContent=CSS;D.head.appendChild(s)}var F=el('div'),t=ton(d),X=E={F:F,fertig:fertig,seite:'',taste:function(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();P.zu()}else if(e.key==='Tab'){e.preventDefault();var b=F.querySelector('button');if(b)b.focus()}}};
 F.id='sbE';F.tabIndex=-1;F.setAttribute('role','dialog');F.setAttribute('aria-modal','true');D.body.appendChild(F);D.addEventListener('keydown',X.taste,true);
 function seite(id,titel,L,knopf,weiter,zwei){var b=el('div','bl'),r=el('div','ro'+(zwei?' zw':'')),k=el('button','',knopf),ab=Date.now()+300;X.seite=id;F.setAttribute('aria-label',titel);L.forEach(function(e){if(e)r.appendChild(e)});k.onclick=function(){if(Date.now()>=ab)weiter()};dazu(b,el('h1','',titel),r,dazu(el('div','fu'),k));while(F.firstChild)F.firstChild.remove();F.appendChild(b);F.focus({preventScroll:true})}
 function eins(){var p=x.papier,cv=el('canvas');cv.width=W+36;cv.height=H+28;cv.setAttribute('role','img');cv.setAttribute('aria-label',p.kopf+' '+p.text.join(' ')+' '+p.klein);
  seite('papier',p.titel,[dazu(el('div','wd'),cv),el('p','mi',p.satz),el('p','mi',p.lupe),el('div','lu',p.klein.replace(/ (?=\d)/g,'\u00a0'))],p.los,zwei,1);var f=D.fonts&&D.fonts.load?D.fonts.load("21px 'AT3 Text'"):Promise.resolve();f.catch(function(){}).then(function(){if(cv.isConnected)papier(cv,p)});if(O.sprich)O.sprich([p.satz,p.lupe,p.klein].join(' '))}
 function zwei(){var b=x.brief,p=el('div','pa');p.appendChild(el('p','von',b.von));b.zeilen.concat(b[t]).forEach(function(s,i){p.appendChild(el('p',i?'':'e',s))});dazu(p,dazu(el('div'),el('p','',b.gruss),el('p','n',b.name)),el('p','ps',b.ps));seite('brief',b.titel,[p],b.los,drei);if(O.sprich)O.sprich(b.zeilen.concat(b[t]).join(' '))}
 function drei(){var e=x.ende,l=dazu(el('div','li'),el('small','',e.liste));zeilen(d,x).forEach(function(z){l.appendChild(dazu(el('div'),el('b','',SB._.name(z.id)),D.createTextNode(z.text)))});seite('ende',e.titel,[el('h2','',e[t][0]),el('p','mi',e[t][1]),l],e.los,P.zu);if(O.sprich)O.sprich(e[t].join('. '))}
 eins()};
root.AT3SCHLUSS=P;
})(typeof self!=='undefined'?self:globalThis);
