// A deliberate hover or keyboard focus previews that country's own screenshots.
// Navigation, download links and the initial two images work without JavaScript.
(() => {
  const grid = document.querySelector('.country-grid');
  const front = document.querySelector('.country-home-phone-front img');
  const back = document.querySelector('.country-home-phone-back img');
  const wide = matchMedia('(min-width: 761px)');
  let timer;
  let pending;

  // Preserve section links shared before the country gateway was introduced.
  function forwardSection() {
    const section = [...document.querySelectorAll('.country-legacy-anchor')]
      .find(anchor => '#' + anchor.id === location.hash);
    const name = section?.id === 'funciona' ? 'funciones' : section?.id;
    for (const link of grid.querySelectorAll('a')) {
      link.setAttribute('href', link.pathname + (name ? '#' + name : ''));
    }
  }
  forwardSection();
  addEventListener('hashchange', forwardSection);

  function preview(event) {
    const link = event.target.closest('[data-country]');
    if (!link || link === pending || !wide.matches || navigator.connection?.saveData) return;
    if (event.pointerType && event.pointerType !== 'mouse') return;
    pending = link;
    clearTimeout(timer);
    timer = setTimeout(async () => {
      const pair = [link.dataset.summary, link.dataset.detail].map(src => {
        const image = new Image();
        image.src = src;
        return image;
      });
      try {
        await Promise.all(pair.map(img => img.decode()));
        if (pending !== link) return;
        front.src = pair[0].src;
        back.src = pair[1].src;
      } catch {
        // Never swap just one of the two currencies on a slow connection.
      }
    }, 180);
  }

  grid.addEventListener('pointerover', preview);
  grid.addEventListener('focusin', preview);
  grid.addEventListener('pointerleave', () => {
    clearTimeout(timer);
    pending = null;
  });
})();
