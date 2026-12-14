(() => {
  const search = document.querySelector('.faq-search');
  const filter = search.querySelector('input');
  const status = search.querySelector('[role="status"]');
  const simplify = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const items = [...document.querySelectorAll('.faq-item')].map(element => ({
    element, text: simplify(element.textContent)
  }));

  function update() {
    const words = simplify(filter.value.trim()).split(/\s+/);
    let count = 0;
    for (const {element, text} of items) {
      element.hidden = !words.every(term => text.includes(term));
      if (!element.hidden) count++;
    }
    status.textContent = !words[0] ? '' : count === 0 ? 'No hay coincidencias. Probá con otra palabra.'
      : count === 1 ? '1 pregunta encontrada' : count + ' preguntas encontradas';
  }

  function followLink() {
    const target = items.find(({element}) => '#' + element.id === location.hash);
    if (!target) return;
    filter.value = '';
    update();
    target.element.open = true;
    target.element.scrollIntoView();
  }

  search.hidden = false;
  filter.addEventListener('input', update);
  addEventListener('hashchange', followLink);
  followLink();
})();
