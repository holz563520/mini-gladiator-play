// WAS DIE DATEI TUT: Plantisch und Baumeister im Park (Schritt N12f2c1, AT3_NEUAUSRICHTUNG.md 3.4, E35). Die Bauhütte (N12f2b, Platz sucht der Weltkern,
// gladiatoren.js bhPlatz) steht als festes Objekt auf der Karte, Vitruvius Crumble steht vor ihrer Tür (Kartenblatt aus baumeister.js gladiator(), einmal im
// Kampfkern gezeichnet, Standbild als festes Objekt), ein Zeichen über dem Dach, wenn ein Vorschlag wartet. Antippen von Figur, Hütte oder Zeichen öffnet
// „The Plan Table“ (Rattenpergament, englisch): beim ersten Mal die Vorstellung Zeile für Zeile, dann ein Spruch (baumeister.js), Vorschläge mit Gesamtkosten,
// „Show me“, „Later“, „Decline“ (Sprüche bei Vorschlag, Später, Ablehnen) und die Masterplan-Ansicht.
// PLATZHALTER (klar markiert, später nur anschließen): Vorschläge kommen mit N12f über AT3PLANTISCH.quelle(fn) (fn() → [{id,name,grund,kosten,zeigen()}]),
// „Show me“ ruft dann zeigen() = Geistervorschau mit den fünf Aktionen; der Masterplan kommt mit N12d2 über AT3PLANTISCH.masterplan(fn) (fn() → HTML-Text).
// Bis dahin zeigt der Tisch einen markierten Beispielvorschlag und die geplanten Stufen. Kein Drängeln: das Zeichen zählt nur echte Vorschläge
// (Beispiel nur mit ?plantischProbe=1), „Later“ legt einen Tag beiseite, „Decline“ für immer.
// Kerne: nur Hauptkern, nur beim Antippen und einmal beim Laden (Figur im Kampfkern); nichts je Bild, nichts wächst mit der Welt. Notausschalter ?n12f2c=0.
(function(root){
'use strict';
var D=null,T=null,BD=null,BT=null,B=null,O=null,Z=null,ST={sp:{},ab:{}},QUELLE=null,MASTER=null,FIG=false,ZEICHEN_OK=false,lauf=null,PROBE=/[?&]plantischProbe=1/.test(location.search);
var ARTEN={'drafting-shed':1,'baumeister-figur':1,'bm-zeichen':1};
function t(k,w){var s=(T&&T.texte[k])||(BT&&BT.texte&&BT.texte[k])||k;if(w)for(var n in w)s=s.replace('{'+n+'}',w[n]);return s}
function esc(s){return O.esc(String(s))}
function heute(){var g=O.glad&&O.glad();return g&&g.heute!=null?g.heute|0:0}
// Vorschläge: echte aus N12f (quelle), sonst der markierte Beispielvorschlag. Später/Abgelehnt herausfiltern.
function liste(){var L=[],echt=false;if(QUELLE){try{L=(QUELLE()||[]).slice();echt=true}catch(e){console.warn('Plan Table:',e);L=[]}}
 if(!echt)L=D.platzhalter.vorschlaege.map(function(v){return{id:v.id,name:t(v.name),grund:t(v.grund),kosten:v.kosten,platzhalter:true}});
 var h=heute();return L.filter(function(v){return !ST.ab[v.id]&&!(ST.sp[v.id]!=null&&h<ST.sp[v.id])})}
function wartet(){return liste().filter(function(v){return !v.platzhalter||PROBE}).length}
// ── Bilder: Figur (Kartenblatt, Standbild, Reihe 0) und Zeichen als kleine AT3-64-Objekte; Zeichen aus wenigen Bildpunkten ──
function nah(farben,hex){var r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16),best=0,bd=1e9;
 farben.forEach(function(f,i){var q=Array.isArray(f)?f:[parseInt(String(f).slice(1,3),16),parseInt(String(f).slice(3,5),16),parseInt(String(f).slice(5,7),16)],d=(q[0]-r)*(q[0]-r)+(q[1]-g)*(q[1]-g)+(q[2]-b)*(q[2]-b);if(d<bd){bd=d;best=i}});return best}
function zeichenBild(){var S=O.S,F=S.PALETTEN[S.PALETTE].farben,Zc=S.ZEICHEN||'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+*',
  c={'#':Zc[nah(F,'#3a2a1a')],'p':Zc[nah(F,'#e8d6a8')],'s':Zc[nah(F,'#b89a62')],'r':Zc[nah(F,'#a0302a')],'h':Zc[nah(F,'#6f5a3c')]};
 var M=['.#########.','#ppppppppp#','#pppprpppp#','#pppprpppp#','#pppprpppp#','#pppprpppp#','#ppppppppp#','#pppprpppp#','#sssssssss#','.#########.','.....h.....','.....h.....','.....h.....'];
 var z=M.map(function(r){return r.replace(/[#psrh]/g,function(k){return c[k]})});return{w:11,h:13,ax:5,ay:13+D.zeichen.ueber_dach,z:z}}
function objekt(id,bild,name){O.objekte[id]={format:'at3-objekt',id:id,typ:0,kat:'fest',name:name,status:'uebernommen',bild:bild};if(O.karte&&O.karte.festNeu)O.karte.festNeu(id)}
function figurZeichnen(){if(FIG)return;FIG=true;var S=O.S,g=B.gladiator(BD,BT);
 O.kampf().then(function(KA){return KA.kfiguren({gs:[{pid:0,g:g}],palette:S.PALETTE},'',O.V)}).then(function(r){var b=r&&r.blaetter&&r.blaetter[0];if(!b)return;
  var st=(r.posen||[]).filter(function(p){return p.id==='stehen'})[0],fr=st?st.ab:8,Zc=S.ZEICHEN||'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+*',z=[];
  for(var y=0;y<r.fh;y++){var s='';for(var x=0;x<r.fw;x++){var n=b.p64[y*b.w+fr*r.fw+x];s+=n===255||n==null?'.':Zc[n]}z.push(s)}
  objekt('baumeister-figur',{w:r.fw,h:r.fh,ax:r.ax,ay:r.ay,z:z},B.name(BD,BT))}).catch(function(e){FIG=false;console.warn('Baumeister:',e)})}
// ── feste Objekte für die Karte (spiel.js hängt sie an die Liste aus Marktstand, Arena, Medicus) ──
function fest(bh){if(!D||!bh)return[];var x=bh[0],y=bh[1],L=[{art:'drafting-shed',x:x+2,y:y+2,anl:1},{art:'baumeister-figur',x:x+D.figur_feld[0],y:y+D.figur_feld[1]}];
 if(wartet())L.push({art:'bm-zeichen',x:x+2,y:y+2});if(!FIG)figurZeichnen();if(!ZEICHEN_OK){ZEICHEN_OK=true;objekt('bm-zeichen',zeichenBild(),t('pt.zeichen'))}return L}
// ── Plantisch ──
function zeile(sp){return sp?'<p class="karte"><b>'+esc(sp.wer)+':</b> '+esc(sp.text)+'</p>':''}
function sage(sp){if(sp&&O.sprich)O.sprich(sp.text)}
function spruch(anlass,werte){var sp=B.spruch(Z,BD,BT,anlass,werte,{});O.speichern();return sp}
function oeffnen(nochmal){var el=O.el;if(lauf){clearTimeout(lauf);lauf=null}O.angetippt('plantisch');
 var V=B.vorstellung(Z,BD,BT,nochmal);if(V){O.speichern();var i=0,box;el.innerHTML='<b>'+esc(B.name(BD,BT))+'</b><br><span class="leise">'+esc(B.titel(BD,BT))+'</span><div id="ptIntro"></div><button class="knopf klein" id="ptWeiter">'+esc(t('pt.weiter'))+'</button>';
  box=el.querySelector('#ptIntro');el.querySelector('#ptWeiter').onclick=function(){if(lauf)clearTimeout(lauf);lauf=null;tisch(null)};
  (function weiter(){if(i>=V.length){lauf=setTimeout(function(){lauf=null;tisch(null)},D.vorstellung_ms);return}var v=V[i++];box.insertAdjacentHTML('beforeend','<p class="'+(v.wer==='narrator'?'leise':'karte')+'"><b>'+esc(v.label)+':</b> '+esc(v.text)+'</p>');
   if(O.sprich)O.sprich(v.text);lauf=setTimeout(weiter,D.vorstellung_ms)})();return}
 var L=liste(),v=L[0],sp=v&&(!v.platzhalter||PROBE)?spruch('vorschlag',{building:v.name,cost:v.kosten?v.kosten+' gold':''}):spruch('gruss');tisch(sp);sage(sp)}
function tisch(sp,meldung){var el=O.el,L=liste(),h='<b>'+esc(t('pt.titel'))+'</b><br><span class="leise">'+esc(B.name(BD,BT)+', '+B.titel(BD,BT))+'</span>'+zeile(sp);
 if(meldung)h+='<p class="leise">'+esc(meldung)+'</p>';
 h+='<p><b>'+esc(t('pt.vorschlaege'))+'</b></p>';if(!L.length)h+='<p class="leise">'+esc(t('pt.keine'))+'</p>';
 L.forEach(function(v,i){h+='<p class="karte">'+(v.platzhalter?'<span class="schlecht">['+esc(t('pt.platzhalter'))+']</span> ':'')+'<b>'+esc(v.name)+'</b><br>'+esc(v.grund)+'<br><span class="leise">'+esc(v.kosten?t('pt.kosten',{c:v.kosten}):t('pt.kosten0'))+'</span>'+
  (v.platzhalter?'<br><span class="leise">'+esc(t('pt.platzhalter.vorschlag'))+'</span>':'')+'<br><button class="knopf klein" data-pt="zeigen" data-i="'+i+'">'+esc(t('pt.zeigen'))+'</button> <button class="knopf klein" data-pt="spaeter" data-i="'+i+'">'+esc(t('pt.spaeter'))+'</button> <button class="knopf klein" data-pt="ablehnen" data-i="'+i+'">'+esc(t('pt.ablehnen'))+'</button></p>'});
 h+='<p><b>'+esc(t('pt.master'))+'</b></p>';var m=null;if(MASTER){try{m=MASTER()}catch(e){console.warn('Plan Table:',e)}}
 h+=m!=null?String(m):'<p class="leise"><span class="schlecht">['+esc(t('pt.platzhalter'))+']</span> '+esc(t('pt.master.platzhalter'))+'</p><p class="leise">'+D.platzhalter.stufen.map(function(k){return esc(t(k))}).join('<br>')+'</p>';
 h+='<button class="knopf klein" id="ptNochmal">'+esc(t('pt.nochmal'))+'</button> <button class="knopf klein" id="ptZu">'+esc(t('pt.zu'))+'</button>';
 el.innerHTML=h;el.querySelector('#ptNochmal').onclick=function(){oeffnen(true)};el.querySelector('#ptZu').onclick=function(){O.angetippt(null);el.textContent=''};
 Array.prototype.forEach.call(el.querySelectorAll('[data-pt]'),function(b){b.onclick=function(){aktion(b.getAttribute('data-pt'),L[+b.getAttribute('data-i')])}})}
function aktion(a,v){if(!v)return;var sp=null,msg='';
 if(a==='zeigen'){if(v.zeigen&&!v.platzhalter){v.zeigen();return}msg=t('pt.platzhalter.zeigen')}
 else if(a==='spaeter'){ST.sp[v.id]=heute()+D.spaeter_tage;sp=spruch('spaeter');msg=t('pt.spaeter.ok')}
 else if(a==='ablehnen'){ST.ab[v.id]=1;sp=spruch('abgelehnt');msg=t('pt.abgelehnt.ok')}
 O.speichern();tisch(sp,msg);sage(sp);if(O.festNeu)O.festNeu()}
// Spielstand (über spiel.js in den Spielstand): Baumeister-Zustand, Später, Abgelehnt
function stand(){return Z?{bm:B.stand(Z),sp:Object.assign({},ST.sp),ab:Object.assign({},ST.ab)}:null}
function laden(o){O=o;var V=o.V;return Promise.all([o.skript('baumeister.js','AT3BAUMEISTER'),o.json('daten/baumeister.json'),o.json('sprache/baumeister-en.json'),o.json('daten/plantisch.json'),o.json('sprache/plantisch-en.json')])
 .then(function(x){B=root.AT3BAUMEISTER;BD=x[1];BT=x[2];D=x[3];T=x[4];var s=o.stand||{};Z=B.ausStand(s.bm,o.seed>>>0);
  ST={sp:s.sp&&typeof s.sp==='object'?Object.assign({},s.sp):{},ab:s.ab&&typeof s.ab==='object'?Object.assign({},s.ab):{}};huette();return API})}
// Bild der Hütte: kam es beim Laden der Kartei nicht an (z. B. zu viele Dateien auf einmal), einzeln nachholen; nur übernommen und geprüft (ladbar)
function huette(){if(O.objekte['drafting-shed']||!O.ladbar)return;O.json('kartei/obj/drafting-shed.json').then(function(o){var f=O.ladbar(o);if(f.length){console.warn('Drafting Shed:',f);return}
 if(!O.objekte['drafting-shed']){O.objekte['drafting-shed']=o;if(O.karte&&O.karte.festNeu)O.karte.festNeu('drafting-shed')}}).catch(function(e){console.warn('Drafting Shed:',e)})}
var API={ARTEN:ARTEN,laden:laden,fest:fest,oeffnen:function(){oeffnen(false)},stand:stand,wartet:wartet,liste:liste,
 quelle:function(fn){QUELLE=typeof fn==='function'?fn:null;if(O&&O.festNeu)O.festNeu()},      // N12f: echte Vorschläge anschließen
 masterplan:function(fn){MASTER=typeof fn==='function'?fn:null}};      // N12d2: Masterplan-Ansicht anschließen
root.AT3PLANTISCH=API;
})(typeof window!=='undefined'?window:globalThis);
