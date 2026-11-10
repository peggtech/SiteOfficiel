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
  window.addEventListener('load', aosInit);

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

  window.addEventListener("load", initSwiper);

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

    let initIsotope;
    imagesLoaded(isotopeItem.querySelector('.isotope-container'), function() {
      initIsotope = new Isotope(isotopeItem.querySelector('.isotope-container'), {
        itemSelector: '.isotope-item',
        layoutMode: layout,
        filter: filter,
        sortBy: sort
      });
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

  /**
   * Présentation des projets avec la révélation verticale et l’inclinaison des cartes.
   */
  function initializeProjectCards() {
    const categories = {
      'filter-branding': { label: 'Identité de marque', tags: ['Identité visuelle', 'Direction artistique'] },
      'filter-web': { label: 'Conception web', tags: ['Expérience utilisateur', 'Développement web'] },
      'filter-print': { label: 'Conception imprimée', tags: ['Édition', 'Design graphique'] },
      'filter-motion': { label: 'Animation', tags: ['Motion design', 'Création visuelle'] },
    };
    const descriptions = {
      'Identité de marque': 'Une identité visuelle pensée pour rendre la marque claire, cohérente et reconnaissable sur chacun de ses supports.',
      'Plateforme de commerce en ligne': 'Une boutique en ligne intuitive qui facilite la découverte des produits et accompagne chaque étape de l’achat.',
      'Conception de magazine': 'Une mise en page éditoriale structurée où la typographie, les images et la hiérarchie servent le plaisir de lecture.',
      'Graphisme animé': 'Des compositions animées qui attirent le regard et donnent du rythme aux messages de la marque.',
      'Collection de logos': 'Un ensemble de signes visuels cohérents, conçus pour identifier la marque et se décliner sur ses différents supports.',
      'Conception d’application mobile': 'Une expérience mobile fluide, construite autour des usages réels et des besoins de ses utilisateurs.',
      'Conception d’emballage': 'Un emballage lisible et distinctif qui valorise le produit tout en respectant l’univers de la marque.',
      'Animation de marque': 'Une identité mise en mouvement pour renforcer sa personnalité et créer des prises de parole plus vivantes.',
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
      const front = document.createElement('div');
      front.className = 'pegg-project-front';
      const categoryLabel = document.createElement('span');
      categoryLabel.className = 'pegg-project-category';
      categoryLabel.textContent = category.label;
      front.append(categoryLabel, content);
      imageContainer.append(front);

      const reveal = document.createElement('div');
      reveal.className = 'pegg-project-reveal';
      const description = document.createElement('p');
      description.className = 'pegg-project-description';
      description.textContent = descriptions[title] ?? content.querySelector('p')?.textContent.trim() ?? '';
      const tags = document.createElement('div');
      tags.className = 'pegg-project-tags';
      category.tags.forEach((tag) => {
        const label = document.createElement('span');
        label.textContent = tag;
        tags.append(label);
      });
      const existingLink = card.querySelector('.details-link');
      if (existingLink) {
        const link = document.createElement('a');
        link.className = 'pegg-project-link';
        link.href = existingLink.href;
        link.setAttribute('aria-label', `Voir le projet : ${title}`);
        link.innerHTML = 'Voir le projet <i class="bi bi-arrow-right" aria-hidden="true"></i>';
        reveal.append(description, tags, link);
      } else {
        reveal.append(description, tags);
      }
      card.append(reveal);
      card.classList.add('pegg-project-card');
      card.tabIndex = 0;
      card.setAttribute('aria-label', `${title} — ${category.label}`);

      card.addEventListener('pointermove', (event) => {
        if (event.pointerType !== 'mouse') return;
        const bounds = card.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        card.style.setProperty('--project-rx', `${-y * 5}deg`);
        card.style.setProperty('--project-ry', `${x * 5}deg`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--project-rx', '0deg');
        card.style.setProperty('--project-ry', '0deg');
      });
      card.addEventListener('click', (event) => {
        if (event.target.closest('a')) return;
        if (window.matchMedia('(hover: none)').matches) card.classList.toggle('is-open');
      });
      card.addEventListener('focusin', () => card.classList.add('is-open'));
      card.addEventListener('focusout', (event) => {
        if (!card.contains(event.relatedTarget)) card.classList.remove('is-open');
      });
    });
  }

  initializeProjectCards();

})();
