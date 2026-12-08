(function() {
  'use strict';

  class FaqComponent extends HTMLElement {
    constructor() {
      super();
      this.init();
    }

    init() {
      this.behavior = this.dataset.behavior || 'multiple';
      this.items = Array.from(this.querySelectorAll('.faq-item'));
      this.categoryBtns = Array.from(this.querySelectorAll('.faq-category-btn'));
      this.searchInput = this.querySelector('.faq-search-input');
      this.searchClear = this.querySelector('.faq-search-clear');
      this.noResults = this.querySelector('.faq-no-results');
      this.noResultsBtn = this.querySelector('.faq-no-results-btn');

      this.bindAccordionEvents();
      this.bindCategoryEvents();
      this.bindSearchEvents();
      this.bindShopifyEditorEvents();
    }

    bindAccordionEvents() {
      this.items.forEach((item) => {
        const trigger = item.querySelector('.faq-trigger');
        if (!trigger) return;

        trigger.addEventListener('click', (e) => {
          e.preventDefault();
          this.toggleItem(item);
        });
      });
    }

    toggleItem(item, forceOpen) {
      const isOpen = item.classList.contains('is-open');
      const shouldOpen = forceOpen !== undefined ? forceOpen : !isOpen;
      const trigger = item.querySelector('.faq-trigger');
      const panel = item.querySelector('.faq-panel');

      if (shouldOpen && this.behavior === 'single') {
        this.items.forEach((otherItem) => {
          if (otherItem !== item && otherItem.classList.contains('is-open')) {
            otherItem.classList.remove('is-open');
            const otherTrigger = otherItem.querySelector('.faq-trigger');
            if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
          }
        });
      }

      if (shouldOpen) {
        item.classList.add('is-open');
        if (trigger) trigger.setAttribute('aria-expanded', 'true');
      } else {
        item.classList.remove('is-open');
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
      }
    }

    bindCategoryEvents() {
      if (!this.categoryBtns.length) return;

      this.categoryBtns.forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          const category = btn.dataset.category;

          this.categoryBtns.forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');

          this.activeCategory = category;
          this.filterItems();
        });
      });
    }

    bindSearchEvents() {
      if (!this.searchInput) return;

      this.searchInput.addEventListener('input', () => {
        const query = this.searchInput.value.trim().toLowerCase();

        if (this.searchClear) {
          if (query.length > 0) {
            this.searchClear.classList.add('is-visible');
          } else {
            this.searchClear.classList.remove('is-visible');
          }
        }

        this.filterItems();
      });

      if (this.searchClear) {
        this.searchClear.addEventListener('click', (e) => {
          e.preventDefault();
          this.searchInput.value = '';
          this.searchClear.classList.remove('is-visible');
          this.filterItems();
          this.searchInput.focus();
        });
      }

      if (this.noResultsBtn) {
        this.noResultsBtn.addEventListener('click', (e) => {
          e.preventDefault();
          if (this.searchInput) {
            this.searchInput.value = '';
            if (this.searchClear) this.searchClear.classList.remove('is-visible');
          }
          if (this.categoryBtns.length) {
            this.categoryBtns.forEach((b) => b.classList.remove('is-active'));
            this.categoryBtns[0].classList.add('is-active');
            this.activeCategory = 'all';
          }
          this.filterItems();
        });
      }
    }

    filterItems() {
      const query = this.searchInput ? this.searchInput.value.trim().toLowerCase() : '';
      const category = this.activeCategory || 'all';
      let visibleCount = 0;

      this.items.forEach((item) => {
        const itemCategory = (item.dataset.category || '').toLowerCase();
        const questionText = (item.querySelector('.faq-question-title')?.textContent || '').toLowerCase();
        const answerText = (item.querySelector('.faq-answer')?.textContent || '').toLowerCase();

        const matchesCategory = category === 'all' || itemCategory === category.toLowerCase();
        const matchesQuery = query === '' || questionText.includes(query) || answerText.includes(query);

        if (matchesCategory && matchesQuery) {
          item.classList.remove('is-hidden');
          visibleCount++;
        } else {
          item.classList.add('is-hidden');
        }
      });

      if (this.noResults) {
        if (visibleCount === 0 && (query !== '' || category !== 'all')) {
          this.noResults.classList.add('is-visible');
        } else {
          this.noResults.classList.remove('is-visible');
        }
      }
    }

    bindShopifyEditorEvents() {
      if (!window.Shopify || !Shopify.designMode) return;

      document.addEventListener('shopify:block:select', (event) => {
        if (!this.contains(event.target)) return;
        const blockId = event.detail?.blockId;
        if (!blockId) return;

        const targetItem = this.querySelector(`[data-block-id="${blockId}"]`);
        if (targetItem) {
          this.toggleItem(targetItem, true);
          targetItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });

      document.addEventListener('shopify:block:deselect', (event) => {
        if (!this.contains(event.target)) return;
        const blockId = event.detail?.blockId;
        if (!blockId) return;

        const targetItem = this.querySelector(`[data-block-id="${blockId}"]`);
        if (targetItem && this.behavior === 'single') {
          this.toggleItem(targetItem, false);
        }
      });
    }
  }

  if (!customElements.get('faq-component')) {
    customElements.define('faq-component', FaqComponent);
  }
})();
