const flappyCanvas = document.getElementById('flappyCanvas');
const flappyContext = flappyCanvas.getContext('2d');
const flappyScoreEl = document.getElementById('flappyScore');
const flappyBestEl = document.getElementById('flappyBest');
const flappyStatus = document.getElementById('flappyStatus');
const flappyStartBtn = document.getElementById('flappyStart');
const flappyBestKey = 'arcade_flappy_best';
const flappyWidth = flappyCanvas.width;
const flappyHeight = flappyCanvas.height;
const flappyBird = { x: 82, y: 245, radius: 13, velocity: 0 };
const flappyGravity = 1250;
const flappyLift = -390;
const flappyPipeWidth = 62;
const flappyPipeGap = 145;
let flappyPipes = [];
let flappyScore = 0;
let flappyState = 'idle';
let flappyLastFrame = 0;
let flappyFrameId = null;

function resetFlappyGame() {
  flappyBird.y = flappyHeight / 2;
  flappyBird.velocity = 0;
  flappyPipes = [{ x: flappyWidth + 40, center: 230, passed: false }];
  flappyScore = 0;
  flappyState = 'idle';
  flappyScoreEl.textContent = '0';
  flappyBestEl.textContent = localStorage.getItem(flappyBestKey) || '0';
  flappyStatus.textContent = 'Press Start or tap the game to flap.';
  flappyStartBtn.textContent = 'Start game';
  drawFlappyGame();
}

function startFlappyGame() {
  resetFlappyGame();
  flappyState = 'playing';
  flappyBird.velocity = flappyLift;
  flappyStatus.textContent = 'Tap, click, or press Space to flap.';
  flappyStartBtn.textContent = 'Flap!';
  flappyLastFrame = performance.now();
  if (flappyFrameId === null) flappyFrameId = requestAnimationFrame(flappyLoop);
}

function flapBird() {
  if (flappyState === 'idle' || flappyState === 'over') {
    startFlappyGame();
    return;
  }
  flappyBird.velocity = flappyLift;
}

function finishFlappyGame() {
  if (flappyState !== 'playing') return;
  flappyState = 'over';
  flappyStartBtn.textContent = 'Play again';
  flappyStatus.textContent = `Game over. You passed ${flappyScore} ${flappyScore === 1 ? 'pipe' : 'pipes'}.`;
  const best = Number(localStorage.getItem(flappyBestKey)) || 0;
  if (flappyScore > best) localStorage.setItem(flappyBestKey, String(flappyScore));
  flappyBestEl.textContent = String(Math.max(best, flappyScore));
}

function flappyHitsPipe(pipe) {
  const birdLeft = flappyBird.x - flappyBird.radius;
  const birdRight = flappyBird.x + flappyBird.radius;
  const birdTop = flappyBird.y - flappyBird.radius;
  const birdBottom = flappyBird.y + flappyBird.radius;
  if (birdRight < pipe.x || birdLeft > pipe.x + flappyPipeWidth) return false;
  const gapTop = pipe.center - flappyPipeGap / 2;
  const gapBottom = pipe.center + flappyPipeGap / 2;
  return birdTop < gapTop || birdBottom > gapBottom;
}

function updateFlappyGame(delta) {
  if (flappyState !== 'playing') return;
  flappyBird.velocity += flappyGravity * delta;
  flappyBird.y += flappyBird.velocity * delta;

  flappyPipes.forEach(pipe => {
    pipe.x -= 155 * delta;
    if (!pipe.passed && pipe.x + flappyPipeWidth < flappyBird.x) {
      pipe.passed = true;
      flappyScore++;
      flappyScoreEl.textContent = String(flappyScore);
    }
    if (flappyHitsPipe(pipe)) finishFlappyGame();
  });
  flappyPipes = flappyPipes.filter(pipe => pipe.x + flappyPipeWidth > -10);
  if (!flappyPipes.length || flappyPipes[flappyPipes.length - 1].x < flappyWidth - 190) {
    flappyPipes.push({
      x: flappyWidth + 10,
      center: 115 + Math.random() * (flappyHeight - 230),
      passed: false
    });
  }
  if (flappyBird.y - flappyBird.radius < 0 || flappyBird.y + flappyBird.radius > flappyHeight) {
    finishFlappyGame();
  }
}

function drawFlappyGame() {
  flappyContext.clearRect(0, 0, flappyWidth, flappyHeight);
  const sky = flappyContext.createLinearGradient(0, 0, 0, flappyHeight);
  sky.addColorStop(0, '#38bdf8');
  sky.addColorStop(1, '#dbeafe');
  flappyContext.fillStyle = sky;
  flappyContext.fillRect(0, 0, flappyWidth, flappyHeight);

  flappyPipes.forEach(pipe => {
    const gapTop = pipe.center - flappyPipeGap / 2;
    const gapBottom = pipe.center + flappyPipeGap / 2;
    flappyContext.fillStyle = '#16a34a';
    flappyContext.fillRect(pipe.x, 0, flappyPipeWidth, gapTop);
    flappyContext.fillRect(pipe.x, gapBottom, flappyPipeWidth, flappyHeight - gapBottom);
    flappyContext.fillStyle = '#15803d';
    flappyContext.fillRect(pipe.x - 4, gapTop - 14, flappyPipeWidth + 8, 14);
    flappyContext.fillRect(pipe.x - 4, gapBottom, flappyPipeWidth + 8, 14);
  });

  flappyContext.fillStyle = '#facc15';
  flappyContext.beginPath();
  flappyContext.arc(flappyBird.x, flappyBird.y, flappyBird.radius, 0, Math.PI * 2);
  flappyContext.fill();
  flappyContext.strokeStyle = '#92400e';
  flappyContext.lineWidth = 2;
  flappyContext.stroke();
  flappyContext.fillStyle = '#111827';
  flappyContext.beginPath();
  flappyContext.arc(flappyBird.x + 5, flappyBird.y - 4, 2.5, 0, Math.PI * 2);
  flappyContext.fill();
  flappyContext.fillStyle = '#f97316';
  flappyContext.beginPath();
  flappyContext.moveTo(flappyBird.x + 10, flappyBird.y + 1);
  flappyContext.lineTo(flappyBird.x + 21, flappyBird.y + 5);
  flappyContext.lineTo(flappyBird.x + 10, flappyBird.y + 8);
  flappyContext.fill();
  flappyContext.fillStyle = '#65a30d';
  flappyContext.fillRect(0, flappyHeight - 10, flappyWidth, 10);
}

function flappyLoop(timestamp) {
  flappyFrameId = null;
  const delta = Math.min((timestamp - flappyLastFrame) / 1000, 0.04);
  flappyLastFrame = timestamp;
  updateFlappyGame(delta);
  drawFlappyGame();
  flappyFrameId = requestAnimationFrame(flappyLoop);
}

flappyStartBtn.addEventListener('click', flapBird);
flappyCanvas.addEventListener('pointerdown', flapBird);
document.addEventListener('keydown', event => {
  if (event.code === 'Space' || event.key === 'ArrowUp') {
    event.preventDefault();
    flapBird();
  }
});

resetFlappyGame();
