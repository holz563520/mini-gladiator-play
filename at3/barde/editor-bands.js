// WAS DIE DATEI TUT: Die beiden anderen Bands im Lieder-Editor (editor.html): The Morale Department (Trainingskeller, KELLERMUSIK_FAHRPLAN.md) und The Order of the Open Palm (Halle der Toten, MOENCHE_FAHRPLAN.md).
// self.AT3EDITORBANDS liest ihre Lieder aus kellerband.json und orden.json (neue Lieder stehen von selbst in der Liste) und malt ihre Bühne: fertige Bildbögen vor dem Bild ihrer Prüfseite, Mund und Instrument nach dem Ton. Nur für den Editor, das Spiel lädt nichts davon.
// Neuer Musiker fertig (KM11, MO2b, MO2c): eine Zeile in „figuren“, mehr nicht. Wer dort fehlt, ist nur zu hören und steht so im Hinweis über der Liste.
//   figuren: [Bogen, Kürzel beim Singen, Kürzel seiner Schläge im Liedkopf, Fuß x, Fuß y, Schatten [[x, Breite], …]] · F im Liedkopf = Gerald, der Dudelsack: seit 28.12.2026 spielt ihn Thud · alle: Ausschnitt der Gesamtansicht (Mitte x, Unterkante, Breite, Höhe) in Bildpunkten des Hintergrunds
// lade(k) → Versprechen · lieder(k) → Einträge für die Liste · info(k) · namen(k, [Kürzel]) · oeffne(k), nah(Bogen | 'alle') · bild(Zeit in s, lage, kopf)
(function(){
'use strict';
var Q='?v=989694ec',U='../ludus/unten/';
var BAND={
 keller:{json:'kellerband.json',praefix:'keller-',maler:'keller-band-figuren.js',global:'L4KELLERBANDFIG',hinten:'keller-band-probe.webp',fackel:[241,104],
  wer:{G:'Gravius',R:'Ruptura',T:'Thud',H:'Cordula',B:'Tintina',K:'Ossian',Q:'Quietus',C:'Chor'},spieler:'GRTHBKQ',
  figuren:[['gravius','G','O',356,404,[[0,62]]],['ruptura','R','R',502,416,[[-4,42],[48,24]]],['thud','T','TSF',212,440,[[4,54],[-44,30]]]],alle:[350,470,520,300],
  gruppe:function(n){return/^one-more-|-km1b$/.test(n)?'Stimmproben und alte Fassungen':'Lieder'},
  unter:{onemore:'Motivationshymne, vierstimmig',iterum:'Nur Instrumente, eine Melodie wandert durch die ganze Band',three:'Nur Instrumente, Thud zählt bis drei','iterum-km1b':'Alte Fassung mit Gebrüll','one-more-a':'Stimmprobe A: Gravius und Männerchor','one-more-b':'Stimmprobe B: Ruptura führt','one-more-c':'Stimmprobe C: Gravius und Tintina','one-more-d':'Stimmprobe D: vierstimmiger Chor'},
  teile:{iterum:{einzug:'Einzug: Stiefel, Ketten, eine gesprungene Glocke',schritt:'Die Melodie: Thud und Gerald',wandern:'Sie wandert: Ruptura, Cordula mit Ossian, Tintina über Quietus, Gravius',wucht:'Gitarrenwand, dann eine Klage aus den Krügen',hymne:'Die Melodie, alle sieben',schluss:'Drei Schläge, Ossian kommt zu spät'},
   three:{zaehlen:'Thud zählt ein',runde:'Runde 1: Melodie auf den Kesseln, eins, zwei, drei, vier',runde2:'Runde 2: mit Gerald, wieder vier',solo:'Solo: Thud',runde3:'Runde 3: alle sieben, jetzt verzählt sich die Band',ende:'Eins, zwei, drei. Fast.'}}},
 orden:{json:'orden.json',praefix:'orden-',maler:'orden-figuren.js',global:'L4ORDENFIG',hinten:'orden-probe.webp',fackel:[329,56],
  wer:{L:'Lucrus',G:'Gravamen',P:'Pius',X:'Geist'},spieler:'LGP',
  figuren:[['lucrus','L','B',236,440,[[-6,58]]]],alle:[292,470,350,290],
  gruppe:function(n){return/^probe-/.test(n)?'Gesangsproben: Thirty Candles':'Lieder'},
  titel:{'probe-a':'Thirty Candles, Fassung A','probe-b':'Thirty Candles, Fassung B','probe-c':'Thirty Candles, Fassung C','probe-d':'Thirty Candles, Fassung D'},
  unter:{'probe-a':'Drei Stimmen, fast allein','probe-b':'Lucrus allein mit Kelchen, die anderen summen','probe-c':'Drei Stimmen mit Kelchen, Orgel und Glocke','probe-d':'Wie C, dazu eine ferne Geisterstimme'},teile:{}}};
var AN=null,NAH='alle',cv=null,g=null,letzt='',SANG={},HALT={};

function skript(u){return new Promise(function(ok,nein){var s=document.createElement('script');s.src=u+Q;s.onload=ok;s.onerror=function(){nein(new Error(u))};document.head.appendChild(s)})}
function lade(k){var B=BAND[k];if(B.da)return B.da;
 B.da=Promise.all([fetch(B.json+Q).then(function(r){if(!r.ok)throw new Error(B.json);return r.json()}),new Promise(function(ok,nein){var i=new Image();i.onload=function(){B.bild=i;ok()};i.onerror=function(){nein(new Error(B.hinten))};i.src=U+B.hinten+Q}),
  skript(U+B.maler).then(function(){B.F=self[B.global];return Promise.all(B.figuren.map(function(f){return B.F.laden(f[0],['stehen','spielen','singen'])}))})]).then(function(a){B.j=a[0]});
 B.da.catch(function(){B.da=null});return B.da}

// ── Lieder ── „wie“ übernimmt Fehlendes von einem anderen Lied, so wie im Klangkern
function voll(L,n){var a=L[n],o={},k;if(!a.wie)return a;var b=voll(L,a.wie);for(k in b)o[k]=b[k];for(k in a)o[k]=a[k];return o}
function namen(k,w){var B=BAND[k];return w.map(function(x){return B.wer[x]||x})}
// stueck = Nummer des Tonstücks, bei dem die Zeile beginnt. Zeilen mit „mit“ steigen nur in die laufende ein und stehen nicht im Text
function lieder(k){var B=BAND[k],L=B.j.lieder,E=Object.keys(L).sort(function(a,b){return B.gruppe(a)==='Lieder'||B.gruppe(b)==='Lieder'?0:a<b?-1:1}).map(function(n){var S=voll(L,n),Z=[],quelle=S.satz||S.zeilen||[],alle={};
  quelle.forEach(function(z,i){if(z.mit)return;var w=z.teile?Object.keys(z.teile):[].concat(z.wer||[]);w.forEach(function(x){alle[x]=1});
   Z.push({text:z.text.replace(/\{name(\d)\}/,function(_,j){return(S.namen||[])[j-1]+'!'}),sinn:z.sinn,wer:w,stueck:i})});
  if(!quelle.length)(S.teile||[]).forEach(function(t,i){Z.push({text:(B.teile[n]||{})[t[0]]||(S.ablauf||{})[t[0]]||t[0],wer:[],stueck:i})});
  var titel=(B.titel||{})[n]||S.titel||n;
  return{register:S.farben?B.j.register:null,band:k,id:n,titel:titel,unter:B.unter[n]||(quelle.length?'Gesungen':'Nur Instrumente'),gruppe:B.gruppe(n),genre:'',wer:Object.keys(B.wer).filter(function(x){return alle[x]}),lied:{id:n,titel:titel,melodie:B.praefix+n,zeilen:Z}}});
 return E.filter(function(e){return e.gruppe==='Lieder'}).concat(E.filter(function(e){return e.gruppe!=='Lieder'}))}
function info(k){var B=BAND[k],da=B.figuren.map(function(f){return f[1]}),fehlt=B.spieler.split('').filter(function(x){return da.indexOf(x)<0});
 return fehlt.length?'Zu sehen: '+namen(k,da).join(', ')+'. Nur zu hören, weil die Figuren noch nicht gebaut sind: '+namen(k,fehlt).join(', ')+'.':''}

// ── Bühne ──
function oeffne(k){AN=k?BAND[k]:null;NAH='alle';letzt='';SANG={};HALT={};if(!cv){cv=document.createElement('canvas');cv.id='bandbild';document.getElementById('buehne').prepend(cv);g=cv.getContext('2d')}cv.hidden=!k}
function nah(n){NAH=n;letzt=''}
// Ausschnitt mit ganzen Bildpunkten: so groß wie möglich, ohne etwas abzuschneiden. Unten bleiben 46 Punkte für die Knopfleiste frei
function ausschnitt(){var d=window.devicePixelRatio||1,W=cv.clientWidth*d,H=cv.clientHeight*d,A=AN.alle,I=AN.bild,s,b,h,x,y;if(!W||!H)return null;
 AN.figuren.forEach(function(f){if(f[0]===NAH){var q=AN.F.kasten(f[0],'spielen',0);A=[f[3]+q[2]/2-q[4],f[4]+14,q[2]+24,q[3]+30]}});
 s=Math.min(W/A[2],(H-46*d)/A[3]);if(s>=2)s=Math.floor(s);s=Math.max(s,W/I.width,H/I.height);b=Math.round(W/s);h=Math.round(H/s);
 x=Math.round(Math.max(0,Math.min(I.width-b,A[0]-b/2)));y=Math.round(Math.max(0,Math.min(I.height-h,A[1]-h+46*d/s)));return{x:x,y:y,b:b,h:h}}
// Letzter Schlag dieses Musikers um die Zeit t (bis 0,9 s her oder gleich), sonst -1
function schlag(K,w,t){var best=-1;w.split('').forEach(function(x){var L=K[x]||[],a=0,b=L.length;while(a<b){var c=a+b>>1;if(L[c][0]<=t+.2)a=c+1;else b=c}if(a&&L[a-1][0]>t-.9)best=Math.max(best,L[a-1][0])});return best}
function takte(K,t){var T=K.tempo||[[0,K.bpm]],n=0,i;t=Math.max(0,t-(K.vor||0));for(i=0;i<T.length&&T[i][0]<=t;i++)n+=(Math.min(t,i+1<T.length?T[i+1][0]:t)-T[i][0])*T[i][1]/60;return n}
function haltung(f,nr,zeit,l,K){var F=AN.F,n=f[0],t=l&&!l.ende?l.t:-1;
 if(t>=0&&K){var m=l.stimmen[f[1]]||0;if(m>.05)SANG[n]=t;
  if(SANG[n]!=null&&t>=SANG[n]&&t-SANG[n]<.45){var stufe=m<.08?0:m<.3?1:m<.55?2:3,h=HALT[n];if(!h||zeit-h.z>.09||zeit<h.z)h=HALT[n]={z:zeit,k:F.mundbild(n,'singen',stufe,Math.floor(t*7)%F.folge(n,'singen').b.length)};return['singen',h.k]}
  var s=schlag(K.keller||K.orden||{},f[2],t);if(s>=0){var b=F.folge(n,'spielen').b.length;return['spielen',Math.floor(K.keller?takte(K,t)*4:Math.max(0,t-s)*8)%b]}}
 return['stehen',F.nummer(n,'stehen',zeit+nr*.7)]}
function flamme(t){var a=AN.fackel,k=Math.floor(t*8),h=[0,2,4,2,0,4,2,2][k%8],s=[0,2,0,-2,0,2,-2,0][k%8];g.fillStyle='rgba(255,150,50,'+(.05+.02*(k%3))+')';for(var i=-12;i<12;i++){var q=Math.round(46*Math.sqrt(1-i*i/145)/2)*2;g.fillRect(a[0]-q,a[1]+i*4,2*q,4)}
 g.fillStyle='#d8541c';g.fillRect(a[0]-6,a[1]-8-h,12,16+h);g.fillStyle='#f6a02e';g.fillRect(a[0]-4,a[1]-6-h,8,12+h);g.fillRect(a[0]-2+s,a[1]-12-h,4,6);g.fillStyle='#ffe9a0';g.fillRect(a[0]-2,a[1]-2,4,8)}
// Malt nur, wenn sich etwas geändert hat
function bild(zeit,l,K){if(!AN||!AN.bild||!AN.F)return;var A=ausschnitt();if(!A)return;var H=AN.figuren.map(function(f,i){return haltung(f,i,zeit,l,K)}),neu=JSON.stringify([A,H,Math.floor(zeit*8)]);if(neu===letzt)return;letzt=neu;
 if(cv.width!==A.b||cv.height!==A.h){cv.width=A.b;cv.height=A.h}g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.setTransform(1,0,0,1,-A.x,-A.y);g.drawImage(AN.bild,0,0);flamme(zeit);
 AN.figuren.map(function(f,i){return[f,H[i]]}).sort(function(a,b){return a[0][4]-b[0][4]}).forEach(function(x){var f=x[0];f[5].forEach(function(s){AN.F.schatten(g,f[3]+s[0],f[4],s[1])});AN.F.male(g,f[0],x[1][0],x[1][1],f[3],f[4],false)})}
self.AT3EDITORBANDS={lade:lade,lieder:lieder,info:info,namen:namen,oeffne:oeffne,nah:nah,bild:bild,figuren:function(k){return BAND[k].figuren.map(function(f){return[f[0],BAND[k].wer[f[1]]]})},_haltung:function(z,l,K){return AN.figuren.map(function(f,i){return[f[0]].concat(haltung(f,i,z,l,K))})}};
})();
