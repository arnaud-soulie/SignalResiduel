// Les règles de la mémoire de MNÉMÉ : vie des mots, relecture, corrosion.
// Module « pur » : le jeu (src/partie/deroule.js) et le simulateur (outils/simulation.js) appliquent
// exactement ces règles. Toute modification se voit donc aussi dans les simulations et les tests.
//
// Chaque mot du lexique a une vie (v) :
//   - au départ : vieInitiale (vieRelu pour les mots permanents) ;
//   - relu (par le joueur ou par # relu) : remonte à vieRelu ;
//   - à chaque corrosion, un mot du nuage qui n'a pas été relu perd 1 ; à 0, il meurt.
// Les mots permanents ne perdent jamais de vie.

export function creerMemoire({ lexique, permanents = new Set(), vieInitiale, vieRelu, surcharges = 0 }) {
  /** clé → { w: le mot, t: 'K' (mot-clé) ou 'I' (souvenir), v: vie, alive: vivant ?, in: arrivé dans le nuage ? } */
  const mots = new Map();
  const creer = (w, t) => mots.set(w, { w, t, v: permanents.has(w) ? vieRelu : vieInitiale, alive: true, in: false });
  lexique.cles.forEach((w) => creer(w, 'K'));
  lexique.souvenirs.forEach((w) => creer(w, 'I'));

  /** Nombre d'impulsions du condensateur de secours restantes. */
  let restant = Math.max(0, Math.floor(+surcharges || 0));

  /** Les mots vivants présents dans le nuage, dans leur ordre d'arrivée. */
  const nuage = [];

  return {
    mots,
    nuage,
    permanents,
    vieRelu,
    mot: (k) => mots.get(k),
    estDansNuage: (k) => nuage.some((o) => o.w === k),
    surchargesRestantes: () => restant,

    /** Utilise le condensateur de secours sur un mot affaibli du nuage : le remonte à vieRelu. */
    surcharger(k) {
      if (restant <= 0) return null;
      const o = mots.get(k);
      if (!o || !o.alive || !o.in || permanents.has(k) || o.v >= vieRelu) return null;
      restant -= 1;
      o.v = vieRelu;
      return o;
    },

    /** Ajoute n impulsions au condensateur de secours (ex. énergie économisée ailleurs). */
    ajouterSurcharge(n = 1) {
      const ajout = Math.max(0, Math.floor(+n || 0));
      restant += ajout;
      return restant;
    },

    /**
     * Triage actif : déleste volontairement un secteur non permanent (sourceCle) pour stabiliser
     * immédiatement un autre secteur affaibli (cibleCle) à vieRelu. Renvoie { source, cible } ou null.
     */
    transferer(sourceCle, cibleCle) {
      if (!sourceCle || !cibleCle || sourceCle === cibleCle) return null;
      const source = mots.get(sourceCle);
      const cible = mots.get(cibleCle);
      if (!source || !cible || !source.alive || !cible.alive || !source.in || !cible.in) return null;
      if (permanents.has(sourceCle) || permanents.has(cibleCle)) return null;
      if (cible.v >= vieRelu) return null;
      source.alive = false;
      const idx = nuage.indexOf(source);
      if (idx >= 0) nuage.splice(idx, 1);
      cible.v = vieRelu;
      return { source, cible };
    },

    /** Fait entrer un mot dans le nuage. Renvoie le mot, ou null s'il y est déjà ou s'il est mort. */
    ajouter(k) {
      const o = mots.get(k);
      if (!o || o.in || !o.alive) return null;
      o.in = true;
      nuage.push(o);
      return o;
    },

    /** Remonte la vie d'un mot vivant (même s'il n'est pas encore arrivé). Renvoie le mot, ou null s'il est mort. */
    relire(k) {
      const o = mots.get(k);
      if (!o || !o.alive) return null;
      o.v = Math.max(o.v, vieRelu);
      return o;
    },

    /**
     * Corrosion de fin de cycle. relus : les mots relus ce cycle (clés).
     * Met à jour les vies et renvoie les mots arrivés à 0, sans encore les tuer.
     */
    corroder(relus) {
      const relusSet = new Set(relus);
      const mourants = [];
      for (const o of nuage) {
        if (!o.alive) continue;
        if (permanents.has(o.w) || relusSet.has(o.w)) o.v = vieRelu;
        else {
          o.v = Math.max(0, o.v - 1);
          if (o.v === 0) mourants.push(o);
        }
      }
      return mourants;
    },

    /** Le mot meurt et quitte le nuage. */
    tuer(o) {
      o.alive = false;
      const i = nuage.indexOf(o);
      if (i >= 0) nuage.splice(i, 1);
    },

    /** Les mots qui mourront à la prochaine corrosion s'ils ne sont pas relus. */
    faibles() {
      return nuage.filter((o) => o.alive && o.v === 1 && !permanents.has(o.w)).map((o) => o.w);
    },

    /** Exporte un instantané sérialisable de la mémoire vive et du condensateur. */
    exporter() {
      return {
        mots: [...mots.values()].map(({ w, v, alive, in: dans }) => ({ w, v, alive, in: dans })),
        nuage: nuage.map((o) => o.w),
        surcharges: restant,
      };
    },

    /** Restaure la mémoire vive et le condensateur à partir d'un instantané exporté. */
    importer(snap) {
      if (!snap || !Array.isArray(snap.mots)) return false;
      for (const s of snap.mots) {
        const o = mots.get(s.w);
        if (!o) continue;
        o.v = Number.isFinite(+s.v) ? +s.v : o.v;
        o.alive = !!s.alive;
        o.in = !!s.in;
      }
      nuage.length = 0;
      if (Array.isArray(snap.nuage)) {
        for (const w of snap.nuage) {
          const o = mots.get(w);
          if (o && o.alive) {
            o.in = true;
            nuage.push(o);
          }
        }
      }
      if (Number.isFinite(+snap.surcharges) && +snap.surcharges >= 0) restant = Math.floor(+snap.surcharges);
      return true;
    },
  };
}
