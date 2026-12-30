try {
  if (localStorage.getItem('vg-theme') === 'dark')
    document.documentElement.dataset.theme = 'dark';
} catch {}
