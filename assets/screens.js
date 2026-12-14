(() => {
  const hero = document.querySelector('.hero-phones');
  const viewer = document.querySelector('.screen-viewer');
  if (!hero || !viewer?.showModal) return;

  // Reuse the localized, versioned sources already present in this page.
  const screens = [
    ['.hero-device', 'Resumen'],
    ['.summary-device', 'Gastos y metas'],
    ['.records-screens figure:first-child a', 'Registros'],
    ['.records-screens figure:last-child a', 'Resultado del mes'],
    ['.sms-device', 'SMS bancarios'],
    ['.chelin-device', 'Chelín']
  ].map(([selector, title]) => {
    const frame = document.querySelector(selector);
    const {src, alt} = frame.querySelector('img');
    return {frame, title, src, alt};
  });

  const heroImage = hero.querySelector('img');
  const title = hero.querySelector('.screen-name');
  const expand = hero.querySelector('.screen-zoom');
  const image = viewer.querySelector('img');
  const viewport = viewer.querySelector('.viewer-window');
  const zoom = viewer.querySelector('.viewer-zoom');
  let current = 0;
  let enlarged = 0;
  let fromHero = false;

  function showPreview(index) {
    current = index;
    const screen = screens[index];
    heroImage.src = screen.src;
    heroImage.alt = screen.alt;
    title.textContent = screen.title;
    for (const button of [expand, hero.querySelector('.open-screen')]) {
      button.setAttribute('aria-label', 'Ampliar ' + screen.title);
    }
  }

  function setZoom(active) {
    zoom.setAttribute('aria-pressed', String(active));
    viewport.classList.toggle('zoomed', active);
    viewport.scrollTo(active ? (viewport.scrollWidth - viewport.clientWidth) / 2 : 0, 0);
  }

  function showLarge(index) {
    enlarged = index;
    const screen = screens[index];
    image.src = screen.src;
    image.alt = screen.alt;
    viewer.querySelector('#viewer-title').textContent = screen.title;
    viewer.querySelector('.screen-count').textContent = (index + 1) + ' de ' + screens.length;
    setZoom(false);
  }

  for (const [index, {frame, title}] of screens.entries()) {
    const link = frame.matches('a');
    const opener = link ? frame : document.createElement('button');
    if (!link) {
      opener.type = 'button';
      opener.className = 'open-screen';
      opener.setAttribute('aria-label', 'Ampliar ' + title);
      frame.append(opener);
    }
    opener.setAttribute('aria-haspopup', 'dialog');
    function openViewer(event) {
      if (link && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
      event.preventDefault();
      fromHero = index === 0;
      showLarge(fromHero ? current : index);
      viewer.showModal();
    }
    opener.addEventListener('click', openViewer);
    if (index === 0) expand.addEventListener('click', openViewer);
  }

  function carousel(region, surface, advance) {
    region.querySelectorAll('[data-step]').forEach(button => {
      button.addEventListener('click', () => advance(Number(button.dataset.step)));
    });
    region.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        advance(event.key === 'ArrowLeft' ? -1 : 1);
      }
    });

    let start;
    surface.addEventListener('touchstart', event => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    }, {passive: true});
    surface.addEventListener('touchcancel', () => { start = null; });
    surface.addEventListener('touchend', event => {
      if (!start || surface.classList.contains('zoomed')) return;
      const dx = event.changedTouches[0].clientX - start.clientX;
      const dy = event.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > 46 && Math.abs(dx) > 1.6 * Math.abs(dy)) advance(dx < 0 ? 1 : -1);
    }, {passive: true});
    region.querySelector('.screen-controls').hidden = false;
  }

  expand.setAttribute('aria-label', 'Ampliar ' + screens[0].title);
  const wrap = index => (index + screens.length) % screens.length;
  carousel(hero, hero.querySelector('.screen-stage'), step => showPreview(wrap(current + step)));
  carousel(viewer, viewport, step => showLarge(wrap(enlarged + step)));
  zoom.addEventListener('click', () => setZoom(!viewport.classList.contains('zoomed')));
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    if (fromHero) showPreview(enlarged);
    image.removeAttribute('src');
  });

  // Local illustration only. Never read messages or create an actual record.
  const demo = document.querySelector('.expense-demo');
  const review = document.querySelector('.sms-popup-action');
  const confirm = demo.querySelector('.button');
  const category = demo.querySelector('select');
  const status = demo.querySelector('[role="status"]');
  const intro = status.textContent;
  review.hidden = false;
  review.addEventListener('click', () => {
    category.selectedIndex = 0;
    status.textContent = intro;
    confirm.textContent = 'Confirmar ejemplo';
    category.disabled = false;
    demo.showModal();
  });
  confirm.addEventListener('click', () => {
    if (category.disabled) return demo.close();
    status.textContent = 'Ejemplo revisado en «' + category.value + '». No se guardó ningún movimiento.';
    category.disabled = true;
    confirm.textContent = 'Listo';
  });
})();
