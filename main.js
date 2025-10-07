const DEPTH_CARD_COUNT = 5;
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

const modes = [
  {
    key: "closest",
    prompt: "Selecciona el color más cercano",
    getAnswerIndex: (cards) => {
      let minDepth = Infinity;
      let minIndex = 0;
      cards.forEach((card, idx) => {
        if (card.depth < minDepth) {
          minDepth = card.depth;
          minIndex = idx;
        }
      });
      return minIndex;
    },
    successMessage: "¡Exacto! Ese es el objeto más cercano.",
    failureMessage: "No era el objeto más cercano. Observa la luminosidad."
  },
  {
    key: "farthest",
    prompt: "Selecciona el color más lejano",
    getAnswerIndex: (cards) => {
      let maxDepth = -Infinity;
      let maxIndex = 0;
      cards.forEach((card, idx) => {
        if (card.depth > maxDepth) {
          maxDepth = card.depth;
          maxIndex = idx;
        }
      });
      return maxIndex;
    },
    successMessage: "¡Bien! Ese era el objeto más lejano.",
    failureMessage: "Ese no era el más lejano. La oscuridad indica profundidad."
  }
];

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

function generateCards() {
  const hue = Math.round(randomBetween(190, 250));
  return Array.from({ length: DEPTH_CARD_COUNT }, (_, idx) => {
    const depth = parseFloat(randomBetween(0.05, 0.95).toFixed(2));
    const lightness = 72 - depth * 42; // mas profundidad => menos luz
    const saturation = 75 - depth * 10;

    return {
      id: idx,
      depth,
      color: `hsl(${hue}, ${saturation.toFixed(0)}%, ${lightness.toFixed(0)}%)`
    };
  });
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

  const cards = generateCards();
  const mode = modes[Math.floor(Math.random() * modes.length)];
  const answerIndex = mode.getAnswerIndex(cards);

  currentRound = { cards, mode, answerIndex };
  promptEl.textContent = mode.prompt;
  if (targetLabelEl) {
    targetLabelEl.textContent =
      mode.key === "closest" ? "más cerca?" : "más lejos?";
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

  const selectedIndex = Number(cardElement.dataset.index);
  const correctIndex = currentRound.answerIndex;
  const correctElement = gridEl.querySelector(
    `[data-index="${correctIndex}"]`
  );

  revealCards(correctIndex, selectedIndex);

  if (selectedIndex === correctIndex) {
    state.score += 100 + state.streak * 25;
    state.streak += 1;
    feedbackEl.textContent = currentRound.mode.successMessage;
    feedbackEl.className = "feedback success";
  } else {
    state.lives = Math.max(0, state.lives - 1);
    state.streak = 0;
    feedbackEl.textContent = currentRound.mode.failureMessage;
    feedbackEl.className = "feedback error";

    if (correctElement) {
      correctElement.classList.add("correct");
    }
  }

  if (cardElement && selectedIndex !== correctIndex) {
    cardElement.classList.add("incorrect");
  } else if (cardElement) {
    cardElement.classList.add("correct");
  }

  updateHud();
  nextButton.disabled = false;
  nextButton.textContent =
    state.lives > 0 ? "Siguiente ronda" : "Reiniciar juego";

  if (state.lives <= 0) {
    feedbackEl.textContent += " ¡Juego terminado! Presiona reiniciar para empezar de nuevo.";
  }
}

function revealCards(correctIndex, selectedIndex) {
  const cards = Array.from(gridEl.querySelectorAll(".depth-card"));

  cards.forEach((card) => {
    card.classList.add("revealed", "disabled");
    card.disabled = true;

    if (Number(card.dataset.index) === correctIndex) {
      card.classList.add("correct");
    }

    if (
      selectedIndex !== undefined &&
      Number(card.dataset.index) === selectedIndex &&
      selectedIndex !== correctIndex
    ) {
      card.classList.add("incorrect");
    }
  });
}

nextButton.addEventListener("click", () => {
  beginRound();
});

resetGame();
