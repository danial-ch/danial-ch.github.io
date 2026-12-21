(function() {
  const cards = [...document.querySelectorAll('.research-bubble')];

  function close(c) {
    c.classList.remove('is-open');
    c.setAttribute('aria-expanded', 'false');
    const titleLink = c.querySelector('h3 a');
    if (titleLink) titleLink.tabIndex = -1;
  }

  function open(c) {
    if (c.classList.contains('is-open')) return;
    const before = c.getBoundingClientRect();
    cards.forEach(close);
    c.classList.add('is-open');
    c.setAttribute('aria-expanded', 'true');
    const titleLink = c.querySelector('h3 a');
    if (titleLink) titleLink.tabIndex = 0;
    const after = c.getBoundingClientRect();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) c.animate([{
      transform: `translate(${before.left-after.left}px,${before.top-after.top}px) scale(${before.width/after.width},${before.height/after.height})`
    }, {
      transform: 'none'
    }], {
      duration: 300,
      easing: 'cubic-bezier(.2,.75,.25,1)'
    });
  }
  cards.forEach(c => {
    const titleLink = c.querySelector('h3 a');
    if (titleLink) titleLink.tabIndex = -1;
    c.addEventListener('click', e => {
      if (e.target.closest('.study-close')) {
        close(c);
        c.focus();
        return;
      }
      if (e.target.closest('a')) {
        if (c.classList.contains('is-open')) return;
        e.preventDefault();
      }
      open(c)
    });
    c.addEventListener('keydown', e => {
      if (e.target !== c) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open(c)
      }
      if (e.key === 'Escape') close(c)
    });
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') cards.forEach(close)
  });
})();
