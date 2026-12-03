// Le fond animé (WebGL) : dessine le shader de fond-shader.js sur le canvas #gl.
// Si WebGL manque, le fond reste noir et le jeu fonctionne quand même.
import { $ } from '../utilitaires.js';
import { SHADER_FOND } from './fond-shader.js';

let gl = null;
let programme = null;
const uni = {};

export function initialiserFond() {
  gl = $('#gl').getContext('webgl', { antialias: false, alpha: false });
  if (!gl) return;
  const shader = (type, source) => {
    const o = gl.createShader(type);
    gl.shaderSource(o, source);
    gl.compileShader(o);
    return o;
  };
  programme = gl.createProgram();
  gl.attachShader(programme, shader(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(programme, shader(gl.FRAGMENT_SHADER, SHADER_FOND));
  gl.linkProgram(programme);
  if (!gl.getProgramParameter(programme, gl.LINK_STATUS)) {
    programme = null;
    return;
  }
  gl.useProgram(programme);
  const tampon = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, tampon);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(programme, 'a');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  for (const k of ['R', 'T', 'S', 'F', 'D', 'M', 'E']) uni[k] = gl.getUniformLocation(programme, k);
}

/** Taille du canvas en pixels réels (densité limitée à 1,5 pour ménager les téléphones). */
export function redimensionnerFond(largeur, hauteur, densite) {
  if (!gl) return;
  $('#gl').width = largeur * densite;
  $('#gl').height = hauteur * densite;
  gl.viewport(0, 0, largeur * densite, hauteur * densite);
}

/** Dessine une image. t en secondes ; tempete, eclat, energie, glace (booléen) ; dimensions en pixels CSS. */
export function dessinerFond({ t, tempete, eclat, energie, glace, largeur, hauteur, densite }) {
  if (!programme) return;
  gl.uniform2f(uni.R, largeur * densite, hauteur * densite);
  gl.uniform1f(uni.T, t);
  gl.uniform1f(uni.S, tempete);
  gl.uniform1f(uni.F, eclat + 0.05 * Math.sin(t * 0.7) + 0.05);
  gl.uniform1f(uni.M, glace ? 1 : 0);
  gl.uniform1f(uni.E, energie);
  // L'astre, en bas à droite ; plus grand sur téléphone, et encore plus pour le bloc de glace.
  const r = Math.min(largeur, hauteur) * (largeur < 600 ? 0.3 : 0.24) * (glace ? 1.5 : 1);
  gl.uniform3f(
    uni.D,
    (largeur - r * (glace ? 0.25 : 0.35)) * densite,
    (hauteur - r * (glace ? 0.8 : 0.55)) * densite,
    r * densite,
  );
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
