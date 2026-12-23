// WAS DIE DATEI TUT: Die 78 Einmaligen (AT3 Schritt NG6, ARSENAL_FAHRPLAN.md): Alle Legendären des Arsenals (Stufe 6, 6+, 6++) liegen in den Truhen der 36 Berüchtigten mit vier und fünf Totenköpfen,
// jedes genau einmal je Welt. Der Seed entscheidet, wer was hütet: 6+ und 6++ bei fünf Totenköpfen (je zwei bis drei), 6 bei vier (je ein bis zwei). Rüstung liegt als ganzer Satz (acht Teile) darin.
// Die Truhe gehört zum Sieg, nicht zum Tod (BG1: Bosse sterben nicht mehr). Sie geht auf, wenn seine Waffe zum ersten Mal daheim ankommt (beute.js einraeumen). Kommt niemand lebend heim, ist er frei und behält sie.
// Kein eigenes Feld im Spielstand: Wo ein Stück liegt, folgt jedes Mal aus Seed, Verzeichnis der Besiegten und dem, was es noch gibt (gibtEs). Darum kann nichts doppelt entstehen, auch nicht durch Speichern unterwegs:
//   Es gibt das Stück noch (Kammer, Marktstand, Karren, bei einem Käufer, dem man es nachts wieder stehlen kann)  → in keiner Truhe.
//   Sonst, und sein erster Hüter ist noch frei  → bei ihm.  Sonst (beim Feind geblieben, Hüter in einem alten Stand schon besiegt)  → bei einem festen anderen, der noch frei ist. Ist keiner mehr frei, ist es weg.
//  zuteilung(seed) → {Nummer: erster Hüter} · inhalt(z, id, besiegt) → [Nummern] in seiner Truhe · oeffne(z, id, {besiegt, von, ort}) → {von, L:[Name]} oder null, legt alles in die Kammer
// GU9 (GUERTEL_FAHRPLAN.md): dazu die sechs Gürtel 6+ und 6++, eigens verteilt (guertel(seed)) auf sechs verschiedene mit fünf Totenköpfen. zuteilung bleibt genau die der 78, in laufenden Welten wandert nichts.
//  Ist der erste Hüter eines Gürtels schon besiegt, liegt der Gürtel wie alles andere bei einem, der noch frei ist. Notausschalter ?gu9=0, ?gu=0: keine Gürtel in den Truhen.
//  besiegt = Kennungen der Besiegten ohne ihn selbst. Den Satz in der Ankündigung schreibt beruechtigte.js.
// Noch nicht gezeichnete Stücke liegen mit darin und zeigen das Bild der Grundwaffe. Grom lernt nichts daraus (schmied.js lerne).
// Für die Geschichte der zehn Bosse (BO10 bis BO19): Kommt seine Waffe nicht über einraeumen heim, nach dem Sieg AT3BEUTE.truhe(z, id, von, ort) rufen, genau einmal und bevor sonst etwas eingeräumt wird.
// Kosten: nur bei der Heimkehr mit einem besiegten Berüchtigten, einmal durch die eigenen Stücke. Kein Zufall außer dem Seed. Notausschalter ?ng6=0, ?ng=0: keine Truhen, kein Satz; was man hat, bleibt.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&!!module.exports,Q=root.location&&root.location.search||'',AUS=/[?&]ng6?=0(?![0-9])/.test(Q);
var AB=4,LB={bow:{4:80,5:90},crossbow:{4:300,5:350}};      // Zugstärke wie daten/beruechtigte.json „zug“ (der Test vergleicht)
var GEH={},ZU=null,ZS=null,GU=null,GS=null;
function mod(g,f){if(root[g])return root[g];if(NODE)return require('./'+f);if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function ARS(){return mod('AT3ARSENAL','arsenal.js')}
function KER(){return mod('AT3KERKER','kerker.js')}
function WAF(){return mod('AT3WAFFEN','waffen.js')}
function hash(s){for(var h=0x811c9dc5,i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);return(h^h>>>16)>>>0}
function misch(L,s){return L.map(function(x){return[hash(s+':'+x),x]}).sort(function(a,b){return a[0]-b[0]||(a[1]<b[1]?-1:1)}).map(function(e){return e[1]})}
function hueter(k){var S=KER().STUFE;return Object.keys(S).filter(function(id){return k?S[id]===k:S[id]>=AB})}
function einmalige(){var A=ARS();return A.alle().filter(function(n){var s=A.eintrag(n).stufe;return s==='6'||s==='6+'||s==='6++'})}
function zuteilung(seed){seed=seed>>>0;if(ZS===seed&&ZU)return ZU;var A=ARS(),Z={},t='truhe:'+seed;
 [[4,function(s){return s==='6'}],[5,function(s){return s!=='6'}]].forEach(function(g){var H=misch(hueter(g[0]),t+':h');misch(einmalige().filter(function(n){return g[1](A.eintrag(n).stufe)}),t+':n').forEach(function(n,i){Z[n]=H[i%H.length]})});
 ZS=seed;ZU=Z;return Z}
function guertel(seed){var A=ARS(),L=A.guertel?A.guertel().filter(function(n){return /^6\+/.test(A.eintrag(n).stufe)}):[];if(!L.length)return{};seed=seed>>>0;if(GS===seed&&GU)return GU;var Z={},t='truhe:'+seed+':g',H=misch(hueter(5),t);
 L.forEach(function(n,i){Z[n]=H[i%H.length]});GS=seed;GU=Z;return Z}
// Alles, was es außerhalb der Truhen gibt. Von einem Rüstungssatz genügt ein Teil
function gibtEs(z){var D={};function da(s){if(s&&s.modell)D[s.modell]=1}
 (z.wk&&z.wk.teile||[]).forEach(da);if(z.wv){(z.wv.teile||[]).forEach(function(p){da(p.s)});(z.wv.auf||[]).forEach(function(e){da(e[1])})}(z.fu&&z.fu.f||[]).forEach(function(f){(f.s||[]).forEach(function(p){da(p.s)})});return D}
function seedVon(z){return z.wg&&z.wg.seed>>>0||0}
function inhalt(z,id,besiegt){if(!(KER().STUFE[id]>=AB))return[];var seed=seedVon(z),Z=Object.assign({},zuteilung(seed),guertel(seed)),D=gibtEs(z),frei=hueter().filter(function(b){return b===id||besiegt.indexOf(b)<0});
 return Object.keys(Z).filter(function(n){if(D[n])return false;return(frei.indexOf(Z[n])>=0?Z[n]:misch(frei,'truhe:'+seed+':'+n)[0])===id}).sort()}
function stuecke(nr,st,o){var A=ARS(),e=A.eintrag(nr);return(e.teile?Object.keys(e.teile):[e.def]).map(function(d){var s={id:'tr-'+nr+(e.teile?'.'+d:''),kind:e.kind,def:d,q:e.q,durability:100+e.q*10,maxDurability:100+e.q*10,
  up:{sharp:0,durable:0,balance:0,penetration:0},forgeQuality:0,src:'loot',von:String(o.von||'').slice(0,80),ort:String(o.ort||'').slice(0,80),forgedDay:o.tag|0};
 if(e.kind==='armor')s.material=e.material;if(LB[d]){s.lb=LB[d][st];s.rolls={damage:1}}return A.setze(s,nr)})}
function oeffne(z,id,o){if(AUS||!ARS()||!KER()||!WAF())return null;var L=inhalt(z,id,o.besiegt||[]),st=KER().STUFE[id];if(!L.length)return null;o={von:o.von,ort:o.ort,tag:Math.floor(z.tick/12000)};
 L.forEach(function(n){stuecke(n,st,o).forEach(function(s){WAF().rein(z,s)})});return{von:String(o.von||'').slice(0,80),L:L.map(function(n){return ARS().eintrag(n).name})}}

var P={get AUS(){return AUS},aus:function(v){AUS=!!v},einmalige:einmalige,zuteilung:zuteilung,guertel:guertel,gibtEs:gibtEs,inhalt:inhalt,stuecke:stuecke,oeffne:oeffne};
if(NODE)module.exports=P;else root.AT3TRUHEN=P;
})(typeof self!=='undefined'?self:this);
