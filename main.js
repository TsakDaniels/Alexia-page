/* ============================================================
   MEDEKIS Pharmaceuticals — main.js
   Shared JavaScript for all five pages.
   ============================================================ */

(() => {
  'use strict';

  const LANGUAGE_KEY = 'medekis-language';
  const DEFAULT_LANGUAGE = 'el';

  function getSavedLanguage() {
    try {
      return localStorage.getItem(LANGUAGE_KEY) === 'en' ? 'en' : DEFAULT_LANGUAGE;
    } catch (error) {
      return DEFAULT_LANGUAGE;
    }
  }

  function saveLanguage(language) {
    try {
      localStorage.setItem(LANGUAGE_KEY, language);
    } catch (error) {
      // The language still changes on the current page if storage is unavailable.
    }
  }

  function applyLanguage(language) {
    const lang = language === 'en' ? 'en' : 'el';

    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-language', lang);

    // Keep the correct language visible through the existing CSS.
    document.body.classList.toggle('lang-el', lang === 'el');
    document.body.classList.toggle('lang-en', lang === 'en');

    // Support optional text translations in HTML.
    document.querySelectorAll('[data-el][data-en]').forEach((element) => {
      const value = element.getAttribute(`data-${lang}`);
      if (value !== null) element.textContent = value;
    });

    // Translate form placeholders.
    document.querySelectorAll('[data-placeholder-el], [data-placeholder-en]').forEach((element) => {
      const value = element.getAttribute(`data-placeholder-${lang}`);
      if (value !== null) element.setAttribute('placeholder', value);
    });

    // Translate accessible labels.
    document.querySelectorAll('[data-aria-label-el], [data-aria-label-en]').forEach((element) => {
      const value = element.getAttribute(`data-aria-label-${lang}`);
      if (value !== null) element.setAttribute('aria-label', value);
    });

    // Language toggle button.
    document.querySelectorAll('.language-toggle').forEach((button) => {
      button.textContent = lang === 'el' ? 'EN' : 'ΕΛ';

      button.setAttribute(
        'aria-label',
        lang === 'el' ? 'Switch to English' : 'Αλλαγή σε ελληνικά'
      );

      button.setAttribute('aria-pressed', String(lang === 'en'));
    });

    saveLanguage(lang);

    document.dispatchEvent(new CustomEvent('medekis:languagechange', {
      detail: { language: lang }
    }));
  }

  // Initialize language toggle.
  function initializeLanguage() {
    document.querySelectorAll('.language-toggle').forEach((button) => {
      button.addEventListener('click', () => {
        applyLanguage(getSavedLanguage() === 'el' ? 'en' : 'el');
      });
    });

    applyLanguage(getSavedLanguage());
  }

  // Initialize mobile navigation.
  function initializeMobileNavigation() {
    const menuButton = document.querySelector('.menu-toggle');
    const navigation = document.querySelector('.main-nav');

    if (!menuButton || !navigation) return;

    if (!navigation.id) navigation.id = 'mainNav';

    menuButton.setAttribute('aria-controls', navigation.id);
    menuButton.setAttribute('aria-expanded', 'false');

    function closeMenu() {
      navigation.classList.remove('is-open');
      menuButton.setAttribute('aria-expanded', 'false');
    }

    menuButton.addEventListener('click', () => {
      const open = menuButton.getAttribute('aria-expanded') !== 'true';

      navigation.classList.toggle('is-open', open);
      menuButton.setAttribute('aria-expanded', String(open));
    });

    navigation.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });

    window.addEventListener('resize', () => {
      if (window.matchMedia('(min-width: 761px)').matches) {
        closeMenu();
      }
    });
  }

  // Automatically update the footer year.
  function initializeFooterYear() {
    const year = String(new Date().getFullYear());

    document.querySelectorAll('.current-year').forEach((element) => {
      element.textContent = year;
    });
  }

  // Contact form: no email is sent until an email service is connected.
  function initializeContactForm() {
    const form = document.querySelector('.contact-form');

    if (!form) return;

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const message = getSavedLanguage() === 'en'
        ? 'The form is not connected to an email service yet. Your message has NOT been sent.'
        : 'Η φόρμα δεν είναι ακόμη συνδεδεμένη με υπηρεσία email. Το μήνυμά σας ΔΕΝ στάλθηκε.';

      let feedback = form.querySelector('[data-form-feedback]');

      if (!feedback) {
        feedback = document.createElement('p');

        feedback.setAttribute('data-form-feedback', '');
        feedback.setAttribute('role', 'status');
        feedback.setAttribute('aria-live', 'polite');

        feedback.className = 'form-note';

        form.appendChild(feedback);
      }

      feedback.textContent = message;
    });
  }

  // Initialize all website features.
  function initializeSite() {
    initializeLanguage();
    initializeMobileNavigation();
    initializeFooterYear();
    initializeContactForm();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeSite, {
      once: true
    });
  } else {
    initializeSite();
  }

})();