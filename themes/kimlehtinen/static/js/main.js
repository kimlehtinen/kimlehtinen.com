(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Theme Toggle (Light / Dark with localStorage persistence)
     ------------------------------------------------------------------------ */
  function initThemeToggle() {
    var toggleBtn = document.getElementById('theme-toggle');
    if (!toggleBtn) return;

    toggleBtn.addEventListener('click', function () {
      var current = document.documentElement.getAttribute('data-theme');
      var next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try {
        localStorage.setItem('theme', next);
      } catch (e) {}
    });

    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
        try {
          if (!localStorage.getItem('theme')) {
            document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
          }
        } catch (err) {}
      });
    }
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    var menuBtn = document.getElementById('mobile-menu-toggle');
    var drawer = document.getElementById('mobile-drawer');
    if (!menuBtn || !drawer) return;

    function setOpen(open) {
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      drawer.classList.toggle('is-open', open);
    }

    menuBtn.addEventListener('click', function () {
      var isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
      setOpen(!isOpen);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpen(false);
        menuBtn.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 768 && drawer.classList.contains('is-open')) {
        setOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Reading Progress Bar (Blog Articles)
     ------------------------------------------------------------------------ */
  function initReadingProgress() {
    var bar = document.getElementById('reading-progress');
    if (!bar) return;

    var ticking = false;

    function updateProgress() {
      var scrollTop = window.scrollY || document.documentElement.scrollTop;
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      bar.style.width = pct.toFixed(2) + '%';
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(updateProgress);
        ticking = true;
      }
    }, { passive: true });

    updateProgress();
  }

  /* ------------------------------------------------------------------------
     Interactive Tag / Category Filter Bars (Blog & Blogroll)
     ------------------------------------------------------------------------ */
  function initFilterBars() {
    var groups = document.querySelectorAll('[data-filter-group]');
    groups.forEach(function (group) {
      var groupName = group.getAttribute('data-filter-group');
      var buttons = group.querySelectorAll('[data-filter]');
      var items = document.querySelectorAll('[data-filter-item="' + groupName + '"]');
      if (!buttons.length || !items.length) return;

      buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var selected = btn.getAttribute('data-filter');

          buttons.forEach(function (b) {
            b.classList.toggle('is-active', b === btn);
          });

          items.forEach(function (item) {
            if (selected === 'all') {
              item.classList.remove('is-hidden');
              return;
            }
            var rawTags = item.getAttribute('data-tags') || '';
            var tags = rawTags.split('|').filter(Boolean);
            var matches = tags.indexOf(selected) !== -1;
            item.classList.toggle('is-hidden', !matches);
          });
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     Code Block Enhancement (Language Badge + Copy Button)
     ------------------------------------------------------------------------ */
  function initCodeBlocks() {
    var copyLabel = document.body.getAttribute('data-copy') || 'Copy';
    var copiedLabel = document.body.getAttribute('data-copied') || 'Copied';

    var highlights = document.querySelectorAll('.prose div.highlight');
    highlights.forEach(function (highlight) {
      if (highlight.parentElement && highlight.parentElement.classList.contains('code-block-wrapper')) {
        return;
      }

      var codeEl = highlight.querySelector('code');
      var lang = codeEl ? (codeEl.getAttribute('data-lang') || '') : '';
      if (lang === 'fallback') lang = 'text';

      var wrapper = document.createElement('div');
      wrapper.className = 'code-block-wrapper';

      var header = document.createElement('div');
      header.className = 'code-block-header';

      var langSpan = document.createElement('span');
      langSpan.className = 'code-block-lang';
      langSpan.textContent = lang || 'code';

      var copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'code-copy-btn';
      copyBtn.textContent = copyLabel;

      copyBtn.addEventListener('click', function () {
        var text = codeEl ? codeEl.innerText : highlight.innerText;
        if (!navigator.clipboard) return;
        navigator.clipboard.writeText(text).then(function () {
          copyBtn.textContent = copiedLabel;
          copyBtn.classList.add('is-copied');
          setTimeout(function () {
            copyBtn.textContent = copyLabel;
            copyBtn.classList.remove('is-copied');
          }, 1800);
        });
      });

      header.appendChild(langSpan);
      header.appendChild(copyBtn);

      highlight.parentNode.insertBefore(wrapper, highlight);
      wrapper.appendChild(header);
      wrapper.appendChild(highlight);
    });
  }

  /* ------------------------------------------------------------------------
     Modern Photo Gallery Carousel
     ------------------------------------------------------------------------ */
  function initGalleries() {
    var galleries = document.querySelectorAll('[data-gallery]');
    galleries.forEach(function (gallery) {
      var slides = gallery.querySelectorAll('[data-gallery-slide]');
      var thumbs = gallery.querySelectorAll('[data-gallery-thumb]');
      var prevBtn = gallery.querySelector('[data-gallery-prev]');
      var nextBtn = gallery.querySelector('[data-gallery-next]');
      var fullscreenBtn = gallery.querySelector('[data-gallery-fullscreen]');
      var counter = gallery.querySelector('[data-gallery-counter]');
      var captionEl = gallery.querySelector('[data-gallery-caption]');
      var dateEl = gallery.querySelector('[data-gallery-date]');
      var stage = gallery.querySelector('.gallery-stage');

      if (!slides.length) return;

      var activeIndex = 0;
      var lightbox = null;
      var lbImg = null;
      var lbCounter = null;
      var lbCaption = null;
      var lbDate = null;

      function updateLightbox() {
        if (!lightbox || !lightbox.classList.contains('is-open')) return;
        var activeSlideImg = slides[activeIndex].querySelector('img');
        var activeThumb = thumbs[activeIndex];
        if (lbImg && activeSlideImg) {
          lbImg.src = activeSlideImg.getAttribute('src');
          lbImg.alt = activeSlideImg.getAttribute('alt') || '';
        }
        if (lbCounter) {
          lbCounter.textContent = (activeIndex + 1) + ' / ' + slides.length;
        }
        if (activeThumb) {
          if (lbCaption) lbCaption.textContent = activeThumb.getAttribute('data-caption') || '';
          if (lbDate) lbDate.textContent = activeThumb.getAttribute('data-date') || '';
        }
      }

      function closeLightbox() {
        if (!lightbox) return;
        lightbox.classList.remove('is-open');
        document.body.style.overflow = '';
      }

      function ensureLightbox() {
        if (lightbox) return;
        lightbox = document.createElement('div');
        lightbox.className = 'gallery-lightbox';
        lightbox.setAttribute('role', 'dialog');
        lightbox.setAttribute('aria-modal', 'true');
        lightbox.setAttribute('aria-label', 'Fullscreen photo viewer');
        lightbox.innerHTML =
          '<div class="gallery-lightbox-top">' +
            '<div class="gallery-counter" data-lb-counter></div>' +
            '<button type="button" class="gallery-lightbox-close" data-lb-close aria-label="Close fullscreen">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                '<line x1="18" y1="6" x2="6" y2="18"></line>' +
                '<line x1="6" y1="6" x2="18" y2="18"></line>' +
              '</svg>' +
            '</button>' +
          '</div>' +
          '<button type="button" class="gallery-btn gallery-btn-prev" data-lb-prev aria-label="Previous photo">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg>' +
          '</button>' +
          '<div class="gallery-lightbox-body">' +
            '<img class="gallery-lightbox-img" data-lb-img src="" alt="">' +
          '</div>' +
          '<button type="button" class="gallery-btn gallery-btn-next" data-lb-next aria-label="Next photo">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg>' +
          '</button>' +
          '<div class="gallery-lightbox-caption">' +
            '<p class="gallery-lightbox-caption-title" data-lb-caption></p>' +
            '<p class="gallery-lightbox-caption-date" data-lb-date></p>' +
          '</div>';

        document.body.appendChild(lightbox);

        lbImg = lightbox.querySelector('[data-lb-img]');
        lbCounter = lightbox.querySelector('[data-lb-counter]');
        lbCaption = lightbox.querySelector('[data-lb-caption]');
        lbDate = lightbox.querySelector('[data-lb-date]');

        lightbox.querySelector('[data-lb-close]').addEventListener('click', closeLightbox);
        lightbox.querySelector('[data-lb-prev]').addEventListener('click', function () {
          show(activeIndex - 1);
        });
        lightbox.querySelector('[data-lb-next]').addEventListener('click', function () {
          show(activeIndex + 1);
        });
        lightbox.addEventListener('click', function (e) {
          if (e.target === lightbox || e.target.classList.contains('gallery-lightbox-body')) {
            closeLightbox();
          }
        });

        var lbTouchStartX = 0;
        lightbox.addEventListener('touchstart', function (e) {
          if (e.changedTouches && e.changedTouches.length) {
            lbTouchStartX = e.changedTouches[0].clientX;
          }
        }, { passive: true });
        lightbox.addEventListener('touchend', function (e) {
          if (!e.changedTouches || !e.changedTouches.length) return;
          var diff = e.changedTouches[0].clientX - lbTouchStartX;
          if (Math.abs(diff) > 40) {
            show(diff < 0 ? activeIndex + 1 : activeIndex - 1);
          }
        }, { passive: true });
      }

      function openLightbox() {
        ensureLightbox();
        lightbox.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        updateLightbox();
      }

      function show(index) {
        activeIndex = (index + slides.length) % slides.length;

        slides.forEach(function (slide, i) {
          slide.classList.toggle('is-active', i === activeIndex);
        });

        thumbs.forEach(function (thumb, i) {
          var isCurrent = i === activeIndex;
          thumb.classList.toggle('is-active', isCurrent);
          thumb.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
        });

        if (counter) {
          counter.textContent = (activeIndex + 1) + ' / ' + slides.length;
        }

        var activeThumb = thumbs[activeIndex];
        if (activeThumb) {
          if (captionEl) captionEl.textContent = activeThumb.getAttribute('data-caption') || '';
          if (dateEl) dateEl.textContent = activeThumb.getAttribute('data-date') || '';
        }

        updateLightbox();
      }

      if (fullscreenBtn) {
        fullscreenBtn.addEventListener('click', openLightbox);
      }

      slides.forEach(function (slide) {
        var img = slide.querySelector('img');
        if (img) {
          img.addEventListener('click', openLightbox);
        }
      });

      document.addEventListener('keydown', function (e) {
        if (!lightbox || !lightbox.classList.contains('is-open')) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          closeLightbox();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          show(activeIndex - 1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          show(activeIndex + 1);
        }
      });

      if (prevBtn) {
        prevBtn.addEventListener('click', function () {
          show(activeIndex - 1);
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          show(activeIndex + 1);
        });
      }

      thumbs.forEach(function (thumb, i) {
        thumb.addEventListener('click', function () {
          show(i);
        });
      });

      gallery.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          show(activeIndex - 1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          show(activeIndex + 1);
        }
      });

      // Touch swipe support on mobile
      if (stage) {
        var touchStartX = 0;
        stage.addEventListener('touchstart', function (e) {
          if (e.changedTouches && e.changedTouches.length) {
            touchStartX = e.changedTouches[0].clientX;
          }
        }, { passive: true });

        stage.addEventListener('touchend', function (e) {
          if (!e.changedTouches || !e.changedTouches.length) return;
          var diff = e.changedTouches[0].clientX - touchStartX;
          if (Math.abs(diff) > 40) {
            show(diff < 0 ? activeIndex + 1 : activeIndex - 1);
          }
        }, { passive: true });
      }

      show(0);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initThemeToggle();
    initMobileMenu();
    initReadingProgress();
    initFilterBars();
    initCodeBlocks();
    initGalleries();
  });
})();
