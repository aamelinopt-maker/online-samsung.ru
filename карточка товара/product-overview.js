/* Arrange the overview before the browser can paint its desktop DOM on mobile. */
(() => {
  'use strict';
  const page = document.querySelector('.good-page--client-layout');
  // Keep the photo's previous responsive width while the content shell narrows.
  const layoutViewport = document.getElementById('main-content');
  if (layoutViewport) {
    let previousLayoutWidth;
    const syncLayoutWidth = () => {
      const width = layoutViewport.getBoundingClientRect().width;
      if (width === previousLayoutWidth) return;
      previousLayoutWidth = width;
      layoutViewport.style.setProperty('--client-layout-available-width', `${width}px`);
    };
    syncLayoutWidth();
    new ResizeObserver(syncLayoutWidth).observe(layoutViewport);
  }

  const content = page.querySelector('.good-page__content');
  const purchase = page.querySelector('.good-page__description');
  const parameters = page.querySelector('.client-parameters-column');
  const priceCard = page.querySelector('.client-price-card');
  const priceInfo = priceCard.querySelector('.good-page__price-info');
  const mainBuying = page.querySelector('.good-page__buying');
  const compactLayout = window.matchMedia('(max-width: 1599px)');
  const mobileLayout = window.matchMedia('(max-width: 700px)');
  const galleryColumn = page.querySelector('.client-gallery-column');
  const productRating = page.querySelector('.client-rating');
  const productActions = page.querySelector('.good-page__action-data');
  const allSpecifications = parameters.querySelector('.client-all-specs');
  // Original anchors restore the existing desktop DOM after a mobile resize.
  const desktopSlots = new Map([parameters, productRating,
    productActions, allSpecifications].map(node => {
    const anchor = document.createComment('mobile layout restore point');
    node.before(anchor);
    return [node, anchor];
  }));
  let wasMobile = false;
  function arrangeProduct() {
    if (mobileLayout.matches) {
      content.insertBefore(productRating, galleryColumn);
      purchase.prepend(parameters);
      mainBuying.append(productActions);
      parameters.append(allSpecifications);
      wasMobile = true;
      return;
    }
    if (wasMobile) {
      desktopSlots.forEach((anchor, node) => anchor.after(node));
      wasMobile = false;
    }
    if (compactLayout.matches) {
      if (productRating.nextElementSibling !== priceInfo) priceCard.insertBefore(productRating, priceInfo);
      const target = priceCard.querySelector('.client-payment-options');
      if (parameters.parentElement !== priceCard || parameters.nextElementSibling !== target) priceCard.insertBefore(parameters, target);
    } else {
      if (parameters.parentElement !== content) content.insertBefore(parameters, purchase);
      if (productRating.parentElement !== parameters) desktopSlots.get(productRating).after(productRating);
    }
  }
  compactLayout.addEventListener('change', arrangeProduct);
  mobileLayout.addEventListener('change', arrangeProduct);
  arrangeProduct();

  const promotions = page.querySelector('.product_stocks .badges');
  if (promotions) {
    const badges = [...promotions.querySelectorAll('.badge')];
    const all = promotions.querySelector('.client-all-promos');
    function fitPromotions() {
      if (!promotions.clientWidth || !all) return;
      badges.forEach(badge => badge.classList.remove('client-promo-overflow'));
      let visible = badges.length;
      const fitsTwoRows = () => {
        const rows = [];
        for (const item of [...badges.slice(0, visible), all]) {
          // Keep complete captions and use layout coordinates unaffected by the hover lift.
          if (item.scrollWidth > item.clientWidth + 1) return false;
          // Vertically centered pills and the shorter full-list button share a row.
          const center = item.offsetTop + item.offsetHeight / 2;
          if (!rows.some(row => Math.abs(row - center) <= 1)) rows.push(center);
          if (rows.length > 2) return false;
        }
        return true;
      };
      // Keep the longest ordered prefix that fits together with the all-promotions button.
      while (visible && !fitsTwoRows()) {
        badges[--visible].classList.add('client-promo-overflow');
      }
    }
    let previousWidth;
    new ResizeObserver(entries => {
      const width = entries[0].contentRect.width;
      if (width !== previousWidth) { previousWidth = width; fitPromotions(); }
    }).observe(promotions);
    document.fonts.ready.then(fitPromotions);
    window.addEventListener('load', fitPromotions);
    fitPromotions();
  }

  const gallery = galleryColumn.querySelector('.product-gallery');
  const artwork = gallery.querySelector('.client-gallery-artwork');
  const galleryFrame = gallery.querySelector('.product-gallery__image-wrapper');
  const memory = parameters.querySelector('.good-page__memory');
  const mobileSideBySide = window.matchMedia('(max-height:760px)');
  const thumbnailCount = gallery.querySelectorAll('.product-gallery__nav-item').length;
  const arrowSpace = 56;
  const maxThumbnailStep = 84;
  const header = document.querySelector('[data-home-chrome] .site-header');
  function sizeMobileGallery() {
    if (!mobileLayout.matches) return;
    const photo = galleryFrame.getBoundingClientRect();
    const controlsBelow = mobileSideBySide.matches ? 0 : Math.max(0, memory.getBoundingClientRect().bottom - photo.bottom);
    // CSS subtracts the fixed purchase dock from the remaining viewport space.
    const reserved = `${Math.ceil(scrollY + photo.top + controlsBelow + 6)}px`;
    if (galleryFrame.style.getPropertyValue('--client-mobile-gallery-reserved') !== reserved) {
      galleryFrame.style.setProperty('--client-mobile-gallery-reserved', reserved);
    }
  }
  const mobileGalleryObserver = new ResizeObserver(sizeMobileGallery);
  [header, productRating, content.querySelector('.client-product-heading'), parameters.querySelector('.good-page__colors'), memory]
    .forEach(element => mobileGalleryObserver.observe(element));
  window.addEventListener('resize', sizeMobileGallery);
  document.fonts.ready.then(sizeMobileGallery);
  sizeMobileGallery();
  const initialTop = Math.ceil(Math.max(0, header.getBoundingClientRect().bottom) + 16);
  page.style.setProperty('--client-gallery-top', initialTop + 'px');
  function sizePhotoRail() {
    if (mobileLayout.matches) return;
    const height = artwork.getBoundingClientRect().height;
    if (!height) return;
    const rows = Math.min(thumbnailCount, Math.max(5, Math.ceil((height - arrowSpace) / maxThumbnailStep)));
    gallery.style.setProperty('--client-photo-height', height + 'px');
    gallery.style.setProperty('--client-visible-thumbnails', String(rows));
  }
  new ResizeObserver(sizePhotoRail).observe(artwork);
  sizePhotoRail();
})();
