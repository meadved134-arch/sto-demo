document.addEventListener('DOMContentLoaded', () => {
  // 0. Branded Preloader Dismissal
  const preloader = document.getElementById('applePreloader');
  if (preloader) {
    const startTs = window.__PRELOADER_T0 || performance.now();
    const minHoldMs = 750;
    const maxHoldMs = 2200;
    let closed = false;

    const hidePreloader = () => {
      if (closed) return;
      closed = true;
      preloader.classList.add('is-hidden');
      setTimeout(() => {
        preloader.style.display = 'none';
      }, 460);
    };

    const scheduleHide = () => {
      const elapsed = performance.now() - startTs;
      const wait = Math.max(0, minHoldMs - elapsed);
      setTimeout(hidePreloader, wait);
    };

    if (document.readyState === 'complete') {
      scheduleHide();
    } else {
      window.addEventListener('load', scheduleHide, { once: true });
    }
    setTimeout(hidePreloader, maxHoldMs);
  }

  // 0.5 Sticky Navigation & Mobile Hamburger Menu
  const navBar = document.querySelector('.apple-nav-bar');
  const navToggle = document.getElementById('appleNavToggle');
  const mobileMenu = document.getElementById('appleMobileMenu');
  const mobileBackdrop = mobileMenu?.querySelector('.apple-mobile-menu__backdrop');
  const mobileNavLinks = mobileMenu?.querySelectorAll('.apple-mobile-menu__link') || [];

  const syncNavMetrics = () => {
    if (!navBar) return;
    const rect = navBar.getBoundingClientRect();
    const bottomPx = Math.max(52, Math.round(rect.bottom));
    document.documentElement.style.setProperty('--apple-nav-bottom', `${bottomPx}px`);
    const island = document.querySelector('.apple-island-wrap');
    const threshold = island ? Math.max(12, island.offsetHeight - 4) : 16;
    navBar.classList.toggle('is-stuck', window.scrollY >= threshold);
  };

  const setMobileMenuOpen = (open) => {
    if (!mobileMenu || !navToggle) return;
    if (open) syncNavMetrics();
    mobileMenu.classList.toggle('is-open', open);
    navToggle.classList.toggle('is-active', open);
    navBar?.classList.toggle('is-menu-open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    mobileMenu.setAttribute('aria-hidden', open ? 'false' : 'true');
  };

  if (navBar) {
    syncNavMetrics();
    window.addEventListener('scroll', syncNavMetrics, { passive: true });
    window.addEventListener('resize', () => {
      syncNavMetrics();
      if (window.innerWidth > 768 && mobileMenu?.classList.contains('is-open')) {
        setMobileMenuOpen(false);
      }
    }, { passive: true });
  }

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      setMobileMenuOpen(!mobileMenu.classList.contains('is-open'));
    });

    mobileBackdrop?.addEventListener('click', () => setMobileMenuOpen(false));
    mobileBackdrop?.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });
    mobileBackdrop?.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

    mobileNavLinks.forEach(link => {
      link.addEventListener('click', () => setMobileMenuOpen(false));
    });
  }

  // 1. iOS Segmented Control Tab Filtering
  const tabs = document.querySelectorAll('.apple-tab');
  const cards = document.querySelectorAll('.apple-service-card');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const filter = tab.getAttribute('data-filter');

      cards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          card.style.display = 'flex';
          card.style.opacity = '0';
          card.style.transform = 'translateY(8px)';
          requestAnimationFrame(() => {
            card.style.transition = 'opacity 240ms cubic-bezier(0.25, 1, 0.5, 1), transform 240ms cubic-bezier(0.25, 1, 0.5, 1)';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          });
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // 2. Phone Input Mask (+7 (___) ___-__-__)
  const applyPhoneMask = (input) => {
    input.addEventListener('input', () => {
      let value = input.value.replace(/\D/g, '');
      if (value.startsWith('7') || value.startsWith('8')) {
        value = value.substring(1);
      }
      value = value.substring(0, 10);

      let formatted = '+7';
      if (value.length > 0) formatted += ' (' + value.substring(0, 3);
      if (value.length >= 3) formatted += ') ' + value.substring(3, 6);
      if (value.length >= 6) formatted += '-' + value.substring(6, 8);
      if (value.length >= 8) formatted += '-' + value.substring(8, 10);

      input.value = formatted;
    });

    input.addEventListener('focus', () => {
      if (!input.value) input.value = '+7 (';
    });

    input.addEventListener('blur', () => {
      if (input.value === '+7 (' || input.value === '+7') input.value = '';
    });
  };

  document.querySelectorAll('input[type="tel"]').forEach(applyPhoneMask);

  // 3. Apple Modal Sheet Interaction
  const sheetBackdrop = document.getElementById('appleSheetModal');
  const sheetCloseBtn = document.getElementById('appleSheetClose');
  const sheetSelect = document.getElementById('sheetService');
  const sheetEl = document.querySelector('.apple-sheet');

  const openSheet = (serviceName = '') => {
    if (sheetSelect && serviceName) {
      for (const option of sheetSelect.options) {
        if (option.text.includes(serviceName) || option.value.includes(serviceName)) {
          option.selected = true;
          break;
        }
      }
    }

    if (sheetBackdrop) {
      sheetBackdrop.classList.add('is-open');
      const phoneInput = sheetBackdrop.querySelector('input[type="tel"]');
      if (phoneInput) setTimeout(() => phoneInput.focus(), 150);
    }
  };

  const closeSheet = () => {
    if (sheetBackdrop) {
      sheetBackdrop.classList.remove('is-open');
    }
  };

  document.querySelectorAll('[data-open-sheet]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (mobileMenu?.classList.contains('is-open')) {
        setMobileMenuOpen(false);
      }
      const service = btn.getAttribute('data-service') || '';
      openSheet(service);
    });
  });

  if (sheetCloseBtn) {
    sheetCloseBtn.addEventListener('click', closeSheet);
  }

  if (sheetBackdrop) {
    sheetBackdrop.addEventListener('click', (e) => {
      if (e.target === sheetBackdrop) closeSheet();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (sheetBackdrop && sheetBackdrop.classList.contains('is-open')) {
        closeSheet();
      } else if (mobileMenu && mobileMenu.classList.contains('is-open')) {
        setMobileMenuOpen(false);
      }
    }
  });

  // 4. Mobile Sheet Touch Dismissal (Direct 1:1 Gesture Tracking)
  if (sheetEl) {
    let startY = 0;
    let currentY = 0;
    let isDragging = false;

    sheetEl.addEventListener('touchstart', (e) => {
      if (window.innerWidth <= 768) {
        startY = e.touches[0].clientY;
        isDragging = true;
      }
    }, { passive: true });

    sheetEl.addEventListener('touchmove', (e) => {
      if (!isDragging) return;
      currentY = e.touches[0].clientY;
      const diffY = currentY - startY;
      if (diffY > 0) {
        sheetEl.style.transform = `translateY(${diffY}px)`;
      }
    }, { passive: true });

    sheetEl.addEventListener('touchend', () => {
      if (!isDragging) return;
      isDragging = false;
      const diffY = currentY - startY;
      sheetEl.style.transition = 'transform 240ms cubic-bezier(0.25, 1, 0.5, 1)';
      if (diffY > 120) {
        closeSheet();
      } else {
        sheetEl.style.transform = 'translateY(0)';
      }
      setTimeout(() => {
        sheetEl.style.transition = '';
      }, 250);
    });
  }

  // 5. Direct Touch Video Play Trigger (for iOS / Android low-power mode)
  const heroCard = document.querySelector('.apple-hero-card');
  const heroVideo = document.querySelector('.apple-hero-card__video');
  if (heroCard && heroVideo) {
    heroCard.style.cursor = 'pointer';
    heroCard.addEventListener('click', () => {
      if (heroVideo.paused) {
        heroVideo.play().catch(() => {});
      }
    });
  }

  // 6. Booking Form Submission (Demo stub or Live Supabase + Telegram via APP_CONFIG)
  const form = document.getElementById('appleBookingForm');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Отправка...';

      const phone = (document.getElementById('sheetPhone')?.value || '').trim();
      const car = (document.getElementById('sheetCar')?.value || '').trim();
      const service = (document.getElementById('sheetService')?.value || '').trim();
      const cfg = window.APP_CONFIG || {};
      const companyName = form.getAttribute('data-company-name') || cfg.companyName || 'автосервиса';
      const companyAddress = form.getAttribute('data-company-address') || cfg.companyAddress || '';

      try {
        if (cfg.supabaseUrl && cfg.supabaseAnonKey) {
          await fetch(`${cfg.supabaseUrl}/rest/v1/leads`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'apikey': cfg.supabaseAnonKey,
              'Authorization': `Bearer ${cfg.supabaseAnonKey}`,
              'Prefer': 'return=minimal'
            },
            body: JSON.stringify({
              company_slug: cfg.slug || '',
              company_name: companyName,
              phone,
              car_model: car,
              service,
              source_url: window.location.href
            })
          });
        }

        if (cfg.telegramWebhookUrl) {
          await fetch(cfg.telegramWebhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ companyName, phone, car, service })
          });
        }

        submitBtn.textContent = 'Подтверждено';
        submitBtn.style.backgroundColor = 'var(--apple-green)';

        setTimeout(() => {
          const isDemo = form.getAttribute('data-demo-mode') !== 'false' && !cfg.supabaseUrl;
          const placeInfo = companyAddress ? ` (${companyAddress})` : '';
          if (isDemo) {
            alert(`Тестовая заявка для «${companyName}»${placeInfo} сформирована.\n\nДемо-режим: при запуске сайта все заявки будут моментально приходить вам в Telegram и базу клиентов.`);
          } else {
            alert(`Заявка принята! Мастер «${companyName}»${placeInfo} свяжется с вами для согласования времени заезда.`);
          }
          form.reset();
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
          submitBtn.style.backgroundColor = '';
          closeSheet();
        }, 350);
      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        alert('Не удалось отправить заявку. Позвоните по телефону, указанному на сайте.');
      }
    });
  }
});
