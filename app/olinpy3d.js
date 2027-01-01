// FONTE ÚNICA da Olinpy 3D: ~/olinpy-assistente/olinpy3d/olinpy3d.js
// Não edite as cópias (app/ui, pagina/site3d, app_celular): edite aqui e rode `olinpy sincronizar-3d`.
// Cada lugar se configura antes de carregar este arquivo, por exemplo: <script>window.OLINPY3D = { pc: true }</script>
const CFG = { pc: false, ...(window.OLINPY3D || {}) };
// Olinpy 3D — modelo VRM (© pixiv, VRM Public License 1.0) com visual de aventureira ruiva,
// orelhas élficas, poses por horário e interação com o mouse. Ajustado para o Celeron:
// texturas reduzidas no arquivo (3d/olinpy.vrm), sem contornos extras, resolução 80%,
// 12 fps parada, 10 sem foco, 6 dormindo, 22 interagindo; resolução 62%, materiais Lambert; pausa total quando oculta ou minimizada.
// Efeitos leves (30/12/2026): contorno no material MToon, cor das luzes por horário e 30 partículas (folhas/vaga-lumes).
import * as THREE from "three";
import { GLTFLoader } from "./3d/jsm/loaders/GLTFLoader.js";
import { VRMLoaderPlugin, VRMUtils } from "@pixiv/three-vrm";

// fração da resolução: menos pixels por quadro = mais quadros. PC (Celeron): 0,62; celular: nítido sem pesar
const QUALIDADE = CFG.qualidade ?? (CFG.pc ? 0.62 : Math.min(window.devicePixelRatio || 1, 1.5));
const [FPS_PARADA, FPS_DORMINDO, FPS_ATIVA, FPS_SEM_FOCO] = CFG.fps ?? (CFG.pc ? [16, 6, 26, 10] : [30, 15, 45, 30]);

const canvas = document.getElementById("olinpy3d");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "low-power" });
renderer.setPixelRatio(QUALIDADE);
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 20);
scene.add(new THREE.AmbientLight(0xffffff, 1.5));
const sol = new THREE.DirectionalLight(0xfff1d6, 1.9);
sol.position.set(1, 2, 2);
scene.add(sol);
const brilhoReator = new THREE.DirectionalLight(0x67e8f9, 0.9); // luz azul vinda do reator (à esquerda)
brilhoReator.position.set(-2, 1, 0.5);
scene.add(brilhoReator);
const ambiente = scene.children.find((o) => o.isAmbientLight);

// correção de cor por horário: só troca a cor das luzes (custo zero por quadro)
const CORES_HORA = [ // [hora inicial, sol, ambiente, intensidade do sol]
  [0, 0x8fa8ff, 0x6f80b0, 1.4],   // madrugada: azulada
  [5, 0xffd2a8, 0xf0e2d6, 1.9],   // amanhecer: rosado
  [9, 0xfff1d6, 0xffffff, 2.2],   // dia: neutro (o de antes)
  [16, 0xffc58a, 0xffe6cc, 2.1],  // fim de tarde: quente
  [18, 0xc9b6ff, 0x9aa6d6, 1.7],  // noite: azul-lilás
];
let horaCor = -1;
function corDaHora() {
  const h = new Date().getHours();
  if (h === horaCor) return;
  horaCor = h;
  const [, cSol, cAmb, iSol] = CORES_HORA.filter((c) => c[0] <= h).pop();
  sol.color.setHex(cSol); sol.intensity = iSol;
  if (ambiente) ambiente.color.setHex(cAmb);
}
corDaHora();
setInterval(corDaHora, 60000);

// partículas: ~30 folhas de dia, vaga-lumes à noite. Só andam quando o quadro é desenhado
// (então pausam junto com a figura oculta/minimizada).
const N_PARTICULAS = 30;
const particulas = (() => {
  const tela = document.createElement("canvas");
  tela.width = tela.height = 32;
  const g = tela.getContext("2d"), grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  grad.addColorStop(0, "rgba(255,255,255,1)"); grad.addColorStop(0.4, "rgba(255,255,255,.6)"); grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad; g.fillRect(0, 0, 32, 32);
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(N_PARTICULAS * 3), vel = new Float32Array(N_PARTICULAS * 3), fase = new Float32Array(N_PARTICULAS);
  for (let i = 0; i < N_PARTICULAS; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 1.2; pos[i * 3 + 1] = Math.random() * 1.9; pos[i * 3 + 2] = (Math.random() - 0.5) * 0.8 - 0.2;
    fase[i] = Math.random() * 6.28;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ size: 0.035, map: new THREE.CanvasTexture(tela), transparent: true, depthWrite: false, opacity: 0.8 });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  scene.add(pts);
  return { pts, pos, vel, fase, mat };
})();
function atualizarParticulas(dt, t) {
  const h = new Date().getHours(), noite = h >= 18 || h < 5;
  const { pos, fase, mat, pts } = particulas;
  mat.color.setHex(noite ? 0xd9ff7a : 0xe0b04a);
  mat.blending = noite ? THREE.AdditiveBlending : THREE.NormalBlending;
  mat.size = noite ? 0.04 : 0.05;
  mat.opacity = noite ? 0.55 + 0.35 * Math.sin(t * 2.1) : 0.75;
  for (let i = 0; i < N_PARTICULAS; i++) {
    const k = i * 3, f = fase[i];
    if (noite) { // vaga-lumes: flutuam devagar
      pos[k] += Math.sin(t * 0.6 + f) * 0.05 * dt;
      pos[k + 1] += Math.cos(t * 0.5 + f * 1.3) * 0.04 * dt;
    } else {     // folhas: caem balançando
      pos[k] += Math.sin(t * 1.2 + f) * 0.08 * dt;
      pos[k + 1] -= (0.06 + (f % 1) * 0.05) * dt;
    }
    if (pos[k + 1] < 0) pos[k + 1] = 1.9;
    if (pos[k + 1] > 2) pos[k + 1] = 0.1;
    if (Math.abs(pos[k]) > 0.7) pos[k] *= -0.9;
  }
  pts.geometry.attributes.position.needsUpdate = true;
}

// Lambert é bem mais barato que o material "Standard" (PBR) e quase igual nesta escala
function texturaCapa() {
  const c = document.createElement("canvas"); c.width = 256; c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = "#4a2f20"; g.fillRect(0, 0, 256, 128);
  g.fillStyle = "#e6d6bd"; g.fillRect(0, 116, 256, 12);            // barra creme
  g.fillStyle = "#2e1c13"; g.fillRect(0, 113, 256, 3);             // filete escuro acima da barra
  g.strokeStyle = "#d9c3a0"; g.fillStyle = "#d9c3a0"; g.lineWidth = 1.6; g.lineCap = "round";
  for (const x0 of [40, 168]) {                                    // raminho bordado (caule curvo + folhas)
    g.beginPath(); g.moveTo(x0 - 26, 108); g.quadraticCurveTo(x0, 96, x0 + 4, 70); g.stroke();
    for (let i = 0; i < 5; i++) {
      const t = i / 5, x = x0 - 24 + t * 28, y = 106 - t * 34, lado = i % 2 ? 1 : -1;
      g.beginPath(); g.ellipse(x + lado * 5, y - 2, 5, 2.2, lado * -0.7, 0, Math.PI * 2); g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const mat = (cor, extra = {}) => { const { roughness, metalness, ...resto } = extra; return new THREE.MeshLambertMaterial({ color: cor, ...resto }); };
const M = {
  couro: mat(0x2e1c13, { roughness: 0.6 }),          // corset e cinto (marrom bem escuro)
  casaco: mat(0xffffff, { side: THREE.FrontSide, map: texturaCapa() }), // capa: marrom com barra creme e raminhos bordados
  forro: mat(0xb9a285, { side: THREE.BackSide }),    // forro creme da capa
  saia: mat(0x3a2519, { side: THREE.DoubleSide }),
  avental: mat(0xd8c7ad, { side: THREE.DoubleSide }),
  calca: mat(0x16110e),                              // meia-calça preta
  bota: mat(0x3b2418, { roughness: 0.55 }),
  faixa: mat(0xe3d3b6),
  bracadeira: mat(0x3b2418, { roughness: 0.55 }),
  pele: mat(0xf5d9c7),
  ouro: mat(0xe7b53c, { metalness: 0.85, roughness: 0.3, emissive: 0x3a2600 }),
  rubi: mat(0xc81e1e, { roughness: 0.25, emissive: 0x3a0000 }),
  pedra: mat(0x77726b, { flatShading: true, roughness: 1 }),
  gema: new THREE.MeshBasicMaterial({ color: 0xdff9ff }),
};

let vrm = null, banco = null;
const estado = { humor: "serena", pensando: false, falando: false, forcada: null, dentro: false, ultimoMouse: -1e9, reacaoAte: 0, oculta: false };
const mouse = { x: 0, y: 0 };
const relogio = new THREE.Clock();
const inicio = performance.now();
const agora = () => (performance.now() - inicio) / 1000;

// ---------- poses (rotações dos ossos normalizados, em radianos) ----------
const POSES = {
  empe: {
    leftUpperArm: [0, 0, -1.25], rightUpperArm: [0, 0, 1.25],
    leftLowerArm: [0, -0.25, 0], rightLowerArm: [0, 0.25, 0],
    leftHand: [0, 0, -0.1], rightHand: [0, 0, 0.1],
    // dedos levemente dobrados: mão relaxada em vez de "raquete"
    leftIndexProximal: [0, 0, -0.240], leftIndexIntermediate: [0, 0, -0.336], leftIndexDistal: [0, 0, -0.240], leftMiddleProximal: [0, 0, -0.300], leftMiddleIntermediate: [0, 0, -0.420], leftMiddleDistal: [0, 0, -0.300], leftRingProximal: [0, 0, -0.345], leftRingIntermediate: [0, 0, -0.483], leftRingDistal: [0, 0, -0.345], leftLittleProximal: [0, 0, -0.390], leftLittleIntermediate: [0, 0, -0.546], leftLittleDistal: [0, 0, -0.390], leftThumbProximal: [0, 0.25, -0.10], leftThumbDistal: [0, 0.20, 0], rightIndexProximal: [0, 0, 0.240], rightIndexIntermediate: [0, 0, 0.336], rightIndexDistal: [0, 0, 0.240], rightMiddleProximal: [0, 0, 0.300], rightMiddleIntermediate: [0, 0, 0.420], rightMiddleDistal: [0, 0, 0.300], rightRingProximal: [0, 0, 0.345], rightRingIntermediate: [0, 0, 0.483], rightRingDistal: [0, 0, 0.345], rightLittleProximal: [0, 0, 0.390], rightLittleIntermediate: [0, 0, 0.546], rightLittleDistal: [0, 0, 0.390], rightThumbProximal: [0, -0.25, 0.10], rightThumbDistal: [0, -0.20, 0],
  },
  maos_juntas: {
    leftUpperArm: [-0.3, 0, -1.32], rightUpperArm: [-0.3, 0, 1.32],
    leftLowerArm: [0, -1.25, 0], rightLowerArm: [0, 1.25, 0],
    leftHand: [0, -0.2, 0], rightHand: [0, 0.2, 0],
  },
  pensativa: { // mão no rosto
    leftUpperArm: [-0.3, 0, -1.32], leftLowerArm: [0, -1.45, 0],
    rightUpperArm: [-0.75, 0.5, 1.2], rightLowerArm: [0, 1.72, 0], rightHand: [0.5, 0, -0.4],
    head: [0.08, -0.08, 0.1],
  },
  acenando: {
    leftUpperArm: [0, 0, -1.25], leftLowerArm: [0, -0.25, 0],
    rightShoulder: [0, 0, -0.12],                       // ombro acompanha (sem "quebrar" a axila)
    rightUpperArm: [-0.15, 0, -0.3], rightLowerArm: [0, 0, -1.45], rightHand: [0, 0, 0.05], // antebraço para cima
    // mão aberta e relaxada para acenar (dedos quase retos, polegar solto)
    rightIndexProximal: [0, 0, 0.05], rightIndexIntermediate: [0, 0, 0.08], rightIndexDistal: [0, 0, 0.05],
    rightMiddleProximal: [0, 0, 0.06], rightMiddleIntermediate: [0, 0, 0.1], rightMiddleDistal: [0, 0, 0.06],
    rightRingProximal: [0, 0, 0.1], rightRingIntermediate: [0, 0, 0.14], rightRingDistal: [0, 0, 0.08],
    rightLittleProximal: [0, 0, 0.14], rightLittleIntermediate: [0, 0, 0.18], rightLittleDistal: [0, 0, 0.1],
    rightThumbProximal: [0, -0.35, 0.05], rightThumbDistal: [0, -0.1, 0],
    head: [0, 0, -0.06],                                // inclina a cabeça de leve para o lado do aceno
  },
  sentada: {
    spine: [0.08, 0, 0],
    leftUpperLeg: [-1.5, 0, -0.06], rightUpperLeg: [-1.5, 0, 0.06],
    leftLowerLeg: [1.45, 0, 0], rightLowerLeg: [1.45, 0, 0],
    leftUpperArm: [-0.4, 0, -1.35], rightUpperArm: [-0.4, 0, 1.35],
    leftLowerArm: [0, -1.0, 0], rightLowerArm: [0, 1.0, 0],
  },
  dormindo: {
    spine: [0.15, 0, 0], neck: [0.2, 0, 0.15], head: [0.25, 0, 0.25],
    leftUpperLeg: [-1.5, 0, -0.06], rightUpperLeg: [-1.5, 0, 0.06],
    leftLowerLeg: [1.45, 0, 0], rightLowerLeg: [1.45, 0, 0],
    leftUpperArm: [-0.45, 0, -1.35], rightUpperArm: [-0.45, 0, 1.35],
    leftLowerArm: [0, -1.1, 0], rightLowerArm: [0, 1.1, 0],
  },
};
const OSSOS = [...new Set([...Object.values(POSES).flatMap(Object.keys), "hips", "chest", "upperChest", "neck", "head",
  "leftHand", "rightHand", "leftUpperLeg", "rightUpperLeg", "leftLowerLeg", "rightLowerLeg"])];

// ---------- dança: o estilo vem da música (artista/título) ou do ritmo; a velocidade, do BPM ----------
let fase = 0;
const DANCAS = {
  pop(s, s2, q, A, b) {     // pulinho, ombros e quadril balançando, braços alternando
    return { hips: [0, s2 * 0.12 * A, s2 * 0.09 * A], spine: [0.03, 0, -s2 * 0.06 * A], chest: [0, -s2 * 0.1 * A, 0],
      leftUpperArm: [-0.2 + s * 0.45 * A, 0, -1.05], leftLowerArm: [0, -1.3, 0],
      rightUpperArm: [-0.2 - s * 0.45 * A, 0, 1.05], rightLowerArm: [0, 1.3, 0],
      neck: [Math.sin(fase * 2) * 0.05 * A, 0, s2 * 0.12 * A], head: [0, 0, s2 * 0.08], ...joelhos(b, 0.05) };
  },
  rock(s, s2, q, A, b) {    // bate-cabeça e guitarra no ar
    return { neck: [0.12 + s * 0.3 * A, 0, 0], head: [s * 0.18 * A, 0, 0], spine: [0.1 + q * 0.08 * A, 0, 0],
      leftUpperArm: [-0.55, 0, -1.05], leftLowerArm: [0, -1.65, 0], leftHand: [0, 0, -0.4],      // braço do "braço da guitarra"
      rightUpperArm: [-0.25, 0, 1.3], rightLowerArm: [0, 1.0 + Math.sin(fase * 2) * 0.5 * A, 0], // palhetada na cintura
      ...joelhos(b * 1.3, 0.14) };
  },
  louvor(s, s2, q, A, b) {  // braços erguidos, balanço suave, rosto para cima
    return { leftUpperArm: [-0.55, 0, 0.42 + s * 0.06], rightUpperArm: [-0.55, 0, -0.42 - s * 0.06],
      leftLowerArm: [0, -0.25, 0], rightLowerArm: [0, 0.25, 0],
      spine: [-0.04, 0, s * 0.05 * A], neck: [-0.18, 0, s * 0.06], head: [-0.08, 0, s * 0.05], ...joelhos(b * 0.3, 0.04) };
  },
  suave(s, s2, q, A, b) {   // balanço lento, braços soltos
    return { hips: [0, 0, s2 * 0.08 * A], spine: [0, 0, -s2 * 0.05], neck: [0, 0, s2 * 0.1], head: [0.03, 0, s2 * 0.06],
      leftUpperArm: [-0.15 + s * 0.15, 0, -1.2], leftLowerArm: [0, -0.5, 0],
      rightUpperArm: [-0.15 - s * 0.15, 0, 1.2], rightLowerArm: [0, 0.5, 0], ...joelhos(b * 0.5, 0.04) };
  },
  robo(s, s2, q, A, b) {    // passos de robô: muda de posição a cada batida
    const passo = Math.floor(fase / (Math.PI * 2)) % 4;
    const P = [
      { leftUpperArm: [0, 0, 0], leftLowerArm: [0, 0, 1.4], rightUpperArm: [0, 0, 1.25], head: [0, 0.3, 0] },
      { leftUpperArm: [0, 0, -0.6], leftLowerArm: [0, -1.5, 0], rightUpperArm: [0, 0, 0.6], rightLowerArm: [0, 1.5, 0], head: [0, 0, 0] },
      { rightUpperArm: [0, 0, 0], rightLowerArm: [0, 0, -1.4], leftUpperArm: [0, 0, -1.25], head: [0, -0.3, 0] },
      { leftUpperArm: [0, 0, 0], leftLowerArm: [0, 0, -1.2], rightUpperArm: [0, 0, 0], rightLowerArm: [0, 0, 1.2], head: [0.1, 0, 0] },
    ];
    return { ...P[passo], ...joelhos(b * 0.6, 0.06), rapido: true };
  },
};
function joelhos(b, abertura) {   // dobra os joelhos no pulo
  return { leftUpperLeg: [-b * 0.6, 0, -abertura], rightUpperLeg: [-b * 0.6, 0, abertura],
    leftLowerLeg: [b * 1.2, 0, 0], rightLowerLeg: [b * 1.2, 0, 0], desce: b * 0.035 };
}
function estiloDanca() {
  const m = estado.musica;
  if (m.estilo && DANCAS[m.estilo]) return m.estilo;
  const bpm = estado.bpm || 110;
  return m.nivel > 0.55 && bpm >= 130 ? "rock" : bpm >= 100 ? "pop" : "suave";
}
function poseDanca(dt) {
  const m = estado.musica, estilo = estiloDanca(), bpm = estado.bpm || 110;
  fase += dt * (bpm / 60) * Math.PI * 2 * (estilo === "louvor" ? 0.5 : 1);
  if (m.batida) { // puxa o passo para cair junto com a batida
    const alvo = Math.round(fase / (Math.PI * 2)) * Math.PI * 2;
    fase += (alvo - fase) * 0.35;
    m.batida = false;
  }
  const A = 0.55 + Math.min(1, m.nivel) * 0.6, s = Math.sin(fase), s2 = Math.sin(fase / 2), q = Math.abs(s);
  const p = DANCAS[estilo](s, s2, q, A, q * A * 0.35);
  return { estilo, pose: p, desce: p.desce || 0, rapido: !!p.rapido };
}
const dancando = () => estado.musica && agora() - estado.musica.em < 2.5;

function poseDaHora() {
  const h = new Date().getHours();
  if (h >= 22 || h < 5) return "dormindo";
  if (h < 9) return "acenando";
  if ((h >= 12 && h < 13) || h >= 18) return "sentada";
  return "maos_juntas";
}

// ---------- visual: aventureira ruiva com orelhas élficas ----------
function vestir(v) {
  // modelo feito pelo Dr. Alexandre no VRoid Mobile (31/12/2026): já vem com vestido, meia-calça e botas próprios
  let vroid = false;
  v.scene.traverse((o) => { if (o.isMesh && [].concat(o.material).some((m) => /^F00_/.test(m.name || ""))) vroid = true; });
  v.vroid = vroid;
  v.scene.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of [].concat(o.material)) {
      const n = m.name || "";
      if (m.isOutline || /outline/i.test(n)) { m.visible = false; continue; } // contorno extra: dobra o custo
      // luz de contorno do próprio material MToon (borda clara azulada, sem luz extra na cena)
      if (m.parametricRimColorFactor) { m.parametricRimColorFactor.setRGB(0.32, 0.5, 0.6); m.parametricRimFresnelPowerFactor = 3.5; m.parametricRimLiftFactor = 0; }
      if (n.startsWith("Hair")) { m.color?.setRGB(1.65, 0.72, 0.42); m.shadeColorFactor?.setRGB(1.1, 0.42, 0.25); }
      if (n.startsWith("EyeIris")) m.color?.setRGB(0.55, 1.15, 0.7);
      if (n.startsWith("Tops")) { m.color?.setRGB(0.97, 0.9, 0.8); m.shadeColorFactor?.setRGB(0.74, 0.64, 0.52); } // blusa creme
      if (n.startsWith("FaceSkin") || n.startsWith("Face_")) m.shadeColorFactor?.setRGB(0.93, 0.78, 0.72);          // sombra do rosto suave, sem "lavar"
      if (n.startsWith("Bottoms")) { m.map = null; m.color?.set(0x16110e); m.shadeColorFactor?.set(0x0b0807); m.shadeMultiplyTexture = null; m.needsUpdate = true; }
      if (n.startsWith("Shoes")) { m.map = null; m.color?.set(0x3b2418); m.shadeColorFactor?.set(0x1e120c); m.shadeMultiplyTexture = null; m.needsUpdate = true; }
    }
  });
  // silhueta feminina: cintura mais fina e quadril mais largo (cada osso compensa o pai para não deformar o resto)
  if (!vroid) {
    const R = (n) => v.humanoid.getRawBoneNode(n);
    const larg = { hips: 1.1, spine: 0.88, chest: 0.94, upperChest: 1.03, neck: 1 }; // largura final de cada parte
    let pai = 1;
    for (const n of ["hips", "spine", "chest", "upperChest", "neck"]) {
      const o = R(n); if (!o) continue;
      const k = larg[n] / pai; o.scale.x *= k; o.scale.z *= n === "hips" ? 1.05 : k; pai = larg[n];
    }
    for (const n of ["leftUpperLeg", "rightUpperLeg"]) { const o = R(n); if (o) { o.scale.x *= 1 / 1.1 * 1.04; o.scale.z *= 1 / 1.05 * 1.04; } }
  }
  v.scene.updateMatrixWorld(true);
  const H = (nome) => v.humanoid.getRawBoneNode(nome);
  const pos = (nome) => H(nome).getWorldPosition(new THREE.Vector3());
  const prender = (osso, obj) => { scene.add(obj); obj.updateMatrixWorld(); H(osso).attach(obj); };
  const cima = new THREE.Vector3(0, 1, 0);
  // tubo entre dois ossos (faixas, botas, calça), preso ao primeiro osso
  const tubo = (a, b, r1, r2, m, ini = 0, fim = 1, fechado = false) => {
    const pa = pos(a), pb = pos(b), d = pb.clone().sub(pa);
    const p1 = pa.clone().addScaledVector(d, ini), p2 = pa.clone().addScaledVector(d, fim);
    const g = new THREE.CylinderGeometry(r2, r1, p1.distanceTo(p2), 12, 1, !fechado);
    const t = new THREE.Mesh(g, m);
    t.position.copy(p1).add(p2).multiplyScalar(0.5);
    t.quaternion.setFromUnitVectors(cima, p2.clone().sub(p1).normalize());
    prender(a, t);
    return t;
  };
  const caixa = new THREE.Box3().setFromObject(v.scene);
  const cabeca = pos("head"), topo = caixa.max.y, alturaCabeca = topo - cabeca.y;
  const ossoPeito = H("upperChest") ? "upperChest" : "chest";

  // orelhas élficas e broche de estrela no cabelo
  for (const lado of [-1, 1]) {
    const orelha = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.085, 6), M.pele);
    orelha.position.set(cabeca.x + lado * alturaCabeca * 0.5, cabeca.y + alturaCabeca * 0.4, cabeca.z - 0.005);
    orelha.rotation.set(-0.3, 0, -lado * 0.85);
    prender("head", orelha);
  }
  const estrela = new THREE.Mesh(new THREE.OctahedronGeometry(0.014), M.gema);
  estrela.scale.set(1, 1.5, 0.6);
  estrela.position.set(cabeca.x + alturaCabeca * 0.36, cabeca.y + alturaCabeca * 0.78, cabeca.z + alturaCabeca * 0.22);
  prender("head", estrela);
  v.estrela = estrela;

  const peito = pos(ossoPeito), quadril = pos("hips"), pescoco = pos("neck");
  // no modelo do VRoid ficam só as roupas dele (pedido do Dr. Alexandre em 31/12/2026)
  if (!vroid) {
  // corset de couro fechado com 3 tiras e fivelas douradas (ficha de 31/12/2026)
  // mede a frente da blusa do modelo com um raio de luz, para as peças ficarem por cima dela
  const raio = new THREE.Raycaster(), malhas = [];
  v.scene.traverse((o) => { if (o.isMesh && /Tops|Body/i.test([].concat(o.material)[0]?.name || "")) malhas.push(o); });
  const frente = (y, x = peito.x) => {
    raio.set(new THREE.Vector3(x, y, peito.z + 1), new THREE.Vector3(0, 0, -1));
    const h = raio.intersectObjects(malhas, false)[0];
    return h ? h.point.z : peito.z + 0.14;
  };
  const altColete = (peito.y - quadril.y) * 0.9;      // da cintura até logo abaixo do busto
  // raio: a maior distância da blusa até o centro na altura do corset, com folga (a blusa se mexe com a respiração)
  let RC = vroid ? 0.152 : 0.17;   // o vestido do VRoid é justo na cintura
  for (let k = 0; k <= 6; k++) RC = Math.max(RC, (frente(quadril.y + 0.06 + altColete * k / 6) - peito.z) / 0.8 + 0.03);
  RC = Math.min(RC, vroid ? 0.175 : 0.195);
  const colete = new THREE.Mesh(new THREE.CylinderGeometry(RC * 0.96, RC, altColete, 22, 1, true), M.couro);
  colete.scale.z = 0.8;
  colete.position.set(peito.x, quadril.y + 0.035 + altColete / 2, peito.z - 0.005);
  prender("spine", colete);
  for (let i = 0; i < 3; i++) {
    const y = quadril.y + 0.09 + i * (altColete - 0.06) / 3, r = RC + 0.003 - RC * 0.04 * (i + 0.5) / 3;
    const tira = new THREE.Mesh(new THREE.TorusGeometry(r, 0.006, 4, 24), M.couro);
    tira.rotation.x = Math.PI / 2; tira.scale.y = 0.8;
    tira.position.set(peito.x, y, peito.z - 0.005);
    prender("spine", tira);
    const fiv = new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0028, 4, 4), M.ouro);
    fiv.rotation.z = Math.PI / 4;
    fiv.position.set(peito.x + 0.03, y, peito.z - 0.005 + r * 0.8 + 0.005);
    prender("spine", fiv);
  }
  // colar com cruz dourada na gola
  const corrente = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.002, 3, 20, Math.PI), M.ouro);
  corrente.rotation.set(Math.PI / 2 + 0.55, 0, Math.PI);
  corrente.position.set(pescoco.x, pescoco.y - 0.035, pescoco.z + 0.03);
  prender(ossoPeito, corrente);
  const cruz = new THREE.Group();
  cruz.add(new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.042, 0.005), M.ouro));
  const braco = new THREE.Mesh(new THREE.BoxGeometry(0.027, 0.009, 0.005), M.ouro); braco.position.y = 0.008; cruz.add(braco);
  const yCruz = pescoco.y - 0.1;
  cruz.position.set(pescoco.x, yCruz, frente(yCruz) + 0.006);
  cruz.rotation.x = -0.25;
  prender(ossoPeito, cruz);

  // cinto com fivela dourada, pedra vermelha e bolsinha
  const cinto = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.011, 6, 28), M.couro);
  cinto.rotation.x = Math.PI / 2;
  cinto.scale.y = 0.85;
  cinto.position.set(quadril.x, quadril.y + 0.07, quadril.z);
  prender("hips", cinto);
  const fivela = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.026, 0.008), M.ouro);
  fivela.position.set(quadril.x, quadril.y + 0.07, quadril.z + 0.112);
  prender("hips", fivela);
  if (!vroid) {
  // saia curta em camadas: marrom por cima, avental creme assimétrico na frente
  const coxaY = pos("leftLowerLeg").y;
  const altSaia = (quadril.y - coxaY) * 0.62;
  const gs = new THREE.CylinderGeometry(0.19, 0.23, altSaia, 24, 1, true);
  gs.translate(0, -altSaia / 2, 0);
  const saia = new THREE.Mesh(gs, M.saia);
  saia.position.set(quadril.x, quadril.y + 0.07, quadril.z);
  prender("hips", saia);
  const ga = new THREE.PlaneGeometry(0.12, altSaia * 1.3, 1, 1);
  ga.translate(0, -altSaia * 0.675, 0);
  const avental = new THREE.Mesh(ga, M.avental);
  avental.position.set(quadril.x - 0.01, quadril.y + 0.05, quadril.z + 0.2);
  avental.rotation.x = -0.18;
  prender("hips", avental);
  }

  // casaco longo marrom, aberto na frente (deixa ver as pernas)
  const pe = pos("leftFoot");
  const altCasaco = quadril.y - pe.y - 0.12;
  const gc = new THREE.CylinderGeometry(0.2, 0.31, altCasaco, 30, 6, true, 0.95, Math.PI * 2 - 1.9);
  const p = gc.attributes.position;
  gc.translate(0, -altCasaco / 2, 0);
  for (let i = 0; i < p.count; i++) {
    const ang = Math.atan2(p.getX(i), p.getZ(i));            // 0 = frente, ±π = costas
    const desce = -p.getY(i) / altCasaco;                    // 0 no quadril, 1 na barra
    const comp = 0.42 + 0.58 * (1 - Math.cos(ang)) / 2;      // barra alta na frente, longa atrás (como na ficha)
    const k = 1 + 0.035 * Math.sin(ang * 9) * desce;         // dobras do tecido
    p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, p.getY(i) * comp);
  }
  gc.computeVertexNormals();
  if (vroid) { gc.scale(1.18, 1, 1.22); gc.rotateY(Math.PI); }  // por cima do vestido rodado; no VRM 0.x o osso do quadril vem girado
  const casaco = new THREE.Mesh(gc, M.casaco);
  const forro = new THREE.Mesh(gc, M.forro);  // mesma forma, lado de dentro em creme
  casaco.add(forro);
  casaco.position.set(quadril.x, quadril.y + 0.07, quadril.z - 0.01);
  prender("hips", casaco);
  v.casaco = casaco;
  }

  // calça, botas altas e faixas nos antebraços
  for (const L of (vroid ? [] : ["left", "right"])) {
    tubo(`${L}UpperLeg`, `${L}LowerLeg`, 0.078, 0.066, M.calca, 0, 1.08);
    tubo(`${L}LowerLeg`, `${L}Foot`, 0.072, 0.05, M.bota, -0.08, 1.0);
    tubo(`${L}LowerLeg`, `${L}Foot`, 0.0735, 0.0735, M.ouro, 0.04, 0.065, true);  // fivela do cano
    const canela = pos(`${L}LowerLeg`), tornoz = pos(`${L}Foot`);
    for (let i = 0; i < 6; i++) {                                                  // cadarço cruzado na frente
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.003, 0.003), M.faixa);
      const t = 0.15 + i * 0.12;
      c.position.set(canela.x + (tornoz.x - canela.x) * t, canela.y + (tornoz.y - canela.y) * t, canela.z + 0.068 - t * 0.012);
      c.rotation.z = i % 2 ? 0.45 : -0.45;
      prender(`${L}LowerLeg`, c);
    }
    tubo(`${L}LowerArm`, `${L}Hand`, 0.046, 0.038, M.bracadeira, 0.32, 0.9, true); // braçadeira de couro
    tubo(`${L}LowerArm`, `${L}Hand`, 0.0475, 0.0475, M.faixa, 0.38, 0.42, true);    // tira clara
    tubo(`${L}LowerArm`, `${L}Hand`, 0.0425, 0.0425, M.faixa, 0.78, 0.82, true);
  }

  // pedra para sentar (sentada, o quadril fica na altura do joelho em pé)
  const joelho = pos("leftLowerLeg");
  const altPedra = joelho.y - 0.07;
  banco = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), M.pedra);
  banco.scale.set(0.3, altPedra / 1.6, 0.26);
  banco.position.set(0, altPedra / 2 - 0.02, -0.1);
  banco.rotation.y = 0.4;
  banco.visible = false;
  scene.add(banco);

  // sombra suave no chão (textura pequena feita uma vez)
  const tela = document.createElement("canvas");
  tela.width = tela.height = 64;
  const g2 = tela.getContext("2d"), grad = g2.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(0,0,0,.55)"); grad.addColorStop(1, "rgba(0,0,0,0)");
  g2.fillStyle = grad; g2.fillRect(0, 0, 64, 64);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.42),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(tela), transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.set(0, 0.002, 0);
  scene.add(sombra);
  v.medidas = { quadril: quadril.y, coxa: quadril.y - joelho.y, topo };
}

// ---------- animação ----------
const quat = new THREE.Quaternion(), euler = new THREE.Euler(), destino = new THREE.Vector3();
const alvoOlhar = new THREE.Object3D();
scene.add(alvoOlhar);
let proximaPiscada = 3.5, piscando = 0;
// gestos naturais de vez em quando: olhar para o lado, inclinar a cabeça
let proximoGesto = 12, gesto = null;
function gestoNatural(dt, t, H) {
  proximoGesto -= dt;
  if (!gesto && proximoGesto < 0) {
    gesto = { tipo: Math.random() < 0.5 ? "olhar" : "inclinar", ini: t, lado: Math.random() < 0.5 ? -1 : 1 };
    proximoGesto = 15 + Math.random() * 20;
  }
  if (!gesto) return;
  const f = (t - gesto.ini) / 2.4;               // dura 2,4 s
  if (f >= 1) { gesto = null; return; }
  const k = Math.sin(f * Math.PI);                // entra e sai suave
  if (gesto.tipo === "olhar") H("head").rotation.y = gesto.lado * 0.35 * k;
  else H("head").rotation.z = gesto.lado * 0.15 * k;
}

function escolherPose() {
  const p = escolherPose0();
  // o vestido do modelo do VRoid não tem tecido que se dobra: sentada, a saia fica rígida. Em pé, de mãos juntas.
  return vrm?.vroid && (p === "sentada" || p === "dormindo") ? "maos_juntas" : p;
}
function escolherPose0() {
  const t = agora();
  if (estado.forcada) return estado.forcada;
  if (t < estado.reacaoAte) return "acenando";
  if (dancando() && !estado.pensando && !estado.falando) return "danca"; // música acorda e faz dançar
  const daHora = poseDaHora();
  const acordada = estado.falando || estado.pensando || t - estado.ultimoMouse < 20;
  if (estado.pensando) return daHora === "sentada" || daHora === "dormindo" ? "sentada" : "pensativa";
  if (daHora === "dormindo" && acordada) return "sentada"; // o mouse acorda ela
  return daHora;
}

// ---------- animações de captura de movimento (Quaternius, CC0), convertidas para o esqueleto da Olinpy ----------
let ANIM = null;
fetch(new URL("3d/olinpy-anim.json", document.baseURI)).then((r) => r.ok ? r.json() : null).then((j) => { ANIM = j; }).catch(() => {});
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
function animDaPose(nome) {
  if (!ANIM) return null;
  const fala = estado.falando;
  if (nome === "empe" || nome === "maos_juntas") return ANIM[fala ? "falando" : "parada"];
  if (nome === "sentada") return ANIM[fala ? "sentada_falando" : "sentada"];
  return null;
}
function amostra(anim, osso, t, alvo) {
  const v = anim.ossos[osso]; if (!v) return null;
  const n = anim.quadros, f = ((t / anim.duracao) % 1) * n, i = Math.floor(f), j = (i + 1) % n, u = f - i;
  qa.fromArray(v, i * 4); qb.fromArray(v, j * 4);
  return alvo.copy(qa).slerp(qb, u);
}

let estiloAtual = null;
const DEDO = /Proximal|Intermediate|Distal|Metacarpal/, Q0 = new THREE.Quaternion();
function aplicarPose(nome, dt) {
  let pose, k = Math.min(1, dt * 4), desce = 0;
  if (nome === "danca") {
    const d = poseDanca(dt);
    pose = { ...POSES.empe, ...d.pose };
    k = Math.min(1, dt * (d.rapido ? 16 : 9));
    desce = d.desce;
    if (d.estilo !== estiloAtual) { estiloAtual = d.estilo; document.dispatchEvent(new CustomEvent("olinpy-danca", { detail: d.estilo })); }
  } else {
    pose = { ...POSES.empe, ...POSES[nome] };
    estiloAtual = null;
  }
  const sentada = nome === "sentada" || nome === "dormindo";
  const anim = animDaPose(nome);
  vrm.comAnimacao = !!anim;
  const lista = anim ? (anim._lista ||= [...new Set([...OSSOS, ...Object.keys(anim.ossos)])]) : OSSOS; // calculada uma vez só
  const tAnim = agora();
  for (const osso of lista) {
    const no = vrm.humanoid.getNormalizedBoneNode(osso);
    if (!no) continue;
    if (anim && amostra(anim, osso, tAnim, quat)) {
      if (vrm.vroid && DEDO.test(osso)) quat.slerp(Q0, 0.65);   // no modelo do VRoid a mão fechava em punho: dedos mais soltos
      no.quaternion.slerp(quat, Math.min(1, dt * 8)); continue;
    }
    const r = Array.isArray(pose[osso]) ? pose[osso] : [0, 0, 0];
    no.quaternion.slerp(quat.setFromEuler(euler.set(r[0], r[1], r[2])), k);
  }
  const m = vrm.medidas;
  vrm.scene.position.y += ((sentada ? -m.coxa : -desce) - vrm.scene.position.y) * k;
  banco.visible = sentada;
  if (vrm.casaco) vrm.casaco.scale.y += ((sentada ? 0.45 : 1) - vrm.casaco.scale.y) * k;
}

let poseAnunciada = null;
// articulações soltas: uma camada de micro-movimentos que é tirada antes da pose e posta de novo depois
const solto = new Map();
function desfazerSolto() {
  for (const [no, d] of solto) { no.rotation.x -= d[0]; no.rotation.y -= d[1]; no.rotation.z -= d[2]; }
  solto.clear();
}
function soltarArticulacoes(t, H, nome) {
  if (nome === "danca") return;
  // o modelo do VRoid Mobile não tem capa nem curvas para dar vida: mexe um pouco mais
  const forca = (nome === "dormindo" ? 0.3 : nome === "sentada" ? 0.7 : 1) * (vrm.vroid ? 1.7 : 1);
  const mexe = (osso, x, y, z) => {
    const n = H(osso); if (!n) return;
    const d = [x * forca, y * forca, z * forca];
    n.rotation.x += d[0]; n.rotation.y += d[1]; n.rotation.z += d[2]; solto.set(n, d);
  };
  const resp = Math.sin(t * 1.3);
  if (vrm.vroid) {   // respiração, troca de apoio e balanço do tronco por cima da animação
    mexe("chest", resp * 0.03, 0, 0);
    mexe("upperChest", resp * 0.02, 0, 0);
    mexe("spine", Math.sin(t * 0.43) * 0.02, Math.sin(t * 0.29) * 0.03, Math.sin(t * 0.5) * 0.03);
    mexe("hips", 0, Math.sin(t * 0.23) * 0.03, Math.sin(t * 0.37) * 0.025);
    mexe("neck", Math.sin(t * 0.61) * 0.03, 0, Math.sin(t * 0.41) * 0.04);
  }
  for (const lado of [-1, 1]) {
    const L = lado < 0 ? "left" : "right", f = lado * 0.9;
    mexe(L + "Shoulder", 0, 0, lado * resp * 0.025);
    mexe(L + "UpperArm", Math.sin(t * 0.45 + f) * 0.06, Math.sin(t * 0.31 + f) * 0.05, lado * (resp * 0.04 + Math.sin(t * 0.7 + f) * 0.03));
    if (!(nome === "acenando" && lado > 0))
      mexe(L + "LowerArm", 0, -lado * (0.06 + Math.sin(t * 0.6 + f) * 0.07), Math.sin(t * 0.83 + f) * 0.03);
    mexe(L + "Hand", Math.sin(t * 0.9 + f) * 0.08, Math.sin(t * 0.55 + f) * 0.06, lado * Math.sin(t * 1.1 + f) * 0.08);
    mexe(L + "UpperLeg", 0, 0, lado * Math.sin(t * 0.37) * 0.012);
    mexe(L + "LowerLeg", Math.max(0, lado * Math.sin(t * 0.37)) * 0.05, 0, 0); // dobra o joelho do lado que descansa
  }
}

const sacada = { x: 0, y: 0, ate: 0 };
function animar(dt, t) {
  desfazerSolto();
  const nome = escolherPose();
  if (nome !== poseAnunciada) {
    poseAnunciada = nome;
    document.dispatchEvent(new CustomEvent("olinpy-pose", { detail: nome }));
  }
  aplicarPose(nome, dt);
  const H = (n) => vrm.humanoid.getNormalizedBoneNode(n);
  const danca = nome === "danca";
  if (!danca && !vrm.comAnimacao) {
    H("chest").rotation.x = Math.sin(t * 1.3) * 0.035;      // respiração
    H("spine").rotation.z = Math.sin(t * 0.5) * 0.03;
    H("hips").rotation.z = Math.sin(t * 0.37) * 0.02;  // troca de apoio do peso
  }
  if (!danca && nome !== "dormindo" && t - estado.ultimoMouse > 8) gestoNatural(dt, t, H);
  if (nome === "acenando") {  // aceno em arco: antebraço e pulso balançam juntos, pulso um pouco atrasado (movimento fluido)
    H("rightLowerArm").rotation.z += Math.sin(t * 6) * 0.22;
    H("rightHand").rotation.z += Math.sin(t * 6 - 0.7) * 0.25;
  }

  // olhar e cabeça seguem o mouse (ou passeiam devagar se o mouse está parado)
  const ativo = t - estado.ultimoMouse < 8;
  const mx = ativo ? mouse.x : Math.sin(t * 0.3) * 0.28 + Math.sin(t * 0.83) * 0.08, my = ativo ? mouse.y : 0;
  const cabecaY = vrm.medidas.topo - 0.12 + vrm.scene.position.y;
  // sacadas: os olhos dão pulinhos rápidos de vez em quando, como gente de verdade (estilo VTuber)
  if (t > sacada.ate) { sacada.x = (Math.random() - 0.5) * 0.18; sacada.y = (Math.random() - 0.5) * 0.1; sacada.ate = t + 0.4 + Math.random() * 2.2; }
  alvoOlhar.position.lerp(destino.set(mx * 1.3 + sacada.x, cabecaY + my * 0.7 + sacada.y, 1.4), 0.45);
  if (nome !== "dormindo" && !danca) {
    // o corpo todo acompanha o cursor, em cascata: olhos > cabeça > pescoço > tronco > quadril
    const k = 1 - Math.exp(-dt * (ativo ? 7 : 3));            // suave em qualquer fps
    const segue = (osso, eixo, alvo) => { const n = H(osso); if (n) n.rotation[eixo] += (alvo - n.rotation[eixo]) * k; };
    const sentada = nome === "sentada";
    segue("neck", "y", mx * 0.5);
    segue("neck", "x", -my * 0.28);
    if (!gesto) {
      segue("head", "y", mx * 0.28);
      segue("head", "x", -my * 0.14);
      segue("head", "z", -mx * 0.1);                          // inclinação charmosa da cabeça
    }
    segue("upperChest", "y", mx * 0.16);
    segue("spine", "y", mx * (sentada ? 0.1 : 0.14));
    segue("spine", "x", (estado.dentro ? -0.07 : 0) + (sentada ? 0.08 : 0)); // inclina para a frente com o mouse em cima
    if (!sentada) segue("hips", "y", mx * 0.07);
  }

  // expressões
  const ex = vrm.expressionManager;
  proximaPiscada -= dt;
  if (proximaPiscada < 0) { piscando = 0.15; proximaPiscada = Math.random() < 0.2 ? 0.3 : 2 + Math.random() * 4; } // às vezes pisca duas vezes
  piscando = Math.max(0, piscando - dt);
  const louvando = danca && estiloAtual === "louvor";
  ex.setValue("blink", nome === "dormindo" ? 1 : louvando ? 0.6 : piscando > 0 ? 1 : 0);
  const HUMOR = { serena: [0.3, 0, 0, 0], feliz: [0, 0.75, 0, 0], triste: [0, 0, 0.6, 0], seria: [0, 0, 0.12, 0.18] }[estado.humor] || [0.3, 0, 0, 0];
  const alegre = t < estado.reacaoAte ? 0.8 : danca && !louvando ? 0.55 : estado.dentro ? 0.4 : nome === "acenando" ? 0.45 : 0;
  ex.setValue("relaxed", nome === "dormindo" ? 0.6 : louvando ? 0.5 : alegre ? 0 : HUMOR[0]);
  ex.setValue("happy", Math.max(alegre, HUMOR[1]));
  ex.setValue("sad", alegre ? 0 : HUMOR[2]);
  ex.setValue("angry", alegre ? 0 : HUMOR[3]);
  const boca = estado.falando ? Math.max(0, Math.sin(t * 15) * 0.5 + Math.sin(t * 23.7) * 0.35 + 0.25) : 0;
  ex.setValue("aa", Math.min(1, boca));
  ex.setValue("oh", estado.falando ? Math.max(0, Math.sin(t * 7.3)) * 0.3 : 0);
  vrm.estrela.material.color.setHSL(0.53, 0.8, (estado.pensando ? 0.75 : 0.88) + Math.sin(t * (estado.pensando ? 8 : 2)) * 0.08);
  soltarArticulacoes(t, H, nome);
  if (vrm.casaco) {
    const dz = danca ? Math.sin(t * 4) * 0.05 : Math.sin(t * 0.37 - 0.6) * 0.03 + Math.sin(t * 1.1) * 0.008;
    const dx = Math.sin(t * 0.8) * 0.012 + (estado.dentro ? 0.01 : 0);
    vrm.casaco.rotation.z += (dz - vrm.casaco.rotation.z) * Math.min(1, dt * 3);
    vrm.casaco.rotation.x += (dx - vrm.casaco.rotation.x) * Math.min(1, dt * 3);
  }
}

// ---------- mouse ----------
function olharPara(e) {
  const r = canvas.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height * 0.18;
  mouse.x = THREE.MathUtils.clamp((e.clientX - cx) / (window.innerWidth * 0.45), -1, 1);
  mouse.y = THREE.MathUtils.clamp((cy - e.clientY) / (window.innerHeight * 0.5), -1, 1);
  estado.ultimoMouse = agora();
  acordarLaco();
}
document.addEventListener("pointermove", olharPara);
document.addEventListener("pointerdown", olharPara); // no celular, tocar acorda e faz ela olhar
canvas.addEventListener("mouseenter", () => { estado.dentro = true; });
canvas.addEventListener("mouseleave", () => { estado.dentro = false; });
const FRASES = [
  "Oi, Dr. Alexandre! 😄", "Ei, isso faz cócegas! 😆", "Pronta pra trabalhar, chefe! 🦾",
  "Precisa de alguma coisa? Tô aqui!", "Quer que eu toque um Projeto Sola? 🎵",
  CFG.pc ? "Cuidado com esse mouse, hein! 😄" : "Tá me cutucando, é? 😄", "Bora licenciar umas filiais? 📋", "Reator a 100%! ⚡",
];
let ultimaFrase = -1;
canvas.addEventListener("click", () => {
  estado.reacaoAte = agora() + 2.5;
  let i;
  do { i = Math.floor(Math.random() * FRASES.length); } while (i === ultimaFrase);
  ultimaFrase = i;
  document.dispatchEvent(new CustomEvent("olinpy-clique", { detail: FRASES[i] }));
});

// ---------- câmera e laço de desenho ----------
function ajustarTamanho() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  if (vrm) {
    const alt = vrm.medidas.topo + 0.1, larg = 0.62;
    const tv = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = Math.max((alt / 2) / tv, (larg / 2) / (tv * camera.aspect)) + 0.25;
    camera.position.set(dist * 0.18, alt * 0.52, dist);
    camera.lookAt(0, alt * 0.5, 0);
  }
  camera.updateProjectionMatrix();
}
new ResizeObserver(ajustarTamanho).observe(canvas);

// laço por temporizador: a tela só é redesenhada quando há quadro novo
// (requestAnimationFrame contínuo fazia o WebKit redesenhar a janela 60x por segundo)
let parado = true, pausada = false;   // pausada = janela escondida/minimizada (avisado pelo Python)
function proximoQuadro() {
  if (estado.oculta || !vrm || pausada) { parado = true; return; }
  parado = false;
  const t = agora();
  const ativa = estado.falando || estado.pensando || estado.dentro || dancando() || t - estado.ultimoMouse < 3 || t < estado.reacaoAte;
  const foco = CFG.pc ? document.hasFocus() : true; // na web (app do Claude, celular) a página nem sempre tem "foco": vale só document.hidden
  // sem foco (ele está em outro programa): no máximo 6 fps, mesmo dançando – ninguém está olhando de perto
  const fps = !foco ? (ativa ? FPS_SEM_FOCO : FPS_DORMINDO) : ativa ? FPS_ATIVA : escolherPose() === "dormindo" ? FPS_DORMINDO : FPS_PARADA;
  setTimeout(() => requestAnimationFrame(quadro), 1000 / fps);
}
function quadro() {
  const dt = Math.min(relogio.getDelta(), 0.2);
  if (!document.hidden && canvas.clientWidth && !estado.oculta) {
    if (canvas.width !== Math.floor(canvas.clientWidth * QUALIDADE)) ajustarTamanho(); // painel mudou de tamanho
    animar(dt, agora());
    atualizarParticulas(dt, agora());
    // física do cabelo em passos curtos: balança macio mesmo com poucos quadros por segundo
    // (só a física repete; corpo, olhar e expressões são atualizados uma vez por quadro)
    const passos = Math.min(4, Math.ceil(dt / (1 / 40)));
    vrm.humanoid.update();
    vrm.lookAt?.update(dt);
    vrm.expressionManager?.update();
    vrm.nodeConstraintManager?.update();
    for (let i = 0; i < passos; i++) vrm.springBoneManager?.update(dt / passos);
    vrm.materials?.forEach((m) => m.update?.(dt));
    renderer.render(scene, camera);
  }
  proximoQuadro();
}
function acordarLaco() { if (parado && vrm && !estado.oculta && !pausada) { relogio.getDelta(); proximoQuadro(); } }

window.figura = {
  pausar(p) { pausada = !!p; if (!p) acordarLaco(); },
  musica(d) {     // chega 10x por segundo enquanto toca música (ou null quando para)
    if (!d) { estado.musica = null; return; }
    const antes = !!estado.musica;
    estado.musica = { ...(estado.musica || {}), ...d, batida: d.batida || estado.musica?.batida, em: agora() };
    if (d.bpm) estado.bpm = d.bpm;
    if (!antes) acordarLaco();
  },
  pensando(v) { estado.pensando = v; },
  falando(v) { estado.falando = v; },
  forcar(p) { estado.forcada = p; }, // teste: figura.forcar("sentada")
  expressao(h) { estado.humor = h; acordarLaco(); }, // "serena" | "feliz" | "triste" | "seria" (como na ficha)
  comemorar() { estado.reacaoAte = agora() + 3; acordarLaco(); },
  ocultar(v) { estado.oculta = v; if (!v) { carregar(); acordarLaco(); } }, // oculta = 0% de CPU
  debug: () => vrm,
  foto() { ajustarTamanho(); for (let i = 0; i < 60; i++) { animar(1 / 30, agora()); vrm.update(1 / 30); } renderer.render(scene, camera); return canvas.toDataURL("image/jpeg", 0.85); },
};

let carregando = false;
function carregar() {
  if (vrm || carregando) return;
  carregando = true;
  const loader = new GLTFLoader();
  loader.register((p) => new VRMLoaderPlugin(p));
  loader.load("3d/olinpy.vrm", aoCarregar, (p) => document.dispatchEvent(new CustomEvent("olinpy-progresso", { detail: p })), (e) => { console.error("Olinpy 3D:", e); document.dispatchEvent(new Event("olinpy-sem-3d")); });
}
function aoCarregar(gltf) {
  vrm = gltf.userData.vrm;
  if (vrm.meta?.metaVersion === "0") {  // VRM 0.x (VRoid Mobile): vira de frente e espelha os eixos das poses
    VRMUtils.rotateVRM0(vrm);
    // as poses foram escritas para VRM 1.0; no 0.x os eixos X e Z dos ossos ficam invertidos.
    // Espelha só na hora de copiar para o esqueleto e desfaz logo depois (o resto do código não muda).
    const nos = Object.keys(vrm.humanoid.humanBones).map((n) => vrm.humanoid.getNormalizedBoneNode(n)).filter(Boolean);
    const espelha = () => { for (const o of nos) { o.quaternion.x *= -1; o.quaternion.z *= -1; } };
    const orig = vrm.humanoid.update.bind(vrm.humanoid);
    vrm.humanoid.update = () => { espelha(); orig(); espelha(); };
    // o cotovelo do modelo do VRoid Mobile dobra no eixo Y (testado em 31/12/2026)
    Object.assign(POSES.acenando, { rightUpperArm: [-0.2, 0, -0.55], rightLowerArm: [0, -1.2, 0] });
  }
  VRMUtils.removeUnnecessaryVertices(gltf.scene);
  if (VRMUtils.combineSkeletons) VRMUtils.combineSkeletons(gltf.scene);
  vrm.scene.traverse((o) => { o.frustumCulled = false; });
  scene.add(vrm.scene);
  vrm.update(0);
  vestir(vrm);
  vrm.lookAt.target = alvoOlhar;
  ajustarTamanho();
  canvas.classList.add("pronta");
  console.log("Olinpy 3D pronta");
  relogio.getDelta();
  proximoQuadro();
}
// oculta desde o início: nem carrega o modelo (economiza RAM) até o Dr. Alexandre pedir
estado.oculta = document.getElementById("app")?.classList.contains("sem-figura");
if (!estado.oculta) carregar();
