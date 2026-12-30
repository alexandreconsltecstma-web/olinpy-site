// Olinpy 2D com volume de 3D: ruiva cacheada, roupa de aventureira, orelhas élficas.
// Leve para o Celeron: só a respiração anima sempre (camada da placa de vídeo);
// piscar, boca e poses só redesenham quando mudam.
(() => {
const SVG = `
<svg viewBox="0 0 240 560" class="olinpy2d" aria-label="Olinpy">
  <defs>
    <linearGradient id="g-cabelo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f97316"/><stop offset=".45" stop-color="#c2410c"/><stop offset="1" stop-color="#7c2d12"/></linearGradient>
    <linearGradient id="g-cabelo-f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fb923c"/><stop offset=".6" stop-color="#dc5a12"/><stop offset="1" stop-color="#9a3412"/></linearGradient>
    <linearGradient id="g-pele" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fde3cf"/><stop offset="1" stop-color="#eab899"/></linearGradient>
    <linearGradient id="g-camisa" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf3e3"/><stop offset=".7" stop-color="#e5d5b8"/><stop offset="1" stop-color="#c9b28e"/></linearGradient>
    <linearGradient id="g-couro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6b4a33"/><stop offset=".5" stop-color="#4a3221"/><stop offset="1" stop-color="#2e1f15"/></linearGradient>
    <linearGradient id="g-casaco" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6446"/><stop offset=".5" stop-color="#6b4a33"/><stop offset="1" stop-color="#4b3423"/></linearGradient>
    <linearGradient id="g-calca" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3f3833"/><stop offset=".5" stop-color="#2a2420"/><stop offset="1" stop-color="#1a1613"/></linearGradient>
    <linearGradient id="g-bota" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a5236"/><stop offset="1" stop-color="#3b2516"/></linearGradient>
    <linearGradient id="g-faixa" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9dcc2"/><stop offset="1" stop-color="#b9a481"/></linearGradient>
    <linearGradient id="g-pedra" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8f8a82"/><stop offset=".6" stop-color="#5f5a54"/><stop offset="1" stop-color="#3b3834"/></linearGradient>
    <radialGradient id="g-iris" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#d9ffe8"/><stop offset=".45" stop-color="#4fb97c"/><stop offset="1" stop-color="#1d5e3b"/></radialGradient>
    <radialGradient id="g-sombra"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <linearGradient id="g-ouro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b8"/><stop offset=".5" stop-color="#e7b53c"/><stop offset="1" stop-color="#9c6b18"/></linearGradient>
  </defs>

  <ellipse cx="120" cy="548" rx="70" ry="9" fill="url(#g-sombra)"/>

  <g class="corpo">
    <!-- pedra para sentar -->
    <g class="so-sentada">
      <path fill="url(#g-pedra)" d="M26,360 C22,318 70,296 120,298 C172,296 220,318 214,362 C222,410 214,452 196,470 C150,486 90,486 44,470 C26,452 18,410 26,360Z"/>
      <path fill="none" stroke="#2a2724" stroke-opacity=".5" stroke-width="1.4" d="M52,340 Q86,320 128,324 M176,380 Q194,410 186,450 M48,400 Q58,436 54,462"/>
      <path fill="#e8e3da" opacity=".22" d="M40,330 C70,306 120,300 160,306 C120,312 80,320 40,346Z"/>
      <path fill="#2bd4ff" opacity=".08" d="M26,360 C22,318 70,296 120,298 C80,304 40,326 34,370Z"/>
    </g>
    <!-- cabelo de trás: volume cacheado -->
    <path fill="url(#g-cabelo)" d="M120,18 C150,14 178,30 186,58 C200,62 206,82 198,96 C214,110 212,134 200,146 C216,162 212,190 198,200 C214,218 208,246 192,254 C204,272 196,296 178,300 C170,316 150,318 142,306 L98,306 C90,318 70,316 62,300 C44,296 36,272 48,254 C32,246 26,218 42,200 C28,190 24,162 40,146 C28,134 26,110 42,96 C34,82 40,62 54,58 C62,30 90,14 120,18Z"/>
    <g fill="none" stroke-linecap="round">
      <path stroke="#7c2d12" stroke-width="2" stroke-opacity=".6" d="M52,110 c-8,10 4,18 -4,28 M46,170 c-8,12 6,18 -2,30 M56,230 c-8,10 4,20 -4,30 M188,110 c8,10 -4,18 4,28 M194,170 c8,12 -6,18 2,30 M184,230 c8,10 -4,20 4,30 M76,286 c-4,8 6,12 0,18 M164,286 c4,8 -6,12 0,18"/>
      <path stroke="#fdba74" stroke-width="1.6" stroke-opacity=".7" d="M60,80 c-6,8 4,14 -2,22 M58,140 c-6,10 4,16 -2,24 M182,80 c6,8 -4,14 2,22 M184,140 c6,10 -4,16 2,24"/>
      <path stroke="#67e8f9" stroke-width="1.6" stroke-opacity=".45" d="M42,96 C26,110 28,134 40,146 C24,162 28,190 42,200 C26,218 32,246 48,254"/>
    </g>

    <!-- abas do casaco (atrás das pernas) -->
    <path fill="url(#g-casaco)" d="M74,232 C64,300 58,380 62,476 L98,470 C96,380 98,300 104,240Z"/>
    <path fill="url(#g-casaco)" d="M166,232 C176,300 184,380 180,480 L142,470 C144,380 142,300 136,240Z"/>
    <path fill="none" stroke="#2e1f15" stroke-opacity=".55" stroke-width="1.3" d="M80,280 Q76,380 74,470 M160,280 Q166,380 168,474"/>

    <!-- pernas em pé -->
    <g class="so-empe">
      <path fill="url(#g-calca)" d="M98,262 C96,330 94,400 96,494 L117,494 C117,400 118,330 120,272Z"/>
      <path fill="url(#g-calca)" d="M142,262 C144,330 146,400 144,494 L123,494 C123,400 122,330 120,272Z"/>
      <path fill="#fff" opacity=".07" d="M100,300 C99,360 98,420 99,480 L104,480 C104,420 105,360 106,300Z"/>
      <path fill="url(#g-bota)" d="M93,482 L118,482 L120,530 C120,540 112,544 100,544 L84,544 C79,544 79,535 86,532 L93,528Z"/>
      <path fill="url(#g-bota)" d="M147,482 L122,482 L120,530 C120,540 128,544 140,544 L156,544 C161,544 161,535 154,532 L147,528Z"/>
      <path fill="#2e1f15" d="M92,490 L119,490 L119,496 L92,496Z M121,490 L148,490 L148,496 L121,496Z"/>
      <rect x="102" y="488" width="6" height="10" rx="1" fill="url(#g-ouro)"/><rect x="132" y="488" width="6" height="10" rx="1" fill="url(#g-ouro)"/>
    </g>
    <!-- pernas sentada: joelhos abertos para a frente, canelas inclinadas -->
    <g class="so-sentada">
      <path fill="url(#g-calca)" d="M98,262 C88,282 76,304 74,326 C76,344 96,348 106,336 C110,312 116,290 120,272Z"/>
      <path fill="url(#g-calca)" d="M142,262 C152,282 164,304 166,326 C164,344 144,348 134,336 C130,312 124,290 120,272Z"/>
      <ellipse cx="88" cy="332" rx="15" ry="12" fill="#3f3833"/><ellipse cx="152" cy="332" rx="15" ry="12" fill="#3f3833"/>
      <path fill="#fff" opacity=".08" d="M80,324 C84,316 94,316 98,324 C94,328 86,328 80,324Z M142,324 C146,316 156,316 160,324 C156,328 148,328 142,324Z"/>
      <path fill="url(#g-calca)" d="M74,334 C80,380 90,420 98,462 L118,460 C112,420 104,380 102,340Z"/>
      <path fill="url(#g-calca)" d="M166,334 C160,380 150,420 142,462 L122,460 C128,420 136,380 138,340Z"/>
      <path fill="url(#g-bota)" d="M94,448 L119,446 L122,496 C122,506 114,510 102,510 L86,510 C81,510 81,501 88,498 L95,494Z"/>
      <path fill="url(#g-bota)" d="M146,448 L121,446 L118,496 C118,506 126,510 138,510 L154,510 C159,510 159,501 152,498 L145,494Z"/>
      <path fill="#2e1f15" d="M94,456 L120,454 L120,460 L94,462Z M120,454 L146,456 L146,462 L120,460Z"/>
    </g>
    <!-- tronco: camisa, colete com cadarço, cintos -->
    <path fill="url(#g-camisa)" d="M84,124 C96,118 108,116 120,116 C132,116 144,118 156,124 C164,150 162,200 158,238 L82,238 C78,200 76,150 84,124Z"/>
    <path fill="url(#g-pele)" d="M110,118 L120,142 L130,118Z"/>
    <path fill="url(#g-couro)" d="M88,140 C86,170 86,205 88,242 L113,246 L114,150 C106,146 96,142 88,140Z"/>
    <path fill="url(#g-couro)" d="M152,140 C154,170 154,205 152,242 L127,246 L126,150 C134,146 144,142 152,140Z"/>
    <path fill="none" stroke="#a07a55" stroke-width="1" stroke-opacity=".7" d="M88,140 C86,170 86,205 88,242 M152,140 C154,170 154,205 152,242"/>
    <path fill="none" stroke="#efe4cf" stroke-width="1.2" d="M114,156 L126,166 M126,156 L114,166 M114,172 L126,182 M126,172 L114,182 M114,188 L126,198 M126,188 L114,198 M114,204 L126,214 M126,204 L114,214 M114,220 L126,230 M126,220 L114,230"/>
    <path fill="#000" opacity=".12" d="M140,124 C156,130 160,170 158,238 L146,238 C150,190 148,150 140,124Z"/>
    <path fill="#5a3a24" d="M83,236 Q120,247 157,236 L158,249 Q120,260 82,249Z"/>
    <rect x="113" y="238" width="14" height="14" rx="2" fill="none" stroke="url(#g-ouro)" stroke-width="2.4"/>
    <path fill="#4a3221" d="M86,253 Q122,264 160,246 L161,255 Q123,273 86,262Z"/>
    <circle cx="148" cy="254" r="2.6" fill="url(#g-ouro)"/>
    <path fill="url(#g-couro)" d="M150,252 L170,250 L172,276 C166,280 156,280 151,277Z"/>
    <path fill="#6b4a33" d="M149,251 L171,249 L171,259 L150,262Z"/>
    <path fill="#b91c1c" d="M84,252 L76,286 L94,280Z"/>
    <circle cx="86" cy="256" r="4" fill="#dc2626" stroke="url(#g-ouro)" stroke-width="1.5"/>

    <!-- braço esquerdo (do observador): mão no cinto -->
    <path fill="url(#g-camisa)" d="M84,124 C70,128 63,150 65,182 L85,188 C87,160 88,140 93,130Z"/>
    <path fill="url(#g-faixa)" d="M65,180 C65,200 73,222 84,236 L96,229 C88,213 84,198 85,187Z"/>
    <path fill="none" stroke="#a08b68" stroke-width="1" d="M66,190 L85,195 M68,200 L87,205 M71,210 L90,214 M75,220 L93,222"/>
    <path fill="#4a3221" d="M80,230 C80,240 90,246 98,240 L97,230 C92,226 84,226 80,230Z"/>
    <path fill="none" stroke="#67e8f9" stroke-width="1.4" stroke-opacity=".5" d="M84,124 C70,128 63,150 65,182 C65,200 73,222 84,236"/>

    <!-- braço direito: três poses -->
    <g class="braco baixo">
      <path fill="url(#g-camisa)" d="M156,124 C170,128 177,150 175,182 L155,188 C153,160 152,140 147,130Z"/>
      <path fill="url(#g-faixa)" d="M175,180 C175,200 167,222 156,236 L144,229 C152,213 156,198 155,187Z"/>
      <path fill="none" stroke="#a08b68" stroke-width="1" d="M174,190 L155,195 M172,200 L153,205 M169,210 L150,214 M165,220 L147,222"/>
      <path fill="#4a3221" d="M160,230 C160,240 150,246 142,240 L143,230 C148,226 156,226 160,230Z"/>
    </g>
    <g class="braco queixo">
      <path fill="url(#g-camisa)" d="M156,124 C170,128 178,150 176,180 L156,184 C154,160 152,140 147,130Z"/>
      <path fill="url(#g-faixa)" d="M176,178 C170,150 152,120 134,104 L124,114 C140,130 154,158 158,184Z"/>
      <path fill="none" stroke="#a08b68" stroke-width="1" d="M170,166 L156,172 M164,152 L150,160 M156,138 L143,148 M147,124 L136,135"/>
      <path fill="#4a3221" d="M124,104 C118,112 124,122 132,120 L138,110 C134,104 128,102 124,104Z"/>
      <ellipse cx="124" cy="102" rx="6" ry="5" fill="url(#g-pele)"/>
    </g>
    <g class="braco acenando">
      <path fill="url(#g-camisa)" d="M154,124 C170,120 184,130 190,150 L172,160 C168,146 160,138 150,134Z"/>
      <path fill="url(#g-faixa)" d="M190,150 C196,128 198,104 196,84 L180,84 C180,104 178,128 172,160Z"/>
      <path fill="none" stroke="#a08b68" stroke-width="1" d="M178,140 L194,138 M180,124 L196,122 M180,108 L197,106 M180,94 L196,94"/>
      <g class="mao-acenando">
        <path fill="#4a3221" d="M178,86 L198,86 L199,74 L177,74Z"/>
        <path fill="url(#g-pele)" d="M177,74 C175,62 178,52 182,50 L184,62 L186,48 L190,48 L190,62 L193,50 L197,52 L196,64 L200,58 L203,60 L199,74Z"/>
      </g>
    </g>

    <!-- cabeça -->
    <g class="cabeca">
      <path fill="#d9a184" d="M112,96 L128,96 L130,122 Q120,128 110,122Z"/>
      <path fill="url(#g-pele)" d="M96,66 C89,60 83,50 80,42 C87,48 93,54 99,58Z"/>
      <path fill="url(#g-pele)" d="M144,66 C151,60 157,50 160,42 C153,48 147,54 141,58Z"/>
      <path fill="url(#g-pele)" d="M94,62 C94,40 106,30 120,30 C134,30 146,40 146,62 C146,80 136,96 120,104 C104,96 94,80 94,62Z"/>
      <path fill="#b9705a" opacity=".22" d="M134,40 C144,48 146,64 144,78 C140,90 132,98 120,104 C132,94 138,80 138,64 C138,54 136,46 134,40Z"/>
      <ellipse cx="104" cy="80" rx="6" ry="3" fill="#f87171" opacity=".3"/><ellipse cx="136" cy="80" rx="6" ry="3" fill="#f87171" opacity=".3"/>
      <g fill="#b45b3c" opacity=".5"><circle cx="101" cy="77" r=".7"/><circle cx="105" cy="75" r=".7"/><circle cx="107" cy="79" r=".7"/><circle cx="133" cy="79" r=".7"/><circle cx="135" cy="75" r=".7"/><circle cx="139" cy="77" r=".7"/></g>
      <path fill="none" stroke="#7c2d12" stroke-width="1.6" stroke-linecap="round" d="M101,57 Q109,53 116,56 M124,56 Q131,53 139,57"/>
      <g class="olhos-abertos">
        <path fill="#fff" d="M101,66 Q109,59 117,65 Q109,71 101,66Z"/>
        <path fill="#fff" d="M123,65 Q131,59 139,66 Q131,71 123,65Z"/>
        <circle cx="109.5" cy="65.5" r="4.2" fill="url(#g-iris)"/><circle cx="130.5" cy="65.5" r="4.2" fill="url(#g-iris)"/>
        <circle cx="109.5" cy="65.8" r="1.8" fill="#0d2618"/><circle cx="130.5" cy="65.8" r="1.8" fill="#0d2618"/>
        <circle cx="108" cy="64" r="1.2" fill="#fff"/><circle cx="129" cy="64" r="1.2" fill="#fff"/>
        <path fill="none" stroke="#3b1608" stroke-width="2.2" stroke-linecap="round" d="M100,66 Q109,57.5 118,64.5 M122,64.5 Q131,57.5 140,66"/>
      </g>
      <g class="olhos-fechados">
        <path fill="none" stroke="#3b1608" stroke-width="2" stroke-linecap="round" d="M101,66 Q109,70 117,66 M123,66 Q131,70 139,66"/>
      </g>
      <path fill="none" stroke="#c48a6c" stroke-width="1" stroke-linecap="round" d="M120,72 L119,80 Q120,81 122,80"/>
      <path class="boca-fechada" fill="none" stroke="#a5404f" stroke-width="1.7" stroke-linecap="round" d="M114,88 Q120,91 126,88"/>
      <ellipse class="boca-aberta" cx="120" cy="89" rx="3.6" ry="2.8" fill="#7f2a38"/>
      <!-- franja e cachos da frente -->
      <path fill="url(#g-cabelo-f)" d="M93,64 C88,40 103,22 120,22 C139,22 154,40 147,64 C143,53 139,46 132,42 C134,50 130,56 126,59 C126,51 122,45 116,43 C114,51 108,57 102,59 C102,53 100,49 98,47 C96,53 94,58 93,64Z"/>
      <path fill="url(#g-cabelo-f)" d="M95,60 C82,78 80,104 89,124 C78,142 81,170 92,184 C95,162 93,142 100,126 C93,108 95,86 102,68Z"/>
      <path fill="url(#g-cabelo-f)" d="M145,60 C158,78 160,104 151,124 C162,142 159,170 148,184 C145,162 147,142 140,126 C147,108 145,86 138,68Z"/>
      <path fill="none" stroke="#fed7aa" stroke-width="1.4" stroke-opacity=".75" stroke-linecap="round" d="M108,28 C102,34 100,42 102,50 M130,28 C138,34 140,40 140,48 M90,90 c-4,8 4,14 0,22 M150,90 c4,8 -4,14 0,22"/>
      <path fill="none" stroke="#7c2d12" stroke-width="1.4" stroke-opacity=".6" stroke-linecap="round" d="M88,140 c-5,8 4,14 -1,22 M152,140 c5,8 -4,14 1,22"/>
      <!-- broche de estrela (assinatura élfica) -->
      <path fill="#fffbe8" d="M141,36 L143,41 L148,43 L143,45 L141,50 L139,45 L134,43 L139,41Z"/>
      <circle cx="141" cy="43" r="5" fill="#bff4ff" opacity=".35"/>
    </g>
  </g>
</svg>`;

const caixa = document.getElementById("figura");
caixa.innerHTML = SVG;
const svg = caixa.querySelector("svg");
const estado = { pensando: false, falando: false, forcada: null };

function poseDaHora() {
  const h = new Date().getHours();
  if (h >= 22 || h < 5) return "dormindo";
  if (h < 9) return "acenando";
  if ((h >= 12 && h < 13) || h >= 18) return "sentada";
  return "empe";
}

function atualizarPose() {
  let pose = estado.forcada || poseDaHora();
  if (pose === "dormindo" && (estado.falando || estado.pensando)) pose = "sentada"; // acorda para responder
  const sentada = pose === "sentada" || pose === "dormindo";
  const braco = estado.pensando ? "queixo" : pose === "acenando" ? "acenando" : "baixo";
  const classes = ["olinpy2d", sentada ? "sentada" : "empe", "braco-" + braco];
  if (pose === "dormindo") classes.push("dormindo");
  const nova = classes.join(" ");
  if (svg.getAttribute("class") !== nova) svg.setAttribute("class", nova);
  caixa.classList.toggle("zzz", pose === "dormindo");
}

// piscar de vez em quando (só redesenha nesse instante)
function piscar() {
  svg.classList.add("piscando");
  setTimeout(() => svg.classList.remove("piscando"), 140);
  setTimeout(piscar, 2500 + Math.random() * 4000);
}
setTimeout(piscar, 2000);

// boca durante a fala
let bocaTimer = null;
function falando(v) {
  estado.falando = v;
  clearInterval(bocaTimer);
  svg.classList.remove("boca");
  if (v) bocaTimer = setInterval(() => svg.classList.toggle("boca", Math.random() > 0.35), 130);
  atualizarPose();
}

window.figura = {
  pensando(v) { estado.pensando = v; atualizarPose(); },
  falando,
  forcar(p) { estado.forcada = p; atualizarPose(); }, // teste: figura.forcar("sentada")
};
window.olinpy3d = window.figura; // compatibilidade
atualizarPose();
setInterval(atualizarPose, 60000);
})();
