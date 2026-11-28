// WAS DIE DATEI TUT: Baustelle beim Größenwechsel eines Orts (AT3 N7c3, Thomas 28.11.2026). Einen Spieltag lang nach dem Wechsel (ortswachstum.js, Beginn der
// Epoche) stehen die Häuser, Mauerteile und Türme des neuen Plans im Bauzustand aus G5b (baubild.js): erst nur Punktmuster (geplant), dann halbe Wand mit
// Punktmuster darüber (in Arbeit), dann fertig. Jedes Gebäude hat seinen eigenen Beginn (fest aus Ort und Lage), so werden sie nach und nach fertig.
// Der Tag ist in STUFEN Schritte geteilt (Vorschlag Regel 11: 8 Schritte, also alle 75 s Echtzeit bei 10 Minuten je Spieltag); nur beim Schritt wird neu gezeichnet.
// Zusatzteile nach der Ortsbilanz (Leitgebäude, Hafen …) kommen ohnehin mit dem neuen Plan (ortsbild.wahl) und bauen sich hier mit.
// Kerne: läuft im Bildkern (ortsflaeche.js), nie auf dem Hauptkern. Baustellen-Bilder entstehen aus dem fertigen Gebäudebild (gleiche Größe, gleicher Anker),
// einmal je Bild und Zustand, schwach gemerkt (WeakMap: fällt das Gebäudebild aus dem Speicher, geht die Baustelle mit). Keine neue Grafik, keine neue Farbe.
// Notausschalter ?n7c3=0: kein Bauzustand, der neue Plan steht sofort fertig da (wie N7c2).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n7c[23]?=0/.test(root.location.search||''));
var STUFEN=8, SPANNE=0.6, DAUER=0.4, Z_PLAN=1, Z_ARBEIT=2;   // Beginn je Gebäude in [0, SPANNE) des Tags, Bauzeit DAUER (Vorschläge Regel 11), Zustände wie baubild.js

function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
// Schritt im Bautag: tag = Spieltag (auch Bruchteil), seit = erster Tag des neuen Stands (null = kein Wechsel). STUFEN = fertig.
function schritt(tag,seit){if(AUS||tag==null||seit==null)return STUFEN;var d=tag-seit;if(!(d>=0)||d>=1)return STUFEN;return Math.floor(d*STUFEN+1e-9)}
// Zustand eines Gebäudes (Ort k, Planfeld i, j) im Schritt s: 0 fertig, 1 geplant (Punktmuster), 2 in Arbeit (halbe Wand)
function zustand(k,i,j,s){if(s>=STUFEN)return 0;var h=mix(Math.imul(k+1,0x9e3779b1)^Math.imul(i+1,0x85ebca6b)^Math.imul(j+1,0xc2b2ae35))/4294967296,p=s/STUFEN,a=h*SPANNE;
 return p>=a+DAUER?0:p>=a?Z_ARBEIT:Z_PLAN}

// Baustellen-Bild aus dem fertigen Bild sp ({w, h, ax, ay, px}, 255 = durchsichtig). Geplant: nur jeder zweite Bildpunkt (Schachbrett, wie baubild.malen Modus 1).
// In Arbeit: je Spalte die untere Hälfte der deckenden Punkte ganz, darüber Punktmuster (wie Modus 2, aber nach der Höhe des Gebäudes statt fester 17 Bildpunkte).
var CACHE=typeof WeakMap!=='undefined'?new WeakMap():null, ST={bilder:0,ms:0};
function bild(sp,z){if(!z||!sp||!sp.px)return sp;var c=CACHE&&CACHE.get(sp);if(c&&c[z])return c[z];
 var t0=typeof performance!=='undefined'?performance.now():0,w=sp.w,h=sp.h,s=sp.px,px=new Uint8Array(w*h).fill(255),x,y;
 for(x=0;x<w;x++){var o=-1,u=-1;for(y=0;y<h;y++)if(s[y*w+x]!==255){if(o<0)o=y;u=y}if(o<0)continue;var g=z===Z_ARBEIT?u+1-((u-o+1)>>1):h;
  for(y=o;y<=u;y++){var v=s[y*w+x];if(v===255)continue;if(y>=g||!((x+y)&1))px[y*w+x]=v}}
 var r={w:w,h:h,ax:sp.ax,ay:sp.ay,px:px};if(CACHE){if(!c)CACHE.set(sp,c=[null,null,null]);c[z]=r}ST.bilder++;if(t0)ST.ms+=performance.now()-t0;return r}

var B={AUS:AUS,STUFEN:STUFEN,SPANNE:SPANNE,DAUER:DAUER,schritt:schritt,zustand:zustand,bild:bild,stand:function(){return{bilder:ST.bilder,ms:ST.ms}}};
if(typeof module!=='undefined'&&module.exports)module.exports=B;else root.AT3ORTSBAU=B;
})(typeof self!=='undefined'?self:this);
