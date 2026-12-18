/* Presentation-only bonus estimate. Does not change prices, orders or balances. */
(() => {
  'use strict';
  const row = document.querySelector('[data-product-bonus]');
  const price = document.querySelector('.good-page__price-current .price__current');
  if (!row || !price) return;

  const value = row.querySelector('[data-bonus-value]');
  const info = row.querySelector('[data-bonus-info]');
  const rate = Number(row.dataset.bonusRate);
  const numbers = new Intl.NumberFormat('ru-RU', {maximumFractionDigits: 0});
  const plurals = new Intl.PluralRules('ru-RU');
  const pointNames = {one: 'бонуса', few: 'бонусов', many: 'бонусов', other: 'бонусов'};
  const mobilePrice = document.querySelector('.client-mobile-purchase-price');
  let mobileBonus;
  if (mobilePrice) {
    const amount = document.createElement('div');
    amount.className = 'client-mobile-purchase-amount';
    mobilePrice.before(amount);
    amount.append(mobilePrice);
    mobileBonus = document.createElement('span');
    mobileBonus.className = 'client-mobile-purchase-bonus';
    amount.append(mobileBonus);
  }

  function sync() {
    const text = price.textContent.trim();
    const amount = text ? Number(text.replace(/[^\d,.-]/g, '').replace(',', '.')) : NaN;
    const estimate = amount * rate / 100;
    const points = Math.round(estimate);
    const valid = Number.isFinite(estimate) && amount > 0 && rate > 0 && points > 0;
    const label = valid
      ? `до ${numbers.format(points)} ${pointNames[plurals.select(points)]}`
      : `${numbers.format(rate)}% бонусами`;
    value.textContent = label;
    if (mobileBonus) {
      mobileBonus.textContent = label;
      mobileBonus.setAttribute('aria-label', valid ? `До ${numbers.format(points)} ${pointNames[plurals.select(points)]} за покупку` : label);
    }
  }

  if (window.samsungOffline?.show) {
    info.hidden = false;
    info.addEventListener('click', () => {
      const dialog = window.samsungOffline.show('Бонусы за покупку', `
        <p class="client-bonus-dialog__amount"></p>
        <p>Предварительный расчёт — ${numbers.format(rate)}% от текущей цены товара. Точное начисление зависит от итоговой суммы покупки и правил программы.</p>
        <p>Бонусы начисляются участникам программы в течение 15 дней после покупки. Для участия зарегистрируйтесь на сайте или в магазине.</p>
        <p>Это начисление за покупку. Доступное списание бонусов определяется отдельно.</p>
        <a href="https://online-samsung.ru/bonus" target="_blank" rel="noopener">Условия бонусной программы</a>
      `, 'client-bonus-dialog');
      dialog.querySelector('.client-bonus-dialog__amount').textContent = value.textContent;
    });
  }
  sync();
  new MutationObserver(sync).observe(price, {childList: true, subtree: true, characterData: true});
})();
