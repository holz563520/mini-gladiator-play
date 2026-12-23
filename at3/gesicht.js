// WAS DIE DATEI TUT: Echte Gesichter überall (AT3 Schritt GS4). Ist EIN Gesicht zu sehen, lebt es (Gesten, Atmen, Blinzeln, Blicke); sind MEHRERE zu sehen, sind alle Standbilder.
// Zwei Teile in einer Datei (wie nahaufnahme.js):
//  · Kampfkern (Hintergrund): AT3GESICHTKERN.male(kit,k,g,w) malt ein lebendes Bild 320 × 208, standbild(kit,g) ein auf den Kopf zugeschnittenes Bild (meist 72 × 90). Beide
//    benutzen face-shots.js unverändert (kit.FS aus nahaufnahme.js): dasselbe Gesicht, Haar, Bart, Nase, Zähne, Narben. Nur die Augen werden über dem fertigen Kopf mit denselben
//    Maßen noch einmal gesetzt (Blickrichtung, Lider), dazu Gähnmund, Zunge, Hände und Fliege vor dem Gesicht. Dauerhaft schielt nur, wer einen Hirnschaden hat (Schädelbruch
//    oder Schädelplatte). Fehlt ein Arm, endet die Schulter in einem verbundenen Stumpf.
//  · Hauptkern: leben(wesen) sucht die Gesten aus (unregelmäßig, nie zweimal dieselbe hintereinander), wesen(g,p,unb) liest, wer er ist. sammler(o) füllt Listen mit Standbildern:
//    nur Sichtbares, höchstens zwei je Auftrag, danach mindestens so lange Pause, wie der Kern gemalt hat; Kämpfe und Heilung gehen vor (KA.dringend); gemerkt bis sich die
//    Person ändert; bis dahin ein Schattenriss. Nach dem Hinlegen keine Arbeit je Bild.
// Ungeprüfte (Fragezeichen): Gesten hängen nur von dem ab, was man ohnehin sieht (Verletzung, Müdigkeit), nie von Talent, Charakter oder Werten.
// GS5 (kulisse.js): hinter Gladiatoren (g.ganz) steht der Ort w.ku (Standbild: g.ku) statt der Arenamauer, w.kuAlt/w.kuU blenden beim Ortswechsel über; Gegner bekommen ihre Kulisse in knapp() aus der
// Herkunft und damit auch in den Merkschlüssel. ?gs5=0 wie GS4.
// Nichts gespeichert, kein Spielzufall, keine Wirkung auf Werte oder Kämpfe. Zahlen sind Vorschläge (Regel 11). Notausschalter ?gs4=0 (Minibilder und Nahaufnahme wie vorher).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]gs[34]=0(?![0-9])/.test(root.location.search||''));
var GS5=!(root.location&&/[?&]gs5=0(?![0-9])/.test(root.location.search||''));
var W=320, H=208;
if(root.AT3GESICHT&&typeof root.importScripts!=='function')return;      // zwei Ladestellen gleichzeitig: nur einmal

// ══════ reine Rechnung (auch in Node prüfbar) ══════
// d Dauer in s, w Grundgewicht, hand = braucht eine Hand; ohne Grundgewicht nur für die passende Person
var GESTEN={umschauen:{d:3.4,w:9},zwinkern:{d:1.2,w:4},schielen:{d:2.8,w:4},popeln:{d:7,w:5,hand:1},ohr:{d:3.6,w:5,hand:1},gaehnen:{d:3.4,w:5},niesen:{d:2.8,w:4},zaehne:{d:2.4,w:5},
 fliege:{d:6.6,w:5},einnicken:{d:5.6,w:2},seufzen:{d:3.2,w:5},lecken:{d:1.9,w:4},schmerz:{d:2.4,w:0},aengstlich:{d:3.8,w:0},knurren:{d:2.6,w:0}};
var MEHR={verletzt:{schmerz:16,seufzen:8},muede:{einnicken:16,gaehnen:12},feige:{aengstlich:16,umschauen:14},aggressiv:{knurren:16,zaehne:9}};
function fehlt(b,L){return L.some(function(k){return !!(b&&b[k]&&b[k].missing)})}
// Hand: 'l' = links im Bild (seine rechte), 'r' = rechts im Bild (seine linke), '' = keine
function haende(g){var b=g&&g.body,r=!fehlt(b,['rh','rfa','rua','rs']),l=!fehlt(b,['lh','lfa','lua','ls']);return r?'l':l?'r':''}
function hirnschaden(g){var h=g&&g.body&&g.body.head;return !!(g&&g.dokCross)||!!(h&&(h.skullFracture||h.skullPlate||h.fracture&&h.fracture.skull))}
function verletzt(g){var b=g&&g.body,k,p;if(!b)return false;if(g.blood!=null&&g.blood<70)return true;for(k in b){p=b[k];if(!p||p.missing)continue;if(p.hp!=null&&p.hp<65||p.fracture||p.bleed>0||p.pain>=35)return true}return false}
var FEIGE={1:1}, ZORN={2:1,6:1,9:1};      // Charakterzüge der Stadtleute (en.json person.zug): Cowardly · Aggressive, Berserker, Bloodthirsty
function wesen(g,p,unb){g=g||{};p=p||{};var d=p.dwi||{},T=g.traits||[],kennt=!unb&&g.body,w={hand:haende(g),verletzt:verletzt(g),muede:g.fatigue>=55||!g.body&&(g.age>=58),feige:false,aggressiv:false};
 function hat(x){return T.indexOf(x)>=0}
 if(kennt){w.feige=hat('Feige');w.aggressiv=hat('Aggressiv')||hat('Berserker')||hat('Blutrünstig')}
 else if(!g.body){w.feige=!!(d.weg&&d.weg[1]!==2)||!!FEIGE[p.zug];w.aggressiv=d.hal!=null&&d.hal<=-40||!!ZORN[p.zug]}
 return w}
function gewichte(w){var G={},n,k;for(n in GESTEN)if(!GESTEN[n].hand||w.hand)G[n]=GESTEN[n].w;for(k in MEHR)if(w[k])for(n in MEHR[k])G[n]=Math.max(G[n]||0,MEHR[k][n]);return G}
function waehle(w,letzte,zuf){var G=gewichte(w),s=0,n,r;for(n in G)if(n!==letzte)s+=G[n];r=zuf()*s;for(n in G){if(n===letzte||!G[n])continue;r-=G[n];if(r<0)return n}return'umschauen'}
// Lebenslauf eines Gesichts: schritt(t in s, spricht) → {n Geste, u 0–1, b Lid zu 0/1, h Hand, z feste Zahl der Geste}
function leben(w,zuf){zuf=zuf||Math.random;var L={w:w,n:'',letzte:'',ab:0,naechste:1.6+zuf()*2.2,lid:1+zuf()*3,lid2:0,z:0,liste:[]};
 L.schritt=function(t,spricht){var o={h:w.hand,b:0};
  if(t>=L.lid){if(t<L.lid+.14)o.b=1;else{var doppelt=!L.lid2&&zuf()<.18;L.lid2=doppelt?1:0;L.lid=t+(doppelt?.16:1.7+zuf()*4.6)}}
  if(spricht){if(L.n){L.n='';L.naechste=t+2+zuf()*3}else L.naechste=Math.max(L.naechste,t+1.5);return o}
  if(L.n){var u=(t-L.ab)/GESTEN[L.n].d;if(u>=1){L.n='';L.naechste=t+1.6+zuf()*zuf()*8}else{o.n=L.n;o.u=u;o.z=L.z}}
  else if(t>=L.naechste){L.n=L.letzte=waehle(w,L.letzte,zuf);L.ab=t;L.z=zuf();L.liste.push(L.n);if(L.liste.length>40)L.liste.shift();o.n=L.n;o.u=0;o.z=L.z}
  return o};
 L.zeige=function(n,t){if(!GESTEN[n]||GESTEN[n].hand&&!w.hand)return false;L.n=L.letzte=n;L.ab=t;L.z=.4;L.liste.push(n);return true};
 return L}
function kl(v,a,b){return Math.max(a,Math.min(b,v))}
function weich(v){v=kl(v,0,1);return v*v*(3-2*v)}
function rampe(u,a,b){return weich((u-a)/(b-a))}
function huelle(u,a,b,c,d){return rampe(u,a,b)*(1-rampe(u,c,d))}      // hinein zwischen a und b, hinaus zwischen c und d
// Haltung zur Geste: yaw, sink, tilt, Mimik, Blick (bx, by in Bildpunkten), Lider (auf 0–1,6; al/ar je Auge), Schielen, Gähnmund, Zunge, Hand, Fliege
function pose(o,t){var u=o.u||0,z=o.z||0,s=z<.5?-1:1,p={yaw:0,sink:0,tilt:0,mood:null,maul:0,bx:null,by:0,auf:1,al:1,ar:1,kreuz:0,zunge:0,hand:null,fliege:null,tropfen:0,atem:Math.sin(t*1.45)>.15?1:0},e,k,a;
 switch(o.n){
  case'umschauen':e=huelle(u,0,.16,.36,.52);k=huelle(u,.44,.6,.8,.98);p.yaw=s*(e*.75-k*.75);p.bx=Math.round(s*(e*3-k*3));p.by=k>.5?-1:0;break;
  case'zwinkern':e=huelle(u,.1,.3,.6,.85);p[s<0?'al':'ar']=1-e;p.tilt=s*.05*e;if(e>.4)p.mood='confident';break;
  case'schielen':e=huelle(u,.05,.25,.62,.7);p.kreuz=Math.round(3*e);if(e>.5)p.auf=1.2;if(u>.7)p.yaw=Math.sin((u-.7)*62)*.34*(1-rampe(u,.9,1));if(u>.7&&u<.8)p.auf=.1;break;
  case'popeln':if(u<.6){a=rampe(u,0,.14);p.hand={art:'nase',a:a,w:a>=1?Math.sin(t*9):0};p.bx=u<.3?-2:2;p.by=-1;p.auf=u>.4&&u<.5?.4:.9;p.tilt=-.03*a;p.yaw=.12*a}
   else{a=rampe(u,.6,.7);k=rampe(u,.93,1);p.hand={art:'schau',a:a,weg:k,bohne:u<.9};p.bx=-3;p.by=1;p.yaw=-.35*a*(1-k);p.mood=u>.8?'grin':null;p.auf=u>.8?1:1.25;if(u>.7&&u<.79)p.kreuz=1}break;
  case'ohr':e=huelle(u,0,.16,.82,1);p.hand={art:'ohr',a:e,w:e>=.98?Math.sin(t*21):0};k=o.h==='r'?1:-1;p.tilt=k*.09*e;p.sink=Math.round(2*e);if(e>.7){p[k<0?'al':'ar']=.25;p.bx=k*2;p.mood=u>.4?'confident':null}break;
  case'gaehnen':e=huelle(u,.05,.38,.66,.85);p.maul=e;p.auf=1-e*.98;p.sink=Math.round(-3*e);p.tilt=s*.05*e;if(u>.85)p.auf=.6;break;
  case'niesen':if(u<.56){e=rampe(u,0,.5);p.sink=-Math.round(3*e);p.auf=1-e*.9;p.maul=e*.34+(e>.5?.08*Math.sin(t*16):0);p.by=-1}else if(u<.7){p.sink=8;p.tilt=s*.06;p.auf=0;p.mood='pain';p.tropfen=(u-.56)/.3}
   else{p.sink=Math.round(8*(1-rampe(u,.7,.8)));p.tropfen=(u-.56)/.3;p.auf=u<.8?.3:1.15;p.yaw=u>.84?Math.sin((u-.84)*40)*.15:0}break;
  case'zaehne':e=huelle(u,.05,.15,.85,.95);if(e>.4)p.mood='grin';p.auf=e>.4?1.5:1;p.yaw=s*Math.sin(u*Math.PI*2)*.5*e;break;
  case'fliege':a=u*7+z*6;e=[80+Math.cos(a)*(46+8*Math.sin(a*2.3)),38+Math.sin(a*1.7)*24+Math.sin(t*31)*1.2];if(u>.42&&u<.72)k=1;else k=0;a=huelle(u,.36,.44,.72,.76);
   p.fliege={x:u<.06?-6+(e[0]+6)*u/.06:u>.93?e[0]+(172-e[0])*(u-.93)/.07:e[0],y:e[1],sitzt:a,krabbelt:k?Math.round(Math.sin(t*3)*2):0};
   if(a>.6){p.kreuz=3;p.by=1;p.auf=1.25;if(u>.64){p.maul=.16;p.tilt=0}}else{p.bx=Math.round(kl((e[0]-80)/13,-3,3));p.by=Math.round(kl((e[1]-37)/14,-1,2));p.yaw=kl((e[0]-80)/85,-.5,.5);p.auf=1.12}break;
  case'einnicken':if(u<.72){e=rampe(u,0,.68);k=.5+.5*Math.sin(u*34);p.auf=Math.max(0,(1-e*1.25)*(.75+.25*k));p.sink=Math.round(11*e*e);p.tilt=s*.13*e*e;if(u>.45)p.maul=.12}
   else{e=1-rampe(u,.78,.96);p.sink=-Math.round(3*e);p.mood=u<.86?'shock':null;p.auf=1+.5*e;p.bx=u<.8?0:Math.round(Math.sin((u-.8)*36)*3)}break;
  case'seufzen':e=huelle(u,.02,.34,.44,.7);p.sink=Math.round(-3*e+4*huelle(u,.5,.7,.82,1));p.by=e>.4?-2:0;p.auf=e>.4?1.05:.55+.45*rampe(u,.8,1);p.atem=e>.5?2:0;if(u>.44&&u<.7)p.maul=.14;break;
  case'lecken':e=huelle(u,.08,.2,.85,.97);p.zunge=e>.3?1+Math.round(Math.sin(u*Math.PI*2)*5)*s:0;p.zungeAn=e>.3;p.bx=e>.3?Math.round(Math.sin(u*Math.PI*2))*s:null;break;
  case'schmerz':e=huelle(u,.02,.1,.7,.95);if(e>.3){p.mood='pain';p.auf=u<.45?0:.3;p.al=s<0?.5:1}p.tilt=s*.08*e;p.sink=Math.round(4*e);p.yaw=s*.25*e+(u<.4?Math.sin(t*26)*.07:0);break;
  case'aengstlich':p.mood='nervous';a=Math.floor(u*7);k=[1,-1,-1,1,0,-1,0][a]*s;p.bx=k*3;p.yaw=k*.5*rampe(u*7-a,0,.3);p.auf=1.25;p.sink=3;break;
  case'knurren':e=huelle(u,.04,.14,.86,.98);if(e>.3)p.mood='pain';p.auf=e>.3?.75:1;p.sink=Math.round(3*e);p.yaw=Math.sin(t*30)*.04*e;p.bx=0;break}
 if(o.b)p.auf=0;return p}

// ══════ Kampfkern ══════
var OFFEN={calm:1,confident:.75,grin:.45,determined:.8,dumb:1.25,nervous:1.1,scared:1.35,plead:1.3,terror:1.45,relief:.18,roar:.5,shock:1.4,pain:.15,out:0}, KLEIN={scared:1,terror:1,shock:1};
function mix(a,b,k){function p(s){return[1,3,5].map(function(i){return parseInt(s.slice(i,i+2),16)})}var x=p(a),y=p(b);return'#'+x.map(function(v,i){return Math.max(0,Math.min(255,Math.round(v+(y[i]-v)*k))).toString(16).padStart(2,'0')}).join('')}
function hex(c,f){return/^#[0-9a-f]{6}$/i.test(c||'')?c:f}
// Kopfmaße genau wie face-shots.js head(): Gesichtssamen, Wuchs, Drehung
function masse(g,yaw){var A=g.appearance||{},s=2166136261,q=String(A.faceSeed!=null?A.faceSeed:g.id!=null?g.id:'portrait'),i;for(i=0;i<q.length;i++)s=Math.imul(s^q.charCodeAt(i),16777619);s>>>=0;
 var w={sumo:[1.55,.95],giant:[1.18,1.2],dwarf:[1.28,.84]}[g.stature]||[1,1],sx=(.96+(s%9)*.01)*w[0],sy=(.98+((s>>>5)%5)*.01)*w[1],cx=80+Math.round(yaw*4);
 return{sx:sx,sy:sy,X:function(x,fest){return cx+x*sx+(fest?0:yaw*5)},Y:function(y){return 10+y*sy}}}
function farben(g){var a=g.appearance||{},sk=hex(a.skin,'#c19169'),sh=hex(a.shade,'#875e43');return{outline:mix(sh,'#281b1b',.58),deep:mix(sh,'#3b2523',.4),shadow:mix(sh,'#794c3d',.2),half:mix(sk,sh,.38),skin:sk,light:mix(sk,'#f6d2a0',.3),red:mix(sk,'#ad6054',.35)}}
// Augen über die geschlossenen Augen des 1.0-Kopfs: gleiche Kästchen wie eye() dort, nur Blick und Lider frei
function augen(T,g,M,yaw,p,mood,hirn){var F=M.faceTraits&&M.faceTraits(g)||{gap:0,size:1,uneven:0,lid:0,iris:'#6d7960'},m=masse(g,yaw),P=farben(g),basis=(OFFEN[mood]==null?1:OFFEN[mood]);if(p.auf>1.3&&basis<.6)basis=.6;
 function R(x,y,w,h,c){T.r(m.X(x),m.Y(y),w*m.sx,h*m.sy,c)}
 function auge(x,far){var auf=kl((p.auf>=.35&&basis<.35?.5:basis)*p.auf*(far?p.ar:p.al),0,1.5),w=(far?10:12)+(F.size-1)-(F.uneven&&far?Math.min(3,F.uneven):0)+(F.uneven>1&&!far?1:0),yy=27+(far?F.uneven:0);
  var eh=auf<.2?0:Math.max(1,Math.round(auf*3)+(F.size===2&&auf>.5?1:0)+(F.bulge&&auf>.4?2:0)-(F.lid===1&&auf>.5?1:0));if(!eh)return;
  var grenze=Math.max(1,Math.floor((w-5)/2)),dx=p.bx==null?Math.round(yaw*1.6):p.bx;if(p.kreuz)dx=far?-p.kreuz:p.kreuz;else if(hirn)dx+=far?-2:2;dx=kl(dx,-grenze,grenze);
  R(x+1,yy-1,w-2,eh+3,P.shadow);R(x,yy,w,1,P.deep);R(x+1,yy+1,w-2,eh,'#c6b89c');R(x+2,yy+1,w-4,Math.max(1,eh-1),'#e0d4b7');
  var klein=KLEIN[mood]||F.bulge,iw=klein?2:3,ix=x+Math.floor(w/2)-1+dx,ih=Math.min(eh,iw),iy=yy+1+kl(Math.floor((eh-ih)/2)+(p.by||0),0,Math.max(0,eh-ih));
  R(ix,iy,iw,ih,F.iris);R(ix+1,iy,1,ih,'#282c24');if(!klein)R(ix,iy,1,1,'#f5efcf');
  if(F.eyeBags){R(x+1,yy+eh+3,w-2,1,P.shadow);R(x+2,yy+eh+4,w-4,1,mix(P.shadow,'#6a4a6a',.35))}if(F.bulge)R(x+1,yy-1,w-2,1,P.deep);
  R(x,yy+1,1,Math.min(2,eh),P.red);R(x+w-1,yy+1,1,eh,P.deep);R(x+2,yy+eh+1,w-4,1,P.half);R(x+3,yy+eh+2,w-5,1,P.light);
  if(F.lid===-1&&eh>1){R(x+1,yy,w-2,2,P.half);R(x+1,yy+2,w-2,1,P.deep);R(x+2,yy-1,w-4,1,P.light)}else if(F.lid===1){R(x,yy,w,1,P.outline);R(x+w-2,yy-1,2,1,P.outline)}}
 auge(-22-F.gap,false);auge(9+F.gap,true);
 // Gähnen, Niesen, Pusten: ovaler Mund mit Zähnen (Lücken und Gold wie im Kampf) und Zunge
 if(p.maul>.05){var o=p.maul,hw=5+o*5,hh=2+o*8,cy=51+o*4,y,LO=F.lipOff||0,Z=g.teeth;for(y=-Math.ceil(hh)-1;y<=Math.ceil(hh)+1;y++){var q=1-(y/(hh+1))*(y/(hh+1));if(q<=0)continue;R(LO-(hw+1)*Math.sqrt(q),cy+y,2*(hw+1)*Math.sqrt(q),1.6,y>hh-1?P.red:P.deep)}
  for(y=-Math.floor(hh);y<=hh;y++){q=1-(y/hh)*(y/hh);if(q<=0)continue;var b=hw*Math.sqrt(q);R(LO-b,cy+y,2*b,1.6,y>hh*.45?'#854943':'#32191a')}
  if(o>.3){var zw=Math.round(hw*1.2),zy=cy-Math.floor(hh)+1;R(LO-zw/2,zy,zw,o>.6?2:1,'#ddd0ac');if(Z)for(y=0;y<8;y++){var c=Z.missing&&Z.missing.indexOf(y)>=0?'#1a0c0c':Z.gold&&Z.gold.indexOf(y)>=0?'#e0b02a':null;if(c)R(LO-zw/2+y*zw/8,zy,Math.max(1,zw/8),o>.6?2:1,c)}}}
 if(p.zungeAn){R(p.zunge-3,52,6,2,'#c45a5a');R(p.zunge-2,54,4,1,'#a04444');R(p.zunge-2,52,2,1,'#de8078')}}
// Hand und Arm: Kapseln mit Umriss, Licht links oben, Schatten rechts unten (wie das 1.0-Gesicht); alles in Bildpunkten 160 × 104, spiegelbar
function hand(k,g,p,punkt,seite){var h=p.hand,r='r'===seite,P=farben(g),O=P.outline,S1=P.skin,S2=r?P.shadow:P.light,S3=r?P.light:P.shadow;if(!h||h.a<=.01)return;
 function R(x,y,w,b,c){x=Math.round(x);w=Math.max(1,Math.round(w));if(r)x=160-x-w;k.fillStyle=c;k.fillRect(x,Math.round(y),w,Math.max(1,Math.round(b)))}
 function scheibe(x,y,q,c){R(x-q,y-q*.42,q*2,q*.84,c);R(x-q*.42,y-q,q*.84,q*2,c);R(x-q*.76,y-q*.76,q*1.52,q*1.52,c)}
 function zug(L,dr,dx,dy,f,c){L.forEach(function(a){var n=Math.max(1,Math.ceil(Math.max(Math.abs(a[2]-a[0]),Math.abs(a[3]-a[1]))/1.4)),i;for(i=0;i<=n;i++){var u=i/n,q=a[4]+(a[5]-a[4])*u;scheibe(a[0]+(a[2]-a[0])*u+q*dx,a[1]+(a[3]-a[1])*u+q*dy,q*f+dr,c)}})}
 function teil(L){zug(L,1,0,0,1,O);zug(L,0,0,0,1,S1);zug(L,0,.42,.3,.5,S3);zug(L,0,-.45,-.35,.34,S2)}
 var i,x,y,n;
 if(h.art==='ohr'){var e=punkt(r?33:-33,31);x=(r?160-e[0]:e[0])-(1-h.a)*26;y=e[1]+(1-h.a)*74+h.w*1.6;
  teil([[x-24,122,x-13,y+26,9,6],[x-13,y+26,x-10,y+13,7,8]]);
  for(i=0;i<4;i++)teil([[x-16+i*4.4,y+9,x-13+i*4,y+2+Math.abs(i-1.6)*.8,2.7,2.5],[x-13+i*4,y+2+Math.abs(i-1.6)*.8,x-6+i*2.6,y-4+Math.abs(i-1.4)*1.5,2.4,2.1]]);
  teil([[x-6,y+17,x+1,y+12,3,2.5]]);return}
 // Zeigefinger hoch: im Nasenloch (nase) oder zum Betrachten neben dem Gesicht (schau)
 n=punkt(r?4.5:-4.5,45);var nx=r?160-n[0]:n[0],ny=n[1];if(h.art==='nase'){x=nx-(1-h.a)*30+h.w*.8;y=ny+(1-h.a)*62+Math.abs(h.w)}else{var sx0=36,sy0=40;x=nx+(sx0-nx)*h.a-(h.weg||0)*10;y=ny+(sy0-ny)*h.a+(h.weg||0)*66}
 teil([[x-25,124,x-13,y+35,9,6],[x-13,y+35,x-9,y+20,7,8]]);
 for(i=2;i>=0;i--)teil([[x-9+i*.4,y+17+i*5.4,x+.5-i*.9,y+18+i*5.2,3.1,2.9]]);
 teil([[x-9,y+15,x-3,y+8,3.3,3],[x-3,y+8,x,y+1.5,2.9,2.4]]);teil([[x-13,y+21,x-5,y+17,3,2.7]]);
 if(h.art==='schau'){R(x-1,y,3,2,mix(S1,'#ffe9d0',.45));if(h.bohne){R(x-2,y-3,4,3,'#4d5a22');R(x-1,y-3,2,2,'#93a548');R(x-1,y-3,1,1,'#d3dc8e');R(x+1,y-4,1,1,'#93a548')}}
 else if(h.a>.9){R(nx-2,ny-1,5,1,P.deep);R(nx-1,ny-2,3,1,P.half)}}      // die Fingerspitze steckt unter dem Nasenflügel
function fliege(k,f,punkt,t){var n=punkt(0,37),x=f.x+(n[0]+f.krabbelt-f.x)*f.sitzt,y=f.y+(n[1]-2-f.y)*f.sitzt,auf=f.sitzt>.9?0:Math.floor(t*24)%2;x=Math.round(x);y=Math.round(y);
 function R(a,b,w,h,c){k.fillStyle=c;k.fillRect(a,b,w,h)}
 R(x-2,y-1,5,3,'#17130f');R(x+2,y-1,2,2,'#6e2420');R(x-1,y-1,2,1,'#4a5a52');if(auf){R(x-3,y-4,3,2,'#b9c6c8');R(x+1,y-4,3,2,'#dfe8e8')}else{R(x-4,y-2,4,1,'#b9c6c8');R(x,y-2,3,1,'#dfe8e8')}if(f.sitzt>.9){R(x-2,y+2,1,1,'#17130f');R(x+1,y+2,1,1,'#17130f')}}
// Rumpf nach oben ziehen (Einatmen) und Stumpf, wo ein Arm fehlt. Bildseite links ist seine rechte Schulter
function rumpf(q,T,g,atem){var b=g.body||{};
 [['r',-1,['rua','rs']],['l',1,['lua','ls']]].forEach(function(a){if(!fehlt(b,a[2]))return;var y,x;q.save();q.setTransform(1,0,0,1,0,0);for(y=78;y<104;y++){x=44+Math.round((y-80)*.35+Math.sin(y*1.7));q.clearRect(a[1]<0?0:80+x,y,80-x,1);
   T.r(a[1]<0?80-x-4:80+x-1,y,5,1,y%5===0?'#a89a80':y%5<3?'#d9cdb2':'#c4b697');if(y>86&&y<97)T.r(a[1]<0?80-x-3:80+x,y,3,1,y%3?'#8f3a32':'#6b2420')}q.restore()});
 if(atem>0&&q.canvas)q.drawImage(q.canvas,0,78,160,60,0,78-atem,160,60)}
// BG7 (ludus/unten/kerker-rede.js): Verbände und Narben eines Gefangenen, erst mit dem ersten geladen; ohne g.verband ändert sich nichts
function verband(){if(!root.AT3VERBANDKERN)try{root.importScripts('ludus/unten/kerker-rede.js?v='+(((root.location.search||'').match(/[?&]v=([^&]*)/)||[])[1]||''))}catch(e){}return root.AT3VERBANDKERN||null}
function bild(kit,k,g,w,p){var M=kit.M,FS=kit.FS,A=g.appearance||{},leute=!g.ganz,P=null,t=+w.t||0,mood=p.mood||w.mood||'calm',yaw=kl((+w.yaw||0)+p.yaw,-.95,.95),hirn=hirnschaden(g),haut=!!(M.skalpShot&&M.skalpShot.state&&M.skalpShot.state(g,{}));
 if(leute&&kit.portrait)try{P=kit.portrait(g,Object.assign({},w,{yaw:yaw}),M)}catch(e){P=null}
 var fig=P?P.g:g,sink=(P?P.sink:0)+p.sink,tilt=(P?P.tilt:0)+p.tilt;
 // feste Uhr von 1.0: Lider zu (darüber liegen die eigenen Augen), Staub und Fackel stehen; der langsame Zug ins Bild ist fertig
 var ku=leute?'':w.ku||'',kuAlt=!leute&&w.kuAlt!=null&&w.kuU<1&&w.kuAlt!==ku?w.kuAlt:null,KS=(ku||kuAlt)&&kit.kulisse?kit.kulisse():null;if(!KS||!KS.gibt(ku))ku='';if(!KS||kuAlt&&!KS.gibt(kuAlt))kuAlt=null;if(kuAlt===ku)kuAlt=null;
 var VB=g.verband?verband():null,T0=haut?t+5:13.26,o={g:fig,mood:mood,yaw:yaw,talk:+w.talk||0,clear:leute||!!ku,eng:w.eng,scar:(g.scars||[]).length>0,zoom:1/(1.12*1.07),sink:sink,tilt:tilt,
  under:function(q,T,tt,yw){if(P)P.under(q,T,tt,yw);else if(leute)kit.hemd(A.cloth,A.skin,A.shade)(q,T,tt,yw);rumpf(q,T,g,p.atem);if(VB)VB.rumpf(T,g.verband,yw,g.stature)},
  onHead:function(q,T,tt,yw){if(!haut&&mood!=='out')augen(T,fig,M,yw,p,mood,hirn);if(VB)VB.kopf(T,g.verband,masse(fig,yw));if(P)P.onHead(q,T,tt,yw)}};
 kit.mitLeinwand(function(){FS.paint(k,W,H,o,T0)});if(ku||kuAlt)ort(kit,k,o,T0,KS,ku,kuAlt,+w.kuU||0,yaw);
 if(P)P.nach(k,W,H);else if(leute)kit.hinten(k);
 var bob=Math.round(Math.sin(T0*1.6)*.6),m=masse(fig,yaw),ca=Math.cos(tilt),sa=Math.sin(tilt),punkt=function(x,y){var a=m.X(x)-80,b=m.Y(y)-70;return[80+a*ca-b*sa,70+sink+bob+a*sa+b*ca]};
 k.save();k.setTransform(2,0,0,2,0,0);k.globalCompositeOperation='source-over';
 if(p.tropfen>0&&p.tropfen<1.2)for(var i=0;i<16;i++){var v=(i*37%16)/16-.5,n=punkt(0,50),d=p.tropfen*(30+(i*13%7)*7);k.fillStyle=i%3?'#cfe0dc':'#eef6f2';k.fillRect(Math.round(n[0]+v*d*2.4),Math.round(n[1]+d*.8+p.tropfen*p.tropfen*14),i%4?1:2,i%4?1:2)}
 if(p.hand&&w.ge&&w.ge.h)hand(k,g,p,punkt,w.ge.h);if(p.fliege)fliege(k,p.fliege,punkt,t);k.restore()}
// GS5: Kulisse unter das fertige Gesicht, darüber derselbe dunkle Rand wie vor der Arenamauer (face-shots.js), damit das Gesicht gleich aussieht. Beim Überblenden liegen die neue und darunter
// die alte Kulisse; ist eine der beiden die Arenamauer, wird für diese knappe Sekunde das Gesicht einmal mehr gemalt und durchscheinend darübergelegt.
var ARENA=null;
function ort(kit,k,o,T0,KS,ku,alt,u,yaw){var c=null,oben=ku;if(alt!=null&&(!ku||!alt)){if(!ku){oben=alt;u=1-u}c=ARENA||(ARENA=new root.OffscreenCanvas(W,H));var q=c.getContext('2d'),aus=Object.assign({},o,{clear:false});kit.mitLeinwand(function(){FSpaint(kit,q,aus,T0);if(!ku)FSpaint(kit,k,Object.assign({},o,{clear:true}),T0)})}
 KS.lege(k,oben,yaw,c||alt==null?1:u,o.eng);if(!c&&alt!=null)KS.lege(k,alt,yaw,1);
 k.save();k.setTransform(1,0,0,1,0,0);var v=k.createRadialGradient(W/2,H*.45,H*.35,W/2,H*.5,W*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.62)');k.fillStyle=v;k.fillRect(0,0,W,H);if(c){k.globalAlpha=1-u;k.drawImage(c,0,0)}k.restore()}
function FSpaint(kit,q,o,T0){kit.FS.paint(q,W,H,o,T0)}
var CV=null, STILL={n:'',u:0,b:0};
function leinwand(){return CV||(CV=new root.OffscreenCanvas(W,H))}
function male(kit,g,w){var c=leinwand();bild(kit,c.getContext('2d'),g,w,pose(w.ge||STILL,+w.t||0));return c.transferToImageBitmap()}
// Ausschnitt um den Kopf: 72 × 90 Bildpunkte, bei Sumo, Riese und Kleinwuchs etwas weiter
function ausschnitt(g,hoch){var r=hoch||1.25;return g.stature?{x:39,y:0,w:Math.round(104/r),h:104}:{x:44,y:1,w:72,h:Math.round(72*r)}}
function standbild(kit,g,o){o=o||{};var c=leinwand(),a=ausschnitt(g,o.hoch),p=pose(STILL,0);p.atem=0;bild(kit,c.getContext('2d'),g,{t:0,yaw:0,eng:1,ku:g.ku,mood:g.dead&&!o.lebte?'out':'calm'},p);
 var z=new root.OffscreenCanvas(a.w,a.h),q=z.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(c,a.x*2,a.y*2,a.w*2,a.h*2,0,0,a.w,a.h);if(o.marke)o.marke(z);return z.transferToImageBitmap()}
function frei(){CV=ARENA=null}

var A={AUS:AUS,W:W,H:H,GESTEN:GESTEN,wesen:wesen,gewichte:gewichte,waehle:waehle,leben:leben,pose:pose,hirnschaden:hirnschaden,haende:haende,ausschnitt:ausschnitt};
if(typeof root.importScripts==='function'){root.AT3GESICHTKERN={male:male,standbild:standbild,frei:frei};return}

// ══════ Hauptkern: Standbilder für Listen ══════
// GS5: Gegner vor dem Kampf stehen dort, wo sie herkommen (at3Herkunft aus kampffenster.js), immer bei Tag; Schule, Labor und Unbekannt behalten die Arenamauer.
// Die eigenen Leute setzt kampffenster.js auf enemy:false, sie stehen in der Arena, auch wenn sie einmal Gegner waren
var HEIMAT={dorf:'dorf',stadt:'stadt',burg:'stadt',hafen:'hafen',wildnis:'wildnis'};
function heimat(g){return GS5&&g.enemy!==false&&g.at3Herkunft&&HEIMAT[g.at3Herkunft.art]||undefined}
// Nur was das Gesicht braucht (kleine Nachricht an den Kern); ganz = eigenes 1.0-Aussehen behalten; Einzelkarten ohne Rüstung wie bisher die Kandidatenkarte
function knapp(g,ruestung){var b={},B=g.body||{};['head','rh','rfa','rua','rs','lh','lfa','lua','ls'].forEach(function(k){var p=B[k];if(p)b[k]={missing:!!p.missing,skullFracture:!!p.skullFracture,skullPlate:!!p.skullPlate,fracture:p.fracture&&p.fracture.skull?{skull:true}:null}});
 return{id:g.id,name:g.name,age:g.age,origin:g.origin,potential:g.potential,stature:g.stature,statureWide:g.statureWide,appearance:g.appearance,scars:(g.scars||[]).length?[1]:[],kills:0,nose:g.nose,teeth:g.teeth?{missing:g.teeth.missing,gold:g.teeth.gold}:undefined,
  dead:!!g.dead,skalp:g.skalp,dokCross:g.dokCross?true:undefined,body:b,enemy:!!g.enemy,equipment:{weapon:null,secondary:null,shield:null,armor:{}},enemyGear:{weapon:null,secondary:null,shield:null,armor:gurt(ruestung)},ganz:true,ku:heimat(g),relic:root.AT3TROPHAEE&&g.relic&&!g.notorious?{type:g.relic.type}:undefined}}      // BO2: Trophäe am Träger (ludus/trophaee.js)
function gurt(L){var r={};(L||[]).forEach(function(it){if(it&&/^(helm|chestplate|leftshoulder|rightshoulder)$/.test(it.def))r[it.def]=it});return r}
function stempel(g,ruestung){var s=JSON.stringify(knapp(g,ruestung)),h=0x811c9dc5,i;for(i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return g.id+':'+(h>>>0).toString(36)}
var MERK=new Map(), MMAX=220, SCHRITT=2, HAPPEN=1.2, RISS=null, ST={gemalt:0,gemerkt:0,auftraege:0,kernMs:0,malMs:0,malMax:0,schritt:[]};
function hol(key){var b=MERK.get(key);if(b){MERK.delete(key);MERK.set(key,b)}return b}
function merken(key,b){var alt=MERK.get(key);if(alt&&alt!==b)try{alt.close()}catch(e){}MERK.delete(key);MERK.set(key,b);if(MERK.size>MMAX){var k=MERK.keys().next().value,x=MERK.get(k);MERK.delete(k);try{x.close()}catch(e){}}}
function riss(){if(RISS)return RISS;var c=RISS=document.createElement('canvas');c.width=72;c.height=90;var k=c.getContext('2d');k.fillStyle='#1c1712';k.fillRect(0,0,72,90);k.fillStyle='#3a3027';k.beginPath();k.ellipse(36,42,25,33,0,0,7);k.fill();k.fillRect(24,66,24,24);k.beginPath();k.ellipse(36,96,44,18,0,0,7);k.fill();return c}
function lege(cv,b){var t=root.performance.now();if(cv.width!==b.width||cv.height!==b.height){cv.width=b.width;cv.height=b.height}var k=cv.getContext('2d');k.imageSmoothingEnabled=false;k.drawImage(b,0,0);t=root.performance.now()-t;ST.malMs+=t;ST.malMax=Math.max(ST.malMax,t);return t}
// o = {ka() → Promise AT3Kampf, basis, v, still() → noch gezeigt?, hoch (Höhe je Breite, sonst 1,25), ruestung(g) → getragene Stücke (Helm und Panzer zeigen, wie 1.0 in der Aufstellung)}. dazu([{cv, key (Text oder Funktion), g (Objekt oder Funktion), leute, spaet (nichts sofort malen, auch Gemerktes erst, wenn sichtbar), bild(b) (Bild ist da)}]) → Promise mit Messwerten, sobald alles Sichtbare liegt
function sammler(o){var offen=new Map(),laeuft=false,uhr=0,zu=false,fertig=[],m={n:0,gemerkt:0,geholt:0,schritte:0,ms:0,kernMs:0,malMs:0,abbruch:false},t0=root.performance.now(),nr=0,
  seit=0,
  io=root.IntersectionObserver?new root.IntersectionObserver(function(E){var frisch=false,n=root.performance.now();E.forEach(function(e){var x=offen.get(e.target);if(x){if(!x.kennt)frisch=true;x.da=e.isIntersecting;x.kennt=true}});
   if(frisch)return an(0);if(!seit)seit=n;an(kl(seit+250-n,0,90))},{rootMargin:'60px'}):null;      // beim schnellen Blättern erst malen, wenn es ruhiger wird (höchstens 250 ms warten)
 function ruf(){var L=fertig;fertig=[];m.ms=Math.round(root.performance.now()-t0);L.forEach(function(f){f(m)})}
 function schluss(){if(zu)return;zu=true;clearTimeout(uhr);if(io)io.disconnect();offen.clear();ruf()}
 function an(ms){if(zu||laeuft)return;clearTimeout(uhr);uhr=setTimeout(schritt,ms)}
 function weg(cv){offen.delete(cv);if(io)io.unobserve(cv)}
 function schritt(){if(zu||laeuft)return;seit=0;if(o.still&&!o.still()){m.abbruch=true;return schluss()}
  var B=[],K={},warten=false,rest=false,t2=root.performance.now();offen.forEach(function(x,cv){if(!cv.isConnected)return weg(cv);if(io&&!x.kennt){warten=true;return}if(x.da===false||B.length>=SCHRITT)return;
   if(root.performance.now()-t2>HAPPEN){rest=true;return}if(typeof x.key==='function')x.key=x.key();var b=hol(x.key);if(b){m.gemerkt++;ST.gemerkt++;m.malMs+=lege(cv,b);if(x.bild)x.bild(b);return weg(cv)}
   if(K[x.key])return;K[x.key]=1;B.push(x)});ST.schritt.push(root.performance.now()-t2);if(ST.schritt.length>200)ST.schritt.shift();
  if(rest&&!B.length)return an(0);
  if(!B.length){if(!warten)ruf();return}
  laeuft=true;var t1=0;Promise.resolve(o.ka()).then(function(KA){if(KA.dringend&&KA.dringend())return null;      // Kämpfe und Heilung zuerst
    t1=root.performance.now();return KA.gesichter({gs:B.map(function(x){var g=typeof x.g==='function'?x.g():x.g;return x.leute?g:knapp(g,o.ruestung&&o.ruestung(g))}),hoch:o.hoch},o.basis||'',o.v)}).then(function(r){laeuft=false;if(!r)return an(60);if(r.fehler&&root.console)console.warn('Gesichter:',r.fehler);
    var d=root.performance.now()-t1;m.schritte++;ST.auftraege++;m.kernMs+=r.ms;ST.kernMs+=r.ms;
    B.forEach(function(x,i){var b=r.bilder[i];if(!b){offen.forEach(function(y,cv){if(y.key===x.key)weg(cv)});return}ST.gemalt++;m.geholt++;merken(x.key,b);if(!zu){if(x.bild)x.bild(b);offen.forEach(function(y,cv){if(y.key===x.key){m.malMs+=lege(cv,b);weg(cv)}})}});
    an(Math.max(16,r.ms,d))}).catch(function(e){laeuft=false;m.fehler=String(e&&e.message||e);if(root.console)console.warn('Gesichter:',e);if(++nr<3)an(1000);else schluss()})}
 return{mess:m,zu:schluss,offen:function(){return offen.size},dazu:function(L){L.forEach(function(x){m.n++;var b=x.spaet?null:hol(x.key);if(b){m.gemerkt++;ST.gemerkt++;lege(x.cv,b);return}
   if(!x.spaet)lege(x.cv,riss());offen.set(x.cv,{key:x.key,g:x.g,leute:x.leute,bild:x.bild,da:io?undefined:true});if(io)io.observe(x.cv)});
  return new Promise(function(ok){fertig.push(ok);an(0)})}}}
A.knapp=knapp;A.stempel=stempel;A.sammler=sammler;A.riss=riss;A.stat=ST;A.merk=MERK;
if(typeof module!=='undefined'&&module.exports)module.exports=A;else root.AT3GESICHT=A;
})(typeof self!=='undefined'?self:this);
