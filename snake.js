const SN_SIZE = 16;
const snBoardEl = document.getElementById('snBoard');
const snStatus = document.getElementById('snStatus');
const snNewGameBtn = document.getElementById('snNewGame');
const snDifficultyEl = document.getElementById('snDifficulty');
const snPlayerScoreEl = document.getElementById('snPlayerScore');
const snAiScoreEl = document.getElementById('snAiScore');

let snPlayerSnake = [{x:8,y:8}];
let snPlayerFood = {x:10,y:10};
let snPlayerDir = 'right';
let snPlayerNextDir = 'right';
let snAiSnake = [{x:5,y:5}];
let snAiFood = {x:3,y:3};
let snAiDir = 'left';
let snPlayerScore = 0;
let snAiScore = 0;
let snGameOver = false;
let snLogs = JSON.parse(localStorage.getItem('sn_admin_logs')||'[]');
let snGameRunning = false;
let snUpdateTimer = null;

function renderSn() {
  snBoardEl.innerHTML='';
  for(let y=0;y<SN_SIZE;y++) {
    for(let x=0;x<SN_SIZE;x++) {
      const cell = document.createElement('div');
      cell.className='sn-cell';
      let isPlayer = snPlayerSnake.some(s=>s.x===x && s.y===y);
      let isAi = snAiSnake.some(s=>s.x===x && s.y===y);
      if(isPlayer) cell.style.background = '#10b981';
      else if(isAi) cell.style.background = '#f59e0b';
      else if(snPlayerFood.x===x && snPlayerFood.y===y) cell.style.background = '#ef4444';
      else if(snAiFood.x===x && snAiFood.y===y) cell.style.background = '#f97316';
      else cell.style.background = '#0f172a';
      snBoardEl.appendChild(cell);
    }
  }
}

function snUpdateLoop() {
  // Always clear any pending timer so we don't get overlap from the previous game state.
  if (snUpdateTimer) {
    clearTimeout(snUpdateTimer);
    snUpdateTimer = null;
  }

  if (snGameOver) {
    snGameRunning = false;
    return;
  }

  snGameRunning = true;
  snPlayerDir = snPlayerNextDir;
  const head = snPlayerSnake[0];
  let newHead = {x: head.x, y: head.y};
  if (snPlayerDir === 'right') newHead.x++;
  if (snPlayerDir === 'left') newHead.x--;
  if (snPlayerDir === 'up') newHead.y--;
  if (snPlayerDir === 'down') newHead.y++;

  if (newHead.x < 0 || newHead.x >= SN_SIZE || newHead.y < 0 || newHead.y >= SN_SIZE || snPlayerSnake.some(s => s.x === newHead.x && s.y === newHead.y)) {
    snStatus.textContent = '💀 Game Over! Click New Game';
    snGameOver = true;
    snGameRunning = false;
    snAiScore++;
    snAiScoreEl.textContent = snAiScore;
    snLog('Player collided');
    renderSn();
    return;
  }

  snPlayerSnake.unshift(newHead);
  if (newHead.x === snPlayerFood.x && newHead.y === snPlayerFood.y) {
    snPlayerScore++;
    snPlayerScoreEl.textContent = snPlayerScore;
    snPlayerFood = {x: Math.floor(Math.random() * SN_SIZE), y: Math.floor(Math.random() * SN_SIZE)};
  } else {
    snPlayerSnake.pop();
  }

  snAiMove();
  renderSn();

  const interval = Math.max(50, Math.floor(200 / Math.max(1, parseInt(snDifficultyEl.value) || 1)));
  snUpdateTimer = setTimeout(snUpdateLoop, interval);
}

function snAiCanMove(dir) {
  const head = snAiSnake[0];
  let next = {x: head.x, y: head.y};
  if(dir==='right') next.x++;
  if(dir==='left') next.x--;
  if(dir==='up') next.y--;
  if(dir==='down') next.y++;
  if(next.x<0||next.x>=SN_SIZE||next.y<0||next.y>=SN_SIZE) return false;
  if(snAiSnake.some(s=>s.x===next.x&&s.y===next.y)) return false;
  return true;
}

function snAiChooseDir() {
  const head = snAiSnake[0];
  const dx = snAiFood.x - head.x;
  const dy = snAiFood.y - head.y;

  // Prefer axis that closes the greatest distance to the food first.
  const prefer = [];
  if (Math.abs(dx) >= Math.abs(dy)) {
    if (dx > 0) prefer.push('right');
    if (dx < 0) prefer.push('left');
    if (dy > 0) prefer.push('down');
    if (dy < 0) prefer.push('up');
  } else {
    if (dy > 0) prefer.push('down');
    if (dy < 0) prefer.push('up');
    if (dx > 0) prefer.push('right');
    if (dx < 0) prefer.push('left');
  }

  const all = [...new Set([...prefer, 'up', 'down', 'left', 'right'])];

  for (const d of all) {
    if (snAiCanMove(d)) return d;
  }

  // No safe move exists yet: keep current direction as fallback for detection in snAiMove.
  return null;
}

function snAiMove() {
  // choose safe direction each tick
  const nextDir = snAiChooseDir();
  if (!nextDir) {
    snLog('AI is stuck (no safe move), respawn');
    snAiSnake = [{x: Math.floor(Math.random() * SN_SIZE), y: Math.floor(Math.random() * SN_SIZE)}];
    snAiDir = 'left';
    return;
  }
  snAiDir = nextDir;
  const head = snAiSnake[0];
  let newHead = {x:head.x, y:head.y};
  if(snAiDir==='right') newHead.x++;
  if(snAiDir==='left') newHead.x--;
  if(snAiDir==='up') newHead.y--;
  if(snAiDir==='down') newHead.y++;

  if(newHead.x<0||newHead.x>=SN_SIZE||newHead.y<0||newHead.y>=SN_SIZE||snAiSnake.some(s=>s.x===newHead.x&&s.y===newHead.y)||snPlayerSnake.some(s=>s.x===newHead.x&&s.y===newHead.y)) {
    snPlayerScore++;
    snPlayerScoreEl.textContent=snPlayerScore;
    snLog('AI collided');
    // respawn AI after collision to keep game moving
    snAiSnake = [{x: Math.floor(Math.random()*SN_SIZE), y: Math.floor(Math.random()*SN_SIZE)}];
    snAiDir = 'left';
    return;
  }

  snAiSnake.unshift(newHead);
  if(newHead.x===snAiFood.x&&newHead.y===snAiFood.y) {
    snAiScore++;
    snAiScoreEl.textContent=snAiScore;
    snAiFood = {x:Math.floor(Math.random()*SN_SIZE), y:Math.floor(Math.random()*SN_SIZE)};
  } else snAiSnake.pop();
}

function snNew() {
  if (snUpdateTimer) {
    clearTimeout(snUpdateTimer);
    snUpdateTimer = null;
  }
  snPlayerSnake = [{x:8,y:8}];
  snPlayerFood = {x:10,y:10};
  snPlayerDir = 'right';
  snPlayerNextDir = 'right';
  snAiSnake = [{x:5,y:5}];
  snAiFood = {x:3,y:3};
  snAiDir = 'left';
  snGameOver = false;
  snGameRunning = true;
  snStatus.textContent = 'Use arrow keys, swipe, or the direction buttons to steer.';
  renderSn();

  // Start update loop immediately, and loop continues via setTimeout in snUpdateLoop.
  snUpdateLoop();
}

snNewGameBtn && snNewGameBtn.addEventListener('click', snNew);
function setSnakeDirection(direction) {
  if (snGameOver || !snGameRunning) return;
  if (direction === 'right' && snPlayerDir !== 'left') snPlayerNextDir = direction;
  if (direction === 'left' && snPlayerDir !== 'right') snPlayerNextDir = direction;
  if (direction === 'up' && snPlayerDir !== 'down') snPlayerNextDir = direction;
  if (direction === 'down' && snPlayerDir !== 'up') snPlayerNextDir = direction;
}

const snakeDirections = { ArrowRight: 'right', ArrowLeft: 'left', ArrowUp: 'up', ArrowDown: 'down' };
document.addEventListener('keydown', event => {
  const direction = snakeDirections[event.key];
  if (!direction || (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable="true"]'))) return;
  event.preventDefault();
  setSnakeDirection(direction);
});
document.querySelectorAll('[data-snake-direction]').forEach(button =>
  button.addEventListener('click', () => setSnakeDirection(button.dataset.snakeDirection)));

let snakePointerStart = null;
snBoardEl.addEventListener('pointerdown', event => {
  snakePointerStart = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
  snBoardEl.setPointerCapture(event.pointerId);
});
snBoardEl.addEventListener('pointerup', event => {
  if (!snakePointerStart || snakePointerStart.pointerId !== event.pointerId) return;
  const dx = event.clientX - snakePointerStart.x;
  const dy = event.clientY - snakePointerStart.y;
  snakePointerStart = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
  setSnakeDirection(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
});
['pointercancel', 'lostpointercapture'].forEach(type =>
  snBoardEl.addEventListener(type, () => { snakePointerStart = null; }));

// Admin Panel
const snAdminBtn = document.getElementById('snAdminBtn');
const snAdminPanel = document.getElementById('snAdminPanel');
const snAdminAuth = document.getElementById('snAdminAuth');
const snAdminPassword = document.getElementById('snAdminPassword');
const snAdminUnlock = document.getElementById('snAdminUnlock');
const snAdminContents = document.getElementById('snAdminContents');
const snAdminDifficulty = document.getElementById('snAdminDifficulty');
const snForcePlayerWinBtn = document.getElementById('snForcePlayerWin');
const snForceAiWinBtn = document.getElementById('snForceAiWin');
const snClearScoresBtn = document.getElementById('snClearScores');
const snResetGameBtn = document.getElementById('snResetGame');
const snResetLocalStorageBtn = document.getElementById('snResetLocalStorage');
const snAdminLogsEl = document.getElementById('snAdminLogs');
const snCloseAdminBtn = document.getElementById('snCloseAdmin');

function snUnlock(){ if(snAdminPassword.value==='0320'){ snAdminAuth.classList.add('hidden'); snAdminContents.classList.remove('hidden'); snLog('Admin unlocked'); } else { alert('Incorrect code'); snLog('Failed admin unlock attempt'); } }

snAdminBtn && snAdminBtn.addEventListener('click', ()=>{ snAdminPanel.classList.toggle('hidden'); if(!snAdminPanel.classList.contains('hidden')){ snAdminAuth.classList.remove('hidden'); snAdminContents.classList.add('hidden'); snAdminPassword.value=''; snRenderLogs(); } });
snAdminUnlock && snAdminUnlock.addEventListener('click', snUnlock);
snAdminDifficulty && snAdminDifficulty.addEventListener('change', ()=>{ snDifficultyEl.value = snAdminDifficulty.value; snLog(`Difficulty set to ${snAdminDifficulty.value}`); });
snForcePlayerWinBtn && snForcePlayerWinBtn.addEventListener('click', ()=>{ snGameOver=true; snPlayerScore+=10; snPlayerScoreEl.textContent=snPlayerScore; snStatus.textContent='🎉 You won!'; renderSn(); snLog('Forced player win'); });
snForceAiWinBtn && snForceAiWinBtn.addEventListener('click', ()=>{ snGameOver=true; snAiScore+=10; snAiScoreEl.textContent=snAiScore; snStatus.textContent='💀 AI won!'; renderSn(); snLog('Forced AI win'); });
snClearScoresBtn && snClearScoresBtn.addEventListener('click', ()=>{ snPlayerScore=0; snAiScore=0; snPlayerScoreEl.textContent=0; snAiScoreEl.textContent=0; localStorage.removeItem('sn_scores'); snLog('Cleared scores'); });
snResetGameBtn && snResetGameBtn.addEventListener('click', ()=>{ snNew(); snLog('Game reset'); });
snResetLocalStorageBtn && snResetLocalStorageBtn.addEventListener('click', ()=>{ localStorage.clear(); snLogs=[]; snSaveLogs(); snRenderLogs(); snLog('Reset localStorage'); });
snCloseAdminBtn && snCloseAdminBtn.addEventListener('click', ()=>{ snAdminPanel.classList.add('hidden'); snAdminAuth.classList.remove('hidden'); snAdminContents.classList.add('hidden'); snLog('Admin locked'); });

// Owner Panel
const snOwnerBtn = document.getElementById('snOwnerBtn');
const snOwnerPanel = document.getElementById('snOwnerPanel');
const snOwnerAuth = document.getElementById('snOwnerAuth');
const snOwnerPassword = document.getElementById('snOwnerPassword');
const snOwnerUnlock = document.getElementById('snOwnerUnlock');
const snOwnerContents = document.getElementById('snOwnerContents');
const snOwnerViewLSBtn = document.getElementById('snOwnerViewLS');
const snOwnerLocalStorageEl = document.getElementById('snOwnerLocalStorage');
const snOwnerKillSwitchBtn = document.getElementById('snOwnerKillSwitch');
const snOwnerCloseBtn = document.getElementById('snOwnerClose');
const snOwnerNewGameBtn = document.getElementById('snOwnerNewGame');
const snOwnerReloadBtn = document.getElementById('snOwnerReloadApp');
const snOwnerForcePlayerWinBtn2 = document.getElementById('snOwnerForcePlayerWin');
const snOwnerForceAiWinBtn2 = document.getElementById('snOwnerForceAiWin');
const snOwnerDifficultyEl = document.getElementById('snOwnerDifficulty');
const snOwnerApplyDiffBtn = document.getElementById('snOwnerApplyDifficulty');
const snOwnerViewStatsBtn = document.getElementById('snOwnerViewStats');
const snOwnerClearScoresBtn = document.getElementById('snOwnerClearScores');
const snOwnerClearLogsBtn = document.getElementById('snOwnerClearLogs');
const snOwnerClearLSBtn = document.getElementById('snOwnerClearLS');
const snOwnerLogsEl = document.getElementById('snOwnerLogs');
const snOwnerDebugBtn = document.getElementById("snOwnerDebug");

function snOwnerUnlockAndAdmin(){ if(snOwnerPassword.value==='Bowling320Fun'){ snOwnerAuth.classList.add('hidden'); snOwnerContents.classList.remove('hidden'); snLog('Owner unlocked'); snAdminAuth.classList.add('hidden'); snAdminContents.classList.remove('hidden'); snRenderLogs(); } else { alert('Incorrect owner code'); snLog('Failed owner unlock attempt'); } }

snOwnerBtn && snOwnerBtn.addEventListener('click', ()=>{ snOwnerPanel.classList.toggle('hidden'); if(!snOwnerPanel.classList.contains('hidden')){ snOwnerAuth.classList.remove('hidden'); snOwnerContents.classList.add('hidden'); snOwnerPassword.value=''; } });
snOwnerUnlock && snOwnerUnlock.addEventListener('click', snOwnerUnlockAndAdmin);
snOwnerCloseBtn && snOwnerCloseBtn.addEventListener('click', ()=>{ snOwnerPanel.classList.add('hidden'); snOwnerAuth.classList.remove('hidden'); snOwnerContents.classList.add('hidden'); snLog('Owner locked'); });
snOwnerDebugBtn && snOwnerDebugBtn.addEventListener('click', ()=>{ window.snOwnerDebugMode = !window.snOwnerDebugMode; alert('Owner Debug Mode: ' + (window.snOwnerDebugMode ? 'ENABLED' : 'DISABLED')); snLog && snLog('Owner toggled debug mode to ' + window.snOwnerDebugMode); });
snOwnerNewGameBtn && snOwnerNewGameBtn.addEventListener('click', ()=>{ snNew(); snLog('Owner started new game'); });
snOwnerReloadBtn && snOwnerReloadBtn.addEventListener('click', ()=>{ snLog('Owner reloaded app'); location.reload(); });
snOwnerForcePlayerWinBtn2 && snOwnerForcePlayerWinBtn2.addEventListener('click', ()=>{ snGameOver=true; snPlayerScore+=10; snPlayerScoreEl.textContent=snPlayerScore; snStatus.textContent='🎉 You won!'; renderSn(); snLog('Owner forced player win'); });
snOwnerForceAiWinBtn2 && snOwnerForceAiWinBtn2.addEventListener('click', ()=>{ snGameOver=true; snAiScore+=10; snAiScoreEl.textContent=snAiScore; snStatus.textContent='💀 AI won!'; renderSn(); snLog('Owner forced AI win'); });
snOwnerApplyDiffBtn && snOwnerApplyDiffBtn.addEventListener('click', ()=>{ snDifficultyEl.value = snOwnerDifficultyEl.value; snLog(`Owner set difficulty to ${snOwnerDifficultyEl.value}`); alert('Difficulty updated'); });
snOwnerViewStatsBtn && snOwnerViewStatsBtn.addEventListener('click', ()=>{ const stats = { playerScore: snPlayerScore, aiScore: snAiScore }; alert(JSON.stringify(stats, null, 2)); snLog('Owner viewed stats'); });
snOwnerClearScoresBtn && snOwnerClearScoresBtn.addEventListener('click', ()=>{ if(!confirm('Clear all scores?')) return; snPlayerScore=0; snAiScore=0; snPlayerScoreEl.textContent=0; snAiScoreEl.textContent=0; localStorage.removeItem('sn_scores'); snLog('Owner cleared scores'); });
snOwnerClearLogsBtn && snOwnerClearLogsBtn.addEventListener('click', ()=>{ if(!confirm('Clear all logs?')) return; snLogs=[]; snSaveLogs(); snRenderLogs(); snOwnerLogsEl.innerHTML=''; snLog('Owner cleared logs'); });
snOwnerViewLSBtn && snOwnerViewLSBtn.addEventListener('click', ()=>{ const obj={}; for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); try{ obj[k]=JSON.parse(localStorage.getItem(k)); }catch(e){ obj[k]=localStorage.getItem(k); } } snOwnerLocalStorageEl.textContent = JSON.stringify(obj,null,2); snLog('Owner viewed localStorage'); });
snOwnerKillSwitchBtn && snOwnerKillSwitchBtn.addEventListener('click', ()=>{ if(!confirm('Owner kill switch: clear all localStorage and reload?')) return; localStorage.clear(); snLog('Owner used kill switch'); location.reload(); });
snOwnerClearLSBtn && snOwnerClearLSBtn.addEventListener('click', ()=>{ if(!confirm('Clear all localStorage?')) return; localStorage.clear(); snLog('Owner cleared localStorage'); alert('Storage cleared'); });

function snSaveLogs(){ localStorage.setItem('sn_admin_logs', JSON.stringify(snLogs)); }
function snLog(a){ snLogs.unshift(`${new Date().toISOString()} - ${a}`); if(snLogs.length>200) snLogs.pop(); snSaveLogs(); snRenderLogs(); if(snOwnerLogsEl) snOwnerLogsEl.innerHTML = snLogs.map(l=>`<div>${l}</div>`).join(''); }
function snRenderLogs(){ if(snAdminLogsEl) snAdminLogsEl.innerHTML = snLogs.map(l=>`<div>${l}</div>`).join(''); }

// init
snNew();


