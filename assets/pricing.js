(() => {
  const plans = document.querySelector('[data-pricing-card]');
  const controls = document.querySelector('.pricing-toolbar');
  if (!plans || !controls) return;

  const options = [...controls.querySelectorAll('[data-billing-toggle]')];
  const amounts = [...plans.querySelectorAll('[data-monthly][data-annual]')];
  for (const button of options) {
    button.addEventListener('click', () => {
      const period = button.dataset.billingToggle;
      if (plans.dataset.billing === period) return;
      plans.dataset.billing = period;
      for (const node of amounts) node.textContent = node.dataset[period];
      for (const option of options) option.setAttribute('aria-pressed', String(option === button));
    });
  }
  controls.hidden = false;
})();
