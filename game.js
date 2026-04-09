const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayMessage = document.getElementById('overlay-message');
const finalScoreEl = document.getElementById('final-score');
const startBtn = document.getElementById('start-btn');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('high-score');

const GRID = 20;          // number of cells per axis
const CELL = canvas.width / GRID;  // pixel size of each cell

const COLORS = {
  snakeHead: '#4ecca3',
  snakeBody: '#38b28a',
  food: '#e94560',
  foodGlow: 'rgba(233, 69, 96, 0.4)',
  grid: 'rgba(255,255,255,0.03)',
};

let snake, direction, nextDirection, food, score, highScore, gameLoop, gameRunning;

highScore = parseInt(localStorage.getItem('snakeHighScore') || '0', 10);
highScoreEl.textContent = highScore;

function init() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  scoreEl.textContent = score;
  gameRunning = true;
  spawnFood();
}

function spawnFood() {
  do {
    food = {
      x: Math.floor(Math.random() * GRID),
      y: Math.floor(Math.random() * GRID),
    };
  } while (snake.some(seg => seg.x === food.x && seg.y === food.y));
}

function update() {
  direction = nextDirection;
  const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

  // Wall collision
  if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID) {
    return gameOver();
  }

  // Self collision
  if (snake.some(seg => seg.x === head.x && seg.y === head.y)) {
    return gameOver();
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = score;
    if (score > highScore) {
      highScore = score;
      highScoreEl.textContent = highScore;
      localStorage.setItem('snakeHighScore', highScore);
    }
    spawnFood();
  } else {
    snake.pop();
  }

  draw();
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw subtle grid
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 0.5;
  for (let i = 0; i <= GRID; i++) {
    ctx.beginPath();
    ctx.moveTo(i * CELL, 0);
    ctx.lineTo(i * CELL, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * CELL);
    ctx.lineTo(canvas.width, i * CELL);
    ctx.stroke();
  }

  // Draw food with glow
  ctx.shadowColor = COLORS.foodGlow;
  ctx.shadowBlur = 12;
  ctx.fillStyle = COLORS.food;
  ctx.beginPath();
  const fc = food.x * CELL + CELL / 2;
  const fr = food.y * CELL + CELL / 2;
  ctx.arc(fc, fr, CELL / 2 - 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Draw snake
  snake.forEach((seg, i) => {
    ctx.fillStyle = i === 0 ? COLORS.snakeHead : COLORS.snakeBody;
    const padding = i === 0 ? 1 : 2;
    ctx.beginPath();
    ctx.roundRect(
      seg.x * CELL + padding,
      seg.y * CELL + padding,
      CELL - padding * 2,
      CELL - padding * 2,
      i === 0 ? 4 : 3
    );
    ctx.fill();

    // Eyes on head
    if (i === 0) {
      ctx.fillStyle = '#1a1a2e';
      const eyeSize = CELL / 8;
      const offsets = getEyeOffsets(direction);
      offsets.forEach(([ex, ey]) => {
        ctx.beginPath();
        ctx.arc(seg.x * CELL + ex, seg.y * CELL + ey, eyeSize, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  });
}

function getEyeOffsets(dir) {
  const c = CELL;
  if (dir.x === 1)  return [[c * 0.7, c * 0.3], [c * 0.7, c * 0.7]];
  if (dir.x === -1) return [[c * 0.3, c * 0.3], [c * 0.3, c * 0.7]];
  if (dir.y === -1) return [[c * 0.3, c * 0.3], [c * 0.7, c * 0.3]];
  return [[c * 0.3, c * 0.7], [c * 0.7, c * 0.7]];
}

function gameOver() {
  gameRunning = false;
  clearInterval(gameLoop);
  overlayTitle.textContent = 'Game Over';
  overlayMessage.textContent = 'Your score:';
  finalScoreEl.textContent = score;
  startBtn.textContent = 'Play Again';
  overlay.classList.remove('hidden');
}

function startGame() {
  overlay.classList.add('hidden');
  clearInterval(gameLoop);
  init();
  draw();
  const speed = 150;
  gameLoop = setInterval(update, speed);
}

startBtn.addEventListener('click', startGame);

document.addEventListener('keydown', e => {
  switch (e.key) {
    case 'ArrowUp':
    case 'w':
    case 'W':
      if (direction.y !== 1) nextDirection = { x: 0, y: -1 };
      break;
    case 'ArrowDown':
    case 's':
    case 'S':
      if (direction.y !== -1) nextDirection = { x: 0, y: 1 };
      break;
    case 'ArrowLeft':
    case 'a':
    case 'A':
      if (direction.x !== 1) nextDirection = { x: -1, y: 0 };
      break;
    case 'ArrowRight':
    case 'd':
    case 'D':
      if (direction.x !== -1) nextDirection = { x: 1, y: 0 };
      break;
  }
});

// Initial draw (static, before game starts)
init();
draw();
