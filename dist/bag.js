(() => {
  const bag = window.spritzBag;
  const models = new Map(catalog.map(model => [model.name, model]));
  const format = new Intl.NumberFormat();
  const empty = document.querySelector('#bag-empty');
  const layout = document.querySelector('#bag-layout');
  const list = document.querySelector('#bag-items');
  const status = document.querySelector('#bag-status');

  function render() {
    const items = bag.read();
    const available = bag.isAvailable();
    empty.hidden = items.length > 0;
    layout.hidden = items.length === 0;
    document.querySelector('#bag-empty-title').textContent = available ? 'Your bag is empty.' : 'Bag unavailable.';
    document.querySelector('#bag-empty-message').textContent = available
      ? 'Explore the collection to add diffusers.'
      : 'This browser could not access your saved bag.';
    document.querySelector('#bag-models').textContent = format.format(items.length);
    document.querySelector('#bag-quantity').textContent = format.format(bag.count(items));

    const rows = items.map(({ name, quantity }) => {
      const model = models.get(name);
      const item = document.createElement('li');
      const link = document.createElement('a');
      const image = document.createElement('img');
      const nameText = document.createElement('strong');
      const categoryText = document.createElement('small');
      const controls = document.createElement('div');
      const amount = document.createElement('input');
      const remove = document.createElement('button');

      item.className = 'shop-item';
      link.className = 'shop-item-link';
      link.href = `product.html?model=${encodeURIComponent(name)}`;
      image.src = model.image;
      image.alt = '';
      image.width = 100;
      image.height = 100;
      nameText.textContent = name;
      categoryText.textContent = model.category;
      const title = document.createElement('span');
      title.append(nameText, categoryText);
      link.append(image, title);

      controls.className = 'shop-item-controls';
      amount.type = 'number';
      amount.min = '1';
      amount.step = '1';
      amount.inputMode = 'numeric';
      amount.value = String(quantity);
      amount.setAttribute('aria-label', `Quantity for ${name}`);
      amount.required = true;

      const decrease = makeStep('−', -1);
      const increase = makeStep('+', 1);
      decrease.disabled = quantity === 1;
      increase.disabled = quantity === Number.MAX_SAFE_INTEGER;

      function update(next) {
        if (!Number.isSafeInteger(next) || next < 1 || !bag.setQuantity(name, next)) {
          amount.value = String(quantity);
          status.textContent = 'The quantity could not be saved. Enter a whole number of at least 1 and try again.';
          return;
        }
        quantity = next;
        amount.value = String(quantity);
        decrease.disabled = quantity === 1;
        increase.disabled = quantity === Number.MAX_SAFE_INTEGER;
        document.querySelector('#bag-quantity').textContent = format.format(bag.count(bag.read()));
        status.textContent = `${name} quantity updated to ${format.format(quantity)}.`;
      }

      function makeStep(label, delta) {
        const step = document.createElement('button');
        step.type = 'button';
        step.textContent = label;
        step.setAttribute('aria-label', `${delta < 0 ? 'Decrease' : 'Increase'} quantity for ${name}`);
        step.addEventListener('click', () => update(quantity + delta));
        return step;
      }

      amount.addEventListener('change', () => update(amount.valueAsNumber));
      remove.type = 'button';
      remove.className = 'shop-remove';
      remove.textContent = 'Remove';
      remove.setAttribute('aria-label', `Remove ${name} from bag`);
      remove.addEventListener('click', () => {
        if (!bag.setQuantity(name, 0)) {
          status.textContent = `Could not remove ${name}. Please try again.`;
          return;
        }
        const index = Array.from(list.children).indexOf(item);
        render();
        status.textContent = `${name} removed from your bag.`;
        const nextItem = list.children[Math.min(index, list.children.length - 1)];
        (nextItem?.querySelector('a') ?? document.querySelector('#bag-browse')).focus();
      });

      const stepper = document.createElement('div');
      stepper.className = 'shop-stepper';
      stepper.append(decrease, amount, increase);
      controls.append(stepper, remove);
      item.append(link, controls);
      return item;
    });
    list.replaceChildren(...rows);
  }

  window.addEventListener('spritzbagchange', render);
  render();
})();
