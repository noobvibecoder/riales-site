(() => {
  'use strict';

  const one = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const supportsDialog = typeof HTMLDialogElement !== 'undefined' &&
    typeof HTMLDialogElement.prototype.showModal === 'function';
  const plainClick = e => !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0;

  function navigation() {
    const menus = all('.mobile-menu, .country-switcher');
    const close = except => {
      for (const menu of menus) {
        if (menu !== except) menu.open = false;
      }
    };
    document.addEventListener('click', event => {
      const menu = event.target.closest('.mobile-menu, .country-switcher');
      if (event.target.closest('a')) {
        if (menu && event.target.closest('.get-app')) menu.querySelector('summary').focus();
        close();
      } else {
        close(menu);
      }
    }, true);
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      for (const menu of menus) {
        if (menu.open) {
          menu.open = false;
          menu.querySelector('summary').focus();
        }
      }
    });
    document.addEventListener('focusin', event => close(event.target.closest('.mobile-menu, .country-switcher')));
    matchMedia('(max-width: 990px)').addEventListener?.('change', () => close());

    const mast = one('.mast');
    const links = all('.nav a');
    const parts = links.map(link => one(link.hash));
    const countries = all('.mast .country-options a');
    const updateSection = () => {
      const line = Math.min(innerHeight * .36, mast.offsetHeight + 200);
      const current = parts.findIndex(part => {
        const { top, bottom } = part.getBoundingClientRect();
        return top <= line && bottom > line;
      });
      mast.classList.toggle('raised', window.scrollY > 6);
      links.forEach((link, index) => {
        if (index === current) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
      // Keep the active section when the visitor compares countries.
      const hash = links[current]?.hash || '';
      for (const link of countries) {
        if (link.hash !== hash) link.setAttribute('href', link.pathname + hash);
      }
    };
    let scheduled = false;
    const schedule = () => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        updateSection();
      });
    };
    updateSection();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('pageshow', schedule);
  }

  // Only a decisive horizontal gesture changes the screen. Leave page scrolling
  // and native pinch zoom to the browser, including inside the magnified image.
  function swipe(node, change, enabled = () => true) {
    let origin;
    node.addEventListener('touchstart', event => {
      origin = event.touches.length === 1 && enabled() ? event.touches[0] : null;
    }, { passive: true });
    node.addEventListener('touchend', event => {
      if (!origin) return;
      const dx = event.changedTouches[0].clientX - origin.clientX;
      const dy = event.changedTouches[0].clientY - origin.clientY;
      origin = null;
      if (Math.abs(dx) > Math.max(48, 1.5 * Math.abs(dy))) change(dx < 0 ? 1 : -1);
    }, { passive: true });
    node.addEventListener('touchcancel', () => { origin = null; });
  }

  function tour() {
    const topics = all('.topic');
    const shots = all('.shot');
    const viewer = one('.viewer');
    const frame = one('.viewer-window');
    const image = frame.querySelector('img');
    const zoom = one('.enlarge');
    // Separate the mobile caption so every numbered link keeps a focusable box.
    const caption = document.createElement('div');
    caption.className = 'tour-caption';
    caption.setAttribute('aria-live', 'polite');
    one('.topics').after(caption);
    const wrap = index => (index + shots.length) % shots.length;
    let active = -1;
    let enlarged = 0;
    function select(index) {
      const next = wrap(index);
      // Start a chosen screen immediately, including when its thumbnail is
      // still below the fold on small devices. The initial tour stays lazy.
      if (active >= 0) shots[next].querySelector('img').loading = 'eager';
      active = next;
      shots.forEach((shot, i) => {
        shot.hidden = i !== active;
        if (i === active) topics[i].setAttribute('aria-current', 'true');
        else topics[i].removeAttribute('aria-current');
      });
      caption.replaceChildren(topics[active].querySelector('.topic-text').cloneNode(true));
    }
    function setZoom(value) {
      viewer.classList.toggle('zoom', value);
      zoom.setAttribute('aria-pressed', String(value));
      zoom.setAttribute('aria-label', value ? 'Ajustar a la pantalla' : 'Ampliar imagen');
      frame.scrollTop = 0;
      frame.scrollLeft = 0;
    }
    function show(index) {
      enlarged = wrap(index);
      const shot = shots[enlarged];
      setZoom(false);
      image.src = shot.href;
      image.alt = shot.querySelector('img').alt;
      one('#viewer-title').textContent = shot.dataset.name;
      one('.pager span').textContent = (enlarged + 1) + ' de ' + shots.length;
    }
    function selectHash() {
      const index = topics.findIndex(link => link.hash === location.hash);
      if (index >= 0) select(index);
    }
    topics.forEach((topic, index) => {
      topic.addEventListener('click', event => {
        if (!plainClick(event)) return;
        event.preventDefault();
        select(index);
      });
      topic.addEventListener('keydown', event => {
        if (!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        select(index + (['ArrowLeft','ArrowUp'].includes(event.key) ? -1 : 1));
        topics[active].focus({ preventScroll: true });
      });
    });
    for (const button of all('[data-step]')) {
      const inDialog = viewer.contains(button);
      button.hidden = false;
      button.addEventListener('click', () => {
        const delta = Number(button.dataset.step);
        if (inDialog) show(enlarged + delta);
        else select(active + delta);
      });
    }
    swipe(one('.phone-deck'), delta => select(active + delta));
    one('.tour').classList.add('enhanced');
    select(0);
    selectHash();
    window.addEventListener('hashchange', selectHash);
    if (!supportsDialog) return;
    for (const link of all('a[data-view]')) {
      const index = shots.findIndex(shot => shot.dataset.view === link.dataset.view);
      if (index < 0) continue;
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', event => {
        if (!plainClick(event)) return;
        event.preventDefault();
        show(index);
        viewer.showModal();
      });
    }
    const toggle = () => setZoom(!viewer.classList.contains('zoom'));
    zoom.addEventListener('click', toggle);
    image.addEventListener('click', toggle);
    swipe(frame, delta => show(enlarged + delta), () => !viewer.classList.contains('zoom'));
    viewer.addEventListener('keydown', event => {
      if (viewer.classList.contains('zoom')) return;
      if (event.key === 'ArrowRight') show(enlarged + 1);
      if (event.key === 'ArrowLeft') show(enlarged - 1);
    });
  }

  function savings() {
    const { goal, saved, symbol } = one('.calculator').dataset;
    const range = one('#deposit');
    const currency = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
    const update = () => {
      const value = range.valueAsNumber;
      const months = Math.ceil((Number(goal) - Number(saved)) / (100 * value));
      const fraction = (value - Number(range.min)) / (Number(range.max) - Number(range.min));
      range.style.setProperty('--part', (100 * fraction) + '%');
      const contribution = symbol + ' ' + currency.format(value);
      range.setAttribute('aria-valuetext', contribution);
      one('#monthly').textContent = contribution;
      one('#duration').textContent = 'Tu meta en ' + months + (months === 1 ? ' mes' : ' meses');
    };
    range.addEventListener('input', update);
    update();
    one('.contribution').hidden = false;
  }

  function examples() {
    // Keep both examples in the document on wide screens and without JS.
    const group = one('.example-switch');
    const grid = one('.assist-grid');
    const buttons = all('.example-switch button');
    const choose = id => {
      grid.dataset.example = id;
      for (const button of buttons) {
        button.setAttribute('aria-pressed', String(button.getAttribute('aria-controls') === id));
      }
    };
    for (const button of buttons) {
      button.addEventListener('click', () => choose(button.getAttribute('aria-controls')));
    }
    choose(location.hash === '#sms' ? 'sms' : 'chat');
    group.hidden = false;
    window.addEventListener('hashchange', () => {
      if (location.hash === '#sms') choose('sms');
      if (location.hash === '#chelin' || location.hash === '#chat') choose('chat');
    });

    const choices = all('.chips button');
    for (const button of choices) {
      button.addEventListener('click', () => {
        for (const choice of choices) choice.setAttribute('aria-pressed', String(choice === button));
        one('.bubble.question').textContent = button.dataset.question;
        const answer = one('.answer .bubble');
        answer.textContent = button.dataset.answer;
        answer.classList.remove('changed');
        requestAnimationFrame(() => answer.classList.add('changed'));
      });
    }
    one('.chips').hidden = false;
    if (!supportsDialog) return;
    const action = one('.sms-popup-action');
    const dialog = one('.expense-demo');
    const category = one('#receipt-category');
    const select = one('#category');
    action.hidden = false;
    action.setAttribute('aria-haspopup', 'dialog');
    action.addEventListener('click', () => {
      select.value = category.textContent;
      dialog.showModal();
    });
    one('.expense-demo .pill').addEventListener('click', () => {
      category.textContent = select.value;
      action.firstChild.textContent = 'Editar ejemplo';
      dialog.close();
    });
  }

  function downloads() {
    if (!supportsDialog) return;
    const dialog = one('.download');
    const stores = all('.hero-actions a');
    all('.store-choices > div').forEach((target, index) => {
      target.append(stores[index].cloneNode(true));
    });
    for (const link of all('.get-app')) {
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', event => {
        if (!plainClick(event)) return;
        event.preventDefault();
        dialog.showModal();
      });
    }
    for (const modal of all('dialog')) {
      modal.addEventListener('click', event => {
        if (event.target !== modal) return;
        const { top, bottom, left, right } = modal.getBoundingClientRect();
        if (event.clientX < left || event.clientX > right ||
            event.clientY < top || event.clientY > bottom) modal.close();
      });
    }
  }

  tour();
  savings();
  examples();
  downloads();
  navigation();
})();
