(() => {
  const legacy = ['pune-metro','montwin','krisp','jj-interiors','aerofarms','near-doc'];
  function redirect() {
    const id = location.hash.slice(1);
    if (id === 'about' || id === 'projects') location.replace(id === 'about' ? 'about.html' : 'work.html');
    else if (id.startsWith('project/') && legacy.includes(id.slice(8))) location.replace(id.slice(8) + '.html');
  }
  redirect();
  window.addEventListener('hashchange',redirect);
})();
