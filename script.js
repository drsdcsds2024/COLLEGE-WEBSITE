/* Shared site interactions. Each feature is initialized only when its HTML exists. */
document.addEventListener('DOMContentLoaded', () => {
  // Desktop dropdowns: CSS handles hover; this adds click/touch support where present.
  document.querySelectorAll('.dropdown').forEach((dropdown) => {
    const trigger = dropdown.querySelector('.dropbtn');
    const menu = dropdown.querySelector('.dropdown-content');
    if (!trigger || !menu) return;
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      const willOpen = menu.style.display !== 'block';
      document.querySelectorAll('.dropdown-content').forEach((item) => {
        if (item !== menu) item.style.display = 'none';
      });
      menu.style.display = willOpen ? 'block' : 'none';
    });
  });

  document.addEventListener('click', (event) => {
    if (!event.target.closest('.dropdown')) {
      document.querySelectorAll('.dropdown-content').forEach((menu) => {
        menu.style.display = '';
      });
    }
  });

  // Homepage slideshow.
  const slides = Array.from(document.querySelectorAll('.slideshow-container .slide'));
  if (slides.length > 1) {
    let slideIndex = 0;
    const showNextSlide = () => {
      slides.forEach((slide) => { slide.style.display = 'none'; });
      slides[slideIndex].style.display = 'block';
      slideIndex = (slideIndex + 1) % slides.length;
    };
    showNextSlide();
    window.setInterval(showNextSlide, 4000);
  } else if (slides.length === 1) {
    slides[0].style.display = 'block';
  }

  // Horizontal subject-card scroller on the homepage.
  const scrollContainer = document.querySelector('.subjects-wrapper, #scroll-container');
  const nextButton = document.querySelector('.next-btn');
  const previousButton = document.querySelector('.prev-btn');
  if (scrollContainer && nextButton) {
    nextButton.addEventListener('click', () => scrollContainer.scrollBy({ left: 300, behavior: 'smooth' }));
  }
  if (scrollContainer && previousButton) {
    previousButton.addEventListener('click', () => scrollContainer.scrollBy({ left: -300, behavior: 'smooth' }));
  }

  // Animated counters; skip counters not present on the current page.
  const counters = [
    { id: 'students', target: 1500 },
    { id: 'faculty', target: 120 },
    { id: 'programs', target: 25 }
  ];
  if ('IntersectionObserver' in window) {
    counters.forEach(({ id, target }) => {
      const element = document.getElementById(id);
      if (!element) return;
      let count = 0;
      const observer = new IntersectionObserver((entries) => {
        if (!entries[0].isIntersecting) return;
        const timer = window.setInterval(() => {
          count = Math.min(count + Math.ceil(target / 100), target);
          element.textContent = String(count);
          if (count >= target) window.clearInterval(timer);
        }, 50);
        observer.disconnect();
      }, { threshold: 0.6 });
      observer.observe(element);
    });
  }

  // Mobile navigation (the site's existing markup uses menuToggle).
  const menuToggle = document.getElementById('menuToggle') || document.getElementById('menu-toggle');
  const navLinks = document.querySelector('.nav-links') || document.querySelector('nav ul');
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      navLinks.classList.toggle('show');
      menuToggle.setAttribute('aria-expanded', String(navLinks.classList.contains('active') || navLinks.classList.contains('show')));
    });
  }

  // Scroll reveals and table animations; all are optional page-specific elements.
  const revealCards = (selector, className = 'show') => {
    document.querySelectorAll(selector).forEach((card) => {
      const rect = card.getBoundingClientRect();
      if (rect.top < window.innerHeight - 100) card.classList.add(className);
    });
  };
  const revealOnScroll = () => {
    revealCards('.scheme-card');
    revealCards('.facility-card');
    revealCards('.section', 'animate');
    ['.responsive-table', '.iqac-table'].forEach((selector) => {
      document.querySelectorAll(selector).forEach((table) => {
        if (table.getBoundingClientRect().top < window.innerHeight / 1.2) {
          table.style.opacity = '1';
          table.style.transform = 'translateY(0)';
        }
      });
    });
  };
  document.querySelectorAll('.responsive-table, .iqac-table').forEach((table) => {
    table.style.opacity = '0';
    table.style.transform = 'translateY(30px)';
    table.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  });
  revealOnScroll();
  window.addEventListener('scroll', revealOnScroll, { passive: true });

  // Generic section reveal observer.
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate');
          observer.unobserve(entry.target);
        }
      });
    });
    document.querySelectorAll('.section').forEach((section) => sectionObserver.observe(section));
  }

  // Netlify Forms handles the contact form submission after deployment.
  // Do not display a fake "sent" confirmation in the browser.
  const contactForm = document.getElementById('contactForm');
  if (contactForm && !contactForm.hasAttribute('data-netlify')) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const status = document.getElementById('formStatus');
      if (status) {
        status.textContent = 'This form is not connected yet. Please use the college contact details shown on this page.';
        status.style.color = '#a33';
      }
    });
  }

  const feedbackForm = document.querySelector('.feedback-form');
  if (feedbackForm) {
    feedbackForm.addEventListener('submit', (event) => {
      event.preventDefault();
      window.alert('Thank you for your feedback!');
      feedbackForm.reset();
    });
  }
});
