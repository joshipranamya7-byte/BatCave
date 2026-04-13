/* ============================================================
   NEXUS CSE — script.js
   All interactions, animations, and dynamic behavior
   ============================================================ */

'use strict';

// ============================================================
// 1. LOADER
// ============================================================
(function initLoader() {
  const loader     = document.getElementById('loader');
  const fill       = document.getElementById('loaderFill');
  const loaderText = document.getElementById('loaderText');
  const messages   = [
    'INITIALIZING SYSTEM...',
    'LOADING CORE MODULES...',
    'SYNCING DATABASE...',
    'ESTABLISHING NEXUS...',
    'READY.'
  ];

  document.body.classList.add('loading');

  let progress = 0;
  let msgIdx   = 0;

  const interval = setInterval(() => {
    progress += Math.random() * 18 + 5;
    if (progress >= 100) { progress = 100; clearInterval(interval); }

    fill.style.width = progress + '%';

    const newMsgIdx = Math.floor((progress / 100) * (messages.length - 1));
    if (newMsgIdx !== msgIdx) {
      msgIdx = newMsgIdx;
      loaderText.textContent = messages[msgIdx];
    }

    if (progress >= 100) {
      setTimeout(() => {
        loader.classList.add('hidden');
        document.body.classList.remove('loading');
        startRevealObserver();
        startCounters();
      }, 400);
    }
  }, 80);
})();


// ============================================================
// 2. CUSTOM CURSOR
// ============================================================
(function initCursor() {
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (!dot || !ring) return;

  let mouseX = 0, mouseY = 0;
  let ringX  = 0, ringY  = 0;
  let rafId;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.left = mouseX + 'px';
    dot.style.top  = mouseY + 'px';
  });

  function animateRing() {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    ring.style.left = ringX + 'px';
    ring.style.top  = ringY + 'px';
    rafId = requestAnimationFrame(animateRing);
  }
  animateRing();

  // Hover state on interactive elements
  const interactives = 'a, button, .faculty-card, .student-card, .resource-card, .notice-card, .a-card, input, textarea, select';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(interactives)) ring.classList.add('hovering');
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(interactives)) ring.classList.remove('hovering');
  });
})();


// ============================================================
// 3. NAVBAR — scroll behavior + active link
// ============================================================
(function initNavbar() {
  const navbar  = document.getElementById('navbar');
  const links   = document.querySelectorAll('.nav-link');
  const ham     = document.getElementById('hamburger');
  const navList = document.getElementById('navLinks');
  const sections = document.querySelectorAll('section[id]');

  // Scroll styling
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
    updateActiveLink();
  }, { passive: true });

  // Active link update
  function updateActiveLink() {
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 120) {
        current = sec.getAttribute('id');
      }
    });
    links.forEach(link => {
      link.classList.toggle('active', link.dataset.section === current);
    });
  }

  // Hamburger
  ham.addEventListener('click', () => {
    ham.classList.toggle('open');
    navList.classList.toggle('open');
  });

  // Close mobile nav on link click
  links.forEach(link => {
    link.addEventListener('click', () => {
      ham.classList.remove('open');
      navList.classList.remove('open');
    });
  });

  updateActiveLink();
})();


// ============================================================
// 4. SMOOTH SCROLL HELPER
// ============================================================
function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}
window.scrollToSection = scrollToSection;


// ============================================================
// 5. SCROLL REVEAL OBSERVER
// ============================================================
function startRevealObserver() {
  const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Don't unobserve — re-animate if user scrolls back up (optional)
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(el => observer.observe(el));
}


// ============================================================
// 6. COUNTER ANIMATION (Hero Stats)
// ============================================================
function startCounters() {
  const counters = document.querySelectorAll('[data-target]');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const duration = 1800;
      const startTime = performance.now();

      function update(now) {
        const elapsed  = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target);
        if (progress < 1) requestAnimationFrame(update);
      }

      requestAnimationFrame(update);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
}


// ============================================================
// 7. BATCH TABS
// ============================================================
(function initBatchTabs() {
  const tabs   = document.querySelectorAll('.batch-tab');
  const panels = document.querySelectorAll('.batch-panel');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.batch;

      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      panels.forEach(p => {
        p.classList.toggle('active', p.dataset.panel === target);
      });
    });
  });
})();


// ============================================================
// 8. RESOURCES FILTER
// ============================================================
(function initResourceFilter() {
  const btns  = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.resource-card');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      cards.forEach(card => {
        const match = filter === 'all' || card.dataset.type === filter;
        card.classList.toggle('hidden', !match);
        if (match) {
          card.style.animation = 'none';
          void card.offsetWidth; // reflow
          card.style.animation = 'fadeInUp 0.35s ease forwards';
        }
      });
    });
  });
})();


// ============================================================
// 9. CONTACT FORM
// ============================================================
(function initContactForm() {
  const form  = document.getElementById('contactForm');
  const toast = document.getElementById('toast');
  const msg   = document.getElementById('toastMsg');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Simulate sending
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.innerHTML = '<span>Sending...</span>';

    setTimeout(() => {
      msg.textContent = '✓ Message sent successfully!';
      toast.classList.add('show');
      btn.disabled = false;
      btn.innerHTML = '<span>Send Message</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z"/></svg>';
      form.reset();

      setTimeout(() => toast.classList.remove('show'), 4000);
    }, 1400);
  });
})();


// ============================================================
// 10. PARALLAX HERO ORBS
// ============================================================
(function initParallax() {
  const orbs = document.querySelectorAll('.orb');
  if (!orbs.length) return;

  window.addEventListener('mousemove', (e) => {
    const cx = window.innerWidth  / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;

    orbs.forEach((orb, i) => {
      const factor = (i + 1) * 12;
      orb.style.transform = `translate(${dx * factor}px, ${dy * factor}px)`;
    });
  }, { passive: true });
})();


// ============================================================
// 11. MAGNETIC HOVER on primary buttons
// ============================================================
(function initMagneticButtons() {
  const btns = document.querySelectorAll('.btn-primary');

  btns.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect   = btn.getBoundingClientRect();
      const cx     = rect.left + rect.width  / 2;
      const cy     = rect.top  + rect.height / 2;
      const dx     = (e.clientX - cx) * 0.25;
      const dy     = (e.clientY - cy) * 0.25;
      btn.style.transform = `translate(${dx}px, ${dy}px) translateY(-3px)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
})();


// ============================================================
// 12. TYPING EFFECT for hero badge text (subtle)
// ============================================================
(function initHeroGlitch() {
  const chars   = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$';
  const targets = document.querySelectorAll('.section-label');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el       = entry.target;
      const original = el.textContent;
      let iter       = 0;
      const interval = setInterval(() => {
        el.textContent = original.split('').map((char, idx) => {
          if (char === ' ' || char === '/') return char;
          if (idx < iter) return original[idx];
          return chars[Math.floor(Math.random() * chars.length)];
        }).join('');

        iter += 0.6;
        if (iter >= original.length) {
          clearInterval(interval);
          el.textContent = original;
        }
      }, 35);

      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  targets.forEach(el => observer.observe(el));
})();


// ============================================================
// 13. GRID BACKGROUND tilt on hero scroll
// ============================================================
(function initHeroScrollTilt() {
  const grid = document.querySelector('.hero-grid');
  if (!grid) return;

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    grid.style.transform = `translateY(${y * 0.3}px)`;
  }, { passive: true });
})();


// ============================================================
// 14. FACULTY CARD — name glow on hover
// ============================================================
(function initFacultyGlow() {
  document.querySelectorAll('.faculty-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      const name = card.querySelector('.faculty-name');
      if (name) name.style.textShadow = '0 0 20px rgba(124,58,237,0.5)';
    });
    card.addEventListener('mouseleave', () => {
      const name = card.querySelector('.faculty-name');
      if (name) name.style.textShadow = '';
    });
  });
})();


// ============================================================
// 15. NOTICE CARDS — entrance stagger
// ============================================================
(function initNoticeStagger() {
  const notices  = document.querySelectorAll('.notice-card');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const notices = entry.target.querySelectorAll('.notice-card');
        notices.forEach((n, i) => {
          n.style.transitionDelay = `${i * 0.08}s`;
          n.classList.add('visible');
        });
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  const list = document.querySelector('.announcements-list');
  if (list) observer.observe(list);
})();


// ============================================================
// 16. STUDENT CARD — ripple click
// ============================================================
document.querySelectorAll('.student-card').forEach(card => {
  card.addEventListener('click', function(e) {
    const ripple = document.createElement('span');
    const rect   = card.getBoundingClientRect();
    const size   = 100;

    ripple.style.cssText = `
      position: absolute;
      width: ${size}px; height: ${size}px;
      left: ${e.clientX - rect.left - size/2}px;
      top:  ${e.clientY - rect.top  - size/2}px;
      background: rgba(124,58,237,0.15);
      border-radius: 50%;
      transform: scale(0);
      animation: rippleAnim 0.6s ease-out forwards;
      pointer-events: none;
    `;

    // Inject keyframe once
    if (!document.getElementById('rippleStyle')) {
      const style = document.createElement('style');
      style.id    = 'rippleStyle';
      style.textContent = `
        @keyframes rippleAnim {
          to { transform: scale(4); opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }

    card.style.position = 'relative';
    card.style.overflow = 'hidden';
    card.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
});


// ============================================================
// 17. FOOTER — gradient text shimmer
// ============================================================
(function initFooterShimmer() {
  const brand = document.querySelector('.footer-brand .logo-text');
  if (!brand) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        brand.style.animation = 'shimmer 2s ease infinite';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  const shimmerStyle = document.createElement('style');
  shimmerStyle.textContent = `
    @keyframes shimmer {
      0%   { filter: brightness(1); }
      50%  { filter: brightness(1.4); }
      100% { filter: brightness(1); }
    }
  `;
  document.head.appendChild(shimmerStyle);

  if (brand) observer.observe(brand);
})();
