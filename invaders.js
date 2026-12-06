const invadersCanvas = document.getElementById('invadersCanvas');
const invadersContext = invadersCanvas.getContext('2d');
const invadersScoreEl = document.getElementById('invadersScore');
const invadersLivesEl = document.getElementById('invadersLives');
const invadersWaveEl = document.getElementById('invadersWave');
const invadersStatus = document.getElementById('invadersStatus');
const invadersStartBtn = document.getElementById('invadersStart');
let invaders = [];
let invaderBullets = [];
let invaderShipX = invadersCanvas.width / 2;
let invaderDirection = 1;
let invaderMoveSpeed = 1.4;
let invaderScore = 0;
let invaderLives = 3;
let invaderWave = 1;
let invaderRunning = false;
let invaderTimer = null;
let invaderLeftHeld = false;
let invaderRightHeld = false;
let invaderLastShot = 0;

function createInvaders() {
  invaders = [];
  for (let row = 0; row < 4; row++) {
    for (let column = 0; column < 8; column++) {
      invaders.push({ x: 40 + column * 44, y: 58 + row * 32, alive: true });
    }
  }
  invaderDirection = 1;
}

function drawInvaders() {
  const ctx = invadersContext;
  ctx.clearRect(0, 0, invadersCanvas.width, invadersCanvas.height);
  ctx.fillStyle = '#080e19';
  ctx.fillRect(0, 0, invadersCanvas.width, invadersCanvas.height);

  invaders.forEach((invader, index) => {
    if (!invader.alive) return;
    ctx.fillStyle = ['#6ee7b7', '#67e8f9', '#a5b4fc', '#f9a8d4'][Math.floor(index / 8)];
    ctx.fillRect(invader.x + 3, invader.y, 18, 12);
    ctx.fillRect(invader.x, invader.y + 4, 24, 10);
    ctx.fillRect(invader.x + 2, invader.y + 14, 5, 4);
    ctx.fillRect(invader.x + 17, invader.y + 14, 5, 4);
    ctx.fillStyle = '#081227';
    ctx.fillRect(invader.x + 6, invader.y + 5, 3, 3);
    ctx.fillRect(invader.x + 15, invader.y + 5, 3, 3);
  });

  ctx.fillStyle = '#f8fafc';
  invaderBullets.forEach(bullet => ctx.fillRect(bullet.x - 2, bullet.y - 8, 4, 12));
  ctx.fillStyle = '#60a5fa';
  ctx.beginPath();
  ctx.moveTo(invaderShipX, 462);
  ctx.lineTo(invaderShipX - 18, 490);
  ctx.lineTo(invaderShipX + 18, 490);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(invaderShipX - 3, 454, 6, 12);
}

function updateInvadersStats() {
  invadersScoreEl.textContent = String(invaderScore);
  invadersLivesEl.textContent = String(invaderLives);
  invadersWaveEl.textContent = String(invaderWave);
}

function endInvadersGame(message) {
  invaderRunning = false;
  window.clearInterval(invaderTimer);
  invadersStatus.textContent = message;
  invadersStartBtn.textContent = 'Play again';
  drawInvaders();
}

function stepInvaders() {
  if (!invaderRunning) return;
  if (invaderLeftHeld) invaderShipX = Math.max(20, invaderShipX - 6);
  if (invaderRightHeld) invaderShipX = Math.min(invadersCanvas.width - 20, invaderShipX + 6);

  let edgeReached = false;
  const livingInvaders = invaders.filter(invader => invader.alive);
  livingInvaders.forEach(invader => {
    invader.x += invaderDirection * invaderMoveSpeed;
    if (invader.x < 8 || invader.x + 24 > invadersCanvas.width - 8) edgeReached = true;
  });
  if (edgeReached) {
    invaderDirection *= -1;
    livingInvaders.forEach(invader => { invader.y += 14; });
  }

  invaderBullets = invaderBullets.filter(bullet => bullet.y > 0);
  invaderBullets.forEach(bullet => { bullet.y -= 9; });
  invaderBullets.forEach(bullet => {
    const target = livingInvaders.find(invader =>
      invader.alive && bullet.x >= invader.x && bullet.x <= invader.x + 24 &&
      bullet.y >= invader.y && bullet.y <= invader.y + 18
    );
    if (target) {
      target.alive = false;
      bullet.y = -20;
      invaderScore += 10;
    }
  });
  invaderBullets = invaderBullets.filter(bullet => bullet.y > 0);

  const remainingInvaders = invaders.filter(invader => invader.alive);
  if (remainingInvaders.some(invader => invader.y + 18 >= 450)) {
    invaderLives--;
    if (invaderLives <= 0) {
      updateInvadersStats();
      endInvadersGame(`Game over! Final score: ${invaderScore}.`);
      return;
    }
    createInvaders();
    invadersStatus.textContent = 'The formation reached the bottom. Keep going!';
  }

  if (!invaders.some(invader => invader.alive)) {
    invaderWave++;
    invaderMoveSpeed = Math.min(3.2, 1.4 + (invaderWave - 1) * 0.25);
    createInvaders();
    invadersStatus.textContent = `Wave ${invaderWave}! Keep firing.`;
  }
  updateInvadersStats();
  drawInvaders();
}

function fireInvaderShot() {
  const now = Date.now();
  if (!invaderRunning || now - invaderLastShot < 260) return;
  invaderLastShot = now;
  invaderBullets.push({ x: invaderShipX, y: 452 });
}

function startInvadersGame() {
  window.clearInterval(invaderTimer);
  invaderScore = 0;
  invaderLives = 3;
  invaderWave = 1;
  invaderMoveSpeed = 1.4;
  invaderShipX = invadersCanvas.width / 2;
  invaderBullets = [];
  createInvaders();
  invaderRunning = true;
  invaderLeftHeld = false;
  invaderRightHeld = false;
  invadersStatus.textContent = 'Use ← → to move and Space or Fire to shoot.';
  invadersStartBtn.textContent = 'Restart game';
  updateInvadersStats();
  drawInvaders();
  invaderTimer = window.setInterval(stepInvaders, 45);
}

function setInvaderControl(control, pressed) {
  if (control === 'left') invaderLeftHeld = pressed;
  else if (control === 'right') invaderRightHeld = pressed;
}

document.querySelectorAll('[data-invaders-control]').forEach(button => {
  const control = button.dataset.invadersControl;
  if (control === 'fire') {
    button.addEventListener('click', fireInvaderShot);
    return;
  }
  button.addEventListener('click', () => {
    invaderShipX = Math.max(20, Math.min(invadersCanvas.width - 20,
      invaderShipX + (control === 'left' ? -32 : 32)));
    drawInvaders();
  });
  button.addEventListener('pointerdown', event => {
    event.preventDefault();
    setInvaderControl(control, true);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(eventName => {
    button.addEventListener(eventName, () => setInvaderControl(control, false));
  });
});

invadersCanvas.addEventListener('pointermove', event => {
  if (event.pointerType === 'mouse' || event.buttons) {
    const bounds = invadersCanvas.getBoundingClientRect();
    invaderShipX = Math.max(20, Math.min(invadersCanvas.width - 20,
      ((event.clientX - bounds.left) / bounds.width) * invadersCanvas.width));
    drawInvaders();
  }
});
invadersCanvas.addEventListener('pointerdown', fireInvaderShot);
invadersStartBtn.addEventListener('click', startInvadersGame);
document.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === ' ') event.preventDefault();
  if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') invaderLeftHeld = true;
  else if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') invaderRightHeld = true;
  else if (event.key === ' ' || event.key.toLowerCase() === 'x') fireInvaderShot();
});
document.addEventListener('keyup', event => {
  if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') invaderLeftHeld = false;
  else if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') invaderRightHeld = false;
});
window.addEventListener('blur', () => {
  invaderLeftHeld = false;
  invaderRightHeld = false;
});

createInvaders();
updateInvadersStats();
drawInvaders();
