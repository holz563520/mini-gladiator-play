// WAS DIE DATEI TUT: Die Kellerband marschiert (KM5, KELLERMUSIK_FAHRPLAN.md): self.L4KELLERWEG. Tagesablauf, Runde durch die neun Hallen, geprüfte Halteplätze, Gravius am zu kleinen Bogen, Essen und Schlafen. Gemalt und gespielt wird in keller-band.js.
// · Wege: eigene Spur (KNOTEN, KANTEN) neben dem Gang der Leute: Reihe 1 unter bzw. über dem Gang, Reihe 2 und 3 unterhalb. Durch die Bögen geht es nur in der Mitte. An der Schießbahn halten sie am Durchgang, dort ist kein Platz neben den Schützen.
//   ORTE = je Halle vier Stellen (dieselben Kennungen wie PLATZ in keller-band.js), jede hängt mit `an` an einer Kante. Nie auf Sand, Bahn, Matsch oder Bohlen. „bett“ = Podest nachts, dicht an Gravius.
// · Gleichschritt: ein Takt für alle (150 Schritte je Minute, vier Bilder je Schritt). Jedes Bild rückt um `schritt` des Bogens weiter (3,5 Weltpunkte), darum rutschen keine Füße. Thud ist zwei Bilder, also einen halben Schritt daneben.
// · Reihenfolge: Wer der gemeinsamen Strecke am nächsten steht, geht zuerst; die anderen folgen nach der Reststrecke bis zum letzten gemeinsamen Knoten zweier Wege mit Abstand. Daheim und zur Nacht feste Reihenfolge, damit niemand über das Podest muss, auf dem schon einer steht.
// · Leute gehen vor: Kreuzt jemand, bleibt der Musiker stehen (und alle hinter ihm). Vor einem Bogen warten sie, bis kein Mensch hindurch will und kein Schichtwechsel ansteht. Aufgehalten wird höchstens, wer im Bogen hinter ihnen vom Üben kommt, nie wer hingeht.
// · Tag: Viertel vor sieben los, immer die nächste Halle, in der heute noch niemand gespielt hat und in der jemand übt; ab elf zu den Bänken (Suppe), abends heim, nachts schlafen. Je Tageshälfte ein ganzes Stück, wo der Spieler sie sieht oder wo am meisten üben und die Runde trotzdem fertig wird; sonst nur kurz anhalten.
//   Wer länger in eine Halle hineinsieht (Kamera bewegt), zieht sie an. Beim Öffnen des Kellers wird ausgerechnet, wo sie um diese Uhrzeit wäre.
// Schnittstelle: weg(von, nach, stelle) → {p, l, n} · laenge · wohin(z) · wo(minute, …) → {art, ort, besucht} · neu(H) → {auf, takt, bild, lage, ort, darf, fort, daheim, stand}. Ohne neu() reine Rechnung, auch in Node.
// Texte sprache/keller-band-weg-en.json. Notausschalter ?km5=0 (sie bleibt auf dem Stammplatz wie in KM4), ?km=0.
(function(root){
'use strict';
var KNOTEN={a0:[60,290],a1:[94,290],a2:[256,290],a3:[304,252],a4:[510,250],a5:[756,250],s0:[94,620],s1:[416,620],p0:[510,620],p1:[590,620],p2:[850,616],p3:[1020,616],w0:[1050,621],w1:[1230,621],
 c0:[94,956],c1:[512,956],b0:[590,956],b1:[806,960],e0:[1230,960],c9:[60,956]};
var KANTEN=[['a0','a1'],['a1','a2'],['a2','a3'],['a3','a4'],['a4','a5'],['a1','s0'],['a4','p0'],['s0','s1'],['s1','p0'],['p0','p1'],['p1','p2'],['p2','p3'],['p3','w0'],['w0','w1'],['s0','c0'],['p1','b0'],['w1','e0'],['c9','c0'],['c0','c1'],['c1','b0'],['b0','b1'],['b1','e0']];
// [x, y, Kante, Stelle auf der Kante, Zwischenpunkte vom Platz zur Kante]
function O(x,y,k,an,via){return{x:x,y:y,k:k,an:an,via:via||[]}}
var ORTE={
 stairs:{hinten:O(186,214,'a1a2',[243,290],[[243,222]]),rechts:O(232,250,'a1a2',[236,290]),vorn:O(178,251,'a1a2',[178,290]),links:O(78,255,'a0a1',[78,290])},
 bett:{hinten:O(186,214,'a1a2',[243,290],[[243,222]]),rechts:O(214,243,'a1a2',[241,290],[[241,260]]),vorn:O(178,251,'a1a2',[178,290]),links:O(248,222,'a1a2',[243,290],[[243,232]])},
 dummies:{hinten:O(304,238,'a3a4',[308,252]),rechts:O(284,285,'a2a3',[266,282]),vorn:O(390,239,'a3a4',[390,251]),links:O(212,299,'a1a2',[212,290])},
 range:{hinten:O(792,240,'a4a5',[752,250]),rechts:O(800,283,'a4a5',[754,250],[[776,266]]),vorn:O(712,240,'a4a5',[712,250]),links:O(766,299,'a4a5',[750,250])},
 strength:{hinten:O(68,556,'a1s0',[94,574]),rechts:O(284,630,'s0s1',[284,620]),vorn:O(388,574,'s0s1',[388,620]),links:O(210,630,'s0s1',[210,620])},
 pit:{hinten:O(546,512,'a4p0',[510,540]),rechts:O(544,630,'p0p1',[544,620]),vorn:O(466,572,'s1p0',[466,620]),links:O(470,630,'s1p0',[470,620])},
 wall:{hinten:O(1066,576,'w0w1',[1066,621]),rechts:O(1160,630,'w0w1',[1160,621]),vorn:O(1142,500,'w0w1',[1142,621]),links:O(1084,630,'w0w1',[1084,621])},
 course:{hinten:O(66,902,'s0c0',[94,910]),rechts:O(236,966,'c0c1',[236,956]),vorn:O(400,914,'c0c1',[400,956]),links:O(160,966,'c0c1',[160,956])},
 beam:{hinten:O(548,916,'c1b0',[548,956]),rechts:O(724,968,'b0b1',[724,958]),vorn:O(796,968,'b0b1',[796,960]),links:O(650,968,'b0b1',[650,957])},
 fists:{hinten:O(850,924,'b1e0',[850,960]),rechts:O(1004,970,'b1e0',[1004,960]),vorn:O(1080,970,'b1e0',[1080,960]),links:O(930,970,'b1e0',[930,960])},
 benches:{hinten:O(1178,920,'b1e0',[1178,960]),rechts:O(1318,953,'w1e0',[1230,956],[[1290,953]]),vorn:O(1046,970,'b1e0',[1046,960]),links:O(1118,970,'b1e0',[1118,960])}};
var HALLEN=['dummies','range','strength','pit','wall','course','beam','fists','benches'];
// Bögen: x der Mitte, oben (Kante der Stufen in der oberen Halle), unten (davor in der unteren Halle)
var TORE=[{id:'strength',x:94,o:306,u:492},{id:'pit',x:510,o:306,u:492},{id:'course',x:94,o:642,u:828},{id:'beam',x:590,o:642,u:828},{id:'benches',x:1230,o:642,u:828}];
var BPM=150,JE=60/BPM/4,SCHRITT=3.5,TEMPO=SCHRITT/JE,FRUEH=405,SUPPE=660,HEIM=1255,NACHT=1290,SCHLUSS=1080,WACH=360,HALT=3.6;
var BREIT={gravius:[36,40],ruptura:[30,20],thud:[34,44]};      // vorn, hinten: so viel Abstand braucht jeder in der Reihe
var FEST={stairs:['hinten','vorn','rechts','links'],bett:['hinten','links','vorn','rechts'],wach:['hinten','links','vorn','rechts']};

// ══════ Wegnetz: Anschlüsse der Stellen als eigene Knoten, dann alle kürzesten Wege einmal ══════
var NAME=[],PKT={},DI=null,UE=null;
function abst(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1])}
function netz(){if(DI)return;var i,j,k,auf={},E=[];for(i in KNOTEN){NAME.push(i);PKT[i]=KNOTEN[i]}
 KANTEN.forEach(function(e){auf[e[0]+e[1]]=[e[0],e[1]]});
 for(i in ORTE)for(j in ORTE[i]){k=i+'/'+j;NAME.push(k);PKT[k]=ORTE[i][j].an;auf[ORTE[i][j].k].push(k)}
 for(i in auf){var a=auf[i],p0=PKT[a[0]];a.sort(function(x,y){return abst(PKT[x],p0)-abst(PKT[y],p0)});for(j=1;j<a.length;j++)E.push([a[j-1],a[j]])}
 var n=NAME.length,nr={};NAME.forEach(function(q,i){nr[q]=i});DI=[];UE=[];for(i=0;i<n;i++){DI[i]=[];UE[i]=[];for(j=0;j<n;j++){DI[i][j]=i===j?0:1e9;UE[i][j]=j}}
 E.forEach(function(e){var a=nr[e[0]],b=nr[e[1]],d=abst(PKT[e[0]],PKT[e[1]]);DI[a][b]=DI[b][a]=d});
 for(k=0;k<n;k++)for(i=0;i<n;i++)for(j=0;j<n;j++)if(DI[i][k]+DI[k][j]<DI[i][j]-1e-6){DI[i][j]=DI[i][k]+DI[k][j];UE[i][j]=UE[i][k]}
 NAME.nr=nr}
// Weg der Stelle s von Halle a nach Halle b: Punkte, Länge, Knoten mit ihrer Stelle auf dem Weg
function weg(a,b,s){netz();var A=ORTE[a][s],B=ORTE[b][s],p=[[A.x,A.y]],n=[],l=0,i,j;if(abst([A.x,A.y],[B.x,B.y])<1)return{p:p,l:0,n:[]};
 if(abst([A.x,A.y],[B.x,B.y])<40)return{p:[[A.x,A.y],[B.x,B.y]],l:abst([A.x,A.y],[B.x,B.y]),n:[]};      // zwei Schritte weiter, etwa ins Bett
 A.via.forEach(function(q){p.push(q)});i=NAME.nr[a+'/'+s];j=NAME.nr[b+'/'+s];n.push([NAME[i],p.length]);p.push(PKT[NAME[i]]);while(i!==j){i=UE[i][j];n.push([NAME[i],p.length]);p.push(PKT[NAME[i]])}
 B.via.slice().reverse().forEach(function(q){p.push(q)});p.push([B.x,B.y]);
 var S=[0];for(i=1;i<p.length;i++)S.push(l+=abst(p[i-1],p[i]));n.forEach(function(q){q[1]=S[q[1]]});return{p:p,l:l,n:n,S:S}}
function laenge(a,b){return weg(a,b,'hinten').l}
function stelle(w,s){var i=1;if(w.p.length<2||s<=0)return[w.p[0][0],w.p[0][1],0,0];if(!w.S)w.S=[0,w.l];while(i<w.p.length-1&&w.S[i]<s)i++;var a=w.p[i-1],b=w.p[i],d=w.S[i]-w.S[i-1]||1,u=Math.min(1,(s-w.S[i-1])/d);return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,b[0]-a[0],b[1]-a[1]]}
// Bögen auf einem Weg als Strecke: ein, aus und vor = hier warten sie noch auf der eigenen Spur, bevor sie in den Durchgang der Leute einbiegen
function tore(w){var r=[];if(!w.S)return r;TORE.forEach(function(t){var e=null,x=null,v=null;for(var i=1;i<w.p.length;i++){var a=w.p[i-1],b=w.p[i];if(a[0]!==t.x||b[0]!==t.x||a[1]===b[1]){if(e===null)v=null;continue}if(v===null)v=w.S[i-1];
  (a[1]<b[1]?[t.o,t.u]:[t.u,t.o]).forEach(function(y){if((a[1]-y)*(b[1]-y)>0)return;var s=w.S[i-1]+Math.abs(y-a[1]);if(e===null)e=s;else if(s>e)x=s})}if(e!==null&&x!==null)r.push({t:t,ein:e,aus:x,vor:Math.max(0,v-24)})});
 return r.sort(function(a,b){return a.ein-b.ein})}

// ══════ Wohin als Nächstes? z = {minute, tag, ort, besucht:{halle:tag}, leute:{halle:n}, gegessen, blick, mann} ══════
function hunger(z){return z.minute>=SUPPE&&z.minute<960&&z.gegessen!==z.tag}      // dann geht die Suppe vor, auch vor dem Lied
function offen(z){return HALLEN.filter(function(h){return(z.leute[h]|0)>0&&z.besucht[h]!==z.tag})}
function wohin(z){var m=z.minute,da=z.ort==='bett'?'stairs':z.ort;if(m>=NACHT||m<WACH)return'bett';if(m<FRUEH||m>=HEIM)return'stairs';
 if(z.mann)return z.mann;if(z.blick&&z.blick!==da)return z.blick;
 if(hunger(z))return unterwegs(z,da,'benches');
 var l=offen(z).filter(function(h){return h!==da});if(!l.length)return z.fort?nah(da,HALLEN.filter(function(h){return h!==da&&(z.leute[h]|0)>0}))||'stairs':'stairs';
 if(da==='stairs'&&z.tag&1&&l.length>4&&l.indexOf('strength')>=0)return'strength';      // jeden zweiten Tag andersherum
 return unterwegs(z,da,nah(da,l))}
// Liegt eine offene Halle fast am Weg, halten sie dort zuerst
function unterwegs(z,a,h){var g=laenge(a,h),b=h,d=1e9;offen(z).forEach(function(k){if(k===a||k===h)return;var q=laenge(a,k);if(q<d&&q+laenge(k,h)<g+170){d=q;b=k}});return b}
function nah(a,l){var b=null,d=1e9;l.forEach(function(h){var q=laenge(a,h);if(q<d){d=q;b=h}});return b}
function amMeisten(z){var m=0;if(hunger(z))return false;offen(z).concat([z.ort]).forEach(function(h){m=Math.max(m,z.leute[h]|0)});return(z.leute[z.ort]|0)>0&&(z.leute[z.ort]|0)>=m*.8}
// Spielminuten, die der Rest der Runde samt Heimweg braucht (ohne Lied), mit etwas Luft für Leute, die vorgehen
function rest(z){var q=Object.assign({},z,{besucht:Object.assign({},z.besucht),blick:null,mann:null,fort:false,minute:Math.min(z.minute,HEIM-1)}),m=0,i;for(i=0;i<14&&q.ort!=='stairs';i++){var h=wohin(q);if(h===q.ort)break;m+=(laenge(q.ort,h)/TEMPO+4.5)*2.4;if(h!=='stairs')m+=HALT*2.4;if(h==='benches'&&hunger(q)){q.gegessen=q.tag;m+=14*2.4}q.ort=h;q.besucht[h]=q.tag}return m}
// Zeit für ein ganzes Stück, auch wenn niemand zusieht? Nur, wenn danach noch alle anderen Hallen drankommen, solange geübt wird (bis SCHLUSS)
function zeitFuerLied(z,s){return z.minute+(s||74)*2.4+rest(z)<SCHLUSS}
// Wo wäre sie um diese Uhrzeit? Dieselben Regeln, gerechnet mit 2,4 Spielminuten je Sekunde
function wo(minute,tag,leute,lied){var z={minute:FRUEH,tag:tag,ort:'stairs',besucht:{},leute:leute,gegessen:-1},halb=-1,i;if(minute>=NACHT||minute<WACH)return{art:'schlaf',ort:'bett',besucht:{},gegessen:minute<WACH?-1:tag};if(minute<FRUEH)return{art:'platz',ort:'stairs',besucht:{},gegessen:-1};
 for(i=0;i<30;i++){var h=wohin(z);if(h==='benches'&&z.ort===h&&hunger(z)){z.gegessen=tag;z.minute+=14*2.4;if(z.minute>minute)break;continue}if(h===z.ort)break;var an=z.minute+(laenge(z.ort,h)/TEMPO+4.5)*2.4;if(an>minute&&i)break;z.minute=an;z.ort=h;if(h==='stairs')break;z.besucht[h]=tag;
  if(h==='benches'&&z.minute>=SUPPE&&z.gegessen!==tag){z.gegessen=tag;z.minute+=14*2.4}var q=z.minute<720?0:1;if(halb!==q&&amMeisten(z)&&zeitFuerLied(z,lied)){halb=q;z.minute+=(lied||74)*2.4}else z.minute+=HALT*2.4;if(z.minute>minute)break}
 return{art:z.ort==='stairs'?'platz':'halt',ort:z.ort,besucht:z.besucht,gegessen:z.gegessen}}

// ══════ Marschklang: gerechnet, keine Aufnahme. Ein Schritt = ein Schlag, dazu leise die Schleifstein-Fidel mit einer eigenen kleinen Weise ══════
var WEISE=[0,null,7,5,3,5,2,null,0,3,5,8,7,5,2,null,0,null,7,5,8,7,3,null,2,3,5,2,-2,2,0,null];
function klang(c,aus,t,nr,mit){function ton(art,f0,f1,l,v,an){var o=c.createOscillator(),g=c.createGain();o.type=art;o.frequency.setValueAtTime(f0,an);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,an+l*.45);g.gain.setValueAtTime(0,an);g.gain.linearRampToValueAtTime(v,an+.005);g.gain.exponentialRampToValueAtTime(.0008,an+l);o.connect(g);g.connect(aus);o.start(an);o.stop(an+l+.02)}
 ton('sine',132,46,.3,nr%4?.34:.46,t);ton('square',74,31,.07,.1,t);if(nr%8===6)ton('triangle',980,700,.06,.06,t+JE*2);
 if(mit){ton('sine',176,92,.12,.09,t+JE*2);var w=WEISE[nr%32];if(w!=null){var f=220*Math.pow(2,w/12);ton('triangle',f,f,.4,.11,t);ton('sawtooth',f*1.004,f*1.004,.34,.022,t)}}}

// ══════ Im Spiel ══════
// H = Haken aus keller-band.js (siehe dort, „KM5“)
function neu(H){var Z=null,TX=H.texte,KA=null,KZ=null,rest=0,nr=0,takt=0,geredet=-99,VOR={},schichtAb=-99,SICHT=null,rate=2.4,uLetzt=null,GEUEBT={},merk=0,slot=0;
 var M={ticks:0,warten:0,tor:0,durch:0,besuche:{},gelaufen:0,notgang:0};
 function K(){return H.karte()}
 function leute(){var W=H.leuteJeHalle(),o={},h;HALLEN.forEach(function(k){o[k]=W[k]?W[k].length:0;if(o[k])GEUEBT[k]=H.uhrzeit();else if(GEUEBT[k]!=null&&Math.floor(GEUEBT[k]/1440)===H.tag()&&H.minute()<SCHLUSS+70)o[k]=1});return o}      // wo heute schon geübt wurde, da schauen sie auch vorbei, wenn gerade Pause ist
 function lage(){return{minute:H.minute(),tag:H.tag(),ort:Z.ort,besucht:Z.besucht,leute:leute(),gegessen:Z.gegessen,blick:Z.blick,mann:H.mann(),fort:Z.fort}}
 function setze(m,x,y){x=Math.round(x*2)/2;y=Math.round(y*2)/2;m.p.x=x;m.p.y=y;m.fig.x=x;m.fig.y=m.fig.fy=y}
 function stelleAlle(ort){H.leute().forEach(function(m){var o=ORTE[ort][m.platz.id];m.links=false;setze(m,o.x,o.y)})}
 function auf(){var w=wo(H.minute(),H.tag(),leute(),74),alt=Z;Z={art:w.art,ort:w.ort,von:w.ort,besucht:w.besucht,gegessen:w.gegessen,t:0,blick:null,war:null,fort:false,halb:alt?alt.halb:-1,ohne:0,R:[]};
  if(alt)for(var h in alt.besucht)if(alt.besucht[h]===H.tag())Z.besucht[h]=alt.besucht[h];if(alt&&alt.gegessen===H.tag())Z.gegessen=alt.gegessen;
  KA=null;KZ=0;VOR={};rest=0;SICHT=null;uLetzt=null;schichtAb=-99;stelleAlle(w.ort)}
 function sag(k,wer,chance){if(H.uhr()-geredet<9||H.zf()>(chance==null?1:chance)||!H.zuSehen())return;var l=TX()[k];if(!l)return;l=l.filter(function(q){return(!wer||q[0]===wer)&&H.finde(q[0])&&H.neuer(q[1])});if(!l.length)return;var q=H.wahl(l);geredet=H.uhr();H.sagt(H.finde(q[0]),q[1])}

 // Kamera: erst wenn der Spieler sie bewegt hat und vier Sekunden bleibt
 function schauen(dt){var c=K().kamera(),h=null;if(!KA){KA=[c.x,c.y,c.z];return}if(Math.abs(c.x-KA[0])+Math.abs(c.y-KA[1])<40&&!Z.bewegt)return;Z.bewegt=true;
  if(c.z>=.55)HALLEN.forEach(function(k){var r=H.rect(k);if(c.x>r.x&&c.x<r.x+r.w&&c.y>r.y-100&&c.y<r.y+r.h)h=k});
  if(h!==Z.sieht){Z.sieht=h;KZ=0;Z.war=null;Z.blick=null}KZ+=dt;if((merk+=dt)>2){merk=0;leute()}if(h&&KZ>4&&Z.war!==h&&Z.bann!==h)Z.blick=h}
 // Strecke beider bis zum letzten gemeinsamen Knoten, null = sie gehen nie dieselbe Spur
 function treff(a,b){var A=a.g.w.n,B=b.g.w.n,i,j;for(i=A.length-1;i>=0;i--)for(j=B.length-1;j>=0;j--)if(A[i][0]===B[j][0])return[A[i][1],B[j][1]];return null}
 function los(ziel){var L=H.leute(),R=[],i;if(!L.length)return;Z.von=Z.ort;Z.ziel=ziel;Z.art='packen';Z.t=0;Z.fort=false;Z.offenesTor={};L.forEach(function(m){H.marotteAus(m)});
  L.forEach(function(m){var w=weg(Z.von,ziel,m.platz.id),g=m.g={w:w,s:0,da:w.l===0,T:tore(w),falt:null,klein:false,pack:H.folge(m.n,'nehmen')?0:null,aus:null,steht:0,gang:0};R.push(m);
   var f=['gehen'];if(g.pack!=null)f.push('nehmen');if(H.folge(m.n,'klein')&&g.T.length)f.push('klein','kleingehen');g.f=f});
  var F=FEST[Z.von==='bett'&&ziel==='stairs'?'wach':ziel],S=[];R.sort(function(a,b){return F?F.indexOf(a.platz.id)-F.indexOf(b.platz.id):a.g.w.l-b.g.w.l});
  R.forEach(function(m){for(var i=S.length;!F&&i>0;i--){var q=treff(m,S[i-1]);if(!q||q[0]>=q[1])break}S.splice(F?S.length:i,0,m)});R=S;
  R.forEach(function(m,i){m.g.vor=R.slice(0,i).map(function(v){return{m:v,q:treff(m,v)}})});Z.R=R;Z.bereit=false;
  var ich=Z;Promise.all(R.map(function(m){return Promise.all(m.g.f.map(function(f){return H.streif(m.n,f)}))})).then(function(){ich.bereit=true},function(){ich.bereit=true})}
 function suppe(){Z.art='essen';Z.t=0;Z.gegessen=H.tag();H.leute().forEach(function(m){H.marotteAus(m);m.t=0});sag('essen')}
 function angekommen(){Z.ort=Z.ziel;Z.art=Z.ort==='bett'?'schlaf':Z.ort==='stairs'?'platz':'halt';Z.t=0;Z.R.forEach(function(m){m.g=null;m.links=false;m.t=H.zf()*2;['nehmen','klein','kleingehen'].forEach(function(f){H.streifWeg(m,f)});if(Z.art!=='schlaf')H.streif(m.n,'spielen').catch(function(){})});Z.R=[];
  if(Z.art==='halt'){Z.besucht[Z.ort]=H.tag();M.besuche[Z.ort]=(M.besuche[Z.ort]|0)+1;Z.ohne++;Z.macht=false;if(Z.blick===Z.ort){Z.war=Z.ort;Z.blick=null}
   if(Z.ort==='benches'&&H.minute()>=SUPPE&&H.minute()<1020&&Z.gegessen!==H.tag())suppe();else sag('da',null,.7)}
  if(Z.art==='schlaf')sag('nacht')}

 // ── Leute: Lage und Tempo je Takt ──
 function menschen(){var V={},l=[];K().figuren().forEach(function(f){if(f.aus||f.x<-900||/^km4-/.test(f.id))return;var a=VOR[f.id],vx=a?f.x-a[0]:0,vy=a?f.fy-a[1]:0;if(Math.abs(vx)+Math.abs(vy)>40)vx=vy=0;V[f.id]=[f.x,f.fy];l.push([f.x,f.fy,vx,vy])});VOR=V;return l}
 function stoss(P,g,geht){var i,t;for(t=0;t<=7;t++){var q=stelle(g.w,g.s+(geht?t*SCHRITT:0));for(i=0;i<P.length;i++){var p=P[i];if(Math.abs(p[0]+p[2]*t-q[0])<15&&Math.abs(p[1]+p[3]*t-q[1])<6)return t}}return 99}
 function gehende(){return[root.L4KGRUBE,root.L4KKRAFT,root.L4KBAHN].map(function(X){return X&&X.leute&&X.leute()}).filter(Boolean)}
 // Kommt trotzdem einer in den Bogen, der mit dem Üben fertig ist und hinausgeht, wartet er kurz hinter der Band. Wer zum Üben geht, wird nie aufgehalten
 function hoeflich(){Z.R.forEach(function(b){var q=b.g.T[0];if(!q||b.g.da||!Z.offenesTor[q.t.id]||b.g.s<q.vor)return;gehende().forEach(function(L){for(var id in L){var m=L[id],w=m.weg&&m.weg[m.wi];if(!w||!m.sicht||!(m.z==='raus'||m.z==='weg'&&'soll'in m&&!m.soll)||Math.abs(m.x-q.t.x)>24)continue;var d=b.p.y-m.y;if(Math.abs(d)<34&&d*(w[1]-m.y)>0&&d*stelle(b.g.w,b.g.s)[3]>0)m.spaet=Math.max(m.spaet||0,.3)}})})}
 // Will in den nächsten Sekunden jemand durch diesen Bogen? Wege der Leute aus den drei Hallendateien
 function torFrei(t){if(Math.abs(K().kamera().x-t.x)>K().kamera().cw/K().kamera().z/2+60)return true;var D=(t.u-t.o+290)/TEMPO,frei=true,o=t.o-30,u=t.u+30;
  gehende().forEach(function(L){if(!frei)return;for(var id in L){var m=L[id];if(!m.weg||!m.weg[m.wi|0])continue;var a=m.x<0?m.weg[m.wi|0]:[m.x,m.y],x=a[0],y=a[1],z=m.spaet>0?m.spaet:0,v=m.tempoWeg||m.eile||100;
    if(Math.abs(x-t.x)<24&&y>o&&y<u){frei=false;return}for(var i=m.wi|0;i<m.weg.length&&z<D;i++){var w=m.weg[i];if(Math.abs(w[0]-t.x)<24&&Math.abs(x-t.x)<24&&Math.min(y,w[1])<u&&Math.max(y,w[1])>o){frei=false;return}z+=Math.hypot(w[0]-x,w[1]-y)/v;x=w[0];y=w[1]}}});
  var d=drill();if(d&&d.z!=='steht'&&d.weg)for(var i=d.wi|0,x=d.s.x,y=d.s.y;i<d.weg.length;i++){var w=d.weg[i],a=w.x!=null?w.x:w[0],b=w.y!=null?w.y:w[1];if(Math.abs(a-t.x)<24&&Math.min(y,b)<u&&Math.max(y,b)>o)return false;x=a;y=b}
  if(!frei)return false;var u0=H.uhrzeit(),e=(45-u0%45)/Math.max(.2,rate),s=H.uhr()-schichtAb;return(Math.floor(u0/45)!==slot?30-s:Math.max(e,30-s))>D}      // keller.js verteilt beim neuen Abschnitt, frühestens nach 30 s
 // Der Drillmeister bleibt stehen, solange die Band in einem Bogen steckt: Er geht ihr aus dem Weg, wo er kann
 function drill(){var X=root.L4KSZENEN,d=X&&X.drill&&X.drill();return d&&d.s?d:null}
 function drillWartet(){var d=drill();if(d&&d.z==='steht'&&d.t<1.5&&Z.R.some(function(m){var q=m.g.T[0];return q&&!m.g.da&&m.g.s>q.ein-90}))d.t=1.5}

 function schritte(){takt++;drillWartet();hoeflich();M.ticks++;var P=menschen(),R=Z.R,fertig=true;
  R.forEach(function(m,i){var g=m.g,gr=m.n==='gravius';if(g.aus!=null){if(g.aus>0){g.aus--;H.zeig(m,'nehmen',g.aus);fertig=false}return}
   if(g.da){H.zeig(m,'stehen',Math.floor(takt*.5)%H.folge(m.n,'stehen').b.length);return}fertig=false;
   // Pfeifen umklappen und wieder aufrichten
   if(g.falt){var n=H.folge(m.n,'klein').b.length;g.falt.k++;if(g.falt.k<n){H.zeig(m,'klein',g.falt.ein?g.falt.k:n-1-g.falt.k);return}g.klein=g.falt.ein;g.falt=null;if(!g.klein)M.durch++}
   var halt=false,q=g.T[0];
   if(q&&g.s>=q.vor&&g.s<q.aus){if(!Z.offenesTor[q.t.id]){if(torFrei(q.t)||(g.tor=(g.tor|0)+1)>45/JE)Z.offenesTor[q.t.id]=true;else{halt=true;M.tor++;if(g.tor===8)sag('warten')}}
    if(!halt&&g.s>=q.ein-SCHRITT&&!g.klein&&H.folge(m.n,'klein')){g.falt={k:-1,ein:true};if(gr)sag('bogen',null,.8);return}}
   if(q&&g.s>=q.aus){if(g.klein){g.falt={k:-1,ein:false};g.T.shift();sag('durch',null,.5);return}g.T.shift()}
   if(Z.von==='bett'&&!g.w.n.length&&R.slice(0,i).some(function(v){return!v.g.da}))halt=true;      // Ruptura rückt erst auf ihren Platz, wenn Thud vom Podest ist
   if(!halt)g.vor.forEach(function(v){var h=v.m.g,q=v.q;if(h.da||!q||q[0]-g.s<=0)return;if(q[0]-g.s-SCHRITT<q[1]-h.s+(BREIT[v.m.n]||[34,34])[1]+(BREIT[m.n]||[34,34])[0]+4)halt=true});
   if(!halt){var ge=stoss(P,g,true);if(ge<99){var st=stoss(P,g,false);if(st>ge||st===99){if((g.weicht=(g.weicht|0)+1)<6/JE){halt=true;M.warten++}else M.notgang++}}else g.weicht=0}
   if(halt){g.steht++;if(g.steht>7){if(g.klein)H.zeig(m,'klein',H.folge(m.n,'klein').b.length-1);else if(g.pack!=null)H.zeig(m,'nehmen',H.folge(m.n,'nehmen').b.length-1);else H.zeig(m,'stehen',Math.floor(takt*.5)%H.folge(m.n,'stehen').b.length)}return}
   g.steht=0;g.s=Math.min(g.w.l,g.s+SCHRITT);M.gelaufen+=SCHRITT;var p=stelle(g.w,g.s);setze(m,p[0],p[1]);if(Math.abs(p[2])>Math.abs(p[3])*.4)m.links=p[2]<0;
   var f=g.klein?'kleingehen':'gehen',F=H.folge(m.n,f).b.length;H.zeig(m,f,(takt+(m.n==='thud'?2:0))%F);
   if(g.s>=g.w.l){g.da=true;m.links=false;if(g.pack!=null)g.aus=H.folge(m.n,'nehmen').b.length}});
  // Schlag: sobald überhaupt einer geht
  if(takt%4===0&&R.some(function(m){return!m.g.da&&!m.g.steht&&!m.g.falt})){nr++;H.klang(nr)}
  if(takt%60===30)sag('marsch',null,.45);
  if(fertig)angekommen()}

 function laufe(dt){var u=H.uhrzeit();if(uLetzt!=null&&dt>0&&u>uLetzt){var r=(u-uLetzt)/dt;if(r<60)rate+=(r-rate)*Math.min(1,dt)}uLetzt=u;var W=H.leuteJeHalle();if(W!==SICHT){SICHT=W;schichtAb=H.uhr();slot=Math.floor(u/45)}
  if(!Z||!H.leute().length)return;schauen(dt);Z.t+=dt;var z,h;
  if(Z.art==='packen'){rest+=dt;while(rest>=JE){rest-=JE;Z.R.forEach(function(m){var g=m.g;if(g.pack!=null&&!g.da&&Z.bereit&&g.pack<H.folge(m.n,'nehmen').b.length)H.zeig(m,'nehmen',g.pack++)})}
   if(Z.bereit&&Z.R.every(function(m){return m.g.pack==null||m.g.da||m.g.pack>=H.folge(m.n,'nehmen').b.length})){Z.art='marsch';rest=0;Z.R.forEach(function(m){H.streifWeg(m,'spielen');H.streifWeg(m,'singen');H.streifWeg(m,'essen');H.streifWeg(m,'schlafen');H.streifWeg(m,'suppe')});sag('los',null,.8);VOR={};menschen()}return}
  if(Z.art==='marsch'){rest+=dt;while(rest>=JE&&Z.art==='marsch'){rest-=JE;schritte()}return}
  if(H.spielt()){Z.t=Math.min(Z.t,HALT-1.5);return}
  z=lage();
  if(Z.art==='essen'){if(Z.t>14&&z.minute>=0){Z.art='halt';Z.t=HALT-2;H.leute().forEach(function(m){['essen','suppe'].forEach(function(f){H.streifWeg(m,f)})})}return}
  h=wohin(z);if(Z.art==='halt'&&h==='benches'&&Z.ort===h&&hunger(z)){suppe();return}if(h===Z.ort||h==='stairs'&&Z.ort==='stairs')return;
  if(H.akt()&&Z.t<12)return;
  if(Z.art==='halt'){if(Z.t<HALT){if(!Z.macht&&Z.t>.8){Z.macht=true;var l=H.leute(),m=H.wahl(l);if(H.zuSehen())H.marotte(m)}return}
   if(!Z.fort&&soll(z)&&H.stueckKommt()&&Z.t<11)return;if(H.leute().some(function(m){return m.marotte})&&Z.t<HALT+3)return}
  else if(Z.art==='platz'&&Z.t<1.5)return;
  los(h)}
 function haelfte(){return H.tag()*2+(H.minute()>=720?1:0)}
 function soll(z){return Z.halb!==haelfte()&&(H.zuSehen()||(amMeisten(z)||Z.ohne>2)&&zeitFuerLied(z))}
 // Darf das fertige Stück jetzt beginnen?
 function darf(e,wunsch){if(!Z)return true;if(Z.art==='halt')return!Z.fort&&Z.t>.8&&(e.mann?e.mann.bereich===Z.ort:wunsch||soll(lage()));if(Z.art!=='platz')return false;return wunsch||H.minute()>=600&&wohin(lage())==='stairs'}
 function begonnen(){Z.halb=haelfte();Z.ohne=0}
 // true = dieses Bild stellt der Marsch, nicht der Stammplatz
 function bild(m){if(!Z)return false;if(Z.art==='packen'){if(m.g&&m.g.pack!=null&&!m.g.da)return true;return false}if(Z.art==='marsch')return true;var f=Z.art==='essen'?(m.n==='thud'&&m.t<3.1?'suppe':'essen'):Z.art==='schlaf'?'schlafen':null,F;if(!f)return false;F=H.folge(m.n,f);if(!F)return false;H.zeig(m,f,Math.floor(m.t*F.fps)%F.b.length);return true}
 function halle(){if(!Z)return'stairs';if(Z.art!=='marsch')return Z.ort==='bett'?'stairs':Z.ort;var m=Z.R[0],r=Z.ort;['stairs'].concat(HALLEN).forEach(function(h){var q=H.rect(h);if(m.p.x>=q.x&&m.p.x<q.x+q.w&&m.p.y>=q.y&&m.p.y<q.y+q.h+140)r=h});return r==='bett'?'stairs':r}
 return{auf:auf,takt:laufe,bild:bild,darf:darf,begonnen:begonnen,mess:M,ort:halle,
  lage:function(){return!Z?'platz':Z.art==='packen'?'marsch':Z.art},daheim:function(){return!Z||Z.art==='platz'&&Z.ort==='stairs'},
  fort:function(){Z.bann=Z.ort;Z.fort=true;Z.t=HALT;Z.blick=null},
  _stelle:function(ort){Z.art=ort==='bett'?'schlaf':ort==='stairs'?'platz':'halt';Z.ort=ort;Z.t=0;stelleAlle(ort)},_los:los,
  stand:function(){return Z&&{art:Z.art,ort:Z.ort,ziel:Z.ziel,besucht:Object.assign({},Z.besucht),gegessen:Z.gegessen,blick:Z.blick,t:Z.t,reihe:Z.R.map(function(m){return m.n})}}}}

root.L4KELLERWEG={KNOTEN:KNOTEN,KANTEN:KANTEN,ORTE:ORTE,HALLEN:HALLEN,TORE:TORE,TEMPO:TEMPO,JE:JE,BPM:BPM,SCHRITT:SCHRITT,FEST:FEST,weg:weg,laenge:laenge,stelle:stelle,tore:tore,wohin:wohin,wo:wo,klang:klang,neu:neu};
})(typeof self!=='undefined'?self:this);
