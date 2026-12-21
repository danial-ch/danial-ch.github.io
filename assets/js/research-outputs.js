(function() {
  const section = document.getElementById('publications'),
    tabs = [...section.querySelectorAll('.publication-tabs [role="tab"]')];
  let index = 0,
    timer;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  function select(tab) {
    index = tabs.indexOf(tab);
    tabs.forEach(t => {
      const active = t === tab;
      t.setAttribute('aria-selected', active);
      t.tabIndex = active ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !active
    });
    if (!reduced.matches) document.getElementById(tab.getAttribute('aria-controls')).animate([{
      opacity: 0
    }, {
      opacity: 1
    }], {
      duration: 300,
      easing: 'ease-out'
    });
  }

  function restart() {
    clearInterval(timer);
    if (reduced.matches) return;
    timer = setInterval(() => {
      const hover = matchMedia('(hover: hover) and (pointer: fine)').matches && section.matches(':hover');
      if (!hover && !section.querySelector(':focus-visible') && !document.hidden) select(tabs[(index + 1) % tabs.length])
    }, 6000)
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      select(tab);
      restart()
    });
    tab.addEventListener('keydown', e => {
      let n;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') n = 1 - i;
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = tabs.length - 1;
      else return;
      e.preventDefault();
      select(tabs[n]);
      tabs[n].focus();
      restart()
    })
  });
  restart()
})();

(function() {
  const panels = [document.getElementById('presentations-panel'), document.getElementById('publications-panel')];

  function sizeOutputs() {
    let height = 0;
    panels.forEach(panel => {
      const hidden = panel.hidden;
      panel.hidden = false;
      panel.classList.add('output-measuring');
      const entries = [...panel.querySelectorAll('.output-entry')];
      const total = entries.slice(0, 4).reduce((sum, e) => sum + e.getBoundingClientRect().height, 0);
      const average = entries.length ? total / Math.min(4, entries.length) : 120;
      height = Math.max(height, total + Math.max(0, 4 - entries.length) * average);
      panel.classList.remove('output-measuring');
      panel.hidden = hidden
    });
    panels.forEach(panel => panel.style.height = Math.ceil(height) + 'px')
  }
  let frame;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(sizeOutputs)
  });
  if (document.fonts) document.fonts.ready.then(sizeOutputs);
  sizeOutputs()
})();
