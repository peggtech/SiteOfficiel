/**
* Nom du modèle : PeggTech
* Adresse du modèle : https://bootstrapmade.com/leadpage-bootstrap-landing-page-template/
* Mis à jour le 12 août 2025 avec Bootstrap v5.3.7
* Auteur : BootstrapMade.com
* Licence : https://bootstrapmade.com/license/
*/

(function() {
  "use strict";

  /**
   * Applique la classe .scrolled au corps de la page pendant le défilement
   */
  function toggleScrolled() {
    const selectBody = document.querySelector('body');
    const selectHeader = document.querySelector('#header');
    if (!selectHeader.classList.contains('scroll-up-sticky') && !selectHeader.classList.contains('sticky-top') && !selectHeader.classList.contains('fixed-top')) return;
    window.scrollY > 100 ? selectBody.classList.add('scrolled') : selectBody.classList.remove('scrolled');
  }

  document.addEventListener('scroll', toggleScrolled);
  window.addEventListener('load', toggleScrolled);

  /**
   * Commande du menu de navigation mobile
   */
  const mobileNavToggleBtn = document.querySelector('.mobile-nav-toggle');

  function mobileNavToogle() {
    document.querySelector('body').classList.toggle('mobile-nav-active');
    mobileNavToggleBtn.classList.toggle('bi-list');
    mobileNavToggleBtn.classList.toggle('bi-x');
  }
  if (mobileNavToggleBtn) {
    mobileNavToggleBtn.addEventListener('click', mobileNavToogle);
  }

  /**
   * Masque le menu mobile lors du clic sur un lien de la page
   */
  document.querySelectorAll('#navmenu a').forEach(navmenu => {
    navmenu.addEventListener('click', () => {
      if (document.querySelector('.mobile-nav-active')) {
        mobileNavToogle();
      }
    });

  });

  const contactForm = document.querySelector('#contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async event => {
      event.preventDefault();
      const loading = contactForm.querySelector('.loading');
      const error = contactForm.querySelector('.error-message');
      const sent = contactForm.querySelector('.sent-message');
      const button = contactForm.querySelector('[type="submit"]');
      const payload = Object.fromEntries(new FormData(contactForm).entries());

      loading?.classList.add('d-block');
      error?.classList.remove('d-block');
      sent?.classList.remove('d-block');
      contactForm.classList.add('is-sending');
      contactForm.setAttribute('aria-busy', 'true');
      if (button) button.disabled = true;

      try {
        const response = await fetch(contactForm.action, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(payload)
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || 'Le message n’a pas pu être envoyé. Réessayez dans un instant.');

        contactForm.reset();
        contactForm.classList.remove('is-sending');
        contactForm.classList.add('is-sent');
        if (sent) sent.textContent = 'Votre message est envoyé. Un e-mail de confirmation vient de vous être adressé.';
        sent?.classList.add('d-block');
      } catch (submissionError) {
        if (error) error.textContent = submissionError.message || 'Une erreur est survenue. Réessayez ou écrivez à contact@peggtech.com.';
        error?.classList.add('d-block');
      } finally {
        loading?.classList.remove('d-block');
        contactForm.classList.remove('is-sending');
        contactForm.removeAttribute('aria-busy');
        if (button) button.disabled = false;
      }
    });
  }

  const newsletterForm = document.querySelector('#newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', async event => {
      event.preventDefault();
      const loading = newsletterForm.querySelector('.loading');
      const error = newsletterForm.querySelector('.error-message');
      const sent = newsletterForm.querySelector('.sent-message');
      const button = newsletterForm.querySelector('[type="submit"]');
      const payload = Object.fromEntries(new FormData(newsletterForm).entries());

      loading?.classList.add('d-block');
      error?.classList.remove('d-block');
      sent?.classList.remove('d-block');
      newsletterForm.classList.add('is-sending');
      newsletterForm.setAttribute('aria-busy', 'true');
      if (button) button.disabled = true;

      try {
        const response = await fetch(newsletterForm.action, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(payload)
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || 'Votre inscription n’a pas pu être enregistrée. Réessayez.');

        newsletterForm.reset();
        if (sent) sent.textContent = result.message || 'Inscription confirmée. Un courriel de bienvenue vient de vous être envoyé.';
        sent?.classList.add('d-block');
      } catch (submissionError) {
        if (error) error.textContent = submissionError.message || 'Une erreur est survenue. Réessayez dans un instant.';
        error?.classList.add('d-block');
      } finally {
        loading?.classList.remove('d-block');
        newsletterForm.classList.remove('is-sending');
        newsletterForm.removeAttribute('aria-busy');
        if (button) button.disabled = false;
      }
    });
  }

  /**
   * Défile vers les sections sans afficher leur identifiant dans l’adresse.
   */
  const pendingSectionKey = 'peggtech-pending-section';

  function normalizePagePath(path) {
    return path.replace(/\/index\.html$/i, '/') || '/';
  }

  function cleanSectionAddress() {
    const cleanPath = normalizePagePath(window.location.pathname) + window.location.search;
    window.history.replaceState(null, '', cleanPath);
  }

  function getSectionId(hash) {
    if (!hash || hash === '#') return '';
    try {
      return decodeURIComponent(hash.slice(1));
    } catch {
      return hash.slice(1);
    }
  }

  function scrollToSection(section) {
    if (!section) return;
    window.setTimeout(() => section.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank') return;

    const destination = new URL(link.href, window.location.href);
    const sameSite = destination.hostname.replace(/^www\./i, '') === window.location.hostname.replace(/^www\./i, '');
    if (!sameSite || !destination.hash) return;

    if (destination.hash === '#') {
      event.preventDefault();
      return;
    }

    const sectionId = getSectionId(destination.hash);
    if (!sectionId) return;

    const destinationPath = normalizePagePath(destination.pathname);
    const currentPath = normalizePagePath(window.location.pathname);
    if (destinationPath === currentPath) {
      const section = document.getElementById(sectionId);
      if (!section) return;
      event.preventDefault();
      cleanSectionAddress();
      scrollToSection(section);
      return;
    }

    if (destinationPath === '/') {
      event.preventDefault();
      try {
        window.sessionStorage.setItem(pendingSectionKey, sectionId);
      } catch {}
      window.location.assign('/');
    }
  });


  /**
   * Preloader
   */
  const preloader = document.querySelector('#preloader');
  if (preloader) {
    window.addEventListener('load', () => {
      preloader.remove();
    });
  }

  /**
   * Bouton de retour en haut
   */
  let scrollTop = document.querySelector('.scroll-top');

  function toggleScrollTop() {
    if (scrollTop) {
      window.scrollY > 100 ? scrollTop.classList.add('active') : scrollTop.classList.remove('active');
    }
  }
  scrollTop.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });

  window.addEventListener('load', toggleScrollTop);
  document.addEventListener('scroll', toggleScrollTop);

  /**
   * Fonction et initialisation des animations au défilement
   */
  function aosInit() {
    AOS.init({
      duration: 600,
      easing: 'ease-in-out',
      once: true,
      mirror: false
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', aosInit, { once: true });
  } else {
    aosInit();
  }

  /**
   * Initialisation des compteurs animés
   */
  new PureCounter();

  /**
   * Initialisation des carrousels
   */
  function initSwiper() {
    document.querySelectorAll(".init-swiper").forEach(function(swiperElement) {
      let config = JSON.parse(
        swiperElement.querySelector(".swiper-config").innerHTML.trim()
      );

      if (swiperElement.classList.contains("swiper-tab")) {
        initSwiperWithCustomPagination(swiperElement, config);
      } else {
        new Swiper(swiperElement, config);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSwiper, { once: true });
  } else {
    initSwiper();
  }

  /**
   * Ouverture et fermeture des questions fréquentes
   */
  document.querySelectorAll('.faq-item h3, .faq-item .faq-toggle, .faq-item .faq-header').forEach((faqItem) => {
    faqItem.addEventListener('click', () => {
      faqItem.parentNode.classList.toggle('faq-active');
    });
  });

  /**
   * Initialisation de la visionneuse d’images
   */
  const glightbox = GLightbox({
    selector: '.glightbox'
  });

  /**
   * Initialisation de la disposition et des filtres du portfolio
   */
  document.querySelectorAll('.isotope-layout').forEach(function(isotopeItem) {
    let layout = isotopeItem.getAttribute('data-layout') ?? 'masonry';
    let filter = isotopeItem.getAttribute('data-default-filter') ?? '*';
    let sort = isotopeItem.getAttribute('data-sort') ?? 'original-order';

    const isotopeContainer = isotopeItem.querySelector('.isotope-container');
    if (isotopeContainer?.classList.contains('portfolio-grid')) {
      const projectItems = Array.from(isotopeContainer.querySelectorAll('.isotope-item'));
      isotopeItem.querySelectorAll('.isotope-filters li').forEach(function(filterButton) {
        filterButton.addEventListener('click', function() {
          isotopeItem.querySelector('.isotope-filters .filter-active')?.classList.remove('filter-active');
          this.classList.add('filter-active');
          const selector = this.getAttribute('data-filter') || '*';
          projectItems.forEach(function(projectItem) {
            projectItem.hidden = selector !== '*' && !projectItem.matches(selector);
          });
          if (typeof aosInit === 'function') aosInit();
        });
      });
      return;
    }
    const initIsotope = new Isotope(isotopeContainer, {
      itemSelector: '.isotope-item',
      layoutMode: layout,
      filter: filter,
      sortBy: sort
    });

    // Les images différées ne doivent pas bloquer l’affichage initial du portfolio.
    isotopeContainer.querySelectorAll('img').forEach(function(image) {
      if (!image.complete) {
        image.addEventListener('load', function() { initIsotope.layout(); }, { once: true });
        image.addEventListener('error', function() { initIsotope.layout(); }, { once: true });
      }
    });

    isotopeItem.querySelectorAll('.isotope-filters li').forEach(function(filters) {
      filters.addEventListener('click', function() {
        isotopeItem.querySelector('.isotope-filters .filter-active').classList.remove('filter-active');
        this.classList.add('filter-active');
        initIsotope.arrange({
          filter: this.getAttribute('data-filter')
        });
        if (typeof aosInit === 'function') {
          aosInit();
        }
      }, false);
    });

  });

  /**
   * Traite les anciennes adresses avec fragment et les liens venant d’autres pages.
   */
  window.addEventListener('load', function() {
    let sectionId = '';
    try {
      sectionId = window.sessionStorage.getItem(pendingSectionKey) || '';
      window.sessionStorage.removeItem(pendingSectionKey);
    } catch {}

    if (!sectionId) sectionId = getSectionId(window.location.hash);
    if (!sectionId) return;

    const section = document.getElementById(sectionId);
    if (!section) return;

    cleanSectionAddress();
    scrollToSection(section);
  });

  /**
   * Mise à jour du menu selon la position de défilement
   */
  let navmenulinks = document.querySelectorAll('.navmenu a');

  function navmenuScrollspy() {
    navmenulinks.forEach(navmenulink => {
      if (!navmenulink.hash) return;
      let section = document.querySelector(navmenulink.hash);
      if (!section) return;
      let position = window.scrollY + 200;
      if (position >= section.offsetTop && position <= (section.offsetTop + section.offsetHeight)) {
        document.querySelectorAll('.navmenu a.active').forEach(link => link.classList.remove('active'));
        navmenulink.classList.add('active');
      } else {
        navmenulink.classList.remove('active');
      }
    })
  }
  window.addEventListener('load', navmenuScrollspy);
  document.addEventListener('scroll', navmenuScrollspy);

  /** Présentation des projets avec le retournement 3D des cartes PeggAI. */
  function initializeProjectCards() {
    const categories = {
      'filter-communication': { label: 'Application mobile', tags: ['Messagerie sécurisée', 'Appels vidéo'] },
      'filter-ai': { label: 'Intelligence artificielle', tags: ['Agent de programmation', 'TypeScript'] },
      'filter-web': { label: 'Site communautaire', tags: ['Événements', 'Ressources en ligne'] },
      'filter-ecommerce': { label: 'Commerce en ligne', tags: ['Produits locaux', 'Boutique naturelle'] },
    };

    document.querySelectorAll('.portfolio .portfolio-card').forEach((card) => {
      if (card.classList.contains('pegg-project-card')) return;
      const item = card.closest('.portfolio-item');
      const imageContainer = card.querySelector('.image-container');
      const content = card.querySelector('.content');
      const title = content?.querySelector('h3')?.textContent.trim();
      if (!item || !imageContainer || !content || !title) return;

      const categoryEntry = Object.entries(categories).find(([className]) => item.classList.contains(className));
      const category = categoryEntry?.[1] ?? { label: 'Projet PeggTech', tags: ['Design', 'Solutions numériques'] };
      imageContainer.querySelector('.overlay')?.remove();
      const inner = document.createElement('div');
      inner.className = 'pegg-project-inner';
      const front = document.createElement('div');
      front.className = 'pegg-project-face pegg-project-front';
      const frontLabel = document.createElement('span');
      frontLabel.className = 'pegg-project-category';
      frontLabel.textContent = category.label;
      imageContainer.append(frontLabel);
      const frontToggle = document.createElement('button');
      frontToggle.type = 'button';
      frontToggle.className = 'pegg-project-toggle';
      frontToggle.setAttribute('aria-expanded', 'false');
      frontToggle.setAttribute('aria-label', `Afficher la description de ${title}`);
      frontToggle.innerHTML = 'Découvrir <i class="bi bi-arrow-right" aria-hidden="true"></i>';
      front.append(imageContainer, content, frontToggle);

      const back = document.createElement('div');
      back.className = 'pegg-project-face pegg-project-back';
      const backLabel = document.createElement('span');
      backLabel.className = 'pegg-project-category';
      backLabel.textContent = category.label;
      const description = document.createElement('p');
      description.className = 'pegg-project-description';
      description.textContent = card.dataset.description ?? content.querySelector('p')?.textContent.trim() ?? '';
      const tags = document.createElement('div');
      tags.className = 'pegg-project-tags';
      category.tags.forEach((tag) => {
        const label = document.createElement('span');
        label.textContent = tag;
        tags.append(label);
      });
      const backToggle = document.createElement('button');
      backToggle.type = 'button';
      backToggle.className = 'pegg-project-toggle';
      backToggle.setAttribute('aria-expanded', 'true');
      backToggle.setAttribute('aria-label', `Revenir à l’image de ${title}`);
      backToggle.innerHTML = '<i class="bi bi-arrow-left" aria-hidden="true"></i> Retour';
      back.append(backLabel, description, tags, backToggle);
      inner.append(front, back);
      card.replaceChildren(inner);
      card.classList.add('pegg-project-card');
      card.setAttribute('role', 'group');
      card.setAttribute('aria-label', `${title} — ${category.label}`);

      const setCardOpen = (open) => {
        card.classList.toggle('is-open', open);
        frontToggle.setAttribute('aria-expanded', String(open));
        backToggle.setAttribute('aria-expanded', String(open));
      };
      frontToggle.addEventListener('click', () => {
        setCardOpen(true);
        backToggle.focus();
      });
      backToggle.addEventListener('click', () => {
        setCardOpen(false);
        frontToggle.focus();
      });
    });
  }

  initializeProjectCards();

})();
