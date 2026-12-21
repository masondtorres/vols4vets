(() => {
  document.querySelectorAll('.site-switches').forEach((group) => {
    const switches = [...group.querySelectorAll('.site-switch')];
    switches.forEach((item) => item.addEventListener('toggle', () => {
      if (item.open) switches.forEach((other) => { if (other !== item) other.open = false; });
    }));
    group.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      const item = event.target.closest('.site-switch[open]');
      if (!item) return;
      item.open = false;
      item.querySelector('summary').focus();
      event.stopPropagation();
    });
    document.addEventListener('pointerdown', (event) => {
      if (!group.contains(event.target)) switches.forEach((item) => { item.open = false; });
    });
  });
})();
