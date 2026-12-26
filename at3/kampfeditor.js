// WAS DIE DATEI TUT: Bedienung des Kampfeditors (kampfeditor.html, Thomas 26.12.2026). Zwei Seiten mit je 1 bis 10 Leuten (Mensch, Hund, Löwe) aufstellen, ausrüsten, verletzen, Arena und Kino wählen.
// · Ansehen: das echte Kampffenster von AT3 (kampfanschluss.js KA.fenster), Rechnen: derselbe Kampf ohne Bild im Kampfkern (KA.rechne; dieselbe Nummer geht dort anders aus als im Fenster, siehe TH5), 100 verschiedene Kampfnummern hintereinander, jederzeit abzubrechen.
// · Leute kommen aus KA.erzeuge (Erzeugung von 1.0, je Mann eine eigene Nummer: Wer einen ändert, ändert die anderen nicht). Danach gelten hier Klasse, Waffen, Schild, Rüstung, Güte, Zustand und Werte.
//   Mit jeder gewählten Waffe kann er so gut umgehen wie mit seiner besten, sonst verglichen man zwei Waffen mit verschiedenem Können. Klassenregeln wie in data.js, geprüft in tests/at3-kampfeditor.cjs.
// · Gesichter sind Standbilder der Nahaufnahme (gesicht.js), die ganze Figur im Blatt kommt aus mannbild (kampfkern.js).
// · Kino: dieselben Vorlagen wie kino-kamera.js, dem Kampffenster als Voreinstellung mitgegeben (opt.speicher). Noch nicht freigegebene Bewegungen (?fs=1, ?rn=1) liest das Kampffenster aus der Adresse dieser Seite.
// Kein Spielstand: gemerkt wird nur die Aufstellung (localStorage at3-kampfeditor), der Link trägt sie im Anker.
(function(G){
'use strict';
var D=G.document,KA=G.AT3Kampf,V='3b1ea539',MAX=10,N=100,$=function(i){return D.getElementById(i)};
// ── Regeln und Namen ──
var KLASSEN={Soldat:'Soldat','Fernkämpfer':'Fernkämpfer',Assassine:'Assassine'},STUFEN=['0 Neuling','1 Erfahren','2 Talentiert','3 Elite','4 Champion','5 Ausnahme','6 Legende'],GUETE=['0 Schrott','1 Gewöhnlich','2 Gut','3 Selten','4 Meisterlich','5 Episch','6 Legendär'];
var NAH={dagger:'Dolch',short:'Kurzschwert',gladius:'Gladius',long:'Langschwert',axe:'Axt',doubleaxe:'Doppelaxt',club:'Keule',mace:'Streitkolben',hammer:'Hammer',spear:'Speer',trident:'Dreizack',halberd:'Hellebarde',greatsword:'Zweihandschwert'},
 FERN={net:'Wurfnetz',javelin:'Wurfspeer',throwaxe:'Wurfaxt',bow:'Bogen',crossbow:'Armbrust'},SCHILD={buckler:'Buckler',smallshield:'Kleiner Rundschild',roundshield:'Mittlerer Rundschild',scutum:'Scutum',tower:'Turmschild'},
 REGEL={Soldat:{nah:Object.keys(NAH),fern:['net'],stoff:'metal'},'Fernkämpfer':{nah:['dagger'],fern:['bow','crossbow'],stoff:'leather'},Assassine:{nah:['short','gladius','axe'],fern:['javelin','throwaxe'],stoff:'medium'}},ZWEI={doubleaxe:1,hammer:1,halberd:1,greatsword:1},
 RUEST={keine:['Keine',[]],leicht:['Helm und Beine',['helm','leftleg','rightleg']],voll:['Voll',['helm','chestplate','leftarm','rightarm','leftleg','rightleg','leftshoulder','rightshoulder']]},
 ZUSTAND={heil:'Gesund',an:'Angeschlagen',schwer:'Schwer verletzt'},ARTEN={human:'Mensch',dog:'Hund',lion:'Löwe'},LB={bow:50,crossbow:175},
 WERTE={strength:'Kraft',stamina:'Ausdauer',condition:'Kondition',agility:'Beweglichkeit',dexterity:'Geschick',reflex:'Reflexe',precision:'Präzision',block:'Block',balance:'Balance',toughness:'Zähigkeit',pain:'Schmerzresistenz',will:'Wille',aggression:'Angriffslust',tactics:'Taktik',teamwork:'Teamarbeit',experience:'Erfahrung'};
var PLATZ=[['1,1','Fighting Pit'],['1,2','Sand Pit'],['2,3','Bone Mill'],['3,4','Blood Ring'],['4,5','Great Amphitheatre'],['','Sandgrube aus 1.0']],STIL={stein:'Stein',lehm:'Lehm',holz:'Holz'};
var KINO0={layout:'alt',frame:'feld',bg:'arena',others:.32,who:'gruppe',fill:.8,slow:8,sync:'frei',grade:'normal',bars:8},
 KINO={spiel:['Wie im Spiel',null],spot:['Scheinwerfer',{layout:'split',frame:'schirm',bg:'spot',others:0,who:'paar',fill:.8,slow:8,sync:'gemeinsam',grade:'warm',bars:9}],leinwand:['Großleinwand, Bild im Bild',{layout:'pip',frame:'schirm',bg:'schwarz',others:0,who:'paar',fill:.86,slow:8,sync:'gemeinsam',grade:'normal',bars:7}],
  wunde:['Wunde groß, Kämpfer klein',{layout:'piprev',frame:'schirm',bg:'schwarz',others:0,who:'paar',fill:.84,slow:8,sync:'gemeinsam',grade:'normal',bars:7}],schnitt:['Schnittfolge',{layout:'cut',frame:'schirm',bg:'schwarz',others:0,who:'paar',fill:.86,slow:16,sync:'gemeinsam',grade:'rot',bars:12}],
  dunkel:['Feld abgedunkelt',{layout:'split',frame:'feld',bg:'dunkel',others:.12,who:'paar',fill:.8,slow:8,sync:'gemeinsam',grade:'normal',bars:8}],bisher:['Alte Tafel oben',{}],aus:['Kein Kino',null]};
var MEHR=[['raubkampf-probe.html','Raubzug an 28 Betrieben'],['wegplatz-probe.html','Überfall auf der Straße'],['nachtkampf-probe.html','Kampf im Haus bei Nacht'],['bosskampf-probe.html','Bosskämpfe'],['loewe-probe.html','Gladiatoren gegen Löwen'],['fangplatz-probe.html','Kampfkarten draußen'],['../stier-kampf.html','Stiere'],['../katze-kampf.html','Katzen'],['../baer-kampf.html','Bären']];

// ── Aufstellung: kleine, speicherbare Beschreibung ──
function zahl(x,a,b,s){x=Math.floor(+x);return x>=a&&x<=b?x:s}
function wurf(){var a=new Uint32Array(1);G.crypto.getRandomValues(a);return 1+a[0]%999999}
function neu(o){return Object.assign({a:'human',n:wurf(),st:2,k:'Soldat',w:'gladius',f:'',s:'roundshield',r:'leicht',q:2,z:'heil'},o||{})}
function ordne(m){var x=neu();m=m&&typeof m==='object'?m:{};x.a=ARTEN[m.a]?m.a:'human';x.n=zahl(m.n,1,999999,x.n);x.st=zahl(m.st,0,6,2);x.k=REGEL[m.k]?m.k:'Soldat';var R=REGEL[x.k];
 x.w=m.w===''||R.nah.indexOf(m.w)>=0?m.w:R.nah.indexOf('gladius')>=0?'gladius':R.nah[0];x.f=R.fern.indexOf(m.f)>=0?m.f:'';x.s=SCHILD[m.s]&&x.k!=='Fernkämpfer'&&!ZWEI[x.w]&&x.f!=='net'?m.s:'';x.r=RUEST[m.r]?m.r:'keine';x.q=zahl(m.q,0,6,2);x.z=ZUSTAND[m.z]?m.z:'heil';
 ['mw','ms'].forEach(function(k){if(typeof m[k]==='string'&&/^n[ws]\d{3}$/.test(m[k]))x[k]=m[k]});
 if(m.v&&typeof m.v==='object'){var v={},n=0;for(var k in WERTE)if(m.v[k]!=null){v[k]=zahl(m.v[k],1,100,50);n++}if(n)x.v=v}return x}
function ordneAlles(o){o=o&&typeof o==='object'?o:{};var s=o.s&&o.s.length===2?o.s:null;return{s:[0,1].map(function(i){var L=(s&&Array.isArray(s[i])?s[i]:[]).slice(0,MAX).map(ordne);return L.length?L:[neu()]}),
 p:PLATZ.some(function(p){return p[0]===o.p})?o.p:'1,2',st:STIL[o.st]?o.st:'stein',t:o.t?1:0,ki:KINO[o.ki]?o.ki:'spiel',te:[.7,.85,1].indexOf(+o.te)>=0?+o.te:.7,fs:o.fs?1:0,rn:o.rn?1:0,nr:zahl(o.nr,1,999999,wurf())}}
var A;function lies(){try{var h=G.location.hash.match(/^#a=(.+)$/);if(h)return ordneAlles(JSON.parse(decodeURIComponent(h[1])))}catch(e){}try{return ordneAlles(JSON.parse(G.localStorage.getItem('at3-kampfeditor')))}catch(e){return ordneAlles()}}
function merke(){try{G.localStorage.setItem('at3-kampfeditor',JSON.stringify(A))}catch(e){}}

// ── Aus der Beschreibung wird ein Kämpfer ──
var ROH=new Map(),nr=0;
function roh(m){var k=[m.a,m.st,m.n].join();if(!ROH.has(k)){if(ROH.size>80)ROH.delete(ROH.keys().next().value);ROH.set(k,KA.erzeuge({seed:m.n,teams:{blau:{art:m.a,n:1,stufe:m.st},rot:{art:'human',n:1,stufe:0}}},'',V).then(function(r){return r.blau[0].kaempfer}).catch(function(e){ROH.delete(k);throw e}))}return ROH.get(k)}
function stueck(g,kind,def,q,x,modell){var s=Object.assign({id:g.id+':'+def,kind:kind,def:def,q:q,durability:100+q*10,maxDurability:100+q*10,up:{sharp:0,durable:0,balance:0,penetration:0}},x||{});if(LB[def]){s.lb=LB[def];s.rolls={damage:1}}return modell&&G.AT3ARSENAL?G.AT3ARSENAL.setze(s,modell)||s:s}
function anziehen(g,m){var best=0,k;for(k in g.mastery)best=Math.max(best,+g.mastery[k]||0);g.role=m.k;
 var e=g.enemyGear={weapon:m.f?stueck(g,'weapon',m.f,m.q):null,secondary:m.w?stueck(g,'weapon',m.w,m.q,null,m.mw):null,shield:m.s?stueck(g,'shield',m.s,m.q,null,m.ms):null,armor:{}};
 RUEST[m.r][1].forEach(function(d){e.armor[d]=stueck(g,'armor',d,m.q,{material:REGEL[m.k].stoff})});[m.w,m.f].forEach(function(d){if(d&&g.mastery)g.mastery[d]=Math.max(+g.mastery[d]||0,best)});
 if(m.v)for(k in m.v)g.stats[k]=m.v[k];if(m.z!=='heil'){var hp=m.z==='an'?65:35;for(k in g.body)if(!g.body[k].missing)g.body[k].hp=Math.min(g.body[k].hp,hp);g.blood=m.z==='an'?88:68;g.fatigue=m.z==='an'?20:45}return g}
function kaempfer(m,id){return roh(m).then(function(r){var k=JSON.parse(JSON.stringify(r));k.id=id||'x';k.g.id='ke-'+m.a+'-'+m.n+'-'+k.id;if(m.a==='human')anziehen(k.g,m);return k})}
function auftrag(seed){var T=G.AT3ARSENAL&&A.s.some(function(L){return L.some(function(m){return m.mw||m.ms})})?G.AT3ARSENAL.laden():Promise.resolve();
 return T.then(function(){return Promise.all(A.s.map(function(L,i){return Promise.all(L.map(function(m,j){return kaempfer(m,(i?'r':'b')+(j+1))}))}))}).then(function(R){
  var t=R.map(function(L,i){var namen={};return L.map(function(k,j){var n=k.g.name;if(namen[n])k.g.name=k.name=n+' '+(namen[n]=namen[n]+1);else namen[n]=1;return{kaempfer:k,reihe:A.s[i][j].k==='Fernkämpfer'&&A.s[i][j].a==='human'?'back':'front'}})});
  var a=KA.auftrag('editor-'+seed+'-'+(++nr)+'-'+Date.now().toString(36),seed,{blau:t[0],rot:t[1]},'Exhibition Match'),p=A.p.split(',');if(p.length===2)a.platz={klasse:+p[0],stufe:+p[1],stil:A.st,spiele:A.t,seed:seed};return a})}
function speicher(){var s={'mg-tempo2':A.te};if(A.ki==='aus')s['mg-kino']='off';else if(KINO[A.ki][1]){s['mg-kino-look']=JSON.stringify(Object.assign({},KINO0,KINO[A.ki][1]));['slow2','look3','slow3'].forEach(function(k){s['mg-kino-'+k]='1'})}return s}
function schalter(){var q=G.location.search.replace(/([?&])(fs|rn)=[01](?=&|$)/g,'$1').replace(/[?&]+$/,'').replace(/&&+/g,'&').replace('?&','?');if(A.fs)q+=(q?'&':'?')+'fs=1';if(A.rn)q+=(q?'&':'?')+'rn=1';G.history.replaceState(null,'',G.location.pathname+q+G.location.hash)}

// ── Anzeige ──
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function wahl(id,name,L,v,zu){return'<label>'+name+'<select data-f="'+id+'"'+(zu?' disabled':'')+'>'+L.map(function(o){return'<option value="'+esc(o[0])+'"'+(String(o[0])===String(v)?' selected':'')+'>'+esc(o[1])+'</option>'}).join('')+'</select></label>'}
function paare(o,ks){return(ks||Object.keys(o)).map(function(k){return[k,Array.isArray(o[k])?o[k][0]:o[k]]})}
function haken(id,name,an){return'<label class="haken"><input type="checkbox" data-f="'+id+'"'+(an?' checked':'')+'>'+name+'</label>'}
function kurz(m){return m.a!=='human'?ARTEN[m.a]+' '+m.st:(m.f&&!m.w?FERN[m.f]:m.w?NAH[m.w]:'Fäuste')+(m.f&&m.w?' + '+FERN[m.f]:'')}
var BILD=new Map(),reihe=Promise.resolve();
function gesicht(cv,m){var k=[m.st,m.n,m.r==='keine'?0:1].join();function male(b){if(cv.isConnected){cv.width=b.width;cv.height=b.height;cv.getContext('2d').drawImage(b,0,0)}}if(BILD.has(k))return male(BILD.get(k));
 reihe=reihe.then(function(){if(!cv.isConnected)return;return kaempfer(m).then(function(x){var g=G.AT3GESICHT.knapp(x.g);delete g.tal;return KA.gesichter({gs:[g]},'',V)}).then(function(r){var b=r.bilder[0];if(!b)return;BILD.set(k,b);if(BILD.size>60){var a=BILD.keys().next().value;BILD.get(a).close();BILD.delete(a)}male(b)})}).catch(function(e){console.warn('Kampfeditor:',e)})}
function leute(){A.s.forEach(function(L,i){var z=$('seite'+i);z.innerHTML=L.map(function(m,j){return'<button class="mann" data-m="'+i+','+j+'">'+(m.a==='human'?'<canvas aria-hidden="true"></canvas>':'<span class="tier">'+ARTEN[m.a]+'</span>')+'<b>…</b><small>'+esc(kurz(m))+'</small></button>'}).join('');
  [].forEach.call(z.children,function(b,j){var m=L[j],c=b.querySelector('canvas');if(c)gesicht(c,m);roh(m).then(function(k){var e=b.querySelector('b');if(e)e.textContent=String(k.g.name).split(' ')[0]}).catch(fehler)});D.querySelector('[data-plus="'+i+'"]').disabled=L.length>=MAX});merke()}
function felder(){$('arena').innerHTML=wahl('p','Arena',PLATZ,A.p)+wahl('st','Baustil',paare(STIL),A.st,!A.p)+haken('t','Kampftag, volle Ränge',A.t);
 $('kino').innerHTML=wahl('ki','Kinoansicht',paare(KINO),A.ki)+wahl('te','Tempo',[[.7,'Wie im Spiel'],[.85,'Schneller'],[1,'Schnell']],A.te)+haken('fs','Neue Bewegungen (noch nicht freigegeben)',A.fs)+haken('rn','Neues Rennen (noch nicht freigegeben)',A.rn);$('seed').value=A.nr}
function fehler(e){console.warn('Kampfeditor:',e);sage('<p class="schlecht">Das ging nicht: '+esc(e&&e.message||e)+'</p>')}
function sage(h){$('ergebnis').hidden=false;$('aus').innerHTML=h}

// ── Blatt eines Kämpfers ──
var OFFEN=null,FN=0;
function modelle(def,kind){var R=G.AT3ARSENAL;if(!R||!def)return[];return R.alle().filter(function(n){var e=R.eintrag(n);return e&&e.kind===kind&&e.def===def&&R.da(n)}).map(function(n){var e=R.eintrag(n);return[n,e.name+' ('+e.stufe+')']}).sort(function(a,b){return a[1]<b[1]?-1:1})}
function blatt(i,j){OFFEN=[i,j];var b=$('blatt'),m=A.s[i][j],R=REGEL[m.k],mensch=m.a==='human',zeig=function(){b.innerHTML='<div class="kopf"><h2 id="bName">…</h2><button class="knopf klein" data-tu="zu">Fertig</button></div>'+(mensch?'<canvas class="figur" aria-hidden="true"></canvas>':'')+
  '<div class="felder">'+wahl('a','Art',paare(ARTEN),m.a)+wahl('st','Stärke',STUFEN.map(function(s,n){return[n,s]}),m.st)+(mensch?wahl('k','Klasse',paare(KLASSEN),m.k)+wahl('q','Güte der Ausrüstung',GUETE.map(function(s,n){return[n,s]}),m.q)+
   wahl('w','Nahkampf',[['','Fäuste']].concat(paare(NAH,R.nah)),m.w)+wahl('f','Wurf und Schuss',[['','Nichts']].concat(paare(FERN,R.fern)),m.f)+wahl('s','Schild',[['','Keiner']].concat(paare(SCHILD)),m.s,m.k==='Fernkämpfer'||ZWEI[m.w]||m.f==='net')+wahl('r','Rüstung',paare(RUEST),m.r)+wahl('z','Zustand',paare(ZUSTAND),m.z)+
   (m.w?wahl('mw','Waffe aus dem Arsenal',[['','Gewöhnlich']].concat(modelle(m.w,'weapon')),m.mw||''):'')+(m.s?wahl('ms','Schild aus dem Arsenal',[['','Gewöhnlich']].concat(modelle(m.s,'shield')),m.ms||''):''):'')+'</div>'+
  (mensch?'<details'+(m.v?' open':'')+'><summary>Werte einzeln einstellen</summary><div class="werte" id="bWerte"></div></details>':'')+'<div class="unten"><button class="knopf" data-tu="anderer">Anderer Mann</button><button class="knopf" data-tu="dazu"'+(A.s[i].length>=MAX?' disabled':'')+'>Verdoppeln</button><button class="knopf" data-tu="weg"'+(A.s[i].length<2?' disabled':'')+'>Entfernen</button></div>';
  if(!b.open)b.showModal();var fn=++FN;kaempfer(m).then(function(k){if(fn!==FN||!b.open)return;$('bName').textContent=k.g.name;if(!mensch)return;var w=$('bWerte');w.innerHTML=Object.keys(WERTE).filter(function(x){return k.g.stats[x]!=null}).map(function(x){var v=Math.round(k.g.stats[x]);return'<label>'+WERTE[x]+' <b>'+v+'</b><input type="range" min="1" max="100" value="'+v+'" data-v="'+x+'"></label>'}).join('');figur(b.querySelector('.figur'),k.g,fn)}).catch(fehler)};
 if(mensch&&G.AT3ARSENAL)G.AT3ARSENAL.laden().then(zeig,zeig);else zeig()}
function figur(cv,g,fn){var k=KA.starteKern('',V);k.bereit.then(function(){return new Promise(function(ok,nein){var n=++KA.nr;KA.warte[n]={ok:ok,nein:nein};k.w.postMessage({art:'mannbild',nr:n,wunsch:{g:g,hoch:6,pfeile:9}})})}).then(function(r){if(fn===FN&&cv.isConnected){cv.width=r.w;cv.height=r.h;cv.getContext('2d').drawImage(r.bild,0,0)}r.bild.close()}).catch(function(e){console.warn('Kampfeditor Figur:',e)})}
function aendere(f,v){var m=A.s[OFFEN[0]][OFFEN[1]],R=G.AT3ARSENAL,e;if(f==='st'||f==='q')v=+v;m[f]=v;if(f==='a'||f==='st')delete m.v;if(f==='k'){m.w=REGEL[v].nah.indexOf(m.w)>=0?m.w:v==='Fernkämpfer'?'dagger':'gladius';m.f=v==='Fernkämpfer'?'bow':'';if(v==='Fernkämpfer')m.r='leicht'}
 if(f==='s'&&v&&m.f==='net')m.f='';if(f==='w'||f==='k')delete m.mw;if(f==='s'||f==='k'||f==='w'&&ZWEI[v])delete m.ms;if(f==='q'){delete m.mw;delete m.ms}
 if((f==='mw'||f==='ms')&&v&&(e=R.eintrag(v))){if(e.q!==m.q)delete m[f==='mw'?'ms':'mw'];m.q=e.q}
 A.s[OFFEN[0]][OFFEN[1]]=ordne(m);leute();blatt(OFFEN[0],OFFEN[1])}

// ── Kämpfen und rechnen ──
var LAEUFT=0;
function sperre(an){$('los').disabled=an}
function name(t){return t===0?'Blau':t===1?'Rot':'Niemand'}
function ansehen(){if(LAEUFT)return;LAEUFT=1;sperre(true);$('rechne').disabled=true;schalter();auftrag(A.nr).then(function(a){return KA.fenster(a,{basis:'',v:V,speicher:speicher()})}).then(function(e){zeige(e)}).catch(function(e){if(String(e&&e.message)!=='abgebrochen')fehler(e)}).then(function(){LAEUFT=0;sperre(false);$('rechne').disabled=false})}
function zeige(e){sage('<p><b>'+(e.sieger===0||e.sieger===1?name(e.sieger)+' gewinnt':'Unentschieden')+'</b> nach '+Math.round(e.zeit)+' Sekunden.</p><table><tr><th>Kämpfer</th><th>Zustand</th></tr>'+e.einheiten.map(function(u){return'<tr><td>'+(u.team?'Rot: ':'Blau: ')+esc(u.name)+'</td><td>'+(u.tot?'tot':(u.unten?'am Boden':'steht')+', '+Math.round(u.leben)+' % heil')+'</td></tr>'}).join('')+'</table><p class="leise">Kampfnummer '+A.nr+'. „Ansehen“ zeigt denselben Kampf noch einmal, mit neuer Nummer kommt ein anderer.</p><button class="knopf" id="neuKampf">Neue Nummer und ansehen</button>');$('neuKampf').onclick=function(){A.nr=wurf();$('seed').value=A.nr;merke();ansehen()};$('ergebnis').scrollIntoView({block:'nearest'})}
function rechnen(){if(LAEUFT===2){LAEUFT=3;return}if(LAEUFT)return;LAEUFT=2;sperre(true);var k=$('rechne'),S={n:0,s:[0,0,0],tot:[0,0],zeit:0},start=A.nr;k.textContent='Stopp';
 function stand(){var p=function(x){return Math.round(100*x/S.n)},n=[A.s[0].length,A.s[1].length],r=S.n-S.s[0]-S.s[1],q=[p(S.s[0]),0,p(S.s[1])];q[1]=100-q[0]-q[2];sage('<p><b>'+S.n+' von '+N+' Kämpfen</b></p><div class="quote" role="img" aria-label="Blau '+q[0]+' Prozent, Rot '+q[2]+' Prozent"><i style="width:'+q[0]+'%;background:#2f7fc0">'+(q[0]>11?q[0]+' %':'')+'</i><i style="width:'+q[1]+'%;background:#6b5d4a"></i><i style="width:'+q[2]+'%;background:#a8322a">'+(q[2]>11?q[2]+' %':'')+'</i></div><table><tr><th></th><th>Siege</th><th>Tote je Kampf</th></tr>'+[0,1].map(function(t){return'<tr><td>'+name(t)+'</td><td>'+S.s[t]+' ('+p(S.s[t])+' %)</td><td>'+(S.tot[t]/S.n).toFixed(1).replace('.',',')+' von '+n[t]+'</td></tr>'}).join('')+'</table><p class="leise">'+(r?r+' ohne Sieger. ':'')+'Dauer im Mittel '+Math.round(S.zeit/S.n)+' Sekunden.'+(S.n<N?'':' Auf rund 10 Prozentpunkte genau.')+'</p>')}
 sage('<p class="leise">Rechnet …</p>');$('ergebnis').scrollIntoView({block:'nearest'});
 (function weiter(i){if(i>=N||LAEUFT!==2)return Promise.resolve();return auftrag(1+(start+i*7919)%999999).then(function(a){return KA.rechne(a,'',V)}).then(function(e){S.n++;S.s[e.sieger===0?0:e.sieger===1?1:2]++;S.zeit+=e.zeit;e.einheiten.forEach(function(u){if(u.tot)S.tot[u.team]++});stand();if(S.n===1)$('ergebnis').scrollIntoView({block:'nearest'});return weiter(i+1)})})(0).catch(fehler).then(function(){LAEUFT=0;sperre(false);k.textContent=N+'-mal rechnen'})}

// ── Vorlagen und Knöpfe ──
function viele(n,o){return Array.apply(null,Array(n)).map(function(){return neu(o)})}
var BOGEN={k:'Fernkämpfer',w:'dagger',f:'bow',s:'',r:'leicht'},VORL=[['1 gegen 1',function(){return[viele(1,{st:3,r:'voll'}),viele(1,{st:3,r:'voll',w:'spear'})]}],['3 gegen 3',function(){return[viele(3),viele(3,{w:'axe'})]}],['10 gegen 10',function(){return[viele(7).concat(viele(3,BOGEN)),viele(7,{w:'mace'}).concat(viele(3,BOGEN))]}],
 ['Gladius gegen Speer',function(){var n=wurf();/* derselbe Mann auf beiden Seiten, nur die Waffe ist anders */return[viele(1,{n:n,st:4,q:4}),viele(1,{n:n,st:4,q:4,w:'spear'})]}],['Bogen gegen Schwert',function(){return[viele(3,BOGEN),viele(3)]}],['3 gegen Löwe',function(){return[viele(3,{st:3,w:'spear'}),viele(1,{a:'lion',st:4})]}],['Faustkampf',function(){return[viele(1,{w:'',s:'',r:'keine'}),viele(1,{w:'',s:'',r:'keine'})]}]];
function start(){A=lies();$('vorlagen').innerHTML=VORL.map(function(v,i){return'<button class="knopf klein" data-vorl="'+i+'">'+v[0]+'</button>'}).join('');$('mehr').innerHTML=MEHR.map(function(m){return'<li><a href="'+m[0]+'" target="_blank" rel="noopener">'+m[1]+'</a></li>'}).join('');felder();leute();
 D.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button');if(!b)return;var d=b.dataset;if(d.vorl){A.s=VORL[d.vorl][1]().map(function(L){return L.map(ordne)});leute()}else if(d.plus){var L=A.s[d.plus];if(L.length<MAX){L.push(ordne(Object.assign({},L[L.length-1],{n:wurf()})));leute()}}else if(d.m){var p=d.m.split(',');blatt(+p[0],+p[1])}
  else if(d.tu&&OFFEN){var S=A.s[OFFEN[0]],m=S[OFFEN[1]];if(d.tu==='zu'){$('blatt').close();return}if(d.tu==='anderer'){m.n=wurf();delete m.v;leute();blatt(OFFEN[0],OFFEN[1])}if(d.tu==='dazu'&&S.length<MAX){S.push(ordne(Object.assign({},JSON.parse(JSON.stringify(m)),{n:wurf()})));leute();$('blatt').close()}if(d.tu==='weg'&&S.length>1){S.splice(OFFEN[1],1);leute();$('blatt').close()}}});
 $('blatt').addEventListener('click',function(e){if(e.target===this)this.close()});$('blatt').addEventListener('close',function(){FN++});
 $('blatt').addEventListener('change',function(e){var t=e.target;if(t.dataset.f)aendere(t.dataset.f,t.value);else if(t.dataset.v){var m=A.s[OFFEN[0]][OFFEN[1]];m.v=m.v||{};m.v[t.dataset.v]=+t.value;merke()}});$('blatt').addEventListener('input',function(e){var t=e.target;if(t.dataset.v)t.parentNode.querySelector('b').textContent=t.value});
 ['arena','kino'].forEach(function(i){$(i).addEventListener('change',function(e){var t=e.target,f=t.dataset.f;A[f]=t.type==='checkbox'?(t.checked?1:0):f==='te'?+t.value:t.value;merke();felder()})});
 $('seed').onchange=function(){A.nr=zahl(this.value,1,999999,wurf());this.value=A.nr;merke()};$('wurf').onclick=function(){A.nr=wurf();$('seed').value=A.nr;merke()};
 $('link').onclick=function(){var u=G.location.origin+G.location.pathname+'#a='+encodeURIComponent(JSON.stringify(A)),z=$('linkText'),p=G.navigator.clipboard?G.navigator.clipboard.writeText(u):Promise.reject();p.then(function(){z.textContent='Link kopiert.'},function(){z.innerHTML='<a href="'+esc(u)+'">Diesen Link gedrückt halten und kopieren</a>'})};
 $('leer').onclick=function(){A=ordneAlles();felder();leute()};$('los').onclick=ansehen;$('rechne').onclick=rechnen}
G.AT3KAMPFEDITOR={ordne:ordne,ordneAlles:ordneAlles,anziehen:anziehen,auftrag:auftrag,speicher:speicher,REGEL:REGEL,ZWEI:ZWEI,KINO:KINO,KINO0:KINO0,NAH:NAH,FERN:FERN,SCHILD:SCHILD,get stand(){return A}};
A=ordneAlles();if(D&&$('los'))start();if(typeof module!=='undefined'&&module.exports)module.exports=G.AT3KAMPFEDITOR;
})(typeof self!=='undefined'?self:globalThis);
