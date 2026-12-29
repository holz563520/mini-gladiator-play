// WAS DIE DATEI TUT: Laubwald in der neuen Nahansicht (Phase NK): Waldboden in Flecken, Laubstreu, Kleinkram, Fundstücke, übernommen aus dem freigegebenen Musterstück (muster.js, NK1a). Läuft im Bildkern (maler.js). Besitzer: NK3.
AT3NAH.biom({ name: 'laubwald', toene: ['#172907', '#273e0d', '#2f4a2c', '#3b5517', '#3b5517', '#515c2c', '#536f26', '#5e6a32', '#6f7f4a'], spuren: [], schilder: [],
  // Kleinkram auf freien Feldern, Promille
  kleinkram: [{ id: 'nk-stamm', dichte: 14 }, { id: 'nk-stein', dichte: 14 }, { id: 'nk-farn', dichte: 29 }, { id: 'nk-stein-b', dichte: 14 }, { id: 'nk-wurzel', dichte: 14 },
    // Fundstücke und Schilder, selten (NK3)
    { id: 'nk-pilzkreis', dichte: 2 }, { id: 'nk-schaedel', dichte: 1 }, { id: 'nk-stiefel', dichte: 1 }, { id: 'nk-sandale', dichte: 1 }, { id: 'nk-rad', dichte: 1 }, { id: 'nk-picknick', dichte: 1 }, { id: 'nk-grab', dichte: 1 }, { id: 'nk-schild-abkuerzung', dichte: 1 }],
  bauen(S) { const { kl, h, rausch, TONVON, HALB } = S, WALD = this.toene.map(h), LAUB = ['#24140a', '#3a2408', '#3d4130', '#5a4a30', '#5f3d23', '#664a2f', '#7a6b4f'].map(h);
    return { muster(x, y, st, P) { const { k, mittel, fein, korn, lod } = P;
      if (lod > 1) { let c = P.ton; if (TONVON[c] > 5) c = WALD[4]; if (lod < 3 && korn > .35) c = HALB[c]; return k > .4 ? WALD[7] : c }
      const s = rausch(x * .9 + 90, y * .9 + 20) * .8 + mittel * .2 + (fein - .5) * .36 + (korn - .5) * .1; if (s > .68) return LAUB[kl((s - .68) * 14 + mittel * 1.6 + (korn - .5) * 2.2 + .6 | 0, 0, 6)] | 256;
      let e = 3 + P.hl * 1.5 + (P.gross - .5) * 4 + (mittel - .5) * 3 + (fein - .5) * 1.6 + (korn - .5) * 1.1; if (k > .4) e += 1.6; return WALD[kl(e | 0, 0, 8)] } } } });
