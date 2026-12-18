/* Load the original product videos only when their description becomes visible. */
(() => {
  'use strict';
  const videos = document.querySelectorAll('video[data-video-src]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function show(video) {
    if (!video.hasAttribute('src')) {
      video.preload = 'metadata';
      video.src = video.dataset.videoSrc;
      video.load();
    }
    if (video.hasAttribute('data-autoplay') && !reducedMotion.matches) {
      video.play().catch(() => {});
    }
  }
  if (!('IntersectionObserver' in window)) {
    videos.forEach(show);
    return;
  }
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (isIntersecting) show(target);
      else target.pause();
    }
  }, {rootMargin: '200px 0px'});
  videos.forEach(video => observer.observe(video));
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) videos.forEach(video => video.pause());
  });
})();
