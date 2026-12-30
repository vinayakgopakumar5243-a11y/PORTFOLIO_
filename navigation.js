(() => {
  const legacy = ['pune-metro','montwin','krisp','jj-interiors','aerofarms','near-doc'];
  function redirect() {
    const id = location.hash.slice(1);
    if (id === 'about' || id === 'projects') location.replace(id === 'about' ? 'about.html' : 'work.html');
    else if (id.startsWith('project/') && legacy.includes(id.slice(8))) location.replace(id.slice(8) + '.html');
  }
  redirect();
  window.addEventListener('hashchange',redirect);
  const root = document.documentElement;
  const button = document.querySelector('[data-theme-toggle]');
  function sync() {
    button.setAttribute('aria-label',root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    document.dispatchEvent(new CustomEvent('portfolio:themechange',{detail:{theme:root.dataset.theme}}));
  }
  button.addEventListener('click',()=>{
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('vg-theme',root.dataset.theme); } catch {}
    sync();
  });
  window.addEventListener('pageshow',()=>{
    try {root.dataset.theme=localStorage.getItem('vg-theme') || root.dataset.theme} catch {}
    sync();
  });
  sync();
})();
