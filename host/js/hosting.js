(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const mobileMenu = document.querySelector('.mobile-nav');

  const closeMenu = () => {
    if (!menuButton || !mobileMenu) return;
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Ouvrir le menu');
    mobileMenu.hidden = true;
  };

  menuButton?.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Ouvrir le menu' : 'Fermer le menu');
    mobileMenu.hidden = isOpen;
  });

  document.querySelectorAll('[data-scroll-to]').forEach((control) => {
    control.addEventListener('click', () => {
      document.getElementById(control.dataset.scrollTo)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      closeMenu();
    });
  });

  document.querySelectorAll('[data-contact]').forEach((control) => {
    control.addEventListener('click', () => {
      const topic = encodeURIComponent(`Bonjour PeggTech, je souhaite parler de ${control.dataset.contact}.`);
      window.open(`https://wa.me/242061295450?text=${topic}`, '_blank', 'noopener,noreferrer');
    });
  });

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
