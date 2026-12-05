(() => {
  const buttons = Array.from(document.querySelectorAll('.admin-btn, .owner-btn'));
  const panels = buttons
    .map(button => document.getElementById(button.id.replace(/Btn$/, 'Panel')))
    .filter(Boolean);

  function syncButton(button) {
    const panel = document.getElementById(button.id.replace(/Btn$/, 'Panel'));
    if (!panel) return;
    const isOpen = !panel.classList.contains('hidden');
    button.setAttribute('aria-controls', panel.id);
    button.setAttribute('aria-expanded', String(isOpen));
    panel.setAttribute('aria-hidden', String(!isOpen));
    panel.setAttribute('role', 'region');

    const heading = panel.querySelector('h2');
    if (heading) {
      if (!heading.id) heading.id = `${panel.id}-heading`;
      panel.setAttribute('aria-labelledby', heading.id);
    }

    if (!isOpen && panel.contains(document.activeElement)) button.focus();
  }

  function syncAll() {
    buttons.forEach(syncButton);
  }

  buttons.forEach(button => {
    syncButton(button);
    button.addEventListener('click', () => {
      requestAnimationFrame(() => {
        const panel = document.getElementById(button.id.replace(/Btn$/, 'Panel'));
        if (panel && !panel.classList.contains('hidden')) {
          panels.forEach(otherPanel => {
            if (otherPanel !== panel) otherPanel.classList.add('hidden');
          });
        }
        syncAll();
        if (panel && !panel.classList.contains('hidden')) {
          const codeInput = panel.querySelector('input[type="password"]');
          if (codeInput) codeInput.focus();
        }
      });
    });
  });

  document.addEventListener('click', () => requestAnimationFrame(syncAll));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const openPanel = panels.find(panel => !panel.classList.contains('hidden'));
    if (!openPanel) return;
    openPanel.classList.add('hidden');
    syncAll();
  });
})();
