const breakoutCanvas = document.getElementById('breakoutCanvas');
const breakoutContext = breakoutCanvas.getContext('2d');
const breakoutScoreEl = document.getElementById('breakoutScore');
const breakoutLivesEl = document.getElementById('breakoutLives');
const breakoutBestEl = document.getElementById('breakoutBest');
const breakoutStatus = document.getElementById('breakoutStatus');
const breakoutLaunchBtn = document.getElementById('breakoutLaunch');
const breakoutBestKey = 'arcade_breakout_best';
const breakoutWidth = breakoutCanvas.width;
const breakoutHeight = breakoutCanvas.height;
const breakoutPaddle = { width: 82, height: 12, x: (breakoutWidth - 82) / 2, y: breakoutHeight - 28, speed: 360 };
const breakoutBall = { x: breakoutWidth / 2, y: breakoutPaddle.y - 9, radius: 7, vx: 180, vy: -220 };
const breakoutRows = 5;
const breakoutColumns = 8;
const breakoutBricks = [];
let breakoutScore = 0;
let breakoutLives = 3;
let breakoutRunning = false;
let breakoutGameOver = false;
let breakoutLastFrame = 0;
let breakoutFrameId = null;
let breakoutKeys = new Set();

function resetBreakoutBall() {
  breakoutBall.x = breakoutPaddle.x + breakoutPaddle.width / 2;
  breakoutBall.y = breakoutPaddle.y - breakoutBall.radius - 1;
  const direction = Math.random() < 0.5 ? -1 : 1;
  breakoutBall.vx = direction * (160 + Math.random() * 45);
  breakoutBall.vy = -230;
}

function createBreakoutBricks() {
  breakoutBricks.length = 0;
  for (let row = 0; row < breakoutRows; row++) {
    for (let column = 0; column < breakoutColumns; column++) {
      breakoutBricks.push({
        x: 16 + column * 57,
        y: 30 + row * 25,
        width: 51,
        height: 18,
        color: ['#f472b6','#a78bfa','#60a5fa','#34d399','#fbbf24'][row],
        alive: true
      });
    }
  }
}

function drawBreakout() {
  breakoutContext.clearRect(0, 0, breakoutWidth, breakoutHeight);
  breakoutContext.fillStyle = '#080e19';
  breakoutContext.fillRect(0, 0, breakoutWidth, breakoutHeight);
  breakoutBricks.forEach(brick => {
    if (!brick.alive) return;
    breakoutContext.fillStyle = brick.color;
    breakoutContext.beginPath();
    breakoutContext.roundRect(brick.x, brick.y, brick.width, brick.height, 5);
    breakoutContext.fill();
  });
  breakoutContext.fillStyle = '#e0e7ff';
  breakoutContext.beginPath();
  breakoutContext.roundRect(breakoutPaddle.x, breakoutPaddle.y, breakoutPaddle.width, breakoutPaddle.height, 7);
  breakoutContext.fill();
  breakoutContext.fillStyle = '#f8fafc';
  breakoutContext.beginPath();
  breakoutContext.arc(breakoutBall.x, breakoutBall.y, breakoutBall.radius, 0, Math.PI * 2);
  breakoutContext.fill();
}

function updateBreakoutUI() {
  breakoutScoreEl.textContent = String(breakoutScore);
  breakoutLivesEl.textContent = String(breakoutLives);
  breakoutBestEl.textContent = localStorage.getItem(breakoutBestKey) || '0';
}

function endBreakoutGame(won) {
  breakoutRunning = false;
  breakoutGameOver = true;
  breakoutLaunchBtn.textContent = 'Play again';
  breakoutStatus.textContent = won ? `All bricks cleared! Final score: ${breakoutScore}.` : `Game over. Final score: ${breakoutScore}.`;
  const best = Number(localStorage.getItem(breakoutBestKey)) || 0;
  if (breakoutScore > best) localStorage.setItem(breakoutBestKey, String(breakoutScore));
  updateBreakoutUI();
  drawBreakout();
}

function resetBreakoutGame() {
  breakoutScore = 0;
  breakoutLives = 3;
  breakoutRunning = false;
  breakoutGameOver = false;
  breakoutPaddle.x = (breakoutWidth - breakoutPaddle.width) / 2;
  createBreakoutBricks();
  resetBreakoutBall();
  breakoutLaunchBtn.textContent = 'Launch';
  breakoutStatus.textContent = 'Press Launch to begin. Move with ← → or A and D.';
  updateBreakoutUI();
  drawBreakout();
}

function launchBreakoutBall() {
  if (breakoutGameOver) resetBreakoutGame();
  if (breakoutRunning) return;
  breakoutRunning = true;
  breakoutLastFrame = performance.now();
  breakoutStatus.textContent = 'Keep the ball in play!';
  breakoutLaunchBtn.textContent = 'Ball in play';
  if (breakoutFrameId === null) breakoutFrameId = requestAnimationFrame(breakoutLoop);
}

function moveBreakoutPaddle(direction, amount = 36) {
  breakoutPaddle.x = Math.max(0, Math.min(breakoutWidth - breakoutPaddle.width, breakoutPaddle.x + direction * amount));
  if (!breakoutRunning) resetBreakoutBall();
  drawBreakout();
}

function breakoutLoop(timestamp) {
  breakoutFrameId = null;
  const delta = Math.min((timestamp - breakoutLastFrame) / 1000, 0.04);
  breakoutLastFrame = timestamp;

  if (breakoutRunning) {
    if (breakoutKeys.has('ArrowLeft') || breakoutKeys.has('a')) breakoutPaddle.x -= breakoutPaddle.speed * delta;
    if (breakoutKeys.has('ArrowRight') || breakoutKeys.has('d')) breakoutPaddle.x += breakoutPaddle.speed * delta;
    breakoutPaddle.x = Math.max(0, Math.min(breakoutWidth - breakoutPaddle.width, breakoutPaddle.x));

    breakoutBall.x += breakoutBall.vx * delta;
    breakoutBall.y += breakoutBall.vy * delta;
    if (breakoutBall.x - breakoutBall.radius <= 0 || breakoutBall.x + breakoutBall.radius >= breakoutWidth) {
      breakoutBall.vx *= -1;
      breakoutBall.x = Math.max(breakoutBall.radius, Math.min(breakoutWidth - breakoutBall.radius, breakoutBall.x));
    }
    if (breakoutBall.y - breakoutBall.radius <= 0) {
      breakoutBall.vy = Math.abs(breakoutBall.vy);
      breakoutBall.y = breakoutBall.radius;
    }
    if (breakoutBall.vy > 0 &&
        breakoutBall.y + breakoutBall.radius >= breakoutPaddle.y &&
        breakoutBall.y - breakoutBall.radius <= breakoutPaddle.y + breakoutPaddle.height &&
        breakoutBall.x >= breakoutPaddle.x - breakoutBall.radius &&
        breakoutBall.x <= breakoutPaddle.x + breakoutPaddle.width + breakoutBall.radius) {
      const offset = (breakoutBall.x - (breakoutPaddle.x + breakoutPaddle.width / 2)) / (breakoutPaddle.width / 2);
      breakoutBall.vx = offset * 280;
      breakoutBall.vy = -Math.max(190, Math.abs(breakoutBall.vy));
      breakoutBall.y = breakoutPaddle.y - breakoutBall.radius;
    }

    const brick = breakoutBricks.find(item => item.alive &&
      breakoutBall.x + breakoutBall.radius >= item.x &&
      breakoutBall.x - breakoutBall.radius <= item.x + item.width &&
      breakoutBall.y + breakoutBall.radius >= item.y &&
      breakoutBall.y - breakoutBall.radius <= item.y + item.height);
    if (brick) {
      brick.alive = false;
      breakoutScore += 10;
      breakoutBall.vy *= -1;
      updateBreakoutUI();
      if (breakoutBricks.every(item => !item.alive)) {
        endBreakoutGame(true);
        return;
      }
    }

    if (breakoutBall.y - breakoutBall.radius > breakoutHeight) {
      breakoutLives--;
      if (breakoutLives <= 0) {
        endBreakoutGame(false);
        return;
      }
      breakoutRunning = false;
      resetBreakoutBall();
      breakoutLaunchBtn.textContent = 'Launch';
      breakoutStatus.textContent = `Ball lost. ${breakoutLives} ${breakoutLives === 1 ? 'life' : 'lives'} left.`;
      updateBreakoutUI();
    }
  }

  drawBreakout();
  breakoutFrameId = requestAnimationFrame(breakoutLoop);
}

breakoutLaunchBtn.addEventListener('click', launchBreakoutBall);
document.getElementById('breakoutNewGame').addEventListener('click', resetBreakoutGame);
document.querySelectorAll('[data-breakout-move]').forEach(button => {
  button.addEventListener('click', () => moveBreakoutPaddle(button.dataset.breakoutMove === 'left' ? -1 : 1));
});
breakoutCanvas.addEventListener('pointermove', event => {
  const rect = breakoutCanvas.getBoundingClientRect();
  const scale = breakoutWidth / rect.width;
  breakoutPaddle.x = Math.max(0, Math.min(breakoutWidth - breakoutPaddle.width, (event.clientX - rect.left) * scale - breakoutPaddle.width / 2));
  if (!breakoutRunning) resetBreakoutBall();
  drawBreakout();
});
breakoutCanvas.addEventListener('pointerdown', launchBreakoutBall);
document.addEventListener('keydown', event => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (['ArrowLeft','ArrowRight',' '].includes(event.key)) event.preventDefault();
  if (key === ' ' && !breakoutRunning) launchBreakoutBall();
  else breakoutKeys.add(key);
});
document.addEventListener('keyup', event => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  breakoutKeys.delete(key);
});
window.addEventListener('blur', () => breakoutKeys.clear());

resetBreakoutGame();
