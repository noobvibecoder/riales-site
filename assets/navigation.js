(() => {
  const menus = [...document.querySelectorAll('.site-header details')];

  function dismissOutside(target) {
    for (const menu of menus) {
      if (!menu.contains(target)) menu.open = false;
    }
  }

  document.addEventListener('click', (event) => {
    dismissOutside(event.target.closest('a') ? null : event.target);
  });
  document.addEventListener('focusin', (event) => dismissOutside(event.target));
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    const menu = menus.filter(item => item.open).pop();
    if (!menu) return;
    menu.open = false;
    menu.querySelector('summary').focus();
  });
  for (const menu of menus) {
    menu.addEventListener('toggle', () => {
      if (menu.open) dismissOutside(menu);
      else menu.querySelectorAll('details').forEach(nested => { nested.open = false; });
    });
  }
  matchMedia('(max-width: 980px)').addEventListener('change', () => dismissOutside(null));

  // Keep the same section when comparing countries from, for example, pricing.
  const links = [...document.querySelectorAll('.nav > a[href^="#"]')];
  const sections = links.map(link => document.querySelector(link.hash)).filter(Boolean);
  const countries = document.querySelectorAll('.country-options a');
  if (!sections.length) return;

  function currentSection() {
    const section = sections.find(element => {
      const box = element.getBoundingClientRect();
      return box.top <= innerHeight * .35 && box.bottom > innerHeight * .35;
    });
    const hash = section && section.id !== 'descargar' ? '#' + section.id : '';
    links.forEach(link => {
      if (hash && link.hash === hash) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    for (const link of countries) {
      if (link.hash !== hash) link.setAttribute('href', link.pathname + hash);
    }
  }
  let scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; currentSection(); });
  }
  addEventListener('scroll', schedule, {passive: true});
  addEventListener('resize', schedule);
  addEventListener('pageshow', schedule);
  currentSection();
})();
