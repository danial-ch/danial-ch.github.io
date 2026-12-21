(function() {
  const root = document.querySelector('.work-carousel'),
    slides = [...root.querySelectorAll('.selected-slide')],
    dots = [...root.querySelectorAll('.work-dot')];
  const stage = document.createElement('div');
  stage.className = 'work-stage';
  slides[0].before(stage);
  slides.forEach(s => stage.append(s));
  let index = 0,
    busy = false,
    timer;

  function measureSlides() {
    if (busy) return;
    let tallest = 0;
    slides.forEach(slide => {
      const wasHidden = slide.hidden;
      slide.hidden = false;
      slide.classList.add('work-measuring');
      tallest = Math.max(tallest, slide.getBoundingClientRect().height);
      slide.classList.remove('work-measuring');
      slide.hidden = wasHidden
    });
    stage.style.height = Math.ceil(tallest) + 'px';
  }
  slides.forEach(slide => slide.querySelectorAll('img').forEach(img => {
    if (!img.complete) img.addEventListener('load', measureSlides, {
      once: true
    })
  }));
  let resizeFrame;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(measureSlides)
  });
  if (document.fonts) document.fonts.ready.then(measureSlides);
  measureSlides();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  function show(n) {
    if (n === index || busy) return;
    const prev = slides[index],
      next = slides[n],
      direction = n > index ? 1 : -1;
    const h = stage.getBoundingClientRect().height;
    index = n;
    dots.forEach((d, i) => {
      d.classList.toggle('active', i === n);
      d.setAttribute('aria-pressed', i === n)
    });
    next.hidden = false;
    if (reduced.matches) {
      prev.hidden = true;
      return
    }
    busy = true;
    stage.style.height = h + 'px';
    prev.classList.add('work-transitioning');
    next.classList.add('work-transitioning');
    const options = {
      duration: 600,
      easing: 'cubic-bezier(.22,.68,.25,1)',
      fill: 'both'
    };
    const out = prev.animate([{
      transform: 'translateX(0)',
      opacity: 1
    }, {
      transform: `translateX(${-direction*100}%)`,
      opacity: 0
    }], options);
    const incoming = next.animate([{
      transform: `translateX(${direction*100}%)`,
      opacity: 0
    }, {
      transform: 'translateX(0)',
      opacity: 1
    }], options);
    Promise.all([out.finished, incoming.finished]).then(() => {
      prev.hidden = true;
      prev.classList.remove('work-transitioning');
      next.classList.remove('work-transitioning');
      out.cancel();
      incoming.cancel();
      busy = false;
      measureSlides();
    });
  }

  function restart() {
    clearInterval(timer);
    if (reduced.matches) return;
    timer = setInterval(() => {
      const pointerHover = matchMedia('(hover: hover) and (pointer: fine)').matches && root.matches(':hover');
      const keyboardFocus = !!root.querySelector(':focus-visible');
      if (!pointerHover && !keyboardFocus && !document.hidden) show((index + 1) % slides.length)
    }, 4000)
  }
  dots.forEach((d, i) => d.addEventListener('click', () => {
    show(i);
    restart()
  }));
  restart();
})();
