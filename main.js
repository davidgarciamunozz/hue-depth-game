const BASE_CARD_COUNT = 5;
const MAX_LIVES = 3;

const roundEl = document.getElementById("round");
const scoreEl = document.getElementById("score");
const streakEl = document.getElementById("streak");
const livesEl = document.getElementById("lives");
const gridEl = document.getElementById("depth-grid");
const promptEl = document.getElementById("prompt");
const feedbackEl = document.getElementById("feedback");
const nextButton = document.getElementById("next-button");
const targetLabelEl = document.querySelector(".target-label");
const paletteNameEl = document.getElementById("palette-name");

const palettes = [
  {
    name: "Océano Ártico",
    hueRange: [195, 215],
    hueJitter: 6,
    saturationRange: [68, 88],
    lightNear: 82,
    lightFar: 34,
    saturationFalloff: 12
  },
  {
    name: "Bosque Esmeralda",
    hueRange: [130, 150],
    hueJitter: 5,
    saturationRange: [58, 80],
    lightNear: 80,
    lightFar: 30,
    saturationFalloff: 11
  },
  {
    name: "Atardecer Ígneo",
    hueRange: [15, 35],
    hueJitter: 7,
    saturationRange: [70, 92],
    lightNear: 84,
    lightFar: 36,
    saturationFalloff: 16
  },
  {
    name: "Neblina Violeta",
    hueRange: [265, 290],
    hueJitter: 5,
    saturationRange: [60, 82],
    lightNear: 81,
    lightFar: 33,
    saturationFalloff: 13
  },
  {
    name: "Tormenta de Acero",
    hueRange: [210, 230],
    hueJitter: 4,
    saturationRange: [20, 34],
    lightNear: 76,
    lightFar: 38,
    saturationFalloff: 6
  },
  {
    name: "Arena Desértica",
    hueRange: [35, 50],
    hueJitter: 6,
    saturationRange: [55, 76],
    lightNear: 85,
    lightFar: 38,
    saturationFalloff: 11
  }
];

const modes = [
  {
    key: "closest",
    prompt: "Selecciona el color más cercano",
    getTargetDepth: (cards) => {
      return cards.reduce((min, card) => (card.depth < min ? card.depth : min), Infinity);
    },
    successMessage: "¡Exacto! Ese es el objeto más cercano.",
    failureMessage: "No era el objeto más cercano. Observa la luminosidad."
  },
  {
    key: "farthest",
    prompt: "Selecciona el color más lejano",
    getTargetDepth: (cards) => {
      return cards.reduce((max, card) => (card.depth > max ? card.depth : max), -Infinity);
    },
    successMessage: "¡Bien! Ese era el objeto más lejano.",
    failureMessage: "Ese no era el más lejano. La oscuridad indica profundidad."
  }
];

const EPSILON = 0.000001;

function depthsMatch(a, b) {
  return Math.abs(a - b) <= EPSILON;
}

const state = {
  round: 0,
  score: 0,
  streak: 0,
  lives: MAX_LIVES,
  awaitingChoice: false
};

let currentRound = null;

function resetGame() {
  state.round = 0;
  state.score = 0;
  state.streak = 0;
  state.lives = MAX_LIVES;
  state.awaitingChoice = false;
  currentRound = null;
  feedbackEl.textContent = "";
  feedbackEl.className = "feedback";
  nextButton.disabled = false;
  nextButton.textContent = "Iniciar ronda";
  if (targetLabelEl) {
    targetLabelEl.textContent = "más cerca?";
  }
  if (paletteNameEl) {
    paletteNameEl.textContent = "Paleta: —";
  }
  promptEl.textContent = "Selecciona el color más cercano";
  updateHud();
  gridEl.innerHTML = "";
}

function updateHud() {
  roundEl.textContent = state.round;
  scoreEl.textContent = state.score;
  streakEl.textContent = state.streak;
  livesEl.textContent = state.lives;
}

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function wrapHue(value) {
  const modulo = value % 360;
  return modulo < 0 ? modulo + 360 : modulo;
}

function quantize(value, step) {
  return Math.round(value / step) * step;
}

function createCardFromDepth(depth, index, palette, baseHue, contrastFactor) {
  const hueJitter = palette.hueJitter ?? 6;
  const hue = wrapHue(baseHue + randomBetween(-hueJitter, hueJitter));
  const baseSaturation = randomBetween(
    palette.saturationRange[0],
    palette.saturationRange[1]
  );
  const saturation = clamp(
    baseSaturation - depth * (palette.saturationFalloff ?? 10) * contrastFactor,
    5,
    95
  );

  const baseRange = palette.lightNear - palette.lightFar;
  const adjustedRange = baseRange * contrastFactor;
  const farLight = palette.lightNear - adjustedRange;
  const closeness = 1 - depth;
  const lightness = clamp(
    farLight + closeness * adjustedRange,
    5,
    95
  );

  return {
    id: index,
    depth,
    color: `hsl(${Math.round(hue)}, ${Math.round(saturation)}%, ${Math.round(
      lightness
    )}%)`
  };
}

function generateCards(roundNumber, cardCount, palette) {
  const difficultyLevel = Math.max(0, roundNumber - 1);
  const step = Math.max(0.02, 0.14 - difficultyLevel * 0.012);
  const jitter = Math.max(0.01, 0.05 - difficultyLevel * 0.004);
  const contrastFactor = Math.max(0.4, 1 - difficultyLevel * 0.06);
  const attemptLimit = 6;

  let cards = [];
  for (let attempt = 0; attempt < attemptLimit; attempt += 1) {
    cards = [];
    const baseHue = randomBetween(palette.hueRange[0], palette.hueRange[1]);

    for (let index = 0; index < cardCount; index += 1) {
      let depth = quantize(randomBetween(0.05, 0.95), step);
      depth = clamp(depth + randomBetween(-jitter, jitter), 0.05, 0.95);
      depth = Number(depth.toFixed(2));

      cards.push(
        createCardFromDepth(depth, index, palette, baseHue, contrastFactor)
      );
    }

    if (cardCount <= 1) {
      return cards;
    }

    const uniqueDepths = new Set(cards.map((card) => card.depth));
    if (uniqueDepths.size > 1) {
      return cards;
    }
  }

  // Como último recurso, ajusta ligeramente la primera tarjeta para garantizar variación.
  if (cards.length > 0) {
    const paletteHue = randomBetween(palette.hueRange[0], palette.hueRange[1]);
    const adjustedDepth = clamp(cards[0].depth - step, 0.05, 0.95);
    cards[0] = createCardFromDepth(
      Number(adjustedDepth.toFixed(2)),
      cards[0].id,
      palette,
      paletteHue,
      Math.max(0.4, 1 - Math.max(0, roundNumber - 1) * 0.06)
    );
  }

  return cards;
}

function createCardElement(card, index) {
  const button = document.createElement("button");
  button.className = "depth-card";
  button.style.background = card.color;
  button.dataset.index = index;
  button.dataset.depth = card.depth.toString();

  const content = document.createElement("div");
  content.className = "content";

  const label = document.createElement("span");
  label.className = "depth-label";
  label.textContent = String.fromCharCode(65 + index);

  const value = document.createElement("span");
  value.className = "depth-value";
  value.textContent = `Profundidad: ${card.depth.toFixed(2)}`;

  content.appendChild(label);
  content.appendChild(value);
  button.appendChild(content);
  button.addEventListener("click", () => handleCardClick(button));

  return button;
}

function beginRound() {
  if (state.lives <= 0) {
    resetGame();
  }

  state.round += 1;
  updateHud();
  nextButton.disabled = true;
  feedbackEl.textContent = "";
  feedbackEl.className = "feedback";

  const difficultyLevel = Math.max(0, state.round - 1);
  const cardCount = Math.min(
    BASE_CARD_COUNT + Math.floor(difficultyLevel / 3),
    8
  );
  const palette =
    palettes[Math.floor(Math.random() * palettes.length)] || palettes[0];
  const cards = generateCards(state.round, cardCount, palette);
  const mode = modes[Math.floor(Math.random() * modes.length)];
  const targetDepth = mode.getTargetDepth(cards);

  currentRound = { cards, mode, targetDepth, palette };
  promptEl.textContent = mode.prompt;
  if (targetLabelEl) {
    targetLabelEl.textContent =
      mode.key === "closest" ? "más cerca?" : "más lejos?";
  }
  if (paletteNameEl) {
    paletteNameEl.textContent = `Paleta: ${palette.name}`;
  }
  state.awaitingChoice = true;

  gridEl.innerHTML = "";
  cards.forEach((card, idx) => {
    const cardEl = createCardElement(card, idx);
    gridEl.appendChild(cardEl);
  });
}

function handleCardClick(cardElement) {
  if (!state.awaitingChoice || !currentRound) {
    return;
  }

  state.awaitingChoice = false;

  const selectedDepth = Number(cardElement.dataset.depth);
  const isCorrect = depthsMatch(selectedDepth, currentRound.targetDepth);

  revealCards(currentRound.targetDepth, cardElement);

  if (isCorrect) {
    state.score += 100 + state.streak * 25;
    state.streak += 1;
    feedbackEl.textContent = currentRound.mode.successMessage;
    feedbackEl.className = "feedback success";
  } else {
    state.lives = Math.max(0, state.lives - 1);
    state.streak = 0;
    feedbackEl.textContent = currentRound.mode.failureMessage;
    feedbackEl.className = "feedback error";
  }

  updateHud();
  nextButton.disabled = false;
  nextButton.textContent =
    state.lives > 0 ? "Siguiente ronda" : "Reiniciar juego";

  if (state.lives <= 0) {
    feedbackEl.textContent +=
      " ¡Juego terminado! Presiona reiniciar para empezar de nuevo.";
  }
}

function revealCards(targetDepth, selectedElement) {
  const cards = Array.from(gridEl.querySelectorAll(".depth-card"));

  cards.forEach((card) => {
    card.classList.add("revealed", "disabled");
    card.disabled = true;

    const cardDepth = Number(card.dataset.depth);
    const isTarget = depthsMatch(cardDepth, targetDepth);

    if (isTarget) {
      card.classList.add("correct");
    }

    const isSelectedCard = selectedElement && card === selectedElement;

    if (isSelectedCard && !isTarget) {
      card.classList.add("incorrect");
    }
  });
}

nextButton.addEventListener("click", () => {
  beginRound();
});

resetGame();
