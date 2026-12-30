// WAS DIE DATEI TUT: Vorarbeit für die neue Weltkarte, solange der Ludus zu sehen ist (Phase GK, GK57, aus mit ?gk=0): Ein Helferkern (kern.js) rechnet die Welt und malt den Globus in kleinen Stücken mit Pausen vor. Beim Öffnen übernimmt GK.starten genau diesen Kern.
// Der Hauptkern startet nur den Kern und bekommt bis zum Öffnen keine einzige Antwort: kein Auspacken, keine Grafik, kein Ruckeln. Gebaut wird die Anzeige wie bisher erst beim Öffnen.
// Schnittstelle: AT3GKVOR.starten({ basis, v, seed, welt, rang(), ort() → {x, y} in Feldern, steht() }) · nimm(seed) → Helferkern | null · ende() · stand() → '' | 'wartet' | 'laeuft'
// Wann: Ludus offen, Seite sichtbar, Ankunft vorbei, alte Karte vorgezeichnet (spätestens nach 6 s), das alles seit 2 s. Nicht auf Geräten mit höchstens 2 GB (ein Kern belegt über 100 MB). Notausschalter ?gk57=0. Hauptkern. Besitzer: GK57.
(() => {
'use strict';
const RUHE = 2000;      // so lange muss der Ludus schon ruhig dastehen: In den ersten Sekunden lädt er selbst noch
let kern = null, saat = 0, nr = 0, warten = false;
const ende = () => { nr++; warten = false; if (kern) kern.terminate(); kern = null };
const S = location.search, NK = /[?&]nk=1(?![0-9])/.test(S) || !(/[?&]nk=0(?![0-9])/.test(S) || navigator.webdriver), roh = S.replace(/^\?/, '&').replace(/&v=[^&]*/g, ''), zeile = NK && !/&nk=1(?![0-9])/.test(roh) ? roh + '&nk=1' : roh;      // dieselben Schalter wie in GK.starten (GK.kernzeile, NK21: neue Nahansicht ist Standard)
const starten = o => { ende(); if (navigator.deviceMemory <= 2) return; const n = nr, t0 = performance.now(); let seit = 0; warten = true;
  const ruhig = () => { const B = window.AT3VB; return !document.hidden && B && B.an && B.ansicht === 'ludus' && !(window.L4 && L4.eile && L4.eile()) && !(window.AT3ANKUNFT && AT3ANKUNFT.beschaeftigt()) && (o.steht() || performance.now() - t0 > 6000) };
  (function schau() { if (n !== nr) return; if (!ruhig()) { seit = 0; setTimeout(schau, 250); return } seit ||= performance.now(); if (performance.now() - seit < RUHE) { setTimeout(schau, 250); return } warten = false; const q = o.ort(), w = new Worker(o.basis + 'gk/kern.js?v=' + o.v + zeile); kern = w; saat = o.seed >>> 0;
    const aus = e => { if (kern !== w) return; console.warn('GK Vorlauf:', e.message || e.data && e.data.text || e); w.terminate(); kern = null }; w.onerror = aus; w.onmessage = e => { if (e.data.art === 'vorlaufAus') aus(e) };      // misslingt er, öffnet die Karte wie ohne Vorlauf
    w.postMessage({ art: 'start', seed: saat, rechne: true, welt: o.welt, rang: o.rang && o.rang(), vorrat: { x: q.x / 1024, y: q.y / 1024, v: o.v } }) })() };
const nimm = seed => { nr++; warten = false; const w = kern; kern = null; if (!w) return null; if (saat !== seed >>> 0) { w.terminate(); return null } w.onmessage = w.onerror = null; return w };
window.AT3GKVOR = { starten, nimm, ende, stand: () => kern ? 'laeuft' : warten ? 'wartet' : '' };
})();
