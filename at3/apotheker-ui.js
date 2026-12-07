// WAS DIE DATEI TUT: Apotheker im Spiel (AT3 Schritt N15f, Hauptkern): Lucretius Mendax steht neben der Apotheken-Bude im Park (Kartenblatt aus apotheker.js gladiator(),
// einmal im Kampfkern gezeichnet wie der Baumeister in plantisch.js, Standbild als festes Objekt, auch in First Person), Antippen öffnet das Rezepturfenster.
// Im Fenster (apotheke-ui.js) beim ersten Öffnen mit fertiger Bude die Vorstellung Zeile für Zeile, danach oben eine Redezeile mit Bild: Kommentar zum letzten Ereignis
// der Warenmeldung (neue Rezeptur, Bann, abgelehnter Name, Verkauf, Theke, Proben, gekippter Bann, Konkurrenz), sonst Gruß, Leerlauf oder leeres Regal; beim Wählen
// von Droge oder Träger stellt er sie vor. Sprüche gesprochen über die Stimme des Spiels (spiel.js sprich). Spielstand über spiel.js (apk). Notausschalter ?n15f=0.
// Kosten: nichts je Bild; je Warenmeldung ein Vergleich der Kassenbuchzeilen, Figur einmal im Kampfkern.
(function(root){
'use strict';
var qs=root.location&&root.location.search||'',AUS=/[?&]n15f=0/.test(qs)||/[?&]n15e3=0/.test(qs),v=(/[?&]v=[^&]*/.exec(qs)||[''])[0];
var F=null,D=null,T=null,Z=null,M=null,L=null,O=null,FIG=0,BILD=null,CUR=null,STAND=null,SEED=0,lauf=null,T0=Date.now(),ART='apotheker-figur';
function $(id){return root.document.getElementById(id)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function skript(src,glob){return new Promise(function(ok,no){if(root[glob])return ok();var s=root.document.createElement('script');s.src=src+v;s.onload=ok;s.onerror=function(){no(new Error(src))};root.document.head.appendChild(s)})}
function json(u){return root.fetch(u+v).then(function(r){if(!r.ok)throw new Error(u);return r.json()})}
function laden(){if(AUS)return Promise.reject(new Error('aus'));return L||(L=skript('baumeister.js','AT3BAUMEISTER').then(function(){return Promise.all([skript('apotheker.js','AT3APOTHEKER_FIGUR'),json('daten/apotheker.json'),json('sprache/apotheker-en.json')])})
 .then(function(x){F=root.AT3APOTHEKER_FIGUR;D=x[1];T=x[2];Z=F.ausStand(STAND,SEED);Z.warten=-1e9;M=F.merkNeu();return API},function(e){L=null;throw e}))}
function sprich(sp){if(sp&&O&&O.sprich)O.sprich(sp.text)}
function offen(){var f=$('apoFenster');return f&&!f.hidden?f:null}
// Warenmeldung (apotheke-ui.js neu): Ereignisse merken; ist das Fenster offen, gleich sagen
function meld(apo){if(AUS||!apo)return;laden().then(function(){var E=F.ereignisse(M,apo,D);if(!E.length)return;var e=E[0],sp=F.spruch(Z,D,T,e.anlass,e.werte);if(!sp)return;sp.neu=1;CUR=sp;
 var f=offen();if(f&&!lauf){zeigen(f);sprich(sp)}},function(){})}
// Redezeile oben im Fenster (eigenes Element, apotheke-ui.js baut das Formular nicht neu)
function feld(f){var r=$('apkRede');if(r)return r;var k=f.querySelector('.karte');if(!k)return null;r=root.document.createElement('div');r.id='apkRede';r.style.clear='both';
 var b=k.querySelector('b');if(b&&b.nextSibling)k.insertBefore(r,b.nextSibling);else k.appendChild(r);return r}
function bild(){if(!BILD||!root.AT3_64||!root.AT3_64.zuCanvas)return null;var cv=root.AT3_64.zuCanvas(BILD,'A'),c=root.document.createElement('canvas');c.width=cv.width;c.height=cv.height;
 c.getContext('2d').drawImage(cv,0,0);c.id='apkBild';c.style.cssText='image-rendering:pixelated;float:left;margin:0 8px 4px 0;width:'+cv.width*2+'px;height:'+cv.height*2+'px';return c}
function zeigen(f){var r=feld(f);if(!r||!CUR)return;r.innerHTML='<p class="karte" id="apkSpruch"><b>'+esc(CUR.wer)+':</b> '+esc(CUR.text)+'</p>';var c=bild();if(c)r.insertBefore(c,r.firstChild)}
function auswahl(f){[['apoDroge','droge.'],['apoTraeger','traeger.']].forEach(function(q){var s=$(q[0]);if(!s||s.dataset.apk)return;s.dataset.apk=1;
 s.addEventListener('change',function(){if(lauf||!Z)return;var sp=F.spruch(Z,D,T,q[1]+s.value);if(sp){CUR=sp;zeigen(f);sprich(sp)}})})}
// Fenster geöffnet (apotheke-ui.js oeffnen): Vorstellung einmal, sonst Gruß/Leerlauf/leeres Regal oder der wartende Kommentar
function fenster(f,A){if(AUS||!f)return;laden().then(function(){if(!offen())return;auswahl(f);var r=feld(f);if(!r)return;
 if(A&&A.bude!=null&&A.bude<2)return;
 var V=F.vorstellung(Z,D,T,false);if(V){vorstellen(f,r,V);return}
 if(lauf)return;var frisch=CUR&&CUR.neu;
 if(!frisch){var aktiv=A&&(A.rez||[]).some(function(x){return x.an});CUR=aktiv?F.spruch(Z,D,T,'warten',null,{zeit:Math.floor((Date.now()-T0)/1000)})||F.spruch(Z,D,T,'gruss'):F.spruch(Z,D,T,'leer')}
 if(CUR)CUR.neu=0;zeigen(f);sprich(CUR)},function(e){console.warn('Apothecary:',e)})}
function vorstellen(f,r,V){var i=0;r.innerHTML='<div id="apkIntro"></div><button class="knopf klein" id="apkWeiter">'+esc(F.text(T,'apk.weiter'))+'</button>';
 var c=bild(),box=$('apkIntro');if(c)r.insertBefore(c,r.firstChild);
 function ende(){if(lauf)clearTimeout(lauf);lauf=null;CUR=F.spruch(Z,D,T,'gruss');if(offen())zeigen(f)}
 $('apkWeiter').onclick=ende;
 (function weiter(){if(i>=V.length){lauf=setTimeout(ende,D.vorstellung_ms);return}var x=V[i++];box.insertAdjacentHTML('beforeend','<p class="'+(x.wer==='narrator'?'leise':'karte')+'"><b>'+esc(x.label)+':</b> '+esc(x.text)+'</p>');
  if(O&&O.sprich)O.sprich(x.text);lauf=setTimeout(weiter,D.vorstellung_ms)})()}
// ── Figur neben der Bude (spiel.js beiKomplett hängt die Liste an die festen Objekte des Komplettbaus) ──
function figurZeichnen(){if(FIG||!O||!O.kampf||!O.S)return;FIG=1;var S=O.S,g=F.gladiator(D,T);
 O.kampf().then(function(KA){return KA.kfiguren({gs:[{pid:0,g:g}],palette:S.PALETTE},'',O.V)}).then(function(r){var b=r&&r.blaetter&&r.blaetter[0];if(!b)throw new Error('kein Blatt');
  var st=(r.posen||[]).filter(function(p){return p.id==='stehen'})[0],fr=st?st.ab:8,Zc=S.ZEICHEN||'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+*',z=[];
  for(var y=0;y<r.fh;y++){var s='';for(var x=0;x<r.fw;x++){var n=b.p64[y*b.w+fr*r.fw+x];s+=n===255||n==null?'.':Zc[n]}z.push(s)}
  BILD={w:r.fw,h:r.fh,ax:r.ax,ay:r.ay,z:z};var ob=O.objekte();ob[ART]={format:'at3-objekt',id:ART,typ:0,kat:'fest',name:F.name(D,T),status:'uebernommen',bild:BILD,fp:{nah:{von:0}}};
  var K=O.karte();if(K&&K.festNeu)K.festNeu(ART);FIG=2;var f=offen();if(f&&!lauf&&CUR)zeigen(f)}).catch(function(e){FIG=0;console.warn('Apothecary figure:',e)})}
function fest(m,o){if(AUS||!m||!m.bauten)return[];if(o)O=o;var b=m.bauten.filter(function(b){return b.id==='apothecary-stall'&&b.fertig})[0];if(!b)return[];
 if(!F){laden().then(function(){if(O&&O.festNeu)O.festNeu()},function(){});return[]}
 if(!FIG)figurZeichnen();var p=F.standplatz({x:m.x0+b.x,y:m.y0+b.y,w:b.w,h:b.h,dreh:b.dreh});return[{art:ART,x:p[0],y:p[1],info:{apk:1}}]}
// Spielstand (spiel.js: spiel.apk)
function stand(){return Z?F.stand(Z):STAND}
function ausStand(d,seed){STAND=d||null;SEED=seed>>>0;if(F)Z=F.ausStand(STAND,SEED)}
var API={ART:ART,meld:meld,fenster:fenster,fest:fest,stand:stand,ausStand:ausStand,laden:laden,
 an:function(o){if(o)O=o},spruch:function(){return CUR},bild:function(){return BILD}};
if(!AUS)root.AT3APKUI=API;
})(typeof window!=='undefined'?window:this);
