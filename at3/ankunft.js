// WAS DIE DATEI TUT: VB6 (VOLLBILD_FAHRPLAN.md): New game → Lanista wählen → Vorgeschichte „Forty Silver“ → Ankunft im Ludus. Legt vorgeschichte.html als Vollbild über das Spiel, darunter entsteht die Welt.
// · start(erg) ruft spielstand.js, bevor das Startbild verschwindet: kein Zwischenbild. Gibt null (kein Film fällig) oder ein Versprechen zurück, das kommt, sobald die Auswahl steht; erst dann lädt die Welt.
// · Ist die Welt fertig und der gewählte Mann gezeichnet, ruhen Spielfeld und Weltuhr bis zum Ende des Films. Skip wartet dunkel nur auf den Rest des Ladens, dann geht das Bild im Ludus auf.
// · Merker im Spielstand (spielstand.js vorspiel, Feld spiel.l4v): {w: gewählter Mann, f: 1 = gesehen}. Fehlt er (alte Stände), läuft nichts von selbst. Wird das Spiel vorher geschlossen, kommt der Film beim nächsten Continue.
// · Menü ☰: „Watch the intro again“ zeigt ihn mit demselben Mann; ein alter Stand ohne gewählten Mann beginnt mit der Auswahl. Der Mann auf dem Spielfeld (ludus/npc.js) ist immer der gewählte.
// Notausschalter ?vb6=0 (auch ?vb4=0, ?vb=0, ?seedwahl=1). Testbrowser (navigator.webdriver) nur mit ?vb6=1. Ohne Film nichts je Bild.
(function(root){'use strict';
var D=root.document,Q=root.location.search,V='65a4773c',BASIS=((D.currentScript&&D.currentScript.src)||'').replace(/[^/?#]*([?#].*)?$/,'');
var AN=!/[?&](vb6?=0|vb4=0|ludus4=0|seedwahl=1)(?![0-9])/.test(Q)&&(/[?&]vb6=1(?![0-9])/.test(Q)||!root.navigator.webdriver);
var LADEN_MAX=120000,VORLAUF_MAX=10000,HILFE_AB=12000,F=null,T=function(k){return k},mess={};
var jetzt=function(){return root.performance.now()};
function stand(v){var S=root.AT3SPIELSTAND;return S&&S.vorspiel?S.vorspiel(v):null}
function spiel(){return root.AT3SPIEL||null}
function sichern(){var S=spiel(),P=S&&S.spielstand&&S.spielstand();if(P&&P.platz)P.speichern()}
function kaputt(){return !!(root.AT3SPIEL_FEHLER||root.AT3SPIEL_KERN_AUS)}

// Steht der Ludus wirklich? Gladiatoren da, richtige Ansicht, der gewählte Mann gemalt
function fast(){var S=spiel(),L=root.L4,B=root.AT3VB,G=S&&S.glad,N=root.L4NPC,m=N&&N.lanista&&N.lanista(),v=stand();
 return !!(S&&S.karte&&S.karte()&&G&&G.platz&&Object.keys(G.per||{}).length>1&&!(S.lb5&&S.lb5().wahl)&&L&&L.laeuft&&L.laeuft()&&(!B||!B.an||B.ansicht==='ludus'&&!B.blende)&&(!m||m.bild&&(m.spec.wahl||null)===(v&&v.w||null)))}
function steht(){return fast()&&!root.L4._offen()}      // dazu alles vorgezeichnet: kein Haus steht mehr als Umriss da
function ruhe(an){if(F.ruht===an)return;F.ruht=an;var S=spiel();if(F.feld)root.L4.ruhe(an);if(S&&S.uhrHalt&&S.kern&&S.kern())S.uhrHalt(an);
 if(!an&&F.neu){var K=S&&S.kern&&S.kern();if(K&&!K.zustand.tempo)K.befehl('tempo',1)}}      // ein Stand, der mitten im Film gesichert wurde, stünde sonst still

// Unter dem Film zeichnet das Feld nur vor: bei der ruhigen Auswahl zügig, im Film in kleinen Happen, damit er nicht ruckelt; danach (Skip) mit voller Kraft
function verdecken(){var L=root.L4,a=F.aus?'voll':stand()&&stand().w?'film':'wahl';if(!F.neu||!L||!L.verdeckt||!L.laeuft||!L.laeuft()||F.takt===a)return;F.takt=a;L.verdeckt(a==='voll'?{ms:24,alle:0}:a==='wahl'?{ms:7,alle:24}:{ms:4,alle:40})}
function film(neu){if(F)return F.vor;var h=D.createElement('div'),f=D.createElement('iframe'),s=D.createElement('div'),p=D.createElement('p'),b=D.createElement('button'),frei;
 h.id='vb6Film';h.style.cssText='position:fixed;inset:0;z-index:2147483000;background:#0b0706;transition:opacity .7s';
 f.title=T('ankunft.titel');f.allow='autoplay';f.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;display:block;background:#0b0706';
 s.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;text-align:center;background:#0b0706;color:#e8d9b5;font:22px/1.25 "AT3 Text",monospace;opacity:0;pointer-events:none;transition:opacity .25s';
 p.setAttribute('role','status');p.style.cssText='margin:0;max-width:420px';s.appendChild(p);b.type='button';b.className='knopf';b.textContent=T('ankunft.skip');b.hidden=true;b.style.cssText='position:absolute;right:calc(10px + env(safe-area-inset-right));top:calc(10px + env(safe-area-inset-top));min-height:44px';
 // feld = der Ludus war zu sehen und ruht so lange; über der Weltkarte oder unter Tage bleibt das Feld, wie es ist
 F={neu:neu,host:h,rahmen:f,dunkel:s,satz:p,ruht:false,aus:0,t0:jetzt(),ton:null,vorher:D.activeElement,vor:new Promise(function(ok){frei=ok})};F.feld=neu||!!(root.L4&&root.L4.laeuft&&root.L4.laeuft());F.frei=frei;mess={start:F.t0};
 // Beim Wiederansehen läuft der Film ohne weiteres Antippen los: Ton jetzt freigeben, sonst bleibt das Handy stumm (wie grom.js)
 if(!neu){var AC=root.AudioContext||root.webkitAudioContext;try{F.ton=AC?new AC():null;if(F.ton&&F.ton.state==='suspended')F.ton.resume()}catch(e){}var St=spiel()&&spiel().stimme&&spiel().stimme();if(St&&St.still)St.still()}
 root.addEventListener('message',hoer);f.onload=function(){try{if(!f.contentWindow.VG)ende();else f.contentWindow.focus()}catch(e){ende()}};
 b.onclick=ende;f.src=BASIS+'vorgeschichte.html?v='+encodeURIComponent(V);h.appendChild(f);h.appendChild(b);h.appendChild(s);D.body.appendChild(h);
 root.setTimeout(frei,VORLAUF_MAX);root.setTimeout(function(){if(F&&F.host===h&&!F.da)b.hidden=false},HILFE_AB);      // Auswahl kommt nicht: das Spiel hängt nicht daran
 F.knopf=b;if(!neu)ruhe(true);F.uhr=root.setInterval(schau,150);return F.vor}
function hoer(e){var d=e.data,v;if(!F||e.source!==F.rahmen.contentWindow||!d||!d.vg)return;
 if(d.art==='bereit'){F.da=true;F.knopf.hidden=true;mess.auswahl=jetzt()-F.t0;F.frei()}
 else if(d.art==='lanista'&&d.wahl){v=stand();if(!(v&&v.w)){stand({w:d.wahl,f:v&&v.f});mess.gewaehlt=jetzt()-F.t0;sichern()}}
 else if(d.art==='ende')ende()}
function schau(){if(!F)return;if(!F.aus){verdecken();if(!F.ruht&&steht()){mess.welt=jetzt()-F.t0;ruhe(true)}return}
 verdecken();var t=jetzt()-F.aus;if(t<300)return;
 if(F.rahmen){try{F.rahmen.src='about:blank'}catch(e){}F.rahmen.remove();F.rahmen=null}
 if(F.ruht){ruhe(false);if(root.L4&&F.neu)root.L4.fokus('courtyard');F.wach=0;return}
 // Im Dunkeln stört kein Stillstand: fehlen nur noch Zeichnungen, den Rest in einem Zug malen (vorher steht der Satz auf dem Schirm)
 if(F.feld&&F.neu&&t>700&&fast()&&root.L4._offen()&&!F.rest){if(!F.satz.textContent){F.satz.textContent=T('ankunft.wartet');return}F.rest=true;var tr=jetzt();try{root.L4._allesVorzeichnen()}catch(e){if(root.console)console.warn('VB6:',e)}mess.rest=jetzt()-tr;return}
 if(F.feld&&!steht()&&!kaputt()&&t<LADEN_MAX){F.wach=0;if(t>900&&!F.satz.textContent)F.satz.textContent=T('ankunft.wartet');return}
 if(++F.wach<3)return;      // drei Blicke lang in Ordnung: das erste gezeigte Bild ist ganz
 if(root.L4&&F.neu&&F.wach===3){root.L4.fokus('courtyard');if(root.L4.verdeckt)root.L4.verdeckt(null);return}
 if(F.neu&&F.wach<6)return;      // zwei, drei echte Bilder, bevor es hell wird
 auf()}
function ende(){if(!F||F.aus)return;F.aus=jetzt();mess.ende=F.aus-F.t0;F.frei();F.knopf.hidden=true;root.removeEventListener('message',hoer);var v=stand();stand(v&&v.w?{w:v.w,f:1}:null);F.dunkel.style.opacity=1}
function auf(){var A=F;F=null;root.clearInterval(A.uhr);mess.gewartet=jetzt()-A.aus;try{if(A.ton)A.ton.close()}catch(e){}A.host.style.pointerEvents='none';A.host.style.opacity=0;sichern();
 root.setTimeout(function(){A.host.remove();try{if(A.vorher&&A.vorher.isConnected)A.vorher.focus({preventScroll:true})}catch(e){}},720)}

function start(erg){if(!AN||F||!erg)return null;var v=erg.daten?erg.daten.spiel&&erg.daten.spiel.l4v:erg.start?{}:null;if(!v||v.f)return null;stand(v);return film(true)}
function nochmal(){if(AN&&!F&&spiel()&&spiel().kern&&spiel().kern())film(false)}
// Knopf im Menü ☰ (vollbild.js), nach der Textdatei
function texte(t){T=t||T;var B=root.AT3VB,k=D.querySelector('#vbMenu .vbKnoepfe');if(!AN||!B||!B.an||!k||D.getElementById('vb6Knopf'))return;
 var b=D.createElement('button');b.id='vb6Knopf';b.type='button';b.className='knopf klein';b.textContent=T('ankunft.nochmal');b.onclick=function(){B.menue(false);nochmal()};k.appendChild(b)}
root.AT3ANKUNFT={an:AN,start:start,nochmal:nochmal,texte:texte,mann:function(){var v=stand();return v&&v.w||null},laeuft:function(){return F},beschaeftigt:function(){return !!F&&F.neu&&!F.ruht},steht:steht,mess:function(){return mess}};
})(self);
