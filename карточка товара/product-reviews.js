/* Local review filtering: saved reviews only; no AJAX requests or submissions. */
(() => {
  'use strict';
  const section = document.getElementById('reviews_ratings');
  if (!section) return;
  const buttons = [...section.querySelectorAll('[data-review-rating]')];
  const cards = [...section.querySelectorAll('.reviews-ratings__review')].map(review => ({
    element: review.closest('.reviews-ratings__item'),
    rating: Number(review.querySelector('.reviews-ratings__variations-rating-quantity')?.textContent.trim())
  }));
  const status = section.querySelector('[data-review-status]');
  const empty = section.querySelector('[data-review-empty]');
  let selected = 0;

  function readRating() {
    const raw = new URL(location.href).searchParams.get('review_rating');
    return /^[1-5]$/.test(raw || '') ? Number(raw) : 0;
  }
  function apply(rating) {
    selected = rating;
    let visible = 0;
    for (const card of cards) {
      card.element.hidden = rating !== 0 && card.rating !== rating;
      if (!card.element.hidden) visible++;
    }
    for (const button of buttons) {
      const score = Number(button.dataset.reviewRating);
      const count = score ? cards.filter(card => card.rating === score).length : cards.length;
      button.setAttribute('aria-pressed', String(score === rating));
      button.querySelector('[data-review-count]').textContent = `(${count})`;
      if (score) {
        button.setAttribute('aria-label', `${button.dataset.reviewCaption}, оценка ${score} из 5, отзывов: ${count}`);
        button.querySelector('.product-rating-bar__progress').style.width = `${cards.length ? count / cards.length * 100 : 0}%`;
      }
    }
    status.textContent = rating
      ? `Оценка ${rating} из 5. Показано отзывов: ${visible} из ${cards.length}`
      : `Показаны все отзывы: ${cards.length}`;
    empty.hidden = visible !== 0;
    empty.textContent = rating ? `Отзывов с оценкой ${rating} пока нет. Выберите другую оценку или «Все отзывы».` : 'Отзывов пока нет.';
  }
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const score = Number(button.dataset.reviewRating);
      const next = score === selected ? 0 : score;
      const url = new URL(location.href);
      try {
        // The unfiltered review view is the first history entry for this task.
        if (url.hash !== '#reviews_ratings') {
          url.hash = 'reviews_ratings';
          history.replaceState(history.state, '', url);
        }
        if (next) url.searchParams.set('review_rating', String(next));
        else url.searchParams.delete('review_rating');
        if (url.href !== location.href) history.pushState(null, '', url);
      } catch { /* Filtering also works when file:// history is restricted. */ }
      apply(next);
    });
  }
  window.addEventListener('popstate', () => {
    apply(readRating());
    if (location.hash === '#reviews_ratings') window.samsungOffline.selectTab('reviews_ratings');
  });
  apply(readRating());
  if (readRating() || location.hash === '#reviews_ratings') window.samsungOffline.selectTab('reviews_ratings');
})();
