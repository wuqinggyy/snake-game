const GRID_SIZE = 20;
const STORAGE_KEY = "neon-snake-high-score";
const INITIAL_SPEED = 160;
const MIN_SPEED = 85;
const SPEED_STEP = 4;

const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");

const scoreElement = document.getElementById("score");
const highScoreElement = document.getElementById("high-score");
const gameStateElement = document.getElementById("game-state");
const speedLabel = document.getElementById("speed-label");

const startButton = document.getElementById("start-button");
const pauseButton = document.getElementById("pause-button");
const restartButton = document.getElementById("restart-button");
const touchPauseButton = document.getElementById("touch-pause-button");

const overlay = document.getElementById("overlay");
const overlayKicker = document.getElementById("overlay-kicker");
const overlayTitle = document.getElementById("overlay-title");
const overlayMessage = document.getElementById("overlay-message");
const overlayButton = document.getElementById("overlay-button");

const cellSize = canvas.width / GRID_SIZE;
const directions = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};
const opposites = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

let snake;
let direction;
let queuedDirection;
let food;
let score;
let highScore = Number(localStorage.getItem(STORAGE_KEY)) || 0;
let gameInterval = null;
let isRunning = false;
let isPaused = false;
let gameStarted = false;
let gameOver = false;
let touchStart = null;

highScoreElement.textContent = String(highScore);

function resetGameState() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  direction = "right";
  queuedDirection = "right";
  score = 0;
  food = randomFoodPosition();
  isRunning = false;
  isPaused = false;
  gameStarted = false;
  gameOver = false;
  clearExistingLoop();
  syncHud();
  draw();
}

function randomFoodPosition() {
  let nextFood;

  do {
    nextFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
  } while (snake.some((segment) => segment.x === nextFood.x && segment.y === nextFood.y));

  return nextFood;
}

function clearExistingLoop() {
  if (gameInterval) {
    clearInterval(gameInterval);
    gameInterval = null;
  }
}

function currentSpeed() {
  return Math.max(MIN_SPEED, INITIAL_SPEED - score * SPEED_STEP);
}

function syncHud() {
  scoreElement.textContent = String(score);
  highScoreElement.textContent = String(highScore);
  speedLabel.textContent = `Speed x${(INITIAL_SPEED / currentSpeed()).toFixed(1)}`;

  if (!gameStarted) {
    gameStateElement.textContent = "Ready";
  } else if (isPaused) {
    gameStateElement.textContent = "Paused";
  } else if (isRunning) {
    gameStateElement.textContent = "Live";
  } else {
    gameStateElement.textContent = "Over";
  }

  pauseButton.disabled = !gameStarted || (!isRunning && !isPaused);
  pauseButton.textContent = isPaused ? "Resume" : "Pause";
  touchPauseButton.textContent = isPaused ? "▶" : "II";
}

function setOverlay({ kicker, title, message, buttonText, visible }) {
  overlayKicker.textContent = kicker;
  overlayTitle.textContent = title;
  overlayMessage.textContent = message;
  overlayButton.textContent = buttonText;
  overlay.classList.toggle("hidden", !visible);
}

function startGame() {
  if (isRunning && !isPaused) {
    return;
  }

  if (gameOver) {
    resetGameState();
    gameStarted = true;
  }

  if (!gameStarted) {
    gameStarted = true;
  }

  isRunning = true;
  isPaused = false;
  syncHud();
  setOverlay({
    kicker: "Round in motion",
    title: "Stay sharp",
    message: "Eat the glow fruit, avoid your tail, and keep the run alive.",
    buttonText: "Resume",
    visible: false,
  });
  startLoop();
}

function startLoop() {
  clearExistingLoop();
  gameInterval = setInterval(step, currentSpeed());
}

function pauseGame() {
  if (!gameStarted || !isRunning) {
    return;
  }

  isPaused = true;
  isRunning = false;
  clearExistingLoop();
  syncHud();
  setOverlay({
    kicker: "Game paused",
    title: "Catch your breath",
    message: "Resume when you're ready to keep the streak going.",
    buttonText: "Resume",
    visible: true,
  });
}

function togglePause() {
  if (!gameStarted) {
    startGame();
    return;
  }

  if (isPaused) {
    startGame();
    return;
  }

  if (isRunning) {
    pauseGame();
  }
}

function restartGame() {
  resetGameState();
  setOverlay({
    kicker: "Fresh run",
    title: "Tap start to play",
    message: "Use arrow keys, WASD, swipe, or the touch pad to steer.",
    buttonText: "Start Round",
    visible: true,
  });
}

function finishGame() {
  isRunning = false;
  isPaused = false;
  gameOver = true;
  clearExistingLoop();

  if (score > highScore) {
    highScore = score;
    localStorage.setItem(STORAGE_KEY, String(highScore));
  }

  syncHud();
  setOverlay({
    kicker: "Run over",
    title: "You crashed",
    message: `Final score: ${score}. ${score === highScore ? "New high score." : `Best score: ${highScore}.`}`,
    buttonText: "Play Again",
    visible: true,
  });
}

function queueDirection(nextDirection) {
  if (!directions[nextDirection]) {
    return;
  }

  const blockedByCurrent = opposites[direction] === nextDirection;
  const blockedByQueued = opposites[queuedDirection] === nextDirection;
  if (blockedByCurrent || blockedByQueued) {
    return;
  }

  queuedDirection = nextDirection;

  if (!gameStarted) {
    startGame();
  }
}

function step() {
  direction = queuedDirection;

  const head = snake[0];
  const move = directions[direction];
  const nextHead = { x: head.x + move.x, y: head.y + move.y };
  const willEatFood = nextHead.x === food.x && nextHead.y === food.y;
  const collisionBody = willEatFood ? snake : snake.slice(0, -1);

  const hitsWall =
    nextHead.x < 0 ||
    nextHead.y < 0 ||
    nextHead.x >= GRID_SIZE ||
    nextHead.y >= GRID_SIZE;
  const hitsSelf = collisionBody.some(
    (segment) => segment.x === nextHead.x && segment.y === nextHead.y
  );

  if (hitsWall || hitsSelf) {
    finishGame();
    draw();
    return;
  }

  snake.unshift(nextHead);

  if (willEatFood) {
    score += 10;
    food = randomFoodPosition();
    if (score > highScore) {
      highScore = score;
      localStorage.setItem(STORAGE_KEY, String(highScore));
    }
    startLoop();
  } else {
    snake.pop();
  }

  syncHud();
  draw();
}

function drawBoard() {
  context.clearRect(0, 0, canvas.width, canvas.height);

  const boardGradient = context.createLinearGradient(0, 0, canvas.width, canvas.height);
  boardGradient.addColorStop(0, "#07111f");
  boardGradient.addColorStop(1, "#0f223b");
  context.fillStyle = boardGradient;
  context.fillRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      context.fillStyle = (x + y) % 2 === 0 ? "rgba(255,255,255,0.028)" : "rgba(255,255,255,0.012)";
      context.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
    }
  }
}

function drawFood() {
  const centerX = food.x * cellSize + cellSize / 2;
  const centerY = food.y * cellSize + cellSize / 2;
  const radius = cellSize * 0.3;

  const glow = context.createRadialGradient(centerX, centerY, 0, centerX, centerY, cellSize * 0.5);
  glow.addColorStop(0, "rgba(255, 220, 120, 1)");
  glow.addColorStop(1, "rgba(255, 107, 124, 0.3)");
  context.fillStyle = glow;
  context.beginPath();
  context.arc(centerX, centerY, cellSize * 0.5, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#ff7d7d";
  context.beginPath();
  context.arc(centerX, centerY, radius, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "#ffe67a";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(centerX, centerY - radius * 0.85);
  context.lineTo(centerX + radius * 0.55, centerY - radius * 1.55);
  context.stroke();
}

function drawSnake() {
  snake.forEach((segment, index) => {
    const x = segment.x * cellSize;
    const y = segment.y * cellSize;
    const radius = index === 0 ? 12 : 10;

    context.fillStyle = index === 0 ? "#d9ff7a" : "#9cff57";
    context.shadowColor = index === 0 ? "rgba(217, 255, 122, 0.55)" : "rgba(156, 255, 87, 0.35)";
    context.shadowBlur = index === 0 ? 18 : 10;

    roundRect(context, x + 2, y + 2, cellSize - 4, cellSize - 4, radius);
    context.fill();
    context.shadowBlur = 0;

    if (index === 0) {
      drawHeadDetails(x, y);
    }
  });
}

function drawHeadDetails(x, y) {
  const eyeOffsetX = direction === "left" ? 10 : direction === "right" ? 22 : 13;
  const eyeOffsetYTop = direction === "up" ? 10 : direction === "down" ? 13 : 11;
  const eyeOffsetYBottom = direction === "up" ? 10 : direction === "down" ? 22 : 21;

  context.fillStyle = "#06250d";
  context.beginPath();
  context.arc(x + eyeOffsetX, y + eyeOffsetYTop, 2.5, 0, Math.PI * 2);
  context.arc(x + eyeOffsetX + (direction === "up" || direction === "down" ? 10 : 0), y + eyeOffsetYBottom, 2.5, 0, Math.PI * 2);
  context.fill();
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawFrame() {
  context.strokeStyle = "rgba(255,255,255,0.1)";
  context.lineWidth = 2;
  roundRect(context, 1, 1, canvas.width - 2, canvas.height - 2, 24);
  context.stroke();
}

function draw() {
  drawBoard();
  drawFood();
  drawSnake();
  drawFrame();
}

function handleKeydown(event) {
  const keyMap = {
    ArrowUp: "up",
    KeyW: "up",
    ArrowDown: "down",
    KeyS: "down",
    ArrowLeft: "left",
    KeyA: "left",
    ArrowRight: "right",
    KeyD: "right",
  };

  if (event.code === "Space") {
    event.preventDefault();
    togglePause();
    return;
  }

  const nextDirection = keyMap[event.code];
  if (!nextDirection) {
    return;
  }

  event.preventDefault();
  queueDirection(nextDirection);
}

function handleTouchStart(event) {
  const touch = event.changedTouches[0];
  touchStart = { x: touch.clientX, y: touch.clientY };
}

function handleTouchEnd(event) {
  if (!touchStart) {
    return;
  }

  const touch = event.changedTouches[0];
  const deltaX = touch.clientX - touchStart.x;
  const deltaY = touch.clientY - touchStart.y;
  const threshold = 24;

  if (Math.abs(deltaX) < threshold && Math.abs(deltaY) < threshold) {
    touchStart = null;
    return;
  }

  if (Math.abs(deltaX) > Math.abs(deltaY)) {
    queueDirection(deltaX > 0 ? "right" : "left");
  } else {
    queueDirection(deltaY > 0 ? "down" : "up");
  }

  touchStart = null;
}

function bindEvents() {
  window.addEventListener("keydown", handleKeydown);
  canvas.addEventListener("touchstart", handleTouchStart, { passive: true });
  canvas.addEventListener("touchend", handleTouchEnd, { passive: true });

  startButton.addEventListener("click", startGame);
  pauseButton.addEventListener("click", togglePause);
  restartButton.addEventListener("click", restartGame);
  overlayButton.addEventListener("click", startGame);
  touchPauseButton.addEventListener("click", togglePause);

  document.querySelectorAll("[data-direction]").forEach((button) => {
    button.addEventListener("click", () => {
      queueDirection(button.dataset.direction);
    });
  });
}

bindEvents();
restartGame();
