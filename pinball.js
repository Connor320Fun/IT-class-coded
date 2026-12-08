const pinballCanvas = document.getElementById('pinballCanvas');
const pinballContext = pinballCanvas.getContext('2d');
const pinballScoreEl = document.getElementById('pinballScore');
const pinballLivesEl = document.getElementById('pinballLives');
const pinballStatusEl = document.getElementById('pinballStatus');
const pinballLaunchBtn = document.getElementById('pinballLaunch');
const pinballNewBtn = document.getElementById('pinballNew');
const pinballFlippers = { left: false, right: false };
const pinballBumpers = [{ x: 120, y: 145 }, { x: 240, y: 145 }, { x: 180, y: 235 }];
let pinballBall = { x: 318, y: 500, vx: 0, vy: 0, active: false };
let pinballScore = 0;
let pinballLives = 3;
let pinballGameOver = false;

function pinballServe() {
  if (pinballGameOver) return;
  if (pinballBall.active) return;
  pinballBall = { x: 318, y: 500, vx: -4.5, vy: -8.5, active: true };
  pinballStatusEl.textContent = 'Keep the ball in play!';
  pinballLaunchBtn.textContent = 'Ball in play';
}

function pinballPointSegmentDistance(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const length = dx * dx + dy * dy;
  const t = length ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / length)) : 0;
  return { distance: Math.hypot(px - ax - t * dx, py - ay - t * dy), dx, dy };
}

function pinballUpdate() {
  const ball = pinballBall;
  if (ball.active) {
    ball.vy = Math.min(ball.vy + 0.13, 9);
    ball.x += ball.vx;
    ball.y += ball.vy;
    if (ball.x < 16 || ball.x > 344) {
      ball.x = Math.max(16, Math.min(344, ball.x));
      ball.vx *= -0.82;
    }
    if (ball.y < 18) { ball.y = 18; ball.vy = Math.abs(ball.vy) * 0.82; }

    pinballBumpers.forEach(bumper => {
      const dx = ball.x - bumper.x;
      const dy = ball.y - bumper.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 28) {
        const normalX = dx / (distance || 1);
        const normalY = dy / (distance || 1);
        const speed = ball.vx * normalX + ball.vy * normalY;
        if (speed < 0) {
          ball.vx -= 1.8 * speed * normalX;
          ball.vy -= 1.8 * speed * normalY;
          ball.x = bumper.x + normalX * 28;
          ball.y = bumper.y + normalY * 28;
          pinballScore += 100;
          pinballScoreEl.textContent = String(pinballScore);
        }
      }
    });

    [[pinballFlippers.left, 105, 492, pinballFlippers.left ? 184 : 172, pinballFlippers.left ? 474 : 503],
      [pinballFlippers.right, 255, 492, pinballFlippers.right ? 176 : 188, pinballFlippers.right ? 474 : 503]]
      .forEach(([active, ax, ay, bx, by]) => {
        const hit = pinballPointSegmentDistance(ball.x, ball.y, ax, ay, bx, by);
        if (active && hit.distance < 14 && ball.vy > 0) {
          ball.vy = -Math.max(6, Math.abs(ball.vy) + 3);
          ball.vx += ax < 180 ? 2 : -2;
          ball.y -= 8;
          pinballScore += 10;
          pinballScoreEl.textContent = String(pinballScore);
        }
      });

    if (ball.y > 572) {
      pinballLives--;
      pinballLivesEl.textContent = String(pinballLives);
      ball.active = false;
      if (pinballLives === 0) {
        pinballGameOver = true;
        pinballStatusEl.textContent = `Game over! Final score: ${pinballScore}.`;
        pinballLaunchBtn.textContent = 'Game over';
      } else {
        pinballStatusEl.textContent = 'Ball lost. Press Launch for your next ball.';
        pinballLaunchBtn.textContent = 'Launch ball';
      }
    }
  }
}

function pinballDraw() {
  const context = pinballContext;
  context.clearRect(0, 0, 360, 560);
  const gradient = context.createLinearGradient(0, 0, 360, 560);
  gradient.addColorStop(0, '#172554');
  gradient.addColorStop(1, '#111827');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 360, 560);
  context.strokeStyle = '#818cf8';
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(15, 20); context.lineTo(15, 505); context.lineTo(70, 555);
  context.moveTo(345, 20); context.lineTo(345, 505); context.lineTo(290, 555);
  context.stroke();
  context.fillStyle = '#475569';
  context.fillRect(300, 30, 43, 490);
  context.fillStyle = '#0b1220';
  context.fillRect(304, 34, 35, 482);
  pinballBumpers.forEach((bumper, index) => {
    context.beginPath();
    context.fillStyle = index === 1 ? '#f472b6' : '#facc15';
    context.shadowColor = context.fillStyle;
    context.shadowBlur = 18;
    context.arc(bumper.x, bumper.y, 22, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;
    context.beginPath();
    context.strokeStyle = '#fff7ed';
    context.lineWidth = 3;
    context.arc(bumper.x, bumper.y, 12, 0, Math.PI * 2);
    context.stroke();
  });
  context.lineCap = 'round';
  context.lineWidth = 12;
  context.strokeStyle = pinballFlippers.left ? '#facc15' : '#a5b4fc';
  context.beginPath(); context.moveTo(105, 492); context.lineTo(pinballFlippers.left ? 184 : 172, pinballFlippers.left ? 474 : 503); context.stroke();
  context.strokeStyle = pinballFlippers.right ? '#facc15' : '#a5b4fc';
  context.beginPath(); context.moveTo(255, 492); context.lineTo(pinballFlippers.right ? 176 : 188, pinballFlippers.right ? 474 : 503); context.stroke();
  if (!pinballBall.active && !pinballGameOver) {
    context.fillStyle = '#38bdf8';
    context.beginPath(); context.arc(318, 500, 7, 0, Math.PI * 2); context.fill();
  } else if (pinballBall.active) {
    context.fillStyle = '#f8fafc';
    context.shadowColor = '#7dd3fc';
    context.shadowBlur = 12;
    context.beginPath(); context.arc(pinballBall.x, pinballBall.y, 7, 0, Math.PI * 2); context.fill();
    context.shadowBlur = 0;
  }
}

function pinballFrame() {
  pinballUpdate();
  pinballDraw();
  requestAnimationFrame(pinballFrame);
}

function setPinballFlipper(side, active) {
  pinballFlippers[side] = active;
}

function startPinball() {
  pinballBall = { x: 318, y: 500, vx: 0, vy: 0, active: false };
  pinballFlippers.left = false;
  pinballFlippers.right = false;
  pinballScore = 0;
  pinballLives = 3;
  pinballGameOver = false;
  pinballScoreEl.textContent = '0';
  pinballLivesEl.textContent = '3';
  pinballStatusEl.textContent = 'Press Launch to serve your first ball.';
  pinballLaunchBtn.textContent = 'Launch ball';
}

function bindPinballFlipper(side) {
  const button = document.getElementById(side === 'left' ? 'pinballLeft' : 'pinballRight');
  button.addEventListener('pointerdown', event => {
    button.setPointerCapture(event.pointerId);
    setPinballFlipper(side, true);
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type =>
    button.addEventListener(type, () => setPinballFlipper(side, false)));
}

bindPinballFlipper('left');
bindPinballFlipper('right');
pinballLaunchBtn.addEventListener('click', pinballServe);
pinballNewBtn.addEventListener('click', startPinball);
document.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') { event.preventDefault(); setPinballFlipper('left', true); }
  if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') { event.preventDefault(); setPinballFlipper('right', true); }
  if (event.code === 'Space') { event.preventDefault(); pinballServe(); }
});
document.addEventListener('keyup', event => {
  if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') setPinballFlipper('left', false);
  if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') setPinballFlipper('right', false);
});
window.addEventListener('blur', () => {
  pinballFlippers.left = false;
  pinballFlippers.right = false;
});

pinballFrame();
