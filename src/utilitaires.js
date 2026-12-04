// Petits outils pour la page.

export const $ = (selecteur) => document.querySelector(selecteur);

export const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

const ENTITES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
/** Rend un texte sûr à insérer dans du HTML. */
export const echapper = (s) => String(s).replace(/[&<>"']/g, (c) => ENTITES[c]);
