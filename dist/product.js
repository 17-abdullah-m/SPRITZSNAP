(() => {
  const params = new URLSearchParams(window.location.search);
  const model = catalog.find(item => item.name === params.get('model'));
  if (!model) {
    document.querySelector('.product-missing').hidden = false;
    return;
  }

  const view = document.querySelector('.product-view');
  const image = document.querySelector('#model-image');
  const quantity = document.querySelector('#model-quantity');
  const status = document.querySelector('#add-status');
  const related = document.querySelector('#related-grid');
  const suggestions = catalog.filter(item => item.category === model.category && item !== model).slice(0, 3);
  document.title = `${model.name} — SpritzSnap`;
  document.querySelector('#model-title').textContent = model.name;
  document.querySelector('#model-category').textContent = model.category;
  document.querySelector('#model-packaging').href = `collection.html?model=${encodeURIComponent(model.name)}#packaging`;
  image.src = model.image;
  image.alt = `${model.name} scent diffuser`;

  for (const item of suggestions) {
    const link = document.createElement('a');
    const photo = document.createElement('img');
    const name = document.createElement('strong');
    link.href = `product.html?model=${encodeURIComponent(item.name)}`;
    photo.src = item.image;
    photo.alt = '';
    photo.loading = 'lazy';
    name.textContent = item.name;
    link.append(photo, name);
    related.append(link);
  }
  document.querySelector('.related-models').hidden = suggestions.length === 0;
  view.hidden = false;

  document.querySelector('#add-to-bag').addEventListener('submit', event => {
    event.preventDefault();
    if (!quantity.reportValidity()) return;
    const added = window.spritzBag.add(model.name, quantity.valueAsNumber);
    status.textContent = added
      ? `Added ${quantity.valueAsNumber} × ${model.name} to your bag.`
      : 'Could not add this quantity to your bag. Try a smaller quantity or check browser storage.';
  });
})();
