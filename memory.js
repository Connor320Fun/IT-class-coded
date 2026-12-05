// Bind DOM elements defensively so reloading the script doesn't throw duplicate-declaration errors
window.mmGrid = window.mmGrid || document.getElementById('mmGrid');
window.mmNew = window.mmNew || document.getElementById('mmNew');
window.mmStatus = window.mmStatus || document.getElementById('mmStatus');
const mmGrid = window.mmGrid;
const mmNew = window.mmNew;
const mmStatus = window.mmStatus;
const mmPlayerPairsEl = document.getElementById('mmPlayerPairs');
const mmAiPairsEl = document.getElementById('mmAiPairs');
let symbols = ['🍎','🍌','🍇','🍒','🍓','🍍','🍑','🥝'];
let cards = [], revealed = [], matched = new Set();
let turn = 'player'; // player then ai
let seen = {}; // memory for AI
let playerPairs = 0, aiPairs = 0;
let first = null;
let resolving = false;
let gameOver = false;
const turnTimers = new Set();

function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } }
function scheduleTurn(callback, delay){
  const timer = setTimeout(()=>{
    turnTimers.delete(timer);
    callback();
  },delay);
  turnTimers.add(timer);
}
function build(){
  turnTimers.forEach(clearTimeout);
  turnTimers.clear();
  cards = symbols.concat(symbols);
  shuffle(cards);
  revealed = Array(cards.length).fill(false);
  matched = new Set();
  playerPairs = 0;
  aiPairs = 0;
  seen = {};
  first = null;
  resolving = false;
  gameOver = false;
  turn = 'player';
  mmPlayerPairsEl.textContent = playerPairs;
  mmAiPairsEl.textContent = aiPairs;
  mmStatus.textContent = 'Your turn';
  render();
}

function render(){
  mmGrid.innerHTML = '';
  cards.forEach((s,i)=>{
    const el = document.createElement('div'); el.className='card'; el.dataset.i=i;
    el.textContent = revealed[i]||matched.has(i)? cards[i] : '';
    el.style.background = matched.has(i) ? '#074' : revealed[i] ? '#fff' : '#0b2';
    el.addEventListener('click', ()=>{ if(turn!=='player'||resolving||gameOver) return; if(matched.has(i)||revealed[i]) return; playerFlip(i); });
    mmGrid.appendChild(el);
  });
}

function playerFlip(i){
  revealed[i]=true;
  seen[i]=cards[i];
  render();
  if(first===null){
    first=i;
    return;
  }

  const firstIndex = first;
  first = null;
  resolving = true;
  if(cards[firstIndex]===cards[i]){
    matched.add(firstIndex);
    matched.add(i);
    delete seen[firstIndex];
    delete seen[i];
    playerPairs++;
    mmPlayerPairsEl.textContent = playerPairs;
    mmStatus.textContent = 'You found a pair! Go again.';
    render();
    resolving = false;
    checkEnd();
    return;
  }

  mmStatus.textContent = 'No match. AI turn next.';
  scheduleTurn(()=>{
    revealed[firstIndex]=false;
    revealed[i]=false;
    render();
    resolving = false;
    turn = 'ai';
    mmStatus.textContent = 'AI thinking...';
    scheduleTurn(aiTurn,600);
  },800);
}

function aiTurn(){
  if(gameOver) return;
  turn = 'ai';

  const knownCards = Object.keys(seen).map(Number).filter(i=>!matched.has(i));
  for(let i=0;i<knownCards.length;i++){
    for(let j=i+1;j<knownCards.length;j++){
      const a = knownCards[i], b = knownCards[j];
      if(seen[a]===seen[b]){
        matched.add(a);
        matched.add(b);
        delete seen[a];
        delete seen[b];
        aiPairs++;
        mmAiPairsEl.textContent = aiPairs;
        mmStatus.textContent = 'AI found a pair using memory. AI goes again.';
        render();
        if(!checkEnd()) scheduleTurn(aiTurn,600);
        return;
      }
    }
  }

  const candidates = cards.map((_,i)=>i).filter(i=>!matched.has(i)&&!revealed[i]);
  if(candidates.length < 2){
    turn = 'player';
    return;
  }

  const pick = candidates[Math.floor(Math.random()*candidates.length)];
  revealed[pick] = true;
  seen[pick] = cards[pick];
  render();
  scheduleTurn(()=>{
    const knownMatch = Object.keys(seen).map(Number).find(i=>i!==pick&&!matched.has(i)&&seen[i]===cards[pick]);
    const remaining = candidates.filter(i=>i!==pick);
    const unseen = remaining.filter(i=>seen[i]===undefined);
    const options = unseen.length ? unseen : remaining;
    const pick2 = knownMatch === undefined
      ? options[Math.floor(Math.random()*options.length)]
      : knownMatch;
    revealed[pick2] = true;
    seen[pick2] = cards[pick2];
    render();
    scheduleTurn(()=>{
      if(cards[pick]===cards[pick2]){
        matched.add(pick);
        matched.add(pick2);
        delete seen[pick];
        delete seen[pick2];
        aiPairs++;
        mmAiPairsEl.textContent = aiPairs;
        mmStatus.textContent = 'AI found a pair. AI goes again.';
        render();
        if(!checkEnd()) scheduleTurn(aiTurn,600);
        return;
      }

      revealed[pick] = false;
      revealed[pick2] = false;
      render();
      turn = 'player';
      mmStatus.textContent = 'AI missed. Your turn.';
    },700);
  },700);
}

function checkEnd(){
  if(matched.size!==cards.length) return false;
  gameOver = true;
  if(playerPairs>aiPairs) mmStatus.textContent='You win the match';
  else if(aiPairs>playerPairs) mmStatus.textContent='AI wins the match';
  else mmStatus.textContent='Draw';
  return true;
}

mmNew.addEventListener('click', ()=>{ build(); });
build();

// Admin & Owner wiring for Memory Match
const mmAdminBtn = document.getElementById('mmAdminBtn');
const mmAdminPanel = document.getElementById('mmAdminPanel');
const mmAdminAuth = document.getElementById('mmAdminAuth');
const mmAdminPassword = document.getElementById('mmAdminPassword');
const mmAdminUnlock = document.getElementById('mmAdminUnlock');
const mmAdminContents = document.getElementById('mmAdminContents');
const mmAdminDifficulty = document.getElementById('mmAdminDifficulty');
const mmForcePlayerWin = document.getElementById('mmForcePlayerWin');
const mmForceAiWin = document.getElementById('mmForceAiWin');
const mmClearScores = document.getElementById('mmClearScores');
const mmResetGameBtn = document.getElementById('mmResetGame');
const mmCloseAdmin = document.getElementById('mmCloseAdmin');

const mmOwnerBtn = document.getElementById('mmOwnerBtn');
const mmOwnerPanel = document.getElementById('mmOwnerPanel');
const mmOwnerAuth = document.getElementById('mmOwnerAuth');
const mmOwnerPassword = document.getElementById('mmOwnerPassword');
const mmOwnerUnlock = document.getElementById('mmOwnerUnlock');
const mmOwnerContents = document.getElementById('mmOwnerContents');
const mmOwnerNewGame = document.getElementById('mmOwnerNewGame');
const mmOwnerReloadApp = document.getElementById('mmOwnerReloadApp');
const mmOwnerKillSwitch = document.getElementById('mmOwnerKillSwitch');
const mmOwnerForcePlayerWin = document.getElementById('mmOwnerForcePlayerWin');
const mmOwnerForceAiWin = document.getElementById('mmOwnerForceAiWin');
const mmOwnerViewLS = document.getElementById('mmOwnerViewLS');
const mmOwnerClearLS = document.getElementById('mmOwnerClearLS');
const mmOwnerLocalStorageEl = document.getElementById('mmOwnerLocalStorage');
const mmOwnerClose = document.getElementById('mmOwnerClose');

function mmLog(msg){ const el = document.getElementById('mmAdminLogs'); if(!el) return; el.innerHTML = `<div>${new Date().toISOString()} - ${msg}</div>` + el.innerHTML; }

function mmUnlock(){ if(mmAdminPassword && mmAdminPassword.value==='0320'){ mmAdminAuth.classList.add('hidden'); mmAdminContents.classList.remove('hidden'); mmLog('Admin unlocked'); } else { alert('Incorrect code'); mmLog('Failed admin unlock attempt'); } }
mmAdminUnlock && mmAdminUnlock.addEventListener('click', mmUnlock);
mmAdminBtn && mmAdminBtn.addEventListener('click', ()=>{ mmAdminPanel.classList.toggle('hidden'); if(!mmAdminPanel.classList.contains('hidden')){ mmAdminAuth.classList.remove('hidden'); mmAdminContents.classList.add('hidden'); if(mmAdminPassword) mmAdminPassword.value=''; } });

mmForcePlayerWin && mmForcePlayerWin.addEventListener('click', ()=>{ playerPairs = Math.ceil(cards.length/4); mmLog('Forced player major win'); render(); });
mmForceAiWin && mmForceAiWin.addEventListener('click', ()=>{ aiPairs = Math.ceil(cards.length/4); mmLog('Forced AI major win'); render(); });
mmClearScores && mmClearScores.addEventListener('click', ()=>{ playerPairs=0; aiPairs=0; mmLog('Cleared scores'); render(); });
mmResetGameBtn && mmResetGameBtn.addEventListener('click', ()=>{ build(); mmLog('Game reset'); });
mmCloseAdmin && mmCloseAdmin.addEventListener('click', ()=>{ mmAdminPanel.classList.add('hidden'); mmAdminAuth.classList.remove('hidden'); mmAdminContents.classList.add('hidden'); mmLog('Admin locked'); });

function mmOwnerUnlockFn(){ if(mmOwnerPassword && mmOwnerPassword.value==='Bowling320Fun'){ mmOwnerAuth.classList.add('hidden'); mmOwnerContents.classList.remove('hidden'); mmLog('Owner unlocked'); } else { alert('Incorrect owner code'); mmLog('Failed owner unlock attempt'); } }
mmOwnerUnlock && mmOwnerUnlock.addEventListener('click', mmOwnerUnlockFn);
mmOwnerBtn && mmOwnerBtn.addEventListener('click', ()=>{ mmOwnerPanel.classList.toggle('hidden'); if(!mmOwnerPanel.classList.contains('hidden')){ mmOwnerAuth.classList.remove('hidden'); mmOwnerContents.classList.add('hidden'); if(mmOwnerPassword) mmOwnerPassword.value=''; } });
mmOwnerNewGame && mmOwnerNewGame.addEventListener('click', ()=>{ build(); mmLog('Owner started new game'); });
mmOwnerReloadApp && mmOwnerReloadApp.addEventListener('click', ()=>{ mmLog('Owner reloaded app'); location.reload(); });
mmOwnerKillSwitch && mmOwnerKillSwitch.addEventListener('click', ()=>{ if(!confirm('Owner kill switch: clear all localStorage and reload?')) return; localStorage.clear(); mmLog('Owner used kill switch'); location.reload(); });
mmOwnerForcePlayerWin && mmOwnerForcePlayerWin.addEventListener('click', ()=>{ playerPairs = Math.ceil(cards.length/4); render(); mmLog('Owner forced player win'); });
mmOwnerForceAiWin && mmOwnerForceAiWin.addEventListener('click', ()=>{ aiPairs = Math.ceil(cards.length/4); render(); mmLog('Owner forced AI win'); });
mmOwnerViewLS && mmOwnerViewLS.addEventListener('click', ()=>{ const obj={}; for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); try{ obj[k]=JSON.parse(localStorage.getItem(k)); }catch(e){ obj[k]=localStorage.getItem(k); } } mmOwnerLocalStorageEl.textContent = JSON.stringify(obj,null,2); mmLog('Owner viewed localStorage'); });
mmOwnerClearLS && mmOwnerClearLS.addEventListener('click', ()=>{ if(!confirm('Clear all localStorage?')) return; localStorage.clear(); mmOwnerLocalStorageEl.textContent=''; mmLog('Owner cleared localStorage'); });
mmOwnerClose && mmOwnerClose.addEventListener('click', ()=>{ mmOwnerPanel.classList.add('hidden'); mmOwnerAuth.classList.remove('hidden'); mmOwnerContents.classList.add('hidden'); mmLog('Owner locked'); });
