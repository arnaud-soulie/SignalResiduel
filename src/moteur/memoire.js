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

  /** Un seul triage actif autorisé par cycle (remis à zéro après chaque corrosion). */
  let triageFaitCeCycle = false;

  /** Secteurs stabilisés dans le cycle courant (condensateur ou triage) : protégés de la corrosion de fin de cycle. */
  const proteges = new Set();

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
    triageDisponible: () => !triageFaitCeCycle,

    /** Utilise le condensateur de secours sur un mot affaibli du nuage : le remonte à vieRelu pour ce cycle. */
    surcharger(k) {
      if (restant <= 0) return null;
      const o = mots.get(k);
      if (!o || !o.alive || !o.in || permanents.has(k) || o.v >= vieRelu) return null;
      restant -= 1;
      o.v = vieRelu;
      proteges.add(k);
      return o;
    },

    /** Ajoute n impulsions au condensateur de secours (ex. énergie économisée ailleurs). */
    ajouterSurcharge(n = 1) {
      const ajout = Math.max(0, Math.floor(+n || 0));
      restant += ajout;
      return restant;
    },

    /**
     * Triage actif (une fois par cycle) : déleste volontairement un secteur non permanent encore viable
     * (v >= 2, afin d'empêcher de recycler gratuitement un secteur déjà condamné à 1 point) pour stabiliser
     * immédiatement un autre secteur affaibli (cibleCle) à vieRelu pour ce cycle. Renvoie { source, cible } ou null.
     */
    transferer(sourceCle, cibleCle) {
      if (triageFaitCeCycle || !sourceCle || !cibleCle || sourceCle === cibleCle) return null;
      const source = mots.get(sourceCle);
      const cible = mots.get(cibleCle);
      if (!source || !cible || !source.alive || !cible.alive || !source.in || !cible.in) return null;
      if (permanents.has(sourceCle) || permanents.has(cibleCle)) return null;
      if (source.v < 2 || cible.v >= vieRelu) return null;
      triageFaitCeCycle = true;
      source.alive = false;
      proteges.delete(sourceCle);
      const idx = nuage.indexOf(source);
      if (idx >= 0) nuage.splice(idx, 1);
      cible.v = vieRelu;
      proteges.add(cibleCle);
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
        if (permanents.has(o.w) || relusSet.has(o.w) || proteges.has(o.w)) o.v = vieRelu;
        else {
          o.v = Math.max(0, o.v - 1);
          if (o.v === 0) mourants.push(o);
        }
      }
      proteges.clear();
      triageFaitCeCycle = false;
      return mourants;
    },

    /** Le mot meurt et quitte le nuage. */
    tuer(o) {
      o.alive = false;
      proteges.delete(o.w);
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
        triageFaitCeCycle,
        proteges: [...proteges],
      };
    },

    /** Restaure la mémoire vive et le condensateur à partir d'un instantané exporté (avec bornage strict). */
    importer(snap) {
      if (!snap || !Array.isArray(snap.mots)) return false;
      for (const s of snap.mots) {
        if (!s || typeof s !== 'object') continue;
        const o = mots.get(s.w);
        if (!o) continue;
        if (permanents.has(o.w)) {
          o.v = vieRelu;
          o.alive = true;
          o.in = !!s.in;
        } else {
          const v = Number(s.v);
          o.v = Number.isFinite(v) ? Math.max(0, Math.min(vieRelu, Math.floor(v))) : o.v;
          o.alive = !!s.alive && o.v > 0;
          o.in = !!s.in;
        }
      }
      nuage.length = 0;
      const vus = new Set();
      if (Array.isArray(snap.nuage)) {
        for (const w of snap.nuage) {
          if (vus.has(w)) continue;
          const o = mots.get(w);
          if (o && o.alive) {
            vus.add(w);
            o.in = true;
            nuage.push(o);
          }
        }
      }
      const sur = Number(snap.surcharges);
      if (Number.isFinite(sur) && sur >= 0) restant = Math.min(10, Math.floor(sur));
      triageFaitCeCycle = !!snap.triageFaitCeCycle;
      proteges.clear();
      if (Array.isArray(snap.proteges)) {
        for (const w of snap.proteges) {
          const o = mots.get(w);
          if (o && o.alive && o.in && !permanents.has(w)) proteges.add(w);
        }
      }
      return true;
    },
  };
}
