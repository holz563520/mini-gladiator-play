// WAS DIE DATEI TUT: FS31 (NATUERLICH_FAHRPLAN.md): der von einer Waffe Getroffene. Schnitt, Stich, Wucht, Pfeil und Schildstoß wirken verschieden, je Körperstelle, Stärke nach dem wirklichen Schaden, Stufe 1 bis 10. Nur Bild, nur im Kampffenster mit ?fs=1, aus mit ?fs31=0.
// Schnitt: dreht sich mit der Klinge weg, die Hüfte springt zurück · Stich: zuckt um das Eisen zusammen, klappt darüber · Wucht: wird weggestoßen, rudert, taumelt zurück, geht in die Knie · Pfeil: kurzer Ruck, schaut an sich herunter · Schildstoß: der ganze Mann fliegt zurück, die Arme voraus
// Arm: wird weggerissen und hängt, die Waffe sinkt · Bein: das Knie knickt ein, Wucht schlägt es weg · Fuß: er zieht ihn hoch · von hinten: Hohlkreuz, stolpert nach vorn.
// Griff an die Wunde: nur mit freier Hand (bei Zweihändern erst, wenn es schlimm ist), nur wenn die Rüstung nicht gehalten hat. Der Könner greift erst bei schweren Wunden hin und steht schneller wieder in der Wache.
// Rüstung dämpft doppelt: Der Schaden aus dem Kampf ist schon kleiner, und hält sie, bleibt von Klinge und Spitze nur der Stoß (dumpf).
// Gerechnet wird gegen die Wache, die gerade gilt (basis): gleich welche Waffe und welcher Schild. Neue Waffen (FS21, FS22, FS24, FS26) brauchen hier nichts zu tun, sie melden nur ihre Wache mit Rang 0 an.
// Faust gegen bloße Hände bleibt in faust-treffer.js (FS8). Schlägt er selbst gerade zu, zuckt nur der Körper (zucken), Hand und Ziel bleiben. Blut malt weiter der Kampf. Liest nur: kein Kampfzufall, kein Spielstand, keine Merker am Kämpfer.
// FS58 (Nacharbeit, aus mit ?fs58=0): Bricht der Kampf seinen eigenen Schlag ab, antwortet er sofort ganz, die Waffe sackt ihm weg (abbruch); springt er dabei zurück, gibt der Oberkörper trotzdem nach (zucken). Steckende Pfeile zeigen dorthin, woher sie kamen (pfeil, gerufen aus arena.js).
(()=>{
const M=window.MG,N=M&&M.natur,AN58=!window.FS58AUS;if(!N||!N.kern||N.wunde)return;const{kurve,zug,spitze}=N.kern;
const kl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)},TEMPO=()=>M.combatStepRate||1.12;
const OHNE={s:5/9,getroffen:.95,rudern:.3,blick:.7},regler=l=>N.koennen?N.koennen.regler(l):OHNE,stufe=z=>z.koennen?z.koennen.eigen:6;

// ══════ Antworten ══════ [ms nach dem Treffer, Abweichung von der Wache]. m = Waffenhand, o = andere Hand, s über 0 = vordere Schulter weicht zurück, g = Griff an die Wunde (0 bis 1), um wie in kern.js
// Beim Arm ist m der getroffene Arm, beim Bein r das getroffene Bein; ist es das andere, wird getauscht (forme)
const D=o=>Object.assign({t:0,l:0,n:0,x:0,r:[0,0,0],f:[0,0,0],m:[0,0],o:[0,0],k:[0,0,0],w:0,s:0,um:0,g:0},o),NULL=D({});
const ANTWORT={
 'schnitt-kopf':{name:'Schnitt am Kopf: Gesicht weggerissen',kopf:1,K:[[0,NULL],
  [42,D({t:1,l:-3,n:-.04,x:-1,k:[-.12,-4.6,0],um:.7,s:5,m:[-3,2],w:-.1})],
  [135,D({t:3,l:-6,n:-.1,x:-4,k:[.24,-4,2.4],um:.7,s:9,m:[-6,5],o:[4,-9],w:-.2,r:[2,-2,-.15],f:[-4,0,0]})],
  [310,D({t:5,l:3,n:.04,x:-4.5,k:[.26,1,2.6],um:.1,s:5,m:[-6,8],g:1,w:.15,f:[-4,0,.05]})],
  [600,D({t:4,l:3.5,n:.035,x:-3,k:[.17,1,2],s:2,m:[-4,6],g:1,w:.1,f:[-3,0,.05]})],[900,NULL]]},
 'schnitt-rumpf':{name:'Schnitt über die Brust: dreht sich weg',K:[[0,NULL],
  [45,D({t:1,l:-2,n:-.03,x:-2.5,k:[.12,2,1],s:8,m:[-5,1],o:[2,-3],w:-.1})],
  [150,D({t:3.5,l:-5,n:-.08,x:-6,k:[.2,1.4,2],s:13,m:[-11,7],o:[5,-8],w:-.25,r:[1,-1.6,-.12],f:[-5,0,0]})],
  [330,D({t:6,l:5,n:.06,x:-5.5,k:[.24,1.6,3],s:7,m:[-8,9],g:1,w:.2,f:[-5,0,.15]})],
  [640,D({t:5,l:6,n:.05,x:-4,k:[.16,1.4,2.4],s:3,m:[-5,6],g:1,w:.15,f:[-4,0,.1]})],[960,NULL]]},
 'schnitt-bauch':{name:'Schnitt am Bauch: die Hüfte springt zurück',K:[[0,NULL],
  [45,D({t:1,l:5,n:.05,x:-5,k:[.1,2,1],m:[2,1],o:[3,-1]})],
  [150,D({t:3,l:9,n:.12,x:-10.5,k:[-.08,2,1.6],s:6,m:[4,3],o:[6,-6],w:-.15,r:[-3,-1.6,0],f:[-7,0,.05]})],
  [340,D({t:8,l:11,n:.13,x:-9.5,k:[.24,2.4,3.6],s:3,m:[-6,7],g:1,w:.2,f:[-7,0,.22]})],
  [700,D({t:7,l:9,n:.1,x:-7,k:[.18,2,3],m:[-4,6],g:1,w:.15,f:[-5,0,.15]})],[1080,NULL]]},
 'stich-kopf':{name:'Stich oder Pfeil in Kopf und Hals: zuckt zurück',kopf:1,K:[[0,NULL],
  [36,D({t:.5,l:-4,n:-.07,x:-1,k:[-.36,-5.6,0],m:[-2,-1],o:[-1,-2]})],
  [115,D({t:1.5,l:-8,n:-.13,x:-4,k:[-.2,-4,0],s:4,m:[-4,-4],o:[2,-9],w:-.2,r:[2,-2.2,-.12],f:[-4,0,0]})],
  [290,D({t:4.5,l:1,n:0,x:-5,k:[.22,0,2.2],s:4,m:[-5,6],g:1,w:.15,f:[-4,0,.05]})],
  [620,D({t:4,l:3,n:.02,x:-3.4,k:[.15,.6,1.8],m:[-4,5],g:1,w:.1,f:[-3,0,.05]})],[930,NULL]]},
 'stich-rumpf':{name:'Stich in die Brust: zuckt um die Klinge zusammen',K:[[0,NULL],
  [36,D({t:1.4,l:1,n:.01,x:-3,k:[.24,3,2],m:[-3,2],o:[-1,-1]})],
  [115,D({t:3.4,l:-3,n:-.05,x:-7,k:[.1,2,2.4],s:9,m:[-8,1],o:[5,-8],w:-.15,f:[-4,0,0]})],
  [280,D({t:8,l:7,n:.07,x:-6.5,k:[.28,2,3.6],s:5,m:[-8,9],g:1,w:.25,f:[-5,0,.15]})],
  [640,D({t:7,l:7,n:.06,x:-5,k:[.2,1.6,3],s:2,m:[-6,7],g:1,w:.2,f:[-4,0,.1]})],[980,NULL]]},
 'stich-bauch':{name:'Stich in den Bauch: klappt über die Klinge',K:[[0,NULL],
  [40,D({t:1.5,l:6,n:.06,x:-3,k:[.15,2.6,1.6],m:[1,2],o:[2,0]})],
  [130,D({t:5,l:13,n:.15,x:-6,k:[.02,3,3],s:6,m:[3,5],o:[5,-6],f:[-2,0,.15]})],
  [310,D({t:11,l:14,n:.16,x:-8.5,k:[.28,3,4.2],s:3,m:[-5,9],g:1,w:.25,f:[-5,0,.35]})],
  [720,D({t:9.5,l:11,n:.12,x:-7,k:[.2,2.4,3.4],m:[-4,7],g:1,w:.2,f:[-5,0,.28]})],[1150,NULL]]},
 'wucht-kopf':{name:'Wucht an den Kopf: weggerissen, benommen',kopf:1,arme:1,K:[[0,NULL],
  [45,D({t:0,l:-6,n:-.1,x:-2,k:[-.5,-6,.5],um:.3,m:[-1,-3],o:[-3,-2]})],
  [160,D({t:4,l:-13,n:-.22,x:-7,k:[-.24,-5,1.4],m:[2,-11],o:[-15,-9],w:-.4,r:[4,-5,-.35],f:[-4,0,0]})],
  [330,D({t:9,l:-6,n:-.1,x:-10,k:[.1,-2,2],m:[0,5],o:[-13,-2],w:.1,f:[-10,0,0],r:[-5,-1,0]})],
  [570,D({t:11,l:4,n:.05,x:-9.5,k:[.27,2,3.6],m:[-4,11],o:[-8,8],w:.35,f:[-9,0,.12],r:[-5,0,0]})],
  [880,D({t:6.5,l:4,n:.035,x:-5,k:[.17,1,2.4],m:[-3,7],o:[-4,5],w:.2,f:[-5,0,.08],r:[-2,0,0]})],[1280,NULL]]},
 'wucht-rumpf':{name:'Wucht auf die Brust: taumelt zurück',arme:1,K:[[0,NULL],
  [45,D({t:.6,l:-1,n:-.02,x:-6,k:[.26,4,2.6],m:[3,-2],o:[3,-2]})],
  [145,D({t:3,l:-8,n:-.13,x:-11,k:[.06,2,1.8],m:[4,-8],o:[-6,-7],w:-.3,r:[5,-5,-.32],f:[-9,0,0]})],
  [310,D({t:7,l:-3,n:-.05,x:-12.5,k:[.04,0,2],m:[0,3],o:[-8,0],w:.1,r:[-6,-1,0],f:[-15,0,0]})],
  [540,D({t:8,l:6,n:.06,x:-9.5,k:[.18,1.4,2.8],m:[-4,7],o:[-4,5],w:.2,r:[-5,0,0],f:[-10,0,.12]})],[920,NULL]]},
 'wucht-bauch':{name:'Wucht in den Bauch: die Luft ist weg',K:[[0,NULL],
  [50,D({t:3,l:7,n:.07,x:-5,k:[.16,3,2],m:[2,2],o:[3,0]})],
  [170,D({t:9,l:14,n:.18,x:-10,k:[.22,3,4],s:6,m:[-2,6],o:[5,-6],f:[-7,0,.25],r:[-2,-1.8,0]})],
  [400,D({t:12.5,l:14,n:.16,x:-10,k:[.28,3,4.6],s:3,m:[-6,9],g:1,w:.25,f:[-7,0,.38],r:[-2,0,0]})],
  [780,D({t:10,l:11,n:.11,x:-7.5,k:[.2,2.4,3.6],m:[-4,7],g:1,w:.2,f:[-6,0,.28]})],[1230,NULL]]},
 'pfeil-rumpf':{name:'Pfeil in Brust und Bauch: Ruck, schaut an sich herunter',K:[[0,NULL],
  [30,D({t:.6,l:-3,n:-.05,x:-2.6,k:[.2,2.5,1.5],s:5,m:[-2,0],o:[0,-2]})],
  [110,D({t:1.6,l:-4.5,n:-.07,x:-4.5,k:[-.12,-1,.4],s:9,m:[-4,-3],o:[4,-9],w:-.12,f:[-4,0,0]})],
  [290,D({t:3.4,l:3,n:.02,x:-4,k:[.36,2,2.6],s:4,m:[-5,5],g:1,w:.15,f:[-3,0,.05]})],
  [640,D({t:3.6,l:3.5,n:.03,x:-3.4,k:[.33,2,2.6],s:2,m:[-4,5],g:1,w:.12,f:[-3,0,.05]})],[930,NULL]]},
 'schulter-scharf':{name:'Klinge oder Pfeil in die Schulter: sie reißt zurück, der Arm hängt',haengt:.75,K:[[0,NULL],
  [42,D({t:.5,l:-2,n:-.03,x:-2,k:[.12,-1,1],s:10,m:[-6,3]})],
  [145,D({t:3,l:-4.5,n:-.06,x:-5,k:[.22,0,2],s:13,m:[-8,9],o:[4,-8],r:[1,-1.4,-.1],f:[-4,0,0]})],
  [360,D({t:5.5,l:3,n:.03,x:-3.8,k:[.24,1,2.8],s:8,m:[-3,8],g:1,f:[-3,0,.1]})],
  [720,D({t:4,l:3,n:.02,x:-2.4,k:[.16,.8,2],s:3,m:[-2,4],g:1,f:[-2,0,.05]})],[1080,NULL]]},
 'schulter-wucht':{name:'Wucht auf die Schulter: in die Knie, der Arm hängt',haengt:.9,K:[[0,NULL],
  [50,D({t:7.5,l:1,n:.01,x:-1.6,k:[.14,1,3],s:8,m:[-3,7]})],
  [155,D({t:12.5,l:4,n:.05,x:-4,k:[.24,1,4.4],s:12,m:[-5,10],o:[2,-5],r:[1,0,0],f:[-4,0,.32]})],
  [360,D({t:9.5,l:5,n:.05,x:-4,k:[.2,1.2,3.2],s:7,m:[-3,8],g:1,f:[-4,0,.2]})],
  [720,D({t:5.5,l:4,n:.03,x:-2.6,k:[.14,1,2],s:3,m:[-1,4],g:1,f:[-2,0,.1]})],[1080,NULL]]},
 'arm-scharf':{name:'Klinge oder Pfeil in den Arm: zuckt weg, der Arm hängt',haengt:1,K:[[0,NULL],
  [40,D({t:.6,l:-1,n:-.01,x:-1,k:[.08,-.6,.6],s:4,m:[-7,-4]})],
  [130,D({t:2,l:-3.5,n:-.05,x:-3.5,k:[.2,-1,1.6],s:10,m:[-12,3],o:[5,-8],r:[1,-1.2,-.08],f:[-3,0,0]})],
  [330,D({t:4.2,l:3,n:.025,x:-3,k:[.27,.8,2.6],s:6,m:[-2,3],g:1,f:[-3,0,.08]})],
  [680,D({t:3.4,l:3,n:.02,x:-2,k:[.2,.8,2],s:3,m:[0,1],g:1,f:[-2,0,.05]})],[980,NULL]]},
 'arm-wucht':{name:'Wucht auf den Arm: weggeschlagen, taub',haengt:1,K:[[0,NULL],
  [45,D({t:1.4,l:0,n:0,x:-1.6,k:[.06,-.4,1],s:7,m:[-9,7]})],
  [140,D({t:3.4,l:-3,n:-.05,x:-4.4,k:[.16,0,1.8],s:12,m:[-15,8],o:[3,-6],r:[1,-1.4,-.1],f:[-4,0,0]})],
  [340,D({t:5,l:4,n:.035,x:-3.4,k:[.24,1,2.8],s:6,m:[-3,4],g:.9,f:[-3,0,.1]})],
  [700,D({t:3.6,l:3,n:.02,x:-2,k:[.16,.8,2],s:2,m:[0,1],g:.8,f:[-2,0,.05]})],[1020,NULL]]},
 'bein-scharf':{name:'Klinge oder Pfeil ins Bein: das Knie knickt ein',bein:1,K:[[0,NULL],
  [50,D({t:6,l:3,n:.035,x:.6,k:[.08,1,1.8],m:[2,2],o:[-1,-2]})],
  [155,D({t:12.5,l:7,n:.085,x:1,k:[.12,1.6,3.4],s:4,m:[3,5],o:[-5,-6],w:.1,r:[-2,-1.6,.2],f:[-1,0,.18]})],
  [390,D({t:10.5,l:7,n:.06,x:-1.6,k:[.22,1.6,3.2],s:4,m:[-1,6],g:.9,w:.15,r:[-3.5,0,.1],f:[-1,0,.2]})],
  [730,D({t:6,l:4.5,n:.035,x:-2.2,k:[.12,1,2],m:[-1,4],g:.6,w:.1,r:[-3,0,.08],f:[0,0,.1]})],[1080,NULL]]},
 'bein-wucht':{name:'Wucht ans Bein: weggeschlagen',bein:1,arme:1,K:[[0,NULL],
  [55,D({t:5,l:3,n:.05,x:1.5,k:[.06,1,1.6],m:[3,-2],o:[-3,-4],r:[-8,-3.5,.25]})],
  [165,D({t:13.5,l:8,n:.12,x:2,k:[-.02,1.6,3],m:[6,-5],o:[-11,-9],w:-.15,r:[-9,-1.6,.3],f:[0,0,.1]})],
  [370,D({t:12,l:7,n:.07,x:-1.5,k:[.18,1.6,3.4],m:[1,6],o:[-5,3],w:.15,r:[-7,0,.12],f:[-1,0,.2]})],
  [720,D({t:6.5,l:4.5,n:.035,x:-2.4,k:[.12,1,2],m:[-1,4],o:[-2,2],w:.1,r:[-4,0,.08],f:[0,0,.1]})],[1100,NULL]]},
 fuss:{name:'in den Fuß: zieht ihn hoch',bein:1,K:[[0,NULL],
  [55,D({t:1.5,l:2,n:.02,x:-.6,k:[.16,1,1.6],m:[1,-1],o:[1,-2],r:[-2,-5,-.2]})],
  [170,D({t:3,l:-2,n:-.05,x:-4,k:[.2,.6,1.8],m:[2,-5],o:[-6,-7],w:-.15,r:[-5,-9,-.15]})],
  [350,D({t:4.5,l:3,n:.02,x:-4,k:[.24,1.4,2.4],m:[-1,3],o:[-3,1],r:[-4.5,-5.5,.1],f:[-1,0,.1]})],
  [560,D({t:4.5,l:3.5,n:.03,x:-3,k:[.14,1,1.8],m:[-1,3],r:[-3,0,.15]})],[860,NULL]]},
 ruecken:{name:'von hinten: Hohlkreuz, stolpert nach vorn',arme:1,K:[[0,NULL],
  [45,D({t:0,l:6,n:.05,x:4,k:[-.32,-3,-.6],m:[1,-5],o:[-6,-5]})],
  [150,D({t:2,l:8,n:.1,x:7.5,k:[-.32,-3,0],s:-6,m:[3,-9],o:[-12,-6],w:-.35,r:[6,-1.5,0],f:[2,0,.3]})],
  [350,D({t:7,l:8,n:.08,x:6,k:[.1,1,2.4],m:[-2,4],o:[-6,3],w:.1,r:[6,0,0],f:[3,0,.3]})],
  [600,D({t:5,l:5,n:.04,x:3,k:[.1,.8,1.8],m:[-2,4],o:[-3,3],r:[3,0,0],f:[1,0,.1]})],[900,NULL]]},
 schildstoss:{name:'Schildstoß: der ganze Mann fliegt zurück',arme:1,K:[[0,NULL],
  [45,D({t:.4,l:-1,n:-.02,x:-5.5,k:[.32,4,2.8],m:[1,-2],o:[1,-3]})],
  [135,D({t:2,l:-9.5,n:-.16,x:-10.5,k:[.04,1,1],m:[5,-12],o:[-9,-12],w:-.45,r:[4,-6.5,-.42],f:[-10,0,0]})],
  [300,D({t:6.5,l:-6,n:-.09,x:-13.5,k:[-.04,-2,1.2],m:[2,-3],o:[-14,-5],w:-.1,r:[-8,-1,0],f:[-17,0,0]})],
  [520,D({t:9,l:5,n:.055,x:-10.5,k:[.18,1.4,3],m:[-3,6],o:[-6,4],w:.2,r:[-6,0,0],f:[-11,0,.12]})],[880,NULL]]}};
const KOPF={head:1,neck:1},ARM=/^([rl])(ua|fa|h)$/,SCHULTER=/^([rl])s$/,BEIN=/^([lr])(t|sh|f)$/;

// ══════ Womit, wohin, wie stark? ══════
const STUMPF={club:1,mace:1,hammer:1,fist:1,kick:1,net:1},SPITZ={spear:1,trident:1,javelin:1};
function klasse(T){const w=T.waffe;if(w==='shieldBash')return'stoss';if(STUMPF[w])return'wucht';if(T.fern)return w==='throwaxe'?'schnitt':'pfeil';if(SPITZ[w])return'stich';return T.art==='thrust'?/axe/.test(w)?'wucht':'stich':'schnitt'}
// Hält die Rüstung, bleibt nur der Stoß. schutz = Schutz an der Stelle, Schaden = was danach noch ankam
const dumpf=(d,schutz)=>schutz>8&&d<schutz*.6;
// Eine Waffe macht im echten Kampf 1 bis 35 Schaden, meist 4 bis 15. Wer davon taumelt, ist schwer getroffen
const staerke=(d,taumelt,hart)=>Math.max(taumelt?1.12:0,(.36+.92*(1-Math.exp(-(d||0)/9))+kl((d||0)/110,0,.3))*(hart?.88:1));
function art(kl0,p,hinten){const w=kl0==='wucht'||kl0==='stoss';let q;if(q=BEIN.exec(p))return q[2]==='f'?'fuss':w?'bein-wucht':'bein-scharf';if(ARM.test(p))return w?'arm-wucht':'arm-scharf';if(hinten)return'ruecken';if(SCHULTER.test(p)&&kl0!=='stoss')return w?'schulter-wucht':'schulter-scharf';
 if(KOPF[p])return w?'wucht-kopf':kl0==='schnitt'?'schnitt-kopf':'stich-kopf';if(kl0==='stoss')return'schildstoss';if(kl0==='pfeil')return'pfeil-rumpf';return kl0+(p==='belly'?'-bauch':'-rumpf')}

// ══════ Für Stufe und Stärke formen ══════ Der Aufprall bleibt schnell, der Rückweg wird beim Könner kürzer
const MERK=new Map(),deckel=(x,ab,max)=>{const v=Math.abs(x);return v<=ab?x:Math.sign(x)*(ab+(max-ab)*(1-Math.exp(-(v-ab)/(max-ab))))};
function forme(id,l,g,tausch=false){const j=Math.round(kl(g,.4,1.8)*10),key=id+l+'|'+j+(tausch?'t':'');let R=MERK.get(key);if(R)return R;g=j/10;const r=regler(l),A=ANTWORT[id],K=A.K,w=r.getroffen*g,h=zw(1.12,.6,r.s)*Math.min(1.25,g),dauer=zw(1.18,.68,r.s)*zw(.7,1.2,kl((g-.4)/1,0,1)),blick=zw(1.1,.72,r.blick);R=[];
 for(let i=0;i<K.length;i++){const[ms,p]=K[i],o={};o.t=deckel(p.t*w,10,14);o.l=p.l<0?deckel(p.l*w,8,13):deckel(p.l*w,12,17);o.n=p.n<0?deckel(p.n*w,.12,.2):deckel(p.n*w,.15,.22);o.x=deckel(p.x*w,9,14);o.w=p.w*Math.min(1.3,w);
  o.s=p.s*Math.min(1.15,w)*(p.s<0?.35:1);if(tausch&&!A.bein)o.s=-o.s*.45;/* trifft es die hintere Schulter, weicht sie nur wenig aus, sonst ragt der Ellbogen als Stummel aus dem Rücken */
  o.um=p.um/.7*(id==='schnitt-kopf'&&w*blick>1?.96:.28);/* halb gedreht wäre der Kopf ein schmales Brett */o.g=p.g;
  o.k=[deckel(p.k[0]*w*(A.kopf?1:blick),.42,.6),deckel(p.k[1]*Math.min(1.25,w),5,7),deckel(p.k[2]*Math.min(1.25,w),4,6)];
  const bein=q=>[deckel(q[0]*w,12,17),Math.min(0,q[1]*Math.min(1.25,w)),q[2]*Math.min(1.2,w)],hand=q=>[q[0]*h,q[1]*h];
  o.r=bein(tausch&&A.bein?p.f:p.r);o.f=bein(tausch&&A.bein?p.r:p.f);if(tausch&&A.bein){/* das hintere Knie: er sackt nach hinten */o.x-=p.t*.32*w;o.n-=Math.max(0,p.n)*.9*w}
  o.m=hand(tausch&&A.haengt?p.o:p.m);o.o=hand(tausch&&A.haengt?p.m:p.o);R.push([ms<=60?ms:60+(ms-60)*dauer,o])}
 MERK.set(key,R);return R}
const ende=K=>K[K.length-1][0]/1000;

// ══════ FS58: War er beim Treffer mitten im eigenen Schlag? ══════ gemerkt, bevor der Kampf den Schlag abbricht (sim.js: tryInterrupt, startBackstep)
const OFFEN=new WeakMap(),holtAus=a=>(a.wind>0||!!a.pendingStrike)&&!tritt(a),tritt=a=>a.kickTimer>0||a.shieldBashTimer>0/* Tritt und Schildstoß enden ohne Schwung, das ist kein Abbruch */;
if(AN58){const R=M.combatResponses,i0=R&&R.impact;if(i0)R.impact=function(a,b){if(b&&typeof b==='object')OFFEN.set(b,{t:M.s.battle?.time||0,offen:holtAus(b),liegt:!!(b.down||b.fallTimer>0)});return i0.apply(this,arguments)}}
// Ausholen oder ausstehender Schlag weg, ohne dass er zugeschlagen hat: abgebrochen. Beginnt er den nächsten, gehört der Körper wieder dem Schlag
function abbruch(a,q){if(q.ab!=null)return!(holtAus(a)||a.swing>0||tritt(a));if(!q.offen||holtAus(a))return false;q.offen=false;if(a.swing>0||tritt(a)||q.seit>.3)return false;q.ab=q.seit;q.g=Math.max(q.g,.85);return true}
// Wie sehr ihm die Waffe wegsackt: schnell herunter, der Könner hat sie eher wieder oben
const sackt=(q,s)=>{if(q.ab==null)return 0;const u=q.seit-q.ab;return sanft(u/.1)*(1-sanft((u-zw(.3,.16,s))/zw(.36,.22,s)))*Math.min(1.1,q.g)*zw(1,.5,s)};

// ══════ Welcher Treffer zählt gerade? ══════
const LETZT=new WeakMap(),bloss=(z,T)=>z.w.id==='fist'&&(T.waffe==='fist'||T.waffe==='kick'||T.waffe==null);
function neu(z,T){const a=z.a,schutz=(()=>{try{return M.armorProtection(a.g,T.stelle)||0}catch(e){return 0}})(),k0=klasse(T),hart=k0!=='wucht'&&k0!=='stoss'&&k0!=='pfeil'&&dumpf(T.schaden,schutz),B=N.kern.von(a),facing=B?B.nun.facing:1,v=T.von,hinten=!!v&&(v.x-a.x)*facing<-8,id=art(hart?'wucht':k0,T.stelle,hinten),li=z.w.hand==='l',P=ARM.exec(T.stelle)||SCHULTER.exec(T.stelle),b=BEIN.exec(T.stelle);
 const waffenarm=!!P&&P[1]===(li?'l':'r');const O=OFFEN.get(a);return{offen:!!O&&O.offen&&Math.abs(O.t-T.t)<.001,ab:null,nr:T.nr,t0:z.t-T.seit,id,klasse:hart?'dumpf':k0,schaden:T.schaden,stelle:T.stelle,g:staerke(T.schaden,a.stagger>0,hart),arm:P?waffenarm?'m':'o':null,tausch:!!(P&&!waffenarm||b&&b[1]==='l'),v:.94+.14*z.wurf(T.nr*5+2)}}
function von(z){const a=z.a,T=z.treffer;if(a.surrendered)return null;let q=LETZT.get(a);const taumelt=a.stagger>0;
 if(T&&!T.geblockt&&(!q||q.nr!==T.nr)){if(bloss(z,T)){if(q)LETZT.delete(a);return null}q=neu(z,T);LETZT.set(a,q)}
 if(!q||z.t<q.t0-.02||z.t-q.t0>3)return null;const seit=Math.max(0,z.t-q.t0);if(taumelt&&seit<.06)q.g=Math.max(q.g,1.12);
 if(T&&T.geblockt&&T.nr>q.nr&&!taumelt)return null;q.seit=seit;q.brich=abbruch(a,q);return q}
const kform=(q,z)=>forme(q.id,stufe(z),q.g*q.v,q.tausch);

// ══════ Die Wache, von der aus er zuckt ══════ dieselbe Bewegung, die ohne Treffer liefe
const NORM={t:3,l:3,n:0,x:0,r:[10,0,0],f:[-10,0,.05],m:[17,-44],o:[13,-51],k:[0,0,0],w:-.7};
function basis(z){let D0=null;for(const q of N.kern.zuege.values()){if((q.rang||0)>0||N.kern.aus[q.id]||D0&&(D0.rang||0)>=(q.rang||0))continue;try{const g=q.gilt(z);if(g!==false&&g!=null)D0=q}catch(e){}}
 let p=null;if(D0)try{p=D0.haltung(z)}catch(e){}if(!p||p.t===undefined){p=Object.assign({},NORM);if(z.w.ammo||z.w.twoHand||M.woundCare?.(z.a)?.holding){delete p.m;delete p.o;delete p.w}}
 if(N.schild&&z.fs27a)p=N.schild.trage(z,p,0);return p}
// Schlägt er selbst mit einem neuen Schlag, gehört ihm der Körper rechtzeitig wieder, dem Könner früher. Einen Schlag, den es nur im heutigen Bild gibt, lässt die Antwort ganz in Ruhe
function eigener(z,seit){const s=z.schlag;if(!s||s.traf&&s.nach>.12)return false;if(z.a.stagger>0)return false;if(s.traf)return true;let da=false;for(const q of N.kern.zuege.values())if((q.rang||0)>=10&&(q.rang||0)<25)try{const g=q.gilt(z);if(g!==false&&g!=null){da=true;break}}catch(e){}
 if(!da)return true;const st=regler(stufe(z)).s;return s.bis<Math.max(.2,s.gesamt*.62)||seit>zw(.22,.1,st)}

// ══════ Taumeln ══════ wie in faust-treffer.js: nie ein Sprung, auch wenn der Kampf es mitten in der Antwort beginnt oder abbricht
const TIEF=new WeakMap();
function wieweit(a,t,seit){const soll=a.stagger>0?sanft((seit-.16)/.18)*sanft(a.stagger/TEMPO()/.28):0;let q=TIEF.get(a);if(!q||t<q.t||t-q.t>.25)TIEF.set(a,q={t,k:0});const d=t-q.t;q.k=kl(soll,q.k-5*d,q.k+5*d);q.t=t;return q.k}
function taumel(p,t,v,r,k){if(k<=0)return p;const a=zw(1.2,.5,r.s)*k,w=t*5+v,c=Math.sin(w)*a,b=Math.sin(w*.53+1.3)*a,h=Math.sin(w-.8)*a,hoch=Math.max(0,Math.sin(w*2+.5))*a;p.t+=4*k*zw(1,.5,r.s)+hoch*2.4;p.l+=c*5+b*2;p.n+=c*.06+b*.02;p.x+=c*3;p.k=[p.k[0]+h*.15,p.k[1]+h*1.8,p.k[2]+hoch*.8+k];
 p.r=[p.r[0]+Math.max(-.4,c)*6,p.r[1],p.r[2]];p.f=[p.f[0]+Math.min(.4,c)*6,p.f[1],p.f[2]];if(p.m)p.m=[p.m[0]+h*2,p.m[1]+3*k-hoch*2];if(p.o)p.o=[p.o[0]-h*2,p.o[1]+3*k-hoch*1.5];return p}

// ══════ Wo sitzt die Wunde? ══════ im Figurenmaß; m-Schulter vorn, bei Linkshändern hinten
function ort(q,p,li){const l=p.l,M0=li?l-9:l+9,O0=li?l+9:l-9,z=/^.(ua|s)$/.test(q.stelle)?.3:/^.fa$/.test(q.stelle)?.62:.86;
 switch(q.stelle){/* von der Seite liegt der vordere Oberarm über der vorderen Hälfte der Brust und der Kopf über der Hand: nur hier sieht man sie */case'head':return[l+10+p.k[1],-62+p.k[2]];case'neck':return[l+8,-56];case'chest':return[l-5,-41];case'belly':return[l*.5-5,-33]}
 if(q.arm==='m')return/^.s$/.test(q.stelle)?[M0-1,-48]:[M0+((p.m?p.m[0]:M0+4)-M0)*z,-48+((p.m?p.m[1]:-28)+48)*z];if(q.arm==='o')return null;
 return[(q.tausch?-5:7)+p.l*.25,-25]}
// Wie sehr greift er hin? Der Anfänger schon bei kleinen Wunden, der Veteran beißt die Zähne zusammen. Bei Zweihändern löst sich die Hand nur bei schweren Wunden
function greift(q,z,s){if(q.klasse==='dumpf'||q.arm==='o'||q.id==='ruecken'||q.id==='fuss')return 0;const li=z.w.hand==='l';if(z.fs27a||!(li?z.arm.r:z.arm.l))return 0;const ab=zw(3,12,s)+(z.w.twoHand?6:0)+(q.klasse==='wucht'?3:0);return kl((q.schaden-ab)/3,0,1)}

// Spitze nicht in den Boden und nicht in den Gegner
function frei(z,p){if(!p.m||p.w===undefined)return p;const T=spitze(z.w);if(!T)return p;const ab=z.abstand-14-(p.x||0),v=p.m[0]+Math.cos(p.w)*T-ab;if(v>0&&z.abstand<200){p.m=[p.m[0]-Math.min(v,6),p.m[1]];const c=Math.acos(kl((ab-p.m[0])/T,.07,1));if(Math.abs(p.w)<c)p.w=(p.w>.25?1:-1)*c}
 const c=kl((-3-p.t-p.m[1])/T,-1,1);if(Math.sin(p.w)>c)p.w=Math.cos(p.w)>=0?Math.asin(c):Math.PI-Math.asin(c);return p}

const HAENGT=['sandKick','wipeTimer','jumpTimer','postKickPose','kickTimer','dodgeTimer'];
zug('waffen-treffer',{rang:31,weich:.07,lauf:true,ellbogen:true,ziel:false,trotz:['stagger'].concat(HAENGT),
 gilt:z=>{const a=z.a;if(!(a.stagger>0)&&HAENGT.some(k=>a[k]>0))return false;const q=von(z);if(!q||!q.brich&&eigener(z,q.seit)||q.seit>.12&&N.parade&&N.parade.deckt(z)/* FS30: er blockt schon wieder */)return false;const e=ende(kform(q,z));if(a.stagger>0)return q.seit<e+1?{key:q.nr,links:z.w.hand==='l'}:false;
  if(q.seit>.3&&(a.block||a.guardTime>0||a.shieldBashTimer>0||a.fullDraw||a.reloadTimer>0))return false;return q.seit<e?{key:q.nr,links:z.w.hand==='l'}:false},
 haltung:z=>{const q=von(z),a=z.a,l=stufe(z),r=regler(l),s=r.s,li=z.w.hand==='l',B=basis(z),K=kform(q,z),A=ANTWORT[q.id],d=kurve(K,q.seit*1000),p=Object.assign({},B),sch=!!z.fs27a;
  p.t=Math.min(15,B.t+d.t);p.l=(B.l||0)+d.l;p.n=(B.n||0)+d.n;p.x=(B.x||0)+d.x;p.s=(B.s||0)+(li?-d.s*.45:d.s);p.um=d.um;p.k=(B.k||[0,0,0]).map((v,i)=>v+d.k[i]);for(const k of['r','f'])p[k]=B[k].map((v,i)=>i===1?Math.min(0,v+d[k][1]):v+d[k][i]);
  // Hände: bei zwei Händen am Stiel gehen beide mit der Waffe, sonst jede für sich. Der Schild bleibt vor dem Körper
  const zwei=z.w.twoHand&&B.m&&B.o&&B.w!==undefined;if(B.m){p.m=[B.m[0]+d.m[0]+d.l*.6,B.m[1]+d.m[1]];if(B.w!==undefined)p.w=B.w+d.w}
  if(B.o&&!zwei)p.o=sch?[B.o[0]+d.l*.6+(d.o[0]<0?d.o[0]*.5:0),B.o[1]+(d.o[1]<0?d.o[1]*.3:d.o[1]*.6)]:[B.o[0]+d.o[0]+d.l*.6,B.o[1]+d.o[1]];if(sch){p.sv=[(B.sv?B.sv[0]:0)-kl(-d.x*.4,0,5),B.sv?B.sv[1]:0];p.sb=(B.sb||0)-kl(-d.n*1.5,-.2,.3)}
  const w=r.getroffen*Math.min(1.4,q.g),u=q.seit*1000/(ende(K)*1000);
  // Rudern: nach Wucht fliegen dem Anfänger die Arme
  if(A.arme){const v=(q.seit-.09)/.6,e0=r.rudern*kl((q.g-.75)/.4,0,1);if(e0>.03&&v>0&&v<1){const e=Math.sin(Math.PI*v)*e0,c=q.seit*16+q.nr;if(p.m){p.m=[p.m[0]+Math.cos(c)*4*e,p.m[1]+(Math.sin(c)*7-4)*e];if(p.w!==undefined)p.w-=.35*Math.sin(c)*e}if(p.o&&!zwei&&!sch)p.o=[p.o[0]-(5-Math.cos(c)*5)*e,p.o[1]-(Math.sin(c)*8+3)*e]}}
  // Der getroffene Arm hängt, die Waffe sinkt, der Schild rutscht tiefer
  if(A.haengt){const h=A.haengt*sanft((u-.08)/.2)*(1-sanft((u-.62)/.38))*kl(w*1.05,0,1),M0=(li?p.l-9:p.l+9),O0=li?p.l+9:p.l-9;q.h=h;if(q.arm==='m'&&p.m){p.m=[zw(p.m[0],M0+4,h),zw(p.m[1],-25,h)];if(p.w!==undefined)p.w=zw(p.w,zwei?.35:.95,h)}else if(q.arm==='o'&&p.o&&!zwei)p.o=sch?[zw(p.o[0],Math.max(p.l+6,B.o[0]-5),h),zw(p.o[1],B.o[1]+13,h)]:[zw(p.o[0],O0-3,h),zw(p.o[1],-23,h)]}
  const kw=wieweit(a,z.t,q.seit);if(N.gleich)N.gleich.wanke(z,p,kw);/* FS15: mit Nachschritten */else taumel(p,z.t,z.wurf(4)*6,r,kw);
  // Griff an die Wunde: Zeiten. Der Waffenarm sinkt dabei nach vorn, damit er sie nicht verdeckt
  const G=p.o?greift(q,z,s)*(1-kw*.4):0,e=ende(K)*1000,ms=q.seit*1000,zu=sanft((ms-60)/80),an=sanft((ms-150)/130),ab=1-sanft((ms-(e-330))/130),los=1-sanft((ms-(e-150))/150),halt=an*ab;
  if(G>.05&&p.m&&q.arm!=='m'&&!zwei&&!li){const h=G*halt*(KOPF[q.stelle]?.45:.85);p.m=[zw(p.m[0],p.l+20,h),zw(p.m[1],-31,h)];if(p.w!==undefined)p.w=zw(p.w,.3,h)}
  // FS58: Der Schlag ist abgebrochen, der Schwung verpufft: Die Waffe sackt weg, er tritt aus dem Schritt zurück
  {const e=sackt(q,s);if(e>0){if(p.m&&q.arm!=='m'){p.m=[p.m[0]-3*e,p.m[1]+11*e];if(p.w!==undefined)p.w=zw(p.w,.95,.75*Math.min(1,e))}p.t=Math.min(15,p.t+1.6*e);p.x-=2*e;p.f=[p.f[0]-3*e,p.f[1],p.f[2]]}}
  frei(z,p);
  if(zwei){const c=Math.cos(p.w-B.w),n=Math.sin(p.w-B.w),x=B.o[0]-B.m[0],y=B.o[1]-B.m[1];p.o=[p.m[0]+c*x-n*y,p.m[1]+n*x+c*y]}
  // Der hintere Arm schwingt vorn am Körper vorbei nach oben (nur dort wechselt er die Ebene, Regel 6) und legt sich dann auf die Wunde; zurück denselben Weg
  if(G>.05){const W=ort(q,p,li);
   if(W){const S0=15*Math.max(zu*(1-an),an*(1-ab)*los),aus=[p.l+(li?24:22),-68],k=G*zu*los;if(!li)p.s=zw(p.s,zw(Math.max(p.s,S0),-1,halt),G);const Q=[zw(aus[0],W[0],halt),zw(aus[1],W[1],halt)];p.o=[zw(p.o[0],Q[0],k),zw(p.o[1],Q[1],k)];if(!li){p.vorn=k>.2;if(p.vorn)p.o[0]=Math.max(p.o[0],p.l-9+p.s+4)/* sonst zeigte der Ellbogen hinter den Rücken (Regel 3) */}p.e=Object.assign({},p.e,{[li?'r':'l']:zw(1,li?1:.05,k)});if(z.w.twoHand)delete p.g}}
  if(sch&&p.o)p.o[0]=Math.max(p.o[0],p.l+14+Math.max(0,p.s*.5))/* der Schild rutscht nie hinter den Rücken */;return p}});

// ══════ FS58: Der Treffer bricht den Schlag ab, und er springt zurück ══════ Beine und Bahn gehören dem Sprung (parade.js), Rumpf, Kopf und Arme geben dem Treffer nach
function imSprung(z,p,q){q.wz=true;const s=regler(stufe(z)).s,K=kform(q,z),d=kurve(K,q.seit*1000),k=.85*sanft(q.seit/.03),e=q.ab!=null?sackt(q,s):.7*sanft(q.seit/.1),o=Object.assign({},p),zwei=z.w.twoHand&&p.m&&p.o&&p.w!==undefined,sch=!!z.fs27a;
 o.t=Math.min(15,p.t+Math.max(0,d.t)*.5*k);o.l=(p.l||0)+d.l*k;o.n=(p.n||0)+d.n*k;o.k=(p.k||[0,0,0]).map((v,i)=>v+d.k[i]*k);o.s=(p.s||0)+(z.w.hand==='l'?-.45:1)*d.s*.6*k;if(d.um)o.um=Math.max(p.um||0,d.um*k);
 if(p.m){const h=ANTWORT[q.id].haengt&&q.arm==='m'?1:.8;o.m=[p.m[0]+(d.m[0]+d.l*.6)*k-3*e,p.m[1]+Math.max(d.m[1],-4)*k+10*e*h];if(p.w!==undefined)o.w=zw(p.w+d.w*k,.95,.6*Math.min(1,e)*h)}
 if(p.o)o.o=zwei?p.o:sch?[p.o[0]+d.l*.6*k,p.o[1]+Math.max(0,d.o[1])*.5*k]:[p.o[0]+(d.o[0]+d.l*.6)*k,p.o[1]+d.o[1]*.6*k];frei(z,o);
 if(zwei){const c=Math.cos(o.w-p.w),n=Math.sin(o.w-p.w),x=p.o[0]-p.m[0],y=p.o[1]-p.m[1];o.o=[o.m[0]+c*x-n*y,o.m[1]+n*x+c*y]}return o}

// ══════ FS58: Steckende Pfeile ══════ Der Schaft zeigt im Bild dorthin, wo der Schütze stand, wie beim Flug. Dreht sich der Getroffene, dreht sich der Pfeil mit; steckt er im Liegenden, bleibt er in dessen Lage fest
// von = Flugrichtung gegen die Blickrichtung (sim.js embedArrow), ohne Angabe bleibt das heutige Bild. weg = Einstich auf der abgewandten Seite, nur das Heck ragt über den Umriss
const LIEG=new WeakMap();
function pfeil(c,a,arrow,back){if(!AN58||arrow.von==null)return null;const w=(a.a||0)+arrow.von+Math.PI,cx=Math.cos(w),cy=Math.sin(w),m=c.getTransform?c.getTransform():null,f=m?(m.a*m.d-m.b*m.c<0?-1:1):Math.cos(a.a||0)<0?-1:1,cv=Math.cos(arrow.von);let kipp=LIEG.get(arrow);
 if(kipp===undefined){const O=OFFEN.get(a);kipp=m&&O&&O.liegt&&Math.abs((M.s.battle?.time||0)-O.t)<.25?Math.atan2(m.b,m.a*f):0;LIEG.set(arrow,kipp)}
 let x=cx*f,y=cy*.8-.16*(1-Math.abs(cy)*.6);if(kipp){const k=Math.cos(kipp),n=Math.sin(kipp);[x,y]=[k*x+n*y,-n*x+k*y]}const l=Math.hypot(x,y)||1;x/=l;y/=l;
 return{dir:x<0?-1:1,w:Math.atan2(y,Math.abs(x)),quer:1-Math.max(Math.abs(x),.1),x,y,weg:Math.abs(cy)>.5?cy<0:(cv<=0)===back/* von der Seite des Betrachters her ist der Einstich immer zu sehen */}}

// ══════ Mitten im eigenen Schlag getroffen ══════ Kopf, Brust und Knie zucken, Hand, Klinge und Ziel bleiben. Fäuste: weiter faust-treffer.js, wenn eine Faust traf
{const alt=N.kern.zucken;N.kern.zucken=(z,p,id)=>{if(id==='waffen-treffer'||(z.treffer&&bloss(z,z.treffer)))return alt?alt(z,p,id):p;if(/^(faust|waffen|schild)-(treffer|deckung|abwehr|klammern|block)$/.test(id))return p;const q=von(z);if(q&&AN58&&id==='waffen-weichen'&&p.t!==undefined&&(q.wz||q.brich||q.offen&&z.a.jumpTimer>0))return imSprung(z,p,q);if(!q||q.seit>.36||p.t===undefined)return p;const u=q.seit,r=regler(stufe(z)),e=(u<.04?u/.04:1-sanft((u-.04)/.32))*Math.min(1.25,q.g*r.getroffen),A=ANTWORT[q.id],K=A.K[1][1],o=Object.assign({},p);
 if(p.k)o.k=[p.k[0]+K.k[0]*.8*e,p.k[1]+K.k[1]*.7*e,p.k[2]+K.k[2]*.6*e];o.l=(p.l||0)+kl(K.l,-3,3)*.6*e;o.t=Math.min(15,p.t+(A.bein?5:1.4)*e);if(K.um)o.um=.28*Math.min(1,e);return o}}
N.wunde={fs58:AN58,pfeil:AN58?pfeil:null,ANTWORT,forme,art,klasse,dumpf,staerke,ende,greift,von:a=>LETZT.get(a)};
})();
