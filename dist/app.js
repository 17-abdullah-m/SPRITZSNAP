const featured = ['GAS-301HF', 'GAS-50N', 'HZ-1203', 'HS-2001'];
const models = [
  ...featured.map(name => catalog.find(model => model.name === name)),
  ...catalog.filter(model => !featured.includes(model.name))
];
const categories = ['All machines', ...new Set(catalog.map(model => model.category))];
const filters = document.querySelector('#filters');
const grid = document.querySelector('#grid');
const search = document.querySelector('#search');
const sort = document.querySelector('#sort-models');
const modelOrder = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
const more = document.querySelector('#more');
const results = document.querySelector('#results');
const details = document.querySelector('#details');
const packModel = document.querySelector('#pack-model');
const initialLimit = 8;
const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
const packDisplay = document.querySelector('.pack-display');
let labelAnimation;
const catalogParams = new URLSearchParams(window.location.search);
const requestedCategory = catalogParams.get('category');
let category = categories.includes(requestedCategory) ? requestedCategory : categories[0];
let limit = initialLimit;
let selectedModel;

for (const name of categories) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = name;
  button.setAttribute('aria-pressed', String(name === category));
  button.addEventListener('click', () => {
    category = name;
    limit = initialLimit;
    for (const filter of filters.children) {
      filter.setAttribute('aria-pressed', String(filter === button));
    }
    render();
  });
  filters.append(button);
}

for (const link of document.querySelectorAll('[data-category]')) {
  link.addEventListener('click', () => {
    search.value = '';
    const filter = Array.from(filters.children).find(button => button.textContent === link.dataset.category);
    filter?.click();
  });
}

function makeCard(model) {
  const card = document.createElement('article');
  card.className = 'product';
  card.innerHTML = '<a class="product-main"><span class="product-image"><img alt="" loading="lazy"></span><span class="product-info"><span><small></small><strong></strong></span></span></a><button type="button" class="plus">⋯</button>';
  card.querySelector('.product-main').href = `product.html?model=${encodeURIComponent(model.name)}`;
  card.querySelector('img').src = model.image;
  card.querySelector('small').textContent = model.category;
  card.querySelector('strong').textContent = model.name;
  const quickView = card.querySelector('.plus');
  quickView.setAttribute('aria-label', `Quick view ${model.name}`);
  quickView.addEventListener('click', () => openModel(model));
  return card;
}

function render() {
  const query = search.value.trim().toLowerCase();
  const matches = models.filter(model =>
    (category === categories[0] || model.category === category) &&
    model.name.toLowerCase().includes(query)
  );
  if (sort.value === 'ascending') {
    matches.sort((first, second) => modelOrder.compare(first.name, second.name));
  } else if (sort.value === 'descending') {
    matches.sort((first, second) => modelOrder.compare(second.name, first.name));
  }
  grid.replaceChildren(...matches.slice(0, limit).map((model, index) => {
    const card = makeCard(model);
    card.style.setProperty('--product-delay', `${Math.min(index, 7) * 35}ms`);
    return card;
  }));
  if (!matches.length) {
    const empty = document.createElement('p');
    empty.textContent = 'No models match your search.';
    grid.append(empty);
  }
  results.textContent = `${matches.length} models found.`;
  more.hidden = matches.length <= limit;
}

function openModel(model) {
  selectedModel = model;
  const image = document.querySelector('#detail-image');
  image.src = model.image;
  image.alt = `${model.name} diffuser`;
  document.querySelector('#detail-name').textContent = model.name;
  document.querySelector('#detail-category').textContent = model.category;
  document.querySelector('#detail-product').href = `product.html?model=${encodeURIComponent(model.name)}`;
  details.showModal();
}

function updatePack(animate = false) {
  document.querySelector('#pack-code').textContent = packModel.value;
  document.querySelector('#label-code').textContent = packModel.value;
  packDisplay.setAttribute('aria-label', `SpritzSnap carton and label concept for ${packModel.value}`);
  if (animate && motion.matches) {
    labelAnimation?.cancel();
    labelAnimation = document.querySelector('.label-card').animate(
      [{ transform: 'translateY(9px) rotate(4deg)', opacity: .65 }, { transform: 'translateY(0) rotate(11deg)', opacity: 1 }],
      { duration: 430, easing: 'cubic-bezier(.2,.75,.25,1)' }
    );
  }
}

for (const model of models) {
  packModel.add(new Option(model.name, model.name));
}
const requestedModel = catalogParams.get('model');
if (models.some(model => model.name === requestedModel)) packModel.value = requestedModel;

packModel.addEventListener('change', () => updatePack(true));
search.addEventListener('input', () => {
  limit = initialLimit;
  render();
});
sort.addEventListener('change', () => {
  limit = initialLimit;
  render();
});
more.addEventListener('click', () => {
  const firstNew = grid.children.length;
  limit += initialLimit;
  render();
  grid.children[firstNew]?.querySelector('.product-main').focus({preventScroll: true});
});
document.querySelector('#close-detail').addEventListener('click', () => details.close());
details.addEventListener('click', event => {
  if (event.target === details) details.close();
});
document.querySelector('#detail-pack').addEventListener('click', () => {
  packModel.value = selectedModel.name;
  updatePack(true);
  details.close();
  document.querySelector('#packaging').scrollIntoView();
  packModel.focus({preventScroll: true});
});
render();
updatePack();

if (motion.matches && 'IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        reveal.unobserve(entry.target);
      }
    }
  }, { threshold: .2 });
  document.querySelectorAll('[data-reveal]').forEach(section => reveal.observe(section));
}

const showcaseOptions = document.querySelector('#showcase-options');
const showcaseDetails = document.querySelector('#showcase-details');
const showcaseImage = document.querySelector('#showcase-image');
const showcaseCategory = document.querySelector('#showcase-category');
const showcaseName = document.querySelector('#showcase-name');
let showcaseTextAnimation;
let activeFeature = models[0];
let showcaseAnimation;

for (const name of featured) {
  const model = models.find(item => item.name === name);
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = name;
  button.setAttribute('aria-pressed', String(model === activeFeature));
  button.addEventListener('click', () => {
    activeFeature = model;
    for (const option of showcaseOptions.children) {
      option.setAttribute('aria-pressed', String(option === button));
    }
    showcaseImage.src = model.image;
    showcaseImage.alt = `${model.name} diffuser`;
    showcaseName.textContent = model.name;
    showcaseCategory.textContent = model.category;
    if (motion.matches) {
      showcaseTextAnimation?.cancel();
      showcaseTextAnimation = showcaseName.parentElement.animate(
        [{ opacity: .6, translate: '0 6px' }, { opacity: 1, translate: '0 0' }],
        { duration: 420, easing: 'cubic-bezier(.2,.75,.25,1)' }
      );
      showcaseAnimation?.cancel();
      showcaseAnimation = showcaseImage.animate(
        [{ opacity: .2, translate: '0 12px' }, { opacity: 1, translate: '0 0' }],
        { duration: 450, easing: 'cubic-bezier(.2,.75,.25,1)' }
      );
    }
  });
  showcaseOptions.append(button);
}

showcaseDetails.addEventListener('click', () => openModel(activeFeature));
showcaseOptions.hidden = false;
showcaseDetails.hidden = false;
