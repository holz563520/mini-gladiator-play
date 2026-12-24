// WAS DIE DATEI TUT: Spielfeld 4.0, Phase BD „The Skeleton Crew“ (BARDE_FAHRPLAN.md, Schritt BD20): die neuen Instrumente in den Händen der drei. self.L4BARDEHAENDE, reine Darstellung.
// · L4BARDETRIO.spielt({T:'drehleier'|'leier', G:'rahmentrommel', D:'floete'}) wechselt die Instrumente (seit BD21 auch T:'fidel', G:'maultrommel', D:'dudelsack'), spielt() stellt alles zurück; wer nicht genannt ist, nimmt sein gewohntes Instrument. Die Namen stehen in
//   barde/melodien.json unter band.spieler. Antwort: Promise, true sobald alle fertig sind, false, wenn ein Bild fehlt (dann bleibt das alte Instrument in der Hand). ersatz() (Tuch) läuft von selbst mit, und wer nur L4BARDETRIO.ersatz({drehleier:true, …}) ruft, bekommt denselben Wechsel.
// · Haltungen, Mund und Schlag bleiben wie bisher (L4BARDE und L4BARDETRIO); hier wechselt nur der Bildbogen. Dormius bläst in „spielen“, in „singen“ hält er die Flöte in der Hand.
// · Handgriff (1,1 s, die drei leicht versetzt): altes Instrument hinlegen, zum Tuch greifen, mit dem neuen hochkommen. Solange lehnt die Laute am Pfahl, steht der Kessel auf dem Platz der Trommel und die Harfe
//   rechts hinter Gluttonius. Kommt mittendrin ein neuer Wunsch, macht er den Griff fertig und wechselt dann noch einmal.
// · Bildbögen barde-haende-<instrument>.png und barde-haende-ablage.png (tools/bd-haende-bild.cjs bogen, Lagen in barde-haende.json) werden erst geladen, wenn sie gebraucht werden (lade() holt sie vorab, ohne zu
//   wechseln), und 90 s nach dem Zurücklegen wieder freigegeben. Je Bild kommt nichts dazu: weiter ein drawImage je Figur, nur während des Griffs zwei kleine Bilder.
// Nichts im Spielstand. Notausschalter ?bd20=0 (dann verschwindet wie in BD15 nur das Instrument vom Tuch), ?bd11=0, ?bd3=0, ?bd=0.
(function(root){
'use strict';
var WER={drehleier:'T',leier:'T',rahmentrommel:'G',floete:'D',fidel:'T',maultrommel:'G',dudelsack:'D'},FIG=['T','G','D'],ZEITEN={ab:300,nimm:500,liegt:520,hoch:760,ende:1100},VERSATZ={T:0,G:150,D:300},FREI=90000;
// Wohin das gewohnte Instrument kommt (Mitte unten, Reihenfolge fy), wo es vorher in der Hand war (Mitte), wohin die Hand zum Tuch reicht und die Mitte jedes Instruments auf dem Tuch
var ABLAGE={T:{x:890,y:1491,fy:1489.5},G:{x:907,y:1513.5,fy:1515.5},D:{x:923,y:1483,fy:1482.5}},HAND={T:{x:872,y:1467},G:{x:904,y:1487},D:{x:916,y:1457}},GRIFF={T:{x:887,y:1482},G:{x:900,y:1492},D:{x:916,y:1467}};
var TUCH={drehleier:{x:898,y:1508},leier:{x:887.5,y:1506},rahmentrommel:{x:907.5,y:1506.5},floete:{x:899,y:1513},fidel:{x:887,y:1512.5},maultrommel:{x:909,y:1513.5},dudelsack:{x:897,y:1504}};
function wunsch(w){var o={T:null,G:null,D:null};if(w)FIG.forEach(function(k){if(WER.hasOwnProperty(w[k])&&WER[w[k]]===k)o[k]=w[k]});return o}
// {drehleier:true, …} vom Tuch genommen → wer es spielt
function vomTuch(w){var o={};for(var n in WER)if(w&&w[n]&&!o[WER[n]])o[WER[n]]=n;return o}
// Bild der Reihe „greifen“ nach u ms: 0 mit dem gewohnten Instrument, 1 leere Hände, 2 mit dem neuen
function griffBild(u,von,zu){return u<ZEITEN.ab?(von?2:0):u<ZEITEN.hoch?1:zu?2:0}
if(typeof module!=='undefined'&&module.exports){module.exports={WER:WER,ZEITEN:ZEITEN,VERSATZ:VERSATZ,ABLAGE:ABLAGE,TUCH:TUCH,wunsch:wunsch,vomTuch:vomTuch,griffBild:griffBild};return}
var L4=root.L4,LOC=root.location&&root.location.search||'';if(!L4||!L4.MV||/[?&](bd|bd3|bd11|bd20)=0(?![0-9])/.test(LOC))return;
var D=root.document,SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',Q=V?'?v='+V:'';
var DATEN=null,BL={},LADT={},ABL=null,WEG={},WARTEN=[],FLUG=false,UHR=0,MESS={fehler:'',geladen:0,bytes:0},S={};
FIG.forEach(function(k){S[k]={ist:null,soll:null,ab:0,w:null,seit:0}});
function trio(){return root.L4BARDETRIO}
function figur(k){return k==='T'?root.L4BARDE:trio()[k]}
function jetzt(){return trio().jetzt()}
// ── Laden, erst bei Bedarf ──
function einmal(n,f){return LADT[n]||(LADT[n]=f().catch(function(e){delete LADT[n];throw e}))}
function blatt(n){return new Promise(function(ok,nein){var im=new root.Image();im.onload=function(){var c=L4._leinwand(im.width,im.height);c.getContext('2d').drawImage(im,0,0);MESS.geladen++;MESS.bytes+=c.width*c.height*4;ok(c)};im.onerror=function(){nein(Error(n))};im.src=BASIS+n+Q})}
function grundlage(){return einmal('grund',function(){return Promise.all([root.fetch(BASIS+'barde-haende.json'+Q).then(function(r){if(!r.ok)throw Error('barde-haende.json '+r.status);return r.json()}),blatt('barde-haende-ablage.png')]).then(function(a){DATEN=a[0];ABL={};
 FIG.forEach(function(k){var r=DATEN.ablage[k],c=L4._leinwand(r[2],r[3]);c.getContext('2d').drawImage(a[1],-r[0],-r[1]);ABL[k]=c})})})}
function holen(n){return grundlage().then(function(){return einmal(n,function(){return blatt('barde-haende-'+n+'.png').then(function(c){BL[n]=Object.assign({bogen:c},DATEN.blatt[n])})})})}
function lade(w){var o=wunsch(w);return Promise.all([root.L4BARDE.bereit,trio().bereit].concat(FIG.filter(function(k){return o[k]}).map(function(k){S[k].seit=root.performance.now();return holen(o[k])}))).then(function(){return true},function(){return false})}
function aufraeumen(){for(var n in BL){var s=S[WER[n]];if(s.ist!==n&&s.soll!==n&&!(s.w&&(s.w.von===n||s.w.zu===n))&&root.performance.now()-s.seit>=FREI-500){MESS.bytes-=BL[n].bogen.width*BL[n].bogen.height*4;delete BL[n];delete LADT[n]}}}
// ── Daneben legen und zurück aufs Tuch ──
function ablegen(k,hin){var id='bd20-'+k,a=ABLAGE[k],c=ABL[k];if(!hin){L4.entferne(id);return}L4.bild({id:id,x:a.x-c.width/4,y:a.y-c.height/2,w:c.width/2,h:c.height/2,fy:a.fy,img:c})}
function tuch(n,weg){if(weg)WEG[n]=true;else delete WEG[n];trio()._tuch(WEG)}
// ── Der Griff ── tick treibt eine Figur weiter und gibt das Bild der Reihe „greifen“ zurück oder null. Jede Stufe läuft genau einmal, auch wenn dazwischen niemand hingesehen hat
function tick(k,t){var s=S[k],w=s.w,u;
 if(!w){if(s.ist===s.soll||s.soll&&!BL[s.soll])return null;w=s.w={t:Math.max(t,s.ab),von:s.ist,zu:s.soll,p:0};flugAn()}
 u=t-w.t;if(u<-5000)u=ZEITEN.ende;if(u<0)return null;
 if(w.p<1){w.p=1;figur(k).haende(BL[w.von||w.zu])}
 if(w.p<2&&u>=ZEITEN.ab){w.p=2;if(w.zu)figur(k).haende(BL[w.zu])}
 if(w.p<3&&u>=ZEITEN.nimm){w.p=3;if(w.zu)tuch(w.zu,true);else ablegen(k,false)}
 if(w.p<4&&u>=ZEITEN.liegt){w.p=4;if(w.von)tuch(w.von,false);else ablegen(k,true)}
 if(u<ZEITEN.ende)return griffBild(u,w.von,w.zu);
 s.ist=w.zu;s.w=null;s.seit=root.performance.now();if(!s.ist)figur(k).haende(null);if(w.von)root.setTimeout(aufraeumen,FREI);fertig();return tick(k,t)}
function ruhig(){return FIG.every(function(k){return!S[k].w&&S[k].ist===S[k].soll})}
function fertig(){if(!ruhig())return;if(FLUG){FLUG=false;L4.entferne('bd20-griff')}L4.neuZeichnen();WARTEN.splice(0).forEach(function(f){f(true)})}
// Außer Sicht malt niemand: dann bringt eine langsame Uhr den Wechsel zu Ende
function nachsehen(){UHR=0;var t=jetzt();FIG.forEach(function(k){tick(k,t)});if(!ruhig())stelle()}
function stelle(){if(!UHR)UHR=root.setTimeout(nachsehen,400)}
// Was gerade zwischen Hand und Boden unterwegs ist, liegt über allem
function fliegt(g,img,a,b,v,dx,dy,w,h){v=v<0?0:v>1?1:v;v=v*v*(3-2*v);g.drawImage(img,Math.round((a.x+(b.x-a.x)*v-dx)*2)/2,Math.round((a.y+(b.y-a.y)*v-Math.sin(v*3.1416)*5-dy)*2)/2,w,h)}
function altes(g,k,v){var c=ABL[k],a=ABLAGE[k];fliegt(g,c,HAND[k],{x:a.x,y:a.y-c.height/4},v,c.width/4,c.height/4,c.width/2,c.height/2)}
function neues(g,k,n,v){var A=trio(),p=TUCH[n];fliegt(g,A.ersatzBild(n),p,GRIFF[k],v,p.x-A.TUCH.x,p.y-A.TUCH.y,A.TUCH.w,A.TUCH.h)}
function flugMalen(g){var t=jetzt(),Z=ZEITEN;for(var i=0;i<3;i++){var k=FIG[i],w=S[k].w;if(!w)continue;var u=t-w.t;
 if(u>=Z.ab&&u<Z.liegt){var a=(u-Z.ab)/(Z.liegt-Z.ab);if(w.von)neues(g,k,w.von,1-a);else altes(g,k,a)}
 if(u>=Z.nimm&&u<Z.hoch){var b=(u-Z.nimm)/(Z.hoch-Z.nimm);if(w.zu)neues(g,k,w.zu,b);else altes(g,k,1-b)}}}
function flugAn(){if(FLUG)return;FLUG=true;L4.leben({id:'bd20-griff',ebene:'oben',fps:30,rect:{x:855,y:1436,w:82,h:82},male:flugMalen})}
function spielt(w){var o=ALT=wunsch(w),t;return lade(o).then(function(ok){
 if(!ok){MESS.fehler='Bildbogen fehlt';if(root.console)console.warn('BD20 Hände: Bildbogen fehlt, die alten Instrumente bleiben');return false}
 if(ALT!==o)return new Promise(function(f){if(ruhig())f(true);else WARTEN.push(f)});      // inzwischen gilt ein neuerer Wunsch
 t=jetzt();FIG.forEach(function(k){S[k].soll=o[k];S[k].ab=t+VERSATZ[k]});
 return new Promise(function(f){if(ruhig())return f(true);WARTEN.push(f);FIG.forEach(function(k){tick(k,t)});stelle();L4.neuZeichnen()})})}
var ALT=null;
// L4BARDETRIO.ersatz(…) landet hier; derselbe Wunsch noch einmal kostet nichts
function ausTuch(w){var o=wunsch(vomTuch(w));if(ALT?FIG.every(function(k){return ALT[k]===o[k]}):FIG.every(function(k){return!o[k]}))return;spielt(o)}
root.L4BARDEHAENDE={spielt:spielt,ausTuch:ausTuch,lade:lade,griff:tick,mess:MESS,lage:function(){return{T:S.T.ist,G:S.G.ist,D:S.D.ist,wechselt:!ruhig(),geladen:Object.keys(BL)}}};
})(typeof self!=='undefined'?self:this);
