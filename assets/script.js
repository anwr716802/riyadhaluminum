(function () {
  document.documentElement.classList.add('js-anim');

  // Mobile nav toggle
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Scroll progress, sticky header & back-to-top
  var bar = document.querySelector('.scroll-progress');
  var header = document.querySelector('.site-header');
  var topBtn = document.querySelector('.fab-top');
  function onScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle('is-scrolled', y > 16);
    if (topBtn) topBtn.classList.toggle('is-show', y > 360);
    if (bar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? Math.min(100, Math.max(0, (y / h) * 100)) : 0) + '%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (topBtn) topBtn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  // Scroll reveal
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
    setTimeout(function () {
      var vh = window.innerHeight || 800;
      reveals.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.width > 0 && r.top < vh * 1.05) el.classList.add('is-visible');
      });
    }, 80);
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // Gallery category filter
  var filterBtns = document.querySelectorAll('.filter-btn');
  var galleryItems = document.querySelectorAll('.gallery-item[data-cat]');
  if (filterBtns.length && galleryItems.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.getAttribute('data-filter');
        filterBtns.forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        galleryItems.forEach(function (item) {
          var show = cat === 'all' || item.getAttribute('data-cat') === cat;
          item.hidden = !show;
          if (show) item.classList.add('is-visible');
        });
      });
    });
  }

  // Fullscreen Lightbox with Prev/Next navigation
  var lb = document.getElementById('lightbox');
  if (lb) {
    var lbImg = lb.querySelector('.lightbox-img');
    var lbCap = lb.querySelector('.lightbox-cap');
    var lbClose = lb.querySelector('.lightbox-close');
    var lbPrev = lb.querySelector('.lightbox-prev');
    var lbNext = lb.querySelector('.lightbox-next');
    var activeImgs = [];
    var currentIdx = 0;

    function getVisibleImgs() {
      return Array.prototype.slice.call(document.querySelectorAll('.gallery-thumb img')).filter(function (img) {
        var item = img.closest('.gallery-item');
        return !item || !item.hidden;
      });
    }

    function showAt(idx) {
      if (!activeImgs.length) return;
      currentIdx = (idx + activeImgs.length) % activeImgs.length;
      var img = activeImgs[currentIdx];
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt || '';
      var fig = img.closest('figure');
      var cap = fig ? fig.querySelector('.cap-title') : null;
      lbCap.textContent = cap ? cap.textContent : img.alt || '';
    }

    function openLb(img) {
      activeImgs = getVisibleImgs();
      var idx = activeImgs.indexOf(img);
      showAt(idx >= 0 ? idx : 0);
      lb.classList.add('is-open');
      lb.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeLb() {
      lb.classList.remove('is-open');
      lb.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    document.querySelectorAll('.gallery-thumb').forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        var img = thumb.querySelector('img');
        if (img) openLb(img);
      });
    });

    if (lbClose) lbClose.addEventListener('click', closeLb);
    if (lbPrev) lbPrev.addEventListener('click', function (e) { e.stopPropagation(); showAt(currentIdx - 1); });
    if (lbNext) lbNext.addEventListener('click', function (e) { e.stopPropagation(); showAt(currentIdx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowRight') showAt(currentIdx - 1);
      if (e.key === 'ArrowLeft') showAt(currentIdx + 1);
    });
  }

  // Quote & Free Measurement Form -> WhatsApp
  document.querySelectorAll('form.quote-form').forEach(function (form) {
    var status = form.querySelector('.form-status');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = ((form.querySelector('[name="name"]') || {}).value || '').trim();
      var phone = ((form.querySelector('[name="phone"]') || {}).value || '').trim();
      var area = ((form.querySelector('[name="area"]') || {}).value || '').trim();
      var kitchenType = ((form.querySelector('[name="kitchen_type"]') || {}).value || '').trim();
      var notes = ((form.querySelector('[name="notes"]') || {}).value || '').trim();

      if (!name || !phone || !area || !kitchenType) {
        if (status) status.textContent = 'فضلاً أكمل الاسم ورقم الجوال والحي في الرياض ونوع المطبخ المطلوب.';
        return;
      }

      var msg = 'طلب معاينة مجانية / تسعيرة — موقع الألمنيوم:\n' +
        'الاسم: ' + name + '\n' +
        'رقم الجوال: ' + phone + '\n' +
        'الحي في الرياض: ' + area + '\n' +
        'نوع المطبخ المطلوب: ' + kitchenType +
        (notes ? '\nملاحظات إضافية: ' + notes : '');

      if (status) status.textContent = 'جاري فتح واتساب بتفاصيل طلب المعاينة...';
      window.open('https://wa.me/966597730654?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    });
  });
})();
