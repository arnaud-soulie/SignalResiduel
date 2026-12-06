// Génère une image avec FastSD CPU (génération d'images en local, sur le processeur, gratuite).
// Prérequis : lancer FastSD CPU en mode API (start-webserver.bat), qui écoute sur http://localhost:8000.
// Attention : `npm run dev` utilise aussi le port 8000 ; ne pas lancer les deux en même temps
// (ou lancer le jeu avec PORT=8001 npm run dev).
//
// Usage :
//   node outils/generer-image.js "description en anglais" --sortie maquettes/commun/images/sas.png
// Options :
//   --modele flux|sdxl         flux (défaut) : le plus beau, ~9 min en 1152 × 768 ; sdxl : plus rapide, moins fidèle
//   Uniquement des modèles OpenVINO : si on demande une fois un modèle non OpenVINO (sd-turbo…), FastSD CPU
//   le garde en mémoire et continue de s'en servir en silence pour les demandes OpenVINO suivantes,
//   jusqu'au redémarrage du serveur (constaté sur la version v1.0.0 beta 620).
//   --largeur 768 --hauteur 512 (multiples de 64 ; défaut 768 × 512, soit 3:2)
//   --etapes 4                  nombre de passes (défaut selon le modèle)
//   --negatif "..."             ce qu'on ne veut pas voir (ignoré par flux)
//   --graine 42                 rend le résultat reproductible
//   --nombre 2                  plusieurs images d'un coup (suffixes -1, -2…)
//   --serveur http://localhost:8000
//   --infos                     affiche l'état du serveur et quitte
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { parseArgs } from 'node:util';

const MODELES = {
  flux: { openvino: 'OpenVINO/FLUX.1-schnell-int4-ov', etapes: 4 },
  sdxl: { openvino: 'rupeshs/SDXL-Lightning-2steps-openvino-int8', etapes: 2 },
};

const { values: opts, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    modele: { type: 'string', default: 'flux' },
    largeur: { type: 'string', default: '768' },
    hauteur: { type: 'string', default: '512' },
    etapes: { type: 'string' },
    negatif: { type: 'string', default: '' },
    graine: { type: 'string' },
    nombre: { type: 'string', default: '1' },
    sortie: { type: 'string', default: 'image.png' },
    serveur: { type: 'string', default: process.env.FASTSD || 'http://localhost:8000' },
    infos: { type: 'boolean', default: false },
  },
});

// Requête HTTP sans délai d'attente : sur processeur, une image peut prendre plusieurs minutes.
function requete(methode, chemin, corps) {
  const url = new URL(chemin, opts.serveur);
  const donnees = corps ? Buffer.from(JSON.stringify(corps)) : null;
  return new Promise((resoudre, rejeter) => {
    const req = http.request(
      url,
      {
        method: methode,
        headers: donnees ? { 'Content-Type': 'application/json', 'Content-Length': donnees.length } : {},
      },
      (rep) => {
        const morceaux = [];
        rep.on('data', (m) => morceaux.push(m));
        rep.on('end', () => {
          const texte = Buffer.concat(morceaux).toString('utf8');
          if (rep.statusCode !== 200)
            rejeter(new Error(`Le serveur a répondu ${rep.statusCode} : ${texte.slice(0, 500)}`));
          else resoudre(JSON.parse(texte));
        });
      },
    );
    req.setTimeout(0);
    req.on('error', (e) =>
      rejeter(
        new Error(`FastSD CPU injoignable sur ${opts.serveur} (lancé avec start-webserver.bat ?) : ${e.message}`),
      ),
    );
    if (donnees) req.write(donnees);
    req.end();
  });
}

function reglages(prompt) {
  const modele = MODELES[opts.modele];
  if (!modele) throw new Error(`Modèle inconnu « ${opts.modele} » (choix : ${Object.keys(MODELES).join(', ')})`);
  const r = {
    prompt,
    negative_prompt: opts.negatif,
    image_width: +opts.largeur,
    image_height: +opts.hauteur,
    inference_steps: +(opts.etapes ?? modele.etapes),
    guidance_scale: 1.0,
    number_of_images: +opts.nombre,
    use_openvino: true,
    openvino_lcm_model_id: modele.openvino,
    use_lcm_lora: false,
    use_safety_checker: false,
    diffusion_task: 'text_to_image',
  };
  if (opts.graine !== undefined) Object.assign(r, { seed: +opts.graine, use_seed: true });
  return r;
}

// Le serveur renvoie des images en base64 (PNG ou JPEG) : on garde l'extension qui correspond.
function enregistrer(base64, cible) {
  const octets = Buffer.from(base64, 'base64');
  const jpeg = octets[0] === 0xff && octets[1] === 0xd8;
  const ext = jpeg ? '.jpg' : '.png';
  const fichier = cible.replace(/\.(png|jpe?g|webp)$/i, '') + ext;
  fs.mkdirSync(path.dirname(path.resolve(fichier)), { recursive: true });
  fs.writeFileSync(fichier, octets);
  return path.resolve(fichier);
}

async function principal() {
  if (opts.infos) {
    console.log(JSON.stringify(await requete('GET', '/api/info'), null, 2));
    const { lcm_diffusion_setting: s } = await requete('GET', '/api/config');
    console.log(`Modèle actuel : ${s.use_openvino ? s.openvino_lcm_model_id : s.lcm_model_id}`);
    return;
  }
  const prompt = positionals.join(' ').trim();
  if (!prompt) throw new Error('Il manque la description de l’image (entre guillemets).');
  const debut = Date.now();
  console.log(`Génération (${opts.modele}, ${opts.largeur}×${opts.hauteur})…`);
  const rep = await requete('POST', '/api/generate', reglages(prompt));
  if (rep.error) throw new Error(`FastSD CPU : ${rep.error}`);
  if (!rep.images?.length) throw new Error('Le serveur n’a renvoyé aucune image.');
  rep.images.forEach((img, i) => {
    const cible = rep.images.length > 1 ? opts.sortie.replace(/(\.\w+)?$/, `-${i + 1}$1`) : opts.sortie;
    console.log(`Image enregistrée : ${enregistrer(img, cible)}`);
  });
  console.log(`Durée : ${Math.round((Date.now() - debut) / 1000)} s`);
}

principal().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
