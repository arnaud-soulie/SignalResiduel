// Maquettes : une partie miniature, pour que les trois directions se jouent pareil.
// Les règles imitent celles du jeu (src/moteur/memoire.js) sans les importer : ce n'est qu'une démonstration.
// Les répliques viennent de la bible (histoire/bible.md).
(function () {
  const MOTS = [
    { nom: 'sas', type: 'cle', vie: 3, permanent: true, scene: 'sas' },
    { nom: 'MNÉMÉ', type: 'cle', vie: 3, permanent: true, scene: 'sas' },
    { nom: 'attends', type: 'cle', vie: 1, scene: 'sas' },
    { nom: 'cuve', type: 'cle', vie: 2, scene: 'cuve' },
    { nom: 'quarante', type: 'cle', vie: 0, scene: 'cuve' },
    { nom: 'Aube', type: 'souvenir', vie: 2, scene: 'aube' },
    { nom: 'Iakov', type: 'souvenir', vie: 1, scene: 'iakov' },
    { nom: 'Sun', type: 'souvenir', vie: 3, scene: 'sas' },
  ];

  const REPLIQUES = {
    sas: '14 h 03. La porte du sas 3 se ferme. Sous cet écart de pression, personne ne la rouvre.',
    'MNÉMÉ': 'Je ne trie plus. Je me tais jusqu’au scellé.',
    attends: '14 h 03. Aube, à l’interphone : « Attends. » Deux secondes plus tard, je ferme la porte du sas 3.',
    cuve: '« Sept virgule six. Hier, huit. » La soudure fuyait déjà.',
    quarante: 'Ton quarante-deuxième relevé. Tu faisais purger à la moindre baisse.',
    Aube: '13 h 40. Aube prend ton relevé. « On purge après la sortie. »',
    Iakov: '14 h 02. Iakov est coincé sous le bâti. Il dit à Aube : « Va-t’en. »',
    Sun: '« Qui a pris mon gant droit ? » Sun entre sans. À deux mètres de la porte, il fait demi-tour.',
  };
  const FLOU = 'Vers 14 h… quelqu’un parle. J’ai les mots, plus la voix.';
  const DEPART = { texte: '14 h 03. Aube dit : « Attends. » À Sun, je crois.', mot: 'Sun' };

  const RAPPORT = [
    'Relais 7, Thulé. Rapport d’accident à la Chaîne.',
    '14 h 02 min 05 : la cuve d’ammoniac du module 3 cède et fend la coque.',
    'Aube, Iakov et Sun meurent dans le module entre 14 h 06 et 14 h 10.',
  ];

  const GLYPHES = '⌁⌇⍊⍑⎍⏃⏚⌰⍀⌿';
  function brouiller(nom) {
    let s = '';
    for (let i = 0; i < nom.length; i++) s += GLYPHES[(nom.charCodeAt(i) * 7 + i) % GLYPHES.length];
    return s;
  }

  function creer(surChangement) {
    const p = {
      mots: MOTS.map((m) => ({ ...m })),
      tampon: [],
      taille: 3,
      cycle: 2,
      heure: '16:02',
      replique: DEPART.texte,
      motDuSouvenir: DEPART.mot,
      rapport: RAPPORT,
      evenement: null,
      mot(nom) {
        return this.mots.find((m) => m.nom === nom);
      },
      basculer(nom) {
        const m = this.mot(nom);
        if (!m || m.vie <= 0) return;
        const i = this.tampon.indexOf(nom);
        if (i >= 0) this.tampon.splice(i, 1);
        else if (this.tampon.length < this.taille) this.tampon.push(nom);
        this.evenement = 'tampon';
        surChangement(this);
      },
      rappeler() {
        if (!this.tampon.length) return;
        const premier = this.mot(this.tampon[0]);
        const faible = premier.vie === 1;
        this.replique = faible ? FLOU : REPLIQUES[premier.nom];
        for (const nom of this.tampon) this.mot(nom).vie = 3;
        this.motDuSouvenir = premier.nom;
        this.tampon = [];
        this.evenement = 'rappel';
        surChangement(this);
      },
      corroder() {
        this.cycle += 1;
        const [h, mn] = this.heure.split(':').map(Number);
        const total = h * 60 + mn + 72;
        this.heure = `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
        for (const m of this.mots) if (!m.permanent && m.vie > 0) m.vie -= 1;
        this.tampon = this.tampon.filter((n) => this.mot(n).vie > 0);
        this.evenement = 'corrosion';
        surChangement(this);
      },
      vieDuSouvenir() {
        const m = this.mot(this.motDuSouvenir);
        return m ? m.vie : 0;
      },
      sceneDuSouvenir() {
        const m = this.mot(this.motDuSouvenir);
        return m ? m.scene : 'sas';
      },
    };
    return p;
  }

  window.Partie = { creer, brouiller };
})();
