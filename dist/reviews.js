(() => {
  const mount = document.querySelector('#review-ui');
  const storageKey = 'spritzsnap-reviews-v1';
  const maxLength = 500;
  const storageCopy = 'Reviews are anonymous and saved in this browser.';
  const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });

  mount.innerHTML = `
    <h2 id="reviews-title">Reviews</h2>
    <div class="review-columns">
      <form class="review-form" id="review-form">
        <h3>Leave a review</h3>
        <fieldset class="review-rating">
          <legend>Rating</legend>
          <div class="review-stars"></div>
        </fieldset>
        <label for="review-text">Your review</label>
        <textarea id="review-text" name="review" rows="4" maxlength="${maxLength}" required></textarea>
        <p class="review-storage" id="review-storage">${storageCopy}</p>
        <button class="button" type="submit">Submit review</button>
        <p class="review-feedback" id="review-feedback" role="status"></p>
      </form>
      <div class="review-history">
        <h3>Recent reviews</h3>
        <p class="review-empty" id="review-empty">No reviews yet.</p>
        <ul class="review-list" id="review-list" aria-label="Recent reviews"></ul>
      </div>
    </div>`;

  const form = mount.querySelector('#review-form');
  const text = mount.querySelector('#review-text');
  const stars = mount.querySelector('.review-stars');
  const feedback = mount.querySelector('#review-feedback');
  const storageNotice = mount.querySelector('#review-storage');
  const empty = mount.querySelector('#review-empty');
  const list = mount.querySelector('#review-list');
  let reviews = [];
  let unsaved = [];

  for (let rating = 1; rating <= 5; rating += 1) {
    const label = document.createElement('label');
    const radio = document.createElement('input');
    const star = document.createElement('span');
    const labelText = rating === 1 ? '1 star' : `${rating} stars`;

    radio.type = 'radio';
    radio.name = 'rating';
    radio.value = String(rating);
    radio.required = true;
    radio.setAttribute('aria-label', labelText);
    star.setAttribute('aria-hidden', 'true');
    star.textContent = '★';
    label.title = labelText;
    label.append(radio, star);
    stars.append(label);
  }

  function readReviews() {
    const raw = window.localStorage.getItem(storageKey);
    let stored;
    try {
      stored = JSON.parse(raw);
    } catch {
      return [];
    }
    return Array.isArray(stored) ? stored.filter(review =>
      review && Number.isInteger(review.rating) && review.rating >= 1 && review.rating <= 5 &&
      typeof review.body === 'string' && review.body.trim() && review.body.length <= maxLength &&
      typeof review.date === 'string' && Number.isFinite(Date.parse(review.date))
    ) : [];
  }

  function showStorageUnavailable() {
    storageNotice.textContent = 'This browser could not save reviews. New reviews appear here until you leave the page.';
  }

  function render(newReview) {
    empty.hidden = reviews.length > 0;
    list.replaceChildren(...reviews.map(review => {
      const item = document.createElement('li');
      const meta = document.createElement('div');
      const scale = document.createElement('span');
      const date = document.createElement('time');
      const body = document.createElement('p');

      item.className = review === newReview ? 'review-card review-card-new' : 'review-card';
      meta.className = 'review-meta';
      scale.className = 'review-score';
      scale.textContent = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
      scale.setAttribute('role', 'img');
      scale.setAttribute('aria-label', `${review.rating} out of 5 stars`);
      date.dateTime = review.date;
      date.textContent = dateFormat.format(new Date(review.date));
      body.textContent = review.body;
      meta.append(scale, date);
      item.append(meta, body);
      return item;
    }));
  }

  try {
    reviews = readReviews();
  } catch {
    showStorageUnavailable();
  }
  render();

  text.addEventListener('input', () => text.setCustomValidity(''));
  form.addEventListener('submit', event => {
    event.preventDefault();

    const data = new FormData(form);
    const rating = Number(data.get('rating'));
    const body = text.value.trim();
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return;
    if (!body || body.length > maxLength) {
      text.setCustomValidity('Enter a review of 1 to 500 characters.');
      text.reportValidity();
      return;
    }

    const review = { rating, body, date: new Date().toISOString() };
    try {
      const nextReviews = [review, ...unsaved, ...readReviews()];
      window.localStorage.setItem(storageKey, JSON.stringify(nextReviews));
      reviews = nextReviews;
      unsaved = [];
      storageNotice.textContent = storageCopy;
      feedback.textContent = 'Review saved in this browser.';
    } catch {
      unsaved = [review, ...unsaved];
      reviews = [review, ...reviews];
      showStorageUnavailable();
      feedback.textContent = 'Review added for this visit.';
    }
    form.reset();
    render(review);
  });
})();
