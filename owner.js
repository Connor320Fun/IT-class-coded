// Client-side owner controls are convenience tools, not server-side security.
(function () {
  const OWNER_CODE = 'Bowling320Fun';
  const authEl = document.getElementById('ownerAuth');
  const authStatus = document.getElementById('ownerAuthStatus');
  const contents = document.getElementById('ownerContents');
  const output = document.getElementById('ownerOutput');
  const passwordInput = document.getElementById('ownerPassword');
  const broadcastInput = document.getElementById('ownerBroadcastText');
  const broadcastPreview = document.getElementById('ownerBroadcastPreview');
  const broadcastCount = document.getElementById('ownerBroadcastCount');
  const importFile = document.getElementById('ownerImportFile');
  const importFileLimit = 1024 * 1024;
  const unlockFlags = new Set(['owner_unlocked', 'dev_unlocked']);

  function show(message) {
    output.textContent = message;
  }

  function readLocalStorage() {
    const data = {};
    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index);
      if (key !== null) data[key] = localStorage.getItem(key);
    }
    return data;
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function refreshDashboard() {
    const data = readLocalStorage();
    const keys = Object.keys(data);
    const usedBytes = Object.entries(data).reduce(
      (total, [key, value]) => total + new Blob([key, value]).size,
      0
    );
    const bestScoreCount = keys.filter(key => /^arcade_.+_best$/.test(key)).length;

    document.getElementById('ownerGameCount').textContent =
      String(document.getElementById('ownerGameSelect').options.length);
    document.getElementById('ownerStorageCount').textContent = String(keys.length);
    document.getElementById('ownerBestCount').textContent = String(bestScoreCount);
    document.getElementById('ownerStorageSize').textContent = formatBytes(usedBytes);
    updateBroadcastPreview();
  }

  function updateBroadcastPreview() {
    const message = broadcastInput.value.trim();
    broadcastPreview.textContent = message || 'No message set.';
    broadcastCount.textContent = `${broadcastInput.value.length}/160`;
  }

  function unlockUI() {
    authEl.classList.add('hidden');
    contents.classList.remove('hidden');
    localStorage.setItem('owner_unlocked', '1');
    authStatus.textContent = '';
    refreshDashboard();
    show('Owner tools unlocked.');
  }

  function lockUI(message = 'Owner tools locked.') {
    authEl.classList.remove('hidden');
    contents.classList.add('hidden');
    localStorage.removeItem('owner_unlocked');
    authStatus.textContent = message;
  }

  function exportBackup() {
    const backup = JSON.stringify(readLocalStorage(), null, 2);
    const file = new Blob([backup], { type: 'application/json' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pixel-arcade-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    show('Backup download started.');
  }

  async function importBackup(file) {
    if (file.size > importFileLimit) {
      show('Backup is too large. Choose a JSON file smaller than 1 MB.');
      return;
    }

    let data;
    try {
      data = JSON.parse(await file.text());
    } catch (error) {
      if (error instanceof SyntaxError) {
        show('Backup could not be read: the file is not valid JSON.');
        return;
      }
      show(`Backup could not be read: ${error.message}`);
      return;
    }

    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      show('Backup must contain a JSON object of storage keys and string values.');
      return;
    }

    const entries = Object.entries(data);
    if (entries.length > 500 || entries.some(([, value]) => typeof value !== 'string')) {
      show('Backup has an unsupported format. Expected up to 500 string values.');
      return;
    }

    const restorableEntries = entries.filter(([key]) => !unlockFlags.has(key));
    const skipped = entries.length - restorableEntries.length;
    if (!restorableEntries.length) {
      show('Backup contains no restorable data.');
      return;
    }
    if (!confirm(`Restore ${restorableEntries.length} saved items? Matching local keys will be replaced.`)) return;

    try {
      restorableEntries.forEach(([key, value]) => localStorage.setItem(key, value));
    } catch (error) {
      show(`Restore stopped because browser storage rejected the data: ${error.message}. Some earlier items may already have been restored.`);
      refreshDashboard();
      return;
    }

    broadcastInput.value = localStorage.getItem('owner_broadcast') || '';
    refreshDashboard();
    show(`Restored ${restorableEntries.length} items${skipped ? `; skipped ${skipped} unlock flag(s)` : ''}.`);
  }

  function unlockWithPassword() {
    if (passwordInput.value === OWNER_CODE) {
      passwordInput.value = '';
      unlockUI();
      return;
    }
    authStatus.textContent = 'That owner code was not accepted.';
  }

  document.getElementById('ownerUnlock').addEventListener('click', unlockWithPassword);
  passwordInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') unlockWithPassword();
  });

  document.getElementById('ownerReload').addEventListener('click', () => {
    show('Reloading this page...');
    window.setTimeout(() => location.reload(), 250);
  });

  document.getElementById('ownerKill').addEventListener('click', () => {
    if (!confirm('Emergency reset will clear all localStorage and reload this page. Continue?')) return;
    localStorage.clear();
    window.setTimeout(() => location.reload(), 200);
  });

  document.getElementById('ownerViewLS').addEventListener('click', () => {
    show(JSON.stringify(readLocalStorage(), null, 2));
    refreshDashboard();
  });

  document.getElementById('ownerClearLS').addEventListener('click', () => {
    if (!confirm('Clear all local browser data? This also removes the owner unlock state.')) return;
    localStorage.clear();
    lockUI('All local data was cleared. Enter the owner code to unlock again.');
  });

  document.getElementById('ownerExportLS').addEventListener('click', exportBackup);
  document.getElementById('ownerImportLS').addEventListener('click', () => importFile.click());
  importFile.addEventListener('change', async () => {
    const file = importFile.files?.[0];
    importFile.value = '';
    if (file) await importBackup(file);
  });

  document.getElementById('ownerClearScores').addEventListener('click', () => {
    const bestKeys = Object.keys(readLocalStorage()).filter(key => /^arcade_.+_best$/.test(key));
    if (!bestKeys.length) {
      show('No arcade best scores are saved in this browser.');
      return;
    }
    if (!confirm(`Clear ${bestKeys.length} arcade best-score record(s)? Other data will be kept.`)) return;
    bestKeys.forEach(key => localStorage.removeItem(key));
    refreshDashboard();
    show(`Cleared ${bestKeys.length} arcade best-score record(s).`);
  });

  document.getElementById('ownerOpenGame').addEventListener('click', () => {
    const gamePath = document.getElementById('ownerGameSelect').value;
    if (!gamePath) {
      show('Choose a game to open.');
      return;
    }
    location.href = gamePath;
  });

  document.getElementById('ownerSaveBroadcast').addEventListener('click', () => {
    const message = broadcastInput.value.trim();
    if (message) localStorage.setItem('owner_broadcast', message);
    else localStorage.removeItem('owner_broadcast');
    updateBroadcastPreview();
    refreshDashboard();
    show(message ? 'Message saved in this browser.' : 'Empty message cleared.');
  });

  document.getElementById('ownerSetBroadcast').addEventListener('click', () => {
    broadcastInput.value = localStorage.getItem('owner_broadcast') || '';
    updateBroadcastPreview();
    show('Loaded the message saved in this browser.');
  });

  document.getElementById('ownerClearBroadcast').addEventListener('click', () => {
    localStorage.removeItem('owner_broadcast');
    broadcastInput.value = '';
    updateBroadcastPreview();
    refreshDashboard();
    show('Local message cleared.');
  });

  broadcastInput.addEventListener('input', updateBroadcastPreview);

  document.getElementById('ownerRefresh').addEventListener('click', () => {
    refreshDashboard();
    show('Dashboard refreshed.');
  });

  document.getElementById('ownerLock').addEventListener('click', () => {
    lockUI();
    passwordInput.focus();
  });

  broadcastInput.value = localStorage.getItem('owner_broadcast') || '';
  updateBroadcastPreview();
  if (localStorage.getItem('owner_unlocked') === '1') unlockUI();
})();
