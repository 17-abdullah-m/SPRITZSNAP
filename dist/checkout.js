(() => {
  const bag = window.spritzBag;
  const format = new Intl.NumberFormat();
  const empty = document.querySelector('#checkout-empty');
  const layout = document.querySelector('#checkout-layout');
  const list = document.querySelector('#quote-items');
  const status = document.querySelector('#checkout-status');

  function render(items = bag.read()) {
    empty.hidden = items.length > 0;
    layout.hidden = items.length === 0;
    const available = bag.isAvailable();
    document.querySelector('#checkout-empty-title').textContent = available ? 'Your bag is empty.' : 'Bag unavailable.';
    document.querySelector('#checkout-empty-message').textContent = available
      ? 'Add at least one model to prepare a quote request.'
      : 'This browser could not access your saved bag.';
    document.querySelector('#quote-models').textContent = format.format(items.length);
    document.querySelector('#quote-quantity').textContent = format.format(bag.count(items));
    list.replaceChildren(...items.map(({ name, quantity }) => {
      const item = document.createElement('li');
      const model = document.createElement('a');
      const amount = document.createElement('span');
      item.className = 'shop-quote-item';
      model.href = `product.html?model=${encodeURIComponent(name)}`;
      model.textContent = name;
      amount.textContent = `Qty ${format.format(quantity)}`;
      item.append(model, amount);
      return item;
    }));
  }

  document.querySelector('#quote-download').addEventListener('click', () => {
    const items = bag.read();
    if (!items.length) {
      render(items);
      return;
    }

    const lines = [
      'SpritzSnap quote request',
      '',
      ...items.map(({ name, quantity }) => `${name} — Quantity: ${quantity}`),
      '',
      `Total quantity: ${bag.count(items)}`,
      '',
      'Please provide pricing and availability for these models.'
    ];
    const download = document.createElement('a');
    let url;
    try {
      const file = new Blob([lines.join('\n') + '\n'], { type: 'text/plain;charset=utf-8' });
      url = URL.createObjectURL(file);
      download.href = url;
      download.download = 'spritzsnap-quote-request.txt';
      document.body.append(download);
      download.click();
      status.textContent = 'Quote request file prepared.';
    } catch {
      status.textContent = 'Could not prepare the quote request file. Please try again.';
    } finally {
      download.remove();
      if (url) setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  });

  window.addEventListener('spritzbagchange', () => render());
  render();
})();
