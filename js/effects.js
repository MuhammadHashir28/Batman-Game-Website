(() => {
  const root = document.documentElement;
  const tiltSurfaces = [...document.querySelectorAll('.tilt-surface')];
  const revealTargets = [...document.querySelectorAll('.hero-copy, .page-hero > div, .video-copy, .article-card, .intel-card, .contact-card, .purchase-card, .trailer-panel, .feature-card, .store-card, .package-grid article, .timeline > div, .stat-grid article, .gallery img, .news-panel, .news-card, .poster-card')];

  const supportsMotion = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

  const setScrollVars = () => {
    const y = window.scrollY || 0;
    root.style.setProperty('--scroll-y', String(y));
    root.style.setProperty('--scroll-01', String(Math.min(y / 1000, 1)));
  };

  /* Reading progress bar + back-to-top control */
  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  const progressBar = document.createElement('span');
  progress.appendChild(progressBar);
  document.body.appendChild(progress);

  const toTop = document.createElement('button');
  toTop.type = 'button';
  toTop.className = 'back-to-top';
  toTop.setAttribute('aria-label', 'Back to top');
  toTop.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5l-7 7h4v7h6v-7h4z" fill="currentColor"/></svg>';
  document.body.appendChild(toTop);
  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: supportsMotion ? 'smooth' : 'auto' });
  });

  const updateScrollUI = () => {
    const y = window.scrollY || 0;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = `${max > 0 ? Math.min((y / max) * 100, 100) : 0}%`;
    toTop.classList.toggle('is-visible', y > 640);
  };

  setScrollVars();
  updateScrollUI();
  window.addEventListener('scroll', () => {
    setScrollVars();
    updateScrollUI();
  }, { passive: true });
  window.addEventListener('resize', updateScrollUI);

  const onMove = (event, surface) => {
    if (!supportsMotion || !surface) return;
    const r = surface.getBoundingClientRect();
    const px = (event.clientX - r.left) / r.width - 0.5;
    const py = (event.clientY - r.top) / r.height - 0.5;
    surface.style.setProperty('--tilt-x', `${(py * -8).toFixed(2)}deg`);
    surface.style.setProperty('--tilt-y', `${(px * 8).toFixed(2)}deg`);
  };

  const observer = supportsMotion && 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) entry.target.classList.add('is-visible');
    }
  }, { threshold: 0.18 }) : null;

  revealTargets.forEach((el) => {
    el.classList.add('reveal');
    if (observer) observer.observe(el);
    else el.classList.add('is-visible');
  });

  tiltSurfaces.forEach((surface) => {
    if (!supportsMotion) return;
    surface.addEventListener('pointermove', (event) => onMove(event, surface));
    surface.addEventListener('pointerleave', () => {
      surface.style.setProperty('--tilt-x', '0deg');
      surface.style.setProperty('--tilt-y', '0deg');
    });
  });

  /* Mobile navigation toggle */
  const hamburger = document.querySelector('.hamburger');
  const navigation = document.getElementById('navigation');

  if (hamburger && navigation) {
    const toggleNav = () => {
      const isActive = navigation.classList.toggle('active');
      hamburger.classList.toggle('active', isActive);
      hamburger.setAttribute('aria-expanded', String(isActive));
      hamburger.setAttribute('aria-label', isActive ? 'Close navigation menu' : 'Open navigation menu');
      
      // Prevent body scroll when menu is open
      if (isActive) {
        document.body.style.overflow = 'hidden';
        // Focus first menu link for accessibility
        const firstLink = navigation.querySelector('a');
        if (firstLink) {
          setTimeout(() => firstLink.focus(), 150);
        }
      } else {
        document.body.style.overflow = '';
        // Return focus to hamburger button
        hamburger.focus();
      }
    };

    const closeNav = () => {
      navigation.classList.remove('active');
      hamburger.classList.remove('active');
      hamburger.setAttribute('aria-expanded', 'false');
      hamburger.setAttribute('aria-label', 'Open navigation menu');
      document.body.style.overflow = '';
      hamburger.focus();
    };

    hamburger.addEventListener('click', toggleNav);

    // Close menu when a navigation link is clicked
    navigation.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') {
        closeNav();
      }
    });

    // Close menu when clicking the backdrop overlay
    navigation.addEventListener('click', (e) => {
      if (e.target === navigation || e.target.classList.contains('nav-backdrop')) {
        closeNav();
      }
    });

    // Close menu when clicking outside (backdrop)
    document.addEventListener('click', (e) => {
      if (
        navigation.classList.contains('active') &&
        !navigation.contains(e.target) &&
        !hamburger.contains(e.target)
      ) {
        closeNav();
      }
    });

    // Close menu on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navigation.classList.contains('active')) {
        closeNav();
      }
    });

    // Handle window resize to close menu on larger screens
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768 && navigation.classList.contains('active')) {
        closeNav();
      }
    });
  }
})();
