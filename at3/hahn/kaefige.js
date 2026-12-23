// WAS DIE DATEI TUT: Hähne im Beastrium (Schritt HU6b, HUEHNER_FAHRPLAN.md), self.AT3HAHNKAEFIG. Zwölf kleine Kisten (vier nebeneinander, drei übereinander) an der freien Wand neben der Treppe
// auf der Karte 'beastrium' (ludus/unten/beastrium.js ruft anmelden und abmelden) für die zwölf Hähne mit dem höchsten Kampfwert, der Rest steht in der Liste.
// · Alle Kisten sind ein einziges L4-Leben (zwei Bilder je Sekunde, nur im Bildausschnitt): je Kiste ein vorgezeichnetes Bild aus handel.js kaefig(), Gitter immer vor dem Hahn.
// · Antippen: volle Kiste = Karte des Hahns wie openDetail in 1.0 (Rasse, ☠, Werte, Wunden, Bilanz, Verlauf, Vorstellung, Schlachten mit Nachfrage), leere = Liste aller Hähne und der Gefallenen.
// Texte sprache/hahn-kaefige-en.json. Kosten: ohne offene Karte nichts; Hähne werden erst beim Hinabsteigen aus dem Weltkern geholt. Notausschalter ?hu=0, ?hu6=0.
// · HU10a: Knopf „Fight“ auf der Karte (hahn/lauf.js), danach steht das Ergebnis auf der Karte; ein Gefallener öffnet die Liste der Gefallenen. ?hu10=0 ohne Knopf.
// · BT7: Auf der Karte der Knopf „Send to training“ (ludus/unten/tierfreigabe.js hahn), darüber Gesundheit im Training, Gelerntes und Bilanz. Wer gerade in der Sandgrube ist, fehlt in seiner Kiste. ?bt7=0 ohne.
(function(G){
'use strict';
var H=G.AT3HAHNHANDEL,N='hahn-kaefige',K=null,DA=null,BILD={},ZEICHNET=0,OFFEN=null,GEN=0;if(!H)return;
var KW=31,KH=23,X0=119,FUSS=163,SP=4,ZL=3,FEIN=4,PLATZ=[];      // Kiste 31 × 23 Weltpunkte: ein Hahn von 58 cm (17 Punkte im Maßstab der Karte) passt gerade hinein
for(var z=0;z<ZL;z++)for(var s=0;s<SP;s++)PLATZ.push({id:'hu6-kiste-'+(z*SP+s+1),x:X0+s*(KW+1),y:FUSS-(ZL-z)*KH});
function kw(e){return e.kw==null?(e.kw=G.AT3HAHNAN.kw(e.R)):e.kw}
function starke(){return DA?DA.haehne.slice().sort(function(a,b){return kw(b)-kw(a)||(a.id<b.id?-1:1)}):[]}
function kiste(i,p){var L=starke(),e=L[i],k=e?[e.id,p,Math.round(G.CF.health(e.R)),e.R.fights||0].join(':'):'leer',c=BILD[k];if(c)return c;if(e&&ZEICHNET>1)return null;ZEICHNET++;
 c=G.document.createElement('canvas');c.width=KW*FEIN;c.height=KH*FEIN;H.kaefig(c.getContext('2d'),0,0,c.width,c.height,e&&e.R||null,{p:FEIN/2,stab:FEIN*4,fein:FEIN/2,pose:p,leer:!e});return BILD[k]=c}
var LETZT={};
function malen(g,t){ZEICHNET=0;var L=starke(),fort=G.L4PLACIDA&&G.L4PLACIDA.fort?G.L4PLACIDA.fort():{};g.imageSmoothingEnabled=true;g.fillStyle='rgba(0,0,0,.4)';g.fillRect(X0-2,FUSS-1,SP*(KW+1)+3,4);
 PLATZ.forEach(function(P,i){var e=L[i],c;if(e&&fort[e.id]){var kl=G.CF&&G.AT3HAHNAN&&kiste(99,'');if(kl){g.drawImage(kl,P.x,P.y,KW,KH);return}}c=G.CF&&G.AT3HAHNAN?kiste(i,e?H.pose(e.R,t+i):''):null;if(c)LETZT[i]={c:c,id:e&&e.id};else if(LETZT[i]&&e&&LETZT[i].id===e.id)c=LETZT[i].c;      // höchstens zwei neue Bilder je Durchgang, bis dahin das alte oder die dunkle Kiste
  if(c)g.drawImage(c,P.x,P.y,KW,KH);else{g.fillStyle='#2b2016';g.fillRect(P.x,P.y,KW,KH);g.fillStyle='#6e5030';g.fillRect(P.x,P.y,KW,1);g.fillRect(P.x,P.y+KH-1,KW,1);g.fillRect(P.x,P.y,1,KH);g.fillRect(P.x+KW-1,P.y,1,KH)}})}
function holen(){var n=GEN;return H.holt().then(function(d){if(!K||n!==GEN)return null;DA=d;var da={};if(d)d.haehne.forEach(function(e){da[e.id]=1});for(var k in BILD)if(k!=='leer'&&!da[k.split(':')[0]])delete BILD[k];K.neuZeichnen&&K.neuZeichnen();return d}).catch(function(e){console.warn('HU6 Kisten:',e);return null})}
function meldung(e){if(!K||!e.detail)return;var k=e.detail.tag+':'+e.detail.zahl+':'+(e.detail.meld&&e.detail.meld.q);if(k===meldung.k)return;meldung.k=k;holen().then(function(){if(OFFEN)OFFEN.neu()})}
function anmelden(Kk){if(!H.an)return;K=Kk;GEN++;DA=null;BILD={};LETZT={};meldung.k='';
 K.leben({id:'hu6-kisten',rect:{x:X0-2,y:FUSS-ZL*KH-1,w:SP*(KW+1)+4,h:ZL*KH+5},ebene:'sortiert',fy:FUSS,fps:2,male:malen});
 if(K.gehkarte)K.gehkarte.setze({x:X0-10,y:FUSS-12,w:SP*(KW+1)+20,h:16},2);
 PLATZ.forEach(function(P,i){K.ort({id:P.id,name:H.t(N,'kiste',{n:i+1}),sub:H.t(N,'sub'),rect:{x:P.x,y:P.y,w:KW,h:KH},tuer:{x:P.x+KW/2,y:FUSS+10},anker:{x:P.x+KW/2,y:P.y},platzhalter:false})});
 G.addEventListener('at3:haehne',meldung);H.texte(N).then(holen)}
function abmelden(){K=null;DA=null;BILD={};LETZT={};GEN++;G.removeEventListener('at3:haehne',meldung)}
G.addEventListener('ludus4u:tap',function(e){var m=/^hu6-kiste-(\d+)$/.exec(e.detail&&e.detail.id||'');if(!m||!K)return;e.preventDefault();if(OFFEN)return;var L=starke(),x=L[m[1]-1];H.bereit().then(function(){return H.texte(N)}).then(function(){if(x)karte(x.id);else liste('da')})});

// ── Liste aller Hähne und der Gefallenen ──
function liste(blatt){return H.holt().then(function(d){if(OFFEN)return OFFEN.F;if(d)DA=d;var F=H.fenster(H.t(N,'titel'),function(){OFFEN=null}),b=blatt||'da',me=OFFEN={F:F,neu:function(){zeige()}};
 function zeige(){if(!F.offen)return;var L=starke(),T=DA&&DA.gefallen||[],nach={},h='<p class="e">'+H.esc(H.t(N,'wo'))+'</p><h2>'+H.esc(H.t(N,'titel'))+'</h2><p class="huh-c"><button type="button" class="'+(b==='da'?'an':'')+'" data-huh="b:da">'+H.esc(H.t(N,'blatt.da',{n:L.length,m:DA?DA.max:40}))+'</button><button type="button" class="'+(b==='tot'?'an':'')+'" data-huh="b:tot">'+H.esc(H.t(N,'blatt.tot',{n:T.length}))+'</button></p>';
  if(b==='da'){if(!L.length)h+='<p class="l">'+H.esc(H.t(N,'keine'))+'</p>';else if(L.length>PLATZ.length)h+='<p class="l">'+H.esc(H.t(N,'mehr',{n:L.length-PLATZ.length}))+'</p>';
   L.forEach(function(e){nach[e.id]=e.R;h+='<div class="huh-z"><canvas width="112" height="96" data-hid="'+H.esc(e.id)+'"></canvas><div><b>'+H.esc(e.R.name)+'</b><br>'+H.titel(e.R)+'<br><span class="'+(e.fit?'l':'s')+'">'+H.esc(H.t(N,'zeile',{k:kw(e),h:Math.round(G.CF.health(e.R)),z:G.AT3HAHNAN.en(G.CF.status(e.R))}))+'</span></div><button type="button" data-huh="h:'+H.esc(e.id)+'">'+H.esc(H.t(N,'ansehen'))+'</button></div>'})}
  else{if(!T.length)h+='<p class="l">'+H.esc(H.t(N,'keineToten'))+'</p>';T.slice().reverse().forEach(function(e){var r=(G.AT3HAHN.nach||{})[e.rasse];h+='<div class="huh-z"><div><b>'+H.esc(e.name)+'</b>'+(r?' <span class="l">'+H.esc(r.name)+'</span>':'')+'<br>'+H.esc(H.t(N,e.toeter?'gefallen.von':'gefallen',{d:e.tag+1,u:G.AT3HAHNAN.en(e.ursache)||'?',t:G.AT3HAHNAN.en(e.toeter)}))+'</div></div>'})}
  h+='<div class="huh-a"><button type="button" class="haupt" data-huh="zu">'+H.esc(H.t(N,'zurueck'))+'</button></div>';F.setze(h);H.listenBilder(F,nach)}
 F.tipp=function(a){if(a.slice(0,2)==='b:'){b=a.slice(2);zeige()}else if(a.slice(0,2)==='h:'){F.zu();karte(a.slice(2),true)}};zeige();return F})}

// ── Karte des Hahns ──
var WERTE=['groesse','kraft','schnabelkraft','klauenstaerke','geschwindigkeit','zaehigkeit','peck','claw'];
function karte(id,ausListe){return Promise.all([H.holt(),H.texte(N),H.skript('lauf.js','AT3HAHNLAUF').catch(function(x){console.warn('HU10',x)})]).then(function(x){var d=x[0],e=null,arm=false,laeuft=false,fehler='',nachricht='',LA=G.AT3HAHNLAUF;if(OFFEN)return OFFEN.F;if(d)DA=d;
 function finde(){return DA&&DA.haehne.filter(function(q){return q.id===id})[0]||null}
 e=finde();if(!e)return liste('da');var F=H.fenster(e.R.name,function(){OFFEN=null});OFFEN={F:F,neu:function(){if(laeuft)return;e=finde();if(!e){F.zu();return}zeige()}};
 function zeige(){if(!F.offen)return;var TF=G.L4TIERFREIGABE,TR=TF&&TF.hahn?TF.hahn(id):null,R=e.R,CF=G.CF,AN=G.AT3HAHNAN,q=R.quality,r=H.rasse(R),W=CF.BODY_PARTS.filter(function(p){return R.body[p[0]].grade>0||R.body[p[0]].missing}),auf=F.$('details'),offen=auf&&auf.open;
  var h='<p class="e">'+H.esc(H.t(N,'karte.wo'))+'</p><h2>'+H.esc(R.name)+'</h2><p style="font-size:22px">'+H.titel(R)+'</p>'+(nachricht?'<p data-kampf class="huh-c"><span>'+H.esc(nachricht)+'</span></p>':'')+(r&&r.text?'<p class="l">“'+H.esc(r.text)+'”</p>':'')+'<div style="border:3px solid #412614"><canvas data-gross width="560" height="260"></canvas></div>'+
   '<p style="margin-top:6px">'+(q.tier===1?'✖✖':q.tier===2?'✖':q.tier<=7?'★'.repeat(q.tier-2)+'☆'.repeat(7-q.tier):'★★★★★'+'✦'.repeat(q.tier-7))+' '+H.esc(AN.en(q.title))+' · '+H.esc(H.t(N,'guete',{q:AN.en(q.label)}))+'</p>'+
   '<p class="huh-c">'+[H.t(N,'kw',{n:kw(e)}),H.t(N,'gesund',{n:Math.round(CF.health(R))}),AN.en(CF.status(R)),H.t(N,'bilanz',{f:R.fights||0,w:R.wins||0,k:R.kills||0}),AN.en(R.appearance.plumageName),R.height+' cm · '+H.f1(R.weight)+' kg',H.t(N,'alter',{n:R.ageMonths}),AN.en(R.profile.potentialNote)].map(function(s){return '<span>'+H.esc(s)+'</span>'}).join('')+'</p>'+
   (W.length?'<p class="s">'+H.esc(H.t(N,'wunden'))+' '+W.map(function(p){var b=R.body[p[0]];return H.esc(AN.en(p[1])+' ('+H.t(N,'grad.'+(b.missing?5:b.grade))+')')}).join(' · ')+'</p>':'<p class="l">'+H.esc(H.t(N,'heil'))+'</p>')+
   '<table><thead><tr><th>'+H.esc(H.t(N,'wert'))+'</th><th>'+H.esc(H.t(N,'ist'))+'</th><th class="bar">0 ··· 50 ··· 100</th><th>'+H.esc(H.t(N,'soll'))+'</th></tr></thead><tbody>'+WERTE.map(function(k){var o=R.stats[k]!=null?'stats':'moves',v=R[o][k],c=R.caps[o][k];return '<tr><th>'+H.esc(H.t(N,'w.'+k))+'</th><td class="v">'+H.f1(v)+'</td><td class="bar"><i style="width:'+Math.min(100,v)+'%"></i><em style="left:'+Math.min(100,c)+'%"></em></td><td class="c">'+Math.round(c)+'</td></tr>'}).join('')+'</tbody></table>'+
   (R.history&&R.history.length?'<details'+(offen?' open':'')+'><summary>'+H.esc(H.t(N,'verlauf',{n:R.history.length}))+'</summary>'+R.history.slice(0,12).map(function(v){return '<div>'+H.esc(H.t(N,'tag',{d:(v.day|0)+1})+' '+AN.en(v.text))+'</div>'}).join('')+'</details>':'')+
   (TR?'<p class="l" data-bt7 aria-live="polite">'+H.esc(TR.satz)+'</p>':'')+(fehler?'<p class="s">'+H.esc(fehler)+'</p>':'')+(arm?'<p class="s">'+H.esc(H.t(N,'schlachten.frage',{name:R.name}))+'</p>':'')+
   '<div class="huh-a">'+(arm?'<button type="button" class="rot" data-huh="tot"'+(laeuft?' disabled':'')+'>'+H.esc(H.t(N,'schlachten.ja'))+'</button><button type="button" data-huh="nein">'+H.esc(H.t(N,'schlachten.nein'))+'</button>':(TR?'<button type="button" data-huh="training" aria-pressed="'+TR.an+'"'+(TR.zu?' disabled':'')+'>'+H.esc(TR.knopf)+'</button>':'')+'<button type="button" data-huh="arm">'+H.esc(H.t(N,'schlachten'))+'</button><button type="button" data-huh="show">'+H.esc(H.t(N,'show'))+'</button><button type="button"'+(LA&&LA.darf()?'':' class="haupt"')+' data-huh="alle">'+H.esc(H.t(N,'alle',{n:DA.haehne.length}))+'</button>'+(LA&&LA.darf()?'<button type="button" class="haupt" data-huh="kampf"'+(e.fit&&!laeuft?'':' disabled')+'>'+H.esc(H.t(N,e.fit?'kampf':'kampf.krank'))+'</button>':''))+'</div>';
  F.setze(h);H.kaefig(F.$('canvas[data-gross]').getContext('2d'),0,0,560,260,R,{p:4,stab:32,fein:2})}
 F.tipp=function(a){if(laeuft)return;if(a==='training'){var TF=G.L4TIERFREIGABE,TR=TF&&TF.hahn&&TF.hahn(id);if(TR&&!TR.zu)TR.tipp()}else if(a==='arm'||a==='nein'){arm=a==='arm';zeige()}else if(a==='show'){G.AT3HAHNAN.vorstellen(e.R,{ecke:H.t(N,'show.ecke'),knopf:H.t(N,'zurueck')}).catch(function(x){console.warn('HU6',x)})}
  else if(a==='kampf'&&LA&&e.fit){laeuft=true;fehler=nachricht='';zeige();LA.kaempfen([id]).then(function(k){return H.holt().then(function(d){laeuft=false;if(d)DA=d;K&&K.neuZeichnen&&K.neuZeichnen();if(!F.offen)return;e=finde();
    if(!e){F.zu();return liste('tot')}F.v.scrollTop=0;if(k.ok)nachricht=H.t(N,k.sieg?'kampf.sieg':'kampf.verloren',{p:k.preis});else if(k.grund!=='closed')fehler=k.grund==='fehler'?H.t(N,'kampf.fehler'):H.grund(k);zeige()})})
   .catch(function(x){console.warn('HU10',x);laeuft=false;fehler=H.t(N,'kampf.fehler');zeige()})}
  else if(a==='alle'){F.zu();liste('da')}else if(a==='tot'&&arm){laeuft=true;zeige();H.befehl('huSchlacht',{id:id}).then(function(m){laeuft=false;arm=false;if(m.ok){F.zu();return holen().then(function(){return liste('da')})}fehler=H.grund(m);zeige()})}};
 zeige();return F})}
G.AT3HAHNKAEFIG={anmelden:anmelden,abmelden:abmelden,karte:karte,liste:liste,holen:holen,neu:function(){if(OFFEN&&OFFEN.neu)OFFEN.neu()},PLATZ:PLATZ,stand:function(){return{da:DA,bilder:Object.keys(BILD).length,L:starke().slice(0,PLATZ.length).map(function(e){return e.id})}},bereit:H.an?H.texte(N).catch(function(e){console.warn('HU6',e)}):Promise.resolve()};
})(typeof self!=='undefined'?self:globalThis);
