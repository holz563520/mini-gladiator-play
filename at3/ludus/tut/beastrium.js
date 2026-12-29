// WAS DIE DATEI TUT: Tutorial „Beastrium“, Schritt SL12 (SPIELFELD2_FAHRPLAN.md): Placida Leftovers zeigt Käfige, Tierkarte und Gruft der Tiere; danach die Löwenszene aus 1.0 (lion.js) mit Grom und zwei eigenen Männern am Käfig.
// · Startet beim ersten Hinabsteigen (ludus4u:auf), sonst über „Explain this place“. Drei Teile: Käfige, Gruft, Löwe; gemerkt wird am Anfang der letzten beiden. Wer mitten darin hinaufgeht oder neu lädt, macht beim angefangenen Teil weiter.
// · Tiere werden gefangen, nie gekauft (Regel 24): kein Kaufknopf, kein Geschenk. Ohne eigenes Tier erklärt sie den leeren Käfig. Die Rede des Schmieds aus dem Fahrplan ist nicht eingebaut (noch nicht beauftragt).
// · Figuren sind vorhandene Bilder: placida.png (BT4), Grom (schmiede.js, grom.male), eigene Männer (leute.js). Sie stehen still, keine eigene Schleife, und bleiben, bis man die Karte verlässt. Ist Placida gerade mit
//   einem Paar in der Sandgrube, spricht sie nur. Texte sprache/tut-beastrium-en.json. Notausschalter ?sl12=0 (kein Selbststart), ?vb7=0 (alles).
(function(root){
'use strict';
function pk7(u){var F=self.AT3FELDFIGUR;return F?F.pfad(u):u}/* PK7a (feldfigur.js): neue Köpfe und Körper */
var T=root.L4TUT;if(!T)return;
var ID='beastrium',ORT='beastrium',D=root.document,SK=D&&D.currentScript&&D.currentScript.src||'',Q=root.location&&root.location.search||'';
var teil=0,KAEFIG='k1',BUEHNE='k1',PB=null,KARTE='dom:.l4karte';
var OBEN={x:264,y:62,w:736,h:134},GRUFT={x:768,y:672,w:240,h:118},HAUFEN={x:836,y:800,w:108,h:46},P1={x:214,y:236},P2={x:806,y:862};
function U(){return root.L4U||null}
function K(){return U().instanz()}
function geht(){return !!(U()&&U().karteVon&&U().karteVon(ORT))}
function unten(){return !!(U()&&U().offen&&U().offen()===ID)}
function tor(){return !unten()&&geht()}
function im(n){return function(){return unten()&&teil<=n}}
function tiere(){var B=root.L4BEAST,f=root.L4PLACIDA?root.L4PLACIDA.fort():{};return B&&unten()?B.tiere().filter(function(t){return !f[t.id]}):[]}
function kaefig(id){return root.L4BEAST.KAEFIGE.filter(function(c){return c.id===id})[0]}
function loewe(){return tiere().filter(function(t){return t.art==='katze'})[0]}
function belegt(){var n=+KAEFIG.slice(1);return tiere().some(function(t){return t.kaefig===n})}
function auf(){return unten()&&T.karteAuf(KAEFIG)}
function waehlen(){var t=loewe()||tiere()[0];KAEFIG='k'+(t?t.kaefig:1)}
function hatTier(){if(!im(0)())return false;waehlen();return belegt()}

// ── Figuren: nur aufstellen, nichts bewegen ──
function placida(o){var J=PB;if(!unten()||!J)return;K().entferne('sl12-placida');if(root.L4PLACIDA&&Object.keys(root.L4PLACIDA.fort()).length)return;
 U().figur({id:'sl12-placida',x:o.x,fy:o.y,name:'Placida Leftovers.',bild:{bild:J,cw:96,ch:104,ax:50,ay:96,k:.5}})}      // Zelle 8 der ersten Reihe: steht
function buehne(){var l=loewe(),c,x,y,G=root.L4&&root.L4.schmiede&&root.L4.schmiede.grom,LL=root.L4LEUTE,k=K();BUEHNE='k'+(l?l.kaefig:1);c=kaefig(BUEHNE);x=c.x+c.w/2;y=c.fy+c.t+42;
 ['grom','r0','r1'].forEach(function(n){k.entferne('sl12-'+n)});
 if(G&&G.male){var g={wer:'schmied',dir:1,lauf:0,haltung:'stand',verkehrt:false,x:x-42,fy:y};k.figur({id:'sl12-grom',x:g.x,y:y,fy:y,bw:50,bh:92,tw:16,th:78,male:function(q,t){G.male(q,g,t)}})}
 (LL&&LL.liste?LL.liste():[]).filter(function(m){return !!LL.bild(m.id)}).slice(0,2).forEach(function(m,i){var f=U().figur({id:'sl12-r'+i,x:x+18+i*32,fy:y-4+i*9,name:m.name,bild:LL.bild(m.id)});if(f)f.row=1})}      // Reihe 1: schaut nach links zu Grom
function szene(){var c=kaefig(BUEHNE);return{x:c.x-12,y:c.fy-c.h,w:c.w+24,h:c.h+c.t+52}}
function ort(o){return function(){return{x:o.x-26,y:o.y-54,w:56,h:60}}}
function bildLaden(){if(PB||!SK||!root.Image)return;var i=new root.Image(),v=(SK.match(/[?&]v=([^&#]+)/)||[])[1];i.onload=function(){PB=i;if(unten()&&T.laeuft()===ID)placida(teil?P2:P1)};i.src=pk7(SK.replace(/tut\/[^/]*$/,'')+'unten/placida.png'+(v?'?v='+v:''))}

function u(n,s){s.wenn=s.wenn||im(n);s.braucht=s.braucht||unten;s.zurueck=s.zurueck||'tuer';return s}      // Schritt unter Tage: wer hinaufgeht, steht wieder am Eingang
function rede(name,wer,mehr){return u(2,Object.assign({name:name,wer:wer,hell:szene,zoom:1.5,zeige:name},mehr))}
T.neu({figur:{p:'sl12-placida',g:'sl12-grom',r:'sl12-r0'},id:ID,ort:ORT,titel:'Placida explains the Beastrium',
 bedingung:function(){return !/[?&]sl12=0(?![0-9])/.test(Q)&&geht()&&T.stand().some(function(x){return String(x).indexOf(ID+'@')===0})},      // von selbst nur Angefangenes; der erste Start kommt beim Hinabsteigen
 anfang:function(){var s=T.stand().filter(function(x){return String(x).indexOf(ID+'@')===0})[0]||'';teil=/@gruft$/.test(s)?1:/@loewe$/.test(s)?2:0;bildLaden()},
 schritte:[
  {name:'zu',wenn:function(){return !geht()},hell:ORT,zoom:1,zeige:'zu'},
  {name:'tuer',immer:true,wenn:tor,hell:ORT,zoom:1,zeige:'tuer',hinweis:'tuerH',warte:'tap:'+ORT},
  {name:'runter',immer:true,wenn:tor,karte:true,offen:true,braucht:function(){return T.karteAuf(ORT)||unten()},zurueck:'tuer',fokus:ORT,zoom:1,hell:'dom:.l4karte .l4unten',zeige:'runter',hinweis:'runterH',warte:unten},
  // ── 1 Käfige: gefangen, nie gekauft ──
  u(0,{name:'hallo',hell:ort(P1),zoom:1.6,zeige:'hallo',tu:function(){placida(P1)}}),
  u(0,{name:'kaefige',hell:OBEN,zoom:1.2,zeige:'kaefige'}),
  u(0,{name:'waehle',wenn:hatTier,hell:function(){return KAEFIG},zoom:1.5,zeige:'waehle',hinweis:'waehleH',karte:true,offen:true,sperre:function(){return[KAEFIG]},warte:auf}),
  u(0,{name:'waehleL',wenn:function(){return im(0)()&&!hatTier()},hell:function(){return KAEFIG},zoom:1.5,zeige:'waehleL',hinweis:'waehleH',karte:true,offen:true,sperre:function(){return[KAEFIG]},warte:auf}),
  u(0,{name:'tier',wenn:function(){return auf()&&belegt()},karte:true,fokus:function(){return KAEFIG},zoom:1.3,hell:KARTE,zeige:'tier'}),
  u(0,{name:'leer',wenn:function(){return auf()&&!belegt()},karte:true,fokus:function(){return KAEFIG},zoom:1.3,hell:KARTE,zeige:'leer'}),
  u(0,{name:'fangen',hell:ort(P1),zoom:1.6,zeige:'fangen'}),
  // ── 2 Gruft der Tiere ──
  u(1,{name:'gruft',sicher:true,hell:GRUFT,zoom:1.4,zeige:'gruft',tu:function(){teil=1;placida(P2)}}),
  u(1,{name:'knochen',hell:HAUFEN,zoom:1.7,zeige:'knochen',tu:buehne}),      // Grom und die Männer stellen sich auf, solange die Kamera unten bei der Gruft ist
  // ── 3 Die Sache mit dem Löwen (1.0 lion.js, gekürzt) ──
  rede('loewe','p',{sicher:true,tu:function(){if(teil<2||!K().figuren().some(function(f){return f.id==='sl12-grom'}))buehne();teil=2}}),
  rede('loeweLeer','p',{wenn:function(){return im(2)()&&!loewe()}}),
  rede('scheu','g'),rede('haelften','r'),rede('achtung','g'),rede('schwanz','g'),rede('wir','r'),rede('zwei','g'),rede('helm','r'),rede('glaube','g'),rede('schluss','p')]});

if(root.addEventListener){
 // Erstes Hinabsteigen: kurz warten, bis die Abblende fort ist; nichts, wenn schon etwas läuft oder eine Karte offen ist
 root.addEventListener('ludus4u:auf',function(e){if(!e.detail||e.detail.id!==ID||/[?&]sl12=0(?![0-9])/.test(Q)||T.laeuft()||T.gesehen(ID))return;
  setTimeout(function(){if(unten()&&!T.laeuft()&&!T.gesehen(ID)&&!T.karteAuf())T.starte(ID)},700)});
 // Quer und am PC öffnet sich die Karte schon unter dem Finger: Der Klick, der zum Antippen gehört, darf nicht ihren Knopf darunter treffen (wie bei tap: in tutorial.js)
 root.addEventListener('ludus4u:tap',function(){if(T.laeuft()!==ID)return;var f=function(x){if(x.target.closest&&x.target.closest('.l4karte')){x.stopPropagation();x.preventDefault()}};D.addEventListener('click',f,true);setTimeout(function(){D.removeEventListener('click',f,true)},250)})}
})(typeof self!=='undefined'?self:this);
